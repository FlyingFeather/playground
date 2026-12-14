import { build } from "vite";
import { readFile, readdir, writeFile, mkdir } from "node:fs/promises";
// Keep the normal Pages build split into chunks. This second build works over file://.
const output = await build({
  base: "./",
  build: {
    write: false,
    cssCodeSplit: false,
    rollupOptions: { output: { inlineDynamicImports: true } },
    chunkSizeWarningLimit: 1000,
  },
});
const bundle = output.output;
const js = bundle.find((f) => f.type === "chunk").code;
const css = bundle.find((f) => f.fileName.endsWith(".css")).source;
let html = bundle.find((f) => f.fileName === "index.html").source;
html = html
  .replace(/<script[^>]*src=.*?<\/script>/, "")
  .replace(/<link rel="stylesheet".*?>/, () => "<style>" + css + "</style>");
const urls = {};
for (const file of await readdir("public")) {
  if (!file.endsWith(".svg") && !file.endsWith(".webp")) continue;
  const mime = file.endsWith(".svg") ? "image/svg+xml" : "image/webp";
  urls["./" + file] =
    "data:" +
    mime +
    ";base64," +
    (await readFile("public/" + file)).toString("base64");
}
html = html.replace("./logo.svg", () => urls["./logo.svg"]);
// Resolve relative image properties before React sets them on the underlying element.
const main = js.replaceAll(/<\/script/gi, "<\\/script");
html = html.replace(
  "</body>",
  () =>
    '<script type="module">window.arcadeImages=' +
    JSON.stringify(urls) +
    ";\n" +
    main +
    "</script></body>",
);
const notices = await readFile("public/THIRD_PARTY.txt", "utf8");
html += "\n<!--\n" + notices.replaceAll("--", "—") + "\n-->";
await mkdir("portable", { recursive: true });
await writeFile("portable/index.html", html);
