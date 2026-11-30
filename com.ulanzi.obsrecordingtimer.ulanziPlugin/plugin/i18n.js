/* Shared translations for the settings interface and key display. */
(function (root) {
  const messages = {
  "en": {
    "title": "OBS recording time",
    "instructions": "In OBS: Tools → WebSocket Server Settings. Enable the server and enter the connection details below.",
    "language": "Language",
    "host": "OBS address",
    "port": "Port",
    "password": "WebSocket password",
    "font": "Font",
    "monospace": "Monospace",
    "fontSize": "Timer font size",
    "background": "Background",
    "text": "Text",
    "recording": "Recording",
    "paused": "Paused",
    "idle": "Idle",
    "save": "Save and connect",
    "saved": "Settings sent. Check the status on the key.",
    "privacy": "The password is stored in Ulanzi Studio’s local settings. This key is a display only: pressing it does not change the recording.",
    "offline": "Disconnected",
    "auth": "Invalid password",
    "error": "OBS error"
  },
  "pt-BR": {
    "title": "Tempo de gravação do OBS",
    "instructions": "No OBS: Ferramentas → Configurações do servidor WebSocket. Ative o servidor e informe os dados abaixo.",
    "language": "Idioma",
    "host": "Endereço do OBS",
    "port": "Porta",
    "password": "Senha do WebSocket",
    "font": "Fonte",
    "monospace": "Monoespaçada",
    "fontSize": "Tamanho do contador",
    "background": "Fundo",
    "text": "Texto",
    "recording": "Gravando",
    "paused": "Pausado",
    "idle": "Em espera",
    "save": "Salvar e conectar",
    "saved": "Configurações enviadas. Confira o estado no botão.",
    "privacy": "A senha é armazenada nas configurações locais do Ulanzi Studio. Este botão é apenas um visor: pressioná-lo não altera a gravação.",
    "offline": "Sem conexão",
    "auth": "Senha inválida",
    "error": "Erro no OBS"
  }
};
  const normalize = language => Object.prototype.hasOwnProperty.call(messages, language) ? language : 'en';
  function translate(language, key) { return messages[normalize(language)][key] ?? messages.en[key] ?? key; }
  function languageFor(settings = {}) {
    if (Object.prototype.hasOwnProperty.call(settings, 'language')) return normalize(settings.language);
    // Version 1.0 saved connection/appearance settings without a language field.
    return ['host','port','password','font','fontSize','background','text','recording','paused','idle'].some(key => Object.prototype.hasOwnProperty.call(settings,key)) ? 'pt-BR' : 'en';
  }
  root.TimerI18n = {messages,normalize,translate,languageFor};
})(globalThis);
