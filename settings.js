
        function updateTime() {
            document.getElementById('currentTime').textContent =
                new Date().toTimeString().split(' ')[0];
        }
        updateTime();
        setInterval(updateTime, 1000);

        const WARNING_TIMEOUT  = 15000;
        const CRITICAL_TIMEOUT = 30000;
        const MOUSE_WINDOW     = 2000;
        const HIGH_THRESHOLD   = 50;
        const EXCESS_THRESHOLD = 100;

        let lastInteraction = Date.now();
        let currentStatus   = 'stable';
        let mouseMovements  = [];
        let mouseExcess     = false;
        let tabHidden       = false;

        const statusEl   = document.getElementById('systemStatus');
        const statusText = document.getElementById('statusText');

        function setStatus(status, reasons = []) {
            if (currentStatus === status) return;
            currentStatus = status;
            statusEl.className = 'system-status ' + status;

            let msg = status.toUpperCase();
            if      (reasons.includes('mouse-excessive'))   msg += ' // EXCESSIVE MOTION';
            else if (reasons.includes('tab-hidden'))        msg += ' // TAB SWITCHED';
            else if (reasons.includes('inactive-critical')) msg += ' // INACTIVE';
            else if (reasons.includes('inactive-warning'))  msg += ' // IDLE';

            statusText.textContent = msg;
        }

        function updateStatus() {
            const idle = Date.now() - lastInteraction;
            const reasons = [];

            if (idle >= CRITICAL_TIMEOUT) reasons.push('inactive-critical');
            else if (idle >= WARNING_TIMEOUT) reasons.push('inactive-warning');
            if (mouseExcess) reasons.push('mouse-excessive');
            if (tabHidden)   reasons.push('tab-hidden');

            let next = 'stable';
            if (reasons.includes('inactive-critical') || reasons.includes('mouse-excessive')) next = 'critical';
            else if (reasons.includes('inactive-warning') || reasons.includes('tab-hidden'))  next = 'warning';

            setStatus(next, reasons);
        }

        function resetInactivity() {
            lastInteraction = Date.now();
            if (currentStatus !== 'stable') setStatus('stable');
        }

        document.addEventListener('mousemove', e => {
            const now = Date.now();
            mouseMovements.push(now);
            mouseMovements = mouseMovements.filter(t => now - t < MOUSE_WINDOW);

            const count = mouseMovements.length;
            mouseExcess = count >= EXCESS_THRESHOLD ? 'critical' : count >= HIGH_THRESHOLD ? 'warning' : false;
            lastInteraction = now;
        }, { passive: true });

        ['mousedown', 'keydown', 'scroll', 'click'].forEach(evt =>
            document.addEventListener(evt, resetInactivity, { passive: true })
        );

        document.addEventListener('visibilitychange', () => {
            tabHidden = document.hidden;
            if (!document.hidden) {
                const idle = Date.now() - lastInteraction;
                if (idle < WARNING_TIMEOUT && !mouseExcess) setStatus('stable');
            }
        });

        setInterval(updateStatus, 1000);

        const LS = key => localStorage.getItem('system_progress_' + key);
        const saveLS = (key, val) => localStorage.setItem('system_progress_' + key, val);

const THEMES = {
    blue:   { '--neon-blue': '#00f0ff', '--neon-purple': '#a855f7', '--neon-red': '#ff0040' },
    purple: { '--neon-blue': '#a855f7', '--neon-purple': '#a855f7', '--neon-red': '#ff6b9d' },
    red:    { '--neon-blue': '#ff0040', '--neon-purple': '#ff6b9d', '--neon-red': '#ff0040' }
    };

        function applyTheme(name) {
            const vars = THEMES[name] || THEMES.blue;
            Object.entries(vars).forEach(([k, v]) => document.documentElement.style.setProperty(k, v));
        }

        const savedUsername = LS('username') || 'Operator';
        document.getElementById('usernameInput').value = savedUsername;

        document.getElementById('saveUsernameBtn').addEventListener('click', function() {
            saveLS('username', document.getElementById('usernameInput').value.trim() || 'Operator');
            this.textContent = 'SAVED';
            this.classList.add('saved');
            setTimeout(() => { this.textContent = 'SAVE'; this.classList.remove('saved'); }, 1500);
        });

        const savedTheme = LS('theme') || 'blue';
        applyTheme(savedTheme);
        document.querySelectorAll('.theme-btn').forEach(btn => {
            if (btn.dataset.theme === savedTheme) btn.classList.add('active');
            btn.addEventListener('click', function() {
                document.querySelectorAll('.theme-btn').forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                const t = this.dataset.theme;
                saveLS('theme', t);
                applyTheme(t);
            });
        });

        const soundToggle = document.getElementById('soundToggle');
        const soundLabel  = document.getElementById('soundLabel');
        function setSoundUI(on) {
            soundToggle.classList.toggle('active', on);
            soundLabel.classList.toggle('active', on);
            soundLabel.textContent = on ? 'ON' : 'OFF';
        }
        setSoundUI(LS('sound') !== 'false');
        soundToggle.addEventListener('click', function() {
            const on = !this.classList.contains('active');
            setSoundUI(on);
            saveLS('sound', on);
        });

        const savedDuration = parseInt(LS('duration')) || 25;
        document.querySelectorAll('.duration-btn').forEach(btn => {
            if (parseInt(btn.dataset.duration) === savedDuration) btn.classList.add('active');
            btn.addEventListener('click', function() {
                document.querySelectorAll('.duration-btn').forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                saveLS('duration', this.dataset.duration);
            });
        });

       
        const savedBreak = parseInt(LS('break')) || 10;
        document.querySelectorAll('.break-btn').forEach(btn => {
            if (parseInt(btn.dataset.break) === savedBreak) btn.classList.add('active');
            btn.addEventListener('click', function() {
                document.querySelectorAll('.break-btn').forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                saveLS('break', this.dataset.break);
            });
        });

        const notifDefaults = { session: true, break: true, summary: false };
        document.querySelectorAll('.toggle-switch[data-notif]').forEach(toggle => {
            const key = toggle.dataset.notif;
            const saved = LS('notif_' + key);
            const on = saved !== null ? saved !== 'false' : notifDefaults[key];
            toggle.classList.toggle('active', on);
            toggle.addEventListener('click', function() {
                this.classList.toggle('active');
                saveLS('notif_' + key, this.classList.contains('active'));
            });
        });

        document.getElementById('exportDataBtn').addEventListener('click', () => {
            const data = {
                username: LS('username'),
                theme:    LS('theme'),
                sound:    LS('sound'),
                duration: LS('duration'),
                break:    LS('break'),
                xp:       LS('xp'),
                level:    LS('level'),
                exportDate: new Date().toISOString()
            };
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url  = URL.createObjectURL(blob);
            const a    = Object.assign(document.createElement('a'), { href: url, download: 'system_progress_data.json' });
            a.click();
            URL.revokeObjectURL(url);
        });

        function clearStorage() {
            if (confirm('Are you sure you want to clear all data? This cannot be undone.')) {
                localStorage.clear();
                location.reload();
            }
        }
        document.getElementById('clearDataBtn').addEventListener('click', clearStorage);

   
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