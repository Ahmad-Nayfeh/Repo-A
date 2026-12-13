"""Interlocking: src/engine/interlock.ts and src/lab/ilock/items.ts (validation/out/ilock.json, from
validation/dump_ilock.ts) vs an independent Python restatement of docs/labs/ilock.md §2–§5 (L-01..L-05, B-01, Q-01..Q-03).

Run:  python3 validation/check_ilock.py [validation/out/ilock.json]      (validation/run_all.sh runs everything)

References (written from the spec, not from the TypeScript):
  L-01  each layer's refusal rules, restated:
        mechanical (inside the RMU panel): the disconnector moves only with the CB open; never straight between closed and
        earthed; the earth stays while the cover is open; the cover opens only when earthed (IEC 62271-200 §5.11,
        SEC 32-SDMS-01 §5.5);
        trapped keys: the LV breaker closes only with key L in its lock (unless an uncontrolled spare exists); L leaves the
        LV lock only with the LV breaker open; earthing needs L in the earthing lock; L leaves it only when not earthed;
        S leaves the earthing lock only when earthed; the earth comes off only with S back; the door opens only with S;
        S leaves the door lock only with the door closed; a key moves lock-to-lock only through the hand;
        electrical (aux contacts, bay logic), unless bypassed: governs closing the CB, any disconnector move, closing the
        LV breaker, opening the door or cover; on lost supply a "permit" design refuses all of them, a "block" design
        none; with supply: as mechanical for the disconnector, earthing only with the LV breaker open, no unearthing or
        energising with a door or cover open, cover only when earthed, door only when earthed and the LV breaker open,
        the LV breaker not closed onto the earth.
  L-02  the hazard of each allowed operation, restated from what is live before and after it.
  L-03  the reachable state sets recomputed by a Python breadth-first search and compared as sets.
  L-04  safety property: all layers healthy (and a fail-safe design on lost supply) reach no hazard; mechanical + keys
        reach only the unsynchronised close (keys guard access, not paralleling); mechanical only reaches earthing onto backfeed and the live door; a spare key reaches the live door.
  L-05  a refused operation leaves the state unchanged.
  B-01  blocking timing: arrival = start + out + path + input; shortest selective delay = arrival + margin; outcome
        selective / no-margin / overtrip / backup; busbar clearing = delay + breaker; longest path = delay − margin − rest.
  Q-01..Q-03 every dumped seeded instance recomputed from the numbers in its own English prompt, and checked to lie
        in its space.
"""
import json
import re
import sys
from collections import deque
from pathlib import Path

ROWS = []


def row(case, qty, ref, got):
    ok = ref == got
    ROWS.append((case, qty, ref, got, "OK" if ok else "FAIL"))


KEY_PLACES = {"L": ["lv", "earth", "hand"], "S": ["earth", "door", "hand"]}


def tx_live(n):
    return (n["cb"] == "closed" and n["ds"] == "closed") or (n["lv"] == "closed" and n["gen"])


def cable_live(n):
    return n["ds"] != "earthed" and tx_live(n)


def isolated(n):
    return n["ds"] == "earthed" and n["lv"] == "open" and not tx_live(n)


def apply(n, o):
    m = dict(n)
    m["keys"] = dict(n["keys"])
    if o["op"] == "gen":
        m["gen"] = o["on"]
    elif o["op"] == "key":
        m["keys"][o["key"]] = o["to"]
    else:
        m[o["op"]] = o["to"]
    return m


def same(n, o):
    if o["op"] == "gen":
        return n["gen"] == o["on"]
    if o["op"] == "key":
        return n["keys"][o["key"]] == o["to"]
    return n[o["op"]] == o["to"]


def joins_live(n, o):
    # closing the grid side onto the generator side (the generator runs in parallel with the grid and synchronises itself when it starts; reviews ilock-r1 I-1, r2 N-1)
    if o["op"] == "cb" and o.get("to") == "closed":
        return n["ds"] == "closed" and n["lv"] == "closed" and n["gen"]
    if o["op"] == "lv" and o.get("to") == "closed":
        return n["gen"] and n["cb"] == "closed" and n["ds"] == "closed"
    return False


def mech(n, o):
    if o["op"] == "ds":
        if n["cb"] == "closed":
            return "cb-closed"
        if {n["ds"], o["to"]} == {"closed", "earthed"}:
            return "through-open"
        if n["ds"] == "earthed" and n["cover"] == "open":
            return "cover-open"
    if o["op"] == "cover" and o["to"] == "open" and n["ds"] != "earthed":
        return "cover-needs-earth"
    return None


