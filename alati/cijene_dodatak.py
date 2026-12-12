# Dodatak stranici "Cijene struje": odluke i mjere Vlade, sastavnice cijene, mrežarina, Vladini primjeri.
import csv, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import boje
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def fz(x, d=2): return f"{x:.{d}f}".replace('.', ',')
def ref(*n): return ''.join(f'<a class="iz" href="/izvori/#iz{i}">[{i}]</a>' for i in n)

ODLUKE = [
 (1, '1. 4. 2022.', 'Paket mjera Vlade', 'Bez mjera procjena +23 %'),
 (2, '1. 10. 2022.', 'Uredba, NN 104/2022', 'Određena cijena energije'),
 (3, '1. 4. 2023.', 'Uredba, NN 31/2023', 'Cijena zadržana'),
 (4, '1. 4. 2024.', '6. paket mjera Vlade', 'Više kWh po nižoj cijeni'),
 (5, '1. 11. 2024.', 'Uredba, NN 104/2024', '+13 % na energiji'),
 (6, '1. 1. 2025.', 'Odluke HERA-e, NN 145/2024', 'Tarifne stavke mreže oko +12 %'),
 (7, '1. 11. 2025.', 'Uredba, NN 121/2025', '+15 % na energiji; račun +7,41 %'),
 (8, '1. 1. 2026.', 'Odluke HERA-e, NN 150/2025', 'Mrežarina +13,5 %; račun +4,8 %'),
 (9, '1. 10. 2026.', 'Uredba, NN 101/2026', 'Cijena zadržana do 31. 3. 2027.'),
]
def chip(t, st=''): return f'<span class="chip {st}">{t}</span>'
def red(lab, a, b=None):
    if b is None: return f'<div class="kr-red kr-1"><span class="kr-l">{lab}</span>{chip(a)}</div>'
    return f'<div class="kr-red"><span class="kr-l">{lab}</span>{chip(a, "stari")}<span class="kr-s">→</span>{chip(b)}</div>'
