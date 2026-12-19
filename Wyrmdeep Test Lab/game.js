'use strict';
// =====================================================================
//  MYTHDEEP - a mythic RNG mining game
// =====================================================================
const TILE=44, N=160, SP=N/2, REACH=3.4, SAFE=11, POOL_T=.715;
const $=id=>document.getElementById(id);
const DBGS={freeze:false,god:false,fast:false,anyPick:false,mineMul:1,regrow:4,speed:1,defIdx:undefined,af:undefined};let TESTW=false,testLabels=[],testDecor=[],testClutter=[];
const cv=$('c'), ctx=cv.getContext('2d');
let W=innerWidth, H=innerHeight, dpr=1;
function resize(){dpr=Math.min(2,window.devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=Math.floor(W*dpr);cv.height=Math.floor(H*dpr);cv.style.width=W+'px';cv.style.height=H+'px'}
addEventListener('resize',resize);resize();

// ---------------------------------------------------------------- DATA
const BIOMES=[
 {name:'Blackthorn Foothills', sub:'Orc war-camps and bramble',     lvl:1, floor:[74,112,64],  floor2:[60,98,56],   rock:[150,146,136], glow:'#ffd890', dark:.12, amb:'pollen', col:'#4a7a44'},
 {name:'Frostfang Peaks',      sub:'Trolls and ice-dragon nests',   lvl:4, floor:[172,202,226],floor2:[150,184,214],rock:[140,168,205], glow:'#8fe3ff', dark:.20, amb:'snow',   col:'#9fc4e2'},
 {name:'Bonescar Badlands',    sub:'Where wargs hunt in the dust',  lvl:8, floor:[196,160,108],floor2:[176,142,92], rock:[190,148,102],  glow:'#ffc860', dark:.24, amb:'dust',   col:'#c09a64'},
 {name:'Dragonfire Caldera',   sub:'The red wyrm’s molten home',lvl:13,floor:[62,36,34],   floor2:[48,28,28],   rock:[132,86,72],    glow:'#ff7a2a', dark:.38, amb:'ember',  col:'#6a3a30'},
 {name:'Wyrmgrave',            sub:'Graveyard of ancient dragons',  lvl:19,floor:[34,30,48],   floor2:[26,22,40],   rock:[120,108,176],   glow:'#9a6bff', dark:.50, amb:'soul',   col:'#3a2c5a'},
];
// [name, hp(unused), value, exp, color]
const ORES=[
 [['Ironstone',0,1,1,'#b4b4be'],['Bloodcopper',0,3,2,'#d0653a'],['Grim Tin',0,5,3,'#cdd6dc'],['Thornquartz',0,9,5,'#f0b0c8'],['Goblin Gold',0,16,8,'#e8c830'],['Warlord Jade',0,30,14,'#3fd08a']],
 [['Frostsilver',0,9,5,'#cfe6ff'],['Troll Iron',0,15,8,'#8f9aa8'],['Wyrmfrost Gem',0,28,12,'#59f0ff'],['Glacier Opal',0,45,18,'#b8d8ff'],['Frostbound Sapphire',0,75,28,'#2f6bff'],['Yeti Fang',0,130,45,'#f4f8ff']],
 [['Bone Amber',0,45,18,'#ffb23a'],['Sandgold',0,70,26,'#ffd84a'],['Drake Tooth',0,110,36,'#f4efd8'],['Scorpion Chitin',0,170,52,'#8a5a30'],['Desert Opal',0,260,80,'#ff9ad8'],['Sunfire Topaz',0,450,130,'#ffb020']],
 [['Magma Ore',0,170,55,'#ff6a2a'],['Dragonscale',0,250,75,'#c0392b'],['Drakefire Ruby',0,400,100,'#ff2d4d'],['Cinderglass',0,650,150,'#ff9a3a'],['Hellforged Iron',0,1000,220,'#9a3a22'],['Wyrmfire Core',0,1800,350,'#ffe27a']],
 [['Wyrmbone',0,600,150,'#e6dfc8'],['Shadow Obsidian',0,1000,220,'#8a6ad0'],['Dragon Heart',0,2000,350,'#ff4a6a'],['Soulglass',0,3200,500,'#b8f0ff'],['Void Pearl',0,5000,750,'#e0c8ff'],['Elder Wyrm Scale',0,9000,1200,'#6af0b0']],
];ORES.forEach(row=>row.forEach(o=>{o[2]=Math.round(o[2]*.5*10)/10}));
const ROCK_HP=[12,45,110,280,700];
const ORE_W=[60,30,10];
const ROCK_TIER_HP=[1,1.8,3],ROCK_REQ=[[0,1,2],[1,2,3],[2,3,4],[3,4,5],[4,5,5]],TIER_NAME=['Rough','Hardened','Ancient'],TIER_ORE=[[50,28,13,6,2.5,.5],[22,28,24,14,9,3],[6,14,24,24,20,12]];
const RARITY=[
 {n:'Rough',     w:70,  m:1,   c:'#d9d6cc'},
 {n:'Fine',      w:22,  m:3,   c:'#6df08a'},
 {n:'Prime',     w:6,   m:10,  c:'#58b0ff'},
 {n:'Warlord',   w:1.7, m:40,  c:'#c777ff'},
 {n:'Dragonborn',w:.3,  m:200, c:'#ffc23a'},
];
const MON_HP=[26,62,130,250,460], MON_DMG=[6,10,16,24,34];
const MON=[
 [{id:'grunt',name:'Orc Grunt',kind:'melee',hp:1,dmg:1,spd:2.4,size:1},{id:'goblin',name:'Goblin Stabber',kind:'melee',hp:.65,dmg:.8,spd:3.1,size:.85}],
 [{id:'troll',name:'Frost Troll',kind:'melee',hp:1.6,dmg:1,spd:1.8,size:1.2},{id:'icewyrm',name:'Ice Wyrmling',kind:'charger',hp:.8,dmg:1,spd:2.6,size:1}],
 [{id:'warg',name:'Dire Warg',kind:'charger',hp:.95,dmg:1.1,spd:2.9,size:1},{id:'berserker',name:'Orc Berserker',kind:'melee',hp:1.5,dmg:1.15,spd:2.4,size:1.1}],
 [{id:'whelp',name:'Fire Whelp',kind:'charger',hp:.85,dmg:1,spd:2.8,size:1},{id:'brute',name:'Blackrock Brute',kind:'melee',hp:2,dmg:1.2,spd:1.8,size:1.25}],
 [{id:'shadowwyrm',name:'Shadow Wyrmling',kind:'melee',hp:.9,dmg:1.1,spd:2.9,size:1},{id:'revenant',name:'Orc Revenant',kind:'charger',hp:1.5,dmg:1.3,spd:2.6,size:1.15}],
];
const BOSS=[
 {id:'warchief',name:'Gorrak the Warchief',hp:9,dmg:1.4,spd:2.5,size:1.8},
 {id:'rimefang',name:'Rimefang the Ice Dragon',hp:10,dmg:1.4,spd:2.1,size:2.2},
 {id:'sandwyrm',name:'Sandscourge Wyrm',hp:10,dmg:1.4,spd:2.5,size:2.1},
 {id:'ignis',name:'Ignis the Red Dragon',hp:11,dmg:1.5,spd:2.1,size:2.4},
 {id:'bonedragon',name:'Nyxathor, Bone Dragon',hp:12,dmg:1.5,spd:2.6,size:2.4},
];
const PICKS=[
 {name:'Rusty Pickaxe',dmg:6,gold:0,mats:[]},
 {name:'Ironstone Pickaxe',dmg:10,gold:60,mats:[[0,8],[1,4]]},
 {name:'Frostsilver Pickaxe',dmg:16,gold:250,mats:[[6,8],[7,6]]},
 {name:'Drake-tooth Pickaxe',dmg:28,gold:900,mats:[[24,8],[25,6],[26,2]]},
 {name:'Dragonscale Pickaxe',dmg:48,gold:3000,mats:[[18,8],[19,6],[20,2]]},
 {name:'Wyrmbone Pickaxe',dmg:80,gold:9000,mats:[[24,8],[25,6],[26,2]]},
];
const expNeed=L=>Math.floor(14*Math.pow(L,1.45));
const oreOf=id=>ORES[Math.floor(id/6)][id%6];

// ---------------------------------------------------------------- UTIL
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function makeNoise(seed){const r=mulberry(seed),v=new Float32Array(65536);for(let i=0;i<65536;i++)v[i]=r();
  const g=(x,y)=>v[((y&255)<<8)|(x&255)],sm=t=>t*t*(3-2*t);
  return (x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),xf=sm(x-xi),yf=sm(y-yi);const a=g(xi,yi),b=g(xi+1,yi),c=g(xi,yi+1),d=g(xi+1,yi+1);return(a+(b-a)*xf)*(1-yf)+(c+(d-c)*xf)*yf}}
const fbm=(n,x,y)=>n(x,y)*.55+n(x*2,y*2)*.3+n(x*4,y*4)*.15;
function hash(x,y){let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296}
const rnd=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rgb=(c,k=1,a=1)=>`rgba(${clamp(c[0]*k,0,255)|0},${clamp(c[1]*k,0,255)|0},${clamp(c[2]*k,0,255)|0},${a})`;
function hex2rgb(h){h=h.replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');return[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]}
function mk(w,h,fn){const c=document.createElement('canvas');c.width=w*2;c.height=h*2;const g=c.getContext('2d');g.scale(2,2);fn(g,w,h);return c}

// ---------------------------------------------------------------- WORLD
let seed,biomeMap=new Uint8Array(N*N),rockMap=new Int16Array(N*N),rockHp=new Float32Array(N*N),rockVar=new Int8Array(N*N).fill(-1),biomeCount=[0,0,0,0,0];
let zones=[],camps=[],zoneMap=new Uint8Array(N*N),zoneDen=new Float32Array(N*N);
function genWorld(){
  const n1=makeNoise(seed),n2=makeNoise(seed+99),r=mulberry(seed+7),th=[.26,.45,.62,.79];
  rockMap.fill(-1);biomeCount=[0,0,0,0,0];
  // biomes are bands of a noise-warped distance-from-spawn field -> each is one connected region
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const d=Math.hypot(x-SP,y-SP)/(N/2),w=d+(fbm(n1,x*.045,y*.045)-.5)*.55;let b=0;while(b<4&&w>th[b])b++;biomeMap[y*N+x]=b;biomeCount[b]++}
  // ---- dedicated zones: ore fields (rocks only here) and monster camps (monsters only spawn here)
  zones=[];camps=[];zoneMap.fill(0);zoneDen.fill(0);
  const n3=makeNoise(seed+55);const cand=(b,minD,near)=>{let best=null,bd=1e9;for(let t=0;t<(near?60:30);t++){const x=6+Math.floor(r()*(N-12)),y=6+Math.floor(r()*(N-12));if(biomeMap[y*N+x]!==b)continue;const d=Math.hypot(x-SP,y-SP);if(d<minD)continue;if(!near)return[x+.5,y+.5];if(d<bd){bd=d;best=[x+.5,y+.5]}}return best};
  const free=(x,y,rad)=>zones.concat(camps).every(z=>Math.hypot(z.x-x,z.y-y)>z.r+rad+2);
  const put=(b,rad,list,extra,minD,near)=>{for(let t=0;t<60;t++){const c=cand(b,minD,near&&t===0);if(!c)return null;if(!free(c[0],c[1],rad))continue;const z=Object.assign({x:c[0],y:c[1],r:rad,b},extra);list.push(z);return z}return null};
  for(let b=0;b<5;b++){
    const k=b===0?.75:1,cnt=biomeCount[b],nOre=Math.max(3,Math.min(16,Math.round(cnt/230))),nCamp=Math.max(2,Math.min(9,Math.round(cnt/380)));
    put(b,13*k,camps,{lair:true,n:0},SAFE+5,false)||put(b,10*k,camps,{lair:true,n:0},SAFE+5,false)||put(b,7.5*k,camps,{lair:true,n:0},SAFE+5,false);
    
    for(let i=0;i<nCamp-1;i++)put(b,(8.5+r()*3.5)*k,camps,{n:3+Math.floor(r()*2)},SAFE+5,false)||put(b,6,camps,{n:3},SAFE+4,false);
    
  }
  const PROPV=[[1,2],[1,0],[0,2],[0,2],[0,1]];
  for(const z of zones)for(let y=Math.max(1,Math.floor(z.y-z.r));y<=Math.min(N-2,Math.ceil(z.y+z.r));y++)for(let x=Math.max(1,Math.floor(z.x-z.r));x<=Math.min(N-2,Math.ceil(z.x+z.r));x++){const d=Math.hypot(x+.5-z.x,y+.5-z.y);if(d<=z.r){const i=y*N+x;zoneMap[i]=1;zoneDen[i]=Math.max(zoneDen[i],1-d/z.r)}}
  for(const c of camps){for(let y=Math.max(1,Math.floor(c.y-c.r));y<=Math.min(N-2,Math.ceil(c.y+c.r));y++)for(let x=Math.max(1,Math.floor(c.x-c.r));x<=Math.min(N-2,Math.ceil(c.x+c.r));x++){const i=y*N+x;if(zoneMap[i]===0&&Math.hypot(x+.5-c.x,y+.5-c.y)<=c.r)zoneMap[i]=c.lair?3:2}
    c.props=[];const n=c.lair?10:6,off=r()*6.283;for(let q=0;q<n;q++){const a=off+q/n*6.283;c.props.push({x:Math.floor(c.x+Math.cos(a)*c.r*.62),y:Math.floor(c.y+Math.sin(a)*c.r*.62),v:PROPV[c.b][q%2]})}
    c.props.push({x:Math.floor(c.x),y:Math.floor(c.y),v:PROPV[c.b][c.lair?0:1]})}
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x;
    if(x===0||y===0||x===N-1||y===N-1){rockMap[i]=99;continue}
    if(zoneMap[i]===0&&Math.hypot(x-SP,y-SP)>SAFE+3&&fbm(n3,x*.07,y*.07)>POOL_T){rockMap[i]=97;continue}
    if(zoneMap[i]===0&&Math.hypot(x-SP,y-SP)>=6){const cl=fbm(n2,x*.2,y*.2),p=Math.min(.4,.045+(cl>.58?(cl-.58)*1.6:0));if(r()<p){const tr=r()<.62?0:(r()<.74?1:2);placeRock(x,y,r,tr)}}}
}
function placeRock(x,y,r=Math.random,tier=0){const i=y*N+x,b=biomeMap[i];rockMap[i]=b+5*tier;rockHp[i]=ROCK_HP[b]*ROCK_TIER_HP[tier]}

// ---------------------------------------------------------------- STATE
let P,inv={},save,monsters=[],projs=[],floats=[],parts=[],slashes=[],regrow=[],bossTimer=[0,0,0,0,0];
let dex={},shake=0,flashT=0,flashC='#fff',lockMsgT=0,lockMsg='',combo=0,comboT=0,lastBiome=-1,started=false,time=0;
const keys={},mouse={x:0,y:0,down:false};let clickQ=false,spaceQ=false,bigMap=false,shopOpen=false;
const defaultSave=()=>({seed:Math.floor(Math.random()*1e9),lvl:1,exp:0,coins:0,pick:0,luck:0,sword:0,hpUp:0,armor:0,boots:0,x:SP+.5,y:SP+.5,inv:{}});
function loadSave(){try{const s=JSON.parse(localStorage.getItem('wyrmdeep2'));if(s&&s.seed)return Object.assign(defaultSave(),s)}catch(e){}return defaultSave()}
function persist(){return;try{Object.assign(save,{dex,bars,bounty,weps:P.weps,wep:P.wep,pot:P.pot,lvl:P.lvl,exp:P.exp,coins:P.coins,pick:P.pick,luck:P.luck,sword:P.sword,hpUp:P.hpUp,armor:P.armor,boots:P.boots,x:P.x,y:P.y,inv});const ea=new Array(N*N);for(let i=0;i<N*N;i++)ea[i]=vis[i]>=.5?'1':'0';save.ex=ea.join('');localStorage.setItem('wyrmdeep2',JSON.stringify(save))}catch(e){}}
function resetSave(){try{localStorage.removeItem('wyrmdeep2')}catch(e){}location.reload()}
const maxHp=()=>Math.round((100+P.hpUp*25)*(1+dexB('hp'))), pickPower=()=>Math.round(PICKS[Math.min(P.pick,PICKS.length-1)].dmg*(1+dexB('pick'))), swordDmg=()=>Math.round((10+P.sword*6)*(1+dexB('sword'))*(P.buf.might>0?1.5:1)), luckMult=()=>(1+P.luck*.12)*(1+dexB('luck'))*(P.buf.luck>0?1.8:1), moveSpd=()=>4.8*(1+P.boots*.06)*(1+dexB('speed'))*(P.buf.speed>0?1.3:1)*(DBGS.fast?2:1);
const armorRed=()=>Math.min(.5,P.armor*.05), upCost=(b,l)=>Math.floor(b*Math.pow(1.55,l));
function init(){
  save=loadSave();seed=save.seed;genWorld();smithTiles();decN=makeNoise(seed+5);
  P={x:save.x,y:save.y,lvl:save.lvl,exp:save.exp,coins:save.coins,pick:save.pick,luck:save.luck,sword:save.sword,hpUp:save.hpUp,armor:save.armor,boots:save.boots,
     hp:1,hurtCd:0,swordCd:0,pickCd:0,dashCd:0,dashT:0,dx:0,dy:1,face:1,walk:0,swing:0,pswing:0,aim:0,weps:save.weps||[true,false,false,false],wep:save.wep||0,pot:Object.assign({heal:0,luck:0,speed:0,might:0},save.pot||{}),buf:{luck:0,speed:0,might:0}};bars=save.bars||{};bounty=save.bounty||{date:'',items:[]};
  P.hp=maxHp();inv=save.inv||{};dex=save.dex||{};genBounties();
  if(tileSolid(Math.floor(P.x),Math.floor(P.y))){P.x=SP+.5;P.y=SP+.5}
  buildSprites();buildMini();initFog();spawnAll(true);buildAmbient();
}

// ---------------------------------------------------------------- COLLISION
const biomeAt=(x,y)=>biomeMap[y*N+x];
const lockedT=(x,y)=>BIOMES[biomeMap[y*N+x]].lvl>P.lvl;
const tileSolid=(x,y)=>x<0||y<0||x>=N||y>=N||rockMap[y*N+x]>=0;
function moveP(dx,dy){
  const r=.3,ok=(nx,ny)=>{for(const[ox,oy]of[[-r,-r],[r,-r],[-r,r],[r,r]]){const tx=Math.floor(nx+ox),ty=Math.floor(ny+oy);
    if(tileSolid(tx,ty))return false;
    if(lockedT(tx,ty)){const b=BIOMES[biomeAt(tx,ty)];lockMsg=`${b.name} is sealed. Reach Level ${b.lvl}.`;lockMsgT=2.2;return false}}return true};
  if(ok(P.x+dx,P.y))P.x+=dx;if(ok(P.x,P.y+dy))P.y+=dy;
}
function moveMon(m,dx,dy){
  const r=.28*m.size,ok=(nx,ny)=>{for(const[ox,oy]of[[-r,-r],[r,-r],[-r,r],[r,r]]){const tx=Math.floor(nx+ox),ty=Math.floor(ny+oy);if(tileSolid(tx,ty)||(biomeMap[ty*N+tx]!==m.b&&!m.free))return false}return Math.hypot(nx-SP,ny-SP)>=SAFE};
  let moved=false;if(ok(m.x+dx,m.y)){m.x+=dx;moved=true}if(ok(m.x,m.y+dy)){m.y+=dy;moved=true}return moved;
}

// ---------------------------------------------------------------- SOUND
let actx;
function sfx(t){try{actx=actx||new(window.AudioContext||window.webkitAudioContext)();const o=actx.createOscillator(),g=actx.createGain(),n=actx.currentTime;
  const S={hit:['triangle',200,90,.07,.1],crit:['square',620,300,.05,.12],break:['sawtooth',330,110,.06,.25],sword:['sawtooth',420,140,.04,.12],hurt:['square',150,60,.08,.2],kill:['triangle',500,900,.06,.22],lvl:['triangle',440,1320,.07,.5],dash:['sine',300,700,.04,.14],bossfire:['sawtooth',200,80,.07,.3]}[t]||['sine',300,200,.04,.1];
  o.type=S[0];o.frequency.setValueAtTime(S[1],n);o.frequency.exponentialRampToValueAtTime(S[2],n+S[4]);g.gain.setValueAtTime(S[3],n);g.gain.exponentialRampToValueAtTime(.0008,n+S[4]);o.connect(g);g.connect(actx.destination);o.start(n);o.stop(n+S[4]+.02)}catch(e){}}

// ---------------------------------------------------------------- SPRITES (pre-rendered)
let clutterSpr=[],decN=null,floorSpr=[],rockSpr=[],decorSpr=[],glowCache={},altarSpr=null;
function makePlaza(){const S=TILE*7,r=mulberry(77);
  return mk(S,S,(g)=>{const c=S/2;
    const rg=g.createRadialGradient(c,c,20,c,c,S*.5);rg.addColorStop(0,'#8a8478');rg.addColorStop(.8,'#6a6458');rg.addColorStop(1,'rgba(70,64,56,0)');g.fillStyle=rg;g.beginPath();g.arc(c,c,S*.5,0,7);g.fill();
    for(let i=0;i<300;i++){const a=r()*6.283,d=Math.sqrt(r())*S*.47,x=c+Math.cos(a)*d,y=c+Math.sin(a)*d;g.fillStyle=`rgba(${(r()*40+90)|0},${(r()*40+85)|0},${(r()*40+75)|0},.55)`;g.beginPath();g.ellipse(x,y,5+r()*5,4+r()*4,r(),0,7);g.fill();g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=1;g.stroke()}
    g.fillStyle='rgba(20,12,8,.35)';g.beginPath();g.ellipse(c+TILE*.7,c-TILE*.5,TILE*1.3,TILE*.6,0,0,7);g.fill();
  })}
function makeSmithy(){const w=TILE*4,h=TILE*3,r=mulberry(5);
  return mk(w,h,(g)=>{
    g.fillStyle='#4a463e';g.fillRect(w-60,0,20,34);g.strokeStyle='#000';g.lineWidth=1;g.strokeRect(w-60,0,20,34);g.fillStyle='#2a2620';g.fillRect(w-62,-2,24,6);
    const wl=g.createLinearGradient(0,44,0,h);wl.addColorStop(0,'#8a8478');wl.addColorStop(1,'#4a463e');g.fillStyle=wl;g.fillRect(6,44,w-12,h-44);
    g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=1;for(let y=48,row=0;y<h;y+=11,row++){g.beginPath();g.moveTo(6,y);g.lineTo(w-6,y);g.stroke();for(let x=6+(row%2)*13;x<w-6;x+=26){g.beginPath();g.moveTo(x,y);g.lineTo(x,y+11);g.stroke()}}
    for(let i=0;i<60;i++){g.fillStyle=r()<.5?'rgba(255,255,255,.07)':'rgba(0,0,0,.12)';g.fillRect(6+r()*(w-12),44+r()*(h-44),3,2)}
    g.strokeStyle='#000';g.lineWidth=1.5;g.strokeRect(6,44,w-12,h-44);
    // roof
    const rl=g.createLinearGradient(0,6,0,52);rl.addColorStop(0,'#8a4a2a');rl.addColorStop(1,'#4a2014');g.fillStyle=rl;g.beginPath();g.moveTo(-2,54);g.lineTo(22,6);g.lineTo(w-22,6);g.lineTo(w+2,54);g.closePath();g.fill();g.strokeStyle='#1a0a06';g.lineWidth=2;g.stroke();
    g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=1;for(let y=14;y<52;y+=8){const k=(y-6)/48*22;g.beginPath();g.moveTo(22-k,y);g.lineTo(w-22+k,y);g.stroke();for(let x=26-k;x<w-24+k;x+=14){g.beginPath();g.moveTo(x+((y/8)%2)*7,y);g.lineTo(x+((y/8)%2)*7,y+8);g.stroke()}}
    g.fillStyle='#2a1810';g.fillRect(-2,50,w+4,6);
    // forge opening
    const fx=20,fy=64,fw=64,fh=h-fy;g.fillStyle='#1a0e08';g.beginPath();g.moveTo(fx,h);g.lineTo(fx,fy+16);g.quadraticCurveTo(fx+fw/2,fy-12,fx+fw,fy+16);g.lineTo(fx+fw,h);g.closePath();g.fill();g.strokeStyle='#2a2620';g.lineWidth=4;g.stroke();
    const fg=g.createRadialGradient(fx+fw/2,h-6,2,fx+fw/2,h-10,fw*.8);fg.addColorStop(0,'#fff2b0');fg.addColorStop(.3,'#ffa030');fg.addColorStop(.7,'#c8300a');fg.addColorStop(1,'rgba(40,10,4,.9)');g.fillStyle=fg;g.beginPath();g.moveTo(fx+3,h);g.lineTo(fx+3,fy+18);g.quadraticCurveTo(fx+fw/2,fy-6,fx+fw-3,fy+18);g.lineTo(fx+fw-3,h);g.closePath();g.fill();
    g.fillStyle='#ffe27a';g.shadowColor='#ff8a1a';g.shadowBlur=10;for(let i=0;i<5;i++){g.beginPath();g.moveTo(fx+10+i*10,h-4);g.quadraticCurveTo(fx+6+i*10,h-24-(i%2)*8,fx+13+i*10,h-34-(i%3)*5);g.quadraticCurveTo(fx+18+i*10,h-20,fx+16+i*10,h-4);g.fill()}g.shadowBlur=0;
    g.fillStyle='#1a1410';g.fillRect(fx-4,h-8,fw+8,8);
    // weapon rack
    const rx=104,ry=70;g.fillStyle='#5a3a1e';g.fillRect(rx,ry,60,6);g.fillRect(rx,ry+34,60,6);g.strokeStyle='#000';g.lineWidth=1;g.strokeRect(rx,ry,60,6);g.strokeRect(rx,ry+34,60,6);
    const sword=(x,len,col)=>{g.fillStyle=col;g.fillRect(x,ry-4,5,len);g.fillStyle='#caa24a';g.fillRect(x-3,ry+len-16,11,3);g.fillStyle='#5a3a1e';g.fillRect(x+1,ry+len-13,3,12)};
    sword(rx+6,30,'#cdd2dc');sword(rx+18,34,'#aeb4c0');
    g.fillStyle='#6b4524';g.fillRect(rx+34,ry-2,4,38);PL(g,[rx+38,ry,rx+54,ry+4,rx+54,ry+18,rx+38,ry+22],'#b8bcc8');g.strokeStyle='#000';g.stroke();
    // sign
    g.strokeStyle='#2a2620';g.lineWidth=1.5;g.beginPath();g.moveTo(w/2-6,52);g.lineTo(w/2-6,60);g.moveTo(w/2+34,52);g.lineTo(w/2+34,60);g.stroke();
    g.fillStyle='#6b4524';g.fillRect(w/2-14,58,56,16);g.strokeStyle='#000';g.lineWidth=1.2;g.strokeRect(w/2-14,58,56,16);g.fillStyle='#f6e3a1';g.font='700 10px Cinzel,Georgia,serif';g.textAlign='center';g.fillText('SMITH',w/2+14,70);
  })}
