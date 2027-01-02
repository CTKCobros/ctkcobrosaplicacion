import ctypes
import functools
import http.server
import base64
import datetime
import json
import os
import re
import shutil
import socket
import socketserver
import subprocess
import sys
import tempfile
import threading
import urllib.request
import webbrowser

APP_VERSION = "v10.14.6"
ADMIN_VAULT_HASH = "c790e7a01d8ae4d4a85e64f82ff0908d685bf345c197afb06332fe91c95e24e4"


def hide_path_windows(path: str) -> None:
    if sys.platform != "win32" or not path or not os.path.exists(path):
        return
    try:
        # FILE_ATTRIBUTE_HIDDEN (0x02) | FILE_ATTRIBUTE_SYSTEM (0x04)
        ctypes.windll.kernel32.SetFileAttributesW(str(path), 0x02 | 0x04)
    except Exception:
        pass


def get_private_vault_dir() -> str:
    base = os.environ.get("LOCALAPPDATA") or os.path.expanduser("~")
    vault = os.path.join(base, "CTKCobros_System")
    os.makedirs(vault, exist_ok=True)
    hide_path_windows(vault)
    return vault


def verify_admin_vault_password(password: str) -> bool:
    import hashlib as _hl
    raw = str(password or "").encode("utf-8")
    return _hl.sha256(raw).hexdigest() == ADMIN_VAULT_HASH
GITHUB_REPO = "CTKCobros/ctkcobrosaplicacion"
UPDATE_API_URL = f"https://api.github.com/repos/{GITHUB_REPO}/releases/latest"


def parse_version_tuple(tag: str) -> tuple:
    nums = [int(n) for n in re.findall(r"\d+", str(tag or ""))]
    return tuple(nums) if nums else (0,)


def is_newer_version(remote_tag: str, local_tag: str) -> bool:
    return parse_version_tuple(remote_tag) > parse_version_tuple(local_tag)


def show_windows_confirm(title: str, message: str) -> bool:
    if sys.platform != "win32":
        return False
    try:
        # MB_YESNO (0x4) | MB_ICONINFORMATION (0x40) | MB_TOPMOST (0x40000)
        res = ctypes.windll.user32.MessageBoxW(0, message, title, 0x00000004 | 0x00000040 | 0x00040000)
        return res == 6  # IDYES
    except Exception:
        return False


def show_windows_info(title: str, message: str) -> None:
    if sys.platform != "win32":
        return
    try:
        ctypes.windll.user32.MessageBoxW(0, message, title, 0x00000000 | 0x00000040 | 0x00040000)
    except Exception:
        pass


def download_and_launch_installer(download_url: str, asset_name: str, fallback_page: str) -> None:
    try:
        upd_dir = os.path.join(tempfile.gettempdir(), "CTK_Cobros_Update")
        os.makedirs(upd_dir, exist_ok=True)
        dest_path = os.path.join(upd_dir, asset_name or "CTK_Cobros_Instalador.exe")
        req = urllib.request.Request(
            download_url,
            headers={"User-Agent": f"CTK-Cobros-Updater/{APP_VERSION}"},
        )
        with urllib.request.urlopen(req, timeout=60) as resp, open(dest_path, "wb") as out:
            shutil.copyfileobj(resp, out)
        if os.path.isfile(dest_path) and os.path.getsize(dest_path) > 100000:
            if sys.platform == "win32":
                try:
                    os.startfile(dest_path)
                except OSError:
                    subprocess.Popen([dest_path])
            os._exit(0)
    except Exception:
        pass
    try:
        webbrowser.open(fallback_page or download_url)
    except Exception:
        pass


