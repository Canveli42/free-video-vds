const MAX_BYTES=6*1024*1024;
export async function preparePhoto(file){
 if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('JPG, PNG veya WebP fotoğraf seçin.');
 const bitmap=await createImageBitmap(file);
 try{
  const ratio=bitmap.height/bitmap.width;
  // Small, already suitable images go straight to the server's validated encoder.
  if(Math.max(bitmap.width,bitmap.height)<=1600&&file.size<=512*1024)return {file,ratio};
  const canvas=document.createElement('canvas'),context=canvas.getContext('2d');
  if(!context)throw Error('Fotoğraf hazırlanamadı.');
  let scale=Math.min(1,1600/Math.max(bitmap.width,bitmap.height));
  for(let attempt=0;attempt<5;attempt++){
   canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
   context.drawImage(bitmap,0,0,canvas.width,canvas.height);
   const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Fotoğraf hazırlanamadı.')),'image/webp',0.9));
   if(blob.size<=MAX_BYTES){
    if(file.size<=MAX_BYTES&&Math.max(bitmap.width,bitmap.height)<=1600&&file.size<=blob.size)return {file,ratio};
    const extension=blob.type==='image/webp'?'webp':blob.type==='image/png'?'png':'jpg';
    return {file:new File([blob],`fotoğraf.${extension}`,{type:blob.type}),ratio};
   }
   scale*=0.75;
  }
  throw Error('Fotoğraf otomatik küçültülemedi. Daha küçük bir görsel deneyin.');
 }finally{bitmap.close()}
}
export async function uploadPhoto(file,onStatus){
 onStatus('Fotoğraf hazırlanıyor…');
 const prepared=await preparePhoto(file);
 const result=await new Promise((resolve,reject)=>{
  const xhr=new XMLHttpRequest();xhr.open('POST','/api/casper/upload');xhr.timeout=120000;
  xhr.upload.onprogress=e=>{if(e.lengthComputable)onStatus(`Fotoğraf yükleniyor: %${Math.min(100,Math.round(e.loaded/e.total*100))}`)};
  xhr.upload.onload=()=>onStatus('Fotoğraf sunucuda işleniyor…');
  xhr.onerror=()=>reject(Error('Bağlantı kesildi. Fotoğrafı tekrar yükleyin.'));
  xhr.ontimeout=()=>reject(Error('Yükleme zaman aşımına uğradı. Bağlantınızı kontrol edip tekrar deneyin.'));
  xhr.onabort=()=>reject(Error('Fotoğraf yükleme iptal edildi.'));
  xhr.onload=()=>{
   let data;try{data=JSON.parse(xhr.responseText)}catch{reject(Error('Sunucudan geçerli yanıt alınamadı. Tekrar deneyin.'));return}
   if(xhr.status===401){window.location.replace('/casper');reject(Error('Tekrar giriş yapın.'));return}
   if(xhr.status<200||xhr.status>=300||typeof data.url!=='string'){reject(Error(data.error||'Fotoğraf yüklenemedi.'));return}
   resolve(data);
  };
  const body=new FormData();body.set('photo',prepared.file);onStatus('Fotoğraf yükleniyor: %0');xhr.send(body);
 });
 return {...result,ratio:prepared.ratio};
}
