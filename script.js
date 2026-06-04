const dice = document.getElementById('dice');
const luckyMessage = document.getElementById('lucky-message');
const particlesContainer = document.getElementById('particles-container');

let isSpinning = false;

const messages = {
    1: "¡1 Mordida!🍔 ",
    2: "¡Genial! ¡2 Mordidas! 🍔😋",
    3: "¡Fantástico! ¡3 Mordidas! 😮🍔",
    4: "¡Súper! ¡4 Mordidas! 🍽️🍔",
    5: "¡Increíble! ¡5 Mordidas! 🖐️🍔",
    6: "¡Felicidades! ¡El máximo,6 Mordidas! 😋"
};

const diceColors = ['#FF5733', '#33FF57', '#3357FF', '#F3FF33', '#FF33F3', '#00F5FF'];

const diceLayouts = {
    1: [4],
    2: [0, 8],
    3: [0, 4, 8],
    4: [0, 2, 6, 8],
    5: [0, 2, 4, 6, 8],
    6: [0, 2, 3, 5, 6, 8]
};

function playTickSound(ctx, buffer) {
    if (!ctx) return;
    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = buffer;

    const osc = ctx.createOscillator(); 
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(110 + (Math.random() * 20), ctx.currentTime); 

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1000, ctx.currentTime); 

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(5.0, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);

    noiseSource.connect(filter);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    noiseSource.start();
    osc.start();
    noiseSource.stop(ctx.currentTime + 0.06);
    osc.stop(ctx.currentTime + 0.06);
}

function createNoiseBuffer(ctx) {
    const bufferSize = ctx.sampleRate * 0.08; 
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
    }
    return buffer;
}

// Explosión de chispas al ganar
function createBurst(color) {
    const particleCount = 18;
    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.classList.add('particle');
        
        const angle = (i / particleCount) * Math.PI * 2 + (Math.random() * 0.5);
        const distance = 60 + Math.random() * 60;
        const x = Math.cos(angle) * distance;
        const y = Math.sin(angle) * distance;

        particle.style.setProperty('--x', `${x}px`);
        particle.style.setProperty('--y', `${y}px`);
        particle.style.backgroundColor = color;
        particle.style.boxShadow = `0 0 10px #fff, 0 0 20px ${color}`;

        particlesContainer.appendChild(particle);
        setTimeout(() => particle.remove(), 600);
    }
}

function rollDiceRuleta(e) {
    e.preventDefault();
    if (isSpinning) return; 
    isSpinning = true;

    const AudioContext = window.AudioContext || window.webkitAudioContext;
    let audioCtx = null;
    let noiseBuffer = null;
    if (AudioContext) {
        audioCtx = new AudioContext();
        noiseBuffer = createNoiseBuffer(audioCtx);
    }

    luckyMessage.innerText = "🎲 ¡Girando los dados! 🎲";
    
    let currentDelay = 40;     
    const maxDelay = 600;     
    const totalDuration = 2400; 
    let elapsedTime = 0;
    let currentRotation = 0;

    function spinStep() {
        const tempNumber = Math.floor(Math.random() * 6) + 1;
        const randomColor = diceColors[Math.floor(Math.random() * diceColors.length)];
        
        renderDiceDots(tempNumber, randomColor);
        
        currentRotation += 50; 
        dice.style.transform = `scale(1.22) rotate(${currentRotation}deg)`;

        playTickSound(audioCtx, noiseBuffer);
        if (navigator.vibrate) navigator.vibrate(12); 

        elapsedTime += currentDelay;
        let progress = elapsedTime / totalDuration;
        currentDelay = 40 + Math.pow(progress, 3) * (maxDelay - 40);

        if (elapsedTime < totalDuration) {
            setTimeout(spinStep, currentDelay);
        } else {
            const finalNumber = Math.floor(Math.random() * 6) + 1;
            const finalColor = diceColors[Math.floor(Math.random() * diceColors.length)];
            
            renderDiceDots(finalNumber, finalColor);
            
            const finalAngle = Math.round(currentRotation / 360) * 360; 
            dice.style.transform = `scale(1) rotate(${finalAngle}deg)`;
            
            luckyMessage.innerText = messages[finalNumber];
            
            createBurst(finalColor);

            setTimeout(() => {
                playTickSound(audioCtx, noiseBuffer);
                if (navigator.vibrate) navigator.vibrate([40, 30, 80]);
                isSpinning = false; 
            }, 50);
        }
    }

    spinStep();
}

function renderDiceDots(number, color) {
    dice.style.backgroundColor = color;
    const darkShadow = adjustColorBrightness(color, -30);
    dice.style.boxShadow = `0 14px 0px ${darkShadow}, 0 25px 40px rgba(0,0,0,0.4), inset 0 0 15px rgba(255,255,255,0.3)`;

    dice.innerHTML = '<div class="dice-dots"></div>';
    const grid = dice.querySelector('.dice-dots');
    const dotColor = (color === '#F3FF33' || color === '#33FF57' || color === '#00F5FF') ? '#222' : '#FFF';

    for (let i = 0; i < 9; i++) {
        const cell = document.createElement('div');
        if (diceLayouts[number].includes(i)) {
            cell.classList.add('dot');
            cell.style.backgroundColor = dotColor;
        }
        grid.appendChild(cell);
    }
}

function adjustColorBrightness(hex, percent) {
    let R = parseInt(hex.substring(1, 3), 16);
    let G = parseInt(hex.substring(3, 5), 16);
    let B = parseInt(hex.substring(5, 7), 16);
    R = parseInt((R * (100 + percent)) / 100);
    G = parseInt((G * (100 + percent)) / 100);
    B = parseInt((B * (100 + percent)) / 100);
    return `#${(R<255?R:255).toString(16).padStart(2,'0')}${(G<255?G:255).toString(16).padStart(2,'0')}${(B<255?B:255).toString(16).padStart(2,'0')}`;
}

document.body.addEventListener('click', rollDiceRuleta);
document.body.addEventListener('touchstart', rollDiceRuleta, { passive: false });

// Código para activar el Modo Offline (PWA)
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js')
      .then(reg => console.log('¡Modo sin internet listo!', reg))
      .catch(err => console.error('Error de registro offline', err));
  });
}