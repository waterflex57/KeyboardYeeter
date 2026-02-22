// Game State
let gameState = {
    currentScreen: 'main-menu',
    currentLevel: null,
    score: 0,
    combo: 0,
    maxCombo: 0,
    hits: 0,
    misses: 0,
    isPaused: false,
    isPlaying: false,
    audioContext: null,
    audioBuffer: null,
    startTime: 0,
    levelProgress: JSON.parse(localStorage.getItem('levelProgress') || '{}'),
    soundtrackNodes: [],
    soundtrackInterval: null,
    soundtrackTimeouts: [],
    soundtrackBPM: 120,
    pressedKeys: new Set(), // Track which keys are currently pressed
    gameLoopRequestId: null  // So we can cancel previous loop when retrying
};

// Level Structure: Each level set has practice levels (1-1 to 1-6) and main level (1-x)
const levels = {
    '1-1': {
        name: 'Practice 1-1',
        bpm: 120,
        notes: [
            { time: 1, keys: ['A'], type: 'press' },
            { time: 2, keys: ['S'], type: 'press' },
            { time: 3, keys: ['D'], type: 'press' },
            { time: 4, keys: ['F'], type: 'press' },
            { time: 5, keys: ['A'], type: 'press' },
            { time: 6, keys: ['S'], type: 'press' },
            { time: 7, keys: ['D'], type: 'press' },
            { time: 8, keys: ['F'], type: 'press' }
        ]
    },
    '1-2': {
        name: 'Practice 1-2',
        bpm: 120,
        notes: [
            { time: 1, keys: ['A'], type: 'press' },
            { time: 3, keys: ['S'], type: 'press' },
            { time: 5, keys: ['D'], type: 'press' },
            { time: 7, keys: ['F'], type: 'press' },
            { time: 9, keys: ['A'], type: 'press' },
            { time: 11, keys: ['S'], type: 'press' },
            { time: 13, keys: ['D'], type: 'press' },
            { time: 15, keys: ['F'], type: 'press' }
        ]
    },
    '1-3': {
        name: 'Practice 1-3',
        bpm: 120,
        notes: [
            { time: 1, keys: ['A'], type: 'press' },
            { time: 2, keys: ['S'], type: 'press' },
            { time: 3, keys: ['D'], type: 'press' },
            { time: 5, keys: ['A', 'S'], type: 'multi-press' },
            { time: 7, keys: ['D', 'F'], type: 'multi-press' },
            { time: 9, keys: ['A'], type: 'press' },
            { time: 10, keys: ['S'], type: 'press' },
            { time: 11, keys: ['D'], type: 'press' }
        ]
    },
    '1-4': {
        name: 'Practice 1-4',
        bpm: 120,
        notes: [
            { time: 1, keys: ['A'], type: 'press' },
            { time: 2, keys: ['S'], type: 'press' },
            { time: 3, keys: ['A', 'S'], type: 'multi-press' },
            { time: 5, keys: ['D'], type: 'press' },
            { time: 6, keys: ['D', 'F'], type: 'multi-press' },
            { time: 8, keys: ['F'], type: 'press' },
            { time: 9, keys: ['A', 'D'], type: 'multi-press' },
            { time: 11, keys: ['S', 'F'], type: 'multi-press' }
        ]
    },
    '1-5': {
        name: 'Practice 1-5',
        bpm: 122,
        notes: [
            { time: 1, keys: ['A'], type: 'press' },
            { time: 2, keys: ['S'], type: 'press' },
            { time: 3, keys: ['D'], type: 'press' },
            { time: 4, keys: ['F'], type: 'press' },
            { time: 5, keys: ['A', 'S'], type: 'multi-press' },
            { time: 6, keys: ['D'], type: 'press' },
            { time: 8, keys: ['A', 'S'], type: 'multi-press' },
            { time: 9, keys: ['D', 'F'], type: 'multi-press' },
            { time: 11, keys: ['A'], type: 'press' },
            { time: 12, keys: ['S'], type: 'press' }
        ]
    },
    '1-6': {
        name: 'Practice 1-6',
        bpm: 125,
        notes: [
            { time: 1, keys: ['A'], type: 'press' },
            { time: 2, keys: ['S'], type: 'press' },
            { time: 3, keys: ['D'], type: 'press' },
            { time: 5, keys: ['F'], type: 'press' },
            { time: 6, keys: ['A', 'S'], type: 'multi-press' },
            { time: 7, keys: ['D', 'F'], type: 'multi-press' },
            { time: 9, keys: ['A'], type: 'press' },
            { time: 10, keys: ['S'], type: 'press' },
            { time: 11, keys: ['D'], type: 'press' },
            { time: 12, keys: ['F'], type: 'press' },
            { time: 13, keys: ['A', 'S'], type: 'multi-press' }
        ]
    },
    '1-x': {
        name: 'Main Level 1',
        bpm: 128,
        notes: [
            { time: 1, keys: ['A'], type: 'press' },
            { time: 2, keys: ['S'], type: 'press' },
            { time: 3, keys: ['D'], type: 'press' },
            { time: 4, keys: ['F'], type: 'press' },
            { time: 5, keys: ['A', 'S'], type: 'multi-press' },
            { time: 6, keys: ['D', 'F'], type: 'multi-press' },
            { time: 7, keys: ['A'], type: 'press' },
            { time: 9, keys: ['S'], type: 'press' },
            { time: 10, keys: ['D'], type: 'press' },
            { time: 11, keys: ['F'], type: 'press' },
            { time: 12, keys: ['A', 'D'], type: 'multi-press' },
            { time: 14, keys: ['S', 'F'], type: 'multi-press' },
            { time: 15, keys: ['A', 'S'], type: 'multi-press' },
            { time: 16, keys: ['D', 'F'], type: 'multi-press' },
            { time: 17, keys: ['A', 'S'], type: 'multi-press' },
            { time: 19, keys: ['D', 'F'], type: 'multi-press' }
        ]
    },
    '2-1': {
        name: 'Practice 2-1',
        bpm: 128,
        notes: [
            { time: 1, keys: ['A'], type: 'press' },
            { time: 2, keys: ['S'], type: 'press' },
            { time: 3, keys: ['D'], type: 'press' },
            { time: 4, keys: ['F'], type: 'press' },
            { time: 5, keys: ['A'], type: 'press' },
            { time: 6, keys: ['S'], type: 'press' },
            { time: 7, keys: ['D'], type: 'press' },
            { time: 8, keys: ['F'], type: 'press' },
            { time: 9, keys: ['A'], type: 'press' },
            { time: 10, keys: ['S'], type: 'press' }
        ]
    },
    '2-2': {
        name: 'Practice 2-2',
        bpm: 128,
        notes: [
            { time: 1, keys: ['A'], type: 'press' },
            { time: 1.5, keys: ['S'], type: 'press' },
            { time: 2, keys: ['D'], type: 'press' },
            { time: 2.5, keys: ['F'], type: 'press' },
            { time: 3, keys: ['A'], type: 'press' },
            { time: 3.5, keys: ['S'], type: 'press' },
            { time: 4, keys: ['D'], type: 'press' },
            { time: 4.5, keys: ['F'], type: 'press' }
        ]
    },
    '2-3': {
        name: 'Practice 2-3',
        bpm: 130,
        notes: [
            { time: 1, keys: ['A'], type: 'press' },
            { time: 2, keys: ['S'], type: 'press' },
            { time: 3, keys: ['A', 'S'], type: 'multi-press' },
            { time: 5, keys: ['D'], type: 'press' },
            { time: 6, keys: ['D', 'F'], type: 'multi-press' },
            { time: 8, keys: ['F'], type: 'press' },
            { time: 9, keys: ['A', 'D'], type: 'multi-press' },
            { time: 11, keys: ['S', 'F'], type: 'multi-press' }
        ]
    },
    '2-4': {
        name: 'Practice 2-4',
        bpm: 130,
        notes: [
            { time: 1, keys: ['A', 'S'], type: 'multi-press' },
            { time: 3, keys: ['D', 'F'], type: 'multi-press' },
            { time: 5, keys: ['A', 'D'], type: 'multi-press' },
            { time: 7, keys: ['S', 'F'], type: 'multi-press' },
            { time: 9, keys: ['A', 'F'], type: 'multi-press' },
            { time: 11, keys: ['A'], type: 'press' },
            { time: 12, keys: ['S'], type: 'press' }
        ]
    },
    '2-5': {
        name: 'Practice 2-5',
        bpm: 132,
        notes: [
            { time: 1, keys: ['A'], type: 'press' },
            { time: 2, keys: ['S'], type: 'press' },
            { time: 3, keys: ['A', 'S'], type: 'multi-press' },
            { time: 4, keys: ['D'], type: 'press' },
            { time: 6, keys: ['F'], type: 'press' },
            { time: 7, keys: ['A', 'S'], type: 'multi-press' },
            { time: 9, keys: ['D', 'F'], type: 'multi-press' },
            { time: 10, keys: ['A'], type: 'press' },
            { time: 11, keys: ['D', 'F'], type: 'multi-press' },
            { time: 13, keys: ['A', 'S'], type: 'multi-press' }
        ]
    },
    '2-6': {
        name: 'Practice 2-6',
        bpm: 132,
        notes: [
            { time: 1, keys: ['A'], type: 'press' },
            { time: 2, keys: ['S'], type: 'press' },
            { time: 3, keys: ['D'], type: 'press' },
            { time: 4, keys: ['F'], type: 'press' },
            { time: 5, keys: ['A', 'S'], type: 'multi-press' },
            { time: 7, keys: ['D', 'F'], type: 'multi-press' },
            { time: 8, keys: ['A'], type: 'press' },
            { time: 10, keys: ['S', 'D'], type: 'multi-press' },
            { time: 11, keys: ['A', 'F'], type: 'multi-press' },
            { time: 13, keys: ['A', 'S', 'D'], type: 'multi-press' }
        ]
    },
    '2-x': {
        name: 'Main Level 2',
        bpm: 135,
        notes: [
            { time: 1, keys: ['A'], type: 'press' },
            { time: 2, keys: ['S'], type: 'press' },
            { time: 3, keys: ['D'], type: 'press' },
            { time: 4, keys: ['F'], type: 'press' },
            { time: 5, keys: ['A', 'S'], type: 'multi-press' },
            { time: 6, keys: ['D', 'F'], type: 'multi-press' },
            { time: 7, keys: ['A'], type: 'press' },
            { time: 9, keys: ['S', 'D'], type: 'multi-press' },
            { time: 11, keys: ['F'], type: 'press' },
            { time: 12, keys: ['A', 'S'], type: 'multi-press' },
            { time: 13, keys: ['D', 'F'], type: 'multi-press' },
            { time: 14, keys: ['A', 'S'], type: 'multi-press' },
            { time: 16, keys: ['D', 'F'], type: 'multi-press' },
            { time: 18, keys: ['A', 'S', 'D', 'F'], type: 'multi-press' }
        ]
    }
};

