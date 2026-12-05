'use client';
import {useEffect,useRef,useState} from 'react';
import {defaults, type OpticalAppearance} from '@/lib/optical/appearance';
const presets:Record<string,OpticalAppearance>={Signature:defaults,Nocturne:{...defaults,theme:'dark',density:500},Minimal:{...defaults,density:220,trails:false,size:0.8},Orbital:{...defaults,shape:'orbital',density:600}};
export function OpticalStudio(){
 const [style,setStyle]=useState<OpticalAppearance>(defaults),[seed,setSeed]=useState(1),[playing,setPlaying]=useState(true),[copied,setCopied]=useState(false);
 const canvas=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  const el=canvas.current,ctx=el?.getContext('2d');if(!el||!ctx)return;
  let frame=0,previous=0;
  const media=window.matchMedia('(prefers-reduced-motion: reduce)');
  const start=performance.now();let state=seed>>>0;
  const rand=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296;};
  const particles=Array.from({length:style.density},(_,i)=>{const z=2*rand()-1,angle=rand()*Math.PI*2;const r=(0.56+rand()*0.44)*(style.shape==='orbital'&&i%5===0?1.15:1);return {z,angle,r,phase:rand()*Math.PI*2,weight:0.35+rand()*1.3};});
  const draw=(now:number)=>{
   if(document.hidden)return;
   if(playing&&!media.matches&&now-previous<1000/30){frame=requestAnimationFrame(draw);return;}previous=now;
   const t=playing&&!media.matches?(now-start)/1000*style.speed:0;
   ctx.fillStyle=style.theme==='dark'?'#090909':'#ffffff';ctx.fillRect(0,0,640,640);
   const points=particles.map(p=>{const a=p.angle+t*0.29+0.15*Math.sin(p.phase+t*0.6),h=p.z+0.035*Math.sin(p.phase+t*0.9),r=p.r*(1+0.045*Math.sin(t+p.phase)),rho=Math.sqrt(Math.max(0,1-h*h));const x=r*rho*Math.cos(a),y=r*h,z=r*rho*Math.sin(a);const tilt=.36;return {x:320+226*x,y:320+226*(y*Math.cos(tilt)-z*Math.sin(tilt)),z,weight:p.weight};}).sort((a,b)=>a.z-b.z);
   const ink=style.theme==='dark'?'255,255,255':'15,15,15';
   if(style.trails){ctx.lineWidth=.7;for(let i=1;i<points.length;i+=3){const a=points[i-1],b=points[i],distance=Math.hypot(a.x-b.x,a.y-b.y);if(distance<62){ctx.strokeStyle='rgba('+ink+',0.10)';ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}}}
   for(const p of points){ctx.fillStyle='rgba('+ink+','+(0.18+0.7*(p.z+1.2)/2.4)+')';ctx.beginPath();ctx.arc(p.x,p.y,Math.max(.5,p.weight*(1.8+p.z*.7)*style.size),0,Math.PI*2);ctx.fill();}
   if(playing&&!media.matches)frame=requestAnimationFrame(draw);
  };
  const wake=()=>{cancelAnimationFrame(frame);if(!document.hidden)draw(performance.now());};
  document.addEventListener('visibilitychange',wake);media.addEventListener('change',wake);wake();
  return()=>{cancelAnimationFrame(frame);document.removeEventListener('visibilitychange',wake);media.removeEventListener('change',wake);};
 },[style,seed,playing]);
 const update=<K extends keyof OpticalAppearance>(key:K,value:OpticalAppearance[K])=>{setStyle(s=>({...s,[key]:value}));setCopied(false);};
 return <section className="tos-studio"><div className="tos-preview"><div className="tos-topline"><span>OPTICAL APPEARANCE / PREVIEW</span><span>R&D</span></div><canvas ref={canvas} width={640} height={640} role="img" aria-label="Animated monochrome particle sphere, appearance demonstration only"/><div className="tos-actions"><button onClick={()=>setPlaying(p=>!p)}>{playing?'Pause motion':'Resume motion'}</button><button onClick={()=>setSeed(s=>s+1)}>New arrangement</button></div><p>Appearance prototype only. No encoded credential or scanner verification is generated.</p></div><div className="tos-controls"><h2>Make it yours.</h2><p>Explore the visual language of ADOP with your own application.</p><div className="tos-actions">{Object.entries(presets).map(([name,value])=><button key={name} onClick={()=>{setStyle(value);setCopied(false);}}>{name}</button>)}</div><label>Appearance<select value={style.theme} onChange={e=>update('theme',e.target.value as OpticalAppearance['theme'])}><option value="light">Black on white</option><option value="dark">White on black</option></select></label><label>Geometry<select value={style.shape} onChange={e=>update('shape',e.target.value as OpticalAppearance['shape'])}><option value="sphere">Sphere</option><option value="orbital">Orbital</option></select></label><label>Particle density <output>{style.density}</output><input type="range" min="160" max="720" step="20" value={style.density} onChange={e=>update('density',Number(e.target.value))}/></label><label>Motion speed <output>{style.speed.toFixed(2)}×</output><input type="range" min=".25" max="2" step=".05" value={style.speed} onChange={e=>update('speed',Number(e.target.value))}/></label><label>Particle scale <output>{style.size.toFixed(2)}</output><input type="range" min=".5" max="1.8" step=".05" value={style.size} onChange={e=>update('size',Number(e.target.value))}/></label><label className="tos-check"><input type="checkbox" checked={style.trails} onChange={e=>update('trails',e.target.checked)}/>Connection trails</label><pre>{JSON.stringify(style,null,2)}</pre><button onClick={async()=>{try{await navigator.clipboard.writeText(JSON.stringify(style,null,2));setCopied(true);}catch{setCopied(false);}}}>{copied?'Configuration copied':'Copy appearance configuration'}</button></div></section>;
}
