// content/issue_*/meta.json 을 훑어 content/issues.json 을 만든다. (최신 호가 맨 위)
// 로컬: node scripts/build-index.mjs  ·  GitHub: .github/workflows/index-issues.yml 이 push 때 자동 실행
import {readdirSync,readFileSync,writeFileSync,existsSync} from 'node:fs';
const dir='content';
const list=readdirSync(dir,{withFileTypes:true}).filter(d=>d.isDirectory()&&/^issue_\d+/.test(d.name)&&existsSync(`${dir}/${d.name}/meta.json`))
  .map(d=>{const m=JSON.parse(readFileSync(`${dir}/${d.name}/meta.json`,'utf8'));return {id:d.name,issue:m.issue||d.name.toUpperCase().replace('_',' '),date:m.date||'',title:String(m.title||'').replace(/\*\*/g,''),tagline:m.tagline||''};})
  .sort((a,b)=>b.id.localeCompare(a.id,undefined,{numeric:true}));
writeFileSync(`${dir}/issues.json`,JSON.stringify(list,null,2)+'\n');
console.log(`issues.json: ${list.length}호`,list.map(x=>x.id).join(', '));