// Available keys - starts with 4, more keys unlock as you progress
let availableKeys = ['A', 'S', 'D', 'F'];
const allPossibleKeys = ['A', 'S', 'D', 'F', 'J', 'K', 'L', ';'];

// Timing constants
const PERFECT_WINDOW = 0.08; // seconds - perfect timing (100%)
const GOOD_WINDOW = 0.15;   // seconds - count as hit, accuracy scales down to 50%
const NOTE_SPEED = 280;    // pixels per second
const TARGET_LINE_POSITION = 1.0; // At bottom (100% from top, which is the bottom)
const PIXEL_TOLERANCE = 30; // pixels tolerance for visual alignment

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    initializeMenu();
    initializeLevelSelect();
    initializeGame();
    initializeAudio();
});

function initializeMenu() {
    document.getElementById('start-btn').addEventListener('click', () => {
        startLevel('1-1');
    });
    
    document.getElementById('levels-btn').addEventListener('click', () => {
        showScreen('level-select');
    });
    
    document.getElementById('instructions-btn').addEventListener('click', () => {
        showScreen('instructions');
    });
    
    document.getElementById('back-to-menu').addEventListener('click', () => {
        showScreen('main-menu');
    });
    
    document.getElementById('back-to-menu-2').addEventListener('click', () => {
        showScreen('main-menu');
    });
}

