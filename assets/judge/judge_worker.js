// 브라우저 안 파이썬(Pyodide)으로 답안을 채점하는 워커. 화면이 멈추지 않게, 시간 초과 땐 통째로 끊을 수 있게 따로 돈다.
importScripts("https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js");
const ready = loadPyodide();

const RUNNER = `
import json, time, random, traceback, io, contextlib

def same(a, b):  # 채점 기준(문제 은행 검사기와 같음): 실수는 1e-6 상대 오차까지 같다고 봄
    if isinstance(a, float) or isinstance(b, float):
        try:
            return abs(a - b) <= 1e-6 * max(1.0, abs(b))
        except TypeError:
            return False
    if isinstance(a, (list, tuple)) and isinstance(b, (list, tuple)):
        return len(a) == len(b) and all(same(x, y) for x, y in zip(a, b))
    return a == b

def short(v, n=300):
    s = repr(v)
    return s if len(s) <= n else s[:n] + f" … ({len(s)}자)"

def user_trace():  # 내 코드 줄만 남긴 오류 내용
    lines = traceback.format_exc().splitlines()
    keep = [l for i, l in enumerate(lines) if "solution.py" in l or (i and "solution.py" in lines[i - 1])]
    return "\\n".join(keep + [l for l in lines[-1:] if l not in keep])

def run(mode):
    bank, user = {}, {}
    exec(compile(BANK_SRC, "bank.py", "exec"), bank)
    out = {"cases": [], "error": None, "stress": None}
    try:
        exec(compile(USER_SRC, "solution.py", "exec"), user)
    except Exception:
        out["error"] = user_trace(); return out
    f = user.get("solve")
    if f is None:
        out["error"] = "solve 함수가 없습니다."; return out
    names = bank["solve"].__code__.co_varnames
    show = lambda args: ", ".join(f"{n} = {short(v, 200)}" for n, v in zip(names, args))
    cases = [("예시", c) for c in bank["EXAMPLES"]]
    if mode == "submit":
        cases += [("숨은 시험", c) for c in bank["TESTS"]]
    for k, (kind, (args, want)) in enumerate(cases):
        a = json.loads(json.dumps(args))
        buf = io.StringIO()
        t0 = time.perf_counter()
        try:
            with contextlib.redirect_stdout(buf):
                got = f(*a)
        except Exception:
            out["cases"].append({"kind": kind, "ok": False, "input": show(args), "error": user_trace(), "stdout": buf.getvalue()[-500:]})
            break
        ms = (time.perf_counter() - t0) * 1000
        ok = same(got, want)
        out["cases"].append({"kind": kind, "ok": ok, "ms": round(ms, 1), "input": show(args), "got": short(got), "want": short(want), "stdout": buf.getvalue()[-500:]})
        if not ok and mode == "submit":
            break
    if mode == "submit" and all(c["ok"] for c in out["cases"]) and "brute" in bank and "gen" in bank:
        rng, n, tries = random.Random(), 0, 0
        while n < 100 and tries < 3000:
            tries += 1
            args = bank["gen"](rng)
            if args is None:
                continue
            want = bank["brute"](*json.loads(json.dumps(args)))
            try:
                with contextlib.redirect_stdout(io.StringIO()):
                    got = f(*json.loads(json.dumps(args)))
            except Exception:
                out["stress"] = {"ok": False, "n": n, "input": show(args), "error": user_trace()}; break
            if not same(got, want):
                out["stress"] = {"ok": False, "n": n, "input": show(args), "got": short(got), "want": short(want)}; break
            n += 1
        if out["stress"] is None:
            out["stress"] = {"ok": True, "n": n}
    return out

json.dumps(run(MODE), ensure_ascii=False)
`;

onmessage = async (e) => {
  try {
    const py = await ready;
    py.globals.set("BANK_SRC", e.data.bank);
    py.globals.set("USER_SRC", e.data.code);
    py.globals.set("MODE", e.data.mode);
    postMessage({ type: "result", data: JSON.parse(await py.runPythonAsync(RUNNER)) });
  } catch (err) {
    postMessage({ type: "result", data: { cases: [], error: String(err), stress: null } });
  }
};
ready.then(() => postMessage({ type: "ready" }), (err) => postMessage({ type: "fail", error: String(err) }));
