"""Turn USCIS quarterly spreadsheets in data/quarterly/ into data/quarterly.json."""
import json, pathlib, re
import openpyxl

root = pathlib.Path(__file__).resolve().parent.parent / "data"
CTY = {"china": "CN", "india": "IN", "mexico": "MX", "philippines": "PH", "rest of the world": "ROW", "rest of world": "ROW"}
text = lambda v: " ".join(str(v or "").split()).lower()
num = lambda v: int(float(str(v).replace(",", ""))) if re.fullmatch(r"[\d,]+(\.0)?", str(v).strip()) else None
work, waiting = {}, {}

for f in sorted((root / "quarterly").glob("*.xlsx")):
    m = re.search(r"fy(\d{4})_?q([1-4])", f.name.lower())
    if not m:
        print("Skipped (no fiscal year and quarter in name):", f.name); continue
    label, found, cols = f"FY{m[1]} Q{m[2]}", False, None
    for ws in openpyxl.load_workbook(f, data_only=True, read_only=True):
        for row in ws.iter_rows(values_only=True):
            cells = [text(c) for c in row]
            if not cells: continue
            # All-forms report: employment-based I-485 row
            if "i-485" in cells[:2] and any("(employment)" in c for c in cells[:3]):
                n = [v for v in (num(c) for c in row[2:]) if v is not None][:5]
                if len(n) == 5 and n[1] + n[2] == n[3]:  # approved + denied = completions
                    work[label] = dict(received=n[0], approved=n[1], denied=n[2], pending=n[4]); found = True
            # Approved petitions awaiting a visa: header, then one row per country
            head = {k: next((i for i, c in enumerate(cells) if c.startswith(p)), None) for k, p in (("EB1", "1st"), ("EB2", "2nd"), ("EB3", "3rd"))}
            if None not in head.values(): cols = head
            elif cols and cells[0] in CTY:
                vals = {k: num(row[i]) for k, i in cols.items()}
                if None not in vals.values():
                    waiting.setdefault(label, {}).setdefault(CTY[cells[0]], vals); found = True
    print(f.name, "read" if found else "NOT RECOGNIZED")

if not work and not waiting:
    raise SystemExit("No usable data found; existing file left unchanged.")
(root / "quarterly.json").write_text(json.dumps({"work": work, "waiting": waiting}, sort_keys=True))
