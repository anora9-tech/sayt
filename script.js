// 1. Специальный светящийся курсор и искрящийся след (Sparkle Trail)
const cursorOrb = document.getElementById('cursor-orb');
const cursorRing = document.getElementById('cursor-ring');
const sparkleCanvas = document.getElementById('sparkle-canvas');
const sCtx = sparkleCanvas.getContext('2d');

let particles = [];
let mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };

function resizeSparkleCanvas() {
    sparkleCanvas.width = window.innerWidth;
    sparkleCanvas.height = window.innerHeight;
}
resizeSparkleCanvas();
window.addEventListener('resize', resizeSparkleCanvas);

class Sparkle {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.size = Math.random() * 3.5 + 1;
        this.speedX = (Math.random() - 0.5) * 1.8;
        this.speedY = (Math.random() - 0.5) * 1.8 - 0.5;
        this.alpha = 1;
        this.color = Math.random() > 0.5 ? '#ffd166' : '#ff758f';
    }
    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.alpha -= 0.025;
        this.size *= 0.97;
    }
    draw() {
        sCtx.save();
        sCtx.globalAlpha = Math.max(0, this.alpha);
        sCtx.fillStyle = this.color;
        sCtx.shadowBlur = 10;
        sCtx.shadowColor = this.color;
        sCtx.beginPath();
        sCtx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        sCtx.fill();
        sCtx.restore();
    }
}

function animateSparkles() {
    sCtx.clearRect(0, 0, sparkleCanvas.width, sparkleCanvas.height);
    for (let i = 0; i < particles.length; i++) {
        particles[i].update();
        particles[i].draw();
        if (particles[i].alpha <= 0) {
            particles.splice(i, 1);
            i--;
        }
    }
    requestAnimationFrame(animateSparkles);
}
animateSparkles();

window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;

    if (cursorOrb && cursorRing) {
        cursorOrb.style.left = `${mouse.x}px`;
        cursorOrb.style.top = `${mouse.y}px`;
        cursorRing.animate({
            left: `${mouse.x}px`,
            top: `${mouse.y}px`
        }, { duration: 180, fill: 'forwards' });
    }

    for (let i = 0; i < 2; i++) {
        particles.push(new Sparkle(mouse.x, mouse.y));
    }
});

// Сердечко внутри курсора при наведении на кнопки и карточки
function bindHoverEffects() {
    document.querySelectorAll('.hover-target, button, input, textarea').forEach(el => {
        el.addEventListener('mouseenter', () => cursorRing && cursorRing.classList.add('active-hover'));
        el.addEventListener('mouseleave', () => cursorRing && cursorRing.classList.remove('active-hover'));
    });
}
bindHoverEffects();

// 2. Механика стирания тумана (Scratch-off Fog Canvas)
const fogOverlay = document.getElementById('fog-overlay');
const fogCanvas = document.getElementById('fog-canvas');
const fCtx = fogCanvas.getContext('2d');
const progressBar = document.getElementById('progress-bar');
let isFogCleared = false;
let wipeCounter = 0;

function initFog() {
    isFogCleared = false;
    wipeCounter = 0;
    progressBar.style.width = '0%';
    fogOverlay.classList.remove('cleared');

    fogCanvas.width = window.innerWidth;
    fogCanvas.height = window.innerHeight;

    fCtx.globalCompositeOperation = 'source-over';
    const grad = fCtx.createLinearGradient(0, 0, fogCanvas.width, fogCanvas.height);
    grad.addColorStop(0, '#0a0714');
    grad.addColorStop(0.5, '#150d26');
    grad.addColorStop(1, '#090612');
    fCtx.fillStyle = grad;
    fCtx.fillRect(0, 0, fogCanvas.width, fogCanvas.height);

    // Звёздочки в тумане
    for (let i = 0; i < 90; i++) {
        fCtx.fillStyle = 'rgba(255, 209, 102, 0.25)';
        fCtx.beginPath();
        fCtx.arc(
            Math.random() * fogCanvas.width,
            Math.random() * fogCanvas.height,
            Math.random() * 1.8,
            0,
            Math.PI * 2
        );
        fCtx.fill();
    }
}
initFog();

