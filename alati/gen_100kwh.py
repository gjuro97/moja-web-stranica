# Generira izvor/sadrzaj/koliko-kosta-100-kwh.html iz cijena u public/alati.js (jedan izvor cijena).
# Pokrenuti nakon svake promjene cijena u alati.js, zatim node build.js.
import re, os
from decimal import Decimal as D, ROUND_HALF_UP
KORIJEN = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
js = open(os.path.join(KORIJEN, 'public', 'alati.js'), encoding='utf-8').read()
blok = js[js.index('var CIJENE = {'):js.index('};', js.index('var CIJENE = {'))]
def tri(k):
    m = re.search(k + r':\s*\{\s*JT:\s*([\d.]+),\s*VT:\s*([\d.]+),\s*NT:\s*([\d.]+)', blok); return dict(zip(('JT', 'VT', 'NT'), map(float, m.groups())))
def jedan(k): return float(re.search(k + r':\s*([\d.]+)', blok).group(1))
def tekst(k): return re.search(k + r":\s*'([^']+)'", blok).group(1)
EN, DIS, PRI = tri('EN'), tri('DIS'), tri('PRI')
OIE, SOL, OPSK, MJ, PDV, UV = jedan('OIE'), jedan('SOL'), jedan('OPSK'), jedan('MJ'), jedan('PDV'), jedan('UVECANJE')
od, do = tekst('vrijediOd'), tekst('vrijediDo')
def hrd(iso): g, m, d = iso.split('-'); return f'{int(d)}. {int(m)}. {g}.'
def r2(x): return float(D(repr(x)).quantize(D('0.01'), rounding=ROUND_HALF_UP))
def e(x, n=2): s = f'{x:,.{n}f}'; return s.replace(',', 'X').replace('.', ',').replace('X', '.')
def iz(*n): return ''.join(f'<a class="iz" href="/izvori/#iz{i}">[{i}]</a>' for i in n)

def stavke(model, v, n, u=1.0):
    r = []
    if model == 'plavi':
        r += [('Energija', f'{v} kWh × {e(EN["JT"]*u, 6)}', r2(v*EN['JT']*u), iz(12))]
        r += [('Distribucija', f'{v} kWh × {e(DIS["JT"], 6)}', r2(v*DIS['JT']), iz(17)), ('Prijenos', f'{v} kWh × {e(PRI["JT"], 6)}', r2(v*PRI['JT']), iz(17))]
    else:
        r += [('Energija, viša tarifa', f'{v} kWh × {e(EN["VT"]*u, 6)}', r2(v*EN['VT']*u), iz(12)), ('Energija, niža tarifa', f'{n} kWh × {e(EN["NT"]*u, 6)}', r2(n*EN['NT']*u), iz(12))]
        r += [('Distribucija, VT', f'{v} kWh × {e(DIS["VT"], 6)}', r2(v*DIS['VT']), iz(17)), ('Distribucija, NT', f'{n} kWh × {e(DIS["NT"], 6)}', r2(n*DIS['NT']), iz(17)),
              ('Prijenos, VT', f'{v} kWh × {e(PRI["VT"], 6)}', r2(v*PRI['VT']), iz(17)), ('Prijenos, NT', f'{n} kWh × {e(PRI["NT"], 6)}', r2(n*PRI['NT']), iz(17))]
    sol = r2((v+n)*SOL)
    r += [('Naknada za OIE', f'{v+n} kWh × {e(OIE, 6)}', r2((v+n)*OIE), iz(16)), ('Solidarna naknada', f'{v+n} kWh × {e(SOL, 6)}', sol, iz(14, 15)), ('Popust na solidarnu naknadu', 'jednak solidarnoj naknadi', -sol, iz(14))]
    bez = r2(sum(x[2] for x in r)); pdv = r2(bez*PDV)
    return r, bez, pdv, r2(bez+pdv)

