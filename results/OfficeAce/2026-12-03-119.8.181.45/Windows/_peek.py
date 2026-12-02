import io, sys
sys.stdout.reconfigure(encoding='utf-8')
t = io.open('_case_plan.txt', encoding='utf-8').read()
start = int(sys.argv[1]) if len(sys.argv) > 1 else 0
end = int(sys.argv[2]) if len(sys.argv) > 2 else 8000
sys.stdout.write(t[start:end])
