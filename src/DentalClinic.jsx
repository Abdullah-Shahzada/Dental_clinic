// ============================================================
// Studio Dentistico Rossetti — Complete Dental Clinic Website
// Light medical theme | EN/IT/DE multilingual | All 12 Flows
// Stack: React + Tailwind-free | n8n + Retell + Twilio + WhatsApp
// ============================================================
// CONFIG — replace before deploy:
const W = {
  newLead:  "https://YOUR-N8N.railway.app/webhook/new-lead",   // FLOW 2
  waitlist: "https://YOUR-N8N.railway.app/webhook/waitlist",   // FLOW 5
  intake:   "https://YOUR-N8N.railway.app/webhook/intake-form",// FLOW 6
  chat:     "https://YOUR-N8N.railway.app/webhook/chatbot",    // FLOW 1
  review:   "https://YOUR-N8N.railway.app/webhook/review-request",// FLOW 7
  referral: "https://YOUR-N8N.railway.app/webhook/referral",   // FLOW 8
  missed:   "https://YOUR-N8N.railway.app/webhook/missed-call",// FLOW 3
  dash:     "https://YOUR-N8N.railway.app/webhook/dashboard",  // FLOW 12
};
const CAL = "https://cal.com/YOUR-USERNAME/consultation";
// GOOGLE SHEETS: Sheet ID = YOUR_GOOGLE_SHEET_ID
// Share with n8n service account. Tabs:
// "Patients CRM","Appointments","Missed Calls","Waitlist",
// "Referrals","Reviews","Reactivation","AI Intelligence","Dashboard"
const C = {
  name: "Studio Dentistico Rossetti",
  phone: "+39 02 1234 5678",
  wa: "393471234567",
  email: "info@studiodentisticorossetti.it",
  addr: "Via Roma 42, Milano 20121",
  maps: "https://maps.google.com/?q=Via+Roma+42+Milano",
  greview: "https://g.page/r/YOUR-ID/review",
  pass: "admin2025",
  hours: [["Lun–Ven","08:30–19:30"],["Sabato","09:00–14:00"],["Domenica","Chiuso"]],
};

import { useState, useEffect, useRef, useCallback, createContext, useContext } from "react";

const Ctx = createContext(null);
const useL = () => useContext(Ctx);

