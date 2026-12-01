import { memo, useEffect, useRef, useState, type RefObject } from "react";
import { ConsultationLink } from "./ConsultationBooking";
import { agentSolutions } from "./AgentImplementation";
import "./FieldworkHome.css";

const chapters = [
  { title: "Deal signed. Who starts the kickoff?", copy: "Sales has the agreement. Delivery has the calendar. The customer waits.", tag: "Today", evidence: "Three places to look.", link: "/consulting/readiness", action: "Map the handoff" },
  { title: "Friday requested. Monday available.", copy: "Signing triggers an AI-drafted brief. The delivery lead checks both sources before promising a date.", tag: "First workflow", evidence: "Kickoff brief / draft", link: "/consulting/workflow-pilot", action: "Explore the pilot" },
  { title: "Make the check part of every handoff.", copy: "Kaisersol tests the check on past deals before rollout. Start with one handoff your team repeats every week.", tag: "Next customer", evidence: "A rule worth repeating.", link: "/consulting/readiness", action: "Find your first AI-native workflow" },
] as const;

// An original stack of section cuts through a bent, hollow lens.
const Lens = memo(function Lens() {
  const paths = Array.from({length: 57}, (_,i) => {
    const u = i/56, phi = (u-.5)*1.95, pts = Array.from({length: 101}, (_,j) => {
      const t = j*Math.PI/50, r = (103 + 19*Math.cos(t*3 + u*2))*(.86+.14*Math.sin(Math.PI*u));
      const x = r*Math.cos(t), y = r*.75*Math.sin(t), z = (u-.5)*150;
      const a = x*Math.cos(phi)-y*Math.sin(phi), b = x*Math.sin(phi)+y*Math.cos(phi);
      return `${j?"L":"M"}${(232+a*.76+z*.87-b*.17).toFixed(1)},${(185+b*.95+z*.44-a*.32).toFixed(1)}`;
    });
    return <path key={i} d={pts.join("")+"Z"} fill="#101c24" stroke="url(#fw-metal)" strokeWidth="1.25"/>;
  });
  return <svg viewBox="0 0 460 365" role="img" aria-label="A sculpted lens made of fine metallic cross sections">
    <defs><linearGradient id="fw-metal" x2="1" y2=".6"><stop stopColor="#638d8d"/><stop offset=".24" stopColor="#affaac"/><stop offset=".49" stopColor="#e4efcf"/><stop offset=".7" stopColor="#7797bb"/><stop offset="1" stopColor="#2b4e56"/></linearGradient></defs>
    <g aria-hidden="true" fill="none" stroke="#719795" opacity=".55"><ellipse cx="230" cy="298" rx="158" ry="19" strokeDasharray="2 7"/><path d="M37 67v-12h14m345 0h14v12M37 283v12h14m345 0h14v-12"/></g>
    <g className="fw-lens">{[0,1,2].map(n=><g className="fw-optical-bank" key={n}>{paths.slice(n*19,(n+1)*19)}</g>)}</g>
  </svg>;
});

function CustomerRequest() {
  return <blockquote className="fw-customer-request"><small>Customer email</small>“Can we go live by Friday?”</blockquote>;
}

function Specimen({index}:{index:number}) {
  const c=chapters[index];
  return <div className="fw-record-sheet"><small>Exhibit 0{index+1} / {c.tag}</small><h2>{c.evidence}</h2>
    {index===0 ? <div className="fw-slips">{[["Sales / agreement","Signed"],["Delivery / calendar","Unconfirmed"]].map(([label,value])=><div key={label}><small>{label}</small><b className="fw-slip-status">{value}</b><i aria-hidden="true"/></div>)}</div>
      : index===1 ? <div className="fw-sources">{[["Friday","Customer email","“Can we go live by Friday?”"],["Monday","Delivery calendar","Friday: fully booked. Monday: launch slot open."]].map(([day,source,excerpt])=><details key={source}><summary><b>{day}</b> {source}</summary><p>{excerpt}</p></details>)}</div>
      : <dl className="fw-ledger"><div><dt>Trigger</dt><dd>Agreement signed</dd></div><div><dt>Check</dt><dd>Requested date vs. team capacity</dd></div><div><dt>Measure</dt><dd>Time to kickoff · missed commitments</dd></div></dl>}
    </div>;
}

