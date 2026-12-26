"""Проверка ответа: python proverka.py adam.json   (запускать из распакованной папки архива)"""
import re,sys,json,csv,os,glob,functools
try: sys.stdout.reconfigure(encoding='utf-8')
except Exception: pass
H=os.path.dirname(os.path.abspath(__file__));rd=lambda p:open(p,encoding='utf-8-sig',errors='replace').read()
lines=lambda n:set(rd(os.path.join(H,'СПРАВКА',n)).split())
words=lines('vse-slova.txt');ficon=lines('ikonki-fokusov.txt');epic=lines('kartinki-sobytij.txt');iicon=lines('ikonki-duhov.txt');dicon=lines('ikonki-reshenij.txt');mods=lines('modifikatory.txt')
states={int(r[0]) for r in list(csv.reader(rd(os.path.join(H,'СПРАВКА','oblasti.csv')).splitlines()))[1:]}
code='\n'.join(rd(p) for p in glob.glob(os.path.join(H,'КОД','**','*.*'),recursive=True) if p.endswith(('.txt','.gfx')))
known=set(re.findall(r'\bpact_[\w.]*\w',code));gfx=set(re.findall(r'GFX_\w+',code))
d=json.load(open(sys.argv[1],encoding='utf-8-sig'));E=[];N=[]
F=d.get('focuses',[]);V=d.get('events',[]);I=d.get('ideas',[]);R=d.get('decisions',[]);X=d.get('scripted_effects',[])
mine={x['id'] for k in(F,V,I,R,X) for x in k};allp=known|mine
seen=set()
for x in [x for k in(F,V,I,R,X) for x in k]:
    if x['id'] in seen: E.append(f"{x['id']}: имя повторяется")
    seen.add(x['id'])
SC=re.compile(r'^(\d+|[A-Z]{3}|ROOT|FROM|PREV|THIS|[A-Z]+\.[A-Z.]+|OR|AND|NOT|OWNER|CONTROLLER|OVERLORD|CAPITAL|(event_target|var|global|sp|mio|token):?[\w.:]*|pact_[\w.]*)$')
def script(who,s,word=words):
    if not isinstance(s,str): E.append(f'{who}: код должен быть строкой');return
    q=re.sub(r'"[^"]*"','""',s)
    if q.count('{')!=q.count('}'): E.append(f'{who}: скобки не сходятся')
    for k in re.findall(r'([\w.:@^]+)\s*[=<>]',q):
        if not SC.match(k) and k not in word: E.append(f'{who}: игра не знает «{k}»')
        if k.isdigit() and int(k) not in states: E.append(f'{who}: нет области {k}')
    for k,v in re.findall(r'\b(add_state_claim|controls_state|owns_state|state|add_state_core|transfer_state)\s*=\s*(\d+)',q):
        if int(v) not in states: E.append(f'{who}: нет области {v}')
    for k,v in re.findall(r'\b(add_ideas|has_idea|remove_ideas|idea|country_event|news_event|has_completed_focus|unlock_decision_tooltip|activate_mission)\s*=\s*(pact_[\w.]*\w)',q):
        if v not in allp: E.append(f'{who}: {k} ссылается на {v}, такого нет')
    for v in re.findall(r'(?:country|news)_event\s*=\s*\{\s*id\s*=\s*([\w.]+)',q):
        if v not in allp: E.append(f'{who}: нет события {v}')
    for v in re.findall(r'\b(pact_\w+)\s*=\s*yes\b',q):
        if v not in allp: E.append(f'{who}: нет эффекта или условия {v}')
TR={'add_political_power','add_stability','add_war_support','army_experience','navy_experience','air_experience','add_timed_idea','add_manpower','add_command_power'}
def top(s):
    r=[];n=0
    for m in re.finditer(r'"[^"]*"|[{}]|([\w.:]+)\s*=',s):
        if m[0]=='{': n+=1
        elif m[0]=='}': n-=1
        elif m[1] and n==0: r.append(m[1])
    return set(r)
