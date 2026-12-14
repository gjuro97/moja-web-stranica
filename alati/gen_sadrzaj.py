# Generira sadržaj stranica "Pregled cijena", "Kako smanjiti račun", alata i dopunu "Tumačenja računa".
# Pokretanje (iz mape projekta):  python3 alati/gen_sadrzaj.py   pa   node build.js
# Podaci o cijenama: podaci-cijene/nrg_pc_204_DC_EUR_sve_drzave.csv (Eurostat).
import csv, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cijene_dodatak
import sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import boje
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'izvor', 'sadrzaj')

# ---- cijene (iste vrijednosti kao u public/alati.js) ----
EN_JT, EN_VT, EN_NT = 0.091324, 0.097189, 0.047688
DIS_JT, DIS_VT, DIS_NT = 0.037608, 0.044446, 0.020514
PRI_JT, PRI_VT, PRI_NT = 0.014716, 0.021256, 0.008175
OIE, SOL, OPSK, MJ, PDV = 0.013239, 0.003982, 0.982, 1.983, 0.13
# Baterija uz sunčanu elektranu (naš izračun; gubici punjenja i pražnjenja oko 10 %)
BAT_GUB = 0.9
BAT_NT_PUNO = (EN_NT + DIS_NT + PRI_NT + OIE) * (1 + PDV)          # kWh u NT iz mreže, s PDV-om
BAT_OTK_VT = 0.8 * EN_VT                                           # otkup viška u VT uz netiranje
BAT_NET = BAT_NT_PUNO - BAT_OTK_VT / BAT_GUB                        # ušteda po kWh iz baterije, netiranje
BAT_JT_PUNO = (EN_JT + DIS_JT + PRI_JT + OIE) * (1 + PDV)           # plavi model, kWh iz mreže s PDV-om
BAT_NOVI = BAT_JT_PUNO - 0.9 * EN_JT / BAT_GUB                      # ušteda po kWh iz baterije, novi obračun

def eur(x): return f"{x:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")
def f4(x): return f"{x:.4f}".replace(".", ",")
def fmt2(x): return f"{x:.2f}".replace(".", ",")
def f6(x): return f"{x:.6f}".replace(".", ",")
def n1(x): return f"{x:.1f}".replace(".", ",")
def ref(*n): return ''.join(f'<a class="iz" href="/izvori/#iz{i}">[{i}]</a>' for i in n)
def zapisi(ime, html):
    open(os.path.join(OUT, ime + '.html'), 'w', encoding='utf8').write(html)

# ======================= CIJENE STRUJE =======================
EUD = {}
for r in csv.DictReader(open(os.path.join(ROOT, 'podaci-cijene', 'nrg_pc_204_DC_EUR_sve_drzave.csv'), encoding='utf8')):
    if r['porezi'].startswith('All taxes') and r['EUR_po_kWh'].replace('.', '', 1).isdigit():
        EUD[(r['drzava'], r['razdoblje'])] = float(r['EUR_po_kWh'])
GEO = [('Hrvatska', 'Croatia', 'HR'), ('Slovenija', 'Slovenia', 'SI'), ('Austrija', 'Austria', 'AT'), ('Njemačka', 'Germany', 'DE'),
       ('Mađarska', 'Hungary', 'HU'), ('Italija', 'Italy', 'IT'), ('Prosjek EU-a', 'European Union - 27 countries (from 2020)', 'EU')]
def g(code, p):
    return EUD[([x for x in GEO if x[2] == code][0][1], p)]
tab25 = []
for naz, en_, code in GEO:
    a, b = g(code, '2025-S1'), g(code, '2025-S2'); tab25.append((naz, code, a, b, (a + b) / 2))
eu25 = [t for t in tab25 if t[1] == 'EU'][0][4]
COL = {'HR': '#0B57D0', 'SI': '#009E73', 'AT': '#D55E00', 'DE': '#9B59B6', 'HU': '#E69F00', 'IT': '#B5476B', 'EU': '#16324F'}

def c2(x): return f"{x * 100:.2f}".replace(".", ",")
tabela25 = ''.join(
    f'<tr class="{"hr-red" if c == "HR" else ""}"><td>{n}</td>'
    f'<td class="d" data-oznaka="Prosjek 2025."><b>{c2(m)}</b></td><td class="d" data-oznaka="% prosjeka EU-a">{round(m / eu25 * 100)} %</td></tr>'
    for n, c, a, b, m in sorted(tab25, key=lambda t: t[4]))

