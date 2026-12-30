
// ================================
// KBC QUESTIONS
// ================================

const questions = [
    {
        question: "Bharat ka rashtriya pashu kaun hai?",
        options: ["Sher", "Hathi", "Bagh", "Mor"],
        answer: 2
    },
    {
        question: "Bharat ki rajdhani kya hai?",
        options: ["Mumbai", "New Delhi", "Kolkata", "Chennai"],
        answer: 1
    },
    {
        question: "HTML ka full form kya hai?",
        options: [
            "Hyper Text Markup Language",
            "High Text Machine Language",
            "Hyper Tool Markup Language",
            "Home Text Markup Language"
        ],
        answer: 0
    },
    {
        question: "Computer ka brain kise kaha jata hai?",
        options: ["RAM", "Hard Disk", "CPU", "Monitor"],
        answer: 2
    },
    {
        question: "Red Planet kise kaha jata hai?",
        options: ["Venus", "Mars", "Jupiter", "Saturn"],
        answer: 1
    },
    {
        question: "JavaScript ka use kisliye hota hai?",
        options: [
            "Web pages ko interactive banane ke liye",
            "Computer hardware banane ke liye",
            "Operating system install karne ke liye",
            "Printer repair karne ke liye"
        ],
        answer: 0
    },
    {
        question: "Taj Mahal kis shahar mein sthit hai?",
        options: ["Delhi", "Jaipur", "Agra", "Lucknow"],
        answer: 2
    },
    {
        question: "Python programming language ke creator kaun hain?",
        options: [
            "James Gosling",
            "Guido van Rossum",
            "Dennis Ritchie",
            "Bjarne Stroustrup"
        ],
        answer: 1
    },
    {
        question: "World Wide Web ke inventor kaun hain?",
        options: [
            "Bill Gates",
            "Steve Jobs",
            "Tim Berners-Lee",
            "Mark Zuckerberg"
        ],
        answer: 2
    },
    {
        question: "Binary number system mein kitne digits hote hain?",
        options: ["2", "8", "10", "16"],
        answer: 0
    }
];

// ================================
// PRIZE MONEY
// ================================

const prizes = [
    10000, 40000, 80000, 160000, 320000,
    640000, 1250000, 2500000, 5000000, 70000000
];

// ================================
// GAME VARIABLES
// ================================

let currentQuestion = 0;
let winningAmount = 0;
let answered = false;
let gameOver = false;

let usedFifty = false;
let usedAudience = false;
let usedPhone = false;

// ================================
// KBC HINDI VOICE
// ================================

function speak(text) {
    if (!("speechSynthesis" in window)) return;

    window.speechSynthesis.cancel();

    let voice = new SpeechSynthesisUtterance(text);

    voice.lang = "hi-IN";
    voice.rate = 0.85;
    voice.pitch = 0.85;
    voice.volume = 1;

    let voices = window.speechSynthesis.getVoices();

    let hindiVoice = voices.find(v =>
        v.lang.toLowerCase().includes("hi")
    );

    if (hindiVoice) {
        voice.voice = hindiVoice;
    }

    window.speechSynthesis.speak(voice);
}

// ================================
// LOAD QUESTION
// ================================

function loadQuestion() {

    answered = false;

    const q = questions[currentQuestion];

    document.getElementById("questionNumber").innerText =
        `Question ${currentQuestion + 1} of ${questions.length}`;

    document.getElementById("question").innerText = q.question;

    const letters = ["A", "B", "C", "D"];

    q.options.forEach((option, index) => {

        const button = document.getElementById("option" + index);

        button.innerText = `${letters[index]}. ${option}`;

        button.disabled = false;
        button.classList.remove("correct", "wrong");
        button.style.visibility = "visible";
    });

    document.getElementById("message").innerText = "";
    document.getElementById("lifelineResult").innerText = "";
    document.getElementById("nextBtn").disabled = true;

    updatePrizeList();

    // Question voice
    speak(
        `Aapka agla sawaal hai. ${q.question}`
    );
}

// ================================
// CHECK ANSWER
// ================================

function checkAnswer(selected) {

    if (answered || gameOver) return;

    answered = true;

    const correct = questions[currentQuestion].answer;

    const buttons = document.querySelectorAll(".options button");

    buttons.forEach(button => button.disabled = true);

    buttons[correct].classList.add("correct");

    if (selected === correct) {

        winningAmount = prizes[currentQuestion];

        document.getElementById("winningAmount").innerText =
            formatMoney(winningAmount);

        document.getElementById("message").innerText =
            "🎉 Correct Answer! Congratulations!";

        updatePrizeList();

        if (currentQuestion === questions.length - 1) {

            gameOver = true;

            document.getElementById("message").innerText =
                "🏆 Congratulations! You won ₹7,00,00,000!";

            speak("Bahut bahut badhai! Aap saat crore rupaye jeet gaye hain!");

            disableLifelines();

        } else {

            speak("Bilkul sahi jawab! Bahut khoob!");

            document.getElementById("nextBtn").disabled = false;
        }

    } else {

        buttons[selected].classList.add("wrong");

        gameOver = true;

        document.getElementById("message").innerText =
            "❌ Wrong Answer! Game Over!";

        speak("Maaf kijiye, aapka jawab galat hai. Khel yahin samapt hota hai.");

        disableLifelines();
    }
}