function initializeLevelSelect() {
    const levelGrid = document.getElementById('level-grid');
    levelGrid.innerHTML = '';
    
    // Generate level buttons
    const levelSets = {};
    Object.keys(levels).forEach(levelId => {
        const [set, num] = levelId.split('-');
        if (!levelSets[set]) levelSets[set] = [];
        levelSets[set].push({ id: levelId, num: num === 'x' ? 999 : parseInt(num) });
    });
    
    Object.keys(levelSets).sort().forEach(set => {
        levelSets[set].sort((a, b) => a.num - b.num).forEach(level => {
            const btn = document.createElement('button');
            btn.className = 'level-btn';
            btn.textContent = levels[level.id].name;
            btn.dataset.level = level.id;
            
            // Check if level is unlocked
            const isUnlocked = isLevelUnlocked(level.id);
            if (!isUnlocked) {
                btn.classList.add('locked');
            } else {
                btn.addEventListener('click', () => startLevel(level.id));
            }
            
            // Check if level is completed
            if (gameState.levelProgress[level.id]) {
                btn.classList.add('completed');
            }
            
            levelGrid.appendChild(btn);
        });
    });
}

function isLevelUnlocked(levelId) {
    if (levelId === '1-1') return true;
    
    const [set, num] = levelId.split('-');
    const numValue = num === 'x' ? 999 : parseInt(num);
    
    if (numValue === 1) {
        // First practice level of a new set - check if previous set's main level is completed
        const prevSet = parseInt(set) - 1;
        const prevMainLevel = `${prevSet}-x`;
        return gameState.levelProgress[prevMainLevel] || false;
    } else if (num === 'x') {
        // Main level - check if all practice levels are completed
        for (let i = 1; i <= 6; i++) {
            const practiceLevel = `${set}-${i}`;
            if (levels[practiceLevel] && !gameState.levelProgress[practiceLevel]) {
                return false;
            }
        }
        return true;
    } else {
        // Practice level - check if previous practice level is completed
        const prevNum = numValue - 1;
        const prevLevel = `${set}-${prevNum}`;
        return gameState.levelProgress[prevLevel] || false;
    }
}

function initializeGame() {
    document.getElementById('pause-btn').addEventListener('click', pauseGame);
    document.getElementById('quit-btn').addEventListener('click', quitGame);
    document.getElementById('resume-btn').addEventListener('click', resumeGame);
    document.getElementById('quit-pause-btn').addEventListener('click', quitGame);
    document.getElementById('next-level-btn').addEventListener('click', nextLevel);
    document.getElementById('retry-btn').addEventListener('click', retryLevel);
    document.getElementById('menu-btn').addEventListener('click', () => {
        showScreen('main-menu');
        resetGameState();
    });
    
    // Keyboard input
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('keyup', handleKeyUp);
    
    // Create key displays - will be updated when level starts
    updateKeyDisplays();
}

function updateKeyDisplays() {
    const keysContainer = document.getElementById('keys-container');
    keysContainer.innerHTML = '';
    
    availableKeys.forEach(key => {
        const keyDisplay = document.createElement('div');
        keyDisplay.className = 'key-display';
        keyDisplay.textContent = key;
        keyDisplay.dataset.key = key;
        keysContainer.appendChild(keyDisplay);
    });
}

