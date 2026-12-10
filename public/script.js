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
  tarifa: {
    tekst: 'sumnjam da se tarife (viša i niža) ne prebacuju kako treba i da su količine pogrešno obračunate',
    zahtjevi: [
      'pregled količina po višoj i nižoj tarifi za sporno razdoblje',
      'provjeru ispravnosti brojila i upravljanja tarifama'
    ]
  }
};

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
function provjeriBroj(id, porukaId, jeOmm) {
  var polje = document.getElementById(id);
  var poruka = document.getElementById(porukaId);
  if (!polje) { return ''; }
  var vr = polje.value.trim();
  polje.classList.remove('nevazece');
  polje.removeAttribute('aria-invalid');
  if (poruka) { poruka.className = 'polje-pomoc'; poruka.innerHTML = jeOmm ? ommPocetno : ''; }
  if (vr === '') { return ''; }
  if (!samoZnamenke(vr)) {
    polje.classList.add('nevazece');
    polje.setAttribute('aria-invalid', 'true');
    if (poruka) { poruka.className = 'polje-pomoc greska'; poruka.textContent = 'Mora biti cijeli broj.'; }
    return '';
  }
  if (jeOmm && vr.length < 10 && poruka) {
    poruka.className = 'polje-pomoc napomena';
    poruka.textContent = 'OMM ima 10 znamenki, a upisali ste ih ' + vr.length + '. Provjerite broj na poleđini računa.';
  }
  return vr;
}

var gStvarno = document.getElementById('g-stvarno');
var gOcitanje = document.getElementById('g-ocitanje');
function osvjeziOcitanje() {
  if (gOcitanje && gStvarno) { gOcitanje.hidden = !gStvarno.checked; }
}

function sastavi() {
  var r = RAZLOZI[v('g-razlog')] || RAZLOZI.visok;
  var zahtjevi = r.zahtjevi.map(function (z, i) { return (i + 1) + '. ' + z; }).join('\n');
  var opis = v('g-opis');
  var omm = provjeriBroj('g-mjesto', 'g-mjesto-poruka', true);
  var vt = provjeriBroj('g-vt', 'g-vt-poruka', false);
  var nt = provjeriBroj('g-nt', 'g-nt-poruka', false);
  osvjeziOcitanje();

  var ocitanje = '';
  if (gStvarno && gStvarno.checked) {
    ocitanje = 'Dostavljam očitanje brojila na dan ' + ili(datum(v('g-dat-oc')), 'datum očitanja') +
      ': registar 1.8.1 (VT) ' + ili(vt, 'stanje VT') + ' kWh' +
      (nt ? ', registar 1.8.2 (NT) ' + nt + ' kWh' : '') +
      '. Molim da se račun za navedeno razdoblje obračuna prema stvarnoj potrošnji, a ne prema procjeni.';
  }

  var tekst =
    'Primatelj: ' + ili(v('g-primatelj'), 'opskrbljivač ili operator sustava') + '\n\n' +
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
    ili(v('g-adresa'), 'adresa') + '\n' +
    ili(v('g-kontakt'), 'kontakt telefon ili e-pošta');

  document.getElementById('g-izlaz').textContent = tekst;
  document.getElementById('ispis').textContent = tekst;
}

var obrazacGen = document.getElementById('gen-obrazac');
if (obrazacGen) {
  obrazacGen.addEventListener('input', sastavi);
  obrazacGen.addEventListener('change', sastavi);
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
    sastavi();
    window.print(); // u dijalogu odaberite "Spremi kao PDF"
  });
}

// 3) Slanje kontaktnog obrasca (Formspree), bez napuštanja stranice
var obrazac = document.getElementById('obrazac');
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
    });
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
      info.innerHTML = 'Nema rezultata. Pokušajte drugu riječ ili otvorite <a href="/sastavi-prigovor/">Sastavi prigovor</a>.';
    }
  });
})();
