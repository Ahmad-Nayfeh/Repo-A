"""Reliability indices and FLISR cross-check: src/engine/reliability.ts (validation/out/engine.json) vs an own restatement.

Run:  python3 validation/check_rel.py [validation/out/engine.json]      (validation/run_all.sh runs everything)

References (written from research/07 §1–§2 and docs/labs/rel.md, not from the TypeScript):
  py    plain Python. Indices straight from the IEEE 1366 definitions (sustained = more than 5 min, momentary = up to
        5 min; SAIDI = Σ N·r / NT, SAIFI = Σ N / NT, CAIDI = SAIDI / SAIFI, MAIFI = Σ N_momentary / NT) and the Ofgem
        rule (counts from 3 min; a restoration shorter than 3 min joins the two interruptions). ENS = Σ P·t with
        P = √3 · 13.8 kV · I · 0.85. FLISR is re-derived on the physical ring as a graph: nodes are RMUs, each with a
        left and a right switch; the energised part is found by a search from each closed feeder breaker; FPIs flag
        where fault current passed (energised nodes between the tripping device and the fault); the faulted cable is
        isolated at its closed ends; upstream returns by reclosing the device, downstream through the NOP after the
        other feeder's head current is checked against the rating, shedding from the fault side. Step times follow the
        rules in docs/labs/rel.md §3 screen 1.
  r07   research/07 printed values (GT-1, GT-2, GT-3, GT-5).
  lab   docs/labs/rel.md printed values (screens 1–3, E1, E2, C11).
"""
import json
import math
import sys

ROWS = []
T = 1e-12
T_PRINT = 5e-4


def row(case, qty, ref_name, ref, got, tol):
    if isinstance(ref, (list, str)) or ref is None:
        ok = ref == got
        ROWS.append((case, qty, ref_name, ref, got, 0.0 if ok else 1.0, 0, "OK" if ok else "FAIL"))
        return
    err = abs(got - ref) / max(abs(ref), 1e-12)
    if ref == 0:
        err = abs(got)
    ROWS.append((case, qty, ref_name, ref, got, err, tol, "OK" if err <= tol else "FAIL"))


# ── indices ───────────────────────────────────────────────────────────────────────────────────────────────────
def ofgem(groups, thr=3.0):
    cml = ci = 0
    for customers, intervals in groups:
        joined = []
        for a, b in intervals:
            if joined and a - joined[-1][1] < thr:
                joined[-1] = (joined[-1][0], b)
            else:
                joined.append((a, b))
        hit = [b - a for a, b in joined if b - a >= thr]
        cml += customers * sum(hit)
        ci += customers if hit else 0
    return cml, ci


def ieee(events, nt):
    sus = [(n, m) for n, m, _ in events if m > 5]
    mom = [(n, m) for n, m, _ in events if 0 < m <= 5]
    cmi = sum(n * m for n, m in sus)
    ci = sum(n for n, _ in sus)
    return {
        "cmi": cmi, "ci": ci, "mci": sum(n for n, _ in mom), "saidi": cmi / nt, "saifi": ci / nt,
        "caidi": cmi / ci if ci else None, "maifi": sum(n for n, _ in mom) / nt,
        "ens": sum(kw * m / 60 for _, m, kw in events), "cmiAll": sum(n * m for n, m, _ in events),
    }


def kw(amps):
    return math.sqrt(3) * 13.8 * amps * 0.85