KRON = [
 (1, '1. 4. 2022.', 'Paket mjera Vlade',
  'Vlada je 16. 2. 2022. objavila da bi bez intervencije prosječni godišnji račun za struju od 1. travnja 2022. porastao oko 23 %, a uz paket mjera oko 9,6 % (4.182 kn naspram 3.725 kn).',
  red('Procjena rasta bez mjera', '+23 %') + red('Procjena rasta uz mjere', '+9,6 %'), 'Vlada RH, paket mjera od 16. 2. 2022.'),
 (2, '1. 10. 2022.', 'Uredba, NN 104/2022',
  'Prvom uredbom o otklanjanju poremećaja Vlada je odredila cijenu energije za kućanstva. Niža cijena vrijedi za potrošnju do praga u šest mjeseci; mjera je bila privremena, do 31. 3. 2023.',
  red('VT', '0,5635 kn/kWh (0,07 €)') + red('NT', '0,2765 kn/kWh (0,04 €)') + red('Prag (6 mj.)', '2.500 kWh'), 'NN 104/2022'),
 (3, '1. 4. 2023.', 'Uredba, NN 31/2023',
  'Nova uredba zadržala je istu cijenu, sada iskazanu u eurima nakon uvođenja eura. Prag je ostao 2.500 kWh.',
  red('VT', '0,5635 kn/kWh', '0,074789 €/kWh') + red('NT', '0,2765 kn/kWh', '0,036697 €/kWh') + red('Prag (6 mj.)', '2.500 kWh', '2.500 kWh'), 'NN 104/2022; NN 31/2023'),
 (4, '1. 4. 2024.', '6. paket mjera Vlade',
  'Prag do kojeg se plaća niža cijena podignut je s 2.500 na 3.000 kWh u šest mjeseci. Cijena energije nije promijenjena; kućanstva s većom potrošnjom dobila su više kWh po nižoj cijeni.',
  red('Prag (6 mj.)', '2.500 kWh', '3.000 kWh'), 'Vlada RH, 6. paket mjera'),
 (5, '1. 11. 2024.', 'Uredba, NN 104/2024',
  'Prvo smanjenje subvencije. Cijena energije za kućanstva povećana je, a prag od 3.000 kWh zadržan. Mrežarina, naknade i PDV nisu se mijenjali ovom odlukom.',
  red('JT', '0,070276 €/kWh', '0,079412 €/kWh') + red('VT', '0,074789 €/kWh', '0,084512 €/kWh') + red('NT', '0,036697 €/kWh', '0,041468 €/kWh'), 'NN 104/2024'),
 (6, '1. 1. 2025.', 'Odluke HERA-e, NN 145/2024',
  'HERA je donijela nove tarifne stavke za prijenos i distribuciju (povećanje oko 12 %). Prema Eurostatu, prosječna mrežarina za hrvatska kućanstva porasla je s 4,67 c/kWh u 2024. na 5,20 c/kWh u 2025.',
  red('Mrežarina (prosjek)', '4,67 c/kWh', '5,20 c/kWh'), 'NN 145/2024; Eurostat nrg_pc_204_c'),
 (7, '1. 11. 2025.', 'Uredba, NN 121/2025',
  'Drugo smanjenje subvencije. Cijena energije ponovno je povećana uz isti prag od 3.000 kWh. Prema Ministarstvu financija prosječni mjesečni račun porastao je s 40,65 € na 43,65 €.',
  red('JT', '0,079412 €/kWh', '0,091324 €/kWh') + red('VT', '0,084512 €/kWh', '0,097189 €/kWh') + red('NT', '0,041468 €/kWh', '0,047688 €/kWh') + red('Prosječni mjesečni račun', '40,65 €', '43,65 €'), 'NN 121/2025; Ministarstvo financija, 9. paket mjera'),
 (8, '1. 1. 2026.', 'Odluke HERA-e, NN 150/2025',
  'HERA je prihvatila zahtjeve operatora: HEP-ODS +15 %, HOPS +10 %. Za prosječno kućanstvo (tarifni model Bijeli) mrežarina raste s 5,34 na 6,06 c/kWh, odnosno 22 € godišnje (1,8 € mjesečno). Prema Ministarstvu financija prosječni račun raste na 45,61 €.',
  red('Mrežarina (TM Bijeli)', '5,34 c/kWh', '6,06 c/kWh') + red('Mrežarina godišnje', '166 €', '188 €') + red('Prosječni mjesečni račun', '43,65 €', '45,61 €'), 'HERA, obavijest 12. 12. 2025.; NN 150/2025; Ministarstvo financija'),
 (9, '1. 10. 2026.', 'Uredba, NN 101/2026',
  'Cijena energije i prag ostaju isti do 31. 3. 2027. (Uredbom NN 29/2026 rok mjera prethodno je produljen do 30. 9. 2026., uz nepromijenjenu cijenu.) Vlada uz 11. paket mjera navodi da bi bez mjera prosječni račun bio 58,25 €, a uz mjere je 43,33 € (−25,6 %).',
  red('JT', '0,091324 €/kWh', '0,091324 €/kWh') + red('Račun: bez mjera → uz mjere', '58,25 €', '43,33 €'), 'NN 101/2026; NN 29/2026; Vlada RH, 11. paket mjera'),
]

def tab_odluke():
    r = ''.join(f'<tr><td class="c"><span class="br">{n}</span></td><td>{od}</td><td>{o}</td><td>{u}</td></tr>' for n, od, o, u in ODLUKE)
    return ('<table class="tab-rez"><thead><tr><th class="c">Br.</th><th>Od</th><th>Odluka</th><th>Učinak</th></tr></thead><tbody>' + r + '</tbody></table>'
            '<p class="bilj">Brojevi 1–8 označeni su i na grafikonu ukupne cijene. Odluka 9 vrijedi od listopada 2026., za koje Eurostat još nema podatke. Cijene energije su bez mrežarine, naknada i PDV-a.</p>')

