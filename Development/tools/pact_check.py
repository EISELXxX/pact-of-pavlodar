"""Проверка сюжета PACT: python Development/tools/pact_check.py [папка игры]
Смотрит только новые файлы сюжета (pact_campaign*, pact_story_*, pact_panels) и переделанные деревья из STORY_TREES."""
import re,os,sys,glob,collections,functools
sys.stdout.reconfigure(encoding='utf-8')
HERE=os.path.dirname(os.path.abspath(__file__))
MOD=os.path.join(HERE,'..','campaign-user','mod','pact_nations')
GAME=sys.argv[1] if len(sys.argv)>1 else r'D:\SteamLibrary\steamapps\common\Hearts of Iron IV'
PLAYER_TREES=['pact_qim.txt','pact_qdn.txt','pact_qmd.txt','pact_qad.txt']
STORY_TREES=PLAYER_TREES+['pact_qnr.txt','pact_qzk.txt','pact_qar.txt','pact_qmk.txt']
TOK=re.compile(r'"(?:[^"\\]|\\.)*"|[{}]|[<>!]?=|[<>]|[^\s{}=<>"#]+')
rd=lambda p:open(p,encoding='utf-8-sig',errors='replace').read()
errors=[];warns=[]
def err(p,m): errors.append(f'{os.path.relpath(p,MOD) if os.path.isabs(p) else p}: {m}')
def parse(path):
    s=[]
    for line in rd(path).splitlines():
        q=False
        for i,c in enumerate(line):
            if c=='"' and (i==0 or line[i-1]!='\\'): q=not q
            elif c=='#' and not q: line=line[:i];break
        s+=TOK.findall(line)
    if s.count('{')!=s.count('}'): err(path,f'скобки не сходятся: {s.count("{")} и {s.count("}")}')
    i=0
    def block():
        nonlocal i
        r=[]
        while i<len(s):
            a=s[i]
            if a=='}': i+=1;return r
            if a=='{': i+=1;r.append((None,block()));continue
            if i+1<len(s) and s[i+1] in('=','<','>','<=','>=','!='):
                i+=2
                if s[i]=='{': i+=1;r.append((a,block()))
                else: r.append((a,s[i].strip('"')));i+=1
            else: r.append((None,a.strip('"')));i+=1
        return r
    return block()
def walk(b,path=()):
    for k,v in b:
        yield path,k,v
        if isinstance(v,list): yield from walk(v,path+(k,))
get=lambda b,k:next((v for a,v in b if a==k),None)
story=[p for p in glob.glob(MOD+'/**/*.txt',recursive=True) if re.search(r'pact_(campaign\w*|story_\w+|panels)\.txt$',p)]
story+=[os.path.join(MOD,'common','national_focus',t) for t in STORY_TREES]
trees={p:parse(p) for p in story}
modfiles=glob.glob(MOD+'/common/**/*.txt',recursive=True)+glob.glob(MOD+'/events/*.txt')
allmod='\n'.join(map(rd,modfiles))
# укрепление или порт без провинции игра молча не строит
PROV={'bunker','coastal_bunker','naval_base','supply_node','floating_harbor'}
for p in modfiles:
    if 'add_building_construction' not in rd(p): continue
    for _,k,v in walk(parse(p)):
        if k=='add_building_construction' and isinstance(v,list) and get(v,'type') in PROV and get(v,'province') is None: err(p,f'{get(v,"type")} без province: игра его не построит')
# словарь слов, картинок и текстов самой игры: собирается один раз и лежит во временной папке
import pickle,tempfile
STAMP=(GAME,os.path.getmtime(os.path.join(GAME,'launcher-settings.json')) if os.path.exists(os.path.join(GAME,'launcher-settings.json')) else 0)
CACHE=os.path.join(tempfile.gettempdir(),'pact_check_cache.pkl')
def game_words():
    try:
        with open(CACHE,'rb') as f: d=pickle.load(f)
        if d[0]==STAMP: return d[1:]
    except Exception: pass
    vocab=set();spr=set();van=set()
    for sub in('common','events','history'):
        for p in glob.glob(f'{GAME}/{sub}/**/*.txt',recursive=True): vocab.update(re.findall(r'[\w.@:]+(?=\s*[=<>])',rd(p)))
    for p in glob.glob(GAME+'/documentation/*.md'): vocab.update(re.findall(r'\w+',rd(p)))
    for q in('','/dlc/*','/integrated_dlc/*'):
        for p in glob.glob(f'{GAME}{q}/interface/**/*.gfx',recursive=True): spr.update(re.findall(r'name\s*=\s*"?([\w.]+)',rd(p)))
    for p in glob.glob(GAME+'/localisation/russian/**/*.yml',recursive=True): van.update(re.findall(r'^\s*([\w.\-]+):',rd(p),re.M))
    with open(CACHE,'wb') as f: pickle.dump((STAMP,vocab,spr,van),f)
    return vocab,spr,van
