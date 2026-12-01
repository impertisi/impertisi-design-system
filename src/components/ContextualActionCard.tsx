"use client";
import {useState,type KeyboardEvent} from "react";
import "./contextual-action-card.css";
import {contextualIcons} from "./contextual-action-icons";
import {ImpertisiIcon} from "../Icon";
import {ShareModal,type ShareMode} from "./ShareModal";
export type ContextualAction=keyof typeof contextualIcons;
export type ContextualCardAction={key:ContextualAction;label:string;disabled?:boolean};
export type ContextualActionCardProps={number:string;client:string;service:string;date:string;status:string;amount?:string;label?:string;primaryActions?:readonly ContextualCardAction[];secondaryActions?:readonly ContextualCardAction[];theme?:"light"|"dark";open?:boolean;onOpenChange?:(open:boolean)=>void;onAction:(action:ContextualAction)=>void;shareTitle?:string;shareSubtitle?:string;onShare?:(mode:ShareMode)=>void|Promise<void>};
export function ContextualActionCard({number,client,service,date,status,amount,label="ORÇAMENTO",primaryActions,secondaryActions,theme,open,onOpenChange,onAction,shareTitle,shareSubtitle,onShare}:ContextualActionCardProps){
 const [local,setLocal]=useState(false),[sharing,setSharing]=useState(false);const runAction=(action:ContextualAction)=>{if(action==="share")setSharing(true);else onAction(action)};const visible=open??local,lost=status==="Perdido";
 const change=(v:boolean)=>{setLocal(v);onOpenChange?.(v)};
 const toggle=()=>change(!visible);
 const key=(ev:KeyboardEvent<HTMLElement>)=>{if(ev.key==="Escape"){change(false);ev.currentTarget.focus()}else if(ev.target===ev.currentTarget&&(ev.key==="Enter"||ev.key===" ")){ev.preventDefault();toggle()}};
 const primary: readonly ContextualCardAction[]=primaryActions??([{key:"agendar",label:"Agendar"},{key:"contato",label:"Em contato"},{key:"abandonar",label:"Abandonar"}] as const).map(x=>({...x,disabled:["Agendado","Concluído","Perdido","Somente neste dispositivo"].includes(status)||(x.key==="contato"&&status==="Em contato")}));
 const secondary: readonly ContextualCardAction[]=secondaryActions??[{key:lost?"duplicate":"share",label:lost?"Duplicar orçamento":"Compartilhar"},{key:"edit",label:"Editar orçamento",disabled:!["Novo","Em contato","Simulado"].includes(status)}];
 // One layout for all uses: three main actions and two secondary actions.
 return <div className="ids-contextual" data-theme={theme}><div data-imp-v57-operational-host="simulacoes"><article role="button" tabIndex={0} aria-label={(visible?"Ocultar":"Mostrar")+" ações de "+number} aria-expanded={visible} onClick={toggle} onKeyDown={key} className={visible?"imp-v736-selected":""} data-imp-v736-number={number} data-imp-v736-status={status}><div className="imp-v735-card-shell">
 <div className="imp-v738-face imp-v738-front"><div className="imp-v735-top"><div className="imp-v735-meta"><span className="imp-v735-label">{label}</span><span className="imp-v735-number">{number}</span><span className="imp-v735-date">{date}</span></div><span className="imp-v735-status">{status.toLocaleUpperCase("pt-BR")}</span></div><div className="imp-v735-middle"><p className="imp-v735-client">{client}</p>{amount&&<p className="imp-v735-amount">{amount}</p>}</div><p className="imp-v735-service">{service}</p></div>
 <div className="imp-v738-face imp-v738-back" aria-hidden={!visible}>{primary.slice(0,3).map(item=><button key={item.key} type="button" className={"imp-v736-action imp-v736-action-"+item.key} disabled={item.disabled} tabIndex={visible&&!item.disabled?0:-1} aria-label={item.label} onClick={ev=>{ev.stopPropagation();runAction(item.key)}}><span className="imp-v738-icon-ring"><ImpertisiIcon name={contextualIcons[item.key]} size={24} strokePx={1.5} className="imp-v737-official-action-icon ids-contextual-icon"/></span><span className="imp-v738-action-label">{item.label}</span></button>)}</div>
 <div className="imp-extra-rail" aria-hidden={!visible}>{secondary.slice(0,2).map(item=><button key={item.key} type="button" className={"imp-extra-side imp-extra-"+item.key} aria-label={item.label} disabled={item.disabled} tabIndex={visible&&!item.disabled?0:-1} onClick={ev=>{ev.stopPropagation();runAction(item.key)}}><ImpertisiIcon name={contextualIcons[item.key]} size={22} strokePx={1.375} className="ids-contextual-icon"/></button>)}</div>
 </div></article></div><ShareModal open={sharing} title={shareTitle??"Compartilhar "+label.toLocaleLowerCase("pt-BR")} subtitle={shareSubtitle??label+" #"+number} theme={theme} onClose={()=>setSharing(false)} onSelect={mode=>{if(!onShare)throw Error("Compartilhamento ainda não conectado a este aplicativo.");return onShare(mode)}}/></div>
}
