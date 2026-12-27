(() => {
  if (window.__rainEntry) return;
  window.__rainEntry = true;
  const rain = new URL('./', document.currentScript.src), root = new URL('../', rain);
  const destinations = { shop: '雨夜便利店', sea: '汐见海边站', cafe: '花日和' };
  function returnPlace() {
    try {
      const state = JSON.parse(sessionStorage.getItem('yxr.return1'));
      if (typeof state?.place !== 'string' || !Object.hasOwn(destinations, state.place)) return;
      const age = Date.now() - state.at;
      if (Number.isFinite(state.at) && age >= 0 && age < 12 * 3600000) return state.place;
    } catch {}
  }
  function renderReturn(place) {
    let link = document.getElementById('rain-return');
    if (!place) return link?.remove();
    if (!link) {
      link = document.createElement('a');
      link.id = 'rain-return';
      link.dataset.rainEntry = '';
      link.target = '_self';
      link.style.cssText = `position:fixed;left:50%;transform:translateX(-50%);z-index:90;
        bottom:calc(16px + env(safe-area-inset-bottom, 0px));display:inline-flex;
        align-items:center;min-height:44px;padding:0 16px;border-radius:3px;
        background:rgba(27,40,48,.94);color:#fff5dd;border:1px solid #ffffff40;
        box-shadow:0 3px 14px #0003;font-size:14px;text-decoration:none;white-space:nowrap`;
      document.body.append(link);
    }
    link.href = new URL(`?place=${place}&resume=1`, rain).href;
    link.textContent = `← 返回${destinations[place]}`;
  }
  function mount() {
    if (location.pathname.startsWith(rain.pathname)) return;
    const place = returnPlace();
    try {
      const url = new URL(location.href);
      if (url.searchParams.has('classic')) {
        localStorage.removeItem('yxr.rain');
        url.searchParams.delete('classic');
        history.replaceState(history.state, '', url);
      } else if (!place && localStorage.getItem('yxr.rain') === '1' &&
          [root.pathname, root.pathname+'index.html'].includes(location.pathname) && !location.hash && !location.search) {
        location.replace(rain.href);
        return;
      }
    } catch {}
    renderReturn(place);
    for (const menu of document.querySelectorAll('#nav #menus .menus_items, #sidebar-menus .menus_items')) {
      if (menu.querySelector('[data-rain-entry]')) continue;
      const item = document.createElement('div'), link = document.createElement('a');
      item.className = 'menus_item';
      link.className = 'site-page';
      link.dataset.rainEntry = '';
      link.id = menu.closest('#nav') ? 'rain-link' : 'rain-link-mobile';
      link.href = place ? new URL(`?place=${place}&resume=1`, rain).href : rain.href;
      link.textContent = place ? '返回' + destinations[place] : '海边小镇';
      item.append(link);
      menu.append(item);
    }
  }
  // Let native links navigate to the standalone document, before PJAX can intercept.
  document.addEventListener('click', event => {
    if (event.target.closest?.('a[data-rain-entry]')) event.stopPropagation();
  }, true);
  let fallback=null;
  function closeMenu(){if(!fallback)return;const {panel,mask}=fallback;fallback=null;panel.classList.remove('open');mask.style.removeProperty('display')}
  document.addEventListener('click',e=>{
    if(fallback && (e.target.closest?.('#menu-mask,#sidebar-menus a')||!e.target.closest?.('#sidebar-menus')))closeMenu();
    const toggle=e.target.closest?.('#toggle-menu');if(!toggle)return;
    setTimeout(()=>{
      const panel=document.getElementById('sidebar-menus'),mask=document.getElementById('menu-mask');
      if(!toggle.isConnected||!panel||!mask)return;
      // A suspended transition can leave the open drawer outside the viewport.
      setTimeout(()=>{
        if(panel.classList.contains('open')&&panel.getBoundingClientRect().left>=innerWidth){
          for(const a of panel.getAnimations?.()||[])if(a.transitionProperty==='transform')a.finish();
        }
      },650);
      if(panel.classList.contains('open'))return;
      fallback={panel,mask};mask.style.display='block';panel.classList.add('open');
    },0);
  },true);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
  mount();
  document.addEventListener('pjax:complete',()=>{closeMenu();mount()});
})();