vocab,sprites,vanloc=game_words()
own=set(re.findall(r'^\s*([\w.]+)\s*=\s*\{',allmod,re.M))
sprites=set(sprites)
for p in glob.glob(MOD+'/interface/**/*.gfx',recursive=True): sprites.update(re.findall(r'name\s*=\s*"?([\w.]+)',rd(p)))
loc={}
for p in glob.glob(MOD+'/localisation/russian/**/*.yml',recursive=True):
    for k,v in re.findall(r'^\s*([\w.\-]+):\d*\s*"(.*)"\s*$',rd(p),re.M):
        if k in loc and re.search('pact_(story|campaign)',os.path.basename(p)): err(p,f'ключ текста повторяется: {k}')
        loc[k]=v
def text(p,k):
    if k not in loc and k not in vanloc: err(p,f'нет текста: {k}')
defs=lambda d:set(k for q in glob.glob(f'{MOD}/common/{d}/**/*.txt',recursive=True) for k,v in parse(q) if k)
ideas=set();events=set();decisions=set();focuses=set();chars=defs('characters')
for q in glob.glob(MOD+'/common/ideas/*.txt'):
    for _,c in parse(q):
        for _,sl in (c if isinstance(c,list) else []): ideas.update(k for k,_ in sl if k)
for q in glob.glob(MOD+'/common/characters/*.txt'): chars.update(v for _,k,v in walk(parse(q)) if k and not isinstance(v,list) and False) or chars.update(k2 for k,v in parse(q) if k=='characters' for k2,_ in v)
for q in glob.glob(MOD+'/events/*.txt'): events.update(get(v,'id') for k,v in parse(q) if k in('country_event','news_event','state_event'))
for q in glob.glob(MOD+'/common/decisions/*.txt'): decisions.update(d for _,v in parse(q) for d,_ in v)
for q in glob.glob(MOD+'/common/national_focus/*.txt'): focuses.update(get(x,'id') for _,k,x in walk(parse(q)) if k in('focus','shared_focus') and isinstance(x,list) and get(x,'id'))
scopes=re.compile(r'^(\d+|[A-Z]{3}|ROOT|FROM|PREV|THIS|event_target:\w+|FROM\.FROM)$')
owneff=set(re.findall(r'^(\w+)\s*=\s*\{','\n'.join(rd(q) for d in('scripted_effects','scripted_triggers') for q in glob.glob(f'{MOD}/common/{d}/*.txt')),re.M))
for p,b in trees.items():
    for path,k,v in walk(b):
        if k and not scopes.match(k) and k not in vocab and k not in own and not re.match(r'^(pact_|GFX_pact|var:pact_|global\.|QIM|pact)',k): err(p,f'игра не знает слово: {k}')
        if k and k.startswith('pact_') and v=='yes' and k not in owneff and 'instant' not in k and k!='visible': err(p,f'нет эффекта или условия: {k}')
        if isinstance(v,str):
            if k in('add_ideas','has_idea','remove_ideas','idea') and v.startswith('pact') and v not in ideas: err(p,f'нет духа: {v}')
            if k in('has_completed_focus','focus','target') and v.startswith('pact_') and v not in focuses: err(p,f'нет фокуса: {v}')
            if k in('activate_mission','remove_mission','unlock_decision_tooltip') and v not in decisions: err(p,f'нет решения: {v}')
            if k in('custom_effect_tooltip','tooltip','localization_key') and v.startswith('GFX') is False: text(p,v)
            if v.startswith('GFX_') and v not in sprites: err(p,f'нет картинки: {v}')
            if k=='recruit_character' and v not in chars: err(p,f'нет персонажа: {v}')
            if k in('country_event','news_event') and v not in events: err(p,f'нет события: {v}')
        elif k in('country_event','news_event') and path:
            if get(v,'id') not in events: err(p,f'нет события: {get(v,"id")}')
        elif k=='add_ideas':
            for _,x in v:
                if isinstance(x,str) and x.startswith('pact') and x not in ideas: err(p,f'нет духа: {x}')
