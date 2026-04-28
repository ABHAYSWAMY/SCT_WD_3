const cells = Array.from(document.querySelectorAll(".cell"));
const statusText = document.getElementById("status");
const restartBtn = document.getElementById("restart");
const pvpBtn = document.getElementById("pvp");
const aiBtn = document.getElementById("ai");
const scoreX = document.getElementById("score-x");
const scoreO = document.getElementById("score-o");
const scoreDraw = document.getElementById("score-draw");

const winPatterns = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];

const state = {
    board: Array(9).fill(""),
    currentPlayer: "X",
    gameActive: true,
    vsComputer: false,
    scores: {
        X: 0,
        O: 0,
        draw: 0
    }
};

cells.forEach(cell => {
    cell.addEventListener("click", handleCellClick);
});

function handleCellClick(event) {
    const index = Number(event.currentTarget.dataset.index);

    if (!state.gameActive || state.board[index] !== "") {
        return;
    }

    if (state.vsComputer && state.currentPlayer === "O") {
        return;
    }

    makeMove(index, state.currentPlayer);

    if (state.vsComputer && state.gameActive && state.currentPlayer === "O") {
        window.setTimeout(makeComputerMove, 350);
    }
}

function makeMove(index, player) {
    state.board[index] = player;
    cells[index].textContent = player;
    cells[index].classList.add(player === "X" ? "x-move" : "o-move");

    const winningPattern = getWinningPattern(player);

    if (winningPattern) {
        endRound(`${player} wins!`, player, winningPattern);
        return;
    }

    if (!state.board.includes("")) {
        endRound("It is a draw.", "draw");
        return;
    }

    state.currentPlayer = player === "X" ? "O" : "X";
    statusText.textContent = state.vsComputer && state.currentPlayer === "O"
        ? "Computer is thinking..."
        : `Player ${state.currentPlayer}'s Turn`;
}

function getWinningPattern(player) {
    return winPatterns.find(pattern => pattern.every(index => state.board[index] === player)) || null;
}

function endRound(message, winner, winningPattern = []) {
    state.gameActive = false;
    statusText.textContent = message;

    if (winner === "X" || winner === "O") {
        state.scores[winner] += 1;
    } else {
        state.scores.draw += 1;
    }

    updateScoreboard();
    highlightWinningCells(winningPattern);
}

function highlightWinningCells(pattern) {
    pattern.forEach(index => {
        cells[index].classList.add("win");
    });
}

function makeComputerMove() {
    if (!state.gameActive) {
        return;
    }

    const bestMove = getBestComputerMove();

    if (bestMove !== null) {
        makeMove(bestMove, "O");
    }
}

function getBestComputerMove() {
    let bestScore = -Infinity;
    let move = null;

    state.board.forEach((value, index) => {
        if (value !== "") {
            return;
        }

        state.board[index] = "O";
        const score = minimax(state.board, 0, false, -Infinity, Infinity);
        state.board[index] = "";

        if (score > bestScore) {
            bestScore = score;
            move = index;
        }
    });

    return move;
}

function minimax(boardState, depth, isMaximizing, alpha, beta) {
    const winner = getBoardWinner(boardState);

    if (winner === "O") {
        return 10 - depth;
    }

    if (winner === "X") {
        return depth - 10;
    }

    if (!boardState.includes("")) {
        return 0;
    }

    if (isMaximizing) {
        let bestScore = -Infinity;

        boardState.forEach((value, index) => {
            if (value !== "") {
                return;
            }

            boardState[index] = "O";
            const score = minimax(boardState, depth + 1, false, alpha, beta);
            boardState[index] = "";

            bestScore = Math.max(bestScore, score);
            alpha = Math.max(alpha, bestScore);
        });

        return bestScore;
    }

    let bestScore = Infinity;

    boardState.forEach((value, index) => {
        if (value !== "") {
            return;
        }

        boardState[index] = "X";
        const score = minimax(boardState, depth + 1, true, alpha, beta);
        boardState[index] = "";

        bestScore = Math.min(bestScore, score);
        beta = Math.min(beta, bestScore);
    });

    return bestScore;
}

function getBoardWinner(boardState) {
    for (const pattern of winPatterns) {
        const [a, b, c] = pattern;

        if (boardState[a] && boardState[a] === boardState[b] && boardState[a] === boardState[c]) {
            return boardState[a];
        }
    }

    return null;
}

function resetBoard() {
    state.board = Array(9).fill("");
    state.currentPlayer = "X";
    state.gameActive = true;

    cells.forEach(cell => cell.textContent = "");
    cells.forEach(cell => cell.classList.remove("win", "x-move", "o-move"));

    statusText.textContent = state.vsComputer ? "Your turn. Player X starts." : "Player X's Turn";
}

function updateScoreboard() {
    scoreX.textContent = state.scores.X;
    scoreO.textContent = state.scores.O;
    scoreDraw.textContent = state.scores.draw;
}

pvpBtn.addEventListener("click", () => {
    state.vsComputer = false;
    pvpBtn.classList.add("active");
    aiBtn.classList.remove("active");
    resetBoard();
});

aiBtn.addEventListener("click", () => {
    state.vsComputer = true;
    aiBtn.classList.add("active");
    pvpBtn.classList.remove("active");
    resetBoard();
});

restartBtn.addEventListener("click", () => {
    resetBoard();
});

updateScoreboard();
resetBoard();