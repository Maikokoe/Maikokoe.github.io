const entryScreen = document.getElementById('entryScreen');
const mainContent = document.getElementById('mainContent');
const mainBtn = document.getElementById('mainBtn');
const audioPlayer = document.getElementById('audioPlayer');
const visualizer = document.getElementById('visualizer');
const overlay = document.querySelector('.overlay');

let isPlaying = false;
let hasEntered = false;
let audioContext = null;
let analyser = null;
let animationId = null;
let dataArray = null;

// Initialize Audio Visualizer
function initVisualizer() {
    if (!audioContext) {
        try {
            audioContext = new (window.AudioContext || window.webkitAudioContext)();
            analyser = audioContext.createAnalyser();
            analyser.fftSize = 256;
            
            if (audioContext.createMediaElementAudioSource && audioPlayer) {
                const source = audioContext.createMediaElementAudioSource(audioPlayer);
                source.connect(analyser);
                analyser.connect(audioContext.destination);
            }
            
            dataArray = new Uint8Array(analyser.frequencyBinCount);
        } catch (e) {
            console.error('Visualizer init error:', e);
            return false;
        }
    }
    
    if (audioContext && audioContext.state === 'suspended') {
        audioContext.resume().catch(e => console.error('Resume failed:', e));
    }
    
    return true;
}

// Draw Visualizer - Interactive animated background
function drawVisualizer() {
    const canvas = visualizer;
    const ctx = canvas.getContext('2d');
    
    analyser.getByteFrequencyData(dataArray);
    
    // Clear with light fade
    ctx.fillStyle = 'rgba(15, 15, 30, 0.02)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Get average frequency for overall intensity
    const avgFreq = dataArray.reduce((a, b) => a + b) / dataArray.length / 255;
    
    // Apply camera shake on beat
    if (avgFreq > 0.6) {
        const shakeX = (Math.random() - 0.5) * 8;
        const shakeY = (Math.random() - 0.5) * 8;
        canvas.style.transform = `translate(${shakeX}px, ${shakeY}px)`;
    } else {
        canvas.style.transform = 'translate(0, 0)';
    }
    
    // Get avatar position
    const avatarEl = document.getElementById('avatarCircle');
    let centerX = canvas.width / 2;
    let centerY = canvas.height / 2;
    
    if (avatarEl) {
        const rect = avatarEl.getBoundingClientRect();
        centerX = rect.left + rect.width / 2;
        centerY = rect.top + rect.height / 2;
    }
    
    const time = Date.now() / 1000;
    
    // Interactive moving particles/sparkles
    for (let i = 0; i < 15; i++) {
        const angle = (i / 15) * Math.PI * 2 + time;
        const distance = 100 + Math.sin(time + i) * 150 + avgFreq * 100;
        const x = centerX + Math.cos(angle) * distance;
        const y = centerY + Math.sin(angle) * distance;
        
        const size = Math.max(0.5, 1.5 + Math.sin(time * 3 + i) * 1);
        const hue = (i * 24 + time * 50) % 360;
        
        ctx.fillStyle = `hsla(${hue}, 100%, 60%, ${0.5 + avgFreq * 0.3})`;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
    }
    
    // Flowing wave background
    ctx.strokeStyle = `hsla(${(time * 20) % 360}, 100%, 50%, ${0.15 + avgFreq * 0.2})`;
    ctx.lineWidth = 1;
    
    for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        for (let x = 0; x < canvas.width; x += 50) {
            const y = centerY + Math.sin(x / 150 + time * 2 + i) * 80 + i * 40;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.stroke();
    }
    
    animationId = requestAnimationFrame(drawVisualizer);
}

function stopVisualizer() {
    if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }
    
    // Clear canvas if it exists
    if (visualizer) {
        const ctx = visualizer.getContext('2d');
        ctx.clearRect(0, 0, visualizer.width, visualizer.height);
        visualizer.classList.remove('active');
    }
    
    if (overlay) {
        overlay.classList.remove('behind-visualizer');
    }
}

// Resize canvas on window resize
window.addEventListener('resize', () => {
    if (visualizer) {
        visualizer.width = window.innerWidth;
        visualizer.height = window.innerHeight;
    }
});

