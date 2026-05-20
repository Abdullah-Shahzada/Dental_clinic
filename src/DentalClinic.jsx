
// ============================================================
// STUDIO DENTISTICO ROSSETTI — Complete AI-Powered Website
// All 12 n8n automation flows integrated
// Stack: Retell AI + Twilio + WhatsApp API + n8n + Cal.com + Brevo
// ============================================================
// HOW TO USE:
// 1. Replace N8N_BASE with your Railway n8n URL
// 2. Replace CAL_URL with your Cal.com booking URL
// 3. Replace WHATSAPP_NUMBER with your Twilio Italian number
// 4. Deploy as a React app (Vite / CRA / Vercel)
// ============================================================

import { useState, useEffect, useRef, useCallback } from "react";

// ── CONFIG (replace with real values) ─────────────────────────
const N8N   = "https://YOUR-N8N.railway.app/webhook";
const CAL   = "https://cal.com/YOUR-USERNAME/visita-dentistica";
const WH    = { flows: {
  newLead:       `${N8N}/new-lead`,          // Flow 2
  waitlist:      `${N8N}/waitlist`,           // Flow 5
  intake:        `${N8N}/intake-form`,        // Flow 6
  chat:          `${N8N}/chatbot-session`,    // Flow 1
  review:        `${N8N}/request-review`,     // Flow 7
  referral:      `${N8N}/referral-track`,     // Flow 8
  dashboard:     `${N8N}/dashboard-data`,     // Flow 12
  missedCall:    `${N8N}/missed-call`,        // Flow 3
  booking:       `${N8N}/booking-confirm`,    // Flow 4
}};

const CLINIC = {
  name:      "Studio Dentistico Rossetti",
  tag:       "Il tuo sorriso, la nostra passione",
  phone:     "+39 02 1234 5678",
  wa:        "393471234567",
  email:     "info@studiodentisticorossetti.it",
  address:   "Via Roma 42, Milano 20121",
  maps:      "https://maps.google.com/?q=Via+Roma+42+Milano",
  greview:   "https://g.page/r/YOUR-REVIEW-ID/review",
  hours:     [["Lun – Ven","08:30 – 19:30"],["Sabato","09:00 – 14:00"],["Domenica","Chiuso"]],
};

// ── GLOBAL STYLES ──────────────────────────────────────────────
const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=DM+Sans:wght@300;400;500;600&display=swap');
  *{box-sizing:border-box;margin:0;padding:0}
  html{scroll-behavior:smooth}
  body{background:#080C10;color:#D0C8B8;font-family:'DM Sans',sans-serif;overflow-x:hidden}
  ::-webkit-scrollbar{width:6px}::-webkit-scrollbar-track{background:#0A0F14}::-webkit-scrollbar-thumb{background:#2A2018;border-radius:3px}
  input,textarea,select{font-family:'DM Sans',sans-serif}
  a{text-decoration:none}
  @keyframes fadeUp{from{opacity:0;transform:translateY(28px)}to{opacity:1;transform:translateY(0)}}
  @keyframes fadeIn{from{opacity:0}to{opacity:1}}
  @keyframes pulse{0%,100%{opacity:1}50%{opacity:.5}}
  @keyframes spin{to{transform:rotate(360deg)}}
  @keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
  @keyframes waPulse{0%,100%{box-shadow:0 4px 20px rgba(37,211,102,.4)}50%{box-shadow:0 4px 36px rgba(37,211,102,.8)}}
  @keyframes chatSlide{from{transform:translateY(20px) scale(.95);opacity:0}to{transform:translateY(0) scale(1);opacity:1}}
  @keyframes goldShimmer{0%{background-position:200%}100%{background-position:-200%}}
  @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-12px)}}
  @keyframes ripple{to{transform:scale(4);opacity:0}}
  .fade-up{animation:fadeUp .7s ease both}
  .delay-1{animation-delay:.1s}.delay-2{animation-delay:.2s}.delay-3{animation-delay:.3s}.delay-4{animation-delay:.4s}
  @media(max-width:768px){.hide-mob{display:none!important}.mob-col{flex-direction:column!important}.mob-full{width:100%!important}}
`;

// ── UTILS ──────────────────────────────────────────────────────
async function post(url, data) {
  try {
    await fetch(url, { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({...data, ts: new Date().toISOString(), source:"website"}) });
    return true;
  } catch { return false; }
}

function useForm(init) {
  const [v, setV] = useState(init);
  const set = k => e => setV(p => ({...p, [k]: e.target.value}));
  const reset = () => setV(init);
  return [v, set, reset];
}

// ── MINI UI ────────────────────────────────────────────────────
const Gold = ({children, onClick, loading, small, outline, style={}}) => (
  <button onClick={onClick} disabled={loading} style={{
    background: outline ? "transparent" : loading ? "rgba(212,175,55,.35)" : "linear-gradient(135deg,#D4AF37,#B8962E)",
    color: outline ? "#D4AF37" : "#080C10",
    border: outline ? "1px solid rgba(212,175,55,.5)" : "none",
    borderRadius:8, padding: small ? "8px 18px":"13px 28px",
    fontSize: small?12:13, fontWeight:700, letterSpacing:".08em", textTransform:"uppercase",
    cursor: loading?"not-allowed":"pointer", transition:"all .2s", ...style,
  }}
    onMouseEnter={e=>{if(!loading)e.currentTarget.style.opacity=".85"}}
    onMouseLeave={e=>e.currentTarget.style.opacity="1"}
  >{loading?"⏳ Invio...":children}</button>
);

const Inp = ({label, ...p}) => (
  <div style={{display:"flex",flexDirection:"column",gap:5}}>
    {label&&<label style={{color:"#8A8070",fontSize:11,letterSpacing:".1em",textTransform:"uppercase"}}>{label}</label>}
    <input {...p} style={{background:"rgba(255,255,255,.04)",border:"1px solid rgba(212,175,55,.2)",borderRadius:8,padding:"11px 14px",color:"#E8E0D0",fontSize:14,outline:"none",...(p.style||{})}}
      onFocus={e=>e.target.style.borderColor="rgba(212,175,55,.6)"}
      onBlur={e=>e.target.style.borderColor="rgba(212,175,55,.2)"}/>
  </div>
);

const Sel = ({label, children, ...p}) => (
  <div style={{display:"flex",flexDirection:"column",gap:5}}>
    {label&&<label style={{color:"#8A8070",fontSize:11,letterSpacing:".1em",textTransform:"uppercase"}}>{label}</label>}
    <select {...p} style={{background:"#10181F",border:"1px solid rgba(212,175,55,.2)",borderRadius:8,padding:"11px 14px",color:"#E8E0D0",fontSize:14,outline:"none",cursor:"pointer",...(p.style||{})}}>{children}</select>
  </div>
);

const TA = ({label, ...p}) => (
  <div style={{display:"flex",flexDirection:"column",gap:5}}>
    {label&&<label style={{color:"#8A8070",fontSize:11,letterSpacing:".1em",textTransform:"uppercase"}}>{label}</label>}
    <textarea {...p} style={{background:"rgba(255,255,255,.04)",border:"1px solid rgba(212,175,55,.2)",borderRadius:8,padding:"11px 14px",color:"#E8E0D0",fontSize:14,outline:"none",resize:"vertical",minHeight:90,...(p.style||{})}}
      onFocus={e=>e.target.style.borderColor="rgba(212,175,55,.6)"}
      onBlur={e=>e.target.style.borderColor="rgba(212,175,55,.2)"}/>
  </div>
);

const Card = ({children, style={}}) => (
  <div style={{background:"rgba(255,255,255,.03)",border:"1px solid rgba(212,175,55,.12)",borderRadius:16,padding:"28px 24px",...style}}>{children}</div>
);

const Badge = ({children, color="#D4AF37"}) => (
  <span style={{background:`${color}18`,color,border:`1px solid ${color}30`,borderRadius:20,fontSize:11,fontWeight:600,padding:"3px 10px",letterSpacing:".06em"}}>{children}</span>
);

const Divider = () => <div style={{height:1,background:"linear-gradient(90deg,transparent,rgba(212,175,55,.2),transparent)",margin:"3rem 0"}}/>;

// ── NAVBAR ─────────────────────────────────────────────────────
function Navbar() {
  const [scrolled,setScrolled] = useState(false);
  const [open,setOpen] = useState(false);
  useEffect(()=>{
    const h=()=>setScrolled(window.scrollY>50);
    window.addEventListener("scroll",h); return()=>window.removeEventListener("scroll",h);
  },[]);
  const links=[["#home","Home"],["#servizi","Servizi"],["#come-funziona","Come Funziona"],["#team","Team"],["#prenota","Prenota"],["#contatti","Contatti"]];
  return(
    <nav style={{position:"fixed",top:0,left:0,right:0,zIndex:1000,
      background:scrolled?"rgba(8,12,16,.96)":"transparent",
      backdropFilter:scrolled?"blur(16px)":"none",
      borderBottom:scrolled?"1px solid rgba(212,175,55,.12)":"none",
      transition:"all .35s ease",padding:"0 clamp(1rem,4vw,3rem)"}}>
      <div style={{maxWidth:1280,margin:"0 auto",display:"flex",alignItems:"center",justifyContent:"space-between",height:72}}>
        <a href="#home" style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:38,height:38,background:"linear-gradient(135deg,#D4AF37,#F5E195)",borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,boxShadow:"0 4px 12px rgba(212,175,55,.3)"}}>✦</div>
          <div>
            <div style={{color:"#F5E195",fontSize:15,fontWeight:700,fontFamily:"'Playfair Display',serif",lineHeight:1.1}}>Studio Dentistico</div>
            <div style={{color:"#D4AF37",fontSize:10,letterSpacing:".14em",textTransform:"uppercase"}}>Rossetti — Milano</div>
          </div>
        </a>
        <div className="hide-mob" style={{display:"flex",gap:28,alignItems:"center"}}>
          {links.map(([href,label])=>(
            <a key={href} href={href} style={{color:"#9A9080",fontSize:12,letterSpacing:".09em",textTransform:"uppercase",transition:"color .2s"}}
              onMouseEnter={e=>e.target.style.color="#D4AF37"} onMouseLeave={e=>e.target.style.color="#9A9080"}>{label}</a>
          ))}
          <Gold small onClick={()=>window.open(CAL,"_blank")}>Prenota Ora</Gold>
        </div>
        <button onClick={()=>setOpen(!open)} style={{display:"none",background:"none",border:"none",color:"#D4AF37",fontSize:26,cursor:"pointer"}} className="mob-burger" id="mob-burger">☰</button>
      </div>
      {open&&(
        <div style={{background:"rgba(8,12,16,.98)",borderTop:"1px solid rgba(212,175,55,.15)",padding:"1rem clamp(1rem,4vw,3rem)"}}>
          {links.map(([href,label])=>(
            <a key={href} href={href} onClick={()=>setOpen(false)} style={{display:"block",color:"#9A9080",padding:"12px 0",borderBottom:"1px solid rgba(212,175,55,.08)",fontSize:14}}>{label}</a>
          ))}
          <div style={{paddingTop:14}}><Gold onClick={()=>{setOpen(false);window.open(CAL,"_blank")}}>Prenota Ora</Gold></div>
        </div>
      )}
      <style>{`@media(max-width:768px){#mob-burger{display:block!important}}`}</style>
    </nav>
  );
}

