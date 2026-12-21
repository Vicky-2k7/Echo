"""Private playtest relay. Use a trusted network or an HTTPS reverse proxy."""
import json, os, time, sqlite3, re, secrets
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from contextlib import closing

db=os.getenv('BEACON_DB','beacon.sqlite')
def handle(d):
    code,token,op=(d.get(k,'') for k in ('code','token','op'))
    if not all(isinstance(x,str) for x in (code,token,op)) or not re.fullmatch('[0-9A-F]{12}',code):
        return 'invalid'
    now=int(time.time())
    with closing(sqlite3.connect(db)) as c, c:
        c.execute('begin immediate')
        c.execute('delete from missions where expires<=?',(now,))
        row=c.execute('select owner,winner,puzzle from missions where code=?',(code,)).fetchone()
        if not re.fullmatch('[a-f0-9]{48}',token): return 'invalid'
        if op=='open' and not row:
            puzzle=secrets.choice(['1212','2112','1121','2121','1221','2212'])
            point=d.get("point")
            if not isinstance(point,list) or len(point)!=4 or not all(type(n)==int and 0<=n<=m for n,m in zip(point,[31,2,27,23])): return "invalid"
            puzzle+=":"+",".join(map(str,point))
            c.execute('insert into missions values(?,?,?,?,?)',(code,token,'',puzzle,now+604800))
            return 'waiting'
        if not row: return 'missing'
        owner,winner,puzzle=row
        if op in ('open','poll') and owner==token:
            return 'saved' if winner else 'waiting'
        if token==owner: return 'invalid'
        if winner: return 'credited' if token==winner else 'taken'
        if op=='join': return puzzle
        if op=='finish' and d.get('answer')==puzzle:
            c.execute('update missions set winner=? where code=?',(token,code))
            return 'credited'
        return 'invalid'

class Relay(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path!="/": return self.send_error(404)
        from pathlib import Path
        data=Path(__file__).with_name("Undertow.html").read_bytes()
        self.send_response(200)
        self.send_header("Content-Type","text/html; charset=utf-8")
        self.send_header("Content-Length",str(len(data)))
        self.end_headers()
        self.wfile.write(data)
    def do_POST(self):
        try:
            n=int(self.headers.get('Content-Length','0'))
            if self.path!='/' or not 0<n<=512: raise ValueError
            d=json.loads(self.rfile.read(n))
            if not isinstance(d,dict): raise ValueError
            reply=handle(d).encode()
        except (ValueError,TypeError):
            self.send_error(400)
            return
        self.send_response(200)
        self.send_header('Content-Length',str(len(reply)))
        self.end_headers()
        self.wfile.write(reply)

if __name__=='__main__':
    with sqlite3.connect(db) as c:
        c.execute('create table if not exists missions(code text primary key,owner text,winner text,puzzle text,expires integer)')
        c.execute('create index if not exists expiry on missions(expires)')
    ThreadingHTTPServer((os.getenv('BEACON_BIND','127.0.0.1'),8787),Relay).serve_forever()
