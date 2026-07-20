(function () {
  const canvas = document.getElementById('breakout-canvas');
  const preview = document.getElementById('preview-breakout');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const pCtx = preview ? preview.getContext('2d') : null;

  const W = canvas.width;
  const H = canvas.height;

  const PADDLE_W = 80;
  const PADDLE_H = 12;
  const BALL_R = 6;
  const BRICK_ROWS = 5;
  const BRICK_COLS = 8;
  const BRICK_PAD = 4;
  const BRICK_W = (W - BRICK_PAD * (BRICK_COLS + 1)) / BRICK_COLS;
  const BRICK_H = 18;

  const COLORS = ['#ff2d95', '#00f0ff', '#ffe600', '#39ff14', '#b026ff'];

  let paddle, ball, bricks, score, lives, best, running, paused, loopId;
  let keys = { left: false, right: false };

  function init() {
    paddle = { x: W / 2 - PADDLE_W / 2, y: H - 30, w: PADDLE_W, h: PADDLE_H };
    ball = { x: W / 2, y: H - 50, dx: 3, dy: -3, r: BALL_R };
    score = 0;
    lives = 3;
    best = parseInt(localStorage.getItem('breakout-best') || '0', 10);
    buildBricks();
    updateUI();
    draw();
    drawPreview();
  }

  function buildBricks() {
    bricks = [];
    for (let r = 0; r < BRICK_ROWS; r++) {
      for (let c = 0; c < BRICK_COLS; c++) {
        bricks.push({
          x: BRICK_PAD + c * (BRICK_W + BRICK_PAD),
          y: 40 + r * (BRICK_H + BRICK_PAD),
          w: BRICK_W,
          h: BRICK_H,
          alive: true,
          color: COLORS[r],
        });
      }
    }
  }

  function updateUI() {
    document.getElementById('breakout-score').textContent = score;
    document.getElementById('breakout-lives').textContent = lives;
    document.getElementById('breakout-best').textContent = best;
  }

  function setStatus(msg) {
    const el = document.getElementById('breakout-status');
    if (el) el.textContent = msg;
  }

  function draw(targetCtx = ctx, tw = W, th = H, scale = 1) {
    const s = scale;
    targetCtx.fillStyle = '#0a0a0a';
    targetCtx.fillRect(0, 0, tw, th);

    bricks.forEach(b => {
      if (!b.alive) return;
      targetCtx.fillStyle = b.color;
      targetCtx.fillRect(b.x * s, b.y * s, b.w * s, b.h * s);
      targetCtx.strokeStyle = '#000';
      targetCtx.lineWidth = 1;
      targetCtx.strokeRect(b.x * s, b.y * s, b.w * s, b.h * s);
    });

    targetCtx.fillStyle = '#00f0ff';
    targetCtx.fillRect(paddle.x * s, paddle.y * s, paddle.w * s, paddle.h * s);

    targetCtx.beginPath();
    targetCtx.arc(ball.x * s, ball.y * s, ball.r * s, 0, Math.PI * 2);
    targetCtx.fillStyle = '#ffe600';
    targetCtx.fill();
  }

  function drawPreview() {
    if (!pCtx) return;
    const sx = preview.width / W;
    const sy = preview.height / H;
    const s = Math.min(sx, sy);
    draw(pCtx, preview.width, preview.height, s);
  }

  function tick() {
    if (keys.left) paddle.x = Math.max(0, paddle.x - 6);
    if (keys.right) paddle.x = Math.min(W - paddle.w, paddle.x + 6);

    ball.x += ball.dx;
    ball.y += ball.dy;

    if (ball.x - ball.r < 0 || ball.x + ball.r > W) {
      ball.dx *= -1;
      window.PixelArcade?.playSound('bounce');
    }
    if (ball.y - ball.r < 0) {
      ball.dy *= -1;
      window.PixelArcade?.playSound('bounce');
    }

    if (
      ball.y + ball.r >= paddle.y &&
      ball.y - ball.r <= paddle.y + paddle.h &&
      ball.x >= paddle.x &&
      ball.x <= paddle.x + paddle.w &&
      ball.dy > 0
    ) {
      const hit = (ball.x - paddle.x) / paddle.w - 0.5;
      ball.dx = hit * 8;
      ball.dy = -Math.abs(ball.dy);
      window.PixelArcade?.playSound('bounce');
    }

    if (ball.y - ball.r > H) {
      lives--;
      updateUI();
      window.PixelArcade?.playSound('die');
      if (lives <= 0) {
        gameOver();
        return;
      }
      resetBall();
      paused = true;
      setStatus('READY — PRESS START');
      return;
    }

    bricks.forEach(b => {
      if (!b.alive) return;
      if (
        ball.x + ball.r > b.x &&
        ball.x - ball.r < b.x + b.w &&
        ball.y + ball.r > b.y &&
        ball.y - ball.r < b.y + b.h
      ) {
        b.alive = false;
        ball.dy *= -1;
        score += 20;
        if (score > best) {
          best = score;
          localStorage.setItem('breakout-best', best);
        }
        window.PixelArcade?.playSound('eat');
        updateUI();
      }
    });

    if (bricks.every(b => !b.alive)) {
      score += 100;
      if (score > best) {
        best = score;
        localStorage.setItem('breakout-best', best);
      }
      updateUI();
      buildBricks();
      resetBall();
      ball.dx *= 1.1;
      ball.dy *= 1.1;
      window.PixelArcade?.playSound('win');
      setStatus('LEVEL CLEAR!');
    }

    draw();
    drawPreview();
  }

  function resetBall() {
    ball.x = W / 2;
    ball.y = H - 50;
    ball.dx = 3 * (Math.random() > 0.5 ? 1 : -1);
    ball.dy = -3;
  }

  function gameOver() {
    stop();
    setStatus('GAME OVER — PRESS START');
    window.PixelArcade?.playSound('die');
    window.PixelArcade?.saveScore('BREAKOUT', score);
  }

  function start() {
    if (running && paused) {
      paused = false;
      setStatus('');
      loop();
      return;
    }
    if (running) return;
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
    else cancelAnimationFrame(loopId);
  }

  function stop() {
    running = false;
    paused = false;
    cancelAnimationFrame(loopId);
  }

  function loop() {
    if (!running || paused) return;
    loopId = requestAnimationFrame(() => {
      tick();
      loop();
    });
  }

  document.getElementById('breakout-start')?.addEventListener('click', () => {
    if (!running) {
      init();
      start();
    } else if (paused) {
      paused = false;
      setStatus('');
      loop();
    } else {
      stop();
      init();
      start();
    }
  });

  document.getElementById('breakout-pause')?.addEventListener('click', pause);

  document.addEventListener('keydown', (e) => {
    const view = document.getElementById('breakout');
    if (!view?.classList.contains('active')) return;

    const key = e.key.toLowerCase();
    if (key === ' ' || key === 'enter') {
      e.preventDefault();
      if (!running) {
        init();
        start();
      } else {
        pause();
      }
      return;
    }

    if (key === 'arrowleft' || key === 'a') keys.left = true;
    if (key === 'arrowright' || key === 'd') keys.right = true;
  });

  document.addEventListener('keyup', (e) => {
    const key = e.key.toLowerCase();
    if (key === 'arrowleft' || key === 'a') keys.left = false;
    if (key === 'arrowright' || key === 'd') keys.right = false;
  });

  let previewLoop;
  let previewBall = { x: 80, y: 60, dx: 2, dy: 1.5, r: 4 };

  function attractPreview() {
    if (running || !pCtx) return;
    const sx = preview.width / W;
    const sy = preview.height / H;
    const s = Math.min(sx, sy);

    previewBall.x += previewBall.dx;
    previewBall.y += previewBall.dy;
    if (previewBall.x < 10 || previewBall.x > preview.width - 10) previewBall.dx *= -1;
    if (previewBall.y < 10 || previewBall.y > preview.height - 10) previewBall.dy *= -1;

    pCtx.fillStyle = '#0a0a0a';
    pCtx.fillRect(0, 0, preview.width, preview.height);

    COLORS.forEach((c, i) => {
      for (let col = 0; col < 4; col++) {
        pCtx.fillStyle = c;
        pCtx.fillRect((10 + col * 22) * s / 2, (15 + i * 12) * s / 2, 18 * s / 2, 8 * s / 2);
      }
    });

    pCtx.fillStyle = '#00f0ff';
    pCtx.fillRect(50 * s / 2, 95 * s / 2, 40 * s / 2, 6 * s / 2);

    pCtx.beginPath();
    pCtx.arc(previewBall.x, previewBall.y, previewBall.r, 0, Math.PI * 2);
    pCtx.fillStyle = '#ffe600';
    pCtx.fill();
  }

  function startPreview() {
    stopPreview();
    previewLoop = setInterval(attractPreview, 40);
  }

  function stopPreview() {
    clearInterval(previewLoop);
  }

  init();
  startPreview();

  window.BreakoutGame = { start, pause, stop, init, startPreview, stopPreview };
})();