// ── HERO ───────────────────────────────────────────────────────
function Hero() {
  const [count,setCount] = useState({patients:0,rating:0,years:0});
  useEffect(()=>{
    const targets={patients:2400,rating:4.9,years:15};
    const steps=60;
    let i=0;
    const t=setInterval(()=>{
      i++;
      setCount({
        patients:Math.round(targets.patients*(i/steps)),
        rating:+(targets.rating*(i/steps)).toFixed(1),
        years:Math.round(targets.years*(i/steps)),
      });
      if(i>=steps)clearInterval(t);
    },30);
    return()=>clearInterval(t);
  },[]);

  return(
    <section id="home" style={{minHeight:"100vh",display:"flex",alignItems:"center",position:"relative",overflow:"hidden",padding:"0 clamp(1rem,4vw,3rem)"}}>
      {/* BG */}
      <div style={{position:"absolute",inset:0,background:"radial-gradient(ellipse 80% 60% at 60% 40%,rgba(212,175,55,.07) 0%,transparent 70%)"}}/>
      <div style={{position:"absolute",inset:0,backgroundImage:"radial-gradient(circle,rgba(212,175,55,.08) 1px,transparent 1px)",backgroundSize:"48px 48px"}}/>
      {/* Floating orbs */}
      {[[80,15,240,"D4AF37"],[72,75,180,"B8962E"],[48,50,300,"F5E195"]].map(([s,t,dur,c],i)=>(
        <div key={i} style={{position:"absolute",right:`${10+i*12}%`,top:`${20+i*15}%`,width:s,height:s,borderRadius:"50%",background:`radial-gradient(circle,rgba(${c==="D4AF37"?"212,175,55":c==="B8962E"?"184,150,46":"245,225,149"},.12),transparent)`,animation:`float ${dur/100}s ease-in-out infinite`,animationDelay:`${i*.8}s`}}/>
      ))}

      <div style={{maxWidth:1280,margin:"0 auto",width:"100%",paddingTop:100,paddingBottom:60}}>
        <div style={{maxWidth:720}}>
          <div className="fade-up" style={{display:"inline-flex",alignItems:"center",gap:8,background:"rgba(212,175,55,.08)",border:"1px solid rgba(212,175,55,.2)",borderRadius:24,padding:"6px 16px",marginBottom:28}}>
            <span style={{width:7,height:7,background:"#4CAF50",borderRadius:"50%",animation:"pulse 2s infinite"}}/>
            <span style={{color:"#D4AF37",fontSize:12,letterSpacing:".1em",textTransform:"uppercase"}}>Agente AI Disponibile 24/7</span>
          </div>

          <h1 className="fade-up delay-1" style={{fontSize:"clamp(36px,6vw,72px)",fontFamily:"'Playfair Display',serif",fontWeight:700,color:"#F5E195",lineHeight:1.1,marginBottom:24}}>
            Il Sorriso<br/><em style={{color:"#D4AF37",fontStyle:"italic"}}>Perfetto</em><br/>Ti Aspetta
          </h1>

          <p className="fade-up delay-2" style={{color:"#8A8070",fontSize:"clamp(15px,2vw,18px)",lineHeight:1.75,marginBottom:40,maxWidth:540}}>
            Tecnologia AI di ultima generazione per la tua salute dentale. Prenota in 60 secondi, rispondiamo 24/7 con il nostro agente vocale intelligente.
          </p>

          <div className="fade-up delay-3" style={{display:"flex",gap:14,flexWrap:"wrap",marginBottom:56}}>
            <Gold onClick={()=>window.open(CAL,"_blank")} style={{fontSize:14,padding:"15px 32px"}}>📅 Prenota Ora — Gratis</Gold>
            <Gold outline onClick={()=>window.location.href=`tel:${CLINIC.phone}`} style={{fontSize:14,padding:"15px 32px"}}>📞 Chiama l'AI 24/7</Gold>
          </div>

          {/* Stats */}
          <div className="fade-up delay-4" style={{display:"flex",gap:32,flexWrap:"wrap"}}>
            {[[count.patients+"+","Pazienti Felici"],
              [count.rating+"★","Google Rating"],
              [count.years+" Anni","di Esperienza"],
              ["24/7","Agente AI"]].map(([val,lbl])=>(
              <div key={lbl}>
                <div style={{color:"#D4AF37",fontSize:"clamp(22px,3vw,32px)",fontFamily:"'Playfair Display',serif",fontWeight:700}}>{val}</div>
                <div style={{color:"#5A5448",fontSize:12,letterSpacing:".06em",textTransform:"uppercase",marginTop:2}}>{lbl}</div>
              </div>
            ))}
          </div>
        </div>

        {/* AI voice card */}
        <div style={{position:"absolute",right:"clamp(1rem,6vw,5rem)",top:"50%",transform:"translateY(-50%)",width:280,display:"flex",flexDirection:"column",gap:12}} className="hide-mob">
          <Card style={{animation:"float 4s ease-in-out infinite"}}>
            <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:14}}>
              <div style={{width:40,height:40,background:"linear-gradient(135deg,#D4AF37,#B8962E)",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18}}>🤖</div>
              <div>
                <div style={{color:"#F5E195",fontSize:13,fontWeight:600}}>Retell AI Receptionist</div>
                <div style={{color:"#4CAF50",fontSize:11,display:"flex",alignItems:"center",gap:4}}><span style={{width:6,height:6,background:"#4CAF50",borderRadius:"50%"}}/>In linea</div>
              </div>
            </div>
            <div style={{background:"rgba(212,175,55,.06)",borderRadius:8,padding:"10px 12px",borderLeft:"3px solid #D4AF37"}}>
              <p style={{color:"#9A9080",fontSize:12,lineHeight:1.6,margin:0}}>"Buongiorno! Studio Dentistico Rossetti, come posso aiutarla? Sono disponibile 24 ore su 24."</p>
            </div>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginTop:14}}>
              <span style={{color:"#5A5448",fontSize:11}}>Risponde in 3 secondi</span>
              <Badge>AI Voice</Badge>
            </div>
          </Card>
          <Card style={{animation:"float 4s ease-in-out infinite",animationDelay:".8s"}}>
            <div style={{color:"#8A8070",fontSize:12,marginBottom:8}}>✅ Ultima prenotazione</div>
            <div style={{color:"#F5E195",fontSize:13,fontWeight:500}}>Marco B. — Igiene dentale</div>
            <div style={{color:"#5A5448",fontSize:11,marginTop:4}}>Prenotato via AI · 2 min fa</div>
          </Card>
        </div>
      </div>
    </section>
  );
}

