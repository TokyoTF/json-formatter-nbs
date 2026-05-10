const SETTING_KEYS = ['theme','fontSize','fontFamily','bgImage','bgDataUrl','bgOpacity','bgBlur','keyColor','stringColor','numberColor','booleanColor','nullColor','collapseInitially','showTypes'];

const E = (t, c, h) => { const el = document.createElement(t); if (c) el.className = c; if (h != null) el.innerHTML = h; return el; };
const T = (t, c, v) => { const el = document.createElement(t); if (c) el.className = c; el.textContent = v; return el; };

const type = v => v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v;

const collapsible = (open, close, label, preview) => {
  const wrap = E('span', 'jf-node', `<span class="jf-toggler">▼</span>${open}<span class="jf-type">${label}</span><span class="jf-preview"> ${preview} </span><div class="jf-children"></div>`);
  wrap.querySelectorAll('.jf-toggler, .jf-type, .jf-preview').forEach(e => e.onclick = () => wrap.classList.toggle('jf-collapsed'));
  return {wrap, children: wrap.querySelector('.jf-children'), close};
};

const node = (v, last = true) => {
  const el = E('span'), comma = last ? '' : ',';
  const t = type(v);

  if (t === 'null') el.innerHTML = `<span class="jf-null">null</span><span class="jf-type">null</span>${comma}`;
  else if (t === 'boolean') el.innerHTML = `<span class="jf-boolean">${v}</span><span class="jf-type">boolean</span>${comma}`;
  else if (t === 'number') el.innerHTML = `<span class="jf-number">${v}</span><span class="jf-type">number</span>${comma}`;
  else if (t === 'string') el.append(T('span', 'jf-string', `"${v}"`), E('span', 'jf-type', 'string'), document.createTextNode(comma));
  else if (t === 'array') {
    if (!v.length) el.innerHTML = `[]<span class="jf-type">array</span>${comma}`;
    else {
      const {wrap, children, close} = collapsible('[', ']', 'array', `${v.length} items`);
      v.forEach((i, x) => children.appendChild(node(i, x === v.length - 1)));
      wrap.appendChild(document.createTextNode(close + comma));
      el.appendChild(wrap);
    }
  } else if (t === 'object') {
    const keys = Object.keys(v);
    if (!keys.length) el.innerHTML = `{}<span class="jf-type">object</span>${comma}`;
    else {
      const {wrap, children} = collapsible('{ ', '}', 'object', `${keys.length} properties`);
      keys.forEach((k, x) => {
        const val = v[k], row = document.createElement('div'), t = type(val);
        if (t === 'array' || t === 'object') {
          const {wrap: sub, children: subChildren, close: subClose} = collapsible(t === 'array' ? '[ ' : '{ ', t === 'array' ? '],' : '},', t, `${Object.keys(val).length} ${t === 'array' ? 'items' : 'properties'}`);
          const keyEl = T('span', 'jf-key', `"${k}"`);
          keyEl.style.cursor = 'pointer';
          keyEl.onclick = () => sub.classList.toggle('jf-collapsed');
          sub.querySelectorAll('.jf-toggler, .jf-type, .jf-preview').forEach(e => e.onclick = () => sub.classList.toggle('jf-collapsed'));
          if (t === 'array') val.forEach((item, idx) => subChildren.appendChild(node(item, idx === val.length - 1)));
          else Object.keys(val).forEach((sk, sx) => { const sr = document.createElement('div'); sr.append(T('span', 'jf-key', `"${sk}"`), document.createTextNode(': '), node(val[sk], sx === Object.keys(val).length - 1)); subChildren.appendChild(sr); });
          sub.appendChild(document.createTextNode(subClose));
          row.append(keyEl, document.createTextNode(': '), sub);
        } else {
          row.append(T('span', 'jf-key', `"${k}"`), document.createTextNode(': '), node(val, x === keys.length - 1));
        }
        children.appendChild(row);
      });
      wrap.appendChild(document.createTextNode('}'));
      el.appendChild(wrap);
    }
  }
  return el;
};

const renderJSON = data => { const c = E('div', 'jf-container'); c.appendChild(node(data)); return c; };

const applySettings = s => {
  const rs = document.documentElement.style, set = (k, v) => v != null && rs.setProperty(k, v);
  set('--jf-bg-color', s.theme === 'light' ? '#f5f5f5' : '#1e1e1e');
  set('--jf-font-color', s.theme === 'light' ? '#333333' : '#d4d4d4');
  set('--jf-font-size', s.fontSize ? s.fontSize + 'px' : null);
  set('--jf-font-family', s.fontFamily);
  const imgUrl = s.bgImage?.startsWith('data:') ? s.bgImage : s.bgDataUrl;
  const img = document.getElementById('jf-bg-img');
  if (!imgUrl) img?.remove();
  else {
    if (!img) { const ni = E('img'); Object.assign(ni, {id: 'jf-bg-img', crossOrigin: 'anonymous'}); ni.style.cssText = 'position:fixed;inset:0;z-index:-1;object-fit:cover;pointer-events:none'; document.body.appendChild(ni); }
    const ti = document.getElementById('jf-bg-img');
    ti.src = imgUrl;
    ti.style.opacity = s.bgOpacity ?? 1;
    ti.style.filter = `blur(${s.bgBlur ?? 0}px)`;
  }
  ['key','string','number','boolean'].forEach(t => set(`--jf-${t}-color`, s[t + 'Color'] || s[(t === 'key' ? 'string' : 'boolean') + 'Color']));
  set('--jf-null-color', s.nullColor || s.booleanColor);
};

const init = () => {
  if (!document.contentType?.includes('application/json') && !(document.body?.childNodes.length === 1 && document.body.firstChild.tagName === 'PRE')) return;
  let jsonStr, data;
  try { jsonStr = document.body.childNodes.length === 1 && document.body.firstChild.tagName === 'PRE' ? document.body.firstChild.textContent : document.body.innerText; data = JSON.parse(jsonStr); } catch { return; }

  document.body.innerHTML = '';
  document.body.classList.add('jf-active');

  const btn = E('button', 'jf-copy-btn', 'Copy JSON');
  btn.onclick = () => { navigator.clipboard.writeText(jsonStr); btn.textContent = 'Copied!'; setTimeout(() => btn.textContent = 'Copy JSON', 2000); };

  const container = E('div', 'jf-container');
  container.appendChild(node(data));
  document.body.append(btn, container);

  const loadSettings = s => {
    applySettings(s);
    document.body.classList.toggle('jf-show-types', s.showTypes);
    document.querySelectorAll('.jf-node').forEach(n => n.classList.toggle('jf-collapsed', s.collapseInitially));
  };

  chrome.storage.local.get(SETTING_KEYS, s => loadSettings(s));
  chrome.storage.local.onChanged.addListener(() => chrome.storage.local.get(SETTING_KEYS, loadSettings));
};

document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();