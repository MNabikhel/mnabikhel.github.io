New-Item -ItemType Directory -Force out | Out-Null
Add-Type -AssemblyName System.Windows.Forms, System.Drawing, UIAutomationClient, UIAutomationTypes
function Shot($n) {
  try { $b=[System.Windows.Forms.SystemInformation]::VirtualScreen; $m=New-Object Drawing.Bitmap $b.Width,$b.Height
    $g=[Drawing.Graphics]::FromImage($m); $g.CopyFromScreen($b.X,$b.Y,0,0,$m.Size); $m.Save("$PWD\out\$n.png"); $g.Dispose(); $m.Dispose() } catch { "shot $n failed: $_" }
}
$file=(Resolve-Path Northgate_WIP_Dashboard.pbit).Path
$exe='C:\Program Files\Microsoft Power BI Desktop\bin\PBIDesktop.exe'
Start-Process $exe -ArgumentList "`"$file`"" -WindowStyle Maximized
$port=$null
for($i=1;$i -le 24;$i++){
  Start-Sleep 10
  if($i % 2 -eq 0){ Shot ("t{0:000}" -f ($i*10)) }
  Get-Process PBIDesktop -EA SilentlyContinue | % { "$($i*10)s window: '$($_.MainWindowTitle)'" }
  if(-not $port){ $s=Get-Process msmdsrv -EA SilentlyContinue | Select -First 1
    if($s){ $port=(Get-NetTCPConnection -OwningProcess $s.Id -State Listen -EA SilentlyContinue | Select -First 1).LocalPort; "engine port $port" } }
}
if($port){
  $dll=Get-ChildItem 'C:\Program Files\Microsoft Power BI Desktop\bin' -Recurse -Filter '*AdomdClient*.dll' | Select -First 1; "adomd $($dll.FullName)"
  try {
    Add-Type -Path $dll.FullName
    $c=New-Object Microsoft.AnalysisServices.AdomdClient.AdomdConnection "Data Source=localhost:$port"; $c.Open()
    foreach($q in 'EVALUATE ROW("Contract",[Contract Value Revised],"Earned",[Earned Revenue],"Billed",[Billed to Date],"OverUnder",[Over Under Billing],"GP",[GP Pct],"Pct",[Pct Complete],"Pending",[Pending CO Exposure],"Approved",[Approved COs],"ToComplete",[Cost to Complete],"CumCost",[Cumulative Cost],"Dates",COUNTROWS(Dates))',
      'EVALUATE SUMMARIZECOLUMNS(Projects[Project ID],"Earned",[Earned Revenue],"OU",[Over Under Billing],"GP",[GP Pct],"Alert",[Margin Alert])'){
      $k=$c.CreateCommand(); $k.CommandText=$q; $r=$k.ExecuteReader()
      while($r.Read()){ 'ROW ' + ((0..($r.FieldCount-1) | % { $r.GetName($_)+'='+$r.GetValue($_) }) -join ' | ') }
      $r.Close()
    }
  } catch { "query failed: $_" }
} else { 'no engine found' }
Shot 'final'
Get-ChildItem "$env:LOCALAPPDATA\Microsoft\Power BI Desktop\Traces" -Recurse -EA SilentlyContinue | Select -First 5 FullName