pl = stavke('plavi', 100, 0); bi = stavke('bijeli', 65, 35); plp = stavke('plavi', 100, 0, UV)
fix_bez = r2(r2(OPSK) + r2(MJ)); fix = r2(fix_bez*(1+PDV))
mj_pl = r2(r2(pl[1] + fix_bez) * (1+PDV)); mj_bi = r2(r2(bi[1] + fix_bez) * (1+PDV))
kwh_pl = (EN['JT']+DIS['JT']+PRI['JT']+OIE)*(1+PDV); kwh_vt = (EN['VT']+DIS['VT']+PRI['VT']+OIE)*(1+PDV); kwh_nt = (EN['NT']+DIS['NT']+PRI['NT']+OIE)*(1+PDV)

# Napomena "Cijena energije nije isto što i cijena struje" (isti tekst računa i alati.js iz istih cijena)
p300 = stavke('plavi', 300, 0)
uk300 = r2(r2(p300[1] + fix_bez) * (1 + PDV))
NAPOMENA = f'''<div class="kutija upozorenje napomena-cijena"><h4><svg class="ikona" aria-hidden="true"><use href="#i-info"/></svg> Cijena energije nije isto što i cijena struje</h4>
          <p>Kad se kaže da struja košta toliko eura po kWh, obično se misli samo na energiju, jednu od stavki računa. Za plavi model energija stoji {e(EN["JT"], 3)} €/kWh, a s mrežarinom, naknadom za obnovljive izvore i PDV-om jedan kWh stoji {e(kwh_pl, 3)} €. Uz to se svaki mjesec plaćaju opskrbna i mjerna naknada ({e(fix)} € s PDV-om). Zato 300 kWh u jednom mjesecu ne košta samo {e(r2(300*EN["JT"]))} € (koliko stoji energija), nego {e(uk300)} €. Kad uspoređujete cijene, provjerite uspoređujete li samo energiju ili ukupan iznos na računu.</p></div>'''

def tablica(s):
    r, bez, pdv, uk = s
    t = '<div class="tab-omot"><table class="tab-rez racun-stavke"><thead><tr><th>Stavka i formula (bez PDV-a)</th><th class="d">€</th></tr></thead><tbody>'
    t += ''.join(f'<tr><td>{a} {z}<small class="formula">{f}</small></td><td class="d">{e(i)}</td></tr>' for a, f, i, z in r)
    t += f'<tr class="zb"><td>Ukupno bez PDV-a</td><td class="d">{e(bez)}</td></tr><tr><td>PDV {int(PDV*100)} %<small class="formula">{e(bez)} × {e(PDV)}</small></td><td class="d">{e(pdv)}</td></tr>'
    t += f'<tr class="uk"><td>100 kWh s PDV-om</td><td class="d">{e(uk)} €</td></tr></tbody></table></div>'
    return t

