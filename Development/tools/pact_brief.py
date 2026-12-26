"""Архив для ChatGPT: python Development/tools/pact_brief.py [папка игры]
Собирает Releases/PACT-dlya-ChatGPT.zip: тексты из docs/chatgpt, код мода без картинок, таблицы карты и списки слов игры."""
import re,os,sys,glob,json,struct,zlib,csv,io,zipfile,collections,subprocess
sys.stdout.reconfigure(encoding='utf-8')
ROOT=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'))
MOD=os.path.join(ROOT,'Development','campaign-user','mod','pact_nations')
GAME=sys.argv[1] if len(sys.argv)>1 else r'D:\SteamLibrary\steamapps\common\Hearts of Iron IV'
BALANCE=sys.argv[2] if len(sys.argv)>2 else ''
rd=lambda p:open(p,encoding='utf-8-sig',errors='replace').read()
g=lambda pat:glob.glob(pat,recursive=True)
out={}                      # путь в архиве -> байты
def put(name,data): out[name]=data.encode('utf-8') if isinstance(data,str) else data
def table(rows):
    f=io.StringIO();csv.writer(f,lineterminator='\n').writerows(rows);return '\ufeff'+f.getvalue()

loc={}
for p in g(MOD+'/localisation/russian/**/*.yml'): loc.update(re.findall(r'^\s*([\w.\-]+):\d*\s*"(.*)"\s*$',rd(p),re.M))
clean=lambda s:s.replace('\\n','\n').replace('\\"','"')

# ===== Разбор кода: кусок между скобками как есть =====
def blocks(s,key):
    """Все блоки key = { ... } верхнего уровня строки s"""
    r=[];depth=0;i=0
    pat=re.compile(r'"(?:[^"\\]|\\.)*"|#[^\n]*|[{}]|(?<![\w.])'+key+r'\s*=\s*\{')
    start=None
    while (m:=pat.search(s,i)):
        t=m[0];i=m.end()
        if t[0] in '"#': continue
        if t=='}':
            depth-=1
            if depth==0 and start is not None: r.append((name,s[start:m.start()]));start=None
        else:
            if depth==0 and t!='{': start=m.end();name=t.split('=')[0].strip()
            depth+=1
    return r
one=lambda s,k:next((re.sub(r'\s+',' ',b).strip() for _,b in blocks(s,k)),'')
def val(s,k):
    d=0
    for m in re.finditer(r'"(?:[^"\\]|\\.)*"|[{}]|(?<![\w.])'+k+r'\s*=\s*("[^"]*"|[^\s{}]+)',s):
        if m[0]=='{': d+=1
        elif m[0]=='}': d-=1
        elif m[0][0]!='"' and d==0: return m[1].strip('"')
    return ''
flat=lambda s:re.sub(r'\s+',' ',re.sub(r'#[^\n]*','',s)).strip()

def country(tag):
    """Готовая страна в том же виде, в каком ждём ответ"""
    t=tag.lower();f=blocks(rd(f'{MOD}/common/national_focus/pact_{t}.txt'),'focus_tree')[0][1];r={'country':tag,'focuses':[],'events':[],'ideas':[],'decisions':[],'scripted_effects':[]}
    for _,b in blocks(f,'focus'):
        b=re.sub(r'#[^\n]*','',b);i=val(b,'id')
        r['focuses'].append({'id':i,'name':loc.get(i,''),'desc':clean(loc.get(i+'_desc','')),'icon':val(b,'icon'),'x':int(val(b,'x')),'y':int(val(b,'y')),'days':round(float(val(b,'cost'))*7),
          'requires':[re.findall(r'focus\s*=\s*(\w+)',q) for _,q in blocks(b,'prerequisite')],'exclusive':[x for _,q in blocks(b,'mutually_exclusive') for x in re.findall(r'focus\s*=\s*(\w+)',q)],
          'available':one(b,'available'),'reward':one(b,'completion_reward'),'ai':val(one(b,'ai_will_do'),'factor')})
    for _,b in blocks(rd(f'{MOD}/events/pact_story_{t}.txt'),'(?:country_event|news_event)'):
        i=val(b,'id')
        if val(b,'hidden')=='yes': r['events'].append({'id':i,'hidden':True,'effect':one(b,'immediate') or one(b,'option')});continue
        ds=[{'condition':one(d,'trigger'),'text':clean(loc.get(val(d,'text'),''))} for _,d in blocks(b,'desc')]
        r['events'].append({'id':i,'title':loc.get(val(b,'title'),''),'text':ds or clean(loc.get(val(b,'desc'),'')),'picture':val(b,'picture'),'timeout_days':int(val(b,'timeout_days') or 0),
          'options':[{'text':clean(loc.get(val(o,'name'),'')),'condition':one(o,'trigger'),'ai':val(one(o,'ai_chance'),'factor'),
            'effect':flat(re.sub(r'(?s)^\s*name\s*=\s*\S+','',re.sub(r'ai_chance\s*=\s*\{[^{}]*\}','',o)))} for _,o in blocks(b,'option')]})
    for _,b in blocks(rd(f'{MOD}/common/ideas/pact_story_{t}.txt'),'ideas'):
        for slot,c in blocks(b,r'\w+'):
            for i,x in blocks(c,r'\w+'): r['ideas'].append({'id':i,'name':loc.get(i,''),'desc':clean(loc.get(i+'_desc','')),'picture':val(x,'picture'),'modifier':one(x,'modifier')})
    for cat,c in blocks(rd(f'{MOD}/common/decisions/pact_story_{t}.txt'),r'\w+'):
        for i,x in blocks(c,r'\w+'): r['decisions'].append({'id':i,'name':loc.get(i,''),'desc':clean(loc.get(i+'_desc','')),'code':flat(x)})
    for i,x in blocks(rd(f'{MOD}/common/scripted_effects/pact_story_{t}.txt'),r'\w+'): r['scripted_effects'].append({'id':i,'code':flat(x)})
    return r

