// 업무일지 잠금 글 풀기. 링크 # 뒤의 키로 브라우저 안에서만 풀고, 키는 서버로 가지 않는다.
(function () {
  const b64u = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
  const LOCK = '<p class="sealed-msg">🔒 링크를 받은 사람만 볼 수 있는 글입니다.</p>';
  const keyText = location.hash.slice(1);

  async function opener() {
    const key = await crypto.subtle.importKey("raw", b64u(keyText), "AES-GCM", false, ["decrypt"]);
    return async (url) => {
      const b = new Uint8Array(await (await fetch(url)).arrayBuffer());
      return crypto.subtle.decrypt({ name: "AES-GCM", iv: b.slice(0, 12) }, key, b.slice(12));
    };
  }
  const text = (buf) => new TextDecoder().decode(buf);
  const loadScript = (src) => new Promise((ok, fail) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = fail; document.body.appendChild(s); });

  async function openPost(box) {
    if (!keyText) { box.innerHTML = LOCK; return; }
    try {
      const dec = await opener();
      const post = JSON.parse(text(await dec(box.dataset.src)));
      document.title = post.title + " | " + document.title.split(" | ").pop();
      const h1 = document.querySelector("h1"); if (h1) h1.textContent = post.title;
      const sub = document.querySelector(".post-desc, header p.text-muted"); if (sub) sub.textContent = post.description || "";
      box.innerHTML = marked.parse(post.md);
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
    if (!keyText) { app.innerHTML = LOCK.replace("글", "기록"); return; }
    try {
      const dec = await opener();
      document.getElementById("worklog-data").textContent = text(await dec(box.dataset.src));
      app.innerHTML = '<p class="hx-loading">기록을 불러오는 중…</p>';
      await loadScript(box.dataset.app);
    } catch (err) {
      app.innerHTML = '<p class="sealed-msg">🔒 키가 맞지 않아 열 수 없습니다.</p>';
    }
  }

  window.addEventListener("hashchange", () => location.reload());  // 링크를 붙여 넣어 # 만 바뀐 경우
  const post = document.getElementById("sealed");
  if (post) openPost(post);
  const index = document.getElementById("sealed-index");
  if (index) openIndex(index);
})();
