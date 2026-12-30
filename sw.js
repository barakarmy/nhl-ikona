// Ice Math – ziņas telefonā (kopš v1.1.187). Šo failu pārlūks tur fonā arī tad, kad lietotne ir aizvērta: tas saņem ziņu un to parāda.
// Ziņas sūta lietotne (repozitorijs nhl-stats: fantasy_zinas.py). Saturs: { t: virsraksts, b: teksts, p: lapa lietotnē, n: darbu skaits ikonai, k: ziņas veids }.
var DERIGA = /^\/[a-z-]*(\?[A-Za-z0-9=&_-]*)?$/;          // lapa lietotnē – tikai relatīva
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener("push", function (e) {
  var d = {};
  try { d = (e.data && e.data.json()) || {}; } catch (x) { d = {}; }
  var darbi = [self.registration.showNotification(String(d.t || "Ice Math").slice(0, 120), {
    body: String(d.b || "").slice(0, 700), icon: "icon-192.png", badge: "badge-96.png",
    tag: "icemath-" + String(d.k || "zina"), renotify: true,               // jaunāka ziņa aizstāj iepriekšējo, nevis krājas
    data: { p: DERIGA.test(d.p) ? d.p : "/fantasy" }
  })];
  if (typeof d.n === "number" && self.navigator.setAppBadge) darbi.push(self.navigator.setAppBadge(d.n).catch(function () {}));      // cipars uz ikonas (iPhone)
  e.waitUntil(Promise.all(darbi));
});
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  var p = (e.notification.data && e.notification.data.p) || "/fantasy";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (L) {
    var c = L.filter(function (x) { return x.url.indexOf(self.registration.scope) === 0 && /[?&]no=ikona/.test(x.url); })[0];
    if (!c) return self.clients.openWindow("./?no=ikona&p=" + encodeURIComponent(p));
    c.postMessage({ nhl: "ej", p: p });                                    // lietotne jau ir atvērta – pāriet uz lapu tajā
    return c.focus();
  }));
});
