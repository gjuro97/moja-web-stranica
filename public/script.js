// 1) Padajući izbornici: zatvori klikom izvan njih, tipkom Escape ili otvaranjem drugog
var padajuci = document.querySelectorAll('.padajuci');
padajuci.forEach(function (d) {
  d.addEventListener('toggle', function () {
    if (d.open) { padajuci.forEach(function (o) { if (o !== d) { o.open = false; } }); }
  });
});
document.addEventListener('click', function (e) {
  padajuci.forEach(function (d) { if (d.open && !d.contains(e.target)) { d.open = false; } });
});
document.addEventListener('keydown', function (e) {
  if (e.key !== 'Escape') { return; }
  padajuci.forEach(function (d) { if (d.open) { d.open = false; d.querySelector('summary').focus(); } });
});

// 1b) Izbornik na mobitelu
var izbGumb = document.getElementById('izbornik-gumb');
var glavniNav = document.getElementById('glavni-nav');
if (izbGumb && glavniNav) {
  izbGumb.addEventListener('click', function () {
    var otvoren = glavniNav.classList.toggle('otvoren');
    izbGumb.setAttribute('aria-expanded', otvoren ? 'true' : 'false');
  });
}

// 2) Generator prigovora (sve se događa u pregledniku)
var PRAVILNIK = 'Pravilnika o općim uvjetima za korištenje mreže i opskrbu električnom energijom';

var RAZLOZI = {
  visok: {
    tekst: 'iznos je znatno veći od uobičajenog',
    zahtjevi: [
      'pregled očitanja i procjena obračunatih u navedenom razdoblju',
      'obrazloženje načina obračuna spornog iznosa'
    ]
  },
  procjena: {
    tekst: 'račun je obračunat po procjeni, a ne po stvarnom očitanju',
    zahtjevi: [
      'pregled očitanja i procjena obračunatih u navedenom razdoblju',
      'obrazloženje na kojoj se osnovi procjena temelji',
      'podatak kada je brojilo zadnji put očitano'
    ]
  },
  zamjena: {
    tekst: 'nakon zamjene brojila nemam potvrdu o završnom stanju starog i početnom stanju novog brojila',
    zahtjevi: [
      'potvrdu o izvršenim radovima, plombama, završnom očitanju starog i početnom očitanju novog brojila (čl. 88. ' + PRAVILNIK + ')',
      'datum zamjene brojila'
    ]
  },
  brojilo: {
    tekst: 'sumnjam u ispravnost brojila',
    zahtjevi: [
      'organiziranje provjere ispravnosti (funkcionalnosti i točnosti) brojila (čl. 92. ' + PRAVILNIK + ')',
      'pisanu obavijest o troškovima provjere'
    ]
  },
  naknadni: {
    tekst: 'obračunat mi je neočekivani naknadni iznos (doplata)',
    zahtjevi: [
      'obrazloženje iznosa i razdoblja na koje se odnosi',
      'pregled očitanja i procjena za to razdoblje'
    ]
  },
  elektrana: {
    tekst: 'imam sunčanu elektranu i sumnjam da predana energija nije obračunata ili nije obračunata na način propisan člankom 51. Zakona o obnovljivim izvorima energije i visokoučinkovitoj kogeneraciji',
    zahtjevi: [
      'pregled preuzete i predane energije po tarifama za navedeno razdoblje',
      'podatak koji se način obračuna na mene primjenjuje i od kojeg datuma',
      'izračun umanjenja računa, odnosno otkupa viška, s cijenom po kojoj je predana energija vrednovana'
    ]
  },
  tarifa: {
    tekst: 'sumnjam da se tarife (viša i niža) ne prebacuju kako treba i da su količine pogrešno obračunate',
    zahtjevi: [
      'pregled količina po višoj i nižoj tarifi za sporno razdoblje',
      'provjeru ispravnosti brojila i upravljanja tarifama'
    ]
  }
};