let smithySpr=null;
function drawSmithy(cx,cy){
  const x=(SP-2)*TILE-cx,y=(SP-1)*TILE-cy-TILE*3;if(x>W||y>H||x<-TILE*5||y<-TILE*4)return;
  ctx.drawImage(smithySpr,x,y,TILE*4,TILE*3);
  addLight(x+52,y+TILE*3-30,TILE*2.4,'#ff7a2a',.5+.15*Math.sin(time*9)+.1*Math.sin(time*23));
}
function smithTiles(){for(let y=SP-3;y<=SP-2;y++)for(let x=SP-2;x<=SP+1;x++)rockMap[y*N+x]=98}
const SMITH={smith:true,x:SP+.2,y:SP-.35};
const nearSmith=()=>Math.hypot(P.x-SMITH.x,P.y-SMITH.y)<3.8;
function rollOre(b,tier){const lk0=luckMult()*(1+Math.min(combo,10)*.05),w0=TIER_ORE[tier],ws0=w0.map((x,k)=>x*Math.pow(lk0,k*.6));let t0=ws0.reduce((a,c)=>a+c,0)*Math.random(),k0=0;while(k0<5&&t0>ws0[k0]){t0-=ws0[k0];k0++}return k0}function rollOreOld(b,tier){const lk=luckMult()*(1+Math.min(combo,10)*.05),w=TIER_ORE[tier],ws=[w[0],w[1]*lk,w[2]*lk*lk];let t=(ws[0]+ws[1]+ws[2])*Math.random(),k=0;while(k<2&&t>ws[k]){t-=ws[k];k++}return k}
function breakRock(tx,ty,rid){
  const b=rid%5,tier=Math.floor(rid/5),i=ty*N+tx,k=rollOre(b,tier),o=ORES[b][k],id=b*6+k,r=rollRarity(tier),qty=1+(Math.random()<.25?1:0)+tier,key=id+'|'+r;inv[key]=(inv[key]||0)+qty;discover(id,r,qty);
  gainExp(Math.ceil(o[3]*Math.sqrt(RARITY[r].m)*(1+.4*tier)));combo++;comboT=4;sfx('break');
  floats.push({x:tx+.5,y:ty+.1,t:r>=2?2.6:1.7,life:r>=2?2.6:1.7,loot:{name:o[0],qty,rar:RARITY[r].n,col:RARITY[r].c,ore:o[4],big:r>=2}});
  burst(tx+.5,ty+.5,o[4],14+r*10,4+r);
  if(r>=2){flashT=.3+r*.05;flashC=RARITY[r].c;shake=Math.max(shake,r*2)}
  if(r>=3)showBanner(r===4?'Dragonborn Find':'Warlord Find',`${RARITY[r].n} ${o[0]}`);
  rockMap[i]=-1;regrow.push({i,b,tier,t:DBGS.regrow});
}
function buildSprites(){
  floorSpr=BIOMES.map((B,b)=>Array.from({length:10},(_,v)=>makeFloor(b,v)));
  rockSpr=Array.from({length:5},(_,b)=>[0,1,2].map(tr=>Array.from({length:8},(_,v)=>makeRock(b,v,tr))));clutterSpr=BIOMES.map((B,b)=>[0,1,2,3].map(v=>makeClutter(b,v)));
  decorSpr=BIOMES.map((B,b)=>[0,1,2,3,4,5,6,7,8,9].map(v=>makeDecor(b,v)));
  altarSpr=makePlaza();smithySpr=makeSmithy();
}
function makeFloor(b,v){const B=BIOMES[b],r=mulberry(b*100+v+5);
  return mk(TILE,TILE,(g)=>{
    const base=v%2?B.floor:B.floor2;g.fillStyle=rgb(base,.9+r()*.2);g.fillRect(0,0,TILE,TILE);
    for(let i=0;i<4;i++){const x=r()*TILE,y=r()*TILE,rr=10+r()*14,gg=g.createRadialGradient(x,y,1,x,y,rr);gg.addColorStop(0,r()<.5?'rgba(255,255,255,.10)':'rgba(0,0,0,.10)');gg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gg;g.fillRect(0,0,TILE,TILE)}
    for(let i=0;i<64;i++){g.fillStyle=r()<.5?'rgba(255,255,255,.08)':'rgba(0,0,0,.10)';g.fillRect(r()*TILE,r()*TILE,1+r()*2.2,1+r()*2.2)}
    const pebble=(c,n)=>{for(let i=0;i<n;i++){const x=3+r()*(TILE-6),y=3+r()*(TILE-6),s=1.2+r()*2.2;g.fillStyle=c;g.beginPath();g.ellipse(x,y,s*1.3,s,r(),0,7);g.fill();g.fillStyle='rgba(255,255,255,.25)';g.fillRect(x-s*.7,y-s*.7,s*.8,1)}};
    if(b===0){
      if(v%5===0){g.fillStyle='rgba(110,82,50,.55)';g.beginPath();g.ellipse(TILE*.5+(r()-.5)*8,TILE*.5+(r()-.5)*8,13+r()*5,8+r()*4,r(),0,7);g.fill();pebble('#8a7a66',3)}
      for(let c=0;c<3;c++){const cx=4+r()*(TILE-8),cy=10+r()*(TILE-12);for(let i=0;i<4;i++){g.strokeStyle=rgb([48+r()*30,138+r()*60,58],.85+r()*.4);g.lineWidth=1.3;const x=cx+(i-1.5)*1.8;g.beginPath();g.moveTo(x,cy);g.quadraticCurveTo(x+(r()-.5)*3,cy-4,x+(r()-.5)*6,cy-7-r()*3);g.stroke()}}
      if(v%3===1){g.fillStyle='#3f8a3c';for(let k=0;k<3;k++){const x=6+r()*(TILE-12),y=6+r()*(TILE-12);for(let q=0;q<3;q++){g.beginPath();g.arc(x+Math.cos(q*2.1)*2.2,y+Math.sin(q*2.1)*2.2,1.8,0,7);g.fill()}}}
      if(r()<.35){g.fillStyle=['#ffe27a','#ffffff','#ff9ab0','#c8a0ff'][v%4];const x=4+r()*(TILE-8),y=4+r()*(TILE-8);g.beginPath();g.arc(x,y,1.8,0,7);g.fill();g.fillStyle='#d4742a';g.beginPath();g.arc(x,y,.7,0,7);g.fill()}
    }else if(b===1){
      for(let i=0;i<2;i++){const x=r()*TILE,y=r()*TILE,rx=9+r()*9,ry=4+r()*4;g.fillStyle='rgba(150,190,222,.5)';g.beginPath();g.ellipse(x,y+2,rx,ry,r(),0,7);g.fill();g.fillStyle='rgba(255,255,255,.7)';g.beginPath();g.ellipse(x,y,rx,ry,r(),0,7);g.fill()}
      if(v%4===1){g.fillStyle='rgba(150,205,240,.55)';g.beginPath();g.moveTo(5,10);g.lineTo(TILE-8,5);g.lineTo(TILE-4,TILE-12);g.lineTo(12,TILE-6);g.closePath();g.fill();g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=1;g.beginPath();g.moveTo(10,14);g.lineTo(TILE*.5,TILE*.5);g.lineTo(TILE-10,TILE*.35);g.moveTo(TILE*.5,TILE*.5);g.lineTo(TILE*.4,TILE-10);g.stroke()}
      pebble('#8fa0b4',v%3===0?3:1);g.fillStyle='rgba(255,255,255,.9)';for(let i=0;i<4;i++)g.fillRect(r()*TILE,r()*TILE,1.6,1.6);
    }else if(b===2){
      if(v%3===0){g.strokeStyle='rgba(90,60,28,.5)';g.lineWidth=1.2;const pts=[[2,6],[TILE*.4,12],[TILE-4,5],[TILE*.65,TILE*.5],[TILE-3,TILE-6],[TILE*.35,TILE-9],[3,TILE-4]];g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)g.lineTo(pts[i][0],pts[i][1]);g.stroke();g.beginPath();g.moveTo(TILE*.4,12);g.lineTo(TILE*.35,TILE-9);g.moveTo(TILE*.65,TILE*.5);g.lineTo(8,TILE*.55);g.stroke()}
      for(let i=0;i<3;i++){g.strokeStyle='rgba(150,106,44,.32)';g.lineWidth=1.4;const y=7+i*13+r()*3;g.beginPath();g.moveTo(0,y);g.quadraticCurveTo(TILE*.5,y-5-r()*3,TILE,y+r()*3);g.stroke()}
      pebble('#b09468',v%2?3:1);if(r()<.18){g.strokeStyle='#efe6c8';g.lineWidth=2;g.lineCap='round';g.beginPath();const x=6+r()*20,y=8+r()*20;g.moveTo(x,y);g.lineTo(x+8,y+3);g.stroke()}
    }else if(b===3){
      g.fillStyle='rgba(0,0,0,.32)';g.fillRect(0,0,TILE,TILE);
      g.strokeStyle='rgba(0,0,0,.55)';g.lineWidth=1.6;g.beginPath();g.moveTo(0,TILE*.45);g.lineTo(TILE*.5,TILE*.52);g.lineTo(TILE,TILE*.4);g.moveTo(TILE*.5,TILE*.52);g.lineTo(TILE*.45,TILE);g.stroke();
      g.fillStyle='rgba(255,255,255,.05)';g.fillRect(2,2,TILE*.45,TILE*.4);
      
      g.fillStyle='rgba(130,120,120,.35)';for(let i=0;i<5;i++)g.fillRect(r()*TILE,r()*TILE,1.5+r()*2,1.5+r()*2);g.fillStyle='#ff9a3a';for(let i=0;i<2;i++)g.fillRect(r()*TILE,r()*TILE,1.3,1.3);
    }else{
      g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=1.3;g.strokeRect(1,1,TILE-2,TILE-2);g.strokeStyle='rgba(120,100,180,.14)';g.beginPath();g.moveTo(TILE/2,1);g.lineTo(TILE/2,TILE-1);g.moveTo(1,TILE/2);g.lineTo(TILE-1,TILE/2);g.stroke();
      if(v%4===0){g.strokeStyle='rgba(176,130,255,.5)';g.shadowColor='#9a6bff';g.shadowBlur=5;g.lineWidth=1.3;g.beginPath();g.arc(TILE/2,TILE/2,10,0,7);g.stroke();g.beginPath();g.moveTo(TILE/2,TILE/2-10);g.lineTo(TILE/2+9,TILE/2+5);g.lineTo(TILE/2-9,TILE/2+5);g.closePath();g.stroke();g.shadowBlur=0}
      if(v%3===1){g.fillStyle='rgba(232,224,200,.75)';g.beginPath();g.ellipse(10+r()*20,10+r()*20,3,1.6,r()*3,0,7);g.fill();g.fillRect(8+r()*24,12+r()*20,5,1.6)}
      g.fillStyle='rgba(20,12,40,.45)';for(let i=0;i<3;i++){g.beginPath();g.moveTo(r()*TILE,r()*TILE);g.lineTo(r()*TILE,r()*TILE);g.lineTo(r()*TILE,r()*TILE);g.fill()}
    }
  })}
function makeDecor3(b,v){return mk(TILE,TILE*1.9,(g,w,h)=>{const bx=w/2,by=h-6;
  g.fillStyle='rgba(0,0,0,.32)';g.beginPath();g.ellipse(bx,by+2,15,5.5,0,0,7);g.fill();
  const grad=(y0,y1,c0,c1)=>{const q=g.createLinearGradient(0,y0,0,y1);q.addColorStop(0,c0);q.addColorStop(1,c1);return q};
  const k=b*10+v;
  g.lineJoin='round';g.lineCap='round';
  switch(k){
    case 6:{g.fillStyle=grad(by-22,by,'#7a5a36','#3a2614');g.beginPath();g.moveTo(bx-12,by);g.quadraticCurveTo(bx-14,by-14,bx-10,by-22);g.lineTo(bx+10,by-22);g.quadraticCurveTo(bx+14,by-14,bx+12,by);g.fill();g.strokeStyle='#000';g.lineWidth=1.2;g.stroke();
      g.fillStyle='#c8a070';g.beginPath();g.ellipse(bx,by-22,10,4,0,0,7);g.fill();g.stroke();g.strokeStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(bx,by-22,6,2.4,0,0,7);g.stroke();
      g.fillStyle='#5a9a48';g.beginPath();g.ellipse(bx-6,by-24,6,2.4,0,0,7);g.fill();
      [[10,-6],[13,-3],[-12,-4]].forEach(([x,y])=>{g.fillStyle='#e8dcc0';g.fillRect(bx+x-1,by+y-4,2,5);g.fillStyle='#c8362e';g.beginPath();g.ellipse(bx+x,by+y-4,4,2.8,0,Math.PI,0);g.fill();g.fillStyle='#fff';g.fillRect(bx+x-1.5,by+y-6,1.2,1.2)});break}
    case 7:{g.fillStyle=grad(by-44,by,'#8a8e9a','#3a3e4a');g.beginPath();g.moveTo(bx-10,by);g.lineTo(bx-12,by-34);g.lineTo(bx-3,by-46);g.lineTo(bx+9,by-38);g.lineTo(bx+11,by);g.closePath();g.fill();g.strokeStyle='#000';g.lineWidth=1.3;g.stroke();
      g.strokeStyle='#ff9a3a';g.shadowColor='#ff7a1a';g.shadowBlur=8;g.lineWidth=2;g.beginPath();g.moveTo(bx-4,by-34);g.lineTo(bx+4,by-34);g.moveTo(bx,by-38);g.lineTo(bx,by-18);g.moveTo(bx-5,by-26);g.lineTo(bx+5,by-20);g.stroke();g.shadowBlur=0;break}
    case 8:{for(let i=-2;i<=2;i++){g.fillStyle=grad(by-34,by,'#8a6238','#3c2814');g.beginPath();g.moveTo(bx+i*7-3,by);g.lineTo(bx+i*7-3,by-26);g.lineTo(bx+i*7,by-36-(i%2?0:4));g.lineTo(bx+i*7+3,by-26);g.lineTo(bx+i*7+3,by);g.fill();g.strokeStyle='#000';g.lineWidth=1;g.stroke()}
      g.strokeStyle='#5a4028';g.lineWidth=3;g.beginPath();g.moveTo(bx-17,by-10);g.lineTo(bx+17,by-10);g.moveTo(bx-17,by-20);g.lineTo(bx+17,by-20);g.stroke();break}
    case 9:{for(let i=0;i<14;i++){const x=bx+(i-7)*2.3,hh=14+((i*7)%11)+(i%3)*3;g.strokeStyle=rgb([54+i*3,130+(i%4)*14,62],1);g.lineWidth=2;g.beginPath();g.moveTo(x,by);g.quadraticCurveTo(x+(i%2?4:-4),by-hh*.6,x+(i%2?9:-9)*((i%5)/4+.3),by-hh);g.stroke()}break}
    case 16:{g.fillStyle=grad(by-26,by,'#8a98aa','#3a4252');g.beginPath();g.moveTo(bx-16,by);g.quadraticCurveTo(bx-18,by-18,bx-6,by-26);g.quadraticCurveTo(bx+12,by-30,bx+17,by-10);g.lineTo(bx+16,by);g.closePath();g.fill();g.strokeStyle='#000';g.lineWidth=1.3;g.stroke();
      g.fillStyle='#fff';g.beginPath();g.moveTo(bx-14,by-14);g.quadraticCurveTo(bx-8,by-34,bx+8,by-28);g.quadraticCurveTo(bx+16,by-24,bx+16,by-12);g.quadraticCurveTo(bx+4,by-18,bx-14,by-14);g.fill();break}
    case 17:{[[-9,-30,6],[0,-44,7],[10,-26,5],[-3,-22,5]].forEach(([x,y,s])=>{g.fillStyle=grad(by+y,by,'#f4fdff','#5aa0d0');g.shadowColor='#8fe3ff';g.shadowBlur=9;g.beginPath();g.moveTo(bx+x-s,by);g.lineTo(bx+x-s*.3,by+y);g.lineTo(bx+x,by+y-4);g.lineTo(bx+x+s*.4,by+y+2);g.lineTo(bx+x+s,by);g.fill();g.shadowBlur=0;g.strokeStyle='rgba(30,80,130,.6)';g.lineWidth=1;g.stroke()});break}
    case 18:{g.strokeStyle='#4a3a2c';g.lineWidth=4;g.beginPath();g.moveTo(bx,by);g.quadraticCurveTo(bx+3,by-16,bx-2,by-30);g.stroke();g.lineWidth=2;[[-2,-22,-12,-30],[0,-26,11,-36],[-1,-30,-4,-42]].forEach(([x,y,ex,ey])=>{g.beginPath();g.moveTo(bx+x,by+y);g.lineTo(bx+ex,by+ey);g.stroke()});
      g.fillStyle='rgba(255,255,255,.92)';[[-12,-31],[11,-37],[-4,-43],[-2,-31],[2,-24]].forEach(([x,y])=>{g.beginPath();g.ellipse(bx+x,by+y,4,2.4,0,0,7);g.fill()});break}
    case 19:{g.fillStyle='#fff';g.beginPath();g.moveTo(bx-20,by);g.quadraticCurveTo(bx-8,by-20,bx+6,by-14);g.quadraticCurveTo(bx+20,by-10,bx+22,by);g.closePath();g.fill();g.fillStyle='rgba(150,190,222,.6)';g.beginPath();g.ellipse(bx+4,by-2,16,3,0,0,7);g.fill();
      g.strokeStyle='#efe6d4';g.lineWidth=4;g.beginPath();g.moveTo(bx-6,by-10);g.quadraticCurveTo(bx-8,by-26,bx+2,by-34);g.stroke();g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=1;g.stroke();break}
    case 26:{g.fillStyle=grad(by-24,by,'#f4ecd6','#a89a74');g.beginPath();g.ellipse(bx,by-12,16,11,0,0,7);g.fill();g.strokeStyle='#000';g.lineWidth=1.3;g.stroke();PL(g,[bx+8,by-16,bx+26,by-9,bx+25,by-2,bx+6,by-4],grad(by-16,by,'#eee4c8','#a89a74'));g.stroke();
      g.fillStyle='#241810';g.beginPath();g.ellipse(bx-5,by-14,4.5,5.5,0,0,7);g.fill();for(let i=0;i<5;i++)g.fillRect(bx+10+i*3,by-6,2,4);PL(g,[bx-10,by-21,bx-14,by-36,bx-6,by-23],'#efe6c8');PL(g,[bx+2,by-23,bx+5,by-38,bx+9,by-21],'#efe6c8');g.fillStyle='rgba(216,190,130,.7)';g.beginPath();g.ellipse(bx,by,18,4,0,0,7);g.fill();break}
    case 27:{g.strokeStyle='#5a4228';g.lineWidth=4.5;g.beginPath();g.moveTo(bx,by);g.quadraticCurveTo(bx-6,by-16,bx+2,by-28);g.stroke();g.lineWidth=2.4;[[0,-14,-16,-24],[2,-20,16,-32],[0,-26,-10,-42],[2,-28,8,-44]].forEach(([x,y,ex,ey])=>{g.beginPath();g.moveTo(bx+x,by+y);g.quadraticCurveTo(bx+ex*.6,by+y-6,bx+ex,by+ey);g.stroke()});
      g.strokeStyle='#caa070';g.lineWidth=1.2;[[-16,-24],[16,-32],[-10,-42],[8,-44]].forEach(([x,y])=>{g.beginPath();g.moveTo(bx+x,by+y);g.lineTo(bx+x+(x<0?-3:3),by+y-4);g.stroke()});break}
    case 28:{g.fillStyle=grad(by-40,by,'#d8b878','#8a6a38');g.fillRect(bx-24,by-34,10,34);g.fillRect(bx+14,by-34,10,34);g.beginPath();g.moveTo(bx-26,by-34);g.lineTo(bx-18,by-42);g.lineTo(bx+4,by-36);g.lineTo(bx+26,by-40);g.lineTo(bx+26,by-32);g.lineTo(bx-26,by-32);g.fill();g.strokeStyle='#000';g.lineWidth=1.2;g.strokeRect(bx-24,by-34,10,34);g.strokeRect(bx+14,by-34,10,34);
      g.strokeStyle='rgba(60,30,0,.4)';[[-19,-24],[-19,-14],[19,-26],[19,-16]].forEach(([x,y])=>g.strokeRect(bx+x-2,by+y,4,4));break}
    case 29:{[[-12,-26,5],[2,-34,6],[14,-22,5]].forEach(([x,y,wid])=>{g.fillStyle=grad(by+y,by,'#78b05a','#2f5a2a');g.beginPath();g.roundRect(bx+x-wid/2,by+y,wid,-y,wid/2);g.fill();g.strokeStyle='#000';g.lineWidth=1;g.stroke();g.fillStyle='#ffe27a';g.fillRect(bx+x-1,by+y-2,2,2)});break}
    case 36:{[[-12,-30,4],[-4,-42,5],[6,-34,4],[13,-24,4]].forEach(([x,y,s])=>{g.fillStyle=grad(by+y,by,'#7a5a9a','#120a1c');g.beginPath();g.moveTo(bx+x-s,by);g.lineTo(bx+x,by+y);g.lineTo(bx+x+s,by);g.fill();g.strokeStyle='rgba(180,140,240,.5)';g.lineWidth=1;g.stroke()});break}
    case 37:{g.strokeStyle='#241816';g.lineWidth=6;g.beginPath();g.moveTo(bx,by);g.quadraticCurveTo(bx-6,by-18,bx+2,by-36);g.stroke();g.lineWidth=3;[[-1,-20,-14,-32],[0,-28,12,-40],[1,-34,-4,-50]].forEach(([x,y,ex,ey])=>{g.beginPath();g.moveTo(bx+x,by+y);g.quadraticCurveTo(bx+ex*.5,by+y-8,bx+ex,by+ey);g.stroke()});
      g.fillStyle='#ff8a2a';g.shadowColor='#ff6a10';g.shadowBlur=9;[[-4,-24],[3,-31],[-12,-32],[12,-40]].forEach(([x,y])=>{g.beginPath();g.arc(bx+x,by+y,1.6,0,7);g.fill()});g.shadowBlur=0;break}
    case 38:{g.fillStyle=grad(by-18,by,'#4a3030','#1c1212');g.beginPath();g.moveTo(bx-18,by);g.quadraticCurveTo(bx-12,by-16,bx,by-18);g.quadraticCurveTo(bx+12,by-16,bx+18,by);g.closePath();g.fill();g.strokeStyle='#000';g.lineWidth=1.3;g.stroke();
      g.fillStyle=grad(by-36,by-14,'#fff1a8','#ff5a10');g.shadowColor='#ff7a1a';g.shadowBlur=14;g.beginPath();g.moveTo(bx-6,by-17);g.quadraticCurveTo(bx-8,by-28,bx,by-36);g.quadraticCurveTo(bx+8,by-28,bx+6,by-17);g.fill();g.shadowBlur=0;break}
    case 39:{g.fillStyle=grad(by-20,by,'#8a5a30','#3a2412');g.beginPath();g.ellipse(bx,by-10,13,12,0,0,7);g.fill();g.strokeStyle='#000';g.lineWidth=1.3;g.stroke();g.fillStyle='#d8c090';g.beginPath();g.ellipse(bx,by-21,13,4,0,0,7);g.fill();g.stroke();
      g.strokeStyle='#5a3a1c';g.lineWidth=1.3;for(let i=-1;i<=1;i++){g.beginPath();g.moveTo(bx-12,by-14+i*5);g.lineTo(bx+12,by-14+i*5);g.stroke()}g.fillStyle='#d9b45a';for(let i=-2;i<=2;i++){g.beginPath();g.arc(bx+i*5,by-21,1,0,7);g.fill()}
      g.strokeStyle='#6b4524';g.lineWidth=2.4;g.beginPath();g.moveTo(bx+16,by-2);g.lineTo(bx+24,by-16);g.moveTo(bx+20,by);g.lineTo(bx+30,by-10);g.stroke();break}
    case 46:{g.strokeStyle='#efe6c8';g.lineWidth=5;g.beginPath();g.moveTo(bx-18,by);g.quadraticCurveTo(bx-20,by-42,bx,by-46);g.quadraticCurveTo(bx+20,by-42,bx+18,by);g.stroke();g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=1.2;g.stroke();g.strokeStyle='#d8d0b8';g.lineWidth=3;for(let i=-1;i<=1;i+=2){g.beginPath();g.moveTo(bx+i*12,by-6);g.quadraticCurveTo(bx+i*12,by-30,bx+i*3,by-40);g.stroke()}break}
    case 47:{g.fillStyle='#14101c';g.fillRect(bx-2,by-50,4,50);g.fillRect(bx-9,by-2,18,3);g.strokeStyle='#14101c';g.lineWidth=3;g.beginPath();g.moveTo(bx,by-48);g.quadraticCurveTo(bx+12,by-50,bx+13,by-42);g.stroke();g.strokeStyle='#4a4660';g.lineWidth=1;g.beginPath();g.moveTo(bx+13,by-42);g.lineTo(bx+13,by-38);g.stroke();
      g.fillStyle=grad(by-44,by-30,'#e8ffff','#3bb0ff');g.shadowColor='#4dc8ff';g.shadowBlur=14;g.beginPath();g.moveTo(bx+9,by-38);g.quadraticCurveTo(bx+8,by-46,bx+13,by-52);g.quadraticCurveTo(bx+18,by-46,bx+17,by-38);g.closePath();g.fill();g.shadowBlur=0;break}
    case 48:{[[-10,-24,6],[0,-38,7],[10,-28,6],[-4,-20,5]].forEach(([x,y,s])=>{g.fillStyle=grad(by+y,by,'#efe0ff','#7a3ad8');g.shadowColor='#b07aff';g.shadowBlur=12;g.beginPath();g.moveTo(bx+x-s,by);g.lineTo(bx+x-s*.4,by+y+4);g.lineTo(bx+x,by+y);g.lineTo(bx+x+s*.4,by+y+4);g.lineTo(bx+x+s,by);g.fill();g.shadowBlur=0;g.strokeStyle='rgba(30,10,60,.6)';g.lineWidth=1;g.stroke()});break}
    case 49:{[[-12,-22,8],[2,-28,9],[14,-18,7]].forEach(([x,y,s])=>{g.fillStyle=grad(by+y,by,'#8a86a0','#3a3750');g.beginPath();g.moveTo(bx+x-s,by);g.lineTo(bx+x-s,by+y+6);g.quadraticCurveTo(bx+x,by+y-6,bx+x+s,by+y+6);g.lineTo(bx+x+s,by);g.fill();g.strokeStyle='#000';g.lineWidth=1;g.stroke();g.strokeStyle='rgba(0,0,0,.45)';g.beginPath();g.moveTo(bx+x,by+y+2);g.lineTo(bx+x,by+y+12);g.stroke()});
      g.fillStyle='rgba(190,230,255,.6)';g.shadowColor='#8fd8ff';g.shadowBlur=10;g.beginPath();g.ellipse(bx+4,by-42+Math.sin(0)*2,3,5,0,0,7);g.fill();g.shadowBlur=0;break}
    default:g.fillStyle='#888';g.fillRect(bx-6,by-12,12,12)}
})}
const DECOR_GLOW={'1:1':1,'3:0':1,'3:2':1,'4:1':1,'4:2':1,'3:4':1,'3:5':1,'4:5':1,'0:7':1,'1:7':1,'3:7':1,'3:8':1,'4:7':1,'4:8':1,'4:9':1};
function blendEdges(i,x,y,b,px,py){
  const E=14,edge=(nb,x0,y0,x1,y1,ex,ey,ew,eh)=>{const gg=ctx.createLinearGradient(x0,y0,x1,y1),c=BIOMES[nb].col;gg.addColorStop(0,c+'00');gg.addColorStop(1,c);ctx.globalAlpha=.42;ctx.fillStyle=gg;ctx.fillRect(ex,ey,ew,eh);ctx.globalAlpha=1};
  if(x<N-1&&biomeMap[i+1]!==b)edge(biomeMap[i+1],px+TILE-E,0,px+TILE,0,px+TILE-E,py,E,TILE);
  if(x>0&&biomeMap[i-1]!==b)edge(biomeMap[i-1],px+E,0,px,0,px,py,E,TILE);
  if(y<N-1&&biomeMap[i+N]!==b)edge(biomeMap[i+N],0,py+TILE-E,0,py+TILE,px,py+TILE-E,TILE,E);
  if(y>0&&biomeMap[i-N]!==b)edge(biomeMap[i-N],0,py+E,0,py,px,py,TILE,E);
}
function drawWall(x,y,b,px,py){
  const c=BIOMES[b].rock;ctx.fillStyle=rgb(c,.3);ctx.fillRect(px,py-8,TILE+1,TILE+9);
  ctx.strokeStyle='rgba(0,0,0,.55)';ctx.lineWidth=1.5;
  for(let row=0;row<3;row++){const yy=py-8+row*17,off=((x+row)%2)*20;ctx.beginPath();ctx.moveTo(px,yy);ctx.lineTo(px+TILE,yy);ctx.moveTo(px+off+12,yy);ctx.lineTo(px+off+12,yy+17);ctx.stroke()}
  for(let k=0;k<10;k++){ctx.fillStyle=hash(x+k,y*3)<.5?'rgba(255,255,255,.07)':'rgba(0,0,0,.14)';ctx.fillRect(px+hash(x*3,y+k)*TILE,py-8+hash(x+k*5,y)*TILE,2+hash(k,x)*3,2)}
  const g=ctx.createLinearGradient(0,py-8,0,py+TILE);g.addColorStop(0,'rgba(255,255,255,.10)');g.addColorStop(1,'rgba(0,0,0,.5)');ctx.fillStyle=g;ctx.fillRect(px,py-8,TILE+1,TILE+9);
}

