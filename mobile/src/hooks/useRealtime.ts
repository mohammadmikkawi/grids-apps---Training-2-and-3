import { useEffect, useRef, useState } from 'react';
import { HubConnection, HubConnectionBuilder, HubConnectionState } from '@microsoft/signalr';
import { appendMessage, type LabMessage } from '../core/events';
import { baseUrl } from '../config';

export function useRealtime() {
  const [messages, setMessages] = useState<LabMessage[]>([]);
  const [status, setStatus] = useState('Connecting');
  const [problem, setProblem] = useState('');
  const [revision, setRevision] = useState(0);
  const ref = useRef<HubConnection | null>(null);
  useEffect(() => {
    let active = true;
    const connection = new HubConnectionBuilder().withUrl(baseUrl + '/hub/messages')
      .withAutomaticReconnect([0, 1000, 3000, 5000]).build();
    ref.current = connection;
    setStatus('Connecting'); setProblem('');
    const receive = (item: LabMessage) => { if (active) setMessages(old => appendMessage(old, item)); };
    connection.on('MessageReceived', receive);
    connection.onreconnecting(() => { if (active) setStatus('Reconnecting'); });
    connection.onreconnected(() => { if (active) { setStatus('Connected'); setProblem(''); } });
    connection.onclose(() => { if (active) setStatus('Disconnected'); });
    connection.start().then(() => { if (active) setStatus('Connected'); }).catch(e => {
      if (active) { setStatus('Disconnected'); setProblem(String(e.message || e)); }
    });
    return () => {
      active = false; connection.off('MessageReceived', receive); ref.current = null;
      void connection.stop().catch(() => {});
    };
  }, [revision]);
  async function send(name: string, text: string) {
    if (!ref.current || ref.current.state !== HubConnectionState.Connected) throw new Error('Not connected');
    await ref.current.invoke('SendMessage', name, text);
  }
  return { messages, status, problem, send, reconnect: () => setRevision(n => n + 1) };
}
