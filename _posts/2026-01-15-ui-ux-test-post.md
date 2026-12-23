---
title: UI/UX 테스트 포스트 - 다양한 마크다운 요소
date: 2026-01-15 14:00:00 +0900
categories: [Blog, Tutorial]
tags: [테스트, 마크다운, UI, UX, 레이아웃]
image:
  path: https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200
  alt: 코딩 이미지 (Unsplash)
pin: true
published: false
---

## 📝 이 포스트의 목적

이 포스트는 블로그의 **UI/UX를 테스트**하기 위한 임시 포스트입니다. 다양한 마크다운 요소들이 어떻게 렌더링되는지 확인합니다.

---

## 📌 텍스트 스타일링

일반 텍스트입니다. **굵은 텍스트**, *기울임 텍스트*, ~~취소선~~, `인라인 코드` 등을 테스트합니다.

> 💡 **인용문 블록**
> 
> 이것은 인용문입니다. 중요한 내용을 강조할 때 사용합니다.
{: .prompt-tip }

> ⚠️ **경고 블록**
> 
> 주의가 필요한 내용입니다.
{: .prompt-warning }

> ❌ **위험 블록**
> 
> 위험하거나 피해야 할 내용입니다.
{: .prompt-danger }

> ℹ️ **정보 블록**
> 
> 추가 정보를 제공합니다.
{: .prompt-info }

---

## 📋 목록 테스트

### 순서 없는 목록
- 항목 1
  - 하위 항목 1-1
  - 하위 항목 1-2
- 항목 2
- 항목 3

### 순서 있는 목록
1. 첫 번째 단계
2. 두 번째 단계
3. 세 번째 단계

### 체크박스 목록
- [x] 완료된 작업
- [x] 이것도 완료
- [ ] 아직 안 한 작업
- [ ] 나중에 할 작업

---

## 💻 코드 블록 테스트

### Python

```python
def hello_world():
    """간단한 Hello World 함수"""
    message = "Hello, World!"
    print(message)
    return message

if __name__ == "__main__":
    hello_world()
```

### C++

```cpp
#include <iostream>
#include <vector>

int main() {
    std::vector<int> numbers = {1, 2, 3, 4, 5};
    
    for (const auto& num : numbers) {
        std::cout << num << " ";
    }
    
    return 0;
}
```

### JavaScript

```javascript
const fetchData = async (url) => {
  try {
    const response = await fetch(url);
    const data = await response.json();
    console.log(data);
  } catch (error) {
    console.error('Error:', error);
  }
};
```

### 터미널 명령어

```bash
# Git 기본 명령어
git clone https://github.com/username/repo.git
cd repo
git checkout -b feature/new-feature
git add .
git commit -m "Add new feature"
git push origin feature/new-feature
```

---

## 📊 테이블 테스트

| 기능 | 상태 | 비고 |
|------|------|------|
| 다크 모드 | ✅ 완료 | 기본 활성화 |
| 한국어 UI | ✅ 완료 | ko-KR 설정 |
| 댓글 시스템 | ✅ 완료 | Utterances |
| 검색 기능 | ✅ 완료 | Chirpy 내장 |
| 태그/카테고리 | ✅ 완료 | 자동 생성 |

---

## 🔗 링크 테스트

### 외부 링크
- [GitHub](https://github.com)
- [Google](https://google.com)
- [Stack Overflow](https://stackoverflow.com)

### 내부 링크
- [About 페이지](/about/)
- [Knowledge 페이지](/categories/knowledge/)

---

## 🖼️ 이미지 테스트

### 외부 이미지 (Unsplash)

![코딩 환경](https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800)
_프로그래밍 작업 환경 (출처: Unsplash)_

### 이미지 크기 조절

![작은 이미지](https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=400){: width="400" }
_작은 크기의 이미지_

---

## 🎬 미디어 임베드 테스트

### YouTube 영상

아래는 YouTube 영상 임베드 예시입니다 (실제 영상 ID로 교체 필요):

{% include embed/youtube.html id='dQw4w9WgXcQ' %}

---

## 📐 수학 수식 테스트 (KaTeX)

인라인 수식: $E = mc^2$

블록 수식:

$$
\frac{d}{dx}\left( \int_{a}^{x} f(t)\,dt\right) = f(x)
$$

$$
\sum_{n=1}^{\infty} \frac{1}{n^2} = \frac{\pi^2}{6}
$$

---

## 🏷️ 각주 테스트

이것은 각주가 있는 문장입니다[^1]. 다른 각주도 있습니다[^2].

[^1]: 첫 번째 각주 내용입니다.
[^2]: 두 번째 각주 내용입니다.

---

## ✅ 마무리

이 포스트로 다음 요소들을 테스트했습니다:

1. ✅ 텍스트 스타일링
2. ✅ 인용문 / 프롬프트 블록
3. ✅ 목록 (순서, 비순서, 체크박스)
4. ✅ 코드 블록 (다양한 언어)
5. ✅ 테이블
6. ✅ 링크 (외부/내부)
7. ✅ 이미지
8. ✅ YouTube 임베드
9. ✅ 수학 수식
10. ✅ 각주

**댓글 기능**은 이 포스트 하단에서 테스트할 수 있습니다! 👇