// Zahtjevi koji idu izravno HEP ODS-u, bez osporavanja računa
var ZAHTJEVI_ODS = {
  ocitanje: {
    predmet: 'Zahtjev za očitanje brojila i obrazloženje procjene',
    uvod: function (omm) { return 'na obračunskom mjestu br. ' + omm + ' potrošnja se obračunava po procjeni jer brojilo nije očitano.'; },
    traze: [
      'datum zadnjeg očitanja brojila i razlog zbog kojeg poslije nije očitano',
      'obrazloženje na kojoj se osnovi procjena temelji (čl. 66. ' + PRAVILNIK + ')',
      'očitanje brojila, a ako ga dva puta uzastopno niste mogli očitati pri redovnom očitanju, ugradnju naprednog brojila ili izmještanje mjernog mjesta o vašem trošku (čl. 64. st. 4. Pravilnika)'
    ],
    info: 'Nakon dva uzastopna neuspjela redovna očitanja HEP ODS mora o svom trošku ugraditi napredno brojilo ili izmjestiti mjerno mjesto, a vi to morate omogućiti (čl. 64. st. 4. i 5.).'
  },
  potvrda: {
    predmet: 'Zahtjev za potvrdu o zamjeni brojila',
    uvod: function (omm) {
      var d = datum(v('g-zamjena'));
      return 'brojilo na obračunskom mjestu br. ' + omm + ' zamijenjeno je' + (d ? ' ' + d : '') + ', a potvrda o zamjeni nije mi dostavljena.';
    },
    traze: ['potvrdu o izvršenim radovima, plombama, završnom očitanju starog i početnom očitanju novog brojila (čl. 88. st. 1. ' + PRAVILNIK + ')'],
    info: 'HEP ODS potvrdu izdaje u roku od 15 dana od zamjene (čl. 88. st. 1.).'
  },
  ispravak: {
    predmet: 'Zahtjev za ispravak pogrešno očitanog stanja brojila',
    uvod: function (omm) { return 'stanje brojila na obračunskom mjestu br. ' + omm + ' pogrešno je očitano.'; },
    traze: [
      'ponovno očitanje brojila (čl. 85. st. 6. ' + PRAVILNIK + ')',
      'ponovni obračun za razdoblja na koja se pogreška odnosi i obavijest opskrbljivaču (čl. 85. st. 1. Pravilnika)'
    ],
    info: 'Količina se tada određuje prema ponovnom očitanju koje provodi HEP ODS (čl. 85. st. 6.).'
  }
};
function zaOds() { return odabrano('g-nacin') === 'ods'; }
// Očitanje je obavezno kod ispravka, a inače samo ako je kućica označena
function trebaOcitanje() {
  if (zaOds() && v('g-zahtjev') !== 'ocitanje') { return v('g-zahtjev') === 'ispravak'; }
  return !!(gStvarno && gStvarno.checked);
}

function v(id) {
  var el = document.getElementById(id);
  return el ? el.value.trim() : '';
}
function ili(vrijednost, oznaka) { return vrijednost || '[' + oznaka + ']'; }
function datum(iso) {
  if (!iso) return '';
  var d = iso.split('-');
  return d[2] + '. ' + d[1] + '. ' + d[0] + '.';
}

// ---- Provjera brojčanih polja (OMM i očitanje) ----
function samoZnamenke(vr) { return /^[0-9]+$/.test(vr); }

var ommPoruka = document.getElementById('g-mjesto-poruka');
var ommPocetno = ommPoruka ? ommPoruka.innerHTML : '';

// Vraća provjerenu vrijednost ili '' ako je prazno/neispravno; ažurira poruku ispod polja.
// OMM se prihvaća samo s točno 10 znamenki (razmaci se zanemaruju). Neispravan OMM ne ulazi u tekst,
// a kopiranje i ispis su blokirani dok se ne ispravi ili obriše.
var ommGreska = false;
function provjeriBroj(id, porukaId, jeOmm) {
  var polje = document.getElementById(id);
  var poruka = document.getElementById(porukaId);
  if (!polje) { return ''; }
  var vr = polje.value.trim();
  if (jeOmm) { vr = vr.replace(/\s+/g, ''); ommGreska = false; }
  polje.classList.remove('nevazece');
  polje.removeAttribute('aria-invalid');
  if (poruka) { poruka.className = 'polje-pomoc'; poruka.innerHTML = jeOmm ? ommPocetno : ''; }
  if (vr === '') { return ''; }
  function greska(tekst) {
    polje.classList.add('nevazece');
    polje.setAttribute('aria-invalid', 'true');
    if (poruka) { poruka.className = 'polje-pomoc greska'; poruka.textContent = tekst; }
    return '';
  }
  if (!samoZnamenke(vr)) {
    if (jeOmm) { ommGreska = true; return greska('OMM smije sadržavati samo znamenke (točno 10).'); }
    return greska('Mora biti cijeli broj.');
  }
  if (jeOmm && vr.length !== 10) {
    ommGreska = true;
    // dok korisnik tipka, samo brojač; nakon izlaska iz polja, greška
    if (document.activeElement === polje) {
      if (poruka) { poruka.className = 'polje-pomoc napomena'; poruka.textContent = 'Upisano ' + vr.length + ' od 10 znamenki.'; }
      return '';
    }
    return greska('OMM mora imati točno 10 znamenki, a upisali ste ih ' + vr.length + '. Provjerite broj na poleđini računa.');
  }
  return vr;
}


