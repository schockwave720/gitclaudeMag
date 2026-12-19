"""picbook index.html → 걸림 편집국 studio.html
사용: python3 scripts/make_studio.py ../picbook/index.html studio.html
picbook이 업데이트되면 이걸 다시 돌린다 (손으로 병합하지 말 것)."""
import sys,re,os
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read()
def rep(a,b,count=1):
    global s
    n=s.count(a)
    if os.environ.get('DRY'):
        if n<1 or (count==1 and n!=1): print('MISS' if n<1 else 'MULTI',n,repr(a[:140]))
        if n<1: return
    else:
        assert n>=1,('missing',a[:80])
        if count==1: assert n==1,('multi',n,a[:80])
    s=s.replace(a,b) if count!=1 else s.replace(a,b,1)
rep('<title>그림책제조기 v1218 | PicBook Maker</title>','<title>걸림 편집국 | GEOLLIM Studio</title>\n<meta name="robots" content="noindex, nofollow">\n<meta name="rating" content="adult">')
rep('<h1>📖 그림책<span>제조기</span> <span style="font-size:11px;color:var(--dim);font-weight:400">v1218 · 🎞️ 만화 콘티</span></h1>',
    '<h1>✒️ 걸림 <span>편집국</span> <span style="font-size:11px;color:var(--dim);font-weight:400">GEOLLIM Studio · picbook v1218 엔진 · 🔒 키 금고 공유</span></h1>')
rep('<p class="sub">씨앗 한 톨(단어·주제·사진) → 큐레이터가 해석·논평·영문 프롬프트 집필 → 화가(이미지 모델)가 그린다 → 클릭 한 번으로 Google Drive</p>',
    '<p class="sub">기획 씨앗 → 큐레이터(텍스트 AI)가 한 호 전체를 딴지·디씨풍으로 집필 + 화보 프롬프트 → 화가들이 표지 3종·룩북·화보를 찍는다 → 📖 가제본 · 📦 ZIP · 🚀 GitHub &nbsp;|&nbsp; <a href="index.html" style="color:var(--accent)">← 잡지로</a></p>')
# GitHub 토큰 칸
rep("  {id:'elevenlabs',label:'🔊 ElevenLabs (논평 읽어주기)',placeholder:'sk_...'},",
    "  {id:'elevenlabs',label:'🔊 ElevenLabs (논평 읽어주기)',placeholder:'sk_...'},\n  {id:'github',label:'🐙 GitHub (걸림 편집국 🚀 직행 · contents:write 토큰)',placeholder:'github_pat_...'},\n  {id:'venice',label:'🎭 Venice.ai (무검열 화가 · Lustify·Flux Uncensored)',placeholder:'키'},")
# 큐레이터 프롬프트 → 잡지 편집장 프롬프트, 토큰·시간 넉넉히
rep('const sys=buildCuratorPrompt();','const sys=buildMagPrompt();')
rep("max_tokens:4000,system:sys","max_tokens:16000,system:sys")
rep("else body.max_tokens=4000;","else body.max_tokens=16000;")
a=s.index('async function callCurator');b=s.index('function repairJSON')
seg=s[a:b].replace('max_tokens=8000','max_tokens=16000').replace('max_completion_tokens=8000','max_completion_tokens=16000')
s=s[:a]+seg+s[b:]
rep("const TIMEOUT={text:90000,image:150000};","const TIMEOUT={text:300000,image:150000};")
# runAll 연결
rep("    const ori=oriSel==='auto'?plan.orientation:oriSel;\n","    const ori=oriSel==='auto'?plan.orientation:oriSel;\n    window.GM_MK=magBegin(plan,model,prov,gal);\n")
rep("genImage(eng,scene,ori,ctx.signal).then(url=>{","genImage(eng,scene,magOri(scene,ori),ctx.signal).then(url=>{")
rep("mountImage(slot,url,{eng,scene,ori,title,fname,label:engLabel(eng)+(ctx.count>1?' #'+(k+1):'')});",
    "mountImage(slot,url,{eng,scene,ori:magOri(scene,ori),title,fname,label:engLabel(eng)+(ctx.count>1?' #'+(k+1):'')});magImg(window.GM_MK,scene,url,slot);")
rep("const title=(plan.title||'무제')+(plan.scenes.length>1?` — ${si+1}/${plan.scenes.length} ${scene.scene_ko||''}`:'');",
    "const title=(plan.title||'무제')+` — ${scene.slot||si+1} ${scene.scene_ko||''}`;")
