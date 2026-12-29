"""2주차 10번: 답 이분 탐색 + 그리디 판정."""
META = dict(
    id=10, week=2, title="로봇 k대에 연속 구간 나누기",
    topic="답 이분 탐색·그리디", level="응용",
    minutes=45, tags=["이분 탐색", "답 이분 탐색", "그리디"],
)
STATEMENT = r"""
한 줄로 늘어선 선반 `work` 가 있고 선반마다 정리 작업량(양의 정수)이 있습니다. 로봇 `k` 대가 일을 나눕니다.
각 로봇은 **연속된 선반 묶음** 하나를 맡고, 모든 선반은 정확히 한 로봇이 맡습니다. 일을 안 받는 로봇이 있어도 됩니다.

가장 바쁜 로봇의 작업량(맡은 선반 작업량의 합)을 **최소**로 만들 때 그 값을 구하세요.

- 입력: `work` (양의 정수 배열, 길이 $n$), `k` (정수)
- 출력: 최소화한 최대 작업량 (정수)
- 제약: $1 \le n \le 10^5$, $1 \le work_i \le 10^4$, $1 \le k \le 10^5$
- 목표 시간 복잡도: $O(n \log S)$, $S = \sum_i work_i$
"""
SIGNATURE = "def solve(work: list[int], k: int) -> int:"
EXAMPLES = [
    (([4, 3, 2, 6], 2), 8),
    (([2, 2, 2], 3), 2),
]
TESTS = [
    (([7, 2, 5, 10, 8], 2), 18),
    (([1, 2, 3, 4, 5], 2), 9),
    (([5], 3), 5),
    (([1, 1, 1, 1], 4), 1),
    (([1, 1, 1, 1], 1), 4),
    (([10, 1, 1, 1], 2), 10),
    (([1, 1, 1, 10], 5), 10),
    (([1] * 100000, 7), 14286),
]


def robots_needed(work, cap):
    """한 대당 최대 cap 일 때 필요한 로봇 수(앞에서부터 꽉 채우기)."""
    count, load = 1, 0
    for w in work:
        if load + w > cap:
            count += 1
            load = 0
        load += w
    return count


def solve(work, k):
    lo, hi = max(work), sum(work)
    while lo < hi:
        mid = (lo + hi) // 2
        if robots_needed(work, mid) <= k:
            hi = mid
        else:
            lo = mid + 1
    return lo


def brute(work, k):
    n = len(work)
    groups = min(k, n)
    inf = float("inf")
    # best[j][i] = 앞 i 개를 j 묶음으로 나눌 때 최대 합의 최솟값
    best = [[inf] * (n + 1) for _ in range(groups + 1)]
    best[0][0] = 0
    for j in range(1, groups + 1):
        for i in range(1, n + 1):
            for p in range(i):
                best[j][i] = min(best[j][i], max(best[j - 1][p], sum(work[p:i])))
    return min(best[j][n] for j in range(1, groups + 1))


def gen(rng):
    n = rng.randint(1, 7)
    return ([rng.randint(1, 10) for _ in range(n)], rng.randint(1, 4))


EXPLAIN = r"""
**생각 순서**

1. 무식한 방법: 자를 위치 $k-1$ 곳을 모두 고르면 $\binom{n-1}{k-1}$ 가지. DP 로 해도 $O(k n^2)$.
2. 질문을 뒤집습니다. "최댓값을 최소로"는 어렵지만, "**한 대당 최대 `cap` 이면 $k$ 대로 되나?**"는 쉽습니다.
   - 앞에서부터 담다가 `cap` 을 넘으면 다음 로봇으로 넘기는 그리디가 필요한 로봇 수를 최소로 만듭니다. (최대한 많이 담아 두면 뒤 로봇의 부담이 늘 일이 없음)
3. 단조성: `cap` 이 커지면 필요한 로봇 수는 줄거나 같음 → `cap` 에 대해 `거짓 … 참 … 참`. 첫 참을 이분 탐색.
4. 범위
   - 아래 끝 $\max_i work_i$: 가장 큰 선반 하나는 누군가 통째로 맡아야 함
   - 위 끝 $S$: 한 대가 다 맡음

**핵심 줄**: `if load + w > cap:` 에서 새 로봇을 세고 `load = 0` 뒤에 `w` 를 더합니다. `lo` 가 $\max_i work_i$ 부터라서 선반 하나가 `cap` 을 넘는 경우는 없습니다.

**복잡도**: 판정 $O(n)$, 이분 탐색 $O(\log S)$ 번 → 시간 $O(n \log S)$, 공간 $O(1)$.
"""
TALK = r"""
1. 연속 묶음인지, 빈 로봇 허용인지 확인
2. "최대를 최소로" → 판정 문제로 뒤집기
3. 그리디 판정이 최소 로봇 수를 주는 이유
4. 단조성과 탐색 범위 `max(work)` ~ `sum(work)`
5. 예시 `[7,2,5,10,8], k=2` 에서 cap=18, 17 판정 손 실행
6. 복잡도 $O(n \log S)$
"""
