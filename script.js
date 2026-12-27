const truck=document.getElementById('truck'),eyes=document.querySelectorAll('.eye i');
function drive(){const d=document.documentElement,p=scrollY/(d.scrollHeight-innerHeight||1);truck.style.left=Math.min(1,Math.max(0,p))*(innerWidth-60)+'px'}
addEventListener('scroll',drive,{passive:true});addEventListener('resize',drive);drive();
addEventListener('pointermove',e=>eyes.forEach(i=>{const r=i.parentNode.getBoundingClientRect(),a=Math.atan2(e.clientY-r.y-22,e.clientX-r.x-39);i.style.transform=`translate(${Math.cos(a)*18}px,${Math.sin(a)*5}px)`}));
let ac;
document.getElementById('horn').onclick=()=>{ac=ac||new AudioContext();ac.resume();[392,523,392,523,659].forEach((f,n)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+n*.17;o.type='square';o.frequency.value=f;g.gain.setValueAtTime(.07,t);g.gain.exponentialRampToValueAtTime(.001,t+.16);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.17)})};
