# taesla.github.io

자율주행 소프트웨어 엔지니어 이태연의 블로그입니다. Jekyll 로 만들고 GitHub Pages 로 올립니다. 테마를 쓰지 않고 틀과 모양을 직접 둡니다.

| 자리 | 하는 일 |
|---|---|
| `_posts/` | 글. 앞머리에 `categories`, `tags`, `description`, `image`(표지) |
| `_layouts/`, `_includes/` | 화면 틀과 조각 |
| `_plugins/content.rb` | 본문의 그림, 영상, 표, 코드, 제목을 화면에 맞게 감쌈 |
| `_data/` | 분류, 위 메뉴, 연재 순서, 공부 자료 목록 |
| `assets/css/site.css`, `assets/js/site.js` | 모양과 동작 |
| `assets/img/covers/` | 글 표지 (1200×630). 직접 찍은 사진이나 직접 돌린 화면을 쓴다. 쓸 실물이 없을 때만 그린 그림. 외부 사진은 표지에 쓰지 않는다 |
| `assets/img/posts/<글>/` | 그림. `이름.svg` 는 넓은 화면, `이름-m.svg` 는 휴대폰, `이름.mp4` 는 움직이는 그림 |
| `study/` | 공부 자료 |

로컬에서 보기: `bundle install` 다음에 `bundle exec jekyll serve`

외부에서 가져온 사진은 본문에서 개념이나 부품을 설명할 때만 씁니다. 「참고 사진」이라고 밝히고 저작자와 라이선스를 적습니다.

글 내용이 바뀌지 않은 커밋은 메시지에 `[skip-date]` 를 넣습니다. 그러면 글의 고친 날이 바뀌지 않습니다.