// ---- Ograničenje unosa u generatoru: dopušteni znakovi po polju (ostali se uklanjaju dok se tipka) ----
var FILTRI_UNOSA = {
  'g-racun': /[^0-9-]/g,
  'g-mjesto': /[^0-9]/g,
  'g-vt': /[^0-9]/g,
  'g-nt': /[^0-9]/g,
  'g-ime': /[^A-Za-zČĆŽŠĐčćžšđÀ-ÖØ-öø-ÿ' .-]/g,
  'ime': /[^A-Za-zČĆŽŠĐčćžšđÀ-ÖØ-öø-ÿ' .-]/g,
  'g-adresa': /[<>{}]/g,
  'g-primatelj': /[<>{}]/g,
  'g-kontakt': /[^0-9A-Za-z@.+_\/ -]/g
};
document.addEventListener('input', function (e) {
  var t = e.target, f = t && t.id && FILTRI_UNOSA[t.id];
  if (!f) { return; }
  var cist = t.value.replace(f, '');
  if (cist !== t.value) {
    var poz = t.selectionStart - (t.value.length - cist.length);
    t.value = cist;
    try { t.setSelectionRange(Math.max(0, poz), Math.max(0, poz)); } catch (x) {}
  }
}, true);
// Datumi ne smiju biti u budućnosti ni stariji od 5 godina
(function () {
  var d = new Date(), z = function (n) { return n < 10 ? '0' + n : '' + n; };
  var danas = d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate());
  var min = (d.getFullYear() - 5) + '-01-01';
  ['g-datum', 'g-od', 'g-do', 'g-dat-oc', 'g-zamjena'].forEach(function (id) {
    var el = document.getElementById(id); if (el) { el.max = danas; el.min = min; }
  });
})();
var gStvarno = document.getElementById('g-stvarno');
// Predodabir razloga iz adrese, npr. /sastavi-prigovor/?razlog=elektrana (samo postojeće opcije)
(function () {
  try {
    var r = new URLSearchParams(location.search).get('razlog'), sel = document.getElementById('g-razlog');
    var z = new URLSearchParams(location.search).get('zahtjev'), zs = document.getElementById('g-zahtjev');
    if (zs && Object.prototype.hasOwnProperty.call(ZAHTJEVI_ODS, z)) { zs.value = z; document.querySelector('input[name="g-nacin"][value="ods"]').checked = true; }
    if (r && sel && RAZLOZI[r] && sel.querySelector('option[value="' + r + '"]')) { sel.value = r; }
  } catch (e) {}
})();
// ---- Primatelj prigovora (čl. 127. st. 2. i 3. Pravilnika) ----
function odabrano(ime) { var x = document.querySelector('input[name="' + ime + '"]:checked'); return x ? x.value : ''; }
function nazivPodrucja() { var p = document.getElementById('g-podrucje'); return p && p.value ? ', ' + p.options[p.selectedIndex].text : ''; }
function primatelj() {
  if (zaOds()) { return { kome: 'ods', zadano: 'HEP-Operator distribucijskog sustava d.o.o.' + nazivPodrucja() }; }
  var vrsta = odabrano('g-vrsta'), dio = odabrano('g-dio');
  var dioSkup = document.getElementById('g-dio-skup'), info = document.getElementById('g-primatelj-info');
  if (dioSkup) { dioSkup.hidden = vrsta !== 'odvojeni'; }
  var kome = '', tekst = '';
  if (vrsta === 'jedinstveni') { kome = 'opskrbljivac'; tekst = 'Kod jedinstvenog računa prigovor šaljete <strong>svom opskrbljivaču</strong>, i kad se odnosi na očitanje ili mrežni dio računa (čl. 127. st. 2.).'; }
  else if (vrsta === 'odvojeni' && dio === 'opskrba') { kome = 'opskrbljivac'; tekst = 'Prigovor na račun za opskrbu šaljete <strong>svom opskrbljivaču</strong> (čl. 127. st. 3.).'; }
  else if (vrsta === 'odvojeni' && dio === 'mreza') { kome = 'ods'; tekst = 'Prigovor na račun za korištenje mreže šaljete <strong>operatoru sustava (HEP ODS)</strong> (čl. 127. st. 3.).'; }
  else if (vrsta === 'odvojeni') { tekst = 'Odaberite na koji se račun prigovor odnosi.'; }
  var razlog = v('g-razlog');
  if (tekst && kome !== 'ods') {
    if (razlog === 'brojilo' || razlog === 'tarifa') { tekst += ' Provjeru brojila organizira HEP ODS na vaš pisani zahtjev (čl. 92. st. 1.).'; }
    if (razlog === 'zamjena') { tekst += ' Potvrdu o zamjeni izdaje HEP ODS (čl. 88. st. 1.). Ako račun ne osporavate, gore odaberite zahtjev HEP ODS-u.'; }
    if (razlog === 'procjena') { tekst += ' Procjenu radi HEP ODS (čl. 66.). Ako račun ne osporavate, gore odaberite zahtjev HEP ODS-u.'; }
  }
  if (info && tekst) { info.innerHTML = tekst + ' <a class="iz" href="/izvori/#iz1">[1]</a>'; }
  var polje = document.getElementById('g-primatelj');
  if (polje) { polje.placeholder = kome === 'ods' ? 'HEP-Operator distribucijskog sustava d.o.o.' : 'npr. naziv opskrbljivača s računa'; }
  return { kome: kome, zadano: kome === 'ods' ? 'HEP-Operator distribucijskog sustava d.o.o.' + nazivPodrucja() : '' };
}

// ---- Rok za prigovor: 20 dana od izdavanja računa (čl. 127. st. 1.) ----
function danasUTC() { var d = new Date(); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()); }
function osvjeziRok() {
  var box = document.getElementById('g-rok'); if (!box) { return; }
  if (zaOds()) {   // rok za potvrdu o zamjeni: 15 dana od zamjene (čl. 88. st. 1.)
    var zam = v('g-zahtjev') === 'potvrda' ? v('g-zamjena') : '';
    box.className = 'rok-status'; box.textContent = '';
    if (/^\d{4}-\d{2}-\d{2}$/.test(zam)) {
      var rz = Date.parse(zam) + 15 * 86400000, prosao = rz < danasUTC();
      box.className = 'rok-status ' + (prosao ? 'upozorenje' : 'u-roku');
      box.innerHTML = '<strong>Rok HEP ODS-a za potvrdu ' + (prosao ? 'istekao je ' : 'traje do ') + datum(new Date(rz).toISOString().slice(0, 10)) + '</strong> (<a class="iz" href="/izvori/#iz1">[1]</a>, čl. 88. st. 1.)';
    }
    return;
  }
  var iso = v('g-datum');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) { box.className = 'rok-status'; box.textContent = ''; return; }
  var d = iso.split('-'), izdan = Date.UTC(+d[0], +d[1] - 1, +d[2]);
  var rok = izdan + 20 * 86400000, danas = danasUTC(), ostalo = Math.round((rok - danas) / 86400000);
  var rokTxt = new Date(rok).toISOString().slice(0, 10);
  var ref = ' <a class="iz" href="/izvori/#iz1">[1]</a>, čl. 127. st. 1.';
  if (izdan > danas) {
    box.className = 'rok-status greska';
    box.innerHTML = '<strong>Datum računa je u budućnosti.</strong> Provjerite datum izdavanja na računu.';
  } else if (ostalo < 0) {
    box.className = 'rok-status greska';
    box.innerHTML = '<strong>Rok za prigovor na ovaj račun istekao je ' + datum(rokTxt) + '</strong> (20 dana od izdavanja računa' + ref + '). ' +
      'Pravilnik ne propisuje što se događa s prigovorom podnesenim nakon roka, pa računajte s time da može biti odbijen. Ako se ista pogreška ponavlja, prigovor podnesite na sljedeći račun u roku.';
  } else {
    box.className = 'rok-status ' + (ostalo <= 5 ? 'upozorenje' : 'u-roku');
    box.innerHTML = '<strong>Rok za prigovor: do ' + datum(rokTxt) + '</strong> (' + (ostalo === 0 ? 'danas je zadnji dan' : 'još ' + ostalo + (ostalo === 1 ? ' dan' : ' dana')) + ';' + ref + ')';
  }
}

