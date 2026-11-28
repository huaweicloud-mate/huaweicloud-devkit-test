import sys
sys.stdout.reconfigure(encoding='utf-8')
t = open('_p0_steps.txt', encoding='utf-8').read()
i = t.find('==================== D4-5')
j = t.find('==================== D4-21')
print('i=', i, 'j=', j)
open('_p0_part2.txt', 'w', encoding='utf-8').write(t[i:j])
open('_p0_part3.txt', 'w', encoding='utf-8').write(t[j:])
print('ok')
