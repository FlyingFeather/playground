import { chromium } from "playwright-core";
import { preview } from "vite";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const server = await preview({
  base: "/playground/",
  preview: { host: "127.0.0.1", port: 0 },
});
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
  executablePath: process.env.CHROME,
});
const errors = [];
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 620 } });
  page.setDefaultTimeout(10000);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 160));
  });
  const byText = (s) => page.getByText(s, { exact: true });
  const click = async (s) => byText(s).click();
  const wait = async (s) => byText(s).first().waitFor();
  const open = async (i) => {
    await page.locator(".card").nth(i).click();
    await page.locator(".hint").waitFor();
  };
  const pause = async () => {
    await page.locator('[aria-label="暂停"]').click();
    await wait("游戏暂停");
  };
  const home = async () => {
    await click("返回大厅");
    await page.locator(".hero").waitFor();
  };
  const checkImages = async () => {
    await page.waitForFunction(
      () =>
        document.images.length >= 8 &&
        Array.from(document.images).every((i) => i.naturalWidth > 0),
    );
  };
  const port = server.httpServer.address().port;
  await page.goto("http://127.0.0.1:" + port + "/playground/");
  await checkImages();
  await page.locator(".like").first().click();
  await page.reload();
  assert.equal(
    await page.locator(".like").first().getAttribute("aria-pressed"),
    "true",
  );
  await page.locator(".arrows button").last().click();
  await click("游戏说明");
  await page.keyboard.press("Escape");
  for (const id of [0, 1, 3]) {
    await open(id);
    await page.keyboard.down(id === 0 ? "ArrowUp" : "ArrowRight");
    await page.waitForTimeout(350);
    await page.keyboard.down("Space");
    await page.waitForTimeout(700);
    await page.keyboard.up("Space");
    await page.keyboard.up(id === 0 ? "ArrowUp" : "ArrowRight");
    console.log("HUD", id, await page.locator(".bar").innerText());
    await pause();
    await click("继续游戏");
    await pause();
    await click("重新开始");
    await page.locator(".hint").waitFor();
    await pause();
    await home();
  }
  await open(2);
  await page.mouse.click(470, 260);
  await wait("1 座");
  await click("房屋");
  await page.mouse.click(412, 260);
  await wait("2 座");
  await page.reload();
  await wait("2 座");
  await click("完成");
  await wait("重新开始");
  await home();
  await open(4);
  await click("记住了，开始巡查");
  for (let i = 0; i < 6; i++) {
    await click("发现异常");
    await click(i === 5 ? "下班结算" : "下一轮");
  }
  await wait("4 次");
  await home();
  await click("游戏记录");
  assert.equal(await page.locator(".item").count(), 2);
  await click("我的成就");
  assert.equal(await page.locator("progress").count(), 5);
  await click("游戏大厅");
  await click("随机玩一个");
  await page.locator(".hint").waitFor();
  await pause();
  await home();
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(pathToFileURL(resolve("portable/index.html")).href);
  await checkImages();
  assert.equal(
    await page.evaluate(() => document.documentElement.scrollWidth),
    375,
  );
  await open(2);
  await page.mouse.click(180, 355);
  await wait("1 座");
  await click("完成");
  await home();
  assert.deepEqual(errors, []);
  console.log(
    "Pages subpath, five games, records, controls, save/restore, mobile layout & offline HTML passed",
  );
} finally {
  console.log("Browser errors", errors);
  await browser.close();
  server.httpServer.close();
}
