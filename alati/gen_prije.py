# Generira sadržaj stranice "Plaćamo li skupo struju?" (python3 alati/gen_prije.py, zatim node build.js)
# Iste konstante kao u public/prije.js.
import os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'izvor', 'sadrzaj', 'placamo-li-skupo-struju.html')
R = 7.5345
# do 31. 3. 2022. (kn)
O = dict(VT=0.49, NT=0.24, FEE=7.40, pVT=0.11, pNT=0.05, dVT=0.24, dNT=0.12, MJ=10.00, OIE=0.105, SOL=0.03)
# 2026. (€)
N = dict(VT=0.097189, NT=0.047688, FEE=0.982, pVT=0.021256, pNT=0.008175, dVT=0.044446, dNT=0.020514, MJ=1.983, OIE=0.013239,
         JT=0.091324, pJT=0.014716, dJT=0.037608)
vt_o, nt_o, jt_o, fee_o = 0.84 / R, 0.41 / R, 0.77 / R, 17.40 / R
vt_n = N['VT'] + N['pVT'] + N['dVT']; nt_n = N['NT'] + N['pNT'] + N['dNT']; jt_n = N['JT'] + N['pJT'] + N['dJT']; fee_n = N['FEE'] + N['MJ']
oie_o, oie_n = O['OIE'] / R, N['OIE']

def fm(x, d=2):
    s = f"{abs(x):,.{d}f}".replace(',', 'X').replace('.', ',').replace('X', '.')
    return ('−' if x < 0 else '') + s
def pc(a, b):
    v = (b / a - 1) * 100
    return ('+' if v > 0 else '−') + fm(abs(v), 1) + ' %'
def ref(*n): return ''.join(f'<a class="iz" href="/izvori/#iz{i}">[{i}]</a>' for i in n)

W19 = (856.99, 739.13, 398.17); W22 = (7607 / R, 6352 / R, 3750 / R); W26 = (1542, 1324, 810)
WN = ('Prosječna neto plaća', 'Medijalna neto plaća', 'Minimalna neto plaća (približno)')

