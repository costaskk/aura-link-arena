const assert=require('node:assert/strict');
const html=require('node:fs').readFileSync(require('node:path').join(__dirname,'index.html'),'utf8');
function section(a,b){
  const first=html.indexOf(a),last=html.indexOf(b,first);
  assert(first>=0&&last>first,'Missing combat functions');
  return html.substring(first,last);
}
const logic=section("const adj=","function bindBoard()")+section("function refill(path)","function nextActor()");
const tests=`
(async()=>{
let board=Array(30).fill("R");
const fighter={u:{t:'B',pa:{k:'atk'}}};
globalThis.B={charge:10,board,chain:[],hp:10,mhp:100,busy:false};
let r=193;const rand=()=>{r=(r*16807)%2147483647;return r/2147483647};
for(let n=0;n<250;n++){
 if(n)for(let i=0;i<30;i++)board[i]="BTGUVR"[Math.floor(rand()*6)];
 let start=Math.floor(rand()*30);
 let path=bestChain(fighter,start);
 assert.equal(start,path[0]);
 for(const ch of [path,bestChain(fighter)]){
  assert(ch.length>=1);
  assert.equal(new Set(ch).size,ch.length);
  assert(new Set(ch.map(i=>board[i]).filter(c=>c!=='R')).size<=1);
  ch.forEach((v,j)=>{if(j)assert(adj(v,ch[j-1]))});
 }
 const prior=board.slice();
 refill(path);
 for(let c=0;c<6;c++){
   const expected=prior.filter((_,i)=>i%6===c&&!path.includes(i));
   const final=board.filter((_,i)=>i%6===c);
   assert.deepEqual(final.slice(5-expected.length),expected);
 }
}
for(const type of 'BTGUV'){
 B.board=Array(30).fill('B');B.boost=null;B.charge=10;current.u.t=type;
 await activate();
 assert.equal(B.boost,type);assert.equal(B.charge,0);assert(!B.busy);
 if(type==='T')assert.equal(B.hp,35);
 if(type==='G')assert.equal(energyOf([0],current),7);
 if(type==='V')assert.equal(B.board.filter(v=>v==='R').length,4);
}
console.log('250 board tests and 5 active skill activations passed');
})();
`;
const stub={style:{setProperty(){}},children:Array.from({length:30},(_,i)=>({offsetTop:10*Math.floor(i/6),animate(){}}))};
const current={u:{t:'T',pa:{k:'atk'}}};
const $=()=>stub,curA=()=>current,noop=()=>{},drawBoard=noop,drawHp=noop,flash=noop,nextActor=noop,sfx=noop,pop=noop,fmt=String,newOrb=()=>'B',S={vid:0},TY=Object.fromEntries(Array.from('BTGUV',x=>[x,{c:'#fff'}]));
const forecast=noop;
eval(logic+tests);
