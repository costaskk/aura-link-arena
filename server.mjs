import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {execFile} from 'node:child_process';

import {networkInterfaces} from 'node:os';

const firstPort = Number(process.env.ARENA_PORT || 18787);
if (!Number.isInteger(firstPort) || firstPort < 1 || firstPort > 65535) throw Error('Invalid ARENA_PORT');
const loopback = '127.0.0.1';
// Only use a locally assigned Tailscale adapter address, never a LAN wildcard.
const tailnet = Object.entries(networkInterfaces())
  .filter(([name])=>/^tailscale(?:\s|$)/i.test(name))
  .flatMap(([,entries])=>entries||[])
  .find(n=>n.family==='IPv4'&&/^100\.(?:6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./.test(n.address))?.address;
const files = new Map([
  ['/index.html','text/html; charset=utf-8'],
  ['/fighters.png','image/png'],
  ['/bangers.woff2','font/woff2'],
  ['/nunito.woff2','font/woff2']
]);
for(const sheet of ['squad1','squad2','squad3','enemies','exclusive','arts','recruits','worlds'])files.set('/'+sheet+'.png','image/png');
for(const id of '012345')files.set('/clips/entry-'+id+'.mp4','video/mp4');
for(const type of 'BTUGV')files.set('/clips/active-'+type+'.mp4','video/mp4');
for(const type of 'BTGUVX')files.set('/clips/spell-'+type+'.mp4','video/mp4');
function listen(address,port) {
  const origin = 'http://' + address + ':' + port;
  const server = createServer(async (req,res) => {
    const path = req.url.split('?')[0];
    const finish = code => {res.writeHead(code); res.end()};
    if (req.headers.host !== new URL(origin).host) return finish(403);
    if (!['GET','HEAD'].includes(req.method)) return finish(405);
    res.setHeader('Cache-Control',path==='/'||path==='/index.html'?'no-store':'private, max-age=3600');
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('X-Arena-Version','campaign-1');
    res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; media-src 'self' blob:; img-src 'self' blob: data:; connect-src 'none'; frame-ancestors 'none'; base-uri 'none'; object-src 'none'");
    if (path === '/') {
      res.setHeader('Location','/index.html');
      return finish(302);
    }
    if (!files.has(path)) return finish(404);
    try {
      const bytes = await readFile(new URL('.'+path,import.meta.url));
      if(files.get(path)==='video/mp4'){
        res.setHeader('Accept-Ranges','bytes');
        const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'');
        if(range){
          const start=Number(range[1]),end=Math.min(range[2]?Number(range[2]):bytes.length-1,bytes.length-1);
          if(start>end){res.setHeader('Content-Range','bytes */'+bytes.length);return finish(416)}
          res.writeHead(206,{'Content-Type':'video/mp4','Content-Length':end-start+1,'Content-Range':'bytes '+start+'-'+end+'/'+bytes.length});
          return res.end(req.method==='HEAD'?undefined:bytes.subarray(start,end+1));
        }
      }
      res.writeHead(200,{'Content-Type':files.get(path),'Content-Length':bytes.length});
      res.end(req.method === 'HEAD' ? undefined : bytes);
    } catch { finish(500); }
  });
return new Promise((resolve,reject)=>{
    server.once('error',reject);
    server.listen(port,address,()=>{
      server.off('error',reject);
      resolve(server);
    });
  });
}

function closeAll(servers){
  return Promise.all(servers.map(server=>new Promise(resolve=>{
    server.close(resolve);
    server.closeAllConnections();
  })));
}

async function sameGame(origin,html){
  try{
    const response=await fetch(origin+'/index.html',{redirect:'error',signal:AbortSignal.timeout(1400)});
    if(response.headers.get('x-arena-version')!=='campaign-1'||response.status!==200||Number(response.headers.get('content-length'))!==html.length){
      await response.body?.cancel();
      return false;
    }
    return html.equals(Buffer.from(await response.arrayBuffer()));
  }catch{return false}
}

async function check(origin){
  for(const [path,status] of [['/',200],...[...files.keys()].map(path=>[path,200]),['/.git/config',404]]){
    const response=await fetch(origin+path,{signal:AbortSignal.timeout(5000)});
    if(response.status!==status||(path==='/'&&!response.url.endsWith('/index.html')))
      throw Error('Unexpected response at '+origin+path);
    await response.arrayBuffer();
  }
  console.log('Passed on this host  '+origin);
}

async function start(){
  const addresses=[loopback];
  if(!process.argv.includes('--local-only')){
    if(tailnet)addresses.push(tailnet);
    else console.warn('Tailscale IPv4 unavailable. Starting locally only.');
  }
  const html=await readFile(new URL('./index.html',import.meta.url));
  for(let port=firstPort;port<=Math.min(65535,firstPort+24);port++){
    const servers=[];
    const origins=addresses.map(address=>'http://'+address+':'+port);
    let reuse=false;
    try{
      for(const address of addresses)servers.push(await listen(address,port));
    }catch(error){
      await closeAll(servers);
      servers.length=0;
      if(!['EADDRINUSE','EACCES'].includes(error.code))throw error;
      // Reuse only a matching build on every requested address. Never stop another process.
      if(error.code==='EADDRINUSE'&&error.address===loopback&&
         (await Promise.all(origins.map(url=>sameGame(url,html)))).every(Boolean)){
        reuse=true;
      }else{
        console.warn('Port '+port+' unavailable. Trying the next port.');
        continue;
      }
    }
    if(process.argv.includes('--check')){
      try{await Promise.all(origins.map(check))}
      finally{await closeAll(servers)}
      return;
    }
    console.log(reuse?'Aura Link Arena is already running.':'Aura Link Arena  |  Ctrl+C to stop');
    if(port!==firstPort)console.log('Alternate port selected. Browser saves are separate on each port.');
    origins.forEach((url,i)=>console.log((i?'Tailscale  ':'Local      ')+url+'/'));
    if(process.argv.includes('--open')&&process.platform==='win32')
      execFile('rundll32.exe',['url.dll,FileProtocolHandler',origins[0]+'/'],err=>{
        if(err)console.log('Open '+origins[0]+' in your browser.');
      });
    return;
  }
  throw Error('No available port. Set ARENA_PORT to a different starting port.');
}
start().catch(e=>{console.error(e.message);process.exitCode=1});
