import {build} from 'esbuild';
import sharp from 'sharp';
import {mkdir,copyFile,readFile,writeFile} from 'node:fs/promises';
await mkdir('dist/pool/t',{recursive:true});
// The deployment preserves the live photo pool. Bundle this replacement with the site assets.
await copyFile('pool-seed/p-66.jpg','dist/pool/p-66.jpg');
const card66 = await sharp('pool-seed/p-66.jpg').rotate().resize({width:289,withoutEnlargement:true})
  .jpeg({quality:74,mozjpeg:true}).toFile('dist/pool/t/p-66.jpg');
console.log('p-66 card:',card66.width,'x',card66.height,card66.size,'bytes');
await build({entryPoints:['client.tsx'],outfile:'dist/client.js',bundle:true,minify:true,format:'esm',platform:'browser',jsx:'automatic',define:{'process.env.NODE_ENV':'"production"'}});
await build({
 stdin:{
  resolveDir:process.cwd(),
  contents:"import { readMarketingChoice, syncMetaPixel } from './lib/meta-pixel.mjs'; syncMetaPixel(window, readMarketingChoice(window) === 'allow');",
 },
 outfile:'dist/meta-pixel-head.js',bundle:true,minify:true,format:'iife',platform:'browser',
});
await build({entryPoints:['render.tsx'],outfile:'dist/render.mjs',bundle:true,platform:'node',format:'esm',packages:'external',jsx:'automatic'});
let css=await readFile('style.css','utf8');css=css.replace('@import "tailwindcss";','').replace('@theme{',':root{');await writeFile('dist/style.css',css);
console.log('Client, SSR ve CSS hazır.');
