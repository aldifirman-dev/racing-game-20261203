import { HEIGHT, LAPS_TO_WIN, TAU, TRACK, WIDTH } from './config.js';
import { pointAt, positionAt, tangentAt } from './track.js';

const roundedRect = (ctx, x, y, width, height, radius) => {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
};

function text(ctx, value, x, y, size, color, weight = 700, align = 'left', family = 'Arial, sans-serif') {
  ctx.font = `${weight} ${size}px ${family}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(value, x, y);
}

function drawBackground(ctx) {
  const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, '#f59856');
  sky.addColorStop(0.25, '#b95f60');
  sky.addColorStop(0.58, '#593955');
  sky.addColorStop(1, '#251c35');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  const glow = ctx.createRadialGradient(690, 270, 24, 690, 270, 520);
  glow.addColorStop(0, 'rgba(255,185,104,.30)');
  glow.addColorStop(1, 'rgba(255,185,104,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(100, 30, 1080, 650);

  ctx.save();
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = '#f5bc83';
  for (let i = 0; i < 10; i += 1) {
    const y = 52 + i * 18;
    ctx.fillRect(70, y, 250 + (i % 3) * 35, 2);
    ctx.fillRect(975, y + 320, 220 - (i % 3) * 25, 2);
  }
  ctx.restore();

  ctx.save();
  ctx.fillStyle = '#302033';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 117);
  ctx.lineTo(72, 81);
  ctx.lineTo(150, 121);
  ctx.lineTo(237, 58);
  ctx.lineTo(319, 112);
  ctx.lineTo(411, 60);
  ctx.lineTo(500, 106);
  ctx.lineTo(588, 77);
  ctx.lineTo(690, 124);
  ctx.lineTo(781, 63);
  ctx.lineTo(882, 110);
  ctx.lineTo(977, 50);
  ctx.lineTo(1075, 116);
  ctx.lineTo(1170, 75);
  ctx.lineTo(1280, 122);
  ctx.lineTo(1280, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCactus(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(20,25,29,.26)';
  ctx.beginPath();
  ctx.ellipse(5, 3, 17, 5, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#305146';
  roundedRect(ctx, -5, -31, 10, 34, 4);
  ctx.fill();
  roundedRect(ctx, -15, -25, 7, 17, 3);
  ctx.fill();
  roundedRect(ctx, -15, -25, 11, 6, 3);
  ctx.fill();
  roundedRect(ctx, 8, -20, 7, 15, 3);
  ctx.fill();
  roundedRect(ctx, 4, -20, 11, 6, 3);
  ctx.fill();
  ctx.restore();
}

function drawRock(ctx, x, y, size) {
  ctx.fillStyle = '#75645d';
  ctx.beginPath();
  ctx.moveTo(x - size, y + size * 0.2);
  ctx.lineTo(x - size * 0.55, y - size * 0.58);
  ctx.lineTo(x + size * 0.2, y - size * 0.75);
  ctx.lineTo(x + size, y - size * 0.12);
  ctx.lineTo(x + size * 0.56, y + size * 0.52);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,222,184,.22)';
  ctx.beginPath();
  ctx.moveTo(x - size * 0.3, y - size * 0.35);
  ctx.lineTo(x + size * 0.2, y - size * 0.62);
  ctx.lineTo(x + size * 0.53, y - size * 0.08);
  ctx.closePath();
  ctx.fill();
}

function drawGrandstands(ctx) {
  ctx.fillStyle = '#211b2b';
  ctx.beginPath();
  ctx.moveTo(281, 103);
  ctx.lineTo(520, 103);
  ctx.lineTo(500, 118);
  ctx.lineTo(300, 118);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 21; i += 1) {
    ctx.fillRect(297 + i * 9, 91 - (i % 4) * 2, 4, 15 + (i % 3) * 2);
  }
  ctx.fillStyle = 'rgba(255,191,126,.36)';
  ctx.fillRect(295, 119, 213, 2);
}

function drawKerbs(ctx, progress, color, width, dash, offset = 0) {
  ctx.save();
  ctx.lineCap = 'butt';
  ctx.lineWidth = width;
  ctx.setLineDash(dash);
  ctx.lineDashOffset = offset;
  ctx.strokeStyle = color;
  ctx.beginPath();
  for (let i = 0; i <= 420; i += 1) {
    const p = i / 420;
    const point = positionAt(p, progress);
    if (i === 0) ctx.moveTo(point.x, point.y);
    else ctx.lineTo(point.x, point.y);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

function drawFinishLine(ctx) {
  const center = pointAt(0);
  const tangent = tangentAt(0);
  const angle = Math.atan2(tangent.y, tangent.x);
  ctx.save();
  ctx.translate(center.x, center.y);
  ctx.rotate(angle);
  const cols = 8;
  const cellW = 11;
  const cellH = TRACK.roadWidth / cols;
  for (let row = 0; row < cols; row += 1) {
    for (let col = 0; col < 2; col += 1) {
      ctx.fillStyle = (row + col) % 2 ? '#f5eee4' : '#1c1c24';
      ctx.fillRect(-cellW + col * cellW, -TRACK.roadWidth / 2 + row * cellH, cellW, cellH);
    }
  }
  ctx.restore();
  ctx.save();
  ctx.translate(center.x, center.y);
  ctx.rotate(angle);
  ctx.fillStyle = '#fff2db';
  ctx.font = '800 10px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('CINDER LOOP  •  START / FINISH', 83, -TRACK.roadWidth / 2 - 12);
  ctx.restore();
}

function drawTrack(ctx, time) {
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.shadowColor = 'rgba(25,15,34,.5)';
  ctx.shadowBlur = 20;
  ctx.lineWidth = TRACK.roadWidth + TRACK.shoulderWidth * 2;
  ctx.strokeStyle = '#705348';
  ctx.beginPath();
  for (let i = 0; i <= 420; i += 1) {
    const p = i / 420;
    const point = pointAt(p);
    if (i === 0) ctx.moveTo(point.x, point.y);
    else ctx.lineTo(point.x, point.y);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.lineWidth = TRACK.roadWidth;
  const asphalt = ctx.createLinearGradient(0, 115, 0, 610);
  asphalt.addColorStop(0, '#424049');
  asphalt.addColorStop(0.5, '#303039');
  asphalt.addColorStop(1, '#292a34');
  ctx.strokeStyle = asphalt;
  ctx.stroke();

  ctx.save();
  ctx.globalAlpha = 0.18;
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#b7a09a';
  ctx.setLineDash([2, 19]);
  ctx.lineDashOffset = -time * 10;
  ctx.beginPath();
  for (let i = 0; i <= 420; i += 1) {
    const point = pointAt(i / 420);
    if (i === 0) ctx.moveTo(point.x, point.y);
    else ctx.lineTo(point.x, point.y);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.restore();

  drawKerbs(ctx, TRACK.roadWidth / 2 - 2, '#f3e7d0', 13, [19, 16], time * -10);
  drawKerbs(ctx, TRACK.roadWidth / 2 - 2, '#d8504a', 13, [9, 26], time * -10);
  drawKerbs(ctx, -TRACK.roadWidth / 2 + 2, '#f3e7d0', 12, [19, 16], time * -10);
  drawKerbs(ctx, -TRACK.roadWidth / 2 + 2, '#d8504a', 12, [9, 26], time * -10);
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = 0.28;
  ctx.strokeStyle = '#16161d';
  ctx.lineWidth = 2;
  ctx.setLineDash([18, 12]);
  ctx.beginPath();
  for (let i = 0; i <= 180; i += 1) {
    const point = positionAt(i / 180, 7);
    if (!i) ctx.moveTo(point.x, point.y);
    else ctx.lineTo(point.x, point.y);
  }
  ctx.stroke();
  ctx.restore();
  drawFinishLine(ctx);
}

function drawCourseDetails(ctx) {
  drawGrandstands(ctx);
  const cacti = [
    [109, 238, 1.12], [1149, 244, 1], [1160, 524, 0.9], [111, 517, 1.05],
    [243, 635, 0.72], [1000, 650, 0.75], [853, 92, 0.68], [59, 395, 0.7],
  ];
  for (const [x, y, s] of cacti) drawCactus(ctx, x, y, s);
  drawRock(ctx, 185, 157, 15);
  drawRock(ctx, 1052, 612, 17);
  drawRock(ctx, 1090, 140, 11);
  ctx.save();
  ctx.globalAlpha = 0.68;
  for (let i = 0; i < 8; i += 1) {
    const x = 340 + i * 34;
    const y = 608 + (i % 2) * 7;
    ctx.fillStyle = '#272331';
    ctx.fillRect(x, y, 4, 31);
    ctx.beginPath();
    ctx.arc(x + 2, y - 2, 7, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawTyreMarks(ctx, marks) {
  for (const mark of marks) {
    ctx.save();
    ctx.translate(mark.x, mark.y);
    ctx.rotate(mark.angle);
    ctx.globalAlpha = mark.alpha * Math.min(1, mark.life);
    ctx.fillStyle = '#11131a';
    ctx.fillRect(-14, -4, 20, 2);
    ctx.fillRect(-14, 3, 20, 2);
    ctx.restore();
  }
}

export function drawCar(ctx, car, time, highlighted = false) {
  ctx.save();
  ctx.translate(car.x, car.y);
  ctx.rotate(car.angle);
  ctx.scale(car.isPlayer ? 1.05 : 1, car.isPlayer ? 1.05 : 1);
  if (car.skid > 0.15) {
    ctx.fillStyle = `rgba(235,211,198,${0.13 + car.skid * 0.12})`;
    ctx.beginPath();
    ctx.ellipse(-22, 0, 20 + car.skid * 13, 12 + car.skid * 4, 0, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(0,0,0,.42)';
  roundedRect(ctx, -17, -8, 39, 19, 7);
  ctx.fill();
  ctx.fillStyle = '#15141c';
  roundedRect(ctx, -11, -12, 9, 5, 2);
  ctx.fill();
  roundedRect(ctx, 7, -12, 9, 5, 2);
  ctx.fill();
  roundedRect(ctx, -11, 8, 9, 5, 2);
  ctx.fill();
  roundedRect(ctx, 7, 8, 9, 5, 2);
  ctx.fill();
  ctx.fillStyle = car.color;
  ctx.beginPath();
  ctx.moveTo(22, 0);
  ctx.lineTo(13, -8);
  ctx.lineTo(-10, -8);
  ctx.lineTo(-16, -5);
  ctx.lineTo(-18, 0);
  ctx.lineTo(-16, 5);
  ctx.lineTo(-10, 8);
  ctx.lineTo(13, 8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = highlighted ? '#fff5db' : 'rgba(255,255,255,.55)';
  ctx.lineWidth = highlighted ? 1.6 : 0.8;
  ctx.stroke();
  ctx.fillStyle = car.accent;
  ctx.beginPath();
  ctx.moveTo(13, -5);
  ctx.lineTo(18, 0);
  ctx.lineTo(13, 5);
  ctx.lineTo(9, 4);
  ctx.lineTo(9, -4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#17232c';
  ctx.beginPath();
  ctx.moveTo(5, -5);
  ctx.lineTo(-4, -5);
  ctx.lineTo(-8, -3);
  ctx.lineTo(-8, 3);
  ctx.lineTo(-4, 5);
  ctx.lineTo(5, 5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.55)';
  ctx.fillRect(-13, -1, 5, 2);
  if (car.isPlayer && car.throttle && car.speed > 5) {
    ctx.fillStyle = `rgba(255,${Math.floor(116 + Math.sin(time * 20) * 40)},53,.85)`;
    ctx.beginPath();
    ctx.moveTo(-17, -3);
    ctx.lineTo(-25 - Math.sin(time * 28) * 4, 0);
    ctx.lineTo(-17, 3);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  if (car.isPlayer || highlighted) {
    ctx.save();
    ctx.fillStyle = 'rgba(20,17,26,.76)';
    roundedRect(ctx, car.x - 24, car.y - 27, 48, 15, 5);
    ctx.fill();
    text(ctx, `#${car.number} ${car.name}`, car.x, car.y - 19, 9, '#fff1d9', 700, 'center');
    ctx.restore();
  }
}

