# Boje grafova upisane izravno u SVG (rezervno, ako stari style.css ostane u pregledniku).
# CSS pravila u style.css imaju prednost (tamna tema), a ovo osigurava da grafovi nikad nisu crni.
import re
SVJ = {
 'b-hr': 'fill="#0B57D0"', 'l-hr': 'stroke="#0B57D0"', 'c-hr': 'fill="#0B57D0"',
 'c-en': 'fill="#2878B5"', 'c-mr': 'fill="#E8743B"', 'c-ot': 'fill="#009E73"', 'c-pdv': 'fill="#F2B100"',
 'g-mreza': 'stroke="#dfe5ec"', 'g-sivo': 'fill="#5b6b7b"', 'g-os': 'stroke="#8a97a6"',
 'g-marker': 'fill="#ffffff" stroke="#16324F" stroke-width="1.3"', 'g-marker-t': 'fill="#16324F"',
}
# boje država: (svijetla tema, tamna tema). Hrvatska je puna boja, ostale se crtaju izblijeđeno (prozirnost).
ZEMLJE = {'HR': ('#0B57D0', '#5a9cf0'), 'SI': ('#E8743B', '#F29A70'), 'AT': ('#8E44AD', '#B586D1'), 'DE': ('#A0522D', '#CE8A64'),
          'HU': ('#D4A017', '#E8C14F'), 'IT': ('#D6457A', '#E67BA3'), 'EU': ('#009E73', '#3DC9A1')}
BLIJEDO = '.42'   # 30 % svjetlije od prijašnjih .6 (.6 x .7)
for _c, (_s, _t) in ZEMLJE.items():
    if _c == 'HR': continue
    SVJ['l-' + _c] = f'stroke="{_s}" stroke-opacity="{BLIJEDO}"'
    SVJ['c-' + _c] = f'fill="{_s}" fill-opacity="{BLIJEDO}"'
    SVJ['b-' + _c] = f'fill="{_s}" fill-opacity="{BLIJEDO}"'

def css_zemlje():
    o = ':root { ' + ' '.join(f'--zc-{("hr" if c == "HR" else c)}:{s};' for c, (s, t) in ZEMLJE.items()) + ' }\nhtml[data-tema="tamna"] { ' + ' '.join(f'--zc-{("hr" if c == "HR" else c)}:{t};' for c, (s, t) in ZEMLJE.items()) + ' }\n'
    for c, (s, t) in ZEMLJE.items():
        k = 'hr' if c == 'HR' else c; bl = '' if c == 'HR' else f'opacity:{BLIJEDO};'
        for pre, cvrsto, tam in (('', s, t), ('html[data-tema="tamna"] ', t, t)):
            o += f'{pre}.graf .l-{k} {{ stroke:{cvrsto}; {"stroke-opacity:" + BLIJEDO + ";" if c != "HR" else ""} }} {pre}.graf .c-{k} {{ fill:{cvrsto}; {"fill-opacity:" + BLIJEDO + ";" if c != "HR" else ""} }} {pre}.graf .b-{k} {{ fill:{cvrsto}; {"fill-opacity:" + BLIJEDO + ";" if c != "HR" else ""} }} {pre}.legenda .d-{k} {{ background:{cvrsto}; {bl} }}\n'
    return o

def inline(svg):
    def tag(m):
        t = m.group(0)
        mc = re.search(r'class="([^"]+)"', t)
        if not mc: return t
        dod = []
        for k in mc.group(1).split():
            for a in SVJ.get(k, '').split('" '):
                a = a if a.endswith('"') or not a else a + '"'
                if not a: continue
                ime = a.split('=')[0]
                if re.search(r'[\s"]' + re.escape(ime) + r'=', t) or any(ime in d.split('=')[0] for d in dod): continue
                dod.append(a)
        if not dod: return t
        return t[:mc.start()] + ' '.join(dod) + ' ' + t[mc.start():]
    return re.sub(r'<(?:rect|line|polyline|circle|text|path)\b[^>]*>', tag, svg)
