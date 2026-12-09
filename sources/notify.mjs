export async function notify(text){
  const token=process.env.TELEGRAM_TOKEN,chat=process.env.TELEGRAM_CHAT;
  if(!token||!chat)return false;
  try{
    const r=await fetch('https://api.telegram.org/bot'+token+'/sendMessage',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({chat_id:chat,text,disable_web_page_preview:true})});
    if(!r.ok)console.log('telegram hata',r.status);
    return r.ok;
  }catch(e){console.log('telegram hatasi',String(e.message||e).slice(0,80));return false}
}