function unlockNewKeys(levelId) {
    // Unlock more keys as you progress through levels
    const [set, num] = levelId.split('-');
    const setNum = parseInt(set);
    const levelNum = num === 'x' ? 999 : parseInt(num);
    
    // Unlock keys progressively
    if (setNum >= 2 && availableKeys.length < 6) {
        availableKeys = ['A', 'S', 'D', 'F', 'J', 'K'];
        updateKeyDisplays();
    }
    if (setNum >= 3 && availableKeys.length < 8) {
        availableKeys = ['A', 'S', 'D', 'F', 'J', 'K', 'L', ';'];
        updateKeyDisplays();
    }
}

function initializeAudio() {
    // Create audio context for generating tones
    gameState.audioContext = new (window.AudioContext || window.webkitAudioContext)();
}

function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
    gameState.currentScreen = screenId;
}

function startLevel(levelId) {
    if (!levels[levelId]) return;
    
    const level = levels[levelId];
    gameState.currentLevel = levelId;
    gameState.score = 0;
    gameState.accuracies = [];        // timing accuracy 0–100 per note (hit or miss)
    gameState.totalNotes = level.notes.length;
    gameState.combo = 0;
    gameState.maxCombo = 0;
    gameState.hits = 0;
    gameState.misses = 0;
    gameState.isPaused = false;
    gameState.isPlaying = true;
    gameState.pressedKeys.clear(); // Reset pressed keys
    
    // Unlock new keys based on level progression
    unlockNewKeys(levelId);
    
    document.getElementById('level-name').textContent = level.name;
    updateUI();
    
    showScreen('game-screen');
    
    // Start game loop
    gameState.startTime = Date.now();
    createNotes(level);
    startGameLoop(level);
    
    // Start soundtrack
    startSoundtrack(level);
}

function createNotes(level) {
    const notesContainer = document.getElementById('notes-container');
    notesContainer.innerHTML = '';
    
    const gameArea = document.getElementById('game-area');
    const gameAreaHeight = gameArea.offsetHeight;
    const targetY = gameAreaHeight; // Target line at bottom
    const startY = 0;
    const keysContainer = document.getElementById('keys-container');
    
    // Calculate key positions based on layout
    const getKeyPosition = (key) => {
        const keyIndex = availableKeys.indexOf(key);
        const keyDisplays = Array.from(keysContainer.querySelectorAll('.key-display'));
        const keyDisplay = keyDisplays[keyIndex];
        
        if (keyDisplay) {
            const rect = keyDisplay.getBoundingClientRect();
            const gameAreaRect = gameArea.getBoundingClientRect();
            return {
                left: rect.left - gameAreaRect.left + rect.width / 2,
                width: rect.width
            };
        } else {
            // Fallback: calculate based on CSS layout
            const keyWidth = 80;
            const keyGap = 16;
            const totalWidth = availableKeys.length * keyWidth + (availableKeys.length - 1) * keyGap;
            const startX = (gameArea.offsetWidth - totalWidth) / 2;
            return {
                left: startX + keyIndex * (keyWidth + keyGap) + keyWidth / 2,
                width: keyWidth
            };
        }
    };
    
    level.notes.forEach((noteData, index) => {
        const noteTime = noteData.time;
        const beatsPerSecond = level.bpm / 60;
        const noteStartY = startY - (noteTime * beatsPerSecond * NOTE_SPEED);
        
        // Create a note for each key
        noteData.keys.forEach((key, keyIdx) => {
            const note = document.createElement('div');
            note.className = `note ${noteData.type}`;
            note.dataset.noteIndex = index;
            note.dataset.key = key;
            note.dataset.keys = noteData.keys.join(',');
            note.dataset.time = noteData.time;
            note.dataset.type = noteData.type;
            
            // Display key
            note.textContent = key;
            
            // Position above corresponding key
            const keyPos = getKeyPosition(key);
            note.style.left = `${keyPos.left}px`;
            note.style.width = `${keyPos.width}px`;
            note.style.top = `${noteStartY}px`;
            note.style.transform = 'translateX(-50%)';
            note.style.height = '70px';
            
            notesContainer.appendChild(note);
        });
    });
}

