// Every scenario is one entry here. To add one, copy a block:
//   n       name in the menu
//   from    where playback jumps when it is chosen (seconds)
//   adjust  (t, s) => changes the C182 state s = {x, z, h, hd, pitch, roll}; metres and degrees. PATH holds the flight as recorded.
//   say     captions that replace the standard ones, keyed by their start time
//   lesson  stops: {t, v: camera (0 cockpit, 1 chase, 2 tower, 3 747, 4 side), h: heading, p: text}
// Wake facts follow the FAA Aeronautical Information Manual, chapter 7 section 4.
const ease=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);};
const jetPath=x=>Math.max(0,(3639-x)*.0538); // height of the 747's flight path above the ground
const SCENARIOS=[
{n:'As it happened',from:0,lesson:[
 {t:8.5,v:4,h:'Every wing leaves a wake',p:'Air spills around each wingtip and rolls into two spinning tubes that trail behind the plane. The heavier and slower the plane, the stronger they are. In real life you can’t see them, so they are tinted here.'},
 {t:13.4,v:4,h:'The wake sinks',p:'Vortices drift down behind the plane that made them. The Cessna is below the 747’s flight path, right where the wake is settling.'},
 {t:16,v:1,h:'The roll beats the controls',p:'The light crosswind slid the 747’s right-hand vortex onto the Cessna’s path. That one spins left, so the Cessna rolls left. Its whole wingspan is inside the spinning air, and the ailerons can’t overpower it.'},
 {t:20.3,v:1,h:'No height to spare',p:'It rolled all the way around about 210 feet above the ground. A loss of control this low may leave no room to recover.'},
 {t:35,v:1,h:'Make space',p:'The 360 puts distance and time between the Cessna and the 747. Wake weakens with both. If you’re unsure, ask the tower for more room or go around.'},
 {t:118,v:4,h:'Land beyond its touchdown point',p:'A plane stops making wake once its wheels are down and the wings stop lifting. Note where it touched, stay above its path, and land past that spot.'}]},
{n:'Stay above, land long',from:0,
 adjust(t,s){if(t<24)s.roll=t>6&&t<12.4?s.roll:t>18?360:0;if(t>14&&t<24)s.pitch=-1.5;
  const safe=t<33?jetPath(s.x)+36:t<62.8?jetPath(1138)+36:t<124?Math.max(0,(3790-s.x)*.0632):0;s.h=Math.max(s.h,safe);},
 say:{14.8:'Above the 747’s path',17.8:'The wake passes underneath',19.8:'Stable, wake below',21.6:'Stable, wake below',69:'Final, still above its path',123.7:'Touchdown, past the 747’s'},
 lesson:[
 {t:7,v:4,h:'Start high',p:'Same airport, same 747. This time the Cessna stays above the 747’s flight path the whole way down.'},
 {t:15.5,v:4,h:'The wake goes underneath',p:'The vortices sink away from the 747’s path, so they settle below the Cessna instead of around it.'},
 {t:118,v:4,h:'Touch down past its spot',p:'The Cessna crosses above the 747’s touchdown point and lands beyond it, where no wake was made.'}]}
];
