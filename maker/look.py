#!/usr/bin/env python3
"""look.py YYYY-MM-DD -> the look of each slot that day (test of 1 Jan 2027: one 3d, one new 2d, two old, moving through the slots so every look gets every hour equally)"""
import sys, datetime as d
SLOTS = ['10:00', '14:00', '16:00', '18:00']
def looks(day):
    n = (day - d.date(2027, 1, 10)).days; L = ['old'] * 4; L[(n + 1) % 4] = '3d'; L[(n + 3) % 4] = '2d'; return dict(zip(SLOTS, L))
if __name__ == '__main__':
    for a in sys.argv[1:]: print(a, looks(d.date.fromisoformat(a)))