function startGameLoop(level) {
    // Cancel any existing game loop so retry doesn't double/triple speed
    if (gameState.gameLoopRequestId != null) {
        cancelAnimationFrame(gameState.gameLoopRequestId);
        gameState.gameLoopRequestId = null;
    }
    
    const gameArea = document.getElementById('game-area');
    const gameAreaHeight = gameArea.offsetHeight;
    const targetY = gameAreaHeight; // Target line at bottom
    const beatsPerSecond = level.bpm / 60;
    
    let lastFrameTime = Date.now();
    
    function gameLoop() {
        gameState.gameLoopRequestId = null;
        if (!gameState.isPlaying || gameState.isPaused) {
            gameState.gameLoopRequestId = requestAnimationFrame(gameLoop);
            return;
        }
        
        // Calculate actual frame time for accurate movement
        const now = Date.now();
        const frameTime = (now - lastFrameTime) / 1000;
        lastFrameTime = now;
        const actualFrameTime = Math.min(frameTime, 0.033); // Cap at ~30fps minimum
        
        const currentTime = (Date.now() - gameState.startTime) / 1000;
        const notes = document.querySelectorAll('.note:not(.missed)');
        
        notes.forEach(note => {
            const noteTime = parseFloat(note.dataset.time);
            const noteY = parseFloat(note.style.top) || 0;
            
            if (!note.classList.contains('hit')) {
                const newY = noteY + (NOTE_SPEED * actualFrameTime);
                if (newY >= noteY) {
                    note.style.top = `${newY}px`;
                }
                
                const timeSinceNote = currentTime - noteTime;
                const noteHeight = parseFloat(note.style.height) || 70;
                const noteCenterY = newY + noteHeight / 2;
                if (noteCenterY > targetY + PIXEL_TOLERANCE * 2 && timeSinceNote > GOOD_WINDOW * 1.5 && !note.classList.contains('missed') && !note.classList.contains('hit')) {
                    const noteKeys = note.dataset.keys.split(',');
                    const keyStillHeld = noteKeys.some(k => {
                        const keyEl = document.querySelector(`[data-key="${k}"]`);
                        return keyEl && keyEl.classList.contains('active');
                    });
                    if (!keyStillHeld || timeSinceNote > GOOD_WINDOW * 2) {
                        missNote(note);
                    }
                }
            }
        });
        
        // Check for press notes at target line
        const pressNotesAtTarget = document.querySelectorAll('.note:not(.missed):not(.hit)');
        pressNotesAtTarget.forEach(note => {
            const noteTime = parseFloat(note.dataset.time);
            const timeDiff = currentTime - noteTime;
            const noteY = parseFloat(note.style.top) || 0;
            const noteHeight = parseFloat(note.style.height) || 70;
            const noteCenterY = noteY + noteHeight / 2;
            const distanceFromTarget = Math.abs(noteCenterY - targetY);
            
            const withinTimeWindow = Math.abs(timeDiff) <= GOOD_WINDOW;
            const withinPositionWindow = distanceFromTarget <= PIXEL_TOLERANCE * 2;
            const canHit = withinPositionWindow || (withinTimeWindow && distanceFromTarget < 150);
            
            if (canHit) {
                const noteKeys = note.dataset.keys.split(',');
                const isMultiNote = noteKeys.length > 1;
                const allKeysPressed = noteKeys.every(k => {
                    const keyEl = document.querySelector(`[data-key="${k}"]`);
                    return keyEl && keyEl.classList.contains('active');
                });
                const singleKeyMatch = !isMultiNote && noteKeys.length > 0;
                
                if ((isMultiNote && allKeysPressed) || (singleKeyMatch && document.querySelector(`[data-key="${noteKeys[0]}"]`)?.classList.contains('active'))) {
                    if (!note.classList.contains('hit')) {
                        hitNote(note, distanceFromTarget, timeDiff);
                    }
                }
            }
        });
        
        // Periodic check for level completion (in case some notes slip through)
        if (Math.floor(currentTime * 10) % 10 === 0) { // Check every 0.1 seconds
            checkLevelComplete();
        }
        
        gameState.gameLoopRequestId = requestAnimationFrame(gameLoop);
    }
    
    gameLoop();
}

function handleKeyDown(event) {
    if (!gameState.isPlaying || gameState.isPaused) return;
    
    let key = event.key.toUpperCase();
    
    // Map semicolon key
    if (key === ';' || key === ':') {
        key = ';';
    }
    
    if (!availableKeys.includes(key)) return;
    
    event.preventDefault();
    
    // Track pressed key
    gameState.pressedKeys.add(key);
    
    // Update key display
    const keyDisplay = document.querySelector(`[data-key="${key}"]`);
    if (keyDisplay) {
        keyDisplay.classList.add('active');
    }
    
    // Check for notes
    checkNoteHit(key, true);
}

function handleKeyUp(event) {
    if (!gameState.isPlaying || gameState.isPaused) return;
    
    let key = event.key.toUpperCase();
    
    // Map semicolon key
    if (key === ';' || key === ':') {
        key = ';';
    }
    
    if (!availableKeys.includes(key)) return;
    
    event.preventDefault();
    
    // Remove from pressed keys
    gameState.pressedKeys.delete(key);
    
    // Update key display
    const keyDisplay = document.querySelector(`[data-key="${key}"]`);
    if (keyDisplay) {
        keyDisplay.classList.remove('active');
    }
}

function checkNoteHit(pressedKey, isKeyDown) {
    if (!isKeyDown) return; // Only check on key down
    if (!gameState.currentLevel) return; // No level loaded
    
    const currentTime = (Date.now() - gameState.startTime) / 1000;
    const level = levels[gameState.currentLevel];
    if (!level) return;
    
    const gameArea = document.getElementById('game-area');
    const gameAreaHeight = gameArea.offsetHeight;
    const targetY = gameAreaHeight; // Target line at bottom
    
    const notes = document.querySelectorAll('.note:not(.missed):not(.hit)');
    
    notes.forEach(note => {
        const noteTime = parseFloat(note.dataset.time);
        const noteType = note.dataset.type;
        const noteKeys = note.dataset.keys.split(',');
        const timeDiff = currentTime - noteTime;
        
        // Check visual position as primary check
        const noteY = parseFloat(note.style.top) || 0;
        const noteHeight = parseFloat(note.style.height) || 70;
        const noteCenterY = noteY + noteHeight / 2;
        const distanceFromTarget = Math.abs(noteCenterY - targetY);
        
        // Check if this note matches the pressed key(s)
        const isMultiNote = noteKeys.length > 1;
        const allKeysPressed = noteKeys.every(k => {
            const keyEl = document.querySelector(`[data-key="${k}"]`);
            return keyEl && keyEl.classList.contains('active');
        });
        
        // Validate key match - use OR logic: either time-based OR position-based (more lenient)
        const withinTimeWindow = Math.abs(timeDiff) <= GOOD_WINDOW;
        const withinPositionWindow = distanceFromTarget <= PIXEL_TOLERANCE * 2; // More lenient
        
        // Allow hit if note is close to target line OR within time window
        const canHit = withinPositionWindow || (withinTimeWindow && distanceFromTarget < 150);
        
        // Validate key match and timing
        if (noteType === 'press' && !isMultiNote && noteKeys[0] === pressedKey) {
            if (canHit) {
                hitNote(note, distanceFromTarget, timeDiff);
            }
        } else if (noteType === 'multi-press' && allKeysPressed) {
            if (canHit) {
                hitNote(note, distanceFromTarget, timeDiff);
            }
        }
    });
}

