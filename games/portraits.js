(function () {
  function px(ctx, x, y, c, s = 1) {
    ctx.fillStyle = c;
    ctx.fillRect(x * s, y * s, s, s);
  }

  function drawSnakePortrait(canvas) {
    const ctx = canvas.getContext('2d');
    const s = canvas.width / 16;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const G = '#39ff14', D = '#1a8010', E = '#fff', P = '#ff2d95', Y = '#ffe600';
    // Snake head
    for (let x = 4; x <= 11; x++) px(ctx, x, 3, G, s);
    for (let x = 3; x <= 12; x++) { px(ctx, x, 4, G, s); px(ctx, x, 5, G, s); }
    for (let x = 4; x <= 11; x++) px(ctx, x, 6, G, s);
    px(ctx, 5, 4, E, s); px(ctx, 10, 4, E, s);
    px(ctx, 5, 5, '#000', s); px(ctx, 10, 5, '#000', s);
    px(ctx, 6, 5, E, s); px(ctx, 11, 5, E, s);
    px(ctx, 7, 6, P, s);
    // Body coil
    for (let x = 2; x <= 6; x++) px(ctx, x, 7, D, s);
    for (let x = 2; x <= 3; x++) px(ctx, x, 8, D, s);
    for (let x = 3; x <= 8; x++) px(ctx, x, 9, D, s);
    for (let x = 8; x <= 13; x++) px(ctx, x, 10, D, s);
    // Apple
    px(ctx, 12, 7, P, s); px(ctx, 13, 7, P, s);
    px(ctx, 12, 8, '#c4006a', s); px(ctx, 13, 8, P, s);
    px(ctx, 13, 6, Y, s);
  }

  function drawBreakoutPortrait(canvas) {
    const ctx = canvas.getContext('2d');
    const s = canvas.width / 16;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const C = '#00f0ff', Y = '#ffe600', P = '#ff2d95', U = '#b026ff', G = '#39ff14';
    // Bricks row
    const colors = [P, C, Y, U, G];
    for (let i = 0; i < 5; i++) {
      for (let x = 2 + i * 0; x < 14; x++) {
        if (x >= 2 + (i % 3) && x < 6 + (i % 3)) px(ctx, x, 2 + i, colors[i], s);
      }
    }
    for (let x = 2; x < 6; x++) px(ctx, x, 2, P, s);
    for (let x = 6; x < 10; x++) px(ctx, x, 2, C, s);
    for (let x = 10; x < 14; x++) px(ctx, x, 2, Y, s);
    for (let x = 3; x < 7; x++) px(ctx, x, 3, U, s);
    for (let x = 7; x < 11; x++) px(ctx, x, 3, G, s);
    for (let x = 4; x < 12; x++) px(ctx, x, 4, P, s);
    // Ball
    px(ctx, 8, 8, Y, s); px(ctx, 7, 9, Y, s); px(ctx, 8, 9, Y, s); px(ctx, 9, 9, Y, s);
    px(ctx, 8, 10, '#cc9900', s);
    // Paddle
    for (let x = 5; x <= 10; x++) px(ctx, x, 13, C, s);
    px(ctx, 4, 13, '#0088aa', s); px(ctx, 11, 13, '#0088aa', s);
    px(ctx, 7, 14, C, s); px(ctx, 8, 14, C, s);
  }

  function drawInvadersPortrait(canvas) {
    const ctx = canvas.getContext('2d');
    const s = canvas.width / 16;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const G = '#39ff14', D = '#1a8010';
    // Classic alien shape
    const alien = [
      '....GGGG....',
      '...GGGGGG...',
      '..GGGGGGGG..',
      '.GGGGGGGGGG.',
      'GGGGGGGGGGGG',
      'G.GGGGGGGG.G',
      'G.GGGGGGGG.G',
      '..G..GG..G..',
      '...G....G...',
    ];
    alien.forEach((row, y) => {
      [...row].forEach((ch, x) => {
        if (ch === 'G') px(ctx, x + 2, y + 2, G, s);
        if (ch === '.') {}
      });
    });
    // Eyes
    px(ctx, 5, 6, '#000', s); px(ctx, 10, 6, '#000', s);
    // Glow
    px(ctx, 7, 12, D, s); px(ctx, 8, 12, D, s);
  }

  const portraits = {
    'portrait-snake': drawSnakePortrait,
    'portrait-breakout': drawBreakoutPortrait,
    'portrait-invaders': drawInvadersPortrait,
  };

  Object.entries(portraits).forEach(([id, draw]) => {
    const el = document.getElementById(id);
    if (el) draw(el);
  });

  window.Portraits = { drawSnakePortrait, drawBreakoutPortrait, drawInvadersPortrait };
})();
