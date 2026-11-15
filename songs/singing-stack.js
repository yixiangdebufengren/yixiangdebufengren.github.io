/* ==========================================================
 *  歌唱合集 · 播放器 v5
 *  ------------------------------------------------------
 *  - 全局唯一 <audio>：同一时间只会有一首在播（不再多首叠放）
 *  - 列表 / 牌堆两种视图共用同一个播放器，切换视图不断播
 *  - 自定义声纹进度条（可点击、可拖动、键盘 ←/→）
 *  - 底部迷你播放条：上一首/下一首、顺序/随机/单曲、倍速、定时、音量
 *  - 连续播放；Media Session（锁屏/通知栏控制）
 *  - 搜索、演唱者筛选、收藏、记住上次进度、#song-N 直达链接
 *  - 牌堆：自动切牌、横向手势交给 JS、竖向滚动交给浏览器
 * ========================================================== */
(function () {
  'use strict';

  // pjax / 重复执行：先销毁上一份实例
  if (typeof window.__sdDestroy === 'function') {
    try { window.__sdDestroy(); } catch (e) {}
  }

  /* ---------- 可调参数 ---------- */
  const SWIPE_RATIO = 0.22;     // 拖动超过卡宽的这个比例就算切牌
  const SWIPE_VELOCITY = 0.35;  // 或者甩动速度（px/ms）超过这个值
  const ANIM_MS = 380;          // 飞出动画时长（与 CSS 保持一致）
  const VISIBLE = 3;            // 牌堆同时露出几张
  const OFFSET_X = 16;          // 后面的牌每层向右偏移
  const OFFSET_Y = 12;          // 后面的牌每层向下偏移
  const SIDE_GAP = 42;          // 舞台右侧留给叠牌的空间
  const WAVE_BARS = 56;         // 声纹柱数
  const SEEK_STEP = 5;          // 键盘/快捷键快进快退秒数

  const KEY = {
    fav: 'sd:fav', mode: 'sd:mode', view: 'sd:view',
    last: 'sd:last', dur: 'sd:dur', rate: 'sd:rate', vol: 'sd:vol'
  };

  const MODES = {
    seq:     { icon: 'i-seq',     label: '顺序', tip: '顺序播放（列表循环）' },
    shuffle: { icon: 'i-shuffle', label: '随机', tip: '随机播放' },
    one:     { icon: 'i-one',     label: '单曲', tip: '单曲循环' }
  };
  const MODE_NEXT = { seq: 'shuffle', shuffle: 'one', one: 'seq' };

  /* ---------- 小工具 ---------- */
  const store = {
    get(k, d) {
      try {
        const v = window.localStorage.getItem(k);
        return v == null ? d : JSON.parse(v);
      } catch (e) { return d; }
    },
    set(k, v) { try { window.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    del(k) { try { window.localStorage.removeItem(k); } catch (e) {} }
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  const pad2 = n => (n < 10 ? '0' : '') + n;

  function fmt(sec) {
    if (typeof sec !== 'number' || !isFinite(sec) || sec < 0) return '--:--';
    sec = Math.floor(sec);
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return h ? h + ':' + pad2(m) + ':' + pad2(s) : m + ':' + pad2(s);
  }

  function hash(str) {            // FNV-1a
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function rng(seed) {            // mulberry32
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffleArr(a) {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  ready(init);

  /* ==========================================================
   *  主入口
   * ========================================================== */
  function init() {
    const data = window.SONG_DATA;
    const root = document.getElementById('sd');
    if (!data || !data.length || !root) return;

    const $ = id => document.getElementById(id);
    const listEl = $('song-list');
    const stackEl = $('song-stack');
    const stageEl = $('stack-stage');
    const posEl = $('stack-pos');
    const totalEl = $('stack-total');
    const qEl = $('sd-q');
    const clearEl = $('sd-clear');
    const statusEl = $('sd-status');
    const emptyEl = $('sd-empty');
    const chipsEl = $('sd-chips');
    const favChipEl = $('sd-fav-chip');
    const modeBtn = $('sd-mode');
    const playAllBtn = $('sd-playall');
    const resumeEl = $('sd-resume');

    /* ---------- 监听器统一登记，销毁时一并移除 ---------- */
    const cleanups = [];
    function on(target, type, fn, opt) {
      target.addEventListener(type, fn, opt);
      cleanups.push(() => target.removeEventListener(type, fn, opt));
    }
    const timers = {};

    /* ---------- 状态 ---------- */
    const S = {
      cur: -1,                    // 当前加载的歌曲下标
      view: 'list',
      mode: store.get(KEY.mode, 'seq'),
      q: '', by: '', favOnly: false,
      vis: data.map((_, i) => i), // 通过筛选的下标（按原顺序）
      fav: new Set(store.get(KEY.fav, [])),
      dur: store.get(KEY.dur, {}),
      hist: [],                   // 随机模式的“上一首”历史
      pendingTime: null,          // 元数据就绪后要跳到的秒数
      pendingRatio: null,         // 元数据就绪后要跳到的比例
      rate: Number(store.get(KEY.rate, 1)) || 1,
      stopAfter: false,           // “本首后暂停”
      sleepAt: 0,
      els: [],                    // 当前歌曲对应的所有进度元素
      lastSave: 0
    };
    if (!MODES[S.mode]) S.mode = 'seq';

    const cardEls = [];
    listEl.querySelectorAll('.song-card').forEach(el => { cardEls[+el.dataset.i] = el; });
    const hay = data.map(s => [s.title, s.by, s.note, s.type].join(' ').toLowerCase());

    const hueOf = i => 196 + (hash((data[i].title || '') + '|' + (data[i].by || '')) % 64);

    /* ---------- 声纹（按歌名生成的“装饰性”波形） ---------- */
    const waveCache = [];
    function waveImage(i) {
      if (waveCache[i]) return waveCache[i];
      const r = rng(hash(data[i].title + '#' + data[i].file));
      const n = WAVE_BARS;
      const raw = [];
      for (let k = 0; k < n; k++) raw.push(r());
      const w = 100 / n;
      let rects = '';
      for (let k = 0; k < n; k++) {
        const a = raw[k];
        const b = raw[Math.max(0, k - 1)];
        const c = raw[Math.min(n - 1, k + 1)];
        let v = (a * 2 + b + c) / 4;
        const env = 0.62 + 0.38 * Math.sin(Math.PI * (k + 0.5) / n);
        v = Math.min(1, 0.18 + 0.95 * v * env);
        const h = Math.max(5, v * 36);
        rects += "<rect x='" + (k * w + w * 0.18).toFixed(2) + "' y='" + ((40 - h) / 2).toFixed(2) +
          "' width='" + (w * 0.64).toFixed(2) + "' height='" + h.toFixed(2) + "' rx='.9'/>";
      }
      const svg = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 40' preserveAspectRatio='none'>" + rects + '</svg>';
      return (waveCache[i] = 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")');
    }

    function setWave(el, i) {
      const img = waveImage(i);
      el.style.webkitMaskImage = img;
      el.style.maskImage = img;
    }

    /* ---------- 音频引擎 ---------- */
    const audio = new Audio();
    audio.preload = 'auto';
    audio.defaultPlaybackRate = S.rate;
    audio.playbackRate = S.rate;
    audio.volume = clamp(Number(store.get(KEY.vol, 1)), 0, 1);

    const durOf = i => {
      if (i === S.cur && isFinite(audio.duration) && audio.duration > 0) return audio.duration;
      const f = data[i].file;
      return S.dur[f] || data[i].dur || NaN;
    };

    function load(i, opts) {
      opts = opts || {};
      if (i !== S.cur) {
        const prev = S.cur;
        S.cur = i;
        audio.src = data[i].file;
        audio.defaultPlaybackRate = S.rate;
        audio.playbackRate = S.rate;
        markCur(prev);
        showDock();
        syncDock();
        updateMediaSession();
        if (resumeEl) resumeEl.hidden = true;
      }
      S.pendingTime = opts.at != null ? opts.at : null;
      S.pendingRatio = opts.ratio != null ? opts.ratio : null;
    }

    function play(i, opts) {
      opts = opts || {};
      if (i == null) i = S.cur;
      if (i < 0 || i >= data.length) return;
      if (i !== S.cur) {
        if (S.cur >= 0 && S.mode === 'shuffle' && !opts.noHist) {
          S.hist.push(S.cur);
          if (S.hist.length > 100) S.hist.shift();
        }
        load(i, opts);
      } else if (opts.at != null || opts.ratio != null) {
        if (isFinite(audio.duration) && audio.duration > 0) {
          audio.currentTime = opts.at != null ? opts.at : opts.ratio * audio.duration;
        } else {
          S.pendingTime = opts.at != null ? opts.at : null;
          S.pendingRatio = opts.ratio != null ? opts.ratio : null;
        }
      }
      const p = audio.play();
      if (p && p.catch) p.catch(onPlayError);
    }

    function togglePlay(i) {
      if (i == null || i < 0) i = S.cur;
      if (i === S.cur && S.cur >= 0) {
        if (audio.paused) play(S.cur); else audio.pause();
      } else if (i >= 0) {
        play(i);
      }
    }

    function onPlayError(err) {
      if (!err || err.name === 'AbortError') return;
      if (err.name === 'NotAllowedError') toast('浏览器拦截了自动播放，点一下播放键继续');
      else toast('这首歌暂时无法播放');
    }

    /* ---------- 切歌逻辑（列表） ---------- */
    function pickRandom(list) {
      if (list.length <= 1) return list[0];
      let j;
      do { j = list[Math.floor(Math.random() * list.length)]; } while (j === S.cur);
      return j;
    }

    function step(dir) {
      if (S.view === 'stack' && S.vis.length) {
        if (dir > 0) stackNext(true); else stackPrev(true);
        return;
      }
      const list = S.vis;
      if (!list.length) return;
      let j = -1, noHist = false;
      if (S.mode === 'shuffle') {
        if (dir > 0) {
          j = pickRandom(list);
        } else {
          while (S.hist.length) {
            const h = S.hist.pop();
            if (h !== S.cur && list.indexOf(h) > -1) { j = h; noHist = true; break; }
          }
        }
      }
      if (j < 0) {
        const at = list.indexOf(S.cur);
        j = at < 0 ? (dir > 0 ? list[0] : list[list.length - 1])
                   : list[(at + dir + list.length) % list.length];
      }
      play(j, { noHist: noHist });
    }

    // “上一首”：播放超过 3 秒先回到开头
    function prevTrack() {
      if (S.cur >= 0 && audio.currentTime > 3) { audio.currentTime = 0; return; }
      step(-1);
    }

    function onEnded() {
      store.del(KEY.last);
      if (S.stopAfter) { S.stopAfter = false; setSleepUI(); return; }
      if (S.mode === 'one') {
        audio.currentTime = 0;
        const p = audio.play();
        if (p && p.catch) p.catch(onPlayError);
        return;
      }
      if (S.view === 'stack' && S.vis.length) stackNext(true);
      else step(1);
    }

    /* ---------- 当前歌曲的界面状态 ---------- */
    function rebindCur() {
      S.els = [];
      if (S.cur < 0) return;
      root.querySelectorAll('[data-i="' + S.cur + '"]').forEach(card => {
        const seek = card.querySelector('.sd-seek');
        if (!seek) return;
        S.els.push({ seek: seek, tcur: card.querySelector('.t-cur'), tdur: card.querySelector('.t-dur') });
      });
      if (dock) S.els.push({ seek: dock.querySelector('.sd-seek'), tcur: null, tdur: null });
    }

    function applyCardState(el) {
      const i = +el.dataset.i;
      const isCur = i === S.cur;
      el.classList.toggle('is-cur', isCur);
      el.classList.toggle('is-playing', isCur && !audio.paused);
      el.classList.toggle('is-loading', isCur && S.loading);
    }

    function syncState() {
      root.querySelectorAll('[data-i]').forEach(applyCardState);
      if (dock) {
        dock.classList.toggle('is-playing', !audio.paused);
        dock.classList.toggle('is-loading', !!S.loading);
        const btn = dock.querySelector('[data-act="toggle"]');
        btn.setAttribute('aria-label', audio.paused ? '播放' : '暂停');
      }
      if ('mediaSession' in navigator) {
        try { navigator.mediaSession.playbackState = audio.paused ? 'paused' : 'playing'; } catch (e) {}
      }
    }

    function markCur(prev) {
      if (prev >= 0) {
        root.querySelectorAll('[data-i="' + prev + '"]').forEach(card => {
          const seek = card.querySelector('.sd-seek');
          if (seek) seek.style.setProperty('--p', '0%');
          const tc = card.querySelector('.t-cur');
          if (tc) tc.textContent = '0:00';
        });
      }
      rebindCur();
      paint();
      syncState();
    }

    function paint() {
      if (S.cur < 0) return;
      const t = audio.currentTime || 0;
      const d = audio.duration;
      const ok = isFinite(d) && d > 0;
      const p = ok ? clamp(t / d * 100, 0, 100) : 0;
      const pct = p.toFixed(2) + '%';
      S.els.forEach(o => {
        if (!o.seek.classList.contains('is-scrub')) o.seek.style.setProperty('--p', pct);
        o.seek.setAttribute('aria-valuenow', String(Math.round(p)));
        if (o.tcur) o.tcur.textContent = fmt(t);
        if (o.tdur && ok) o.tdur.textContent = fmt(d);
      });
      if (dockSub) dockSub.textContent = (data[S.cur].by ? data[S.cur].by + ' · ' : '') + fmt(t) + ' / ' + (ok ? fmt(d) : '--:--');
    }

    function saveLast(force) {
      if (S.cur < 0) return;
      const now = Date.now();
      if (!force && now - S.lastSave < 2500) return;
      S.lastSave = now;
      const t = Math.floor(audio.currentTime || 0);
      const d = audio.duration;
      if (t < 5 || (isFinite(d) && d - t < 3)) { store.del(KEY.last); return; }
      store.set(KEY.last, { f: data[S.cur].file, t: t });
    }

    /* ---------- 音频事件 ---------- */
    on(audio, 'play', () => { S.loading = false; syncState(); });
    on(audio, 'pause', () => { S.loading = false; syncState(); saveLast(true); });
    on(audio, 'waiting', () => { S.loading = true; syncState(); });
    on(audio, 'playing', () => { S.loading = false; syncState(); });
    on(audio, 'canplay', () => { if (S.loading) { S.loading = false; syncState(); } });
    on(audio, 'ended', onEnded);
    on(audio, 'error', () => {
      S.loading = false; syncState();
      if (S.cur >= 0 && audio.src) toast('音频加载失败：' + data[S.cur].title);
    });
    on(audio, 'loadedmetadata', () => {
      const d = audio.duration;
      if (isFinite(d) && d > 0 && S.cur >= 0) {
        const f = data[S.cur].file;
        if (S.dur[f] !== Math.round(d)) { S.dur[f] = Math.round(d); store.set(KEY.dur, S.dur); }
        if (S.pendingTime != null) audio.currentTime = clamp(S.pendingTime, 0, d - 0.5);
        else if (S.pendingRatio != null) audio.currentTime = clamp(S.pendingRatio * d, 0, d - 0.5);
      }
      S.pendingTime = S.pendingRatio = null;
      paint();
      updatePosition();
    });
    on(audio, 'durationchange', paint);
    on(audio, 'timeupdate', () => {
      paint();
      saveLast(false);
      const now = Date.now();
      if (now - (S.posAt || 0) > 1000) { S.posAt = now; updatePosition(); }
    });
    on(audio, 'ratechange', () => { updatePosition(); });

    /* ==========================================================
     *  Media Session：锁屏 / 通知栏 / 耳机按键
     * ========================================================== */
    const artCache = {};
    function artwork(i) {
      if (artCache[i] !== undefined) return artCache[i];
      let url = '';
      try {
        const c = document.createElement('canvas');
        c.width = c.height = 256;
        const g = c.getContext('2d');
        const h = hueOf(i);
        const gr = g.createLinearGradient(0, 0, 256, 256);
        gr.addColorStop(0, 'hsl(' + h + ',85%,62%)');
        gr.addColorStop(1, 'hsl(' + (h + 28) + ',80%,34%)');
        g.fillStyle = gr;
        g.fillRect(0, 0, 256, 256);
        g.strokeStyle = 'rgba(255,255,255,.16)';
        g.lineWidth = 2;
        for (let r = 40; r < 190; r += 22) { g.beginPath(); g.arc(128, 128, r, 0, Math.PI * 2); g.stroke(); }
        g.fillStyle = 'rgba(255,255,255,.95)';
        g.font = '700 104px sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(Array.from(String(data[i].title || '♪'))[0] || '♪', 128, 136);
        url = c.toDataURL('image/png');
      } catch (e) { url = ''; }
      return (artCache[i] = url);
    }

    function updateMediaSession() {
      if (!('mediaSession' in navigator) || S.cur < 0 || typeof MediaMetadata === 'undefined') return;
      const s = data[S.cur];
      try {
        const art = artwork(S.cur);
        navigator.mediaSession.metadata = new MediaMetadata({
          title: s.title,
          artist: s.by || '',
          album: (document.title || '').split(/\s[|\-–—]\s/)[0],
          artwork: art ? [{ src: art, sizes: '256x256', type: 'image/png' }] : []
        });
      } catch (e) {}
    }

    function updatePosition() {
      if (!('mediaSession' in navigator) || !navigator.mediaSession.setPositionState) return;
      const d = audio.duration;
      if (!isFinite(d) || d <= 0) return;
      try {
        navigator.mediaSession.setPositionState({
          duration: d, playbackRate: audio.playbackRate || 1, position: clamp(audio.currentTime, 0, d)
        });
      } catch (e) {}
    }

    function bindMediaSession() {
      if (!('mediaSession' in navigator)) return;
      const ms = navigator.mediaSession;
      const set = (n, f) => { try { ms.setActionHandler(n, f); } catch (e) {} };
      set('play', () => togglePlay(S.cur >= 0 ? S.cur : S.vis[0]));
      set('pause', () => audio.pause());
      set('previoustrack', () => prevTrack());
      set('nexttrack', () => step(1));
      set('seekto', d => { if (d && d.seekTime != null) audio.currentTime = d.seekTime; });
      set('seekbackward', d => nudge(-((d && d.seekOffset) || 10)));
      set('seekforward', d => nudge((d && d.seekOffset) || 10));
      cleanups.push(() => {
        ['play', 'pause', 'previoustrack', 'nexttrack', 'seekto', 'seekbackward', 'seekforward']
          .forEach(n => set(n, null));
      });
    }

    function nudge(sec) {
      if (S.cur < 0) return;
      const d = audio.duration;
      const max = isFinite(d) && d > 0 ? d : Infinity;
      audio.currentTime = clamp((audio.currentTime || 0) + sec, 0, max);
    }

    /* ==========================================================
     *  提示条
     * ========================================================== */
    const toastEl = document.createElement('div');
    toastEl.className = 'sd-toast';
    toastEl.setAttribute('role', 'status');
    toastEl.setAttribute('aria-live', 'polite');
    document.body.appendChild(toastEl);

    function toast(msg) {
      toastEl.textContent = msg;
      toastEl.classList.add('is-show');
      clearTimeout(timers.toast);
      timers.toast = setTimeout(() => toastEl.classList.remove('is-show'), 2000);
    }

    /* ==========================================================
     *  底部迷你播放条
     * ========================================================== */
    let dock = null, dockSub = null, dockTitle = null, dockDisc = null, pop = null;

    function buildDock() {
      dock = document.createElement('div');
      dock.className = 'sd-dock';
      dock.hidden = true;
      dock.setAttribute('role', 'region');
      dock.setAttribute('aria-label', '播放器');
      dock.innerHTML =
        '<div class="sd-seek sd-seek-line" role="slider" tabindex="0" aria-label="播放进度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i class="sd-line"></i><i class="sd-head"></i></div>' +
        '<div class="sd-dock-main">' +
          '<button type="button" class="sd-dock-info" data-act="locate" title="定位到这首歌">' +
            '<span class="sd-disc sd-disc-s" aria-hidden="true"></span>' +
            '<span class="sd-dock-txt"><b class="d-title"></b><span class="d-sub"></span></span>' +
          '</button>' +
          '<div class="sd-dock-ctrl">' +
            '<button type="button" class="sd-ibtn" data-act="prev" aria-label="上一首"><i class="sd-i i-prev"></i></button>' +
            '<button type="button" class="sd-ibtn sd-ibtn-play" data-act="toggle" aria-label="播放"><i class="sd-i i-play"></i></button>' +
            '<button type="button" class="sd-ibtn" data-act="next" aria-label="下一首"><i class="sd-i i-next"></i></button>' +
          '</div>' +
          '<div class="sd-dock-side">' +
            '<button type="button" class="sd-ibtn" data-act="mode" aria-label="播放顺序"><i class="sd-i i-seq"></i></button>' +
            '<button type="button" class="sd-ibtn" data-act="more" aria-label="更多设置" aria-expanded="false"><i class="sd-i i-more"></i></button>' +
          '</div>' +
        '</div>' +
        '<div class="sd-pop" hidden>' +
          '<div class="sd-pop-row"><span>模式</span><div class="sd-pop-opts" data-opt="mode">' +
            '<button type="button" data-v="seq">顺序</button><button type="button" data-v="shuffle">随机</button><button type="button" data-v="one">单曲</button>' +
          '</div></div>' +
          '<div class="sd-pop-row"><span>倍速</span><div class="sd-pop-opts" data-opt="rate">' +
            '<button type="button" data-v="0.75">0.75×</button><button type="button" data-v="1">1×</button><button type="button" data-v="1.25">1.25×</button><button type="button" data-v="1.5">1.5×</button>' +
          '</div></div>' +
          '<div class="sd-pop-row"><span>定时</span><div class="sd-pop-opts" data-opt="sleep">' +
            '<button type="button" data-v="0">关</button><button type="button" data-v="15">15 分</button><button type="button" data-v="30">30 分</button><button type="button" data-v="60">60 分</button><button type="button" data-v="end">本首后</button>' +
          '</div></div>' +
          '<small class="sd-pop-note"></small>' +
          '<div class="sd-pop-row sd-pop-vol"><span>音量</span><input type="range" min="0" max="1" step="0.05" aria-label="音量"></div>' +
          '<button type="button" class="sd-pop-stop" data-act="close"><i class="sd-i i-close"></i>关闭播放器</button>' +
        '</div>';
      document.body.appendChild(dock);

      dockSub = dock.querySelector('.d-sub');
      dockTitle = dock.querySelector('.d-title');
      dockDisc = dock.querySelector('.sd-disc');
      pop = dock.querySelector('.sd-pop');
      dock.querySelector('input[type="range"]').value = audio.volume;

      on(dock, 'click', onDockClick);
      on(dock, 'input', e => {
        if (e.target.type === 'range') {
          audio.volume = clamp(Number(e.target.value), 0, 1);
          store.set(KEY.vol, audio.volume);
        }
      });
      on(document, 'pointerdown', e => {
        if (pop && !pop.hidden && !dock.contains(e.target)) closePop();
      });
      syncModeUI();
      syncPopUI();
    }

    function showDock() {
      if (!dock) return;
      if (dock.hidden) {
        dock.hidden = false;
        void dock.offsetWidth;
        dock.classList.add('is-show');
        document.documentElement.classList.add('sd-dock-on');
        rebindCur();
      }
    }

    function hideDock() {
      if (!dock || dock.hidden) return;
      closePop();
      dock.classList.remove('is-show');
      document.documentElement.classList.remove('sd-dock-on');
      clearTimeout(timers.hide);
      timers.hide = setTimeout(() => { dock.hidden = true; }, 380);
    }

    const dockVisible = () => !!dock && !dock.hidden && dock.classList.contains('is-show');

    function syncDock() {
      if (!dock || S.cur < 0) return;
      const s = data[S.cur];
      dockTitle.textContent = s.title;
      dock.style.setProperty('--h', hueOf(S.cur));
      dockDisc.style.setProperty('--h', hueOf(S.cur));
      paint();
    }

    function closePop() {
      if (!pop || pop.hidden) return;
      pop.hidden = true;
      dock.querySelector('[data-act="more"]').setAttribute('aria-expanded', 'false');
    }

    function onDockClick(e) {
      const optBtn = e.target.closest('.sd-pop-opts button');
      if (optBtn) {
        const kind = optBtn.parentNode.dataset.opt;
        const v = optBtn.dataset.v;
        if (kind === 'mode') setMode(v);
        else if (kind === 'rate') setRate(Number(v));
        else if (kind === 'sleep') setSleep(v);
        return;
      }
      const btn = e.target.closest('[data-act]');
      if (!btn) return;
      switch (btn.dataset.act) {
        case 'toggle': togglePlay(S.cur); break;
        case 'prev': prevTrack(); break;
        case 'next': step(1); break;
        case 'mode': setMode(MODE_NEXT[S.mode], true); break;
        case 'locate': locateCur(); break;
        case 'more': {
          const open = pop.hidden;
          pop.hidden = !open;
          btn.setAttribute('aria-expanded', String(open));
          break;
        }
        case 'close':
          audio.pause();
          saveLast(true);
          hideDock();
          break;
      }
    }

    /* ---------- 倍速 / 定时 / 模式 ---------- */
    function setRate(r) {
      S.rate = r;
      audio.defaultPlaybackRate = r;
      audio.playbackRate = r;
      store.set(KEY.rate, r);
      syncPopUI();
    }

    function clearSleep() {
      clearTimeout(timers.sleep);
      timers.sleep = null;
      S.sleepAt = 0;
      S.stopAfter = false;
    }

    function setSleep(v) {
      clearSleep();
      if (v === 'end') {
        S.stopAfter = true;
      } else if (Number(v) > 0) {
        const ms = Number(v) * 60000;
        S.sleepAt = Date.now() + ms;
        timers.sleep = setTimeout(() => {
          audio.pause();
          clearSleep();
          setSleepUI();
          toast('定时结束，已暂停');
        }, ms);
      }
      setSleepUI();
    }

    function setSleepUI() { syncPopUI(); }

    function syncPopUI() {
      if (!dock) return;
      const mark = (kind, val) => {
        dock.querySelectorAll('[data-opt="' + kind + '"] button').forEach(b => {
          b.classList.toggle('is-on', String(b.dataset.v) === String(val));
        });
      };
      mark('mode', S.mode);
      mark('rate', S.rate);
      const sleepVal = S.stopAfter ? 'end' : (S.sleepAt ? null : '0');
      dock.querySelectorAll('[data-opt="sleep"] button').forEach(b => {
        b.classList.toggle('is-on', sleepVal !== null && b.dataset.v === sleepVal);
      });
      const note = dock.querySelector('.sd-pop-note');
      if (S.sleepAt) {
        const d = new Date(S.sleepAt);
        note.textContent = '将在 ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ' 暂停播放';
      } else if (S.stopAfter) {
        note.textContent = '这首播完后暂停';
      } else {
        note.textContent = '';
      }
      dock.querySelector('[data-act="more"]').classList.toggle('has-badge', !!(S.sleepAt || S.stopAfter || S.rate !== 1));
    }

    function syncModeUI() {
      const m = MODES[S.mode];
      [modeBtn, dock && dock.querySelector('[data-act="mode"]')].forEach(btn => {
        if (!btn) return;
        const ic = btn.querySelector('.sd-i');
        ic.className = 'sd-i ' + m.icon;
        const lab = btn.querySelector('span');
        if (lab) lab.textContent = m.label;
        btn.title = '播放顺序：' + m.tip;
        btn.setAttribute('aria-label', '播放顺序：' + m.tip);
      });
    }

    function setMode(m, announce) {
      if (!MODES[m]) return;
      const old = S.mode;
      S.mode = m;
      S.hist = [];
      store.set(KEY.mode, m);
      syncModeUI();
      syncPopUI();
      if (announce) toast(MODES[m].tip);
      // 随机牌序和顺序牌序不同，需要重排牌堆
      if (S.view === 'stack' && (old === 'shuffle' || m === 'shuffle')) {
        buildOrder(topSong());
        renderStack(false);
      }
    }

    /* ==========================================================
     *  收藏
     * ========================================================== */
    function syncFavEl(el) {
      const i = +el.dataset.i;
      const on = S.fav.has(data[i].file);
      el.querySelectorAll('.sd-fav').forEach(b => {
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-pressed', String(on));
        b.title = on ? '取消收藏' : '收藏';
      });
    }

    function updateFavCount() {
      const n = data.reduce((a, s) => a + (S.fav.has(s.file) ? 1 : 0), 0);
      const em = favChipEl.querySelector('em');
      if (em) em.textContent = n;
    }

    function toggleFav(i, btn) {
      const f = data[i].file;
      const added = !S.fav.has(f);
      if (added) S.fav.add(f); else S.fav.delete(f);
      store.set(KEY.fav, Array.from(S.fav));
      root.querySelectorAll('[data-i="' + i + '"]').forEach(syncFavEl);
      if (added && btn) {
        btn.classList.remove('is-pop');
        void btn.offsetWidth;
        btn.classList.add('is-pop');
      }
      updateFavCount();
      if (S.favOnly) applyFilter();
    }

    /* ==========================================================
     *  复制链接
     * ========================================================== */
    function copyText(text) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(text).then(() => true, () => fallbackCopy(text));
      }
      return Promise.resolve(fallbackCopy(text));
    }

    function fallbackCopy(text) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        return ok;
      } catch (e) { return false; }
    }

    function copyLink(i) {
      const url = location.origin + location.pathname + location.search + '#song-' + (i + 1);
      copyText(url).then(ok => toast(ok ? '链接已复制，打开后会定位到这首歌' : '复制失败，请手动复制地址栏'));
    }

    /* ==========================================================
     *  搜索 / 筛选
     * ========================================================== */
    function applyFilter() {
      const words = S.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
      const vis = [];
      for (let i = 0; i < data.length; i++) {
        let ok = true;
        if (S.by && data[i].by !== S.by) ok = false;
        if (ok && S.favOnly && !S.fav.has(data[i].file)) ok = false;
        if (ok && words.length) ok = words.every(w => hay[i].indexOf(w) > -1);
        if (cardEls[i]) cardEls[i].hidden = !ok;
        if (ok) vis.push(i);
      }
      S.vis = vis;

      const filtering = !!(S.q.trim() || S.by || S.favOnly);
      clearEl.hidden = !S.q;
      favChipEl.classList.toggle('is-on', S.favOnly);
      favChipEl.setAttribute('aria-pressed', String(S.favOnly));
      chipsEl.querySelectorAll('.sd-chip[data-by]').forEach(c => {
        c.classList.toggle('is-on', c.dataset.by === S.by);
      });

      if (filtering) {
        statusEl.hidden = false;
        statusEl.innerHTML = '找到 <b>' + vis.length + '</b> / ' + data.length + ' 首<button type="button" data-reset="1">清除筛选</button>';
      } else {
        statusEl.hidden = true;
      }

      if (!vis.length) {
        const noFav = S.favOnly && !S.fav.size && !S.q.trim() && !S.by;
        emptyEl.innerHTML = (noFav
          ? '还没有收藏的歌<br>点歌曲右下角的 ♥ 就能收藏'
          : '没有找到匹配的歌曲') + '<button type="button" data-reset="1">清除筛选</button>';
        emptyEl.hidden = false;
      } else {
        emptyEl.hidden = true;
      }

      if (S.view === 'stack') {
        buildOrder(S.cur >= 0 && vis.indexOf(S.cur) > -1 ? S.cur : null);
        renderStack(false);
      }
      stackEl.hidden = !(S.view === 'stack' && vis.length > 0);
    }

    function resetFilter() {
      S.q = ''; S.by = ''; S.favOnly = false;
      qEl.value = '';
      applyFilter();
    }

    /* ==========================================================
     *  视图切换
     * ========================================================== */
    function setView(v) {
      if (v !== 'list' && v !== 'stack') return;
      S.view = v;
      store.set(KEY.view, v);
      root.querySelectorAll('.sd-seg button').forEach(b => {
        const on = b.dataset.view === v;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-pressed', String(on));
      });
      if (v === 'stack') {
        listEl.style.display = 'none';
        buildOrder(S.cur >= 0 && S.vis.indexOf(S.cur) > -1 ? S.cur : null);
        stackEl.hidden = !S.vis.length;
        renderStack(true);
      } else {
        stackEl.hidden = true;
        listEl.style.display = '';
        gen++;
        stageEl.innerHTML = '';
        rebindCur();
      }
    }

    /* ==========================================================
     *  定位到当前歌曲
     * ========================================================== */
    function locateCur() {
      if (S.cur < 0) return;
      if (S.vis.indexOf(S.cur) < 0) resetFilter();
      const target = S.view === 'list' ? cardEls[S.cur] : stackEl;
      if (target && target.scrollIntoView) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }

    function flashTarget() {
      const m = /^#song-(\d+)$/.exec(location.hash || '');
      if (!m) return;
      const el = cardEls[Number(m[1]) - 1];
      if (!el) return;
      if (el.hidden) resetFilter();
      if (S.view !== 'list') setView('list');
      requestAnimationFrame(() => {
        el.scrollIntoView({ block: 'center' });
        el.classList.remove('is-target');
        void el.offsetWidth;
        el.classList.add('is-target');
        clearTimeout(timers.target);
        timers.target = setTimeout(() => el.classList.remove('is-target'), 1800);
      });
    }

    /* ==========================================================
     *  声纹进度条：点击 / 拖动 / 键盘
     * ========================================================== */
    let scrub = null;

    function songOfSeek(el) {
      const holder = el.closest('[data-i]');
      if (holder) return +holder.dataset.i;
      if (dock && dock.contains(el)) return S.cur;
      return -1;
    }

    function ratioAt(el, e) {
      const r = el.getBoundingClientRect();
      return r.width ? clamp((e.clientX - r.left) / r.width, 0, 1) : 0;
    }

    function previewSeek(el, ratio, i) {
      el.style.setProperty('--p', (ratio * 100).toFixed(2) + '%');
      const holder = el.closest('[data-i]');
      const tc = holder && holder.querySelector('.t-cur');
      const d = durOf(i);
      if (tc && isFinite(d)) tc.textContent = fmt(ratio * d);
    }

    on(document, 'pointerdown', e => {
      const el = e.target.closest && e.target.closest('.sd-seek');
      if (!el || (e.button != null && e.button > 0)) return;
      if (!root.contains(el) && !(dock && dock.contains(el))) return;
      const i = songOfSeek(el);
      if (i < 0) return;
      scrub = { el: el, i: i, id: e.pointerId };
      try { el.setPointerCapture(e.pointerId); } catch (err) {}
      el.classList.add('is-scrub');
      previewSeek(el, ratioAt(el, e), i);
    });

    on(document, 'pointermove', e => {
      if (!scrub || e.pointerId !== scrub.id) return;
      previewSeek(scrub.el, ratioAt(scrub.el, e), scrub.i);
    });

    function endScrub(e, commit) {
      if (!scrub || e.pointerId !== scrub.id) return;
      const s = scrub;
      scrub = null;
      s.el.classList.remove('is-scrub');
      try { s.el.releasePointerCapture(s.id); } catch (err) {}
      if (commit) {
        const ratio = ratioAt(s.el, e);
        if (s.i === S.cur) {
          play(S.cur, { ratio: ratio });
        } else {
          const d = durOf(s.i);
          play(s.i, isFinite(d) ? { at: ratio * d } : { ratio: ratio });
        }
      } else {
        paint();
        if (s.i !== S.cur) s.el.style.setProperty('--p', '0%');
      }
    }
    on(document, 'pointerup', e => endScrub(e, true));
    on(document, 'pointercancel', e => endScrub(e, false));

    /* ==========================================================
     *  牌堆
     * ========================================================== */
    let order = [];
    let cursor = 0;
    let nodes = [];
    let gen = 0;               // 每次重建 +1，让旧动画的回调作废
    let cardW = 0;
    let dragState = null;

    const topSong = () => (order.length ? order[cursor] : null);

    function buildOrder(keep) {
      const base = S.vis.slice();
      const has = keep != null && base.indexOf(keep) > -1;
      if (S.mode === 'shuffle') {
        const rest = shuffleArr(base.filter(i => i !== keep));
        order = has ? [keep].concat(rest) : rest;
        cursor = 0;
      } else {
        order = base;
        cursor = has ? base.indexOf(keep) : 0;
      }
    }

    function stackCardHtml(i) {
      const s = data[i];
      const n = String(i + 1).padStart(2, '0');
      const meta =
        '<span><i>格式</i> ' + esc(s.type) + '</span>' +
        (s.size ? '<span><i>大小</i> ' + esc(s.size) + '</span>' : '') +
        (s.note ? '<span><i>录制</i> ' + esc(s.note) + '</span>' : '');
      return '' +
        '<div class="stack-top">' +
          '<div class="stack-info">' +
            '<div class="stack-tags"><span class="stack-idx" data-n="' + n + '"><b class="eq"><i></i><i></i><i></i></b></span>' +
            (s.by ? '<span class="stack-by">' + esc(s.by) + '</span>' : '') + '</div>' +
            '<div class="stack-title">' + esc(s.title) + '</div>' +
          '</div>' +
          '<span class="sd-disc" data-disc="1" aria-hidden="true"></span>' +
        '</div>' +
        '<div class="song-player">' +
          '<button type="button" class="sd-play" aria-label="播放 ' + esc(s.title) + '"><i class="sd-i i-play"></i></button>' +
          '<div class="sd-seek" role="slider" tabindex="0" aria-label="播放进度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div class="sd-wave"></div><i class="sd-head"></i></div>' +
          '<span class="sd-time"><b class="t-cur">0:00</b><span class="t-dur">--:--</span></span>' +
        '</div>' +
        '<div class="stack-meta">' + meta +
          '<span class="song-acts">' +
            '<button type="button" class="sd-act sd-fav" aria-pressed="false" title="收藏"><i class="sd-i i-heart"></i></button>' +
            '<a class="sd-act sd-dl" href="' + esc(s.file) + '" download title="下载"><i class="sd-i i-dl"></i></a>' +
            '<button type="button" class="sd-act sd-link" title="复制这首歌的链接"><i class="sd-i i-link"></i></button>' +
          '</span>' +
        '</div>';
    }

    function decorate(el) {
      const i = +el.dataset.i;
      const wave = el.querySelector('.sd-wave');
      if (wave && !wave.getAttribute('style')) setWave(wave, i);
      const td = el.querySelector('.t-dur');
      if (td && i !== S.cur) td.textContent = fmt(durOf(i));
      syncFavEl(el);
      applyCardState(el);
    }

    function makeCard(songIdx) {
      const el = document.createElement('div');
      el.className = 'stack-card';
      el.dataset.i = songIdx;
      el.style.setProperty('--h', hueOf(songIdx));
      el.innerHTML = stackCardHtml(songIdx);
      const disc = el.querySelector('.sd-disc');
      disc.style.setProperty('--h', hueOf(songIdx));
      return el;
    }

    function measure() {
      cardW = Math.max(220, stageEl.clientWidth - SIDE_GAP);
    }

    function applySizes() {
      measure();
      let h = 0;
      nodes.forEach(n => {
        n.el.style.width = cardW + 'px';
        h = Math.max(h, n.el.offsetHeight);
      });
      const vis = Math.min(VISIBLE, order.length);
      stageEl.style.height = (h + Math.max(0, vis - 1) * OFFSET_Y + 12) + 'px';
    }

    function placeCard(n, pos, instant) {
      const el = n.el;
      n.pos = pos;
      if (instant) {
        const t = el.style.transition;
        el.style.transition = 'none';
        placeCard(n, pos, false);
        void el.offsetWidth;
        el.style.transition = t;
        return;
      }
      const x = pos * OFFSET_X;
      const y = pos * OFFSET_Y;
      const sc = 1 - pos * 0.04;
      el.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) scale(' + sc + ')';
      el.style.opacity = String(clamp(1 - pos * 0.14, 0.2, 1));
      el.style.zIndex = String(50 - pos);
      el.classList.toggle('is-top', pos === 0);
    }

    function topNode() {
      for (let k = 0; k < nodes.length; k++) if (nodes[k].pos === 0) return nodes[k];
      return null;
    }

    function updateCount() {
      posEl.textContent = order.length ? cursor + 1 : 0;
      totalEl.textContent = order.length;
    }

    function renderStack(bounce) {
      gen++;
      dragState = null;
      stageEl.innerHTML = '';
      nodes = [];
      updateCount();
      if (!order.length) { stageEl.style.height = '0px'; rebindCur(); return; }
      const vis = Math.min(VISIBLE, order.length);
      for (let p = vis - 1; p >= 0; p--) {
        const idx = order[(cursor + p) % order.length];
        const el = makeCard(idx);
        stageEl.appendChild(el);
        const n = { el: el, pos: p };
        nodes.push(n);
        decorate(el);
      }
      applySizes();
      nodes.forEach(n => {
        if (bounce && n.pos === 0) {
          const el = n.el;
          el.style.transition = 'none';
          el.style.transform = 'translate3d(0,22px,0) scale(0.94)';
          el.style.opacity = '0';
          void el.offsetWidth;
          el.style.transition = '';
          placeCard(n, 0, false);
        } else {
          placeCard(n, n.pos, !bounce);
        }
      });
      bindTop();
      rebindCur();
      paint();
    }

    // 牌飞出后：原位推进，不重建 DOM，动画连贯
    function advanceInPlace(flew, myGen) {
      if (myGen !== gen) return;
      if (flew.el.parentNode) flew.el.parentNode.removeChild(flew.el);
      nodes = nodes.filter(n => n !== flew);   // 其余牌在 flyAway 时已经前移过了
      const vis = Math.min(VISIBLE, order.length);
      const p = vis - 1;
      const idx = order[(cursor + p) % order.length];
      const el = makeCard(idx);
      stageEl.insertBefore(el, stageEl.firstChild);
      el.style.width = cardW + 'px';
      const n = { el: el, pos: p };
      nodes.push(n);
      decorate(el);
      placeCard(n, p, true);
      bindTop();
      updateCount();
      rebindCur();
      paint();
    }

    function flyAway(direction) {
      const top = topNode();
      if (!top || top.el.classList.contains('fly-out') || order.length === 0) return;
      const wasPlaying = !audio.paused;
      const myGen = gen;
      const el = top.el;
      const dx = (direction === 'right' ? 1 : -1) * (cardW + 80);
      const rot = (direction === 'right' ? 1 : -1) * 14;
      el.classList.remove('dragging', 'rebound');
      el.classList.add('fly-out');
      el.style.transform = 'translate3d(' + dx + 'px,10px,0) rotate(' + rot + 'deg)';
      cursor = (cursor + 1) % order.length;
      // 后面的牌顶上来
      nodes.forEach(n => { if (n !== top && n.pos > 0) placeCard(n, n.pos - 1, false); });
      top.pos = -1;
      // 正在播就接着播新顶牌
      if (wasPlaying) play(order[cursor]);
      updateCount();
      clearTimeout(timers.advance);
      timers.advance = setTimeout(() => advanceInPlace(top, myGen), ANIM_MS);
    }

    function stackNext(autoplay) {
      const top = topNode();
      if (!top || top.el.classList.contains('fly-out')) return;
      const wasPlaying = !audio.paused;
      flyAway('left');
      if (autoplay && !wasPlaying) play(order[cursor]);
    }

    function stackPrev(autoplay) {
      if (!order.length) return;
      const top = topNode();
      if (top && top.el.classList.contains('fly-out')) return;
      const wasPlaying = !audio.paused;
      cursor = (cursor - 1 + order.length) % order.length;
      renderStack(true);
      if (wasPlaying || autoplay) play(order[cursor]);
    }

    /* ---------- 顶牌手势 ---------- */
    function bindTop() {
      const top = topNode();
      if (!top) return;
      const el = top.el;
      let startX = 0, startY = 0, startT = 0, lastX = 0, lastT = 0, vx = 0;
      let decided = false, horizontal = false, active = false, pid = null, fromDisc = false;

      el.addEventListener('pointerdown', e => {
        if (el.classList.contains('fly-out')) return;
        if (e.button != null && e.button > 0) return;
        // 按钮、链接、进度条自己处理，不触发拖牌
        if (e.target.closest('button, a, .sd-seek, input')) return;
        active = true; decided = false; horizontal = false;
        pid = e.pointerId;
        startX = lastX = e.clientX;
        startY = e.clientY;
        startT = lastT = performance.now();
        vx = 0;
        fromDisc = !!e.target.closest('.sd-disc');
      });

      el.addEventListener('pointermove', e => {
        if (!active || e.pointerId !== pid) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        if (!decided) {
          if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
          decided = true;
          horizontal = Math.abs(dx) > Math.abs(dy) * 1.2;
          if (horizontal) {
            try { el.setPointerCapture(pid); } catch (err) {}
            el.classList.remove('rebound');
            el.classList.add('dragging');
          } else {
            active = false;   // 竖向：交给页面滚动
            return;
          }
        }
        if (!horizontal) return;
        const now = performance.now();
        const dt = now - lastT;
        if (dt > 0) vx = (e.clientX - lastX) / dt;
        lastX = e.clientX; lastT = now;
        el.style.transform = 'translate3d(' + dx + 'px,' + (dx * 0.04) + 'px,0) rotate(' + (dx / cardW * 14) + 'deg)';
        // 后面的牌随拖动轻微前移
        const prog = clamp(Math.abs(dx) / (cardW * 0.5), 0, 1);
        nodes.forEach(n => {
          if (n !== top && n.pos > 0) {
            const q = n.pos - prog;
            n.el.style.transition = 'none';
            n.el.style.transform = 'translate3d(' + (q * OFFSET_X) + 'px,' + (q * OFFSET_Y) + 'px,0) scale(' + (1 - q * 0.04) + ')';
          }
        });
      });

      function release(e) {
        if (!active || e.pointerId !== pid) return;
        active = false;
        try { el.releasePointerCapture(pid); } catch (err) {}
        nodes.forEach(n => { n.el.style.transition = ''; });
        const dx = e.clientX - startX;
        if (!decided || !horizontal) {
          // 没怎么动：点在唱片上就当作播放/暂停
          if (fromDisc && e.type === 'pointerup' && Math.abs(dx) < 6) togglePlay(order[cursor]);
          return;
        }
        el.classList.remove('dragging');
        const fast = Math.abs(vx) > SWIPE_VELOCITY && Math.sign(vx) === Math.sign(dx);
        if (e.type === 'pointerup' && (Math.abs(dx) > cardW * SWIPE_RATIO || fast)) {
          flyAway(dx > 0 ? 'right' : 'left');
        } else {
          el.classList.add('rebound');
          placeCard(top, 0, false);
          nodes.forEach(n => { if (n !== top && n.pos > 0) placeCard(n, n.pos, false); });
          setTimeout(() => el.classList.remove('rebound'), 420);
        }
      }
      el.addEventListener('pointerup', release);
      el.addEventListener('pointercancel', release);
    }

    /* ==========================================================
     *  事件委托
     * ========================================================== */
    on(root, 'click', e => {
      const btn = e.target.closest('button, a');
      if (!btn || !root.contains(btn)) return;
      const holder = btn.closest('[data-i]');
      const i = holder ? +holder.dataset.i : -1;

      if (btn.classList.contains('sd-play')) { togglePlay(i); return; }
      if (btn.classList.contains('sd-fav')) { toggleFav(i, btn); return; }
      if (btn.classList.contains('sd-link')) { copyLink(i); return; }
      if (btn.dataset.view) { if (btn.dataset.view !== S.view) setView(btn.dataset.view); return; }
      if (btn.dataset.reset) { resetFilter(); return; }
      if (btn.dataset.stack) {
        if (btn.dataset.stack === 'next') stackNext(false); else stackPrev(false);
        return;
      }
      if (btn === favChipEl) { S.favOnly = !S.favOnly; applyFilter(); return; }
      if (btn.classList.contains('sd-chip') && btn.hasAttribute('data-by')) {
        S.by = btn.dataset.by;
        applyFilter();
        return;
      }
      if (btn === clearEl) { S.q = ''; qEl.value = ''; applyFilter(); qEl.focus(); return; }
      if (btn === modeBtn) { setMode(MODE_NEXT[S.mode], true); return; }
      if (btn === playAllBtn) { playAll(); return; }
      if (btn === resumeEl) { resumePlay(); return; }
    });

    on(qEl, 'input', () => { S.q = qEl.value; applyFilter(); });
    on(qEl, 'keydown', e => {
      if (e.key === 'Escape' && qEl.value) { S.q = ''; qEl.value = ''; applyFilter(); e.stopPropagation(); }
    });

    function playAll() {
      if (!S.vis.length) return;
      if (S.view === 'stack') {
        const t = topSong();
        play(t != null ? t : S.vis[0]);
      } else {
        play(S.mode === 'shuffle' ? pickRandom(S.vis) : S.vis[0]);
      }
    }

    /* ---------- 继续上次进度 ---------- */
    function setupResume() {
      const last = store.get(KEY.last, null);
      if (!last || !resumeEl) return;
      const i = data.findIndex(s => s.file === last.f);
      if (i < 0 || !(last.t >= 5)) return;
      resumeEl.hidden = false;
      resumeEl.innerHTML = '<i class="sd-i i-play"></i>继续听《' + esc(data[i].title) + '》 ' + fmt(last.t);
      resumeEl.dataset.i = i;
      resumeEl.dataset.t = last.t;
    }

    function resumePlay() {
      const i = +resumeEl.dataset.i;
      const t = +resumeEl.dataset.t;
      if (S.vis.indexOf(i) < 0) resetFilter();
      if (S.view === 'stack') {
        buildOrder(i);
        renderStack(false);
      }
      play(i, { at: t });
    }

    /* ==========================================================
     *  键盘
     * ========================================================== */
    function inViewport(el) {
      const r = el.getBoundingClientRect();
      return r.bottom > 0 && r.top < (window.innerHeight || 0);
    }

    on(document, 'keydown', e => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target;
      const tag = t && t.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;

      const key = e.key;
      const seekEl = t && t.closest && t.closest('.sd-seek');
      if (seekEl && (key === 'ArrowLeft' || key === 'ArrowRight')) {
        e.preventDefault();
        if (songOfSeek(seekEl) === S.cur) nudge(key === 'ArrowLeft' ? -SEEK_STEP : SEEK_STEP);
        return;
      }

      if (key === ' ' || e.code === 'Space') {
        if (!dockVisible() || tag === 'BUTTON' || tag === 'A') return;
        e.preventDefault();
        togglePlay(S.cur);
      } else if (key === 'ArrowLeft' || key === 'ArrowRight') {
        if (S.view === 'stack' && stackEl.hidden === false && inViewport(stackEl)) {
          e.preventDefault();
          flyAway(key === 'ArrowLeft' ? 'left' : 'right');
        } else if (dockVisible() && S.cur >= 0) {
          nudge(key === 'ArrowLeft' ? -SEEK_STEP : SEEK_STEP);
        }
      } else if (key === 'Escape') {
        closePop();
      }
    });

    on(window, 'resize', () => {
      clearTimeout(timers.resize);
      timers.resize = setTimeout(() => {
        if (S.view !== 'stack' || !nodes.length) return;
        applySizes();
        nodes.forEach(n => { if (n.pos >= 0) placeCard(n, n.pos, true); });
      }, 120);
    });

    on(window, 'hashchange', flashTarget);
    on(document, 'visibilitychange', () => { if (document.hidden) saveLast(true); });
    on(window, 'pagehide', () => saveLast(true));

    /* ==========================================================
     *  销毁（pjax 跳转 / 重复初始化时调用）
     * ========================================================== */
    function destroy() {
      try { audio.pause(); audio.removeAttribute('src'); audio.load(); } catch (e) {}
      cleanups.forEach(fn => { try { fn(); } catch (e) {} });
      Object.keys(timers).forEach(k => clearTimeout(timers[k]));
      if (dock && dock.parentNode) dock.parentNode.removeChild(dock);
      if (toastEl.parentNode) toastEl.parentNode.removeChild(toastEl);
      document.documentElement.classList.remove('sd-dock-on');
      if (window.__sdDestroy === destroy) window.__sdDestroy = null;
    }
    window.__sdDestroy = destroy;
    on(document, 'pjax:send', destroy, { once: true });

    /* ==========================================================
     *  启动
     * ========================================================== */
    buildDock();
    bindMediaSession();
    cardEls.forEach(el => { if (el) decorate(el); });
    updateFavCount();
    syncModeUI();
    syncPopUI();
    setupResume();
    applyFilter();
    if (store.get(KEY.view, 'list') === 'stack') setView('stack');
    flashTarget();
  }
})();
