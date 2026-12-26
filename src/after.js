sources.push(['MSI AM5 BIOS 계열 참고','https://download.msi.com/archive/mnu_exe/mb/AMDAM5BIOS.pdf'],['설치 미디어 준비','https://support.microsoft.com/ko-kr/windows/deployment/install-upgrade/create-installation-media-for-windows'])
const bios=[
 ['EZ Mode · 시스템 정보','CPU 9600X · 메모리 32GB와 속도 · NVMe 1TB · BIOS 버전을 기록합니다. 용량이 다르면 먼저 장착을 확인하세요.'],
 ['Hardware Monitor','CPU 온도와 CPU_FAN1 회전수를 먼저 보세요. 냉각 정지나 급상승 시 종료하세요. PWM 허브만 해당 SYS_FAN 제어 모드를 PWM으로 맞춥니다.'],
 ['Boot · UEFI','Windows 11은 UEFI로 준비하세요. F11에서 1회만 설치 USB를 선택하고 설치 후 Windows Boot Manager를 확인하세요.'],
 ['Security · Trusted Computing / Secure Boot','TPM 2.0과 보안 부팅 지원을 확인하세요. 기존 시스템에서 키를 지우거나 CSM을 임의 변경하지 마세요.'],
 ['PCIe · Re-Size BAR','GPU가 큰 메모리 영역에 접근하는 옵션입니다. 선택 기능이므로 기본 상태를 유지하세요.'],
 ['OC · 메모리 프로필','이 벌크 RAM의 EXPO/XMP 지원은 미확인입니다. 기본 JEDEC 상태로 검사하세요. 지원이 확인돼도 변경하면 메모리를 다시 검사하세요.'],
 ['M-FLASH · 조건부','해당 보드 CPU 지원표와 변경 내역에 필요성이 있을 때만 고려하세요. 기존 시스템은 암호화 복구 키와 백업, 제조사 요구 조건과 안정된 전원을 먼저 확보하세요.']]
/** @type {Array<[string,string,number|null,number]>} */
const install=[
 ['네트워크 확보','LAN 또는 Wi-Fi 하나로 먼저 인터넷에 연결합니다. 미연결이면 별도 USB에 준비한 MSI 드라이버를 사용하세요.',15,0],
 ['Windows Update','설정 → Windows 업데이트 → 업데이트 확인. 보안 패치 누락을 막고 요구 시 재시작합니다.',17,0],
 ['AMD B850 칩셋','전원 관리와 플랫폼 장치를 지원합니다. Windows 11 x64의 AMD Chipset Drivers를 선택하고 설치 후 재부팅하세요. 단일 NVMe에 RAID 패키지는 불필요합니다.',18,0],
 ['NVIDIA GeForce RTX 5060','GeForce RTX 50 Series 데스크톱 → RTX 5060 → Windows 11. 화면 가속과 3D 성능에 필요합니다. Game Ready 또는 Studio 하나만 설치하세요.',19,0],
 ['유선 LAN','이더넷 연결이 필요할 때 네트워크 어댑터와 링크 상태를 확인하세요.',15,2],
 ['Wi-Fi','안테나를 연결한 뒤 실제 무선 장치와 일치하는 패키지로 접속을 확인하세요.',15,2],
 ['Bluetooth','무선 주변기기용입니다. 장치 추가로 페어링을 시험하세요.',15,2],
 ['오디오','아날로그 잭·마이크용입니다. 스피커와 녹음 입력을 시험하세요.',15,2],
 ['모니터와 주변기기','제품명이 없는 주변기기는 설치 보류. 설정 → 시스템 → 디스플레이에서 기본 해상도, 고급 디스플레이의 주사율, 확장 화면, 가변 주사율 지원과 HDMI·DP 출력 오디오를 확인하세요.',null,1],
 ['Thermalright 화면','내부 JUSB1 연결 후 표시 프로그램을 실행하세요. 없으면 화면 연동이 제한됩니다.',5,2],
 ['NVIDIA App','드라이버 관리와 녹화용 선택 앱입니다. 그래픽 드라이버 자체와 다릅니다.',19,3],
 ['MSI Center · 조명·팬','BIOS 팬 제어부터 확인하고 조명 동기화가 필요할 때만 선택하세요. 동시에 여러 제어 프로그램을 실행하지 마세요.',15,3],
 ['KIOXIA SSD Utility','건강 상태 확인용입니다. 펌웨어는 문제가 관련될 때만 백업과 지원 여부 확인 후 검토하세요.',20,3],
 ['업데이트 재확인 · 재부팅','장치 관리자에 경고나 미확인 장치가 없는지 확인하고 설정 → 시스템 → 정품 인증을 확인하세요.',17,0]]
