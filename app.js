/* ============================================
   ENCANTO EM FIO — Jornada do Crochê
   Premium App Experience
   ============================================ */

// ─── CHECKOUT URL ─────────────────────────────────────────────────────────────
const CHECKOUT_URL = 'https://seu-checkout.com'; // ← Altere aqui

// ─── STATE ────────────────────────────────────────────────────────────────────
const state = {
  xp: 0,
  maxXp: 160,
  progress: 0,
  userName: 'Artesã',
  dream: null,
  firstPiece: null,
  reasons: [],
  time: null,
  experience: null,
  giftOpened: false,
  wheelSpun: false,
};

// ─── DOM REFS ─────────────────────────────────────────────────────────────────
const screens = {
  s1:      document.getElementById('screen1'),
  s2:      document.getElementById('screen2'),
  s2b:     document.getElementById('screen2b'),
  s3:      document.getElementById('screen3'),
  s4:      document.getElementById('screen4'),
  s5:      document.getElementById('screen5'),
  loading: document.getElementById('screenLoading'),
  s6:      document.getElementById('screen6'),
  s7:      document.getElementById('screen7'),
};

const xpHeader       = document.getElementById('xpHeader');
const xpBarFill      = document.getElementById('xpBarFill');
const xpValueEl      = document.getElementById('xpValue');
const xpLevelEl      = document.getElementById('xpLevel');
const xpUserNameEl   = document.getElementById('xpUserName');
const progressBarG   = document.getElementById('progressBarGlobal');
const progressFill   = document.getElementById('progressFill');
const xpToast        = document.getElementById('xpToast');
const achievePopup   = document.getElementById('achievementPopup');
const achieveTitleEl = document.getElementById('achievementTitle');
const achieveNameEl  = document.getElementById('achievementName');
const floatingXpEl   = document.getElementById('floatingXp');

// ─── CONFETTI ─────────────────────────────────────────────────────────────────
const canvas = document.getElementById('confettiCanvas');
const ctx    = canvas.getContext('2d');
let confettiParticles = [];
let confettiTimer = null;

function resizeCanvas() {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

function spawnConfetti(n = 60) {
  const colors = ['#F8D9E8','#E991BB','#C9A8E8','#F5EDE6','#A8D8A8','#fff','#FFD700'];
  for (let i = 0; i < n; i++) {
    confettiParticles.push({
      x: Math.random() * canvas.width,
      y: -10 - Math.random() * 60,
      r: 4 + Math.random() * 6,
      d: 2 + Math.random() * 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      angle: Math.random() * 360,
      spin: (Math.random() - 0.5) * 8,
      drift: (Math.random() - 0.5) * 2,
      shape: Math.random() > 0.5 ? 'circle' : 'rect',
    });
  }
  if (!confettiTimer) animateConfetti();
}

function animateConfetti() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  confettiParticles = confettiParticles.filter(p => p.y < canvas.height + 20);
  confettiParticles.forEach(p => {
    p.y += p.d;
    p.x += p.drift;
    p.angle += p.spin;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate((p.angle * Math.PI) / 180);
    ctx.fillStyle = p.color;
    ctx.globalAlpha = 0.85;
    if (p.shape === 'circle') {
      ctx.beginPath();
      ctx.arc(0, 0, p.r, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r);
    }
    ctx.restore();
  });
  if (confettiParticles.length > 0) {
    confettiTimer = requestAnimationFrame(animateConfetti);
  } else {
    confettiTimer = null;
  }
}

// ─── PARTICLES ────────────────────────────────────────────────────────────────
function createParticles(containerId, count, minDelay, maxDelay) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = '';
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = containerId === 'loadingParticles' ? 'loading-particle' : 'final-particle';
    p.style.left = Math.random() * 100 + '%';
    p.style.animationDelay = (Math.random() * (maxDelay - minDelay) + minDelay) + 's';
    p.style.animationDuration = (3 + Math.random() * 3) + 's';
    if (containerId === 'loadingParticles') {
      p.style.width = (2 + Math.random() * 4) + 'px';
      p.style.height = p.style.width;
    }
    container.appendChild(p);
  }
}