B={f['id']:f for f in F};grid={}
for f in F:
    i=f['id']
    for k in('name','desc','reward'):
        if not str(f.get(k,'')).strip(): E.append(f'{i}: пусто поле {k}')
    if f['icon'] not in ficon and f['icon'] not in gfx: E.append(f"{i}: нет картинки {f['icon']}")
    if len(f['name'])>45: N.append(f"{i}: длинное название, {len(f['name'])} знаков")
    if f['days']%7 or not 14<=f['days']<=70: N.append(f"{i}: срок {f['days']} дней, нужен 21–70 и кратный семи")
    xy=(f['x'],f['y'])
    for dx in(-1,0,1):
        if (xy[0]+dx,xy[1]) in grid: E.append(f"{i}: налезает на {grid[(xy[0]+dx,xy[1])]}")
    grid[xy]=i
    for g in f.get('requires',[]):
        for q in g:
            if q not in B: E.append(f'{i}: нет предшественника {q}')
            elif B[q]['y']>=f['y']: E.append(f'{i}: предшественник {q} стоит не выше')
    for q in f.get('exclusive',[]):
        if q not in B or i not in B[q].get('exclusive',[]): E.append(f'{i}: взаимоисключение с {q} одностороннее')
    script(i+' награда',f['reward']);script(i+' условие',f.get('available',''))
for e in V:
    i=e['id']
    if e.get('hidden'): script(i,e.get('effect',''));continue
    t=e['text'];t=[t] if isinstance(t,str) else [z['text'] for z in t]
    for z in t:
        if not 320<=len(z)<=780: E.append(f'{i}: текст {len(z)} знаков, нужно 350–700')
    if e['picture'] not in epic and e['picture'] not in gfx: E.append(f"{i}: нет картинки {e['picture']}")
    if e['timeout_days']<30: E.append(f'{i}: мало времени на ответ')
    if not e['options']: E.append(f'{i}: нет ответов')
    for n,o in enumerate(e['options']): script(f'{i} ответ {n+1}',o.get('effect',''));script(f'{i} ответ {n+1} условие',o.get('condition',''))
for x in I:
    if 'GFX_idea_'+x['picture'] not in iicon and 'GFX_idea_'+x['picture'] not in gfx: E.append(f"{x['id']}: нет картинки духа {x['picture']}")
    script(x['id'],x['modifier'],mods|words)
for x in R:
    script(x['id'],x['code']);m=re.match(r'.*?\bicon\s*=\s*(\w+)',x['code'])
    if m and 'GFX_decision_'+m[1] not in dicon and m[1] not in dicon and 'GFX_decision_'+m[1] not in gfx: E.append(f"{x['id']}: нет картинки решения {m[1]}")
for x in X: script(x['id'],x['code'])
if F:
    n=len(F);p=lambda c:sum(c(f) for f in F)*100/n;has=lambda *k:lambda f:any(re.search(r'\b'+w+r'\b',f['reward']) for w in k)
    a=p(has('add_timed_idea'));t=[f['id'] for f in F if top(f['reward']) and top(f['reward'])<=TR];c=p(has('add_ideas','swap_ideas'));u=p(lambda f:bool(f.get('available')))
    w=p(has('create_wargoal','add_state_claim','declare_war_on'));z=p(has('unlock_decision_tooltip','activate_mission'))
    print(f'{n} фокусов: временный бафф {a:.0f}%, только мелочь {len(t)}, постоянный дух {c:.0f}%, условие {u:.0f}%, война и претензии {w:.0f}%, решения {z:.0f}%')
    if a>10: E.append('временных баффов больше 10%')
    if t: E.append('награда только из мелочи: '+', '.join(t))
    if c<30: E.append('постоянный дух дают меньше 30% фокусов')
    if u<40: E.append('условие есть меньше чем у 40% фокусов')
    @functools.lru_cache(None)
    def way(i):
        r={i}
        for g in B[i].get('requires',[]):
            g=[q for q in g if q in B and B[q]['y']<B[i]['y']]
            if g: r|=min((way(q) for q in g),key=lambda s:sum(B[j]['days'] for j in s))
        return frozenset(r)
    first=lambda c:min(((sum(B[j]['days'] for j in way(f['id'])),f['id']) for f in F if c(f)),default=None)
    fw=first(has('create_wargoal','declare_war_on'))
    print('первый фокус с поводом для войны:',f'{fw[1]}, {fw[0]} дней фокусов без учёта дат' if fw else 'нет, поводы только в решениях и событиях?')
    if fw and fw[0]>300: N.append('повод для войны появляется позже 300-го дня')
print(f'событий {len(V)}, духов {len(I)}, решений {len(R)}')
for x in dict.fromkeys(E): print('ОШИБКА',x)
for x in dict.fromkeys(N): print('заметка',x)
print('итого ошибок:',len(set(E)));sys.exit(bool(E))
