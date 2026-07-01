document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initFireworks();
    initMessagePage();
    initContactPage();
});

/* Navigation */
function initNavigation() {
    const navLinks = document.querySelectorAll('.nav-links a');
    const sections = document.querySelectorAll('.section');
    const toggle = document.querySelector('.nav-toggle');
    const navList = document.querySelector('.nav-links');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href').slice(1);
            showSection(targetId);
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            if (navList.classList.contains('open')) {
                navList.classList.remove('open');
            }
        });
    });

    toggle.addEventListener('click', () => {
        navList.classList.toggle('open');
    });

    // Allow direct hash links to work on first load
    const initialHash = window.location.hash.slice(1) || 'home';
    showSection(initialHash);
    navLinks.forEach(link => {
        if (link.getAttribute('href') === '#' + initialHash) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });

    window.addEventListener('hashchange', () => {
        const hash = window.location.hash.slice(1) || 'home';
        showSection(hash);
        navLinks.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === '#' + hash);
        });
    });
}

function showSection(id) {
    const sections = document.querySelectorAll('.section');
    sections.forEach(section => {
        if (section.id === id) {
            section.classList.add('active');
        } else {
            section.classList.remove('active');
        }
    });
}

/* Fireworks */
function initFireworks() {
    const canvas = document.getElementById('fireworks-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let width, height;
    let particles = [];
    let fireworks = [];
    let lastLaunch = 0;
    let running = true;

    function resize() {
        const hero = canvas.parentElement;
        width = hero.clientWidth;
        height = hero.clientHeight;
        canvas.width = width;
        canvas.height = height;
    }

    window.addEventListener('resize', resize);
    resize();

    function launchFirework() {
        const x = Math.random() * width * 0.8 + width * 0.1;
        const targetY = Math.random() * height * 0.4 + height * 0.1;
        const color = randomColor();
        fireworks.push({
            x: x,
            y: height,
            targetY: targetY,
            vx: (Math.random() - 0.5) * 2,
            vy: -(Math.random() * 4 + 8),
            color: color,
            trail: []
        });
    }

    function randomColor() {
        const colors = ['#f4c430', '#ff6f91', '#9c27b0', '#00e5ff', '#76ff03', '#ff5252', '#ffd740'];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    function createExplosion(x, y, color) {
        const count = 40 + Math.random() * 30;
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 4 + 2;
            particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 1,
                decay: Math.random() * 0.02 + 0.01,
                color: color,
                gravity: 0.08
            });
        }
    }

    function update(now) {
        if (!running) return;
        ctx.clearRect(0, 0, width, height);

        if (now - lastLaunch > 700 + Math.random() * 600) {
            launchFirework();
            lastLaunch = now;
        }

        for (let i = fireworks.length - 1; i >= 0; i--) {
            const fw = fireworks[i];
            fw.trail.push({ x: fw.x, y: fw.y });
            if (fw.trail.length > 10) fw.trail.shift();
            fw.x += fw.vx;
            fw.y += fw.vy;
            fw.vy += 0.18;

            // Draw trail
            ctx.beginPath();
            for (let j = 0; j < fw.trail.length; j++) {
                const t = fw.trail[j];
                ctx.lineTo(t.x, t.y);
            }
            ctx.strokeStyle = fw.color;
            ctx.lineWidth = 2;
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(fw.x, fw.y, 3, 0, Math.PI * 2);
            ctx.fillStyle = fw.color;
            ctx.fill();

            if (fw.vy >= 0 || fw.y <= fw.targetY) {
                createExplosion(fw.x, fw.y, fw.color);
                fireworks.splice(i, 1);
            }
        }

        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vy += p.gravity;
            p.life -= p.decay;

            if (p.life <= 0) {
                particles.splice(i, 1);
                continue;
            }

            ctx.globalAlpha = p.life;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.fill();
            ctx.globalAlpha = 1;
        }

        requestAnimationFrame(update);
    }

    requestAnimationFrame(update);

    // Pause when home section is not visible to save resources
    const homeSection = document.getElementById('home');
    const observer = new MutationObserver(() => {
        running = homeSection.classList.contains('active');
        if (running) {
            lastLaunch = performance.now();
            requestAnimationFrame(update);
        }
    });
    observer.observe(homeSection, { attributes: true, attributeFilter: ['class'] });
}

/* Message text-to-speech */
function initMessagePage() {
    const btn = document.getElementById('send-message-btn');
    const nameInput = document.getElementById('sender-name');
    const messageInput = document.getElementById('birthday-message');
    const status = document.getElementById('message-status');

    btn.addEventListener('click', () => {
        const name = nameInput.value.trim();
        const message = messageInput.value.trim();

        if (!message) {
            status.textContent = 'Please write a message first.';
            status.className = 'status error';
            return;
        }

        const fullText = name
            ? `Message from ${name}. ${message}`
            : message;

        if (!('speechSynthesis' in window)) {
            status.textContent = 'Sorry, text-to-speech is not supported in this browser.';
            status.className = 'status error';
            return;
        }

        // Cancel any speech currently in progress
        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(fullText);
        utterance.rate = 0.95;
        utterance.pitch = 1.05;
        utterance.volume = 1;

        // Try to pick a friendly voice; voices may load asynchronously
        function setVoice() {
            const voices = window.speechSynthesis.getVoices();
            const preferredVoice = voices.find(v => v.lang === 'en-GB') || voices.find(v => v.lang.startsWith('en'));
            if (preferredVoice) {
                utterance.voice = preferredVoice;
            }
        }
        setVoice();
        if (!utterance.voice) {
            window.speechSynthesis.addEventListener('voiceschanged', setVoice, { once: true });
        }

        utterance.onstart = () => {
            status.textContent = 'Reading message aloud...';
            status.className = 'status';
        };

        utterance.onend = () => {
            status.textContent = 'Message sent and read aloud!';
            status.className = 'status success';
        };

        utterance.onerror = (e) => {
            status.textContent = 'Could not read aloud: ' + e.error;
            status.className = 'status error';
        };

        window.speechSynthesis.speak(utterance);
    });
}

/* Contact form */
function initContactPage() {
    const btn = document.getElementById('contact-btn');
    const nameInput = document.getElementById('contact-name');
    const emailInput = document.getElementById('contact-email');
    const noteInput = document.getElementById('contact-note');
    const status = document.getElementById('contact-status');

    btn.addEventListener('click', () => {
        const name = nameInput.value.trim();
        const email = emailInput.value.trim();
        const note = noteInput.value.trim();

        if (!name || !email || !note) {
            status.textContent = 'Please fill in all fields.';
            status.className = 'status error';
            return;
        }

        status.textContent = 'Thanks! Your note has been sent to the party crew.';
        status.className = 'status success';
        nameInput.value = '';
        emailInput.value = '';
        noteInput.value = '';
    });
}