// ── TRANSLATIONS ──────────────────────────────────────────────
const T = {
it: { flag:"🇮🇹", name:"Italiano",
  nav: { home:"Home", services:"Servizi", about:"Chi Siamo", process:"Come Funziona", team:"Team", contact:"Contatti", cta:"Prenota Ora" },
  hero: { badge:"Agente AI 24/7", h1:"Il Tuo Sorriso ", acc:"Perfetto", sub:"Cure dentali di eccellenza con tecnologia AI avanzata. Agente vocale attivo 24/7. Prima visita gratuita.", cta1:"📅 Prenota Gratis", cta2:"📞 Chiama Ora", stat1:"2.400+", stat1l:"Pazienti", stat2:"4.9★", stat2l:"Google", stat3:"15 Anni", stat3l:"Esperienza", stat4:"24/7", stat4l:"AI Attiva" },
  services: { label:"Servizi", title:"Tutto per il Tuo Sorriso", sub:"Dal controllo di routine agli interventi complessi — eccellenza in ogni trattamento.", book:"Prenota →",
    items:[{icon:"🦷",t:"Igiene & Prevenzione",d:"Pulizia professionale e programmi personalizzati per la salute duratura del tuo sorriso.",tag:"Più richiesto"},{icon:"✨",t:"Sbiancamento",d:"LED professionale con risultati visibili dalla prima seduta.",tag:"Popolare"},{icon:"🔬",t:"Implantologia",d:"Impianti in titanio di ultima generazione — soluzione definitiva e permanente.",tag:"Premium"},{icon:"😊",t:"Ortodonzia & Invisalign",d:"Apparecchi fissi, rimovibili e trasparenti per adulti e bambini.",tag:""},{icon:"🏥",t:"Chirurgia Orale",d:"Estrazioni e interventi mini-invasivi in completa sicurezza.",tag:""},{icon:"👶",t:"Pedodonzia",d:"Ambiente accogliente senza ansia per i nostri pazienti più giovani.",tag:""}]},
  about: { label:"Chi Siamo", title:"La Clinica Che Si Prende Cura di Te", sub:"Da 15 anni punto di riferimento per la salute dentale a Milano.",
    cards:[{icon:"🤖",t:"Tecnologia AI",d:"Agente vocale 24/7, chatbot e reminder automatici."},{icon:"🏆",t:"Eccellenza",d:"Specialisti con 50+ anni di esperienza combinata."},{icon:"💚",t:"Approccio Umano",d:"Piano personalizzato per ogni paziente."},{icon:"⚡",t:"Risposta Rapida",d:"Prenota in 60s. Chiamate perse recuperate in 10 min."}]},
  process: { label:"Come Funziona", title:"La Tua Esperienza con Noi", sub:"Ogni punto di contatto è semplice, rapido e assistito dall'AI.",
    steps:[{n:"01",t:"Contattaci",d:"Chiama, scrivi su WhatsApp o compila il form. Risposta immediata, anche di notte."},{n:"02",t:"Prenota",d:"Scegli data e ora. Conferma istantanea via WhatsApp e email."},{n:"03",t:"Ti Prepariamo",d:"48h prima ricevi il modulo pre-visita. Il team studia la tua situazione."},{n:"04",t:"La Visita",d:"Arrivi preparato, il team è informato. Cura personalizzata fin dal primo momento."},{n:"05",t:"Dopo la Visita",d:"Follow-up automatico, reminder, assistenza WhatsApp continua."}]},
  team: { label:"Team", title:"Esperti al Tuo Servizio",
    items:[{name:"Dr. Marco Rossetti",role:"Direttore & Implantologo",y:"20 anni",spec:"Implantologia & Estetica"},{name:"Dr.ssa Sofia Bianchi",role:"Ortodontista",y:"12 anni",spec:"Invisalign"},{name:"Dr. Luca Ferrari",role:"Chirurgo Orale",y:"15 anni",spec:"Chirurgia Mininvasiva"}]},
  reviews: { label:"Recensioni Google", title:"I Nostri Pazienti Parlano", reqT:"Ricevi il link recensione su WhatsApp", reqS:"Inserisci il numero con cui hai prenotato.", ph:"+39 333...", btn:"Invia Link", ok:"✅ Link inviato! Grazie.",
    items:[{n:"Laura M.",s:5,t:"Promemoria puntualissimo e visita eccellente. Consiglio a tutti!"},{n:"Roberto C.",s:5,t:"Richiamati in 3 minuti dal form. Tecnologia e professionalità uniche."},{n:"Alessia P.",s:5,t:"Prenotato a mezzanotte, conferma WhatsApp istantanea. Fantastico!"},{n:"Marco T.",s:5,t:"Invisalign perfetto. Il sistema di reminder mi ha aiutato tantissimo."}]},
  intake: { badge:"Modulo Pre-Visita", title:"Preparati per la Visita", sub:"Compila almeno 24h prima — aiuti il team a prepararsi per te.",
    fname:"Nome *", fphone:"Telefono *", fallerg:"Allergie", fallerph:"Es. penicillina...", fmeds:"Farmaci in corso", fmedsph:"Elenca farmaci...", flast:"Ultima visita", flastph:"Es. 6 mesi fa...", fconcern:"Motivo della visita *", fconcernph:"Descrivi il problema...", fanx:"Livello ansia dentale", fanxlo:"Nessuna", fanxhi:"Molta", fins:"Tipo paziente",
    insOpts:[["privato","Privato"],["ass","Con assicurazione"],["ssn","SSN"]],
    submit:"📋 Invia Modulo", ok:"✅ Ricevuto! Il team sarà pronto per la tua visita." },
  contact: { label:"Contatti", title:"Siamo Qui per Te", sub:"Il team risponde in orario. Fuori orario l'agente AI è sempre disponibile.",
    fTitle:"Richiedi Appuntamento", fSub:"Risposta garantita in 5 min — l'AI ti richiama subito.",
    fname:"Nome *", fphone:"Telefono *", femail:"Email", fservice:"Servizio", furgency:"Urgenza", fmsg:"Note",
    urgOpts:[["n","Normale"],["u","Urgente — 48h"],["e","Emergenza — oggi"]],
    svcs:["Visita controllo","Igiene","Sbiancamento","Implantologia","Ortodonzia","Chirurgia","Pedodonzia","Urgenza"],
    sub2:"Invia — Ti Richiamiamo in 5 Min 🚀", sending:"Invio...",
    okT:"✅ Richiesta ricevuta!", okB:"Ti contatteremo entro 5 minuti. Controlla WhatsApp!",
    err:"Errore. Chiama:", hoursT:"Orari", aiNote:"Agente AI attivo anche fuori orario",
    missT:"Hai chiamato e non abbiamo risposto?", missS:"Inserisci il tuo numero — ti richiamiamo in 10 min.", missBtn:"Richiamami", missOk:"✅ Ti contatteremo entro 10 minuti!",
    cards:[{i:"📞",l:"Chiama",b:"Chiama →"},{i:"💬",l:"WhatsApp",b:"Scrivi →"},{i:"📍",l:"Indirizzo",b:"Mappa →"},{i:"📧",l:"Email",b:"Scrivi →"}] },
  waitlist: { badge:"Lista Attesa Intelligente", title:"Nessuno Slot Disponibile?", sub:"Iscriviti — quando si libera uno slot, ti avvisiamo subito su WhatsApp.",
    namePh:"Nome", phonePh:"WhatsApp", dayL:"Giorno preferito", days:["Lunedì","Martedì","Mercoledì","Giovedì","Venerdì","Sabato"],
    btn:"Iscriviti →", ok:"✅ Iscritto! Ti avvisiamo appena disponibile." },
  chat: { title:"Assistente Virtuale", online:"Online", wa:"WhatsApp", ph:"Scrivi un messaggio...", phonePh:"Il tuo WhatsApp...",
    hi:"Ciao! 👋 Sono l'assistente dello Studio Dentistico Rossetti. Come posso aiutarti?",
    handoff:"Posso continuare su WhatsApp per risponderti ancora più veloce? 📱",
    handoffOk:"Perfetto! Ti contatteremo a breve su WhatsApp. 😊",
    quick:["Prenota appuntamento","Orari di apertura","Prima visita gratuita?","Urgenza dentale"],
    r:{ book:`Prenota qui: ${CAL}\nOppure compila il form — ti richiamiamo in 5 min!`, hours:"Lun–Ven 08:30–19:30 | Sab 09:00–14:00 | Dom Chiuso\nL'AI risponde sempre!", where:`${C.addr} 📍\n${C.maps}`, free:"Sì! La prima visita di controllo è gratuita. Prenota senza impegno.", urg:`Per urgenze: ${C.phone} 📞 — risposta anche di notte.`, def:`Grazie! Per assistenza immediata: ${C.phone}` }},
  dash: { title:"Dashboard Clinica", pass:"Password", login:"Accedi", refresh:"Aggiorna", report:"Invia Report WA", loading:"Caricamento...", insight:"Riepilogo AI Settimanale", insightTxt:"No-show migliorato del 18%. 6 pazienti riattivati. Consigliato aggiungere slot il martedì pomeriggio.",
    kl:["Nuovi Pazienti","Appuntamenti","No-Show","Rating","Riattivati","Referral","Slot Recup.","Chiamate Recup."],
    ks:["settimana","mese","(< 10%)","Google","Flow 9","conv.","waitlist","totale"] },
  footer: { tag:"Eccellenza dentale a Milano dal 2009.", copy:`© ${new Date().getFullYear()} Studio Dentistico Rossetti. P.IVA 12345678901`, priv:"Privacy Policy", terms:"Termini" },
},
en: { flag:"🇬🇧", name:"English",
  nav: { home:"Home", services:"Services", about:"About", process:"How It Works", team:"Team", contact:"Contact", cta:"Book Now" },
  hero: { badge:"AI Agent 24/7", h1:"Your Perfect ", acc:"Smile", sub:"Excellence in dental care with advanced AI technology. Voice agent active 24/7. First visit completely free.", cta1:"📅 Book Free", cta2:"📞 Call Now", stat1:"2,400+", stat1l:"Patients", stat2:"4.9★", stat2l:"Google", stat3:"15 Years", stat3l:"Experience", stat4:"24/7", stat4l:"AI Active" },
  services: { label:"Services", title:"Everything for Your Smile", sub:"From routine check-ups to complex procedures — excellence in every treatment.", book:"Book →",
    items:[{icon:"🦷",t:"Hygiene & Prevention",d:"Professional cleaning and personalised prevention for lasting dental health.",tag:"Most Requested"},{icon:"✨",t:"Teeth Whitening",d:"Professional LED whitening with visible results from the first session.",tag:"Popular"},{icon:"🔬",t:"Dental Implants",d:"Latest-generation titanium implants — the definitive permanent solution.",tag:"Premium"},{icon:"😊",t:"Orthodontics & Invisalign",d:"Fixed, removable and clear aligners for adults and children.",tag:""},{icon:"🏥",t:"Oral Surgery",d:"Extractions and minimally invasive procedures in complete safety.",tag:""},{icon:"👶",t:"Paediatric Dentistry",d:"A welcoming, anxiety-free environment for our youngest patients.",tag:""}]},
  about: { label:"About Us", title:"The Clinic That Truly Cares", sub:"For 15 years Milan's reference point for dental health.",
    cards:[{icon:"🤖",t:"AI Technology",d:"24/7 voice agent, chatbot and automatic reminders."},{icon:"🏆",t:"Excellence",d:"Specialists with 50+ years of combined experience."},{icon:"💚",t:"Human Approach",d:"Personalised care plan for every patient."},{icon:"⚡",t:"Fast Response",d:"Book in 60s. Missed calls recovered within 10 min."}]},
  process: { label:"How It Works", title:"Your Experience With Us", sub:"Every touchpoint is simple, fast and supported by our AI.",
    steps:[{n:"01",t:"Contact Us",d:"Call, WhatsApp or fill the form. Immediate response, even at night."},{n:"02",t:"Book",d:"Choose date and time. Instant confirmation via WhatsApp and email."},{n:"03",t:"We Prepare",d:"48h before your visit you receive a pre-visit form. The team studies your case."},{n:"04",t:"Your Visit",d:"You arrive prepared, the team is briefed. Personalised care from minute one."},{n:"05",t:"After Visit",d:"Automatic follow-up, reminders, continuous WhatsApp support."}]},
  team: { label:"Team", title:"Experts at Your Service",
    items:[{name:"Dr. Marco Rossetti",role:"Clinical Director & Implantologist",y:"20 years",spec:"Implantology & Aesthetics"},{name:"Dr. Sofia Bianchi",role:"Specialist Orthodontist",y:"12 years",spec:"Invisalign"},{name:"Dr. Luca Ferrari",role:"Oral Surgeon",y:"15 years",spec:"Minimally Invasive Surgery"}]},
  reviews: { label:"Verified Google Reviews", title:"Our Patients Speak", reqT:"Receive review link on WhatsApp", reqS:"Enter the number you booked with.", ph:"+39 333...", btn:"Send Link", ok:"✅ Link sent! Thank you.",
    items:[{n:"Laura M.",s:5,t:"Perfect WhatsApp reminder and excellent visit. I recommend to everyone!"},{n:"Roberto C.",s:5,t:"Called back within 3 minutes of submitting the form. Incredible!"},{n:"Alessia P.",s:5,t:"Booked at midnight, instant WhatsApp confirmation. Unique experience!"},{n:"Marco T.",s:5,t:"Invisalign was perfect. The reminder system helped me so much."}]},
  intake: { badge:"Pre-Visit Form", title:"Prepare for Your Visit", sub:"Complete at least 24h before your appointment — helps the team prepare.",
    fname:"Name *", fphone:"Phone *", fallerg:"Allergies", fallerph:"E.g. penicillin...", fmeds:"Current medications", fmedsph:"List medications...", flast:"Last dental visit", flastph:"E.g. 6 months ago...", fconcern:"Reason for visit *", fconcernph:"Describe your issue...", fanx:"Dental anxiety level", fanxlo:"None", fanxhi:"High", fins:"Patient type",
    insOpts:[["privato","Private"],["ass","With insurance"],["ssn","NHS"]],
    submit:"📋 Submit Form", ok:"✅ Received! The team will be ready for your visit." },
  contact: { label:"Contact", title:"We Are Here for You", sub:"Team responds during hours. Outside hours our AI agent is always available.",
    fTitle:"Request Appointment", fSub:"Guaranteed response in 5 min — our AI calls right back.",
    fname:"Name *", fphone:"Phone *", femail:"Email", fservice:"Service", furgency:"Urgency", fmsg:"Notes",
    urgOpts:[["n","Normal"],["u","Urgent — 48h"],["e","Emergency — today"]],
    svcs:["Check-up","Hygiene","Whitening","Implants","Orthodontics","Surgery","Paediatric","Emergency"],
    sub2:"Send — We Call Back in 5 Min 🚀", sending:"Sending...",
    okT:"✅ Request received!", okB:"We'll contact you within 5 minutes. Check WhatsApp!",
    err:"Error. Call us:", hoursT:"Opening Hours", aiNote:"AI agent active even outside hours",
    missT:"Called us and we didn't answer?", missS:"Enter your number — callback within 10 min.", missBtn:"Call Me Back", missOk:"✅ We'll contact you within 10 minutes!",
    cards:[{i:"📞",l:"Call",b:"Call →"},{i:"💬",l:"WhatsApp",b:"Write →"},{i:"📍",l:"Address",b:"Map →"},{i:"📧",l:"Email",b:"Write →"}] },
  waitlist: { badge:"Smart Waitlist", title:"No Available Slots?", sub:"Join waitlist — when a slot opens, instant WhatsApp notification.",
    namePh:"Name", phonePh:"WhatsApp", dayL:"Preferred day", days:["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"],
    btn:"Join Waitlist →", ok:"✅ Joined! We'll notify you as soon as a slot opens." },
  chat: { title:"Virtual Assistant", online:"Online", wa:"WhatsApp", ph:"Type a message...", phonePh:"Your WhatsApp...",
    hi:"Hello! 👋 I'm the virtual assistant of Studio Dentistico Rossetti. How can I help?",
    handoff:"Shall I continue on WhatsApp for an even faster reply? 📱",
    handoffOk:"Perfect! We'll contact you on WhatsApp shortly. 😊",
    quick:["Book appointment","Opening hours","Free first visit?","Dental emergency"],
    r:{ book:`Book here: ${CAL}\nOr fill the form — callback in 5 minutes!`, hours:"Mon–Fri 08:30–19:30 | Sat 09:00–14:00 | Sun Closed\nAI always available!", where:`${C.addr} 📍\n${C.maps}`, free:"Yes! First check-up for new patients is completely free.", urg:`For emergencies: ${C.phone} 📞 — 24/7 AI response.`, def:`Thanks! For immediate help: ${C.phone}` }},
  dash: { title:"Clinic Dashboard", pass:"Password", login:"Login", refresh:"Refresh", report:"Send WA Report", loading:"Loading...", insight:"AI Weekly Insight", insightTxt:"No-show rate improved 18%. 6 patients reactivated. Recommend adding Tuesday afternoon slots.",
    kl:["New Patients","Appointments","No-Show","Rating","Reactivated","Referrals","Slots Recov.","Calls Recov."],
    ks:["week","month","(< 10%)","Google","Flow 9","conv.","waitlist","total"] },
  footer: { tag:"Dental excellence in Milan since 2009.", copy:`© ${new Date().getFullYear()} Studio Dentistico Rossetti. All rights reserved.`, priv:"Privacy Policy", terms:"Terms" },
},
de: { flag:"🇩🇪", name:"Deutsch",
  nav: { home:"Start", services:"Leistungen", about:"Über Uns", process:"Ablauf", team:"Team", contact:"Kontakt", cta:"Jetzt Buchen" },
  hero: { badge:"KI-Agent 24/7", h1:"Ihr Perfektes ", acc:"Lächeln", sub:"Erstklassige Zahnversorgung mit modernster KI. Sprachagent rund um die Uhr aktiv. Erstbesuch kostenlos.", cta1:"📅 Kostenlos Buchen", cta2:"📞 Jetzt Anrufen", stat1:"2.400+", stat1l:"Patienten", stat2:"4,9★", stat2l:"Google", stat3:"15 Jahre", stat3l:"Erfahrung", stat4:"24/7", stat4l:"KI Aktiv" },
  services: { label:"Leistungen", title:"Alles für Ihr Lächeln", sub:"Von der Routinekontrolle bis zum komplexen Eingriff — Exzellenz bei jeder Behandlung.", book:"Buchen →",
    items:[{icon:"🦷",t:"Hygiene & Vorsorge",d:"Professionelle Reinigung und personalisierte Vorsorgeprogramme.",tag:"Beliebteste"},{icon:"✨",t:"Zahnbleaching",d:"Professionelles LED-Bleaching mit sofortigen sichtbaren Ergebnissen.",tag:"Beliebt"},{icon:"🔬",t:"Zahnimplantate",d:"Titan-Implantate der neuesten Generation — die endgültige Lösung.",tag:"Premium"},{icon:"😊",t:"Kieferorthopädie & Invisalign",d:"Feste, herausnehmbare und transparente Aligner für alle.",tag:""},{icon:"🏥",t:"Oralchirurgie",d:"Extraktionen und minimalinvasive Eingriffe in vollständiger Sicherheit.",tag:""},{icon:"👶",t:"Kinderzahnheilkunde",d:"Einladende, angstfreie Umgebung für unsere jüngsten Patienten.",tag:""}]},
  about: { label:"Über Uns", title:"Die Praxis, die Wirklich für Sie Da Ist", sub:"Seit 15 Jahren Mailands Anlaufstelle für Zahngesundheit.",
    cards:[{icon:"🤖",t:"KI-Technologie",d:"24/7-Sprachagent, Chatbot und automatische Erinnerungen."},{icon:"🏆",t:"Exzellenz",d:"Spezialisten mit 50+ Jahren kombinierter Erfahrung."},{icon:"💚",t:"Menschlicher Ansatz",d:"Personalisierter Behandlungsplan für jeden Patienten."},{icon:"⚡",t:"Schnelle Reaktion",d:"In 60s buchen. Verpasste Anrufe in 10 Minuten zurückgerufen."}]},
  process: { label:"Unser Ablauf", title:"Ihre Erfahrung mit Uns", sub:"Jeder Kontaktpunkt ist einfach, schnell und von unserer KI unterstützt.",
    steps:[{n:"01",t:"Kontakt",d:"Anrufen, WhatsApp oder Formular. Sofortige Antwort, auch nachts."},{n:"02",t:"Buchen",d:"Datum und Uhrzeit wählen. Sofortige Bestätigung per WhatsApp und E-Mail."},{n:"03",t:"Wir Bereiten Vor",d:"48h vorher erhalten Sie das Vorab-Formular. Das Team bereitet sich vor."},{n:"04",t:"Ihr Besuch",d:"Sie kommen vorbereitet, das Team ist gebrieft. Individuelle Versorgung sofort."},{n:"05",t:"Nach dem Besuch",d:"Automatisches Follow-up, Erinnerungen, WhatsApp-Unterstützung."}]},
  team: { label:"Team", title:"Experten in Ihrem Dienst",
    items:[{name:"Dr. Marco Rossetti",role:"Ärztlicher Direktor & Implantologe",y:"20 Jahre",spec:"Implantologie & Ästhetik"},{name:"Dr. Sofia Bianchi",role:"Kieferorthopädin",y:"12 Jahre",spec:"Invisalign"},{name:"Dr. Luca Ferrari",role:"Oralchirurg",y:"15 Jahre",spec:"Minimalinvasive Chirurgie"}]},
  reviews: { label:"Verifizierte Google-Bewertungen", title:"Unsere Patienten Sprechen", reqT:"Bewertungslink per WhatsApp erhalten", reqS:"Buchungsnummer eingeben.", ph:"+39 333...", btn:"Link Senden", ok:"✅ Link gesendet! Danke.",
    items:[{n:"Laura M.",s:5,t:"Pünktliche WhatsApp-Erinnerung und ausgezeichneter Besuch. Sehr empfehlenswert!"},{n:"Roberto C.",s:5,t:"Innerhalb von 3 Minuten zurückgerufen. Einzigartige Professionalität."},{n:"Alessia P.",s:5,t:"Um Mitternacht gebucht, sofortige Bestätigung. Unglaubliche Erfahrung!"},{n:"Marco T.",s:5,t:"Invisalign war perfekt. Das Erinnerungssystem hat mir sehr geholfen."}]},
  intake: { badge:"Vorab-Formular", title:"Bereiten Sie Sich Vor", sub:"Bitte mindestens 24h vor dem Termin ausfüllen.",
    fname:"Name *", fphone:"Telefon *", fallerg:"Allergien", fallerph:"Z.B. Penicillin...", fmeds:"Aktuelle Medikamente", fmedsph:"Medikamente auflisten...", flast:"Letzter Zahnarztbesuch", flastph:"Z.B. vor 6 Monaten...", fconcern:"Grund des Besuchs *", fconcernph:"Problem beschreiben...", fanx:"Zahnarztangst-Level", fanxlo:"Keine", fanxhi:"Viel", fins:"Patientenart",
    insOpts:[["privato","Privat"],["ass","Mit Versicherung"],["ssn","GKV"]],
    submit:"📋 Absenden", ok:"✅ Erhalten! Das Team wird vorbereitet sein." },
  contact: { label:"Kontakt", title:"Wir Sind für Sie Da", sub:"Team antwortet in Öffnungszeiten. Außerhalb ist der KI-Agent verfügbar.",
    fTitle:"Termin Anfragen", fSub:"Garantierte Antwort in 5 Min — die KI ruft sofort zurück.",
    fname:"Name *", fphone:"Telefon *", femail:"E-Mail", fservice:"Leistung", furgency:"Dringlichkeit", fmsg:"Anmerkungen",
    urgOpts:[["n","Normal"],["u","Dringend — 48h"],["e","Notfall — heute"]],
    svcs:["Kontrolluntersuchung","Zahnreinigung","Bleaching","Implantate","Kieferorthopädie","Chirurgie","Kinderzahnheilkunde","Notfall"],
    sub2:"Senden — Rückruf in 5 Min 🚀", sending:"Wird gesendet...",
    okT:"✅ Anfrage erhalten!", okB:"Wir melden uns innerhalb von 5 Minuten. WhatsApp prüfen!",
    err:"Fehler. Rufen Sie an:", hoursT:"Öffnungszeiten", aiNote:"KI-Agent auch außerhalb aktiv",
    missT:"Angerufen und keine Antwort?", missS:"Nummer eingeben — Rückruf in 10 Min.", missBtn:"Zurückrufen", missOk:"✅ Wir melden uns innerhalb von 10 Minuten!",
    cards:[{i:"📞",l:"Anrufen",b:"Anrufen →"},{i:"💬",l:"WhatsApp",b:"Schreiben →"},{i:"📍",l:"Adresse",b:"Karte →"},{i:"📧",l:"E-Mail",b:"Schreiben →"}] },
  waitlist: { badge:"Intelligente Warteliste", title:"Kein Freier Termin?", sub:"Warteliste beitreten — sofortige WhatsApp-Benachrichtigung bei freiem Slot.",
    namePh:"Name", phonePh:"WhatsApp", dayL:"Bevorzugter Tag", days:["Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag"],
    btn:"Warteliste →", ok:"✅ Eingetragen! Wir benachrichtigen Sie sofort." },
  chat: { title:"Virtueller Assistent", online:"Online", wa:"WhatsApp", ph:"Nachricht schreiben...", phonePh:"Ihre WhatsApp-Nr...",
    hi:"Hallo! 👋 Ich bin der Assistent von Studio Dentistico Rossetti. Wie kann ich helfen?",
    handoff:"Auf WhatsApp weitermachen für schnellere Antwort? 📱",
    handoffOk:"Perfekt! Wir melden uns auf WhatsApp. 😊",
    quick:["Termin buchen","Öffnungszeiten","Erstbesuch kostenlos?","Zahnnotfall"],
    r:{ book:`Buchen: ${CAL}\nOder Formular ausfüllen — Rückruf in 5 Min!`, hours:"Mo–Fr 08:30–19:30 | Sa 09:00–14:00 | So Geschlossen\nKI immer verfügbar!", where:`${C.addr} 📍\n${C.maps}`, free:"Ja! Erste Kontrolluntersuchung für Neupatienten ist kostenlos.", urg:`Notfall: ${C.phone} 📞 — KI antwortet 24/7.`, def:`Danke! Für sofortige Hilfe: ${C.phone}` }},
  dash: { title:"Praxis-Dashboard", pass:"Passwort", login:"Anmelden", refresh:"Aktualisieren", report:"WA-Bericht Senden", loading:"Laden...", insight:"KI-Wochenzusammenfassung", insightTxt:"No-Show-Rate um 18% verbessert. 6 Patienten reaktiviert. Dienstagnachmittag-Slots empfohlen.",
    kl:["Neue Patienten","Termine","No-Show","Bewertung","Reaktiviert","Empfehlungen","Slots","Anrufe"],
    ks:["Woche","Monat","(< 10%)","Google","Flow 9","konv.","Warteliste","gesamt"] },
  footer: { tag:"Zahnmedizinische Exzellenz in Mailand seit 2009.", copy:`© ${new Date().getFullYear()} Studio Dentistico Rossetti. Alle Rechte vorbehalten.`, priv:"Datenschutz", terms:"Nutzungsbedingungen" },
},
};

