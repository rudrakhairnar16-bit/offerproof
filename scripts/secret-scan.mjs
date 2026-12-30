import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
const ROOT = process.cwd();
const IGNORE = new Set(["node_modules", ".next", ".git", "test-results", "playwright-report"]);
const PATTERNS = [/sk-[A-Za-z0-9]{20,}/, /AIza[0-9A-Za-z_-]{35}/, /ghp_[A-Za-z0-9]{36}/, /ANTHROPIC_API_KEY\s*=\s*\S+/];
let bad = 0;
function walk(dir) {
  for (const name of readdirSync(dir)) {
    if (IGNORE.has(name)) continue;
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walk(p);
    else if (/\.(ts|tsx|js|py|json|md|env)$/.test(name)) {
      const txt = readFileSync(p, "utf8");
      for (const re of PATTERNS) {
        if (re.test(txt) && !name.endsWith(".example")) {
          // allow .env.example empty values
          if (name === ".env.example") continue;
          console.error("POTENTIAL SECRET in", p);
          bad++;
        }
      }
    }
  }
}
walk(ROOT);
if (bad) { console.error(bad + " potential secret(s)"); process.exit(1); }
else console.log("secret scan: clean");