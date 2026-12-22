// 본문 말풍선: 밑줄 말(.eqref 앞에서 나온 식, .tip 용어 풀이)과 각주 번호에 마우스를 올리거나 누르면 떠 있는 상자로 보여 줌
document.addEventListener('DOMContentLoaded', () => {
  const box = document.querySelector('article .content');
  if (!box) return;
  const pop = document.createElement('div');
  pop.id = 'tip-pop';
  document.body.appendChild(pop);
  let timer = 0;
  let shownAt = 0;   // 띄운 직후의 스크롤(포커스 이동)은 닫지 않으려고 적어 둠
  let owner = null;  // 지금 말풍선을 띄운 요소

  const hide = () => { pop.style.display = 'none'; owner = null; };
  const later = () => { clearTimeout(timer); timer = setTimeout(hide, 250); };
  const keep = () => clearTimeout(timer);

  // 화면 밖으로 안 나가게 위(자리 없으면 아래)에 놓음
  const place = (el) => {
    pop.style.display = 'block';
    // 앞에 놓였던 자리가 남아 있으면 폭이 좁게 재져서 먼저 비움
    pop.style.left = '0'; pop.style.top = '0';
    const r = el.getClientRects()[0], gap = 8;
    pop.style.left = Math.max(gap, Math.min(r.left, innerWidth - pop.offsetWidth - gap)) + 'px';
    const above = r.top - pop.offsetHeight - gap;
    pop.style.top = (above < gap ? r.bottom + gap : above) + 'px';
  };

  const bind = (el, fill) => {
    const show = () => { keep(); fill(); place(el); owner = el; shownAt = performance.now(); };
    if (el.tagName !== 'A' && el.tabIndex < 0) el.tabIndex = 0;
    el.addEventListener('mouseenter', show);
    el.addEventListener('focus', show);
    // 터치·키보드: 누르면 열고, 열린 것을 다시 누르면 닫음(각주 링크는 원래대로 이동)
    if (el.tagName !== 'A') el.addEventListener('click', () => (owner === el && performance.now() - shownAt > 300 ? hide() : show()));
    el.addEventListener('mouseleave', later);
    el.addEventListener('blur', later);
  };

  box.querySelectorAll('.eqref, .tip').forEach((el) => {
    const body = el.querySelector(':scope > .eqref-tip, :scope > .tip-body');
    if (body) bind(el, () => { pop.innerHTML = body.innerHTML; });
  });

  box.querySelectorAll('a.footnote').forEach((a) => {
    const note = document.getElementById(decodeURIComponent(a.hash.slice(1)));
    if (!note) return;
    bind(a, () => {
      const copy = note.cloneNode(true);
      copy.querySelectorAll('.reversefootnote').forEach((x) => x.remove());
      pop.innerHTML = `<div class="tip-pop-head">출처 ${a.textContent}</div>${copy.innerHTML}`;
    });
  });

  pop.addEventListener('mouseenter', keep);
  pop.addEventListener('mouseleave', later);
  addEventListener('scroll', () => { if (performance.now() - shownAt > 300) hide(); }, { passive: true });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });
});
