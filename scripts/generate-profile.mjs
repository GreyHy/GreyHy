// Install once with npm ci; regenerate with npm run generate.
// Or run from any directory: node scripts/generate-profile.mjs
// Content follows the owner’s README and portfolio; all SVG layouts are generated locally.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {animateBanner} from './animate-banner.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const assets=path.join(root,'assets');
const bannerTemplate=fs.readFileSync(path.join(assets,'banner-template.svg'),'utf8');
const font="-apple-system,BlinkMacSystemFont,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif";
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
// Exact palette from liangqianxing/scripts/profile-style.mjs.
const themes={
 light:{bg:'#FBFCFD',panel:'#FFFFFF',line:'#D8E1EB',ink:'#1B2C44',text:'#40536B',muted:'#55687F',accent:'#325F99',secondary:'#276C75',tint:'#F0F4F8'},
 dark:{bg:'#121C2B',panel:'#172437',line:'#304056',ink:'#F0F4FA',text:'#C1CDDD',muted:'#A5B4C8',accent:'#9FBEED',secondary:'#9ED4D2',tint:'#172437'}
};
const text=(s,x,y,size,color,weight=400)=>`<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${color}">${esc(s)}</text>`;
const rect=(x,y,w,h,rx,fill,stroke='none')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}"/>`;
function svg(w,h,c,title,body,defs='',spaceBelow=0){return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h+spaceBelow}" viewBox="0 0 ${w} ${h+spaceBelow}" role="img" aria-labelledby="title"><title id="title">${esc(title)}</title><defs>${defs}</defs>${rect(1,1,w-2,h-2,20,c.bg,c.line)}${body}</svg>\n`;}
const files={};
function write(name,body,extension='svg'){const hash=createHash('sha256').update(body).digest('hex').slice(0,10);const file=`assets/${name}-${hash}.${extension}`;fs.writeFileSync(path.join(root,file),body);files[name]=file;return file;}
function header(theme,mobile){
 const c=themes[theme];
 let banner=bannerTemplate
  .replaceAll('Liu Mengxuan','Hank Huang')
  .replace('Systems, AI Infrastructure and Agents','Quality Engineering, Test Infrastructure and Agents')
  .replace('CEYLAN://SYSTEMS-LAB','GREYHY://QUALITY-LAB')
  .replace('Systems · AI Infra · Agents · Engineering','Quality · Test Infra · AI / Agent')
  .replace('building useful things from first principles','building reliable systems')
  .replace('>SYSTEMS<','>QUALITY<').replace('>AI INFRA<','>TEST INFRA<');
 // Resolve colors explicitly so GitHub picture sources work consistently in both themes.
 banner=banner.replace(/@media \(prefers-color-scheme: dark\) \{[\s\S]*?\n    \}/,'');
 const colors={'#f8fafc':c.bg,'#ecfeff':c.tint,'#f0fdfa':c.tint,'#0891b2':c.accent,'#14b8a6':c.secondary,'#22d3ee':c.secondary,'#0e7490':c.accent,'#0f172a':c.ink,'#475569':c.text,'#334155':c.text,'#0f766e':c.secondary,'#ffffff':c.panel,'#cbd5e1':c.line,'#f1f5f9':c.tint,'#cffafe':c.tint,'#ccfbf1':c.tint,'#06b6d4':c.accent};
 banner=banner.replace(/#[0-9a-fA-F]{6}/g,color=>colors[color]||color);
 if(mobile){
  const orbit=banner.slice(banner.indexOf('<g id="orbit"'),banner.lastIndexOf('</svg>'))
   .replace(/transform="[^"]+"/,'transform="translate(-158 -2) scale(.52)"')
   .replace(/\n[ \t]*<rect[^>]*\/>\s*<text[^>]*class="orbit-label"[^>]*>[^<]*<\/text>/g,'');
  const defs=banner.match(/<defs>[\s\S]*?<\/defs>/)[0];
  const terminal=`${rect(16,16,268,160,16,c.panel,c.line)}${rect(17,17,266,30,15,c.tint)}<circle cx="34" cy="32" r="4" fill="#fb7185"/><circle cx="48" cy="32" r="4" fill="#fbbf24"/><circle cx="62" cy="32" r="4" fill="#34d399"/>${text('GREYHY://QUALITY-LAB',79,36,11,c.accent,700)}${text('$ whoami',34,76,14,c.accent,600)}${text('Hank Huang',34,111,32,c.ink,700)}${text('Quality · Test Infra · AI / Agent',34,132,14,c.text,500)}${text('→ building reliable systems',34,151,13,c.text,500)}`;
  banner=`<svg xmlns="http://www.w3.org/2000/svg" width="440" height="192" viewBox="0 0 440 192" role="img"><title>Hank Huang · Quality / Test Infra / AI Agent</title>${defs}<style>.core{font:800 30px ${font};fill:white;text-anchor:middle}</style>${rect(0,0,440,192,22,'url(#surface)')}${rect(0,0,440,192,22,'url(#grid)')}<circle cx="352" cy="92" r="76" fill="url(#glow)"/>${terminal}${orbit}</svg>`;
 }
 return write(`profile-header-${mobile?'mobile-':''}${theme}`,banner);
}
const featuredProject={
 title:'AgentOps',
 href:'https://agentops.hankhuang.top',
 docs:'https://docs.hankhuang.top/Tech/multimodal-agent-eval/overview'
};
const projects=[
 {id:'repo-fetcher',title:'Repository Fetcher',lines:['面向大规模异步微服务的仓库拉取','并发执行、失败重试与可观测性'],href:"https://docs.hankhuang.top/Tech/multi-agent-code-review/%E6%A0%B8%E5%BF%83%E5%AE%9E%E7%8E%B0%EF%BC%9A%E5%BE%AE%E6%9C%8D%E5%8A%A1%E4%BB%93%E5%BA%93%E5%B9%B6%E5%8F%91%E6%8B%89%E5%8F%96%E3%80%81%E9%87%8D%E8%AF%95%E4%B8%8E%E5%8F%AF%E8%A7%82%E6%B5%8B%E6%80%A7",cta:'文档',desc:'微服务仓库并发拉取工具'},
 {id:'agent-review',title:'Multi-Agent Review',lines:['面向异步微服务的代码审查','以多智能体协作支持工程分析'],href:'https://docs.hankhuang.top/Tech/multi-agent-code-review/overview',cta:'文档',desc:'异步微服务的多智能体代码审查'},
 {id:'automation',title:'Hy AutoTest',lines:['跨平台端到端自动化测试框架','从测试执行到持续集成的工程实践'],href:'https://github.com/GreyHy/Hy-AutoTest-Framework',cta:'仓库',desc:'跨平台端到端自动化测试框架'},
 {id:'tcm',title:'TCM Platform',lines:['用例组织、协作与测试执行','连接测试流程与质量分析'],href:'https://hy-tcm.hankhuang.top/',cta:'平台',desc:'测试用例管理与执行平台'},
 {id:'ai-cases',title:'AI Case Generator',lines:['通过 MCP、Plugins 与 Skills','将 AI 用例生成接入测试工作流'],href:'https://docs.hankhuang.top/Tech/tcm-case-management-ai-generation/ai-generation',cta:'文档',desc:'MCP / Plugins / Skills 用例生成'},
 {id:'api-ui',title:'API & UI Automation',lines:['面向 API 与 UI 的自动化平台','将接口和界面测试纳入平台能力'],href:'https://docs.hankhuang.top/Tech/api-ui-automation/overview',cta:'文档',desc:'API 与 UI 自动化平台'}
];
const projectGroups=[
 {title:'AI & Multi-Agent · 智能体',ids:['ai-cases','agent-review']},
 {title:'Test Infra · 测试基础设施',ids:['repo-fetcher','automation','tcm','api-ui']}
];
const projectById=new Map(projects.map(project=>[project.id,project]));
function practiceCard(p,theme,mobile){const c=themes[theme],w=400,h=220;const body=`${rect(22,24,4,24,2,c.accent)}${text(p.label,36,40,mobile?11:10,c.accent,600)}${text(p.title,22,81,25,c.ink,700)}${p.lines.map((s,i)=>text(s,22,113+i*23,mobile?16:14,c.text)).join('')}${p.tags.map((s,i)=>{const x=22+p.tags.slice(0,i).reduce((n,t)=>n+t.length*6.3+23,0);return rect(x,152,s.length*6.3+17,24,7,c.tint)+text(s,x+8,168,11,c.accent,600);}).join('')}${text(p.cta,22,201,11,c.muted,500)}${text('↗',360,202,20,c.accent)}`;return write(`project-${p.id}-${mobile?'mobile-':''}${theme}`,svg(w,h,c,`${p.title} · ${p.desc}`,body,'',12));}
const projectSymbols={
 'repo-fetcher':'<path d="M4 4h11v6H4zM4 20h11v6H4zM24 12h11v6H24zM15 7h5v16h-5m5-8h4"/>',
 automation:'<rect x="3" y="5" width="30" height="21" rx="3"/><path d="M12 32h12m-6-6v6m-8-17 5 5 11-12"/>',
 tcm:'<rect x="6" y="5" width="24" height="28" rx="3"/><path d="M13 5V2h10v6H13m-2 7 2 2 4-4m3 3h5m-14 8 2 2 4-4m3 3h5"/>',
 'api-ui':'<rect x="2" y="4" width="32" height="27" rx="4"/><path d="M2 12h32m-21 5-5 4 5 4m10-8 5 4-5 4m-3-10-4 13"/>',
 'ai-cases':'<rect x="3" y="5" width="22" height="28" rx="3"/><path d="M9 13h10M9 20h7m14-17 2 5 5 2-5 2-2 5-2-5-5-2 5-2Zm-6 19 2 4 4 2-4 2-2 4-2-4-4-2 4-2Z"/>',
 'agent-review':'<circle cx="18" cy="7" r="5"/><circle cx="7" cy="27" r="5"/><circle cx="30" cy="27" r="5"/><path d="m15 12-5 10m12-10 5 10m-15 5h13m-10-9 3 3 6-6"/>'
};
function card(p,theme,mobile){
 if(!projectById.has(p.id))return practiceCard(p,theme,mobile);
 const c=themes[theme],w=mobile?440:880,h=mobile?104:88;
 const iconX=mobile?18:20,iconY=mobile?29:18,iconSize=mobile?44:52;
 const titleX=mobile?76:92;
 const icon=`${rect(iconX,iconY,iconSize,iconSize,mobile?12:17,c.tint)}<g transform="translate(${iconX+(iconSize-36)/2} ${iconY+(iconSize-36)/2})" fill="none" stroke="${c.accent}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${projectSymbols[p.id]}</g>`;
 const description=mobile
  ? p.lines.map((line,i)=>text(line,titleX,58+i*22,16,c.text)).join('')
  : text(p.lines.join(' · '),titleX,62,15,c.text);
 const body=`${rect(.5,.5,w-1,h-1,14,c.panel,c.line)}${icon}${text(p.title,titleX,mobile?35:37,22,c.ink,700)}${description}<text x="${w-20}" y="${mobile?80:49}" text-anchor="end" font-family="${font}" font-size="16" font-weight="600" fill="${c.accent}">${p.cta} ↗</text>`;
 return write(`project-${p.id}-${mobile?'mobile-':''}${theme}`,`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img"><title>${esc(p.title+' · '+p.desc)}</title>${body}</svg>\n`);
}
const practices=[{id:'quality',title:'Quality & Reliability',label:'BUSINESS / SYSTEMS',lines:['分布式与国际化系统的质量保障','围绕幂等、补偿和对账识别资损风险'],tags:['Risk','Reliability','Systems'],cta:'Explore Business',href:'https://hankhuang.top/#business',desc:'业务链路与资损防控'}, {id:'teams',title:'Teams & Growth',label:'MANAGEMENT / ENABLEMENT',lines:['质量体系、流程治理与人才培养','用能力雷达和实践规范支持团队成长'],tags:['Quality','Teams','Growth'],cta:'Explore Management',href:'https://hankhuang.top/#management',desc:'质量体系与团队建设'}];
// Brand SVGs are vendored; generation and GitHub rendering need no external requests.
const brands={
 Selenium:['selenium','#43B02A'],Pytest:['pytest','#009FE3'],Jenkins:['jenkins','#D24939'],
 JMeter:['apachejmeter','#D22128'],Locust:['locust','#629C4D'],Playwright:['playwright'],Appium:['appium','#EE376D'],Docker:['docker','#2496ED'],Kubernetes:['kubernetes','#326CE5'],
 MCP:['modelcontextprotocol'],Python:['python','#3776AB'],Java:['java'],Go:['go','#00ADD8'],Linux:['linux'],MySQL:['mysql','#4479A1'],Redis:['redis','#FF4438'],Git:['git','#F05032'],
 Kafka:['apachekafka'],Vue:['vuedotjs','#42B883'],React:['react','#149ECA'],Prometheus:['prometheus','#E6522C'],Grafana:['grafana','#F46800'],OpenTelemetry:['opentelemetry'],Elasticsearch:['elasticsearch','#00A4AB'],ClickHouse:['clickhouse','#B59B00']
};
const concepts={
 'API / UI':'<rect x="2" y="3" width="20" height="17" rx="3"/><path d="M2 8h20m-14 4-3 2 3 2m8-4 3 2-3 2m-3-5-2 6"/>',
 Performance:'<path d="M3 19a10 10 0 1 1 18 0M12 13l5-6M6 8l1 1m-3 4h2m12 0h2"/><circle cx="12" cy="14" r="2"/>',
 'Multi-Agent':'<circle cx="12" cy="5" r="3"/><circle cx="5" cy="18" r="3"/><circle cx="19" cy="18" r="3"/><path d="m10 8-3 7m7-7 3 7M8 18h8"/>',
 'Agent Harness':'<rect x="5" y="5" width="14" height="14" rx="3"/><path d="M9 1v4m6-4v4M9 19v4m6-4v4M1 9h4m-4 6h4m14-6h4m-4 6h4m-14-4 3 2-3 2m5 0h3"/>',
 RAG:'<ellipse cx="9" cy="5" rx="6" ry="3"/><path d="M3 5v12c0 3 12 3 12 0V5M3 11c3 3 9 3 12 0"/><circle cx="17" cy="15" r="4"/><path d="m20 18 3 3"/>',
 'Agent Eval':'<path d="M8 4H4v18h16V4h-4"/><rect x="8" y="2" width="8" height="4" rx="1"/><path d="m8 13 3 3 6-7"/>',
 'Context Management':'<rect x="3" y="2" width="14" height="16" rx="2"/><path d="M7 6h6M7 10h6M7 14h3m-3 8h12a2 2 0 0 0 2-2V6"/>',
 '微服务':'<rect x="1" y="2" width="8" height="7" rx="2"/><rect x="15" y="2" width="8" height="7" rx="2"/><rect x="8" y="16" width="8" height="7" rx="2"/><path d="M5 9v4h14V9m-7 4v3"/>',
 eBPF:'<path d="m12 2 9 5v10l-9 5-9-5V7Z"/><path d="m6 13 4-5v8l4-8v8l4-5"/>'
};
function brandIcon(slug,x,y,size,color){
 const source=fs.readFileSync(path.join(assets,'tool-icons',slug+'.svg'),'utf8');
 const viewBox=source.match(/viewBox="([^"]+)"/)[1];
 const body=source.slice(source.indexOf('>')+1,source.lastIndexOf('</svg>')).replace(/<title>[\s\S]*?<\/title>/g,'');
 return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="${viewBox}" fill="${color||'currentColor'}">${body}</svg>`;
}
function toolIcon(label,c){const brand=brands[label];return brand?`<g color="${c.ink}">${brandIcon(brand[0],11,9,20,brand[1]||c.ink)}</g>`:`<g transform="translate(10 8)" fill="none" stroke="${c.accent}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${concepts[label]}</g>`;}
const toolId=label=>label==='微服务'?'microservices':label.toLowerCase().replace(/[^a-z]+/g,'-');
const toolWidth=label=>Math.ceil([...label].reduce((n,ch)=>n+(/[\u3400-\u9fff]/.test(ch)?13:7.4),0)+51);
const groups=[
 ['Quality engineering',['Selenium','Pytest','Jenkins','JMeter','Locust','Playwright','Appium','Docker','Kubernetes','API / UI','Performance']],
 ['AI / Agent',['MCP','Multi-Agent','Agent Harness','RAG','Agent Eval','Context Management']],
 ['Languages & systems',['Python','Java','Go','Linux','MySQL','Redis','Git','微服务','Kafka','Vue','React']],
 ['Observability · 可观测',['Prometheus','Grafana','OpenTelemetry','eBPF','Elasticsearch','ClickHouse']]
];
for(const theme of ['light','dark']){
 for(const mobile of [false,true]){header(theme,mobile);for(const p of [...projects,...practices])card(p,theme,mobile);}
 const c=themes[theme];
 for(const label of groups.flatMap(g=>g[1])){const w=toolWidth(label);write(`tool-${toolId(label)}-${theme}`,`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="44" viewBox="0 0 ${w} 44" role="img"><title>${esc(label)}</title>${rect(.5,.5,w-1,37,10,c.bg,c.line)}${toolIcon(label,c)}${text(label,40,24,12,c.text,500)}</svg>\n`);}
}
for(const theme of ['light','dark'])for(const mobile of [false,true]){
 const base=`profile-header-${mobile?'mobile-':''}${theme}`;
 const source=fs.readFileSync(path.join(root,files[base]),'utf8');
 const gif=await animateBanner(source,themes[theme],mobile);
 write(base+'-animated',gif,'gif');
 console.log(`Animated ${base}: ${(gif.length/1024).toFixed(0)} KiB`);
}
function bannerPicture(){
 const variants=[['(max-width: 767px) and (prefers-color-scheme: dark)','mobile-dark'],['(max-width: 767px)','mobile-light'],['(prefers-color-scheme: dark)','dark']];
 const reduced=[...variants,['','light']].map(([media,key])=>`  <source media="(prefers-reduced-motion: reduce)${media?' and '+media:''}" srcset="${files['profile-header-'+key]}" />`);
 const animated=variants.map(([media,key])=>`  <source media="${media}" srcset="${files['profile-header-'+key+'-animated']}" />`);
 return `<picture>\n${[...reduced,...animated].join('\n')}\n  <img width="100%" src="${files['profile-header-light-animated']}" alt="Hank Huang / GreyHy · 质量工程、自动化与 AI Agent · terminal 动态介绍" />\n</picture>`;
}
function picture(base,alt,width='100%',mobile=true){const breakpoint=base.startsWith('project-')&&!/^project-(quality|teams)$/.test(base)?767:1100;return `<picture>\n${mobile?`  <source media="(max-width: ${breakpoint}px) and (prefers-color-scheme: dark)" srcset="${files[base+'-mobile-dark']}" />\n  <source media="(max-width: ${breakpoint}px)" srcset="${files[base+'-mobile-light']}" />\n`:''}  <source media="(prefers-color-scheme: dark)" srcset="${files[base+'-dark']}" />\n  <img width="${width}" src="${files[base+'-light']}" alt="${esc(alt)}" />\n</picture>`;}
function linkedCard(p){return `<a href="${p.href}">${picture('project-'+p.id,p.title+' · '+p.desc,projectById.has(p.id)?'100%':'400')}</a>`;}
const readme=`<!-- Generated by node scripts/generate-profile.mjs. Edit content in that script, then regenerate. -->
${bannerPicture()}

<p align="center">
  <a href="https://hankhuang.top">Blog</a> ·
  <a href="https://docs.hankhuang.top">Docs</a> ·
  <a href="https://hankhuang.top/analytics/overview/">Observability</a> ·
  <a href="https://hankhuang.top/?ask=1">Agent</a>
</p>

**Hank Huang / GreyHy** · 深圳<br />
Shopee 测试开发工程师，曾任星环科技自动化测试工程师。<br />
湘潭大学软件工程专业，获评优秀毕业生。

## Projects · 项目实践

### ${featuredProject.title} · 评测与回归

从多轮会话和工具调用的 Trace 提取样本，经评估器打分，把 Bad Case 纳入回归集，对比基线与候选版本。

[**项目演示 ↗**](${featuredProject.href}) · [**架构文档 ↗**](${featuredProject.docs})

${projectGroups.map(group=>`### ${group.title}\n\n${group.ids.map(id=>`<p>\n${linkedCard(projectById.get(id))}\n</p>`).join('\n')}`).join('\n\n')}

### Open Source · 开源贡献

向 vLLM Ascend 提交了投机解码 Nightly 报告改进与 CPU 回归测试。[vLLM Ascend #26150（待合入）](https://github.com/vllm-project/vllm-ascend/pull/26150)

## Practice · 业务与团队

<p>
${practices.map(linkedCard).join('\n')}
</p>

从业务链路的风险识别、幂等与补偿校验，到质量规范和团队能力建设。

<details>
  <summary><b>Toolkit · 常用工具与技术方向</b></summary>

${groups.map(([title,tools])=>`**${title}**\n\n<p>\n${tools.map(label=>picture('tool-'+toolId(label),label,String(toolWidth(label)),false)).join('\n')}\n</p>`).join('\n\n')}

</details>

## Notes · 写作与思考

- 测试平台、自动化与 AI / Agent 项目的实现方法。[工程文档](https://docs.hankhuang.top)
- 关于工程实践、职业选择与 AI Agent 的思考。[Thinking And Talk](https://hankhuang.top/#thinking)

<details>
  <summary><b>GitHub 活动与语言统计</b></summary>
  <br />
  <img width="100%" src="./github-metrics.svg" alt="GreyHy 的 GitHub 活动与语言统计，由仓库现有 Metrics 工作流更新" />
</details>

---

<p align="center">
  <sub>欢迎交流工程实践与项目合作 · <a href="mailto:hank.huang.it@gmail.com">hank.huang.it@gmail.com</a></sub>
</p>
`;
fs.writeFileSync(path.join(root,'README.md'),readme);
// Remove only stale assets generated by this script, preserving existing repository assets.
const used=new Set(Object.values(files).map(f=>path.basename(f)));
for(const name of fs.readdirSync(assets))if(/^(profile-header-|profile-status-|project-(group-test-infra|group-ai-agents|repo-fetcher|agentops|agent-review|automation|tcm|ai-cases|api-ui|quality|teams)-|tool-).*-[a-f0-9]{10}\.(?:svg|gif)$/.test(name)&&!used.has(name))fs.unlinkSync(path.join(assets,name));
console.log(`Generated README and ${used.size} theme-aware assets (SVG + GIF).`);
