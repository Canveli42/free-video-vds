export async function notify(text){
  const token=process.env.TELEGRAM_TOKEN,chat=process.env.TELEGRAM_CHAT;
  if(!token||!chat||!text||text.length>4096)return false;
  try{
    const r=await fetch('https://api.telegram.org/bot'+token+'/sendMessage',{
      method:'POST',redirect:'error',signal:AbortSignal.timeout(30000),
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({chat_id:chat,text,disable_web_page_preview:true})
    });
    if(!r.ok){
      await r.body?.cancel();
      console.warn('Telegram HTTP',r.status);
      return false;
    }
    // A network 200 alone is not acknowledgement from the Bot API.
    const response=await r.json();
    return response?.ok===true&&Number.isSafeInteger(response.result?.message_id);
  }catch{
    console.warn('Telegram teslimi doğrulanamadı');
    return false;
  }
}
