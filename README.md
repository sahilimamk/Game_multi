# DraftShot — Real-Time Multiplayer Game Engine

![Gameplay](screenshots/gameplay.png)

**Live demo:** https://game-multi-nf73.onrender.com/

A 2-player real-time multiplayer game. Server-authoritative engine at 60 ticks/sec over raw WebSockets — clients send keyboard-state deltas, not positions, and the server owns all movement and collisions. A shared physics module runs in the browser and server. AABB collision with Ghost Box projection. First to 5 wins the round.

A Spring Boot service in `api/` sits alongside it for lobby, auth and leaderboard.

## Controls

- Player 1: WASD to move, Space to shoot
- Player 2: Arrow keys to move

## Run locally

```bash
npm install
npm start
```

Then open http://localhost:3000.

Note: the client currently connects to the hosted server at `wss://game-multi-nf73.onrender.com/` (see `Public/main.js`).

## Stack

- Node.js, Express, `ws` (raw WebSockets)
- Java 17, Spring Boot (REST API in `api/`)
- Deployed on Render
