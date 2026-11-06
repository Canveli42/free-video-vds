type MediaLike=string|null|undefined|{image?:unknown;url?:string|null;id?:string|null};
export function imgSrc(v:MediaLike,_w=600,_h=600):string{return typeof v==='string'?v:v?.url||''}
export function imgRatio(_v:MediaLike){return null}
export function imgAttrs(v:MediaLike,sizes:string,_ratio=1){const src=imgSrc(v);return src?{src,sizes,loading:'lazy' as const,decoding:'async' as const}:{}}
