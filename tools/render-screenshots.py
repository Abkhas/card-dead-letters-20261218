#!/usr/bin/env python3
"""Render the four judge screenshots for DEAD LETTERS AT DAWN at
1280x480 from the real game in headless Chrome: 1 mid-hand cover
(trick 6/9, bait telegraphed), 2 title, 3 victory draft, 4 defeat."""
import functools
import http.server
import os
import subprocess
import threading
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "screenshots")
os.makedirs(OUT, exist_ok=True)

handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
PORT = server.server_address[1]
threading.Thread(target=server.serve_forever, daemon=True).start()

import socket
_sock = socket.socket(); _sock.bind(("127.0.0.1", 0)); CDP = _sock.getsockname()[1]; _sock.close()
chrome = subprocess.Popen([
    "/home/hatch/.cache/ms-playwright/chromium-1148/chrome-linux/chrome", "--headless=new", "--no-sandbox",
    "--disable-gpu", f"--remote-debugging-port={CDP}",
    "--window-size=1280,560", "--user-data-dir=/tmp/card-dead-chrome-profile", "about:blank",
], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
for _ in range(40):
    try:
        import urllib.request
        urllib.request.urlopen(f"http://127.0.0.1:{CDP}/json/list", timeout=1)
        break
    except Exception:
        time.sleep(0.5)

shots = [
    ("cover", "1-dead-letters-at-dawn.jpg"),
    ("title", "2-title.jpg"),
    ("victory", "3-victory-draft.jpg"),
    ("defeat", "4-defeat.jpg"),
]
try:
    for pose, name in shots:
        url = f"http://127.0.0.1:{PORT}/game/index.html?shot={pose}"
        subprocess.run([
            "node", os.path.expanduser("~/workspace/makefun-tools/shot-cdp.mjs"),
            str(CDP), os.path.join(OUT, name), "1280", "480", url, "88",
        ], check=True)
finally:
    chrome.terminate()
    server.shutdown()
print("screenshots done")
