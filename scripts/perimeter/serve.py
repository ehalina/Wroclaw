"""Add the perimeter only to the loopback preview. Never write into www."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from io import BytesIO
from pathlib import Path
import sys
from urllib.parse import urlsplit

HERE = Path(__file__).resolve().parent
WEB = HERE.parents[1] / 'www'
FILES = {'/perimeter/' + name: HERE / name for name in
         ('preview.js', 'preview.css', 'path.json', 'banks.webp')}


class Preview(SimpleHTTPRequestHandler):
    def __init__(self, *args):
        super().__init__(*args, directory=str(WEB))

    def translate_path(self, path):
        asset = FILES.get(urlsplit(path).path)
        return str(asset) if asset else super().translate_path(path)

    def send_head(self):
        if urlsplit(self.path).path != '/scene.js':
            return super().send_head()
        source = (WEB / 'scene.js').read_text()
        anchor = 'visit(views[0]);'
        if source.count(anchor) == 1:
            source = "import { install } from './perimeter/preview.js';\n" + source.replace(
                anchor, anchor + '\n  install({scene, camera, model, renderer, visit, views, requestFrame});')
        else:
            self.log_error('Scene changed, perimeter preview unavailable')
        data = source.encode()
        self.send_response(200)
        self.send_header('Content-Type', 'text/javascript; charset=utf-8')
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        return BytesIO(data)


if __name__ == '__main__':
    with ThreadingHTTPServer(('127.0.0.1', int(sys.argv[1])), Preview) as server:
        print(f'Preview http://127.0.0.1:{server.server_port}', flush=True)
        server.serve_forever()
