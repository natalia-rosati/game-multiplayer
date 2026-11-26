
const socket = io();

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let players = {};
let coin = { x: 400, y: 300 };

socket.on('gameState', (data) => {
    players = data.players;
    coin = data.coin;
});

socket.on('stateUpdate', (data) => {
    players = data;
});

socket.on('coinUpdate', (data) => {
    coin = data;
});

const keys = {};

document.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();

    if (['w', 'a', 's', 'd', 'arrowup',
         'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
        event.preventDefault();
        keys[key] = true;
    }
});

document.addEventListener('keyup', (event) => {
    keys[event.key.toLowerCase()] = false;
});

function movePlayer() {
    if (keys['w'] || keys['arrowup']) {
        socket.emit('playerMove', { direction: 'up' });
    }

    if (keys['s'] || keys['arrowdown']) {
        socket.emit('playerMove', { direction: 'down' });
    }

    if (keys['a'] || keys['arrowleft']) {
        socket.emit('playerMove', { direction: 'left' });
    }

    if (keys['d'] || keys['arrowright']) {
        socket.emit('playerMove', { direction: 'right' });
    }
}

function drawGame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Desenhar moeda
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(coin.x, coin.y, 12, 0, Math.PI * 2);
    ctx.fill();

    // Desenhar jogadores
    for (const id in players) {
        const player = players[id];

        ctx.fillStyle = player.color;
        ctx.beginPath();
        ctx.arc(player.x, player.y, 15, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'white';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(player.name, player.x, player.y - 22);
    }

    // Atualizar placar
    const scoreboard = document.getElementById('scoreboard');

    scoreboard.innerHTML = Object.values(players)
        .map(player => `<p>${player.name}: ${player.score} pontos</p>`)
        .join('');
}

function gameLoop() {
    movePlayer();
    drawGame();
    requestAnimationFrame(gameLoop);
}

gameLoop();
