# Section palettes for the design proposal; emits CSS token blocks and checks WCAG contrast.
import sys
K = ['bg','bg2','panel','panel2','raise','raise2','line','line2','text','muted','faint','accent','accent-ink','live','focus','kick']
# kick = text colour for kickers/eyebrows/links-as-accent (defaults to accent)
V = {  # vivid
 'light': {
  'home':    'fff6ea fdeacf ffffff fffaf2 fdf0de f7e1c3 efd9bb ddbf95 2a1a0c 6a5240 6c5644 b4480b ffffff 0b5fa3 b4480b b4480b',
  'control': 'e8f1f6 d8e6ef fbfdfe f1f7fa e3eef4 d3e3ec c5d9e4 a4bfd0 0b1d2a 3d5466 485f70 006b80 ffffff 005f9e 006b80 006b80',
  'lab':     'f7f3e6 eee8d6 fffef9 fbf8ee f1ecdd e6e0cd dbd3bd c2b89c 14213d 49536a 515b70 1d4ed8 ffffff 1d4ed8 1d4ed8 1d4ed8',
  'gallery': 'f0eae1 e5ddd0 fffdf9 f8f3ec eee7dc e3d9ca dcd1c0 c4b6a0 1f1a17 594f47 5e544b 7a2648 ffffff 1f5f8b 7a2648 7a2648',
  'field':   'fbf9f1 f2eedf ffffff fbf9f0 f4f0e2 e9e3cd e2dbc1 c8be9b 141414 4a4a40 52524a 7a5800 ffffff 0b5fa3 111111 7a5800',
  'codex':   'f8f0e0 eee2ca fffaf0 fbf3e4 f3e8d3 e9dabd e2d2b3 ccb68f 2b1d12 62503d 69553f 9a3412 ffffff 0f5a6b 9a3412 9a3412',
  'recall':  'f5f1fd eae3fa ffffff faf8ff efe9fc e2d8fa dcd1f4 c1b1e9 1e1538 54497a 5a4f80 6d28d9 ffffff 5b21b6 6d28d9 6d28d9',
  'settings':'f4f3f0 e9e8e3 ffffff faf9f7 f0efea e4e2db dbd9d1 c2bfb4 18181b 52525b 5a5a62 9a5d00 ffffff 0a6bb5 9a5d00 9a5d00',
 },
 'dark': {
  'home':    '0e0d1a 15142a 191831 121126 211f3d 2a2849 2b2950 3d3a6b f3efff aaa6cc 9c98c2 ffb357 2a1500 7cc8ff ffd08a ffb357',
  'control': '03111b 061b29 0a2232 071a27 0e2b3e 12354b 16384d 22506b e3f6ff 8fb3c6 82a6b9 2fe0ff 00191f 5fd0ff 9ff0ff 2fe0ff',
  'lab':     '0a2246 0d2a55 10305d 0c2850 163a6b 1c447a 26497e 36619b eaf3ff a9c1e0 9cb6d8 8cc8ff 04203f 8cc8ff d8ecff 8cc8ff',
  'gallery': '0c0b0a 141210 1a1714 13110e 221e1a 2b2620 2f2923 473d33 f3ece2 b4a896 a69a87 e9c27a 1d1405 f0cf8e ffe2a8 e9c27a',
  'field':   '101010 171716 1b1b19 141413 242421 2e2e2a 30302b 4a4a42 f5f5ef b5b5a8 a8a89b ffd400 111111 7cc8ff ffe873 ffd400',
  'codex':   '16100b 1e160f 231a12 1b140d 2c2117 36291c 3a2c1f 57432e f5ead8 c3ae90 b6a083 e8b86b 22160a f0c987 ffd99e e8b86b',
  'recall':  '100b1e 17112b 1b1532 140f27 241c42 2c2350 2e2556 433873 f0eaff b2a6d6 a499ca c4a7ff 1b0d3d d6c4ff e6dbff c4a7ff',
  'settings':'0e0f12 14161a 181b20 121418 1f2329 272c33 2a2f37 3b424d eceef2 a2a9b5 959ca8 f4b740 1a1203 7cc8ff ffe08a f4b740',
 }}
# calm premium: one neutral base per theme, the section shows in the accent only
CB = {'light': 'f6f5f2 ecebe6 ffffff faf9f7 f1f0ec e6e4de e4e1da cdc9bf 1a1b1e 545660 5b5d66',
      'dark':  '0f1115 15181d 171a20 121419 1e2229 262b33 272c34 39404b eceef2 a2a8b3 959ba6'}
CA = {'light': {'home':'a14d0d','control':'0f6475','lab':'2f4fa8','gallery':'7a3550','field':'7a5b00','codex':'8a3a1c','recall':'5b3aa8','settings':'5e5a52'},
      'dark':  {'home':'f0a25a','control':'5fd3e6','lab':'9cb8ff','gallery':'e2b974','field':'ffd400','codex':'e6ad7a','recall':'c3aef5','settings':'c9c2b5'}}
def lum(h):
    c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    c=[x/12.92 if x<=0.03928 else ((x+0.055)/1.055)**2.4 for x in c]
    return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2]
def cr(a,b):
    la,lb=sorted([lum(a),lum(b)],reverse=True); return (la+0.05)/(lb+0.05)
def build():
    out={}
    for look in ('vivid','calm'):
        for th in ('light','dark'):
            for s in V[th]:
                if look=='vivid':
                    d=dict(zip(K,V[th][s].split()))
                else:
                    d=dict(zip(K[:11],CB[th].split()))
                    a=CA[th][s]; d['accent']=a; d['kick']=a; d['focus']=a
                    d['accent-ink']='ffffff' if th=='light' else '111111'
                    if s=='field' and th=='light': d['focus']='111111'
                    d['live']='0a62a8' if th=='light' else '7cc8ff'
                out[(look,th,s)]=d
    return out
def check(out):
    bad=0
    for (look,th,s),d in out.items():
        pairs=[('text','bg'),('text','panel'),('muted','bg'),('muted','panel'),('muted','raise'),('faint','bg'),('faint','panel'),('kick','bg'),('kick','panel'),('accent-ink','accent'),('live','bg'),('live','panel')]
        for a,b in pairs:
            r=cr(d[a],d[b])
            if r<4.5: bad+=1; print(f'FAIL {look} {th} {s}: {a} on {b} = {r:.2f}')
        r=cr(d['focus'],d['panel'])
        if r<3: bad+=1; print(f'FAIL focus {look} {th} {s} {r:.2f}')
    print('fails',bad)
if __name__=='__main__':
    o=build(); check(o)
    if len(sys.argv)>1:
        lines=[]
        for (look,th,s),d in o.items():
            sel=f":root[data-look='{look}'][data-theme='{th}'][data-section='{s}']" if look=='calm' else f":root[data-theme='{th}'][data-section='{s}']"
            body=' '.join(f'--{k if k!="kick" else "s-kick"}: #{d[k]};' for k in K)
            lines.append(f'{sel} {{ {body} }}')
        open(sys.argv[1],'w').write('\n'.join(lines)+'\n')