// ─── SCREEN TRANSITIONS ───────────────────────────────────────────────────────
let currentScreen = screens.s1;

function goTo(nextScreen, delay = 0) {
  setTimeout(() => {
    currentScreen.classList.add('exit-left');
    currentScreen.classList.remove('active');
    setTimeout(() => {
      currentScreen.classList.remove('exit-left');
      currentScreen = nextScreen;
      nextScreen.classList.add('active');
      nextScreen.scrollTop = 0;
    }, 450);
  }, delay);
}

// ─── XP & PROGRESS ───────────────────────────────────────────────────────────
function showTopBars() {
  xpHeader.classList.add('visible');
  progressBarG.classList.add('visible');
}

function addXP(amount) {
  state.xp = Math.min(state.xp + amount, state.maxXp);
  const pct = (state.xp / state.maxXp) * 100;
  xpBarFill.style.width = pct + '%';
  xpValueEl.textContent = state.xp;
  const level = Math.floor(state.xp / 80) + 1;
  xpLevelEl.textContent = level;
  showXPToast('+' + amount + ' XP');
}

let xpToastTimeout;
function showXPToast(msg) {
  xpToast.textContent = msg;
  xpToast.classList.add('show');
  clearTimeout(xpToastTimeout);
  xpToastTimeout = setTimeout(() => xpToast.classList.remove('show'), 2000);
}

function showFloatingXp(amount, x, y) {
  floatingXpEl.textContent = '+' + amount + ' XP';
  floatingXpEl.style.left = x + 'px';
  floatingXpEl.style.top = y + 'px';
  floatingXpEl.classList.remove('animate');
  void floatingXpEl.offsetWidth;
  floatingXpEl.classList.add('animate');
}

function setProgress(pct) {
  state.progress = pct;
  progressFill.style.width = pct + '%';
}

// ─── ACHIEVEMENT ──────────────────────────────────────────────────────────────
let achieveTimeout;
function showAchievement(name) {
  achieveTitleEl.textContent = 'Conquista Desbloqueada!';
  achieveNameEl.textContent  = name;
  achievePopup.classList.add('show');
  clearTimeout(achieveTimeout);
  achieveTimeout = setTimeout(() => achievePopup.classList.remove('show'), 3000);
}

// ─── AUDIO (subtle generated tone) ────────────────────────────────────────────
function playSoftChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const a = new AudioCtx();
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(523, a.currentTime);
    o.frequency.exponentialRampToValueAtTime(880, a.currentTime + 0.15);
    g.gain.setValueAtTime(0.04, a.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + 0.4);
    o.connect(g); g.connect(a.destination);
    o.start(); o.stop(a.currentTime + 0.45);
  } catch (e) {}
}

// ─── SCREEN 1 — START ─────────────────────────────────────────────────────────
document.getElementById('btnStart').addEventListener('click', () => {
  const nameInput = document.getElementById('visitorName');
  if (nameInput && nameInput.value.trim()) {
    state.userName = nameInput.value.trim();
    xpUserNameEl.textContent = state.userName;
    document.getElementById('profileName').textContent = state.userName;
  }
  showTopBars();
  setProgress(0);
  spawnConfetti(30);
  goTo(screens.s2, 200);
});

