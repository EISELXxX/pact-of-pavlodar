"""Проверка карты: python pact_map_check.py [папка мода pact_nations] [--base]
--base запоминает нынешнюю карту в karta_baza.json рядом со скриптом, обычный запуск сравнивает с ней."""
import re,sys,glob,json,struct,zlib,os,collections,csv
try: sys.stdout.reconfigure(encoding='utf-8')
except Exception: pass
H=os.path.dirname(os.path.abspath(__file__));A=[a for a in sys.argv[1:] if a!='--base'];BASE='--base' in sys.argv
M=A[0] if A else os.path.join(H,'..','campaign-user','mod','pact_nations')
rd=lambda p:open(os.path.join(M,p),encoding='utf-8-sig',errors='replace').read()
E=[];N=[]
def err(t,l):
    if l: E.append(f'{t}: {len(l)}. Например: {", ".join(map(str,l[:8]))}')
loc={}
for p in glob.glob(M+'/localisation/russian/*.yml'): loc.update(re.findall(r'^\s*([\w.]+):\d*\s*"(.*)"',open(p,encoding='utf-8-sig').read(),re.M))
D={}
for l in rd('map/definition.csv').splitlines():
    a=l.split(';')
    if len(a)>6 and a[0].isdigit(): D[int(a[0])]=a
b=open(M+'/map/provinces.bmp','rb').read();off,=struct.unpack_from('<I',b,10);w,h=struct.unpack_from('<ii',b,18);row=(w*3+3)//4*4
rgb=[bytes((int(p[3]),int(p[2]),int(p[1]))) for p in D.values()];col=dict(zip(rgb,D));land={i for i in D if i and D[i][4]=='land'}
if len(set(rgb))!=len(rgb): E.append('цвет провинции повторяется')
if sorted(D)!=list(range(len(D))): E.append('номера провинций идут с пропусками')
S={};P={};dup=[];ports={};vp={};R=collections.defaultdict(collections.Counter)
for f in glob.glob(M+'/history/states/*.txt'):
    s=open(f,encoding='utf-8-sig').read();i=int(re.search(r'\bid\s*=\s*(\d+)',s)[1]);o=re.search(r'\bowner\s*=\s*(\w+)',s)[1];S[i]=o
    for p in map(int,re.search(r'provinces\s*=\s*\{([^}]*)',s)[1].split()):
        if p in P: dup.append(p)
        P[p]=i
    for p,q in re.findall(r'(\d+)\s*=\s*\{([^{}]*naval_base[^{}]*)\}',s): ports[int(p)]=int(re.search(r'naval_base\s*=\s*(\d+)',q)[1])
    for p,v in re.findall(r'victory_points\s*=\s*\{\s*(\d+)\s+(\d+)',s): vp[int(p)]=int(v)
    for k,v in re.findall(r'(\w+)\s*=\s*([\d.]+)',(re.search(r'resources\s*=\s*\{([^}]*)',s) or [0,''])[1]): R[o][k]+=float(v)
