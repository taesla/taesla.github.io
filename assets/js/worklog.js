// 업무일지 목록. sealed.js 가 주 열쇠로 목록을 푼 뒤에 불러옴: 숫자 넷 → 하루 업무시간 막대 → 날짜별 글
(() => {
  const app = document.getElementById('worklog-app');
  const all = JSON.parse(document.getElementById('worklog-data').textContent || '[]');
  const BANDS = [['early', '이른 아침'], ['morning', '오전'], ['lunch', '점심'], ['afternoon', '오후'], ['overtime', '야근']];
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const toDate = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
  const toIso = (d) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
  const name = (d) => `${d.getMonth() + 1}월 ${d.getDate()}일 ${'일월화수목금토'[d.getDay()]}요일`;
  const time = (hours) => { const m = Math.round(hours * 60), h = Math.floor(m / 60); return [h && `${h}시간`, (m % 60 || !h) && `${m % 60}분`].filter(Boolean).join(' '); };
  const spent = (p) => p.hours?.total ?? BANDS.reduce((s, [k]) => s + (p.hours?.[k] || 0), 0);
  const sum = (list) => list.reduce((s, p) => s + spent(p), 0);

  // 날짜 글(그날 목차)과 작업 글을 나눔. 날짜 수와 시간은 날짜 글로만 셈
  const days = all.filter((p) => !p.part).sort((a, b) => b.date.localeCompare(a.date));
  const works = (date) => all.filter((p) => p.part && p.date === date).sort((a, b) => a.time.localeCompare(b.time) || a.part - b.part);
  if (!days.length) { app.innerHTML = '<p class="hx-empty">아직 올라온 업무일지가 없습니다.</p>'; return; }

  const today = toDate(toIso(new Date())), within = (n) => days.filter((p) => (today - toDate(p.date)) / 864e5 < n);
  const week = within(7), month = within(30);
  const tiles = [['기록한 날', `${days.length}일`], ['최근 7일 업무', time(sum(week))], ['최근 30일 하루 평균', month.length ? time(sum(month) / month.length) : '없음'],
    ['최근 30일 야근한 날', `${month.filter((p) => p.hours?.overtime > 0).length}일`]];

  // 하루 안은 시간대로 나눔. 작업 글이 없는 옛 날짜는 날짜 글 안의 작업 제목으로 채움
  const PARTS = ['이른 아침', '오전', '점심', '오후', '저녁'];
  const label = (title) => esc(title).replace(/^\[[^\]]+\]/, '<b>$&</b>');

  // 막대: 첫 기록이 있는 주의 월요일부터, 길어도 최근 6주
  const from = new Date(Math.max(toDate(days.at(-1).date), today - 41 * 864e5));
  from.setDate(from.getDate() - (from.getDay() + 6) % 7);
  const cols = [];
  for (const d = new Date(from); d <= today; d.setDate(d.getDate() + 1)) cols.push({ d: new Date(d), p: days.find((p) => p.date === toIso(d)) });
  const used = BANDS.filter(([k]) => cols.some((c) => c.p?.hours?.[k] > 0)), top = Math.max(10, 2 * Math.ceil(Math.max(...cols.map((c) => c.p ? spent(c.p) : 0)) / 2));
  const tip = ({ d, p }) => `<b class="head">${name(d)}</b>${p.hours?.start ? `<p>${p.hours.start}~${p.hours.end || ''}</p>` : ''}<dl>${used.filter(([k]) => p.hours?.[k] > 0).map(([k, label]) =>
    `<dt><i class="${k}"></i>${label}</dt><dd>${time(p.hours[k])}</dd>`).join('')}<dt>합계</dt><dd>${time(spent(p))}</dd></dl><p><a href="${p.url}">이날 업무일지 열기</a></p>`;
  const bar = (c) => `<li${c.d.getDay() === 1 ? ' class="mon"' : ''}>${c.p ? `<button type="button" class="tip" aria-label="${name(c.d)} ${time(spent(c.p))}">${used.map(([k]) =>
    c.p.hours?.[k] > 0 ? `<i class="${k}" style="--v:${c.p.hours[k]}"></i>` : '').join('')}<span class="tip-body">${tip(c)}</span></button>` : ''}<time>${c.d.getDay() === 1 ? `${c.d.getMonth() + 1}/${c.d.getDate()}` : c.d.getDate()}</time></li>`;
  const row = (p) => `<tr><td>${name(toDate(p.date))}</td>${used.map(([k]) => `<td>${p.hours?.[k] ? time(p.hours[k]) : ''}</td>`).join('')}<td>${time(spent(p))}</td></tr>`;

  const entry = (p) => {
    const own = works(p.date), d = toDate(p.date), list = own.length ? own : (p.sections || []).map((s) => ({ ...s, url: p.url }));
    return `<article class="wl-day"><header><h3><a href="${p.url}">${d.getDate()}일 ${'일월화수목금토'[d.getDay()]}요일</a></h3><p>${p.hours ? time(spent(p)) : ''}</p></header>${list.length
      ? `<dl>${PARTS.filter((b) => list.some((q) => q.band === b)).map((b) => `<div><dt>${b}</dt><dd><ol>${list.filter((q) => q.band === b).map((q) => `<li><a href="${q.url}">${label(q.title)}</a></li>`).join('')}</ol></dd></div>`).join('')}</dl>` : `<ol><li><a href="${p.url}">${esc(p.summary)}</a></li></ol>`}</article>`;
  };
  const months = [...new Set(days.map((p) => p.date.slice(0, 7)))].map((m, i) => {
    const list = days.filter((p) => p.date.startsWith(m));
    return `<details class="wl-month"${i ? '' : ' open'}><summary><h2>${m.slice(0, 4)}년 ${+m.slice(5)}월</h2><span>${list.length}일, ${time(sum(list))}</span></summary>${list.map(entry).join('')}</details>`;
  });

  app.innerHTML = `<div class="hx-tiles">${tiles.map(([k, v]) => `<div class="hx-tile"><div class="v">${v}</div><div class="k">${k}</div></div>`).join('')}</div>
    <section class="wl-hours" style="--top:${top}">
      <h2>하루 업무시간</h2><p class="key">${used.map(([k, label]) => `<span><i class="${k}"></i>${label}</span>`).join('')}</p>
      <div class="plot">${Array.from({ length: top / 2 + 1 }, (_, i) => i * 2).map((v) => `<span${v === 8 ? ' class="eight"' : ''} style="--y:${v}" data-v="${v === 8 ? '8시간' : v}"></span>`).join('')}<ol>${cols.map(bar).join('')}</ol></div>
      <details><summary>표로 보기</summary><div class="table"><table><thead><tr><th>날짜</th>${used.map(([, label]) => `<th>${label}</th>`).join('')}<th>합계</th></tr></thead><tbody>${days.filter((p) => cols.some((c) => c.p === p)).map(row).join('')}</tbody></table></div></details>
    </section>${months.join('')}`;
  window.Blog.enhance(app);
})();
