# -*- coding: utf-8 -*-
import csv, io, sys
base = r"C:\Users\Administrator\devkit-test\OfficeAce\huaweicloud-devkit-test\results\OfficeAce\2026-12-02-119.8.181.45\Windows"
d = list(csv.reader(io.open(base + r"\用例矩阵-设计级.csv", encoding="utf-8-sig")))
hdr = d[0]
idx = {h: i for i, h in enumerate(hdr)}
sel = sys.argv[1] if len(sys.argv) > 1 else "P0"
for r in d[1:]:
    if len(r) > 25 and r[idx["优先级"]] == sel:
        print(r[idx["ID"]], "|", r[idx["维度"]], "|", r[idx["标题"]][:70], "|", r[idx["终端覆盖类型"]], "|", r[idx["OS"]])
