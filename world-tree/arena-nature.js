(() => {
  "use strict";

  const {orb,halo}=TreeArt;
  const random=n=>{
    const value=Math.sin(n*73.159+18.61)*79671.17;
    return value-Math.floor(value);
  };
  const scenes=[
    {id:"elderwood",name:"Elderwood",art:"arena-mosswood.webp",alternate:"eldergrove.webp",mist:"#b7bd67",light:"#fff0ac",life:"pollen",anchor:88},
    {id:"starlit",name:"Starlit Crossing",art:"arena-starlight.webp",alternate:"expanded-grove.webp",mist:"#716da3",light:"#9fecda",life:"stars",anchor:91},
    {id:"tide",name:"Tidal Hollow",art:"arena-tidefall.webp",alternate:"tidal-grove.webp",mist:"#79c5b8",light:"#dcfff2",life:"water",anchor:87},
    {id:"frost",name:"Frost Glen",art:"arena-frostwood.webp",alternate:"frost-glen.webp",mist:"#a6bce1",light:"#fff0ee",life:"snow",anchor:94},
    {id:"moon",name:"Moon Basin",art:"arena-moonfen.webp",alternate:"moon-basin.webp",mist:"#9d89cd",light:"#f7d8ff",life:"moths",anchor:97}
  ];
  const forms=[
    {id:"oak",name:"Moss oak",bark:"moss",height:.90,reach:1.17,spread:1.19,lift:.84,bend:1.06,leaf:"lobed",vine:.75,
      canopy:["#3e6339","#638a48","#9eb664","#c7d085","#e1d896"],petal:"#f3d493"},
    {id:"willow",name:"River willow",bark:"tide",height:1.02,reach:1.07,spread:.92,lift:.96,bend:1.65,leaf:"slender",vine:1.72,
      canopy:["#3d6b51","#548a65","#8ebb72","#b7ce89","#d8ecaf"],petal:"#dbf6b7"},
    {id:"birch",name:"Silver birch",bark:"silver",height:1.17,reach:.80,spread:.67,lift:1.15,bend:.53,leaf:"round",vine:.54,
      canopy:["#527365","#73978e","#adc4a8","#cfe2bf","#eff0cb"],petal:"#fff1c8"},
    {id:"cedar",name:"Highland cedar",bark:"cedar",height:1.21,reach:.88,spread:.94,lift:.99,bend:.44,leaf:"needle",vine:.48,
      canopy:["#31525b","#436f69","#648e7b","#90a98a","#b5c5a4"],petal:"#bad9bf"},
    {id:"maple",name:"Ember maple",bark:"ember",height:.93,reach:1.15,spread:1.09,lift:1.04,bend:1.26,leaf:"star",vine:.70,
      canopy:["#864759","#ac5c5c","#d17c60","#e3a461","#f8cd8d"],petal:"#ffc789"},
    {id:"wisteria",name:"Moon wisteria",bark:"dusk",height:1.08,reach:1.01,spread:.82,lift:1.08,bend:1.37,leaf:"slender",vine:1.50,
      canopy:["#5c557d","#7e7197","#a48fb4","#c6add1","#ebd1e5"],petal:"#f9cfed"}
  ];
  const boughRole=seed=>Math.floor(seed/11)+Math.floor(seed/67);
  const specimens={
    cypress:{id:"cypress",name:"Bald cypress",art:"cypress",bark:"cedar",height:1.18,reach:.83,spread:1.12,lift:.87,bend:.29,leaf:"needle",vine:.53,
      canopy:["#603c32","#965032","#be6835","#e19148","#f4b878"],petal:"#e8bd79"},
    liveoak:{...forms[0],id:"liveoak",name:"Live oak",art:"oak",height:.80,reach:1.25,spread:1.28,lift:.74},
    weeping:{...forms[1],id:"weeping",name:"Weeping willow",art:"willow",reach:1.10,lift:.94},
    corkscrew:{...forms[1],id:"corkscrew",name:"Corkscrew willow",art:"willow",bend:1.88,reach:.96},
    coral:{...forms[0],id:"coral",name:"Tiger’s claw coral tree",art:"oak",bark:"ember",height:.94,reach:1.02,lift:1.04,
      canopy:["#39553c","#567744","#829c4e","#b3bc63","#ced892"],petal:"#fe6545"}
  };
  const allForms={...Object.fromEntries(forms.map(form=>[form.id,form])),...specimens};
  function randomPlayerForm(seed){
    const rival=formFor(seed,true);
    const pool=Object.keys(allForms).filter(id=>id!==rival.id);
    return pool[Math.floor(Math.random()*pool.length)];
  }
  let specimen="";
  function selectSpecimen(id){specimen=Object.hasOwn(allForms,id)?id:"";return specimen;}
  function formFor(seed,rival){
    if(!rival&&specimen)return allForms[specimen];
    const offset=rival?1+Math.floor(seed/23)%(forms.length-1):0;
    return forms[(boughRole(seed)+offset)%forms.length];
  }
  function sceneFor(seed,rival,lesson){
    const home=ArenaRules.tutorialPaths[lesson]?.grove??Math.floor(seed/13)%scenes.length;
    const offset=rival?1+Math.floor(seed/37)%(scenes.length-1):0;
    const scene=scenes[(home+offset)%scenes.length];
    return !lesson&&Math.floor(seed/97)%5===4?{...scene,art:scene.alternate}:scene;
  }
  function haze(c,x,y,radius,tone){
    const cloud=c.createRadialGradient(x,y,0,x,y,radius);
    cloud.addColorStop(0,tone+"34");cloud.addColorStop(.54,tone+"14");cloud.addColorStop(1,tone+"00");
    c.save();c.translate(0,y);c.scale(1,.22);c.translate(0,-y);
    c.fillStyle=cloud;c.fillRect(x-radius,y-radius,radius*2,radius*2);c.restore();
  }
  function air(c,w,h,seed,time,scene,compact){
    const {mist,light,life}=scene;
    if(!compact){
      // A low band of reflected sky separates the roots from the distant grove.
      const horizon=h*.73,veil=c.createLinearGradient(0,horizon-h*.22,0,horizon+h*.21);
      veil.addColorStop(0,mist+"00");veil.addColorStop(.52,mist+"23");veil.addColorStop(1,mist+"00");
      c.fillStyle=veil;c.fillRect(0,horizon-h*.22,w,h*.43);
      for(let i=0;i<8;i++){
        const x=w*((random(seed+i*13)+Math.sin(time*.19+i)*.014+1)%1);
        const y=h*(.64+random(seed+i*17)*.17)+Math.sin(time*.43+i)*2;
        c.fillStyle=light+"85";c.beginPath();c.ellipse(x,y,1.65,.85,i*.43,0,Math.PI*2);c.fill();
      }
    }
    haze(c,w*(.43+Math.sin(time*.13)*.11),h*.53,w*.49,mist);
    if(!compact)haze(c,w*(.66+Math.sin(time*.17+2)*.19),h*.67,w*.36,light);
    if(life==="pollen"){
      for(let i=0;i<3;i++){
        const start=w*(.06+i*.115+Math.sin(time*.23+i)*.021),reach=w*(.48+i*.13);
        const ray=c.createLinearGradient(start,0,reach,h*.78);
        ray.addColorStop(0,light+"12");ray.addColorStop(.45,light+"27");ray.addColorStop(1,light+"00");
        c.fillStyle=ray;c.beginPath();c.moveTo(start,0);c.lineTo(start+w*.026,0);
        c.lineTo(reach+w*.14,h*.82);c.lineTo(reach,h*.82);c.fill();
      }
    }else if(life==="water"||life==="moths"){
      for(let i=0;i<(compact?4:10);i++){
        const x=w*(.21+random(seed+i*53)*.57),y=h*(.55+random(seed+i*11)*.20);
        const ripple=(time*(.15+random(i)*.10)+random(i+7))%1;
        c.globalAlpha=Math.sin(Math.PI*ripple)*.36;
        c.strokeStyle=light;c.lineWidth=.65;
        c.beginPath();c.ellipse(x,y,4+w*.026*ripple,1+h*.006*ripple,0,0,Math.PI*2);c.stroke();
      }
    }else if(life==="stars"&&!compact){
      c.save();
      for(let band=0;band<3;band++){
        const at=h*(.19+band*.045+Math.sin(time*.21+band)*.015);
        const gradient=c.createLinearGradient(0,at-h*.1,w*.86,at+h*.1);
        gradient.addColorStop(0,light+"00");gradient.addColorStop(.53,light+"24");gradient.addColorStop(1,"#be9ff200");
        c.strokeStyle=gradient;c.lineWidth=h*(.024+band*.018);
        c.beginPath();c.moveTo(0,at+h*.13);c.bezierCurveTo(w*.31,at-h*.12,w*.63,at+h*.18,w,at-h*.05);c.stroke();
      }
      c.restore();
    }
    const count=compact?12:30;
    for(let i=0;i<count;i++){
      const n=seed+i*47,phase=(random(n+1)+time*(.025+random(n+2)*.034))%1;
      const x=w*random(n+3)+Math.sin(time*.62+i)*w*.022;
      const y=life==="snow"?h*phase:life==="stars"?h*(.05+random(n+4)*.47):h*(.18+random(n+4)*.65)+Math.sin(time*.59+i)*h*.024;
      c.globalAlpha=(.16+Math.sin(time*(.9+random(i)) + i)*.15+.42)*Math.sin(Math.PI*phase);
      orb(c,x,y,.7+random(n+6)*(life==="snow"?2.1:1.8),i%4?light:mist,i%6===0&&!compact?6:0);
    }
    c.globalAlpha=1;
  }
  function canopyMotion(c,shape,seed,time,vigor,form,compact){
    if(vigor<.27)return;
    const count=compact?4:10;
    for(let i=0;i<count;i++){
      const n=seed+i*29,drop=(time*(.11+random(n+2)*.07)+random(n))%1,angle=i*1.83+Math.sin(time*1.31+i)*1.45+drop*4;
      const x=shape.top[0]+(random(n+5)-.5)*(shape.width*.71)+Math.sin(time*.65+i)*33;
      const y=shape.top[1]+32+random(n+3)*shape.height*.25+drop*shape.height*.62;
      c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha=Math.sin(Math.PI*drop)*.62;
      c.fillStyle=form.canopy[(i+2)%form.canopy.length];
      c.beginPath();c.ellipse(0,0,2.6+random(n+4)*5,1.2+random(n+5)*2,0,0,Math.PI*2);c.fill();
      c.restore();
    }
    if(compact||vigor<.64)return;
    for(let i=0;i<3;i++){
      const n=seed+i*87,turn=time*(.49+random(n)*.27)+i*6;
      const radius=Math.min(shape.width*.44,60+random(n+2)*140);
      const x=Math.cos(turn)*radius+shape.top[0]*.45,y=shape.top[1]*.48+Math.sin(turn*.87+i)*shape.height*.27;
      const spread=2+Math.abs(Math.sin(time*13+i))*6;
      c.save();c.translate(x,y);c.rotate(Math.sin(turn)*.42);
      c.fillStyle=form.petal+"cd";
      for(const side of [-1,1]){
        c.beginPath();c.ellipse(side*spread*.62,-1,spread*.8,2.4,side*-.7,0,Math.PI*2);c.fill();
      }
      halo(c,0,0,10,form.petal+"2b");c.restore();
    }
  }
  window.ArenaNature={air,canopyMotion,formFor,sceneFor,specimens,selectSpecimen,randomPlayerForm};
})();
