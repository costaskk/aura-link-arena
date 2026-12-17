import {spawn} from 'node:child_process';
import {createServer} from 'node:http';
import {once} from 'node:events';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';

const startPort=Number(process.env.ARENA_TEST_PORT||29473);
const processes=new Set();
function launch(...args){
  const child=spawn(process.execPath,[fileURLToPath(new URL('server.mjs',import.meta.url)),...args],{
    env:{...process.env,ARENA_PORT:String(startPort)},windowsHide:true
  });
  processes.add(child);
  let log='';
  child.stdout.on('data',data=>log+=data);
  child.stderr.on('data',data=>log+=data);
  child.once('exit',()=>processes.delete(child));
  return async pattern=>{
    for(let i=0;i<100;i++){
      if(pattern.test(log))return log;
      if(child.exitCode!==null)break;
      await new Promise(resolve=>setTimeout(resolve,80));
    }
    throw Error('Expected '+pattern+' in '+log);
  };
}
async function stop(){
  await Promise.all([...processes].map(async child=>{
    const exit=once(child,'exit');
    child.kill();
    await exit;
  }));
}
const other=createServer((req,res)=>res.end('Other service'));
try{
  const log=await launch()(/Local +http/);
  assert(log.includes('127.0.0.1:'+startPort+'/'),log);
  const duplicate=await launch()(/already running/);
  assert(duplicate.includes('127.0.0.1:'+startPort+'/'));
  const check=await launch('--check')(/Passed on this host/);
  assert(check.includes(':'+startPort));
  await stop();
  other.listen(startPort,'127.0.0.1');
  await once(other,'listening');
  const moved=await launch()(/Local +http/);
  assert(moved.includes('127.0.0.1:'+(startPort+1)+'/'),moved);
  if(log.includes('Tailscale'))assert(moved.split('Tailscale')[1].includes(':'+(startPort+1)+'/'));
  assert.equal(await (await fetch('http://127.0.0.1:'+startPort)).text(),'Other service');
  const retry=await launch()(/already running/);
  assert(retry.includes('127.0.0.1:'+(startPort+1)+'/'));
  console.log('Passed duplicate launch, live self-check, shared port fallback and repeat launch.');
}finally{
  other.close();
  await stop();
}