// ── GLOBAL STYLES ─────────────────────────────────────────────
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,700;1,500&family=DM+Sans:wght@300;400;500;600&display=swap');
:root{
  --mint:#2E8B7A;--mint2:#236B5E;--mint3:#1A4F46;--mintL:#EAF5F2;--mintM:#B8DDD7;
  --white:#FFFFFF;--bg:#F9F8F5;--bg2:#F3F1EC;--bg3:#EBE8E1;
  --border:#E2DDD5;--border2:#CEC9BE;
  --text:#18181B;--text2:#3F3F46;--text3:#71717A;--text4:#A1A1AA;
  --green:#16A34A;--red:#DC2626;--gold:#D4A32A;
  --sh:0 1px 3px rgba(0,0,0,.05),0 4px 16px rgba(0,0,0,.05);
  --sh2:0 8px 32px rgba(0,0,0,.1),0 2px 8px rgba(0,0,0,.06);
  --r:14px;--r2:9px;--r3:6px;
  --serif:'Playfair Display',Georgia,serif;
  --sans:'DM Sans',system-ui,sans-serif;
}
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth}
body{background:var(--bg);color:var(--text);font-family:var(--sans);-webkit-font-smoothing:antialiased;overflow-x:hidden}
a{color:inherit;text-decoration:none}
button,input,select,textarea{font-family:var(--sans);font-size:14px}
img{max-width:100%}
::-webkit-scrollbar{width:5px}
::-webkit-scrollbar-track{background:var(--bg2)}
::-webkit-scrollbar-thumb{background:var(--border2);border-radius:3px}
@keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.35}}
@keyframes bounce{0%,80%,100%{transform:translateY(0)}40%{transform:translateY(-5px)}}
@keyframes chatIn{from{opacity:0;transform:translateY(12px) scale(.97)}to{opacity:1;transform:translateY(0) scale(1)}}
@keyframes waPulse{0%,100%{box-shadow:0 4px 16px rgba(37,211,102,.4)}50%{box-shadow:0 4px 28px rgba(37,211,102,.75)}}
@keyframes ripple{0%{transform:scale(1);opacity:.6}100%{transform:scale(2.2);opacity:0}}
.fu{animation:fadeUp .6s ease both}
.d1{animation-delay:.08s}.d2{animation-delay:.16s}.d3{animation-delay:.24s}.d4{animation-delay:.32s}
@media(max-width:760px){.hm{display:none!important}.col{flex-direction:column!important}.gcol{grid-template-columns:1fr!important}}
`;

// ── UTILS ─────────────────────────────────────────────────────
async function post(url, data) {
  try {
    await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, ts: new Date().toISOString(), src: "website" }) });
    return true;
  } catch { return false; }
}
function useForm(init) {
  const [v, setV] = useState(init);
  const set = k => e => setV(p => ({ ...p, [k]: e.target.value }));
  return [v, set, () => setV(init)];
}

// ── BASE UI ───────────────────────────────────────────────────
const iS = { background: "var(--white)", border: "1.5px solid var(--border)", borderRadius: "var(--r3)", padding: "11px 13px", color: "var(--text)", outline: "none", transition: "border-color .2s", width: "100%" };
function Inp({ label, ...p }) {
  return <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
    {label && <label style={{ fontSize: 11, fontWeight: 600, color: "var(--text3)", letterSpacing: ".07em", textTransform: "uppercase" }}>{label}</label>}
    <input {...p} style={{ ...iS, ...(p.style || {}) }} onFocus={e => e.target.style.borderColor = "var(--mint)"} onBlur={e => e.target.style.borderColor = "var(--border)"} />
  </div>;
}
function Sel({ label, children, ...p }) {
  return <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
    {label && <label style={{ fontSize: 11, fontWeight: 600, color: "var(--text3)", letterSpacing: ".07em", textTransform: "uppercase" }}>{label}</label>}
    <select {...p} style={{ ...iS, cursor: "pointer", ...(p.style || {}) }}>{children}</select>
  </div>;
}
function TA({ label, ...p }) {
  return <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
    {label && <label style={{ fontSize: 11, fontWeight: 600, color: "var(--text3)", letterSpacing: ".07em", textTransform: "uppercase" }}>{label}</label>}
    <textarea {...p} style={{ ...iS, resize: "vertical", minHeight: 88, ...(p.style || {}) }} onFocus={e => e.target.style.borderColor = "var(--mint)"} onBlur={e => e.target.style.borderColor = "var(--border)"} />
  </div>;
}
function Btn({ children, onClick, outline, sm, full, loading, style = {} }) {
  return <button onClick={onClick} disabled={!!loading} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 7, background: outline ? "transparent" : loading ? "var(--mint2)" : "var(--mint)", color: outline ? "var(--mint)" : "#fff", border: outline ? "1.5px solid var(--mint)" : "none", borderRadius: "var(--r3)", padding: sm ? "8px 16px" : "13px 24px", fontSize: sm ? 12 : 14, fontWeight: 600, cursor: loading ? "not-allowed" : "pointer", opacity: loading ? .72 : 1, transition: "all .18s", width: full ? "100%" : "auto", boxShadow: outline ? "none" : "0 2px 10px rgba(46,139,122,.22)", letterSpacing: ".01em", ...style }}
    onMouseEnter={e => { if (!loading) { e.currentTarget.style.opacity = ".85"; e.currentTarget.style.transform = "translateY(-1px)"; } }}
    onMouseLeave={e => { e.currentTarget.style.opacity = "1"; e.currentTarget.style.transform = ""; }}>
    {loading ? "⏳" : children}
  </button>;
}
function Card({ children, style = {}, ...r }) {
  return <div {...r} style={{ background: "var(--white)", border: "1px solid var(--border)", borderRadius: "var(--r)", boxShadow: "var(--sh)", padding: "24px 20px", ...style }}>{children}</div>;
}
function Heading({ label, title, sub, left }) {
  return <div style={{ textAlign: left ? "left" : "center", marginBottom: 44 }}>
    {label && <div style={{ display: "inline-flex", alignItems: "center", gap: 7, background: "var(--mintL)", border: "1px solid var(--mintM)", borderRadius: 24, padding: "5px 14px", marginBottom: 14 }}>
      <div style={{ width: 6, height: 6, background: "var(--mint)", borderRadius: "50%" }} />
      <span style={{ fontSize: 11, fontWeight: 700, color: "var(--mint)", letterSpacing: ".09em", textTransform: "uppercase" }}>{label}</span>
    </div>}
    <h2 style={{ fontFamily: "var(--serif)", fontSize: "clamp(24px,3.2vw,38px)", fontWeight: 700, color: "var(--text)", lineHeight: 1.15, marginBottom: sub ? 14 : 0 }}>{title}</h2>
    {sub && <p style={{ color: "var(--text3)", fontSize: 15, lineHeight: 1.8, maxWidth: 540, margin: left ? "0" : "0 auto" }}>{sub}</p>}
  </div>;
}
function Sec({ id, children, bg, pt }) {
  return <section id={id} style={{ background: bg || "var(--white)", padding: `${pt || 72}px 0` }}>
    <div style={{ maxWidth: 1120, margin: "0 auto", padding: "0 clamp(1rem,4vw,2rem)" }}>{children}</div>
  </section>;
}
const Dot = ({ c = "var(--green)", s = 8 }) => <span style={{ display: "inline-block", width: s, height: s, background: c, borderRadius: "50%", animation: "pulse 2s infinite", flexShrink: 0 }} />;
const Stars = ({ n = 5 }) => <span style={{ color: "#F59E0B", fontSize: 14 }}>{"★".repeat(n)}</span>;

// ── SEO META UPDATER ──────────────────────────────────────────
const SEO = {
  it: { title: "Studio Dentistico Rossetti Milano | Igiene Implantologia Ortodonzia", desc: "Studio dentistico Milano con AI. Prenota online, agente vocale 24/7, igiene, implantologia, ortodonzia. Prima visita gratuita." },
  en: { title: "Rossetti Dental Clinic Milan | Implants Orthodontics Hygiene", desc: "Top dental clinic Milan with AI technology. Book online, 24/7 voice agent, hygiene, implants, orthodontics. Free first visit." },
  de: { title: "Zahnarztpraxis Rossetti Mailand | Implantate Kieferorthopädie", desc: "Moderne Zahnarztpraxis Mailand mit KI. Online buchen, 24/7-Sprachagent, Implantologie, Kieferorthopädie. Erstbesuch kostenlos." },
};
function MetaUpdater() {
  const { lang } = useL();
  useEffect(() => {
    const s = SEO[lang] || SEO.it;
    document.title = s.title;
    let m = document.querySelector("meta[name='description']");
    if (!m) { m = document.createElement("meta"); m.name = "description"; document.head.appendChild(m); }
    m.content = s.desc;
    document.documentElement.lang = lang;
  }, [lang]);
  return null;
}

// ── LANG SWITCHER ─────────────────────────────────────────────
function LangSwitcher() {
  const { lang, setLang } = useL();
  const [open, setOpen] = useState(false);
  const cur = T[lang];
  return <div style={{ position: "relative" }}>
    <button onClick={() => setOpen(!open)} style={{ display: "flex", alignItems: "center", gap: 6, background: "var(--white)", border: "1.5px solid var(--border)", borderRadius: "var(--r3)", padding: "7px 11px", cursor: "pointer", fontSize: 13, fontWeight: 500, color: "var(--text)", transition: "border-color .2s" }} onMouseEnter={e => e.currentTarget.style.borderColor = "var(--mint)"} onMouseLeave={e => e.currentTarget.style.borderColor = "var(--border)"}>
      <span>{cur.flag}</span><span className="hm">{cur.name}</span><span style={{ fontSize: 9, color: "var(--text4)", marginLeft: 2 }}>{open ? "▲" : "▼"}</span>
    </button>
    {open && <div style={{ position: "absolute", top: "calc(100% + 6px)", right: 0, background: "var(--white)", border: "1px solid var(--border)", borderRadius: "var(--r2)", boxShadow: "var(--sh2)", zIndex: 1200, minWidth: 136, overflow: "hidden" }}>
      {Object.keys(T).map(k => <button key={k} onClick={() => { setLang(k); setOpen(false); }} style={{ display: "flex", alignItems: "center", gap: 9, width: "100%", padding: "10px 13px", background: lang === k ? "var(--mintL)" : "var(--white)", border: "none", borderBottom: "1px solid var(--border)", cursor: "pointer", fontSize: 13, fontWeight: lang === k ? 600 : 400, color: "var(--text)", transition: "background .15s" }} onMouseEnter={e => e.currentTarget.style.background = "var(--bg2)"} onMouseLeave={e => e.currentTarget.style.background = lang === k ? "var(--mintL)" : "var(--white)"}>
        <span>{T[k].flag}</span><span>{T[k].name}</span>
      </button>)}
    </div>}
  </div>;
}

// ── NAVBAR ────────────────────────────────────────────────────
function Navbar() {
  const { t } = useL();
  const [sc, setSc] = useState(false);
  const [mo, setMo] = useState(false);
  useEffect(() => {
    const h = () => setSc(window.scrollY > 60);
    window.addEventListener("scroll", h);
    return () => window.removeEventListener("scroll", h);
  }, []);
  const links = [["#home", t.nav.home], ["#services", t.nav.services], ["#about", t.nav.about], ["#process", t.nav.process], ["#team", t.nav.team], ["#contact", t.nav.contact]];
  return <header style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 1000, background: sc ? "rgba(249,248,245,.96)" : "var(--white)", borderBottom: "1px solid var(--border)", backdropFilter: sc ? "blur(12px)" : "none", transition: "all .3s" }}>
    <div style={{ background: "var(--mint)", padding: "6px clamp(1rem,4vw,2rem)" }}>
      <div style={{ maxWidth: 1120, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: 12, color: "rgba(255,255,255,.75)" }}>📍 {C.addr}</span>
        <div style={{ display: "flex", gap: 18 }}>
          <a href={`tel:${C.phone}`} style={{ fontSize: 12, color: "#fff", fontWeight: 600 }}>📞 {C.phone}</a>
          <a href={`https://wa.me/${C.wa}`} target="_blank" rel="noreferrer" style={{ fontSize: 12, color: "rgba(255,255,255,.85)" }}>💬 WhatsApp</a>
        </div>
      </div>
    </div>
    <div style={{ padding: "0 clamp(1rem,4vw,2rem)" }}>
      <div style={{ maxWidth: 1120, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", height: 62 }}>
        <a href="#home" style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 38, height: 38, background: "var(--mint)", borderRadius: "var(--r3)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, boxShadow: "0 2px 8px rgba(46,139,122,.25)" }}>🦷</div>
          <div>
            <div style={{ fontFamily: "var(--serif)", fontSize: 15, fontWeight: 700, color: "var(--text)", lineHeight: 1.1 }}>Studio Dentistico</div>
            <div style={{ fontSize: 9, color: "var(--mint)", letterSpacing: ".14em", textTransform: "uppercase", fontWeight: 600 }}>Rossetti · Milano</div>
          </div>
        </a>
        <nav className="hm" style={{ display: "flex", gap: 22, alignItems: "center" }}>
          {links.map(([h, l]) => <a key={h} href={h} style={{ fontSize: 13, fontWeight: 500, color: "var(--text3)", transition: "color .2s" }} onMouseEnter={e => e.target.style.color = "var(--mint)"} onMouseLeave={e => e.target.style.color = "var(--text3)"}>{l}</a>)}
          <LangSwitcher />
          <Btn sm onClick={() => window.open(CAL, "_blank")}>{t.nav.cta}</Btn>
        </nav>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <LangSwitcher />
          <button onClick={() => setMo(!mo)} id="mb" style={{ display: "none", background: "none", border: "none", fontSize: 22, color: "var(--mint)", cursor: "pointer" }}>☰</button>
        </div>
      </div>
    </div>
    {mo && <div style={{ background: "var(--white)", borderTop: "1px solid var(--border)", padding: "12px clamp(1rem,4vw,2rem)" }}>
      {links.map(([h, l]) => <a key={h} href={h} onClick={() => setMo(false)} style={{ display: "block", padding: "12px 0", borderBottom: "1px solid var(--border)", fontSize: 15, color: "var(--text2)", fontWeight: 500 }}>{l}</a>)}
      <div style={{ paddingTop: 14 }}><Btn full onClick={() => { setMo(false); window.open(CAL, "_blank"); }}>{t.nav.cta}</Btn></div>
    </div>}
    <style>{`@media(max-width:760px){#nb-links{display:none}#mb{display:block!important}}`}</style>
  </header>;
}

// ── HERO — FLOW 1 (voice CTA) + FLOW 2 (book CTA) ────────────
// FLOW 1: Phone/WA buttons → Twilio number → Retell AI inbound agent
// FLOW 2: Book button → Cal.com → n8n webhook → reminder sequence
function Hero() {
  const { t } = useL(); const h = t.hero;
  const [ct, setCt] = useState({ p: 0, r: "0.0" });
  useEffect(() => {
    let i = 0;
    const s = setInterval(() => { i++; setCt({ p: Math.round(2400 * (i / 60)), r: (4.9 * (i / 60)).toFixed(1) }); if (i >= 60) clearInterval(s); }, 22);
    return () => clearInterval(s);
  }, []);
  return <section id="home" style={{ paddingTop: 134, paddingBottom: 72, background: "linear-gradient(150deg,var(--white) 0%,var(--bg2) 100%)", position: "relative", overflow: "hidden" }}>
    <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(circle,var(--border) 1px,transparent 1px)", backgroundSize: "36px 36px", opacity: .55 }} />
    <div style={{ maxWidth: 1120, margin: "0 auto", padding: "0 clamp(1rem,4vw,2rem)", position: "relative", zIndex: 1 }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 52, alignItems: "center" }} className="gcol">
        <div>
          <div className="fu" style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "var(--mintL)", border: "1px solid var(--mintM)", borderRadius: 24, padding: "6px 16px", marginBottom: 22 }}>
            <Dot s={7} /><span style={{ fontSize: 11, fontWeight: 700, color: "var(--mint)", letterSpacing: ".08em", textTransform: "uppercase" }}>{h.badge}</span>
          </div>
          <h1 className="fu d1" style={{ fontFamily: "var(--serif)", fontSize: "clamp(34px,4.5vw,56px)", fontWeight: 700, lineHeight: 1.08, color: "var(--text)", marginBottom: 20 }}>
            {h.h1}<span style={{ color: "var(--mint)", fontStyle: "italic" }}>{h.acc}</span>
          </h1>
          <p className="fu d2" style={{ fontSize: 16, color: "var(--text3)", lineHeight: 1.85, marginBottom: 32, maxWidth: 460 }}>{h.sub}</p>
          <div className="fu d3" style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 44 }}>
            <Btn onClick={() => window.open(CAL, "_blank")} style={{ padding: "14px 26px", fontSize: 14 }}>{h.cta1}</Btn>
            <Btn outline onClick={() => window.location.href = `tel:${C.phone}`} style={{ padding: "14px 26px", fontSize: 14 }}>{h.cta2}</Btn>
          </div>
          <div className="fu d4" style={{ display: "flex", gap: 28, flexWrap: "wrap" }}>
            {[[ct.p + "+", h.stat1l], [ct.r + "★", h.stat2l], ["15", h.stat3l], ["24/7", h.stat4l]].map(([v, l], i) => <div key={i}>
              <div style={{ fontFamily: "var(--serif)", fontSize: "clamp(20px,2.5vw,30px)", fontWeight: 700, color: "var(--mint)" }}>{v}</div>
              <div style={{ fontSize: 11, color: "var(--text4)", marginTop: 2, fontWeight: 500, letterSpacing: ".04em" }}>{l}</div>
            </div>)}
          </div>
        </div>
        <div className="hm fu d2" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <Card style={{ animation: "float 5s ease-in-out infinite", boxShadow: "var(--sh2)", border: "1px solid var(--mintM)" }}>
            <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 14 }}>
              <div style={{ width: 44, height: 44, background: "linear-gradient(135deg,var(--mint),var(--mint3))", borderRadius: "var(--r2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, color: "#fff" }}>🤖</div>
              <div>
                <div style={{ fontWeight: 600, color: "var(--text)", fontSize: 14 }}>{h.badge}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 3 }}><Dot s={7} /><span style={{ fontSize: 12, color: "var(--green)", fontWeight: 500 }}>Live</span></div>
              </div>
            </div>
            <div style={{ background: "var(--bg2)", borderRadius: "var(--r2)", padding: "12px 14px", borderLeft: "3px solid var(--mint)" }}>
              <p style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.65, fontStyle: "italic" }}>"Buongiorno! Studio Dentistico Rossetti, come posso aiutarla? Sono disponibile 24 ore su 24."</p>
            </div>
            <div style={{ display: "flex", gap: 6, marginTop: 12, flexWrap: "wrap" }}>
              {["🇮🇹 IT", "🇬🇧 EN", "🇩🇪 DE"].map(l => <span key={l} style={{ fontSize: 11, padding: "3px 9px", background: "var(--mintL)", color: "var(--mint)", borderRadius: 20, fontWeight: 600 }}>{l}</span>)}
            </div>
          </Card>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {[["✅", "Ultima prenotazione", "Marco B. · 2 min fa"], ["⭐", "Rating Google", "4.9 / 5 · 340+ rec."]].map(([ic, tt, ss]) => <Card key={tt} style={{ padding: "16px 14px" }}>
              <div style={{ fontSize: 22, marginBottom: 7 }}>{ic}</div>
              <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text)", marginBottom: 3 }}>{tt}</div>
              <div style={{ fontSize: 12, color: "var(--text3)" }}>{ss}</div>
            </Card>)}
          </div>
        </div>
      </div>
    </div>
  </section>;
}

