"""Android debug build smoke test on a clean, disposable emulator only."""
import json, subprocess, time, pathlib, urllib.request
import websocket

OUT = pathlib.Path("device-check")
OUT.mkdir(exist_ok=True)
PKG = "adventure.meridian"
def adb(*args):
    return subprocess.check_output(["adb", *map(str,args)],timeout=30)
def connect():
    adb("shell","am","start","-W","-n",PKG+"/.Adventure")
    pid = adb("shell","pidof",PKG).decode().strip()
    adb("forward","tcp:9222","localabstract:webview_devtools_remote_"+pid)
    for _ in range(60):
        try:
            target=json.load(urllib.request.urlopen("http://127.0.0.1:9222/json",timeout=2))[0]
            return websocket.create_connection(target["webSocketDebuggerUrl"], suppress_origin=True, timeout=45)
        except Exception as error:
            fail = error
            time.sleep(.5)
    raise fail
def js(expr):
    socket.send(json.dumps({"id":1,"method":"Runtime.evaluate","params":{"expression":expr,"returnByValue":True}}))
    while True:
        result=json.loads(socket.recv())
        if result.get("id")==1:
            r=result["result"]
            if "exceptionDetails" in r:
                raise RuntimeError(str(r)[:500])
            return r["result"].get("value")
def wait(expr):
    for i in range(130):
        if js(expr): return
        time.sleep(.25)
    print("Page state",js("[document.readyState, document.visibilityState, innerWidth,innerHeight,window.devicePixelRatio,typeof mode,typeof elapsed,window.location.origin,document.body.innerText.slice(0,160)]"))
    print("Engine",js("[mode,elapsed,last,nextFrame,active,W,H,coast.mode()]"))
    raise RuntimeError("Timeout waiting for "+expr)
def snap(name):
    time.sleep(.65)
    (OUT/(name+".png")).write_bytes(adb("exec-out","screencap","-p"))
def run():
    global socket
    assert "emulator-" in adb("get-serialno").decode()
    print(adb("install","-r","Echo-playtest.apk").decode())
    socket=connect()
    wait('typeof mode!=="undefined" && mode==="home"')
    print("WebView",js("[navigator.userAgent,innerWidth,innerHeight,devicePixelRatio]"))
    assert js("nativeShell&&innerWidth>innerHeight")
    snap("menu")
    def button(label):
        js("[...document.querySelectorAll('#choices button')].find(b=>b.textContent==="+json.dumps(label)+").click()")
    button("Settings")
    js("$('p-quality').value=2;$('p-quality').oninput();$('p-stats').checked=true;$('p-stats').oninput()")
    button("Done")
    button("New Game")
    button("Begin adventure")
    wait("mode==='intro'")
    js("paper.click()")
    wait("active && P.i===0 && !!db.run")
    snap("arrival")
    assert js("pref.quality===2")
    js("pauseGame()")
    time.sleep(.6)
    socket.close()
    adb("shell","am","force-stop",PKG)
    socket=connect()
    wait('typeof mode!=="undefined" && mode==="home"')
    button("Continue Adventure")
    wait("active && db.run && P.i===0 && pref.quality===2")
    js("pauseGame()")
    button("Menu")
    button("Pier Nine · Practice")
    button("Enter street")
    wait("active && P.i===2")
    xy = js("(()=>{const r=$('pad').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,r.height*.4].map(v=>Math.round(v*devicePixelRatio))})()")
    start=js("y")
    adb("shell","input","swipe",xy[0],xy[1],xy[0],xy[1]-xy[2],850)
    time.sleep(.5)
    print("Joystick",xy,start,js("y"))
    assert js("y")<start
    snap("street")
    print("Graphics",js("[coast.mode(),$('meter').textContent,coast.diagnostics()]"))
    modes = []
    for i in range(10):
        modes.append(js("replay("+str(i)+");play();render();hud();[P.i,coast.mode(),coast.diagnostics()]"))
    print("Island draw checks",modes)
    assert all(i==j and not stats["error"] for j,(i,backend,stats) in enumerate(modes))
    assert js("db.run.i===0")
    print("PASS Android fresh launch, settings, save, relaunch, practice, touch, draw and campaign isolation")
if __name__=="__main__":
    try: run()
    except Exception:
        snap("failure")
        print(adb("logcat","-d","-t","3000","AndroidRuntime:E","chromium:I","Echo:E","*:S").decode(errors="replace")[-1100:])
        raise