// Set initial canvas size
if (visualizer) {
    visualizer.width = window.innerWidth;
    visualizer.height = window.innerHeight;
}

// Mouse movement for reactive patterns
document.addEventListener('mousemove', (e) => {
    const circles = document.querySelectorAll('.reactive-circle');
    circles.forEach(circle => {
        const rect = circle.getBoundingClientRect();
        const circleX = rect.left + rect.width / 2;
        const circleY = rect.top + rect.height / 2;
        
        const angle = Math.atan2(e.clientY - circleY, e.clientX - circleX);
        const distance = Math.hypot(e.clientX - circleX, e.clientY - circleY);
        const move = Math.max(0, 50 - distance / 10);
        
        circle.style.transform = `translate(${Math.cos(angle) * move}px, ${Math.sin(angle) * move}px)`;
    });
});

// Enter & Play
if (mainBtn) {
    mainBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        createSparks();
        
        if (!hasEntered) {
            // First click: Enter the site
            hasEntered = true;
            
            // Auto-play audio
            const audio = document.getElementById('audioPlayer');
            if (audio) {
                audio.play().catch(() => console.log('Audio autoplay blocked'));
            }
            
            // Hide entry and show content
            if (entryScreen) {
                entryScreen.classList.add('hidden');
            }
            if (mainContent) {
                mainContent.classList.remove('blurred');
                mainContent.classList.add('unblurred');
            }
        }
        
        // Play/pause music
        if (audioPlayer) {
            try {
                await audioPlayer.play();
                if (mainBtn) mainBtn.classList.add('playing');
                isPlaying = true;
            } catch (err) {
                console.log('Audio play failed:', err);
            }
        }
    });
}

// Stop visualizer when audio ends
audioPlayer.addEventListener('ended', () => {
    mainBtn.classList.remove('playing');
    stopVisualizer();
    isPlaying = false;
});

// Update time display
audioPlayer.addEventListener('timeupdate', () => {
    const timeDisplay = document.getElementById('timeDisplay');
    if (timeDisplay) {
        const minutes = Math.floor(audioPlayer.currentTime / 60);
        const seconds = Math.floor(audioPlayer.currentTime % 60);
        timeDisplay.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }
});

// Generate animated vine paths from avatar
function generateVines() {
    const svgElement = document.querySelector('.vine-decoration');
    const vinePaths = document.getElementById('vinePaths');
    if (!vinePaths) return;
    
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;
    
    // Create main vine branches spreading from center
    const vineCount = 5;
    const vineSegments = 8;
    
    for (let v = 0; v < vineCount; v++) {
        const angle = (v / vineCount) * Math.PI * 2;
        let pathData = `M ${centerX} ${centerY}`;
        
        for (let s = 0; s < vineSegments; s++) {
            const progress = (s + 1) / vineSegments;
            const distance = 100 + progress * 400 + Math.sin(v + progress) * 50;
            const disturbance = Math.sin(v * 2 + progress * 5) * 80;
            
            const x = centerX + Math.cos(angle + disturbance * 0.01) * distance;
            const y = centerY + Math.sin(angle + disturbance * 0.01) * distance;
            
            pathData += ` Q ${centerX + Math.cos(angle) * (distance - 50)} ${centerY + Math.sin(angle) * (distance - 50)}, ${x} ${y}`;
        }
        
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', pathData);
        path.setAttribute('class', `vine-path vine-${v}`);
        path.setAttribute('style', `--delay: ${v * 0.15}s`);
        vinePaths.appendChild(path);
    }
    
    // Add decorative leaves along paths
    for (let l = 0; l < 15; l++) {
        const angle = Math.random() * Math.PI * 2;
        const distance = 150 + Math.random() * 350;
        const x = centerX + Math.cos(angle) * distance;
        const y = centerY + Math.sin(angle) * distance;
        
        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle.setAttribute('cx', x);
        circle.setAttribute('cy', y);
        circle.setAttribute('r', 2 + Math.random() * 3);
        circle.setAttribute('fill', '#00ff00');
        circle.setAttribute('opacity', 0.6);
        circle.setAttribute('class', `vine-leaf vine-leaf-${l}`);
        vinePaths.appendChild(circle);
    }
}

