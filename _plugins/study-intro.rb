# frozen_string_literal: true

# 손 코딩 N일차 글 맨 위에 입문 단계(_intro/dNN.md)를 끼워 넣음. 글 파일은 매일 자동으로 만들어지므로 건드리지 않음
Jekyll::Hooks.register :posts, :pre_render do |post|
  day = post.data["title"].to_s[/\A손 코딩 (\d+)일차/, 1]
  next unless day

  intro = File.join(post.site.source, "_intro", format("d%02d.md", day.to_i))
  next if !File.file?(intro) || post.content.include?("## 입문 단계")

  # 그림 넘기는 도구는 강의가 이미 불러옴. 강의가 없는 글에만 더함
  tool = post.content.include?("/assets/learn/learn.js") ? "" : %(<link rel="stylesheet" href="/assets/learn/learn.css">\n<script defer src="/assets/learn/learn.js"></script>\n\n)
  post.content = tool + File.read(intro, encoding: "UTF-8") + "\n" + post.content
end
