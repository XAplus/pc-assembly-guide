const fs=require('fs'),path=require('path'),os=require('os'),{spawnSync}=require('child_process')
let temp=fs.mkdtempSync(path.join(os.tmpdir(),'guide-check-')),file=path.join(temp,'app.js')
fs.writeFileSync(file,fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0])
let res=spawnSync(process.env.TSC||'tsc',['--allowJs','--checkJs','--noEmit','--skipLibCheck','--target','es2022','--lib','dom,es2023,dom.iterable',file],{stdio:'inherit'})
fs.rmSync(temp,{recursive:true})
if(res.error)console.error(res.error.message)
process.exitCode=res.status??1
