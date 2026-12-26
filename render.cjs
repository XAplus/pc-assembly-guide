const fs=require('fs'),vm=require('vm'),zlib=require('zlib')
const mod=['data','model','renderer'].map(x=>fs.readFileSync('src/'+x+'.js','utf8')).join('\n;\n')
let c={document:{querySelector:()=>({getContext:()=>null})},console}
vm.runInNewContext(mod+';let step=0,explode=0;this.show=(s,t)=>{step=s;progress=t;camera();return [objects.map(pose).filter(Boolean),yaw,pitch,cameraCenter,zoom]}',c)
let [list,yaw,pitch,center,zoom]=c.show(+process.argv[2]||0,+process.argv[3]||0)
let sy=Math.sin(yaw),cy=Math.cos(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch)
let W=740,H=740,buf=Buffer.alloc(H*(W*3+1)),depth=new Float32Array(W*H).fill(-999)
for(let i=0;i<W*H;i++){let pos=1+3*i+Math.floor(i/W);buf[pos]=26;buf[pos+1]=33;buf[pos+2]=45}
for(let {o,off,angle,axis,pivot,a,tint} of list){
 let d=o.data
 function pt(i){let p=[d[i],d[i+1],d[i+2]],j=(axis+1)%3,k=(axis+2)%3,r=p[j]-pivot[j],s=p[k]-pivot[k]
 p[j]=pivot[j]+r*Math.cos(angle)-s*Math.sin(angle);p[k]=pivot[k]+r*Math.sin(angle)+s*Math.cos(angle)
 let [x,y,z]=p.map((q,l)=>q-center[l]+off[l])
 return [370+zoom*(cy*x-sy*z)*1.45,370+zoom*(sy*sp*x+cp*y+cy*sp*z)*1.45,sy*cp*x-sp*y+cy*cp*z]}
 for(let i=0;i<d.length;i+=30){
 let [x,y,z]=pt(i),[a1,b,c]=pt(i+10),[e,f,g]=pt(i+20),det=(b-f)*(x-e)+(e-a1)*(y-f)
 if(Math.abs(det)<.001)continue
 let rgb=d.slice(i+6,i+9).map(v=>v*(.68+.29*Math.abs(.33*d[i+3]-.86*d[i+4]+.54*d[i+5])+.13*Math.abs(sy*cp*d[i+3]-sp*d[i+4]+cy*cp*d[i+5])))
 if(d[i+9]==1){let [x,y,z]=d.slice(i,i+3).map((q,j)=>q-o.center[j]),t=Math.hypot(x,y,z)*.037+(x+z)*.024+y*.015;rgb=[1,3,-1].map(v=>.735+.27*Math.cos(t+v))}
 for(let Y=Math.max(0,Math.ceil(Math.min(y,b,f)));Y<=Math.min(739,Math.max(y,b,f));Y++)for(let X=Math.max(0,Math.ceil(Math.min(x,a1,e)));X<=Math.min(739,Math.max(x,a1,e));X++){
 let u=((b-f)*(X-e)+(e-a1)*(Y-f))/det,v=((f-y)*(X-e)+(x-e)*(Y-f))/det,w=1-u-v;if(Math.min(u,v,w)<0)continue
 let D=u*z+v*c+w*g,index=Y*W+X;if(depth[index]>=D)continue;depth[index]=D
 for(let j=0;j<3;j++){let I=1+index*3+Y+j;buf[I]=Math.min(255,buf[I]*(1-a)+255*a*rgb[j]*(d[i+9]>1?.83:1))}
 }}
}
function int(x){let b=Buffer.alloc(4);b.writeUInt32BE(x);return b}
function chunk(name,b){let x=Buffer.concat([Buffer.from(name),b]);return Buffer.concat([int(b.length),x,int(zlib.crc32(x))])}
fs.writeFileSync('preview.png',Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([int(W),int(H),Buffer.from([8,2,0,0,0])])),chunk('IDAT',zlib.deflateSync(buf)),chunk('IEND',Buffer.alloc(0))]))