function makeRock(b,v,tier){
  const B=BIOMES[b],r=mulberry(b*131+v*17+tier*7+9),base=B.rock.map(c=>Math.min(255,c*1.15));
  return mk(TILE,TILE+12,(g,w,h)=>{
    const BY=h-9,S=[];
    switch(v){
      case 0:S.push({cx:22,rx:19,ry:16,jag:.14,n:12,dy:0});break;
      case 1:S.push({cx:22,rx:12,ry:24,jag:.15,n:13,taper:.6,dy:0});break;
      case 2:S.push({cx:22,rx:21,ry:11,jag:.12,n:12,dy:0});break;
      case 3:S.push({cx:31,rx:10,ry:9,jag:.18,n:9,dy:0},{cx:13,rx:9,ry:8,jag:.18,n:9,dy:0},{cx:21,rx:11,ry:12,jag:.18,n:10,dy:5});break;
      case 4:S.push({cx:22,rx:18,ry:20,jag:.34,n:16,dy:0});break;
      case 5:S.push({cx:31,rx:13,ry:15,jag:.14,n:11,dy:0},{cx:14,rx:12,ry:12,jag:.14,n:10,dy:0});break;
      case 6:S.push({cx:22,rx:15,ry:21,jag:.18,n:12,skew:.35,dy:0});break;
      default:S.push({cx:22,rx:19,ry:14,jag:.08,n:7,dy:0});
    }
    for(const s of S)s.cy=BY-s.ry*(1+s.jag*.4)-s.dy;
    const mrx=Math.max(...S.map(s=>s.rx));
    // grounding: soil patch + tight contact shadow
    g.fillStyle=rgb(B.floor,.62,.85);g.beginPath();g.ellipse(w/2,BY+1.5,mrx*1.08,5.5,0,0,7);g.fill();
    g.fillStyle='rgba(0,0,0,.5)';g.beginPath();g.ellipse(w/2,BY,mrx*.98,4,0,0,7);g.fill();
    S.sort((a,c)=>a.cy-c.cy);
    const lx=-.6,ly=-.8;
    for(const s of S){
      const pts=[];
      for(let i=0;i<s.n;i++){const a=i/s.n*6.283+(r()-.5)*.25,rr=1+(r()-.5)*2*s.jag,sn=Math.sin(a);let x=s.cx+Math.cos(a)*s.rx*rr*(s.taper&&sn<0?1+sn*s.taper:1),y=s.cy+sn*s.ry*rr;if(s.skew)x+=-sn*s.skew*s.ry*.5;
        pts.push([clamp(x,2,w-2),clamp(y,2,BY+1)])}
      const cx=s.cx+(s.skew?s.skew*s.ry*.15:0),cy=s.cy-s.ry*.12;
      for(let i=0;i<pts.length;i++){const p=pts[i],q=pts[(i+1)%pts.length],mx=(p[0]+q[0])/2-cx,my=(p[1]+q[1])/2-cy,ml=Math.hypot(mx,my)||1,dot=(mx/ml)*lx+(my/ml)*ly,k=.86+.42*dot+(r()-.5)*.16;
        g.fillStyle=rgb(base,clamp(k,.62,1.5));g.beginPath();g.moveTo(cx,cy);g.lineTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.closePath();g.fill();
        g.strokeStyle='rgba(0,0,0,.14)';g.lineWidth=.8;g.stroke()}
      g.save();g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)g.lineTo(pts[i][0],pts[i][1]);g.closePath();g.clip();
      for(let i=0;i<7;i++){const x=s.cx+(r()-.5)*s.rx*1.6,y=s.cy+(r()-.5)*s.ry*1.5,sz=3+r()*6,dk=r()<.5;g.fillStyle=dk?'rgba(0,0,0,.10)':'rgba(255,255,255,.14)';g.beginPath();g.moveTo(x,y-sz);g.lineTo(x+sz,y+sz*.7);g.lineTo(x-sz*.8,y+sz*.6);g.closePath();g.fill()}
      for(let i=0;i<22;i++){g.fillStyle=r()<.5?'rgba(255,255,255,.16)':'rgba(0,0,0,.14)';g.fillRect(s.cx+(r()-.5)*s.rx*1.8,s.cy+(r()-.5)*s.ry*1.8,1+r()*1.6,1+r()*1.6)}
      g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=1.1;for(let i=0;i<2;i++){let x=s.cx+(r()-.5)*s.rx,y=s.cy-s.ry*.5+r()*4;g.beginPath();g.moveTo(x,y);for(let k=0;k<3;k++){x+=(r()-.5)*7;y+=4+r()*5;g.lineTo(x,y)}g.stroke()}
      const ao=g.createLinearGradient(0,s.cy,0,s.cy+s.ry);ao.addColorStop(0,'rgba(0,0,0,0)');ao.addColorStop(1,'rgba(0,0,0,.4)');g.fillStyle=ao;g.fillRect(0,s.cy,w,s.ry+6);
      g.strokeStyle='rgba(0,0,0,.13)';g.lineWidth=1;for(let q=-2;q<=2;q++){const yy=s.cy+q*s.ry*.3+(r()-.5)*2;g.beginPath();g.moveTo(s.cx-s.rx,yy);g.quadraticCurveTo(s.cx,yy+(r()-.5)*5,s.cx+s.rx,yy+(r()-.5)*3);g.stroke()}
      for(let q=0;q<5;q++){const x=s.cx+(r()-.5)*s.rx*1.5,y=s.cy+(r()-.5)*s.ry*1.4;g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.moveTo(x,y);g.lineTo(x+3+r()*3,y+1);g.lineTo(x+1,y+3+r()*2);g.closePath();g.fill();g.fillStyle='rgba(255,255,255,.2)';g.fillRect(x-1,y-1,3,1)}
      if(tier>=1){ // hardened: iron bands + rivets
        for(const off of(tier===1?[-.15]:[-.35,.2])){const by=s.cy+s.ry*off;g.fillStyle='rgba(88,94,112,.92)';g.fillRect(s.cx-s.rx*1.2,by,s.rx*2.4,4.4);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(s.cx-s.rx*1.2,by,s.rx*2.4,1);g.fillStyle='rgba(0,0,0,.4)';g.fillRect(s.cx-s.rx*1.2,by+4.4,s.rx*2.4,1);
          g.fillStyle='#d0d4de';for(let q2=-1;q2<=1;q2+=2){g.beginPath();g.arc(s.cx+q2*s.rx*.5,by+2.2,1,0,7);g.fill()}}}
      if(tier>=2){g.strokeStyle=B.glow;g.shadowColor=B.glow;g.shadowBlur=7;g.lineWidth=1.6;g.beginPath();const rx0=s.cx-s.rx*.3,ry0=s.cy-s.ry*.55;g.moveTo(rx0,ry0);g.lineTo(rx0+5,ry0+4);g.lineTo(rx0+1,ry0+8);g.lineTo(rx0+7,ry0+12);g.moveTo(rx0+11,ry0);g.lineTo(rx0+11,ry0+13);g.stroke();g.shadowBlur=0}
      if(b===0){g.fillStyle='rgba(88,148,62,.85)';for(let i=0;i<3;i++){g.beginPath();g.ellipse(s.cx-s.rx*.35+r()*s.rx*.5,s.cy-s.ry*.62+r()*3,3+r()*4,2+r()*2,0,0,7);g.fill()}}
      else if(b===1){g.fillStyle='rgba(255,255,255,.95)';g.beginPath();g.ellipse(s.cx,s.cy-s.ry*.62,s.rx*.62,s.ry*.24,0,0,7);g.fill();g.fillStyle='rgba(200,230,250,.7)';g.beginPath();g.ellipse(s.cx+3,s.cy-s.ry*.5,s.rx*.4,s.ry*.12,0,0,7);g.fill()}
      else if(b===2){g.fillStyle='rgba(240,214,160,.5)';g.beginPath();g.ellipse(s.cx,s.cy+s.ry*.75,s.rx*.9,s.ry*.35,0,0,7);g.fill()}
      else if(b===3&&tier<2){g.strokeStyle='#ff7a2a';g.shadowColor='#ff5a10';g.shadowBlur=6;g.lineWidth=1.8;g.beginPath();let x=s.cx-s.rx*.4,y=s.cy-s.ry*.2;g.moveTo(x,y);for(let k=0;k<4;k++){x+=4+r()*4;y+=(r()-.3)*8;g.lineTo(x,y)}g.stroke();g.shadowBlur=0}
      else if(b===4&&tier<2){g.strokeStyle='#c49bff';g.shadowColor='#9a6bff';g.shadowBlur=6;g.lineWidth=1.6;g.beginPath();let x=s.cx-s.rx*.3,y=s.cy-s.ry*.45;g.moveTo(x,y);for(let k=0;k<3;k++){x+=3+r()*4;y+=4+r()*5;g.lineTo(x,y)}g.stroke();g.shadowBlur=0}
      g.restore();
      g.strokeStyle='rgba(12,9,20,.78)';g.lineWidth=1.5;g.lineJoin='round';g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)g.lineTo(pts[i][0],pts[i][1]);g.closePath();g.stroke();
      g.strokeStyle='rgba(255,255,255,.34)';g.lineWidth=1.2;g.beginPath();let first=true;for(let i=0;i<pts.length;i++){const p=pts[i];if(p[1]<s.cy-s.ry*.25&&p[0]<s.cx+s.rx*.4){if(first){g.moveTo(p[0],p[1]);first=false}else g.lineTo(p[0],p[1])}}g.stroke();
      if(tier>=2){const gc=hex2rgb(B.glow);for(let i=0;i<2+(v%2);i++){const gx=s.cx+(r()-.5)*s.rx*1.2,gy=s.cy-s.ry*.78+r()*4,sz=3.6+r()*2.6;g.save();g.translate(gx,gy);g.rotate((r()-.5)*.5);g.shadowColor=B.glow;g.shadowBlur=10;const gg=g.createLinearGradient(-sz,-sz,sz,sz);gg.addColorStop(0,rgb(gc,1.5));gg.addColorStop(1,rgb(gc,.7));g.fillStyle=gg;g.beginPath();g.moveTo(0,-sz*1.5);g.lineTo(sz*.8,-sz*.2);g.lineTo(sz*.5,sz);g.lineTo(-sz*.5,sz);g.lineTo(-sz*.8,-sz*.2);g.closePath();g.fill();g.shadowBlur=0;g.strokeStyle='rgba(0,0,0,.5)';g.lineWidth=.9;g.stroke();g.fillStyle='rgba(255,255,255,.65)';g.beginPath();g.moveTo(0,-sz*1.5);g.lineTo(sz*.8,-sz*.2);g.lineTo(0,-sz*.1);g.closePath();g.fill();g.restore()}}
    }
    // grass / snow / sand / ash skirt hides the hard bottom edge so the rock sits IN the ground
    const sk=['#5f9a46','#eaf4ff','#dcbc7c','#463430','#4a3a6a'][b];
    for(let i=0;i<9;i++){const x=w/2+(i-4)*mrx*.46+(r()-.5)*4,y=BY+1.5+r()*2;g.fillStyle=sk;g.globalAlpha=.95;g.beginPath();g.ellipse(x,y,3+r()*3.5,2+r()*1.6,0,0,7);g.fill()}
    g.globalAlpha=1;
    for(let i=0;i<(v%2?3:2);i++){const x=6+r()*(w-12),y=BY+2+r()*3,rr=1.6+r()*2.2;g.fillStyle=rgb(base,.9+r()*.3);g.strokeStyle='rgba(0,0,0,.55)';g.lineWidth=1;g.beginPath();g.ellipse(x,y,rr*1.3,rr,0,0,7);g.fill();g.stroke()}
  })}

function makeClutter(b,v){return mk(22,22,(g)=>{const r=mulberry(b*50+v*9+2),cx=11;
  g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.ellipse(cx,18,7,2.6,0,0,7);g.fill();
  const peb=(c,n)=>{for(let i=0;i<n;i++){const x=6+r()*10,y=15+r()*3,s=1.8+r()*2;g.fillStyle=c;g.beginPath();g.ellipse(x,y,s*1.3,s,0,0,7);g.fill();g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=.8;g.stroke();g.fillStyle='rgba(255,255,255,.25)';g.fillRect(x-s*.6,y-s*.6,s*.8,1)}};
  if(b===0){if(v===0){g.lineCap='round';for(let i=0;i<6;i++){g.strokeStyle=rgb([50+r()*30,140+r()*60,60],1);g.lineWidth=1.6;const x=cx-6+i*2.4;g.beginPath();g.moveTo(x,18);g.quadraticCurveTo(x+(r()-.5)*5,12,x+(r()-.5)*8,6+r()*4);g.stroke()}}
    else if(v===1){g.lineCap='round';for(let i=0;i<3;i++){const x=cx-6+i*6,y=8+r()*4;g.strokeStyle='#3f8a3a';g.lineWidth=1.3;g.beginPath();g.moveTo(x,18);g.lineTo(x,y);g.stroke();g.fillStyle=['#ffe27a','#ffffff','#ff9ab0'][i%3];g.beginPath();g.arc(x,y,2.4,0,7);g.fill();g.fillStyle='#d4742a';g.beginPath();g.arc(x,y,.9,0,7);g.fill()}}
    else if(v===2)peb('#8a8a90',4);
    else{g.fillStyle='#e8dcc0';g.fillRect(cx-1.5,12,3,6);g.fillStyle='#c8362e';g.beginPath();g.ellipse(cx,12,6,4.2,0,Math.PI,0);g.fill();g.fillStyle='#fff';g.fillRect(cx-3,9.6,1.8,1.8);g.fillRect(cx+1.5,10.2,1.6,1.6)}}
  else if(b===1){if(v===0){g.fillStyle='#fff';g.beginPath();g.ellipse(cx,16,8,4.5,0,Math.PI,0);g.fill();g.fillStyle='rgba(160,200,230,.6)';g.fillRect(cx-6,16,12,2)}
    else if(v===1){[[-3,9],[2,6],[6,10]].forEach(([x,hh])=>{g.fillStyle='#bfeaff';g.beginPath();g.moveTo(cx+x-2.2,18);g.lineTo(cx+x,18-hh-4);g.lineTo(cx+x+2.2,18);g.fill();g.strokeStyle='rgba(60,120,170,.6)';g.lineWidth=.8;g.stroke()})}
    else if(v===2){peb('#7f8fa4',3);g.fillStyle='rgba(255,255,255,.9)';g.fillRect(6,13.5,10,2)}
    else{g.strokeStyle='#5a4632';g.lineWidth=1.6;g.lineCap='round';g.beginPath();g.moveTo(4,17);g.lineTo(11,12);g.lineTo(18,15);g.moveTo(11,12);g.lineTo(10,6);g.stroke();g.fillStyle='#fff';g.fillRect(8,10.5,5,1.6)}}
  else if(b===2){if(v===0){g.strokeStyle='#8a6a3a';g.lineWidth=1.3;g.lineCap='round';for(let i=0;i<8;i++){g.beginPath();g.moveTo(cx,18);g.lineTo(cx+(r()-.5)*16,18-5-r()*8);g.stroke()}}
    else if(v===1)peb('#b09468',4);
    else if(v===2){g.strokeStyle='#efe6c8';g.lineWidth=2.6;g.lineCap='round';g.beginPath();g.moveTo(5,17);g.lineTo(13,14);g.moveTo(8,13);g.lineTo(17,16);g.stroke();g.fillStyle='#efe6c8';g.beginPath();g.arc(5,17,1.9,0,7);g.arc(17,16,1.9,0,7);g.fill()}
    else{g.fillStyle='#5f8a3a';g.beginPath();g.roundRect(cx-2.2,7,4.4,11,2);g.fill();g.beginPath();g.roundRect(cx-6,10,3,2.4,1);g.roundRect(cx-6,8,2.4,5,1);g.roundRect(cx+3,11,3,2.4,1);g.roundRect(cx+3.4,9,2.4,5,1);g.fill()}}
  else if(b===3){if(v===0){g.fillStyle='#2a2424';g.beginPath();g.ellipse(cx,16,8,3.6,0,0,7);g.fill();g.fillStyle='#ff8a2a';g.shadowColor='#ff6a10';g.shadowBlur=5;for(let i=0;i<4;i++){g.fillRect(6+r()*10,13+r()*4,1.5,1.5)}g.shadowBlur=0}
    else if(v===1){g.strokeStyle='#cfc6a8';g.lineWidth=2.2;g.lineCap='round';g.beginPath();g.moveTo(5,17);g.lineTo(12,14);g.lineTo(17,17);g.stroke()}
    else if(v===2){g.fillStyle='#3a2c2c';g.beginPath();g.ellipse(cx,15,6,5,0,0,7);g.fill();g.strokeStyle='#ff7a1a';g.shadowColor='#ff5a10';g.shadowBlur=5;g.lineWidth=1.4;g.beginPath();g.moveTo(7,14);g.lineTo(11,16);g.lineTo(15,13);g.stroke();g.shadowBlur=0}
    else{g.strokeStyle='#241818';g.lineWidth=2;g.lineCap='round';g.beginPath();g.moveTo(8,18);g.lineTo(9,9);g.moveTo(14,18);g.lineTo(13,7);g.moveTo(9,12);g.lineTo(5,8);g.stroke()}}
  else{if(v===0){g.fillStyle='#efe6d4';g.beginPath();g.ellipse(cx,12,5.4,5,0,0,7);g.fill();g.fillRect(cx-3,15,6,3);g.fillStyle='#1a1018';g.fillRect(cx-3.6,10.4,2.6,2.8);g.fillRect(cx+1,10.4,2.6,2.8)}
    else if(v===1){g.strokeStyle='#3a2a5a';g.lineWidth=1.3;g.beginPath();g.moveTo(cx,18);g.lineTo(cx,10);g.stroke();g.fillStyle='#c7a0ff';g.shadowColor='#9a6bff';g.shadowBlur=8;g.beginPath();g.arc(cx,9,3.2,0,7);g.fill();g.shadowBlur=0}
    else if(v===2){peb('#5a4f82',3);g.strokeStyle='#b57bff';g.shadowColor='#9a6bff';g.shadowBlur=4;g.lineWidth=1;g.beginPath();g.moveTo(8,15);g.lineTo(11,13);g.lineTo(14,16);g.stroke();g.shadowBlur=0}
    else{g.strokeStyle='#d8d0b8';g.lineWidth=2.4;g.lineCap='round';g.beginPath();g.moveTo(5,16);g.lineTo(14,13);g.moveTo(7,12);g.lineTo(17,16);g.moveTo(10,17);g.lineTo(16,11);g.stroke()}}
})}
function makeDecor2(b,v){return mk(TILE,TILE*1.9,(g,w,h)=>{const bx=w/2,by=h-6;
  g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(bx,by+2,14,5,0,0,7);g.fill();
  const grad=(y0,y1,c0,c1)=>{const q=g.createLinearGradient(0,y0,0,y1);q.addColorStop(0,c0);q.addColorStop(1,c1);return q};
  const bush=[['#79a95a','#355f36'],['#b4e0d8','#5a8a88'],['#b09256','#6a5230'],['#5a3430','#241210'],['#9a68e0','#3a2268']][b];
  if(v===3){[[-8,-6,10],[9,-5,9],[0,-12,11]].forEach(([x,y,rr])=>{g.fillStyle=grad(by+y-rr,by+y+rr,bush[0],bush[1]);g.beginPath();g.arc(bx+x,by+y,rr,0,7);g.fill();g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=1;g.stroke()});
    if(b===0){g.fillStyle='#d8342a';[[-8,-8],[6,-4],[0,-15],[10,-9]].forEach(([x,y])=>{g.beginPath();g.arc(bx+x,by+y,1.8,0,7);g.fill()})}
    else if(b===1){g.fillStyle='rgba(255,255,255,.9)';[[-8,-14,7],[8,-12,6],[0,-21,8]].forEach(([x,y,rr])=>{g.beginPath();g.ellipse(bx+x,by+y,rr,rr*.45,0,0,7);g.fill()})}
    else if(b===3){g.fillStyle='#ff8a2a';g.shadowColor='#ff6a10';g.shadowBlur=6;[[-8,-8],[6,-4],[0,-15],[10,-9]].forEach(([x,y])=>{g.beginPath();g.arc(bx+x,by+y,1.5,0,7);g.fill()});g.shadowBlur=0}
    else if(b===4){g.fillStyle='#e0c8ff';g.shadowColor='#9a6bff';g.shadowBlur=8;[[-8,-8],[6,-4],[0,-15],[10,-9]].forEach(([x,y])=>{g.beginPath();g.arc(bx+x,by+y,1.8,0,7);g.fill()});g.shadowBlur=0}}
  else if(v===4){[[-9,-4,8,6],[7,-3,9,7],[-1,-11,9,8],[12,-2,5,4]].forEach(([x,y,rx,ry],i)=>{g.fillStyle=grad(by+y-ry,by+y+ry,i%2?'#a2a2ac':'#8a8a96','#4a4a54');g.beginPath();g.ellipse(bx+x,by+y,rx,ry,0,0,7);g.fill();g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=1.2;g.stroke();g.fillStyle='rgba(255,255,255,.2)';g.fillRect(bx+x-rx*.5,by+y-ry*.7,rx*.8,1.6)});
    if(b===1){g.fillStyle='rgba(255,255,255,.9)';[[-9,-9],[-1,-17],[7,-8]].forEach(([x,y])=>{g.beginPath();g.ellipse(bx+x,by+y,6,2.4,0,0,7);g.fill()})}
    if(b===3){g.strokeStyle='#ff6a1a';g.shadowColor='#ff5a10';g.shadowBlur=7;g.lineWidth=1.8;g.beginPath();g.moveTo(bx-8,by-8);g.lineTo(bx-2,by-12);g.lineTo(bx+4,by-8);g.stroke();g.shadowBlur=0}}
  else{
    if(b===0){g.fillStyle=grad(by-14,by,'#7a5230','#3a2412');g.beginPath();g.roundRect(bx-18,by-13,36,13,6);g.fill();g.strokeStyle='#000';g.lineWidth=1.2;g.stroke();g.fillStyle='#c8a070';g.beginPath();g.ellipse(bx+18,by-6.5,3.2,6.4,0,0,7);g.fill();g.stroke();g.strokeStyle='rgba(0,0,0,.35)';g.beginPath();g.arc(bx+18,by-6.5,2,0,7);g.stroke();g.fillStyle='rgba(80,140,60,.8)';g.beginPath();g.ellipse(bx-6,by-13,8,2.6,0,0,7);g.fill()}
    else if(b===1){g.fillStyle=grad(by-14,by,'#6a7a8a','#2e3a48');g.beginPath();g.roundRect(bx-18,by-13,36,13,6);g.fill();g.strokeStyle='#000';g.lineWidth=1.2;g.stroke();g.fillStyle='#fff';g.beginPath();g.ellipse(bx,by-13,16,4,0,0,7);g.fill()}
    else if(b===2){g.strokeStyle='#efe6c8';g.lineCap='round';g.lineWidth=3.4;g.beginPath();g.moveTo(bx-16,by-2);g.lineTo(bx+16,by-2);g.stroke();for(let i=-3;i<=3;i++){g.lineWidth=3;g.beginPath();g.moveTo(bx+i*4.5,by-3);g.quadraticCurveTo(bx+i*6.5,by-20,bx+i*3,by-28+Math.abs(i)*2);g.stroke()}g.strokeStyle='rgba(0,0,0,.3)';g.lineWidth=1;g.beginPath();g.moveTo(bx-16,by);g.lineTo(bx+16,by);g.stroke()}
    else if(b===3){g.fillStyle=grad(by-26,by,'#3a2828','#140c0c');g.beginPath();g.moveTo(bx-10,by);g.lineTo(bx-8,by-22);g.lineTo(bx-3,by-26);g.lineTo(bx+3,by-21);g.lineTo(bx+8,by-25);g.lineTo(bx+10,by);g.closePath();g.fill();g.strokeStyle='#000';g.lineWidth=1.2;g.stroke();g.strokeStyle='#ff6a1a';g.shadowColor='#ff5a10';g.shadowBlur=8;g.lineWidth=1.6;g.beginPath();g.moveTo(bx-3,by-22);g.lineTo(bx,by-12);g.lineTo(bx-2,by-3);g.stroke();g.shadowBlur=0}
    else{g.strokeStyle='#2e2244';g.lineCap='round';g.lineWidth=6;g.beginPath();g.moveTo(bx,by);g.quadraticCurveTo(bx+8,by-22,bx-4,by-40);g.stroke();g.lineWidth=3;[[-2,-30,-16,-44],[2,-24,16,-38],[-3,-38,-6,-52]].forEach(([x,y,ex,ey])=>{g.beginPath();g.moveTo(bx+x,by+y);g.quadraticCurveTo(bx+ex*.5,by+y-8,bx+ex,by+ey);g.stroke()});
      g.fillStyle='#c7a0ff';g.shadowColor='#9a6bff';g.shadowBlur=10;[[-16,-44],[16,-38],[-6,-52]].forEach(([x,y])=>{g.beginPath();g.arc(bx+x,by+y,2.6,0,7);g.fill()});g.shadowBlur=0}}
})}

