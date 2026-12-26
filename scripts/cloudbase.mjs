import { cpSync, copyFileSync, existsSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

process.chdir(fileURLToPath(new URL("../", import.meta.url)));
mkdirSync("dist", { recursive: true });
cpSync("mirror", "dist", { recursive: true });
cpSync("assets", "dist/assets", { recursive: true });
copyFileSync("styles.css", "dist/styles.css");
copyFileSync("index.html", "dist/discussions.html");

for (const file of ["index.html", "space.js", "space.css", "assets/hero-pcb.png",
  "projects/index.html", "knowledge/index.html", "projects/lamp-robot/index.html"]) {
  if (!existsSync("dist/" + file)) throw new Error("Missing site file: " + file);
}
console.log("CloudBase static website ready in dist/");
