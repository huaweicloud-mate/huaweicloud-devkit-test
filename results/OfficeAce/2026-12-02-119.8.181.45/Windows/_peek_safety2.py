# -*- coding: utf-8 -*-
import io, re
base = r"C:\Users\Administrator\devkit-test\OfficeAce\hdk\plugins\huaweicloud-core\src\safety"
import os
for fn in ["redact.ts", "vocabulary.ts", "classify-text.ts", "default-policy.ts", "policy.ts"]:
    p = base + "\\" + fn
    if not os.path.exists(p):
        print(fn, "MISSING"); continue
    s = io.open(p, encoding="utf-8").read()
    print("=====", fn, "lines", s.count(chr(10)) + 1)
    for kw in ["AK", "akLeak", "DecryptData", "blockedSecretOperations", "caseSensitive", "i flag", "/i"]:
        for m in re.finditer(re.escape(kw), s):
            ln = s[:m.start()].count("\n") + 1
            print("  ", kw, "line", ln)