rep("{const say=si===0&&plan.commentary?plan.commentary:scene.scene_ko;","{const say=scene.scene_ko;")
# 연작 카드 숨김 (잡지는 슬롯이 장면 수를 정한다)
rep('<div class="card">\n  <div class="card-hdr"><span class="card-title">📚 연작 모드</span>','<div class="card" style="display:none">\n  <div class="card-hdr"><span class="card-title">📚 연작 모드</span>')
# 잡지 전용 UI를 맨 위에, picbook 화면은 '엔진실'로 접어 둔다
UI=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'studio-ui.html'),encoding='utf-8').read()
rep('<body>\n<div class="wrap">','<body>\n'+UI+'\n<div id="engineRoom" class="engine-room" hidden>\n<div class="wrap">')
rep('<div class="toast" id="toast"></div>','</div><!-- /engineRoom -->\n<div class="toast" id="toast"></div>')
rep('</head>','<link rel="stylesheet" href="assets/studio.css?v=20261219c">\n<link rel="stylesheet" href="assets/textfit.css?v=20261219c">\n</head>')
rep('''<textarea class="seed" id="seed" placeholder="주제, 단어, 시 한 줄, 장면 묘사… 아무거나.''','''<textarea class="seed" id="seed" placeholder="이번 호 기획 씨앗 — 테마 한 줄이면 된다.''')
s=re.sub(r'예\) 비 오는 날 척추 수술실[^"]*"','예) 장마 특집: 젖은 실크와 우산 아래의 선 / 한복×란제리 2탄: 배자와 가터 / 오피스룩 특집: 단추 아홉 개의 밤"',s,count=1)
rep('🖼️ 제조 시작','📰 이번 호 찍기',count=0)
# 노골 기본값 대신 암시
rep('<label class="opt sel"><input type="radio" name="heat" value="soft" checked> 🧼 순화','<label class="opt"><input type="radio" name="heat" value="soft"> 🧼 순화')
rep('<label class="opt"><input type="radio" name="heat" value="imply"> 🌫️ 암시','<label class="opt sel"><input type="radio" name="heat" value="imply" checked> 🌫️ 암시')
rep("hdr['X-Title']='PicBook Maker';","hdr['X-Title']='Geollim Studio';")

