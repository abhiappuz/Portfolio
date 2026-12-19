import {useEffect} from 'react';

export default function useTilt(enabled=true){
  useEffect(()=>{
    if(!enabled||window.matchMedia('(pointer: coarse)').matches)return;
    const cards=[...document.querySelectorAll('.tilt-card')];
    const move=e=>{const card=e.currentTarget,r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;card.style.setProperty('--tilt-x',`${(0.5-y)*8}deg`);card.style.setProperty('--tilt-y',`${(x-.5)*8}deg`);card.style.setProperty('--light-x',`${x*100}%`);card.style.setProperty('--light-y',`${y*100}%`)};
    const leave=e=>{const card=e.currentTarget;card.style.setProperty('--tilt-x','0deg');card.style.setProperty('--tilt-y','0deg')};
    cards.forEach(card=>{card.addEventListener('pointermove',move);card.addEventListener('pointerleave',leave)});
    return()=>cards.forEach(card=>{card.removeEventListener('pointermove',move);card.removeEventListener('pointerleave',leave)});
  },[enabled]);
}