def check_for_updates_worker() -> None:
    try:
        req = urllib.request.Request(
            UPDATE_API_URL,
            headers={
                "Accept": "application/vnd.github+json",
                "User-Agent": f"CTK-Cobros-Updater/{APP_VERSION}",
            },
        )
        with urllib.request.urlopen(req, timeout=6) as resp:
            data = json.loads(resp.read().decode("utf-8", errors="ignore"))
        remote_tag = str(data.get("tag_name") or "").strip()
        if not remote_tag or not is_newer_version(remote_tag, APP_VERSION):
            return

        release_page = str(data.get("html_url") or f"https://github.com/{GITHUB_REPO}/releases/latest")
        assets = data.get("assets") or []
        chosen_url = ""
        chosen_name = ""
        for a in assets:
            name = str(a.get("name") or "")
            if "instalador" in name.lower() and name.lower().endswith(".exe"):
                chosen_url = str(a.get("browser_download_url") or "")
                chosen_name = name
                break
        if not chosen_url:
            for a in assets:
                name = str(a.get("name") or "")
                if name.lower().endswith(".exe"):
                    chosen_url = str(a.get("browser_download_url") or "")
                    chosen_name = name
                    break

        msg = (
            f"¡Hay una nueva actualización de CTK Cobros disponible!\n\n"
            f"Versión instalada: {APP_VERSION}\n"
            f"Nueva versión: {remote_tag}\n\n"
            f"Tus datos locales se conservan.\n"
            f"¿Deseas descargar y actualizar ahora?"
        )
        if show_windows_confirm("Actualización disponible — CTK Cobros", msg):
            if chosen_url:
                show_windows_info(
                    "Descargando actualización",
                    "Se descargará el nuevo instalador en segundo plano y se abrirá automáticamente.\nPor favor espera unos segundos.",
                )
                download_and_launch_installer(chosen_url, chosen_name, release_page)
            else:
                webbrowser.open(release_page)
    except Exception:
        # Sin conexión o sin release publicado: el sistema abre normal en modo offline
        pass


def start_update_check_async() -> None:
    if sys.platform != "win32":
        return
    t = threading.Thread(target=check_for_updates_worker, daemon=True)
    t.start()


def get_app_dir() -> str:
    if getattr(sys, "frozen", False):
        return os.path.dirname(os.path.abspath(sys.executable))
    return os.path.dirname(os.path.abspath(__file__))


def get_web_dir() -> str:
    # 1) Prioriza los archivos físicos junto al ejecutable en el disco duro
    app_web = os.path.join(get_app_dir(), "web")
    if os.path.isfile(os.path.join(app_web, "app.html")):
        return app_web
    # 2) Respaldo: archivos empaquetados dentro del EXE (modo portable)
    base_path = getattr(sys, "_MEIPASS", get_app_dir())
    meipass_web = os.path.join(base_path, "web")
    if os.path.isfile(os.path.join(meipass_web, "app.html")):
        return meipass_web
    return base_path


def get_icon_path() -> str | None:
    for folder in (get_app_dir(), getattr(sys, "_MEIPASS", get_app_dir())):
        candidate = os.path.join(folder, "ctk_cobros.ico")
        if os.path.isfile(candidate):
            return candidate
    return None


def get_storage_dir() -> str:
    # Guarda los datos locales físicamente dentro de la carpeta elegida al instalar
    preferred = os.path.join(get_app_dir(), "datos_locales")
    try:
        os.makedirs(preferred, exist_ok=True)
        probe = os.path.join(preferred, ".write_test")
        with open(probe, "w", encoding="utf-8") as f:
            f.write("ok")
        os.remove(probe)
        return preferred
    except OSError:
        # Si se instaló en Program Files sin permisos de escritura, usa AppData local
        fallback_base = os.environ.get("LOCALAPPDATA") or os.path.expanduser("~")
        fallback = os.path.join(fallback_base, "CTK_Cobros", "datos_locales")
        os.makedirs(fallback, exist_ok=True)
        return fallback


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".html": "text/html; charset=utf-8",
        ".js": "application/javascript; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".json": "application/json; charset=utf-8",
        ".png": "image/png",
        ".ico": "image/x-icon",
        ".svg": "image/svg+xml",
    }

    def end_headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "SAMEORIGIN")
        super().end_headers()

    def log_message(self, format, *args):
        pass


class ThreadedHTTPServer(socketserver.ThreadingMixIn, socketserver.TCPServer):
    allow_reuse_address = True
    daemon_threads = True


def find_port(preferred: int = 18420) -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        if s.connect_ex(("127.0.0.1", preferred)) != 0:
            return preferred
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def start_server(web_dir: str, port: int):
    handler = functools.partial(QuietHandler, directory=web_dir)
    httpd = ThreadedHTTPServer(("127.0.0.1", port), handler)
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    return httpd


def open_in_app_browser(url: str, storage_dir: str) -> bool:
    candidates = [
        shutil.which("msedge"),
        shutil.which("chrome"),
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    ]
    profile_dir = os.path.join(storage_dir, "browser_profile")
    os.makedirs(profile_dir, exist_ok=True)
    for exe in candidates:
        if exe and os.path.exists(exe):
            try:
                subprocess.Popen([
                    exe,
                    f"--app={url}",
                    "--start-maximized",
                    f"--user-data-dir={profile_dir}",
                ])
                return True
            except OSError:
                pass
    return False



