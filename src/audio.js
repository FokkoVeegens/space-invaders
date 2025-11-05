// Audio context for sound effects
const audioContext = new (window.AudioContext || window.webkitAudioContext)();

// Sound effects functions
export function playShootSound() {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.type = 'square';
    oscillator.frequency.setValueAtTime(400, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(200, audioContext.currentTime + 0.1);
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.1);
}

export function playExplosionSound() {
    // Create white noise for realistic explosion
    const bufferSize = audioContext.sampleRate * 0.4;
    const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
    const data = buffer.getChannelData(0);
    
    // Fill with white noise
    for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
    }
    
    const noise = audioContext.createBufferSource();
    noise.buffer = buffer;
    
    const filter = audioContext.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1000, audioContext.currentTime);
    filter.frequency.exponentialRampToValueAtTime(100, audioContext.currentTime + 0.3);
    filter.Q.setValueAtTime(1, audioContext.currentTime);
    
    const gainNode = audioContext.createGain();
    
    noise.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    // Sharp attack, quick decay like a real explosion
    gainNode.gain.setValueAtTime(0, audioContext.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.6, audioContext.currentTime + 0.01);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.35);
    
    noise.start(audioContext.currentTime);
    noise.stop(audioContext.currentTime + 0.4);
}

export function playGameOverSound() {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(440, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(110, audioContext.currentTime + 0.6);
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.6);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.6);
}

export function playLevelCompleteSound() {
    // Happy victory jingle in C major
    const victoryNotes = [
        { freq: 523, duration: 0.15 },  // C
        { freq: 659, duration: 0.15 },  // E
        { freq: 784, duration: 0.15 },  // G
        { freq: 1047, duration: 0.4 }   // C (high, longer)
    ];
    
    let startTime = audioContext.currentTime;
    
    victoryNotes.forEach((note) => {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(note.freq, startTime);
        
        gainNode.gain.setValueAtTime(0, startTime);
        gainNode.gain.linearRampToValueAtTime(0.3, startTime + 0.01);
        gainNode.gain.setValueAtTime(0.3, startTime + note.duration - 0.05);
        gainNode.gain.linearRampToValueAtTime(0, startTime + note.duration);
        
        oscillator.start(startTime);
        oscillator.stop(startTime + note.duration);
        
        startTime += note.duration;
    });
}

// Background music control
let backgroundMusicInterval = null;
let currentNote = 0;
let backgroundMusicGain = null;

// Dark, menacing melody in G minor - inspired by dramatic sci-fi themes
const musicNotes = [
    { freq: 196, duration: 500 },  // G
    { freq: 196, duration: 500 },  // G
    { freq: 196, duration: 500 },  // G
    { freq: 156, duration: 350 },  // Eb
    { freq: 233, duration: 150 },  // Bb
    { freq: 196, duration: 500 },  // G
    { freq: 156, duration: 350 },  // Eb
    { freq: 233, duration: 150 },  // Bb
    { freq: 196, duration: 1000 }, // G (long)
    { freq: 294, duration: 500 },  // D
    { freq: 294, duration: 500 },  // D
    { freq: 294, duration: 500 },  // D
    { freq: 311, duration: 350 },  // Eb
    { freq: 233, duration: 150 },  // Bb
    { freq: 185, duration: 500 },  // F#
    { freq: 156, duration: 350 },  // Eb
    { freq: 233, duration: 150 },  // Bb
    { freq: 196, duration: 1000 }  // G (long)
];

export function startBackgroundMusic(gameState) {
    if (backgroundMusicGain) {
        stopBackgroundMusic();
    }
    
    backgroundMusicGain = audioContext.createGain();
    backgroundMusicGain.connect(audioContext.destination);
    backgroundMusicGain.gain.setValueAtTime(0.08, audioContext.currentTime);
    
    function playNextNote() {
        if (!gameState || gameState.paused || gameState.gameOver || gameState.win || gameState.levelComplete) {
            return;
        }
        
        const note = musicNotes[currentNote];
        const oscillator = audioContext.createOscillator();
        const noteGain = audioContext.createGain();
        
        oscillator.connect(noteGain);
        noteGain.connect(backgroundMusicGain);
        
        // Use triangle wave for a darker, more dramatic sound
        oscillator.type = 'triangle';
        oscillator.frequency.setValueAtTime(note.freq, audioContext.currentTime);
        
        // Smooth envelope for dramatic effect
        const now = audioContext.currentTime;
        const noteDuration = note.duration / 1000;
        noteGain.gain.setValueAtTime(0, now);
        noteGain.gain.linearRampToValueAtTime(1, now + 0.05);
        noteGain.gain.setValueAtTime(1, now + noteDuration - 0.1);
        noteGain.gain.linearRampToValueAtTime(0, now + noteDuration);
        
        oscillator.start(now);
        oscillator.stop(now + noteDuration);
        
        currentNote = (currentNote + 1) % musicNotes.length;
        
        backgroundMusicInterval = setTimeout(playNextNote, note.duration);
    }
    
    playNextNote();
}

export function stopBackgroundMusic() {
    if (backgroundMusicInterval) {
        clearTimeout(backgroundMusicInterval);
        backgroundMusicInterval = null;
    }
    if (backgroundMusicGain) {
        backgroundMusicGain.gain.setValueAtTime(0, audioContext.currentTime);
        backgroundMusicGain = null;
    }
    currentNote = 0;
}
