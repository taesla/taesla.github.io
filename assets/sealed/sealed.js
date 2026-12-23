// 업무일지 잠금 글. 링크 # 뒤의 열쇠로 브라우저 안에서만 풀고, 열쇠는 서버로 가지 않음.
// 여기는 푸는 일과 마크다운을 블로그 꼴로 바꾸는 일만 함. 재생기·크게 보기·말풍선·목차 표시는 site.js(window.Blog)가 함
(() => {
  const STORE = 'worklog-master'; // 목록 링크(주 열쇠)로 한 번 열면 이 브라우저가 기억해서 다음부터 링크 없이 열림
  const remembered = localStorage.getItem(STORE);
  const hashKey = () => /^#([\w-]{43})(?![\w-])/.exec(location.hash)?.[1] || ''; // 열쇠는 늘 43자. 글 안 자리 이름(#main 등)과 헷갈리지 않게
  let keyText = hashKey();

  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const make = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const script = (src) => new Promise((ok, fail) => { const s = document.createElement('script'); Object.assign(s, { src, onload: ok, onerror: fail }); document.body.append(s); });
  const blog = () => window.Blog || new Promise((ok) => document.addEventListener('blog-ready', () => ok(window.Blog), { once: true }));

  const say = (title, text) => `<div class="sealed-msg"><p><b>${title}</b></p><p>${text}</p></div>`;
  const LOCKED = say('링크를 받은 사람만 열 수 있습니다', '받은 링크를 <code>#</code> 뒤까지 빠짐없이 붙여 넣어 주세요. 누구나 볼 수 있는 글은 <a href="/categories/">글 목록</a>에 있습니다.');
  const WRONG = say('이 링크로는 열리지 않습니다', '링크가 중간에 잘렸을 수 있습니다. <code>#</code> 뒤까지 통째로 다시 복사해서 열어 주세요.');
  const OFFLINE = say('글을 받지 못했습니다', '인터넷 연결을 확인하고 새로고침해 주세요.');

  // ---------- 풀기
  const b64d = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
  const b64e = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const text = (buf) => new TextDecoder().decode(buf);
  // 기억한 주 열쇠로 글 열쇠 만들기: HMAC-SHA256(주 열쇠, "post:" + 글 이름). 발행기와 같은 식
  const postKey = async (slug) => {
    const k = await crypto.subtle.importKey('raw', b64d(remembered), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    return b64e(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode('post:' + slug)));
  };
  const opener = async () => {
    const key = await crypto.subtle.importKey('raw', b64d(keyText), 'AES-GCM', false, ['decrypt']);
    return async (url) => {
      const r = await fetch(url).catch(() => null);
      if (!r?.ok) throw Object.assign(new Error(url), { offline: true });
      const b = new Uint8Array(await r.arrayBuffer());
      return crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, key, b.slice(12));
    };
  };

  // ---------- 마크다운 → HTML 조각
  const SLOT = /MATHSLOT(\d+)X/;
  // 수식은 marked 가 건드리기 전에 떼어 두었다가 맨 끝에 돌려놓음(\\, _, | 가 깨지지 않게). 코드 안은 그대로
  const liftMath = (md, saved) => md.split(/(```[\s\S]*?```|`[^`\n]*`)/).map((part, i) => i % 2 ? part
    : part.replace(/\$\$[\s\S]+?\$\$|\$(?!\s)[^$\n]+?(?<!\s)\$/g, (m) => `MATHSLOT${saved.push(m) - 1}X`)).join('');

  // 각주: 본문 [^이름] → 번호, 정의 줄 [^이름]: 설명 → 글 끝 목록
  const footnotes = (md) => {
    const defs = {}, order = [], used = {};
    md = md.replace(/^\[\^([^\]]+)\]:[ \t]*(.+)$/gm, (_, id, t) => { defs[id] = t; return ''; });
    md = md.replace(/\[\^([^\]]+)\](?!:)/g, (m, id) => {
      if (!(id in defs)) return m;
      if (!order.includes(id)) order.push(id);
      const n = order.indexOf(id) + 1, nth = used[id] = (used[id] || 0) + 1; // 같은 각주를 또 부르면 id 뒤에 차례를 붙임
      return `<sup id="fnref-${n}${nth > 1 ? '-' + nth : ''}"><a href="#fn-${n}" class="footnote">${n}</a></sup>`;
    });
    if (!order.length) return md;
    return md + '\n\n<div class="footnotes"><ol>' + order.map((id, i) =>
      `<li id="fn-${i + 1}"><p>${marked.parseInline(defs[id])} <a href="#fnref-${i + 1}" class="reversefootnote" aria-label="본문으로 돌아가기">&#8617;&#xfe0e;</a></p></li>`).join('') + '</ol></div>\n';
  };

  // 「12-07~12-11 … 0.1~0.2」처럼 물결표 두 개가 취소선이 되지 않게: 취소선은 ~~두 개~~만
  const onlyDoubleTilde = () => marked.use({ tokenizer: { del(src) {
    const m = /^~~(?=[^\s~])([\s\S]*?[^\s~])~~(?!~)/.exec(src);
    return m ? { type: 'del', raw: m[0], text: m[1], tokens: this.lexer.inlineTokens(m[1]) } : undefined;
  } } });

  // ---------- 블로그 꼴로 다듬기(_plugins/content.rb 가 공개 글에 하는 일과 같음)
  // 줄이 어색하게 갈리지 않게: 식·괄호·기호와 뒤따르는 조사 사이, 가운뎃점 앞, 숫자와 단위 사이, 등호·화살표와 뒷말 사이
  const GLUE = '\u2060';
  const JOIN = /MATHSLOT\d+X(?=[가-힣,.)])|(?<=\S)·(?=\S)|(?<=\S) (?=· )|(?<= [=≈×÷→]) (?=\S)|(?<=\d \/) (?=\d)|[)\]*+%°"”’](?=[가-힣])|(?<=[A-Za-z\d])-(?=\d)|(?<=\d) (?=(?:%|°|(?:[kMGmµ]?(?:m|N|V|A|W|s|g|Hz|B|J)|cm|rad|rpm|fps|px|kN·m|N·m|도|초|배|칸|개|번|장|분)(?:[^A-Za-z]|$)))/g;
  const texts = (root) => {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), out = [];
    while (w.nextNode()) if (!w.currentNode.parentElement?.closest('pre, code')) out.push(w.currentNode);
    return out;
  };
  const glue = (root) => texts(root).forEach((t) => {
    if (t.data.startsWith('http')) return;
    t.data = t.data.replace(JOIN, (m) => m === '·' ? GLUE + m : m === ' ' ? '\u00a0' : m + GLUE);
    if (/^[가-힣]/.test(t.data) && /^(CODE|A|SUP|STRONG|EM|SPAN)$/.test(t.previousSibling?.nodeName)) t.data = GLUE + t.data;
  });

  // 따로 선 식은 식마다 상자(가로로 밀 수 있게)
  const mathBoxes = (root, saved) => $$('p', root).forEach((p) => {
    const parts = [[]];
    for (const n of [...p.childNodes]) {
      if (n.nodeType !== 3) { parts.at(-1).push(n); continue; }
      for (const s of n.data.split(/(MATHSLOT\d+X)/)) {
        const k = SLOT.exec(s);
        if (k && saved[k[1]].startsWith('$$')) parts.push(Object.assign(document.createElement('div'), { className: 'math', textContent: s }), []);
        else if (s) parts.at(-1).push(document.createTextNode(s));
      }
    }
    if (parts.length === 1) return;
    p.replaceWith(...parts.flatMap((x) => {
      if (!Array.isArray(x)) return [x];
      const q = document.createElement('p'); q.append(...x);
      return q.textContent.trim() || q.children.length ? [q] : [];
    }));
  });

  // 휴대폰에서 표가 지켜야 할 너비(em). content.rb 의 table_width 와 같은 셈법
  const tableWidth = (t) => {
    const rows = $$('tr', t).map((r) => [...r.cells].map((c) => [...c.textContent.replace(/MATHSLOT\d+X/g, 'xxxx').trim()].reduce((s, x) => s + (x.codePointAt(0) > 0x2e7f ? 0.9 : 0.55), 0)));
    const cols = Math.max(0, ...rows.map((r) => r.length));
    if (cols < 3) return 0;
    let need = 0;
    for (let i = 0; i < cols; i++) { const w = Math.max(...rows.map((r) => r[i] || 0)); need += (w <= 8 ? Math.max(w, 3) : w <= 15 ? 8 : w <= 27 ? 10 : 13) + 1; }
    return need > 26 ? Math.round(need) : 0;
  };
  // 짧은 코드는 중간에서 끊지 않음. 표에서는 이름 26자, 빈칸이 든 것은 8자까지
  const shortCodes = (root) => $$(':not(pre) > code', root).forEach((c) => {
    const n = c.textContent.length, cell = c.closest('td');
    if (n <= (cell ? 8 : 14) || (cell && n <= 26 && !/\s/.test(c.textContent))) c.classList.add('whole');
  });
  const tables = (root, title) => $$('table', root).forEach((t) => {
    const box = make('<div class="table" tabindex="0" role="group" aria-label="표"></div>'), info = t.closest('.wiki-info');
    if (info) { // 글 머리의 정보 상자: 제목 줄은 글 제목과 같으면 화면에서 뺌
      box.classList.add('brief');
      const head = $('th[colspan]', t)?.parentElement;
      if (head) { const name = head.textContent.trim(); head.remove(); if (name !== title) box.append(make(`<p class="name">${esc(name)}</p>`)); }
    } else { const w = tableWidth(t); if (w) box.style.setProperty('--tw', w + 'em'); }
    (info || t).replaceWith(box); box.append(t);
  });

  // 코드 상자: 언어 이름·줄 번호·복사
  const LANG = { cpp: 'C++', c: 'C', python: 'Python', py: 'Python', bash: 'Bash', sh: 'Shell', yaml: 'YAML', json: 'JSON', js: 'JavaScript', rust: 'Rust', xml: 'XML', cmake: 'CMake' };
  const codes = async (root) => {
    const all = $$('pre > code', root), langOf = (c) => (c.className.match(/language-(\S+)/) || [])[1] || '';
    if (all.some((c) => LANG[langOf(c)]) && !window.hljs) await script('https://cdn.jsdelivr.net/gh/highlightjs/cdn-release@11.9.0/build/highlight.min.js').catch(() => {});
    for (const code of all) {
      const lang = langOf(code), plain = !LANG[lang], open = [];
      if (!plain && window.hljs?.getLanguage(lang)) hljs.highlightElement(code);
      const lines = code.innerHTML.replace(/\n$/, '').split('\n').map((line) => {
        const pre = open.join('');
        for (const [t] of line.matchAll(/<span[^>]*>|<\/span>/g)) t[1] === '/' ? open.pop() : open.push(t);
        return `<span class="ln">${pre}${line}${'</span>'.repeat(open.length)}</span>`;
      });
      code.parentElement.replaceWith(make(`<div class="code${plain ? ' plain' : ''}" translate="no"><div class="code-head"><i></i><i></i><i></i><span>${LANG[lang] || '텍스트'}</span><button type="button" class="copy">복사</button></div><pre tabindex="0"><code>${lines.join('')}</code></pre></div>`));
    }
  };

  // 그림·영상: 자리(크기)만 먼저 잡고, 화면에 가까워지면 풀어서 끼움
  // 첫 문장은 진하게, 그 뒤는 다음 줄에 옅게. 「그림 1.」의 점과 꾸밈·코드 한가운데에서는 자르지 않음
  const caption = (md) => {
    const whole = (s) => (s.match(/<\w/g) || []).length === (s.match(/<\//g) || []).length && s.split('`').length % 2 && s.split('**').length % 2;
    const cut = [...md.matchAll(/(?<!\d)[.?!](?=\s+\S)/g)].map((m) => m.index + 1).find((i) => whole(md.slice(0, i))) || md.length;
    const rest = md.slice(cut).trim();
    return `<figcaption>${marked.parseInline(md.slice(0, cut))}${rest ? ` <span>${marked.parseInline(rest)}</span>` : ''}</figcaption>`;
  };
  // 그림이나 영상 바로 뒤에 기울임 한 줄만 있으면 그 그림의 설명
  const italicAfter = (el) => {
    const p = el?.nextElementSibling, em = p?.matches('p') && p.children.length === 1 && p.firstElementChild;
    if (!em || em.nodeName !== 'EM' || em.textContent.trim() !== p.textContent.trim()) return '';
    p.remove();
    return em.innerHTML;
  };
  const figures = (root, media) => {
    const phone = matchMedia('(max-width: 640px)').matches, wait = new Map();
    for (const el of $$('img[data-sealed], video[data-sealed]', root)) {
      const whole = media[el.dataset.sealed], m = (phone && whole.small) || whole, p = el.closest('p');
      const alone = p && [...p.childNodes].every((n) => n.nodeName === 'BR' || n.dataset?.sealed || !n.textContent.trim()), last = alone && $$('[data-sealed]', p).at(-1) === el;
      const cap = el.dataset.cap || italicAfter(p ? last && p : el);
      const drawn = m.type.includes('svg') || m.poster?.type.includes('svg'), w = drawn ? Math.min(m.w, 880) : Math.min(m.w, 880, Math.round(720 * m.w / m.h));
      const alt = esc(el.alt || el.dataset.cap || ''), dims = `width="${m.w}" height="${m.h}" style="aspect-ratio:${m.w}/${m.h}"`;
      const body = el.tagName === 'VIDEO' ? `<video controls playsinline preload="metadata" ${dims} aria-label="${alt}"></video>`
        : m.poster ? `<div class="player" data-wait><img alt="${alt}" ${dims}><video muted loop playsinline preload="auto" aria-label="${alt}"></video></div>`
          : `<a class="zoom" href="#" aria-label="그림 크게 보기"><img alt="${alt}" ${dims}></a>`;
      const pan = el.parentElement.style.overflowX && el.style.minWidth; // 「옆으로 밀어 보는 그림」으로 적은 것은 그 너비를 지킴
      const fig = make(`<figure class="fig${drawn ? '' : ' shot'}" style="--w:${w}px${pan ? `;min-width:${pan}` : ''}">${body}${cap ? caption(cap) : ''}</figure>`);
      if (last) p.replaceWith(fig); else if (alone) { p.before(fig); el.remove(); } else el.replaceWith(fig);
      wait.set(fig, m);
    }
    for (const box of $$('.embed', root)) {
      const cap = italicAfter(box), fig = cap && make(`<figure class="fig">${caption(cap)}</figure>`);
      if (fig) { box.replaceWith(fig); fig.prepend(box); }
    }
    return wait;
  };
  const fill = async (fig, m, dec) => {
    const load = async (x) => URL.createObjectURL(new Blob([await dec(x.src)], { type: x.type }));
    const img = $('img', fig), video = $('video', fig), zoom = $('a.zoom', fig);
    try {
      if (img) img.src = await load(m.poster || m);
      if (zoom) zoom.href = img.src;
      if (video) { if (!img && m.poster) video.poster = await load(m.poster); video.src = await load(m); }
      $('.player', fig)?.dispatchEvent(new Event('loaded'));
    } catch { fig.prepend(make('<p class="sealed-lost">그림을 받지 못했습니다. 새로고침해 주세요.</p>')); }
  };

  // 제목 번호와 목차. 큰 제목(h2)에 번호를 적은 글은 적은 대로, 안 적은 글은 h2·h3 에 차례대로 매김. 번호 없는 제목은 목차에 이름만 나옴
  const headings = (root) => {
    const hs = $$('h2, h3, h4', root).filter((h) => !h.closest('details')), NUM = /^(\d+(?:\.\d+)*)\.?\s+/, count = [0, 0, 0], items = [];
    const own = (h) => NUM.exec(texts(h)[0]?.data)?.[1], written = hs.some((h) => h.nodeName === 'H2' && own(h));
    hs.forEach((h, i) => {
      const level = +h.nodeName[1] - 2, mine = own(h);
      count[level]++; count.fill(0, level + 1);
      const num = mine || (written || level > 1 ? '' : count.slice(0, level + 1).join('.')), id = 's-' + num.replaceAll('.', '-');
      if (mine) { const t = texts(h)[0]; t.data = t.data.replace(NUM, ''); }
      h.id = !num || level > 1 || items.some((x) => x.id === id) ? 's-x' + i : id;
      if (level < 2) items.push({ level: level + 2, id: h.id, title: (num && num + '. ') + h.textContent.replace(/MATHSLOT\d+X/g, '').trim() });
      if (num) h.prepend(make(`<span class="no">${num}.</span>`), ' ');
    });
    return items;
  };

  const openPost = async (hold) => {
    const box = hold.parentElement, article = box.closest('article'), src = hold.dataset.src;
    if (!keyText && remembered) keyText = await postKey(src.split('/').at(-2));
    if (!keyText) { box.innerHTML = LOCKED; return; }
    let post, dec;
    try { dec = await opener(); post = JSON.parse(text(await dec(src))); }
    catch (e) { box.innerHTML = e.offline ? OFFLINE : WRONG; return; }

    document.title = `${post.title} | ${document.title.split(' | ').pop()}`;
    $('h1', article).textContent = post.title;
    $('.lead', article).textContent = post.description;

    const saved = [], root = document.createElement('div');
    onlyDoubleTilde();
    root.innerHTML = marked.parse(footnotes(liftMath(post.md, saved)));
    const wait = figures(root, post.media);
    shortCodes(root);
    tables(root, post.title);
    mathBoxes(root, saved);
    await codes(root);
    const items = headings(root);
    glue(root);
    texts(root).forEach((t) => { if (SLOT.test(t.data)) t.data = t.data.replace(/MATHSLOT(\d+)X/g, (_, k) => saved[k]); });
    box.replaceChildren(...root.childNodes);
    if (items.length > 2) {
      article.classList.add('has-toc');
      $('.head', article).after(make(`<aside class="toc" aria-label="목차"><details open><summary>목차</summary><ol>${items.map((i) => `<li class="l${i.level}"><a href="#${i.id}">${esc(i.title)}</a></li>`).join('')}</ol></details></aside>`));
    }
    // 글 안 이동: 주소의 # 는 열쇠 자리라 바꾸지 않고 그 자리로만 옮김
    article.addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="#"]:not(.zoom)'), to = a && document.getElementById(decodeURIComponent(a.hash.slice(1)));
      if (a) e.preventDefault();
      to?.scrollIntoView();
    });

    const { enhance, spy } = await blog();
    enhance(box); spy();
    const near = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { near.unobserve(e.target); fill(e.target, wait.get(e.target), dec); } }), { rootMargin: '1200px' });
    wait.forEach((_, fig) => near.observe(fig));
    for (const a of $$('a[data-sealed]', box)) { // 내려받는 문서는 누를 때 풂
      const m = post.media[a.dataset.sealed];
      a.href = '#';
      a.addEventListener('click', async (e) => {
        if (a.href.startsWith('blob:')) return;
        e.preventDefault(); e.stopPropagation();
        a.href = URL.createObjectURL(new Blob([await dec(m.src)], { type: m.type })); a.click();
      });
    }
    if (saved.length) { await script('/assets/js/mathjax.js'); await script('https://cdn.jsdelivr.net/npm/mathjax@4/tex-mml-chtml.js').catch(() => {}); }
  };

  const openIndex = async (hold) => {
    const app = $('#worklog-app'), fromLink = !!keyText;
    keyText ||= remembered;
    if (!keyText) { app.innerHTML = LOCKED; return; }
    try {
      const dec = await opener();
      $('#worklog-data').textContent = text(await dec(hold.dataset.src));
    } catch (e) {
      if (!fromLink && !e.offline) localStorage.removeItem(STORE); // 열쇠가 바뀐 경우 옛 기억을 지움
      app.innerHTML = e.offline ? OFFLINE : WRONG;
      return;
    }
    if (fromLink) { // 맞는 주 열쇠는 기억하고 주소창에서는 지움(실수로 복사해 퍼지지 않게)
      localStorage.setItem(STORE, keyText);
      history.replaceState(null, '', location.pathname);
    }
    const note = make('<p class="sealed-note">이 브라우저가 업무일지 열쇠를 기억하고 있습니다. <button type="button">이 브라우저에서 지우기</button></p>');
    $('button', note).onclick = () => { localStorage.removeItem(STORE); location.replace(location.pathname); };
    hold.after(note);
    await script(hold.dataset.app);
  };

  addEventListener('hashchange', () => { if (hashKey()) location.reload(); }); // 링크를 붙여 넣어 # 뒤만 바뀐 경우
  $('.skip')?.addEventListener('click', (e) => { e.preventDefault(); const main = $('#main'); main.tabIndex = -1; main.focus(); }); // 주소의 열쇠를 지우지 않고 본문으로
  const post = $('#sealed'), index = $('#sealed-index');
  if (post) openPost(post);
  if (index) openIndex(index);
})();