def key(n, o, spare):
    k = n["keys"]
    if o["op"] == "lv" and o["to"] == "closed" and k["L"] != "lv" and not spare:
        return "lv-key-out"
    if o["op"] == "ds" and o["to"] == "earthed" and k["L"] != "earth":
        return "earth-needs-L"
    if o["op"] == "ds" and n["ds"] == "earthed" and o["to"] != "earthed" and k["S"] != "earth":
        return "unearth-needs-S"
    if o["op"] == "door" and o["to"] == "open" and k["S"] != "door":
        return "door-needs-S"
    if o["op"] == "key":
        frm = k[o["key"]]
        if o["key"] == "L" and frm == "lv" and n["lv"] == "closed":
            return "lv-closed-key"
        if o["key"] == "L" and frm == "earth" and n["ds"] == "earthed":
            return "L-trapped"
        if o["key"] == "S" and frm == "earth" and n["ds"] != "earthed":
            return "S-not-earthed"
        if o["key"] == "S" and frm == "door" and n["door"] == "open":
            return "S-trapped"
        if frm != "hand" and o["to"] != "hand":
            return "key-not-here"
    return None


def elec(n, o, f):
    if f["bypass"]:
        return None
    op, to = o["op"], o.get("to")
    governed = (op == "cb" and to == "closed") or op == "ds" or (op == "lv" and to == "closed") or (op in ("door", "cover") and to == "open")
    if not governed:
        return None
    if f["aux"] == "lost":
        return "e-no-aux" if f["design"] == "permit" else None
    access = n["door"] == "open" or n["cover"] == "open"
    if op == "ds" and n["cb"] == "closed":
        return "e-cb-closed"
    if op == "ds" and to == "earthed" and n["lv"] == "closed":
        return "e-lv-closed"
    if op == "ds" and n["ds"] == "earthed" and access:
        return "e-access"
    if op == "cover" and n["ds"] != "earthed":
        return "e-door"
    if op == "door" and not (n["ds"] == "earthed" and n["lv"] == "open"):
        return "e-door"
    if op in ("lv", "cb") and access:
        return "e-access"
    if op == "lv" and n["ds"] == "earthed":
        return "e-earthed"
    if joins_live(n, o):
        return "e-sync"
    return None


def hazard(n, o, m):
    op, to = o["op"], o.get("to")
    if op == "ds":
        if n["cb"] == "closed" and (n["ds"] == "closed" or to == "closed"):
            return "earth-live" if to == "earthed" else "ds-load"
        if to == "earthed":
            # the cable side before the earth goes on: fed from the busbar only through a closed disconnector, else backfed
            before = dict(n)
            before["ds"] = "closed" if n["ds"] == "closed" else "open"
            if tx_live(before):
                return "earth-live"
        if n["ds"] == "earthed" and (m["door"] == "open" or m["cover"] == "open"):
            return "unearth-access"
    if op == "cover" and to == "open":
        return "cover-live" if cable_live(n) else ("cover-unearthed" if n["ds"] != "earthed" else None)
    if op == "door" and to == "open":
        return "door-live" if tx_live(n) else ("door-unearthed" if not isolated(n) else None)
    if joins_live(n, o):
        return "close-unsync"
    if m["ds"] == "earthed" and tx_live(m) and not tx_live(n):
        return "close-on-earth"
    if not tx_live(n) and tx_live(m) and (m["door"] == "open" or m["cover"] == "open"):
        return "energise-access"
    return None


def operate(n, o, f):
    if same(n, o):
        return False, n, [["state", "same"]], None
    if o["op"] == "key" and o["to"] not in KEY_PLACES[o["key"]]:
        return False, n, [["state", "no-place"]], None
    refused = []
    for name, fn in (("mech", lambda: mech(n, o)), ("key", lambda: key(n, o, f["spare"])), ("elec", lambda: elec(n, o, f))):
        if f[name]:
            w = fn()
            if w:
                refused.append([name, w])
    if refused:
        return False, n, refused, None
    m = apply(n, o)
    return True, m, [], hazard(n, o, m)


def skey(n):
    return f"{n['cb']}|{n['ds']}|{n['cover']}|{n['door']}|{n['lv']}|{1 if n['gen'] else 0}|{n['keys']['L']}|{n['keys']['S']}"


def bfs(start, f, ops):
    seen = {skey(start): start}
    q = deque([start])
    haz = set()
    while q:
        n = q.popleft()
        for o in ops:
            ok, m, _, h = operate(n, o, f)
            if not ok:
                continue
            if h:
                haz.add(h)
            k = skey(m)
            if k not in seen:
                seen[k] = m
                q.append(m)
    return set(seen), haz


def ints(s):
    return [int(x) for x in re.findall(r"\d+", s)]


