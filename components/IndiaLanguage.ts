import {useEffect} from 'react';
import type {supportCopy} from '../lib/support-copy.mjs';
export type IndiaView = {
  lang: string;
  support: typeof supportCopy.en;
  ui: {home:string; heading:string; share:string; guides:string;
    error?:string; loading?:string; empty?:string};
};

export function useIndiaLabels(view?: IndiaView) {
  useEffect(()=>{
    if(!view) return;
    // Some deployments append a sharing navigation after the React root.
    const share=document.querySelector<HTMLElement>('nav.home-share-links');
    if(!share) return;
    share.setAttribute('aria-label',view.ui.share);
    const caption=share.firstChild;
    if(caption?.nodeType===Node.TEXT_NODE) caption.textContent=view.ui.share+' · ';
    const guides=share.nextElementSibling;
    if(guides?.tagName==='NAV') guides.setAttribute('aria-label',view.ui.guides);
  },[view]);
}