def kartica(br, naslov, sub, model, v, n, mj, napomena):
    k = v + n
    r = []   # (naziv, formula, a, b, vrsta)
    if model == 'b':
        r.append(('Električna energija – viša tarifa (VT)', f'{fm(v,0)} kWh × {fm(vt_o,3)} € (do 3/2022.) / {fm(vt_n,3)} € (2026.)', v * vt_o, v * vt_n, 'i'))
        r.append(('Električna energija – niža tarifa (NT)', f'{fm(n,0)} kWh × {fm(nt_o,3)} € / {fm(nt_n,3)} €', n * nt_o, n * nt_n, 'i'))
        e_o, e_n = v * vt_o + n * nt_o, v * vt_n + n * nt_n
    else:
        r.append(('Električna energija i mreža – jedinstvena tarifa', f'{fm(v,0)} kWh × {fm(jt_o,3)} € (do 3/2022.) / {fm(jt_n,3)} € (2026.)', v * jt_o, v * jt_n, 'i'))
        e_o, e_n = v * jt_o, v * jt_n
    dop = 0
    if mj == 6:
        dv = 0.35 * 390 * N['VT']; dn = 0.35 * 210 * N['NT']; dop = dv + dn
        r.append(('Doplata iznad praga – VT (+35 % na cijenu energije)', f'390 kWh × {fm(0.35*N["VT"],3)} € (prije praga nije bilo)', 0, dv, 'i'))
        r.append(('Doplata iznad praga – NT (+35 % na cijenu energije)', f'210 kWh × {fm(0.35*N["NT"],3)} €', 0, dn, 'i'))
    r.append(('Naknada za obračunsko mjerno mjesto i opskrbu', f'{mj} mj. × {fm(fee_o,3)} € / {fm(fee_n,3)} €', mj * fee_o, mj * fee_n, 'i'))
    s_o, s_n = e_o + mj * fee_o, e_n + dop + mj * fee_n
    r.append(('Iznos za električnu energiju', '', s_o, s_n, 's'))
    r.append(('Naknada za poticanje proizvodnje iz OIE', f'{fm(k,0)} kWh × {fm(oie_o,3)} € / {fm(oie_n,3)} €', k * oie_o, k * oie_n, 'i'))
    b_o, b_n = s_o + k * oie_o, s_n + k * oie_n
    r.append(('Porezna osnovica', '', b_o, b_n, 's'))
    r.append(('PDV 13 %', '', b_o * .13, b_n * .13, 'i'))
    t_o, t_n = b_o * 1.13, b_n * 1.13
    r.append(('UKUPNO ZA 6 MJESECI' if mj == 6 else 'UKUPAN IZNOS RAČUNA', '', t_o, t_n, 'u'))
    if mj == 6: r.append(('Prosječno mjesečno', '', t_o / 6, t_n / 6, 's2'))
    tr = ''
    for nz, fo, a, b, vr in r:
        ch = 'novo' if a == 0 else pc(a, b)
        cls = {'s': 'zb', 's2': 'zb', 'u': 'uk'}.get(vr, '')
        nm = nz + (f'<span class="fo">{fo}</span>' if fo else '')
        a_s = '–' if a == 0 else fm(a, 3)
        tr += f'<tr class="{cls}"><td>{nm}</td><td class="d">{a_s}</td><td class="d">{fm(b,3)}</td><td class="d prom{" gr" if ch.startswith("−") else ""}">{ch}</td></tr>'
    mo, mn = t_o / mj, t_n / mj
    ud = ''.join(f'<tr><td>{WN[i]}</td><td class="d">{fm(mo/W19[i]*100)} %</td><td class="d">{fm(mo/W22[i]*100)} %</td><td class="d">{fm(mn/W26[i]*100)} %</td></tr>' for i in range(3))
    a2, b2 = round(t_o, 2), round(t_n, 2); d = round(b2 - a2, 2)
    kn = f'{fm(t_o*R)} kn'
    print(naslov, a2, b2, d, kn)
    return f'''<div class="kartica-pr" id="pr-{br}" role="tabpanel" aria-labelledby="pt-{br}">
<h3><span class="br">{br}</span> {naslov}</h3><p class="bilj">{sub}</p>
<div class="tri"><div><b>{fm(a2)} €</b><span>prije (do 3/2022.)</span></div><div><b>{fm(b2)} €</b><span>sada (2026.)</span></div><div class="raz"><b>+{fm(d)} €</b><span>razlika ({pc(t_o, t_n)})</span></div></div>
<div class="tab-omot"><table class="tab-rez raz-tab"><thead><tr><th>Stavka</th><th class="d">Do 3/2022.</th><th class="d">2026.</th><th class="d">Promjena</th></tr></thead><tbody>{tr}</tbody></table></div>
<div class="tab-omot"><table class="tab-rez udio"><thead><tr><th>Udio računa u plaći</th><th class="d">Plaća 2019.</th><th class="d">Plaća 3/2022.</th><th class="d">Plaća 2026.</th></tr></thead><tbody>{ud}</tbody></table></div>
<p class="bilj">Prije: {kn}{'' if napomena.startswith('(') else '.'} {napomena}</p></div>'''

b6 = 'Bez praga bi isti račun 2026. iznosio 613,421 €; prag dodaje 18,95 € s PDV-om (oko 3 %). Kod mjesečnog obračuna doplata se obračunava nakon šest mjeseci (<span class="oznaka-nase">naše tumačenje</span>). Udjeli u plaći računaju se na prosječni mjesečni iznos (74,10 € prije, 105,40 € sada).'
K = [
 kartica(1, 'Bijeli model, 100 kWh mjesečno', '65 kWh VT + 35 kWh NT, jedan mjesec', 'b', 65, 35, 1, 'Solidarna naknada (0,398 €) u cijelosti je poništena popustom pa je izostavljena.'),
 kartica(2, 'Bijeli model, prosječno kućanstvo (HERA): 260 kWh mjesečno', 'podjela 65 % VT + 35 % NT (<span class="oznaka-nase">naša pretpostavka</span>): 169 kWh VT + 91 kWh NT', 'b', 169, 91, 1, ''),
 kartica(3, 'Plavi model (jednotarifno), 260 kWh mjesečno', 'ista potrošnja kao u primjeru 2, bez podjele na VT i NT', 'p', 260, 0, 1, '(0,77 kn/kWh energija i mreža zajedno + 17,40 kn/mj). Cijena 2026.: 0,091324 + 0,037608 + 0,014716 = 0,143648 €/kWh.'),
 kartica(4, 'Bijeli model iznad praga od 3.000 kWh u šest mjeseci', '600 kWh mjesečno = 3.600 kWh (2.340 VT + 1.260 NT); višak 600 kWh (390 VT + 210 NT)', 'b', 2340, 1260, 6, b6),
]
GUMBI = ['100 kWh, bijeli', '260 kWh, bijeli', '260 kWh, plavi', '3.600 kWh / 6 mj.']
tabovi = '<div class="kartice-tab" role="tablist" aria-label="Primjeri">' + ''.join(
    f'<button type="button" role="tab" id="pt-{i+1}" aria-controls="pr-{i+1}" aria-selected="{"true" if i == 0 else "false"}" data-pr="{i+1}">{g}</button>' for i, g in enumerate(GUMBI)) + '</div>'