function drawPanel(ctx, x, y, w, h, opacity = 0.78) {
  ctx.fillStyle = `rgba(24,22,34,${opacity})`;
  roundedRect(ctx, x, y, w, h, 11);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,234,203,.13)';
  ctx.lineWidth = 1;
  ctx.stroke();
}

function ordinal(number) {
  return number === 1 ? '1st' : number === 2 ? '2nd' : number === 3 ? '3rd' : '4th';
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return '--:--.---';
  const mins = Math.floor(seconds / 60);
  const secs = (seconds % 60).toFixed(3).padStart(6, '0');
  return `${String(mins).padStart(2, '0')}:${secs}`;
}

function drawMinimap(ctx, state) {
  drawPanel(ctx, 27, 566, 208, 125, 0.82);
  text(ctx, 'CINDER LOOP', 43, 584, 10, '#d4c2b8', 800);
  ctx.save();
  ctx.translate(130, 634);
  ctx.scale(0.19, 0.19);
  ctx.strokeStyle = '#d7c8b7';
  ctx.lineWidth = 56;
  ctx.beginPath();
  ctx.ellipse(0, 0, TRACK.rx, TRACK.ry, 0, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = '#393842';
  ctx.lineWidth = 42;
  ctx.stroke();
  ctx.restore();
  for (const car of state.cars) {
    const point = positionAt(car.progress, 0);
    const x = 130 + (point.x - TRACK.cx) * 0.19;
    const y = 634 + (point.y - TRACK.cy) * 0.19;
    ctx.fillStyle = car.color;
    ctx.beginPath();
    ctx.arc(x, y, car.isPlayer ? 5 : 3.6, 0, TAU);
    ctx.fill();
    if (car.isPlayer) {
      ctx.strokeStyle = '#fff2d6';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
}

function drawHud(ctx, state) {
  const player = state.player;
  drawPanel(ctx, 24, 18, 198, 83);
  text(ctx, 'RACE TIME', 42, 38, 10, '#d8c6ba', 800);
  text(ctx, formatTime(state.elapsed), 41, 66, 23, '#fff1d8', 800, 'left', 'Arial, sans-serif');
  text(ctx, `BEST ${formatTime(player.bestLap)}`, 42, 88, 10, '#efac77', 700);

  drawPanel(ctx, 512, 16, 256, 60, 0.74);
  text(ctx, `LAP ${Math.min(player.lap + 1, LAPS_TO_WIN)}/${LAPS_TO_WIN}`, 640, 45, 28, '#fff2d9', 900, 'center');
  const lapProgress = Math.max(0, Math.min(1, player.progress));
  ctx.fillStyle = 'rgba(255,238,211,.13)';
  roundedRect(ctx, 547, 64, 186, 3, 2);
  ctx.fill();
  ctx.fillStyle = '#ff884d';
  roundedRect(ctx, 547, 64, 186 * lapProgress, 3, 2);
  ctx.fill();

  drawPanel(ctx, 1040, 18, 216, 76);
  text(ctx, 'POSITION', 1060, 38, 10, '#d8c6ba', 800);
  text(ctx, ordinal(state.position), 1060, 68, 27, '#fff1d8', 900);
  text(ctx, 'OF 4', 1130, 69, 10, '#cdb9aa', 700);

  drawPanel(ctx, 1026, 575, 230, 116);
  text(ctx, 'SPEED', 1048, 599, 10, '#d8c6ba', 800);
  text(ctx, String(Math.round(player.speed * 3.6)).padStart(3, '0'), 1046, 642, 40, '#fff1d8', 900);
  text(ctx, 'KM/H', 1123, 653, 11, '#d8c6ba', 800);
  ctx.fillStyle = 'rgba(255,239,214,.14)';
  roundedRect(ctx, 1048, 672, 184, 7, 4);
  ctx.fill();
  const speedRatio = Math.min(1, player.speed / player.maxSpeed);
  const speedGradient = ctx.createLinearGradient(1048, 0, 1232, 0);
  speedGradient.addColorStop(0, '#ffb058');
  speedGradient.addColorStop(1, '#ff5b47');
  ctx.fillStyle = speedGradient;
  roundedRect(ctx, 1048, 672, 184 * speedRatio, 7, 4);
  ctx.fill();
  drawMinimap(ctx, state);

  if (state.checkpointFlash > 0) {
    ctx.globalAlpha = Math.min(1, state.checkpointFlash * 1.6);
    drawPanel(ctx, 493, 91, 294, 40, 0.86);
    text(ctx, state.checkpointText, 640, 111, 15, '#ffe0a2', 900, 'center');
    ctx.globalAlpha = 1;
  }
  if (state.bannerTimer > 0) {
    const alpha = Math.min(1, state.bannerTimer * 2);
    ctx.globalAlpha = alpha;
    drawPanel(ctx, 462, 145, 356, 59, 0.84);
    text(ctx, state.banner, 640, 175, 26, state.banner === 'FINAL LAP' ? '#ffd17e' : '#fff1d8', 900, 'center');
    ctx.globalAlpha = 1;
  }
  if (state.wrongWay > 0.2) {
    text(ctx, 'WRONG WAY', 640, 233, 22, '#ff796a', 900, 'center');
  }
  if (state.player.lap === 2 && state.lapFlash > 0) {
    ctx.globalAlpha = Math.min(1, state.lapFlash);
    text(ctx, 'FINAL LAP', 640, 154, 28, '#ffd17e', 900, 'center');
    ctx.globalAlpha = 1;
  }
  drawPanel(ctx, 432, 680, 416, 25, 0.62);
  text(ctx, 'W / ↑ ACCEL   S / ↓ BRAKE   A D / ← → STEER   SPACE DRIFT   P PAUSE   M SOUND', 640, 692, 9, '#d7c8bb', 700, 'center');
  if (state.paused) {
    ctx.fillStyle = 'rgba(15,13,22,.58)';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    text(ctx, 'PAUSED', 640, 330, 45, '#fff0d6', 900, 'center');
    text(ctx, 'Press P to return to the race', 640, 377, 16, '#d9c7bc', 600, 'center');
  }
}

function drawTitle(ctx, state, time) {
  ctx.fillStyle = 'rgba(18,16,27,.56)';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  const panel = ctx.createLinearGradient(330, 105, 955, 608);
  panel.addColorStop(0, 'rgba(35,28,42,.96)');
  panel.addColorStop(1, 'rgba(24,22,37,.96)');
  ctx.fillStyle = panel;
  roundedRect(ctx, 347, 99, 586, 523, 24);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,228,190,.22)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = '#fb8851';
  roundedRect(ctx, 389, 139, 5, 34, 2);
  ctx.fill();
  text(ctx, 'DUSKLINE GP', 414, 153, 43, '#fff0d6', 900);
  text(ctx, 'CINDER LOOP  /  3 LAPS AT DUSK', 390, 197, 15, '#f4a66f', 800);
  ctx.fillStyle = 'rgba(255,255,255,.07)';
  roundedRect(ctx, 389, 226, 502, 1, 1);
  ctx.fill();
  text(ctx, 'Four drivers. One ribbon of asphalt.', 390, 256, 17, '#e8d8ca', 600);
  text(ctx, 'Hold your line. Nail the checkpoints. Bring it home.', 390, 281, 13, '#beafa9', 500);
  const carRows = [
    ['#7', 'KESTREL', '#ff7138'],
    ['#3', 'COMET', '#45d3c3'],
    ['#9', 'VESPER', '#a28cff'],
    ['#5', 'JUNIPER', '#9ad36a'],
  ];
  for (let i = 0; i < carRows.length; i += 1) {
    const y = 325 + i * 29;
    ctx.fillStyle = carRows[i][2];
    roundedRect(ctx, 392, y - 8, 28, 16, 5);
    ctx.fill();
    text(ctx, carRows[i][0], 406, y, 9, '#1b1922', 900, 'center');
    text(ctx, carRows[i][1], 437, y, 12, '#f2e4d8', 800);
  }
  text(ctx, 'DRIVE', 635, 324, 10, '#efac77', 800);
  text(ctx, 'W / ↑  accelerate', 635, 348, 12, '#d4c4bb', 600);
  text(ctx, 'S / ↓  brake + reverse', 635, 370, 12, '#d4c4bb', 600);
  text(ctx, 'A D / ← →  steer', 635, 392, 12, '#d4c4bb', 600);
  text(ctx, 'SPACE  handbrake drift', 635, 414, 12, '#d4c4bb', 600);
  text(ctx, 'P pause    M mute    R restart', 635, 436, 11, '#a99b9a', 600);
  const prompt = Math.sin(time * 4) > -0.15 ? '#ffe4bd' : '#efa26c';
  ctx.fillStyle = '#f16d42';
  roundedRect(ctx, 390, 475, 500, 57, 12);
  ctx.fill();
  text(ctx, 'PRESS SPACE OR CLICK TO START', 640, 504, 17, prompt, 900, 'center');
  text(ctx, state.bestTime ? `PERSONAL BEST  ${formatTime(state.bestTime)}` : 'SUNSET QUALIFYING  •  RACE THE CINDER LOOP', 640, 560, 11, '#c6b2a7', 700, 'center');
  text(ctx, 'THREE CHECKPOINTS PER LAP  /  MISSED ONE? YOUR LAP WILL NOT COUNT.', 640, 590, 9, '#918387', 700, 'center');
}

function drawResults(ctx, state) {
  ctx.fillStyle = 'rgba(17,15,25,.75)';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  drawPanel(ctx, 365, 72, 550, 574, 0.97);
  ctx.fillStyle = '#fc7547';
  roundedRect(ctx, 409, 109, 5, 31, 2);
  ctx.fill();
  text(ctx, 'RACE COMPLETE', 434, 125, 31, '#fff0d8', 900);
  text(ctx, `${ordinal(state.position)} PLACE`, 640, 206, 47, '#ffc078', 900, 'center');
  text(ctx, 'TOTAL TIME', 640, 260, 10, '#c9b8ad', 800, 'center');
  text(ctx, formatTime(state.totalTime), 640, 294, 29, '#fff2dc', 900, 'center');
  text(ctx, `BEST LAP   ${formatTime(state.player.bestLap)}`, 640, 330, 14, '#f0a878', 800, 'center');
  ctx.fillStyle = 'rgba(255,255,255,.08)';
  roundedRect(ctx, 418, 361, 444, 1, 1);
  ctx.fill();
  text(ctx, 'LAP TIMES', 430, 386, 11, '#d2bfb2', 800);
  for (let i = 0; i < LAPS_TO_WIN; i += 1) {
    const lap = state.player.lapTimes[i];
    text(ctx, `LAP ${i + 1}`, 430, 418 + i * 29, 12, '#d2bfb2', 700);
    text(ctx, formatTime(lap), 830, 418 + i * 29, 13, '#fff0d8', 800, 'right');
  }
  ctx.fillStyle = '#f16d42';
  roundedRect(ctx, 420, 523, 440, 57, 12);
  ctx.fill();
  text(ctx, 'RACE AGAIN', 640, 552, 16, '#fff1dc', 900, 'center');
  text(ctx, 'CLICK TO RESTART   •   PRESS R', 640, 606, 10, '#aa9a96', 700, 'center');
}

function drawCountdown(ctx, state) {
  if (!state.countdownLabel) return;
  const alpha = Math.min(1, 0.5 + Math.sin(state.countdownElapsed * 13) * 0.18);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(25,20,30,.73)';
  roundedRect(ctx, 552, 268, 176, 176, 25);
  ctx.fill();
  text(ctx, state.countdownLabel, 640, 354, state.countdownLabel === 'GO' ? 63 : 76, '#fff0d5', 900, 'center');
  text(ctx, 'LIGHTS OUT', 640, 405, 11, '#efad77', 800, 'center');
  ctx.restore();
}

export function render(ctx, state, time) {
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  drawBackground(ctx);
  drawCourseDetails(ctx);
  drawTrack(ctx, time);
  drawTyreMarks(ctx, state.tyreMarks);
  for (const car of state.cars) drawCar(ctx, car, time, car.isPlayer);
  if (state.screen === 'title') {
    drawTitle(ctx, state, time);
    return;
  }
  if (state.screen === 'results') {
    drawResults(ctx, state);
    return;
  }
  drawHud(ctx, state);
  drawCountdown(ctx, state);
}

export { formatTime, ordinal };
