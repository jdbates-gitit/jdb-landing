(() => {
  "use strict";
  const {curve,stroke,orb,path,halo}=TreeArt;
  const R=ArenaRules;
  const tau=Math.PI*2;
  const colors=R.colors;
  const bright={earth:"#ffe3aa",soul:"#ffe6f7",light:"#fffbe0",wind:"#ddfff1",space:"#f3eaff",time:"#ffe6c7"};
  const clamp=n=>Math.min(1,Math.max(0,n));
  const random=n=>{const x=Math.sin(n*18.723+13.84)*47583.797;return x-Math.floor(x);};

  function spark(c,x,y,size,ink,turn=0,arms=4){
    c.save();c.translate(x,y);c.rotate(turn);c.beginPath();
    for(let i=0;i<arms*2;i++){
      const angle=i*Math.PI/arms,r=i%2?size*.27:size;
      (i?c.lineTo:c.moveTo).call(c,Math.cos(angle)*r,Math.sin(angle)*r);
    }
    c.closePath();c.fillStyle=ink;c.fill();c.restore();
  }
  function arc(c,at,rx,ry,tilt,start,length,color,width){
    c.beginPath();c.ellipse(...at,rx,ry,tilt,start,start+length);
    c.lineWidth=width;c.strokeStyle=color;c.stroke();
  }
  function trail(c,route,key,progress,amount,compact){
    const ink=colors[key];
    const p=clamp(progress),head=path(route,p),soft=compact?0:1;
    stroke(c,route,ink+"35",soft?11:5);
    stroke(c,route,ink+"ba",soft?2.1:1.8);
    const start=Math.max(0,p-.24),tail=route.slice(Math.floor(start*(route.length-1)),Math.max(2,Math.ceil(p*(route.length-1))+1));
    stroke(c,tail,bright[key]+"b9",2.4);
    const count=compact?3:Math.min(7,amount+3);
    for(let i=1;i<=count;i++){
      const [x,y]=path(route,clamp(p-i*.035));
      const swing=Math.sin(p*17+i*.76)*i*1.25;
      orb(c,x,y+(key==="wind"||key==="soul"?swing:0),Math.max(.8,3.2-i*.26),ink+"b8",soft?5:0);
    }
    const [x,y]=head,twist=progress*12;
    halo(c,x,y,soft?28:18,ink+"66");
    if(key==="earth"){
      spark(c,x,y,6.9,bright.earth,Math.PI/4,4);
      for(let i=0;i<3;i++)spark(c,x-9+i*8,y+3+Math.sin(twist+i)*6,2.6,ink,twist+i,4);
    }else if(key==="soul"){
      for(const side of [-1,1]){
        const angle=twist+side*Math.PI/2;
        orb(c,x+Math.cos(angle)*8*side,y+Math.sin(angle)*6*side,3.7,ink,soft?11:0);
        arc(c,head,11,7,.45*side,angle,1.8,bright.soul+"c8",1.15);
      }
      spark(c,x,y,5.2,bright.soul,twist*.4);
    }else if(key==="light"){
      spark(c,x,y,13,ink,twist);
      spark(c,x,y,7,bright.light,twist+Math.PI/4,6);
    }else if(key==="wind"){
      for(let i=0;i<2;i++){
        const q=y+(i-.5)*7;
        const wave=curve([x-20,q+3],[x-6,q-15],[x+7,q+12],[x+16,q-3]);
        stroke(c,wave,i?bright.wind+"eb":ink+"bc",i?1.4:3.1);
      }
    }else if(key==="space"){
      arc(c,head,12,5,-.51,twist,tau,ink+"df",1.6);
      arc(c,head,10,5,.55,twist,4.6,bright.space+"aa",1.1);
      spark(c,x,y,7,bright.space,twist*.7,5);
    }else{
      for(let i=0;i<3;i++){
        const radius=4+(twist*3+i*5)%16;
        arc(c,head,radius,radius*.68,.4,twist+i,4.7,ink+"b0",1.3);
      }
      spark(c,x,y,7.6,bright.time,Math.PI/4);
    }
  }
  function bloom(c,at,progress,key,amount,compact){
    if(progress<.70)return;
    const energy=colors[key],age=clamp((progress-.70)/.53),radius=11+age*(compact?30:58);
    c.save();c.globalAlpha*=1-age;
    halo(c,...at,radius,energy+"a0");
    arc(c,at,radius*.70,radius*.45,-.26,age*2,tau,energy+"b0",1.15);
    const motes=compact?4:Math.min(12,5+amount);
    for(let i=0;i<motes;i++){
      const angle=i*tau/motes+age*.47,y=Math.sin(angle)*radius*.64;
      spark(c,at[0]+Math.cos(angle)*radius,at[1]+y,2.1+amount*.29,bright[key],angle,key==="light"?6:4);
    }
    c.restore();
  }
  function driftingLife(c,at,extent,seed,time,mature,key,compact,wind=false){
    if(mature<.12)return;
    const count=compact?4:Math.round(9+mature*15);
    c.save();
    for(let i=0;i<count;i++){
      const a=random(seed+i*41),b=random(seed+i*53+8);
      const h=(b+time*(.021+a*.019))%1;
      const wave=Math.sin(time*(.56+a)+i)*extent*.075;
      const x=at[0]+(a-.5)*extent*(.57+h*.62)+wave,y=at[1]+(h-.24)*extent*.36;
      const size=1.3+a*2.5;
      c.globalAlpha=Math.sin(h*Math.PI)*(.22+mature*.48);
      if(wind&&i%3===0){
        const stream=curve([x-12,y+4],[x-4,y-8],[x+8,y+7],[x+14,y-2]);
        stroke(c,stream,colors.wind+"c8",1.25);
      }else if(i%3===0)spark(c,x,y,size*1.75,bright[key],time*.35+a,4);
      else orb(c,x,y,size,colors[key],compact?0:6);
    }
    c.restore();
  }
  function seedSong(c,at,tones,time,feeds,compact){
    const extent=(compact?13:17)+feeds*2;
    c.save();halo(c,...at,extent*2,colors[tones[0]]+"34");
    for(const [i,key] of tones.entries()){
      const side=i===1?-1:1,span=side*extent*(.6+i*.15);
      const stem=curve(at,[at[0]+span*.7,at[1]+4],[at[0]+span*1.15,at[1]-extent*.7],[at[0]+span*.72,at[1]-extent]);
      stroke(c,stem,"#66734c",1.6);stroke(c,stem.slice(4,25),colors[key]+"9e",.85);
      const tip=path(stem,1);orb(c,...tip,1.9,bright[key]);
      orb(c,...path(stem,(time*.22+i*.37)%1),1.4,bright[key]);
    }
    c.restore();
  }
  function awakening(c,shape,time,compact,progress){
    c.save();
    const lines=[shape.trunk,...Object.values(shape.boughs)];
    for(const [i,line] of lines.entries()){
      const key=i===0?"light":i===1?"soul":"wind",t=(time*.14+i*.33)%1;
      const filament=line.slice(2,Math.max(4,Math.floor(line.length*.92)));
      stroke(c,filament,colors[key]+"49",compact?1.4:2.4);
      for(let j=0;j<3;j++){
        const at=path(filament,(t+j/3)%1);
        halo(c,...at,7,colors[key]+"72");orb(c,...at,1.8,bright[key]);
      }
    }
    if(progress<1)bloom(c,shape.top,.70+progress*.49,"light",8,compact);
    c.restore();
  }
  window.ArenaEffects={trail,bloom,driftingLife,seedSong,awakening};
})();
