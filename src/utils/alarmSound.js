// src/utils/alarmSound.js
// Uses Web Audio API — no mp3 files needed, works in all browsers

let audioCtx = null;
let alarmInterval = null;
let isPlaying = false;

function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioCtx;
}

// Play a single beep tone
function playBeep(frequency = 880, duration = 0.3, volume = 0.6, type = "square") {
  try {
    const ctx        = getAudioContext();
    const oscillator = ctx.createOscillator();
    const gainNode   = ctx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.type      = type;
    oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);

    // Fade in
    gainNode.gain.setValueAtTime(0, ctx.currentTime);
    gainNode.gain.linearRampToValueAtTime(volume, ctx.currentTime + 0.02);
    // Fade out
    gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + duration);

    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + duration + 0.05);
  } catch (e) {
    console.warn("Audio error:", e);
  }
}

// Fire alarm pattern: urgent double beep
function playFireAlarm() {
  playBeep(1200, 0.15, 0.7, "square");
  setTimeout(() => playBeep(800, 0.15, 0.7, "square"), 200);
}

// Warning pattern: single slower beep
function playWarningBeep() {
  playBeep(660, 0.25, 0.4, "sine");
}

// Start continuous alarm (fire detected)
export function startFireAlarm() {
  if (isPlaying) return;
  isPlaying = true;

  // Resume audio context if suspended (browser autoplay policy)
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume();
  }

  playFireAlarm();
  alarmInterval = setInterval(playFireAlarm, 800);
}

// Start warning beeps (elevated risk)
export function startWarningAlarm() {
  if (isPlaying) return;
  isPlaying = true;

  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume();
  }

  playWarningBeep();
  alarmInterval = setInterval(playWarningBeep, 2000);
}

// Stop all alarms
export function stopAlarm() {
  if (alarmInterval) {
    clearInterval(alarmInterval);
    alarmInterval = null;
  }
  isPlaying = false;
}

export function isAlarmPlaying() {
  return isPlaying;
}

// Must be called once on user interaction (browser requires this)
export function unlockAudio() {
  try {
    const ctx = getAudioContext();
    if (ctx.state === "suspended") ctx.resume();
    // Play silent beep to unlock
    playBeep(1, 0.01, 0, "sine");
  } catch (e) {}
}