// ─── SCREEN 2 — DREAM ─────────────────────────────────────────────────────────
document.querySelectorAll('#dreamCards .choice-card').forEach(card => {
  card.addEventListener('click', () => {
    document.querySelectorAll('#dreamCards .choice-card').forEach(c => c.classList.remove('selected'));
    card.classList.add('selected');
    state.dream = card.dataset.val;

    spawnConfetti(40);
    addXP(20);
    setProgress(20);
    showAchievement('🏅 Primeira Escolha');

    const btn = document.getElementById('btnContinue2');
    btn.classList.remove('hidden');
    btn.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
});

document.getElementById('btnContinue2').addEventListener('click', () => {
  renderPieceOptions();
  goTo(screens.s2b);
});

// ─── SCREEN 3 — REASONS ──────────────────────────────────────────────────────
document.querySelectorAll('#reasonCards .choice-card').forEach(card => {
  card.addEventListener('click', () => {
    card.classList.toggle('selected');
    const val = card.dataset.val;
    if (card.classList.contains('selected')) {
      state.reasons.push(val);
    } else {
      state.reasons = state.reasons.filter(r => r !== val);
    }

    const btn = document.getElementById('btnContinue3');
    if (state.reasons.length > 0) {
      if (btn.classList.contains('hidden')) {
        addXP(20);
        setProgress(50);
        showAchievement('🏅 Objetivo Definido');
      }
      btn.classList.remove('hidden');
    } else {
      btn.classList.add('hidden');
    }
  });
});

document.getElementById('btnContinue3').addEventListener('click', () => {
  goTo(screens.s4);
});

// ─── SCREEN 4 — TIME ─────────────────────────────────────────────────────────
document.querySelectorAll('.time-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.time-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    state.time = btn.dataset.val;

    addXP(20);
    setProgress(65);

    const fb = document.getElementById('feedbackTime');
    fb.classList.remove('hidden');

    const cont = document.getElementById('btnContinue4');
    cont.classList.remove('hidden');
    setTimeout(() => fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 100);
  });
});

document.getElementById('btnContinue4').addEventListener('click', () => {
  goTo(screens.s5);
});

// ─── SCREEN 5 — EXPERIENCE ───────────────────────────────────────────────────
document.querySelectorAll('.exp-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.exp-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    state.experience = btn.dataset.val;

    addXP(20);
    setProgress(80);

    goTo(screens.loading, 400);
    startLoading();
  });
});

// ─── LOADING / REVEAL SCREEN ─────────────────────────────────────────────────
function typeText(element, text, speed = 40) {
  return new Promise(resolve => {
    element.textContent = '';
    let i = 0;
    const t = setInterval(() => {
      element.textContent += text.charAt(i);
      i++;
      if (i >= text.length) { clearInterval(t); resolve(); }
    }, speed);
  });
}

function startLoading() {
  createParticles('loadingParticles', 25, 0, 3);
  playSoftChime();

  const fill = document.getElementById('loadingBarFill');
  const steps = document.querySelectorAll('.loading-step');
  const title = document.getElementById('loadingTitle');
  const tip = document.getElementById('loadingTip');
  const revealBtn = document.getElementById('btnReveal');

  title.innerHTML = 'Montando sua jornada<br/>personalizada...';
  tip.textContent = 'Analisando seu perfil...';
  revealBtn.classList.add('hidden');
  steps.forEach(s => { s.classList.remove('visible', 'done'); s.textContent = ''; });
  fill.style.width = '0%';

  const stepTexts = Array.from(steps).map(s => s.dataset.text);
  let pct = 0;
  let stepIdx = 0;

  const interval = setInterval(() => {
    pct += Math.random() * 12 + 4;
    if (pct > 100) pct = 100;
    fill.style.width = pct + '%';

    if (stepIdx < stepTexts.length && pct >= (stepIdx + 1) * 22) {
      const step = steps[stepIdx];
      step.classList.add('visible');
      typeText(step, stepTexts[stepIdx], 35).then(() => step.classList.add('done'));
      stepIdx++;
      tip.textContent = stepTexts[stepIdx - 1].replace('✓ ', '');
      playSoftChime();
    }

    if (pct >= 100) {
      clearInterval(interval);
      setTimeout(() => {
        tip.textContent = 'Sua jornada está pronta!';
        revealBtn.classList.remove('hidden');
        revealBtn.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        spawnConfetti(50);
      }, 600);
    }
  }, 350);
}

