# -*- coding: utf-8 -*-
import io, re
p = r"C:\Users\Administrator\devkit-test\OfficeAce\hdk\plugins\huaweicloud-core\src\safety-policy.ts"
s = io.open(p, encoding="utf-8").read()
print("len", len(s))
for kw in ["redactString", "redactSecrets", "(AK", "akLeak"]:
    for m in re.finditer(re.escape(kw), s):
        ln = s[:m.start()].count("\n") + 1
        print(kw, "line", ln)
