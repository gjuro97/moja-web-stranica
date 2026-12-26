/* Dodaci generatoru prigovora: nacrt, isječci računa, područje HEP ODS-a, slanje i podsjetnik.
   Sve radi u pregledniku. Koristi funkcije iz script.js (v, odabrano, sastavi, spremnoZaSlanje, primatelj, datum). */
(function () {
  'use strict';
  /* KONTAKTI-POCETAK (upisuje build.js iz izvor/kontakti.json, ne mijenjati ručno) */
  var PODRUCJA = [["Elektra Bjelovar","bjelovar"],["Elektra Čakovec","cakovec"],["Elektra Karlovac","karlovac"],["Elektra Koprivnica","koprivnica"],["Elektra Križ","kriz"],["Elektra Požega","pozega"],["Elektra Sisak","sisak"],["Elektra Slavonski Brod","slavonskibrod"],["Elektra Šibenik","sibenik"],["Elektra Varaždin","varazdin"],["Elektra Vinkovci","vinkovci"],["Elektra Virovitica","virovitica"],["Elektra Zabok","zabok"],["Elektra Zadar","zadar"],["Elektra Zagreb","zagreb"],["Elektrodalmacija Split","split"],["Elektroistra Pula","pula"],["Elektrojug Dubrovnik","dubrovnik"],["Elektrolika Gospić","gospic"],["Elektroprimorje Rijeka","rijeka"],["Elektroslavonija Osijek","osijek"]];
  /* KONTAKTI-KRAJ */
  var obrazac = document.getElementById('gen-obrazac');
  if (!obrazac) { return; }
  function el(id) { return document.getElementById(id); }
  var polja = Array.prototype.slice.call(obrazac.querySelectorAll('input, select, textarea'));
  var KLJUC = 'prigovor-nacrt';

  // ---- Područje HEP ODS-a ----
  var izbor = el('g-podrucje'), skup = el('g-podrucje-skup');
  PODRUCJA.forEach(function (p) { var o = document.createElement('option'); o.value = p[1]; o.textContent = p[0]; izbor.appendChild(o); });
  function podrucje() { return PODRUCJA.filter(function (p) { return p[1] === izbor.value; })[0]; }
  function adresaPodrucja() { var p = podrucje(); return !skup.hidden && p ? 'info.dp' + p[1] + '@hep.hr' : ''; }
  function osvjezi() {
    var kome = primatelj().kome, r = v('g-razlog');
    var brojilo = kome === 'opskrbljivac' && (r === 'brojilo' || r === 'zamjena' || r === 'tarifa');
    skup.hidden = !(kome === 'ods' || brojilo);
    el('g-elektra').hidden = kome !== 'opskrbljivac';
    var a = adresaPodrucja();
    el('g-podrucje-info').textContent = kome === 'ods' ? (a ? 'E-pošta za prigovore: ' + a : 'Po njemu upisujemo adresu za e-poštu.') :
      (a ? 'Kopija e-pošte ide na ' + a + ', jer provjeru brojila organizira HEP ODS.' : 'Nije obavezno. Kopija e-pošte ide i HEP ODS-u, koji organizira provjeru brojila.');
  }

  // ---- Nacrt: čuva se do zatvaranja kartice (sessionStorage) ----
  function spremi() {
    var n = {};
    polja.forEach(function (p) {
      if (p.type === 'radio') { if (p.checked) { n[p.name] = p.value; } }
      else if (p.type === 'checkbox') { n[p.id] = p.checked; }
      else if (p.value) { n[p.id] = p.value; }
    });
    try { sessionStorage.setItem(KLJUC, JSON.stringify(n)); } catch (e) {}
  }
  function vrati() {
    var n = null, s = null, razlog = el('g-razlog').value, izAdrese = /[?&]razlog=/.test(location.search);
    try {
      n = JSON.parse(sessionStorage.getItem(KLJUC)); s = JSON.parse(sessionStorage.getItem('prigovor-stanje'));
      sessionStorage.removeItem('prigovor-stanje');
    } catch (e) {}
    if (n) {
      polja.forEach(function (p) {
        if (p.type === 'radio') { p.checked = n[p.name] === p.value; }
        else if (p.type === 'checkbox') { p.checked = n[p.id] === true; }
        else if (typeof n[p.id] === 'string') { p.value = n[p.id]; }
      });
      if (izAdrese) { el('g-razlog').value = razlog; }
    }
    if (s) {   // stanja prenesena iz usporedbe u temi Račun puno veći
      if (s.vt) { el('g-stvarno').checked = true; el('g-vt').value = s.vt; el('g-nt').value = s.nt; el('g-dat-oc').value = s.datum; }
      if (!el('g-opis').value) { el('g-opis').value = s.opis; }
    }
    sastavi(); osvjezi();
    if (s) { spremi(); }
  }
  function promjena() { osvjezi(); sastavi(); spremi(); }
  obrazac.addEventListener('input', promjena);
  obrazac.addEventListener('change', promjena);
  el('g-ocisti').addEventListener('click', function () {
    obrazac.reset();
    try { sessionStorage.removeItem(KLJUC); } catch (e) {}
    pokusano = false;
    obrazac.querySelectorAll('.nevazece').forEach(function (x) { x.classList.remove('nevazece'); });
    el('g-nedostaje').hidden = true; el('g-slanje-info').hidden = true;
    sastavi(); osvjezi();
    el('g-primatelj-info').textContent = 'Obrazac je prazan, a nacrt obrisan.';
    el('g-razlog').focus();
  });

  // ---- Gdje to piše na računu ----
  obrazac.querySelectorAll('.upitnik').forEach(function (g) {
    g.addEventListener('click', function () {
      var p = el(g.getAttribute('aria-controls')); p.hidden = !p.hidden;
      g.setAttribute('aria-expanded', p.hidden ? 'false' : 'true');
    });
  });

  // ---- Slanje ----
  function kopiraj(t) { try { return navigator.clipboard.writeText(t).then(function () { return true; }, function () { return false; }); } catch (e) { return Promise.resolve(false); } }
  function info(t) { var i = el('g-slanje-info'); i.textContent = t; i.hidden = false; }
  function tekst() { return el('g-izlaz').textContent; }
  function naslov() { return 'Prigovor na račun br. ' + v('g-racun'); }
  function posta(tijelo) {
    var kome = primatelj().kome, a = adresaPodrucja(), q = [];
    if (a && kome !== 'ods') { q.push('cc=' + a); }
    q.push('subject=' + encodeURIComponent(naslov()), 'body=' + encodeURIComponent(tijelo.replace(/\n/g, '\r\n')));
    return 'mailto:' + (kome === 'ods' ? a : '') + '?' + q.join('&');
  }
  el('g-posta').addEventListener('click', function () {
    if (!spremnoZaSlanje()) { return; }
    var kome = primatelj().kome;
    if (kome === 'ods' && !adresaPodrucja()) { izbor.focus(); info('Odaberite svoje distribucijsko područje.'); return; }
    // Dugačke poveznice neki programi režu, pa se tada tekst lijepi iz međuspremnika
    var veza = posta(tekst()), dugo = veza.length > 1950;
    kopiraj(tekst()).then(function (ok) {
      info((dugo ? 'Tekst je predug za automatski upis' + (ok ? ', pa je kopiran: zalijepite ga u poruku. ' : ': kopirajte ga i zalijepite u poruku. ') : '') +
        (kome === 'ods' ? '' : 'Adresu opskrbljivača prepišite s računa. ') +
        'Dodajte priloge i pošaljite.' + (ok && !dugo ? ' Ako se e-pošta nije otvorila, tekst je kopiran i možete ga zalijepiti u novu poruku.' : ''));
    });
    var a = document.createElement('a'); a.href = dugo ? posta('[Ovdje zalijepite tekst prigovora.]') : veza; a.click();
  });
  el('g-elektra-veza').addEventListener('click', function (e) {
    if (!spremnoZaSlanje()) { e.preventDefault(); return; }
    kopiraj(tekst()).then(function (ok) { info(ok ? 'Tekst je kopiran. Zalijepite ga u obrazac HEP Elektre.' : 'Kopirajte tekst i zalijepite ga u obrazac HEP Elektre.'); });
  });
  if (navigator.share) {
    el('g-podijeli').hidden = false;
    el('g-podijeli').addEventListener('click', function () {
      if (spremnoZaSlanje()) { navigator.share({ title: naslov(), text: tekst() }).catch(function () {}); }
    });
  }

  // ---- Podsjetnik: 15 dana od primitka prigovora (čl. 127. st. 5.) ----
  var prim = el('g-primljeno');
  function rok() {
    var d = prim.value.split('-'), t = new Date(Date.UTC(+d[0], +d[1] - 1, +d[2] + 15));
    return isNaN(t) ? '' : t.toISOString().slice(0, 10);
  }
  function osvjeziRokOdluke() { var r = rok(); el('g-rok-odluke').textContent = r ? 'Rok za odluku: ' + datum(r) : ''; el('g-kalendar').disabled = !r; }
  prim.addEventListener('input', osvjeziRokOdluke); osvjeziRokOdluke();
  el('g-kalendar').addEventListener('click', function () {
    var r = rok(); if (!r) { return; }
    var sutra = new Date(Date.parse(r) + 86400000).toISOString().slice(0, 10), crt = function (x) { return x.replace(/-/g, ''); };
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//racunzastruju.com.hr//HR', 'BEGIN:VEVENT',
      'UID:' + Date.now() + '@racunzastruju.com.hr', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d+/g, ''),
      'DTSTART;VALUE=DATE:' + crt(r), 'DTEND;VALUE=DATE:' + crt(sutra), 'SUMMARY:Rok za odluku o prigovoru na račun za struju',
      'DESCRIPTION:Nema odluke ili je prigovor odbijen?\\nhttps://racunzastruju.com.hr/prigovor-je-odbijen/',
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Rok za odluku o prigovoru', 'TRIGGER:PT9H', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
    var u = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' })), a = document.createElement('a');
    a.href = u; a.download = 'rok-za-odluku-o-prigovoru.ics'; a.click();
    setTimeout(function () { URL.revokeObjectURL(u); }, 10000);
  });
  vrati();
})();
