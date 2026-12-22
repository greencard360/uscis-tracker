#!/usr/bin/env python3
"""Keeps data/visa-bulletin.json current. Run by .github/workflows/update-visa-bulletin.yml.

Looks for the bulletin for the month after the one on file at travel.state.gov. travel.state.gov
sits behind Cloudflare and refuses downloads from cloud servers such as GitHub's, so when the page
cannot be fetched the same bulletin is read from a public-domain (CC0) copy of the State
Department's bulletins (see load_mirror). If it is published, parses the employment-based Final Action and Dates for Filing charts, works out
how far each date moved, checks which chart USCIS chose, and rewrites the JSON that the
AI forecast tab reads. Exits quietly (no change) when nothing new is published."""
import csv, io, json, re, sys, urllib.request, urllib.error, datetime
from html.parser import HTMLParser
from pathlib import Path

DATA = Path(__file__).resolve().parent.parent / "data" / "visa-bulletin.json"
MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"]
CATS = {"1st": "EB1", "2nd": "EB2", "3rd": "EB3"}
CTYS = ["ROW", "CN", "IN", "MX", "PH"]
UA = {"User-Agent": "Mozilla/5.0 (compatible; GreenCard360-bulletin-updater)"}
USCIS_URL = "https://www.uscis.gov/green-card/green-card-processes-and-procedures/visa-availability-priority-dates/adjustment-of-status-filing-charts-from-the-visa-bulletin"

def month_index(label):
    m, y = label.split(); return int(y) * 12 + MONTHS.index(m)
def month_label(i): return f"{MONTHS[i % 12]} {i // 12}"
def bulletin_url(label):
    m, y = label.split(); y = int(y)
    fy = y + 1 if MONTHS.index(m) >= 9 else y
    return f"https://travel.state.gov/content/travel/en/legal/visa-law0/visa-bulletin/{fy}/visa-bulletin-for-{m.lower()}-{y}.html"

MIRROR = "https://raw.githubusercontent.com/armanckeser/visa-bulletin-data/main/data/"

def fetch(url):
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40) as r:
            return r.read().decode("utf-8", "replace")
    except (urllib.error.URLError, TimeoutError, OSError):
        return None

def load_mirror():
    """{'YYYY-MM': (final_action, dates_for_filing or None)} for EB-1/2/3, read from a CC0 copy of the
    State Department bulletins that GitHub's servers can reach. Months with missing cells are left out."""
    text = fetch(MIRROR + "visa_bulletin.csv")
    if not text: return {}
    raw = {}
    for r in csv.DictReader(io.StringIO(text)):
        if r["kind"] != "employment" or r["category"] not in ("EB1", "EB2", "EB3") or r["country"] not in CTYS: continue
        ch = {"final_action": "f", "dates_for_filing": "d"}.get(r["chart"])
        if not ch: continue
        v = "C" if r["status"] == "current" else None if r["status"] == "unavailable" else (r["date"] or None)
        raw.setdefault(r["bulletin"], {"f": {}, "d": {}})[ch].setdefault(r["category"], {})[r["country"]] = v
    def full(t):
        ok = all(len(t.get(c, {})) == len(CTYS) for c in ("EB1", "EB2", "EB3"))
        return {c: {y: t[c][y] for y in CTYS} for c in ("EB1", "EB2", "EB3")} if ok else None
    return {k: (full(d["f"]), full(d["d"])) for k, d in raw.items() if full(d["f"])}

def mirror_uscis(key):
    """Which chart USCIS chose for employment-based filing that month, from the same copy."""
    try: v = json.loads(fetch(MIRROR + "uscis_chart.json") or "{}").get(key, {}).get("employment")
    except ValueError: v = None
    return {"final_action": "Final Action Dates", "dates_for_filing": "Dates for Filing"}.get(v)

INCOMING = DATA.parent / "incoming"   # official pages saved from a browser and uploaded to GitHub

def saved_pages():
    return [p.read_text("utf-8", "replace") for p in sorted(INCOMING.glob("*.htm*"))]

def saved_bulletin(label):
    want = f"visa bulletin for {label}".lower()
    for h in saved_pages():
        t = re.search(r"<title[^>]*>(.*?)</title>", h, re.I | re.S)
        if t and want in " ".join(t[1].split()).lower(): return h
    return None

class Tables(HTMLParser):
    def __init__(self):
        super().__init__(); self.tables = []; self.row = None; self.cell = None; self.depth = 0
    def handle_starttag(self, t, a):
        if t == "table": self.tables.append([])
        elif t == "tr" and self.tables: self.row = []
        elif t in ("td", "th") and self.row is not None: self.cell = []
        elif t == "br" and self.cell is not None: self.cell.append(" ")
    def handle_endtag(self, t):
        if t in ("td", "th") and self.cell is not None and self.row is not None:
            self.row.append(re.sub(r"\s+", " ", "".join(self.cell)).strip()); self.cell = None
        elif t == "tr" and self.row is not None and self.tables:
            if self.row: self.tables[-1].append(self.row)
            self.row = None
    def handle_data(self, d):
        if self.cell is not None: self.cell.append(d)

