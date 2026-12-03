
const gameArea = document.getElementById("gameArea");
const player = document.getElementById("player");

const scoreText = document.getElementById("score");
const bestScoreText = document.getElementById("bestScore");
const finalScoreText = document.getElementById("finalScore");

const startScreen = document.getElementById("startScreen");
const gameOverScreen = document.getElementById("gameOverScreen");

const startButton = document.getElementById("startButton");
const restartButton = document.getElementById("restartButton");

const leftButton = document.getElementById("leftButton");
const rightButton = document.getElementById("rightButton");

// ------------------------------
// متغیرهای اصلی بازی
// ------------------------------

let score = 0;
let bestScore = Number(localStorage.getItem("lemonBestScore")) || 0;

let playerX = 0;
const playerSpeed = 4.5;

let fallingObjects = [];
let lastSpawnTime = 0;

let spawnInterval = 650;
let difficultyLevel = 0;
const maxDifficulty = 8;


// ------------------------------
// سیستم صوتی بازی
// ------------------------------

let audioContext = null;
let masterGain = null;
let musicGain = null;

let musicTimer = null;
let startMusicTimer = null;

// ساخت سیستم صوتی
function prepareAudio() {
    if (!audioContext) {
        const AudioContextClass =
            window.AudioContext || window.webkitAudioContext;

        if (!AudioContextClass) return;

        audioContext = new AudioContextClass();

        masterGain = audioContext.createGain();
        musicGain = audioContext.createGain();

        masterGain.gain.value = 0.75;
        musicGain.gain.value = 0.25;

        musicGain.connect(masterGain);
        masterGain.connect(audioContext.destination);
    }

    if (audioContext.state === "suspended") {
        audioContext.resume();
    }
}

