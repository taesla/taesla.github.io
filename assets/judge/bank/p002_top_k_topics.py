"""1주차 2번: 빈도 세기 + 정렬 기준."""
META = dict(
    id=2, week=1, title="가장 많이 들어온 토픽 k개",
    topic="해시·빈도 세기", level="기본",
    minutes=45, tags=["해시", "빈도", "정렬"],
)
STATEMENT = r"""
로봇의 메시지 기록에서 받은 순서대로 토픽 이름만 뽑은 배열 `log` 가 있습니다(예: `"/scan"`, `"/odom"`).
가장 많이 들어온 토픽 `k` 개를 골라 돌려주세요.

- 순서 규칙: 들어온 횟수가 **많은 것부터**. 횟수가 같으면 토픽 이름의 **사전순**(파이썬 기본 문자열 비교) 앞쪽부터.
- 서로 다른 토픽이 `k` 개보다 적으면 있는 것 전부를 위 순서로 돌려줍니다.
- 입력: `log` (문자열 배열, 길이 $n$), `k` (정수)
- 출력: 토픽 이름 배열
- 제약: $0 \le n \le 2 \cdot 10^5$, $1 \le k \le 10^5$, 토픽 이름 길이 $\le 50$
- 목표 시간 복잡도: 서로 다른 토픽 수를 $m$ 이라 할 때 $O(n + m \log m)$
"""
SIGNATURE = "def solve(log: list[str], k: int) -> list[str]:"
EXAMPLES = [
    ((["/scan", "/odom", "/scan", "/tf", "/odom", "/scan"], 2), ["/scan", "/odom"]),
    ((["/cmd_vel", "/imu", "/imu", "/cmd_vel", "/odom"], 1), ["/cmd_vel"]),
]
TESTS = [
    (([], 3), []),
    ((["/a"], 1), ["/a"]),
    ((["/b", "/a", "/c"], 2), ["/a", "/b"]),
    ((["/x", "/x", "/y"], 5), ["/x", "/y"]),
    ((["/z", "/y", "/z", "/y", "/x"], 3), ["/y", "/z", "/x"]),
    ((["/tf"] * 50000 + ["/scan"] * 50000 + ["/odom"], 2), ["/scan", "/tf"]),
    ((["/b", "/B", "/b"], 2), ["/b", "/B"]),
]


def solve(log, k):
    count = {}
    for t in log:
        count[t] = count.get(t, 0) + 1
    order = sorted(count, key=lambda t: (-count[t], t))  # 횟수 내림차순, 이름 오름차순
    return order[:k]


def brute(log, k):
    left = list(set(log))
    out = []
    while left and len(out) < k:
        best = left[0]
        for t in left:  # 매번 가장 좋은 것 하나 고르기
            if log.count(t) > log.count(best) or (log.count(t) == log.count(best) and t < best):
                best = t
        out.append(best)
        left.remove(best)
    return out


def gen(rng):
    n = rng.randint(0, 10)
    return ([rng.choice(["/a", "/b", "/c", "/d"]) for _ in range(n)], rng.randint(1, 5))


EXPLAIN = r"""
**생각 순서**

1. 무식한 방법: 토픽마다 `log.count(t)` 로 세면 토픽 하나에 $O(n)$, 전체 $O(nm)$.
2. 개선: 한 번 훑으면서 해시(딕셔너리)에 `토픽 → 횟수` 를 쌓으면 $O(n)$.
3. 남은 일은 정렬 기준 정하기. "횟수 큰 것 먼저, 같으면 이름 작은 것 먼저"는 정렬 키 `(-횟수, 이름)` 하나로 표현됩니다. 튜플은 앞 항목부터 비교하므로 횟수가 같을 때만 이름을 봅니다.
4. 앞에서 `k` 개 자르기. `k` 가 $m$ 보다 커도 슬라이스는 안전합니다.

**핵심 줄**: `sorted(count, key=lambda t: (-count[t], t))`. 음수를 붙여 내림차순을 오름차순 정렬 하나로 처리합니다.

**더 빠르게 하려면**: $k \ll m$ 이면 크기 $k$ 힙으로 $O(n + m \log k)$. 면접에서는 정렬로 먼저 풀고 힙을 개선안으로 말하면 충분합니다.

**복잡도**: 시간 $O(n + m \log m)$, 공간 $O(m)$.
"""
TALK = r"""
1. 출력 순서 규칙(횟수 내림차순, 동률이면 이름 사전순)을 먼저 확인
2. 해시로 한 번에 세기 $O(n)$
3. 정렬 키 `(-횟수, 이름)` 를 설명하고 왜 동률이 해결되는지
4. k 가 토픽 수보다 클 때, 빈 입력 처리
5. 복잡도와 힙 개선안 $O(m \log k)$
"""
