import subprocess,tempfile,sys,os,time,json,secrets,urllib.request,concurrent.futures
from pathlib import Path
root=Path(__file__).resolve().parent
with tempfile.TemporaryDirectory() as d:
 env=dict(os.environ,BEACON_DB=str(Path(d)/'relay.db'),BEACON_BIND='127.0.0.1')
 url='http://127.0.0.1:8787/'
 code=secrets.token_hex(6).upper()
 def launch():
  p=subprocess.Popen([sys.executable,str(root/'relay.py')],env=env,stderr=subprocess.PIPE)
  time.sleep(.35)
  assert p.poll() is None,'Port 8787 unavailable'
  return p
 def call(op,k,answer=''):
  b=json.dumps(dict(op=op,code=code,token=k,point=[0,1,10,12],answer=answer)).encode()
  return urllib.request.urlopen(url,b,timeout=5).read().decode()
 p=launch()
 try:
  assert urllib.request.urlopen(url).read()==(root/'Undertow.html').read_bytes()
  owner=secrets.token_hex(24)
  assert call('open',owner)=='waiting'
  p.terminate();p.wait();p=launch()
  keys=[secrets.token_hex(24) for _ in range(8)]
  answer=call('join',keys[0]);assert answer.endswith(':0,1,10,12')
  assert call('finish',keys[0],'bad')=='invalid'
  with concurrent.futures.ThreadPoolExecutor(8) as pool: results=list(pool.map(lambda key:call('finish',key,answer),keys))
  assert results.count('credited')==1 and results.count('taken')==7
  assert call('poll',owner)=='saved'
  print('PASS HTTP game, persistent mission, coordinates, invalid result, concurrent credit, offline poll')
 finally:p.terminate();p.wait()
