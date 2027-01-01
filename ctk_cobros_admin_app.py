"""
CTK Cobros — Aplicación Independiente SOLO ADMINISTRADOR (Windows Desktop)
v10.14.4

Abre directamente el panel privado de Administrador:
    https://www.ctksistech.com/ctk-ad05
en pantalla completa maximizada, con perfil y almacenamiento separados
de la aplicación de ventas (Supervisor / Vendedor).

Para compilar a .exe en Windows:
    pip install pywebview pyinstaller
    pyinstaller --noconsole --onefile --icon=ctk_cobros_admin.ico --name=CTK_Cobros_Admin ctk_cobros_admin_app.py
"""
import os
import shutil
import subprocess
import webbrowser

APP_VERSION = "v10.14.4"
ADMIN_URL = "https://www.ctksistech.com/ctk-ad05"


def get_storage_dir() -> str:
    base = os.environ.get("LOCALAPPDATA") or os.path.expanduser("~")
    path = os.path.join(base, "CTK_Cobros_Admin_Desktop")
    os.makedirs(path, exist_ok=True)
    return path


def get_icon_path() -> str | None:
    here = os.path.dirname(os.path.abspath(__file__))
    cand = os.path.join(here, "ctk_cobros_admin.ico")
    return cand if os.path.exists(cand) else None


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


def main():
    storage_dir = get_storage_dir()
    icon_path = get_icon_path()

    try:
        import webview

        try:
            webview.settings["ALLOW_DOWNLOADS"] = True
        except Exception:
            pass

        win = webview.create_window(
            f"CTK Cobros — Solo Administrador ({APP_VERSION})",
            ADMIN_URL,
            width=1366,
            height=768,
            min_size=(800, 600),
            maximized=True,
        )

        def _ensure_maximized():
            try:
                win.maximize()
            except Exception:
                pass

        try:
            win.events.shown += _ensure_maximized
        except Exception:
            pass

        start_kwargs = {
            "private_mode": False,
            "storage_path": storage_dir,
        }
        if icon_path:
            start_kwargs["icon"] = icon_path
        try:
            webview.start(**start_kwargs)
        except TypeError:
            start_kwargs.pop("icon", None)
            webview.start(**start_kwargs)
        return
    except Exception:
        pass

    if not open_in_app_browser(ADMIN_URL, storage_dir):
        webbrowser.open(ADMIN_URL)


if __name__ == "__main__":
    main()
