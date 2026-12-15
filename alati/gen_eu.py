# Piše sadržaj teme "Što Europska unija mijenja na tržištu struje i što dolazi u Hrvatsku".
# Oznake [[N]] postaju poveznice na izvor N. Pokretanje: python3 alati/gen_eu.py, pa node build.js
import os, re
S = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'izvor', 'sadrzaj') + '/'
def ik(i): return f'<svg class="ikona" aria-hidden="true"><use href="#{i}"/></svg>'
def iz(t): return re.sub(r'\[\[(\d+)\]\]', r'<a class="iz" href="/izvori/#iz\1">[\1]</a>', t)
def cip(href, txt): return f'<a class="cip" href="{href}">{txt} {ik("i-arrow")}</a>'

T = f'''
<h4>{ik("i-info")} Zašto je ova tema važna?</h4>
<p>Gotovo sve veće promjene na računu za struju posljednjih godina dolaze iz europskih propisa koje Hrvatska prenosi u svoje zakone: kraj netiranja za nove sunčane elektrane, pravo na ugovor s fiksnom ili dinamičnom cijenom i dijeljenje energije među susjedima. Ovdje su na jednom mjestu odluke Europske unije, kako ih je Hrvatska preuzela, što je već na snazi i što još dolazi.</p>

<h2 id="odgoda">Kako je Hrvatska odgodila kraj netiranja</h2>
<div class="tab-omot"><table class="tab-rez">
  <thead><tr><th>Kada</th><th>Odluka</th><th>Što znači</th></tr></thead>
  <tbody>
    <tr><td>2019.</td><td>Direktiva (EU) 2019/944, čl. 15.</td><td>Države koje imaju sustave bez odvojenog obračuna predane i preuzete energije (netiranje) u njima ne smiju davati nova prava nakon 31. 12. 2023. Postojeći korisnici mogu ih zadržati. [[40]]</td></tr>
    <tr><td>srpanj 2023.</td><td>Izmjene zakona o obnovljivim izvorima, NN 83/2023, čl. 8.</td><td>Dotadašnji sustav samoopskrbe primjenjuje se za postojeće i nove korisnike od 1. 1. 2024. do 31. 12. 2025., a Ministarstvo do 31. 3. 2025. izrađuje novi sustav. [[33]]</td></tr>
    <tr><td>travanj 2025.</td><td>Prijedlog Vlade (P.Z.E. br. 141)</td><td>Vlada navodi da je Hrvatska dobila dvogodišnju odgodu, do 31. 12. 2025., primjene EU pravila prema kojima kupci u samoopskrbi više ne mogu izbjegavati mrežne naknade pri preuzimanju energije iz mreže. Novi sustav je i obveza iz Nacionalnog plana oporavka i otpornosti (mjera C1.2.R1). [[46]][[47]]</td></tr>
    <tr><td>2025.</td><td>Izmjene zakona, NN 78/2025</td><td>Od 1. 1. 2026. novi obračun za nove korisnike; postojeći zadržavaju netiranje deset godina od potvrde o trajnom pogonu. [[32]], čl. 18. st. 2.</td></tr>
  </tbody>
</table></div>
<div class="kutija propis">
  <h4>{ik("i-book")} Razlog promjene prema obrazloženju zakona</h4>
  <p>Prema europskim pravilima naknade za korištenje mreže moraju odražavati troškove te biti razmjerne i nediskriminirajuće, pa kupac s elektranom ne može biti oslobođen mrežarine za energiju koju preuzme iz mreže. Novi sustav treba svim kupcima osigurati jednak pristup mreži. [[46]]</p>
  <p class="mala">Obrazloženje ne navodi kojim je aktom odgoda odobrena, pa to ne tvrdimo. Kako se sada obračunava vaša elektrana: <a href="/elektrana-koji-obracun/" class="ref">Koji obračun imate?</a></p>
</div>

<h2 id="eu-odluke">Odluke Europske unije koje su na snazi</h2>
<div class="tab-omot"><table class="tab-rez">
  <thead><tr><th>Propis</th><th>Rokovi</th><th>Što donosi kućanstvima</th></tr></thead>
  <tbody>
    <tr><td>Direktiva (EU) 2019/944</td><td>od 2019.</td><td>Prava kupaca na tržištu, aktivni kupci, odvojeni obračun predane i preuzete energije. [[40]]</td></tr>
    <tr><td>Reforma tržišta: Direktiva (EU) 2024/1711 i Uredba (EU) 2024/1747</td><td>Na snazi od 16. 7. 2024.; države je trebaju prenijeti do 17. 1. 2025., a odredbe o slobodnom izboru opskrbljivača i dijeljenju energije do 17. 7. 2026. [[41]][[43]]</td><td>Pravo na ugovor s fiksnom cijenom, ugovor s dinamičnom cijenom uz pametno brojilo, dijeljenje energije i bolja zaštita od isključenja. [[41]][[44]]</td></tr>
    <tr><td>Direktiva (EU) 2024/1275 o energetskim svojstvima zgrada</td><td>Prenošenje do 29. 5. 2026. [[49]]</td><td>Sunčani sustavi postaju obveza na novim stambenim zgradama za koje se zahtjev za dozvolu podnese od 1. 1. 2030., gdje je to tehnički i ekonomski izvedivo. Postojeće stambene kuće takvu obvezu nemaju. [[49]]</td></tr>
    <tr><td>Uredba (EU) 2019/943: 15-minutno trgovanje</td><td>Od 30. 9. 2025. [[51]]</td><td>Tržište dan unaprijed u EU-u trguje u intervalima od 15 minuta umjesto sat vremena. [[51]] Kućni račun zbog toga ne postaje 15-minutni; to je podloga za ugovore s dinamičnom cijenom, baterije i pomicanje potrošnje.</td></tr>
    <tr><td>Paket za građane o energiji (Citizens Energy Package)</td><td>Predstavljen 10. 3. 2026. [[48]]</td><td>Nije zakon, nego preporuke i plan: energetske zajednice, vlastita potrošnja i dijeljenje energije. Komisija najavljuje dodatne smjernice državama. [[48]]</td></tr>
  </tbody>
</table></div>
<p>Europska komisija kao primjer navodi kućanstvo koje za osnovnu potrošnju ima ugovor s fiksnom cijenom, a za dizalicu topline ili punjenje automobila ugovor s dinamičnom cijenom. Procjenjuje i da kućanstva u EU-u prelaskom na najpovoljnijeg opskrbljivača mogu uštedjeti 150 do 200 eura godišnje. [[42]] To je europski prosjek, ne izračun za Hrvatsku.</p>

<h2 id="preuzimanje">Kako je Hrvatska preuzela reformu tržišta</h2>
<ul class="ikonice">
  <li>{ik("i-cal")}<span><strong>Ožujak 2025.:</strong> Komisija je zbog nepotpunog prenošenja reforme poslala pisma opomene 26 država članica; samo je Danska prijavila potpuno prenošenje u roku. [[43]]</span></li>
  <li>{ik("i-cal")}<span><strong>29. 4. 2026.:</strong> Komisija je Hrvatskoj, Poljskoj i Portugalu uputila obrazloženo mišljenje jer nisu prijavile mjere prenošenja (za Hrvatsku INFR(2025)0143). [[44]]</span></li>
  <li>{ik("i-cal")}<span><strong>25. 9. 2026.:</strong> nova pisma opomene, među ostalima i Hrvatskoj, zbog pravila o slobodnom izboru opskrbljivača i dijeljenju energije. [[45]]</span></li>
  <li>{ik("i-doc")}<span><strong>7. 10. 2026.:</strong> objavljene izmjene Zakona o tržištu električne energije (NN 114/2026), na snazi od 15. 10. 2026. [[36]]</span></li>
</ul>
<p class="mala">Je li Komisija nakon toga zatvorila postupke, u službenim objavama nismo pronašli.</p>

<h2 id="stiglo">Što je već stiglo u Hrvatsku</h2>
<div class="tab-omot"><table class="tab-rez">
  <thead><tr><th>Pravo ili promjena</th><th>Što propisuje</th></tr></thead>
  <tbody>
    <tr><td>Ugovor s fiksnom cijenom</td><td>Svaki kupac može tražiti ugovor s fiksnom cijenom na najmanje godinu dana; mora ga nuditi barem jedan opskrbljivač i svaki opskrbljivač s više od 200.000 kupaca. Za trajanja ugovora opskrbljivač ne smije jednostrano mijenjati uvjete. [[36]]</td></tr>
    <tr><td>Ugovor s dinamičnom cijenom</td><td>Može ga tražiti kupac s pametnim brojilom. Opskrbljivač ga mora upozoriti na rizike, a za prelazak treba pristanak kupca. [[36]]</td></tr>
    <tr><td>Više ugovora</td><td>Kupac može istodobno imati više ugovora o opskrbi ili o dijeljenju energije. [[36]]</td></tr>
    <tr><td>Dijeljenje energije</td><td>Kupci mogu dijeliti energiju iz obnovljivih izvora privatnim sporazumom ili preko pravne osobe. Kućanstva s priključkom do 11,04 kW i višestambene zgrade do 50 kW pritom ne preuzimaju obveze opskrbljivača. [[36]]</td></tr>
    <tr><td>Zaštita od isključenja</td><td>Zabranjeno je isključenje ugroženih kupaca i kupaca pogođenih energetskim siromaštvom, kao i isključenje ili raskid ugovora zbog pritužbe. [[36]]</td></tr>
    <tr><td>Zajamčena opskrba</td><td>Ako kupac ostane bez opskrbljivača, zajamčeni opskrbljivač ga mora pisano obavijestiti u roku od 15 dana, a zajamčena opskrba traje najmanje šest mjeseci. [[36]]</td></tr>
    <tr><td>Kraj netiranja za nove elektrane</td><td>Od 1. 1. 2026.; postojeći korisnici zadržavaju netiranje deset godina. [[32]]</td></tr>
  </tbody>
</table></div>

<p class="mala">Napomena: prijelazna odredba daje operatorima sustava dvije godine da svim kupcima omoguće primjenu odredbi o ugovorima s fiksnom i dinamičnom cijenom. [[36]], čl. 34. st. 1. Zato se u praksi mogu pojaviti razlike u tome kada pojedini kupac to doista može iskoristiti.</p>

<h2 id="dolazi">Što još dolazi</h2>
<ul class="ikonice">
  <li>{ik("i-doc")}<span><strong>HERA-in pravilnik o dijeljenju energije:</strong> zakon ga traži u roku od tri mjeseca od stupanja na snagu, odnosno do sredine siječnja 2027. Tek on će urediti registraciju, razmjenu podataka i obračun. [[36]]</span></li>
  <li>{ik("i-sun")}<span><strong>Faktor kSO za samoopskrbu:</strong> HERA je razradu načina njegova određivanja najavila za prvo polugodište 2027. [[35]]</span></li>
  <li>{ik("i-gauge")}<span><strong>Pametna brojila:</strong> HEP ODS u planu razvoja mreže predviđa ulaganja u mjerne uređaje i naprednu mrežu. [[50]] Pametno brojilo je uvjet za ugovor s dinamičnom cijenom. [[36]] Više u temi <a href="/pametno-brojilo/">Pametno brojilo</a>.</span></li>
  <li>{ik("i-doc")}<span><strong>Nova pravila za mrežarine (prijedlog, nije zakon):</strong> Komisija je 2. 7. 2025. dala regulatorima smjernice da mrežarine bolje prate opterećenje mreže i potiču fleksibilnu potrošnju; u Službenom listu objavljene su 9. 1. 2026. (C/2026/126). [[52]] Prijedlogom COM(2026) 600 od 17. 7. 2026. Komisija želi takav oblik mrežarina učiniti obveznim za regulatore, uz pravila o oporezivanju struje i pametnoj mreži. [[53]] Vijeće je 10. 12. 2026. usvojilo svoje stajalište (opći pristup) za pregovore s Europskim parlamentom. [[54]] Kako će se to odraziti na hrvatske tarife, još nije odlučeno.</span></li>
  <li>{ik("i-book")}<span><strong>Smjernice Europske komisije</strong> državama o energetskim zajednicama, fleksibilnim ugovorima i zaštiti potrošača, najavljene uz paket za građane. [[48]]</span></li>
  <li>{ik("i-sun")}<span><strong>Sunčani sustavi na novim kućama:</strong> obveza za nove stambene zgrade sa zahtjevom za dozvolu od 1. 1. 2030., kad Hrvatska prenese direktivu o zgradama. [[49]]</span></li>
</ul>

<div class="kutija savjet" id="savjeti">
  <h4>{ik("i-bulb")} Kratki savjeti za kućanstva</h4>
  <ol>
    <li><strong>Ugovor s fiksnom cijenom</strong> tražite pisano i prije potpisa provjerite trajanje, sve naknade i uvjete raskida. Fiksna cijena ne znači isti iznos računa svaki mjesec, jer se potrošnja i regulirani dijelovi računa mijenjaju. [[36]]</li>
    <li><strong>Ugovor s dinamičnom cijenom</strong> ima smisla samo ako imate pametno brojilo i možete pomicati potrošnju (bojler, perilica, punjač, dizalica topline). Pročitajte upozorenje o rizicima koje vam opskrbljivač mora dati. [[36]]</li>
    <li><strong>Imate sunčanu elektranu?</strong> Najprije utvrdite koji se obračun na vas primjenjuje: <a href="/elektrana-koji-obracun/">Koji obračun imate?</a> Prije dogradnje elektrane ili baterije pisano pitajte HEP ODS i opskrbljivača utječe li to na vaš obračun.</li>
    <li><strong>Dijeljenje energije sa susjedima:</strong> prije ulaganja ili potpisa ugovora pričekajte HERA-in pravilnik. [[36]]</li>
    <li><strong>Ne možete platiti?</strong> Ugroženi kupci i kupci pogođeni energetskim siromaštvom zakonom su zaštićeni od isključenja, a nitko ne smije biti isključen zato što je podnio pritužbu. [[36]] Vidi <a href="/iskljucenje-struje/#ugrozeni-kupci">tko je ugroženi kupac i kako se zaštititi</a>.</li>
  </ol>
</div>

<div class="dokumenti">
  <span class="dokumenti-naslov">{ik("i-doc")} Nastavite</span>
  {cip("/elektrana-koji-obracun/", "Koji obračun imate?")}
  {cip("/podnosenje-prigovora/", "Podnošenje prigovora")}
</div>
'''
open(S + 'europska-unija-i-trziste-struje.html', 'w', encoding='utf-8').write(iz(T).strip() + '\n')
print('ok')
