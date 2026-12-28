# runs the repo's tools/build.py with its two hardcoded paths pointed here, and LF line endings on Windows
import sys, pathlib, runpy
src_dir, esbuild, script, work = sys.argv[1:5]
_w = pathlib.Path.write_text
pathlib.Path.write_text = lambda self, data, *a, **k: _w(self, data, encoding='utf-8', newline='\n')
code = pathlib.Path(script).read_text(encoding='utf-8')
code = code.replace('/home/claude/draft', pathlib.Path(src_dir).as_posix()).replace('/opt/npm-tools/node_modules/.bin/esbuild', pathlib.Path(esbuild).as_posix())
import os; os.chdir(work)
exec(compile(code, script, 'exec'), {'__name__': '__main__'})
