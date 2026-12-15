import { preview } from "vite";
const server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
import { chromium } from "playwright-core";
const browser = await chromium.launch({
  args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
  executablePath: process.env.CHROME,
});
const page = await browser.newPage();
page.on("pageerror", console.error);
page.on("console", (m) => {
  if (m.type() === "error") console.warn(m.text());
});
for (const id of process.argv.slice(2)) {
  const mobile = id === "mobile" || id.endsWith("-mobile");
  await page.setViewportSize({
    width: mobile ? 390 : id === "home" ? 1366 : 960,
    height: mobile ? 844 : id === "home" ? 820 : 620,
  });
  await page.goto(
    "http://127.0.0.1:" +
      server.httpServer.address().port +
      "/" +
      (id === "home" || id === "mobile"
        ? ""
        : "#/" + id.replace("-mobile", "")),
  );
  await page.waitForTimeout(1800);
  await page.screenshot({ path: "/tmp/view-" + id + ".jpg", quality: 80 });
}
await browser.close();
server.httpServer.close();
