import {readFile,readdir,access} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {validateConfig} from '../src/config.js';
import {ENGINE_VERSION} from '../src/engine.js';
const root=new URL('../',import.meta.url);
const pkg=JSON.parse(await readFile(new URL('package.json',root),'utf8'));
if(pkg.dependencies.babylonjs!==ENGINE_VERSION)throw new Error('Wersje Babylon.js niespójne');
validateConfig(JSON.parse(await readFile(new URL('data/lab-config.json',root),'utf8')));
for(const dir of ['src','tools'])for(const entry of await readdir(new URL(`${dir}/`,root))){
  if(!/\.(?:m?js)$/.test(entry))continue;
  const path=new URL(`${dir}/${entry}`,root);
  const check=spawnSync(process.execPath,['--check',decodeURIComponent(path.pathname)],{stdio:'inherit'});
  if(check.status!==0)throw new Error(`Syntax: ${dir}/${entry}`);
}
for(const file of ['index.html','css/style.css','AGENTS.md','PROJECT_CODE_MAP.md','README.md','.github/workflows/pages.yml'])await access(new URL(file,root));
console.log('PASS: składnia JS, konfiguracja, przypięta wersja i wymagane pliki.');
