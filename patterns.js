        function updateTime() {
            const now = new Date();
            document.getElementById('currentTime').textContent = now.toTimeString().split(' ')[0];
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
            let msg = status.toUpperCase();
            if (reasons.includes('mouse-excessive')) msg += ' // EXCESSIVE MOTION';
            else if (reasons.includes('tab-hidden')) msg += ' // TAB SWITCHED';
            else if (reasons.includes('inactive-critical')) msg += ' // INACTIVE';
            else if (reasons.includes('inactive-warning')) msg += ' // IDLE';
            statusText.textContent = msg;
        }

        function resetInactivity() {
            lastInteraction = Date.now();
            if (currentStatus !== 'stable') setStatus('stable');
        }

        function trackMouseMovement() {
            const now = Date.now();
            mouseMovements.push(now);
            mouseMovements = mouseMovements.filter(t => now - t < MOUSE_VELOCITY_WINDOW);
            const count = mouseMovements.length;
            if (count >= EXCESSIVE_MOVEMENT_THRESHOLD) isMouseExcessive = 'critical';
            else if (count >= HIGH_ACTIVITY_THRESHOLD) isMouseExcessive = 'warning';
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
        ['mousedown', 'keydown', 'scroll', 'click'].forEach(e => {
            document.addEventListener(e, resetInactivity, { passive: true });
        });
        document.addEventListener('visibilitychange', handleVisibilityChange);
        setInterval(updateStatus, 1000);

        const TARGET_PROGRESS = 67;
        let currentProgress = 0;
        const progressFill = document.getElementById('progressFill');
        const progressPercent = document.getElementById('progressPercent');

        function animateProgress() {
            if (currentProgress < TARGET_PROGRESS) {
                currentProgress++;
                progressFill.style.width = currentProgress + '%';
                progressPercent.textContent = currentProgress + '%';
                setTimeout(animateProgress, 30);
            }
        }
        setTimeout(animateProgress, 500);




   
        const SOUND_SRC = "sound.wav";
        const VOLUME = 0.2;    
        const POOL_SIZE = 8; 


        const pool = Array.from({ length: POOL_SIZE }, () => {
        const a = new Audio(SOUND_SRC);
        a.volume = VOLUME;
        return a;
        });

        let i = 0;
        function playClick() {
        const a = pool[i];
        
        try { a.currentTime = 0; } catch {}
        a.play().catch(() => {});
        i = (i + 1) % POOL_SIZE;
        }

        
        function unlockAudioOnce() {
        playClick();
        document.removeEventListener("pointerdown", unlockAudioOnce);
        document.removeEventListener("keydown", unlockAudioOnce);
        }

        
        
        document.addEventListener("pointerdown", playClick);
        document.addEventListener("keydown", playClick);

        
        document.addEventListener("pointerdown", unlockAudioOnce, { once: true });
        document.addEventListener("keydown", unlockAudioOnce, { once: true });