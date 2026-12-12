# Generira sadržaj stranice "Plaćamo li skupo struju?" (python3 alati/gen_prije.py, zatim node build.js)
# Iste konstante kao u public/prije.js.
import os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'izvor', 'sadrzaj', 'placamo-li-skupo-struju.html')
R = 7.5345
# prije 1. 4. 2022. (kn/kWh, bez PDV-a): opskrba + prijenos + distribucija
P = dict(VT=0.84, NT=0.41, JT=0.77, FEE=17.40, OIE=0.105)
# 2026. (€/kWh, bez PDV-a)
N = dict(VT=0.097189+0.021256+0.044446, NT=0.047688+0.008175+0.020514, JT=0.091324+0.014716+0.037608,
         FEE=0.982+1.983, OIE=0.013239, EN=dict(VT=0.097189, NT=0.047688, JT=0.091324))

def r2(x): return round(x + 1e-9, 2)
def fmt(x, d=2):
    s = f"{abs(x):,.{d}f}".replace(',', 'X').replace('.', ',').replace('X', '.')
    return ('−' if x < 0 else '') + s
def prije(model, v, n, mj=1):
    k = v + n if model == 'bijeli' else v
    en = (v*P['VT'] + n*P['NT']) if model == 'bijeli' else v*P['JT']
    base = en + mj*P['FEE'] + k*P['OIE']
    return base*1.13            # kn
def sada(model, v, n, mj=1):
    k = v + n
    en = (v*N['VT'] + n*N['NT']) if model == 'bijeli' else v*N['JT']
    base = en + mj*N['FEE'] + k*N['OIE']
    if mj == 6 and k > 3000:
        vis = k - 3000
        vv = round(vis*v/k) if model == 'bijeli' else vis
        vn = vis - vv
        base += 0.35*(vv*N['EN']['VT'] + vn*N['EN']['NT']) if model == 'bijeli' else 0.35*vis*N['EN']['JT']
    return base*1.13            # €

PRIM = [
  ('100 kWh mjesečno, bijeli model', 'bijeli', 65, 35, 1),
  ('260 kWh mjesečno, bijeli model', 'bijeli', 169, 91, 1),
  ('260 kWh mjesečno, plavi model', 'plavi', 260, 0, 1),
  ('3.600 kWh u šest mjeseci, bijeli model', 'bijeli', 2340, 1260, 6),
]
PL_PROS = (7607/R, 1542)   # prosječna neto plaća: 3/2022 (€ preračunato), 2026
def ref(*n): return ''.join(f'<a class="iz" href="/izvori/#iz{i}">[{i}]</a>' for i in n)

kart = ''
for naz, m, v, n, mj in PRIM:
    a_kn = prije(m, v, n, mj); a = r2(a_kn/R); b = r2(sada(m, v, n, mj))
    d = r2(b - a); pc = d/a*100
    ma, mb = a/mj, b/mj
    udio_a = ma/PL_PROS[0]*100; udio_b = mb/PL_PROS[1]*100
    print(naz, a, b, d, round(pc,1), round(a_kn,2), round(udio_a,2), round(udio_b,2))
    kart += f'''<div class="kartica-usp"><h3>{naz}</h3>
<table class="tab-rez kartice-mob"><tbody>
<tr><th scope="row">Prije poskupljenja (do 31. 3. 2022.)</th><td class="d">{fmt(a)} € <span class="siva">({fmt(a_kn)} kn)</span></td></tr>
<tr><th scope="row">Danas (cijene od 1. 10. 2026.)</th><td class="d">{fmt(b)} €</td></tr>
<tr class="zb"><th scope="row">Razlika</th><td class="d">+{fmt(d)} € (+{fmt(pc,1)} %)</td></tr>
<tr><th scope="row">Udio u prosječnoj neto plaći, tada</th><td class="d">{fmt(udio_a)} %</td></tr>
<tr><th scope="row">Udio u prosječnoj neto plaći, danas</th><td class="d">{fmt(udio_b)} %</td></tr>
</tbody></table>
{'<p class="bilj">Za šestomjesečni obračun udio je izračunan na mjesečni prosjek računa. Uključen je prag od 3.000 kWh (<span class="oznaka-nase">naše tumačenje</span>).</p>' if mj == 6 else ''}</div>
'''