# ── the physical ring ─────────────────────────────────────────────────────────────────────────────────────────
def flisr(ring, tm, cable, mode, level):
    rm = ring["rmus"]
    n = len(rm)
    nop = ring["nop"]
    mb = ring.get("midBreaker")
    ids = [r["id"] for r in rm]
    amps = {r["id"]: r["peakA"] * level for r in rm}
    # switch state: (node, 'L'|'R') closed unless listed; cable c joins node c-1 (its R) and node c (its L)
    opened = {(nop, "R")}
    breakers = {"CB-A": True, "CB-B": True}

    def energised():
        live, todo = set(), []
        if breakers["CB-A"]:
            todo.append(0)
        if breakers["CB-B"]:
            todo.append(n - 1)
        while todo:
            k = todo.pop()
            if k in live:
                continue
            live.add(k)
            if k + 1 < n and (k, "R") not in opened and (k + 1, "L") not in opened:
                todo.append(k + 1)
            if k - 1 >= 0 and (k, "L") not in opened and (k - 1, "R") not in opened:
                todo.append(k - 1)
        return live

    normal_a = {k for k in energised() if k <= nop}
    on_a = cable <= nop
    feeder = "A" if on_a else "B"
    # nodes of the faulted feeder from its grid station outwards
    seq = list(range(0, nop + 1)) if on_a else list(range(n - 1, nop, -1))
    toward = "L" if on_a else "R"
    away = "R" if on_a else "L"
    # nodes between the grid station and the fault, in order
    before = [k for k in seq if (k < cable if on_a else k >= cable)]
    after = [k for k in seq if k not in before]
    # tripping device: the mid breaker if it lies between the station and the fault, else the feeder breaker
    dev_idx = 0
    if mb is not None and 1 <= mb <= len(seq) - 1 and mb <= len(before):
        dev_idx = mb
    device = f"CB-{feeder}" if dev_idx == 0 else f"{ids[seq[dev_idx - 1]]}.{away}"
    interrupted = seq[dev_idx:]
    flagged = [k for k in before if k in interrupted]
    # isolate: closed switches at the two ends of the cable
    isolate = []
    end_near = before[-1] if before else None
    end_far = after[0] if after else None
    if end_near is not None and end_near in interrupted:
        isolate.append(f"{ids[end_near]}.{away}")
    if end_far is not None:
        isolate.append(f"{ids[end_far]}.{toward}")
    upstream = [k for k in flagged]
    # capacity: other feeder's own load plus what moves; shed from the fault side
    other_nodes = [k for k in range(n) if (k not in normal_a) == on_a]
    other = sum(amps[ids[k]] for k in other_nodes)
    cand = list(after)
    if_all = other + sum(amps[ids[k]] for k in cand)
    left = []
    while cand and other + sum(amps[ids[k]] for k in cand) > ring["ratingA"] + 1e-9:
        left.append(cand.pop(0))
    shed = f"{ids[cand[0]]}.{toward}" if left and cand else None
    other_after = other + (sum(amps[ids[k]] for k in cand) if cand else 0)
    if not after:
        other_after = other

    # timings
    off = {}
    pos = {k: i for i, k in enumerate(seq)}
    if mode == "manual":
        m = tm["manual"]
        t = m["dispatch"] + m["drive"]
        at = dev_idx
        visit = seq[dev_idx: pos[after[0]] + 1] if after else seq[dev_idx:]
        for i, k in enumerate(visit):
            if i:
                t += m["hop"]
                at = pos[k]
            t += m["fpiRead"]
        if after:
            t += m["op"]
        if upstream:
            near = pos[before[-1]]
            t += m["hop"] * abs(at - near)
            at = near
            t += m["op"] + m["remoteCb"]
            for k in upstream:
                off[ids[k]] = t
        if cand:
            if shed:
                t += m["hop"] * abs(at - pos[cand[0]]) + m["op"]
                at = pos[cand[0]]
            t += m["hop"] * abs(at - (len(seq) - 1 if on_a else len(seq))) + m["op"]
            for k in cand:
                off[ids[k]] = t
    else:
        r = tm[mode]
        t = r["review"] if mode == "remote" else r["locate"]
        if after:
            t += r["op"]
        if upstream:
            t += 2 * r["op"]
            for k in upstream:
                off[ids[k]] = t
        if cand:
            t += r["check"] + (r["op"] if shed else 0) + r["op"]
            for k in cand:
                off[ids[k]] = t
    for k in left:
        off[ids[k]] = tm["repair"]
    events = [(rm[k]["customers"], off[ids[k]], kw(amps[ids[k]])) for k in interrupted]
    return {
        "device": device, "interrupted": [ids[k] for k in interrupted], "flagged": [ids[k] for k in flagged],
        "isolate": isolate, "upstream": [ids[k] for k in upstream], "downstream": [ids[k] for k in cand],
        "leftOff": [ids[k] for k in left], "shed": shed, "otherBefore": other, "otherAfter": other_after,
        "otherIfAll": if_all, "off": off, "events": events,
    }


