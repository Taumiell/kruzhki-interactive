document.addEventListener('DOMContentLoaded', () => {

//кнопка запрыгнуть

const enterBtn = document.querySelector(".btn-enter");
const accessSection = document.querySelector(".access");

enterBtn.addEventListener("click", () => {
    accessSection.scrollIntoView({
        behavior: "smooth"
    });
});

//переключения фоток 

const avatars = [
    "images/2-access/avatar-1.svg",
    "images/2-access/avatar-2.svg",
    "images/2-access/avatar-3.svg",
    "images/2-access/avatar-4.svg"
];

let currentAvatar = 0;

const avatarImg = document.getElementById("avatar-img");
const btnLeft = document.querySelector(".form-left-arrows-left");
const btnRight = document.querySelector(".form-left-arrows-right");

// обновление картинки
function updateAvatar() {
    avatarImg.src = avatars[currentAvatar];
}

btnRight.addEventListener("click", () => {
    currentAvatar++;
    if (currentAvatar >= avatars.length) {
        currentAvatar = 0;
    }
    updateAvatar();
});

btnLeft.addEventListener("click", () => {
    currentAvatar--;
    if (currentAvatar < 0) {
        currentAvatar = avatars.length - 1;
    }
    updateAvatar();
});

//форма 

const nameInput = document.querySelector('input[placeholder="имя"]');
const lastnameInput = document.querySelector('input[placeholder="фамилия"]');
const dateInput = document.querySelector('input[placeholder="дата рождения"], input[type="date"]');
const accessBtn = document.querySelector('.access-btn');
const lockImg = document.querySelector('.lock img');

let formConfirmed = false;
let maxScrollY = 0;
let touchStartY = 0;

function updateScrollLimit() {
    if (!accessSection) return;
    maxScrollY = Math.max(
        0,
        accessSection.offsetTop + accessSection.offsetHeight - window.innerHeight
    );
}

updateScrollLimit();
window.addEventListener('resize', updateScrollLimit);

window.addEventListener('scroll', () => {
    if (!formConfirmed && window.scrollY > maxScrollY) {
        window.scrollTo(0, maxScrollY);
    }
});

//колесо

window.addEventListener('wheel', (e) => {
    if (formConfirmed) return;

    const tryingScrollDown = e.deltaY > 0;

    if (window.scrollY >= maxScrollY && tryingScrollDown) {
        e.preventDefault();
    }
}, { passive: false });

// сенсор
window.addEventListener('touchstart', (e) => {
    touchStartY = e.touches[0].clientY;
}, { passive: true });

window.addEventListener('touchmove', (e) => {
    if (formConfirmed) return;

    const touchY = e.touches[0].clientY;
    const tryingScrollDown = touchY < touchStartY;

    if (window.scrollY >= maxScrollY && tryingScrollDown) {
        e.preventDefault();
    }
}, { passive: false });

// клавиатура
window.addEventListener('keydown', (e) => {
    if (formConfirmed) return;

    const keysDown = ['ArrowDown', 'PageDown', 'Space'];

    if (keysDown.includes(e.code) && window.scrollY >= maxScrollY) {
        e.preventDefault();
    }
});

accessBtn.addEventListener('click', () => {
    const name = nameInput.value.trim();
    const lastname = lastnameInput.value.trim();
    const dateValue = dateInput.value;

    if (!name || !lastname || !dateValue) {
        showPopup(
            "кажется ты ввел данные не до конца, попробуй снова",
            "продолжить",
            () => {}
        );
        return;
    }

    const today = new Date();
    const inputDate = new Date(dateValue);

    let months =
        (today.getFullYear() - inputDate.getFullYear()) * 12 +
        (today.getMonth() - inputDate.getMonth());

    if (today.getDate() < inputDate.getDate()) {
        months--;
    }

    if (months < 2) {
        showPopup(
            "упс... тебе еще нужно подрасти!",
            "продолжить",
            () => {}
        );
        return;
    }

    formConfirmed = true;

    if (lockImg) {
        lockImg.src = "images/2-access/lock-unlocked.svg";
    }

    showPopup(
        "ваш пропуск подтвержден",
        "продолжить",
        () => {}
    );
});

//предупреждение

const warnings = document.querySelectorAll(".warning");

warnings.forEach(warning => {
    const img = warning.querySelector(".warning-img");

    warning.addEventListener("click", () => {
        img.classList.toggle("hidden");
    });
});

// меню

const cards = document.querySelectorAll('.menu-card');

cards.forEach(card => {
    const img = card.querySelector('.menu-img');
    const content = card.querySelector('.menu-card-content');

    card.addEventListener('click', () => {
    img.classList.toggle('hidden');
    content.classList.toggle('hidden');

    card.classList.toggle('show-content');
});
});

// сцена

const instruments = document.querySelectorAll('.instrument');

instruments.forEach(inst => {
    inst.addEventListener('click', () => {
        inst.classList.toggle('active');
    });
});

//игра

const maze = document.getElementById("maze");
const restartBtn = document.getElementById("restartGame");

if (!maze) {
    console.log('Элемент лабиринта не найден');
    return;
}

// 1 - ничего, 0 - дорога, 2 - птица, 4 - дом
const initialMap = [
    [1,1,0,1,1,1,1,1,1,1,1,1,1,1],
    [1,1,0,1,1,1,0,0,0,0,0,0,0,1],
    [1,1,0,0,1,1,0,1,1,1,1,1,0,1],
    [1,1,1,0,1,1,0,0,0,0,2,0,0,1],
    [1,1,0,0,1,1,1,1,0,1,1,0,1,1],
    [1,1,0,1,1,1,1,0,0,1,1,0,1,1],
    [1,0,0,0,1,1,1,0,1,1,0,0,0,1],
    [1,2,1,0,1,0,0,0,1,1,0,1,2,1],
    [1,0,0,0,0,0,1,1,1,1,0,0,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,4,1,1]
];

let map = JSON.parse(JSON.stringify(initialMap));
let mousePos = { x: 2, y: 0 }; // спавн

function drawMaze() {
maze.innerHTML = "";
maze.style.gridTemplateColumns = "repeat(14, 50px)";
maze.style.gridTemplateRows = "repeat(10, 50px)";

map.forEach((row, y) => {
    row.forEach((cell, x) => {
        const div = document.createElement("div");
        div.classList.add("cell");

        if (cell === 1) {
            div.classList.add("wall");
        } else {
            div.classList.add("path");
            if (cell === 2) {
                div.classList.add("bird");
            }
        }

        // кузнечик
        if (x === mousePos.x && y === mousePos.y) {
            const grasshopper = document.createElement("div");
            grasshopper.style.width = "40px"; 
            grasshopper.style.height = "40px";
            grasshopper.style.backgroundColor = "#CCFF00";
            grasshopper.style.borderRadius = "50%";
            div.appendChild(grasshopper);
        }
        
        maze.appendChild(div);
    });
});
}

const popup = document.getElementById("popup");
const popupText = document.getElementById("popup-text");
const popupBtn = document.getElementById("popup-btn");

function showPopup(text, buttonText, onClick) {
popupText.textContent = text;     
popupBtn.textContent = buttonText; 

popup.classList.remove("hidden"); 

popupBtn.onclick = () => {
    popup.classList.add("hidden"); 
    onClick(); 
};
}

const questionButtons = document.querySelectorAll(".btn-question");

questionButtons.forEach(btn => {
btn.addEventListener("click", () => {
    showPopup(
        btn.dataset.text, 
        "продолжить",
        () => {}
    );
});
});

function moveMouse(dx, dy) {
    if (!popup.classList.contains("hidden")) return;
    const nx = mousePos.x + dx;
    const ny = mousePos.y + dy;

    // границыы
    if (ny < 0 || ny >= map.length || nx < 0 || nx >= map[0].length) return;

    const cell = map[ny][nx];
    if (cell === 1) return;

    if (cell === 2) {
        showPopup(
            "Птица поймала кузнечика!",
            "начать заново",
            resetGame
        );
    }

    if (cell === 4) {
        showPopup(
            "Ура! Кузнечик дома!",
            "закрыть",
            () => {}
        );
    }

    mousePos.x = nx;
    mousePos.y = ny;
    drawMaze();
}

//рестарт

function resetGame() {
    map = JSON.parse(JSON.stringify(initialMap));
    mousePos = { x: 2, y: 0 };
    drawMaze();
}

if (restartBtn) {
    restartBtn.addEventListener('click', resetGame);
}

// клавиатура
document.addEventListener("keydown", e => {
    if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") moveMouse(0, -1);
    if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") moveMouse(0, 1);
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") moveMouse(-1, 0);
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") moveMouse(1, 0);
});

// экран
document.getElementById("btn-up")?.addEventListener("click", () => moveMouse(0, -1));
document.getElementById("btn-down")?.addEventListener("click", () => moveMouse(0, 1));
document.getElementById("btn-left")?.addEventListener("click", () => moveMouse(-1, 0));
document.getElementById("btn-right")?.addEventListener("click", () => moveMouse(1, 0));

drawMaze();

// игра с кубиком

const cups = document.querySelectorAll('.cup');
const diceLayer = document.querySelector('.dice-layer');

let winningCup = null;

function initGame() {

    document.querySelectorAll('.dice').forEach(d => d.remove());

    cups.forEach(cup => cup.classList.remove('open'));

    const randomIndex = Math.floor(Math.random() * cups.length);
    winningCup = cups[randomIndex];

    const dice = document.createElement('img');
    dice.src = 'images/4-bar/dice.svg';
    dice.classList.add('dice');


    diceLayer.appendChild(dice);

    dice.style.position = 'absolute';
    dice.style.left = (winningCup.offsetLeft + winningCup.offsetWidth / 2) + 'px';
    dice.style.bottom = '70px'; 
    dice.style.transform = 'translateX(-50%)';
}

// клики по стаканам
cups.forEach(cup => {
    cup.addEventListener('click', () => {

        const popup = document.getElementById("popup");
        if (popup && !popup.classList.contains("hidden")) return;

        cup.classList.add('open');

        if (cup === winningCup) {
            showPopup(
                "Поздравляю! Ты угадал(а)! ",
                "сыграть ещё раз",
                initGame
            );
        } else {
            showPopup(
                "Мимо... Попробуй ещё раз",
                "сыграть ещё раз",
                initGame
            );
        }
    });
});

initGame();

//переверни телефон

const rotateWarning = document.getElementById("rotate-warning");

function checkOrientation() {
    const isMobile = window.innerWidth < 640;
    const isPortrait = window.innerHeight > window.innerWidth;

    if (isMobile && isPortrait) {
        rotateWarning.classList.remove("hidden");
        document.body.style.overflow = "hidden";
    } else {
        rotateWarning.classList.add("hidden");
        document.body.style.overflow = "";
    }
}

window.addEventListener("resize", checkOrientation);
window.addEventListener("orientationchange", checkOrientation);

checkOrientation();

});


