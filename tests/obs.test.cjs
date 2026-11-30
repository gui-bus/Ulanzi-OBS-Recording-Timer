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
  vm.createContext(scope); vm.runInContext(fs.readFileSync('com.ulanzi.obsrecordingtimer.ulanziPlugin/plugin/i18n.js','utf8'),scope); vm.runInContext(source,scope);
  return {scope,api:scope.RecordingTimer,Socket,timers};
}
const flush = () => new Promise(resolve => setImmediate(resolve));
test('formats OBS time, pause, idle, and hides stale time on disconnection', () => {
  const {api} = harness();
  assert.equal(api.display({outputActive:true,outputTimecode:'02:14:37.913'},'ready').time,'02:14:37');
  assert.equal(api.display({outputActive:true,outputPaused:true,outputTimecode:'01:20:23.500'},'ready').label,'Paused');
  assert.equal(api.display({outputActive:false,outputTimecode:'02:00:00.000'},'ready').time,'00:00:00');
  assert.equal(api.display({outputActive:true,outputTimecode:'02:00:00.000'},'offline').time,'--:--:--');
  assert.equal(api.display(null,'auth').label,'Invalid password');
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
  await flush(); assert.equal(values.at(-1).label,'Paused');
  assert.ok(ws.sent.filter(x => x.op === 6).every(x => x.d.requestType === 'GetRecordStatus'));
  ws.close(); assert.equal(values.at(-1).time,'--:--:--');
  const reconnect = [...timers.values()].find(x => x.ms === 3000); assert.ok(reconnect);
  reconnect.fn(); assert.equal(Socket.all.length,2);
  client.stop(); assert.equal(Socket.all[1].readyState,3); assert.equal(client.pending.size,0);
});
test('authentication failure is visible, retries, and stop prevents reconnect', () => {
  const {api,Socket,timers} = harness(); let value;
  const client = new api.ObsClient({},v => value = v);
  Socket.all[0].close(4009); assert.equal(value.label,'Invalid password');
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


test('all status labels use the selected language and keep the same timecode', () => {
  const {api} = harness();
  for (const language of ['en','pt-BR']) {
    const expected = language === 'en' ? ['Idle','Recording','Paused','Disconnected','Invalid password','OBS error'] : ['Em espera','Gravando','Pausado','Sem conexão','Senha inválida','Erro no OBS'];
    const states = [[{outputActive:false},'ready'],[{outputActive:true,outputTimecode:'02:00:03.500'},'ready'],[{outputActive:true,outputPaused:true,outputTimecode:'02:00:03.500'},'ready'],[null,'offline'],[null,'auth'],[null,'error']];
    states.forEach(([status,phase],index) => assert.equal(api.display(status,phase,language).label,expected[index]));
    assert.equal(api.display(states[1][0],'ready',language).time,'02:00:03');
  }
});

test('new keys default to English; existing settings retain Portuguese and credentials', () => {
  const {api} = harness();
  assert.equal(api.settings({}).language,'en');
  const legacy = {host:'localhost',port:4456,password:'test-only',font:'Verdana',recording:'#123456'};
  const migrated = api.settings(legacy);
  assert.equal(migrated.language,'pt-BR');
  for (const key of Object.keys(legacy)) assert.equal(migrated[key],legacy[key]);
  assert.equal(api.settings({...migrated,language:'en'}).language,'en');
  assert.equal(api.settings({language:'unsupported'}).language,'en');
});

test('OBS client publishes labels in the key language', () => {
  const {api} = harness(); let value;
  const client = new api.ObsClient({language:'pt-BR'},v => value = v);
  assert.equal(value.label,'Sem conexão');
  client.publish('ready',{outputActive:true,outputTimecode:'01:00:00.000'});
  assert.equal(value.label,'Gravando');
  client.stop();
});

test('settings language changes translate the entire form and save without losing connection values', () => {
  const {scope,api} = harness(); const handlers = {}; const events = {};
  const fields = Object.entries(api.settings({})).map(([name,value]) => ({name,value:String(value),addEventListener(type,fn){ events[name+':'+type] = fn; }}));
  const language = fields.find(f => f.name === 'language');
  const notice = {textContent:''};
  const translated = Object.keys(scope.TimerI18n.messages.en).map(key => ({dataset:{i18n:key},textContent:''}));
  const form = {elements:fields,reportValidity:() => true,addEventListener(type,fn){ events[type] = fn; }};
  scope.Utils = {};
  scope.FormData = class { constructor() { return fields.map(f => [f.name,f.value]); } };
  scope.document = {documentElement:{},getElementById:id => id === 'settings' ? form : id === 'language' ? language : notice,querySelectorAll:() => translated};
  let submitted;
  scope.$UD = {onAdd:fn => handlers.add = fn,onParamFromApp:fn => handlers.param = fn,sendParamFromPlugin:value => submitted = value,connect(){}};
  vm.runInContext(fs.readFileSync('com.ulanzi.obsrecordingtimer.ulanziPlugin/property-inspector/inspector.js','utf8'),scope);
  assert.equal(scope.document.documentElement.lang,'en');
  handlers.add({param:{host:'localhost',password:'test-only',port:4456}});
  assert.equal(language.value,'pt-BR');
  for (const element of translated) assert.equal(element.textContent,scope.TimerI18n.messages['pt-BR'][element.dataset.i18n]);
  language.value = 'en'; events['language:change']();
  for (const element of translated) assert.equal(element.textContent,scope.TimerI18n.messages.en[element.dataset.i18n]);
  events.submit({preventDefault(){}});
  assert.equal(submitted.language,'en'); assert.equal(submitted.host,'localhost'); assert.equal(submitted.password,'test-only'); assert.equal(submitted.port,4456);
  assert.equal(notice.textContent,scope.TimerI18n.messages.en.saved);
  handlers.param({param:submitted}); assert.equal(language.value,'en');
});

test('translation dictionaries cover every interface label in both languages', () => {
  const {scope} = harness();
  const dictionaries = scope.TimerI18n.messages;
  assert.deepEqual(Object.keys(dictionaries.en).sort(),Object.keys(dictionaries['pt-BR']).sort());
  const html = fs.readFileSync('com.ulanzi.obsrecordingtimer.ulanziPlugin/property-inspector/inspector.html','utf8');
  for (const [,key] of html.matchAll(/data-i18n="([^"]+)"/g)) {
    for (const language of ['en','pt-BR']) assert.ok(dictionaries[language][key],language+':'+key);
  }
});
