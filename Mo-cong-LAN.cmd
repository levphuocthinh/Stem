@echo off
netsh advfirewall firewall show rule name="SPIKE Bai 5 LAN" >nul 2>&1
if not errorlevel 1 (
  echo Quy tac SPIKE Bai 5 LAN da ton tai.
  pause
  exit /b 0
)
netsh advfirewall firewall add rule name="SPIKE Bai 5 LAN" dir=in action=allow protocol=TCP localport=8765 remoteip=LocalSubnet profile=any
if errorlevel 1 echo Hay bam chuot phai vao tep nay va chon Run as administrator.
pause