def bar_svg():
    rows = sorted(tab25, key=lambda t: t[4]); Wd, Hd = 700, 34 * len(rows) + 44; L = 120; mx = 0.42
    sx = lambda v: L + (Wd - L - 60) * v / mx
    o = f'<svg class="graf" viewBox="0 0 {Wd} {Hd}" role="img" aria-label="Cijena struje za kućanstva 2025. po državama, stupčasti prikaz">'
    for i, (n, c, a, b, m) in enumerate(rows):
        y = 14 + i * 34
        o += f'<text x="{L - 10}" y="{y + 17}" text-anchor="end" font-size="14" font-weight="{700 if c in ("HR", "EU") else 400}">{"HRVATSKA" if c == "HR" else n}</text>'
        o += f'<rect class="b-{"hr" if c == "HR" else c}"{" style=\"stroke:none\"" if c == "HR" else ""} x="{L}" y="{y}" width="{sx(m) - L:.1f}" height="22" rx="3"/>'
        o += f'<text x="{sx(m) + 8:.1f}" y="{y + 17}" font-size="14" font-weight="700">{c2(m)}</text>'
    xe = sx(eu25)
    o += f'<line x1="{xe:.1f}" y1="6" x2="{xe:.1f}" y2="{Hd - 30}" class="g-os" stroke-dasharray="5 4" stroke-width="1.5"/>'
    o += f'<text x="{xe:.1f}" y="{Hd - 12}" text-anchor="middle" font-size="12">prosjek EU-a {c2(eu25)} c/kWh</text></svg>'
    return boje.inline(o)

PER = [f'{y}-S{s_}' for y in range(2019, 2027) for s_ in (1, 2)][:15]
def line_svg():
    Wd, Hd = 700, 330; L, R_, T, B = 56, 112, 16, 44; ymin, ymax = 0.08, 0.42
    xs = lambda i: L + (Wd - L - R_) * i / (len(PER) - 1); ys = lambda v: T + (Hd - T - B) * (1 - (v - ymin) / (ymax - ymin))
    o = f'<svg class="graf" viewBox="0 0 {Wd} {Hd}" role="img" aria-label="Kretanje cijene struje za kućanstva od 2019. do 2026. po državama">'
    for v in (0.1, 0.2, 0.3, 0.4):
        o += f'<line x1="{L}" y1="{ys(v):.1f}" x2="{Wd - R_}" y2="{ys(v):.1f}" class="g-mreza"/><text x="{L - 8}" y="{ys(v) + 4:.1f}" text-anchor="end" font-size="12" class="g-sivo">{round(v * 100)}</text>'
    for i, p in enumerate(PER):
        if p.endswith('S1'): o += f'<text x="{xs(i):.1f}" y="{Hd - 22}" text-anchor="middle" font-size="12" class="g-sivo">{p[:4]}</text>'
    for n_, pos in ((1, 6.5), (2, 7.5), (3, 8.5), (4, 10.5), (5, 11.67), (6, 12), (7, 13.67), (8, 14)):
        mx_ = xs(pos)
        o += f'<line x1="{mx_:.1f}" y1="{T + 18}" x2="{mx_:.1f}" y2="{Hd - B}" class="g-os" stroke-dasharray="3 3" stroke-width="1" opacity=".7"/>'
        o += f'<circle cx="{mx_:.1f}" cy="{T + 9}" r="8" class="g-marker"/><text x="{mx_:.1f}" y="{T + 13}" text-anchor="middle" font-size="10" font-weight="700" class="g-marker-t">{n_}</text>'
    ends = []
    for naz, en_, code in [x for x in GEO if x[2] != 'HR'] + [x for x in GEO if x[2] == 'HR']:
        pts = [(xs(i), ys(g(code, p))) for i, p in enumerate(PER)]
        pl_ = " ".join(f"{x:.1f},{y:.1f}" for x, y in pts)
        if code == 'HR':
            o += f'<polyline class="l-hr" points="{pl_}" fill="none" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"/>'
            o += f'<circle class="c-hr" style="stroke:none" cx="{pts[-1][0]:.1f}" cy="{pts[-1][1]:.1f}" r="6"/>'
        else:
            o += f'<polyline class="l-{code}" points="{pl_}" fill="none" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>'
            o += f'<circle class="c-{code}" cx="{pts[-1][0]:.1f}" cy="{pts[-1][1]:.1f}" r="3.5"/>'
        ends.append([pts[-1][1], 'HRVATSKA' if code == 'HR' else naz, code])
    ends.sort()
    for k_ in range(1, len(ends)):
        if ends[k_][0] - ends[k_ - 1][0] < 14: ends[k_][0] = ends[k_ - 1][0] + 14
    for y, naz, code in ends:
        if code == 'HR':
            o += f'<text x="{Wd - R_ + 8}" y="{y + 4:.1f}" font-size="13" font-weight="800" style="fill:var(--zc-hr,#0B57D0)">{naz}</text>'
        else:
            o += f'<text x="{Wd - R_ + 8}" y="{y + 4:.1f}" font-size="13" class="g-sivo">{naz}</text>'
    o += f'<text x="6" y="{T + 6}" font-size="12" class="g-sivo">c/kWh</text></svg>'
    return boje.inline(o)

def legenda_zemalja():
    return '<div class="legenda">' + ''.join(
        f'<span><i class="d-{"hr" if c == "HR" else c}" style="background:var(--zc-{"hr" if c == "HR" else c},{boje.ZEMLJE[c][0]});{"" if c == "HR" else "opacity:" + boje.BLIJEDO}"></i>{"<b>HRVATSKA</b>" if c == "HR" else n}</span>' for n, _, c in GEO) + '</div>'

