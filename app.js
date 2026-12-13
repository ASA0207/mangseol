'use strict';
const $ = (s, scope = document) => scope.querySelector(s);
const $$ = (s, scope = document) => [...scope.querySelectorAll(s)];
const cfg = window.MANGSEOL || {};

const ruleData = [
  { title: '7일 미접속', body: '게임 또는 디스코드 7일 미접속 시 무통보 추방될 수 있습니다. 사정이 있을 경우 운영진에게 미리 말씀해 주세요.', tags: ['미접속', '추방'] },
  { title: '길드원 간 현금거래 금지', body: '길드원 간 금전 거래는 분쟁으로 이어질 수 있어 금지합니다.', tags: ['현금거래'] },
  { title: '욕설 금지', body: '기본적인 예의를 지키고, 상대를 불쾌하게 하는 언행은 삼가 주세요.', tags: ['욕설', '예의'] },
  { title: '소수 친목 금지', body: '약속을 잡을 때는 오픈카톡방과 인원모집 방을 적극 이용해 주세요. 특정 인원끼리만 지속적으로 어울리는 행동, 별도 디코방 생성 및 길드원 초대는 경고 대상이 될 수 있습니다.', tags: ['친목', '파벌', '오픈카톡'] },
  { title: '마이크 상시 음소거 금지', body: '상황에 따라 원활한 소통을 위해 마이크 소통이 필요한 경우가 있습니다.', tags: ['디코', '마이크'] },
  { title: '타겜만 X', body: '길드 메인 분위기와 동떨어진 활동만 지속적으로 이어가는 행위는 지양합니다.', tags: ['타겜'] },
  { title: '분탕 / 물 흐리기 금지', body: '분위기를 심각하게 흐릴 경우 사건 당사자 모두 추방될 수 있습니다.', tags: ['분탕', '분위기'] },
  { title: '여미새 / 남미새 금지', body: '특정 성별을 향한 과도한 집착성 행동이나 분위기를 해치는 접근은 허용되지 않습니다.', tags: ['분위기'] },
  { title: '이중 길드 금지', body: '길드의 결속과 운영 안정성을 위해 이중 길드는 허용하지 않습니다.', tags: ['이중길드'] },
  { title: '블리, 저격글 올라온 유저 금지', body: '문제가 확인된 유저는 운영 기준에 따라 받지 않을 수 있습니다.', tags: ['유저관리'] },
  { title: '노고인 / 서바인 / 팜인 금지', body: '길드 운영 방향과 맞지 않는 특정 성향의 플레이는 제한될 수 있습니다.', tags: ['운영기준'] },
  { title: '경고 3회 누적 시 추방', body: '동일 또는 누적 문제 행동이 반복될 경우 무통보 추방될 수 있습니다.', tags: ['경고', '추방'] },
  { title: '기타 운영 원칙', body: '불만 사항은 건의폼으로 전달해 주세요. 길드원끼리 이간질하다 적발될 경우 추방될 수 있으며, 동일 사안으로 서로 다른 2명 이상에게 건의가 들어오면 경고 1회 처리됩니다. 길드 밖 개인 문제는 스스로 해결하되, 길드 분위기를 해칠 경우 당사자 모두 정리될 수 있습니다.', tags: ['건의', '이간질'] }
];

const entry = $('#entry');
const soundToggle = $('#soundToggle');
const volumeSlider = $('#volumeSlider');
const letterModal = $('#letterModal');
const secretConsole = $('#secretConsole');
const flashLayer = $('#flashLayer');
const secretInput = $('#secretInput');
const secretFeedback = $('#secretFeedback');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

let audioEnabled = false;
let userEntered = false;
let audioCtx;
let ambientAudio = null;
if (cfg.musicFile) {
  ambientAudio = new Audio(cfg.musicFile);
  ambientAudio.loop = true;
  ambientAudio.volume = cfg.musicVolume ?? 0.12;
}
if (volumeSlider) volumeSlider.value = Math.round((cfg.musicVolume ?? 0.12) * 100);

