/* OBS WebSocket v5 client. No third party runtime dependencies. */
(function (root) {
  const defaults = {host:'127.0.0.1',port:4455,password:'',font:'monospace',fontSize:25,background:'#101318',text:'#ffffff',recording:'#ff4545',paused:'#ffc247',idle:'#a3adba'};
  function settings(value = {}) {
    const s = {...defaults, ...value, language:TimerI18n.languageFor(value)};
    s.host = String(s.host || defaults.host).trim();
    s.port = Number(s.port) || 4455;
    s.fontSize = Math.max(16, Math.min(34, Number(s.fontSize) || 25));
    for (const key of ['background','text','recording','paused','idle']) if (!/^#[0-9a-f]{6}$/i.test(s[key])) s[key] = defaults[key];
    if (!['monospace','Arial','Verdana'].includes(s.font)) s.font = 'monospace';
    return s;
  }
  function display(status, phase, language = 'en') {
    const t = key => TimerI18n.translate(language,key);
    if (phase !== 'ready') return {time:'--:--:--',label:t(phase === 'auth' ? 'auth' : phase === 'error' ? 'error' : 'offline'),kind:'idle'};
    if (!status || !status.outputActive) return {time:'00:00:00',label:t('idle'),kind:'idle'};
    const time = /^(\d+:\d{2}:\d{2})/.exec(status.outputTimecode || '');
    return {time:time ? time[1] : '--:--:--',label:t(status.outputPaused ? 'paused' : 'recording'),kind:status.outputPaused ? 'paused' : 'recording'};
  }
  async function authentication(password, salt, challenge) {
    const hash = async value => {
      const bytes = new Uint8Array(await root.crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)));
      return btoa(String.fromCharCode(...bytes));
    };
    return hash((await hash(password + salt)) + challenge);
  }
  class ObsClient {
    constructor(config, update) {
      this.config = settings(config); this.update = update; this.pending = new Map(); this.sequence = 0;
      this.phase = 'offline'; this.stopped = false; this.connect();
    }
    publish(phase, status) { if (this.stopped) return; this.phase = phase; this.status = status; this.update(display(status,phase,this.config.language)); }
    connect() {
      if (this.stopped) return;
      this.publish('offline');
      let ws;
      try {
        const host = this.config.host.includes(':') && !this.config.host.startsWith('[') ? `[${this.config.host}]` : this.config.host;
        ws = this.socket = new WebSocket(`ws://${host}:${this.config.port}`);
      } catch (_) { this.retry(); return; }
      const watchdog = setTimeout(() => ws.close(),8000);
      ws.onmessage = async event => {
        if (this.socket !== ws || this.stopped) return;
        try {
          const {op,d} = JSON.parse(event.data);
          if (op === 0) {
            const identify = {rpcVersion:1,eventSubscriptions:64};
            if (d.authentication) identify.authentication = await authentication(this.config.password,d.authentication.salt,d.authentication.challenge);
            if (ws.readyState === 1) ws.send(JSON.stringify({op:1,d:identify}));
          } else if (op === 2) {
            clearTimeout(watchdog); this.phase = 'ready'; this.poll();
            this.poller = setInterval(() => this.poll(),1000);
          } else if (op === 5 && d.eventType === 'RecordStateChanged') {
            this.poll();
          } else if (op === 7) {
            const request = this.pending.get(d.requestId);
            if (request) {
              clearTimeout(request.timer); this.pending.delete(d.requestId);
              d.requestStatus.result ? request.resolve(d.responseData || {}) : request.reject(new Error('OBS rejected the request'));
            }
          }
        } catch (_) { this.publish('error'); ws.close(); }
      };
      ws.onerror = () => ws.close();
      ws.onclose = event => {
        clearTimeout(watchdog); clearInterval(this.poller);
        this.rejectPending();
        if (!this.stopped) { this.publish(event.code === 4009 ? 'auth' : 'offline'); this.retry(); }
      };
    }
    retry() { clearTimeout(this.reconnect); this.reconnect = setTimeout(() => this.connect(),3000); }
    request(requestType) {
      if (this.phase !== 'ready' || this.socket?.readyState !== 1) return Promise.reject(new Error('OBS disconnected'));
      const requestId = String(++this.sequence);
      return new Promise((resolve,reject) => {
        const timer = setTimeout(() => { this.pending.delete(requestId); reject(new Error('OBS did not respond')); this.socket.close(); },5000);
        this.pending.set(requestId,{resolve,reject,timer});
        this.socket.send(JSON.stringify({op:6,d:{requestType,requestId}}));
      });
    }
    async poll() {
      if (this.polling) return;
      this.polling = true;
      try { this.publish('ready',await this.request('GetRecordStatus')); }
      catch (_) { if (!this.stopped && this.socket?.readyState === 1) { this.publish('error'); this.socket.close(); } }
      finally { this.polling = false; }
    }
    rejectPending() { for (const r of this.pending.values()) { clearTimeout(r.timer); r.reject(new Error('OBS disconnected')); } this.pending.clear(); }
    stop() { this.stopped = true; clearTimeout(this.reconnect); clearInterval(this.poller); this.rejectPending(); this.socket?.close(); }
  }
  root.RecordingTimer = {defaults,settings,display,authentication,ObsClient};
})(globalThis);