# ── 추가 화가: RunPod Z-Image · Poe · Gemini 3.1 Flash Image + 🔞 노골 라우팅 가드 ──
rep("  {id:'runpod',label:'🏃 RunPod (보관만 · ComfyUI 팟 미연결)',placeholder:'rpa_...'},","  {id:'runpod',label:'🏃 RunPod (서버리스 Z-Image · 성인 가능)',placeholder:'rpa_...'},\n  {id:'poe',label:'🅿️ Poe (화가 · FLUX 2·Seedream·Ideogram 등)',placeholder:'키'},")
rep("async function genImage(eng,scene,ori,signal){\n  const o=ORI[ori]||ORI.landscape;","async function genImage(eng,scene,ori,signal){\n  if(typeof gmBare==='function'&&gmBare()&&!gmAdultOk(eng))throw new Error('🔞 노골은 NovelAI·RunPod만 — 이 화가는 건너뜀');\n  const o=ORI[ori]||ORI.landscape;")
rep("    case 'nai45': return genNAI(scene,'nai-diffusion-4-5-full',o.nai,signal);",
"    case 'nai45': return genNAI(scene,'nai-diffusion-4-5-full',o.nai,signal);\n    case 'rpzimage': return genRunpodZImage(scene,ori,signal);\n    case 'rpsemireal': case 'rpprimelust': case 'rpyogi': case 'rpdirtymoss': return genRunpodVol(eng,scene,ori,signal);\n    case 'nai45c': return genNAI(scene,'nai-diffusion-4-5-curated',o.nai,signal);\n    case 'gemflash': return genGemini(scene.prompt_natural,'gemini-3.1-flash-image',o.gemini,signal);\n    case 'poeflux2': return genPoe(scene,'flux-2-pro',signal);\n    case 'poeseedream': return genPoe(scene,'seedream-5.0-pro',signal);\n    case 'poeideogram': return genPoe(scene,'ideogram-v3',signal);\n    case 'poeqwen': return genPoe(scene,'qwen-image-2-pro',signal);\n    case 'poeflux2max': return genPoe(scene,'flux-2-max',signal);\n    case 'poeflux2flash': return genPoe(scene,'flux-2-flash',signal);\n    case 'poekontext': return genPoe(scene,'flux-kontext-pro',signal);\n    case 'poenano2': return genPoe(scene,'nano-banana-2',signal);")
rep('<div id="customEngWrap"></div>',
'<div style="font-size:9px;font-weight:600;color:var(--dim);margin:4px 0 2px">🏃 RunPod · 🅿️ Poe · 💎 추가</div>\n    <div class="optgrid">\n      <label class="opt"><input type="checkbox" name="imgEng" value="rpzimage"> RunPod Z-Image Turbo (싸고 성인 가능)</label>\n      <label class="opt"><input type="checkbox" name="imgEng" value="rpsemireal"> RunPod SemiRealMM v5 (반실사·성인 가능)</label>\n      <label class="opt"><input type="checkbox" name="imgEng" value="rpprimelust"> RunPod PrimeLust MOSS (실사 화보·성인 가능)</label>\n      <label class="opt"><input type="checkbox" name="imgEng" value="rpyogi"> RunPod Yogi MOSS v2 (실사·성인 가능)</label>\n      <label class="opt"><input type="checkbox" name="imgEng" value="rpdirtymoss"> RunPod Dirty-Moss V2 (사진풍·성인 가능)</label>\n      <label class="opt"><input type="checkbox" name="imgEng" value="gemflash"> Gemini 3.1 Flash Image</label>\n      <label class="opt"><input type="checkbox" name="imgEng" value="poeflux2"> Poe FLUX 2 Pro</label>\n      <label class="opt"><input type="checkbox" name="imgEng" value="poeseedream"> Poe Seedream 5.0 Pro</label>\n      <label class="opt"><input type="checkbox" name="imgEng" value="poeideogram"> Poe Ideogram v3</label>\n      <label class="opt"><input type="checkbox" name="imgEng" value="poeqwen"> Poe Qwen Image 2 Pro</label>\n      <label class="opt"><input type="checkbox" name="imgEng" value="poeflux2max"> Poe FLUX 2 Max</label>\n      <label class="opt"><input type="checkbox" name="imgEng" value="poeflux2flash"> Poe FLUX 2 Flash (빠름)</label>\n      <label class="opt"><input type="checkbox" name="imgEng" value="poekontext"> Poe FLUX Kontext Pro</label>\n      <label class="opt"><input type="checkbox" name="imgEng" value="poenano2"> Poe Nano Banana 2</label>\n      <label class="opt"><input type="checkbox" name="imgEng" value="webpaint"> 🌐 웹 화가 (ChatGPT·Gemini·Grok·Meta 구독 · API 0원 · 손으로 붙여넣기)</label>\n    </div>\n    <div id="customEngWrap"></div>')
rep("const IMG_LABELS={","const IMG_LABELS={rpzimage:'RunPod Z-Image Turbo',rpsemireal:'RunPod SemiRealMM v5',rpprimelust:'RunPod PrimeLust MOSS',rpyogi:'RunPod Yogi MOSS v2',rpdirtymoss:'RunPod Dirty-Moss V2',nai45c:'NovelAI V4.5 Curated',gemflash:'Gemini 3.1 Flash Image',poeflux2:'Poe FLUX 2 Pro',poeseedream:'Poe Seedream 5.0 Pro',poeideogram:'Poe Ideogram v3',poeqwen:'Poe Qwen Image 2 Pro',poeflux2max:'Poe FLUX 2 Max',poeflux2flash:'Poe FLUX 2 Flash',poekontext:'Poe FLUX Kontext Pro',poenano2:'Poe Nano Banana 2',webpaint:'🌐 웹 화가 (구독)',")
rep("const LEDGER_TITLE=[","const LEDGER_TITLE=[[/\\bpoe\\b/i,'poe'],[/venice/i,'venice'],")

# 📎 재료: 편집장에게 올린 그림 여러 장을 모두 보여 준다
rep("const useImg=refImage&&(modelInfo.vision||prov.vision);","const REFS=(typeof gmRefList==='function'?gmRefList():(refImage?[refImage]:[]));const useImg=REFS.length&&(modelInfo.vision||prov.vision);")
rep("${refImage&&!useImg?","${REFS.length&&!useImg?")
rep("if(useImg)content.push({type:'image',source:{type:'base64',media_type:refImage.mimeType,data:refImage.base64}});","if(useImg)REFS.forEach(R=>content.push({type:'image',source:{type:'base64',media_type:R.mimeType,data:R.base64}}));")
rep("if(useImg)parts.push({inline_data:{mime_type:refImage.mimeType,data:refImage.base64}});","if(useImg)REFS.forEach(R=>parts.push({inline_data:{mime_type:R.mimeType,data:R.base64}}));")
rep("if(useImg)messages.push({role:'user',content:[{type:'image_url',image_url:{url:`data:${refImage.mimeType};base64,${refImage.base64}`,detail:'high'}},{type:'text',text:userMsg}]});","if(useImg)messages.push({role:'user',content:[...REFS.map(R=>({type:'image_url',image_url:{url:`data:${R.mimeType};base64,${R.base64}`,detail:'high'}})),{type:'text',text:userMsg}]});")