function hitNote(note, distance, timeDiff) {
    const noteIndex = note.dataset.noteIndex;
    const allNotes = document.querySelectorAll(`[data-note-index="${noteIndex}"]`);
    
    // Hide all notes for this action - mark as hit (not missed)
    allNotes.forEach(n => {
        n.classList.add('hit');
        n.classList.remove('missed'); // Remove missed if it was added
        n.style.display = 'none';
    });
    
    // Timing-based accuracy: 100% at perfect, scales down to 50% at good window edge
    const absTime = Math.abs(timeDiff);
    let accuracy = 100;
    if (absTime > PERFECT_WINDOW) {
        if (absTime >= GOOD_WINDOW) {
            accuracy = 50;
        } else {
            accuracy = 100 - 50 * (absTime - PERFECT_WINDOW) / (GOOD_WINDOW - PERFECT_WINDOW);
        }
    }
    gameState.accuracies.push(accuracy);
    gameState.hits++;
    gameState.combo++;
    gameState.maxCombo = Math.max(gameState.maxCombo, gameState.combo);
    
    updateUI();
    
    // Check if level is complete
    checkLevelComplete();
}

function missNote(note) {
    if (note.classList.contains('hit')) return;
    
    const noteIndex = note.dataset.noteIndex;
    const allNotes = document.querySelectorAll(`[data-note-index="${noteIndex}"]`);
    allNotes.forEach(n => {
        n.classList.add('missed');
        n.style.opacity = '0.3';
        // Hide missed notes after a moment
        setTimeout(() => {
            n.style.display = 'none';
        }, 500);
    });
    
    gameState.accuracies.push(0); // Miss = 0% for average
    gameState.combo = 0;
    gameState.misses++;
    updateUI();
    
    // Check if level is complete after missing
    setTimeout(() => {
        checkLevelComplete();
    }, 600);
}

function checkLevelComplete() {
    if (!gameState.isPlaying) return; // Already completed
    
    const level = levels[gameState.currentLevel];
    if (!level) return;
    
    const currentTime = (Date.now() - gameState.startTime) / 1000;
    const lastNoteTime = Math.max(...level.notes.map(n => n.time));
    const timeSinceLastNote = currentTime - lastNoteTime;
    
    // Check for notes that are not missed AND not hit
    const remainingNotes = document.querySelectorAll('.note:not(.missed):not(.hit)');
    
    // Also check if notes are visible (not hidden)
    const visibleRemainingNotes = Array.from(remainingNotes).filter(note => {
        return note.style.display !== 'none' && !note.classList.contains('missed') && !note.classList.contains('hit');
    });
    
    // Show end screen if:
    // 1. No remaining notes, OR
    // 2. Enough time has passed since last note (3 seconds) - ensures end screen shows even with misses
    const enoughTimePassed = timeSinceLastNote >= 3.0;
    
    if (visibleRemainingNotes.length === 0 || enoughTimePassed) {
        // Small delay to ensure all animations complete
        setTimeout(() => {
            if (gameState.isPlaying) { // Double check we're still playing
                completeLevel();
            }
        }, 100);
    }
}

function completeLevel() {
    gameState.isPlaying = false;
    stopSoundtrack();
    
    // Final score = average timing accuracy over all notes
    const finalAvg = gameState.accuracies.length > 0
        ? gameState.accuracies.reduce((a, b) => a + b, 0) / gameState.accuracies.length
        : 0;
    const totalJudged = gameState.hits + gameState.misses;
    const hitRate = totalJudged > 0 ? (gameState.hits / totalJudged) * 100 : 0;
    
    gameState.levelProgress[gameState.currentLevel] = {
        score: Math.round(finalAvg),
        accuracy: hitRate,
        maxCombo: gameState.maxCombo
    };
    localStorage.setItem('levelProgress', JSON.stringify(gameState.levelProgress));
    
    // Show results: Score = average timing %, Accuracy = hit rate
    document.getElementById('final-score').textContent = Math.round(finalAvg) + '%';
    document.getElementById('final-accuracy').textContent = Math.round(hitRate) + '%';
    document.getElementById('final-combo').textContent = gameState.maxCombo;
    
    showScreen('results-screen');
    initializeLevelSelect(); // Update level select
}

