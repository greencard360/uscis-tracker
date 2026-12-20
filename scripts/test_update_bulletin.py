"""Offline check of the parser and the month-to-month movement logic. Run: python scripts/test_update_bulletin.py"""
import json, copy, sys
sys.path.insert(0, __file__.rsplit("/", 1)[0])
import update_bulletin as u

def table(rows):
    h = "<tr><th>Employment-<br>based</th><th>All</th><th>CHINA</th><th>INDIA</th><th>MEXICO</th><th>PHILIPPINES</th></tr>"
    return "<table>" + h + "".join("<tr>" + "".join(f"<td>{c}</td>" for c in r) + "</tr>" for r in rows) + "</table>"
fa = [["1st","C","01AUG23","01FEB23","C","C"],["2nd","01APR25","01OCT21","01NOV13","01APR25","01APR25"],["3rd","15JUN24","22JAN22","22JAN14","15JUN24","15AUG23"],["Other Workers","01JUN22","01OCT19","22JAN14","01JUN22","01JAN22"]]
df = [["1st","C","01JUL24","01JUL24","C","C"],["2nd","15MAR26","01JAN23","15JAN15","15MAR26","15MAR26"],["3rd","01AUG24","01APR24","15JAN15","01AUG24","01JAN24"],["Other Workers","01JUL22","01OCT20","15JAN15","01JUL22","01JUN22"]]
fam = [["F1","22JAN21","22JAN21","22JAN21","22SEP08","01NOV13"]]
page = "<p>Note that, based on immigrant visa demand, retrogression may be necessary in the upcoming months to keep issuances within annual limits.</p>" + table(fam) + table(fa) + table(df) + "<p>CA/VO: November 13, 2026</p>"
fad, dff, warn, pub = u.parse_bulletin(page)
cur = json.load(open(u.DATA))["current"]
assert fad == cur["fad"], "FAD mismatch with seeded December data"
assert dff == cur["dff"], "DFF mismatch with seeded December data"
assert warn and pub == "November 13, 2026"
assert u.bulletin_url("January 2027").endswith("/2027/visa-bulletin-for-january-2027.html")
assert u.bulletin_url("September 2026").endswith("/2026/visa-bulletin-for-september-2026.html")
# a made-up January bulletin: EB-2 ROW +2 months, EB-3 India back 3 months
d = json.load(open(u.DATA)); fad2 = copy.deepcopy(fad); fad2["EB2"]["ROW"] = "2025-06-01"; fad2["EB3"]["IN"] = "2013-10-22"
d = u.apply_bulletin(d, "January 2027", fad2, dff, False, None, None, "2027-01-15")
assert d["moves"]["EB2|ROW"] == [0, 2] and d["moves"]["EB3|IN"] == [0, -3] and d["moves"]["EB1|IN"] == [0, 0]
assert d["current"]["month"] == "January 2027" and d["history"][-1]["month"] == "December 2026"
assert "not confirmed" in d["current"]["uscisNote"] and d["current"]["uscisChart"] == "Dates for Filing"
print("all checks passed")
