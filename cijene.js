// Cijene iz izvor/cijene.json: oznake u sadržaju i blok cijena u alatima. Koristi ga build.js.
// Oznaka {{=izraz|n}} u sadržaju zamjenjuje se izračunatim brojem na n decimala, a {{=izraz}} tekstom.
const fs = require('fs');
const path = require('path');
const C = JSON.parse(fs.readFileSync(path.join(__dirname, 'izvor', 'cijene.json'), 'utf8'));
const { EN, DIS, PRI, OIE, SOL, OPSK, MJ, PDV, UVECANJE } = C;

const r2 = (x) => Math.round((x + 1e-9) * 100) / 100;
function e(x, n) {
  const [c, d] = Math.abs(x).toFixed(n).split('.');
  return (x < 0 ? '-' : '') + c.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (d ? ',' + d : '');
}
const datum = (iso) => { const [g, m, d] = iso.split('-').map(Number); return d + '. ' + m + '. ' + g + '.'; };
const OD = datum(C.vrijediOd), DO = datum(C.vrijediDo), RAZDOBLJE = 'od ' + OD + ' do ' + DO;
const iz = (...n) => n.map((i) => '<a class="iz" href="/izvori/#iz' + i + '">[' + i + ']</a>').join('');

// Račun po stavkama, svaka zaokružena na cent. uv = uvećanje cijene energije (iznad praga).
function racun(model, v, n, uv = 1, mj = 0) {
  const s = [];
  const red = (naziv, kol, cijena, izv) => s.push([naziv, kol + ' kWh × ' + e(cijena, 6), r2(kol * cijena), izv]);
  if (model === 'plavi') {
    red('Energija', v, EN.JT * uv, iz(12)); red('Distribucija', v, DIS.JT, iz(17)); red('Prijenos', v, PRI.JT, iz(17));
  } else {
    red('Energija, viša tarifa', v, EN.VT * uv, iz(12)); red('Energija, niža tarifa', n, EN.NT * uv, iz(12));
    red('Distribucija, VT', v, DIS.VT, iz(17)); red('Distribucija, NT', n, DIS.NT, iz(17));
    red('Prijenos, VT', v, PRI.VT, iz(17)); red('Prijenos, NT', n, PRI.NT, iz(17));
  }
  const energija = r2(s.filter((x) => x[0].startsWith('Energija')).reduce((a, x) => a + x[2], 0));
  red('Naknada za OIE', v + n, OIE, iz(16)); red('Solidarna naknada', v + n, SOL, iz(14, 15));
  s.push(['Popust na solidarnu naknadu', 'jednak solidarnoj naknadi', -r2((v + n) * SOL), iz(14)]);
  const bez = r2(s.reduce((a, x) => a + x[2], 0) + (r2(OPSK) + r2(MJ)) * mj), pdv = r2(bez * PDV);
  return { s, energija, bez, pdv, uk: r2(bez + pdv) };
}
function tablica(r, naziv) {
  return '<div class="tab-omot"><table class="tab-rez racun-stavke"><thead><tr><th>Stavka i formula (bez PDV-a)</th><th class="d">€</th></tr></thead><tbody>' +
    r.s.map(([a, f, i, z]) => '<tr><td>' + a + ' ' + z + '<small class="formula">' + f + '</small></td><td class="d">' + e(i, 2) + '</td></tr>').join('') +
    '<tr class="zb"><td>Ukupno bez PDV-a</td><td class="d">' + e(r.bez, 2) + '</td></tr><tr><td>PDV ' + e(PDV * 100, 0) + ' %<small class="formula">' + e(r.bez, 2) + ' × ' + e(PDV, 2) + '</small></td><td class="d">' + e(r.pdv, 2) + '</td></tr>' +
    '<tr class="uk"><td>' + naziv + ' s PDV-om</td><td class="d">' + e(r.uk, 2) + ' €</td></tr></tbody></table></div>';
}
// Puna cijena jednog kWh s PDV-om, bez mjesečnih naknada
const kwh = (t) => (EN[t] + DIS[t] + PRI[t] + OIE) * (1 + PDV);
const mreza = (t) => DIS[t] + PRI[t];
const naknade = r2((r2(OPSK) + r2(MJ)) * (1 + PDV));