export default function FieldworkHome({titleRef,onBook}:{titleRef:RefObject<HTMLHeadingElement>;onBook:()=>void}) {
  const main = useRef<HTMLDivElement>(null);
  const [chapter,setChapter] = useState(0);
  const [paused,setPaused] = useState(false);
  const pausedRef = useRef(false);
  const syncMotion = useRef<()=>void>(()=>{});
  useEffect(()=>{
    const lens = main.current?.querySelector(".fw-lens");
    if(!lens) return;
    const motion=lens.animate([
      {transform:"perspective(520px) rotateY(-17deg) rotateZ(-5deg)"},
      {transform:"perspective(520px) rotateY(18deg) rotateZ(5deg)"},
    ],{duration:6200,direction:"alternate",iterations:Infinity,easing:"ease-in-out"});
    const animations=[motion,...Array.from(lens.querySelectorAll(".fw-optical-bank"),(bank,i)=>bank.animate(
      [{transform:"translate(0,0)"},{transform:`translate(${(i-1)*23}px,${(i-1)*11}px)`}],
      {duration:6200,direction:"alternate",iterations:Infinity,easing:"ease-in-out"}))];
    let visible=false;
    const sync=()=>animations.forEach(a=>visible&&!document.hidden&&!pausedRef.current?a.play():a.pause());
    syncMotion.current=sync;
    sync();
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();});
    observer.observe(lens.ownerDocument.querySelector(".fw-optic")!);
    document.addEventListener("visibilitychange",sync);
    return ()=>{observer.disconnect();document.removeEventListener("visibilitychange",sync);animations.forEach(a=>a.cancel());};
  },[]);
  useEffect(()=>{
    pausedRef.current=paused;
    syncMotion.current();
  },[paused]);
  useEffect(()=>{
    const sheet=main.current?.querySelector(".fw-record-sheet");
    const turn=sheet?.animate([{opacity:.55,transform:"translateY(12px)"},{opacity:1,transform:"none"}],{duration:360,easing:"ease-out"});
    return ()=>turn?.cancel();
  },[chapter]);
  useEffect(()=>{
    const root=main.current;
    if(!root) return;
    const cards=Array.from(root.querySelectorAll<HTMLElement>(".fw-chapter"));
    let frame=0;
    function update(){
      frame=0;
      let next=0;
      cards.forEach((card,i)=>{if(card.getBoundingClientRect().top<=innerHeight*.55) next=i;});
      setChapter(next);
      root?.style.setProperty("--fw-scroll",String(Math.min(1,Math.max(0,-root.getBoundingClientRect().top/innerHeight))));
    }
    function queue(){if(!frame) frame=requestAnimationFrame(update);}
    update(); window.addEventListener("scroll",queue,{passive:true}); window.addEventListener("resize",queue);
    return ()=>{window.removeEventListener("scroll",queue);window.removeEventListener("resize",queue);cancelAnimationFrame(frame);};
  },[]);
  const current=chapters[chapter];
  return <div ref={main} className="fw-preview" data-paused={paused}>
    <section id="top" className="fw-hero"><div className="fw-index"><span>KAISERSOL &nbsp;/&nbsp; FIELDWORK</span><span>STUDY NO. 01</span></div>
      <div className="fw-hero-grid"><div><p className="fw-kicker">Independent AI consulting</p>
        <h1 id="landing-title" ref={titleRef} tabIndex={-1}>The work <br/>comes <em>first.</em></h1>
        <p className="fw-deck">Find where AI helps. Test it on real work. Keep your team in control.</p>
        <div className="fw-entry"><a className="fw-cta" href="#field-method">Follow a case <span aria-hidden="true">↓</span></a><a href="#field-engagements">Find an engagement →</a></div>
      </div><div className="fw-optic"><Lens/><div><span>FIG. A &nbsp; / &nbsp; SECTION THROUGH A DECISION</span><button type="button" onClick={()=>setPaused(v=>!v)}>{paused?"Play":"Pause"} lens</button></div></div></div>
      <div className="fw-axis"><span>01 &nbsp; Observe</span><span>02 &nbsp; Experiment</span><span>03 &nbsp; Decide</span></div>
    </section>
    <section id="field-method" className="fw-method"><div className="fw-index"><span>BECOMING AI-NATIVE</span><span>ILLUSTRATIVE CASE &nbsp;/&nbsp; CUSTOMER KICKOFF</span></div>
      <div className="fw-case-grid"><aside className="fw-record" aria-label="Current field note"><div><span>FIELD NOTES</span><span>0{chapter+1} / 03</span></div>
        <CustomerRequest/><Specimen key={current.tag} index={chapter}/>
        <div className="fw-meter" aria-hidden="true">{chapters.map((c,i)=><i key={c.tag} data-lit={i<=chapter}/>)}</div></aside>
        <div>{chapters.map((c,i)=><article className="fw-chapter" key={c.tag} id={i===1?"claim-review":undefined}><small>0{i+1} &nbsp;/&nbsp; {c.tag}</small><h2>{c.title}</h2><p>{c.copy}</p>
          <div className="fw-inline-specimen"><CustomerRequest/><Specimen index={i}/></div><a href={c.link}>{c.action} →</a></article>)}</div>
      </div></section>
    <section id="field-engagements" className="fw-engagements"><div className="fw-index"><span>WORK WITH KAISERSOL</span><span>ENGAGEMENT INDEX</span></div>
      <h2 id="engagements">Start with your decision.</h2><div className="fw-offers">{[
        ["01","Find a starting point","Ranked workflow shortlist","/consulting/readiness","M8 37h15m-15-9h29M8 19h41M8 10h54"],
        ["02","Build a pilot","Tested workflow",agentSolutions,"M8 24h15l8-13h10l10 23h10l6-10h13"],
        ["03","Hand it over","Team playbook","/consulting/adoption","M6 22h19m0-8v16h17m-17-16h17m2 0h21m-21 16h31"],
      ].map(([n,title,copy,href,path])=><a href={href} key={n}><svg viewBox="0 0 90 45" width="100" height="48" aria-hidden="true"><path d={path} fill="none" stroke="currentColor" strokeWidth="2.5"/></svg><strong>{title}</strong><span>{copy}</span><b aria-hidden="true">→</b></a>)}</div>
      <nav className="fw-platforms" id="agent-implementation" aria-label="Agent implementation guides">{[
        ["cowork","claude","Claude Cowork"],["dots","openai","OpenAI dots"],["grok","grok","Grok Bot"],["openbot","openbot","OpenBot"],
      ].map(([slug,icon,label])=><a key={slug} href={`/solutions/agent-implementation/${slug}.html`}><img src={`/solutions/agent-implementation/${icon}.svg`} width="28" height="28" alt=""/>{label}</a>)}</nav></section>
    <section id="first-conversation" className="fw-close"><h2>Bring us one recurring job.</h2><ConsultationLink onBook={onBook}/></section>
  </div>;
}
