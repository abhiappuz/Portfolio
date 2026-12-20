import React,{useEffect,useRef} from 'react';
import useScrollAnimation from '../hooks/useScrollAnimation.js';

export default function AnimatedBackground(){
  const canvasRef=useRef(null);useScrollAnimation(canvasRef);
  useEffect(()=>{
    const canvas=canvasRef.current,ctx=canvas?.getContext('2d');
    if(!ctx)return;
    const motionQuery=matchMedia('(prefers-reduced-motion: reduce)');
    const mobileQuery=matchMedia('(max-width: 760px)');
    let raf=0,w=0,h=0,dpr=1,t=0,mx=.5,my=.5,lastFrame=0,visible=true,dirty=true;
    let mobile=mobileQuery.matches,reduce=motionQuery.matches;
    const config=()=>mobile?{particles:20,linkDistance:72,gridLines:19,horizonLines:12,rings:1,trails:2,glow:.7}:{particles:64,linkDistance:105,gridLines:37,horizonLines:24,rings:3,trails:4,glow:1};
    let settings=config();
    const particles=Array.from({length:64},(_,i)=>({x:Math.random(),y:Math.random(),r:1+Math.random()*1.8,s:.0001+Math.random()*.00025,p:i,phase:Math.random()*6.28}));
    const resize=()=>{
      const nextW=canvas.clientWidth,nextH=canvas.clientHeight;
      if(!nextW||!nextH)return;
      w=nextW;h=nextH;dpr=Math.min(window.devicePixelRatio||1,mobile?1:1.5);
      const width=Math.round(w*dpr),height=Math.round(h*dpr);
      if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;ctx.setTransform(dpr,0,0,dpr,0,0);dirty=true;schedule()}
    };
    const pointer=e=>{mx=e.clientX/innerWidth;my=e.clientY/innerHeight;dirty=true;if(reduce)schedule()};
    const draw=now=>{
      raf=0;
      if(!visible||!w||!h)return;
      if(!reduce&&mobile&&now-lastFrame<33){schedule();return}
      lastFrame=now;
      if(!dirty&&reduce)return;
      if(!reduce)t+=mobile?.008:.012;
      const journey=Number(canvas.dataset.scrollProgress||0),{linkDistance,gridLines,horizonLines,rings,trails,glow:glowScale}=settings;
      ctx.clearRect(0,0,w,h);
      const ox=mobile?0:(mx-.5)*24,oy=mobile?0:(my-.5)*18,horizon=h*(.32+journey*.13);
      const glow=ctx.createRadialGradient(w*(.08+.84*journey+Math.sin(t*.18)*.035+ox/w),h*(.48+.22*journey+oy/h),0,w*(.1+.8*journey),h*.5,Math.max(w,h)*.52);
      glow.addColorStop(0,`rgba(40,190,220,${(.055+.035*Math.sin(journey*Math.PI))*glowScale})`);glow.addColorStop(.48,`rgba(108,64,190,${.045*glowScale})`);glow.addColorStop(1,'rgba(4,5,9,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
      ctx.save();ctx.translate(ox,horizon+oy);ctx.rotate((journey-.5)*.08+Math.sin(t*.3)*.01);ctx.strokeStyle='rgba(100,202,225,.065)';
      for(let i=-(gridLines>>1);i<=gridLines>>1;i++){ctx.beginPath();ctx.moveTo(i*28,-horizon);ctx.lineTo(i*(100+journey*90),h*1.15);ctx.stroke()}
      for(let j=0;j<horizonLines;j++){const z=((j/horizonLines+t*.09+journey*.25)%1),y=z*z*h*1.3;ctx.globalAlpha=.2+z*.7;ctx.beginPath();ctx.moveTo(-w,y);ctx.lineTo(w,y);ctx.stroke()}ctx.restore();ctx.globalAlpha=1;
      const pts=[];for(let i=0;i<settings.particles;i++){const p=particles[i];if(!reduce){p.y-=p.s*(1+journey*3);if(p.y<-.02)p.y=1.02;if(!mobile)p.x+=Math.sin(t+p.phase)*.0002}const spread=1+journey*.55,side=p.p%2===0?.12:.88,edgeX=side+(p.x-.5)*.18;pts.push({x:(.5+(edgeX-.5)*spread)*w+ox*.35,y:((p.y+journey*.12)%1)*h+oy*.5,r:p.r})}
      const maxDist2=linkDistance*linkDistance;for(let i=0;i<pts.length;i++){const a=pts[i];for(let j=i+1;j<pts.length;j++){const b=pts[j],dx=a.x-b.x,dy=a.y-b.y,d2=dx*dx+dy*dy;if(d2<maxDist2&&((a.x+b.x)/2<w*.34||(a.x+b.x)/2>w*.66)){const d=Math.sqrt(d2);ctx.strokeStyle=`rgba(69,204,235,${(1-d/linkDistance)*(.055+journey*.09)})`;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}}ctx.fillStyle=i%4===0?'#a27bff':'#49dcef';ctx.globalAlpha=.32;ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=mobile?2:7;ctx.beginPath();ctx.arc(a.x,a.y,a.r,0,6.28);ctx.fill()}ctx.shadowBlur=0;ctx.globalAlpha=1;
      for(let ring=0;ring<rings;ring++){const phase=(journey*.8+t*.02+ring/3)%1,side=ring%2===0?.08:.92;ctx.beginPath();ctx.ellipse(w*(side+(journey-.5)*.035+ox/w),h*(.48+ring*.035+oy/h),w*(.025+phase*.12),h*(.018+phase*.045),journey*.65+ring*.7,0,6.28);ctx.strokeStyle=`rgba(${ring%2?'165,123,255':'73,220,239'},${.04+(1-phase)*.11})`;ctx.lineWidth=1.4;ctx.stroke()}
      for(let k=0;k<trails;k++){const side=k%2===0?.07:.93,x=(side+Math.sin(t+k)*.025)*w;ctx.strokeStyle=`rgba(70,220,240,${.065+journey*.08})`;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,h*(.18+k*.15));ctx.bezierCurveTo(x+(side<.5?w*.08:-w*.08),h*.32,x+(side<.5?w*.06:-w*.06),h*.68,x,h*(.82-k*.1));ctx.stroke()}
      dirty=false;if(!reduce)schedule();
    };
    const schedule=()=>{if(!raf&&visible&&!reduce)raf=requestAnimationFrame(draw);else if(!raf&&visible&&reduce&&dirty)raf=requestAnimationFrame(draw)};
    const updateMode=()=>{const wasMobile=mobile;mobile=mobileQuery.matches;reduce=motionQuery.matches;settings=config();if(wasMobile!==mobile)resize();dirty=true;if(reduce){if(raf)cancelAnimationFrame(raf);raf=0;schedule()}else schedule()};
    const onVisibility=()=>{visible=!document.hidden;if(!visible&&raf){cancelAnimationFrame(raf);raf=0}else if(visible){dirty=true;schedule()}};
    resize();dirty=true;schedule();addEventListener('resize',resize,{passive:true});addEventListener('pointermove',pointer,{passive:true});document.addEventListener('visibilitychange',onVisibility);mobileQuery.addEventListener('change',updateMode);motionQuery.addEventListener('change',updateMode);
    return()=>{if(raf)cancelAnimationFrame(raf);removeEventListener('resize',resize);removeEventListener('pointermove',pointer);document.removeEventListener('visibilitychange',onVisibility);mobileQuery.removeEventListener('change',updateMode);motionQuery.removeEventListener('change',updateMode)};
  },[]);
  return <canvas ref={canvasRef} className="animated-background" aria-hidden="true"/>;
}
