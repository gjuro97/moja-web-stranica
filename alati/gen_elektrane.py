# Piše sadržaj stranica cjeline "Sunčane elektrane". Oznake [[N]] postaju poveznice na izvor N.
import re
import os
S=os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'izvor', 'sadrzaj') + '/'
def ik(i): return f'<svg class="ikona" aria-hidden="true"><use href="#{i}"/></svg>'
def iz(t): return re.sub(r'\[\[(\d+)\]\]', r'<a class="iz" href="/izvori/#iz\1">[\1]</a>', t)
def cip(href, txt): return f'<a class="cip" href="{href}">{txt} {ik("i-arrow")}</a>'
def piši(slug, t): open(S+slug+'.html','w',encoding='utf-8').write(iz(t).strip()+'\n')

# 1. Koji obračun imate
piši('elektrana-koji-obracun', f'''
<h4>{ik("i-info")} Zašto je ovo prvi korak?</h4>
<p>Kućanstva sa sunčanom elektranom ne obračunavaju se sva na isti način. Koji se obračun primjenjuje ovisi o tome <strong>kada ste podnijeli zahtjev za priključenje</strong> i <strong>kakav ugovor imate s opskrbljivačem</strong>. Dok ne znate u kojoj ste skupini, ne možete provjeriti je li račun ispravan.</p>

<div class="kutija savjet" id="brzo">
  <h4>{ik("i-check")} Brzo prepoznajte svoju skupinu</h4>
  <ul class="brzo-popis">
    <li><a href="#skupina-1">Imate potvrdu o trajnom pogonu i obračun po ranijim pravilima</a> → skupina 1</li>
    <li><a href="#skupina-2">Zahtjev za provjeru mogućnosti priključenja predan do 31. 12. 2025. i imate obavijest o mogućnosti priključenja</a> → skupina 2</li>
    <li><a href="#skupina-3">Zahtjev predan od 1. 1. 2026.</a> → skupina 3</li>
    <li><a href="/vrijednost-predane-energije/#primjer">Tek planirate ugradnju</a> → primjenjivat će se pravila skupine 3</li>
  </ul>
  <p class="mala">Bitan je datum zahtjeva i obavijesti o mogućnosti priključenja, a ne datum ugradnje panela [[32]], čl. 51. st. 21.</p>
</div>

<div class="kutija propis">
  <h4>{ik("i-book")} Tri skupine kućanstava</h4>
  <ul class="ikonice">
    <li id="skupina-1">{ik("i-clock")}<span><strong>1. Elektrana priključena po ranijim pravilima.</strong> Kupci koji su već ostvarili pravo na obračun po ranijem čl. 51. zadržavaju ta pravila <strong>10 godina od datuma potvrde o trajnom pogonu</strong> [[32]], čl. 18. st. 2. Po ranijem tekstu zakona opskrbljivač kućanstvu izdaje račun za <strong>razliku između preuzete i predane energije po pojedinoj tarifi</strong> [[33]], čl. 51.</span></li>
    <li id="skupina-2">{ik("i-cal")}<span><strong>2. Zahtjev predan do 31. 12. 2025.</strong> Kućanstva koja su do 31. 12. 2025. podnijela uredan zahtjev za provjeru mogućnosti priključenja i dobila obavijest operatora o mogućnosti priključenja plaćaju energiju, mrežarinu, naknade i poreze na <strong>razliku preuzete i predane energije po tarifi</strong>. Ako u obračunskom razdoblju u nekoj tarifi predaju više nego što preuzmu, višak se otkupljuje po <strong>0,8 × cijena preuzete energije</strong> u toj tarifi [[32]], čl. 51. st. 21.</span></li>
    <li id="skupina-3">{ik("i-sun")}<span><strong>3. Novi priključci.</strong> Zahtjev za provjeru mogućnosti priključenja predan od 1. 1. 2026. Račun se plaća za svu preuzetu energiju, a opskrbljivač ga <strong>svaki mjesec umanjuje</strong> za vrijednost energije koju ste predali u mrežu [[32]], čl. 51. st. 5.–11.; [[37]] Obrazloženje zakona to naziva <strong>neto-obračunom</strong> i navodi da se mrežarina više ne umanjuje za predanu energiju [[34]]. Kako se računa vrijednost predane energije, pogledajte u temi <a href="/vrijednost-predane-energije/" class="ref">Vrijednost predane energije</a>.</span></li>
  </ul>
</div>

<div class="kutija propis">
  <h4>{ik("i-book")} Samoopskrba ili vlastita proizvodnja?</h4>
  <p>Unutar treće skupine zakon razlikuje dvije vrste kupaca, i za svaku propisuje drugu formulu [[32]], čl. 51. st. 5. i 7.:</p>
  <ul>
    <li><strong>Korisnik postrojenja za samoopskrbu:</strong> aktivni kupac iz kategorije kućanstvo (uključujući ustanove) čije postrojenje podmiruje njegove potrebe, a povremeni višak može otkupiti opskrbljivač ili otkupljivač [[32]], čl. 2.</li>
    <li><strong>Krajnji kupac s vlastitom proizvodnjom:</strong> aktivni kupac koji nije ograničen na kategoriju kućanstvo i višak predaje u mrežu prema ugovoru [[32]], čl. 2.</li>
  </ul>
  <p>Koja je vaša vrsta, piše u ugovoru o opskrbi. Ugovor mora sadržavati odredbe o preuzimanju viškova, a opskrbljivač ga mora sklopiti u roku od 30 dana od zahtjeva [[32]], čl. 51.</p>
</div>

<div class="kutija savjet">
  <h4>{ik("i-bulb")} Kako utvrditi u kojoj ste skupini</h4>
  <ol>
    <li>Pronađite <strong>potvrdu o trajnom pogonu</strong> elektrane i pogledajte datum.</li>
    <li>Pronađite <strong>obavijest o mogućnosti priključenja</strong> od HEP ODS-a i datum kad ste podnijeli zahtjev.</li>
    <li>Pogledajte <strong>ugovor o opskrbi</strong>: piše li samoopskrba ili vlastita proizvodnja i kako se obračunavaju viškovi.</li>
    <li>Ako i dalje niste sigurni, pisano pitajte opskrbljivača koji se način obračuna na vas primjenjuje i od kada. Pisani odgovor kasnije vrijedi kao dokaz.</li>
  </ol>
</div>

<div class="kutija upozorenje">
  <h4>{ik("i-warn")} Dijeljenje energije: u pripremi</h4>
  <p>Izmjenama Zakona o tržištu električne energije, na snazi od 15. 10. 2026., aktivni kupci mogu međusobno dijeliti energiju iz obnovljivih izvora, na temelju privatnog sporazuma ili posredstvom pravnog subjekta [[36]]. Detaljna pravila (registracija, razmjena podataka, obračun) uredit će HERA pravilnikom. Ovu temu proširit ćemo kad pravilnik bude objavljen.</p>
</div>

<div class="dokumenti">
  <span class="dokumenti-naslov">{ik("i-doc")} Nastavite</span>
  {cip("/racun-sa-suncanom-elektranom/", "Kako čitati račun s elektranom")}
  {cip("/vrijednost-predane-energije/", "Vrijednost predane energije")}
</div>
''')