def parse_cell(v):
    v = v.strip().upper()
    if v == "C": return "C"
    if v == "U": return None
    m = re.fullmatch(r"(\d{2})([A-Z]{3})(\d{2})", v)
    if not m: raise ValueError(f"unrecognised cutoff {v!r}")
    day, mon, yy = int(m[1]), m[2], int(m[3])
    mi = [x[:3].upper() for x in MONTHS].index(mon) + 1
    return f"{(1900 if yy >= 50 else 2000) + yy:04d}-{mi:02d}-{day:02d}"

def parse_bulletin(html):
    p = Tables(); p.feed(html); found = []
    for t in p.tables:
        rows = {r[0].strip(): r[1:] for r in t if len(r) >= 6 and r[0].strip() in CATS}
        if len(rows) == 3: found.append(rows)
    if len(found) < 2: raise ValueError("could not find both employment-based charts")
    def chart(rows): return {CATS[k]: dict(zip(CTYS, [parse_cell(x) for x in v[:5]])) for k, v in rows.items()}
    fad, dff = chart(found[0]), chart(found[1])
    text = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", html))
    warn = bool(re.search(r"retrogress\w*[^.]{0,80}(?:upcoming|coming|next)\s+months|(?:upcoming|coming)\s+months[^.]{0,80}retrogress", text, re.I))
    pub = re.search(r"CA/VO:\s*([A-Z][a-z]+ \d{1,2}, \d{4})", text)
    return fad, dff, warn, pub.group(1) if pub else None

def parse_uscis(html, label):
    if not html: return None
    text = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", html))
    m = re.search(re.escape(label) + r".{0,700}?employment[- ]based.{0,300}?(Dates for Filing|Final Action Dates)", text, re.I)
    return {"dates for filing": "Dates for Filing", "final action dates": "Final Action Dates"}[m.group(1).lower()] if m else None

def months_moved(a, b):
    if a == b: return 0
    if a == "C": return -1
    if b == "C": return 1
    if a is None or b is None: return 0
    y1, m1, _ = map(int, a.split("-")); y2, m2, _ = map(int, b.split("-"))
    return (y2 - y1) * 12 + (m2 - m1)

def apply_bulletin(data, label, fad, dff, warn, published, uscis_chart, today):
    cur = data["current"]; moves = {}
    for c in ("EB1", "EB2", "EB3"):
        for y in CTYS:
            k = f"{c}|{y}"; prev = (data.get("moves", {}).get(k) or [0, 0])[1]
            moves[k] = [prev, months_moved(cur["fad"][c][y], fad[c][y])]
    data.setdefault("history", []).append({"month": cur["month"], "fad": cur["fad"], "dff": cur["dff"]})
    data["history"] = data["history"][-12:]; data["moves"] = moves
    chart = uscis_chart or cur["uscisChart"]
    note = (f"USCIS directed employment-based adjustment filers to the {chart} chart for {label}." if uscis_chart else
            f"USCIS's choice of chart for {label} was not confirmed yet. Showing {cur['uscisChart']}, last month's choice.")
    data["current"] = {"month": label, "asOf": today, "published": published, "fad": fad, "dff": dff,
                       "uscisChart": chart, "uscisNote": note, "warn": warn}
    return data

def run(today=None):
    today = today or datetime.date.today().isoformat()
    data = json.loads(DATA.read_text()); changed = False; mirror = None
    cur = data["current"]   # USCIS often names its chart after the bulletin: keep checking
    if "not confirmed" in cur.get("uscisNote", ""):
        m, y = cur["month"].split()
        chart = next(filter(None, (parse_uscis(h, cur["month"]) for h in [fetch(USCIS_URL), *saved_pages()])), None) \
                or mirror_uscis(f"{y}-{MONTHS.index(m) + 1:02d}")
        if chart:
            cur.update(uscisChart=chart, asOf=today, uscisNote=f"USCIS directed employment-based adjustment filers to the {chart} chart for {cur['month']}.")
            changed = True
    for _ in range(3):  # catch up if a month was missed
        label = month_label(month_index(data["current"]["month"]) + 1)
        html = fetch(bulletin_url(label)); source = "travel.state.gov"
        if not html or f"visa bulletin for {label}".lower() not in html.lower():  # blocked or error page
            html = saved_bulletin(label); source = "saved page in data/incoming"
        if html:
            try: fad, dff, warn, pub = parse_bulletin(html)
            except ValueError as e:
                print(f"{label}: page found but not parseable ({e}). Leaving data unchanged."); break
            uscis = parse_uscis(fetch(USCIS_URL), label)
        else:  # blocked or not published: try the public-domain copy of the same bulletins
            if mirror is None: mirror = load_mirror()
            key = f"{label.split()[1]}-{MONTHS.index(label.split()[0]) + 1:02d}"
            got = mirror.get(key)
            if not got or not got[1]: break
            fad, dff = got; warn = data["current"].get("warn", True); pub = None; source = "public-domain mirror"
            uscis = parse_uscis(fetch(USCIS_URL), label) or mirror_uscis(key)
        data = apply_bulletin(data, label, fad, dff, warn, pub, uscis, today)
        print(f"Updated to {label} (from {source})"); changed = True
    if changed: DATA.write_text(json.dumps(data, indent=1) + "\n")
    else: print("No new bulletin yet.")

if __name__ == "__main__": run()