function makeDecor(b,v){if(v>=6)return makeDecor3(b,v);if(v>=3)return makeDecor2(b,v);
  return mk(TILE,TILE*1.9,(g,w,h)=>{const bx=w/2,by=h-6;g.save();
    g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(bx,by+2,13,5,0,0,7);g.fill();
    const grad=(y0,y1,c0,c1)=>{const q=g.createLinearGradient(0,y0,0,y1);q.addColorStop(0,c0);q.addColorStop(1,c1);return q};
    if(b===0){
      if(v===0){g.strokeStyle='#3a2a1c';g.lineCap='round';g.lineWidth=7;g.beginPath();g.moveTo(bx,by);g.quadraticCurveTo(bx-6,by-20,bx+2,by-36);g.stroke();g.lineWidth=3.5;
        [[2,-30,-14,-48],[1,-26,16,-44],[0,-36,-4,-56]].forEach(([x,y,ex,ey])=>{g.beginPath();g.moveTo(bx+x,by+y);g.quadraticCurveTo(bx+ex*.4,by+y-8,bx+ex,by+ey);g.stroke()});
        g.strokeStyle='#4a6a34';g.lineWidth=2;[[-14,-48],[16,-44],[-4,-56]].forEach(([x,y])=>{g.beginPath();g.moveTo(bx+x,by+y);g.lineTo(bx+x+4,by+y-5);g.moveTo(bx+x,by+y);g.lineTo(bx+x-5,by+y-3);g.stroke()})}
      else if(v===1){g.fillStyle=grad(by-50,by,'#6b4a2a','#2f1f12');g.fillRect(bx-3,by-48,6,48);for(let i=0;i<3;i++){g.fillStyle=i%2?'#d8d0b8':'#c8c0a4';g.beginPath();g.arc(bx,by-42+i*0,0,0,7);g.fill()}
        g.fillStyle='#e6e0cc';g.beginPath();g.ellipse(bx,by-50,8,7,0,0,7);g.fill();g.fillStyle='#1a1008';g.fillRect(bx-5,by-52,3.5,4);g.fillRect(bx+1.5,by-52,3.5,4);g.fillRect(bx-1,by-47,2,3);
        g.fillStyle='#b4281e';g.beginPath();g.moveTo(bx+3,by-38);g.lineTo(bx+20,by-34);g.lineTo(bx+16,by-26);g.lineTo(bx+20,by-18);g.lineTo(bx+3,by-22);g.closePath();g.fill();g.strokeStyle='#000';g.lineWidth=1;g.stroke();
        g.fillStyle='#e0d8b8';g.fillRect(bx+8,by-30,5,2)}
      else{g.fillStyle='#4a4038';[[-9,-4],[8,-5],[0,-9]].forEach(([x,y])=>{g.beginPath();g.ellipse(bx+x,by+y+3,7,4,0,0,7);g.fill()});g.strokeStyle='#5a3a1c';g.lineWidth=3;[[-8,-1],[8,-1],[0,-7]].forEach(([x,y])=>{g.beginPath();g.moveTo(bx+x-7,by+y-2);g.lineTo(bx+x+7,by+y-14);g.stroke()});
        g.fillStyle=grad(by-34,by-8,'#fff2a0','#ff5a10');g.shadowColor='#ff7a1a';g.shadowBlur=14;g.beginPath();g.moveTo(bx-9,by-6);g.quadraticCurveTo(bx-11,by-22,bx,by-34);g.quadraticCurveTo(bx+11,by-20,bx+9,by-6);g.fill();g.shadowBlur=0}}
    else if(b===1){
      if(v===0){[[-8,-26,6],[0,-38,7],[9,-22,5]].forEach(([x,y,s])=>{g.fillStyle=grad(by+y,by,'#e8fbff','#68a8d0');g.beginPath();g.moveTo(bx+x-s,by);g.lineTo(bx+x,by+y);g.lineTo(bx+x+s,by);g.fill();g.strokeStyle='rgba(40,90,130,.5)';g.stroke()})}
      else if(v===1){g.strokeStyle='#efe9d6';g.lineCap='round';g.lineWidth=4;for(let i=-2;i<=2;i++){g.beginPath();g.moveTo(bx+i*3.5,by-2);g.quadraticCurveTo(bx+i*10+(i>0?4:-4),by-20,bx+i*5,by-34+Math.abs(i)*5);g.stroke()}
        g.lineWidth=5;g.beginPath();g.moveTo(bx-14,by-2);g.lineTo(bx+14,by-2);g.stroke();g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=1.2;g.beginPath();g.moveTo(bx-14,by);g.lineTo(bx+14,by);g.stroke()}
      else{g.fillStyle='#4a3a2c';g.fillRect(bx-2,by-30,4,30);[[0,-46,16],[0,-34,19],[0,-22,22]].forEach(([x,y,s],i)=>{g.fillStyle=grad(by+y-14,by+y+6,'#f4fbff',i?'#6f9a8a':'#8fb8b0');g.beginPath();g.moveTo(bx-s/1.6,by+y+6);g.lineTo(bx,by+y-16);g.lineTo(bx+s/1.6,by+y+6);g.fill()})}}
    else if(b===2){
      if(v===0){g.fillStyle=grad(by-24,by,'#efe6c8','#a89a74');g.beginPath();g.ellipse(bx-2,by-10,15,10,0,0,7);g.fill();PL(g,[bx+8,by-14,bx+24,by-8,bx+24,by-2,bx+6,by-4],grad(by-14,by,'#e6dcba','#a89a74'));g.strokeStyle='#000';g.lineWidth=1;g.stroke();
        g.fillStyle='#2a1c10';g.beginPath();g.ellipse(bx-6,by-12,4,5,0,0,7);g.fill();for(let i=0;i<5;i++){g.fillRect(bx+10+i*3,by-6,2,4)}PL(g,[bx-12,by-18,bx-16,by-32,bx-8,by-20],'#efe6c8');PL(g,[bx+2,by-19,bx+4,by-34,bx+8,by-18],'#efe6c8')}
      else if(v===1){g.fillStyle=grad(by-40,by,'#6a8a3a','#2f4a1e');g.beginPath();g.roundRect(bx-5,by-40,10,40,5);g.fill();g.beginPath();g.roundRect(bx-16,by-26,7,4,2);g.roundRect(bx-16,by-34,5,12,3);g.roundRect(bx+9,by-22,7,4,2);g.roundRect(bx+11,by-32,5,14,3);g.fill();g.strokeStyle='rgba(0,0,0,.3)';g.stroke()}
      else{g.fillStyle='#efe6c8';[[-12,-4,0.3],[0,-3,-.2],[10,-5,.5],[-5,-9,-.6],[6,-10,.1]].forEach(([x,y,r])=>{g.save();g.translate(bx+x,by+y);g.rotate(r);g.fillRect(-9,-2,18,4);g.beginPath();g.arc(-9,0,3,0,7);g.arc(9,0,3,0,7);g.fill();g.restore()});g.fillStyle='#efe6c8';g.beginPath();g.ellipse(bx+2,by-12,7,6,0,0,7);g.fill();g.fillStyle='#1a1008';g.fillRect(bx-1,by-14,2.5,3);g.fillRect(bx+4,by-14,2.5,3)}}
    else if(b===3){
      if(v===0){g.fillStyle=grad(by-20,by,'#6b6370','#2b2630');g.beginPath();g.moveTo(bx-4,by);g.lineTo(bx-3,by-20);g.lineTo(bx+3,by-20);g.lineTo(bx+4,by);g.fill();g.fillStyle='#3a323e';g.beginPath();g.moveTo(bx-13,by-22);g.lineTo(bx+13,by-22);g.lineTo(bx+8,by-14);g.lineTo(bx-8,by-14);g.fill();
        g.fillStyle=grad(by-44,by-20,'#fff3a0','#ff5a10');g.shadowColor='#ff7a1a';g.shadowBlur=12;g.beginPath();g.moveTo(bx-8,by-22);g.quadraticCurveTo(bx-10,by-36,bx,by-46);g.quadraticCurveTo(bx+10,by-34,bx+8,by-22);g.fill();g.shadowBlur=0}
      else if(v===1){g.fillStyle=grad(by-40,by,'#d8d0b8','#7a7258');g.beginPath();g.moveTo(bx-8,by);g.quadraticCurveTo(bx-14,by-22,bx-4,by-42);g.quadraticCurveTo(bx-2,by-24,bx+2,by-20);g.quadraticCurveTo(bx+10,by-26,bx+8,by-4);g.closePath();g.fill();g.strokeStyle='#000';g.lineWidth=1.2;g.stroke();g.strokeStyle='rgba(0,0,0,.25)';g.beginPath();g.moveTo(bx-6,by-22);g.lineTo(bx+3,by-26);g.stroke()}
      else{g.fillStyle=grad(by-30,by,'#4a3030','#1c1212');g.beginPath();g.moveTo(bx-14,by);g.lineTo(bx-9,by-22);g.lineTo(bx-3,by-30);g.lineTo(bx+4,by-24);g.lineTo(bx+12,by-26);g.lineTo(bx+15,by);g.fill();g.strokeStyle='#000';g.stroke();
        g.fillStyle='#ff6a1a';g.shadowColor='#ff5a10';g.shadowBlur=10;g.beginPath();g.ellipse(bx,by-30,6,3,0,0,7);g.fill();g.shadowBlur=0}}
    else{
      if(v===0){g.fillStyle=grad(by-34,by,'#8a86a0','#3a3750');g.beginPath();g.moveTo(bx-10,by);g.lineTo(bx-10,by-26);g.quadraticCurveTo(bx,by-38,bx+10,by-26);g.lineTo(bx+10,by);g.fill();g.strokeStyle='#000';g.lineWidth=1;g.stroke();g.strokeStyle='rgba(154,107,255,.9)';g.shadowColor='#9a6bff';g.shadowBlur=6;g.lineWidth=2;g.beginPath();g.moveTo(bx,by-26);g.lineTo(bx,by-10);g.moveTo(bx-5,by-20);g.lineTo(bx+5,by-14);g.stroke();g.shadowBlur=0}
      else if(v===1){[[0,-38,5],[-9,-26,4],[9,-24,4]].forEach(([x,y,s])=>{g.fillStyle=grad(by+y,by,'#efe6c8','#8a8068');g.beginPath();g.moveTo(bx+x-s,by);g.lineTo(bx+x-1,by+y);g.lineTo(bx+x+1,by+y+2);g.lineTo(bx+x+s,by);g.fill();g.strokeStyle='#000';g.lineWidth=1;g.stroke()})}
      else{g.fillStyle=grad(by-30,by,'#4a4660','#1c1a2a');g.fillRect(bx-2,by-30,4,30);g.fillRect(bx-9,by-3,18,3);g.fillStyle=grad(by-46,by-28,'#e8ffff','#a05aff');g.shadowColor='#9a6bff';g.shadowBlur=14;g.beginPath();g.moveTo(bx-6,by-30);g.quadraticCurveTo(bx-8,by-40,bx,by-50);g.quadraticCurveTo(bx+8,by-40,bx+6,by-30);g.fill();g.shadowBlur=0}}
    g.restore()})}

function glowSpr(color){if(glowCache[color])return glowCache[color];const s=64,c=document.createElement('canvas');c.width=c.height=s;const g=c.getContext('2d'),q=g.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);
  q.addColorStop(0,color);q.addColorStop(.35,color.length===7?color+'88':color);q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,s,s);return glowCache[color]=c}

// ---------------------------------------------------------------- MINIMAP
let vis=new Float32Array(N*N),lastRev=-1;const miniSeen=document.createElement('canvas');miniSeen.width=miniSeen.height=N;
const seenAt=(x,y)=>{const tx=Math.floor(x),ty=Math.floor(y);return tx>=0&&ty>=0&&tx<N&&ty<N&&vis[ty*N+tx]>.3&&BIOMES[biomeMap[ty*N+tx]].lvl<=P.lvl};
function initFog(){const g=miniSeen.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,N,N);vis.fill(0);
  if(save.ex&&save.ex.length===N*N){for(let i=0;i<N*N;i++)if(save.ex[i]==='1'){vis[i]=1;g.fillStyle=BIOMES[biomeMap[i]].col;g.fillRect(i%N,(i/N)|0,1,1)}}
  lastRev=-1;reveal(true)}
function reveal(force){const px=Math.floor(P.x),py=Math.floor(P.y),key=py*N+px;if(!force&&key===lastRev)return;lastRev=key;const R=10,g=miniSeen.getContext('2d');
  for(let y=Math.max(0,py-R-1);y<=Math.min(N-1,py+R+1);y++)for(let x=Math.max(0,px-R-1);x<=Math.min(N-1,px+R+1);x++){const d=Math.hypot(x+.5-P.x,y+.5-P.y),v=clamp((R-d)/3,0,1),i=y*N+x;
    if(v>vis[i]&&BIOMES[biomeMap[i]].lvl<=P.lvl){const was=vis[i];vis[i]=v;if(was<.5&&v>=.5){g.fillStyle=BIOMES[biomeMap[i]].col;g.fillRect(x,y,1,1)}}}}
const mini=document.createElement('canvas');mini.width=mini.height=N;let miniLock=[];
function buildMini(){const g=mini.getContext('2d');for(let y=0;y<N;y++)for(let x=0;x<N;x++){g.fillStyle=BIOMES[biomeMap[y*N+x]].col;g.fillRect(x,y,1,1)}
  miniLock=BIOMES.map((B,b)=>{const c=document.createElement('canvas');c.width=c.height=N;const q=c.getContext('2d');q.fillStyle='rgba(20,0,10,.62)';for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(biomeMap[y*N+x]===b)q.fillRect(x,y,1,1);return c})}

// ---------------------------------------------------------------- MONSTERS
function spawnAll(initial){if(TESTW)return;
  for(const c of camps){
    if(!initial&&BIOMES[c.b].lvl>P.lvl+6)continue;
    if(c.lair){if(!monsters.some(m=>m.zone===c)&&bossTimer[c.b]<=0&&(initial||Math.hypot(P.x-c.x,P.y-c.y)>c.r+16))spawnMon(c.b,c.x,c.y,true,c);continue}
    let have=monsters.filter(m=>m.zone===c).length,n=0;
    while(have<c.n&&n<(initial?c.n:1)){if(!initial&&Math.hypot(P.x-c.x,P.y-c.y)<c.r+11)break;const p=campPoint(c);if(!p)break;spawnMon(c.b,p[0],p[1],false,c,Math.random()<.1);have++;n++}
  }
}
function campPoint(c){for(let t=0;t<30;t++){const a=Math.random()*6.283,d=Math.sqrt(Math.random())*(c.r-1.5),x=c.x+Math.cos(a)*d,y=c.y+Math.sin(a)*d,tx=Math.floor(x),ty=Math.floor(y);
  if(tileSolid(tx,ty)||biomeMap[ty*N+tx]!==c.b||Math.hypot(x-SP,y-SP)<SAFE)continue;return[x,y]}return null}
function spawnMon(b,x,y,boss,zone,elite){
  const def=boss?BOSS[b]:MON[b][DBGS.defIdx!==undefined?DBGS.defIdx:(Math.random()<.55?0:1)],AF=elite?(DBGS.af||['Swift','Brutal','Armored'][Math.floor(Math.random()*3)]):'',hp=Math.floor(MON_HP[b]*def.hp*(elite?(AF==='Armored'?4:3):1));
  monsters.push({b,zone,def,id:def.id,name:elite?({Swift:'Fleetfang',Brutal:'Skullcrusher',Armored:'Ironhide'}[AF])+' '+def.name:def.name,elite:!!elite,af:AF,stun:0,kind:boss?'boss':def.kind,boss,x,y,kx:0,ky:0,hp,max:hp,dmg:Math.round(MON_DMG[b]*def.dmg*(elite?(AF==='Brutal'?1.8:1.4):1)),spd:def.spd*(elite&&AF==='Swift'?1.5:(elite?1.1:1)),size:def.size*(elite?(AF==='Brutal'?1.35:(AF==='Armored'?1.2:1.05)):1),
    state:'idle',t:0,tw:1,cd:rnd(.4,1.5),dx:1,dy:0,face:1,flash:0,anim:Math.random()*10,wx:0,wy:0,wt:0,strafe:Math.random()<.5?1:-1,pat:0,hitDone:false,phase2:false});
}
function hurtP(d,sx,sy){
  if(P.hurtCd>0||P.dashT>0||!started||DBGS.god||Math.hypot(P.x-SP,P.y-SP)<SAFE)return;
  const dmg=Math.max(1,Math.round(d*(1-armorRed())));P.hp-=dmg;P.hurtCd=.5;shake=Math.max(shake,8);sfx('hurt');
  addFloat(P.x,P.y-.7,'-'+dmg,'#ff5d6c',1);burst(P.x,P.y,'#ff3b4a',8,3);
  if(sx!==undefined){const a=Math.atan2(P.y-sy,P.x-sx);moveP(Math.cos(a)*.35,Math.sin(a)*.35)}
  if(P.hp<=0)die();
}
function fireProj(m,ang,spd,dmg,color,r=.2,life=3){projs.push({x:m.x,y:m.y-.1,vx:Math.cos(ang)*spd,vy:Math.sin(ang)*spd,dmg,c:color,r,life,rot:0})}
const PROJ_COL=['#d8ff7a','#8fe9ff','#ffdd55','#ff7a2a','#c28bff'];
function updateMon(m,dt){if(DBGS.freeze){m.anim+=dt;m.flash-=dt;m.t-=dt;if(m.state!=='idle'&&m.t<=0)m.state='idle';return}
  const dx=P.x-m.x,dy=P.y-m.y,d=Math.hypot(dx,dy)||1,nx=dx/d,ny=dy/d;
  m.anim+=dt;m.flash-=dt;m.cd-=dt;m.t-=dt;m.face=nx>=0?1:-1;
  if(Math.abs(m.kx)+Math.abs(m.ky)>.05){moveMon(m,m.kx*dt,m.ky*dt);const f=Math.pow(.002,dt);m.kx*=f;m.ky*=f}
  if(m.stun>0){m.stun-=dt;return}const aggro=m.boss?12:(m.kind==='ranged'?9.5:7.5),z=m.zone,dz=z?Math.hypot(m.x-z.x,m.y-z.y):0,leashed=!!z&&(dz>z.r+9||Math.hypot(P.x-z.x,P.y-z.y)>z.r+11);
  if(m.boss&&!m.phase2&&m.hp<m.max*.5){m.phase2=true;m.spd*=1.25;float2(m,'ENRAGED!','#ff7a7a')}
  const step=(s,ax,ay)=>moveMon(m,ax*s*dt,ay*s*dt);
  if(m.state==='idle'){
    if(d>aggro||leashed){m.wt-=dt;if(z&&(leashed||dz>z.r)){const hl=dz||1;m.wx=(z.x-m.x)/hl*.9;m.wy=(z.y-m.y)/hl*.9}else if(m.wt<=0){m.wt=rnd(1,3);const a=Math.random()*6.283,s=Math.random()<.4?0:.5;m.wx=Math.cos(a)*s;m.wy=Math.sin(a)*s}step(m.spd*.6,m.wx,m.wy);return}
    if(m.kind==='melee'){
      if(d>1.05*m.size)step(m.spd,nx,ny);
      else if(m.cd<=0){m.state='windup';m.tw=m.t=.5}
    }else if(m.kind==='ranged'){
      if(d<3.6)step(m.spd,-nx,-ny);else if(d>6.2)step(m.spd,nx,ny);else step(m.spd*.7,-ny*m.strafe,nx*m.strafe);
      if(Math.random()<dt*.4)m.strafe*=-1;
      if(m.cd<=0&&d<9){m.state='windup';m.tw=m.t=.55}
    }else if(m.kind==='charger'){
      step(m.spd*.7,nx,ny);
      if(m.cd<=0&&d<7.5&&d>2){m.state='windup';m.tw=m.t=.8;m.dx=nx;m.dy=ny}
    }else{ // boss
      if(d>2.2*m.size)step(m.spd,nx,ny);
      if(m.cd<=0){m.pat++;if(m.pat%2){m.state='windup';m.tw=m.t=.85;m.dx=nx;m.dy=ny}else{m.state='ring';m.tw=m.t=1.0}}
    }
  }else if(m.state==='windup'){
    if(m.kind==='charger'||m.kind==='boss'){m.dx=nx*.15+m.dx*.85;const l=Math.hypot(m.dx,m.dy)||1;m.dx/=l;m.dy/=l}
    if(m.t<=0){
      if(m.kind==='melee'){sfx('sword');slashes.push({x:m.x,y:m.y,a:Math.atan2(ny,nx),t:.2,max:.2,r:1.3*m.size,c:'#ff6a6a',mon:true});if(d<1.35*m.size+.2)hurtP(m.dmg,m.x,m.y);m.state='recover';m.t=.45;m.cd=1.0}
      else if(m.kind==='ranged'){sfx('hit');const n=m.b>=2?3:1,base=Math.atan2(ny,nx);for(let i=0;i<n;i++)fireProj(m,base+(i-(n-1)/2)*.28,5.2+m.b*.2,m.dmg,PROJ_COL[m.b]);m.state='recover';m.t=.4;m.cd=1.9}
      else{m.state='act';m.t=.5;m.hitDone=false;sfx('dash')}
    }
  }else if(m.state==='act'){
    const s=m.kind==='boss'?11:9.5;if(!moveMon(m,m.dx*s*dt,m.dy*s*dt)){m.state='recover';m.t=m.boss?.7:1.0;m.cd=1.4;burst(m.x,m.y,'#cba',6,2)}
    if(!m.hitDone&&Math.hypot(P.x-m.x,P.y-m.y)<.8*m.size+.2){m.hitDone=true;hurtP(m.dmg,m.x,m.y)}
    if(m.t<=0){m.state='recover';m.t=m.boss?.7:1.0;m.cd=m.boss?(m.phase2?.8:1.4):1.6}
  }else if(m.state==='ring'){
    if(m.t<=0){sfx('bossfire');const R=m.phase2?4.2:3.5;if(d<R+.3)hurtP(Math.round(m.dmg*.8),m.x,m.y);for(let i=0;i<44;i++){const a2=i/44*6.283;parts.push({x:m.x+Math.cos(a2)*R*.4,y:m.y+Math.sin(a2)*R*.4,vx:Math.cos(a2)*R*2,vy:Math.sin(a2)*R*2,t:.5,life:.5,c:PROJ_COL[m.b],s:4})}shake=Math.max(shake,9);m.state='recover';m.t=.8;m.cd=m.phase2?1.0:1.6}
  }else if(m.state==='recover'){if(m.t<=0)m.state='idle'}
  if(m.state!=='act'&&d<.55*m.size&&P.dashT<=0&&m.kind!=='boss'){hurtP(Math.round(m.dmg*.4),m.x,m.y)}
}
function float2(m,t,c){addFloat(m.x,m.y-1.2,t,c,1.8)}
function damageMon(m,dmg,fromA,kb){
  m.hp-=dmg;m.flash=.12;sfx('hit');addFloat(m.x+rnd(-.2,.2),m.y-.6*m.size,dmg,'#ffe27a',.9);burst(m.x,m.y,PROJ_COL[m.b],5,3);
  const f=m.boss?1.4:5*(1.1-m.size*.3);m.kx+=Math.cos(fromA)*f*kb;m.ky+=Math.sin(fromA)*f*kb;
  if(m.state==='windup'&&!m.boss&&m.kind==='melee'&&Math.random()<.35){m.state='recover';m.t=.4}
  if(m.hp<=0)killMon(m);
}
function killMon(m){
  bountyEvent('kill',1);if(m.elite)bountyEvent('elite',1);const mult=m.boss?6:(m.elite?4:1),coins=Math.ceil(m.max*.22*mult),xp=Math.ceil(m.max*.32*mult);
  P.coins+=coins;gainExp(xp);sfx('kill');burst(m.x,m.y,PROJ_COL[m.b],m.boss?60:16,5);
  addFloat(m.x,m.y-1,`+${coins} gold  +${xp} xp`,'#9dff9d',1.8);
  if(m.elite){for(let q2=0;q2<2;q2++){const k2=Math.floor(Math.random()*4),id2=m.b*6+k2,r2=1+(Math.random()<.35?1:0);inv[id2+'|'+r2]=(inv[id2+'|'+r2]||0)+1;discover(id2,r2,1);addFloat(m.x+(q2-.5)*.9,m.y-1.5-q2*.4,RARITY[r2].n+' '+oreOf(id2)[0],RARITY[r2].c,2.4)}}if(m.boss){bossTimer[m.b]=150;shake=14;flashT=.5;flashC='#ffe9a0';
    for(let i=0;i<3;i++){const id=m.b*6+(i<2?1:2),r=Math.min(4,2+(i===2?1:0)+(Math.random()<.3?1:0));inv[id+'|'+r]=(inv[id+'|'+r]||0)+1;discover(id,r,1);addFloat(m.x+(i-1)*.8,m.y-1.6-i*.4,`${RARITY[r].n} ${oreOf(id)[0]}`,RARITY[r].c,3)}
    showBanner('Legend Slain',m.name)}
  monsters.splice(monsters.indexOf(m),1);
}
function die(){const lost=Math.floor(P.coins*.2);P.coins-=lost;addFloat(P.x,P.y-1,`You fell. -${lost} gold`,'#ff5d6c',3);P.x=SP+.5;P.y=SP+.5;P.hp=maxHp();projs.length=0;
  showBanner('You Were Slain','You wake beside the forge')}

// ---------------------------------------------------------------- PLAYER ACTIONS
function swingSword(){
  const W=WEAPONS[P.wep];if(P.swordCd>0)return;P.swordCd=W.cd;P.swing=.22;sfx('sword');
  const a=Math.atan2(mouse.y+camY-P.y*TILE,mouse.x+camX-P.x*TILE);P.aim=a;P.face=Math.cos(a)>=0?1:-1;
  const R=W.R;slashes.push({x:P.x,y:P.y,a,t:.2,max:.2,r:R,ha:W.ha,c:W.col});
  let hit=false;for(const m of monsters.slice()){const dx=m.x-P.x,dy=m.y-P.y,d=Math.hypot(dx,dy);if(d>R+.4*m.size)continue;
    let da=Math.abs(Math.atan2(dy,dx)-a);if(da>Math.PI)da=6.283-da;
    if(da<W.ha||d<.9){const dmg=Math.round(swordDmg()*W.dmg*rnd(.88,1.12));damageMon(m,dmg,Math.atan2(dy,dx),W.kb);hit=true;
      if(W.stun&&m.hp>0&&!m.boss){m.stun=W.stun;if(m.state==='windup'||m.state==='act'||m.state==='ring'){m.state='recover';m.t=W.stun}}}}
  if(hit)shake=Math.max(shake,W.stun?7:3);
}
function mineTile(tx,ty){
  const i=ty*N+tx,id=rockMap[i];if(id<0||id>=97)return;const need=ROCK_REQ[id%5][Math.floor(id/5)];if(P.pick<need&&!DBGS.anyPick){addFloat(tx+.5,ty,'Needs '+PICKS[need].name,'#ff8a8a',1.6);sfx('hurt');P.swing=.2;shake=Math.max(shake,2);return}
  const crit=Math.random()<.12,dmg=Math.round(pickPower()*(crit?2:1)*rnd(.9,1.1));rockHp[i]-=dmg*DBGS.mineMul;P.swing=.2;P.aim=Math.atan2(ty+.5-P.y,tx+.5-P.x);P.face=Math.cos(P.aim)>=0?1:-1;
  addFloat(tx+.5,ty,(crit?'CRIT ':'')+dmg,crit?'#ffd84a':'#fff',.7);shake=Math.max(shake,crit?4:2);sfx(crit?'crit':'hit');
  burst(tx+.5,ty+.5,BIOMES[id%5].glow,crit?9:5,3);
  P.shakeTile={i,t:.18};
  if(rockHp[i]<=0)breakRock(tx,ty,id);
}
function rollRarity(tier=0){const ws=RARITY.map((r,k)=>r.w*(k?Math.pow(luckMult()*(1+Math.min(combo,10)*.05)*(1+.5*tier),k):1));let t=ws.reduce((a,b)=>a+b,0)*Math.random(),k=0;while(k<4&&t>ws[k]){t-=ws[k];k++}return k}
function gainExp(x){P.exp+=x;while(P.exp>=expNeed(P.lvl)){P.exp-=expNeed(P.lvl);P.lvl++;P.hp=maxHp();sfx('lvl');addFloat(P.x,P.y-1.2,`LEVEL ${P.lvl}`,'#ffe27a',3);burst(P.x,P.y,'#ffe27a',30,5);
  const nb=BIOMES.find(b=>b.lvl===P.lvl);if(nb)showBanner('Realm Unsealed',nb.name)}}
function tryDash(){if(P.dashCd>0||!started)return;let dx=0,dy=0;if(keys.w||keys.arrowup)dy--;if(keys.s||keys.arrowdown)dy++;if(keys.a||keys.arrowleft)dx--;if(keys.d||keys.arrowright)dx++;
  if(!dx&&!dy){dx=Math.cos(P.aim);dy=Math.sin(P.aim)}const l=Math.hypot(dx,dy);P.dx=dx/l;P.dy=dy/l;P.dashT=.2;P.dashCd=1.1;sfx('dash');burst(P.x,P.y,'#cfe6ff',10,3)}
function targetTile(){const tx=Math.floor((mouse.x+camX)/TILE),ty=Math.floor((mouse.y+camY)/TILE);if(tx<0||ty<0||tx>=N||ty>=N)return null;
  const id=rockMap[ty*N+tx];if(id<0||id>=97)return null;const wk=P.pick<ROCK_REQ[id%5][Math.floor(id/5)];return Math.hypot(tx+.5-P.x,ty+.5-P.y)<=REACH?{x:tx,y:ty,weak:wk,id}:{x:tx,y:ty,far:true,weak:wk,id}}
function updateRegrow(dt){for(let k=regrow.length-1;k>=0;k--){const g=regrow[k];g.t-=dt;if(g.t<=0){const x=g.i%N,y=Math.floor(g.i/N);
  if(Math.hypot(x+.5-P.x,y+.5-P.y)>1.4&&!monsters.some(m=>Math.floor(m.x)===x&&Math.floor(m.y)===y)){placeRock(x,y,Math.random,g.tier||0);regrow.splice(k,1)}else g.t=5}}}

// ---------------------------------------------------------------- FX
function addFloat(x,y,text,c,life=1){floats.push({x,y,text:''+text,c,t:life,life})}
function burst(x,y,c,n,sp){for(let i=0;i<n;i++){const a=Math.random()*6.283,s=rnd(.3,1)*sp;parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-sp*.2,t:rnd(.35,.8),life:.8,c,s:rnd(1.6,3.6)})}}
let showBannerT=0;
function showBanner(h,p){$('banH').textContent=h;$('banP').textContent=p;const b=$('banner');b.classList.remove('show');void b.offsetWidth;b.classList.add('show')}
let amb=[];function buildAmbient(){amb=Array.from({length:70},()=>({x:Math.random(),y:Math.random(),z:.4+Math.random()*.9,p:Math.random()*6.283}))}

// ---------------------------------------------------------------- INPUT
addEventListener('keydown',e=>{const k=e.key.toLowerCase();keys[k]=true;
  if(k===' '){e.preventDefault();if(!e.repeat)spaceQ=true}
  if(k==='shift'&&!e.repeat)tryDash();
  if((k==='e'||k==='b')&&started){const dS=Math.hypot(P.x-SMITH.x,P.y-SMITH.y),dA=Math.hypot(P.x-ALCH.x,P.y-ALCH.y);if(shopOpen)toggleShop();else if(alchOpen)toggleAlch();else if(nearSmith()&&dS<=dA)toggleShop();else if(nearAlch())toggleAlch();else{lockMsg='The blacksmith waits at the centre of the map.';lockMsgT=2.2}}
  if(k==='escape'&&shopOpen)toggleShop();if(k==='escape'&&alchOpen)toggleAlch();if(started&&!e.repeat){if('1234'.includes(k)&&k.length===1)equipWeapon(+k-1);const pt=POTS.find(p=>p.key===k);if(pt&&!shopOpen&&!alchOpen&&!dexOpen)usePotion(pt.id)}if(k==='escape'&&dexOpen)toggleDex();if(k==='i'&&started)toggleDex();
  if(k==='m'){bigMap=!bigMap;$('mapbox').classList.toggle('big',bigMap)}});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
cv.addEventListener('mousemove',e=>{mouse.x=e.clientX;mouse.y=e.clientY});
cv.addEventListener('mousedown',e=>{mouse.x=e.clientX;mouse.y=e.clientY;mouse.down=true;clickQ=true;e.preventDefault()});
addEventListener('mouseup',()=>mouse.down=false);
cv.addEventListener('contextmenu',e=>e.preventDefault());
$('startBtn').onclick=()=>{started=true;$('splash').style.display='none';sfx('lvl');showBanner(BIOMES[0].name,BIOMES[0].sub)};

