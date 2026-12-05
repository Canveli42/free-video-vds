import {writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
const ASNS = new Set([32934,16509,14618,396982,15169,8075,14061,63949,24940,16276,9009,60068,20473,51167,45102,132203]);
const out = new Set();
for (const fam of ['v4','v6']) {
  try {
    const r = await fetch('https://iptoasn.com/data/ip2asn-' + fam + '.tsv.gz');
    if (!r.ok) { console.log(fam + ' http ' + r.status); continue; }
    const t = gunzipSync(Buffer.from(await r.arrayBuffer())).toString('utf8');
    for (const l of t.split('\n')) {
      const f = l.split('\t');
      if (f.length < 3) continue;
      if (!ASNS.has(Number(f[2]))) continue;
      out.add(f[0] + '-' + f[1]);
    }
  } catch (e) { console.log(fam + ' hata ' + e.message); }
}
writeFileSync(process.argv[2] || '/var/lib/free-video/asn.txt', [...out].sort().join('\n') + '\n');
console.log(out.size + ' satir');
