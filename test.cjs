const fs=require('fs'),vm=require('vm'),assert=require('assert/strict')
const source=fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0]
let store={},draws=0
const gl=new Proxy({getProgramParameter:()=>true,getShaderParameter:()=>true,drawArrays:(t,s,n)=>{assert(Number.isFinite(n));draws++},uniform3f:(l,...args)=>args.forEach(n=>assert(Number.isFinite(n),JSON.stringify(args)))},{get:(o,k)=>o[k]||(()=>0)})
function test(code,width=1100,height=800){
 let nodes={},q=s=>nodes[s]??={setAttribute(){},scrollIntoView(){},hidden:false,scrollTop:0,clientWidth:width,clientHeight:height,style:{},value:'',classList:{remove(){},toggle(){}},querySelector:q,addEventListener(){},getContext:()=>width===1?null:gl,showModal(){this.open=true},close(){this.open=false}}
 let ctx={console,assert,document:{querySelector:q,addEventListener(){},body:q('body'),documentElement:q('root')},devicePixelRatio:1,innerHeight:height,innerWidth:width,ResizeObserver:class{observe(){}},structuredClone,localStorage:{getItem:k=>store[k],setItem:(k,v)=>store[k]=v},setTimeout(){},clearTimeout(){},window:{},navigator:{},matchMedia:()=>({matches:false})}
 vm.runInNewContext(source+'\n;'+code,ctx)
}
test(`go(3);assert($('aside').innerHTML.includes('DIMMA2'));assert($('#labels').innerHTML.includes('DIMMB2'));checks()['s3-0']=checks()['s3-1']=true;save()`)
test(`assert(step===3&&complete(3));go(9);wire=7;side();assert($('aside').innerHTML.includes('6·8'));checks().wire7=true;save()`)
test(`assert(step===9&&wire===7&&checks().wire7);assert(!complete(9));assert(!safe())`)
console.log('RAM / POWER SW / restore OK',draws)
test(`
assert.equal(wires.length,29)
assert.equal(new Set(objects.map(o=>o.uid)).size,objects.length)
assert.equal(objects.filter(o=>o.name=='fan').length,5)
assert.equal(objects.filter(o=>o.id=='ram').length,2)
for(let i=0;i<wires.length;i++){
 wire=i;let o=objects.find(x=>x.name=='wire'+i);assert(o&&pose(o))
 assert.deepEqual(o.path[0],wires[i][5]);assert.deepEqual(o.path.at(-1),wires[i][6]);assert(o.path.every(x=>x.length===3&&x.every(Number.isFinite)))
 assert(cableUI().includes(wires[i][2]))
}
for(let i=0;i<steps.length;i++){
 go(i);assert(parts[steps[i][3]]);assert(sources[sourceIds[i]])
 for(let p of [0,.25,.5,.75,1]){progress=p;draw()}
 assert($('aside').innerHTML.includes(steps[i][0]))
 for(let m=0;m<4;m++){mode=m;for(let v=0;v<10;v++)camera(v)}
}
for(let k of ['parts','safety','after','drivers','tests','report','csv','photo','issues','sources','help','settings']){extra(k);assert($('dialog').innerHTML.length>100)}
for(let i=0;i<issues.length;i++){extra('issue',i);assert.equal(sel,issues[i][1])}
let f=fields(),c=checks();gates.forEach((_,i)=>c['g'+i]=true);hubConditions.forEach((_,i)=>c['hub'+i]=true)
assert(!safe())
Object.assign(f,{mport:'1',mtotal:'3',mcount:'5'})
for(let i=0;i<5;i++){f['mrun'+i]='0.2';f['mpeak'+i]='0.4'}
assert(safe());for(let k of ['g0','g1','g2','g4','hub0','hub1','hub2','hub3']){c[k]=false;assert(!safe());c[k]=true}
for(let [k,v] of [['mpeak1',''],['mrun1',''],['mport','0.1'],['mtotal','1'],['mcount','4'],['mpeak2','-1'],['mrun0','foo']]){let old=f[k];f[k]=v;assert(!safe());f[k]=old}
c.lights=true;assert(!safe());c.lights=false
assert.equal(assess('','건','건',true,false,false),0)
assert.equal(assess('0','건','건',true,false,false),2)
assert.equal(assess('1','건','건',true,false,false),4)
assert.equal(assess('42','V','°C',true,false,false),1)
assert.equal(assess('0','건','건',true,false,true),1)
assert.equal(assess('95','°C','°C',true,false,false),4)
assert(!readyLoad())
const a=parseCSV('Time;CPU\\n10:00;0\\n10:01;\\n10:02;"2,5"',';')
let z=summarize(a,1,true);assert.equal(z.avg,1.25);assert.equal(z.count,2);assert.equal(z.min,0)
for(let s of ['a','a,b\\nx','a,b\\nx,"3'])assert.throws(()=>parseCSV(s,','))
assert(validImport(db));assert(!validImport({...db,build:'unknown'}));assert(!validImport({...db,version:1}));assert(!validImport({...db,step:66}))
assert(reportText().includes('검사'))
`)
for(let [w,h] of [[360,370],[390,410],[750,270],[768,620],[1280,640],[1600,900]])test(`for(let i of [0,1,3,9,10,12]){go(i);assert(!$('#labels').innerHTML.includes('NaN'));assert(K>0)}`,w,h)
console.log('Simulation OK · draw calls',draws)
test(`go(9);changeCable(6);assert($('#labels').innerHTML.includes('JFP1'));assert(cableUI().includes('10 없음'))`,1,460)
test(`
const component=n=>objects.find(x=>x.name===n)
assert.equal(joints.length,objects.length)
go(3)
for(let n of ['ram0','ram1']){
 let o=component(n);progress=0;assert(pose(o).off[2]>0);progress=1;assert.equal(pose(o).off[2],0)
 assert(Math.abs(o.center[0]-(n=='ram0'?188.4:207.2))<.01)
}
go(2);progress=.51;assert(Math.abs(pose(component('ssd')).angle+Math.PI/6)<.001)
go(1);progress=.5;assert(pose(component('lever')).angle<0);progress=1;assert(!pose(component('cap')))
go(10);progress=.2;assert(pose(component('gpu')).off[2]>160);progress=1;assert.equal(pose(component('gpu')).off[2],0)
const c1=component('tower'),c2=component('coolfan')
assert(c1.center[0]+23<=c2.center[0]-12.5)
assert(c2.center[0]+12.5<component('ram0').center[0]-1.6)
assert(component('gpu').center[0]+120<component('psu').center[0]-43)
assert(component('gpu').center[1]+25<objects.find(x=>x.id==='reverse').center[1]-12.5)
const wiresUsed=[0,1,2,3,4,5,6,11,12,13,15,16,17,18,...Array.from({length:10},(_,i)=>19+i)]
assert.equal(new Set(wiresUsed.map(i=>wires[i][2])).size,wiresUsed.length)
assert.deepEqual(wires[1][6],[67,6,14]);assert.deepEqual(wires[2][6],[49,6,14])
assert(wires[7][4].includes('6·8'));assert(wires[8][4].includes('5·7'))
assert(wires[9][4].includes('2번 +'));assert(wires[10][4].includes('1번 +'))
assert.equal(reportText().includes('undefined'),false)
`)
console.log('Fallback, selected centerlines, nominal gaps and connector references OK')
store={}
test(`
go(9);assert.equal(wire,6)
changeCable(7);action=1;progress=.437;save();go(0)
assert.equal(fields().lastStep,'9')
`)
test(`
goResume();assert.equal(step,9);assert.equal(wire,7);assert.equal(action,1);assert.equal(progress,.437)
assert.equal(new Set(cableSections.flatMap(s=>s[1])).size,wires.length)
cableDirectory();assert($('dialog').innerHTML.includes('JFP1'));act('cable:15');assert.equal(wire,15)
checks().guided=true;checks()['s9-0']=checks()['s9-1']=true
assert(!safe());assert(complete(9));act('next');assert.equal(step,10)
act('next');assert.equal(action,1);assert.equal(step,10)
go(12);act('next');assert.equal(menu,'safety');assert(!complete(12))
assert.equal(assess('2','개','개',true,false,false),3)
assert.equal(assess('0','개','개',true,false,false),2)
assert(loadSummary('m').includes('미확인'))
let f=fields();Object.assign(f,{mport:'0.5',mtotal:'1',mcount:'5'})
for(let i=0;i<5;i++){f['mrun'+i]='0.15';f['mpeak'+i]='0.25'}
assert(loadSummary('m').includes('총 한도 초과'))
f.mpeak3='0.75';assert(loadSummary('m').includes('F4 포트당 한도 초과'))
assert(safetyUI().includes('load-m'))
`)
console.log('Resume, cable directory, guided navigation, fan limits and warning counts OK')
test(`
fields().val0='1';checks().stop0=true;assert.equal(result(0),4)
assert(testAdvice(5).includes('멈추고'));checks().stop0=false;assert.equal(result(0),3)
fields().val4='1';refreshTests();assert.equal($('#verdict4').textContent,'중단·점검');assert($('#advice5').innerHTML.includes('멈추고'))
`)
