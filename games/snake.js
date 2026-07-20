(function () {
  const canvas = document.getElementById('snake-canvas');
  const preview = document.getElementById('preview-snake');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const pCtx = preview ? preview.getContext('2d') : null;

  const GRID = 20;
  const COLS = canvas.width / GRID;
  const ROWS = canvas.height / GRID;

  let snake, direction, nextDirection, food, score, best, running, paused, loopId;
  let speed = 120;

  function init() {
    const mid = Math.floor(COLS / 2);
    snake = [
      { x: mid, y: Math.floor(ROWS / 2) },
      { x: mid - 1, y: Math.floor(ROWS / 2) },
      { x: mid - 2, y: Math.floor(ROWS / 2) },
    ];
    direction = { x: 1, y: 0 };
    nextDirection = { ...direction };
    score = 0;
    best = parseInt(localStorage.getItem('snake-best') || '0', 10);
    spawnFood();
    updateUI();
    draw();
    drawPreview();
  }

  function spawnFood() {
    let pos;
    do {
      pos = {
        x: Math.floor(Math.random() * COLS),
        y: Math.floor(Math.random() * ROWS),
      };
    } while (snake.some(s => s.x === pos.x && s.y === pos.y));
    food = pos;
  }

  function updateUI() {
    const scoreEl = document.getElementById('snake-score');
    const bestEl = document.getElementById('snake-best');
    if (scoreEl) scoreEl.textContent = score;
    if (bestEl) bestEl.textContent = best;
  }

  function setStatus(msg) {
    const el = document.getElementById('snake-status');
    if (el) el.textContent = msg;
  }

  function drawCell(context, x, y, color) {
    context.fillStyle = color;
    context.fillRect(x * GRID + 1, y * GRID + 1, GRID - 2, GRID - 2);
  }

  function draw(targetCtx = ctx, w = canvas.width, h = canvas.height, gridSize = GRID) {
    const g = gridSize;
    const cols = w / g;
    const rows = h / g;

    targetCtx.fillStyle = '#0a0a0a';
    targetCtx.fillRect(0, 0, w, h);

    // Grid dots
    targetCtx.fillStyle = '#1a1a2a';
    for (let x = 0; x < cols; x++) {
      for (let y = 0; y < rows; y++) {
        targetCtx.fillRect(x * g, y * g, 1, 1);
      }
    }

    if (food) {
      targetCtx.fillStyle = '#ff2d95';
      targetCtx.fillRect(food.x * g + 2, food.y * g + 2, g - 4, g - 4);
    }

    snake.forEach((seg, i) => {
      targetCtx.fillStyle = i === 0 ? '#39ff14' : '#2acc10';
      targetCtx.fillRect(seg.x * g + 1, seg.y * g + 1, g - 2, g - 2);
    });
  }

  function drawPreview() {
    if (!pCtx) return;
    draw(pCtx, preview.width, preview.height, 8);
  }

  function tick() {
    direction = { ...nextDirection };
    const head = {
      x: snake[0].x + direction.x,
      y: snake[0].y + direction.y,
    };

    if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS) {
      gameOver();
      return;
    }

    if (snake.some(s => s.x === head.x && s.y === head.y)) {
      gameOver();
      return;
    }

    snake.unshift(head);

    if (head.x === food.x && head.y === food.y) {
      score += 10;
      if (score > best) {
        best = score;
        localStorage.setItem('snake-best', best);
        window.PixelArcade?.saveScore('SNAKE', score);
      }
      spawnFood();
      if (speed > 60) speed -= 2;
      window.PixelArcade?.playSound('eat');
      updateUI();
    } else {
      snake.pop();
    }

    draw();
    drawPreview();
  }

  function gameOver() {
    stop();
    setStatus('GAME OVER — PRESS START');
    window.PixelArcade?.playSound('die');
    window.PixelArcade?.saveScore('SNAKE', score);
  }

  function start() {
    if (running && !paused) return;
    if (!running) {
      init();
      speed = 120;
    }
    running = true;
    paused = false;
    setStatus('');
    loop();
    window.PixelArcade?.playSound('start');
  }

  function pause() {
    if (!running) return;
    paused = !paused;
    setStatus(paused ? 'PAUSED' : '');
    if (!paused) loop();
    else clearTimeout(loopId);
  }

  function stop() {
    running = false;
    paused = false;
    clearTimeout(loopId);
  }

  function loop() {
    if (!running || paused) return;
    loopId = setTimeout(() => {
      tick();
      loop();
    }, speed);
  }

  function setDirection(dx, dy) {
    if (!running || paused) return;
    if (dx === -direction.x && dy === -direction.y) return;
    nextDirection = { x: dx, y: dy };
  }

  document.getElementById('snake-start')?.addEventListener('click', () => {
    stop();
    init();
    start();
  });

  document.getElementById('snake-pause')?.addEventListener('click', pause);

  document.addEventListener('keydown', (e) => {
    const view = document.getElementById('snake');
    if (!view?.classList.contains('active')) return;

    const key = e.key.toLowerCase();
    if (key === ' ' || key === 'enter') {
      e.preventDefault();
      if (!running) start();
      else pause();
      return;
    }

    const map = {
      arrowup: [0, -1], w: [0, -1],
      arrowdown: [0, 1], s: [0, 1],
      arrowleft: [-1, 0], a: [-1, 0],
      arrowright: [1, 0], d: [1, 0],
    };

    if (map[key]) {
      e.preventDefault();
      setDirection(...map[key]);
    }
  });

  let previewLoop;
  let previewTick = 0;

  function attractPreview() {
    if (running || !pCtx) return;
    previewTick++;
    const g = 8;
    pCtx.fillStyle = '#0a0a0a';
    pCtx.fillRect(0, 0, preview.width, preview.height);

    const t = previewTick * 0.1;
    const fx = 8 + Math.sin(t) * 2;
    const fy = 6 + Math.cos(t * 0.7) * 2;

    // Mini snake
    const segs = [
      { x: 10, y: 8 }, { x: 9, y: 8 }, { x: 8, y: 8 }, { x: 8, y: 9 }, { x: 8, y: 10 },
    ];
    segs.forEach((s, i) => {
      pCtx.fillStyle = i === 0 ? '#39ff14' : '#2acc10';
      pCtx.fillRect(s.x * g + 1, s.y * g + 1, g - 2, g - 2);
    });

    // Pulsing food
    const pulse = Math.sin(t * 3) * 0.5 + 0.5;
    pCtx.fillStyle = `rgba(255, 45, 149, ${0.5 + pulse * 0.5})`;
    pCtx.fillRect(fx * g + 2, fy * g + 2, g - 4, g - 4);
  }

  function startPreview() {
    stopPreview();
    previewLoop = setInterval(attractPreview, 120);
  }

  function stopPreview() {
    clearInterval(previewLoop);
  }

  init();
  startPreview();

  window.SnakeGame = { start, pause, stop, init, startPreview, stopPreview };
})();
