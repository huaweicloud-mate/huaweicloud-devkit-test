# -*- coding: utf-8 -*-
import io
base = r"C:\Users\Administrator\devkit-test\OfficeAce\hdk\plugins\huaweicloud-core\src\safety"
s = io.open(base + r"\redact.ts", encoding="utf-8").read()
lines = s.split("\n")
for i in range(40, 70):
    print(i + 1, lines[i])
print("===== vocabulary.ts")
s = io.open(base + r"\vocabulary.ts", encoding="utf-8").read()
lines = s.split("\n")
for i in range(0, 39):
    print(i + 1, lines[i])