// ── SERVICES ───────────────────────────────────────────────────
const SERVICES = [
  {icon:"🦷",title:"Igiene & Pulizia",desc:"Pulizia professionale, rimozione tartaro e prevenzione con tecnologia ultrasonics.",tag:"Più richiesto"},
  {icon:"🪄",title:"Sbiancamento",desc:"Sbiancamento professionale in studio con lampada LED. Risultati visibili in un'ora.",tag:"Popolare"},
  {icon:"🔩",title:"Implantologia",desc:"Impianti dentali titanio di ultima generazione con intervento minimamente invasivo.",tag:"Premium"},
  {icon:"😁",title:"Ortodonzia",desc:"Apparecchi fissi, removibili e invisibili (Invisalign) per adulti e bambini.",tag:""},
  {icon:"🩺",title:"Chirurgia Orale",desc:"Estrazioni, rimozione denti del giudizio e piccoli interventi in studio.",tag:""},
  {icon:"👶",title:"Pedodonzia",desc:"Odontoiatria dedicata ai bambini in un ambiente accogliente e senza paura.",tag:""},
];

function Services() {
  return(
    <section id="servizi" style={{padding:"6rem clamp(1rem,4vw,3rem)"}}>
      <div style={{maxWidth:1280,margin:"0 auto"}}>
        <div style={{textAlign:"center",marginBottom:"3.5rem"}}>
          <div style={{color:"#D4AF37",fontSize:11,letterSpacing:".15em",textTransform:"uppercase",marginBottom:12}}>I Nostri Servizi</div>
          <h2 style={{color:"#F5E195",fontSize:"clamp(28px,4vw,44px)",fontFamily:"'Playfair Display',serif",fontWeight:700,marginBottom:14}}>Cura Completa del Tuo Sorriso</h2>
          <p style={{color:"#5A5448",fontSize:16,maxWidth:520,margin:"0 auto"}}>Dal controllo di routine agli interventi complessi, tutto sotto lo stesso tetto.</p>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))",gap:20}}>
          {SERVICES.map((s,i)=>(
            <Card key={s.title} style={{transition:"all .3s",cursor:"default",animationDelay:`${i*.08}s`}}
              onMouseEnter={e=>{e.currentTarget.style.borderColor="rgba(212,175,55,.35)";e.currentTarget.style.transform="translateY(-4px)"}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor="rgba(212,175,55,.12)";e.currentTarget.style.transform="translateY(0)"}}>
              <div style={{fontSize:36,marginBottom:14}}>{s.icon}</div>
              <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
                <h3 style={{color:"#F5E195",fontSize:17,fontFamily:"'Playfair Display',serif",fontWeight:700}}>{s.title}</h3>
                {s.tag&&<Badge>{s.tag}</Badge>}
              </div>
              <p style={{color:"#6A6458",fontSize:13,lineHeight:1.7,marginBottom:16}}>{s.desc}</p>
              <a href="#prenota" style={{color:"#D4AF37",fontSize:12,letterSpacing:".06em",textTransform:"uppercase",display:"flex",alignItems:"center",gap:6}}>
                Prenota →
              </a>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── HOW IT WORKS (AI Automation showcase) ─────────────────────
const FLOWS_PREVIEW = [
  {num:"01",icon:"📞",title:"Chiami 24/7",desc:"Il nostro agente vocale AI (Retell + Twilio) risponde immediatamente in italiano, prenota l'appuntamento su Cal.com e invia conferma su WhatsApp."},
  {num:"02",icon:"📋",title:"Compila il Form",desc:"Invia una richiesta online → n8n valuta l'urgenza, apre il suo CRM, la richiama entro 5 minuti con Retell AI."},
  {num:"03",icon:"⏰",title:"Riceve Promemoria",desc:"Automaticamente a 72h, 48h e 2h prima dell'appuntamento via WhatsApp + email. Se non conferma, la chiamiamo."},
  {num:"04",icon:"🔄",title:"Slot Cancellato?",desc:"Sistema waitlist automatico: lo slot libero raggiunge i pazienti in lista d'attesa in secondi. Nessuno spreco."},
  {num:"05",icon:"📝",title:"Modulo Pre-Visita",desc:"48h prima riceve il link al modulo di anamnesi. Il dentista riceve briefing AI completo 30 minuti prima della visita."},
  {num:"06",icon:"⭐",title:"Recensione Automatica",desc:"2 ore dopo la visita, WhatsApp le chiede un voto. 4-5 stelle → Google Maps. 1-3 stelle → feedback privato al titolare."},
];

function HowItWorks() {
  return(
    <section id="come-funziona" style={{padding:"6rem clamp(1rem,4vw,3rem)",background:"rgba(255,255,255,.01)"}}>
      <div style={{maxWidth:1280,margin:"0 auto"}}>
        <div style={{textAlign:"center",marginBottom:"3.5rem"}}>
          <div style={{color:"#D4AF37",fontSize:11,letterSpacing:".15em",textTransform:"uppercase",marginBottom:12}}>Tecnologia AI</div>
          <h2 style={{color:"#F5E195",fontSize:"clamp(28px,4vw,44px)",fontFamily:"'Playfair Display',serif",fontWeight:700,marginBottom:14}}>12 Automazioni. Zero Sforzo.</h2>
          <p style={{color:"#5A5448",fontSize:16,maxWidth:560,margin:"0 auto"}}>Ogni fase del suo percorso — dalla prima chiamata alla recensione — è gestita automaticamente dall'AI.</p>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(300px,1fr))",gap:20}}>
          {FLOWS_PREVIEW.map((f,i)=>(
            <Card key={f.num} style={{display:"flex",gap:18,transition:"border-color .3s"}}
              onMouseEnter={e=>e.currentTarget.style.borderColor="rgba(212,175,55,.3)"}
              onMouseLeave={e=>e.currentTarget.style.borderColor="rgba(212,175,55,.12)"}>
              <div style={{color:"#2A2018",fontSize:42,fontFamily:"'Playfair Display',serif",fontWeight:700,lineHeight:1,minWidth:48}}>{f.num}</div>
              <div>
                <div style={{fontSize:28,marginBottom:8}}>{f.icon}</div>
                <h3 style={{color:"#F5E195",fontSize:16,fontWeight:600,marginBottom:8}}>{f.title}</h3>
                <p style={{color:"#6A6458",fontSize:13,lineHeight:1.7}}>{f.desc}</p>
              </div>
            </Card>
          ))}
        </div>
        {/* Tech stack pills */}
        <div style={{display:"flex",flexWrap:"wrap",gap:10,justifyContent:"center",marginTop:"3rem"}}>
          {["n8n Workflows","Retell AI Voice","Twilio","WhatsApp API","Cal.com","Brevo Email","GPT-4o","Google Sheets CRM"].map(t=>(
            <span key={t} style={{background:"rgba(212,175,55,.06)",border:"1px solid rgba(212,175,55,.15)",color:"#8A7A60",borderRadius:20,padding:"6px 14px",fontSize:12}}>{t}</span>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── TEAM ───────────────────────────────────────────────────────
const TEAM = [
  {name:"Dr. Marco Rossetti",role:"Direttore Clinico — Implantologa",exp:"20 anni",spec:"Implantologia avanzata"},
  {name:"Dr.ssa Sofia Bianchi",role:"Ortodontista",exp:"12 anni",spec:"Invisalign & Estetica"},
  {name:"Dr. Luca Ferrari",role:"Chirurgo Orale",exp:"15 anni",spec:"Chirurgia mininvasiva"},
];

function Team() {
  return(
    <section id="team" style={{padding:"6rem clamp(1rem,4vw,3rem)"}}>
      <div style={{maxWidth:1280,margin:"0 auto"}}>
        <div style={{textAlign:"center",marginBottom:"3.5rem"}}>
          <div style={{color:"#D4AF37",fontSize:11,letterSpacing:".15em",textTransform:"uppercase",marginBottom:12}}>Il Nostro Staff</div>
          <h2 style={{color:"#F5E195",fontSize:"clamp(28px,4vw,44px)",fontFamily:"'Playfair Display',serif",fontWeight:700}}>Esperti al Suo Servizio</h2>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))",gap:24}}>
          {TEAM.map((t,i)=>(
            <Card key={t.name} style={{textAlign:"center",transition:"all .3s"}}
              onMouseEnter={e=>{e.currentTarget.style.borderColor="rgba(212,175,55,.35)";e.currentTarget.style.transform="translateY(-4px)"}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor="rgba(212,175,55,.12)";e.currentTarget.style.transform="translateY(0)"}}>
              <div style={{width:80,height:80,borderRadius:"50%",background:`linear-gradient(135deg,rgba(212,175,55,.${3+i}),rgba(184,150,46,.2))`,border:"2px solid rgba(212,175,55,.3)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:32,margin:"0 auto 16px"}}>🦷</div>
              <h3 style={{color:"#F5E195",fontSize:18,fontFamily:"'Playfair Display',serif",fontWeight:700,marginBottom:4}}>{t.name}</h3>
              <p style={{color:"#D4AF37",fontSize:12,letterSpacing:".06em",marginBottom:12}}>{t.role}</p>
              <div style={{display:"flex",justifyContent:"center",gap:10,flexWrap:"wrap"}}>
                <Badge>{t.exp} esperienza</Badge>
                <Badge color="#6A8A6A">{t.spec}</Badge>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── BOOKING FORM (Flow 2 — Form → CRM → Outbound Call) ────────
function BookingSection() {
  const [form,set,reset] = useForm({name:"",phone:"",email:"",service:"",date:"",time:"",message:"",urgency:"normale",source:"form"});
  const [status,setStatus] = useState("idle"); // idle|loading|ok|err
  const [ref,setRef] = useState(null);

  useEffect(()=>{
    const params = new URLSearchParams(window.location.search);
    if(params.get("ref")) setRef(params.get("ref"));
  },[]);

  async function submit(e) {
    e.preventDefault();
    if(!form.name||!form.phone) return;
    setStatus("loading");
    // Flow 2: new lead webhook
    const ok = await post(WH.flows.newLead, {...form, referral_code: ref||"direct"});
    // Flow 8: referral tracking if ref present
    if(ref) await post(WH.flows.referral, {code:ref, new_patient:form.name, phone:form.phone});
    setStatus(ok?"ok":"err");
    if(ok){reset(); setTimeout(()=>setStatus("idle"),6000);}
  }

  return(
    <section id="prenota" style={{padding:"6rem clamp(1rem,4vw,3rem)",background:"rgba(255,255,255,.015)"}}>
      <div style={{maxWidth:1280,margin:"0 auto",display:"grid",gridTemplateColumns:"1fr 1fr",gap:48,alignItems:"start"}} className="mob-col">
        {/* Left info */}
        <div>
          <div style={{color:"#D4AF37",fontSize:11,letterSpacing:".15em",textTransform:"uppercase",marginBottom:12}}>Prenota Online</div>
          <h2 style={{color:"#F5E195",fontSize:"clamp(28px,4vw,44px)",fontFamily:"'Playfair Display',serif",fontWeight:700,lineHeight:1.2,marginBottom:20}}>Primo Appuntamento<br/><em style={{color:"#D4AF37"}}>Gratuito</em></h2>
          <p style={{color:"#6A6458",fontSize:15,lineHeight:1.8,marginBottom:32}}>Compili il form — il nostro sistema AI analizzerà immediatamente la sua richiesta e la richiameremo entro 5 minuti con il nostro agente Retell.</p>
          {/* What happens */}
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            {[
              ["1","Form inviato","n8n riceve e crea il suo profilo CRM"],
              ["2","Punteggio urgenza","AI valuta la priorità della richiesta"],
              ["3","Richiamata AI","Retell la contatta entro 5 minuti"],
              ["4","WA di benvenuto","Riceve link prenotazione + info clinica"],
            ].map(([n,t,d])=>(
              <div key={n} style={{display:"flex",gap:14,alignItems:"flex-start"}}>
                <div style={{width:28,height:28,borderRadius:"50%",background:"linear-gradient(135deg,#D4AF37,#B8962E)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:700,color:"#080C10",flexShrink:0}}>{n}</div>
                <div><div style={{color:"#E8D8A0",fontSize:14,fontWeight:500}}>{t}</div><div style={{color:"#5A5448",fontSize:12,marginTop:2}}>{d}</div></div>
              </div>
            ))}
          </div>
          {/* Cal.com direct link */}
          <div style={{marginTop:32,padding:"20px 24px",background:"rgba(212,175,55,.06)",border:"1px solid rgba(212,175,55,.2)",borderRadius:12}}>
            <div style={{color:"#D4AF37",fontSize:13,fontWeight:600,marginBottom:6}}>⚡ Prenota istantaneamente</div>
            <p style={{color:"#6A6458",fontSize:12,marginBottom:14}}>Scegli tu data e ora direttamente sul calendario — confermato in 60 secondi.</p>
            <Gold small onClick={()=>window.open(CAL,"_blank")}>Apri Calendario →</Gold>
          </div>
        </div>

        {/* Form */}
        <Card>
          <h3 style={{color:"#F5E195",fontSize:20,fontFamily:"'Playfair Display',serif",fontWeight:700,marginBottom:6}}>Richiedi un Appuntamento</h3>
          <p style={{color:"#5A5448",fontSize:13,marginBottom:24}}>Risposta garantita entro 5 minuti via telefono e WhatsApp.</p>
          {ref&&<div style={{marginBottom:16,padding:"8px 12px",background:"rgba(74,222,128,.08)",border:"1px solid rgba(74,222,128,.2)",borderRadius:8,color:"#4ADE80",fontSize:12}}>✅ Codice referral attivo: {ref}</div>}

          {status==="ok"&&(
            <div style={{padding:"16px",background:"rgba(74,222,128,.08)",border:"1px solid rgba(74,222,128,.25)",borderRadius:12,marginBottom:20,textAlign:"center"}}>
              <div style={{fontSize:28,marginBottom:8}}>✅</div>
              <div style={{color:"#4ADE80",fontSize:15,fontWeight:600,marginBottom:4}}>Richiesta inviata!</div>
              <div style={{color:"#6A9A6A",fontSize:13}}>La richiameremo entro 5 minuti. Controlla WhatsApp!</div>
            </div>
          )}
          {status==="err"&&(
            <div style={{padding:"12px",background:"rgba(239,68,68,.08)",border:"1px solid rgba(239,68,68,.2)",borderRadius:8,marginBottom:20,color:"#EF4444",fontSize:13}}>
              ❌ Errore di invio. Chiami direttamente: {CLINIC.phone}
            </div>
          )}

          <form onSubmit={submit} style={{display:"flex",flexDirection:"column",gap:16}}>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
              <Inp label="Nome e Cognome *" value={form.name} onChange={set("name")} placeholder="Mario Rossi" required/>
              <Inp label="Telefono *" value={form.phone} onChange={set("phone")} placeholder="+39 333 1234567" required/>
            </div>
            <Inp label="Email" type="email" value={form.email} onChange={set("email")} placeholder="mario@email.it"/>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
              <Sel label="Servizio" value={form.service} onChange={set("service")}>
                <option value="">Seleziona...</option>
                {["Visita di controllo","Igiene dentale","Sbiancamento","Implantologia","Ortodonzia","Chirurgia orale","Pedodonzia","Urgenza"].map(s=><option key={s}>{s}</option>)}
              </Sel>
              <Sel label="Urgenza" value={form.urgency} onChange={set("urgency")}>
                <option value="normale">Normale</option>
                <option value="urgente">Urgente</option>
                <option value="emergenza">Emergenza</option>
              </Sel>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
              <Inp label="Data preferita" type="date" value={form.date} onChange={set("date")}/>
              <Sel label="Orario preferito" value={form.time} onChange={set("time")}>
                <option value="">Qualsiasi</option>
                {["08:30","09:00","10:00","11:00","14:00","15:00","16:00","17:00","18:00"].map(t=><option key={t}>{t}</option>)}
              </Sel>
            </div>
            <TA label="Note aggiuntive" value={form.message} onChange={set("message")} placeholder="Descriva brevemente il suo problema o domanda..."/>
            <Gold loading={status==="loading"} style={{width:"100%"}}>
              {status==="loading"?"⏳ Invio in corso...":"🦷 Invia Richiesta — Ti Richiamiamo Entro 5 Min"}
            </Gold>
            <p style={{color:"#3A3028",fontSize:11,textAlign:"center"}}>Inviando accetta la nostra privacy policy. Dati protetti GDPR.</p>
          </form>
        </Card>
      </div>
    </section>
  );
}

// ── INTAKE FORM (Flow 6 — Pre-visit anamnesi) ─────────────────
function IntakeForm() {
  const [form,set,reset] = useForm({name:"",phone:"",allergies:"",medications:"",lastVisit:"",concern:"",anxiety:"3",insurance:"no"});
  const [status,setStatus] = useState("idle");

  async function submit(e) {
    e.preventDefault();
    setStatus("loading");
    const ok = await post(WH.flows.intake, form);
    setStatus(ok?"ok":"err");
    if(ok) reset();
  }

  return(
    <section id="anamnesi" style={{padding:"5rem clamp(1rem,4vw,3rem)"}}>
      <div style={{maxWidth:700,margin:"0 auto"}}>
        <div style={{textAlign:"center",marginBottom:"2.5rem"}}>
          <Badge>Flow 6 — Pre-visita</Badge>
          <h2 style={{color:"#F5E195",fontSize:"clamp(24px,3vw,36px)",fontFamily:"'Playfair Display',serif",fontWeight:700,marginTop:12,marginBottom:8}}>Modulo Pre-Visita</h2>
          <p style={{color:"#5A5448",fontSize:14}}>Ci aiuta a prepararci al meglio per lei. Compilare almeno 24h prima dell'appuntamento.</p>
        </div>
        <Card>
          {status==="ok"
            ?<div style={{textAlign:"center",padding:"2rem"}}>
                <div style={{fontSize:48,marginBottom:16}}>✅</div>
                <div style={{color:"#4ADE80",fontSize:18,fontWeight:600,marginBottom:8}}>Modulo ricevuto!</div>
                <div style={{color:"#5A5448",fontSize:14}}>Il dentista riceverà il briefing AI 30 minuti prima della sua visita. Lo staff è già informato.</div>
              </div>
            :<form onSubmit={submit} style={{display:"flex",flexDirection:"column",gap:16}}>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
                <Inp label="Nome e Cognome *" value={form.name} onChange={set("name")} required/>
                <Inp label="Telefono *" value={form.phone} onChange={set("phone")} required/>
              </div>
              <TA label="Allergie (farmaci, lattice, ecc.)" value={form.allergies} onChange={set("allergies")} placeholder="Nessuna allergia nota, oppure..." style={{minHeight:70}}/>
              <TA label="Farmaci in corso" value={form.medications} onChange={set("medications")} placeholder="Nessuno, oppure elenco farmaci..." style={{minHeight:70}}/>
              <Inp label="Ultima visita dentistica" value={form.lastVisit} onChange={set("lastVisit")} placeholder="es. 6 mesi fa, 2 anni fa..."/>
              <TA label="Motivo principale della visita *" value={form.concern} onChange={set("concern")} placeholder="Descrivi il problema o il controllo richiesto..." required style={{minHeight:80}}/>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
                <div>
                  <label style={{color:"#8A8070",fontSize:11,letterSpacing:".1em",textTransform:"uppercase",display:"block",marginBottom:8}}>Livello ansia dentale: {form.anxiety}/5</label>
                  <input type="range" min="1" max="5" value={form.anxiety} onChange={set("anxiety")} style={{width:"100%",accentColor:"#D4AF37"}}/>
                  <div style={{display:"flex",justifyContent:"space-between",color:"#5A5448",fontSize:11,marginTop:4}}><span>Nessuna</span><span>Molta</span></div>
                </div>
                <Sel label="Assicurazione / Mutua" value={form.insurance} onChange={set("insurance")}>
                  <option value="no">Privato</option>
                  <option value="si">Sì, ho assicurazione</option>
                  <option value="ssn">SSN / Esenzione</option>
                </Sel>
              </div>
              {status==="err"&&<div style={{color:"#EF4444",fontSize:13}}>❌ Errore. Riprovi o chiami il {CLINIC.phone}</div>}
              <Gold loading={status==="loading"} style={{width:"100%"}}>📋 Invia Modulo Pre-Visita</Gold>
            </form>
          }
        </Card>
      </div>
    </section>
  );
}

// ── WAITLIST (Flow 5) ─────────────────────────────────────────
function Waitlist() {
  const [form,set,reset] = useForm({name:"",phone:"",day:"",time:""});
  const [status,setStatus] = useState("idle");
  async function submit(e) {
    e.preventDefault();
    setStatus("loading");
    const ok = await post(WH.flows.waitlist, form);
    setStatus(ok?"ok":"err");
    if(ok) reset();
  }
  return(
    <div style={{padding:"3rem clamp(1rem,4vw,3rem)",background:"rgba(212,175,55,.03)",borderTop:"1px solid rgba(212,175,55,.1)",borderBottom:"1px solid rgba(212,175,55,.1)"}}>
      <div style={{maxWidth:700,margin:"0 auto"}}>
        <div style={{display:"flex",gap:20,alignItems:"center",flexWrap:"wrap"}}>
          <div style={{flex:1,minWidth:200}}>
            <Badge>Flow 5 — Lista Attesa</Badge>
            <h3 style={{color:"#F5E195",fontSize:22,fontFamily:"'Playfair Display',serif",fontWeight:700,marginTop:8,marginBottom:6}}>Slot Esaurito? Entra in Lista</h3>
            <p style={{color:"#5A5448",fontSize:13}}>Quando si libera uno slot compatibile, riceve un WhatsApp entro secondi. Primo arrivato, primo servito.</p>
          </div>
          {status==="ok"
            ?<div style={{color:"#4ADE80",fontSize:14,padding:"12px 20px",background:"rgba(74,222,128,.08)",borderRadius:8,border:"1px solid rgba(74,222,128,.2)"}}>✅ Sei in lista! Ti avvisiamo su WhatsApp.</div>
            :<form onSubmit={submit} style={{display:"flex",gap:10,flexWrap:"wrap"}}>
              <Inp placeholder="Nome *" value={form.name} onChange={set("name")} style={{minWidth:140}} required/>
              <Inp placeholder="+39 telefono *" value={form.phone} onChange={set("phone")} style={{minWidth:150}} required/>
              <Sel value={form.day} onChange={set("day")} style={{minWidth:130}}>
                <option value="">Giorno pref.</option>
                {["Lunedì","Martedì","Mercoledì","Giovedì","Venerdì","Sabato"].map(d=><option key={d}>{d}</option>)}
              </Sel>
              <Gold loading={status==="loading"} small>+ Lista Attesa</Gold>
            </form>
          }
        </div>
      </div>
    </div>
  );
}

// ── REVIEWS (Flow 7 showcase + manual request) ────────────────
const REVIEWS = [
  {name:"Laura M.",rating:5,text:"Servizio straordinario. Ho ricevuto un WhatsApp di promemoria puntualissimo e la visita è stata eccellente. Tecnologia e professionalità uniche!",date:"2 settimane fa"},
  {name:"Roberto C.",rating:5,text:"Finalmente uno studio che usa l'AI davvero! Mi hanno richiamato in 3 minuti dopo il form. Dottore Ferrari fantastico.",date:"1 mese fa"},
  {name:"Alessia P.",rating:5,text:"Ho prenotato a mezzanotte tramite l'agente vocale AI — incredibile. Prossimo appuntamento già confermato su WhatsApp.",date:"3 settimane fa"},
];

function Reviews() {
  const [reqPhone,setReqPhone] = useState("");
  const [reqStatus,setReqStatus] = useState("idle");
  async function requestReview(e) {
    e.preventDefault();
    if(!reqPhone) return;
    setReqStatus("loading");
    const ok = await post(WH.flows.review, {phone:reqPhone});
    setReqStatus(ok?"ok":"err");
  }
  return(
    <section style={{padding:"5rem clamp(1rem,4vw,3rem)"}}>
      <div style={{maxWidth:1280,margin:"0 auto"}}>
        <div style={{textAlign:"center",marginBottom:"3rem"}}>
          <div style={{color:"#D4AF37",fontSize:11,letterSpacing:".15em",textTransform:"uppercase",marginBottom:12}}>Recensioni Verificate</div>
          <h2 style={{color:"#F5E195",fontSize:"clamp(26px,3.5vw,40px)",fontFamily:"'Playfair Display',serif",fontWeight:700}}>Cosa Dicono i Nostri Pazienti</h2>
          <div style={{color:"#D4AF37",fontSize:28,marginTop:12}}>★★★★★ <span style={{fontSize:18,color:"#8A7A60"}}>4.9/5 su Google</span></div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))",gap:20,marginBottom:40}}>
          {REVIEWS.map((r,i)=>(
            <Card key={i} style={{transition:"all .3s"}}
              onMouseEnter={e=>{e.currentTarget.style.borderColor="rgba(212,175,55,.3)";e.currentTarget.style.transform="translateY(-3px)"}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor="rgba(212,175,55,.12)";e.currentTarget.style.transform="translateY(0)"}}>
              <div style={{color:"#D4AF37",fontSize:18,marginBottom:10}}>{"★".repeat(r.rating)}</div>
              <p style={{color:"#8A8070",fontSize:14,lineHeight:1.7,marginBottom:14,fontStyle:"italic"}}>"{r.text}"</p>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <div style={{color:"#F5E195",fontSize:13,fontWeight:600}}>{r.name}</div>
                <div style={{color:"#3A3028",fontSize:11}}>{r.date}</div>
              </div>
            </Card>
          ))}
        </div>
        {/* Flow 7 — manual review request trigger */}
        <div style={{textAlign:"center"}}>
          <Card style={{maxWidth:480,margin:"0 auto",display:"inline-block",width:"100%"}}>
            <Badge>Flow 7 — AI Review System</Badge>
            <h3 style={{color:"#F5E195",fontSize:16,fontWeight:600,margin:"10px 0 6px"}}>Ricevi il link recensione su WhatsApp</h3>
            <p style={{color:"#5A5448",fontSize:12,marginBottom:16}}>Inserisci il tuo numero — il sistema AI ti invia il link direttamente.</p>
            {reqStatus==="ok"
              ?<div style={{color:"#4ADE80",fontSize:13}}>✅ Link inviato su WhatsApp! Grazie per la tua recensione.</div>
              :<form onSubmit={requestReview} style={{display:"flex",gap:8}}>
                <Inp placeholder="+39 333 1234567" value={reqPhone} onChange={e=>setReqPhone(e.target.value)} style={{flex:1}} required/>
                <Gold small loading={reqStatus==="loading"}>Invia</Gold>
              </form>
            }
          </Card>
        </div>
      </div>
    </section>
  );
}

// ── CONTACTS (Flow 3 — missed call tracking) ──────────────────
function Contacts() {
  const [missed,setMissed] = useState("");
  const [missedOk,setMissedOk] = useState(false);
  async function reportMissed(e) {
    e.preventDefault();
    if(!missed) return;
    await post(WH.flows.missedCall, {phone:missed, reported_by:"user"});
    setMissedOk(true);
  }
  return(
    <section id="contatti" style={{padding:"6rem clamp(1rem,4vw,3rem)",background:"rgba(255,255,255,.015)"}}>
      <div style={{maxWidth:1280,margin:"0 auto"}}>
        <div style={{textAlign:"center",marginBottom:"3rem"}}>
          <div style={{color:"#D4AF37",fontSize:11,letterSpacing:".15em",textTransform:"uppercase",marginBottom:12}}>Contatti</div>
          <h2 style={{color:"#F5E195",fontSize:"clamp(28px,4vw,44px)",fontFamily:"'Playfair Display',serif",fontWeight:700}}>Siamo Sempre Raggiungibili</h2>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(260px,1fr))",gap:20,marginBottom:32}}>
          {[
            {icon:"📞",title:"Chiama l'AI 24/7",sub:CLINIC.phone,action:()=>window.location.href=`tel:${CLINIC.phone}`,btn:"Chiama ora"},
            {icon:"💬",title:"WhatsApp",sub:"Risposta in pochi minuti",action:()=>window.open(`https://wa.me/${CLINIC.wa}`,"_blank"),btn:"Apri WhatsApp"},
            {icon:"📍",title:"Indirizzo",sub:CLINIC.address,action:()=>window.open(CLINIC.maps,"_blank"),btn:"Apri Maps"},
            {icon:"📅",title:"Prenota Online",sub:"Calendario sempre disponibile",action:()=>window.open(CAL,"_blank"),btn:"Prenota ora"},
          ].map(c=>(
            <Card key={c.title} style={{textAlign:"center",transition:"all .3s"}}
              onMouseEnter={e=>{e.currentTarget.style.borderColor="rgba(212,175,55,.3)";e.currentTarget.style.transform="translateY(-3px)"}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor="rgba(212,175,55,.12)";e.currentTarget.style.transform="translateY(0)"}}>
              <div style={{fontSize:32,marginBottom:12}}>{c.icon}</div>
              <h3 style={{color:"#F5E195",fontSize:15,fontWeight:600,marginBottom:6}}>{c.title}</h3>
              <p style={{color:"#5A5448",fontSize:13,marginBottom:14}}>{c.sub}</p>
              <Gold small onClick={c.action}>{c.btn}</Gold>
            </Card>
          ))}
        </div>

        {/* Orari */}
        <Card style={{maxWidth:480,margin:"0 auto 24px"}}>
          <h3 style={{color:"#D4AF37",fontSize:14,letterSpacing:".1em",textTransform:"uppercase",marginBottom:14}}>Orari di Apertura</h3>
          {CLINIC.hours.map(([day,hrs])=>(
            <div key={day} style={{display:"flex",justifyContent:"space-between",borderBottom:"1px solid rgba(212,175,55,.06)",padding:"8px 0"}}>
              <span style={{color:"#8A8070",fontSize:13}}>{day}</span>
              <span style={{color:hrs==="Chiuso"?"#5A4A4A":"#D4AF37",fontSize:13,fontWeight:500}}>{hrs}</span>
            </div>
          ))}
          <p style={{color:"#3A3028",fontSize:12,marginTop:12,textAlign:"center"}}>L'agente vocale AI risponde anche fuori orario 🤖</p>
        </Card>

        {/* Flow 3 — missed call self-report */}
        <Card style={{maxWidth:480,margin:"0 auto",textAlign:"center"}}>
          <Badge>Flow 3 — Recupero Chiamata Persa</Badge>
          <h3 style={{color:"#F5E195",fontSize:15,fontWeight:600,margin:"10px 0 6px"}}>Ci hai chiamato e non abbiamo risposto?</h3>
          <p style={{color:"#5A5448",fontSize:12,marginBottom:14}}>Inserisci il tuo numero — n8n avvia immediatamente il recupero: WA + richiamata AI entro 10 minuti.</p>
          {missedOk
            ?<div style={{color:"#4ADE80",fontSize:13}}>✅ Riceverai WhatsApp + richiamata entro 10 minuti!</div>
            :<form onSubmit={reportMissed} style={{display:"flex",gap:8}}>
              <Inp placeholder="+39 333 1234567" value={missed} onChange={e=>setMissed(e.target.value)} style={{flex:1}} required/>
              <Gold small>Richiamami</Gold>
            </form>
          }
        </Card>
      </div>
    </section>
  );
}

// ── AI CHATBOT (Flow 1 — two-way WhatsApp sim) ─────────────────
const QUICK = ["Prenota appuntamento","Orari di apertura","Dove siete?","Quanto costa una visita?","Urgenza dentale"];
const BOT = {
  prenota:      "Perfetto! Può prenotare direttamente sul nostro calendario: "+CAL+" oppure compili il form qui in basso. La richiamiamo entro 5 minuti!",
  orari:        `Siamo aperti:\n🕗 Lun–Ven: 08:30–19:30\n🕘 Sab: 09:00–14:00\n🔴 Dom: Chiuso\n\nL'agente AI risponde sempre, anche di notte!`,
  dove:         `Siamo in ${CLINIC.address} 📍\nMappa: ${CLINIC.maps}`,
  costo:        "La visita di controllo per nuovi pazienti è gratuita! Per altri trattamenti i prezzi variano. Prenoti una valutazione senza impegno.",
  urgenza:      `Per urgenze chiami subito il ${CLINIC.phone} 📞\nIl nostro agente AI risponde 24/7 e può gestire emergenze immediatamente.`,
  default:      "Grazie! Il nostro staff risponderà a breve. Per risposte immediate: "+CLINIC.phone,
};
function getReply(msg) {
  const m = msg.toLowerCase();
  if(m.includes("prenot")||m.includes("appuntament")) return BOT.prenota;
  if(m.includes("orari")||m.includes("aperto")||m.includes("chiuso")) return BOT.orari;
  if(m.includes("dove")||m.includes("indirizzo")||m.includes("mappa")) return BOT.dove;
  if(m.includes("cost")||m.includes("prezzo")||m.includes("pag")) return BOT.costo;
  if(m.includes("urgent")||m.includes("emergenz")||m.includes("dolor")) return BOT.urgenza;
  return BOT.default;
}

function ChatBot() {
  const [open,setOpen] = useState(false);
  const [msgs,setMsgs] = useState([{from:"bot",text:`Ciao! 👋 Sono l'assistente AI del ${CLINIC.name}. Come posso aiutarti?`,t:new Date().toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit"})}]);
  const [input,setInput] = useState("");
  const [typing,setTyping] = useState(false);
  const [step,setStep] = useState("chat");
  const [phone,setPhone] = useState("");
  const botCount = useRef(1);
  const bottom = useRef(null);
  useEffect(()=>{ bottom.current?.scrollIntoView({behavior:"smooth"}); },[msgs,typing]);

  const send = useCallback(async(text)=>{
    if(!text.trim()) return;
    setMsgs(p=>[...p,{from:"user",text,t:new Date().toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit"})}]);
    setInput(""); setTyping(true);
    try { await fetch(WH.flows.chat,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:text,source:"website_chat"})}); }catch{}
    await new Promise(r=>setTimeout(r,800+Math.random()*500));
    setTyping(false);
    const reply = getReply(text);
    setMsgs(p=>[...p,{from:"bot",text:reply,t:new Date().toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit"})}]);
    botCount.current++;
    if(botCount.current>=3 && step==="chat"){
      await new Promise(r=>setTimeout(r,1000));
      setMsgs(p=>[...p,{from:"bot",text:"Vuole continuare su WhatsApp per una risposta ancora più rapida? Inserisca il suo numero 📱",t:new Date().toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit"})}]);
      setStep("phone");
    }
  },[step]);

  async function submitPhone(){
    if(!phone) return;
    try { await fetch(WH.flows.chat,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({phone,action:"handoff_whatsapp",msgs})}); }catch{}
    setMsgs(p=>[...p,{from:"bot",text:`Perfetto! La contatteremo su WhatsApp al ${phone}. A presto! 😊`,t:new Date().toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit"})}]);
    setStep("done");
  }

  return(
    <>
      {/* Toggle */}
      <button onClick={()=>setOpen(!open)} style={{
        position:"fixed",bottom:168,right:90,zIndex:500,
        width:52,height:52,borderRadius:"50%",
        background:open?"#101820":"linear-gradient(135deg,#D4AF37,#B8962E)",
        border:open?"2px solid rgba(212,175,55,.4)":"none",
        cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",
        boxShadow:"0 4px 20px rgba(212,175,55,.3)",transition:"all .3s",
      }} title="Chatta con noi">
        {open
          ?<span style={{color:"#D4AF37",fontSize:18}}>✕</span>
          :<svg width="22" height="22" viewBox="0 0 24 24" fill="white"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/></svg>
        }
        {!open&&<span style={{position:"absolute",top:-3,right:-3,width:14,height:14,background:"#D4AF37",borderRadius:"50%",border:"2px solid #080C10",fontSize:9,color:"#080C10",fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center"}}>1</span>}
      </button>

      {/* Window */}
      {open&&(
        <div style={{
          position:"fixed",bottom:232,right:24,zIndex:499,
          width:320,height:460,borderRadius:16,
          background:"#0A0F16",border:"1px solid rgba(212,175,55,.25)",
          display:"flex",flexDirection:"column",
          boxShadow:"0 20px 60px rgba(0,0,0,.7)",overflow:"hidden",
          animation:"chatSlide .25s ease",
        }}>
          {/* Header */}
          <div style={{background:"linear-gradient(135deg,#15100A,#1E1508)",borderBottom:"1px solid rgba(212,175,55,.2)",padding:"12px 14px",display:"flex",alignItems:"center",gap:10}}>
            <div style={{width:34,height:34,borderRadius:"50%",background:"linear-gradient(135deg,#D4AF37,#B8962E)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:16}}>✦</div>
            <div>
              <div style={{color:"#F5E195",fontSize:13,fontWeight:600}}>Assistente AI</div>
              <div style={{color:"#4CAF50",fontSize:10,display:"flex",alignItems:"center",gap:4}}>
                <span style={{width:5,height:5,background:"#4CAF50",borderRadius:"50%"}}/>Online 24/7
              </div>
            </div>
            <a href={`https://wa.me/${CLINIC.wa}`} target="_blank" rel="noreferrer" style={{marginLeft:"auto",background:"rgba(37,211,102,.15)",border:"1px solid rgba(37,211,102,.3)",borderRadius:6,padding:"4px 8px",color:"#25D366",fontSize:10}}>WhatsApp ↗</a>
          </div>

          {/* Messages */}
          <div style={{flex:1,overflowY:"auto",padding:"10px 12px",display:"flex",flexDirection:"column",gap:8}}>
            {msgs.map((m,i)=>(
              <div key={i} style={{display:"flex",justifyContent:m.from==="user"?"flex-end":"flex-start"}}>
                <div style={{maxWidth:"82%",padding:"8px 12px",borderRadius:m.from==="user"?"12px 12px 3px 12px":"12px 12px 12px 3px",
                  background:m.from==="user"?"linear-gradient(135deg,#D4AF37,#B8962E)":"rgba(255,255,255,.06)",
                  color:m.from==="user"?"#080C10":"#D0C0A0",fontSize:13,lineHeight:1.5,whiteSpace:"pre-wrap"}}>
                  {m.text}
                  <div style={{fontSize:10,opacity:.5,marginTop:3,textAlign:"right"}}>{m.t}</div>
                </div>
              </div>
            ))}
            {typing&&(
              <div style={{display:"flex",gap:4,padding:"9px 12px",background:"rgba(255,255,255,.06)",borderRadius:"12px 12px 12px 3px",width:54}}>
                {[0,1,2].map(i=><span key={i} style={{width:6,height:6,background:"#D4AF37",borderRadius:"50%",animation:`bounce 1.2s ${i*.2}s ease infinite`}}/>)}
              </div>
            )}
            <div ref={bottom}/>
          </div>

          {/* Quick replies */}
          {msgs.length<3&&(
            <div style={{padding:"6px 10px",display:"flex",flexWrap:"wrap",gap:5}}>
              {QUICK.slice(0,3).map(q=>(
                <button key={q} onClick={()=>send(q)} style={{background:"rgba(212,175,55,.1)",border:"1px solid rgba(212,175,55,.3)",color:"#D4AF37",fontSize:10,padding:"4px 9px",borderRadius:16,cursor:"pointer"}}>{q}</button>
              ))}
            </div>
          )}

          {/* Phone input */}
          {step==="phone"&&(
            <div style={{padding:"8px 12px",borderTop:"1px solid rgba(212,175,55,.12)",display:"flex",gap:8}}>
              <input value={phone} onChange={e=>setPhone(e.target.value)} placeholder="+39 333..." style={{flex:1,background:"rgba(255,255,255,.06)",border:"1px solid rgba(212,175,55,.2)",borderRadius:7,padding:"8px 10px",color:"#E8E0D0",fontSize:12,outline:"none"}}/>
              <button onClick={submitPhone} style={{background:"#25D366",border:"none",borderRadius:7,padding:"0 12px",color:"#fff",fontSize:16,cursor:"pointer"}}>→</button>
            </div>
          )}

          {/* Text input */}
          {step==="chat"&&(
            <div style={{padding:"8px 12px",borderTop:"1px solid rgba(212,175,55,.12)",display:"flex",gap:8}}>
              <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&send(input)} placeholder="Scrivi un messaggio..." style={{flex:1,background:"rgba(255,255,255,.06)",border:"1px solid rgba(212,175,55,.2)",borderRadius:7,padding:"8px 10px",color:"#E8E0D0",fontSize:12,outline:"none"}}/>
              <button onClick={()=>send(input)} style={{background:"linear-gradient(135deg,#D4AF37,#B8962E)",border:"none",borderRadius:7,padding:"0 12px",color:"#080C10",fontWeight:700,fontSize:14,cursor:"pointer"}}>→</button>
            </div>
          )}
        </div>
      )}
    </>
  );
}

// ── FLOATING BUTTONS ───────────────────────────────────────────
function FloatingButtons() {
  return(
    <>
      {/* WhatsApp — Flow 1 */}
      <a href={`https://wa.me/${CLINIC.wa}?text=Salve,%20vorrei%20informazioni%20su%20un%20appuntamento.`}
        target="_blank" rel="noreferrer"
        style={{position:"fixed",bottom:100,right:24,zIndex:500,width:52,height:52,borderRadius:"50%",background:"#25D366",display:"flex",alignItems:"center",justifyContent:"center",boxShadow:"0 4px 20px rgba(37,211,102,.4)",transition:"transform .2s",animation:"waPulse 2s ease infinite"}}
        onMouseEnter={e=>e.currentTarget.style.transform="scale(1.1)"} onMouseLeave={e=>e.currentTarget.style.transform="scale(1)"} title="WhatsApp">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
      </a>
      {/* Voice — Retell AI */}
      <a href={`tel:${CLINIC.phone}`}
        style={{position:"fixed",bottom:28,right:24,zIndex:500,width:52,height:52,borderRadius:"50%",background:"linear-gradient(135deg,#D4AF37,#B8962E)",display:"flex",alignItems:"center",justifyContent:"center",boxShadow:"0 4px 20px rgba(212,175,55,.35)",transition:"transform .2s"}}
        onMouseEnter={e=>e.currentTarget.style.transform="scale(1.1)"} onMouseLeave={e=>e.currentTarget.style.transform="scale(1)"} title="Chiama AI 24/7">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#080C10" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81a19.79 19.79 0 01-3.07-8.67A2 2 0 012.18 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 7.91a16 16 0 006.08 6.08l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 14.92z"/></svg>
      </a>
    </>
  );
}

// ── FOOTER ─────────────────────────────────────────────────────
function Footer() {
  return(
    <footer style={{background:"#050810",borderTop:"1px solid rgba(212,175,55,.1)",padding:"3rem clamp(1rem,4vw,3rem) 2rem"}}>
      <div style={{maxWidth:1280,margin:"0 auto"}}>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:"2rem",marginBottom:"2rem"}}>
          <div>
            <div style={{color:"#F5E195",fontSize:18,fontFamily:"'Playfair Display',serif",fontWeight:700,marginBottom:8}}>Studio Dentistico Rossetti</div>
            <p style={{color:"#3A3028",fontSize:13,lineHeight:1.7}}>{CLINIC.tag}</p>
            <div style={{display:"flex",gap:10,marginTop:14}}>
              {[["📘","Facebook"],["📸","Instagram"],["💼","LinkedIn"]].map(([i,l])=>(
                <div key={l} style={{width:34,height:34,background:"rgba(212,175,55,.08)",border:"1px solid rgba(212,175,55,.15)",borderRadius:6,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",fontSize:16}}>{i}</div>
              ))}
            </div>
          </div>
          <div>
            <div style={{color:"#D4AF37",fontSize:11,letterSpacing:".1em",textTransform:"uppercase",marginBottom:12}}>Orari</div>
            {CLINIC.hours.map(([d,h])=>(
              <div key={d} style={{display:"flex",justifyContent:"space-between",color:"#3A3028",fontSize:12,marginBottom:4}}>
                <span>{d}</span><span style={{color:"#6A5A40"}}>{h}</span>
              </div>
            ))}
          </div>
          <div>
            <div style={{color:"#D4AF37",fontSize:11,letterSpacing:".1em",textTransform:"uppercase",marginBottom:12}}>Contatti Rapidi</div>
            {[[" 📞",CLINIC.phone,`tel:${CLINIC.phone}`],[" ✉️",CLINIC.email,`mailto:${CLINIC.email}`],[" 📍",CLINIC.address,CLINIC.maps]].map(([i,t,h])=>(
              <a key={t} href={h} style={{display:"flex",gap:6,color:"#3A3028",fontSize:12,marginBottom:8,transition:"color .2s"}}
                onMouseEnter={e=>e.currentTarget.style.color="#8A7A60"} onMouseLeave={e=>e.currentTarget.style.color="#3A3028"}>
                {i} {t}
              </a>
            ))}
          </div>
          <div>
            <div style={{color:"#D4AF37",fontSize:11,letterSpacing:".1em",textTransform:"uppercase",marginBottom:12}}>AI Automazioni Attive</div>
            {["Agente Vocale 24/7","WhatsApp Chatbot","Promemoria Automatici","Sistema Lista Attesa","Recensioni Automatiche","Report Settimanale"].map(a=>(
              <div key={a} style={{display:"flex",alignItems:"center",gap:6,marginBottom:6}}>
                <span style={{width:5,height:5,background:"#4CAF50",borderRadius:"50%"}}/>
                <span style={{color:"#3A3028",fontSize:12}}>{a}</span>
              </div>
            ))}
          </div>
        </div>
        <div style={{borderTop:"1px solid rgba(212,175,55,.07)",paddingTop:"1.5rem",display:"flex",justifyContent:"space-between",flexWrap:"wrap",gap:8}}>
          <span style={{color:"#2A2018",fontSize:11}}>© 2025 Studio Dentistico Rossetti — P.IVA 12345678901</span>
          <span style={{color:"#2A2018",fontSize:11}}>Powered by n8n + Retell AI + WhatsApp API ✦</span>
        </div>
      </div>
    </footer>
  );
}

// ── DASHBOARD (Flow 12 — owner KPI view) ─────────────────────
function Dashboard() {
  const [open,setOpen] = useState(false);
  const [pw,setPw] = useState("");
  const [authed,setAuthed] = useState(false);
  const [data,setData] = useState(null);
  const [loading,setLoading] = useState(false);
  const PASS = "admin2025"; // change this

  async function login(e) {
    e.preventDefault();
    if(pw===PASS){ setAuthed(true); loadData(); }
  }
  async function loadData(){
    setLoading(true);
    try {
      const r = await fetch(WH.flows.dashboard);
      const j = await r.json();
      setData(j);
    } catch {
      // Demo data when n8n not connected
      setData({
        new_patients:24,appointments:87,no_show_rate:"11%",
        review_avg:"4.9",reactivated:6,referrals:4,
        missed_recovered:8,waitlist_filled:3,
      });
    }
    setLoading(false);
  }

  const D = data||{};
  return(
    <>
      {/* Admin trigger */}
      <button onClick={()=>setOpen(true)} style={{
        position:"fixed",top:80,right:16,zIndex:400,
        background:"rgba(212,175,55,.08)",border:"1px solid rgba(212,175,55,.2)",
        color:"#D4AF37",fontSize:11,padding:"6px 12px",borderRadius:6,cursor:"pointer",letterSpacing:".06em"
      }}>📊 Dashboard</button>

      {open&&(
        <div style={{position:"fixed",inset:0,zIndex:2000,background:"rgba(0,0,0,.85)",backdropFilter:"blur(8px)",display:"flex",alignItems:"center",justifyContent:"center",padding:"1rem"}}>
          <div style={{background:"#0A0F16",border:"1px solid rgba(212,175,55,.25)",borderRadius:20,width:"100%",maxWidth:800,maxHeight:"90vh",overflowY:"auto",padding:"2rem"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:24}}>
              <h2 style={{color:"#F5E195",fontFamily:"'Playfair Display',serif",fontSize:24,fontWeight:700}}>📊 Owner Dashboard</h2>
              <button onClick={()=>setOpen(false)} style={{background:"none",border:"none",color:"#5A5448",fontSize:24,cursor:"pointer"}}>✕</button>
            </div>

            {!authed
              ?<form onSubmit={login} style={{display:"flex",gap:10,maxWidth:320}}>
                <Inp type="password" placeholder="Password admin" value={pw} onChange={e=>setPw(e.target.value)} style={{flex:1}}/>
                <Gold small>Accedi</Gold>
              </form>
              :<>
                <Badge>Flow 12 — Report Settimanale</Badge>
                {loading?<div style={{color:"#D4AF37",padding:"2rem",textAlign:"center"}}>⏳ Carico dati da n8n...</div>
                  :<>
                    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",gap:14,marginTop:20}}>
                      {[
                        ["🆕","Nuovi Pazienti",D.new_patients,"questa settimana"],
                        ["📅","Appuntamenti",D.appointments,"questo mese"],
                        ["❌","No-show Rate",D.no_show_rate,"vs 25% media"],
                        ["⭐","Review Score",D.review_avg,"/5 Google"],
                        ["🔄","Riattivati",D.reactivated,"pazienti recuperati"],
                        ["👥","Referral",D.referrals,"prenotazioni"],
                        ["📞","Chiamate Recover.",D.missed_recovered,"recuperate su 10"],
                        ["📋","Slot Waitlist",D.waitlist_filled,"riempiti automaticamente"],
                      ].map(([icon,label,val,sub])=>(
                        <Card key={label} style={{textAlign:"center"}}>
                          <div style={{fontSize:24,marginBottom:6}}>{icon}</div>
                          <div style={{color:"#D4AF37",fontSize:22,fontFamily:"'Playfair Display',serif",fontWeight:700}}>{val}</div>
                          <div style={{color:"#F5E195",fontSize:12,fontWeight:500,margin:"4px 0 2px"}}>{label}</div>
                          <div style={{color:"#3A3028",fontSize:11}}>{sub}</div>
                        </Card>
                      ))}
                    </div>
                    <div style={{marginTop:20,display:"flex",gap:10,flexWrap:"wrap"}}>
                      <Gold small onClick={loadData}>🔄 Aggiorna dati</Gold>
                      <Gold small outline onClick={()=>post(WH.flows.review,{trigger:"manual_report"})}>📤 Invia report WA</Gold>
                    </div>
                    <div style={{marginTop:16,padding:"12px 16px",background:"rgba(212,175,55,.06)",borderRadius:8,border:"1px solid rgba(212,175,55,.15)"}}>
                      <div style={{color:"#D4AF37",fontSize:12,fontWeight:600,marginBottom:4}}>🤖 AI Insight settimanale</div>
                      <p style={{color:"#6A6458",fontSize:12,lineHeight:1.6}}>Il tasso no-show è migliorato del 18% grazie ai promemoria automatici. 6 pazienti inattivi sono stati riattivati. Si consiglia di aumentare la capacità del martedì pomeriggio (slot più richiesto).</p>
                    </div>
                  </>
                }
              </>
            }
          </div>
        </div>
      )}
    </>
  );
}

// ── ROOT APP ───────────────────────────────────────────────────
export default function App() {
  return(
    <>
      <style>{GLOBAL_CSS}</style>
      <Navbar/>
      <main>
        <Hero/>
        <Divider/>
        <Services/>
        <Divider/>
        <HowItWorks/>
        <Divider/>
        <Team/>
        <Divider/>
        <BookingSection/>
        <Waitlist/>
        <Divider/>
        <IntakeForm/>
        <Divider/>
        <Reviews/>
        <Divider/>
        <Contacts/>
      </main>
      <Footer/>
      {/* Floating AI layer */}
      <FloatingButtons/>
      <ChatBot/>
      <Dashboard/>
    </>
  );
}
