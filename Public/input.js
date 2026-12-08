const playerForKey = new Map(
    [player1, player2].flatMap(player =>
        Object.values(player.controls).map(key => [key, player])
    )
);

function sendInput(key, pressed) {
    const player = playerForKey.get(key);
    if (socket.readyState !== WebSocket.OPEN) return;

    // Movement sends state changes. Holding a fire key still repeats shots.
    if (Boolean(keys[key]) === pressed && !(pressed && key === player.controls.shoot)) return;
    keys[key] = pressed;
    socket.send(JSON.stringify({ type: 'INPUT', id: player.id, key, state: pressed }));
}

function handleKey(event, pressed) {
    const key = event.key.toLowerCase();
    if (!playerForKey.has(key)) return;
    event.preventDefault();
    sendInput(key, pressed);
}

window.addEventListener('resize', () => {
    resize();
    draw();
});
window.addEventListener('keydown', event => handleKey(event, true));
window.addEventListener('keyup', event => handleKey(event, false));
window.addEventListener('blur', () => {
    for (const key of Object.keys(keys)) sendInput(key, false);
});
