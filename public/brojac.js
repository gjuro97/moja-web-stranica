// Brojač posjeta (Cloudflare Web Analytics, bez kolačića).
// Autor na svojem uređaju jednom otvori /?brojac=ne i taj se preglednik više ne broji. /?brojac=da vraća brojanje.
(function () {
  'use strict';
  var KLJUC = 'brojac', iskljucen = false, poruka = '';
  var zelja = (/[?&]brojac=(ne|da)(?:&|$)/.exec(location.search) || [])[1];
  try {
    if (zelja === 'ne') { localStorage.setItem(KLJUC, 'ne'); }
    if (zelja === 'da') { localStorage.removeItem(KLJUC); }
    iskljucen = localStorage.getItem(KLJUC) === 'ne';
    if (zelja) { poruka = iskljucen ? 'Ovaj se preglednik više ne broji u posjetima.' : 'Ovaj se preglednik ponovno broji u posjetima.'; }
  } catch (e) {
    if (zelja) { poruka = 'Postavka se nije mogla spremiti u ovom pregledniku.'; }
  }
  if (poruka) {
    var p = document.createElement('p');
    p.className = 'brojac-poruka';
    p.setAttribute('role', 'status');
    document.body.appendChild(p);
    p.textContent = poruka;
    setTimeout(function () { p.remove(); }, 8000);
  }
  if (iskljucen) { return; }
  var s = document.createElement('script');
  s.type = 'module';
  s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  s.setAttribute('data-cf-beacon', '{"token": "fbabf64d8c4d4df8980dca0297f5e22a"}');
  document.body.appendChild(s);
})();
