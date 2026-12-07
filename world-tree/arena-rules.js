(() => {
  "use strict";

  const energies = ["earth","soul","light","wind","space","time"];
  const colors = {earth:"#efbb77",soul:"#ffa9db",light:"#ffe597",wind:"#8ff6cb",space:"#c2b6ff",time:"#ffaf82"};
  const regions = {
    roots:{name:"Roots",energy:"earth",slots:[2,3,4]},
    west:{name:"West bough",energy:"light",slots:[1,2,3]},
    east:{name:"East bough",energy:"wind",slots:[1,2,3]},
    bridge:{name:"Bough bridge",energy:"soul",slots:[0,1,1]},
    crown:{name:"Crown",energy:"space",slots:[0,0,4]}
  };
  const boughs = ["west","east"];
  const grafts = {
    moth:{name:"Lantern Moth",region:"roots",stage:0,cost:{earth:2},makes:{soul:2},why:"Start making Soul. It pays for seeds and feeds deeper root grafts."},
    stone:{name:"Stonewell Root",region:"roots",stage:0,cost:{earth:3},makes:{earth:2},why:"Get more Earth on every pulse to finance extra grafts."},
    sun:{name:"Sunleaf",region:"bough",stage:0,cost:{earth:2},makes:{light:2},why:"Start making Light. A bough that makes Light can feed Sky Sail."},
    fern:{name:"Windfern",region:"bough",stage:0,cost:{earth:2},makes:{wind:2},why:"Start making Wind. A bough that makes Wind can feed Dawn Orchid."},
    glow:{name:"Glowcap Bed",region:"roots",stage:1,cost:{earth:3,soul:2},needs:{earth:4,soul:2},makes:{soul:3},why:"Turn rich roots into a steady Soul engine for Heartwood."},
    deep:{name:"Deep Roots",region:"roots",stage:1,cost:{earth:4,soul:2},needs:{soul:3},makes:{earth:3},why:"Put surplus Soul back to work. This can feed Earth-hungry crown grafts."},
    sail:{name:"Sky Sail",region:"bough",stage:1,cost:{earth:3,light:2},needs:{light:2},makes:{wind:2},why:"Turn a Light bough into a bough that can make both energies."},
    dawn:{name:"Dawn Orchid",region:"bough",stage:1,cost:{earth:3,wind:2},needs:{wind:2},makes:{light:2},why:"Add a Light source to a Wind bough and open mixed-energy combos."},
    spire:{name:"Solar Spire",region:"bough",stage:1,cost:{earth:3,light:2},needs:{light:2},makes:{light:2},why:"Concentrate Light for Starfall and raise the payoff of other canopy grafts."},
    sweep:{name:"Gale Fan",region:"bough",stage:1,cost:{earth:3,wind:2},needs:{wind:2},makes:{wind:2},why:"Build enough Wind to power Stormglass and qualify for Solstice."},
    bridge:{name:"Living Bridge",region:"bridge",stage:1,cost:{earth:4,light:1,wind:1},needs:{light:2,wind:2},makes:{light:1,wind:1},why:"Join the boughs so they and the crown can share fresh energy. Grow it on a Light grove bonus to save 1 Earth."},
    veil:{name:"Honey Veil",region:"bough",stage:1,cost:{earth:3,light:2},needs:{light:2,soul:2},makes:{wind:3},wild:true,why:"Claim this shared graft to get extra Wind from fresh Light and Soul."},
    cloud:{name:"Cloud Orchid",region:"bough",stage:1,cost:{earth:3,wind:2},needs:{wind:2,soul:2},makes:{light:3},wild:true,why:"Claim this shared graft to get extra Light from fresh Wind and Soul."},
    choir:{name:"Root Choir",region:"roots",stage:1,cost:{earth:3,soul:2},needs:{earth:3,soul:2},makes:{earth:1,soul:2},expanded:true,why:"Rich soil and fresh Soul give you more of both. Nursery Hollow can supply the third Earth it needs."},
    dew:{name:"Dewleaf",region:"bough",stage:1,cost:{earth:2,light:2},needs:{light:2},makes:{soul:2},expanded:true,why:"Turn a bright bough into a Soul source. It can feed the crown without a Lantern Moth."},
    breeze:{name:"Breezebloom",region:"bough",stage:1,cost:{earth:3,soul:2},needs:{soul:3},makes:{wind:3},expanded:true,why:"A rich Soul engine can make Wind for a Skyseed, a bridge, or Solstice."},
    silk:{name:"Silk Bridge",region:"bridge",stage:1,cost:{earth:3,soul:2},needs:{soul:3,light:2},makes:{soul:1,light:2},expanded:true,why:"Connect both boughs and amplify Soul and Light. Its glow can power Moon Loom."},
    tempest:{name:"Tempest Bridge",region:"bridge",stage:1,cost:{earth:4,wind:3},needs:{earth:3,wind:3},makes:{wind:2,light:1},expanded:true,why:"Connect both boughs. Nursery Hollow and Windfern with Gale Fan can power the surge. A fresh surge gives Stormglass 1 extra Time."},
    bark:{name:"Ancient Bark",region:"crown",stage:2,cost:{earth:6,soul:3},needs:{earth:5,soul:4},makes:{time:2},why:"Make Time directly from a strong root network. This is Heartwood’s route into the crown."},
    ever:{name:"Evergreen Heart",region:"crown",stage:2,cost:{earth:4,time:1},needs:{earth:7,time:2},makes:{soul:3},why:"Deep roots and fresh Time feed a second burst of Soul. An older tree pays its energy back into new growth."},
    star:{name:"Star Gate",region:"crown",stage:2,cost:{earth:4,light:1,wind:1},needs:{light:2,wind:2},makes:{space:2},why:"Make Space from Light and Wind in the same bough or across linked boughs."},
    prism:{name:"Prism Nest",region:"crown",stage:2,cost:{earth:4,light:2,wind:2},needs:{light:4,wind:4},makes:{space:3},wild:true,why:"A balanced canopy can use this shared graft to make a large burst of Space."},
    storm:{name:"Stormglass",region:"crown",stage:2,cost:{earth:5,wind:3},needs:{wind:4,light:2},makes:{time:2},why:"Make Time from Wind and Light in one bough or across a bridge. If Tempest Bridge fires on the same pulse, make 3 Time."},
    amber:{name:"Amber Ring",region:"crown",stage:2,cost:{earth:3,space:2},needs:{space:2},makes:{time:1},why:"A Space engine can start making Time through this ring."},
    echo:{name:"Echo Lotus",region:"crown",stage:2,cost:{earth:3,soul:2},needs:{time:2,soul:2},makes:{space:2,light:1},wild:true,why:"Late-game Time and Soul loop back into Space and Light. It can open a second Worldseed route."},
    loom:{name:"Moon Loom",region:"crown",stage:2,cost:{earth:4,light:2,soul:2},needs:{light:4,soul:4},makes:{space:3},expanded:true,why:"Make Space out of Light and Soul. Aurora can grow from this engine without a Wind supply."},
    sundial:{name:"Sundial Flower",region:"crown",stage:2,cost:{earth:4,light:3},needs:{light:4,wind:3},makes:{time:2},expanded:true,why:"Make Time from a bright canopy. A separate bough can supply the rest of Solstice’s Wind."},
    falling:{name:"Falling Stars",region:"crown",stage:2,cost:{earth:3,light:2},needs:{space:2},makes:{light:1,wind:1},expanded:true,why:"Use 2 fresh Space to make 1 Light and 1 Wind. Grow it after Living Bridge to spend saved Space on a stronger recipe."},
    astral:{name:"Astral Bloom",region:"crown",stage:2,cost:{earth:3,space:2},needs:{space:3,soul:2},makes:{light:2,soul:2},wild:true,expanded:true,why:"Claim this shared flower to return fresh Space to your tree as Light and Soul."},
    rings:{name:"Year Rings",region:"crown",stage:2,cost:{earth:4},needs:{earth:3},makes:{time:1},since:6,why:"Your first Time source can run on Earth alone. Nursery Hollow or Stonewell Root supplies the 3 fresh Earth it needs."},
    weft:{name:"Chronicle Bloom",region:"crown",stage:2,cost:{earth:4,time:2},needs:{earth:3,time:1},makes:{time:1,space:1},since:6,why:"Spend your first saved Time on a graft that makes more Time and opens a new source of Space."},
    bower:{name:"Lantern Bower",region:"bough",stage:2,cost:{earth:3,soul:2},needs:{light:2,soul:2},makes:{wind:1,light:1},since:6,why:"Turn fresh Soul and Light into more Light and Wind. It can strengthen a quiet bough and count toward Awakening."},
    archive:{name:"Memorywood Archive",region:"roots",stage:4,cost:{earth:7,soul:6},needs:{earth:5,soul:4},makes:{time:2,space:1},since:7,why:"Turn deep roots and Soul into Time and Space. Use that Time to help pay for an Elder Seed."},
    lantern:{name:"Prism Lantern",region:"crown",stage:4,cost:{earth:6,light:6},needs:{light:4},makes:{space:2,soul:2},since:7,why:"Turn a bright canopy into Space and Soul. Bank the Space as you work toward an Elder Seed."},
    aerie:{name:"Storm Aerie",region:"bough",stage:4,cost:{earth:6,wind:7},needs:{wind:4},makes:{wind:2,time:2},since:7,why:"Turn a strong Wind bough into a source of Time. A bridge lets it draw Wind from both boughs."},
    frostglass:{name:"Frostglass Orchid",region:"crown",stage:2,cost:{earth:4,space:1},needs:{space:2,wind:2},makes:{time:2,light:1},wild:true,since:8,why:"Turn fresh Space and Wind into Time and a little Light. It can help a Star Gate tree pivot toward Solstice."},
    comet:{name:"Comet Willow",region:"bough",stage:4,cost:{earth:6,space:3},needs:{light:2,wind:2},makes:{space:2,wind:1},wild:true,since:8,why:"An Elder graft for a mixed bough. Feed it fresh Light and Wind to make Space during your Elder Pulses."},
    moonroot:{name:"Moonroot Hollow",region:"roots",stage:4,cost:{earth:6,time:3},needs:{earth:4,soul:4},makes:{soul:3,time:1},wild:true,since:8,why:"An Elder graft for a deep root engine. Invest saved Time to turn every qualifying Pulse into more Soul and Time."},
    terrace:{name:"Root Terrace",region:"roots",stage:6,cost:{earth:9,soul:2},needs:{earth:4},makes:{earth:2,soul:1},upgrade:true,since:9,why:"Deepen the roots. Rich soil makes more Earth for growth and carries Soul up the tree."},
    sunvault:{name:"Sun Arbor",region:"west",stage:6,cost:{earth:6,light:5},needs:{light:3},makes:{light:2,earth:1},upgrade:true,since:9,why:"Use the West bough’s Light to feed itself and send fresh Earth onward."},
    windloft:{name:"Wind Loft",region:"east",stage:6,cost:{earth:6,wind:5},needs:{wind:3},makes:{wind:2,time:1},upgrade:true,since:9,why:"Use the East bough’s Wind to make more Wind and open another source of Time."},
    braid:{name:"Bridge Braid",region:"bridge",stage:6,cost:{earth:7,light:3,wind:3},needs:{light:2,wind:2},makes:{light:1,wind:1,soul:1},upgrade:true,since:9,why:"Grow over an existing bridge. Turn both boughs’ energy into a little of each and add Soul."},
    starlace:{name:"Starlace Crown",region:"crown",stage:6,cost:{earth:7,space:3},needs:{space:2,light:2},makes:{space:2,soul:1},upgrade:true,since:9,why:"Use fresh Space and Light to expand crown production and feed another Soul combo."}
  };
  const previousTempest={...grafts.tempest,cost:{earth:3,wind:2},needs:{earth:4,wind:3},
    why:"Connect both boughs. Strong roots and fresh Wind make a surge of Wind and a little Light."};
  const previousStormglass={...grafts.storm,why:"Make Time from Wind and Light in one bough or across a bridge."};
  const previousLivingBridge={...grafts.bridge,why:"Join the boughs. Each can use the other’s fresh energy, and the crown can combine both."};
  const previousFallingStars={...grafts.falling,why:"Turn Space back into Light and Wind. Two independent boughs can reach Starfall’s feeding target with this."};
  const linkedStars={cost:{earth:3,space:3},makes:{light:2,wind:2}};
  const specializations={
    choir:{
      bedrock:{name:"Bedrock Choir",cost:{earth:4,soul:2},needs:{earth:4,soul:2},makes:{earth:3,soul:1},
        why:"Trade some Soul for richer Earth. Feed Year Rings, Ancient Bark and Earth-heavy recipes."},
      chorus:{name:"Kindred Choir",cost:{earth:3,soul:3},needs:{earth:3,soul:3},makes:{soul:4},
        why:"Stack Soul to feed Breezebloom or Moon Loom. It needs a second fresh source or a Soul gift."}
    },
    sun:{
      flare:{name:"Sunflare Leaf",cost:{earth:3,light:3},needs:{earth:4},makes:{light:3},
        why:"Grow a brighter Light source for Solar Spire and Starfall. It relies on rich roots."},
      nectar:{name:"Nectar Leaf",cost:{earth:3,light:2},needs:{},makes:{light:1,soul:2},
        why:"Open a bough-local Soul source for Aurora. Check that the bough still has enough Light."}
    },
    fern:{
      squall:{name:"Squall Fern",cost:{earth:3,wind:3},needs:{earth:4},makes:{wind:3},
        why:"Supply more Wind for Tempest Bridge and Storm Aerie. Rich roots keep it firing."},
      kite:{name:"Kite Fern",cost:{earth:3,wind:2},needs:{},makes:{wind:1,light:2},
        why:"Open a Light source on a windy bough. Add a second Wind source to keep Gale Fan or Dawn Orchid fed."}
    },
    dew:{
      silver:{name:"Silverdance Dewleaf",cost:{earth:3,light:2,soul:2},needs:{light:3},makes:{soul:3},
        why:"Feed Breezebloom with a single bright bough. Three fresh Light keeps it working."},
      mist:{name:"Morning Mist",cost:{earth:3,soul:3},needs:{light:2,soul:2},makes:{soul:1,wind:2},
        why:"Turn a bough that already has Soul into a Wind source for a bridge or Solstice."}
    },
    rings:{
      deep:{name:"Deep Memory Rings",cost:{earth:5,time:1},needs:{earth:5},makes:{time:2},
        why:"Double the Rings’ Time when you have 5 fresh Earth. Pair it with Stonewell Root or Bedrock Choir."},
      dawn:{name:"Dawn Rings",cost:{earth:3,light:3,time:1},needs:{earth:3,light:3},makes:{time:1,space:1},
        why:"Add Space to your Time engine. Give the crown access to a bright bough first."}
    },
    star:{
      deep:{name:"Deep-Sky Gate",cost:{earth:4,space:2},needs:{light:4,wind:3},makes:{space:3},
        why:"Make more Space on a mixed canopy. This can fund Falling Stars and help reach a Celestial Grand Pulse."},
      radiant:{name:"Radiant Gate",cost:{earth:4,space:2},needs:{light:4,soul:3},makes:{space:2,light:1},
        why:"Power a gate with Soul and Light. It can feed an Aurora tree that grew very little Wind."}
    },
    storm:{
      gale:{name:"Galesong Glass",cost:{earth:4,wind:4},needs:{wind:5,light:1},makes:{time:2},
        why:"Lean into Wind for Solstice. A firing Tempest Bridge still adds 1 Time."},
      dawn:{name:"Dawnstorm Glass",cost:{earth:4,light:4},needs:{wind:3,light:3},makes:{time:1,light:2},
        why:"Trade a little Time for Light. Feed a bright crown and keep the Tempest Bridge’s Time bonus."}
    },
    loom:{
      silk:{name:"Silversilk Loom",cost:{earth:4,soul:4,space:1},needs:{light:4,soul:6},makes:{space:4},
        why:"Pour surplus Soul into Space for Aurora and the Celestial Grand Pulse."},
      moon:{name:"Moonthread Loom",cost:{earth:4,light:3,space:1},needs:{light:5,soul:3},makes:{space:2,soul:2},
        why:"Weave Soul back into a bright tree. Feed another graft that needs Soul on the same Pulse."}
    },
    falling:{
      trail:{name:"Comet Trail",cost:{earth:3,space:3},needs:{space:3},makes:{wind:3,light:1},
        why:"Tilt the falling light toward Wind. This recipe works on any tree with enough fresh Space."},
      shower:{name:"Lantern Shower",cost:{earth:3,space:3},needs:{space:3},makes:{light:3,soul:1},
        why:"Use Space to make Light and Soul. This recipe can strengthen an Aurora canopy."}
    }
  };
  function graftCard(id,edition=9){
    if(edition<5&&id==="falling")return previousFallingStars;
    if(edition<4&&id==="bridge")return previousLivingBridge;
    if(edition<3&&id==="tempest")return previousTempest;
    if(edition<3&&id==="storm")return previousStormglass;
    return grafts[id];
  }
  const legacySeeds = [
    {soul:{name:"Soul Rootseed",cost:{earth:2,soul:2}},light:{name:"Light Rootseed",cost:{earth:2,light:2}},wind:{name:"Wind Rootseed",cost:{earth:2,wind:2}}},
    {root:{name:"Heartwood Skyseed",cost:{earth:6,soul:5}},woven:{name:"Woven Skyseed",cost:{light:4,wind:4}},bloom:{name:"Bloom Skyseed",cost:{soul:3,light:4}},storm:{name:"Storm Skyseed",cost:{soul:3,wind:4}}},
    {heart:{name:"Heartwood Worldseed",cost:{earth:10,soul:9,time:4},feed:{earth:7,soul:7,time:2}},
      star:{name:"Starfall Worldseed",cost:{light:9,wind:9,space:4},feed:{light:4,wind:4,space:2}},
      storm:{name:"Solstice Worldseed",cost:{light:6,wind:10,time:4},feed:{light:3,wind:5,time:2}}}
  ];
  const seeds=[...legacySeeds.slice(0,2),{
    ...legacySeeds[2],
    star:{...legacySeeds[2].star,cost:{light:8,wind:8,space:2},feed:{light:5,wind:5,space:2}},
    aurora:{name:"Aurora Worldseed",cost:{soul:8,light:8,space:3},feed:{soul:5,light:5,space:3}}
  }];
  const lateSeeds=[
    {root:{name:"Root Canopyseed",cost:{earth:12,soul:9}},light:{name:"Light Canopyseed",cost:{earth:10,light:9}},
      wind:{name:"Wind Canopyseed",cost:{earth:10,wind:9}}},
    {root:{name:"Memory Elder Seed",cost:{earth:15,soul:10,time:8}},light:{name:"Prism Elder Seed",cost:{earth:12,light:11,space:8}},
      wind:{name:"Storm Elder Seed",cost:{earth:12,wind:12,time:8}}},
    {root:{name:"Root Groveseed",cost:{earth:18,soul:13,time:7}},light:{name:"Light Groveseed",cost:{earth:16,light:14,space:7}},
      wind:{name:"Wind Groveseed",cost:{earth:16,wind:14,time:7}}},
    {root:{name:"Memory Eternal Seed",cost:{earth:20,soul:16,time:12}},light:{name:"Prism Eternal Seed",cost:{earth:18,light:17,space:11}},
      wind:{name:"Storm Eternal Seed",cost:{earth:18,wind:18,time:12}}}
  ];
  const specialistGroveseeds={
    root:lateSeeds[2].root,
    light:{...lateSeeds[2].light,cost:{earth:12,light:18,space:7}},
    wind:{...lateSeeds[2].wind,cost:{earth:12,wind:18,time:7}}
  };
  const revisedGroveseeds={...specialistGroveseeds,light:{...specialistGroveseeds.light,cost:{earth:14,light:16,space:6}}};
  const revisedEternals={...lateSeeds[3],light:{...lateSeeds[3].light,cost:{earth:20,light:15,space:9}}};
  const offshootNames={earth:"Taproot",soul:"Spirit",light:"Sunlit",wind:"Gale",space:"Nebula",time:"Amber"};
  // Space and Time arrive through later grafts. Price these seeds in their own harvest size.
  const offshootTarget=id=>({earth:18,soul:14,light:14,wind:14,space:10,time:10})[id];
  const forestStage=(suffix,soil,planting)=>Object.fromEntries(Object.entries(offshootNames).map(([id,name])=>{
    const energy=planting?Math.ceil(offshootTarget(id)/2):offshootTarget(id);
    return [id,{name:name+" "+suffix,cost:id==="earth"?{earth:soil+energy}:{earth:soil,[id]:energy}}];
  }));
  const offshootSeeds=forestStage("Daughterseed",9,true),forestSeeds=forestStage("Forestseed",10,false);
  const gifts={earth:{name:"Deep Sap"},soul:{name:"Kindred Sap"},light:{name:"Golden Sap"},wind:{name:"Gale Sap"}};
  const groveTraits=[
    {name:"Deep Soil",region:"roots",graft:"choir",energy:"soul",why:"Root Choir makes 1 extra Soul when it fires."},
    {name:"Starlit Crossing",region:"crown",graft:"star",source:"bridge",energy:"space",why:"Star Gate makes 1 extra Space when Living Bridge fires too."},
    {name:"Tidal Tailwind",region:"east",graft:"sweep",energy:"wind",why:"Gale Fan makes 1 extra Wind when it fires on the East bough."},
    {name:"Frostglass",region:"crown",graft:"weft",source:"rings",energy:"space",why:"Chronicle Bloom makes 1 extra Space when Year Rings feeds it."},
    {name:"Moonweave",region:"crown",graft:"loom",source:"silk",energy:"space",why:"Moon Loom makes 1 extra Space when Silk Bridge fires too."}
  ];
  const earlierDeepSoil={...groveTraits[0],energy:"earth",why:"Root Choir makes 1 extra Earth when it fires."};
  const scars = {
    blossom:{name:"Returning Blossom",why:"Your Skyseed costs 1 less of each energy."},
    nursery:{name:"Nursery Hollow",why:"Your roots make 1 more Earth each time you pulse."}
  };
  const blank = () => Object.fromEntries(energies.map(key=>[key,0]));
  const enough = (stock,need={}) => Object.entries(need).every(([key,amount])=>stock[key]>=amount);
  const add = (stock,gain) => { for(const [key,value] of Object.entries(gain))stock[key]+=value; };
  const pooled = (...stocks) => {
    const total=blank();
    for(const stock of stocks)add(total,stock);
    return total;
  };
  const owned = (tree,id) => tree.grafts.find(graft=>graft.id===id);
  const awakeningTarget=8;
  const elderGraftTarget=10,elderPulseTarget=2;
  const harvestRecipes={
    heart:{name:"Heartwood harvest",combos:[["choir","bark"]]},
    star:{name:"Starfall harvest",combos:[["bridge","falling"],["sail","dawn","falling"]]},
    storm:{name:"Solstice harvest",combos:[["tempest","storm"]]},
    aurora:{name:"Aurora harvest",combos:[["silk","loom"]]}
  };
  const harvestSoil=[{from:"star",to:"falling",amount:2},{from:"tempest",to:"storm",amount:2}];
  function pulseHarvest(tree,fired,packets,total){
    const world=tree.world?.id,recipe=harvestRecipes[world];
    const sources=tree.seeds>=3&&tree.world?.pulses>=2&&recipe?.combos.find(combo=>combo.every(id=>fired.has(id)));
    const freshSources=harvestSoil.filter(pair=>fired.has(pair.from)&&fired.has(pair.to));
    if(!sources&&!freshSources.length)return null;
    let freshEarth=0;
    // Falling fruit reaches soil after every graft has resolved, including any channel.
    for(const {from,to,amount} of freshSources){
      freshEarth+=amount;
      packets.push({to,from:[from],energy:"earth",amount,favored:false,harvestSoil:true});
    }
    total.earth+=freshEarth;
    return {world:world||null,name:sources?recipe.name:"Falling soil",sources:sources||[],
      freshSources,freshEarth,reserveEarth:sources?4:0,growth:sources?2:0};
  }
  const growthCount=packet=>packet.activeGrafts+(packet.harvest?.growth||0);
  const elderGrafts=["archive","lantern","aerie","comet","moonroot"];
  const areaUpgrades=["terrace","sunvault","windloft","braid","starlace"];
  const isAreaUpgrade=id=>areaUpgrades.includes(id);
  const grandTarget=12;
  const grandRoutes={
    whole:{name:"Whole Grove",energy:"light",count:grandTarget,area:null,local:0,need:{}},
    roots:{name:"Deep Roots",energy:"earth",count:10,area:"roots",local:3,need:{earth:12,soul:9,time:4}},
    crown:{name:"Celestial Crown",energy:"space",count:10,area:"crown",local:3,need:{space:7,time:4}}
  };
  const expansion=state=>state.edition>=10;
  const grandOptions=state=>expansion(state)?grandRoutes:{whole:grandRoutes.whole};
  function grandProgress(state,packet){
    const fired=new Set(packet.packets.map(item=>item.to));
    const hasUpgrade=[...fired].some(isAreaUpgrade);
    return Object.entries(grandOptions(state)).map(([id,route])=>{
      const local=[...fired].filter(graft=>grafts[graft]?.region===route.area).length;
      const missing=Object.fromEntries(Object.entries(route.need).filter(([key,amount])=>packet.gain[key]<amount)
        .map(([key,amount])=>[key,amount-packet.gain[key]]));
      return {id,route,local,hasUpgrade,missing,ready:hasUpgrade&&growthCount(packet)>=route.count&&
        local>=route.local&&!Object.keys(missing).length};
    });
  }
  const grandPulseRoute=(state,packet)=>grandProgress(state,packet).find(route=>route.ready)?.id;
  const grandPulseReady=(packet,state={})=>Boolean(grandPulseRoute(state,packet));
  const isElderGraft=id=>elderGrafts.includes(id);
  const elderPulseReady=packet=>growthCount(packet)>=elderGraftTarget&&packet.packets.some(item=>isElderGraft(item.to));
  const hasAwakening=state=>state.edition>=6;
  const newGrove=state=>state.edition>=9&&state.mode!=="challenge";
  const seedTarget=state=>state.edition>=15&&newGrove(state)?9:newGrove(state)?7:state.edition>=7?5:3;
  const giftDue=(state,tree)=>newGrove(state)&&Boolean(tree.giftDue);
  function groveTrait(state){
    if(!newGrove(state))return null;
    const index=tutorialPaths[state.lesson]?.grove??Math.floor(state.seed/13)%groveTraits.length;
    return index===0&&state.edition<13?earlierDeepSoil:groveTraits[index];
  }
  const finished=(state,tree)=>tree.seeds===seedTarget(state)&&(!hasAwakening(state)||tree.awakened);
  const workshop=state=>state.mode==="workshop";
  const drafting=state=>state.mode==="draft"&&state.draft.picks.length<2;
  const draftCards=["moth","sun","fern","stone"];
  const draftMoves=state=>draftCards.filter(id=>!state.draft.picks.some(pick=>pick.id===id))
    .map(id=>({type:"draft",id,region:{sun:"west",fern:"east"}[id]||"roots"}));
  const player = () => ({bank:blank(),grafts:[],seeds:0,scar:null,world:null,awakened:false});
  function fresh(mode="standard",seed=Date.now(),lessonId){
    const guided=mode==="tutorial",first=guided?0:seed%2;
    const lesson=guided&&Object.hasOwn(tutorialPaths,lessonId)?tutorialPaths[lessonId]:null;
    const cycle=["earth","soul","light","wind","space","time"];
    if(!guided||lesson)cycle.push(...cycle.splice(0,lesson?.grove??Math.floor(seed/13)%cycle.length));
    const wild=[["veil","echo","astral"],["cloud","prism","astral"],["veil","prism"],["cloud","echo","astral"],["veil","cloud","echo"]][Math.floor(seed/7)%5];
    const skyPool=["veil","cloud","prism","echo","astral","frostglass"].filter(id=>!wild.includes(id));
    const market=mode==="standard"||mode==="draft"?{
      sky:skyPool[Math.floor(seed/11)%skyPool.length],canopy:["comet","moonroot"][Math.floor(seed/17)%2],reveals:[]
    }:undefined;
    return {
      edition:mode==="challenge"?9:16,mode,seed,first:mode==="workshop"?0:first,
      active:mode==="workshop"?0:mode==="draft"?1-first:first,round:1,winner:null,final:false,...(lesson?{lesson:lessonId}:{}),
      ...(market?{market}:{}),
      ...(mode==="draft"?{draft:{picks:[]}}:{}),
      cycle,wild:guided?["veil","cloud","prism","echo","astral"]:mode==="workshop"?Object.keys(grafts).filter(id=>grafts[id].wild):wild,
      rival:guided?"wind":["heart","light","wind","aurora"][Math.floor(seed/19)%4],
      trees:[player(),player()],last:[null,null]
    };
  }
  function workshopStart(seed=Date.now(),ready=false){
    const state=fresh("workshop",seed),tree=state.trees[0];
    if(ready){
      tree.seeds=2;
      tree.scar="nursery";
      tree.giftDue=true;
      tree.bank={earth:7,soul:3,light:3,wind:3,space:0,time:0};
      tree.grafts=[{id:"moth",region:"roots"},{id:"sun",region:"west"},{id:"fern",region:"east"}];
    }
    return state;
  }
  const omen = (state,round=state.round) => state.cycle[(round-1)%state.cycle.length];
  function hasLinkedStarsRecipe(state,who){
    if(state.edition<5||!state.edition)return false;
    const tree=state.trees[who],falling=owned(tree,"falling");
    return falling?Boolean(falling.charged):Boolean(owned(tree,"bridge"));
  }
  function graftEntry(state,move,who=state.active){
    const entry={id:move.id,region:move.region};
    if(move.id==="falling"&&hasLinkedStarsRecipe(state,who))entry.charged=true;
    return entry;
  }
  const graftCost=(state,id,who=state.active)=>{
    if(id==="falling"&&hasLinkedStarsRecipe(state,who))return linkedStars.cost;
    const cost=graftCard(id,state.edition||1).cost;
    return state.edition>=4&&id==="bridge"&&omen(state)==="light"?{...cost,earth:cost.earth-1}:cost;
  };
  function seedCards(state,stage){
    if(stage<3)return (state&&!state.edition?legacySeeds:seeds)[stage]||{};
    if(!state||state.edition<7||stage>=seedTarget(state))return {};
    if(stage===7)return offshootSeeds;
    if(stage===8)return forestSeeds;
    if(stage===5&&state.edition>=14)return revisedGroveseeds;
    if(stage===6&&state.edition>=14)return revisedEternals;
    if(stage===5&&state.edition>=11)return specialistGroveseeds;
    return lateSeeds[stage-3]||{};
  }
  const worldseedRefund=(state,tree)=>state.mode!=="challenge"&&tree.seeds===2&&tree.world?.pulses<2?
    seedCards(state,2)[tree.world.id]?.cost||null:null;
  function seedBlock(tree){
    if(tree.seeds===2&&tree.world)return "Worldseed already planted";
    if(tree.seeds===3&&!tree.awakened)return "Awaken your tree first";
    if(tree.seeds===4&&(tree.elderPulses||0)<elderPulseTarget)return "Complete two Elder Pulses first";
    if(tree.seeds===6&&!tree.grandPulse)return "Complete a Grand Pulse first";
    if(tree.seeds===8&&(tree.offshootFed||0)<offshootTarget(tree.offshoot))return "Feed your offshoot first";
    return "";
  }
  const costOfSeed = (tree,id,state) => {
    const card=seedCards(state,tree.seeds)[id];
    if(!card)return null;
    if(tree.seeds===8&&tree.offshoot===id)return {...card.cost,earth:card.cost.earth-6};
    if(tree.seeds!==1||tree.scar!=="blossom")return card.cost;
    return Object.fromEntries(Object.entries(card.cost).map(([key,value])=>[key,value-1]));
  };
  const slots = (tree,region,state) => regions[region].slots[Math.min(tree.seeds,2)]+
    Number(Boolean(state?.edition&&tree.seeds>=2&&region!=="bridge"))+
    Number(Boolean(state&&hasAwakening(state)&&tree.seeds>=2&&region==="crown"))+
    Number(Boolean(state?.edition>=7&&tree.seeds>=4&&region!=="bridge"))+
    Number(Boolean(state&&newGrove(state)&&tree.seeds>=6))+
    Number(Boolean(state?.edition>=15&&tree.seeds>=7&&region!=="bridge"))+
    (state&&workshop(state)&&tree.seeds>=seedTarget(state)&&region!=="bridge"?3:0);
  function availability(state,who,id,region){
    const tree=state.trees[who],graft=grafts[id];
    if(!graft||!regions[region]||(graft.region==="bough"?!boughs.includes(region):region!==graft.region))return "Wrong part of the tree";
    if(graft.expanded&&!state.edition)return "Available in a new duel";
    if(graft.since>(state.edition||1))return "Available in a new duel";
    if(owned(tree,id))return "On your tree";
    if(graft.wild){
      if(owned(state.trees[1-who],id))return "Orrin has it";
      if(state.retiredWild?.includes(id))return "Already claimed and pruned";
      if(!state.wild.includes(id))return "Outside this grove’s draw";
    }
    if(graft.stage>tree.seeds)return "Opens with "+({1:"Rootseed",2:"Skyseed",4:"Canopyseed",6:"Groveseed"})[graft.stage];
    if(id==="braid"&&!tree.grafts.some(item=>item.region==="bridge"&&!isAreaUpgrade(item.id)))return "Grow a bridge first";
    if(tree.grafts.filter(graft=>graft.region===region).length>=slots(tree,region,state))return "All slots in this area are filled";
    if(graft.region==="bridge"&&!graft.upgrade&&tree.grafts.some(item=>item.region==="bridge"&&!isAreaUpgrade(item.id)))return "One bridge per tree";
    return "";
  }
  function graftStatus(state,who,move){
    if(!move.replace)return availability(state,who,move.id,move.region);
    if(!newGrove(state))return "Available in a new duel";
    const tree=state.trees[who],previous=owned(tree,move.replace);
    if(!previous||previous.region!==move.region)return "Choose a graft in this area";
    if(previous.id===move.id)return "On your tree";
    const trees=[...state.trees];
    trees[who]={...tree,grafts:tree.grafts.filter(graft=>graft.id!==previous.id)};
    return availability({...state,trees},who,move.id,move.region);
  }
  function afterGrafting(state,tree,move,who=state.active){
    const kept=move.replace?tree.grafts.filter(graft=>graft.id!==move.replace):tree.grafts;
    return [...kept,graftEntry(state,move,who)];
  }
  function afterGrowth(state,tree,move,who=state.active){
    const channel=tree.channel;
    return {...tree,grafts:afterGrafting(state,tree,move,who),
      ...(move.replace&&(channel?.source===move.replace||channel?.target===move.replace)?{channel:null}:{})};
  }
  const specialization=(entry,edition=10)=>edition>=10&&entry?specializations[entry.id]?.[entry.path]:null;
  const pulseCard=(entry,edition)=>specialization(entry,edition)||graftCard(entry.id,edition);
  const channelCost={earth:3};
  const specializationCost=move=>move.path==="base"?{earth:2}:specializations[move.id]?.[move.path]?.cost;
  function specializationStatus(state,who,move){
    const tree=state.trees[who],entry=owned(tree,move.id);
    if(!expansion(state)||!entry||!Object.hasOwn(specializations,move.id)||
      (move.path!=="base"&&!Object.hasOwn(specializations[move.id],move.path)))return "Choose a graft on your tree";
    if(tree.seeds<2)return "Opens with Skyseed";
    return (entry.path||"base")===move.path?"Already active":"";
  }
  function channelOptions(tree){
    return tree.grafts.flatMap(target=>{
      if(target.region==="bridge")return [];
      const needs=pulseCard(target,10).needs||{};
      return tree.grafts.filter(source=>source.region!==target.region).flatMap(source=>
        Object.keys(pulseCard(source,10).makes).filter(energy=>needs[energy]).map(energy=>
          ({type:"channel",id:target.id,source:source.id,energy})));
    });
  }
  function channelStatus(state,who,move){
    const tree=state.trees[who],source=owned(tree,move.source),target=owned(tree,move.id);
    if(!expansion(state)||!source||!target||source.region===target.region||target.region==="bridge")return "Choose two grafts in different areas";
    if(tree.seeds<1)return "Opens with Rootseed";
    if(!Object.hasOwn(pulseCard(source,10).makes,move.energy)||!Object.hasOwn(pulseCard(target,10).needs||{},move.energy))return "The grafts need a matching energy";
    const channel=tree.channel;
    return channel?.source===move.source&&channel.target===move.id&&channel.energy===move.energy?"Already connected":"";
  }
  function afterEngineChange(tree,move){
    if(move.type==="specialize")return {...tree,grafts:tree.grafts.map(entry=>entry.id===move.id?
      {...entry,path:move.path==="base"?null:move.path}:entry)};
    return {...tree,channel:{source:move.source,target:move.id,energy:move.energy}};
  }
  function workshopRecord(state,result){
    const record=state.bestPulse,energy=Object.values(result.gain).reduce((sum,amount)=>sum+amount,0);
    if(!record||result.activeGrafts>record.activeGrafts||result.activeGrafts===record.activeGrafts&&energy>record.energy){
      state.bestPulse={round:state.round,activeGrafts:result.activeGrafts,energy,gain:result.gain,packets:result.packets};
    }
  }
  function pulse(tree,bonus,edition=9,trait=null,inspect=false,delivery=null){
    const total=blank(),packets=[],sources={},fired=new Set();
    const stock=Object.fromEntries(Object.keys(regions).map(region=>[region,blank()]));
    const channel=edition>=10?tree.channel:null;
    let bonusUsed=false;
    const output=(id,region,makes,parents=[],effects={})=>{
      fired.add(id);
      const boosts=trait?.region===region&&(isAreaUpgrade(id)||trait.graft===id&&(!trait.source||fired.has(trait.source)));
      for(const [energy,amount] of Object.entries(makes)){
        const favored=bonus===energy&&!bonusUsed;
        if(favored)bonusUsed=true;
        const enhanced=boosts&&trait.energy===energy;
        const value=amount+Number(favored)+Number(enhanced);
        stock[region][energy]+=value;
        total[energy]+=value;
        packets.push({to:id,from:[...new Set(parents)],energy,amount:value,favored,...effects,...(enhanced?{trait:trait.name}:{})});
        (sources[energy]??=[]).push({id,region});
      }
    };
    const parents=(entry,areas,viaBridge)=> {
      const ids=Object.keys(pulseCard(entry,edition).needs||{}).flatMap(energy=>
        (sources[energy]||[]).filter(source=>areas.includes(source.region)).map(source=>source.id));
      return viaBridge?[...ids,viaBridge]:ids.length?ids:["base"];
    };
    const channelInputs=(entry,options,needs)=>{
      const routed=(route,inputs,key)=>{
        if(route?.target!==entry.id||!needs?.[route.energy])return [];
        const source=sources[route.energy]?.find(item=>item.id===route.source);
        if(!source)return [];
        return inputs.filter(item=>!item.regions.includes(source.region)).map(item=>
          ({...item,stock:{...item.stock,[route.energy]:item.stock[route.energy]+1},[key]:route}));
      };
      const permanent=routed(channel,options,"channel");
      const distinct=delivery&&(channel?.source!==delivery.source||channel?.energy!==delivery.energy);
      return [...permanent,...routed(delivery,distinct?[...options,...permanent]:options,"mothDelivery")];
    };
    const findInput=(entry,options)=>{
      const needs=pulseCard(entry,edition).needs;
      return options.find(item=>enough(item.stock,needs))||
        channelInputs(entry,options,needs).find(item=>enough(item.stock,needs));
    };
    const resolve=(entries,inputs)=>{
      // Each successful pass lights at least one new graft. A graft can fire at most once.
      for(let pass=0;pass<entries.length;pass++){
        let changed=false;
        for(const entry of entries){
          if(fired.has(entry.id))continue;
          const option=findInput(entry,inputs(entry));
          if(!option)continue;
          const tempest=edition>=3&&entry.id==="storm"&&fired.has("tempest");
          const inputsUsed=parents(entry,option.regions,option.bridge);
          const specialized=specialization(entry,edition);
          const charged=edition>=5&&entry.charged&&!specialized&&fired.has("bridge")&&fired.has("star");
          let makes=pulseCard(entry,edition).makes,effects={};
          if(tempest){makes={...makes,time:makes.time+1};effects.tempest=true;inputsUsed.push("tempest");}
          if(charged){makes=linkedStars.makes;effects.linkedStars=true;inputsUsed.push("bridge","star");}
          if(option.channel){effects.channel=option.channel;inputsUsed.push(option.channel.source);}
          if(option.mothDelivery){effects.mothDelivery=option.mothDelivery;inputsUsed.push(option.mothDelivery.source);}
          if(specialized)effects.specialization=specialized.name;
          output(entry.id,entry.region,makes,inputsUsed,effects);
          changed=true;
        }
        if(!changed)break;
      }
    };
    const view=(regions,bridge=null)=>({stock:pooled(...regions.map(area=>stock[area])),regions,bridge});
    const bridge=tree.grafts.find(graft=>graft.region==="bridge"&&!isAreaUpgrade(graft.id))?.id;
    const connection=bridge==="bridge"?boughs:["roots",...boughs];
    const bridgeInputs=()=>[view(connection)];
    const braidInputs=()=>[view(["roots",...boughs,"bridge"],bridge)];
    const base={earth:2+Number(tree.scar==="nursery")};
    for(const gift of tree.gifts||[])base[gift]=(base[gift]||0)+1;
    if(edition>=15&&tree.offshoot)base[tree.offshoot]=(base[tree.offshoot]||0)+2;
    output("base","roots",base);
    // Buds store energy from an earlier Pulse. Opening them releases it on the opposite bough.
    if(edition>=16&&tree.buds){
      const {energy,target}=tree.buds;
      stock[target][energy]+=2;
      total[energy]+=2;
    }
    const roots=tree.grafts.filter(graft=>graft.region==="roots");
    const rootInputs=()=>[view(["roots"])];
    const canopy=tree.grafts.filter(graft=>boughs.includes(graft.region));
    const localInputs=graft=>[view(["roots",graft.region])];
    const linkedInputs=graft=>[...localInputs(graft),view(["roots",...boughs,"bridge"],bridge)];
    const crown=tree.grafts.filter(graft=>graft.region==="crown");
    const crownInputs=()=>{
      const trunk=["roots","crown"];
      return [view(trunk),...boughs.map(region=>view([...trunk,region])),
        ...(bridge?[view([...trunk,...boughs,"bridge"],bridge)]:[])];
    };
    const reachableInputs=entry=>entry.region==="roots"?rootInputs():entry.region==="crown"?crownInputs():
      entry.region==="bridge"?(isAreaUpgrade(entry.id)?braidInputs():bridgeInputs()):
        bridge?linkedInputs(entry):localInputs(entry);
    const chargedStars=edition>=5&&crown.find(graft=>graft.id==="falling"&&graft.charged&&!specialization(graft,edition));
    const resolveTree=()=>{
      resolve(roots,rootInputs);
      resolve(canopy,localInputs);
      if(bridge){
        if(!fired.has(bridge)&&findInput({id:bridge},bridgeInputs()))
          output(bridge,"bridge",graftCard(bridge,edition).makes,parents({id:bridge},connection,null));
        const braid=owned(tree,"braid");
        if(braid)resolve([braid],braidInputs);
        resolve(canopy,linkedInputs);
      }
      if(chargedStars)resolve(crown.filter(graft=>graft!==chargedStars),crownInputs);
      resolve(crown,crownInputs);
    };
    resolveTree();
    for(const route of [channel,delivery]){
      if(!route||fired.has(route.target))continue;
      const target=owned(tree,route.target);
      const inputs=target?.region==="roots"?rootInputs:target?.region==="crown"?crownInputs:bridge?linkedInputs:localInputs;
      if(target&&findInput(target,inputs(target)))resolve([target],inputs);
    }
    if(packets.some(packet=>packet.channel||packet.mothDelivery)){
      // A channel can send energy back upstream. Revisit dormant grafts until no new graft fires.
      for(let count=fired.size;count<=tree.grafts.length;){
        resolveTree();
        if(fired.size===count)break;
        count=fired.size;
      }
    }
    const harvest=edition>=12?pulseHarvest(tree,fired,packets,total):null;
    const collected=harvest?.reserveEarth?{...total,earth:total.earth+harvest.reserveEarth}:total;
    const result={gain:total,collected,packets,linked:Boolean(bridge),activeGrafts:fired.size-1,...(harvest?{harvest}:{})};
    if(inspect)result.dormant=tree.grafts.filter(entry=>!fired.has(entry.id)).map(entry=>{
      const needs=pulseCard(entry,edition).needs||{},options=reachableInputs(entry);
      const deficits=option=>Object.fromEntries(Object.entries(needs).filter(([key,amount])=>option.stock[key]<amount)
        .map(([key,amount])=>[key,amount-option.stock[key]]));
      const choices=[...options,...channelInputs(entry,options,needs)].map(option=>{
        const missing=deficits(option);
        return {regions:option.regions,missing,total:Object.values(missing).reduce((sum,amount)=>sum+amount,0)};
      });
      const closest=choices.reduce((best,item)=>item.total<=best.total?item:best);
      const split=!bridge&&entry.region!=="roots"&&entry.region!=="bridge"&&
        closest.total>0&&enough(pooled(stock.roots,stock.west,stock.east,...(entry.region==="crown"?[stock.crown]:[])),needs);
      return {id:entry.id,region:entry.region,areas:closest.regions,missing:closest.missing,split};
    });
    return result;
  }
  const pulseFor=(state,tree,bonus)=>pulse(tree,bonus,state.edition||1,groveTrait(state));
  const inspectPulse=(state,tree,bonus)=>pulse(tree,bonus,state.edition||1,groveTrait(state),true);
  function newBuds(tree,result){
    const branchPackets=result.packets.filter(p=>boughs.includes(owned(tree,p.to)?.region));
    const sleeping=tree.grafts.filter(g=>!result.packets.some(p=>p.to===g.id));
    let best=null,rank=0;
    for(const packet of branchPackets){
      const side=owned(tree,packet.to).region,target=side==="west"?"east":"west";
      const total=branchPackets.filter(p=>p.energy===packet.energy&&owned(tree,p.to).region===side)
        .reduce((sum,p)=>sum+p.amount,0);
      if(total<2)continue;
      const useful=sleeping.some(g=>(g.region===target||g.region==="crown")&&pulseCard(g,16).needs?.[packet.energy]);
      const score=total+(useful?100:0);
      if(score>rank){rank=score;best={energy:packet.energy,source:packet.to,side,target};}
    }
    return best;
  }
  function budPreview(state,tree){
    if(!tree.buds)return null;
    const bonus=omen(state),before=pulseFor(state,{...tree,buds:null},bonus),after=pulseFor(state,tree,bonus);
    const awake=new Set(before.packets.map(p=>p.to));
    return {...tree.buds,wakes:tree.grafts.filter(g=>!awake.has(g.id)&&after.packets.some(p=>p.to===g.id)).map(g=>g.id)};
  }
  function harvestBuds(state){
    const tree=state.trees[state.active];
    if(!tree.buds||state.winner!==null||finished(state,tree))return false;
    tree.bank[tree.buds.energy]+=3;
    tree.buds=null;
    return true;
  }
  function mothFor(state,who){
    if(workshop(state))return who===0?state.moth:null;
    const tree=state.trees[who];
    if(state.mode!=="standard"||!(state.edition>=15)||tree.seeds<1)return null;
    return tree.moth||{status:"resting",perch:tree.grafts[0]?.id};
  }
  function mothRoutes(state){
    if(state.winner!==null||mothFor(state,state.active)?.status!=="resting")return [];
    const tree=state.trees[state.active],bonus=omen(state);
    const dormant=new Set(inspectPulse(state,tree,bonus).dormant.map(entry=>entry.id));
    return channelOptions(tree).filter(move=>dormant.has(move.id)).map(({source,id:target,energy})=>({source,target,energy}))
      .filter(route=>pulse(tree,bonus,state.edition,groveTrait(state),false,route).packets.some(p=>p.mothDelivery));
  }
  function chooseMoth(state,keep){
    if(!workshop(state)||state.moth?.status!=="offered")return false;
    state.moth.status=keep?"resting":"declined";
    return true;
  }
  function mothFlight(state,route){
    const tree=state.trees[state.active],bonus=omen(state),before=pulseFor(state,tree,bonus);
    const after=pulse(tree,bonus,state.edition,groveTrait(state),false,route);
    const firing=new Set(before.packets.map(p=>p.to));
    return {...route,extra:Object.fromEntries(energies.map(key=>[key,after.gain[key]-before.gain[key]])),
      wakes:[...new Set(after.packets.map(p=>p.to).filter(id=>!firing.has(id)))]};
  }
  function eternalHarvest(state,tree,id,packet){
    if(!(state.edition>=12)||tree.seeds!==6||state.mode==="challenge")return null;
    const cost=costOfSeed(tree,id,state);
    if(!cost||tree.grandPulse&&enough(tree.bank,cost))return null;
    const current=packet||pulseFor(state,tree,omen(state));
    return (tree.grandPulse||grandPulseReady(current,state))&&enough(pooled(tree.bank,current.collected),cost)?current:null;
  }
  function legal(state,move,packet){
    if(!move||state.winner!==null)return false;
    if(move.delivery&&move.type!=="pulse")return false;
    const tree=state.trees[state.active];
    if(drafting(state))return move.type==="draft"&&draftMoves(state).some(item=>item.id===move.id&&item.region===move.region);
    if(!workshop(state)&&finished(state,tree))return false;
    if(tree.seeds===1&&!tree.scar)return move.type==="scar"&&Object.hasOwn(scars,move.id);
    if(giftDue(state,tree))return move.type==="gift"&&Object.hasOwn(gifts,move.id)&&!tree.gifts?.includes(move.id);
    if(move.type==="pulse")return !move.delivery||mothRoutes(state).some(route=>
      ["source","target","energy"].every(key=>route[key]===move.delivery[key]));
    if(move.type==="lift")return Boolean(worldseedRefund(state,tree));
    if(move.type==="specialize")return !specializationStatus(state,state.active,move)&&enough(tree.bank,specializationCost(move));
    if(move.type==="channel")return !channelStatus(state,state.active,move)&&enough(tree.bank,channelCost);
    if(move.type==="seed"){
      if(state.mode==="challenge")return false;
      const cost=costOfSeed(tree,move.id,state);
      return cost!==null&&((!seedBlock(tree)&&enough(tree.bank,cost))||Boolean(eternalHarvest(state,tree,move.id,packet)));
    }
    return move.type==="graft"&&!graftStatus(state,state.active,move)&&
      enough(tree.bank,graftCost(state,move.id));
  }
  function revealWild(state,stage){
    if(state.edition<8||!state.market)return null;
    const milestone=stage===1?"sky":stage===3?"canopy":null;
    const id=state.market[milestone];
    if(!id||state.wild.includes(id))return null;
    state.wild=[...state.wild,id];
    state.market={...state.market,reveals:[...state.market.reveals,{id,milestone}]};
    return id;
  }
  function apply(state,move){
    const who=state.active,tree=state.trees[who],stage=tree.seeds;
    const closing=move?.type==="seed"&&eternalHarvest(state,tree,move.id);
    if(!legal(state,move,closing))return null;
    const result={...move,who,stage};
    const flight=move.delivery&&state.mode==="standard"?mothFlight(state,move.delivery):null;
    if(move.type==="draft"){
      tree.grafts=[graftEntry(state,move)];
      state.draft={picks:[...state.draft.picks,{who,id:move.id}]};
      state.active=drafting(state)?1-who:state.first;
      state.last[who]=result;
      return result;
    }
    if(move.type==="scar"||move.type==="gift"){
      if(move.type==="scar")tree.scar=move.id;
      else{
        tree.gifts=[...(tree.gifts||[]),move.id];
        tree.giftDue=false;
      }
      state.last[who]=result;
      return result;
    }
    if(move.type==="pulse"||closing){
      Object.assign(result,closing||pulse(tree,omen(state),state.edition||1,groveTrait(state),false,move.delivery));
      if(closing)result.harvestPlanted=true;
      add(tree.bank,result.collected);
      if(stage===8&&tree.offshoot){
        tree.offshootFed=Math.min(offshootTarget(tree.offshoot),(tree.offshootFed||0)+result.gain[tree.offshoot]);
      }
      if(hasAwakening(state)&&!tree.awakened&&growthCount(result)>=awakeningTarget){
        tree.awakened=result.awakened=true;
      }
      if(tree.world&&tree.world.pulses<2&&enough(result.gain,seedCards(state,2)[tree.world.id].feed)){
        tree.world.pulses++;
        result.fed=tree.world.pulses;
        if(tree.world.pulses===2)tree.seeds=3;
      }
      if(state.edition>=16){
        if(!tree.forest)tree.lastPulseColors=energies.filter(key=>result.gain[key]>0).sort((a,b)=>result.gain[b]-result.gain[a]).slice(0,2);
        if(tree.buds){result.flowered=tree.buds;tree.buds=null;}
        else if(tree.seeds>=3)tree.buds=newBuds(tree,result);
      }
      if(state.mode!=="challenge"&&stage===4&&state.edition>=7&&(tree.elderPulses||0)<elderPulseTarget&&elderPulseReady(result)){
        result.elderFed=tree.elderPulses=(tree.elderPulses||0)+1;
      }
      if(newGrove(state)&&stage===6&&!tree.grandPulse){
        const route=grandPulseRoute(state,result);
        if(route){tree.grandPulse=result.grandFed=true;tree.grandRoute=result.grandRoute=route;}
      }
      if(workshop(state)){
        workshopRecord(state,result);
        if(move.delivery)state.moth.status="spent";
        if(!state.moth&&tree.seeds>=3){
          const perch=result.packets.find(p=>owned(tree,p.to)?.region==="crown"&&
            boughs.every(side=>p.from.some(id=>owned(tree,id)?.region===side)));
          if(perch)state.moth={status:"offered",perch:perch.to};
        }
      }
      if(flight)tree.moth={status:"spent",flight};
    }
    if(move.type==="lift"){
      result.id=tree.world.id;
      result.refund=worldseedRefund(state,tree);
      add(tree.bank,result.refund);
      tree.world=null;
    }else if(move.type==="specialize"||move.type==="channel"){
      const cost=move.type==="specialize"?specializationCost(move):channelCost;
      for(const [key,value] of Object.entries(cost))tree.bank[key]-=value;
      Object.assign(tree,afterEngineChange(tree,move));
    }else if(move.type==="graft"||move.type==="seed"){
      const cost=move.type==="seed"?costOfSeed(tree,move.id,state):graftCost(state,move.id);
      for(const [key,value] of Object.entries(cost))tree.bank[key]-=value;
      if(move.type==="graft"){
        Object.assign(tree,afterGrowth(state,tree,move));
        if(move.replace&&grafts[move.replace].wild&&!workshop(state))state.retiredWild=[...(state.retiredWild||[]),move.replace];
      }
      else if(stage===2)tree.world={id:move.id,pulses:0};
      else{
        tree.seeds++;
        if(stage===3){tree.canopy=move.id;tree.elderPulses=0;}
        if(stage===4)tree.elder=move.id;
        if(stage===5)tree.groveseed=move.id;
        if(stage===6)tree.eternal=move.id;
        if(stage===7){tree.offshoot=move.id;tree.offshootFed=0;}
        if(stage===8)tree.forest=move.id;
        if(newGrove(state)&&(stage===1||stage===3))tree.giftDue=true;
        const reveal=revealWild(state,stage);
        if(reveal)result.wildRevealed=reveal;
      }
    }
    state.last[who]=result;
    if(workshop(state)){
      state.round++;
      return result;
    }
    if(state.mode==="challenge"){
      state.challenge={...state.challenge,used:state.challenge.used+1};
      if(move.type==="pulse"&&challengeWon(state,result))state.winner=0;
      else if(state.challenge.used>=challenges[state.challenge.id].turns)state.winner="failed";
      if(state.winner===null)state.round++;
      return result;
    }
    if(state.final){
      state.winner=finished(state,tree)?"draw":state.first;
      state.final=false;
    }else if(finished(state,tree)){
      if(who===state.first)state.final=true;
      else state.winner=who;
    }
    if(state.winner===null){
      state.active=1-who;
      if(state.active===state.first)state.round++;
    }
    return result;
  }
  const graftMove=(id,region=grafts[id].region)=>({type:"graft",id,region});
  const pulseMove={type:"pulse"};
  const plans = {
    heart:{scar:"nursery",root:"soul",sky:["root","bloom","storm"],world:"heart",
      build:[graftMove("moth"),graftMove("stone"),graftMove("glow"),graftMove("deep"),graftMove("bark"),graftMove("ever")]},
    light:{scar:"blossom",root:"light",sky:["woven","bloom","root"],world:"star",
      build:[graftMove("sun","west"),graftMove("sail","west"),graftMove("fern","east"),graftMove("bridge"),graftMove("star"),graftMove("spire","west"),graftMove("sweep","east")]},
    wind:{scar:"blossom",root:"wind",sky:["woven","storm","root"],world:"storm",
      build:[graftMove("fern","east"),graftMove("dawn","east"),graftMove("sun","west"),graftMove("bridge"),graftMove("storm"),graftMove("sweep","east"),graftMove("spire","west")]},
    bridge:{scar:"nursery",root:"light",sky:["woven","storm","bloom"],world:"star",
      build:[graftMove("sun","west"),graftMove("fern","east"),graftMove("bridge"),graftMove("stone"),graftMove("star"),graftMove("spire","west"),graftMove("sweep","east")]},
    solstice:{scar:"nursery",root:"wind",sky:["woven","storm","bloom"],world:"storm",
      build:[graftMove("fern","east"),graftMove("sun","west"),graftMove("bridge"),graftMove("stone"),graftMove("sweep","east"),graftMove("storm"),graftMove("spire","west")]},
    choir:{scar:"nursery",root:"soul",sky:["root","bloom"],world:"heart",expanded:true,
      build:[graftMove("moth"),graftMove("choir"),graftMove("deep"),graftMove("bark"),graftMove("ever")]},
    split:{scar:"nursery",root:"light",sky:["woven"],world:"star",expanded:true,
      build:[graftMove("sun","west"),graftMove("sail","west"),graftMove("fern","east"),graftMove("dawn","east"),graftMove("star"),graftMove("falling")]},
    linked:{scar:"nursery",root:"light",sky:["woven"],world:"star",expanded:true,
      build:[graftMove("sun","west"),graftMove("fern","east"),graftMove("bridge"),graftMove("star"),graftMove("spire","west"),graftMove("sweep","east")]},
    starfall:{scar:"nursery",root:"light",sky:["woven"],world:"star",expanded:true,minEdition:5,
      build:[graftMove("sun","west"),graftMove("fern","east"),graftMove("bridge"),graftMove("star"),graftMove("falling"),graftMove("sail","west"),graftMove("dawn","east")]},
    gust:{scar:"nursery",root:"wind",sky:["woven"],world:"storm",expanded:true,
      build:[graftMove("fern","east"),graftMove("sun","west"),graftMove("bridge"),graftMove("sweep","east"),graftMove("storm"),graftMove("spire","west")]},
    tempest:{scar:"nursery",root:"wind",sky:["woven","storm"],world:"storm",expanded:true,minEdition:3,
      build:[graftMove("fern","east"),graftMove("sweep","east"),graftMove("tempest"),graftMove("sun","west"),graftMove("storm")]},
    tempestLegacy:{scar:"nursery",root:"wind",sky:["woven","storm"],world:"storm",expanded:true,maxEdition:2,
      build:[graftMove("fern","east"),graftMove("sweep","east"),graftMove("stone"),graftMove("tempest"),graftMove("sun","west"),graftMove("storm")]},
    aurora:{scar:"nursery",root:"soul",sky:["bloom","root"],world:"aurora",expanded:true,
      build:[graftMove("moth"),graftMove("choir"),graftMove("sun","west"),graftMove("spire","west"),graftMove("silk"),graftMove("loom")]},
    prismroot:{scar:"nursery",root:"light",sky:["bloom","root"],world:"aurora",expanded:true,
      build:[graftMove("sun","west"),graftMove("dew","west"),graftMove("moth"),graftMove("silk"),graftMove("spire","west"),graftMove("loom")]},
    astral:{scar:"nursery",root:"light",sky:["bloom","root"],world:"aurora",expanded:true,
      build:[graftMove("sun","west"),graftMove("moth"),graftMove("spire","west"),graftMove("dew","west"),graftMove("loom"),graftMove("astral"),graftMove("silk")]}
  };
  const seedMove=id=>({type:"seed",id});
  const challenges={
    time:{name:"Time from Earth",energy:"time",seed:50,turns:5,seeds:2,bank:{earth:4},build:[],
      goal:"Make at least 2 Time and 1 Space on the same Pulse.",need:{time:2,space:1},
      hint:"Year Rings makes Time from Earth. Spend that saved Time on Chronicle Bloom to add Space."},
    stars:{name:"The Falling Stars Loop",energy:"space",seed:582,turns:3,seeds:2,bank:{earth:3,space:1},
      build:[graftMove("sun","west"),graftMove("fern","east"),graftMove("bridge"),graftMove("star")],
      goal:"Make at least 5 Light, 5 Wind and 2 Space on the same Pulse.",need:{light:5,wind:5,space:2},
      hint:"Star Gate can bank the Space you need for linked Falling Stars. Grow it before your last Pulse."},
    elder:{name:"Ten Grafts, One Pulse",energy:"soul",seed:55,turns:4,seeds:4,bank:{earth:6,light:6},elder:true,
      build:[graftMove("moth"),graftMove("stone"),graftMove("sun","west"),graftMove("fern","east"),graftMove("bridge"),
        graftMove("sail","west"),graftMove("dawn","east"),graftMove("star")],
      goal:"Fire at least ten grafts together, including an Elder graft.",
      hint:"Eight grafts already fire together. Look for an Elder graft and one more that can use your fresh energy."}
  };
  function challengeStart(id){
    if(!Object.hasOwn(challenges,id))return null;
    const challenge=challenges[id],state=fresh("challenge",challenge.seed),tree=state.trees[0];
    state.first=state.active=0;
    state.wild=[];
    state.challenge={id,used:0};
    tree.seeds=challenge.seeds;
    tree.scar="nursery";
    tree.bank={...tree.bank,...challenge.bank};
    tree.grafts=challenge.build.map(({id,region})=>({id,region}));
    if(challenge.elder)Object.assign(tree,{awakened:true,world:{id:"star",pulses:2},canopy:"light",elderPulses:0});
    return state;
  }
  function challengeWon(state,output){
    const challenge=challenges[state.challenge.id];
    return challenge.elder?elderPulseReady(output):enough(output.gain,challenge.need);
  }
  const tutorialPaths={
    heart:{name:"Heartwood Roots",energy:"earth",world:"heart",planIds:["choir","heart"],required:["bark"],affinity:"root",elder:"archive",grove:0,rival:"tempestLegacy",
      support:[graftMove("rings")],supportSince:12,tutorialSupportOnly:true,
      description:"Grow a rich root network. Turn Earth and Soul into Time with Ancient Bark.",
      extension:[graftMove("glow"),graftMove("rings"),graftMove("weft"),graftMove("stone"),graftMove("dew","west")]},
    linked:{name:"Linked Starfall",energy:"space",world:"star",planIds:["starfall"],required:["bridge","falling"],affinity:"light",elder:"lantern",grove:1,rival:"gust",
      support:[graftMove("stone")],
      description:"Link your boughs, make Space at Star Gate, and reinvest it in Falling Stars.",
      extension:[graftMove("stone"),graftMove("amber"),graftMove("spire","west"),graftMove("sweep","east"),graftMove("dew","west")]},
    split:{name:"Split-Bough Starfall",energy:"light",world:"star",planIds:["split"],required:["falling"],affinity:"wind",elder:"aerie",grove:3,rival:"light",
      scar:"blossom",support:[graftMove("stone")],
      description:"Keep your boughs independent. Pair Sky Sail and Dawn Orchid with separate Light and Wind starters.",
      extension:[graftMove("sweep","east"),graftMove("spire","west"),graftMove("dew","west"),graftMove("amber")]},
    tempest:{name:"Tempest Solstice",energy:"wind",world:"storm",planIds:["tempest"],required:["tempest","storm"],affinity:"wind",elder:"aerie",grove:2,rival:"split",
      support:[graftMove("stone")],supportSince:12,
      description:"Use Wind and rich soil to power Tempest Bridge and boost Stormglass’s Time.",
      extension:[graftMove("weft"),graftMove("stone"),graftMove("rings"),graftMove("bower","east")]},
    aurora:{name:"Silk Aurora",energy:"soul",world:"aurora",planIds:["aurora","prismroot"],required:["silk","loom"],affinity:"light",elder:"lantern",grove:4,rival:"heart",
      description:"Weave Soul and Light across Silk Bridge and use Moon Loom to make Space.",
      extension:[graftMove("dew","west"),graftMove("bower","west"),graftMove("stone"),graftMove("amber")]}
  };
  const awakeningGrafts=[graftMove("stone"),graftMove("rings"),graftMove("sun","west"),graftMove("fern","east"),
    graftMove("moth"),graftMove("spire","west"),graftMove("sweep","east"),graftMove("choir"),graftMove("sail","west"),
    graftMove("dawn","east"),graftMove("dew","west"),graftMove("weft"),graftMove("bower","west"),graftMove("amber"),
    graftMove("star"),graftMove("breeze","east"),graftMove("glow"),graftMove("deep"),graftMove("loom"),graftMove("storm")];
  function lessonBuild(plan,lesson,state){
    if(!lesson?.support||(state.edition||1)<(lesson.supportSince||1))return plan.build;
    if(lesson.tutorialSupportOnly&&state.mode!=="tutorial")return plan.build;
    return [...plan.build,...lesson.support];
  }
  function chooseGift(tree,plan){
    const preferred={heart:["earth","soul"],star:["light","wind"],storm:["wind","light"],aurora:["soul","light"]}[plan.world];
    return {type:"gift",id:[...preferred,...Object.keys(gifts)].find(id=>!tree.gifts?.includes(id))};
  }
  function awakeningGrowth(state,tree,steady,lesson){
    const moves=lesson?[...lesson.extension,...awakeningGrafts]:awakeningGrafts;
    for(const move of moves){
      if(owned(tree,move.id)||!enough(tree.bank,graftCost(state,move.id)))continue;
      const alternate=boughs.find(region=>region!==move.region);
      for(const region of boughs.includes(move.region)?[move.region,alternate]:[move.region]){
        const placed={...move,region};
        if(!legal(state,placed))continue;
        const after=pulseFor(state,{...tree,grafts:[...tree.grafts,graftEntry(state,placed)]});
        if(growthCount(after)>growthCount(steady))return placed;
      }
    }
    return pulseMove;
  }
  function lessonSeedIds(state,tree,lesson,current){
    const cards=seedCards(state,tree.seeds),ids=Object.keys(cards);
    if(!lesson||!cards[lesson.affinity])return ids;
    const preferred=cards[lesson.affinity];
    const canSupply=Object.entries(preferred.cost).every(([key,amount])=>tree.bank[key]>=amount||current.gain[key]>0);
    return canSupply?[lesson.affinity]:ids;
  }
  function growLate(state,tree,lesson){
    if(tree.seeds>=7&&seedTarget(state)===9){
      const gain=pulseFor(state,tree,omen(state)).gain;
      const options=Object.keys(seedCards(state,tree.seeds)).map(seedMove).filter(move=>legal(state,move));
      const matching=options.find(move=>move.id===tree.offshoot);
      return matching||options.sort((a,b)=>gain[b.id]-gain[a.id])[0]||pulseMove;
    }
    const current=lesson||tree.seeds===6&&state.edition>=12?pulseFor(state,tree,omen(state)):null;
    const seed=lessonSeedIds(state,tree,lesson,current).map(seedMove).find(move=>legal(state,move,current));
    if(seed)return seed;
    const preview=current||pulseFor(state,tree,omen(state));
    const next=omen(state,state.round+1);
    if(tree.seeds>=5){
      if(tree.seeds===5||tree.grandPulse||grandPulseReady(preview,state))return pulseMove;
      if(!preview.packets.some(item=>isAreaUpgrade(item.to))){
        const first={root:"terrace",light:"starlace",wind:"windloft"}[lesson?.affinity];
        const order=first?[first,...areaUpgrades.filter(id=>id!==first)]:areaUpgrades;
        for(const id of order){
          const move=graftMove(id);
          if(!legal(state,move))continue;
          const after=pulseFor(state,{...tree,grafts:[...tree.grafts,graftEntry(state,move)]},next);
          if(after.packets.some(item=>item.to===id))return move;
        }
      }
    }else if(tree.seeds===3){
      if(tree.awakened||growthCount(preview)>=awakeningTarget)return pulseMove;
    }else{
      if(tree.elderPulses===elderPulseTarget||elderPulseReady(preview))return pulseMove;
      if(!preview.packets.some(item=>isElderGraft(item.to))){
        const moves=elderGrafts.filter(id=>!lesson||id===lesson.elder).flatMap(id=>
          grafts[id].region==="bough"?[graftMove(id,"east"),graftMove(id,"west")]:[graftMove(id)]);
        for(const move of moves){
          if(!legal(state,move))continue;
          const after=pulseFor(state,{...tree,grafts:[...tree.grafts,graftEntry(state,move)]},next);
          if(after.packets.some(item=>item.to===move.id))return move;
        }
      }
    }
    return awakeningGrowth(state,tree,pulseFor(state,tree),lesson);
  }
  function buildFor(state,plan,lesson){
    const who=state.active,tree=state.trees[who];
    if(giftDue(state,tree))return chooseGift(tree,lesson?plans[lesson.planIds[0]]:plan);
    if(state.edition>=7&&tree.seeds>=3)return growLate(state,tree,lesson);
    const worlds=seedCards(state,2);
    if(tree.seeds===1&&!tree.scar)return {type:"scar",id:lesson?.scar||plan.scar};
    const seedIds=tree.seeds===0?(lesson?[plan.root]:[plan.root,...Object.keys(seeds[0])]):tree.seeds===1?plan.sky:[plan.world];
    const seed=seedIds.map(seedMove).find(move=>legal(state,move));
    const canPlant=seed&&(!lesson||tree.seeds<2||lesson.required.every(id=>owned(tree,id)));
    if(canPlant&&(tree.seeds<2||enough(pulseFor(state,tree).gain,worlds[plan.world].feed)))return seed;
    if(tree.seeds>=2&&(tree.world||tree.grafts.length>=awakeningTarget)){
      const current=pulseFor(state,tree,omen(state));
      if(tree.world&&tree.seeds<3&&enough(current.gain,worlds[tree.world.id].feed))return pulseMove;
      if(hasAwakening(state)&&!tree.awakened&&growthCount(current)>=awakeningTarget)return pulseMove;
    }
    if(tree.seeds===3)return awakeningGrowth(state,tree,pulseFor(state,tree));
    for(const original of lessonBuild(plan,lesson,state)){
      if(owned(tree,original.id)||grafts[original.id].stage>tree.seeds)continue;
      const fallback=boughs.find(region=>region!==original.region);
      const options=boughs.includes(original.region)?[original,graftMove(original.id,fallback)]:[original];
      const move=options.find(candidate=>!availability(state,who,candidate.id,candidate.region));
      if(move)return legal(state,move)?move:pulseMove;
    }
    return (canPlant&&seed)||(hasAwakening(state)&&tree.world&&!tree.awakened?
      awakeningGrowth(state,tree,pulseFor(state,tree),lesson):pulseMove);
  }
  function candidates(state){
    const who=state.active,tree=state.trees[who];
    if(tree.seeds===1&&!tree.scar)return Object.keys(scars).map(id=>({type:"scar",id}));
    if(giftDue(state,tree))return Object.keys(gifts).filter(id=>!tree.gifts?.includes(id)).map(id=>({type:"gift",id}));
    const current=tree.seeds===6&&state.edition>=12?pulseFor(state,tree,omen(state)):null;
    return [pulseMove,...(worldseedRefund(state,tree)?[{type:"lift"}]:[]),...Object.keys(seedCards(state,tree.seeds)).map(seedMove),
      ...Object.entries(grafts).flatMap(([id,graft])=>(graft.region==="bough"?boughs:[graft.region]).map(region=>graftMove(id,region)))]
      .filter(move=>legal(state,move,current));
  }
  function engineCandidates(state,tree){
    if(!expansion(state)||tree.seeds<2)return [];
    const bonus=omen(state,state.round+1),before=pulseFor(state,tree,bonus);
    const goal=tree.world&&tree.seeds===2?seedCards(state,2)[tree.world.id].feed:null;
    const rank=packet=>growthCount(packet)*3+
      Object.entries(packet.gain).reduce((total,[energy,amount])=>total+amount*({space:1.35,time:1.6}[energy]||1),0)+
      (goal?Object.entries(goal).reduce((total,[energy,amount])=>total+Math.min(amount,packet.gain[energy])*3,0):0)+
      (tree.seeds===6&&!tree.grandPulse&&grandPulseReady(packet,state)?30:0);
    const options=tree.grafts.flatMap(entry=>Object.keys(specializations[entry.id]||{})
      .map(path=>({type:"specialize",id:entry.id,path})));
    const dormant=new Set(tree.grafts.map(entry=>entry.id));
    for(const packet of before.packets)dormant.delete(packet.to);
    const best=(moves,type)=>moves.filter(move=>legal(state,move)).map(move=>{
      const packet=pulseFor(state,afterEngineChange(tree,move),bonus);
      const improvement=type==="channel"&&!packet.packets.some(item=>item.channel)?0:rank(packet)-rank(before);
      return {move,improvement};
    }).filter(item=>item.improvement>=3).sort((a,b)=>b.improvement-a.improvement).slice(0,2).map(item=>item.move);
    return [...best(options,"specialize"),...best(channelOptions(tree).filter(move=>dormant.has(move.id)),"channel")];
  }
  function forecast(state,first,plan,lesson){
    const who=state.active;
    const sim={...state,trees:state.trees.map(tree=>({...tree,bank:{...tree.bank},grafts:[...tree.grafts],world:tree.world&&{...tree.world}})),last:[...state.last]};
    let paid=0;
    const long=state.edition>=7;
    for(let i=0;i<(newGrove(state)?56:long?45:35);i++){
      const round=sim.round,move=i===0?first:buildFor(sim,plan,lesson);
      if(!apply(sim,move))break;
      const turn=Number(move.type!=="scar"&&move.type!=="gift");
      paid+=turn;
      if(finished(sim,sim.trees[who]))return paid;
      if(sim.winner!==null)break;
      sim.active=who;
      sim.round=round+turn;
    }
    const tree=sim.trees[who];
    return (newGrove(state)?135:long?90:60)-tree.seeds*7-(tree.world?.pulses||0)*3-Number(Boolean(tree.awakened))*3-(tree.elderPulses||0)*2;
  }
  function lessonCandidates(state,tree,moves,lesson){
    const plansForLesson=lesson.planIds.map(id=>plans[id]);
    const builds=plansForLesson.flatMap(plan=>lessonBuild(plan,lesson,state));
    const late=tree.seeds>=3?lessonSeedIds(state,tree,lesson,pulseFor(state,tree,omen(state))):null;
    return moves.filter(move=>{
      if(move.type==="scar")return lesson.scar?move.id===lesson.scar:plansForLesson.some(plan=>plan.scar===move.id);
      if(move.type==="gift")return move.id===chooseGift(tree,plansForLesson[0]).id;
      if(move.type==="seed"){
        if(late)return late.includes(move.id);
        if(tree.seeds===2)return move.id===lesson.world&&lesson.required.every(id=>owned(tree,id));
        return plansForLesson.some(plan=>tree.seeds===0?plan.root===move.id:plan.sky.includes(move.id));
      }
      if(move.type!=="graft")return true;
      if(move.region==="bridge")return lesson.required.includes(move.id);
      if(late)return !isElderGraft(move.id)||move.id===lesson.elder;
      if(move.id==="falling"&&!owned(tree,"star"))return false;
      return builds.some(graft=>graft.id===move.id&&(tree.seeds>=2||graft.region===move.region));
    });
  }
  function suggest(state,preferred="heart",lesson){
    const available=candidates(state);
    if(!available.length)return null;
    const tree=state.trees[state.active];
    if(tree.seeds>=7&&seedTarget(state)===9)return growLate(state,tree,lesson);
    if(state.final){
      if(giftDue(state,tree))return available[0];
      if(state.edition>=7&&tree.seeds===seedTarget(state)-1)return available.find(move=>move.type==="seed")||pulseMove;
      return tree.seeds===1&&!tree.scar?{type:"scar",id:"blossom"}:pulseMove;
    }
    const moves=lesson?lessonCandidates(state,tree,available,lesson):state.mode==="tutorial"||giftDue(state,tree)?
      available:[...available,...engineCandidates(state,tree)];
    if(!moves.length)return null;
    let best=moves[0],rank=Infinity;
    const profile={wind:["wind","solstice","gust","tempest","tempestLegacy"],light:["light","bridge","split","linked","starfall"],
      heart:["heart","choir"],aurora:["aurora","prismroot","astral"]}[preferred]||[preferred];
    for(const [key,plan] of Object.entries(plans)){
      if(lesson&&!lesson.planIds.includes(key))continue;
      if(plan.expanded&&!state.edition)continue;
      const edition=state.edition||1;
      if(edition<(plan.minEdition||1)||edition>(plan.maxEdition||Infinity))continue;
      const natural=buildFor(state,plan,lesson);
      for(const move of moves){
        const playsPlan=move.type===natural.type&&move.id===natural.id&&move.region===natural.region;
        const score=forecast(state,move,plan,lesson)+(lesson||profile.includes(key)?0:1.35)+(playsPlan?0:.075)+(move.type==="pulse"?.012:0);
        if(score<rank){best=move;rank=score;}
      }
      // After the Worldseed ripens, all plans use the same growth rules.
      if(tree.seeds>=3)break;
    }
    return lesson&&rank>=(newGrove(state)?95:48)?suggest(state,preferred):best;
  }
  const standardOpenings=["heart","linked","split","tempest","aurora"];
  function orrinOpening(state){
    return state.mode==="standard"&&state.edition>=14&&state.trees[1].seeds<=2&&!state.trees[1].world?
      standardOpenings[state.seed%standardOpenings.length]:null;
  }
  function opponentMove(state){
    if(drafting(state)){
      const order={heart:["moth","stone","sun","fern"],light:["sun","fern","stone","moth"],
        wind:["fern","sun","stone","moth"],aurora:["sun","moth","stone","fern"]}[state.rival];
      return draftMoves(state).sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id))[0];
    }
    if(state.mode==="tutorial"&&state.edition&&!state.final)return buildFor(state,plans[tutorialPaths[state.lesson]?.rival||"tempestLegacy"]);
    const opening=state.active===1&&orrinOpening(state);
    const move=opening?suggest(state,opening,tutorialPaths[opening]):suggest(state,state.rival);
    if(state.mode==="standard"&&move?.type==="pulse"){
      const delivery=mothRoutes(state)[0];
      if(delivery)return {...move,delivery};
    }
    return move;
  }
  function tutorialLesson(state){
    if(!Object.hasOwn(tutorialPaths,state.lesson))return null;
    const original=tutorialPaths[state.lesson];
    const tree=state.trees[0],bridge=tree.grafts.find(graft=>graft.region==="bridge");
    const matches=lesson=>(!tree.world||tree.world.id===lesson.world)&&(!bridge||lesson.required.includes(bridge.id));
    return matches(original)?original:Object.values(tutorialPaths).find(matches)||null;
  }
  function tutorialMove(state){
    const tree=state.trees[0];
    const first=tree.grafts.find(graft=>["moth","sun","fern"].includes(graft.id))?.id;
    const route=tree.world?.id||((owned(tree,"silk")||owned(tree,"loom"))?"aurora":({moth:"heart",fern:"storm"})[first]);
    return suggest(state,({heart:"heart",storm:"wind",aurora:"aurora"})[route]||"light",tutorialLesson(state));
  }
  const api={budPreview,harvestBuds,energies,colors,regions,boughs,grafts,seeds,scars,gifts,plans,tutorialPaths,tutorialLesson,challenges,challengeStart,challengeWon,
    expansion,specializations,specialization,specializationStatus,specializationCost,channelStatus,channelOptions,channelCost,afterEngineChange,
    workshop,workshopStart,mothFor,mothRoutes,mothFlight,chooseMoth,drafting,draftMoves,harvestSoil,harvestRecipes,growthCount,eternalHarvest,
    awakeningTarget,elderGraftTarget,elderPulseTarget,offshootTarget,grandTarget,grandRoutes,grandProgress,grandPulseReady,groveTrait,giftDue,isAreaUpgrade,
    isElderGraft,elderPulseReady,hasAwakening,seedTarget,finished,fresh,omen,pulseCard,graftCard,graftCost,graftEntry,seedCards,seedBlock,
    costOfSeed,worldseedRefund,slots,availability,graftStatus,afterGrafting,afterGrowth,pulse,pulseFor,inspectPulse,enough,owned,legal,apply,candidates,suggest,buildFor,orrinOpening,opponentMove,tutorialMove};
  if(typeof module==="object")module.exports=api;
  else window.ArenaRules=api;
})();
