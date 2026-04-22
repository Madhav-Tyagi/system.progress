
        const STORAGE_KEY = 'systemProgressData';
        
        function getStorage() {
            const data = localStorage.getItem(STORAGE_KEY);
            if (data) {
                return JSON.parse(data);
            }
            return getDefaultData();
        }
        
        function getDefaultData() {
            const today = new Date().toISOString().split('T')[0];
            return {
                currentXP: 0,
                currentLevel: 1,
                tasksCompleted: 0,
                tasksAdded: 0,
                focusSessionsCompleted: 0,
                totalFocusTime: 0, 
                streak: 0,
                lastActiveDate: today,
                dailyData: {} 
            };
        }
        
        function saveStorage(data) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        }
        
        function getTodayData() {
            const storage = getStorage();
            const today = new Date().toISOString().split('T')[0];
            
            if (storage.lastActiveDate !== today) {
                const yesterday = new Date();
                yesterday.setDate(yesterday.getDate() - 1);
                const yesterdayStr = yesterday.toISOString().split('T')[0];
                
                if (storage.lastActiveDate === yesterdayStr && storage.streak > 0) {
                
                } else if (storage.lastActiveDate !== today) {
                    
                    storage.streak = 0;
                }
                
                storage.lastActiveDate = today;
                saveStorage(storage);
            }
            
            if (!storage.dailyData[today]) {
                storage.dailyData[today] = {
                    tasksCompleted: 0,
                    tasksAdded: 0,
                    focusTime: 0,
                    xp: 0
                };
            }
            
            return { storage, today };
        }
        
        function clearStorage() {
            localStorage.removeItem(STORAGE_KEY);
            location.reload();
        }
        
        const appData = getStorage();
        let currentXP = appData.currentXP;
        let currentLevel = appData.currentLevel;
        const { storage: initialStorage, today: dateKey } = getTodayData();
        let tasksCompletedToday = initialStorage.dailyData[dateKey]?.tasksCompleted || 0;
        let tasksAddedToday = initialStorage.dailyData[dateKey]?.tasksAdded || 0;
        let focusTimeToday = initialStorage.dailyData[dateKey]?.focusTime || 0;
        
        const { storage: loadedStorage, today } = getTodayData();
        tasksCompletedToday = loadedStorage.dailyData[today]?.tasksCompleted || 0;
        tasksAddedToday = loadedStorage.dailyData[today]?.tasksAdded || 0;
        focusTimeToday = loadedStorage.dailyData[today]?.focusTime || 0;
        
        const XP_THRESHOLDS = [
            { level: 1, min: 0, max: 100 },
            { level: 2, min: 100, max: 250 },
            { level: 3, min: 250, max: 450 },
            { level: 4, min: 450, max: 700 },
            { level: 5, min: 700, max: 1000 },
            { level: 6, min: 1000, max: 1400 },
            { level: 7, min: 1400, max: 1900 },
            { level: 8, min: 1900, max: 2500 },
            { level: 9, min: 2500, max: 3200 },
            { level: 10, min: 3200, max: 4000 }
        ];

        const sidebarLevelBadge = document.getElementById('sidebarLevelBadge');
        const sidebarXpFill = document.getElementById('sidebarXpFill');
        const sidebarXpText = document.getElementById('sidebarXpText');
        
        const levelUpOverlay = document.getElementById('levelUpOverlay');
        const levelUpText = document.getElementById('levelUpText');

        function getCurrentThreshold() {
            return XP_THRESHOLDS.find(t => t.level === currentLevel) || XP_THRESHOLDS[XP_THRESHOLDS.length - 1];
        }

        function updateXPDisplay() {
            const threshold = getCurrentThreshold();
            const xpInLevel = currentXP - threshold.min;
            const xpNeeded = threshold.max - threshold.min;
            const percentage = Math.min((xpInLevel / xpNeeded) * 100, 100);
            
            sidebarXpFill.style.width = percentage + '%';
            sidebarXpText.textContent = `${currentXP} / ${threshold.max}`;
            sidebarLevelBadge.textContent = currentLevel;
        }

        function addXP(amount) {
            currentXP += amount;
            
            const storage = getStorage();
            storage.currentXP = currentXP;
            const { today } = getTodayData();
            if (!storage.dailyData[today]) storage.dailyData[today] = {};
            storage.dailyData[today].xp = (storage.dailyData[today].xp || 0) + amount;
            saveStorage(storage);
            
            sidebarXpFill.classList.add('animating');
            setTimeout(() => sidebarXpFill.classList.remove('animating'), 300);
            
            const threshold = getCurrentThreshold();
            if (currentXP >= threshold.max && currentLevel < XP_THRESHOLDS.length) {
                levelUp();
            }
            
            updateXPDisplay();
            
            const log = document.querySelector('.system-log');
            const time = new Date().toTimeString().split(' ')[0];
            const entry = document.createElement('div');
            entry.className = 'log-entry';
            entry.innerHTML = `<span class="log-time">${time}</span><span class="log-message">+${amount} XP earned</span>`;
            log.insertBefore(entry, log.firstChild);
        }

        function levelUp() {
            currentLevel++;
            const newThreshold = getCurrentThreshold();
            
            const storage = getStorage();
            storage.currentLevel = currentLevel;
            saveStorage(storage);
            
            sidebarLevelBadge.classList.add('level-up');
            setTimeout(() => sidebarLevelBadge.classList.remove('level-up'), 600);
            
            sidebarLevelBadge.textContent = currentLevel;
            
            levelUpText.textContent = `LEVEL ${currentLevel}!`;
            levelUpOverlay.classList.add('active');
            setTimeout(() => levelUpOverlay.classList.remove('active'), 1000);
            
            const log = document.querySelector('.system-log');
            const time = new Date().toTimeString().split(' ')[0];
            const entry = document.createElement('div');
            entry.className = 'log-entry';
            entry.innerHTML = `<span class="log-time">${time}</span><span class="log-message" style="color: var(--neon-green);">★ LEVEL UP! Now level ${currentLevel}</span>`;
            log.insertBefore(entry, log.firstChild);
        }

        updateXPDisplay();

        const FOCUS_DURATION = 25 * 60; 
        let reactorTime = FOCUS_DURATION;
        let reactorInterval = null;
        let reactorRunning = false;

        const reactorTimeEl = document.getElementById('reactorTime');
        const reactorStatusEl = document.getElementById('reactorStatus');
        const reactorProgress = document.querySelector('.reactor-progress');
        const reactorStartBtn = document.getElementById('reactorStart');
        const reactorStopBtn = document.getElementById('reactorStop');
        const reactorFailure = document.getElementById('reactorFailure');
        const reactorSuccess = document.getElementById('reactorSuccess');

        const CIRCUMFERENCE = 2 * Math.PI * 85;

        function updateReactorDisplay() {
            const minutes = Math.floor(reactorTime / 60);
            const seconds = reactorTime % 60;
            reactorTimeEl.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
            
            const progress = reactorTime / FOCUS_DURATION;
            const offset = CIRCUMFERENCE * (1 - progress);
            reactorProgress.style.strokeDashoffset = offset;

            if (progress > 0.5) {
                reactorProgress.classList.remove('warning', 'critical');
                reactorTimeEl.classList.remove('warning', 'critical');
                reactorStatusEl.textContent = 'STABLE';
            } else if (progress > 0.2) {
                reactorProgress.classList.add('warning');
                reactorProgress.classList.remove('critical');
                reactorTimeEl.classList.add('warning');
                reactorTimeEl.classList.remove('critical');
                reactorStatusEl.textContent = 'UNSTABLE';
            } else {
                reactorProgress.classList.add('critical');
                reactorTimeEl.classList.add('critical');
                reactorStatusEl.textContent = 'CRITICAL';
            }
        }

        function startReactor() {
            if (reactorRunning) return;
            
            reactorRunning = true;
            reactorTime = FOCUS_DURATION;
            
            reactorStartBtn.style.display = 'none';
            reactorStopBtn.style.display = 'block';
            reactorStatusEl.textContent = 'ACTIVE';
            
            reactorInterval = setInterval(() => {
                reactorTime--;
                updateReactorDisplay();
                
                if (reactorTime <= 0) {
                    completeReactor();
                }
            }, 1000);
            
            const log = document.querySelector('.system-log');
            const time = new Date().toTimeString().split(' ')[0];
            const entry = document.createElement('div');
            entry.className = 'log-entry';
            entry.innerHTML = `<span class="log-time">${time}</span><span class="log-message">Reactor core initiated - 25min focus session</span>`;
            log.insertBefore(entry, log.firstChild);
        }

        function stopReactor(failure = false) {
            if (!reactorRunning) return;
            
            clearInterval(reactorInterval);
            reactorRunning = false;
            
            reactorStartBtn.style.display = 'block';
            reactorStopBtn.style.display = 'none';
            
            if (failure) {
                reactorFailure.classList.add('active');
                glitchOverlay.classList.add('active');
                
                setTimeout(() => {
                    reactorFailure.classList.remove('active');
                    glitchOverlay.classList.remove('active');
                }, 1500);
                
                const log = document.querySelector('.system-log');
                const time = new Date().toTimeString().split(' ')[0];
                const entry = document.createElement('div');
                entry.className = 'log-entry warning';
                entry.innerHTML = `<span class="log-time">${time}</span><span class="log-message">REACTOR FAILURE - Session aborted</span>`;
                log.insertBefore(entry, log.firstChild);
            } else {
                reactorStatusEl.textContent = 'STANDBY';
            }
        }

        function completeReactor() {
            clearInterval(reactorInterval);
            reactorRunning = false;
            
            reactorSuccess.classList.add('active');
            reactorStatusEl.textContent = 'COMPLETE';
            
            setTimeout(() => {
                reactorSuccess.classList.remove('active');
            }, 1000);
            
            addXP(50); 
            const storage = getStorage();
            const { today } = getTodayData();
            storage.dailyData[today].focusTime = (storage.dailyData[today].focusTime || 0) + FOCUS_DURATION;
            storage.focusSessionsCompleted = (storage.focusSessionsCompleted || 0) + 1;
            storage.totalFocusTime = (storage.totalFocusTime || 0) + FOCUS_DURATION;
            saveStorage(storage);
            focusTimeToday += FOCUS_DURATION;
            
            reactorTime = FOCUS_DURATION;
            updateReactorDisplay();
            reactorStartBtn.style.display = 'block';
            reactorStopBtn.style.display = 'none';
            reactorStatusEl.textContent = 'STANDBY';
            
            const log = document.querySelector('.system-log');
            const time = new Date().toTimeString().split(' ')[0];
            const entry = document.createElement('div');
            entry.className = 'log-entry';
            entry.innerHTML = `<span class="log-time">${time}</span><span class="log-message" style="color: var(--neon-green);\">Reactor stabilized - +50 XP earned</span>`;
            log.insertBefore(entry, log.firstChild);
        }

        reactorStartBtn.addEventListener('click', startReactor);
        reactorStopBtn.addEventListener('click', () => stopReactor(true));

        updateReactorDisplay();

        const WARNING_TIMEOUT = 15000;  
        const CRITICAL_TIMEOUT = 30000; 
        
        const MOUSE_VELOCITY_WINDOW = 2000; 
        const HIGH_ACTIVITY_THRESHOLD = 50; 
        const EXCESSIVE_MOVEMENT_THRESHOLD = 100; 
        
        let lastInteraction = Date.now();
        let currentStatus = 'stable';
        let statusInterval;
        
        let mouseMovements = [];
        let isMouseExcessive = false;
        let isTabHidden = false;
        
        const systemStatus = document.getElementById('systemStatus');
        const statusText = document.getElementById('statusText');
        const glitchOverlay = document.getElementById('glitchOverlay');
        
        function updateStatus() {
            const inactiveTime = Date.now() - lastInteraction;
            
            let reasons = [];
            
            if (inactiveTime >= CRITICAL_TIMEOUT) {
                reasons.push('inactive-critical');
            } else if (inactiveTime >= WARNING_TIMEOUT) {
                reasons.push('inactive-warning');
            }
            
            if (isMouseExcessive) {
                reasons.push('mouse-excessive');
            }
            
            if (isTabHidden) {
                reasons.push('tab-hidden');
            }
            
            let newStatus = 'stable';
            if (reasons.includes('inactive-critical') || reasons.includes('mouse-excessive')) {
                newStatus = 'critical';
            } else if (reasons.includes('inactive-warning') || reasons.includes('tab-hidden')) {
                newStatus = 'warning';
            }
            
            setStatus(newStatus, reasons);
        }
        
        function setStatus(status, reasons = []) {
            if (currentStatus === status) return;
            
            currentStatus = status;
            systemStatus.className = 'system-status ' + status;
            
            let statusMessage = status.toUpperCase();
            if (reasons.length > 0) {
                if (reasons.includes('mouse-excessive')) {
                    statusMessage += ' // EXCESSIVE MOTION';
                } else if (reasons.includes('tab-hidden')) {
                    statusMessage += ' // TAB SWITCHED';
                } else if (reasons.includes('inactive-critical')) {
                    statusMessage += ' // INACTIVE';
                } else if (reasons.includes('inactive-warning')) {
                    statusMessage += ' // IDLE';
                }
            }
            statusText.textContent = statusMessage;
            
            if (status === 'critical') {
                triggerGlitch();
            }
            
            if (reasons.length > 0) {
                const log = document.querySelector('.system-log');
                const time = new Date().toTimeString().split(' ')[0];
                const entry = document.createElement('div');
                entry.className = 'log-entry' + (status === 'critical' ? ' warning' : '');
                
                let reasonText = reasons.includes('mouse-excessive') ? 'Excessive mouse movement detected' :
                                reasons.includes('tab-hidden') ? 'User switched to another tab' :
                                reasons.includes('inactive-critical') ? 'User inactive for 30s' :
                                'User idle for 15s';
                
                entry.innerHTML = `<span class="log-time">${time}</span><span class="log-message">⚠ ${reasonText}</span>`;
                log.insertBefore(entry, log.firstChild);
            }
        }
        
        function triggerGlitch() {
            glitchOverlay.classList.add('active');
            setTimeout(() => {
                glitchOverlay.classList.remove('active');
            }, 150);
            
            if (Math.random() > 0.5) {
                setTimeout(() => {
                    glitchOverlay.classList.add('active');
                    setTimeout(() => glitchOverlay.classList.remove('active'), 150);
                }, 200 + Math.random() * 300);
            }
        }
        
        function resetInactivity() {
            lastInteraction = Date.now();
            if (currentStatus !== 'stable') {
                setStatus('stable');
            }
        }
        
        function trackMouseMovement(e) {
            const now = Date.now();
            mouseMovements.push(now);
            
            mouseMovements = mouseMovements.filter(t => now - t < MOUSE_VELOCITY_WINDOW);
            
            const movementCount = mouseMovements.length;
            const wasExcessive = isMouseExcessive;
            
            if (movementCount >= EXCESSIVE_MOVEMENT_THRESHOLD) {
                isMouseExcessive = 'critical';
            } else if (movementCount >= HIGH_ACTIVITY_THRESHOLD) {
                isMouseExcessive = 'warning';
            } else {
                isMouseExcessive = false;
            }
            
            lastInteraction = Date.now();
        }
        
        function handleVisibilityChange() {
            if (document.hidden) {
                isTabHidden = true;
                lastInteraction = Date.now(); 
            } else {
                isTabHidden = false;
                const inactiveTime = Date.now() - lastInteraction;
                if (inactiveTime < WARNING_TIMEOUT && !isMouseExcessive) {
                    setStatus('stable');
                }
            }
        }
        
        document.addEventListener('mousemove', trackMouseMovement, { passive: true });
        ['mousedown', 'keydown', 'scroll', 'click'].forEach(event => {
            document.addEventListener(event, resetInactivity, { passive: true });
        });
        
        document.addEventListener('visibilitychange', handleVisibilityChange);
        
        statusInterval = setInterval(updateStatus, 1000);
        
        document.querySelectorAll('.task-checkbox').forEach(checkbox => {
            checkbox.addEventListener('click', function() {
                this.classList.toggle('checked');
                this.nextElementSibling.classList.toggle('completed');
                
                resetInactivity();
                
                
                if (this.classList.contains('checked')) {
                    addXP(25); 
                }
                
           
                const log = document.querySelector('.system-log');
                const time = new Date().toTimeString().split(' ')[0];
                const entry = document.createElement('div');
                entry.className = 'log-entry';
                entry.innerHTML = `<span class="log-time">${time}</span><span class="log-message">Task completed - Status restored</span>`;
                log.insertBefore(entry, log.firstChild);
            });
        });

    
        function updateTime() {
            const now = new Date();
            const time = now.toTimeString().split(' ')[0];
            document.getElementById('currentTime').textContent = time;
        }
        updateTime();
        setInterval(updateTime, 1000);

     
        const focusFill = document.getElementById('focusFill');
        const focusPercent = document.getElementById('focusPercent');
        let focusScore = 47;

        function updateFocusMeter(amount) {
            focusScore = Math.min(100, focusScore + amount);
            
            focusFill.style.width = focusScore + '%';
            focusPercent.textContent = focusScore + '%';
            
            const focusColor = focusScore >= 80 ? 'linear-gradient(90deg, var(--neon-green), var(--neon-blue))' : 
                              focusScore >= 50 ? 'linear-gradient(90deg, var(--neon-purple), var(--neon-blue))' : 
                              'linear-gradient(90deg, var(--neon-red), var(--neon-purple))';
            
            focusFill.style.background = focusColor;
        }

        const taskInput = document.getElementById('taskInput');
        const taskPriority = document.getElementById('taskPriority');
        const addTaskBtn = document.getElementById('addTaskBtn');
        const taskList = document.getElementById('taskList');

        function createTaskElement(text, priority, xp = 25) {
            const li = document.createElement('li');
            li.className = 'task-item';
            li.innerHTML = `
                <div class="task-checkbox" data-xp="${xp}"></div>
                <span class="task-text">${text}</span>
                <span class="task-priority ${priority}">${priority.toUpperCase()}</span>
            `;
            
            const checkbox = li.querySelector('.task-checkbox');
            checkbox.addEventListener('click', function() {
                this.classList.toggle('checked');
                this.nextElementSibling.classList.toggle('completed');
                
                if (this.classList.contains('checked')) {
                    const xpAmount = parseInt(this.dataset.xp) || 25;
                    addXP(xpAmount);
                    updateFocusMeter(5); 
                    
                    const storage = getStorage();
                    const { today } = getTodayData();
                    storage.dailyData[today].tasksCompleted = (storage.dailyData[today].tasksCompleted || 0) + 1;
                    storage.tasksCompleted = (storage.tasksCompleted || 0) + 1;
                    saveStorage(storage);
                    tasksCompletedToday++;
                    updateCompletedCount();document.querySelector('.card-value[style*="color: var(--neon-purple)"]').textContent = appData.streak || 0;
                    
                    const log = document.querySelector('.system-log');
                    const time = new Date().toTimeString().split(' ')[0];
                    const entry = document.createElement('div');
                    entry.className = 'log-entry';
                    entry.innerHTML = `<span class="log-time">${time}</span><span class="log-message" style="color: var(--neon-green);">✓ Mission completed: ${text}</span>`;
                    log.insertBefore(entry, log.firstChild);
                    
                    setTimeout(() => {
                        li.remove();
                        checkEmptyState();
                    }, 500);
                }
            });
            
            return li;
        }
        
        function updateCompletedCount() {
            const completedEl = document.getElementById('completedCount');
            completedEl.textContent = `${tasksCompletedToday}/${tasksAddedToday}`;
        }

        function checkEmptyState() {
            const tasks = taskList.querySelectorAll('.task-item');
            const emptyState = taskList.querySelector('.empty-state');
            
            if (tasks.length === 0 && !emptyState) {
                const empty = document.createElement('li');
                empty.className = 'task-item empty-state';
                empty.style.justifyContent = 'center';
                empty.style.color = 'rgba(255,255,255,0.3)';
                empty.style.fontSize = '0.7rem';
                empty.style.border = 'none';
                empty.textContent = 'No active missions. Add a task to begin.';
                taskList.appendChild(empty);
            } else if (tasks.length > 0 && emptyState) {
                emptyState.remove();
            }
        }

        function addTask() {
            const text = taskInput.value.trim();
            if (!text) return;
            
            const priority = taskPriority.value;
            const xpValues = { low: 15, medium: 25, high: 40 };
            const xp = xpValues[priority];
            
            const emptyState = taskList.querySelector('.empty-state');
            if (emptyState) emptyState.remove();
            
            const task = createTaskElement(text, priority, xp);
            taskList.appendChild(task);
            

            const storage = getStorage();
            const { today: currentDay } = getTodayData();
            if (!storage.dailyData[currentDay]) storage.dailyData[currentDay] = { tasksCompleted: 0, tasksAdded: 0, focusTime: 0, xp: 0 };
            
            storage.dailyData[currentDay].tasksAdded += 1;
            storage.tasksAdded = (storage.tasksAdded || 0) + 1;
            saveStorage(storage);
            
            tasksAddedToday = storage.dailyData[currentDay].tasksAdded;
            updateCompletedCount();
            
            updateFocusMeter(3);
            
            const log = document.querySelector('.system-log');
            const time = new Date().toTimeString().split(' ')[0];
            const entry = document.createElement('div');
            entry.className = 'log-entry';
            entry.innerHTML = `<span class="log-time">${time}</span><span class="log-message">New mission added: ${text}</span>`;
            log.insertBefore(entry, log.firstChild);
            
            taskInput.value = '';
        }

        addTaskBtn.addEventListener('click', addTask);
        taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') addTask();
        });

        const logMessages = [
            'Cognitive load: optimal',
            'Processing neural patterns',
            'Focus stability: 87%',
            'Environment scan complete',
            'Audio interference detected',
            'Productivity metrics updated'
        ];

        setInterval(() => {
            const log = document.querySelector('.system-log');
            const time = new Date().toTimeString().split(' ')[0];
            const message = logMessages[Math.floor(Math.random() * logMessages.length)];
            
            const entry = document.createElement('div');
            entry.className = 'log-entry';
            entry.innerHTML = `<span class="log-time">${time}</span><span class="log-message">${message}</span>`;
            
            log.insertBefore(entry, log.firstChild);
            
            if (log.children.length > 8) {
                log.removeChild(log.lastChild);
            }
        }, 5000);
        
        updateXPDisplay();
        updateCompletedCount();document.querySelector('.card-value[style*="color: var(--neon-purple)"]').textContent = appData.streak || 0;



   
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