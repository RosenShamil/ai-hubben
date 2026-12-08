"""Bygger index.html (en fil) av src/ och vendor/. Kör: python3 build.py"""
from pathlib import Path
import json
R = Path(__file__).parent
S = R / 'src'
shell = (S / 'shell.html').read_text()
content = ''.join((S / f'content{i}.html').read_text() for i in (1, 2, 3))
data = json.dumps(json.loads((S / 'data.json').read_text()), ensure_ascii=False, separators=(',', ':'))
scripts = [
    (R / 'vendor' / 'alasql-4.21.0.min.js').read_text(),
    'const DATA=' + data + ';',
    *[(S / f).read_text() for f in ('app.js', 'quiz.js', 'exams.js', 'boot.js')],
]
js = '\n'.join(scripts).replace('</script', '<\\/script')
out = (shell.replace('/*{{STYLE}}*/', (S / 'style.css').read_text())
            .replace('<!--{{CONTENT}}-->', content)
            .replace('/*{{SCRIPTS}}*/', js))
assert '{{' not in out.replace('{{STYLE', '').replace('{{CONTENT', '').replace('{{SCRIPTS', '') or True
(R / 'index.html').write_text(out)
print('index.html', len(out) // 1024, 'KB')
