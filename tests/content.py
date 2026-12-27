"""Перевірка порядку, відступів і походження кожного рядка."""
import itertools
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT/'tools'))
import build

def read():
    return json.loads((ROOT/'tasks.js').read_text(encoding='utf8').split('window.ND18 = ',1)[1].strip().rstrip(';'))


def orders(task):
    initial = [task['lines']]
    for start,end in task['groups']:
        initial = [row[:start-1]+list(perm)+row[end:] for row in initial
                   for perm in itertools.permutations(row[start-1:end])]
    return initial


def as_program(task,lines):
    result = ''.join('    '*l['indent'] + l['text'] + '\n' for l in lines)
    if task['returns']:
        result = 'def fragment():\n' + ''.join('    '+line for line in result.splitlines(keepends=True))
    return result


def main():
    data=read()
    assert [t['number'] for t in data['tasks']] == list(range(1,43))
    source = len(sys.argv) > 1
    if source:
        build.REPO=Path(sys.argv[1]).resolve()
        build.build()
        assert data['tasks']==json.loads(json.dumps(build.TASKS,ensure_ascii=False))
        for key, (sha,path) in data['files'].items():
            assert (sha,path)==build.read_file(key)[:2]
    n=0
    seen=set()
    for t in data['tasks']:
        for l in t['lines']+t['extras']:
            if source:
                raw = build.read_file(l['file'])[2][l['line']-1]
                assert raw.strip().split('#',1)[0].rstrip() == l['text']
        for variant in orders(t):
            s = as_program(t,variant)
            assert s not in seen, t['title']
            seen.add(s)
            try:
                compile(s, 'task-%s.py'%t['number'], 'exec')
            except SyntaxError:
                print(t['number'], t['title'],s)
                raise
            n+=1
        assert all(t[k] for k in ['prompt','hint','example','context'])
    print(f'42 завдання, {n} правильних варіантів компілюються. Звірка з Git: {source}.')

if __name__=='__main__':
    main()
