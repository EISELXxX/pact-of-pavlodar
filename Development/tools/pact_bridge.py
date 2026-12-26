"""Мост между Адамом и Даниялом: python Development/tools/pact_bridge.py
Превращает узкую полосу пролива в сушу, чтобы дивизии шли от Дока «Деревянный Плот» в Кошачью Гавань.
Запускать после pact_map_v2.cjs. Повторный запуск ничего не портит."""
import struct,os
M=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','campaign-user','mod','pact_nations','map')
SEA,A,B=2716,2794,2672            # пролив, берег Адама, берег Данияла
PA,PB,R=(656,1094),(650,1119),8   # концы моста и половина ширины, точки от нижнего края карты
def bmp(n):
    b=bytearray(open(f'{M}/{n}','rb').read()); off=struct.unpack('<I',b[10:14])[0]; w,h=struct.unpack('<ii',b[18:26]); bpp=struct.unpack('<H',b[28:30])[0]//8
    assert h>0; return b,off,w,(w*bpp+3)//4*4,bpp
col={}
for l in open(f'{M}/definition.csv',encoding='latin1'):
    p=l.split(';')
    if len(p)>4 and p[0].isdigit(): col[int(p[0])]=bytes((int(p[3]),int(p[2]),int(p[1])))
P,po,w,pr,_=bmp('provinces.bmp'); H,ho,hw,hr,_=bmp('heightmap.bmp'); T,to,tw,tr,_=bmp('terrain.bmp'); assert w==hw==tw
at=lambda x,y:po+y*pr+x*3
land=[(x,y) for y in range(1070,1145) for x in range(620,690) if bytes(P[at(x,y):at(x,y)+3]) in(col[A],col[B])]
heights=sorted(H[ho+y*hr+x] for x,y in land); top=heights[len(heights)//2]
dx,dy=PB[0]-PA[0],PB[1]-PA[1]; L=dx*dx+dy*dy; n=0
for y in range(1070,1145):
    for x in range(620,690):
        s=((x-PA[0])*dx+(y-PA[1])*dy)/L
        if not 0<=s<=1: continue
        d=abs((x-PA[0])*dy-(y-PA[1])*dx)/L**.5
        if d>R or bytes(P[at(x,y):at(x,y)+3])!=col[SEA]: continue
        P[at(x,y):at(x,y)+3]=col[A if s<.5 else B]
        near=min(land,key=lambda q:(q[0]-x)**2+(q[1]-y)**2)
        H[ho+y*hr+x]=max(97,min(top,99)-int(d/4)); T[to+y*tr+x]=T[to+near[1]*tr+near[0]]; n+=1
if n:
    for name,b in(('provinces.bmp',P),('heightmap.bmp',H),('terrain.bmp',T)): open(f'{M}/{name}','wb').write(b)
print('точек суши добавлено',n,'высота берега',top)
# Сухая дорога от моста к Уайтхолму и Кошачьей Гавани: в болоте танки почти не воюют.
# Сам Уайтхолм (лес) и Кошачья Гавань (болото) остаются трудными для штурма.
DRY={2672,6430,2649,6431,2534,6337,2447,2498,2464,2443,2442,2325,6153,6176,2190,2189,2348,2261,6177,2260,6239}
d=open(f'{M}/definition.csv',encoding='latin1',newline='').read(); out=[]; k=0
for l in d.split('\n'):
    q=l.split(';')
    if q[0].isdigit() and int(q[0]) in DRY and q[6]!='plains': q[6]='plains'; k+=1; l=';'.join(q)
    out.append(l)
if k: open(f'{M}/definition.csv','w',encoding='latin1',newline='').write('\n'.join(out))
print('осушено провинций',k)
