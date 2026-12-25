// Музыка ролика целиком синтезирована здесь: 120 ударов в минуту, такт 2 секунды, 60 секунд
import fs from 'fs';
const R=44100,N=R*60,L=new Float32Array(N),Q=new Float32Array(N),W=new Float32Array(N); // левый, правый, посыл в эхо
let seed=7;const rnd=()=>((seed=(seed*1664525+1013904223)>>>0)/2147483648-1),TAU=Math.PI*2;
const put=(at,d,f,g=1,p=0,w=0)=>{const s=Math.round(at*R),n=Math.min(d*R|0,N-s);for(let i=0;i<n;i++){const v=f(i/R,i)*g;L[s+i]+=v*(1-Math.max(0,p));Q[s+i]+=v*(1+Math.min(0,p));W[s+i]+=v*w}};
const hz=m=>440*2**((m-69)/12);
const kick=(a,g=.9)=>{let p=0;put(a,.32,t=>{p+=TAU*(45+130*Math.exp(-t*34))/R;return Math.sin(p)*Math.exp(-t*9)},g)};
const snare=(a,g=.4)=>{let y=0;put(a,.22,t=>{const n=rnd();y=n-y*.3;return (y*.7+Math.sin(TAU*190*t)*.5)*Math.exp(-t*20)},g,0,.25)};
const hat=(a,g=.1,p=.3)=>{let o=0;put(a,.06,t=>{const n=rnd(),h=n-o;o=n;return h*Math.exp(-t*70)},g,p)};
const tick=(a,hi,g=.5)=>put(a,.09,t=>(Math.sin(TAU*(hi?2300:1700)*t)+rnd()*.4)*Math.exp(-t*80),g,hi?.3:-.3,.6);
const boom=(a,g=1)=>{let p=0,y=0;put(a,2.2,t=>{p+=TAU*(34+60*Math.exp(-t*9))/R;y+=(rnd()-y)*.12*Math.exp(-t*2)+.0;return Math.sin(p)*Math.exp(-t*2.2)+y*Math.exp(-t*3)*1.6},g,0,.35)};
const bass=(a,d,m,g=.32,c=.1)=>{let p=0,y=0,z=0;const f=hz(m)/R;put(a,d,t=>{p=(p+f)%1;const s=p*2-1,k=c*(.4+Math.exp(-t*9));y+=(s-y)*k;z+=(y-z)*k;return z*Math.min(1,t*300)*Math.min(1,(d-t)*60)},g*1.8)};
const pluck=(a,m,g=.16,p=0,d=.7)=>put(a,d,t=>{const w=TAU*hz(m)*t;return (Math.sin(w)+.5*Math.sin(2*w)*Math.exp(-t*8)+.3*Math.sin(3.01*w)*Math.exp(-t*14))*Math.exp(-t*6)*Math.min(1,t*800)},g,p,.6);
const pad=(a,d,ns,g=.05)=>ns.forEach((m,i)=>[-.07,.07].forEach((q,j)=>{let p=Math.abs(rnd()),y=0;const f=hz(m+q)/R;put(a,d,t=>{p=(p+f)%1;y+=((p*2-1)-y)*.05;return y*Math.min(1,t*3)*Math.min(1,(d-t)*3)},g*2,j?.6:-.6,.5)}));
const brass=(a,d,ns,g=.12)=>ns.forEach((m,i)=>{let p=0,y=0;const f=hz(m)/R;put(a,d,t=>{p=(p+f)%1;y+=((p*2-1)-y)*(.05+.2*Math.exp(-t*7));return y*Math.min(1,t*60)*Math.exp(-t*1.8)*Math.min(1,(d-t)*30)},g*1.7,(i-1)*.4,.5)});
const rise=(a,d,g=.25)=>{let y=0;put(a,d,t=>{const k=t/d,n=rnd();y+=(n-y)*(.02+.5*k*k);return (n*k*.3+y*.8)*k*k},g,0,.3)};
const CH=[[38,[50,57,62,65]],[34,[50,58,62,65]],[31,[50,55,58,62]],[33,[49,55,57,64]]]; // Dm Bb Gm A
const ch=b=>CH[b%4];
// 0–6: часы, отключение, удар
for(let i=0;i<3;i++){tick(i,true,.6);tick(i+.5,false,.4)}pad(0,4,[38,45],.07);
for(let i=0;i<5;i++)pluck(3+i*.15,69-[0,3,7,10,12][i],.3,(i-2)*.3,.3);
rise(2.6,1.4,.35);boom(4,1.15);brass(4,2,[38,50,57,65],.17);
// 6–10
for(let b=3;b<5;b++){const[r,n]=ch(b-3);pad(b*2,2,n,.05);for(let i=0;i<8;i++){bass(b*2+i*.25,.2,r,.2,.05);if(i%2)hat(b*2+i*.25,.09)}for(const[i,k]of[[0,3],[3,2],[5,1]])pluck(b*2+i*.25,n[k]+12,.16,i%2?.4:-.4)}
// 10–20: удар на каждую часть
for(let b=5;b<10;b++){const[r,n]=ch(b-5),t=b*2;boom(t,.6);brass(t,1.6,n.slice(0,3),.1);pad(t,2,n,.035);[0,.75,1,1.5].forEach(x=>kick(t+x,.75));[.5,1.5].forEach(x=>snare(t+x,.3));for(let i=0;i<16;i++){if(i%2===0)bass(t+i*.125,.12,r,.24,.08);hat(t+i*.125,i%4===2?.12:.05,i%2?.4:-.4)}pluck(t+.5,n[2]+12,.13);pluck(t+.75,n[3]+12,.13,.4);pluck(t+1.25,n[1]+12,.13,-.4)}
// 20–24
pad(20,4,[50,55,58,62],.06);[0,2,3].forEach((_,j)=>{pluck(20.5+j*.5,62+[0,5,8][j],.35,(j-1)*.4,1);kick(20.5+j*.5,.6)});boom(20,.5);rise(22,2,.5);for(let i=0;i<8;i++)snare(23+i*.125,.08+i*.03);pluck(22,74,.25,0,1.2);
// полный ритм
const full=(b,k,arp=[0,2,3,2,1,2,3,1],oct=12)=>{const[r,n]=ch(k),t=b*2;for(let i=0;i<4;i++){kick(t+i*.5,.9);hat(t+i*.5+.25,.16,.2)}snare(t+.5,.42);snare(t+1.5,.42);for(let i=0;i<8;i++){if(i%2)bass(t+i*.25,.23,r,.36,.12);bass(t+i*.25,.12,r+12,.1,.16);pluck(t+i*.25,n[arp[i]]+oct,.13,i%2?.5:-.5,.5);if(i%2)hat(t+i*.25+.125,.06,-.4)}pad(t,2,n,.035)};
boom(24,.8);for(let j=0;j<6;j++)pluck(31.5+j*.25,[62,65,67,69,72,74][j]+12,.26,(j-2.5)*.2,.8);for(let b=12;b<17;b++)full(b,b-12);snare(33.75,.3);snare(33.875,.35);
boom(34,.7);for(let b=17;b<21;b++)full(b,b-17,[3,0,2,0,3,1,2,1],b<19?12:24);for(let j=0;j<4;j++)pluck(39+j*.5,74+[0,3,5,8][j],.28,(j-1.5)*.3,.9);
rise(41,1,.35);
// 42–48: марш адмирала
for(let b=21;b<24;b++){const t=b*2,[r,n]=[[38,[50,53,57]],[34,[46,50,58]],[33,[45,49,57]]][b-21];[0,1].forEach(x=>{kick(t+x,1);bass(t+x,.7,r,.42,.09)});brass(t,.9,n,.2);brass(t+1,.45,n.map(x=>x+(b%2?0:3)),.14);brass(t+1.5,.45,n,.14);for(let i=0;i<16;i++)if([0,3,4,6,7,8,11,12,13,14,15].includes(i))snare(t+i*.125,i%4?.12:.28)}
boom(43,1);rise(46.5,1.5,.45);
boom(48,.9);for(let b=24;b<27;b++)full(b,b-24,[0,1,2,3,2,3,1,2],24);
// 54–60: финал и часы
boom(54,.9);pad(54,5.6,[38,50,57,62,65],.06);[62,65,69,74].forEach((m,i)=>pluck(54+i*.5,m,.22,(i-1.5)*.3,1.6));brass(54,2.6,[38,50,57,65],.13);
boom(57,1);brass(57,2.5,[38,50,57,62],.14);for(let i=0;i<4;i++)tick(57.5+i*.5,i%2===0,.45);boom(59.5,.4);
// эхо: четыре гребёнки и два фазовых звена на канал
for(const[o,sh]of[[L,0],[Q,23]]){const wet=new Float32Array(N);for(const d of[1557,1617,1491,1422]){const D=d+sh,b=new Float32Array(D);let k=0,lp=0;for(let i=0;i<N;i++){const y=b[k];lp+=(y-lp)*.6;b[k]=W[i]+lp*.84;k=(k+1)%D;wet[i]+=y*.25}}
for(const d of[225,556]){const b=new Float32Array(d+sh);let k=0;for(let i=0;i<N;i++){const y=b[k],x=wet[i];b[k]=x+y*.5;wet[i]=y-x*.5;k=(k+1)%(d+sh)}}for(let i=0;i<N;i++)o[i]+=wet[i]*.5}
let m=0,e=0;for(let i=0;i<N;i++){for(const o of[L,Q]){o[i]=Math.tanh(o[i]*1.15);m=Math.max(m,Math.abs(o[i]));e+=o[i]**2}}
const b=Buffer.alloc(44+N*4);b.write('RIFF',0);b.writeUInt32LE(36+N*4,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(2,22);b.writeUInt32LE(R,24);b.writeUInt32LE(R*4,28);b.writeUInt16LE(4,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(N*4,40);
for(let i=0;i<N;i++){const f=Math.min(1,i/200,(N-i)/9000);b.writeInt16LE(L[i]/m*.93*f*32767|0,44+i*4);b.writeInt16LE(Q[i]/m*.93*f*32767|0,46+i*4)}
fs.writeFileSync('public/music.wav',b);
const per=[];for(let s=0;s<60;s+=2){let q=0;for(let i=s*R;i<(s+2)*R;i++)q+=(L[i]/m)**2;per.push((10*Math.log10(q/2/R)).toFixed(0))}console.log('пик',m.toFixed(2),'громкость по тактам, дБ',per.join(' '));
