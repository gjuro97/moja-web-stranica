// Gradi cijelu stranicu iz mape izvor/ u mapu public/.
// Pokretanje:  node build.js
// Ne treba nikakve dodatne pakete (samo Node).
const fs = require('fs');
const path = require('path');

const IZVOR = path.join(__dirname, 'izvor');
const JAVNO = path.join(__dirname, 'public');
const cfg = JSON.parse(fs.readFileSync(path.join(IZVOR, 'stranice.json'), 'utf8'));
const citaj = (...p) => fs.readFileSync(path.join(IZVOR, ...p), 'utf8').trim();
const predlozak = citaj('predlozak.html');
const simboli = citaj('simboli.html');

const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const bezTagova = (t) => t.replace(/<[^>]+>/g, '');
const putanja = (slug) => (slug ? '/' + slug + '/' : '/');

function ikonaSvg(id) { return '<svg class="ikona" aria-hidden="true"><use href="#' + id + '"/></svg>'; }

function popisTema(slugovi) {
  const teme = slugovi.map((s) => cfg.teme.find((t) => t.slug === s));
  return '<div class="tema-lista">' + teme.map((t) =>
    '<a class="tema-link" href="' + putanja(t.slug) + '"><span class="ikona-krug mali">' + ikonaSvg(t.ikona) +
    '</span><span class="naslov">' + t.kratko + '</span>' + ikonaSvg('i-arrow') + '</a>').join('') + '</div>';
}

// Preusmjerenje starih adresa tipa /#t-racun na nove stranice (samo početna)
const preusmjerenje = '\n  <script>(function(){var m=' + JSON.stringify(cfg.stariHashevi) +
  ';var h=location.hash.replace("#","");if(!h)return;if(m[h]){location.replace(m[h]);return;}' +
  'if(/^iz\\d+$/.test(h)){location.replace("/izvori/#"+h);}})();</script>';

function slozi(p) {
  const url = cfg.domena + putanja(p.slug);
  const izbornik = cfg.teme.map((t) => '        <a href="' + putanja(t.slug) + '">' + t.kratko + '</a>').join('\n');
  return predlozak
    .replace(/{{TITLE}}/g, esc(p.title))
    .replace(/{{OPIS}}/g, esc(p.opis))
    .replace(/{{URL}}/g, url)
    .replace(/{{SLIKA}}/g, cfg.domena + cfg.slika)
    .replace('{{GLAVA}}', p.glava || '')
    .replace('{{SIMBOLI}}', simboli)
    .replace('{{IZBORNIK}}', izbornik)
    .replace('{{ISPIS}}', p.ispis ? '\n<div id="ispis" class="samo-ispis"></div>' : '')
    .replace('{{SADRZAJ}}', () => p.sadrzaj)
    .replace(/{{PROVJERA}}/g, cfg.provjera);
}

function zapisi(slug, html) {
  const mapa = path.join(JAVNO, slug);
  fs.mkdirSync(mapa, { recursive: true });
  fs.writeFileSync(path.join(mapa, 'index.html'), html);
}

const stranice = [];

// Rezultati pretrage (sve teme, skriveno dok korisnik ne počne tipkati)
const rezultati = '<div class="kartice" id="rezultati" hidden>' + cfg.teme.map((t) =>
  '<a class="kartica" href="' + putanja(t.slug) + '" data-trazi="' + esc([t.kratko, t.sazetak, t.naslov, t.opis].join(' ')) + '">' +
  '<span class="ikona-krug">' + ikonaSvg(t.ikona) + '</span><span class="kartica-tekst"><strong>' + t.kratko + '</strong><span>' + t.sazetak + '</span></span></a>').join('') + '</div>';

// Početna
const popis = '<section id="teme" class="blok blok-bijeli"><div class="omot"><h2>Problemi i upute</h2>' +
  '<p class="podnaslov">Svaka tema ima svoju stranicu s propisima, praktičnim savjetima i izvorima.</p>' +
  popisTema(cfg.teme.map((t) => t.slug)) + '</div></section>';
stranice.push({
  slug: '', title: cfg.pocetna.title, opis: cfg.pocetna.opis, glava: preusmjerenje,
  sadrzaj: [citaj('pocetna-uvod.html'), citaj('pocetna-koraci.html'), citaj('pocetna-kartice.html').replace('{{REZULTATI}}', () => rezultati), citaj('pocetna-rokovi.html'), popis].join('\n\n')
});

// Teme
for (const t of cfg.teme) {
  const sadrzaj =
    '<section class="blok"><div class="omot">\n' +
    '<nav class="staza" aria-label="Staza"><a href="/">Početna</a> <span>›</span> <a href="/#teme">Problemi i upute</a> <span>›</span> <span>' + t.kratko + '</span></nav>\n' +
    '<h1 class="naslov-teme"><span class="ikona-krug">' + ikonaSvg(t.ikona) + '</span>' + t.naslov + '</h1>\n' +
    '<div class="sadrzaj stranica-teme">\n<p class="datum">' + ikonaSvg('i-cal') + ' Zadnja provjera propisa: {{PROVJERA}}</p>\n' + citaj('sadrzaj', t.slug + '.html') + '\n</div>\n' +
    '<h2 class="povezano-naslov">Povezano</h2>\n' + popisTema(t.srodno) + '\n</div></section>';
  stranice.push({ slug: t.slug, title: t.title + ' | ' + cfg.nazivSjedista, opis: t.opis, sadrzaj });
}

// Ostale stranice
for (const o of cfg.ostale) {
  stranice.push({ slug: o.slug, title: o.title + ' | ' + cfg.nazivSjedista, opis: o.opis, ispis: o.ispis, sadrzaj: citaj('sadrzaj', o.datoteka + '.html') });
}

for (const p of stranice) {
  const html = slozi(p);
  if (p.slug === '') fs.writeFileSync(path.join(JAVNO, 'index.html'), html);
  else zapisi(p.slug, html);
}

// sitemap.xml i robots.txt
const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  stranice.map((p) => '  <url><loc>' + cfg.domena + putanja(p.slug) + '</loc><lastmod>' + cfg.datum + '</lastmod></url>').join('\n') + '\n</urlset>\n';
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
