---
title: 업무일지
icon: fas fa-clipboard-list
order: 5
---

매일 한 업무를 시간대별(오전 · 오후 · 야근)로 정리한 기록이에요.
원본은 비공개로 보관하고, 여기에는 공개해도 되는 내용만 다듬어서 올려요.

<link rel="stylesheet" href="{{ '/assets/css/harness.css' | relative_url }}">
<script type="application/json" id="worklog-data">[{% assign wl_posts = site.categories.Worklog %}{% for p in wl_posts %}{"date":{{ p.date | date: "%Y-%m-%d" | jsonify }},"title":{{ p.title | jsonify }},"url":{{ p.url | relative_url | jsonify }},"summary":{{ p.description | default: "" | jsonify }},"hours":{{ p.work_hours | jsonify }},"part":{{ p.worklog_part | jsonify }}}{% unless forloop.last %},{% endunless %}{% endfor %}]</script>
<div id="worklog-app" class="hx">
  <p class="hx-loading">기록을 불러오는 중…</p>
</div>
<script src="https://cdn.jsdelivr.net/npm/d3@7/dist/d3.min.js"></script>
<script src="{{ '/assets/js/worklog.js' | relative_url }}"></script>
