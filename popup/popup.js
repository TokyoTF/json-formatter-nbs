const DEFAULTS = { theme: 'dark', fontSize: 14, fontFamily: 'monospace', bgImage: '', bgDataUrl: '', bgOpacity: 1, bgBlur: 0, keyColor: '#9cdcfe', stringColor: '#ce9178', numberColor: '#b5cea8', booleanColor: '#569cd6', nullColor: '#569cd6', collapseInitially: false, showTypes: false };
const SETTING_KEYS = Object.keys(DEFAULTS);

const els = SETTING_KEYS.reduce((a, k) => (a[k] = document.getElementById(k), a), {});

const load = () => chrome.storage.local.get(DEFAULTS, items => Object.entries(els).forEach(([k, v]) => v && (v.type === 'checkbox' ? v.checked = items[k] : v.value = items[k])));

const save = e => {
  const k = e.target.id, v = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
  chrome.storage.local.set({ [k]: v }, () => {
    if (k === 'bgImage' && v) {
      chrome.runtime.sendMessage({ type: 'fetchImage', url: v }, r => {
        if (r?.dataUrl) chrome.storage.local.set({ bgDataUrl: r.dataUrl });
      });
    }
  });
};

const reset = () => chrome.storage.local.set(DEFAULTS, load);

document.addEventListener('DOMContentLoaded', load);
Object.values(els).forEach(el => el && (el.addEventListener('change', save), el.addEventListener('input', save)));
document.getElementById('resetBtn').addEventListener('click', reset);