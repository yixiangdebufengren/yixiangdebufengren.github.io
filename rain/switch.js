(() => {
  if (window.__rainEntry) return;
  window.__rainEntry = true;
  const rain = new URL('./', document.currentScript.src), root = new URL('../', rain);
  function mount() {
    if (location.pathname.startsWith(rain.pathname)) return;
    try {
      const url = new URL(location.href);
      if (url.searchParams.has('classic')) {
        localStorage.removeItem('yxr.rain');
        url.searchParams.delete('classic');
        history.replaceState(history.state, '', url);
      } else if (localStorage.getItem('yxr.rain') === '1' &&
          [root.pathname, root.pathname+'index.html'].includes(location.pathname) && !location.hash && !location.search) {
        location.replace(rain.href);
        return;
      }
    } catch {}
    for (const menu of document.querySelectorAll('#nav #menus .menus_items, #sidebar-menus .menus_items')) {
      if (menu.querySelector('[data-rain-entry]')) continue;
      const item = document.createElement('div'), link = document.createElement('a');
      item.className = 'menus_item';
      link.className = 'site-page';
      link.dataset.rainEntry = '';
      link.id = menu.closest('#nav') ? 'rain-link' : 'rain-link-mobile';
      link.href = rain.href;
      link.innerHTML = '<i class="fa-fw fas fa-umbrella" aria-hidden="true"></i><span> 雨夜便利店</span>';
      item.append(link);
      menu.append(item);
    }
  }
  // Let native links navigate to the standalone document, before PJAX can intercept.
  document.addEventListener('click', event => {
    if (event.target.closest?.('a[data-rain-entry]')) event.stopPropagation();
  }, true);
  mount();
  document.addEventListener('pjax:complete', mount);
})();
