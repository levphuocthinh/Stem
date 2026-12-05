@echo off
chcp 65001 >nul
netsh advfirewall firewall show rule name="STEM Square Thu Vien LAN" >nul 2>&1
if not errorlevel 1 (
  echo Quy tac mang LAN cho Thu vien STEM Square ^(cong 8766^) da ton tai.
) else (
  netsh advfirewall firewall add rule name="STEM Square Thu Vien LAN" dir=in action=allow protocol=TCP localport=8766 remoteip=LocalSubnet profile=any
  if errorlevel 1 (
    echo Hay bam chuot phai vao tep nay va chon Run as administrator.
    pause
    exit /b 1
  )
  echo Da mo cong 8766 cho mang LAN thanh cong.
)
pause
