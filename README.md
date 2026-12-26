# PC Assembly Guide

**[3D 조립 가이드 열기](https://xaplus.github.io/pc-assembly-guide/)** · [사용법](docs/GUIDE.md) · [개발 기록](docs/DEVELOPMENT.md) · [테스트 결과](VALIDATION.md) · [공식 문서와 출처](SOURCES.md)

처음 PC를 조립할 때 손에 든 부품을 어디에, 어떤 방향으로 끼우는지 확인할 수 있는 한국어 웹 설명서입니다. 스마트폰에서 위 링크를 열면 별도 설치 없이 시작할 수 있습니다.

<p align="center"><img src="preview.png" width="490" alt="전면 파워, 상단과 하단 팬, CPU 쿨러와 그래픽카드가 보이는 C6 MAX 조립 예시"></p>

> 이 그림은 프로젝트의 3D 데이터로 생성한 참고용 렌더입니다. 나사 구멍, 케이블 경로와 간격은 실물과 대조하세요. 특히 파워 전용선, 팬과 허브의 정격, 그래픽카드 두께를 확인하기 전에는 전원을 넣지 마세요.

## 처음 사용한다면

1. **조립 시작**에서 구성품과 공구를 확인합니다. 한 동작씩 보려면 설정에서 순차 모드를 켭니다.
2. **RAM 장착**에서 두 모듈의 위치를 확인하고 재생 막대를 움직여 장착 전후를 비교합니다.
3. **케이블 연결 → 단자 찾기**에서 `JFP1`을 검색하면 전면 버튼과 LED의 위치를 확인할 수 있습니다.
4. 실물에서 확인한 항목만 체크합니다. **내 리포트**에서 JSON을 저장하면 새 PC에서도 이어갈 수 있습니다.

| 작업 | 지원 범위 |
| --- | --- |
| 조립 | 13단계, 시점 전환, 회전과 확대, 분해도, 단독 보기, 재생 속도 조절 |
| 배선 | 29개 항목 검색, 양쪽 연결 위치, 팬 모터와 조명 전류 구분 |
| 첫 부팅 | BIOS와 Windows 준비, 설치 항목 14개, 증상별 문제 해결 18개 |
| 검사 | 검사 안내 10개, 사용자 측정값과 HWiNFO CSV, 인쇄용 리포트 |

검사 결과는 직접 입력한 값과 가져온 로그를 바탕으로 표시합니다. 사진과 원본 로그는 서버로 보내지 않습니다. 브라우저의 사이트 데이터를 지우기 전에 진행 기록을 내보내세요.

## 기준 구성

| 부품 | 모델 | 수량 |
| --- | --- | ---: |
| CPU | AMD Ryzen 5 9600X | 1 |
| 메인보드 | MSI PRO B850M-A WIFI | 1 |
| 메모리 | ESSENCORE KLEVV DDR5-5600 CL46 16GB | 2 |
| SSD | KIOXIA EXCERIA PLUS G4 1TB | 1 |
| 쿨러 | Thermalright Assassin X 120 R Digital ARGB White | 1 |
| 그래픽카드 | MANLI GeForce RTX 5060 Polar Fox D7 OC 8GB | 1 |
| 파워 | darkFlash 퍼펙트모스트 750W 80PLUS Gold ATX 3.1 White | 1 |
| 케이스 | JONSBO C6 MAX White | 1 |
| 일반 팬 | darkFlash DM12 PRO 120 PWM ARGB White | 3 |
| 리버스 팬 | darkFlash DM12R PRO 120 PWM ARGB Reverse White | 2 |

## 로컬 실행과 검증

다운로드한 저장소에서 [index.html](index.html)을 브라우저로 열 수 있습니다. 소스 수정과 테스트에는 Node.js 22.15 이상을 권장합니다.

```bash
git clone https://github.com/XAplus/pc-assembly-guide.git
cd pc-assembly-guide
npm ci --offline
npm run check
npm start
```

브라우저에서 [로컬 가이드](http://127.0.0.1:4782/)를 엽니다. `npm run check`는 빌드, 정적 검사, 모의 실행 테스트, 배포 파일 일치 검사를 순서대로 실행합니다. 타입 검사와 이미지 생성 방법은 [개발 기록](docs/DEVELOPMENT.md)에 있습니다.

## 구현과 검증 범위

JavaScript와 WebGL로 부품의 형상과 결합 동작을 계산하며, 진행 기록은 브라우저에 저장합니다. 조립 경로 전체의 충돌 검사와 실제 부품 조합의 작동 검증은 남아 있습니다. [검증 범위와 미확인 항목](VALIDATION.md)을 확인하세요.

아이콘은 [Lucide 라이선스](src/LICENSE-lucide)를 따릅니다. 제조사 자료는 [참고 링크](SOURCES.md)로 제공합니다.
