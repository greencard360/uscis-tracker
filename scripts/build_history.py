#!/usr/bin/env python3
"""Builds data/visa-history.json from the State Department's own monthly Visa Bulletins
(travel.state.gov): employment-based EB-1, EB-2, EB-3 for All Areas, China, India, Mexico
and Philippines, Final Action Dates ("f") and, where the bulletin has the chart, Dates for
Filing ("d"). Safe to re-run: it only fetches months it does not have yet, so the same
script does the first backfill and every monthly refresh. Run by the workflow.

Value format: "C" = current, null = unavailable, otherwise an ISO date.
Usage: python scripts/build_history.py [--start "January 2020"] [--seed-only]"""
import json, re, sys, time, datetime
from pathlib import Path
import update_bulletin as u

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "data" / "visa-history.json"
START = "January 2020"          # earliest bulletin kept (six years of history)
RETRY_RECENT = 3                # months back that are retried if they failed before
LABELS = {"1st": "EB1", "2nd": "EB2", "3rd": "EB3"}

def ym(i): return f"{i // 12}-{i % 12 + 1:02d}"
def label_of(key):
    y, m = key.split("-"); return f"{u.MONTHS[int(m) - 1]} {y}"

def cell(v, bad):
    v = re.sub(r"[^0-9A-Za-z]", "", v).upper()
    if v == "C": return "C"
    if v == "U": return None
    m = re.fullmatch(r"(\d{1,2})([A-Z]{3})(\d{2})", v)
    mon = [x[:3].upper() for x in u.MONTHS]
    if not m or m[2] not in mon: bad.append(v); return None
    yy = int(m[3]); year = (1900 if yy >= 50 else 2000) + yy
    return f"{year:04d}-{mon.index(m[2]) + 1:02d}-{int(m[1]):02d}"

def parse_history(html):
    """Return (final_action, dates_for_filing or None); each {'EB1': [5 values], ...}."""
    p = u.Tables(); p.feed(html); charts = []; bad = []
    for t in p.tables:
        rows = {}
        for r in t:
            key = LABELS.get(r[0].strip().lower())
            if key and len(r) >= 6: rows[key] = [cell(x, bad) for x in r[1:6]]
        if len(rows) == 3: charts.append(rows)
    if not charts: raise ValueError("no employment-based chart found")
    if len(bad) > 3: raise ValueError(f"too many unreadable cutoffs: {bad[:4]}")
    return charts[0], (charts[1] if len(charts) > 1 else None)

def from_mirror(entry):
    f, d = entry
    row = lambda t: {c: [t[c][y] for y in u.CTYS] for c in ("EB1", "EB2", "EB3")}
    return {"f": row(f), **({"d": row(d)} if d else {})}

def seed():
    """Start from what the repo already knows (data/visa-bulletin.json)."""
    months = {}
    try: d = json.loads((ROOT / "data" / "visa-bulletin.json").read_text())
    except (OSError, ValueError): return months
    def put(label, fad, dff):
        key = ym(u.month_index(label))
        months[key] = {"f": {c: [fad[c][y] for y in u.CTYS] for c in fad}}
        if dff: months[key]["d"] = {c: [dff[c][y] for y in u.CTYS] for c in dff}
    for h in d.get("history", []) + [d["current"]]: put(h["month"], h["fad"], h["dff"])
    return months

def run(today=None, fetch=u.fetch, pause=0.8, start=START, out=OUT, mirror=None):
    today = today or datetime.date.today()
    data = {"months": {}, "skipped": {}}
    if out.exists():
        try: data = json.loads(out.read_text())
        except ValueError: pass
    months, skipped = data.get("months", {}), data.get("skipped", {})
    mir = set(data.get("mirror", []))
    before = json.dumps([months, skipped, sorted(mir)], sort_keys=True)
    for k, v in seed().items(): months.setdefault(k, v)
    first = u.month_index(start)
    months = {k: v for k, v in months.items() if u.month_index(label_of(k)) >= first}
    skipped = {k: v for k, v in skipped.items() if u.month_index(label_of(k)) >= first}
    first, last = u.month_index(start), u.month_index(f"{u.MONTHS[today.month - 1]} {today.year}") + 1
    added = fails = ok = 0
    for i in range(first, last + 1):
        key = ym(i)
        if key in months or (skipped.get(key, "").startswith("not parseable") and i < last - RETRY_RECENT): continue
        html = None
        for attempt in range(2):
            html = fetch(u.bulletin_url(label_of(key)))
            if html: break
            time.sleep(pause * 2)
        time.sleep(pause)
        if not html:
            fails += 1
            if ok == 0 and fails >= 4:
                print("travel.state.gov refused 4 downloads in a row (it blocks automated requests from cloud servers). Using the public-domain mirror instead."); break
            if i < last: skipped[key] = "page not found"
            continue
        ok += 1
        try: f, d = parse_history(html)
        except ValueError as e: skipped[key] = f"not parseable: {e}"; print(f"{label_of(key)}: {e}"); continue
        months[key] = {"f": f, **({"d": d} if d else {})}; skipped.pop(key, None); mir.discard(key); added += 1
    need = [ym(i) for i in range(first, last + 1) if ym(i) not in months]
    if need:  # months travel.state.gov would not give us: read the CC0 copy of the same bulletins
        m = (mirror or u.load_mirror)()
        for key in need:
            if key in m: months[key] = from_mirror(m[key]); skipped.pop(key, None); mir.add(key); added += 1
        if not m and ok == 0 and fails >= 4: sys.exit("Could not reach travel.state.gov or the public-domain mirror. Nothing written.")
    mir &= set(months)
    for k in [k for k in skipped if k in months]: skipped.pop(k)
    if out.exists() and before == json.dumps([months, skipped, sorted(mir)], sort_keys=True):
        print(f"History: {len(months)} months on file, nothing new."); return data
    data = {"source": "U.S. Department of State, monthly Visa Bulletin (travel.state.gov)", "countries": u.CTYS,
            "updated": today.isoformat(), "months": dict(sorted(months.items())), "skipped": dict(sorted(skipped.items())),
            "mirror": sorted(mir)}
    out.parent.mkdir(exist_ok=True); out.write_text(json.dumps(data, separators=(",", ":")) + "\n")
    print(f"History: {len(months)} months on file, {added} added, {len(skipped)} unavailable.")
    return data

if __name__ == "__main__":
    a = sys.argv[1:]
    if "--seed-only" in a:
        OUT.write_text(json.dumps({"source": "U.S. Department of State, monthly Visa Bulletin (travel.state.gov)", "countries": u.CTYS,
            "updated": datetime.date.today().isoformat(), "months": seed(), "skipped": {}}, separators=(",", ":")) + "\n")
    else: run(start=a[a.index("--start") + 1] if "--start" in a else START)
