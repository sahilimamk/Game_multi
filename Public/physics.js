    const { GRASS: WALKABLE_TILE } = typeof module !== 'undefined' && module.exports
        ? require('./world.js')
        : DraftShotWorld;

    function canOccupy(box, map) {
        // A box that touches a tile edge doesn't occupy the neighboring tile.
        const left = Math.floor(box.px);
        const top = Math.floor(box.py);
        const right = Math.ceil(box.px + box.width) - 1;
        const bottom = Math.ceil(box.py + box.height) - 1;

        for (let y = top; y <= bottom; y++) {
            for (let x = left; x <= right; x++) {
                if (map[y]?.[x] !== WALKABLE_TILE) return false;
            }
        }
        return true;
    }

    // SHARED — works on both client and server
    function applyMovement(p, dirX, dirY, target, map) {

        let newX = p.px;
        let newY = p.py;


        if (dirX !== 0 || dirY !== 0) {
            p.lastDirX = dirX;
            p.lastDirY = dirY;
        }

        newX += dirX;
        newY += dirY;

        // 1. Create the Ghost Box
        const ghost = {
            px: newX,
            py: newY,
            width: p.width,
            height: p.height

        };

        if (canOccupy(ghost, map) && !checkAABB(ghost, target)) {
            p.px = newX;
            p.py = newY;
        }


        // to slow down the pushing of bullet and current cool down 

    }

    // CLIENT ONLY — reads keyboard, calls shared function
    function handleClientInput(p, keys, target, map) {
        let dirX = 0, dirY = 0;
        if (keys[p.controls.up]) dirY -= p.speed;
        if (keys[p.controls.down]) dirY += p.speed;
        if (keys[p.controls.left]) dirX -= p.speed;
        if (keys[p.controls.right]) dirX += p.speed;

        applyMovement(p, dirX, dirY, target, map);
    }


    function createBullet(startX, startY, dirX, dirY, ownerID){
            return {
                width: 1,
                height: 1,
                px: startX,
                py: startY,
                isbullet: true,
                speedX: 1.5 * dirX,
                speedY: 1.5 * dirY,
                owner: ownerID,
                life: 120
            };
    }

    function checkAABB(boxA, boxB) {
        if (
            boxA.px < boxB.px + boxB.width &&
            boxA.px + boxA.width > boxB.px &&
            boxA.py < boxB.py + boxB.height &&
            boxA.py + boxA.height > boxB.py
        ) {
            return true;
        } else {
            return false;
        }
    }

    // physics for bullet
    function updateBullets(bullets, player1, player2){
            for (let i = 0; i < bullets.length; i++) {
            let crnent = bullets[i];
        
                crnent.px += crnent.speedX;
                crnent.py += crnent.speedY;

                crnent.life --;
            
            if (crnent.life <= 0) {
                crnent.dead = true;
            }

            if (crnent.owner === "player1" && checkAABB(crnent, player2)) {
                player1.score++;       // Give Player 1 a point!
                crnent.dead = true;    // Kill the bullet
            } else if (crnent.owner === "player2" && checkAABB(crnent, player1)) {
                player2.score++;      // Give Player 2 a point!
                crnent.dead = true;   // Kill the bullet
            }
        }
    }

    if(typeof module !== "undefined"){
        module.exports = {
            checkAABB, 
            createBullet, applyMovement, updateBullets, canOccupy}
    }
