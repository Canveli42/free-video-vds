type MediaLike=string|null|undefined|{image?:unknown;url?:string|null;id?:string|null};
export function imgSrc(v:MediaLike,_w=600,_h=600):string {
  const src = typeof v==='string' ? v : v?.url || '';
  if (src === '/images/pool/t/p-66.jpg' || src === '/images/pool/p-66.jpg') return src + '?v=8d48ad84';
  return src;
}
export function imgRatio(_v:MediaLike){return null}
export function imgAttrs(v:MediaLike,sizes:string,_ratio=1){const src=imgSrc(v);if(!src)return {};const width=700;const height=Math.round(width/(_ratio>0?_ratio:1));return {src,sizes,width,height,loading:'lazy' as const,decoding:'async' as const}}