// ---------------------------------------------------------------- SHOP
let dexOpen=false;
function toggleDex(){if(shopOpen)toggleShop();if(alchOpen)toggleAlch();dexOpen=!dexOpen;$('dex').style.display=dexOpen?'block':'none';mouse.down=false;clickQ=false;if(dexOpen)renderDex()}
function renderDex(){
  let found=0;for(let id=0;id<30;id++)if(dex[id])found++;
  let h=`<div class="dexhead">Discovered <b>${found}</b> of 30 ores <span class="mut" style="font-family:var(--body);font-size:12px;letter-spacing:0;margin-left:10px">Finish all five pages for +15% gold when selling</span></div>`;
  BIOMES.forEach((B,b)=>{const lk=B.lvl>P.lvl;h+=`<div class="dexbio"><div class="dextitle" style="color:${B.glow}">${B.name}<span>${lk?'Sealed · Level '+B.lvl:''}</span><span style="color:${realmDone(b)?'#9dffb0':'#a79f8c'}">${realmDone(b)?'Complete: ':'Complete the page for '}${DEX_REWARD[b].n}</span></div><div class="dexgrid">`;
    for(let k=0;k<6;k++){const id=b*6+k,o=ORES[b][k],d=dex[id];let bt=0;for(let t2=1;t2<3;t2++)if(TIER_ORE[t2][k]>TIER_ORE[bt][k])bt=t2;
      if(!d){h+=`<div class="dexcard unk"><div class="dexgem" style="background:#2a2636"></div><b>???</b><small>${lk?'Sealed realm':'Not found yet'}</small><small>Best from ${TIER_NAME[bt]} rocks</small></div>`;continue}
      const tot=d.reduce((a,c)=>a+c,0);
      h+=`<div class="dexcard"><div class="dexgem" style="background:${o[4]};box-shadow:0 0 10px ${o[4]}"></div><b>${o[0]}</b><small>${o[2]} gold base · mined ${tot}</small><div class="pips">${RARITY.map((R,r)=>`<i title="${R.n}" style="background:${d[r]?R.c:'#2a2636'}"></i>`).join('')}</div><small>Best from ${TIER_NAME[bt]} rocks</small></div>`}
    h+='</div></div>'});
  $('dexBody').innerHTML=h}
function toggleShop(){if(dexOpen)toggleDex();if(alchOpen)toggleAlch();shopOpen=!shopOpen;$('shop').style.display=shopOpen?'block':'none';mouse.down=false;if(shopOpen)renderShop()}
// ---------------------------------------------------------------- SHOP MODULE: trade, smelter, weapons, bounties, alchemist, index rewards
let bars={},bounty={date:'',items:[]},shopTab='trade',alchOpen=false;
const WEAPONS=[
 {id:'sword',name:'Rusty Sword',short:'Sword',dmg:1,cd:.38,R:2.3,ha:1.15,kb:1,stun:0,gold:0,mats:[],col:'#ffe9a0',desc:'Balanced arc'},
 {id:'axe',name:'Orc Cleaver Axe',short:'Axe',dmg:1.3,cd:.52,R:2.2,ha:1.9,kb:1.2,stun:0,gold:150,mats:[[1,4],[2,2]],col:'#ffb070',desc:'Wide sweeping arc'},
 {id:'spear',name:'Dragonbone Spear',short:'Spear',dmg:1.15,cd:.3,R:3.5,ha:.4,kb:.8,stun:0,gold:600,mats:[[7,4],[6,2]],col:'#bfe8ff',desc:'Long, fast thrust'},
 {id:'hammer',name:'Wyrmforged Hammer',short:'Hammer',dmg:2.5,cd:.85,R:2.1,ha:1.3,kb:2.8,stun:.7,gold:2500,mats:[[19,4],[18,2]],col:'#ff8a60',desc:'Slow, huge damage'},
];
const POTS=[
 {id:'heal',key:'z',name:'Healing Draught',cost:40,dur:0,col:'#ff5a6a',desc:'Instantly restores half your health'},
 {id:'luck',key:'x',name:'Brew of Fortune',cost:160,dur:90,col:'#6df08a',desc:'Ore and quality odds x1.8 for 90 seconds'},
 {id:'speed',key:'c',name:'Warg Swiftness',cost:90,dur:60,col:'#58b0ff',desc:'+30% move speed for 60 seconds'},
 {id:'might',key:'v',name:'Troll Might',cost:130,dur:60,col:'#ffaa22',desc:'+50% weapon damage for 60 seconds'},
];
const DEX_REWARD=[{n:'+5% luck',k:'luck',v:.05},{n:'+8% pickaxe damage',k:'pick',v:.08},{n:'+6% move speed',k:'speed',v:.06},{n:'+10% max health',k:'hp',v:.10},{n:'+10% weapon damage',k:'sword',v:.10}];
const ALCH={alch:true,x:SP-4.4,y:SP+.7},nearAlch=()=>Math.hypot(P.x-ALCH.x,P.y-ALCH.y)<3.8;
function realmDone(b){for(let k=0;k<6;k++)if(!dex[b*6+k])return false;return true}
function dexB(k){let s=0;for(let b=0;b<5;b++)if(realmDone(b)&&DEX_REWARD[b].k===k)s+=DEX_REWARD[b].v;
  if(k==='sell'){let all=true;for(let b=0;b<5;b++)if(!realmDone(b))all=false;if(all)s+=.15}return s}
function discover(id,r,qty){const b=Math.floor(id/6),was=realmDone(b);(dex[id]=dex[id]||[0,0,0,0,0])[r]+=qty;
  if(!was&&realmDone(b)){showBanner('Index Complete',BIOMES[b].name+' · '+DEX_REWARD[b].n);sfx('lvl')}}
// ---- inventory helpers
const barCount=id=>{const a=bars[id];return a?a.reduce((x,c)=>x+c,0):0};
function takeBar(id,n){const a=bars[id];if(!a)return;for(let r=0;r<5&&n>0;r++){const u=Math.min(a[r],n);a[r]-=u;n-=u}}
function oreCount(id){let n=0;for(let r=0;r<5;r++)n+=inv[id+'|'+r]||0;return n}
function takeOre(id,n){for(let r=0;r<5&&n>0;r++){const k=id+'|'+r,h=inv[k]||0,u=Math.min(h,n);if(u){inv[k]=h-u;if(!inv[k])delete inv[k];n-=u}}}
function invValue(){let v=0;for(const k in inv){const[id,r]=k.split('|');v+=inv[k]*oreOf(+id)[2]*RARITY[+r].m}
  for(const id in bars)bars[id].forEach((c,r)=>{v+=c*oreOf(+id)[2]*RARITY[r].m*4});return Math.round(v*(1+dexB('sell')))}
function sellAll(){const v=invValue();P.coins+=v;inv={};bars={};addFloat(P.x,P.y-1,`Sold: +${v} gold`,'#ffe27a',2.2);sfx('lvl');renderShop()}
function sellSpare(){const nx=PICKS[P.pick+1],res={};if(nx)nx.mats.forEach(([id,n])=>res[id]=n);let v=0;
  for(const k of Object.keys(inv).sort((a,b)=>+a.split('|')[1]-+b.split('|')[1])){const[id,r]=k.split('|'),need=res[+id]||0,c=inv[k],keep=Math.min(c,need);res[+id]=need-keep;const sell=c-keep;
    if(sell>0){v+=sell*oreOf(+id)[2]*RARITY[+r].m;if(keep>0)inv[k]=keep;else delete inv[k]}}
  v=Math.round(v*(1+dexB('sell')));P.coins+=v;addFloat(P.x,P.y-1,`Sold spare ore: +${v} gold`,'#ffe27a',2.2);renderShop()}
// ---- smelting
function smeltKey(k){const[id,r]=k.split('|'),c=inv[k]||0,n=Math.floor(c/3);if(n<1)return;inv[k]=c-n*3;if(!inv[k])delete inv[k];(bars[id]=bars[id]||[0,0,0,0,0])[+r]+=n;bountyEvent('smelt',n);sfx('lvl');burst(SMITH.x+.78,SMITH.y,'#ffb040',16,3.5);renderShop()}
function smeltAll(){for(const k of Object.keys(inv))smeltKey(k)}
// ---- weapons
function buyWeapon(i){const w=WEAPONS[i];if(P.weps[i]||P.coins<w.gold||!w.mats.every(([id,n])=>barCount(id)>=n))return;
  P.coins-=w.gold;w.mats.forEach(([id,n])=>takeBar(id,n));P.weps[i]=true;P.wep=i;sfx('lvl');showBanner('Weapon Forged',w.name);renderShop()}
function equipWeapon(i){if(!P.weps[i]||P.wep===i)return;P.wep=i;sfx('hit');addFloat(P.x,P.y-1,WEAPONS[i].name,WEAPONS[i].col,1.2);if(shopOpen)renderShop()}
// ---- potions
function usePotion(id){const p=POTS.find(q=>q.id===id);if(P.pot[id]<=0){addFloat(P.x,P.y-1,'No '+p.name+' left',p.col,1.2);return}
  P.pot[id]--;if(id==='heal')P.hp=Math.min(maxHp(),P.hp+maxHp()*.5);else P.buf[id]=p.dur;sfx('lvl');burst(P.x,P.y,p.col,18,3.5);addFloat(P.x,P.y-1,p.name,p.col,1.6)}
function buyPotion(id){const p=POTS.find(q=>q.id===id);if(P.coins<p.cost)return;P.coins-=p.cost;P.pot[id]++;sfx('lvl');renderAlch()}
function toggleAlch(){if(shopOpen)toggleShop();if(dexOpen)toggleDex();alchOpen=!alchOpen;$('alch').style.display=alchOpen?'block':'none';mouse.down=false;clickQ=false;if(alchOpen)renderAlch()}
function renderAlch(){$('alchBody').innerHTML=`<div class="row"><span>You hold <b class="gold">${P.coins}</b> gold</span></div>`+
  POTS.map(p=>`<div class="row"><div class="t"><b style="color:${p.col}">${p.name}</b> <span class="mut">[${p.key.toUpperCase()}] · you own ${P.pot[p.id]}</span><small>${p.desc}</small></div><button ${P.coins<p.cost?'disabled':''} onclick="buyPotion('${p.id}')">${p.cost} gold</button></div>`).join('')}
// ---- bounties
function genBounties(){
  const d=new Date().toDateString();if(bounty.date===d&&bounty.items&&bounty.items.length)return;
  bounty={date:d,items:[]};let sd=7;for(const c of d)sd=(sd*31+c.charCodeAt(0))|0;const r=mulberry(sd),L=P.lvl;
  const pool=[{type:'mine',n:10+Math.floor(r()*14),text:n=>`Break ${n} rocks`,g:.9},{type:'kill',n:8+Math.floor(r()*8),text:n=>`Slay ${n} monsters`,g:1},
    {type:'quality',n:2+Math.floor(r()*3),text:n=>`Find ${n} Fine-or-better ores`,g:1.1},{type:'smelt',n:2+Math.floor(r()*3),text:n=>`Smelt ${n} bars`,g:1.2}];
  if(P.pick>=1)pool.push({type:'mineT2',n:4+Math.floor(r()*5),text:n=>`Break ${n} Hardened rocks`,g:1.5});
  if(P.pick>=2)pool.push({type:'mineT3',n:2+Math.floor(r()*3),text:n=>`Break ${n} Ancient rocks`,g:2});
  if(L>=3)pool.push({type:'elite',n:1+Math.floor(r()*2),text:n=>`Defeat ${n} elite monster${n>1?'s':''}`,g:2});
  for(let i=0;i<3&&pool.length;i++){const p=pool.splice(Math.floor(r()*pool.length),1)[0];
    bounty.items.push({type:p.type,need:p.n,got:0,claimed:false,text:p.text(p.n),gold:Math.round((30+L*12)*p.g*(1+i*.25)),xp:Math.round(expNeed(L)*.22*p.g),pot:i===2?['heal','luck','speed','might'][Math.floor(r()*4)]:null})}
}
function bountyEvent(type,n){genBounties();for(const b of bounty.items)if(b.type===type&&!b.claimed)b.got=Math.min(b.need,b.got+n);if(shopOpen&&shopTab==='bounties')renderShop()}
function claimBounty(i){const b=bounty.items[i];if(!b||b.claimed||b.got<b.need)return;b.claimed=true;P.coins+=b.gold;gainExp(b.xp);if(b.pot)P.pot[b.pot]++;sfx('lvl');addFloat(P.x,P.y-1,`Bounty done: +${b.gold} gold`,'#ffe27a',2);renderShop()}
const bountyReady=()=>{genBounties();return bounty.items.some(b=>!b.claimed&&b.got>=b.need)};
// ---- upgrades
const UPS=[
 ['Dragon-eye Charm','luck',500,10,()=>`Luck x${(1+P.luck*.12).toFixed(2)} to x${(1+(P.luck+1)*.12).toFixed(2)}`],
 ['Orc-bane Honing','sword',35,12,()=>`Weapon damage +6 per level (now ${swordDmg()})`],
 ['Troll-blood Vigor','hpUp',30,12,()=>`Max health ${maxHp()} to ${maxHp()+25}`],
 ['Dragonscale Armor','armor',50,10,()=>`Damage taken -${Math.round(armorRed()*100)}% to -${Math.round(Math.min(.5,(P.armor+1)*.05)*100)}%`],
 ['Warg-hide Boots','boots',45,10,()=>`Move speed ${moveSpd().toFixed(1)} to ${(4.8*(1+(P.boots+1)*.06)*(1+dexB('speed'))).toFixed(1)}`],
];
const upCostOf=(b,l,g=1.6)=>Math.floor(b*Math.pow(g,l));
function forgeHtml(){
  const cur=PICKS[Math.min(P.pick,PICKS.length-1)],nx=PICKS[P.pick+1];
  let h=`<div class="row"><div class="t"><b>Your pickaxe: ${cur.name}</b><small>${pickPower()} damage per strike${nx?'':' · the finest pick ever forged'}</small></div></div>`;
  if(nx){const ok=P.coins>=nx.gold&&nx.mats.every(([id,n])=>oreCount(id)>=n);
    h+=`<div class="recipe"><div class="rtitle">Forge next: <b>${nx.name}</b> · ${nx.dmg} damage</div>`
     +nx.mats.map(([id,n])=>{const c=oreCount(id);return `<div class="req ${c>=n?'ok':'no'}"><span style="color:${oreOf(id)[4]}">◆</span> ${oreOf(id)[0]} <b>${Math.min(c,n)}/${n}</b></div>`}).join('')
     +`<div class="req ${P.coins>=nx.gold?'ok':'no'}"><span style="color:#f6e3a1">●</span> Gold <b>${Math.min(P.coins,nx.gold)}/${nx.gold}</b></div>`
     +`<div style="margin-top:10px"><button ${ok?'':'disabled'} onclick="buyPick()">Forge it</button></div></div>`}
  return h+'<hr>';
}
function buyPick(){const nx=PICKS[P.pick+1];if(!nx||P.coins<nx.gold||!nx.mats.every(([id,n])=>oreCount(id)>=n))return;
  P.coins-=nx.gold;nx.mats.forEach(([id,n])=>takeOre(id,n));P.pick++;sfx('lvl');showBanner('Pickaxe Forged',nx.name);renderShop()}
function buy(j){const[n,k,base,cap]=UPS[j],c=upCostOf(base,P[k],k==='luck'?1.85:1.6);if(P[k]>=cap||P.coins<c)return;P.coins-=c;P[k]++;if(k==='hpUp')P.hp+=25;sfx('lvl');renderShop()}
// ---- shop rendering
function setTab(t){shopTab=t;renderShop()}
function sortKeys(o){return Object.keys(o).sort((a,b)=>{const[ia,ra]=a.split('|'),[ib,rb]=b.split('|');return(+ib*10+ +rb)-(+ia*10+ +ra)})}
function tradeHtml(){
  const ks=sortKeys(inv);
  const items=ks.length?ks.map(k=>{const[id,r]=k.split('|'),o=oreOf(+id);return `<div><span style="color:${RARITY[+r].c}">${RARITY[+r].n}</span> <span style="color:${o[4]}">${o[0]}</span> &times;${inv[k]} <span class="mut">(${o[2]*RARITY[+r].m} gold each)</span></div>`}).join(''):'';
  let br='';for(const id of Object.keys(bars))bars[id].forEach((c,r)=>{if(c){const o=oreOf(+id);br+=`<div><span style="color:${RARITY[r].c}">${RARITY[r].n}</span> <span style="color:${o[4]}">${o[0]} Bar</span> &times;${c} <span class="mut">(${Math.round(o[2]*RARITY[r].m*4)} gold each)</span></div>`}});
  const bonus=dexB('sell')?` <span class="mut">(+${Math.round(dexB('sell')*100)}% Index bonus)</span>`:'';
  return `<div id="inv">${items+br||'<i class="mut">Your sack is empty. Go crack some rock.</i>'}</div>`
   +`<div class="row"><span>Sack worth <b class="gold">${invValue()}</b> gold${bonus} &middot; You hold <b class="gold">${P.coins}</b></span><span class="btns"><button onclick="sellSpare()">Sell spare ore</button><button onclick="sellAll()" ${invValue()?'':'disabled'}>Sell everything</button></span></div><hr>`
   +forgeHtml()+UPS.map(([n,k,base,cap,desc],j)=>{const c=upCostOf(base,P[k],k==='luck'?1.85:1.6),max=P[k]>=cap;
     return `<div class="row"><div class="t"><b>${n}</b> &nbsp;<span class="mut">Lv ${P[k]}</span><small>${max?'Fully blessed':desc()}</small></div><button ${max||P.coins<c?'disabled':''} onclick="buy(${j})">${max?'MAX':c+' gold'}</button></div>`}).join('');
}
function smelterHtml(){
  const rows=sortKeys(inv).filter(k=>inv[k]>=3);
  let h=`<div class="sub" style="margin:0 0 10px">Grukk smelts 3 ore of the same kind and quality into 1 bar. A bar sells for more than the ore and is needed to forge weapons.</div>`;
  h+=rows.length?rows.map(k=>{const[id,r]=k.split('|'),o=oreOf(+id),n=Math.floor(inv[k]/3);return `<div class="row"><div class="t"><b style="color:${RARITY[+r].c}">${RARITY[+r].n}</b> <b style="color:${o[4]}">${o[0]}</b> &times;${inv[k]}<small>Makes ${n} bar${n>1?'s':''} worth ${Math.round(o[2]*RARITY[+r].m*4)} gold each</small></div><button onclick="smeltKey('${k}')">Smelt ${n}</button></div>`}).join('')+`<div class="row"><span></span><button onclick="smeltAll()">Smelt everything</button></div>`
    :'<i class="mut">You need 3 or more of the same ore and quality to smelt.</i>';
  const owned=Object.keys(bars).filter(id=>barCount(id)>0);
  h+='<hr><div class="rtitle">Your bars</div>'+(owned.length?owned.map(id=>{const o=oreOf(+id);return `<div class="row"><div class="t"><b style="color:${o[4]}">${o[0]} Bar</b> &times;${barCount(id)}</div></div>`}).join(''):'<i class="mut">None yet.</i>');
  return h;
}
function weaponsHtml(){
  return `<div class="sub" style="margin:0 0 10px">Switch weapons with keys 1 to 4. Forge new ones from bars and gold.</div>`+WEAPONS.map((w,i)=>{
    const own=P.weps[i],ok=P.coins>=w.gold&&w.mats.every(([id,n])=>barCount(id)>=n);
    const rec=w.mats.length?`<div class="recipe">`+w.mats.map(([id,n])=>{const c=barCount(id);return `<div class="req ${c>=n?'ok':'no'}"><span style="color:${oreOf(id)[4]}">◆</span> ${oreOf(id)[0]} Bar <b>${Math.min(c,n)}/${n}</b></div>`}).join('')+`<div class="req ${P.coins>=w.gold?'ok':'no'}"><span style="color:#f6e3a1">●</span> Gold <b>${Math.min(P.coins,w.gold)}/${w.gold}</b></div></div>`:'';
    return `<div class="wep ${P.wep===i?'eq':''}"><div class="row"><div class="t"><b style="color:${w.col}">${i+1}. ${w.name}</b><small>${w.desc} &middot; damage x${w.dmg} &middot; reach ${w.R} &middot; ${(1/w.cd).toFixed(1)} swings/s${w.stun?' &middot; stuns':''}</small></div>`
      +(own?`<button onclick="equipWeapon(${i})" ${P.wep===i?'disabled':''}>${P.wep===i?'Equipped':'Equip'}</button>`:`<button onclick="buyWeapon(${i})" ${ok?'':'disabled'}>Forge</button>`)+`</div>${own?'':rec}</div>`}).join('');
}
function bountyHtml(){
  genBounties();
  return `<div class="sub" style="margin:0 0 10px">Grukk’s board changes every day. Rewards are gold, experience and sometimes a potion.</div>`+bounty.items.map((b,i)=>{
    const pct=Math.min(100,b.got/b.need*100),pot=b.pot?POTS.find(p=>p.id===b.pot).name:'';
    return `<div class="bounty ${b.claimed?'done':''}"><div class="row"><div class="t"><b>${b.text}</b><div class="prog"><i style="width:${pct}%"></i></div><small>${b.got}/${b.need} &middot; Reward: ${b.gold} gold, ${b.xp} xp${pot?', 1 '+pot:''}</small></div><button ${b.got>=b.need&&!b.claimed?'':'disabled'} onclick="claimBounty(${i})">${b.claimed?'Claimed':'Claim'}</button></div></div>`}).join('');
}
function renderShop(){
  const T={trade:'Trade',smelter:'Smelter',weapons:'Weapons',bounties:'Bounties'};
  $('shopTabs').innerHTML=Object.keys(T).map(t=>`<button class="tab ${shopTab===t?'on':''}" onclick="setTab('${t}')">${T[t]}${t==='bounties'&&bountyReady()?' ●':''}</button>`).join('');
  $('shopBody').innerHTML=shopTab==='trade'?tradeHtml():shopTab==='smelter'?smelterHtml():shopTab==='weapons'?weaponsHtml():bountyHtml();
}
// ---- alchemist NPC
function drawAlch(px,py){
  const g=ctx,t=time;g.save();g.translate(px,py);g.lineCap='round';g.lineJoin='round';
  g.fillStyle='rgba(0,0,0,.4)';g.beginPath();g.ellipse(14,18,36,7,0,0,7);g.fill();
  const cx=32;
  g.strokeStyle='#14100c';g.lineWidth=4;g.beginPath();g.moveTo(cx-12,9);g.lineTo(cx-15,18);g.moveTo(cx+12,9);g.lineTo(cx+15,18);g.stroke();
  g.fillStyle=LG(g,-6,16,'#55555f','#17171d');g.beginPath();g.ellipse(cx,5,17,13,0,0,7);g.fill();g.strokeStyle='#000';g.lineWidth=1.4;g.stroke();
  g.fillStyle='#2b2b34';g.beginPath();g.ellipse(cx,-3,17,5.4,0,0,7);g.fill();g.stroke();
  g.fillStyle='#78ff8c';g.shadowColor='#4dff7a';g.shadowBlur=12;g.beginPath();g.ellipse(cx,-3,14,3.8,0,0,7);g.fill();g.shadowBlur=0;
  for(let i=0;i<4;i++){const ph=(t*1.2+i*.31)%1;g.fillStyle=`rgba(190,255,200,${1-ph})`;g.beginPath();g.arc(cx-8+i*5.5,-3-ph*18,1.6+ph*1.8,0,7);g.fill()}
  for(let i=0;i<2;i++){const ph=(t*.5+i*.5)%1;g.fillStyle=`rgba(200,255,210,${(1-ph)*.18})`;g.beginPath();g.arc(cx-4+i*8+Math.sin(t*2+i)*3,-8-ph*34,5+ph*7,0,7);g.fill()}
  addLight(px+cx,py-4,TILE*1.6,'#4dff7a',.45+.1*Math.sin(t*5));
  // shelf of bottles
  [[-46,'#ff5a6a'],[-39,'#6df08a'],[-32,'#58b0ff']].forEach(([x,c],i)=>{g.fillStyle='#0008';g.fillRect(x-3,6,6,10);g.fillStyle=c;g.shadowColor=c;g.shadowBlur=5;g.fillRect(x-2.4,8+(i%2),4.8,7-(i%2));g.shadowBlur=0;g.fillStyle='#caa24a';g.fillRect(x-1.6,5,3.2,3)});
  g.save();g.translate(-6,0);g.scale(1.15,1.15);
  PL(g,[-12,17,-8,-8,0,-15,8,-8,12,17,0,20],LG(g,-12,20,'#8a58b8','#2e1a50'));g.strokeStyle='#000';g.lineWidth=1.1;g.stroke();
  g.fillStyle='#d9b45a';g.fillRect(-10,3,20,2.6);for(let i=-1;i<=1;i++){g.fillStyle='#78ff8c';g.beginPath();g.arc(i*5,1,1.3,0,7);g.fill()}
  PL(g,[-9,-17,-26,-23,-9,-12],'#76ac4c');PL(g,[9,-17,26,-23,9,-12],'#76ac4c');
  E(g,0,-18,9,9.5,LG(g,-28,-8,'#a6d672','#5f9040'));PL(g,[0,-18,6,-12,1,-11],'#6a9c46');
  g.fillStyle='#3a1a6a';g.beginPath();g.arc(0,-19,10.4,Math.PI*1.02,Math.PI*1.98);g.lineTo(9,-14);g.lineTo(-9,-14);g.closePath();g.fill();g.stroke();
  g.fillStyle='#ffe85a';g.shadowColor='#ffd020';g.shadowBlur=6;g.fillRect(-5,-19.5,3,3);g.fillRect(2,-19.5,3,3);g.shadowBlur=0;
  g.fillStyle='#2a1a10';g.fillRect(-3,-12,6,1.4);g.fillStyle='#4a6a2a';g.beginPath();g.arc(-4,-14,1,0,7);g.fill();
  g.restore();
  const hx=cx-12+Math.sin(t*3)*5,hy=-6+Math.cos(t*3)*2;
  g.strokeStyle='#76ac4c';g.lineWidth=5;g.beginPath();g.moveTo(3,-8);g.lineTo(hx,hy);g.stroke();
  g.strokeStyle='#6b4524';g.lineWidth=2.4;g.beginPath();g.moveTo(hx,hy);g.lineTo(cx-1+Math.sin(t*3)*3,-2);g.stroke();
  g.font='700 12px Cinzel,Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=3;g.strokeStyle='#000';g.strokeText('Zulka the Alchemist',8,-50);g.fillStyle='#b8f0b0';g.fillText('Zulka the Alchemist',8,-50);
  g.restore();
}