function updateSoundLabel() {
  soundToggle.textContent = `♫ ${audioEnabled ? 'ON' : 'OFF'}`;
  soundToggle.setAttribute('aria-pressed', String(audioEnabled));
}
updateSoundLabel();

function setupAudioContext() {
  audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
  return audioCtx;
}

function tone(freq, duration = 0.55, delay = 0, volume = 0.035) {
  if (!audioEnabled) return;
  const ctx = setupAudioContext();
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.05);
}

async function enableMusic() {
  try {
    audioEnabled = true;
    setupAudioContext();
    await audioCtx.resume();
    if (ambientAudio) await ambientAudio.play();
    tone(392, 0.55, 0, 0.03);
    tone(523.25, 0.55, 0.12, 0.025);
    tone(659.25, 0.8, 0.22, 0.02);
  } catch (e) {
    audioEnabled = false;
    ambientAudio?.pause();
  }
  updateSoundLabel();
}

function disableMusic() {
  audioEnabled = false;
  ambientAudio?.pause();
  updateSoundLabel();
}

async function enterSite(withMusic) {
  if (userEntered) return;
  userEntered = true;
  if (withMusic) await enableMusic();
  entry.classList.add('hidden');
  setTimeout(() => entry.remove(), 850);
}

$('#enterWithMusic')?.addEventListener('click', () => enterSite(true));
$('#enterSilent')?.addEventListener('click', () => enterSite(false));

soundToggle?.addEventListener('click', async () => {
  if (!audioEnabled) await enableMusic();
  else disableMusic();
});

volumeSlider?.addEventListener('input', e => {
  const value = Number(e.target.value) / 100;
  if (ambientAudio) ambientAudio.volume = value;
});

$('#letterTitle').textContent = cfg.letterTitle || '망설에게';
$('#letterBody').textContent = cfg.letterBody || '';
$('#letterSignature').textContent = cfg.signature || '— ASA';

function openLetter() {
  letterModal.showModal();
  flashLayer.classList.remove('active');
  requestAnimationFrame(() => flashLayer.classList.add('active'));
  if (audioEnabled) {
    tone(440, 0.45, 0, 0.03);
    tone(659.25, 0.55, 0.15, 0.024);
    tone(880, 0.7, 0.25, 0.018);
  }
}

function openSecretConsole() {
  secretConsole.showModal();
  secretInput.value = '';
  secretFeedback.textContent = '';
  setTimeout(() => secretInput.focus(), 30);
}

$('#openSecretConsole')?.addEventListener('click', openSecretConsole);
$('#footerSecret')?.addEventListener('click', openSecretConsole);

document.querySelectorAll('[data-close]').forEach(btn => {
  btn.addEventListener('click', () => {
    const id = btn.getAttribute('data-close');
    document.getElementById(id)?.close();
  });
});

$('#secretForm')?.addEventListener('submit', e => {
  e.preventDefault();
  const value = secretInput.value.trim().toLowerCase();
  if (value === 'asa') {
    secretConsole.close();
    openLetter();
  } else {
    secretFeedback.textContent = '주파수가 일치하지 않습니다. 다시 시도해 주세요.';
  }
});

let typed = '';
let lastType = 0;
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.altKey || e.metaKey) return;
  if (e.target.matches('input, textarea')) return;
  if (e.key.length !== 1) return;
  if (Date.now() - lastType > 1800) typed = '';
  lastType = Date.now();
  typed = (typed + e.key.toLowerCase()).slice(-3);
  if (typed === 'asa') {
    typed = '';
    openLetter();
  }
});

const ruleList = $('#ruleList');
const ruleSearch = $('#ruleSearch');
const ruleCount = $('#ruleCount');
const expandAll = $('#expandAll');