// Generate Nanobuttons
function generateNanobuttons() {
    const grid = document.getElementById('nanobuttonGrid');
    if (!grid) return;
    
    const catSymbols = ['🐱', '😺', '😸', '😹', '😻', '😼', '😽', '😾', '😿', '🙀'];
    const buttonCount = 250;
    
    for (let i = 0; i < 200; i++) {
        const button = document.createElement('div');
        button.className = 'nanobutton';
        button.style.setProperty('--index', i);
        
        const symbol = catSymbols[Math.floor(Math.random() * catSymbols.length)];
        button.textContent = symbol;
        
        button.addEventListener('click', (e) => {
            e.stopPropagation();
            button.classList.add('active');
            setTimeout(() => button.classList.remove('active'), 300);
            
            const newSymbol = catSymbols[Math.floor(Math.random() * catSymbols.length)];
            button.textContent = newSymbol;
        });
        
        button.addEventListener('mouseenter', () => {
            const symbols = catSymbols.filter(s => s !== button.textContent);
            button.textContent = symbols[Math.floor(Math.random() * symbols.length)];
        });
        
        grid.appendChild(button);
    }
}

// Initialize on content load
document.addEventListener('DOMContentLoaded', () => {
    generateNanobuttons();
});

// Create sparks and flares effect
function createSparks() {
    const container = document.querySelector('.sparks-container');
    if (!container) return;
    
    const sparkCount = 12;
    const colors = ['spark-flare', 'spark-flare-purple', 'spark-flare-cyan'];
    
    for (let i = 0; i < sparkCount; i++) {
        const spark = document.createElement('div');
        const colorClass = colors[Math.floor(Math.random() * colors.length)];
        spark.className = `spark ${colorClass}`;
        
        const angle = (i / sparkCount) * Math.PI * 2;
        const distance = 80 + Math.random() * 60;
        const tx = Math.cos(angle) * distance;
        const ty = Math.sin(angle) * distance;
        
        spark.style.setProperty('--tx', `${tx}px`);
        spark.style.setProperty('--ty', `${ty}px`);
        spark.style.left = '50%';
        spark.style.top = '50%';
        spark.style.transform = 'translate(-50%, -50%)';
        
        container.appendChild(spark);
        
        setTimeout(() => spark.remove(), 1000);
    }
    
    // Add flare lines radiating outward
    for (let i = 0; i < 6; i++) {
        const line = document.createElement('div');
        line.className = 'spark-line';
        
        const angle = (i / 6) * Math.PI * 2;
        const rotation = (angle * 180) / Math.PI;
        
        line.style.width = '60px';
        line.style.height = '2px';
        line.style.left = '50%';
        line.style.top = '50%';
        line.style.transformOrigin = 'left center';
        line.style.transform = `translate(-50%, -50%) rotate(${rotation}deg)`;
        
        container.appendChild(line);
        
        setTimeout(() => line.remove(), 700);
    }
}

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

// Staggered animations for cards
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.animation = 'slideUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards';
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

// Observe cards
document.querySelectorAll('.card, .feature-card, .link-item').forEach((el, index) => {
    el.style.opacity = '0';
    el.style.animationDelay = `${index * 0.1}s`;
    observer.observe(el);
});

// Avatar Upload Handler
const avatarUpload = document.getElementById('avatarUpload');
const uploadBtn = document.getElementById('uploadBtn');
const avatarCircle = document.getElementById('avatarCircle');

if (uploadBtn) {
    uploadBtn.addEventListener('click', () => {
        if (avatarUpload) avatarUpload.click();
    });
}

if (avatarCircle) {
    avatarCircle.addEventListener('click', () => {
        if (avatarUpload) avatarUpload.click();
    });
}

if (avatarUpload) {
    avatarUpload.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file && file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const imageData = event.target.result;
                localStorage.setItem('koemiAvatar', imageData);
                if (avatarCircle) {
                    avatarCircle.style.backgroundImage = `url('${imageData}')`;
                }
            };
            reader.readAsDataURL(file);
        }
    });
}

// Load saved avatar on page load
function setupAvatar() {
    const savedAvatar = localStorage.getItem('koemiAvatar');
    if (savedAvatar && avatarCircle) {
        avatarCircle.style.backgroundImage = `url('${savedAvatar}')`;
    }
}

document.addEventListener('DOMContentLoaded', setupAvatar);
