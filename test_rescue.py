from unittest.mock import patch
import tempfile, unittest, secrets
import rescue_server as server

class Missions(unittest.TestCase):
    def test_round_trip(self):
        with tempfile.TemporaryDirectory() as folder,patch.object(server,'DB',folder+'/db'),patch.object(server.time,'time') as clock:
            clock.return_value=100
            a,b,c=[secrets.token_hex(32) for _ in range(3)]
            def call(who,op,**payload):
                return server.handle(dict(op=op,**payload),who)
            self.assertEqual(call(b,"profile")["title"], "Explorer")
            for n in range(50):
                code=call(a,'open',island=2,x=14,y=20,public=True)['code']
                self.assertEqual(call(b,'find')['code'],code)
                self.assertFalse(call(a,'join',code=code)['assigned'])
                self.assertTrue(call(b,'join',code=code)['assigned'])
                self.assertIn('error',call(c,'join',code=code))
                self.assertIn('error',call(b,'step',stage=2,code=code,x=14,y=21))
                for j,(x,y) in enumerate([(23,18),(14,20),(14,21)]):
                    clock.return_value+=2
                    self.assertEqual(call(b,'step',stage=j,code=code,x=x,y=y)['stage'],j+1)
                    self.assertEqual(call(b,'join',code=code)['stage'],j+1)
                call(b,'step',stage=2,code=code,x=14,y=21)
                self.assertEqual(call(a,'poll',code=code)['stage'],3)
                self.assertEqual(call(b,'profile')['wins'],n+1)
                wins=n+1
                expected="Rescuer" if wins<5 else "Silver" if wins<20 else "Gold" if wins<50 else "Platinum"
                profile=call(b,"profile")
                self.assertEqual(profile["title"],expected)
                self.assertEqual(list(profile["bros"].values()),[wins] if wins>=3 else [])
            self.assertEqual(call(b,"profile")["streak"],1)
            clock.return_value+=172800
            self.assertEqual(call(b,"profile")["streak"],0)

    def test_all_camps_and_expiry(self):
        with tempfile.TemporaryDirectory() as folder,patch.object(server,'DB',folder+'/db'),patch.object(server.time,'time') as clock:
            clock.return_value=100
            a,b=[secrets.token_hex(32) for _ in range(2)]
            for i,world in enumerate(server.WORLD):
                camp=next(t for t in world['things'] if t['id']=='camp')
                x,y=int(camp['u']),int(camp['v'])
                code=server.handle(dict(op='open',island=i,x=x,y=y),a)['code']
                self.assertIn('error',server.handle(dict(op='find'),b))
                server.handle(dict(op='join',code=code),b)
                clock.return_value+=2
                self.assertEqual(server.handle(dict(op='step',code=code,stage=0,x=x,y=y),b)['stage'],1)
                clock.return_value+=86401
                self.assertIn('error',server.handle(dict(op='poll',code=code),a))
            self.assertEqual(server.handle(dict(op='profile'),b)['wins'],0)