// ---------------------------------------------------------------- RENDER
let camX=0,camY=0;
const lights=[];
function addLight(x,y,r,c,a){if(lights.length<260)lights.push([x,y,r,c,a])}
function draw(){
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
  const tx=P.x*TILE-W/2,ty=P.y*TILE-H/2;camX+=(tx-camX)*.18;camY+=(ty-camY)*.18;if(Math.abs(tx-camX)>400){camX=tx;camY=ty}
  const sx=shake>0?(Math.random()-.5)*shake:0,sy=shake>0?(Math.random()-.5)*shake:0;const cx=camX+sx,cy=camY+sy;
  const x0=Math.max(0,Math.floor(cx/TILE)-1),y0=Math.max(0,Math.floor(cy/TILE)-1),x1=Math.min(N-1,Math.ceil((cx+W)/TILE)+1),y1=Math.min(N-1,Math.ceil((cy+H)/TILE)+1);
  lights.length=0;
  const tgt=targetTile();
  // --- ground + decor
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*N+x,b=biomeMap[i],px=x*TILE-cx,py=y*TILE-cy,v=(hash(x,y)*10)|0;
    ctx.drawImage(floorSpr[b][v],px,py,TILE+.6,TILE+.6);{const tn=decN(x*.07,y*.07);ctx.fillStyle=tn>.5?'rgba(255,255,255,'+((tn-.5)*.16).toFixed(3)+')':'rgba(0,0,0,'+((.5-tn)*.18).toFixed(3)+')';ctx.fillRect(px,py,TILE+.6,TILE+.6)}if(rockMap[i]!==97&&b===3)drawLavaVeins(x,y,px,py);if(!TESTW&&rockMap[i]<0&&hash(x*11+3,y*5+7)>.74){const cs=.85+hash(x*2,y*3)*.45;ctx.drawImage(clutterSpr[b][(hash(x,y*13)*4)|0],px+hash(x*7,y)*(TILE-20),py+hash(x,y*7)*(TILE-20),22*cs,22*cs)}
    if(b===3&&v<3)addLight(px+TILE/2,py+TILE/2,TILE*.9,'#ff6a1a',.18+.1*Math.sin(time*2+x+y));
    blendEdges(i,x,y,b,px,py);
    }
  // altar
  const aS=TILE*7,ax=SP*TILE-cx-aS/2,ay=SP*TILE-cy-aS/2;if(ax>-aS&&ay>-aS&&ax<W&&ay<H){ctx.drawImage(altarSpr,ax,ay,aS,aS)}
    for(const z of zones){const zx=z.x*TILE-cx,zy=z.y*TILE-cy,R=z.r*TILE;if(zx<-R||zy<-R||zx>W+R||zy>H+R)continue;const gg=ctx.createRadialGradient(zx,zy,R*.15,zx,zy,R);gg.addColorStop(0,BIOMES[z.b].glow);gg.addColorStop(1,'rgba(0,0,0,0)');ctx.globalAlpha=.13;ctx.fillStyle=gg;ctx.beginPath();ctx.arc(zx,zy,R,0,7);ctx.fill();ctx.globalAlpha=1}
  for(const c of camps){const zx=c.x*TILE-cx,zy=c.y*TILE-cy,R=c.r*TILE;if(zx<-R-80||zy<-R-80||zx>W+R+80||zy>H+R+80)continue;
    const gg=ctx.createRadialGradient(zx,zy,R*.2,zx,zy,R);gg.addColorStop(0,'rgba(28,12,8,.55)');gg.addColorStop(.8,'rgba(28,12,8,.42)');gg.addColorStop(1,'rgba(28,12,8,0)');ctx.fillStyle=gg;ctx.beginPath();ctx.arc(zx,zy,R,0,7);ctx.fill();
    ctx.save();ctx.setLineDash(c.lair?[14,8]:[8,10]);ctx.strokeStyle=c.lair?'rgba(255,90,70,.55)':'rgba(200,80,60,.32)';ctx.lineWidth=c.lair?3:2;ctx.beginPath();ctx.arc(zx,zy,R*.93,0,7);ctx.stroke();ctx.restore();
    for(const p of c.props){const ppx=p.x*TILE-cx,ppy=p.y*TILE-cy;ctx.drawImage(decorSpr[c.b][p.v],ppx,ppy+TILE-TILE*1.9,TILE,TILE*1.9);
      if((c.b===0&&p.v===2)||(c.b===3)||(c.b===4&&p.v>0)||(c.b===1&&p.v===1))addLight(ppx+TILE/2,ppy+TILE*.3,TILE*1.4,BIOMES[c.b].glow,.3+.1*Math.sin(time*5+p.x))}}  drawTestGround(cx,cy);ctx.save();ctx.setLineDash([10,10]);ctx.strokeStyle='rgba(255,230,160,.28)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(SP*TILE-cx,SP*TILE-cy,SAFE*TILE,0,7);ctx.stroke();ctx.restore();
  // telegraphs
  for(const m of monsters){const px=m.x*TILE-cx,py=m.y*TILE-cy;if(px<-200||py<-200||px>W+200||py>H+200)continue;
    if(m.state==='windup'||m.state==='ring'){const pr=1-clamp(m.t/m.tw,0,1);
      if(m.kind==='melee'){ctx.fillStyle=`rgba(255,60,60,${.18+pr*.25})`;ctx.beginPath();ctx.arc(px,py,1.3*m.size*TILE,0,7);ctx.fill();ctx.strokeStyle='rgba(255,90,90,.9)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(px,py,1.3*m.size*TILE*pr,0,7);ctx.stroke()}
      else if(m.kind==='ranged'){ctx.strokeStyle=PROJ_COL[m.b];ctx.globalAlpha=.4+pr*.5;ctx.lineWidth=2;ctx.beginPath();ctx.arc(px,py,(1.4-pr)*TILE*.7,0,7);ctx.stroke();ctx.globalAlpha=1}
      else if(m.state==='ring'){ctx.strokeStyle=`rgba(255,80,80,${.4+pr*.5})`;ctx.lineWidth=3;ctx.beginPath();ctx.arc(px,py,TILE*(m.phase2?4.2:3.5),0,7);ctx.stroke();ctx.beginPath();ctx.arc(px,py,pr*TILE*(m.phase2?4.2:3.5),0,7);ctx.stroke();ctx.fillStyle=`rgba(255,60,60,${pr*.18})`;ctx.fill()}
      else{const len=(m.kind==='boss'?7:6)*TILE,wd=m.size*TILE*.55;ctx.save();ctx.translate(px,py);ctx.rotate(Math.atan2(m.dy,m.dx));ctx.fillStyle=`rgba(255,60,60,${.14+pr*.28})`;ctx.fillRect(0,-wd,len,wd*2);ctx.strokeStyle='rgba(255,100,100,.8)';ctx.lineWidth=1.5;ctx.strokeRect(0,-wd,len,wd*2);ctx.restore()}}}
  // --- rows: rocks + entities (depth sorted)
  const ents=monsters.slice();ents.push(P);ents.push(SMITH);ents.push(ALCH);ents.sort((a,b)=>a.y-b.y);let ei=0;
  for(let y=y0;y<=y1;y++){
    for(let x=x0;x<=x1;x++){const i=y*N+x,b=biomeMap[i],px=x*TILE-cx,py=y*TILE-cy,id=rockMap[i];
      if(id===99){drawWall(x,y,b,px,py)}
      else if(id===97){drawPool(x,y,b,px,py)}
      else if(id===98){}
      else if(id>=0){const rb=id%5,rt=Math.floor(id/5),frac=rockHp[i]/(ROCK_HP[rb]*ROCK_TIER_HP[rt]),sh=(P.shakeTile&&P.shakeTile.i===i&&P.shakeTile.t>0)?Math.sin(time*70)*2.2:0;const vi=rockVar[i]>=0?rockVar[i]:(hash(x*5,y*3)*8)|0,stg=frac<.34?3:(frac<.67?2:(frac<1?1:0));ctx.drawImage(stg?crackedSprite(rb,rt,vi,stg):rockSpr[rb][rt][vi],px+sh,py-8,TILE,TILE+12);if(rt===2)addLight(px+TILE/2,py+TILE*.4,TILE*.9,BIOMES[rb].glow,.22+.06*Math.sin(time*3+x+y));if(frac<1){ctx.fillStyle='rgba(0,0,0,.75)';ctx.fillRect(px+5,py-8,TILE-10,5);ctx.fillStyle='#8ff08f';ctx.fillRect(px+5,py-8,(TILE-10)*frac,5)}}
      else{const dh=hash(x*3+1,y*7+2),gv=decN(x*.09,y*.09);if(!TESTW&&dh>(gv>.5?.86:.972)&&Math.hypot(x-SP,y-SP)>8&&zoneMap[i]===0){const dv=(hash(x,y*9)*10)|0;ctx.drawImage(decorSpr[b][dv],px,py+TILE-TILE*1.9,TILE,TILE*1.9);
          if(DECOR_GLOW[b+':'+dv])addLight(px+TILE/2,py+TILE*.3,TILE*1.3,BIOMES[b].glow,.3+.1*Math.sin(time*5+x))}}
      if(lockedT(x,y)){ctx.fillStyle='rgba(50,0,24,.5)';ctx.fillRect(px,py,TILE+.6,TILE+.6);
        const edge=(nx,ny)=>nx>=0&&ny>=0&&nx<N&&ny<N&&!lockedT(nx,ny);const gl=.45+.25*Math.sin(time*3);ctx.fillStyle=`rgba(255,215,120,${gl})`;
        if(edge(x-1,y))ctx.fillRect(px,py,3,TILE);if(edge(x+1,y))ctx.fillRect(px+TILE-3,py,3,TILE);if(edge(x,y-1))ctx.fillRect(px,py,TILE,3);if(edge(x,y+1))ctx.fillRect(px,py+TILE-3,TILE,3)}
      if(tgt&&tgt.x===x&&tgt.y===y){ctx.strokeStyle=(tgt.far||tgt.weak)?'rgba(255,120,120,.9)':'rgba(255,240,170,.95)';ctx.lineWidth=2;ctx.setLineDash([6,4]);ctx.strokeRect(px+1,py+1,TILE-2,TILE-2);ctx.setLineDash([])}
    }
    if(y===SP-2)drawSmithy(cx,cy);
    while(ei<ents.length&&ents[ei].y<y+1){const e=ents[ei++];if(e===P)drawHero(P.x*TILE-cx,P.y*TILE-cy);else if(e.smith)drawSmith(e.x*TILE-cx,e.y*TILE-cy);else if(e.alch)drawAlch(e.x*TILE-cx,e.y*TILE-cy);else{const px=e.x*TILE-cx,py=e.y*TILE-cy;if(px>-120&&py>-120&&px<W+120&&py<H+120&&seenAt(e.x,e.y))drawMon(e,px,py)}}
  }
  while(ei<ents.length){const e=ents[ei++];if(e===P)drawHero(P.x*TILE-cx,P.y*TILE-cy);else if(e.smith)drawSmith(e.x*TILE-cx,e.y*TILE-cy);else if(e.alch)drawAlch(e.x*TILE-cx,e.y*TILE-cy);else if(seenAt(e.x,e.y))drawMon(e,e.x*TILE-cx,e.y*TILE-cy)}
  // projectiles
  for(const p of projs){const px=p.x*TILE-cx,py=p.y*TILE-cy;addLight(px,py,TILE*.9,p.c,.5);ctx.save();ctx.translate(px,py);ctx.fillStyle=p.c;ctx.shadowColor=p.c;ctx.shadowBlur=12;ctx.beginPath();ctx.arc(0,0,p.r*TILE,0,7);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,0,p.r*TILE*.45,0,7);ctx.fill();ctx.restore()}
  // sword arcs
  for(const s of slashes){const pr=1-s.t/s.max,px=s.x*TILE-cx,py=s.y*TILE-cy;ctx.save();ctx.translate(px,py);ctx.rotate(s.a);ctx.globalAlpha=Math.max(0,1-pr)*.9;
    ctx.strokeStyle=s.c;ctx.shadowColor=s.c;ctx.shadowBlur=14;ctx.lineWidth=7*(1-pr)+2;ctx.beginPath();ctx.arc(0,0,s.r*TILE*(.5+pr*.5),-(s.ha||1.1)+pr*.6,(s.ha||1.1));ctx.stroke();ctx.restore()}
  ctx.globalAlpha=1;ctx.shadowBlur=0;
  // particles
  for(const p of parts){ctx.globalAlpha=clamp(p.t/p.life*1.6,0,1);ctx.fillStyle=p.c;ctx.fillRect(p.x*TILE-cx-p.s/2,p.y*TILE-cy-p.s/2,p.s,p.s)}ctx.globalAlpha=1;
  // darkness
  const pb=biomeAt(clamp(Math.floor(P.x),0,N-1),clamp(Math.floor(P.y),0,N-1)),dark=BIOMES[pb].dark;
  const gr=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.2,W/2,H/2,Math.max(W,H)*.68);gr.addColorStop(0,'rgba(2,0,10,0)');gr.addColorStop(1,`rgba(2,0,12,${dark+.3})`);ctx.fillStyle=gr;ctx.fillRect(0,0,W,H);
  if(dark>.15){ctx.fillStyle=`rgba(4,2,16,${dark*.35})`;ctx.fillRect(0,0,W,H)}
  // additive lights
  ctx.globalCompositeOperation='lighter';
  addLight(P.x*TILE-cx,P.y*TILE-cy,TILE*4,'#ffe9b0',.16+dark*.3);
  for(const[lx,ly,lr,lc,la]of lights){const g=glowSpr(lc);ctx.globalAlpha=clamp(la,0,1);ctx.drawImage(g,lx-lr,ly-lr,lr*2,lr*2)}
  ctx.globalAlpha=1;
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*N+x,v=BIOMES[biomeMap[i]].lvl>P.lvl?0:vis[i];if(v>=.995)continue;ctx.fillStyle=v<=.005?'#000':`rgba(0,0,0,${(1-v).toFixed(3)})`;ctx.fillRect(x*TILE-cx-.5,y*TILE-cy-.5,TILE+1,TILE+1)}
  {const gl=.35+.25*Math.sin(time*3);ctx.fillStyle=`rgba(255,215,120,${gl})`;for(let y=Math.max(1,y0);y<=Math.min(N-2,y1);y++)for(let x=Math.max(1,x0);x<=Math.min(N-2,x1);x++){const i=y*N+x;if(BIOMES[biomeMap[i]].lvl>P.lvl||vis[i]<.5)continue;const px=x*TILE-cx,py=y*TILE-cy;
    if(lockedT(x-1,y))ctx.fillRect(px,py,3,TILE);if(lockedT(x+1,y))ctx.fillRect(px+TILE-3,py,3,TILE);if(lockedT(x,y-1))ctx.fillRect(px,py,TILE,3);if(lockedT(x,y+1))ctx.fillRect(px,py+TILE-3,TILE,3)}}
  ctx.globalCompositeOperation='lighter';
  // ambient motes
  const A=BIOMES[pb].amb;for(const a of amb){let x,y,s=1.4*a.z,col='#fff',al=.5;
    const t=time*a.z;
    if(A==='pollen'){x=(a.x*W+Math.sin(t+a.p)*30+t*8)%W;y=(a.y*H+Math.cos(t*.7+a.p)*20)%H;col='#ffeaa0';al=.4+.4*Math.sin(t*2+a.p)}
    else if(A==='snow'){x=(a.x*W+Math.sin(t+a.p)*25+t*14)%W;y=(a.y*H+t*40)%H;s=1.8*a.z;col='#fff';al=.7}
    else if(A==='dust'){x=(a.x*W+t*70)%W;y=(a.y*H+Math.sin(t+a.p)*10)%H;col='#ffd890';al=.3}
    else if(A==='ember'){x=(a.x*W+Math.sin(t*2+a.p)*20)%W;y=H-((a.y*H+t*50)%H);col='#ff8a30';al=.7*(1-y/H*.4)}
    else{x=(a.x*W+Math.sin(t*1.4+a.p)*30)%W;y=H-((a.y*H+t*26)%H);col='#9ad8ff';al=.55;s=2.2*a.z}
    ctx.globalAlpha=clamp(al,0,1);ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,s,0,7);ctx.fill()}
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
  drawTestLabels(cx,cy);
  // floating text
  ctx.textAlign='center';ctx.textBaseline='middle';
  for(const f of floats){if(f.loot){drawLoot(f,cx,cy);continue}ctx.globalAlpha=Math.min(1,f.t*2);const fx=f.x*TILE-cx,fy=f.y*TILE-cy-(f.life-f.t)*30;ctx.font=`800 ${f.text.length>8?14:17}px Inter,"Segoe UI",sans-serif`;
    ctx.lineWidth=4;ctx.strokeStyle='#000';ctx.strokeText(f.text,fx,fy);ctx.fillStyle=f.c;ctx.fillText(f.text,fx,fy)}ctx.globalAlpha=1;
  if(tgt&&tgt.id!==undefined&&seenAt(tgt.x+.5,tgt.y+.5)){const rb=tgt.id%5,rt=Math.floor(tgt.id/5),need=ROCK_REQ[rb][rt],ok=P.pick>=need,l1=`${TIER_NAME[rt]} rock \u00b7 Tier ${rt+1}`,l2=ok?'You can break this':`Needs ${PICKS[need].name}`;
    ctx.save();ctx.font='600 12px Inter,"Segoe UI",sans-serif';const w2=Math.max(ctx.measureText(l1).width,ctx.measureText(l2).width)+22,tx2=clamp(mouse.x+16,6,W-w2-6),ty2=clamp(mouse.y+16,6,H-50);
    ctx.fillStyle='rgba(14,11,22,.93)';ctx.strokeStyle=ok?'#6df08a':'#ff7a7a';ctx.lineWidth=1.2;ctx.beginPath();ctx.roundRect(tx2,ty2,w2,42,6);ctx.fill();ctx.stroke();
    ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillStyle='#f4efe2';ctx.fillText(l1,tx2+11,ty2+14);ctx.fillStyle=ok?'#9dffb0':'#ff9a9a';ctx.fillText(l2,tx2+11,ty2+29);ctx.restore();ctx.textAlign='center';ctx.textBaseline='middle'}  if(flashT>0){ctx.globalAlpha=clamp(flashT*.55,0,.5);ctx.fillStyle=flashC;ctx.fillRect(0,0,W,H);ctx.globalAlpha=1}
  if(P.hp<maxHp()*.3){ctx.fillStyle=`rgba(180,0,20,${.12+.06*Math.sin(time*6)})`;ctx.fillRect(0,0,W,H)}
}
function drawLoot(f,cx,cy){
  const L=f.loot,age=f.life-f.t,al=clamp(Math.min(f.t*3,age*7+.15),0,1),fx=f.x*TILE-cx,fy=f.y*TILE-cy-age*24-20;
  ctx.save();ctx.globalAlpha=al;ctx.textAlign='left';ctx.textBaseline='middle';
  ctx.font='600 13px Inter,"Segoe UI",sans-serif';const t1=`${L.name}  \u00d7${L.qty}`,w=Math.max(ctx.measureText(t1).width,64)+40,h=36,x=fx-w/2,y=fy-h/2;
  ctx.shadowColor='rgba(0,0,0,.6)';ctx.shadowBlur=10;ctx.fillStyle='rgba(14,11,22,.92)';ctx.beginPath();ctx.roundRect(x,y,w,h,8);ctx.fill();ctx.shadowBlur=0;
  ctx.strokeStyle=L.col;ctx.lineWidth=L.big?2:1.2;ctx.stroke();
  const gx=x+19,gy=fy;ctx.fillStyle=L.ore;ctx.shadowColor=L.ore;ctx.shadowBlur=L.big?12:6;ctx.beginPath();ctx.moveTo(gx,gy-9);ctx.lineTo(gx+7,gy-2);ctx.lineTo(gx+4,gy+8);ctx.lineTo(gx-4,gy+8);ctx.lineTo(gx-7,gy-2);ctx.closePath();ctx.fill();ctx.shadowBlur=0;
  ctx.strokeStyle='rgba(0,0,0,.5)';ctx.lineWidth=1;ctx.stroke();ctx.fillStyle='rgba(255,255,255,.6)';ctx.beginPath();ctx.moveTo(gx,gy-9);ctx.lineTo(gx+7,gy-2);ctx.lineTo(gx,gy-1);ctx.closePath();ctx.fill();
  ctx.fillStyle='#f4efe2';ctx.fillText(t1,x+34,fy-6);
  ctx.font='700 10px Inter,"Segoe UI",sans-serif';ctx.fillStyle=L.col;ctx.fillText(L.rar.toUpperCase(),x+34,fy+8);
  ctx.restore();ctx.textAlign='center';ctx.textBaseline='middle';
}
// ---- damage cracks: drawn INTO a copy of the rock sprite with source-atop, so they can never leave the rock
const crackCache={};
function crackedSprite(b,tier,v,stage){
  const key=b+'|'+tier+'|'+v+'|'+stage;if(crackCache[key])return crackCache[key];
  const src=rockSpr[b][tier][v],c=document.createElement('canvas');c.width=src.width;c.height=src.height;
  const g=c.getContext('2d');g.drawImage(src,0,0);g.globalCompositeOperation='source-atop';g.scale(2,2);
  const r=mulberry(b*977+tier*131+v*17+7),BY=TILE+12-9,cx=22,cy=BY-15,n=2+stage*2;
  g.lineJoin='round';g.lineCap='round';
  const bolt=(x,y,a,segs,w)=>{
    const pts=[[x,y]];
    for(let k=0;k<segs;k++){a+=(r()-.5)*1.15;const l=3.5+r()*4.5;x+=Math.cos(a)*l;y+=Math.sin(a)*l*.9;y=Math.min(y,BY-6);pts.push([x,y]);
      if(r()<.38&&k>0)bolt(x,y,a+(r()<.5?-1:1)*(.7+r()*.5),2,w*.7)}
    g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)g.lineTo(pts[i][0],pts[i][1]);
    g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=w+1.3;g.stroke();
    g.strokeStyle='rgba(8,5,14,.9)';g.lineWidth=w;g.stroke();
  };
  for(let i=0;i<n;i++)bolt(cx+(r()-.5)*7,cy+(r()-.5)*7,(i/n)*6.283+(r()-.5)*.7,3+stage,1.5);
  g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.ellipse(cx,cy,3+stage*2,2.4+stage,0,0,7);g.fill();
  return crackCache[key]=c;
}
// ---- ground obstacles: ponds, ice, lava, soul pools
function drawPool(x,y,b,px,py){
  const at=(dx,dy)=>rockMap[(y+dy)*N+x+dx]===97,Nn=at(0,-1),S=at(0,1),Wn=at(-1,0),E=at(1,0),R=TILE*.46;
  const rad=[(!Nn&&!Wn)?R:0,(!Nn&&!E)?R:0,(!S&&!E)?R:0,(!S&&!Wn)?R:0];
  const bank=['#5a4a30','#dfeefa','#d8bf84','#2c1612','#241a40'][b];
  ctx.fillStyle=bank;
  if(!Wn)ctx.fillRect(px-4,py+(Nn?0:3),5,TILE-(Nn?0:3)-(S?0:3));if(!E)ctx.fillRect(px+TILE-1,py+(Nn?0:3),5,TILE-(Nn?0:3)-(S?0:3));
  if(!Nn)ctx.fillRect(px+(Wn?0:3),py-4,TILE-(Wn?0:3)-(E?0:3),5);if(!S)ctx.fillRect(px+(Wn?0:3),py+TILE-1,TILE-(Wn?0:3)-(E?0:3),5);
  ctx.save();ctx.beginPath();ctx.roundRect(px,py,TILE+.6,TILE+.6,rad);ctx.clip();
  const t=time,h=hash(x*3,y*7);
  if(b===3){ // lava pool
    const lg=ctx.createLinearGradient(px,py,px+TILE,py+TILE);lg.addColorStop(0,'#ffd060');lg.addColorStop(.45,'#ff6a1a');lg.addColorStop(1,'#d23a0a');ctx.fillStyle=lg;ctx.fillRect(px,py,TILE+1,TILE+1);
    for(let k=0;k<3;k++){const yy=py+6+k*14+Math.sin(t*1.1+x*1.3+k*2+h*6)*4;ctx.strokeStyle=`rgba(255,${200-k*30},80,.55)`;ctx.lineWidth=3.2;ctx.beginPath();ctx.moveTo(px-2,yy);ctx.bezierCurveTo(px+TILE*.3,yy-6,px+TILE*.7,yy+6,px+TILE+2,yy);ctx.stroke()}
    for(let k=0;k<2;k++){const cx2=px+8+hash(x+k*3,y*5)*(TILE-16),cy2=py+8+hash(x*5,y+k*3)*(TILE-16),rr=7+hash(x+k,y+k)*5,dr=Math.sin(t*.4+k*3+x)*2;
      ctx.save();ctx.translate(cx2+dr,cy2);ctx.rotate(hash(x,y*(k+1)+1)*3);ctx.fillStyle='#3a1812';ctx.strokeStyle='rgba(255,200,90,.9)';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(-rr,-rr*.3);ctx.lineTo(-rr*.3,-rr*.8);ctx.lineTo(rr*.8,-rr*.5);ctx.lineTo(rr,rr*.4);ctx.lineTo(0,rr*.8);ctx.lineTo(-rr*.8,rr*.5);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()}
    const bp=(t*.7+h)%1;ctx.strokeStyle=`rgba(255,240,170,${(1-bp)*.9})`;ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(px+10+h*22,py+12+h*14,bp*8,0,7);ctx.stroke();
    addLight(px+TILE/2,py+TILE/2,TILE*1.5,'#ff6a1a',.5+.1*Math.sin(t*3+x));
  }else if(b===4){ // soul pool
    const sg=ctx.createRadialGradient(px+TILE/2,py+TILE/2,2,px+TILE/2,py+TILE/2,TILE*.8);sg.addColorStop(0,'#6a3aba');sg.addColorStop(1,'#1c0f3a');ctx.fillStyle=sg;ctx.fillRect(px,py,TILE+1,TILE+1);
    ctx.strokeStyle='rgba(190,150,255,.55)';ctx.lineWidth=1.5;for(let k=0;k<2;k++){ctx.beginPath();ctx.arc(px+TILE/2,py+TILE/2,7+k*8,t*(1.2+k*.5)+h*6,t*(1.2+k*.5)+h*6+2.4);ctx.stroke()}
    const wy=((t*.5+h)%1);ctx.fillStyle=`rgba(210,190,255,${(1-wy)*.8})`;ctx.beginPath();ctx.arc(px+12+h*18,py+TILE-wy*TILE,2+(1-wy)*2,0,7);ctx.fill();
    addLight(px+TILE/2,py+TILE/2,TILE*1.4,'#9a6bff',.4);
  }else if(b===1){ // ice
    const ig=ctx.createLinearGradient(px,py,px+TILE,py+TILE);ig.addColorStop(0,'#bfe6ff');ig.addColorStop(.5,'#8fc8ee');ig.addColorStop(1,'#5a9ac8');ctx.fillStyle=ig;ctx.fillRect(px,py,TILE+1,TILE+1);
    ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=1.2;ctx.beginPath();let cx2=px+hash(x,y)*TILE*.5,cy2=py+hash(x*2,y)*TILE;ctx.moveTo(cx2,cy2);for(let k=0;k<4;k++){cx2+=6+hash(x+k,y*3)*8;cy2+=(hash(x*3,y+k)-.5)*14;ctx.lineTo(cx2,cy2)}ctx.stroke();
    ctx.strokeStyle='rgba(40,90,140,.4)';ctx.beginPath();ctx.moveTo(px+4,py+TILE*.7);ctx.lineTo(px+TILE*.5,py+TILE*.55);ctx.lineTo(px+TILE-4,py+TILE*.8);ctx.stroke();
    const gl=Math.sin(t*2+x*1.3+y)*.5+.5;if(gl>.8){ctx.fillStyle='rgba(255,255,255,.9)';ctx.fillRect(px+8+h*20,py+8+h*14,2.5,2.5)}
  }else{ // pond / oasis
    const col=b===2?['#2a9db0','#146a84']:['#3a86c8','#1e4f94'];
    const wg=ctx.createLinearGradient(px,py,px,py+TILE);wg.addColorStop(0,col[0]);wg.addColorStop(1,col[1]);ctx.fillStyle=wg;ctx.fillRect(px,py,TILE+1,TILE+1);
    ctx.fillStyle='rgba(180,235,255,.28)';if(!Wn)ctx.fillRect(px,py,7,TILE);if(!E)ctx.fillRect(px+TILE-7,py,7,TILE);if(!Nn)ctx.fillRect(px,py,TILE,7);if(!S)ctx.fillRect(px,py+TILE-7,TILE,7);
    ctx.strokeStyle='rgba(255,255,255,.4)';ctx.lineWidth=1.3;for(let k=0;k<2;k++){const yy=py+11+k*17+Math.sin(t*1.5+x*1.7+y*2.3+k*2)*2.5;ctx.beginPath();ctx.moveTo(px+5,yy);ctx.quadraticCurveTo(px+TILE/2,yy-3.5,px+TILE-5,yy);ctx.stroke()}
    const tw=Math.sin(t*3+x*5+y*3)*.5+.5;if(tw>.75&&h>.4){ctx.fillStyle='rgba(255,255,255,.95)';ctx.fillRect(px+6+h*26,py+7+h*20,2.4,2.4)}
    if(b===0&&h>.8){ctx.fillStyle='#4f9a44';ctx.beginPath();ctx.ellipse(px+TILE*.55,py+TILE*.5,7,4.6,.3,0,7);ctx.fill();ctx.fillStyle='#ffe0f0';ctx.beginPath();ctx.arc(px+TILE*.55,py+TILE*.5,2.2,0,7);ctx.fill()}
  }
  ctx.restore();
}

// ---- lava veins: glowing fissures that connect across tile borders (edge-matched, so they form real networks)
const lvH=(x,y)=>x>=0&&y>=0&&x<N-1&&y<N&&biomeMap[y*N+x]===3&&biomeMap[y*N+x+1]===3&&rockMap[y*N+x]!==97&&rockMap[y*N+x+1]!==97&&hash(x*7+1,y*13+5)<.27;
const lvV=(x,y)=>x>=0&&y>=0&&x<N&&y<N-1&&biomeMap[y*N+x]===3&&biomeMap[(y+1)*N+x]===3&&rockMap[y*N+x]!==97&&rockMap[(y+1)*N+x]!==97&&hash(x*11+3,y*5+9)<.27;
function drawLavaVeins(x,y,px,py){
  const E=lvH(x,y),Wn=lvH(x-1,y),S=lvV(x,y),Nn=lvV(x,y-1);
  const deg=(E?1:0)+(Wn?1:0)+(S?1:0)+(Nn?1:0);if(!deg)return;
  const cx=px+TILE*(.32+.36*hash(x*3,y*7)),cy=py+TILE*(.32+.36*hash(y*5,x*9));
  const pts=[],ph=(ex,ey)=>.25+.5*hash(ex*7+2,ey*13+6),pv=(ex,ey)=>.25+.5*hash(ex*11+4,ey*5+10);
  if(E)pts.push([px+TILE,py+TILE*ph(x,y)]);
  if(Wn)pts.push([px,py+TILE*ph(x-1,y)]);
  if(S)pts.push([px+TILE*pv(x,y),py+TILE]);
  if(Nn)pts.push([px+TILE*pv(x,y-1),py]);
  const pulse=.78+.22*Math.sin(time*1.6+x*.7+y*.5);
  const path=()=>{ctx.beginPath();for(const p of pts){const mx=(p[0]+cx)/2+(hash(x+p[0]|0,y)-.5)*8,my=(p[1]+cy)/2+(hash(x,y+p[1]|0)-.5)*8;ctx.moveTo(p[0],p[1]);ctx.quadraticCurveTo(mx,my,cx,cy)}};
  ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
  path();ctx.strokeStyle=`rgba(255,80,20,${.16*pulse})`;ctx.lineWidth=13;ctx.stroke();
  path();ctx.strokeStyle=`rgba(255,110,25,${.85*pulse})`;ctx.lineWidth=4.6;ctx.stroke();
  path();ctx.strokeStyle=`rgba(255,226,130,${pulse})`;ctx.lineWidth=1.8;ctx.stroke();
  if(deg>=2)addLight(cx,cy,TILE*1.1,'#ff6a1a',.2*pulse);
  ctx.restore();
}

