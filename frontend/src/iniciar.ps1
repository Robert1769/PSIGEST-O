
# Iniciar Backend
Start-Process powershell -ArgumentList '-NoExit', '-Command', 'Set-Location "C:\Users\rober\Downloads\PsiGestao"; npx tsx src/server.ts'

# Iniciar Frontend
Start-Process powershell -ArgumentList '-NoExit', '-Command', 'Set-Location "C:\Users\rober\Downloads\PsiGestao\frontend"; npm run dev'
