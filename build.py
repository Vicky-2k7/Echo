import wave,base64
from pathlib import Path
root=Path(__file__).resolve().parent
js='\n'.join('// '+n+'\n'+(root/'src'/f'{n}.js').read_text() for n in 'state trail mystery undertide world islands chapters night archipelago art sound climate pacing render urban engine injury warden hunt street depths trials gameplay input relay ui sea main'.split())
from tools.mesh import bivouac
js=js.replace('__RASTER__',base64.b64encode((root/'assets/raster.wasm').read_bytes()).decode())
js=js.replace('__BIVOUAC__',bivouac(root/'assets/Bivouac.glb'))
js=js.replace('__MOURNER__',(root/'audio/Mourner.mulaw.b64').read_text().strip())
with wave.open(str(root/'audio/ouch.wav')) as voice: js=js.replace('__OUCH__',base64.b64encode(voice.readframes(voice.getnframes())).decode())
(root/'Undertow.html').write_text((root/'shell.html').read_text().replace('/*bundle*/',js))
(root/'Android/app/src/main/assets/Undertow.html').write_bytes((root/'Undertow.html').read_bytes())
if __name__=='__main__':
 import sys
 if '--test' in sys.argv:
  bundle=(root/'Undertow.html').read_text()
  checks=(root/'verify.js').read_text()
  testing=bundle.replace("slot='meridian-lantern-1'","slot='meridian-lantern-qa'").replace('</script>', '\n'+checks+'\n</script>')
  (root/'Verify.html').write_text(testing)
