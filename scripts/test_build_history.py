"""Offline checks for build_history.py. Run: python scripts/test_build_history.py"""
import json, sys, tempfile, datetime
from pathlib import Path
sys.path.insert(0, __file__.rsplit("/", 1)[0])
import build_history as b, update_bulletin as u

def table(rows):
    h = "<tr><th>Employment-<br>based</th><th>All</th><th>CHINA</th><th>INDIA</th><th>MEXICO</th><th>PHILIPPINES</th></tr>"
    return "<table>" + h + "".join("<tr>" + "".join(f"<td>{c}</td>" for c in r) + "</tr>" for r in rows) + "</table>"
def chart(a, b_, c): return [["1st"] + a, ["2nd"] + b_, ["3rd"] + c, ["Other Workers", "C", "C", "C", "C", "C"]]
old = "<p>Bulletin</p>" + table([["F1", "C", "C", "C", "C", "C"]]) + table(chart(["C","01JAN12","01JAN12","C","C"], ["15MAR14","01JAN10","01JAN10","15MAR14","15MAR14"], ["01FEB14","01JAN08","01JAN03","01FEB14","01FEB14"]))
new = table(chart(["C","01AUG23","01FEB23","C","C"], ["01APR25","01OCT21","01NOV13","01APR25","U"], ["15JUN24","22JAN22","22JAN14","15JUN24","15AUG23"])) + table(chart(["C","01JUL24","01JUL24","C","C"], ["15MAR26","01JAN23","15JAN15","15MAR26","15MAR26"], ["01AUG24","01APR24","15JAN15","01AUG24","01JAN24"]))
f, d = b.parse_history(old)
assert d is None and f["EB1"] == ["C", "2012-01-01", "2012-01-01", "C", "C"] and f["EB3"][2] == "2003-01-01"
f, d = b.parse_history(new)
assert f["EB2"] == ["2025-04-01", "2021-10-01", "2013-11-01", "2025-04-01", None] and d["EB2"][2] == "2015-01-15"
try: b.parse_history("<p>nothing</p>"); raise SystemExit("should fail")
except ValueError: pass
try: b.parse_history(table(chart(["x"]*5, ["x"]*5, ["x"]*5))); raise SystemExit("should fail")
except ValueError: pass

pages = {u.bulletin_url("October 2013"): old, u.bulletin_url("November 2013"): "<p>broken</p>", u.bulletin_url("January 2014"): new}
calls = []
def fake(url): calls.append(url); return pages.get(url)
tmp = Path(tempfile.mkdtemp()) / "h.json"
d = b.run(today=datetime.date(2014, 1, 10), fetch=fake, pause=0, start="October 2013", out=tmp)
assert "2013-10" in d["months"] and "2014-01" in d["months"] and "2013-11" in d["skipped"] and "2013-12" in d["skipped"]
assert d["months"]["2013-10"]["f"]["EB1"][1] == "2012-01-01" and "d" not in d["months"]["2013-10"] and "d" in d["months"]["2014-01"]
n = len(calls); calls.clear()
d2 = b.run(today=datetime.date(2014, 1, 10), fetch=fake, pause=0, start="October 2013", out=tmp)
assert len(calls) < n and not any("october-2013" in c for c in calls), "re-run must not refetch months already on file"
assert d2["months"] == d["months"]
try: b.run(today=datetime.date(2014, 1, 10), fetch=lambda url: None, pause=0, start="October 2013", out=Path(tempfile.mkdtemp()) / "x.json"); raise AssertionError("should abort")
except SystemExit as e: assert "Could not reach" in str(e)
d3 = b.run(today=datetime.date(2014, 1, 10), fetch=fake, pause=0, start="January 2014", out=tmp)
assert "2013-10" not in d3["months"] and "2014-01" in d3["months"] and "2013-11" not in d3["skipped"], "months before the start date must be dropped"
assert b.START == "January 2020"
print("all checks passed")
