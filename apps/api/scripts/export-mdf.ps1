# تصدير جداول Printer.mdf إلى JSON لنقلها إلى PostgreSQL.
# يُرفق ملف MDF كـ User Instance بنفس سلسلة اتصال البرنامج الأصلي — قراءة فقط.
#
#   pwsh -File scripts/export-mdf.ps1 -Mdf "C:\...\DATA\Printer.mdf" -Out .\mdf-export

param(
  [Parameter(Mandatory = $true)][string]$Mdf,
  [string]$Out = "./mdf-export"
)

$ErrorActionPreference = 'Stop'

if (-not (Test-Path $Mdf)) { throw "لم يُعثر على ملف قاعدة البيانات: $Mdf" }
New-Item -ItemType Directory -Force -Path $Out | Out-Null

$cs = "Data Source=.\SQLEXPRESS;AttachDbFilename='$Mdf';Integrated Security=True;User Instance=True;Connect Timeout=90;"
$cn = New-Object System.Data.SqlClient.SqlConnection $cs
$cn.Open()
Write-Host "متصل بـ $Mdf"

$tables = @(
  'tb_customer', 'tb_tager', 'tb_class', 'tb_stock', 'tb_work_measure', 'tb_work',
  'tb_content', 'tb_order', 'tb_order_content', 'tb_price_order',
  'tb_various', 'tb_various_content', 'tb_price_various',
  'tb_nshra', 'tb_recieve_order'
)

foreach ($t in $tables) {
  $da = New-Object System.Data.SqlClient.SqlDataAdapter("select * from $t", $cn)
  $dt = New-Object System.Data.DataTable
  [void]$da.Fill($dt)

  $rows = @()
  foreach ($r in $dt.Rows) {
    $o = [ordered]@{}
    foreach ($c in $dt.Columns) {
      $v = $r[$c.ColumnName]
      if ($v -is [System.DBNull]) { $v = $null }
      elseif ($v -is [datetime]) { $v = $v.ToString('yyyy-MM-dd') }
      $o[$c.ColumnName] = $v
    }
    $rows += [pscustomobject]$o
  }

  $path = Join-Path $Out "$t.json"
  # -Depth للاحتفاظ بالصفوف المتداخلة، و UTF8 لأن المحتوى عربي
  ConvertTo-Json -InputObject @($rows) -Depth 4 | Set-Content -Path $path -Encoding UTF8
  Write-Host ("  {0,-22} {1,6} صف" -f $t, $dt.Rows.Count)
}

$cn.Close()
Write-Host "تم التصدير إلى $Out"