def kronologija():
    o = '<p class="bilj">Oznake: ' + chip('prije', 'stari') + ' → ' + chip('poslije') + '</p><div class="kron">'
    for n, od, naz, tekst, redovi, izvor in KRON:
        o += (f'<div class="kron-k"><h3><span class="br">{n}</span> <b>{od}</b> · {naz}</h3><p>{tekst}</p><div class="kr-tab">{redovi}</div>'
              f'<p class="bilj">Izvor: {izvor}</p></div>')
    return o + '</div>'

def sastavnice():
    rows = {}
    for r in csv.DictReader(open(os.path.join(ROOT, 'podaci-cijene', 'sastavnice_godisnje.csv'), encoding='utf8')):
        rows[(r['geo'], r['godina'])] = {k: float(v) for k, v in r.items() if k not in ('geo', 'godina')}
    god = [str(y) for y in range(2019, 2026)]
    W, H = 700, 300; L, B, T = 46, 40, 24; mx = 20.0
    ys = lambda v: T + (H - T - B) * (1 - v / mx)
    bw = (W - L - 10) / len(god) * 0.6
    boje_ = [('c-en', 'energija_i_opskrba', 'Energija i opskrba'), ('c-mr', 'mreza', 'Mrežarina (prijenos i distribucija)'), ('c-ot', None, 'Ostali porezi i naknade (npr. za obnovljive izvore)'), ('c-pdv', 'PDV', 'PDV')]
    o = f'<svg class="graf" viewBox="0 0 {W} {H}" role="img" aria-label="Sastavnice cijene struje za kućanstva u Hrvatskoj od 2019. do 2025.">'
    for v in (0, 5, 10, 15, 20):
        o += f'<line x1="{L}" y1="{ys(v):.1f}" x2="{W-6}" y2="{ys(v):.1f}" class="g-mreza"/><text x="{L-6}" y="{ys(v)+4:.1f}" text-anchor="end" font-size="12" class="g-sivo">{v}</text>'
    for i, y in enumerate(god):
        d = rows[('HR', y)]; x = L + (W - L - 10) / len(god) * (i + 0.2)
        seg = [d['energija_i_opskrba'], d['mreza'], d['od_toga_OIE'] + d['ostalo'], d['PDV']]
        cum = 0
        for k, sv in enumerate(seg):
            h0, h1 = ys(cum * 100), ys((cum + sv) * 100)
            o += f'<rect class="{boje_[k][0]}" x="{x:.1f}" y="{h1:.1f}" width="{bw:.1f}" height="{h0-h1:.1f}"/>'
            cum += sv
        o += f'<text x="{x+bw/2:.1f}" y="{ys(cum*100)-5:.1f}" text-anchor="middle" font-size="12" font-weight="700">{fz(cum*100)}</text>'
        o += f'<text x="{x+bw/2:.1f}" y="{H-16}" text-anchor="middle" font-size="12" class="g-sivo">{y}.</text>'
    o += f'<text x="6" y="{T-8}" font-size="12" class="g-sivo">c/kWh</text></svg>'
    o = boje.inline(o)
    leg = '<div class="legenda">' + ''.join(f'<span><i class="{c}" style="background:{boje.SVJ[c][6:13]}"></i>{t}</span>' for c, _, t in boje_) + '</div>'
    tr = ''
    for y in god:
        tr += f'<tr><td>{y}.</td>' + ''.join(f'<td class="d" data-oznaka="{n}">{fz(rows[(g, y)]["mreza"]*100)}</td>' for g, n in (('HR', 'Hrvatska'), ('SI', 'Slovenija'), ('EU27', 'EU prosjek'))) + '</tr>'
    tab = ('<details class="tablica"><summary>Prikaži tablicu: mrežarina po godinama (c/kWh)</summary><table class="tab-rez kartice-mob"><thead><tr><th>Godina</th><th class="d">Hrvatska</th><th class="d">Slovenija</th><th class="d">EU prosjek</th></tr></thead><tbody>'
           + tr + '</tbody></table></details>')
    return o, leg, tab

