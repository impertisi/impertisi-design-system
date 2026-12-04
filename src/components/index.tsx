"use client";
import {useId,useRef,useState,useEffect,type CSSProperties,type ReactNode,type KeyboardEvent} from "react";
import {createPortal} from "react-dom";
import {ImpertisiIcon,type IconName} from "../Icon";
import "./components.css";
import {RefreshButton} from "./RefreshButton";
export type Option={id:string;label:string};
export type Counter=Option & {count:number};
export type Action={icon:IconName;label:string;onClick:()=>void|Promise<void>};
export function CabecalhoSecundario({title,onBack,actions=[]}:{title:string;onBack:()=>void;actions?:Action[]}){return <div className="ids-ui"><header className="ids-header" style={{"--ids-header-side":`${Math.max(42,actions.length*38+6)}px`} as CSSProperties}><button type="button" aria-label="Voltar" onClick={onBack}><ImpertisiIcon name="voltar" size={22}/></button><h2>{title}</h2><div className="ids-header-actions">{actions.map(a=>a.icon==="atualizar"?<RefreshButton key={a.label} label={a.label} onRefresh={a.onClick} size={22}/>:<button type="button" key={a.label} aria-label={a.label} onClick={a.onClick}><ImpertisiIcon name={a.icon} size={22}/></button>)}</div></header></div>}
export function SubmenuHorizontal({options,value,onChange,label="Submenu",variant="operacional",children}:{options:Option[];value:string;onChange:(id:string)=>void;label?:string;variant?:"operacional"|"cliente";children?:ReactNode}){const uid=useId();function handle(e:KeyboardEvent<HTMLButtonElement>,i:number){let n=i;if(e.key==="ArrowRight")n=(i+1)%options.length;else if(e.key==="ArrowLeft")n=(i-1+options.length)%options.length;else if(e.key==="Home")n=0;else if(e.key==="End")n=options.length-1;else return;e.preventDefault();onChange(options[n].id);document.getElementById(`${uid}-${n}`)?.focus();}return <div className="ids-ui"><nav className="ids-submenu" data-variant={variant} aria-label={label}><div className="ids-tabs" role="tablist" aria-label={label} style={{"--ids-tab-count":Math.max(1,options.length)} as CSSProperties}>{options.map((o,i)=><button key={o.id} id={`${uid}-${i}`} type="button" role="tab" aria-selected={value===o.id} aria-controls={children?`${uid}-panel`:undefined} tabIndex={value===o.id?0:-1} onKeyDown={e=>handle(e,i)} onClick={()=>onChange(o.id)}>{o.label}</button>)}</div></nav>{children!=null&&<div id={`${uid}-panel`} role="tabpanel" aria-labelledby={`${uid}-${options.findIndex(o=>o.id===value)}`}>{children}</div>}</div>}
type ReguaProps={items:Counter[]} & ({variant?:"informativa";value?:never;onChange?:never}|{variant:"selecionavel";value:string;onChange:(id:string)=>void});
export function ReguaIndicadores(props:ReguaProps){const {items}=props;const selectable=props.variant==="selecionavel";return <div className="ids-ui"><div className="ids-summary" role={selectable?"group":undefined} aria-label={selectable?"Filtrar por status":undefined} style={{"--ids-count":Math.max(1,items.length)} as CSSProperties}>{items.map(i=>selectable?<button key={i.id} type="button" className="ids-summary-item ids-status-item" aria-pressed={props.value===i.id} onClick={()=>props.onChange(i.id)}><strong>{i.count}</strong><span>{i.label}</span></button>:<div key={i.id} className="ids-summary-item"><strong>{i.count}</strong><span>{i.label}</span></div>)}</div></div>}
/** Compatibility alias for existing consumers. */
export function ReguaStatus({items,value,onChange}:{items:Counter[];value:string;onChange:(id:string)=>void}){return <ReguaIndicadores variant="selecionavel" items={items} value={value} onChange={onChange}/>}
export function BuscaExpansivel({brand,value,onChange,placeholder="Buscar..."}:{brand:ReactNode;value:string;onChange:(value:string)=>void;placeholder?:string}){const [open,setOpen]=useState(false);const input=useRef<HTMLInputElement>(null);const toggle=useRef<HTMLButtonElement>(null);const id=useId();useEffect(()=>{if(open)input.current?.focus()},[open]);const close=()=>{setOpen(false);onChange('');toggle.current?.focus()};return <div className="ids-ui"><div className="ids-search-host" data-open={open}><div className="ids-search-brand" inert={open} aria-hidden={open}>{brand}</div><div className="ids-search-field" data-open={open} id={id} aria-hidden={!open}><input ref={input} type="search" tabIndex={open?0:-1} disabled={!open} aria-label={placeholder} value={value} placeholder={placeholder} onChange={e=>onChange(e.target.value)} onKeyDown={e=>{if(e.key==="Escape"){e.preventDefault();close()}}}/></div><button ref={toggle} type="button" className="ids-search-button" aria-label={open?"Fechar busca":"Abrir busca"} aria-expanded={open} aria-controls={id} onClick={()=>open?close():setOpen(true)}><ImpertisiIcon name={open?"fechar":"buscar"} size={22} strokePx={1.5}/></button></div></div>}
export function FiltroPopover({options,value,onChange}:{options:Option[];value:string;onChange:(id:string)=>void}){const [open,setOpen]=useState(false);const root=useRef<HTMLDivElement>(null);const btn=useRef<HTMLButtonElement>(null);const id=useId();useEffect(()=>{if(!open)return;const close=(e:PointerEvent)=>{if(!root.current?.contains(e.target as Node))setOpen(false)};document.addEventListener("pointerdown",close);return()=>document.removeEventListener("pointerdown",close)},[open]);return <div ref={root} className="ids-ui ids-filter" onKeyDown={e=>{if(e.key==="Escape"){setOpen(false);btn.current?.focus()}}}><button ref={btn} type="button" className="ids-search-button" aria-label="Filtrar" aria-expanded={open} aria-controls={id} onClick={()=>setOpen(v=>!v)}><ImpertisiIcon name="filtro" size={22}/></button>{open&&<div id={id} className="ids-filter-popover" role="group" aria-label="Filtrar por situação"><span className="ids-filter-title">Filtrar por situação</span>{options.map(o=><button type="button" key={o.id} className="ids-filter-option" aria-pressed={o.id===value} onClick={()=>{onChange(o.id);setOpen(false);btn.current?.focus()}}>{o.label}{o.id===value&&<ImpertisiIcon name="confirmado" size={15}/>}</button>)}</div>}</div>}
export function PopupConfirmacao({open,title,description,stayLabel="Continuar",leaveLabel="Sair",onStay,onLeave}:{open:boolean;title:string;description:string;stayLabel?:string;leaveLabel?:string;onStay:()=>void;onLeave:()=>void}){const ref=useRef<HTMLDialogElement>(null);const id=useId();useEffect(()=>{const d=ref.current;if(!d)return;if(open&&!d.open)d.showModal();if(!open&&d.open)d.close()},[open]);return <dialog ref={ref} className="ids-ui ids-confirm" aria-labelledby={id} onCancel={e=>{e.preventDefault();onStay()}}><div className="ids-confirm-content"><span className="ids-confirm-symbol"><ImpertisiIcon name="informacao" size={22}/></span><h2 id={id}>{title}</h2><p>{description}</p><button type="button" className="ids-confirm-stay" onClick={onStay}>{stayLabel}</button><button type="button" className="ids-confirm-leave" onClick={onLeave}>{leaveLabel}</button></div></dialog>}

