(() => {
  "use strict";
  const {path,curve,stroke}=TreeArt;
  const random=n=>{const x=Math.sin(n*93.72+17.35)*9371.32;return x-Math.floor(x);};
  // Proportions of each primary limb in units of tree height.
  const profiles={
    cypress:{join:.25,reach:.43,tip:.31,rise:.13,arch:.06,girth:1.08},
    liveoak:{join:.17,reach:1.06,tip:.59,rise:.48,arch:-.16,girth:1.56},
    weeping:{join:.31,reach:.77,tip:.62,rise:.50,arch:.38,girth:1.10},
    corkscrew:{join:.19,reach:.42,tip:.83,rise:.12,arch:-.09,girth:.72},
    coral:{join:.23,reach:.69,tip:.84,rise:.16,arch:-.30,girth:1.28}
  };
  function undulate(line,height,seed){
    return line.map(([x,y],i)=>{
      const t=i/(line.length-1),wave=Math.sin(Math.PI*t);
      return [x+wave*height*Math.sin(t*11+seed)*.064,y+wave*height*Math.sin(t*8+seed)*.028];
    });
  }
  function bough(form,trunk,height,side,reach,seed){
    const p=profiles[form.id],origin=path(trunk,p.join+(side+1)*.032);
    const span=side*p.reach*(height*.74+reach*.30),jitter=.92+random(seed+side)*.14;
    const tip=[origin[0]+span,-p.tip*height*jitter];
    const line=curve(origin,[origin[0]+span*.31,origin[1]-height*p.rise],
      [tip[0]-span*.24,tip[1]-height*p.arch],tip);
    return form.id==="corkscrew"?undulate(line,height,seed%31+side):line;
  }
  function leaf(c,x,y,dx,dy,width,color){
    const len=Math.hypot(dx,dy)||1,nx=-dy/len*width,ny=dx/len*width;
    c.fillStyle=color;c.beginPath();c.moveTo(x,y);
    c.quadraticCurveTo(x+dx*.46+nx,y+dy*.46+ny,x+dx,y+dy);
    c.quadraticCurveTo(x+dx*.54-nx,y+dy*.54-ny,x,y);c.fill();
    if(width>2){
      // One leaf face catches skylight; the narrow return stays in shade.
      c.beginPath();c.moveTo(x,y);
      c.quadraticCurveTo(x+dx*.47+nx*.78,y+dy*.47+ny*.78,x+dx,y+dy);
      c.quadraticCurveTo(x+dx*.46+nx*.12,y+dy*.46+ny*.12,x,y);
      c.fillStyle="#f2ebbf31";c.fill();
    }
  }
  // Each tile is a connected botanical spray. Reuse a small, deterministic atlas
  // while the tree grows so a phone does not repaint thousands of leaves per frame.
  const tiles=new Map();
  function herbarium(id,variant){
    const key=id+variant;if(tiles.has(key))return tiles.get(key);
    const tile=document.createElement("canvas");tile.width=200;tile.height=240;
    const c=tile.getContext("2d");c.lineCap="round";
    const noise=i=>random(variant*701+i);
    if(id==="weeping"){
      const palette=["#23493e","#428061","#749c52","#a7c768","#d9e99d"];
      for(let i=0;i<23;i++){
        const depth=i/23,dx=(noise(i*7)-.50)*135,len=82+noise(i+60)*143;
        const stem=curve([100,10],[100+dx,4],[100+dx*1.16,100],[100+dx*.96+13,len]);
        stroke(c,stem,palette[Math.floor(depth*3)],1.15);
        for(let j=2;j<28;j++){
          const [x,y]=path(stem,j/29),flip=j%2?1:-1;
          leaf(c,x,y,flip*(2+noise(i*37+j)*6),6+noise(i*19+j)*12,2.3,palette[Math.min(4,Math.floor(depth*2.4+noise(j+i)*2))]);
          if(depth>.58&&j%5===0)stroke(c,[[x,y],[x+flip*2.8,y+5.2]],"#d6e8aeaa",.77);
        }
        if(i%5===0){
          const [x,y]=path(stem,.92);leaf(c,x,y,1.2,6,1.65,"#e7d8a3");
        }
      }
    }else if(id==="cypress"){
      const tones=["#613729","#844630","#a45c37","#d78240","#ed9d52","#f6be76"];
      for(let k=0;k<65;k++){
        const dx=(noise(k+90)-.5)*177,dy=-16-noise(k+2)*72,join=[100+dx*.35,130+dy*.18];
        stroke(c,[[100,139],join,[100+dx,128+dy]],tones[k%3],1.25);
        for(let j=1;j<=15;j++){
          const t=j/16,x=join[0]+dx*.65*t,y=join[1]+dy*.82*t;
          const span=(.26+Math.sin(Math.PI*t))*(3+noise(k+901)*4);
          for(const sign of [-1,1])leaf(c,x,y,dx*.055+sign*span,dy*.066+sign*span*.21,1.05,tones[(k%3)+(j%3)]);
        }
      }
    }else if(id==="liveoak"){
      const tones=["#233e38","#305647","#426a4b","#57815a","#76955d","#a0b77a","#bdc88d"];
      for(let i=0;i<32;i++){
        const a=noise(i+36)*Math.PI*2,r=Math.sqrt(noise(i+64)),x=100+Math.cos(a)*r*66,y=115+Math.sin(a)*r*42;
        stroke(c,[[100,145],[x*.53+47,y+16],[x,y]],"#575a3f",2);
        for(let k=0;k<13;k++){
          const turn=noise(i*11+k)*Math.PI*2,dx=Math.cos(turn)*17,dy=Math.sin(turn)*12;
          leaf(c,x+dx*.37,y+dy*.36,dx,dy,3.7+noise(k+i)*2.8,tones[(k+i)%3]);
        }
        for(let j=0;j<24;j++){
          const n=i*47+j,px=x+(noise(n+370)-.5)*40,py=y+(noise(n+520)-.5)*20;
          const light=Math.min(6,Math.max(0,Math.floor(2+(y-py)*.16+noise(n)*3)));
          leaf(c,px,py,3+noise(n+131)*9,3-noise(n+735)*10,2.8,tones[light]);
        }
      }
    }else if(id==="coral"){
      const red=["#901f36","#bc2638","#e23937","#fa5538","#ff8953","#ffc086"];
      // Trifoliate leaf fans frame the scarlet flower spikes.
      for(let j=0;j<7;j++){
        const side=j%2?1:-1,x=100+side*(14+noise(j+3)*55),y=126-noise(j+76)*59;
        stroke(c,[[100,145],[100+side*14,131],[x,y]],"#526847",2.1);
        for(const angle of [-.9,0,.9]){
          const a=-1.45+side*.5+angle,dx=Math.cos(a)*26,dy=Math.sin(a)*26;
          leaf(c,x,y,dx,dy,12,["#296548","#45905b","#85aa62"][j%3]);
          stroke(c,[[x,y],[x+dx*.84,y+dy*.84]],"#b0cb8099",1.15);
        }
      }
      for(let j=0;j<3;j++){
        const x=57+j*38,y=114+noise(j+11)*26;
        stroke(c,[[100,150],[x,y+1],[x+8,y-34]],"#714938",2.5);
        if(j%2===0)for(const side of [-1,1])leaf(c,x,y,side*22,8,7,"#468066");
        for(let i=0;i<13;i++){
          const flip=i%2?1:-1,bx=x+i*.65,by=y-i*2.9,h=17+noise(i+j*17)*19;
          c.beginPath();c.moveTo(bx,by);c.bezierCurveTo(bx+flip*18,by-h*.30,bx+flip*14,by-h*.9,bx+flip*8,by-h);
          c.quadraticCurveTo(bx+flip*8,by-h*.41,bx,by);c.fillStyle=red[(i+j)%5];c.fill();
          stroke(c,[[bx+flip*2,by-3],[bx+flip*9,by-h*.75]],red[4+i%2],.9);
        }
      }
    }else{
      const tones=["#94703f","#b08d4b","#d5ac59","#e4c47a"];
      for(let j=0;j<5;j++){
        const dx=(j-2)*32,phase=noise(j+27)*4;
        const line=Array.from({length:41},(_,i)=>{
          const t=i/40,amp=Math.sin(t*Math.PI*.92)*14;
          return [100+dx*t+Math.sin(t*11+phase)*amp,150-t*(68+noise(j+71)*50)+Math.cos(t*11+phase)*amp*.66];
        });
        stroke(c,line,tones[j%4],2.2);for(let n=8;n<40;n+=5){
          const [x,y]=line[n];leaf(c,x,y,(n%2?1:-1)*8,-7,2.8,n%2?"#93b386":"#b3c38a");
          if(n===33)leaf(c,x,y,1,10,3.9,"#f2d995");
        }
      }
    }
    tiles.set(key,tile);return tile;
  }
  function cluster(c,id,at,size,seed,tilt=0){
    const tile=herbarium(id,Math.floor(random(seed)*6));
    c.save();c.translate(...at);c.rotate(tilt);
    const unit=size/150;c.scale(unit,unit);c.drawImage(tile,-100,id==="weeping"?-10:-145);c.restore();
    const face=random(seed+47);
    if(face>.40){
      const tiltLeaf=id==="weeping"?.12:id==="cypress"?.88:.56;
      const facing=face>.72?-1:1;
      ArenaFlora.foliageSpray(c,id,at,size*(id==="weeping"?.44:.67),tilt+facing*tiltLeaf,facing);
    }
  }
  function crown(c,shape,form,seed,vigor,limb){
    const id=form.id,h=shape.height,p=profiles[id],details=[];
    const add=(line,thickness,n)=>{limb(line,thickness,.45,n);};
    const spray=(at,size,n,tilt)=>details.push([at,size,n,tilt]);
    for(const [i,line] of Object.values(shape.boughs).entries())add(line,(4+vigor*19)*p.girth,seed+i*47);
    // Grafts, bridges and fruit use the same bough curves as the visible wood.
    for(const f of shape.forks){
      if(["canopy","upper","fruiting"].includes(f.region))add(f.line,1+vigor*3,f.seed);
    }
    if(id==="cypress"){
      const levels=5+Math.floor(vigor*9);
      for(let j=0;j<levels;j++)for(const side of [-1,1]){
        const n=seed+39*j+side,t=.16+j*.80/(levels-1)+(random(n+81)-.5)*.043,start=path(shape.trunk,t);
        const span=side*h*(1-t)*(.37+random(n)*.24);
        const end=[start[0]+span,start[1]+h*(.075-random(n+1)*.045)];
        const line=curve(start,[start[0]+span*.36,start[1]-h*.047],[end[0]-span*.20,end[1]-h*.044],end);
        add(line,1+(1-t)*vigor*11,n);
        for(let k=1;k<=6;k++)spray(path(line,k/6),h*(.09+.15*(1-t))*(1-k*.045),n+k,side*(.26+random(n+k)*.45));
      }
    }else{
      const branches=3+Math.floor(vigor*4);
      for(const side of [-1,1])for(let j=0;j<branches;j++){
        const n=seed+side*71+j*53,base=shape.boughs[side<0?"west":"east"];
        const t=j/(branches-1),u=random(n),sx=side*h;
        const start=j===0?path(shape.trunk,.23):path(base,.15+t*.715);
        let end,line;
        if(id==="liveoak"){
          end=[start[0]+sx*(.24+.19*u),-h*(.72+.17*Math.sin(t*Math.PI)+.1*u-.24*t)];
          line=curve(start,[start[0]+sx*.16,start[1]+h*.06],[end[0]-sx*.12,end[1]+h*.18],end);
        }else if(id==="weeping"){
          end=[start[0]+sx*(.15+.17*u),-h*(.78+.20*Math.sin(t*Math.PI)-.19*t)];
          line=curve(start,[start[0]+sx*.08,start[1]-h*.23],[end[0]-sx*.13,end[1]-h*.23],end);
        }else if(id==="corkscrew"){
          end=[start[0]+sx*(.03+.19*u),-h*(.72+.28*u)];
          line=undulate(curve(start,[start[0]-sx*.21,start[1]-h*.21],[end[0]+sx*.16,end[1]+h*.20],end),h,n%53);
          const origin=path(line,.64),loops=1.1+u*.7;
          const whisk=Array.from({length:43},(_,k)=>{
            const f=k/42,turn=f*loops*Math.PI*2,r=h*.055*Math.sin(f*Math.PI*.86);
            return [origin[0]+sx*.10*f+side*r*Math.sin(turn),origin[1]-h*.25*f+r*(1-Math.cos(turn))];
          });
          stroke(c,whisk,"#715537",2+h*.006);stroke(c,whisk,"#d5ad67",1+h*.0025);
        }else{
          end=[start[0]+sx*(.10+.26*u),-h*(.67+.32*u)];
          line=curve(start,[start[0]+sx*.03,start[1]-h*.15],[end[0]-sx*.19,end[1]+h*.14],end);
        }
        add(line,(1.2+vigor*(id==="liveoak"?14:6))*(1.2-.58*t),n);
        for(let k=0;k<4;k++){
          const fraction=.43+k*.18,at=path(line,fraction);
          const size=h*(.64+.42*vigor)*(id==="weeping"?(.36+.24*u):id==="liveoak"?(.37+.19*u):id==="coral"?(.34+.18*u):(.15+.095*u));
          spray(at,size*(.77+k*.075),n+k,side*(random(n+k)-.38)*(id==="weeping"?.22:.56));
        }
      }
    }
    for(const args of details)cluster(c,id,...args);
    cluster(c,id,shape.top,h*(id==="cypress"?.13:.24),seed+396,.07);
  }
  function tips(c,shape,form,seed,vigor,time){
    // These clusters sit in front of the wood and turn about their real attachment points.
    const id=form.id,h=shape.height;
    for(const [i,line] of Object.values(shape.boughs).entries()){
      for(let j=0;j<3;j++){
        const n=seed+i*73+j*17,at=path(line,.4+j*.27);
        const angle=(i?1:-1)*(.09+Math.sin(time*.9+n)*(.035+form.vine*.018));
        cluster(c,id,at,h*(.11+vigor*.07)*(id==="weeping"?1.65:1),n,angle);
      }
    }
    for(let i=0;i<3;i++){
      const at=path(shape.trunk,.83+i*.068);
      cluster(c,id,at,h*(id==="liveoak"?.31:id==="weeping"?.25:.12),seed+117+i,Math.sin(time*.66+i)*.028);
    }
  }
  window.ArenaSpecimens={bough,undulate,crown,tips,cluster,profiles};
})();
