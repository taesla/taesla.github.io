"""2주차 9번: 답을 이분 탐색(최소 속도)."""
META = dict(
    id=9, week=2, title="제한 시간 안에 도착하는 최소 순항 속도",
    topic="답 이분 탐색", level="응용",
    minutes=45, tags=["이분 탐색", "답 이분 탐색", "단조성"],
)
STATEMENT = r"""
배송 경로가 구간 `dist` 로 나뉘어 있습니다(단위 cm). 로봇은 정수 순항 속도 $v$ (cm/초)를 하나 정해 모든 구간에 씁니다.
구간마다 끝에서 반드시 멈췄다가 다음 구간을 **새 초에** 출발하므로, 구간 $i$ 에 걸리는 시간은 올림 $\lceil dist_i / v \rceil$ 초입니다.

총 시간 $\sum_i \lceil dist_i / v \rceil$ 이 `limit` 초 이하가 되는 **가장 작은 정수** $v \ge 1$ 을 구하세요. 어떤 속도로도 안 되면 `-1`.

- 입력: `dist` (양의 정수 배열, 길이 $n$), `limit` (정수)
- 출력: 최소 속도 (정수) 또는 `-1`
- 제약: $1 \le n \le 10^5$, $1 \le dist_i \le 10^9$, $0 \le limit \le 10^9$
- 목표 시간 복잡도: $O(n \log D)$, $D = \max_i dist_i$
"""
SIGNATURE = "def solve(dist: list[int], limit: int) -> int:"
EXAMPLES = [
    (([12, 7, 5], 6), 5),
    (([8, 8], 2), 8),
]
TESTS = [
    (([5], 5), 1),
    (([5], 1), 5),
    (([5], 0), -1),
    (([1, 1, 1], 2), -1),
    (([3, 6, 7, 11], 8), 4),
    (([30, 11, 23, 4, 20], 5), 30),
    (([30, 11, 23, 4, 20], 6), 23),
    (([10**9] * 100000, 10**9), 100000),
]


def total_time(dist, v):
    return sum((d + v - 1) // v for d in dist)  # 정수 올림


def solve(dist, limit):
    if limit < len(dist):  # 아무리 빨라도 구간마다 1초
        return -1
    lo, hi = 1, max(dist)  # hi 에서는 항상 n 초 ≤ limit
    while lo < hi:
        mid = (lo + hi) // 2
        if total_time(dist, mid) <= limit:
            hi = mid  # mid 도 답 후보
        else:
            lo = mid + 1
    return lo


def brute(dist, limit):
    for v in range(1, max(dist) + 1):
        if total_time(dist, v) <= limit:
            return v
    return -1


def gen(rng):
    n = rng.randint(1, 5)
    return ([rng.randint(1, 20) for _ in range(n)], rng.randint(0, 30))


EXPLAIN = r"""
**생각 순서**

1. 무식한 방법: $v = 1, 2, 3, \dots$ 를 차례로 시험. 한 번 시험이 $O(n)$, 속도 후보가 최대 $D = 10^9$ 개라 $O(nD)$.
2. **단조성** 확인: 속도를 올리면 각 구간 시간 $\lceil d / v \rceil$ 은 줄거나 그대로입니다. 그러니 "총 시간 $\le limit$" 의 참·거짓은 $v$ 가 커질수록 `거짓 … 거짓 참 … 참` 모양이고, 우리가 찾는 건 **첫 참**입니다. 이런 모양이면 답 자체를 이분 탐색할 수 있습니다.
3. 탐색 범위
   - 아래 끝 1
   - 위 끝 $D$: $v = D$ 이면 모든 구간이 1초라 총 $n$ 초. 이보다 빨라도 줄지 않습니다.
   - 그래서 $limit < n$ 이면 불가능 → `-1`.
4. 올림은 실수 나눗셈 대신 정수로: $\lceil d / v \rceil = \lfloor (d + v - 1) / v \rfloor$. 실수 오차가 없습니다.

**핵심 줄**: `hi = mid` / `lo = mid + 1` 짝. "첫 참"을 찾는 이분 탐색의 표준형이고, `lo == hi` 에서 멈추면 그 값이 답입니다.

**복잡도**: 시간 $O(n \log D)$ (약 $10^5 \times 30$), 공간 $O(1)$.
"""
TALK = r"""
1. 속도가 정수인지, 불가능한 경우 반환값 확인
2. 단조성(속도↑ → 시간↓) 설명, 그래서 답을 이분 탐색
3. 범위 1 ~ max(dist), limit < n 이면 -1 인 이유
4. 정수 올림 식과 첫 참 찾기 템플릿
5. 예시 `[12,7,5], 6` 에서 v=4, 5 시험, 복잡도
"""
