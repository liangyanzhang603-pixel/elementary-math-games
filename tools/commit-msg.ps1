<#
  gen-commit-msg.ps1 —— 给 GitHub Desktop 生成中文提交说明（离线、不联网）

  用法（任选一种）：
    1) 双击 tools\commit-msg.bat            （最省事，会自动复制到剪贴板）
    2) 在项目根目录：powershell -ExecutionPolicy Bypass -File tools\commit-msg.ps1
  可选参数：
    -Summary "自己写的标题"   覆盖自动生成的标题
    -Desc    "自己写的正文"   覆盖自动生成的正文
    -NoClip                   不写剪贴板
    -Commit                   直接执行 git commit（标题+正文自动填好），你只需回 Desktop 点 Push
    -Game B1                  指定游戏编号（默认从文件路径里自动识别 A1/A2/B1…）

  说明：
    · 草稿写到 .git\commit-message-draft.txt —— 这个目录 Git 不跟踪，不会出现在 Desktop 的改动列表里。
    · 只读 git 的状态和 diff，不改任何代码文件；加了 -Commit 才会提交。
#>
param(
  [string]$Summary = "",
  [string]$Desc = "",
  [switch]$NoClip,
  [switch]$Commit,
  [switch]$SummaryToClip,
  [string]$Game = ""
)

$ErrorActionPreference = 'Stop'
try { [Console]::OutputEncoding = [System.Text.Encoding]::UTF8 } catch {}

# ---- 调 git 的助手：吞掉 stderr 的 CRLF 之类警告，避免 PS5.1 把它当致命错误 ----
function gitq {
  $prev = $ErrorActionPreference
  $ErrorActionPreference = 'Continue'
  try { return (& git @args 2>$null) } finally { $ErrorActionPreference = $prev }
}

