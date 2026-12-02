/* ============================================================
   Scoreboard — localStorage (offline, sem servidor)
   Expõe: window.Scoreboard
   ============================================================ */

(function () {
  'use strict';

  var KEY = 'feira_tech_ugb_scores_v2';
  var MAX = 10;

  function normalizeName(name) {
    return String(name == null ? '' : name).trim().toUpperCase().slice(0, 10) || 'JOGADOR';
  }

  function normalizeScore(score) {
    var value = Math.floor(Number(score));
    return isFinite(value) && value > 0 ? value : 0;
  }

  /* Lê todas as entradas, normaliza os nomes e mantém a maior
     pontuação de cada jogador. A lista já sai sem duplicatas. */
  function readAll() {
    try {
      var raw = localStorage.getItem(KEY);
      var arr = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(arr)) return [];

      var byName = {};
      for (var i = 0; i < arr.length; i++) {
        var item = arr[i];
        if (!item || typeof item.name !== 'string' || typeof item.score !== 'number') continue;

        var name = normalizeName(item.name);
        var score = normalizeScore(item.score);
        var date = typeof item.date === 'number' ? item.date : 0;
        var current = byName[name];

        if (!current || score > current.score || (score === current.score && date > current.date)) {
          byName[name] = { name: name, score: score, date: date };
        }
      }

      var list = [];
      for (var key in byName) {
        if (Object.prototype.hasOwnProperty.call(byName, key)) list.push(byName[key]);
      }
      return list;
    } catch (err) {
      console.error('Scoreboard: erro ao ler', err);
      return [];
    }
  }

  function sortTop(list) {
    return list
      .sort(function (a, b) {
        return b.score - a.score || a.name.localeCompare(b.name);
      })
      .slice(0, MAX);
  }

  function persist(list) {
    try {
      localStorage.setItem(KEY, JSON.stringify(list));
    } catch (err) {
      console.error('Scoreboard: erro ao salvar', err);
    }
  }

  function load() {
    var top = sortTop(readAll());
    try {
      if (localStorage.getItem(KEY) !== JSON.stringify(top)) persist(top);
    } catch (err) { /* ignore */ }
    return top;
  }

  function save(name, score) {
    var list = readAll();
    var normalized = normalizeName(name);
    var value = normalizeScore(score);
    var target = null;

    for (var i = 0; i < list.length; i++) {
      if (list[i].name === normalized) {
        target = list[i];
        break;
      }
    }

    if (!target) {
      target = { name: normalized, score: value, date: Date.now() };
      list.push(target);
    } else if (value > target.score) {
      target.score = value;
      target.date = Date.now();
    }

    var top = sortTop(list);
    persist(top);
    return top;
  }

  function clear() {
    try { localStorage.removeItem(KEY); } catch (err) { /* ignore */ }
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function render(el, list) {
    if (!el) return;
    var data = list || load();
    el.innerHTML = '';

    if (!data.length) {
      var empty = document.createElement('li');
      empty.className = 'empty';
      empty.textContent = 'Nenhum recorde ainda. Seja o primeiro!';
      el.appendChild(empty);
      return;
    }

    data.forEach(function (item, i) {
      var li = document.createElement('li');
      var pos = i + 1;
      var medal = pos === 1 ? '🥇' : pos === 2 ? '🥈' : pos === 3 ? '🥉' : (pos + '.');
      li.innerHTML =
        '<span class="pos">' + medal + '</span>' +
        '<span class="name">' + escapeHtml(item.name) + '</span>' +
        '<span class="pts">' + item.score + '</span>';
      el.appendChild(li);
    });
  }

  window.Scoreboard = {
    load: load,
    save: save,
    clear: clear,
    render: render,
  };
})();
