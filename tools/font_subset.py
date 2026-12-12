"""Paperlogy 폰트를 이 게임에서 쓰는 글자만 남겨 WOFF2 로 만든다.

사용: python3 tools/font_subset.py <Paperlogy TTF 폴더>
index.html 의 글자를 다시 읽으므로, 화면 문구를 바꾼 뒤에는 이 스크립트를 다시 실행할 것.
필요: pip install fonttools brotli
"""
import sys, pathlib
from fontTools import subset

root = pathlib.Path(__file__).resolve().parent.parent
src = pathlib.Path(sys.argv[1])
text = (root / 'index.html').read_text(encoding='utf-8')
chars = set(text) | set(map(chr, range(0x20, 0x7F))) | set('·–—…“”‘’×')
chars = ''.join(sorted(c for c in chars if c.isprintable()))
weights = {'4Regular': 400, '5Medium': 500, '6SemiBold': 600, '7Bold': 700}
for name in weights:
    out = root / 'fonts' / f'Paperlogy-{name}.woff2'
    opts = subset.Options()
    opts.flavor = 'woff2'
    opts.layout_features = ['*']
    opts.name_IDs = ['*']
    opts.notdef_outline = True
    f = subset.load_font(str(src / f'Paperlogy-{name}.ttf'), opts)
    s = subset.Subsetter(opts)
    s.populate(text=chars)
    s.subset(f)
    subset.save_font(f, str(out), opts)
    print(out.name, out.stat().st_size, 'bytes')
print(len(chars), 'chars')
