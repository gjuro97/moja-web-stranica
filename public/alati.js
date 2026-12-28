/* Alati: Informativni izračun računa i Usporedba tarifnih modela.
   Sve se računa u pregledniku; nikakvi se podaci ne šalju.
   ----------------------------------------------------------------
   CIJENE: ažurirati u izvor/cijene.json (jedino mjesto), zatim node build.js.
   Cijene energije: Uredba NN 101/2026. Mrežne tarife: HERA, NN 150/2025.
   Naknade: OIE (NN 24/2024), solidarna naknada. Opskrbna naknada: primjer računa HEP Opskrbe (Hepi). */
(function () {
  'use strict';

  /* CIJENE-POCETAK (upisuje build.js iz izvor/cijene.json, ne mijenjati ručno) */
  var CIJENE = {"vrijediOd":"2026-10-01","vrijediDo":"2027-03-31","provjereno":"10. 12. 2026.","uredba":"NN 101/2026","mrezneTarife":"NN 150/2025","EN":{"JT":0.091324,"VT":0.097189,"NT":0.047688},"DIS":{"JT":0.037608,"VT":0.044446,"NT":0.020514},"PRI":{"JT":0.014716,"VT":0.021256,"NT":0.008175},"OIE":0.013239,"SOL":0.003982,"OPSK":0.982,"MJ":1.983,"PDV":0.13,"PRAG":3000,"UVECANJE":1.35};
  /* CIJENE-KRAJ */
  var CIJENE_OD = hrDatum(parseDatum(CIJENE.vrijediOd)), CIJENE_DO = hrDatum(parseDatum(CIJENE.vrijediDo));

  // ---------- pomoćne funkcije ----------
  function r2(x) { return Math.round((x + 1e-9) * 100) / 100; }
  function fmt(x, d) {
    var s = Math.abs(x).toFixed(d);
    var dijelovi = s.split('.');
    dijelovi[0] = dijelovi[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return (x < 0 ? '−' : '') + dijelovi.join(',');
  }
  function eur(x) { return fmt(x, 2); }
  function f6(x) { return fmt(x, 6); }
  function broj(x) { return fmt(x, 0); }
  function dec1(x) { return fmt(x, 1); }
  function el(id) { return document.getElementById(id); }
  function parseDec(v) { v = String(v).trim().replace(/\s/g, '').replace(',', '.'); return v === '' ? NaN : Number(v); }
  function parseDatum(iso) { if (!iso) { return null; } var d = iso.split('-'); return new Date(Date.UTC(+d[0], +d[1] - 1, +d[2])); }
  function danaIzmedu(a, b) { return Math.round((b - a) / 86400000); }
  function hrDatum(d) { return d.getUTCDate() + '. ' + (d.getUTCMonth() + 1) + '. ' + d.getUTCFullYear() + '.'; }
  function hrDatumKratko(d) { return d.getUTCDate() + '. ' + (d.getUTCMonth() + 1) + '.'; }
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function danasISO() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }

  // ---------- jezgra izračuna ----------
  // ul: {model:'bijeli'|'plavi', mjeseci:1|6, vt, nt (bijeli) ili jt (plavi), dosad, opsk}
  function izracunaj(ul) {
    var C = CIJENE, bijeli = ul.model === 'bijeli';
    var v = bijeli ? ul.vt : ul.jt, n = bijeli ? ul.nt : 0;
    var ukupno = v + n;
    var dosad = ul.dosad || 0;
    var iznadPraga = Math.min(Math.max(dosad + ukupno - C.PRAG, 0), ukupno);   // kWh ovog razdoblja iznad praga
    // Mjesečni računi uvijek po osnovnoj cijeni; višak se obračunava zasebno nakon 6 mjeseci (naše tumačenje).
    var visak = ul.mjeseci === 6 ? iznadPraga : 0;
    var visakV = ukupno > 0 ? Math.round(visak * v / ukupno) : 0, visakN = visak - visakV;
    var redovi = [];
    // grupa: 'o' = opskrba (račun opskrbljivača), 'm' = mreža (HEP ODS / HOPS); iz = broj izvora na stranici Izvori
    function dodaj(naziv, kol, cijena, iznos, jedinica, grupa, iz) {
      redovi.push({ naziv: naziv, kol: kol, cijena: cijena, iznos: iznos === undefined ? r2(kol * cijena) : iznos, jedinica: jedinica || 'kWh', grupa: grupa || 'o', iz: iz || [] });
    }
    if (bijeli) {
      dodaj('Energija, viša tarifa', v - visakV, C.EN.VT, undefined, 'kWh', 'o', [12]);
      if (visakV > 0) { dodaj('Energija, viša tarifa, iznad praga (+35 %)', visakV, C.EN.VT * C.UVECANJE, undefined, 'kWh', 'o', [12]); }
      dodaj('Energija, niža tarifa', n - visakN, C.EN.NT, undefined, 'kWh', 'o', [12]);
      if (visakN > 0) { dodaj('Energija, niža tarifa, iznad praga (+35 %)', visakN, C.EN.NT * C.UVECANJE, undefined, 'kWh', 'o', [12]); }
    } else {
      dodaj('Energija', v - visakV, C.EN.JT, undefined, 'kWh', 'o', [12]);
      if (visakV > 0) { dodaj('Energija, iznad praga (+35 %)', visakV, C.EN.JT * C.UVECANJE, undefined, 'kWh', 'o', [12]); }
    }
    var sol = r2(ukupno * C.SOL);
    dodaj('Solidarna naknada', ukupno, C.SOL, undefined, 'kWh', 'o', [14, 15]);
    dodaj('Naknada za OIE', ukupno, C.OIE, undefined, 'kWh', 'o', [16]);
    dodaj('Opskrbna naknada', ul.mjeseci, ul.opsk, r2(ul.mjeseci * ul.opsk), 'mj.', 'o', []);
    dodaj('Popust na solidarnu naknadu', 1, 0, -sol, '', 'o', [14]);
    if (bijeli) {
      dodaj('Distribucija, viša tarifa', v, C.DIS.VT, undefined, 'kWh', 'm', [17]);
      dodaj('Distribucija, niža tarifa', n, C.DIS.NT, undefined, 'kWh', 'm', [17]);
    } else { dodaj('Distribucija', v, C.DIS.JT, undefined, 'kWh', 'm', [17]); }
    dodaj('Naknada za mjernu uslugu', ul.mjeseci, C.MJ, r2(ul.mjeseci * C.MJ), 'mj.', 'm', [17]);
    if (bijeli) {
      dodaj('Prijenos, viša tarifa', v, C.PRI.VT, undefined, 'kWh', 'm', [17]);
      dodaj('Prijenos, niža tarifa', n, C.PRI.NT, undefined, 'kWh', 'm', [17]);
    } else { dodaj('Prijenos', v, C.PRI.JT, undefined, 'kWh', 'm', [17]); }
    var bez = 0; redovi.forEach(function (r) { bez += r.iznos; }); bez = r2(bez);
    var pdv = r2(bez * C.PDV);
    return { redovi: redovi, bez: bez, pdv: pdv, ukupno: r2(bez + pdv), kwh: ukupno, visak: visak, iznadPraga: iznadPraga, dosad: dosad };
  }

  // Rezultat: ukupni iznos, sažetak po skupinama i (na klik) formula za svaku stavku računa
  function izv(niz) { return niz.map(function (i) { return '<a class="iz" href="/izvori/#iz' + i + '">[' + i + ']</a>'; }).join(''); }
  function formulaReda(r) {
    if (r.naziv.indexOf('Popust') === 0) { return 'jednako solidarnoj naknadi, oduzima se'; }
    var kol = broj(r.kol) + (r.jedinica === 'mj.' ? ' mj.' : ' kWh');
    var cij = r.jedinica === 'mj.' ? fmt(r.cijena, 3) + ' €/mj.' : f6(r.cijena) + ' €/kWh';
    return kol + ' × ' + cij;
  }
  // Napomena "Cijena energije nije isto što i cijena struje": brojke iz istih cijena kao stranica 100 kWh (gen_100kwh.py)
  function napomenaCijene() {
    var C = CIJENE, kwh = (C.EN.JT + C.DIS.JT + C.PRI.JT + C.OIE) * (1 + C.PDV);
    var fixBez = r2(C.OPSK) + r2(C.MJ), fix = r2(fixBez * (1 + C.PDV));
    var bez300 = r2(r2(300 * C.EN.JT) + r2(300 * C.DIS.JT) + r2(300 * C.PRI.JT) + r2(300 * C.OIE));
    var uk300 = r2(r2(bez300 + fixBez) * (1 + C.PDV));
    return '<div class="kutija upozorenje napomena-cijena"><h4>Cijena energije nije isto što i cijena struje</h4><p>Kad se kaže da struja košta toliko eura po kWh, obično se misli samo na energiju, jednu od stavki računa. ' +
      'Za plavi model energija stoji ' + fmt(C.EN.JT, 3) + '\u00a0€/kWh, a s mrežarinom, naknadom za obnovljive izvore i PDV-om jedan kWh stoji ' + fmt(kwh, 3) + '\u00a0€. ' +
      'Uz to se svaki mjesec plaćaju opskrbna i mjerna naknada (' + eur(fix) + '\u00a0€ s PDV-om). Zato 300 kWh u jednom mjesecu ne košta samo ' + eur(r2(300 * C.EN.JT)) + '\u00a0€ (koliko stoji energija), nego ' + eur(uk300) + '\u00a0€. ' +
      'Kad uspoređujete cijene, provjerite uspoređujete li samo energiju ili ukupan iznos na računu.</p></div>';
  }
  function tablicaRacuna(rez, naslovUkupno) {
    var zbroj = { o: 0, m: 0 }, en = 0;
    rez.redovi.forEach(function (r) { zbroj[r.grupa] += r.iznos; if (r.naziv.indexOf('Energija') === 0) { en += r.iznos; } });
    var ostaloO = zbroj.o - en;
    var sazetak = [
      ['Energija (cijena po Uredbi)', en],
      ['Ostale stavke opskrbljivača (OIE, opskrbna naknada, solidarna naknada i popust)', ostaloO],
      ['Mreža: distribucija, prijenos i mjerna usluga (HEP ODS i HOPS)', zbroj.m],
      ['PDV 13 %', rez.pdv]
    ];
    var t = '<div class="racun-ukupno"><span>' + (naslovUkupno || 'Ukupno za platiti') + '</span><strong>' + eur(rez.ukupno) + ' €</strong></div>';
    if (!naslovUkupno) { t += napomenaCijene(); }   // kod elektrane napomena bi samo ponavljala
    t += '<table class="tab-rez racun-sazetak"><tbody>' + sazetak.map(function (z) {
      var udio = rez.ukupno > 0 ? Math.round(z[1] / rez.ukupno * 100) : 0;
      return '<tr><td>' + z[0] + '<span class="udio-traka"><i style="width:' + Math.max(0, Math.min(udio, 100)) + '%"></i></span></td><td class="d">' + eur(z[1]) + ' €<small class="kn">' + udio + ' %</small></td></tr>';
    }).join('') + '</tbody></table>';
    var red = function (r) {
      return '<tr><td>' + r.naziv + (r.iz.length ? ' ' + izv(r.iz) : (r.naziv === 'Opskrbna naknada' ? ' <span class="oznaka-nase">vaš unos</span>' : '')) +
        '<small class="formula">' + formulaReda(r) + '</small></td><td class="d">' + eur(r.iznos) + '</td></tr>';
    };
    var sek = function (naziv, g) {
      var rr = rez.redovi.filter(function (r) { return r.grupa === g; });
      return '<tr class="sek"><td colspan="2">' + naziv + '</td></tr>' + rr.map(red).join('') +
        '<tr class="zb"><td>Zbroj</td><td class="d">' + eur(r2(zbroj[g])) + '</td></tr>';
    };
    t += '<details class="racun-detalji"><summary>Prikaži formulu i sve stavke računa</summary>' +
      '<p class="bilj">Svaka stavka = količina × jedinična cijena (bez PDV-a), zaokruženo na cent. Broj u zagradi vodi na službeni izvor cijene.</p>' +
      '<div class="tab-omot"><table class="tab-rez racun-stavke"><thead><tr><th>Stavka i formula</th><th class="d">Iznos €</th></tr></thead><tbody>' +
      sek('Obračun opskrbe (opskrbljivač)', 'o') + sek('Obračun mreže (HEP ODS i HOPS)', 'm') +
      '<tr class="zb"><td>Ukupno bez PDV-a<small class="formula">' + eur(r2(zbroj.o)) + ' + ' + eur(r2(zbroj.m)) + '</small></td><td class="d">' + eur(rez.bez) + '</td></tr>' +
      '<tr><td>PDV 13 %<small class="formula">' + eur(rez.bez) + ' × 0,13</small></td><td class="d">' + eur(rez.pdv) + '</td></tr>' +
      '<tr class="uk"><td>Ukupno za platiti<small class="formula">' + eur(rez.bez) + ' + ' + eur(rez.pdv) + '</small></td><td class="d">' + eur(rez.ukupno) + ' €</td></tr>' +
      '</tbody></table></div></details>';
    return t;
  }

  function tablicaPraga(rez, mjeseci) {
    var z = rez.dosad + rez.kwh, ost = Math.max(CIJENE.PRAG - z, 0);
    var t = '<h3>Prag od 3.000 kWh u šest mjeseci</h3><table class="tab-bez"><tbody>';
    if (mjeseci === 1) { t += '<tr><td>Do zadnjeg obračuna od 1. 10.</td><td class="d">' + broj(rez.dosad) + ' kWh</td></tr>'; }
    t += '<tr><td>Ovaj obračun</td><td class="d">' + broj(rez.kwh) + ' kWh</td></tr>' +
      '<tr class="zb"><td>Ukupno u razdoblju</td><td class="d">' + broj(z) + ' kWh</td></tr>' +
      '<tr><td>' + (z > CIJENE.PRAG ? (mjeseci === 1 ? 'Iznad praga (obračunava se nakon 6 mjeseci)' : 'Iznad praga (u ovom obračunu)') : 'Do praga ostaje') + '</td><td class="d">' +
      broj(z > CIJENE.PRAG ? (mjeseci === 1 ? z - CIJENE.PRAG : rez.visak) : ost) + ' kWh</td></tr></tbody></table>';
    if (mjeseci === 1) {
      t += '<p class="bilj">Mjesečni računi ostaju po osnovnoj cijeni. Prema našem tumačenju, potrošnja iznad praga obračunava se zasebno nakon završetka šestomjesečnog razdoblja, uz energiju skuplju 35 %.' +
        (z > CIJENE.PRAG ? ' <strong>Do sada ste iznad praga, pa vas čeka naknadni obračun za ' + broj(z - CIJENE.PRAG) + ' kWh.</strong>' : '') + '</p>';
    }
    return t;
  }

  // ---------- obrazac za "Informativni izračun" ----------
  function polje(id, oznaka, tip, vr, dodatno) {
    var atr = tip === 'number' ? 'type="text" inputmode="numeric" maxlength="7" autocomplete="off" ' : 'type="' + tip + '" ';
    return '<div><label for="' + id + '">' + oznaka + '</label><input id="' + id + '" ' + atr +
      (vr !== undefined ? 'value="' + vr + '" ' : '') + (dodatno || '') + '></div>';
  }
  function pilule(ime, opcije, prvi) {
    return '<div class="pilule" role="radiogroup">' + opcije.map(function (o, i) {
      return '<label><input type="radio" name="' + ime + '" value="' + o[0] + '"' + (o[0] === prvi ? ' checked' : '') + '> ' + o[1] + '</label>';
    }).join('') + '</div>';
  }
  function forma(p, nacin) {
    var h = '<div class="ploca"><h3>1. Obračun i tarifni model</h3>' +
      '<span class="polje-oznaka">Obračun</span>' + pilule(p + '-obr', [['1', 'Mjesečni'], ['6', 'Šestomjesečni']], '1') +
      '<span class="polje-oznaka">Tarifni model</span>' + pilule(p + '-mod', [['plavi', 'Plavi (jedna tarifa)'], ['bijeli', 'Bijeli (viša/niža)']], 'bijeli') +
      '<h3>2. ' + (nacin === 'procjena' ? 'Stanja brojila (cijeli broj, bez decimala)' : 'Potrošnja u razdoblju (kWh)') + '</h3>';
    if (nacin === 'procjena') {
      h += '<div class="mreza-polja">' + polje(p + '-d1', 'Zadnji obračun, datum', 'date') + polje(p + '-v1', 'Viša tarifa (1.8.1)', 'number', '', 'data-vt="1"') + polje(p + '-n1', 'Niža tarifa (1.8.2)', 'number', '', 'data-nt="1"') + '</div>' +
        '<div class="mreza-polja">' + polje(p + '-d2', 'Danas, datum', 'date', danasISO()) + polje(p + '-v2', 'Viša tarifa (1.8.1)', 'number') + polje(p + '-n2', 'Niža tarifa (1.8.2)', 'number') + '</div>' +
        '<div class="mreza-polja">' + polje(p + '-d3', 'Sljedeći obračun, datum', 'date') + '</div>';
    } else {
      h += '<div class="mreza-polja dva">' + polje(p + '-v', 'Viša tarifa, kWh', 'number') + polje(p + '-n', 'Niža tarifa, kWh', 'number') + '</div>';
    }
    h += '<div id="' + p + '-dosad-okvir"><div class="mreza-polja dva">' + polje(p + '-dosad', 'Potrošnja od ' + CIJENE_OD + ' do zadnjeg obračuna, kWh (za prag od 3.000 kWh)', 'number', '0') + '</div></div>' +
      '<h3>3. Opskrbna naknada</h3><div class="mreza-polja dva">' + polje(p + '-opsk', 'Opskrbna naknada, €/mjesec (bez PDV-a)', 'text', '0,982', 'inputmode="decimal" maxlength="8"') + '</div>' +
      '<p class="bilj">Iznos s primjera računa HEP Opskrbe (Hepi). Ako imate drugog opskrbljivača, upišite iznos sa svog računa.</p>' +
      '<p><button type="button" class="gumb" id="' + p + '-gumb">Izračunaj</button></p></div>' +
      '<div id="' + p + '-rez" aria-live="polite"></div>';
    return h;
  }

  function procitajOpce(p) {
    var obr = document.querySelector('input[name="' + p + '-obr"]:checked').value;
    var mod = document.querySelector('input[name="' + p + '-mod"]:checked').value;
    return { mjeseci: +obr, model: mod };
  }
  // Cijeli broj do 7 znamenki (najviše 9.999.999), bez decimala, razmaka i predznaka.
  function cijeliBroj(id, naziv, greske) {
    var polje = el(id), vr = polje.value.trim();
    if (vr === '') { greske.push('Upišite: ' + naziv + '.'); return NaN; }
    if (!/^[0-9]{1,7}$/.test(vr)) { greske.push(naziv + ': upišite cijeli broj od najviše 7 znamenki, bez decimala, razmaka i drugih znakova.'); return NaN; }
    return Number(vr);
  }
  function poruka(vrsta, tekst) { return '<div class="poruka-' + vrsta + '">' + tekst + '</div>'; }

  function upozorenjaCijena(datumKraja) {
    var C = CIJENE, o = '';
    var kraj = datumKraja || parseDatum(danasISO());
    if (kraj < parseDatum(C.vrijediOd) || kraj > parseDatum(C.vrijediDo)) {
      o += poruka('upozorenje', '<strong>Cijene možda više ne vrijede.</strong> Ugrađene cijene vrijede od ' + CIJENE_OD + ' do ' + CIJENE_DO + ', a razdoblje koje računate je izvan tog roka. Rezultat je samo orijentacijski; provjerite važeće cijene.');
    }
    var danas = parseDatum(danasISO());
    if (danas > parseDatum(C.vrijediDo)) {
      o += poruka('upozorenje', 'Ugrađene cijene vrijede do ' + CIJENE_DO + ', a danas je već nakon tog datuma. Provjerite jesu li u međuvremenu objavljene nove cijene.');
    }
    return o;
  }

  function prikaziRez(p, html) { el(p + '-rez').innerHTML = html; }

  function osvjeziPrikaz(p, nacin) {
    var o = procitajOpce(p);
    el(p + '-dosad-okvir').hidden = o.mjeseci === 6;
    var bijeli = o.model === 'bijeli';
    var oznake = {
      'procjena': [['v1', 'Viša tarifa (1.8.1)', 'Stanje brojila (1.8.0)'], ['v2', 'Viša tarifa (1.8.1)', 'Stanje brojila (1.8.0)']],
      'poznato': [['v', 'Viša tarifa, kWh', 'Potrošnja, kWh']]
    }[nacin];
    oznake.forEach(function (x) { var l = document.querySelector('label[for="' + p + '-' + x[0] + '"]'); if (l) { l.textContent = bijeli ? x[1] : x[2]; } });
    ['n', 'n1', 'n2'].forEach(function (k) { var i = el(p + '-' + k); if (i) { i.parentNode.hidden = !bijeli; } });
  }

  function pokreniProcjenu(p) {
    var o = procitajOpce(p), greske = [], bijeli = o.model === 'bijeli';
    var d1 = parseDatum(el(p + '-d1').value), d2 = parseDatum(el(p + '-d2').value), d3 = parseDatum(el(p + '-d3').value);
    if (!d1) { greske.push('Upišite datum zadnjeg obračuna.'); }
    if (!d2) { greske.push('Upišite današnji datum.'); }
    if (!d3) { greske.push('Upišite datum sljedećeg obračuna.'); }
    var v1 = cijeliBroj(p + '-v1', 'Stanje brojila na zadnjem obračunu', greske), v2 = cijeliBroj(p + '-v2', 'Današnje stanje brojila', greske);
    var n1 = 0, n2 = 0;
    if (bijeli) { n1 = cijeliBroj(p + '-n1', 'Stanje niže tarife na zadnjem obračunu', greske); n2 = cijeliBroj(p + '-n2', 'Današnje stanje niže tarife', greske); }
    var opsk = parseDec(el(p + '-opsk').value); if (!isFinite(opsk) || opsk < 0 || opsk > 20) { greske.push('Opskrbna naknada: upišite mjesečni iznos u eurima bez PDV-a, između 0 i 20, npr. 0,982.'); }
    var dosad = o.mjeseci === 1 ? cijeliBroj(p + '-dosad', 'Potrošnja od ' + hrDatumKratko(parseDatum(CIJENE.vrijediOd)) + ' do zadnjeg obračuna', greske) : 0;
    if (d1 && d2 && d3 && !(d1 < d2 && d2 <= d3)) { greske.push('Datumi su u pogrešnom redoslijedu: zadnji obračun mora biti prije današnjeg datuma, a današnji datum ne smije biti nakon sljedećeg obračuna.'); }
    if (!greske.length && (v2 < v1 || (bijeli && n2 < n1))) {
      greske.push('Današnje stanje brojila manje je od stanja na zadnjem obračunu, pa izračun nije moguć. Mogući razlozi: zadnji obračun bio je prema procjeni, stanje brojila pogrešno je očitano ili je brojilo neispravno. Provjerite unos i račun.');
    }
    if (greske.length) { prikaziRez(p, poruka('greska', greske.map(esc).join('<br>'))); return; }

    var dana12 = danaIzmedu(d1, d2), dana23 = danaIzmedu(d2, d3);
    var prV = (v2 - v1) / dana12, prN = (n2 - n1) / dana12;
    var krajV = v2 + prV * dana23, krajN = n2 + prN * dana23;
    var potV = Math.round(krajV - v1), potN = bijeli ? Math.round(krajN - n1) : 0;
    var rez = izracunaj({ model: o.model, mjeseci: o.mjeseci, vt: potV, nt: potN, jt: potV, dosad: dosad, opsk: opsk });
    var pocetak = new Date(d1.getTime() + 86400000);

    var h = upozorenjaCijena(d3);
    if (dana12 < 7) { h += poruka('upozorenje', 'Razmak između zadnjeg obračuna i danas je kraći od 7 dana, pa je procjena nepouzdana.'); }
    h += '<div class="ploca"><h3>Rezultat</h3><table class="tab-bez"><thead><tr><th></th>' + (bijeli ? '<th class="d">Viša tarifa</th><th class="d">Niža tarifa</th>' : '<th class="d">Potrošnja</th>') + '</tr></thead><tbody>' +
      '<tr><td>Prosječna potrošnja po danu</td><td class="d">' + dec1(prV) + ' kWh</td>' + (bijeli ? '<td class="d">' + dec1(prN) + ' kWh</td>' : '') + '</tr>' +
      '<tr><td>Procijenjeno stanje na ' + hrDatum(d3) + '</td><td class="d">' + broj(Math.round(krajV)) + '</td>' + (bijeli ? '<td class="d">' + broj(Math.round(krajN)) + '</td>' : '') + '</tr></tbody></table>' +
      '<h3>Potrošnja u razdoblju ' + hrDatumKratko(pocetak) + ' – ' + hrDatum(d3) + '</h3><table class="tab-bez"><tbody>' +
      (bijeli ? '<tr><td>Viša tarifa</td><td class="d">' + broj(potV) + ' kWh</td></tr><tr><td>Niža tarifa</td><td class="d">' + broj(potN) + ' kWh</td></tr>' : '') +
      '<tr class="zb"><td>Ukupno</td><td class="d">' + broj(potV + potN) + ' kWh</td></tr></tbody></table>' +
      tablicaPraga(rez, o.mjeseci) + '<h3>Račun za cijelo razdoblje</h3>' + tablicaRacuna(rez) +
      '<p class="bilj">Procjena je linearna: prosjek od zadnjeg obračuna do danas protegnut je do datuma sljedećeg obračuna. To je naša prognoza, a stvarni obračun radi operator na temelju očitanja ili procjene.' +
      (rez.visak > 0 ? ' Višak iznad praga dijeli se između više i niže tarife razmjerno potrošnji (naša pretpostavka).' : '') + '</p></div>';
    prikaziRez(p, h);
  }

  function pokreniPoznato(p) {
    var o = procitajOpce(p), greske = [], bijeli = o.model === 'bijeli';
    var v = cijeliBroj(p + '-v', bijeli ? 'Potrošnja u višoj tarifi' : 'Potrošnja', greske), n = bijeli ? cijeliBroj(p + '-n', 'Potrošnja u nižoj tarifi', greske) : 0;
    var opsk = parseDec(el(p + '-opsk').value); if (!isFinite(opsk) || opsk < 0 || opsk > 20) { greske.push('Opskrbna naknada: upišite mjesečni iznos u eurima bez PDV-a, između 0 i 20, npr. 0,982.'); }
    var dosad = o.mjeseci === 1 ? cijeliBroj(p + '-dosad', 'Potrošnja od ' + hrDatumKratko(parseDatum(CIJENE.vrijediOd)) + ' do zadnjeg obračuna', greske) : 0;
    if (!greske.length && v + n === 0) { greske.push('Upišite potrošnju veću od nule.'); }
    if (greske.length) { prikaziRez(p, poruka('greska', greske.map(esc).join('<br>'))); return; }
    var rez = izracunaj({ model: o.model, mjeseci: o.mjeseci, vt: v, nt: n, jt: v, dosad: dosad, opsk: opsk });
    var h = upozorenjaCijena(null) + '<div class="ploca"><h3>Rezultat</h3>' + tablicaPraga(rez, o.mjeseci) + '<h3>Račun</h3>' + tablicaRacuna(rez) +
      '<p class="bilj">Informativni izračun po cijenama koje vrijede od ' + CIJENE_OD + ' do ' + CIJENE_DO + ' Stvarni iznos ovisi o vašem računu, tarifnom modelu i opskrbljivaču.' +
      (rez.visak > 0 ? ' Višak iznad praga dijeli se između više i niže tarife razmjerno potrošnji (naša pretpostavka).' : '') + '</p></div>';
    prikaziRez(p, h);
  }

  // ---------- kartica "Sunčana elektrana" (ZOIE čl. 51., NN 78/2025) ----------
  // Netiranje (skupina 1: čl. 51. st. 8.–9. NN 83/2023; skupina 2: čl. 51. st. 21. NN 78/2025): sve na razliku preuzeto − predano po tarifi;
  // višak po tarifi otkup 0,8 × cijena energije iz Uredbe (provjereno na stvarnom računu).
  // Nova skupina (st. 5. i 7.): račun za svu preuzetu energiju, umanjenje = f × PKC × Eii, uz Epi < Eii: f × PKC × Epi. f = 0,9 ili kSO.
  function formaElektrana() {
    return '<div class="ploca"><h3>1. Vaša skupina</h3>' +
      '<span class="polje-oznaka">Kako se obračunava vaša elektrana?</span>' +
      pilule('c-skup', [['nova', 'Novi obračun (zahtjev od 1. 1. 2026.)'], ['prijelazna', 'Netiranje (skupina 1 ili 2)']], 'nova') +
      '<div id="c-vrsta-okvir"><span class="polje-oznaka">Vrsta kupca (piše u ugovoru o opskrbi)</span>' +
      pilule('c-vrsta', [['so', 'Samoopskrba (kSO)'], ['vp', 'Vlastita proizvodnja (0,9)']], 'so') +
      '<p class="bilj" id="c-kso-okvir">Za kućanstva faktor kSO iznosi 1, prema poticajnom okviru HERA-e <a class="iz" href="/izvori/#iz35">[35]</a>.</p></div>' +
      '<p class="bilj">Ne znate skupinu? <a href="/elektrana-koji-obracun/#brzo">Brzo prepoznajte svoju skupinu</a>. Netiranje (obračun razlike po tarifi) imaju skupine 1 i 2.</p>' +
      '<span class="polje-oznaka">Tarifni model</span>' + pilule('c-mod', [['plavi', 'Plavi (jedna tarifa)'], ['bijeli', 'Bijeli (viša/niža)']], 'bijeli') +
      '<h3>2. Energija u mjesecu (kWh, s računa ili brojila)</h3>' +
      '<div class="mreza-polja dva">' + polje('c-pv', 'Preuzeto, viša tarifa', 'number') + polje('c-pn', 'Preuzeto, niža tarifa', 'number') + '</div>' +
      '<div class="mreza-polja dva">' + polje('c-iv', 'Predano, viša tarifa', 'number') + polje('c-in', 'Predano, niža tarifa', 'number') + '</div>' +
      '<h3>3. Opskrbna naknada</h3><div class="mreza-polja dva">' + polje('c-opsk', 'Opskrbna naknada, €/mjesec (bez PDV-a)', 'text', '0,982', 'inputmode="decimal" maxlength="8"') + '</div>' +
      '<p><button type="button" class="gumb" id="c-gumb">Izračunaj</button></p></div><div id="c-rez" aria-live="polite"></div>';
  }
  function osvjeziElektranu() {
    var skup = document.querySelector('input[name="c-skup"]:checked').value, vrsta = document.querySelector('input[name="c-vrsta"]:checked').value;
    var bijeli = document.querySelector('input[name="c-mod"]:checked').value === 'bijeli';
    el('c-vrsta-okvir').hidden = skup !== 'nova';
    el('c-kso-okvir').hidden = vrsta !== 'so';
    [['c-pv', 'Preuzeto, viša tarifa', 'Preuzeto'], ['c-iv', 'Predano, viša tarifa', 'Predano']].forEach(function (x) {
      var l = document.querySelector('label[for="' + x[0] + '"]'); if (l) { l.textContent = bijeli ? x[1] : x[2]; }
    });
    ['c-pn', 'c-in'].forEach(function (k) { el(k).parentNode.hidden = !bijeli; });
  }
  function pokreniElektranu() {
    Array.prototype.forEach.call(document.querySelectorAll('input[type="radio"][name^="c-"]'), function (r) {
      r.addEventListener('change', function () { osvjeziElektranu(); el('c-rez').innerHTML = ''; });
    });
    el('c-gumb').addEventListener('click', izracunajElektranu);
    osvjeziElektranu();
  }
  // Prag se u ovoj kartici ne obračunava (unosi se samo jedan mjesec), pa se uvijek navodi.
  function napomenaPraga(kwh) {
    var sest = kwh * 6, izvor = ' <a class="iz" href="/izvori/#iz12">[12]</a>';
    if (sest > CIJENE.PRAG) {
      return poruka('upozorenje', '<strong>Prag od 3.000 kWh nije uračunat.</strong> Uz ' + broj(kwh) + ' kWh svaki mjesec u šest biste mjeseci došli do ' + broj(sest) + ' kWh. Za potrošnju iznad praga energija je 35 % skuplja' + izvor + ', pa bi ukupni trošak bio veći.');
    }
    return '<p class="bilj">Prag od 3.000 kWh u šest mjeseci nije uračunat. Za potrošnju iznad njega energija je 35 % skuplja' + izvor + '.</p>';
  }
  function izracunajElektranu() {
    var C = CIJENE, greske = [];
    var skup = document.querySelector('input[name="c-skup"]:checked').value, vrsta = document.querySelector('input[name="c-vrsta"]:checked').value;
    var model = document.querySelector('input[name="c-mod"]:checked').value, bijeli = model === 'bijeli';
    var pv = cijeliBroj('c-pv', bijeli ? 'Preuzeto u višoj tarifi' : 'Preuzeto', greske), pn = bijeli ? cijeliBroj('c-pn', 'Preuzeto u nižoj tarifi', greske) : 0;
    var iv = cijeliBroj('c-iv', bijeli ? 'Predano u višoj tarifi' : 'Predano', greske), inn = bijeli ? cijeliBroj('c-in', 'Predano u nižoj tarifi', greske) : 0;
    var opsk = parseDec(el('c-opsk').value); if (!isFinite(opsk) || opsk < 0 || opsk > 20) { greske.push('Opskrbna naknada: upišite mjesečni iznos u eurima bez PDV-a, između 0 i 20, npr. 0,982.'); }
    var f = vrsta === 'so' ? 1 : 0.9;   // kSO = 1 za kućanstva: HERA, Poticajni okvir (16. 7. 2026.)
    if (greske.length) { el('c-rez').innerHTML = poruka('greska', greske.map(esc).join('<br>')); return; }
    var h = upozorenjaCijena(null) + '<div class="ploca"><h3>Rezultat</h3>', ukupnoPlatiti;
    if (skup === 'nova') {
      var rez = izracunaj({ model: model, mjeseci: 1, vt: pv, nt: pn, jt: pv, dosad: 0, opsk: opsk });
      var epi = pv + pn, eii = iv + inn, en = 0;
      rez.redovi.forEach(function (r) { if (r.naziv.indexOf('Energija') === 0) { en += r.kol * r.cijena; } });   // PKC iz nezaokruženih iznosa
      var pkc = epi > 0 ? en / epi : 0;
      var ci = epi < eii ? f * pkc * epi / eii : f * pkc;
      var umanj = r2(ci * eii);
      ukupnoPlatiti = r2(Math.max(rez.ukupno - umanj, 0));
      h += '<div class="racun-ukupno"><span>Procjena: za platiti nakon umanjenja</span><strong>' + eur(ukupnoPlatiti) + '\u00a0€</strong></div>' +
        '<table class="tab-bez"><tbody>' +
        '<tr><td>Račun za svu preuzetu energiju (' + broj(epi) + ' kWh), s PDV-om<small class="formula">' + eur(rez.bez) + ' € + PDV ' + eur(rez.pdv) + ' €</small></td><td class="d">' + eur(rez.ukupno) + '\u00a0€</td></tr>' +
        '<tr><td>Umanjenje za predanu energiju (' + broj(eii) + ' kWh) <a class="iz" href="/izvori/#iz32">[32]</a>' +
        '<small class="formula">PKC = ' + fmt(en, 4) + ' € / ' + broj(epi) + ' kWh = ' + f6(pkc) + ' €/kWh; cijena predanog kWh = ' + fmt(f, 2) + ' × PKC' + (epi < eii ? ' × ' + broj(epi) + ' / ' + broj(eii) : '') + ' = ' + f6(ci) + ' €/kWh; ' + broj(eii) + ' kWh × ' + f6(ci) + '</small></td><td class="d">−' + eur(umanj) + '\u00a0€</td></tr>' +
        '<tr class="uk"><td>Za platiti (procjena)</td><td class="d">' + eur(ukupnoPlatiti) + '\u00a0€</td></tr></tbody></table>' +
        '<p class="bilj">Umanjenje oduzimamo od iznosa s PDV-om. Na računu nove skupine to još nismo provjerili, pa je iznos procjena.</p>' + napomenaPraga(epi) +
        (epi < eii ? poruka('upozorenje', 'Predali ste više nego što ste preuzeli, pa je cijena predanog kWh umanjena omjerom preuzeto / predano. Umanjenje zato iznosi najviše ' + fmt(f, 2) + ' × vrijednost preuzete energije.') : '') +
        '<h3>Račun prije umanjenja</h3>' + tablicaRacuna(rez, 'Prije umanjenja');
    } else {
      var nv = pv - iv, nn = pn - inn;
      var rez2 = izracunaj({ model: model, mjeseci: 1, vt: Math.max(nv, 0), nt: Math.max(nn, 0), jt: Math.max(nv, 0), dosad: 0, opsk: opsk });
      var visV = Math.max(-nv, 0), visN = Math.max(-nn, 0);
      var cv = bijeli ? C.EN.VT : C.EN.JT, otkV = r2(visV * 0.8 * cv), otkN = r2(visN * 0.8 * C.EN.NT), otk = r2(otkV + otkN);
      ukupnoPlatiti = r2(rez2.ukupno - otk);
      h += '<div class="racun-ukupno"><span>' + (ukupnoPlatiti < 0 ? 'Preplata nakon otkupa viška' : 'Za platiti nakon otkupa viška') + '</span><strong>' + eur(Math.abs(ukupnoPlatiti)) + '\u00a0€</strong></div>' +
        '<table class="tab-bez"><thead><tr><th></th>' + (bijeli ? '<th class="d">Viša tarifa</th><th class="d">Niža tarifa</th>' : '<th class="d">kWh</th>') + '</tr></thead><tbody>' +
        '<tr><td>Preuzeto − predano</td><td class="d">' + broj(nv) + '</td>' + (bijeli ? '<td class="d">' + broj(nn) + '</td>' : '') + '</tr>' +
        '<tr><td>Obračunava se (razlika, ako je pozitivna)</td><td class="d">' + broj(Math.max(nv, 0)) + '</td>' + (bijeli ? '<td class="d">' + broj(Math.max(nn, 0)) + '</td>' : '') + '</tr>' +
        '<tr><td>Višak za otkup</td><td class="d">' + broj(visV) + '</td>' + (bijeli ? '<td class="d">' + broj(visN) + '</td>' : '') + '</tr></tbody></table>' +
        '<table class="tab-bez"><tbody><tr><td>Račun za razliku, s PDV-om</td><td class="d">' + eur(rez2.ukupno) + '\u00a0€</td></tr>' +
        (otk > 0 ? '<tr><td>Otkup viška <a class="iz" href="/izvori/#iz33">[33]</a> <a class="iz" href="/izvori/#iz32">[32]</a><small class="formula">' +
          (visV > 0 ? broj(visV) + ' kWh × 0,8 × ' + f6(cv) : '') + (visV > 0 && visN > 0 ? ' + ' : '') + (visN > 0 ? broj(visN) + ' kWh × 0,8 × ' + f6(C.EN.NT) : '') +
          '</small></td><td class="d">−' + eur(otk) + '\u00a0€</td></tr>' : '') +
        '<tr class="uk"><td>' + (ukupnoPlatiti < 0 ? 'Preplata' : 'Za platiti') + '</td><td class="d">' + eur(Math.abs(ukupnoPlatiti)) + '\u00a0€</td></tr></tbody></table>' +
        (ukupnoPlatiti < 0 ? poruka('upozorenje', 'Vrijednost viška veća je od računa. HEP Opskrba u svojim uvjetima navodi da ostatak prenosi na buduća obračunska razdoblja <a class="iz" href="/izvori/#iz38">[38]</a>; kod drugog opskrbljivača provjerite njegove uvjete.') : '') +
        napomenaPraga(Math.max(nv, 0) + Math.max(nn, 0)) + '<h3>Račun za razliku</h3>' + tablicaRacuna(rez2, 'Prije otkupa viška');
    }
    h += '<p class="bilj">Informativni izračun za jedan mjesec, po cijenama koje vrijede od ' + CIJENE_OD + ' do ' + CIJENE_DO + ' Pretpostavke (cijena za otkup, PDV i umanjenje, prag) opisane su ispod alata u okviru „Kartica Sunčana elektrana: kako računa”. <a href="/vrijednost-predane-energije/">Kako se vrednuje predana energija</a></p></div>';
    el('c-rez').innerHTML = h;
  }

  function pokreniIzracun() {
    var korijen = el('alat-izracun'); if (!korijen) { return; }
    korijen.innerHTML =
      '<div class="kartice-tab" role="tablist"><button type="button" role="tab" id="tab-a" aria-selected="true" aria-controls="ploca-a">1. Procjena iz stanja brojila</button>' +
      '<button type="button" role="tab" id="tab-b" aria-selected="false" aria-controls="ploca-b">2. Izračun iz poznate potrošnje</button>' +
      '<button type="button" role="tab" id="tab-c" aria-selected="false" aria-controls="ploca-c">3. Sunčana elektrana</button></div>' +
      '<div id="ploca-a" role="tabpanel">' + forma('a', 'procjena') + '</div><div id="ploca-b" role="tabpanel" hidden>' + forma('b', 'poznato') + '</div>' +
      '<div id="ploca-c" role="tabpanel" hidden>' + formaElektrana() + '</div>';
    ['a', 'b'].forEach(function (p) {
      var nacin = p === 'a' ? 'procjena' : 'poznato';
      Array.prototype.forEach.call(korijen.querySelectorAll('input[type="radio"][name^="' + p + '-"]'), function (r) { r.addEventListener('change', function () { osvjeziPrikaz(p, nacin); prikaziRez(p, ''); }); });
      el(p + '-gumb').addEventListener('click', function () { (p === 'a' ? pokreniProcjenu : pokreniPoznato)(p); });
      osvjeziPrikaz(p, nacin);
    });
    function tab(k) {
      ['a', 'b', 'c'].forEach(function (x) { el('tab-' + x).setAttribute('aria-selected', x === k ? 'true' : 'false'); el('ploca-' + x).hidden = x !== k; });
    }
    ['a', 'b', 'c'].forEach(function (x) { el('tab-' + x).addEventListener('click', function () { tab(x); }); });
    pokreniElektranu();
    if (location.hash === '#elektrana') { tab('c'); }
    window.addEventListener('hashchange', function () { if (location.hash === '#elektrana') { tab('c'); el('tab-c').scrollIntoView(); } });
  }

  // ---------- usporedba tarifnih modela ----------
  function cijeneModela(uvecano) {
    var C = CIJENE, u = uvecano ? C.UVECANJE : 1;
    return {
      pl: C.EN.JT * u + C.DIS.JT + C.PRI.JT,
      vt: C.EN.VT * u + C.DIS.VT + C.PRI.VT,
      nt: C.EN.NT * u + C.DIS.NT + C.PRI.NT
    };
  }
  function granica(c) { return (c.vt - c.pl) / (c.vt - c.nt); }

  function grafModela(ukupno, udio) {
    var c = cijeneModela(false), W = 560, H = 300, R = 20, T = 20, B = 50;
    var xmax = 0.6;
    var trosak = function (x) { return ukupno * ((1 - x) * c.vt + x * c.nt); };
    var plavi = ukupno * c.pl;
    var lo = Math.min(plavi, trosak(xmax)), hi = Math.max(plavi, trosak(0));
    // "lijepi" korak osi: oko 5-6 oznaka bez obzira na veličinu iznosa
    var sirovi = Math.max((hi * 1.05 - lo * 0.9) / 5, 0.01), mag = Math.pow(10, Math.floor(Math.log(sirovi) / Math.LN10));
    var korak = [1, 2, 5, 10].map(function (m) { return m * mag; }).filter(function (k) { return k >= sirovi; })[0];
    var ymin = Math.floor((lo * 0.9) / korak) * korak, ymax = Math.ceil((hi * 1.05) / korak) * korak;
    var dec = korak < 1 ? (korak < 0.1 ? 2 : 1) : 0, oznakeY = [];
    for (var yy = ymin; yy <= ymax + korak / 1000; yy += korak) { oznakeY.push(yy); }
    var najdulja = Math.max.apply(null, oznakeY.map(function (v) { return fmt(v, dec).length; }));
    var L = Math.max(60, 36 + najdulja * 7);
    var xs = function (x) { return L + (W - L - R) * x / xmax; };
    var ys = function (y) { return T + (H - T - B) * (1 - (y - ymin) / (ymax - ymin)); };
    var s = '<svg class="graf" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Trošak energije i mrežarine po modelu u odnosu na udio niže tarife">';
    oznakeY.forEach(function (yv) {
      s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + ys(yv) + '" y2="' + ys(yv) + '" class="g-mreza"/><text x="' + (L - 8) + '" y="' + (ys(yv) + 4) + '" text-anchor="end" font-size="11" class="g-sivo">' + fmt(yv, dec) + '</text>';
    });
    for (var xv = 0; xv <= 60; xv += 10) { s += '<text x="' + xs(xv / 100) + '" y="' + (H - B + 18) + '" text-anchor="middle" font-size="11" class="g-sivo">' + xv + ' %</text>'; }
    s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + (H - B) + '" y2="' + (H - B) + '" class="g-os"/>' +
      '<text x="' + ((L + W - R) / 2) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="12">Udio potrošnje u nižoj tarifi</text>' +
      '<text x="14" y="' + ((T + H - B) / 2) + '" transform="rotate(-90 14 ' + ((T + H - B) / 2) + ')" text-anchor="middle" font-size="12">Energija + mrežarina, € (' + broj(ukupno) + ' kWh)</text>';
    s += '<line x1="' + xs(0) + '" x2="' + xs(xmax) + '" y1="' + ys(plavi) + '" y2="' + ys(plavi) + '" stroke="#2878B5" stroke-width="3"/>' +
      '<line x1="' + xs(0) + '" y1="' + ys(trosak(0)) + '" x2="' + xs(xmax) + '" y2="' + ys(trosak(xmax)) + '" stroke="#16324F" class="g-bijela" stroke-width="3" stroke-dasharray="8 5"/>' +
      '<text x="' + (xs(xmax) - 4) + '" y="' + (ys(plavi) - 8) + '" text-anchor="end" font-size="13" font-weight="700" style="fill:#2878B5">Plavi model</text>' +
      '<text x="' + (xs(xmax) - 4) + '" y="' + (ys(trosak(xmax)) + 18) + '" text-anchor="end" font-size="13" font-weight="700">Bijeli model</text>';
    var gr = granica(c);
    s += '<circle cx="' + xs(gr) + '" cy="' + ys(plavi) + '" r="6" style="fill:#fff" stroke="#1F6B3D" stroke-width="3"/>' +
      '<line x1="' + xs(gr) + '" x2="' + xs(gr) + '" y1="' + (ys(plavi) - 6) + '" y2="' + (ys(plavi) - 28) + '" stroke="#1F6B3D"/>' +
      '<text x="' + (xs(gr) + 10) + '" y="' + (ys(plavi) - 34) + '" font-size="12" font-weight="700" style="fill:#1F6B3D">granica ' + dec1(gr * 100) + ' %</text>';
    if (udio !== null && udio <= xmax) {
      // oznaka na bijeloj podlozi, izvan crta: iznad desno kad je točka iznad plave crte, inače ispod lijevo
      var tekst = 'Vaš račun: ' + dec1(udio * 100) + ' %', sir = tekst.length * 6.8 + 12, iznad = udio < gr;
      var px = xs(udio), py = ys(trosak(udio));
      var rx = Math.max(iznad ? px + 10 - sir : px - 10 - sir, L + 2), ry = iznad ? py - 58 : py + 10;
      if (iznad) { s += '<line x1="' + px + '" x2="' + px + '" y1="' + (ry + 22) + '" y2="' + (py - 6) + '" stroke="#C2571A"/>'; }
      s += '<circle cx="' + px + '" cy="' + py + '" r="6" fill="#C2571A" stroke="#fff" stroke-width="2"/>' +
        '<rect x="' + rx + '" y="' + ry + '" width="' + sir + '" height="22" rx="4" style="fill:var(--povrsina)" stroke="#C2571A" stroke-width="1"/>' +
        '<text x="' + (rx + sir / 2) + '" y="' + (ry + 15) + '" text-anchor="middle" font-size="12" font-weight="700" style="fill:#C2571A">' + tekst + '</text>';
    }
    return s + '</svg>';
  }

  function tablicaGranice() {
    var c = cijeneModela(false), gr = granica(c), k = 125;
    var xs = [10, 20, Math.round(gr * 1000) / 10, 30, 40];
    var redovi = xs.map(function (x) {
      var razlika = (k * ((1 - x / 100) * c.vt + (x / 100) * c.nt)) - k * c.pl;
      var oz = razlika > 0.02 ? 'plavi' : (razlika < -0.02 ? 'bijeli' : 'svejedno');
      return { x: x, razlika: Math.abs(razlika), oz: oz };
    });
    var naziv = { plavi: 'Plavi', bijeli: 'Bijeli', svejedno: 'Svejedno' };
    var t = '<table class="tab-rez tab-granica"><thead><tr><th>Udio niže tarife</th><th class="d">Razlika*</th><th>Isplati se</th></tr></thead><tbody>';
    redovi.forEach(function (r) { t += '<tr><td>' + dec1(r.x) + ' %</td><td class="d">' + eur(r.razlika) + ' €</td><td class="o ' + r.oz + '">' + naziv[r.oz] + '</td></tr>'; });
    return t + '</tbody></table><p class="bilj">* Razlika računa za 125 kWh, bez PDV-a.</p>';
  }

  function pokreniModel() {
    var korijen = el('alat-model'); if (!korijen) { return; }
    var c = cijeneModela(false), cu = cijeneModela(true);
    korijen.innerHTML =
      '<div class="ploca"><div class="mreza-polja dva">' + polje('m-v', 'Viša tarifa, kWh', 'number', '102') + polje('m-n', 'Niža tarifa, kWh', 'number', '23') + '</div>' +
      '<p class="bilj">Upišite potrošnju u razdoblju koje uspoređujete (npr. u jednom mjesecu).</p>' +
      '<p><button type="button" class="gumb" id="m-gumb">Usporedi</button></p></div>' +
      '<div id="m-rez" aria-live="polite"></div>' +
      '<div class="ploca"><h3>Granica isplativosti</h3>' + tablicaGranice() + '</div>' +
      '<div class="ploca"><h3>Cijene po kWh (energija + mrežarina, bez PDV-a)</h3><table class="tab-rez"><thead><tr><th>Model</th><th class="d">€/kWh</th></tr></thead><tbody>' +
      '<tr><td>Plavi</td><td class="d">' + f6(c.pl) + '</td></tr><tr><td>Bijeli, viša tarifa</td><td class="d">' + f6(c.vt) + '</td></tr><tr><td>Bijeli, niža tarifa</td><td class="d">' + f6(c.nt) + '</td></tr></tbody></table>' +
      '<p class="bilj">Iznad praga od 3.000 kWh u šest mjeseci granica iznosi oko ' + dec1(granica(cu) * 100) + ' % (naš izračun).</p></div>' +
      '<div class="kutija neovisnost"><h4>Sati niže tarife (NT)</h4><p>Zimsko računanje vremena: od 21 do 7 sati.<br>Ljetno računanje vremena: od 22 do 8 sati.<br>Ostalo vrijeme je viša tarifa (VT).</p></div>';
    function racunaj() {
      var greske = [], v = cijeliBroj('m-v', 'Potrošnja u višoj tarifi', greske), n = cijeliBroj('m-n', 'Potrošnja u nižoj tarifi', greske);
      if (!greske.length && v + n === 0) { greske.push('Upišite potrošnju veću od nule.'); }
      if (greske.length) { el('m-rez').innerHTML = poruka('greska', greske.map(esc).join('<br>')); return; }
      var uk = v + n, udio = n / uk, bijeli = v * c.vt + n * c.nt, plavi = uk * c.pl, razlika = bijeli - plavi, gr = granica(c);
      var h = upozorenjaCijena(null), tekst;
      if (Math.abs(razlika) < 0.005) {
        tekst = 'Za vaš omjer (' + dec1(udio * 100) + ' % u nižoj tarifi) oba su modela praktički jednako povoljna.';
      } else if (razlika > 0) {
        tekst = '<strong>Za vaš omjer (' + dec1(udio * 100) + ' % u nižoj tarifi) plavi model bio bi jeftiniji</strong> za oko ' + eur(razlika) + ' € bez PDV-a (' + eur(razlika * (1 + CIJENE.PDV)) + ' € s PDV-om) za uneseno razdoblje.';
      } else {
        tekst = '<strong>Za vaš omjer (' + dec1(udio * 100) + ' % u nižoj tarifi) bijeli model je jeftiniji</strong> za oko ' + eur(-razlika) + ' € bez PDV-a (' + eur(-razlika * (1 + CIJENE.PDV)) + ' € s PDV-om) za uneseno razdoblje.';
      }
      h += '<div class="poruka-ok">' + tekst + ' Bijeli se isplati ako je u nižoj tarifi više od ' + dec1(gr * 100) + ' % potrošnje.</div>' +
        '<div class="ploca"><table class="tab-bez"><tbody><tr><td>Plavi model</td><td class="d">' + eur(plavi) + ' €</td></tr><tr><td>Bijeli model</td><td class="d">' + eur(bijeli) + ' €</td></tr></tbody></table>' +
        '<p class="bilj">Energija + mrežarina, bez PDV-a, za ' + broj(uk) + ' kWh.</p>' + grafModela(uk, udio) +
        '<p class="bilj">Prikazani su samo dijelovi koji se razlikuju među modelima (energija, distribucija, prijenos). Fiksne naknade, OIE, solidarna naknada i PDV jednaki su u oba modela i ne mijenjaju granicu.</p></div>';
      el('m-rez').innerHTML = h;
    }
    el('m-gumb').addEventListener('click', racunaj);
    racunaj();
  }

  // ---------- ograničenje unosa: najviše 7 znamenki u svim poljima za kWh ----------
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (!t || !t.getAttribute) { return; }
    var im = t.getAttribute('inputmode'), v = t.value, n = v;
    if (im === 'numeric') { n = v.replace(/\D/g, '').slice(0, 7); }                       // stanje brojila i kWh: samo znamenke, najviše 7
    else if (im === 'decimal') { n = v.replace(/[^0-9,.]/g, ''); }                     // iznosi: samo znamenke, točka i zarez else if (t.id === 'upl-ime') { n = v.replace(/[^A-Za-zČĆŽŠĐčćžšđÀ-ÖØ-öø-ÿ' .-]/g, ''); }
    if (n !== v) { t.value = n; }
  });

  // ---------- pokretanje i izvoz za testove ----------
  window.RacunAlati = { CIJENE: CIJENE, izracunaj: izracunaj, granica: granica, cijeneModela: cijeneModela };
  pokreniIzracun();
  pokreniModel();
})();
