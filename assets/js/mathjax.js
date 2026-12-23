// 수식 설정. 글 왼쪽 선에 맞춰 놓고, 수식이 많은 글에서 스크롤이 버벅여서 음성·점자용 가공은 기본으로 끔(수식 메뉴에서 다시 켤 수 있음)
window.MathJax = {
  tex: { inlineMath: [['$', '$'], ['\\(', '\\)']], displayMath: [['$$', '$$'], ['\\[', '\\]']], tags: 'ams' },
  chtml: { displayAlign: 'left', displayIndent: '1.6em', matchFontHeight: false, scale: 1.1 },
  options: { menuOptions: { settings: { enrich: false, speech: false, braille: false } } },
  startup: {
    ready() {
      MathJax.startup.defaultReady();
      // 글 속 식이 줄 끝에서 갈릴 때, 여는 괄호·등호 바로 뒤의 부호와 얇은 빈칸(\,), O(n + m) 같은 짧은 괄호 안에서는 끊지 않음
      const sign = (n) => (n?.isKind('mo') ? n.getText() : '');
      const near = (row, i, step) => [1, 2, 3, 4, 5].map((k) => sign(row[i + k * step])).find((s) => /^[()]$/.test(s)); // 다섯 자리 안에서 처음 만나는 괄호
      MathJax.startup.input[0].postFilters.add(({ data }) => data.root.walkTree((n) => {
        const row = n.parent?.childNodes || [], i = row.indexOf(n);
        const stuck = n.isKind('mo') ? /^[(\[{⟨|=≈]$/.test(sign(row[i - 1])) || (near(row, i, -1) === '(' && near(row, i, 1) === ')') : n.isKind('mspace') && parseFloat(n.attributes.get('width')) < 0.3;
        if (stuck) n.attributes.set('linebreak', 'nobreak');
      }));
    },
    // 끊을 자리가 없어 화면보다 넓은 식은 그 식만 옆으로 밀어 봄
    pageReady: () => MathJax.startup.defaultPageReady().then(() => {
      const edge = document.documentElement.clientWidth;
      document.querySelectorAll('mjx-container:not([display])').forEach((c) => c.classList.toggle('wide', [...c.getClientRects()].some((r) => r.right > edge)));
    })
  }
};
