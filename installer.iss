[Setup]
AppId={{8D6E4A21-6C74-4E88-9F3B-4A1E9C202601}}
AppName=CTK Cobros
AppVersion=10.4.10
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
Name: "{app}\datos_locales"; Permissions: users-modify; Attribs: hidden system; Flags: uninsneveruninstall
Name: "{app}\web"; Attribs: hidden system

[Registry]
Root: HKCU; Subkey: "Software\CTK Cobros"; ValueType: string; ValueName: "DataDir"; ValueData: "{code:GetDataDir}"; Flags: uninsdeletevalue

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
Filename: "attrib.exe"; Parameters: "+h +s ""{app}\web"" /S /D"; Flags: runhidden
Filename: "attrib.exe"; Parameters: "+h +s ""{app}\datos_locales"""; Flags: runhidden
Filename: "attrib.exe"; Parameters: "+h +s ""{app}\config_rutas.json"""; Flags: runhidden
Filename: "{app}\CTK_Cobros.exe"; Description: "Abrir CTK Cobros ahora"; Flags: nowait postinstall skipifsilent

[Code]
var
  DataDirPage: TInputDirWizardPage;

function GetDataDir(Param: string): string;
begin
  if DataDirPage <> nil then
    Result := RemoveBackslashUnlessRoot(DataDirPage.Values[0])
  else
    Result := ExpandConstant('{userdocs}\CTKCobros');
end;

procedure InitializeWizard;
begin
  DataDirPage := CreateInputDirPage(
    wpSelectDir,
    'Carpeta de Inventarios y Respaldos',
    '¿Dónde deseas guardar el respaldo físico de tu inventario?',
    'Selecciona la carpeta principal. Dentro se creará automáticamente una carpeta por cada mes (ej: 2027-01) y, al importar inventarios, una carpeta con la fecha (ej: 01-01-2027).',
    False,
    'CTKCobros'
  );
  DataDirPage.Add('Ruta de inventarios (carpeta CTKCobros):');
  DataDirPage.Values[0] := ExpandConstant('{userdocs}\CTKCobros');
end;

function UpdateReadyMemo(Space, NewLine, MemoUserInfoInfo, MemoDirInfo, MemoTypeInfo, MemoComponentsInfo, MemoGroupInfo, MemoTasksInfo: string): string;
begin
  Result := '';
  if MemoDirInfo <> '' then
    Result := Result + MemoDirInfo + NewLine + NewLine;
  Result := Result + 'Carpeta de inventarios físicos (CTKCobros):' + NewLine + Space + GetDataDir('') + NewLine + NewLine;
  if MemoTasksInfo <> '' then
    Result := Result + MemoTasksInfo + NewLine;
end;

procedure CurStepChanged(CurStep: TSetupStep);
var
  DataDir, MonthDir, CfgPath, EscDir, JsonContent: string;
begin
  if CurStep = ssPostInstall then
  begin
    DataDir := GetDataDir('');
    MonthDir := AddBackslash(DataDir) + GetDateTimeString('yyyy-mm', '-', ':');
    ForceDirectories(DataDir);
    ForceDirectories(MonthDir);

    EscDir := DataDir;
    StringChangeEx(EscDir, '\', '\\', True);
    JsonContent := '{' + #13#10 + '  "data_dir": "' + EscDir + '"' + #13#10 + '}';
    CfgPath := ExpandConstant('{app}\config_rutas.json');
    SaveStringToFile(CfgPath, JsonContent, False);
  end;
end;
