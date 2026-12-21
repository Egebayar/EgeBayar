# NEXUS 2027 Gradian - Windows Fare Yardimcisi
# Tum kontrol yalnizca yerel bilgisayarinizda ve sizin onayinizla calisir.
# Bu script yerel 127.0.0.1:8765 adresini dinler. Internetten erisilemez.
# Durdurmak icin bu pencereye donup CTRL+C basin.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Windows.Forms
Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
public static class NexusMouse {
  [StructLayout(LayoutKind.Sequential)] public struct POINT { public int X; public int Y; }
  [DllImport("user32.dll")] public static extern bool GetCursorPos(out POINT p);
  [DllImport("user32.dll")] public static extern bool SetCursorPos(int x, int y);
  [DllImport("user32.dll")] public static extern void mouse_event(uint flags, uint dx, uint dy, int wheel, UIntPtr info);
}
"@
function Random-Pin {
 $buf=New-Object byte[] 4
 $rng=[System.Security.Cryptography.RandomNumberGenerator]::Create()
 try {$rng.GetBytes($buf)} finally {$rng.Dispose()}
 return ([BitConverter]::ToUInt32($buf,0) % 900000 + 100000).ToString()
}
function Read-Bytes($stream,[int]$count) {
 $buf=New-Object byte[] $count; $at=0
 while($at -lt $count){
   $n=$stream.Read($buf,$at,$count-$at)
   if($n -le 0){throw 'Baglanti kesildi'}
   $at += $n
 }
 return ,$buf
}
function Send-Json($stream,[string]$json) {
 $bytes=[Text.Encoding]::UTF8.GetBytes($json)
 if($bytes.Length -lt 126) {
   $frame=New-Object byte[] (2+$bytes.Length)
   $frame[0]=129
   $frame[1]=[byte]$bytes.Length
   [Array]::Copy($bytes,0,$frame,2,$bytes.Length)
 } else {
   $frame=New-Object byte[] (4+$bytes.Length)
   $frame[0]=129; $frame[1]=126
   $frame[2]=[byte]($bytes.Length -shr 8)
   $frame[3]=[byte]($bytes.Length -band 255)
   [Array]::Copy($bytes,0,$frame,4,$bytes.Length)
 }
 $stream.Write($frame,0,$frame.Length); $stream.Flush()
}
function Move-Mouse([int]$dx,[int]$dy){
 $point=New-Object NexusMouse+POINT
 [NexusMouse]::GetCursorPos([ref]$point) | Out-Null
 $bounds=[System.Windows.Forms.SystemInformation]::VirtualScreen
 $x=[Math]::Max($bounds.Left,[Math]::Min($bounds.Right-1,$point.X+[Math]::Max(-75,[Math]::Min(75,$dx))))
 $y=[Math]::Max($bounds.Top,[Math]::Min($bounds.Bottom-1,$point.Y+[Math]::Max(-75,[Math]::Min(75,$dy))))
 [NexusMouse]::SetCursorPos([int]$x,[int]$y) | Out-Null
}
function Do-Mouse($message){
 switch ([string]$message.mode) {
   'move' {
     if($null -ne $message.dx -and $null -ne $message.dy){
       Move-Mouse ([int]$message.dx) ([int]$message.dy)
     }
   }
   'left'   { [NexusMouse]::mouse_event(0x0002,0,0,0,[UIntPtr]::Zero); [NexusMouse]::mouse_event(0x0004,0,0,0,[UIntPtr]::Zero) }
   'right'  { [NexusMouse]::mouse_event(0x0008,0,0,0,[UIntPtr]::Zero); [NexusMouse]::mouse_event(0x0010,0,0,0,[UIntPtr]::Zero) }
   'down'   { [NexusMouse]::mouse_event(0x0002,0,0,0,[UIntPtr]::Zero) }
   'up'     { [NexusMouse]::mouse_event(0x0004,0,0,0,[UIntPtr]::Zero) }
   'scroll' {
     $d=[Math]::Max(-360,[Math]::Min(360,[int]$message.dy))
     [NexusMouse]::mouse_event(0x0800,0,0,$d,[UIntPtr]::Zero)
   }
 }
}
$allowed=@(
 'https://nexus-2027-gradian.onrender.com',
 'https://nexus-2027-winter.onrender.com',
 'https://nexus-egebayar.onrender.com'
)
$pin=Random-Pin
Write-Host ''
Write-Host '  NEXUS 2027 GRADIAN - FARE YARDIMCISI' -ForegroundColor Cyan
Write-Host '  -----------------------------------'
Write-Host '  Bu program sadece kendi bilgisayarinizdaki 127.0.0.1 adresinde calisir.' -ForegroundColor Gray
Write-Host '  Yalnizca sizin onayladiginiz NEXUS oturumlari fareyi yonetebilir.' -ForegroundColor Gray
Write-Host ''
Write-Host '  YEREL ONAY KODU: ' -NoNewline
Write-Host $pin -ForegroundColor Yellow
Write-Host ''
$confirm=Read-Host '  Fare yardimcisini baslatmak icin EVET yazin'
if($confirm -ne 'EVET'){Write-Host 'Islem iptal edildi.';return}
$listener=New-Object Net.Sockets.TcpListener([Net.IPAddress]::Loopback,8765)
try {$listener.Start()} catch {Write-Host 'Port 8765 zaten kullanimda veya engellendi.';return}
Write-Host '  Baslatildi. CTRL+C ile her an kapatabilirsiniz.' -ForegroundColor Green
try {
 while($true){
  $client=$listener.AcceptTcpClient()
  try {
   $client.ReceiveTimeout=60000
   $client.SendTimeout=12000
   $stream=$client.GetStream()
   $raw=New-Object Collections.Generic.List[byte]
   while($raw.Count -lt 8192){
    $b=$stream.ReadByte()
    if($b -lt 0){throw 'HTTP baglantisi kapandi'}
    $raw.Add([byte]$b)
    $n=$raw.Count
    if($n -ge 4 -and $raw[$n-4] -eq 13 -and $raw[$n-3] -eq 10 -and $raw[$n-2] -eq 13 -and $raw[$n-1] -eq 10){break}
   }
   if($raw.Count -ge 8192){throw 'Header cok uzun'}
   $header=[Text.Encoding]::ASCII.GetString($raw.ToArray())
   $origin=[regex]::Match($header,'(?im)^Origin:\s*(\S+)').Groups[1].Value
   $key=[regex]::Match($header,'(?im)^Sec-WebSocket-Key:\s*(\S+)').Groups[1].Value
   if($allowed -notcontains $origin -or -not $key){throw 'Baglanti kaynagi izinli degil'}
   $sha=[Security.Cryptography.SHA1]::Create()
   try{$digest=$sha.ComputeHash([Text.Encoding]::ASCII.GetBytes($key+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11'))}finally{$sha.Dispose()}
   $accept=[Convert]::ToBase64String($digest)
   $reply="HTTP/1.1 101 Switching Protocols" + [char]13 + [char]10 + "Upgrade: websocket" + [char]13 + [char]10 + "Connection: Upgrade" + [char]13 + [char]10 + "Sec-WebSocket-Accept: $accept" + [char]13 + [char]10 + [char]13 + [char]10
   $bytes=[Text.Encoding]::ASCII.GetBytes($reply)
   $stream.Write($bytes,0,$bytes.Length)
   $authenticated=$false
   $attempts=0
   while($client.Connected){
    $a=Read-Bytes $stream 2
    $opcode=($a[0] -band 15)
    if($opcode -eq 8){break}
    if($opcode -ne 1){throw 'Yalnizca metin mesaji kabul edilir'}
    if(($a[1] -band 128) -eq 0){throw 'Maskesiz istemci mesaji'}
    $len=[int]($a[1] -band 127)
    if($len -eq 126){$lenBytes=Read-Bytes $stream 2;$len=[int]$lenBytes[0]*256+[int]$lenBytes[1]}
    if($len -eq 127 -or $len -gt 4096){throw 'Mesaj boyutu siniri'}
    $mask=Read-Bytes $stream 4;$data=Read-Bytes $stream $len
    for($i=0;$i -lt $len;$i++){$data[$i]=$data[$i] -bxor $mask[$i % 4]}
    try {$msg=[Text.Encoding]::UTF8.GetString($data) | ConvertFrom-Json -ErrorAction Stop} catch {continue}
    if(-not $authenticated){
      if($msg.type -eq 'auth' -and ([string]$msg.pin) -ceq $pin){
        $authenticated=$true
        Send-Json $stream '{"type":"auth-ok"}'
        Write-Host '  Tarayici yerel onayla baglandi.' -ForegroundColor Green
      }else{
        $attempts++
        Send-Json $stream '{"type":"auth-fail"}'
        if($attempts -ge 3){throw 'Cok sayida hatali kod'}
      }
      continue
    }
    if($msg.type -eq 'mouse'){
      Do-Mouse $msg
    }
   }
  } catch {
    Write-Host ('  Oturum kapandi: '+$_.Exception.Message) -ForegroundColor DarkYellow
  } finally {
    [NexusMouse]::mouse_event(0x0004,0,0,0,[UIntPtr]::Zero)
    [NexusMouse]::mouse_event(0x0010,0,0,0,[UIntPtr]::Zero)
    $client.Close()
  }
 }
} finally {$listener.Stop()}