function nextLevel() {
    const [set, num] = gameState.currentLevel.split('-');
    let nextLevelId = null;
    
    if (num === 'x') {
        // Main level completed, go to next set's first practice level
        const nextSet = parseInt(set) + 1;
        nextLevelId = `${nextSet}-1`;
    } else {
        // Practice level completed, go to next practice or main level
        const nextNum = parseInt(num) + 1;
        if (levels[`${set}-${nextNum}`]) {
            nextLevelId = `${set}-${nextNum}`;
        } else {
            // All practice levels done, go to main level
            nextLevelId = `${set}-x`;
        }
    }
    
    if (nextLevelId && levels[nextLevelId] && isLevelUnlocked(nextLevelId)) {
        startLevel(nextLevelId);
    } else {
        showScreen('main-menu');
        resetGameState();
    }
}

function retryLevel() {
    startLevel(gameState.currentLevel);
}

function pauseGame() {
    gameState.isPaused = true;
    pauseSoundtrack();
    showScreen('pause-screen');
}

function resumeGame() {
    gameState.isPaused = false;
    resumeSoundtrack();
    showScreen('game-screen');
}

function quitGame() {
    gameState.isPlaying = false;
    stopSoundtrack();
    resetGameState();
    showScreen('main-menu');
}

function resetGameState() {
    gameState.isPlaying = false;
    gameState.isPaused = false;
    stopSoundtrack();
    document.getElementById('notes-container').innerHTML = '';
}

function updateUI() {
    // Score = average timing accuracy (0–100%)
    const avgAccuracy = gameState.accuracies.length > 0
        ? gameState.accuracies.reduce((a, b) => a + b, 0) / gameState.accuracies.length
        : 100;
    document.getElementById('score').textContent = `Score: ${Math.round(avgAccuracy)}%`;
    document.getElementById('combo').textContent = `Combo: ${gameState.combo}`;
    const total = gameState.hits + gameState.misses;
    const hitRate = total > 0 ? (gameState.hits / total) * 100 : 100;
    document.getElementById('accuracy').textContent = `Accuracy: ${Math.round(hitRate)}%`;
}

function playHitSound() {
    // Hit feedback disabled for cleaner mix
}

// Key to frequency (Hz) - C4 scale so the level notes form the melody
const KEY_FREQUENCIES = {
    'A': 261.63,  // C4
    'S': 293.66,  // D4
    'D': 329.63,  // E4
    'F': 349.23,  // F4
    'J': 392.00,  // G4
    'K': 440.00,  // A4
    'L': 493.88,  // B4
    ';': 523.25   // C5
};

// I-V-vi-IV in C (C2, G2, A2, F2) for main level bass
const SONG_BASS_ROOTS = [65.41, 98.00, 110.00, 87.31];

// Main level melody: C major only (C D E F G A B = scale degrees 1–7), in Hz.
const C_MAJOR = [261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88];
// Longer phrase (scale degrees 1–7). Stays in key.
const SONG_MELODY_DEGREES = [
    1, 3, 5, 3, 1, 2, 3, 1, 5, 5, 6, 5, 4, 3, 2, 1,
    3, 5, 6, 5, 3, 4, 5, 3, 1, 1, 2, 3, 4, 5, 4, 3,
    5, 6, 5, 4, 3, 2, 1, 2, 3, 4, 5, 4, 3, 2, 1, 1,
    1, 3, 5, 3, 1, 5, 4, 3, 2, 1, 2, 3, 2, 1, 1, 1
];
// Backing chords (I, V, vi, IV in C): root, third, fifth in Hz (lower octave for pad).
const SONG_BACKING_CHORDS = [
    [130.81, 164.81, 196.00],
    [98.00, 123.47, 146.83],
    [110.00, 130.81, 164.81],
    [87.31, 110.00, 130.81]
];