# 2. Kako čitati račun
piši('racun-sa-suncanom-elektranom', f'''
<h4>{ik("i-info")} Što je drugačije?</h4>
<p>Brojilo kupca s elektranom mjeri energiju u oba smjera: <strong>preuzetu</strong> iz mreže (kad elektrana ne proizvodi dovoljno, npr. noću) i <strong>predanu</strong> u mrežu (kad elektrana proizvodi više nego što kuća troši). Energija koju elektrana proizvede i kuća odmah potroši ne prolazi kroz brojilo prema mreži i ne vidi se na računu. Na tu energiju zato ne plaćate ni energiju ni mrežarinu; zakon i izričito propisuje da se za energiju za vlastitu potrošnju mrežne naknade ne obračunavaju [[32]], čl. 51. Ostale stavke računa iste su kao kod svakog kućanstva (tema <a href="/tumacenje-racuna/" class="ref">Tumačenje računa</a>).</p>

<div class="kutija upozorenje" id="zasto-placam">
  <h4>{ik("i-warn")} Zašto plaćate račun iako elektrana proizvodi više nego što trošite?</h4>
  <p>Kod novih priključaka (skupina 3 u temi <a href="/elektrana-koji-obracun/#skupina-3" class="ref">Koji obračun imate?</a>) to je očekivano, iz pet razloga:</p>
  <ol>
    <li><strong>Mrežarina se plaća na svu preuzetu energiju</strong> i ne umanjuje se za predanu [[34]].</li>
    <li><strong>Predani kWh vrijedi manje od kupljenog.</strong> Vrednuje se samo cijena energije (0,9 × PKC ili kSO × PKC), bez mrežarine i naknada koje plaćate na kupljeni kWh [[32]], čl. 51. st. 5. i 7. Primjer: <a href="/vrijednost-predane-energije/#primjer" class="ref">Vrijednost predane energije</a>.</li>
    <li><strong>Umanjenje ima gornju granicu.</strong> Ako u mjesecu predate više nego što preuzmete, umanjenje ne može biti veće od vrijednosti preuzete energije [[32]], čl. 51. st. 5. i 7. <span class="oznaka-nase">naš izračun prema formuli</span></li>
    <li><strong>Obračun je mjesečni.</strong> Ljeti elektrana preda više nego što kuća preuzme, a zimi je obrnuto. Prema formuli ljetni višak ne smanjuje zimske račune [[32]], čl. 51. st. 11. <span class="oznaka-nase">naš izračun prema formuli</span> Opskrbljivač vam smije ponuditi i povoljnije uvjete [[32]], čl. 51.</li>
    <li><strong>Mjesečne naknade plaćaju se uvijek:</strong> opskrbna naknada i naknada za mjernu uslugu, bez obzira na potrošnju [[17]].</li>
  </ol>
  <p class="mala">Izračunajte svoj slučaj: <a href="/informativni-izracun/#elektrana">Informativni izračun, kartica „Sunčana elektrana”</a>.</p>
</div>

<div class="kutija propis">
  <h4>{ik("i-book")} Što morate pronaći na računu</h4>
  <ul class="ikonice">
    <li>{ik("i-gauge")}<span><strong>Preuzeta energija</strong> po tarifama (jedna tarifa ili viša i niža). Obračunsko razdoblje za umanjenje računa je jedan kalendarski mjesec [[32]], čl. 51. st. 11.</span></li>
    <li>{ik("i-sun")}<span><strong>Predana energija</strong> po tarifama. Bez nje opskrbljivač ne može ispravno umanjiti račun ili otkupiti višak.</span></li>
    <li>{ik("i-euro")}<span><strong>Umanjenje ili otkup:</strong> kod novih priključaka iznos za koji je račun umanjen za predanu energiju [[32]], čl. 51. st. 6. i 10.; kod prijelazne skupine obračun razlike po tarifi i eventualni otkup viška po 0,8 × cijena [[32]], čl. 51. st. 21.</span></li>
    <li>{ik("i-network")}<span><strong>Mrežarina</strong> (distribucija i prijenos). Kod novih priključaka obračunava se na ukupno preuzetu energiju i ne umanjuje se za predanu [[34]]. Kod prijelazne skupine obračunava se na razliku preuzete i predane energije [[32]], čl. 51. st. 21.</span></li>
  </ul>
</div>

<div class="kutija savjet">
  <h4>{ik("i-bulb")} Provjera u četiri koraka</h4>
  <ol>
    <li>Usporedite preuzetu i predanu energiju na računu sa stanjima na brojilu ili u aplikaciji operatora za isto razdoblje.</li>
    <li>Provjerite primjenjuje li se način obračuna koji odgovara vašoj skupini (tema <a href="/elektrana-koji-obracun/" class="ref">Koji obračun imate?</a>).</li>
    <li>Kod novih priključaka provjerite umanjenje: predana energija × cijena iz formule (tema <a href="/vrijednost-predane-energije/" class="ref">Vrijednost predane energije</a>).</li>
    <li>Provjerite je li mrežarina obračunata na količinu koja odgovara vašoj skupini.</li>
  </ol>
</div>

<div class="kutija neovisnost" id="inverter">
  <h4>{ik("i-info")} Zašto se podaci invertera ne poklapaju s računom?</h4>
  <p>Inverter (ili aplikacija elektrane) pokazuje koliko je elektrana <strong>proizvela</strong>. Brojilo bilježi samo energiju koja prođe kroz priključak: <strong>predanu</strong> u mrežu i <strong>preuzetu</strong> iz mreže. Razlika između proizvedene i predane energije je ono što je kuća potrošila odmah. Zato je proizvodnja s invertera uvijek veća od predane energije na računu i to samo po sebi nije pogreška. Za provjeru računa uspoređujte račun sa stanjima na brojilu, ne s inverterom.</p>
</div>

<div class="kutija upozorenje">
  <h4>{ik("i-warn")} Važno je znati</h4>
  <ul>
    <li><strong>Naknada za predaju u mrežu (tzv. G-tarifa)</strong> od 2026. plaća se samo za proizvođače koji imaju dozvolu HERA-e za obavljanje energetske djelatnosti proizvodnje električne energije [[28]]. Kućanstvo sa sunčanom elektranom za vlastite potrebe takvu dozvolu obično nema, pa ta stavka na računu kućanstva ne bi smjela biti.</li>
    <li>Rok za prigovor na račun je isti kao za svako kućanstvo: <strong>20 dana od datuma izdavanja računa</strong> [[1]], čl. 127. st. 1.</li>
  </ul>
</div>

<div class="dokumenti">
  <span class="dokumenti-naslov">{ik("i-doc")} Nastavite</span>
  {cip("/vrijednost-predane-energije/", "Vrijednost predane energije")}
  {cip("/elektrana-pogreske-na-racunu/", "Pogreške i prigovor")}
</div>
''')