html = f'''          <div class="kutija savjet">
            <h4><svg class="ikona" aria-hidden="true"><use href="#i-bulb"/></svg> Kratki odgovor</h4>
            <p>Za kućanstvo s plavim modelom (jedna tarifa) <strong>100 kWh košta {e(pl[3])} € s PDV-om</strong>. U to su uključeni energija, mrežarina i naknade koje ovise o potrošnji. Cijene vrijede od {hrd(od)} do {hrd(do)}</p>
            <p>Uz to se svaki mjesec plaćaju opskrbna naknada i naknada za mjernu uslugu, ukupno <strong>{e(fix)} € s PDV-om</strong>. Račun za mjesec u kojem ste potrošili 100 kWh zato iznosi oko <strong>{e(mj_pl)} €</strong>.</p>
          </div>

          <div class="rokovi rokovi-mali">
            <div class="rok"><span class="rok-broj">{e(pl[3])}<small>€</small></span><span class="rok-opis">100 kWh, plavi model</span><span class="rok-izvor">s PDV-om</span></div>
            <div class="rok"><span class="rok-broj">{e(bi[3])}<small>€</small></span><span class="rok-opis">100 kWh, bijeli model (65 % VT)</span><span class="rok-izvor">s PDV-om</span></div>
            <div class="rok"><span class="rok-broj">{e(plp[3])}<small>€</small></span><span class="rok-opis">100 kWh iznad praga od 3.000 kWh</span><span class="rok-izvor">plavi model</span></div>
          </div>

          <h3 class="podnaslov-teme">Cijena jednog kWh</h3>
          <table class="tab-rez"><thead><tr><th>Model i tarifa</th><th class="d">€/kWh s PDV-om</th></tr></thead><tbody>
            <tr><td>Plavi model (jedna tarifa)</td><td class="d">{e(kwh_pl, 4)}</td></tr>
            <tr><td>Bijeli model, viša tarifa</td><td class="d">{e(kwh_vt, 4)}</td></tr>
            <tr><td>Bijeli model, niža tarifa</td><td class="d">{e(kwh_nt, 4)}</td></tr>
          </tbody></table>
          <p class="bilj">Zbroj energije, distribucije, prijenosa i naknade za OIE po kWh, uvećan za PDV {iz(12, 16, 17)}. Mjesečne naknade nisu uključene jer ne ovise o potrošnji.</p>

          {NAPOMENA}

          <h3 class="podnaslov-teme">Kako je izračunato</h3>
          <p class="bilj">Otvorite primjer koji vas zanima.</p>
          <details class="racun-detalji"><summary>Plavi model: 100 kWh</summary>
          {tablica(pl)}
          </details>

          <details class="racun-detalji"><summary>Bijeli model: 65 kWh u višoj i 35 kWh u nižoj tarifi</summary>
          {tablica(bi)}
          <p class="bilj">Raspodjela 65 % / 35 % je <span class="oznaka-nase">naša pretpostavka</span>; stvarna ovisi o kućanstvu. Koji Vam se model isplati, izračunajte u alatu <a href="/bijeli-ili-plavi-model/">Bijeli ili plavi model</a>.</p>
          </details>

          <details class="racun-detalji"><summary>Iznad praga od 3.000 kWh u šest mjeseci</summary>
          <p>Potrošnja iznad 3.000 kWh u šest mjeseci obračunava se s energijom skupljom 35 %, a mrežarina i naknade ostaju iste {iz(12, 13)}. Tada 100 kWh po plavom modelu košta {e(plp[3])} € s PDV-om.</p>
          {tablica(plp)}
          </details>

          <h3 class="podnaslov-teme">Mjesečne naknade</h3>
          <table class="tab-rez"><thead><tr><th>Naknada</th><th class="d">€/mj. bez PDV-a</th></tr></thead><tbody>
            <tr><td>Opskrbna naknada <span class="oznaka-nase">s primjera računa</span></td><td class="d">{e(OPSK, 3)}</td></tr>
            <tr><td>Naknada za mjernu uslugu {iz(17)}</td><td class="d">{e(MJ, 3)}</td></tr>
            <tr class="zb"><td>Ukupno s PDV-om</td><td class="d">{e(fix)} €</td></tr>
          </tbody></table>
          <p class="bilj">Opskrbna naknada preuzeta je s primjera računa; kod drugih opskrbljivača može biti drukčija (tema <a href="/tumacenje-racuna/">Kako čitati račun za struju</a>).</p>

          <div class="kutija upozorenje">
            <h4><svg class="ikona" aria-hidden="true"><use href="#i-warn"/></svg> Važno je znati</h4>
            <p>Cijene vrijede od {hrd(od)} do {hrd(do)} Iznosi su zaokruženi na cent po stavci, kao na računu, pa se mogu razlikovati za koji cent. Za svoju potrošnju i broj mjeseci koristite <a href="/informativni-izracun/">informativni izračun</a>.</p>
          </div>

          <div class="dokumenti">
            <span class="dokumenti-naslov"><svg class="ikona" aria-hidden="true"><use href="#i-doc"/></svg> Izračunajte za sebe</span>
            <a class="cip" href="/informativni-izracun/">Informativni izračun <svg class="ikona" aria-hidden="true"><use href="#i-arrow"/></svg></a>
            <a class="cip" href="/cijene-struje/">Cijene kroz godine <svg class="ikona" aria-hidden="true"><use href="#i-arrow"/></svg></a>
          </div>
'''
open(os.path.join(KORIJEN, 'izvor', 'sadrzaj', 'koliko-kosta-100-kwh.html'), 'w', encoding='utf-8').write(html)
print('100 kWh plavi', e(pl[3]), '| bijeli', e(bi[3]), '| prag', e(plp[3]), '| mjesecno', e(mj_pl), e(mj_bi), '| fiksno', e(fix))