// ---- Obavezna polja ----
var pokusano = false;
function provjeriObavezna(oznaci) {
  var nedostaje = [], prvo = null;
  function trazi(id, naziv, uvjet) {
    var el = document.getElementById(id); if (!el) { return; }
    var los = uvjet === undefined ? el.value.trim() === '' : uvjet;
    el.classList.toggle('nevazece', los && (oznaci || pokusano));
    if (los) { nedostaje.push(naziv); if (!prvo) { prvo = el; } }
  }
  var ods = zaOds();
  if (ods) { trazi('g-podrucje', 'distribucijsko područje'); }
  var vrsta = odabrano('g-vrsta');
  var vrstaSkup = document.getElementById('g-vrsta-skup');
  if (ods) { /* podaci o računu nisu potrebni */ }
  else if (!vrsta) { nedostaje.push('vrsta računa (jedinstveni ili odvojeni)'); if (!prvo) { prvo = document.querySelector('input[name="g-vrsta"]'); } }
  else if (vrsta === 'odvojeni' && !odabrano('g-dio')) { nedostaje.push('na koji se račun prigovor odnosi'); if (!prvo) { prvo = document.querySelector('input[name="g-dio"]'); } }
  if (vrstaSkup) { vrstaSkup.classList.toggle('nevazece', !ods && (oznaci || pokusano) && (!vrsta || (vrsta === 'odvojeni' && !odabrano('g-dio')))); }
  if (!ods) {
  trazi('g-primatelj', 'naziv primatelja (opskrbljivač s računa)', v('g-primatelj') === '' && !primatelj().zadano);
  trazi('g-racun', 'broj računa (6 do 24 znaka: znamenke i crtice)', !/^\d[\d-]{4,22}\d$/.test(v('g-racun')));
  trazi('g-datum', 'datum računa');
  }
  var omm = v('g-mjesto').replace(/\s+/g, '');
  trazi('g-mjesto', 'OMM (točno 10 znamenki)', !/^\d{10}$/.test(omm));
  if (!ods) {
  trazi('g-od', 'razdoblje od');
  trazi('g-do', 'razdoblje do', v('g-do') === '' || (v('g-od') !== '' && v('g-do') < v('g-od')));
  if (v('g-od') && v('g-do') && v('g-do') < v('g-od')) { nedostaje[nedostaje.length - 1] = 'razdoblje: datum „do” ne smije biti prije datuma „od”'; }
  if (v('g-od') && v('g-datum') && v('g-od') > v('g-datum')) { trazi('g-od', 'razdoblje: obračunsko razdoblje ne može početi nakon datuma računa', true); }
  }
  if (trebaOcitanje()) {
    trazi('g-dat-oc', 'datum očitanja');
    trazi('g-vt', 'stanje registra 1.8.1 (VT), do 7 znamenki', !/^\d{1,7}$/.test(v('g-vt')));
  }
  trazi('g-ime', 'ime i prezime (najmanje dvije riječi)', !/^\S{2,}(\s+\S{2,})+$/.test(v('g-ime')));
  trazi('g-adresa', 'adresa (ulica, broj i mjesto)', v('g-adresa').length < 5 || !/[A-Za-zČĆŽŠĐčćžšđ]/.test(v('g-adresa')));
  var kont = v('g-kontakt');
  if (kont) {
    var mail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(kont);
    var tel = /^\+?[\d\s\/-]{6,20}$/.test(kont) && kont.replace(/\D/g, '').length >= 6;
    trazi('g-kontakt', 'kontakt (telefon ili ispravna e-pošta)', !(mail || tel));
  } else { var kEl = document.getElementById('g-kontakt'); if (kEl) { kEl.classList.remove('nevazece'); } }
  var box = document.getElementById('g-nedostaje');
  if (box) {
    box.hidden = !(pokusano || oznaci) || !nedostaje.length;
    box.innerHTML = nedostaje.length ? '<strong>Prije kopiranja ili ispisa ispunite:</strong> ' + nedostaje.join(', ') + '.' : '';
  }
  return { ok: !nedostaje.length, prvo: prvo };
}
function spremnoZaSlanje() {
  pokusano = true;
  sastavi();
  var r = provjeriObavezna(true);
  if (!r.ok) {
    if (r.prvo) { r.prvo.focus(); }
    poruka('Tekst nije spreman: ispunite označena polja.');
    var box = document.getElementById('g-nedostaje'); if (box) { box.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    return false;
  }
  return true;
}


var gOcitanje = document.getElementById('g-ocitanje');
function osvjeziOcitanje() {
  if (gOcitanje && gStvarno) { gOcitanje.hidden = !trebaOcitanje(); }
}

function sastavi() {
  var r = RAZLOZI[v('g-razlog')] || RAZLOZI.visok;
  var pr = primatelj();
  osvjeziRok();
  if (pokusano) { provjeriObavezna(false); }
  var zahtjevi = r.zahtjevi.map(function (z, i) { return (i + 1) + '. ' + z; }).join('\n');
  var opis = v('g-opis');
  var omm = provjeriBroj('g-mjesto', 'g-mjesto-poruka', true);
  var vt = provjeriBroj('g-vt', 'g-vt-poruka', false);
  var nt = provjeriBroj('g-nt', 'g-nt-poruka', false);
  osvjeziOcitanje();

  var ods = zaOds(), ocitanje = '';
  if (trebaOcitanje()) {
    ocitanje = 'Dostavljam očitanje brojila na dan ' + ili(datum(v('g-dat-oc')), 'datum očitanja') +
      ': registar 1.8.1 (VT) ' + ili(vt, 'stanje VT') + ' kWh' +
      (nt ? ', registar 1.8.2 (NT) ' + nt + ' kWh' : '') +
      (ods ? '.' : '. Molim da se račun za navedeno razdoblje obračuna prema stvarnoj potrošnji, a ne prema procjeni.');
  }

  var tekst =
    'Primatelj: ' + ili(v('g-primatelj') || pr.zadano, pr.kome ? 'naziv opskrbljivača s računa' : 'opskrbljivač ili operator sustava') + '\n\n' +
    'Predmet: Prigovor na račun br. ' + ili(v('g-racun'), 'broj računa') +
    ' od ' + ili(datum(v('g-datum')), 'datum računa') + '\n\n' +
    'Poštovani,\n\n' +
    'podnosim prigovor na račun br. ' + ili(v('g-racun'), 'broj računa') +
    ', izdan ' + ili(datum(v('g-datum')), 'datum računa') +
    ', za obračunsko mjesto br. ' + ili(omm, 'broj obračunskog mjernog mjesta') +
    ', za razdoblje od ' + ili(datum(v('g-od')), 'datum') + ' do ' + ili(datum(v('g-do')), 'datum') +
    ', jer ' + r.tekst + '.' +
    (opis ? '\n\n' + opis : '') +
    (ocitanje ? '\n\n' + ocitanje : '') + '\n\n' +
    'Molim vas da mi dostavite:\n' + zahtjevi + '\n\n' +
    'Nesporni dio računa platit ću do dospijeća.\n\n' +
    'Molim pisanu odluku o prigovoru u roku od 15 dana od primitka urednog prigovora (čl. 127. st. 5. ' + PRAVILNIK + ').\n\n' +
    'S poštovanjem,\n' +
    ili(v('g-ime'), 'ime i prezime') + '\n' +
    ili(v('g-adresa'), 'adresa') +
    (v('g-kontakt') ? '\n' + v('g-kontakt') : '');

  if (ods) {
    var z = ZAHTJEVI_ODS[v('g-zahtjev')] || ZAHTJEVI_ODS.ocitanje;
    tekst = 'Primatelj: ' + pr.zadano + '\n\n' +
      'Predmet: ' + z.predmet + '\n\n' +
      'Poštovani,\n\n' + z.uvod(ili(omm, 'broj obračunskog mjernog mjesta')) +
      (opis ? '\n\n' + opis : '') + (ocitanje ? '\n\n' + ocitanje : '') + '\n\n' +
      (z.traze.length > 1 ? 'Molim:\n' + z.traze.map(function (x, i) { return (i + 1) + '. ' + x; }).join('\n') : 'Molim ' + z.traze[0] + '.') + '\n\n' +
      'Molim pisani odgovor u roku od 15 dana od primitka (čl. 13. Pravilnika o uvjetima kvalitete opskrbe električnom energijom, NN 84/22).\n\n' +
      'S poštovanjem,\n' + ili(v('g-ime'), 'ime i prezime') + '\n' + ili(v('g-adresa'), 'adresa') +
      (v('g-kontakt') ? '\n' + v('g-kontakt') : '');
  }

  document.getElementById('g-izlaz').textContent = tekst;
  document.getElementById('ispis').textContent = tekst;
}

var obrazacGen = document.getElementById('gen-obrazac');
if (obrazacGen) {
  obrazacGen.addEventListener('input', sastavi);
  obrazacGen.addEventListener('change', sastavi);
  obrazacGen.addEventListener('focusout', sastavi);
  obrazacGen.addEventListener('submit', function (e) { e.preventDefault(); });
  sastavi();
}

function poruka(tekst) {
  var el = document.getElementById('g-kopirano');
  el.textContent = tekst;
  setTimeout(function () { el.textContent = ''; }, 3000);
}

var gKopiraj = document.getElementById('g-kopiraj');
if (gKopiraj) {
  gKopiraj.addEventListener('click', function () {
    if (!spremnoZaSlanje()) { return; }
    var tekst = document.getElementById('g-izlaz').textContent;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(tekst).then(
        function () { poruka('Kopirano.'); },
        function () { poruka('Kopiranje nije uspjelo, označite tekst i kopirajte ga ručno.'); }
      );
    } else {
      poruka('Kopiranje nije uspjelo, označite tekst i kopirajte ga ručno.');
    }
  });
}

