# Разбор текстового сохранения тестовой партии: где стоят дивизии, какое у них снабжение, что занято, какие фокусы взяты.
# python save_report.py файл.hoi4 QNR QMK ...
# Сохранение должно быть текстовым: в settings.txt профиля игры save_as_binary=no.
# Папку игры можно задать переменной HOI4_DIR.
import re,sys,glob,os,collections
sys.stdout.reconfigure(encoding='utf-8')
G=os.environ.get('HOI4_DIR','D:/SteamLibrary/steamapps/common/Hearts of Iron IV').rstrip('/')+'/'
M=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../campaign-user/mod/pact_nations/')
P={}
seen=set()
for b in(M,G):
    for p in glob.glob(b+'history/states/*.txt'):
        n=os.path.basename(p)
        if n in seen: continue
        seen.add(n); s=open(p,encoding='utf-8-sig',errors='replace').read()
        i=re.search(r'\bid\s*=\s*(\d+)',s); q=re.search(r'provinces\s*=\s*\{([^}]*)\}',s)
        if i and q:
            for x in q[1].split(): P.setdefault(int(x),int(i[1]))
f=sys.argv[1]; tags=sys.argv[2:]
s=open(f,encoding='utf-8',errors='replace').read()
print(os.path.basename(f),re.search(r'\ndate="?([\d.]+)',s)[1])
# владельцы и хозяева областей
own={};ctl={}
i=s.index('\nstates={'); 
for m in re.finditer(r'\n\t(\d+)=\{(.*?)\n\t\}',s[i:s.index('\n}',i)],re.S):
    o=re.search(r'\n\t\towner="?(\w+)',m[2]); c=re.search(r'\n\t\tcontroller="?(\w+)',m[2]); own[int(m[1])]=o and o[1]; ctl[int(m[1])]=c and c[1]
D=collections.defaultdict(list)
for m in re.finditer(r'\n\t\t\tdivision=\{(.*?)\n\t\t\t\}',s,re.S):
    b=m[1]; g=lambda k: (re.search(r'\n\t\t\t\t'+k+r'="?([^"\n]+)',b) or [0,None])[1]
    t=g('logical_country')
    if t not in tags: continue
    D[t].append(dict(st=P.get(int(g('location') or 0)),org=float(g('organisation') or 0),str=float(g('strength') or 0),sup=float(g('army_current_supply_ratio') or 0),com=g('last_combat_date'),mv=bool(re.search(r'\n\t\t\t\tpath=',b)),pr=g('move_priority'),mp=int((re.search(r'army_manpower_value=\{\s*value=\{ tag="\w+" value=(\d+)',b) or [0,0])[1]),need=int((re.search(r'army_manpower_need=\{\s*value=\{ tag="\w+" value=(\d+)',b) or [0,1])[1])))
for t in tags:
    A=D[t]; n=len(A)
    if not n: print(t,'дивизий нет'); continue
    print(f"{t}: дивизий {n}, орг {sum(a['org'] for a in A)/n:.1f}, прочность {sum(a['str'] for a in A)/n:.0f}, снабжение {sum(a['sup'] for a in A)/n:.0f}%, людей {100*sum(a['mp'] for a in A)/max(1,sum(a['need'] for a in A)):.0f}%, в пути {sum(a['mv'] for a in A)}, были в бою {sum(a['com']!='1.1.1.1' for a in A)}")
    c=collections.defaultdict(list)
    for a in A: c[a['st']].append(a)
    print('   ',', '.join(f"{k}[{own.get(k)}{'/'+str(ctl.get(k)) if ctl.get(k) and ctl.get(k)!=own.get(k) else ''}]={len(v)} (снаб {sum(a['sup'] for a in v)/len(v):.0f})" for k,v in sorted(c.items(),key=lambda x:-len(x[1]))[:14]))
    print('    чужие области под контролем:',[k for k in own if ctl.get(k)==t and own[k]!=t],' потерянные:',[(k,ctl[k]) for k in own if own[k]==t and ctl.get(k) and ctl[k]!=t])
# фокусы: взятые по порядку и текущий
i=s.index('\ncountries={')
for t in tags:
    m=re.search(r'\n\t'+t+r'=\{(.*?)\n\t\}',s[i:],re.S)
    if not m: continue
    f=re.search(r'\n\t\tfocus=\{(.*?)\n\t\t\}',m[1],re.S); f=f[1] if f else ''
    cur=re.search(r'current="(\w+)"',f); done=re.findall(r'completed="(\w+)"',f)
    print(t,'фокусов',len(done),' '.join(x.split('_',2)[-1] for x in done),'| сейчас:',cur[1] if cur else '-')
