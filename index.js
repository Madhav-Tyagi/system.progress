const particlesContainer = document.getElementById('particles');
        for (let i = 0; i < 30; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.left = Math.random() * 100 + '%';
            particle.style.animationDelay = Math.random() * 15 + 's';
            particle.style.animationDuration = (10 + Math.random() * 10) + 's';
            particlesContainer.appendChild(particle);
        }

        let glitchTimeout;
        function triggerUpsideDown() {
            document.body.classList.add('upside-down');
            document.getElementById('screenWarp').classList.add('active');
            
            setTimeout(() => {
                document.body.classList.remove('upside-down');
            }, 200);
            
            setTimeout(() => {
                document.getElementById('screenWarp').classList.remove('active');
            }, 300);
        }

        function scheduleRandomGlitch() {
            const delay = 8000 + Math.random() * 12000; // 8-20 seconds
            glitchTimeout = setTimeout(() => {
                triggerUpsideDown();
                scheduleRandomGlitch();
            }, delay);
        }
        scheduleRandomGlitch();

        const enterBtn = document.getElementById('enterBtn');
        const bootOverlay = document.getElementById('bootOverlay');
        const bootTerminal = document.getElementById('bootTerminal');
        const bootLines = bootTerminal.querySelectorAll('.boot-line');

        enterBtn.addEventListener('click', () => {
            clearTimeout(glitchTimeout);
            
            bootOverlay.classList.add('active');
            
            let lineIndex = 0;
            
            function typeLine() {
                if (lineIndex < bootLines.length) {
                    bootLines[lineIndex].textContent = bootLines[lineIndex].dataset.text;
                    bootLines[lineIndex].classList.add('visible');
                    lineIndex++;
                    setTimeout(typeLine, 400 + Math.random() * 300);
                } else {
                    // After all lines, redirect
                    setTimeout(() => {
                        window.location.href = 'dashboard.html';
                    }, 1500);
                }
            }
            
            typeLine();
        });

        document.addEventListener('contextmenu', (e) => {
            e.preventDefault();
        });

        function updateTime() {
            const now = new Date();
            const time = now.toTimeString().split(' ')[0];
            document.getElementById('currentTime').textContent = time;
        }
        updateTime();
        setInterval(updateTime, 1000);

        (function applyTheme() {
            const savedTheme = localStorage.getItem('system_progress_theme') || 'blue';
            const root = document.documentElement;
            
            if (savedTheme === 'purple') {
                root.style.setProperty('--neon-blue', '#a855f7');
                root.style.setProperty('--neon-red', '#ff0040');
                root.style.setProperty('--neon-purple', '#a855f7');
            } else if (savedTheme === 'red') {
                root.style.setProperty('--neon-blue', '#ff0040');
                root.style.setProperty('--neon-red', '#ff0040');
                root.style.setProperty('--neon-purple', '#ff0040');
            }
        })();

        function clearStorage() {
            if (confirm('⚠ WARNING: This will erase all progress data. Continue?')) {
                localStorage.removeItem('systemProgressData');
                location.reload();
            }
        }

        const WARNING_TIMEOUT = 15000;
        const CRITICAL_TIMEOUT = 30000;
        const MOUSE_VELOCITY_WINDOW = 2000;
        const HIGH_ACTIVITY_THRESHOLD = 50;
        const EXCESSIVE_MOVEMENT_THRESHOLD = 100;
        
        let lastInteraction = Date.now();
        let currentStatus = 'stable';
        let mouseMovements = [];
        let isMouseExcessive = false;
        let isTabHidden = false;
        
        const systemStatus = document.getElementById('systemStatus');
        const statusText = document.getElementById('statusText');
        
        function updateStatus() {
            const inactiveTime = Date.now() - lastInteraction;
            let reasons = [];
            
            if (inactiveTime >= CRITICAL_TIMEOUT) reasons.push('inactive-critical');
            else if (inactiveTime >= WARNING_TIMEOUT) reasons.push('inactive-warning');
            if (isMouseExcessive) reasons.push('mouse-excessive');
            if (isTabHidden) reasons.push('tab-hidden');
            
            let newStatus = 'stable';
            if (reasons.includes('inactive-critical') || reasons.includes('mouse-excessive')) newStatus = 'critical';
            else if (reasons.includes('inactive-warning') || reasons.includes('tab-hidden')) newStatus = 'warning';
            
            setStatus(newStatus, reasons);
        }
        
        function setStatus(status, reasons = []) {
            if (currentStatus === status) return;
            currentStatus = status;
            systemStatus.className = 'system-status ' + status;
            
            let statusMessage = status.toUpperCase();
            if (reasons.includes('mouse-excessive')) statusMessage += ' // EXCESSIVE MOTION';
            else if (reasons.includes('tab-hidden')) statusMessage += ' // TAB SWITCHED';
            else if (reasons.includes('inactive-critical')) statusMessage += ' // INACTIVE';
            else if (reasons.includes('inactive-warning')) statusMessage += ' // IDLE';
            
            statusText.textContent = statusMessage;
        }
        
        function resetInactivity() {
            lastInteraction = Date.now();
            if (currentStatus !== 'stable') setStatus('stable');
        }
        
        function trackMouseMovement(e) {
            const now = Date.now();
            mouseMovements.push(now);
            mouseMovements = mouseMovements.filter(t => now - t < MOUSE_VELOCITY_WINDOW);
            
            const movementCount = mouseMovements.length;
            if (movementCount >= EXCESSIVE_MOVEMENT_THRESHOLD) isMouseExcessive = 'critical';
            else if (movementCount >= HIGH_ACTIVITY_THRESHOLD) isMouseExcessive = 'warning';
            else isMouseExcessive = false;
            
            lastInteraction = Date.now();
        }
        
        function handleVisibilityChange() {
            isTabHidden = document.hidden;
            if (!document.hidden) {
                const inactiveTime = Date.now() - lastInteraction;
                if (inactiveTime < WARNING_TIMEOUT && !isMouseExcessive) setStatus('stable');
            }
        }
        
        document.addEventListener('mousemove', trackMouseMovement, { passive: true });
        ['mousedown', 'keydown', 'scroll', 'click'].forEach(event => {
            document.addEventListener(event, resetInactivity, { passive: true });
        });
        document.addEventListener('visibilitychange', handleVisibilityChange);
        setInterval(updateStatus, 1000);
