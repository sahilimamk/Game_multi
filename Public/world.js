const DraftShotWorld = (() => {
    const rows = 100;
    const cols = 100;
    const GRASS = 0;
    const WATER = 1;
    const SOIL = 2;
    const map = Array.from({ length: rows }, () => Array(cols).fill(GRASS));

    function createPatch(cx, cy, radius, type) {
        for (let y = Math.max(0, cy - radius); y <= Math.min(rows - 1, cy + radius); y++) {
            for (let x = Math.max(0, cx - radius); x <= Math.min(cols - 1, cx + radius); x++) {
                if ((x - cx) ** 2 + (y - cy) ** 2 <= radius ** 2) {
                    map[y][x] = type;
                }
            }
        }
    }

    createPatch(10, 8, 4, WATER);
    createPatch(25, 5, 3, WATER);
    createPatch(5, 12, 3, SOIL);

    return { rows, cols, GRASS, WATER, SOIL, map };
})();

if (typeof module !== 'undefined' && module.exports) {
    module.exports = DraftShotWorld;
}
