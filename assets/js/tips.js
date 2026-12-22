// 본문 말풍선: 밑줄 말(.eqref 앞에서 나온 식, .tip 용어 풀이)과 각주 번호에 마우스를 올리거나 누르면 떠 있는 상자로 보여 줌
document.addEventListener('DOMContentLoaded', () => {
  const box = document.querySelector('article .content');
  if (!box) return;
  const pop = document.createElement('div');
  pop.id = 'tip-pop';
  document.body.appendChild(pop);
  let timer = 0;

  const hide = () => { pop.style.display = 'none'; };
  const later = () => { clearTimeout(timer); timer = setTimeout(hide, 250); };
  const keep = () => clearTimeout(timer);

  // 화면 밖으로 안 나가게 위(자리 없으면 아래)에 놓음
  const place = (el) => {
    pop.style.display = 'block';
    const r = el.getClientRects()[0], gap = 8;
    pop.style.left = Math.max(gap, Math.min(r.left, innerWidth - pop.offsetWidth - gap)) + 'px';
    const above = r.top - pop.offsetHeight - gap;
    pop.style.top = (above < gap ? r.bottom + gap : above) + 'px';
  };

  const bind = (el, fill) => {
    const show = () => { keep(); fill(); place(el); };
    el.addEventListener('mouseenter', show);
    el.addEventListener('focus', show);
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
  addEventListener('scroll', hide, { passive: true });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });
});
