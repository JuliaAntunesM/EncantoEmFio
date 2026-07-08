/* ============================================
   ENCANTO EM FIO — Jornada do Crochê
   Main Application Logic
   ============================================ */

// ─── CHECKOUT URL ─────────────────────────────────────────────────────────────
const CHECKOUT_URL = 'https://seu-checkout.com'; // ← Altere aqui

// ─── STATE ────────────────────────────────────────────────────────────────────
const state = {
  xp: 0,
  maxXp: 160,
  progress: 0,
  dream: null,
  firstPiece: null,
  reasons: [],
  time: null,
  experience: null,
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
const progressBarG   = document.getElementById('progressBarGlobal');
const progressFill   = document.getElementById('progressFill');
const xpToast        = document.getElementById('xpToast');
const achievePopup   = document.getElementById('achievementPopup');
const achieveTitleEl = document.getElementById('achievementTitle');
const achieveNameEl  = document.getElementById('achievementName');
const lockedModal    = document.getElementById('lockedModal');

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
  const colors = ['#F8D9E8','#E991BB','#C9A8E8','#F5EDE6','#A8D8A8','#fff'];
  for (let i = 0; i < n; i++) {
    confettiParticles.push({
      x: Math.random() * canvas.width,
      y: -10 - Math.random() * 60,
      r: 5 + Math.random() * 5,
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

// ─── SCREEN 1 — START ─────────────────────────────────────────────────────────
document.getElementById('btnStart').addEventListener('click', () => {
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

// ─── LOADING SCREEN ───────────────────────────────────────────────────────────
const loadingTips = [
  'Analisando seu perfil...',
  'Personalizando sua jornada...',
  'Preparando seus materiais...',
  'Montando suas missões...',
  'Quase lá...',
];

function startLoading() {
  const fill = document.getElementById('loadingBarFill');
  const tip  = document.getElementById('loadingTip');
  let pct = 0;
  let tipIdx = 0;

  const interval = setInterval(() => {
    pct += Math.random() * 18 + 5;
    if (pct > 100) pct = 100;
    fill.style.width = pct + '%';

    tipIdx = Math.min(Math.floor(pct / 22), loadingTips.length - 1);
    tip.textContent = loadingTips[tipIdx];

    if (pct >= 100) {
      clearInterval(interval);
      setTimeout(() => {
        buildProfileTags();
        addXP(20);
        setProgress(90);
        showAchievement('🏅 Perfil Descoberto');
        goTo(screens.s6, 300);
      }, 600);
    }
  }, 350);
}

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
    card.addEventListener('click', () => {
      document.querySelectorAll('.piece-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      state.firstPiece = card.dataset.val;

      addXP(10);
      setProgress(35);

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

// ─── SCREEN 6 — PROFILE TAGS ─────────────────────────────────────────────────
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

// ─── LOCKED MISSIONS ─────────────────────────────────────────────────────────
document.querySelectorAll('.locked-mission').forEach(m => {
  m.addEventListener('click', () => {
    lockedModal.classList.remove('hidden');
  });
});

document.getElementById('btnModalClose').addEventListener('click', () => {
  lockedModal.classList.add('hidden');
});
lockedModal.addEventListener('click', e => {
  if (e.target === lockedModal) lockedModal.classList.add('hidden');
});

// ─── TO FINAL ────────────────────────────────────────────────────────────────
document.getElementById('btnToFinal').addEventListener('click', () => {
  spawnConfetti(80);
  addXP(20);
  setProgress(100);
  goTo(screens.s7, 200);
  setTimeout(animateFinalBar, 800);
});

function animateFinalBar() {
  const fill = document.getElementById('finalBarFill');
  const pctEl = document.getElementById('finalPct');
  let n = 0;
  const target = 92;
  const interval = setInterval(() => {
    n += 2;
    if (n >= target) { n = target; clearInterval(interval); }
    fill.style.width = n + '%';
    pctEl.textContent = n + '%';
  }, 25);
}

// ─── CHECKOUT BUTTON ─────────────────────────────────────────────────────────
document.getElementById('btnUnlock').addEventListener('click', () => {
  spawnConfetti(100);
  setTimeout(() => { window.location.href = CHECKOUT_URL; }, 400);
});

// ─── KEYBOARD (accessibility) ─────────────────────────────────────────────────
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') lockedModal.classList.add('hidden');
});
