let warpSpeed = false;
let princessMode = false;
let lastPointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };

function playCuteChime(type = 'ok') {
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine';
        const now = ctx.currentTime;
        const base = type === 'no' ? 220 : 660;
        o.frequency.setValueAtTime(base, now);
        o.frequency.exponentialRampToValueAtTime(type === 'no' ? 160 : 990, now + 0.08);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(0.18, now + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
        o.connect(g);
        g.connect(ctx.destination);
        o.start(now);
        o.stop(now + 0.16);
        o.onended = () => ctx.close && ctx.close();
    } catch { }
}

function fireConfetti() {
    if (typeof confetti !== 'function') return;
    const duration = 12 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 42, spread: 360, ticks: 90, zIndex: 30 };

    function randomInRange(min, max) { return Math.random() * (max - min) + min; }

    const palette = ['#ff7db7', '#ffb3d9', '#c8a6ff', '#ffffff', '#ffd7ef'];
    const interval = setInterval(function () {
        const timeLeft = animationEnd - Date.now();
        if (timeLeft <= 0) {
            warpSpeed = false;
            return clearInterval(interval);
        }

        const particleCount = 45 * (timeLeft / duration);
        confetti(Object.assign({}, defaults, {
            particleCount,
            origin: { x: randomInRange(0.10, 0.30), y: Math.random() * 0.2 },
            colors: palette
        }));
        confetti(Object.assign({}, defaults, {
            particleCount,
            origin: { x: randomInRange(0.70, 0.90), y: Math.random() * 0.2 },
            colors: palette
        }));
    }, 260);
}

function sparkleBurst(x, y) {
    // quick mini-burst using the existing cursor canvas by toggling warpSpeed briefly
    warpSpeed = true;
    setTimeout(() => { warpSpeed = false; }, 900);
}

function createHearts() {
    setInterval(() => {
        const heart = document.createElement('div');
        heart.classList.add('heart');
        heart.style.setProperty('--left', Math.random() * 100 + 'vw');
        const duration = Math.random() * 3 + 4;
        heart.style.setProperty('--duration', duration + 's');
        heart.style.setProperty('--scale', Math.random() * 0.5 + 0.55);

        document.body.appendChild(heart);
        setTimeout(() => heart.remove(), duration * 1000);
    }, 360);
}

