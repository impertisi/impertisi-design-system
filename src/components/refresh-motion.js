/** Official clockwise refresh: finish the current full turn after the task settles. */
export async function runRefreshMotion(icon,action){
 const reduced=typeof matchMedia==="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches;
 let animation=null;
 if(!reduced&&icon&&typeof icon.animate==="function"){
  try{animation=icon.animate([{transform:"rotate(0deg)"},{transform:"rotate(360deg)"}],{duration:600,iterations:Infinity,easing:"linear"});}catch{}
 }
 try{return await action();}
 finally{if(animation){try{const elapsed=typeof animation.currentTime==="number"?Math.max(0,animation.currentTime):0;animation.effect.updateTiming({iterations:Math.max(1,Math.ceil(elapsed/600))});await animation.finished;}catch{}finally{animation.cancel();}}}
}
