// Shared limits for the authorised HTTPS readers. Never include the URL,
// response body or a fetch error (which can contain credentials) in diagnostics.
const maxBytes=6*1024*1024;
const maxWait=30000;

function retryAfter(header){
  if(!header)return 0;
  const seconds=/^\d+$/.test(header)?Number(header):NaN;
  const at=Number.isFinite(seconds)?Date.now()+seconds*1000:Date.parse(header);
  return Number.isSafeInteger(at)&&at>Date.now()&&at<=8640000000000000?at:0;
}

export async function requestFeed(url,{json=false,token}={}){
  const headers={Accept:json?'application/json':'text/html,application/xhtml+xml'};
  if(token)headers.Authorization='Bearer '+token;
  const state={status:0,reason:'',retryAt:0};
  const signal=AbortSignal.timeout(maxWait);
  try {
    const res=await fetch(url,{headers,signal,redirect:'manual',cache:'no-store'});
    state.status=res.status;
    state.retryAt=retryAfter(res.headers.get('retry-after'));
    if([401,403,407,429].includes(res.status)||res.headers.get('cf-mitigated')==='challenge')state.reason='blocked';
    else if(res.status>=500)state.reason='upstream';
    else if(res.status!==200)state.reason='http';
    const mime=res.headers.get('content-type')?.toLowerCase().split(';',1)[0].trim();
    const validType=json?mime==='application/json':['text/html','application/xhtml+xml'].includes(mime);
    if(!state.reason&&(!validType||Number(res.headers.get('content-length'))>maxBytes))state.reason='format';
    if(state.reason){
      await res.body?.cancel().catch(()=>{});
      return state;
    }
    if(!res.body)return {...state,reason:'empty'};
    const chunks=[];
    let length=0;
    for await(const part of res.body){
      length+=part.byteLength;
      if(length>maxBytes)return {...state,reason:'format'};
      chunks.push(part);
    }
    let body;
    try {body=new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(chunks))}
    catch{return {...state,reason:'format'}}
    if(!body.trim())return {...state,reason:'empty'};
    return {...state,body};
  }catch(error){
    const timeout=signal.aborted||['AbortError','TimeoutError'].includes(error.name);
    return {...state,reason:state.reason||(timeout?'timeout':'network')};
  }
}
