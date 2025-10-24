// Game state
        let totalPops = 0;
        let currentCombo = 0;
        let highScore = localStorage.getItem('bubbleHighScore') || 0;
        let soundEnabled = true;
        let regenerateEnabled = true;
        let specialBubblesEnabled = true;
        let regenSpeed = 3000;
        let volume = 0.5;
        let lastPopTime = 0;
        let comboTimeout;

        // Audio context for sound effects
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();

        // Initialize
        document.addEventListener('DOMContentLoaded', () => {
            document.getElementById('highScore').textContent = highScore;
            createBubbles();
            startRegeneration();
        });

        // Create bubble grid
        function createBubbles() {
            const container = document.getElementById('bubbleContainer');
            container.innerHTML = '';
            const bubbleCount = window.innerWidth < 768 ? 48 : 96;
            
            for (let i = 0; i < bubbleCount; i++) {
                const bubble = document.createElement('div');
                bubble.className = 'bubble';
                
                // Randomly make some bubbles special
                if (specialBubblesEnabled && Math.random() < 0.1) {
                    bubble.classList.add('special');
                    bubble.dataset.points = '10';
                } else {
                    bubble.dataset.points = '1';
                }
                
                bubble.addEventListener('click', (e) => popBubble(e, bubble));
                container.appendChild(bubble);
            }
        }

        // Pop bubble function
        function popBubble(event, bubble) {
            if (bubble.classList.contains('popped') || bubble.classList.contains('popping')) {
                return;
            }

            // Play pop sound
            if (soundEnabled) {
                playPopSound(bubble.classList.contains('special'));
            }

            // Add popping animation
            bubble.classList.add('popping');
            
            // Update stats
            const points = parseInt(bubble.dataset.points);
            totalPops += points;
            currentCombo++;
            
            // Check combo timing
            const now = Date.now();
            if (now - lastPopTime > 1000) {
                currentCombo = 1;
            }
            lastPopTime = now;
            
            // Update display
            updateStats(points);
            
            // Show floating score
            showFloatingScore(event.pageX, event.pageY, points);
            
            // Show combo indicator
            if (currentCombo > 5) {
                showCombo();
            }
            
            // Mark as popped after animation
            setTimeout(() => {
                bubble.classList.remove('popping');
                bubble.classList.add('popped');
            }, 300);
            
            // Reset combo timeout
            clearTimeout(comboTimeout);
            comboTimeout = setTimeout(() => {
                currentCombo = 0;
                document.getElementById('comboCount').textContent = '0';
            }, 1000);
        }

        // Play pop sound using Web Audio API
        function playPopSound(isSpecial = false) {
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            if (isSpecial) {
                // Special bubble sound - higher pitch, longer
                oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(400, audioContext.currentTime + 0.1);
                gainNode.gain.setValueAtTime(volume * 0.3, audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
                oscillator.start(audioContext.currentTime);
                oscillator.stop(audioContext.currentTime + 0.2);
            } else {
                // Normal bubble sound
                oscillator.frequency.setValueAtTime(400, audioContext.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(200, audioContext.currentTime + 0.05);
                gainNode.gain.setValueAtTime(volume * 0.2, audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
                oscillator.start(audioContext.currentTime);
                oscillator.stop(audioContext.currentTime + 0.1);
            }
        }

        // Update statistics
        function updateStats(points) {
            // Update pop count with animation
            const popElement = document.getElementById('popCount');
            popElement.textContent = totalPops;
            popElement.classList.add('pop-animation');
            setTimeout(() => popElement.classList.remove('pop-animation'), 300);
            
            // Update combo
            document.getElementById('comboCount').textContent = currentCombo;
            
            // Update high score
            if (totalPops > highScore) {
                highScore = totalPops;
                localStorage.setItem('bubbleHighScore', highScore);
                document.getElementById('highScore').textContent = highScore;
            }
        }

        // Show floating score animation
        function showFloatingScore(x, y, points) {
            const score = document.createElement('div');
            score.className = 'floating-score';
            score.textContent = `+${points}`;
            score.style.left = x + 'px';
            score.style.top = y + 'px';
            
            if (points > 1) {
                score.style.fontSize = '2rem';
                score.style.color = '#ff6b6b';
            }
            
            document.body.appendChild(score);
            setTimeout(() => score.remove(), 1000);
        }

        // Show combo indicator
        function showCombo() {
            const indicator = document.getElementById('comboIndicator');
            indicator.textContent = `${currentCombo}x COMBO!`;
            indicator.classList.remove('show');
            void indicator.offsetWidth; // Trigger reflow
            indicator.classList.add('show');
        }

        // Reset all bubbles
        function resetBubbles() {
            createBubbles();
            totalPops = 0;
            currentCombo = 0;
            document.getElementById('popCount').textContent = '0';
            document.getElementById('comboCount').textContent = '0';
        }

        // Auto regeneration
        function startRegeneration() {
            setInterval(() => {
                if (!regenerateEnabled) return;
                
                const bubbles = document.querySelectorAll('.bubble.popped');
                if (bubbles.length > 0) {
                    const randomBubble = bubbles[Math.floor(Math.random() * bubbles.length)];
                    randomBubble.classList.remove('popped');
                    randomBubble.style.animation = 'bubbleAppear 0.5s ease';
                    
                    // Randomly make it special
                    if (specialBubblesEnabled && Math.random() < 0.1) {
                        randomBubble.classList.add('special');
                        randomBubble.dataset.points = '10';
                    } else {
                        randomBubble.classList.remove('special');
                        randomBubble.dataset.points = '1';
                    }
                }
            }, regenSpeed);
        }

        // Settings functions
        function toggleSettings() {
            document.getElementById('settingsPanel').classList.toggle('open');
        }

        function toggleSound() {
            soundEnabled = !soundEnabled;
            document.getElementById('soundToggle').classList.toggle('active');
        }

        function toggleRegenerate() {
            regenerateEnabled = !regenerateEnabled;
            document.getElementById('regenToggle').classList.toggle('active');
        }

        function toggleSpecial() {
            specialBubblesEnabled = !specialBubblesEnabled;
            document.getElementById('specialToggle').classList.toggle('active');
            createBubbles();
        }

        function updateRegenSpeed() {
            const value = document.getElementById('regenSpeed').value;
            regenSpeed = value * 1000;
            document.getElementById('regenSpeedValue').textContent = value + 's';
        }

        function updateBubbleSize() {
            const size = document.getElementById('bubbleSize').value;
            const bubbles = document.querySelectorAll('.bubble');
            const sizes = {
                small: { width: '40px', height: '40px' },
                medium: { width: '60px', height: '60px' },
                large: { width: '80px', height: '80px' }
            };
            
            bubbles.forEach(bubble => {
                bubble.style.width = sizes[size].width;
                bubble.style.height = sizes[size].height;
            });
        }

        function updateVolume() {
            const value = document.getElementById('volume').value;
            volume = value / 100;
            document.getElementById('volumeValue').textContent = value + '%';
        }

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'r' || e.key === 'R') {
                resetBubbles();
            } else if (e.key === 's' || e.key === 'S') {
                toggleSettings();
            }
        });