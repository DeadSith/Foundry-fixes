// Checks the module before a release: node .github/check.mjs [tag]
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";

const module = JSON.parse(readFileSync("module.json", "utf8"));
const tag = process.argv[2];
const errors = [];

if ( tag && (tag !== `v${module.version}`) ) errors.push(`Tag ${tag} does not match module.json version ${module.version}`);

for ( const file of module.esmodules ) {
  if ( !existsSync(file) ) errors.push(`${file} is listed in module.json but does not exist`);
}
for ( const name of readdirSync("fixes") ) {
  const file = `fixes/${name}`;
  if ( !module.esmodules.includes(file) ) errors.push(`${file} is not listed in module.json`);
  try {
    execFileSync(process.execPath, ["--check", file], { stdio: "pipe" });
  } catch(err) {
    errors.push(`${file} has a syntax error:\n${err.stderr}`);
  }
}

for ( const error of errors ) console.error(process.env.GITHUB_ACTIONS ? `::error::${error}` : error);
if ( errors.length ) process.exit(1);
console.log(`${module.id} ${module.version}: ${module.esmodules.length} fixes, no problems`);
