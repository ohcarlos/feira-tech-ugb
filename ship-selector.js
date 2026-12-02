/* ============================================================
   Hangar — modelos prontos + criador de nave 16×16
   Expõe: window.ShipSelector
   ============================================================ */

(function () {
  'use strict';

  var SIZE = 16;
  var CELL = 16;        // prévia 16 × 16 = 256×256
  var THUMB_CELL = 4;   // miniatura 16 × 16 = 64×64

  var DEFAULT_COLOR = { r: 0, g: 255, b: 0 };
  var DEFAULT_BRUSH = { r: 0, g: 255, b: 0 };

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
      name: 'MF',
      desc: 'Agressiva e precisa',
      mask: [
        '................',
        '................',
        '................',
        '.#..+#....+#..#.',
        '##.++##..##++.##',
        '##+##########+##',
        '################',
        '################',
        '###.########.###',
        '.###.######.###.',
        '..##..####..##..',
        '...#..####..#...',
        '.......--.......',
        '................',
        '................',
        '................',
      ],
    },
  ];

  // ---- Elementos ----
  var preview = document.getElementById('canvas-ship-preview');
  var previewCtx = preview.getContext('2d');
  var builder = document.getElementById('canvas-builder');
  var builderCtx = builder.getContext('2d');
  var modelList = document.getElementById('model-list');
  var thumbCanvases = document.querySelectorAll('.model-thumb');
  var warning = document.getElementById('builder-warning');

  var tabModels = document.getElementById('tab-models');
  var tabCreate = document.getElementById('tab-create');
  var viewModels = document.getElementById('hangar-models-view');
  var viewCreate = document.getElementById('hangar-create-view');

  var modelEls = {
    r: document.getElementById('rgb-r'),
    g: document.getElementById('rgb-g'),
    b: document.getElementById('rgb-b'),
    rv: document.getElementById('rgb-r-val'),
    gv: document.getElementById('rgb-g-val'),
    bv: document.getElementById('rgb-b-val'),
    swatch: document.getElementById('color-swatch'),
  };

  var brushEls = {
    r: document.getElementById('create-r'),
    g: document.getElementById('create-g'),
    b: document.getElementById('create-b'),
    rv: document.getElementById('create-r-val'),
    gv: document.getElementById('create-g-val'),
    bv: document.getElementById('create-b-val'),
    swatch: document.getElementById('create-swatch'),
  };

  var toolEls = {
    pencil: document.getElementById('btn-pencil'),
    eraser: document.getElementById('btn-eraser'),
    bucket: document.getElementById('btn-bucket'),
    symmetry: document.getElementById('btn-symmetry'),
    clear: document.getElementById('btn-clear'),
  };

  var starterButtons = document.querySelectorAll('.starter-btn');

  // ---- Estado ----
  var mode = 'models';
  var selected = 0;
  var modelColor = { r: DEFAULT_COLOR.r, g: DEFAULT_COLOR.g, b: DEFAULT_COLOR.b };

  var createGrid = emptyGrid();
  var brush = { r: DEFAULT_BRUSH.r, g: DEFAULT_BRUSH.g, b: DEFAULT_BRUSH.b };
  var tool = 'pencil';
  var symmetryOn = false;
  var painting = false;
  var erasing = false;

  // ---- Utilidades ----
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

  function rgb(c) {
    return 'rgb(' + c.r + ',' + c.g + ',' + c.b + ')';
  }

  function copyColor(c) {
    return { r: c.r, g: c.g, b: c.b };
  }

  function emptyGrid() {
    var grid = [];
    for (var y = 0; y < SIZE; y++) {
      var row = [];
      for (var x = 0; x < SIZE; x++) row.push(null);
      grid.push(row);
    }
    return grid;
  }

  function sameColor(a, b) {
    if (!a || !b) return a === b;
    return a.r === b.r && a.g === b.g && a.b === b.b;
  }

  function colorFor(char, base) {
    if (char === '.') return null;
    if (char === '+') return mix(base, { r: 255, g: 255, b: 255 }, 0.35);
    if (char === '-') return mix(base, { r: 0, g: 0, b: 0 }, 0.4);
    return { r: base.r, g: base.g, b: base.b };
  }

  function buildModelGrid(model, base) {
    var grid = [];
    for (var y = 0; y < SIZE; y++) {
      var row = [];
      for (var x = 0; x < SIZE; x++) {
        row.push(colorFor(model.mask[y].charAt(x), base));
      }
      grid.push(row);
    }
    return grid;
  }

  // ---- Desenho ----
  function drawGrid(ctx, grid, cell) {
    for (var y = 0; y < SIZE; y++) {
      for (var x = 0; x < SIZE; x++) {
        var c = grid[y][x];
        ctx.fillStyle = c ? rgb(c) : '#070a12';
        ctx.fillRect(x * cell, y * cell, cell, cell);

        ctx.strokeStyle = 'rgba(255,255,255,0.045)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x * cell + 0.5, y * cell + 0.5, cell - 1, cell - 1);
      }
    }
  }

  function drawModelsPreview() {
    drawGrid(previewCtx, buildModelGrid(MODELS[selected], modelColor), CELL);
  }

  function drawThumb(canvas, model) {
    var ctx = canvas.getContext('2d');
    var grid = buildModelGrid(model, modelColor);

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

  function drawBuilder() {
    drawGrid(builderCtx, createGrid, CELL);

    if (symmetryOn) {
      builderCtx.save();
      builderCtx.strokeStyle = 'rgba(255, 233, 74, 0.55)';
      builderCtx.lineWidth = 2;
      builderCtx.setLineDash([7, 5]);
      builderCtx.beginPath();
      builderCtx.moveTo((SIZE * CELL) / 2, 0);
      builderCtx.lineTo((SIZE * CELL) / 2, SIZE * CELL);
      builderCtx.stroke();
      builderCtx.restore();
    }
  }

  // ---- Cores ----
  function readColor(els) {
    return {
      r: parseInt(els.r.value, 10),
      g: parseInt(els.g.value, 10),
      b: parseInt(els.b.value, 10),
    };
  }

  function syncModelsColor() {
    modelColor = readColor(modelEls);
    modelEls.rv.textContent = modelColor.r;
    modelEls.gv.textContent = modelColor.g;
    modelEls.bv.textContent = modelColor.b;
    modelEls.swatch.style.background = rgb(modelColor);
    drawModelsPreview();
    drawThumbs();
  }

  function syncBrush() {
    brush = readColor(brushEls);
    brushEls.rv.textContent = brush.r;
    brushEls.gv.textContent = brush.g;
    brushEls.bv.textContent = brush.b;
    brushEls.swatch.style.background = rgb(brush);
  }

  // ---- Abas ----
  function setMode(next) {
    if (next !== 'models' && next !== 'create') return;
    mode = next;

    var isModels = mode === 'models';
    tabModels.classList.toggle('active', isModels);
    tabCreate.classList.toggle('active', !isModels);
    tabModels.setAttribute('aria-selected', String(isModels));
    tabCreate.setAttribute('aria-selected', String(!isModels));
    viewModels.classList.toggle('active', isModels);
    viewCreate.classList.toggle('active', !isModels);

    if (isModels) drawModelsPreview();
    else drawBuilder();
  }

  // ---- Modelos prontos ----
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
    drawModelsPreview();
  }

  function setColor(r, g, b) {
    modelEls.r.value = r;
    modelEls.g.value = g;
    modelEls.b.value = b;
    syncModelsColor();
  }

  // ---- Editor ----
  function setCell(x, y, cell) {
    if (x < 0 || x >= SIZE || y < 0 || y >= SIZE) return;

    createGrid[y][x] = cell ? copyColor(cell) : null;

    if (symmetryOn) {
      var mx = SIZE - 1 - x;
      createGrid[y][mx] = cell ? copyColor(cell) : null;
    }
  }

  function cellAt(evt) {
    var rect = builder.getBoundingClientRect();
    var x = Math.floor(((evt.clientX - rect.left) / rect.width) * SIZE);
    var y = Math.floor(((evt.clientY - rect.top) / rect.height) * SIZE);
    return { x: x, y: y };
  }

  function bucketFill(sx, sy) {
    var start = createGrid[sy][sx];
    var target = copyColor(brush);
    if (sameColor(start, target)) return;

    var stack = [[sx, sy]];
    var seen = {};
    var changed = [];

    while (stack.length) {
      var p = stack.pop();
      var x = p[0];
      var y = p[1];
      if (x < 0 || x >= SIZE || y < 0 || y >= SIZE) continue;

      var key = x + ',' + y;
      if (seen[key]) continue;
      seen[key] = true;

      if (!sameColor(createGrid[y][x], start)) continue;

      createGrid[y][x] = copyColor(target);
      changed.push(p);

      stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
    }

    if (symmetryOn) {
      for (var i = 0; i < changed.length; i++) {
        var cx = changed[i][0];
        var cy = changed[i][1];
        createGrid[cy][SIZE - 1 - cx] = copyColor(target);
      }
    }

    hideWarning();
    drawBuilder();
  }

  function paint(evt, erase) {
    var p = cellAt(evt);
    if (p.x < 0 || p.x >= SIZE || p.y < 0 || p.y >= SIZE) return;

    if (tool === 'bucket' && !erase) {
      bucketFill(p.x, p.y);
      return;
    }

    var cell = (erase || tool === 'eraser') ? null : copyColor(brush);
    setCell(p.x, p.y, cell);
    if (cell) hideWarning();
    drawBuilder();
  }

  function selectTool(name) {
    tool = name;
    toolEls.pencil.classList.toggle('active', name === 'pencil');
    toolEls.eraser.classList.toggle('active', name === 'eraser');
    toolEls.bucket.classList.toggle('active', name === 'bucket');
    builder.classList.toggle('bucket-mode', name === 'bucket');
  }

  function clearAll() {
    createGrid = emptyGrid();
    hideWarning();
    drawBuilder();
  }

  function loadPreset(index) {
    if (index === 'blank' || index === null || index === '') {
      createGrid = emptyGrid();
    } else {
      var model = MODELS[index];
      if (!model) return;
      createGrid = buildModelGrid(model, brush);
    }
    hideWarning();
    drawBuilder();
  }

  // ---- Validação ----
  function hasPixels() {
    if (mode === 'models') return true;
    for (var y = 0; y < SIZE; y++) {
      for (var x = 0; x < SIZE; x++) {
        if (createGrid[y][x]) return true;
      }
    }
    return false;
  }

  function showWarning() {
    if (warning) warning.hidden = false;
  }

  function hideWarning() {
    if (warning) warning.hidden = true;
  }

  function canAdvance() {
    if (hasPixels()) {
      hideWarning();
      return true;
    }
    showWarning();
    return false;
  }

  // ---- API ----
  function getShipData() {
    if (mode === 'models') {
      return buildModelGrid(MODELS[selected], modelColor);
    }
    return createGrid.map(function (row) {
      return row.map(function (cell) {
        return cell ? copyColor(cell) : null;
      });
    });
  }

  function reset() {
    selected = 0;
    painting = false;
    erasing = false;
    modelColor = { r: DEFAULT_COLOR.r, g: DEFAULT_COLOR.g, b: DEFAULT_COLOR.b };
    modelEls.r.value = DEFAULT_COLOR.r;
    modelEls.g.value = DEFAULT_COLOR.g;
    modelEls.b.value = DEFAULT_COLOR.b;

    createGrid = emptyGrid();
    brush = { r: DEFAULT_BRUSH.r, g: DEFAULT_BRUSH.g, b: DEFAULT_BRUSH.b };
    brushEls.r.value = DEFAULT_BRUSH.r;
    brushEls.g.value = DEFAULT_BRUSH.g;
    brushEls.b.value = DEFAULT_BRUSH.b;

    symmetryOn = false;
    toolEls.symmetry.textContent = 'SIMETRIA: OFF';
    toolEls.symmetry.classList.remove('active');
    hideWarning();

    updateCards();
    syncModelsColor();
    syncBrush();
    selectTool('pencil');
    drawBuilder();
    setMode('models');
  }

  // ---- Eventos: cores ----
  modelEls.r.addEventListener('input', syncModelsColor);
  modelEls.g.addEventListener('input', syncModelsColor);
  modelEls.b.addEventListener('input', syncModelsColor);

  brushEls.r.addEventListener('input', syncBrush);
  brushEls.g.addEventListener('input', syncBrush);
  brushEls.b.addEventListener('input', syncBrush);

  // ---- Eventos: modelos ----
  var cards = modelList.querySelectorAll('.model-card');
  Array.prototype.forEach.call(cards, function (card) {
    card.addEventListener('click', function () {
      selectModel(parseInt(card.getAttribute('data-model'), 10));
    });
  });

  var modelSwatches = document.querySelectorAll('#hangar-models-view .swatch-btn');
  Array.prototype.forEach.call(modelSwatches, function (btn) {
    btn.addEventListener('click', function () {
      modelEls.r.value = btn.getAttribute('data-r');
      modelEls.g.value = btn.getAttribute('data-g');
      modelEls.b.value = btn.getAttribute('data-b');
      syncModelsColor();
    });
  });

  var brushSwatches = document.querySelectorAll('#hangar-create-view .brush-swatch');
  Array.prototype.forEach.call(brushSwatches, function (btn) {
    btn.addEventListener('click', function () {
      brushEls.r.value = btn.getAttribute('data-r');
      brushEls.g.value = btn.getAttribute('data-g');
      brushEls.b.value = btn.getAttribute('data-b');
      syncBrush();
    });
  });

  // ---- Eventos: abas ----
  tabModels.addEventListener('click', function () { setMode('models'); });
  tabCreate.addEventListener('click', function () { setMode('create'); });

  // ---- Eventos: ferramentas ----
  toolEls.pencil.addEventListener('click', function () { selectTool('pencil'); });
  toolEls.eraser.addEventListener('click', function () { selectTool('eraser'); });
  toolEls.bucket.addEventListener('click', function () { selectTool('bucket'); });

  toolEls.symmetry.addEventListener('click', function () {
    symmetryOn = !symmetryOn;
    toolEls.symmetry.classList.toggle('active', symmetryOn);
    toolEls.symmetry.textContent = symmetryOn ? 'SIMETRIA: ON' : 'SIMETRIA: OFF';
    drawBuilder();
  });

  toolEls.clear.addEventListener('click', clearAll);

  // ---- Eventos: modelos prontos no criador ----
  Array.prototype.forEach.call(starterButtons, function (btn) {
    btn.addEventListener('click', function () {
      var raw = btn.getAttribute('data-preset');
      if (raw === 'blank') loadPreset('blank');
      else loadPreset(parseInt(raw, 10));
    });
  });

  // ---- Eventos: pintura ----
  builder.addEventListener('pointerdown', function (evt) {
    evt.preventDefault();

    if (evt.button === 2) {
      erasing = true;
      painting = true;
    } else if (evt.button === 0) {
      erasing = false;
      if (tool === 'bucket') {
        paint(evt, false);
        painting = false;
        return;
      }
      painting = true;
    } else {
      return;
    }

    if (builder.setPointerCapture) {
      try { builder.setPointerCapture(evt.pointerId); } catch (err) { /* ignore */ }
    }
    paint(evt, erasing);
  });

  builder.addEventListener('pointermove', function (evt) {
    if (!painting) return;
    evt.preventDefault();
    paint(evt, erasing);
  });

  window.addEventListener('pointerup', function () { painting = false; });
  window.addEventListener('pointercancel', function () { painting = false; });

  builder.addEventListener('contextmenu', function (evt) {
    evt.preventDefault();
  });

  // ---- Init ----
  updateCards();
  syncModelsColor();
  syncBrush();
  selectTool('pencil');
  drawBuilder();
  setMode('models');

  // ---- API pública ----
  window.ShipSelector = {
    getShipData: getShipData,
    hasPixels: hasPixels,
    canAdvance: canAdvance,
    selectModel: selectModel,
    setColor: setColor,
    setMode: setMode,
    getMode: function () { return mode; },
    loadPreset: loadPreset,
    reset: reset,
  };
})();
