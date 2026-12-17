const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync(require('node:path').join(__dirname,'index.html'),'utf8');
const code=html.split('<script>')[1].split('window.claude?.hot?.ready?')[0];
const document={body:{classList:{add(){}}},querySelector(){return {addEventListener(){}}}};
const tests=`
S=newGame();
buildCustom();
profileUpgrade();
assert.equal(Object.keys(S.units).length,TEST?42:6);
assert.equal(S.credits,0);
assert(!POOL.some(u=>u.id>=30));
assert(!EVU.some(i=>i>=33));
assert.equal(canEnter(STORY[1]),TEST);
assert.equal(UNITS.length,48);
assert(UNITS.slice(33,42).every(u=>portrait(u).includes('recruits.png')));
assert(UNITS.slice(42,48).every(u=>portrait(u).includes('exclusive.png')));
assert(portrait(foe(1,'B',1,22,BOSS[0])).includes('enemies.png'));
assert.equal(new Set(UNITS.map(u=>portrait(u))).size,48);
for(let i=0;i<1000;i++)for(const p of ['std','feat'])assert(roll(p)<30);
function complete(s){
 const first=!S.cleared[s.id];S.cleared[s.id]=1;
 return rewardProgress(s,first,[]);
}
if(!TEST){
 for(let i=0;i<STORY.length;i++){
   const s=STORY[i];
   assert(canEnter(s));
   const joined=complete(s);
   assert.equal(joined.length,+RECRUITS.includes(i+1));
   assert.equal(S.credits,(i+1)*10);
 }
 assert.equal(bond(S.team[0]),5);
 assert.equal(complete(STORY[0]).length,0);
 assert.equal(S.credits,302);
 S=newGame();delete S.campaignVersion;
 for(const s of STORY.slice(0,5))S.cleared[s.id]=1;
 profileUpgrade();assert.equal(S.credits,50);
 assert(S.units[33]&&S.units[34]&&S.units[35]&&!S.units[36]);
 S.credits=0;profileUpgrade();assert.equal(S.credits,0);
}
S=newGame();
for(const j of [2,0,1]){
 const [a,b,c]=routes[j],start=S.credits;
 assert(routeOpen(a)&&!routeOpen(b)&&!routeOpen(c));
 complete(a);assert(routeOpen(b));assert(!routeOpen(c));
 complete(b);assert(routeOpen(c));assert(!hasRelic(j));
 complete(c);assert(hasRelic(j));assert.equal(S.credits,start+100);
 complete(c);assert.equal(S.credits,start+105);
}
assert.equal(storyWins(),0);
Math.random=()=>.99;
for(let j=0;j<3;j++){
 const draws=[];
 for(let i=1;i<=10;i++){
   const id=bannerRoll(j,draws);draws.push(id);
   assert.equal(exclusive(id),i%5===0);
   assert.equal(S.pity[j],i%5);
 }
 assert(BANNERS[j].ids.every(id=>draws.includes(id)));
}
assert.equal(comboStep(2,4),3);
assert.equal(comboStep(3,3),3);
assert.equal(comboStep(5,2),0);
assert.equal(comboStep(5,7),6);
}`;
for(const search of ['', '?test=1']){
 vm.runInNewContext(code+tests,{assert,URLSearchParams,document,location:{search}});
}
console.log('Campaign and sandbox tests passed for progression, migration, expeditions, credits, exclusive pools, guarantees and combos.');
