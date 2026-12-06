(() => {
  "use strict";
  const reasons={
    root:"Buy it early if you’ll need several more turns of Earth to pay for your planned grafts.",
    moth:"You need 2 Soul for the Rootseed. Start pulsing the moth now, and its Soul will also feed Sunleaf or Windfern later.",
    sun:"Start collecting Light for the Skyseed. Grow Sky Sail next so your pulses also make Wind.",
    fern:"Start collecting Wind for the Skyseed. Grow Dawn Orchid next so your pulses also make Light.",
    sail:"Sunleaf already gives you Light. This adds the Wind you need to grow the Skyseed and run Star Gate.",
    dawn:"Windfern already gives you Wind. This adds the Light you need to grow the Skyseed and run Star Gate.",
    star:"Space pays for Amber Ring and the final Worldseed. You can start collecting it before you grow the Skyseed.",
    amber:"You need Time for your final Worldseed. Build the ring early enough to charge it and collect Time on later pulses.",
    veil:"If Sunleaf already makes Light, this gives you 2 Wind per pulse. Claim it before Orrin if you need that Wind.",
    cloud:"If Windfern already makes Wind, this gives you 2 Light per pulse. Claim it before Orrin if you need that Light.",
    cap:"Use the extra Soul for the Heartwood Worldseed or the extra Earth to pay for more grafts.",
    prism:"Use it to collect Space faster for your final Worldseed. Check your pulse preview for 3 Light and 3 Wind to get the larger payout.",
    glass:"Grow it when your preview already shows at least 2 Space. You can start collecting Time on your very next pulse.",
    echo:"If you already make Time, this gives the same pulse another 2 Space. That helps pay for Space-heavy Worldseeds such as Starfall."
  };
  const milestones=[
    "Score your first seed to open Sunleaf and Windfern. They give you the energy you need for your second seed.",
    "Score your second seed and open Amber Ring. Star Gate makes the Space you’ll need to buy the ring.",
    "Score your third seed to finish. If you went first, Orrin gets one last turn to tie."
  ];
  window.GroveGrowth={reasons,milestones};
})();
