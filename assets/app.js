/* ==========================================================================
   CommUnity Georgetown — shared behaviour
   Injects the repeated page shell (crisis bar, header, footer) so every page
   stays identical, then wires accessibility modes, the saved plan, the
   resource detail dialog and small motion details.
   ========================================================================== */
(function () {
  'use strict';
  const CU = window.CU = window.CU || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  CU.$ = $; CU.$$ = $$;

  /* ---------- Safe storage (private windows can throw) ---------- */
  CU.store = {
    get(k, fb) { try { const v = localStorage.getItem('cu:' + k); return v === null ? fb : JSON.parse(v); } catch (e) { return fb; } },
    set(k, v) { try { localStorage.setItem('cu:' + k, JSON.stringify(v)); } catch (e) { /* ignore */ } }
  };

  /* ---------- Escaping ---------- */
  CU.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /* Keeps a phone number on one line, so nobody misreads half of it */
  CU.escNum = s => CU.esc(s).replace(/(\(\d{3}\) |1-\d{3}-)\d{3}-\d{4}/g, '<span style="white-space:nowrap">$&</span>');
  CU.icon = (id, cls = 'ico-sm') => `<svg class="${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;

  /* ---------- Icon sprite ---------- */
  const SPRITE = `
<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
<symbol id="i-bowl" viewBox="0 0 24 24"><path d="M3 11h18a9 9 0 0 1-9 9 9 9 0 0 1-9-9Z"/><path d="M8 7c0-1.5 1-2 1-3M12 6c0-1.5 1-2 1-3M16 7c0-1.5 1-2 1-3"/></symbol>
<symbol id="i-pulse" viewBox="0 0 24 24"><path d="M3 12h3.5l2-5 3 10 2.5-5H21"/></symbol>
<symbol id="i-hospital" viewBox="0 0 24 24"><path d="M4 21V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v15"/><path d="M2 21h20M12 8v6M9 11h6"/></symbol>
<symbol id="i-book" viewBox="0 0 24 24"><path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v16H6.5A2.5 2.5 0 0 0 4 20.5Z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v4H6.5A2.5 2.5 0 0 1 4 19.5Z"/></symbol>
<symbol id="i-cart" viewBox="0 0 24 24"><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h2.2l2.4 11.4a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.5L21 7H5"/></symbol>
<symbol id="i-shield" viewBox="0 0 24 24"><path d="M12 2.5 20 6v6c0 5-3.4 8.6-8 9.5-4.6-.9-8-4.5-8-9.5V6Z"/><path d="m9 12 2 2 4-4"/></symbol>
<symbol id="i-briefcase" viewBox="0 0 24 24"><rect x="2.5" y="7" width="19" height="13" rx="2"/><path d="M8.5 7V5a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v2M2.5 12.5h19"/></symbol>
<symbol id="i-home" viewBox="0 0 24 24"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9v12h14V9"/><path d="M10 21v-6h4v6"/></symbol>
<symbol id="i-globe" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.3"/><path d="M2.7 12h18.6M12 2.7c2.4 2.6 3.6 5.8 3.6 9.3s-1.2 6.7-3.6 9.3c-2.4-2.6-3.6-5.8-3.6-9.3S9.6 5.3 12 2.7Z"/></symbol>
<symbol id="i-alert" viewBox="0 0 24 24"><path d="M10.3 3.6 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.6a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4.5M12 17.2h.01"/></symbol>
<symbol id="i-droplet" viewBox="0 0 24 24"><path d="M12 2.7 6.7 8a7.5 7.5 0 1 0 10.6 0Z"/></symbol>
<symbol id="i-bulb" viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z"/></symbol>
<symbol id="i-road" viewBox="0 0 24 24"><path d="M7 3 3 21M17 3l4 18M12 4v3M12 10.5v3M12 17v3"/></symbol>
<symbol id="i-pin" viewBox="0 0 24 24"><path d="M20 10.4c0 5.8-8 12.3-8 12.3s-8-6.5-8-12.3a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10.2" r="2.8"/></symbol>
<symbol id="i-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.3"/><path d="M12 6.8V12l3.4 2"/></symbol>
<symbol id="i-phone" viewBox="0 0 24 24"><path d="M21.5 16.9v2.8a1.9 1.9 0 0 1-2.1 1.9 18.7 18.7 0 0 1-8.2-2.9 18.4 18.4 0 0 1-5.7-5.7A18.7 18.7 0 0 1 2.6 4.7 1.9 1.9 0 0 1 4.5 2.6h2.8a1.9 1.9 0 0 1 1.9 1.6c.1 1 .35 1.9.7 2.8a1.9 1.9 0 0 1-.4 2L8.3 10.2a15 15 0 0 0 5.5 5.5l1.2-1.2a1.9 1.9 0 0 1 2-.4c.9.35 1.8.6 2.8.7a1.9 1.9 0 0 1 1.7 2Z"/></symbol>
<symbol id="i-bus" viewBox="0 0 24 24"><path d="M4 16V6a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v10"/><rect x="2.5" y="16" width="19" height="3.5" rx="1.2"/><path d="M4 9h16M7 19.5V21M17 19.5V21"/><circle cx="7.5" cy="12.8" r=".9"/><circle cx="16.5" cy="12.8" r=".9"/></symbol>
<symbol id="i-check" viewBox="0 0 24 24"><path d="m4.5 12.5 5 5 10-11"/></symbol>
<symbol id="i-arrow" viewBox="0 0 24 24"><path d="M4.5 12h15M13 5.5l6.5 6.5-6.5 6.5"/></symbol>
<symbol id="i-back" viewBox="0 0 24 24"><path d="M19.5 12h-15M11 5.5 4.5 12l6.5 6.5"/></symbol>
<symbol id="i-search" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7.3"/><path d="m16.5 16.5 4.5 4.5"/></symbol>
<symbol id="i-bookmark" viewBox="0 0 24 24"><path d="M5.5 3.5h13v18l-6.5-4.6-6.5 4.6Z"/></symbol>
<symbol id="i-printer" viewBox="0 0 24 24"><path d="M6.5 9V3h11v6M6.5 18H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-1.5"/><rect x="6.5" y="14" width="11" height="7.5" rx="1"/></symbol>
<symbol id="i-external" viewBox="0 0 24 24"><path d="M13.5 3.5H20.5V10.5M20.5 3.5 11 13M18 14v5.5a1.5 1.5 0 0 1-1.5 1.5H5a1.5 1.5 0 0 1-1.5-1.5V8A1.5 1.5 0 0 1 5 6.5h5"/></symbol>
<symbol id="i-close" viewBox="0 0 24 24"><path d="M5.5 5.5 18.5 18.5M18.5 5.5 5.5 18.5"/></symbol>
<symbol id="i-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></symbol>
<symbol id="i-minus" viewBox="0 0 24 24"><path d="M5 12h14"/></symbol>
<symbol id="i-target" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.3"/><circle cx="12" cy="12" r="3.2"/><path d="M12 1.5v3M12 19.5v3M22.5 12h-3M4.5 12h-3"/></symbol>
<symbol id="i-calendar" viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></symbol>
<symbol id="i-type" viewBox="0 0 24 24"><path d="M4 7V5h16v2M12 5v14M9 19h6"/></symbol>
<symbol id="i-contrast" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.3"/><path d="M12 2.7v18.6a9.3 9.3 0 0 0 0-18.6Z" fill="currentColor" stroke="none"/></symbol>
<symbol id="i-heart" viewBox="0 0 24 24"><path d="M19.8 5.5a5 5 0 0 0-7.1 0l-.7.7-.7-.7a5 5 0 0 0-7.1 7.1l.7.7L12 21l7.1-7.7.7-.7a5 5 0 0 0 0-7.1Z"/></symbol>
<symbol id="i-layers" viewBox="0 0 24 24"><path d="m12 2.5 9.5 5-9.5 5-9.5-5ZM2.5 16.5 12 21.5l9.5-5M2.5 12 12 17l9.5-5"/></symbol>
<symbol id="i-access" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="7.2" r="1.3" fill="currentColor"/><path d="M7 9.8h10M12 10v4.2M12 14.2l-2.6 4.3M12 14.2l2.6 4.3"/></symbol>
<symbol id="i-speaker" viewBox="0 0 24 24"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4Z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></symbol>
<symbol id="i-exit" viewBox="0 0 24 24"><path d="M10 4H5.5A1.5 1.5 0 0 0 4 5.5v13A1.5 1.5 0 0 0 5.5 20H10M9.5 12H20.5M16 7.5l4.5 4.5-4.5 4.5"/></symbol>
<symbol id="i-menu" viewBox="0 0 24 24"><path d="M3.5 6.5h17M3.5 12h17M3.5 17.5h17"/></symbol>
<symbol id="i-chart" viewBox="0 0 24 24"><path d="M3.5 20.5h17M6.5 17v-5M11 17V7M15.5 17v-8M20 17V4"/></symbol>
<symbol id="i-users" viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.2a6.5 6.5 0 0 1 3.5 5.8"/></symbol>
<symbol id="i-sparkle" viewBox="0 0 24 24"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/></symbol>
<symbol id="i-trash" viewBox="0 0 24 24"><path d="M4 7h16M9.5 7V4.5h5V7M6 7l1 13.5h10L18 7"/></symbol>
<symbol id="i-share" viewBox="0 0 24 24"><circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="m8.2 10.8 7.6-4.1M8.2 13.2l7.6 4.1"/></symbol>
<symbol id="i-copy" viewBox="0 0 24 24"><rect x="8" y="8" width="12.5" height="12.5" rx="2"/><path d="M16 8V5.5A2 2 0 0 0 14 3.5H5.5a2 2 0 0 0-2 2V14a2 2 0 0 0 2 2H8"/></symbol>
</defs></svg>`;

  const LOGO = `<svg class="brand-mark" viewBox="0 0 40 40" aria-hidden="true">
    <circle cx="20" cy="20" r="18.5" fill="none" stroke="#B4452A" stroke-width="2"/>
    <circle cx="20" cy="20" r="12.5" fill="none" stroke="#B4452A" stroke-width="1.4" opacity=".55"/>
    <circle cx="20" cy="20" r="6.5" fill="#B4452A" opacity=".16"/>
    <circle cx="20" cy="20" r="3.2" fill="#B4452A"/></svg>`;

  /* Six top-level choices keep the menu scannable (Hick's law); the rest live in the
     mobile menu and footer. */
  const NAV = [
    ['index.html', 'Home'],
    ['directory.html', 'Find help'],
    ['map.html', 'Map'],
    ['events.html', 'Events'],
    ['involved.html', 'Get involved'],
    ['sources.html', 'Sources']
  ];
  const MORE = [['other-ways.html', 'Can’t call?'], ['ready.html', 'Ready Check'], ['guide.html', '30-second guide'], ['plan.html', 'My plan'], ['pulse.html', 'Neighborhood notes']];

  function page() {
    const p = location.pathname.split('/').pop() || 'index.html';
    return p === '' ? 'index.html' : p;
  }

  function shell() {
    const here = page();
    const navItems = NAV.map(([href, label]) =>
      `<li><a href="${href}"${href === here ? ' aria-current="page"' : ''}>${label}</a></li>`).join('');

    document.body.insertAdjacentHTML('afterbegin', SPRITE + `
<a class="skip" href="#main">Skip to main content</a>
<div class="crisisbar" role="region" aria-label="Emergency and crisis numbers">
  <div class="wrap">
    <span class="tagword">Need help now?</span>
    <ul>
      <li><a href="tel:988">Call or text 988</a></li>
      <li><a href="tel:211">Dial 2-1-1</a></li>
      <li><a href="other-ways.html">Can’t call?</a></li>
    </ul>
    <span class="spacer"></span>
    <span class="lbl">Emergency? <a href="tel:911">Call 911</a></span>
    <button type="button" class="quickexit" id="quick-exit" title="Leaves this site right away. You can also press Esc three times.">${CU.icon('i-exit')} Quick exit</button>
  </div>
</div>
<header class="masthead">
  <div class="wrap">
    <a class="brand" href="index.html" aria-label="CommUnity Georgetown home">
      ${LOGO}
      <span><span class="brand-name">Comm<em>Unity</em></span><span class="brand-sub">Georgetown, Texas</span></span>
    </a>
    <nav class="mainnav" aria-label="Main"><ul>${navItems}</ul></nav>
    <div class="utilbar">
      <a class="pillbtn${here === 'plan.html' ? ' is-on' : ''}" href="plan.html" aria-label="My plan, 0 saved">
        ${CU.icon('i-bookmark')}<span class="pb-label">My plan</span><span class="plancount">0</span>
      </a>
      <button class="pillbtn" type="button" id="btn-a11y" aria-expanded="false" aria-controls="a11y-panel">
        ${CU.icon('i-access')}<span class="pb-label">Accessibility</span>
      </button>
      <button class="iconbtn menubtn" type="button" id="btn-menu" aria-expanded="false" aria-controls="drawer" aria-label="Open menu">${CU.icon('i-menu')}</button>
    </div>
  </div>
  <nav class="drawer" id="drawer" aria-label="Mobile">
    <div class="wrap"><ul>${navItems}${MORE.map(([h, l]) => `<li><a href="${h}"${h === here ? ' aria-current="page"' : ''}>${l}</a></li>`).join('')}</ul></div>
  </nav>
  <div class="a11ypanel" id="a11y-panel" role="dialog" aria-label="Accessibility options" hidden>
    <div class="ap-head">
      <div><h2 class="display d-md" style="margin-top:4px">Make it fit you</h2></div>
      <button class="dialog-close" type="button" id="ap-close" aria-label="Close accessibility options">${CU.icon('i-close')}</button>
    </div>
    <div class="ap-group">
      <p class="ap-label" id="ps-lbl">Quick setups</p>
      <div class="presets" role="group" aria-labelledby="ps-lbl">
        <button type="button" data-preset="see">Easier to see</button>
        <button type="button" data-preset="focus">Easier to focus</button>
        <button type="button" data-preset="read">Easier to read</button>
        <button type="button" data-preset="tap">Easier to tap</button>
      </div>
    </div>
    <div class="ap-group">
      <p class="ap-label" id="th-lbl">Colors</p>
      <div class="seg seg--txt" role="group" aria-labelledby="th-lbl">
        <button type="button" data-theme-set="light">Light</button>
        <button type="button" data-theme-set="dark">Dark</button>
        <button type="button" data-theme-set="auto">Match device</button>
      </div>
    </div>
    <div class="ap-group">
      <p class="ap-label" id="ts-lbl">Text size</p>
      <div class="seg" role="group" aria-labelledby="ts-lbl">
        <button type="button" data-ts="0" aria-label="Normal text">A</button>
        <button type="button" data-ts="1" aria-label="Large text" style="font-size:18px">A</button>
        <button type="button" data-ts="2" aria-label="Extra large text" style="font-size:22px">A</button>
      </div>
    </div>
    <div class="ap-group">
      ${[['hc', 'High contrast', 'Black text on white, stronger borders'],
         ['easy', 'Easy-to-read font', 'Atkinson Hyperlegible, made for low vision'],
         ['ul', 'Underline all links', 'Spot links without relying on color'],
         ['calm', 'Reduce motion', 'Turns off animations and sliding effects'],
         ['space', 'Extra spacing', 'More room between lines and letters'],
         ['simple', 'Simple view', 'Hides extras and leaves the main steps'],
         ['big', 'Bigger buttons', 'Easier to tap with shaky or large hands']]
        .map(([k, l, h]) => `<button type="button" class="switch" role="switch" aria-checked="false" data-pref="${k}">
          <span class="sw-text"><b>${l}</b><small>${h}</small></span><span class="sw-track" aria-hidden="true"><i></i></span></button>`).join('')}
    </div>
    <div class="ap-group"><label class="ap-label" for="ap-rate">Read aloud speed</label>
      <select class="select" id="ap-rate" data-rate><option value="0.7">Slow</option><option value="0.95">Normal</option><option value="1.3">Fast</option></select></div>
    <div class="ap-group ap-row">
      <button type="button" class="btn btn--ink btn--sm" id="ap-read">${CU.icon('i-speaker')} <span>Read this page aloud</span></button>
      <button type="button" class="btn btn--ghost btn--sm" id="ap-reset">Reset</button>
    </div>
    <p class="micro">Your choices are saved on this device for every page.</p>
  </div>
</header>`);

    document.body.insertAdjacentHTML('beforeend', `
<footer class="sitefoot">
  <div class="wrap">
    <div class="footgrid">
      <div>
        <a class="brand" href="index.html" style="margin-bottom:var(--s4)">${LOGO}<span><span class="brand-name">Comm<em>Unity</em></span></span></a>
        <p class="body" style="max-width:34ch">A free community resource directory for Georgetown, Texas. A student project built with help from AI. Every listing shows where it was checked.</p>
      </div>
      <div><h3>Find help</h3>
        <a href="directory.html">Directory</a><a href="map.html">Map</a><a href="events.html">Food drives &amp; events</a><a href="other-ways.html">Can’t call?</a><a href="ready.html">Ready Check</a><a href="guide.html">30-second guide</a>
      </div>
      <div><h3>Participate</h3>
        <a href="pulse.html">Neighborhood notes</a><a href="events.html#host">Host a drive</a><a href="plan.html">My plan</a><a href="involved.html">Get involved</a>
      </div>
      <div><h3>About</h3>
        <a href="sources.html">Sources &amp; citations</a>
      </div>
    </div>
    <div class="footrule micro">
      <span>CommUnity Georgetown · a student community resource project · FBLA Website Design 2026–2027</span>
      <span>Emergency 911 · Crisis 988 · Social services 2-1-1</span>
    </div>
  </div>
</footer>
<button class="totop" type="button" aria-label="Back to top">${CU.icon('i-arrow')}</button>
<div class="toast" role="status" aria-live="polite"></div>`);
  }

  /* ---------- Toast ---------- */
  let toastT;
  CU.toast = function (msg) {
    const t = $('.toast'); if (!t) return;
    t.innerHTML = CU.icon('i-check') + '<span>' + CU.esc(msg) + '</span>';
    t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600);
  };

  /* ---------- Accessibility modes ---------- */
  function a11y() {
    const html = document.documentElement;
    const DEF = { theme: 'light', rate: 0.95, simple: false, big: false, ts: 0, hc: false, easy: false, ul: false, calm: false, space: false };
    const get = () => Object.assign({}, DEF, CU.store.get('a11y', {}));
    const apply = () => {
      const p = get();
      html.classList.toggle('ts-1', p.ts === 1); html.classList.toggle('ts-2', p.ts === 2);
      ['hc', 'easy', 'ul', 'calm', 'space', 'simple', 'big'].forEach(k => html.classList.toggle('a-' + k, !!p[k]));
      html.classList.toggle('dark', !p.hc && (p.theme === 'dark' || p.theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches));
      $$('[data-theme-set]').forEach(b => b.setAttribute('aria-pressed', b.dataset.themeSet === p.theme));
      $$('[data-rate]').forEach(s => { s.value = p.rate; });
      if (p.easy && !$('#easyfont')) document.head.insertAdjacentHTML('beforeend', '<link id="easyfont" rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&display=swap">');
      $$('[data-ts]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.ts === p.ts));
      $$('[data-pref]').forEach(b => b.setAttribute('aria-checked', !!p[b.dataset.pref]));
    };
    const set = (k, v) => { const p = get(); p[k] = v; CU.store.set('a11y', p); apply(); };
    CU.prefs = get;
    $$('[data-ts]').forEach(b => b.addEventListener('click', () => { set('ts', +b.dataset.ts); CU.toast(['Normal text size', 'Large text on', 'Extra-large text on'][+b.dataset.ts]); }));
    $$('[data-theme-set]').forEach(b => b.addEventListener('click', () => { set('theme', b.dataset.themeSet); CU.toast(b.textContent + ' colors on' + (get().hc ? ' (turn off high contrast to see them)' : '')); }));
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', apply);
    /* Quick setups turn on several settings at once; each one can still be changed below */
    const PRESETS = { see: { ts: 2, hc: true, ul: true }, focus: { simple: true, calm: true }, read: { easy: true, space: true, ts: 1, rate: 0.7 }, tap: { big: true, ts: 1 } };
    $$('[data-preset]').forEach(b => b.addEventListener('click', () => {
      CU.store.set('a11y', Object.assign(get(), PRESETS[b.dataset.preset])); apply(); CU.toast(b.textContent + ': settings on');
    }));
    $$('[data-pref]').forEach(b => b.addEventListener('click', () => {
      const on = !get()[b.dataset.pref]; set(b.dataset.pref, on);
      CU.toast(b.querySelector('b').textContent + (on ? ' on' : ' off'));
    }));
    $('#ap-reset').addEventListener('click', () => { CU.store.set('a11y', {}); apply(); CU.toast('Accessibility settings reset'); });

    const panel = $('#a11y-panel'), ab = $('#btn-a11y');
    const toggle = open => {
      panel.hidden = !open; ab.setAttribute('aria-expanded', open);
      if (open) panel.querySelector('[data-ts]').focus(); else if (document.activeElement && panel.contains(document.activeElement)) ab.focus();
    };
    ab.addEventListener('click', () => toggle(panel.hidden));
    $('#ap-close').addEventListener('click', () => toggle(false));
    document.addEventListener('click', e => { if (!panel.hidden && !panel.contains(e.target) && !ab.contains(e.target)) toggle(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) toggle(false); });

    /* ---------- Read aloud: a small player that highlights what it is reading ----------
       Uses the device's own voices, so nothing is sent anywhere. */
    const synth = window.speechSynthesis, hasVoice = 'speechSynthesis' in window;
    let run = 0, blocks = [], at = 0, playing = false;
    const say = t => t.replace(/\((\d{3})\) (\d{3})-(\d{4})/g, (m, a, b, c) => [a, b, c].map(x => x.split('').join(' ')).join(', '))
      .replace(/\b2-1-1\b/g, '2 1 1').replace(/\b(911|988|211)\b/g, m => m.split('').join(' ')).replace(/[·→]/g, ', ').replace(/\s+/g, ' ').trim();
    const utter = (text, done) => {
      const me = ++run; synth.cancel();
      const parts = say(text).match(/[^.!?]+[.!?]*/g) || [];
      if (!parts.length) { done(); return; }
      parts.forEach((s, i) => {
        const u = new SpeechSynthesisUtterance(s.trim()); u.lang = 'en-US'; u.rate = get().rate;
        if (i === parts.length - 1) u.onend = () => { if (me === run) done(); };
        synth.speak(u);
      });
    };
    const unmark = () => $$('.is-reading').forEach(e => e.classList.remove('is-reading'));
    CU.speak = text => { if (!hasVoice) return; closePlayer(); utter(text, () => {}); };
    CU.stopSpeaking = () => { if (!hasVoice) return; run++; synth.cancel(); if (playing) { playing = false; paint(); } };
    /* Headings, paragraphs and list items that are visible, without reading anything twice */
    const collect = () => {
      const sel = 'h1,h2,h3,p,li,td,dt,dd,legend,figcaption,label,summary,main button,main a.btn';
      const all = $$(sel, $('main')).filter(e => e.offsetParent && !e.closest('[aria-hidden="true"],.sr-only,.leaflet-container,.crumbs') && e.innerText.trim());
      return all.filter(e => !$$(sel, e).some(k => all.includes(k)) || e.matches('button,a.btn,summary')).filter((e, i, a) => !a.some(o => o !== e && o.matches('button,a.btn,summary') && o.contains(e)));
    };
    document.body.insertAdjacentHTML('beforeend', `<div class="reader" id="reader">
      <button type="button" class="reader-open" id="rd-open">${CU.icon('i-speaker')} <span>Read aloud</span></button>
      <div class="reader-bar" id="rd-bar" role="group" aria-label="Read aloud controls" hidden>
        <button type="button" id="rd-prev" aria-label="Go back one part">${CU.icon('i-back')}</button>
        <button type="button" id="rd-play">Pause</button>
        <button type="button" id="rd-next" aria-label="Skip to the next part">${CU.icon('i-arrow')}</button>
        <label class="sr-only" for="rd-rate">Reading speed</label>
        <select id="rd-rate" data-rate><option value="0.7">Slow</option><option value="0.95">Normal</option><option value="1.3">Fast</option></select>
        <button type="button" id="rd-close" aria-label="Stop reading">${CU.icon('i-close')}</button>
      </div></div>`);
    const paint = () => { $('#rd-play').textContent = playing ? 'Pause' : 'Play'; };
    function closePlayer() { run++; if (hasVoice) synth.cancel(); playing = false; unmark(); $('#rd-bar').hidden = true; $('#rd-open').hidden = !hasVoice; }
    const step = () => {
      while (blocks[at] && !blocks[at].isConnected) at++;
      const e = blocks[at]; unmark();
      if (!e) { closePlayer(); CU.toast('Finished reading'); return; }
      e.classList.add('is-reading');
      e.scrollIntoView({ block: 'center', behavior: get().calm ? 'auto' : 'smooth' });
      playing = true; paint();
      utter(e.innerText, () => { at++; step(); });
    };
    CU.readPage = () => {
      const picked = String(getSelection()).trim();
      if (picked) { CU.speak(picked); return; }
      blocks = collect();
      /* Start from what is on screen, not always from the top */
      const y = scrollY > 200 ? 90 : -1e6; at = Math.max(0, blocks.findIndex(e => e.getBoundingClientRect().top >= y));
      $('#rd-open').hidden = true; $('#rd-bar').hidden = false; step(); $('#rd-play').focus({ preventScroll: true });
    };
    $('#rd-open').hidden = !hasVoice; $('#ap-read').hidden = !hasVoice;
    $('#rd-open').addEventListener('click', CU.readPage);
    $('#rd-play').addEventListener('click', () => { if (playing) CU.stopSpeaking(); else step(); });
    $('#rd-prev').addEventListener('click', () => { at = Math.max(0, at - 1); step(); });
    $('#rd-next').addEventListener('click', () => { at++; step(); });
    $('#rd-close').addEventListener('click', () => { closePlayer(); $('#rd-open').focus(); });
    $$('[data-rate]').forEach(s => s.addEventListener('change', () => { set('rate', +s.value); if (playing) step(); }));
    $('#ap-read').addEventListener('click', () => { toggle(false); CU.readPage(); });
    addEventListener('pagehide', () => { if (hasVoice) synth.cancel(); });
    apply();

    const mb = $('#btn-menu'), dr = $('#drawer');
    mb.addEventListener('click', () => {
      const open = !dr.classList.contains('open');
      dr.classList.toggle('open', open); mb.setAttribute('aria-expanded', open);
      mb.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      mb.innerHTML = CU.icon(open ? 'i-close' : 'i-menu');
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && dr.classList.contains('open')) mb.click(); });
  }

  /* ---------- Open-now logic ---------- */
  const toMin = s => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
  const fmt = s => { let [h, m] = s.split(':').map(Number); const ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return `${h}:${String(m).padStart(2, '0')} ${ap}`; };
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  CU.fmtTime = fmt; CU.DAYS = DAYS;

  CU.status = function (r, now = new Date()) {
    if (r.always) return { open: true, label: r.hotline && !r.lat ? 'Answers 24/7' : 'Open 24/7', cls: 'open' };
    if (!r.hours) return { open: false, label: 'Call for hours', cls: 'closed' };
    const d = now.getDay(), mins = now.getHours() * 60 + now.getMinutes();
    const today = r.hours[d];
    if (today && mins >= toMin(today[0]) && mins < toMin(today[1])) {
      const left = toMin(today[1]) - mins;
      return { open: true, label: left <= 60 ? `Closes soon · ${fmt(today[1])}` : `Open · until ${fmt(today[1])}`, cls: left <= 60 ? 'soon' : 'open' };
    }
    if (today && mins < toMin(today[0])) return { open: false, label: `Opens ${fmt(today[0])} today`, cls: 'soon' };
    for (let i = 1; i <= 7; i++) {
      const nd = (d + i) % 7;
      if (r.hours[nd]) return { open: false, label: `Opens ${i === 1 ? 'tomorrow' : DAYS[nd].slice(0, 3)} ${fmt(r.hours[nd][0])}`, cls: 'closed' };
    }
    return { open: false, label: 'Closed', cls: 'closed' };
  };

  CU.hoursTable = function (r) {
    if (r.always) return '<span class="hourline today"><span>Every day</span><span>24 hours</span></span>';
    if (!r.hours) return CU.esc(r.hoursNote || 'Call for hours');
    const d = new Date().getDay();
    return [1, 2, 3, 4, 5, 6, 0].map(i => `<span class="hourline${i === d ? ' today' : ''}"><span>${DAYS[i]}</span><span>${r.hours[i] ? fmt(r.hours[i][0]) + ' – ' + fmt(r.hours[i][1]) : 'Closed'}</span></span>`).join('')
      + (r.recurring ? `<span class="micro" style="display:block;margin-top:6px">${CU.esc(r.recurring)}</span>` : '')
      + (r.hoursNote ? `<span class="micro" style="display:block;margin-top:6px">${CU.esc(r.hoursNote)}</span>` : '');
  };

  /* ---------- Saved plan ---------- */
  CU.plan = {
    all() { return CU.store.get('plan', []); },
    has(id) { return this.all().includes(id); },
    toggle(id) {
      const p = this.all(); const i = p.indexOf(id);
      if (i >= 0) p.splice(i, 1); else p.push(id);
      CU.store.set('plan', p); CU.plan.sync();
      const r = CU.byId(id);
      CU.toast(i >= 0 ? 'Removed from your plan' : `Saved “${r ? r.name : 'resource'}” to your plan`);
      document.dispatchEvent(new CustomEvent('plan-change'));
      return i < 0;
    },
    sync() {
      const n = CU.plan.all().length;
      $$('.plancount').forEach(el => el.textContent = n);
      $$('.pillbtn[href="plan.html"]').forEach(a => a.setAttribute('aria-label', `My plan, ${n} saved`));
      $$('[data-save]').forEach(b => {
        const on = CU.plan.has(b.dataset.save);
        b.setAttribute('aria-pressed', on);
        const name = (CU.byId(b.dataset.save) || {}).name || '';
        b.setAttribute('aria-label', (on ? 'Remove ' : 'Save ') + name + (on ? ' from my plan' : ' to my plan'));
        const lbl = b.querySelector('.savelbl'); if (lbl) lbl.textContent = on ? 'Saved to my plan' : 'Save to my plan';
      });
    }
  };
  CU.byId = id => (CU.RESOURCES || []).find(r => r.id === id);

  /* ---------- Resource card ---------- */
  CU.card = function (r) {
    const c = CU.CATS[r.cat], st = CU.status(r);
    const tel = r.phone.replace(/[^\d]/g, '');
    /* Simple card: what it is, whether it's open, where it is, and two clear actions. */
    return `<article class="card card--hover rescard reveal" data-id="${r.id}" style="--cat:var(--${c.color})">
      <div class="rescard-top">
        <span class="catbubble" aria-hidden="true">${CU.icon(c.icon)}</span>
        <span class="pill pill--${st.cls}"><span class="dot" aria-hidden="true"></span>${st.label}</span>
      </div>
      <div>
        <p class="cat-label" style="margin-bottom:4px">${CU.esc(r.type)}</p>
        <h3 class="display d-md">${CU.esc(r.name)}</h3>
      </div>
      <p class="body clamp2">${CU.esc(r.blurb)}</p>
      <p class="meta" style="display:flex;gap:7px;align-items:flex-start">${CU.icon('i-pin')} <span>${CU.esc(r.address)}</span></p>
      <div class="badges">
        ${r.free ? '<span class="pill pill--free">Free</span>' : ''}
        ${r.noId ? '<span class="pill pill--open">No ID needed</span>' : ''}
      </div>
      <div class="rescard-foot">
        <button class="btn btn--primary btn--sm" type="button" data-open="${r.id}">See details</button>
        <a class="btn btn--ghost btn--sm" href="tel:${tel}" aria-label="Call ${CU.esc(r.name)}, ${CU.esc(r.phone)}">${CU.icon('i-phone')} Call</a>
        <button class="btn btn--ghost btn--sm savebtn" type="button" data-save="${r.id}" aria-pressed="false" aria-label="Save to my plan" style="margin-left:auto">${CU.icon('i-bookmark')}</button>
      </div>
    </article>`;
  };

  /* Next dates of The Caring Place's fresh food market: 1st, 3rd and 5th Monday */
  CU.nextMarkets = function (n) {
    const out = [], d = new Date(); if (d.getHours() >= 9) d.setDate(d.getDate() + 1); d.setHours(0, 0, 0, 0);
    while (out.length < n) { if (d.getDay() === 1 && Math.ceil(d.getDate() / 7) % 2) out.push(new Date(d)); d.setDate(d.getDate() + 1); }
    return out;
  };
  CU.directions = r => 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(r.address);

  /* ---------- Call Helper: a ready-to-read phone script in English or Spanish ---------- */
  CU.callScript = function (r, lang) {
    if (r.cat === 'crisis' && r.id !== '211' || r.id === 'bluebonnet') return lang === 'es'
      ? ['“Hola. Necesito ayuda y no sé por dónde empezar.”', 'Eso es suficiente. La persona que contesta le hará preguntas. Puede pedir un intérprete, y puede colgar cuando quiera.']
      : ['“Hi. I need help and I’m not sure where to start.”', 'That is enough. The person who answers will ask questions. You can hang up whenever you want.'];
    return lang === 'es'
      ? [`“Hola, llamo porque quiero ${r.askEs}. ¿Hay alguien que hable español?”`, '“¿Qué documentos necesito llevar? ¿Qué pasa si no tengo uno?”', '“¿Cuál es el mejor día y hora para ir? ¿Tiene algún costo?”', 'Antes de colgar: “¿Me puede decir su nombre, por favor?”']
      : [`“Hi, I’m calling to ${r.ask}.”`, '“What do I need to bring? What if I don’t have one of those?”', '“What’s the best day and time to come? Does it cost anything?”', 'Before you hang up: “Could I get your name, please?”'];
  };

  /* ---------- Show Card: a message to hand to someone when you can't call ----------
     c = { en: [title, line, ...], es: [title, line, ...] }. Nothing here is saved. */
  CU.cardFor = r => r.cat === 'crisis' || r.id === 'bluebonnet'
    ? { en: ['Can you help me make a call?', `I can’t call by myself. Please dial ${r.phone} (${r.name}) and hand me the phone.`, 'Please keep this private.'],
        es: ['¿Me puede ayudar a hacer una llamada?', `No puedo llamar por mi cuenta. Por favor marque ${r.phone} (${r.name}) y páseme el teléfono.`, 'Por favor, mantenga esto en privado.'] }
    : { en: ['Hello. Can you help me?', `I would like to ${r.ask}.`, 'Please write down what I need to bring and when to come.'],
        es: ['Hola. ¿Me puede ayudar?', `Quiero ${r.askEs}.`, 'Por favor, escriba qué necesito traer y cuándo debo venir.'] };

  CU.showCard = function (c, both) {
    let d = $('#showcard');
    if (!d) { document.body.insertAdjacentHTML('beforeend', '<dialog class="showcard" id="showcard" aria-label="Show Card"></dialog>'); d = $('#showcard'); d.addEventListener('close', () => CU.stopSpeaking()); }
    const part = (l, lang, cls) => `<div lang="${lang}" class="${cls}"><p class="sc-title">${CU.esc(l[0])}</p>${l.slice(1).map(p => `<p>${CU.escNum(p)}</p>`).join('')}</div>`;
    d.innerHTML = `<div class="sc-body">${part(c.en, 'en', 'sc-main')}${both ? part(c.es, 'es', 'sc-second') : ''}</div>
      <div class="sc-bar"><button type="button" class="btn btn--ink" data-x>Close</button>
      <button type="button" class="btn btn--ghost" data-es>${both ? 'English only' : 'Add Spanish'}</button>
      ${'speechSynthesis' in window ? `<button type="button" class="btn btn--ghost" data-say>${CU.icon('i-speaker')} Say it for me</button>` : ''}</div>`;
    $('[data-x]', d).addEventListener('click', () => d.close());
    $('[data-es]', d).addEventListener('click', () => { CU.showCard(c, !both); $('[data-es]', d).focus(); });
    const say = $('[data-say]', d); if (say) say.addEventListener('click', () => CU.speak(c.en.join(' ')));
    if (!d.open) d.showModal();
  };

  /* ---------- Quick Exit: leaves the site fast for visitors who may be watched ---------- */
  function quickExit() {
    const go = () => { document.documentElement.style.visibility = 'hidden'; location.replace('https://www.weather.gov/'); };
    $('#quick-exit').addEventListener('click', go);
    let n = 0, t;
    document.addEventListener('keydown', e => {
      if (e.key !== 'Escape') { n = 0; return; }
      clearTimeout(t); t = setTimeout(() => { n = 0; }, 1200);
      if (++n >= 3) go();
    });
  }

  /* ---------- Detail dialog ---------- */
  function ensureDialog() {
    let d = $('#detail');
    if (d) return d;
    document.body.insertAdjacentHTML('beforeend', '<dialog class="dialog" id="detail" aria-labelledby="dlg-title"></dialog>');
    d = $('#detail');
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
    return d;
  }

  CU.openDetail = function (id) {
    const r = CU.byId(id); if (!r) return;
    const c = CU.CATS[r.cat], st = CU.status(r), d = ensureDialog();
    const tel = r.phone.replace(/[^\d]/g, '');
    const done = CU.store.get('bring:' + id, []);
    const maps = r.lat ? CU.directions(r) : null;
    d.innerHTML = `
      <div class="dialog-head">
        <button class="dialog-close" type="button" aria-label="Close" data-close>${CU.icon('i-close')}</button>
        <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:var(--s3);padding-right:40px">
          <span class="cat-label"><span class="swatch" style="background:var(--${c.color})"></span> ${CU.esc(r.type)}</span>
          <span class="pill pill--${st.cls}"><span class="dot" aria-hidden="true"></span>${st.label}</span>
          ${r.free ? '<span class="pill pill--free">Free</span>' : ''}
        </div>
        <h2 class="display d-xl" id="dlg-title" style="max-width:17ch">${CU.esc(r.name)}</h2>
        <p class="meta" style="margin-top:9px;display:flex;gap:8px;align-items:center">${CU.icon('i-pin')} ${CU.esc(r.address)}</p>
      </div>
      <div class="dialog-body">
        <p class="body">${CU.esc(r.blurb)}</p>
        <section class="bring" aria-labelledby="bring-h">
          <h3 class="display d-sm" id="bring-h" style="display:flex;align-items:center;gap:9px;color:var(--bring);margin-bottom:var(--s3)">${CU.icon('i-check', 'ico')} Bring these with you</h3>
          <ul>${r.bring.map((b, i) => `<li role="checkbox" tabindex="0" aria-checked="${done.includes(i)}" data-i="${i}" class="${done.includes(i) ? 'done' : ''}"><span class="box" aria-hidden="true"></span> ${CU.esc(b)}</li>`).join('')}</ul>
          <p class="micro" style="margin-top:var(--s3);color:var(--bring)">Tap an item to check it off. Your checklist is saved on this device. Requirements can change, so call before you go.</p>
        </section>
        <details class="callhelp" id="callhelp">
          <summary>${CU.icon('i-phone')} <span><b>Call Helper</b><small>What to say, or a card to show if you can’t call</small></span></summary>
          <div class="ch-body">
            <div class="seg seg--2" role="group" aria-label="Call Helper language">
              <button type="button" data-ch="en" aria-pressed="true">English</button>
              <button type="button" data-ch="es" aria-pressed="false" lang="es">Español</button>
            </div>
            <div id="ch-text" aria-live="polite"></div>
            <a class="btn btn--primary btn--sm" href="tel:${tel}">${CU.icon('i-phone')} Call ${CU.esc(r.phone)}</a>
            <p class="meta">Can’t talk on the phone? Show this message to someone instead.</p>
            <button type="button" class="btn btn--ghost btn--sm" data-card>Open Show Card</button>
          </div>
        </details>
        <dl class="factgrid">
          <div class="factrow"><dt>${CU.icon('i-clock')} Hours</dt><dd>${CU.hoursTable(r)}</dd></div>
          <div class="factrow"><dt>${CU.icon('i-bus')} Getting there</dt><dd>${CU.esc(r.transit)}</dd></div>
          <div class="factrow"><dt>${CU.icon('i-phone')} Phone</dt><dd><a href="tel:${tel}" style="color:var(--indigo);font-weight:600">${CU.esc(r.phone)}</a></dd></div>
          <div class="factrow"><dt>${CU.icon('i-globe')} Languages</dt><dd>${CU.esc((r.lang || []).join(' · ') || 'Ask when you call')}</dd></div>
          <div class="factrow"><dt>${CU.icon('i-layers')} Also offers</dt><dd>${CU.esc((r.also || []).join(' · ') || 'Ask when you call')}</dd></div>
          <div class="factrow"><dt>${CU.icon('i-book')} Checked</dt><dd class="meta">${r.level === 'official' ? '<strong style="color:var(--moss)">Official website</strong>' : '<strong style="color:var(--rust)">Third-party listing only. Please call to confirm.</strong>'}<br>${CU.esc(r.src)} · ${CU.CHECKED}</dd></div>
        </dl>
      </div>
      <div class="dialog-foot">
        <div style="display:flex;gap:var(--s2);flex-wrap:wrap">
          <button class="btn btn--ghost btn--sm savebtn" type="button" data-save="${r.id}" aria-pressed="false">${CU.icon('i-bookmark')} <span class="savelbl">Save to my plan</span></button>
          <button class="btn btn--ghost btn--sm" type="button" data-print>${CU.icon('i-printer')} Print checklist</button>
          ${'speechSynthesis' in window ? `<button class="btn btn--ghost btn--sm" type="button" data-listen>${CU.icon('i-speaker')} Listen</button>` : ''}
          ${r.lat ? `<a class="btn btn--ghost btn--sm" href="map.html#${r.id}">${CU.icon('i-pin')} Show on map</a>` : ''}
        </div>
        <div style="display:flex;gap:var(--s2);flex-wrap:wrap">
          ${maps ? `<a class="btn btn--ghost btn--sm" href="${maps}" target="_blank" rel="noopener">Directions ${CU.icon('i-external')}</a>` : ''}
          <a class="btn btn--primary btn--sm" href="${r.web}" target="_blank" rel="noopener">Official website ${CU.icon('i-external')}</a>
        </div>
      </div>`;
    $$('.bring li', d).forEach(li => {
      const flip = () => {
        const i = +li.dataset.i, set = CU.store.get('bring:' + id, []);
        const k = set.indexOf(i); if (k >= 0) set.splice(k, 1); else set.push(i);
        CU.store.set('bring:' + id, set);
        li.classList.toggle('done', k < 0); li.setAttribute('aria-checked', k < 0);
        if (k < 0 && set.length === r.bring.length) { const b = li.getBoundingClientRect(); CU.confetti(b.left + 30, b.top); CU.toast('Checklist complete. You’re ready to go!'); }
      };
      li.addEventListener('click', flip);
      li.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(); } });
    });
    const ch = lang => {
      $('#ch-text', d).innerHTML = `<div lang="${lang}">${CU.callScript(r, lang).map(p => `<p>${CU.esc(p)}</p>`).join('')}</div>`;
      $$('[data-ch]', d).forEach(b => b.setAttribute('aria-pressed', b.dataset.ch === lang));
    };
    $$('[data-ch]', d).forEach(b => b.addEventListener('click', () => ch(b.dataset.ch))); ch('en');
    $('[data-close]', d).addEventListener('click', () => d.close());
    $('[data-card]', d).addEventListener('click', () => CU.showCard(CU.cardFor(r)));
    d.addEventListener('close', () => CU.stopSpeaking && CU.stopSpeaking(), { once: true });
    $('[data-print]', d).addEventListener('click', () => CU.printChecklist([r]));
    const ls = $('[data-listen]', d);
    if (ls) ls.addEventListener('click', () => CU.speak(`${r.name}. ${CU.status(r).label}. ${r.address}. Phone ${r.phone}. Bring these with you: ${r.bring.join('. ')}.`));
    CU.plan.sync();
    if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
  };

  /* ---------- Confetti (small celebration; skipped when motion is reduced) ---------- */
  CU.confetti = function (x, y) {
    if (document.documentElement.classList.contains('a-calm') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cols = ['#B4452A', '#3F6B4A', '#30437A', '#C99A2E', '#E8A87C'];
    for (let i = 0; i < 26; i++) {
      const p = document.createElement('i'); p.className = 'confetti';
      p.style.cssText = `left:${x}px;top:${y}px;background:${cols[i % cols.length]};border-radius:${i % 3 ? '2px' : '50%'}`;
      document.body.appendChild(p);
      const a = Math.random() * Math.PI * 2, v = 60 + Math.random() * 110;
      p.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 },
                 { transform: `translate(${Math.cos(a) * v}px, ${Math.sin(a) * v - 60}px) rotate(${Math.random() * 540}deg)`, opacity: 1, offset: .6 },
                 { transform: `translate(${Math.cos(a) * v * 1.2}px, ${Math.sin(a) * v + 90}px) rotate(${Math.random() * 720}deg)`, opacity: 0 }],
                { duration: 1100 + Math.random() * 500, easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = () => p.remove();
    }
  };

  /* ---------- Printable checklist ---------- */
  CU.printChecklist = function (list) {
    const w = window.open('', '_blank');
    if (!w) { CU.toast('Allow pop-ups to print the checklist'); return; }
    w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>CommUnity checklist</title>
      <style>body{font:15px/1.5 -apple-system,Segoe UI,sans-serif;color:#1B1714;max-width:720px;margin:32px auto;padding:0 20px}
      h1{font:700 26px Georgia,serif;margin:0 0 4px}h2{font:700 19px Georgia,serif;margin:28px 0 4px;border-top:2px solid #B4452A;padding-top:14px}
      li{list-style:none;margin:6px 0}li:before{content:'☐  ';font-size:17px}.m{color:#6E6054;font-size:13px}</style></head><body>
      <h1>My CommUnity checklist</h1><p class="m">Printed ${new Date().toLocaleDateString()} · Emergency 911 · Crisis 988 · Social services 2-1-1</p>
      ${list.map(r => `<h2>${CU.esc(r.name)}</h2><p class="m">${CU.esc(r.address)} · ${CU.esc(r.phone)}</p><ul>${r.bring.map(b => `<li>${CU.esc(b)}</li>`).join('')}</ul>`).join('')}
      <script>window.onload=()=>window.print()<\/script></body></html>`);
    w.document.close();
  };

  /* ---------- Global delegation ---------- */
  function delegate() {
    document.addEventListener('click', e => {
      const o = e.target.closest('[data-open]'); if (o) { e.preventDefault(); CU.openDetail(o.dataset.open); return; }
      const s = e.target.closest('[data-save]'); if (s) { e.preventDefault(); CU.plan.toggle(s.dataset.save); }
    });
  }

  /* ---------- Motion details ---------- */
  CU.reveal = function () {
    const els = $$('.reveal:not(.in)');
    if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -40px 0px' });
    els.forEach(e => io.observe(e));
  };

  CU.countUp = function () {
    const els = $$('[data-count]');
    if (document.documentElement.classList.contains('capture')) { els.forEach(el => el.textContent = (+el.dataset.count).toLocaleString()); return; }
    const run = el => {
      const end = +el.dataset.count, dur = 1100, t0 = performance.now();
      const step = t => { const p = Math.min(1, (t - t0) / dur), v = Math.round(end * (1 - Math.pow(1 - p, 3))); el.textContent = v.toLocaleString(); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    };
    if (!('IntersectionObserver' in window)) { els.forEach(run); return; }
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { run(en.target); io.unobserve(en.target); } }));
    els.forEach(e => io.observe(e));
  };

  function scrollBits() {
    const head = $('.masthead'), top = $('.totop');
    const on = () => { const y = window.scrollY; head.classList.toggle('scrolled', y > 40); top.classList.toggle('show', y > 700); };
    window.addEventListener('scroll', on, { passive: true }); on();
    top.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  /* ---------- Boot ---------- */
  if (/capture/.test(location.search)) document.documentElement.classList.add('capture');
  document.addEventListener('DOMContentLoaded', () => {
    shell(); a11y(); quickExit(); delegate(); scrollBits();
    CU.plan.sync();
    const q = new URLSearchParams(location.search).get('open'); // read before pages rewrite the URL
    document.dispatchEvent(new Event('cu-ready'));
    CU.reveal(); CU.countUp();
    // Open a resource directly via ?open=id
    if (q && CU.byId(q)) CU.openDetail(q);
  });
})();
