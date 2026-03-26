const boardSize = 15;
const cellSize = 40;
const margin = 20;

let boardState = [];
for (let i = 0; i < boardSize; i++) {
    boardState.push(new Array(boardSize).fill(0));
}

let currentPlayer = 1;
let gameOver = false;

const boardElement = document.getElementById('board');
const currentPlayerSpan = document.getElementById('current-player');
const resetBtn = document.getElementById('reset-btn');

const ghost = document.createElement('div');
ghost.classList.add('ghost', 'black');
boardElement.appendChild(ghost);

const overlay = document.createElement('div');
overlay.className = 'overlay';
const winMessage = document.createElement('div');
winMessage.className = 'win-message';
overlay.appendChild(winMessage);
boardElement.appendChild(overlay);

function updateGhost(e) {
    if (gameOver) {
        ghost.style.display = 'none';
        return;
    }
    const rect = boardElement.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const col = Math.round((x - margin) / cellSize);
    const row = Math.round((y - margin) / cellSize);
    
    if (col >= 0 && col < boardSize && row >= 0 && row < boardSize && boardState[row][col] === 0) {
        ghost.style.display = 'block';
        ghost.style.left = `${margin + col * cellSize}px`;
        ghost.style.top = `${margin + row * cellSize}px`;
        ghost.className = `ghost ${currentPlayer === 1 ? 'black' : 'white'}`;
    } else {
        ghost.style.display = 'none';
    }
}

boardElement.addEventListener('mousemove', updateGhost);
boardElement.addEventListener('mouseleave', () => {
    ghost.style.display = 'none';
});

boardElement.addEventListener('click', (e) => {
    if (gameOver) return;
    
    const rect = boardElement.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const col = Math.round((x - margin) / cellSize);
    const row = Math.round((y - margin) / cellSize);
    
    if (col >= 0 && col < boardSize && row >= 0 && row < boardSize) {
        const exactX = margin + col * cellSize;
        const exactY = margin + row * cellSize;
        
        if (Math.abs(x - exactX) < 18 && Math.abs(y - exactY) < 18) {
             if (boardState[row][col] === 0) {
                 placePiece(row, col);
                 updateGhost(e);
             }
        }
    }
});

function placePiece(row, col) {
    boardState[row][col] = currentPlayer;
    
    const piece = document.createElement('div');
    piece.classList.add('piece', currentPlayer === 1 ? 'black' : 'white');
    piece.dataset.row = row;
    piece.dataset.col = col;
    
    piece.style.left = `${margin + col * cellSize}px`;
    piece.style.top = `${margin + row * cellSize}px`;
    
    boardElement.appendChild(piece);
    
    const winCoords = checkWin(row, col, currentPlayer);
    if (winCoords) {
        gameOver = true;
        highlightWin(winCoords);
        showWin(currentPlayer);
    } else {
        currentPlayer = currentPlayer === 1 ? 2 : 1;
        updateStatus();
    }
}

function updateStatus() {
    if (currentPlayer === 1) {
        currentPlayerSpan.textContent = '黑子';
        currentPlayerSpan.className = 'black-text';
    } else {
        currentPlayerSpan.textContent = '白子';
        currentPlayerSpan.className = 'white-text';
    }
}

function showWin(player) {
    winMessage.textContent = player === 1 ? '黑子獲勝!' : '白子獲勝!';
    overlay.classList.add('active');
    
    updateStatus();
    currentPlayerSpan.textContent = player === 1 ? '黑子獲勝' : '白子獲勝';
}

function highlightWin(coords) {
    coords.forEach(coord => {
        const piece = document.querySelector(`.piece[data-row="${coord.r}"][data-col="${coord.c}"]`);
        if (piece) {
            piece.classList.add('win');
        }
    });
}

function checkWin(row, col, player) {
    const directions = [
        [[0, 1], [0, -1]],
        [[1, 0], [-1, 0]],
        [[1, 1], [-1, -1]],
        [[1, -1], [-1, 1]]
    ];
    
    for (let dir of directions) {
        let count = 1;
        let winCoords = [{r: row, c: col}];
        
        for (let j = 0; j < 2; j++) {
            let dr = dir[j][0];
            let dc = dir[j][1];
            let r = row + dr;
            let c = col + dc;
            
            while (r >= 0 && r < boardSize && c >= 0 && c < boardSize && boardState[r][c] === player) {
                count++;
                winCoords.push({r, c});
                r += dr;
                c += dc;
            }
        }
        
        if (count >= 5) {
            return winCoords;
        }
    }
    return null;
}

resetBtn.addEventListener('click', () => {
    const pieces = document.querySelectorAll('.piece');
    pieces.forEach(p => p.remove());
    
    for (let i = 0; i < boardSize; i++) {
        boardState[i].fill(0);
    }
    
    currentPlayer = 1;
    gameOver = false;
    updateStatus();
    overlay.classList.remove('active');
});

updateStatus();
