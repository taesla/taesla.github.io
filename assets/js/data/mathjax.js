---
layout: compress
# 테마 기본 mathjax.js 를 덮어씀. 압축 레이아웃이라 코드 안에 '//' 주석을 쓰지 않음.
# 수식이 많은 긴 글의 스크롤 버벅임: 접근성 기능(enrich·speech·braille)을 기본으로 끔. 수식 메뉴에서 다시 켤 수 있음.
---

MathJax = {
  tex: {
    inlineMath: [ ['$', '$'], ['\\(', '\\)'] ],
    displayMath: [ ['$$', '$$'], ['\\[', '\\]'] ],
    tags: 'ams'
  },
  options: {
    menuOptions: { settings: { enrich: false, speech: false, braille: false } }
  }
};