// p5-фон 

let bubbles = [];
const bubbleCount = 12;
let canvas;

// звук
let drumSound, guitarSound, trumpetSound;
let noteIntervals = {};
let noteToggle = {};

function preload() {
    drumSound = loadSound('music/drums.mp3');
    guitarSound = loadSound('music/bass.mp3');
    trumpetSound = loadSound('music/saxophone.mp3');
}

function setup() {
    const container = document.getElementById("p5-bg");
    if (!canvas) {
        canvas = createCanvas(container.offsetWidth, container.offsetHeight);
        canvas.parent("p5-bg");
    }

    for (let i = 0; i < bubbleCount; i++) {
        bubbles.push(new Bubble(random(width), random(height)));
    }

    setupInstrument('drums', drumSound);
    setupInstrument('guitar', guitarSound);
    setupInstrument('trumpet', trumpetSound);
}

function draw() {
    background("#154287");

    for (let b of bubbles) {
        b.update();
        b.display();
    }
}

class Bubble {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.baseSize = random(25, 60);
        this.size = this.baseSize;
        this.speed = random(0.6, 1.2);
        this.popping = false;
    }

    update() {
        if (!this.popping) {
            this.y -= this.speed;

            if (this.y < 120) this.size += 0.15;
            if (this.y < 50) this.popping = true;

            let d = dist(mouseX, mouseY, this.x, this.y);
            if (d < this.size / 2) this.popping = true;

        } else {
            this.size += 2;
            if (this.size > this.baseSize * 2) this.reset();
        }
    }

    display() {
        noFill();
        stroke(255);
        strokeWeight(6);
        circle(this.x, this.y, this.size);
    }

    reset() {
        this.x = random(width);
        this.y = height + random(80);
        this.baseSize = random(25, 60);
        this.size = this.baseSize;
        this.popping = false;
    }
}

