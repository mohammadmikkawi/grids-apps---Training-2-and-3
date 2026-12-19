import assert from 'node:assert/strict';
import { HubConnectionBuilder } from '@microsoft/signalr';
const base = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5050';
const api = async (path, options) => {
  const response=await fetch(base+path,options);
  if(!response.ok) throw Error('HTTP '+response.status);
  return response.json();
};
await api('/health');
const id='lab-'+Date.now();
const body=JSON.stringify({id,text:'Integration check',createdAt:new Date().toISOString()});
const options={method:'POST',headers:{'Content-Type':'application/json'},body};
await api('/api/notes',options);await api('/api/notes',options);
assert.equal((await api('/api/notes')).filter(n=>n.id===id).length,1);
console.log('PASS: duplicate note ID is idempotent');
const a=new HubConnectionBuilder().withUrl(base+'/hub/messages').build();
const b=new HubConnectionBuilder().withUrl(base+'/hub/messages').build();
try {
  await a.start();await b.start();
  const text='Live check '+id;
  let timer;
  const received=new Promise((resolve,reject)=>{
    timer=setTimeout(()=>reject(Error('Timed out waiting for message')),5000);
    b.on('MessageReceived',m=>{if(m.text===text){clearTimeout(timer);resolve(m)}});
  });
  try {
    const [message]=await Promise.all([received,a.invoke('SendMessage','Integration',text)]);
    assert.equal(message.sender,'Integration');assert.equal(message.text,text);
    console.log('PASS: SignalR broadcasts to a separate client');
  } finally {clearTimeout(timer)}
} finally { await Promise.allSettled([a.stop(),b.stop()]); }
