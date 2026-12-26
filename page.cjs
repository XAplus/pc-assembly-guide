const fs = require('node:fs')
const built = fs.readFileSync('dist/index.html')
if (process.argv.includes('--sync')) fs.writeFileSync('index.html', built)
if (!built.equals(fs.readFileSync('index.html'))) {
  console.error('배포본이 빌드 결과와 다릅니다. 변경 사항을 검토하고 npm run sync-page를 실행하세요.')
  process.exitCode = 1
} else console.log('배포본과 빌드 결과 일치')
