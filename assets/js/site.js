// 화면 동작. 메뉴·글 찾기·목차 표시·그림 크게 보기·영상 재생·코드 복사·말풍선. 잠금 글(sealed.js)도 Blog.enhance 를 같이 씀
(() => {
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const make = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const copy = async (btn, text) => {
    const was = btn.textContent;
    try { await navigator.clipboard.writeText(text); btn.textContent = '복사됨'; } catch { btn.textContent = '복사 못 함'; }
    setTimeout(() => { btn.textContent = was; }, 1500);
  };

  // ---------- 좁은 화면 메뉴
  const menuBtn = $('#menu-open'), menu = $('#menu');
  const setMenu = (on) => { const was = menu.classList.contains('open'); menu.classList.toggle('open', on); menuBtn.setAttribute('aria-expanded', on); if (on) $('a', menu).focus(); else if (was && menu.contains(document.activeElement)) menuBtn.focus(); };
  menuBtn?.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  document.addEventListener('click', (e) => { if (!e.target.closest('.top')) setMenu(false); });

  // ---------- 글 찾기: 처음 열 때 한 번만 자료를 받음
  const find = $('#find'), q = $('#find-q'), list = $('#find-list'), note = $('#find-note');
  let posts = null, pick = -1;
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const openFind = async () => {
    if (!find.open) find.showModal();
    q.focus(); q.select();
    if (!posts) {
      try { posts = JSON.parse((await (await fetch('/assets/js/search.json')).text()).replace(/\u2060/g, '')).map((p) => ({ ...p, d: p.d || '', low: [p.t, p.g + ' ' + p.c + ' ' + (p.d || ''), p.x].map((s) => s.toLowerCase()) })); search(); }
      catch { note.textContent = '찾기 자료를 받지 못했습니다. 잠시 뒤 다시 열어 주세요.'; }
    }
  };
  const search = () => {
    const words = q.value.toLowerCase().split(/\s+/).filter((w) => w.length > 1 || /[^\x00-\x7f]/.test(w));
    list.innerHTML = ''; pick = -1; q.removeAttribute('aria-activedescendant');
    if (!posts || q.value.trim().length < 2) { note.textContent = '찾을 말을 두 글자 이상 적으면 글이 나옵니다.'; note.hidden = false; return; }
    const hits = posts.map((p) => {
      let s = 0;
      for (const w of words) { const v = p.low[0].includes(w) ? 9 : p.low[1].includes(w) ? 4 : p.low[2].includes(w) ? 1 : 0; if (!v) return null; s += v; }
      return { p, s };
    }).filter(Boolean).sort((a, b) => b.s - a.s).slice(0, 15);
    const hot = (s) => words.reduce((h, w) => h.replace(new RegExp(esc(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), '<mark>$&</mark>'), esc(s));
    const around = (p) => { const i = p.low[2].indexOf(words[0]); return p.low[1].includes(words[0]) || i < 0 ? p.d : '… ' + p.x.slice(Math.max(0, i - 40), i + 110) + ' …'; };
    list.innerHTML = hits.map(({ p }, i) => `<a role="option" aria-selected="false" id="hit-${i}" href="${esc(p.u)}"><b>${hot(p.t)}</b><span>${hot(around(p))}</span></a>`).join('');
    note.hidden = false;
    note.textContent = hits.length ? hits.length === 15 ? '가장 잘 맞는 글 15개' : `찾은 글 ${hits.length}개` : `‘${q.value.trim()}’에 맞는 글이 없습니다. 더 짧은 낱말로 찾아 보세요.`;
  };
  $('#find-open')?.addEventListener('click', openFind);
  q?.addEventListener('input', search);
  q?.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); find.close(); return; }
    const hits = $$('a', list);
    if (e.key === 'Enter') { e.preventDefault(); (hits[pick] || hits[0])?.click(); return; }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    pick = Math.max(0, Math.min(hits.length - 1, pick + (e.key === 'ArrowDown' ? 1 : -1)));
    hits.forEach((a, i) => { a.classList.toggle('on', i === pick); a.setAttribute('aria-selected', i === pick); });
    hits[pick]?.scrollIntoView({ block: 'nearest' }); q.setAttribute('aria-activedescendant', hits[pick]?.id || '');
  });
  find?.addEventListener('click', (e) => { if (e.target === find) find.close(); });
  document.addEventListener('keydown', (e) => {
    if ((e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && !e.target.isContentEditable && !e.target.closest('.CodeMirror')) || (e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey))) { e.preventDefault(); openFind(); }
  });

  // ---------- 목차: 지금 읽는 절 표시. 잠금 글은 풀린 뒤에 부름
  const spy = () => {
    const links = new Map($$('.toc a[href^="#"]').map((a) => [decodeURIComponent(a.hash.slice(1)), a]));
    const heads = [...links.keys()].map((id) => document.getElementById(id)).filter(Boolean), toc = $('.toc');
    if (!heads.length) return;
    if (innerWidth <= 1180) $('.toc details').open = false;
    let now = null, wait = false;
    const mark = () => {
      wait = false;
      let cur = heads[0];
      for (const h of heads) { if (h.getBoundingClientRect().top < 130) cur = h; else break; }
      const a = links.get(cur.id);
      if (a === now) return;
      now?.classList.remove('now'); now?.removeAttribute('aria-current'); a.classList.add('now'); a.setAttribute('aria-current', 'location'); now = a;
      if (toc.scrollHeight > toc.clientHeight) toc.scrollTo({ top: a.offsetTop - toc.clientHeight / 2, behavior: calm ? 'auto' : 'smooth' });
    };
    addEventListener('scroll', () => { if (!wait) { wait = true; requestAnimationFrame(mark); } }, { passive: true });
    mark();
  };
  spy();

  // ---------- 그림 크게 보기
  const zoom = (src, alt) => {
    let d = $('#zoom');
    if (!d) {
      d = make('<dialog id="zoom" aria-label="그림 크게 보기"><div class="view"></div><p></p><button type="button">닫기</button></dialog>');
      document.body.append(d);
      d.addEventListener('click', (e) => { if (!e.target.closest('p')) d.close(); });
    }
    $('.view', d).replaceChildren(src instanceof Node ? src : Object.assign(new Image(), { src, alt }));
    d.showModal();
  };

  // ---------- 영상: 화면에 들어온 것 하나만 저절로 돌고, 멈추기·장면 옮기기가 됨
  const ICON = { play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>', stop: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>' };
  const videos = [];
  const player = (box) => {
    const v = $('video', box); v.controls = false; box.classList.add('ready');
    const bar = make(`<div class="play-bar"><button type="button" aria-label="재생">${ICON.play}</button><input type="range" min="0" max="1000" value="0" aria-label="장면 옮기기"></div>`);
    box.after(bar);
    const [btn, range] = bar.children, me = { v, hold: false, seen: 0 };
    const paint = () => { btn.innerHTML = v.paused ? ICON.play : ICON.stop; btn.setAttribute('aria-label', v.paused ? '재생' : '멈추기'); };
    const run = () => { videos.forEach((o) => o !== me && o.v.pause()); v.play().catch(() => {}); };
    btn.onclick = () => { if (v.paused) { me.hold = false; run(); } else { me.hold = true; v.pause(); } };
    range.oninput = () => { me.hold = true; v.pause(); v.classList.add('on'); if (v.duration) v.currentTime = v.duration * range.value / 1000; else v.load(); };
    v.onplay = v.onpause = paint;
    v.onplaying = () => v.classList.add('on');
    const tick = () => { if (v.paused) return; if (v.duration) range.value = 1000 * v.currentTime / v.duration; requestAnimationFrame(tick); };
    v.addEventListener('play', tick);
    me.run = run; me.box = box; videos.push(me);
  };
  const eye = new IntersectionObserver((es) => {
    for (const e of es) { const m = videos.find((o) => o.box === e.target); m.seen = e.intersectionRatio; if (m.seen < .3) m.v.pause(); }
    if (calm || videos.some((o) => !o.v.paused)) return;
    const best = videos.filter((o) => o.seen >= .6 && !o.hold).sort((a, b) => b.seen - a.seen)[0];
    best?.run();
  }, { threshold: [0, .3, .6, .9] });

  // ---------- 말풍선: 밑줄 말(.eqref 앞 식, .tip 낱말 풀이)과 각주 번호. 올리거나 누르면 열리고 Esc·바깥 누르기로 닫힘
  let pop = null, timer = 0, owner = null, at = 0; // 상자는 쪽마다 하나. tips 를 여러 번 불러도 같이 씀
  const hide = () => { pop.style.display = 'none'; owner?.removeAttribute('aria-describedby'); owner = null; };
  const keep = () => clearTimeout(timer), later = () => { keep(); timer = setTimeout(hide, 250); };
  const makePop = () => {
    pop = ($('main') || document.body).appendChild(make('<div id="pop" role="tooltip"></div>'));
    pop.addEventListener('mouseenter', keep); pop.addEventListener('mouseleave', later);
    addEventListener('scroll', () => { if (owner && performance.now() - at > 300) hide(); }, { passive: true });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });
    document.addEventListener('pointerdown', (e) => { if (owner && !owner.contains(e.target) && !pop.contains(e.target)) hide(); });
  };
  const tips = (box) => {
    if (!pop) makePop();
    const bind = (el, fill) => {
      const show = () => {
        keep(); fill(); pop.style.cssText = 'display:block;left:0;top:0';
        const r = el.getClientRects()[0], g = 10, up = r.top - pop.offsetHeight - g;
        pop.style.left = Math.max(12, Math.min(r.left, innerWidth - pop.offsetWidth - 12)) + 'px';
        pop.style.top = (up < 72 ? r.bottom + g : up) + 'px';
        owner = el; at = performance.now(); el.setAttribute('aria-describedby', 'pop');
      };
      if (el.tagName !== 'A') { if (el.tabIndex < 0) el.tabIndex = 0; el.addEventListener('click', (e) => { if (e.target.closest('a')) return; owner === el && performance.now() - at > 300 ? hide() : show(); }); }
      for (const t of ['mouseenter', 'focus']) el.addEventListener(t, show);
      for (const t of ['mouseleave', 'blur']) el.addEventListener(t, later);
    };
    for (const el of $$('.eqref, .tip', box)) { const b = $(':scope > .eqref-tip, :scope > .tip-body', el); if (b) bind(el, () => { pop.innerHTML = b.innerHTML; }); }
    for (const a of $$('a.footnote, .wiki-fn-ref a', box)) {
      const n = document.getElementById(decodeURIComponent(a.hash.slice(1)));
      if (n) bind(a, () => { const c = n.cloneNode(true); $$('.reversefootnote, a[href^="#fnref"]', c).forEach((x) => x.remove()); pop.innerHTML = `<b class="head">출처 ${a.textContent.replace(/[[\]]/g, '')}</b>${c.innerHTML}`; });
    }
  };

  // 옆으로 밀어 볼 것이 있는 상자만 키보드로 들어가게 한다
  const reach = (t) => { if (t.scrollWidth > t.clientWidth + 1) t.tabIndex = 0; else t.removeAttribute('tabindex'); };
  const sized = new ResizeObserver((list) => list.forEach((e) => reach(e.target)));

  const enhance = (box) => {
    const wide = $$('.table, .eqbody, .dm, .dres, .tw, .hs', box);
    wide.forEach((t) => sized.observe(t));
    document.fonts.addEventListener('loadingdone', () => wide.forEach(reach)); // 글꼴이 실리면 식 너비가 바뀜
    $$('.player', box).forEach((b) => { player(b); 'wait' in b.dataset ? b.addEventListener('loaded', () => eye.observe(b), { once: true }) : eye.observe(b); });
    $$('.copy', box).forEach((b) => { b.onclick = () => copy(b, $$('.ln', b.closest('.code')).map((l) => l.textContent).join('\n')); });
    box.addEventListener('click', (e) => {
      const a = e.target.closest('a.zoom');
      if (!a || e.ctrlKey || e.metaKey) return;
      e.preventDefault(); const img = $('img', a); zoom(img.currentSrc || a.href, img.alt);
    });
    // 할 일 표시: 누른 것은 이 브라우저에만 남음
    $$('.task-list-item', box).forEach((li, i) => {
      const c = $('input', li), key = `check:${location.pathname}:${i}`, label = document.createElement('label');
      label.append(...li.childNodes); li.append(label);
      c.disabled = false; c.checked = localStorage.getItem(key) === '1';
      c.onchange = () => localStorage.setItem(key, +c.checked);
    });
    // 공부 자료의 그림: 크게 보기, 움직이는 그림은 보일 때만 돌고 멈출 수 있음
    $$('.lesson figure', box.parentElement).forEach((f) => {
      const svgs = $$('svg.fig', f), bar = make('<div class="fig-bar"><button type="button">크게 보기</button></div>');
      if (!svgs.length) { const i = $('img', f); if (i) { i.style.cursor = 'zoom-in'; i.onclick = () => zoom(i.src, i.alt); } return; }
      bar.firstChild.onclick = () => { const s = document.createElement('div'); s.className = 'sheet lesson'; s.append(...$$(':scope > svg, :scope > .panels', f).map((x) => x.cloneNode(true))); zoom(s); };
      const moving = svgs.filter((s) => $('animate, animateTransform, animateMotion, set', s));
      if (moving.length) {
        let hold = calm, seen = false;
        const b = make('<button type="button"></button>'), set = () => { moving.forEach((s) => (hold || !seen ? s.pauseAnimations() : s.unpauseAnimations())); b.textContent = hold ? '재생' : '멈추기'; };
        b.onclick = () => { hold = !hold; set(); };
        new IntersectionObserver(([e]) => { seen = e.isIntersecting; set(); }, { rootMargin: '80px' }).observe(f);
        bar.prepend(b); set();
      }
      ($('figcaption', f) || f.lastElementChild).before(bar);
    });
    tips(box);
  };
  window.Blog = { enhance, spy };
  const body = $('.post:not(.sealed) .content, .page > .content');
  if (body) enhance(body);
  document.dispatchEvent(new Event('blog-ready'));

  // ---------- 주소 복사·댓글(가까이 왔을 때만 불러옴)
  $('.copy-link')?.addEventListener('click', (e) => copy(e.target, location.origin + location.pathname));
  const talk = $('.talk');
  if (talk) new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting) return;
    o.disconnect();
    const s = document.createElement('script');
    Object.assign(s, { src: 'https://utteranc.es/client.js', async: true, crossOrigin: 'anonymous' });
    for (const [k, v] of Object.entries({ repo: talk.dataset.repo, 'issue-term': 'pathname', theme: 'github-light' })) s.setAttribute(k, v);
    talk.append(s);
  }, { rootMargin: '600px' }).observe(talk);

  // 예전 오프라인 저장 기능은 쓰지 않음: 남아 있으면 지움
  navigator.serviceWorker?.getRegistrations().then((rs) => rs.forEach((r) => r.unregister()));
})();
