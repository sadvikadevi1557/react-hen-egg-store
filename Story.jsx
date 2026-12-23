import { Link } from "react-router-dom";
import { varieties } from "./commerce";
import { money } from "./store";
import { openingMs, playStory, savedStep } from "./storyControls";
import React, { useEffect, useRef, useState } from "react";
import Landscape from "./Farm";
import { Egg } from "./Egg";
import { journey } from "./store";

const Farm = React.memo(Landscape);
const Bowl = React.memo(function Bowl({ front, kinds, hint }) {
  const glass = "M110 220C128 524 552 524 570 220Q340 303 110 220Z";
  return front ? (
    <g fill="none" strokeLinecap="round">
      <path
        d={glass}
        fill="url(#glass)"
        fillOpacity=".4"
        stroke="#396759"
        strokeWidth="5"
      />
      <path
        d="M150 259Q167 340 233 372M254 383l13 5M518 292q-10 28 -29 45M121 225Q326 294 559 225"
        stroke="white"
        strokeWidth="11"
      />
    </g>
  ) : (
    <g>
      <circle cx="340" cy="283" r="233" fill="#fbe8ab" />
      <ellipse cx="340" cy="459" rx="218" ry="19" fill="#e2d8b6" />
      <path d={glass} fill="#8ebeb6" stroke="#396759" strokeWidth="6" />
      <ellipse
        cx="340"
        cy="220"
        rx="230"
        ry="45"
        fill="#d7ebe2"
        stroke="#396759"
        strokeWidth="6"
      />
      {[
        [279, 361, 33, 0],
        [395, 366, 70, 1],
        [215, 284, -32, 1],
        [465, 279, 28, 0],
        [278, 233, -8, 2],
        [401, 238, 20, 1],
      ].map(([x, y, a], n) => (
        <g key={x} transform={"translate("+x+" "+y+")"}><g key={kinds[n]} className="settle" style={{animationDelay:n*.04+"s"}}><ellipse cy="46" rx="51" ry="23" fill="#223f36" opacity=".18"/><Egg kind={kinds[n]} y={hint===n?-16:0} angle={a} size={1.23}/></g></g>
      ))}
    </g>
  );
});
function Breakfast({ dish }) {
  if (dish === "sunny") return <g className="serve">
    <path d="M-134 33C-168-40-93-57-70-97S34-156 69-104C101-60 151-62 142 20S71 84 42 115S-111 119-134 33" fill="#fffdf2" stroke="#dd8c28" strokeWidth="8"/>
    <circle r="67" fill="url(#yolk)"/><path d="M-45-21Q-34-47-11-47" stroke="#fff1a0" strokeWidth="11" strokeLinecap="round" fill="none"/>
  </g>;
  return <g className="serve">
    {dish === "toast" && <g transform="rotate(12)">
      <path d="M-97-40C-156-147 145-175 98-44V112Q0 136-97 112Z" fill="#e6a358" stroke="#903c19" strokeWidth="15"/>
      <path d="M-88-44Q-109-119 6-114T86-43V95H-88Z" fill="#ffd992"/>
      <path d="M-68 77Q-114 21-61-49T55-58Q103-4 61 74Z" fill="#81a450"/>
    </g>}
    {[-1,1].map(side => <g key={side} transform={"translate("+side*(dish==="toast"?40:66)+" "+side*29+") rotate(24)"}>
      <path d="M0-91C-57-91-96 83 0 83S57-91 0-91" fill="ivory" stroke="#efdbb6" strokeWidth="6"/>
      <circle cy="18" r="40" fill="url(#yolk)"/>
    </g>)}
  </g>;
}
function Pan({ reveal, dish }) {
  return (
    <g>
      <circle cx="340" cy="301" r="234" fill="#ffde83" />
      <path
        d="M453 178L581 42Q623 21 630 77L480 217"
        fill="url(#wood)"
        stroke="#482c19"
        strokeWidth="9"
      />
      <circle
        cx="340"
        cy="301"
        r="200"
        fill="#173e30"
        stroke="url(#steel)"
        strokeWidth="14"
      />
      <circle cx="340" cy="301" r="166" fill="url(#iron)" />
      <path d="M506 167l85-90" stroke="#ffce85" strokeWidth="7" opacity=".55" strokeLinecap="round"/>
      <g transform="translate(340 301)" opacity={reveal}>
        {Array.from({length:22},(_,n)=><g key={n} transform={"rotate("+n*137+") translate(0 "+(142+(n%4)*5)+")"}>
          <circle className="bubble" style={{animationDelay:-n*.21+"s"}} r={3+n%6} fill="#ffe58b" stroke="#fff8ce"/>
        </g>)}
      </g>
      {dish!=="omelette" ? <g key={dish} transform={"translate(340 301) scale("+reveal+")"}><Breakfast dish={dish}/></g> :
      <g className={reveal>.85?"cooked":""} transform={`translate(340 301) scale(${reveal}) rotate(-21)`}>
        <ellipse className="folding" rx="149" ry="122" fill="#ffcf57"/>
        <path
          d="M-150 -8C-144 -184 135 -201 157 -11Q150 53 110 28Q33 65 -32 35Q-142 58 -150 -8"
          fill="#da781e"
        />
        <path
          d="M-150 -8Q-143 -125 -42 -138Q109 -162 157 -11Q147 20 112 6Q49 35 -1 10Q-79 32 -150 -8"
          fill="url(#fold)"
        />
        <path
          d="M-117 -39Q-82 -125 19 -115M55 -104l27 15"
          stroke="#ffe888"
          fill="none"
          strokeWidth="12"
          strokeLinecap="round"
        />
        {Array.from({ length: 22 }, (_, i) => (
          <rect className="herb" style={{animationDelay:i*.016+"s"}}
            key={i}
            width="17"
            height="7"
            rx="3"
            fill={["#47712b", "#e38e13", "#fff097"][i % 3]}
            transform={`translate(${((i * 71) % 194) - 97} ${((-i * 29) % 68) - 8}) rotate(${53 * i})`}
          />
        ))}
        <path
          fill="#78ab43"
          d="M0 -55Q-60 -60 -47 -95Q-7 -99 0 -55Q4 -111 42 -101Q50 -64 0 -55"
        />
      </g>}
      {reveal>.93 && <g fill="none" stroke="#fff8d9" strokeLinecap="round" strokeWidth="8">
        {[0,1,2].map(n=><path className="steam" key={n} style={{animationDelay:-n*.61+"s"}} d={"M"+(290+n*45)+" 193q-26-28 0-52t0-52"}/>)}
      </g>}
    </g>
  );
}
function Scene({ p, kinds, dish, hint }) {
  const j = journey(p);
  const split = j.crack;
  const shell = Math.min(1, (1 - j.reveal) * 2);
  return (
    <svg
      className={p === 0 ? "scene opening" : "scene"}
      viewBox="0 0 680 550"
      aria-hidden="true"
    >
      <defs>
        <clipPath id="bounds"><rect width="680" height="550"/></clipPath>
        {Object.entries({
          steel:["#aec7b1","#305545","#122b22","#759685"],
          glass:["#3f998e","#e9ffff","#83ced1","#318479"],
          wood:["#602e1a","#c17b38","#763b1b"],
          fold:["#ffe77c","#ffc021","#ee9519"],
        }).map(([id,colors])=><linearGradient key={id} id={id} x2="0.5" y2="1">
          {colors.map((color,n)=><stop key={color} offset={n/(colors.length-1)} stopColor={color}/>)}
        </linearGradient>)}
        <radialGradient id="iron"><stop stopColor="#38594a"/><stop offset="1" stopColor="#10271e"/></radialGradient>
        <radialGradient id="yolk" cx=".38" cy=".33" r=".67"><stop stopColor="#ffdf39"/><stop offset="1" stopColor="#fa850d"/></radialGradient>
        {[1, -1].map((side) => (
          <clipPath key={side} id={"half" + side}>
            <path
              d={`M${-60 * side} -70H0L-9 -18L7 -8L-6 8L8 21L0 70H${-60 * side}Z`}
            />
          </clipPath>
        ))}
      </defs>
      <g clipPath="url(#bounds)">
      <g transform={`translate(0 ${j.farm})`}>
        <Farm lift={j.lift} />
      </g>
      <g transform={`translate(0 ${j.bowl})`}>
        <Bowl kinds={kinds} hint={hint} />
      </g>
      <g transform={`translate(0 ${j.pan})`}>
        <Pan reveal={j.reveal} dish={dish} />
      </g>
      <g transform={`translate(${j.x} ${j.y})`}>
        {p === 0 && (
          <g
            className="egg-glints"
            fill="#ffd248"
            stroke="#a4590c"
            strokeWidth="2"
          >
            <path d="M-68 -47 Q-65 -28 -52 -27 Q-65 -24 -68 -7 Q-71 -24 -84 -27 Q-71 -28 -68 -47Z" />
            <path d="M48 -79 Q51 -61 65 -59 Q51 -57 48 -39 Q45 -57 31 -59 Q45 -61 48 -79Z" />
            <path d="M68 -16 L72 -5 82 -1 72 3 68 15 64 3 54 -1 64 -5Z" />
          </g>
        )}
        <g className={p === 0 ? "lay" : ""}>
          <g opacity={split * (1 - j.reveal)}>
            <ellipse
              rx="57"
              ry={51 + split * 23}
              fill="#fffbe2"
              stroke="#dfc368"
              strokeWidth="2"
            />
            <circle r="37" fill="url(#yolk)" />
            <ellipse cx="-12" cy="-14" rx="11" ry="7" fill="#ffdf73" />
          </g>
          <g
            transform={`rotate(${split ? 360 : j.spin})`}
            opacity={split ? 0 : 1}
          >
            <Egg marked kind={p<.5?0:kinds[6]} y={hint===6?-16:0} />
            {p>.56 && <path d="M0-50L-9-18 7-8-6 8 8 21" stroke="#673e23" strokeWidth="3" fill="none"/>}
          </g>
          {split > 0 &&
            [1, -1].map((side) => (
              <g
                key={side}
                opacity={shell}
                transform={`translate(${-side * split * 145} ${-split * 115}) rotate(${side * split * 68})`}
              >
                <g clipPath={`url(#half${side})`}>
                  <Egg marked kind={p<.5?0:kinds[6]} y={hint===6?-16:0} />
                </g>
              </g>
            ))}
        </g>
      </g>
      <g transform={`translate(0 ${j.bowl})`}>
        <Bowl front />
        <g key={kinds.join("")} className="shine" fill="#fff">
          <path d="M119 146l6 21 19 6-19 5-6 22-5-22-19-5 19-6zM520 105l5 20 18 4-18 6-5 20-6-20-18-6 18-4z"/>
        </g>
      </g>
    </g></svg>
  );
}
const copy = [
  ["From the nest", "Good mornings", "start here.", "Meet Henrietta, the hen behind our morning ritual. Follow her speckled egg from the nest to your breakfast table."],
  ["Meet the collection", "Different shells.", "Your perfect mix.", "Pick your shell colors to preview a dozen. Tap an egg in the bowl to meet its variety."],
  ["From farm to fork", "Crack a little", "happiness.", "A buttery fold or a golden yolk? Pick your breakfast and we’ll show you how to make it."],
];
const dishes = [
  ["omelette", "Omelette", "Garden omelette", 12],
  ["sunny", "Sunny-side up", "Sunny-side up", 8],
  ["toast", "Egg toast", "Boiled egg toast", 18],
  ["boiled", "Boiled", "Chive boiled eggs", 15],
];
const slots = [[279,361],[395,366],[215,284],[465,279],[278,233],[401,238],[340,269]];
const combinations = [[0,1],[0,2],[1,2],[0,1,2]];
function Frame({p, go, onRecipe, onMix, stop}) {
  const i = journey(p).stage;
  const [colors, setColors] = useState([0,1,2]);
  const [dish, choose] = useState(dishes[0]);
  const [hello, greet] = useState(false);
  const [hint, setHint] = useState(null);
  const [label, title, sub, description] = copy[i];
  const stable = p === i / 2;
  const kinds = slots.map((_, index) => colors[[0, 1, 1, 0, 2, 2, 0][index] % colors.length]);
  useEffect(() => { greet(false); setHint(null); }, [i]);
  function toggle(k) {
    setColors(old => old.includes(k)
      ? old.length > 1 ? old.filter(n => n !== k) : [0,1,2]
      : [...old,k]);
  }
  function surprise() {
    const options = combinations.filter(c => c.length !== colors.length || c.some(k => !colors.includes(k)));
    setColors(options[Math.floor(Math.random()*options.length)]);
  }
  const counts = [0,1,2].map(k => colors.includes(k) ? 12/colors.length : 0);
  const destinations = ["shop","builder","recipes"];
  return <div className="frame wrap">
    <div className="intro">
      <div className="eyebrow" aria-live="polite"><span /> 0{i+1} · {label}</div>
      <h1>{title}<br/><em>{sub}</em></h1>
      <p>{description}</p>
      {i === 1 && <div className="pickers" role="group" aria-label="Shell colors">
        {varieties.map((v,k) => <button key={v.id} aria-pressed={colors.includes(k)}
          onClick={()=>toggle(k)}><b style={{background:v.shell[1]}}/>{v.id}</button>)}
        <button onClick={surprise}>Surprise me</button>
      </div>}
      {i === 2 && <div className="pickers" role="group" aria-label="Breakfast">
        {dishes.map(option => <button key={option[0]} aria-pressed={dish === option}
          onClick={()=>choose(option)}>{option[1]}</button>)}
      </div>}
      {i > 0 && <div role="status" className="story-summary">
        {i === 1 ? counts.map((n,k)=>n ? n+" "+varieties[k].id : null).filter(Boolean).join(" · ")
          : dish[2]+" · "+dish[3]+" min · 2 servings"}
      </div>}
      <div className="story-actions">
        <a className="primary" href={"#"+destinations[i]} onClick={()=>{
          stop();
          if(i===1) onMix(counts);
          if(i===2) onRecipe({id:dish[0]});
        }}>{["Explore our eggs","Build this box","View recipe"][i]} <span aria-hidden="true">→</span></a>
        {i===0 ? <button className="story-link" onClick={()=>go(1)}>Follow the journey ↓</button>
          : <a href="#shop" className="story-link" onClick={stop}>{i===1?"All varieties":"Shop eggs"}</a>}
      </div>
    </div>
    <div className="stage-art" onPointerMove={event=>{
      if (i || event.pointerType!=="mouse") return;
      const el=event.currentTarget;
      const box=el.getBoundingClientRect();
      el.style.setProperty("--tilt", ((event.clientX-box.left)/box.width-.5)*10+"deg");
    }} onPointerLeave={e=>e.currentTarget.style.removeProperty("--tilt")}>
      <Scene p={p} kinds={kinds} dish={dish[0]} hint={hint}/>
      {stable && i===0 && <>
        <button className="hen-hit" aria-label={hello?"Henrietta says good morning, sunshine!":"Say hello to Henrietta"} aria-pressed={hello}
          onClick={()=>greet(!hello)}><span>{hello?"Good morning, sunshine!":"Say hi to Henrietta"}</span></button>
      </>}
      {stable && i===1 && <>
        {slots.map(([x,y],n)=>{
          const v=varieties[kinds[n]];
          return <Link key={n} className="egg-hit" to={"/eggs/"+v.id} state={{fromShop:true}}
            aria-label={v.name+" · "+money(v.price)+" per dozen"}
            style={{left:x/6.8+"%",top:y/5.5+"%"}}
            onMouseEnter={()=>setHint(n)} onMouseLeave={()=>setHint(null)}
            onFocus={()=>setHint(n)} onBlur={()=>setHint(null)}/>;
        })}
        <div className="bowl-note" aria-live="polite">{hint===null?"Explore the eggs ↗":varieties[kinds[hint]].name+" · "+money(varieties[kinds[hint]].price)+"/dozen"}</div>
      </>}
      <span className="sr">{["Henrietta lays a speckled egg in her nest.","A glass bowl of selected eggs.",dish[2]+" in the breakfast illustration."][i]}</span>
    </div>
    <div className="chapters" role="group" aria-label="Egg story scenes">
      {["Nest","Bowl","Pan"].map((name,k)=><button key={name} aria-pressed={i===k} onClick={()=>go(k)}>
        <span>0{k+1}</span> {name}</button>)}
      <div className="track"><div style={{transform:"scaleX("+p+")"}}/></div>
      <button onClick={()=>go((i+1)%3)}>{["To the bowl ↓","To the pan ↓","Replay ↻"][i]}</button>
    </div>
  </div>;
}
export default function Story({onRecipe,onMix}) {
  const ref=useRef(null), controls=useRef(null);
  const [start,setStart]=useState(()=>({step:savedStep()}));
  const [p,setP]=useState(start.step/2);
  const [still,setStill]=useState(()=>matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(()=>{
    const media=matchMedia("(prefers-reduced-motion: reduce)");
    const change=()=>{controls.current?.stop();setStill(media.matches);setStart({step:savedStep()});};
    media.addEventListener("change",change);
    return ()=>media.removeEventListener("change",change);
  },[]);
  React.useLayoutEffect(()=>{
    setP(start.step/2);
    if(still) return;
    const dispose=playStory(ref.current,start.step,progress=>{
      if(progress===0 && start.step!==0) setStart({step:0});
      setP(progress);
    },window,controls);
    return ()=>{controls.current=null;dispose();};
  },[still,start]);
  function go(step) {
    if (!still && p === (step-1)/2 && controls.current?.advance()) return;
    controls.current?.stop();
    try {localStorage.setItem("yolkfolk.story.step.v1",String(step));} catch {}
    setStart({step});
    window.scrollTo(0,0);
  }
  return <section ref={ref} className="journey" aria-label="From nest to breakfast"
    style={{"--steps":still?0:2-start.step,"--opening":openingMs+"ms"}}>
    <Frame p={p} go={go} stop={()=>controls.current?.stop()} onRecipe={onRecipe} onMix={onMix}/>
  </section>;
}
