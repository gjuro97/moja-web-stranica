// Gradi cijelu stranicu iz mape izvor/ u mapu public/.
// Pokretanje:  node build.js
// Ne treba nikakve dodatne pakete (samo Node).
const fs = require('fs');
const path = require('path');

const IZVOR = path.join(__dirname, 'izvor');
const JAVNO = path.join(__dirname, 'public');
const cfg = JSON.parse(fs.readFileSync(path.join(IZVOR, 'stranice.json'), 'utf8'));
const cijene = require('./cijene.js');
cijene.upisiUAlate(JAVNO);
cijene.upisiKontakte(JAVNO);
const citaj = (...p) => { const t = cijene.popuni(fs.readFileSync(path.join(IZVOR, ...p), 'utf8').trim()); return p[0] === 'sadrzaj' ? razineNaslova(t) : t; };
// Razine naslova u sadržaju: bez preskakanja (h1 → h2 → h3). Izgled ostaje isti preko klase nvN.
function razineNaslova(html) {
  const stog = [];
  return html.replace(/<h([1-6])((?:\s[^>]*)?)>([\s\S]*?)<\/h\1>/g, (_, l, atr, tekst) => {
    l = +l;
    if (l === 1) { stog.length = 0; return '<h1' + atr + '>' + tekst + '</h1>'; }
    while (stog.length && stog[stog.length - 1].l >= l) stog.pop();
    const n = (stog.length ? stog[stog.length - 1].n : 1) + 1;
    stog.push({ l, n });
    if (n !== l) atr = /class="/.test(atr) ? atr.replace('class="', 'class="nv' + l + ' ') : atr + ' class="nv' + l + '"';
    return '<h' + n + atr + '>' + tekst + '</h' + n + '>';
  });
}
const crypto = require('crypto');
const hashDat = (f) => { try { return crypto.createHash('md5').update(fs.readFileSync(path.join(JAVNO, f))).digest('hex').slice(0, 8); } catch (e) { return cfg.datum; } };
const predlozak = citaj('predlozak.html');
const simboli = citaj('simboli.html');

const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const bezTagova = (t) => t.replace(/<[^>]+>/g, '');
const putanja = (slug) => (slug ? '/' + slug + '/' : '/');

