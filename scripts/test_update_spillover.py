"""Offline check of the spillover parsers. Run: python scripts/test_update_spillover.py"""
import sys
sys.path.insert(0, __file__.rsplit("/", 1)[0])
import update_spillover as u

t = """Grand Totals 23,294 62,495 13,530 76,025 26,299 24,017 66,326 215,959
Grand Totals 47,462 46,314 38,566 8,724 47,290 11,091 581 11,672
Grand Totals 93 375 13,986 16 31 332 91 0 14,924
Grand Totals 167,394 383,353"""
assert u.parse_table(t) == ([47462, 46314, 47290, 11672, 14924], 167394)
assert u.parse_limit("Visa Bulletin For September 2019 The fiscal year 2019 limit for employment-based "
                     "preference immigrants calculated under INA 201 is 141,918.") == ("2019", 141918)
print("all checks passed")
