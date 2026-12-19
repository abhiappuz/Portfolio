import {useEffect} from 'react';
export default function useScrollAnimation(targetRef){
  useEffect(()=>{
    const target=targetRef.current;
    if(!target||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    let tween,cancelled=false;
    Promise.all([import('gsap'),import('gsap/ScrollTrigger')]).then(([g,{ScrollTrigger}])=>{
      if(cancelled)return;const gsap=g.gsap;gsap.registerPlugin(ScrollTrigger);const journey={progress:0};
      tween=gsap.to(journey,{progress:1,ease:'none',scrollTrigger:{trigger:document.documentElement,start:'top top',end:'bottom bottom',scrub:1,onUpdate:self=>{target.dataset.scrollProgress=self.progress.toFixed(4)}}});
    });
    return()=>{cancelled=true;tween?.scrollTrigger?.kill();tween?.kill()};
  },[targetRef]);
}
