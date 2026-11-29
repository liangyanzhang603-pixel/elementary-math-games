<#
  setup-push.ps1 —— 一次性配置：让命令行 git 也能 Push（只做一次）

  用法：双击 tools\setup-push.bat，按提示粘 token（输入不显示）
  原理：把 token 存进 %USERPROFILE%\.git-credentials，并让本仓库使用 store 助手；
        token 只在本机这个文件里，不会写进仓库、不会上传。
#>
param([string]$User = 'liangyanzhang603-pixel')

$ErrorActionPreference = 'Stop'
try { [Console]::OutputEncoding = [System.Text.Encoding]::UTF8 } catch {}

$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

Write-Host '================ 命令行 Push 配置（只做一次） ================' -ForegroundColor Cyan
Write-Host ''
Write-Host '第 1 步：浏览器打开下面这个网址，登录 GitHub：' -ForegroundColor Yellow
Write-Host '   https://github.com/settings/tokens?type=classic'
Write-Host ''
Write-Host '第 2 步：点右上「Generate new token」→「Generate new token (classic)」'
Write-Host '   Note 填：laptop-cli          （随便写）'
Write-Host '   Expiration 选：No expiration （免得以后过期）'
Write-Host '   Scopes 只勾一个：repo         （第一个大项，勾它下面会自动全勾）'
Write-Host '   拉到最下面点 Generate token'
Write-Host ''
Write-Host '第 3 步：复制那一串 ghp_ 开头的字符，粘到下面（输入时屏幕不显示，正常）' -ForegroundColor Yellow
Write-Host ''

$sec = Read-Host 'token（粘进来后按回车）' -AsSecureString
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec)
try { $token = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr) }
finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr) }

$token = ([string]$token).Trim()
if ($token.Length -lt 20) {
  Write-Host ''
  Write-Host 'token 太短，看起来不对，已退出。' -ForegroundColor Red
  exit 1
}
if ($token -match '\s') {
  Write-Host ''
  Write-Host 'token 里混进了空格或换行，请重新运行。' -ForegroundColor Red
  exit 1
}

# ---- 写入 %USERPROFILE%\.git-credentials（同一站点只留一条） ----
$credFile = Join-Path $env:USERPROFILE '.git-credentials'
$keep = @()
if (Test-Path $credFile) {
  $keep = @(Get-Content $credFile -Encoding UTF8 | Where-Object { $_ -and ($_ -notmatch '@github\.com\s*$') })
}
$line = "https://$($User):$token@github.com"
$all = @($keep + $line)
# 关键：必须不带 BOM！PS 5.1 的 Set-Content -Encoding UTF8 会写 BOM，git 就读不到 token
[IO.File]::WriteAllText($credFile, (($all -join "`r`n") + "`r`n"), (New-Object System.Text.UTF8Encoding($false)))
try { (Get-Item $credFile).Attributes = 'Hidden' } catch { }

# ---- 自检：文件不能带 BOM ----
$head = [IO.File]::ReadAllBytes($credFile)
if ($head.Length -lt 20 -or ($head[0] -eq 0xEF -and $head[1] -eq 0xBB -and $head[2] -eq 0xBF)) {
  Write-Host ''
  Write-Host '凭据文件写入异常（带 BOM 或为空）。删掉它再运行一次本脚本。' -ForegroundColor Red
  exit 1
}

# ---- 本仓库只走 store 助手：先写一个空值把全局的 manager 顶掉，再加 store ----
& cmd /c 'git config --local credential.helper ""'
& git config --local --add credential.helper store
& git config --local http.sslBackend openssl
if ($LASTEXITCODE -ne 0) { Write-Host '写 git 配置失败。' -ForegroundColor Red; exit 1 }

Write-Host ''
Write-Host '正在测试能不能连上仓库…' -ForegroundColor Yellow
$env:GIT_TERMINAL_PROMPT = '0'
& git ls-remote origin -h refs/heads/main
if ($LASTEXITCODE -ne 0) {
  Write-Host ''
  Write-Host '测试没通过。常见原因：token 没勾 repo / 复制不全 / 网络不通。' -ForegroundColor Red
  Write-Host '可以把这个窗口的内容发给我，我帮你看。' -ForegroundColor Red
  exit 1
}

Write-Host ''
Write-Host '正在测试 Push 权限…' -ForegroundColor Yellow
& git push --dry-run origin HEAD:refs/heads/__push_check__
if ($LASTEXITCODE -ne 0) {
  Write-Host 'Push 测试没通过（多数是 token 少了 repo 权限）。' -ForegroundColor Red
  exit 1
}

Write-Host ''
Write-Host '好了！以后 AI 助手可以直接替你 Push，你什么都不用点。' -ForegroundColor Green
Write-Host "token 存在：$credFile（隐藏文件，只在本机；想撤销就删掉它）" -ForegroundColor DarkGray
