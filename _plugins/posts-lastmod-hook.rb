# frozen_string_literal: true

# 글을 고친 날을 커밋 기록에서 가져옴. 본문이 아니라 앞머리·그림 주소만 바꾼 커밋은 [skip-date] 를 적어 뺌
Jekyll::Hooks.register :posts, :post_init do |post|
  next if post.path.include?("-wl-")

  dates = `git log --format=%ad --date=iso --invert-grep --grep="\\[skip-date\\]" -- "#{post.path}"`.lines.map(&:strip)
  post.data["last_modified_at"] = dates.first if dates.size > 1
end
