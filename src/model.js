// 기준 원점은 메인보드 좌측 상단, +Z는 열린 측면. mm
const white=0xe8eef9,light=0xf9fcff,grey=0x96a4b8,metal=0xbac5d3,black=0x202738,dark=0x111623,gold=0xeab953,blue=0x68b8ff,pi=Math.PI,rad=2*pi
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,k)=>a.map(v=>v*k),cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a],unit=a=>mul(a,1/(Math.hypot(...a)||1)),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0)
function rot(p,i,t){let a=(i+1)%3,b=(i+2)%3,r=p.slice();r[a]=p[a]*Math.cos(t)-p[b]*Math.sin(t);r[b]=p[b]*Math.cos(t)+p[a]*Math.sin(t);return r}
let objects=[],obj,local=p=>p
function group(id,name,center,spread,stage){obj={uid:id+'-'+name+'-'+objects.length,id,name,center,spread,stage,data:[]};objects.push(obj)}
// 조립 설명용 각인. 브랜드 로고나 실물 인쇄를 복제하지 않음.
function mark(str,x,y,z,s,c){
 let glyph={A:'25755',C:'34443',D:'65556',E:'74647',F:'74644',G:'34553',K:'55655',M:'57755',O:'75557',P:'65644',R:'65655',T:'72222',W:'55775',X:'55255',Y:'55222',Z:'71247',0:'75557',4:'55711',5:'74717',6:'34757',7:'71122'}
 for(let ch of str){if(glyph[ch])for(let r=0;r<5;r++)for(let col=0;col<3;col++)if(Number(glyph[ch][r])&(4>>col))box(x+col*s,y+r*s,z,s*1.02,s*1.02,.3,c)
 x+=4*s}
}
function tri(a,b,c,color,e=0){
 a=local(a);b=local(b);c=local(c)
 let n=unit(cross(sub(b,a),sub(c,a))),rgb=[color>>16,(color>>8)&255,color&255]
 for(let p of [a,b,c])obj.data.push(...p,...n,...mul(rgb,1/255),e)
}
function quad(a,b,c,d,col,e){tri(a,b,c,col,e);tri(a,c,d,col,e)}
function box(x,y,z,w,h,d,c,e=0){
 let p=Array.from({length:8},(_,i)=>[x+(i&1?1:-1)*w/2,y+(i&2?1:-1)*h/2,z+(i&4?1:-1)*d/2])
 for(let [a,b,f,g] of [[0,2,3,1],[4,5,7,6],[0,1,5,4],[2,6,7,3],[0,4,6,2],[1,3,7,5]])quad(p[a],p[b],p[f],p[g],c,e)
}
function rod(a,b,r,c,n=12){
 let v=unit(sub(b,a)),u=unit(cross(v,Math.abs(v[2])>.9?[0,1,0]:[0,0,1])),w=cross(v,u)
 let pt=i=>add(mul(u,r*Math.cos(rad*i/n)),mul(w,r*Math.sin(rad*i/n)))
 for(let i=0;i<n;i++){let s=pt(i),t=pt(i+1);quad(add(a,s),add(a,t),add(b,t),add(b,s),c);tri(b,add(b,s),add(b,t),c);tri(a,add(a,t),add(a,s),c)}
}
function disc(x,y,z,r,h,c,n=24){rod([x,y,z],[x,y,z+h],r,c,n)}
function screw(x,y,z){disc(x,y,z,2.55,1.6,metal,10);for(let w of [1,3.6])box(x,y,z+1.65,w,3.6/w,.15,dark)}
function ring(r,R,z,h,c,e=0){
 let p=(i,r,z)=>[Math.cos(i*rad/48)*r,Math.sin(i*rad/48)*r,z]
 for(let i=0;i<48;i++){
 for(let t of [z,z+h])quad(p(i,r,t),p(i,R,t),p(i+1,R,t),p(i+1,r,t),c,e)
 for(let t of [r,R])quad(p(i,t,z),p(i+1,t,z),p(i+1,t,z+h),p(i,t,z+h),c,e)}
}
function fan(x,y,z,axis,t,size=120,rgb=1,rev=1){
 let k=size/120;local=p=>add([x,y,z],rot(mul(p,k),axis,t))
 ring(54,57,-12,24,white);ring(51.5,54,-11,22,light,rgb)
 for(let i=0;i<4;i++){
 let prev=local;local=p=>prev(rot(p,2,i*pi/2))
 box(0,58,0,120,4,25,white);box(49,49,0,20,19,24,white);box(52,52,12,13,13,1,grey);disc(52,52,12.6,3,1,black,10)
 rod([11,0,-10],[47,34,-10],2.2,metal,6);local=prev}
 for(let i=0;i<9;i++){
 let a=i*rad/9,p=(r,s,z)=>[r*Math.cos(a+rev*s),r*Math.sin(a+rev*s),z]
 for(let j=0;j<7;j++){
 let f=u=>p(14+37*u,.43*u*u,-7+6*u),g=u=>p(14+37*u,.57+.49*u*u,7-4*u)
 quad(f(j/7),f((j+1)/7),g((j+1)/7),g(j/7),i%2?white:light,rgb)}
 }
 disc(0,0,-11,16,22,white);disc(0,0,11,13,1,metal);disc(0,0,12,10,.5,light)
 local=p=>p
}
// 보드 홀의 정확한 좌표 미확인. 실물 대조 전에는 임의 기둥과 나사를 그리지 않음.
let holes=[]
group('board','pcb',[122,122,0],[0,0,-95],6)
box(122,122,-1,244,244,2,black)
for(let i=0;i<68;i++){let x=8+i*3.3;box(x,150,0.1,.32,110+12*Math.sin(i),.15,0x424960)}
for(let [x,y] of holes){disc(x,y,0,4,.3,gold);disc(x,y,.3,2,.3,dark)}
for(let y=12;y<145;y+=22){box(10,y,12,24,20,24,grey);box(-2,y,12,1,13,16,black)}
for(let i=0;i<11;i++){box(37+i*2,70,18,1.6,100,31,metal);box(77+i*8,17,11,6,20,21,grey);disc(59,28+i*8,1,3,7,metal,10)}
for(let i=0;i<15;i++)box(184+i*1.9,195,7,1.4,35,13,metal)
disc(79,181,1,12,4,grey);disc(79,181,5,10,1,white)
for(let [x,y,w] of [[93,162,90],[56,202,26],[91,222,90]]){box(x,y,5,w,9,10,y==162?metal:black);box(x,y,10,w-3,3,1,dark);box(x-w/2+15,y,11,2,4,1,grey)}
group('board','gpuLatch',[144,162,10],[0,0,-95],6);box(144,162,11,12,12,7,grey)
group('board','socket',[122,74,4],[0,0,-95],6)
box(122,74,-3,62,94,4,grey);box(122,74,2,56,62,4,grey);box(122,74,4,42,42,1,dark)
for(let i=0;i<35;i++)box(122,56+i,4.6,37,.4,.2,gold)
box(122,74,4.8,19,17,.6,black)
tri([96,49,5],[101,49,5],[96,54,5],gold)
for(let i=0;i<4;i++){
 let x=179+i*9.4
 box(x,76,4,6.5,141,8,0x4a5060);box(x,76,8,3.4,134,.5,dark);box(x,80,8,4,2,2,metal)
}
for(let [x,y,n,m] of [[49,6,4,2],[67,6,4,2],[237,100,2,12],[106,238,4,2],[237,147,2,4],[24,238,5,2],[136,238,5,2],[154,238,5,2],[187,238,10,2],[210,238,5,2],[226,7,4,1],[240,20,1,4],[240,221,1,4],[240,55,1,4],[240,67,1,4],[240,42,1,4],[224,238,4,1],[52,238,4,1],[38,238,4,1]]){
 if(x==237&&y==147){box(x,y,4,9,18,8,dark);box(x,y,8,4,14,.6,grey);continue}
 let big=n==12||m==12||m==2&&n==4,k=big?4:2.54
 box(x,y,3,n*k+1,m*k+1,6,dark)
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
 if((x==210||x==136||x==154||x==187)&&i==n-1&&!j||x==24&&i==3&&!j||[224,52].includes(x)&&i==2||y==20&&j==2)continue
 box(x+(i-(n-1)/2)*k,y+(j-(m-1)/2)*k,6,big?3:1,big?3:1,big?.4:6,big?0x596076:gold)}
}
box(52,145,3,6,23,6,black);box(84,201,3,6,23,6,grey)
group('cpu','cpu',[122,74,7],[0,-38,55],1)
box(122,74,5.5,40,40,1.5,0x145354);box(122,74,7,31,31,2.5,metal)
for(let i=0;i<4;i++){let old=local;local=p=>add([122,74,0],rot(p,2,i*pi/2));for(let x of [-14,0,14])box(x,-16,7,8,6,2.5,metal);local=old}
mark('AMD',113,71,8.45,1.6,0x566372)
tri([102.4,54.4,8.6],[107,54.4,8.6],[102.4,59,8.6],0xffbb19)
group('board','lid',[122,74,7],[0,0,-95],6)
for(let i of [-1,1]){box(122+i*23,74,7,5,55,2,metal);box(122,74+i*25,7,44,5,2,metal);screw(122+i*23,99,8)}
group('board','cap',[122,74,10],[0,0,0],6);box(122,74,10,47,47,3,black)
for(let i=0;i<6;i++)box(122,61+5*i,12,27,1,1,grey)
group('board','lever',[152,75,9],[0,0,-95],6);rod([151,102,8],[151,43,8],1.4,light);rod([151,43,8],[155,38,8],1.4,light)
group('ssd','ssd',[94,145,5],[0,60,75],2);box(93,145,4,78,22,1,0x15586b);box(54,145,4,3,21,1,gold)
for(let i=0;i<4;i++)box(66+i*17,145,5,15,18,1.6,dark)
disc(133,145,4,3,1,gold);mark('G4',65,142,6,1.4,white)
group('board','shield',[97,145,10],[0,75,125],6);box(97,145,9,99,24,6,metal);for(let i=0;i<9;i++)box(100,135+2.4*i,12,87,1.2,1,grey)
box(48,145,11,6,12,6,black)
for(let j of [0,1]){
 let x=188.4+18.8*j
 group('ram','ram'+j,[x,76,22],[70+j*30,-5,80+j*30],3)
 box(x,76,23,1.4,133,28,black)
 for(let i=0;i<8;i++)box(x+1,21+15*i,23,2,12,17,dark)
 for(let i=0;i<100;i++)if(Math.abs(10+1.31*i-80)>2)box(x,10+1.31*i,7,1.6,1,4,gold)
 box(x+2,76,24,.3,50,13,metal)
 for(let sign of [-1,1]){group('board','clip'+j+sign,[x,76+sign*69,9],[0,0,-95],6);box(x,76+sign*69,9,6,6,10,grey)}
}
group('cool','bracket',[122,74,10],[0,0,36],4)
for(let s of [-1,1]){box(122,74+s*45,11,64,8,3,metal);for(let d of [-1,1]){disc(122+d*27,74+s*45,0,3,10,grey)}}
for(let s of [-1,1])for(let d of [-1,1]){let x=122+d*27,y=74+s*45
group('cool','fastener',[x,y,14],[0,0,68],4);screw(x,y,13);disc(x,y,3,1.5,10,grey,8)}
group('cool','tower',[122,74,98],[-20,-32,185],4)
box(122,74,14,39,39,11,metal)
for(let i of [-1,1])for(let j of [-15,-5,5,15]){
 rod([122+j,74,18],[122+j,74+i*37,35],3,white)
 rod([122+j,74+i*37,35],[122+j,74+i*37,153],3,white)}
