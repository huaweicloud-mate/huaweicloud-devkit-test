# -*- coding: utf-8 -*-
import csv, io, collections, sys
base = r"C:\Users\Administrator\devkit-test\OfficeAce\huaweicloud-devkit-test\results\OfficeAce\2026-12-02-119.8.181.45\Windows"
rows = list(csv.reader(io.open(base + r"\用例矩阵-展开级.csv", encoding="utf-8-sig")))
print("exp rows", len(rows)); print(rows[0][:6])
print(collections.Counter(r[3] for r in rows[1:]))
d = list(csv.reader(io.open(base + r"\用例矩阵-设计级.csv", encoding="utf-8-sig")))
print("design rows", len(d))
print(collections.Counter(r[3] for r in d[1:]))
m = list(csv.reader(io.open(base + r"\使命-mission-001.csv", encoding="utf-8-sig")))
print("mission rows", len(m)); print(m[0][:8]); print([r[0] for r in m[1:]])
