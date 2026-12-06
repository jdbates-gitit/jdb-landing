(() => {
  "use strict";
  const {curve,stroke,orb,wood,twig,spray,path,icon,halo}=TreeArt;
  const R=Grove;
  const colors=R.colors;
  const spring=["#2d694f","#599968","#85b774","#a0cb77","#d4d185"];
  const autumn=["#85574b","#af694f","#ca7951","#e09a58","#efd59a"];
  const variation=n=>Math.abs((Math.sin(n*12.9898+21.51)*43758.5453)%1);
  const art=Object.fromEntries(["spring","autumn"].map(season=>{
    const image=new Image();
    image.addEventListener("load",()=>window.dispatchEvent(new Event("grove-art-ready")));
    image.src="art/"+season+"-canopy.webp";
    return [season,image];
  }));
  const ease=t=>t*t*(3-2*t);
  function layout(p,rival,size,time,shape){
    const spread=Math.min(1,size/8);
    const morph=shape?variation(shape):0.5;
    const bend=(shape?variation(shape+83)>.5:!rival)?1:-1;
    const width=(.91+morph*.32)*(p.grown.includes("fern")?1.08:1);
    const breeze=Math.sin(time*1.34+(rival?1.7:0))*2.5;
    const base=[160+(morph-.5)*25,269];
    const center=[base[0]+bend*(9+15*spread)+breeze,221-(97+variation(shape+6)*21)*spread];
    const x=center[0],y=center[1];
    const crown=[x+bend*12,y-10];
    const positions={root:base,moth:[x+bend*(20+19*spread),y+49],
      sun:[x-bend*61*width,y+13],fern:[x+bend*67*width,y+12],sail:[x+bend*69*width,y-8],dawn:[x-bend*60*width,y-13],
      star:[x+bend*19,y-28],amber:[x-bend*21,y-47],
      veil:[x+bend*69*width,y+30],cloud:[x-bend*63*width,y+29],cap:[base[0]-bend*29,base[1]-8],
      prism:[x-bend*52*width,y-24],glass:[x+bend*42,y-37],echo:[x+bend*31,y+21]};
    if(shape)for(const id of Object.keys(positions)){
      if(id==="root"||id==="cap")continue;
      const offset=variation(shape+id.charCodeAt(0)*31)-.5;
      positions[id][1]+=offset*26*spread;
      positions[id][0]+=offset*12*spread;
    }
    return {base,center,crown,positions,bend,spread,breeze};
  }
  const graftIcon={moth:"moth",sun:"leaf",fern:"wind",sail:"wind",dawn:"flower",star:"star",amber:"ring"};
  const through=(a,b)=>curve(a,[a[0],a[1]-15],[b[0],b[1]+21],b);
  const mix=(a,b,f)=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];
  function leaf(c,x,y,len,angle,width,color){
    c.save();c.translate(x,y);c.rotate(angle);
    c.fillStyle=color;
    c.beginPath();c.moveTo(0,0);c.bezierCurveTo(len*.22,-width,len*.72,-width*.78,len,0);c.quadraticCurveTo(len*.45,width,0,0);c.fill();
    stroke(c,[[0,0],[len*.39,-.3],[len*.88,0]],"#fff9c78c",.43);
    c.restore();
  }
  function bark(c,trunk,spread){
    for(let j=0;j<11;j++){
      const lead=.1+variation(j*13)*.51,tail=Math.min(.94,lead+.09+variation(j+90)*.33);
      const side=(j%2?1:-1)*(3+variation(j+20)*5)*(1+spread*.5);
      const line=[];
      for(let k=0;k<=13;k++){
        const v=k/13,a=path(trunk,lead+(tail-lead)*v);
        line.push([a[0]+side*(1-lead)*(.66+.33*Math.sin(v*2.4+j*3)),a[1]+.3*Math.cos(j+v*6)]);
      }
      stroke(c,line,j%3?"#3020229c":"#e5be7994",j%3?.75:.85);
    }
    const a=path(trunk,.46);
    for(let j=0;j<3;j++){
      c.beginPath();c.ellipse(a[0]-2,a[1],(2.7-j*.74)*(1+spread*.3),4.8-j*1.16,.23,0,Math.PI*2);
      c.strokeStyle=j%2?"#c39c6a":"#44302c";c.lineWidth=.77;c.stroke();
    }
    for(let i=0;i<18;i++){
      const t=.035+i*.035,[x,y]=path(trunk,t),side=i%2?1:-1;
      const width=(4+spread*10)*(1-t),r=1.1+variation(i*9)*2.1;
      c.save();c.globalAlpha=.33+.2*variation(i*13);
      orb(c,x+side*width*.8,y,r,i%3?"#617957":"#a9a374");
      c.restore();
    }
  }
  function canopy(c,at,season,phase,width,time,growth=1){
    const artImage=art[season==="autumn"||season==="tidal"?"autumn":"spring"];
    if(!artImage.complete||!artImage.naturalWidth||width<8)return;
    const height=width*artImage.naturalHeight/artImage.naturalWidth;
    c.save();c.translate(...at);
    c.rotate(Math.sin(time*1.12+phase)*.034+Math.sin(phase)*.12);
    if(season==="frost")c.filter="saturate(.38) hue-rotate(47deg) brightness(1.29)";
    if(season==="moon")c.filter="saturate(.81) hue-rotate(67deg) brightness(.83)";
    if(season==="tidal")c.filter="saturate(.77) hue-rotate(-26deg)";
    c.scale(phase%2>1?-1:1,1);c.globalAlpha*=growth;
    c.drawImage(artImage,-width*.5,-height*.79,width,height);
    c.restore();
  }
  function tendrils(c,branch,seed,palette,breeze,spread){
    for(let i=0;i<5;i++){
      const a=path(branch,.22+i*.16),aim=path(branch,Math.min(1,.44+i*.15));
      const direction=Math.atan2(aim[1]-a[1],aim[0]-a[0])+(i%2?-.95:.72);
      const len=9+spread*16+variation(seed+i)*10;
      const tip=[a[0]+Math.cos(direction)*len+breeze*1.6,a[1]+Math.sin(direction)*len];
      const twig=through(a,tip);
      stroke(c,twig,"#a19470",.66);
      for(let j=1;j<=6;j++){
        const t=path(twig,j/6),a=direction+(j%2?-1:1)*(.7+variation(j+i)*.3)+breeze*.07;
        leaf(c,...t,4.5+spread*3.5+variation(j*11+i)*3,a,1.8+spread*1.65,palette[(j+i)%palette.length]);
      }
      if(i%2===0){
        orb(c,tip[0],tip[1],1.25,palette.at(-1),1);
        orb(c,tip[0]+.3,tip[1]-.8,.55,"#ffe6ae");
      }
    }
  }
  function undergrowth(c,base,spread,rival,time){
    const [x,y]=base;
    for(let i=0;i<32;i++){
      const dx=(variation(i*83+5)-.5)*(123+spread*69),dy=variation(i*31)*10-2;
      const h=3+variation(i*8)*9,bend=Math.sin(time*2+i*.8)*1.5;
      const a=[x+dx,y+dy],tip=[x+dx+bend+Math.sin(i)*2.1,y+dy-h];
      const color=rival?autumn[i%autumn.length]:spring[i%spring.length];
      stroke(c,[a,[a[0]+bend*.45,a[1]-h*.51],tip],color,.7);
      if(i%6===0){orb(c,...tip,1.2,rival?"#f7d3a1":"#e8b5d9",2);orb(c,tip[0]-.9,tip[1]+.4,.68,"#ffd6c2");}
    }
    for(const [dx,dy,sz] of [[-28,6,2.8],[29,10,3.7],[37,9,2.5]]){
      const a=[x+dx,y+dy];
      stroke(c,[a,[a[0]+.7,a[1]-sz*1.8]],"#f3ddac",.9);
      leaf(c,a[0]-sz,a[1]-sz*1.8,sz*2,0,sz*.75,rival?"#d187a7":"#dd9b6e");
    }
  }
  function air(c,w,h,t,rival,site){
    for(let i=0;i<29;i++){
      const x=(variation(i*59+1)*.97+.015)*w+7*Math.sin(t*.41+i);
      const y=(variation(i*113+2)*.82+.08)*h+8*Math.sin(t*.31+i*.68);
      const brightness=.3+.7*Math.pow((1+Math.cos(t*1.5+i*4))/2,2);
      c.save();c.globalAlpha=brightness*(i%5===0?.77:.37);
      orb(c,x,y,i%5===0?1.7:.72,site.tint,i%5===0?7:2);c.restore();
    }
    if(site.weather==="snow"){
      for(let i=0;i<22;i++){
        const f=(t*(.016+i%4*.005)+variation(i*47))%1;
        const x=w*variation(i*77)+Math.sin(t*.6+i)*10,y=h*f;
        c.save();c.globalAlpha=.36*Math.sin(f*Math.PI);orb(c,x,y,1.2+i%2*.4,"#e2f7ff",3);c.restore();
      }
    }
    for(let i=0;i<5;i++){
      const f=(t*.025+i*.229)%1,x=w*(.13+.73*f),y=h*(.24+variation(i*15)*.55)+Math.sin(t*1.6+i)*12;
      c.save();c.globalAlpha=.6*Math.sin(f*Math.PI);
      leaf(c,x,y,5+i%3,Math.sin(t*.63+i)*3,1.25,site.tint);
      c.restore();
    }
  }
  function atmosphericLight(c,w,h,time,site){
    if(site.weather==="mist"||site.weather==="tide"){
      for(let j=0;j<3;j++){
        const x=w*(.48+.16*Math.sin(time*.09+j*2)),y=h*(.55+.09*j);
        c.save();c.translate(x,y);c.scale(1,.14+j*.025);
        halo(c,0,0,w*(.39+j*.07),site.tint+(j===1?"24":"35"));c.restore();
      }
      return;
    }
    for(let j=0;j<4;j++){
      const origin=[w*(.62+j*.11),-h*.09],end=[w*(.17+j*.12),h*(.79+j*.018)];
      end[0]+=Math.sin(time*.31+j*1.5)*w*.035;
      const beam=c.createLinearGradient(...origin,...end);
      beam.addColorStop(0,site.tint+"24");beam.addColorStop(.4,site.tint+(j%2?"10":"1a"));beam.addColorStop(1,site.tint+"00");
      c.fillStyle=beam;c.beginPath();c.moveTo(...origin);c.lineTo(end[0]-w*.075,end[1]);c.lineTo(end[0]+w*.085,end[1]);c.closePath();c.fill();
    }
  }
  function groundShade(c,x,y,spread){
    c.save();c.translate(x,y+3);c.scale(1,.19);
    halo(c,0,0,47+spread*52,"#091011ac");c.restore();
  }
  function worldseed(c,x,y,stage,scale,time,lineage){
    const r=(7.3+stage*2.2)*scale;
    const hues=["#aee698","#8addf3","#cec0ff"];
    const hue=stage===2&&lineage!==undefined?["#c2ef9b","#c7beff","#ffcb8e"][lineage]:hues[stage];
    halo(c,x,y,r*2.3,hue+"66");
    const core=c.createRadialGradient(x-r*.36,y-r*.42,0,x,y,r);
    core.addColorStop(0,"#f5facf");core.addColorStop(.26,hue);core.addColorStop(.72,["#367a73","#3f7395","#59618e"][stage]);core.addColorStop(.9,"#1b4364");core.addColorStop(1,hue);
    orb(c,x,y,r,core);
    c.save();c.beginPath();c.arc(x,y,r*.96,0,Math.PI*2);c.clip();
    for(let i=0;i<4;i++){
      const start=[x-r-1,y-r*.4+i*r*.3],end=[x+r+1,y+r*.43+i*r*.19];
      const drift=Math.sin(time*.72+i)*r*.23;
      stroke(c,curve(start,[x-r*.4,y-r*.62+drift+i*2],[x+r*.23,y+r*.48-drift+i],end),i%2?hue+"a5":"#f9f7cca0",Math.max(.4,r*.09));
    }
    for(let i=0;i<8;i++){
      const dx=(variation(i*17+2)-.5)*r*1.6,dy=(variation(i*9+71)-.5)*r*1.7;
      orb(c,x+dx,y+dy,(i%3===0?.83:.45)*scale,"#fffdeb");
    }
    c.restore();
    c.beginPath();c.ellipse(x,y,r*1.33,r*.38,-.42,0,Math.PI);
    c.strokeStyle=hue+"c4";c.lineWidth=stage===2?1.1:.61;c.stroke();
    orb(c,x-r*.37,y-r*.49,1.1*scale,"#fffbe0",3);
  }
  function graftDetail(c,id,x,y,size,time,charged){
    c.save();c.translate(x,y);c.scale(size/17,size/17);
    if(id==="sun"||id==="dawn"){
      const petals=id==="sun"?8:6;
      for(let i=0;i<petals;i++){
        const a=i*Math.PI*2/petals+Math.sin(time)*.09;
        leaf(c,0,0,11+(i%2)*3,a,3.25,id==="sun"?(i%2?"#ffd984":"#eab760"):(i%2?"#ffdfe5":"#d68cba"));
      }
      orb(c,0,0,3.0,id==="sun"?"#fff5af":"#ffd095",5);
      for(let j=0;j<6;j++)orb(c,Math.cos(j*1.05)*2,Math.sin(j*1.05)*2,.48,"#ac7347");
    }else if(id==="star"){
      for(let ring=0;ring<2;ring++){
        c.beginPath();c.ellipse(0,0,12-ring*2.4,8+ring,Math.sin(time*.28)*.35+ring*.87,0,Math.PI*2);
        c.strokeStyle=ring?"#cd9ff2a1":"#b1c5ffaa";c.lineWidth=.75;c.stroke();
      }
      for(let j=0;j<3;j++){
        const a=time*.9+j*2.094;
        orb(c,Math.cos(a)*13,Math.sin(a)*9,1.25,"#e0d3ff",4);
      }
      orb(c,0,0,2,"#e6e4ff",9);
    }else if(id==="amber"){
      const g=c.createRadialGradient(-2,-4,0,0,0,9);
      g.addColorStop(0,charged?"#fff0b0":"#d69c66");g.addColorStop(.53,"#c5784a");g.addColorStop(1,"#663648");
      orb(c,0,0,6,g);
      c.beginPath();c.ellipse(0,0,6,11,.39,0,Math.PI*2);c.strokeStyle="#ffda90";c.lineWidth=.9;c.stroke();
      if(charged)orb(c,0,0,2.25+.5*Math.sin(time*3),"#ffd6a1",12);
    }else if(id==="fern"||id==="sail"){
      for(let j=0;j<2;j++){
        const y=4+j*3;
        stroke(c,curve([-13,y],[-4,y-6],[4,y+4],[15+2*Math.sin(time*1.3+j),y-5]),"#b1f6dbad",.76);
      }
    }else if(id==="veil"){
      for(let i=0;i<4;i++){
        const x=(i-1.5)*5,y=4+Math.sin(time*1.8+i)*2;
        stroke(c,[[0,-6],[x,y]],"#e3c27e",.75);
        leaf(c,x,y,8,Math.PI/2,3.4,i%2?"#ffd58c":"#dcb070");
        orb(c,x,y+5,1,"#fff5bd",5);
      }
    }else if(id==="cloud"||id==="echo"){
      for(let j=6;j>=0;j--){
        const a=-Math.PI+(j/6)*Math.PI;
        leaf(c,0,4,14-(j%2)*3,a,3.6,id==="cloud"?(j%2?"#f5e7d8":"#c9d8ef"):(j%2?"#bca3f3":"#e5c2f1"));
      }
      orb(c,0,3,2,id==="cloud"?"#ffffd7":"#e5aeff",6);
    }else if(id==="cap"){
      for(const [x,h,r] of [[-5,7,4],[2,11,5],[7,5,3]]){
        stroke(c,[[x,4],[x,h*-1]],"#e6d0a5",1.2);
        leaf(c,x-r,-h,2*r,0,r*.81,"#bf8cca");
        orb(c,x-1,-h-1,1.1,"#ffd4dd",2);
      }
    }else if(id==="prism"){
      for(let i=0;i<3;i++){
        const a=-1.57+i*2.1+.15*Math.sin(time);
        leaf(c,0,0,15,a,3.8,["#d1b8f7","#a9f9e1","#f4bded"][i]);
      }
      orb(c,0,0,2.5,"#ffe8fe",8);
    }else if(id==="glass"){
      const points=[[-7,-9],[7,-9],[2,-3],[-2,3],[-7,9],[7,9],[2,3],[-2,-3],[-7,-9]];
      stroke(c,points,"#ffbc9d",1.3);
      orb(c,1,Math.sin(time*3)*6,1.15,"#fff0b3",5);
    }
    c.restore();
  }
  function pulseDetail(c,energy,at,dest,f,amount){
    const [x,y]=at,[dx,dy]=dest,color=colors[energy];
    c.save();c.globalAlpha=.35+.65*Math.sin(f*Math.PI);
    if(energy==="wind"){
      for(let i=0;i<3;i++){
        const n=i*4;
        stroke(c,curve([x-13,y+n],[x-11,y-7+n],[x+4,y+5+n],[x+10,y-4+n]),"#ceffe3d2",.7+i*.14);
      }
    }else if(energy==="earth"){
      for(let i=0;i<6;i++){
        const a=i*1.04,r=5+f*9;
        orb(c,x+Math.cos(a)*r,y+Math.sin(a)*r*.56,1.2,color,2);
      }
    }else if(energy==="light"||energy==="space"){
      const arms=energy==="light"?9:4;
      for(let i=0;i<arms;i++){
        const a=i*Math.PI*2/arms+f*.5;
        const len=(energy==="space"&&i%2?4:10)*(1+.5*Math.sin(f*3));
        stroke(c,[[x+Math.cos(a)*3,y+Math.sin(a)*3],[x+Math.cos(a)*len,y+Math.sin(a)*len]],color,.85);
      }
    }else if(energy==="soul"){
      for(let i=0;i<2;i++){
        const side=i?1:-1;
        leaf(c,x,y,8+2*Math.sin(f*18),side>0?-.5:-2.63,3.3,color);
      }
    }else{
      for(let i=0;i<3;i++){
        c.beginPath();c.ellipse(x,y,4+i*2.8,3+i*1.8,f*2-1,0,Math.PI*2);
        c.strokeStyle=color;c.lineWidth=.72;c.stroke();
      }
    }
    if(f>.69){
      const rise=(f-.69)/.31;
      c.globalAlpha=ease(Math.min(1,rise*2.8))*(1-rise*.56);
      c.font="bold 14px Georgia";c.textAlign="center";c.textBaseline="bottom";
      c.lineJoin="round";c.lineWidth=3;c.strokeStyle="#172623";c.fillStyle=color;
      const value=amount?"+"+amount:"";
      c.strokeText(value,dx,dy-13-rise*9);c.fillText(value,dx,dy-13-rise*9);
    }
    if(f>.56)groveEmblem(c,energy,x,y,19+3*Math.sin(f*Math.PI));
    c.restore();
  }
  function celebrate(c,at,stage,f){
    const colors=["#c9ed9f","#a6effc","#efd8ff"];
    const color=colors[stage];
    for(let i=0;i<18;i++){
      const a=i*2.4,r=(.3+variation(i)*.7)*(10+f*53),lift=f*f*19;
      const x=at[0]+Math.cos(a)*r,y=at[1]+Math.sin(a)*r*.82-lift;
      c.save();c.globalAlpha=Math.sin(Math.PI*f)*(.5+.5*variation(i+18));
      leaf(c,x,y,3+variation(i*9)*5,a+f*3,1.5,color);orb(c,x,y,1.1,color,5);
      c.restore();
    }
  }
  function draw(canvas,p,rival,progress=null,time=0,site=R.sites[rival?1:0]){
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    const dpr=Math.min(2,devicePixelRatio||1),pw=Math.round(w*dpr),ph=Math.round(h*dpr);
    if(canvas.width!==pw||canvas.height!==ph){canvas.width=pw;canvas.height=ph;}
    const c=canvas.getContext("2d");
    c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);
    atmosphericLight(c,w,h,time,site);air(c,w,h,time,rival,site);
    const grown=p.grown.length+p.seeds;
    const growth=progress&&!progress.packets?1-Math.pow(1-progress.u,3):1;
    const size=progress&&!progress.packets?progress.count+(grown-progress.count)*growth:grown;
    const scale=Math.min(w/300,h/324),L=layout(p,rival,size,time,site.shape),{base,center,crown,positions,bend,spread,breeze}=L;
    c.translate(w/2,h*.81);c.scale(scale,scale);c.translate(-160,-269);c.lineCap="round";c.lineJoin="round";
    const trunk=curve(base,[base[0]-bend*(13+spread*6),237],[center[0]+bend*16,center[1]+19],crown);
    const season=site.season;
    const palette=season==="autumn"||season==="tidal"?autumn:season==="frost"?["#3f797f","#5fa6a1","#a4d7c6","#cce8e3","#e4eff4"]:
      season==="moon"?["#315970","#5778a2","#879bcc","#acb7ea","#d5dafa"]:spring;
    const routes={};
    const seedAnchors=[];
    groundShade(c,...base,spread);
    halo(c,...center,68,rival?"#a67db135":"#8aba7f38");
    for(let i=0;i<6;i++){
      const d=i%2?1:-1,len=13+i*4+spread*27;
      wood(c,curve(base,[base[0]+d*5,270],[base[0]+d*len*.7,276],[base[0]+d*len,275+i]),2+spread*1.6,.2,i);
    }
    if(p.scar==="nursery")halo(c,...base,32,"#dda37956");
    wood(c,trunk,4+spread*12,1,3);bark(c,trunk,spread);
    for(let j=0;j<3;j++)twig(c,path(trunk,.48+j*.16),j%2?1:-1,j+41,.85);
    if(spread>.25){
      spray(c,path(trunk,.83),bend>0?-.8:-2.3,13+spread*28,88,palette);
      spray(c,path(trunk,.94),bend>0?-2.1:-1.02,12+spread*22,148,palette);
    }
    if(spread>.27){
      const bloom=ease(Math.min(1,(spread-.27)*4));
      canopy(c,[crown[0]-15*bend,crown[1]+6],season,1,64+spread*60,time,bloom*.91);
      canopy(c,[crown[0]+20*bend,crown[1]+18],season,2.66,42+spread*60,time,bloom*.84);
    }
    for(const id of p.grown.filter(id=>id!=="root")){
      const t=id==="cap"?.07:id==="moth"?.54:id==="star"||id==="amber"||id==="glass"?.94:.80;
      const anchor=path(trunk,t);
      const at=id===progress?.id?mix(anchor,positions[id],growth):positions[id];
      const branch=through(anchor,at);
      routes[id]={branch, at:t};
      c.save();
      if(id===progress?.id)c.globalAlpha=growth;
      wood(c,branch,2.4+spread*2,.4,t*9);
      if(id!=="cap"&&(id!=="moth"||spread>.48)){
        const b=path(branch,.77);
        canopy(c,[b[0],b[1]+13],season,at[0]>160?2.4:3.1,(48+spread*43)*(id==="moth"?.54:1),time,.82);
      }
      tendrils(c,branch,t*100,palette,breeze,spread);
      halo(c,...at,17,colors[R.grafts[id].energy]+"35");
      const size=(13+spread*5)*(id===progress?.id?Math.max(.1,growth):1);
      if(id==="fern"||id==="sail"||id==="moth")icon(c,graftIcon[id],...at,size,time*1.35);
      graftDetail(c,id,...at,size,time,p.charged);
      c.restore();
    }
    for(let j=0;j<p.seeds;j++){
      const a=path(trunk,.54+j*.134),x=a[0]+(j%2?1:-1)*20+Math.sin(time*1.7+j)*2,y=a[1]+9;
      seedAnchors.push([x,y]);
      const blooming=j===p.seeds-1&&progress?.id==="seed";
      c.save();if(blooming)c.globalAlpha=growth;
      stroke(c,curve(a,[a[0],a[1]+8],[x,y-10],[x,y]),"#c9ac77",1.1);
      worldseed(c,x,y,j,blooming?.32+growth*.68:1,time,site.lineage);c.restore();
    }
    undergrowth(c,base,spread,rival,time);
    if(progress?.packets){
      const {packets,u}=progress;
      packets.forEach((packet,i)=>{
        const f=u*packets.length-i;if(f<0||f>1)return;
        const destination=positions[packet.to];
        const sources=Array.isArray(packet.from)?packet.from:[packet.from];
        for(const source of sources){
          const start=source?positions[source]:[destination[0],destination[1]+30];
          const trunkSpan=(a,b)=>{
            const range=trunk.slice(Math.round(Math.min(a,b)*30),Math.round(Math.max(a,b)*30)+1);
            return a>b?range.reverse():range;
          };
          const incoming=source==="root"?{branch:[base],at:0}:routes[source],outgoing=routes[packet.to];
          const route=incoming&&outgoing?[...incoming.branch.slice().reverse(),...trunkSpan(incoming.at,outgoing.at),...outgoing.branch]:through(start,destination);
          const color=colors[packet.energy];
          stroke(c,route,color+"52",3.5);stroke(c,route,color+"a2",1.2);
          for(let j=3;j>=0;j--){
            const at=path(route,Math.max(0,f-j*.095));
            orb(c,...at,j?1.7:3.7,j?color+"b0":color,j?2:11);
          }
          pulseDetail(c,packet.energy,path(route,f),destination,f,packet.amount);
        }
        halo(c,...destination,22,colors[packet.energy]+"68");
      });
    }else if(progress){
      const at=progress.id==="seed"?seedAnchors.at(-1):positions[progress.id]||crown;
      c.save();c.globalAlpha=1-progress.u;
      halo(c,...at,42*(.5+progress.u),colors[R.grafts[progress.id]?.energy||"light"]+"65");c.restore();
      if(progress.id==="seed")celebrate(c,at,progress.seed,progress.u);
    }
  }
  function makeThumbnails(){
    for(const [id,graft] of Object.entries(R.grafts)){
      const canvas=document.createElement("canvas");
      canvas.width=112;canvas.height=112;
      const c=canvas.getContext("2d");
      c.translate(56,57);c.scale(1.6,1.6);c.lineCap="round";c.lineJoin="round";
      halo(c,0,-3,32,R.colors[graft.energy]+"66");
      const stem=curve([-18,21],[-3,19],[0,7],[0,-1]);
      stroke(c,stem,"#c5ab7e",1.6);
      leaf(c,-9,17,15,-2.15,4,"#8eba8c");
      leaf(c,-4,11,13,-.39,3.8,"#608e78");
      if(id==="root")groveEmblem(c,"earth",2,-3,41);
      else if(id==="moth"||id==="sail"||id==="fern")icon(c,graftIcon[id],0,-6,23,.5);
      graftDetail(c,id,0,-6,24,0,true);
      document.documentElement.style.setProperty("--graft-"+id,'url("'+canvas.toDataURL()+'")');
    }
  }
  function paintPulseMedallion(){
    const canvas=document.createElement("canvas");
    canvas.width=224;canvas.height=224;
    const c=canvas.getContext("2d");
    c.translate(112,114);c.scale(2,2);c.lineCap="round";c.lineJoin="round";
    halo(c,0,0,54,"#c4edaf83");
    for(let i=0;i<21;i++){
      const a=i*Math.PI*2/21,r=36+variation(i*11+2)*12;
      orb(c,Math.cos(a)*r,Math.sin(a)*r,i%4?.75:1.5,i%3?"#e1ffc5":"#ffdc93",4);
    }
    const trunk=curve([0,25],[-11,16],[8,5],[0,-21]);
    wood(c,trunk,5,.95,9);
    for(const side of [-1,1]){
      const root=curve([0,21],[side*8,22],[side*17,29],[side*31,24]);
      wood(c,root,1.9,.3,side);
      stroke(c,root,"#e8b677",.8);
      for(let i=0;i<3;i++){
        const start=path(trunk,.41+i*.17),end=[side*(31-i*5),2-i*10];
        const twig=curve(start,[side*7,start[1]-2],[side*19,end[1]+5],end);
        wood(c,twig,1.6,.35,i+side);
        for(let j=0;j<6;j++){
          const at=path(twig,.31+.12*j);
          const angle=side===1?-.32-j%2*.72:-2.82+j%2*.72;
          leaf(c,...at,7+j%3*2,angle,2.4,spring[(j+i)%spring.length]);
        }
      }
    }
    stroke(c,trunk,"#e5f5aa",1.3);
    orb(c,-1,-20,2.5,"#fcffca",9);
    document.documentElement.style.setProperty("--pulse-art",'url("'+canvas.toDataURL()+'")');
  }
  makeThumbnails();
  paintPulseMedallion();
  window.drawGrove=draw;
})();
