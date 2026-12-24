"""2주차 6번: 정렬 기준 직접 정하기."""
META = dict(
    id=6, week=2, title="시간 도장과 우선순위로 메시지 정렬",
    topic="정렬·정렬 기준", level="기본",
    minutes=45, tags=["정렬", "정렬 키", "안정 정렬"],
)
STATEMENT = r"""
여러 센서 메시지를 한 줄로 재생하려고 합니다. 메시지는 `[sec, nanosec, topic]` 로 주어집니다(ROS 시간 도장처럼 초와 나노초가 따로 있음).
아래 규칙으로 정렬한 뒤 **토픽 이름만** 순서대로 돌려주세요.

1. 시각이 이른 것이 먼저. 시각은 `sec` 를 먼저 비교하고, 같으면 `nanosec` 을 비교합니다.
2. 시각이 같으면 `priority` 배열에 있는 토픽이 먼저 옵니다. `priority` 안에서는 **앞에 적힌 것**이 먼저입니다.
3. 시각이 같고 둘 다 `priority` 에 없으면 토픽 이름 **사전순**(파이썬 기본 문자열 비교).
4. 시각과 토픽이 모두 같으면 입력 순서 유지(출력이 이름뿐이라 결과는 같음).

- 입력: `msgs` (길이 $n$), `priority` (서로 다른 토픽 이름 배열, 길이 $p$)
- 출력: 토픽 이름 배열 (길이 $n$)
- 제약: $0 \le n \le 10^5$, $0 \le p \le 100$, $0 \le sec \le 10^9$, $0 \le nanosec < 10^9$
- 목표 시간 복잡도: $O(n \log n + p)$
"""
SIGNATURE = "def solve(msgs: list[list], priority: list[str]) -> list[str]:"
EXAMPLES = [
    (([[3, 10, "/odom"], [3, 5, "/scan"], [3, 10, "/bumper"], [2, 0, "/tf"]], ["/bumper"]),
     ["/tf", "/scan", "/bumper", "/odom"]),
    (([[1, 0, "/b"], [1, 0, "/a"]], []), ["/a", "/b"]),
]
TESTS = [
    (([], []), []),
    (([[1, 0, "/a"]], []), ["/a"]),
    (([[2, 0, "/b"], [1, 500, "/a"], [1, 400, "/c"]], []), ["/c", "/a", "/b"]),
    (([[5, 0, "/scan"], [5, 0, "/estop"], [5, 0, "/odom"]], ["/estop"]), ["/estop", "/odom", "/scan"]),
    (([[0, 1, "/z"], [0, 1, "/y"], [0, 1, "/x"]], ["/z", "/y"]), ["/z", "/y", "/x"]),
    (([[1, 0, "/a"], [0, 999999999, "/b"]], []), ["/b", "/a"]),
    (([[0, 0, "/a"], [0, 0, "/b"]], ["/b", "/a"]), ["/b", "/a"]),
    (([[i % 7, 0, "/t"] for i in range(70000)], []), ["/t"] * 70000),
]


def solve(msgs, priority):
    rank = {t: i for i, t in enumerate(priority)}

    def key(m):
        sec, nsec, topic = m
        if topic in rank:
            return (sec, nsec, 0, rank[topic], "")
        return (sec, nsec, 1, 0, topic)

    return [m[2] for m in sorted(msgs, key=key)]


def brute(msgs, priority):
    def before(a, b):  # a 가 b 보다 앞이어야 하나
        if (a[0], a[1]) != (b[0], b[1]):
            return (a[0], a[1]) < (b[0], b[1])
        pa, pb = a[2] in priority, b[2] in priority
        if pa and pb:
            return priority.index(a[2]) < priority.index(b[2])
        if pa != pb:
            return pa
        return a[2] < b[2]

    out = []
    for m in msgs:  # 삽입 정렬(안정)
        i = len(out)
        while i > 0 and before(m, out[i - 1]):
            i -= 1
        out.insert(i, m)
    return [m[2] for m in out]


def gen(rng):
    names = ["/a", "/b", "/c", "/d"]
    msgs = [[rng.randint(0, 2), rng.randint(0, 2), rng.choice(names)] for _ in range(rng.randint(0, 8))]
    pri = rng.sample(names, rng.randint(0, 4))
    return (msgs, pri)


EXPLAIN = r"""
**생각 순서**

1. 이 문제의 핵심은 알고리즘이 아니라 **비교 규칙을 빠짐없이 코드로 옮기기**입니다. 정렬 자체는 내장 정렬 $O(n \log n)$.
2. 규칙을 "앞 항목이 같을 때만 다음 항목을 본다"는 튜플 키로 바꿉니다.
   - 1순위 `sec`, 2순위 `nanosec`
   - 3순위 "우선순위 목록에 있나"(있으면 0, 없으면 1 → 있는 것이 먼저)
   - 4순위 목록 안 순번(없으면 0으로 채움)
   - 5순위 이름(목록에 있으면 순번만으로 정해지니 빈 문자열)
3. 목록 안 순번은 `priority.index(t)` 로 매번 찾으면 $O(p)$ 라 느립니다. 딕셔너리 `rank` 를 미리 만들어 $O(1)$ 로 찾습니다.

**핵심 줄**: `return (sec, nsec, 0, rank[topic], "")` 와 `return (sec, nsec, 1, 0, topic)`. 두 키의 길이와 각 자리의 자료형이 같아야 비교 중 오류가 나지 않습니다.

**함정**: 시각을 `sec + nanosec / 1e9` 같은 실수로 합치면 큰 `sec` 에서 나노초 정밀도가 사라집니다($10^9$ 초에 $10^{-9}$ 를 더하면 배정밀도로 구분 안 됨). 정수 두 개로 비교하세요.

**복잡도**: 시간 $O(n \log n + p)$, 공간 $O(n + p)$.
"""
TALK = r"""
1. 규칙 네 줄을 다시 읽고 우선순위 순서 확인
2. 튜플 키로 바꾸는 방법(앞이 같을 때만 뒤를 봄)
3. `rank` 딕셔너리로 목록 순번을 $O(1)$ 에
4. 시간을 실수로 합치면 안 되는 이유(정밀도)
5. 예시로 손 실행, 복잡도 $O(n \log n)$
"""
