import { mountPixelSnow } from '../library/pixel-snow.js';
import { meta } from './meta.js';

// The language is given in the address (?lang=en or ?lang=ru, as on anashk.in) and remembered;
// without one the page opens in the language picked last, else in Russian.
const asked = new URLSearchParams(location.search).get('lang');
const askedLanguage = asked === 'en' || asked === 'eng' ? 'en' : asked === 'ru' ? 'ru' : '';
let savedLanguage = '';
try {
  if (askedLanguage) localStorage.setItem('lang', askedLanguage);
  else savedLanguage = localStorage.getItem('lang') || '';
} catch { /* storage is off: the address alone decides */ }
const english = (askedLanguage || savedLanguage) === 'en';
if (!askedLanguage && savedLanguage) {
  const params = new URLSearchParams(location.search);
  params.set('lang', savedLanguage);
  history.replaceState(history.state, '', `${location.pathname}?${params}${location.hash}`);
}
// the links to the author open anashk.in in the same language
for (const link of document.querySelectorAll('a[href^="https://anashk.in/"]')) {
  link.href = `https://anashk.in/?lang=${english ? 'en' : 'ru'}`;
}
if (english) {
  document.documentElement.lang = 'en';
  document.title = meta.en.title;
  document.querySelector('meta[name="description"]').content = meta.en.description;
  document.querySelector('[hreflang="ru"]').removeAttribute('aria-current');
  document.querySelector('[hreflang="en"]').setAttribute('aria-current', 'true');
  for (const element of document.querySelectorAll('[data-en]')) {
    element.textContent = element.dataset.en;
  }
  for (const element of document.querySelectorAll('[data-en-label]')) {
    element.setAttribute('aria-label', element.dataset.enLabel);
  }
}

const form = document.querySelector('#settings');
const code = document.querySelector('#generated-code');
const number = new Intl.NumberFormat(english ? 'en-US' : 'ru-RU');
const seconds = english ? 's' : 'сек';
const rangeFormats = {
  cellSize: (value) => `${value}px`,
  density: (value) => `${number.format(value)}×`,
  // The weather slider names the snowfall instead of showing a number.
  storm: (value) => {
    const names = english ? ['calm', 'snowfall', 'heavy snow', 'blizzard'] : ['спокойно', 'снегопад', 'сильный снег', 'метель'];
    return names[value < 0.25 ? 0 : value < 0.55 ? 1 : value < 0.8 ? 2 : 3];
  },
  meltInterval: (value) => value === 0 ? (english ? 'off' : 'выключено') : `${number.format(value)} ${seconds}`,
  maxSettled: (value) => number.format(value),
};

let snow;
let previousOptions;

// Highlight the JavaScript forms used by the examples and generated options.
function writeJavaScript(target, source) {
  const tokens = /('(?:\\.|[^'\\])*')|(\b(?:import|from|const)\b)|(\b\d+(?:\.\d+)?\b)|(\b\w+(?=\s*:))|(\b\w+(?=\s*\())/g;
  const styles = ['string', 'keyword', 'number', 'property', 'function'];
  const content = document.createDocumentFragment();
  let end = 0;
  for (const match of source.matchAll(tokens)) {
    content.append(source.slice(end, match.index));
    const token = document.createElement('span');
    const style = styles[match.slice(1).findIndex(Boolean)];
    token.className = `syntax-${style}`;
    token.textContent = match[0];
    content.append(token);
    end = match.index + match[0].length;
  }
  content.append(source.slice(end));
  target.replaceChildren(content);
}

function updateSettings() {
  const options = {};
  for (const control of form.querySelectorAll('input[type="range"]')) {
    const value = control.valueAsNumber;
    form.querySelector(`output[for="${control.id}"]`).value = rangeFormats[control.id](value);
    const progress = (value - Number(control.min)) / (Number(control.max) - Number(control.min));
    control.style.setProperty('--progress', `${progress * 100}%`);
    options[control.name] = control.name === 'meltInterval' ? value * 1000 : value;
  }
  options.scroll = form.elements.scroll.value;
  options.mobile = form.elements.mobile.value;

  const entries = Object.entries(options).map(([name, value]) => {
    return `  ${name}: ${typeof value === 'string' ? `'${value}'` : value},`;
  });
  writeJavaScript(code, [
    'import { mountPixelSnow }',
    "  from './library/pixel-snow.js';",
    '',
    'const snow = mountPixelSnow({',
    ...entries,
    '});',
  ].join('\n'));

  // Cell size, scroll and phone modes are set at mount time. Other settings update in place.
  if (!snow || previousOptions.cellSize !== options.cellSize || previousOptions.scroll !== options.scroll
    || previousOptions.mobile !== options.mobile) {
    snow?.destroy();
    snow = mountPixelSnow(options);
  } else {
    snow.configure(options);
  }
  previousOptions = options;
}

form.addEventListener('input', updateSettings);
for (const example of document.querySelectorAll('[data-syntax="js"]')) {
  writeJavaScript(example, example.textContent);
}
updateSettings();

const feedback = document.querySelector('#copy-feedback');
let feedbackTimer;

async function copyText(source) {
  try {
    await navigator.clipboard.writeText(source);
  } catch {
    const field = document.createElement('textarea');
    field.value = source;
    field.setAttribute('readonly', '');
    Object.assign(field.style, { position: 'fixed', inset: '0 auto auto -10000px' });
    document.body.append(field);
    const previousFocus = document.activeElement;
    try {
      field.select();
      if (!document.execCommand('copy')) throw new Error('Copy failed');
    } finally {
      field.remove();
      previousFocus?.focus();
    }
  }
}

// Yandex Metrica goals: who actually takes the library.
function goal(name) {
  window.ym?.(93438186, 'reachGoal', name);
}

for (const link of document.querySelectorAll('a[download]')) {
  link.addEventListener('click', () => goal('download_js'));
}

for (const button of document.querySelectorAll('[data-copy]')) {
  button.addEventListener('click', async () => {
    goal(button.dataset.copy === 'install-command' ? 'copy_npm' : 'copy_code');
    try {
      await copyText(document.getElementById(button.dataset.copy).textContent);
      feedback.textContent = english ? 'Copied' : 'Скопировано';
    } catch {
      feedback.textContent = english ? 'Copy failed. Select the text to copy it manually.' : 'Не удалось скопировать. Выделите текст вручную.';
    }
    clearTimeout(feedbackTimer);
    feedbackTimer = setTimeout(() => { feedback.textContent = ''; }, 2500);
  });
}