# Civitai 모델 번호 → AIR: 성인 모델은 비로그인 조회에 안 잡힌다 → 키 실어 조회, air 필드 없으면 버전으로 조립
rep("const [mid,vid]=air.split('@');const mr=await fetchWithTimeout(vid?`https://civitai.com/api/v1/model-versions/${vid}`:`https://civitai.com/api/v1/models/${mid}`,{},20000,signal);const md=await mr.json();\n      const ver=vid?md:(md.modelVersions||[])[0];air=ver?.air;if(!air)throw new Error('Civitai: 이 모델의 AIR 주소를 못 찾았다');",
"const [mid,vid]=air.split('@');const CH={headers:{Authorization:'Bearer '+key}};let md={};\n      try{const mr=await fetchWithTimeout(vid?`https://civitai.com/api/v1/model-versions/${vid}`:`https://civitai.com/api/v1/models/${mid}?nsfw=true`,CH,20000,signal);md=await mr.json();}catch(e){if(signal?.aborted)throw e;}\n      const ver=vid?md:(md.modelVersions||[])[0];air=ver?.air||gmCivAir(mid,ver,x);if(!air)throw new Error('Civitai: 모델 '+mid+' 조회 실패'+(md.error?' ('+(md.error.message||md.error)+')':'')+' — Civitai 키 확인, 또는 모델 페이지 링크(…@버전번호)로 다시 붙여라');")

# 🔗 Civitai 링크 화가: LoRA 얹기 · 트리거 단어 · Flux 바탕
rep("const prompt=(x.dialect==='tags'?scene.prompt_tags:scene.prompt_natural)||scene.prompt_natural||scene.prompt_tags,neg=scene.negative||'';",
"const prompt=(x.trigger?x.trigger+', ':'')+((x.dialect==='tags'?scene.prompt_tags:scene.prompt_natural)||scene.prompt_natural||scene.prompt_tags),neg=scene.negative||'';")
rep("...(mdl?{model:mdl}:{}),","...(mdl?{model:mdl}:{}),...(x.loras?{loras:x.loras}:{}),")
rep("input:{engine:'sdcpp',ecosystem:eco,operation:'createImage',model:air,prompt:prompt.slice(0,3000),negativePrompt:neg||'worst quality, low quality, blurry',width:w,height:h,cfgScale:6,steps:28}",
"input:{engine:'sdcpp',ecosystem:eco,operation:'createImage',...(eco==='flux1'?{diffuserModel:air,prompt:prompt.slice(0,1000),cfgScale:3.5}:{model:air,prompt:prompt.slice(0,3000),cfgScale:6}),negativePrompt:neg||'worst quality, low quality, blurry',width:w,height:h,steps:28,...(x.loras?{loras:x.loras}:{})}")

# NovelAI V4.5 Curated
rep('<label class="opt"><input type="checkbox" name="imgEng" value="nai45"> NovelAI V4.5 Full (옛맛)</label>','<label class="opt"><input type="checkbox" name="imgEng" value="nai45"> NovelAI V4.5 Full (옛맛)</label>\n      <label class="opt"><input type="checkbox" name="imgEng" value="nai45c"> NovelAI V4.5 Curated (옛맛·얌전)</label>')
rep('</body>','<script src="assets/textfit.js?v=20261219c"></script>\n<script src="assets/runpod-workflows.js?v=20261219c"></script>\n<script src="assets/studio-engines.js?v=20261219c"></script>\n<script src="assets/studio-mag.js?v=20261219c"></script>\n<script src="assets/studio-ui.js?v=20261219c"></script>\n<script src="assets/studio-mat.js?v=20261219c"></script>\n<script src="assets/studio-web.js?v=20261219c"></script>\n<script src="assets/studio-link.js?v=20261219c"></script>\n</body>')
open(dst,'w',encoding='utf-8').write(s)
print('ok',len(s))