def tablica_podataka():
    kodovi = [x for x in GEO]
    th = '<th>Razdoblje</th>' + ''.join(
        '<th class="d hr">Hrvatska</th>' if c == 'HR' else f'<th class="d">{n}</th>' for n, _, c in kodovi)
    tr = ''
    for p in PER:
        tr += f'<tr><td>{p[-1]}. pol. {p[:4]}.</td>' + ''.join(
            f'<td class="d{" hr" if c == "HR" else ""}">{c2(g(c, p))}</td>' for _, _, c in kodovi) + '</tr>'
    return ('<details class="tablica"><summary>Prikaži tablicu: polugodišnje cijene po državama (c/kWh)</summary>'
            '<div class="tab-omot"><table class="tab-rez tab-podaci"><thead><tr>' + th + '</tr></thead><tbody>' + tr + '</tbody></table></div>'
            '<p class="bilj">Podaci iz kojih je nastao graf. Cijene s porezima i PDV-om, kategorija potrošnje 2.500–4.999 kWh godišnje.</p></details>')

hr19, hr26, eu19, eu26 = g('HR', '2019-S1'), g('HR', '2026-S1'), g('EU', '2019-S1'), g('EU', '2026-S1')
rast_hr = round((hr26 / hr19 - 1) * 100); rast_eu = round((eu26 / eu19 - 1) * 100)
hr_udio = round([t for t in tab25 if t[1] == 'HR'][0][4] / eu25 * 100)
print('HR/EU', hr_udio, 'rast', rast_hr, rast_eu)

zapisi('cijene-struje', f'''<p>U nastavku je prikazano koliko kućanstva plaćaju struju u Hrvatskoj u odnosu na odabrane europske države i prosjek Europske unije, te kako su se cijene mijenjale od 2019. Podaci su službeni, preuzeti sa stranica Eurostata. Prikazane su prosječne cijene u eurocentima po kWh, sa svim porezima i naknadama, za kućanstva s godišnjom potrošnjom 2.500–5.000 kWh. Za Hrvatsku je to cijena koju kućanstva stvarno plaćaju, dakle već uz Vladine mjere {ref(20)}.</p>

''' + cijene_dodatak.sastavnice_blok() + f'''
<h2>Kako su se cijene mijenjale</h2>
<div class="ploca">{line_svg()}
<p class="bilj">Brojevi 1–8 označavaju odluke iz tablice niže. Polugodišnje cijene, 1. polugodište 2019. – 1. polugodište 2026. Od 2019. do 1. polugodišta 2026. cijena u Hrvatskoj porasla je s {c2(hr19)} na {c2(hr26)} c/kWh (oko {rast_hr} %), a prosjek EU-a s {c2(eu19)} na {c2(eu26)} c/kWh (oko {rast_eu} %).</p></div>

<h2>Cijena u 2025. po državama</h2>
<div class="ploca">
<div class="tab-omot"><table class="tab-rez tab-drzave"><thead><tr><th>Država</th><th class="d">Prosjek 2025.</th><th class="d">% prosjeka EU-a</th></tr></thead><tbody>{tabela25}</tbody></table></div>
<p class="bilj">c/kWh, s porezima i PDV-om. Prosjek 2025. je aritmetička sredina dvaju polugodišta.</p>
</div>
<div class="kutija savjet"><h4><svg class="ikona" aria-hidden="true"><use href="#i-info"/></svg> Što podaci pokazuju?</h4>
<p>Hrvatska je u 2025. imala oko <strong>{hr_udio} %</strong> prosječne cijene u EU-u. Među prikazanim državama jeftinija je samo Mađarska. Prema Eurostatu su u EU-u 2025. jeftinije bile i Malta (prosjek 12,79 c/kWh) i Bugarska (13,28 c/kWh).</p></div>
<div class="ploca">{bar_svg()}</div>
{tablica_podataka()}

<p class="bilj">Izvor: Eurostat, skup nrg_pc_204 (cijene električne energije za kućanstva, polugodišnji podaci), kategorija potrošnje 2.500–4.999 kWh godišnje, cijene s porezima, u eurima; ažurirano 19. 10. 2026., preuzeto 10. 12. 2026. {ref(20)} Eurostat povremeno ispravlja podatke, a prikazuje i cijene u PPS-u (prilagođene kupovnoj moći), koje se razlikuju od ovdje prikazanih eurskih cijena. Tipično hrvatsko kućanstvo troši manje od ove kategorije.</p>''' + cijene_dodatak.odluke_blok())