const assessment=[
 ['기본 장치','빠른','작업 관리자 → 성능과 장치 관리자','9600X 6코어 12스레드, 32GB, RTX 5060 8GB, SSD 모델과 경고 아이콘','5분','개',null,'board'],
 ['냉각 유휴 상태','빠른','HWiNFO → Sensors-only 또는 BIOS Hardware Monitor','유휴 온도 °C, 팬 RPM, 소음, 실내 온도. 9600X Tjmax 95°C는 목표값이 아닙니다. 급상승·냉각 정지 시 즉시 종료','5분','°C',21,'cool'],
 ['케이스와 포트','빠른','정상 장치 하나로 포트별 시험','전면 USB-A·C, 헤드폰과 마이크, LAN·Wi-Fi 안테나, Bluetooth, 버튼·LED·팬·조명, 전원 분리 후 시각 유지','10분','건',null,'case'],
 ['CPU 및 냉각 회복','표준','OCCT → CPU 기본 설정 또는 평소 작업 한 가지','온도, RPM, 클럭 MHz, 전력 W, 스로틀링과 부하 종료 후 회복. 오류 건수 기록. 단일·다중 코어 점수는 같은 버전끼리만 참고','5~10분','건',22,'cpu'],
 ['RAM 오류','표준','열린 파일 저장 → Windows 메모리 진단(mdsched.exe) → 다시 시작하여 확인','기본 검사 후 이벤트 뷰어의 MemoryDiagnostics-Results 확인. A2/B2, 채널·타이밍을 기록하세요. DDR 클럭 MHz의 두 배가 MT/s입니다. 오류가 하나라도 있으면 중단','재부팅 포함 수십 분','건',null,'ram'],
 ['GPU와 화면','표준','OCCT → 3D 기본 설정 또는 평소 게임 한 장면','부하 시 PCIe 링크, 사용률, 전력, 온도와 제공되는 핫스폿, 화면 깨짐·드라이버 종료. 유휴 팬 정지는 모델의 제로팬 지원부터 확인','5분','건',22,'gpu'],
 ['SSD 상태','표준','KIOXIA SSD Utility → 상태와 SMART','1TB ≈ 931GiB. 모델, 링크, 온도, 누적 기록량·시간, 미디어 오류, 경고를 확인하세요. 반복 쓰기 벤치마크는 생략하세요.','5분','건',20,'ssd'],
 ['재시작과 절전 복귀','표준','안정성 기록 보기 또는 이벤트 뷰어 → Windows 로그 → 시스템','재시작과 절전 복귀를 한 번씩 확인하고 해당 시각의 WHEA, 블루스크린, 예기치 않은 종료를 기록하세요. 소프트웨어 전압만으로 파워를 판정하지 마세요.','10분','건',null,'psu'],
 ['VRAM 분리 검사','정밀','OCCT → VRAM 기본값만 단독 실행','냉각과 앞선 검사에 이상이 없을 때만 시행하세요. 다른 작업을 종료하고 VRAM 오류와 화면 깨짐을 기록하세요.','5~10분','건',22,'gpu'],
 ['메모리 재검사','정밀','OCCT → Memory 기본값 또는 Windows 메모리 진단','기본 상태와 지원 확인한 프로필의 결과를 구분하세요. 추가 검사 USB는 설치 USB와 분리하고 초기화 전에 대상과 백업을 확인하세요.','10~20분','건',22,'ram']]
