# Crta primjer računa kućanstva sa sunčanom elektranom (HEP Opskrba, bijeli model, studeni 2026.).
# Iznosi se računaju iz izmišljenih količina po cijenama koje vrijede od 1. 10. 2026. (iste kao u alati.js).
# Izračun je provjeren na stvarnom računu; količine, stanja brojila, broj računa i preplata su izmišljeni.
# Pokretanje: python3 alati/gen_racun_elektrana.py  (treba Playwright i Chrome)
import os, html
from decimal import Decimal as D, ROUND_HALF_UP
OVDJE = os.path.dirname(os.path.abspath(__file__))
SLIKE = os.path.join(OVDJE, '..', 'public', 'slike')
def r2(x): return D(x).quantize(D('0.01'), ROUND_HALF_UP)
def k(x): return f'{x:.2f}'.replace('.', ',')
EN_VT, EN_NT = D('0.097189'), D('0.047688'); DIS_NT, PRI_NT = D('0.020514'), D('0.008175')
DIS_VT, PRI_VT = D('0.044446'), D('0.021256'); OIE, SOL, MJ, OPSK = D('0.013239'), D('0.003982'), D('1.983'), D('0.982')
OTK_VT = (D('0.8') * EN_VT).quantize(D('0.000001'), ROUND_HALF_UP)       # 0,077751
POT_VT, POT_NT, PRO_VT, PRO_NT = 195, 105, 320, 0                         # omjer potrošnje VT/NT 65/35
NV, NN = POT_VT - PRO_VT, POT_NT - PRO_NT                                 # -125, 105
nt = r2(NN * EN_NT); sol = r2(NN * SOL); oie = r2(NN * OIE); ops = r2(OPSK)
opskrba = nt + sol + oie + ops - sol
dis = r2(NN * DIS_NT); pri = r2(NN * PRI_NT); mj = r2(MJ)
mreza = dis + mj + pri
osn = opskrba + mreza; pdv = r2(osn * D('0.13')); ukupno = osn + pdv
otkup = r2(-NV * OTK_VT)
STANJE = {'31.10.2026': (2000, 2000, 1000, 1000), '01.11.2026': (2000, 2000, 1000, 1000)}
STANJE['30.11.2026'] = (2000 + POT_VT, 2000 + PRO_VT, 1000 + POT_NT, 1000 + PRO_NT)

def red(opis, kol, iznos='', kl='cr', br=''):
    b = f'<span class="br">{br}</span>' if br else ''
    return f'<tr class="{kl}"><td>{opis}{b}</td><td class="b">{kol}</td><td class="b">{iznos}</td></tr>'

