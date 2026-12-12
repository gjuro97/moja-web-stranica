# Boje grafova upisane izravno u SVG (rezervno, ako stari style.css ostane u pregledniku).
# CSS pravila u style.css imaju prednost (tamna tema), a ovo osigurava da grafovi nikad nisu crni.
import re
SVJ = {
 'b-os': 'fill="#aeb9c6"', 'b-hr': 'fill="#0B57D0" stroke="#B3261E" stroke-width="2.5"',
 'b-eu': 'fill="#6b8aa8" stroke="#16324F" stroke-width="1"',
 'l-os': 'stroke="#a7b3c0"', 'l-eu': 'stroke="#5d7790"', 'l-hr': 'stroke="#0B57D0"', 'l-hr-rub': 'stroke="#B3261E"',
 'c-hr': 'fill="#0B57D0" stroke="#B3261E" stroke-width="2"', 'c-os': 'fill="#a7b3c0"',
 'c-en': 'fill="#2878B5"', 'c-mr': 'fill="#E8743B"', 'c-ot': 'fill="#009E73"', 'c-pdv': 'fill="#F2B100"',
 'g-mreza': 'stroke="#dfe5ec"', 'g-sivo': 'fill="#5b6b7b"', 'g-os': 'stroke="#8a97a6"',
 'g-marker': 'fill="#ffffff" stroke="#16324F" stroke-width="1.3"', 'g-marker-t': 'fill="#16324F"',
}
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