def sep(t): return f'<tr class="sek"><td colspan="6">{t}</td></tr>'
def pr_(n, u, kn, eo, en, bold=False):
    return f'<tr class="{"zb" if bold else ""}"><td>{n}</td><td class="c">{u}</td><td class="d">{kn}</td><td class="d">{fm(eo,3)}</td><td class="d">{fm(en,3)}</td><td class="d prom">{pc(eo,en)}</td></tr>'
pt = (sep('Opskrba električnom energijom (opskrbljivač)') + pr_('Električna energija – viša tarifa (VT)', 'kWh', '0,49', O['VT']/R, N['VT']) + pr_('Električna energija – niža tarifa (NT)', 'kWh', '0,24', O['NT']/R, N['NT'])
  + pr_('Naknada za opskrbu', 'mj.', '7,40', O['FEE']/R, N['FEE'])
  + sep('Korištenje prijenosne mreže (HOPS)') + pr_('Prijenos – VT', 'kWh', '0,11', O['pVT']/R, N['pVT']) + pr_('Prijenos – NT', 'kWh', '0,05', O['pNT']/R, N['pNT'])
  + sep('Korištenje distribucijske mreže (HEP ODS)') + pr_('Distribucija – VT', 'kWh', '0,24', O['dVT']/R, N['dVT']) + pr_('Distribucija – NT', 'kWh', '0,12', O['dNT']/R, N['dNT']) + pr_('Naknada za obračunsko mjerno mjesto', 'mj.', '10,00', O['MJ']/R, N['MJ'])
  + sep('Naknade propisane posebnim propisima') + pr_('Naknada za poticanje proizvodnje iz OIE', 'kWh', '0,1050', oie_o, oie_n)
  + f'<tr><td>Solidarna naknada (u 2019. poništena popustom)</td><td class="c">kWh</td><td class="d">0,03</td><td class="d">{fm(O["SOL"]/R,3)}</td><td class="d">–</td><td class="d">–</td></tr>'
  + sep('Zbirne stavke (kako ih prikazuje zbirni dio računa)')
  + pr_('Ukupna cijena kWh – VT (opskrba + prijenos + distribucija)', 'kWh', '0,84', vt_o, vt_n, True) + pr_('Ukupna cijena kWh – NT', 'kWh', '0,41', nt_o, nt_n, True)
  + pr_('Naknada za obračunsko mjerno mjesto i opskrbu', 'mj.', '17,40', fee_o, fee_n, True) + pr_('Plavi model: ukupna cijena kWh (energija + mreža)', 'kWh', '0,77', jt_o, jt_n, True)
  + '<tr><td>PDV</td><td class="c">%</td><td class="d">13 %</td><td class="d">13 %</td><td class="d">13 %</td><td class="d">bez promjene</td></tr>')

