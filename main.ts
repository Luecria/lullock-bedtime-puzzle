import { cpSync,existsSync,mkdirSync,writeFileSync,lstatSync,readdirSync,openSync,readSync,closeSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier,DossierError,DOSSIER_MAX_BYTES,DOSSIER_MAX_IMAGES,GAME_PATH_MAX_BYTES,INDEX_HTML_MAX_BYTES,type DossierCaps } from './vendor/makefun-game.ts';
const source=fileURLToPath(new URL('.',import.meta.url));
const output=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const caps:DossierCaps={text_max_bytes:163840,screenshots:{max:4,max_bytes:262144},game_max_files:993,game_max_bytes:50331648,game_path_max_bytes:1000};
mkdirSync(output,{recursive:true});
cpSync(join(source,'game'),join(output,'game'),{recursive:true});
mkdirSync(join(output,'screenshots'),{recursive:true});
if(existsSync(join(source,'screenshots')))cpSync(join(source,'screenshots'),join(output,'screenshots'),{recursive:true});
try{writeFileSync(join(output,'dossier.json'),buildDossier(output,caps));}
catch(error){if(!(error instanceof DossierError))throw error;console.error(refusalReport(output,caps,error));process.exitCode=1;}

// Gather all local packaging problems, so one repair run can address them together.
function dossierRefusals(dir:string,limits:DossierCaps):string[]{
  const problems:string[]=[],files:{path:string,bytes:number}[]=[],directories:string[]=[],longPaths:string[]=[];
  const format=(value:number)=>value.toLocaleString('en-US');
  const directory=(path:string)=>{try{return lstatSync(path).isDirectory();}catch{return false;}};
  const listing=(path:string,label:string)=>{try{return readdirSync(path,{withFileTypes:true});}catch{problems.push(`dossier: cannot read ${label}`);return [];}};
  const game=join(dir,'game');let entries=0;
  const maxPaths=limits.game_path_max_bytes??GAME_PATH_MAX_BYTES;
  const branches=new Map<string,number>();
  if(!directory(game))problems.push('dossier: game/ must be a directory containing index.html');
  else{
    const pending=[''];
    while(pending.length){
      const relative=pending.pop()!;
      for(const entry of listing(join(game,relative),`game/${relative}`)){
        const path=relative?`${relative}/${entry.name}`:entry.name;
        entries++;
        if(Buffer.byteLength(path)>maxPaths)longPaths.push(`dossier cap: game/${path}: path is ${format(Buffer.byteLength(path))} bytes; limit ${format(maxPaths)}`);
        if(relative){const branch=path.split('/')[0];branches.set(branch,(branches.get(branch)??0)+1);}
        const stat=lstatSync(join(game,path));
        if(stat.isDirectory()){directories.push(path);pending.push(path);}
        else if(stat.isFile())files.push({path,bytes:stat.size});
        else problems.push(`dossier: game/${path} is a link or special file; only ordinary files and directories are allowed`);
      }
    }
    problems.push(...longPaths.slice(0,5));
    if(longPaths.length>5)problems.push(`dossier cap: ${format(longPaths.length-5)} additional paths exceed ${format(maxPaths)} bytes`);
    if(entries>(limits.game_max_files??Infinity)){
      const largest=[...branches].sort((a,b)=>b[1]-a[1]).slice(0,3).map(([path,count])=>`game/${path}/ (${format(count)})`).join(', ');
      problems.push(`dossier cap: game/ contains ${format(entries)} entries; limit ${format(limits.game_max_files!)}${largest?`; largest branches: ${largest}`:''}`);
    }
    const total=files.reduce((sum,file)=>sum+file.bytes,0);
    if(total>(limits.game_max_bytes??Infinity))problems.push(`dossier cap: game/ uses ${format(total)} bytes; limit ${format(limits.game_max_bytes!)}; largest files: ${[...files].sort((a,b)=>b.bytes-a.bytes).slice(0,3).map(f=>`${f.path} (${format(f.bytes)} bytes)`).join(', ')}`);
    const index=files.find(file=>file.path==='index.html');
    if(directories.includes('index.html'))problems.push('dossier: game/index.html is a directory');
    else if(!index)problems.push('dossier: game/index.html is missing');
    else if(index.bytes>INDEX_HTML_MAX_BYTES)problems.push(`dossier cap: game/index.html uses ${format(index.bytes)} bytes; limit ${format(INDEX_HTML_MAX_BYTES)}`);
  }
  const shots=join(dir,'screenshots');
  const maxShots=Math.min(limits.screenshots?.max??DOSSIER_MAX_IMAGES,DOSSIER_MAX_IMAGES);
  const maxBytes=Math.min(limits.screenshots?.max_bytes??DOSSIER_MAX_BYTES,DOSSIER_MAX_BYTES);
  if(!directory(shots))problems.push('dossier: screenshots/ is missing or is not a directory');
  else{
    const names=listing(shots,'screenshots/').filter(entry=>entry.isFile()&&!entry.name.startsWith('.')).map(entry=>entry.name).sort();
    if(!names.length)problems.push('dossier: screenshots/ needs PNG or JPEG images');
    if(names.length>maxShots)problems.push(`dossier cap: ${names.length} screenshots; limit ${maxShots}: ${names.join(', ')}`);
    const png=Buffer.from([137,80,78,71,13,10,26,10]);
    for(const name of names){
      if(!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name))problems.push(`dossier: screenshots/${name} has an invalid filename; use 1–128 letters, digits, dots, underscores or hyphens, starting with a letter, digit or underscore`);
      const path=join(shots,name),bytes=lstatSync(path).size;
      if(bytes>maxBytes)problems.push(`dossier cap: screenshots/${name} uses ${format(bytes)} bytes; limit ${format(maxBytes)}`);
      const head=Buffer.alloc(8),fd=openSync(path,'r');
      try{readSync(fd,head,0,8,0);}finally{closeSync(fd);}
      if(!head.equals(png)&&!(head[0]===255&&head[1]===216&&head[2]===255))problems.push(`dossier: screenshots/${name} is not a PNG or JPEG; keep manifests outside screenshots/`);
    }
  }
  return problems;
}
function refusalReport(dir:string,limits:DossierCaps,error:Error):string{
  let problems:string[]=[];try{problems=dossierRefusals(dir,limits);}catch{/* The original refusal still explains an interrupted scan. */}
  return problems.length?['Lullock: dossier.json could not be written. Repair these packaging problems:',...problems.map(problem=>`  ${problem}`),`First library refusal: ${error.message}`].join('\n'):`Lullock: dossier.json could not be written: ${error.message}`;
}
