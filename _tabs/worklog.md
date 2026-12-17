---
title: 업무일지
icon: fas fa-clipboard-list
order: 5
---

업무일지는 링크를 받은 사람만 볼 수 있어요.

<link rel="stylesheet" href="{{ '/assets/css/harness.css' | relative_url }}">
<link rel="stylesheet" href="{{ '/assets/sealed/sealed.css' | relative_url }}">
<script type="application/json" id="worklog-data">[]</script>
<div id="worklog-app" class="hx">
  <p class="hx-loading">기록을 불러오는 중…</p>
</div>
<div id="sealed-index" data-src="{{ '/assets/sealed/index.bin' | relative_url }}" data-app="{{ '/assets/js/worklog.js' | relative_url }}"></div>
<script src="https://cdn.jsdelivr.net/npm/d3@7/dist/d3.min.js"></script>
<script src="{{ '/assets/sealed/sealed.js' | relative_url }}"></script>