# ======================= KAKO SMANJITI RAČUN =======================
vt = EN_VT + DIS_VT + PRI_VT; nt = EN_NT + DIS_NT + PRI_NT; pl = EN_JT + DIS_JT + PRI_JT
usted_en = EN_VT - EN_NT; usted_mr = (DIS_VT - DIS_NT) + (PRI_VT - PRI_NT); usted = usted_en + usted_mr
gr = (vt - pl) / (vt - nt)
zapisi('kako-smanjiti-racun', f'''<p>Ovdje su samo mjere koje možemo potkrijepiti službenim izvorima. Alati na stranici pomažu da svaku provjerite na svom primjeru.</p>

<div class="ploca"><h3>1. Provjerite je li Vaš tarifni model povoljan</h3>
<p>Bijeli model (viša i niža tarifa) isplati se tek ako je više od oko {n1(gr * 100)} % potrošnje u nižoj tarifi. Alat <a href="/bijeli-ili-plavi-model/">Usporedba tarifnih modela</a> to računa za Vaše brojke. Promjena modela moguća je jedanput godišnje, po isteku 12 mjeseci od zadnje promjene {ref(19)}.</p></div>

<div class="ploca"><h3>2. Kod bijelog modela potrošnju prebacite u nižu tarifu</h3>
<p>Svaki kWh koji prebacite iz više u nižu tarifu donosi uštedu od oko {f4(usted)} € bez PDV-a ({f4(usted * 1.13)} € s PDV-om): {f4(usted_en)} € na energiji i {f4(usted_mr)} € na mrežarini {ref(12, 17)}. Ako mjesečno premjestite 100 kWh (npr. rad perilice ili grijanje vode po rasporedu), ušteda je oko {eur(usted * 100)} € bez PDV-a. Vrijedi samo u bijelom modelu. Niža tarifa traje zimi od 21 do 7 sati, a ljeti od 22 do 8 sati {ref(10)}.</p></div>

<div class="ploca"><h3>3. Pazite na prag od 3.000 kWh u šest mjeseci</h3>
<p>Prag se gleda na zbroj više i niže tarife u razdoblju od 1. 10. 2026. do 31. 3. 2027., po obračunskom mjernom mjestu. Samo kWh iznad praga obračunavaju se s energijom skupljom 35 %, a mrežarina i naknade ostaju iste {ref(12, 13)}. Kod mjesečnog obračuna višak se obračunava zasebno nakon 6 mjeseci <span class="oznaka-nase">naše tumačenje</span>. Primjer iz HEP-a: kod potrošnje od 3.200 kWh, 3.000 kWh je po osnovnoj cijeni, a 200 kWh po uvećanoj {ref(13)}. <a href="/informativni-izracun/">Informativni izračun</a> prikazuje koliko Vam do praga ostaje.</p></div>

<div class="ploca"><h3>4. Redovito dostavljajte očitanje</h3>
<p>Ako očitanja nema, potrošnja se procjenjuje {ref(12, 1)}, pa račun može odstupati od stvarne potrošnje. Kako dostaviti stanje brojila opisano je u temi <a href="/dostava-ocitanja/">Kako dostaviti očitanje brojila</a>.</p></div>

<div class="ploca"><h3>5. Provjerite račun i po potrebi ga osporite</h3>
<p>Usporedite stanje na računu sa stanjem na brojilu i provjerite je li očitanje stvarno ili procijenjeno (vidi <a href="/tumacenje-racuna/">Tumačenje računa</a>). Ako se ne slažete, podnesite pisani prigovor u roku od 20 dana od izdavanja računa {ref(1)}, čl. 127. st. 1.; <a href="/sastavi-prigovor/">generator prigovora</a> pomaže sastaviti tekst i sam računa rok.</p></div>

<div class="ploca" id="elektrana"><h3>6. Imate sunčanu elektranu? Trošite energiju dok elektrana radi</h3>
<p>Vrijedi za kućanstva s novim priključkom (zahtjev od 1. 1. 2026., vidi <a href="/elektrana-koji-obracun/">Koji obračun imate?</a>). Svaki kWh koji kuća potroši izravno iz elektrane ne preuzimate iz mreže, pa na njemu uštedite energiju, mrežarinu i naknadu za OIE: oko {f4(EN_JT + DIS_JT + PRI_JT + OIE)} € bez PDV-a u plavom modelu {ref(12, 17, 16)}. Isti kWh predan u mrežu umanjuje račun samo za {f4(0.9 * EN_JT)} € (vlastita proizvodnja, 0,9 × cijena energije) ili {f4(EN_JT)} € (samoopskrba uz kSO = 1) {ref(32, 35)}. <span class="oznaka-nase">naš izračun</span></p>
<p>Zato se isplati uređaje koje možete odgoditi (perilica rublja i posuđa, grijanje vode u bojleru) uključivati danju, dok elektrana proizvodi. Kod netiranja (skupine 1 i 2) razlika je manja jer se preuzeta i predana energija u istoj tarifi međusobno poništavaju {ref(33)}, čl. 51. st. 9.; {ref(32)}, čl. 51. st. 21. Kako se vrednuje predana energija: <a href="/vrijednost-predane-energije/">Vrijednost predane energije</a>.</p></div>

<h4>Isplati li se baterija?</h4>
<p>Baterija je postrojenje za skladištenje energije i na instalaciju se priključuje uz suglasnost HEP ODS-a {ref(39)}. Koliko uštedi, ovisi o načinu obračuna <span class="oznaka-nase">naš izračun</span>, uz gubitke punjenja i pražnjenja od oko 10 %, bez cijene same baterije:</p>
<ul>
<li><strong>Uz netiranje (skupine 1 i 2)</strong> preuzeta i predana energija ionako se poništavaju unutar iste tarife kroz cijeli mjesec. Baterija koristi samo kad višak iz više tarife potrošite noću u nižoj: kWh viška vrijedi {f4(BAT_OTK_VT)} € (otkup), a kWh u nižoj tarifi iz mreže oko {f4(BAT_NT_PUNO)} € s PDV-om {ref(33, 12, 17, 16)}. Ušteda je oko <strong>{f4(BAT_NET)} € po kWh</strong>, odnosno oko {fmt2(100 * BAT_NET)} € mjesečno za 100 kWh iz baterije.</li>
<li><strong>Uz novi obračun (skupina 3)</strong> svaki kWh iz baterije zamjenjuje kWh iz mreže, oko {f4(BAT_JT_PUNO)} € s PDV-om u plavom modelu, a isti kWh predan u mrežu vrijedi samo {f4(0.9 * EN_JT)} € {ref(32, 12, 17, 16)}. Ušteda je oko <strong>{f4(BAT_NOVI)} € po kWh</strong>, odnosno oko {fmt2(100 * BAT_NOVI)} € mjesečno za 100 kWh iz baterije.</li>
</ul>
<p>Uz netiranje baterija se zato teško isplati. Kod novog obračuna ušteda je nekoliko puta veća, ali i tada povrat ulaganja ovisi o cijeni baterije i o tome koliko energije zaista prođe kroz nju.</p>

<p class="bilj">Izvori: {ref(12, 13, 1, 17, 10, 19, 16, 32, 33, 35, 39)}. Izračuni uštede temelje se na cijenama koje vrijede od 1. 10. 2026. do 31. 3. 2027.</p>''')