/** Feedback temporário, sem backdrop, sem captura de foco ou de cliques. */
export function toastDuration(message:string){return Math.max(3000,Math.min(10000,2000+Array.from(message).length*55));}
export type ToastProps={message:string|null;eventId?:string|number;theme?:"light"|"dark";onDismiss?:()=>void};
export function Toast({message,eventId,theme,onDismiss}:ToastProps){
  const [mounted,setMounted]=useState(false);
  const [current,setCurrent]=useState<{message:string;phase:"enter"|"exit";key:number}|null>(null);
  const seq=useRef(0);const callback=useRef(onDismiss);
  useEffect(()=>{callback.current=onDismiss},[onDismiss]);
  useEffect(()=>{setMounted(true)},[]);
  useEffect(()=>{
    if(!message?.trim()){setCurrent(null);return;}
    const key=++seq.current;setCurrent({message,phase:"enter",key});
    const duration=toastDuration(message);
    const fade=window.setTimeout(()=>setCurrent(c=>c?.key===key?{...c,phase:"exit"}:c),duration);
    const close=window.setTimeout(()=>{setCurrent(c=>c?.key===key?null:c);callback.current?.()},duration+200);
    return()=>{window.clearTimeout(fade);window.clearTimeout(close)};
  },[message,eventId]);
  if(!mounted)return null;
  return createPortal(<div className="ids-toast-layer" data-theme={theme} role="status" aria-live="polite" aria-atomic="true">{current&&<div key={current.key} className="ids-toast-message" data-phase={current.phase}>{current.message}</div>}</div>,document.body);
}