// Soundtrack: play at the exact real time each note reaches the target line
function startSoundtrack(level) {
    if (!gameState.audioContext) return;
    
    stopSoundtrack();
    
    gameState.soundtrackBPM = level.bpm;
    const isMainLevel = gameState.currentLevel === '1-x' || gameState.currentLevel === '2-x';
    
    const gameArea = document.getElementById('game-area');
    const targetY = gameArea ? gameArea.offsetHeight : 400;
    const beatsPerSecond = level.bpm / 60;
    const timeToReachTarget = (targetY - 35) / NOTE_SPEED;
    const beatIntervalMs = 60000 / level.bpm;
    
    // Group notes by time so same-time keys play as a chord
    const timeToKeys = new Map();
    level.notes.forEach(note => {
        const t = note.time;
        const keys = note.keys;
        if (!timeToKeys.has(t)) timeToKeys.set(t, new Set());
        keys.forEach(k => timeToKeys.get(t).add(k));
    });
    
    const masterGain = gameState.audioContext.createGain();
    masterGain.gain.value = 0.22;
    masterGain.connect(gameState.audioContext.destination);
    
    function playKick(now) {
        const ctx = gameState.audioContext;
        const kick = ctx.createOscillator();
        const kickGain = ctx.createGain();
        kick.type = 'sine';
        kick.frequency.setValueAtTime(90, now);
        kick.frequency.exponentialRampToValueAtTime(40, now + 0.12);
        kickGain.gain.setValueAtTime(0.35, now);
        kickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        kick.connect(kickGain);
        kickGain.connect(masterGain);
        kick.start(now);
        kick.stop(now + 0.12);
    }
    
    function playBassNote(freq, now) {
        const ctx = gameState.audioContext;
        const bass = ctx.createOscillator();
        const bassGain = ctx.createGain();
        bass.type = 'sine';
        bass.frequency.value = freq < 150 ? freq : Math.min(120, freq * 0.5);
        bassGain.gain.setValueAtTime(0.12, now);
        bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        bass.connect(bassGain);
        bassGain.connect(masterGain);
        bass.start(now);
        bass.stop(now + 0.2);
    }
    
    function playHiHat(now, open) {
        const ctx = gameState.audioContext;
        const hh = ctx.createOscillator();
        const hhGain = ctx.createGain();
        hh.type = 'square';
        hh.frequency.value = 8000;
        hhGain.gain.setValueAtTime(open ? 0.04 : 0.025, now);
        hhGain.gain.exponentialRampToValueAtTime(0.001, now + (open ? 0.08 : 0.04));
        hh.connect(hhGain);
        hhGain.connect(masterGain);
        hh.start(now);
        hh.stop(now + (open ? 0.08 : 0.04));
    }
    
    function playChordAtTime(keys, isSong) {
        if (!gameState.isPlaying) return;
        if (gameState.isPaused) return;
        const ctx = gameState.audioContext;
        const now = ctx.currentTime;
        const duration = 0.12;
        
        if (!isSong) {
            playKick(now);
            const freqs = Array.from(keys).map(k => KEY_FREQUENCIES[k] || 261.63);
            playBassNote(Math.min(...freqs), now);
        }
        
        const freqs = Array.from(keys).map(k => KEY_FREQUENCIES[k] || 261.63);
        freqs.forEach((freq) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.value = freq;
            gain.gain.setValueAtTime(0.14 / Math.max(1, freqs.length), now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + duration);
            osc.connect(gain);
            gain.connect(masterGain);
            osc.start(now);
            osc.stop(now + duration);
        });
    }
    
    function playSongMelodyOnBeat(melodyIndex, now) {
        if (!gameState.isPlaying) return;
        if (gameState.isPaused) return;
        const ctx = gameState.audioContext;
        const duration = 0.18;
        const degree = SONG_MELODY_DEGREES[melodyIndex % SONG_MELODY_DEGREES.length];
        const root = C_MAJOR[degree - 1];
        const third = root * Math.pow(2, 4/12);
        [root, third].forEach((freq) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.value = freq;
            gain.gain.setValueAtTime(0.08, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + duration);
            osc.connect(gain);
            gain.connect(masterGain);
            osc.start(now);
            osc.stop(now + duration);
        });
    }
    
    function playBackingChord(chordIndex, now) {
        if (!gameState.isPlaying) return;
        if (gameState.isPaused) return;
        const ctx = gameState.audioContext;
        const duration = 0.5;
        const freqs = SONG_BACKING_CHORDS[chordIndex % SONG_BACKING_CHORDS.length];
        freqs.forEach((freq) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.value = freq;
            gain.gain.setValueAtTime(0.06, now);
            gain.gain.exponentialRampToValueAtTime(0.008, now + duration);
            osc.connect(gain);
            gain.connect(masterGain);
            osc.start(now);
            osc.stop(now + duration);
        });
    }
    
    if (!isMainLevel) {
        timeToKeys.forEach((keys, noteTime) => {
            const realHitTimeSeconds = timeToReachTarget + noteTime * beatsPerSecond;
            const delayMs = Math.max(0, realHitTimeSeconds * 1000);
            const id = setTimeout(() => {
                playChordAtTime(keys, false);
            }, delayMs);
            gameState.soundtrackTimeouts.push(id);
        });
    } else {
        // Main levels: beat is tied to notes – kick, bass, hi-hat and melody only when a note reaches the line
        const orderedNoteTimes = [...timeToKeys.keys()].sort((a, b) => a - b);
        orderedNoteTimes.forEach((noteTime, index) => {
            const realHitTimeSeconds = timeToReachTarget + noteTime * beatsPerSecond;
            const delayMs = Math.max(0, realHitTimeSeconds * 1000);
            const id = setTimeout(() => {
                const now = gameState.audioContext.currentTime;
                playKick(now);
                playBassNote(SONG_BASS_ROOTS[index % 4], now);
                playHiHat(now, index % 2 === 1);
                playBackingChord(index % 4, now);
                playSongMelodyOnBeat(index, now);
            }, delayMs);
            gameState.soundtrackTimeouts.push(id);
        });
    }
}

function stopSoundtrack() {
    if (gameState.soundtrackInterval) {
        clearTimeout(gameState.soundtrackInterval);
        clearInterval(gameState.soundtrackInterval);
        gameState.soundtrackInterval = null;
    }
    gameState.soundtrackTimeouts.forEach(id => clearTimeout(id));
    gameState.soundtrackTimeouts = [];
    
    gameState.soundtrackNodes.forEach(({ node, gain }) => {
        try {
            node.stop();
            gain.disconnect();
        } catch (e) {}
    });
    gameState.soundtrackNodes = [];
}

function pauseSoundtrack() {
    gameState.soundtrackNodes.forEach(({ gain }) => {
        gain.gain.value = 0;
    });
}

function resumeSoundtrack() {
    gameState.soundtrackNodes.forEach(({ gain }, index) => {
        if (index === 0) gain.gain.value = 0.25; // Bass
        else if (index === 1) gain.gain.value = 0.15; // Melody
        else if (index === 2) gain.gain.value = 0.1; // Harmony
    });
}
