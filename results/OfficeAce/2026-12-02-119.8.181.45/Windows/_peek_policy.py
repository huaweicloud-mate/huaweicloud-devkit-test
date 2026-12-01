# -*- coding: utf-8 -*-
import io, json
p = r"C:\Users\Administrator\devkit-test\OfficeAce\hdk\plugins\huaweicloud-core\safety\policy.json"
d = json.loads(io.open(p, encoding="utf-8").read())
print("blockedSecretOperations:", d.get("blockedSecretOperations"))
# redact.ts AK regex line for evidence
p2 = r"C:\Users\Administrator\devkit-test\OfficeAce\hdk\plugins\huaweicloud-core\src\safety\redact.ts"
s = io.open(p2, encoding="utf-8").read()
ln = s.split("\n")[50]
print("redact.ts:51 ->", ln)