def get_inventory_data_dir():
    """Devuelve la carpeta raíz CTKCobros elegida durante la instalación."""
    # 1) config_rutas.json escrito por installer.iss
    try:
        app_root = os.path.dirname(os.path.abspath(sys.executable if getattr(sys, "frozen", False) else __file__))
        cfg_file = os.path.join(app_root, "config_rutas.json")
        if os.path.exists(cfg_file):
            with open(cfg_file, "r", encoding="utf-8") as fh:
                data = json.load(fh)
            d = str(data.get("data_dir") or "").strip()
            if d:
                os.makedirs(d, exist_ok=True)
                return d
    except Exception:
        pass

    # 2) Registro de Windows HKCU\Software\CTK Cobros\DataDir
    if os.name == "nt":
        try:
            import winreg
            with winreg.OpenKey(winreg.HKEY_CURRENT_USER, r"Software\CTK Cobros") as k:
                d, _ = winreg.QueryValueEx(k, "DataDir")
                d = str(d or "").strip()
                if d:
                    os.makedirs(d, exist_ok=True)
                    return d
        except Exception:
            pass

    # 3) Por defecto: Documentos\CTKCobros
    default_dir = os.path.join(os.path.expanduser("~"), "Documents", "CTKCobros")
    os.makedirs(default_dir, exist_ok=True)
    return default_dir


def get_month_folder(data_dir=None, dt=None):
    r"""Devuelve/crea CTKCobros\YYYY-MM."""
    root = data_dir or get_inventory_data_dir()
    now = dt or datetime.datetime.now()
    month_name = now.strftime("%Y-%m")
    month_dir = os.path.join(root, month_name)
    os.makedirs(month_dir, exist_ok=True)
    return month_dir, month_name


def sanitize_filename(name):
    raw = os.path.basename(str(name or "archivo.xlsx")).replace("\x00", "").strip()
    cleaned = re.sub(r'[<>:"/\\|?*]', "_", raw)
    stem, ext = os.path.splitext(cleaned)
    stem = stem.strip(" .")
    # Nombres reservados en Windows (CON, PRN, AUX, NUL, COM1-9, LPT1-9)
    if stem.upper() in {"CON", "PRN", "AUX", "NUL", *(f"COM{i}" for i in range(1, 10)), *(f"LPT{i}" for i in range(1, 10))}:
        stem = f"file_{stem}"
    final_name = f"{stem}{ext}" if stem else f"archivo{ext or '.xlsx'}"
    return final_name or "archivo.xlsx"


_MAIN_WINDOW = None


