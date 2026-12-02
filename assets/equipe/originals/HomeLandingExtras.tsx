"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import HomeAgendaPreview from "./HomeAgendaPreview";
import { impConfirm } from "@/lib/imp-dialog";

/**
 * V7.5 — Flashes de demonstração: não cria publicações nem OS reais.
 * Primeira visualização: 24 horas neste navegador. Sincronização entre aparelhos
 * e criação/segmentação de Flashes exigem API autenticada no Gestão.
 */
type Flash = {
  id: string;
  title: string;
  caption: string;
  duration: 15 | 30;
  retentionHours?: number; // por usuário; padrão 24h após a primeira visualização
  kind: "image" | "reading" | "interactive";
  icon: "gift" | "bell" | "check" | "star";
  action?: string;
};
const FLASHES: Flash[] = [
  { id: "v75-campanha", title: "Semana Impertisi", caption: "Uma campanha especial para celebrar quem faz cada atendimento acontecer. Confira nossas novidades!", duration: 15, kind: "image", icon: "gift" },
  { id: "v75-comunicado", title: "Comunicado importante", caption: "Confira sempre as informações do atendimento antes de iniciar o deslocamento. Organização faz toda a diferença.", duration: 30, kind: "reading", icon: "bell" },
  { id: "v75-participe", title: "Você participa?", caption: "Quer receber em primeira mão as próximas oportunidades e campanhas da equipe?", duration: 30, kind: "interactive", icon: "check", action: "Quero participar" },
  { id: "v75-novidades", title: "Orçamento integrado", caption: "Monte orçamentos sem sair do aplicativo. Mais agilidade para apresentar serviços ao cliente.", duration: 15, kind: "reading", icon: "star" },
];
const VIEW_KEY = "impertisi-equipe-flashes-v75-viewed";
const ACTION_KEY = "impertisi-equipe-flashes-v75-actions";
const DAY_MS = 86_400_000;

function readMap(key: string): Record<string, number> {
  try {
    const input = JSON.parse(window.localStorage.getItem(key) || "{}");
    if (!input || typeof input !== "object" || Array.isArray(input)) return {};
    const result: Record<string, number> = {};
    for (const [k, v] of Object.entries(input)) if (typeof v === "number" && Number.isFinite(v) && v > 0) result[k] = v;
    return result;
  } catch { return {}; }
}
function saveMap(key: string, value: Record<string, number>) {
  try { window.localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage indisponível */ }
}
function FlashIcon({ type }: { type: Flash["icon"] }) {
  const shape = type === "gift" ? <><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M3 10h18M12 10v11M12 10c-7 0-8-6-4-6 3 0 4 4 4 6Zm0 0c7 0 8-6 4-6-3 0-4 4-4 6Z"/></>
    : type === "bell" ? <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 8-3 9h18c0-1-3-2-3-9M10 21h4"/></>
    : type === "check" ? <><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></>
    : <><path d="m12 2 2.8 6 6.7.8-5 4.8 1.4 7-5.9-3.3-6 3.3 1.4-7-5-4.8 6.8-.8Z"/></>;
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{shape}</svg>;
}

type HomeWorkItem = {
  id: string;
  accepted?: boolean;
  scheduledDate?: string;
  startTime?: string;
  endTime?: string;
  clientName?: string;
  location?: string;
  genericLocation?: string;
  serviceStatus?: string;
  items?: Array<{ name?: string; service?: string; quantity?: number }>;
};

