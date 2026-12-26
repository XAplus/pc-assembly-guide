const gates=['실물이 C6 MAX, PRO B850M-A WIFI와 일치 · 소켓 파손 없음','전원선 분리 상태에서 조립 · PSU 동봉 전용선 출처와 포트 확인','카드 모델·두께·실제 8핀 1개와 하단·측판 여유 확인','24핀 · CPU_PWR1 · GPU 전원 잠금과 추가 전원 요구 확인','쿨러 필름 제거 · 열전달재 · CPU_FAN1 · 팬 정격 확인','스탠드오프 일치 · 남은 나사 없음 · 선과 팬 분리','RAM 양끝과 GPU 걸쇠 · 모니터를 카드에 연결 · 입력 선택 확인','전면 버튼 JFP1과 내부 AC 연장선 연결','사용하지 않는 LED 선은 모터와 분리하고 절연 · 연결한 경우 5V와 용량 확인']
function safe(){return !Object.keys(parts).some(id=>fields()['replacement'+id]?.trim())&&!assessment.some((_,i)=>result(i)===4)&&gates.every((_,i)=>checks()['g'+i]===true)&&powerStatus('m')&&(!checks().lights||powerStatus('l'))}
function gateBanner(){return '<div class="warning '+(safe()?'':'danger')+'">'+(safe()?'사용자 대조 기록 있음 · 실물 보증 아님':'전원 인가·부하 검사 보류')+b('safety','shield-check','안전 확인','full')+'</div>'}
const hubConditions=['표준 분리 단자 · 전용 규격 아님 · 모터 12V / 조명 5V 확인','SATA 급전으로 모터 전원 공급 · 보드 역급전 없음 · 허브 입력 및 파워 전용선 용량 대조','PWM 제어선 1개와 RPM 기준 포트 확인 · SYS_FAN1 신호선 부하 1A 이내','팬 5개 각각 1포트 사용 · 분기와 연쇄 없음']
function powerReview(k,f=fields(),c=checks()){
 const errors=[]
 const read=x=>/^\d+(\.\d+)?$/.test(f[k+x])&&Number.isFinite(+f[k+x])&&+f[k+x]>0?+f[k+x]:NaN
 const port=read('port'),total=read('total'),count=read('count')
 const levels=fanspec.map((_,i)=>Math.max(read('run'+i),read('peak'+i)))
 const fmt=n=>Number(n.toPrecision(7))
 const sum=levels.reduce((a,b)=>a+b,0)
 if(!hubConditions.every((_,i)=>c['hub'+i]===true))errors.push('허브 확인 항목이 남았습니다.')
 if(k==='l'&&!c.ledSafe)errors.push('5V 별도 급전과 동기화 한도를 대조하세요.')
 if(!Number.isFinite(port)||!Number.isFinite(total))errors.push('포트당 한도와 총 한도를 A 단위로 입력하세요.')
 if(!Number.isInteger(count)||count<levels.length)errors.push('제조사 허용 수량이 5개 이상인지 확인하세요.')
 const missing=[],over=[]
 levels.forEach((x,i)=>{if(!Number.isFinite(x))missing.push('F'+(i+1));else if(x>port)over.push('F'+(i+1))})
 if(missing.length)errors.push(missing.join(' · ')+' 최대 또는 기동 전류 미확인')
 if(over.length)errors.push(over.join(' · ')+' 포트당 한도 초과')
 if(Number(sum.toPrecision(15))>total)errors.push('총 한도 초과')
 let totalText=Number.isFinite(sum)&&Number.isFinite(total)?'팬별 큰 값의 합 '+fmt(sum)+' A / 허브 한도 '+fmt(total)+' A':'합산 대기'
 return {ok:errors.length===0,errors,totalText}
}
function powerStatus(k,f=fields(),c=checks()){return powerReview(k,f,c).ok}
function loadSummary(k){
 const review=powerReview(k)
 return '<b>'+review.totalText+'</b><br>'+(review.ok?'<span class="green">✓ 입력한 한도 이내 · 실물 대조 필요</span>':review.errors.map(x=>'· '+x).join('<br>'))
}
function updateReview(){
 for(let k of ['m','l']){
  let el=$('#load-'+k),status=$('#limit-'+k)
  if(el)el.innerHTML=loadSummary(k)
  if(status)status.textContent=powerStatus(k)?'입력 한도 이내':'검토 필요'
 }
 let p=$('#gateStatus');if(p)p.textContent=safe()?'입력 조건 일치 · 현장 점검이 우선입니다.':'전원 인가·부하 검사 보류 · 미확인 항목과 한도를 대조하세요.'
}
function safetyUI(){
 let group=(k,title)=>'<details><summary>'+title+' · <span id="limit-'+k+'">'+(powerStatus(k)?'입력 한도 이내':'검토 필요')+'</span></summary>'+field(k+'port','포트당 한도 A · 가장 낮은 값')+field(k+'total','총 한도 A')+field(k+'count','제조사 허용 개수')+fanspec.map((f,i)=>f+'<div class="row">'+field(k+'run'+i,'최대 A')+field(k+'peak'+i,'기동·순간 최대 A')+'</div>').join('')+'<div class="card" role="status" id="load-'+k+'">'+loadSummary(k)+'</div></details>'
 return '<div class="warning">모든 전류는 A 단위로 입력하세요. 예를 들어 250 mA는 0.25 A입니다. 모르는 값은 비워 두세요. 공칭 전압만으로 연결을 결정하지 마세요. 파워 분해·단락·내부 측정 금지. 모델 교체 또는 중단 기록이 있으면 원 구성의 전원 안내는 보류됩니다.</div><h3>전원 인가 전 · 미확인 '+gates.filter((_,i)=>!checks()['g'+i]).length+'개</h3>'+gates.map((t,i)=>check('g'+i,t)).join('')+'<hr><h3>시스템 팬 5개 · 조건부 구성</h3><p>각 SYS_FAN은 1A / 12W, CPU_FAN1은 2A / 24W, PUMP_SYS1은 3A / 36W입니다. JARGB_V2는 각각 5V 3A까지입니다. 이 계산은 표준형 외부 전원 허브 1개에만 적용합니다. 직결·전용 허브·수량 변경 시 계산을 사용하지 마세요.</p>'+hubConditions.map((t,i)=>check('hub'+i,t)).join('')+group('m','모터 · 12V')+check('lights','시스템 팬 조명 사용 · 미사용 시 반드시 분리')+(checks().lights?check('ledSafe','조명 별도 급전과 입력 한도, 5V 동기화 부하·LED 개수 확인')+group('l','조명 · 5V'):'<p>조명 보류 · 일체형이면 모터도 보류합니다.</p>')+b('safety','shield-check','입력값 다시 계산','out full')+'<p id="gateStatus">'+(safe()?'입력 조건 일치 · 현장 점검이 우선입니다.':'전원 인가·부하 검사 보류 · 누락 또는 초과값을 확인하세요.')+'</p>'+link(0)
}
function comparison(i){
 let labels=['전원선 분리','삼각형 일치','클립 아래 고정','양끝 수평','필름 제거','홀만 지지','기둥과 일치','커넥터 밀착','하단 흡기','LED 극성','걸쇠 잠금','단자 여유','카드 출력']
 function demo(bad){
 let color=bad?'#ff6363':'#35d07f',y=bad?15:32
 let shape='<rect x="18" y="49" width="100" height="12" fill="#64758b"/><rect x="30" y="'+y+'" width="75" height="17" fill="'+color+'" transform="rotate('+(bad&&[2,3,10].includes(i)?-10:0)+' 30 35)"/>'
 if(i==1)shape='<rect x="41" y="6" width="56" height="56" fill="#939eb2"/><path d="M25 6h12L25 18Z M'+(bad?'95 60h-12l12 -12':'43 8h12L43 20')+'Z" fill="'+color+'"/>'
 if([0,8,9,12,4,11].includes(i))shape='<text x="68" y="40" text-anchor="middle" font-size="15" fill="'+color+'">'+({0:['O · 분리','I · 연결'],4:['금속면','보호 필름'],8:['↑ ↑','↓ ↓'],9:['2 +　4 −','2 −　4 +'],11:['완만한 곡선','급한 꺾임'],12:['GPU 출력','보드 출력']}[i][+bad])+'</text>'
 return '<svg style="width:48%;height:auto" viewBox="0 0 136 86">'+shape+'<text x="68" y="80" fill="'+color+'" text-anchor="middle" font-size="11">'+(bad?'× 오류 예시':'✓ '+labels[i])+'</text></svg>'
 }
 return demo(false)+demo(true)+'<br><small>동일 방향 개념도 · 축척 없음</small>'
}
function wireNote(i){
 const fixed=[0,1,3,6,18].includes(i),fan=i>=19||i>=14&&i<=16
 return '<div class="warning">'+(fan?'허브 예시 · 정격 대조 전 연결 보류':fixed?'필수 기능 · 실물과 대조':'선택 또는 실물 구성에 따라 연결')+'<br>W'+num(i+1)+' · 1개 · '+([0,1,2,14,17,18].includes(i)?'이 파워의 동봉선만 사용':'해당 장치 제공선 사용')+'<br>'+(symptoms[i]?'미연결 시 '+symptoms[i]:'팬별 개별 출력 사용')+'</div><p>곡선은 양끝을 찾는 개념도입니다. 프레임 가장자리로 빼고 실제 고리에서 임시 고정하세요. 확인되지 않은 뒤판 구멍과 파워·허브 쪽 핀 배열은 경로 기준으로 쓰지 마세요.</p>'
}
