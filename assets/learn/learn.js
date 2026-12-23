// 손코딩 강의: 한 단계씩 넘기는 그림(.lrn-step)과 퀴즈(.lrn-quiz). 퀴즈 기록은 이 브라우저 localStorage 에만 남는다.
(function () {
  const BASE = document.currentScript.src.replace(/learn\.js.*$/, "");
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const rich = (s) => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>");

  // ── 한 단계씩 보는 그림 ──
  function mountStep(box) {
    const d = JSON.parse(box.dataset.steps), last = d.frames.length - 1;
    let at = 0, timer = null;
    box.innerHTML = `<p class="lrn-title">${rich(d.title)}</p><div class="lrn-stage"></div><p class="lrn-note" aria-live="polite"></p>`
      + `<div class="lrn-bar"><button type="button" data-go="-1">이전</button><button type="button" class="lrn-main" data-go="1">다음</button>`
      + `<button type="button" data-play>자동 재생</button><span class="lrn-count"></span></div>`;
    const $ = (s) => box.querySelector(s);
    function draw() {
      const f = d.frames[at];
      const grid = !f.grid ? "" : `<div class="lrn-grid" style="--cols:${f.grid.cells[0].length}">` + f.grid.cells.map((r, i) =>
        [...r].map((c, j) => `<div class="lrn-cell ${((f.grid.state || [])[i] || [])[j] || ""}">${esc(c) || "&nbsp;"}</div>`).join("")).join("") + `</div>`;
      $(".lrn-stage").innerHTML = (f.svg || "") + grid + (f.rows || []).map((r) => `<div class="lrn-row"><div class="lrn-name">${rich(r.name)}</div><div class="lrn-cells">`
        + r.cells.map((c, i) => `<div class="lrn-col"><div class="lrn-cell ${(r.state || [])[i] || ""}">${esc(c) || "&nbsp;"}</div>`
          + (r.idx === false ? "" : `<span class="lrn-idx">${i}</span>`)
          + (r.marks ? `<span class="lrn-mark">${esc(r.marks[i] || "")}</span>` : "") + `</div>`).join("") + `</div></div>`).join("")
        + `<div class="lrn-vars">${(f.vars || []).map(([k, v]) => `<span>${esc(k)} <b>${esc(v)}</b></span>`).join("")}</div>`;
      $(".lrn-note").innerHTML = rich(f.note);
      $(".lrn-count").textContent = `${at + 1} / ${last + 1}`;
      $('[data-go="-1"]').disabled = at === 0;
      $('[data-go="1"]').disabled = at === last;
    }
    const stop = () => { clearInterval(timer); timer = null; $("[data-play]").textContent = "자동 재생"; };
    box.querySelectorAll("[data-go]").forEach((b) => (b.onclick = () => { stop(); at = Math.min(last, Math.max(0, at + +b.dataset.go)); draw(); }));
    $("[data-play]").onclick = () => {
      if (timer) return stop();
      if (at === last) at = 0;
      draw();
      $("[data-play]").textContent = "멈춤";
      timer = setInterval(() => { at++; draw(); if (at === last) stop(); }, 2500);
    };
    draw();
  }

  // ── 퀴즈 기록: 틀리면 1일 뒤, 맞히면 1주 → 4주 → 3달 뒤 다시(일요일에 고친 문제도 다음 토요일에 나오게 하루 당김) ──
  const KEY = "learn:quiz", GAPS = [1, 6, 27, 90], SIZE = 10;
  const read = (k, or) => { try { return JSON.parse(localStorage.getItem(k)) ?? or; } catch { return or; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* 저장이 막힌 브라우저에서는 기록 없이 푼다 */ } };
  const dayStr = (add = 0) => { const t = new Date(); t.setDate(t.getDate() + add);
    return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`; };
  function record(id, ok) {
    const all = read(KEY, {}), old = all[id] || { box: 0 };
    if (old.day === dayStr()) return;  // 그날 첫 답만 기록
    const box = ok ? Math.min(old.box + 1, GAPS.length - 1) : 0;
    all[id] = { box, ok, day: dayStr(), due: dayStr(GAPS[box]) };
    write(KEY, all);
  }
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function pick(bank, from, to, onlyDue) {  // 틀렸던 것 → 이번 주 → 복습 날이 된 것 → 나머지
    const st = read(KEY, {}), today = dayStr(), out = [];
    const add = (list, max) => { for (const q of list) { if (out.length >= SIZE || max <= 0) break; if (!out.includes(q)) { out.push(q); max--; } } };
    const due = (q) => st[q.id] && st[q.id].due <= today, wrong = (q) => due(q) && !st[q.id].ok;
    add(shuffle(bank.filter(wrong)), onlyDue ? SIZE : 4);
    if (onlyDue) return shuffle(out);
    const days = {};  // 이번 주 문제는 날마다 고르게, 안 풀어 본 것 먼저
    shuffle(bank.filter((q) => q.day >= from && q.day <= to)).sort((a, b) => !!st[a.id] - !!st[b.id]).forEach((q) => (days[q.day] = days[q.day] || []).push(q));
    const week = [];
    for (let i = 0; i < SIZE; i++) shuffle(Object.values(days)).forEach((l) => l[i] && week.push(l[i]));
    add(week, 6);
    add(shuffle(bank.filter((q) => q.day < from && due(q))), SIZE);
    add(shuffle(bank.filter((q) => q.day < from)), SIZE);
    add(week, SIZE);
    const mixed = [];  // 같은 날 문제가 잇달아 나오지 않게 섞기
    let rest = shuffle(out);
    while (rest.length) {
      const prev = mixed.length ? mixed[mixed.length - 1].day : null;
      const cnt = (d) => rest.filter((q) => q.day === d).length;
      const can = rest.filter((q) => q.day !== prev).sort((a, b) => cnt(b.day) - cnt(a.day));
      const q = can[0] || rest[0];
      mixed.push(q); rest = rest.filter((x) => x !== q);
    }
    return mixed;
  }

  function ask(q, host, done) {
    const el = document.createElement("div");
    el.className = "lrn-q";
    const order = shuffle(q.choices.map((c, i) => i));
    el.innerHTML = `<p>${rich(q.q)}</p>${q.code ? `<pre tabindex="0">${esc(q.code)}</pre>` : ""}<div class="lrn-choices">`
      + order.map((i) => `<button type="button" data-i="${i}">${q.plain ? esc(q.choices[i]) : `<code>${esc(q.choices[i])}</code>`}</button>`).join("")
      + `<button type="button" data-i="-1">모르겠음</button></div><div class="lrn-why" aria-live="polite"></div>`;
    host.append(el);
    el.querySelectorAll("button").forEach((b) => (b.onclick = () => {
      if (el.dataset.done) return;
      el.dataset.done = 1;
      const ok = +b.dataset.i === q.ans;
      el.querySelector(`[data-i="${q.ans}"]`).classList.add("ok");
      if (!ok) b.classList.add("no");
      el.querySelector(".lrn-why").innerHTML = `<p><b class="${ok ? "ok" : "no"}">${ok ? "맞음" : "틀림"}</b> ${rich(q.why)}</p>`;
      record(q.id, ok);
      done && done(ok, el);
    }));
  }

  async function mountQuiz(box) {
    let bank;
    try { bank = await (await fetch(BASE + "bank.json?v=" + box.dataset.v)).json(); }
    catch { box.textContent = "문제를 불러오지 못했습니다. 새로고침해 주세요."; return; }
    box.textContent = "";
    if (box.dataset.ids) {  // 강의 안 확인 문제
      box.dataset.ids.split(",").forEach((id) => ask(bank.find((q) => q.id === id), box));
      return;
    }
    const doneKey = "learn:done:" + box.dataset.set;
    const more = () => {  // 다 푼 뒤 다른 문제 더 풀기
      const b = document.createElement("button");
      b.type = "button"; b.textContent = "섞어서 10문제 더";
      b.onclick = () => run(pick(bank, +box.dataset.from, +box.dataset.to, false));
      box.append(b);
    };
    function run(set) {
      box.textContent = "";
      const miss = [];
      let n = 0;
      const next = () => {
        box.textContent = "";
        if (n === set.length) {
          write(doneKey, dayStr());
          box.innerHTML = `<p class="lrn-title">${set.length}문제 중 ${set.length - miss.length}문제 맞음</p>`
            + (miss.length ? `<p>틀린 문제는 내일 이 페이지를 열면 다시 나옵니다. 먼저 아래 글을 훑어보세요.</p><ul>${[...new Map(miss.map((q) => [q.url, q])).values()].map((q) => `<li><a href="${esc(q.url)}">${q.day}일차 · ${esc(q.title)}</a></li>`).join("")}</ul>`
              : `<p>틀린 문제가 없습니다. 이 문제들은 간격을 두고 다시 나옵니다.</p>`);
          return more();
        }
        const q = set[n++];
        box.innerHTML = `<p class="lrn-count">${n} / ${set.length}</p>`;
        ask(q, box, (ok, el) => {
          if (!ok) miss.push(q);
          const b = document.createElement("button");
          b.type = "button"; b.className = "lrn-main"; b.textContent = n === set.length ? "결과 보기" : "다음 문제"; b.onclick = next;
          el.append(b); b.focus({ preventScroll: true });
        });
      };
      next();
    }
    const again = !!read(doneKey, null), set = pick(bank, +box.dataset.from, +box.dataset.to, again);
    if (set.length) return run(set);
    box.innerHTML = `<p>오늘 다시 볼 틀린 문제가 없습니다.</p>`;
    more();
  }

  document.querySelectorAll(".lrn-step").forEach(mountStep);
  document.querySelectorAll(".lrn-quiz").forEach(mountQuiz);
})();