sea={i for i in D if D[i][4]=='sea'};area=collections.Counter();adj=collections.defaultdict(set);unk=0;crc=0;prev=None;pix=[];cities=open(M+'/map/cities.bmp','rb').read();co,=struct.unpack_from('<I',cities,10);patch=collections.Counter()
for y in range(h):                       # снизу вверх, как лежит в файле и как считает игра
    r=b[off+y*row:off+y*row+w*3];L=[];last=None;k=0;runs=[]
    x=0
    while x<w:
        c=r[x*3:x*3+3];e=x+1
        while e<w and r[e*3:e*3+3]==c: e+=1
        i=col.get(c)
        if i is None: unk+=e-x;i=0
        runs.append((x,e,i));area[i]+=e-x
        if last is not None: adj[i].add(last);adj[last].add(i)
        last=i;x=e
    if prev:
        a=c=0
        while a<len(prev) and c<len(runs):
            u,v=prev[a],runs[c]
            if u[2]!=v[2]: adj[u[2]].add(v[2]);adj[v[2]].add(u[2])
            if u[1]<=v[1]: a+=1
            if v[1]<=u[1]: c+=1
    m=[]
    for q in runs:
        t=P.get(q[2],0)
        if m and m[-1][1]==t: m[-1][0]=q[1]
        else: m.append([q[1],t])
        if q[2] in vp: patch[q[2]]+=sum(z!=254 for z in cities[co+y*((w+3)//4*4)+q[0]:co+y*((w+3)//4*4)+q[1]])
    crc=zlib.crc32(repr(m).encode(),crc);prev=runs;pix.append(runs)
def at(x,y):
    x=int(x);y=int(y)
    if not(0<=x<w and 0<=y<h): return -1
    q=pix[y];lo=0;hi=len(q)
    while hi-lo>1:
        m=(lo+hi)//2
        if q[m][0]<=x: lo=m
        else: hi=m
    return q[lo][2]
if unk: E.append(f'точек с неизвестным цветом: {unk}')
seen=set();comp=[]
for a in sorted(land):
    if a in seen or not area[a]: continue
    c={a};q=[a]
    while q:
        for n in adj[q.pop()]:
            if n in land and n not in c: c.add(n);q.append(n)
    seen|=c;comp.append(c)
units=collections.Counter();lost=[]
for f in glob.glob(M+'/history/units/*.txt'):
    for x in re.findall(r'\blocation\s*=\s*(\d+)',open(f,encoding='utf-8-sig').read()): units[int(x)]+=1
spawn=set();bad=[]
for l in rd('map/buildings.txt').splitlines():
    a=l.split(';')
    if len(a)>5:
        q=at(float(a[2]),float(a[4]))
        if a[1]=='naval_base_spawn': spawn.add(q)
        if a[1]!='naval_base_spawn' and P.get(q)!=int(a[0]): bad.append(f'{a[0]} {a[1]}')
sreg=collections.Counter(int(x) for f in glob.glob(M+'/map/strategicregions/*.txt') for x in re.search(r'provinces\s*=\s*\{([^}]*)',open(f,encoding='utf-8-sig').read())[1].split())
name=lambda c:next((loc.get(f'PACT_STATE_{P[p]}',str(P[p])) for p in sorted(c) if p in P),'?')
nop=[c for c in comp if not any(p in ports for p in c)]
print(f'суша {len(land)} провинций, море {len(sea)}, областей {len(S)}, островов и материков {len(comp)}, портов {len(ports)}')
print(f'без порта {len(nop)}, из них с дивизиями на старте {sum(any(units[p] for p in c) for c in nop)}')
la=sorted(area[p] for p in land);print('размер сухопутной провинции: мелкие 10% до',la[len(la)//10],'точек, обычная',la[len(la)//2],', крупные 10% от',la[-len(la)//10])
z=collections.defaultdict(list)
for p,v in vp.items(): z[v].append(patch[p])
print('пятно города по победным очкам:',', '.join(f'{v}: {sorted(a)[len(a)//2]} ({len(a)} шт.)' for v,a in sorted(z.items())))
if BASE:
    json.dump({'owner':S,'state_of':P,'crc':crc,'ports':sorted(ports),'vp':vp,'units':sorted(units),'res':{k:sum(v.values()) for k,v in R.items()},'nland':len(land)},open(H+'/karta_baza.json','w'))
    with open(H+'/ostrova.csv','w',encoding='utf-8-sig',newline='') as f:
        q=csv.writer(f);q.writerow(['остров','страна','области','провинций','портов','дивизий на старте','сумма ресурсов','где порт или где его поставить (провинция)'])
        for c in sorted(comp,key=len,reverse=True):
            st=sorted({P[p] for p in c if p in P});cs=[p for p in c if p in ports] or [max((p for p in c if adj[p]&sea),key=lambda p:(vp.get(p,0),area[p]),default='')]
            rs=sum(float(v) for i in st for g in glob.glob(f'{M}/history/states/{i}-*.txt') for v in re.findall(r'=\s*([\d.]+)',(re.search(r'resources\s*=\s*\{([^}]*)',open(g,encoding='utf-8-sig').read()) or [0,''])[1]))
            q.writerow([name(c),' '.join(sorted({S[i] for i in st})),' '.join(map(str,st)) if len(st)<40 else f'{len(st)} областей',len(c),sum(p in ports for p in c),sum(units[p] for p in c),int(rs),' '.join(map(str,cs[:6]))])
    print('база записана');sys.exit()
err('остров без порта',[name(c) for c in nop]);err('порт без места в buildings.txt',[p for p in ports if p not in spawn]);err('порт в провинции без моря',[p for p in ports if not adj[p]&sea])
err('провинция меньше 16 точек',[p for p in D if p and area[p]<16]);err('сухопутная провинция не в области',[p for p in land if p not in P]);err('провинция в двух областях',dup);err('в области не суша',[p for p in P if p not in land])
err('провинция не ровно в одном стратегическом регионе',[p for p in D if p and sreg[p]!=1]);err('здание стоит вне своей области',bad)
err('дивизия стоит не на суше',[p for p in units if p not in land]);err('город не на суше',[p for p in vp if p not in land])
err('пометка побережья неверна',[p for p in land if (D[p][5]=='true')!=bool(adj[p]&sea)])
us=collections.Counter(int(l.split(';')[0]) for l in rd('map/unitstacks.txt').splitlines() if l);err('нет точек для войск',[p for p in land if us[p]<8])
err('точка войск вне провинции',[l.split(';')[0] for l in rd('map/unitstacks.txt').splitlines() if l and at(float(l.split(';')[2]),float(l.split(';')[4]))!=int(l.split(';')[0])])
x4=[]
for y in range(h-1):
    A,B=pix[y],pix[y+1];ca={u[0] for u in A};cb={u[0] for u in B}
    for x in (ca&cb)-{0}:
        if len({at(x-1,y),at(x,y),at(x-1,y+1),at(x,y+1)})==4: x4.append(at(x,y))
err('четыре провинции в одной точке',x4)
st=[l.split(';') for l in rd('map/adjacencies.csv').splitlines()[1:] if not l.startswith('-1')];err('пролив собран неверно',[f'{q[0]}-{q[1]}' for q in st if int(q[0]) not in land or int(q[1]) not in land or int(q[3]) not in sea or int(q[3]) not in adj[int(q[0])] or int(q[3]) not in adj[int(q[1])]])
brk=[]
for l in rd('map/railways.txt').splitlines():
    q=list(map(int,l.split()))[2:];brk+=[f'{a}-{c}' for a,c in zip(q,q[1:]) if c not in adj[a]]
nodes=[int(l.split()[1]) for l in rd('map/supply_nodes.txt').splitlines() if len(l.split())>1];err('узел снабжения не на суше',[p for p in nodes if p not in land])
if brk: N.append(f'железная дорога прыгает через провинцию: {len(brk)}. Например: {", ".join(brk[:5])}')
sm=[p for p in land if 16<=area[p]<100]
if sm: N.append(f'очень мелких провинций (меньше 100 точек): {len(sm)}')
bf=H+'/karta_baza.json'
if os.path.exists(bf):
    B=json.load(open(bf));so={int(k):v for k,v in B['state_of'].items()}
    err('у области сменился владелец или номер',[i for i,o in B['owner'].items() if S.get(int(i))!=o]);err('старая провинция переехала в другую область',[p for p,i in so.items() if P.get(p)!=i])
    err('пропал старый порт',[p for p in B['ports'] if p not in ports]);err('пропал или подешевел город',[p for p,v in B['vp'].items() if vp.get(int(p),0)<v])
    if crc!=B['crc']: E.append('границы областей или берега сдвинулись')
    for k,v in B['res'].items():
        n=sum(R[k].values())
        if n>v*1.25+10 or n<v: E.append(f'{k}: ресурсов было {v:.0f}, стало {n:.0f}, можно не меньше прежнего и до +25%')
for x in E: print('ОШИБКА',x)
for x in N: print('заметка',x)
print('итого ошибок:',len(E));sys.exit(bool(E))
