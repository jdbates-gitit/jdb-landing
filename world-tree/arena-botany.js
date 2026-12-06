(() => {
  "use strict";
  const R=ArenaRules;
  const tau=Math.PI*2;
  const clamp=n=>Math.min(1,Math.max(0,n));
  const smooth=n=>{const t=clamp(n);return t*t*(3-2*t);};
  const analyses=new WeakMap();

  // A graft may send several different energies in one firing. Keep its place in
  // the Pulse and its actual suppliers, including channel and bridge effects.
  function read(packets){
    if(!packets)return new Map();
    if(analyses.has(packets))return analyses.get(packets);
    const result=new Map();
    packets.forEach((packet,index)=>{
      let firing=result.get(packet.to);
      if(!firing){
        const layer=packet.from.reduce((level,id)=>Math.max(level,(result.get(id)?.layer??-1)+1),0);
        firing={index,layer,from:packet.from,outputs:{},channel:packet.channel,mothDelivery:packet.mothDelivery,
          linkedStars:packet.linkedStars,tempest:packet.tempest};
        result.set(packet.to,firing);
      }
      firing.outputs[packet.energy]=(firing.outputs[packet.energy]||0)+packet.amount;
    });
    const depth=Math.max(1,...Array.from(result.values(),item=>item.layer));
    for(const firing of result.values())firing.start=.74*firing.layer/depth;
    analyses.set(packets,result);
    return result;
  }
  function progress(firing,u){return (u-firing.start)/.21;}
  function aperture(firing,u){
    if(!firing)return 0;
    if(u===null)return .83;
    const age=progress(firing,u);
    return .17+.83*smooth((age-.19)/.68);
  }
  function feeders(tree,id,flow,edition){
    const firing=flow.get(id);
    if(!firing)return [];
    const entry=R.owned(tree,id),card=R.specialization(entry,edition)||R.graftCard(id,edition);
    const needs=Object.keys(card?.needs||{});
    const links=[];
    for(const source of firing.from){
      const produces=flow.get(source)?.outputs;
      if(!produces)continue;
      for(const energy of needs.filter(key=>produces[key])){
        if(!links.some(link=>link.energy===energy))links.push({source,energy});
      }
    }
    for(const route of [firing.channel,firing.mothDelivery]){
      if(route&&!links.some(link=>link.source===route.source&&link.energy===route.energy))
        links.push({source:route.source,energy:route.energy});
    }
    return links;
  }

  function oval(c,x,y,rx,ry,angle,color){
    c.beginPath();c.ellipse(x,y,rx,ry,angle,0,tau);c.fillStyle=color;c.fill();
  }
  const leaf=new Path2D("M0 0 Q-5 -3 -7 -15 Q-6 -25 1 -34 Q9 -22 8 -12 Q7 -3 0 0Z");
  const leafShade=new Path2D("M0 0 Q3 -12 1 -34 Q9 -22 8 -12 Q7 -3 0 0Z");
  const leafNerves=new Path2D("M0 -1 Q2 -15 1 -32 M.8 -9 Q-2 -11 -4 -16 M1 -15 Q5 -16 6 -20 M1 -20 L-2 -24");
  function blade(c,x,y,angle,width,length,base,shadow,vein,detail){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(width,length);
    c.fillStyle=base;c.fill(leaf);c.fillStyle=shadow;c.fill(leafShade);
    if(detail){c.strokeStyle=vein;c.lineWidth=1.08;c.stroke(leafNerves);}
    c.restore();
  }
  const ridge=new Path2D("M-20 6 Q-12 2 -9 -6 Q-6 -18 -1 -20 Q3 -12 3 -6 Q6 1 17 4 Q8 9 -1 6 Q-9 11 -20 6Z");
  const ridgeSeam=new Path2D("M-13 5 Q-5 1 -2 -14 M4 3 Q1 -1 0 -5");
  function earth(c,open,detail){
    for(let i=0;i<3;i++){
      c.save();c.translate((i-1)*11,3-Math.abs(i-1)*2);c.scale(.56+open*.22,.38+open*(i===1?.85:.55));
      c.fillStyle=i===1?"#a87442":"#745538";c.fill(ridge);
      c.strokeStyle=open>.5?"#d8bd80":"#a88a61";c.lineWidth=1.7;c.stroke(ridgeSeam);
      c.restore();
    }
    if(detail){oval(c,-12,3,4,2,-.24,"#93a65e");oval(c,-8,2,2.8,1.4,.17,"#bacc72");}
  }
  const petal=new Path2D("M0 1 C-8 -1 -14 -12 -9 -19 C-6 -23 -2 -22 1 -18 C5 -23 12 -22 12 -17 C14 -10 6 -1 0 1Z");
  const petalVein=new Path2D("M0 0 Q0 -6 -7 -16 M1 -1 Q5 -8 9 -14");
  function soul(c,open,detail){
    c.save();c.translate(0,-5);
    for(let i=0;i<5;i++){
      c.save();c.rotate((i-2)*(.11+open*.92));c.scale(.36+open*.47,.78+(i%2)*.19);
      c.fillStyle=open>.45?(i%2?"#ed90b4":"#bf598f"):(i%2?"#9d5674":"#815769");c.fill(petal);
      if(detail){c.strokeStyle="#ffe3cd99";c.lineWidth=1.15;c.stroke(petalVein);}
      c.restore();
    }
    if(open>.2){oval(c,0,0,4.6*open,3.5*open,0,"#ffcf90");oval(c,-1,-.6,1.5,1.4,0,"#fff4ba");}
    c.restore();
  }
  function light(c,open,detail){
    for(let i=-1;i<=1;i++){
      blade(c,0,0,i*(.12+.75*open)-.16,.33+.66*open,i===0?1.1:.72,
        open>.3?"#e7c746":"#7c844f",open>.3?"#9e963e":"#5f7450",open>.45?"#fff7a8":"#a1a873",detail);
    }
  }
  function wind(c,open,detail,time){
    const turn=Math.sin(time*1.4)*open*.12;
    c.save();c.rotate(.20+.18*open+turn);
    c.beginPath();c.moveTo(-4,2);c.quadraticCurveTo(2,-16,0,-33);c.lineWidth=1.6;c.strokeStyle="#6d9476";c.stroke();
    for(let i=0;i<4;i++)for(const side of [-1,1]){
      const length=(.53-i*.064)*(.66+open*.42);
      // A breeze rolls down the frond. Each leaflet narrows, then reveals
      // its silvery reverse. At rest the two faces are still distinguishable.
      const roll=Math.sin(time*1.9-i*.43+side*1.12)*open;
      const width=(.34+open*.16)*(.68+Math.abs(roll)*.40);
      blade(c,-2+i*.7,-4-i*7,side*(.14+open*.90)+roll*.13-.07,width,length,
        roll>.12?"#d4eada":open>.45?"#579b83":"#82ad95",roll>.12?"#93b7a4":"#548574","#e0f0ce",detail&&i<2);
    }
    c.restore();
  }
  const pod=new Path2D("M0 0 C-5 2 -11 10 -9 18 Q-8 24 0 31 Q10 24 11 14 Q10 6 0 0Z");
  const podRibs=new Path2D("M0 1 Q-6 15 0 30 M0 1 Q7 15 0 30");
  function fruit(c,x,y,scale,open,detail){
    c.save();c.translate(x,y);c.scale(scale*(.38+.62*open),scale);
    c.fillStyle=open>.45?"#a495dc":"#656886";c.fill(pod);
    c.strokeStyle=open>.45?"#e4d8ff":"#9da5ac";c.lineWidth=1.25;c.stroke(podRibs);
    if(detail&&open>.4){
      oval(c,-3.8,10,2.7,4,-.10,"#ede2ffad");
      oval(c,.7,21,1.2,1.5,.24,"#fff5e7");
    }
    c.restore();
  }
  function space(c,open,detail){
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(4,-15,13,-16);c.quadraticCurveTo(19,-14,17,-7);
    c.strokeStyle="#6d715b";c.lineWidth=2;c.stroke();
    fruit(c,17,-7,.85,open,detail);
    if(detail&&open>.45)fruit(c,4,-9,.46,open,detail);
  }
  function timeRings(c,open,detail){
    c.save();c.translate(1,-6);c.rotate(-.36);c.scale(.61+.39*open,.80+.20*open);
    oval(c,0,0,17.8,12.5,0,"#664a3b");oval(c,0,-1.7,15.6,10.3,0,open>.3?"#ba8351":"#91735b");
    const rings=detail?4:2;
    for(let i=0;i<rings;i++){
      const size=1-i/rings;
      c.beginPath();c.ellipse(-1,-1.8,13.8*size,8.7*size,.06*i,.25,detail?tau-.15:tau);
      c.strokeStyle=open>.3?(i%2?"#82583b":"#f5bf79"):"#ae9273";c.lineWidth=1.4;c.stroke();
    }
    c.beginPath();c.moveTo(1,-2);c.lineTo(9,-6);c.lineTo(10,-6);c.lineTo(14,-9);
    c.strokeStyle="#6c4f40";c.lineWidth=1.15;c.stroke();c.restore();
  }
  function loom(c,open,detail){
    c.save();c.translate(0,-3);
    for(let i=-2;i<=2;i++){
      blade(c,0,0,i*(.042+.48*open),.42+.32*open,.86+.28*(2-Math.abs(i)),
        open>.4?(i%2?"#aab7b0":"#c8c9c3"):"#6e897b",open>.4?"#748c86":"#576e68","#f9ecd7",detail);
    }
    if(open>.18){
      c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(8,-8,8,-13);
      c.lineWidth=1.5;c.strokeStyle="#e5dac7";c.stroke();
      fruit(c,8,-13,.84,open,detail);
    }
    c.restore();
  }
  const botanical={earth,soul,light,wind,space,time:timeRings};
  function paint(c,entry,at,radius,open,time,compact,edition,firing){
    const card=R.specialization(entry,edition)||R.graftCard(entry.id,edition);
    const keys=Object.keys(card.makes),side=at[0]<0?-1:1;
    c.save();c.translate(...at);c.scale(side*radius/18,radius/18);
    const starFlowers=entry.id==="falling"&&!R.specialization(entry,edition);
    const openHeight=28+open*16;
    const turn=Math.sin(time*.86+entry.id.length)*open*.043;
    if(!open&&ArenaFlora.graft(c,"bud",0,2,25,.07)){
      c.restore();return;
    }
    // Each shoot originates at its graft union. Multi-energy grafts fork there.
    if(!starFlowers&&entry.id!=="storm"&&entry.id!=="loom"&&ArenaFlora.graft(c,keys[0],0,2,openHeight,turn)){
      if(keys[1])ArenaFlora.graft(c,keys[1],0,1,openHeight*.64,turn-.68);
      if(card.wild||entry.path)ArenaFlora.graft(c,"bud",1,1,openHeight*.46,.68);
      c.restore();return;
    }
    if(keys.length>1&&!compact&&!starFlowers){
      c.save();c.translate(-11,0);c.rotate(-.42);c.scale(.56,.56);
      botanical[keys[1]](c,open,true,time);c.restore();
    }
    if(entry.id==="loom")loom(c,open,!compact);
    else if(starFlowers){
      // The charged pair of star flowers echoes the doubled Light and Wind.
      light(c,open,!compact);
      if(firing?.linkedStars){
        c.save();c.translate(-10,2);c.rotate(-.83);c.scale(.74,.74);light(c,open,!compact);c.restore();
      }
      c.save();c.translate(6,1);c.rotate(.77);c.scale(.57,.57);wind(c,open,!compact,time);c.restore();
    }else if(entry.id==="storm"){
      timeRings(c,open,!compact);
      if(firing?.tempest){
        c.save();c.translate(-9,0);c.rotate(-.83);c.scale(.64,.64);wind(c,open,!compact,time);c.restore();
        oval(c,-9,0,3.1,2,-.25,"#efbf86");
      }
    }else botanical[keys[0]](c,open,!compact,time);
    if(starFlowers||entry.id==="storm"||entry.id==="loom")
      ArenaFlora.graft(c,keys[0],0,1,openHeight*.79,turn+.38);
    c.restore();
  }
  window.ArenaBotany={read,progress,aperture,feeders,paint};
})();
