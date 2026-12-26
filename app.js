/* SYNTHWAVE BEAT PAD - Application Logic */
'use strict';

const APP_STATE = {
    isPlaying: false,
    isRecording: false,
    bpm: 120,
    volume: 80,
    currentPattern: 1,
    patterns: { 1: [], 2: [], 3: [], 4: [] },
    settings: { theme: 'dark', audioEnabled: true }
};

let audioContext = null;
let analyser = null;
let dataArray = null;
let animationId = null;

function initAudio() {
    try {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        analyser = audioContext.createAnalyser();
        analyser.fftSize = 256;
        const bufferLength = analyser.frequencyBinCount;
        dataArray = new Uint8Array(bufferLength);
        analyser.connect(audioContext.destination);
    } catch (e) {
        console.warn('Web Audio API not supported', e);
    }
}

function playSound(type) {
    if (!APP_STATE.settings.audioEnabled || !audioContext) return;

    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    const filter = audioContext.createBiquadFilter();

    oscillator.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(analyser);

    const volume = APP_STATE.volume / 100;
    gainNode.gain.setValueAtTime(volume * 0.3, audioContext.currentTime);

    switch (type) {
        case 'kick':
            oscillator.frequency.setValueAtTime(150, audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.5);
            break;
        case 'snare':
            oscillator.type = 'triangle';
            oscillator.frequency.value = 200;
            filter.type = 'highpass';
            filter.frequency.value = 2000;
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.2);
            break;
        case 'hihat':
            oscillator.type = 'square';
            oscillator.frequency.value = 400;
            filter.type = 'highpass';
            filter.frequency.value = 7000;
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.1);
            break;
        case 'clap':
            oscillator.type = 'sawtooth';
            oscillator.frequency.value = 300;
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.15);
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.15);
            break;
        case 'synth1':
            oscillator.type = 'sawtooth';
            oscillator.frequency.value = 110;
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.4);
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.4);
            break;
        case 'synth2':
            oscillator.type = 'square';
            oscillator.frequency.value = 220;
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.3);
            break;
        case 'synth3':
            oscillator.type = 'sine';
            oscillator.frequency.value = 330;
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.5);
            break;
        case 'synth4':
            oscillator.type = 'triangle';
            oscillator.frequency.value = 440;
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.25);
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.25);
            break;
        case 'fx1':
            oscillator.frequency.setValueAtTime(100, audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(2000, audioContext.currentTime + 1);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 1);
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 1);
            break;
        case 'fx2':
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(5000, audioContext.currentTime);
            filter.frequency.exponentialRampToValueAtTime(100, audioContext.currentTime + 0.5);
            oscillator.frequency.value = 1000;
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.5);
            break;
        case 'fx3':
            oscillator.type = 'sawtooth';
            oscillator.frequency.value = 50;
            filter.type = 'bandpass';
            filter.frequency.value = 500;
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.3);
            break;
        case 'fx4':
            oscillator.frequency.setValueAtTime(2000, audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(50, audioContext.currentTime + 0.2);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.2);
            break;
    }
}

function animatePad(button) {
    button.classList.add('active');
    setTimeout(() => button.classList.remove('active'), 150);
}

function handlePadClick(e) {
    const pad = e.currentTarget;
    const sound = pad.dataset.sound;
    playSound(sound);
    animatePad(pad);
}

function handleKeyPress(e) {
    const key = e.key.toLowerCase();
    const pad = document.querySelector(`[data-key="${key}"]`);
    if (pad && !e.repeat) {
        playSound(pad.dataset.sound);
        animatePad(pad);
    }
}

function updateBPM(delta) {
    APP_STATE.bpm = Math.max(60, Math.min(240, APP_STATE.bpm + delta));
    document.getElementById('bpmValue').textContent = APP_STATE.bpm;
    saveToLocalStorage();
}

function updateVolume(value) {
    APP_STATE.volume = parseInt(value);
    document.getElementById('volumeValue').textContent = APP_STATE.volume;
    saveToLocalStorage();
}

function setTheme(theme) {
    APP_STATE.settings.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    const icon = document.querySelector('#themeToggle i');
    if (icon) {
        icon.setAttribute('data-lucide', theme === 'dark' ? 'moon' : 'sun');
        if (window.lucide) lucide.createIcons();
    }
    saveToLocalStorage();
}