for(let i=0;i<38;i++)box(122,74,41+i*2.9,46,120,1.45,white)
box(122,74,154,46,120,10,light)
for(let i of [-1,1]){box(122,74+i*49,159,40,1,.6,grey);for(let j of [-15,-5,5,15])disc(122+j,74+i*40,159,3,1,metal)}
box(122,74,159.2,32,22,.6,0x364353)
for(let x of [115,128])box(x,74,160,8,1.8,1,0x89eafc)
disc(136,68,160,1.25,1,0x89eafc)
group('cool','coolfan',[158,74,93],[95,-38,183],4);fan(158,74,93,1,pi/2)
for(let y of [13,135]){
 rod([130,y,40],[154,y,44],.85,metal);rod([130,y,145],[154,y,142],.85,metal);rod([130,y,40],[130,y,145],.85,metal)}

group('case','frame',[161,123,80],[0,0,0],5)
for(let x of [-7,334])for(let y of [-20,267]){box(x,y,80,8,8,197,white);if(y>0)box(x+(x<0?15:-15),273,80,29,4,171,grey)}
for(let z of [-17,177]){
 for(let x of [-7,334])box(x,123,z,8,287,8,light)
 for(let y of [-20,267])box(163,y,z,341,8,8,white)
 for(let x of [-7,334])for(let y of [-20,267])screw(x,y,z+4)
}
for(let i=0;i<15;i++)box(159,265,-6+i*12,328,3,4,metal)
for(let y of [18,163,235])box(126,y,-10,266,27,2,metal)
for(let x of [10,165,237])box(x,122,-11,16,244,2,metal)
for(let i=0;i<4;i++){
group('case','slot'+i,[-8,166+i*20,75],[-52,0,0],5)
box(-8,166+i*20,75,2,17,136,metal)
for(let j=0;j<12;j++)box(-9.2,166+i*20,20+j*10,1,10,6,grey)
}
for(let [x,y] of holes)disc(x,y,-10,3,8,gold,6)
for(let [x,y] of holes){group('board','bolt',[x,y,1],[0,0,60],6);screw(x,y,.5)}
group('psu','psu',[291,73,83],[143,0,10],7)
box(291,76,83,86,140,150,white)
for(let i=0;i<19;i++)box(291,21+i*6,158,62,2,1,grey)
box(291,77,159,56,34,2,light);mark('750W',272,71,160.2,2.5,0x637087)
for(let i of [-1,1])for(let j of [-1,1]){rod([291+36*i,-17,83+65*j],[291+36*i,6,83+65*j],3,gold,6)}
box(291,4,83,91,4,154,metal)
fan(324,77,83,1,pi/2,98,0)
for(let i=0;i<12;i++)box(336,26+9*i,83,1,2,99,grey)
for(let [x,y,z,axis,t,id,s] of [[63,-6,104,0,pi/2,'fans',[0,-123,0]],[184,-6,104,0,pi/2,'fans',[0,-123,0]],[6,78,104,1,pi/2,'fans',[-125,0,0]],[66,250,104,0,pi/2,'reverse',[0,100,0]],[187,250,104,0,pi/2,'reverse',[0,100,0]]]){
 group(id,'fan',[x,y,z],s,8);fan(x,y,z,axis,t,120,1,id=='fans'?1:-1)
}
group('gpu','gpu',[112,185,82],[0,36,187],10)
box(111,163,73,240,4,122,white);box(111,166,73,237,2,121,black);box(94,163,10,85,2,11,gold)
for(let i=0;i<60;i++)box(-5+i*3.9,177,73,2,20,118,metal)
box(111,185,136,240,42,6,white);box(111,187,15,240,39,6,white);box(-10,184,75,2,45,134,metal)
for(let i=0;i<4;i++)box(-11,177,26+i*27,3,10,19,black)
for(let x of [50,170])fan(x,198,75,0,-pi/2,107,0)
mark('GEFORCE RTX',80,182,139.3,2,0x485773);box(190,170,135,19,10,10,black);box(34,182,139,62,3,2,0x72c4db)
/** @type {Array<[string,number,number,number,number,number,number,number[],number]>} */
const panelDims=[['left',163,123,180,347,293,2,[0,0,270],2],['right',163,123,-20,347,293,2,[0,0,-210],2],['top',163,-23,80,346,2,198,[0,-195,0],3],['front',337,123,80,2,290,198,[225,0,0],4]]
for(let [name,x,y,z,w,h,d,s,e] of panelDims){
 group('case',name,[x,y,z],s,5)
 box(x,y,z,w,h,d,white,e)
 for(let i of [-1,1]){
 if(h>2)box(x+(w>2?i*(w/2-5):0),y,z+(w==2?i*(d/2-5):0),w==2?4:10,h,w==2?10:4,white)
 if(w>2)box(x,y+(h>2?i*(h/2-5):0),z+(h==2?i*(d/2-5):0),w,h==2?4:10,h==2?10:4,white)
 }
 if(name=='front'){box(339,250,80,3,28,189,white);for(let i=0;i<4;i++)box(341,250,38+i*26,2,6,14,black)}
}
function cable(points,color,r=1.6){
 for(let j=0;j<points.length-1;j++){
 let a=points[j],b=points[j+1],u=mul(sub(b,points[j-1]||a),.4),v=mul(sub(points[j+2]||b,a),.4),prev=a
 for(let i=1;i<=8;i++){let t=i/8,q=t*t*(3-2*t),p=a.map((x,k)=>x*(1-q)+b[k]*q+u[k]*t*(1-t)**2-v[k]*t*t*(1-t));rod(prev,p,r,color,7);prev=p}
 }}