# 3. Vrijednost predane energije (primjer: plavi model, cijena energije iz Uredbe NN 101/2026)
P=0.091324; MR=0.037608+0.014716
def e(x): return f'{x:.2f}'.replace('.',',')+' €'
piši('vrijednost-predane-energije', f'''
<h4>{ik("i-info")} Za koga vrijedi ova tema?</h4>
<p>Za kućanstva s <strong>novim priključkom</strong> (treća skupina u temi <a href="/elektrana-koji-obracun/" class="ref">Koji obračun imate?</a>). Kod njih se račun plaća za svu preuzetu energiju, a zatim se svaki mjesec umanjuje za vrijednost predane energije [[32]], čl. 51. st. 6., 10. i 11. Vrijednost se primjenjuje od datuma potvrde o trajnom pogonu, deset godina [[32]], čl. 51. st. 8. i 9.</p>

<div class="kutija propis">
  <h4>{ik("i-book")} Formula iz zakona</h4>
  <ul class="ikonice">
    <li>{ik("i-euro")}<span><strong>Krajnji kupac s vlastitom proizvodnjom:</strong> cijena predanog kWh = <strong>0,9 × PKC</strong> [[32]], čl. 51. st. 5.</span></li>
    <li>{ik("i-sun")}<span><strong>Korisnik postrojenja za samoopskrbu:</strong> cijena predanog kWh = <strong>kSO × PKC</strong>. Faktor kSO ne može biti veći od 1, a do uspostave poticajnog okvira iznosi 1 [[32]], čl. 51. st. 7. i čl. 20. HERA je poticajni okvir donijela 16. 7. 2026. i u njemu za kućanstva navodi kSO = 1, uz najavu da će način određivanja faktora razraditi u prvom polugodištu 2027. [[35]].</span></li>
    <li>{ik("i-receipt")}<span><strong>PKC</strong> je prosječna jedinična cijena energije koju plaćate opskrbljivaču, bez mrežarine, naknada i davanja [[32]], čl. 51.</span></li>
    <li>{ik("i-scale")}<span><strong>Ako u mjesecu predate više nego što preuzmete,</strong> cijena se množi omjerom preuzeto / predano [[32]], čl. 51. st. 5. i 7. U praksi to znači da umanjenje ne može biti veće od vrijednosti preuzete energije (naš izračun prema formuli).</span></li>
  </ul>
</div>

<div class="kutija savjet" id="primjer">
  <h4>{ik("i-bulb")} Primjer (plavi model, cijene bez PDV-a)</h4>
  <p>Cijena energije za kućanstva od 1. 10. 2026.: 0,091324 €/kWh [[12]]. Mrežarina u jednotarifnom modelu (distribucija + prijenos): 0,052324 €/kWh [[17]]. U mjesecu je preuzeto <strong>300 kWh</strong>, a predano <strong>200 kWh</strong>. Za vlastitu proizvodnju faktor je 0,9, a za samoopskrbu kSO = 1.</p>
  <div class="tab-omot"><table class="tab-rez">
    <thead><tr><th></th><th>Vlastita proizvodnja</th><th>Samoopskrba</th></tr></thead>
    <tbody>
      <tr><td>Energija, 300 kWh</td><td>{e(300*P)}</td><td>{e(300*P)}</td></tr>
      <tr><td>Umanjenje za 200 kWh</td><td>−{e(200*0.9*P)}</td><td>−{e(200*P)}</td></tr>
      <tr><td>Mrežarina, 300 kWh</td><td>{e(300*MR)}</td><td>{e(300*MR)}</td></tr>
    </tbody>
  </table></div>
  <p class="mala">Naš informativni izračun, bez opskrbne naknade, naknade za mjernu uslugu, OIE i solidarne naknade te PDV-a. Za usporedbu: u prijelaznoj skupini plaćala bi se energija i mrežarina samo na razliku od 100 kWh, tj. {e(100*(P+MR))} [[32]], čl. 51. st. 21. Kako se PDV primjenjuje na umanjenje, provjerite na svom računu.</p>
</div>

<div class="kutija propis" id="prijenos-viska">
  <h4>{ik("i-book")} Prenosi li se višak u sljedeći mjesec?</h4>
  <ul class="ikonice">
    <li>{ik("i-sun")}<span><strong>Skupina 3 (novi priključci):</strong> obračunsko razdoblje je jedan kalendarski mjesec [[32]], čl. 51. st. 11.; [[37]]. Prema formuli umanjenje u mjesecu ne može biti veće od vrijednosti energije preuzete u tom mjesecu, pa novčani višak koji bi se prenio u sljedeći mjesec ne nastaje <span class="oznaka-nase">naš izračun prema formuli</span>.</span></li>
    <li>{ik("i-cal")}<span><strong>Skupina 2 (prijelazna):</strong> višak u pojedinoj tarifi otkupljuje se po 0,8 × cijena preuzete energije [[32]], čl. 51. st. 21.; [[37]]. HEP Opskrba u svojim uvjetima za kućanstva navodi da vrijednost viška bilježi kao preplatu, odbija je od računa, a ono što preostane prenosi na buduća obračunska razdoblja [[38]]. Kod drugog opskrbljivača provjerite njegove uvjete.</span></li>
  </ul>
</div>

<div class="kutija upozorenje">
  <h4>{ik("i-warn")} Važno je znati</h4>
  <ul>
    <li>Opskrbljivač vam smije ponuditi i <strong>povoljnije uvjete</strong> od zakonskih [[32]], čl. 51. Usporedite ponudu u ugovoru s formulom.</li>
    <li>Kod bijelog modela PKC je prosjek cijena više i niže tarife, pa izračun ovisi o tome kada trošite energiju.</li>
  </ul>
</div>

<div class="dokumenti">
  <span class="dokumenti-naslov">{ik("i-doc")} Nastavite</span>
  {cip("/informativni-izracun/#elektrana", "Izračunajte svoj račun")}
  {cip("/racun-sa-suncanom-elektranom/#zasto-placam", "Zašto plaćam iako proizvodim više?")}
  {cip("/elektrana-pogreske-na-racunu/", "Pogreške i prigovor")}
</div>
''')

