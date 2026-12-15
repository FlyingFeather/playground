import { createServer } from "vite";

import assert from "node:assert/strict";
// Run the production physics in fixed simulated time, with no GPU or animation delay.
const server = await createServer({
  server: { middlewareMode: true, hmr: false, ws: false },
  appType: "custom",
  optimizeDeps: { noDiscovery: true },
});
try {
  const { census } = await server.ssrLoadModule("/src/city.ts");
  const grid = Array(81).fill(0);
  grid[76] = 1;
  grid[67] = 1;
  grid[68] = 2;
  assert.equal(census(grid).population, 20);
  grid[69] = 4;
  grid[66] = 3;
  assert.equal(census(grid).population, 40);
  grid[67] = 0;
  assert.equal(census(grid).population, 0);
  global.window = { devicePixelRatio: 1 };
  const { default: demolition } =
    await server.ssrLoadModule("/src/demolition.ts");
  const { stage } = await server.ssrLoadModule("/src/engine.ts");
  function run(sequence) {
    let hud, result;
    const renderer = {
      shadowMap: {},
      setSize() {},
      setPixelRatio() {},
      dispose() {},
    };
    const w = stage(
      { clientWidth: 960, clientHeight: 620 },
      (s) => (hud = s),
      (score) => (result = score),
      renderer,
    );
    const game = demolition(w);
    function tick(n) {
      for (let i = 0; i < n; i++) game.tick(1 / 60);
      w.scene.updateMatrixWorld();
      w.camera.updateMatrixWorld();
    }
    tick(1);
    for (let j = 0; j < 3; j++) {
      for (let i = 0; i < 3; i++) {
        if (hud.phase !== 0) break;
        if (sequence === 1) game.tap(0, 0);
        if (sequence === 2) game.tap(0, 0.31);
        if (hud.phase === 0) {
          game.action("action");
        }
        tick(180);
        console.log(sequence, j, i, hud.score, hud.hint);
      }
      assert.ok(hud.score > 0);
      assert.ok(hud.phase >= 2);
      if (j === 0 && sequence === 1) {
        game.action("retry");
        tick(1);
        assert.equal(hud.score, 0);
        game.tap(0, 0);
        tick(180);
        assert.equal(hud.phase, 4);
        game.action("action");
        tick(180);
        assert.ok(hud.score >= 92);
      }
      game.action("next");
      tick(2);
      if (result !== undefined) break;
    }
    console.log({ result });
    w.dispose();
    return result;
  }
  for (const id of [0, 1, 2]) {
    const result = run(id);
    assert.ok(result >= 240 && result <= 300);
  }
} finally {
  await server.close();
}
