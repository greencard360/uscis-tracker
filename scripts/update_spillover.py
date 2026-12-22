"""Adds new EB limits (Visa Bulletin) and category usage (Visa Office Table V) to data/spillover.json."""
import datetime as dt, glob, html, json, os, re, subprocess, tempfile, urllib.request

DATA = "data/spillover.json"
SITE = "https://travel.state.gov/content/"

def get(url):
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        return urllib.request.urlopen(req, timeout=60).read()
    except Exception as e:
        print("skip", url, e)

def parse_limit(page):
    text = " ".join(html.unescape(re.sub(r"<[^>]+>", " ", page)).split())
    m = re.search(r"(?:limit for|level for annual) employment-based preference immigrants"
                  r"(?: calculated under INA 201)? is (\d{3},\d{3})", text)
    fy = re.search(r"Visa Bulletin [Ff]or (September|August) (20\d\d)", text)
    return (fy.group(2), int(m.group(1).replace(",", ""))) if m and fy else None

def parse_table(text):
    use = eb5 = None
    total = 0
    for line in text.splitlines():
        if not line.strip().startswith("Grand Totals"):
            continue
        n = [int(x.replace(",", "")) for x in re.findall(r"\d[\d,]*", line)]
        if len(n) == 8 and n[2] + n[3] == n[4] and n[5] + n[6] == n[7]:
            use = [n[0], n[1], n[4], n[7]]
        elif len(n) == 9:
            eb5 = n[8]
        elif len(n) == 2:
            total = n[0]
    if use and eb5 is not None:
        return use + [eb5], total or sum(use) + eb5

def pdf_text(blob):
    with tempfile.NamedTemporaryFile(suffix=".pdf") as f:
        f.write(blob); f.flush()
        return subprocess.run(["pdftotext", "-layout", f.name, "-"], capture_output=True, text=True).stdout

def main():
    d = json.load(open(DATA))
    before = json.dumps(d, sort_keys=True)
    today = dt.date.today()
    pages = [open(p, errors="ignore").read() for p in glob.glob("data/incoming/*.htm*")]
    for y in range(2027, today.year + 2):
        if str(y) not in d["limits"]:
            for month in ("august", "september"):
                b = get(f"{SITE}travel/en/legal/visa-law0/visa-bulletin/{y}/visa-bulletin-for-{month}-{y}.html")
                if b:
                    pages.append(b.decode("utf-8", "ignore"))
    for found in filter(None, map(parse_limit, pages)):
        d["limits"][found[0]] = found[1]
    for y in range(2025, today.year + 1):
        if str(y) in d["usage"]:
            continue
        local = f"data/incoming/TableV_FY{y}.pdf"
        blob = open(local, "rb").read() if os.path.exists(local) else get(
            f"{SITE}dam/visas/Statistics/AnnualReports/FY{y}AnnualReport/Table%20V.pdf")
        found = parse_table(pdf_text(blob)) if blob and blob[:4] == b"%PDF" else None
        if found:
            d["usage"][str(y)], d["totals"][str(y)] = found
    if json.dumps(d, sort_keys=True) != before:
        d["updated"] = today.isoformat()
        json.dump(d, open(DATA, "w"), indent=1)
        print("updated")

if __name__ == "__main__":
    main()
