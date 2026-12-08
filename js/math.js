/* =========================================================
   PIPI · Matemáticas: sumas y restas del 1 al 50
   - Dos temas (Sumas y Restas), cada uno con 3 niveles:
     hasta 10, hasta 20 y hasta 50.
   - 10 problemas por partida, 3 respuestas grandes para tocar.
   - Nivel 1: dibujos para contar. Niveles 2 y 3: bloques de
     decenas (barras) y unidades (cuadritos).
   - Equivocarse no castiga: se puede volver a intentar.
   ========================================================= */

(function () {
  "use strict";

  var ROUND = 10;
  var STORE = "pipi.math.v1";
  var FRUITS = ["🍎", "🍓", "⭐", "🌸", "🐟", "🦋", "🍪", "🎈"];

  var GROUPS = [
    { key: "suma", title: "Sumas", glyph: "+", color: "green", note: "Junta y cuenta", word: "más" },
    { key: "resta", title: "Restas", glyph: "−", color: "pink", note: "Quita y cuenta", word: "menos" }
  ];
  var LEVELS = [
    { level: 1, title: "Hasta 10", preview: { suma: "3 + 4", resta: "7 − 3" }, max: 10 },
    { level: 2, title: "Hasta 20", preview: { suma: "8 + 7", resta: "15 − 6" }, max: 20 },
    { level: 3, title: "Hasta 50", preview: { suma: "24 + 13", resta: "38 − 12" }, max: 50 }
  ];

  var $ = function (sel) { return document.querySelector(sel); };
  function app() { return window.PipiApp || {}; }
  function icon(n) { return window.PipiIcons ? window.PipiIcons.svg(n) : ""; }
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }

  /* ---------- Mejores resultados (estrellas por nivel) ---------- */
  function loadBest() {
    try { return JSON.parse(localStorage.getItem(STORE) || "{}") || {}; } catch (e) { return {}; }
  }
  function saveBest(b) {
    try { localStorage.setItem(STORE, JSON.stringify(b)); } catch (e) {}
  }

  /* ---------- Problemas ---------- */
  function makeProblem(op, level) {
    var a, b;
    if (op === "suma") {
      if (level === 1) { a = rnd(1, 9); b = rnd(1, 10 - a); }
      else if (level === 2) { a = rnd(2, 18); b = rnd(1, 20 - a); }
      else { a = rnd(10, 40); b = rnd(1, Math.min(20, 50 - a)); }
      return { a: a, b: b, op: "+", answer: a + b };
    }
    if (level === 1) { a = rnd(2, 10); b = rnd(1, a - 1); }
    else if (level === 2) { a = rnd(11, 20); b = rnd(1, a - 1); }
    else { a = rnd(20, 50); b = rnd(1, Math.min(20, a - 1)); }
    return { a: a, b: b, op: "−", answer: a - b };
  }

  function makeRound(op, level) {
    var list = [], seen = {};
    for (var tries = 0; list.length < ROUND && tries < 200; tries++) {
      var p = makeProblem(op, level);
      var k = p.a + p.op + p.b;
      if (seen[k]) continue;
      seen[k] = true;
      list.push(p);
    }
    return list;
  }

  // La respuesta correcta y dos parecidas (sin negativos ni repetidas).
  function choicesFor(p, max) {
    var set = {}; set[p.answer] = true;
    var out = [p.answer];
    var deltas = [1, -1, 2, -2, 10, -10, 3, -3];
    for (var i = 0; out.length < 3 && i < 40; i++) {
      var d = deltas[Math.floor(Math.random() * deltas.length)];
      var v = p.answer + d;
      if (v < 0 || v > max || set[v]) continue;
      set[v] = true;
      out.push(v);
    }
    for (var j = out.length - 1; j > 0; j--) {
      var r = Math.floor(Math.random() * (j + 1));
      var t = out[j]; out[j] = out[r]; out[r] = t;
    }
    return out;
  }

  /* ---------- Dibujos para contar ---------- */
  function countPictures(n, emoji, crossedFrom) {
    var html = "";
    for (var i = 0; i < n; i++) {
      var crossed = crossedFrom !== undefined && i >= crossedFrom;
      html += '<span class="count-dot' + (crossed ? " is-crossed" : "") + '">' + emoji + "</span>";
    }
    return '<span class="count-group">' + html + "</span>";
  }

  // Bloques: una barra por cada decena y un cuadrito por cada unidad.
  function blocks(n) {
    var tens = Math.floor(n / 10), ones = n % 10, html = "";
    for (var t = 0; t < tens; t++) html += '<span class="block-ten" aria-hidden="true"></span>';
    if (ones) {
      html += '<span class="block-ones">';
      for (var o = 0; o < ones; o++) html += '<span class="block-one"></span>';
      html += "</span>";
    }
    return '<span class="block-group">' + html + "</span>";
  }

  function visualFor(p, level) {
    if (level === 1) {
      var emoji = FRUITS[Math.floor(Math.random() * FRUITS.length)];
      if (p.op === "+") {
        return countPictures(p.a, emoji) + '<span class="visual-op">+</span>' + countPictures(p.b, emoji);
      }
      // En la resta se ven todas y se tachan las que se quitan.
      return countPictures(p.a, emoji, p.a - p.b);
    }
    return blocks(p.a) + '<span class="visual-op">' + p.op + "</span>" + blocks(p.b);
  }

  /* ---------- Menú ---------- */
  function renderMenu() {
    var wrap = $("#math-grid");
    if (!wrap) return;
    var best = loadBest();
    wrap.innerHTML = "";
    GROUPS.forEach(function (g) {
      var section = document.createElement("section");
      section.className = "level-group level-group--" + g.color;
      section.innerHTML =
        '<header class="level-group__head">' +
          '<span class="level-group__icon"><span class="glyph-text glyph-text--math">' + g.glyph + "</span></span>" +
          '<span class="level-group__text">' +
            '<span class="level-group__title">' + g.title + "</span>" +
            '<span class="level-group__note">3 niveles · ' + g.note + "</span>" +
          "</span>" +
        "</header>";
      var row = document.createElement("div");
      row.className = "level-grid";
      LEVELS.forEach(function (lv) {
        var stars = best[g.key + lv.level] || 0;
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "level-card" + (stars === 3 ? " is-complete" : "");
        btn.setAttribute("aria-label", g.title + ", nivel " + lv.level + ": " + lv.title);
        var starRow = "";
        for (var s = 1; s <= 3; s++) starRow += '<span class="math-star' + (s <= stars ? " is-on" : "") + '">' + icon("star") + "</span>";
        btn.innerHTML =
          '<span class="level-card__top">' +
            '<span class="level-card__badge">Nivel ' + lv.level + "</span>" +
            (stars === 3 ? '<span class="level-card__state level-card__state--done">' + icon("check") + "</span>" : "") +
          "</span>" +
          '<span class="level-card__title">' + lv.title + "</span>" +
          '<span class="level-card__preview">' + lv.preview[g.key] + "</span>" +
          '<span class="math-stars" aria-label="' + stars + ' estrellas">' + starRow + "</span>";
        btn.addEventListener("click", function () { startRound(g, lv); });
        row.appendChild(btn);
      });
      section.appendChild(row);
      wrap.appendChild(section);
    });
  }

  function open() {
    bindOnce();
    renderMenu();
    var a = app();
    if (a.show) a.show("math");
  }

  /* ---------- Partida ---------- */
  var game = null;
  var locked = false;

  function startRound(g, lv) {
    bindOnce();
    game = { group: g, lv: lv, list: makeRound(g.key, lv.level), i: 0, ok: 0, bad: 0, firstTry: 0, missed: false };
    var a = app();
    if (a.show) a.show("mathplay");
    $("#math-title").textContent = g.title + " · Nivel " + lv.level;
    renderProblem();
  }

  function sayProblem(p) {
    var a = app();
    var text = "¿Cuánto es " + p.a + " " + game.group.word + " " + p.b + "?";
    if (a.stopAll) a.stopAll();
    if (a.speak) a.speak(text, "es");
  }

  function setMsg(t) { var m = $("#math-msg"); if (m) m.textContent = t; }

  function renderProblem() {
    var p = game.list[game.i];
    game.missed = false;
    locked = false;
    $("#math-progress").textContent = (game.i + 1) + " / " + game.list.length;
    $("#math-visual").innerHTML = visualFor(p, game.lv.level);
    $("#math-visual").className = "math-visual" + (game.lv.level === 1 ? " math-visual--count" : " math-visual--blocks");
    $("#math-eq").innerHTML =
      '<span class="math-num">' + p.a + "</span>" +
      '<span class="math-op">' + p.op + "</span>" +
      '<span class="math-num">' + p.b + "</span>" +
      '<span class="math-op">=</span>' +
      '<span class="math-num math-num--ask" id="math-ask">?</span>';
    var choices = choicesFor(p, game.lv.max);
    var box = $("#math-choices");
    box.innerHTML = "";
    choices.forEach(function (v) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "math-choice";
      b.textContent = v;
      b.addEventListener("click", function () { pick(b, v); });
      box.appendChild(b);
    });
    updateScore();
    setMsg(p.op === "+" ? "¿Cuánto es? Junta y cuenta" : "¿Cuánto queda? Quita y cuenta");
    var a = app();
    if (a.expression) a.expression("thinking", 120000);
  }

  function updateScore() {
    var el = $("#math-score");
    if (el) {
      el.innerHTML = '<span class="score score--ok">' + icon("check") + game.ok + "</span>" +
        '<span class="score score--bad">' + icon("xmark") + game.bad + "</span>";
    }
  }

  function pick(btn, v) {
    if (locked || btn.disabled) return;
    var a = app();
    var p = game.list[game.i];
    if (v === p.answer) {
      locked = true;
      btn.classList.add("is-correct");
      $("#math-ask").textContent = p.answer;
      $("#math-ask").classList.add("is-done");
      game.ok++;
      if (!game.missed) game.firstTry++;
      updateScore();
      if (a.playSfx) a.playSfx("correct");
      if (a.celebrate) a.celebrate();
      var praise = a.randomPraise ? a.randomPraise() : null;
      var name = a.childName ? a.childName() : "";
      setMsg(praise ? praise.text.replace(/{name}/g, name) : "¡Muy bien!");
      if (praise && a.playAudio) a.playAudio(a.audioBase + "ui/" + praise.slug + ".mp3", praise.audioText, praise.lang);
      setTimeout(next, 1500);
    } else {
      btn.classList.add("is-wrong");
      btn.disabled = true;
      game.bad++;
      game.missed = true;
      updateScore();
      if (a.playSfx) a.playSfx("wrong");
      if (a.expression) a.expression("sad", 1200);
      setMsg("Casi… ¡inténtalo otra vez!");
    }
  }

  function next() {
    game.i++;
    if (game.i < game.list.length) { renderProblem(); return; }
    finish();
  }

  function finish() {
    var a = app();
    var stars = game.firstTry >= 9 ? 3 : game.firstTry >= 6 ? 2 : 1;
    var key = game.group.key + game.lv.level;
    var best = loadBest();
    if (!best[key] || stars > best[key]) { best[key] = stars; saveBest(best); }
    if (a.addStar) a.addStar("mates:" + key + ":" + Date.now());
    var name = a.childName ? a.childName() : "";
    var grade = '<span class="score score--ok">' + icon("check") + game.firstTry + " a la primera</span>" +
      '<span class="score-stars">' + new Array(stars + 1).join(icon("star")) + "</span>";
    var sub = "¡Terminaste " + game.group.title.toLowerCase() + " · Nivel " + game.lv.level + "! 🏆";
    if (a.showParty) a.showParty("¡FELICIDADES, " + name + "!", sub, grade, function () { open(); });
    else open();
  }

  var bound = false;
  function bindOnce() {
    if (bound) return;
    bound = true;
    var back = $("#math-back");
    if (back) back.addEventListener("click", open);
    var listen = $("#math-listen");
    if (listen) listen.addEventListener("click", function () { if (game) sayProblem(game.list[game.i]); });
    var k = $("#koala-math");
    if (k) k.addEventListener("click", function () {
      var a = app();
      if (a.glowHeart) a.glowHeart(1800);
      if (game) sayProblem(game.list[game.i]);
    });
  }

  window.PipiMath = { open: open, _makeRound: makeRound, _choices: choicesFor };
})();
