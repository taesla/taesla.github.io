"""pieces.py → 날마다의 입문 단계 dNN.md + 채점 파일 assets/judge/bank/i_*.py. 고친 뒤 `python3 _intro/build.py`.
d05.md 는 손으로 쓴 글이라 건드리지 않는다. 글에 끼워 넣는 일은 _plugins/study-intro.rb 가 빌드 때 한다."""
import contextlib, html, io, json, pathlib
from pieces import PIECES, DAYS

ROOT = pathlib.Path(__file__).resolve().parent
BANK = ROOT.parent / "assets/judge/bank"


def figure(fig):
    title, name, cells, steps = fig
    frames = []
    for at, note, vars in steps:
        f = {"vars": [[k, v] for k, v in vars.items()], "note": note}
        if isinstance(cells[0], list):
            f["grid"] = {"cells": cells, "state": [[at.get((r, c), "") for c in range(len(row))] for r, row in enumerate(cells)]}
        else:
            mark = at if isinstance(at, dict) else {at: "cur"}
            assert all(0 <= i < len(cells) for i in mark)
            f["rows"] = [{"name": name, "cells": cells, "idx": False, "state": [mark.get(i, "") for i in range(len(cells))]}]
        frames.append(f)
    return f'<div class="lrn-step" data-steps="{html.escape(json.dumps({"title": title, "frames": frames}, ensure_ascii=False))}"></div>'


def check_example(name, code):  # 예제 코드의 「# 값」 주석이 실제 출력과 같은지
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        exec(code, {})
    want = [l.split("#")[-1].strip() for l in code.splitlines() if (("print(" in l and "#" in l) or l.startswith("# ")) and "한 줄에" not in l]
    assert buf.getvalue().splitlines() == want, (name, buf.getvalue().splitlines(), want)


def same(a, b):
    if isinstance(a, float) or isinstance(b, float): return abs(a - b) <= 1e-6 * max(1, abs(b))
    if isinstance(a, (list, tuple)): return isinstance(b, (list, tuple)) and len(a) == len(b) and all(map(same, a, b))
    return a == b


def bank(name, p):
    ns = {}
    exec(p["sol"], ns)
    run = lambda args: ns["solve"](*json.loads(json.dumps(args)))
    for args, want in p["ex"]:
        assert same(run(args), want), (name, args, run(args), want)
    line = lambda args, want: f"    ({args!r}, {want!r}),\n"
    (BANK / f"i_{name}.py").write_text(f'"""입문: {p["title"]}."""\nEXAMPLES = [\n' + "".join(line(a, w) for a, w in p["ex"]) + "]\nTESTS = [\n"
                                       + "".join(line(a, run(a)) for a in p["tests"]) + "]\n\n\n" + p["sol"] + "\n")


def section(n, name, again):
    p = PIECES[name]
    names = [x.strip() for x in p["sig"][10:-2].split(",")]
    rows = "".join(f"| `{', '.join(f'{k} = {v!r}' for k, v in zip(names, a))}` | `{w!r}` |\n" for a, w in p["ex"])
    review = f"> {again}일차에 했던 조각입니다. 전에 쓴 코드가 보이면 「처음 코드로」를 누르고 안 보고 다시 쳐 봅니다.\n\n" if again else ""
    return f'''### 조각 {n}. {p["title"]}

{review}**개념.** {p["concept"]}

{figure(p["fig"])}

```python
{p["example"]}
```

**쉬운 문제.** {p["q"]}

| 입력 | 출력 |
|---|---|
{rows}
<div class="judge" data-bank="i_{name}" data-signature="{html.escape(p["sig"])}" data-minutes="5">코드 편집기를 불러오는 중입니다.</div>

<details markdown="1">
<summary>5분 막히면 정답 열기</summary>

```python
{p["sol"]}
```

{p["note"]}

</details>
'''


for name, p in PIECES.items():
    check_example(name, p["example"])
    bank(name, p)
first = {}
for day, names in DAYS.items():
    names = names.split()
    body = "\n".join(section(i, n, first.get(n)) for i, n in enumerate(names, 1))
    for n in names: first.setdefault(n, day)
    table = "".join(f"| {i} | {PIECES[n]['learn']} | {PIECES[n]['title']} |\n" for i, n in enumerate(names, 1))
    (ROOT / f"d{day:02d}.md").write_text(f'''## 입문 단계: 먼저 다질 조각 두 개
오늘 문제에 앞서 도움이 되는 작은 조각 두 개를 익힙니다. 조각마다 **개념 → 그림 → 아주 쉬운 문제** 순서이고, 문제 하나에 5분이면 충분합니다. 45분 타이머는 아직 누르지 않습니다.

| 조각 | 배우는 것 | 하는 일 |
|---|---|---|
{table}
{body}
### 이제 오늘 문제로

코드를 치기 전에 할 일을 한글로 한 줄씩 적고, 그 한 줄마다 코드를 붙여 보세요. 여기서부터 45분 타이머를 누릅니다.

''')
print(len(PIECES), "조각,", len(DAYS), "일, 안 쓴 조각:", set(PIECES) - set(first))