var gIspis = document.getElementById('g-ispis');
if (gIspis) {
  gIspis.addEventListener('click', function () {
    if (!spremnoZaSlanje()) { return; }
    window.print(); // u dijalogu odaberite "Spremi kao PDF"
  });
}

// 3) Slanje kontaktnog obrasca (Formspree), bez napuštanja stranice
var obrazac = document.getElementById('obrazac');
// Prijava pogreške: /kontakt/?tema=pogreska&stranica=/adresa/ odabire temu i priprema poruku
if (obrazac) {
  try {
    var par = new URLSearchParams(location.search);
    if (par.get('tema') === 'pogreska') {
      var sel = document.getElementById('tema');
      if (sel) { sel.value = 'Prijava pogreške'; }
      var stranica = par.get('stranica') || '';
      var por = document.getElementById('poruka');
      if (por && !por.value && /^\/[a-z0-9\-\/]*$/.test(stranica)) {
        por.value = 'Stranica: https://racunzastruju.com.hr' + stranica + '\nŠto je pogrešno: \nIzvor ispravnog podatka (ako ga imate): ';
      }
    }
  } catch (e) {}
}
if (obrazac) {
  obrazac.addEventListener('submit', function (e) {
    var status = document.getElementById('status');
    e.preventDefault();
    // dok adresa obrasca nije postavljena, ne šalji
    if (obrazac.action.indexOf('VAS_ID') !== -1) {
      status.className = 'status greska';
      status.textContent = 'Obrazac još nije povezan s e-poštom.';
      return;
    }
    var gr = [];
    var mail = (document.getElementById('email').value || '').trim();
    var tekst = (document.getElementById('poruka').value || '').trim();
    var bezPredloska = tekst.replace(/Stranica: \S*|Što je pogrešno:|Izvor ispravnog podatka \(ako ga imate\):/g, '').trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)) { gr.push('upišite ispravnu e-poštu'); }
    if (bezPredloska.length < 10) { gr.push('opišite upit u barem nekoliko riječi'); }
    if (gr.length) { status.className = 'status greska'; status.textContent = 'Poruka nije poslana: ' + gr.join(', ') + '.'; return; }
    var gumbSlanje = obrazac.querySelector('button[type="submit"]');
    if (gumbSlanje) { if (gumbSlanje.disabled) { return; } gumbSlanje.disabled = true; }
    status.className = 'status';
    status.textContent = 'Šaljem...';
    fetch(obrazac.action, {
      method: 'POST',
      body: new FormData(obrazac),
      headers: { 'Accept': 'application/json' }
    }).then(function (odgovor) {
      if (odgovor.ok) {
        obrazac.reset();
        status.className = 'status uspjeh';
        status.textContent = 'Hvala, poruka je poslana. Odgovorit će vam na navedenu e-poštu.';
      } else {
        throw new Error('greska');
      }
    }).catch(function () {
      status.className = 'status greska';
      status.textContent = 'Slanje nije uspjelo. Pokušajte ponovno za nekoliko minuta.';
    }).then(function () { if (gumbSlanje) { gumbSlanje.disabled = false; } });
  });
}