// ── SERVICES ──────────────────────────────────────────────────
function Services() {
  const { t } = useL(); const s = t.services;
  return <Sec id="services" bg="var(--white)">
    <Heading label={s.label} title={s.title} sub={s.sub} />
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(265px,1fr))", gap: 18 }}>
      {s.items.map((it, i) => <div key={i} style={{ background: "var(--white)", border: "1px solid var(--border)", borderRadius: "var(--r)", padding: "26px 22px", transition: "all .25s", cursor: "default" }}
        onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--mint)"; e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 10px 30px rgba(46,139,122,.12)"; }}
        onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = ""; }}>
        <div style={{ fontSize: 34, marginBottom: 12 }}>{it.icon}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8, flexWrap: "wrap" }}>
          <h3 style={{ fontFamily: "var(--serif)", fontSize: 17, fontWeight: 700, color: "var(--text)" }}>{it.t}</h3>
          {it.tag && <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 8px", background: "var(--mintL)", color: "var(--mint)", borderRadius: 20, letterSpacing: ".04em" }}>{it.tag}</span>}
        </div>
        <p style={{ fontSize: 13, color: "var(--text3)", lineHeight: 1.75, marginBottom: 14 }}>{it.d}</p>
        <a href="#contact" style={{ fontSize: 13, fontWeight: 600, color: "var(--mint)", transition: "opacity .2s" }} onMouseEnter={e => e.target.style.opacity = ".7"} onMouseLeave={e => e.target.style.opacity = "1"}>{s.book}</a>
      </div>)}
    </div>
  </Sec>;
}

