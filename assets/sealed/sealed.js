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
      box.innerHTML = math.restore(marked.parse(math.md));
      for (const t of box.querySelectorAll("table")) {  // 테마 표 모양은 .table-wrapper 안의 표에만 붙음
        const w = document.createElement("div"); w.className = "table-wrapper";
        t.replaceWith(w); w.appendChild(t);
      }
      for (const el of box.querySelectorAll("[data-sealed]")) {  // 그림·영상도 같은 키로 풀어서 붙임
        const m = post.media[el.dataset.sealed];
        if (!m) continue;
        const url = URL.createObjectURL(new Blob([await dec(m.src)], { type: m.type }));
        el.tagName === "A" ? (el.href = url) : (el.src = url);
      }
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