// تولید یک نت موسیقی
function playTone(
    frequency,
    duration,
    type = "square",
    volume = 0.12,
    startTime = null,
    destination = null
) {
    if (!audioContext) return;

    const now = startTime ?? audioContext.currentTime;

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = type;

    oscillator.frequency.setValueAtTime(frequency, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(
        volume,
        now + 0.015
    );

    gain.gain.exponentialRampToValueAtTime(
        0.001,
        now + duration
    );

    oscillator.connect(gain);

    gain.connect(destination || masterGain);

    oscillator.start(now);
    oscillator.stop(now + duration + 0.03);
}

// ------------------------------
// صدای شروع بازی
// ------------------------------

function playStartSound() {
    if (!audioContext) return;

    const now = audioContext.currentTime;

    const notes = [
        [392, 0],
        [523, 0.16],
        [659, 0.32],
        [784, 0.48],
        [1046, 0.68]
    ];

    notes.forEach(([frequency, delay]) => {
        playTone(
            frequency,
            0.18,
            "square",
            0.12,
            now + delay
        );
    });
}

// ------------------------------
// موسیقی پس‌زمینه آرکید
// ------------------------------

function playMusicPhrase() {
    if (!audioContext || !gameRunning) return;

    const now = audioContext.currentTime;

    // ملودی اصلی
    const melody = [
        659, 784, 988, 784,
        880, 784, 659, 523
    ];

    melody.forEach((frequency, index) => {
        playTone(
            frequency,
            0.17,
            "square",
            0.055,
            now + index * 0.20,
            musicGain
        );
    });

    // صدای بم پس‌زمینه
    const bass = [
        131, 196, 165, 196
    ];

    bass.forEach((frequency, index) => {
        playTone(
            frequency,
            0.32,
            "triangle",
            0.065,
            now + index * 0.40,
            musicGain
        );
    });
}

function startBackgroundMusic() {
    stopBackgroundMusic();

    if (!audioContext || !gameRunning) return;

    playMusicPhrase();

    musicTimer = setInterval(() => {
        playMusicPhrase();
    }, 1900);
}

function stopBackgroundMusic() {
    if (musicTimer) {
        clearInterval(musicTimer);
        musicTimer = null;
    }
}

// ------------------------------
// صدای گرفتن لیمو
// ------------------------------

function playLemonSound() {
    if (!audioContext) return;

    const now = audioContext.currentTime;

    playTone(784, 0.10, "square", 0.10, now);
    playTone(1175, 0.13, "square", 0.09, now + 0.09);
}

// ------------------------------
// صدای اخطار برخورد با سنگ
// ------------------------------

function playErrorSound() {
    if (!audioContext) return;

    const now = audioContext.currentTime;

    playTone(220, 0.20, "sawtooth", 0.17, now);
    playTone(145, 0.30, "sawtooth", 0.15, now + 0.17);
}

// ------------------------------
// صدای اختصاصی پایان بازی
// ------------------------------

function playGameOverSound() {
    if (!audioContext) return;

    const now = audioContext.currentTime;

    const notes = [
        [659, 0],
        [587, 0.20],
        [523, 0.40],
        [440, 0.65],
        [392, 0.95]
    ];

    notes.forEach(([frequency, delay]) => {
        playTone(
            frequency,
            0.28,
            "square",
            0.12,
            now + delay
        );
    });

    playTone(
        110,
        0.75,
        "triangle",
        0.12,
        now + 0.95
    );
}

// ------------------------------
// اطلاعات رکورد
// ------------------------------

bestScoreText.textContent = bestScore;

// تنظیم موقعیت شخصیت
function resetPlayer() {
    playerX = (gameArea.clientWidth - player.offsetWidth) / 2;

    player.style.left = playerX + "px";
    player.style.transform = "none";
}

// ------------------------------
// ساخت لیمو و سنگ
// ------------------------------


function createObject() {
    const object = document.createElement("div");

    // احتمال سنگ با افزایش سختی بیشتر می‌شود
    const rockChance = Math.min(
        0.40 + difficultyLevel * 0.025,
        0.60
    );

    const isRock = Math.random() < rockChance;
    const size = isRock ? 34 : 29;

    object.className = "falling-object";
    object.textContent = isRock ? "🪨" : "🍋";

    object.style.position = "absolute";
    object.style.top = "-45px";
    object.style.left =
        Math.random() * (gameArea.clientWidth - size) + "px";

    object.style.width = size + "px";
    object.style.height = size + "px";
    object.style.fontSize = size + "px";
    object.style.lineHeight = size + "px";
    object.style.textAlign = "center";
    object.style.zIndex = "2";

    gameArea.appendChild(object);

    const speedMultiplier = 1 + difficultyLevel * 0.12;

    fallingObjects.push({
        element: object,
        y: -45,

        speed: isRock
            ? (5 + Math.random() * 2.5) * speedMultiplier
            : (4 + Math.random() * 2) * speedMultiplier,

        type: isRock ? "rock" : "lemon"
    });
}

function updateDifficulty() {
    const newLevel = Math.min(
        Math.floor(score / 5),
        maxDifficulty
    );

    if (newLevel !== difficultyLevel) {
        difficultyLevel = newLevel;

        // افزایش سرعت تولید اشیا
        spawnInterval = Math.max(
            260,
            650 - difficultyLevel * 45
        );
    }
}


// بررسی برخورد
function isColliding(a, b) {
    return (
        a.left < b.right &&
        a.right > b.left &&
        a.top < b.bottom &&
        a.bottom > b.top
    );
}

// ------------------------------
// پایان بازی
// ------------------------------

function endGame() {
    if (!gameRunning) return;

    gameRunning = false;

    cancelAnimationFrame(animationId);

    stopBackgroundMusic();

    if (startMusicTimer) {
        clearTimeout(startMusicTimer);
        startMusicTimer = null;
    }

    playErrorSound();

    setTimeout(() => {
        playGameOverSound();
    }, 350);

    finalScoreText.textContent = score;
    gameOverScreen.classList.remove("hidden");

    if (score > bestScore) {
        bestScore = score;

        localStorage.setItem("lemonBestScore", bestScore);
        bestScoreText.textContent = bestScore;
    }
}

// ------------------------------
// حلقه اصلی بازی
// ------------------------------

function gameLoop(timestamp) {
    if (!gameRunning) return;

    // حرکت شخصیت
    if (movingLeft) playerX -= playerSpeed;
    if (movingRight) playerX += playerSpeed;

    const maxX = gameArea.clientWidth - player.offsetWidth;

    playerX = Math.max(0, Math.min(playerX, maxX));

    player.style.left = playerX + "px";

    // تولید اشیای جدید
    if (timestamp - lastSpawnTime > spawnInterval) {
        createObject();
        lastSpawnTime = timestamp;
    }

    const playerRect = player.getBoundingClientRect();

    // حرکت و بررسی برخورد
    for (let i = fallingObjects.length - 1; i >= 0; i--) {
        const obj = fallingObjects[i];

        obj.y += obj.speed;
        obj.element.style.top = obj.y + "px";

        const objectRect = obj.element.getBoundingClientRect();

        if (isColliding(playerRect, objectRect)) {

            if (obj.type === "rock") {
                endGame();
                return;
            }

            
            
            score++;
            scoreText.textContent = score;

            updateDifficulty();
            playLemonSound();

            obj.element.remove();
            fallingObjects.splice(i, 1);

            continue;
        }

        // حذف اشیای خارج‌شده
        if (obj.y > gameArea.clientHeight) {
            obj.element.remove();
            fallingObjects.splice(i, 1);
        }
    }

    animationId = requestAnimationFrame(gameLoop);
}

// ------------------------------
// شروع بازی
// ------------------------------

function startGame() {
    prepareAudio();

    if (!audioContext) return;

    stopBackgroundMusic();

    if (startMusicTimer) {
        clearTimeout(startMusicTimer);
        startMusicTimer = null;
    }

    
    score = 0;
    scoreText.textContent = score;

    difficultyLevel = 0;
    spawnInterval = 650;


    fallingObjects.forEach(obj => obj.element.remove());
    fallingObjects = [];

    movingLeft = false;
    movingRight = false;

    gameOverScreen.classList.add("hidden");
    startScreen.classList.add("hidden");

    resetPlayer();

    gameRunning = true;

    lastSpawnTime = performance.now();

    // پخش صدای شروع
    playStartSound();

    // شروع موسیقی پس‌زمینه پس از ملودی شروع
    startMusicTimer = setTimeout(() => {
        if (gameRunning) {
            startBackgroundMusic();
        }
    }, 1100);

    animationId = requestAnimationFrame(gameLoop);
}

// ------------------------------
// کنترل کیبورد
// ------------------------------

document.addEventListener("keydown", (event) => {
    if (!gameRunning) return;

    if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") {
        movingLeft = true;
        event.preventDefault();
    }

    if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") {
        movingRight = true;
        event.preventDefault();
    }
});

