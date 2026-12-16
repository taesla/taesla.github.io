// 손코딩 글 안의 코드 편집기·채점기. <div class="judge" data-bank=… data-signature=… data-minutes=…> 마다 하나씩 붙는다.
(function () {
  const BASE = document.currentScript.src.replace(/judge\.js.*$/, "");
  const TIME_LIMIT_S = 30;  // 제출 한 번 전체 시간 한도
  let worker = null, workerReady = null;

  function startWorker() {
    worker = new Worker(BASE + "judge_worker.js");
    workerReady = new Promise((ok, fail) => {
      worker.onmessage = (e) => (e.data.type === "ready" ? ok() : e.data.type === "fail" && fail(e.data.error));
    });
  }

  function judge(bank, code, mode) {  // 한 번 채점. 시간 한도를 넘기면 워커를 끊고 새로 띄운다.
    if (!worker) startWorker();
    return workerReady.then(() => new Promise((ok) => {
      const timer = setTimeout(() => { worker.terminate(); worker = null; ok({ timeout: true }); }, TIME_LIMIT_S * 1000);
      worker.onmessage = (e) => { if (e.data.type === "result") { clearTimeout(timer); ok(e.data.data); } };
      worker.postMessage({ bank, code, mode });
    }));
  }

  const esc = (s) => String(s ?? "").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);

  function render(res, mode) {
    if (res.timeout) return `<div class="jg-bad">시간 초과: ${TIME_LIMIT_S}초 안에 끝나지 않았습니다. 무한 반복이나 느린 복잡도를 확인하세요.</div>`;
    if (res.error) return `<div class="jg-bad">오류</div><pre>${esc(res.error)}</pre>`;
    const total = res.cases.length, pass = res.cases.filter((c) => c.ok).length;
    const allOk = total > 0 && pass === total && (!res.stress || res.stress.ok);
    let h = `<div class="${allOk ? "jg-ok" : "jg-bad"}">${mode === "submit" ? (allOk ? "통과" : "실패") : "예시 실행"} · ${pass}/${total} 맞음</div>`;
    res.cases.forEach((c, i) => {
      h += `<details class="jg-case" ${c.ok ? "" : "open"}><summary>${c.ok ? "✓" : "✗"} ${c.kind} ${i + 1}${c.ms != null ? ` · ${c.ms} ms` : ""}</summary>`
        + `<div>입력 <code>${esc(c.input)}</code></div>`
        + (c.error ? `<pre>${esc(c.error)}</pre>` : `<div>내 답 <code>${esc(c.got)}</code></div><div>정답 <code>${esc(c.want)}</code></div>`)
        + (c.stdout ? `<div>print 출력</div><pre>${esc(c.stdout)}</pre>` : "") + `</details>`;
    });
    if (res.stress) {
      const s = res.stress;
      h += s.ok ? `<div class="jg-ok">무작위 대조 ${s.n}번 통과 (느린 정답과 비교)</div>`
        : `<div class="jg-bad">무작위 대조 ${s.n + 1}번째에서 다름</div><div>입력 <code>${esc(s.input)}</code></div>`
          + (s.error ? `<pre>${esc(s.error)}</pre>` : `<div>내 답 <code>${esc(s.got)}</code></div><div>정답 <code>${esc(s.want)}</code></div>`);
    }
    return h;
  }

  function mount(box) {
    const key = "judge:" + box.dataset.bank;
    const start = box.dataset.signature + "\n    pass\n";
    box.innerHTML = `<div class="jg-bar"><button class="jg-timer">⏱ ${box.dataset.minutes || 45}:00 시작</button>`
      + `<button class="jg-run">예시 실행</button><button class="jg-submit">제출</button><button class="jg-reset">처음 코드로</button>`
      + `<span class="jg-status"></span></div><textarea></textarea><div class="jg-out"></div>`;
    const ta = box.querySelector("textarea"), out = box.querySelector(".jg-out"), status = box.querySelector(".jg-status");
    ta.value = localStorage.getItem(key) || start;
    const cm = window.CodeMirror ? CodeMirror.fromTextArea(ta, { mode: "python", lineNumbers: true, indentUnit: 4,
      matchBrackets: true, extraKeys: { Tab: (c) => c.replaceSelection("    "), "Ctrl-Enter": () => go("run"), "Cmd-Enter": () => go("run") } }) : null;
    const getCode = () => (cm ? cm.getValue() : ta.value);
    const save = () => localStorage.setItem(key, getCode());
    cm ? cm.on("change", save) : ta.addEventListener("input", save);
    let bankSrc = null;
    async function go(mode) {
      save();
      status.textContent = worker ? "채점 중…" : "파이썬 불러오는 중(처음 한 번, 몇 초)…";
      box.querySelectorAll("button").forEach((b) => (b.disabled = true));
      try {
        bankSrc = bankSrc || (await (await fetch(BASE + "bank/" + box.dataset.bank + ".py")).text());
        out.innerHTML = render(await judge(bankSrc, getCode(), mode), mode);
      } catch (err) {
        out.innerHTML = `<div class="jg-bad">불러오기 실패</div><pre>${esc(err)}</pre>`;
      }
      status.textContent = "";
      box.querySelectorAll("button").forEach((b) => (b.disabled = false));
    }
    box.querySelector(".jg-run").onclick = () => go("run");
    box.querySelector(".jg-submit").onclick = () => go("submit");
    box.querySelector(".jg-reset").onclick = () => { if (confirm("처음 코드로 되돌릴까요?")) { cm ? cm.setValue(start) : (ta.value = start); save(); } };
    const tb = box.querySelector(".jg-timer");
    tb.onclick = () => {  // 남은 시간 표시, 0 이 되면 빨갛게
      if (tb.dataset.on) return;
      tb.dataset.on = 1;
      let left = (+box.dataset.minutes || 45) * 60;
      const tick = () => { tb.textContent = `⏱ ${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`; if (left-- <= 0) { tb.classList.add("jg-over"); clearInterval(t); } };
      tick(); const t = setInterval(tick, 1000);
    };
  }

  document.querySelectorAll(".judge").forEach(mount);
})();
