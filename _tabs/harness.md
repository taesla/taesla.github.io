---
title: Harness
icon: fas fa-sitemap
order: 6
---

Claude를 어떤 구조로 쓰고 있는지(메모리 정책·하네스 엔지니어링)를 트리로 보여주는 페이지예요.
로컬 PC의 Claude Code 설정은 바뀔 때마다, claude.ai 쪽은 매일 새벽 자동으로 갱신돼요.
파일 이름과 내용은 비공개 백업에만 있고, 여기에는 구조와 개수만 보여줘요.

<link rel="stylesheet" href="{{ '/assets/css/harness.css' | relative_url }}">
<div id="harness-app" class="hx" data-base="{{ '' | relative_url }}">
  <p class="hx-loading">트리를 불러오는 중…</p>
</div>
<script src="https://cdn.jsdelivr.net/npm/d3@7/dist/d3.min.js"></script>
<script src="{{ '/assets/js/harness-tree.js' | relative_url }}"></script>
