"""2주차 7번: 이분 탐색으로 가장 가까운 값 찾기(경계)."""
META = dict(
    id=7, week=2, title="가장 가까운 시간 도장 짝짓기",
    topic="이분 탐색·경계", level="기본",
    minutes=45, tags=["이분 탐색", "lower bound", "경계"],
)
STATEMENT = r"""
카메라 영상 시간 도장 `stamps` (마이크로초, **오름차순**, 같은 값이 있을 수 있음)가 있습니다.
라이다 스캔 시각 `queries` 마다 시간이 가장 가까운 영상의 **위치**를 찾아 짝지으려 합니다.

- 거리 $|stamps_i - q|$ 가 가장 작은 $i$ 를 고릅니다. 거리가 같은 후보가 여럿이면 **위치가 가장 작은 것**.
- 입력: `stamps` (정수 배열, 길이 $n$), `queries` (정수 배열, 길이 $q$)
- 출력: 질의 순서대로 위치를 담은 정수 배열
- 제약: $1 \le n \le 2 \cdot 10^5$, $0 \le q \le 2 \cdot 10^5$, 값의 절댓값 $\le 10^{12}$
- 목표 시간 복잡도: $O(q \log n)$
"""
SIGNATURE = "def solve(stamps: list[int], queries: list[int]) -> list[int]:"
EXAMPLES = [
    (([100, 200, 300, 400], [260, 90, 450]), [2, 0, 3]),
    (([0, 10], [5]), [0]),
]
TESTS = [
    (([5], [0, 5, 10]), [0, 0, 0]),
    (([1, 2], []), []),
    (([1, 1, 1, 4], [2, 3, 1]), [0, 3, 0]),
    (([10, 20, 30], [25, 15, 35, -5]), [1, 0, 2, 0]),
    (([0, 2, 2, 2, 8], [5, 3]), [1, 1]),
    (([-7, -3], [-5, -4]), [0, 1]),
    ((list(range(0, 200000, 2)), [1, 199999]), [0, 99999]),
]


def lower_bound(a, x):
    """a[i] >= x 인 가장 작은 i (없으면 len(a))."""
    lo, hi = 0, len(a)
    while lo < hi:
        mid = (lo + hi) // 2
        if a[mid] < x:
            lo = mid + 1
        else:
            hi = mid
    return lo


def solve(stamps, queries):
    n = len(stamps)
    out = []
    for q in queries:
        i = lower_bound(stamps, q)  # 오른쪽 후보: q 이상인 첫 위치
        if i == n:
            out.append(lower_bound(stamps, stamps[n - 1]))  # 마지막 값의 첫 위치
            continue
        if i == 0:
            out.append(0)
            continue
        left = lower_bound(stamps, stamps[i - 1])  # 왼쪽 값이 중복이면 그 첫 위치
        out.append(left if q - stamps[i - 1] <= stamps[i] - q else i)
    return out


def brute(stamps, queries):
    return [min(range(len(stamps)), key=lambda i: (abs(stamps[i] - q), i)) for q in queries]


def gen(rng):
    n = rng.randint(1, 8)
    stamps = sorted(rng.randint(-10, 10) for _ in range(n))
    return (stamps, [rng.randint(-12, 12) for _ in range(rng.randint(0, 5))])


EXPLAIN = r"""
**생각 순서**

1. 무식한 방법: 질의마다 전부 훑기 $O(nq)$, 최대 $4 \cdot 10^{10}$.
2. 정렬돼 있으니 $q$ 이상인 첫 위치 $i$ 를 이분 탐색(lower bound)으로 찾습니다. 그러면 가장 가까운 값은 $stamps_{i-1}$ ($q$ 보다 작은 값 중 가장 큰 것) 또는 $stamps_i$ ($q$ 이상 중 가장 작은 것) 둘 중 하나입니다.
3. 경계 세 가지
   - $i = n$: 모두 $q$ 보다 작음 → 마지막 값
   - $i = 0$: 모두 $q$ 이상 → 첫 값(위치 0)
   - 그 외: 두 후보 비교, 거리가 같으면 왼쪽(위치가 작음)
4. 중복 함정: 왼쪽 후보 $stamps_{i-1}$ 이 여러 번 나오면 가장 작은 위치는 $i-1$ 이 아니라 그 값의 **첫 위치**입니다. 같은 lower bound 를 한 번 더 써서 찾습니다. 오른쪽 후보 $i$ 는 lower bound 결과라 이미 첫 위치입니다.

**lower bound 의 불변식**: 반복 내내 `a[0..lo-1] < x` 이고 `a[hi..n-1] >= x`. `lo == hi` 가 되면 그 지점이 답입니다. `hi = mid` (mid 를 빼지 않음)가 핵심.

**복잡도**: 질의마다 이분 탐색 최대 2번 → 시간 $O(q \log n)$, 추가 공간 $O(1)$ (출력 제외).
"""
TALK = r"""
1. 동률 규칙(작은 위치)과 중복 가능 여부 먼저 질문
2. lower bound 정의와 불변식, 직접 구현
3. 후보가 두 개뿐인 이유
4. 경계: 맨 앞·맨 뒤·중복 값의 첫 위치
5. 예시 손 실행, 복잡도 $O(q \log n)$
"""
