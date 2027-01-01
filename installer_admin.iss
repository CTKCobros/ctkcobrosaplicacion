[Setup]
AppId={{9E7F5B32-7D85-4F99-AF4C-5B2F0D313702}}
AppName=CTK Cobros Administrador
AppVersion=10.14.4
AppPublisher=CTK Cobros - ctksistech.com
AppPublisherURL=https://ctksistech.com
AppSupportURL=https://ctksistech.com
DefaultDirName=C:\CTK_Cobros_Admin
DisableDirPage=no
UsePreviousAppDir=yes
DefaultGroupName=CTK Cobros Admin
DisableProgramGroupPage=yes
AllowNoIcons=yes
LicenseFile=LICENCIA_CTK_COBROS.txt
OutputDir=dist
OutputBaseFilename=CTK_Cobros_Admin_Instalador
SetupIconFile=ctk_cobros_admin.ico
WizardSmallImageFile=wizard_small.bmp
UninstallDisplayIcon={app}\ctk_cobros_admin.ico
Compression=lzma2
SolidCompression=yes
WizardStyle=modern
PrivilegesRequired=admin
CloseApplications=yes

[Languages]
Name: "spanish"; MessagesFile: "compiler:Languages\Spanish.isl"

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"

[Files]
Source: "dist\CTK_Cobros_Admin.exe"; DestDir: "{app}"; Flags: ignoreversion
Source: "ctk_cobros_admin.ico"; DestDir: "{app}"; Flags: ignoreversion
Source: "LICENCIA_CTK_COBROS.txt"; DestDir: "{app}"; Flags: ignoreversion

[Icons]
Name: "{autoprograms}\CTK Cobros Admin"; Filename: "{app}\CTK_Cobros_Admin.exe"; IconFilename: "{app}\ctk_cobros_admin.ico"
Name: "{autodesktop}\CTK Cobros Admin"; Filename: "{app}\CTK_Cobros_Admin.exe"; IconFilename: "{app}\ctk_cobros_admin.ico"; Tasks: desktopicon

[Run]
Filename: "{app}\CTK_Cobros_Admin.exe"; Description: "Abrir CTK Cobros Administrador ahora"; Flags: nowait postinstall skipifsilent
