import {build} from 'esbuild';
import {buildMessengerCountry} from './scripts/build-messenger-country.mjs';
import sharp from 'sharp';
import {gzipSync} from 'node:zlib';
import {mkdir,copyFile,readFile,writeFile} from 'node:fs/promises';
await mkdir('dist/pool/t',{recursive:true});
await buildMessengerCountry();
// The deployment preserves the live photo pool. Bundle this replacement with the site assets.
await copyFile('pool-seed/p-66.jpg','dist/pool/p-66.jpg');
const card66 = await sharp('pool-seed/p-66.jpg').rotate().resize({width:289,withoutEnlargement:true})
  .jpeg({quality:74,mozjpeg:true}).toFile('dist/pool/t/p-66.jpg');
console.log('p-66 card:',card66.width,'x',card66.height,card66.size,'bytes');
// Each document gets one independently versioned script, without lazy chunks.
const clients=await build({
 entryPoints:{client:'public-client.tsx','blog-client':'blog-client.tsx','admin-client':'admin-client.tsx'},
 outdir:'dist',bundle:true,minify:true,format:'esm',platform:'browser',jsx:'automatic',
 define:{'process.env.NODE_ENV':'"production"'},metafile:true,
});
for(const [path,out] of Object.entries(clients.metafile.outputs)){
 const modules=Object.keys(out.inputs);
 const admin=out.entryPoint==='admin-client.tsx',blog=out.entryPoint==='blog-client.tsx';
 if(modules.includes('lib/blog.ts')||modules.includes('lib/blog-page.ts')||
    modules.includes('components/Admin.tsx')!==admin||modules.includes('components/BlogSection.tsx')!==blog){
   throw Error('Unexpected page dependencies in '+path);
 }
 console.log('Browser bundle',path,'raw',out.bytes,'gzip',gzipSync(await readFile(path)).length);
}
await build({
 stdin:{
  resolveDir:process.cwd(),
  contents:"import { readMarketingChoice, syncMetaPixel } from './lib/meta-pixel.mjs'; syncMetaPixel(window, readMarketingChoice(window) === 'allow');",
 },
 outfile:'dist/meta-pixel-head.js',bundle:true,minify:true,format:'iife',platform:'browser',
});
await build({entryPoints:['render.tsx'],outfile:'dist/render.mjs',bundle:true,platform:'node',format:'esm',packages:'external',jsx:'automatic'});
let css=await readFile('style.css','utf8');css=css.replace('@import "tailwindcss";','').replace('@theme{',':root{');css+='\n'+await readFile('components/CampaignStats.css','utf8');await writeFile('dist/style.css',css);
console.log('Client, SSR ve CSS hazır.');
