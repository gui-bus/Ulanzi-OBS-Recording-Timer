const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {webcrypto,createHash} = require('node:crypto');
const source = fs.readFileSync('com.ulanzi.obsrecordingtimer.ulanziPlugin/plugin/obs.js','utf8');
function harness() {
  const timers = new Map(); let id = 0;
  class Socket {
    static all = [];
    constructor(url) { this.url = url; this.readyState = 1; this.sent = []; Socket.all.push(this); }
    send(data) { this.sent.push(JSON.parse(data)); }
    receive(data) { return this.onmessage({data:JSON.stringify(data)}); }
    close(code = 1006) { this.readyState = 3; this.onclose?.({code}); }
  }
  const scope = {WebSocket:Socket,crypto:webcrypto,TextEncoder,btoa,console,
    setTimeout:(fn,ms) => { timers.set(++id,{fn,ms}); return id; },clearTimeout:i => timers.delete(i),
    setInterval:(fn,ms) => { timers.set(++id,{fn,ms,interval:true}); return id; },clearInterval:i => timers.delete(i)};
  vm.createContext(scope); vm.runInContext(source,scope);
  return {scope,api:scope.RecordingTimer,Socket,timers};
}
const flush = () => new Promise(resolve => setImmediate(resolve));
test('formats OBS time, pause, idle, and hides stale time on disconnection', () => {
  const {api} = harness();
  assert.equal(api.display({outputActive:true,outputTimecode:'02:14:37.913'},'ready').time,'02:14:37');
  assert.equal(api.display({outputActive:true,outputPaused:true,outputTimecode:'01:20:23.500'},'ready').label,'Pausado');
  assert.equal(api.display({outputActive:false,outputTimecode:'02:00:00.000'},'ready').time,'00:00:00');
  assert.equal(api.display({outputActive:true,outputTimecode:'02:00:00.000'},'offline').time,'--:--:--');
  assert.equal(api.display(null,'auth').label,'Senha inválida');
  assert.equal(api.display({outputActive:true,outputTimecode:'100:00:00.000'},'ready').time,'100:00:00');
});
test('OBS challenge authentication matches protocol SHA256/base64', async () => {
  const {api} = harness(); const hash = x => createHash('sha256').update(x).digest('base64');
  assert.equal(await api.authentication('senha ç','salt','challenge'),hash(hash('senha çsalt')+'challenge'));
});
test('handshake, polling, pause event, reconnect, cleanup; only read requests', async () => {
  const {api,Socket,timers} = harness(); const values = [];
  const client = new api.ObsClient({},v => values.push(v)); const ws = Socket.all[0];
  await ws.receive({op:0,d:{rpcVersion:1}});
  assert.equal(ws.sent[0].op,1); assert.equal(ws.sent[0].d.eventSubscriptions,64);
  await ws.receive({op:2,d:{negotiatedRpcVersion:1}});
  let request = ws.sent.at(-1).d;
  assert.equal(request.requestType,'GetRecordStatus');
  await ws.receive({op:7,d:{requestId:request.requestId,requestStatus:{result:true},responseData:{outputActive:true,outputPaused:false,outputTimecode:'02:00:03.000'}}});
  await flush(); assert.equal(values.at(-1).time,'02:00:03');
  await ws.receive({op:5,d:{eventType:'RecordStateChanged'}});
  request = ws.sent.at(-1).d;
  await ws.receive({op:7,d:{requestId:request.requestId,requestStatus:{result:true},responseData:{outputActive:true,outputPaused:true,outputTimecode:'02:00:03.000'}}});
  await flush(); assert.equal(values.at(-1).label,'Pausado');
  assert.ok(ws.sent.filter(x => x.op === 6).every(x => x.d.requestType === 'GetRecordStatus'));
  ws.close(); assert.equal(values.at(-1).time,'--:--:--');
  const reconnect = [...timers.values()].find(x => x.ms === 3000); assert.ok(reconnect);
  reconnect.fn(); assert.equal(Socket.all.length,2);
  client.stop(); assert.equal(Socket.all[1].readyState,3); assert.equal(client.pending.size,0);
});
test('authentication failure is visible, retries, and stop prevents reconnect', () => {
  const {api,Socket,timers} = harness(); let value;
  const client = new api.ObsClient({},v => value = v);
  Socket.all[0].close(4009); assert.equal(value.label,'Senha inválida');
  const retry = [...timers.values()].find(x => x.ms === 3000);
  client.stop(); retry.fn(); assert.equal(Socket.all.length,1);
});
test('request watchdog closes stalled OBS connection and reconnects', async () => {
  const {api,Socket,timers} = harness(); let value;
  const client = new api.ObsClient({},v => value = v); const ws = Socket.all[0];
  await ws.receive({op:2,d:{}});
  [...timers.values()].find(x => x.ms === 5000).fn(); await flush();
  assert.equal(value.time,'--:--:--'); assert.ok([...timers.values()].some(x => x.ms === 3000));
  client.stop();
});
test('Ulanzi run event has no OBS action; removed key disposes its connection', () => {
  const {scope,api} = harness(); const handlers = {}; let stopped = 0; let draws = 0;
  api.ObsClient = class { constructor(config,update) { update(api.display(null,'offline')); } stop() { stopped++; } };
  scope.Utils = {};
  scope.document = {createElement:() => ({getContext:() => ({fillRect(){},beginPath(){},arc(){},fill(){},fillText(){},measureText(){return {width:120};}}),toDataURL:() => 'data:image/png;base64,test'})};
  scope.$UD = {setBaseDataIcon(){draws++;},connect(){},...Object.fromEntries(['Add','ParamFromApp','ParamFromPlugin','SetActive','Clear','Run'].map(n => ['on'+n,fn => handlers[n] = fn]))};
  vm.runInContext(fs.readFileSync('com.ulanzi.obsrecordingtimer.ulanziPlugin/plugin/app.js','utf8'),scope);
  handlers.Add({context:'key1',param:{}}); assert.equal(draws,1);
  handlers.Run({context:'key1'}); assert.equal(stopped,0);
  handlers.Clear({param:[{context:'key1'}]}); assert.equal(stopped,1);
});