def primjeri_vlade():
    r = [('do 31. 10. 2025.', '50,00 €', '40,65 €', '−18,7 %'), ('od 1. 11. 2025.', '50,00 €', '43,65 €', '−12,7 %'), ('od 1. 1. 2026.', '50,00 €', '45,61 €', '−8,8 %'), ('1. 10. 2026. – 31. 3. 2027.', '58,25 €', '43,33 €', '−25,6 %')]
    t = ''.join(f'<tr><td>{a}</td><td class="d" data-oznaka="Bez mjera">{b}</td><td class="d" data-oznaka="Uz mjere">{c}</td><td class="d" data-oznaka="Razlika">{d}</td></tr>' for a, b, c, d in r)
    return ('<table class="tab-rez kartice-mob"><thead><tr><th>Razdoblje</th><th class="d">Bez mjera</th><th class="d">Uz mjere</th><th class="d">Razlika</th></tr></thead><tbody>' + t + '</tbody></table>'
            '<p class="bilj">Izvori: 9. paket mjera (rujan 2025., Ministarstvo financija); 10. paket mjera (sjednica Vlade 23. 3. 2026.); 11. paket mjera (rujan 2026., Vlada RH). Dokumenti ne navode pretpostavljenu potrošnju.</p>')

def dodatak(line_svg_html):
    g, leg, tab = sastavnice()
    return f'''
<h2>Odluke koje su mijenjale cijenu</h2>
{tab_odluke()}

<h2>Kronologija (Hrvatska, kućanstva)</h2>
<p>Detaljan opis svake odluke iz tablice iznad.</p>
{kronologija()}

<h2>Od čega se sastoji cijena</h2>
<div class="ploca"><p class="bilj">Godišnji prosjek po sastavnicama za Hrvatsku, u eurocentima po kWh.</p>{leg}{g}{tab}
<p class="bilj">Izvor: Eurostat, tablica nrg_pc_204_c (ažurirano 19. 10. 2026.) {ref(20)}.</p></div>

<h2>Utjecaj povećanja mrežarine</h2>
<p>Za 2026. HERA je prihvatila zahtjeve operatora: HEP-ODS povećanje tarifnih stavki za 15 %, HOPS za 10 %. Naknada za korištenje mreže raste u prosjeku 13,5 %.</p>
<p>Za prosječno kućanstvo (tarifni model Bijeli) HERA navodi porast mrežarine s 5,34 na 6,06 c/kWh, odnosno sa 166 na 188 eura godišnje: oko 22 eura godišnje ili 1,8 eura mjesečno. Prema Eurostatu, mrežarina za hrvatska kućanstva bila je 4,67 c/kWh u 2024. i 5,20 c/kWh u 2025.</p>
<p class="bilj">Izvori: HERA, obavijest od 12. 12. 2025. (odluke u NN 150/2025); Eurostat nrg_pc_204_c.</p>

<h2>Primjeri koje je objavila Vlada</h2>
<p>Prosječni mjesečni račun kućanstva za struju, kako ga je Vlada prikazala uz pakete mjera.</p>
{primjeri_vlade()}

<div class="kutija"><h4><svg class="ikona" aria-hidden="true"><use href="#i-info"/></svg> Važno za tumačenje</h4>
<p>Eurostat prikazuje cijene koje kućanstva stvarno plaćaju. Za Hrvatsku ne iskazuje posebnu stavku subvencije, jer se mjere provode određivanjem cijene i nadoknadom opskrbljivačima iz proračuna.</p>
<p>Cijena „bez mjera“ postoji samo u Vladinim primjerima; nije službeni statistički niz.</p>
<p>U Sloveniji su na cijene utjecale vlastite mjere: prepolovljena trošarina od veljače 2022., regulirane najviše cijene od 1. 11. 2024. do 28. 2. 2025. te oslobođenje od doprinosa za OIE i kogeneraciju do kraja lipnja 2025.</p></div>
<p class="bilj">Izvori za odluke i primjere: {ref(26, 27, 28)}.</p>
'''