function toggleTheme() {
    setTheme(APP_STATE.settings.theme === 'dark' ? 'light' : 'dark');
}

function toggleAudio() {
    APP_STATE.settings.audioEnabled = !APP_STATE.settings.audioEnabled;
    const icon = document.querySelector('#audioToggle i');
    if (icon) {
        icon.setAttribute('data-lucide', APP_STATE.settings.audioEnabled ? 'volume-2' : 'volume-x');
        if (window.lucide) lucide.createIcons();
    }
    saveToLocalStorage();
}

function drawVisualizer() {
    if (!analyser) return;

    const canvas = document.getElementById('visualizerCanvas');
    const ctx = canvas.getContext('2d');
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    analyser.getByteFrequencyData(dataArray);

    ctx.fillStyle = 'rgba(10, 0, 20, 0.2)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const barWidth = (canvas.width / dataArray.length) * 2;
    let x = 0;

    for (let i = 0; i < dataArray.length; i++) {
        const barHeight = (dataArray[i] / 255) * canvas.height;
        const hue = (i / dataArray.length) * 360;
        ctx.fillStyle = `hsl(${hue + 280}, 100%, 50%)`;
        ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);
        x += barWidth + 2;
    }

    animationId = requestAnimationFrame(drawVisualizer);
}

function saveToLocalStorage() {
    try {
        localStorage.setItem('synthwaveBeatPad_state', JSON.stringify(APP_STATE));
    } catch (e) {
        console.error('Failed to save', e);
    }
}

function loadFromLocalStorage() {
    try {
        const saved = localStorage.getItem('synthwaveBeatPad_state');
        if (saved) {
            Object.assign(APP_STATE, JSON.parse(saved));
            document.getElementById('bpmValue').textContent = APP_STATE.bpm;
            document.getElementById('volumeSlider').value = APP_STATE.volume;
            document.getElementById('volumeValue').textContent = APP_STATE.volume;
        }
    } catch (e) {
        console.error('Failed to load', e);
    }
}

function showToast(message) {
    const toast = document.getElementById('toast');
    document.getElementById('toastMessage').textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2000);
}

function exportPattern() {
    const data = JSON.stringify(APP_STATE, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `synthwave-beat-${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('💾 Pattern exported');
}

function demobeat() {
    const sounds = ['kick', 'hihat', 'snare', 'synth1'];
    let i = 0;
    const interval = setInterval(() => {
        if (i >= 8) {
            clearInterval(interval);
            return;
        }
        playSound(sounds[i % sounds.length]);
        const pad = document.querySelector(`[data-sound="${sounds[i % sounds.length]}"]`);
        if (pad) animatePad(pad);
        i++;
    }, 60000 / APP_STATE.bpm / 2);
    showToast('🎵 Demo beat playing');
}

function init() {
    initAudio();
    loadFromLocalStorage();
    setTheme(APP_STATE.settings.theme);

    document.querySelectorAll('.pad').forEach(pad => {
        pad.addEventListener('click', handlePadClick);
    });

    document.addEventListener('keydown', handleKeyPress);
    document.getElementById('themeToggle').addEventListener('click', toggleTheme);
    document.getElementById('audioToggle').addEventListener('click', toggleAudio);
    document.getElementById('bpmUp').addEventListener('click', () => updateBPM(5));
    document.getElementById('bpmDown').addEventListener('click', () => updateBPM(-5));
    document.getElementById('volumeSlider').addEventListener('input', (e) => updateVolume(e.target.value));
    document.getElementById('exportBtn').addEventListener('click', exportPattern);
    document.getElementById('demoBeatBtn').addEventListener('click', demobeat);
    document.getElementById('clearBtn').addEventListener('click', () => {
        APP_STATE.patterns = { 1: [], 2: [], 3: [], 4: [] };
        saveToLocalStorage();
        showToast('🗑️ Patterns cleared');
    });
    document.getElementById('resetBtn').addEventListener('click', () => {
        if (confirm('Reset all data?')) {
            localStorage.removeItem('synthwaveBeatPad_state');
            location.reload();
        }
    });

    if (window.lucide) lucide.createIcons();
    drawVisualizer();

    console.log('🎹 Synthwave Beat Pad initialized!');
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
