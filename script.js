/* -------------------------------------------------------------
 * IQ Navigator - Interactive UI & Effects Script
 * Custom Cursor, Trail Canvas, and Interactive Bento Elements
 * ------------------------------------------------------------- */

document.addEventListener('DOMContentLoaded', () => {
    // ---------------------------------------------------------
    // 1. Core Mouse Tracking & Custom Cursor
    // ---------------------------------------------------------
    const customCursor = document.getElementById('custom-cursor');
    const customCursorDot = document.getElementById('custom-cursor-dot');
    const trailCanvas = document.getElementById('cursor-trail-canvas');
    const trailCtx = trailCanvas.getContext('2d');

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    let dotX = mouseX;
    let dotY = mouseY;
    
    // Trail tracking points
    const trailPoints = [];
    const maxTrailLength = 22;

    // Enforce left/top positioning for transform translations
    customCursor.style.left = '0px';
    customCursor.style.top = '0px';
    customCursorDot.style.left = '0px';
    customCursorDot.style.top = '0px';

    // Resize trail canvas
    function resizeTrailCanvas() {
        trailCanvas.width = window.innerWidth;
        trailCanvas.height = window.innerHeight;
    }
    resizeTrailCanvas();
    window.addEventListener('resize', resizeTrailCanvas);

    // Track mouse coordinates
    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    // Handle touch movements for tablets
    window.addEventListener('touchmove', (e) => {
        if (e.touches.length > 0) {
            mouseX = e.touches[0].clientX;
            mouseY = e.touches[0].clientY;
        }
    }, { passive: true });

    // ---------------------------------------------------------
    // 2. Interactive Cursor Hover States
    // ---------------------------------------------------------
    const hoverElements = document.querySelectorAll(
        'a, button, .bento-card, .nav-item, .path-node, .stack-card, .social-icon, .explore-btn, .demo-btn, #logo-link'
    );

    hoverElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
            customCursor.classList.add('hovering');
            customCursorDot.classList.add('hovering');
        });
        el.addEventListener('mouseleave', () => {
            customCursor.classList.remove('hovering');
            customCursorDot.classList.remove('hovering');
        });
    });

    // ---------------------------------------------------------
    // 3. Constellation Background Particle System
    // ---------------------------------------------------------
    const constCanvas = document.getElementById('constellation-canvas');
    const constCtx = constCanvas.getContext('2d');
    
    let particles = [];
    const particleCount = Math.min(65, Math.floor((window.innerWidth * window.innerHeight) / 25000)); // Density-based particle count
    const connectionDist = 110;
    const mouseConnectionDist = 160;

    function resizeConstCanvas() {
        constCanvas.width = window.innerWidth;
        constCanvas.height = window.innerHeight;
        initParticles();
    }

    class Particle {
        constructor() {
            this.x = Math.random() * constCanvas.width;
            this.y = Math.random() * constCanvas.height;
            this.vx = (Math.random() - 0.5) * 0.35; // Slow ambient drift
            this.vy = (Math.random() - 0.5) * 0.35;
            this.radius = Math.random() * 1.5 + 1;
            this.color = Math.random() > 0.85 ? '#FF7A00' : '#00F0FF'; // High-fidelity blue & orange distribution
            this.alpha = Math.random() * 0.5 + 0.2;
        }

        update() {
            this.x += this.vx;
            this.y += this.vy;

            // Bounce off edges with margin
            if (this.x < 0 || this.x > constCanvas.width) this.vx *= -1;
            if (this.y < 0 || this.y > constCanvas.height) this.vy *= -1;
        }

        draw() {
            constCtx.beginPath();
            constCtx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            constCtx.fillStyle = this.color;
            constCtx.globalAlpha = this.alpha;
            constCtx.fill();
        }
    }

    function initParticles() {
        particles = [];
        for (let i = 0; i < particleCount; i++) {
            particles.push(new Particle());
        }
    }

    resizeConstCanvas();
    window.addEventListener('resize', resizeConstCanvas);

    // ---------------------------------------------------------
    // 4. Main Animation & Render Loop
    // ---------------------------------------------------------
    function animate() {
        // A. Update custom cursor position using lerp (linear interpolation)
        // Ring tracks with lag for organic weight feel
        ringX += (mouseX - ringX) * 0.14;
        ringY += (mouseY - ringY) * 0.14;
        
        // Dot tracks faster for high responsiveness
        dotX += (mouseX - dotX) * 0.32;
        dotY += (mouseY - dotY) * 0.32;

        customCursor.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
        customCursorDot.style.transform = `translate3d(${dotX}px, ${dotY}px, 0) translate(-50%, -50%)`;

        // B. Render Cursor Trajectory Line Trail
        trailCtx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);
        
        trailPoints.push({ x: mouseX, y: mouseY });
        if (trailPoints.length > maxTrailLength) {
            trailPoints.shift();
        }

        if (trailPoints.length > 1) {
            // Draw segments with fading opacity and size
            for (let i = 1; i < trailPoints.length; i++) {
                trailCtx.beginPath();
                trailCtx.moveTo(trailPoints[i - 1].x, trailPoints[i - 1].y);
                trailCtx.lineTo(trailPoints[i].x, trailPoints[i].y);
                
                const factor = i / trailPoints.length;
                const opacity = factor * 0.35;
                const width = factor * 3.5;
                
                // Neon glow line trail
                trailCtx.strokeStyle = `rgba(255, 122, 0, ${opacity})`;
                trailCtx.lineWidth = width;
                trailCtx.lineCap = 'round';
                trailCtx.lineJoin = 'round';
                trailCtx.stroke();
            }
        }

        // C. Render Constellation Background
        constCtx.clearRect(0, 0, constCanvas.width, constCanvas.height);
        
        // Draw connections
        for (let i = 0; i < particles.length; i++) {
            const p1 = particles[i];
            p1.update();
            p1.draw();

            // Connect particles to each other
            for (let j = i + 1; j < particles.length; j++) {
                const p2 = particles[j];
                const dx = p1.x - p2.x;
                const dy = p1.y - p2.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < connectionDist) {
                    const alpha = (1 - dist / connectionDist) * 0.15;
                    constCtx.beginPath();
                    constCtx.moveTo(p1.x, p1.y);
                    constCtx.lineTo(p2.x, p2.y);
                    // Blue-ish grid network lines
                    constCtx.strokeStyle = `rgba(0, 240, 255, ${alpha})`;
                    constCtx.lineWidth = 0.8;
                    constCtx.stroke();
                }
            }

            // Connect particles to mouse cursor dynamically
            const mdx = p1.x - mouseX;
            const mdy = p1.y - mouseY;
            const mDist = Math.sqrt(mdx * mdx + mdy * mdy);

            if (mDist < mouseConnectionDist) {
                const alpha = (1 - mDist / mouseConnectionDist) * 0.25;
                constCtx.beginPath();
                constCtx.moveTo(p1.x, p1.y);
                constCtx.lineTo(mouseX, mouseY);
                // Electric blue cursor pull lines
                constCtx.strokeStyle = `rgba(0, 240, 255, ${alpha})`;
                constCtx.lineWidth = 1.0;
                constCtx.stroke();
            }
        }

        requestAnimationFrame(animate);
    }
    
    // Fire up animation
    requestAnimationFrame(animate);


    // ---------------------------------------------------------
    // 5. Interactive Curriculum Nodes
    // ---------------------------------------------------------
    const pathNodes = document.querySelectorAll('.path-node');
    
    pathNodes.forEach(node => {
        node.addEventListener('click', () => {
            pathNodes.forEach(n => n.classList.remove('active'));
            node.classList.add('active');
            
            // Subtle sound click simulation / animation kick
            const dot = node.querySelector('.node-dot');
            dot.style.transform = 'scale(1.5)';
            setTimeout(() => {
                dot.style.transform = 'none';
            }, 200);
        });
    });


    // ---------------------------------------------------------
    // 6. Interactive Certificate Stack Click Navigation
    // ---------------------------------------------------------
    const stackCards = document.querySelectorAll('.stack-card');
    
    stackCards.forEach(card => {
        card.addEventListener('click', (e) => {
            // Bring clicked certificate to top of visual hierarchy
            stackCards.forEach(c => {
                c.style.zIndex = '1';
                c.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                c.style.boxShadow = '0 10px 25px rgba(0,0,0,0.3)';
            });

            card.style.zIndex = '10';
            if (card.classList.contains('card-top')) {
                card.style.borderColor = 'rgba(255, 122, 0, 0.4)';
                card.style.boxShadow = '0 15px 30px rgba(255, 122, 0, 0.25)';
            } else {
                card.style.borderColor = 'rgba(0, 240, 255, 0.4)';
                card.style.boxShadow = '0 15px 30px rgba(0, 240, 255, 0.25)';
            }

            // Small dynamic scale effect
            card.style.transform += ' scale(1.08)';
            setTimeout(() => {
                // Restore relative rotations
                if (card.classList.contains('card-top')) {
                    card.style.transform = 'rotate(10deg) translate(20px, 0)';
                } else if (card.classList.contains('card-middle')) {
                    card.style.transform = 'rotate(0deg) translate(0, 0)';
                } else if (card.classList.contains('card-bottom')) {
                    card.style.transform = 'rotate(-10deg) translate(-20px, 0)';
                }
            }, 300);
        });
    });
});
