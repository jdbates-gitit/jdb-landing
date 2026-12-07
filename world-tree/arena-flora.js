(() => {
  "use strict";
  const {path,curve,stroke,orb}=TreeArt;
  const noise=n=>{const v=Math.sin(n*51.71+8.6)*7354.17;return v-Math.floor(v);};
  const tau=2*Math.PI;
  function leaf(c,x,y,dx,dy,w,shade,light){
    const length=Math.hypot(dx,dy)||1,nx=-dy*w/length,ny=dx*w/length;
    c.beginPath();c.moveTo(x,y);
    c.quadraticCurveTo(x+dx*.35+nx,y+dy*.35+ny,x+dx,y+dy);
    c.quadraticCurveTo(x+dx*.6-nx,y+dy*.6-ny,x,y);c.fillStyle=shade;c.fill();
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+dx*.39+nx*.35,y+dy*.39+ny*.35,x+dx,y+dy);
    c.quadraticCurveTo(x+dx*.36+nx,y+dy*.36+ny,x,y);c.fillStyle=light;c.fill();
  }
  // Fine roots divide again where the woody roots meet the ground.
  function rootBed(c,shape,form,seed,vigor,front){
    for(const [i,line] of shape.roots.entries()){
      const side=i%2?1:-1;
      for(let j=0;j<(front?5:9);j++){
        const n=seed+i*253+j*17,start=path(line,.25+.70*noise(n)),span=(10+noise(n+2)*30)*(1+vigor);
        if(front){
          const [x,y]=start;
          for(let k=0;k<5;k++){
            const dx=(noise(n+k*9)-.5)*14,dy=noise(n+k*4)*4;
            leaf(c,x+dx,y+dy,dx*.45,-2-noise(n+k)*6,1.4,"#435637",form.canopy[3]);
          }
        }else{
          const end=[start[0]+side*span,start[1]+2+noise(n+9)*13];
          const cord=curve(start,[start[0]+side*span*.53,start[1]-4],[end[0]-side*span*.15,end[1]+6],end);
          stroke(c,cord,form.bark==="silver"?"#767969":"#715a49",1.2+vigor*.7);
          for(let k=1;k<=3;k++){
            const a=path(cord,k*.24),b=[a[0]+side*(4+k*2),a[1]+(k%2?1:-1)*(3+k)];
            stroke(c,curve(a,[a[0]+side*4,a[1]],b,b),"#9d8970",.68);
          }
        }
      }
    }
  }
  const habits={
    willow:"catkin",weeping:"catkin",corkscrew:"curl",oak:"oak",liveoak:"oak",birch:"birch",
    maple:"keys",cedar:"cone",cypress:"cone",coral:"claw",wisteria:"raceme"
  };
  // Broad light-facing sprays read as a silhouette even at phone scale.
  // Painted into the same cached layer as the branch that carries them.
  // Trace both margins around a curved midrib. Lobes, serrations and taper are
  // painted at branch-cache time so they remain visible without extra animation work.
  function specimenLeaf(c,x,y,dx,dy,width,form,seed){
    const len=Math.hypot(dx,dy);if(len<1)return;
    c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx));
    const tones=form.canopy,lit=noise(seed),oak=form.leaf==="lobed"&&form.id!=="coral";
    const maple=form.id==="maple",birch=form.id==="birch";
    const blade=(t,side)=>{
      let breadth=Math.sin(Math.PI*t)**.85;
      if(oak)breadth*=.83+.23*Math.cos(t*Math.PI*7+side*.3);
      if(maple)breadth*=.50+.66*Math.max(0,1-Math.abs(t-.47)*6)+.52*Math.max(0,1-Math.abs(t-.23)*8);
      if(birch)breadth*=1.25-.5*t+(Math.floor(t*22)%2)*.14;
      return width*(.19*Math.sin(Math.PI*t)+side*breadth);
    };
    const wash=c.createLinearGradient(0,-width,0,width);
    wash.addColorStop(0,tones[lit>.55?4:3]);wash.addColorStop(.46,tones[2]);wash.addColorStop(1,tones[0]);
    c.beginPath();c.moveTo(0,0);
    for(let i=1;i<=22;i++)c.lineTo(len*i/22,blade(i/22,1));
    for(let i=21;i>=0;i--)c.lineTo(len*i/22,blade(i/22,-1));
    c.fillStyle=wash;c.fill();
    stroke(c,[[0,0],[len*.48,width*.18],[len*.92,0]],tones[3],.64);
    if(width>3)for(const side of [-1,1])for(let j=1;j<=3;j++){
      const t=j*.19;stroke(c,[[len*t,width*.15],[len*(t+.16),blade(t+.16,side)*.78]],tones[3]+"92",.47);
    }
    c.restore();
  }
  function branchFans(c,shape,form,seed,mature){
    const kind=habits[form.id],tones=form.canopy;
    // Layer the upper crown around the leader: airy tiers for cedar, hanging
    // racemes for wisteria, and broad shoulders on the deciduous trees.
    if(!form.art){
      const tiers=kind==="cone"?5:3;
      for(let k=0;k<tiers;k++)for(const side of [-1,1]){
        const base=path(shape.trunk,.62+k*.30/tiers),t=k/tiers,h=shape.height;
        const span=h*(1-t*.62)*(.18+.05*noise(seed+k)),droop=kind==="raceme"||kind==="catkin";
        const tip=[base[0]+side*span,base[1]-h*(kind==="cone"?.045:.12)];
        const twig=curve(base,[base[0]+side*span*.4,base[1]-h*.09],[tip[0]-side*span*.2,tip[1]-h*.05],tip);
        stroke(c,twig,tones[1],1.8+mature*2);
        for(let j=1;j<=3;j++){
          const join=path(twig,j/3),size=h*(.10+.025*j+.055*mature);
          foliageSpray(c,form.id,join,size,side*(droop?1.74:.52),side);
        }
      }
    }
    for(const [i,bough] of Object.values(shape.boughs).entries()){
      const side=i?1:-1,count=3+Math.floor(mature*3);
      for(let j=0;j<count;j++){
        const n=seed+i*71+j*19,at=path(bough,.22+j*.71/(count-1));
        const span=shape.height*(.10+.07*noise(n)),hang=kind==="catkin"||kind==="raceme";
        const tip=[at[0]+side*span,at[1]+span*(hang?.83:-.72)];
        const line=curve(at,[at[0]+side*span*.22,at[1]-span*.28],[tip[0],tip[1]-span*.29],tip);
        stroke(c,line,tones[1],2.2);stroke(c,line.slice(4),tones[3],.85);
        const needles=kind==="cone",points=needles?15:7;
        for(let k=1;k<=points;k++){
          const t=(k+noise(n+k)*.35)/(points+1),size=span*(.14+.25*Math.sin(t*Math.PI));
          for(const sign of [-1,1]){
            const [x,y]=path(line,Math.min(1,t+(sign>0?.32/points:0)));
            const dx=side*size*(.42+sign*.68),dy=size*(hang?.95:sign*.64-.35);
            const broad=kind==="claw"||kind==="oak"||kind==="birch"||kind==="keys";
            const pitch=.76+noise(n+k*3+sign)*.46;
            specimenLeaf(c,x,y,dx*pitch,dy+(hang?size*.20:0),size*(needles?.09:broad?.38:.15)*pitch,form,n+k+sign);
            if(needles)leaf(c,x,y,dx*.7,dy*.8-size*.26,size*.071,tones[1],tones[3]);
          }
          if(kind==="raceme"){const [x,y]=path(line,t);orb(c,x,y+size*.48,size*(.23+.14*(1-t)),k%2?"#bc92d6":"#e8c0ed");}
        }
        if(kind==="curl"||kind==="birch"){
          const tassel=curve(tip,[tip[0]+6,tip[1]+4],[tip[0]-8,tip[1]+11],[tip[0]-2,tip[1]+17]);
          stroke(c,tassel,kind==="birch"?"#d6b875":"#dfba6e",kind==="birch"?3.5:1.6);
        }
      }
    }
  }
  function bindBridge(c,line,key,seed,vigor){
    const vine=line.map(([x,y],i)=>{
      const t=i/(line.length-1),wave=Math.sin(t*Math.PI*10+seed)*Math.sin(t*Math.PI);
      return [x+wave*1.6,y+wave*(3+vigor*3)+1];
    });
    stroke(c,vine,"#4d6645",2.4);stroke(c,vine.slice(2,-2),"#9eaf65",.80);
    for(let i=1;i<11;i++){
      const n=seed+i*23,[x,y]=path(vine,i/12),sign=i%2?1:-1;
      leaf(c,x,y,sign*(5+noise(n)*6),-5-noise(n+2)*5,2.4,"#386f54","#9fbe78");
      if(i%4===0){
        const bud=curve([x,y],[x+2,y+4],[x+4,y+7],[x+5,y+6]);
        stroke(c,bud,"#798b52",1);orb(c,...path(bud,1),1.8,ArenaRules.colors[key]);
      }
    }
  }
  // Flowering shoots have a woody origin and rotate around their attachment.
  function shoots(c,shape,form,seed,vigor,time,compact){
    const kind=habits[form.id];if(!kind)return;
    const length=5.2+vigor*16;
    for(const [i,line] of Object.values(shape.boughs).entries()){
      const side=i?1:-1;
      for(let j=0;j<(compact?2:3);j++){
        const n=seed+i*97+j*37,at=path(line,.33+j*.24+noise(n)*.08);
        c.save();c.translate(...at);c.scale(side,1);
        c.scale(.65+vigor*.35,.65+vigor*.35);
        c.rotate((Math.sin(time*.74+i*.6)+.38*Math.sin(time*1.42+n))*(.028+.032*form.vine));
        const drop=["raceme","catkin","birch","keys"].includes(kind),dx=length*(.45+noise(n+5)*.4),dy=length*(drop?.8:-.7);
        const twig=curve([0,0],[dx*.33,-length*.32],[dx,dy*.42],[dx,dy]);
        stroke(c,twig,"#57513b",1.85);stroke(c,twig.slice(4,26),form.canopy[3],.78);
        for(let k=1;k<=3;k++){
          const [x,y]=path(twig,k*.24);
          leaf(c,x,y,(k%2?1:-1)*length*.42,drop?length*.32:-length*.31,kind==="oak"?3.4:1.9,form.canopy[1],form.canopy[4]);
        }
        if(kind==="claw"||kind==="keys"){
          for(const hand of [-1,1])leaf(c,dx,dy,hand*length*.41,(kind==="claw"?-1:1)*length*.59,4,
            kind==="claw"?"#ac2747":"#a94845",kind==="claw"?"#ff8551":"#ffb67c");
        }else if(kind==="curl"){
          const coil=Array.from({length:23},(_,k)=>{const t=k/22;return [dx+Math.sin(t*8)*4,dy-t*length*.6+Math.cos(t*8)*2-2];});
          stroke(c,coil,"#dbbb72",1.5);
        }else if(kind==="oak"){
          leaf(c,dx,dy,2,10,5,"#80603c","#c9a66b");orb(c,dx,dy,3.1,"#697455");
        }else{
          const tones=kind==="raceme"?["#77548d","#e0a8e9"]:kind==="cone"?["#884735","#e3a068"]:
            kind==="birch"?["#a27a3f","#eac679"]:["#838f66","#f2e5a7"];
          for(let k=0;k<9;k++){
            const x=dx+Math.sin(k*.32)*1.8,y=dy+k*length*.063,w=(1.5+Math.sin((k+1)*Math.PI/10)*2);
            leaf(c,x,y,(k%2?1:-1)*w,3.8,w*.65,tones[0],tones[1]);
          }
        }
        c.restore();
      }
    }
  }
  const pods=Array.from({length:9},(_,i)=>{
    const image=new Image();image.onload=()=>dispatchEvent(new Event("arena-art-ready"));image.src=seedFile(i);return image;
  });
  function seedFile(i){return "art/seed-pod-"+(i+1)+(i>=7?".svg":".webp");}
  function seedSite(shape,i,compact){
    const side=i%2?1:-1,line=shape.boughs[side<0?"west":"east"];
    const at=i===8?path(shape.trunk,.74):path(line,.25+Math.floor(i/2)*.20+(side>0?.035:0));
    const scale=(compact?1.13:1)*(.86+Math.min(1,shape.height/470)*.30);
    const dx=side*(10+(i%3)*2)*scale,dy=(20+Math.floor(i/2)%2*8)*scale;
    return {at,side,scale,dx,dy};
  }
  function seeds(c,tree,shape,compact,time,lit,unfurl){
    if(tree.offshoot){
      const [x,y]=path(shape.roots[0],.69),color=ArenaRules.colors[tree.offshoot];
      const fed=Math.min(1,(tree.offshootFed||0)/ArenaRules.offshootTarget(tree.offshoot));
      const h=31+fed*31+(tree.forest?12:0),sway=Math.sin(time*.9)*2;
      const shoot=curve([x,y],[x-8,y-h*.32],[x+6,y-h*.6],[x+sway,y-h]);
      stroke(c,shoot,"#4c5238",4);stroke(c,shoot,"#c0ad74",1.5);
      for(let k=0;k<4+Math.floor(fed*4);k++){
        const side=k%2?1:-1,[a,b]=path(shoot,.22+k*.085);
        leaf(c,a,b,side*(13-k*.7),-9,3.6,"#466c48",color);
      }
      const tip=path(shoot,1);
      if(lit||tree.forest)TreeArt.halo(c,...tip,12,color+"55");
      orb(c,...tip,2.8+fed*2,color);
    }
    for(let i=0;i<Math.min(9,tree.seeds);i++){
      const {at,side,scale,dx,dy}=seedSite(shape,i,compact);
      const u=i===tree.seeds-1?unfurl:1;
      c.save();c.translate(...at);c.scale(u,u);
      const stalk=[dx*.46,dy*.26];
      const spur=curve([0,0],[dx*.24,-1],[stalk[0],dy*.12],stalk);
      stroke(c,spur,"#5b5039",4.2*scale);stroke(c,spur.slice(3,25),"#baa276",1.3*scale);
      c.translate(...stalk);c.rotate(Math.sin(time*.78+i*1.67)*.055);c.translate(-stalk[0],-stalk[1]);
      const stem=curve(stalk,[dx*.77,dy*.36],[dx*1.1,dy*.65],[dx,dy]);
      stroke(c,stem,"#516144",2.7*scale);stroke(c,stem.slice(2,27),"#b9b87a",.95*scale);
      const [x,y]=path(stem,.55);leaf(c,x,y,side*8*scale,-6*scale,2.5*scale,"#3b6046","#a2b96b");
      // Paired sepals cup the pod where the stem joins its shell.
      for(const sign of [-1,1])leaf(c,dx,dy+2*scale,sign*(6+i*.35)*scale,-(5+i*.25)*scale,2.4*scale,"#385b49","#b1bd78");
      if(lit)TreeArt.halo(c,dx,dy+9*scale,22*scale,"#e8d68d66");
      const image=pods[i],size=31*scale;
      if(image.complete&&image.naturalWidth){
        const w=size*image.naturalWidth/image.naturalHeight;c.drawImage(image,dx-w/2,dy-.8*scale,w,size);
      }else leaf(c,dx,dy,0,size*.73,size*.32,"#734d34","#e3b96a");
      for(const sign of [-1,1])leaf(c,dx,dy-1.5*scale,sign*3.4*scale,3.6*scale,1.25*scale,"#607343","#9aa565");
      c.restore();
    }
  }
  function graftFile(key){return "art/graft-organ-"+key+".webp";}
  const foliage=new Map();
  function foliageFile(id){return "art/foliage-spray-"+id+".webp";}
  function foliageSpray(c,id,at,height,angle,side){
    let img=foliage.get(id);
    if(!img){
      img=new Image();img.onload=()=>dispatchEvent(new Event("arena-art-ready"));img.src=foliageFile(id);
      foliage.set(id,img);
    }
    if(!img.complete||!img.naturalWidth)return;
    const w=height*img.naturalWidth/img.naturalHeight;
    c.save();c.translate(...at);c.rotate(angle);c.scale(-side,1);
    c.drawImage(img,-w*.90,-height,w,height);c.restore();
  }
  const organs=Object.fromEntries([...ArenaRules.energies,"moss","bud"].map(key=>{
    const image=new Image();image.onload=()=>dispatchEvent(new Event("arena-art-ready"));image.src=graftFile(key);return [key,image];
  }));
  function graft(c,key,x,y,height,angle=0,widthScale=1){
    const image=organs[key];
    if(!image?.complete||!image.naturalWidth)return false;
    c.save();c.translate(x,y);c.rotate(angle);c.scale(widthScale,1);
    const width=height*image.naturalWidth/image.naturalHeight;
    c.drawImage(image,-width/2,-height,width,height);c.restore();return true;
  }
  function foot(c,shape,seed,mature,form){
    for(const [i,root] of shape.roots.entries()){
      const [x,y]=path(root,.19+noise(seed+i*37)*.48),size=9+mature*13+noise(seed+i)*5;
      graft(c,"moss",x,y+2,size,(i%2?1:-1)*.08,i%2?1:-1);
    }
    const low=path(shape.trunk,.018),h=12+mature*22;
    graft(c,"moss",low[0]+(form.spread-1)*4,low[1]+4,h,-.035);
  }
  window.ArenaFlora={branchFans,rootBed,shoots,seeds,seedFile,seedSite,graftFile,graft,foot,foliageFile,foliageSpray,bindBridge};
})();
