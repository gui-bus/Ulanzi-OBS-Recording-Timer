Utils.log = () => {};
const form = document.getElementById('settings');
let savedSettings = {};
function load(message) {
  savedSettings = {...savedSettings,...message.param};
  const value = RecordingTimer.settings(savedSettings);
  for (const input of form.elements) if (input.name && value[input.name] !== undefined) input.value = value[input.name];
}
$UD.onAdd(load); $UD.onParamFromApp(load);
form.addEventListener('submit', event => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  savedSettings = RecordingTimer.settings(Object.fromEntries(new FormData(form)));
  $UD.sendParamFromPlugin(savedSettings);
  document.getElementById('saved').textContent = 'Configurações enviadas. Confira o estado no botão.';
});
$UD.connect('com.ulanzi.ulanzistudio.obsrecordingtimer.timer');
