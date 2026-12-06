/* Break prototype: all screens, the timer and the fake iPhone home screen. */
(() => {
  'use strict';

  /* ------------------------------------------------------------------ settings */
  const Q = new URLSearchParams(location.search);
  const SPEED = Math.max(1, Number(Q.get('speed')) || 1); // ?speed=30 makes the timer run 30x faster (handy for demos)
  const FIXED_DATE = null;                                  // set to 'Fri, Nov 13th' to freeze the date shown on Home
  const STORE = 'break-proto-v2';
  const DESIGN_W = 402, DESIGN_H = 874, MIN_H = 790;

  const APPS = [
    { k: 'tiktok', label: 'Tiktok', name: 'TikTok' },
    { k: 'instagram', label: 'Instagram', name: 'Instagram' },
    { k: 'snapchat', label: 'SnapChat', name: 'Snapchat' },
    { k: 'pinterest', label: 'Pinterest', name: 'Pinterest' },
    { k: 'facebook', label: 'Facebook', name: 'Facebook' },
    { k: 'other', label: 'Other', name: '' },
  ];
  const REASONS = ['Bored', 'Stuck', 'Habit', 'Notification', 'Not sure'];

  /* ------------------------------------------------------------------ state */
  const $ = (s, e = document) => e.querySelector(s);
  const $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const pad = (n) => String(n).padStart(2, '0');

  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(STORE) || '{}'); } catch (e) { saved = {}; }

  const S = {
    screen: 'home',
    helpFrom: 'home',
    paused: new Set(saved.paused || []),
    custom: saved.custom || '',
    last: saved.last || { when: 'Yesterday', min: 25, tries: 2, apps: ['tiktok', 'instagram'], custom: '' },
    durKey: null,
    customDur: null,
    moreSel: new Set(),
    sheet: null,
    page: 0,
    phone: false,
    pausedApp: null,
    focus: null,
    pulled: null,
    summary: null,
    used: !!saved.used || Q.get('returning') === '1',
  };
  let brk = saved.brk || null; // {start,end,min,apps:[],custom,tries}

  function persist() {
    try {
      localStorage.setItem(STORE, JSON.stringify({
        paused: [...S.paused], custom: S.custom, last: S.last, used: S.used, brk,
      }));
    } catch (e) { /* private mode etc. */ }
  }

  /* ------------------------------------------------------------------ layout / scaling */
  const stage = $('#stage');
  let W = DESIGN_W, H = DESIGN_H, scale = 1;

  function layout() {
    const w = window.innerWidth, h = window.innerHeight;
    const device = w > 520;
    document.documentElement.classList.toggle('device', device);
    const root = document.documentElement.style;
    if (device) {
      W = DESIGN_W; H = DESIGN_H; scale = 1;
      root.setProperty('--sc', Math.min(1, (h - 56) / 902, (w - 30) / 430));
    } else {
      scale = Math.min(w / DESIGN_W, h / MIN_H);
      W = w / scale; H = h / scale;
      root.setProperty('--sc', 1);
    }
    root.setProperty('--s', scale);
    root.setProperty('--W', W + 'px');
    root.setProperty('--H', H + 'px');
    root.setProperty('--rp', Math.min(100, (H - 358) / 5) + 'px');
    if (S.phone) setPage(S.page, false);
  }
  const pxToDesign = () => stage.getBoundingClientRect().width / W;

  /* ------------------------------------------------------------------ helpers for views */
  const chev = '<svg viewBox="0 0 9 14" aria-hidden="true"><path d="M7.5 1.5L2 7l5.5 5.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const header = (label, action) =>
    `<button class="back" data-a="${action}">${chev}<span>${label}</span></button>` +
    `<button class="q" data-a="help" aria-label="Help">?</button>`;

  const appLabel = (k) => (k === 'other' && S.custom ? esc(S.custom) : APPS.find((a) => a.k === k).label);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function appChips(ctx) {
    const set = ctx === 'more' ? S.moreSel : S.paused;
    return APPS.map((a) => {
      const on = set.has(a.k) ? ' sel' : '';
      return `<button class="chip${on}" data-a="app" data-ctx="${ctx}" data-k="${a.k}">${appLabel(a.k)}</button>`;
    }).join('');
  }

  const fmt = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)); return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`; };
  const timeNow = () => fmt(brk ? remaining() : 0);

  function dateLabel() {
    if (FIXED_DATE) return FIXED_DATE;
    const d = new Date();
    const day = d.getDate();
    const suf = day % 100 >= 11 && day % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][day % 10 > 3 ? 0 : day % 10];
    const wd = d.toLocaleDateString('en-US', { weekday: 'short' });
    const mo = d.toLocaleDateString('en-US', { month: 'short' });
    return `${wd}, ${mo} ${day}${suf}`;
  }

  const plural = (n, one, many) => (n === 1 ? one : many);

  /* ------------------------------------------------------------------ views */
  const VIEW = {
    /* 0 / 0.1 Home */
    home() {
      const first = !S.used && !brk;
      const stats = first
        ? `<div class="t" style="left:45px;top:190px;font-size:30.5px;line-height:38px;font-weight:800">Get started!</div>` +
          `<div class="t" style="left:45px;top:235px;font-size:15px;line-height:18px;font-weight:600;color:var(--gray)">Click “Break”</div>` +
          `<div class="bars empty"><i></i><i></i><i></i><i></i><i></i><i></i></div>`
        : `<div class="t" style="left:45px;top:190px;font-size:30.5px;line-height:38px;font-weight:800">3h 13 min</div>` +
          `<div class="t" style="left:45px;top:235px;font-size:15px;line-height:18px;font-weight:600;color:var(--gray)">Social Media Apps: 1h 48 min</div>` +
          `<div class="bars"><i style="height:28px"></i><i class="d" style="height:54px"></i><i class="d" style="height:71px"></i><i style="height:37px"></i><i style="height:17px"></i><i class="d" style="height:54px"></i></div>`;
      const top = `<div class="t" style="left:26px;top:59px;font-size:15px;line-height:18px;font-weight:500;color:var(--link)">${dateLabel()}</div>` +
        `<button class="q" data-a="help" aria-label="Help">?</button><h1 class="h1">Today</h1>` +
        `<div class="card" style="top:148px;height:219px"></div>` +
        `<div class="t" style="left:45px;top:164px;font-size:15px;line-height:18px;font-weight:500;color:var(--gray)">Screentime</div>` + stats;
      if (brk) {
        return top +
          `<div class="blue-card" style="top:386px;height:224px">` +
          `<div class="t" style="left:19px;top:18px;font-size:20px;line-height:24px;font-weight:700">Break in Progress</div>` +
          `<div class="t" style="left:19px;top:48px;font-size:15px;line-height:18px;font-weight:500">Head back to Break screen</div>` +
          `<div class="t" style="left:0;right:0;text-align:center;top:84px;font-size:40px;line-height:48px;font-weight:800"><span data-t="min">${timeNow()} min</span></div>` +
          `<button class="btn-white" data-a="back-break" style="top:147px">Back to Break</button></div>`;
      }
      const L = S.last;
      const blue = `<div class="blue-card" style="top:386px;height:153px">` +
        `<div class="t" style="left:19px;top:19px;font-size:20px;line-height:24px;font-weight:700">Ready to Study?</div>` +
        `<div class="t" style="left:19px;top:48px;font-size:15px;line-height:18px;font-weight:500">Pause the apps that distract you.</div>` +
        `<button class="btn-white" data-a="to-start" style="top:84px">Break</button></div>`;
      if (first) return top + blue + `<button class="edit" data-a="edit-apps" style="top:558px">Edit Paused Apps</button>`;
      return top + blue +
        `<div class="card" style="top:558px;height:128px"></div>` +
        `<div class="t" style="left:44px;top:571px;font-size:15px;line-height:18px;font-weight:600;color:var(--gray);white-space:normal;width:300px">Note: Last break was ${L.when}, ${L.min}<br>min, ${L.tries} ${plural(L.tries, 'try', 'tries')} on paused apps</div>` +
        `<button class="tap-repeat" data-a="repeat" style="top:623px;left:53px">Tap to Repeat</button>` +
        `<button class="edit" data-a="edit-apps">Edit Paused Apps</button>`;
    },

    /* 1 Pick essential apps */
    pick() {
      const rows = APPS.map((a, i) => {
        const on = S.paused.has(a.k);
        return `<div class="trow" style="top:${261 + i * 62}px" data-a="tog" data-k="${a.k}">` +
          `<span class="tl">${appLabel(a.k)}</span>` +
          `<span class="tg${on ? ' on' : ''}"><i>${on ? 'Paused' : 'Open'}</i></span></div>`;
      }).join('');
      return header('Home', 'home') +
        `<h1 class="h1">What do you want<br>to Pause during<br>Break?</h1>` +
        `<p class="sub small" style="top:209px;font-weight:500">These apps will be paused during your Break.<br>Consider: What tends to distract you?</p>` +
        rows +
        `<p class="sub small" style="top:640px">Not on the list? Add it in “Other”</p>` +
        `<button class="cta btn-soft" data-a="to-start" style="bottom:95px">Start a Break</button>` +
        `<button class="cta" data-a="home">Done</button>`;
    },

    /* 2 / 2.1 Start a break */
    start() {
      const d = (k, t) => `<button class="chip${S.durKey === k ? ' sel' : ''}" data-a="dur" data-v="${k}">${t}</button>`;
      const ct = S.customDur ? `${S.customDur} min` : 'Custom';
      return header('Home', 'home') +
        `<h1 class="h1">Start a Break</h1>` +
        `<p class="sub" style="top:144px">How long? Pick a length to continue.</p>` +
        `<div class="durs" style="top:171px">${d('25', '25 min')}${d('30', '30 min')}${d('60', '60 min')}${d('custom', ct)}</div>` +
        `<p class="sub" style="top:236px">These will be paused, tap to edit:</p>` +
        `<div class="grid2" style="top:261px">${appChips('start')}</div>` +
        `<p class="sub small" style="top:455px">Not on the list? Add it in “Other”</p>` +
        `<button class="cta" data-a="continue" ${S.durKey ? '' : 'disabled'}>Continue</button>`;
    },

    /* 3 Break in progress */
    break() {
      return header('Home', 'home') +
        `<div class="t" style="left:0;right:0;text-align:center;top:166px;font-size:15px;line-height:18px;font-weight:600;color:#fff">Break in Progress</div>` +
        `<div class="ring"><svg width="340" height="340" viewBox="0 0 340 340">` +
        `<circle cx="170" cy="170" r="160.5" fill="#1A4056" stroke="#2B7599" stroke-width="9"/>` +
        `<path id="pie" d="" fill="#152F41"/></svg></div>` +
        `<div class="t" style="left:0;right:0;text-align:center;top:329px;font-size:40px;line-height:48px;font-weight:800;color:#fff" data-t="mmss">${timeNow()}</div>` +
        `<div class="t" style="left:0;right:0;text-align:center;top:393px;font-size:15px;line-height:18px;font-weight:600;color:#91A5B2">Left of ${brk ? brk.min : 25} min</div>` +
        `<button class="proto-btn" data-a="go-phone">Prototype link: you’ve entered your home screen</button>` +
        `<button class="cta up" data-a="pause-more">Pause More Apps</button>` +
        `<button class="endlink up" data-a="end-early">End Break Early</button>` +
        `<button class="endlink emer" data-a="end-confirm">Emergency Exit</button>`;
    },

    /* 4 Paused app moment */
    paused() {
      const n = S.pausedApp ? S.pausedApp.name : 'Instagram';
      const r = (t, w) => `<button class="chip pill-chip${w ? ' ' + w : ''}${S.pulled === t ? ' sel' : ''}" data-a="reason" data-v="${t}">${t}</button>`;
      return `<h1 class="h1" style="top:52px">${esc(n)} is Paused</h1>` +
        `<div class="sub small" style="top:96px;font-weight:600"><span data-t="left">${timeNow()} min left in your Break</span></div>` +
        `<div class="breath"><i class="o"></i><i class="m"></i><i class="c"></i></div>` +
        `<div class="t" style="left:0;right:0;text-align:center;top:399px;font-size:15px;line-height:18px;font-weight:600;color:#fff">Breathe in...Breathe out</div>` +
        `<div class="sub small" style="top:467px">What pulled you here?</div>` +
        `<div class="rows3" style="top:499px">${r('Bored')}${r('Stuck')}${r('Habit')}</div>` +
        `<div class="rows2" style="top:556px">${r('Notification','w140')}${r('Not sure')}</div>` +
        `<button class="cta btn-light" data-a="study">Back to studying</button>` +
        `<button class="endlink small" data-a="end-early">End Break</button>`;
    },

    /* 5 / 5.1 Break complete */
    done() {
      const s = S.summary || { min: 25, tries: 1, longest: 22 };
      if (s.early) return doneEarlyView(s);
      const f = (t) => `<button class="chip${S.focus === t ? ' sel' : ''}" data-a="focus" data-v="${t}">${t}</button>`;
      const p = (t, w) => `<button class="chip pill-chip${w ? ' ' + w : ''}${S.pulled === t ? ' sel' : ''}" data-a="pulled" data-v="${t}">${t}</button>`;
      return `<button class="back" data-a="home">${chev}<span>${S.focus ? 'Home' : 'Back'}</span></button>` +
        `<h1 class="h1">Break Complete!</h1>` +
        `<p class="sub" style="top:135px;white-space:normal;width:330px;line-height:18.5px">Congrats! You’ve done ${s.min} ${plural(s.min, 'minute', 'minutes')} of hard work</p>` +
        `<div class="stat" style="left:26px"><b>${s.min}</b><span>min focused</span></div>` +
        `<div class="stat" style="left:141px"><b>${s.tries}</b><span>${plural(s.tries, 'try to use<br>paused app', 'tries to use<br>paused apps')}</span></div>` +
        `<div class="stat" style="left:257px"><b>${s.longest}</b><span>min longest<br>stretch!</span></div>` +
        `<p class="sub" style="top:311px">How was your focus?</p>` +
        `<div class="durs focus" style="top:332px;width:350px">${f('Poor')}${f('Good')}${f('Great')}${f('Amazing')}</div>` +
        `<p class="sub" style="top:397px">What pulled you away?</p>` +
        `<div class="rows3 light" style="top:437px">${p('Bored')}${p('Stuck')}${p('Habit')}</div>` +
        `<div class="rows2 light" style="top:494px">${p('Notification','w140')}${p('Not sure')}</div>` +
        `<button class="cta" data-a="home">Done</button>`;
    },

    /* 7 Help */
    help() {
      return `<button class="back" data-a="help-back">${chev}<span>Back</span></button>` +
        `<h1 class="h1">What is a Break?</h1>` +
        `<p class="hp" style="top:150px">A Break pauses the apps you pick for a set<br>time, so you can study without getting pulled<br>away.</p>` +
        `<div class="hd" style="top:224px">Paused</div>` +
        `<p class="hp" style="top:253px">TikTok, Instagram and anything else you pick.<br>You can still try to open one, but you will get a<br>short pause first.</p>` +
        `<div class="hd" style="top:327px">Stays Open</div>` +
        `<p class="hp" style="top:354px">Everything else, like Phone, Messages and<br>Canvas.</p>` +
        `<div class="hd" style="top:407px">Emergencies</div>` +
        `<p class="hp" style="top:437px">Calls and emergency contacts always work.</p>` +
        `<div class="hd" style="top:480px">Need to stop?</div>` +
        `<p class="hp" style="top:507px">Tap End Break Early any time.</p>` +
        `<button class="cta" data-a="help-back">Got it</button>`;
    },
  };
  function doneEarlyView(s) {
    const f = (t) => `<button class="chip${S.focus === t ? ' sel' : ''}" data-a="focus" data-v="${t}">${t}</button>`;
    const p = (t, w) => `<button class="chip pill-chip${w ? ' ' + w : ''}${S.pulled === t ? ' sel' : ''}" data-a="pulled" data-v="${t}">${t}</button>`;
    const fo = s.focused < 1 ? '<1' : s.focused;
    return `<button class="back" data-a="home">${chev}<span>${S.focus ? 'Home' : 'Back'}</span></button>` +
      `<h1 class="h1">Break Ended Early</h1>` +
      `<p class="sub" style="top:135px;white-space:normal;width:330px;line-height:18.5px">You’ve ended your Break ahead of time. ${s.left} ${plural(s.left, 'minute', 'minutes')} left.</p>` +
      `<div class="stat" style="left:26px"><b>${fo}</b><span>min focused</span></div>` +
      `<div class="stat" style="left:141px"><b>${s.tries}</b><span>${plural(s.tries, 'try to use<br>paused app', 'tries to use<br>paused apps')}</span></div>` +
      `<div class="stat" style="left:257px"><b>${s.longest}</b><span>min longest<br>stretch!</span></div>` +
      `<p class="sub" style="top:311px">How was your focus?</p>` +
      `<div class="durs focus" style="top:332px;width:350px">${f('Poor')}${f('Good')}${f('Great')}${f('Amazing')}</div>` +
      `<p class="sub" style="top:397px">What pulled you away?</p>` +
      `<div class="rows3 light" style="top:437px">${p('Bored')}${p('Stuck')}${p('Habit')}</div>` +
      `<div class="rows2 light" style="top:494px">${p('Notification', 'w140')}${p('Not sure')}</div>` +
      `<button class="cta" data-a="home">Done</button>`;
  }
  const DARK = new Set(['break', 'paused']);

  /* ------------------------------------------------------------------ sheets */
  function sheetHTML(kind) {
    if (kind === 'more') {
      return `<div class="sheet" style="height:532px"><div class="grab" style="top:25px"></div>` +
        `<h2 style="top:57px">Pause Another App</h2>` +
        `<p class="sub" style="top:107px;left:30px;font-weight:500">It stays paused until this Break ends.</p>` +
        `<div class="grid2" style="top:152px">${appChips('more')}</div>` +
        `<button class="s-primary" data-a="sheet-pause" style="top:377px">Pause</button>` +
        `<button class="s-secondary" data-a="sheet-close" style="top:434px">Cancel</button></div>`;
    }
    return `<div class="sheet" style="height:279px"><div class="grab" style="top:14px"></div>` +
      `<h2 style="top:40px">Ending Early?</h2>` +
      `<p class="sub" style="top:89px;left:26px;font-weight:500"><span data-t="early">You have ${timeNow()} min left. Just a little longer!</span></p>` +
      `<button class="s-primary fill" data-a="sheet-close" style="top:124px">Back to Break</button>` +
      `<button class="s-secondary" data-a="end-confirm" style="top:181px">End Break</button>` +
      `<button class="s-link" data-a="end-confirm" style="top:232px">Emergency Exit</button></div>`;
  }
  function openSheet(kind) {
    S.sheet = kind;
    if (kind === 'more') { S.moreSel = new Set(brk ? brk.apps : []); }
    const el = $('#sheet');
    el.innerHTML = `<div class="dim" data-a="sheet-close"></div>${sheetHTML(kind)}`;
    void el.offsetWidth;
    el.classList.add('on');
    syncChrome();
  }
  function closeSheet(instant) {
    const el = $('#sheet');
    S.sheet = null;
    el.classList.remove('on');
    if (instant) el.innerHTML = '';
    else setTimeout(() => { if (!S.sheet) el.innerHTML = ''; }, 280);
    syncChrome();
  }

  /* ------------------------------------------------------------------ show a screen */
  function show(name, opts = {}) {
    if (S.sheet) closeSheet(true);
    S.screen = name;
    const el = $('#screen');
    el.className = `screen ${DARK.has(name) ? 'dark' : 'light'}${opts.noAnim ? '' : ' enter'}`;
    el.innerHTML = `<div class="col">${VIEW[name]()}<button class="exit" data-a="exit-app"><svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 3l6 6M9 3l-6 6"/></svg>Exit app</button></div>`;
    syncChrome();
    updateTimers();
  }

  function syncChrome() {
    const dark = DARK.has(S.screen) && !S.phone;
    const canSwipe = !!brk && !S.phone;
    const ind = $('#indicator');
    ind.classList.toggle('show', canSwipe);
    ind.classList.toggle('light', dark && !S.sheet);
    const tc = document.querySelector('meta[name=theme-color]');
    if (tc) tc.setAttribute('content', S.phone ? '#E8E8E8' : (dark ? '#152F41' : '#F2F8FE'));
    document.body.style.background = S.phone ? '#0289E3' : '';
  }

  /* ------------------------------------------------------------------ break timer */
  const virtualNow = () => (brk ? brk.start + (Date.now() - brk.start) * SPEED : Date.now());
  const remaining = () => Math.max(0, brk.end - virtualNow());

  function startBreak(min, apps, custom) {
    const now = Date.now();
    brk = { start: now, end: now + min * 60000, min, apps: [...apps], custom: custom || '', tries: 0, marks: [] };
    S.focus = null; S.pulled = null; S.pausedApp = null;
    persist();
    show('break');
    toast('Try it: swipe up from the bottom to go to your home screen', 4200, true);
  }

  function longestStretch(endAt) {
    const pts = [brk.start, ...(brk.marks || []), endAt].sort((a, b) => a - b);
    let best = 0;
    for (let i = 1; i < pts.length; i++) best = Math.max(best, pts[i] - pts[i - 1]);
    return Math.floor(best / 60000);
  }

  function finishBreak(early) {
    if (!brk) return;
    const min = brk.min, tries = brk.tries;
    if (early) {
      const nowV = Math.min(brk.end, virtualNow());
      const doneMs = Math.min(brk.min * 60000, nowV - brk.start);
      const leftMs = Math.max(0, brk.end - virtualNow());
      S.summary = { early: true, min, tries, focused: Math.floor(doneMs / 60000), left: Math.ceil(leftMs / 60000), longest: longestStretch(nowV) };
    } else {
      S.summary = { min, tries, longest: Math.max(1, longestStretch(brk.end)) };
    }
    S.last = { when: 'Today', min, tries, apps: brk.apps.slice(), custom: brk.custom };
    S.used = true;
    brk = null; S.focus = null; S.pulled = null;
    persist();
    closeHomeScreen(true);
    show('done');
  }

  function piePath(frac) {
    const r = 156, c = 170;
    if (frac <= 0) return '';
    if (frac >= 1) return `M${c - r} ${c}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
    const th = frac * Math.PI * 2;
    const x = c - r * Math.sin(th), y = c - r * Math.cos(th);
    return `M${c} ${c}L${c} ${c - r}A${r} ${r} 0 ${th > Math.PI ? 1 : 0} 0 ${x.toFixed(2)} ${y.toFixed(2)}Z`;
  }

  function updateTimers() {
    if (!brk) return;
    const ms = remaining();
    const t = fmt(ms);
    $$('[data-t]').forEach((n) => {
      const k = n.dataset.t;
      n.textContent =
        k === 'mmss' ? t :
        k === 'min' ? `${t} min` :
        k === 'left' ? `${t} min left in your Break` :
        k === 'early' ? `You have ${t} min left. Just a little longer!` :
        k === 'pill' ? `${t} min Left` : n.textContent;
    });
    const pie = $('#pie');
    if (pie) pie.setAttribute('d', piePath(1 - ms / (brk.min * 60000)));
  }
  setInterval(() => {
    if (!brk) return;
    if (remaining() <= 0) { finishBreak(); return; }
    updateTimers();
  }, 250);

  /* ------------------------------------------------------------------ toast */
  let toastT;
  function toast(msg, ms = 2600, once) {
    if (once) { if (toast.shown) return; toast.shown = true; }
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(() => el.classList.remove('on'), ms);
  }

  /* ------------------------------------------------------------------ inline editing for "Other" and "Custom" */
  function editChip(btn, o) {
    if (btn.querySelector('input')) return;
    const old = btn.innerHTML;
    btn.innerHTML = `<input type="${o.type || 'text'}" maxlength="${o.max}" placeholder="${o.placeholder}" inputmode="${o.mode || 'text'}" autocomplete="off" autocorrect="off" autocapitalize="${o.cap || 'off'}" spellcheck="false" enterkeyhint="done">`;
    const inp = btn.firstChild;
    inp.value = o.value || '';
    inp.focus();
    let done = false;
    const fin = (keep) => {
      if (done) return; done = true;
      const v = inp.value.trim();
      btn.innerHTML = old;
      o.commit(keep ? v : null, btn);
    };
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); fin(true); }
      else if (e.key === 'Escape') fin(false);
    });
    inp.addEventListener('blur', () => fin(true));
  }

  /* ------------------------------------------------------------------ actions */
  const ACTION = {
    home() { show('home'); },
    help() { if (S.screen !== 'help') S.helpFrom = S.screen; if (S.sheet) closeSheet(true); show('help'); },
    'help-back'() { show(S.helpFrom || 'home'); },
    'to-start'() { S.durKey = null; show('start'); },
    'edit-apps'() { show('pick'); },
    repeat() {
      const L = S.last;
      startBreak(L.min, L.apps && L.apps.length ? L.apps : [...S.paused], L.custom || S.custom);
    },
    app(btn) {
      const k = btn.dataset.k, ctx = btn.dataset.ctx;
      const set = ctx === 'more' ? S.moreSel : S.paused;
      if (ctx === 'more' && brk && brk.apps.includes(k) && k !== 'other') return; // already paused for this Break
      if (k === 'other') {
        editChip(btn, {
          placeholder: 'App name', value: S.custom, max: 24, cap: 'words',
          commit(v, b) {
            if (v === null) return;
            S.custom = v;
            if (v) set.add('other'); else set.delete('other');
            b.textContent = v || 'Other';
            b.classList.toggle('sel', !!v);
            if (ctx !== 'more') persist();
          },
        });
        return;
      }
      if (set.has(k)) set.delete(k); else set.add(k);
      btn.classList.toggle('sel', set.has(k));
      if (ctx !== 'more') persist();
    },
    tog(row) {
      const k = row.dataset.k;
      const tg = $('.tg', row), lbl = $('.tl', row);
      const apply = () => {
        const on = S.paused.has(k);
        tg.classList.toggle('on', on);
        $('i', tg).textContent = on ? 'Paused' : 'Open';
        persist();
      };
      if (k === 'other' && !S.custom) {
        editChip(lbl, {
          placeholder: 'App name', value: '', max: 24, cap: 'words',
          commit(v, b) {
            b.textContent = 'Other';
            if (v) { S.custom = v; S.paused.add('other'); b.textContent = v; }
            apply();
          },
        });
        return;
      }
      if (S.paused.has(k)) S.paused.delete(k); else S.paused.add(k);
      apply();
    },
    dur(btn) {
      const v = btn.dataset.v;
      const apply = () => {
        $$('.durs .chip').forEach((c) => c.classList.toggle('sel', c.dataset.v === S.durKey));
        const go = $('.cta[data-a=continue]'); if (go) go.disabled = !S.durKey;
      };
      if (v === 'custom') {
        editChip(btn, {
          type: 'text', mode: 'numeric', placeholder: 'min', max: 3, value: S.customDur ? String(S.customDur) : '',
          commit(val, b) {
            const n = parseInt(val, 10);
            if (val !== null && n >= 1 && n <= 600) { S.customDur = n; S.durKey = 'custom'; }
            b.textContent = S.customDur ? `${S.customDur} min` : 'Custom';
            apply();
          },
        });
        return;
      }
      S.durKey = v; apply();
    },
    continue() {
      if (!S.durKey) return;
      const min = S.durKey === 'custom' ? S.customDur : Number(S.durKey);
      startBreak(min, [...S.paused], S.custom);
    },
    'back-break'() { show('break'); },
    'pause-more'() { openSheet('more'); },
    'sheet-close'() { closeSheet(); },
    'sheet-pause'() {
      if (brk) {
        S.moreSel.forEach((k) => { if (!brk.apps.includes(k)) brk.apps.push(k); });
        brk.custom = S.custom;
        persist();
      }
      closeSheet();
    },
    'end-early'() { openSheet('end'); },
    'end-confirm'() { finishBreak(true); },
    'go-phone'() { openHomeScreen(); },
    'exit-app'() { openHomeScreen(); },
    study() { show('break'); },
    reason(btn) {
      S.pulled = S.pulled === btn.dataset.v ? null : btn.dataset.v;
      $$('[data-a=reason]').forEach((c) => c.classList.toggle('sel', c.dataset.v === S.pulled));
    },
    focus(btn) {
      S.focus = btn.dataset.v;
      $$('[data-a=focus]').forEach((c) => c.classList.toggle('sel', c.dataset.v === S.focus));
      const b = $('.back span'); if (b) b.textContent = 'Home';
    },
    why(btn) {
      S.why = btn.dataset.v;
      $$('[data-a=why]').forEach((c) => c.classList.toggle('sel', c.dataset.v === S.why));
      const b = $('.back span'); if (b) b.textContent = 'Home';
    },
    pulled(btn) {
      S.pulled = S.pulled === btn.dataset.v ? null : btn.dataset.v;
      $$('[data-a=pulled]').forEach((c) => c.classList.toggle('sel', c.dataset.v === S.pulled));
    },
  };

  let swallow = false;
  window.addEventListener('click', (e) => {
    if (swallow) { e.stopPropagation(); e.preventDefault(); swallow = false; }
  }, true);

  stage.addEventListener('click', (e) => {
    if (e.target.closest('input')) return;
    const t = e.target.closest('[data-a]');
    if (!t || !stage.contains(t)) return;
    const fn = ACTION[t.dataset.a];
    if (fn) fn(t);
  });

  /* ------------------------------------------------------------------ fake iPhone home screen */
  const I = window.ICONS;
  const app = (id, label, extra = {}) => ({ id, label, ...extra });
  const PAGES = [
    [ // page 1: same layout as the Figma "Left the App" frame
      { widget: true },
      app('photos', 'Photos'), app('camera', 'Camera'), app('phone', 'Phone'), app('onepassword', '1Password'),
      app('calendar', 'Calendar'), app('maps', 'Maps'), app('notion', 'Notion'), app('tot', 'Tot'),
      app('music', 'Music'), app('overcast', 'Overcast'), app('audible', 'Audible'), app('bear', 'Bear'),
      app('tiktok', 'TikTok', { social: true, key: 'tiktok' }), app('snapchat', 'Snapchat', { social: true, key: 'snapchat' }),
      app('pinterest', 'Pinterest', { social: true, key: 'pinterest' }), app('facebook', 'Facebook', { social: true, key: 'facebook' }),
      app('mail', 'Mail'), app('espn', 'ESPN'), app('reeder', 'Reeder'), app('instagram', 'Instagram', { social: true, key: 'instagram' }),
    ],
    [ // page 2: more social apps + everyday apps
      app('youtube', 'YouTube', { social: true }), app('x', 'X', { social: true }),
      app('reddit', 'Reddit', { social: true }), app('discord', 'Discord', { social: true }),
      app('whatsapp', 'WhatsApp', { social: true }), app('nytimes', 'NYTimes'), app('news', 'News'), app('economist', 'Economist'),
      app('matter', 'Matter'), app('weather', 'Weather'), app('clock', 'Clock'), app('notes', 'Notes'),
      app('reminders', 'Reminders'), app('settings', 'Settings'), app('files', 'Files'), app('wallet', 'Wallet'),
      app('appstore', 'App Store'), app('podcasts', 'Podcasts'), app('health', 'Health'), app('stocks', 'Stocks'),
      app('translate', 'Translate'), app('books', 'Books'), app('tips', 'Tips'),
    ],
  ];
  const dockApps = () => [app('messages', 'Messages'), app('break', 'Break'), app('threads', 'Threads', { social: true }), app('safari', 'Safari')];
  I.break = `<svg viewBox="0 0 60 60" width="60" height="60" aria-hidden="true"><rect width="60" height="60" fill="#2B7599"/><circle cx="30" cy="30" r="19" fill="#1A4056" stroke="#F2F8FE" stroke-width="3"/><path d="M30 30L30 12A18 18 0 0 0 19.400 15.400z" fill="#152F41"/><circle cx="30" cy="30" r="3.500" fill="#F2F8FE"/></svg>`;
  const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');

  function isLocked(it) {
    if (!brk || !it.social) return false;
    if (it.key && brk.apps.includes(it.key)) return true;
    return brk.apps.includes('other') && brk.custom && norm(brk.custom) === norm(it.label);
  }

  function appHTML(it, noLabel) {
    if (it.widget) {
      return `<div class="widget"><div class="w">${I.__perplexity}<span>Ask Perplexity</span></div><span class="lbl">Perplexity</span></div>`;
    }
    const lk = isLocked(it);
    return `<button class="app${lk ? ' locked' : ''}" data-id="${it.id}" data-lock="${lk ? 1 : 0}">` +
      `<span class="ico">${I[it.id]}<span class="lk">${I.__lock}</span></span>` +
      `<span class="lbl">${esc(it.label)}</span></button>`;
  }

  function homeHTML() {
    const pages = PAGES.map((p) => `<div class="pg"><div class="inner"><div class="grid">${p.map((it) => appHTML(it)).join('')}</div></div></div>`).join('');
    const dots = PAGES.map((_, i) => `<i class="${i === S.page ? 'on' : ''}"></i>`).join('');
    const mag = '<svg width="11" height="11" viewBox="0 0 11 11"><circle cx="4.5" cy="4.5" r="3.4" fill="none" stroke="#fff" stroke-width="1.5"/><path d="M7.2 7.2L10 10" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg>';
    const stopwatch = '<svg viewBox="0 0 19 21" fill="none" stroke="#5B9FDB" stroke-width="1.7" stroke-linecap="round"><circle cx="9.5" cy="12" r="7"/><path d="M7 1.5h5M9.5 1.5v3M9.5 12V8.500M15.500 6l1.200-1.200"/></svg>';
    return `<div class="status"><span>9:41</span><span class="r">` +
      `<svg width="18" height="12" viewBox="0 0 18 12" fill="#1b1b1d"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.500" width="3" height="6.500" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg>` +
      `<svg width="17" height="12" viewBox="0 0 17 12" fill="none" stroke="#1b1b1d" stroke-width="2" stroke-linecap="round"><path d="M1.500 4.200a10 10 0 0 1 14 0M4 7a6.500 6.500 0 0 1 9 0"/><circle cx="8.500" cy="10" r="1" fill="#1b1b1d"/></svg>` +
      `<span class="bat">69</span></span></div>` +
      `<div class="pager" id="pager">${pages}</div>` +
      `<div class="dots">${dots}</div>` +
      `<button class="search" data-x="search">${mag}<span>Search</span></button>` +
      `<div class="dock"><div class="grid">${dockApps().map((it) => appHTML(it)).join('')}</div></div>` +
      (brk ? `<button class="tpill" data-x="pill">${stopwatch}<span data-t="pill">${timeNow()} min Left</span></button>` : '');
  }

  function openHomeScreen() {
    if (S.sheet) closeSheet(true);
    S.phone = true;
    S.page = 0;
    const el = $('#home');
    el.innerHTML = homeHTML();
    el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
    $('#island').style.visibility = 'hidden';
    setPage(S.page, false);
    syncChrome();
    updateTimers();
  }
  function closeHomeScreen(silent) {
    if (!S.phone) return;
    S.phone = false;
    const el = $('#home');
    el.classList.remove('on');
    el.innerHTML = '';
    $('#island').style.visibility = '';
    syncChrome();
  }
  function setPage(i, animate = true) {
    S.page = Math.max(0, Math.min(PAGES.length - 1, i));
    const pager = $('#pager');
    if (!pager) return;
    pager.classList.toggle('drag', !animate);
    pager.style.transform = `translateX(${-S.page * W}px)`;
    $$('#home .dots i').forEach((d, n) => d.classList.toggle('on', n === S.page));
    if (!animate) { void pager.offsetWidth; pager.classList.remove('drag'); }
  }

  function openPausedApp(it) {
    if (!brk) return;
    brk.tries += 1;
    (brk.marks = brk.marks || []).push(Math.min(virtualNow(), brk.end));
    persist();
    S.pausedApp = { name: it.label };
    S.pulled = null;
    closeHomeScreen();
    show('paused');
  }

  /* taps on the home screen */
  $('#home').addEventListener('click', (e) => {
    const pill = e.target.closest('[data-x=pill]');
    if (pill) { closeHomeScreen(); show('break'); return; }
    if (e.target.closest('[data-x=search]')) return;
    const a = e.target.closest('.app');
    if (!a) return;
    if (a.dataset.id === 'break') { closeHomeScreen(); show(brk ? 'break' : 'home'); return; }
    if (a.dataset.lock === '1') {
      const all = PAGES.flat().concat(dockApps());
      const it = all.find((x) => x.id === a.dataset.id);
      if (it) openPausedApp(it);
    } else {
      toast('Demo: tap one of the locked apps to see what happens', 2400);
    }
  });

  /* swiping between home screen pages (touch or mouse) */
  let drag = null;
  $('#home').addEventListener('pointerdown', (e) => {
    if (!S.phone || e.target.closest('[data-x=pill]')) return;
    drag = { x: e.clientX, t: performance.now(), dx: 0, moved: false };
  });
  window.addEventListener('pointermove', (e) => {
    if (!drag) return;
    drag.dx = (e.clientX - drag.x) / pxToDesign();
    if (Math.abs(drag.dx) > 8) drag.moved = true;
    if (drag.moved) {
      const pager = $('#pager'); if (!pager) return;
      pager.classList.add('drag');
      let off = -S.page * W + drag.dx;
      const min = -(PAGES.length - 1) * W;
      if (off > 0) off *= 0.35; else if (off < min) off = min + (off - min) * 0.35;
      pager.style.transform = `translateX(${off}px)`;
    }
  });
  const endDrag = () => {
    if (!drag) return;
    const d = drag; drag = null;
    const pager = $('#pager'); if (pager) pager.classList.remove('drag');
    if (!d.moved) return;
    swallow = true; setTimeout(() => { swallow = false; }, 60);
    const v = d.dx / Math.max(1, performance.now() - d.t);
    let n = S.page;
    if (d.dx < -W * 0.18 || v < -0.45) n += 1; else if (d.dx > W * 0.18 || v > 0.45) n -= 1;
    setPage(n);
  };
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
  let wheelLock = false;
  $('#home').addEventListener('wheel', (e) => {
    if (wheelLock || Math.abs(e.deltaX) < 20 || Math.abs(e.deltaX) < Math.abs(e.deltaY)) return;
    wheelLock = true; setTimeout(() => { wheelLock = false; }, 450);
    setPage(S.page + (e.deltaX > 0 ? 1 : -1));
  }, { passive: true });
  window.addEventListener('keydown', (e) => {
    if (e.target.closest && e.target.closest('input')) return;
    if (S.phone && e.key === 'ArrowRight') setPage(S.page + 1);
    else if (S.phone && e.key === 'ArrowLeft') setPage(S.page - 1);
    else if (!S.phone && brk && e.key === 'ArrowUp') openHomeScreen();
  });

  /* swipe up from the bottom edge = go to the home screen (only while a Break is running) */
  let sw = null;
  window.addEventListener('pointerdown', (e) => {
    sw = null;
    if (!brk || S.phone) return;
    const r = stage.getBoundingClientRect();
    const f = r.height / H;
    if (e.clientX < r.left || e.clientX > r.right || e.clientY > r.bottom || e.clientY < r.bottom - 150 * f) return;
    sw = { x: e.clientX, y: e.clientY, f };
  });
  window.addEventListener('pointermove', (e) => {
    if (!sw) return;
    const dy = sw.y - e.clientY, dx = Math.abs(e.clientX - sw.x);
    if (dy > 60 * sw.f && dx < dy) {
      sw = null; swallow = true; setTimeout(() => { swallow = false; }, 400);
      openHomeScreen();
    }
  });
  const endSw = () => { sw = null; };
  window.addEventListener('pointerup', endSw);
  window.addEventListener('pointercancel', endSw);
  $('#indicator').addEventListener('click', () => openHomeScreen());

  /* ------------------------------------------------------------------ boot */
  window.addEventListener('resize', layout);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', layout);
  document.addEventListener('contextmenu', (e) => e.preventDefault());
  window.addEventListener('pointerdown', () => $('#toast').classList.remove('on'), true);
  document.addEventListener('gesturestart', (e) => e.preventDefault());

  layout();
  $('#hint').textContent = 'Swipe up (or press ↑) from the bottom while a Break is running to go to the home screen.';

  if (brk) {
    if (remaining() <= 0) { finishBreak(); }
    else show('break', { noAnim: true });
  } else {
    show('home', { noAnim: true });
  }
  window.__break = { S, show, startBreak, openHomeScreen, get brk() { return brk; } }; // handy for testing
})();
