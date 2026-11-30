// SDK debug logging includes host settings messages; silence it to keep passwords out of logs.
Utils.log = () => {};
const instances = new Map();
function draw(context, value, config) {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 144;
  const c = canvas.getContext('2d');
  c.fillStyle = config.background; c.fillRect(0,0,144,144);
  c.fillStyle = config[value.kind]; c.beginPath(); c.arc(72,29,8,0,Math.PI*2); c.fill();
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = config.text;
  let size = config.fontSize;
  do { c.font = `bold ${size--}px ${config.font}`; } while (c.measureText(value.time).width > 136 && size > 12);
  c.fillText(value.time,72,76);
  c.fillStyle = config[value.kind];
  size = 16;
  do { c.font = `${size--}px Arial`; } while (c.measureText(value.label).width > 136 && size > 10);
  c.fillText(value.label,72,111);
  $UD.setBaseDataIcon(context,canvas.toDataURL('image/png'));
}
function configure(message) {
  if (!message.context) return;
  const previous = instances.get(message.context);
  const config = RecordingTimer.settings({...previous?.config,...message.param});
  previous?.client.stop();
  const instance = {config, active:previous?.active ?? true};
  instances.set(message.context,instance);
  instance.client = new RecordingTimer.ObsClient(config, value => {
    instance.value = value;
    if (instance.active) draw(message.context,value,config);
  });
}
$UD.onAdd(configure);
$UD.onParamFromApp(configure);
$UD.onParamFromPlugin(configure);
$UD.onSetActive(message => {
  const i = instances.get(message.context);
  if (!i && message.active) { configure(message); return; }
  if (i) { i.active = message.active; if (i.active && i.value) draw(message.context,i.value,i.config); }
});
$UD.onClear(message => { for (const item of message.param || []) { instances.get(item.context)?.client.stop(); instances.delete(item.context); } });
// Display only: pressing the key never sends an OBS command.
$UD.onRun(() => {});
$UD.connect('com.ulanzi.ulanzistudio.obsrecordingtimer');
