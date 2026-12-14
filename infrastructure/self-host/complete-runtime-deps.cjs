// Run in the image build after Nx generated apps/<app>/dist/package.json (infrastructure/self-host/Dockerfile).
// Nx lists the npm packages a bundle loads from its imports, but misses some (a side-effect import such as
// `import "dotenv/config"` is one): the image then crashes at start with MODULE_NOT_FOUND. This adds every package the
// bundle still requires by name, at the version the repository's package.json declares, and fails the build if a
// package has no declared version, so the gap is found here and not on a client's server.
const { builtinModules } = require("node:module");
const { readFileSync, writeFileSync } = require("node:fs");

const [distDir, rootPackage] = process.argv.slice(2);
const root = JSON.parse(readFileSync(rootPackage, "utf-8"));
const declared = { ...root.devDependencies, ...root.dependencies };
const file = `${distDir}/package.json`;
const manifest = JSON.parse(readFileSync(file, "utf-8"));
manifest.dependencies = manifest.dependencies || {};

const builtins = new Set(builtinModules.flatMap((m) => [m, `node:${m}`]));
const code = readFileSync(`${distDir}/main.js`, "utf-8");
const required = new Set();
for (const match of code.matchAll(/\brequire\(\s*["']([^"'./][^"']*)["']\s*\)/g)) {
  const request = match[1];
  if (builtins.has(request) || request.startsWith("node:")) continue;
  const parts = request.split("/");
  required.add(request.startsWith("@") ? parts.slice(0, 2).join("/") : parts[0]);
}

const added = [];
const unknown = [];
for (const name of [...required].sort()) {
  if (name.startsWith("@healthcare/") || manifest.dependencies[name]) continue;
  if (declared[name]) {
    manifest.dependencies[name] = declared[name];
    added.push(`${name}@${declared[name]}`);
  } else unknown.push(name);
}
if (unknown.length) {
  console.error(`${distDir}/main.js requires packages with no declared version: ${unknown.join(", ")}`);
  process.exit(1);
}
writeFileSync(file, JSON.stringify(manifest, null, 2));
console.log(`${distDir}: ${added.length ? `added ${added.join(", ")}` : "nothing missing"}`);