/** A mesma lista autenticada da Agenda, sem atendimento ou nome de cliente fictício. */
function HomeServicesSlot({onOpenAgenda}:{onOpenAgenda:()=>void}) {
  const [appointments,setAppointments] = useState<HomeWorkItem[] | null>(null);
  const [error,setError] = useState(false);
  useEffect(()=>{
    let active=true;
    let controller:AbortController|null=null;
    const refresh=async()=>{
      controller?.abort();
      controller=new AbortController();
      const token=window.localStorage.getItem('impertisi_team_native_session_v1');
      try {
        const response=await fetch('/api/team-work',{
          cache:'no-store',credentials:'include',signal:controller.signal,
          headers:token?{Authorization:`Bearer ${token}`}:{},
        });
        if(!response.ok) throw new Error('Falha ao carregar os atendimentos');
        const data:unknown=await response.json();
        if (!data || typeof data!=='object') throw new Error('Resposta inválida');
        const rows=(data as {appointments?:unknown}).appointments;
        if(!Array.isArray(rows)) throw new Error('Agenda indisponível');
        if(active){setAppointments(rows as HomeWorkItem[]);setError(false);}
      }catch(cause){
        if(active && !(cause instanceof DOMException && cause.name==='AbortError')) setError(true);
      }
    };
    void refresh();
    const onFocus=()=>{if(document.visibilityState==='visible')void refresh();};
    const timer=window.setInterval(()=>void refresh(),60_000);
    window.addEventListener('focus',onFocus);
    window.addEventListener('impertisi:team-work-updated',onFocus);
    document.addEventListener('visibilitychange',onFocus);
    return()=>{active=false;controller?.abort();window.clearInterval(timer);window.removeEventListener('focus',onFocus);window.removeEventListener('impertisi:team-work-updated',onFocus);document.removeEventListener('visibilitychange',onFocus);};
  },[]);
  const today=new Date();
  const todayKey=`${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;
  const valid=(appointments||[]).filter(row=>!/(cancel|conclu|finaliz|realizad)/i.test(String(row.serviceStatus||'')));
  const sortBySchedule=(a:HomeWorkItem,b:HomeWorkItem)=>`${a.scheduledDate||''} ${a.startTime||''}`.localeCompare(`${b.scheduledDate||''} ${b.startTime||''}`);
  const pending=valid.filter((row,index,rows)=>row.accepted===false && rows.findIndex(item=>item.id===row.id)===index).sort(sortBySchedule);
  const confirmed=valid.filter(row=>row.accepted!==false && (row.scheduledDate||'')>=todayKey).sort(sortBySchedule);
  const selected=pending[0]||confirmed[0];
  const isPending=pending.length>0;
  const service=selected?.items?.[0];
  const itemLabel=service?[service.name||'Serviço',service.service].filter(Boolean).join(' · '):'Atendimento';
  const dateLabel=selected?.scheduledDate?selected.scheduledDate.split('-').reverse().join('/') : '';
  const location=isPending?selected?.genericLocation:(selected?.location||'');
  const detail=[location,dateLabel,selected?.startTime?.slice(0,5)].filter(Boolean).join(' · ');
  if(!appointments && !error)return <section className="imp-v74-offer imp-v747-next" role="status" aria-label="Carregando próximos serviços"><div className="imp-v747-shimmer" style={{height:12,width:'68%'}}/><div className="imp-v747-shimmer" style={{height:10,width:'86%'}}/><div className="imp-v747-shimmer" style={{height:36,width:'100%',borderRadius:10}}/></section>;
  const goToMyOrders = () => window.dispatchEvent(new Event('impertisi:home-open-my-orders'));
  return <section
    className={`imp-v74-offer imp-v747-next ${isPending?'imp-v747-accept imp-v749-accept':'imp-v747-confirmed'} ${!isPending && selected?'cursor-pointer transition-transform active:scale-[0.995]':''}`}
    aria-label={isPending?'Serviço aguardando aceite':'Próximos atendimentos'}
    role={!isPending && selected ? 'button' : undefined}
    tabIndex={!isPending && selected ? 0 : undefined}
    onClick={!isPending && selected ? goToMyOrders : undefined}
    onKeyDown={!isPending && selected ? (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); goToMyOrders(); } } : undefined}
  >
    {isPending ? <>
      <div className="imp-v749-accept-top">
        <span className="imp-v749-accept-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M7 3h7l4 4v14H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/><path d="M14 3v5h4M9 12h6M9 16h5"/></svg></span>
        <div className="imp-v749-accept-content">
          <div className="imp-v749-accept-title"><strong>Novo serviço disponível!</strong><span>{pending.length>1?`${pending.length} NOVOS`:'NOVO'}</span></div>
          <div className="imp-v749-accept-product">{(service?.quantity ? `${service.quantity}x ` : '')}{service?.name||'Atendimento'}{service?.service ? <small>{service.service}</small>:null}</div>
          <div className="imp-v749-accept-meta">{detail||'Consulte os detalhes do atendimento'}</div>
        </div>
      </div>
      <button type="button" onClick={()=>window.dispatchEvent(new CustomEvent('impertisi:home-open-service',{detail:{appointmentId:selected?.id}}))}>Ver detalhes do serviço</button>
    </> : <>
      <div className="imp-v74-offer-top"><strong>Próximos atendimentos</strong></div>
      {selected ? <div className="flex items-center gap-3">
        <div className="flex w-[52px] shrink-0 flex-col items-start justify-center text-left">
          {selected.scheduledDate!==todayKey && selected.scheduledDate ? <span className="mb-0.5 text-[9px] font-semibold leading-3 text-[#8097A4]">{new Date(`${selected.scheduledDate}T12:00:00`).toLocaleDateString('pt-BR',{day:'2-digit',month:'short'}).replace('.','').toUpperCase()}</span> : null}
          <strong className="text-[13px] font-extrabold leading-5 text-[#00759C]">{selected.startTime?.slice(0,5)||'--:--'}</strong>
          {selected.endTime ? <span className="mt-0.5 text-[10px] leading-4 text-[#8199A7]">{selected.endTime.slice(0,5)}</span> : null}
        </div>
        <div className="min-w-0 flex-1"><div className="imp-v74-offer-product">{selected.clientName?`${selected.clientName} · `:''}{itemLabel}</div><div className="imp-v74-offer-meta"><span>{[location].filter(Boolean).join(' · ')||'Consulte os detalhes na agenda'}</span></div></div>
      </div>
      : <div className="imp-v747-empty">{error?'Não foi possível atualizar os atendimentos.':'Nenhum atendimento agendado'}</div>}
    </>}
  </section>;
}

type DayCounts = { today: number; pending: number };

function MyDaySummary({ onOpenAgenda }: { onOpenAgenda: () => void }) {
  const [counts, setCounts] = useState<DayCounts | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const response = await fetch("/api/team-work", { credentials: "include", cache: "no-store" });
        if (!response.ok) throw new Error("Agenda indisponível");
        const data = await response.json();
        if (!alive) return;
        const teamId = String(data?.team?.id || "");
        const appointments = Array.isArray(data?.appointments) ? data.appointments : [];
        const today = new Date();
        const date = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2,"0")}-${String(today.getDate()).padStart(2,"0")}`;
        const valid = appointments.filter((a: {teamId?: string; accepted?: boolean; scheduledDate?: string; serviceStatus?: string}) => {
          const state = String(a.serviceStatus || "").toLowerCase();
          return !!teamId && String(a.teamId || "") === teamId && a.accepted !== false && !/cancel|conclu|finaliz|realizad/.test(state);
        });
        setCounts({ today: valid.filter((a: {scheduledDate?: string}) => a.scheduledDate === date).length,
          pending: valid.filter((a: {scheduledDate?: string;serviceStatus?: string}) => (a.scheduledDate || "") >= date && !/andamento|em andamento|iniciad/.test(String(a.serviceStatus || "").toLowerCase())).length });
        setError(false);
      } catch { if (alive) { setError(true); setCounts(null); } }
    };
    void load();
    const refresh = () => { if (document.visibilityState === "visible") void load(); };
    const timer = window.setInterval(() => void load(), 60_000);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => { alive = false; window.clearInterval(timer); window.removeEventListener("focus", refresh); document.removeEventListener("visibilitychange", refresh); };
  }, []);
  const metric = (value: number | undefined) => error ? "—" : value === undefined ? "·" : String(value);
  return <section className="imp-v718-my-day" aria-label="Resumo do meu dia">
    <h2>para hoje:</h2>
    <div className="imp-v718-metric"><strong className={counts?.today ? "has-appointments" : ""}>{metric(counts?.today)}</strong><span>Atendimentos</span></div>
    <div className="imp-v718-my-day-rule" />
    <div className="imp-v718-metric"><strong className={counts?.pending ? "has-appointments" : ""}>{metric(counts?.pending)}</strong><span>Pendentes</span></div>
    <button type="button" className="imp-v718-agenda-link" onClick={onOpenAgenda}>ver agenda</button>
  </section>;
}

