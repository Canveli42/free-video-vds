import sharp from 'sharp';
import {mkdir, writeFile, readFile} from 'node:fs/promises';
const photos = {
  "call": "1758876020337-2501eeb1ede5",
  "cafe": "1769153662792-5510efba2d5d",
  "audio": "1654977966157-f7d3c1f222c8",
  "keys": "1750614335370-fa6e54d970db",
  "check": "1626148749358-5b3b3f45b41a",
  "router": "1606420187127-dae7c868fa7a",
  "notebook": "1643148636637-58b3eb95cdad",
  "curtains": "1733896967858-40ab7ea3f94f",
  "conversation": "1582046989896-db5fc3a2d858",
  "privacy": "1574547070681-291aeb4b2485",
  "profile": "1676565415271-764dc0f46a79",
  "security": "1768839721176-2fa91fdce725",
  "scam": "1740479048945-46fe33480214",
  "data": "1610034463992-aea5e8f62d89"
};
await mkdir('public/blog-assets',{recursive:true});
for (const [name,id] of Object.entries(photos)) {
  let buffer;
  for(let attempt=0;attempt<3;attempt++){
    try {
      const response=await fetch('https://images.unsplash.com/photo-'+id+'?fit=crop&w=1200&h=675&q=85&fm=webp',{signal:AbortSignal.timeout(30000)});
      if(!response.ok) throw Error('Image HTTP '+response.status);
      buffer=Buffer.from(await response.arrayBuffer());
      const info=await sharp(buffer).metadata();
      if(info.width<1200||info.height<675) throw Error('Image dimensions too small');
      break;
    } catch(error){if(attempt===2)throw error;}
  }
  for(const width of [480,800,1200]){
    const output=await sharp(buffer).resize(width,Math.round(width*9/16),{fit:'cover'}).webp({quality:78}).toBuffer();
    await writeFile('public/blog-assets/'+name+'-v3-'+width+'.webp',output);
    console.log(name,width,output.length);
  }
}

// Five commissioned editorial covers for the new Urdu video-call guides.
for (const name of ['call','android','ios','wifi','privacy']) {
  const buffer = await readFile(`public/blog-originals/freevideo-${name}.png`);
  for (const width of [480,800,1200]) {
    const output = await sharp(buffer).resize(width,Math.round(width*9/16),{fit:'cover',position:'attention'}).webp({quality:80}).toBuffer();
    await writeFile(`public/blog-assets/freevideo-${name}-${width}.webp`,output);
    console.log(`freevideo-${name}`,width,output.length);
  }
}
// Original editorial covers are committed locally, with no external image fetch.
for (const name of ['storage','nightphoto','speaking','battery']) {
  const buffer = await readFile('public/blog-originals/'+name+'-v1.webp');
  for (const width of [480,800,1200]) {
    const output = await sharp(buffer).resize(width,Math.round(width*9/16),{fit:'cover'}).webp({quality:78}).toBuffer();
    await writeFile('public/blog-assets/'+name+'-v1-'+width+'.webp',output);
    console.log(name,width,output.length);
  }
}

