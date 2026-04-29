const board = document.getElementById('board');
const cells = document.querySelectorAll('.cell');
const gameMode = document.getElementById('gameMode');
const resetBtn = document.getElementById('resetBtn');
const prevResultDisplay = document.getElementById('prevResult');
const stopwatchDisplay = document.getElementById('stopwatch');

let currentPlayer = 'X';
let gameState = ["", "", "", "", "", "", "", "", ""];
let gameActive = true;
let seconds = 0;
let timer;

window.onload = () => {
    const lastResult = localStorage.getItem('lastTicTacToeResult');
    if (lastResult) prevResultDisplay.innerText = lastResult;
    startTimer();
};

const winningConditions = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
];

function startTimer() {
    clearInterval(timer);
    seconds = 0;
    timer = setInterval(() => {
        seconds++;
        let mins = Math.floor(seconds / 60);
        let secs = seconds % 60;
        stopwatchDisplay.innerText = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }, 1000);
}

function handleCellClick(e) {
    const clickedCell = e.target;
    const index = parseInt(clickedCell.getAttribute('data-index'));

    // Only allow move if cell is empty and game is active
    if (gameState[index] !== "" || !gameActive) return;

    // Player move (Always X if vs CPU, or current player if PvP)
    makeMove(index, currentPlayer);

    // If game is still active and mode is CPU, let CPU move
    if (gameActive && gameMode.value === 'cpu') {
        // Disable board temporarily so user can't click during CPU "thinking"
        gameActive = false; 
        setTimeout(() => {
            cpuMove();
            if (gameState.includes("")) gameActive = true; // Re-enable after CPU move
        }, 500);
    }
}

function makeMove(index, player) {
    gameState[index] = player;
    cells[index].innerText = player;
    cells[index].style.color = player === 'X' ? '#e94560' : '#4ecca3'; // Visual distinction

    if (checkWinner()) {
        endGame(`Winner: ${player}`);
    } else if (!gameState.includes("")) {
        endGame("Draw!");
    } else {
        // Swap turn
        currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    }
}

function cpuMove() {
    let emptyCells = gameState.map((val, idx) => val === "" ? idx : null).filter(val => val !== null);
    if (emptyCells.length > 0) {
        let randomIdx = emptyCells[Math.floor(Math.random() * emptyCells.length)];
        makeMove(randomIdx, 'O');
    }
}

function checkWinner() {
    return winningConditions.some(condition => {
        return condition.every(index => {
            return gameState[index] === currentPlayer;
        });
    });
}

function endGame(message) {
    gameActive = false;
    clearInterval(timer);
    prevResultDisplay.innerText = message;
    localStorage.setItem('lastTicTacToeResult', message);
    setTimeout(() => alert(message), 100);
}

function resetGame() {
    gameState = ["", "", "", "", "", "", "", "", ""];
    gameActive = true;
    currentPlayer = 'X';
    cells.forEach(cell => {
        cell.innerText = "";
        cell.style.color = "white";
    });
    startTimer();
}

cells.forEach(cell => cell.addEventListener('click', handleCellClick));
resetBtn.addEventListener('click', resetGame);