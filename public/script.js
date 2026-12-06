// 1) Otvori temu kad se klikne poveznica na nju (npr. iz uvodnih gumba)
function otvoriIzHasha() {
  var id = window.location.hash.replace('#', '');
  if (!id) return;
  var el = document.getElementById(id);
  if (el && el.tagName === 'DETAILS') {
    el.open = true;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
window.addEventListener('hashchange', otvoriIzHasha);
window.addEventListener('DOMContentLoaded', otvoriIzHasha);

// 2) Kopiranje predloška prigovora
var gumbKopiraj = document.getElementById('kopiraj');
if (gumbKopiraj) {
  gumbKopiraj.addEventListener('click', function () {
    var tekst = document.getElementById('predlozak').innerText;
    var poruka = document.getElementById('kopirano');
    function gotovo(ok) {
      poruka.textContent = ok ? 'Kopirano.' : 'Kopiranje nije uspjelo, označite tekst i kopirajte ga ručno.';
      setTimeout(function () { poruka.textContent = ''; }, 3000);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(tekst).then(function () { gotovo(true); }, function () { gotovo(false); });
    } else {
      gotovo(false);
    }
  });
}

// 3) Slanje obrasca (Formspree), bez napuštanja stranice
var obrazac = document.getElementById('obrazac');
if (obrazac) {
  obrazac.addEventListener('submit', function (e) {
    var status = document.getElementById('status');
    // dok adresa obrasca nije postavljena, ne šalji
    if (obrazac.action.indexOf('VAS_ID') !== -1) {
      e.preventDefault();
      status.className = 'status greska';
      status.textContent = 'Obrazac još nije povezan s e-poštom (vidi upute).';
      return;
    }
    e.preventDefault();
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
        status.textContent = 'Hvala, poruka je poslana. Odgovorit ću vam na navedenu e-poštu.';
      } else {
        throw new Error('greska');
      }
    }).catch(function () {
      status.className = 'status greska';
      status.textContent = 'Slanje nije uspjelo. Pokušajte ponovno za nekoliko minuta.';
    });
  });
}