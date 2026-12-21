// 업무일지 잠금 글 풀기. 링크 # 뒤의 키로 브라우저 안에서만 풀고, 키는 서버로 가지 않는다.
(function () {
  const b64u = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
  const LOCK = '<p class="sealed-msg">🔒 링크를 받은 사람만 볼 수 있는 글입니다.</p>';
  const b64e = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const STORE = "worklog-master";  // 주 키 링크로 한 번 열면 이 브라우저가 기억 → 다음부터 링크 없이 열림
  const remembered = localStorage.getItem(STORE);
  let keyText = location.hash.slice(1);

  // 기억한 주 키로 글 키 만들기: 글 키 = HMAC-SHA256(주 키, "post:" + 글 이름) (발행기와 같은 식)
  async function postKeyFromMaster(slug) {
    const k = await crypto.subtle.importKey("raw", b64u(remembered), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    return b64e(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode("post:" + slug)));
  }

  async function opener() {
    const key = await crypto.subtle.importKey("raw", b64u(keyText), "AES-GCM", false, ["decrypt"]);
    return async (url) => {
      const b = new Uint8Array(await (await fetch(url)).arrayBuffer());
      return crypto.subtle.decrypt({ name: "AES-GCM", iv: b.slice(0, 12) }, key, b.slice(12));
    };
  }
  const text = (buf) => new TextDecoder().decode(buf);
  const loadScript = (src) => new Promise((ok, fail) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = fail; document.body.appendChild(s); });

  // 수식은 marked 가 건드리기 전에 떼어 두었다가 그대로 돌려놓는다(\\ · \, · _ · | 가 깨지지 않게). 코드는 건드리지 않는다.
  function protectMath(md) {
    const saved = [];
    const keep = (m) => { saved.push(m); return "MATHSLOT" + (saved.length - 1) + "X"; };
    const parts = md.split(/(```[\s\S]*?```|`[^`\n]*`)/);
    for (let i = 0; i < parts.length; i += 2) {
      parts[i] = parts[i].replace(/\$\$[\s\S]+?\$\$/g, keep).replace(/\$(?!\s)[^$\n]+?(?<!\s)\$/g, keep);
    }
    const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    return { md: parts.join(""), restore: (html) => html.replace(/MATHSLOT(\d+)X/g, (_, k) => esc(saved[+k])) };
  }

  // 나무위키식 각주: 본문 [^이름] → [1], 정의 줄 [^이름]: 설명 → 글 끝 각주 목록
  function footnotes(md) {
    const defs = {}, order = [];
    md = md.replace(/^\[\^([^\]]+)\]:[ \t]*(.+)$/gm, (_, id, t) => { defs[id] = t; return ""; });
    md = md.replace(/\[\^([^\]]+)\](?!:)/g, (m, id) => {
      if (!(id in defs)) return m;
      if (!order.includes(id)) order.push(id);
      const n = order.indexOf(id) + 1;
      return `<sup class="wiki-fn-ref"><a href="#fn-${n}" id="fnref-${n}">[${n}]</a></sup>`;
    });
    if (order.length) md += '\n\n<div class="wiki-fn">' + order.map((id, i) =>
      `<p id="fn-${i + 1}"><a href="#fnref-${i + 1}">[${i + 1}]</a> ${marked.parseInline(defs[id])}</p>`).join("") + "</div>\n";
    return md;
  }

  // 나무위키식 화면: 번호 제목 · 목차 상자 · 글 안 이동(주소 # 는 키라서 바꾸지 않음)
  function wikify(box) {
    const hs = [...box.querySelectorAll("h2, h3, h4")];
    const NUM = /^(\d+(?:\.\d+)*)\.?\s+/;
    const authored = hs.some((h) => NUM.test(h.textContent));
    const cnt = [0, 0, 0];
    const items = [];
    for (const h of hs) {
      const lv = +h.tagName[1] - 2;
      let num;
      const m = h.textContent.match(NUM);
      if (authored) {
        if (!m) continue;  // 번호 없는 제목(지도·영상 등)은 목차에서 뺌
        num = m[1];
        h.innerHTML = h.innerHTML.replace(/^(\d+(?:\.\d+)*)\.?\s+/, "");
      } else {
        cnt[lv]++; for (let k = lv + 1; k < 3; k++) cnt[k] = 0;
        num = cnt.slice(0, lv + 1).join(".");
      }
      h.id = "s-" + num;
      h.insertAdjacentHTML("afterbegin", `<a class="wiki-num" href="#wiki-toc">${num}.</a> `);
      items.push({ lv, num, text: h.textContent.replace(/^\S+\s/, "") });
    }
    if (items.filter((i) => i.lv === 0).length >= 3) {
      const toc = document.createElement("nav");
      toc.className = "wiki-toc"; toc.id = "wiki-toc";
      toc.innerHTML = '<div class="wiki-toc-title">목차</div>' + items.map((i) =>
        `<div class="wiki-toc-l${i.lv}"><a href="#s-${i.num}">${i.num}.</a> ${i.text}</div>`).join("");
      const first = box.querySelector("h2");
      first.before(toc);
    }
    box.addEventListener("click", (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const t = document.getElementById(decodeURIComponent(a.getAttribute("href").slice(1)));
      if (!t) return;
      e.preventDefault();
      t.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  // 코드 상자: 색 입히기(highlight.js) · 줄 번호 · 언어 이름 · 복사 단추 (코드 설명 사이트들이 흔히 쓰는 모양)
  const HLJS = "https://cdn.jsdelivr.net/gh/highlightjs/cdn-release@11.9.0/build/highlight.min.js";
  const CODE_FONT = "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600&family=Nanum+Gothic+Coding:wght@400;700&display=swap";
  const LANG = { cpp: "C++", c: "C", python: "Python", py: "Python", bash: "Bash", sh: "Shell", yaml: "YAML", json: "JSON", js: "JavaScript", rust: "Rust" };
  async function decorateCode(box) {
    const codes = [...box.querySelectorAll("pre > code")];
    if (!codes.length) return;
    if (!document.querySelector(`link[href="${CODE_FONT}"]`)) {
      const l = document.createElement("link"); l.rel = "stylesheet"; l.href = CODE_FONT; document.head.appendChild(l);
    }
    if (!window.hljs) { try { await loadScript(HLJS); } catch (e) { /* 색 없이 보여 줌 */ } }
    for (const code of codes) {
      const pre = code.parentElement;
      const lang = (code.className.match(/language-(\S+)/) || [])[1] || "";
      if (window.hljs && lang && hljs.getLanguage(lang)) hljs.highlightElement(code);
      // 줄마다 감싸 줄 번호를 같은 줄 상자 안에 둠(한글 글꼴이 섞여도 번호와 코드 높이가 어긋나지 않게)
      const raw = code.textContent;  // 복사용 원문(줄바꿈 그대로)
      const open = [];
      code.innerHTML = code.innerHTML.replace(/\n$/, "").split("\n").map((line) => {
        const pre = open.join("");
        for (const m of line.matchAll(/<span[^>]*>|<\/span>/g)) m[0][1] === "/" ? open.pop() : open.push(m[0]);
        return `<span class="ln">${pre}${line}${"</span>".repeat(open.length)}</span>`;
      }).join("");
      const wrap = document.createElement("div"); wrap.className = "codebox";
      const head = document.createElement("div"); head.className = "codebox-head";
      head.innerHTML = `<span class="codebox-dots"><i></i><i></i><i></i></span><span class="codebox-lang">${LANG[lang] || lang || "코드"}</span><button type="button">복사</button>`;
      head.querySelector("button").onclick = async (e) => {
        await navigator.clipboard.writeText(raw);
        e.target.textContent = "복사됨"; setTimeout(() => (e.target.textContent = "복사"), 1200);
      };
      pre.replaceWith(wrap); wrap.append(head, pre);
    }
  }

  // 말풍선: 밑줄 말(.eqref 식, .tip 용어)에 마우스를 올리거나 누르면 화면 위 떠 있는 상자로 보여 줌(표 안에서도 안 잘리게 고정 위치)
  // 「12-07~12-11 … 0.1~0.2」 처럼 물결표 두 개가 취소선이 되지 않게: 취소선은 ~~두 개~~ 만
  function tildeOnlyDouble() {
    if (marked.__wlTilde) return; marked.__wlTilde = true;
    marked.use({ tokenizer: { del(src) {
      const m = /^~~(?=[^\s~])([\s\S]*?[^\s~])~~(?!~)/.exec(src);
      return m ? { type: "del", raw: m[0], text: m[1], tokens: this.lexer.inlineTokens(m[1]) } : undefined;
    } } });
  }

  function tooltips(box) {
    const pop = document.createElement("div"); pop.id = "wl-pop"; document.body.appendChild(pop);
    let timer = 0;
    const place = (el) => {
      pop.style.display = "block";
      const r = el.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight, m = 8;
      pop.style.left = Math.min(Math.max(m, r.left), window.innerWidth - w - m) + "px";
      let y = r.top - h - 8; if (y < m) y = r.bottom + 8;
      pop.style.top = y + "px";
    };
    const hide = () => { pop.style.display = "none"; pop.classList.remove("wl-pop-link"); };
    const later = () => { clearTimeout(timer); timer = setTimeout(hide, 250); };
    const keep = () => clearTimeout(timer);
    pop.addEventListener("mouseenter", keep); pop.addEventListener("mouseleave", later);
    // 식·용어 말풍선: 숨겨 둔 풀이를 보여 줌
    for (const el of box.querySelectorAll(".eqref, .tip")) {
      const body = el.querySelector(":scope > .eqref-tip, :scope > .tip-body"); if (!body) continue;
      const show = () => { keep(); pop.classList.toggle("wl-pop-link", !!body.querySelector("a")); pop.innerHTML = body.innerHTML; place(el); };
      el.addEventListener("mouseenter", show); el.addEventListener("mouseleave", later);
      el.addEventListener("focus", show); el.addEventListener("blur", later);
    }
    // 출처 각주 [n]: 글 끝 각주 내용(설명 + 누를 수 있는 링크)을 말풍선으로
    for (const a of box.querySelectorAll(".wiki-fn-ref a")) {
      const fn = document.getElementById(a.getAttribute("href").slice(1)); if (!fn) continue;
      const show = () => {
        keep(); const c = fn.cloneNode(true); c.querySelector("a[href^='#fnref']")?.remove();
        pop.innerHTML = `<div class="wl-pop-head">출처 ${a.textContent}</div>` + c.innerHTML;
        pop.classList.add("wl-pop-link"); place(a);
      };
      a.addEventListener("mouseenter", show); a.addEventListener("mouseleave", later);
      a.addEventListener("focus", show); a.addEventListener("blur", later);
    }
    window.addEventListener("scroll", hide, { passive: true });
  }

  async function openPost(box) {
    if (!keyText && remembered) keyText = await postKeyFromMaster(box.dataset.src.split("/").slice(-2)[0]);
    if (!keyText) { box.innerHTML = LOCK; return; }
    try {
      const dec = await opener();
      const post = JSON.parse(text(await dec(box.dataset.src)));
      document.title = post.title + " | " + document.title.split(" | ").pop();
      const h1 = document.querySelector("h1"); if (h1) h1.textContent = post.title;
      const sub = document.querySelector(".post-desc, header p.text-muted"); if (sub) sub.textContent = post.description || "";
      const math = protectMath(post.md);
      tildeOnlyDouble();
      box.innerHTML = math.restore(marked.parse(footnotes(math.md)));
      for (const t of box.querySelectorAll("table")) {  // 테마 표 모양은 .table-wrapper 안의 표에만 붙음
        const w = document.createElement("div"); w.className = "table-wrapper";
        t.replaceWith(w); w.appendChild(t);
      }
      wikify(box);
      await decorateCode(box);
      for (const el of box.querySelectorAll("[data-sealed]")) {  // 그림·영상도 같은 키로 풀어서 붙임
        const m = post.media[el.dataset.sealed];
        if (!m) continue;
        const url = URL.createObjectURL(new Blob([await dec(m.src)], { type: m.type }));
        el.tagName === "A" ? (el.href = url) : (el.src = url);
      }
      tooltips(box);
      if (window.MathJax && MathJax.typesetPromise) MathJax.typesetPromise([box]);
    } catch (err) {
      box.innerHTML = '<p class="sealed-msg">🔒 키가 맞지 않아 열 수 없습니다. 받은 링크 전체(# 뒤까지)를 확인하세요.</p>';
    }
  }

  async function openIndex(box) {
    const app = document.getElementById("worklog-app");
    const fromLink = !!keyText;
    if (!keyText) keyText = remembered || "";
    if (!keyText) { app.innerHTML = LOCK.replace("글", "기록"); return; }
    try {
      const dec = await opener();
      document.getElementById("worklog-data").textContent = text(await dec(box.dataset.src));
      if (fromLink) {  // 맞는 주 키 → 기억하고 주소창에서 키 지움(실수로 복사해 퍼지지 않게)
        localStorage.setItem(STORE, keyText);
        history.replaceState(null, "", location.pathname);
      }
      const note = document.createElement("p");
      note.className = "sealed-note";
      note.innerHTML = '이 브라우저는 업무일지 열쇠를 기억하고 있어요. <a href="#" id="sealed-forget">이 브라우저에서 잊기</a>';
      box.after(note);
      document.getElementById("sealed-forget").onclick = (e) => { e.preventDefault(); localStorage.removeItem(STORE); location.replace(location.pathname); };
      app.innerHTML = '<p class="hx-loading">기록을 불러오는 중…</p>';
      await loadScript(box.dataset.app);
    } catch (err) {
      if (!fromLink) localStorage.removeItem(STORE);  // 열쇠가 바뀐 경우 옛 기억 지움
      app.innerHTML = '<p class="sealed-msg">🔒 키가 맞지 않아 열 수 없습니다.</p>';
    }
  }

  window.addEventListener("hashchange", () => location.reload());  // 링크를 붙여 넣어 # 만 바뀐 경우
  const post = document.getElementById("sealed");
  if (post) openPost(post);
  const index = document.getElementById("sealed-index");
  if (index) openIndex(index);
})();