function eraseFog(x, y) {
    if (isFogCleared) return;

    fCtx.globalCompositeOperation = 'destination-out';
    const brushRadius = 85;
    const radial = fCtx.createRadialGradient(x, y, 10, x, y, brushRadius);
    radial.addColorStop(0, 'rgba(0, 0, 0, 1)');
    radial.addColorStop(1, 'rgba(0, 0, 0, 0)');

    fCtx.fillStyle = radial;
    fCtx.beginPath();
    fCtx.arc(x, y, brushRadius, 0, Math.PI * 2);
    fCtx.fill();

    wipeCounter++;
    const percent = Math.min(100, Math.round((wipeCounter / 95) * 100));
    progressBar.style.width = `${percent}%`;

    if (percent >= 100) {
        isFogCleared = true;
        fogOverlay.classList.add('cleared');
        playChime();
    }
}

fogCanvas.addEventListener('mousemove', (e) => eraseFog(e.clientX, e.clientY));
fogCanvas.addEventListener('touchmove', (e) => {
    const touch = e.touches[0];
    eraseFog(touch.clientX, touch.clientY);
    for (let i = 0; i < 2; i++) {
        particles.push(new Sparkle(touch.clientX, touch.clientY));
    }
}, { passive: true });

// 3. 3D Parallax наклон и свет курсора (Spotlight)
const tiltCard = document.getElementById('tilt-card');
const spotlight = document.getElementById('spotlight');

tiltCard.addEventListener('mousemove', (e) => {
    const rect = tiltCard.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    spotlight.style.setProperty('--x', `${x}px`);
    spotlight.style.setProperty('--y', `${y}px`);

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -4;
    const rotateY = ((x - centerX) / centerX) * 4;

    tiltCard.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
});

tiltCard.addEventListener('mouseleave', () => {
    tiltCard.style.transform = 'rotateX(0deg) rotateY(0deg)';
});

// 4. Нежная мелодия (Web Audio API)
let audioCtx = null;
let isPlaying = false;
let ambientInterval = null;
const soundBtn = document.getElementById('sound-btn');
const soundIcon = document.getElementById('sound-icon');

function playNote(freq, duration = 2.5) {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

    gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.04, audioCtx.currentTime + 0.4);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
}

function playChime() {
    const notes = [523.25, 659.25, 783.99, 1046.50];
    notes.forEach((n, idx) => setTimeout(() => playNote(n, 2), idx * 140));
}

soundBtn.addEventListener('click', () => {
    isPlaying = !isPlaying;
    if (isPlaying) {
        soundIcon.className = 'fa-solid fa-volume-high';
        const scale = [261.63, 329.63, 392.00, 493.88, 523.25];
        playNote(scale[0], 3);
        ambientInterval = setInterval(() => {
            const randNote = scale[Math.floor(Math.random() * scale.length)];
            playNote(randNote, 3);
        }, 2200);
    } else {
        soundIcon.className = 'fa-solid fa-volume-xmark';
        clearInterval(ambientInterval);
    }
});

// 5. Окно чтения 3-х тайн (Story Reader Modal)
const secretReaderModal = document.getElementById('secret-reader-modal');
const readerBadge = document.getElementById('reader-badge');
const readerTitle = document.getElementById('reader-title');
const readerContent = document.getElementById('reader-content');
const closeReader = document.getElementById('close-reader');
const prevSecretBtn = document.getElementById('prev-secret-btn');
const nextSecretBtn = document.getElementById('next-secret-btn');

