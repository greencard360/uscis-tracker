"""Turn USCIS I-485 quarterly reports (CSV or XLSX) in data/i485/ into data/i485.json."""
import csv, datetime, json, pathlib, re

root = pathlib.Path(__file__).resolve().parent.parent / "data"

def rows(f):
    if f.suffix.lower() == ".csv":
        return list(csv.reader(f.read_text(encoding="utf-8-sig", errors="replace").splitlines()))
    import openpyxl
    return [list(r) for r in openpyxl.load_workbook(f, data_only=True, read_only=True).active.iter_rows(values_only=True)]

def num(v):
    t = str("" if v is None else v).replace(",", "").strip()
    if t == "-": return 0
    return int(float(t)) if re.fullmatch(r"\d+(\.0)?", t) else None  # "D" = withheld

quarters, names = {}, {}
for f in sorted((root / "i485").glob("*")):
    if f.suffix.lower() not in (".csv", ".xlsx"): continue
    data, label = {}, None
    for row in rows(f):
        cells = [str("" if c is None else c).strip() for c in row]
        m = re.match(r"(January|April|July|October) 1, (\d{4})", cells[0] if cells else "")
        if m:
            month = datetime.datetime.strptime(m[1], "%B").month
            label = f"FY{int(m[2]) + (month == 10)} Q{(month - 10) % 12 // 3 + 1}"
        start = code = None
        if cells and cells[0] == "Total":
            start, code, name = next((i for i in range(1, len(cells)) if cells[i]), None), "TOT", "All offices"
        else:
            for i in range(1, min(4, len(cells))):
                if re.fullmatch(r"[A-Z]{3}", cells[i]):
                    start, code, name = i + 1, cells[i], cells[i - 1]; break
        if start is None or len(cells) < start + 20: continue
        v = [num(c) for c in cells[start:start + 20]]
        if any(x is not None for x in v):
            data[code] = v; names[code] = name
    t = data.get("TOT")
    # check: total approved must equal the sum of the four categories
    if not label or not t or any(t[i] is None for i in (1, 5, 9, 13, 17)) or t[1] + t[5] + t[9] + t[13] != t[17]:
        print(f.name, "NOT RECOGNIZED"); continue
    quarters[label] = data
    print(f.name, "read", label, len(data) - 1, "offices")

if not quarters:
    raise SystemExit("No usable files; existing data left unchanged.")
(root / "i485.json").write_text(json.dumps({"quarters": quarters, "names": names}, sort_keys=True, separators=(",", ":")))
