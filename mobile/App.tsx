import React, { useEffect, useState } from 'react';
import { ScrollView, View, Text, TextInput, Pressable, StyleSheet, Platform } from 'react-native';
import { runLimited } from './src/core/asyncTasks';
import { retry } from './src/core/retry';
import { enqueue, flush, type Note } from './src/core/outbox';
import { getJson } from './src/core/http';
import { useFetch } from './src/hooks/useFetch';
import { useRealtime } from './src/hooks/useRealtime';
import { baseUrl } from './src/config';
import { scheduleLabNotification } from './src/labs/notifications';
import { loadQueue, saveQueue } from './src/labs/storage';

function Button({ title, action, disabled = false }: { title: string; action: () => void; disabled?: boolean }) {
  return <Pressable accessibilityRole="button" onPress={action} disabled={disabled} style={[styles.button, disabled && { opacity: .5 }]}><Text style={styles.buttonText}>{title}</Text></Pressable>;
}
function Field({ value, change, placeholder }: { value: string; change: (v: string) => void; placeholder: string }) {
  return <TextInput style={styles.field} accessibilityLabel={placeholder} placeholder={placeholder} value={value} onChangeText={change} />;
}
const msg = (e: unknown) => e instanceof Error ? e.message : String(e);
const pause = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

function AsyncLab() {
  const [running, setRunning] = useState(false);
  const [output, setOutput] = useState('');
  async function run() {
    setRunning(true); setOutput('');
    try {
      const result = await runLimited([async () => { await pause(450); return 'Profile'; },
        async () => { await pause(120); return 'Inventory'; }, async () => { throw new Error('Simulated failure'); },
        async () => { await pause(80); return 'Activity'; }], 2);
      setOutput(JSON.stringify(result, null, 2));
    } finally { setRunning(false); }
  }
  return <><Text style={styles.description}>Four simulated requests, two concurrent workers. One task fails; the others still complete.</Text>
    <Button title={running ? 'Running…' : 'Run tasks'} action={() => void run()} disabled={running} /><Text selectable>{output}</Text></>;
}
function HookLab() {
  const state = useFetch<{ service: string; timestamp: string }>(baseUrl + '/api/status');
  return <><Text style={styles.description}>Load server status through a reusable hook with cancellation and loading/error states.</Text>
    <Text>{state.loading ? 'Loading…' : state.error || JSON.stringify(state.data)}</Text><Button title="Reload" action={state.reload} /></>;
}
function RealtimeLab() {
  const hub = useRealtime();
  const [sender, setSender] = useState('Student');
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  async function send() {
    if (!sender.trim() || !text.trim()) { setError('Enter a name and message'); return; }
    setSending(true);
    try { await hub.send(sender, text); setText(''); setError(''); } catch (e) { setError(msg(e)); } finally { setSending(false); }
  }
  return <><Text style={styles.description}>Open this exercise in two browser tabs. Send a message in either tab.</Text>
    <Text style={styles.status}>{hub.status}</Text><Text>{hub.problem || error}</Text>
    <Button title="Reconnect" action={hub.reconnect} disabled={hub.status === 'Connecting' || hub.status === 'Connected'} />
    <Field value={sender} change={setSender} placeholder="Your name" /><Field value={text} change={setText} placeholder="Message" />
    <Button title="Send" action={() => void send()} disabled={sending || hub.status !== 'Connected'} />
    {hub.messages.map(m => <View key={m.id} style={styles.item}><Text style={styles.bold}>{m.sender}</Text><Text>{m.text}</Text><Text style={styles.description}>{new Date(m.timestamp).toLocaleTimeString()}</Text></View>)}</>;
}
function NotificationsLab() {
  const [status, setStatus] = useState(Platform.OS === 'web' ? 'Native device required; this is not remote push.' : 'Ready');
  const [busy, setBusy] = useState(false);
  async function run() {
    setBusy(true);
    try { await scheduleLabNotification(); setStatus('Scheduled for five seconds from now'); }
    catch (e) { setStatus(msg(e)); } finally { setBusy(false); }
  }
  return <><Text style={styles.description}>Request permission and schedule a local notification on the device.</Text>
    <Button title="Schedule reminder" disabled={busy || Platform.OS === 'web'} action={() => void run()} /><Text>{status}</Text></>;
}
function RetryLab() {
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  async function run() {
    setBusy(true); setStatus('Starting');
    try {
      await getJson(baseUrl + '/api/retry/reset', { method: 'POST' });
      let attempts = 0;
      const result = await retry(() => {
        attempts++; setStatus('Attempt ' + attempts);
        return getJson<{ message: string }>(baseUrl + '/api/retry');
      });
      setStatus(result.message + ' after ' + attempts + ' attempts');
    } catch (e) { setStatus(msg(e)); } finally { setBusy(false); }
  }
  return <><Text style={styles.description}>The lab API returns 503 twice. A bounded retry policy retries with increasing delays.</Text>
    <Button title="Simulate temporary failure" disabled={busy} action={() => void run()} /><Text>{status}</Text></>;
}
function SyncLab() {
  const [queue, setQueue] = useState<Note[]>([]);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(true);
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState('Loading local queue');
  useEffect(() => {
    let active = true;
    loadQueue().then(items => { if (active) { setQueue(items); setReady(true); setStatus('Queue restored'); } })
      .catch(e => { if (active) setStatus(msg(e)); }).finally(() => { if (active) setBusy(false); });
    return () => { active = false; };
  }, []);
  async function add() {
    if (!note.trim() || note.length > 500) { setStatus('Enter 1–500 characters'); return; }
    setBusy(true);
    try {
      const item = { id: Date.now() + '-' + Math.random().toString(36).slice(2, 12), text: note.trim(), createdAt: new Date().toISOString() };
      const next = enqueue(queue, item); await saveQueue(next); setQueue(next); setNote(''); setStatus('Saved locally');
    } catch (e) { setStatus(msg(e)); } finally { setBusy(false); }
  }
  async function sync() {
    setBusy(true);
    try {
      const result = await flush(queue, async item => {
        await getJson(baseUrl + '/api/notes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(item) });
      }, async next => { await saveQueue(next); setQueue(next); });
      setQueue(result.remaining); setStatus(result.sent + ' sent; ' + result.remaining.length + ' pending' + (result.error ? ' — ' + result.error : ''));
    } finally { setBusy(false); }
  }
  return <><Text style={styles.description}>Save a note offline. Stop the API and attempt sync, then restart it and retry. Local data survives a reload; server data is in memory.</Text>
    <Field value={note} change={setNote} placeholder="Note" /><Button title="Add to offline queue" action={() => void add()} disabled={busy || !ready} />
    <Button title="Sync pending notes" action={() => void sync()} disabled={busy || !ready || queue.length === 0} />
    <Text style={styles.status}>{status}</Text><Text>{queue.length} pending</Text>
    {queue.map(n => <View key={n.id} style={styles.item}><Text>{n.text}</Text></View>)}</>;
}

const labs = [
  { name: '01 — Async tasks', Screen: AsyncLab }, { name: '02 — Custom hook', Screen: HookLab },
  { name: '03/04 — SignalR', Screen: RealtimeLab }, { name: '05 — Notifications', Screen: NotificationsLab },
  { name: '06 — Retry', Screen: RetryLab }, { name: '07 — Offline queue', Screen: SyncLab }
];
export default function App() {
  const [selected, setSelected] = useState(0);
  const Screen = labs[selected].Screen;
  return <ScrollView style={styles.page} contentContainerStyle={styles.content}>
    <Text style={styles.title}>Mobile programming labs</Text><Text style={styles.description}>Week 11 · React Native / TypeScript / C#</Text>
    <View style={styles.tabs}>{labs.map((lab, i) => <Pressable accessibilityRole="button" key={lab.name} onPress={() => setSelected(i)}
      style={[styles.tab, selected === i && styles.selected]}><Text style={selected === i ? styles.buttonText : styles.bold}>{lab.name}</Text></Pressable>)}</View>
    <View style={styles.card}><Text style={styles.heading}>{labs[selected].name}</Text><Screen /></View>
    <Text style={styles.description}>Challenge 08: Run npm test from the root folder for automated tests. See README for the live API check.</Text>
  </ScrollView>;
}
const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#eef2f5' }, content: { padding: 20, width: '100%', maxWidth: 740, alignSelf: 'center', gap: 12 },
  title: { fontSize: 28, color: '#16344b', fontWeight: '700' }, heading: { fontSize: 20, fontWeight: '700', color: '#16344b' },
  description: { color: '#53677a', lineHeight: 20 }, bold: { fontWeight: '600', color: '#16344b' }, status: { fontWeight: '600', color: '#135d56' },
  tabs: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, tab: { backgroundColor: '#fff', padding: 12, borderRadius: 8 },
  selected: { backgroundColor: '#254d70' }, card: { backgroundColor: 'white', borderRadius: 12, padding: 18, gap: 12 },
  button: { backgroundColor: '#254d70', borderRadius: 8, padding: 12, alignItems: 'center' }, buttonText: { color: 'white', fontWeight: '600' },
  field: { borderWidth: 1, borderColor: '#c7d1da', borderRadius: 8, padding: 12, color: '#16344b' },
  item: { borderBottomWidth: 1, borderColor: '#e3e9ef', paddingVertical: 8, gap: 4 }
});