# ======================= INFORMATIVNI IZRAČUN =======================
zapisi('informativni-izracun', f'''<p>Procijenite potrošnju do kraja mjeseca iz stanja brojila ili upišite poznatu potrošnju, pa dobijete iznos računa po službenim cijenama. Imate li sunčanu elektranu, odaberite treću karticu: račun s preuzetom i predanom energijom.</p>
<div class="kutija upozorenje"><h4><svg class="ikona" aria-hidden="true"><use href="#i-warn"/></svg> Ovo nije službena stranica HEP-a, HEP ODS-a ni HERA-e</h4>
<p>Izračun je informativan i ne zamjenjuje račun ni službenu ponudu; prije odluke provjerite podatke na svom računu. Ispod rezultata možete otvoriti formulu i sve stavke računa. Cijene vrijede od 1. 10. 2026. do 31. 3. 2027. (cijena energije: Uredba NN 101/2026 {ref(12)}; mrežne tarife: HERA, NN 150/2025 {ref(17)}). Podaci provjereni: 10. 12. 2026. Nakon 31. 3. 2027. alat će upozoriti da ove cijene više ne vrijede.</p>
<p><strong>Opskrbljivači:</strong> cijene energije (Uredba) i mrežne tarife isti su za sve kupce kategorije kućanstvo. Opskrbna naknada ovisi o opskrbljivaču: unaprijed je upisan iznos s primjera računa HEP Opskrbe (Hepi), a ako imate drugog opskrbljivača, upišite iznos sa svog računa.</p></div>
<div id="alat-izracun" class="alat"><p class="bilj">Za rad ovog alata potrebna je uključena JavaScript podrška u pregledniku.</p></div>
<div class="kutija propis"><h4><svg class="ikona" aria-hidden="true"><use href="#i-book"/></svg> Prag od 3.000 kWh u šest mjeseci</h4>
<p>Prag (1. 10. 2026. – 31. 3. 2027.) računa se po obračunskom mjernom mjestu na <strong>zbroju više i niže tarife</strong>. Samo potrošnja iznad praga obračunava se s energijom skupljom 35 %, u obje tarife; mrežarina, naknade i PDV računaju se na cijelu potrošnju {ref(12, 13)}.</p>
<p>Kod mjesečnog obračuna računi su uvijek po osnovnoj cijeni, a višak iznad praga obračunava se zasebno nakon 6 mjeseci <span class="oznaka-nase">naše tumačenje</span>. Višak se između više i niže tarife dijeli razmjerno potrošnji <span class="oznaka-nase">naša pretpostavka</span>. Za šestomjesečni obračun fiksne naknade množimo sa 6 <span class="oznaka-nase">naša pretpostavka</span>.</p></div>
<div class="kutija neovisnost"><h4><svg class="ikona" aria-hidden="true"><use href="#i-info"/></svg> Napomene o procjeni</h4>
<p>Obračun se radi zadnji dan u mjesecu na temelju očitanja brojila. Ako je očitanje obavljeno nekoliko dana ranije ili kasnije, operator ga unutar dopuštenog odstupanja preračunava na zadnji dan mjeseca {ref(1)}. Ako očitanja nema, potrošnja se procjenjuje na temelju prethodnog razdoblja ili zadnjeg dostavljenog očitanja.</p>
<p>Procjena iz stanja brojila je linearna: prosjek od zadnjeg obračuna do danas protegnut je do kraja razdoblja. Ako je razmak između očitanja kraći od 7 dana, rezultat je nepouzdan. To je naša prognoza; stvarni obračun radi operator na temelju očitanja ili procjene.</p></div>
<div class="kutija propis" id="elektrana-napomene"><h4><svg class="ikona" aria-hidden="true"><use href="#i-sun"/></svg> Kartica „Sunčana elektrana”: kako računa</h4>
<p><strong>Netiranje</strong> (skupina 1, obračun po ranijim pravilima, i skupina 2, zahtjev za provjeru priključenja do 31. 12. 2025.): energija, mrežarina i naknade obračunavaju se na razliku preuzete i predane energije po tarifi; ako je u nekoj tarifi predano više, višak se otkupljuje po 0,8 × cijena preuzete energije u toj tarifi {ref(33)}, čl. 51. st. 8. i 9.; {ref(32)}, čl. 51. st. 21. Kao cijenu preuzete energije uzima se cijena energije iz Uredbe; tako je obračunato i na stvarnom računu na kojem smo alat provjerili (<a href="/racun-sa-suncanom-elektranom/#primjer-racuna">primjer računa</a>).</p>
<p><strong>Nova skupina</strong> (zahtjev od 1. 1. 2026.): račun se obračunava za svu preuzetu energiju, a zatim umanjuje za predanu energiju po cijeni 0,9 × PKC (vlastita proizvodnja) ili kSO × PKC (samoopskrba); ako je predano više od preuzetog, cijena se množi omjerom preuzeto / predano {ref(32)}, čl. 51. st. 5. i 7.; {ref(37)}. PKC računamo kao prosječnu cijenu energije na Vašem računu. kSO je unaprijed postavljen na 1 {ref(35)}, a možete ga promijeniti.</p>
<p>Obračunsko razdoblje je jedan mjesec {ref(32)}, čl. 51. st. 11. Umanjenje oduzimamo od iznosa s PDV-om: HEP Opskrba vrijednost predane energije vodi kao preplatu koju odbija od računa {ref(38)}, a na provjerenom računu kod netiranja otkup je knjižen kao uplata, dok su iznos računa i PDV obračunati bez umanjenja. Kod nove skupine način prikaza na računu još nismo provjerili <span class="oznaka-nase">naša pretpostavka</span>. Prag od 3.000 kWh ovdje se ne računa.</p></div>
<p class="bilj">Izvori: {ref(12, 17, 1, 13, 14, 15, 16, 32, 33, 35, 37, 38)}. Izračun je provjeren na primjeru stvarnog računa kućanstva (102 kWh više i 23 kWh niže tarife: 25,97 € s PDV-om, 22,98 € bez PDV-a).</p>''')