const statuses=['미검사','근거 부족','정상 범위','재확인','중단·점검'],levels=['설치 필수','권장','특정 기능에 필요','선택','해당 없음']
function assess(value,unit,expected,evidence,stopped,mismatch){
 if(stopped)return 4
 if(String(value??'').trim()==='')return 0
 if(!/^\d+(\.\d+)?$/.test(value)||expected!=unit||!Number.isFinite(+value)||unit!='°C'&&!Number.isInteger(+value))return 1
 if(unit=='개'&&+value>0)return 3
 if(unit=='건'&&+value>0||unit=='°C'&&+value>=95)return 4
 if(!evidence||mismatch)return 1
 if(unit=='°C'&&+value<=0)return 3
 return 2
}
function result(i){
 let f=fields(),c=checks(),m=f['val'+i],expected=assessment[i][5]
 if(c['stop'+i]||expected=='건'&&Number(m)>0)return 4
 if(expected=='개'&&Number(m)>0)return 3
 return assess(m,f['unit'+i]||expected,expected,!!f['proof'+i]?.trim()&&c['review'+i],c['stop'+i],c['mismatch'+i]||!f.date)
}
function readyLoad(){return safe()&&result(1)==2&&checks().coolOK&&!assessment.some((_,i)=>result(i)>=3)}
function topNav(){return '<div class="wrap">'+['after','drivers','tests','csv','report'].map((x,i)=>b(x,'',['설치 준비','드라이버','검사','센서 CSV','리포트'][i],'out')).join('')+'</div>'}
function afterUI(){return topNav()+'<h3>설치 전 미리 준비</h3><p>빈 8GB 이상 USB 1개와 네트워크 드라이버용 별도 저장 장치를 준비하세요. Mac에서는 공식 ISO와 MSI LAN·무선 드라이버를 받을 수 있습니다. ISO 복사만으로 설치 USB가 되지는 않습니다. 설치 미디어 생성 도구는 Windows PC에서 실행하세요.</p>'+link(17)+' · '+link(15)+'<div class="warning">USB는 초기화됩니다. 다른 외장 장치를 분리하고 대상 이름·용량과 백업을 대조한 뒤 Windows 11 설치 미디어 만들기 → USB 플래시 드라이브를 선택하세요.</div>'+gateBanner()+'<h3>최초 부팅 · DEL / F11</h3><p>모니터 입력, 키보드·마우스, 네트워크를 준비하세요. 첫 메모리 학습에는 시간이 걸릴 수 있습니다. LED가 계속 한 곳에서 멈추면 문제 해결을 확인하세요. '+link(0)+' 57쪽</p>'+bios.map(([t,v],i)=>'<details><summary>'+t+'</summary>'+v+'<p>펌웨어별 명칭과 기본값은 실제 화면에서 기록하세요. 변경 전 값을 촬영하고 잘못 바꿨다면 저장하지 않고 종료하세요. 이미 저장했다면 기록한 값으로 복원하세요.</p>'+check('bios'+i,'내용 대조')+'</details>').join('')+link(23)+'<h3>Windows 11 x64 · 새 SSD 기준</h3>'+check('empty','백업 완료 · 새 KIOXIA 1TB의 미할당 공간 확인')+check('usb','USB와 설치 대상 디스크의 모델·용량 구분 완료')+(safe()&&checks().empty&&checks().usb?'<p>F11에서 UEFI 설치 USB → 언어·키보드 → 설치를 선택하세요. 라이선스와 같은 Home 또는 Pro를 선택하고 확인한 미할당 공간만 선택하세요. 기존 파티션이 있으면 삭제하지 말고 중단하세요. 재시작 후 Windows Boot Manager로 부팅하고 지역, 네트워크, 계정과 개인 정보 설정을 완료하세요.</p>':'<div class="warning">대상이 불명확하면 디스크 작업을 중단하세요. 전원과 저장 장치 확인 후 안내가 열립니다.</div>')+link(24)+b('drivers','monitor','드라이버 설치 센터','primary full')}
function driversUI(){
 return topNav()+'<p>2026.12.26 · Windows 11 x64 기준. 설치한 버전은 장치 관리자 → 장치 속성 → 드라이버와 설치된 앱에서 대조하세요. 버전 번호는 자동으로 읽지 않습니다.</p>'+choose('OS',['Windows 11 x64','기타 · 개별 확인'],fields().OS||0)+choose('GPU 용도',['게임 · Game Ready','제작 · Studio'],fields()['GPU 용도']||0)+install.map(([t,desc,url,level],i)=>{
 let state=checks()['skip'+i]?4:checks()['drv'+i]?1:level
 return '<details><summary>'+num(i+1)+' '+t+' · <span class="blue">'+(+fields().OS?'OS 확인 보류':checks()['drv'+i]?'설치됨 · 재확인':levels[state])+'</span></summary>'+desc+(i==3?'<p>선택한 유형 · '+(+fields()['GPU 용도']?'Studio':'Game Ready')+'</p>':'')+'<p>설치 후 안내가 있으면 재시작하고 해당 기능 및 경고 표시를 확인하세요.</p>'+(url?link(url):'제품명 확인 후 제조사만 이용')+field('drvV'+i,'현재 버전 / 확인 메모')+check('drv'+i,'이미 설치 또는 동작 확인 완료')+(level>0?check('skip'+i,'사용하지 않는 기능'):'')+'</details>'}).join('')+b('tests','shield-check','검사 시작','out full')
}
function testAdvice(i){
 const [,,tool,,time,,url]=assessment[i]
 if(assessment.some((_,j)=>result(j)===4))return '<div class="warning danger">이상 기록이 있습니다. 검사를 멈추고 원인을 점검하세요.</div>'
 if([3,4,5,7,8,9].includes(i)&&!readyLoad())return '<div class="warning">실행 보류 · 안전·유휴 검사와 이상 기록을 먼저 확인하세요.</div>'
 return '<p>'+tool+' · 약 '+time+'</p>'+(url?link(url):'Windows 기본 기능')
}
function refreshTests(){
 if(!$('#testGate'))return
 $('#testGate').innerHTML=gateBanner()
 assessment.forEach((_,i)=>{
  let el=$('#verdict'+i)
  el.textContent=statuses[result(i)];el.className=result(i)===4?'red':'blue'
  $('#advice'+i).innerHTML=testAdvice(i)
 })
}
function testsUI(){return topNav()+'<div id="testGate" role="status">'+gateBanner()+'</div>'+'<div class="warning">냉각 정지·과열·타는 냄새·반복 종료·오류 시 즉시 부하를 멈추세요. 위험하면 전원을 차단하고 서비스센터에 문의하세요. 파워를 열지 마세요.</div><p>시간은 계획용입니다. Windows 내장 기능을 먼저 사용하세요. HWiNFO는 비상업용, OCCT는 개인용, SSD Utility는 제조사 약관을 따르세요. 정상은 직접 대조한 관찰 범위에만 해당합니다.</p>'+field('date','측정일','date')+field('room','실내 온도 °C')+field('environment','BIOS · 드라이버 · 메모리 설정')+check('coolOK','기본 설정 · 유휴 온도 안정과 회전수 확인')+assessment.map(([t,g,tool,obs,time,unit,url],i)=>{
 return '<details><summary>'+g+' · '+t+'　<span id="verdict'+i+'" class="'+(result(i)==4?'red':'blue')+'">'+statuses[result(i)]+'</span></summary><p>'+obs+'</p><div id="advice'+i+'">'+testAdvice(i)+'</div>'+field('tool'+i,'도구·버전 / 프리셋·해상도')+field('val'+i,i===0?'경고 장치 수':i===1?'유휴 최고 온도':'오류 수')+field('unit'+i,'단위 · 비우면 '+unit)+field('proof'+i,'관찰값과 근거 · 로그 시각 등')+check('review'+i,'실제 조건·단위와 정상 동작 직접 대조')+check('mismatch'+i,'비교 버전 또는 환경 다름')+check('stop'+i,'이상 증상 · 즉시 중단')+'<p>오류 0과 정상 동작을 함께 확인하세요. 경고나 기준 차이는 재확인, 오류는 중단합니다. 원인 해소 후 기본값에서 한 항목만 재검사하고 반복되면 기록과 함께 AS를 요청하세요.</p>'+b('tests','','판정 갱신','out')+'</details>'}).join('')+b('report','clipboard-check','결과 보기','primary full')}
