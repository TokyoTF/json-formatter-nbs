const defaults = {
  theme: 'dark',
  fontSize: 14,
  fontFamily: 'monospace',
  bgImage: '',
  bgOpacity: 1,
  bgBlur: 0,
  keyColor: '#9cdcfe',
  stringColor: '#ce9178',
  numberColor: '#b5cea8',
  booleanColor: '#569cd6',
  collapseInitially: false,
  showTypes: false
};

const elements = {
  theme: document.getElementById('theme'),
  fontSize: document.getElementById('fontSize'),
  fontFamily: document.getElementById('fontFamily'),
  bgImage: document.getElementById('bgImage'),
  bgOpacity: document.getElementById('bgOpacity'),
  bgBlur: document.getElementById('bgBlur'),
  keyColor: document.getElementById('keyColor'),
  stringColor: document.getElementById('stringColor'),
  numberColor: document.getElementById('numberColor'),
  booleanColor: document.getElementById('booleanColor'),
  collapseInitially: document.getElementById('collapseInitially'),
  showTypes: document.getElementById('showTypes')
};

function loadSettings() {
  chrome.storage.local.get(defaults, (items) => {
    for (const key in elements) {
      if (elements[key]) {
        if (elements[key].type === 'checkbox') {
          elements[key].checked = items[key];
        } else {
          elements[key].value = items[key];
        }
      }
    }
  });
}

function saveSetting(e) {
  const key = e.target.id;
  const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
  chrome.storage.local.set({ [key]: value });
}

function resetSettings() {
  chrome.storage.local.set(defaults, () => {
    loadSettings();
  });
}

document.addEventListener('DOMContentLoaded', loadSettings);

for (const key in elements) {
  if (elements[key]) {
    elements[key].addEventListener('change', saveSetting);
    elements[key].addEventListener('input', saveSetting);
  }
}

document.getElementById('resetBtn').addEventListener('click', resetSettings);
