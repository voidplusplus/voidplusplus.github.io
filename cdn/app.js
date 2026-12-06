var DEG = String.fromCharCode(176);
var CY = "#00FFFF";
var LC = {};
var D = null;
var Dat = 0;
var PMP = { st: 0, r: 0, sec: 0, at: 0 };
var WI = -1;
var WA = null;
function el(id) { return document.getElementById(id); }
function txt(id, s) { var e = el(id); if (e && LC[id] !== s) { e.textContent = s; LC[id] = s; } }
function cset(e, c) { if (e && LC[e.id + "|"] !== c) { e.className = c; LC[e.id + "|"] = c; } }
function t1(v) { if (v === null || v === undefined || typeof v !== "number") return "--.-"; return v.toFixed(1); }
function pad2(n) { return (n < 10 ? "0" : "") + n; }
function clock() { var d = new Date(); txt("clk", pad2(d.getHours()) + ":" + pad2(d.getMinutes())); }
function setStatus(text, dcls, scls) { cset(el("dt"), dcls); cset(el("st"), scls); txt("st", text); }
function statusTick() {
  if (!D) { setStatus("NO DATA", "dot err", "err"); return; }
  if (D.cfg === 0) { setStatus("CONFIG ERROR", "dot err", "err"); return; }
  var age = D.age < 0 ? -1 : D.age + Math.floor((Date.now() - Dat) / 1000);
  if (age < 0) { setStatus("NO DATA", "dot err", "err"); return; }
  if (age > 120) { setStatus("STALE " + age + "s", "dot bad", "bad"); return; }
  setStatus("", "dot", "");
}
function skyKind(code, night) {
  if (code === 0) return night ? 1 : 0;
  if (code === 1 || code === 2) return 2;
  if (code === 3) return 3;
  if (code === 45 || code === 48) return 4;
  if ((code >= 51 && code <= 57) || (code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return 5;
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 6;
  if (code === 95 || code === 96 || code === 99) return 7;
  return night ? 1 : 0;
}
function rays(cx, cy, r1, r2) {
  var s = "";
  for (var i = 0; i < 8; i++) {
    var a = i * Math.PI / 4;
    s += "<line x1=\"" + (cx + r1 * Math.cos(a)).toFixed(1) + "\" y1=\"" + (cy + r1 * Math.sin(a)).toFixed(1) +
      "\" x2=\"" + (cx + r2 * Math.cos(a)).toFixed(1) + "\" y2=\"" + (cy + r2 * Math.sin(a)).toFixed(1) + "\"/>";
  }
  return s;
}
function cloud(cx, cy, col) {
  return "<rect x=\"" + (cx - 7) + "\" y=\"" + cy + "\" width=\"15\" height=\"6\" fill=\"" + col + "\"/>" +
    "<circle cx=\"" + (cx - 3) + "\" cy=\"" + cy + "\" r=\"5\" fill=\"" + col + "\"/>" +
    "<circle cx=\"" + (cx + 4) + "\" cy=\"" + (cy - 3) + "\" r=\"6\" fill=\"" + col + "\"/>";
}
function snowAt(x, y) {
  return "<line x1=\"" + (x - 3) + "\" y1=\"" + y + "\" x2=\"" + (x + 3) + "\" y2=\"" + y + "\"/>" +
    "<line x1=\"" + (x - 1.5) + "\" y1=\"" + (y - 2.6) + "\" x2=\"" + (x + 1.5) + "\" y2=\"" + (y + 2.6) + "\"/>" +
    "<line x1=\"" + (x - 1.5) + "\" y1=\"" + (y + 2.6) + "\" x2=\"" + (x + 1.5) + "\" y2=\"" + (y - 2.6) + "\"/>";
}
function svg(inner) { return "<svg viewBox=\"0 0 26 26\" width=\"100%\" height=\"100%\">" + inner + "</svg>"; }
var ICONS = [];
ICONS[0] = svg("<circle cx=\"13\" cy=\"13\" r=\"6\" fill=\"" + CY + "\"/><g stroke=\"" + CY + "\" stroke-width=\"2\" stroke-linecap=\"round\">" + rays(13, 13, 9, 12) + "</g>");
ICONS[1] = svg("<circle cx=\"13\" cy=\"13\" r=\"7\" fill=\"" + CY + "\"/><circle cx=\"18\" cy=\"9\" r=\"6\" fill=\"#101410\"/>");
ICONS[2] = svg("<circle cx=\"8\" cy=\"8\" r=\"4\" fill=\"" + CY + "\"/><g stroke=\"" + CY + "\" stroke-width=\"1.5\" stroke-linecap=\"round\">" + rays(8, 8, 6, 8.5) + "</g>" + cloud(14, 16, CY));
ICONS[3] = svg("<circle cx=\"17\" cy=\"9\" r=\"5\" fill=\"" + CY + "\"/>" + cloud(12, 15, CY));
ICONS[4] = svg(cloud(13, 10, CY) + "<g stroke=\"" + CY + "\" stroke-width=\"2\" stroke-linecap=\"round\"><line x1=\"6\" y1=\"18\" x2=\"21\" y2=\"18\"/><line x1=\"8\" y1=\"22\" x2=\"19\" y2=\"22\"/></g>");
ICONS[5] = svg(cloud(13, 10, CY) + "<g stroke=\"" + CY + "\" stroke-width=\"2\" stroke-linecap=\"round\"><line x1=\"9\" y1=\"18\" x2=\"7\" y2=\"23\"/><line x1=\"14\" y1=\"18\" x2=\"12\" y2=\"23\"/><line x1=\"19\" y1=\"18\" x2=\"17\" y2=\"23\"/></g>");
ICONS[6] = svg(cloud(13, 10, CY) + "<g stroke=\"" + CY + "\" stroke-width=\"1.5\" stroke-linecap=\"round\">" + snowAt(9, 19) + snowAt(14, 21.5) + snowAt(19, 19) + "</g>");
ICONS[7] = svg(cloud(13, 10, CY) + "<polygon points=\"13,16 17,16 14,20 17,20 11,26 13,21 10,21\" fill=\"" + CY + "\"/>");
function windArrow(d) {
  if (typeof d !== "number") return "";
  var a = Math.round(d) + 90;
  return "<svg viewBox=\"0 0 26 26\" width=\"100%\" height=\"100%\"><g transform=\"rotate(" + a + " 13 13)\" stroke=\"" + CY + "\" stroke-width=\"2\" fill=\"none\" stroke-linecap=\"round\"><line x1=\"7\" y1=\"13\" x2=\"18\" y2=\"13\"/><line x1=\"18\" y1=\"13\" x2=\"13.5\" y2=\"8.5\"/><line x1=\"18\" y1=\"13\" x2=\"13.5\" y2=\"17.5\"/></g></svg>";
}
function render() {
  if (!D) return;
  var i;
  for (i = 0; i < 5; i++) txt("v" + i, t1(D.rooms[i]));
  txt("vt", t1(D.tank));
  cset(el("tk"), "t" + (D.heat === 1 ? " heat" : (D.heat === -1 ? " cool" : "")));
  for (i = 0; i < 5; i++) cset(el("a" + i), "ad" + (D.act === i ? " on" : ""));
  txt("pv", t1(D.pump) + DEG + "C");
  txt("ov", t1(D.out) + DEG + "C");
  txt("wv", t1(D.windS) + " m/s");
  var h = new Date().getHours();
  var k = skyKind(D.wmo, h < 6 || h >= 20);
  if (WI !== k) { el("wi").innerHTML = ICONS[k]; WI = k; }
  var ws = windArrow(D.windD);
  if (WA !== ws) { el("wa").innerHTML = ws; WA = ws; }
  PMP = { st: D.pmpSt, r: D.pmpR, sec: D.pmpSec, at: Date.now() };
  pmpTick();
  fitTiles();
}
// Scale the tile value text so it fills the tile vertically (name stays fixed).
// Width-capped so "-12.3" never overflows the tile.
function fitTiles() {
  var ts = document.getElementsByClassName("t");
  for (var i = 0; i < ts.length; i++) {
    var t = ts[i];
    var nm = t.querySelector(".nm");
    var tv = t.querySelector(".tv");
    if (!nm || !tv) continue;
    var cs = getComputedStyle(t);
    var avail = t.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) -
      nm.offsetHeight - 6;
    if (avail < 12) continue;
    tv.style.fontSize = avail + "px";
    var maxW = t.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 8;
    var w = tv.scrollWidth;
    if (w > maxW && w > 0) tv.style.fontSize = Math.floor(avail * maxW / w) + "px";
  }
}
window.addEventListener("resize", fitTiles);
document.addEventListener("fullscreenchange", fitTiles);
document.addEventListener("webkitfullscreenchange", fitTiles);
function btn(bid, sid, wait, on, sec) {
  var b = el(bid);
  var c = "btn" + (bid === "bp" ? " pb" : "") + ((wait || on) ? " off" : "") + (wait ? " wait" : "") + ((on && !wait) ? " on2" : "");
  cset(b, c);
  txt(sid, wait ? "..." : (on ? sec + "s" : ""));
}
function pmpTick() {
  var sec = PMP.sec;
  var on = PMP.st === 2;
  if (on) {
    sec = PMP.sec - Math.floor((Date.now() - PMP.at) / 1000);
    if (sec <= 0) { sec = 0; on = false; }
  }
  btn("bm", "sbm", PMP.st === 1 && PMP.r === 0, on && PMP.r === 0, sec);
  btn("bp", "sbp", PMP.st === 1 && PMP.r === 1, on && PMP.r === 1, sec);
}
// Shelly serves script endpoints under /script/<id>/<endpoint>, not at the
// server root. Derive the base from the current page URL: drop the last path
// segment (the endpoint name, e.g. /display) and keep the directory.
var BASE = (function () {
  var p = location.pathname.replace(/[?#].*$/, "").replace(/\/+$/, "");
  var i = p.lastIndexOf("/");
  return (i <= 0 ? "" : p.substring(0, i)) + "/";
})();
function loadD() {
  if (document.hidden) return;
  fetch(BASE + "d", { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (d) {
    D = d; Dat = Date.now(); render(); statusTick();
  }).catch(function () { statusTick(); });
}
function tap(r) {
  fetch(BASE + "pmp?r=" + r, { cache: "no-store" }).then(function () { setTimeout(loadD, 400); }).catch(function () {});
}
clock();
setInterval(clock, 1000);
setInterval(statusTick, 1000);
setInterval(pmpTick, 1000);
setInterval(loadD, 10000);
loadD();
fitTiles();
document.addEventListener("visibilitychange", function () { if (!document.hidden) loadD(); });
el("bm").addEventListener("click", function () { tap(0); });
el("bp").addEventListener("click", function () { tap(1); });
var FSB = el("bf");
var FSE = document.documentElement;
function fsActive() { return document.fullscreenElement || document.webkitFullscreenElement; }
function fsChange() { cset(FSB, "fs" + (fsActive() ? " on" : "")); }
function fsToggle() {
  if (fsActive()) {
    var ex = document.exitFullscreen || document.webkitExitFullscreen;
    if (ex) ex.call(document);
  } else {
    var rq = FSE.requestFullscreen || FSE.webkitRequestFullscreen;
    if (rq) rq.call(FSE);
  }
}
if (document.fullscreenEnabled || FSE.webkitRequestFullscreen) {
  FSB.addEventListener("click", fsToggle);
  document.addEventListener("fullscreenchange", fsChange);
  document.addEventListener("webkitfullscreenchange", fsChange);
  fsChange();
} else {
  FSB.style.display = "none";
}