def main():
    path = Path(sys.argv[1] if len(sys.argv) > 1 else "validation/out/ilock.json")
    d = json.loads(path.read_text())
    ops, normal = d["ops"], d["normal"]
    for lu in d["lineups"]:
        name, f = lu["name"], lu["fit"]
        mism = 0
        for r in lu["rows"]:
            ok, m, refused, h = operate(r["n"], r["o"], f)
            good = ok == r["ok"] and refused == [[x["layer"], x["why"]] for x in r["refused"]] and h == r["hazard"] and skey(m) == r["next"]
            if not good:
                mism += 1
                if mism <= 5:
                    print("MISMATCH", name, r["n"], r["o"], (ok, refused, h), (r["ok"], r["refused"], r["hazard"]))
            if not ok:
                row(f"L-05 {name}", "refused leaves state", skey(r["n"]), r["next"])
        row(f"L-01/02 {name}", f"{len(lu['rows'])} operations agree", 0, mism)
        states, haz = bfs(normal, f, ops)
        row(f"L-03 {name}", "reachable states", sorted(states), sorted(lu["states"]))
        row(f"L-03 {name}", "hazards met", sorted(haz), lu["hazards"])
    hz = {lu["name"]: set(lu["hazards"]) for lu in d["lineups"]}
    for safe in ("all", "mech+elec lost permit", "all spare", "elec"):
        row("L-04 safety property", f"{safe} reaches no hazard", set(), hz[safe])
    row("L-04 mechanical + keys", "only the unsynchronised close (no access hazard)", {"close-unsync"}, hz["mech+key"])
    row("L-04 mechanical only", "backfeed earthing and the live door", True, {"earth-live", "door-live", "close-on-earth"} <= hz["mech"] and not ({"ds-load", "cover-live"} & hz["mech"]))
    row("L-04 spare key", "reaches the live door", True, "door-live" in hz["mech+key spare"])
    row("L-04 lost supply, block design", "lets hazards through", True, "door-live" in hz["mech+elec lost block"])

    for c in d["timing"]:
        i, o = c["in"], c["out"]
        arr = i["start"] + i["out"] + i["path"] + i["input"]
        if not i["wire"] or arr > i["td"]:
            oc = "overtrip"
        elif not i["cb"]:
            oc = "backup"
        else:
            oc = "selective" if arr + i["margin"] <= i["td"] else "no-margin"
        got = (o["arrival"], o["min"], o["outcome"], o["bus"], o["maxPath"])
        ref = (arr, arr + i["margin"], oc, i["td"] + 60, i["td"] - i["margin"] - i["start"] - i["out"] - i["input"])
        row("B-01 timing", json.dumps(i, sort_keys=True), ref, got)
    b, p = d["defaults"]["block"], d["defaults"]["path"]
    row("B-01 defaults", "aux path shortest delay 85 ms; 100 ms selective", (85, True), (b["start"] + b["out"] + p["aux"] + b["input"] + b["margin"], b["start"] + b["out"] + p["aux"] + b["input"] + b["margin"] <= b["td"]))

    s1 = {(c["start"], c["out"], c["path"], c["input"], c["margin"]) for c in d["seeded"]["q1"]["space"]}
    row("Q-01 space", "C5 (30, 5, 0, 10, 20) excluded", False, (30, 5, 0, 10, 20) in s1)
    for q in d["seeded"]["q1"]["items"]:
        st, out, pa, inp, m = ints(q["prompt"]["en"])[:5]
        row("Q-01", "in space", True, (st, out, pa, inp, m) in s1)
        row("Q-01", f"key {st}/{out}/{pa}/{inp}/{m}", st + out + pa + inp + m, q["answer"])
    s2 = {(c["td"], c["graded"]) for c in d["seeded"]["q2"]["space"]}
    for q in d["seeded"]["q2"]["items"]:
        td, g = ints(q["prompt"]["en"])[:2]
        row("Q-02", "in space", True, (td, g) in s2)
        row("Q-02", f"key {td}/{g}", g - td, q["answer"])
    s3 = {(c["td"], c["start"], c["out"], c["input"], c["margin"]) for c in d["seeded"]["q3"]["space"]}
    for q in d["seeded"]["q3"]["items"]:
        td, st, out, inp, m = ints(q["prompt"]["en"])[:5]
        row("Q-03", "in space", True, (td, st, out, inp, m) in s3)
        row("Q-03", f"key {td}/{st}/{out}/{inp}/{m}", td - m - st - out - inp, q["answer"])
        row("Q-03", "at least 2 ms left", True, q["answer"] >= 2)

    fails = [r for r in ROWS if r[4] != "OK"]
    for r in fails[:40]:
        print("FAIL", r[:2], str(r[2])[:200], str(r[3])[:200])
    print(f"ilock: {len(ROWS)} comparisons, {len(fails)} failed")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
