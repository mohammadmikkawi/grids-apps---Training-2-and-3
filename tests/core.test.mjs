import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runLimited } from '../mobile/src/core/asyncTasks.ts';
import { retry, HttpError } from '../mobile/src/core/retry.ts';
import { enqueue, flush } from '../mobile/src/core/outbox.ts';
import { appendMessage } from '../mobile/src/core/events.ts';
const pause = ms => new Promise(r => setTimeout(r, ms));
const note = id => ({id, text:'Note '+id, createdAt:'2026-01-01T00:00:00Z'});
const message = id => ({id, sender:'Student', text:id, timestamp:'2026-01-01T00:00:00Z'});

test('async: stable order, limited concurrency', async () => {
  let active=0, peak=0;
  const result=await runLimited([30, 1, 5, 2].map((ms,i)=>async()=>{ active++;peak=Math.max(peak,active);await pause(ms);active--;return i; }),2);
  assert.equal(peak,2);assert.deepEqual(result.map(x=>x.value),[0,1,2,3]);
});
test('async: rejected worker does not cancel peers',async()=>{
  const r=await runLimited([async()=>{throw new Error('bad')},async()=>42],1);
  assert.deepEqual(r,[{ok:false,error:'bad'},{ok:true,value:42}]);
});
test('async: empty inputs and invalid limit',async()=>{
  assert.deepEqual(await runLimited([],2),[]);
  await assert.rejects(runLimited([],0),RangeError);
});
test('retry: recovery with exponential delays',async()=>{
  let count=0;const delays=[];
  const result=await retry(async()=>{if(++count<3)throw new HttpError(503);return 'ok'}, {pause:async ms=>{delays.push(ms)}});
  assert.equal(result,'ok');assert.deepEqual(delays,[300,600]);
});
test('retry: permanent client errors are not retried',async()=>{
  let count=0;
  await assert.rejects(retry(async()=>{count++;throw new HttpError(400)},{pause:async()=>{}}),HttpError);
  assert.equal(count,1);
});
test('retry: bounded failures',async()=>{
  let count=0;
  await assert.rejects(retry(async()=>{count++;throw Error('offline')},{attempts:2,pause:async()=>{}}),/offline/);
  assert.equal(count,2);
});
test('retry: invalid attempts rejected',async()=>{await assert.rejects(retry(async()=>true,{attempts:0}),RangeError)});
test('outbox: duplicate id does not enqueue twice',()=>{
  const first=enqueue([],note('a'));assert.equal(enqueue(first,note('a')).length,1);
});
test('outbox: invalid empty text rejected',()=>{assert.throws(()=>enqueue([],{...note('a'),text:' '}))});
test('outbox: failed item remains after successful checkpoint',async()=>{
  const checkpoints=[];
  const r=await flush([note('a'),note('b'),note('c')],async item=>{if(item.id==='b')throw Error('offline')},async remaining=>{checkpoints.push(remaining.map(n=>n.id))});
  assert.equal(r.sent,1);assert.deepEqual(r.remaining.map(n=>n.id),['b','c']);assert.deepEqual(checkpoints,[['b','c']]);
});
test('outbox: replay after failed checkpoint retains identical id',async()=>{
  const input=[note('a')];let seen=[];
  const r=await flush(input,async item=>{seen.push(item.id)},async()=>{throw Error('disk')});
  assert.equal(r.sent,0);assert.deepEqual(r.remaining,input);
  const done=await flush(r.remaining,async item=>{seen.push(item.id)});
  assert.equal(done.sent,1);assert.deepEqual(done.remaining,[]);assert.deepEqual(seen,['a','a']);
});
test('events: duplicate messages ignored',()=>{const first=appendMessage([],message('1'));assert.deepEqual(appendMessage(first,message('1')),first)});
test('events: only latest messages retained',()=>{const first=[message('1'),message('2')];assert.deepEqual(appendMessage(first,message('3'),2).map(m=>m.id),['2','3'])});
