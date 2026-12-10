export async function notify(text){
  const token=process.env.TELEGRAM_TOKEN,chat=process.env.TELEGRAM_CHAT;
  if(!token||!chat)return false;
  try{
    let method = 'sendMessage';
    let options = {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({chat_id:chat,text,disable_web_page_preview:true})};
    if (text.length > 4096) {
      method = 'sendDocument';
      const form = new FormData();
      form.set('chat_id',chat);
      form.set('caption',text.split('\n')[0]);
      form.set('document',new Blob([text],{type:'text/plain;charset=utf-8'}),'profil-raporu.txt');
      options = {method:'POST',body:form};
    }
    const r=await fetch('https://api.telegram.org/bot'+token+'/'+method,{...options,signal:AbortSignal.timeout(30000)});
    if(!r.ok)console.log('telegram hata',r.status);
    return r.ok;
  }catch(e){console.log('telegram hatasi',String(e.message||e).slice(0,80));return false}
}
