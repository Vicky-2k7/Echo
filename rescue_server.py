"""Asynchronous rescue API. Bind locally behind an HTTPS proxy with rate limits."""
from contextlib import closing
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import hashlib, json, os, secrets, sqlite3, time
from pathlib import Path

DB = os.getenv("ECHO_DB", "rescues.sqlite")
WORLD = json.loads(Path(__file__).with_name("Native").joinpath("worlds.json").read_text())
SCHEMA = """
create table if not exists profiles(id text primary key, wins integer default 0);
create table if not exists rescues(code text primary key, owner text, helper text, island integer,
 x integer,y integer,stage integer,expires integer,public integer,changed integer);
create index if not exists pairs on rescues(owner,helper,stage);
"""

def handle(body, token):
    if not isinstance(token,str) or len(token)!=64 or not all(c in '0123456789abcdef' for c in token):
        return {"error":"Invalid credentials"}
    me=hashlib.sha256(token.encode()).hexdigest()
    now=int(time.time())
    op=body['op']
    with closing(sqlite3.connect(DB)) as db, db:
        db.row_factory=sqlite3.Row
        db.executescript(SCHEMA)
        db.execute('begin immediate')
        db.execute('insert or ignore into profiles(id) values(?)',(me,))
        db.execute('delete from rescues where stage<3 and expires<=?',(now,))
        if op=='profile':
            wins=db.execute('select wins from profiles where id=?',(me,)).fetchone()[0]
            title=next(t for n,t in [(50,"Platinum"),(20,"Gold"),(5,"Silver"),(1,"Rescuer"),(0,"Explorer")] if wins>=n)
            bonds=db.execute('select substr(owner,1,10),count(*) from rescues where helper=? and stage=3 group by owner having count(*)>=3',(me,)).fetchall()
            return dict(wins=wins,title=title,bros=dict(bonds))
        if op=='find':
            result=db.execute('select code from rescues where public=1 and helper is null and owner!=? order by changed limit 1',(me,)).fetchone()
            return dict(code=result[0]) if result else dict(error="No public requests")
        if op=='open':
            i,x,y=(body[k] for k in ('island','x','y'))
            if not all(type(v)==int for v in [i,x,y]) or not (0<=i<10 and 0<x<28 and 0<y<24) or WORLD[i]['maze'][y][x]!=0:
                return dict(error="Invalid landing")
            row=db.execute('select code from rescues where owner=? and stage<3',(me,)).fetchone()
            if row: return dict(code=row[0])
            code=secrets.token_hex(6).upper()
            db.execute('insert into rescues values(?,?,null,?,?,?,0,?,?,?)',(code,me,i,x,y,now+86400,int(body.get("public") is True),now))
            return dict(code=code)
        code=body["code"]
        row=db.execute('select * from rescues where code=?',(code,)).fetchone()
        if not row: return dict(error="Request expired")
        owner,helper,stage=row['owner'],row['helper'],row['stage']
        if op=='cancel' and owner==me:
            db.execute('delete from rescues where code=? and stage<3',(code,))
            return dict(cancelled=True)
        if op=='join' and me!=owner and helper is None:
            db.execute('update rescues set helper=?,changed=? where code=?',(me,now,code))
            helper=me
        if op=='step' and me==helper and stage<3:
            camp=next(t for t in WORLD[row['island']]['things'] if t['id']=='camp')
            expected=[(int(camp['u']),int(camp['v'])),(row['x'],row['y']),(14,19 if row['island']==3 else 21)][stage]
            if body['stage']!=stage or (body['x'],body['y'])!=expected or now-row['changed']<1:
                return dict(error="Check your position and try again")
            stage+=1
            db.execute('update rescues set stage=?,changed=? where code=?',(stage,now,code))
            if stage==3:
                db.execute('update profiles set wins=wins+1 where id=?',(me,))
        if me not in (owner,helper): return dict(error="Already assigned")
        return dict(code=code,stage=stage,island=row['island'],x=row['x'],y=row['y'],assigned=helper is not None,owner=me==owner)

class API(BaseHTTPRequestHandler):
    def do_POST(self):
        try:
            n=int(self.headers.get("Content-Length",0))
            if self.path!="/rescue" or not 0<n<1024: raise ValueError()
            result=handle(json.loads(self.rfile.read(n)),self.headers.get('Authorization','').removeprefix('Bearer '))
        except (TypeError,ValueError,KeyError,sqlite3.InterfaceError,sqlite3.ProgrammingError):
            self.send_error(400)
            return
        data=json.dumps(result).encode()
        self.send_response(200)
        self.send_header('Content-Type','application/json')
        self.send_header('Content-Length',str(len(data)))
        self.end_headers()
        self.wfile.write(data)

if __name__=='__main__':
    ThreadingHTTPServer(('127.0.0.1',8787),API).serve_forever()