# ---------- 定位仓库根目录（脚本通常在 tools/ 下） ----------
$root = Split-Path -Parent $PSScriptRoot
if (-not (Test-Path (Join-Path $root '.git'))) { $root = (Get-Location).Path }
Push-Location $root
try {
  $gitDir = ([string](gitq rev-parse --git-dir)).Trim()
  if (-not $gitDir) { throw '这里不是 git 仓库' }
  if (-not [System.IO.Path]::IsPathRooted($gitDir)) { $gitDir = Join-Path $root $gitDir }

  # ---------- 1. 收集改动 ----------
  $lines = @(gitq status --porcelain=v1 -uall)
  if ($lines.Count -eq 0) {
    Write-Host '没有未提交的改动，不用写说明' -ForegroundColor Yellow
    return
  }

  $files = @()
  foreach ($ln in $lines) {
    if ([string]::IsNullOrWhiteSpace($ln) -or $ln.Length -lt 4) { continue }
    $st = $ln.Substring(0, 2)
    $path = $ln.Substring(3).Trim()
    if ($path -match ' -> ') { $path = ($path -split ' -> ')[-1] }   # 重命名取新名
    $path = $path.Trim('"')
    if ($st.Trim() -eq '??') { $kind = 'new' }
    elseif ($st -match 'D') { $kind = 'del' }
    else { $kind = 'mod' }
    $files += [pscustomobject]@{ Path = $path; Status = $kind; Add = 0; Del = 0 }
  }

  # ---------- 2. 统计每个文件增减行数 ----------
  foreach ($f in $files) {
    if ($f.Status -eq 'new') {
      if (Test-Path $f.Path) {
        try { $f.Add = [IO.File]::ReadAllLines((Resolve-Path $f.Path)).Count } catch { }
      }
      continue
    }
    $ns = @(gitq diff --numstat HEAD -- $f.Path)
    if ($ns.Count -gt 0 -and $ns[0]) {
      $cols = ("$($ns[0])" -split "`t")
      if ($cols.Count -ge 2) {
        if ($cols[0] -match '^\d+$') { $f.Add = [int]$cols[0] }
        if ($cols[1] -match '^\d+$') { $f.Del = [int]$cols[1] }
      }
    }
  }

  # ---------- 3. 分类 ----------
  $groups = [ordered]@{
    '游戏原型'   = @()
    '关卡数据'   = @()
    '设计与剧本' = @()
    '需求与版本' = @()
    '入口页'     = @()
    '工具脚本'   = @()
    '说明与其他' = @()
  }
  foreach ($f in $files) {
    $p = $f.Path -replace '\\', '/'
    if     ($p -like 'prototypes/*') { $g = '游戏原型' }
    elseif ($p -like 'levels/*')     { $g = '关卡数据' }
    elseif ($p -like 'docs/games/*') { $g = '设计与剧本' }
    elseif ($p -like 'tools/*')      { $g = '工具脚本' }
    elseif ($p -in @('VERSION.md', 'README.md') -or $p -like 'docs/*' -or $p -like '.github/*') { $g = '需求与版本' }
    elseif ($p -in @('index.html', 'hub.css', 'hub.js') -or $p -like 'data/*') { $g = '入口页' }
    else                             { $g = '说明与其他' }
    $groups[$g] = @($groups[$g]) + $f
  }

  # ---------- 4. 识别游戏编号 ----------
  $codes = @()
  if ($Game) { $codes = @($Game) }
  else {
    foreach ($f in $files) {
      foreach ($m in [regex]::Matches($f.Path, '(?<![A-Za-z0-9])([A-D]\d)(?![0-9])')) {
        if ($codes -notcontains $m.Groups[1].Value) { $codes += $m.Groups[1].Value }
      }
    }
    $codes = @($codes | Sort-Object)
  }

  $newN = @($files | Where-Object { $_.Status -eq 'new' }).Count
  $modN = @($files | Where-Object { $_.Status -eq 'mod' }).Count
  $delN = @($files | Where-Object { $_.Status -eq 'del' }).Count
  $statText = "$($files.Count) 个文件（新增 $newN / 修改 $modN"
  if ($delN -gt 0) { $statText += " / 删除 $delN" }
  $statText += "）"

  # ---------- 5. 生成标题 ----------
  if (-not $Summary) {
    $kinds = @()
    if (@($groups['设计与剧本']).Count) { $kinds += '剧本/设计文档' }
    if (@($groups['关卡数据']).Count)   { $kinds += '关卡数据' }
    if (@($groups['游戏原型']).Count)   { $kinds += '游戏原型' }
    if (@($groups['入口页']).Count)     { $kinds += '入口页' }
    if (@($groups['需求与版本']).Count) { $kinds += '文档同步' }
    if (@($groups['工具脚本']).Count)   { $kinds += '工具脚本' }
    if ($kinds.Count -eq 0) { $kinds = @('其他改动') }

    if ($newN -gt 0) { $verb = '新增' } else { $verb = '更新' }
    $who = ''
    if ($codes.Count) { $who = ($codes -join '/') + ' ' }
    $Summary = "$verb $who$($kinds -join ' + ') —— $statText"
  }
  if ($Summary.Length -gt 90) { $Summary = $Summary.Substring(0, 89) + '…' }

  # ---------- 6. 生成正文 ----------
  if (-not $Desc) {
    $sb = New-Object System.Text.StringBuilder
    [void]$sb.AppendLine("本次改动：$statText")
    [void]$sb.AppendLine('')
    foreach ($g in $groups.Keys) {
      $arr = @($groups[$g])
      if ($arr.Count -eq 0) { continue }
      [void]$sb.AppendLine("【$g】")
      foreach ($f in ($arr | Sort-Object Path)) {
        if ($f.Status -eq 'new') { $mark = '+' }
        elseif ($f.Status -eq 'del') { $mark = '-' }
        else { $mark = '~' }
        $parts = @()
        if ($f.Add -gt 0) { $parts += "+$($f.Add)" }
        if ($f.Del -gt 0) { $parts += "-$($f.Del)" }
        $num = ''
        if ($parts.Count) { $num = "（$($parts -join ' / ')）" }
        [void]$sb.AppendLine("  $mark $($f.Path)$num")
      }
      [void]$sb.AppendLine('')
    }
    if ($codes.Count) {
      [void]$sb.AppendLine("涉及游戏：$($codes -join '、')")
      [void]$sb.AppendLine('')
    }
    [void]$sb.AppendLine('（由 tools/commit-msg.ps1 生成，可按需修改）')
    $Desc = $sb.ToString().TrimEnd()
  }

  # ---------- 7. 输出 + 剪贴板 + 草稿 ----------
  Write-Host '================ 标题（Summary，粘进 Desktop 上面那栏）================' -ForegroundColor Cyan
  Write-Host $Summary -ForegroundColor White
  Write-Host ''
  Write-Host '================ 正文（Description，粘进下面那个大框）================' -ForegroundColor Cyan
  Write-Host $Desc -ForegroundColor White
  Write-Host ''

  # 剪贴板：默认只放「正文」——因为 Desktop 的 Summary 是单行框，粘多行会被截断
  $both = "【Summary】`r`n$Summary`r`n`r`n【Description】`r`n$Desc"
  if ($SummaryToClip) { $clip = $Summary; $tip = '已复制「标题」到剪贴板（粘到 Desktop 上面那栏）' }
  else { $clip = $Desc; $tip = '已复制「正文」到剪贴板（粘到 Desktop 下面那个大框）' }
  if (-not $NoClip) {
    try { Set-Clipboard -Value $clip; Write-Host $tip -ForegroundColor Green }
    catch { Write-Host '（剪贴板写入失败，请手动复制上面的文字）' -ForegroundColor Yellow }
  }

  $draft = Join-Path $gitDir 'commit-message-draft.txt'
  Set-Content -Path $draft -Value $both -Encoding UTF8
  Write-Host "完整草稿（标题+正文）已存：$draft" -ForegroundColor DarkGray
  Write-Host '（.git 目录 Git 不跟踪，它不会出现在 Desktop 的改动列表里）' -ForegroundColor DarkGray

  # ---------- 8. 可选：直接提交 ----------
  if ($Commit) {
    Write-Host ''
    Write-Host '开始提交…' -ForegroundColor Yellow
    [void](gitq add -A)
    if ($LASTEXITCODE -ne 0) { throw 'git add 失败' }
    $msgFile = Join-Path $gitDir 'commit-message-full.txt'
    Set-Content -Path $msgFile -Value ($Summary + "`r`n`r`n" + $Desc) -Encoding UTF8
    [void](gitq commit -F $msgFile)
    if ($LASTEXITCODE -ne 0) { throw 'git commit 失败（可能没有内容可提交，或钩子报错）' }
    Write-Host '已提交，现在回 GitHub Desktop 点 Push origin 就行。' -ForegroundColor Green
    gitq log --oneline -1
  }
}
finally { Pop-Location }