// ================================
// NEXT QUESTION
// ================================

function nextQuestion() {

    if (!answered || gameOver) return;

    currentQuestion++;

    if (currentQuestion < questions.length) {
        loadQuestion();
    }
}

// ================================
// FORMAT MONEY
// ================================

function formatMoney(amount) {
    return "₹" + amount.toLocaleString("en-IN");
}

// ================================
// UPDATE PRIZE LIST
// ================================

function updatePrizeList() {

    const items = document.querySelectorAll("#prizeList li");

    items.forEach(item => {

        const level = Number(item.dataset.level);

        item.classList.remove("active", "won");

        if (level <= currentQuestion) {
            item.classList.add("won");
        } else if (
            level === currentQuestion + 1 &&
            !gameOver && !answered
        ) {
            item.classList.add("active");
        }
    });

    if (answered && !gameOver) {

        const wonItem = document.querySelector(
            `[data-level="${currentQuestion + 1}"]`
        );

        if (wonItem) wonItem.classList.add("won");
    }
}

// ================================
// 50-50 LIFELINE
// ================================

function fiftyFifty() {

    if (usedFifty || answered || gameOver) return;

    usedFifty = true;

    document.getElementById("fiftyBtn").disabled = true;

    const correct = questions[currentQuestion].answer;

    const wrongOptions = [0, 1, 2, 3].filter(
        index => index !== correct
    );

    wrongOptions.sort(() => Math.random() - 0.5);

    wrongOptions.slice(0, 2).forEach(index => {

        const button = document.getElementById("option" + index);

        button.style.visibility = "hidden";
        button.disabled = true;
    });

    document.getElementById("lifelineResult").innerText =
        "50-50 Lifeline Used! Two wrong options removed.";

    speak("Aapne pachaas pachaas lifeline ka istemal kiya hai.");
}

// ================================
// AUDIENCE POLL
// ================================

function audiencePoll() {

    if (usedAudience || answered || gameOver) return;

    usedAudience = true;

    document.getElementById("audienceBtn").disabled = true;

    const correct = questions[currentQuestion].answer;

    const letters = ["A", "B", "C", "D"];

    const percentages = [10, 10, 10, 10];

    percentages[correct] = 70;

    const pollText = percentages.map(
        (value, index) => `${letters[index]}: ${value}%`
    ).join(" | ");

    document.getElementById("lifelineResult").innerText =
        "📊 Audience Poll (Simulated): " + pollText;

    speak("Aaiye dekhte hain darshakon ki rai kya hai.");
}

// ================================
// PHONE A FRIEND
// ================================

function phoneFriend() {

    if (usedPhone || answered || gameOver) return;

    usedPhone = true;

    document.getElementById("phoneBtn").disabled = true;

    const correct = questions[currentQuestion].answer;

    const letters = ["A", "B", "C", "D"];

    document.getElementById("lifelineResult").innerText =
        `📞 Friend says: I think option ${letters[correct]} is correct!`;

    speak(`Aapke dost ka kehna hai ki option ${letters[correct]} sahi ho sakta hai.`);
}

// ================================
// DISABLE LIFELINES
// ================================

function disableLifelines() {

    document.getElementById("fiftyBtn").disabled = true;
    document.getElementById("audienceBtn").disabled = true;
    document.getElementById("phoneBtn").disabled = true;
}

// ================================
// RESTART GAME
// ================================

function restartGame() {

    window.speechSynthesis.cancel();

    currentQuestion = 0;
    winningAmount = 0;

    answered = false;
    gameOver = false;

    usedFifty = false;
    usedAudience = false;
    usedPhone = false;

    document.getElementById("winningAmount").innerText = "₹0";

    document.getElementById("fiftyBtn").disabled = false;
    document.getElementById("audienceBtn").disabled = false;
    document.getElementById("phoneBtn").disabled = false;

    speak("Chaliye khel ko dobara shuru karte hain!");

    loadQuestion();
}

// ================================
// START GAME
// ================================

function startGame() {

    speak("Deviyon aur sajjano, swagat hai aapka Kaun Banega Crorepati mein!");

    setTimeout(() => {
        loadQuestion();
    }, 4000);
}

// Start game after page loads
window.speechSynthesis.onvoiceschanged = () => {
    // Browser voices ready
};

startGame();