// 3) Tamna / svijetla tema (izbor se pamti u ovom pregledniku)
(function () {
  var gumb = document.getElementById('tema-gumb');
  if (!gumb) { return; }
  var html = document.documentElement;
  function osvjezi() {
    var tamna = html.getAttribute('data-tema') === 'tamna';
    gumb.setAttribute('aria-label', tamna ? 'Prebaci na svijetlu temu' : 'Prebaci na tamnu temu');
  }
  gumb.addEventListener('click', function () {
    var nova = html.getAttribute('data-tema') === 'tamna' ? 'svijetla' : 'tamna';
    html.setAttribute('data-tema', nova);
    try { localStorage.setItem('tema', nova); } catch (e) {}
    osvjezi();
  });
  osvjezi();
})();

// 4) Pretraga tema na početnoj stranici
(function () {
  var polje = document.getElementById('pretraga');
  var rezultati = document.getElementById('rezultati');
  var osnovne = document.getElementById('kartice-osnovne');
  var info = document.getElementById('pretraga-info');
  if (!polje || !rezultati || !osnovne || !info) { return; }
  function norm(t) {
    return t.toLowerCase().replace(/đ/g, 'd').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }
  var kartice = Array.prototype.slice.call(rezultati.querySelectorAll('.kartica'));
  kartice.forEach(function (k) { k.setAttribute('data-n', norm(k.getAttribute('data-trazi'))); });
  polje.addEventListener('input', function () {
    var rijeci = norm(polje.value).split(/\s+/).filter(Boolean);
    if (!rijeci.length) {
      rezultati.hidden = true; info.hidden = true; osnovne.hidden = false;
      return;
    }
    var broj = 0;
    kartice.forEach(function (k) {
      var n = k.getAttribute('data-n');
      var ok = rijeci.every(function (r) { return n.indexOf(r) !== -1; });
      k.hidden = !ok;
      if (ok) { broj++; }
    });
    osnovne.hidden = true; rezultati.hidden = false; info.hidden = false;
    if (broj) {
      info.textContent = 'Pronađeno tema: ' + broj;
    } else {
      info.innerHTML = 'Nema rezultata. Pokušajte drugu riječ ili otvorite <a href="/sastavi-prigovor/">Napiši prigovor</a>.';
    }
  });
})();

