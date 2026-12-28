"""2주차 8번: 회전된 정렬 배열에서 이분 탐색."""
META = dict(
    id=8, week=2, title="시작 각도가 돌아간 스캔에서 각도 찾기",
    topic="이분 탐색·회전 배열", level="응용",
    minutes=45, tags=["이분 탐색", "회전 정렬 배열", "경계"],
)
STATEMENT = r"""
라이다 드라이버가 각도 목록 `angles` 를 줍니다. 원래는 오름차순인데, 스캔이 중간 각도에서 시작해서
**오름차순 배열을 어느 지점에서 잘라 앞뒤를 바꾼** 모양입니다(예: `[270, 300, 330, 0, 30, 60, 90]`).
안 돌아간 경우(그냥 오름차순)도 있습니다. 모든 값은 **서로 다릅니다**.

각도 `target` 의 위치를 찾으세요. 없으면 `-1`.

- 입력: `angles` (서로 다른 정수 배열, 길이 $n$), `target` (정수)
- 출력: 위치 (정수)
- 제약: $0 \le n \le 10^5$, 값의 절댓값 $\le 10^9$
- 목표 시간 복잡도: $O(\log n)$
"""
SIGNATURE = "def solve(angles: list[int], target: int) -> int:"
EXAMPLES = [
    (([270, 300, 330, 0, 30, 60, 90], 30), 4),
    (([90, 180, 0], 180), 1),
]
TESTS = [
    (([], 5), -1),
    (([7], 7), 0),
    (([7], 3), -1),
    (([4, 5, 6, 7, 0, 1, 2], 0), 4),
    (([4, 5, 6, 7, 0, 1, 2], 3), -1),
    (([1, 2, 3, 4, 5], 5), 4),
    (([3, 1], 1), 1),
    (([-5, -1, -10, -7], -7), 3),
    ((list(range(50000, 100000)) + list(range(0, 50000)), 49999), 99999),
]


def solve(angles, target):
    lo, hi = 0, len(angles) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if angles[mid] == target:
            return mid
        if angles[lo] <= angles[mid]:  # 왼쪽 반 [lo..mid] 은 정렬돼 있음
            if angles[lo] <= target < angles[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        else:  # 오른쪽 반 [mid..hi] 이 정렬돼 있음
            if angles[mid] < target <= angles[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return -1


def brute(angles, target):
    return angles.index(target) if target in angles else -1


def gen(rng):
    n = rng.randint(0, 8)
    a = sorted(rng.sample(range(-20, 21), n))
    k = rng.randint(0, n) if n else 0
    return (a[k:] + a[:k], rng.randint(-21, 21))


EXPLAIN = r"""
**생각 순서**

1. 무식한 방법: 처음부터 훑기 $O(n)$. 동작은 맞지만 목표 $O(\log n)$ 이 아님.
2. 관찰: 가운데 `mid` 로 자르면 왼쪽 `[lo..mid]` 와 오른쪽 `[mid..hi]` 중 **적어도 한쪽은 온전히 정렬**돼 있습니다. 잘린 지점(가장 큰 값 다음)은 한 곳뿐이기 때문입니다.
3. 어느 쪽이 정렬됐는지는 `angles[lo] <= angles[mid]` 하나로 압니다. 참이면 왼쪽이 정렬(잘린 지점이 왼쪽 안에 없음).
4. 정렬된 쪽은 양 끝 값만 보고 `target` 이 그 안에 있는지 바로 판단합니다. 있으면 그쪽으로, 없으면 반대쪽으로. 매번 범위가 절반이 됩니다.

**핵심 줄**

- `<=` (같음 포함): `lo == mid` 인 경우(원소 1~2개)도 왼쪽을 정렬된 것으로 봐야 맞습니다. `[3, 1]` 에서 `target = 1` 을 직접 따라가 보세요.
- 범위 비교 `angles[lo] <= target < angles[mid]` 에서 `mid` 쪽이 미만인 이유: `mid` 는 이미 같지 않다고 확인했음.

**값이 서로 다르다는 조건이 중요한 이유**: 중복이 있으면 `[1, 1, 1, 0, 1]` 처럼 `angles[lo] == angles[mid]` 일 때 어느 쪽이 정렬인지 알 수 없어 최악 $O(n)$ 이 됩니다.

**복잡도**: 시간 $O(\log n)$, 공간 $O(1)$.
"""
TALK = r"""
1. 값이 서로 다른지, 안 돌아간 경우도 있는지 질문
2. 핵심 관찰: 반으로 자르면 한쪽은 반드시 정렬
3. 정렬된 쪽 판단 `a[lo] <= a[mid]` 와 같음 포함 이유
4. target 이 정렬된 쪽 범위 안에 있는지로 방향 결정
5. `[3, 1]`, 빈 배열, 안 돌아간 배열로 경계 확인
6. 중복이 있으면 왜 $O(n)$ 으로 나빠지는지
"""