function initCursorEffect() {
    const canvas = document.getElementById('cursorCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext && canvas.getContext('2d');
    if (!ctx) return;

    function resizeCanvas() {
        const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
        canvas.style.width = window.innerWidth + 'px';
        canvas.style.height = window.innerHeight + 'px';
        canvas.width = Math.floor(window.innerWidth * dpr);
        canvas.height = Math.floor(window.innerHeight * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const particles = [];
    let lastMoveTs = 0;

    function spawnAt(x, y, amount = 4) {
        lastPointer = { x, y };
        const now = performance.now();
        if (now - lastMoveTs < 6) return;
        lastMoveTs = now;

        for (let i = 0; i < amount; i++) {
            particles.push({
                x,
                y,
                vx: (Math.random() - 0.5) * 2.8,
                vy: (Math.random() - 0.5) * 2.8 - 0.8,
                life: 1,
                size: Math.random() * 4 + 1.2,
                color: `hsl(${Math.random() * 40 + 300}, 100%, 78%)`
            });
        }
        if (particles.length > 700) particles.splice(0, particles.length - 700);
    }

    // pointer (best)
    window.addEventListener('pointermove', (e) => {
        if (e.isPrimary === false) return;
        spawnAt(e.clientX, e.clientY, 4);
    }, { passive: true });

    // fallback mouse
    window.addEventListener('mousemove', (e) => {
        spawnAt(e.clientX, e.clientY, 4);
    }, { passive: true });

    // fallback touch
    window.addEventListener('touchmove', (e) => {
        const t = e.touches && e.touches[0];
        if (!t) return;
        spawnAt(t.clientX, t.clientY, 5);
    }, { passive: true });

    window.addEventListener('pointerdown', (e) => {
        if (e.isPrimary === false) return;
        for (let i = 0; i < 10; i++) spawnAt(e.clientX, e.clientY, 6);
    }, { passive: true });

    function render() {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

        // Princess wand cursor (simple, cute, lightweight)
        if (princessMode) {
            const x = lastPointer.x;
            const y = lastPointer.y;
            ctx.save();
            ctx.globalAlpha = 0.95;
            ctx.translate(x + 10, y + 10);
            ctx.rotate(-0.55);

            // wand stick
            ctx.lineWidth = 3;
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
            ctx.shadowBlur = 14;
            ctx.shadowColor = 'rgba(255, 180, 220, 0.35)';
            ctx.beginPath();
            ctx.moveTo(-14, 12);
            ctx.lineTo(18, 12);
            ctx.stroke();

            // wand tip star
            const sx = 20, sy = 12;
            ctx.fillStyle = 'rgba(255, 210, 240, 0.95)';
            ctx.shadowBlur = 18;
            ctx.shadowColor = 'rgba(210, 180, 255, 0.35)';
            ctx.beginPath();
            for (let i = 0; i < 5; i++) {
                const a = (Math.PI * 2 * i) / 5 - Math.PI / 2;
                const r1 = 6, r2 = 2.6;
                ctx.lineTo(sx + Math.cos(a) * r1, sy + Math.sin(a) * r1);
                ctx.lineTo(sx + Math.cos(a + Math.PI / 5) * r2, sy + Math.sin(a + Math.PI / 5) * r2);
            }
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }

        if (warpSpeed) {
            for (let i = 0; i < 6; i++) {
                const angle = Math.random() * Math.PI * 2;
                const speed = Math.random() * 9 + 4;
                particles.push({
                    x: window.innerWidth / 2,
                    y: window.innerHeight / 2,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    life: 1,
                    size: Math.random() * 6 + 2,
                    color: `hsl(${Math.random() * 60 + 290}, 100%, 76%)`
                });
            }
        }

        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            let alpha = p.life;
            if (alpha < 0) alpha = 0;
            if (alpha > 1) alpha = 1;

            ctx.globalAlpha = alpha;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.shadowBlur = p.size * 2.2;
            ctx.shadowColor = p.color;
            ctx.fill();

            p.x += p.vx;
            p.y += p.vy;
            p.life -= 0.025;

            if (p.life <= 0) particles.splice(i, 1);
        }
        ctx.globalAlpha = 1;

        requestAnimationFrame(render);
    }
    render();
}

function startButterflies() {
    const layer = document.createElement('div');
    layer.className = 'butterfly-layer';
    document.body.appendChild(layer);

    function spawnButterfly() {
        const b = document.createElement('div');
        b.className = 'butterfly';
        const top = Math.random() * 60 + 10; // 10vh - 70vh
        b.style.top = top + 'vh';
        b.style.setProperty('--flyDur', (Math.random() * 6 + 12).toFixed(1) + 's');
        b.style.opacity = (Math.random() * 0.25 + 0.7).toFixed(2);
        layer.appendChild(b);
        setTimeout(() => b.remove(), 18000);
    }

    // Start with a few
    for (let i = 0; i < 4; i++) setTimeout(spawnButterfly, i * 450);
    setInterval(spawnButterfly, 1100);
}

function showPrincessCertificate() {
    const cert = document.getElementById('certificate');
    if (!cert) return;
    cert.classList.remove('hidden');
    sparkleBurst(window.innerWidth / 2, window.innerHeight / 2);
    playCuteChime('ok');
}

// Quiz Logic
window.wrongAnswer = function (btn) {
    btn.classList.add('shake');
    playCuteChime('no');
    setTimeout(() => {
        btn.classList.remove('shake');
    }, 400);
}

// "No" button runs away when moused over!
window.runAway = function (btn) {
    const x = (Math.random() > 0.5 ? 1 : -1) * (Math.random() * 150 + 80);
    const y = (Math.random() > 0.5 ? 1 : -1) * (Math.random() * 100 + 60);
    btn.style.transform = `translate(${x}px, ${y}px) scale(0.9)`;
}

window.nextQuestion = function (currentIndex, btn) {
    const currentSlide = document.getElementById(`q${currentIndex}`);
    const nextSlide = document.getElementById(`q${currentIndex + 1}`);
    const quizContainer = document.getElementById('quizContainer');
    const orbExpansion = document.getElementById('orbExpansion');
    const content = document.getElementById('content');
    const hearts = document.querySelectorAll('#progressHearts .pheart');

    // Highlight correct button
    if (btn) {
        btn.classList.add('success');
    }
    playCuteChime('ok');

    // update progress hearts
    if (hearts && hearts.length) {
        hearts.forEach((h, i) => h.classList.toggle('active', i <= Math.min(hearts.length - 1, currentIndex)));
    }

    setTimeout(() => {
        currentSlide.classList.remove('active');

        setTimeout(() => {
            if (nextSlide) {
                nextSlide.classList.add('active');
            } else {
                // Done with all questions! Trigger the surprise immediately.
                quizContainer.classList.add('hidden');
                orbExpansion.classList.add('explode');
                content.classList.add('show');

                // Stop floating dolls during celebration
                document.querySelectorAll('.doll').forEach(el => el.style.display = 'none');

                setTimeout(() => {
                    warpSpeed = true;
                    fireConfetti();
                }, 800);

                createHearts();
                princessMode = true;
                setTimeout(() => showPrincessCertificate(), 3200);
            }
        }, 600);
    }, 800);
}

// Visual Effects
document.addEventListener('DOMContentLoaded', () => {
    generateStars();
    initCursorEffect(); // Sparkle cursor!
    createDolls(); // Consoling Teddy Bears
    startButterflies();
    const orbExpansion = document.getElementById('orbExpansion');
    const content = document.getElementById('content');

    const replayBtn = document.getElementById('replayBtn');
    const copyBtn = document.getElementById('copyBtn');
    const closeCertificateBtn = document.getElementById('closeCertificateBtn');
    const replayCertificateBtn = document.getElementById('replayCertificateBtn');

    if (replayBtn) {
        replayBtn.addEventListener('click', () => {
            fireConfetti();
            sparkleBurst(window.innerWidth / 2, window.innerHeight / 2);
            playCuteChime('ok');
        });
    }

    if (copyBtn) {
        copyBtn.addEventListener('click', async () => {
            const text = Array.from(document.querySelectorAll('#content .text-body p'))
                .map(p => p.textContent || '')
                .join('\n');
            try {
                await navigator.clipboard.writeText(text.trim());
                copyBtn.textContent = 'Copied! 💖';
                setTimeout(() => (copyBtn.textContent = 'Copy Message 💌'), 1400);
            } catch {
                copyBtn.textContent = 'Copy not allowed';
                setTimeout(() => (copyBtn.textContent = 'Copy Message 💌'), 1400);
            }
        });
    }

    if (closeCertificateBtn) {
        closeCertificateBtn.addEventListener('click', () => {
            const cert = document.getElementById('certificate');
            if (cert) cert.classList.add('hidden');
            playCuteChime('ok');
        });
    }

    if (replayCertificateBtn) {
        replayCertificateBtn.addEventListener('click', () => {
            fireConfetti();
            sparkleBurst(window.innerWidth / 2, window.innerHeight / 2);
            playCuteChime('ok');
        });
    }

    function generateStars() {
        const stars = document.getElementById('stars');
        const count = 150;
        for (let i = 0; i < count; i++) {
            const star = document.createElement('div');
            star.style.position = 'absolute';
            star.style.left = Math.random() * 100 + 'vw';
            star.style.top = Math.random() * 100 + 'vh';
            star.style.width = Math.random() * 3 + 'px';
            star.style.height = star.style.width;
            star.style.backgroundColor = '#fff';
            star.style.borderRadius = '50%';
            star.style.opacity = Math.random();
            star.style.boxShadow = `0 0 ${Math.random() * 10}px #fff`;

            star.style.transition = 'opacity 2s';
            setInterval(() => {
                star.style.opacity = Math.random();
            }, Math.random() * 3000 + 2000);

            stars.appendChild(star);
        }
    }

    function createDolls() {
        const interval = setInterval(() => {
            // Stop generating if quiz is done
            if (document.getElementById('quizContainer').classList.contains('hidden')) {
                clearInterval(interval);
                return;
            }
            const doll = document.createElement('div');
            doll.classList.add('doll');
            const dolls = ['🧸', '🥺', '💐', '💕'];
            doll.innerText = dolls[Math.floor(Math.random() * dolls.length)];

            doll.style.setProperty('--left', Math.random() * 100 + 'vw');
            const duration = Math.random() * 4 + 6;
            doll.style.setProperty('--duration', duration + 's');

            document.body.appendChild(doll);
            setTimeout(() => doll.remove(), duration * 1000);
        }, 800);
    }

});
