const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { on, once } = require('node:events');
const { join } = require('node:path');
const { createInterface } = require('node:readline');
const { test } = require('node:test');
const WebSocket = require('ws');

async function connectToGame(t) {
    const server = spawn(process.execPath, [join(__dirname, '..', 'server.js')], {
        env: { ...process.env, PORT: '0' },
        stdio: ['ignore', 'pipe', 'inherit']
    });
    t.after(async () => {
        if (server.exitCode !== null || server.signalCode !== null) return;
        const closed = once(server, 'exit');
        server.kill();
        await closed;
    });

    const output = createInterface({ input: server.stdout });
    const [line] = await once(output, 'line', { signal: AbortSignal.timeout(5000) });
    const listening = /^Server running on port (\d+)$/.exec(line);
    assert.ok(listening, line);

    const socket = new WebSocket('ws://127.0.0.1:' + listening[1]);
    t.after(() => socket.terminate());
    await once(socket, 'open', { signal: AbortSignal.timeout(5000) });
    return socket;
}

function sendInput(socket, id, key, state) {
    socket.send(JSON.stringify({ type: 'INPUT', id, key, state }));
}

async function waitForMessage(socket, matches) {
    for await (const [data] of on(socket, 'message', { signal: AbortSignal.timeout(5000) })) {
        const message = JSON.parse(data.toString());
        if (matches(message)) return message;
    }
}

test('held input cannot move the authoritative player hitbox through a lake', async t => {
    const socket = await connectToGame(t);
    sendInput(socket, 'player2', 'arrowright', true);

    // At spawn y=5, the first water tile in this direction starts at x=8.
    // A player one tile wide must keep its left edge at or below x=7.
    await waitForMessage(socket, state => state.player2?.px >= 6.9);
    let checked = 0;
    await waitForMessage(socket, state => {
        if (!state.player2) return false;
        assert.ok(state.player2.px <= 7, 'the server sent a position overlapping water');
        return ++checked === 8;
    });

    sendInput(socket, 'player2', 'arrowright', false);
    sendInput(socket, 'player2', 'arrowleft', true);
    const retreated = await waitForMessage(socket, state => state.player2?.px < 6.7);
    assert.equal(retreated.player2.py, 5);
});

test('five projectile hits broadcast a winner and reset the round', async t => {
    const socket = await connectToGame(t);
    sendInput(socket, 'player2', 'arrowup', true);
    await waitForMessage(socket, state => state.player2?.py <= 2.5);
    sendInput(socket, 'player2', 'arrowup', false);

    for (let score = 1; score < 5; score++) {
        sendInput(socket, 'player1', ' ', true);
        await waitForMessage(socket, state => state.player1?.score === score);
    }

    const reset = (async () => {
        let winner;
        return waitForMessage(socket, state => {
            if (state.type === 'GAME_OVER') winner = state.winner;
            return winner === 'player1' && state.player1?.score === 0;
        });
    })();
    sendInput(socket, 'player1', ' ', true);
    const state = await reset;
    assert.deepEqual([state.player1.px, state.player1.py], [2, 2]);
    assert.deepEqual([state.player2.px, state.player2.py], [5, 5]);
    assert.equal(state.player2.score, 0);
    assert.deepEqual(state.bullets, []);
});
