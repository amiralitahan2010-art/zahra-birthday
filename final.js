
const blowButton = document.getElementById("blowButton");
const wishText = document.getElementById("wishText");
const finalMessage = document.getElementById("finalMessage");
const flames = document.querySelectorAll(".flame");

const canvas = document.getElementById("confettiCanvas");
const ctx = canvas.getContext("2d");

let confetti = [];
let animationFrame = null;

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

resizeCanvas();
window.addEventListener("resize", resizeCanvas);

// ساخت کاغذرنگی‌ها
function createConfetti() {
    const colors = [
        "#f5a9d6",
        "#b99aff",
        "#ffe28a",
        "#a8e6cf",
        "#91c9ff",
        "#ffffff"
    ];

    confetti = [];

    for (let i = 0; i < 180; i++) {
        confetti.push({
            x: Math.random() * canvas.width,
            y: -Math.random() * canvas.height,
            width: Math.random() * 9 + 4,
            height: Math.random() * 13 + 6,
            color: colors[Math.floor(Math.random() * colors.length)],
            speed: Math.random() * 3 + 2,
            rotation: Math.random() * 360,
            rotationSpeed: Math.random() * 8 - 4,
            sway: Math.random() * 2 - 1
        });
    }

    if (animationFrame) {
        cancelAnimationFrame(animationFrame);
    }

    animateConfetti();
}

// انیمیشن بارش کاغذرنگی
function animateConfetti() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    confetti.forEach((piece) => {
        piece.y += piece.speed;
        piece.x += piece.sway;
        piece.rotation += piece.rotationSpeed;

        ctx.save();

        ctx.translate(piece.x, piece.y);
        ctx.rotate(piece.rotation * Math.PI / 180);

        ctx.fillStyle = piece.color;
        ctx.fillRect(
            -piece.width / 2,
            -piece.height / 2,
            piece.width,
            piece.height
        );

        ctx.restore();
    });

    confetti = confetti.filter(
        piece => piece.y < canvas.height + 30
    );

    if (confetti.length > 0) {
        animationFrame = requestAnimationFrame(animateConfetti);
    } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        animationFrame = null;
    }
}

// فوت کردن شمع‌ها
blowButton.addEventListener("click", () => {

    // جلوگیری از چند بار کلیک
    blowButton.disabled = true;

    // خاموش شدن شمع‌ها
    flames.forEach((flame, index) => {
        setTimeout(() => {
            flame.classList.add("off");
        }, index * 180);
    });

    wishText.textContent = "آرزوت رو کردی؟ پس اینم سورپرایزت! ✨";

    // شروع بارش کاغذرنگی
    createConfetti();

    // نمایش پیام نهایی
    setTimeout(() => {
        finalMessage.classList.remove("hidden");

        wishText.textContent = "امیدوارم قشنگ‌ترین آرزوهات برآورده بشن 💜";

        blowButton.textContent = "تولدت مبارک زهرا! 🎂";
    }, 900);

});