// ---------- Tražilica u zaglavlju (indeks: trazilica.js, generira build.js) ----------
(function () {
  var gumb = document.getElementById('trazi-gumb'), ploca = document.getElementById('trazilica');
  if (!gumb || !ploca || !window.TRAZILICA) { return; }
  gumb.hidden = false;
  // Prečac s tipkovnice: "/" otvara pretraživanje (osim dok se piše u polje)
  document.addEventListener('keydown', function (ev) {
    if (ev.key !== '/' || ev.ctrlKey || ev.metaKey || ev.altKey) { return; }
    var t = ev.target, tag = t && t.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) { return; }
    ev.preventDefault();
    if (ploca.hidden) { gumb.click(); }
    var p = document.getElementById('trazi-polje'); if (p) { p.focus(); }
  });
  var polje = document.getElementById('trazi-polje'), popis = document.getElementById('trazi-rezultati');
  var broj = document.getElementById('trazi-broj'), prijedlozi = document.getElementById('trazi-prijedlozi');
  var norm = function (t) { return String(t || '').toLowerCase().replace(/[čć]/g, 'c').replace(/š/g, 's').replace(/ž/g, 'z').replace(/đ/g, 'd').normalize('NFD').replace(/[̀-ͯ]/g, ''); };
  var INDEKS = window.TRAZILICA.map(function (e) { return { e: e, n: norm(e.n), sve: norm(e.n + ' ' + e.s + ' ' + e.k) }; });
  var PRIJ = ['Rok za prigovor', 'OMM', 'Procjena', 'Nesporni dio', 'Isključenje', 'Cijena kWh', 'Zamjena brojila'];
  prijedlozi.innerHTML = PRIJ.map(function (p) { return '<button type="button" class="trazi-cip">' + p + '</button>'; }).join('');
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  function trazi() { prijedlozi.hidden = norm(polje.value).trim() !== ''; prikazi(polje, popis, broj); }
  function prikazi(polje, popis, broj) {
    var q = norm(polje.value).trim();
    if (q.length < 2) { popis.innerHTML = ''; broj.textContent = ''; return; }
    var rijeci = q.split(/\s+/).filter(function (r) { return r.length > 1; });
    var rez = [];
    INDEKS.forEach(function (x) {
      var bod = 0;
      for (var i = 0; i < rijeci.length; i++) {
        var r = rijeci[i];
        if (x.n.indexOf(r) !== -1) { bod += 3; }
        else if (x.sve.indexOf(r) !== -1) { bod += 1; }
        else if (r.length > 4 && x.sve.indexOf(r.slice(0, -1)) !== -1) { bod += 1; }   // padeži: "brojila" → "brojil"
        else { return; }
      }
      rez.push({ x: x, bod: bod + (x.e.p ? 0 : 0.5) });
    });
    rez.sort(function (a, b) { return b.bod - a.bod; });
    rez = rez.slice(0, 8);
    broj.textContent = rez.length ? 'Pronađeno: ' + rez.length : 'Nema rezultata. Pokušajte drugom riječju ili otvorite Izbornik.';
    popis.innerHTML = rez.map(function (r) {
      var e = r.x.e;
      return '<li><a href="' + esc(e.u) + '"><span class="trazi-vrsta">' + (e.p ? 'Pojam · ' + esc(e.iz) : 'Tema') + '</span><strong>' + esc(e.n) + '</strong>' +
        (e.s ? '<span class="trazi-opis">' + esc(e.s) + '</span>' : '') + '</a></li>';
    }).join('');
  }
  function otvori() { ploca.hidden = false; gumb.setAttribute('aria-expanded', 'true'); polje.focus(); }
  function zatvori() { ploca.hidden = true; gumb.setAttribute('aria-expanded', 'false'); gumb.focus(); }
  gumb.addEventListener('click', function () { if (ploca.hidden) { otvori(); } else { zatvori(); } });
  document.getElementById('trazi-zatvori').addEventListener('click', zatvori);
  polje.addEventListener('input', trazi);
  prijedlozi.addEventListener('click', function (e) { var b = e.target.closest('.trazi-cip'); if (b) { polje.value = b.textContent; trazi(); polje.focus(); } });
  ploca.addEventListener('keydown', function (e) { if (e.key === 'Escape') { zatvori(); } });
  popis.addEventListener('click', function (e) { if (e.target.closest('a')) { ploca.hidden = true; gumb.setAttribute('aria-expanded', 'false'); } });
  // Tražilica u uvodu naslovnice: rezultati se otvaraju odmah ispod polja
  var nObrazac = document.getElementById('n-trazi');
  if (nObrazac) {
    var nPolje = document.getElementById('n-trazi-polje'), nOkvir = document.getElementById('n-rezultati');
    var nTrazi = function () {
      prikazi(nPolje, document.getElementById('n-trazi-popis'), document.getElementById('n-trazi-broj'));
      nOkvir.hidden = norm(nPolje.value).trim().length < 2;
    };
    nPolje.addEventListener('input', nTrazi);
    nPolje.addEventListener('focus', nTrazi);
    nObrazac.addEventListener('submit', function (e) { e.preventDefault(); nTrazi(); nPolje.focus(); });
    nObrazac.addEventListener('keydown', function (e) { if (e.key === 'Escape') { nOkvir.hidden = true; } });
    document.addEventListener('click', function (e) { if (!nObrazac.contains(e.target)) { nOkvir.hidden = true; } });
  }
  document.addEventListener('click', function (e) { if (!ploca.hidden && !ploca.contains(e.target) && !gumb.contains(e.target)) { ploca.hidden = true; gumb.setAttribute('aria-expanded', 'false'); } });
})();

