// Initial scores
let scoreA = 0;
let scoreB = 0;

// Words for players A and B
const wordsForA = ['wasserballfeld', 'schwimmersilhouette', 'sonderurlaub', 'konfettiregen', 'gaskocher', 'frachtcontainer', 'motorrad', 'wohnzimmerecke', 'beifahrerplatz', 'katzensprung', 'arbeitsvertrag'];
const wordsForB = ['schön', 'sich', 'dich', 'alles', 'euch', 'wir', 'es', 'besser', 'niemand', 'wahr'];

// Guessed words
const guessedWordsA = [];
const guessedWordsB = [];

// Counters for "alles" and "wir"
let countAlles = 0;
let countWir = 0;

document.addEventListener('DOMContentLoaded', () => {
    const guessButton = document.getElementById('guess-button');
    const guessedWordInput = document.getElementById('guessed-word');
    const resultText = document.getElementById('result');
    const scoreAText = document.getElementById('score-A');
    const scoreBText = document.getElementById('score-B');
    const resetButton = document.getElementById('reset-button');

    guessButton.addEventListener('click', () => {
        const guessedWord = guessedWordInput.value.toLowerCase();
        resultText.textContent = 'Kein Tor!';

        if (wordsForA.includes(guessedWord) && !guessedWordsA.includes(guessedWord)) {
            resultText.textContent = 'Tor!';
            scoreA++;
            guessedWordsA.push(guessedWord);
        } else if (wordsForB.includes(guessedWord) && !guessedWordsB.includes(guessedWord)) {
            if (guessedWord === 'alles') {
                countAlles++;
                if (countAlles <= 2) {
                    resultText.textContent = 'Tor!';
                    scoreB++;
                    if (countAlles === 2) {
                        guessedWordsB.push(guessedWord);
                    }
                }
            } else if (guessedWord === 'wir') {
                countWir++;
                if (countWir <= 2) {
                    resultText.textContent = 'Tor!';
                    scoreB++;
                    if (countWir === 2) {
                        guessedWordsB.push(guessedWord);
                    }
                }
            } else {
                resultText.textContent = 'Tor!';
                scoreB++;
                guessedWordsB.push(guessedWord);
            }
        } else {
            if (scoreA === 11 && scoreB === 12) {
                resultText.textContent = 'Spielende. Alle Tore wurden erraten.';
            }
        }

        guessedWordInput.value = '';
        scoreAText.textContent = scoreA;
        scoreBText.textContent = scoreB;
    });

    resetButton.addEventListener('click', () => {
        scoreA = 0;
        scoreB = 0;
        guessedWordsA.length = 0;
        guessedWordsB.length = 0;
        countAlles = 0;
        countWir = 0;

        guessedWordInput.value = '';
        resultText.textContent = '';
        scoreAText.textContent = scoreA;
        scoreBText.textContent = scoreB;
    });
});
