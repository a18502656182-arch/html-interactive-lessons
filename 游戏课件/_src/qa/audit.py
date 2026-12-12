"""Offline release consistency check. Run after screenshots and build.py."""
from base64 import b64encode
from pathlib import Path
import re
from struct import unpack
from itertools import product

root = Path(__file__).resolve().parents[2]
design = root / '_design'
spec = (design / 'design-system.html').read_text('utf8')
files = (root / '钢琴识谱/识谱小勇士.html', root / '自然拼读/拼读打地鼠.html')
for doc in [spec, *(p.read_text('utf8') for p in files)]:
    assert 'SIL Open Font License' in doc
    assert doc.count('data:font/woff2;base64,') == 4
    assert not re.search('https?://|@import|fetch\\(|XMLHttpRequest|[\\U0001F000-\\U0001FAFF]',
                         re.sub('<!--.*?-->', '', doc, flags=re.S))
    assert not re.search(r'(?:<!--|/\*)__\w+__', doc)
folder = design / 'screenshots'
sizes = [(1024, 768), (1366, 768), (1600, 900), (1920, 1080)]
phases = ['home', 'play', 'hit', 'miss', 'pk', 'cooldown', 'result']
assert len(list(folder.rglob('*.png'))) == 56
for game, (width, height), phase in product(['piano', 'phonics'], sizes, phases):
    raw = (folder / game / f'{width}x{height}-{phase}.png').read_bytes()
    assert raw.startswith(b'\x89PNG')
    assert unpack('>II', raw[16:24]) == (width, height)
    if width == 1600 and phase not in ('miss', 'cooldown'):
        assert b64encode(raw).decode() in spec
for link in re.findall(r'\]\(([^)]+)\)', (design / '交付说明.md').read_text('utf8')):
    assert (design / link.replace('%20', ' ')).exists(), link
print('OK: standalone pages, font embeds, 56 PNGs, 10 embedded plates and local links')
