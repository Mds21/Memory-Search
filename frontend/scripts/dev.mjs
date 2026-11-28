// Local development server that feels like the real site: starts `next dev` and, once it answers, opens every page
// once in the background. The dev server compiles a page the first time it is requested, which made each first click
// take 1-2.5 s; after this warm-up page switches take tens of milliseconds. Pages are found from the app folder.
// Usage: npm run dev   (PORT=3001 npm run dev for another port)
import { spawn } from "node:child_process";
import { readdirSync, statSync } from "node:fs";
import { join, sep } from "node:path";

const port = process.env.PORT || "3000";
const base = `http://localhost:${port}`;
const appDir = join(process.cwd(), "app");

/** Every static route: folders under app/ holding a page.tsx, without [dynamic] segments; (groups) don't count. */
function routes(dir = appDir, out = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      if (!name.startsWith("[") && !name.startsWith("_")) routes(full, out);
    } else if (/^page\.(tsx|jsx|ts|js)$/.test(name)) {
      const route = "/" + dir.slice(appDir.length).split(sep).filter((s) => s && !s.startsWith("(")).join("/");
      out.push(route.replace(/\/+$/, "") || "/");
    }
  }
  return [...new Set(out)];
}

const next = spawn(process.platform === "win32" ? "npx.cmd" : "npx", ["next", "dev", "--turbo", "-p", port], { stdio: "inherit", shell: process.platform === "win32" });
next.on("exit", (code) => process.exit(code ?? 0));
for (const sig of ["SIGINT", "SIGTERM"]) process.on(sig, () => next.kill(sig));

async function warm() {
  for (let i = 0; i < 120; i++) { // wait up to a minute for the server
    try { await fetch(base, { redirect: "manual" }); break; } catch { await new Promise((r) => setTimeout(r, 500)); }
  }
  const list = routes();
  const t0 = Date.now();
  for (const r of list) {
    try { await fetch(base + r, { redirect: "manual" }); } catch { /* a page that fails to compile shows its own error */ }
  }
  console.log(`\n  ✓ Warmed ${list.length} pages in ${((Date.now() - t0) / 1000).toFixed(1)} s: page switches are instant now\n`);
}
warm();
