// 손코딩 글 안의 코드 편집기·채점기. <div class="judge" data-bank=… data-signature=… data-minutes=…> 마다 하나씩 붙는다.
(function () {
  const BASE = document.currentScript.src.replace(/judge\.js.*$/, "");
  const TIME_LIMIT_S = 30;  // 제출 한 번 전체 시간 한도
  let worker = null, workerReady = null;

  function startWorker() {
    worker = new Worker(BASE + "judge_worker.js");
    workerReady = new Promise((ok, fail) => {
      worker.onmessage = (e) => (e.data.type === "ready" ? ok() : e.data.type === "fail" && fail(e.data.error));
      worker.onerror = (e) => fail(e.message || "채점기를 받지 못했습니다.");
    }).catch((err) => { worker.terminate(); worker = null; throw err; });  // 다시 누르면 처음부터 새로 받게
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

  const pair = (rows) => `<dl>${rows.map(([k, v]) => `<dt>${k}</dt><dd><code>${esc(v)}</code></dd>`).join("")}</dl>`;
  const sum = (ok, head, text) => `<p class="jg-sum ${ok ? "ok" : "no"}"><b>${head}</b> ${text}</p>`;

  function render(res, mode) {
    if (res.timeout) return sum(false, "시간 초과", `${TIME_LIMIT_S}초 안에 끝나지 않았습니다. 무한 반복이 있는지, 계산이 너무 많은지 확인하세요.`);
    if (res.error) return sum(false, "오류", "코드를 실행하지 못했습니다.") + `<pre>${esc(res.error)}</pre>`;
    const total = res.cases.length, pass = res.cases.filter((c) => c.ok).length, s = res.stress;
    const allOk = total > 0 && pass === total && (!s || s.ok);
    const seen = {}, name = res.cases.map((c) => `${c.kind} ${(seen[c.kind] = (seen[c.kind] || 0) + 1)}`), miss = res.cases.findIndex((c) => !c.ok);
    let h = sum(allOk, mode === "run" ? "예시 실행" : allOk ? "통과" : "실패", pass === total ? `${total}개 모두 맞음` : mode === "run" ? `${total}개 중 ${pass}개 맞음` : `${name[miss]}에서 틀림`);
    if (s) h += s.ok ? sum(true, "무작위 대조", `느린 정답과 ${s.n}번 견주어 모두 같음`)
      : sum(false, "무작위 대조", `${s.n + 1}번째에서 답이 다름`) + pair([["입력", s.input], ...(s.error ? [] : [["내 답", s.got], ["정답", s.want]])]) + (s.error ? `<pre>${esc(s.error)}</pre>` : "");
    const good = mode === "submit" ? res.cases.map((c, i) => [c, i]).filter(([c]) => c.ok) : [];  // 제출에서 맞은 시험은 표 하나로 접어 둠
    return h + res.cases.map((c, i) => good.some(([, j]) => j === i) ? "" : `<details${c.ok && !c.stdout ? "" : " open"}><summary><b class="${c.ok ? "ok" : "no"}">${c.ok ? "맞음" : "틀림"}</b> ${name[i]}${c.ms != null ? ` <small>${c.ms} ms</small>` : ""}</summary>`
      + pair([["입력", c.input], ...(c.error ? [] : [["내 답", c.got], ["정답", c.want]])]) + (c.error ? `<pre>${esc(c.error)}</pre>` : "")
      + (c.stdout ? `<p>print로 찍은 것</p><pre>${esc(c.stdout)}</pre>` : "") + `</details>`).join("")
      + (good.length ? `<details><summary>맞은 시험 ${good.length}개 보기</summary><div class="table"><table><thead><tr><th>시험</th><th>입력</th><th>답</th><th>걸린 시간</th></tr></thead><tbody>${good.map(([c, i]) =>
        `<tr><td>${name[i]}</td><td><code>${esc(c.input)}</code></td><td><code>${esc(c.got)}</code></td><td>${c.ms} ms</td></tr>`).join("")}</tbody></table></div></details>` : "");
  }

  function mount(box) {
    const key = "judge:" + box.dataset.bank, minutes = +box.dataset.minutes || 45;
    const start = box.dataset.signature + "\n    pass\n";
    box.innerHTML = `<div class="code-head"><i></i><i></i><i></i><span>Python</span><button type="button" class="jg-timer">${minutes}분 타이머</button><button type="button" class="jg-reset">처음 코드로</button></div>`
      + `<textarea aria-label="답안 코드" spellcheck="false"></textarea>`
      + `<div class="jg-bar"><button type="button" class="jg-run">예시 실행</button><button type="button" class="jg-submit">제출</button><span class="jg-status" role="status"></span></div><div class="jg-out" aria-live="polite"></div>`;
    const ta = box.querySelector("textarea"), out = box.querySelector(".jg-out"), status = box.querySelector(".jg-status");
    ta.value = localStorage.getItem(key) || start;
    const cm = window.CodeMirror ? CodeMirror.fromTextArea(ta, { mode: "python", theme: "judge", lineNumbers: true, indentUnit: 4, viewportMargin: Infinity,
      screenReaderLabel: "답안 코드. Esc를 누르면 편집기에서 나갑니다",
      matchBrackets: true, extraKeys: { Tab: (c) => c.replaceSelection("    "), Esc: (c) => c.getInputField().blur(), "Ctrl-Enter": () => go("run"), "Cmd-Enter": () => go("run") } }) : null;
    document.fonts?.ready.then(() => cm?.refresh());  // 글꼴이 늦게 오면 글자 폭을 다시 잼
    const getCode = () => (cm ? cm.getValue() : ta.value);
    const save = () => localStorage.setItem(key, getCode());
    cm ? cm.on("change", save) : ta.addEventListener("input", save);
    let bankSrc = null;
    async function go(mode) {
      save();
      status.textContent = worker ? "채점 중입니다." : "파이썬을 불러오는 중입니다. 처음 한 번만 몇 초 걸립니다.";
      const buttons = box.querySelectorAll(".jg-bar button");
      buttons.forEach((b) => (b.disabled = true));
      try {
        bankSrc = bankSrc || (await (await fetch(BASE + "bank/" + box.dataset.bank + ".py")).text());
        out.innerHTML = render(await judge(bankSrc, getCode(), mode), mode);
      } catch (err) {
        out.innerHTML = sum(false, "불러오기 실패", "인터넷 연결을 확인하고 다시 눌러 주세요.") + `<pre>${esc(err)}</pre>`;
      }
      status.textContent = "";
      buttons.forEach((b) => (b.disabled = false));
    }
    box.querySelector(".jg-run").onclick = () => go("run");
    box.querySelector(".jg-submit").onclick = () => go("submit");
    box.querySelector(".jg-reset").onclick = () => { if (confirm("지금 코드를 지우고 처음 코드로 되돌릴까요?")) { cm ? cm.setValue(start) : (ta.value = start); save(); } };
    const tb = box.querySelector(".jg-timer");
    let clock = 0;
    tb.onclick = () => {  // 누르면 시작, 다시 누르면 멈추고 처음으로
      if (clock) { clearInterval(clock); clock = 0; tb.textContent = `${minutes}분 타이머`; tb.classList.remove("over"); return; }
      const end = Date.now() + minutes * 60000;
      const tick = () => {
        const left = Math.max(0, Math.round((end - Date.now()) / 1000));
        tb.textContent = left ? `남은 시간 ${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}` : "시간 끝";
        tb.classList.toggle("over", !left);
      };
      tick(); clock = setInterval(tick, 1000);
    };
  }

  document.querySelectorAll(".judge").forEach(mount);
})();
