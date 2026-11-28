// Usage: node tools/buildlots.js <path to iowa-scanner.html> lots.js
// Builds lots.js (lot -> listed part numbers) from the Iowa scanner's embedded catalog (window.__CAT, line with it).
const fs=require('fs');const src=fs.readFileSync(process.argv[2],'utf8');
const line=src.split('\n').find(l=>l.startsWith('window.__CAT='));
const C=JSON.parse(line.slice(line.indexOf('{'),line.lastIndexOf('}')+1));
const out={};let n=0;
for(const[lot,d]of Object.entries(C)){
  const set=new Set();
  for(const p of d[5]||[]){const raw=String(p[0]||'').toUpperCase().trim();if(/^EQ:/.test(raw))continue;
    for(const tok of raw.split(/[\s,;]+/)){
      if(!/^[A-Z0-9][A-Z0-9-]{3,}(\/[A-Z0-9]{1,4})*$/.test(tok)||!/\d/.test(tok)||!/\d.*\d.*\d/.test(tok))continue;
      const [base,...alts]=tok.split('/');set.add(base);
      for(const a of alts){const i=base.lastIndexOf('-');if(i>0)set.add(base.slice(0,i+1)+a)}
    }}
  if(set.size){out[lot]=[...set];n+=set.size}
}
fs.writeFileSync(process.argv[3],'// Part numbers listed for each lot of the Sky Auto Mall auction (from the Iowa scanner catalog). Rebuild with tools/buildlots.js.\nwindow.LOTPARTS='+JSON.stringify(out)+';\n');
console.log('lots',Object.keys(out).length,'parts',n,'nondigit lots',Object.keys(out).filter(k=>!/^\d+$/.test(k)));