wires.forEach(([title,,,,,a,b,pin],i)=>{
 group('wire','wire'+i,b,[0,0,0],i==18?10:9)
 let path=i>=19?[a,[a[0],a[1],168],[254,a[1],166],[260,199,143],b]:i==18?[a,[280,178,147],[235,173,162],[190,170,161],b]:i==3?[a,[180,25,75],[225,10,48],b]:i==4?[a,[176,118,135],[245,157,60],[244,248,32],[136,248,30],b]:i==5?[a,[198,25,60],[240,20,35],b]:i==14?[a,[300,170,60],b]:[a,[262,a[1],32],...(i==1||i==2?[[254,-10,20],[b[0],-10,24]]:b[1]>210?[[256,248,26],[b[0],248,24]]:[[255,b[1],31]]),b]
 obj.path=path;cable(path,0x74bcff,i<3||i==18?3:1.4)
 if(i>=7&&i<=10){box(...add(b,[0,0,3]),5,2.5,6,blue)}
 if(pin=='12'||pin=='4'){let n=+pin;box(...add(b,[0,0,6]),n==12?9:18,n==12?50:9,12,white);box(...add(b,[0,0,13]),n==12?6:15,5,3,grey)}
})
// 단계와 경로가 참조하는 공통 결합점. 실제 좌표 측정값과 구분한다.
const joints=objects.map(o=>({
 uid:o.uid,part:o.id,region:o.center,phase:o.stage,
 approach:o.name==='ssd'?'X+ 삽입 후 Y 회전':o.name==='coolfan'?'X−':o.id==='wire'?'양끝 확인':o.name==='fan'&&o.center[1]<0?'Y+':'Z− 참고',
 motion:o.name==='lever'?['X',-1.6,0]:o.name==='lid'?['X',0,1.83]:o.name==='ssd'?['Y',-Math.PI/6,0]:o.name.startsWith('clip')?['X',-.98,.98]:null,
 caution:o.id==='wire'?'팬 회전면과 패널 사이 압착 금지':o.id==='board'?'실물 기둥 대조':'실측 전 외형 참고'
}))
