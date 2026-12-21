"""1주차 3번: 접두합으로 구간 합 질의."""
META = dict(
    id=3, week=1, title="주행 거리 구간 합 질의",
    topic="접두합", level="기본",
    minutes=45, tags=["접두합", "구간 질의"],
)
STATEMENT = r"""
오도메트리를 일정 주기로 기록해 주기마다 앞으로 간 거리(mm)를 `delta` 배열에 넣었습니다. 후진한 주기는 음수입니다.
질의 `[l, r]` 마다 `l` 번째 주기부터 `r` 번째 주기까지(양 끝 포함) 이동량의 합 $\sum_{i=l}^{r} delta_i$ 를 구하세요.

- 입력: `delta` (정수 배열, 길이 $n$), `queries` (각 원소가 `[l, r]` 인 배열, 길이 $q$, 0부터 세는 위치)
- 출력: 질의 순서대로 합을 담은 정수 배열
- 제약: $0 \le n, q \le 10^5$, $|delta_i| \le 10^4$, $0 \le l \le r < n$
- 목표 시간 복잡도: $O(n + q)$
"""
SIGNATURE = "def solve(delta: list[int], queries: list[list[int]]) -> list[int]:"
EXAMPLES = [
    (([10, 20, -5, 15], [[0, 1], [1, 3]]), [30, 30]),
    (([3, 3, 3], [[2, 2], [0, 2]]), [3, 9]),
]
TESTS = [
    (([], []), []),
    (([5], [[0, 0]]), [5]),
    (([1, 2, 3, 4], [[0, 3], [1, 2], [3, 3]]), [10, 5, 4]),
    (([-2, 5, -1], [[0, 2], [0, 0], [1, 2]]), [2, -2, 4]),
    (([0, 0, 0], [[0, 2]]), [0]),
    (([7, 8], []), []),
    (([1] * 100000, [[0, 99999], [500, 599]]), [100000, 100]),
]


def solve(delta, queries):
    pre = [0] * (len(delta) + 1)  # pre[i] = delta[0..i-1] 의 합
    for i, d in enumerate(delta):
        pre[i + 1] = pre[i] + d
    return [pre[r + 1] - pre[l] for l, r in queries]


def brute(delta, queries):
    return [sum(delta[l:r + 1]) for l, r in queries]


def gen(rng):
    n = rng.randint(1, 8)
    delta = [rng.randint(-5, 5) for _ in range(n)]
    qs = []
    for _ in range(rng.randint(0, 5)):
        l = rng.randint(0, n - 1)
        qs.append([l, rng.randint(l, n - 1)])
    return (delta, qs)


EXPLAIN = r"""
**생각 순서**

1. 무식한 방법: 질의마다 직접 더하면 질의 하나에 최대 $O(n)$, 전체 $O(nq)$ = 최대 $10^{10}$.
2. 개선: 앞에서부터 누적한 합을 미리 만들어 둡니다. $pre_0 = 0$, $pre_{i+1} = pre_i + delta_i$.
3. 그러면 $pre_{r+1} = delta_0 + \dots + delta_r$, $pre_l = delta_0 + \dots + delta_{l-1}$ 이므로
   $$\sum_{i=l}^{r} delta_i = pre_{r+1} - pre_l$$
   질의 하나가 뺄셈 한 번, $O(1)$.

**핵심 줄**: 배열 길이를 $n+1$ 로 잡고 `pre[0] = 0` 을 두는 것. 이렇게 하면 $l = 0$ 일 때도 특별 처리 없이 `pre[r+1] - pre[0]` 로 끝납니다.

**복잡도**: 전처리 $O(n)$, 질의 전체 $O(q)$, 공간 $O(n)$.
"""
TALK = r"""
1. 양 끝 포함, 0부터 센다는 것 확인
2. 질의마다 더하는 $O(nq)$ 의 한계
3. 접두합 정의와 $pre_{r+1} - pre_l$ 유도
4. 길이 $n+1$ 로 `l = 0` 경계를 없애는 이유
5. 예시로 손 실행, 복잡도 $O(n+q)$
"""