// Poveznica na pojam (#pojam-...) otvara taj pojam u okviru "Što napraviti odmah"
(function () {
  function otvoriPojam() {
    var id = decodeURIComponent(location.hash.slice(1));
    if (id.indexOf('pojam-') !== 0) { return; }
    var d = document.getElementById(id);
    if (d && d.tagName === 'DETAILS') { d.open = true; d.scrollIntoView({ block: 'center' }); }
  }
  window.addEventListener('hashchange', otvoriPojam);
  otvoriPojam();
})();

// Široke tablice: ako se pomiču u stranu, pokaži uputu i omogući pomicanje tipkovnicom
(function () {
  function oznaci() {
    document.querySelectorAll('.tab-omot').forEach(function (o) {
      var siroka = o.scrollWidth > o.clientWidth + 4, u = o.previousElementSibling;
      var ima = u && u.classList.contains('tab-pomak');
      if (siroka && !ima) {
        var p = document.createElement('p');
        p.className = 'tab-pomak'; p.textContent = 'Tablicu možete pomaknuti u stranu →';
        o.parentNode.insertBefore(p, o); o.tabIndex = 0; o.setAttribute('role', 'region'); o.setAttribute('aria-label', 'Tablica, pomiče se u stranu');
      } else if (!siroka && ima && o.clientWidth) { u.remove(); o.removeAttribute('tabindex'); o.removeAttribute('role'); o.removeAttribute('aria-label'); }
    });
  }
  oznaci(); window.addEventListener('resize', oznaci);
})();
