/* Worklog 탭: 시간대별 업무시간 막대(누적) + 표 보기 + 연·월·일 글 트리 */
(function () {
  'use strict';
  var app = document.getElementById('worklog-app');
  var src = document.getElementById('worklog-data');
  if (!app) return;
  var posts = [];
  try { posts = JSON.parse(src ? src.textContent : '[]') || []; } catch (e) { posts = []; }
  posts = posts.filter(function (p) { return p && p.date; })
    .sort(function (a, b) { return a.date < b.date ? -1 : 1; });
  // 날짜 글(그날 목차)과 그 아래 작업별 글을 나눔. 날짜 수·업무시간은 날짜 글로만 셈
  var parts = {};
  posts.filter(function (p) { return p.part; }).forEach(function (p) { (parts[p.date] = parts[p.date] || []).push(p); });
  posts = posts.filter(function (p) { return !p.part; });
  app.innerHTML = '';

  var WD = '일월화수목금토';
  var SERIES = [
    { key: 'early', label: '이른 아침', slot: 1 },
    { key: 'morning', label: '오전', slot: 2 },
    { key: 'afternoon', label: '오후', slot: 3 },
    { key: 'overtime', label: '야근', slot: 4 }
  ];

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function num(v) { v = parseFloat(v); return isFinite(v) ? v : 0; }
  function total(h) {
    if (!h) return 0;
    if (h.total != null) return num(h.total);
    return SERIES.reduce(function (s, x) { return s + num(h[x.key]); }, 0);
  }
  function fmtH(v) {
    var m = Math.round(v * 60), hh = Math.floor(m / 60), mm = m % 60;
    return hh ? hh + '시간' + (mm ? ' ' + mm + '분' : '') : mm + '분';
  }
  function iso(d) {
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }
  function parse(s) { var a = s.split('-'); return new Date(+a[0], +a[1] - 1, +a[2]); }
  function label(s) { var d = parse(s); return (d.getMonth() + 1) + '/' + d.getDate() + ' (' + WD[d.getDay()] + ')'; }

  if (!posts.length) {
    app.appendChild(el('p', 'hx-empty', '아직 올라온 업무일지가 없어요. 첫 기록은 퇴근 후 자동으로 정리돼서 올라와요.'));
    return;
  }

  /* 숫자 타일 */
  var today = new Date(); today.setHours(0, 0, 0, 0);
  function within(p, days) { return (today - parse(p.date)) / 864e5 < days; }
  var last7 = posts.filter(function (p) { return within(p, 7); });
  var last30 = posts.filter(function (p) { return within(p, 30); });
  var tiles = el('div', 'hx-tiles');
  [
    ['기록한 날', posts.length + '일'],
    ['최근 7일 업무', fmtH(last7.reduce(function (s, p) { return s + total(p.hours); }, 0))],
    ['최근 30일 하루 평균', last30.length ? fmtH(last30.reduce(function (s, p) { return s + total(p.hours); }, 0) / last30.length) : '–'],
    ['최근 30일 야근', last30.filter(function (p) { return p.hours && num(p.hours.overtime) > 0; }).length + '일']
  ].forEach(function (t) {
    var d = el('div', 'hx-tile');
    d.appendChild(el('div', 'v', t[1]));
    d.appendChild(el('div', 'k', t[0]));
    tiles.appendChild(d);
  });
  app.appendChild(tiles);

  /* 누적 막대: 최근 6주 */
  if (typeof d3 !== 'undefined') renderChart();

  /* 글 트리 */
  app.appendChild(el('div', 'hx-h', '기록 트리'));
  var byYear = {};
  posts.slice().reverse().forEach(function (p) {
    var y = p.date.slice(0, 4), m = p.date.slice(5, 7);
    byYear[y] = byYear[y] || {};
    (byYear[y][m] = byYear[y][m] || []).push(p);
  });
  var tree = el('ul', 'hx-ftree');
  Object.keys(byYear).sort().reverse().forEach(function (y, yi) {
    var yli = el('li'), yd = el('details'), ys = el('summary');
    var ycount = 0;
    Object.keys(byYear[y]).forEach(function (m) { ycount += byYear[y][m].length; });
    ys.textContent = y + '년 · ' + ycount + '일';
    yd.appendChild(ys);
    if (yi === 0) yd.open = true;
    var mul = el('ul');
    Object.keys(byYear[y]).sort().reverse().forEach(function (m, mi) {
      var mli = el('li'), md = el('details'), ms = el('summary');
      var hrs = byYear[y][m].reduce(function (s, p) { return s + total(p.hours); }, 0);
      ms.textContent = (+m) + '월 · ' + byYear[y][m].length + '일 · ' + fmtH(hrs);
      md.appendChild(ms);
      if (yi === 0 && mi === 0) md.open = true;
      var dul = el('ul');
      byYear[y][m].forEach(function (p) {
        var li = el('li');
        li.appendChild(el('span', 'd', label(p.date)));
        var a = el('a', null, p.title);
        a.href = p.url;
        li.appendChild(a);
        if (p.hours) li.appendChild(el('span', 'h', fmtH(total(p.hours))));
        if (parts[p.date]) {
          var pul = el('ul');
          parts[p.date].sort(function (a, b) { return a.part - b.part; }).forEach(function (q) {
            var qli = el('li'), qa = el('a', null, q.title);
            qa.href = q.url;
            qli.appendChild(qa);
            pul.appendChild(qli);
          });
          li.appendChild(pul);
        }
        dul.appendChild(li);
      });
      md.appendChild(dul);
      mli.appendChild(md);
      mul.appendChild(mli);
    });
    yd.appendChild(mul);
    yli.appendChild(yd);
    tree.appendChild(yli);
  });
  app.appendChild(tree);

  function renderChart() {
    var head = el('div', 'hx-controls');
    head.appendChild(el('div', 'hx-h', '최근 6주 업무시간'));
    head.lastChild.style.margin = '0';
    head.appendChild(el('span', 'hx-sep'));
    var tableBtn = el('button', 'hx-btn', '표로 보기');
    tableBtn.type = 'button';
    tableBtn.setAttribute('aria-pressed', 'false');
    head.appendChild(tableBtn);
    app.appendChild(head);

    var legend = el('div', 'hx-legend');
    SERIES.forEach(function (s) {
      var sp = el('span'), dot = el('i');
      dot.style.background = 'var(--hx-s' + s.slot + ')';
      dot.style.borderRadius = '2px';
      sp.appendChild(dot);
      sp.appendChild(document.createTextNode(s.label));
      legend.appendChild(sp);
    });
    app.appendChild(legend);

    var days = [];
    for (var i = 41; i >= 0; i--) { var d = new Date(today); d.setDate(d.getDate() - i); days.push(iso(d)); }
    var map = {};
    posts.forEach(function (p) { map[p.date] = p; });
    var rows = days.map(function (ds) {
      var p = map[ds], h = (p && p.hours) || {};
      var r = { date: ds, post: p || null };
      SERIES.forEach(function (s) { r[s.key] = num(h[s.key]); });
      r.total = p ? total(p.hours) : 0;
      return r;
    });

    var box = el('div', 'hx-chart');
    app.appendChild(box);
    var tip = el('div', 'hx-tip');
    tip.hidden = true;
    box.appendChild(tip);
    function drawChart() {
      // 화면 폭에 맞춰 다시 그려서 모바일에서도 글자가 11px로 보이게
      var W = Math.max(300, Math.round(box.clientWidth || 720)), H = W < 520 ? 200 : 240;
      var narrow = W < 520, m = { top: 14, right: 10, bottom: 24, left: 34 };
      d3.select(box).select('svg').remove();
      tip.hidden = true;
      var x = d3.scaleBand().domain(days).range([m.left, W - m.right]).padding(0.22);
      var maxV = Math.max(10, d3.max(rows, function (r) { return r.total; }) || 0);
      var y = d3.scaleLinear().domain([0, maxV]).nice().range([H - m.bottom, m.top]);
      var svg = d3.select(box).append('svg').attr('viewBox', '0 0 ' + W + ' ' + H)
        .attr('role', 'img').attr('aria-label', '최근 6주 하루별 업무시간 누적 막대그래프 (이른 아침, 오전, 오후, 야근)');
      svg.append('g').attr('class', 'grid').selectAll('line').data(y.ticks(5)).enter().append('line')
        .attr('x1', m.left).attr('x2', W - m.right).attr('y1', y).attr('y2', y);
      svg.append('line').attr('class', 'ref').attr('x1', m.left).attr('x2', W - m.right).attr('y1', y(8)).attr('y2', y(8));
      svg.append('text').attr('class', 'ref-label').attr('x', W - m.right).attr('y', y(8) - 4).attr('text-anchor', 'end').text('8시간');
      svg.append('g').attr('class', 'axis').attr('transform', 'translate(' + m.left + ',0)')
        .call(d3.axisLeft(y).ticks(5).tickSize(0).tickPadding(6).tickFormat(function (v) { return v + 'h'; }))
        .call(function (g) { g.select('.domain').remove(); });
      svg.append('g').attr('class', 'axis').attr('transform', 'translate(0,' + (H - m.bottom) + ')')
        .call(d3.axisBottom(x).tickSize(0).tickPadding(6).tickFormat(function (ds) {
          var d = parse(ds);
          if (d.getDay() !== 1) return '';
          // 좁은 화면은 2주 간격으로만 날짜 표시
          if (narrow && days.indexOf(ds) % 14 > 6) return '';
          return (d.getMonth() + 1) + '/' + d.getDate();
        }))
        .call(function (g) { g.select('.domain').remove(); });

      var bw = Math.min(x.bandwidth(), 16);
      var col = svg.append('g').selectAll('g').data(rows).enter().append('g').attr('class', 'col');
      col.each(function (r) {
        var g = d3.select(this), y0 = 0, x0 = x(r.date) + (x.bandwidth() - bw) / 2;
        var segs = SERIES.filter(function (s) { return r[s.key] > 0; });
        segs.forEach(function (s, i) {
          var y1 = y0 + r[s.key], top = y(y1), bot = y(y0), h = bot - top;
          var isTop = i === segs.length - 1, rr = isTop ? Math.min(4, h, bw / 2) : 0;
          var dpath = 'M' + x0 + ',' + bot + 'V' + (top + rr) +
            (rr ? 'Q' + x0 + ',' + top + ' ' + (x0 + rr) + ',' + top + 'H' + (x0 + bw - rr) + 'Q' + (x0 + bw) + ',' + top + ' ' + (x0 + bw) + ',' + (top + rr)
                : 'H' + (x0 + bw)) + 'V' + bot + 'Z';
          g.append('path').attr('class', 'seg').attr('d', dpath).attr('fill', 'var(--hx-s' + s.slot + ')')
            .attr('stroke', 'var(--hx-surface)').attr('stroke-width', i ? 1 : 0);
          y0 = y1;
        });
      });
      col.append('rect').attr('class', 'hit')
        .attr('x', function (r) { return x(r.date); }).attr('y', m.top)
        .attr('width', x.bandwidth()).attr('height', H - m.top - m.bottom)
        .on('mouseenter', function (ev, r) {
          tip.innerHTML = '';
          tip.appendChild(el('div', 't', label(r.date)));
          if (!r.post) {
            tip.appendChild(el('div', 'r', '기록 없음'));
          } else {
            if (r.post.hours && r.post.hours.start) tip.appendChild(el('div', 'r', r.post.hours.start + ' – ' + (r.post.hours.end || '')));
            SERIES.slice().reverse().forEach(function (s) {
              if (!r[s.key]) return;
              var row = el('div', 'r'), k = el('span'), dot = el('i');
              dot.style.background = 'var(--hx-s' + s.slot + ')';
              k.appendChild(dot);
              k.appendChild(document.createTextNode(s.label));
              row.appendChild(k);
              row.appendChild(el('span', null, fmtH(r[s.key])));
              tip.appendChild(row);
            });
            var tr = el('div', 'r');
            tr.appendChild(el('span', null, '합계'));
            tr.appendChild(el('span', null, fmtH(r.total)));
            tr.style.fontWeight = '600';
            tip.appendChild(tr);
          }
          tip.hidden = false;
          var b = box.getBoundingClientRect(), xb = this.getBoundingClientRect();
          tip.style.left = Math.max(0, Math.min(xb.left - b.left + xb.width + 6, b.width - 170)) + 'px';
          tip.style.top = '0px';
        })
        .on('mouseleave', function () { tip.hidden = true; })
        .on('click', function (ev, r) { if (r.post) window.location.href = r.post.url; });
    }
    drawChart();
    var lastW = box.clientWidth, rt = null;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () {
        if (box.hidden || Math.abs(box.clientWidth - lastW) < 8) return;
        lastW = box.clientWidth;
        drawChart();
      }, 150);
    });

    var table = el('table', 'hx-table');
    table.hidden = true;
    var thead = el('tr');
    ['날짜'].concat(SERIES.map(function (s) { return s.label; }), ['합계']).forEach(function (h) { thead.appendChild(el('th', null, h)); });
    table.appendChild(thead);
    rows.filter(function (r) { return r.post; }).reverse().forEach(function (r) {
      var tr = el('tr');
      tr.appendChild(el('td', null, label(r.date)));
      SERIES.forEach(function (s) { tr.appendChild(el('td', null, r[s.key] ? fmtH(r[s.key]) : '–')); });
      tr.appendChild(el('td', null, fmtH(r.total)));
      table.appendChild(tr);
    });
    app.appendChild(table);
    tableBtn.addEventListener('click', function () {
      var on = table.hidden;
      table.hidden = !on;
      box.hidden = on;
      if (!on && Math.abs(box.clientWidth - lastW) >= 8) { lastW = box.clientWidth; drawChart(); }
      tableBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      tableBtn.textContent = on ? '차트로 보기' : '표로 보기';
    });
  }
})();
