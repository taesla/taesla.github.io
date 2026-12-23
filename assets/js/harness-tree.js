/* Harness 탭: 로컬 PC(claude-sync) + claude.ai(예약 작업) 하네스를 접고 펼치는 트리로 그림
   - 끌어서 이동, Ctrl+휠로 확대·축소, 맞춤·전체 화면. 좁은 화면에서는 접고 펼치는 목록
   - 항목마다 키워드 한 줄 + 마우스를 올리면 1~2줄 설명 카드 */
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
  var NARROW = window.matchMedia && window.matchMedia('(max-width: 760px)').matches;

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

  /* ── 설명 사전: [키워드, 1~2줄 설명] ── */
  var D = {
    'Claude Harness · taesla': ['전체 구조', 'Claude를 어떻게 쓰고 있는지 한 트리로 묶었어요. 한 가지는 로컬 PC의 Claude Code, 다른 가지는 claude.ai 계정이에요.'],
    '로컬 PC · Claude Code': ['터미널 코딩 에이전트', 'PC 터미널에서 코드를 읽고 고치고 실행하는 Claude Code의 설정·메모리·기록이에요. 바뀌면 1~2분 안에 자동 반영돼요.'],
    'claude.ai 계정': ['웹·앱 Claude', '웹·모바일 앱에서 쓰는 Claude의 메모리, 연결된 앱(커넥터), 예약 작업이에요. 매일 새벽 자동 갱신돼요.'],
    'CLAUDE.md': ['전역 지침', '모든 프로젝트에 공통으로 적용되는 규칙이에요. Claude Code가 세션을 시작할 때마다 읽고 말투·작업 방식을 맞춰요.'],
    'CLAUDE.local.md': ['개인용 지침', '이 프로젝트에서 나만 쓰는 지침이에요. 팀과 공유하지 않아요.'],
    'AGENTS.md': ['에이전트 공용 지침', '여러 AI 코딩 도구가 같이 읽는 프로젝트 지침이에요.'],
    '.mcp.json': ['프로젝트 MCP', '이 프로젝트에서만 쓰는 외부 도구(MCP 서버) 연결 설정이에요.'],
    '.claude/': ['프로젝트 전용 설정', '이 프로젝트에서만 쓰는 설정·에이전트·명령·훅 모음이에요.'],
    'settings.json': ['사용자 설정', 'Claude Code의 기본 설정 파일이에요. 모델, 권한, 훅, 상태줄, 환경변수를 정해요.'],
    'settings.local.json': ['이 PC 전용 설정', '이 PC에서만 쓰는 개인 설정이에요. 주로 미리 허용해 둔 명령 목록이 들어 있어요.'],
    'hooks': ['자동 실행 연결', '특정 순간(메시지 보낼 때, 도구 실행 전후, 응답 끝날 때)에 스크립트를 자동으로 실행하도록 연결해요.'],
    'UserPromptSubmit': ['메시지 보낼 때', '내가 메시지를 보내는 순간 실행돼요. 요청을 검사하거나 필요한 맥락을 덧붙일 때 써요.'],
    'PreToolUse': ['도구 실행 전', 'Claude가 명령·파일 수정 같은 도구를 쓰기 직전에 실행돼요. 위험한 작업을 막거나 검사할 때 써요.'],
    'PostToolUse': ['도구 실행 후', '도구를 쓴 직후에 실행돼요. 결과 검사, 자동 포맷, 로그 남기기에 써요.'],
    'Stop': ['응답 끝날 때', 'Claude가 답변을 마칠 때 실행돼요. 마무리 점검이나 알림에 써요.'],
    'SubagentStop': ['하위 작업 끝날 때', '서브에이전트가 맡은 일을 끝낼 때 실행돼요.'],
    'SessionStart': ['세션 시작', '새 세션을 열 때 실행돼요. 필요한 맥락을 미리 불러올 때 써요.'],
    'SessionEnd': ['세션 종료', '세션을 닫을 때 실행돼요. 정리 작업에 써요.'],
    'Notification': ['알림', 'Claude가 입력을 기다리는 등 알림을 보낼 때 실행돼요.'],
    'PreCompact': ['대화 압축 전', '긴 대화를 요약·압축하기 직전에 실행돼요.'],
    'permissions': ['권한 규칙', '명령·파일 접근을 자동 허용(allow)·물어보기(ask)·차단(deny)으로 나눠 둔 규칙이에요.'],
    'statusLine': ['하단 상태줄', '터미널 아래 상태줄을 사용자 스크립트로 그려요. 예: 사용량·모델 표시.'],
    'env': ['환경변수', 'Claude Code를 실행할 때 넣는 환경변수예요. 값은 공개하지 않아요.'],
    '기타 설정': ['그 밖의 설정 키', '위에 따로 표시하지 않은 Claude Code 설정 항목들이에요.'],
    'enabledPlugins': ['켜둔 플러그인', '설치한 플러그인 중 지금 켜져 있는 것들이에요.'],
    'includeCoAuthoredBy': ['커밋 공동 작성자', 'git 커밋에 Claude를 공동 작성자로 적을지 정해요.'],
    'attribution': ['출처 표기', '커밋·PR에 붙는 Claude 출처 문구를 정해요.'],
    'theme': ['화면 테마', '터미널 화면의 색 테마예요.'],
    'autoMemoryDirectory': ['자동 메모리 위치', 'Claude Code가 스스로 쌓는 메모리 파일을 저장할 폴더예요.'],
    'cleanupPeriodDays': ['기록 보관 기간', '오래된 세션 기록을 며칠 뒤에 지울지 정해요.'],
    '스킬 (skills/)': ['작업별 노하우', '특정 작업을 잘하는 방법을 담은 지침 묶음이에요. 필요할 때 Claude가 불러와서 그대로 따라요.'],
    '서브에이전트 (agents/)': ['전문 하위 에이전트', '특정 역할(리뷰어, 조사원 등)을 맡겨서 따로 일하게 하는 에이전트 정의예요.'],
    '슬래시 명령 (commands/)': ['단축 명령', '/이름 으로 불러 쓰는 자주 쓰는 요청 모음이에요.'],
    '출력 스타일 (output-styles/)': ['답변 스타일', 'Claude Code 답변의 말투·형식을 바꾸는 스타일 정의예요.'],
    '훅 스크립트 (hooks/)': ['훅이 실행하는 파일', '훅 연결이 실제로 실행하는 스크립트 파일들이에요.'],
    '플러그인 (plugins/)': ['확장 패키지', '스킬·명령·훅·MCP를 한 번에 묶어 설치하는 확장 패키지예요.'],
    '마켓플레이스': ['플러그인 저장소', '플러그인을 찾아 설치하는 저장소 목록이에요.'],
    'MCP 서버': ['외부 도구 연결', 'MCP 표준으로 외부 도구·서비스를 Claude에 연결한 서버들이에요.'],
    'Claude Code 메모리 (memory/)': ['자동 장기 메모리', 'Claude Code가 작업하면서 스스로 남기는 메모예요. 피드백, 실수 기록, 프로젝트 맥락이 쌓여서 다음 세션에 이어져요.'],
    '자동 메모리 (projects/*/memory)': ['프로젝트별 메모리', '프로젝트 폴더마다 따로 쌓이는 자동 메모리예요.'],
    '프로젝트 지침': ['폴더별 규칙', '작업 폴더마다 둔 CLAUDE.md·.claude/ 설정이에요. 그 폴더에서 일할 때만 적용돼요. 이름은 공개하지 않아요.'],
    '세션 기록': ['대화·작업 기록', 'Claude Code와 나눈 대화와 작업 기록 전체예요. 비공개 레포에 압축해서 보관해요.'],
    '기록': ['작업 부산물', 'Claude Code가 작업하면서 남기는 할 일 목록, 계획, 입력 기록이에요.'],
    '할 일 목록 (todos/)': ['작업 체크리스트', 'Claude Code가 긴 작업을 하면서 쓰는 체크리스트예요.'],
    '계획 문서 (plans/)': ['작업 계획', '계획 모드에서 세운 작업 계획 문서예요.'],
    '프롬프트 기록 (history.jsonl)': ['입력 기록', '내가 입력했던 요청 기록이에요. ↑ 키로 다시 불러올 수 있어요.'],
    '메모리': ['대화 기억', '웹·앱 Claude가 대화에서 기억하는 사실이에요. 대화가 끝나면 오래 갈 내용만 자동으로 정리돼요.'],
    '프로필': ['나에 대한 기본 정보', '이름, 하는 일, 경력처럼 잘 안 바뀌는 정보예요.'],
    '선호 설정': ['답변 방식 선호', '설명 방식, 문서 양식처럼 Claude가 어떻게 답하면 좋은지 정해둔 것이에요.'],
    '영역 (areas/)': ['진행 중인 일', '진행 중인 프로젝트와 맡고 있는 일의 맥락이에요.'],
    '사람 (people/)': ['관계 맥락', '대화에 자주 나오는 사람과의 관계 정보예요.'],
    '주제 (topics/)': ['관심사·습관', '관심사, 습관, 자주 다루는 주제예요.'],
    '프로젝트 메모리': ['프로젝트 전용 기억', 'claude.ai 프로젝트 안에서만 쓰는 메모리예요.'],
    '메모리 정책': ['기억 규칙', '무엇을 기억하고 무엇을 기억하지 않는지 정한 규칙이에요.'],
    '커넥터': ['연결된 앱', 'Claude가 대신 읽고 쓸 수 있게 연결한 앱들이에요.'],
    'GitHub': ['코드 저장소', '레포를 읽고 쓰는 연결이에요. 백업·업무기록·블로그가 여기 올라가요.'],
    'Google Calendar': ['일정', '하루 일정을 읽어서 업무 시간대를 정리할 때 써요.'],
    'Google Drive': ['문서', 'Drive의 문서를 읽을 때 써요.'],
    'Slack': ['업무 대화', '그날 업무 대화를 요약해서 업무일지에 넣을 때 써요.'],
    '예약 작업': ['자동 실행', '정해진 시각에 Claude가 혼자 실행하는 작업이에요.'],
    '퇴근 보고 초안': ['오늘 업무 초안', '평일 퇴근 무렵, 하루 활동을 모아 초안을 만들고 알림을 보내요. 답장하면 바로 확정해서 블로그에 올려요.'],
    '새벽 마감 · 메모리 백업': ['전날 마감', '매일 새벽, 전날 업무를 확정해서 블로그에 올리고 claude.ai 메모리를 비공개 레포에 백업해요.'],
    'GitHub 레포': ['저장 위치', '자동화가 쓰는 GitHub 레포 3개예요.'],
    'claude-harness': ['하네스 백업', '이 트리의 원본이에요. 설정·메모리·세션 기록을 비공개로 보관해요.'],
    'private-work-log': ['업무 원본', '업무 기록 원본과 사진·서류를 비공개로 보관해요.'],
    'taesla.github.io': ['이 블로그', '정제한 업무일지와 이 하네스 트리를 공개하는 블로그예요.']
  };
  var SKILL = {
    'annotated-pdf': ['증빙 PDF', '원본을 나란히 놓고 빨간 네모·번호·화살표로 표시한 증빙 PDF를 만들어요.'],
    'built-in-browser': ['앱 안 브라우저', 'Claude 데스크톱 앱 안의 브라우저로 웹사이트를 조작해요.'],
    'chrome-browser': ['내 Chrome 조작', '내 Chrome 브라우저에서 로그인된 상태 그대로 웹 작업을 해요.'],
    'computer-use': ['데스크톱 조작', '화면을 보고 클릭·입력해서 PC의 앱을 직접 다뤄요.'],
    'deep-research': ['깊은 조사', '여러 출처를 조사·비교해서 보고서로 정리해요.'],
    'docs': ['공유 문서', '함께 보고 댓글 다는 문서를 만들어요.'],
    'docx': ['Word 파일', 'Word(.docx) 파일을 읽고 만들고 고쳐요.'],
    'google-workspace': ['Google 문서 편집', 'Google 문서·시트·슬라이드를 만들고 고쳐요.'],
    'import-memory': ['메모리 가져오기', '다른 AI의 메모리 내보내기를 Claude 메모리로 옮겨요.'],
    'morning': ['아침 브리핑', '하루 시작 브리핑을 만들어요.'],
    'pdf': ['PDF 다루기', 'PDF를 만들고, 합치고, 나누고, 양식을 채워요.'],
    'pptx': ['PowerPoint', 'PowerPoint(.pptx) 파일을 읽고 만들어요.'],
    'skill-creator': ['스킬 만들기', '새 스킬을 만들고 고치고 성능을 시험해요.'],
    'xlsx': ['Excel 파일', 'Excel(.xlsx)·CSV 파일을 읽고 만들고 정리해요.'],
    'artifact-emulator': ['아티팩트 미리보기', '만든 페이지·슬라이드를 실제 뷰어로 열어 확인해요.'],
    'dataviz': ['차트 디자인', '차트·대시보드의 형태와 색을 규칙대로 정해요.']
  };

  function clip(s, n) { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
  function shortTag(s) { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > 26 ? s.slice(0, 25) + '…' : s; }
  function describe(d) {
    var name = d.name || '';
    var hit = D[name];
    if (!hit && /\(synced\)$/.test(name)) hit = SKILL[name.replace(/\s*\(synced\)$/, '')];
    if (!hit && d.kind === 'skill') hit = SKILL[name];
    if (!hit && /^프로젝트 [0-9a-f]{4}$/.test(name)) hit = ['프로젝트 하나', '작업 폴더 하나의 지침과 설정이에요. 이름은 공개하지 않아요.'];
    if (!hit && /^model: /.test(name)) hit = ['기본 모델', '특별히 고르지 않으면 쓰는 기본 모델이에요.'];
    if (!hit && /^outputStyle: /.test(name)) hit = ['답변 스타일', '기본으로 쓰는 답변 스타일이에요.'];
    if (!hit && /^(agents|commands|skills|hooks)\/$/.test(name)) {
      hit = D[{ 'agents/': '서브에이전트 (agents/)', 'commands/': '슬래시 명령 (commands/)',
        'skills/': '스킬 (skills/)', 'hooks/': '훅 스크립트 (hooks/)' }[name]];
    }
    var runs = d.runs && d.runs.length ? ' 실행: ' + d.runs.join(', ') : '';
    if (hit) return { tag: hit[0], desc: hit[1] + runs };
    if (d.desc) return { tag: shortTag(d.desc), desc: d.desc + runs };
    if (runs) return { tag: shortTag(runs.trim()), desc: runs.trim() };
    return null;
  }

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
  function button(label, title) {
    var b = el('button', 'hx-btn', label);
    b.type = 'button';
    if (title) { b.title = title; b.setAttribute('aria-label', title); }
    return b;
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
    app.appendChild(el('p', 'hx-meta',
      '로컬 PC ' + (local.status === 'pending' ? '동기화 대기 중' : '갱신 ' + fmtTime(local.generated_at)) +
      ' · claude.ai 갱신 ' + fmtTime(cloud.generated_at)));
    if (local.status === 'pending') {
      app.appendChild(el('div', 'hx-banner',
        '로컬 PC에 claude-sync를 설치하면 Claude Code 설정(CLAUDE.md, 훅, 스킬, 에이전트, MCP, 프로젝트 지침, 세션)이 여기 자동으로 채워져요.'));
    }
    var tiles = el('div', 'hx-tiles');
    [
      ['스킬', ls.skills], ['서브에이전트', ls.agents], ['슬래시 명령', ls.commands],
      ['훅 이벤트', ls.hook_events], ['MCP 서버', ls.mcp_servers], ['프로젝트 지침', ls.projects],
      ['세션 (최근 7일)', ls.sessions_recent7], ['Claude Code 메모리', ls.memory_files],
      ['claude.ai 메모리', cs.memory_files], ['예약 작업', cs.schedules]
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
    if (NARROW) renderList(data); else renderTree(data);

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
    var lvBtns = [];
    levels.forEach(function (lv) {
      var b = button(lv[0]);
      b.setAttribute('aria-pressed', lv[1] === 2 ? 'true' : 'false');
      b.addEventListener('click', function () {
        lvBtns.forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true');
        showTree(true);
        setDepth(lv[1]);
        update(hroot, true);
      });
      lvBtns.push(b);
      controls.appendChild(b);
    });
    var descBtn = button('설명');
    descBtn.setAttribute('aria-pressed', 'true');
    controls.appendChild(descBtn);
    controls.appendChild(el('span', 'hx-sep'));
    var textBtn = button('텍스트 트리');
    textBtn.setAttribute('aria-pressed', 'false');
    var copyBtn = button('복사');
    copyBtn.hidden = true;
    controls.appendChild(textBtn);
    controls.appendChild(copyBtn);
    app.appendChild(controls);

    var legend = el('div', 'hx-legend');
    var used = {};
    (function walk(n) { used[groupOf(n.kind).key] = true; (n.children || []).forEach(walk); })(data);
    GROUPS.forEach(function (g) {
      if (!used[g.key]) return;
      var s = el('span'), dot = el('i');
      dot.style.background = 'var(--hx-s' + g.slot + ')';
      s.appendChild(dot);
      s.appendChild(document.createTextNode(g.label));
      legend.appendChild(s);
    });
    app.appendChild(legend);

    /* 캔버스: 드래그 이동 · 휠 확대 */
    var view = el('div', 'hx-view');
    app.appendChild(view);
    var tools = el('div', 'hx-zoomtools');
    var zin = button('＋', '확대'), zout = button('－', '축소'),
      zfit = button('맞춤', '전체가 보이게 맞추기'), zfull = button('전체 화면');
    [zin, zout, zfit, zfull].forEach(function (b) { tools.appendChild(b); });
    view.appendChild(tools);
    var info = el('div', 'hx-info');
    info.setAttribute('aria-live', 'polite');
    view.appendChild(info);
    var hint = '끌어서 옮기고 Ctrl+휠로 키웁니다. 항목을 누르면 펼치거나 접고, 마우스를 올리면 설명이 나옵니다.';
    function showInfo(d) {
      info.innerHTML = '';
      if (!d) {
        info.appendChild(el('div', 'hx-info-hint', hint));
        return;
      }
      var g = groupOf(d.data.kind);
      var head = el('div', 'hx-info-head');
      var dot = el('i');
      dot.style.background = colorVar(d.data.kind);
      head.appendChild(dot);
      head.appendChild(el('span', 'hx-info-group', g.label));
      info.appendChild(head);
      info.appendChild(el('div', 'hx-info-title', d.data.name));
      if (d.data.note) info.appendChild(el('div', 'hx-info-note', d.data.note));
      var ds = describe(d.data);
      info.appendChild(el('div', 'hx-info-desc', ds ? ds.desc : '설명이 아직 없어요.'));
      if (d._children) {
        info.appendChild(el('div', 'hx-info-note',
          '아래에 ' + d._children.length + '개. 누르면 ' + (d.children ? '접힙니다.' : '펼쳐집니다.')));
      }
    }
    showInfo(null);

    var pre = el('pre', 'hx-pre');
    pre.hidden = true;
    pre.textContent = asciiTree(data);
    app.appendChild(pre);

    function showTree(on) {
      view.hidden = !on;
      pre.hidden = on;
      copyBtn.hidden = on;
      textBtn.setAttribute('aria-pressed', on ? 'false' : 'true');
      if (on) requestAnimationFrame(function () { fit(false); });
    }
    textBtn.addEventListener('click', function () { showTree(view.hidden); });
    copyBtn.addEventListener('click', function () {
      if (navigator.clipboard) navigator.clipboard.writeText(pre.textContent).then(function () {
        copyBtn.textContent = '복사됨';
        setTimeout(function () { copyBtn.textContent = '복사'; }, 1500);
      });
    });

    var showDesc = true;
    var DY = 280;
    function dx() { return showDesc ? 42 : 28; }
    var hroot = d3.hierarchy(data);
    var uid = 0;
    var ALL = hroot.descendants();
    ALL.forEach(function (d) { d.id = ++uid; d._children = d.children; });
    hroot.x0 = 0; hroot.y0 = 0;
    function setDepth(n) { ALL.forEach(function (d) { d.children = d.depth < n ? d._children : null; }); }
    setDepth(2);

    var diagonal = d3.linkHorizontal().x(function (d) { return d.y; }).y(function (d) { return d.x; });
    var svg = d3.select(view).append('svg')
      .attr('class', 'hx-canvas')
      .attr('role', 'group')
      .attr('aria-label', 'Claude 하네스 구조 나무 그림');
    var stage = svg.append('g');
    var gLink = stage.append('g').attr('class', 'hx-links');
    var gNode = stage.append('g').attr('class', 'hx-nodes');

    // 그냥 휠은 화면을 내리는 데 쓰고, Ctrl+휠이나 전체 화면일 때만 키움
    var zoom = d3.zoom().scaleExtent([0.2, 3]).filter(function (ev) {
      return !ev.button && (ev.type !== 'wheel' || ev.ctrlKey || ev.metaKey || !!document.fullscreenElement);
    }).on('zoom', function (ev) { stage.attr('transform', ev.transform); });
    svg.call(zoom).on('dblclick.zoom', null);
    zin.addEventListener('click', function () { svg.transition().duration(200).call(zoom.scaleBy, 1.3); });
    zout.addEventListener('click', function () { svg.transition().duration(200).call(zoom.scaleBy, 1 / 1.3); });
    zfit.addEventListener('click', function () { fit(true); });
    zfull.addEventListener('click', function () {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (view.requestFullscreen) view.requestFullscreen();
    });
    document.addEventListener('fullscreenchange', function () { setTimeout(function () { fit(false); }, 120); });

    function fit(animate) {
      /* 애니메이션 중인 화면 대신 최종 배치 좌표로 범위를 계산 (처음 열 때도 정확히 맞춤) */
      var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      hroot.descendants().forEach(function (d) {
        var w = 40 + (clip(d.data.name, 34).length + clip(d.data.note, 18).length) * 7.5;
        if (d.x < minX) minX = d.x;
        if (d.x > maxX) maxX = d.x;
        if (d.y < minY) minY = d.y;
        if (d.y + w > maxY) maxY = d.y + w;
      });
      var box = { x: minY - 12, y: minX - 20, width: maxY - minY + 24, height: maxX - minX + 44 };
      var W = view.clientWidth, H = view.clientHeight;
      if (!box.width || !W || !H) return;
      var pad = 36;
      var k = Math.min((W - pad * 2) / box.width, (H - pad * 2) / box.height, 1.1);
      k = Math.max(k, 0.2);
      var tx = (W - box.width * k) / 2 - box.x * k;
      var ty = (H - box.height * k) / 2 - box.y * k;
      var t = d3.zoomIdentity.translate(tx, ty).scale(k);
      (animate && !REDUCE ? svg.transition().duration(300) : svg).call(zoom.transform, t);
    }

    descBtn.addEventListener('click', function () {
      showDesc = !showDesc;
      descBtn.setAttribute('aria-pressed', String(showDesc));
      gNode.selectAll('text.hx-tag').attr('display', showDesc ? null : 'none');
      update(hroot);
    });

    function toggle(d) {
      if (!d._children) return;
      d.children = d.children ? null : d._children;
      update(d);
      showInfo(d);
    }

    function update(source, refit) {
      d3.tree().nodeSize([dx(), DY])(hroot);
      var nodes = hroot.descendants().reverse();
      var links = hroot.links();
      var t = svg.transition().duration(REDUCE ? 0 : 250);

      var node = gNode.selectAll('g.hx-node').data(nodes, function (d) { return d.id; });
      var enter = node.enter().append('g')
        .attr('transform', 'translate(' + source.y0 + ',' + source.x0 + ')')
        .attr('fill-opacity', 0).attr('stroke-opacity', 0)
        .style('--gc', function (d) { return colorVar(d.data.kind); })
        .on('click', function (ev, d) { toggle(d); })
        .on('mouseenter focus', function (ev, d) { showInfo(d); })
        .on('keydown', function (ev, d) {
          if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); toggle(d); }
        });
      enter.append('rect').attr('class', 'hx-hit').attr('x', -10).attr('y', -14).attr('height', 34)
        .attr('width', function (d) { return 40 + (clip(d.data.name, 34).length + clip(d.data.note, 18).length) * 7.5; });
      enter.append('circle').attr('r', 5.5);
      var text = enter.append('text').attr('class', 'hx-label').attr('x', 11);
      text.append('tspan').attr('class', 'hx-name').text(function (d) { return clip(d.data.name, 34); });
      text.append('tspan').attr('class', 'hx-note').attr('dx', 7).text(function (d) { return clip(d.data.note, 18); });
      text.append('tspan').attr('class', 'hx-more').attr('dx', 6);
      enter.append('text').attr('class', 'hx-tag').attr('x', 11).attr('y', 15)
        .attr('display', showDesc ? null : 'none')
        .text(function (d) { var ds = describe(d.data); return ds ? ds.tag : ''; });

      var all = node.merge(enter);
      all.attr('class', function (d) {
        var c = 'hx-node';
        if (d._children) c += ' hx-has' + (d.children ? '' : ' hx-collapsed');
        else c += ' hx-leaf';
        return c;
      })
        .attr('tabindex', 0)
        .attr('role', function (d) { return d._children ? 'button' : null; })
        .attr('aria-expanded', function (d) { return d._children ? String(!!d.children) : null; });
      all.select('circle').attr('r', function (d) { return d._children ? 5.5 : 4; });
      all.select('text.hx-label').attr('dy', showDesc ? '0em' : '0.32em');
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
      if (refit) setTimeout(function () { fit(true); }, REDUCE ? 0 : 270);
    }
    update(hroot);
    fit(false);
  }

  function asciiTree(n) {
    function label(x) {
      var ds = describe(x);
      return x.name + (x.note ? '  · ' + x.note : '') + (ds ? '  — ' + ds.tag : '');
    }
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

  /* 좁은 화면: 나무 그림 대신 접고 펼치는 목록 */
  function renderList(data) {
    function row(n, open) {
      var ds = describe(n), kids = n.children || [], li = el('li');
      var head = el(kids.length ? 'summary' : 'span', null, n.name);
      if (n.note || ds) head.appendChild(el('small', null, n.note || ds.tag));
      if (!kids.length) { li.appendChild(head); return li; }
      var box = el('details'), ul = el('ul');
      box.open = open;
      box.appendChild(head);
      kids.forEach(function (c) { ul.appendChild(row(c, false)); });
      box.appendChild(ul);
      li.appendChild(box);
      return li;
    }
    var tree = el('ul', 'hx-ftree');
    (data.children || []).forEach(function (n) { tree.appendChild(row(n, true)); });
    app.appendChild(tree);
  }

  /* 최근 14일 Claude Code 세션 수: 단일 계열 막대 + 호버 툴팁 */
  function renderSessions(rows) {
    app.appendChild(el('div', 'hx-h', '최근 14일 Claude Code 세션'));
    var box = el('div', 'hx-chart');
    app.appendChild(box);
    var tip = el('div', 'hx-tip');
    tip.hidden = true;
    box.appendChild(tip);
    var W = Math.max(300, box.clientWidth), H = 190, m = { top: 12, right: 8, bottom: 26, left: 28 };
    var every = W < 520 ? 3 : 1; // 좁으면 날짜를 사흘마다
    var x = d3.scaleBand().domain(rows.map(function (r) { return r.date; })).range([m.left, W - m.right]).padding(0.25);
    var maxV = Math.max(3, d3.max(rows, function (r) { return r.sessions; }) || 0);
    var y = d3.scaleLinear().domain([0, maxV]).nice().range([H - m.bottom, m.top]);
    var yt = y.ticks(3).filter(function (v) { return Math.round(v) === v; });
    var svg = d3.select(box).append('svg').attr('viewBox', '0 0 ' + W + ' ' + H)
      .attr('role', 'img').attr('aria-label', '최근 14일 동안 하루별 Claude Code 세션 수 막대그래프');
    svg.append('g').attr('class', 'grid').selectAll('line').data(yt).enter().append('line')
      .attr('x1', m.left).attr('x2', W - m.right).attr('y1', y).attr('y2', y);
    svg.append('g').attr('class', 'axis').attr('transform', 'translate(' + m.left + ',0)')
      .call(d3.axisLeft(y).tickValues(yt).tickFormat(d3.format('d')).tickSize(0).tickPadding(6))
      .call(function (g) { g.select('.domain').remove(); });
    svg.append('g').attr('class', 'axis').attr('transform', 'translate(0,' + (H - m.bottom) + ')')
      .call(d3.axisBottom(x).tickSize(0).tickPadding(6).tickFormat(function (d, i) {
        return (rows.length - 1 - i) % every === 0 ? d.slice(5).replace('-', '/') : '';
      })).call(function (g) { g.select('.domain').remove(); });
    var bw = Math.min(x.bandwidth(), 36);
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
