
const starsContainer = document.getElementById("stars");

for (let i = 0; i < 75; i++) {
    const star = document.createElement("span");

    star.className = "star";
    star.textContent = Math.random() > 0.5 ? "✦" : "✧";

    star.style.left = Math.random() * 100 + "%";
    star.style.top = Math.random() * 100 + "%";
    star.style.fontSize = (Math.random() * 10 + 5) + "px";
    star.style.animationDelay = Math.random() * 5 + "s";
    star.style.animationDuration = (Math.random() * 4 + 3) + "s";

    starsContainer.appendChild(star);
}


// ورود به صفحه سورپرایز

const enterButton = document.getElementById("enterButton");
const hero = document.querySelector(".hero");
const surpriseSection = document.getElementById("surpriseSection");

enterButton.addEventListener("click", () => {
    hero.style.display = "none";
    surpriseSection.classList.add("visible");

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

    playSong();
});

// اطلاعات آهنگ‌ها

const songs = [
    {
        title: "آهنگ شماره یک",
        artist: "موسیقی اول",
        src: "assets/music/song1.mp3",
        cover: "🌸"
    },
    {
        title: "آهنگ شماره دو",
        artist: "موسیقی دوم",
        src: "assets/music/song2.mp3",
        cover: "🌈"
    },
    {
        title: "آهنگ شماره سه",
        artist: "موسیقی سوم",
        src: "assets/music/song3.mp3",
        cover: "🦄"
    }
];

const audio = document.getElementById("audioPlayer");
const playButton = document.getElementById("playButton");
const nextButton = document.getElementById("nextButton");
const prevButton = document.getElementById("prevButton");
const volumeSlider = document.getElementById("volumeSlider");

const songTitle = document.getElementById("songTitle");
const songArtist = document.getElementById("songArtist");
const albumArt = document.getElementById("albumArt");
const playlist = document.getElementById("playlist");

let currentSong = 0;


// انتخاب آهنگ

function loadSong(index) {
    currentSong = index;

    const song = songs[currentSong];

    audio.src = song.src;

    songTitle.textContent = song.title;
    songArtist.textContent = song.artist;
    albumArt.textContent = song.cover;

    document.querySelectorAll(".playlist-item").forEach((item, i) => {
        item.classList.toggle("active", i === currentSong);
    });
}


// ساخت پلی‌لیست

songs.forEach((song, index) => {
    const item = document.createElement("button");

    item.className = "playlist-item";

    item.innerHTML = `
        <span>${song.cover} ${song.title}</span>
        <small>پخش آهنگ ←</small>
    `;

    item.addEventListener("click", () => {
        loadSong(index);
        playSong();
    });

    playlist.appendChild(item);
});


// پخش آهنگ

function playSong() {
    audio.play()
        .then(() => {
            playButton.textContent = "Ⅱ";
        })
        .catch(() => {
            playButton.textContent = "▶";
        });
}


// توقف و ادامه

playButton.addEventListener("click", () => {
    if (audio.paused) {
        playSong();
    } else {
        audio.pause();
        playButton.textContent = "▶";
    }
});


// آهنگ بعدی

function nextSong() {
    loadSong((currentSong + 1) % songs.length);
    playSong();
}

nextButton.addEventListener("click", nextSong);


// آهنگ قبلی

prevButton.addEventListener("click", () => {
    loadSong((currentSong - 1 + songs.length) % songs.length);
    playSong();
});


// رفتن خودکار به آهنگ بعدی

audio.addEventListener("ended", nextSong);


// کنترل صدا

audio.volume = 0.7;

volumeSlider.addEventListener("input", () => {
    audio.volume = Number(volumeSlider.value);
});


// بارگذاری آهنگ اول

loadSong(0);

// باز و بسته کردن نامه تولد

const letterContainer = document.getElementById("letterContainer");
const envelopeButton = document.getElementById("envelopeButton");

envelopeButton.addEventListener("click", () => {

    const isOpen = letterContainer.classList.toggle("open");

    envelopeButton.setAttribute("aria-expanded", isOpen);

    if (isOpen) {
        envelopeButton.querySelector(".envelope-hint").textContent =
            "نامه باز شد 💜";
    } else {
        envelopeButton.querySelector(".envelope-hint").textContent =
            "برای باز کردن لمس کن";
    }

});

/* ==================================
   PAGE NAVIGATION
================================== */

const goToCardsButton = document.getElementById("goToCardsButton");


const letterMusicPage = document.getElementById("surpriseSection");
const cardsPage = document.getElementById("cardsPage");

// ورود به صفحه کارت‌ها

goToCardsButton.addEventListener("click", () => {

    letterMusicPage.style.display = "none";
    cardsPage.classList.add("visible");

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

});



/* ==================================
   FUN CARDS INTERACTION
================================== */

const giftCards = document.querySelectorAll(".gift-card");
const giftCounter = document.getElementById("giftCounter");

let openedGifts = 0;

giftCards.forEach((card) => {

    card.addEventListener("click", () => {

        if (card.classList.contains("open")) {
            return;
        }

        card.classList.add("open");
        openedGifts++;

        if (openedGifts === 3) {

            giftCounter.textContent =
                "هر سه کارت باز شدن! تولدت مبارک زهرا! 🎉";

        } else {

            giftCounter.textContent =
                `${openedGifts} تا از ۳ کارت باز شده! 💜`;

        }

    });

});