document.getElementById('btnReveal').addEventListener('click', () => {
  spawnConfetti(80);
  buildProfileTags();
  addXP(20);
  setProgress(90);
  showAchievement('🏅 Perfil Descoberto');
  goTo(screens.s6, 300);
  setTimeout(() => {
    animateTimeline();
    animateBigProgress();
  }, 600);
});

// ─── SCREEN 2B — FIRST PIECE CHOICE ───────────────────────────────────────────
const pieceData = {
  bolsas:     { folder: 'bolsas',     prefix: 'bolsa' },
  amigurumis: { folder: 'amiguru',    prefix: 'amiguru' },
  flores:     { folder: 'flores',     prefix: 'flor' },
  decoracao:  { folder: 'decoração',  prefix: 'decoracao' },
  infantil:   { folder: 'infantil',   prefix: 'infantil' },
};

const pieceTitles = {
  bolsas:     'Qual bolsa você quer fazer primeiro?',
  amigurumis: 'Qual amigurumi você quer fazer primeiro?',
  flores:     'Qual flor você quer fazer primeiro?',
  decoracao:  'Qual peça de decoração você quer fazer primeiro?',
  infantil:   'Qual peça infantil você quer fazer primeiro?',
};

function renderPieceOptions() {
  const grid = document.getElementById('pieceGrid');
  const title = document.getElementById('pieceTitle');
  const sub = document.getElementById('pieceSub');
  const data = pieceData[state.dream];

  title.textContent = pieceTitles[state.dream] || 'Qual será sua primeira peça?';
  sub.textContent = 'Escolha o modelo que mais te inspirou';

  grid.innerHTML = '';
  if (!data) return;

  for (let i = 1; i <= 4; i++) {
    const card = document.createElement('div');
    card.className = 'piece-card';
    card.dataset.val = i;
    card.innerHTML = `
      <img class="piece-img" src="imagens/${data.folder}/${data.prefix}${i}.jfif" alt="Modelo ${i}" />
      <div class="piece-label">Modelo ${i}</div>
    `;
    card.addEventListener('click', e => {
      document.querySelectorAll('.piece-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      state.firstPiece = card.dataset.val;

      addXP(10);
      setProgress(35);
      showFloatingXp(10, e.clientX, e.clientY);

      const btn = document.getElementById('btnContinue2b');
      btn.classList.remove('hidden');
      btn.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    grid.appendChild(card);
  }
}

document.getElementById('btnContinue2b').addEventListener('click', () => {
  goTo(screens.s3);
});

// ─── PROFILE DATA ────────────────────────────────────────────────────────────
const dreamLabels = {
  bolsas: 'Bolsas', amigurumis: 'Amigurumis',
  flores: 'Flores', decoracao: 'Decoração', infantil: 'Peças Infantis',
};
const reasonLabels = {
  relaxar: 'Relaxar', presentes: 'Presentes', aprender: 'Aprender',
  decorar: 'Decorar', vontade: 'Realização', vender: 'Renda Extra',
};

function buildProfileTags() {
  const container = document.getElementById('profileTags');
  container.innerHTML = '';
  if (state.dream) {
    const t = document.createElement('span');
    t.className = 'profile-tag';
    t.textContent = '✨ ' + dreamLabels[state.dream];
    container.appendChild(t);
  }
  state.reasons.slice(0, 3).forEach(r => {
    const t = document.createElement('span');
    t.className = 'profile-tag';
    t.textContent = reasonLabels[r] || r;
    container.appendChild(t);
  });
}

// ─── TIMELINE ANIMATION ─────────────────────────────────────────────────────
function animateTimeline() {
  const nodes = document.querySelectorAll('#evoTimeline .evo-node');
  nodes.forEach((n, i) => {
    n.classList.remove('unlocked', 'animated');
    setTimeout(() => {
      n.classList.add('unlocked', 'animated');
    }, i * 350);
  });
}

function animateBigProgress() {
  const fill = document.getElementById('bigProgressFill');
  const pctEl = document.getElementById('bigProgressPct');
  fill.style.width = '0%';
  pctEl.textContent = '0%';
  setTimeout(() => {
    fill.style.width = '98%';
    let n = 0;
    const t = setInterval(() => {
      n += 2;
      if (n >= 98) { n = 98; clearInterval(t); }
      pctEl.textContent = n + '%';
    }, 25);
  }, 300);
}

// ─── MISSIONS PREVIEW ────────────────────────────────────────────────────────
const missionModal      = document.getElementById('missionModal');
const missionModalTitle = document.getElementById('missionModalTitle');
const missionModalText  = document.getElementById('missionModalText');
const missionPreviewMedia = document.getElementById('missionPreviewMedia');

function openMissionModal(name) {
  missionModalTitle.textContent = name;
  missionModalText.textContent = 'Continue sua jornada para desbloquear esta missão.';
  const map = {
    'Primeira Flor': { img: 'imagens/flores/flor1.jfif', text: 'Aprenda a criar sua primeira flor em crochê passo a passo.' },
    'Primeira Bolsa': { img: 'imagens/bolsas/bolsa1.jfif', text: 'Descubra como fazer uma bolsa completa e linda.' },
    'Projeto Completo': { img: 'imagens/decoração/decoracao1.jfif', text: 'Seu próximo nível está esperando. Desbloqueie para ver o projeto completo.' },
  };
  const data = map[name] || { img: '', text: 'Continue sua jornada para desbloquear esta missão.' };
  missionModalText.textContent = data.text;
  if (data.img) {
    missionPreviewMedia.innerHTML = `<img src="${data.img}" alt="${name}" /><div class="preview-play">▶</div>`;
  } else {
    missionPreviewMedia.innerHTML = '<div class="preview-play">▶</div>';
  }
  missionModal.classList.remove('hidden');
}

document.querySelectorAll('#missionsGrid .mission-card.locked').forEach(card => {
  card.addEventListener('click', () => openMissionModal(card.dataset.name));
});

document.getElementById('btnMissionClose').addEventListener('click', () => missionModal.classList.add('hidden'));
document.getElementById('btnMissionModalClose').addEventListener('click', () => missionModal.classList.add('hidden'));
missionModal.addEventListener('click', e => { if (e.target === missionModal) missionModal.classList.add('hidden'); });

// ─── ACHIEVEMENTS MODAL ───────────────────────────────────────────────────────
const achievementModal      = document.getElementById('achievementModal');
const achievementModalIcon  = document.getElementById('achievementModalIcon');
const achievementModalTitle = document.getElementById('achievementModalTitle');
const achievementModalText  = document.getElementById('achievementModalText');

document.querySelectorAll('#achievementsGrid .achievement-badge').forEach(badge => {
  badge.addEventListener('click', () => {
    const name = badge.dataset.name;
    const earned = badge.classList.contains('earned');
    achievementModalTitle.textContent = name;
    achievementModalIcon.textContent = earned ? badge.querySelector('.badge-icon').textContent : '🔒';
    achievementModalText.textContent = earned
      ? 'Conquista desbloqueada! Parabéns por alcançar este marco.'
      : 'Continue sua jornada para conquistar esta medalha.';
    achievementModal.classList.remove('hidden');
  });
});

document.getElementById('btnAchievementClose').addEventListener('click', () => achievementModal.classList.add('hidden'));
achievementModal.addEventListener('click', e => { if (e.target === achievementModal) achievementModal.classList.add('hidden'); });

// ─── SURPRISE GIFT ───────────────────────────────────────────────────────────
document.getElementById('btnOpenGift').addEventListener('click', () => {
  if (state.giftOpened) return;
  state.giftOpened = true;
  document.getElementById('giftBox').classList.add('opened');
  document.getElementById('btnOpenGift').classList.add('hidden');
  spawnConfetti(60);
  setTimeout(() => {
    document.getElementById('giftReward').classList.remove('hidden');
  }, 400);
});

// ─── PRIZE WHEEL ─────────────────────────────────────────────────────────────
const wheel = document.getElementById('prizeWheel');
const wheelPrize = document.getElementById('wheelPrize');
const wheelWin = document.getElementById('wheelWin');
const prizeNameEl = document.getElementById('prizeName');
const prizes = ['Aula Bônus', 'Molde Exclusivo', 'Comunidade VIP', 'Checklist Premium', 'Desconto Especial', 'Aula Bônus'];
let wheelRotation = 0;

document.getElementById('btnSpin').addEventListener('click', () => {
  if (state.wheelSpun) return;
  state.wheelSpun = true;
  wheelPrize.classList.add('hidden');
  wheelWin.classList.remove('active');

  const extraSpins = 5 + Math.floor(Math.random() * 3);
  // Sempre para no "Desconto Especial" (índice 4), o benefício previamente definido
  const stopAngle = 90;
  wheelRotation += extraSpins * 360 + stopAngle;
  wheel.style.transform = `rotate(${wheelRotation}deg)`;

  setTimeout(() => {
    prizeNameEl.textContent = 'Desconto Especial';
    wheelWin.classList.add('active');
    wheelPrize.classList.remove('hidden');
    spawnConfetti(60);
    playSoftChime();
  }, 4000);
});

// ─── TO FINAL ────────────────────────────────────────────────────────────────
document.getElementById('btnToFinal').addEventListener('click', () => {
  spawnConfetti(80);
  addXP(20);
  setProgress(100);
  goTo(screens.s7, 200);
  setTimeout(() => {
    createParticles('finalParticles', 30, 0, 5);
    startCountdown();
  }, 600);
});

// ─── COUNTDOWN ───────────────────────────────────────────────────────────────
function startCountdown() {
  const el = document.getElementById('countdown');
  let total = 10 * 60; // 10 minutos
  const interval = setInterval(() => {
    total--;
    const m = String(Math.floor(total / 60)).padStart(2, '0');
    const s = String(total % 60).padStart(2, '0');
    el.textContent = `${m}:${s}`;
    if (total <= 0) clearInterval(interval);
  }, 1000);
}

// ─── CHECKOUT BUTTON ─────────────────────────────────────────────────────────
const checkoutOverlay = document.getElementById('checkoutOverlay');

document.getElementById('btnUnlock').addEventListener('click', e => {
  createRipple(e);
  spawnConfetti(100);
  checkoutOverlay.classList.remove('hidden');

  const steps = document.querySelectorAll('.checkout-step');
  let step = 0;
  const interval = setInterval(() => {
    steps.forEach(s => s.classList.remove('active'));
    if (step < steps.length) steps[step].classList.add('active');
    step++;
    if (step > steps.length) {
      clearInterval(interval);
      setTimeout(() => { window.location.href = CHECKOUT_URL; }, 300);
    }
  }, 700);
});

function createRipple(e) {
  const btn = e.currentTarget;
  const circle = document.createElement('span');
  circle.className = 'ripple';
  const rect = btn.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  circle.style.width = circle.style.height = size + 'px';
  circle.style.left = (e.clientX - rect.left - size / 2) + 'px';
  circle.style.top = (e.clientY - rect.top - size / 2) + 'px';
  btn.appendChild(circle);
  setTimeout(() => circle.remove(), 600);
}

// ─── KEYBOARD (accessibility) ─────────────────────────────────────────────────
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    missionModal.classList.add('hidden');
    achievementModal.classList.add('hidden');
  }
});
