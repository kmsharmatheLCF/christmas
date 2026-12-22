import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowRight, Bell, Check, Heart, Menu, Music2, Pause, Play, Snowflake, Volume2, VolumeX, X } from 'lucide-react';
import './style.css';

const wishes = [
  { n:'01', title:'A little more wonder', copy:'May the smallest moments become your most treasured memories.', icon:'✦' },
  { n:'02', title:'A little more warmth', copy:'May laughter linger long after the last candle goes out.', icon:'❄' },
  { n:'03', title:'A little more magic', copy:'May the season bring you closer to everything that matters.', icon:'✧' },
];
function Snowfall(){ const reduced=useReducedMotion(); if(reduced)return null; return <div className="snowfall" aria-hidden="true">{Array.from({length:54},(_,i)=><i key={i} style={{left:`${(i*47)%100}%`,animationDelay:`-${(i%17)*1.15}s`,animationDuration:`${9+(i%11)}s`,opacity:.35+(i%5)*.12,width:`${2+(i%3)}px`,height:`${2+(i%3)}px`}} />)}</div> }
function Countdown(){ const [now,setNow]=useState(Date.now()); useEffect(()=>{const id=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(id)},[]); const d=new Date().getFullYear(); let target=new Date(d,11,25).getTime(); if(target<now)target=new Date(d+1,11,25).getTime(); const diff=target-now; const units=[['days',Math.floor(diff/86400000)],['hours',Math.floor(diff/3600000)%24],['minutes',Math.floor(diff/60000)%60],['seconds',Math.floor(diff/1000)%60]] as const; return <div className="countdown">{units.map(([label,value])=><div className="count-unit" key={label}><strong>{String(value).padStart(2,'0')}</strong><span>{label}</span></div>)}</div> }
function App(){
 const [menu,setMenu]=useState(false),[shaken,setShaken]=useState(false),[lit,setLit]=useState(true),[opened,setOpened]=useState<number|null>(null),[music,setMusic]=useState(true),[muted,setMuted]=useState(false),[volume,setVolume]=useState(35),[musicPrompt,setMusicPrompt]=useState(false);
 useEffect(()=>{
   if(!music) return;
   const AudioCtor=window.AudioContext;
   if(!AudioCtor) return;
   const context=new AudioCtor();
   const notes=[523.25,659.25,783.99,659.25,587.33,698.46,880,698.46,523.25,659.25,783.99,1046.5];
   let step=0;
   const playNote=()=>{
     if(context.state==='suspended') void context.resume().then(()=>setMusicPrompt(false)).catch(()=>setMusicPrompt(true));
     const oscillator=context.createOscillator();
     const gain=context.createGain();
     oscillator.type='sine';
     oscillator.frequency.value=notes[step%notes.length];
     gain.gain.setValueAtTime(0,context.currentTime);
     gain.gain.linearRampToValueAtTime(muted?0:Math.max(.0001,volume/1000),context.currentTime+.035);
     gain.gain.exponentialRampToValueAtTime(.0001,context.currentTime+1.5);
     oscillator.connect(gain);gain.connect(context.destination);
     oscillator.start();oscillator.stop(context.currentTime+1.55);step++;
   };
   playNote();
   let resume:(()=>void)|undefined;
   if(context.state==='suspended'){
     setMusicPrompt(true);
     resume=()=>{void context.resume().then(()=>setMusicPrompt(false)).catch(()=>setMusicPrompt(true));};
     window.addEventListener('pointerdown',resume,{once:true});
     window.addEventListener('keydown',resume,{once:true});
   }
   const interval=window.setInterval(playNote,850);
   return()=>{window.clearInterval(interval);if(resume){window.removeEventListener('pointerdown',resume);window.removeEventListener('keydown',resume)}void context.close()};
 },[music,muted,volume]);
 const nav=['The magic','Christmas'];
 const reveal={hidden:{opacity:0,y:22},show:{opacity:1,y:0,transition:{duration:.65,ease:[.22,1,.36,1] as const}}};
 return <><Snowfall/><header className="topbar"><a className="brand" href="#home"><span className="brand-mark">✳</span><span>CHRISTMAS<span className="brand-small">WONDERLAND</span></span></a><nav className={menu?'nav open':'nav'}>{nav.map((x,i)=><a key={x} href={['#magic','#countdown'][i]} onClick={()=>setMenu(false)}>{x}</a>)}</nav><a className="top-cta" href="#countdown">Make a wish <span>↗</span></a><button className="menu-button" aria-label="Toggle navigation" onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button></header>
 <main id="home"><section className="hero"><div className="hero-bg"/><div className="hero-shade"/><div className="hero-content"><motion.div initial="hidden" animate="show" variants={reveal}><div className="eyebrow"><span/> THE MOST WONDERFUL TIME <span/></div><h1>Let the<br/><em>magic</em> find you.</h1><p className="hero-copy">A little wonder. A little warmth.<br/>A whole lot of Christmas.</p><a className="button-gold" href="#magic">Step into the wonder <ArrowRight size={16}/></a></motion.div></div><div className="hero-caption"><span>✧</span> SOMEWHERE UNDER THE NORTHERN SKY <span>✧</span></div><a className="scroll-cue" href="#magic"><span>SCROLL TO WANDER</span><ArrowDown size={15}/></a><div className="hero-index">01 <span>—</span> 03</div></section>
 <section className="intro section-pad" id="magic"><motion.div className="intro-copy" initial="hidden" whileInView="show" viewport={{once:true,amount:.35}} variants={reveal}><div className="eyebrow gold">A SEASON TO REMEMBER</div><h2>Come in from<br/>the <em>ordinary.</em></h2><p>Somewhere between the first snowfall and the last song, the world becomes a little softer. This is your invitation to slow down, look up, and let the season work its quiet magic.</p><a href="#countdown" className="text-link">Find your moment <ArrowRight size={15}/></a></motion.div><div className="tree-wrap"><div className={'tree-glow '+(lit?'lit':'')}/><div className="tree-star">✦</div><div className="tree-shape"><span/><span/><span/><span/><span/></div><div className="tree-lights">{Array.from({length:15},(_,i)=><button key={i} aria-label="Toggle Christmas lights" onClick={()=>setLit(!lit)} style={{left:`${19+(i%3)*27+(i%2)*4}%`,top:`${14+i*4.5}%`,animationDelay:`-${i*.3}s`}}/>)}</div><button className="tree-toggle" onClick={()=>setLit(!lit)}><span className={lit?'status-dot':''}/>{lit?'THE TREE IS GLOWING':'LIGHT THE TREE'} <span>↗</span></button><div className="tree-ground"/></div></section>
 <section className="count-section" id="countdown"><div className="count-bg"/><div className="count-inner"><div className="eyebrow">THE WAIT IS PART OF THE MAGIC</div><h2>Christmas is <em>coming.</em></h2><p>Make room for the little things.</p><Countdown/><div className="count-note"><Bell size={14}/> DECEMBER 25 — SAVE A LITTLE WONDER FOR US</div></div></section>
 <section className="globe-section"><div className="globe-copy"><div className="eyebrow gold">A MOMENT, JUST FOR YOU</div><h2>A little world<br/>of <em>your own.</em></h2><p>Close your eyes. Make a wish. Then give the snow a little whirl.</p><button className="button-gold" onClick={()=>setShaken(!shaken)}><Snowflake size={15}/> Shake the snow globe</button></div><button className={'globe '+(shaken?'shake':'')} onClick={()=>setShaken(false)} aria-label="Shake the snow globe"><div className="globe-shine"/>{Array.from({length:22},(_,i)=><i key={i} style={{left:`${12+(i*37)%76}%`,top:`${10+(i*23)%67}%`,animationDelay:`-${i*.25}s`}}/>)}<div className="globe-moon">☾</div><div className="globe-tree">♠</div><div className="globe-base"><span>MAKE A WISH</span><b>✦</b></div></button></section>
 <section className="gift-section"><div className="gift-intro"><div className="eyebrow">A LITTLE SOMETHING FOR YOU</div><h2>Go on. <em>Open one.</em></h2><p>There’s a little surprise waiting inside.</p></div><div className="gift-row">{[0,1,2].map((n)=><button className={'gift '+(opened===n?'opened':'')} key={n} onClick={()=>setOpened(opened===n?null:n)} aria-label={`Open gift ${n+1}`}><span className="gift-lid"/><span className="gift-box"><i/></span><span className="gift-ribbon">{opened===n?'A wish for you':'TAP TO OPEN'}</span>{opened===n&&<span className="gift-spark">✦</span>}</button>)}</div></section>
 <footer><div className="footer-top"><a className="brand" href="#home"><span className="brand-mark">✳</span><span>CHRISTMAS<span className="brand-small">WONDERLAND</span></span></a><p>May your days be merry,<br/>your nights be bright.</p><a href="#home" className="back-top">BACK TO THE STARS <ArrowRight size={14}/></a></div><div className="footer-bottom"><span>© 2025 CHRISTMAS WONDERLAND</span><span>MADE WITH LOVE & CHRISTMAS MAGIC <b>♥</b></span><span>SEE YOU UNDER THE MISTLETOE</span></div><div className="footer-stars">✦ &nbsp; ✧ &nbsp; ✦</div></footer></main>
 <div className="music-dock"><button className="music-main" onClick={()=>{setMusic(!music);setMusicPrompt(false)}} aria-label={music?'Pause music':'Play music'}>{music?<Pause size={16}/>:<Play size={16}/>}</button><div className="music-info"><span>{music?'NOW PLAYING':'MUSIC PAUSED'}</span><strong>{music?'A Winter’s Waltz':'A little Christmas music?'}</strong></div><button className="mute-button" onClick={()=>setMuted(!muted)} aria-label={muted?'Unmute':'Mute'}>{muted?<VolumeX size={17}/>:<Volume2 size={17}/>}</button><input aria-label="Volume" type="range" min="0" max="100" value={volume} onChange={e=>setVolume(+e.target.value)} style={{'--range':`${volume}%`} as React.CSSProperties}/><div className="music-bars" aria-hidden="true"><i/><i/><i/><i/></div>{musicPrompt&&<span className="music-toast">Tap anywhere to enable music <Music2 size={14}/></span>}</div>
 <AnimatePresence>{opened!==null&&<motion.div className="wish-modal" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={()=>setOpened(null)}><motion.div initial={{y:15,scale:.96}} animate={{y:0,scale:1}} exit={{y:10,scale:.97}} onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={()=>setOpened(null)} aria-label="Close"><X/></button><div className="eyebrow gold">A LITTLE MAGIC FOR YOU</div><div className="modal-star">✦</div><h2>{wishes[opened]?.title}</h2><p>{wishes[opened]?.copy}</p><div className="modal-foot"><Check size={15}/> WISH SENT WITH LOVE</div></motion.div></motion.div>}</AnimatePresence>{musicPrompt&&<button className="music-hint" onClick={()=>{setMusic(true);setMusicPrompt(false)}}>Enable Christmas music <Music2 size={14}/></button>}</>;
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);
