"""Build data/inventory.json from the latest USCIS I-485 inventory (CSV archive by My Path to Citizenship)."""
import csv, gzip, io, json, pathlib, urllib.request

URL = "https://mypathtocitizenship.com/open-data/uscis-eb-i485-inventory.csv.gz"
CTY = {"Rest of the World": "ROW", "China": "CN", "India": "IN", "Mexico": "MX", "Philippines": "PH"}

req = urllib.request.Request(URL, headers={"User-Agent": "GreenCard360 data updater"})
raw = gzip.decompress(urllib.request.urlopen(req, timeout=60).read()).decode("utf-8-sig")
rows = list(csv.DictReader(io.StringIO(raw)))
as_of = max(r["snapshot_date"] for r in rows)
groups, years = {}, []
for r in rows:
    if r["snapshot_date"] != as_of or r["country"] not in CTY or r["category"] not in ("EB1", "EB2", "EB3"):
        continue
    g = groups.setdefault(f"{CTY[r['country']]}|{r['category']}", {"prior": [0, 0], "months": {}})
    if r["pd_year"] == "prior":
        cell = g["prior"]
    else:
        years.append(int(r["pd_year"]))
        cell = g["months"].setdefault(f"{r['pd_year']}-{int(r['pd_month']):02d}", [0, 0])
    cell[0] += int(r["count"] or 0)               # both visa-status groups are added
    cell[1] += r["suppressed"].lower() == "true"  # withheld by USCIS, never guessed

if len(groups) < 10 or not years:
    raise SystemExit("Unexpected data layout; keeping the previous file.")
out = pathlib.Path(__file__).resolve().parent.parent / "data" / "inventory.json"
out.write_text(json.dumps({"asOf": as_of, "firstYear": min(years), "groups": groups}, separators=(",", ":")))
print("Inventory as of", as_of)
