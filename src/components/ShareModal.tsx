"use client";
import {useEffect,useId,useRef,useState} from "react";
import {ImpertisiIcon,type IconName} from "../Icon";
import "./share-modal.css";
export type ShareMode="whatsapp"|"image"|"pdf";
export type ShareModalProps={open:boolean;title:string;subtitle?:string;theme?:"light"|"dark";onClose:()=>void;onSelect:(mode:ShareMode)=>void|Promise<void>};
const options:readonly {mode:ShareMode;label:string;icon:IconName}[]=[{mode:"whatsapp",label:"Enviar no WhatsApp",icon:"social_whatsapp"},{mode:"image",label:"Salvar imagem",icon:"imagem"},{mode:"pdf",label:"Salvar PDF",icon:"PDF"}];
export function ShareModal({open,title,subtitle,theme,onClose,onSelect}:ShareModalProps){
 const dialog=useRef<HTMLDialogElement>(null),trigger=useRef<HTMLElement|null>(null),busyRef=useRef(false),[busy,setBusy]=useState<ShareMode|null>(null),[error,setError]=useState("");const id=useId();
 useEffect(()=>{const d=dialog.current;if(!d)return;if(open&&!d.open){trigger.current=document.activeElement instanceof HTMLElement?document.activeElement:null;setError("");d.showModal()}else if(!open&&d.open){d.close();trigger.current?.focus()}},[open]);
 const dismiss=()=>{if(!busyRef.current)onClose()};
 const select=async(mode:ShareMode)=>{if(busyRef.current)return;busyRef.current=true;setBusy(mode);setError("");try{await onSelect(mode);onClose()}catch(e){setError(e instanceof Error?e.message:"Não foi possível compartilhar. Tente novamente.")}finally{busyRef.current=false;setBusy(null)}};
 return <dialog ref={dialog} className="ids-share-dialog" data-theme={theme} aria-labelledby={id+"-title"} aria-describedby={subtitle?id+"-subtitle":undefined} onCancel={e=>{e.preventDefault();dismiss()}} onClick={e=>{if(e.target===e.currentTarget){const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss()}}}>
 <div className="ids-share-header"><strong id={id+"-title"}>{title}</strong><button type="button" className="ids-share-close" disabled={!!busy} onClick={dismiss} aria-label="Fechar"><ImpertisiIcon name="fechar" size={18} className="ids-share-icon"/></button></div>
 {subtitle&&<p className="ids-share-subtitle" id={id+"-subtitle"}>{subtitle}</p>}
 <div className="ids-share-actions">{options.map(o=><button key={o.mode} type="button" className="ids-share-option" data-mode={o.mode} disabled={!!busy} onClick={()=>void select(o.mode)}><ImpertisiIcon name={o.icon} size={22} className="ids-share-icon"/><span>{busy===o.mode?"Preparando…":o.label}</span></button>)}</div>
 {error&&<p role="alert" className="ids-share-error">{error}</p>}</dialog>
}
