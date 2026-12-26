// Every scenario is one entry here. To add one, copy a block:
//   n       name in the menu
//   from    where playback jumps when it is chosen (seconds)
//   adjust  (t, s) => changes the C182 state s = {x, z, h, hd, pitch, roll}; metres and degrees. PATH holds the flight as recorded.
//   wind    metres per second the wake drifts sideways (negative is left of the runway)
//   say     captions that replace the standard ones, keyed by their start time
const ease=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);};
const SCENARIOS=[
{n:'As it happened',from:0},
{n:'Wake misses',from:12.4,wind:-9,
 adjust(t,s){if(t<14.2||t>23.4)return;const m=ease(14.2,15,t)*(1-ease(22.6,23.4,t)),u=ease(14.2,23.4,t),level=PATH[71][2]+(PATH[117][2]-PATH[71][2])*u;
  s.h+=(level-s.h)*m;s.pitch+=(-1.5-s.pitch)*m;s.roll=t>18?360+(s.roll-360)*(1-m):s.roll*(1-m);if(m>.98)s.roll=0;},
 say:{14.8:'On final behind the 747',17.8:'Wake drifts clear to the left',19.8:'Stable on final',21.6:'Stable on final'}}
];