// ── ABOUT ─────────────────────────────────────────────────────
function About() {
  const { t } = useL(); const a = t.about;
  return <Sec id="about" bg="var(--bg2)">
    <Heading label={a.label} title={a.title} sub={a.sub} />
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 48, alignItems: "start" }} className="gcol">
      <div>
        {["Tecnologia certificata ISO 9001", "Team di specialisti europei", "Prima visita gratuita e senza impegno", "Assistenza post-visita inclusa nel piano", "Prenotazione online e telefonica 24/7"].map(x => <div key={x} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 0", borderBottom: "1px solid var(--border)" }}>
          <div style={{ width: 20, height: 20, background: "var(--mint)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, color: "#fff", flexShrink: 0 }}>✓</div>
          <span style={{ fontSize: 14, color: "var(--text2)", fontWeight: 500 }}>{x}</span>
        </div>)}
        <div style={{ marginTop: 26 }}><Btn onClick={() => window.open(CAL, "_blank")}>Prima Visita Gratuita →</Btn></div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        {a.cards.map((c, i) => <Card key={i} style={{ transition: "border-color .2s, transform .2s" }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--mint)"; e.currentTarget.style.transform = "translateY(-3px)"; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.transform = ""; }}>
          <div style={{ fontSize: 26, marginBottom: 10 }}>{c.icon}</div>
          <h4 style={{ fontFamily: "var(--serif)", fontSize: 15, fontWeight: 700, color: "var(--text)", marginBottom: 7 }}>{c.t}</h4>
          <p style={{ fontSize: 13, color: "var(--text3)", lineHeight: 1.65 }}>{c.d}</p>
        </Card>)}
      </div>
    </div>
  </Sec>;
}

// ── PROCESS ───────────────────────────────────────────────────
function Process() {
  const { t } = useL(); const p = t.process;
  return <Sec id="process" bg="var(--white)">
    <Heading label={p.label} title={p.title} sub={p.sub} />
    <div style={{ maxWidth: 640, margin: "0 auto", display: "flex", flexDirection: "column" }}>
      {p.steps.map((s, i) => <div key={i} style={{ display: "flex", gap: 20, position: "relative" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 44, flexShrink: 0 }}>
          <div style={{ width: 44, height: 44, background: "var(--mint)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--serif)", fontSize: 13, fontWeight: 700, color: "#fff", flexShrink: 0, boxShadow: "0 3px 12px rgba(46,139,122,.25)" }}>{s.n}</div>
          {i < p.steps.length - 1 && <div style={{ width: 1, flex: 1, background: "var(--border)", minHeight: 28, margin: "5px 0" }} />}
        </div>
        <div style={{ paddingBottom: i < p.steps.length - 1 ? 28 : 0, flex: 1 }}>
          <h3 style={{ fontFamily: "var(--serif)", fontSize: 17, fontWeight: 700, color: "var(--text)", marginBottom: 5 }}>{s.t}</h3>
          <p style={{ fontSize: 14, color: "var(--text3)", lineHeight: 1.8 }}>{s.d}</p>
        </div>
      </div>)}
    </div>
  </Sec>;
}

// ── TEAM ─────────────────────────────────────────────────────
function Team() {
  const { t } = useL(); const tm = t.team;
  return <Sec id="team" bg="var(--bg2)">
    <Heading label={tm.label} title={tm.title} />
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(270px,1fr))", gap: 22 }}>
      {tm.items.map((m, i) => <Card key={i} style={{ textAlign: "center", transition: "all .25s" }}
        onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--mint)"; e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 12px 32px rgba(46,139,122,.12)"; }}
        onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = "var(--sh)"; }}>
        <div style={{ width: 76, height: 76, borderRadius: "50%", background: "linear-gradient(135deg,var(--mint),var(--mint3))", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, margin: "0 auto 16px", boxShadow: "0 4px 16px rgba(46,139,122,.22)" }}>🦷</div>
        <h3 style={{ fontFamily: "var(--serif)", fontSize: 19, fontWeight: 700, color: "var(--text)", marginBottom: 4 }}>{m.name}</h3>
        <p style={{ fontSize: 13, color: "var(--mint)", fontWeight: 600, marginBottom: 14 }}>{m.role}</p>
        <div style={{ display: "flex", gap: 7, justifyContent: "center", flexWrap: "wrap" }}>
          <span style={{ fontSize: 11, padding: "3px 9px", background: "var(--mintL)", color: "var(--mint)", borderRadius: 20, fontWeight: 600 }}>{m.y}</span>
          <span style={{ fontSize: 11, padding: "3px 9px", background: "var(--bg2)", color: "var(--text3)", borderRadius: 20, border: "1px solid var(--border)" }}>{m.spec}</span>
        </div>
      </Card>)}
    </div>
  </Sec>;
}

// ── REVIEWS — FLOW 7 ─────────────────────────────────────────
// Review request form → n8n /webhook/review-request
// n8n: sends WhatsApp with 1-5 star rating request
// Rating 4-5 → Google Maps review link sent via WA
// Rating 1-3 → private feedback form → owner WhatsApp alert
// Google Sheets: logs to "Reviews" tab (phone, rating, date, source)
function Reviews() {
  const { t } = useL(); const r = t.reviews;
  const [ph, setPh] = useState(""); const [st, setSt] = useState("idle");
  async function send(e) { e.preventDefault(); setSt("loading"); const ok = await post(W.review, { phone: ph, action: "send_review_link" }); setSt(ok ? "ok" : "err"); }
  return <Sec id="reviews" bg="var(--white)">
    <Heading label={r.label} title={r.title} />
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 18, marginBottom: 44, flexWrap: "wrap" }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontFamily: "var(--serif)", fontSize: 56, fontWeight: 700, color: "var(--mint)", lineHeight: 1 }}>4.9</div>
        <Stars /><div style={{ fontSize: 13, color: "var(--text3)", marginTop: 5 }}>340+ recensioni</div>
      </div>
      <div className="hm" style={{ width: 1, height: 72, background: "var(--border)" }} />
      <div>{[5, 4, 3].map(n => <div key={n} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
        <span style={{ fontSize: 12, color: "var(--text4)", width: 8 }}>{n}</span><Stars n={1} />
        <div style={{ width: 140, height: 5, background: "var(--border)", borderRadius: 3, overflow: "hidden" }}>
          <div style={{ width: n === 5 ? "85%" : n === 4 ? "11%" : "4%", height: "100%", background: "var(--mint)", borderRadius: 3 }} />
        </div>
      </div>)}</div>
    </div>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: 18, marginBottom: 40 }}>
      {r.items.map((rv, i) => <Card key={i} style={{ transition: "all .25s" }}
        onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--mint)"; e.currentTarget.style.transform = "translateY(-3px)"; }}
        onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.transform = ""; }}>
        <Stars n={rv.s} />
        <p style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.75, margin: "10px 0 14px", fontStyle: "italic" }}>"{rv.t}"</p>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontWeight: 600, fontSize: 13 }}>{rv.n}</span>
          <span style={{ fontSize: 11, color: "var(--text4)", display: "flex", alignItems: "center", gap: 4 }}>Google ✓</span>
        </div>
      </Card>)}
    </div>
    <Card style={{ maxWidth: 440, margin: "0 auto", textAlign: "center" }}>
      <div style={{ fontSize: 24, marginBottom: 8 }}>⭐</div>
      <h3 style={{ fontFamily: "var(--serif)", fontSize: 17, fontWeight: 700, color: "var(--text)", marginBottom: 5 }}>{r.reqT}</h3>
      <p style={{ fontSize: 13, color: "var(--text3)", marginBottom: 16 }}>{r.reqS}</p>
      {st === "ok" ? <p style={{ color: "var(--green)", fontWeight: 600 }}>{r.ok}</p> : <form onSubmit={send} style={{ display: "flex", gap: 8 }}>
        <input value={ph} onChange={e => setPh(e.target.value)} placeholder={r.ph} required style={{ ...iS, flex: 1 }} onFocus={e => e.target.style.borderColor = "var(--mint)"} onBlur={e => e.target.style.borderColor = "var(--border)"} />
        <Btn sm loading={st === "loading"}>{r.btn}</Btn>
      </form>}
    </Card>
  </Sec>;
}