// Naziv stranice dodaje se samo ako cijeli naslov ostaje do 60 znakova (dulje Google skraćuje)
function naslovZaGoogle(t) { const s = t + ' | ' + cfg.nazivSjedista; return s.length <= 60 ? s : t; }
// Putanja (Početna › grupa › stranica) za Google, iz vidljive staze na stranici
function putanjaOznaka(p) {
  const m = /<nav class="staza"[^>]*>([\s\S]*?)<\/nav>/.exec(p.sadrzaj || '');
  if (!m) return '';
  const st = [...m[1].matchAll(/<a href="([^"]+)">([^<]+)<\/a>/g)].map((x) => ({ name: x[2], item: cfg.domena + x[1] }));
  st.push({ name: /<span>([^<›]+)<\/span>\s*$/.exec(m[1])[1], item: cfg.domena + putanja(p.slug) });
  return '\n  <script type="application/ld+json">' + JSON.stringify({ '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: st.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.name, item: x.item })) }) + '</script>';
}
// Broj izvora na početnoj broji se sam iz popisa izvora
function brojIzvora() {
  const n = (fs.readFileSync(path.join(IZVOR, 'sadrzaj', 'izvori.html'), 'utf8').match(/id="iz\d+"/g) || []).length;
  return n + (n % 10 === 1 && n % 100 !== 11 ? ' izvor' : ' izvora');
}

function ikonaSvg(id) { return '<svg class="ikona" aria-hidden="true"><use href="#' + id + '"/></svg>'; }

const sveStavke = [].concat(cfg.teme, cfg.razumijte, cfg.elektrane, cfg.savjeti, cfg.alati);
function popisTema(slugovi) {
  const teme = slugovi.map((s) => sveStavke.find((t) => t.slug === s));
  return '<div class="tema-lista">' + teme.map((t) =>
    '<a class="tema-link" href="' + putanja(t.slug) + '"><span class="ikona-krug mali">' + ikonaSvg(t.ikona) +
    '</span><span class="naslov">' + t.kratko + '</span>' + ikonaSvg('i-arrow') + '</a>').join('') + '</div>';
}

// Preusmjerenje starih adresa tipa /#t-racun na nove stranice (samo početna).
// Zasebna datoteka, a ne ugrađena skripta, kako bi sigurnosna politika (CSP) mogla zabraniti ugrađene skripte.
fs.writeFileSync(path.join(JAVNO, 'preusmjerenje.js'), '// Generira build.js, ne mijenjati ručno.\n(function(){var m=' + JSON.stringify(cfg.stariHashevi) +
  ';var h=location.hash.replace("#","");if(!h)return;if(m[h]){location.replace(m[h]);return;}' +
  'if(/^iz\\d+$/.test(h)){location.replace("/izvori/#"+h);}})();\n');
const preusmjerenje = '\n  <script src="/preusmjerenje.js?v=' + hashDat('preusmjerenje.js') + '"></script>';

// Traka „Hitno” prikazuje se samo uz teme čiji razlozi mogu dovesti do neplaćanja i opomene
const HITNO_TRAKA = ['naglo-povecanje-racuna', 'velika-doplata', 'procijenjena-potrosnja', 'podnosenje-prigovora'];
// Plavi uvod na svim stranicama osim naslovnice: staza, naslov, podnaslov i datum izdvajaju se iznad sadržaja
function plaviUvod(s) {
  return s.replace(/^\s*(<section[^>]*>)\s*<div class="omot( uzak)?">\s*(<nav class="staza"[\s\S]*?<\/nav>)?\s*(<h1[\s\S]*?<\/h1>)\s*(<p class="podnaslov">[\s\S]*?<\/p>)?\s*(<div class="sadrzaj stranica-teme">)?\s*(<p class="datum">[\s\S]*?<\/p>)?/,
    (m, sekcija, uzak, staza, h1, pod, sad, datum) => '<div class="n-uvod' + (/tema-hitno/.test(sekcija) ? ' n-uvod-hitno' : '') + '"><div class="omot' + (uzak || '') + '">' + [staza, h1, pod, datum].filter(Boolean).join('\n') + '</div></div>\n' +
      sekcija + '<div class="omot' + (uzak || '') + '">\n' + (sad || ''));
}
function slozi(p) {
  const url = cfg.domena + putanja(p.slug);
  const mi = (lista) => lista.map((t) => '        <a href="' + putanja(t.slug) + '">' + t.kratko + '</a>').join('\n');
  const izbornik = mi(cfg.teme);
  return predlozak
    .replace(/{{TITLE}}/g, esc(p.title))
    .replace(/{{OPIS}}/g, esc(p.opis))
    .replace(/{{URL}}/g, url)
    .replace(/{{SLIKA}}/g, cfg.domena + cfg.slika)
    .replace('{{VERZIJA}}', hashDat('style.css')).replace('{{VJS}}', hashDat('script.js')).replace('{{VBROJ}}', hashDat('brojac.js')).replace('{{VTRAZI}}', hashDat('trazilica.js')).replace('{{VTEMA}}', hashDat('tema.js'))
    .replace('{{HITNO}}', (!HITNO_TRAKA.includes(p.slug)) ? '' : '<a class="hitno-traka" href="/iskljucenje-struje/">' + ikonaSvg('i-iskljucenje') + '<span>Opomena ili prijetnja isključenjem? <strong>Pogledajte što napraviti</strong> ›</span></a>')
    .replace('{{GLAVA}}', () => (p.glava || '') + putanjaOznaka(p))
    .replace('{{SIMBOLI}}', simboli)
    .replace('{{IZBORNIK}}', izbornik)
    .replace('{{IZBORNIK_RAZUMIJTE}}', mi(cfg.razumijte))
    .replace('{{IZBORNIK_ELEKTRANE}}', mi(cfg.elektrane))
    .replace('{{IZBORNIK_SAVJETI}}', mi(cfg.savjeti))
    .replace('{{IZBORNIK_ALATI}}', ['        <a href="/sastavi-prigovor/">Napiši prigovor ili zahtjev</a>', mi(cfg.alati), '        <a href="/placamo-li-skupo-struju/#prije-kalk">Račun prije poskupljenja (kalkulator)</a>'].join('\n'))
    .replace('{{SKRIPTE}}', (p.skripte || []).map((x) => '\n<script src="' + x + '?v=' + hashDat(x.replace(/^\//, '')) + '"></script>').join(''))
    .replace('{{ISPIS}}', p.ispis ? '\n<div id="ispis" class="samo-ispis"></div>' : '')
    .replace('{{SADRZAJ}}', () => (p.slug === '' ? p.sadrzaj : plaviUvod(p.sadrzaj)))
    .replace('{{BROJ_IZVORA}}', brojIzvora())
    .replace(/{{PROVJERA}}/g, cfg.provjera);
}

function zapisi(slug, html) {
  const mapa = path.join(JAVNO, slug);
  fs.mkdirSync(mapa, { recursive: true });
  fs.writeFileSync(path.join(mapa, 'index.html'), html);
}


// ---- Dnevnik izmjena, prijava pogreške i upozorenje "nije službena stranica" ----
const dnevnik = (cfg.dnevnik || []).slice().sort((a, b) => b.iso.localeCompare(a.iso));
const nazivStranice = (slug) => { if (slug === '') return 'Početna'; const t = sveStavke.concat(cfg.ostale).find((x) => x.slug === slug) || cfg.podrucja.find((x) => x.slug === slug); return t ? (t.kratko || t.title) : slug; };
function izmjenaRed(slug) {
  if (!cfg.prikaziIzmjene) return '';   // dok je stranica u izradi, izmjene se ne prikazuju (dnevnik se i dalje koristi za sitemap i priručnik)
  const z = dnevnik.find((d) => d.stranica === slug);
  return z ? '<p class="izmjena">' + ikonaSvg('i-info') + ' <span><strong>Zadnja izmjena sadržaja (' + z.datum + '):</strong> ' + z.tekst + ' <a href="/izvori/#izmjene">Sve izmjene</a></span></p>\n' : '';
}
function prijavaRed(slug) {
  return '<p class="prijava-greske">' + ikonaSvg('i-warn') + ' <span>Uočili ste pogrešku ili zastarjeli podatak? <a href="/kontakt/?tema=pogreska&amp;stranica=' + encodeURIComponent(putanja(slug)) + '#obrazac">Prijavite pogrešku na ovoj stranici</a></span></p>\n';
}
const NESLUZBENO = {
  kalkulator: 'Izračun je informativan i ne zamjenjuje račun ni službenu ponudu. Prije odluke (npr. promjene tarifnog modela) provjerite podatke na svom računu i kod svog opskrbljivača.',
  generator: 'Generator daje predložak teksta, a ne pravni savjet. Prije slanja provjerite podatke s računa, kome šaljete prigovor (opskrbljivaču ili HEP ODS-u) i rok od 20 dana od izdavanja računa.'
};
function nesluzbeno(vrsta) {
  return '<div class="kutija upozorenje nesluzbeno"><h2 class="nv4">' + ikonaSvg('i-warn') + ' Ovo nije službena stranica HEP-a, HEP ODS-a ni HERA-e</h2><p>' + NESLUZBENO[vrsta] + ' <a href="/o-autoru/">Kako nastaje sadržaj</a></p></div>\n';
}
function dnevnikBlok() {
  if (!cfg.prikaziIzmjene) return '';
  if (!dnevnik.length) return '';
  return '<h2 id="izmjene" class="povezano-naslov">Dnevnik izmjena</h2>\n<p class="mala">Važnije izmjene sadržaja, od najnovije. Ispravci pravopisa i izgleda se ne upisuju.</p>\n<ul class="dnevnik">' +
    dnevnik.map((d) => '<li><span class="dn-datum">' + d.datum + '</span> <a href="' + putanja(d.stranica) + '">' + nazivStranice(d.stranica) + '</a>: ' + d.tekst + '</li>').join('') + '</ul>';
}


// ---- Okvir "Što napraviti odmah" (polje "odmah" u stranice.json): koraci s pojmovima koji se otvaraju ----
function izvoriUTekstu(tx) { return tx.replace(/\[(\d+)\]/g, '<a class="iz" href="/izvori/#iz$1">[$1]</a>'); }
function odmahBlok(t) {
  if (!t.odmah || !t.odmah.length) return '';
  return '<section class="odmah" aria-labelledby="odmah-' + t.slug + '"><h2 id="odmah-' + t.slug + '" class="odmah-naslov">Što napraviti odmah</h2><ol class="odmah-koraci">' +
    t.odmah.map(function (k) {
      let h = '<li><span class="odmah-tekst">' + k.k + '</span>';
      if (k.p) h += '<details class="pojam" id="' + pojamId(k.p) + '"><summary>' + k.p + '</summary><div class="pojam-tekst">' + izvoriUTekstu(k.d) + '</div></details>';
      if (k.l) h += '<a class="odmah-link" href="' + k.l[0] + '">' + k.l[1] + ' ›</a>';
      return h + '</li>';
    }).join('') + '</ol><p class="odmah-dalje">Detaljno objašnjenje i propisi ↓</p></section>\n';
}

// ---- Indeks za tražilicu u zaglavlju (public/trazilica.js) ----
// Stranice (naslov, opis, koraci) i ključni pojmovi iz okvira "Što napraviti odmah"; sinonimi pomažu kad korisnik upiše svoj izraz.
const SINONIMI = {
  'naglo-povecanje-racuna': 'račun puno veći naglo povećanje računa visok račun veći skup dvostruko povećanje',
  'provjera-racuna': 'provjera kontrola pogreška greška obračun stavke',
  'velika-doplata': 'velika doplata naknadni obračun razlika ponovni obračun dug',
  'procijenjena-potrosnja': 'procijenjena potrošnja procjena akontacija nije očitano',
  'neispravno-brojilo': 'sumnja u neispravnost brojila kvar neispravno vaga sat plomba tarife ne prebacuje',
  'mjesecne-akontacije': 'akontacija akontacije rata rate mjesečna novčana obveza uplatnica predviđena potrošnja previsoka preniska smanjiti povećati preplata povrat linearni sezonski opći model samoočitanje',
  'zamjena-brojila': 'zamjena novo brojilo potvrda staro brojilo',
  'pametno-brojilo': 'pametno napredno brojilo daljinsko očitanje smart meter dinamična cijena podaci o potrošnji aplikacija satna potrošnja plc g3 koncentrator trafostanica lte gprs komunikacija isklopnik p1 port tipkalo gumb kpmo ograničenje snage ponovno uključenje iskra ie5 mt382 connect enter tipka gornja donja led ormarić tipkalo na ormariću brojilo isključilo struju prekoračenje snage nema struje uključiti opet landis e450 kvadrat',
  'selidba-i-promjena-vlasnika': 'selidba preseljenje kupnja stana prijepis struje prijenos brojila promjena vlasnika promjena kupca najam najmoprimac podstanar najmodavac nasljedstvo solemnizacija javni bilježnik ugovor o najmu primopredaja dug prethodnog vlasnika',
  'dostava-ocitanja': 'dostava očitanja očitanje stanje brojila slanje sms aplikacija 1.8.1 1.8.2 omm',
  'podnosenje-prigovora': 'podnošenje prigovora žalba reklamacija rok 20 dana hera',
  'prigovor-je-odbijen': 'odbijen prigovor odbili prigovor odbijena reklamacija nisu odgovorili nema odgovora žalba povjerenstvo za reklamacije hera državni inspektorat inspekcija mirenje medijacija tužba sud potrošač udruga pravna pomoć',
  'tumacenje-racuna': 'tumačenje računa stavke računa mrežarina opskrbna naknada solidarna oie',
  'iskljucenje-struje': 'isključenje iskljucenje opomena pred isključenje dobio sam opomenu stigla opomena obavijest o obustavi isključit će mi struju neplaćen račun ne mogu platiti dug obustava ugroženi kupac energetsko siromaštvo zabrana isključenja zavod za socijalni rad naknada',
  'elektrana-koji-obracun': 'sunčana solarna elektrana solari fotonapon samoopskrba vlastita proizvodnja netiranje neto mjerenje neto obračun prosumer kućanstvo s elektranom',
  'kako-nastaje-racun': 'kako nastaje račun od čega se sastoji tko određuje cijenu struje hera vlada mrežarina naknade pdv udio energije kome ide novac',
  'preuzeta-i-predana-energija': 'preuzeta predana energija solari inverter zašto plaćam proizvodim više aplikacija',
  'racun-sa-suncanom-elektranom': 'račun elektrana solari predana preuzeta energija višak umanjenje mrežarina zašto plaćam proizvodim više inverter aplikacija',
  'vrijednost-predane-energije': 'otkup viška cijena viška predana energija kso pkc 0,9 solari elektrana',
  'elektrana-pogreske-na-racunu': 'prigovor elektrana solari višak nije obračunat pogreška predana energija',
  'europska-unija-i-trziste-struje': 'eu europska unija direktiva reforma tržišta netiranje odgoda fiksna cijena dinamična cijena dijeljenje energije pametno brojilo budućnost što dolazi',
  'kako-smanjiti-racun': 'ušteda smanjiti štednja niža tarifa baterija spremnik pohrana',
  'promjena-opskrbljivaca': 'promijeniti opskrbljivača dobavljač jeftinija struja hep elektra hep opskrba hepi gen-i e.on petrol enna met usporedba ponuda hrote prelazak raskid ugovora univerzalna usluga',
  'koliko-kosta-100-kwh': 'cijena kwh koliko košta 100 kwh',
  'cijene-struje': 'cijene povijest eurostat europa',
  'placamo-li-skupo-struju': 'skupo plaće usporedba 2019 2022',
  'informativni-izracun': 'kalkulator izračun računa elektrana solari predana preuzeta energija netiranje',
  'bijeli-ili-plavi-model': 'bijeli plavi model tarifni model dvotarifno jednotarifno',
  'sastavi-prigovor': 'generator prigovor obrazac predložak pismo',
  'kontakt': 'kontakt pitanje poruka prijava pogreške',
  'izvori': 'izvori propisi pravilnik narodne novine',
  'o-autoru': 'o autoru način rada metodologija autor tko stoji iza',
  'za-poduzetnike': 'poduzetnik poduzetništvo obrt tvrtka firma poslovni prostor opg ustanova udruga 250.000 kwh oib jalova snaga elektrana'
};
const pojamId = (p) => 'pojam-' + p.toLowerCase().replace(/[čć]/g, 'c').replace(/š/g, 's').replace(/ž/g, 'z').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const bezRef = (t) => String(t || '').replace(/\s*\[\d+\],?/g, '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const indeks = [];
const vidjeni = {};
sveStavke.concat(cfg.ostale).forEach((t) => {
  indeks.push({ n: t.naslov || t.title, u: putanja(t.slug), s: bezRef(t.opis || t.sazetak || ''),
    k: [t.kratko || '', SINONIMI[t.slug] || '', (t.odmah || []).map((o) => o.k + ' ' + (o.p || '')).join(' ')].join(' ') });
  (t.odmah || []).forEach((o) => {
    if (!o.p || vidjeni[o.p]) return;
    vidjeni[o.p] = 1;
    indeks.push({ n: o.p, u: putanja(t.slug) + '#' + pojamId(o.p), s: bezRef(o.d).slice(0, 160), k: o.k + ' ' + (t.kratko || ''), p: 1, iz: t.kratko || t.title });
  });
});
cfg.podrucja.forEach((p) => indeks.push({ n: p.naslov, u: putanja(p.slug), s: p.opis, k: p.kratko + ' područje sve teme' }));
fs.writeFileSync(path.join(JAVNO, 'trazilica.js'), '// Generira build.js, ne mijenjati ručno.\nwindow.TRAZILICA=' + JSON.stringify(indeks) + ';\n');
const stranice = [];

// Rezultati pretrage (sve teme, skriveno dok korisnik ne počne tipkati)
const rezultati = '<div class="kartice" id="rezultati" hidden>' + sveStavke.map((t) =>
  '<a class="kartica" href="' + putanja(t.slug) + '" data-trazi="' + esc([t.kratko, t.sazetak, t.naslov, t.opis].join(' ')) + '">' +
  '<span class="ikona-krug">' + ikonaSvg(t.ikona) + '</span><span class="kartica-tekst"><strong>' + t.kratko + '</strong><span>' + t.sazetak + '</span></span></a>').join('') + '</div>';

// Naslovnica: račun sa stavkama koje se otvaraju (details, radi i bez skripte), problemi i područja
const crtez = (c) => '<svg class="n-crtez" viewBox="0 0 64 64" aria-hidden="true">' + c + '</svg>';
const racunBlok = (ime) => '<div class="n-racun"><div class="n-racun-vrh"><span class="n-racun-znak"><svg viewBox="84 28 32 38" aria-hidden="true"><path d="M103.5 31 87.5 50.5h10.500L95.5 63.500 112.500 43.500h-10.500z" fill="#FFC93C"/></svg></span><h2>Od čega se sastoji račun?<small>Odaberite stavku</small></h2></div>' +
  cfg.racun_stavke.map(([ik, naziv, opis, veza, tekst], i) => '<details name="' + ime + '"' + (i === 1 ? ' open' : '') + '><summary><span class="n-lupa">' + ikonaSvg(ik) + '</span><span class="n-stavka">' + naziv + '</span><i aria-hidden="true"></i></summary>' +
    '<div class="n-objasnjenje"><p>' + opis + '</p><a href="' + veza + '">' + tekst + ' →</a></div></details>').join('') + '<p class="n-racun-dno"><a href="/procijenjena-potrosnja/">Provjerite i očitanje</a>: je li stanje očitano ili procijenjeno?</p></div>';
const malaKartica = (href, naslov, opis, ik, klasa) => '<a class="n-kartica' + (klasa ? ' ' + klasa : '') + '" href="' + href + '"><span class="n-ik">' + ikonaSvg(ik) + '</span><span class="n-kartica-tekst"><strong>' + naslov + '</strong><small>' + opis.replace(/\.$/, '') + '</small></span></a>';
const problemiBlok = '<section id="problemi" class="blok"><div class="omot n-omot"><h2>Što vas muči?</h2><p class="podnaslov">Odaberite situaciju koja najviše sliči vašoj.</p><div class="n-mreza">' +
  cfg.problemi.map(([slug, naslov, opis, ik]) => malaKartica(putanja(slug), naslov, opis, ik, slug === 'iskljucenje-struje' ? 'n-hitno' : '')).join('') +
  '</div><div class="n-racun-usko">' + racunBlok('racun-m') + '</div></div></section>';
const podrucjaBlok = '<section class="blok n-podrucja-blok"><div class="omot n-omot"><h2>Odaberite područje</h2><p class="podnaslov">Izdvojene teme iz svakog područja.</p><div class="n-podrucja">' +
  cfg.podrucja.map((p) => '<div class="n-podrucje" id="' + p.staroSidro + '"><h3>' + crtez(p.crtez) + '<a href="' + putanja(p.slug) + '">' + p.kratko + '</a></h3><ul>' +
    p.istaknuto.map(([h, t]) => '<li><a href="' + h + '">' + t + '</a></li>').join('') + '</ul><a class="n-sve" href="' + putanja(p.slug) + '" aria-label="Sve teme: ' + p.kratko + '">Sve teme →</a></div>').join('') + '</div></div></section>';

// Početna
// Oznaka za Google: naziv stranice (prikazuje se uz adresu u rezultatima pretrage), samo na početnoj
const nazivSjedistaOznaka = '\n  <script type="application/ld+json">' + JSON.stringify({
  '@context': 'https://schema.org', '@type': 'WebSite', name: cfg.nazivSjedista,
  alternateName: [cfg.nazivSjedista + ' – vodič za građane', 'racunzastruju.com.hr'], url: cfg.domena + '/'
}) + '</script>';
stranice.push({
  slug: '', title: cfg.pocetna.title, opis: cfg.pocetna.opis, glava: preusmjerenje + nazivSjedistaOznaka,
  sadrzaj: [citaj('pocetna-uvod.html').replace('{{RACUN_D}}', () => racunBlok('racun-d')), problemiBlok, podrucjaBlok, citaj('pocetna-dno.html')].join('\n\n')
});

// Stranice područja: popis svih tema jedne skupine
for (const p of cfg.podrucja) {
  const dod = (prije) => p.dodatno.filter((x) => (x[4] === 'prije') === prije).map((x) => malaKartica(x[0], x[1], x[2], x[3])).join('');
  stranice.push({ slug: p.slug, title: naslovZaGoogle(p.title), opis: p.opis, sadrzaj:
    '<section class="blok"><div class="omot">\n<nav class="staza" aria-label="Staza"><a href="/">Početna</a> <span>›</span> <span>' + p.kratko + '</span></nav>\n' +
    '<h1 class="naslov-teme"><span class="n-plocica">' + crtez(p.crtez) + '</span>' + p.naslov + '</h1>\n<p class="podnaslov">' + p.uvod + '</p>\n<div class="n-mreza n-mreza-2">' +
    dod(true) + cfg[p.grupa].map((t) => malaKartica(putanja(t.slug), t.kratko, t.sazetak, t.ikona)).join('') + dod(false) + '</div>\n' +
    '<h2 class="povezano-naslov">Druga područja</h2>\n<p class="n-druga">' + cfg.podrucja.filter((x) => x !== p).map((x) => '<a class="cip" href="' + putanja(x.slug) + '">' + x.kratko + '</a>').join(' ') + ' <a class="cip" href="/#problemi">Problemi i upute</a></p>\n</div></section>' });
}


// Teme
for (const t of cfg.teme) {
  const sadrzaj =
    '<section class="blok' + (t.tema === 'hitno' ? ' tema-hitno' : '') + '"><div class="omot">\n' +
    '<nav class="staza" aria-label="Staza"><a href="/">Početna</a> <span>›</span> <a href="/#problemi">Problemi i upute</a> <span>›</span> <span>' + t.kratko + '</span></nav>\n' +
    '<h1 class="naslov-teme"><span class="ikona-krug">' + ikonaSvg(t.ikona) + '</span>' + t.naslov + '</h1>\n' +
    '<div class="sadrzaj stranica-teme">\n<p class="datum">' + ikonaSvg('i-cal') + ' Zadnja provjera propisa: ' + (t.provjera || '{{PROVJERA}}') + '</p>\n' + izmjenaRed(t.slug) + (t.upozorenje ? '<div class="kutija upozorenje"><h2 class="nv4">' + ikonaSvg('i-warn') + ' ' + t.upozorenje[0] + '</h2><p>' + izvoriUTekstu(t.upozorenje[1]) + '</p></div>\n' : '') + odmahBlok(t) + citaj('sadrzaj', t.slug + '.html') + '\n' + prijavaRed(t.slug) + '</div>\n' +
    '<h2 class="povezano-naslov">Povezano</h2>\n' + popisTema(t.srodno) + '\n</div></section>';
  stranice.push({ slug: t.slug, title: naslovZaGoogle(t.title), opis: t.opis, sadrzaj, skripte: t.skripte });
}

// Sunčane elektrane (kao teme: okvir "Što napraviti odmah", staza vodi na blok na početnoj)
for (const t of cfg.elektrane) {
  const sadrzaj =
    '<section class="blok"><div class="omot">\n' +
    '<nav class="staza" aria-label="Staza"><a href="/">Početna</a> <span>›</span> <a href="/suncane-elektrane/">Sunčane elektrane</a> <span>›</span> <span>' + t.kratko + '</span></nav>\n' +
    '<h1 class="naslov-teme"><span class="n-plocica">' + crtez(cfg.podrucja.find((x) => x.grupa === 'elektrane').crtez) + '</span>' + t.naslov + '</h1>\n' +
    '<div class="sadrzaj stranica-teme">\n<p class="datum">' + ikonaSvg('i-cal') + ' Zadnja provjera propisa: ' + (t.provjera || '{{PROVJERA}}') + '</p>\n' + izmjenaRed(t.slug) + (t.upozorenje ? '<div class="kutija upozorenje"><h2 class="nv4">' + ikonaSvg('i-warn') + ' ' + t.upozorenje[0] + '</h2><p>' + izvoriUTekstu(t.upozorenje[1]) + '</p></div>\n' : '') + odmahBlok(t) + citaj('sadrzaj', t.slug + '.html') + '\n' + prijavaRed(t.slug) + '</div>\n' +
    '<h2 class="povezano-naslov">Povezano</h2>\n' + popisTema(t.srodno) + '\n</div></section>';
  stranice.push({ slug: t.slug, title: naslovZaGoogle(t.title), opis: t.opis, sadrzaj, skripte: t.skripte });
}

// Savjeti i alati
const nazivGrupe = { razumijte: 'Račun i cijene', savjeti: 'Savjeti', alati: 'Alati' };
for (const grupa of ['razumijte', 'savjeti', 'alati']) {
  for (const t of cfg[grupa]) {
    const sadrzaj =
      '<section class="blok"><div class="omot">\n' +
      '<nav class="staza" aria-label="Staza"><a href="/">Početna</a> <span>›</span> <a href="/' + { razumijte: 'racun-i-cijene', savjeti: 'savjeti', alati: 'alati' }[grupa] + '/">' + nazivGrupe[grupa] + '</a> <span>›</span> <span>' + t.kratko + '</span></nav>\n' +
      '<h1 class="naslov-teme"><span class="n-plocica">' + crtez(cfg.podrucja.find((x) => x.grupa === grupa).crtez) + '</span>' + t.naslov + '</h1>\n' +
      '<div class="sadrzaj stranica-teme">\n<p class="datum">' + ikonaSvg('i-cal') + ' Zadnja provjera propisa i cijena: ' + (t.provjera || '{{PROVJERA}}') + '</p>\n' + izmjenaRed(t.slug) + (t.odluka ? nesluzbeno(t.odluka) : '') + (t.odmah ? odmahBlok(t) : '') + citaj('sadrzaj', t.slug + '.html') + '\n' + prijavaRed(t.slug) + '</div>\n' +
      '<h2 class="povezano-naslov">Povezano</h2>\n' + popisTema(t.srodno) + '\n</div></section>';
    stranice.push({ slug: t.slug, title: naslovZaGoogle(t.title), opis: t.opis, sadrzaj, skripte: t.skripte || (grupa === 'alati' ? ['/alati.js'] : []) });
  }
}

// Ostale stranice
for (const o of cfg.ostale) {
  const sad = citaj('sadrzaj', o.datoteka + '.html')
    .replace('{{IZMJENE}}', () => dnevnikBlok())
    .replace('{{NESLUZBENO}}', () => (o.odluka ? nesluzbeno(o.odluka) : ''))
    .replace('{{IZMJENA}}', () => izmjenaRed(o.slug))
    .replace(/<h1 class="naslov-stranice">/, (m) => '<nav class="staza" aria-label="Staza"><a href="/">Početna</a> <span>›</span> ' + (o.slug === 'sastavi-prigovor' ? '<a href="/alati/">Alati</a> <span>›</span> ' : '') +
      '<span>' + ({ 'sastavi-prigovor': 'Napiši prigovor ili zahtjev', kontakt: 'Kontakt', izvori: 'Izvori', 'o-autoru': 'Kako nastaje sadržaj', 'za-poduzetnike': 'Za poduzetnike' }[o.slug] || o.kratko || o.title) + '</span></nav>\n' + m);
  stranice.push({ slug: o.slug, title: naslovZaGoogle(o.title), opis: o.opis, ispis: o.ispis, sadrzaj: sad, skripte: o.skripte });
}

for (const p of stranice) {
  const html = slozi(p);
  if (p.slug === '') fs.writeFileSync(path.join(JAVNO, 'index.html'), html);
  else zapisi(p.slug, html);
}

// sitemap.xml i robots.txt
// lastmod = najnoviji od: opći datum provjere (cfg.datum) i unosa u dnevniku izmjena za tu stranicu.
// Unos može navesti više stranica poljem "stranice"; stranica Izvori prikazuje cijeli dnevnik pa dobiva najnoviji datum.
function zadnjaIzmjena(slug) {
  let d = cfg.datum;
  (cfg.dnevnik || []).forEach((z) => {
    const pogadja = slug === 'izvori' || z.stranica === slug || (z.stranice || []).indexOf(slug) !== -1;
    if (pogadja && z.iso > d) d = z.iso;
  });
  return d;
}
const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  stranice.map((p) => '  <url><loc>' + cfg.domena + putanja(p.slug) + '</loc><lastmod>' + zadnjaIzmjena(p.slug) + '</lastmod></url>').join('\n') + '\n</urlset>\n';
fs.writeFileSync(path.join(JAVNO, 'sitemap.xml'), sitemap);
fs.writeFileSync(path.join(JAVNO, 'robots.txt'), 'User-agent: *\nAllow: /\n\nSitemap: ' + cfg.domena + '/sitemap.xml\n');

// 404
fs.writeFileSync(path.join(JAVNO, '404.html'), slozi({
  slug: '404', title: 'Stranica nije pronađena | ' + cfg.nazivSjedista, opis: 'Tražena stranica ne postoji.',
  glava: '\n  <meta name="robots" content="noindex">',
  sadrzaj: '<section class="blok"><div class="omot uzak"><h1 class="naslov-stranice">Stranica nije pronađena</h1>' +
    '<p>Adresa koju ste otvorili ne postoji ili je premještena.</p><p><a class="gumb" href="/">Natrag na početnu</a></p></div></section>'
}));

console.log('Izgrađeno stranica: ' + (stranice.length + 1));
if (new Date() > new Date(cijene.C.vrijediDo + 'T23:59:59')) console.log('UPOZORENJE: cijene su vrijedile do ' + cijene.DO + ' Ažurirajte izvor/cijene.json.');