# 4. Pogreške i prigovor
piši('elektrana-pogreske-na-racunu', f'''
<h4>{ik("i-info")} Što najčešće treba provjeriti?</h4>
<p>Kod računa s elektranom pogreška je najčešće u jednom od tri podatka: <strong>količina predane energije</strong>, <strong>način obračuna</strong> koji je primijenjen ili <strong>cijena</strong> po kojoj je predana energija vrednovana. Svaki od njih možete usporediti s propisom.</p>

<div class="kutija propis">
  <h4>{ik("i-book")} Što propisi kažu?</h4>
  <ul class="ikonice">
    <li>{ik("i-doc")}<span><strong>Ugovor:</strong> opskrbljivač je dužan preuzimati viškove od kupaca koji ispunjavaju zakonske uvjete, a ugovor s odredbama o viškovima mora sklopiti u roku od 30 dana [[32]], čl. 51.</span></li>
    <li>{ik("i-cal")}<span><strong>Mjesečni obračun:</strong> umanjenje za predanu energiju obračunava se za svaki kalendarski mjesec [[32]], čl. 51. st. 11.</span></li>
    <li>{ik("i-network")}<span><strong>Mjerni podaci:</strong> operator distribucijskog sustava dostavlja opskrbljivaču mjesečne podatke o preuzetoj i predanoj energiji [[32]], čl. 51.</span></li>
    <li>{ik("i-clock")}<span><strong>Rok za prigovor:</strong> 20 dana od datuma izdavanja računa [[1]], čl. 127. st. 1.</span></li>
  </ul>
</div>

<div class="kutija savjet">
  <h4>{ik("i-bulb")} Kome se obratiti</h4>
  <ul>
    <li><strong>Količina predane ili preuzete energije je kriva</strong> (ne odgovara brojilu): to su mjerni podaci koje opskrbljivaču dostavlja operator distribucijskog sustava (HEP ODS) [[32]], čl. 51.</li>
    <li><strong>Višak otkupljuje otkupljivač, a ne vaš opskrbljivač:</strong> zakon dopušta da povremeni višak otkupi opskrbljivač ili otkupljivač s kojim imate ugovor [[32]], čl. 2. Tada se za obračun i isplatu otkupa obraćate otkupljivaču, prema ugovoru o otkupu. Za račun za preuzetu energiju i dalje je nadležan opskrbljivač.</li>
    <li><strong>Problem s priključenjem elektrane</strong> (obavijest o mogućnosti priključenja, potvrda za trajni pogon): nadležan je HEP ODS, koji izdaje potvrdu za trajni pogon [[37]].</li>
    <li><strong>Količine su točne, ali je krivo umanjenje, cijena ili način obračuna:</strong> obratite se opskrbljivaču.</li>
    <li>Kod jedinstvenog računa prigovor na račun ide opskrbljivaču, a kod odvojenih računa prigovor na račun za mrežu ide operatoru [[1]], čl. 127. st. 2. i 3. (tema <a href="/podnosenje-prigovora/" class="ref">Podnošenje prigovora</a>).</li>
  </ul>
</div>

<div class="kutija upozorenje">
  <h4>{ik("i-warn")} Prije prigovora pripremite</h4>
  <ul>
    <li>Račun i stanja brojila (preuzeto i predano) na početku i kraju razdoblja.</li>
    <li>Potvrdu o trajnom pogonu i ugovor o opskrbi.</li>
    <li>Vlastiti izračun prema formuli (tema <a href="/vrijednost-predane-energije/" class="ref">Vrijednost predane energije</a>).</li>
  </ul>
</div>

<div class="dokumenti">
  <span class="dokumenti-naslov">{ik("i-doc")} Što možete napraviti odmah</span>
  {cip("/sastavi-prigovor/?razlog=elektrana", "Sastavi prigovor")}
  {cip("/elektrana-koji-obracun/", "Koji obračun imate?")}
</div>
''')
print('ok')
