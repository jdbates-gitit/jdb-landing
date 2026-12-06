(() => {
  "use strict";
  const R=Grove,cap=k=>k[0].toUpperCase()+k.slice(1);
  const format=stock=>R.energies.filter(k=>stock[k]>0).map(k=>stock[k]+" "+cap(k)).join(" and ");
  const missing=(bank,cost)=>Object.fromEntries(Object.entries(cost).map(([k,n])=>[k,Math.max(0,n-bank[k])]));
  const tally=(bank,gain)=>Object.fromEntries(R.energies.map(k=>[k,bank[k]+gain[k]]));

  function afterPulse(s){
    const copy={...s,trees:s.trees.map(p=>({...p,bank:{...p.bank},grown:[...p.grown]}))};
    if(!R.apply(copy,"pulse")||copy.winner!==null)return null;
    copy.active=0;copy.round=s.round+1;
    return R.suggest(copy,"sun");
  }
  function whyPulse(s,p,preview,seed,cost){
    if(!p.grown.includes("moth"))return "Collect "+format(preview.gain)+" now. Spend 2 Earth on Lantern Moth next turn so future pulses make Soul for your Rootseed.";
    if(p.grown.includes("amber")&&!p.charged&&preview.charged){
      return "This pulse charges Amber Ring and collects "+format(preview.gain)+". On your following pulse the ring gives you Time for the Worldseed.";
    }
    const boosted=preview.packets.find(packet=>packet.favored);
    const bonus=boosted?" Today’s grove bonus adds 1 "+cap(boosted.energy)+".":"";
    const stock=tally(p.bank,preview.gain),still=missing(stock,cost);
    const after=afterPulse(s);
    if(after==="seed"&&!format(still))return "Collect "+format(preview.gain)+". That fills the "+seed+" recipe so you can grow it next turn."+bonus;
    if(R.grafts[after]){
      const name=R.grafts[after].name;
      const newlyAffordable=format(missing(p.bank,R.grafts[after].cost))&&!format(missing(stock,R.grafts[after].cost));
      if(newlyAffordable)return "Collect "+format(preview.gain)+" so you can afford "+name+
        (R.wildIds.includes(after)?" next turn if it’s still on offer.":" next turn.")+bonus;
      const needs=format(missing(stock,R.grafts[after].cost));
      return "Collect "+format(preview.gain)+" now."+bonus+
        (needs?" You’ll still need "+needs+" to grow "+name+".":" Your reserve will cover "+name+".");
    }
    const towards=Object.fromEntries(Object.keys(cost).map(k=>[k,Math.min(preview.gain[k],Math.max(0,cost[k]-p.bank[k]))]));
    return "Collect "+format(preview.gain)+"."+bonus+(format(towards)?" This adds "+format(towards)+" that you still need for the "+seed+".":" This builds up your reserve for a later graft or seed.");
  }
  function get(s,preview){
    const p=s.trees[0],seed=R.seeds[p.seeds].name,cost=R.recipe(p,s);
    if(s.finalReply&&!(p.seeds===2&&R.legal(s,"seed"))){
      const why=p.seeds===2?"You still need "+format(missing(p.bank,cost))+" for the Worldseed.":"Your next seed is the "+seed+".";
      return {move:null,title:"Final reply",why:why+" Orrin has three seeds. This is your last turn."};
    }
    const move=R.suggest(s,"sun");
    if(move==="blossom"||move==="nursery"){
      return move==="blossom"?
        {move,title:"Choose Returning Blossom",why:"Save 1 Light and 1 Wind on your Skyseed. That can get you to Time sooner. You still get your regular turn."}:
        {move,title:"Choose Nursery Hollow",why:"Take 1 extra Earth on every pulse. That helps you pay the 5 Earth for Star Gate while you collect Light and Wind for Skyseed. You still get your regular turn."};
    }
    if(move==="pulse")return {move,title:"Pulse tree",why:whyPulse(s,p,preview,seed,cost)};
    if(move==="seed"){
      return {move,title:"Grow "+seed,why:"Spend "+format(cost)+" now. "+seedCard(s)};
    }
    const graft=R.grafts[move];
    if(!graft)return {move:null,title:"Your turn",why:"Check your next pulse and the grafts you can afford."};
    let payoff=graftCard(s,move).why;
    if(move==="veil"&&R.legal(s,"sail"))payoff="Honey Veil adds 2 Wind before grove bonuses. Sky Sail adds 1. The extra Wind helps fill the Skyseed recipe sooner.";
    if(move==="cloud"&&R.legal(s,"dawn"))payoff="Cloud Orchid adds 2 Light before grove bonuses. Dawn Orchid adds 1. The extra Light helps fill the Skyseed recipe sooner.";
    if(R.wildIds.includes(move))payoff+=" There’s only one copy, shared with Orrin.";
    return {move,title:(R.wildIds.includes(move)?"Claim ":"Grow ")+graft.name,why:"Spend "+format(graft.cost)+". "+payoff};
  }
  function pulseCard(s,preview){
    const p=s.trees[0],seed=R.seeds[p.seeds].name,cost=R.recipe(p,s);
    if(s.finalReply)return "Pulse adds energy to your reserve and uses your last turn.";
    const now=format(missing(p.bank,cost));
    const after=format(missing(tally(p.bank,preview.gain),cost));
    if(!now)return "You can already afford "+seed+". Pulsing adds to your reserve and takes a turn.";
    if(!after)return "Fills the "+seed+" recipe. Growing the seed takes a separate turn.";
    if(p.seeds===0&&!p.grown.includes("moth"))return "Collect Earth. Lantern Moth costs 2 Earth and adds the Soul needed for your first seed.";
    if(p.seeds===1&&cost.wind>p.bank.wind&&!preview.gain.wind)return "This pulse makes no Wind. A Wind-producing graft supplies it for Skyseed.";
    if(p.seeds===1&&cost.light>p.bank.light&&!preview.gain.light)return "This pulse makes no Light. A Light-producing graft supplies it for Skyseed.";
    if(p.grown.includes("amber")&&!p.charged&&preview.charged)return "Charges Amber Ring now. Your following pulse releases Time for the Worldseed.";
    return "After this pulse you’ll still need "+after+" for "+seed+".";
  }
  function seedCard(s){
    const p=s.trees[0];
    if(p.seeds===0)return "Score your first seed. This opens Sunleaf and Windfern so you can start making Light and Wind.";
    if(p.seeds===1){
      if(p.grown.includes("star")||p.grown.includes("prism"))return p.bank.space>0?
        "Score your second seed and open Amber Ring. You already have Space to put toward the ring.":
        "Score your second seed and open Amber Ring. Pulse your Space graft to save the Space you need for the ring.";
      return "Score your second seed and unlock Amber Ring. Grow Star Gate to earn the Space you’ll need to buy it.";
    }
    if(s.finalReply)return "Score your third seed to tie Orrin.";
    return s.equalTurns&&s.first===0?"Score your third seed. Orrin gets one final turn to tie.":"Spend your saved energy to score your third seed and win.";
  }
  function graftCard(s,id){
    const p=s.trees[0],graft=R.grafts[id],recipe=R.recipe(p,s),seed=R.seeds[p.seeds].name;
    let why=GroveGrowth.reasons[id];
    if(id==="sun")why="Start making Light for Skyseed. This opens Sky Sail, which adds the Wind you’ll also need.";
    if(id==="fern")why="Start making Wind for Skyseed. This opens Dawn Orchid, which adds the Light you’ll also need.";
    if(id==="sail"&&R.offers(p,s,0).includes("veil"))why="Add 1 Wind per pulse before the grove bonus. Honey Veil adds 2 Wind and costs 1 more Earth.";
    if(id==="dawn"&&R.offers(p,s,0).includes("cloud"))why="Add 1 Light per pulse before the grove bonus. Cloud Orchid adds 2 Light and costs 1 more Earth.";
    if(id==="star"&&p.seeds===1)why="An early Star Gate earns Space while you save for Skyseed. Space pays for Amber Ring and the Worldseed.";
    if(id==="amber")why="You need Time for the Worldseed. Build the ring, pulse once to charge it, then pulse again to collect Time.";
    if(id==="cap"&&recipe.soul>0)why="The Heartwood Worldseed needs "+recipe.soul+" Soul. Mooncap adds another Soul to each pulse that makes Wind.";
    const spent=Object.fromEntries(R.energies.map(k=>[k,p.bank[k]-(graft.cost[k]||0)]));
    const before=format(missing(p.bank,recipe)),after=format(missing(spent,recipe));
    const affordable=Object.entries(graft.cost).every(([k,n])=>p.bank[k]>=n);
    const tradeoff=affordable&&before!==after&&after?"After this purchase, "+seed+" still needs "+after+".":"";
    return {why,tradeoff};
  }
  function growNote(s,preview,canHarvest){
    const p=s.trees[0];
    if(s.finalReply)return "This is your last turn. Only a completed Worldseed can tie the duel.";
    if(p.seeds===0)return "Lantern Moth makes Soul for Rootseed. Stonewell Root adds Earth for future grafts.";
    if(p.seeds===1){
      const canBuildStar=R.legal({...s,active:0},"star");
      if(canBuildStar)return canHarvest?
        "Skyseed and Star Gate are both affordable. One scores your second seed. The other spends some of the same energy to start making Space.":
        "Star Gate is affordable now. It spends some of the Light and Wind needed for Skyseed, and adds Space to later pulses.";
      if(canHarvest)return "Skyseed scores your second seed and opens the next group of grafts.";
      if(!preview.gain.light&&!preview.gain.wind)return "Skyseed needs Light and Wind. Sunleaf starts a Light chain. Windfern starts a Wind chain.";
      if(!preview.gain.wind)return "Your tree makes Light. A graft that adds Wind can supply the other half of the Skyseed recipe.";
      if(!preview.gain.light)return "Your tree makes Wind. A graft that adds Light can supply the other half of the Skyseed recipe.";
      return "Your pulses can produce both energies needed for Skyseed.";
    }
    if(canHarvest)return "Your reserve covers the Worldseed recipe.";
    const need=missing(p.bank,R.recipe(p,s));
    if(need.time&&!preview.gain.time){
      if(p.grown.includes("amber")&&preview.charged)return "Your next pulse charges Amber Ring. It releases Time on the following pulse.";
      if(!preview.gain.space)return "Star Gate and Prism Nest make Space, which pays for Amber Ring and lets it charge.";
      return "Amber Ring uses the Space your tree makes to charge. It releases Time on the following pulse.";
    }
    if(need.space&&!preview.gain.space)return "Star Gate makes Space on pulses that already produce both Light and Wind.";
    return "Your final seed still needs "+format(need)+".";
  }
  window.GroveAdvice={get,pulseCard,seedCard,graftCard,growNote};
})();
