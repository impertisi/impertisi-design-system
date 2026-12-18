import type { CSSProperties } from 'react';
import { icons, type IconName } from './icons.data';
export type { IconName };
export function ImpertisiIcon({name,size=24,strokePx,className='',label}: {name:IconName;size?:number;strokePx?:number;className?:string;label?:string}) {
 const entry = icons[name];
 const style = {'--icon-size':size,...(strokePx===undefined?{}:{'--sw':strokePx*24/size})} as CSSProperties;
 if(strokePx!==undefined && 'productStrokeWidths' in entry && entry.productStrokeWidths.length){
  const weights: readonly number[] = entry.productStrokeWidths;
  const max = Math.max(...weights);
  weights.forEach((w,i)=>{(style as Record<string,unknown>)[`--ds-product-stroke-${i}`]=w/max*strokePx*24/size;});
 }
 return <svg xmlns="http://www.w3.org/2000/svg" className={`icon ${className}`} viewBox="0 0 24 24" style={style} role={label?'img':undefined} aria-label={label} aria-hidden={label?undefined:true} dangerouslySetInnerHTML={{__html:entry.inner}}/>;
}
