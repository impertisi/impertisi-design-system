import type { CSSProperties } from 'react';
import { icons, type IconName } from './icons.data';
export type { IconName };
export function ImpertisiIcon({name,size=24,strokePx,className='',label}: {name:IconName;size?:number;strokePx?:number;className?:string;label?:string}) {
 const style = {'--icon-size':size,...(strokePx===undefined?{}:{'--sw':strokePx*24/size})} as CSSProperties;
 return <svg xmlns="http://www.w3.org/2000/svg" className={`icon ${className}`} viewBox="0 0 24 24" style={style} role={label?'img':undefined} aria-label={label} aria-hidden={label?undefined:true} dangerouslySetInnerHTML={{__html:icons[name].inner}}/>;
}