function renderRules(filter = '') {
  const q = filter.trim().toLowerCase();
  const filtered = ruleData.filter(rule => `${rule.title} ${rule.body} ${rule.tags.join(' ')}`.toLowerCase().includes(q));
  ruleList.innerHTML = filtered.map((rule, index) => `
    <details class="glass panel rule-item" ${q ? 'open' : ''}>
      <summary>
        <div class="rule-header">
          <div class="rule-index">${String(index + 1).padStart(2, '0')}</div>
          <div>
            <h3>${rule.title}</h3>
            <p>${rule.tags.map(tag => `#${tag}`).join(' ')}</p>
          </div>
        </div>
      </summary>
      <p>${rule.body}</p>
    </details>
  `).join('');
  ruleCount.textContent = `${filtered.length}개 규칙 표시`;
}
renderRules();
ruleSearch?.addEventListener('input', e => renderRules(e.target.value));
expandAll?.addEventListener('click', () => {
  $$('.rule-item').forEach(item => item.open = true);
});

const checks = $$('.join-check');
const progressText = $('#progressText');
const progressFill = $('#progressFill');
function updateChecks() {
  const done = checks.filter(c => c.checked).length;
  progressText.textContent = `${done} / ${checks.length} 완료`;
  progressFill.style.width = `${(done / checks.length) * 100}%`;
}
checks.forEach(check => check.addEventListener('change', updateChecks));
updateChecks();

const observer = !reducedMotion && 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 }) : null;
$$('.reveal-up').forEach(el => {
  if (observer) observer.observe(el);
  else el.classList.add('visible');
});

function updateScrollBar() {
  const max = document.documentElement.scrollHeight - innerHeight;
  const ratio = max > 0 ? scrollY / max : 0;
  $('#scrollBar').style.width = `${ratio * 100}%`;
}
addEventListener('scroll', updateScrollBar, { passive: true });
updateScrollBar();

const glow = $('#cursorGlow');
addEventListener('pointermove', e => {
  glow.style.left = `${e.clientX}px`;
  glow.style.top = `${e.clientY}px`;
});

const starNodes = $$('.star-node');
const starMessage = $('#constellationMessage');
const activatedStars = new Set();
starNodes.forEach(node => {
  node.addEventListener('click', () => {
    node.classList.add('active');
    activatedStars.add(node.dataset.star);
    if (audioEnabled) tone(540 + activatedStars.size * 45, 0.4, 0, 0.02);
    if (activatedStars.size === starNodes.length) {
      starMessage.textContent = '숨은 문장 해제 완료 · “망설임 끝에서, 우리는 서로의 쉼이 된다.”';
      flashLayer.classList.remove('active');
      requestAnimationFrame(() => flashLayer.classList.add('active'));
    } else {
      starMessage.textContent = `${activatedStars.size} / ${starNodes.length} 별 활성화 완료`;
    }
  });
});

const canvas = $('#particles');
const ctx = canvas.getContext('2d');
let w = 0, h = 0, particles = [];
function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  w = innerWidth; h = innerHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  particles = Array.from({ length: Math.min(95, Math.floor(w / 16)) }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: Math.random() * 2.2 + 0.8,
    vy: Math.random() * 0.32 + 0.08,
    vx: (Math.random() - 0.5) * 0.18,
    hue: [265, 320, 42][Math.floor(Math.random() * 3)]
  }));
}
function drawParticles() {
  ctx.clearRect(0, 0, w, h);
  particles.forEach(p => {
    p.x += p.vx;
    p.y -= p.vy;
    if (p.y < -10) p.y = h + 10;
    if (p.x < -10) p.x = w + 10;
    if (p.x > w + 10) p.x = -10;
    ctx.beginPath();
    ctx.fillStyle = `hsla(${p.hue}, 85%, 75%, .65)`;
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  });
  requestAnimationFrame(drawParticles);
}
if (ctx) {
  resizeCanvas();
  drawParticles();
  addEventListener('resize', resizeCanvas);
}
