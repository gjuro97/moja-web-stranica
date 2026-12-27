/* Usporedba završnog stanja s računa i stanja na brojilu (tema Zašto je račun veći?). Sve se računa u pregledniku.
   Cijene upisuje build.js iz izvor/cijene.json. */
(function () {
  'use strict';
  /* CIJENE-POCETAK (upisuje build.js iz izvor/cijene.json, ne mijenjati ručno) */
  var CIJENE = {"vrijediOd":"2026-10-01","vrijediDo":"2027-03-31","provjereno":"10. 12. 2026.","uredba":"NN 101/2026","mrezneTarife":"NN 150/2025","EN":{"JT":0.091324,"VT":0.097189,"NT":0.047688},"DIS":{"JT":0.037608,"VT":0.044446,"NT":0.020514},"PRI":{"JT":0.014716,"VT":0.021256,"NT":0.008175},"OIE":0.013239,"SOL":0.003982,"OPSK":0.982,"MJ":1.983,"PDV":0.13,"PRAG":3000,"UVECANJE":1.35};
  /* CIJENE-KRAJ */
  var okvir = document.getElementById('provjera-stanja-alat');
  if (!okvir) { return; }
  function el(id) { return document.getElementById(id); }
  function fmt(x, d) { var s = x.toFixed(d).split('.'); s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.'); return s.join(','); }
  function polje(id, naziv) {
    return '<div class="polje"><label for="' + id + '">' + naziv + '</label><input type="text" id="' + id + '" inputmode="decimal" maxlength="12" autocomplete="off"></div>';
  }
  okvir.innerHTML = '<form id="ps-obrazac" class="ps-obrazac">' +
    '<fieldset class="ps-model"><legend>Što piše na računu?</legend>' +
    '<label><input type="radio" name="ps-model" value="bijeli" checked> <span>Dvije tarife (VT i NT)</span></label>' +
    '<label><input type="radio" name="ps-model" value="plavi"> <span>Jedna tarifa</span></label></fieldset>' +
    '<p class="ps-naslov">Završno stanje na računu</p><div class="red">' + polje('ps-rv', '<span class="ps-vt">Viša tarifa (VT)</span>') + '<div class="ps-nt">' + polje('ps-rn', 'Niža tarifa (NT)') + '</div></div>' +
    '<p class="ps-naslov">Stanje na brojilu danas</p><div class="red">' + polje('ps-bv', '<span class="ps-vt2">Registar 1.8.1 (VT)</span>') + '<div class="ps-nt">' + polje('ps-bn', 'Registar 1.8.2 (NT)') + '</div></div>' +
    '<p><button type="submit" class="gumb">Usporedi</button></p></form><div id="ps-rez" aria-live="polite"></div>';
  function bijeli() { return document.querySelector('input[name="ps-model"]:checked').value === 'bijeli'; }
  function osvjezi() {
    var b = bijeli();
    okvir.querySelectorAll('.ps-nt').forEach(function (x) { x.hidden = !b; });
    okvir.querySelector('.ps-vt').textContent = b ? 'Viša tarifa (VT)' : 'Stanje na računu';
    okvir.querySelector('.ps-vt2').textContent = b ? 'Registar 1.8.1 (VT)' : 'Registar 1.8.0';
    el('ps-rez').innerHTML = '';
  }
  okvir.addEventListener('change', function (e) { if (e.target.name === 'ps-model') { osvjezi(); } });
  // Prihvaća 4102, 00004102,00 i 4101,81; točku ne, jer može značiti i tisuće i decimale
  function broj(id) {
    var p = el(id), t = p.value.trim(), ok = /^\d{1,8}(,\d{1,3})?$/.test(t);
    p.classList.toggle('nevazece', !ok);
    p.setAttribute('aria-invalid', ok ? 'false' : 'true');
    return ok ? parseFloat(t.replace(',', '.')) : NaN;
  }
  // Cijena jednog kWh s PDV-om, bez mjesečnih naknada; uv = uvećanje energije iznad praga
  function kwh(t, uv) { var C = CIJENE; return (C.EN[t] * uv + C.DIS[t] + C.PRI[t] + C.OIE) * (1 + C.PDV); }
  function hr(iso) { var d = iso.split('-').map(Number); return d[2] + '. ' + d[1] + '. ' + d[0] + '.'; }
  function kutija(vrsta, naslov, tekst) { return '<div class="kutija ' + vrsta + '"><h4>' + naslov + '</h4>' + tekst + '</div>'; }

  el('ps-obrazac').addEventListener('submit', function (e) {
    e.preventDefault();
    var b = bijeli(), rez = el('ps-rez');
    var rv = broj('ps-rv'), bv = broj('ps-bv'), rn = b ? broj('ps-rn') : 0, bn = b ? broj('ps-bn') : 0;
    if ([rv, bv, rn, bn].some(isNaN)) {
      rez.innerHTML = '<p class="poruka-greska" role="alert">Upišite sva stanja samo znamenkama, bez točke. Decimale odvojite zarezom.</p>'; return;
    }
    var dv = rv - bv, dn = rn - bn, vise = Math.max(dv, 0) + Math.max(dn, 0);
    if (vise < 1) {
      rez.innerHTML = kutija('savjet', 'Po stanju brojila ne vidi se da je zaračunato previše',
        '<p>Brojilo je od završnog stanja na računu izmjerilo još ' + fmt(Math.max(-dv, 0) + Math.max(-dn, 0), 0) + ' kWh. To ne isključuje druge pogreške: provjerite početno stanje, cijene i razdoblje (<a href="/provjera-racuna/">provjera korak po korak</a>).</p>');
      return;
    }
    var tv = b ? 'VT' : 'JT', iznos = function (uv) { return Math.max(dv, 0) * kwh(tv, uv) + Math.max(dn, 0) * kwh('NT', uv); };
    var dio = [];
    if (dv >= 1) { dio.push(fmt(dv, 0) + ' kWh' + (b ? ' u višoj tarifi' : '')); }
    if (dn >= 1) { dio.push(fmt(dn, 0) + ' kWh u nižoj tarifi'); }
    var mjesovito = b && (dv >= 1) !== (dn >= 1) && Math.min(dv, dn) <= -1;
    rez.innerHTML = kutija('upozorenje', 'Na računu je više nego što je brojilo izmjerilo',
      '<p>Obračunato je najmanje <strong>' + dio.join(' i ') + '</strong> previše. To je oko <strong>' + fmt(iznos(1), 2) + ' €</strong> s PDV-om, a do ' + fmt(iznos(CIJENE.UVECANJE), 2) + ' € ako je ta potrošnja obračunata iznad 3.000 kWh.</p>' +
      (mjesovito ? '<p>U drugoj tarifi brojilo pokazuje više nego račun, pa ukupna razlika u eurima može biti manja. Provjerite jeste li zamijenili tarife.</p>' : '') +
      '<p>Vrijedi samo ako na računu i na ormariću piše isti broj brojila. Iznos je približan, po cijenama od ' + hr(CIJENE.vrijediOd) + ' do ' + hr(CIJENE.vrijediDo) + '</p>' +
      '<p><a class="gumb" id="ps-prenesi" href="/sastavi-prigovor/?razlog=visok">Prenesi u prigovor</a></p>');
    el('ps-prenesi').addEventListener('click', function () {
      var d = new Date(), z = function (n) { return ('0' + n).slice(-2); };
      var iso = d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate());
      var st = function (v, n) { return fmt(Math.floor(v), 0).replace(/\./g, '') + ' kWh' + (b ? ' (VT) i ' + Math.floor(n) + ' kWh (NT)' : ''); };
      try {
        sessionStorage.setItem('prigovor-stanje', JSON.stringify({
          datum: iso, vt: b ? String(Math.floor(bv)) : '', nt: b ? String(Math.floor(bn)) : '',
          opis: 'Završno stanje na računu je ' + st(rv, rn) + ', a brojilo je ' + hr(iso) + ' pokazivalo ' + st(bv, bn) + '.'
        }));
      } catch (x) {}
    });
  });
  osvjezi();
})();
