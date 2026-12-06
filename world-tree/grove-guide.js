(() => {
  "use strict";
  const R=Grove,dialog=document.getElementById("groveGuide"),content=document.getElementById("guideContent");
  const cap=k=>k[0].toUpperCase()+k.slice(1);
  const symbol=k=>'<i class="energy-glyph" style="--emblem:var(--emblem-'+k+')" aria-hidden="true"></i>';
  const energy=(k,n)=>'<span class="guide-energy" style="--energy:'+R.colors[k]+'">'+symbol(k)+n+' '+cap(k)+'</span>';
  const costTokens=stock=>R.energies.filter(k=>stock[k]>0).map(k=>energy(k,stock[k])).join("");
  const descriptions={
    earth:["From your roots","Pays for grafts and the Rootseed. Stonewell Root and Nursery Hollow boost Earth income."],
    soul:["From the Lantern Moth","Pays for the Rootseed and wakes your first Light or Wind graft on each pulse."],
    light:["From Sunleaf or a Wind-fed flower","Pairs with Wind to grow the Skyseed and power Star Gate or Prism Nest."],
    wind:["From Windfern or a Light-fed graft","Pairs with Light to grow the Skyseed. Fresh Wind also powers grafts such as Mooncap Colony."],
    space:["From fresh Light and Wind","Pays for late grafts and the Worldseed. It charges Amber Ring and can feed Hourglass Vine."],
    time:["From Amber Ring or Hourglass Vine","Pays for the Worldseed. Amber Ring needs a pulse to charge and another to release its first Time."]
  };
  function header(title){
    return '<header class="guide-heading"><h2 id="guideTitle" tabindex="-1">'+title+'</h2><button class="quiet guide-close" data-guide="close" aria-label="Close guide">Close</button></header>';
  }
  function display(html,focus="#guideTitle"){
    content.innerHTML=html;
    if(!dialog.open)dialog.showModal();
    content.querySelector(focus)?.focus();
  }
  function guide(selected){
    display(header("How to play")+
      '<p><b>Grow three seeds before Orrin.</b> The Rootseed unlocks Light and Wind grafts. The Skyseed unlocks Amber Ring so you can make Time. The Worldseed is your final seed.</p>'+
      '<div class="guide-actions"><article>'+symbol("earth")+'<div><h3>Pulse</h3><p>Take one turn to collect energy. Your roots and grafts fire in order. Check the preview before you pulse.</p></div></article>'+
      '<article><span class="seed-button-icon" aria-hidden="true"></span><div><h3>Grow</h3><p>Take one turn to spend energy on a graft or seed. Grafts change future pulses. Seeds advance your tree toward the win.</p></div></article></div>'+
      '<p><b>Watch your tree</b> previews the next pulse. Checking the preview, reading the forecast, and choosing what grows from a fruit scar are free.</p>'+
      '<section class="guide-rules"><h3>Duel rules</h3><ul>'+
      '<li><b>Wild grafts.</b> There is one copy of each in the shared draw. Either keeper can claim it.</li>'+
      '<li><b>Grove bonus.</b> Each round, both trees earn one extra unit of the highlighted energy if their pulse makes it.</li>'+
      '<li><b>Final reply.</b> If the starting keeper grows the Worldseed first, the other keeper gets one last turn to tie.</li></ul></section>'+
      '<h3>The six energies</h3><div class="energy-index">'+R.energies.map(k=>{
        const [source,purpose]=descriptions[k];
        return '<article id="about-'+k+'" tabindex="-1" class="'+(k===selected?"selected":"")+'" style="--energy:'+R.colors[k]+'">'+
          symbol(k)+'<div><strong>'+cap(k)+'</strong><small>'+source+'</small><p>'+purpose+'</p></div></article>';
      }).join("")+'</div><p class="guide-note"><b>Fresh energy</b> means energy made in this pulse. Grafts feed each other automatically, and the energy you make also goes into your reserve.</p>',
      selected?"#about-"+selected:"#guideTitle");
  }
  function catalog(s){
    const [you,orrin]=s.trees,offered=R.offers(you,s,0);
    const card=(id,name,status,copy,why,cost,mark)=>'<article class="catalog-card" data-catalog="'+id+'"><div>'+mark+
      '<strong>'+name+'</strong><span>'+status+'</span></div><p>'+copy+'</p>'+(why?'<p>'+why+'</p>':"")+
      (cost?'<div class="guide-tokens">'+costTokens(cost)+'</div>':"")+'</article>';
    function status(id,g){
      if(you.grown.includes(id))return "On your tree";
      if(R.wildIds.includes(id)){
        if(!s.conditions)return "Outside this duel’s draw";
        if(!s.conditions.wild.includes(id))return "Outside this duel’s draw";
        if(orrin.grown.includes(id))return "Orrin claimed it";
      }
      if(g.stage>you.seeds)return "Opens after "+R.seeds[g.stage-1].name;
      if(offered.includes(id)){
        const needed=Object.entries(g.cost).filter(([k,n])=>you.bank[k]<n).map(([k,n])=>(n-you.bank[k])+" "+cap(k));
        return needed.length?"Need "+needed.join(" and "):"Affordable";
      }
      if(g.parent)return "Grow "+R.grafts[g.parent].name+" first";
      if(id==="sun"||id==="fern")return "Your tree chose the other canopy path";
      if(id==="star")return "Add a graft that gives you both Light and Wind";
      if(id==="amber")return "Grow Star Gate or Prism Nest first";
      if(id==="veil")return "Add a Light source first";
      if(id==="cloud")return "Add a Wind source first";
      return "Grow Sunleaf or Windfern first";
    }
    const graft=id=>{
      const g=R.grafts[id];
      return card(id,g.name,status(id,g),g.copy,GroveGrowth.reasons[id],g.cost,
        '<i class="graft-art" style="--portrait:var(--graft-'+id+')" aria-hidden="true"></i>');
    };
    const stageNames=["Seed milestones","Common grafts","Wild grafts","Fruit scar upgrades"];
    const entries=[
      R.seeds.map((seed,i)=>card("seed-"+i,seed.name,you.seeds>i?"Scored":i===you.seeds?"Next seed":"Later seed",
        i===2&&!s.equalTurns?"Score your third seed to win the duel.":GroveGrowth.milestones[i],"",R.recipe({...you,seeds:i},s),'<i class="seed-button-icon" aria-hidden="true"></i>')).join(""),
      Object.keys(R.grafts).filter(id=>!R.wildIds.includes(id)).map(graft).join(""),
      R.wildIds.map(graft).join(""),
      [["blossom","Returning Blossom","Save 1 Light and 1 Wind on your Skyseed."],
       ["nursery","Nursery Hollow","Your tree makes 1 extra Earth every time you Pulse."]].map(([id,name,copy])=>
        card(id,name,you.scar===id?"Chosen":you.scar?"Other scar choice":"Available after Rootseed",copy,
          "Free choice after your first seed. You still get your turn.",null,symbol(id==="blossom"?"light":"earth"))).join("")
    ];
    display(header("All grafts and upgrades")+'<p>See the cost, payoff, and what needs to happen before each choice is available.</p>'+
      stageNames.map((label,i)=>'<h3>'+label+'</h3><div class="catalog-grid">'+entries[i]+'</div>').join(""));
  }
  content.addEventListener("click",e=>{
    if(e.target.closest('[data-guide="close"]'))dialog.close();
  });
  window.GroveGuide={guide,catalog};
})();
