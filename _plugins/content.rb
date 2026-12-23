# frozen_string_literal: true

# 글 본문 다듬기. 마크다운을 HTML 로 바꾼 뒤, 화면 틀에 넣기 전에 한 번 돈다.
#   그림  ![대신 읽을 글](x.svg "캡션")  → 크기·휴대폰용(x-m.svg)·번호 붙은 캡션·크게 보기
#   영상  ![대신 읽을 글](x.mp4 "캡션")  → 첫 장면(그린 영상은 x.svg, 실제 화면은 x.jpg)과 재생 단추·장면 막대가 있는 재생기
#   표    가로로 밀리는 상자. 글 맨 앞의 「항목 | 내용」 표는 요약 상자
#   코드  언어 이름·줄 번호·복사 단추
#   식    따로 선 식마다 상자
#   제목  바로 가기 링크와 목차(page.toc), 읽는 시간(page.minutes)
require "nokogiri"

module BlogContent
  LANGS = { "cpp" => "C++", "c" => "C", "python" => "Python", "py" => "Python", "bash" => "Bash", "sh" => "Shell", "shell" => "Shell",
            "yaml" => "YAML", "yml" => "YAML", "json" => "JSON", "js" => "JavaScript", "javascript" => "JavaScript", "rust" => "Rust",
            "matlab" => "MATLAB", "xml" => "XML", "html" => "HTML", "cmake" => "CMake", "java" => "Java" }.freeze
  STICK = "\u2060" # 앞 글자에 붙여 줄이 갈리지 않게 하는 보이지 않는 글자

  module_function

  # 그림 파일의 가로·세로 px
  def size(path)
    return unless File.file?(path)

    head = File.binread(path, 65_536)
    case File.extname(path).downcase
    when ".svg"
      w = head[/<svg[^>]*\swidth="([\d.]+)/m, 1]
      h = head[/<svg[^>]*\sheight="([\d.]+)/m, 1]
      [w.to_f.round, h.to_f.round] if w && h
    when ".png" then head[16, 8].unpack("N2")
    when ".gif" then head[6, 4].unpack("v2")
    when ".jpg", ".jpeg"
      i = 2
      while i < head.bytesize - 9
        mark, len = head[i + 1].ord, head[i + 2, 2].unpack1("n")
        return head[i + 5, 4].unpack("n2").reverse if (0xC0..0xCF).cover?(mark) && ![0xC4, 0xC8, 0xCC].include?(mark)

        i += 2 + len
      end
    end
  end

  MATH = /\\\((?:(?!\\\)).)*\\\)|\\\[(?:(?!\\\]).)*\\\]|(?<![\\$])\$[^$\n]+?\$/m # 식 하나씩만. 다음 식까지 한 덩이로 넘어가지 않게
  UNIT = /(?<=\d) (?=(?:%|°|(?:[kMGmµ]?(?:m|N|V|A|W|s|g|Hz|B|J)|cm|rad|rpm|fps|px|kN·m|N·m|도|초|배|칸|개|번|장|분)(?:[^A-Za-z]|\z)))/

  # 줄이 어색하게 갈리지 않게 함: 가운뎃점 앞, 식·괄호·기호와 뒤따르는 조사 사이, ERP-42 의 붙임표 뒤, 숫자와 단위 사이, 등호·화살표와 뒷말 사이. 식 안은 건드리지 않음
  def dots(text)
    text.to_s.gsub(/(#{MATH})(?=[가-힣,.)])|(?:#{MATH})|(?<=\S)·(?=\S)|(?<=\S) (?=· )|(?<= [=≈×÷→]) (?=\S)|(?<=\d \/) (?=\d)|[)\]*+%°"”’](?=[가-힣])|(?<=[A-Za-z\d])-(?=\d)|#{UNIT}/m) do |m|
      if Regexp.last_match(1) || m.match?(/\A[)\]*+%°"”’-]\z/) then "#{m}#{STICK}"
      elsif m == "·" then "#{STICK}·"
      elsif m == " " then "\u00A0"
      else m
      end
    end
  end

  # 휴대폰에서 표가 지켜야 할 너비(em). 짧은 표는 nil 이라 화면에 맞춰 줄고, 긴 글이 든 표만 옆으로 밂
  def table_width(table)
    rows = table.css("tr").map { |r| r.css("th, td").map { |c| c.text.gsub(/\\[()\[\]a-z]+|[{}_^]/, "").strip.each_char.sum { |x| x.ord > 0x2E7F ? 0.9 : 0.55 } } }
    cols = rows.map(&:size).max.to_i
    return if cols < 3

    need = (0...cols).sum { |i| w = rows.map { |r| r[i].to_f }.max; (w <= 8 ? [w, 3].max : w <= 15 ? 8 : w <= 27 ? 10 : 13) + 1 }
    need > 26 ? need.round : nil
  end

  def esc(text) = text.to_s.gsub("&", "&amp;").gsub('"', "&quot;").gsub("<", "&lt;").gsub(">", "&gt;")

  # 첫 장면이나 그림 하나. 휴대폰용 파일이 있으면 좁은 화면에서 바꿔 끼움
  def picture(src, alt, root, eager: false)
    w, h = size(File.join(root, src))
    small = src.sub(/(\.\w+)\z/, '-m\1')
    mw, mh = size(File.join(root, small))
    source = %(<source media="(max-width: 640px)" srcset="#{small}" width="#{mw}" height="#{mh}">) if mw
    dims = %( width="#{w}" height="#{h}") if w
    [%(<picture>#{source}<img src="#{src}" alt="#{esc(alt)}"#{dims} #{eager ? '' : 'loading="lazy" '}decoding="async"></picture>), w]
  end

  # 캡션: 첫 문장은 진하게, 그 뒤 색·기호 설명은 다음 줄에 옅게. 한 문장이면 끝의 (예시 값)·(모형 계산)만 옅게
  def caption(text, number)
    first, rest = text.match(/\A(.+?[.?!])\s+(\S.*)\z/m)&.captures
    first, note = text.match(/\A(.+?)(\s+\([^()]*(?:값|계산|개념도)\))?\z/m).captures unless rest
    %(<figcaption><b>그림 #{number}</b> #{esc(first)}#{"<small>#{esc(note)}</small>" if note}#{" <span>#{esc(rest)}</span>" if rest}</figcaption>)
  end

  def figure(img, root, number)
    src, alt, cap = img["src"], img["alt"], img["title"]
    caption = cap ? caption(cap, number) : ""
    if src.end_with?(".mp4")
      still = src.sub(/mp4\z/, "jpg")
      still = src.sub(/mp4\z/, "svg") unless File.file?(File.join(root, still))
      pic, w = picture(still, alt, root)
      small = src.sub(".mp4", "-m.mp4")
      phone = %(<source src="#{small}" media="(max-width: 640px)" type="video/mp4">) if File.file?(File.join(root, small))
      return %(<figure class="fig" style="--w:#{[w || 880, 880].min}px"><div class="player">#{pic}<video muted loop playsinline controls preload="none" aria-label="#{esc(alt)}">#{phone}<source src="#{src}" type="video/mp4"></video></div>#{caption}</figure>)
    end
    pic, w = picture(src, alt, root)
    w = [w || 880, 880].min
    w = [w / 2, 440].max if src.match?(/@2x\.\w+\z/)
    %(<figure class="fig#{" photo" if src.match?(/\.jpe?g\z/i)}" style="--w:#{w}px"><a class="zoom" href="#{src}" aria-label="그림 크게 보기">#{pic}</a>#{caption}</figure>)
  end

  def code(box)
    lang = box["class"].to_s[/language-(\S+)/, 1]
    src = box.at_css("code") or return
    plain = [nil, "plaintext", "text", "console"].include?(lang)
    open = []
    lines = src.inner_html.chomp.split("\n", -1).map do |line|
      pre = open.join
      line.scan(%r{<span[^>]*>|</span>}) { |t| t.start_with?("</") ? open.pop : open.push(t) }
      %(<span class="ln">#{pre}#{line}#{'</span>' * open.size}</span>)
    end
    %(<div class="code#{' plain' if plain}" translate="no"><div class="code-head"><i></i><i></i><i></i><span>#{esc(LANGS[lang] || (plain ? '텍스트' : lang))}</span><button type="button" class="copy">복사</button></div><pre tabindex="0"><code>#{lines.join}</code></pre></div>)
  end

  def polish(doc)
    root = doc.site.source
    html = Nokogiri::HTML5.fragment(doc.content, max_errors: 0)
    n = 0
    ours = ->(c) { c.name == "img" && c["src"].to_s.start_with?("/assets/") }
    html.css("p > img, li > img, figure > img").select(&ours).each do |img|
      n += 1 if img["title"]
      host = img.parent
      only = host.name == "p" && host.children.all? { |c| ours[c] || c.name == "br" || (c.text? && c.text.strip.empty?) } # 그림만 든 문단
      fig = figure(img, root, n)
      next img.replace(fig) unless only

      host.add_previous_sibling(fig) # 한 문단에 여러 장이면 차례대로 앞에 꺼내고, 빈 문단은 지움
      img.remove
      host.remove if host.css("img").empty?
    end
    seen_heading = false
    html.children.each do |node|
      seen_heading ||= node.name == "h2"
      next unless node.name == "table"

      first = node.css("thead th").map { |t| t.text.strip }
      node["class"] = "brief" if !seen_heading && first == %w[항목 내용]
    end
    html.css("table").each do |t|
      next if t.ancestors(".highlight").any?

      wrap = html.document.create_element("div", class: "table#{' brief' if t['class'] == 'brief'}", tabindex: "0", role: "group", "aria-label": "표")
      (w = table_width(t)) && wrap["style"] = "--tw:#{w}em"
      t.replace(wrap)
      wrap.add_child(t)
    end
    html.css(":not(pre) > code").each do |c| # 짧은 코드는 중간에서 끊지 않음. 표에서는 이름 26자, 빈칸이 든 것은 8자까지
      cell = c.ancestors("td").any?
      c.add_class("whole") if c.text.length <= (cell ? 8 : 14) || (cell && c.text.length <= 26 && !c.text.match?(/\s/))
    end
    html.css("div.highlighter-rouge").each { |b| (h = code(b)) && b.replace(h) }
    # kramdown 은 따로 선 식을 맨 글자로 내보냄. 식마다 상자를 씌워 간격과 가로 밀기를 줌
    bare = []
    html.traverse { |t| bare << t if t.text? && t.text.include?("\\[") && t.ancestors.none? { |a| %w[pre code].include?(a.name) } }
    bare.each do |t|
      t.replace(t.text.split(/(\\\[.*?\\\])/m).map { |s| s.start_with?("\\[") ? %(<div class="math">#{esc(s)}</div>) : esc(s) }.join)
    end

    html.traverse do |t|
      next if !t.text? || t.text.start_with?("http") || t.ancestors.any? { |a| %w[pre code].include?(a.name) }

      s = dots(t.text)
      s = STICK + s if s.match?(/\A[가-힣]/) && %w[code a sup strong em span].include?(t.previous_sibling&.name)
      t.content = s if s != t.text
    end
    html.css("sup[id^=fnref]").each { |s| s.add_previous_sibling(STICK) }

    toc = []
    html.css("h2[id], h3[id], h4[id]").each do |h|
      title = h.text.strip
      toc << [h.name, h["id"], title] if h.name != "h4" && h.ancestors("details").empty?
      h.add_child(%(<a class="anchor" href="##{esc(h['id'])}" aria-label="#{esc(title)} 바로 가기">#</a>))
    end
    doc.data["toc_items"] = toc.map { |tag, id, title| { "level" => tag[1].to_i, "id" => id, "title" => title } }
    text = html.text.gsub(/\\[\[(].*?\\[\])]/m, " ")
    doc.data["minutes"] = [(text.gsub(/\s+/, "").length / 550.0).round, 1].max
    doc.content = html.to_html
  end
end

# 태그 묶음: 손코딩에만 쓴 태그와 나머지. 많이 쓴 차례로 [[묶음 이름, [[태그, 글 수], …]], …]
module BlogFilters
  def dots(text) = BlogContent.dots(text)

  def tag_groups(tags)
    rows = tags.map { |name, posts| [name, posts.reject { |p| p.data["hidden"] }] }.reject { |_, posts| posts.empty? }
    rows = rows.sort_by { |name, posts| [-posts.size, name] }
    daily, main = rows.partition { |_, posts| posts.all? { |p| p.data["categories"].first == "Study" } }
    [["글과 프로젝트", main], ["손코딩", daily]].reject { |_, list| list.empty? }.map { |name, list| [name, list.map { |t, posts| [t, posts.size] }] }
  end
end
Liquid::Template.register_filter(BlogFilters)

%i[posts pages].each do |kind|
  Jekyll::Hooks.register(kind, :post_convert) do |doc|
    BlogContent.polish(doc) if doc.respond_to?(:output_ext) && doc.output_ext == ".html" && !%w[sealed lesson module].include?(doc.data["layout"])
  end
end
