
        let focusDuration = 25 * 60; // seconds
        let remainingTime = focusDuration;
        let timerInterval = null;
        let isRunning = false;
        let isPaused = false;
        let sessionsCompleted = 0;
        let xpEarned = 0;

        const timerTime = document.getElementById('timerTime');
        const timerStatus = document.getElementById('timerStatus');
        const timerProgress = document.getElementById('timerProgress');
        const startBtn = document.getElementById('startBtn');
        const pauseBtn = document.getElementById('pauseBtn');
        const stopBtn = document.getElementById('stopBtn');
        const durationSelector = document.getElementById('durationSelector');
        const successOverlay = document.getElementById('successOverlay');
        const failureOverlay = document.getElementById('failureOverlay');
        const glitchOverlay = document.getElementById('glitchOverlay');
        const sessionType = document.getElementById('sessionType');
        const sessionsTodayEl = document.getElementById('sessionsToday');
        const totalXPEl = document.getElementById('totalXP');

        const CIRCUMFERENCE = 2 * Math.PI * 150;

        const savedDuration = parseInt(localStorage.getItem('system_progress_duration')) || 25;
        focusDuration = savedDuration * 60;
        remainingTime = focusDuration;

        document.querySelectorAll('.duration-btn').forEach(btn => {
            if (parseInt(btn.dataset.duration) === savedDuration) {
                btn.classList.add('active');
            }
        });

        durationSelector.addEventListener('click', function(e) {
            if (e.target.classList.contains('duration-btn') && !isRunning) {
                document.querySelectorAll('.duration-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                
                focusDuration = parseInt(e.target.dataset.duration) * 60;
                remainingTime = focusDuration;
                localStorage.setItem('system_progress_duration', e.target.dataset.duration);
                updateTimerDisplay();
            }
        });

        function updateTimerDisplay() {
            const minutes = Math.floor(remainingTime / 60);
            const seconds = remainingTime % 60;
            timerTime.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
            
            const progress = remainingTime / focusDuration;
            const offset = CIRCUMFERENCE * (1 - progress);
            timerProgress.style.strokeDashoffset = offset;

            if (progress > 0.5) {
                timerProgress.classList.remove('warning', 'critical');
                timerTime.classList.remove('warning', 'critical');
            } else if (progress > 0.2) {
                timerProgress.classList.add('warning');
                timerProgress.classList.remove('critical');
                timerTime.classList.add('warning');
                timerTime.classList.remove('critical');
            } else {
                timerProgress.classList.add('critical');
                timerTime.classList.add('critical');
            }
        }

        function startTimer() {
            if (isRunning) return;
            
            isRunning = true;
            isPaused = false;
            
            startBtn.disabled = true;
            pauseBtn.disabled = false;
            stopBtn.disabled = false;
            durationSelector.style.pointerEvents = 'none';
            durationSelector.style.opacity = '0.5';
            
            timerStatus.textContent = 'ACTIVE';
            sessionType.textContent = 'DEEP FOCUS MODE';
            
            timerInterval = setInterval(() => {
                remainingTime--;
                updateTimerDisplay();
                
                if (remainingTime <= 0) {
                    completeSession();
                }
            }, 1000);
        }

        function pauseTimer() {
            if (!isRunning || isPaused) return;
            
            isPaused = true;
            clearInterval(timerInterval);
            
            pauseBtn.textContent = 'RESUME';
            timerStatus.textContent = 'PAUSED';
        }

        function resumeTimer() {
            if (!isPaused) return;
            
            isPaused = false;
            
            pauseBtn.textContent = 'PAUSE';
            timerStatus.textContent = 'ACTIVE';
            
            timerInterval = setInterval(() => {
                remainingTime--;
                updateTimerDisplay();
                
                if (remainingTime <= 0) {
                    completeSession();
                }
            }, 1000);
        }

        function stopTimer() {
            if (!isRunning) return;
            
            clearInterval(timerInterval);
            isRunning = false;
            isPaused = false;
            
            const elapsed = focusDuration - remainingTime;
            const partialXP = Math.floor((elapsed / focusDuration) * 30);
            
            if (partialXP > 0) {
                xpEarned += partialXP;
                totalXPEl.textContent = `+${xpEarned}`;
            }
            
            failureOverlay.classList.add('active');
            glitchOverlay.classList.add('active');
            
            setTimeout(() => {
                failureOverlay.classList.remove('active');
                glitchOverlay.classList.remove('active');
            }, 1500);
            
            resetTimer();
        }

        function completeSession() {
            clearInterval(timerInterval);
            isRunning = false;
            
            const sessionXP = 50;
            sessionsCompleted++;
            xpEarned += sessionXP;
            
            sessionsTodayEl.textContent = sessionsCompleted;
            totalXPEl.textContent = `+${xpEarned}`;
            
            successOverlay.classList.add('active');
            timerStatus.textContent = 'COMPLETE';
            
            setTimeout(() => {
                successOverlay.classList.remove('active');
            }, 1500);
            
            resetTimer();
        }

        function resetTimer() {
            remainingTime = focusDuration;
            updateTimerDisplay();
            
            startBtn.disabled = false;
            pauseBtn.disabled = true;
            stopBtn.disabled = true;
            pauseBtn.textContent = 'PAUSE';
            durationSelector.style.pointerEvents = 'auto';
            durationSelector.style.opacity = '1';
            
            if (!isPaused) {
                timerStatus.textContent = 'READY';
            }
        }

        startBtn.addEventListener('click', startTimer);
        pauseBtn.addEventListener('click', function() {
            if (isPaused) {
                resumeTimer();
            } else {
                pauseTimer();
            }
        });
        stopBtn.addEventListener('click', stopTimer);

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

        updateTimerDisplay();



   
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