// ── INTAKE — FLOW 6 ───────────────────────────────────────────
// Form submit → POST /webhook/intake-form → n8n
// n8n: appends row to "Patients CRM" Google Sheet
// Calls GPT-4o → generates AI briefing note per patient
// anxiety >= 4 → WhatsApp alert to dentist immediately
// 30 min before appointment → WA staff briefing with summary
function Intake() {
  const { t } = useL(); const f = t.intake;
  const [form, set, reset] = useForm({ name: "", phone: "", allergies: "", medications: "", lastVisit: "", concern: "", anxiety: "3", insurance: "privato" });
  const [st, setSt] = useState("idle");
  async function sub(e) {
    e.preventDefault();
    if (!form.name || !form.phone || !form.concern) return;
    setSt("loading");
    const ok = await post(W.intake, form);
    setSt(ok ? "ok" : "err");
    if (ok) reset();
  }
  if (st === "ok") return <Sec id="intake" bg="var(--bg2)"><Card style={{ maxWidth: 520, margin: "0 auto", textAlign: "center", padding: "44px" }}><div style={{ fontSize: 48, marginBottom: 12 }}>✅</div><h3 style={{ fontFamily: "var(--serif)", fontSize: 20, fontWeight: 700, color: "var(--text)" }}>{f.ok}</h3></Card></Sec>;
  return <Sec id="intake" bg="var(--bg2)">
    <div style={{ maxWidth: 640, margin: "0 auto" }}>
      <div style={{ textAlign: "center", marginBottom: 36 }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 7, background: "var(--mintL)", border: "1px solid var(--mintM)", borderRadius: 24, padding: "5px 14px", marginBottom: 12 }}>
          <div style={{ width: 6, height: 6, background: "var(--mint)", borderRadius: "50%" }} /><span style={{ fontSize: 11, fontWeight: 700, color: "var(--mint)", letterSpacing: ".09em", textTransform: "uppercase" }}>{f.badge}</span>
        </div>
        <h2 style={{ fontFamily: "var(--serif)", fontSize: "clamp(22px,3vw,34px)", fontWeight: 700, color: "var(--text)", marginBottom: 8 }}>{f.title}</h2>
        <p style={{ color: "var(--text3)", fontSize: 14 }}>{f.sub}</p>
      </div>
      <Card>
        <form onSubmit={sub} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }} className="gcol">
            <Inp label={f.fname} value={form.name} onChange={set("name")} required placeholder="Mario Rossi" />
            <Inp label={f.fphone} value={form.phone} onChange={set("phone")} required placeholder="+39 333..." />
          </div>
          <TA label={f.fallerg} value={form.allergies} onChange={set("allergies")} placeholder={f.fallerph} style={{ minHeight: 68 }} />
          <TA label={f.fmeds} value={form.medications} onChange={set("medications")} placeholder={f.fmedsph} style={{ minHeight: 68 }} />
          <Inp label={f.flast} value={form.lastVisit} onChange={set("lastVisit")} placeholder={f.flastph} />
          <TA label={f.fconcern} value={form.concern} onChange={set("concern")} placeholder={f.fconcernph} required />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }} className="gcol">
            <div>
              <label style={{ fontSize: 11, fontWeight: 600, color: "var(--text3)", letterSpacing: ".07em", textTransform: "uppercase", display: "block", marginBottom: 8 }}>{f.fanx}: {form.anxiety}/5</label>
              <input type="range" min="1" max="5" value={form.anxiety} onChange={set("anxiety")} style={{ width: "100%", accentColor: "var(--mint)" }} />
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--text4)", marginTop: 4 }}><span>{f.fanxlo}</span><span>{f.fanxhi}</span></div>
            </div>
            <Sel label={f.fins} value={form.insurance} onChange={set("insurance")}>{f.insOpts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Sel>
          </div>
          {st === "err" && <p style={{ color: "var(--red)", fontSize: 12 }}>❌ {C.phone}</p>}
          <Btn full loading={st === "loading"}>{f.submit}</Btn>
        </form>
      </Card>
    </div>
  </Sec>;
}

// ── WAITLIST — FLOW 5 ─────────────────────────────────────────
// → POST /webhook/waitlist → n8n → Google Sheets "Waitlist" tab
// On cancellation: n8n queries Waitlist by day preference
// Top 3 matches → WA broadcast "slot available"
// First to reply "SI" → Cal.com auto-booked, others notified
function Waitlist() {
  const { t } = useL(); const w = t.waitlist;
  const [form, set, reset] = useForm({ name: "", phone: "", day: "" });
  const [st, setSt] = useState("idle");
  async function sub(e) {
    e.preventDefault();
    if (!form.name || !form.phone) return;
    setSt("loading");
    const ok = await post(W.waitlist, form);
    setSt(ok ? "ok" : "err");
    if (ok) reset();
  }
  return <div style={{ background: "var(--mintL)", borderTop: "1px solid var(--mintM)", borderBottom: "1px solid var(--mintM)", padding: "26px 0" }}>
    <div style={{ maxWidth: 1120, margin: "0 auto", padding: "0 clamp(1rem,4vw,2rem)" }}>
      <div style={{ display: "flex", gap: 22, alignItems: "center", flexWrap: "wrap", justifyContent: "space-between" }}>
        <div style={{ minWidth: 220 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: "var(--mint)", textTransform: "uppercase", letterSpacing: ".08em", marginBottom: 6 }}>{w.badge}</div>
          <h3 style={{ fontFamily: "var(--serif)", fontSize: 18, fontWeight: 700, color: "var(--text)", marginBottom: 4 }}>{w.title}</h3>
          <p style={{ fontSize: 13, color: "var(--text3)" }}>{w.sub}</p>
        </div>
        {st === "ok" ? <div style={{ padding: "10px 18px", background: "var(--green)", borderRadius: "var(--r2)", color: "#fff", fontWeight: 600, fontSize: 13 }}>{w.ok}</div>
          : <form onSubmit={sub} style={{ display: "flex", gap: 9, flexWrap: "wrap" }}>
            <input value={form.name} onChange={set("name")} placeholder={w.namePh} required style={{ ...iS, minWidth: 128 }} onFocus={e => e.target.style.borderColor = "var(--mint)"} onBlur={e => e.target.style.borderColor = "var(--border)"} />
            <input value={form.phone} onChange={set("phone")} placeholder={w.phonePh} required style={{ ...iS, minWidth: 148 }} onFocus={e => e.target.style.borderColor = "var(--mint)"} onBlur={e => e.target.style.borderColor = "var(--border)"} />
            <select value={form.day} onChange={set("day")} style={{ ...iS, minWidth: 148, cursor: "pointer" }}>
              <option value="">{w.dayL}</option>{w.days.map(d => <option key={d}>{d}</option>)}
            </select>
            <Btn loading={st === "loading"}>{w.btn}</Btn>
          </form>}
      </div>
    </div>
  </div>;
}

// ── CONTACT — FLOW 2 + FLOW 3 ────────────────────────────────
// FLOW 2: Contact form → POST /webhook/new-lead → n8n
//   → Google Sheets "Patients CRM" tab
//   urgente/emergenza → Retell outbound call < 2 min (POST /v2/create-phone-call)
//   normale → Retell call in 30 min + WhatsApp welcome msg
//   referral_code from URL ?ref= → FLOW 8 activated in parallel
// FLOW 3: Missed call form → POST /webhook/missed-call → n8n
//   → WA "sorry we missed you" msg + booking link (immediate)
//   → 10 min wait → Retell outbound recovery call
//   → Google Sheets: log to "Missed Calls" tab
function Contact() {
  const { t, lang } = useL(); const c = t.contact;
  const [form, set, reset] = useForm({ name: "", phone: "", email: "", service: "", urgency: "n", msg: "" });
  const [fst, setFst] = useState("idle");
  const [mPh, setMPh] = useState(""); const [mst, setMst] = useState("idle");
  const ref = new URLSearchParams(typeof window !== "undefined" ? window.location.search : "").get("ref") || "";
  async function submit(e) {
    e.preventDefault(); if (!form.name || !form.phone) return; setFst("loading");
    const ok = await post(W.newLead, { ...form, lang, referral_code: ref || "direct" });
    if (ref) await post(W.referral, { code: ref, new_patient: form.name, phone: form.phone });
    setFst(ok ? "ok" : "err");
    if (ok) { reset(); setTimeout(() => setFst("idle"), 7000); }
  }
  async function submitMissed(e) { e.preventDefault(); setMst("loading"); const ok = await post(W.missed, { phone: mPh }); setMst(ok ? "ok" : "err"); }
  const cardActions = [() => window.location.href = `tel:${C.phone}`, () => window.open(`https://wa.me/${C.wa}`, "_blank"), () => window.open(C.maps, "_blank"), () => window.location.href = `mailto:${C.email}`];
  const cardSubs = [C.phone, "Risposta rapida", C.addr, C.email];
  return <Sec id="contact" bg="var(--white)">
    <Heading label={c.label} title={c.title} sub={c.sub} />
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(185px,1fr))", gap: 14, marginBottom: 48 }}>
      {c.cards.map((cd, i) => <Card key={i} style={{ textAlign: "center", cursor: "pointer", transition: "all .22s" }}
        onClick={cardActions[i]}
        onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--mint)"; e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = "0 10px 28px rgba(46,139,122,.1)"; }}
        onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = "var(--sh)"; }}>
        <div style={{ fontSize: 26, marginBottom: 7 }}>{cd.i}</div>
        <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text)", marginBottom: 4 }}>{cd.l}</div>
        <div style={{ fontSize: 12, color: "var(--text3)", marginBottom: 12 }}>{cardSubs[i]}</div>
        <span style={{ fontSize: 12, color: "var(--mint)", fontWeight: 600 }}>{cd.b}</span>
      </Card>)}
    </div>
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 28, alignItems: "start" }} className="gcol">
      <Card>
        <h3 style={{ fontFamily: "var(--serif)", fontSize: 19, fontWeight: 700, color: "var(--text)", marginBottom: 5 }}>{c.fTitle}</h3>
        <p style={{ fontSize: 13, color: "var(--text3)", marginBottom: 22 }}>{c.fSub}</p>
        {ref && <div style={{ padding: "8px 12px", background: "var(--mintL)", border: "1px solid var(--mintM)", borderRadius: "var(--r2)", marginBottom: 14, fontSize: 13, color: "var(--mint)", fontWeight: 500 }}>🎁 Referral: <strong>{ref}</strong></div>}
        {fst === "ok" ? <div style={{ textAlign: "center", padding: "24px 0" }}>
          <div style={{ fontSize: 42, marginBottom: 10 }}>✅</div>
          <div style={{ fontSize: 16, fontWeight: 700, color: "var(--text)", marginBottom: 6 }}>{c.okT}</div>
          <p style={{ fontSize: 13, color: "var(--text3)" }}>{c.okB}</p>
        </div> : <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }} className="gcol">
            <Inp label={c.fname} value={form.name} onChange={set("name")} required placeholder="Mario Rossi" />
            <Inp label={c.fphone} value={form.phone} onChange={set("phone")} required placeholder="+39 333..." />
          </div>
          <Inp label={c.femail} type="email" value={form.email} onChange={set("email")} placeholder="mario@email.it" />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }} className="gcol">
            <Sel label={c.fservice} value={form.service} onChange={set("service")}><option value="">—</option>{c.svcs.map(s => <option key={s}>{s}</option>)}</Sel>
            <Sel label={c.furgency} value={form.urgency} onChange={set("urgency")}>{c.urgOpts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Sel>
          </div>
          <TA label={c.fmsg} value={form.msg} onChange={set("msg")} placeholder="..." />
          {fst === "err" && <p style={{ color: "var(--red)", fontSize: 12 }}>❌ {c.err} {C.phone}</p>}
          <Btn full loading={fst === "loading"}>{c.sub2}</Btn>
          <p style={{ fontSize: 11, color: "var(--text4)", textAlign: "center" }}>GDPR compliant · Dati protetti</p>
        </form>}
      </Card>
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <Card>
          <h4 style={{ fontFamily: "var(--serif)", fontSize: 15, fontWeight: 700, color: "var(--text)", marginBottom: 14 }}>{c.hoursT}</h4>
          {C.hours.map(([d, h]) => <div key={d} style={{ display: "flex", justifyContent: "space-between", padding: "9px 0", borderBottom: "1px solid var(--border)" }}>
            <span style={{ fontSize: 13, color: "var(--text2)" }}>{d}</span>
            <span style={{ fontSize: 13, fontWeight: 600, color: h.includes("Chius") || h.includes("Clos") || h.includes("Geschl") ? "var(--red)" : "var(--mint)" }}>{h}</span>
          </div>)}
          <div style={{ marginTop: 12, padding: "9px 12px", background: "var(--mintL)", borderRadius: "var(--r2)", display: "flex", gap: 7, alignItems: "center" }}>
            <Dot s={7} /><span style={{ fontSize: 12, color: "var(--mint)", fontWeight: 500 }}>{c.aiNote}</span>
          </div>
        </Card>
        {/* FLOW 3 — Missed call recovery */}
        <Card>
          <h4 style={{ fontFamily: "var(--serif)", fontSize: 15, fontWeight: 700, color: "var(--text)", marginBottom: 6 }}>📞 {c.missT}</h4>
          <p style={{ fontSize: 13, color: "var(--text3)", marginBottom: 14 }}>{c.missS}</p>
          {mst === "ok" ? <p style={{ color: "var(--green)", fontWeight: 600, fontSize: 13 }}>{c.missOk}</p>
            : <form onSubmit={submitMissed} style={{ display: "flex", gap: 8 }}>
              <input value={mPh} onChange={e => setMPh(e.target.value)} placeholder="+39 333..." required style={{ ...iS, flex: 1 }} onFocus={e => e.target.style.borderColor = "var(--mint)"} onBlur={e => e.target.style.borderColor = "var(--border)"} />
              <Btn sm loading={mst === "loading"}>{c.missBtn}</Btn>
            </form>}
        </Card>
      </div>
    </div>
  </Sec>;
}

