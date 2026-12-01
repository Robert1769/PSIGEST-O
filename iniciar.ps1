
$PastaProjeto = $PSScriptRoot

Start-Process powershell -ArgumentList '-NoExit', '-Command', "Set-Location '$PastaProjeto'; npx tsx src/server.ts"

Start-Process powershell -ArgumentList '-NoExit', '-Command', "Set-Location '$PastaProjeto\frontend'; npm run dev"
