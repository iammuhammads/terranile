export type OpticalAppearance={theme:'light'|'dark';density:number;speed:number;size:number;trails:boolean;shape:'sphere'|'orbital'};
export const defaults:OpticalAppearance={theme:'light',density:420,speed:1,size:1,trails:true,shape:'sphere'};
export function parseAppearance(input:unknown):OpticalAppearance|null{
 if(!input||typeof input!=='object'||Array.isArray(input))return null;
 const x=input as Record<string,unknown>;
 if(Object.keys(x).some(k=>!Object.hasOwn(defaults,k)))return null;
 const p={...defaults,...x};
 if((p.theme!=='light'&&p.theme!=='dark')||(p.shape!=='sphere'&&p.shape!=='orbital')||typeof p.trails!=='boolean'||typeof p.density!=='number'||!Number.isInteger(p.density)||p.density<160||p.density>720||typeof p.speed!=='number'||!Number.isFinite(p.speed)||p.speed<0.25||p.speed>2||typeof p.size!=='number'||!Number.isFinite(p.size)||p.size<0.5||p.size>1.8)return null;
 return p as OpticalAppearance;
}
