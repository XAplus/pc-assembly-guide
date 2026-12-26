const icon=n=>'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8">'+icons[n]+'</svg>'
const b=(act,ico,title,cls='',only=false)=>'<button type="button" data-act="'+act+'" class="'+cls+(only?' icon':'')+'" title="'+title+'" aria-label="'+title+'">'+(ico?icon(ico):'')+(only?'':title)+'</button>'
const ib=(act,ico,title,on=false)=>b(act,ico,title,on?'active':'',true),num=x=>String(x).padStart(2,'0'),esc=t=>String(t??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const choose=(key,items,v)=>'<select aria-label="'+key+'" data-field="'+key+'">'+items.map((x,i)=>'<option value="'+i+'" '+(i==v?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select>'
const link=i=>'<a target="_blank" rel="noopener noreferrer" href="'+sources[i][1]+'">'+sources[i][0]+' ↗</a>'
const key='pcguide2',base={version:2,build:Object.values(parts).map(x=>x[1]).join('/'),step:0,checks:{},fields:{},notes:{},tests:{},fav:{},wire:0,action:0}
let db=structuredClone(base),saved=false
try{let t=localStorage.getItem(key);if(t&&validImport(JSON.parse(t))){db=JSON.parse(t);saved=true}}catch{}
let step=db.step,action=db.action,explode=.65,dir=1,repeat=false,spin=false,voice=false,last=0,photo='',timer,menu='',loopId,pan=false
wire=db.wire
function restorePosition(){
 const v=Number(fields()['pos'+step])
 progress=Number.isFinite(v)&&v>=0&&v<=1?v:step===9||checks().reduce?1:action/list().length
}
function remember(){
 fields()['pos'+step]=String(progress)
 fields()['action'+step]=String(action)
 if(step===9)fields().lastCable=String(wire)
 if(step>0)fields().lastStep=String(step)
}
function changeCable(index){
 if(!Number.isInteger(index)||!wires[index])return
 wire=index;mode=0;progress=1;playing=spin=false;issue=-1;sel=alone='';hidden.clear()
 save();side(false);camera();controls();speak()
}
const checks=()=>db.checks,fields=()=>db.fields,check=(k,t)=>'<label><input type="checkbox" data-check="'+k+'" '+(checks()[k]?'checked':'')+'><span>'+esc(t)+'</span></label>',field=(k,t,type='text')=>'<label style="display:block">'+t+'<input type="'+type+'" data-text="'+k+'" value="'+esc(fields()[k])+'"></label>'
function notify(t){$('#toast').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',3200)}
function save(){remember();Object.assign(db,{step,wire,action});try{localStorage.setItem(key,JSON.stringify(db));saved=true}catch{notify('저장 공간을 확인하고 JSON으로 내보내세요.')}}
function modal(title,html){let d=$('dialog');d.innerHTML='<div class="row"><h2 class="grow">'+title+'</h2>'+ib('close','x','닫기')+'</div>'+html;if(!d.open)d.showModal();d.scrollTop=0}
const complete=i=>steps[i][8].split('|').every((_,j)=>checks()['s'+i+'-'+j])&&(i!==12||safe())
const list=()=>steps[step][6].split('|')
const sourceIds=[2,0,0,0,3,2,2,2,2,0,0,2,0]
function header(){
 let done=steps.filter((s,i)=>complete(i)).length,pct=Math.round(100*done/steps.length)
 $('header').innerHTML=ib('nav','menu','조립 순서') .replace('class="','class="mobile ')+'<div class="brand">'+icon('box')+'PC Assembly Guide</div><div class="grow"></div><div class="row compact"><small>조립 진행률</small><div class="track"><div style="width:'+pct+'%"></div></div></div><b class="blue">'+pct+'%</b><div class="grow"></div><div class="row time mut">'+icon('clock-3')+'약 '+steps.reduce((s,e,i)=>s+(complete(i)?0:e[2]),0)+'분 남음</div>'+ib('voice',voice?'volume-2':'volume-x','음성 읽기',voice)+ib('settings','settings','설정')
 let pos=$('nav').scrollTop
 $('nav').innerHTML='<h3 class="row">'+icon('list-checks')+'조립 순서 <span class="grow"></span><small>'+done+' / 13</small></h3>'+steps.map(([title,i],j)=>'<button data-act="go:'+j+'" class="'+(step===j?'active':'')+'"><small>'+num(j+1)+'</small>'+icon(i)+(title)+'<span class="grow"></span>'+(complete(j)?'<span class="green">'+icon('circle-check-big')+'</span>':step===j?icon('chevron-right'):'')+'</button>').join('')+'<hr>'+b('parts','package','부품 및 호환성')+b('issues','circle-help','부팅 문제 해결')+b('after','monitor','설치 및 검사')+b('report','clipboard-check','내 리포트')+b('settings','settings','설정')
 $('nav').scrollTop=pos
 $('footer').innerHTML=(innerHeight<=550?ib('nav','menu','순서'):'')+b('prev','chevron-left','이전 단계','out')+'<div class="grow"></div><span><span class="blue">'+num(step+1)+'</span> <small>/ 13</small> <span class="compact">'+steps[step][0]+'</span></span><div class="grow"></div>'+b('next','chevron-right',checks().guided&&action<list().length-1?'다음 동작':step==12?'설치 센터':'다음 단계','primary')
 $('footer button[data-act=prev]').disabled=step===0
 document.body.classList.toggle('light',!!checks().light)
 document.documentElement.style.fontSize=checks().large?'18px':''
}
function side(reset=true){
 let el=$('aside'),pos=el.scrollTop,[title,,time,id,goal,tools,,danger,ck,bad]=steps[step],items=list()
 let html='<div class="row"><span class="badge">STEP '+num(step+1)+'</span><small>'+icon('clock-3')+' 약 '+time+'분 · '+(time>=9?'보통':'쉬움')+'</small><div class="grow"></div>'+ib('fav','tag','즐겨찾기',db.fav[step])+ib('fold','chevron-down','설명 접기').replace('class="','class="mobile ')+'</div><h1>'+title+'</h1><p>'+goal+'</p>'
 if(!step)html+='<div class="row">'+b('start','play','조립 시작','primary full')+b('resume','','이어서 하기','out')+'</div><div class="wrap">'+b('finish','pc-case','완성 모습')+b('go:9','cable','배선 찾기')+b('issues','circle-help','부팅 문제 해결')+'</div>'+b('parts','package','구매 부품 10종 · 14개 확인','out full')+'<div class="warning">'+icon('triangle-alert')+' <b>조립 전 확인</b><br>팬 5개와 파워 전용선 확인이 필요합니다. 허브는 규격 확인 후 결정하세요.'+b('safety','','준비 조건 확인 →','full')+'</div>'
 if(step>=7&&step!==9)html+=gateBanner()
 if(step==6||step==5)html+='<details><summary>보드 체결 단면 · 개념도</summary><svg viewBox="0 0 260 144" style="width:100%;height:auto"><rect x="16" y="103" width="220" height="10" fill="#a3acb8"/><path d="M65 100V69H99V100Z" fill="#dca93a"/><path d="M18 52H155V67H18Z" fill="#458e79"/><rect x="58" y="43" width="49" height="8" fill="#8093a8"/><path d="M66 24H98V40H88V88H76V40H66Z" fill="#ccd5eb"/><g font-size="12" fill="currentColor"><text x="122" y="30">A · 나사</text><text x="119" y="48">B · 와셔</text><text x="165" y="64">보드</text><text x="113" y="86">황동 기둥</text><text x="53" y="132">케이스 트레이</text></g></svg>실물 홀마다 맞는 기둥이 있는지 확인하세요. 도면과 다른 위치의 나사는 넣지 마세요.</details>'
 if(step==10)html+='<p>슬롯 덮개 수는 예시입니다. 카드의 실제 후면 브래킷 폭만큼만 제거하세요.</p>'
 if(step==8)html+=b('go:9','cable','팬 장착 전 배선 보기','out full')
 if(step==10&&!checks().g2)html+='<div class="warning danger">두께 자료 충돌 · 실물 대조 전에는 장착하지 마세요.</div>'
 if(step==7&&!checks().g1)html+='<div class="warning danger">전용선 출처 확인 전 연결 금지</div>'
 if(step==9)html+=cableUI()+gateBanner()
 if(step==12)html+=b('after','monitor','BIOS · Windows · 검사','out full')
 html+='<hr><h3 class="row">'+icon('wrench')+'준비물</h3><p>'+(step&&step!=9?parts[id][1]+'<br>':'')+tools+'</p><hr><div class="row"><h3 class="grow">조립 방법</h3><small>'+(action+1)+' / '+items.length+'</small></div><div id="motion" class="card">'+((step==12&&action>0&&!safe())?'전원 인가 보류 · 안전 항목부터 확인하세요.':items[action])+'<div class="row">'+ib('back','chevron-left','이전 동작')+'<div class="grow"></div>'+items.map((x,i)=>'<span class="'+(i==action?'blue':'mut')+'">●</span>').join('')+'<div class="grow"></div>'+ib('forward','chevron-right','다음 동작')+'</div></div><div class="warning">'+icon('triangle-alert')+' <b>주의사항</b><br>'+danger+'</div><details><summary>정상과 오류 비교</summary><p class="green">✓ '+ck.split('|').join(' · ')+'</p><p class="red">× '+bad+'</p>'+comparison(step)+'</details><h3>완료 확인</h3>'+ck.split('|').map((x,i)=>check('s'+step+'-'+i,x)).join('')+'<hr>'+link(sourceIds[step])+'<div class="wrap">'+b('photo','eye','사진 대조')+b('help','book-open','용어 찾기')+b('issues','circle-help','문제 해결')+'</div><textarea placeholder="이 단계에 메모 남기기" aria-label="단계 메모" id="note">'+esc(db.notes[step])+'</textarea>'
 el.innerHTML=html;el.scrollTop=reset?0:pos
 el.querySelector('[data-act=back]').disabled=!action;el.querySelector('[data-act=forward]').disabled=action>=items.length-1
}
const cableSections=[
 ['기본 전원과 냉각',[0,1,3,18]],
 ['전면 패널과 포트',[6,7,8,9,10,11,12,13]],
 ['쿨러 화면과 조명',[4,5]],
 ['추가 전원 · 실물 조건 확인',[2,17]],
 ['허브와 시스템 팬 · 호환 확인 후',[14,15,16,...Array.from({length:10},(_,i)=>19+i)]]]
function cableDirectory(){
 modal('배선 찾기','<input id="search" aria-label="케이블 또는 단자 찾기" placeholder="예: JFP1, USB, 전원, F3"><p>실물에 있는 선만 확인하세요. 일체형 F_PANEL과 분리형 스위치는 대안 관계입니다.</p>'+cableSections.map(([name,ids])=>'<section class="cgroup"><h3>'+name+'</h3>'+Array.from(/** @type {number[]} */(ids)).map(i=>'<button class="term cableRow '+(i===wire?'active':'')+'" data-act="cable:'+i+'"><span>'+wires[i][0]+'<small>'+wires[i][1]+' → '+wires[i][2]+' · '+wires[i][3]+'</small></span>'+(checks()['wire'+i]?'<span class="green">✓ 확인</span>':icon('chevron-right'))+'</button>').join('')+'</section>').join(''))
}
function cableUI(){
 let [title,start,end,pins,desc]=wires[wire]
 return '<div class="row"><h3 class="grow">케이블 선택</h3>'+b('cables','search','단자 찾기','out')+'</div><div class="row cablePicker">'+ib('cable:'+((wire+wires.length-1)%wires.length),'chevron-left','이전 케이블')+choose('배선',wires.map((w,i)=>(checks()['wire'+i]?'✓ ':'')+w[0]),wire)+ib('cable:'+((wire+1)%wires.length),'chevron-right','다음 케이블')+'</div>'+'<div class="card"><b class="blue">'+start+' → '+end+'</b><p>'+pins+' · '+desc+'</p>'+pinMap(wire)+wireNote(wire)+check('wire'+wire,'실물 양쪽 확인')+b('focus','focus','연결 위치 확대','out full')+'</div>'
}
function pinMap(i){
 if(i>=6&&i<=10)return '<b>보드 부품면 · 후면 포트 왼쪽</b><div class="pin">'+['2 LED+','4 LED−','6 전원','8 전원','10 없음','1 HDD+','3 HDD−','5 리셋','7 리셋','9 예약'].map((v,j)=>'<b class="'+([[2,3],[7,8],[0,1],[5,6]][i-7]?.includes(j)?'hot':j==4?'empty':'')+'">'+v+'</b>').join('')+'</div>1번은 왼쪽 아래입니다. 전원·리셋은 극성이 없습니다. '+link(0)
 if([0,1,2,17,18].includes(i))return '<p>잠금턱 기준 · 분할 모양만 비교</p><b class="blue">CPU　[4] [4]<br>PCIe　[ 6 ] [2]</b><p>파워 쪽 핀 배열은 표시하지 않습니다.</p>'
 if([5,16].includes(i)||i>=19&&i%2===0)return '<p class="green">✓ 5V ARGB　● ● × ●</p><p class="red">× 12V RGB　● ● ● ●</p>5V 표시부터 데이터, 빈칸, 접지 순입니다.'
 return ''
}
function controls(){
 if(!gl){fallback();return}
 $('#toolbar').innerHTML=choose('시점',views,view)+'<div class="float">'+ib('reset','rotate-ccw','시점 초기화')+ib('fullscreen','maximize','전체 화면')+'</div><div class="tools">'+ib('in','plus','확대')+ib('out','minus','축소')+ib('pan','move','화면 이동',pan)+ib('focus','focus','작업 부위 확대')+ib('more','settings','보기 설정')+'</div>'
 $('#modes').innerHTML=b('explode','boxes','분해도',mode==1?'active':'')+b('xray','scan-line','X-Ray',mode==3?'active':'')+b('labels','tag','라벨',labels?'active':'')+ib('more','settings','뷰어 설정')
 $('#player').innerHTML=ib('restart','rotate-ccw','다시 보기')+b('play',playing?'pause':'play',playing?'정지':'재생','primary',true)+'<small style="margin:0 6px" id="time"></small><input type="range" min="0" max="1000" value="'+progress*1000+'" id="seek" aria-label="재생 위치"><small class="compact">0:08</small>'+choose('속도',['0.25×','0.5×','1×','2×'],[.25,.5,1,2].indexOf(rate))+ib('reverse','rotate-cw','역재생',dir==-1)+ib('loop','unfold-horizontal','반복',repeat)
 $('#scene').classList.toggle('compare',!!photo)
 $('#reference').innerHTML=(photo?'<img alt="비교할 실물" src="'+photo+'"><br>':'') +'<span id="direction"></span>　'+(dir<0?'복습용 역재생':'위치 참고용')
 updateReference()
 $('#selection').innerHTML=sel&&parts[sel]?'<div class="card"><div class="row"><b class="grow">'+parts[sel][0]+'</b>'+ib('deselect','x','선택 해제')+'</div>'+parts[sel][1]+'<p>'+parts[sel][2]+'</p><div class="wrap">'+b('solo','box',alone?'전체 보기':'단독 보기')+b('hide','eye-off','숨기기')+'</div></div>':hidden.size?b('show','eye','모두 표시','out'):''
 sync()
}
function sync(){
 if(!gl)return
 $('#seek').value=progress*1000
 let btn=$('#player button[data-act=play]'),title=playing?'정지':'재생'
 if(btn.title!==title){btn.title=title;btn.setAttribute('aria-label',title);btn.innerHTML=icon(playing?'pause':'play')}
 $('#time').textContent='0:'+num(Math.round(progress*8))
}
function updateReference(){
 let x=$('#direction')
 if(!x)return
 x.textContent=Math.abs(Math.cos(yaw))<.12?(Math.sin(yaw)>0?'케이스 정면':'후면 포트 쪽'):Math.cos(yaw)<0?'← 앞쪽　·　후면 포트 →　좌우 반전':'← 후면 포트　·　앞쪽 →'
}
function overlay(items){
 updateReference()
 let lines='',tags='',w=W<520?74:94,small=V<400
 function label(p,name,x,y,color='#65afff'){
 let [a,d]=project(p);if(!isFinite(a)||a<0||a>W||d<0||d>V)return
 x=clamp(x,w/2+4,W-w/2-4);y=clamp(y,62,V-80)
 lines+='<path d="M'+a+' '+d+' L'+(x+(x>a?-w*.64:w*.64))+' '+y+' H'+x+'" fill="none" stroke="'+color+'"/><circle cx="'+a+'" cy="'+d+'" r="4" fill="'+color+'" stroke="white"/>'
 tags+='<rect x="'+(x-w/2)+'" y="'+(y-14)+'" width="'+w+'" height="28" rx="7" fill="#172333" stroke="#58728e"/><text x="'+x+'" y="'+(y+4)+'" text-anchor="middle" font-size="'+(small?10:12)+'" font-weight="600" fill="#f8fbff">'+esc(name)+'</text>'
 }
 const part=(name,txt,x,y)=>{let item=items.find(i=>i.o.name==name);if(item)label(add(item.o.center,item.off),txt,W*x,V*y)}
 if(labels&&!alone){
 if(step==9&&mode==0){let v=wires[wire];label(v[5],'출발',W*.81,V*.32);label(v[6],v[2].slice(0,11),W*.19,V*.65,'#35d07f')}
 else if(mode||step==0||step>=5){part('tower','CPU 쿨러',.14,.31);part('gpu','그래픽카드',.14,.68);part('psu','파워',.87,.59);if(step==5)part('frame','C6 MAX',.15,.46)}
 else if(step==3){part('ram0','DIMMA2',.17,.36);part('ram1','DIMMB2',.78,.63)}
 else{part(['','cpu','ssd','','tower'][step],parts[steps[step][3]][0],.17,.37);part(['','socket','shield','','coolfan'][step],['','AM5','방열판','','팬'][step],.8,.6)}
 }
 if(step==9&&!mode&&!alone){
 const [a,b]=[wires[wire][5],wires[wire][6]].map(project)
 for(let [p,c] of [[a,'#65afff'],[b,'#35d07f']])lines+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="9" fill="none" stroke="'+c+'" stroke-width="2"/>'
 }
 if([1,4].includes(step)&&!mode){let [x,y]=project(step==1?[151,43,9]:[95,29,16]);lines+='<path d="M'+(x-15)+' '+y+'a15 15 0 1 1 15 15" fill="none" stroke="#ffb84d" stroke-width="2" marker-end="url(#arrow)"/>'}
 if(!mode&&step&&step!=9&&step!=5&&step<11){
 for(let {o,off} of items)if(o.stage==step&&Math.hypot(...off)>3&&o.name!='bolt'&&(step!=6||o.name=='pcb')){
 let a=project(add(o.center,off)),c=project(o.center);lines+='<path d="M'+a.join(' ')+' L'+c.join(' ')+'" stroke="#75c2ff" stroke-width="2.5" stroke-dasharray="6 5" marker-end="url(#arrow)"/><circle cx="'+c[0]+'" cy="'+c[1]+'" r="10" fill="none" stroke="#35d07f" stroke-width="2"/>'
 }}
 $('#labels').innerHTML='<svg><defs><marker id="arrow" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#35d07f"/></marker></defs>'+lines+tags+'</svg>'
}
function fallback(){
 $('#toolbar').hidden=true;$('#modes').hidden=true;$('#player').innerHTML='<small>WebGL 미지원 · 오른쪽 또는 아래 설명을 이용하세요.</small>'
 $('#labels').innerHTML='<div style="position:absolute;top:33%;left:15%;width:70%" class="card">CPU_PWR2　CPU_PWR1　 CPU_FAN1<hr>후면 포트　 AM5　 A1 <b class="blue">A2</b> B1 <b class="blue">B2</b><br>M2_1　　　　 ATX_PWR1<br>PCI_E1<hr>JAUD1　JUSB1　JUSB3　JFP1</div>'}
function go(i){
 remember()
 step=clamp(i,0,12)
 const lastAction=Number(fields()['action'+step]),lastCable=Number(fields().lastCable)
 action=Number.isInteger(lastAction)&&lastAction>=0&&lastAction<list().length?lastAction:0
 restorePosition();dir=1;playing=spin=false;mode=0;issue=-1;alone=sel='';hidden.clear();alpha=1;wire=step===9?(Number.isInteger(lastCable)&&wires[lastCable]?lastCable:6):0
 $('#grid').classList.remove('fold');$('nav').classList.remove('open');save();render();speak()
}
function render(){header();side();camera();controls()}
function animate(t){
 let dt=Math.min(80,t-last);last=t
 if(spin)yaw+=dt*.0003
 if(playing){progress+=dir*dt*rate/8000;if(progress>=1||progress<0){progress=repeat?(dir>0?0:1):clamp(progress);playing=repeat;if(!repeat)save();controls()}sync()}
 draw();if(playing||spin)loopId=requestAnimationFrame(animate)
}
function run(){cancelAnimationFrame(loopId);last=performance.now();loopId=requestAnimationFrame(animate)}
function speak(){if('speechSynthesis'in window){speechSynthesis.cancel();if(voice){let s=new SpeechSynthesisUtterance(step==12&&!safe()?'전원 인가 보류':step==9?wires[wire][4]:list()[action]);s.lang='ko-KR';speechSynthesis.speak(s)}}else notify('음성 미지원 · 화면 설명을 읽어 주세요.')}
function selectPart(id){if(id=='wire'){side();return}sel=id||'';controls();draw()}
function act(a){
 let [k,val]=a.split(':'),n=Number(val),d=$('dialog')
 if(d.open&&!['close','noop'].includes(k))d.close()
 if(k=='go')return go(n)
 if(k=='nav')return $('nav').classList.toggle('open')
 if(k=='close')return d.close()
 if(k=='fold'){let folded=$('#grid').classList.toggle('fold');$('aside').scrollTop=0;let btn=$('[data-act=fold]');btn.innerHTML=icon(folded?'plus':'chevron-down');btn.setAttribute('aria-label',folded?'설명 펼치기':'설명 접기');return}
 if(k=='prev')return go(step-1)
 if(k=='next'&&checks().guided&&step===12&&!safe())return extra('safety')
 if(k=='next'&&checks().guided&&action<list().length-1)return act('forward')
 if(k=='next'&&checks().guided&&!complete(step)){
  $('#grid').classList.remove('fold')
  $('aside').querySelector('input[data-check^="s"]:not(:checked)')?.scrollIntoView({block:'center'})
  return notify('실물 확인 항목을 먼저 점검하세요.')
 }
 if(k=='next')return step==12?extra('after'):go(step+1)
 if(k=='start')return extra('parts')
 if(k=='resume')return saved?goResume():extra('report')
 if(k=='cable')return changeCable(n)
 if(k=='cables')return cableDirectory()
 if(k=='forward'||k=='back'){playing=false;action=clamp(action+(k=='forward'?1:-1),0,list().length-1);progress=action/list().length;side(false);save();header();speak()
 if(checks().guided){$('#grid').classList.remove('fold');$('#motion')?.scrollIntoView({block:'nearest'})}}
 else if(k=='fav'){db.fav[step]=!db.fav[step];save();side(false)}
 else if(k=='voice'){voice=!voice;speak();header()}
 else if(k=='play'||k=='restart'||k=='reverse'){
 if(!gl)return notify('WebGL이 필요한 기능입니다.')
 if(mode||issue>=0){mode=0;issue=-1;sel='';camera()}
 if(k=='reverse')dir=-dir
 if(k=='restart'){dir=1;progress=0}
 if(dir==1&&progress==1||dir==-1&&!progress)progress=dir==1?0:1
 playing=k=='play'?!playing:true;if(!playing)save();run()
 }else if(k=='loop')repeat=!repeat
 else if(k=='fullscreen'){if(document.fullscreenElement)document.exitFullscreen();else if($('#scene').requestFullscreen)$('#scene').requestFullscreen().catch(()=>notify('전체 화면 권한을 확인하세요.'));else notify('기기 가로 모드를 사용하세요.')}
 else if(k=='reset'||k=='focus'){spin=false;if(k=='focus')mode=0;camera(k=='reset'?0:9)}
 else if(k=='explode'||k=='xray'||k=='finish'){let m={explode:1,xray:3,finish:2}[k];mode=mode==m?0:m;playing=false;sel=alone='';issue=-1;camera()}
 else if(k=='in'||k=='out')zoom=clamp(zoom*(k=='in'?1.25:.8),.2,12)
 else if(k=='pan')pan=!pan
 else if(k=='labels')labels=!labels
 else if(k=='deselect'||k=='show'){sel=alone='';issue=-1;hidden.clear();if(k=='show'){mode=0;alpha=1}camera()}
 else if(k=='solo'){alone=alone?'':sel;mode=0;camera();if(alone){let o=objects.find(o=>o.id==sel);cameraCenter=o.center;zoom=({cpu:5,ram:2.2,ssd:3,cool:1.65,gpu:1.5,psu:1.6,board:1.25,case:.92}[sel]||1)}}
 else if(k=='hide'){hidden.add(sel);alone=sel='';camera()}
 else if(k=='spin'){spin=!spin;run()}
 else if(k=='before'||k=='end'){playing=false;progress=k=='end'?1:0}
 else if(k=='more')return modal('보기 설정','<div class="wrap">'+b('spin','rotate-cw',spin?'회전 멈춤':'자동 회전')+b('finish','box',mode==2?'단계 보기':'완성 모습')+b('before','','조립 전')+b('end','','조립 후')+b('pan','move',pan?'회전 조작':'이동 조작')+b('show','eye','전체 복원')+'</div><label>케이스 불투명도<input type="range" value="'+alpha+'" min="0" max="1" step=".05" id="alpha"></label><label>분해 간격<input type="range" id="explode" value="'+explode+'" min="0" max="1" step=".05"></label><p>드래그 회전 · 우클릭 이동 · 두 손가락 이동 및 줌 · 부품 클릭으로 단독 보기. 역재생은 복습용입니다.</p>')
 else return extra(k,n)
 controls();draw()
}
function goResume(){
 let recent=Number(fields().lastStep)
 if(Number.isInteger(recent)&&recent>0&&steps[recent])return go(recent)
 let i=steps.findIndex((s,i)=>!complete(i));if(i>0)go(i);else if(i<0)extra('report');else if(Object.keys(checks()).length){$('aside').scrollTop=$('aside').scrollHeight;notify('조립 준비의 미확인 항목을 확인하세요.')}else extra('report')}
document.addEventListener('click',e=>{if(!(e.target instanceof Element))return;let a=e.target.closest('[data-act]');if(a)act(a.getAttribute("data-act"))})
document.addEventListener('change',e=>{
 if(!(e.target instanceof HTMLInputElement||e.target instanceof HTMLSelectElement))return;let x=e.target,{check:k,field:f}=x.dataset
 if(k){checks()[k]=x instanceof HTMLInputElement&&x.checked;save();header();if(!$('dialog').open&&step>=7)side(false);onCheck(k);return}
 if(f=='시점'){spin=false;camera(+x.value);controls()}
 else if(f=='속도')rate=[.25,.5,1,2][x.value]
 else if(f=='배선')changeCable(+x.value)
 else if(x.id=='seek')save()
 else changed(x)
})
document.addEventListener('input',e=>{
 if(!(e.target instanceof HTMLInputElement||e.target instanceof HTMLTextAreaElement))return
 let x=e.target
 if(x.id=='seek'){playing=false;progress=+x.value/1000;sync();draw()}
 if(x.id=='alpha'){alpha=+x.value;draw()}
 if(x.id=='explode'){explode=+x.value;mode=1;camera();controls()}
 if(x.id=='note'){db.notes[step]=x.value;save()}
 if(x.dataset.text){fields()[x.dataset.text]=x.value;save();if(menu=='safety')updateReview();if(menu=='tests')refreshTests();if(menu=='safety'||menu=='tests'){header();side(false)}}
 if(x.id=='search')document.querySelectorAll('.term').forEach(y=>y.toggleAttribute('hidden',!y.textContent.toLowerCase().includes(x.value.toLowerCase())))
})
let fingers=new Map(),moved=0
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointerdown=e=>{spin=false;canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY]);moved=fingers.size>1?10:0}
canvas.onpointermove=e=>{
 let prev=fingers.get(e.pointerId);if(!prev)return
 let q=[e.clientX,e.clientY],delta=sub(q,prev),[dx,dy]=delta; moved+=Math.hypot(dx,dy)
 if(fingers.size>1){let other=[...fingers].find(([id])=>id!=e.pointerId)[1];zoom=clamp(zoom*Math.hypot(...sub(q,other))/Math.max(1,Math.hypot(...sub(prev,other))),.2,12);shift=add(shift,mul(delta,.5))}
 else if(pan||e.buttons==2||e.shiftKey)shift=add(shift,delta)
 else {yaw-=dx*.009;pitch=clamp(pitch+dy*.009,-pi/2,pi/2)}
 fingers.set(e.pointerId,q);draw()
}
canvas.onpointercancel=e=>fingers.delete(e.pointerId)
canvas.onpointerup=e=>{fingers.delete(e.pointerId);if(moved<5)selectPart(pick(e.offsetX,e.offsetY))}
canvas.onwheel=e=>{e.preventDefault();spin=false;zoom=clamp(zoom*Math.exp(-e.deltaY*.0015),.2,12);draw()}
document.onkeydown=e=>{if(!(e.target instanceof Element)||$('dialog').open||e.target.matches('input,textarea,select,button'))return
 let a={' ':'play','+':'in','-':'out','r':'reset','[':'prev',']':'next'}[e.key]
 if(a){e.preventDefault();act(a)}else if(e.key.startsWith('Arrow')){e.preventDefault();yaw+=e.key=='ArrowRight'?.15:e.key=='ArrowLeft'?-.15:0;pitch+=e.key=='ArrowUp'?.1:e.key=='ArrowDown'?-.1:0;draw()}}
restorePosition()
if(typeof window.addEventListener==='function')window.addEventListener('pagehide',()=>save())
new ResizeObserver(()=>draw()).observe(canvas)
render()
