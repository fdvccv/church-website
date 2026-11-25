// Copies the pinned Decap CMS bundle into public/admin so the editor is self-hosted
// (no runtime CDN dependency). Runs automatically before `dev` and `build`.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const VERSION = "3.17.3";
const dest = path.resolve("public/admin/decap-cms.js");
const stamp = `${dest}.version`;

if (fs.existsSync(dest) && fs.existsSync(stamp) && fs.readFileSync(stamp, "utf8") === VERSION) process.exit(0);

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "decap-"));
try {
  const out = execFileSync("npm", ["pack", `decap-cms@${VERSION}`, "--pack-destination", tmp, "--silent"], { encoding: "utf8" }).trim().split("\n").pop();
  execFileSync("tar", ["-xzf", path.join(tmp, out), "-C", tmp, "package/dist/decap-cms.js"]);
  fs.copyFileSync(path.join(tmp, "package/dist/decap-cms.js"), dest);
  fs.writeFileSync(stamp, VERSION);
  console.log(`Decap CMS ${VERSION} copied to public/admin/decap-cms.js`);
} catch (err) {
  console.warn(`Could not vendor Decap CMS (${err.message}). /admin will be unavailable until this succeeds.`);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
