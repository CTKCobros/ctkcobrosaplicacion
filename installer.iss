[Setup]
AppId={{8D6E4A21-6C74-4E88-9F3B-4A1E9C202601}}
AppName=CTK Cobros
AppVersion=10.0
AppPublisher=CTK Cobros - ctksistech.com
AppPublisherURL=https://ctksistech.com
AppSupportURL=https://ctksistech.com
DefaultDirName=C:\CTK_Cobros
DisableDirPage=no
UsePreviousAppDir=yes
DefaultGroupName=CTK Cobros
DisableProgramGroupPage=yes
AllowNoIcons=yes
LicenseFile=LICENCIA_CTK_COBROS.txt
OutputDir=dist
OutputBaseFilename=CTK_Cobros_Instalador
SetupIconFile=ctk_cobros.ico
WizardSmallImageFile=wizard_small.bmp
UninstallDisplayIcon={app}\ctk_cobros.ico
Compression=lzma2
SolidCompression=yes
WizardStyle=modern
PrivilegesRequired=admin
CloseApplications=yes

[Languages]
Name: "spanish"; MessagesFile: "compiler:Languages\Spanish.isl"

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"

[Dirs]
Name: "{app}\datos_locales"; Permissions: users-modify; Flags: uninsneveruninstall

[Files]
Source: "dist\CTK_Cobros.exe"; DestDir: "{app}"; Flags: ignoreversion
Source: "ctk_cobros.ico"; DestDir: "{app}"; Flags: ignoreversion
Source: "LICENCIA_CTK_COBROS.txt"; DestDir: "{app}"; Flags: ignoreversion
Source: "index.html"; DestDir: "{app}\web"; Flags: ignoreversion
Source: "manifest.json"; DestDir: "{app}\web"; Flags: ignoreversion
Source: "sw.js"; DestDir: "{app}\web"; Flags: ignoreversion
Source: "icon-192.png"; DestDir: "{app}\web"; Flags: ignoreversion
Source: "icon-512.png"; DestDir: "{app}\web"; Flags: ignoreversion
Source: "logo-ctk.png"; DestDir: "{app}\web"; Flags: ignoreversion
Source: "logo-ctk-blanco.png"; DestDir: "{app}\web"; Flags: ignoreversion
Source: "css\*"; DestDir: "{app}\web\css"; Flags: ignoreversion recursesubdirs createallsubdirs
Source: "js\*"; DestDir: "{app}\web\js"; Flags: ignoreversion recursesubdirs createallsubdirs
Source: "icons\*"; DestDir: "{app}\web\icons"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{autoprograms}\CTK Cobros"; Filename: "{app}\CTK_Cobros.exe"; IconFilename: "{app}\ctk_cobros.ico"
Name: "{autodesktop}\CTK Cobros"; Filename: "{app}\CTK_Cobros.exe"; IconFilename: "{app}\ctk_cobros.ico"; Tasks: desktopicon

[Run]
Filename: "{app}\CTK_Cobros.exe"; Description: "Abrir CTK Cobros ahora"; Flags: nowait postinstall skipifsilent