obracun = f'''<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="racun_elektrana.css"></head><body>
<div class="zaglavlje">IME PREZIME - MJESTO, ULICA<br>Broj obračunskog mjesta: 0123456789</div>
<div class="red"><div class="stup">
<div class="traka"><h2>OBRAČUN OPSKRBE</h2><span>Model: HEPI bijeli</span></div><table>
<tr><th>01.11.2026 - 30.11.2026</th><td class="b">Količina</td><td class="b">€</td></tr>
{red('viša tarifa po ' + str(OTK_VT).replace('.', ',') + ' EUR/kWh', NV, '0,00', 'cr ozn-red', '2')}
{red('niža tarifa po 0,047688 EUR/kWh', NN, k(nt))}
{red('viša tarifa - potrošnja', POT_VT, '', 'cr ozn-red', '1')}
{red('niža tarifa - potrošnja', POT_NT, '', 'cr ozn-red')}
{red('viša tarifa - proizvodnja', PRO_VT, '', 'cr ozn-red')}
{red('niža tarifa - proizvodnja', PRO_NT, '', 'cr ozn-red')}
{red('solidarna naknada po 0,003982 EUR/kWh', NN, k(sol))}
{red('obnovljivi izvori po 0,013239 EUR/kWh', NN, k(oie))}
{red('opskrbna naknada po 0,982 EUR/mjesec', 1, k(ops))}
{red('popust na solidarnu naknadu', 1, '-' + k(sol), 'pun')}
{red('Ukupan iznos za opskrbu', '', k(opskrba), 'uk')}
</table></div><div class="stup">
<div class="traka obla"><h2>OBRAČUN MREŽE</h2><span>tarifni model:&nbsp; E-K-N-BIJ1</span></div><table>
<tr><th>01.11.2026 - 30.11.2026</th><td class="b">Količina</td><td class="b">€</td></tr>
{red('distribucija - viša tarifa po 0,044446 EUR/kWh', NV, '0,00', 'cr ozn-red', '3')}
{red('distribucija - niža tarifa po 0,020514 EUR/kWh', NN, k(dis))}
{red('naknada za mjernu uslugu (br.mjeseci) po 1,983 EUR', 1, k(mj))}
{red('prijenos - viša tarifa po 0,021256 EUR/kWh', NV, '0,00', 'cr ozn-red')}
{red('prijenos - niža tarifa po 0,008175 EUR/kWh', NN, k(pri), 'pun')}
{red('Ukupan iznos za korištenje mreže', '', k(mreza), 'uk')}
</table></div></div>
<div class="razmak"></div>
<div class="red"><div class="stup" style="flex:.36">
<div class="traka"><h2>UPLATE</h2></div><table>
<tr><td>Datum&nbsp; uplate</td><td class="b">€</td></tr>
<tr class="pun ozn-red"><td>30.11.2026<span class="br">4</span></td><td class="b">{k(otkup)}</td></tr>
<tr class="uk"><td>Ukupno uplate</td><td class="b">{k(otkup)}</td></tr></table></div>
<div class="stup"><div class="traka obla"><h2>OČITANJA U RAZDOBLJU:&nbsp;&nbsp; 31.10.2026. - 30.11.2026.</h2><span>Brojilo: proizvodnja</span></div><table>
<tr><td>Datum</td><td>Kanal</td><td class="b">Viša tarifa</td><td class="b">Viša tarifa -</td><td class="b">Niža tarifa</td><td class="b">Niža tarifa -</td></tr>
''' + ''.join(f'<tr class="{"cr" if d != "31.10.2026" else ""}"><td>{d}</td><td>Daljinsko</td>' + ''.join(f'<td class="b">{v},00</td>' for v in STANJE[d]) + '</tr>'
              for d in ['30.11.2026', '01.11.2026', '31.10.2026']) + '''</table></div></div></body></html>'''

sazetak = f'''<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="racun_elektrana.css"></head><body>
<div class="red"><div class="stup okvir" style="min-height:250px"><table class="sazetak">
<tr><td>Ukupni iznos za opskrbu</td><td class="b">{k(opskrba)} €</td></tr>
<tr style="border-bottom:1.5px solid #111"><td>Ukupni iznos za korištenje mreže i usluga</td><td class="b">{k(mreza)} €</td></tr>
<tr><td>PDV 13%&nbsp; (osnovica: {k(osn)})</td><td class="b">{k(pdv)} €</td></tr></table></div>
<div class="stup okvir veliki" style="flex:.62;min-height:250px"><h3>Ukupni iznos računa za 11/2026</h3><div class="iznos">{k(ukupno)} €</div>
<p>Broj računa:&nbsp; 0123456789-123456-1<br>Model: HEPI bijeli</p></div></div>
<div class="red" style="margin-top:22px"><div class="stup hvala">Hvala Vam!<br>Na dan izdavanja ovog računa ne morate platiti ništa.<br>Zato je uplatnica prazna.</div>
<div class="stup okvir preplata" style="flex:.62"><h3>Vaša preplata</h3><div class="iznos">-100,00 €</div></div></div>
<div class="otkup">• OTKUP: U studenom smo od Vas otkupili {-NV} kWh električne energije - za {k(otkup)} eura.<span class="br">5</span></div>
</body></html>'''

if __name__ == '__main__':
    from playwright.sync_api import sync_playwright
    for ime, sad in [('racun-elektrana-obracun-primjer', obracun), ('racun-elektrana-sazetak-primjer', sazetak)]:
        open(os.path.join(OVDJE, '_tmp_' + ime + '.html'), 'w', encoding='utf-8').write(sad)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/opt/google/chrome/chrome')
        pg = b.new_page(viewport={'width': 1176, 'height': 400}, device_scale_factor=2)
        for ime in ['racun-elektrana-obracun-primjer', 'racun-elektrana-sazetak-primjer']:
            f = os.path.join(OVDJE, '_tmp_' + ime + '.html')
            pg.goto('file://' + f); pg.wait_for_timeout(150)
            pg.screenshot(path=os.path.join(SLIKE, ime + '.png'), full_page=True)
            os.remove(f)
        b.close()
    print('ukupno', k(ukupno), 'otkup', k(otkup), 'opskrba', k(opskrba), 'mreža', k(mreza))