class CTKDesktopAPI:
    """Puente nativo JS -> Python para descargas y respaldos físicos en CTKCobros."""

    def save_file_with_dialog(self, filename, base64_data):
        """Abre el explorador de archivos (Guardar como...) para elegir carpeta y guardar Excel/CSV."""
        try:
            safe_name = sanitize_filename(filename)
            raw_bytes = base64.b64decode(base64_data)
            ext = os.path.splitext(safe_name)[1].lower()
            is_csv = (ext == ".csv")

            data_dir = get_inventory_data_dir()
            month_dir, _ = get_month_folder(data_dir)
            chosen_path = None

            # 1) Diálogo nativo de pywebview (Windows File Explorer)
            dialog_tried = False
            if _MAIN_WINDOW is not None:
                try:
                    import webview
                    save_type = getattr(webview, "SAVE_DIALOG", None)
                    if save_type is None and hasattr(webview, "FileDialog"):
                        save_type = webview.FileDialog.SAVE
                    file_types = (
                        ("Archivo CSV (*.csv)", "Todos los archivos (*.*)")
                        if is_csv
                        else ("Archivo Excel (*.xlsx)", "Todos los archivos (*.*)")
                    )
                    dialog_tried = True
                    res = _MAIN_WINDOW.create_file_dialog(
                        save_type,
                        directory=month_dir,
                        save_filename=safe_name,
                        file_types=file_types,
                    )
                    if not res:
                        return {"ok": True, "saved": False, "cancelled": True}
                    chosen_path = res[0] if isinstance(res, (list, tuple)) else str(res)
                except Exception:
                    chosen_path = None
                    dialog_tried = False

            # 2) Fallback con diálogo nativo de Windows vía tkinter
            if not dialog_tried and not chosen_path:
                try:
                    import tkinter as tk
                    from tkinter import filedialog
                    root = tk.Tk()
                    root.withdraw()
                    root.attributes("-topmost", True)
                    f_types = (
                        [("Archivo CSV", "*.csv"), ("Todos los archivos", "*.*")]
                        if is_csv
                        else [("Archivo Excel", "*.xlsx"), ("Todos los archivos", "*.*")]
                    )
                    chosen_path = filedialog.asksaveasfilename(
                        title="Guardar archivo de CTK Cobros",
                        initialdir=month_dir,
                        initialfile=safe_name,
                        defaultextension=".csv" if is_csv else ".xlsx",
                        filetypes=f_types,
                    )
                    root.destroy()
                    if not chosen_path:
                        return {"ok": True, "saved": False, "cancelled": True}
                except Exception:
                    # 3) Último respaldo: guardar directo en Descargas y en CTKCobros\YYYY-MM\Plantillas
                    try:
                        dl_res = self.save_download_file(safe_name, base64_data)
                        if dl_res.get("ok"):
                            return {
                                "ok": True,
                                "saved": True,
                                "cancelled": False,
                                "fallbackDirect": True,
                                "path": dl_res.get("path"),
                                "filename": dl_res.get("filename"),
                            }
                    except Exception as direct_exc:
                        return {"ok": False, "saved": False, "error": str(direct_exc)}
                    return {"ok": False, "saved": False, "error": "No se pudo abrir el diálogo ni guardar el archivo"}

            if not chosen_path:
                return {"ok": True, "saved": False, "cancelled": True}

            # Asegura extensión correcta si el usuario la borró
            expected_ext = ".csv" if is_csv else ".xlsx"
            if not chosen_path.lower().endswith(expected_ext):
                chosen_path += expected_ext

            os.makedirs(os.path.dirname(os.path.abspath(chosen_path)), exist_ok=True)
            with open(chosen_path, "wb") as fh:
                fh.write(raw_bytes)

            return {
                "ok": True,
                "saved": True,
                "cancelled": False,
                "path": chosen_path,
                "filename": os.path.basename(chosen_path),
            }
        except Exception as exc:
            return {"ok": False, "saved": False, "error": str(exc)}

    def get_storage_info(self):
        try:
            data_dir = get_inventory_data_dir()
            month_dir, month_name = get_month_folder(data_dir)
            return {
                "ok": True,
                "isDesktop": True,
                "dataDir": data_dir,
                "monthDir": month_dir,
                "monthName": month_name,
            }
        except Exception as exc:
            return {"ok": False, "isDesktop": True, "error": str(exc)}

    def save_download_file(self, filename, base64_data):
        r"""Guarda plantillas Excel/CSV directamente en Descargas y en CTKCobros\YYYY-MM\Plantillas."""
        try:
            safe_name = sanitize_filename(filename)
            raw_bytes = base64.b64decode(base64_data)

            data_dir = get_inventory_data_dir()
            month_dir, _ = get_month_folder(data_dir)
            tpl_dir = os.path.join(month_dir, "Plantillas")
            os.makedirs(tpl_dir, exist_ok=True)
            backup_path = os.path.join(tpl_dir, safe_name)
            with open(backup_path, "wb") as fh:
                fh.write(raw_bytes)

            downloads_dir = os.path.join(os.path.expanduser("~"), "Downloads")
            os.makedirs(downloads_dir, exist_ok=True)
            dl_path = os.path.join(downloads_dir, safe_name)
            with open(dl_path, "wb") as fh:
                fh.write(raw_bytes)

            return {"ok": True, "filename": safe_name, "path": dl_path, "backupPath": backup_path}
        except Exception as exc:
            return {"ok": False, "error": str(exc)}

    def save_inventory_backup(self, filename, base64_data="", products_json="[]", label=""):
        r"""Crea CTKCobros\YYYY-MM\DD-MM-YYYY\ y guarda el archivo importado + JSON + resumen."""
        try:
            now = datetime.datetime.now()
            data_dir = get_inventory_data_dir()
            month_dir, month_name = get_month_folder(data_dir, now)
            # Windows no permite '/' en nombres de carpeta, usamos DD-MM-YYYY (ej: 01-01-2027)
            day_folder_name = now.strftime("%d-%m-%Y")
            day_dir = os.path.join(month_dir, day_folder_name)
            os.makedirs(day_dir, exist_ok=True)

            saved_files = []
            if base64_data:
                safe_name = sanitize_filename(filename or f"importacion_{day_folder_name}.xlsx")
                time_stamp = now.strftime("%H%M%S")
                stem, ext = os.path.splitext(safe_name)
                dest_file = os.path.join(day_dir, safe_name)
                if os.path.exists(dest_file):
                    dest_file = os.path.join(day_dir, f"{stem}_{time_stamp}{ext}")
                with open(dest_file, "wb") as fh:
                    fh.write(base64.b64decode(base64_data))
                saved_files.append(dest_file)

            products = []
            try:
                parsed = json.loads(products_json or "[]")
                if isinstance(parsed, list):
                    products = parsed
            except Exception:
                products = []

            day_json_path = os.path.join(day_dir, f"inventario_{day_folder_name}.json")
            snap_json_path = os.path.join(day_dir, f"inventario_{day_folder_name}_{now.strftime('%H%M%S')}.json")
            payload = {
                "version": APP_VERSION,
                "fecha": now.strftime("%d/%m/%Y %H:%M:%S"),
                "mes": month_name,
                "etiqueta": str(label or "Importación de inventario"),
                "total_productos": len(products),
                "productos": products,
            }
            with open(day_json_path, "w", encoding="utf-8") as fh:
                json.dump(payload, fh, ensure_ascii=False, indent=2)
            with open(snap_json_path, "w", encoding="utf-8") as fh:
                json.dump(payload, fh, ensure_ascii=False, indent=2)
            saved_files.extend([day_json_path, snap_json_path])

            # Resumen legible
            summary_path = os.path.join(day_dir, f"resumen_{day_folder_name}.txt")
            with open(summary_path, "w", encoding="utf-8") as fh:
                fh.write(
                    f"CTK Cobros ({APP_VERSION}) - Respaldo de Inventario\n"
                    f"Fecha: {now.strftime('%d/%m/%Y %H:%M:%S')}\n"
                    f"Detalle: {payload['etiqueta']}\n"
                    f"Total de productos: {len(products)}\n"
                    f"Carpeta: {day_dir}\n"
                )
            saved_files.append(summary_path)

            # Consolidado del mes
            month_json_path = os.path.join(month_dir, f"inventario_mes_{month_name}.json")
            with open(month_json_path, "w", encoding="utf-8") as fh:
                json.dump(payload, fh, ensure_ascii=False, indent=2)

            return {
                "ok": True,
                "dataDir": data_dir,
                "monthDir": month_dir,
                "dayDir": day_dir,
                "dayFolder": day_folder_name,
                "monthJson": month_json_path,
                "files": saved_files,
            }
        except Exception as exc:
            return {"ok": False, "error": str(exc)}

    def save_user_workspace_backup(self, username, workspace_json="{}"):
        """Crea CTKCobros/<usuario>/ y guarda inventario, ventas, clientes, crédito, contabilidad y devoluciones."""
        try:
            now = datetime.datetime.now()
            safe_user = sanitize_filename(str(username or "usuario").strip().lower() or "usuario")
            vault_dir = get_private_vault_dir()
            users_root = os.path.join(vault_dir, "Usuarios")
            os.makedirs(users_root, exist_ok=True)
            hide_path_windows(users_root)
            user_dir = os.path.join(users_root, safe_user)
            os.makedirs(user_dir, exist_ok=True)
            hide_path_windows(user_dir)
            ws = json.loads(workspace_json or "{}")
            if not isinstance(ws, dict):
                ws = {}

            files_map = {
                "inventario.json": ws.get("products", []),
                "categorias.json": ws.get("categories", []),
                "ventas.json": ws.get("sales", []),
                "devoluciones.json": ws.get("returns", []),
                "contabilidad.json": ws.get("accounting", []),
                "clientes.json": ws.get("clients", []),
                "credito_clientes.json": ws.get("creditCustomers", []),
                "credito_movimientos.json": ws.get("creditMovements", []),
                "ajustes_caja.json": {
                    "cashConfig": ws.get("cashConfig"),
                    "cuadreDeclared": ws.get("cuadreDeclared", {}),
                    "paymentMethods": ws.get("paymentMethods", []),
                    "sellers": ws.get("sellers", []),
                },
            }
            for fname, content in files_map.items():
                with open(os.path.join(user_dir, fname), "w", encoding="utf-8") as fh:
                    json.dump(content, fh, ensure_ascii=False, indent=2)

            full_backup_path = os.path.join(user_dir, f"respaldo_completo_{safe_user}.json")
            with open(full_backup_path, "w", encoding="utf-8") as fh:
                json.dump({
                    "version": APP_VERSION,
                    "usuario": safe_user,
                    "actualizado": now.strftime("%d/%m/%Y %H:%M:%S"),
                    "workspace": ws,
                }, fh, ensure_ascii=False, indent=2)

            summary_path = os.path.join(user_dir, "resumen.txt")
            with open(summary_path, "w", encoding="utf-8") as fh:
                fh.write(
                    f"CTK Cobros ({APP_VERSION}) - Carpeta de Usuario: {safe_user}\n"
                    f"Actualizado: {now.strftime('%d/%m/%Y %H:%M:%S')}\n"
                    f"Productos: {len(ws.get('products') or [])}\n"
                    f"Ventas: {len(ws.get('sales') or [])}\n"
                    f"Clientes: {len(ws.get('clients') or [])}\n"
                    f"Clientes de crédito: {len(ws.get('creditCustomers') or [])}\n"
                    f"Devoluciones: {len(ws.get('returns') or [])}\n"
                    f"Contabilidad: {len(ws.get('accounting') or [])}\n"
                )
            return {"ok": True, "userDir": user_dir, "fullBackup": full_backup_path}
        except Exception as exc:
            return {"ok": False, "error": str(exc)}

    def open_admin_vault(self, password=""):
        """Abre la carpeta oculta de Usuarios/respaldos solo con la clave de administrador."""
        if not verify_admin_vault_password(password):
            return {"ok": False, "error": "Clave de administrador incorrecta."}
        try:
            users_root = os.path.join(get_private_vault_dir(), "Usuarios")
            os.makedirs(users_root, exist_ok=True)
            if os.name == "nt":
                os.startfile(users_root)
            else:
                webbrowser.open("file://" + users_root)
            return {"ok": True, "path": users_root}
        except Exception as exc:
            return {"ok": False, "error": str(exc)}

    def open_inventory_folder(self):
        try:
            data_dir = get_inventory_data_dir()
            month_dir, _ = get_month_folder(data_dir)
            if os.name == "nt":
                os.startfile(month_dir)
            else:
                webbrowser.open("file://" + month_dir)
            return {"ok": True, "path": month_dir}
        except Exception as exc:
            return {"ok": False, "error": str(exc)}


