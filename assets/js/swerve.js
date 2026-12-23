// 위에서 본 스워브 로봇. 첫 화면(#stage)에서는 커서를 따라가고, 본문 실험판(.lab)에서는 막대로 준 속도대로 굴러감
(() => {
  const C = { navy: '#25487b', ink: '#17243a', floor: '#f2f5f9', grid: '#dce3ed', body: '#eaf0f8', blue: '#2b62b8', red: '#b82a2e' };
  const TURN = 7;                                                           // 조향 속도 한계(rad/s)
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), clip = (v, m) => Math.max(-m, Math.min(m, v));

  class Swerve {
    // 몸통 가운데에서 바퀴까지 앞뒤 a, 좌우 b (m). 바퀴 차례는 앞왼, 앞오, 뒤왼, 뒤오
    constructor(a = .2, b = .2) {
      this.pos = [[a, b], [a, -b], [-a, b], [-a, -b]]; this.half = [a + .07, b + .07];
      Object.assign(this, { x: 0, y: 0, th: 0, v: [0, 0, 0], wheels: this.pos.map(() => ({ a: 0, s: 0, trail: [] })) });
    }

    // 몸통 명령(vx, vy, w) → 바퀴 넷의 조향각·속도 → 바퀴가 실제로 낸 속도를 모아 몸통을 움직임
    step(dt, [vx, vy, w]) {
      let sx = 0, sy = 0, sw = 0;
      this.wheels.forEach((k, i) => {
        const [rx, ry] = this.pos[i], ux = vx - w * ry, uy = vy + w * rx, speed = Math.hypot(ux, uy);
        k.s = 0;
        if (speed > .01) {
          let e = wrap(Math.atan2(uy, ux) - k.a), dir = 1;
          if (Math.abs(e) > Math.PI / 2 + .05) { e = wrap(e + Math.PI); dir = -1; }   // 90° 넘게 돌 바에는 거꾸로 굴림
          const turn = clip(e, TURN * dt);
          k.a = wrap(k.a + turn); k.s = dir * speed * Math.cos(e - turn);
        }
        const bx = k.s * Math.cos(k.a), by = k.s * Math.sin(k.a);
        sx += bx; sy += by; sw += rx * by - ry * bx;
      });
      this.v = [sx / 4, sy / 4, sw / (4 * (this.pos[0][0] ** 2 + this.pos[0][1] ** 2))];
      const c = Math.cos(this.th), s = Math.sin(this.th);
      this.x += (this.v[0] * c - this.v[1] * s) * dt; this.y += (this.v[0] * s + this.v[1] * c) * dt; this.th = wrap(this.th + this.v[2] * dt);
      this.wheels.forEach((k, i) => {
        const p = this.at(this.pos[i]), q = k.trail[0];
        if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) > .03) { k.trail.unshift(p); k.trail.length = Math.min(k.trail.length, 110); }
      });
    }
    at([x, y]) { const c = Math.cos(this.th), s = Math.sin(this.th); return [this.x + x * c - y * s, this.y + x * s + y * c]; }
    // 회전 중심: 이 순간 몸통이 도는 점(몸통 기준). 거의 안 돌면 없음
    icr() { const [vx, vy, w] = this.v; return Math.abs(w) < .12 ? null : [-vy / w, vx / w]; }

    // m→px 배율 k, 화면 가운데로 둘 자리 (ox, oy). 위로 갈수록 y 가 커지게 뒤집음
    draw(g, k, ox, oy, reach, gain = 1) {
      const u = 1 / k, AT = this.pos, [hx, hy] = this.half;
      g.save(); g.translate(ox, oy); g.scale(k, -k); g.lineCap = 'round'; g.lineJoin = 'round';
      g.lineWidth = 3 * u; g.lineCap = 'butt';
      for (const { trail: t } of this.wheels) for (let i = 0; i < t.length - 1; i += 6) {       // 여섯 점씩 이어 점점 옅게
        g.strokeStyle = `rgba(37,72,123,${.36 * (1 - i / 110)})`; g.beginPath(); g.moveTo(...t[i]);
        for (let j = i + 1; j <= Math.min(i + 6, t.length - 1); j++) g.lineTo(...t[j]);
        g.stroke();
      }
      g.lineCap = 'round';
      const c = this.icr(), far = c && Math.hypot(...c) > reach;
      g.translate(this.x, this.y); g.rotate(this.th);
      if (c && !far) { g.strokeStyle = 'rgba(184,42,46,.5)'; g.lineWidth = 1.5 * u; g.setLineDash([5 * u, 6 * u]); AT.forEach((p) => line(g, p, c)); g.setLineDash([]); }
      g.fillStyle = C.body; g.strokeStyle = C.navy; g.lineWidth = 2.2 * u;
      g.beginPath(); g.roundRect(-hx, -hy, 2 * hx, 2 * hy, .055); g.fill(); g.stroke();
      g.fillStyle = C.navy; tri(g, hx - .03, 0, .062);
      this.wheels.forEach((w, i) => {
        g.save(); g.translate(...AT[i]); g.rotate(w.a); g.fillStyle = C.ink;
        g.beginPath(); g.roundRect(-.074, -.031, .148, .062, .016); g.fill(); g.fillStyle = '#fff'; tri(g, .056, 0, .024);
        g.restore();
      });
      this.wheels.forEach((w, i) => { if (Math.abs(w.s) > .04) arrow(g, AT[i], w.a, w.s * .42 * gain, 3 * u, C.red, 11 * u); });
      const v = Math.hypot(this.v[0], this.v[1]);
      if (v > .04) arrow(g, [0, 0], Math.atan2(this.v[1], this.v[0]), v * .5 * gain, 4 * u, C.blue, 14 * u);
      if (c && !far) { g.fillStyle = '#fff'; g.strokeStyle = C.red; g.lineWidth = 3 * u; g.beginPath(); g.arc(...c, 6.5 * u, 0, 7); g.fill(); g.stroke(); }
      g.restore();
    }
  }
  const num = (v, d) => (Math.abs(v) < .5 / 10 ** d ? 0 : v).toFixed(d).replace('-', '−');
  const line = (g, a, b) => { g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); };
  const tri = (g, x, y, s) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x - s, y + s * .62); g.lineTo(x - s, y - s * .62); g.fill(); };
  const arrow = (g, [x, y], a, len, lw, color, head) => {
    g.save(); g.translate(x, y); g.rotate(len < 0 ? a + Math.PI : a); len = Math.max(Math.abs(len), head * 1.1);
    g.strokeStyle = g.fillStyle = color; g.lineWidth = lw; line(g, [0, 0], [len - head * .8, 0]);
    g.beginPath(); g.moveTo(len, 0); g.lineTo(len - head, head * .46); g.lineTo(len - head, -head * .46); g.fill(); g.restore();
  };
  // 바닥 눈금. (sx, sy)는 바닥이 밀린 거리(px)
  const floor = (g, W, H, gap, sx, sy) => {
    g.fillStyle = C.floor; g.fillRect(0, 0, W, H); g.strokeStyle = C.grid; g.lineWidth = 1; g.beginPath();
    for (let x = ((sx % gap) + gap) % gap; x < W; x += gap) { g.moveTo(Math.round(x) + .5, 0); g.lineTo(Math.round(x) + .5, H); }
    for (let y = ((sy % gap) + gap) % gap; y < H; y += gap) { g.moveTo(0, Math.round(y) + .5); g.lineTo(W, Math.round(y) + .5); }
    g.stroke();
  };
  // 캔버스 크기 맞추기, 보일 때만 돌리기
  const loop = (cv, frame) => {
    const g = cv.getContext('2d'), me = { on: false, run: !calm, W: 0, H: 0 };
    let last = 0, next = 0; // next: 걸어 둔 다음 장면. 하나만 걸리게 함
    const tick = (t) => {
      next = 0; if (!me.on || !me.run) return;
      frame(g, me, last ? Math.min(.04, (t - last) / 1000) : .016); last = t; next = requestAnimationFrame(tick);
    };
    me.go = () => { if (me.on && me.run && !next) { last = 0; next = requestAnimationFrame(tick); } };
    me.still = () => { if (me.W) frame(g, me, 0); }; // 움직이지 않고 지금 모습만
    new ResizeObserver(() => {
      const r = Math.min(2, devicePixelRatio || 1); me.W = cv.clientWidth; me.H = cv.clientHeight;
      cv.width = me.W * r; cv.height = me.H * r; g.setTransform(r, 0, 0, r, 0, 0); me.still();
    }).observe(cv);
    new IntersectionObserver(([e]) => { me.on = e.isIntersecting; me.go(); }).observe(cv);
    return me;
  };

  // ---------- 첫 화면: 가만두면 8자 길을 옆걸음으로 돌고, 커서가 오면 따라감
  const stage = document.getElementById('stage');
  if (stage) {
    const bot = new Swerve(), hold = document.getElementById('hold');
    let time = 0, aim = null, ready = false;
    const area = (W, H) => (W > 760 ? { k: 290, x0: W * .53, x1: W - 130, y0: 110, y1: H - 110 } : { k: 200, x0: 76, x1: W - 76, y0: H - 250, y1: H - 100 });
    const path = (a, k, t) => [((a.x0 + a.x1) / 2 + Math.sin(t) * (a.x1 - a.x0) * .42) / k, -((a.y0 + a.y1) / 2 - Math.sin(2 * t) * (a.y1 - a.y0) * .4) / k];
    const me = loop(stage, (g, { W, H }, dt) => {
      const a = area(W, H), k = a.k;
      if (!ready && W) { ready = true; time = .5; [bot.x, bot.y] = path(a, k, time * .55); bot.th = .5; for (let i = 0; i < 260; i++) move(a, k, .016); }
      if (dt) move(a, k, dt);
      floor(g, W, H, 48, 0, 0);
      const fade = W > 760 ? g.createLinearGradient(W * .3, 0, W * .56, 0) : g.createLinearGradient(0, H - 330, 0, H - 250);
      fade.addColorStop(0, C.floor); fade.addColorStop(1, 'rgba(242,245,249,0)'); g.fillStyle = fade; g.fillRect(0, 0, W > 760 ? W * .56 : W, H);
      bot.draw(g, k, 0, 0, W > 760 ? 1.5 : .9);
    });
    const move = (a, k, dt) => {
      time += dt;
      const lost = aim && time - aim.t > 4; if (lost) aim = null;
      const goal = aim ? [Math.max(a.x0, Math.min(a.x1, aim.x)) / k, -Math.max(a.y0, Math.min(a.y1, aim.y)) / k] : path(a, k, time * .55);
      const heading = Math.sin(time * .43) * 1.1 + .4;
      let vx = (goal[0] - bot.x) * 2.6, vy = (goal[1] - bot.y) * 2.6; const v = Math.hypot(vx, vy), top = 1.5;
      if (v > top) { vx *= top / v; vy *= top / v; }
      const c = Math.cos(bot.th), s = Math.sin(bot.th);
      bot.step(dt, [vx * c + vy * s, -vx * s + vy * c, clip(wrap(heading - bot.th) * 2.4, 1.8)]);
    };
    const follow = (e) => { const r = stage.getBoundingClientRect(); aim = { x: e.clientX - r.left, y: e.clientY - r.top, t: time }; };
    stage.parentElement.addEventListener('pointermove', follow); stage.addEventListener('pointerdown', follow);
    const press = () => { hold.setAttribute('aria-pressed', !me.run); hold.setAttribute('aria-label', me.run ? '움직임 멈추기' : '움직이기'); };
    hold.onclick = () => { me.run = !me.run; press(); me.go(); };
    press();
  }

  // ---------- 본문 실험판: 몸통 속도 셋을 막대로 정하면 바퀴 넷의 각도·속도가 나옴
  for (const box of document.querySelectorAll('.lab')) {
    box.innerHTML = `<canvas role="img" aria-label="막대로 정한 속도대로 움직이는 스워브 로봇"></canvas>
      <div class="knobs">${[['앞뒤 속도', 'm/s', 1, .3], ['좌우 속도', 'm/s', 1, 0], ['도는 속도', 'rad/s', 2, .8]].map(([n, unit, m, v]) =>
        `<label><span>${n}</span><input type="range" min="${-m}" max="${m}" step="0.05" value="${v}"><output></output><small>${unit}</small></label>`).join('')}
      <p>${[['글의 예', .3, 0, .8], ['곧게', .6, 0, 0], ['옆으로', 0, .6, 0], ['제자리 돌기', 0, 0, 1.5], ['멈추기', 0, 0, 0]].map(([n, ...v]) => `<button type="button" data-v="${v}">${n}</button>`).join('')}</p>
      <table><thead><tr><th>바퀴</th><th>각도</th><th>속도</th></tr></thead><tbody>${['앞왼', '앞오', '뒤왼', '뒤오'].map((n) => `<tr><td>${n}</td><td></td><td></td></tr>`).join('')}</tbody></table></div>`;
    const cv = box.querySelector('canvas'), inputs = [...box.querySelectorAll('input')], cells = [...box.querySelectorAll('tbody tr')].map((r) => [...r.children].slice(1));
    const bot = new Swerve(.2, .14), cmd = () => inputs.map((i) => +i.value);
    let wait = 0;
    const me = loop(cv, (g, { W, H }, dt) => {
      if (dt) bot.step(dt, cmd());
      const k = Math.min(W, H) * .62;
      floor(g, W, H, k * .25, W / 2 - bot.x * k, H / 2 + bot.y * k);
      bot.draw(g, k, W / 2 - bot.x * k, H / 2 + bot.y * k, 1.2, 1.5);
      if (!dt || --wait < 0) { wait = 6; bot.wheels.forEach((w, i) => { cells[i][0].textContent = num(w.a * 180 / Math.PI, 1) + '°'; cells[i][1].textContent = num(w.s, 3) + ' m/s'; }); }
    });
    const read = () => {
      inputs.forEach((i) => { i.parentElement.querySelector('output').textContent = num(+i.value, 2); });
      if (calm) { for (let i = 0; i < 60; i++) bot.step(.016, cmd()); me.still(); } // 움직임을 줄인 화면에서는 1초 뒤 모습만 그림
    };
    box.oninput = read;
    box.onclick = (e) => { const v = e.target.dataset?.v; if (v) { v.split(',').forEach((x, i) => { inputs[i].value = x; }); read(); } };
    read();
  }
})();