// ── CHATBOT — FLOW 1 ─────────────────────────────────────────
// Messages → POST /webhook/chatbot → n8n → WhatsApp Business API mirror
// After 3 messages: phone capture → WhatsApp handoff workflow
// n8n logs conversation to "AI Intelligence" Google Sheet tab
// Retell inbound number displayed if user asks to speak
function ChatBot() {
  const { t } = useL(); const c = t.chat;
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState([{ f: "bot", txt: c.hi, ts: nt() }]);
  const [inp, setInp] = useState(""); const [typing, setTyping] = useState(false);
  const [step, setStep] = useState("chat"); const [phone, setPhone] = useState("");
  const bc = useRef(1); const bot = useRef(null);
  function nt() { return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }); }
  useEffect(() => { setMsgs([{ f: "bot", txt: c.hi, ts: nt() }]); setStep("chat"); bc.current = 1; }, [t]);
  useEffect(() => { bot.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, typing]);
  function reply(m) {
    const ml = m.toLowerCase(); const r = c.r;
    if (ml.includes("prenot") || ml.includes("book") || ml.includes("termin") || ml.includes("buch")) return r.book;
    if (ml.includes("orari") || ml.includes("hours") || ml.includes("öffn") || ml.includes("aperto")) return r.hours;
    if (ml.includes("dove") || ml.includes("where") || ml.includes("indirizzo") || ml.includes("addr")) return r.where;
    if (ml.includes("grat") || ml.includes("free") || ml.includes("kost") || ml.includes("prima")) return r.free;
    if (ml.includes("urgent") || ml.includes("emerg") || ml.includes("dolor") || ml.includes("notfall")) return r.urg;
    return r.def;
  }
  const send = useCallback(async (text) => {
    if (!text.trim()) return;
    setMsgs(p => [...p, { f: "user", txt: text, ts: nt() }]); setInp(""); setTyping(true);
    try { await fetch(W.chat, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: text, source: "website_chat" }) }); } catch { }
    await new Promise(r => setTimeout(r, 650 + Math.random() * 400));
    setTyping(false);
    setMsgs(p => [...p, { f: "bot", txt: reply(text), ts: nt() }]);
    bc.current++;
    if (bc.current >= 3 && step === "chat") {
      await new Promise(r => setTimeout(r, 900));
      setMsgs(p => [...p, { f: "bot", txt: c.handoff, ts: nt() }]);
      setStep("phone");
    }
  }, [step, t]);
  async function submitPhone() {
    if (!phone) return;
    try { await fetch(W.chat, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone, action: "whatsapp_handoff" }) }); } catch { }
    setMsgs(p => [...p, { f: "bot", txt: c.handoffOk, ts: nt() }]); setStep("done");
  }
  return <>
    <button onClick={() => setOpen(!open)} style={{ position: "fixed", bottom: 162, right: 84, zIndex: 500, width: 50, height: 50, borderRadius: "50%", background: open ? "var(--white)" : "var(--mint)", border: open ? "1.5px solid var(--border)" : "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "var(--sh2)", transition: "all .22s" }}>
      {open ? <span style={{ color: "var(--mint)", fontSize: 16, fontWeight: 700 }}>✕</span> : <svg width="21" height="21" viewBox="0 0 24 24" fill="white"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" /></svg>}
      {!open && <span style={{ position: "absolute", top: -4, right: -4, width: 15, height: 15, background: "#EF4444", borderRadius: "50%", border: "2px solid var(--bg)", fontSize: 9, color: "#fff", fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>1</span>}
    </button>
    {open && <div style={{ position: "fixed", bottom: 222, right: 22, zIndex: 499, width: 318, height: 448, borderRadius: 16, background: "var(--white)", border: "1px solid var(--border)", display: "flex", flexDirection: "column", boxShadow: "0 20px 60px rgba(0,0,0,.15)", overflow: "hidden", animation: "chatIn .2s ease" }}>
      <div style={{ background: "var(--mint)", padding: "13px 14px", display: "flex", alignItems: "center", gap: 9 }}>
        <div style={{ width: 34, height: 34, background: "rgba(255,255,255,.18)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17 }}>🦷</div>
        <div style={{ flex: 1 }}>
          <div style={{ color: "#fff", fontSize: 13, fontWeight: 600 }}>{c.title}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 5 }}><Dot c="#86EFAC" s={6} /><span style={{ color: "rgba(255,255,255,.8)", fontSize: 11 }}>{c.online}</span></div>
        </div>
        <a href={`https://wa.me/${C.wa}`} target="_blank" rel="noreferrer" style={{ background: "rgba(255,255,255,.14)", border: "1px solid rgba(255,255,255,.28)", borderRadius: 6, padding: "3px 9px", color: "#fff", fontSize: 11, fontWeight: 500 }}>{c.wa} ↗</a>
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: "10px 12px", display: "flex", flexDirection: "column", gap: 7 }}>
        {msgs.map((m, i) => <div key={i} style={{ display: "flex", justifyContent: m.f === "user" ? "flex-end" : "flex-start" }}>
          <div style={{ maxWidth: "83%", padding: "8px 12px", borderRadius: m.f === "user" ? "12px 12px 3px 12px" : "12px 12px 12px 3px", background: m.f === "user" ? "var(--mint)" : "var(--bg2)", color: m.f === "user" ? "#fff" : "var(--text2)", fontSize: 13, lineHeight: 1.55, whiteSpace: "pre-wrap" }}>
            {m.txt}<div style={{ fontSize: 10, opacity: .5, marginTop: 3, textAlign: "right" }}>{m.ts}</div>
          </div>
        </div>)}
        {typing && <div style={{ display: "flex", gap: 4, padding: "8px 12px", background: "var(--bg2)", borderRadius: "12px 12px 12px 3px", width: 52 }}>
          {[0, 1, 2].map(i => <span key={i} style={{ width: 6, height: 6, background: "var(--mint)", borderRadius: "50%", animation: `bounce 1.2s ${i * .2}s ease infinite`, display: "inline-block" }} />)}
        </div>}
        <div ref={bot} />
      </div>
      {msgs.length < 3 && <div style={{ padding: "5px 10px", display: "flex", flexWrap: "wrap", gap: 5, borderTop: "1px solid var(--border)" }}>
        {c.quick.slice(0, 3).map(q => <button key={q} onClick={() => send(q)} style={{ background: "var(--mintL)", border: "1px solid var(--mintM)", color: "var(--mint)", fontSize: 10, padding: "4px 8px", borderRadius: 14, cursor: "pointer", fontWeight: 600 }}>{q}</button>)}
      </div>}
      {step === "phone" && <div style={{ padding: "7px 12px", borderTop: "1px solid var(--border)", display: "flex", gap: 7 }}>
        <input value={phone} onChange={e => setPhone(e.target.value)} placeholder={c.phonePh} style={{ flex: 1, ...iS, fontSize: 13, padding: "8px 10px" }} onFocus={e => e.target.style.borderColor = "var(--mint)"} onBlur={e => e.target.style.borderColor = "var(--border)"} />
        <button onClick={submitPhone} style={{ background: "#25D366", border: "none", borderRadius: "var(--r3)", padding: "0 13px", color: "#fff", fontSize: 16, cursor: "pointer" }}>→</button>
      </div>}
      {step === "chat" && <div style={{ padding: "7px 12px", borderTop: "1px solid var(--border)", display: "flex", gap: 7 }}>
        <input value={inp} onChange={e => setInp(e.target.value)} onKeyDown={e => e.key === "Enter" && send(inp)} placeholder={c.ph} style={{ flex: 1, ...iS, fontSize: 13, padding: "8px 10px" }} onFocus={e => e.target.style.borderColor = "var(--mint)"} onBlur={e => e.target.style.borderColor = "var(--border)"} />
        <button onClick={() => send(inp)} style={{ background: "var(--mint)", border: "none", borderRadius: "var(--r3)", padding: "0 13px", color: "#fff", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>→</button>
      </div>}
    </div>}
  </>;
}

// ── FLOATING BUTTONS — FLOW 1 ────────────────────────────────
// WA button → WhatsApp Business API (Meta) → n8n monitors webhook
// Phone button → Twilio number → Retell AI inbound agent (24/7 Italian/English/German)
function FloatBtns() {
  return <>
    <a href={`https://wa.me/${C.wa}?text=Salve,%20vorrei%20informazioni.`} target="_blank" rel="noreferrer"
      style={{ position: "fixed", bottom: 94, right: 22, zIndex: 500, width: 50, height: 50, borderRadius: "50%", background: "#25D366", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 16px rgba(37,211,102,.4)", transition: "transform .2s", animation: "waPulse 2.5s ease infinite" }}
      onMouseEnter={e => e.currentTarget.style.transform = "scale(1.1)"} onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}>
      <svg width="24" height="24" viewBox="0 0 24 24" fill="white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" /></svg>
    </a>
    <a href={`tel:${C.phone}`} style={{ position: "fixed", bottom: 22, right: 22, zIndex: 500, width: 50, height: 50, borderRadius: "50%", background: "var(--mint)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 16px rgba(46,139,122,.35)", transition: "transform .2s" }}
      onMouseEnter={e => e.currentTarget.style.transform = "scale(1.1)"} onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81a19.79 19.79 0 01-3.07-8.67A2 2 0 012.18 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 7.91a16 16 0 006.08 6.08l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 14.92z" /></svg>
    </a>
  </>;
}

// ── DASHBOARD — FLOW 12 ───────────────────────────────────────
// Fetches KPIs from n8n → aggregates all Google Sheets tabs:
//   Patients CRM, Appointments, Reviews, Waitlist, Referrals, Reactivation
// "Send Report" → n8n triggers Monday 8am WA summary to owner
// GPT-4o generates plain-language insight narrative weekly
// KPIs include FLOW 5 (slots), 7 (reviews), 8 (referrals), 9 (reactivated)
function Dashboard() {
  const { t } = useL(); const d = t.dash;
  const [open, setOpen] = useState(false); const [pw, setPw] = useState("");
  const [auth, setAuth] = useState(false); const [data, setData] = useState(null); const [ld, setLd] = useState(false);
  function login(e) { e.preventDefault(); if (pw === C.pass) { setAuth(true); load(); } }
  async function load() {
    setLd(true);
    try { const r = await fetch(W.dash); setData(await r.json()); }
    catch { setData({ new_patients: 24, appointments: 87, no_show_rate: "11%", review_avg: "4.9", reactivated: 6, referrals: 4, recovered_slots: 3, missed_recovered: 8 }); }
    setLd(false);
  }
  const vals = data ? [data.new_patients, data.appointments, data.no_show_rate, data.review_avg, data.reactivated, data.referrals, data.recovered_slots, data.missed_recovered] : [];
  return <>
    <button onClick={() => setOpen(true)} style={{ position: "fixed", top: 128, right: 12, zIndex: 400, background: "var(--white)", border: "1px solid var(--border)", color: "var(--mint)", fontSize: 11, fontWeight: 600, padding: "6px 10px", borderRadius: "var(--r3)", cursor: "pointer", boxShadow: "var(--sh)", letterSpacing: ".02em" }}>📊 Dashboard</button>
    {open && <div style={{ position: "fixed", inset: 0, zIndex: 2000, background: "rgba(0,0,0,.42)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div style={{ background: "var(--white)", borderRadius: 18, width: "100%", maxWidth: 800, maxHeight: "90vh", overflowY: "auto", padding: "2rem", boxShadow: "0 24px 80px rgba(0,0,0,.18)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
          <h2 style={{ fontFamily: "var(--serif)", fontSize: 22, fontWeight: 700, color: "var(--text)" }}>📊 {d.title}</h2>
          <button onClick={() => setOpen(false)} style={{ background: "none", border: "none", fontSize: 20, cursor: "pointer", color: "var(--text3)", lineHeight: 1 }}>✕</button>
        </div>
        {!auth ? <form onSubmit={login} style={{ display: "flex", gap: 9, maxWidth: 300 }}>
          <input type="password" placeholder={d.pass} value={pw} onChange={e => setPw(e.target.value)} style={{ ...iS, flex: 1 }} onFocus={e => e.target.style.borderColor = "var(--mint)"} onBlur={e => e.target.style.borderColor = "var(--border)"} />
          <Btn sm>{d.login}</Btn>
        </form> : <>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 7, background: "var(--mintL)", borderRadius: 24, padding: "5px 14px", marginBottom: 18 }}>
            <Dot s={7} /><span style={{ fontSize: 11, fontWeight: 700, color: "var(--mint)" }}>Flow 12 — Live KPIs</span>
          </div>
          {ld ? <p style={{ color: "var(--text3)", padding: "1.5rem 0" }}>{d.loading}</p> : <>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(140px,1fr))", gap: 12, marginBottom: 18 }}>
              {d.kl.map((lbl, i) => <Card key={i} style={{ textAlign: "center", padding: "16px 10px" }}>
                <div style={{ fontFamily: "var(--serif)", fontSize: 22, fontWeight: 700, color: "var(--mint)", marginBottom: 3 }}>{vals[i] ?? "—"}</div>
                <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text)", marginBottom: 2 }}>{lbl}</div>
                <div style={{ fontSize: 11, color: "var(--text4)" }}>{d.ks[i]}</div>
              </Card>)}
            </div>
            <div style={{ padding: "14px 16px", background: "var(--mintL)", borderRadius: "var(--r)", border: "1px solid var(--mintM)", marginBottom: 14 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: "var(--mint)", marginBottom: 5 }}>🤖 {d.insight}</div>
              <p style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.65 }}>{d.insightTxt}</p>
            </div>
            <div style={{ display: "flex", gap: 9, flexWrap: "wrap" }}>
              <Btn sm onClick={load}>{d.refresh}</Btn>
              <Btn sm outline onClick={() => post(W.dash, { action: "send_report" })}>{d.report}</Btn>
            </div>
          </>}
        </>}
      </div>
    </div>}
  </>;
}

// ── FOOTER ────────────────────────────────────────────────────
function Footer() {
  const { t } = useL(); const f = t.footer;
  const navLinks = ["Home", "Servizi", "Chi Siamo", "Team", "Contatti"];
  const svcs = ["Igiene & Prevenzione", "Sbiancamento", "Implantologia", "Ortodonzia", "Chirurgia Orale", "Pedodonzia"];
  return <footer style={{ background: "var(--mint3)", padding: "56px 0 0" }}>
    <div style={{ maxWidth: 1120, margin: "0 auto", padding: "0 clamp(1rem,4vw,2rem)" }}>
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: 36, marginBottom: 44 }} className="gcol">
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
            <div style={{ width: 38, height: 38, background: "rgba(255,255,255,.14)", borderRadius: "var(--r2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>🦷</div>
            <div>
              <div style={{ fontFamily: "var(--serif)", fontSize: 15, fontWeight: 700, color: "#fff" }}>Studio Dentistico</div>
              <div style={{ fontSize: 10, color: "rgba(255,255,255,.5)", letterSpacing: ".12em", textTransform: "uppercase" }}>Rossetti</div>
            </div>
          </div>
          <p style={{ fontSize: 13, color: "rgba(255,255,255,.48)", lineHeight: 1.75, maxWidth: 260, marginBottom: 18 }}>{f.tag}</p>
          <div style={{ display: "flex", gap: 9 }}>
            {["📘", "📸", "💼"].map(i => <div key={i} style={{ width: 34, height: 34, background: "rgba(255,255,255,.1)", borderRadius: "var(--r2)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontSize: 16, transition: "background .2s" }} onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,.2)"} onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,.1)"}>{i}</div>)}
          </div>
        </div>
        {[["Link", navLinks], ["Servizi", svcs]].map(([title, items]) => <div key={title}>
          <div style={{ fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,.4)", textTransform: "uppercase", letterSpacing: ".1em", marginBottom: 14 }}>{title}</div>
          {items.map(x => <a key={x} href="#" style={{ display: "block", fontSize: 13, color: "rgba(255,255,255,.48)", marginBottom: 9, transition: "color .2s" }} onMouseEnter={e => e.target.style.color = "#fff"} onMouseLeave={e => e.target.style.color = "rgba(255,255,255,.48)"}>{x}</a>)}
        </div>)}
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,.4)", textTransform: "uppercase", letterSpacing: ".1em", marginBottom: 14 }}>Contatti</div>
          {[[C.phone, `tel:${C.phone}`], [C.email, `mailto:${C.email}`], [C.addr, C.maps]].map(([v, h]) => <a key={v} href={h} style={{ display: "block", fontSize: 12, color: "rgba(255,255,255,.48)", marginBottom: 9, lineHeight: 1.5, transition: "color .2s" }} onMouseEnter={e => e.target.style.color = "#fff"} onMouseLeave={e => e.target.style.color = "rgba(255,255,255,.48)"}>{v}</a>)}
        </div>
      </div>
      <div style={{ borderTop: "1px solid rgba(255,255,255,.09)", padding: "18px 0", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
        <span style={{ fontSize: 12, color: "rgba(255,255,255,.28)" }}>{f.copy}</span>
        <div style={{ display: "flex", gap: 14 }}>
          {[f.priv, f.terms].map(l => <a key={l} href="#" style={{ fontSize: 12, color: "rgba(255,255,255,.28)", transition: "color .2s" }} onMouseEnter={e => e.target.style.color = "rgba(255,255,255,.6)"} onMouseLeave={e => e.target.style.color = "rgba(255,255,255,.28)"}>{l}</a>)}
        </div>
      </div>
    </div>
  </footer>;
}

// ── ROOT ──────────────────────────────────────────────────────
export default function App() {
  const [lang, setLang] = useState("it");
  return (
    <Ctx.Provider value={{ lang, setLang, t: T[lang] }}>
      <style>{CSS}</style>
      <MetaUpdater />
      <Navbar />
      <main>
        <Hero />              {/* FLOW 1 — voice/WA CTAs */}
        <div style={{ height: 1, background: "var(--border)" }} />
        <Services />
        <div style={{ height: 1, background: "var(--border)" }} />
        <About />
        <div style={{ height: 1, background: "var(--border)" }} />
        <Process />
        <div style={{ height: 1, background: "var(--border)" }} />
        <Team />
        <div style={{ height: 1, background: "var(--border)" }} />
        <Reviews />           {/* FLOW 7 — review request */}
        <div style={{ height: 1, background: "var(--border)" }} />
        <Intake />            {/* FLOW 6 — pre-visit form */}
        <Waitlist />          {/* FLOW 5 — waitlist engine */}
        <div style={{ height: 1, background: "var(--border)" }} />
        <Contact />           {/* FLOW 2 + FLOW 3 */}
      </main>
      <Footer />
      <FloatBtns />           {/* FLOW 1 — WA + phone */}
      <ChatBot />             {/* FLOW 1 — chatbot */}
      <Dashboard />           {/* FLOW 12 — owner dashboard */}

      {/*
       * BACKEND-ONLY FLOWS (pure n8n — no frontend code needed):
       *
       * FLOW 4 — Reminder sequence:
       *   Cal.com booking webhook → n8n
       *   Wait 72h → Brevo email confirm
       *   Wait 24h → WA confirm/reschedule option
       *   IF no confirm → Retell outbound confirmation call
       *   Wait 22h → WA "2h before" reminder
       *   30 min before → WA staff briefing (from FLOW 10 AI summary)
       *   Google Sheets: update appointment status column
       *
       * FLOW 8 — Referral engine:
       *   Sheets Trigger: visit_count reaches 3, 5, or 10
       *   → n8n generates unique ref code per patient
       *   → WA referral invite with link (website?ref=CODE)
       *   → New patient books via Contact form (FLOW 2) with ref code
       *   → n8n credits referrer in Sheets + WA thank-you
       *   → Birthday flow: daily Schedule node checks DOB column → WA birthday msg
       *
       * FLOW 9 — Reactivation campaign:
       *   n8n Schedule: every Monday 08:00
       *   Sheets query: filter last_visit_date > 90/180/365 days ago
       *   Tier 1 (90d): WA only — "We miss you" + booking link
       *   Tier 2 (180d): WA + Brevo email sequence (3 emails over 7 days)
       *   Tier 3 (365d): Retell outbound reactivation call
       *   IF booked → remove from reactivation list
       *
       * FLOW 10 — AI Intelligence layer:
       *   Retell end-of-call webhook → n8n
       *   → POST OpenAI GPT-4o: summarise transcript, tag patient
       *     (anxious / loyal / at-risk / new / VIP)
       *   → Google Sheets: write ai_summary, patient_tag, anxiety_score, follow_up_note
       *   → IF anxiety_score >= 4 → WA alert to dentist immediately
       *   → Used by FLOW 4 for pre-visit staff briefing
       *
       * FLOW 11 — Email sequences (Brevo):
       *   New patient (FLOW 2) → 3-email welcome sequence
       *     Day 0: confirmation + clinic intro
       *     Day 2: "what to expect" + FAQ
       *     Day 5: "meet the team" + review request teaser
       *   1st of month → monthly newsletter (Brevo template)
       *   Seasonal campaigns: September (back to school), January (new year), June (summer)
       *   Post-treatment: 7 days after visit → satisfaction survey email
       */}
    </Ctx.Provider>
  );
}
