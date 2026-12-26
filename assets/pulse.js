/* Civic pulse — neighborhood reports. Sample notices + reports the visitor
   submits are kept on this device only (localStorage). */
(function () {
  const CU = window.CU;
  const KIND = {
    water: { icon: 'i-droplet', tint: 'var(--indigo-wash)', tone: 'var(--indigo)', label: 'Water or drainage' },
    road:  { icon: 'i-road',    tint: 'var(--ochre-wash)',  tone: 'var(--ochre)',  label: 'Road or sidewalk' },
    light: { icon: 'i-bulb',    tint: 'var(--clay-wash)',   tone: 'var(--clay)',   label: 'Streetlight or signal' },
    other: { icon: 'i-alert',   tint: 'var(--sand)',        tone: 'var(--ink-3)',  label: 'Something else' }
  };
  const STATUS = { new: ['New', 'soon'], review: ['Under review', 'soon'], dispatched: ['Crew dispatched', 'urgent'], fixed: ['Resolved', 'open'] };

  CU.pulse = {
    KIND, STATUS,
    statusLabel: s => (STATUS[s] || STATUS.new)[0],
    list() {
      const mine = CU.store.get('reports', []);
      const conf = CU.store.get('confirmed', []);
      const now = Date.now();
      const base = CU.SAMPLE_REPORTS.map(r => Object.assign({}, r, { at: now - r.mins * 60000, sample: true }));
      return mine.concat(base).map(r => Object.assign(r, { mineConfirmed: conf.includes(r.id), confirms: r.confirms + (conf.includes(r.id) ? 1 : 0) }))
        .sort((a, b) => b.at - a.at);
    },
    ago(r) {
      const m = Math.max(1, Math.round((Date.now() - r.at) / 60000));
      if (m < 60) return m + (m === 1 ? ' minute ago' : ' minutes ago');
      const h = Math.round(m / 60); if (h < 24) return h + (h === 1 ? ' hour ago' : ' hours ago');
      const d = Math.round(h / 24); return d + (d === 1 ? ' day ago' : ' days ago');
    },
    add(rep) { const mine = CU.store.get('reports', []); mine.unshift(rep); CU.store.set('reports', mine); },
    confirm(id) {
      const c = CU.store.get('confirmed', []); const i = c.indexOf(id);
      if (i >= 0) c.splice(i, 1); else c.push(id);
      CU.store.set('confirmed', c); return i < 0;
    },
    row(r) {
      const k = KIND[r.kind] || KIND.other, s = STATUS[r.status] || STATUS.new;
      return `<div class="pulserow reveal">
        <span class="pulse-ico" style="background:${k.tint};color:${k.tone}" aria-hidden="true">${CU.icon(k.icon, 'ico')}</span>
        <div style="flex:1;min-width:0">
          <div style="display:flex;gap:9px;align-items:center;flex-wrap:wrap;margin-bottom:3px">
            <span class="pill pill--${s[1]}"><span class="dot" aria-hidden="true"></span>${s[0]}</span>
            <span class="micro">${r.sample ? 'Sample notice' : 'Your report · saved on this device'} &middot; ${CU.pulse.ago(r)}</span>
          </div>
          <h3 class="display d-sm">${CU.esc(r.title)}</h3>
          <p class="meta" style="margin-top:3px">${CU.esc(r.where)}</p>
        </div>
        <button class="confirm" type="button" data-confirm="${r.id}" aria-pressed="${r.mineConfirmed}" aria-label="${r.mineConfirmed ? 'Remove your confirmation' : 'I see this too'} — ${r.confirms} neighbors confirmed"${r.mineConfirmed ? ' style="border-color:var(--indigo);background:var(--indigo-wash);color:var(--indigo)"' : ''}>
          <b>${r.confirms}</b><span>${r.mineConfirmed ? 'Confirmed' : 'Confirm'}</span>
        </button>
      </div>`;
    },
    render(el, limit, filter) {
      let l = CU.pulse.list(); if (filter && filter !== 'all') l = l.filter(r => r.kind === filter);
      if (limit) l = l.slice(0, limit);
      el.innerHTML = l.length ? l.map(CU.pulse.row).join('') : `<div class="empty">${CU.icon('i-check', 'ico-lg')}<p class="body">No reports in this category. Nice work, Georgetown.</p></div>`;
      el.querySelectorAll('[data-confirm]').forEach(b => b.addEventListener('click', () => {
        const on = CU.pulse.confirm(b.dataset.confirm);
        CU.toast(on ? 'Thanks — your confirmation helps crews prioritize' : 'Confirmation removed');
        CU.pulse.render(el, limit, filter); CU.reveal();
      }));
      CU.reveal();
    }
  };
})();
