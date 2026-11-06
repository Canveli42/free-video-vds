import {build} from 'esbuild';
import {mkdir,copyFile,readFile,writeFile} from 'node:fs/promises';
await mkdir('dist',{recursive:true});
await build({entryPoints:['client.tsx'],outfile:'dist/client.js',bundle:true,minify:true,format:'esm',platform:'browser',jsx:'automatic',define:{'process.env.NODE_ENV':'"production"'}});
await build({entryPoints:['render.tsx'],outfile:'dist/render.mjs',bundle:true,platform:'node',format:'esm',packages:'external',jsx:'automatic'});
let css=await readFile('style.css','utf8');css=css.replace('@import "tailwindcss";','').replace('@theme{',':root{');await writeFile('dist/style.css',css);
console.log('Client, SSR ve CSS hazır.');