# духи, решения, события
for p,b in trees.items():
    if '/ideas/' in p.replace('\\','/'):
        for _,c in b:
            for _,sl in c:
                for k,v in sl:
                    text(p,k);text(p,k+'_desc')
                    if 'GFX_idea_'+(get(v,'picture') or '') not in sprites: err(p,f'нет иконки духа: {get(v,"picture")}')
    if '/decisions/' in p.replace('\\','/'):
        cats='/categories/' in p.replace('\\','/')
        for c,ds in b:
            text(p,c);text(p,c+'_desc')
            if cats:
                if 'GFX_decision_category_'+get(ds,'icon') not in sprites: err(p,f'нет иконки раздела: {get(ds,"icon")}')
                continue
            for k,v in ds:
                text(p,k);text(p,k+'_desc')
                ic=get(v,'icon')
                if ic and 'GFX_decision_'+ic not in sprites and ic not in sprites: err(p,f'нет иконки решения {k}: {ic}')
    if '/events/' in p.replace('\\','/'):
        for k,v in b:
            if k not in('country_event','news_event') or get(v,'hidden')=='yes': continue
            i=get(v,'id');text(p,get(v,'title'))
            ds=[d if isinstance(d,str) else get(d,'text') for a,d in v if a=='desc']
            for d in ds:
                text(p,d);n=len(loc.get(d,''))
                if not 100<=n<=800: err(p,f"{d}: длина {n}, нужно 100–800")
            if not get(v,'picture'): err(p,f'{i}: нет картинки')
            if int(get(v,'timeout_days') or 0)<30: err(p,f'{i}: мало времени на ответ')
            for a,o in v:
                if a=='option': text(p,get(o,'name'))
# деревья
TRIFLE={'add_political_power','add_stability','add_war_support','army_experience','navy_experience','air_experience','add_timed_idea','add_manpower','add_command_power'}
for t in STORY_TREES:
    p=os.path.join(MOD,'common','national_focus',t);tree=get(trees[p],'focus_tree')
    fs={get(f,'id'):f for k,f in tree if k=='focus'}
    grid={};st=collections.Counter()
    for i,f in fs.items():
        text(p,i);text(p,i+'_desc')
        xy=(int(get(f,'x')),int(get(f,'y')))
        if xy in grid: err(p,f'{i} и {grid[xy]} стоят в одной клетке {xy}')
        if (xy[0]-1,xy[1]) in grid or (xy[0]+1,xy[1]) in grid: err(p,f'{i} налезает на соседа {xy}')
        grid[xy]=i
        rw=get(f,'completion_reward');keys={k for _,k,_ in walk(rw) if k};top={k for k,_ in rw}
        st['бафф на время']+='add_timed_idea' in keys
        st['только мелочь']+=top<=TRIFLE
        st['постоянный дух']+=bool(keys&{'add_ideas','swap_ideas'})
        st['условие']+=get(f,'available') is not None
        for k,g in f:
            if k=='prerequisite':
                for _,q in g:
                    if q not in fs: err(p,f'{i}: нет предшественника {q}')
                    elif int(get(fs[q],'y'))>=xy[1]: err(p,f'{i}: предшественник {q} не выше')
            if k=='mutually_exclusive':
                for _,q in g:
                    if not any(a=='mutually_exclusive' and any(z==i for _,z in w) for a,w in fs[q]): err(p,f'{i}: взаимоисключение с {q} одностороннее')
    n=len(fs);print(f'{t}: {n} фокусов, '+', '.join(f'{k} {100*v//n}%' for k,v in st.items()))
    # деревья соседей ведёт компьютер: лишние условия его запирают
    need=.4 if t in PLAYER_TREES else .2
    if st['бафф на время']>n*.1 or st['только мелочь'] or st['постоянный дух']<n*.3 or st['условие']<n*need: err(p,'дерево не укладывается в рамки плана')
for a,b_ in(('russian','english'),):
    for q in glob.glob(f'{MOD}/localisation/{a}/pact_story*.yml')+glob.glob(f'{MOD}/localisation/{a}/pact_campaign*.yml'):
        w=q.replace(a,b_)
        if not os.path.exists(w) or rd(w).split('\n')[1:]!=rd(q).split('\n')[1:]: err(q,'английская копия отличается')
used='\n'.join(rd(q) for q in story)
for e_ in sorted(x for x in events if x and re.match(r'pact_(campaign|qim|qdn|qmd|qad)\.',x)):
    if not re.search(re.escape(e_)+r'(?!\d)',re.sub(r'(country|news)_event = \{\s*id = '+re.escape(e_)+r'\s+(title|is_trig)','',used)): warns.append(f'событие никто не вызывает: {e_}')
for x in sorted(set(errors)): print('ОШИБКА',x)
for x in warns: print('заметка',x)
# модификаторы мнения: игра молчит о них до первого события
_om=set()
for _b in (MOD,GAME):
    for _p in glob.glob(_b+'/common/opinion_modifiers/*.txt'): _om|=set(re.findall(r'(\w+)\s*=\s*\{',open(_p,encoding='utf-8-sig',errors='replace').read()))
for _d in ('common','events','history'):
    for _p in glob.glob(MOD+f'/{_d}/**/*.txt',recursive=True):
        for _k in re.findall(r'opinion_modifier\s*=\s*\{[^{}]*?modifier\s*=\s*(\w+)',re.sub(r'#.*','',open(_p,encoding='utf-8-sig',errors='replace').read())):
            if _k not in _om: err(_p,f'нет мнения {_k}')
print('итого ошибок:',len(set(errors)));sys.exit(bool(errors))
