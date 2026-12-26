# 개발 기록

[가이드로 이동](https://xaplus.github.io/pc-assembly-guide/) · [README](../README.md) · [검증 기록](../VALIDATION.md)

## 설계와 변경 과정

| 문제 | 적용한 변경 | 확인 방법 |
| --- | --- | --- |
| 구매 화면 두 장에 RAM과 SSD 중복 | 10종 14개로 집계 | 모델·수량 대조 |
| 작은 단자와 극성을 찾기 어려움 | A2·B2 강조와 JFP1 핀 도식, 배선 검색 | 단계 복원과 핀 쌍 테스트 |
| 전류를 모르는 팬을 묶어 연결할 위험 | 모터와 LED를 분리해 허브 한도를 계산 | 누락, 개별 한도, 합계 초과 테스트 |
| 그래픽카드 장착 전 배선 단계가 막힘 | 단계 체크와 최종 전원 확인 분리 | 순차 모드 이동·최종 보류 테스트 |
| 다른 단계를 열면 작업 위치를 잃음 | 단계별 세부 동작, 케이블, 재생 위치 저장 | 저장 후 재실행 시뮬레이션 |
| 새 PC로 진행 기록을 옮겨야 함 | 버전과 기본 견적을 대조하는 JSON 가져오기 | 손상된 데이터와 다른 견적 거부 테스트 |

## 소스 안내

| 파일 | 역할 |
| --- | --- |
| [data.js](../src/data.js) | 부품, 단계, 배선, 증상, 출처 데이터 |
| [model.js](../src/model.js) | mm 기준 메시와 결합 기준점 생성 |
| [renderer.js](../src/renderer.js) | WebGL 셰이더, 시점, 부품 이동과 선택 |
| [checks.js](../src/checks.js) | 전원·팬 조건과 연결 확인 |
| [app.js](../src/app.js) | 화면, 터치, 재생, 로컬 저장 |
| [after.js](../src/after.js) | 설치, 검사, CSV, JSON 및 출력 |
| [base.html](../src/base.html) · [style.css](../src/style.css) | 화면 구성과 반응형 스타일 |
| [build.cjs](../build.cjs) · [serve.cjs](../serve.cjs) | 단일 HTML 생성과 로컬 실행 |
| [test.cjs](../test.cjs) · [lint.cjs](../lint.cjs) · [typecheck.cjs](../typecheck.cjs) | 모의 동작, 정적 검사, JavaScript 타입 검사 |

## 수정 후 확인 순서

1. 원본은 `src/`입니다. 수정 후 `npm run build`로 `dist/index.html`을 생성합니다.
2. `npm run lint`와 `npm test`를 실행합니다. TypeScript 5.9.3이 설치되어 있다면 `npm run typecheck`도 실행합니다.
3. `npm run preview`로 대표 이미지를 생성합니다. 렌더러는 브라우저 화면과 별도로 모델을 투영합니다.
4. `npm start`로 변경 사항을 확인한 뒤 `npm run sync-page`로 배포본을 갱신합니다. `npm run check`로 다시 검사합니다.
5. 변경한 소스와 루트의 `index.html`을 함께 커밋합니다. GitHub Pages가 main 브랜치의 루트에서 배포합니다. 생성 폴더인 dist는 추적하지 않습니다.

## 다음 검증 과제

- 실물 기둥 위치와 GPU 두께, 실제 배선 및 팬 정격을 대조합니다.
- 휴대폰의 가로·세로 전환, 핀치 줌, 화면 유지 및 인쇄를 실기기에서 확인합니다.
- 기기 간 JSON 이전과 실제 센서 CSV의 다양한 형식을 점검합니다.
