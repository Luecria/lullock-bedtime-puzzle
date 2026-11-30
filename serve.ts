import { createServer } from 'node:http';
import { createReadStream,statSync } from 'node:fs';
import { resolve,extname,sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const root=fileURLToPath(new URL('./game/',import.meta.url));
const args=process.argv.slice(2),index=args.indexOf('--port');
const requested=index<0?8080:Number(args[index+1]);
const port=Number.isInteger(requested)&&requested>0&&requested<65536?requested:8080;
const types:Record<string,string>={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.gif':'image/gif','.ico':'image/x-icon','.woff2':'font/woff2','.wav':'audio/wav','.mp3':'audio/mpeg','.ogg':'audio/ogg','.wasm':'application/wasm','.glb':'model/gltf-binary','.gltf':'model/gltf+json','.txt':'text/plain; charset=utf-8'};
createServer((request,response)=>{
  let path:string;
  try{path=decodeURIComponent(new URL(request.url??'/','http://localhost').pathname);}catch{response.writeHead(400).end('Invalid path');return;}
  if(path.endsWith('/'))path+='index.html';
  const file=resolve(root,'.'+path),base=resolve(root);
  if(!file.startsWith(base+sep)){response.writeHead(403).end('Outside the garden');return;}
  try{
    const stat=statSync(file);if(!stat.isFile())throw Error('Not a file');
    response.writeHead(200,{'content-type':types[extname(file)]??'application/octet-stream','content-length':stat.size,'cache-control':'no-store'});
    createReadStream(file).pipe(response);
  }catch{response.writeHead(404).end('Not found');}
}).listen(port,'127.0.0.1',()=>console.log(`Lullock: http://localhost:${port}`));
