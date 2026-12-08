const assert = require('node:assert/strict');
const { test } = require('node:test');
const { applyMovement, canOccupy } = require('../Public/physics.js');
const { cols, rows, map } = require('../Public/world.js');

function playerAt(px, py) {
    return { px, py, width: 1, height: 1 };
}

test('the full player box stops at a lake even with its origin on grass', () => {
    const player = playerAt(6.5, 5);
    const opponent = playerAt(90, 90);
    applyMovement(player, 0.5, 0, opponent, map);
    assert.equal(player.px, 7, 'touching the lake boundary is legal');
    applyMovement(player, 0.1, 0, opponent, map);
    assert.equal(player.px, 7, 'crossing the lake boundary is rejected');
    applyMovement(player, 0, -0.1, opponent, map);
    assert.equal(player.py, 4.9, 'movement parallel to the shore still works');
});

test('soil and a diagonal corner count as blocked terrain', () => {
    const player = playerAt(4, 8);
    applyMovement(player, 0.1, 0.1, playerAt(90, 90), map);
    assert.deepEqual([player.px, player.py], [4, 8]);
});

test('map bounds account for the full box and both spawn points are clear', () => {
    assert.ok(canOccupy(playerAt(2, 2), map));
    assert.ok(canOccupy(playerAt(5, 5), map));
    assert.ok(canOccupy(playerAt(cols - 1, rows - 1), map));
    assert.ok(!canOccupy(playerAt(cols - 0.9, rows - 1), map));
    assert.ok(!canOccupy(playerAt(cols - 1, rows - 0.9), map));
    assert.ok(!canOccupy(playerAt(-0.1, 0), map));
    assert.ok(!canOccupy(playerAt(0, -0.1), map));
});

test('terrain checks preserve the existing collision between players', () => {
    const player = playerAt(2, 2);
    applyMovement(player, 0.1, 0, playerAt(3, 2), map);
    assert.equal(player.px, 2);
});
