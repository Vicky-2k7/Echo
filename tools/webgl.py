"""Run the shipped page through Chromium/ANGLE on a displayless Linux runner."""
import base64, hashlib, json, pathlib, subprocess, tempfile, time, urllib.request
import websocket

path=pathlib.Path("Undertow.html").resolve()
out=pathlib.Path("webgl-check")
out.mkdir(exist_ok=True)
def check(port):
    for _ in range(80):
        try:
            pages=json.load(urllib.request.urlopen("http://127.0.0.1:"+port+"/json",timeout=1))
            target=next(p for p in pages if p.get("url")==path.as_uri())
            ws=websocket.create_connection(target["webSocketDebuggerUrl"],suppress_origin=True,timeout=60)
            break
        except Exception:
            time.sleep(.2)
    else: raise RuntimeError("No test page")
    def js(expr):
        ws.send(json.dumps({"id":1,"method":"Runtime.evaluate","params":{"expression":expr,"returnByValue":True}}))
        while True:
            res=json.loads(ws.recv())
            if res.get("id")==1:
                value=res["result"]
                if "exceptionDetails" in value:raise RuntimeError(str(value)[:700])
                return value["result"].get("value")
    for _ in range(80):
        if js('document.readyState==="complete"&&typeof coast==="object"'): break
        time.sleep(.1)
    print(js('window.requestAnimationFrame=()=>{};pref.adaptive=false;pref.quality=2;pref.follow=false;layout();[W,H,navigator.userAgent]'))
    time.sleep(.4)
    def snap(name):
        img=js("$('c').toDataURL('image/png').split(',')[1]")
        raw=base64.b64decode(img)
        assert len(raw)>12000
        (out/(name+".png")).write_bytes(raw)
        return hashlib.sha256(raw).hexdigest()
    for n in range(10):
        data=js(f"replay({n});play();P.time=35;P.seed=57;pitch=-.054;render();hud();[coast.mode(),coast.diagnostics()]")
        print(n,data)
        snap(str(n))
        assert data[0]=="webgl" and data[1]["error"]==0
        if n==2:
            assert data[1]["mirror"] and data[1]["rain"]
            a=snap("wet")
            js("pref.wet=false;render()")
            assert a!=snap("dry")
            js("pref.wet=true")
    for tier in [0,1,2,3]:
        data=js(f"pref.quality={tier};layout();replay(2);play();render();update(.024);render();coast.diagnostics()")
        print("Preset",tier,data)
        assert data["error"]==0
    print("PASS WebGL chapter draws, graphics switching, instancing and wet surface changes")
    ws.close()
with tempfile.TemporaryDirectory() as temp:
    proc=subprocess.Popen(["google-chrome","--headless=new","--window-size=844,480","--user-data-dir="+temp,
                           "--remote-debugging-port=0","--disable-dev-shm-usage","--no-first-run",
                           "--enable-webgl","--enable-unsafe-swiftshader","--use-gl=angle","--use-angle=swiftshader",
                           "--ignore-gpu-blocklist",path.as_uri()])
    try:
        portfile=pathlib.Path(temp)/"DevToolsActivePort"
        for _ in range(100):
            if portfile.exists():break
            time.sleep(.1)
        check(portfile.read_text().splitlines()[0])
    finally:
        proc.terminate();proc.wait(timeout=12)
