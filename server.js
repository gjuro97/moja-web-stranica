const express = require('express');
const path = require('path');
const crypto = require('crypto');
const app = express();

// Koristi port koji dodijeli hosting servis ili 3000 za lokalni rad
const PORT = process.env.PORT || 3000;

// Zaštita lozinkom: uključuje se samo ako je postavljena varijabla SITE_PASSWORD
// (na Renderu: Environment). Kad je obrišeš, stranica je opet javna.
const SITE_USER = process.env.SITE_USER || 'gost';
const SITE_PASSWORD = process.env.SITE_PASSWORD;

function jednako(a, b) {
  // usporedba otporna na mjerenje vremena
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

if (SITE_PASSWORD) {
  app.use((req, res, next) => {
    // dok je zaštićena, tražilice ne smiju indeksirati stranicu
    res.set('X-Robots-Tag', 'noindex, nofollow');

    const zaglavlje = req.headers.authorization || '';
    const [vrsta, kodirano] = zaglavlje.split(' ');
    if (vrsta === 'Basic' && kodirano) {
      const raspakirano = Buffer.from(kodirano, 'base64').toString('utf8');
      const i = raspakirano.indexOf(':');
      const korisnik = raspakirano.slice(0, i);
      const lozinka = raspakirano.slice(i + 1);
      if (i >= 0 && jednako(korisnik, SITE_USER) && jednako(lozinka, SITE_PASSWORD)) {
        return next();
      }
    }
    res.set('WWW-Authenticate', 'Basic realm="Stranica u izradi", charset="UTF-8"');
    return res.status(401).send('Stranica je u izradi. Potrebna je prijava.');
  });
}

// Poslužuje sve datoteke iz mape 'public'
app.use(express.static(path.join(__dirname, 'public')));

app.listen(PORT, () => {
    console.log(`Poslužitelj je pokrenut na http://localhost:${PORT}`);
    console.log(SITE_PASSWORD ? 'Zaštita lozinkom: UKLJUČENA' : 'Zaštita lozinkom: isključena');
});