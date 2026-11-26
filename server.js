
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, 'public')));

const players = {};

let coin = {
    x: Math.random() * 750 + 25,
    y: Math.random() * 550 + 25
};

io.on('connection', (socket) => {
    console.log('Jogador conectado:', socket.id);

    players[socket.id] = {
        x: Math.random() * 700 + 50,
        y: Math.random() * 500 + 50,
        color: '#' + Math.floor(Math.random()*16777215).toString(16).padStart(6, '0'),
        score: 0,
        name: 'Jogador'
    };

    socket.emit('gameState', {
        players,
        coin
    });

    io.emit('stateUpdate', players);

    socket.on('playerMove', (data) => {
        const player = players[socket.id];
        if (!player) return;

        const speed = 10;

        if (data.direction === 'up') player.y -= speed;
        if (data.direction === 'down') player.y += speed;
        if (data.direction === 'left') player.x -= speed;
        if (data.direction === 'right') player.x += speed;

        player.x = Math.max(15, Math.min(785, player.x));
        player.y = Math.max(15, Math.min(585, player.y));

        const dx = player.x - coin.x;
        const dy = player.y - coin.y;

        if (Math.sqrt(dx * dx + dy * dy) < 25) {
            player.score++;

            coin = {
                x: Math.random() * 750 + 25,
                y: Math.random() * 550 + 25
            };

            io.emit('coinUpdate', coin);
        }

        io.emit('stateUpdate', players);
    });

    socket.on('disconnect', () => {
        delete players[socket.id];
        io.emit('stateUpdate', players);

        console.log('Jogador desconectado:', socket.id);
    });
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});
