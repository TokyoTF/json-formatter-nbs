chrome.runtime.onMessage.addListener((m, s, r) => {
  if (m.type === 'fetchImage') {
    fetch(m.url).then(x => x.blob()).then(x => {
      const rd = new FileReader();
      rd.onloadend = () => r({ dataUrl: rd.result });
      rd.readAsDataURL(x);
    }).catch(() => r({ dataUrl: null }));
    return true;
  }
});