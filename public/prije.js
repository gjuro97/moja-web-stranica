/* Plaćamo li skupo struju?: kalkulator "prije poskupljenja" i generator uplatnice.
   Sve se računa i crta u pregledniku; nikakvi se podaci ne šalju niti spremaju.
   Cijene prije 1. 4. 2022. (kn/kWh, bez PDV-a): HEP Elektra, NN 112/2018, NN 138/2021.
   Cijene 2026.: Uredba NN 101/2026, HERA (iste kao u alati.js). */
(function () {
  'use strict';
  var TECAJ = 7.5345;
  var P = { VT: 0.84, NT: 0.41, JT: 0.77, FEE: 17.40, OIE: 0.105, PDV: 0.13 };
  var N = { VT: 0.097189 + 0.021256 + 0.044446, NT: 0.047688 + 0.008175 + 0.020514, JT: 0.091324 + 0.014716 + 0.037608,
            FEE: 0.982 + 1.983, OIE: 0.013239, EN: { VT: 0.097189, NT: 0.047688, JT: 0.091324 }, PRAG: 3000, UV: 0.35, PDV: 0.13 };
  var PLACE = {  // [tada kn (ožujak 2022.), sada €]
    pros: [7607, 1542], med: [6352, 1324], min: [3750, 810]
  };

  function r2(x) { return Math.round((x + 1e-9) * 100) / 100; }
  function fmt(x, d) {
    var s = Math.abs(x).toFixed(d), p = s.split('.');
    p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return (x < 0 ? '−' : '') + p.join(',');
  }
  function eur(x) { return fmt(x, 2); }
  function el(id) { return document.getElementById(id); }
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function parseDec(v) { v = String(v).trim().replace(/\s/g, ''); if (v.indexOf(',') >= 0) { v = v.replace(/\./g, '').replace(',', '.'); } return v === '' ? NaN : Number(v); }

  // ---------- izračun ----------
  function prijeKn(model, v, n, mj) {
    var k = model === 'bijeli' ? v + n : v;
    var en = model === 'bijeli' ? v * P.VT + n * P.NT : v * P.JT;
    return (en + mj * P.FEE + k * P.OIE) * (1 + P.PDV);
  }
  function sadaEur(model, v, n, mj) {
    var k = model === 'bijeli' ? v + n : v;
    var en = model === 'bijeli' ? v * N.VT + n * N.NT : v * N.JT;
    var osn = en + mj * N.FEE + k * N.OIE;
    if (mj === 6 && k > N.PRAG) {
      var vis = k - N.PRAG;
      if (model === 'bijeli') {
        var vv = Math.round(vis * v / k), vn = vis - vv;
        osn += N.UV * (vv * N.EN.VT + vn * N.EN.NT);
      } else { osn += N.UV * vis * N.EN.JT; }
    }
    return osn * (1 + N.PDV);
  }

  var zadnji = null;   // zadnji izračun (za uplatnicu)

  // ---------- kalkulator ----------
  function pilule(ime, opcije, prvi) {
    return '<div class="pilule" role="radiogroup">' + opcije.map(function (o) {
      return '<label><input type="radio" name="' + ime + '" value="' + o[0] + '"' + (o[0] === prvi ? ' checked' : '') + '> ' + o[1] + '</label>';
    }).join('') + '</div>';
  }
  function polje(id, oznaka, dodatno, vr) {
    return '<div><label for="' + id + '">' + oznaka + '</label><input id="' + id + '" type="text" autocomplete="off" ' + (dodatno || '') + (vr !== undefined ? ' value="' + vr + '"' : '') + '></div>';
  }
  function iscrtajKalk(k) {
    k.innerHTML = '<h2>Koliki bi bio moj račun prije poskupljenja?</h2>' +
      '<p>Upišite potrošnju i izračunajte koliko bi ista potrošnja stajala po cijenama koje su vrijedile do 31. 3. 2022. i po današnjima. Neobavezno upišite plaću da vidite udio računa u njoj.</p>' +
      '<div class="ploca"><h3>1. Obračun i tarifni model</h3>' +
      '<span class="polje-oznaka">Obračun</span>' + pilule('pk-obr', [['1', 'Mjesečni'], ['6', 'Šestomjesečni']], '1') +
      '<span class="polje-oznaka">Tarifni model</span>' + pilule('pk-mod', [['plavi', 'Plavi (jedna tarifa)'], ['bijeli', 'Bijeli (viša/niža)']], 'bijeli') +
      '<h3>2. Potrošnja u razdoblju (kWh)</h3>' +
      '<div class="mreza-polja dva">' + polje('pk-v', 'Viša tarifa, kWh', 'inputmode="numeric" maxlength="7"') + polje('pk-n', 'Niža tarifa, kWh', 'inputmode="numeric" maxlength="7"') + '</div>' +
      '<h3>3. Plaća (neobavezno)</h3>' +
      '<p class="bilj">Brzi odabir (neto plaća mjesečno, ožujak 2022. i 2026.):</p>' +
      '<p class="cipovi"><button type="button" class="cip" data-pl="pros">Prosječna</button> <button type="button" class="cip" data-pl="med">Medijalna</button> <button type="button" class="cip" data-pl="min">Minimalna</button></p>' +
      '<div class="mreza-polja dva">' + polje('pk-pt', 'Neto plaća tada, kn mjesečno', 'inputmode="decimal" maxlength="9"') + polje('pk-ps', 'Neto plaća sada, € mjesečno', 'inputmode="decimal" maxlength="9"') + '</div>' +
      '<p class="bilj">Iznosi za 2026. su približni; minimalna neto plaća je naša procjena.</p>' +
      '<p><button type="button" class="gumb" id="pk-gumb">Izračunaj</button></p></div>' +
      '<div id="pk-rez" aria-live="polite"></div>';
    var mod = function () {
      var b = document.querySelector('input[name="pk-mod"]:checked').value === 'bijeli';
      el('pk-n').closest('div').hidden = !b;
      el('pk-v').previousElementSibling.textContent = b ? 'Viša tarifa, kWh' : 'Ukupna potrošnja, kWh';
    };
    k.querySelectorAll('input[name="pk-mod"]').forEach(function (i) { i.addEventListener('change', mod); });
    mod();
    k.querySelectorAll('[data-pl]').forEach(function (b) {
      b.addEventListener('click', function () {
        var p = PLACE[b.getAttribute('data-pl')];
        el('pk-pt').value = fmt(p[0], 0).replace(/\./g, ''); el('pk-ps').value = String(p[1]);
      });
    });
    el('pk-gumb').addEventListener('click', izracunajKalk);
  }
  function cijeli(id, naziv, g) {
    var vr = el(id).value.trim();
    if (vr === '') { g.push('Upišite: ' + naziv + '.'); return NaN; }
    if (!/^[0-9]{1,7}$/.test(vr)) { g.push(naziv + ': upišite cijeli broj od najviše 7 znamenki, bez decimala i drugih znakova.'); return NaN; }
    return Number(vr);
  }
  function izracunajKalk() {
    var model = document.querySelector('input[name="pk-mod"]:checked').value;
    var mj = +document.querySelector('input[name="pk-obr"]:checked').value;
    var g = [], bij = model === 'bijeli';
    var v = cijeli('pk-v', bij ? 'viša tarifa' : 'ukupna potrošnja', g);
    var n = bij ? cijeli('pk-n', 'niža tarifa', g) : 0;
    var pt = el('pk-pt').value.trim() === '' ? NaN : parseDec(el('pk-pt').value);
    var ps = el('pk-ps').value.trim() === '' ? NaN : parseDec(el('pk-ps').value);
    if (el('pk-pt').value.trim() !== '' && !(pt > 0 && pt < 1e6)) { g.push('Plaća tada: upišite pozitivan iznos u kunama.'); }
    if (el('pk-ps').value.trim() !== '' && !(ps > 0 && ps < 1e6)) { g.push('Plaća sada: upišite pozitivan iznos u eurima.'); }
    if (!g.length && v + n === 0) { g.push('Potrošnja ne može biti nula.'); }
    var rez = el('pk-rez');
    if (g.length) { rez.innerHTML = '<div class="poruka-greska">' + g.map(esc).join('<br>') + '</div>'; return; }
    var aKn = prijeKn(model, v, n, mj), aEur = r2(aKn / TECAJ), bEur = r2(sadaEur(model, v, n, mj));
    var d = r2(bEur - aEur), pc = aEur > 0 ? d / aEur * 100 : 0;
    zadnji = { prije: aEur, sada: bEur };
    var h = '<table class="tab-rez kartice-mob"><thead><tr><th>Račun za ' + (mj === 1 ? 'mjesec dana' : 'šest mjeseci') + '</th><th class="d">Iznos</th></tr></thead><tbody>' +
      '<tr><td>Po cijenama do 31. 3. 2022.</td><td class="d" data-oznaka="Iznos">' + eur(aEur) + ' € <span class="siva">(' + eur(r2(aKn)) + ' kn)</span></td></tr>' +
      '<tr><td>Po današnjim cijenama</td><td class="d" data-oznaka="Iznos">' + eur(bEur) + ' €</td></tr>' +
      '<tr class="zb"><td>Razlika</td><td class="d" data-oznaka="Iznos">' + (d >= 0 ? '+' : '') + eur(d) + ' € (' + (pc >= 0 ? '+' : '') + fmt(pc, 1) + ' %)</td></tr>';
    if (pt > 0) { h += '<tr><td>Udio računa u plaći tada</td><td class="d" data-oznaka="Iznos">' + fmt(aKn / mj / pt * 100, 2) + ' %</td></tr>'; }
    if (ps > 0) { h += '<tr><td>Udio računa u plaći sada</td><td class="d" data-oznaka="Iznos">' + fmt(bEur / mj / ps * 100, 2) + ' %</td></tr>'; }
    h += '</tbody></table>';
    if (pt > 0 && ps > 0) { h += '<p class="bilj">Plaća je od tada ' + (ps * TECAJ / pt >= 1 ? 'porasla' : 'pala') + ' za ' + fmt(Math.abs((ps * TECAJ / pt - 1) * 100), 1) + ' %.</p>'; }
    if (mj === 6) { h += '<p class="bilj">Za šestomjesečni obračun udio je izračunan na mjesečni prosjek računa. Danas se uračunava prag od 3.000 kWh (<span class="oznaka-nase">naše tumačenje</span>).</p>'; }
    h += '<p class="bilj">Informativno: bez solidarne naknade, uz PDV 13 %, tečaj 7,5345 kn za 1 €. Stvarni iznos ovisi o Vašem računu, tarifnom modelu i opskrbljivaču.</p>';
    rez.innerHTML = h;
    el('upl-iznos-prije').textContent = eur(aEur); el('upl-iznos-sada').textContent = eur(bEur);
    el('upl-info').hidden = true;
  }

  // ---------- uplatnica ----------
  var BOJA = '#d9672f', T1 = '#fbe1d1', T2 = '#f7d2bc';
  function u(n) { return 'calc(' + n + ' * var(--u))'; }
  function slikaUplatnice(podaci) {
    var o = '';
    function box(x, y, w, h, fill, bw, txt, sty) {
      o += '<div style="position:absolute;left:' + u(x) + ';top:' + u(y) + ';width:' + u(w) + ';height:' + u(h) + ';' +
        (fill ? 'background:' + fill + ';' : '') + (bw ? 'border:' + u(bw) + ' solid ' + BOJA + ';' : '') + 'box-sizing:border-box;' + (sty || '') + '">' + (txt || '') + '</div>';
    }
    function lab(x, y, t, w, size, color, bold, al) {
      o += '<div style="position:absolute;left:' + u(x) + ';top:' + u(y) + ';' + (w ? 'width:' + u(w) + ';' : '') + 'font-size:' + u(size || 15) + ';color:' + (color || BOJA) + ';line-height:1.05;' +
        (bold ? 'font-weight:700;' : '') + 'text-align:' + (al || 'left') + '">' + t + '</div>';
    }
    function val(x, y, w, h, t, size, al, pad) {
      o += '<div style="position:absolute;left:' + u(x) + ';top:' + u(y) + ';width:' + u(w) + ';height:' + u(h) + ';background:#fff;border:' + u(2) + ' solid ' + BOJA + ';box-sizing:border-box;font-size:' + u(size || 21) +
        ';line-height:' + u(h - 4) + ';padding:0 ' + u(pad === undefined ? 8 : pad) + ';text-align:' + (al || 'left') + ';color:#111;white-space:nowrap;overflow:hidden">' + t + '</div>';
    }
    var iznos = '***' + podaci.iznos;
    var platitelj = esc(podaci.ime) + '<br>' + esc(podaci.ulica) + '<br>' + esc(podaci.mjesto);
    var IBAN = 'HR1234567891234567891', POZIV = '1234567891-2345678', SIFRA = '12345678';
    lab(635, 32, 'NALOG ZA NACIONALNA PLAĆANJA', 455, 25, BOJA, true, 'center');
    box(62, 62, 1026, 563, null, 2);
    box(375, 62, 713, 368, T1, 2);
    box(62, 207, 313, 55, T1, 2);
    box(375, 207, 713, 55, T2, 0);
    box(62, 62, 313, 145, '#fff', 2);
    lab(68, 68, '<b>PLATITELJ</b> (naziv/ime i adresa):', 300, 15);
    lab(75, 98, platitelj, 290, 23, '#111');
    box(62, 262, 313, 168, '#fff', 2);
    lab(68, 268, '<b>PRIMATELJ</b> (naziv/ime i adresa):', 300, 15);
    lab(75, 288, 'NAZIV PRIMATELJA<br>ULICA I MJESTO<br>PRIMATELJA 1', 290, 23, '#111');
    lab(385, 78, 'Hitno:', 70, 15); val(450, 72, 30, 30, '', 20);
    lab(497, 70, 'Valuta<br>plaćanja:', 80, 15); val(572, 70, 73, 34, 'EUR', 22, 'center');
    lab(662, 82, 'Iznos:', 55, 15); val(718, 70, 367, 34, iznos, 23, 'right', 12);
    lab(398, 114, 'IBAN ili broj računa<br>platitelja:', 165, 15); val(572, 114, 513, 36, '', 21);
    lab(400, 156, 'Model:', 90, 15); val(400, 170, 97, 36, '', 21);
    lab(547, 156, 'Poziv na broj platitelja:', 300, 15); val(547, 172, 538, 34, '', 21);
    lab(398, 216, 'IBAN ili broj računa<br>primatelja:', 165, 15); val(572, 214, 513, 36, IBAN, 22, 'left', 30);
    lab(400, 258, 'Model:', 90, 15); val(400, 272, 97, 36, 'HR01', 22, 'center');
    lab(547, 258, 'Poziv na broj primatelja:', 300, 15); val(547, 272, 538, 36, POZIV, 22, 'left', 16);
    lab(385, 320, 'Šifra namjene:', 150, 15); val(400, 338, 97, 38, 'ELEC', 22, 'center');
    lab(400, 384, 'Datum izvršenja:', 150, 15); val(400, 398, 193, 32, '', 20);
    lab(548, 320, 'Opis<br>plaćanja:', 70, 15);
    box(620, 314, 465, 116, '#fff', 2);
    ['Šifra kupca: ' + SIFRA, 'Račun za razdoblje', '01.01.22 - 31.01.22', 'datum dospijeća: 22.02.2022'].forEach(function (t, i) {
      box(620, 314 + i * 29, 465, 29, null, 1, '<div style="font-size:' + u(20) + ';line-height:' + u(27) + ';padding-left:' + u(16) + ';color:#111">' + t + '</div>');
    });
    box(62, 430, 1026, 195, '#fff', 2);
    box(487, 430, 310, 195, null, 2); lab(495, 437, 'Pečat korisnika PU', 250, 15);
    box(797, 430, 291, 195, null, 2); lab(805, 437, 'Potpis korisnika PU', 250, 15);
    o += '<img alt="" src="/slike/uplatnica-barkod.png" style="position:absolute;left:' + u(80) + ';top:' + u(445) + ';width:' + u(388) + ';height:' + u(165) + '">';
    o += '<div style="position:absolute;left:' + u(38) + ';top:' + u(610) + ';transform:rotate(-90deg);transform-origin:left top;font-size:' + u(14) + ';color:' + BOJA + ';font-weight:700;white-space:nowrap">Obr. HUB 3A -</div>';
    box(1120, 62, 402, 563, '#fff', 2);
    box(1120, 62, 402, 45, T1, 2); lab(1127, 66, '<b>Valuta i iznos:</b>', 200, 15);
    o += '<div style="position:absolute;left:' + u(1260) + ';top:' + u(76) + ';width:' + u(250) + ';text-align:right;font-size:' + u(23) + ';color:#111">' + iznos + '</div>';
    box(1120, 107, 402, 48, T1, 1); lab(1127, 112, 'IBAN (račun) platitelja ili Platitelj:', 380, 14);
    o += '<div style="position:absolute;left:' + u(1135) + ';top:' + u(130) + ';font-size:' + u(19) + ';color:#111">' + esc(podaci.ime) + '</div>';
    box(1120, 165, 402, 48, T1, 1); lab(1127, 170, 'Model i poziv na broj platitelja:', 380, 14);
    box(1120, 215, 402, 55, T1, 1); lab(1127, 219, 'IBAN (račun) primatelja:', 380, 14);
    o += '<div style="position:absolute;left:' + u(1135) + ';top:' + u(240) + ';font-size:' + u(21) + ';color:#111">' + IBAN + '</div>';
    box(1120, 272, 402, 48, T1, 1); lab(1127, 277, 'Model i poziv na broj primatelja:', 380, 14);
    o += '<div style="position:absolute;left:' + u(1135) + ';top:' + u(297) + ';font-size:' + u(21) + ';color:#111">HR01 &nbsp;' + POZIV + '</div>';
    box(1120, 322, 402, 108, T1, 1); lab(1127, 326, 'Opis plaćanja:', 380, 14);
    o += '<div style="position:absolute;left:' + u(1135) + ';top:' + u(346) + ';font-size:' + u(19) + ';line-height:' + u(20) + ';color:#111">Šifra kupca: ' + SIFRA + '<br>Račun za razdoblje<br>01.01.22 - 31.01.22<br>datum dospijeća: 22.02.2022</div>';
    box(1120, 430, 402, 195, '#fff', 2); lab(1127, 437, 'Ovjera', 200, 15);
    return '<div class="upl-min"><div class="upl-okvir"><div class="upl-slika" style="aspect-ratio:1500/604"><div style="position:absolute;left:' + u(-32) + ';top:' + u(-26) + ';width:' + u(1560) + ';height:' + u(660) + '">' + o + '</div></div></div></div>';
  }

  function iscrtajUpl(k) {
    k.innerHTML = '<h2>Uplatnica za Vaš primjer</h2>' +
      '<p>Upišite ime, prezime i adresu; ostala su polja neutralna. Iznos se preuzima iz kalkulatora iznad. To je <strong>ilustracija, a ne važeća uplatnica</strong>: IBAN, poziv na broj i šifra kupca su izmišljeni, a 2D barkod je samo dekorativan.</p>' +
      '<div class="ploca">' +
      '<div class="mreza-polja">' + polje('upl-ime', 'Ime i prezime', 'maxlength="30" autocomplete="off"') + polje('upl-ulica', 'Ulica i kućni broj', 'maxlength="30" autocomplete="off"') + polje('upl-mjesto', 'Poštanski broj i mjesto', 'maxlength="30" autocomplete="off"') + '</div>' +
      '<span class="polje-oznaka">Iznos na uplatnici</span>' + pilule('upl-iz', [['prije', 'Po cijenama prije poskupljenja (<span id="upl-iznos-prije">–</span> €)'], ['sada', 'Po današnjim cijenama (<span id="upl-iznos-sada">–</span> €)']], 'prije') +
      '<p class="bilj">Najprije izračunajte račun u kalkulatoru iznad. Razdoblje na uplatnici (01.01.22 – 31.01.22) i datum dospijeća (22.02.2022) samo su primjer.</p>' +
      '<p><button type="button" class="gumb" id="upl-gumb">Prikaži uplatnicu</button> <button type="button" class="gumb gumb-sekundarni" id="upl-ispis-gumb" hidden>Ispiši na A4</button></p>' +
      '<div id="upl-info" class="poruka-upozorenje" hidden></div></div>' +
      '<div id="upl-rez"></div>';
    el('upl-gumb').addEventListener('click', prikaziUpl);
    el('upl-ispis-gumb').addEventListener('click', ispisiUpl);
  }
  function podaciUpl() {
    var info = el('upl-info'), g = [];
    var ime = el('upl-ime').value.trim().toUpperCase(), ulica = el('upl-ulica').value.trim().toUpperCase(), mjesto = el('upl-mjesto').value.trim().toUpperCase();
    if (!ime) { g.push('Upišite ime i prezime.'); }
    if (!ulica) { g.push('Upišite ulicu i kućni broj.'); }
    if (!mjesto) { g.push('Upišite poštanski broj i mjesto.'); }
    if (!zadnji) { g.push('Najprije izračunajte račun u kalkulatoru iznad.'); }
    if (g.length) { info.hidden = false; info.innerHTML = g.map(esc).join('<br>'); return null; }
    info.hidden = true;
    var koji = document.querySelector('input[name="upl-iz"]:checked').value;
    return { ime: ime, ulica: ulica, mjesto: mjesto, iznos: eur(zadnji[koji]) };
  }
  var zadnjaSlika = '';
  function prikaziUpl() {
    var p = podaciUpl(); if (!p) { return; }
    zadnjaSlika = slikaUplatnice(p);
    el('upl-rez').innerHTML = '<div class="upl-sw">' + zadnjaSlika + '</div>';
    el('upl-ispis-gumb').hidden = false;
  }
  function ispisiUpl() {
    if (!zadnjaSlika) { return; }
    var c = document.createElement('div'); c.id = 'upl-ispis';
    c.innerHTML = '<div class="upl-sw">' + zadnjaSlika + '</div>' +
      '<p class="upl-nap">Ilustracija s neutralnim podacima; nije važeća uplatnica i ne može se koristiti za plaćanje.</p>';
    document.body.appendChild(c);
    document.body.classList.add('ispis-upl');
    function gotovo() { document.body.classList.remove('ispis-upl'); if (c.parentNode) { c.parentNode.removeChild(c); } window.removeEventListener('afterprint', gotovo); }
    window.addEventListener('afterprint', gotovo);
    window.print();
  }

  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t && t.getAttribute && t.getAttribute('inputmode') === 'numeric' && t.value.length > 7) { t.value = t.value.slice(0, 7); }
  });

  var k = el('prije-kalk'), uu = el('prije-uplatnica');
  if (k && uu) { iscrtajKalk(k); iscrtajUpl(uu); }
  window.PrijePoskupljenja = { prijeKn: prijeKn, sadaEur: sadaEur, TECAJ: TECAJ };
})();