html = f'''<p>Je li struja danas skuplja nego prije? Ovdje usporedbu radimo na dva načina: <strong>koliko je cijena porasla</strong> i <strong>koliki dio plaće račun čini</strong> danas u odnosu na vrijeme prije poskupljenja. Cijene HEP Elektre za kućanstva vrijedile su nepromijenjene od 1. 1. 2019. do 31. 3. 2022. {ref(21,22)}, pa to razdoblje uzimamo kao „prije poskupljenja“.</p>

<div class="kutija upozorenje"><h4><svg class="ikona" aria-hidden="true"><use href="#i-info"/></svg> Što je u ovoj usporedbi, a što nije</h4>
<p>Uspoređujemo <strong>jedinične cijene i naknade na računu</strong> (energija, prijenos, distribucija, opskrbna i mjerna naknada, naknada za OIE, PDV 13 %). Ne uspoređujemo potrošnju ni ostale troškove kućanstva. Raspodjelu potrošnje 65 % u višoj i 35 % u nižoj tarifi uzimamo kao <span class="oznaka-nase">našu pretpostavku</span>; stvarna raspodjela ovisi o Vašem kućanstvu. Kune su preračunate po tečaju 7,5345.</p></div>

<h2>Cijene prije poskupljenja i danas</h2>
<table class="tab-rez kartice-mob"><thead><tr><th>Stavka (bez PDV-a)</th><th class="d">Do 31. 3. 2022.</th><th class="d">Od 1. 10. 2026.</th></tr></thead><tbody>
<tr><td>Bijeli, viša tarifa (energija + prijenos + distribucija)</td><td class="d" data-oznaka="Do 31. 3. 2022.">0,84 kn/kWh<br><span class="siva">{fmt(P['VT']/R,4)} €</span></td><td class="d" data-oznaka="Od 1. 10. 2026.">{fmt(N['VT'],4)} €/kWh</td></tr>
<tr><td>Bijeli, niža tarifa</td><td class="d" data-oznaka="Do 31. 3. 2022.">0,41 kn/kWh<br><span class="siva">{fmt(P['NT']/R,4)} €</span></td><td class="d" data-oznaka="Od 1. 10. 2026.">{fmt(N['NT'],4)} €/kWh</td></tr>
<tr><td>Plavi, jedna tarifa</td><td class="d" data-oznaka="Do 31. 3. 2022.">0,77 kn/kWh<br><span class="siva">{fmt(P['JT']/R,4)} €</span></td><td class="d" data-oznaka="Od 1. 10. 2026.">{fmt(N['JT'],4)} €/kWh</td></tr>
<tr><td>Opskrbna i mjerna naknada</td><td class="d" data-oznaka="Do 31. 3. 2022.">17,40 kn/mj.<br><span class="siva">{fmt(P['FEE']/R,3)} €</span></td><td class="d" data-oznaka="Od 1. 10. 2026.">{fmt(N['FEE'],3)} €/mj.</td></tr>
<tr><td>Naknada za obnovljive izvore (OIE)</td><td class="d" data-oznaka="Do 31. 3. 2022.">0,105 kn/kWh<br><span class="siva">{fmt(P['OIE']/R,4)} €</span></td><td class="d" data-oznaka="Od 1. 10. 2026.">{fmt(N['OIE'],4)} €/kWh</td></tr>
</tbody></table>
<p class="bilj">Cijene prije 1. 4. 2022.: HEP Elektra {ref(21)}, tarifne stavke za distribuciju {ref(22)} i prijenos {ref(23)}; cijenu plavog modela (0,77 kn/kWh bez PDV-a) potvrđuje i izvješće Novog lista {ref(24)}. Dio cijene energije u kunama izveden je iz zbroja stavki (<span class="oznaka-nase">naš izračun</span>). Cijene 2026.: Uredba NN 101/2026 i HERA {ref(12,17)}. Solidarna naknada nije uključena jer je prema HEP-u pokrivena popustom {ref(14)}.</p>

<h2>Četiri primjera</h2>
<div class="kartice-usp">{kart}</div>

<h2>Plaće prije i danas</h2>
<table class="tab-rez kartice-mob"><thead><tr><th>Neto plaća mjesečno</th><th class="d">2019.</th><th class="d">Ožujak 2022.</th><th class="d">2026.</th></tr></thead><tbody>
<tr><td>Prosječna</td><td class="d" data-oznaka="2019.">856,99 €</td><td class="d" data-oznaka="Ožujak 2022.">1.009,62 €</td><td class="d" data-oznaka="2026.">1.542 €</td></tr>
<tr><td>Medijalna</td><td class="d" data-oznaka="2019.">739,13 €</td><td class="d" data-oznaka="Ožujak 2022.">843,06 €</td><td class="d" data-oznaka="2026.">1.324 €</td></tr>
<tr><td>Minimalna</td><td class="d" data-oznaka="2019.">398,17 €</td><td class="d" data-oznaka="Ožujak 2022.">497,71 €</td><td class="d" data-oznaka="2026.">oko 810 €</td></tr>
</tbody></table>
<p class="bilj">Izvor za ožujak 2022.: DZS {ref(25)} (7.607 kn prosječna, 6.352 kn medijalna), preračunato po tečaju 7,5345. Iznosi za 2026. približni su; minimalna neto plaća 2026. <span class="oznaka-nase">naša procjena</span> prema bruto iznosu. Provjerite aktualne podatke DZS-a.</p>

<h2>Kratki zaključak</h2>
<p>U ovim primjerima račun je u eurima viši za otprilike trećinu do dvije petine, dok su plaće od ožujka 2022. porasle više nego što je porasla cijena struje. Zato je udio računa u prosječnoj neto plaći u ovim primjerima danas manji nego prije poskupljenja. Za osobe s minimalnom plaćom ili većom potrošnjom slika može biti drukčija, pa niže možete izračunati vlastiti primjer.</p>

<div id="prije-kalk" class="alat"></div>
<div id="prije-uplatnica" class="alat"></div>

<div class="kutija"><h4><svg class="ikona" aria-hidden="true"><use href="#i-info"/></svg> Napomena</h4>
<p>Ovo je informativni izračun, a ne račun ni službena uplatnica. Stvarni iznos ovisi o Vašem računu, tarifnom modelu i opskrbljivaču. Sve se računa u Vašem pregledniku; ništa se ne šalje niti sprema.</p></div>
'''
open(OUT, 'w', encoding='utf8').write(html)
