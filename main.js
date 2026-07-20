(function () {
  const views = document.querySelectorAll('.view');
  const navBtns = document.querySelectorAll('.nav-btn');
  let muted = false;
  let audioCtx = null;

  const SCORE_KEY = 'pixel-arcade-scores';
  const PLAYERS = ['ACE', 'PRO', 'NEO', 'ZAP', 'PIX', 'RETRO', '8BIT', 'STAR'];

  const PARTICLE_COLORS = ['#ff2d95', '#00f0ff', '#ffe600', '#39ff14', '#b026ff'];

  function getAudio() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    return audioCtx;
  }

  function beep(freq, duration, type = 'square', vol = 0.08) {
    if (muted) return;
    try {
      const ctx = getAudio();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.value = vol;
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (_) {}
  }

  const sounds = {
    start: () => { beep(440, 0.1); setTimeout(() => beep(660, 0.15), 100); },
    eat: () => beep(880, 0.08, 'square', 0.06),
    bounce: () => beep(220, 0.05, 'triangle', 0.05),
    die: () => { beep(200, 0.2); setTimeout(() => beep(100, 0.3), 150); },
    win: () => {
      [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => beep(f, 0.12), i * 100));
    },
    coin: () => beep(987, 0.06),
    nav: () => beep(330, 0.05, 'triangle', 0.04),
    select: () => { beep(523, 0.08); setTimeout(() => beep(784, 0.12), 80); },
  };

  function playSound(name) {
    sounds[name]?.();
  }

  function spawnParticles() {
    const container = document.getElementById('particles');
    if (!container) return;

    for (let i = 0; i < 30; i++) {
      const p = document.createElement('div');
      p.className = 'particle';
      p.style.left = Math.random() * 100 + '%';
      p.style.background = PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)];
      p.style.boxShadow = `0 0 6px ${p.style.background}`;
      p.style.animationDuration = (8 + Math.random() * 12) + 's';
      p.style.animationDelay = Math.random() * 10 + 's';
      container.appendChild(p);
    }
  }

  function drawGamePortraits() {
    const snakePortrait = document.getElementById('game-portrait-snake');
    const breakoutPortrait = document.getElementById('game-portrait-breakout');
    if (snakePortrait && window.Portraits) {
      window.Portraits.drawSnakePortrait(snakePortrait);
    }
    if (breakoutPortrait && window.Portraits) {
      window.Portraits.drawBreakoutPortrait(breakoutPortrait);
    }
  }

  function launchGame(name) {
    if (name === 'snake') {
      window.SnakeGame?.stop();
      window.SnakeGame?.init();
      setTimeout(() => window.SnakeGame?.start(), 100);
    } else if (name === 'breakout') {
      window.BreakoutGame?.stop();
      window.BreakoutGame?.init();
      setTimeout(() => window.BreakoutGame?.start(), 100);
    }
  }

  function showView(name, autoStart = false) {
    views.forEach(v => v.classList.toggle('active', v.id === name));
    navBtns.forEach(b => b.classList.toggle('active', b.dataset.view === name));

    if (name === 'scores') renderScores();

    if (name === 'lobby') {
      window.SnakeGame?.stop();
      window.BreakoutGame?.stop();
      window.SnakeGame?.startPreview?.();
      window.BreakoutGame?.startPreview?.();
      playSound('nav');
    } else {
      window.SnakeGame?.stopPreview?.();
      window.BreakoutGame?.stopPreview?.();
      if (name !== 'scores') playSound('select');
      if (name !== 'snake') window.SnakeGame?.stop();
      if (name !== 'breakout') window.BreakoutGame?.stop();
      if (autoStart) launchGame(name);
    }
  }

  function getScores() {
    try {
      return JSON.parse(localStorage.getItem(SCORE_KEY) || '[]');
    } catch {
      return [];
    }
  }

  function saveScore(game, score) {
    if (score <= 0) return;
    const scores = getScores();
    const player = PLAYERS[Math.floor(Math.random() * PLAYERS.length)];
    scores.push({ game, player, score, date: Date.now() });
    scores.sort((a, b) => b.score - a.score);
    localStorage.setItem(SCORE_KEY, JSON.stringify(scores.slice(0, 20)));
    renderScores();
  }

  function renderScores() {
    const tbody = document.getElementById('score-table');
    if (!tbody) return;

    const scores = getScores();
    const snakeBest = parseInt(localStorage.getItem('snake-best') || '0', 10);
    const breakoutBest = parseInt(localStorage.getItem('breakout-best') || '0', 10);

    const rows = [...scores];

    if (snakeBest > 0 && !rows.some(s => s.game === 'SNAKE' && s.score === snakeBest)) {
      rows.push({ game: 'SNAKE', player: 'YOU', score: snakeBest });
    }
    if (breakoutBest > 0 && !rows.some(s => s.game === 'BREAKOUT' && s.score === breakoutBest)) {
      rows.push({ game: 'BREAKOUT', player: 'YOU', score: breakoutBest });
    }

    rows.sort((a, b) => b.score - a.score);

    if (rows.length === 0) {
      tbody.innerHTML = '<tr><td colspan="3">NO SCORES YET — PLAY A GAME!</td></tr>';
      return;
    }

    tbody.innerHTML = rows.slice(0, 10).map(s =>
      `<tr><td>${s.game}</td><td>${s.player}</td><td>${s.score}</td></tr>`
    ).join('');
  }

  // Navigation
  navBtns.forEach(btn => {
    btn.addEventListener('click', () => showView(btn.dataset.view));
  });

  document.querySelectorAll('.back-btn').forEach(btn => {
    btn.addEventListener('click', () => showView(btn.dataset.view));
  });

  // Cabinet clicks — auto-start game
  document.querySelectorAll('.cabinet:not(.coming-soon)').forEach(cab => {
    const game = cab.dataset.game;
    cab.addEventListener('click', () => showView(game, true));
    cab.querySelector('.play-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      showView(game, true);
    });
  });

  // Coin counter animation
  const coinsEl = document.getElementById('coins');
  if (coinsEl) {
    setInterval(() => {
      playSound('coin');
      coinsEl.parentElement.style.transform = 'scale(1.05)';
      setTimeout(() => { coinsEl.parentElement.style.transform = ''; }, 200);
    }, 6000);
  }

  // Mute toggle
  const muteBtn = document.getElementById('mute-btn');
  muteBtn?.addEventListener('click', () => {
    muted = !muted;
    muteBtn.textContent = muted ? '🔇' : '🔊';
    muteBtn.classList.toggle('muted', muted);
    if (!muted) playSound('nav');
  });

  // Resume audio context on first interaction
  document.addEventListener('click', () => {
    if (audioCtx?.state === 'suspended') audioCtx.resume();
  }, { once: true });

  window.PixelArcade = { playSound, saveScore, showView, launchGame };

  spawnParticles();
  drawGamePortraits();
  renderScores();
})();
