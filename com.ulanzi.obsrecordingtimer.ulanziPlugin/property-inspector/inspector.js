Utils.log = () => {};
const form = document.getElementById('settings');
const languageInput = document.getElementById('language');
const savedNotice = document.getElementById('saved');
let savedSettings = {};
function translateForm() {
  const language = TimerI18n.normalize(languageInput.value);
  document.documentElement.lang = language;
  document.title = TimerI18n.translate(language,'title');
  for (const element of document.querySelectorAll('[data-i18n]')) {
    element.textContent = TimerI18n.translate(language,element.dataset.i18n);
  }
  if (savedNotice.textContent) savedNotice.textContent = TimerI18n.translate(language,'saved');
}
function load(message) {
  savedSettings = {...savedSettings,...message.param};
  const value = RecordingTimer.settings(savedSettings);
  for (const input of form.elements) if (input.name && value[input.name] !== undefined) input.value = value[input.name];
  translateForm();
}
$UD.onAdd(load); $UD.onParamFromApp(load);
languageInput.addEventListener('change',translateForm);
form.addEventListener('submit', event => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  savedSettings = RecordingTimer.settings(Object.fromEntries(new FormData(form)));
  $UD.sendParamFromPlugin(savedSettings);
  translateForm();
  savedNotice.textContent = TimerI18n.translate(savedSettings.language,'saved');
});
translateForm();
$UD.connect('com.ulanzi.ulanzistudio.obsrecordingtimer.timer');