function parseCSV(t,sep){
 let rows=[],line=[],cell='',quote=false
 for(let i=0;i<=t.length;i++){
 let c=t[i]??'\n'
 if(c=='"'){if(quote&&t[i+1]=='"'){cell+='"';i++}else quote=!quote}
 else if(!quote&&(c==sep||c=='\n')){line.push(cell.trim());cell='';if(c=='\n'){if(line.some(Boolean))rows.push(line);line=[]}}
 else if(c!='\r')cell+=c
 }
 if(quote||rows.length<2||rows[0].length<2||rows.some(x=>x.length!=rows[0].length)||!rows[0].some(Boolean)||t.includes('�'))throw Error('열 수·따옴표·구분자·인코딩을 확인하세요.')
 return rows
}
function summarize(rows,col,decimal){
 const pts=rows.slice(1).map(r=>{let a=r[col];if(!a||/^(N\/A|NaN|-)$/i.test(a))return null
 if(decimal)a=a.replace(',','.')
 if(!/^[+-]?\d+(\.\d+)?$/.test(a)||!Number.isFinite(+a))throw Error('숫자 열과 소수점을 대조하세요.')
 return +a})
 let nums=pts.filter(x=>x!==null)
 if(!nums.length)throw Error('유효값 없음')
 return {min:nums.reduce((a,b)=>Math.min(a,b)),max:nums.reduce((a,b)=>Math.max(a,b)),avg:+(nums.reduce((a,b)=>a+b,0)/nums.length).toFixed(3),count:nums.length,pts}
}
let rows=[],pending=null,lock=null
function csvUI(){return topNav()+'<p>HWiNFO CSV · 8MB 이내. 파일은 이 기기에서만 읽습니다. 열 선택 후 시간순으로 기록됐는지 확인하세요. 원본은 저장하지 않습니다.</p>'+choose('인코딩',['UTF-8','EUC-KR','UTF-16LE','Windows-1252'],0)+choose('구분자',['쉼표','세미콜론','탭'],0)+choose('소수점',['점','쉼표'],0)+field('zone','기록 시간대 예시 · KST')+'<input id="log" type="file" accept=".csv"><div id="mapping"></div>'}
function chart(){
 let time=+$('[data-field="시간 열"]').value,col=+$('[data-field="센서 열"]').value,unit=['°C','MHz','%','W','RPM'][+$('[data-field="단위"]').value]
 let sensor=rows[0][col],suffix=sensor.match(/\[([^\]]+)\]\s*$/)
 if(suffix&&suffix[1].trim().toLowerCase()!=unit.toLowerCase())throw Error('표시된 센서 단위가 선택값과 다릅니다.')
 if(col==time||!fields().zone?.trim()||!checks().mapOK)throw Error('시간대·시간 열·센서 이름과 단위를 대조하세요.')
 let {min,max,avg,count,pts}=summarize(rows,col,+$('[data-field="소수점"]').value)
 let path='',start=true,stride=Math.ceil(pts.length/2000)
 for(let i=0;i<pts.length;i+=stride){let v=pts[i];if(v===null){start=true;continue}path+=(start?'M':'L')+(10+480*i/Math.max(1,pts.length-1)).toFixed(2)+' '+(130-112*(v-min)/(max-min||1)).toFixed(2);start=false}
 let title=rows[0][col]+' · '+unit,summary=title+' / '+fields().zone+' '+rows[1][time]+' ~ '+rows.at(-1)[time]+' / 최소 '+min+' · 최대 '+max+' · 평균 '+avg+' / '+count+'개, 누락 '+(pts.length-count)
 $('#graph').innerHTML='<svg viewBox="0 0 500 145" style="width:100%;height:auto"><path stroke="#4d9fff" stroke-width="2" d="'+path+'" fill="none"/></svg><p>'+esc(summary)+'</p><small>가로축은 기록 순서입니다. 간격이 일정한 로그만 시간 추이로 읽으세요. 그래프는 최대 2천 점, 통계는 전체입니다.</small>'
 db.tests['sensor'+col+'-'+unit]=summary;save()
}
function reportText(){
 let f=fields(),c=checks()
 return ['PC Assembly Guide · v2','조립일 '+(f.assembly||'미기록')+' / 검사일 '+(f.date||'미기록'),'사용자 입력 · 센서 원본 제외 · 실물 검증서가 아닙니다.',safe()?'안전 조건 사용자 대조 기록 있음':'전원·부하 검사 보류',...gates.map((t,i)=>(c['g'+i]?'✓ ':'□ ')+t),'모터 '+(powerStatus('m')?'입력 한도 내':'보류')+' · 조명 '+(c.lights?(powerStatus('l')?'입력 한도 내':'보류'):'사용 안 함'),'','부품',...Object.entries(parts).map(([k,v])=>v[1]+' '+v[2]+(f['replacement'+k]?' → '+f['replacement'+k]:'')),'','조립 상태',...steps.map((s,i)=>(complete(i)?'완료 ':'미완료 ')+s[0]+' '+(db.notes[i]||'')+' '+s[8].split('|').filter((_,j)=>!c['s'+i+'-'+j]).join(' · ')),'','배선 · 선택 기능 포함',...wires.map((w,i)=>w[0]+' → '+w[2]+' '+(c['wire'+i]?'대조':'미확인')),'','설치',...install.map(([n],i)=>n+' '+(c['skip'+i]?'해당 없음':c['drv'+i]?'확인':'미확인')+' '+(f['drvV'+i]||'')),'','검사 · 실내 '+(f.room||'미기록')+' °C · '+(f.environment||''),...assessment.map(([t,,,,,u],i)=>t+' '+statuses[result(i)]+' '+(f['val'+i]?f['val'+i]+' '+(f['unit'+i]||u):'')+' '+(f['tool'+i]||'')+' '+(f['proof'+i]||'')),...Object.values(db.tests),'','다음 조치 · '+(assessment.some((_,i)=>result(i)==4)?'부하 중단 및 AS 상담':!safe()?'미확인 전원과 냉각 대조':'누락된 검사와 설치 확인')].join('\n')
}
function validImport(t){
 if(!t||t.version!==2||t.build!==base.build||!Number.isInteger(t.step)||!steps[t.step]||!Number.isInteger(t.wire)||!wires[t.wire]||!Number.isInteger(t.action)||t.action<0||t.action>=steps[t.step][6].split('|').length)return false
 return ['checks','fields','fav','notes','tests'].every(k=>t[k]&&typeof t[k]=='object'&&!Array.isArray(t[k])&&Object.entries(t[k]).every(([id,v])=>!['__proto__','constructor','prototype'].includes(id)&&typeof v===(['checks','fav'].includes(k)?'boolean':'string')))
}
function invalidate(id){
 const affected={case:[5,6,7,8,9,10,11,12],board:[1,2,3,4,6,9,10,12],cpu:[1,4,12],ssd:[2,12],ram:[3,12],fans:[8,9,12],reverse:[8,9,12],psu:[7,9,11,12],gpu:[10,11,12],cool:[4,9,12]}[id]
 const wc={case:[6,7,8,9,10,11,12,13],board:wires.map((_,i)=>i),psu:[0,1,2,14,17,18],gpu:[18],cool:[3,4,5],fans:[14,15,16,19,20,21,22,23,24],reverse:[14,15,16,25,26,27,28]}[id]||[]
 for(let k of Object.keys(checks()))if(affected.includes(+k.match(/^s(\d+)-/)?.[1])||wc.includes(+k.match(/^wire(\d+)/)?.[1])||/^g\d/.test(k))delete checks()[k]
 if(['fans','reverse','psu','board'].includes(id)){checks().hub0=false;for(let k of Object.keys(fields()))if(/^[ml](peak|run|port|count|total)/.test(k))delete fields()[k]}
 assessment.forEach((a,i)=>{if(a[6]==id||i==0||id=='board'||id=='cpu'&&i==1||['fans','reverse','case','cool'].includes(id)&&[1,2,3].includes(i)||id=='psu'&&i==7)checks()['review'+i]=false})
 checks().coolOK=false;save()
}
function partsUI(){
 return '<p>구매 화면 2장 · RAM과 SSD 중복 제거. 보유 여부와 파손·누락을 확인하세요.</p><div class="card"><b>시작 전에 준비할 것</b><p>보유 확인 · PH2 1개, 나사 그릇 1개, 접지용 손목띠 1개, 모니터와 영상선·키보드·마우스 각 1개.</p><p>동봉 확인 · 쿨러 AM5 키트와 J 페이스트 각 1세트, 파워 전용 케이블 1세트, 케이스 A~I.</p><p>조건부 · 팬별 4개 체결 시 부족한 팬 나사 최대 8개, 정격 확인한 외부 전원 PWM·ARGB 허브 1개, 설치 USB 1개, 네트워크 드라이버 저장 장치 1개.</p><p>불필요 · M.2용 SATA 선, 별도 수랭 키트, 중복 케이스 팬. 확인 전 허브 구매 보류.</p></div>'+b('safety','shield-check','전원·팬 조건 대조','out full')+b('go:1','cpu','CPU 장착 살펴보기','primary full')+Object.entries(parts).map(([id,[t,name,desc]])=>'<details><summary>'+t+' × '+({ram:2,fans:3,reverse:2}[id]||1)+' · '+name+'</summary>'+desc+field('replacement'+id,'교체 모델 · 원 구성 복귀 시 비우기')+b('change:'+Object.keys(parts).indexOf(id),'rotate-ccw','관련 확인 초기화','out')+'</details>').join('')+'<h3>규격과 현장 확인</h3>'+facts.map(([s,v,i])=>'<div class="card"><b>'+s+'</b> '+v+'<br>'+link(i)+'</div>').join('')+'<details><summary>케이스 나사 도감 · 길이는 실물 대조</summary>'+['A 16개 · 보드와 파워, HDD 공용','B 12개 · 보드 와셔','C 4개 · 2.5형 전용, 미사용','D 1개 · 육각 소켓','E 1개 · 추가 기둥','F 4개 · 긴 파워 기둥','G 1개 · 손잡이','H 5개 · 케이블 타이','I 12개 · 팬용 굵은 나사'].join('<br>')+'<p>나사산과 길이는 미공개입니다. 분류 봉투와 공식 그림으로 대조하고 맞지 않으면 멈추세요.</p>'+link(2)+'</details>'+b('sources','book-open','근거 및 한계','out full')
}
const terms=['AM5 · CPU가 놓이는 소켓 규격','DIMM · 메모리 모듈과 슬롯','PWM · 팬 속도 제어 신호','RPM · 1분 동안의 회전 수','ARGB · 5V 개별 주소 지정 조명','EPS · CPU 전원 4+4','PCIe · 확장 장치 연결 규격, 그래픽 전원은 6+2 표기 확인','POST · 전원 직후 하드웨어 자체 검사','BIOS · 운영체제 시작 전 설정 화면','스탠드오프 · 기판 뒷면을 띄우는 금속 받침','NVMe · SSD 통신 규약','SMART · 저장장치 건강 정보','MT/s · 초당 데이터 전송 횟수의 백만 단위','스로틀링 · 열 또는 전력 제약으로 속도를 낮추는 동작']
function extra(k,n){
 menu=k
 if(k=='parts')modal('부품 및 호환성',partsUI())
 if(k=='safety')modal('전원·냉각 대조',safetyUI())
 if(k=='issues')modal('문제 해결','<div class="warning">연기·타는 냄새·과열·반복 종료 시 즉시 중단하세요. 내부 확인은 종료 → O → 콘센트 분리 후에만 하세요.</div>'+issues.map(([t,id,v],i)=>'<details><summary>'+t+'</summary>'+v+'<p>한 항목씩 수정하고 위험이 해소된 뒤 재검사하세요. 증상이 반복되거나 파손이 보이면 AS를 요청하세요.</p>'+b('issue:'+i,'focus','3D에서 위치 찾기','out')+'</details>').join(''))
 if(k=='issue'){go(issues[n][3]!=null?9:({gpu:10,ram:3,cool:4,ssd:2,fans:8,board:6,psu:7}[issues[n][1]]||0));issue=n;wire=issues[n][3]??0;sel=issues[n][1];progress=1;save();render();$('#selection').innerHTML='<div class="card">'+ib('deselect','x','닫기')+'<b>'+issues[n][0]+'</b><p>'+issues[n][2]+'</p></div>'}
 if(k=='settings')modal('설정 및 도구',check('light','라이트 모드')+check('large','큰 글씨')+check('guided','순차 모드 · 한 동작씩 읽고 체크 후 다음 단계로')+check('reduce','동작 줄이기 · 단계 이동 시 최종 상태 표시')+'<div class="wrap">'+b('wake','monitor',lock?'화면 유지 해제':'화면 켜짐 유지','out')+b('voice','volume-2','음성 읽기 전환','out')+b('say','rotate-cw','다시 듣기','out')+'</div><p>한국어 음성은 기기 지원이 필요합니다. 화면 유지는 HTTPS 또는 localhost에서 지원됩니다. 미지원 시 기기의 자동 잠금 설정과 화면 글을 이용하세요.</p><h3>즐겨찾기</h3>'+steps.map((s,i)=>db.fav[i]?b('go:'+i,'tag',s[0]):'').join('')+'<p>단축키 · [ ] 단계 이동 · 스페이스 재생 · R 초기화 · 방향키 회전 · + / − 확대 축소</p><div class="wrap">'+b('help','book-open','용어 찾기','out')+b('sources','info','출처','out')+b('parts','package','부품 교체','out')+b('report','clipboard-check','저장 · 가져오기','out')+b('after','monitor','설치 및 검사','out')+'</div>')
 if(k=='say'){voice=true;header();speak()}
 if(k=='wake'){if(lock){lock.release();lock=null;notify('화면 유지 해제')}else if(navigator.wakeLock)navigator.wakeLock.request('screen').then(x=>{lock=x;x.onrelease=()=>lock=null;notify('화면 유지 중')}).catch(()=>notify('기기 자동 잠금 설정을 이용하세요.'));else notify('미지원 · 기기 자동 잠금 설정을 이용하세요.')}
 if(k=='photo')modal('실물 사진 대조','<p>로컬에서만 표시합니다. 자동 판독은 하지 않습니다. 가려진 부분은 미확인으로 두세요.</p><input id="photo" type="file" accept="image/*">'+(photo?b('removePhoto','x','사진 닫기'):''))
 if(k=='removePhoto'){URL.revokeObjectURL(photo);photo='';controls()}
 if(k=='sources')modal('근거와 표시 한계','<p>확인일 2026.12.26 · 미표기 문서 버전은 미확인. MSI 한국어 27쪽 배치, 28~30쪽 CPU·RAM, 34~35쪽 M.2, 39~48쪽 전원·배선, 57쪽 부팅. C6 MAX 1~2쪽 및 Thermalright AMD 그림 기준.</p><div class="warning">형상은 사진·도면 기반 근사입니다. 체결 홀 좌표, 가려진 포트, 파워 측 배선, 허브 위치·곡선은 실측하지 않았습니다. 3D를 나사 위치나 핀 기준으로 사용하지 마세요. GPU 두께 자료는 서로 다릅니다.</div>'+sources.map((s,i)=>'<p>'+link(i)+'</p>').join(''))
 if(k=='help')modal('용어 찾기','<input id="search" placeholder="예: PWM">'+terms.map(t=>'<p class="term">'+t+'</p>').join(''))
 if(k=='after')modal('BIOS와 Windows',afterUI())
 if(k=='drivers')modal('설치 센터',driversUI())
 if(k=='tests')modal('초기 검사',testsUI())
 if(k=='csv')modal('센서 로그',csvUI())
 if(k=='report')modal('내 리포트',topNav()+field('assembly','조립일','date')+'<p>이 기기에 자동 저장됩니다. 기기 전환 시 JSON을 저장하세요. 사진·원본 CSV는 포함하지 않습니다.</p><div class="wrap">'+b('json','clipboard-check','JSON 저장','out')+b('pdf','book-open','인쇄 · PDF 저장','out')+'</div><label>가져오기<input type="file" accept=".json" id="import"></label><pre style="white-space:pre-wrap;font:inherit">'+esc(reportText())+'</pre>')
 if(k=='json'){save();let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({...db,summary:reportText()},null,2)],{type:'application/json'}));a.download='PC-Guide-v2.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
 if(k=='pdf'){let pre=$('#print')||document.createElement('div');pre.id='print';pre.hidden=true;pre.textContent=reportText();document.body.append(pre);window.print()}
 if(k=='apply'&&pending){db=pending;checks().g1=false;checks().coolOK=false;pending=null;step=db.step;action=db.action;wire=db.wire;playing=spin=false;mode=0;restorePosition();issue=-1;sel=alone='';hidden.clear();save();render()}
 if(k=='change'){invalidate(Object.keys(parts)[n]);header();side(false);notify('관련 조립·배선·검사 기록을 재확인하세요.')}
}
function onCheck(k){
 if(/^drv\d+$/.test(k)&&checks()[k])checks()[k.replace('drv','skip')]=false
 if(/^skip\d+$/.test(k)&&checks()[k])checks()[k.replace('skip','drv')]=false
 save()
 if($('dialog').open&&['safety','after','drivers','tests'].includes(menu)){
 let d=$('dialog'),scroll=d.scrollTop,old=[...d.querySelectorAll('details')].map(x=>x.open);extra(menu);d.querySelectorAll('details').forEach((x,i)=>x.open=old[i]);d.scrollTop=scroll
 }
 side(false)
}
async function changed(x){
 try{
 if(x.id=='photo'&&x.files[0]){if(photo)URL.revokeObjectURL(photo);photo=URL.createObjectURL(x.files[0]);$('dialog').close();controls()}
 if(x.id=='import'&&x.files[0]){
 if(x.files[0].size>2000000)throw Error('2MB 이하의 진행 기록을 선택하세요.')
 let t=JSON.parse(await x.files[0].text());if(!validImport(t))throw Error('견적·버전 불일치 또는 손상된 파일입니다. 기존 기록을 유지합니다.')
 pending=Object.fromEntries(Object.keys(base).map(k=>[k,t[k]]))
 modal('덮어쓰기 미리보기','<p>기본 견적 일치 · 현재 '+steps[step][0]+' → '+steps[t.step][0]+'<br>체크 '+Object.values(checks()).filter(Boolean).length+' → '+Object.values(t.checks).filter(Boolean).length+'개 · 메모 '+Object.keys(t.notes).length+'개</p><p>교체 기록 · '+esc(Object.entries(t.fields).filter(([k,v])=>k.startsWith('replacement')&&v).map(a=>a[1]).join(', ')||'없음')+'</p>'+b('apply','check','덮어쓰기 · 전용선과 냉각은 재확인','primary'))
 }
 if(x.id=='log'&&x.files[0]){
 rows=[];$('#mapping').innerHTML=''
 if(x.files[0].size>8388608)throw Error('8MB 이하의 구간을 선택하세요.')
 let enc=['utf-8','euc-kr','utf-16le','windows-1252'][$('[data-field="인코딩"]').value]
 rows=parseCSV(new TextDecoder(enc,{fatal:true}).decode(await x.files[0].arrayBuffer()),[',',';','\t'][$('[data-field="구분자"]').value])
 checks().mapOK=false
 $('#mapping').innerHTML='시간 열'+choose('시간 열',rows[0],0)+'센서 열'+choose('센서 열',rows[0],1)+'단위'+choose('단위',['°C','MHz','%','W','RPM'],0)+check('mapOK','시간대 · 센서 열 · 단위 일치')+'<button class="primary" id="plot">그래프 및 요약 기록</button><div id="graph"></div>'
 $('#plot').onclick=()=>{try{chart()}catch(e){$('#graph').textContent=e.message}}
 }
 let f=x.dataset.field
 if(['OS','GPU 용도'].includes(f)){fields()[f]=x.value;save();extra('drivers')}
 if(['단위','시간 열','센서 열','소수점'].includes(f)&&$('#mapping')){checks().mapOK=false;let c=$('[data-check="mapOK"]');if(c)c.checked=false}
 if(['구분자','인코딩'].includes(f)){rows=[];$('#mapping').innerHTML='파일을 다시 선택하세요.';$('#log').value=''}
 if(x.dataset.text?.startsWith('replacement')){invalidate(x.dataset.text.slice(11));header();side(false)}
 if(x.dataset.text&&menu=="safety")updateReview()
 }catch(e){let p=document.createElement('p');p.className='red';p.textContent=e.message;$('dialog').prepend(p);$('dialog').scrollTop=0}
}
