const { rows, cols, GRASS, WATER, SOIL, map } = DraftShotWorld;

const player1 = {
    controls: {
        up: "w",
        down: "s",
        left: "a",
        right: "d",
        shoot: " "
    },
    width: 1,
    height: 1,
    lastDirX: 0,
    lastDirY: 0,
    id: "player1",
    px: 2,
    py: 2,
    speed: 0.1,
    fireRate: 30,
    currentCdown: 0,
    score: 0,
    color: Theme.colors.player1
};

const player2 = {
    controls: {
        up: "arrowup",
        down: "arrowdown",
        left: "arrowleft",
        right: "arrowright",
        shoot: "enter"
    },
    height: 1,
    width: 1,
    lastDirX: 0,
    lastDirY: 0,
    id: "player2",
    px: 5,
    py: 5,
    speed: 0.1,
    fireRate: 30,
    currentCdown: 0,
    score: 0,
    color: Theme.colors.player2
};

const entities = [player1, player2];

const keys = {};


// renders the whole game
function gameloop() {
    handleClientInput(player1, keys, player2, map);
    handleClientInput(player2, keys, player1, map);
    draw();
    requestAnimationFrame(gameloop);
}
const socketUrl = new URL('/', window.location.href);
socketUrl.protocol = socketUrl.protocol === 'https:' ? 'wss:' : 'ws:';
const socket = new WebSocket(socketUrl);
const connectionStatus = document.getElementById('connection-status');
const roundStatus = document.getElementById('round-status');

socket.addEventListener('open', () => {
    connectionStatus.textContent = 'Connected';
});
socket.addEventListener('close', () => {
    for (const key of Object.keys(keys)) delete keys[key];
    connectionStatus.textContent = 'Disconnected. Reload to rejoin.';
});
socket.addEventListener('message', (e) => {
    const state = JSON.parse(e.data);

    if (state.type === "GAME_OVER") {
        roundStatus.textContent = state.winner === 'player1'
            ? 'Player 1 won the last round.'
            : 'Player 2 won the last round.';
        return;
    }

    player1.px = state.player1.px;
    player1.py = state.player1.py;
    player2.px = state.player2.px;
    player2.py = state.player2.py;
    player1.score = state.player1.score;
    player2.score = state.player2.score;

    entities.length = 2; // keep player and player2, wipe old bullets
    for (const b of state.bullets) {
        b.color = Theme.colors.bullet;
        entities.push(b);
    }
});

window.onload = () => {
    resize();
    gameloop();
};

if (document.readyState === "complete") {
    resize();
}
