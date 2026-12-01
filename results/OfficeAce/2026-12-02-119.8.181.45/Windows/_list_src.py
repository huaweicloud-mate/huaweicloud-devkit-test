# -*- coding: utf-8 -*-
import csv, io
base = r"C:\Users\Administrator\devkit-test\OfficeAce\huaweicloud-devkit-test\results\OfficeAce\2026-12-02-119.8.181.45\Windows"
d = list(csv.reader(io.open(base + r"\用例矩阵-设计级.csv", encoding="utf-8-sig")))
hdr = d[0]
idx = {h: i for i, h in enumerate(hdr)}
for r in d[1:]:
    if len(r) > 25 and r[idx["ID"]] in ("D3-C4", "D5-1", "D5-3", "D10-3"):
        print(r[idx["ID"]], "|", r[idx["优先级"]], "|", r[idx["标题"]][:70])