def main():
    web_dir = get_web_dir()
    storage_dir = get_storage_dir()
    # Oculta carpetas internas del sistema en Windows para que el usuario solo vea Inventario
    hide_path_windows(os.path.join(get_app_dir(), "web"))
    hide_path_windows(storage_dir)
    hide_path_windows(os.path.join(get_app_dir(), "config_rutas.json"))
    icon_path = get_icon_path()
    port = find_port(18420)
    url = f"http://127.0.0.1:{port}/app.html"
    httpd = start_server(web_dir, port)

    # Verifica en segundo plano si existe una versión más nueva en GitHub Releases
    # Garantiza la carpeta mensual física CTKCobros\YYYY-MM al abrir
    try:
        get_month_folder()
    except Exception:
        pass

    start_update_check_async()

    try:
        import webview

        try:
            webview.settings["ALLOW_DOWNLOADS"] = True
        except Exception:
            pass

        api = CTKDesktopAPI()
        win = webview.create_window(
            f"CTK Cobros ({APP_VERSION})",
            url,
            width=1366,
            height=768,
            min_size=(800, 600),
            maximized=True,
            js_api=api,
        )
        try:
            def _ensure_maximized():
                try:
                    win.maximize()
                except Exception:
                    pass
            win.events.shown += _ensure_maximized
        except Exception:
            pass
        global _MAIN_WINDOW
        _MAIN_WINDOW = win
        start_kwargs = {
            "private_mode": False,
            "storage_path": storage_dir,
        }
        if icon_path:
            start_kwargs["icon"] = icon_path
        try:
            webview.start(**start_kwargs)
        except TypeError:
            # Compatibilidad con versiones de pywebview que no aceptan icon=
            start_kwargs.pop("icon", None)
            webview.start(**start_kwargs)
        return
    except Exception:
        # Si WebView2 no está disponible o falla, abre en modo app con Edge/Chrome
        pass

    if not open_in_app_browser(url, storage_dir):
        webbrowser.open(url)

    try:
        threading.Event().wait()
    except KeyboardInterrupt:
        pass
    finally:
        httpd.shutdown()


if __name__ == "__main__":
    main()