// ---- entity drawing
const E=(g,x,y,rx,ry,f,rot=0)=>{g.fillStyle=f;g.beginPath();g.ellipse(x,y,rx,ry,rot,0,7);g.fill()};
const PL=(g,pts,f)=>{g.fillStyle=f;g.beginPath();g.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.closePath();g.fill()};
const LG=(g,y0,y1,c0,c1)=>{const q=g.createLinearGradient(0,y0,0,y1);q.addColorStop(0,c0);q.addColorStop(1,c1);return q};
function drawHero(px,py){
  const g=ctx,mv=(keys.w||keys.a||keys.s||keys.d||keys.arrowup||keys.arrowdown||keys.arrowleft||keys.arrowright),t=time*(mv?12:2.5),bob=mv?Math.abs(Math.sin(t))*2.4:Math.sin(t)*.8;
  g.save();g.translate(px,py);
  g.fillStyle='rgba(0,0,0,.38)';g.beginPath();g.ellipse(0,15,13,5,0,0,7);g.fill();
  if(P.dashT>0){g.globalAlpha=.5}else if(P.hurtCd>0&&Math.floor(time*20)%2)g.globalAlpha=.4;
  g.scale(P.face,1);g.translate(0,-bob);
  // cape
  g.fillStyle=LG(g,-8,20,'#d23a4e','#6b0f22');g.beginPath();g.moveTo(-6,-6);g.quadraticCurveTo(-18-(mv?4:0)+Math.sin(t*.8)*2,6,-13+Math.sin(t)*2,19);g.lineTo(2,16);g.lineTo(3,-4);g.closePath();g.fill();
  // legs
  g.fillStyle='#4a3020';g.fillRect(-6,8,5,8+(mv?Math.sin(t)*2:0));g.fillRect(1,8,5,8-(mv?Math.sin(t)*2:0));g.fillStyle='#2a1a10';g.fillRect(-7,14+(mv?Math.sin(t)*2:0),7,3);g.fillRect(0,14-(mv?Math.sin(t)*2:0),7,3);
  // tunic
  g.fillStyle=LG(g,-8,12,'#4f8cf0','#1f3f90');g.beginPath();g.roundRect(-8,-8,16,19,4);g.fill();g.strokeStyle='#000';g.lineWidth=1;g.stroke();
  g.fillStyle='#e0b94f';g.fillRect(-8,3,16,3);g.fillRect(-1,-8,2,11);
  // head
  E(g,0,-14,7.5,8,'#e7b790');g.fillStyle='#4a2a14';g.beginPath();g.arc(0,-17,8,Math.PI,0);g.fill();g.fillRect(-8,-17,3,6);
  g.fillStyle='#1a1008';g.fillRect(1,-14,2,3);
  // iron helm
  g.fillStyle=LG(g,-26,-14,'#b8bcc8','#5a606c');g.beginPath();g.arc(0,-17,8.4,Math.PI,0);g.fill();g.fillRect(-8.4,-18,16.8,3);g.strokeStyle='#000';g.lineWidth=1;g.stroke();PL(g,[-1.5,-25,0,-31,1.5,-25],'#8a2a22');
  // arm + tool
  const sw=P.swing>0?1-P.swing/.22:0,ang=P.swing>0?-1.2+sw*2.4:-.4;
  g.save();g.translate(5,-3);let aim=P.swing>0?P.aim:0;if(P.face<0)aim=Math.PI-aim;g.rotate(P.swing>0?aim-1.2+sw*2.2:.2);
  g.strokeStyle='#e7b790';g.lineWidth=4;g.beginPath();g.moveTo(0,0);g.lineTo(9,0);g.stroke();
  g.strokeStyle='#7a4f26';g.lineWidth=3.2;g.beginPath();g.moveTo(8,0);g.lineTo(26,0);g.stroke();
  g.strokeStyle='#e8f0ff';g.shadowColor='#7fd0ff';g.shadowBlur=P.swing>0?12:5;g.lineWidth=4;g.beginPath();g.moveTo(24,-9);g.quadraticCurveTo(32,0,24,9);g.stroke();g.shadowBlur=0;
  g.restore();
  g.restore();
}
const ORC={
 grunt:{skin:'#5f9140',skinHi:'#86b862',armor:'#6a4a2a',armorHi:'#92683a',weapon:'axe',mohawk:'#2a1a10'},
 berserker:{skin:'#79973a',skinHi:'#a0bd5c',weapon:'cleaver',mohawk:'#b02222',spikes:true,eye:'#ff3030'},
 brute:{skin:'#587a3a',skinHi:'#7c9f58',armor:'#3e3e48',armorHi:'#6a6a7a',helm:true,spikes:true,weapon:'club',clubCol:'#3a2a1a'},
 revenant:{skin:'#5f8a80',skinHi:'#8fb8aa',armor:'#243434',armorHi:'#486a62',helm:true,weapon:'cleaver',eye:'#4dffd0',glow:true},
 troll:{skin:'#7f95ab',skinHi:'#b4cde2',weapon:'club',clubCol:'#9ad4f0',beard:true,eye:'#8ff0ff',glow:true},
 warchief:{skin:'#3f7230',skinHi:'#639c4c',armor:'#4a1a14',armorHi:'#8a3024',helm:true,horns:true,spikes:true,weapon:'axe',beard:true,eye:'#ffd24a',glow:true},
 smith:{skin:'#5f9140',skinHi:'#86b862',apron:true,weapon:'hammer',beard:true,eye:'#ffd24a'},
};
const DRAGON={
 icewyrm:{c1:'#9ad4f0',c2:'#3a6a9a',belly:'#e0f4ff',wing:'#7ab0d8',horn:'#eaf6ff',eye:'#ff5a5a',fire:'#8ff0ff'},
 whelp:{c1:'#e0402a',c2:'#7a1410',belly:'#ffc860',wing:'#a02a1a',horn:'#f0e0c0',eye:'#ffe85a',fire:'#ff7a2a'},
 shadowwyrm:{c1:'#5a3a8a',c2:'#1a0e30',belly:'#8a6ad0',wing:'#3a2468',horn:'#cfc0ff',eye:'#ff6adf',fire:'#c28bff'},
 rimefang:{c1:'#a8dcf4',c2:'#3a6a9a',belly:'#e8f8ff',wing:'#7ab0d8',horn:'#ffffff',eye:'#ff4a4a',fire:'#8ff0ff',crest:true},
 ignis:{c1:'#d8301e',c2:'#6a0e0a',belly:'#ffb850',wing:'#8a1a14',horn:'#f0dcb0',eye:'#ffe85a',fire:'#ff7a2a',crest:true},
 bonedragon:{c1:'#e6dfc8',c2:'#8a8068',belly:'#cfc6a8',wing:'#4a3a68',horn:'#f6f0dc',eye:'#9a6bff',fire:'#9a6bff',bony:true,crest:true},
};
function drawOrc(g,m,o,K,a,prog,idle){
  const wl=idle?0:Math.sin(a*8)*2;
  g.fillStyle=K('#3a2a1c');g.fillRect(-7,6,5,10+wl);g.fillRect(2,6,5,10-wl);
  g.fillStyle=K('#1c1410');g.fillRect(-8,14+wl,7,3);g.fillRect(1,14-wl,7,3);
  E(g,0,-1,11,12.5,K(LG(g,-13,12,o.skinHi,o.skin)));
  if(o.armor){PL(g,[-10,-9,10,-9,8,9,-8,9],K(LG(g,-9,9,o.armorHi,o.armor)));g.strokeStyle='#000';g.lineWidth=1;g.stroke();g.fillStyle='rgba(255,255,255,.3)';g.fillRect(-1,-9,2,18);g.fillStyle=K('#caa24a');g.fillRect(-7,-5,2,2);g.fillRect(5,-5,2,2)}
  if(o.apron){PL(g,[-8,-8,8,-8,9,13,-9,13],K('#5a3a22'));g.strokeStyle='#000';g.lineWidth=1;g.stroke();g.fillStyle='rgba(0,0,0,.25)';g.fillRect(-6,0,12,2)}
  E(g,-11,-8,5.5,4.5,K(o.armor?o.armorHi:o.skin));E(g,11,-8,5.5,4.5,K(o.armor?o.armorHi:o.skin));
  if(o.spikes){for(const x of[-12,12])PL(g,[x-2,-11,x,-19,x+2,-11],K('#c8c8d0'))}
  E(g,0,-15.5,8.5,9,K(LG(g,-24,-6,o.skinHi,o.skin)));
  g.fillStyle=K('#2a1c14');g.fillRect(-6.5,-19.5,13,2.4);
  g.fillStyle=o.eye||'#ff4a2a';g.shadowColor=o.eye||'#ff4a2a';g.shadowBlur=o.glow?9:3;g.fillRect(-4.5,-17,3,2.4);g.fillRect(1.5,-17,3,2.4);g.shadowBlur=0;
  E(g,0,-12.5,2.6,2,K(o.skin));PL(g,[-5,-10,-7,-17,-3.5,-10],K('#f2ecd8'));PL(g,[5,-10,7,-17,3.5,-10],K('#f2ecd8'));
  if(o.helm){g.fillStyle=K(LG(g,-28,-16,o.armorHi,o.armor));g.beginPath();g.arc(0,-17,9,Math.PI,0);g.fill();g.fillRect(-9.2,-18,18.4,2.4);g.strokeStyle='#000';g.lineWidth=1;g.stroke();
    if(o.horns){PL(g,[-8,-21,-17,-34,-4,-25],K('#e8e0c8'));PL(g,[8,-21,17,-34,4,-25],K('#e8e0c8'))}}
  else if(o.mohawk){PL(g,[-3.5,-23,0,-32,3.5,-23],K(o.mohawk))}
  if(o.beard){PL(g,[-6,-11,0,-3,6,-11,3,-9,-3,-9],K('#3a2a1c'))}
  g.strokeStyle=K(o.skin);g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(-9,-4);g.lineTo(-14,5);g.stroke();
  g.save();g.translate(9,-3);
  const rot=o.weapon==='hammer'?-.9+Math.sin(time*7)*1.1:-.4-prog*1.7+(m.state==='recover'?2.0:0);g.rotate(rot);
  g.strokeStyle=K(o.skin);g.lineWidth=5;g.beginPath();g.moveTo(0,0);g.lineTo(8,0);g.stroke();
  const wp=o.weapon;
  if(wp==='axe'){g.fillStyle=K('#5a3a1a');g.fillRect(6,-2,24,4);PL(g,[24,-12,37,-8,37,8,24,12,28,0],K('#c8ccd4'));g.strokeStyle='#000';g.lineWidth=1;g.stroke()}
  else if(wp==='club'){PL(g,[6,-2.5,26,-5,28,5,6,2.5],K('#6b4524'));E(g,28,0,8,7.5,K(o.clubCol||'#5a3a1a'));for(let i=0;i<4;i++)PL(g,[24+i*3.5,-6,26+i*3.5,-11,28+i*3.5,-6],K('#d0d0d8'))}
  else if(wp==='cleaver'){g.fillStyle=K('#4a3018');g.fillRect(6,-2,8,4);PL(g,[14,-6,40,-9,42,3,14,6],K(LG(g,-9,6,'#e0e4ec','#7a808c')));g.strokeStyle='#000';g.lineWidth=1;g.stroke();
    if(o.glow){g.strokeStyle=o.eye;g.shadowColor=o.eye;g.shadowBlur=8;g.beginPath();g.moveTo(16,0);g.lineTo(38,-2);g.stroke();g.shadowBlur=0}}
  else if(wp==='hammer'){g.fillStyle='#6b4524';g.fillRect(6,-2,22,4);g.fillStyle=K(LG(g,-9,9,'#b0b6c4','#6a707c'));g.beginPath();g.roundRect(24,-9,14,18,2);g.fill();g.strokeStyle='#000';g.lineWidth=1;g.stroke()}
  g.restore();
}
function drawDragon(g,m,o,K,a,prog){
  const f=Math.sin(a*(o.bony?6:9)),fire=(m.state==='windup'||m.state==='ring')?prog:(m.state==='act'?1:0),tw=Math.sin(a*4)*4;
  g.lineCap='round';g.strokeStyle=K(o.c2);g.lineWidth=8;g.beginPath();g.moveTo(-8,4);g.quadraticCurveTo(-24,10+tw,-36,-2+tw*1.4);g.stroke();
  g.strokeStyle=K(o.c1);g.lineWidth=4;g.stroke();
  PL(g,[-36,-2+tw*1.4,-45,-10+tw*1.4,-42,0+tw*1.4,-45,7+tw*1.4],K(o.horn));
  const wing=(sx,al)=>{g.globalAlpha=al;PL(g,[sx,-6,sx-20,-26-f*10,sx-12,-12,sx-28,-13-f*7,sx-10,-4],K(o.wing));g.strokeStyle=K(o.c2);g.lineWidth=1.6;g.beginPath();g.moveTo(sx,-6);g.lineTo(sx-20,-26-f*10);g.moveTo(sx,-6);g.lineTo(sx-28,-13-f*7);g.stroke();g.globalAlpha=1};
  wing(3,.7);
  g.strokeStyle=K(o.c2);g.lineWidth=5;g.beginPath();g.moveTo(-6,8);g.lineTo(-8,15+Math.sin(a*8)*1.5);g.moveTo(8,8);g.lineTo(10,15-Math.sin(a*8)*1.5);g.stroke();
  E(g,0,2,14,10,K(LG(g,-8,12,o.c1,o.c2)));E(g,3,6,10,4.5,K(o.belly));
  if(o.bony){g.strokeStyle='rgba(30,20,50,.7)';g.lineWidth=1.4;for(let i=-3;i<=3;i++){g.beginPath();g.moveTo(i*3.4,-6);g.quadraticCurveTo(i*3.4+2,2,i*3.4,9);g.stroke()}}
  if(o.crest){for(let i=0;i<6;i++)PL(g,[-12+i*5,-8,-10+i*5,-15-(i%2)*2,-8+i*5,-8],K(o.horn))}
  g.strokeStyle=K(o.c1);g.lineWidth=8;g.beginPath();g.moveTo(8,-2);g.quadraticCurveTo(16,-8,20,-14);g.stroke();
  g.save();g.translate(24,-15+Math.sin(a*3));g.rotate(-.1-fire*.25);
  E(g,0,0,9,5.5,K(LG(g,-6,6,o.c1,o.c2)));
  const jo=fire*5+(m.state==='act'?3:0);PL(g,[-2,3,10,3+jo,10,5+jo,-2,5],K(o.c2));E(g,8,-1,5,3,K(o.c1));
  PL(g,[-4,-4,-15,-10,-6,-1],K(o.horn));PL(g,[-1,-5,-10,-15,-1,-2],K(o.horn));
  for(let i=0;i<3;i++)PL(g,[3+i*2.5,2.5,4+i*2.5,5+jo*.5,5+i*2.5,2.5],'#fff');
  g.fillStyle=o.eye;g.shadowColor=o.eye;g.shadowBlur=8;g.beginPath();g.ellipse(2,-2,2.4,1.6,0,0,7);g.fill();g.shadowBlur=0;
  if(fire>0&&m.boss&&m.state==='ring'){g.shadowColor=o.fire;g.shadowBlur=18;E(g,12,2,3+fire*7,3+fire*7,o.fire);E(g,12,2,1.5+fire*3,1.5+fire*3,'#fff');g.shadowBlur=0}
  g.restore();
  wing(-3,1);
}
function drawMon(m,px,py){
  const g=ctx,F=m.flash>0,K=c=>F?'#fff':c,a=m.anim,sz=m.size;
  const prog=(m.state==='windup'||m.state==='ring')?1-clamp(m.t/m.tw,0,1):0;
  g.save();g.translate(px,py);
  if(m.elite){const ac=({Swift:'#58d8ff',Brutal:'#ff4a3a',Armored:'#c0c8d8'})[m.af]||PROJ_COL[m.b],ag=g.createRadialGradient(0,0,4,0,0,32*sz);ag.addColorStop(0,ac);ag.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=.34+.1*Math.sin(time*4);g.fillStyle=ag;g.beginPath();g.arc(0,0,32*sz,0,7);g.fill();g.globalAlpha=.8;g.strokeStyle=ac;g.lineWidth=2;g.setLineDash([6,6]);g.beginPath();g.arc(0,12*sz,18*sz,time*1.5,time*1.5+6.283);g.stroke();g.setLineDash([]);g.globalAlpha=1}
  g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(0,14*sz,13*sz,5*sz,0,0,7);g.fill();
  const bob=Math.sin(a*6)*1.6*sz*(m.state==='act'?0:1);g.translate(0,bob);
  if(m.state==='act')g.translate(Math.sin(a*60)*.6,0);
  g.scale(sz*m.face,sz);
  const body=()=>{switch(m.id){
  case 'grunt':case 'berserker':case 'brute':case 'revenant':case 'troll':drawOrc(g,m,ORC[m.id],K,a,prog);break;
  case 'warchief':{g.strokeStyle='#4a3018';g.lineWidth=3;g.beginPath();g.moveTo(-9,12);g.lineTo(-9,-42);g.stroke();PL(g,[-9,-42,-30,-38+Math.sin(a*5)*2,-26,-30,-30,-22+Math.sin(a*5)*2,-9,-24],K('#a01e18'));
    g.fillStyle='#e8e0c0';g.beginPath();g.arc(-20,-31,3.5,0,7);g.fill();g.fillStyle='#300';g.fillRect(-22,-32,1.6,2);g.fillRect(-19,-32,1.6,2);
    drawOrc(g,m,ORC.warchief,K,a,prog);break}
  case 'goblin':{const wl=Math.sin(a*9)*2;g.fillStyle=K('#4a3418');g.fillRect(-4,8,3,7+wl);g.fillRect(1,8,3,7-wl);
    E(g,0,2,7,9,K(LG(g,-6,10,'#8abf3a','#4a7a1e')));PL(g,[-6,-2,6,-2,5,8,-5,8],K('#6a4a2a'));
    PL(g,[-6,-9,-17,-14,-7,-5],K('#7fb034'));PL(g,[6,-9,17,-14,7,-5],K('#7fb034'));
    E(g,0,-9,6.5,6.5,K('#8abf3a'));g.fillStyle='#ffe85a';g.fillRect(-4,-11,2.6,2.6);g.fillRect(1.4,-11,2.6,2.6);g.fillStyle='#1a0e00';g.fillRect(-3.4,-10.6,1.2,1.8);g.fillRect(2,-10.6,1.2,1.8);
    PL(g,[-1,-7,0,-3,1,-7],K('#f2ecd8'));PL(g,[-7,-12,0,-20,7,-12],K('#5a3a22'));
    g.save();g.translate(7,0);g.rotate(-.5-prog*1.6+(m.state==='recover'?1.8:0));g.fillStyle=K('#4a3018');g.fillRect(0,-1.5,6,3);PL(g,[6,-3,20,0,6,3],K('#d8dce6'));g.restore();break}
  case 'warg':{const rn=Math.sin(a*14)*3,crouch=prog*3;g.translate(0,crouch);
    PL(g,[-14,0,-26,-8+Math.sin(a*6)*3,-14,5],K('#3a3438'));
    g.strokeStyle=K('#2a2428');g.lineWidth=4.5;g.lineCap='round';g.beginPath();g.moveTo(-9,8);g.lineTo(-12+rn,16);g.moveTo(-3,8);g.lineTo(-2-rn,16);g.moveTo(8,8);g.lineTo(10+rn,16);g.moveTo(13,6);g.lineTo(15-rn,15);g.stroke();
    E(g,0,2,16,9.5,K(LG(g,-8,12,'#6a6068','#2e282c')));for(let i=0;i<6;i++)PL(g,[-12+i*4.6,-6,-10+i*4.6,-13,-7.5+i*4.6,-6],K('#1e181c'));
    E(g,15,-4,8,6.5,K('#5a5058'));E(g,22,-2,6,3.8,K('#4a4248'));PL(g,[10,-9,9,-17,15,-10],K('#3a3438'));PL(g,[16,-9,18,-17,21,-8],K('#3a3438'));
    g.fillStyle='#ff3a2a';g.shadowColor='#ff3a2a';g.shadowBlur=8+prog*10;g.fillRect(15,-7,3.4,2.6);g.shadowBlur=0;
    PL(g,[19,0,20,4+prog*2,21.5,0],'#fff');PL(g,[23,0,24,4+prog*2,25.5,0],'#fff');g.fillStyle=K('#caa24a');g.fillRect(8,-2,4,9);g.fillStyle='#c8c8d0';for(let i=0;i<3;i++)PL(g,[8.5+i*1.3,-2,9.2+i*1.3,-5,10+i*1.3,-2],'#c8c8d0');break}
  case 'icewyrm':case 'whelp':case 'shadowwyrm':case 'rimefang':case 'ignis':case 'bonedragon':drawDragon(g,m,DRAGON[m.id],K,a,prog);break;
  case 'sandwyrm':{for(let i=9;i>=0;i--){const x=-i*8+10,y=Math.sin(a*5-i*.6)*6,r=11.5-i*.65;E(g,x,y,r,r*.92,K(LG(g,y-r,y+r,i%2?'#dcbc7c':'#c4a05c','#7a5a30')));if(i>0)PL(g,[x-3,y-r,x,y-r-7,x+3,y-r],K('#8a6a3a'))}
    E(g,24,0,12.5,9.5,K(LG(g,-9,9,'#e0c080','#8a6a3a')));PL(g,[17,-6,8,-21,26,-8],K('#8a6a3a'));PL(g,[26,-6,23,-23,32,-8],K('#8a6a3a'));
    const jo=prog*7+(m.state==='act'?4:0);g.fillStyle='#3a0c0c';g.beginPath();g.ellipse(32,3+jo*.4,7,3+jo*.5,0,0,7);g.fill();for(let i=0;i<4;i++)PL(g,[27+i*3,0,28.5+i*3,4+jo*.4,30+i*3,0],'#fff');
    g.fillStyle='#ff4a2a';g.shadowColor='#ff4a2a';g.shadowBlur=8;g.fillRect(22,-5,4,3);g.shadowBlur=0;if(prog>0){g.shadowColor='#ffc860';g.shadowBlur=16;E(g,36,3,3+prog*7,3+prog*7,'#ffc860');g.shadowBlur=0}break}
  default:E(g,0,0,10,10,K('#f0f'))}};
  if(m.af==='Swift'){g.save();g.globalAlpha=.22;g.translate(-12,-1);body();g.restore();g.save();g.globalAlpha=.11;g.translate(-24,-2);body();g.restore();
    g.strokeStyle='rgba(120,225,255,.75)';g.lineWidth=2;g.lineCap='round';for(let i=0;i<4;i++){const yy=-14+i*9,ll=10+((time*60+i*17)%16);g.beginPath();g.moveTo(-18-ll,yy);g.lineTo(-18,yy);g.stroke()}}
  body();
  if(m.af==='Brutal'){
    for(const sx of[-1,1]){g.save();g.translate(sx*13,-8);g.fillStyle=K(LG(g,-6,6,'#a8281c','#4a0e0a'));g.beginPath();g.ellipse(0,0,7,5.5,0,0,7);g.fill();g.strokeStyle='#000';g.lineWidth=1;g.stroke();
      for(let i=-1;i<=1;i++)PL(g,[i*4-2,-3,i*4,-13-(i===0?3:0),i*4+2,-3],K('#e8e8f0'));g.restore()}
    g.fillStyle='#ff3a2a';g.shadowColor='#ff2010';g.shadowBlur=10;g.fillRect(-5.5,-17.2,3.4,2.2);g.fillRect(2,-17.2,3.4,2.2);g.shadowBlur=0;
    g.strokeStyle='#ff4a3a';g.lineWidth=2;g.beginPath();g.moveTo(-7,-13);g.lineTo(-3,-10);g.moveTo(7,-13);g.lineTo(3,-10);g.stroke()}
  else if(m.af==='Armored'){
    g.fillStyle=K(LG(g,-9,9,'#c8cedb','#5a6070'));g.beginPath();g.roundRect(-9,-8,18,16,3);g.fill();g.strokeStyle='#000';g.lineWidth=1.2;g.stroke();
    g.strokeStyle='rgba(0,0,0,.4)';g.beginPath();g.moveTo(-9,0);g.lineTo(9,0);g.stroke();g.fillStyle='#eef2fa';for(const[rx,ry]of[[-6,-5],[6,-5],[-6,4],[6,4]]){g.beginPath();g.arc(rx,ry,1.1,0,7);g.fill()}
    g.fillStyle=K(LG(g,-26,-12,'#d8deea','#6a7284'));g.beginPath();g.arc(0,-16,9.8,Math.PI,0);g.fill();g.fillRect(-9.8,-16.4,19.6,3);g.strokeStyle='#000';g.lineWidth=1.2;g.stroke();
    g.fillStyle='#0a0a12';g.fillRect(-6,-15.6,12,2.2);g.fillStyle='#eef2fa';g.fillRect(-1,-25,2,6);
    g.save();g.translate(-14,2);g.fillStyle=K(LG(g,-10,10,'#d0d6e2','#5a6070'));g.beginPath();g.arc(0,0,9.5,0,7);g.fill();g.strokeStyle='#000';g.lineWidth=1.4;g.stroke();
    g.strokeStyle='#8a92a6';g.lineWidth=1.6;g.beginPath();g.arc(0,0,6.6,0,7);g.stroke();g.fillStyle='#eef2fa';g.beginPath();g.arc(0,0,2.6,0,7);g.fill();g.restore()}
  g.restore();
  if(m.hp<m.max||m.boss||m.elite){const w=m.boss?64:(m.elite?40:30),y=-(m.boss?32:26)*sz*(m.boss?.72:1);ctx.fillStyle='rgba(0,0,0,.75)';ctx.fillRect(px-w/2-1,py+y-1,w+2,7);ctx.fillStyle=m.boss?'#ff6a2a':(m.elite?'#ffc23a':'#d9344a');ctx.fillRect(px-w/2,py+y,w*clamp(m.hp/m.max,0,1),5)}
  if(m.elite&&!m.boss){ctx.font='700 11px Cinzel,Georgia,serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#000';const ey=py-m.size*28-8;ctx.strokeText(m.name,px,ey);ctx.fillStyle=({Swift:'#9ae8ff',Brutal:'#ff9a8a',Armored:'#dfe5f2'})[m.af]||'#ffd870';ctx.fillText(m.name,px,ey)}
  if(m.boss){ctx.font='700 12px Cinzel,Georgia,serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#000';const ty=py-m.size*26-14;ctx.strokeText(m.name,px,ty);ctx.fillStyle='#f6e3a1';ctx.fillText(m.name,px,ty)}
}
function drawSmith(px,py){
  const g=ctx,u=(Math.sin(time*4.2)+1)/2,e=u*u*(3-2*u),strike=u<.1;
  g.save();g.translate(px,py);g.lineCap='round';g.lineJoin='round';
  g.fillStyle='rgba(0,0,0,.4)';g.beginPath();g.ellipse(18,18,40,8,0,0,7);g.fill();
  // ---- anvil
  const ax=34,ag=LG(g,3,20,'#a4aab8','#262830');
  PL(g,[ax-17,4,ax+17,4,ax+25,8,ax+12,10,ax+8,14,ax+13,19,ax-13,19,ax-8,14,ax-12,10,ax-24,7],ag);g.strokeStyle='#000';g.lineWidth=1.2;g.stroke();
  g.fillStyle='rgba(255,255,255,.4)';g.fillRect(ax-16,4,32,2);
  g.fillStyle=strike?'#fff3b0':'#ff9a3a';g.shadowColor='#ff6a10';g.shadowBlur=strike?18:10+Math.sin(time*9)*3;g.fillRect(ax-9,.5,18,3.6);g.shadowBlur=0;
  if(strike){g.fillStyle='rgba(255,210,120,.55)';g.beginPath();g.arc(ax,1,12,0,7);g.fill()}
  // ---- body
  g.save();g.scale(1.25,1.25);
  g.fillStyle='#38281a';g.fillRect(-9,6,8,10);g.fillRect(1,6,8,10);g.fillStyle='#1a120c';g.fillRect(-10,14,10,4);g.fillRect(1,14,10,4);
  E(g,0,-2,14,14,LG(g,-16,12,'#8fbd68','#4a7a34'));
  g.strokeStyle='rgba(30,60,20,.55)';g.lineWidth=1.4;g.beginPath();g.moveTo(-8,-8);g.lineTo(-3,-2);g.moveTo(-6,-9);g.lineTo(-2,-4);g.stroke();
  g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.ellipse(6,-3,4,3,0,0,7);g.fill();
  PL(g,[-10,-6,10,-6,12,15,-12,15],LG(g,-6,15,'#7a4e2c','#3a2412'));g.strokeStyle='#000';g.lineWidth=1.1;g.stroke();
  g.fillStyle='rgba(0,0,0,.28)';g.fillRect(-8,3,7,6);g.fillRect(1,3,7,6);g.strokeStyle='#9aa0ae';g.lineWidth=1.6;g.beginPath();g.moveTo(-6,3);g.lineTo(-6,-1);g.moveTo(5,3);g.lineTo(4,-2);g.stroke();
  g.fillStyle='#22140a';g.fillRect(-13,1,26,3);g.fillStyle='#d9b45a';g.fillRect(-2,.5,4,4);
  E(g,-14,-9,6.5,5.5,'#74a850');E(g,14,-9,6.5,5.5,'#74a850');
  g.strokeStyle='#8fbd68';g.lineWidth=7;g.beginPath();g.moveTo(-13,-8);g.lineTo(-17,2);g.stroke();g.strokeStyle='#4a2e18';g.lineWidth=7.4;g.beginPath();g.moveTo(-16.4,.2);g.lineTo(-17.2,3);g.stroke();
  // head
  E(g,0,-19,10,10.5,LG(g,-30,-8,'#9ccb74','#5a8a3e'));
  E(g,0,-30,3.2,4.4,'#1a1008');
  g.fillStyle='#3a2a1c';g.fillRect(-11,-27,22,3.6);
  E(g,-5.2,-26,3.6,3.6,'#9ad4f0');E(g,5.2,-26,3.6,3.6,'#9ad4f0');g.strokeStyle='#d9b45a';g.lineWidth=1.6;g.beginPath();g.arc(-5.2,-26,3.6,0,7);g.stroke();g.beginPath();g.arc(5.2,-26,3.6,0,7);g.stroke();
  g.fillStyle='rgba(255,255,255,.7)';g.fillRect(-6.6,-27.4,1.8,1.4);g.fillRect(3.8,-27.4,1.8,1.4);
  g.fillStyle='#2a1c10';g.fillRect(-8,-23,16,2.8);
  g.fillStyle='#ffc23a';g.shadowColor='#ffb020';g.shadowBlur=5;g.fillRect(-5.5,-20.4,3.6,2.4);g.fillRect(2,-20.4,3.6,2.4);g.shadowBlur=0;
  E(g,0,-15.8,3,2.3,'#6a9a48');PL(g,[-6,-12.5,-8.5,-21,-3.8,-12.5],'#f2ecd8');PL(g,[6,-12.5,8.5,-21,3.8,-12.5],'#f2ecd8');
  g.strokeStyle='#d9b45a';g.lineWidth=1.6;g.beginPath();g.arc(-10,-17,2.6,0,7);g.stroke();
  g.fillStyle='rgba(0,0,0,.28)';g.fillRect(-7,-17,2.4,1.6);
  g.strokeStyle='#2a1c10';g.lineWidth=3.4;for(const[bx,by,ex,ey]of[[-5,-11,-6,-2],[0,-10,0,0],[5,-11,6,-2]]){g.beginPath();g.moveTo(bx,by);g.lineTo(ex,ey);g.stroke();g.fillStyle='#d9b45a';g.beginPath();g.arc(ex,ey+1,1.8,0,7);g.fill()}
  g.restore();
  // ---- hammer arm (raised <-> strikes the anvil)
  const a=-1.45+e*(1.9),S=[15,-10],hx=S[0]+10*Math.cos(a),hy=S[1]+10*Math.sin(a);
  g.strokeStyle='#8fbd68';g.lineWidth=9;g.beginPath();g.moveTo(S[0],S[1]);g.lineTo(hx,hy);g.stroke();g.strokeStyle='#4a2e18';g.lineWidth=9.4;g.beginPath();g.moveTo(S[0]+6*Math.cos(a),S[1]+6*Math.sin(a));g.lineTo(S[0]+8.6*Math.cos(a),S[1]+8.6*Math.sin(a));g.stroke();
  E(g,S[0],S[1],6.5,6,'#74a850');
  g.save();g.translate(hx,hy);g.rotate(a);g.fillStyle='#6b4524';g.fillRect(-3,-2.2,19,4.4);g.strokeStyle='#000';g.lineWidth=1;g.strokeRect(-3,-2.2,19,4.4);
  g.fillStyle=LG(g,-9,9,'#cfd4e0','#5a606c');g.beginPath();g.roundRect(14,-9,13,18,2);g.fill();g.stroke();g.fillStyle='rgba(255,255,255,.4)';g.fillRect(15,-8,3,16);
  if(strike){g.shadowColor='#ffb040';g.shadowBlur=16;g.fillStyle='rgba(255,220,140,.8)';g.fillRect(24,-9,3,18);g.shadowBlur=0}
  g.restore();
  g.restore();
  g.font='700 12px Cinzel,Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=3;g.strokeStyle='#000';g.strokeText('Grukk the Blacksmith',px+14,py-52);g.fillStyle='#f6e3a1';g.fillText('Grukk the Blacksmith',px+14,py-52);
}

