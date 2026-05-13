const clockEl = document.getElementById('clock');
const alarmTimeEl = document.getElementById('alarmTime');
const setBtn = document.getElementById('setBtn');
const alarmStatus = document.getElementById('alarmStatus');
const alarmListEl = document.getElementById('alarmList');
const modal = document.getElementById('modal');
const stopBtn = document.getElementById('stopBtn');

let alarms = [];
let ringingId = null;
let audioCtx = null;
let gainNode = null;
let oscillator = null;

function pad(n) {
  return String(n).padStart(2, '0');
}

function updateClock() {
  const now = new Date();
  clockEl.textContent = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  checkAlarms(now);
}

function checkAlarms(now) {
  const currentTime = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
  if (now.getSeconds() !== 0) return;

  alarms.forEach(alarm => {
    if (alarm.time === currentTime && !alarm.triggered) {
      alarm.triggered = true;
      ringingId = alarm.id;
      startBeep();
      modal.classList.remove('hidden');
    }
  });
}

function startBeep() {
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  gainNode = audioCtx.createGain();
  gainNode.gain.value = 0.3;
  gainNode.connect(audioCtx.destination);

  function beepCycle() {
    if (!audioCtx) return;
    oscillator = audioCtx.createOscillator();
    oscillator.type = 'sine';
    oscillator.frequency.value = 880;
    oscillator.connect(gainNode);
    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 0.4);
    oscillator.onended = () => {
      if (audioCtx) setTimeout(beepCycle, 600);
    };
  }
  beepCycle();
}

function stopBeep() {
  if (oscillator) {
    try { oscillator.stop(); } catch (_) {}
    oscillator = null;
  }
  if (audioCtx) {
    audioCtx.close();
    audioCtx = null;
  }
}

function renderAlarms() {
  alarmListEl.innerHTML = '';
  alarms.forEach(alarm => {
    const item = document.createElement('div');
    item.className = 'alarm-item';
    item.innerHTML = `
      <span class="time">${alarm.time}</span>
      <button class="delete" data-id="${alarm.id}" title="削除">×</button>
    `;
    alarmListEl.appendChild(item);
  });

  if (alarms.length === 0) {
    alarmStatus.textContent = 'アラーム未設定';
  } else {
    alarmStatus.textContent = `${alarms.length}件のアラームがセットされています`;
  }
}

setBtn.addEventListener('click', () => {
  const time = alarmTimeEl.value;
  if (!time) return;

  const duplicate = alarms.some(a => a.time === time);
  if (duplicate) {
    alarmStatus.textContent = `${time} はすでにセット済みです`;
    return;
  }

  alarms.push({ id: Date.now(), time, triggered: false });
  alarms.sort((a, b) => a.time.localeCompare(b.time));
  renderAlarms();
  alarmTimeEl.value = '';
});

alarmListEl.addEventListener('click', e => {
  const btn = e.target.closest('.delete');
  if (!btn) return;
  const id = Number(btn.dataset.id);
  alarms = alarms.filter(a => a.id !== id);
  renderAlarms();
});

stopBtn.addEventListener('click', () => {
  stopBeep();
  modal.classList.add('hidden');
  alarms = alarms.filter(a => a.id !== ringingId);
  ringingId = null;
  renderAlarms();
});

setInterval(updateClock, 1000);
updateClock();
