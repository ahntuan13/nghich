import re, subprocess, pathlib
D = pathlib.Path('/home/claude/draft'); src = (D/'index.html').read_text()
m = re.search(r'<script type="module">(.*?)</script>', src, re.S); mod = m.group(1)
mod = re.sub(r"from\s+['\"]\./(pxfx\.js|pixelfx/[^'\"]+)['\"]", lambda k: f"from '{D.as_posix()}/{k.group(1)}'", mod)
pathlib.Path('main.mjs').write_text(mod)
subprocess.run(['/opt/npm-tools/node_modules/.bin/esbuild', 'main.mjs', '--bundle', '--format=iife', '--outfile=main.js', '--log-level=warning'], check=True)
out = src.replace(m.group(0), lambda_ := '<script>' + pathlib.Path('main.js').read_text().replace('</script', '<\\/script') + '</script>')
out = re.sub(r'<script src="([^"]+)"></script>', lambda k: '<script>' + (D/k.group(1)).read_text().replace('</script', '<\\/script') + '</script>', out)
out = out.replace('<script>' + (D/'audio.js').read_text().replace('</script', '<\\/script') + '</script>', '<script>' + (D/'music.js').read_text() + '</script>\n<script>' + (D/'audio.js').read_text().replace('</script', '<\\/script') + '</script>', 1)

import base64, re as _re
_fc = (D/'fonts.css').read_text()
_fc = _re.sub(r"url\(fonts/([^)]+)\)", lambda m: "url(data:font/woff2;base64," + base64.b64encode((D/'fonts'/m.group(1)).read_bytes()).decode() + ")", _fc)
out = out.replace('<link rel="stylesheet" href="fonts.css">', '<style>' + _fc + '</style>', 1)

for _n in ('cover1.jpg', 'cover2.jpg', 'worldmap.jpg', 'swirl.jpg'):
    out = out.replace('img/' + _n, 'data:image/jpeg;base64,' + base64.b64encode((D/'img'/_n).read_bytes()).decode())

# the player's copy: no key cheat-sheet line and no tuning tools, those are for Ahn's own build
out = out.replace('<p class="sub">Đi:', '<p class="sub" hidden>Đi:', 1).replace('<details class="dev">', '<details class="dev" hidden>', 1)

for _n in ('petal', 'leaf', 'splash'):
    out = out.replace('"img/na/" + k + ".png"', 'NA_IMG[k]', 1)
_na_img = {n: 'data:image/png;base64,' + base64.b64encode((D/'img'/'na'/(n + '.png')).read_bytes()).decode() for n in ('petal', 'leaf', 'splash')}
_na_aud = {'na_' + n: 'data:audio/ogg;base64,' + base64.b64encode((D/'audio'/(n + '.ogg')).read_bytes()).decode() for n in ('theme_dream', 'theme_lost_village', 'theme_swamp')}
import json as _json
out = out.replace('<script>', '<script>window.NA_IMG=' + _json.dumps(_na_img) + ';window.NA_AUDIO=' + _json.dumps(_na_aud) + ';</script>\n<script>', 1)

_fx = {f.stem: 'data:image/png;base64,' + base64.b64encode(f.read_bytes()).decode() for f in sorted((D/'img'/'fx').glob('*.png'))}
out = out.replace('<script>', '<script>window.FX_IMG=' + _json.dumps(_fx) + ';</script>\n<script>', 1)
_xp = {f.stem: 'data:image/png;base64,' + base64.b64encode(f.read_bytes()).decode() for f in sorted((D/'img'/'xp').glob('*.png'))}
out = out.replace('<script>', '<script>window.XP_IMG=' + _json.dumps(_xp) + ';</script>\n<script>', 1)
_it = {f.stem: 'data:image/png;base64,' + base64.b64encode(f.read_bytes()).decode() for f in sorted((D/'img'/'items').glob('*.png'))}
out = out.replace('<script>', '<script>window.IT_IMG=' + _json.dumps(_it) + ';</script>\n<script>', 1)
import datetime as _dt
_build = _dt.datetime.now(_dt.timezone(_dt.timedelta(hours=7))).strftime('%d/%m/%Y %H:%M')
pathlib.Path('version.txt').write_text(_build)  # the online copy compares itself with this
out = out.replace('<script>', '<script>window.BUILD=' + _json.dumps(_build) + ';</script>\n<script>', 1)
out += '\n<!--\n' + (D/'license.txt').read_text().replace('--', '- -') + '\n-->\n'
pathlib.Path('NghichMenh-test.html').write_text(out); print(len(out))