// ---------------------------------------------------------------- HUD
const hudEls={};
function hud(){
  const b=biomeAt(clamp(Math.floor(P.x),0,N-1),clamp(Math.floor(P.y),0,N-1));
  $('lvl').textContent=P.lvl;$('biomeName').textContent=BIOMES[b].name;
  $('hpFill').style.width=clamp(P.hp/maxHp(),0,1)*100+'%';$('hpTxt').textContent=`${Math.ceil(P.hp)} / ${maxHp()}`;
  $('xpFill').style.width=clamp(P.exp/expNeed(P.lvl),0,1)*100+'%';$('xpTxt').textContent=`Level ${P.lvl} · ${P.exp} / ${expNeed(P.lvl)} xp`;
  let items=0;for(const k in inv)items+=inv[k];
  $('coins').innerHTML=`${P.coins} gold<small>${items} ores in sack · luck x${luckMult().toFixed(2)}</small>`;
  const nb=BIOMES.find(x=>x.lvl>P.lvl);$('next').textContent=nb?`Sealed: ${nb.name} — Level ${nb.lvl}`:'Every realm is open to you';
  const cm=$('combo');cm.className=combo>1?'on':'';if(combo>1)cm.textContent=`Mining streak x${combo}  +${Math.min(combo,10)*5}% luck`;
  {const ns=nearSmith(),na=nearAlch(),show=started&&!shopOpen&&!alchOpen&&!dexOpen&&(ns||na);$('prompt').className=show?'on':'';if(show){const txt=(ns&&(!na||Math.hypot(P.x-SMITH.x,P.y-SMITH.y)<=Math.hypot(P.x-ALCH.x,P.y-ALCH.y)))?'Press <b>E</b> to trade with Grukk the Blacksmith':'Press <b>E</b> to visit Zulka the Alchemist';if(hudEls.pr!==txt){hudEls.pr=txt;$('prompt').innerHTML=txt}}}const ms=$('msg');ms.className=lockMsgT>0?'on':'';if(lockMsgT>0)ms.textContent=lockMsg;
  $('dashCd').style.height=clamp(P.dashCd/1.1,0,1)*100+'%';
  const boss=monsters.find(m=>m.boss&&Math.hypot(m.x-P.x,m.y-P.y)<13),bb=$('bossbar');
  if(boss){bb.style.display='block';$('bossName').textContent=boss.name;$('bossFill').style.width=clamp(boss.hp/boss.max,0,1)*100+'%'}else bb.style.display='none';
  {const bs=POTS.filter(p=>P.buf[p.id]>0).map(p=>`<div style="color:${p.col}">${p.name} ${Math.ceil(P.buf[p.id])}s</div>`).join('');if(hudEls.bf!==bs){hudEls.bf=bs;$('buffs').innerHTML=bs}
   const pb=POTS.map(p=>`<div class="pslot"><b style="color:${p.col}">${p.key.toUpperCase()}</b><span>${P.pot[p.id]}</span></div>`).join('');if(hudEls.pb!==pb){hudEls.pb=pb;$('potbar').innerHTML=pb}
   if(hudEls.w!==P.wep){hudEls.w=P.wep;$('wepSlot').innerHTML=`${WEAPONS[P.wep].short}<em>Space</em>`}}
  // minimap
  const mc=$('mini'),mg=mc.getContext('2d'),ms2=bigMap?420:170;if(mc.width!==ms2){mc.width=mc.height=ms2}
  mg.imageSmoothingEnabled=false;mg.fillStyle='#000';mg.fillRect(0,0,ms2,ms2);mg.drawImage(miniSeen,0,0,ms2,ms2);
  for(const m of monsters)if(m.boss&&seenAt(m.x,m.y)){mg.fillStyle='#ff4a4a';mg.fillRect(m.x/N*ms2-3,m.y/N*ms2-3,6,6)}
  mg.fillStyle='#ffe27a';mg.strokeStyle='#000';mg.lineWidth=2;mg.beginPath();mg.arc(P.x/N*ms2,P.y/N*ms2,4,0,7);mg.fill();mg.stroke();
  const lg=BIOMES.map((B,k)=>`<div class="${B.lvl>P.lvl?'lk':''}"><b style="background:${B.col}"></b>${B.name} <span style="opacity:.7">Lv ${B.lvl}${B.lvl>P.lvl?' — sealed':''}</span></div>`).join('')+'<div><b style="background:#ff4a4a"></b>Boss</div>';
  if(hudEls.lg!==lg){hudEls.lg=lg;$('legend').innerHTML=lg}
}

// ---------------------------------------------------------------- LOOP
let last=performance.now(),spawnT=0,saveT=0,smithStrike=0;
function update(dt){
  if(!started||shopOpen||dexOpen||alchOpen){return}
  let dx=0,dy=0;if(keys.w||keys.arrowup)dy--;if(keys.s||keys.arrowdown)dy++;if(keys.a||keys.arrowleft)dx--;if(keys.d||keys.arrowright)dx++;
  if(P.dashT>0){moveP(P.dx*14*dt,P.dy*14*dt);P.dashT-=dt;if(Math.random()<.6)parts.push({x:P.x,y:P.y,vx:0,vy:0,t:.3,life:.3,c:'#cfe6ff',s:5})}
  else if(dx||dy){const l=Math.hypot(dx,dy),s=moveSpd();moveP(dx/l*s*dt,dy/l*s*dt);if(dx)P.face=dx>0?1:-1}
  P.swordCd-=dt;P.hurtCd-=dt;P.dashCd-=dt;P.swing-=dt;for(const bk in P.buf)if(P.buf[bk]>0)P.buf[bk]-=dt;if(P.shakeTile)P.shakeTile.t-=dt;
  // actions
  const t=targetTile();
  if(clickQ){clickQ=false;if(Math.hypot((mouse.x+camX)/TILE-SMITH.x,(mouse.y+camY)/TILE-SMITH.y)<1.3&&nearSmith()){toggleShop()}else if(Math.hypot((mouse.x+camX)/TILE-ALCH.x,(mouse.y+camY)/TILE-ALCH.y)<1.2&&nearAlch()){toggleAlch()}else if(t&&!t.far){if(P.pickCd<=0){mineTile(t.x,t.y);P.pickCd=.16}}else if(t&&t.far){lockMsg='Too far to strike. Step closer.';lockMsgT=1}else swingSword()}
  if(mouse.down&&!t)swingSword();
  if(spaceQ){spaceQ=false;swingSword()}
  P.pickCd-=dt;
  for(const m of monsters.slice())updateMon(m,dt);
  for(let i=projs.length-1;i>=0;i--){const p=projs[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;
    if(tileSolid(Math.floor(p.x),Math.floor(p.y))||p.life<=0){burst(p.x,p.y,p.c,4,2);projs.splice(i,1);continue}
    if(Math.hypot(p.x-P.x,p.y-P.y)<p.r+.35){if(P.dashT<=0&&P.hurtCd<=0){hurtP(p.dmg,p.x,p.y);projs.splice(i,1)}}}
  updateRegrow(dt);reveal();P.hp=Math.min(maxHp(),P.hp+dt*1.4);
  for(let b=0;b<5;b++)if(bossTimer[b]>0)bossTimer[b]-=dt;
  spawnT+=dt;if(spawnT>6){spawnT=0;spawnAll(false)}
  saveT+=dt;if(saveT>10){saveT=0;persist()}
  if(comboT>0){comboT-=dt;if(comboT<=0)combo=0}
  const inS=Math.hypot(P.x-SP,P.y-SP)<SAFE;if(inS!==P.inSafe){if(P.inSafe!==undefined)addFloat(P.x,P.y-1.4,inS?'Safe haven':'Leaving the safe haven',inS?'#9dffb0':'#ffb08a',2);P.inSafe=inS}const cb=biomeAt(clamp(Math.floor(P.x),0,N-1),clamp(Math.floor(P.y),0,N-1));if(cb!==lastBiome){if(lastBiome>=0)showBanner(BIOMES[cb].name,BIOMES[cb].sub);lastBiome=cb}
}
function loop(now){
  const dt=Math.min(.05,(now-last)/1000)*DBGS.speed;last=now;time+=dt;
  update(dt);{const sk=Math.floor((time*4.2+Math.PI/2)/(Math.PI*2));if(sk!==smithStrike){smithStrike=sk;burst(SMITH.x+.78,SMITH.y-.02,'#ffb040',10,3.2);if(started&&Math.hypot(P.x-SMITH.x,P.y-SMITH.y)<8)sfx('hit')}}
  lockMsgT-=dt;shake=Math.max(0,shake-dt*34);flashT-=dt;
  for(const f of floats)f.t-=dt;floats=floats.filter(f=>f.t>0);
  for(const p of parts){p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=dt*3.5}parts=parts.filter(p=>p.t>0);if(parts.length>600)parts.splice(0,parts.length-600);
  for(const s of slashes)s.t-=dt;slashes=slashes.filter(s=>s.t>0);
  draw();hud();requestAnimationFrame(loop);
}
addEventListener('beforeunload',persist);
function drawTestGround(cx,cy){
  if(!TESTW)return;
  for(const d of testDecor){const px=d.x*TILE-cx,py=d.y*TILE-cy;if(px<-60||py<-120||px>W+60||py>H+60)continue;ctx.drawImage(decorSpr[d.b][d.v],px,py+TILE-TILE*1.9,TILE,TILE*1.9);
    if(DECOR_GLOW[d.b+':'+d.v])addLight(px+TILE/2,py+TILE*.3,TILE*1.3,BIOMES[d.b].glow,.3)}
  for(const c of testClutter){const px=c.x*TILE-cx,py=c.y*TILE-cy;if(px<-60||py<-60||px>W+60||py>H+60)continue;ctx.drawImage(clutterSpr[c.b][c.v],px,py,30,30)}
}
function drawTestLabels(cx,cy){
  if(!TESTW)return;
  ctx.save();ctx.textBaseline='middle';
  for(const l of testLabels){const px=l.x*TILE-cx,py=l.y*TILE-cy;if(px<-400||py<-40||px>W+400||py>H+40)continue;
    ctx.font=`700 ${l.size||12}px Inter,"Segoe UI",sans-serif`;ctx.textAlign=l.left?'left':'center';ctx.lineWidth=3.5;ctx.strokeStyle='rgba(0,0,0,.85)';ctx.strokeText(l.text,px,py);ctx.fillStyle=l.col||'#fff';ctx.fillText(l.text,px,py)}
  ctx.restore();ctx.textAlign='center';ctx.textBaseline='middle';
}
// =====================================================================
//  TEST LAB MODULE  (only in the test build)
// =====================================================================
const BAND_TOP=[4,28,52,92,116];
function genTestWorld(){
  biomeCount=[0,0,0,0,0];
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const b=y<27?0:y<51?1:y<75?2:y<91?0:y<115?3:4,i=y*N+x;
    biomeMap[i]=b;biomeCount[b]++;
    if(x===0||y===0||x===N-1||y===N-1)rockMap[i]=99;
  }
  for(let b=0;b<5;b++){
    const y0=BAND_TOP[b];
    testLabels.push({x:4,y:y0-1.1,text:`${BIOMES[b].name.toUpperCase()}   (unlocks at Level ${BIOMES[b].lvl})`,size:17,col:BIOMES[b].glow,left:true});
    for(let t=0;t<3;t++){
      const y=y0+4+t*2;
      testLabels.push({x:4,y:y+.6,text:`${TIER_NAME[t]} rock · needs ${PICKS[ROCK_REQ[b][t]].name}`,size:11,col:'#ffffff',left:true,w:9});
      for(let v=0;v<8;v++){const x=14+v*3,i=y*N+x;rockMap[i]=b+5*t;rockHp[i]=ROCK_HP[b]*ROCK_TIER_HP[t];rockVar[i]=v}
    }
    testLabels.push({x:25.5,y:y0+2.6,text:'8 rock shapes per tier, left to right',size:11,col:'#cfc6a8'});
    testLabels.push({x:4,y:y0+18.6,text:'Scenery',size:11,col:'#fff',left:true});
    for(let v=0;v<10;v++)testDecor.push({x:14+v*3.2,y:y0+18,b,v});
    testLabels.push({x:4,y:y0+20.8,text:'Ground clutter',size:11,col:'#fff',left:true});
    for(let v=0;v<4;v++)testClutter.push({x:14+v*3,y:y0+20,b,v});
    for(let dx=0;dx<3;dx++)for(let dy=0;dy<3;dy++)rockMap[(y0+17+dy)*N+44+dx]=97;
    testLabels.push({x:45.5,y:y0+16.4,text:'Pool',size:11,col:'#fff'});
    testLabels.push({x:4,y:y0+14.4,text:'Monsters',size:11,col:'#fff',left:true});
  }
  testLabels.push({x:SP,y:SP-5.8,text:'TOWN  ·  Grukk the Blacksmith (E)  ·  Zulka the Alchemist (E)',size:15,col:'#f6e3a1'});
}
function spawnLineup(){
  for(let b=0;b<5;b++){
    const my=BAND_TOP[b]+14.2,rows=[[0,''],[1,''],[0,'Swift'],[0,'Brutal'],[1,'Armored']];
    rows.forEach(([di,af],i)=>{
      DBGS.defIdx=di;DBGS.af=af||undefined;
      spawnMon(b,46+i*8,my,false,null,!!af);
      const m=monsters[monsters.length-1];m.free=true;m.test=true;
      testLabels.push({x:46+i*8,y:my+1.5,text:`${m.name}${af?'':' (normal)'} · ${m.kind}`,size:10,col:af?'#ffd870':'#e8e0cc'});
    });
    DBGS.defIdx=undefined;DBGS.af=undefined;
    spawnMon(b,100,my,true,null);
    const bm=monsters[monsters.length-1];bm.free=true;bm.test=true;
    testLabels.push({x:100,y:my+2.6,text:`${bm.name} · boss (charge + slam)`,size:11,col:'#ff9a7a'});
  }
}
function rebuildWorld(testMode,newSeed){
  TESTW=testMode;
  rockMap.fill(-1);rockHp.fill(0);rockVar.fill(-1);regrow.length=0;monsters.length=0;projs.length=0;floats.length=0;parts.length=0;slashes.length=0;
  testLabels=[];testDecor=[];testClutter=[];zones=[];camps=[];zoneMap.fill(0);zoneDen.fill(0);bossTimer=[0,0,0,0,0];
  if(testMode)genTestWorld();else{if(newSeed)seed=Math.floor(Math.random()*1e9);genWorld()}
  smithTiles();buildMini();
  const g=miniSeen.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,N,N);
  if(testMode){vis.fill(1);g.drawImage(mini,0,0)}else{vis.fill(0);lastRev=-1}
  P.x=SP+.5;P.y=SP+.5;P.hp=maxHp();camX=P.x*TILE-W/2;camY=P.y*TILE-H/2;
  if(testMode)spawnLineup();else{spawnAll(true);reveal(true)}
}
function tpTo(x,y){P.x=x;P.y=y;camX=P.x*TILE-W/2;camY=P.y*TILE-H/2;if(!TESTW)reveal(true)}
function tpBiome(b){
  if(TESTW){tpTo(11,BAND_TOP[b]+12);return}
  const p=randInBiome(b);if(p){const dd=BIOMES[b].lvl;if(P.lvl<dd)P.lvl=dd;tpTo(p[0],p[1])}
}
function randInBiome(b){for(let t=0;t<2000;t++){const x=Math.floor(Math.random()*N),y=Math.floor(Math.random()*N),i=y*N+x;if(biomeMap[i]===b&&rockMap[i]<0&&Math.hypot(x-SP,y-SP)>SAFE+2)return[x+.5,y+.5]}return null}
function tpHub(){tpTo(SP+.5,SP+.5)}
function setLevel(n){n=Math.max(1,Math.min(99,+n||1));P.lvl=n;P.exp=0;P.hp=maxHp()}
function addGold(n){P.coins+=n;sfx('lvl')}
function fullHeal(){P.hp=maxHp()}
function giveAllOres(n){for(let id=0;id<30;id++)for(let r=0;r<5;r++){const k=id+'|'+r;inv[k]=(inv[k]||0)+n;discover(id,r,n)}}
function giveBars(n){for(let id=0;id<30;id++){bars[id]=bars[id]||[0,0,0,0,0];bars[id][0]+=n}}
function giveAllGear(){P.pick=PICKS.length-1;P.weps=[true,true,true,true]}
function givePotions(n){for(const k in P.pot)P.pot[k]+=n}
function completeIndex(){for(let id=0;id<30;id++)dex[id]=[1,1,1,1,1]}
function clearInv(){inv={};bars={};dex={}}
function setPick(i){P.pick=+i}
function maxUpgrades(){P.luck=10;P.sword=12;P.hpUp=12;P.armor=10;P.boots=10;P.hp=maxHp()}
function showAll(){vis.fill(1);const g=miniSeen.getContext('2d');g.drawImage(mini,0,0)}
function killAll(){for(const m of monsters.slice())killMon(m)}
function clearMonsters(){monsters.length=0;projs.length=0}
function freezeAI(on){DBGS.freeze=on}
function playAnims(){
  for(const m of monsters){m.state=m.kind==='boss'?(m.pat++%2?'ring':'windup'):'windup';m.tw=m.t=m.state==='ring'?1:.9;m.dx=m.face;m.dy=0}
}
function spawnSel(key,elite,n){
  const[bs,ix]=key.split(':'),b=+bs,boss=ix==='boss';
  for(let i=0;i<n;i++){
    DBGS.defIdx=boss?undefined:+ix;
    const a=P.aim+(i-(n-1)/2)*.5,d=3.5+Math.random();let x=P.x+Math.cos(a)*d,y=P.y+Math.sin(a)*d;
    if(tileSolid(Math.floor(x),Math.floor(y))){x=P.x;y=P.y+3}
    spawnMon(b,x,y,boss,null,!!elite&&!boss);const m=monsters[monsters.length-1];m.free=true;m.test=true;
  }
  DBGS.defIdx=undefined;
}
function placeRocks(b,tier,shape,n){
  for(let i=0;i<n;i++){
    const tx=Math.floor(P.x+Math.cos(P.aim)*(2.5+i*1.5)),ty=Math.floor(P.y+Math.sin(P.aim)*(2.5+i*1.5)),k=ty*N+tx;
    if(tx<1||ty<1||tx>=N-1||ty>=N-1||rockMap[k]>=0)continue;
    rockMap[k]=+b+5*(+tier);rockHp[k]=ROCK_HP[+b]*ROCK_TIER_HP[+tier];rockVar[k]=shape<0?-1:+shape;
  }
}
function clearRocks(){for(let i=0;i<N*N;i++){const r=rockMap[i];if(r>=0&&r<97)rockMap[i]=-1}regrow.length=0}
function openLab(on){const p=$('dbg');if(!p)return;p.style.display=on?'block':'none'}
function labToggle(){const p=$('dbg');openLab(p.style.display!=='block')}
function dbgBuild(){
  const bn=BIOMES.map(b=>b.name),monOpts=[];
  for(let b=0;b<5;b++){MON[b].forEach((d,k)=>monOpts.push(`<option value="${b}:${k}">${bn[b].split(' ')[0]}: ${d.name} (${d.kind})</option>`));monOpts.push(`<option value="${b}:boss">${bn[b].split(' ')[0]}: BOSS ${BOSS[b].name}</option>`)}
  const bOpts=bn.map((n,i)=>`<option value="${i}">${n}</option>`).join('');
  $('dbg').innerHTML=`
  <div class="dh"><b>TEST LAB</b><span class="dx" onclick="labToggle()">&#10005;</span></div>
  <div class="ds">World</div>
  <div class="dr"><button onclick="rebuildWorld(true)">Lineup arena</button><button onclick="rebuildWorld(false,true)">Random world</button></div>
  <div class="dr"><button onclick="tpHub()">Town</button>${[0,1,2,3,4].map(b=>`<button onclick="tpBiome(${b})" title="${bn[b]}">Realm ${b+1}</button>`).join('')}</div>
  <div class="dr"><button onclick="showAll()">Reveal whole map</button></div>
  <div class="ds">Player</div>
  <div class="dr"><label>Level <input id="dLvl" type="number" min="1" max="99" value="20" style="width:54px"></label><button onclick="setLevel($('dLvl').value)">Set</button><button onclick="fullHeal()">Full heal</button></div>
  <div class="dr"><button onclick="addGold(1000)">+1k gold</button><button onclick="addGold(100000)">+100k gold</button><button onclick="maxUpgrades()">Max upgrades</button></div>
  <div class="dr"><label>Pickaxe <select id="dPick" onchange="setPick(this.value)">${PICKS.map((p,i)=>`<option value="${i}">${i}. ${p.name} (${p.dmg})</option>`).join('')}</select></label></div>
  <div class="dr"><label><input type="checkbox" onchange="DBGS.god=this.checked"> God mode</label><label><input type="checkbox" onchange="DBGS.fast=this.checked"> Fast run</label></div>
  <div class="ds">Items</div>
  <div class="dr"><button onclick="giveAllOres(10)">10 of every ore</button><button onclick="giveBars(5)">5 of every bar</button></div>
  <div class="dr"><button onclick="giveAllGear()">All pickaxes + weapons</button><button onclick="givePotions(5)">+5 potions</button></div>
  <div class="dr"><button onclick="completeIndex()">Complete Ore Index</button><button onclick="clearInv()">Clear sack</button></div>
  <div class="ds">Mining</div>
  <div class="dr"><label><input type="checkbox" onchange="DBGS.mineMul=this.checked?1e6:1"> Instant mining</label><label><input type="checkbox" onchange="DBGS.anyPick=this.checked"> Ignore pickaxe rule</label></div>
  <div class="dr"><label>Regrow (s) <input id="dReg" type="number" min="1" max="90" value="4" style="width:48px" onchange="DBGS.regrow=+this.value||4"></label></div>
  <div class="dr"><select id="rB">${bOpts}</select><select id="rT"><option value="0">Tier 1</option><option value="1">Tier 2</option><option value="2">Tier 3</option></select><select id="rS"><option value="-1">random shape</option>${[0,1,2,3,4,5,6,7].map(v=>`<option value="${v}">shape ${v+1}</option>`).join('')}</select></div>
  <div class="dr"><button onclick="placeRocks($('rB').value,$('rT').value,$('rS').value,5)">Place 5 in a line</button><button onclick="clearRocks()">Clear all rocks</button></div>
  <div class="ds">Monsters</div>
  <div class="dr"><select id="mSel">${monOpts.join('')}</select></div>
  <div class="dr"><label><input id="mElite" type="checkbox"> Elite</label><button onclick="spawnSel($('mSel').value,$('mElite').checked,1)">Spawn 1</button><button onclick="spawnSel($('mSel').value,$('mElite').checked,5)">Spawn 5</button></div>
  <div class="dr"><label><input type="checkbox" id="mFreeze" onchange="freezeAI(this.checked)" checked> Freeze AI</label><button onclick="playAnims()">Play attack anims</button></div>
  <div class="dr"><button onclick="killAll()">Kill all</button><button onclick="clearMonsters()">Remove all</button></div>
  <div class="ds">Time</div>
  <div class="dr"><label>Speed <input id="dSpd" type="range" min="0.2" max="3" step="0.1" value="1" oninput="DBGS.speed=+this.value;$('dSpdv').textContent=this.value+'x'"> <span id="dSpdv">1x</span></label></div>
  <div class="dn">Nothing here is saved. Press <kbd>F2</kbd> to hide or show this panel.</div>`;
}
function testInit(){
  P.lvl=20;P.exp=0;P.coins=100000;P.pick=5;P.weps=[true,true,true,true];givePotions(5);P.hp=maxHp();
  dbgBuild();$('dPick').value=5;DBGS.freeze=true;
  rebuildWorld(true);
  started=true;$('splash').style.display='none';
  addEventListener('keydown',e=>{if(e.key==='F2'){e.preventDefault();labToggle()}});
  const pn=$('dbg');if(pn){for(const ev of['keydown','keyup'])pn.addEventListener(ev,e=>{if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))e.stopPropagation()});pn.addEventListener('mousedown',e=>e.stopPropagation())}
  openLab(true);showBanner('Test Lab','Everything is lined up. Press F2 to hide the panel.');
}

init();testInit();requestAnimationFrame(loop);
if(window.claude&&window.claude.hot&&window.claude.hot.snapshot){}
