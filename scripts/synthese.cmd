@echo off
setlocal EnableExtensions EnableDelayedExpansion

rem synthese.cmd - synthese des informations materielles de la machine (Windows).
rem A executer localement par l'utilisateur. Le site GitHub Pages ne peut pas lancer ce script.

set "VERSION=1.0.0"
set "RAW=0"
set "NOSUDO=0"

:parse
if "%~1"=="" goto run
if /I "%~1"=="-h" goto help
if /I "%~1"=="--help" goto help
if /I "%~1"=="-V" goto version
if /I "%~1"=="--version" goto version
if /I "%~1"=="--raw" set "RAW=1" & shift & goto parse
if /I "%~1"=="--no-sudo" set "NOSUDO=1" & shift & goto parse
echo Option inconnue : %~1 1>&2
call :help 1>&2
exit /b 2

:help
echo Usage : scripts\synthese.cmd [options]
echo.
echo Affiche les informations du processeur, de la memoire vive et des composants essentiels.
echo.
echo Options :
echo   -h, --help    Affiche cette aide.
echo   -V, --version Affiche la version du script.
echo   --raw         Affiche la sortie brute des commandes.
echo   --no-sudo     Accepte pour parite CLI (sans effet sous Windows).
exit /b 0

:version
echo synthese.cmd %VERSION%
exit /b 0

:run
where powershell >nul 2>nul
if errorlevel 1 (
  echo PowerShell est requis pour executer ce script.
  exit /b 1
)

if "%RAW%"=="1" (
  powershell -NoProfile -ExecutionPolicy Bypass -Command ^
    "$ErrorActionPreference='SilentlyContinue';" ^
    "Write-Output '== PROCESSEUR (CPU) =='; Get-CimInstance Win32_Processor | Format-List *;" ^
    "Write-Output ''; Write-Output '== MEMOIRE VIVE (RAM) =='; Get-CimInstance Win32_OperatingSystem | Format-List TotalVisibleMemorySize,FreePhysicalMemory; Get-CimInstance Win32_PhysicalMemory | Format-List Manufacturer,Capacity,Speed,ConfiguredClockSpeed,SMBIOSMemoryType,DeviceLocator;" ^
    "Write-Output ''; Write-Output '== DISQUES =='; Get-CimInstance Win32_DiskDrive | Format-List Model,Size,MediaType,InterfaceType,SerialNumber;" ^
    "Write-Output ''; Write-Output '== CARTE GRAPHIQUE =='; Get-CimInstance Win32_VideoController | Format-List Name,AdapterRAM,DriverVersion;" ^
    "Write-Output ''; Write-Output '== SYSTEME =='; Get-CimInstance Win32_ComputerSystem | Format-List Manufacturer,Model,SystemType; Get-CimInstance Win32_OperatingSystem | Format-List Caption,Version,OSArchitecture;"
  exit /b %errorlevel%
)

powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$ErrorActionPreference='SilentlyContinue';" ^
  "function Section($t){ Write-Host ''; Write-Host ('== ' + $t + ' ==') -ForegroundColor Cyan }" ^
  "Section 'SYSTEME'; $cs=Get-CimInstance Win32_ComputerSystem; $os=Get-CimInstance Win32_OperatingSystem; if($cs){'Machine : ' + $cs.Manufacturer + ' ' + $cs.Model; 'Type    : ' + $cs.SystemType}; if($os){'OS      : ' + $os.Caption + ' (' + $os.OSArchitecture + ')'; 'Version : ' + $os.Version}" ^
  "Section 'PROCESSEUR (CPU)'; $cpu=Get-CimInstance Win32_Processor | Select-Object -First 1; if($cpu){'Nom          : ' + $cpu.Name; 'Architecture : ' + $cpu.AddressWidth + ' bits'; 'Coeurs       : ' + $cpu.NumberOfCores; 'Threads      : ' + $cpu.NumberOfLogicalProcessors; 'Frequence    : ' + $cpu.MaxClockSpeed + ' MHz'}" ^
  "Section 'MEMOIRE VIVE (RAM)'; if($os){ $total=[math]::Round($os.TotalVisibleMemorySize/1MB,2); $free=[math]::Round($os.FreePhysicalMemory/1MB,2); $used=[math]::Round($total-$free,2); 'Total      : ' + $total + ' Go'; 'Utilisee   : ' + $used + ' Go'; 'Disponible : ' + $free + ' Go' }" ^
  "Section 'MODULES MEMOIRE'; $mem=Get-CimInstance Win32_PhysicalMemory; if($mem){ $i=0; foreach($m in $mem){ $i++; $size=[math]::Round($m.Capacity/1GB,2); 'Module ' + $i + ' : ' + $size + ' Go | ' + $m.Speed + ' MHz | ' + $m.DeviceLocator } } else { 'Aucune information disponible.' }" ^
  "Section 'DISQUES'; $disks=Get-CimInstance Win32_DiskDrive; if($disks){ foreach($d in $disks){ $size=[math]::Round($d.Size/1GB,2); 'Disque : ' + $d.Model + ' | ' + $size + ' Go | ' + $d.MediaType + ' | ' + $d.InterfaceType } } else { 'Aucune information disponible.' }" ^
  "Section 'CARTE GRAPHIQUE'; $gpus=Get-CimInstance Win32_VideoController; if($gpus){ foreach($g in $gpus){ $ram=''; if($g.AdapterRAM -gt 0){ $ram=' | VRAM: ' + [math]::Round($g.AdapterRAM/1GB,2) + ' Go' }; 'GPU : ' + $g.Name + $ram } } else { 'Aucune information disponible.' }" ^
  "Write-Host ''"

exit /b %errorlevel%
