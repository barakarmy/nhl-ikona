// Ice Math – ziņas telefonā (kopš v1.1.187). Šo failu pārlūks tur fonā arī tad, kad lietotne ir aizvērta: tas saņem ziņu un to parāda.
// Ziņas sūta lietotne (repozitorijs nhl-stats: fantasy_zinas.py). Saturs: { t: virsraksts, b: teksts, p: lapa lietotnē, n: darbu skaits ikonai, k: ziņas veids, nb: 1 – bez pogas }.
// (v1.1.189) Katrā ziņā poga "Turn off alerts": ja ikonu no telefona noņem, pārlūks to lapai nepasaka un ziņas nāk tālāk – ar pogu tās izslēdz uzreiz.
var DERIGA = /^\/[a-z-]*(\?[A-Za-z0-9=&_-]*)?$/;          // lapa lietotnē – tikai relatīva
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener("push", function (e) {
  var d = {};
  try { d = (e.data && e.data.json()) || {}; } catch (x) { d = {}; }
  var darbi = [self.registration.showNotification(String(d.t || "Ice Math").slice(0, 120), {
    body: String(d.b || "").slice(0, 700), icon: "icon-192.png", badge: "badge-96.png",
    tag: "icemath-" + String(d.k || "zina"), renotify: true,               // jaunāka ziņa aizstāj iepriekšējo, nevis krājas
    actions: d.nb ? [] : [{ action: "izsl", title: "Turn off alerts" }],
    data: { p: DERIGA.test(d.p) ? d.p : "/fantasy" }
  })];
  if (typeof d.n === "number" && self.navigator.setAppBadge) darbi.push(self.navigator.setAppBadge(d.n).catch(function () {}));      // cipars uz ikonas (iPhone)
  e.waitUntil(Promise.all(darbi));
});
function atvert(p, papildus, zina) {       // lietotne jau ir atvērta → tai ziņu un priekšplānā; citādi – jauns logs
  return self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (L) {
    var c = L.filter(function (x) { return x.url.indexOf(self.registration.scope) === 0 && /[?&]no=ikona/.test(x.url); })[0];
    if (!c) return self.clients.openWindow("./?no=ikona&p=" + encodeURIComponent(p) + papildus);
    c.postMessage(zina);
    return c.focus();
  });
}
function zimeNo(adr) {                     // īsa zīme adreses vietā – tāda pati kā lietotnē un index.html
  return crypto.subtle.digest("SHA-256", new TextEncoder().encode(adr)).then(function (h) {
    return Array.prototype.map.call(new Uint8Array(h).slice(0, 6), function (x) { return ("0" + x.toString(16)).slice(-2); }).join("");
  });
}
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  if (e.action === "izsl") {               // izslēdz šajā telefonā un atver lietotni, lai tā telefonu uzreiz izņem no saraksta
    e.waitUntil(self.registration.pushManager.getSubscription().then(function (s) {
      if (!s) return atvert("/fantasy", "&izsl=1", { nhl: "izsl", z: "" });
      return zimeNo(s.endpoint).then(function (z) {
        return Promise.all([s.unsubscribe().catch(function () {}), atvert("/fantasy", "&izsl=" + z, { nhl: "izsl", z: z })]);
      });
    }));
    return;
  }
  var p = (e.notification.data && e.notification.data.p) || "/fantasy";
  e.waitUntil(atvert(p, "", { nhl: "ej", p: p }));
});
