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


def get_web_dir() -> str:
    base_path = getattr(sys, "_MEIPASS", os.path.dirname(os.path.abspath(__file__)))
    web_sub = os.path.join(base_path, "web")
    return web_sub if os.path.isdir(web_sub) else base_path


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".html": "text/html; charset=utf-8",
        ".js": "application/javascript; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".json": "application/json; charset=utf-8",
        ".png": "image/png",
        ".svg": "image/svg+xml",
    }

    def log_message(self, format, *args):
        pass


def find_port(preferred: int = 18420) -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        if s.connect_ex(("127.0.0.1", preferred)) != 0:
            return preferred
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def start_server(web_dir: str, port: int):
    handler = functools.partial(QuietHandler, directory=web_dir)
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("127.0.0.1", port), handler)
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    return httpd


def open_in_app_browser(url: str) -> bool:
    candidates = [
        shutil.which("msedge"),
        shutil.which("chrome"),
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    ]
    for exe in candidates:
        if exe and os.path.exists(exe):
            try:
                subprocess.Popen([exe, f"--app={url}", "--window-size=1280,820"])
                return True
            except OSError:
                pass
    return False


def main():
    web_dir = get_web_dir()
    port = find_port(18420)
    url = f"http://127.0.0.1:{port}/index.html"
    httpd = start_server(web_dir, port)

    try:
        import webview
        webview.create_window("CTK Cobros", url, width=1280, height=820, min_size=(380, 640))
        webview.start()
        return
    except ImportError:
        pass

    if not open_in_app_browser(url):
        webbrowser.open(url)

    try:
        threading.Event().wait()
    except KeyboardInterrupt:
        pass
    finally:
        httpd.shutdown()


if __name__ == "__main__":
    main()
