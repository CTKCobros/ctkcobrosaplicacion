import functools
import http.server
import os
import shutil
import socket
import socketserver
import subprocess
import sys
import threading
import webbrowser


def get_app_dir() -> str:
    if getattr(sys, "frozen", False):
        return os.path.dirname(os.path.abspath(sys.executable))
    return os.path.dirname(os.path.abspath(__file__))


def get_web_dir() -> str:
    # 1) Prioriza los archivos físicos junto al ejecutable en el disco duro
    app_web = os.path.join(get_app_dir(), "web")
    if os.path.isfile(os.path.join(app_web, "index.html")):
        return app_web
    # 2) Respaldo: archivos empaquetados dentro del EXE (modo portable)
    base_path = getattr(sys, "_MEIPASS", get_app_dir())
    meipass_web = os.path.join(base_path, "web")
    if os.path.isfile(os.path.join(meipass_web, "index.html")):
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
                    "--window-size=1280,820",
                    f"--user-data-dir={profile_dir}",
                ])
                return True
            except OSError:
                pass
    return False


def main():
    web_dir = get_web_dir()
    storage_dir = get_storage_dir()
    icon_path = get_icon_path()
    port = find_port(18420)
    url = f"http://127.0.0.1:{port}/index.html"
    httpd = start_server(web_dir, port)

    try:
        import webview

        webview.create_window(
            "CTK Cobros",
            url,
            width=1280,
            height=820,
            min_size=(380, 640),
        )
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