wp = [('Prosječna neto plaća', '6.457', '856,99', '7.607', '1.009,62', '1.542', '+79,9 %', '+52,7 %'), ('Medijalna neto plaća', '5.569', '739,13', '6.352', '843,06', '1.324', '+79,1 %', '+57,0 %'), ('Minimalna neto plaća (približno)', '3.000', '398,17', '3.750', '497,71', '≈ 810', '+103,4 %', '+62,7 %')]
# Opcija A: iznosi u eurima, kune manjim slovima ispod; stupci rasta na mobitelu idu u zasebnu malu tablicu
wt = ''.join(f'<tr><td>{r[0]}</td><td class="d">{r[2]}<small class="kn">{r[1]} kn</small></td><td class="d">{r[4]}<small class="kn">{r[3]} kn</small></td><td class="d">{r[5]}</td><td class="d sir">{r[6]}</td><td class="d sir">{r[7]}</td></tr>' for r in wp)
wr = ''.join(f'<tr><td>{r[0]}</td><td class="d">{r[6]}</td><td class="d">{r[7]}</td></tr>' for r in wp)
def tr_(l, w, st, v): return f'<div class="trk"><span class="trk-l">{l}</span><span class="trk-t"><i class="{st}" style="width:{w:.1f}%"></i></span><span class="trk-v">{v}</span></div>'
trake = ('<div class="trake">' + tr_('Račun 100 kWh (Bijeli)', 36.5/80*100, 'rc', '+36,5 %') + tr_('Račun 260 kWh (Bijeli)', 37.5/80*100, 'rc', '+37,5 %') + tr_('Račun 260 kWh (Plavi)', 34.6/80*100, 'rc', '+34,6 %')
         + tr_('Račun iznad praga (3.600 kWh/6 mj.)', 42.2/80*100, 'rc', '+42,2 %') + tr_('Prosječna neto plaća od 2019.', 79.9/80*100, 'pl', '+79,9 %') + tr_('Prosječna neto plaća od 3/2022.', 52.7/80*100, 'pl', '+52,7 %')
         + tr_('Medijalna neto plaća od 3/2022.', 57.0/80*100, 'pl', '+57,0 %') + '</div>')

