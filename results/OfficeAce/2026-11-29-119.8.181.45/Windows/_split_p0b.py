import sys
sys.stdout.reconfigure(encoding='utf-8')
t = open('_p0_steps.txt', encoding='utf-8').read()
i = t.find('==================== D9-13')
open('_p0_part4.txt', 'w', encoding='utf-8').write(t[i:])
print('ok')