export {ContextualActionCard} from "./ContextualActionCard";
export type {ContextualAction,ContextualActionCardProps} from "./ContextualActionCard";

export {ShareModal} from "./ShareModal";
export type {ShareModalProps,ShareMode} from "./ShareModal";

export {RefreshButton} from "./RefreshButton";
export type {RefreshButtonProps} from "./RefreshButton";

 // IMPERTISI_BUSCA_CADASTRO_V1
export type BuscaCadastroProps={value:string;onChange:(value:string)=>void;placeholder:string;newLabel:string;onNew:()=>void;disabled?:boolean;resetKey?:string;secondaryAction?:{label:string;icon:IconName;onClick:()=>void;disabled?:boolean}};
export function BuscaCadastro({value,onChange,placeholder,newLabel,onNew,disabled=false,resetKey,secondaryAction}:BuscaCadastroProps){
 const [open,setOpen]=useState(false);const input=useRef<HTMLInputElement>(null);const toggle=useRef<HTMLButtonElement>(null);const id=useId();
 useEffect(()=>{setOpen(false)},[resetKey]);
 useEffect(()=>{if(open)input.current?.focus()},[open]);
 const close=()=>{setOpen(false);onChange('');toggle.current?.focus()};
 return <div className="ids-ui ids-cadastro-search" data-open={open}>
  <button type="button" className="ids-cadastro-new" aria-label={newLabel} title={newLabel} disabled={disabled} onClick={onNew}><ImpertisiIcon name="novo_mais" size={22} strokePx={1.5}/><span aria-hidden="true">{newLabel}</span></button>
  {secondaryAction&&<div className="ids-cadastro-secondary" aria-hidden={open}><button type="button" disabled={open||secondaryAction.disabled} tabIndex={open?-1:0} onClick={secondaryAction.onClick}><ImpertisiIcon name={secondaryAction.icon} size={22} strokePx={1.5}/><span>{secondaryAction.label}</span></button></div>}
  <div className="ids-cadastro-expand"><div className="ids-cadastro-field" data-open={open} id={id} aria-hidden={!open}><input ref={input} type="search" autoComplete="off" enterKeyHint="search" aria-label={placeholder} placeholder={placeholder} value={value} tabIndex={open?0:-1} disabled={!open} onChange={e=>onChange(e.target.value)} onKeyDown={e=>{if(e.key==='Escape'){e.preventDefault();close()}}}/></div><button ref={toggle} type="button" className="ids-cadastro-toggle" aria-label={open?'Fechar busca':'Abrir busca'} aria-expanded={open} aria-controls={id} onClick={()=>open?close():setOpen(true)}><ImpertisiIcon name={open?'fechar':'buscar'} size={22} strokePx={1.5}/></button></div>
 </div>;
}

/** V3.4.1 — submenu segmentado oficial do header Gestão. */
export type LayeredSubmenuOption={id:string;label:string};
export function LayeredSubmenu({options,value,onChange,label="Submenu"}:{options:readonly LayeredSubmenuOption[];value:string;onChange:(id:string)=>void;label?:string}){
 return <nav className="ids-layered-submenu-host" aria-label={label}>
   <div className="ids-layered-submenu" style={{gridTemplateColumns:`repeat(${Math.max(1,options.length)},minmax(0,1fr))`}}>
     {options.map(option=><button key={option.id} type="button" aria-pressed={option.id===value} onClick={()=>onChange(option.id)}>{option.label}</button>)}
   </div>
 </nav>;
}

/** V3.4.1 — padrão preferencial de páginas do Gestão, com submenu opcional. */
export function LayeredPage({title,onBack,actions,children,variant="list",submenu}:{title:ReactNode;onBack?:()=>void;actions?:ReactNode;children:ReactNode;variant?:"list"|"details"|"dashboard";submenu?:{options:readonly LayeredSubmenuOption[];value:string;onChange:(id:string)=>void;label?:string}}){
 return <section className="ids-ui ids-layered-page" data-variant={variant}>
   <div className="ids-layered-header-stack">
     <header className="ids-layered-header">{onBack&&<button type="button" aria-label="Voltar" onClick={onBack}><ImpertisiIcon name="voltar" size={22} strokePx={1.6}/></button>}<h1>{title}</h1><div className="ids-layered-actions">{actions}</div></header>
     {submenu&&submenu.options.length>0&&<LayeredSubmenu {...submenu}/>}
   </div>
   <div className="ids-layered-surface">{children}</div>
 </section>;
}
