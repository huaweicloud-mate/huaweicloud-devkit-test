# -*- coding: utf-8 -*-
import csv, io
base = r"C:\Users\Administrator\devkit-test\OfficeAce\huaweicloud-devkit-test\results\OfficeAce\2026-12-02-119.8.181.45\Windows"
d = list(csv.reader(io.open(base + r"\用例矩阵-展开级.csv", encoding="utf-8-sig")))
hdr = d[0]
idx = {h: i for i, h in enumerate(hdr)}
import collections
cnt = collections.Counter()
for r in d[1:]:
    src = r[idx["源用例"]]
    pr = r[idx["优先级"]]
    cnt[(src, pr)] += 1
    if pr == "P0":
        print(r[idx["ID"]], "|", src, "|", r[idx["枚举对象"]][:50], "|", r[idx["执行要点"]][:80])
print(cnt)