def old_tree(t):
    f=blocks(rd(f'{MOD}/common/national_focus/pact_{t}.txt'),'focus_tree')[0][1];r=[]
    for _,b in blocks(f,'focus'):
        i=val(b,'id');r.append(f"### {loc.get(i,i)}\n`{i}`, {round(float(val(b,'cost'))*7)} дней\n\n{clean(loc.get(i+'_desc',''))}\n\nСейчас даёт: `{one(b,'completion_reward')}`\n")
    return r

# ===== Карта =====
D={}
for l in open(MOD+'/map/definition.csv',encoding='latin1'):
    a=l.strip().split(';')
    if len(a)>5 and a[0].isdigit(): D[int(a[0])]=a
S={};P={}
for p in g(MOD+'/history/states/*.txt'):
    s=rd(p);i=int(val(blocks(s,'state')[0][1],'id'));ps=[int(x) for x in one(blocks(s,'state')[0][1],'provinces').split()]
    S[i]={'own':re.search(r'owner\s*=\s*(\w+)',s)[1],'prov':ps,'s':s};P.update((x,i) for x in ps)
b=open(MOD+'/map/provinces.bmp','rb').read();off,w,h=struct.unpack_from('<I',b,10)[0],*struct.unpack_from('<ii',b,18);row=(w*3+3)//4*4
col={bytes((int(p[3]),int(p[2]),int(p[1]))):P.get(i,0) for i,p in D.items()}
near=collections.defaultdict(set);cen=collections.defaultdict(lambda:[0,0,0]);prev=None;H=abs(h)
RGB={'QIM':(150,60,90),'QDV':(70,120,190),'QDN':(60,70,95),'QAD':(180,45,45),'QMD':(90,150,215),'QZK':(130,170,150),'QMK':(200,150,60),'QAR':(215,190,90),'QRS':(120,100,160),'QNR':(190,125,80),'QOT':(60,60,60),'QAB':(230,90,90),'QTS':(110,170,90),'QNS':(160,200,120),'QLP':(230,160,190)}
STEP=4;img=[]
own_rgb={i:bytes(RGB[v['own']]) for i,v in S.items()};own_rgb[0]=bytes((205,220,232))
for y in range(0,H,STEP//2):
    yy=H-1-y if h>0 else y;r=b[off+yy*row:off+yy*row+w*3];line=[col.get(r[x:x+3],0) for x in range(0,w*3,3*STEP//2)]
    for x,i in enumerate(line):
        if i: c=cen[i];c[0]+=x*STEP//2;c[1]+=y;c[2]+=1
        if x and line[x-1]!=i: near[i].add(line[x-1]);near[line[x-1]].add(i)
        if prev and prev[x]!=i: near[i].add(prev[x]);near[prev[x]].add(i)
    if y%STEP==0: img.append(b'\0'+b''.join(bytes(int(c*.72) for c in own_rgb[i]) if i and (line[min(x+1,len(line)-1)]!=i or (prev and prev[x]!=i)) else own_rgb[i] for x,i in list(enumerate(line))[::2]))
    prev=line
W2=(len(img[0])-1)//3
chunk=lambda t,d:struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d))
png=b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',W2,len(img),8,2,0,0,0))+chunk(b'IDAT',zlib.compress(b''.join(img),6))+chunk(b'IEND',b'')
B=('industrial_complex','arms_factory','dockyard','infrastructure','naval_base','air_base')
rows=[['область','название','владелец','берег','фабрики','военные заводы','верфи','инфраструктура','порт','аэродром','категория','люди','победные очки','ресурсы','соседние области']]
fac=collections.defaultdict(collections.Counter)
for i in sorted(S):
    v=S[i];s=v['s'];n=lambda k:sum(int(x) for x in re.findall(r'\b'+k+r'\s*=\s*(\d+)',s));c=[n(k) for k in B]
    for k,x in zip(B,c): fac[v['own']][k]+=x
    fac[v['own']]['states']+=1
    res=re.search(r'resources\s*=\s*\{([^}]*)\}',s);coast=any(D[p][5]=='true' for p in v['prov'])
    rows.append([i,loc.get(f'PACT_STATE_{i}',''),v['own'],'да' if coast else 'нет',*c,(re.search(r'state_category\s*=\s*(\w+)',s) or ['',''])[1],(re.search(r'manpower\s*=\s*(\d+)',s) or ['',''])[1],
      ' '.join(x for x in re.findall(r'victory_points\s*=\s*\{\s*\d+\s+(\d+)',s)),' '.join(res[1].split()) if res else '',' '.join(map(str,sorted(near[i]-{0})))])
put('СПРАВКА/oblasti.csv',table(rows))
rows=[['тег','страна','правитель','столица','областей','фабрики','военные заводы','верфи','дивизий на старте','слотов исследований','соседи по суше','старая или новая']]
NEW={'QIM','QDN','QMD'}
for t in RGB:
    hs=rd(g(f'{MOD}/history/countries/{t} -*.txt')[0]);cap=val(hs,'capital')
    nb=sorted({S[j]['own'] for i in S if S[i]['own']==t for j in near[i]-{0}}-{t})
    rows.append([t,loc.get(t,''),loc.get(f'{t}_pact_ruler',''),f"{cap} {loc.get('PACT_STATE_'+cap,'')}",fac[t]['states'],fac[t]['industrial_complex'],fac[t]['arms_factory'],fac[t]['dockyard'],
      len(re.findall(r'\bdivision\s*=\s*\{',rd(f'{MOD}/history/units/{t}_test.txt'))),val(hs,'set_research_slots'),' '.join(nb),'переделана' if t in NEW else 'старое дерево'])
put('СПРАВКА/strany.csv',table(rows))

# ===== Списки слов игры =====
names=lambda f:sorted(set(re.findall(r'^\* \[(\w+)\]',rd(f'{GAME}/documentation/{f}_documentation.md'),re.M)))
mods=sorted(set(re.findall(r'^#+ (\w+)\s*$|^\* \[?(\w+)',rd(f'{GAME}/documentation/modifiers_documentation.md'),re.M)))
mods=sorted({a or c for a,c in mods}-{'Modifiers'})
put('СПРАВКА/effekty.txt','\n'.join(names('effects')));put('СПРАВКА/usloviya.txt','\n'.join(names('triggers')));put('СПРАВКА/modifikatory.txt','\n'.join(mods))
voc=set()
for d in('common','events'):
    for p in g(f'{GAME}/{d}/**/*.txt'): voc.update(re.findall(r'\b([a-z][a-z0-9_]*)(?=\s*[=<>])',rd(p)))
mine='\n'.join(rd(p) for p in g(MOD+'/common/**/*.txt')+g(MOD+'/events/*.txt'))
voc|=set(re.findall(r'\b([a-z][a-z0-9_]*)(?=\s*[=<>])',mine))
put('СПРАВКА/vse-slova.txt','\n'.join(sorted(voc|set(names('effects'))|set(names('triggers'))|set(mods))))
sp=set()
for r in(GAME,MOD):
    for p in g(r+'/interface/**/*.gfx')+g(r+'/dlc/*/interface/**/*.gfx')+g(r+'/integrated_dlc/*/interface/**/*.gfx'): sp.update(re.findall(r'name\s*=\s*"?(GFX_[\w.]+)',rd(p)))
pick=lambda rx:'\n'.join(sorted(x for x in sp if re.match(rx,x)))
put('СПРАВКА/ikonki-fokusov.txt',pick(r'GFX_(goal|focus)_(?!.*_shine)'));put('СПРАВКА/kartinki-sobytij.txt',pick(r'GFX_(report|news)_event'));put('СПРАВКА/ikonki-duhov.txt',pick(r'GFX_idea_'));put('СПРАВКА/ikonki-reshenij.txt',pick(r'GFX_decision_(?!category)'))

# ===== Баланс из партии, где все страны ведёт ИИ =====
if BALANCE:
    R=re.findall(r'PACT\| 1:00, 1 Января, (\d+)\|(Q\w\w)\|states=(\d+)\|parts=(\d+)\|civ=(\d+)\|mil=(\d+)\|div=(\d+)',rd(BALANCE))
    put('СПРАВКА/balans-ii.csv',table([['год, 1 января','тег','областей','частей лобби','фабрики','военные заводы','дивизии']]+[list(x) for x in R]))

# ===== Тексты, пример, код =====
for p in glob.glob(ROOT+'/docs/chatgpt/*'): put(os.path.basename(p),open(p,'rb').read())
ex=country('QMD');put('ПРИМЕР/madiyar.json',json.dumps(ex,ensure_ascii=False,indent=1))
put('СТАРОЕ/adam-starye-fokusy.md','# Адам: старое дерево, которое надо заменить\n\nБери отсюда шутки и темы, а не награды.\n\n'+'\n'.join(old_tree('qad')))
put('СТАРОЕ/david-starye-fokusy.md','# Давид: старое дерево, которое надо заменить\n\nБери отсюда шутки и темы, а не награды.\n\n'+'\n'.join(old_tree('qdv')))
put('СТАРОЕ/mir-v0.6.md','> Старое описание мира. Соседи Захара и Мадияра, числа и фокусы здесь устарели: верь таблицам из СПРАВКА.\n\n'+rd(glob.glob(ROOT+'/PACT OF PAVLODAR*.md')[0]).split('## Приложение. Все')[0])
put('ПЛАН.md',rd(ROOT+'/PACT-PLAN-2026-12-25.md'))
for d in('common','events','localisation/russian','history/countries','history/units','interface'):
    for p in g(f'{MOD}/{d}/**/*'):
        if p.endswith(('.txt','.yml','.gui','.gfx')): put('КОД/'+os.path.relpath(p,MOD).replace('\\','/'),open(p,'rb').read())
put('КОД/pact_check.py',rd(ROOT+'/Development/tools/pact_check.py'))
os.makedirs(ROOT+'/Releases',exist_ok=True)
raw=os.path.join(ROOT,'Releases','karta-raw.png');open(raw,'wb').write(png)
lab=[]
for t in RGB:
    cs=[cen[i] for i in S if S[i]['own']==t];n=sum(c[2] for c in cs);lab.append((loc[f'{t}_pact_ruler'].split('|')[0] if f'{t}_pact_ruler' in loc else t,t,sum(c[0] for c in cs)/n/STEP,sum(c[1] for c in cs)/n/STEP))
star=[(i,loc[f'PACT_STATE_{i}'],cen[i][0]/cen[i][2]/STEP,cen[i][1]/cen[i][2]/STEP) for i in(432,308,267,340,187)]
svg=f'<svg xmlns="http://www.w3.org/2000/svg" width="{W2}" height="{len(img)}" font-family="Arial" text-anchor="middle">'+''.join(f'<text x="{x:.0f}" y="{y:.0f}" font-size="20" font-weight="700" fill="#fff" stroke="#000" stroke-width="4" paint-order="stroke">{t}</text>' for _,t,x,y in lab)+''.join(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="6" fill="#ffd400" stroke="#000"/><text x="{x:.0f}" y="{y+20:.0f}" font-size="13" fill="#ffd400" stroke="#000" stroke-width="3" paint-order="stroke">{n} ({i})</text>' for i,n,x,y in star)+'</svg>'
js="const s=require('sharp'),f=require('fs');s(process.argv[1]).composite([{input:Buffer.from(f.readFileSync(0))}]).png({palette:true}).toFile(process.argv[2])"
fin=raw.replace('-raw','');subprocess.run(['node','-e',js,raw,fin],input=svg.encode(),cwd=ROOT+'/promo',check=True)
put('СПРАВКА/karta.png',open(fin,'rb').read());os.remove(raw);os.remove(fin)
z=os.path.join(ROOT,'Releases','PACT-dlya-ChatGPT.zip')
with zipfile.ZipFile(z,'w',zipfile.ZIP_DEFLATED) as f:
    for k in sorted(out): f.writestr(k,out[k])
with zipfile.ZipFile(z) as f: assert f.testzip() is None and len(f.namelist())==len(out)
print(z,f'{os.path.getsize(z)/1e6:.1f} МБ, файлов {len(out)}');print({k:len(ex[k]) for k in ex if k!='country'})
for k in sorted(out):
    if not k.startswith('КОД/'): print(f'{len(out[k])//1024:5} КБ {k}')