export default function HomeLandingExtras({ onOpenAgenda, thought }: { onOpenAgenda: () => void; thought: string }) {
  const [seen, setSeen] = useState<Record<string, number>>({});
  const [actions, setActions] = useState<Record<string, number>>({});
  const [now, setNow] = useState(0);
  const [openId, setOpenId] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [pressed, setPressed] = useState(false);
  const [ready, setReady] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);

  // Alinha o cartão Meu dia com a área colorida REAL do papel (o SVG possui
  // margens transparentes acima e abaixo). Adaptável ao tamanho da tela.
  useEffect(() => {
    const row = document.querySelector<HTMLElement>(".imp-v74-home-block .imp-v718-daily-row");
    if (!row) return;
    const day = row.querySelector<HTMLElement>(".imp-v718-my-day");
    const stack = row.querySelector<HTMLElement>(".imp-v711-memo-stack");
    if (!day || !stack) return;
    const align = () => {
      const rect = stack.querySelector<SVGRectElement>(".imp-v76-sticky-trigger .imp-v76-sticky-art rect");
      if (!rect) return;
      const paper = rect.getBoundingClientRect();
      const container = row.getBoundingClientRect();
      if (!paper.height || !container.width) return;
      // Retira o espaço transparente da arte; posição e altura são medidas.
      const height = Math.round(paper.height);
      const top = Math.round(paper.top - container.top);
      day.style.height = `${height}px`;
      day.style.marginTop = `${Math.max(0, top)}px`;
    };
    const resize = new ResizeObserver(align);
    resize.observe(stack);
    window.addEventListener("resize", align);
    const mutation = new MutationObserver(align);
    mutation.observe(stack, { childList: true, subtree: true });
    align();
    return () => {resize.disconnect();mutation.disconnect();window.removeEventListener("resize",align);};
  }, []);
  const gesture = useRef<{ x: number; y: number; at: number } | null>(null);
  const elapsed = useRef(0);
  const lastTick = useRef(0);
  const paused = useRef(false);
  const viewedIds = FLASHES.filter(flash => !seen[flash.id] || now - seen[flash.id] < (flash.retentionHours ?? 24) * 60 * 60 * 1000);
  const activeIndex = viewedIds.findIndex(flash => flash.id === openId);
  const active = activeIndex >= 0 ? viewedIds[activeIndex] : null;

  useEffect(() => {
    const refresh = () => { setSeen(readMap(VIEW_KEY)); setActions(readMap(ACTION_KEY)); setNow(Date.now()); };
    refresh(); setReady(true);
    const interval = window.setInterval(refresh, 15_000);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => { window.clearInterval(interval); window.removeEventListener("focus", refresh); document.removeEventListener("visibilitychange", refresh); };
  }, []);
  const closeFlash = useCallback(() => { setOpenId(null); setPressed(false); paused.current = false; }, []);
  const openFlash = useCallback((id: string) => {
    const current = readMap(VIEW_KEY);
    if (!current[id]) { current[id] = Date.now(); saveMap(VIEW_KEY, current); }
    setSeen(current); setNow(Date.now()); setOpenId(id);
  }, []);
  const move = (delta: number) => {
    if (activeIndex < 0) return;
    const next = viewedIds[activeIndex + delta];
    if (next) openFlash(next.id); else closeFlash();
  };
  // Cada Flash tem seu próprio tempo de reprodução. Ao segurar ou responder,
  // o relógio pausa e nunca registra um aceite fictício no servidor.
  useEffect(() => {
    if (!active) return;
    elapsed.current = 0;
    lastTick.current = Date.now();
    setProgress(0);
    const timer = window.setInterval(() => {
      const moment = Date.now();
      const delta = moment - lastTick.current;
      lastTick.current = moment;
      if (paused.current || document.visibilityState === "hidden") return;
      elapsed.current += Math.max(0, Math.min(delta, 1000));
      const next = Math.min(100, (elapsed.current / (active.duration * 1000)) * 100);
      setProgress(next);
      if (next >= 100) {
        window.clearInterval(timer);
        move(1);
      }
    }, 80);
    return () => window.clearInterval(timer);
    // Reinicia apenas ao trocar de Flash; alterações de progresso não reiniciam o tempo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openId]);
  useEffect(() => {
    if (!openId && !noteOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const escape = (e: KeyboardEvent) => { if (e.key === "Escape") { closeFlash(); setNoteOpen(false); } else if (openId && e.key === "ArrowRight") move(1); else if (openId && e.key === "ArrowLeft") move(-1); };
    window.addEventListener("keydown", escape);
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener("keydown", escape); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openId, noteOpen]);
  const pointerStart = (e: React.PointerEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    gesture.current = { x: e.clientX, y: e.clientY, at: Date.now() };
    paused.current = true; setPressed(true);
  };
  const pointerEnd = (e: React.PointerEvent<HTMLElement>) => {
    if (!gesture.current) return;
    const { x, y, at } = gesture.current;
    gesture.current = null; paused.current = false; setPressed(false);
    const dx = e.clientX - x; const dy = e.clientY - y;
    if (Math.abs(dy) > 65 && Math.abs(dy) > Math.abs(dx)) { closeFlash(); return; }
    if (Math.abs(dx) > 70) { move(dx < 0 ? 1 : -1); return; }
    if (Date.now() - at > 380) return; // pressão prolongada = pausar
    const bounds = e.currentTarget.getBoundingClientRect();
    move(e.clientX - bounds.left < bounds.width * 0.35 ? -1 : 1);
  };
  const acknowledge = () => {
    if (!active?.action) return;
    const changed = { ...readMap(ACTION_KEY), [active.id]: Date.now() };
    saveMap(ACTION_KEY, changed); setActions(changed);
    paused.current = true; setPressed(true);
  };
  return <div className="imp-v74-home-block">
    <HomeAgendaPreview onOpenAgenda={onOpenAgenda} thought={thought} />
    {ready && viewedIds.length > 0 && <section className="imp-v74-stories" aria-label="Flashes">
      <h2>flashes</h2>
      <div className="imp-v74-stories-track">
        {viewedIds.map(flash => <button key={flash.id} type="button" className={`imp-v74-story ${seen[flash.id] ? "is-seen" : ""}`} onClick={() => openFlash(flash.id)} aria-label={`Abrir Flash: ${flash.title}`}>
          <span className="imp-v74-story-ring"><span className={`imp-v77-flash-cover imp-v77-cover-${flash.kind} imp-v77-cover-${flash.icon}`}>
            {flash.kind === "image" ? <span className="imp-v77-cover-promo"><small>IMPERTISI</small><strong>SEMANA<br/>ESPECIAL</strong><i>✦</i></span> : <span className="imp-v77-cover-card"><small>{flash.kind === "interactive" ? "PARTICIPE" : "IMPERTISI"}</small><strong>{flash.title}</strong><em>{flash.caption}</em>{flash.kind === "interactive" && <span className="imp-v77-cover-action">{flash.action || "Interagir"}</span>}</span>}
          </span></span>
          <span className="imp-v74-story-label">{flash.title}</span>
        </button>)}
      </div>
    </section>}
    <div className="imp-v720-home-divider" role="separator" aria-hidden="true" />
    <HomeServicesSlot onOpenAgenda={onOpenAgenda} />
    <div className="imp-v720-home-divider is-before-day" role="separator" aria-hidden="true" />
    <div className="imp-v718-daily-row"><MyDaySummary onOpenAgenda={onOpenAgenda} /><div className="imp-v76-notes-row"><MemoWidget open={noteOpen} onOpen={() => setNoteOpen(true)} onClose={() => setNoteOpen(false)} /></div></div>
    {active && <div className={`imp-v75-flash-overlay ${active.kind === "image" ? "is-image" : ""}`} role="presentation">
      <section className="imp-v75-flash-screen" role="dialog" aria-modal="true" aria-label={`Flash: ${active.title}`} onPointerDown={pointerStart} onPointerUp={pointerEnd} onPointerCancel={() => { gesture.current = null; paused.current = false; setPressed(false); }}>
        {active.kind === "image" && <div className="imp-v76-flash-image-bg" aria-hidden="true" />}
        <div className="imp-v75-flash-progress" aria-hidden="true">{viewedIds.map((f, i) => <span key={f.id} className="imp-v75-flash-progress-track"><span style={{ width: `${i < activeIndex ? 100 : i === activeIndex ? progress : 0}%` }}/></span>)}</div>
        <div className="imp-v75-flash-header"><span className="imp-v75-flash-avatar"><FlashIcon type={active.icon}/></span><span className="imp-v75-flash-brand">Flashes <small>Impertisi Equipe · {active.duration}s</small></span><button type="button" onClick={closeFlash} aria-label="Fechar Flash" className="imp-v75-flash-close">×</button></div>
        <div className="imp-v75-flash-content">
          {active.kind === "image" ? <div className="imp-v75-flash-poster" aria-label="Arte promocional fictícia"><div className="imp-v75-flash-poster-stars">✦ &nbsp; ✦ &nbsp; ✦</div><div className="imp-v75-flash-poster-mark">IMPERTISI</div><strong>SEMANA<br/>ESPECIAL</strong><div className="imp-v75-flash-poster-ornament">✧</div><span>Quem faz acontecer merece reconhecimento.</span><small>Campanha ilustrativa • Impertisi Equipe</small></div> : <><div className="imp-v75-flash-main-icon"><FlashIcon type={active.icon}/></div><div className="imp-v75-flash-type">{active.kind === "interactive" ? "PARTICIPE" : "COMUNICADO"}</div><h3>{active.title}</h3><p>{active.caption}</p>{active.action && <button type="button" className="imp-v75-flash-action" onClick={acknowledge} disabled={Boolean(actions[active.id])}>{actions[active.id] ? "Participação registrada (demonstração)" : active.action}</button>}</>}
        </div>

      </section>
    </div>}
  </div>;
}


type MemoColor = "yellow" | "pink" | "blue" | "green" | "lavender";
type Memo = { id: string; title: string; detail: string; due: string; done: boolean; createdAt: number; color?: MemoColor };
const MEMO_KEY = "impertisi-equipe-v76-nao-esquecer";
const MEMO_COLORS: { id: MemoColor; label: string; hex: string }[] = [
  { id: "yellow", label: "Amarelo", hex: "#FFE991" },
  { id: "pink", label: "Rosa", hex: "#FFC2D1" },
  { id: "blue", label: "Azul", hex: "#BEE8FF" },
  { id: "green", label: "Verde", hex: "#CEF0BD" },
  { id: "lavender", label: "Lilás", hex: "#DFCBFF" },
];
function loadMemos(): Memo[] {
  try {
    const raw = window.localStorage.getItem(MEMO_KEY);
    if (raw === null) {
      const sample: Memo[] = [{ id: "memo-v77-exemplo", title: "Conferir os materiais do próximo atendimento", detail: "Exemplo ilustrativo: substitua pelo seu lembrete.", due: "", done: false, createdAt: Date.now(), color: "yellow" }];
      window.localStorage.setItem(MEMO_KEY, JSON.stringify(sample));
      return sample;
    }
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    return value.filter((v): v is Memo => !!v && typeof v === "object" && typeof v.id === "string" && typeof v.title === "string").slice(0, 100);
  } catch { return []; }
}
function StickyArt({ color = "yellow" }: { color?: MemoColor }) {
  const palette: Record<MemoColor, [string, string, string]> = {
    yellow: ["#FFF1A7", "#FFE787", "#DDBD53"],
    pink: ["#FFD7E1", "#FFB7C9", "#DA8CA1"],
    blue: ["#D4F1FF", "#B6E4FA", "#79B9D7"],
    green: ["#E0F6CF", "#C6EEAD", "#95BC79"],
    lavender: ["#E8DBFF", "#D9C4FF", "#AE94D3"],
  };
  const [light, base, dark] = palette[color] || palette.yellow;
  return <svg className="imp-v76-sticky-art" viewBox="0 0 218 224" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id={`imp-v711-paper-${color}`} x1="18" y1="20" x2="198" y2="211" gradientUnits="userSpaceOnUse">
        <stop stopColor={light}/><stop offset="0.72" stopColor={base}/><stop offset="1" stopColor={dark}/>
      </linearGradient>
    </defs>
    <rect x="11" y="13" width="196" height="198" rx="11" fill={`url(#imp-v711-paper-${color})`}/>
    <path d="M11 26Q11 13 23 13H195Q207 13 207 26V55H11Z" fill={light} opacity=".42"/>
    {/* Papel inteiro e plano, sem dobra decorativa ou ponta levantada. */}
  </svg>;
}
function MemoWidget({ open, onOpen, onClose }: { open: boolean; onOpen: () => void; onClose: () => void }) {
  const [memos, setMemos] = useState<Memo[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [detail, setDetail] = useState("");
  const [due, setDue] = useState("");
  const [color, setColor] = useState<MemoColor>("yellow");
  const [swipeX, setSwipeX] = useState(0);
  const [discardStage, setDiscardStage] = useState<"idle" | "exit">("idle");
  const drag = useRef<{ x: number; y: number; id: string; pointerId: number; tracking: boolean } | null>(null);
  const swipeXRef = useRef(0);
  const swipeTimers = useRef<number[]>([]);
  useEffect(() => { setMemos(loadMemos()); setLoaded(true); return () => swipeTimers.current.forEach(window.clearTimeout); }, []);
  const persist = (next: Memo[]) => { setMemos(next); try { window.localStorage.setItem(MEMO_KEY, JSON.stringify(next)); } catch { /* armazenamento local indisponível */ } };
  const active = memos.filter(m => !m.done).sort((a,b) => b.createdAt-a.createdAt);
  const reset = () => { setEditing(null); setTitle(""); setDetail(""); setDue(""); setColor("yellow"); };
  const save = (e: React.FormEvent) => {
    e.preventDefault(); const clean = title.trim(); if (!clean) return;
    const next = editing ? memos.map(m => m.id === editing ? {...m, title:clean, detail:detail.trim(), due, color} : m) : [{id:`memo-${Date.now()}-${Math.random().toString(36).slice(2,8)}`,title:clean,detail:detail.trim(),due,done:false,createdAt:Date.now(),color},...memos];
    persist(next); reset(); onClose();
  };
  const edit = (m: Memo) => { setEditing(m.id); setTitle(m.title); setDetail(m.detail); setDue(m.due); setColor(m.color || "yellow"); onOpen(); };
  // Arraste horizontal para a direita. A edição pelo lápis permanece independente.
  const swipeStart = (e: React.PointerEvent<HTMLElement>, memo: Memo) => {
    if (discardStage !== "idle" || (e.target as HTMLElement).closest("button")) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    drag.current = { x: e.clientX, y: e.clientY, id: memo.id, pointerId: e.pointerId, tracking: false };
    swipeXRef.current = 0;
  };
  const swipeMove = (e: React.PointerEvent<HTMLElement>) => {
    const item = drag.current;
    if (!item || item.pointerId !== e.pointerId || discardStage !== "idle") return;
    const dx = e.clientX - item.x;
    const dy = e.clientY - item.y;
    if (!item.tracking) {
      if (Math.abs(dy) > 16 && Math.abs(dy) > Math.abs(dx)) { drag.current = null; return; }
      if (dx < 9 || dx < Math.abs(dy) * 1.25) return;
      item.tracking = true;
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* opcional */ }
    }
    e.preventDefault();
    swipeXRef.current = Math.min(350, Math.max(0, dx));
    setSwipeX(swipeXRef.current);
  };
  const swipeCancel = () => { drag.current = null; swipeXRef.current = 0; setSwipeX(0); };
  const swipeEnd = (e: React.PointerEvent<HTMLElement>) => {
    const item = drag.current;
    if (!item || item.pointerId !== e.pointerId) return;
    drag.current = null;
    if (!item.tracking || swipeXRef.current < 86) { swipeCancel(); return; }
    const discardedId = item.id;
    setDiscardStage("exit");
    swipeTimers.current.push(window.setTimeout(() => {
      setMemos(previous => {
        const next = previous.filter(m => m.id !== discardedId);
        try { window.localStorage.setItem(MEMO_KEY, JSON.stringify(next)); } catch { /* armazenamento opcional */ }
        return next;
      });
      setDiscardStage("idle");
      swipeXRef.current = 0;
      setSwipeX(0);
      if (editing === discardedId) reset();
    }, 430));
  };
  const pencilShades: Record<MemoColor, string> = {
    yellow: "#9A7413", pink: "#B34D70", blue: "#277DA8", green: "#477E35", lavender: "#7751A2",
  };
  const pencil = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m16 4 4 4M4 20l4.6-1 11-11a2.8 2.8 0 0 0-4-4l-11 11L4 20Z"/></svg>;
  return <>
    <div className={`imp-v711-memo-stack ${discardStage !== "idle" ? "is-discarding" : ""}`}>
      {active.length > 1 && <div className="imp-v711-note-back is-second" aria-hidden="true"><StickyArt color={active[1].color || "yellow"}/></div>}
      {active.length > 2 && <div className="imp-v711-note-back is-third" aria-hidden="true"><StickyArt color={active[2].color || "yellow"}/></div>}
      {(loaded || active.length > 0) && <article className={`imp-v76-sticky-trigger imp-v712-paper imp-v714-paper imp-v716-swipe-paper ${discardStage === "exit" ? "is-v716-exiting" : ""}`} style={{"--imp-swipe-x": `${swipeX}px`, "--imp-pencil-color": pencilShades[active[0]?.color || "yellow"]} as React.CSSProperties} onPointerDown={active[0] ? e => swipeStart(e, active[0]) : undefined} onPointerMove={swipeMove} onPointerUp={swipeEnd} onPointerCancel={swipeCancel} aria-label="Não esquecer: lembrete fixado. Arraste para a direita para excluir.">
        <StickyArt color={active[0]?.color || "yellow"}/>
        <div className="imp-v76-sticky-content">
          <strong className="imp-v711-hand-title">não esquecer</strong>
          <span>{active[0]?.title || "Nenhum lembrete por enquanto"}</span>
          {active[0]?.due && <small>{new Date(active[0].due).toLocaleString("pt-BR", {day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})}</small>}
          {loaded && active.length > 1 && <small>+{active.length-1} anotação{active.length>2?"ões":""} na pilha</small>}
        </div>
        <button type="button" className="imp-v77-memo-edit" onClick={onOpen} aria-label="Escrever ou editar lembretes" title="Escrever lembrete">{pencil}</button>
      </article>}
    </div>
    {open && <div className="imp-v76-memo-overlay" role="presentation" onPointerDown={e => {if (e.currentTarget === e.target) onClose();}}>
      <section className="imp-v76-memo-dialog" role="dialog" aria-modal="true" aria-label="Meus lembretes pessoais">
        <header><div><strong>Não esquecer</strong><small>Anotações pessoais salvas neste dispositivo</small></div><button type="button" aria-label="Fechar lembretes" onClick={onClose}>×</button></header>
        <form onSubmit={save} className="imp-v76-memo-form">
          <label>Lembrete<input maxLength={80} required value={title} onChange={e=>setTitle(e.target.value)} placeholder="O que não posso esquecer?"/></label>
          <label>Descrição (opcional)<textarea rows={2} maxLength={500} value={detail} onChange={e=>setDetail(e.target.value)} placeholder="Detalhes do lembrete"/></label>
          <label>Data e hora (opcional)<input type="datetime-local" value={due} onChange={e=>setDue(e.target.value)}/></label>
          <fieldset className="imp-v711-color-picker"><legend>Cor do post-it</legend><div>{MEMO_COLORS.map(option=><button type="button" key={option.id} className={color===option.id?"is-selected":""} style={{backgroundColor:option.hex}} onClick={()=>setColor(option.id)} aria-label={`Cor ${option.label}`} aria-pressed={color===option.id} title={option.label}>{color===option.id && "✓"}</button>)}</div></fieldset>
          <div className="imp-v76-memo-buttons"><button type="submit">{editing ? "Salvar alteração" : "Adicionar lembrete"}</button>{editing && <button type="button" onClick={reset}>Cancelar edição</button>}</div>
        </form>
        <div className="imp-v76-memo-items"><h4>Minhas anotações {memos.length ? `(${active.length} pendentes)` : ""}</h4>
          {memos.length===0 && <p>Você ainda não tem lembretes.</p>}
          {memos.map(m=><article className={m.done?"is-done":""} key={m.id} style={{borderLeft:`5px solid ${MEMO_COLORS.find(c=>c.id===(m.color || "yellow"))?.hex || "#FFE991"}`}}><label><input type="checkbox" checked={m.done} onChange={()=>persist(memos.map(item=>item.id===m.id?{...item,done:!item.done}:item))}/><span><strong>{m.title}</strong>{m.detail && <small>{m.detail}</small>}{m.due && <small>{new Date(m.due).toLocaleString("pt-BR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})}</small>}</span></label><div><button type="button" onClick={()=>edit(m)}>Editar</button><button type="button" onClick={()=>{void impConfirm("Excluir este lembrete?",{danger:true}).then(ok=>{if(ok){persist(memos.filter(item=>item.id!==m.id));if(editing===m.id)reset();}});}}>Excluir</button></div></article>)}
        </div>
      </section>
    </div>}
  </>;
}
