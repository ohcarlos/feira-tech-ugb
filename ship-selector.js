/* ============================================================
   Hangar — 3 modelos de nave 16×16 com cor RGB e sombreamento
   Expõe: window.ShipSelector
   ============================================================ */

(function () {
  'use strict';

  var SIZE = 16;
  var CELL = 16;        // prévia 16 × 16 = 256×256
  var THUMB_CELL = 4;   // miniatura 16 × 16 = 64×64

  var DEFAULT_COLOR = { r: 0, g: 255, b: 0 };

  /* Legenda das máscaras:
     . = vazio
     # = cor base
     + = brilho (mistura com branco)
     - = sombra (mistura com preto) */
  var MODELS = [
    {
      name: 'FLECHA',
      desc: 'Ágil e estreita',
      mask: [
        '.......++.......',
        '......++++......',
        '......####......',
        '......####......',
        '.....######.....',
        '.....++++++.....',
        '....##++++##....',
        '...###++++###...',
        '..####++++####..',
        '.#####++++#####.',
        '.#####++++#####.',
        '.######++######.',
        '.##############.',
        '.##############.',
        '.####--##--####.',
        '.####..##..####.',
      ],
    },
    {
      name: 'CRUZADOR',
      desc: 'Larga e pesada',
      mask: [
        '......++++......',
        '.....######.....',
        '.....######.....',
        '....########....',
        '....########....',
        '...##-####-##...',
        '...##-####-##...',
        '..###-####-###..',
        '..############..',
        '.##############.',
        '.##############.',
        '.##############.',
        '.##############.',
        '.##############.',
        '.####--##--####.',
        '.####..##..####.',
      ],
    },
    {
      name: 'INTERCEPTADOR',
      desc: 'Agressiva e veloz',
      mask: [
        '.......++.......',
        '......++++......',
        '..#...####...#..',
        '..##..####..##..',
        '..###.####.###..',
        '..####++++####..',
        '...##########...',
        '..############..',
        '.##############.',
        '.##############.',
        '.##############.',
        '.##############.',
        '.##############.',
        '.##############.',
        '.####--##--####.',
        '.####..##..####.',
      ],
    },
  ];

  var preview = document.getElementById('canvas-ship-preview');
  var previewCtx = preview.getContext('2d');
  var modelList = document.getElementById('model-list');
  var thumbCanvases = document.querySelectorAll('.model-thumb');

  var els = {
    r: document.getElementById('rgb-r'),
    g: document.getElementById('rgb-g'),
    b: document.getElementById('rgb-b'),
    rv: document.getElementById('rgb-r-val'),
    gv: document.getElementById('rgb-g-val'),
    bv: document.getElementById('rgb-b-val'),
    swatch: document.getElementById('color-swatch'),
  };

  var selected = 0;
  var color = { r: DEFAULT_COLOR.r, g: DEFAULT_COLOR.g, b: DEFAULT_COLOR.b };

  function clamp(value) {
    return Math.max(0, Math.min(255, Math.round(value)));
  }

  function mix(from, to, amount) {
    return {
      r: clamp(from.r + (to.r - from.r) * amount),
      g: clamp(from.g + (to.g - from.g) * amount),
      b: clamp(from.b + (to.b - from.b) * amount),
    };
  }

  function colorFor(char) {
    if (char === '.') return null;
    if (char === '+') return mix(color, { r: 255, g: 255, b: 255 }, 0.35);
    if (char === '-') return mix(color, { r: 0, g: 0, b: 0 }, 0.4);
    return { r: color.r, g: color.g, b: color.b };
  }

  function buildGrid(model) {
    var grid = [];
    for (var y = 0; y < SIZE; y++) {
      var row = [];
      for (var x = 0; x < SIZE; x++) {
        row.push(colorFor(model.mask[y].charAt(x)));
      }
      grid.push(row);
    }
    return grid;
  }

  function rgb(c) {
    return 'rgb(' + c.r + ',' + c.g + ',' + c.b + ')';
  }

  function drawPreview() {
    var grid = buildGrid(MODELS[selected]);

    for (var y = 0; y < SIZE; y++) {
      for (var x = 0; x < SIZE; x++) {
        var c = grid[y][x];
        previewCtx.fillStyle = c ? rgb(c) : '#070a12';
        previewCtx.fillRect(x * CELL, y * CELL, CELL, CELL);

        previewCtx.strokeStyle = 'rgba(255,255,255,0.045)';
        previewCtx.lineWidth = 1;
        previewCtx.strokeRect(x * CELL + 0.5, y * CELL + 0.5, CELL - 1, CELL - 1);
      }
    }
  }

  function drawThumb(canvas, model) {
    var ctx = canvas.getContext('2d');
    var grid = buildGrid(model);

    ctx.fillStyle = '#070a12';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (var y = 0; y < SIZE; y++) {
      for (var x = 0; x < SIZE; x++) {
        var c = grid[y][x];
        if (!c) continue;
        ctx.fillStyle = rgb(c);
        ctx.fillRect(x * THUMB_CELL, y * THUMB_CELL, THUMB_CELL, THUMB_CELL);
      }
    }
  }

  function drawThumbs() {
    for (var i = 0; i < thumbCanvases.length; i++) {
      var card = thumbCanvases[i].parentNode;
      var index = parseInt(card.getAttribute('data-model'), 10);
      if (isNaN(index) || !MODELS[index]) index = i;
      drawThumb(thumbCanvases[i], MODELS[index]);
    }
  }

  function syncColor() {
    color = {
      r: parseInt(els.r.value, 10),
      g: parseInt(els.g.value, 10),
      b: parseInt(els.b.value, 10),
    };
    els.rv.textContent = color.r;
    els.gv.textContent = color.g;
    els.bv.textContent = color.b;
    els.swatch.style.background = rgb(color);
    drawPreview();
    drawThumbs();
  }

  function updateCards() {
    var cards = modelList.querySelectorAll('.model-card');
    for (var i = 0; i < cards.length; i++) {
      var index = parseInt(cards[i].getAttribute('data-model'), 10);
      if (isNaN(index)) index = i;
      cards[i].classList.toggle('active', index === selected);
    }
  }

  function selectModel(index) {
    if (isNaN(index) || index < 0 || index >= MODELS.length) return;
    selected = index;
    updateCards();
    drawPreview();
  }

  function getShipData() {
    return buildGrid(MODELS[selected]);
  }

  function setColor(r, g, b) {
    els.r.value = r;
    els.g.value = g;
    els.b.value = b;
    syncColor();
  }

  function reset() {
    selected = 0;
    updateCards();
    els.r.value = DEFAULT_COLOR.r;
    els.g.value = DEFAULT_COLOR.g;
    els.b.value = DEFAULT_COLOR.b;
    syncColor();
  }

  // ---- Controles ----
  els.r.addEventListener('input', syncColor);
  els.g.addEventListener('input', syncColor);
  els.b.addEventListener('input', syncColor);

  var cards = modelList.querySelectorAll('.model-card');
  Array.prototype.forEach.call(cards, function (card) {
    card.addEventListener('click', function () {
      selectModel(parseInt(card.getAttribute('data-model'), 10));
    });
  });

  // Paleta rápida
  var quick = document.querySelectorAll('.swatch-btn');
  Array.prototype.forEach.call(quick, function (btn) {
    btn.addEventListener('click', function () {
      els.r.value = btn.getAttribute('data-r');
      els.g.value = btn.getAttribute('data-g');
      els.b.value = btn.getAttribute('data-b');
      syncColor();
    });
  });

  // ---- Init ----
  updateCards();
  syncColor();

  // ---- API ----
  window.ShipSelector = {
    getShipData: getShipData,
    selectModel: selectModel,
    setColor: setColor,
    reset: reset,
  };
})();
