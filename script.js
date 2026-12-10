const prefixes = ["021", "022", "027"];
let score = 0;

const scoreEl = document.querySelector(".score");

function updateScore() {
    scoreEl.textContent = "Score: " + score;
}
function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function phoneNumber(digits = 7) {
    const prefix = prefixes[randomInt(0, prefixes.length - 1)];
    const body = String(randomInt(0, 10 ** digits - 1)).padStart(digits, "0");
    return prefix + body;
}

const output = document.getElementById("output");
const answer = document.getElementById("answer");
const ellipse = document.querySelector(".ellipse");

// bounce effect
const k = 0.1;
const dampening = 0.85;
const target = 1;

let scale = 0;
let velocity = 0;
let running = false;
let current = "";

function animate() {
    const force = k * (target - scale);
    velocity = dampening * (velocity + force);
    scale += velocity;
    ellipse.style.transform = `scale(${scale})`;

    if (Math.abs(target - scale) < 0.0005 && Math.abs(velocity) < 0.0005) {
        scale = target;
        ellipse.style.transform = `scale(${target})`;
        running = false;
        return;
    }
    requestAnimationFrame(animate);
}

function bounce(startScale = 0) {
    scale = startScale;
    velocity = 0;
    if (!running) {
        running = true;
        requestAnimationFrame(animate);
    }
}

const FADE_DELAY = 5000; // ms before the digits fade
let fadeTimer;

function showNext() {
    current = phoneNumber();
    output.textContent = current;

    // lock input until the digits have faded
    answer.disabled = true;
    answer.value = "";

    output.classList.remove("is-faded");
    clearTimeout(fadeTimer);
    fadeTimer = setTimeout(() => {
        output.classList.add("is-faded");
    }, FADE_DELAY);
}

//unlock after fade-out complete
output.addEventListener("transitionend", (e) => {
    if (e.propertyName === "opacity" && output.classList.contains("is-faded")) {
        answer.disabled = false;
        answer.focus();
    }
});

// check what was entered against the displayed number
function checkEntry(entered) {
    if (entered === current) {
        answer.value = "";
        score++;
        updateScore();
        showNext();
        bounce(0.6);
        return true;
    }

    wrongAnswer();
    return false;
}

function wrongAnswer() {
    score = 0;
    updateScore();
    // lock  input and stop any pending fade
    answer.disabled = true;
    answer.value = "";
    clearTimeout(fadeTimer);

    // reuse ellipse text for the message
    output.classList.remove("is-faded");
    output.textContent = "Incorrect";

    let count = 3;
    setTimeout(function tick() {
        if (count === 0) {
            showNext();   // new number, locks input until it fades
            bounce(0.6);
            return;
        }
        output.textContent = count;
        count--;
        setTimeout(tick, 1000);
    }, 1000);
}
answer.addEventListener("input", () => {
    // keep digits only
    answer.value = answer.value.replace(/\D/g, "");
    // check automatically once the full number has been typed
    if (answer.value.length === current.length) {
        checkEntry(answer.value);
    }
});

updateScore();
showNext();
bounce(0);