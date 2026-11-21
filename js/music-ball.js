/* ==========================================================
 *  全局悬浮音乐球 v2
 *  ------------------------------------------------------
 *  - 点击即展开（去掉了为区分双击而加的 240ms 延迟）；长按球 = 播放/暂停
 *  - 松手自动吸附到左/右边缘，空闲后半隐藏；位置按比例保存，窗口缩放不会跑出屏幕
 *  - 手机上面板变成底部抽屉，不再盖住悬浮球
 *  - 点面板外 / 按 Esc 关闭；暗色模式适配
 *  - 顺序 / 随机 / 单曲循环；倍速；加载失败自动跳过
 *  - 记住播放进度，刷新或翻页后接着放（浏览器拦截时，轻点任意处继续）
 *  - 歌词独立显示（不再顶掉歌名）；支持 LRC 的 offset、多时间戳
 *  - 锁屏 / 通知栏 / 耳机按键（Media Session）
 *  - 多个标签页、以及和“歌唱合集”页面的播放器不会同时出声
 * ========================================================== */
(function () {
  'use strict';

  // 重复注入 / pjax：先销毁上一份
  if (typeof window.__musicBallDestroy === 'function') {
    try { window.__musicBallDestroy(); } catch (e) {}
  }
  ['music-ball', 'music-panel', 'music-backdrop'].forEach(function (id) {
    const el = document.getElementById(id);
    if (el) el.remove();
  });
  document.querySelectorAll('audio[data-music-ball]').forEach(function (a) {
    try { a.pause(); } catch (e) {}
    a.remove();
  });

  /* ---------- 可调参数 ---------- */
  const SIZE = 58;                 // 球直径（要和 CSS 一致）
  const MARGIN = 10;               // 吸附时离屏幕边缘的距离
  const DRAG_LIMIT = 5;            // 移动超过这个像素才算拖动
  const HIDE_DELAY = 2600;         // 空闲多久后半隐藏
  const LONG_PRESS = 520;          // 长按多久触发播放/暂停
  const MOBILE_BP = 520;           // 小于等于这个宽度用底部抽屉
  const RESUME_WINDOW = 45000;     // 上次播放离现在多久以内才自动续播
  const SONG_JSON = '/music/music.json';
  const FAVICON_SPIN = true;       // 播放时让标签页图标转起来
  const FAVICON_KEEP_VINYL = false;// 暂停后是否仍保留唱片图标（false = 还原成站点自己的图标）

  const KEY = {
    index: 'musicIndex',
    pos: 'musicPosition',
    mode: 'musicMode',
    state: 'musicState'
  };

  const MODES = {
    seq: { label: '列表循环', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3l3 3-3 3"/><path d="M4 11V10a4 4 0 0 1 4-4h12"/><path d="M7 21l-3-3 3-3"/><path d="M20 13v1a4 4 0 0 1-4 4H4"/></svg>' },
    shuffle: { label: '随机播放', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7h3.2c1.9 0 3.1.9 4.1 2.4l3.4 5.2c1 1.5 2.2 2.4 4.1 2.4H21"/><path d="M3 17h3.2c1.3 0 2.3-.4 3.1-1.2M13.6 8.6c.9-1 1.9-1.6 3.3-1.6H21"/><path d="M18 4l3 3-3 3M18 14l3 3-3 3"/></svg>' },
    one: { label: '单曲循环', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3l3 3-3 3"/><path d="M4 11V10a4 4 0 0 1 4-4h12"/><path d="M7 21l-3-3 3-3"/><path d="M20 13v1a4 4 0 0 1-4 4H4"/><path d="M11 10.6l1.6-1.1v5.4"/></svg>' }
  };
  const MODE_NEXT = { seq: 'shuffle', shuffle: 'one', one: 'seq' };
  const RATES = [1, 1.25, 1.5, 0.75];

  /* ---------- 小工具 ---------- */
  const store = {
    get: function (k, d) {
      try {
        const v = window.localStorage.getItem(k);
        return v == null ? d : JSON.parse(v);
      } catch (e) { return d; }
    },
    set: function (k, v) { try { window.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  const clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  const pad2 = function (n) { return (n < 10 ? '0' : '') + n; };
  function fmt(sec) {
    if (!Number.isFinite(sec) || sec <= 0) return '0:00';
    sec = Math.floor(sec);
    return Math.floor(sec / 60) + ':' + pad2(sec % 60);
  }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ---------- 监听器统一登记 ---------- */
  const cleanups = [];
  function on(target, type, fn, opt) {
    target.addEventListener(type, fn, opt);
    cleanups.push(function () { target.removeEventListener(type, fn, opt); });
  }
  const timers = {};

  /* ---------- 状态 ---------- */
  const S = {
    songs: [],
    index: 0,
    mode: store.get(KEY.mode, 'seq'),
    rate: 1,
    hist: [],
    lyrics: [],
    lyricIdx: -2,
    intent: false,        // 用户/程序“想要播放”（用于出错跳过、续播）
    scrubbing: false,
    failStreak: 0,
    pendingSeek: null,
    broken: {},
    lastSave: 0
  };
  if (!MODES[S.mode]) S.mode = 'seq';

  /* ---------- 音频 ---------- */
  const audio = document.createElement('audio');
  audio.setAttribute('data-music-ball', 'true');
  audio.preload = 'metadata';
  document.body.appendChild(audio);

  /* ---------- DOM ---------- */
  const ball = document.createElement('button');
  ball.id = 'music-ball';
  ball.type = 'button';
  ball.setAttribute('aria-label', '打开音乐菜单');
  ball.title = '点击展开 · 长按播放/暂停';
  ball.innerHTML =
    '<svg class="mb-ring" viewBox="0 0 64 64" aria-hidden="true"><circle class="mb-ring-fg" cx="32" cy="32" r="29"/></svg>' +
    '<span class="mb-face">' +
      '<svg class="music-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/></svg>' +
      '<span class="mb-vinyl" aria-hidden="true"></span>' +
    '</span>';
  document.body.appendChild(ball);

  const backdrop = document.createElement('div');
  backdrop.id = 'music-backdrop';
  document.body.appendChild(backdrop);

  const panel = document.createElement('div');
  panel.id = 'music-panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', '音乐播放器');
  panel.setAttribute('aria-hidden', 'true');
  panel.innerHTML =
    '<div class="music-header">' +
      '<div class="music-title">我的歌单<em class="mb-count"></em></div>' +
      '<button class="music-close" type="button" aria-label="关闭面板"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
    '</div>' +
    '<div class="music-now">' +
      '<span class="mb-disc" aria-hidden="true"></span>' +
      '<div class="mb-meta"><div class="music-now-title">正在加载…</div><div class="mb-sub"></div></div>' +
    '</div>' +
    '<div class="mb-lyric" hidden><p class="mb-ly-cur"></p><p class="mb-ly-next"></p></div>' +
    '<div class="mb-seekrow">' +
      '<span class="music-current">0:00</span>' +
      '<input class="music-progress" type="range" min="0" max="1000" value="0" step="1" aria-label="音乐进度">' +
      '<span class="music-duration">0:00</span>' +
    '</div>' +
    '<div class="music-controls">' +
      '<div class="mb-side mb-side-l"><button class="mb-mode" type="button"></button></div>' +
      '<div class="mb-main">' +
        '<button class="music-prev" type="button" aria-label="上一曲"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 6h2v12H6zm3.5 6l8.5 6V6z"/></svg></button>' +
        '<button class="music-toggle" type="button" aria-label="播放">' +
          '<svg class="ic-play" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>' +
          '<svg class="ic-pause" viewBox="0 0 24 24" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>' +
        '</button>' +
        '<button class="music-next" type="button" aria-label="下一曲"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 18l8.5-6L6 6zm9-12v12h2V6z"/></svg></button>' +
      '</div>' +
      '<div class="mb-side mb-side-r"><button class="mb-rate" type="button" aria-label="播放倍速">1×</button></div>' +
    '</div>' +
    '<div id="music-list" role="list"></div>';
  document.body.appendChild(panel);

  const $ = function (sel) { return panel.querySelector(sel); };
  const closeBtn = $('.music-close');
  const countEl = $('.mb-count');
  const titleEl = $('.music-now-title');
  const subEl = $('.mb-sub');
  const lyricBox = $('.mb-lyric');
  const lyCur = $('.mb-ly-cur');
  const lyNext = $('.mb-ly-next');
  const progress = $('.music-progress');
  const curTimeEl = $('.music-current');
  const durTimeEl = $('.music-duration');
  const toggle = $('.music-toggle');
  const prevBtn = $('.music-prev');
  const nextBtn = $('.music-next');
  const modeBtn = $('.mb-mode');
  const rateBtn = $('.mb-rate');
  const list = $('#music-list');
  const ringFg = ball.querySelector('.mb-ring-fg');
  const RING_LEN = 2 * Math.PI * 29;
  ringFg.style.strokeDasharray = String(RING_LEN);
  ringFg.style.strokeDashoffset = String(RING_LEN);

  /* ==========================================================
   *  悬浮球：位置 / 吸附 / 半隐藏
   * ========================================================== */
  let side = 'right';       // 吸附在哪一侧
  let yr = 0.62;            // 纵向位置（0~1，按可用高度的比例）
  let bx = 0, by = 0;       // 当前渲染位置
  let hidden = false;       // 半隐藏中
  let dragging = false;
  let moved = false;
  let longPressed = false;
  let sx = 0, sy = 0, startX = 0, startY = 0;
  let panelOpen = false;
  let openedByKeyboard = false;

  const homeX = function (hide) {
    const W = window.innerWidth;
    if (side === 'left') return hide ? -SIZE / 2 : MARGIN;
    return hide ? W - SIZE / 2 : W - SIZE - MARGIN;
  };
  const homeY = function () {
    const H = window.innerHeight;
    return clamp(yr * (H - SIZE), MARGIN, Math.max(MARGIN, H - SIZE - MARGIN));
  };
  function place(x, y) {
    bx = x; by = y;
    ball.style.setProperty('--mx', x + 'px');
    ball.style.setProperty('--my', y + 'px');
  }
  function goHome() { place(homeX(hidden), homeY()); }

  function restorePosition() {
    const p = store.get(KEY.pos, null);
    if (p && (p.side === 'left' || p.side === 'right') && typeof p.yr === 'number') {
      side = p.side; yr = clamp(p.yr, 0, 1);
    } else if (p && typeof p.x === 'number' && typeof p.y === 'number') {
      // 兼容旧版保存的 {x, y}
      side = p.x + SIZE / 2 < window.innerWidth / 2 ? 'left' : 'right';
      yr = clamp(p.y / Math.max(1, window.innerHeight - SIZE), 0, 1);
    }
    goHome();
    resetHideTimer();
  }

  function resetHideTimer() {
    clearTimeout(timers.hide);
    if (panelOpen || dragging) return;
    timers.hide = setTimeout(function () {
      if (panelOpen || dragging) return;
      hidden = true;
      ball.classList.add('half-hidden');
      goHome();
    }, HIDE_DELAY);
  }

  function wake() {
    clearTimeout(timers.hide);
    if (hidden) {
      hidden = false;
      ball.classList.remove('half-hidden');
      goHome();
    }
    resetHideTimer();
  }

  /* ---------- 面板开关 ---------- */
  function alignPanel() {
    if (!panelOpen) return;
    if (window.innerWidth <= MOBILE_BP) {
      panel.style.left = panel.style.top = '';
      return;
    }
    const W = window.innerWidth, H = window.innerHeight;
    const pw = panel.offsetWidth || 320;
    const ph = panel.offsetHeight || 420;
    const gap = 14, pad = 12;
    const x = dragging ? bx : homeX(false);
    let left = side === 'left' || (dragging && x + SIZE / 2 < W / 2)
      ? x + SIZE + gap
      : x - pw - gap;
    left = clamp(left, pad, W - pw - pad);
    const top = clamp(by + SIZE / 2 - ph / 2, pad, Math.max(pad, H - ph - pad));
    panel.style.left = left + 'px';
    panel.style.top = top + 'px';
    panel.style.transformOrigin = (x + SIZE / 2 < W / 2 ? 'left' : 'right') + ' center';
  }

  function openPanel(byKeyboard) {
    if (panelOpen) return;
    wake();
    panelOpen = true;
    openedByKeyboard = !!byKeyboard;
    clearTimeout(timers.hide);
    panel.classList.add('show');
    panel.setAttribute('aria-hidden', 'false');
    document.documentElement.classList.add('mb-open');
    alignPanel();
    scrollActiveIntoView();
    if (byKeyboard) toggle.focus();
  }

  function closePanel() {
    if (!panelOpen) return;
    panelOpen = false;
    panel.classList.remove('show');
    panel.setAttribute('aria-hidden', 'true');
    document.documentElement.classList.remove('mb-open');
    if (openedByKeyboard) ball.focus();
    resetHideTimer();
  }

  function togglePanel(byKeyboard) {
    if (panelOpen) closePanel(); else openPanel(byKeyboard);
  }

  function scrollActiveIntoView() {
    const el = list.querySelector('.music-item.active');
    if (!el || !list.clientHeight) return;
    const top = el.offsetTop, h = el.offsetHeight;
    if (top < list.scrollTop) list.scrollTop = top;
    else if (top + h > list.scrollTop + list.clientHeight) list.scrollTop = top + h - list.clientHeight;
  }

  /* ---------- 球的指针交互（点击 / 长按 / 拖动） ---------- */
  on(ball, 'pointerdown', function (e) {
    if (e.button != null && e.button > 0) return;
    dragging = true; moved = false; longPressed = false;
    sx = e.clientX; sy = e.clientY;
    if (hidden) { hidden = false; ball.classList.remove('half-hidden'); goHome(); }
    startX = bx; startY = by;
    try { ball.setPointerCapture(e.pointerId); } catch (err) {}
    clearTimeout(timers.hide);
    clearTimeout(timers.press);
    timers.press = setTimeout(function () {
      if (!dragging || moved) return;
      longPressed = true;
      if (navigator.vibrate) { try { navigator.vibrate(12); } catch (err) {} }
      ball.classList.add('pressed');
      togglePlayback();
    }, LONG_PRESS);
  });

  on(ball, 'pointermove', function (e) {
    if (!dragging) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (!moved) {
      if (Math.abs(dx) <= DRAG_LIMIT && Math.abs(dy) <= DRAG_LIMIT) return;
      moved = true;
      clearTimeout(timers.press);
      ball.classList.add('dragging');
    }
    place(
      clamp(startX + dx, 0, window.innerWidth - SIZE),
      clamp(startY + dy, 0, window.innerHeight - SIZE)
    );
    if (panelOpen) alignPanel();
  });

  function endPointer(e, cancelled) {
    if (!dragging) return;
    dragging = false;
    clearTimeout(timers.press);
    ball.classList.remove('dragging', 'pressed');
    try { if (ball.hasPointerCapture(e.pointerId)) ball.releasePointerCapture(e.pointerId); } catch (err) {}

    if (moved) {
      // 松手吸附到最近的一侧
      side = bx + SIZE / 2 < window.innerWidth / 2 ? 'left' : 'right';
      yr = clamp(by / Math.max(1, window.innerHeight - SIZE), 0, 1);
      store.set(KEY.pos, { side: side, yr: yr });
      goHome();
      if (panelOpen) alignPanel();
    } else if (!cancelled && !longPressed) {
      togglePanel(false);       // 轻点：立即开关，不再等待
    }
    resetHideTimer();
  }
  on(ball, 'pointerup', function (e) { endPointer(e, false); });
  on(ball, 'pointercancel', function (e) { endPointer(e, true); });
  on(ball, 'contextmenu', function (e) { e.preventDefault(); });
  // 键盘回车 / 空格（detail === 0）
  on(ball, 'click', function (e) { if (e.detail === 0) togglePanel(true); });
  // 鼠标悬停唤醒半隐藏的球
  on(ball, 'pointerenter', function (e) { if (e.pointerType === 'mouse') wake(); });
  on(ball, 'pointerleave', function (e) { if (e.pointerType === 'mouse') resetHideTimer(); });

  on(closeBtn, 'click', closePanel);
  on(document, 'pointerdown', function (e) {
    if (!panelOpen) return;
    if (panel.contains(e.target) || ball.contains(e.target)) return;
    closePanel();
  }, true);
  on(document, 'keydown', function (e) {
    if (e.key === 'Escape' && panelOpen) closePanel();
  });

  on(window, 'resize', function () {
    clearTimeout(timers.resize);
    timers.resize = setTimeout(function () {
      goHome();
      alignPanel();
    }, 80);
  });

  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(function () { alignPanel(); });
    ro.observe(panel);
    cleanups.push(function () { ro.disconnect(); });
  }

  /* ==========================================================
   *  歌单
   * ========================================================== */
  function loadSongs() {
    fetch(SONG_JSON, { cache: 'no-cache' })
      .then(function (res) {
        if (!res.ok) throw new Error('load');
        return res.json();
      })
      .then(function (data) {
        S.songs = Array.isArray(data) ? data.filter(function (s) { return s && s.title && s.url; }) : [];
        if (!S.songs.length) {
          titleEl.textContent = '暂无歌曲';
          return;
        }
        countEl.textContent = S.songs.length + ' 首';
        renderList();

        // 恢复上次的歌曲和进度
        let idx = Number(window.localStorage.getItem(KEY.index));
        idx = Number.isInteger(idx) && S.songs[idx] ? idx : 0;
        let startAt = 0, resume = false;
        const st = store.get(KEY.state, null);
        if (st && st.url) {
          const k = S.songs.findIndex(function (s) { return s.url === st.url; });
          if (k > -1) {
            idx = k;
            startAt = Number(st.t) > 3 ? Number(st.t) : 0;
            resume = !!st.playing && Date.now() - (st.ts || 0) < RESUME_WINDOW;
          }
        }
        loadSong(idx, false, startAt);
        if (resume) tryResume();
      })
      .catch(function () { titleEl.textContent = '歌单加载失败'; });
  }

  function renderList() {
    list.innerHTML = '';
    S.songs.forEach(function (song, i) {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'music-item';
      item.setAttribute('role', 'listitem');
      item.dataset.i = i;
      item.innerHTML =
        '<span class="mb-idx">' + pad2(i + 1) + '</span>' +
        '<span class="mb-it"><b>' + esc(song.title) + '</b>' + (song.artist ? '<small>' + esc(song.artist) + '</small>' : '') + '</span>' +
        '<span class="mb-eq" aria-hidden="true"><i></i><i></i><i></i></span>';
      list.appendChild(item);
    });
    updateActive();
  }

  on(list, 'click', function (e) {
    const item = e.target.closest('.music-item');
    if (!item) return;
    const i = Number(item.dataset.i);
    if (i === S.index && !audio.paused) { userPause(); return; }
    if (i === S.index) { playAudio(); return; }
    S.hist.push(S.index);
    loadSong(i, true);
  });

  function updateActive() {
    list.querySelectorAll('.music-item').forEach(function (el, i) {
      el.classList.toggle('active', i === S.index);
      el.classList.toggle('is-broken', !!S.broken[i]);
    });
  }

  /* ==========================================================
   *  播放控制
   * ========================================================== */
  function loadSong(i, autoplay, startAt) {
    const s = S.songs[i];
    if (!s) return;
    S.index = i;
    S.lyrics = [];
    S.lyricIdx = -2;
    S.pendingSeek = startAt > 0 ? startAt : null;
    audio.src = s.url;
    audio.defaultPlaybackRate = S.rate;
    audio.playbackRate = S.rate;
    try { window.localStorage.setItem(KEY.index, String(i)); } catch (e) {}

    titleEl.textContent = s.title;
    setSub();
    progress.value = '0';
    setSeekFill(0);
    curTimeEl.textContent = '0:00';
    durTimeEl.textContent = '0:00';
    setRing(0);
    updateActive();
    scrollActiveIntoView();
    loadLyrics(s, i);
    updateMediaSession();

    if (autoplay) playAudio();
  }

  function playAudio() {
    if (!S.songs.length) return;
    S.intent = true;
    clearTimeout(timers.status);
    disarmResume();
    const p = audio.play();
    if (p && p.catch) {
      p.catch(function (err) {
        if (err && err.name === 'AbortError') return;
        syncPlayingState();
      });
    }
  }

  function userPause() {
    S.intent = false;
    audio.pause();
  }

  function togglePlayback() {
    if (!S.songs.length) return;
    if (audio.paused) playAudio(); else userPause();
  }

  function pickNext(dir) {
    const n = S.songs.length;
    if (n <= 1) return 0;
    if (S.mode === 'shuffle') {
      if (dir > 0) {
        let j;
        do { j = Math.floor(Math.random() * n); } while (j === S.index);
        S.hist.push(S.index);
        if (S.hist.length > 100) S.hist.shift();
        return j;
      }
      const h = S.hist.pop();
      if (h != null && S.songs[h]) return h;
    }
    return (S.index + dir + n) % n;
  }

  function step(dir) {
    if (!S.songs.length) return;
    // “上一首”：已经播了一会儿，先回到开头
    if (dir < 0 && audio.currentTime > 3) { audio.currentTime = 0; return; }
    loadSong(pickNext(dir), true);
  }

  on(toggle, 'click', togglePlayback);
  on(prevBtn, 'click', function () { step(-1); });
  on(nextBtn, 'click', function () { step(1); });

  function syncMode() {
    const m = MODES[S.mode];
    modeBtn.innerHTML = m.svg;
    modeBtn.title = m.label;
    modeBtn.setAttribute('aria-label', '播放模式：' + m.label);
  }
  on(modeBtn, 'click', function () {
    S.mode = MODE_NEXT[S.mode];
    S.hist = [];
    store.set(KEY.mode, S.mode);
    syncMode();
    flash(MODES[S.mode].label);
  });

  on(rateBtn, 'click', function () {
    const k = (RATES.indexOf(S.rate) + 1) % RATES.length;
    S.rate = RATES[k];
    audio.defaultPlaybackRate = S.rate;
    audio.playbackRate = S.rate;
    rateBtn.textContent = S.rate + '×';
  });

  /* ---------- 状态文字（副标题）与短暂提示 ---------- */
  function setSub() {
    const s = S.songs[S.index];
    subEl.classList.remove('is-flash');
    subEl.textContent = s && s.artist ? s.artist : '';
  }
  function flash(msg) {
    subEl.textContent = msg;
    subEl.classList.add('is-flash');
    clearTimeout(timers.status);
    timers.status = setTimeout(setSub, 2200);
  }

  /* ==========================================================
   *  进度条
   * ========================================================== */
  function setSeekFill(p) { progress.style.setProperty('--p', (p * 100).toFixed(2) + '%'); }
  function setRing(p) { ringFg.style.strokeDashoffset = String(RING_LEN * (1 - clamp(p, 0, 1))); }

  function updateProgress() {
    const d = Number.isFinite(audio.duration) ? audio.duration : 0;
    const t = Number.isFinite(audio.currentTime) ? audio.currentTime : 0;
    const p = d ? t / d : 0;
    setRing(p);
    ball.classList.toggle('started', t > 0.4);
    durTimeEl.textContent = fmt(d);
    if (S.scrubbing) return;
    progress.value = String(Math.round(p * 1000));
    setSeekFill(p);
    curTimeEl.textContent = fmt(t);
  }

  function commitSeek() {
    if (!S.scrubbing) return;
    S.scrubbing = false;
    const d = audio.duration;
    if (Number.isFinite(d) && d > 0) {
      audio.currentTime = (Number(progress.value) / 1000) * d;
      syncLyrics(true);
    }
  }

  on(progress, 'pointerdown', function () { S.scrubbing = true; });
  on(progress, 'input', function () {
    const d = audio.duration;
    const p = Number(progress.value) / 1000;
    setSeekFill(p);
    curTimeEl.textContent = fmt(p * (Number.isFinite(d) ? d : 0));
    if (!S.scrubbing && Number.isFinite(d) && d > 0) {   // 键盘调节：直接跳转
      audio.currentTime = p * d;
      syncLyrics(true);
    }
  });
  on(progress, 'change', commitSeek);
  on(progress, 'pointerup', function () { setTimeout(commitSeek, 0); });
  on(progress, 'pointercancel', function () { S.scrubbing = false; updateProgress(); });

  /* ==========================================================
   *  歌词
   * ========================================================== */
  function parseLrc(str) {
    if (!str || typeof str !== 'string') return [];
    const out = [];
    let offset = 0;
    const stamp = /\[(\d{1,3}):(\d{1,2})(?:[.:](\d{1,3}))?\]/g;
    str.split(/\r?\n/).forEach(function (line) {
      const om = /^\s*\[offset:\s*(-?\d+)\s*\]/i.exec(line);
      if (om) { offset = parseInt(om[1], 10) / 1000; return; }
      const times = [];
      let m;
      stamp.lastIndex = 0;
      while ((m = stamp.exec(line)) !== null) {
        const frac = m[3] ? parseInt(m[3], 10) / Math.pow(10, m[3].length) : 0;
        times.push(parseInt(m[1], 10) * 60 + parseInt(m[2], 10) + frac);
      }
      if (!times.length) return;
      const text = line.replace(stamp, '').replace(/<\d+:\d+(?:[.:]\d+)?>/g, '').trim();
      times.forEach(function (t) { out.push({ time: Math.max(0, t - offset), text: text }); });
    });
    return out.sort(function (a, b) { return a.time - b.time; });
  }

  function loadLyrics(s, i) {
    S.lyrics = [];
    if (s.lrc) {
      S.lyrics = parseLrc(s.lrc);
    } else if (s.lrcUrl) {
      fetch(s.lrcUrl).then(function (r) { return r.ok ? r.text() : ''; }).then(function (txt) {
        if (S.index !== i) return;
        S.lyrics = parseLrc(txt);
        S.lyricIdx = -2;
        syncLyrics(true);
      }).catch(function () {});
    }
    lyricBox.hidden = !S.lyrics.length;
    S.lyricIdx = -2;
    syncLyrics(true);
  }

  function lyricIndexAt(t) {
    const L = S.lyrics;
    let lo = 0, hi = L.length - 1, r = -1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (L[mid].time <= t + 0.15) { r = mid; lo = mid + 1; } else { hi = mid - 1; }
    }
    return r;
  }

  function syncLyrics(force) {
    const L = S.lyrics;
    lyricBox.hidden = !L.length;
    if (!L.length) return;
    const idx = lyricIndexAt(audio.currentTime || 0);
    if (!force && idx === S.lyricIdx) return;
    S.lyricIdx = idx;
    let cur = idx >= 0 ? L[idx].text : '';
    let next = '';
    for (let k = idx + 1; k < L.length; k++) {
      if (L[k].text) { next = L[k].text; break; }
    }
    if (idx < 0) { cur = ''; }
    lyCur.textContent = cur || '♪';
    lyNext.textContent = next;
    lyCur.classList.remove('swap');
    void lyCur.offsetWidth;
    lyCur.classList.add('swap');
  }

  /* ==========================================================
   *  播放状态同步
   * ========================================================== */
  function syncPlayingState() {
    const playing = !audio.paused && !audio.ended;
    ball.classList.toggle('playing', playing);
    panel.classList.toggle('is-playing', playing);
    toggle.setAttribute('aria-label', playing ? '暂停' : '播放');
    ball.setAttribute('aria-label', playing ? '音乐播放器（正在播放）' : '打开音乐菜单');
    if ('mediaSession' in navigator) {
      try { navigator.mediaSession.playbackState = playing ? 'playing' : 'paused'; } catch (e) {}
    }
    if (playing) startFaviconSpin(); else stopFaviconSpin();
  }

  function setLoading(v) {
    panel.classList.toggle('is-loading', v);
    ball.classList.toggle('loading', v);
  }

  on(audio, 'play', function () { syncPlayingState(); announcePlay(); saveState(true); });
  on(audio, 'pause', function () { setLoading(false); syncPlayingState(); saveState(true); });
  on(audio, 'waiting', function () { setLoading(true); });
  on(audio, 'playing', function () { setLoading(false); S.failStreak = 0; syncPlayingState(); });
  on(audio, 'canplay', function () { setLoading(false); });
  on(audio, 'loadedmetadata', function () {
    if (S.pendingSeek != null && Number.isFinite(audio.duration)) {
      audio.currentTime = clamp(S.pendingSeek, 0, Math.max(0, audio.duration - 1));
    }
    S.pendingSeek = null;
    updateProgress();
    updatePosition();
  });
  on(audio, 'durationchange', updateProgress);
  on(audio, 'timeupdate', function () {
    updateProgress();
    syncLyrics(false);
    saveState(false);
    const now = Date.now();
    if (now - (S.posAt || 0) > 1000) { S.posAt = now; updatePosition(); }
  });
  on(audio, 'ended', function () {
    if (!S.songs.length) return;
    if (S.mode === 'one') {
      audio.currentTime = 0;
      playAudio();
    } else {
      loadSong(pickNext(1), true);
    }
  });
  on(audio, 'error', function () {
    setLoading(false);
    const s = S.songs[S.index];
    if (!s || !audio.getAttribute('src')) return;
    S.broken[S.index] = true;
    updateActive();
    flash('加载失败：' + s.title);
    // 连续播放时跳过坏文件；全都坏了就停下，避免死循环
    if (S.intent && S.songs.length > 1 && S.failStreak < S.songs.length - 1) {
      S.failStreak++;
      setTimeout(function () { loadSong(pickNext(1), true); }, 600);
    } else {
      S.intent = false;
      syncPlayingState();
    }
  });

  /* ==========================================================
   *  进度持久化 / 续播
   * ========================================================== */
  function saveState(force) {
    const s = S.songs[S.index];
    if (!s) return;
    const now = Date.now();
    if (!force && now - S.lastSave < 2000) return;
    S.lastSave = now;
    store.set(KEY.state, {
      url: s.url,
      t: Math.floor(audio.currentTime || 0),
      playing: !audio.paused && !audio.ended,
      ts: now
    });
  }

  let resumeArmed = false;
  function onFirstGesture() {
    disarmResume();
    if (audio.paused && S.songs.length) playAudio();
  }
  function armResume() {
    if (resumeArmed) return;
    resumeArmed = true;
    ball.classList.add('pending');
    document.addEventListener('pointerdown', onFirstGesture, true);
    document.addEventListener('keydown', onFirstGesture, true);
  }
  function disarmResume() {
    if (!resumeArmed) return;
    resumeArmed = false;
    ball.classList.remove('pending');
    document.removeEventListener('pointerdown', onFirstGesture, true);
    document.removeEventListener('keydown', onFirstGesture, true);
  }
  cleanups.push(disarmResume);

  function tryResume() {
    S.intent = true;
    const p = audio.play();
    if (p && p.catch) {
      p.catch(function (err) {
        if (err && err.name === 'AbortError') return;
        armResume();     // 被浏览器拦截：轻点页面任意处继续
      });
    }
  }

  on(document, 'visibilitychange', function () { if (document.hidden) saveState(true); });
  on(window, 'pagehide', function () { saveState(true); });

  /* ==========================================================
   *  多处播放互斥（其它标签页 / 歌唱合集页的播放器）
   * ========================================================== */
  const PLAYER_ID = 'ball-' + Math.random().toString(36).slice(2);
  let channel = null;
  try { if ('BroadcastChannel' in window) channel = new BroadcastChannel('site-audio'); } catch (e) {}

  function announcePlay() {
    try { if (channel) channel.postMessage({ t: 'play', id: PLAYER_ID }); } catch (e) {}
    try { window.dispatchEvent(new CustomEvent('site-audio:play', { detail: { id: PLAYER_ID } })); } catch (e) {}
  }
  function pauseForOther(id) {
    if (!id || id === PLAYER_ID) return;
    disarmResume();
    if (!audio.paused) {
      S.intent = false;
      audio.pause();
      flash('已暂停：别处开始播放了');
    }
  }
  if (channel) {
    channel.onmessage = function (e) { if (e.data && e.data.t === 'play') pauseForOther(e.data.id); };
    cleanups.push(function () { try { channel.close(); } catch (e) {} });
  }
  on(window, 'site-audio:play', function (e) { pauseForOther(e.detail && e.detail.id); });

  /* ==========================================================
   *  Media Session（锁屏 / 通知栏 / 耳机）
   * ========================================================== */
  let artUrl;
  function artwork() {
    if (artUrl !== undefined) return artUrl;
    try {
      const c = document.createElement('canvas');
      c.width = c.height = 256;
      const g = c.getContext('2d');
      const gr = g.createLinearGradient(0, 0, 256, 256);
      gr.addColorStop(0, '#60a5fa');
      gr.addColorStop(1, '#1d4ed8');
      g.fillStyle = gr;
      g.fillRect(0, 0, 256, 256);
      g.strokeStyle = 'rgba(255,255,255,.18)';
      g.lineWidth = 2;
      for (let r = 40; r < 190; r += 22) { g.beginPath(); g.arc(128, 128, r, 0, Math.PI * 2); g.stroke(); }
      g.fillStyle = 'rgba(255,255,255,.95)';
      g.beginPath(); g.arc(128, 128, 30, 0, Math.PI * 2); g.fill();
      artUrl = c.toDataURL('image/png');
    } catch (e) { artUrl = ''; }
    return artUrl;
  }

  function updateMediaSession() {
    if (!('mediaSession' in navigator) || typeof MediaMetadata === 'undefined') return;
    const s = S.songs[S.index];
    if (!s) return;
    try {
      const art = artwork();
      navigator.mediaSession.metadata = new MediaMetadata({
        title: s.title,
        artist: s.artist || '',
        album: '我的歌单',
        artwork: art ? [{ src: art, sizes: '256x256', type: 'image/png' }] : []
      });
    } catch (e) {}
  }

  function updatePosition() {
    if (!('mediaSession' in navigator) || !navigator.mediaSession.setPositionState) return;
    const d = audio.duration;
    if (!Number.isFinite(d) || d <= 0) return;
    try {
      navigator.mediaSession.setPositionState({
        duration: d, playbackRate: audio.playbackRate || 1, position: clamp(audio.currentTime, 0, d)
      });
    } catch (e) {}
  }

  (function bindMediaSession() {
    if (!('mediaSession' in navigator)) return;
    const ms = navigator.mediaSession;
    const set = function (n, f) { try { ms.setActionHandler(n, f); } catch (e) {} };
    set('play', function () { playAudio(); });
    set('pause', function () { userPause(); });
    set('previoustrack', function () { step(-1); });
    set('nexttrack', function () { step(1); });
    set('seekto', function (d) { if (d && d.seekTime != null) audio.currentTime = d.seekTime; });
    set('seekbackward', function (d) { audio.currentTime = Math.max(0, audio.currentTime - ((d && d.seekOffset) || 10)); });
    set('seekforward', function (d) { audio.currentTime = audio.currentTime + ((d && d.seekOffset) || 10); });
    cleanups.push(function () {
      ['play', 'pause', 'previoustrack', 'nexttrack', 'seekto', 'seekbackward', 'seekforward']
        .forEach(function (n) { set(n, null); });
    });
  })();

  /* ==========================================================
   *  标签页图标（favicon）：播放时转动
   *  帧只画一次并缓存，不再每 120ms 重画 canvas
   * ========================================================== */
  let favLink = null, favOrig = null, favFrames = null, favTimer = null, favStep = 0;

  function ensureFavLink() {
    if (favLink) return favLink;
    favLink = document.querySelector('link[rel~="icon"]');
    if (!favLink) {
      favLink = document.createElement('link');
      favLink.rel = 'icon';
      document.head.appendChild(favLink);
    }
    favOrig = { href: favLink.getAttribute('href'), type: favLink.getAttribute('type') };
    return favLink;
  }

  function drawFavicon(angle) {
    const size = 64, c = size / 2;
    const cv = document.createElement('canvas');
    cv.width = cv.height = size;
    const g = cv.getContext('2d');
    g.save();
    g.translate(c, c);
    g.rotate((angle * Math.PI) / 180);
    g.beginPath(); g.arc(0, 0, 29, 0, Math.PI * 2);
    g.fillStyle = '#0c1018'; g.fill();
    g.strokeStyle = 'rgba(255,255,255,.32)'; g.lineWidth = 1;
    [11, 16, 21, 26].forEach(function (r) { g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke(); });
    g.beginPath(); g.ellipse(-13, -15, 11, 4, -0.35, 0, Math.PI * 2);
    g.fillStyle = 'rgba(255,255,255,.28)'; g.fill();
    g.restore();
    g.beginPath(); g.arc(c, c, 12, 0, Math.PI * 2);
    g.fillStyle = '#2563eb'; g.fill();
    g.beginPath(); g.moveTo(30, 24); g.lineTo(30, 40); g.lineTo(43, 32); g.closePath();
    g.fillStyle = '#fff'; g.fill();
    return cv.toDataURL('image/png');
  }

  function setFav(href) {
    const l = ensureFavLink();
    l.type = 'image/png';
    l.href = href;
  }

  function startFaviconSpin() {
    if (!FAVICON_SPIN || favTimer) return;
    ensureFavLink();
    if (!favFrames) {
      favFrames = [];
      for (let a = 0; a < 360; a += 18) favFrames.push(drawFavicon(a));
    }
    favTimer = setInterval(function () {
      favStep = (favStep + 1) % favFrames.length;
      setFav(favFrames[favStep]);
    }, 140);
  }

  function stopFaviconSpin() {
    if (!favTimer) {
      if (FAVICON_KEEP_VINYL && FAVICON_SPIN && favFrames) setFav(favFrames[0]);
      return;
    }
    clearInterval(favTimer);
    favTimer = null;
    restoreFavicon();
  }

  function restoreFavicon() {
    if (!favLink || !favOrig) return;
    if (FAVICON_KEEP_VINYL && favFrames) { setFav(favFrames[0]); return; }
    if (favOrig.href) favLink.setAttribute('href', favOrig.href); else favLink.removeAttribute('href');
    if (favOrig.type) favLink.setAttribute('type', favOrig.type); else favLink.removeAttribute('type');
  }

  /* ==========================================================
   *  销毁
   * ========================================================== */
  function destroy() {
    saveState(true);                       // 先存状态，再拆（pjax 重新注入后可接着播）
    cleanups.forEach(function (fn) { try { fn(); } catch (e) {} });
    Object.keys(timers).forEach(function (k) { clearTimeout(timers[k]); });
    if (favTimer) { clearInterval(favTimer); favTimer = null; }
    restoreFavicon();
    try { audio.pause(); audio.removeAttribute('src'); audio.load(); } catch (e) {}
    [audio, ball, panel, backdrop].forEach(function (el) { if (el && el.parentNode) el.parentNode.removeChild(el); });
    document.documentElement.classList.remove('mb-open');
    if (window.__musicBallDestroy === destroy) window.__musicBallDestroy = null;
  }
  window.__musicBallDestroy = destroy;

  /* ---------- 启动 ---------- */
  syncMode();
  syncPlayingState();
  restorePosition();
  loadSongs();
})();