const secretTitles = {
    1: "1. ЧАСТЬ — Насколько ты дорог мне",
    2: "2. ЧАСТЬ — Мои самые дорогие воспоминания",
    3: "3. ЧАСТЬ — Будущее, которое я представляю с тобой"
};

let currentSecret = 1;

function openSecret(index) {
    currentSecret = index;
    readerBadge.textContent = `ГЛАВА ${index} ИЗ 3`;
    readerTitle.textContent = secretTitles[index];
    readerContent.innerHTML = document.getElementById(`display-s${index}`).innerHTML;
    readerContent.scrollTop = 0;

    prevSecretBtn.style.visibility = index === 1 ? 'hidden' : 'visible';
    nextSecretBtn.innerHTML = index === 3
        ? 'Закрыть <i class="fa-solid fa-check"></i>'
        : 'Следующая глава <i class="fa-solid fa-arrow-right"></i>';

    const card = document.querySelector(`.secret-card[data-secret="${index}"]`);
    if (card) {
        card.classList.add('read');
        card.querySelector('.s-cta').innerHTML = 'Прочитано <i class="fa-solid fa-check"></i>';
    }

    secretReaderModal.classList.add('open');
    playNote(659.25, 1.5);
}

document.querySelectorAll('.secret-card').forEach(card => {
    card.addEventListener('click', () => {
        const idx = parseInt(card.getAttribute('data-secret'), 10);
        openSecret(idx);
    });
});

prevSecretBtn.addEventListener('click', () => {
    if (currentSecret > 1) openSecret(currentSecret - 1);
});

nextSecretBtn.addEventListener('click', () => {
    if (currentSecret < 3) {
        openSecret(currentSecret + 1);
    } else {
        secretReaderModal.classList.remove('open');
    }
});

closeReader.addEventListener('click', () => secretReaderModal.classList.remove('open'));
secretReaderModal.addEventListener('click', (e) => {
    if (e.target === secretReaderModal) secretReaderModal.classList.remove('open');
});

// 6. Кнопка "Запечатлеть в сердце" и отметка времени
const acceptBtn = document.getElementById('accept-btn');
const sealedTimestamp = document.getElementById('sealed-timestamp');

acceptBtn.addEventListener('click', () => {
    playChime();
    for (let i = 0; i < 45; i++) {
        particles.push(new Sparkle(mouse.x, mouse.y));
    }
    const now = new Date();
    const formatted = now.toLocaleString('ru-RU', {
        day: '2-digit', month: '2-digit', year: 'numeric',
        hour: '2-digit', minute: '2-digit'
    });
    acceptBtn.innerHTML = '<i class="fa-solid fa-check"></i> <span>Запечатлено</span>';
    sealedTimestamp.textContent = `Запечатлено в сердце: ${formatted}`;
});

// 7. Модальное окно редактирования текста
const editBtn = document.getElementById('edit-btn');
const editModal = document.getElementById('edit-modal');
const closeModal = document.getElementById('close-modal');
const saveBtn = document.getElementById('save-btn');

editBtn.addEventListener('click', () => editModal.classList.add('open'));
closeModal.addEventListener('click', () => editModal.classList.remove('open'));

function formatParagraphs(text) {
    return text.split('\n').filter(line => line.trim() !== '').map(p => `<p>${p}</p>`).join('');
}

saveBtn.addEventListener('click', () => {
    document.getElementById('display-name').textContent = document.getElementById('input-name').value;
    document.getElementById('display-body').innerHTML = formatParagraphs(document.getElementById('input-body').value);
    document.getElementById('display-s1').innerHTML = formatParagraphs(document.getElementById('input-s1').value);
    document.getElementById('display-s2').innerHTML = formatParagraphs(document.getElementById('input-s2').value);
    document.getElementById('display-s3').innerHTML = formatParagraphs(document.getElementById('input-s3').value);
    document.getElementById('display-sender').textContent = document.getElementById('input-sender').value;

    editModal.classList.remove('open');
    initFog();
});