def cmp_ix(case, ref, got, keys=("cmi", "ci", "mci", "saidi", "saifi", "caidi", "maifi", "ens", "cmiAll")):
    for k in keys:
        if ref[k] is None:
            row(case, k, "py", None, got[k], 0)
        else:
            row(case, k, "py", ref[k], got[k], T)


def main(path):
    rel = json.load(open(path))["rel"]
    by = {c["name"]: c for c in rel}
    for c in rel:
        name, kind, inp, out = c["name"], c["kind"], c["in"], c["out"]
        if kind == "cm":
            thr = inp["thr"]
            groups = [(g["customers"], g["intervals"]) for g in inp["groups"]]
            if inp["merge"]:
                cml, ci = ofgem(groups, thr)
            else:
                cml = sum(n * (b - a) for n, iv in groups for a, b in iv if b - a > 5)
                ci = sum(n for n, iv in groups if any(b - a > 5 for a, b in iv))
            row(name, "cml", "py", cml, out["cml"], T)
            row(name, "ci", "py", ci, out["ci"], T)
        elif kind == "ix":
            ev = [(e[0], e[1], e[2] if len(e) > 2 else 0.0) for e in inp["ev"]]
            cmp_ix(name, ieee(ev, inp["nt"]), out)
            ofc, oci = ofgem([(e[0], [(0, e[1])]) for e in ev])
            row(name, "Ofgem CML/cust", "py", ofc / inp["nt"], out["ofgemCml"], T)
            row(name, "Ofgem CI/100", "py", oci * 100 / inp["nt"], out["ofgemCi"], T)
        elif kind == "plan":
            ref = flisr(inp["ring"], inp["tm"], inp["cable"], inp["mode"], inp["level"])
            for k in ("device", "interrupted", "flagged", "isolate", "upstream", "downstream", "leftOff", "shed"):
                row(name, k, "py", ref[k], out[k], 0)
            for k in ("otherBefore", "otherAfter", "otherIfAll"):
                row(name, k + " (A)", "py", ref[k], out[k], T)
            for rid, t in ref["off"].items():
                row(name, f"off {rid} (min)", "py", t, out["off"][rid], T)
            cmp_ix(name, ieee(ref["events"], 600), out["ix"])
        elif kind == "year":
            evs = []
            ring = inp["ring"]
            for e in inp["year"]:
                if e["kind"] == "cable":
                    evs += flisr(ring, inp["tm"], e["cable"], inp["mode"], e["level"])["events"]
                else:
                    r = next(x for x in ring["rmus"] if x["id"] == e["rmu"])
                    evs.append((r["customers"], e["minutes"], kw(r["peakA"] * e["level"])))
            cmp_ix(name, ieee(evs, 600), out)

    # printed values (research/07 and docs/labs/rel.md)
    g = lambda n: by[n]["out"]
    row("GT-1 (r07)", "CML", "r07", 34, g("GT-1 Ofgem merge 2 + (2) + 30 min")["cml"], T)
    row("GT-3 (r07)", "Ofgem CML", "r07", 1200, g("GT-3 300 customers back at 4 min (Ofgem)")["cml"], T)
    row("GT-3 (r07)", "IEEE CMI", "r07", 0, g("GT-3 300 customers back at 4 min (IEEE)")["cml"], T)
    e1 = g("GT-2 / E1 10000 served, 300·40 + 200·75 + 100·360")
    for k, v in (("cmi", 63000), ("saidi", 6.3), ("saifi", 0.06), ("caidi", 105)):
        row("GT-2 / E1 (r07)", k, "r07", v, e1[k], T_PRINT)
    e2 = g("E2 2000 served, 250·12 + 150·50 + 60·180")
    for k, v in (("cmi", 21300), ("saidi", 10.65), ("saifi", 0.23), ("caidi", 46.30)):
        row("E2 (lab)", k, "lab", v, e2[k], T_PRINT)
    c11 = g("C11 4000 served, 500·1 + 300·12 + 100·200")
    row("C11 (lab)", "saifi", "lab", 0.1, c11["saifi"], T_PRINT)
    row("C11 (lab)", "maifi", "lab", 0.125, c11["maifi"], T_PRINT)
    man = g("screen 1: cable A2–A3 at night, manual")
    row("screen 1 (lab)", "C2 CMI manual", "lab", 21240, man["ix"]["cmi"], T)
    row("screen 1 (lab)", "ENS manual (kWh)", "lab", 2535.05, man["ix"]["ens"], T_PRINT)
    row("screen 1 (lab)", "CMI remote", "lab", 3360, g("screen 1: cable A2–A3 at night, remote")["ix"]["cmi"], T)
    row("screen 1 (lab)", "MCI auto", "lab", 320, g("screen 1: cable A2–A3 at night, auto")["ix"]["mci"], T)
    yr = g("screen 2 year: remote")
    row("screen 2 (lab)", "C5 SAIDI remote", "lab", 143.93, yr["saidi"], T_PRINT)
    row("screen 2 (lab)", "SAIFI remote", "lab", 2.7333, yr["saifi"], T_PRINT)
    row("screen 2 (lab)", "SAIFI remote + breaker", "lab", 1.7333, g("screen 2 year: remote + mid breaker")["saifi"], T_PRINT)
    row("screen 2 (lab)", "CAIDI FLISR", "lab", 300, g("screen 2 year: auto")["caidi"], T)
    pk = g("plan cable 1 peak auto")
    row("screen 3 (lab)", "C9 head of B if all moved (A)", "lab", 305, pk["otherIfAll"], T)
    row("screen 3 (lab)", "head of B after (A)", "lab", 245, pk["otherAfter"], T)
    # GT-5: DOE SGIG FLISR table arithmetic (research/07 GT-5), restated here
    row("GT-5 DOE (r07)", "CI reduction %", "r07", 47.3, 100 * (1 - 7926425 / 15037440), 1e-3)
    row("GT-5 DOE (r07)", "CMI reduction %", "r07", 52.9, 100 * (1 - 9767110 / 20735169), 1e-3)

    bad = [r for r in ROWS if r[7] != "OK"]
    w = max(len(r[0]) for r in ROWS)
    q = max(len(r[1]) for r in ROWS)
    print(f"{'case':{w}}  {'quantity':{q}}  ref    {'reference':>15} {'engine':>15} {'rel.err':>9} {'tol':>7}  ok")
    for case, qty, rn, ref, got, err, tol, st in ROWS:
        if isinstance(ref, (int, float)) and not isinstance(ref, bool) and isinstance(got, (int, float)):
            print(f"{case:{w}}  {qty:{q}}  {rn:6} {ref:15.8g} {got:15.8g} {err:9.2e} {tol:7.0e}  {st}")
        else:
            print(f"{case:{w}}  {qty:{q}}  {rn:6} {str(ref):>15} {str(got):>15} {'':>9} {'':>7}  {st}")
    names = {r[0] for r in ROWS}
    print(f"\nreliability: {len(ROWS)} comparisons over {len(names)} named cases, {len(bad)} failed")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else "validation/out/engine.json"))