html = f'''<p>Cijene za kućanstva u okviru univerzalne usluge HEP Elektre bile su nepromijenjene od 1. 1. 2019. do 31. 3. 2022. {ref(21,22)} Ovdje ih uspoređujemo s cijenama za 2026. i s plaćama.</p>

<div class="kutija upozorenje"><h4><svg class="ikona" aria-hidden="true"><use href="#i-info"/></svg> Što je u ovoj usporedbi, a što nije</h4>
<p>Uspoređujemo <strong>jedinične cijene i naknade na računu</strong> (energija, prijenos, distribucija, opskrbna i mjerna naknada, naknada za OIE, PDV 13 %). Ne uspoređujemo potrošnju ni ostale troškove kućanstva. Raspodjelu potrošnje 65 % u višoj i 35 % u nižoj tarifi uzimamo kao <span class="oznaka-nase">našu pretpostavku</span>; stvarna raspodjela ovisi o Vašem kućanstvu. Kune su preračunate fiksnim tečajem 1 € = 7,5345 kn.</p></div>

<h2>1. Stvarni račun iz siječnja 2019. (cijene vrijedile do 31. 3. 2022.)</h2>
<figure class="slika-primjer"><img src="/slike/racun-2019-zbirni-prikaz-primjer.png" alt="Račun za električnu energiju, zbirni prikaz, razdoblje 1. 1. – 1. 2. 2019., s izmišljenim podacima" loading="lazy">
<figcaption>Račun – zbirni prikaz (razdoblje 1. 1. – 1. 2. 2019., potrošnja 33 kWh VT + 11 kWh NT). Brojevi i podaci o osobi su izmišljeni, iznosi su s originalnog računa.</figcaption></figure>
<figure class="slika-primjer"><img src="/slike/racun-2019-obracun-po-mjestu-primjer.png" alt="Obračun po mjestu potrošnje, raščlamba na prijenos, distribuciju i opskrbu, s izmišljenim podacima" loading="lazy">
<figcaption>Obračun po mjestu potrošnje – raščlamba na prijenos, distribuciju i opskrbu. Oznake: 1 – broj obračunskog mjesta (izmišljen), 2 – broj brojila (izmišljen).</figcaption></figure>

<h3>Za usporedbu: stvarni račun iz studenoga 2026.</h3>
<figure class="slika-primjer"><img src="/slike/poledina-racuna-hep-opskrba-primjer.png" alt="Račun za studeni 2026., obračun opskrbe i obračun mreže, model bijeli, 102 kWh VT i 23 kWh NT, s izmišljenim podacima o kupcu" loading="lazy">
<figcaption>Račun za razdoblje 1. 11. – 30. 11. 2026. (model bijeli, potrošnja 102 kWh VT + 23 kWh NT, ukupno 25,97 € s PDV-om). Broj obračunskog mjesta, broj brojila i podaci o osobi su izmišljeni, iznosi i jedinične cijene su s originalnog računa.</figcaption></figure>
<p>Usporedba se temelji na ova dva stvarna računa istog kućanstva: cijene „do 3/2022.” preuzete su s računa iz siječnja 2019., a cijene „2026.” s računa iz studenoga 2026. Cijene s računa iz 2026. podudaraju se s propisanima: energija prema Uredbi {ref(12)}, mrežarina prema odlukama HERA-e {ref(17)}, naknada za OIE {ref(16)}. Opskrbna naknada (0,982 €/mj.) preuzeta je s računa i kod drugih opskrbljivača može biti drukčija.</p>

<h2>2. Cijene pojedinih stavki: do 31. 3. 2022. i 2026.</h2>
<p class="bilj">Sve cijene su bez PDV-a. Kune su preračunate fiksnim tečajem 1 € = 7,53450 kn i zaokružene na 3 decimale. Za razdoblje do 31. 3. 2022. korištene su jedinične cijene kako su ispisane na računu iz 2019. (cijene su u tom razdoblju bile iste), a za 2026. jedinične cijene s računa iz studenoga 2026.</p>
<div class="tab-omot"><table class="tab-rez cijene-tab"><thead><tr><th>Stavka</th><th class="c">Jed.</th><th class="d">Do 3/2022. (kn)</th><th class="d">Do 3/2022. (€)</th><th class="d">2026. (€)</th><th class="d">Promjena</th></tr></thead><tbody>{pt}</tbody></table></div>
<p class="bilj">Postotna promjena računata je iz neokruglih iznosa (npr. VT opskrba 2026.: 0,097189 €/kWh). Cijena energije za 2026. vrijedi za potrošnju do 3.000 kWh u šest mjeseci (razdoblje 1. 10. 2026. – 31. 3. 2027.); iznad toga energija je skuplja za 35 % {ref(12)}. Mrežne naknade vrijede od 1. 1. 2026. {ref(17)} Cijene do 31. 3. 2022.: {ref(21,22,23,24)} Dio cijene energije u kunama izveden je iz zbroja stavki (<span class="oznaka-nase">naš izračun</span>).</p>
<div class="kutija savjet"><h4><svg class="ikona" aria-hidden="true"><use href="#i-info"/></svg> Što se najviše promijenilo?</h4>
<p>Najviše su porasle cijena same energije (oko +50 %) i mjesečna naknada za mjerno mjesto (+49 %). Mrežarina po kWh porasla je između 23 % i 46 %. Naknada za opskrbu nije se promijenila, a naknada za obnovljive izvore je čak malo niža nego 2019.</p></div>

<h2 id="udio-u-placi">3. Primjeri: isti račun prije poskupljenja i danas</h2>
<p class="bilj">Prije = cijene do 31. 3. 2022. (isti cjenik vrijedio od 1. 1. 2019.). Iznosi su u eurima, kune preračunate tečajem 7,5345. Udio u plaći računa se s plaćom iz odgovarajućeg razdoblja: prva dva stupca račun prije poskupljenja prema plaći 2019. odnosno ožujka 2022., zadnji stupac današnji račun prema današnjoj plaći.</p>
<div class="primjeri" id="primjeri">{tabovi}
<div class="ploca">{''.join(K)}</div></div>

<h2>4. Plaće u Hrvatskoj: 2019., ožujak 2022. i 2026.</h2>
<div class="tab-omot"><table class="tab-rez place-tab"><thead><tr><th>Plaća</th><th class="d">2019. (€)</th><th class="d">3/2022. (€)</th><th class="d">2026. (€)</th><th class="d sir">Rast od 2019.</th><th class="d sir">Rast od 3/2022.</th></tr></thead><tbody>{wt}</tbody></table></div>
<table class="tab-rez place-rast samo-mob"><thead><tr><th>Rast plaće do 2026.</th><th class="d">od 2019.</th><th class="d">od 3/2022.</th></tr></thead><tbody>{wr}</tbody></table>
<p class="bilj">Plaće 2019.: DZS, prosječna neto plaća 6.457 kn i medijalna 5.569 kn za cijelu 2019. {ref(30)} Ožujak 2022.: DZS, prosječna neto plaća 7.607 kn i medijalna 6.352 kn (zadnji mjesec prije poskupljenja) {ref(25)}. 2026.: DZS, prosječna neto plaća za prvo polugodište 2026. (1.542 €) i medijalna neto plaća za svibanj 2026. (1.324 €) {ref(31)}. Minimalna plaća: Uredbe propisuju bruto iznos {ref(29)}; neto iznosi (3.000 kn za 2019., 3.750 kn za 2022., oko 810 € za 2026.) su <span class="oznaka-nase">naš izračun</span> jer neto ovisi o porezu u mjestu prebivališta. Kune su preračunate fiksnim tečajem 1 € = 7,5345 kn.</p>

<h2>5. Što to znači?</h2>
<div class="kutija savjet"><p>Račun za istu potrošnju porastao je od 34,6 % (Plavi, 260 kWh) do 42,2 % (iznad praga). Prosječna plaća od 2019. porasla je oko 80 %, a od ožujka 2022. oko 53 %. Zato udio računa u plaći u primjerima nije porastao, ali je smanjenje manje ako se gleda od ožujka 2022.</p></div>
{trake}
<h3>Zašto onda građani imaju osjećaj da je struja „puno skuplja”?</h3>
<ul>
<li><strong>Same stavke su porasle i do 50 %.</strong> Energija i naknada za mjerno mjesto skuplje su za otprilike polovicu, a ukupni porast je manji jer se naknada za opskrbu nije mijenjala, a naknada za OIE je malo pala.</li>
<li><strong>Prosjek nije svačija plaća.</strong> Polovica zaposlenih ima plaću ispod medijana, a umirovljenici i kućanstva bez stalnih primanja nisu dio ove statistike.</li>
<li><strong>Veća potrošnja, veći porast.</strong> Kućanstva iznad praga od 3.000 kWh u šest mjeseci plaćaju i doplatu od 35 % na višak energije.</li>
<li><strong>Cijena energije je regulirana.</strong> Za 2026. je određuje Vladina uredba (privremeno do 31. 3. 2027.), pa se može promijeniti.</li>
<li><strong>Struja nije jedini trošak.</strong> I drugi troškovi života porasli su u istom razdoblju.</li>
</ul>

<h2>Mjere Vlade i propisi</h2>
<ul>
<li><strong>Cijena energije 2026.:</strong> Uredba o mjerama za stabilnost domaćeg tržišta energije (NN 101/2026, čl. 2): VT 0,097189 €/kWh, NT 0,047688 €/kWh, JT 0,091324 €/kWh do 3.000 kWh u šest mjeseci, iznad toga +35 %; vrijedi od 1. 10. 2026. do 31. 3. 2027. {ref(12,26)}</li>
<li><strong>Kronologija odluka</strong> (paketi mjera, uredbe, HERA) od 2022. do 2026., s cijenama prije i poslije, nalazi se na stranici <a href="/cijene-struje/">Cijene struje</a>. {ref(26,27,28)}</li>
<li><strong>Solidarna naknada:</strong> u 2019. obračunata, ali u cijelosti poništena popustom pa ne utječe na usporedbu {ref(14)}.</li>
<li><strong>Minimalna plaća:</strong> Uredba o visini minimalne plaće (NN 109/2018 i NN 132/2025) {ref(29)}.</li>
</ul>

<div id="prije-kalk" class="alat"></div>
<div id="prije-uplatnica" class="alat"></div>

<div class="kutija upozorenje"><h4><svg class="ikona" aria-hidden="true"><use href="#i-warn"/></svg> Napomena</h4>
<p>Ovo je informativni izračun, a ne račun ni službena uplatnica. Stvarni iznos ovisi o Vašem računu, tarifnom modelu i opskrbljivaču. Računa se jedan stvarni račun jednog kućanstva uz fiksni tečaj. Sve se računa u Vašem pregledniku; ništa se ne šalje niti sprema.</p></div>
'''
open(OUT, 'w', encoding='utf8').write(html)
