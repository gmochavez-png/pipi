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
    // En las sumas se cuenta con el ábaco, así que no hay dibujos arriba.
    if (p.op === "+") return "";
    if (level === 1) {
      var emoji = FRUITS[Math.floor(Math.random() * FRUITS.length)];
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
    renderAbacus(p);
    var a = app();
    if (a.expression) a.expression("thinking", 120000);
  }

  /* ---------- Ábaco (solo en las sumas) ----------
     Una fila de unidades (10 cuentas naranjas) y, desde el nivel 2,
     una fila de decenas (5 cuentas azules que valen 10 cada una).
     Cada toque pasa una cuenta al otro lado: así se cuenta de una en una. */
  var ABACUS_PREF = "pipi.math.abacus";
  var abacus = { rows: [] };

  function abacusOpen() {
    try { return localStorage.getItem(ABACUS_PREF) !== "0"; } catch (e) { return true; }
  }

  function setAbacusOpen(on) {
    try { localStorage.setItem(ABACUS_PREF, on ? "1" : "0"); } catch (e) {}
    var panel = $("#math-abacus"), t = $("#math-abacus-toggle");
    if (panel) panel.hidden = !on;
    if (t) {
      t.setAttribute("aria-expanded", on ? "true" : "false");
      t.classList.toggle("is-on", on);
    }
    if (on) layoutAbacus();
  }

  function renderAbacus(p) {
    var panel = $("#math-abacus"), toggle = $("#math-abacus-toggle");
    if (!panel || !toggle) return;
    var isSum = p.op === "+";
    toggle.hidden = !isSum;
    if (!isSum) { panel.hidden = true; return; }

    // 5 varillas de 10 cuentas, con los colores del ábaco de la foto.
    abacus.rows = ["orange", "green", "blue", "yellow", "red"].map(function (color) {
      return { key: color, beads: 10, value: 1, count: 0 };
    });

    var html =
      '<div class="abacus__frame">' +
        '<div class="abacus__abc" aria-hidden="true">ABCDEFGHIJKLMNÑOPQ</div>' +
        '<div class="abacus__body">' +
          '<div class="abacus__board">';
    abacus.rows.forEach(function (row, r) {
      var beads = "";
      for (var i = 0; i < row.beads; i++) {
        beads += '<button type="button" class="abacus__bead abacus__bead--' + row.key +
          '" data-row="' + r + '" data-i="' + i + '" aria-label="Cuenta de la fila ' + (r + 1) + '"></button>';
      }
      html +=
            '<div class="abacus__row">' +
              '<div class="abacus__track" data-row="' + r + '"><span class="abacus__wire"></span>' + beads + "</div>" +
            "</div>";
    });
    html +=
          "</div>" +
          '<div class="abacus__side" aria-hidden="true">RSTUVWXYZ</div>' +
        "</div>" +
      "</div>" +
      '<div class="abacus__foot">' +
        '<span class="abacus__title">' + icon("abacus") + "Contaste</span>" +
        '<span class="abacus__total" id="abacus-total" aria-live="polite">0</span>' +
        '<button type="button" class="abacus__reset" id="abacus-reset">' + icon("refresh") + "Borrar</button>" +
      "</div>";
    panel.innerHTML = html;

    Array.prototype.forEach.call(panel.querySelectorAll(".abacus__bead"), function (b) {
      b.addEventListener("click", function () { tapBead(+b.getAttribute("data-row"), +b.getAttribute("data-i")); });
    });
    var reset = $("#abacus-reset");
    if (reset) reset.addEventListener("click", function () {
      abacus.rows.forEach(function (row) { row.count = 0; });
      var a = app();
      if (a.playSfx) a.playSfx("drop");
      layoutAbacus();
    });

    setAbacusOpen(abacusOpen());
  }

  function tapBead(r, i) {
    var row = abacus.rows[r];
    if (!row) return;
    // Las cuentas contadas están a la derecha (las últimas "count").
    if (i >= row.beads - row.count) row.count--;
    else row.count++;
    var a = app();
    if (a.playSfx) a.playSfx("drag");
    layoutAbacus();
  }

  function layoutAbacus() {
    var panel = $("#math-abacus");
    if (!panel || panel.hidden) return;
    var total = 0;
    abacus.rows.forEach(function (row, r) {
      var track = panel.querySelector('.abacus__track[data-row="' + r + '"]');
      if (!track) return;
      var beads = track.querySelectorAll(".abacus__bead");
      var W = track.clientWidth - 8;
      var gap = 1;
      // El tamaño de la cuenta se ajusta al ancho, dejando espacio para moverlas.
      var maxB = 30;
      var B = Math.max(16, Math.min(maxB, Math.floor((W - 80) / row.beads) - gap));
      for (var k = 0; k < beads.length; k++) beads[k].style.width = B + "px";
      for (var i = 0; i < beads.length; i++) {
        var counted = i >= row.beads - row.count;
        var x = 4 + (counted ? W - (row.beads - i) * (B + gap) + gap : i * (B + gap));
        beads[i].style.transform = "translateX(" + x + "px)";
        beads[i].classList.toggle("is-counted", counted);
      }
      total += row.count * row.value;
    });
    var t = $("#abacus-total");
    if (t) t.textContent = total;
  }

  window.addEventListener("resize", function () { layoutAbacus(); });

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
    var tog = $("#math-abacus-toggle");
    if (tog) tog.addEventListener("click", function () { setAbacusOpen($("#math-abacus").hidden); });
    var k = $("#koala-math");
    if (k) k.addEventListener("click", function () {
      var a = app();
      if (a.glowHeart) a.glowHeart(1800);
      if (game) sayProblem(game.list[game.i]);
    });
  }

  window.PipiMath = { open: open, _makeRound: makeRound, _choices: choicesFor };
})();