document.addEventListener("keyup", (event) => {
    if (
        event.key === "ArrowLeft" ||
        event.key.toLowerCase() === "a"
    ) {
        movingLeft = false;
    }

    if (
        event.key === "ArrowRight" ||
        event.key.toLowerCase() === "d"
    ) {
        movingRight = false;
    }
});

// ------------------------------
// کنترل لمسی
// ------------------------------

function setupButton(button, direction) {
    button.addEventListener("pointerdown", (event) => {
        event.preventDefault();

        if (direction === "left") {
            movingLeft = true;
        } else {
            movingRight = true;
        }
    });

    button.addEventListener("pointerup", () => {
        movingLeft = false;
        movingRight = false;
    });

    button.addEventListener("pointerleave", () => {
        movingLeft = false;
        movingRight = false;
    });

    button.addEventListener("pointercancel", () => {
        movingLeft = false;
        movingRight = false;
    });
}

setupButton(leftButton, "left");
setupButton(rightButton, "right");

// ------------------------------
// دکمه‌های شروع و تکرار
// ------------------------------

startButton.addEventListener("click", startGame);
restartButton.addEventListener("click", startGame);

// تنظیم موقعیت هنگام تغییر اندازه
window.addEventListener("resize", () => {
    if (!gameRunning) {
        resetPlayer();
    } else {
        playerX = Math.min(
            playerX,
            gameArea.clientWidth - player.offsetWidth
        );

        player.style.left = playerX + "px";
    }
});

resetPlayer();


