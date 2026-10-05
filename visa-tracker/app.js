(function () {
  'use strict';

  const P = window.PROCESS;
  const STORAGE_KEY = 'cr1-visa-tracker-v1';

  // ---------- state ----------
  function defaultState() {
    const dates = {};
    P.dates.forEach(d => (dates[d.key] = d.default || ''));
    const fees = {};
    P.fees.forEach(f => (fees[f.id] = { amount: f.amount, paid: false }));
    return { dates, premaritalCourse: false, receipt: '', nvcCase: '', tasks: {}, fees, evidence: [], notes: '' };
  }

  function load() {
    const base = defaultState();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      const saved = JSON.parse(raw);
      return {
        ...base, ...saved,
        dates: { ...base.dates, ...(saved.dates || {}) },
        fees: { ...base.fees, ...(saved.fees || {}) },
      };
    } catch (e) { return base; }
  }

  let state = load();
  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* storage unavailable */ }
    render();
  }

  // ---------- dates ----------
  const DAY = 86400000;
  function parse(s) {
    if (!s) return null;
    const [y, m, d] = s.split('-').map(Number);
    return new Date(y, m - 1, d);
  }
  function today() { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); }
  function addDays(d, n) { const r = new Date(d); r.setDate(r.getDate() + n); return r; }
  function addMonths(d, n) { const r = new Date(d); r.setMonth(r.getMonth() + n); return r; }
  function diffDays(a, b) { return Math.round((b - a) / DAY); }
  function fmt(d) { return d ? d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '\u2014'; }
  function rel(d) {
    if (!d) return '';
    const n = diffDays(today(), d);
    if (n === 0) return 'today';
    if (n > 0) return n === 1 ? 'tomorrow' : `in ${n} days`;
    return n === -1 ? 'yesterday' : `${-n} days ago`;
  }
  function dueDate(rule) {
    if (!rule) return null;
    const base = parse(state.dates[rule.from]);
    if (!base) return null;
    return rule.months != null ? addMonths(base, rule.months) : addDays(base, rule.days || 0);
  }

  // ---------- helpers ----------
  const $ = sel => document.querySelector(sel);
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function money(n) { return '$' + (Number(n) || 0).toLocaleString('en-US', { maximumFractionDigits: 2 }); }
  function taskState(id) { return state.tasks[id] || (state.tasks[id] = { done: false, note: '' }); }
  function allTasks() { return P.phases.flatMap(p => p.tasks.map(t => ({ ...t, key: p.id + '.' + t.id, phase: p }))); }

  // ---------- key-date cards ----------
  function cards() {
    const out = [];
    const t = today();
    const wedding = parse(state.dates.wedding);
    const entry = parse(state.dates.estaEntry);
    const departure = parse(state.dates.departure);
    const filed = parse(state.dates.i130Filed);
    const approved = parse(state.dates.i130Approved);
    const usEntry = parse(state.dates.usEntry);

    if (wedding) {
      const latest = addDays(wedding, state.premaritalCourse ? 0 : -4);
      const earliest = addDays(wedding, -59);
      const licenceDone = taskState('marriage.licence').done;
      out.push({
        title: 'Marriage licence',
        big: licenceDone ? 'Done' : fmt(latest),
        sub: licenceDone ? 'Licence obtained' : `Apply between ${fmt(earliest)} and ${fmt(latest)} \u2014 ${rel(latest)}`,
        tone: licenceDone ? 'ok' : (diffDays(t, latest) < 0 ? 'bad' : diffDays(t, latest) <= 7 ? 'warn' : 'info'),
      });
      out.push({
        title: 'Wedding',
        big: diffDays(t, wedding) >= 0 ? `${diffDays(t, wedding)} days` : 'Married',
        sub: fmt(wedding),
        tone: diffDays(t, wedding) >= 0 ? 'info' : 'ok',
      });
    }

    if (entry) {
      const leaveBy = addDays(entry, 89);
      const ok = !departure || departure <= leaveBy;
      out.push({
        title: 'ESTA 90-day limit',
        big: `Leave by ${fmt(leaveBy)}`,
        sub: departure ? (ok ? (diffDays(departure, leaveBy) === 0 ? `Departure ${fmt(departure)} is the last allowed day \u2014 no slack` : `Departure ${fmt(departure)} is ${diffDays(departure, leaveBy)} days inside the limit`) : `\u26a0 Departure ${fmt(departure)} is ${diffDays(leaveBy, departure)} days PAST the limit`) : rel(leaveBy),
        tone: !ok ? 'bad' : (departure && diffDays(departure, leaveBy) < 3 ? 'warn' : 'ok'),
      });
    } else {
      out.push({ title: 'ESTA 90-day limit', big: 'Add entry date', sub: 'Enter Harry\u2019s arrival date to check departure', tone: 'warn' });
    }

    if (departure) {
      out.push({ title: 'Departure', big: diffDays(t, departure) >= 0 ? `${diffDays(t, departure)} days` : 'Travelling', sub: fmt(departure), tone: 'info' });
    }

    if (approved) {
      out.push({ title: 'I-130', big: 'Approved', sub: fmt(approved), tone: 'ok' });
    } else if (filed) {
      const lo = addMonths(filed, 10), hi = addMonths(filed, 17);
      const waited = diffDays(filed, t);
      out.push({
        title: 'I-130 estimate',
        big: `${fmt(lo)} \u2013 ${fmt(hi)}`,
        sub: waited < 0 ? `Filing ${rel(filed)} \u00b7 typical 10\u201317 months` : `Waiting ${Math.floor(waited / 30.44)} months so far (typical 10\u201317)`,
        tone: t > hi ? 'warn' : 'info',
      });
    } else {
      out.push({ title: 'I-130', big: 'Not filed yet', sub: 'File once the certified certificate arrives', tone: 'warn' });
    }

    if (usEntry) {
      const open = addMonths(usEntry, 21), close = addMonths(usEntry, 24);
      out.push({ title: 'I-751 window', big: `${fmt(open)} \u2013 ${fmt(close)}`, sub: `Opens ${rel(open)}`, tone: t >= open && t <= close ? 'warn' : 'info' });
    }
    return out;
  }

  function renderCards() {
    $('#cards').innerHTML = cards().map(c => `
      <div class="card tone-${c.tone}">
        <div class="card-title">${esc(c.title)}</div>
        <div class="card-big">${esc(c.big)}</div>
        <div class="card-sub">${esc(c.sub)}</div>
      </div>`).join('');
  }

  // ---------- progress + next up ----------
  function renderProgress() {
    const tasks = allTasks();
    const done = tasks.filter(t => taskState(t.key).done).length;
    const pct = Math.round((done / tasks.length) * 100);
    $('#progress-bar').style.width = pct + '%';
    $('#progress-label').textContent = `${done} of ${tasks.length} steps \u00b7 ${pct}%`;

    const current = P.phases.find(p => p.tasks.some(t => !taskState(p.id + '.' + t.id).done));
    $('#current-phase').textContent = current ? current.title : 'All done \u2014 welcome home';

    const t = today();
    const next = tasks.filter(x => !taskState(x.key).done)
      .map(x => ({ ...x, d: dueDate(x.due) }))
      .sort((a, b) => (a.d ? a.d.getTime() : Infinity) - (b.d ? b.d.getTime() : Infinity))
      .slice(0, 5);
    $('#next-up').innerHTML = next.map(x => {
      const late = x.d && x.d < t;
      return `<li class="${late ? 'late' : ''}">
        <span class="owner owner-${x.owner.toLowerCase()}">${esc(x.owner)}</span>
        <span class="nt">${esc(x.title)}</span>
        <span class="nd">${x.d ? (late ? 'overdue \u00b7 ' : '') + fmt(x.d) : ''}</span>
      </li>`;
    }).join('') || '<li>Nothing left. \ud83c\udf89</li>';
  }

  // ---------- phases ----------
  function renderPhases() {
    const t = today();
    $('#phases').innerHTML = P.phases.map(p => {
      const total = p.tasks.length;
      const done = p.tasks.filter(x => taskState(p.id + '.' + x.id).done).length;
      const open = done < total;
      return `
      <details class="phase ${done === total ? 'complete' : ''}" ${open ? 'open' : ''}>
        <summary>
          <span class="ph-title">${esc(p.title)}</span>
          <span class="ph-when">${esc(p.when)}</span>
          <span class="ph-count">${done}/${total}</span>
        </summary>
        <ul class="tasks">
          ${p.tasks.map(x => {
            const key = p.id + '.' + x.id;
            const s = taskState(key);
            const d = dueDate(x.due);
            const late = d && !s.done && d < t;
            return `<li class="task ${s.done ? 'done' : ''} ${late ? 'late' : ''}">
              <label class="tick">
                <input type="checkbox" data-task="${key}" ${s.done ? 'checked' : ''}>
                <span class="tt">${esc(x.title)}</span>
              </label>
              <div class="meta">
                <span class="owner owner-${x.owner.toLowerCase()}">${esc(x.owner)}</span>
                ${d ? `<span class="due">${late ? 'Overdue \u00b7 ' : 'Due '}${fmt(d)}</span>` : ''}
                ${s.done && s.doneOn ? `<span class="doneon">Done ${fmt(parse(s.doneOn))}</span>` : ''}
              </div>
              ${x.detail ? `<div class="detail">${esc(x.detail)}</div>` : ''}
              <input class="note" data-note="${key}" placeholder="Note\u2026" value="${esc(s.note)}">
            </li>`;
          }).join('')}
        </ul>
      </details>`;
    }).join('');
  }

  // ---------- dates form ----------
  function renderDates() {
    $('#dates').innerHTML = P.dates.map(d => `
      <label class="field"><span>${esc(d.label)}</span>
        <input type="date" data-date="${d.key}" value="${esc(state.dates[d.key])}">
      </label>`).join('') + `
      <label class="field check"><input type="checkbox" id="course" ${state.premaritalCourse ? 'checked' : ''}>
        <span>Both completed the premarital course (no 3-day wait)</span></label>
      <label class="field"><span>USCIS receipt number</span><input id="receipt" value="${esc(state.receipt)}" placeholder="e.g. IOE0123456789"></label>
      <label class="field"><span>NVC case number</span><input id="nvc" value="${esc(state.nvcCase)}" placeholder="e.g. LND2027123456"></label>`;
  }

  // ---------- fees ----------
  function renderFees() {
    let total = 0, paid = 0;
    const rows = P.fees.map(f => {
      const s = state.fees[f.id] || { amount: f.amount, paid: false };
      const amt = Number(s.amount) || 0;
      total += amt; if (s.paid) paid += amt;
      return `<tr class="${s.paid ? 'paid' : ''}">
        <td><input type="checkbox" data-feepaid="${f.id}" ${s.paid ? 'checked' : ''}></td>
        <td>${esc(f.label)}${f.verify ? ' <span class="verify" title="Confirm current amount before paying">verify</span>' : ''}</td>
        <td class="num"><input type="number" min="0" step="0.01" data-feeamt="${f.id}" value="${amt}"></td>
      </tr>`;
    }).join('');
    $('#fees').innerHTML = `<table><tbody>${rows}</tbody>
      <tfoot><tr><td></td><td>Paid / total</td><td class="num">${money(paid)} / ${money(total)}</td></tr></tfoot></table>`;
  }

  // ---------- evidence ----------
  function renderEvidence() {
    const list = [...state.evidence].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    $('#evidence-list').innerHTML = list.map(e => `
      <li><span class="ev-date">${fmt(parse(e.date))}</span>
        <span class="ev-type">${esc(e.type)}</span>
        <span class="ev-desc">${esc(e.desc)}</span>
        <button class="link" data-evdel="${e.id}" aria-label="Delete">\u00d7</button></li>`).join('')
      || '<li class="empty">Log joint bookings, accounts, photos, shared addresses as you go.</li>';
    $('#evidence-count').textContent = state.evidence.length;
  }

  function renderLinks() {
    $('#links').innerHTML = P.links.map(l => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join('');
  }

  function render() {
    renderCards(); renderProgress(); renderPhases(); renderFees(); renderEvidence();
  }

  // ---------- events ----------
  document.addEventListener('change', e => {
    const el = e.target;
    if (el.dataset.task) {
      const s = taskState(el.dataset.task);
      s.done = el.checked;
      s.doneOn = el.checked ? new Date().toISOString().slice(0, 10) : '';
      save();
    } else if (el.dataset.date) {
      state.dates[el.dataset.date] = el.value; save();
    } else if (el.dataset.feepaid) {
      state.fees[el.dataset.feepaid].paid = el.checked; save();
    } else if (el.dataset.feeamt) {
      state.fees[el.dataset.feeamt].amount = Number(el.value) || 0; save();
    } else if (el.id === 'course') {
      state.premaritalCourse = el.checked; save();
    }
  });

  document.addEventListener('input', e => {
    const el = e.target;
    if (el.dataset.note) { taskState(el.dataset.note).note = el.value; persistQuiet(); }
    else if (el.id === 'receipt') { state.receipt = el.value.trim(); persistQuiet(); }
    else if (el.id === 'nvc') { state.nvcCase = el.value.trim(); persistQuiet(); }
    else if (el.id === 'notes') { state.notes = el.value; persistQuiet(); }
  });
  function persistQuiet() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {} }

  document.addEventListener('click', e => {
    const el = e.target;
    if (el.dataset.evdel) {
      state.evidence = state.evidence.filter(x => x.id !== el.dataset.evdel); save();
    }
  });

  $('#evidence-form').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target.elements;
    if (!f.desc.value.trim()) return;
    state.evidence.push({ id: Date.now().toString(36), date: f.date.value, type: f.type.value, desc: f.desc.value.trim() });
    f.desc.value = '';
    save();
  });

  $('#export').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `visa-tracker-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  });

  $('#import').addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const data = JSON.parse(r.result);
        const base = defaultState();
        state = { ...base, ...data, dates: { ...base.dates, ...(data.dates || {}) }, fees: { ...base.fees, ...(data.fees || {}) } };
        save(); renderDates(); $('#notes').value = state.notes || '';
      } catch (err) { alert('That file isn\u2019t a valid tracker export.'); }
    };
    r.readAsText(file);
    e.target.value = '';
  });

  // ---------- init ----------
  $('#evidence-form').elements.date.value = new Date().toISOString().slice(0, 10);
  $('#notes').value = state.notes || '';
  $('#today').textContent = fmt(today());
  renderDates();
  renderLinks();
  render();
})();
