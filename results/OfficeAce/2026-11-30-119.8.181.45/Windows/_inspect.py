# -*- coding: utf-8 -*-
import io, csv, os, sys
base = os.path.join(os.path.dirname(os.path.abspath(__file__)))
for f in sorted(os.listdir(base)):
    p = os.path.join(base, f)
    if f.endswith('.csv'):
        try:
            rows = list(csv.DictReader(io.open(p, encoding='utf-8-sig')))
            print('===', f, 'rows:', len(rows))
            if rows:
                print('cols:', ','.join(rows[0].keys()))
                for k in ('优先级','Priority','priority','ID'):
                    if k in rows[0]:
                        from collections import Counter
                        print(k, '分布:', dict(Counter(r[k] for r in rows)))
                        break
        except Exception as e:
            print('===', f, 'ERR', e)
    else:
        print('===', f, '(file)', os.path.getsize(p), 'bytes')