# ======================= USPOREDBA MODELA =======================
zapisi('bijeli-ili-plavi-model', f'''<p>Usporedite račun po oba tarifna modela za Vašu potrošnju u višoj i nižoj tarifi. <strong>Plavi</strong> model je jedna tarifa (jednotarifno brojilo), a <strong>bijeli</strong> viša i niža tarifa (dvotarifno brojilo).</p>
<div id="alat-model" class="alat"><p class="bilj">Za rad ovog alata potrebna je uključena JavaScript podrška u pregledniku.</p></div>
<div class="kutija upozorenje"><h4><svg class="ikona" aria-hidden="true"><use href="#i-warn"/></svg> Što je uključeno u usporedbu</h4>
<p>Uspoređuju se samo dijelovi koji se razlikuju među modelima: energija, distribucija i prijenos. Fiksne naknade, OIE, solidarna naknada i PDV jednaki su u oba modela i ne mijenjaju granicu {ref(12, 17)}.</p>
<p><strong>Iznad praga od 3.000 kWh u šest mjeseci</strong> granica se pomiče na oko 20,5 % <span class="oznaka-nase">naš izračun</span>: uz +35 % na energiju iznad praga {ref(12)} i pretpostavku da je višak raspoređen kao ostala potrošnja.</p>
<p><strong>Promjena modela:</strong> moguća je jedanput godišnje, po isteku 12 mjeseci od zadnje promjene, a naplaćuje se prema cjeniku nestandardnih usluga HEP-Operatora distribucijskog sustava d.o.o. {ref(19)}. Zahtjev podnosite svom opskrbljivaču. Cjenik vrijedi za sve kupce, a iznos naknade potražite u Odluci HERA-e o cjeniku nestandardnih usluga operatora distribucijskog sustava (NN 108/2022) {ref(18)}. Taj cjenik vrijedi do 31. 12. 2026., pa provjerite je li objavljen novi.</p></div>
<p class="bilj">Izvori: {ref(12, 17, 18, 19, 10)}. Granica = (VT − plavi) / (VT − NT) na zbroju energije i mrežarine.</p>''')

# ======================= TUMAČENJE RAČUNA (dopuna) =======================
orig = open(os.path.join(ROOT, 'alati', 'tumacenje-original.html'), encoding='utf8').read()
i_odv = orig.index('<div class="kutija propis">')
dio_uvod = orig[:i_odv]
dio_kutije = orig[i_odv:]

