(() => {
  "use strict";
  const {curve,stroke,orb,twig,spray,path,icon,halo}=TreeArt;
  const R=ArenaRules,FX=ArenaEffects,wood=ArenaWood.draw,{air,canopyMotion,formFor,sceneFor}=ArenaNature;
  const clamp=(value,low,high)=>Math.min(high,Math.max(low,value));
  const rand=n=>{
    const value=Math.sin(n*127.1+41.8)*43758.5453;
    return value-Math.floor(value);
  };
  function loadPainting(file){
    const image=new Image();
    image.onload=()=>dispatchEvent(new Event("arena-art-ready"));
    image.src="art/"+file+".webp";
    return image;
  }
  const atlas=loadPainting("living-graft-atlas"),canopies=new Map();
  function canopyFor(id){
    if(!canopies.has(id))canopies.set(id,loadPainting("canopy-"+id));
    return canopies.get(id);
  }
  const fruitPaintings=new Map();
  const fruitJoints={heart:.71,star:.65,storm:.42,aurora:.69};
  const worldLeaves={heart:"oak",storm:"willow",star:"birch",aurora:"wisteria"};
  const crownForks=new Set(["canopy","crown","upper","scaffold","fruiting"]);
  function paintedFruit(c,kind,x,y,height){
    if(!fruitPaintings.has(kind))fruitPaintings.set(kind,loadPainting("worldseed-"+kind));
    const image=fruitPaintings.get(kind);
    if(!image.complete||!image.naturalWidth)return false;
    const width=height*image.naturalWidth/image.naturalHeight;
    // Attach at the tip of the curved peduncle, which varies between species.
    const joint=fruitJoints[kind];
    c.drawImage(image,x-width*joint,y-height*.025,width,height);
    return true;
  }
  const atlasCells={earth:[0,0],soul:[1,0],light:[2,0],wind:[0,1],space:[1,1],time:[2,1]};
  const worldTones={
    heart:["earth","soul","time"],star:["light","wind","space"],
    storm:["wind","light","time"],aurora:["soul","light","space"]
  };
  const elderTones={root:["earth","soul","time"],light:["light","space","soul"],wind:["wind","time","light"]};
  const blossomTones={
    earth:["#557f4c","#a8ba65","#d8b66f","#ffe1a0"],soul:["#4b806e","#9e669a","#e98eb9","#ffd5e8"],
    light:["#6d9c55","#b0ce5e","#f5ce66","#ffefb1"],wind:["#387b67","#59bc9d","#b0edaf","#e0ffe0"],
    space:["#4d658b","#7c82c6","#aaadeb","#e1d4ff"],time:["#825447","#ce8662","#ffb283","#ffe0ab"]
  };
  const leafBlade=new Path2D("M0 0 C .21 -.50 .69 -.59 1 0 C .63 .42 .23 .32 0 0 Z");
  const leafVeins=new Path2D("M .05 0 Q .47 -.12 .90 0 M .39 -.04 L .57 -.24 M .56 -.04 L .73 .12");
  const longLeaf=new Path2D("M0 0 C .25 -.35 .67 -.33 1 0 C .62 .07 .23 .34 0 0 Z");
  const lobedLeaf=new Path2D("M0 0 Q.18 -.04 .14 -.21 Q.16 -.37 .37 -.27 Q.31 -.52 .52 -.43 Q.62 -.40 .68 -.28 Q.78 -.48 .87 -.26 Q1 -.19 .99 0 Q.99 .19 .84 .25 Q.73 .39 .63 .23 Q.47 .43 .39 .23 Q.19 .35 .16 .15 Z");
  const starLeaf=new Path2D("M0 0 L.29 -.13 L.23 -.38 L.49 -.28 L.49 -.53 L.67 -.33 L.79 -.08 L1 0 L.76 .11 L.69 .36 L.49 .28 L.37 .50 L.34 .26 L.15 .17 Z");
  const needleSpray=new Path2D("M0 0 L.98 0 M.12 0 l.24 -.26 M.14 0 l.25 .21 M.29 0 l.27 -.26 M.31 0 l.26 .23 M.49 0 l.28 -.24 M.51 0 l.24 .19 M.68 0 l.21 -.18 M.70 0 l.18 .14");
  const leafForms={lobed:lobedLeaf,round:leafBlade,slender:longLeaf,star:starLeaf,needle:needleSpray};
  const shoot=(from,to,flex=.27)=>curve(from,
    [from[0]+(to[0]-from[0])*.22,from[1]+(to[1]-from[1])*flex+7],
    [to[0]-(to[0]-from[0])*.24,to[1]+Math.abs(to[0]-from[0])*.06],to);
  const outputFor=entry=>R.specialization(entry)?.makes||R.grafts[entry.id].makes;
  const energyFor=id=>Object.keys(R.grafts[id]?.makes||{earth:0})[0];
  const colorFor=id=>R.colors[energyFor(id)];
  const sizeOf=(tree,form)=>(114+Math.min(3,tree.seeds)*65+Math.max(0,tree.seeds-3)*35+
    Math.min(tree.eternal?270:tree.canopy?183:151,tree.grafts.length*15)+(tree.world?17+11*tree.world.pulses:0)+
    (tree.awakened?18:0))*form.height;
  const stageOf=tree=>clamp(.04+Math.min(10,tree.grafts.length)*.031+tree.seeds*.088+
    (tree.awakened?.035:0),0,1);
  // Bridge, root and crown grafts start to shape the wood before a Worldseed is chosen.
  const growthHabits={
    heart:{choir:.22,deep:.22,bark:.38,archive:.24,stone:.08},
    storm:{tempest:.57,storm:.26,sweep:.16,aerie:.22,fern:.06},
    star:{star:.26,falling:.45,bridge:.20,sail:.10,dawn:.10},
    aurora:{silk:.53,loom:.41,bower:.14,dew:.08}
  };
  function growthHabit(tree){
    const planted=tree.world?.id;
    const weights=Object.fromEntries(Object.entries(growthHabits).map(([id,grafts])=>{
      const graftWeight=tree.grafts.reduce((sum,entry)=>sum+(grafts[entry.id]||0),0);
      return [id,Math.min(.76,graftWeight)*(planted?.30:1)+(planted===id?.90:0)];
    }));
    const total=Math.max(1,Object.values(weights).reduce((sum,value)=>sum+value,0));
    for(const id of Object.keys(weights))weights[id]/=total;
    return weights;
  }
  const weightedColor=(grafts,kinds,fallback)=> {
    const counts=new Map(kinds.map(key=>[key,0]));
    for(const graft of grafts)for(const [key,power] of Object.entries(outputFor(graft))){
      if(counts.has(key))counts.set(key,counts.get(key)+power);
    }
    const [color,sum]=[...counts].sort((a,b)=>b[1]-a[1])[0];
    return sum?color:fallback;
  };
  const drawings=new WeakMap();
  function treeShape(tree,seed,rival,form){
    const version=[seed,rival,form.id,tree.seeds,tree.world?.id,tree.world?.pulses,tree.grafts.length,tree.awakened,tree.canopy].join("/");
    const cached=drawings.get(tree);
    if(cached?.version===version&&cached.grafts===tree.grafts)return cached.shape;
    const shape=layout(tree,seed,rival,form);
    drawings.set(tree,{version,grafts:tree.grafts,shape});
    return shape;
  }
  function layout(tree,seed,rival,form){
    const by=Object.fromEntries(Object.keys(R.regions).map(region=>[region,tree.grafts.filter(graft=>graft.region===region)]));
    const habit=growthHabit(tree),vigor=stageOf(tree),elder=tree.seeds>=5,upper=tree.seeds>=6,heavy=tree.seeds>=7;
    const {heart,storm,star,aurora}=habit;
    const height=sizeOf(tree,form)*(1-.16*heart-.075*storm+.10*star);
    const breadth=Math.min(tree.seeds,3)*50+(tree.canopy?24:0)+Math.min(34,tree.grafts.length*4);
    const rootFocus=by.roots.length;
    const windSide=(seed%3===0?-1:1)*(rival?-1:1);
    const fruitSide=by.west.length===by.east.length?windSide:by.west.length>by.east.length?-1:1;
    const bend=(rand(seed%999+14)-.5)*(43+vigor*66)*form.bend*(rival?-1:1)+height*storm*windSide*.48;
    const base=[0,0],top=[bend,-height];
    let trunk=curve(base,[-24*form.bend+bend*.19,-height*.32],[42*form.bend+bend*.90,-height*.72],top);
    if(form.id==="corkscrew")trunk=ArenaSpecimens.undulate(trunk,height,seed%17);
    if(form.id==="liveoak")trunk=curve(base,[-height*.025,-height*.19],[-height*.21+bend,-height*.42],top);
    if(form.id==="coral")trunk=curve(base,[height*.11,-height*.25],[-height*.16+bend,-height*.58],top);
    const rootReach=(69+breadth+rootFocus*61+vigor*18)*form.spread*(1+.16*heart);
    const roots=Array.from({length:6},(_,i)=>{
      const side=i%2?1:-1,len=rootReach*(.38+Math.floor(i/2)*.24+rand(seed+i)*.14);
      const roll=rand(seed+i*61),depth=15+i%3*10+roll*12;
      return curve([i%3*5-6,-12+i*.9],[len*side*(.14+roll*.13),-3+i*2],
        [len*side*(.47+roll*.21),depth+8+roll*8],[len*side,depth]).map(([x,y],j)=>{
          const t=j/30;
          return [x,y+Math.sin(t*Math.PI)*Math.sin(t*9+i+roll*4)*(2+vigor*4)];
        });
    });
    const rootlets=roots.map((line,i)=>{
      const start=path(line,.44+i%3*.06),side=i%2?1:-1;
      const end=[start[0]+side*(26+rootReach*(.14+rand(seed+i)*.11)),start[1]+17+rand(seed+i*7)*18];
      return curve(start,[start[0]+side*16,start[1]-4],[end[0]-side*35,end[1]+5],end);
    });
    const buttresses=roots.slice(2).map((root,i)=>{
      const side=i%2?1:-1,join=path(trunk,.037+i*.015+(elder?.067:0)+heart*.11),foot=path(root,.38+i*.024+(elder?.14:0));
      const start=[join[0]+side*(8+vigor*7),join[1]];
      const arch=(elder?11+i*4:0)+heart*19;
      return curve(start,[start[0]+side*(4+arch*.85),start[1]+22-arch],[foot[0]*.79,foot[1]-arch*.72],foot);
    });
    const boughs=Object.fromEntries(R.boughs.map((region,i)=>{
      const side=i?1:-1,count=by[region].length;
      const strain=rand(seed%311+i*57),start=path(trunk,.47+i*.13+strain*.07-.18*aurora-.15*heart);
      const reach=(65+breadth+count*54+vigor*(count?36:12)+height*heart*.17)*(.91+strain*.16)*form.reach*
        (1+.19*heart+.10*aurora-.12*star+side*windSide*.28*storm);
      if(form.art)return [region,ArenaSpecimens.bough(form,trunk,height,side,reach,seed)];
      const weeping=form.id==="willow",tiered=form.id==="cedar";
      const droop=(weeping?height*(.12+(i===0?.06:0)):0)+(heavy?height*(side===fruitSide?.23:.075):0);
      const lift=(.61+i*.11+strain*.085)*form.lift-.10*heart+.12*aurora+.055*star;
      const tip=[side*reach+bend*.48,-height*Math.min(.94,lift)-count*4+droop];
      return [region,curve(start,[start[0]+side*reach*(.29-.12*aurora),start[1]+height*((weeping?-.18:tiered?-.03:.04)-.20*aurora)],
        [tip[0]-side*reach*(.22+.13*star),tip[1]+height*((weeping?-.20:.052*form.vine+strain*.08)-.16*heart-(heavy?.10:0))],tip)];
    }));
    const forks=[];
    if(vigor>=.17){
      for(const [i,region] of R.boughs.entries()){
        const main=boughs[region],side=i?1:-1;
        const hue=weightedColor(by[region],["light","wind","soul"],i?"wind":"light");
        const forkCount=vigor>.70?4:3;
        for(let j=0;j<forkCount;j++){
          const joint=.22+j*(forkCount===4?.205:.235),origin=path(main,joint);
          const twigSeed=seed+i*71+j*17;
          const dip=form.id==="willow"||form.id==="weeping"?vigor*(54+j*19):0;
          const tip=[origin[0]+side*(39+vigor*77-j*10+rand(twigSeed)*38)*form.reach+storm*windSide*61,
            origin[1]-(21+vigor*(36+j*7))*form.lift+(j%2?26*form.vine:0)-rand(twigSeed+13)*25+dip-57*star];
          const limb=curve(origin,[origin[0]+side*28,origin[1]-8],[tip[0]-side*20,tip[1]+28],tip);
          forks.push({line:limb,branch:main,joint,hue,seed:twigSeed,region});
        }
      }
      if(vigor>.57)for(let i=0;i<3;i++){
        const side=i%2?1:-1,joint=.76+i*.063,start=path(trunk,joint);
        const hue=worldTones[tree.world?.id]?.[i]||["space","light","soul"][i];
        const end=[bend+side*(76+i*42+rand(seed+i*6)*32),top[1]+36+i*26+(upper?height*.10:0)];
        forks.push({line:shoot(start,end,.43),branch:trunk,joint,hue,seed:seed+i*25+33,region:"crown"});
      }
    }
    const habitId=Object.keys(habit).reduce((a,b)=>habit[a]>=habit[b]?a:b);
    const influence=habit[habitId];
    if(influence>.27){
      for(const [i,region] of R.boughs.entries()){
        const side=i?1:-1,main=boughs[region],tip=path(main,1);
        const branch=habitId==="heart"||habitId==="aurora"?trunk:main;
        const joint={heart:.27+i*.08,star:.45,aurora:.19+i*.035,storm:.58}[habitId],start=path(branch,joint);
        let line,hue;
        if(habitId==="heart"){
          // Wide major limbs meet the crown like the ribs of a parasol.
          const end=[tip[0]*.81,top[1]+height*(.21+i*.04)];
          line=curve(start,[start[0]+side*height*.10,start[1]-height*.15],
            [end[0]-side*height*.19,end[1]-height*.12],end);
          hue=i?"soul":"earth";
        }else if(habitId==="star"){
          // Separate, upturned spires rise from the long sides of the canopy.
          const end=[tip[0]*.78,top[1]+height*(.07+i*.045)];
          line=curve(start,[end[0]-side*height*.04,start[1]+8],[end[0]-side*22,end[1]+height*.11],end);
          hue=i?"space":"light";
        }else if(habitId==="aurora"){
          // A fork low on the bole forms a window beneath the silk crossing.
          const end=path(main,.68+i*.05);
          line=curve(start,[start[0]+side*height*.17,start[1]-height*.16],
            [end[0]-side*height*.21,end[1]-height*.03],end);
          hue=i?"light":"soul";
        }else{
          const end=[tip[0]+windSide*height*.18,tip[1]-height*(.10+i*.025)];
          line=curve(start,[start[0]+side*height*.09,start[1]-height*.11],
            [end[0]-windSide*height*.11,end[1]-height*.04],end);
          hue="wind";
        }
        forks.push({line,branch,joint,hue,region:"scaffold",seed:seed+397+i*41,girth:1+influence*1.35});
      }
    }
    if(form.id==="cedar"&&vigor>.40){
      for(let i=0;i<3;i++){
        const level=.53+i*.13,start=path(trunk,level);
        const width=(1-level)*height*(.55+vigor*.26);
        for(const side of [-1,1]){
          const end=[start[0]+side*width,start[1]+height*.051];
          forks.push({line:shoot(start,end,.12),branch:trunk,joint:level,hue:"wind",seed:seed+i*63+side*9,region:"tier"});
        }
      }
    }
    if(tree.canopy){
      const tones=elderTones[tree.canopy];
      for(let i=0;i<4;i++){
        const side=i%2?1:-1,base=i<2?boughs[R.boughs[i]]:trunk;
        const joint=i<2?.62:.84,from=path(base,joint);
        const end=[bend+side*(115+(i%2)*16+(i<2?106:13)+rand(seed+i*83)*54)*(1+heart*.35),
          top[1]+(i<2?105:48)+(upper?height*.16:0)];
        forks.push({line:shoot(from,end,.47),branch:base,joint,hue:tones[i%tones.length],seed:seed+i*37+179,region:"canopy"});
      }
    }
    // An older crown keeps its spreading branches when the leaders emerge above it.
    if(upper){
      const tones=worldTones[tree.world?.id]||["light","wind","soul"];
      for(let i=0;i<(heavy?4:3);i++){
        const side=i%2===0?-1:1,joint=.64+i*.064,from=path(trunk,joint);
        const reach=height*(.15+rand(seed+i*19)*.10)*(1+.45*heart-.28*star);
        const tip=[bend+side*reach+windSide*storm*44,top[1]+height*(.087+i*.015)-star*22];
        const line=curve(from,[from[0]+side*reach*.45,from[1]-15],
          [tip[0]-side*reach*.33,tip[1]-height*.08],tip);
        forks.push({line,branch:trunk,joint,hue:tones[i%3],region:"upper",seed:seed+223+i*43});
      }
    }
    if(heavy){
      const from=path(trunk,.78),x=bend+fruitSide*height*(.30+.08*heart),end=[x,-height*.81];
      const line=curve(from,[from[0]+fruitSide*height*.12,-height*1.06],[x+fruitSide*height*.03,-height*1.02],end);
      forks.push({line,branch:trunk,joint:.78,hue:worldTones[tree.world?.id]?.[2]||"space",region:"fruiting",seed:seed+991,girth:2.1});
    }
    const nodes={base:{at:base,line:[base,base]}};
    for(const [region,grafts] of Object.entries(by)){
      grafts.forEach(({id},index)=>{
        const sign=index%2?1:-1;
        let from,to,line,joint;
        if(region==="roots"){
          const baseRoot=roots[(index+2)%roots.length],outer=index>=roots.length;
          joint=outer?.44:.19;from=path(baseRoot,joint);to=path(baseRoot,outer?.58:.74+index*.038);
          to=[to[0],to[1]+(index%2?6:-4)-5];
          line=shoot(from,to);
        }else if(region==="bridge"){
          joint=.74+index*.12;from=path(boughs.west,joint);to=path(boughs.east,joint-.01);
          const y=Math.min(from[1],to[1])-24-index*37,span=to[0]-from[0];
          if(id==="silk"){
            const sag=Math.max(from[1],to[1])+height*.105;
            line=curve(from,[from[0]+span*.32,sag],[to[0]-span*.27,sag],to);
          }else if(id==="tempest"){
            line=curve(from,[from[0]+span*.27+windSide*48,y-height*.05],[to[0]-span*.25+windSide*52,y+height*.10],to);
          }else line=curve(from,[from[0]+74,y],[to[0]-74,y],to);
          to=path(line,.52);
        }else if(id==="loom"){
          // A lateral spur below the upper crown carries the silk flower.
          joint=.56;from=path(trunk,joint);
          const reach=(32+vigor*22)*form.reach;
          to=[from[0]+reach,from[1]-reach*.18];
          line=curve(from,[from[0]+reach*.32,from[1]+3],[to[0]-reach*.2,to[1]+5],to);
        }else if(region==="crown"){
          // Grow crown buds in alternating tiers of the leader.
          joint=[.93,.85,.74,.68,.80,.89][index%6];from=path(trunk,joint);
          const reach=(27+Math.floor(index/2)*12+vigor*22)*form.reach;
          to=[from[0]+sign*reach,from[1]-reach*(form.lift*.54+rand(index+seed)*.25)];
          line=curve(from,[from[0]+sign*reach*.34,from[1]-2],[to[0]-sign*reach*.20,to[1]+reach*.37],to);
        }else{
          const side=region==="west"?-1:1;
          const main=boughs[region];
          if(form.id==="weeping"){
            // Scions branch from spaced joints in the arch and turn with its hanging foliage.
            joint=[.84,.56,.32,.70,.44,.19][index%6];
            from=path(main,joint);
            const shoulder=path(main,joint+.065),reach=19+vigor*16+rand(seed+index*31)*9;
            const dip=index%2?reach*.40:-reach*.58;
            to=[shoulder[0]+side*reach,shoulder[1]+dip];
            line=curve(from,shoulder,[to[0]-side*reach*.20,to[1]-reach*.48],to);
          }else{
            joint=[.80,.48,.66,.30,.91,.15][index%6];from=path(main,joint);
            const shoulder=path(main,joint+.07),reach=(17+23*vigor+rand(seed+index*31)*8)*form.reach;
            const hanging=form.id==="willow"||form.id==="wisteria";
            const tier=form.id==="cedar"||form.id==="cypress";
            const lift=hanging?(index%2?.32:-.34):tier?.27:form.lift*.80;
            to=[shoulder[0]+side*reach,shoulder[1]-reach*lift];
            line=curve(from,shoulder,[to[0]-side*reach*.27,to[1]+reach*(hanging?-.30:.32)],to);
            if(form.id==="corkscrew")line=ArenaSpecimens.undulate(line,reach,seed%31+index);
          }
        }
        nodes[id]={at:to,line,region,index,joint};
      });
    }
    const marks={
      roots:[-rootReach*.64,65],
      west:[Math.min(path(boughs.west,1)[0]-55,-189),path(boughs.west,1)[1]+44],
      east:[Math.max(path(boughs.east,1)[0]+55,189),path(boughs.east,1)[1]+44],
      bridge:[(path(boughs.west,.74)[0]+path(boughs.east,.73)[0])*.5,
        tree.seeds?Math.max(path(boughs.west,.74)[1],path(boughs.east,.74)[1])+29:-height*.57],
      crown:tree.world?[top[0]+152,top[1]+5]:[top[0]+7,top[1]-53]
    };
    const fruitStems=[];
    if(elder){
      for(let i=0;i<(heavy?5:upper?2:1);i++){
        const branch=i===0?boughs.west:i===1?boughs.east:i===2?boughs[fruitSide<0?"west":"east"]:
          forks.find(fork=>fork.region===(i===4?"fruiting":"upper")).line;
        const joint=[.78,.86,.45,.82,1][i],at=path(branch,joint),side=at[0]>0?1:-1;
        const length=(34+vigor*20+rand(seed+i*31)*25)*(i<3?1:.70)+(heavy?height*(i===4?.085:.045):0);
        const end=[at[0]+side*(9+storm*18),at[1]+length];
        const line=curve(at,[at[0]+side*10,at[1]],[end[0]-side*6,end[1]-length*.33],end);
        fruitStems.push({line,branch,joint,radius:heavy?[20,18,15,14,29][i]:12,cluster:heavy&&(i===2||i===4)});
      }
    }
    const widest=Math.max(rootReach,form.art?height*({liveoak:1.58,weeping:1.14,corkscrew:.85,coral:1.1,cypress:.62}[form.id]):0,...Object.values(nodes).map(node=>Math.abs(node.at[0])),...forks.map(fork=>Math.abs(path(fork.line,1)[0])));
    // Bound the arch as well as its endpoints. Painted foliage extends beyond the wood.
    const canopyLines=[trunk,...Object.values(boughs),...forks.map(f=>f.line),...Object.values(nodes).map(n=>n.line)];
    let radius=widest,rise=height;
    for(const line of canopyLines)for(const [x,y] of line){radius=Math.max(radius,Math.abs(x));rise=Math.max(rise,-y);}
    const sprayMargin=form.art?height*.15:92+140*vigor;
    const frameWidth=2*(radius+sprayMargin),frameRise=rise+sprayMargin;
    return {nodes,trunk,roots,rootlets,buttresses,boughs,marks,top,height,width:widest*2,frameWidth,frameRise,rootReach,forks,fruitStems,habit};
  }
  function growShape(before,after,t){
    const mix=(a,b)=>a+(b-a)*t;
    const point=(a,b)=>[mix(a[0],b[0]),mix(a[1],b[1])];
    const line=(a,b)=>b.map((p,i)=>point(a[i],p));
    const trunk=line(before.trunk,after.trunk);
    const boughs=Object.fromEntries(R.boughs.map(region=>[region,line(before.boughs[region],after.boughs[region])]));
    const parents=new Map([[after.trunk,trunk],...R.boughs.map(region=>[after.boughs[region],boughs[region]])]);
    const sprouting=(route,origin)=>route.map(([x,y])=>[origin[0]+(x-route[0][0])*t,origin[1]+(y-route[0][1])*t]);
    const forks=after.forks.map(fork=>{
      const prior=before.forks.find(candidate=>candidate.seed===fork.seed&&candidate.region===fork.region);
      if(prior)return {...fork,line:line(prior.line,fork.line)};
      const origin=path(parents.get(fork.branch),fork.joint);
      return {...fork,line:sprouting(fork.line,origin),scale:t};
    });
    after.forks.forEach((fork,i)=>parents.set(fork.line,forks[i].line));
    return {
      ...after,height:mix(before.height,after.height),top:point(before.top,after.top),trunk,
      roots:after.roots.map((root,i)=>line(before.roots[i],root)),
      rootlets:after.rootlets.map((root,i)=>line(before.rootlets[i],root)),
      buttresses:after.buttresses.map((root,i)=>line(before.buttresses[i],root)),
      boughs,
      nodes:Object.fromEntries(Object.entries(after.nodes).map(([id,node])=>{
        const prior=before.nodes[id];
        if(prior)return [id,{...node,at:point(prior.at,node.at),line:line(prior.line,node.line)}];
        const parent=node.region==="roots"?before.roots[(node.index+2)%before.roots.length]:
          node.region==="crown"?before.trunk:before.boughs[node.region==="bridge"?"west":node.region];
        const from=path(parent,node.joint),bridge=node.region==="bridge";
        const end=bridge?path(before.boughs.east,node.joint-.01):null;
        const route=node.line.map((p,i)=>{
          const u=i/(node.line.length-1),first=node.line[0],last=node.line.at(-1);
          const dx=mix(from[0]-first[0],bridge?end[0]-last[0]:0,u);
          const dy=mix(from[1]-first[1],bridge?end[1]-last[1]:0,u);
          return [p[0]+dx*(1-t),p[1]+dy*(1-t)];
        });
        return [id,{...node,line:route,at:path(route,bridge?.52:1)}];
      })),
      forks,
      fruitStems:after.fruitStems.map((stem,i)=>({...stem,line:before.fruitStems[i]?line(before.fruitStems[i].line,stem.line):
        sprouting(stem.line,path(parents.get(stem.branch),stem.joint)),radius:mix(before.fruitStems[i]?.radius||0,stem.radius)})),
      rootReach:mix(before.rootReach,after.rootReach)
    };
  }
  function camera(canvas,compact,height,width,form,frameWidth,frameRise){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    // The willow's arch rises above the trunk tip before its sprays turn down.
    const canopyHeight=height*(form.id==="weeping"?1.16:1);
    if(compact){
      const extent=Math.max(230,(canopyHeight+73)/.76);
      const sy=h/extent;
      return {w,h,x:w*.50,y:h*.80,sx:Math.min(w/Math.max(540,width+84),sy*1.44),sy};
    }
    if(w<=730){
      const headroom=Math.min(54,h*.11),footroom=Math.min(55,h*.13);
      const usable=h-headroom-footroom,belowRoots=57;
      const sx=Math.min((w-22)/frameWidth,2.25);
      const sy=Math.min(usable/(frameRise+belowRoots),sx*1.75,2.45);
      // Center a smaller tree in the clearing while leaving the roots grounded.
      const spare=usable-(frameRise+belowRoots)*sy;
      return {w,h,x:w*.5,y:headroom+frameRise*sy+spare*.62,sx:Math.min(sx,sy*1.12),sy};
    }
    const sy=Math.min(h/Math.max(531,(canopyHeight+79)/.77),w/560);
    return {w,h,x:w*.50,y:h*.80,sx:Math.min(w/Math.max(1080,width+114),sy*1.85),sy};
  }
  function screenMarks(canvas,tree,seed){
    const form=formFor(seed,false),{marks,height,width,frameWidth,frameRise}=treeShape(tree,seed,false,form),cameraInfo=camera(canvas,false,height,width,form,frameWidth,frameRise);
    const {w,h,x,y,sx,sy}=cameraInfo;
    return Object.fromEntries(Object.entries(marks).map(([region,[mx,my]])=>[
      region,[clamp((x+mx*sx)/w,.08,.91),clamp((y+my*sy)/h,.12,.92)]
    ]));
  }
  function screenGrafts(canvas,tree,seed,rival){
    const form=formFor(seed,rival),{nodes,height,width,frameWidth,frameRise}=treeShape(tree,seed,rival,form);
    const {w,h,x,y,sx,sy}=camera(canvas,false,height,width,form,frameWidth,frameRise);
    return Object.fromEntries(tree.grafts.map(({id})=>{
      const [gx,gy]=nodes[id].at;
      return [id,[(x+gx*sx)/w,(y+gy*sy)/h]];
    }));
  }
  function foliage(c,image,at,width,angle,alpha){
    if(image.complete===false||!(image.naturalWidth??image.width))return;
    const height=width*(image.naturalHeight??image.height)/(image.naturalWidth??image.width);
    c.save();
    c.translate(...at);c.rotate(angle);c.scale(at[0]>0?-1:1,1);
    c.globalAlpha*=alpha;
    c.drawImage(image,-width*.75,-height*.84,width,height);
    c.restore();
  }
  function sprig(c,key,at,width,angle,alpha,side=1){
    if(!atlas.complete||!atlas.naturalWidth||width<1)return;
    const [col,row]=atlasCells[key],w=atlas.naturalWidth/3,h=atlas.naturalHeight/2;
    const high=width*h/w;
    c.save();c.translate(...at);c.rotate(angle);c.scale(side,1);c.globalAlpha*=alpha;
    c.drawImage(atlas,col*w+3,row*h+2,w-6,h-4,-width*.50,-high*.69,width,high);
    c.restore();
  }
  function canopy(c,line,size,image,palette,seed,time,weight){
    for(let i=0;i<3;i++){
      const at=path(line,.51+i*.21),side=i%2?1:-1;
      const width=size*(.64+rand(seed+i*13)*.54)*weight;
      foliage(c,image,at,width,side*.23+Math.sin(time*1.17+i+seed)*.024,.88);
      spray(c,at,-1.6+side*(.24+rand(seed+i)*1.31),width*.23,seed+i*36,palette);
    }
  }
  function leafFan(c,line,seed,time,energy,scale,compact,form){
    if(scale<.22)return;
    const palette=blossomTones[energy],count=compact?5:10;
    for(let i=0;i<count;i++){
      const id=seed+i*43,t=.38+i*.56/count;
      const at=path(line,t),ahead=path(line,t+.045);
      const tangent=Math.atan2(ahead[1]-at[1],ahead[0]-at[0]),side=i%2?1:-1;
      const angle=tangent+side*(.52+rand(id)*1.04)+Math.sin(time*1.43+i*.77+seed)*.12*form.vine;
      const len=(11+rand(id+32)*24)*scale,depth=(.54+rand(id+7)*.66)*(form.leaf==="slender"?.57:1);
      const tip=[at[0]+Math.cos(angle)*len*.63,at[1]+Math.sin(angle)*len*.63];
      stroke(c,[at,tip],palette[0]+"c9",1.9*scale);
      c.save();c.translate(...tip);c.rotate(angle);
      c.scale(len, len*depth);
      const ink=i%3===0?palette[2]:form.canopy[(i+1)%form.canopy.length];
      if(form.leaf==="needle"){
        c.strokeStyle=ink+"ef";c.lineWidth=.063;c.stroke(needleSpray);
      }else{
        c.fillStyle=ink+"eb";c.fill(leafForms[form.leaf]);
        if(!compact){c.strokeStyle=palette[3]+"90";c.lineWidth=.035;c.stroke(leafVeins);}
      }
      c.restore();
      if(i%4===0&&scale>.68){
        const atFlower=[tip[0]+Math.cos(angle)*len*.64,tip[1]+Math.sin(angle)*len*.64];
        for(let petal=0;petal<5;petal++){
          const turn=time*.16+petal*Math.PI*.4+rand(id)*6;
          orb(c,atFlower[0]+Math.cos(turn)*3.6,atFlower[1]+Math.sin(turn)*3,2.5,form.petal);
        }
        orb(c,...atFlower,2.3,palette[3],compact?0:5);
      }
    }
  }
  function undergrowth(c,shape,tree,seed,time,form,scene){
    c.save();
    c.scale(1,.23);halo(c,0,70,shape.rootReach*1.04,"#092525bc");c.restore();
    c.save();c.scale(1,.25);halo(c,0,34,50+stageOf(tree)*52,"#0d171ace");c.restore();
    const richness=.50+tree.seeds*.20+tree.grafts.length*.041;
    const palette=form.canopy;
    for(let i=0;i<13;i++){
      const at=[(rand(seed+i*23)-.5)*shape.rootReach*1.8,11+rand(seed+i*91)*31];
      const h=(7+rand(seed+i*11)*10)*richness;
      if(!ArenaFlora.graft(c,i%4===0?"wind":"moss",...at,h,(rand(i*13+seed)-.5)*.36,i%2?1:-1))
        spray(c,at,-1.59,h,seed+i*52,palette);
      if(i%3===0)orb(c,at[0],at[1]-8-Math.sin(time+i)*.8,1.7,i%2?"#f2c895":"#b0df9f",4);
    }
    for(let i=0;i<9;i++){
      const x=(rand(seed+i*15)-.5)*shape.rootReach*1.72,y=23+rand(seed+i*24)*20;
      const capHeight=(5+rand(seed+i*19)*10)*richness;
      stroke(c,[[x,y],[x+1.1,y-capHeight]],"#d3c5a2a8",1.55);
      const glow=i%2?form.petal:scene.light;
      c.beginPath();c.ellipse(x+1.1,y-capHeight,capHeight*.62,capHeight*.26,-.13,0,Math.PI*2);
      c.fillStyle=glow+"b8";c.fill();
      if(i%3===0)halo(c,x,y-capHeight,capHeight*2,glow+"55");
    }
  }
  function lichen(c,trunk,width,seed,mature){
    for(let i=0;i<Math.floor(4+mature*9);i++){
      const n=seed+i*77,t=.03+rand(n)*.64,at=path(trunk,t);
      const x=at[0]+(rand(n+3)-.5)*width*(1-t),size=1.2+rand(n+5)*2.3;
      for(let fleck=0;fleck<4;fleck++){
        const dx=(rand(n+fleck*7)-.5)*size*3,dy=(rand(n+fleck*15)-.5)*size*5;
        orb(c,x+dx,at[1]+dy,size*(.47+rand(n+fleck*31)*.52),fleck%2?"#a5ae6a9e":"#66846899");
      }
    }
  }
  function hangingSprigs(c,line,seed,time,hue,form){
    const colors=blossomTones[hue];
    for(let i=0;i<2;i++){
      const anchor=path(line,.59+i*.23),len=(24+rand(seed+i*31)*40)*form.vine;
      const bend=(Math.sin(time*1.4+seed+i)*7+(rand(seed+i)-.5)*17)*form.vine;
      const end=[anchor[0]+bend,anchor[1]+len];
      const vine=curve(anchor,[anchor[0]-7,anchor[1]+len*.27],[end[0]+9,end[1]-len*.25],end);
      stroke(c,vine,colors[0]+"df",1.18);
      for(let j=0;j<5;j++){
        const at=path(vine,(j+1)/6),side=j%2?1:-1;
        c.save();c.translate(...at);c.rotate(Math.PI*.5+side*.81);
        c.scale(6+rand(seed+j*41)*6,9-j*.8);
        c.fillStyle=form.canopy[2]+"ec";c.fill(longLeaf);c.restore();
      }
      orb(c,...end,2.3,form.petal,4);
    }
  }
  function seedBloom(c,at,tones,radius,time,symbol,opened,kind=null){
    c.save();c.translate(...at);
    halo(c,0,0,radius*2.4,R.colors[tones[1]]+"6e");
    if(kind&&paintedFruit(c,kind,0,0,radius*(2.45+opened*.22))){
      c.restore();return;
    }
    if(!kind&&ArenaFlora.graft(c,tones[0],0,0,radius*(2.2+opened*.22),-.23)){
      ArenaFlora.graft(c,tones[1],0,0,radius*1.6,.51);
      c.restore();return;
    }
    for(let petal=0;petal<9;petal++){
      const angle=time*.11+petal*Math.PI*2/9,len=radius*(1.21+(petal%3)*.13+opened*.13);
      c.save();c.rotate(angle);c.translate(radius*.23,0);c.scale(len,radius*.71);
      c.fillStyle=R.colors[tones[petal%tones.length]]+(opened?"9a":"63");c.fill(leafBlade);
      c.strokeStyle=R.colors[tones[(petal+1)%tones.length]]+"98";c.lineWidth=.045;c.stroke(leafVeins);
      c.restore();
    }
    const core=c.createRadialGradient(-radius*.31,-radius*.38,0,0,0,radius);
    core.addColorStop(0,"#fff4d5");core.addColorStop(.29,R.colors[tones[0]]);core.addColorStop(.61,R.colors[tones[1]]);
    core.addColorStop(.87,"#152c49");core.addColorStop(1,R.colors[tones[2]]);
    orb(c,0,0,radius,core);
    if(symbol)groveEmblem(c,symbol,0,0,radius*1.34);
    c.restore();
  }
  function pulseHabit(c,shape,form,event,u,seed){
    const entries=[...new Set(event.packets.map(p=>p.to))].map(id=>shape.nodes[id]).filter(Boolean);
    const color={weeping:"#a3ffcf",liveoak:"#ffc77a",corkscrew:"#83fae6",coral:"#ff775d",cypress:"#ffae6c"}[form.id];
    if(!color){
      const tint=form.canopy.at(-1);
      for(const side of R.boughs){
        const line=shape.boughs[side],wave=Math.sin(Math.PI*u);
        for(let i=0;i<7;i++){
          const a=(u+i/7)%1,[x,y]=path(line,.18+.80*a);
          c.save();c.translate(x,y);c.globalAlpha=.75*wave;c.strokeStyle=tint;c.fillStyle=form.petal;
          if(form.id==="maple"||form.id==="birch"){
            c.rotate(a*3);c.beginPath();
            if(form.id==="maple"){for(let j=0;j<10;j++){const r=j%2?3:8;c.lineTo(Math.cos(j*Math.PI/5)*r,Math.sin(j*Math.PI/5)*r);}c.closePath();}
            else c.ellipse(0,0,3,9,.3,0,Math.PI*2);
            c.fill();
          }else if(form.id==="oak"||form.id==="cedar"){
            stroke(c,[[-8,-4],[0,1],[8,-6]],tint,2);orb(c,0,2,form.id==="oak"?4:2,form.petal);
          }else{
            const depth=form.id==="willow"?29:15;
            stroke(c,[[0,0],[2,depth*.44],[4,depth]],tint,1.4);
            for(let k=1;k<=3;k++)orb(c,k,depth*k/3,form.id==="wisteria"?4:2,form.petal);
          }
          c.restore();
        }
      }
      return;
    }
    c.save();c.globalAlpha=.35+.65*Math.sin(Math.PI*u);
    if(form.id==="cypress"){
      for(const [i,root] of shape.roots.entries()){
        const [x,y]=path(root,.55+rand(seed+i)*.31),v=(u+i*.12)%1;
        c.beginPath();c.ellipse(x,y+2,6+v*45,2+v*7,0,0,Math.PI*2);
        c.strokeStyle="#ffc378";c.lineWidth=2;c.stroke();
      }
      for(let i=0;i<3;i++){
        const v=(u+i/3)%1;
        const at=path(shape.trunk,v),span=(1-v)*65+9;
        stroke(c,[[at[0]-span,at[1]+6],at,[at[0]+span,at[1]+6]],color,3);
      }
    }else if(form.id==="corkscrew"){
      for(const line of [shape.trunk,...Object.values(shape.boughs)]){
        const ribbon=Array.from({length:17},(_,i)=>path(line,clamp(u*1.15-.15+i*.009,0,1)));
        stroke(c,ribbon,"#327868",7);stroke(c,ribbon,color,2.7);
      }
    }else for(const [i,node] of entries.entries()){
      const at=node.at,v=(u+.10*i)%1;
      if(form.id==="weeping"){
        for(let k=-1;k<=1;k++){
          const start=[at[0]+k*9,at[1]],end=[at[0]+k*18+6,at[1]+22+k*k*10];
          const strand=curve(start,[start[0]+k*7,start[1]-3],[end[0],end[1]-8],end);
          stroke(c,strand,"#aad59599",1.5);orb(c,...path(strand,v),3.8,color);
        }
      }else if(form.id==="liveoak"){
        stroke(c,node.line.slice(0,Math.max(2,Math.ceil(node.line.length*u))),"#dda75b",3.2);
        const x=at[0]+8,y=at[1]+19;
        c.fillStyle=color;c.beginPath();c.ellipse(x,y,4+v*3,8,0,0,Math.PI*2);c.fill();
        c.fillStyle="#795437";c.fillRect(x-7,y-6,14,4);
      }else{
        const spread=3+9*Math.sin(v*Math.PI);
        for(let j=0;j<5;j++){const a=j*Math.PI*.4;orb(c,at[0]+Math.cos(a)*spread,at[1]+Math.sin(a)*spread,spread*.55,color);}
        orb(c,...at,3,"#ffe19a");
      }
    }
    c.restore();
  }
  function bridgeMoth(c,shape,moth,event,u,time){
    const delivery=event?.delivery;
    if(!delivery&&!["resting","offered"].includes(moth?.status))return;
    let at=shape.nodes[moth?.perch]?.at||shape.top;
    if(delivery&&shape.nodes[delivery.source]&&shape.nodes[delivery.target]){
      at=path(feederRoute(shape,delivery.source,shape.nodes[delivery.target]),u);
    }
    c.save();c.translate(at[0]+4,at[1]+21);
    const wing=8+2*Math.cos(time*4);
    for(const side of [-1,1]){
      c.beginPath();c.ellipse(side*wing*.69,-3,wing,5,side*-.55,0,2*Math.PI);c.fillStyle="#ebe8b7";c.fill();
      orb(c,side*wing,-4,2.4,"#598181");
    }
    orb(c,0,0,2.7,"#67442d");c.restore();
  }
  const seedVessels={
    heart:["#8d6039","#e5b969","#ebd2a0"],storm:["#4d7980","#9ee3bd","#e1d393"],
    star:["#625c90","#aba9fd","#e3e9ff"],aurora:["#76567f","#dba8ed","#ffe1ef"]
  };
  function hangingFruit(c,tree,shape,time,compact){
    const kind=tree.world?.id||"heart",colors=seedVessels[kind];
    for(const [i,stem] of shape.fruitStems.entries()){
      const radius=stem.radius*(compact&&stem.cluster?1.45:1);
      if(radius<.5)continue;
      const tip=path(stem.line,1);
      stroke(c,stem.line,"#494a37",compact?2.3:2);
      if(!compact)stroke(c,stem.line.slice(1,23),"#cdc19b",.9);
      c.save();c.translate(...tip);c.rotate(Math.sin(time*.88+i*2.7)*.069+(i%2?.13:-.11));
      if(stem.cluster){
        const shoulder=radius*(compact?1.22:1.04);
        if(compact)halo(c,0,radius,radius*2.4,colors[1]+"42");
        for(const side of [-1,1]){
          const x=side*shoulder,y=radius*(side<0?.28:.62);
          c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(x*.75,-radius*.22,x,y);
          c.strokeStyle="#777552";c.lineWidth=compact?2.8:2;c.stroke();
          paintedFruit(c,kind,x,y,radius*(side<0?1.90:2.2));
        }
      }
      if(paintedFruit(c,kind,0,0,radius*(kind==="storm"?3.4:3.05))){c.restore();continue;}
      c.scale(radius,radius);
      const broad=kind==="heart"?1.07:kind==="star"?.74:.88,depth=kind==="heart"?1.59:2.28;
      c.scale(broad,1);
      const shell=new Path2D();
      shell.moveTo(0,0);shell.bezierCurveTo(-.74,.11,-1.08,.97,-.65,depth*.76);
      shell.quadraticCurveTo(-.39,depth-.02,0,depth+.13);shell.quadraticCurveTo(.52,depth-.08,.77,depth*.68);
      shell.bezierCurveTo(1.05,.68,.53,.02,0,0);shell.closePath();
      const wash=c.createLinearGradient(-.87,1,.91,1.15);
      wash.addColorStop(0,colors[0]);wash.addColorStop(.34,colors[1]);wash.addColorStop(.65,colors[0]);wash.addColorStop(1,colors[2]);
      c.fillStyle=wash;c.fill(shell);c.strokeStyle="#323c40";c.lineWidth=.065;c.stroke(shell);
      if(!compact){
        c.lineWidth=.047;c.strokeStyle=colors[2];
        c.beginPath();c.moveTo(-.14,.11);c.bezierCurveTo(-.77,.89,-.44,depth*.84,0,depth);
        c.moveTo(.12,.10);c.bezierCurveTo(.77,.90,.36,depth*.86,0,depth);c.stroke();
        if(kind==="star"||kind==="aurora"){
          c.fillStyle=colors[2];c.beginPath();c.ellipse(-.12,depth*.54,.115,.22,.35,0,7);c.fill();
        }
      }
      c.fillStyle="#657052";c.beginPath();c.moveTo(-.68,.49);c.quadraticCurveTo(-.38,-.17,0,-.10);
      c.quadraticCurveTo(.48,-.16,.70,.41);c.lineTo(.16,.23);c.lineTo(-.10,.55);c.lineTo(-.27,.23);c.closePath();c.fill();
      if(kind==="storm"){
        c.beginPath();c.moveTo(.37,.65);c.quadraticCurveTo(1.67,.18,1.80,-.91);c.quadraticCurveTo(.77,-.48,.37,.65);
        c.fillStyle="#c2dcc3cf";c.fill();
      }
      c.restore();
    }
  }
  function graftScar(c,shape,tree,width){
    if(!tree.scar)return;
    const at=path(shape.trunk,.27),age=clamp((tree.seeds-1)/6,0,1);
    const radius=Math.min(width*.31,12);
    c.save();c.translate(at[0]-width*.26,at[1]);c.rotate(.29);c.scale(radius,radius*1.5);
    c.fillStyle="#302c32";c.beginPath();c.ellipse(0,0,.44-.27*age,1-.47*age,0,0,7);c.fill();
    c.strokeStyle=tree.scar==="blossom"?"#c09077":"#af9b76";c.lineWidth=.14*(1-.55*age);
    c.beginPath();c.moveTo(-.15,-1.3);c.bezierCurveTo(.75,-.51,.34,.74,-.12,1.18);c.stroke();c.restore();
  }
  function alignGraft(c,node,at,seat){
    const behind=path(node.line,Math.max(0,seat-.09));
    const axis=Math.atan2(at[0]-behind[0],behind[1]-at[1]);
    const lean=clamp(axis,-1.24,1.24)*(node.region==="bridge"?.24:node.region==="roots"?.28:.50);
    c.translate(...at);c.rotate(lean);c.translate(-at[0],-at[1]);
  }
  function graftEmblem(c,entry,at,time,radius,open){
    const id=entry.id,output=outputFor(entry),key=Object.keys(output)[0],color=R.colors[key];
    c.save();
    c.translate(...at);
    const socket=curve([-radius*.40,2],[-radius*.26,-radius*.17],[radius*.26,-radius*.17],[radius*.40,2]);
    stroke(c,socket,"#455843",Math.max(1.4,radius*.19));
    stroke(c,socket.slice(3,-3),color+"ac",Math.max(.8,radius*.065));
    if(id==="moth")icon(c,"moth",radius*.20,-radius*.52,radius*.63,time);
    else if(R.grafts[id].region==="bridge"){
      orb(c,0,0,radius*.28,open>.3?color:"#797560");
    }else{
      // The energy mark follows a vein on the shoot at its point of attachment.
      c.rotate(-.24);c.globalAlpha*=open>.3?.85:.50;
      groveEmblem(c,key,0,0,radius*.60);
      if(entry.path){
        const scion=curve([0,1],[radius*.4,0],[radius*.6,-3],[radius*.75,-radius*.48]);
        stroke(c,scion,"#8f975c",1.45);
        orb(c,...path(scion,1),2.3,color,2);
      }
    }
    c.restore();
  }
  function feederRoute(shape,origin,target){
    const source=shape.nodes[origin];
    // Bridge nodes sit halfway along a span; their glyph is the end of this half.
    const sourceLimb=source.region==="bridge"?source.line.slice(0,17):source.line;
    const targetLimb=target.region==="bridge"?target.line.slice(0,17):target.line;
    return [...sourceLimb.slice().reverse(),...shoot(sourceLimb[0],targetLimb[0],.43),...targetLimb];
  }
  function showFeeders(c,shape,tree,id,flow,edition){
    const node=shape.nodes[id];
    if(!node)return;
    for(const link of ArenaBotany.feeders(tree,id,flow,edition)){
      if(!shape.nodes[link.source])continue;
      const route=feederRoute(shape,link.source,node),color=R.colors[link.energy];
      stroke(c,route,"#1b2929af",4.7);stroke(c,route,color+"e8",2.3);
      orb(c,...shape.nodes[link.source].at,4,color);
    }
    c.save();c.strokeStyle=flow.has(id)?"#fff1c4":"#c4bb9f";c.lineWidth=1.8;
    c.beginPath();c.ellipse(...node.at,19,17,-.12,0,Math.PI*2);c.stroke();c.restore();
  }
  function channelThread(c,shape,channel,time,preview=false,flash=null){
    const source=shape.nodes[channel.source],target=shape.nodes[channel.target];
    if(!source||!target)return;
    const [a,b]=[source.at,target.at],color=R.colors[channel.energy];
    const lift=Math.min(a[1],b[1])-46-Math.abs(a[0]-b[0])*.07;
    const route=curve(a,[a[0]+(b[0]-a[0])*.30,lift],[a[0]+(b[0]-a[0])*.70,lift],b);
    c.save();
    if(preview)c.setLineDash([10,8]);
    stroke(c,route,color+"26",preview?7:5);
    stroke(c,route,color+(preview?"d9":"79"),preview?2.9:1.7);
    c.restore();
    if(flash!==null)FX.trail(c,route,channel.energy,flash,1,false);
    else for(let i=0;i<2;i++)orb(c,...path(route,(time*.19+i*.50)%1),preview?3.3:2.5,color,6);
  }
  function energyPaths(c,shape,tree,event,u,compact,edition){
    const groups=event.packets;
    if(!groups?.length)return;
    const flow=ArenaBotany.read(groups);
    for(let i=0;i<groups.length;i++){
      const packet=groups[i],firing=flow.get(packet.to),progress=ArenaBotany.progress(firing,u);
      if(progress<0||progress>1.25)continue;
      const target=shape.nodes[packet.to];
      if(!target)continue;
      c.save();c.globalAlpha=1-Math.max(0,progress-1)*3.6;
      if(firing.index===i){
        const links=packet.to==="base"?[]:ArenaBotany.feeders(tree,packet.to,flow,edition);
        if(packet.to==="base")links.push({source:"base",energy:packet.energy});
        else if(!links.length)FX.trail(c,target.line,packet.energy,progress,packet.amount,compact);
        for(const {source,energy} of links.slice(0,compact?1:3)){
          if(!shape.nodes[source])continue;
          const route=packet.to==="base"?shape.roots[4].slice().reverse():feederRoute(shape,source,target);
          FX.trail(c,route,energy,progress,packet.amount,compact);
        }
      }
      FX.bloom(c,target.at,progress,packet.energy,packet.amount,compact);
      c.restore();
    }
  }
  function heartVeins(c,trunk,tree,mature,time){
    if(mature<.15)return;
    const rich=tree.grafts.flatMap(entry=>Object.keys(outputFor(entry)));
    const veins=[...new Set([...(worldTones[tree.world?.id]||[]),...rich,"earth"])].slice(0,4);
    for(const [i,energy] of veins.entries()){
      const thread=trunk.map(([x,y],j)=>[x+(6+i*4)*(1-j/30)*Math.sin(j*.15+i*1.9),y]);
      const color=R.colors[energy],phase=(time*(.11+i*.021)+i*.23)%1;
      stroke(c,thread,color+"2d",2.9+mature*1.9);
      const glowing=thread.slice(Math.floor(phase*23),Math.floor(phase*23)+6);
      stroke(c,glowing,color+"7c",1.3);
      orb(c,...path(glowing,.62),1.5+mature*1.5,color,4);
    }
  }
  // Paint the expensive wood, foliage and undergrowth independently from the
  // grafts that open, the travelling sap and the grove's idle animation.
  function cypressKnees(c,shape,seed,vigor){
      for(const [i,root] of shape.roots.entries()){
        const [x,y]=path(root,.55+rand(seed+i)*.31),h=6+vigor*(12+i*2),w=h*.27;
        c.fillStyle="#675045";c.beginPath();c.moveTo(x-w*1.8,y+2);
        c.bezierCurveTo(x-w*.6,y-h*.2,x-w*.65,y-h,x,y-h);
        c.bezierCurveTo(x+w*.8,y-h,x+w*.36,y-h*.2,x+w*1.6,y+2);c.fill();
        stroke(c,[[x-w*.6,y],[x-w*.28,y-h*.72]],"#ba9276",1.3);
        c.strokeStyle="#94bbb055";c.beginPath();c.ellipse(x,y+2,w*2.7,w*.44,0,.12,2.95);c.stroke();
      }
  }
  function structure(c,tree,shape,seed,form,scene,time,mature,growth,recent,compact,opening){
    const limb=(line,base,tip,strain)=>wood(c,line,base,tip,strain,form.bark,compact);
    const image=form.art?null:canopyFor(form.id);
    const crownSpecies=worldLeaves[tree.world?.id];
    const crownLeaves=crownSpecies?canopyFor(crownSpecies):image;
    undergrowth(c,shape,tree,seed,time,form,scene);
    ArenaFlora.rootBed(c,shape,form,seed,mature,false);
    const richRoots=tree.grafts.filter(graft=>graft.region==="roots").length;
    for(let i=0;i<shape.roots.length;i++){
      const root=shape.roots[i];
      if(mature>.22&&(!compact||i%2===0))limb(shape.rootlets[i],2+mature*5,.10,seed+i*39);
      limb(root,5+mature*17-i*.45,.29,seed+i*19);
      if(richRoots){
        stroke(c,root.slice(5,23),R.colors.earth+"27",1.1+mature);
        if(i%2===0)halo(c,...path(root,.69),20,R.colors.earth+"34");
      }
      if(mature>.30&&i%2===0){
        const at=path(root,.81);
        const angle=(i%4?1:-1)*.11+Math.sin(time*.84+i)*.040;
        sprig(c,i===4&&richRoots>1?"soul":"earth",at,32+richRoots*18+mature*36,angle,.45+mature*.32,i===4?-1:1);
      }
    }
    if(form.art){
      if(form.id==="cypress")cypressKnees(c,shape,seed,mature);
      ArenaSpecimens.crown(c,shape,form,seed,mature,limb);
    }else{
      for(const [region,line] of Object.entries(shape.boughs)){
        const shoulder=4+mature*(20+shape.habit.aurora*18+shape.habit.heart*12);
        limb(line,shoulder,1.4,seed+region.charCodeAt(0));
        const fullness=tree.grafts.some(graft=>graft.region===region)?1:.69;
        canopy(c,line,(90+mature*84)*fullness,image,form.canopy,seed+region.charCodeAt(0),time,.70+mature*.23);
        const side=region==="west"?-1:1;
        for(let j=0;j<5;j++){
          const at=path(line,.28+j*.165),angle=side*(.46+.62*rand(seed+j*9));
          ArenaFlora.foliageSpray(c,form.id,at,(20+mature*48)*(1+j*.07),angle,side);
        }
        leafFan(c,line,seed+region.charCodeAt(0),time,region==="west"?"light":"wind",.40+mature*.57,compact,form);
        if(!compact&&mature>.41)hangingSprigs(c,line,seed+region.charCodeAt(0)*9,time,"wind",form);
      }
      for(const [i,fork] of shape.forks.entries()){
        if(compact&&i%3===0&&!["upper","scaffold","fruiting"].includes(fork.region))continue;
        const line=fork.line,wake=fork.scale??1;
        c.save();c.globalAlpha=wake*(.66+mature*.34);
        limb(line,(1.9+mature*7)*(fork.girth||(fork.region==="upper"?1.38:1)),.27,fork.seed);
        const at=path(line,.90),side=at[0]>0?1:-1;
        const bearingCrown=crownForks.has(fork.region);
        foliage(c,bearingCrown?crownLeaves:image,at,(75+mature*92)*(fork.region==="tier"?.66:1),side*.18,bearingCrown?.91:.74);
        ArenaFlora.foliageSpray(c,form.id,path(line,.84),29+mature*46,side*.62,side);
        sprig(c,fork.hue,at,(44+mature*90)*(fork.region==="tier"?.62:1),side*.25+Math.sin(time*.88+i*.91)*.08,.54,side);
        leafFan(c,line,fork.seed,time,fork.hue,wake*(.35+mature*.66),compact,form);
        if(!compact)twig(c,path(line,.48),side,fork.seed+9,.70+mature*.68);
        c.restore();
      }
    }
    ArenaFlora.branchFans(c,shape,form,seed,mature);
    const trunkWidth=(8+mature*(35+richRoots*1.8))*(1+shape.habit.heart*.42+shape.habit.aurora*.15)*form.spread*(form.art?ArenaSpecimens.profiles[form.id].girth:1);
    if(mature>.16)for(const [i,root] of shape.buttresses.entries()){
      const arch=3+mature*(8+.45*trunkWidth)+shape.habit.heart*5;
      limb(root,arch*(.68+i*.06),.62+mature,seed+i*71);
    }
    wood(c,shape.trunk,trunkWidth,1.2,seed,form.bark,compact,true);
    // The bark rolls around the shoulder of a living branch where it meets the bole.
    for(const [side,line] of Object.values(shape.boughs).entries()){
      const [x,y]=line[0],hand=side?1:-1,r=trunkWidth*(.28+stageOf(tree)*.09);
      const collar=curve([x-hand*r*.64,y-r*.76],[x+hand*r*.22,y-r*.10],
        [x+hand*r*.85,y+r*.12],[x+hand*r*1.34,y-r*.39]);
      stroke(c,collar,"#382f3080",1+r*.15);
      stroke(c,collar.slice(3,-4),form.bark==="silver"?"#ddd8bbad":"#c7a68098",.7+r*.047);
    }
    ArenaFlora.foot(c,shape,seed,mature,form);
    ArenaFlora.rootBed(c,shape,form,seed,mature,true);
    if(!compact)lichen(c,shape.trunk,trunkWidth,seed,mature);
    heartVeins(c,shape.trunk,tree,mature,time);
    if(!compact)graftScar(c,shape,tree,trunkWidth);
    if(!form.art)for(let i=0;i<6;i++)twig(c,path(shape.trunk,.30+i*.111),i%2?1:-1,seed+i*25,.82+mature*.45);
    if(!form.art)canopy(c,shape.trunk,82+mature*134,image,form.canopy,seed+77,time,.71+mature*.30);
    for(const entry of tree.grafts){
      const {id}=entry,key=Object.keys(outputFor(entry))[0],node=shape.nodes[id],color=R.colors[key];
      const expanded=id===recent?growth:1;
      const route=expanded===1?node.line:node.line.slice(0,Math.max(2,Math.round(node.line.length*expanded)));
      c.save();c.globalAlpha=expanded;
      const bridge=node.region==="bridge",open=opening(id);
      if(bridge){
        const colors=Object.keys(R.grafts[id].makes).map(key=>R.colors[key]);
        if(expanded>=.52)halo(c,...node.at,55,colors[0]+"24");
        limb(route,5+mature*4,4,seed+2);
        stroke(c,route,colors[0]+(open>.4?"a8":"38"),2.1);
        ArenaFlora.bindBridge(c,route,energyFor(id),seed,mature);
        if(!compact)hangingSprigs(c,route,seed+13,time,energyFor(id),form);
        for(let j=0;j<7;j++){
          if(open>.4&&j%2===0)orb(c,...path(route,(time*.10+j/7)%1),2,colors[j%colors.length],3);
          twig(c,path(route,.10+j*.133),j%2?1:-1,seed+j*46,.51+mature*.24);
        }
      }else if(id==="loom"){
        limb(route,3+mature*3,1,seed+node.index*8);
        stroke(c,route.slice(3),open>.4?"#b8aaa4":"#898a75",1);
      }else{
        limb(route,4+mature*6,.65,seed+node.index*8);
        if(form.art&&node.region!=="roots")ArenaSpecimens.cluster(c,form.id,path(route,.84),(30+mature*48)*expanded,seed+id.charCodeAt(0));
        else if(node.region!=="roots")canopy(c,route,98+mature*64,image,form.canopy,seed+id.charCodeAt(0)*6,time,expanded);
        else for(let i=0;i<4;i++){
          const at=path(route,.40+i*.16);
          const bud=[at[0]+(i%2?1:-1)*2.5,at[1]-3-i%2*3];
          stroke(c,[at,bud],"#77744d",1.3);
          orb(c,...bud,1.6+i*.28,color+"bc",2);
        }
        stroke(c,route,color+(open>.4?"56":"24"),1.6);
        const sprout=path(route,node.region==="roots"?.81:.89);
        const side=sprout[0]>=0?1:-1;
        sprig(c,key,sprout,(form.art?.53:1)*(45+mature*(node.region==="roots"?90:124))*(.60+open*.37),
          .14*side+Math.sin(time*.97+node.index+seed)*.071,.34+open*.53,side);
        if(open>.40&&mature>.60&&node.region==="crown")sprig(c,key,path(route,.61),72+mature*42,
          -.20*side,.49,-side);
        if(!form.art&&node.region!=="roots")leafFan(c,route,seed+id.charCodeAt(0)*17,time,key,expanded*(.38+mature*.64),compact,form);
      }
      c.restore();
    }
  }
  const structureLayers=new WeakMap();
  const canvasHealth=new WeakMap();
  let paintVersion=0;
  addEventListener("arena-art-ready",()=>{paintVersion++;});
  function watchContext(canvas,largeTree=false){
    const known=canvasHealth.get(canvas);
    if(known)return known.budget;
    const health={budget:3600000};
    canvasHealth.set(canvas,health);
    if(largeTree)canvas.addEventListener("contextlost",event=>{
      if(event.isTrusted)health.budget=health.budget>600000?600000:360000;
    });
    // The browser restores the 2D context. Repaint also when reduced motion
    // leaves no frame scheduled after the backing store has been reset.
    canvas.addEventListener("contextrestored",()=>dispatchEvent(new Event("arena-art-ready")));
    return health.budget;
  }
  function cachedStructure(canvas,c,shape,appearance,paint){
    let layer=structureLayers.get(canvas);
    if(!layer){
      layer={surface:document.createElement("canvas")};
      watchContext(layer.surface);
      structureLayers.set(canvas,layer);
    }
    const surface=layer.surface,resized=surface.width!==canvas.width||surface.height!==canvas.height;
    if(resized){surface.width=canvas.width;surface.height=canvas.height;}
    if(resized||layer.shape!==shape||layer.appearance!==appearance||layer.version!==paintVersion){
      const pen=surface.getContext("2d",{willReadFrequently:true});
      if(!pen||pen.isContextLost?.())return;
      pen.setTransform(1,0,0,1,0,0);pen.clearRect(0,0,surface.width,surface.height);
      pen.setTransform(c.getTransform());pen.lineCap="round";pen.lineJoin="round";
      paint(pen);
      Object.assign(layer,{appearance,shape,version:paintVersion});
    }
    c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(surface,0,0);c.restore();
  }
  function draw(canvas,tree,seed,rival,time=0,motion=null,preview=null,compact=false,lesson,signal={}){
    const form=formFor(seed,rival),scene=sceneFor(seed,rival,lesson);
    const finalShape=treeShape(tree,seed,rival,form),previous=motion?.beforeTree;
    const previousShape=previous?treeShape(previous,seed,rival,form):finalShape;
    const growing=previous&&(previousShape.height!==finalShape.height||previousShape.width!==finalShape.width||previousShape.frameWidth!==finalShape.frameWidth||previousShape.frameRise!==finalShape.frameRise||
      previous.grafts.length!==tree.grafts.length||previous.world?.id!==tree.world?.id);
    const growth=motion?1-Math.pow(1-clamp(motion.u,0,1),2.4):1;
    const height=growing?previousShape.height+(finalShape.height-previousShape.height)*growth:finalShape.height;
    const width=growing?previousShape.width+(finalShape.width-previousShape.width)*growth:finalShape.width;
    const frameWidth=previousShape.frameWidth+(finalShape.frameWidth-previousShape.frameWidth)*growth;
    const frameRise=previousShape.frameRise+(finalShape.frameRise-previousShape.frameRise)*growth;
    const {w,h,x,y,sx,sy}=camera(canvas,compact,height,width,form,frameWidth,frameRise);
    if(!w||!h)return;
    canvas.dataset.treeForm=form.id;
    const budget=watchContext(canvas,!compact);
    const c=canvas.getContext("2d");
    if(!c||c.isContextLost?.())return;
    const dpr=Math.min(devicePixelRatio||1,1.75,Math.sqrt(budget/(w*h)));
    if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    }
    const pulse=motion?.event.packets?motion.event:null;
    const packets=pulse?.packets||signal.previewForecast?.packets||signal.forecast?.packets;
    const flow=ArenaBotany.read(packets);
    const opening=id=>ArenaBotany.aperture(flow.get(id),pulse&&time?motion.u:null);
    c.setTransform(dpr,0,0,dpr,0,0);
    c.clearRect(0,0,w,h);c.lineCap="round";c.lineJoin="round";
    air(c,w,h,seed,time,scene,compact);
    c.translate(x,y);c.scale(sx,sy);
    const shape=growing?growShape(previousShape,finalShape,growth):finalShape;
    const after=stageOf(tree),mature=growing?stageOf(previous)+(after-stageOf(previous))*growth:after;
    const recent=motion?.event.type==="graft"||motion?.event.type==="draft"?motion.event.id:null;
    if(!growing&&!recent){
      const appearance=[scene.id,tree.scar,w,h,dpr,tree.grafts.map(entry=>Number(flow.has(entry.id))).join("")].join("/");
      const atRest=id=>ArenaBotany.aperture(flow.get(id),null);
      cachedStructure(canvas,c,shape,appearance,pen=>structure(pen,tree,shape,seed,form,scene,0,mature,1,null,compact,atRest));
      if(!compact&&!form.art)for(const [i,region] of R.boughs.entries()){
        leafFan(c,shape.boughs[region],seed+107+i*117,time,region==="west"?"light":"wind",.34+mature*.55,true,form);
      }
    }else structure(c,tree,shape,seed,form,scene,time,mature,growth,recent,compact,opening);
    if(form.art)ArenaSpecimens.tips(c,shape,form,seed,mature,time);
    ArenaFlora.shoots(c,shape,form,seed,mature,time,compact);
    for(const entry of tree.grafts){
      const node=shape.nodes[entry.id],expanded=entry.id===recent?growth:1;
      const bridge=node.region==="bridge",seat=bridge?.52:expanded;
      const unfurl=clamp((expanded-(bridge?.52:.16))/(bridge?.48:.84),0,1);
      if(!unfurl)continue;
      const at=path(node.line,seat);
      const radius=(13+mature*8)*(bridge?.78:1)*unfurl,open=opening(entry.id);
      c.save();alignGraft(c,node,at,seat);c.globalAlpha=unfurl;
      ArenaBotany.paint(c,entry,at,radius,open,time,compact,signal.edition,flow.get(entry.id));
      if(!compact)graftEmblem(c,entry,at,time,radius*.78,open);
      c.restore();
    }
    hangingFruit(c,tree,shape,time,compact);
    for(const [i,energy] of (tree.gifts||[]).entries()){
      const at=path(shape.roots[4+i],.25+i*.10);
      halo(c,...at,21,R.colors[energy]+"56");
      orb(c,...at,3.3+Math.sin(time*1.5+i)*.65,R.colors[energy],5);
    }
    if(mature>.18){
      const tones=worldTones[tree.world?.id]||["light","wind"];
      FX.driftingLife(c,shape.top,270+mature*430,seed,time,mature,tones[0],compact,tones.includes("wind"));
      if(!compact&&mature>.57)FX.driftingLife(c,[shape.top[0],shape.top[1]*.62],
        235+mature*300,seed+99,time,mature*.62,tones[1],true);
    }
    canopyMotion(c,shape,seed+(rival?937:0),time,mature,form,compact);
    if(tree.world){
      const {pulses,id}=tree.world,tones=worldTones[id],at=path(shape.trunk,.93);
      const planting=motion?.event.type==="seed"&&motion.event.stage===2?growth:1;
      c.save();c.globalAlpha=planting;
      if(pulses)for(const [i,key] of tones.entries()){
        const side=i===1?1:-1,offset=(i+1)*22*side;
        const leafAt=[at[0]+offset,at[1]+20+i*11];
        stroke(c,shoot(path(shape.trunk,.83-i*.02),leafAt),"#768559",2.1);
        sprig(c,key,leafAt,76+pulses*32,.24*side+.04*Math.sin(time+i),.48,side);
      }
      if(!tree.canopy||motion?.event.fed)FX.seedSong(c,at,tones,time,pulses,compact);
      seedBloom(c,at,tones,10+pulses*2,time,tones[2],pulses,tree.world.id);
      if(motion?.event.fed)FX.bloom(c,at,.70+motion.u*.50,tones.at(-1),pulses===2?7:4,compact);
      c.restore();
    }
    if(tree.awakened)FX.awakening(c,shape,time,compact,motion?.event.awakened?motion.u:1);
    if(tree.canopy){
      const tones=elderTones[tree.elder||tree.canopy],filled=tree.elderPulses||0;
      const branch=shape.forks.find(fork=>fork.region==="canopy");
      const fruitAt=path(branch.line,.76);
      seedBloom(c,fruitAt,tones,9,time,null,1);
      if(filled||tree.elder){
        const elderAt=path(branch.line,.96);
        if(!tree.groveseed||motion?.event.elderFed)FX.seedSong(c,elderAt,tones,time,filled,compact);
        if(tree.elder)seedBloom(c,elderAt,tones,19,time,tones[2],2);
        if(motion?.event.elderFed)FX.bloom(c,elderAt,.70+motion.u*.5,tones[1],7,compact);
      }
    }
    if(tree.groveseed){
      const tones=elderTones[tree.eternal||tree.groveseed];
      const groveAt=path(shape.boughs.west,.86);
      seedBloom(c,groveAt,tones,13,time,null,1);
      if(tree.eternal){
        const eternalAt=shape.top;
        FX.seedSong(c,eternalAt,tones,time,2,compact);
        seedBloom(c,eternalAt,tones,21,time,tones[1],2,tree.world?.id);
      }
    }
    if(tree.channel&&!compact&&preview?.type!=="channel"){
      const engaged=motion?.event.packets?.some(packet=>packet.channel);
      channelThread(c,shape,tree.channel,time,false,engaged?motion.u:null);
    }
    if(!compact&&signal.inspectId)showFeeders(c,shape,tree,signal.inspectId,flow,signal.edition);
    if(preview?.type==="channel")channelThread(c,shape,{source:preview.source,target:preview.id,energy:preview.energy},time,true);
    if(preview?.type==="specialize"){
      const node=shape.nodes[preview.id];
      const candidate={id:preview.id,path:preview.path==="base"?null:preview.path};
      if(node){
        c.save();alignGraft(c,node,node.at,node.region==="bridge"?.52:1);
        ArenaBotany.paint(c,candidate,node.at,23,opening(preview.id),time,compact,signal.edition,flow.get(preview.id));
        graftEmblem(c,candidate,node.at,time,15,opening(preview.id));
        c.restore();
      }
    }
    if(preview?.type==="graft"){
      const hypothetical=layout({...tree,grafts:[...tree.grafts.filter(graft=>graft.id!==preview.replace),preview]},seed,rival,form).nodes[preview.id];
      const color=colorFor(preview.id);
      c.setLineDash([12,8]);stroke(c,hypothetical.line,color+"df",4.2);c.setLineDash([]);
      halo(c,...hypothetical.at,40,color+"8e");
      c.save();alignGraft(c,hypothetical,hypothetical.at,hypothetical.region==="bridge"?.52:1);
      ArenaBotany.paint(c,preview,hypothetical.at,22,opening(preview.id),time,compact,signal.edition,flow.get(preview.id));
      c.restore();
    }
    if(pulse){
      if(pulse.flowered){
        const {side,target,source,energy}=pulse.flowered;
        const from=shape.nodes[source]?.at||path(shape.boughs[side],.72),to=path(shape.boughs[target],.58);
        const arc=curve(from,[from[0],from[1]-42],[to[0],to[1]-42],to);
        FX.trail(c,arc,energy,motion.u,2,compact);
      }
      energyPaths(c,shape,tree,pulse,motion.u,compact,signal.edition);
      pulseHabit(c,shape,form,pulse,motion.u,seed);
      if(signal.step!==undefined){
        const nodes=signal.step===0?[shape.nodes.base]:signal.step===1?
          [...new Set(pulse.packets.map(p=>p.to))].filter(id=>id!=="base").map(id=>shape.nodes[id]):[];
        for(const node of nodes.filter(Boolean))halo(c,...node.at,30,"#ffdd8baa");
        if(signal.step===2&&tree.world)halo(c,...shape.top,44,"#e9b2e999");
      }
    }
    else if(recent){
      const at=shape.nodes[recent]?.at;
      if(at)FX.bloom(c,at,.70+motion.u*.51,energyFor(recent),4,compact);
    }
    const ripening=previous&&previous.seeds<tree.seeds?growth:1;
    ArenaFlora.seeds(c,tree,shape,compact,time,signal.step===2||pulse?.fed,ripening);
    if(tree.buds){
      const bud=tree.buds,at=shape.nodes[bud.source]?.at||path(shape.boughs[bud.side],.7);
      for(let j=-1;j<=1;j++){
        const tip=[at[0]+j*10,at[1]-13+Math.abs(j)*3];
        stroke(c,[at,tip],"#97b770",2);
        halo(c,...tip,10,R.colors[bud.energy]+"66");orb(c,...tip,4,R.colors[bud.energy]);
      }
    }
    if(tree.forest&&tree.lastPulseColors?.length){
      const colors=tree.lastPulseColors.map(id=>R.colors[id]),start=path(shape.trunk,.74);
      const end=path(shape.roots.at(-1),.86),u=motion?.event.stage===8&&motion.event.type==="seed"?motion.u:1;
      const land=Math.min(1,u/.42),sprout=Math.max(0,(u-.42)/.58);
      const px=start[0]+(end[0]-start[0])*land,py=start[1]+(end[1]-start[1])*land*land;
      halo(c,px,py,14,colors[0]+"66");orb(c,px,py,5,colors[0]);
      if(sprout){
        const [x,y]=end,h=64*sprout;
        stroke(c,[[x,y],[x-3,y-h*.43],[x+4,y-h]],"#cebb85",3);
        for(let j=0;j<6;j++){
          const side=j%2?1:-1,a=x+(j*.8),b=y-h*(.24+j*.13);
          c.save();c.translate(a,b);c.scale(sprout,sprout);c.rotate(side*.55);
          c.fillStyle=colors[j%colors.length];c.beginPath();c.ellipse(side*7,-4,9,3.7,-side*.42,0,Math.PI*2);c.fill();c.restore();
        }
      }
    }
    canvas.dataset.seedPods=Math.min(9,tree.seeds);
    bridgeMoth(c,shape,signal.moth,pulse,motion?.u||0,time);
  }
  function screenSeeds(canvas,tree,seed,rival){
    const form=formFor(seed,rival),shape=treeShape(tree,seed,rival,form);
    const {w,h,x,y,sx,sy}=camera(canvas,false,shape.height,shape.width,form,shape.frameWidth,shape.frameRise);
    return Array.from({length:Math.min(9,tree.seeds)},(_,i)=>{
      const {at,scale,dx,dy}=ArenaFlora.seedSite(shape,i,false);
      return [(x+(at[0]+dx)*sx)/w,(y+(at[1]+dy+15*scale)*sy)/h];
    });
  }
  window.ArenaArt={draw,screenMarks,screenGrafts,screenSeeds};
})();