const dostupno = { C, EN, DIS, PRI, OIE, SOL, OPSK, MJ, PDV, UVECANJE, OD, DO, RAZDOBLJE, r2, racun, tablica, kwh, mreza, naknade };
// Područja HEP ODS-a iz izvor/kontakti.json: tablica u temi i popis u generatoru (public/prigovor.js)
const K = JSON.parse(fs.readFileSync(path.join(__dirname, 'izvor', 'kontakti.json'), 'utf8'));
function tablicaPodrucja() {
  // email_off: Cloudflare inače skriva adrese e-pošte iza skripte
  return '<details class="racun-detalji"><summary>E-pošta i telefon svih ' + K.podrucja.length + ' područja HEP ODS-a</summary><!--email_off--><table class="tab-rez tab-podrucja"><thead><tr><th>Područje</th><th>E-pošta i besplatni telefon</th></tr></thead><tbody>' +
    K.podrucja.map(([n, k, t, u]) => '<tr><td><a href="https://www.hep.hr/ods/pristup-mrezi/distribucijska-podrucja-25/' + u + '" target="_blank" rel="noopener">' + n + '</a></td><td><a href="mailto:info.dp' + k + '@hep.hr">info.dp' + k + '@hep.hr</a><br>0800 300 ' + t + '</td></tr>').join('') +
    '</tbody></table><!--/email_off--><p class="bilj">Provjereno ' + K.provjereno + '</p></details>';
}
function upisiKontakte(javno) {
  const p = path.join(javno, 'prigovor.js'), s = fs.readFileSync(p, 'utf8'), uz = /(\/\* KONTAKTI-POCETAK[^\n]*\n)[\s\S]*?(\n\s*\/\* KONTAKTI-KRAJ \*\/)/;
  if (!uz.test(s)) throw new Error('U prigovor.js nema oznaka KONTAKTI');
  const n = s.replace(uz, (_, a, b) => a + '  var PODRUCJA = ' + JSON.stringify(K.podrucja.map((x) => x.slice(0, 2))) + ';' + b);
  if (n !== s) fs.writeFileSync(p, n);
}
function popuni(tekst) {
  return tekst.replace('{{PODRUCJA}}', tablicaPodrucja).replace(/{{=([^|}]+)(?:\|(\d))?}}/g, (oznaka, izraz, n) => {
    const v = new Function(...Object.keys(dostupno), 'return (' + izraz + ');')(...Object.values(dostupno));
    if (n === undefined ? typeof v !== 'string' : !Number.isFinite(v)) throw new Error('Neispravna oznaka cijene: ' + oznaka);
    return n === undefined ? v : e(v, +n);
  });
}
// Upisuje cijene u public/alati.js i public/prije.js između oznaka CIJENE-POCETAK i CIJENE-KRAJ
function upisiUAlate(javno) {
  const { _uputa, ...podaci } = C;
  for (const f of ['alati.js', 'prije.js', 'provjera-stanja.js']) {
    const p = path.join(javno, f), s = fs.readFileSync(p, 'utf8');
    const uzorak = /(\/\* CIJENE-POCETAK[^\n]*\n)[\s\S]*?(\n\s*\/\* CIJENE-KRAJ \*\/)/;
    if (!uzorak.test(s)) throw new Error('U ' + f + ' nema oznaka CIJENE-POCETAK i CIJENE-KRAJ');
    const n = s.replace(uzorak, (_, a, b) => a + '  var CIJENE = ' + JSON.stringify(podaci) + ';' + b);
    if (n !== s) fs.writeFileSync(p, n);
  }
}
module.exports = { C, popuni, upisiUAlate, upisiKontakte, DO };

// node cijene.js datoteka  → ispis sadržaja s upisanim cijenama (koristi priručnik)
if (require.main === module) process.stdout.write(popuni(fs.readFileSync(process.argv[2], 'utf8')));
