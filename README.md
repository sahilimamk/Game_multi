# DraftShot — Real-Time Multiplayer Game Engine

![Gameplay](screenshots/gameplay.png)

**Live demo:** https://game-multi-nf73.onrender.com/

A two-player browser game over raw WebSockets. The server uses a 16 ms simulation interval (roughly 60 Hz) and owns movement, player collisions, projectile hits and scoring. The browser sends keyboard state, predicts movement and renders server snapshots. First to five wins the round.

The browser and server share one arena definition in `Public/world.js` and one physics module in `Public/physics.js`. The server validates each proposed player hitbox against other players, water, soil and the arena bounds. Terrain affects player movement only. The standalone Spring Boot prototype in `api/` is separate from the Node.js game.

## Controls

- Player 1: WASD to move, Space to shoot
- Player 2: Arrow keys to move, Enter to shoot

## Run locally

```bash
npm ci
npm start
```

Then open http://localhost:3000.

The browser connects to the server that served the page. It uses `ws://` locally and `wss://` when the page is served over HTTPS.

## Tests

Run `npm test`. The terrain cases cover blocking the player's full hitbox at water, soil and map boundaries while preserving player collisions. The WebSocket cases start the real server on a free local port, hold a movement key against a lake and verify that the fifth hit resets scores, spawn positions and projectiles.

## Stack

- Node.js, Express, `ws` (raw WebSockets)
- Java 17, Spring Boot (REST API in `api/`)
- Deployed on Render
