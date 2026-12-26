const $=s=>document.querySelector(s),canvas=$('canvas'),gl=canvas.getContext('webgl',{antialias:true,preserveDrawingBuffer:true})
let u; if(gl){
const prog=gl.createProgram()
function shader(type,s){let h=gl.createShader(type);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(prog,h)}
shader(gl.VERTEX_SHADER,`
attribute vec3 p,n,c;attribute float fx;
uniform vec3 ax,ay,az,cameraCenter,offset,pivot,axis;uniform vec2 scale;uniform float angle;
varying vec3 pos,col;varying float effect;
vec3 turn(vec3 a){return a*cos(angle)+cross(axis,a)*sin(angle)+axis*dot(axis,a)*(1.-cos(angle));}
void main(){
vec3 q=turn(p-pivot)+pivot+offset-cameraCenter;
gl_Position=vec4(dot(q,ax)*scale.x,-dot(q,ay)*scale.y,-dot(q,az)*.0007,1.);
vec3 N=turn(n);float light=.67+.29*abs(dot(N,normalize(vec3(.33,-.86,.54))))+.13*abs(dot(N,az));
col=c*light;effect=fx;pos=p;
}`)
shader(gl.FRAGMENT_SHADER,`
precision highp float;
varying vec3 pos,col;varying float effect;
uniform float opacity,tint,lit; uniform vec3 center,pick;
void main(){
vec3 rgb=col;
if(effect>.5&&effect<1.5&&lit>0.){
 vec3 a=pos-center;
 float t=length(a)*.037+(a.x+a.z)*.024+a.y*.015;
 rgb=mix(rgb,.735+.27*cos(vec3(t+1.,t+3.,t-1.)),.83);
}
if(effect>1.5){
 vec2 uv=effect<2.5?pos.xy:effect<3.5?pos.xz:pos.yz;
 float d=length(fract(uv/3.3)-.5);
 rgb*=.58+.42*smoothstep(.22,.43,d);
}
rgb=mix(rgb,tint<0.?vec3(.17,.94,.54):vec3(.23,.62,1.),abs(tint));
gl_FragColor=pick.x>=0.?vec4(pick,1.):vec4(rgb,opacity);
}`)
gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog)
let uniforms={}
u=function(name,...v){gl['uniform'+v.length+'f'](uniforms[name]??=gl.getUniformLocation(prog,name),...v)}
let data=[]
objects.forEach(o=>{o.start=data.length/10;o.len=o.data.length/10;for(let x of o.data)data.push(x);delete o.data})
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);data=null
for(let [i,name] of ['p','n','c','fx'].entries()){let a=gl.getAttribLocation(prog,name);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,i===3?1:3,gl.FLOAT,false,40,12*i)}
gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
}else $("#error").hidden=false
const views=['기본 시점','정면','후면','좌측면','우측면','위쪽','아래쪽','케이스 내부','뒷면 배선','작업 부위']
const angles=[[.56,.33],[pi/2,0],[-pi/2,0],[0,0],[pi,0],[0,pi/2],[0,-pi/2],[.12,.13],[pi,.12],[.4,.38]]
let yaw,pitch,zoom,cameraCenter,view,shift=[0,0],W,V,K,ax,ay,az,labels=true,alpha=1,hidden=new Set(),alone='',sel='',mode=0,wire=0,progress=0,playing=false,rate=1,issue=-1
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x))
function camera(v=0){
 view=v;shift=[0,0];[yaw,pitch]=angles[v]
 let s=mode==2?12:step
 cameraCenter=[164,125,80];zoom=1
 if(mode==1){cameraCenter=[180,135,110];zoom=.89-.35*explode}
 else if((v==0||v==9)&&s>0&&s<5){
 cameraCenter=[[0],[122,75,25],[98,145,25],[190,76,35],[140,80,100]][s]
 zoom=[1,3.55,2.85,2.15,1.45][s];yaw=[0,.36,.14,.66,.84][s];pitch=[0,.54,.68,.45,.38][s]
 }else if(v==9||alone){
 cameraCenter=alone?objects.find(o=>o.id==alone).center:wires[wire]&&s==9?wires[wire][6]:objects.find(o=>o.id==steps[s][3]).center
 zoom=alone?1.5:s==9?7:1.9
 }else if(v==0&&s==9){yaw=.14;pitch=.17;zoom=1.12}
 if(!mode&&v==0&&[5,6,7,8,10].includes(s)){cameraCenter=[164,125,126];zoom=.83}
 if(v==8||v==7)zoom=1.1
 draw()
}
function project(p){let q=sub(p,cameraCenter);return [W/2+shift[0]+K*dot(q,ax),V/2+shift[1]+K*dot(q,ay)]}
const panels=['left','right','top','front']
function pose(o){
 let {id,name,center,stage}=o,s=step,t=progress,a=1,off=[0,0,0],pivot=center,axis=2,angle=0,tint=0
 const all=mode==1||mode==2||s==0||issue>=0,expl=mode==1?explode:s==0&&!mode?.44*Math.sin(t*pi):0
 const panel=panels.includes(name),isBoard=['board','cpu','ssd','ram','cool'].includes(id)
 if(name=='cap'&&alone)return
 if(name.startsWith('slot')&&name!='slot3'){
 if(all||s>10||s==10&&t>.24||alone)return
 if(s==10){off[0]=-70*smooth(t*5);a=1-smooth(t*4.2)}
 }
 if(hidden.has(id)||alone&&id!==alone)return
 if(id=='wire'){
 let i=Number(name.slice(4))
 if(issue>=0?issues[issue][2]&&issues[issue][3]!==i:s==9&&mode!=2&&mode!=1?i!==wire:s==10&&!mode?i!==18:!([11,12].includes(s)&&!mode&&[0,1,3,4,11,13,18].includes(i)))return
 a=s==11?.8:1
 }else if(!all&&!alone){
 if(name=='cap'&&(s!=1||t>.94))return
 if(name=='cap'){let f=smooth(t*4)*(1-smooth((t-.68)*3.5));axis=0;pivot=[122,47,7];angle=f*1.83;off[2]=35*smooth((t-.83)*10)}
 if(s==5&&id!='case'||s<5&&!isBoard||s<stage&&id!='board'&&!(s==9&&wire==18&&id=='gpu'))return
 if(name=='bolt'&&s<6)return
 if(s==6&&isBoard)off=[6*(1-smooth(t/.6)),0,(1-smooth(t/.8))*184]
 if(s==6&&name=='bolt'){angle=t*25;off[2]=62*(1-smooth((t-.7)/.3))}
 if(s==11&&id=='case')a*=.35
 if(s==1){
 let f=smooth(t*4)*(1-smooth((t-.68)*3.5))
 if(id=='cpu')off[2]=65*(1-smooth((t-.27)/.4))
 if(name=='lid'){axis=0;pivot=[122,47,7];angle=f*1.83}
 if(name=='lever'){axis=0;pivot=[151,102,8];angle=-1.6*smooth(t*7)*(1-smooth((t-.84)*7))}
 }
 if(s==2){
 if(name=='shield'){let f=smooth(t*5)*(1-smooth((t-.79)*5));off=[-56*f,0,69*f];a=1-.92*f}
 if(id=='ssd'){angle=-pi/6*(1-smooth((t-.51)*4));axis=1;pivot=[54,145,4];let f=1-smooth((t-.21)*3.5);off=[40*f,0,23*f]}
 }
 if(s==3){if(id=='ram')off[2]=75*(1-smooth((t-(name=='ram0'?.08:.49))*2.65))
 if(name.startsWith('clip')){axis=0;angle=(name.includes('-')?1:-1)*.98*(1-smooth((t-(name[4]=='0'?.34:.74))*5))}}
 if(s==4&&name=='fastener'){angle=t*19;off[2]=32*(1-smooth(t*4))}
 if(s==4){if(name=='tower')off[2]=104*(1-smooth((t-.22)*2.5));if(name=='coolfan'){off[0]=92*(1-smooth((t-.6)*2.5));off[2]=60*(1-smooth((t-.32)*3.4))}}
 if(s==7&&id=='psu')off=[0,0,184*(1-smooth(t))]
 if(s==8&&stage==8)off=center[1]<0?[0,-85*(1-smooth(t)),0]:[0,0,180*(1-smooth(t))]
 if(s==10&&id=='gpu')off[2]=178*(1-smooth((t-.25)/.45))
 if(s==10&&name=='gpuLatch')angle=(1-smooth((t-.56)*7))*.6
 if(panel){
 let f=s==5?smooth((t-(name=='top'?0:name=='front'?.23:.5))*3):s==12?1-smooth((t-(name=='top'?.7:name=='front'?.47:.2))*3):1
 if(f>=1)return
 off=mul(o.spread,f*.66);if(['left','right'].includes(name)){axis=0;pivot=[163,267,center[2]];angle=(name=='left'?-1:1)*.17*Math.sin(f*pi);off[1]=-50*f}
 }
 if(stage==s&&id!='case'||s==6&&name=='pcb')tint=t>.97?-.31:.26
 }
 if(all&&name=='cap')return
 if(all){off=mul(o.spread,expl);if(panel&&!expl&&name=='left'&&mode!=2)return
 if(panel&&name=='top'&&mode!=2)a=.22
 if(expl&&panel)a=.12}
 if(view==7&&name=='left'||view==8&&name=='right')return
 if(id=='case')a*=alpha
 if(mode==2&&name=='left')a=.14
 if(mode==3&&id!='wire'&&id!=(sel||steps[s][3]))a*=.12
 if(s==9&&['psu','fans','reverse','cool'].includes(id)&&mode!=2)a*=.12
 if(sel&&sel==id)tint=.47
 if(issue>=0&&id!=sel&&id!='wire')a*=.16
 if(a<=0)return
 return {o,off,pivot,axis,angle,a,tint}
}
function draw(picking=false){
 W=canvas.clientWidth;V=canvas.clientHeight;if(!W||!V||!cameraCenter)return
 let d=Math.min(devicePixelRatio,2,1800/Math.max(W,V))
 if(!gl){fallback();return}
 if(canvas.width!=Math.round(W*d)||canvas.height!=Math.round(V*d)){canvas.width=Math.round(W*d);canvas.height=Math.round(V*d)}
 gl.viewport(0,0,canvas.width,canvas.height);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 K=Math.min(W/525,V/520)*zoom
 ax=[Math.cos(yaw),0,-Math.sin(yaw)];ay=[Math.sin(yaw)*Math.sin(pitch),Math.cos(pitch),Math.cos(yaw)*Math.sin(pitch)];az=cross([ax[0],ax[1],ax[2]],[ay[0],ay[1],ay[2]])
 u('ax',...ax);u('ay',...ay);u('az',...az);u('cameraCenter',...sub(cameraCenter,add(mul(ax,shift[0]/K),mul(ay,shift[1]/K))));u('scale',2*K/W,2*K/V);u('lit',step==0||mode==2||step==12?1:0)
 let list=objects.map(pose).filter(Boolean).sort((a,b)=>b.a-a.a)
 for(let {o,off,pivot,axis,angle,a,tint} of list){
 if(picking&&a<.3)continue
 gl.depthMask(a>=.99||picking);u('pick',picking?(objects.indexOf(o)+1)/255:-1,0,0)
 u('offset',...off);u('pivot',...pivot);u('axis',+(axis==0),+(axis==1),+(axis==2));u('angle',angle);u('opacity',a);u('tint',tint);u('center',...o.center)
 let frac=1
 if(o.id=='wire'&&!mode&&issue<0)frac=step==9?.06+.94*progress:step==10?clamp((progress-.7)/.3):step==11?.15+.85*progress:1
 gl.drawArrays(gl.TRIANGLES,o.start,Math.floor(o.len*frac/3)*3)
 }
 if(!picking)overlay(list)
}
function pick(x,y){
 if(!gl)return;draw(true);let p=new Uint8Array(4);gl.readPixels(Math.floor(x*canvas.width/W),Math.floor((V-y)*canvas.height/V),1,1,gl.RGBA,gl.UNSIGNED_BYTE,p);draw()
 return objects[p[0]-1]?.id
}
