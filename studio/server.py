import base64
import json
import os
import sys
import urllib.parse
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SRC_DIR = os.path.join(ROOT_DIR, "src")
FINAL_DIR = os.path.join(ROOT_DIR, "final")


class StudioHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT_DIR, **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == "/api/canisters":
            files = []
            if os.path.isdir(SRC_DIR):
                for name in sorted(os.listdir(SRC_DIR)):
                    if name.lower().endswith(".png"):
                        files.append(name)
            payload = json.dumps({"files": files}).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(payload)))
            self.end_headers()
            self.wfile.write(payload)
            return
        super().do_GET()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == "/api/save":
            length = int(self.headers.get("Content-Length", 0))
            raw = self.rfile.read(length)
            try:
                data = json.loads(raw.decode("utf-8"))
                filename = os.path.basename(data.get("filename", "cover.jpg"))
                if not filename.lower().endswith((".jpg", ".jpeg", ".png")):
                    filename += ".jpg"
                data_url = data.get("dataUrl", "")
                if "," not in data_url:
                    raise ValueError("Invalid dataUrl")
                b64 = data_url.split(",", 1)[1]
                os.makedirs(FINAL_DIR, exist_ok=True)
                out_path = os.path.join(FINAL_DIR, filename)
                with open(out_path, "wb") as f:
                    f.write(base64.b64decode(b64))
                resp = json.dumps({"ok": True, "path": out_path}).encode("utf-8")
                self.send_response(200)
                self.send_header("Content-Type", "application/json; charset=utf-8")
                self.send_header("Content-Length", str(len(resp)))
                self.end_headers()
                self.wfile.write(resp)
            except Exception as e:
                resp = json.dumps({"ok": False, "error": str(e)}).encode("utf-8")
                self.send_response(500)
                self.send_header("Content-Type", "application/json; charset=utf-8")
                self.send_header("Content-Length", str(len(resp)))
                self.end_headers()
                self.wfile.write(resp)
            return
        self.send_error(404)


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
    server = ThreadingHTTPServer(("127.0.0.1", port), StudioHandler)
    print(f"Mannol v9 HTML Studio running at http://127.0.0.1:{port}/studio/")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
