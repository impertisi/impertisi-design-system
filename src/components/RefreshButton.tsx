"use client";
import {useRef,useState} from "react";
import {ImpertisiIcon} from "../Icon";
import {runRefreshMotion} from "./refresh-motion";
import "./refresh-button.css";
export type RefreshButtonProps={onRefresh:()=>void|Promise<void>;onError?:(error:unknown)=>void;label?:string;size?:number;className?:string;disabled?:boolean;showLabel?:boolean};
export function RefreshButton({onRefresh,onError,label="Atualizar",size=22,className="",disabled=false,showLabel=false}:RefreshButtonProps){
 const icon=useRef<HTMLSpanElement>(null),locked=useRef(false),[busy,setBusy]=useState(false),[error,setError]=useState(false);
 async function run(){if(locked.current||disabled)return;locked.current=true;setBusy(true);setError(false);try{await runRefreshMotion(icon.current,onRefresh)}catch(e){setError(true);onError?.(e)}finally{locked.current=false;setBusy(false)}}
 return <button type="button" className={"ids-refresh-button "+className} aria-label={label} aria-busy={busy} disabled={disabled||busy} onClick={()=>void run()} title={error?"Não foi possível atualizar. Tente novamente.":label}><span ref={icon} className="ids-refresh-rotor"><ImpertisiIcon name="atualizar" size={size}/></span>{showLabel&&<span>{busy?"Atualizando…":label}</span>}<span role="status" className="ids-refresh-sr">{error?"Não foi possível atualizar.":busy?"Atualizando":""}</span></button>
}
