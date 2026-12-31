import http from 'node:http'

// Direct loopback validation. No forwarded identity or client-provided user is trusted.
function gateCall(req,host,logout=false){
 if(!['freevideochatlive.com'].includes(host)||req.headers.host!==host||
    req.socket.remoteAddress!=='127.0.0.1')return Promise.resolve(403)
 const h=req.headers, uri=req.originalUrl||req.url
 if(!uri.startsWith('/')||uri.length>8192||/[\x00-\x1f\x7f]/.test(uri))return Promise.resolve(403)
 if(logout&&(req.method!=='POST'||h.origin!=='https://'+host))return Promise.resolve(403)
 const headers={host,cookie:h.cookie||'','User-Agent':h['user-agent']||'',
   Origin:h.origin||'','Sec-Fetch-Site':h['sec-fetch-site']||'',
   ...(logout?{'Content-Type':'application/json','X-Panel':'1','Content-Length':'2'}:
     {'X-Gate-Method':req.method,'X-Gate-URI':uri})}
 return new Promise(resolve=>{
  const r=http.request({hostname:'127.0.0.1',port:39110,path:logout?'/_auth/logout':'/_check',
    method:logout?'POST':'GET',headers,signal:AbortSignal.timeout(2500)},res=>{
    res.resume()
    res.on('error',()=>resolve(503))
    res.on('end',()=>resolve([200,204,401,403].includes(res.statusCode)?res.statusCode:503))
  })
  r.on('error',()=>resolve(503))
  r.end(logout?'{}':undefined)
 })
}
export async function checkGate(req,host){return gateCall(req,host)}
export async function logoutGate(req,host){return (await gateCall(req,host,true))===200}