def red(a, b, c, d):
    return f'<tr><td>{a}</td><td data-oznaka="Što je">{b}</td><td data-oznaka="Tko određuje">{c}</td><td data-oznaka="Kome ide">{d}</td></tr>'

# razlomak račun (primjer iz 103 VT + 23 NT)
def r2(x): return round(x + 1e-9, 2)
v, n = 103, 23
lines = [r2(v * EN_VT), r2(n * EN_NT), r2((v + n) * SOL), r2((v + n) * OIE), r2(OPSK), -r2((v + n) * SOL),
         r2(v * DIS_VT), r2(n * DIS_NT), r2(MJ), r2(v * PRI_VT), r2(n * PRI_NT)]
uk = round(sum(lines), 2); pdv = r2(uk * PDV); ukup = uk + pdv
en = lines[0] + lines[1]; mr = lines[6] + lines[7] + lines[8] + lines[9] + lines[10]; nk = uk - en - mr
print('primjer', uk, pdv, round(ukup, 2), 'udjeli', [round(x / ukup * 100) for x in (en, mr, nk, pdv)])
seg = [('Energija', en, '#2878B5'), ('Mrežarina (distribucija, prijenos, mjerna usluga)', mr, '#16324F'), ('Naknade (OIE, opskrbna)', nk, '#8aa0b5'), ('PDV', pdv, '#d9a441')]
def udio_svg():
    Wd = 700; o = f'<svg class="graf" viewBox="0 0 {Wd} 46" role="img" aria-label="Udio stavki u iznosu računa: energija {round(en / ukup * 100)} %, mrežarina {round(mr / ukup * 100)} %, naknade {round(nk / ukup * 100)} %, PDV {round(pdv / ukup * 100)} %">'; x = 0
    for nm, vv_, c in seg:
        w = Wd * vv_ / ukup
        o += f'<rect x="{x:.1f}" y="4" width="{w:.1f}" height="36" fill="{c}" stroke="#fff" stroke-width="2"/><text x="{x + w / 2:.1f}" y="28" text-anchor="middle" font-size="14" font-weight="700" style="fill:#fff">{round(vv_ / ukup * 100)} %</text>'; x += w
    return o + '</svg>'
leg = ''.join(f'<span><i style="background:{c}"></i>{nm}</span>' for nm, vv_, c in seg)

