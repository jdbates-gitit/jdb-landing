(() => {
  "use strict";
  const energies = ["earth","soul","wind","light","space","time"];
  const colors = {earth:"#dac08a",soul:"#f1a0cb",wind:"#8be1c5",light:"#ffda77",space:"#acb4ff",time:"#ffa678"};
  const cards = {
    root:{name:"Stonewell Root",energy:"earth",cost:{earth:2},desc:"Both limbs draw one extra Earth from this shared root."},
    moth:{name:"Lantern Moth",energy:"soul",cost:{earth:1},desc:"Adds one Soul whenever this limb wakes."},
    leaf:{name:"Sunleaf",energy:"light",cost:{earth:2},desc:"Catches one Light whenever this limb wakes."},
    wind:{name:"Whisperleaf",energy:"wind",cost:{earth:2,soul:1},desc:"Makes one Wind. Spend Wind on a later pulse to wake both limbs."},
    star:{name:"Twin Star",energy:"space",cost:{earth:2,soul:1},desc:"Makes one Space. Spend Space to send one Soul or Light across the fork."},
    ring:{name:"Amber Ring",energy:"time",cost:{earth:2,light:1},desc:"Makes one Time. Bank one Light or Soul here and release it on a later turn."},
    flower:{name:"Moonflower",energy:"soul",cost:{earth:2},desc:"Feed it Soul or Light to harvest a Worldseed. Later flowers hold more energy."},
    blossom:{name:"Returning Blossom",energy:"light",cost:{earth:1},desc:"Grow from the scar with one fruit chamber already full."},
    nursery:{name:"Nursery Hollow",energy:"soul",cost:{earth:1},desc:"A resident moth adds one Soul per pulse. Plant a fresh Moonflower here later."}
  };
  const lanes = ["Crown","Reach"];
  const emptyBank = () => Object.fromEntries(energies.map(k=>[k,0]));
  const branch = () => ({grafts:[],fruit:null,goal:4,scar:false,nurseries:0,echo:null});
  const keeper = () => ({bank:emptyBank(),root:false,limbs:[branch(),branch()],seeds:0,turns:0,grew:0,bloomed:false});
  const copy = s => JSON.parse(JSON.stringify(s));
  function random(s){
    s.rng=(Math.imul(1664525,s.rng)+1013904223)>>>0;
    return s.rng/4294967296;
  }
  function fresh(mode="standard",seed=Date.now()){
    const s={mode,rng:(mode==="tutorial"?47:seed)>>>0,players:[keeper(),keeper()],active:0,round:1,
      pool:["moth","leaf","root","moth"],bag:[],winner:null,last:null,turn:0};
    if(mode!=="tutorial"){
      s.pool[3]=random(s)<.5?"root":"leaf";
      for(let i=3;i>0;i--){const j=Math.floor(random(s)*(i+1));[s.pool[i],s.pool[j]]=[s.pool[j],s.pool[i]];}
    }
    return s;
  }
  const used = l => !!(l.grafts.length || l.fruit!==null || l.scar || l.nurseries);
  const forked = p => p.limbs.every(used);
  function unlocked(p,id){
    if(id==="wind" || id==="star") return forked(p);
    if(id==="ring") return p.bloomed;
    return true;
  }
  function replenish(s,slot){
    const available=["moth","leaf","root","wind","star","ring"].filter(id=>s.players.some(p=>unlocked(p,id)));
    const other=s.pool.filter((_,i)=>i!==slot);
    // Give newly opened species a place in the draw pile immediately.
    const novel=available.filter(id=>!s.seen?.includes(id)&&!["moth","leaf","root"].includes(id));
    s.seen??=[];
    if(novel.length){
      s.pool[slot]=novel[0];s.seen.push(novel[0]);return;
    }
    if(!s.bag.length) s.bag=available.slice().sort();
    const preferred=s.bag.filter(id=>!other.includes(id));
    const choices=preferred.length?preferred:s.bag;
    const id=choices[Math.floor(random(s)*choices.length)];
    s.bag.splice(s.bag.indexOf(id),1);s.pool[slot]=id;
  }
  function costOK(p,id){return Object.entries(cards[id].cost).every(([k,n])=>p.bank[k]>=n);}
  function reason(s,id,i){
    const p=s.players[s.active],l=p.limbs[i];
    if(!unlocked(p,id)) return id==="ring"?"Open your first Moonflower":"Grow on both limbs";
    if(id==="root"&&p.root) return "Root already grown";
    if(["blossom","nursery"].includes(id)&&!l.scar) return "Needs a fruit scar";
    if(id==="flower" && (l.fruit!==null||l.scar)) return l.scar?"Tend the fruit scar":"Already in bloom";
    if(l.grafts.includes(id)) return "Already on this limb";
    if(!costOK(p,id)) return "Gather "+Object.entries(cards[id].cost).filter(([k,n])=>p.bank[k]<n).map(([k,n])=>(n-p.bank[k])+" "+k).join(" + ");
    return "";
  }
  function graftId(s,a){return a.type==="graft"?s.pool[a.slot]:a.type;}
  function legal(s,a){
    if(!a||s.winner!==null||![0,1].includes(a.lane)) return false;
    const p=s.players[s.active],l=p.limbs[a.lane];
    if(a.type==="pulse")return (!a.split||(forked(p)&&p.bank.wind>0))&&
      (!a.bridge||(p.bank.space>0&&p.limbs.some(b=>b.grafts.includes("star"))&&p.limbs[1-a.lane].fruit!==null))&&
      (!a.bankEcho||p.limbs.some(b=>b.grafts.includes("ring")));
    if(a.type==="release")return !!l.echo&&p.bank.time>0;
    const id=graftId(s,a);
    if(a.type==="graft"&&(!Number.isInteger(a.slot)||a.slot<0||a.slot>3))return false;
    return (a.type==="graft"||["flower","blossom","nursery"].includes(a.type))&&!!cards[id]&&!reason(s,id,a.lane);
  }
  function resolve(s,a){
    const who=s.active,p=s.players[who],i=a.lane,l=p.limbs[i],events=[];
    const add=(kind,lane,energy,amount=1)=>events.push({kind,lane,energy,amount});
    const fed=[{},{}];
    function feed(lane,k,n){
      const b=p.limbs[lane];
      if(!n||b.fruit===null||p.seeds>=3)return 0;
      const take=Math.min(b.goal-b.fruit,n);
      fed[lane][k]=true;
      b.fruit+=take;add("feed",lane,k,take);
      if(b.fruit===b.goal){b.fruit=null;b.scar=true;p.seeds++;add("harvest",lane,"light");}
      return take;
    }
    if(a.type==="pulse"){
      p.bank.earth+=p.root?2:1; add("root",i,"earth",p.root?2:1);
      if(a.split)p.bank.wind--;
      const active=a.split?[i,1-i]:[i];
      const harvests=active.map(lane=>{
        const b=p.limbs[lane],g=emptyBank();
        add("wake",lane,"earth");
        for(const id of b.grafts){const k=cards[id].energy;g[k]++;add("produce",lane,k);}
        if(b.nurseries){g.soul+=b.nurseries;add("produce",lane,"soul",b.nurseries);}
        return {lane,g};
      });
      if(a.bridge){
        const g=harvests[0].g,k=g.soul?"soul":g.light?"light":null;
        if(k){g[k]--;p.bank.space--;add("bridge",i,"space");feed(1-i,k,1);}
      }
      for(const {lane,g} of harvests){
        const b=p.limbs[lane];
        if(a.bankEcho&&b.grafts.includes("ring")&&!b.echo){
          const k=g.light?"light":g.soul?"soul":null;
          if(k){g[k]--;b.echo=k;add("store",lane,"time");}
        }
        if(a.feed!==false){
          const soul=feed(lane,"soul",g.soul),light=feed(lane,"light",g.light);
          g.soul-=soul;g.light-=light;
        }
        for(const k of energies)p.bank[k]+=g[k];
      }
      fed.forEach((types,lane)=>{if(types.soul&&types.light){p.bank.wind++;add("resonance",lane,"wind");}});
    }else if(a.type==="release"){
      const k=l.echo;l.echo=null;p.bank.time--;add("release",i,"time");
      if(!feed(i,k,1)){p.bank[k]++;add("collect",i,k);}
    }else{
      const id=graftId(s,a);
      for(const [k,n] of Object.entries(cards[id].cost))p.bank[k]-=n;
      if(id==="root")p.root=true;
      else if(id==="flower"||id==="blossom"){l.goal=4+2*p.seeds;l.fruit=id==="blossom"?1:0;l.scar=false;p.bloomed=true;}
      else if(id==="nursery"){l.nurseries++;l.scar=false;}
      else l.grafts.push(id);
      p.grew++;add("grow",i,cards[id].energy);
      if(a.type==="graft")replenish(s,a.slot);
    }
    s.last={who,action:{...a},events};
    if(p.seeds>=3)s.winner=who;
    if(a.type!=="release"){
      p.turns++;s.turn++;
      if(s.winner===null){
        s.active=1-who;
        if(!s.active){
          if(s.round%3===0)replenish(s,(s.round/3-1)%4);
          s.round++;
        }
      }
    }
    return events;
  }
  function apply(s,a){if(!legal(s,a))return null;return resolve(s,a);}
  function options(s){
    const arr=[],p=s.players[s.active];
    for(let lane=0;lane<2;lane++){
      for(const type of ["flower","blossom","nursery","release"])arr.push({type,lane});
      for(let slot=0;slot<4;slot++)arr.push({type:"graft",slot,lane});
      for(const split of [false,true])for(const bridge of [false,true])for(const bankEcho of [false,true])
        arr.push({type:"pulse",lane,split,bridge,bankEcho,feed:true});
      if(p.limbs[lane].fruit!==null)arr.push({type:"pulse",lane,feed:false});
    }
    return arr.filter(a=>legal(s,a));
  }
  function ai(s){
    const who=s.active,p=s.players[who];
    let best=null,high=-Infinity;
    for(const a of options(s)){
      const t=copy(s);resolve(t,a);
      const q=t.players[who],l=p.limbs[a.lane],after=q.limbs[a.lane];
      const id=graftId(s,a);
      let score=(q.seeds-p.seeds)*16;
      for(let j=0;j<2;j++){
        const before=p.limbs[j],end=q.limbs[j];
        if(before.fruit!==null)score+=((end.fruit??before.goal)-before.fruit)*2.8;
      }
      for(const k of energies){
        const value=k==="earth"?1.45:k==="soul"||k==="light"?1:.45;
        score+=value*(Math.min(q.bank[k],k==="earth"?7:3)-Math.min(p.bank[k],k==="earth"?7:3));
      }
      if(a.type==="release")score+=12;
      if(a.type==="graft"){
        const productive=l.grafts.some(x=>x==="moth"||x==="leaf")||l.nurseries;
        const weight={root:6.7,moth:productive?4.7:6.8,leaf:productive?5.3:7,wind:4.4,star:3.7,ring:4.6};
        score+=weight[id]+(l.fruit!==null&&["leaf","moth"].includes(id)?2.8:0);
        if(!used(l)&&p.grew>0)score+=.8;
        if(s.mode==="tutorial"&&who===1&&!p.limbs.some(b=>b.grafts.includes(id)))score+=4;
      }
      if(a.type==="flower"||a.type==="blossom")score+=(l.grafts.some(x=>x==="leaf"||x==="moth")||l.nurseries?8.8:2.5)+(after.fruit||0);
      if(a.type==="nursery")score+=p.seeds===1&&l.grafts.length<2?9:3;
      if(after.echo&&!l.echo)score+=1.2;
      if(a.bridge&&!t.last.events.some(e=>e.kind==="bridge"))score-=.2;
      if(score>high){high=score;best=a;}
    }
    return best;
  }
  const api={energies,colors,cards,lanes,keeper,fresh,copy,forked,used,unlocked,reason,legal,apply,options,ai,graftId};
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
  else window.TreeRules=api;
})();
