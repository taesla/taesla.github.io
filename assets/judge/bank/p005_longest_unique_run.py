"""1주차 5번: 슬라이딩 윈도 + 마지막 위치 해시."""
META = dict(
    id=5, week=1, title="같은 구역을 다시 안 지난 가장 긴 구간",
    topic="슬라이딩 윈도·해시", level="응용",
    minutes=45, tags=["슬라이딩 윈도", "두 포인터", "해시"],
)
STATEMENT = r"""
순찰 로봇이 지나간 구역 코드를 한 글자씩 이어 붙인 문자열 `s` 가 있습니다(예: `"ABCAD"`).
같은 구역 코드가 두 번 나오지 않는 **연속 구간** 중 가장 긴 것을 찾으세요.

- 출력: `[시작 위치, 길이]` (0부터 세는 위치). 가장 긴 구간이 여럿이면 **시작 위치가 가장 앞인 것**.
- `s` 가 빈 문자열이면 `[0, 0]`.
- 입력: `s` (문자열, 길이 $n$, 글자는 아무 유니코드 문자)
- 제약: $0 \le n \le 10^5$
- 목표 시간 복잡도: $O(n)$
"""
SIGNATURE = "def solve(s: str) -> list[int]:"
EXAMPLES = [
    (("ABCAD",), [1, 4]),
    (("ZZ",), [0, 1]),
]
TESTS = [
    (("",), [0, 0]),
    (("a",), [0, 1]),
    (("aaaa",), [0, 1]),
    (("abcabcbb",), [0, 3]),
    (("pwwkew",), [2, 3]),
    (("abba",), [0, 2]),
    (("dvdf",), [1, 3]),
    (("ab" * 50000,), [0, 2]),
]


def solve(s):
    last = {}  # 글자 → 마지막으로 본 위치
    left = 0
    best = [0, 0]
    for right, c in enumerate(s):
        if c in last and last[c] >= left:  # 창 안에 같은 글자 있음
            left = last[c] + 1
        last[c] = right
        if right - left + 1 > best[1]:  # 같으면 안 바꿈 → 앞쪽 유지
            best = [left, right - left + 1]
    return best


def brute(s):
    best = [0, 0]
    for i in range(len(s)):
        used = set()
        j = i
        while j < len(s) and s[j] not in used:
            used.add(s[j])
            j += 1
        if j - i > best[1]:
            best = [i, j - i]
    return best


def gen(rng):
    n = rng.randint(0, 10)
    return ("".join(rng.choice("ABCD") for _ in range(n)),)


EXPLAIN = r"""
**생각 순서**

1. 무식한 방법: 시작점마다 중복이 나올 때까지 늘려 보기. 최악 $O(n^2)$(글자 종류가 많을 때).
2. 관찰: 창 `[left, right]` 에 중복이 없다면, `right` 를 한 칸 늘렸을 때 생길 수 있는 중복은 새 글자 `c` 하나뿐입니다.
3. 그 중복을 없애려면 `left` 를 "창 안에서 `c` 가 마지막으로 나온 위치 + 1" 로 옮기면 됩니다. 그래서 글자마다 마지막 위치를 해시에 저장합니다.
4. `left` 는 앞으로만 가고 `right` 도 앞으로만 가니 전체 $O(n)$.

**핵심 줄**

- `last[c] >= left` 조건: 창 **밖**(이미 지나간 왼쪽)에 있던 옛 위치로 `left` 를 되돌리면 안 됩니다. `"abba"` 에서 마지막 `a` 를 볼 때 `last['a'] = 0` 은 창 밖이라 무시해야 합니다.
- `>` (같으면 안 바꿈): 동률이면 먼저 찾은, 즉 시작이 앞인 구간이 남습니다.

**복잡도**: 시간 $O(n)$, 공간 $O(\min(n, \sigma))$ ($\sigma$ = 글자 종류 수).
"""
TALK = r"""
1. 출력 형식 `[시작, 길이]` 와 동률 규칙 확인
2. 무식한 방법 $O(n^2)$
3. 창 불변식: 창 안엔 중복 없음, 새 글자만 검사하면 됨
4. 마지막 위치 해시로 left 를 한 번에 점프, `last[c] >= left` 가 필요한 반례 `"abba"`
5. 동률 처리 `>` 와 빈 문자열
6. 복잡도 $O(n)$
"""
