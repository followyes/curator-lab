import {cp,copyFile,mkdir,readFile,readdir,rm,writeFile,stat} from 'node:fs/promises';
import {join,dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {ENGINE_VERSION} from '../src/engine.js';
const root=fileURLToPath(new URL('../',import.meta.url));
const dist=join(root,'dist');
const pkgDir=join(root,'node_modules','babylonjs');
let pkg;
try{pkg=JSON.parse(await readFile(join(pkgDir,'package.json'),'utf8'));}catch{throw new Error('Brak zależności Babylon.js. GitHub Actions instaluje ją przed buildem.');}
if(pkg.version!==ENGINE_VERSION)throw new Error(`Oczekiwano Babylon.js ${ENGINE_VERSION}, znaleziono ${pkg.version}`);
const binary=join(pkgDir,'babylon.js');
if((await stat(binary)).size<100000)throw new Error('Niekompletny plik Babylon.js');
const license=(await readdir(pkgDir)).find(name=>/^licen[cs]e(?:\..+)?$/i.test(name));
if(!license)throw new Error('Brak licencji Babylon.js — sprawdź pakiet npm.');
await rm(dist,{recursive:true,force:true});await mkdir(join(dist,'vendor'),{recursive:true});
for(const name of ['index.html','css','src'])await cp(join(root,name),join(dist,name),{recursive:true});
await mkdir(join(dist,'data'),{recursive:true});await copyFile(join(root,'data','lab-config.json'),join(dist,'data','lab-config.json'));
await copyFile(binary,join(dist,'vendor','babylon.js'));await copyFile(join(pkgDir,license),join(dist,'vendor','BABYLON-LICENSE.txt'));
// Only approved runtime assets are copied. Source .blend, docs and private files stay outside dist.
const allowed=/\.(glb|gltf|bin|png|jpe?g|webp|avif|ktx2|basis|env|hdr)$/i;
async function copyAssets(dir,relative='assets'){
  for(const entry of await readdir(dir,{withFileTypes:true})){
    const source=join(dir,entry.name);const target=join(relative,entry.name);
    if(entry.isSymbolicLink())throw new Error(`Symlink w assets: ${target}`);
    if(entry.isDirectory())await copyAssets(source,target);
    else if(entry.isFile()&&allowed.test(entry.name)){await mkdir(dirname(join(dist,target)),{recursive:true});await copyFile(source,join(dist,target));}
  }
}
await copyAssets(join(root,'assets'));
await writeFile(join(dist,'.nojekyll'),'');
console.log(`Built ${resolve(dist)} — Babylon.js ${pkg.version}, vendored locally.`);
