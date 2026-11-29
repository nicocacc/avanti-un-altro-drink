#!/usr/bin/env python3
"""Avanti un Altro Drink! - server locale facoltativo (solo libreria standard di Python).

Serve i file del gioco e fa da "ponte" tra gli schermi, così il conduttore può stare
su un telefono o su un altro computer collegato allo stesso Wi-Fi.
Se usi un solo computer (conduttore + proiettore come secondo schermo) NON serve:
basta il sito su GitHub Pages.
"""
import argparse
import json
import mimetypes
import pathlib
import socket
import sys
import threading
import time
import webbrowser
from collections import deque
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, unquote, urlparse

ROOT = pathlib.Path(__file__).resolve().parent
mimetypes.add_type('text/javascript', '.js')
mimetypes.add_type('image/webp', '.webp')


def local_ipv4():
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        try:
            s.connect(('1.1.1.1', 80))  # non invia nulla: serve solo a leggere la scheda di rete in uso
            return s.getsockname()[0]
        finally:
            s.close()
    except OSError:
        try:
            return socket.gethostbyname(socket.gethostname())
        except OSError:
            return '127.0.0.1'


class Bus:
    """Ultimi messaggi scambiati tra conduttore e concorrente."""
    def __init__(self):
        self.lock = threading.Lock()
        self.items = deque(maxlen=400)
        self.n = 0

    def now(self):
        return int(time.time() * 1000)

    def push(self, msg):
        with self.lock:
            self.n += 1
            self.items.append({'n': self.n, 't': self.now(), 'm': msg})

    def since(self, after):
        with self.lock:
            return [x for x in self.items if x['n'] > after], self.now()


bus = Bus()


class Handler(BaseHTTPRequestHandler):
    def log_message(self, fmt, *args):
        if '/api/' not in self.path:
            print('%s %s' % (self.address_string(), fmt % args))

    def send_bytes(self, code, body, ctype, cache=False):
        self.send_response(code)
        self.send_header('Content-Type', ctype)
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Cache-Control', 'public, max-age=60' if cache else 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.end_headers()
        self.wfile.write(body)

    def send_json(self, value, code=200):
        self.send_bytes(code, json.dumps(value, ensure_ascii=False).encode('utf-8'), 'application/json; charset=utf-8')

    def do_GET(self):
        url = urlparse(self.path)
        path = unquote(url.path)
        if path == '/api/ping':
            ip = local_ipv4()
            port = self.server.server_port
            return self.send_json({'avantiDrink': True, 'last': bus.n,
                                   'phone': f'http://{ip}:{port}/conduttore.html',
                                   'screen': f'http://{ip}:{port}/concorrente.html'})
        if path == '/api/recv':
            try:
                after = int(parse_qs(url.query).get('after', ['0'])[0])
            except ValueError:
                after = 0
            items, now = bus.since(after)
            return self.send_json({'messages': items, 'now': now})
        # file statici
        if path.endswith('/'):
            path += 'index.html'
        try:
            file = (ROOT / path.lstrip('/')).resolve()
            file.relative_to(ROOT)
        except (ValueError, OSError):
            return self.send_json({'error': 'Non trovato'}, 404)
        if not file.is_file() or file.name == 'server.py' or any(p.startswith('.') for p in file.relative_to(ROOT).parts):
            return self.send_json({'error': 'Non trovato'}, 404)
        ctype = mimetypes.guess_type(str(file))[0] or 'application/octet-stream'
        if ctype.startswith('text/') or ctype.endswith('javascript'):
            ctype += '; charset=utf-8'
        return self.send_bytes(200, file.read_bytes(), ctype, cache=file.parent.name in ('foto', 'musica'))

    def do_POST(self):
        if urlparse(self.path).path != '/api/send':
            return self.send_json({'error': 'Non trovato'}, 404)
        origin = self.headers.get('Origin')
        host = self.headers.get('Host', '')
        if origin and origin not in (f'http://{host}', f'https://{host}'):
            return self.send_json({'error': 'Origine non permessa'}, 403)
        try:
            length = int(self.headers.get('Content-Length', '0'))
            if length > 16384:
                return self.send_json({'error': 'Messaggio troppo grande'}, 413)
            msg = json.loads(self.rfile.read(length))
            if not isinstance(msg, dict) or 'id' not in msg:
                raise ValueError('Messaggio non valido')
            bus.push(msg)
            return self.send_json({'ok': True})
        except (ValueError, json.JSONDecodeError) as exc:
            return self.send_json({'error': str(exc)}, 400)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--port', type=int, default=8765)
    parser.add_argument('--no-browser', action='store_true')
    args = parser.parse_args()
    try:
        server = ThreadingHTTPServer(('0.0.0.0', args.port), Handler)
    except OSError as exc:
        print('ERRORE: porta occupata. ' + str(exc))
        input('Premi Invio per chiudere...')
        sys.exit(1)
    ip = local_ipv4()
    home = f'http://localhost:{server.server_port}/'
    print('\n' + '=' * 60)
    print(' AVANTI UN ALTRO DRINK!')
    print(' Su questo computer:        ' + home)
    print(' Conduttore dal telefono:   ' + f'http://{ip}:{server.server_port}/conduttore.html')
    print(' Schermo da altro computer: ' + f'http://{ip}:{server.server_port}/concorrente.html')
    print(' (telefono e computer sullo stesso Wi-Fi)')
    print(' Tieni APERTA questa finestra. Per chiudere: CTRL+C')
    print('=' * 60 + '\n')
    if not args.no_browser:
        threading.Timer(.6, lambda: webbrowser.open(home)).start()
    try:
        server.serve_forever(poll_interval=.2)
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == '__main__':
    main()
