function isJSONPage() {
  const c = document.contentType, b = document.body;
  if (c?.includes('application/json')) return true;
  if (b?.childNodes.length === 1 && b.firstChild.tagName === 'PRE') {
    try { JSON.parse(b.firstChild.textContent); return true; } catch (e) { return false; }
  }
  return false;
}

function getJSONString() {
  const b = document.body;
  return (b.childNodes.length === 1 && b.firstChild.tagName === 'PRE') ? b.firstChild.textContent : b.innerText;
}

function renderJSON(data, collapseInitially = false) {
  const container = document.createElement('div');
  container.className = 'jf-container';
  
  function createCollapsible(open, close, previewTxt, renderCh) {
    const wrap = document.createElement('span');
    wrap.className = 'jf-node' + (collapseInitially ? ' jf-collapsed' : '');
    wrap.innerHTML = `<span class="jf-toggler">▼</span>${open}<span class="jf-preview"> ${previewTxt} </span><div class="jf-children"></div>`;
    const toggle = (e) => { wrap.classList.toggle('jf-collapsed'); e.stopPropagation(); };
    wrap.querySelector('.jf-toggler').onclick = toggle;
    wrap.querySelector('.jf-preview').onclick = toggle;
    renderCh(wrap.querySelector('.jf-children'));
    wrap.appendChild(document.createTextNode(close));
    return wrap;
  }

  function createNode(v, isLast = true) {
    const el = document.createElement('span');
    const comma = isLast ? '' : ',';
    const typeStr = v === null ? 'null' : (Array.isArray(v) ? 'array' : typeof v);
    const ts = `<span class="jf-type">${typeStr}</span>`;
    
    if (v === null) el.innerHTML = `<span class="jf-null">null</span>${ts}${comma}`;
    else if (typeof v === 'boolean') el.innerHTML = `<span class="jf-boolean">${v}</span>${ts}${comma}`;
    else if (typeof v === 'number') el.innerHTML = `<span class="jf-number">${v}</span>${ts}${comma}`;
    else if (typeof v === 'string') {
      const s = document.createElement('span');
      s.className = 'jf-string';
      s.textContent = `"${v}"`;
      const t = document.createElement('span');
      t.className = 'jf-type';
      t.textContent = typeStr;
      el.append(s, t, comma);
    } else if (Array.isArray(v)) {
      if (!v.length) el.innerHTML = `[]${ts}${comma}`;
      else {
        el.appendChild(createCollapsible('[' + ts, `]${comma}`, `${v.length} items`, (ch) => {
          v.forEach((item, i) => {
            const row = document.createElement('div');
            row.appendChild(createNode(item, i === v.length - 1));
            ch.appendChild(row);
          });
        }));
      }
    } else if (typeof v === 'object') {
      const keys = Object.keys(v);
      if (!keys.length) el.innerHTML = `{}${ts}${comma}`;
      else {
        el.appendChild(createCollapsible('{' + ts, `}${comma}`, `${keys.length} properties`, (ch) => {
          keys.forEach((key, i) => {
            const row = document.createElement('div');
            const k = document.createElement('span');
            k.className = 'jf-key';
            k.textContent = `"${key}"`;
            row.append(k, ': ', createNode(v[key], i === keys.length - 1));
            ch.appendChild(row);
          });
        }));
      }
    }
    return el;
  }
  container.appendChild(createNode(data));
  return container;
}

function applySettings(s) {
  const rs = document.documentElement.style;
  const set = (k, v) => v !== undefined && rs.setProperty(k, v);
  set('--jf-bg-color', s.theme === 'light' ? '#f5f5f5' : '#1e1e1e');
  set('--jf-font-color', s.theme === 'light' ? '#333333' : '#d4d4d4');
  set('--jf-font-size', s.fontSize ? s.fontSize + 'px' : undefined);
  set('--jf-font-family', s.fontFamily);
  rs.setProperty('--jf-bg-image', s.bgImage ? `url("${s.bgImage}")` : 'none');
  set('--jf-bg-opacity', s.bgOpacity);
  set('--jf-bg-blur', s.bgBlur !== undefined ? s.bgBlur + 'px' : undefined);
  ['key','string','number','boolean'].forEach(k => set(`--jf-${k}-color`, s[`${k}Color`]));
  set('--jf-null-color', s.nullColor || s.booleanColor);
}

function init() {
  if (!isJSONPage()) return;
  const jsonStr = getJSONString();
  let data;
  try { data = JSON.parse(jsonStr); } catch (e) { return; }
  
  document.body.innerHTML = '';
  document.body.classList.add('jf-active');
  
  const copyBtn = document.createElement('button');
  copyBtn.className = 'jf-copy-btn';
  copyBtn.textContent = 'Copy JSON';
  copyBtn.onclick = () => {
    navigator.clipboard.writeText(jsonStr);
    copyBtn.textContent = 'Copied!';
    setTimeout(() => copyBtn.textContent = 'Copy JSON', 2000);
  };
  const keys = ['theme','fontSize','fontFamily','bgImage','bgOpacity','bgBlur','keyColor','stringColor','numberColor','booleanColor','nullColor','collapseInitially','showTypes'];
  chrome.storage.local.get(keys, (s) => {
    document.body.append(copyBtn, renderJSON(data, s.collapseInitially));
    if (s.showTypes) document.body.classList.add('jf-show-types');
    applySettings(s);
  });
  
  chrome.storage.onChanged.addListener((c, ns) => {
    if (ns === 'local') {
      chrome.storage.local.get(null, (s) => {
        applySettings(s);
        if (c.collapseInitially) {
          document.querySelectorAll('.jf-node').forEach(n => n.classList.toggle('jf-collapsed', c.collapseInitially.newValue));
        }
        if (c.showTypes) {
          document.body.classList.toggle('jf-show-types', c.showTypes.newValue);
        }
      });
    }
  });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