function windowResized() {
    const container = document.getElementById("p5-bg");
    if (canvas) resizeCanvas(container.offsetWidth, container.offsetHeight);
}

function setupInstrument(id, sound) {
    const btn = document.getElementById(id);

    btn.addEventListener('click', () => {
        // первый клик 
        if (!getAudioContext().state === 'running') {
            userStartAudio();
        }

        toggleInstrument(sound, id);
    });
}

function toggleInstrument(sound, id) {
    if (sound.isPlaying()) {
        sound.stop();
        clearInterval(noteIntervals[id]);
        delete noteIntervals[id];
    } else {
        sound.loop();

        if (!noteIntervals[id]) {
            noteIntervals[id] = setInterval(() => spawnNote(id), 800);
        }
    }
}

function spawnNote(id) {
    const inst = document.getElementById(id);

    const note = document.createElement('img');
    note.classList.add('note');

    if (!noteToggle[id]) noteToggle[id] = false;

    note.src = noteToggle[id]
        ? 'images/5-concert/note-one.svg'
        : 'images/5-concert/note-two.svg';

    noteToggle[id] = !noteToggle[id];

    inst.appendChild(note);
    note.style.left = (Math.random() * 10 - 5) + 'px';

    setTimeout(() => note.remove(), 2000);
}