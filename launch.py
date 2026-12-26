"""Serve only this demo directory over loopback."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import webbrowser


def create_server(port=8000, handler_class=SimpleHTTPRequestHandler):
    handler = partial(handler_class, directory=str(Path(__file__).resolve().parent))
    return ThreadingHTTPServer(('127.0.0.1', port), handler)


def serve():
    with create_server() as server:
        url = 'http://127.0.0.1:8000/tabletop.html'
        print(f'借伞已启动，请保留本窗口。按 Ctrl+C 结束。\n{url}')
        webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == '__main__':
    serve()