nova = f'''
<h2>Tko je tko na računu</h2>
<p>Račun za struju skuplja stavke više subjekata. Svaki ima svoju ulogu, a cijene ne određuje isti subjekt.</p>
<table class="tab-rez kartice-mob"><thead><tr><th>Uloga</th><th>Što radi</th><th>Primjer</th></tr></thead><tbody>
<tr><td>Opskrbljivač</td><td data-oznaka="Što radi">Prodaje energiju i izdaje jedinstveni račun, koji sadrži trošak opskrbe, naknadu za korištenje mreže i ostale naknade {ref(6)}.</td><td data-oznaka="Primjer">HEP Elektra (univerzalna usluga za kućanstva), HEP Opskrba (tržišna opskrba), drugi opskrbljivači</td></tr>
<tr><td>Operator distribucijskog sustava</td><td data-oznaka="Što radi">Distribucija električne energije i očitanje brojila; odgovoran je za točnost očitanih mjernih podataka {ref(1)}, čl. 50.</td><td data-oznaka="Primjer">HEP-ODS</td></tr>
<tr><td>Operator prijenosnog sustava</td><td data-oznaka="Što radi">Prijenos električne energije visokonaponskom mrežom.</td><td data-oznaka="Primjer">HOPS</td></tr>
<tr><td>Regulator</td><td data-oznaka="Što radi">Određuje iznose tarifnih stavki za prijenos i distribuciju te donosi Pravilnik o općim uvjetima za korištenje mreže i opskrbu {ref(17, 1)}.</td><td data-oznaka="Primjer">HERA</td></tr>
<tr><td>Vlada</td><td data-oznaka="Što radi">Uredbom određuje cijenu energije za kućanstva za pojedino šestomjesečno razdoblje (npr. prag od 3.000 kWh) {ref(12)}.</td><td data-oznaka="Primjer">Uredba NN 101/2026</td></tr>
</tbody></table>

<h2>Gdje na računu pronaći bitne podatke</h2>
<p>Tri podatka najčešće trebate za prigovor, dostavu očitanja ili razgovor s opskrbljivačem: broj obračunskog mjernog mjesta (OMM), broj brojila i način očitanja.</p>
<figure class="slika-primjer"><img src="/slike/poledina-racuna-hep-opskrba-primjer.png" width="2352" height="1455" loading="lazy" alt="Primjer poleđine računa HEP Opskrbe (Hepi) s označenim brojem obračunskog mjesta (1), brojem brojila (2) i kanalom očitanja (3)">
<figcaption><strong>Primjer poleđine računa HEP Opskrbe (Hepi)</strong> za kupca kategorije kućanstvo, s tarifnim modelom bijelim i mjesečnim daljinskim očitanjem. Označeni su broj obračunskog mjesta (1), broj brojila (2) i kanal očitanja (3). Imena, adresa i brojevi su izmišljeni.</figcaption></figure>
<figure class="slika-primjer"><img src="/slike/obracun-hep-elektra-bez-daljinskog-ocitanja-primjer.png" width="2556" height="555" loading="lazy" alt="Primjer obračuna po mjestu potrošnje HEP Elektre s označenim brojem obračunskog mjesta (1), brojem brojila (2) i načinom očitanja, očitano ili procijenjeno (3)">
<figcaption><strong>Primjer obračuna po mjestu potrošnje HEP Elektre</strong> za kupca kategorije kućanstvo, s tarifnim modelom bijelim <strong>bez daljinskog očitanja</strong>. Označeni su broj obračunskog mjesta (1), broj brojila (2) i način očitanja (3): uz svako razdoblje piše je li potrošnja očitana ili procijenjena. Kod daljinskog očitanja na računu se umjesto toga navodi kanal očitanja (kao na prethodnom primjeru). Imena, adresa i brojevi su izmišljeni.</figcaption></figure>

<h2>Stavke na računu</h2>
<p>Primjer: bijeli model, mjesečni obračun, cijene koje vrijede od 1. 10. 2026.</p>
<table class="tab-rez kartice-mob"><thead><tr><th>Stavka</th><th>Što je</th><th>Tko određuje</th><th>Kome ide</th></tr></thead><tbody>
{red("Energija VT / NT", f"Cijena same električne energije po tarifi: {f6(EN_VT)} / {f6(EN_NT)} €/kWh do 3.000 kWh po šest mjeseci.", f"Vlada (uredba) {ref(12)}", "Opskrbljivač")}
{red("Solidarna naknada", f"Dodatak na cijenu struje za kućanstva, {f6(SOL)} €/kWh bez PDV-a, za pomoć u opskrbi energijom ugroženim kupcima. Opskrbljivač je jednom mjesečno uplaćuje u državni proračun, gdje su sredstva namjenska za socijalnu skrb {ref(14)}.", f"Uredba o kriterijima za stjecanje statusa ugroženih kupaca energije (NN 95/15) {ref(15)}", "Državni proračun (preko opskrbljivača)")}
{red("Popust na solidarnu naknadu", "Opskrbljivač ga daje kupcu da nadoknadi solidarnu naknadu; u HEP-ovu pojašnjenju računa oba su iznosa jednaka pa je neto učinak nula " + ref(14) + ".", "HEP (pojašnjenje računa za kućanstva, 2024.)", "–")}
{red("Naknada za OIE", f"{f6(OIE)} €/kWh za poticanje obnovljivih izvora; plaćaju svi kupci.", f"Vlada: Odluka o naknadi za OIE i visokoučinkovitu kogeneraciju (izmjena NN 24/2024) {ref(16)}", "Sustav poticanja OIE")}
{red("Opskrbna naknada", f"0,982 €/mj, mjesečna naknada opskrbljivača. Iznos je s primjera računa HEP Opskrbe (Hepi); kod drugih opskrbljivača može biti drukčiji.", "Primjer računa HEP Opskrbe; HEP Elektra: Tarifne stavke za kućanstvo " + ref(10), "Opskrbljivač")}
{red("Distribucija VT / NT", f"Korištenje distribucijske mreže: {f6(DIS_VT)} / {f6(DIS_NT)} €/kWh.", f"HERA {ref(17)}", "HEP-ODS")}
{red("Prijenos VT / NT", f"Korištenje prijenosne mreže: {f6(PRI_VT)} / {f6(PRI_NT)} €/kWh.", f"HERA {ref(17)}", "HOPS")}
{red("Naknada za mjernu uslugu", "1,983 €/mj za obračunsko mjerno mjesto.", f"HERA {ref(17)}", "HEP-ODS")}
{red("PDV 13 %", "Porez na ukupan iznos stavki.", "Država", "Državni proračun")}
</tbody></table>

<div class="kutija neovisnost"><h4><svg class="ikona" aria-hidden="true"><use href="#i-info"/></svg> Jedinstveni i odvojeni račun</h4>
<p>Jedinstveni račun izdaje opskrbljivač i sadrži trošak opskrbe te naknade za korištenje prijenosne i distribucijske mreže. Kod odvojenih računa opskrbljivač izdaje račun za opskrbu, a operator sustava račun za naknadu za korištenje mreže {ref(6)}.</p></div>

<h2>Koliko je u računu energije, a koliko ostalog</h2>
<div class="ploca">{udio_svg()}<div class="legenda">{leg}</div>
<p class="bilj">Primjer računa za {v} kWh više i {n} kWh niže tarife ({eur(uk)} € bez PDV-a, {eur(ukup)} € s PDV-om): energija je oko {round(en / ukup * 100)} % iznosa, a ostalo su regulirane stavke, naknade i porez. Zato opskrbljivač utječe na manji dio računa.</p></div>
<p class="bilj">Izvori: {ref(1, 6, 10, 12, 14, 15, 16, 17)}.</p>

<h2>Što propisi kažu i što provjeriti</h2>
'''
zapisi('tumacenje-racuna', dio_uvod + nova + dio_kutije)
print('ok')
