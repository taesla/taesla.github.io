/* Harness 탭: 로컬 PC(claude-sync) + claude.ai(예약 작업) 하네스를 접고 펼치는 트리로 그림 */
(function () {
  'use strict';
  var app = document.getElementById('harness-app');
  if (!app) return;
  if (typeof d3 === 'undefined') {
    app.innerHTML = '<p class="hx-empty">시각화 라이브러리를 불러오지 못했어요. 새로고침 해주세요.</p>';
    return;
  }
  var BASE = app.getAttribute('data-base') || '';
  var REDUCE = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var GROUPS = [
    { key: 'config', label: '설정', slot: 1, kinds: ['settings', 'hook'] },
    { key: 'ext', label: '확장', slot: 2, kinds: ['skill', 'agent', 'command', 'plugin', 'style'] },
    { key: 'link', label: '연결', slot: 3, kinds: ['mcp', 'connector', 'repo'] },
    { key: 'memory', label: '메모리·지침', slot: 4, kinds: ['memory'] },
    { key: 'project', label: '프로젝트', slot: 5, kinds: ['project'] },
    { key: 'record', label: '기록·자동화', slot: 6, kinds: ['session', 'misc', 'schedule'] },
    { key: 'root', label: '출처', slot: 7, kinds: ['pc', 'cloud', 'root'] }
  ];
  var KIND = {};
  GROUPS.forEach(function (g) { g.kinds.forEach(function (k) { KIND[k] = g; }); });
  function groupOf(kind) { return KIND[kind] || GROUPS[5]; }
  function colorVar(kind) { return 'var(--hx-s' + groupOf(kind).slot + ')'; }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function fetchJSON(url) {
    return fetch(url, { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });
  }
  function fmtTime(iso) {
    if (!iso) return '-';
    var d = new Date(iso);
    if (isNaN(d)) return iso;
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }

  Promise.all([
    fetchJSON(BASE + '/assets/harness/local.json'),
    fetchJSON(BASE + '/assets/harness/cloud.json')
  ]).then(function (res) {
    var local = res[0], cloud = res[1];
    app.innerHTML = '';
    if (!local && !cloud) {
      app.appendChild(el('p', 'hx-empty', '아직 하네스 데이터가 없어요.'));
      return;
    }
    render(local || {}, cloud || {});
  });

  function render(local, cloud) {
    var ls = local.stats || {}, cs = cloud.stats || {};
    var meta = el('p', 'hx-meta',
      '로컬 PC ' + (local.status === 'pending' ? '동기화 대기 중' : '갱신 ' + fmtTime(local.generated_at)) +
      ' · claude.ai 갱신 ' + fmtTime(cloud.generated_at));
    app.appendChild(meta);
    if (local.status === 'pending') {
      app.appendChild(el('div', 'hx-banner',
        '로컬 PC에 claude-sync를 설치하면 Claude Code 설정(CLAUDE.md, 훅, 스킬, 에이전트, MCP, 프로젝트 지침, 세션)이 여기 자동으로 채워져요.'));
    }

    var tiles = el('div', 'hx-tiles');
    [
      ['스킬', ls.skills], ['서브에이전트', ls.agents], ['슬래시 명령', ls.commands],
      ['훅 이벤트', ls.hook_events], ['MCP 서버', ls.mcp_servers], ['프로젝트 지침', ls.projects],
      ['세션 (최근 7일)', ls.sessions_recent7], ['Claude Code 메모리', ls.memory_files], ['claude.ai 메모리', cs.memory_files], ['예약 작업', cs.schedules]
    ].forEach(function (t) {
      var d = el('div', 'hx-tile');
      d.appendChild(el('div', 'v', t[1] == null ? '–' : String(t[1])));
      d.appendChild(el('div', 'k', t[0]));
      tiles.appendChild(d);
    });
    app.appendChild(tiles);

    var data = { name: 'Claude Harness · taesla', kind: 'root', children: [] };
    if (local.tree) data.children.push(local.tree);
    if (cloud.tree) data.children.push(cloud.tree);
    renderTree(data);

    if (local.activity_14d && local.activity_14d.length) renderSessions(local.activity_14d);

    var changes = [];
    (local.changes || []).forEach(function (c) { changes.push({ time: c.time, src: '로컬', groups: c.groups }); });
    (cloud.changes || []).forEach(function (c) { changes.push({ time: c.time, src: 'claude.ai', groups: c.groups }); });
    changes.sort(function (a, b) { return a.time < b.time ? 1 : -1; });
    if (changes.length) {
      app.appendChild(el('div', 'hx-h', '최근 변경'));
      var ul = el('ul', 'hx-changes');
      changes.slice(0, 12).forEach(function (c) {
        var li = el('li');
        li.appendChild(el('time', null, fmtTime(c.time)));
        li.appendChild(el('span', 'src', c.src));
        li.appendChild(document.createTextNode((c.groups || []).join(', ')));
        ul.appendChild(li);
      });
      app.appendChild(ul);
    }
  }

  function renderTree(data) {
    var controls = el('div', 'hx-controls');
    var levels = [['접기', 1], ['개요', 2], ['자세히', 3], ['전체', 99]];
    var btns = [];
    levels.forEach(function (lv) {
      var b = el('button', 'hx-btn', lv[0]);
      b.type = 'button';
      b.setAttribute('aria-pressed', lv[1] === 2 ? 'true' : 'false');
      b.addEventListener('click', function () {
        btns.forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true');
        showTree(true);
        setDepth(lv[1]);
        update(hroot);
      });
      btns.push(b);
      controls.appendChild(b);
    });
    controls.appendChild(el('span', 'hx-sep'));
    var textBtn = el('button', 'hx-btn', '텍스트 트리');
    textBtn.type = 'button';
    textBtn.setAttribute('aria-pressed', 'false');
    var copyBtn = el('button', 'hx-btn', '복사');
    copyBtn.type = 'button';
    copyBtn.hidden = true;
    controls.appendChild(textBtn);
    controls.appendChild(copyBtn);
    app.appendChild(controls);

    var legend = el('div', 'hx-legend');
    var used = {};
    (function walk(n) { used[groupOf(n.kind).key] = true; (n.children || []).forEach(walk); })(data);
    GROUPS.forEach(function (g) {
      if (!used[g.key]) return;
      var s = el('span');
      var dot = el('i');
      dot.style.background = 'var(--hx-s' + g.slot + ')';
      s.appendChild(dot);
      s.appendChild(document.createTextNode(g.label));
      legend.appendChild(s);
    });
    app.appendChild(legend);

    var wrap = el('div', 'hx-scroll');
    app.appendChild(wrap);
    var pre = el('pre', 'hx-pre');
    pre.hidden = true;
    pre.textContent = asciiTree(data);
    app.appendChild(pre);

    function showTree(on) {
      wrap.hidden = !on;
      pre.hidden = on;
      copyBtn.hidden = on;
      textBtn.setAttribute('aria-pressed', on ? 'false' : 'true');
    }
    textBtn.addEventListener('click', function () { showTree(!wrap.hidden ? false : true); });
    copyBtn.addEventListener('click', function () {
      if (navigator.clipboard) navigator.clipboard.writeText(pre.textContent).then(function () {
        copyBtn.textContent = '복사됨';
        setTimeout(function () { copyBtn.textContent = '복사'; }, 1500);
      });
    });

    var dx = 26, dy = 215;
    var margin = { top: 18, right: 280, bottom: 18, left: 20 };
    var hroot = d3.hierarchy(data);
    var uid = 0;
    hroot.descendants().forEach(function (d) { d.id = ++uid; d._children = d.children; });
    hroot.x0 = 0; hroot.y0 = 0;
    function setDepth(n) { hroot.each(function (d) { d.children = d.depth < n ? d._children : null; }); }
    setDepth(2);

    var layout = d3.tree().nodeSize([dx, dy]);
    var diagonal = d3.linkHorizontal().x(function (d) { return d.y; }).y(function (d) { return d.x; });
    var svg = d3.select(wrap).append('svg')
      .attr('role', 'img')
      .attr('aria-label', 'Claude 하네스 구조 트리. 동그라미를 누르면 하위 항목을 펼치거나 접어요.');
    var gLink = svg.append('g').attr('class', 'hx-links');
    var gNode = svg.append('g').attr('class', 'hx-nodes');

    function toggle(d) {
      if (!d._children) return;
      d.children = d.children ? null : d._children;
      update(d);
    }

    function update(source) {
      layout(hroot);
      var nodes = hroot.descendants().reverse();
      var links = hroot.links();
      var top = Infinity, bottom = -Infinity, maxY = 0;
      hroot.each(function (n) {
        if (n.x < top) top = n.x;
        if (n.x > bottom) bottom = n.x;
        if (n.y > maxY) maxY = n.y;
      });
      var height = bottom - top + margin.top + margin.bottom;
      var width = maxY + margin.left + margin.right;
      svg.attr('width', width).attr('height', height)
        .attr('viewBox', [-margin.left, top - margin.top, width, height].join(' '));

      var t = svg.transition().duration(REDUCE ? 0 : 250);

      var node = gNode.selectAll('g.hx-node').data(nodes, function (d) { return d.id; });
      var enter = node.enter().append('g')
        .attr('transform', 'translate(' + source.y0 + ',' + source.x0 + ')')
        .attr('fill-opacity', 0).attr('stroke-opacity', 0)
        .style('--gc', function (d) { return colorVar(d.data.kind); })
        .on('click', function (ev, d) { toggle(d); })
        .on('keydown', function (ev, d) {
          if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); toggle(d); }
        });
      enter.append('circle').attr('r', 5.5);
      enter.append('title').text(function (d) { return d.data.name + (d.data.note ? ' — ' + d.data.note : ''); });
      var text = enter.append('text').attr('dy', '0.32em').attr('x', 11);
      text.append('tspan').attr('class', 'hx-name').text(function (d) { return d.data.name; });
      text.append('tspan').attr('class', 'hx-note').attr('dx', 7).text(function (d) { return d.data.note || ''; });
      text.append('tspan').attr('class', 'hx-more').attr('dx', 6);

      var all = node.merge(enter);
      all.attr('class', function (d) {
        var c = 'hx-node';
        if (d._children) c += ' hx-has' + (d.children ? '' : ' hx-collapsed');
        else c += ' hx-leaf';
        return c;
      })
        .attr('tabindex', function (d) { return d._children ? 0 : null; })
        .attr('role', function (d) { return d._children ? 'button' : null; })
        .attr('aria-expanded', function (d) { return d._children ? String(!!d.children) : null; });
      all.select('circle').attr('r', function (d) { return d._children ? 5.5 : 4; });
      all.select('tspan.hx-more').text(function (d) {
        return d._children && !d.children ? '▸ ' + d._children.length : '';
      });
      all.transition(t)
        .attr('transform', function (d) { return 'translate(' + d.y + ',' + d.x + ')'; })
        .attr('fill-opacity', 1).attr('stroke-opacity', 1);
      node.exit().transition(t).remove()
        .attr('transform', 'translate(' + source.y + ',' + source.x + ')')
        .attr('fill-opacity', 0).attr('stroke-opacity', 0);

      var link = gLink.selectAll('path').data(links, function (d) { return d.target.id; });
      var linkEnter = link.enter().append('path').attr('d', function () {
        var o = { x: source.x0, y: source.y0 };
        return diagonal({ source: o, target: o });
      });
      link.merge(linkEnter).transition(t).attr('d', diagonal);
      link.exit().transition(t).remove().attr('d', function () {
        var o = { x: source.x, y: source.y };
        return diagonal({ source: o, target: o });
      });

      hroot.eachBefore(function (d) { d.x0 = d.x; d.y0 = d.y; });
    }
    update(hroot);
  }

  function asciiTree(n) {
    function label(x) { return x.name + (x.note ? '  · ' + x.note : ''); }
    var lines = [label(n)];
    (function walk(node, prefix) {
      var kids = node.children || [];
      kids.forEach(function (c, i) {
        var last = i === kids.length - 1;
        lines.push(prefix + (last ? '└── ' : '├── ') + label(c));
        walk(c, prefix + (last ? '    ' : '│   '));
      });
    })(n, '');
    return lines.join('\n');
  }

  /* 최근 14일 Claude Code 세션 수: 단일 계열 막대 + 호버 툴팁 */
  function renderSessions(rows) {
    app.appendChild(el('div', 'hx-h', '최근 14일 Claude Code 세션'));
    var box = el('div', 'hx-chart');
    app.appendChild(box);
    var tip = el('div', 'hx-tip');
    tip.hidden = true;
    box.appendChild(tip);
    var W = 640, H = 150, m = { top: 12, right: 8, bottom: 22, left: 28 };
    var x = d3.scaleBand().domain(rows.map(function (r) { return r.date; })).range([m.left, W - m.right]).padding(0.25);
    var maxV = Math.max(3, d3.max(rows, function (r) { return r.sessions; }) || 0);
    var y = d3.scaleLinear().domain([0, maxV]).nice().range([H - m.bottom, m.top]);
    var yt = y.ticks(3).filter(function (v) { return Math.round(v) === v; });
    var svg = d3.select(box).append('svg').attr('viewBox', '0 0 ' + W + ' ' + H)
      .attr('role', 'img').attr('aria-label', '최근 14일 동안 하루별 Claude Code 세션 수 막대그래프');
    svg.append('g').attr('class', 'grid').selectAll('line').data(yt).enter().append('line')
      .attr('x1', m.left).attr('x2', W - m.right).attr('y1', y).attr('y2', y);
    svg.append('g').attr('class', 'axis').attr('transform', 'translate(' + m.left + ',0)')
      .call(d3.axisLeft(y).tickValues(yt).tickFormat(d3.format('d')).tickSize(0).tickPadding(6)).call(function (g) { g.select('.domain').remove(); });
    svg.append('g').attr('class', 'axis').attr('transform', 'translate(0,' + (H - m.bottom) + ')')
      .call(d3.axisBottom(x).tickSize(0).tickPadding(6).tickFormat(function (d, i) {
        return i % 2 === 0 || i === rows.length - 1 ? d.slice(5).replace('-', '/') : '';
      })).call(function (g) { g.select('.domain').remove(); });
    var bw = Math.min(x.bandwidth(), 22);
    var col = svg.append('g').selectAll('g').data(rows).enter().append('g').attr('class', 'col');
    col.append('path').attr('fill', 'var(--hx-s1)').attr('d', function (r) {
      var h = y(0) - y(r.sessions), x0 = x(r.date) + (x.bandwidth() - bw) / 2;
      if (h <= 0) return '';
      var rr = Math.min(4, h, bw / 2);
      return 'M' + x0 + ',' + y(0) + 'V' + (y(r.sessions) + rr) + 'Q' + x0 + ',' + y(r.sessions) + ' ' + (x0 + rr) + ',' + y(r.sessions) +
        'H' + (x0 + bw - rr) + 'Q' + (x0 + bw) + ',' + y(r.sessions) + ' ' + (x0 + bw) + ',' + (y(r.sessions) + rr) + 'V' + y(0) + 'Z';
    });
    col.append('rect').attr('class', 'hit').attr('x', function (r) { return x(r.date); }).attr('y', m.top)
      .attr('width', x.bandwidth()).attr('height', H - m.top - m.bottom)
      .on('mouseenter', function (ev, r) {
        tip.innerHTML = '';
        tip.appendChild(el('div', 't', r.date));
        tip.appendChild(el('div', 'r', '세션 ' + r.sessions + '개'));
        tip.hidden = false;
        var b = box.getBoundingClientRect(), xb = this.getBoundingClientRect();
        tip.style.left = Math.min(xb.left - b.left, b.width - 160) + 'px';
        tip.style.top = '0px';
      })
      .on('mouseleave', function () { tip.hidden = true; });
  }
})();
