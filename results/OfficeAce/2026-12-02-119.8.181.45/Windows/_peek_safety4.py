# -*- coding: utf-8 -*-
import io
base = r"C:\Users\Administrator\devkit-test\OfficeAce\hdk\plugins\huaweicloud-core\src\safety"
s = io.open(base + r"\vocabulary.ts", encoding="utf-8").read()
for i, ln in enumerate(s.split("\n"), 1):
    print(i, ln)
