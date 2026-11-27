(() => {
  'use strict';
  const KEY = 'edutrack.v1';
  const palette = ['#596de7', '#26a987', '#e7a747', '#9b6cdb', '#e1797a', '#48a8c2'];
  const icons = ['⌘', '∑', '◈', '⌁', '✳', '◇'];
  const today = new Date();
  const isoToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const dateAgo = (days) => { const d = new Date(); d.setDate(d.getDate() - days); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
  const seed = {
    subjects: [
      { id: 's-web', name: 'Вебтехнології', teacher: 'Деркач А. С.' },
      { id: 's-math', name: 'Вища математика', teacher: 'Шевчук І. О.' },
      { id: 's-db', name: 'Бази даних', teacher: 'Галицький О. В.' },
      { id: 's-design', name: 'Вебдизайн', teacher: 'Струтинська О. В.' },
      { id: 's-eng', name: 'Англійська мова', teacher: 'Мельник Н. М.' }
    ],
    grades: [
      { id: 'g1', subjectId: 's-web', title: 'Практична робота № 4', type: 'Практична', score: 18, max: 20, date: dateAgo(1), note: 'Адаптивна верстка' },
      { id: 'g2', subjectId: 's-math', title: 'Самостійна робота', type: 'Самостійна', score: 16, max: 20, date: dateAgo(3), note: '' },
      { id: 'g3', subjectId: 's-db', title: 'Лабораторна робота № 2', type: 'Лабораторна', score: 19, max: 20, date: dateAgo(6), note: 'Запити SQL' },
      { id: 'g4', subjectId: 's-design', title: 'Макет інтерфейсу', type: 'Практична', score: 17, max: 20, date: dateAgo(9), note: '' },
      { id: 'g5', subjectId: 's-eng', title: 'Тест з граматики', type: 'Тест', score: 15, max: 20, date: dateAgo(14), note: '' },
      { id: 'g6', subjectId: 's-web', title: 'Контрольна робота № 1', type: 'Контрольна', score: 17, max: 20, date: dateAgo(22), note: '' },
      { id: 'g7', subjectId: 's-db', title: 'Тест з нормалізації', type: 'Тест', score: 18, max: 20, date: dateAgo(31), note: '' },
      { id: 'g8', subjectId: 's-design', title: 'Композиція і колір', type: 'Практична', score: 16, max: 20, date: dateAgo(43), note: '' },
      { id: 'g9', subjectId: 's-math', title: 'Модульна контрольна', type: 'Контрольна', score: 15, max: 20, date: dateAgo(57), note: '' },
      { id: 'g10', subjectId: 's-eng', title: 'Усний залік', type: 'Інше', score: 18, max: 20, date: dateAgo(70), note: '' }
    ]
  };
  let data = load();
  const $ = (id) => document.getElementById(id);
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const subjectFor = (id) => data.subjects.find(s => s.id === id);
  const average = (grades) => grades.length ? grades.reduce((n, g) => n + Number(g.score) / Number(g.max) * 100, 0) / grades.length : null;
  const fmt = (date) => date ? new Intl.DateTimeFormat('uk-UA', { day: '2-digit', month: 'short' }).format(new Date(`${date}T12:00:00`)).replace('.', '') : '—';
  const fullFmt = (date) => date ? new Intl.DateTimeFormat('uk-UA', { day: '2-digit', month: 'long', year: 'numeric' }).format(new Date(`${date}T12:00:00`)) : '—';
  const uid = () => `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

  function load() {
    try {
      const stored = localStorage.getItem(KEY);
      if (!stored) return structuredClone(seed);
      const parsed = JSON.parse(stored);
      if (!Array.isArray(parsed.subjects) || !Array.isArray(parsed.grades)) throw new Error('Invalid journal data');
      return parsed;
    } catch (err) {
      console.warn('EduTrack storage unavailable; using sample data.', err);
      return structuredClone(seed);
    }
  }
  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); }
    catch { toast('Не вдалося зберегти дані. Перевір доступ до сховища браузера.'); }
  }
  function toast(message) {
    const box = $('toast'); box.textContent = message; box.classList.add('show');
    clearTimeout(toast.timer); toast.timer = setTimeout(() => box.classList.remove('show'), 2600);
  }
  function subjectColor(subject) { return palette[Math.max(0, data.subjects.indexOf(subject)) % palette.length]; }
  function subjectIcon(subject) { return icons[Math.max(0, data.subjects.indexOf(subject)) % icons.length]; }
  function scoreClass(g) { const pct = Number(g.score) / Number(g.max); return pct >= .85 ? '' : pct >= .7 ? 'mid' : 'low'; }
  function gradeRows(grades, detailed = false) {
    if (!grades.length) return '';
    return grades.map(g => {
      const s = subjectFor(g.subjectId); if (!s) return '';
      const color = subjectColor(s);
      return `<tr><td><div class="course-cell"><i class="course-dot" style="background:${color}"></i><strong>${esc(s.name)}</strong></div></td><td>${esc(g.title)}</td><td>${fmt(g.date)}</td><td><span class="score-badge ${scoreClass(g)}">${esc(g.score)}<span style="opacity:.65">/${esc(g.max)}</span></span></td>${detailed ? `<td>${esc(g.note || '—')}</td>` : ''}<td><div class="row-actions"><button class="row-action" data-edit="${esc(g.id)}" title="Редагувати" aria-label="Редагувати оцінку">✎</button><button class="row-action" data-delete="${esc(g.id)}" title="Видалити" aria-label="Видалити оцінку">×</button></div></td></tr>`;
    }).join('');
  }
  function renderChart() {
    const months = [];
    for (let i = 4; i >= 0; i--) { const d = new Date(today.getFullYear(), today.getMonth() - i, 1); months.push({ year: d.getFullYear(), month: d.getMonth(), label: new Intl.DateTimeFormat('uk-UA', { month: 'short' }).format(d).replace('.', '') }); }
    const avgs = months.map(m => average(data.grades.filter(g => { const d = new Date(`${g.date}T12:00:00`); return d.getFullYear() === m.year && d.getMonth() === m.month; })));
    const has = avgs.some(v => v !== null);
    const W = 540, H = 163, left = 24, right = 20, top = 13, bottom = 24, plotH = H - top - bottom;
    const max = 100, min = 0;
    const pts = months.map((m, i) => ({ x: left + i * (W - left - right) / Math.max(1, months.length - 1), y: avgs[i] === null ? null : top + (max - avgs[i]) / (max - min) * plotH }));
    const segments = []; let segment = [];
    pts.forEach((p, i) => { if (p.y === null) { if (segment.length) segments.push(segment); segment = []; } else segment.push(p); });
    if (segment.length) segments.push(segment);
    const paths = segments.filter(s => s.length > 1).map(s => s.map((p,i)=>`${i?'L':'M'}${p.x},${p.y}`).join(' '));
    $('chart-box').innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Середній бал за місяцями">${[0, 1, 2].map(i => { const y = top + i * plotH / 2; return `<line class="chart-grid" x1="${left}" y1="${y}" x2="${W-right}" y2="${y}"/><text class="chart-label" x="0" y="${y+3}">${100-i*50}</text>`; }).join('')}<defs><linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#596de7" stop-opacity=".17"/><stop offset="1" stop-color="#596de7" stop-opacity="0"/></linearGradient></defs>${paths.map(path=>`<path class="chart-line" d="${path}"/>`).join('')}${pts.map(p => p.y === null ? '' : `<circle class="chart-point" cx="${p.x}" cy="${p.y}" r="4"/>`).join('')}${months.map((m,i) => `<text class="chart-label" text-anchor="middle" x="${pts[i].x}" y="${H-3}">${esc(m.label)}</text>`).join('')}</svg>`;
    const rangeStart = new Date(months[0].year, months[0].month, 1);
    const recentAverage = average(data.grades.filter(g => new Date(`${g.date}T12:00:00`) >= rangeStart));
    $('chart-average').textContent = recentAverage === null ? '—' : `${Math.round(recentAverage)}%`;
  }
  function renderSubjects() {
    const summaries = data.subjects.map(s => ({ s, grades: data.grades.filter(g => g.subjectId === s.id), avg: average(data.grades.filter(g => g.subjectId === s.id)) })).sort((a,b) => (b.avg ?? -1) - (a.avg ?? -1));
    $('overview-subjects').innerHTML = summaries.slice(0, 4).map(({s, grades, avg}) => `<div class="subject-row"><div class="subject-symbol" style="color:${subjectColor(s)};background:${subjectColor(s)}18">${subjectIcon(s)}</div><div><strong>${esc(s.name)}</strong><small>${grades.length} ${grades.length === 1 ? 'оцінка' : 'оцінок'}${s.teacher ? ` · ${esc(s.teacher)}` : ''}</small></div><div class="subject-average">${avg === null ? '—' : Math.round(avg)}%<span>середній</span></div></div>`).join('') || '<div class="empty-state"><strong>Додай дисципліну</strong></div>';
    $('subject-cards').innerHTML = summaries.map(({s, grades, avg}) => { const pct = Math.round(avg ?? 0); return `<article class="subject-card"><div class="subject-card-head"><div><h2>${esc(s.name)}</h2><p>${esc(s.teacher || 'Викладач не вказаний')}</p></div><span class="subject-badge" style="color:${subjectColor(s)};background:${subjectColor(s)}18">${subjectIcon(s)}</span></div><div class="subject-card-meta"><span>${grades.length} оцінок у журналі</span><strong>${avg === null ? '—' : `${pct}%`}</strong></div><div class="progress-track"><span style="width:${pct}%;background:${subjectColor(s)}"></span></div><div class="subject-card-foot"><span>${avg === null ? 'Поки немає результатів' : `Середній бал: ${Math.round(grades.reduce((a,g)=>a+Number(g.score),0)/grades.length*10)/10} / ${Math.round(grades.reduce((a,g)=>a+Number(g.max),0)/grades.length*10)/10}`}</span><button data-subject-delete="${esc(s.id)}" aria-label="Видалити дисципліну ${esc(s.name)}">Видалити ×</button></div></article>`; }).join('') || '<div class="panel empty-state"><div>▦</div><strong>Дисциплін поки немає</strong><span>Додай перший предмет, щоб почати.</span></div>';
    $('grade-filter').innerHTML = '<option value="all">Усі дисципліни</option>' + data.subjects.map(s => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join('');
    $('grade-subject').innerHTML = data.subjects.map(s => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join('');
  }
  function renderStats() {
    const avg = average(data.grades); $('stat-average').textContent = avg === null ? '—' : `${Math.round(avg)}%`;
    $('stat-grade-count').textContent = data.grades.length; $('nav-grade-count').textContent = data.grades.length;
    $('stat-subject-count').textContent = data.subjects.length;
    const best = data.grades.reduce((acc,g) => !acc || Number(g.score)/Number(g.max) > Number(acc.score)/Number(acc.max) ? g : acc, null);
    $('stat-highest').textContent = best ? `${best.score}/${best.max}` : '—';
    $('stat-highest-subject').textContent = best ? (subjectFor(best.subjectId)?.name || 'Дисципліна') : 'чекає на перший результат';
    renderChart();
  }
  function renderGrades() {
    const newest = [...data.grades].sort((a,b) => b.date.localeCompare(a.date));
    $('recent-grades').innerHTML = gradeRows(newest.slice(0, 5));
    const q = $('grade-search').value.trim().toLocaleLowerCase('uk'); const filter = $('grade-filter').value; const sort = $('grade-sort').value;
    let shown = newest.filter(g => { const s = subjectFor(g.subjectId); return s && (filter === 'all' || g.subjectId === filter) && (!q || `${s.name} ${g.title} ${g.type} ${g.note}`.toLocaleLowerCase('uk').includes(q)); });
    if (sort === 'oldest') shown.reverse();
    if (sort === 'high') shown.sort((a,b) => b.score/b.max - a.score/a.max);
    if (sort === 'low') shown.sort((a,b) => a.score/a.max - b.score/b.max);
    $('all-grades').innerHTML = gradeRows(shown, true);
    $('grades-empty').classList.toggle('hidden', shown.length !== 0);
  }
  function render() { renderSubjects(); renderStats(); renderGrades(); }
  function go(view) {
    const valid = ['overview', 'grades', 'subjects'].includes(view) ? view : 'overview';
    document.querySelectorAll('.view').forEach(el => el.classList.toggle('active', el.id === `view-${valid}`));
    document.querySelectorAll('.nav-link').forEach(el => el.classList.toggle('active', el.dataset.view === valid));
    $('breadcrumb-current').textContent = ({ overview: 'Огляд', grades: 'Усі оцінки', subjects: 'Дисципліни' })[valid];
    if (location.hash !== `#${valid}`) history.replaceState(null, '', `#${valid}`);
    $('sidebar').classList.remove('open'); $('sidebar-scrim').classList.remove('show');
  }
  function openGrade(id = null) {
    if (!data.subjects.length) { toast('Спочатку додай дисципліну.'); go('subjects'); return; }
    const g = data.grades.find(x => x.id === id);
    $('grade-id').value = g?.id || ''; $('grade-dialog-title').textContent = g ? 'Редагувати оцінку' : 'Нова оцінка';
    $('grade-subject').value = g?.subjectId || data.subjects[0].id; $('grade-title').value = g?.title || '';
    $('grade-score').value = g?.score ?? ''; $('grade-max').value = g?.max ?? 100; $('grade-type').value = g?.type || 'Практична';
    $('grade-date').value = g?.date || isoToday; $('grade-note').value = g?.note || '';
    $('grade-dialog').showModal();
  }
  function exportData() {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }); const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `edutrack-${isoToday}.json`; a.click(); URL.revokeObjectURL(url); toast('Копію даних завантажено.');
  }
  function removeGrade(id) {
    const g = data.grades.find(x => x.id === id); if (!g || !confirm(`Видалити оцінку «${g.title}»?`)) return;
    data.grades = data.grades.filter(x => x.id !== id); persist(); render(); toast('Оцінку видалено.');
  }

  document.querySelectorAll('[data-view]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); go(a.dataset.view); }));
  document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => go(b.dataset.go)));
  window.addEventListener('hashchange', () => go(location.hash.slice(1)));
  $('menu-toggle').addEventListener('click', () => { $('sidebar').classList.toggle('open'); $('sidebar-scrim').classList.toggle('show'); });
  $('sidebar-scrim').addEventListener('click', () => { $('sidebar').classList.remove('open'); $('sidebar-scrim').classList.remove('show'); });
  ['add-grade-top', 'add-grade-list'].forEach(id => $(id).addEventListener('click', () => openGrade()));
  $('add-subject').addEventListener('click', () => { $('subject-form').reset(); $('subject-dialog').showModal(); });
  $('cancel-grade').addEventListener('click', () => $('grade-dialog').close());
  $('cancel-subject').addEventListener('click', () => $('subject-dialog').close());
  $('grade-form').addEventListener('submit', e => {
    e.preventDefault(); const max = Number($('grade-max').value), score = Number($('grade-score').value);
    if (score > max || max <= 0) { toast('Бал має бути не більшим за максимум.'); return; }
    const id = $('grade-id').value || uid(); const old = data.grades.find(g => g.id === id);
    const grade = { id, subjectId: $('grade-subject').value, title: $('grade-title').value.trim(), type: $('grade-type').value, score, max, date: $('grade-date').value, note: $('grade-note').value.trim() };
    if (old) data.grades = data.grades.map(g => g.id === id ? grade : g); else data.grades.push(grade);
    persist(); render(); $('grade-dialog').close(); toast(old ? 'Зміни оцінки збережено.' : 'Оцінку додано.');
  });
  $('subject-form').addEventListener('submit', e => {
    e.preventDefault(); const name = $('subject-name').value.trim();
    if (data.subjects.some(s => s.name.toLocaleLowerCase('uk') === name.toLocaleLowerCase('uk'))) { toast('Така дисципліна вже є в журналі.'); return; }
    data.subjects.push({ id: uid(), name, teacher: $('subject-teacher').value.trim() }); persist(); render(); $('subject-dialog').close(); toast('Дисципліну додано.');
  });
  document.addEventListener('click', e => {
    const edit = e.target.closest('[data-edit]'); if (edit) openGrade(edit.dataset.edit);
    const del = e.target.closest('[data-delete]'); if (del) removeGrade(del.dataset.delete);
    const subjectDel = e.target.closest('[data-subject-delete]'); if (subjectDel) {
      const id = subjectDel.dataset.subjectDelete; const s = subjectFor(id); if (!s) return;
      if (data.grades.some(g => g.subjectId === id)) { toast('Спершу видали оцінки цієї дисципліни.'); return; }
      if (confirm(`Видалити дисципліну «${s.name}»?`)) { data.subjects = data.subjects.filter(x => x.id !== id); persist(); render(); toast('Дисципліну видалено.'); }
    }
  });
  ['grade-search', 'grade-filter', 'grade-sort'].forEach(id => $(id).addEventListener(id === 'grade-search' ? 'input' : 'change', renderGrades));
  $('export-data').addEventListener('click', exportData);
  $('reset-demo').addEventListener('click', () => { if (!confirm('Відновити початкові прикладові дані? Поточні записи буде замінено.')) return; data = structuredClone(seed); persist(); render(); go('overview'); toast('Прикладові дані відновлено.'); });
  $('today-label').textContent = new Intl.DateTimeFormat('uk-UA', { day: 'numeric', month: 'long' }).format(today);
  $('weekday-label').textContent = new Intl.DateTimeFormat('uk-UA', { weekday: 'long' }).format(today).toLocaleUpperCase('uk');
  $('date-long').textContent = new Intl.DateTimeFormat('uk-UA', { day: 'numeric', month: 'long' }).format(today).toLocaleUpperCase('uk');
  render(); go(location.hash.slice(1) || 'overview');
})();
