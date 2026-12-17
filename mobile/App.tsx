import React, { useEffect, useState } from 'react';
import { Text, View, ScrollView, ActivityIndicator } from 'react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Session, auth, errorMessage } from './src/api';
import { Button, Card, Field, Notice, styles as s } from './src/components/ui';
import { Inventory } from './src/Inventory';
import { EmployeeManagement, AuditHistory } from './src/Management';

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: 15000 } } });

function Login({ initialMessage }: { initialMessage: string }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState('');
  const signIn = async () => {
    if (!email.trim() || !password) { setMessage('Enter your email and password'); return; }
    setPending(true); setMessage('');
    try { await auth.login(email.trim(), password); }
    catch (e) { setMessage(errorMessage(e)); }
    finally { setPending(false); }
  };
  return <Card><Text style={s.title}>StockGuard</Text><Text style={s.muted}>Inventory and expiry management</Text>
    <Field label="Email" value={email} onChange={setEmail} placeholder="name@company.com" />
    <Field label="Password" value={password} onChange={setPassword} password />
    <Button title={pending ? 'Signing in…' : 'Sign in'} disabled={pending} onPress={signIn} />
    <Notice text={message || initialMessage} />
    <Text style={s.muted}>Training demo: admin@stockguard.test or staff@stockguard.test / Demo1234!</Text>
  </Card>;
}
function Workspace({ session, onLogout }: { session: Session; onLogout: () => Promise<void> }) {
  const [tab, setTab] = useState('Inventory');
  const [pending, setPending] = useState(false);
  return <>
    <Card><View style={[s.row, { justifyContent: 'space-between' }]}>
      <View><Text style={s.title}>StockGuard</Text><Text style={s.muted}>{session.email} / {session.role}</Text></View>
      <Button title={pending ? 'Signing out…' : 'Sign out'} kind="secondary" disabled={pending}
        onPress={async () => { setPending(true); await onLogout(); setPending(false); }} />
    </View>
      <View style={s.row}>{(session.role === 'Admin' ? ['Inventory', 'Employees', 'Activity'] : ['Inventory']).map(t =>
        <Button key={t} title={t} kind={tab === t ? 'primary' : 'secondary'} onPress={() => setTab(t)} />)}</View>
    </Card>
    {tab === 'Employees' && session.role === 'Admin' ? <EmployeeManagement /> :
      tab === 'Activity' && session.role === 'Admin' ? <AuditHistory /> : <Inventory session={session} />}
  </>;
}
export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  useEffect(() => {
    const unsubscribe = auth.subscribe(value => {
      if (!value) queryClient.clear();
      setSession(value);
    });
    auth.restore().catch(e => setMessage(errorMessage(e))).finally(() => setLoading(false));
    return unsubscribe;
  }, []);
  const logout = async () => {
    setMessage('');
    try { await auth.logout(); } catch (e) { setMessage(errorMessage(e)); }
  };
  return <QueryClientProvider client={queryClient}><ScrollView keyboardShouldPersistTaps="handled" style={s.page} contentContainerStyle={s.content}>
    {loading ? <Card><ActivityIndicator /><Text>Checking saved session…</Text></Card> :
      session ? <Workspace key={session.email} session={session} onLogout={logout} /> : <Login initialMessage={message} />}
  </ScrollView></QueryClientProvider>;
}
