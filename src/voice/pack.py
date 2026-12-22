# clips -> small mp3s, packed into three files per voice, plus an index
import json,subprocess,numpy as np,os,sys,hashlib
from concurrent.futures import ThreadPoolExecutor
v,name=sys.argv[1:3]; L=json.load(open('script.json')); out='/home/claude/santa-bingo/public/voice/'; os.makedirs(out,exist_ok=True)
def enc(i):
    f=f'wav/{v}/{i}.npy'
    if not os.path.exists(f): return None
    a=np.load(f).astype(np.float32)/32767; r=np.sqrt(np.mean(a[np.abs(a)>0.02]**2)) if (np.abs(a)>0.02).any() else .1
    a=np.tanh(a*min(6,0.16/r)*1.0); n=len(a); f1=np.minimum(1,np.arange(n)/200)*np.minimum(1,(n-np.arange(n))/900); a*=f1; a=np.concatenate([a,np.zeros(1200,np.float32)])
    return subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar','24000','-ac','1','-i','-','-c:a','libmp3lame','-b:a','40k','-write_xing','0','-id3v2_version','0','-f','mp3','-'],input=a.astype(np.float32).tobytes(),capture_output=True,check=True).stdout
with ThreadPoolExecutor(2) as ex: E=list(ex.map(enc,range(len(L))))
packs,bins={},{}
for o,e in zip(L,E):
    if e is None: continue
    b=bins.setdefault(o['pack'],bytearray()); packs.setdefault(o['pack'],{})[o['k']]=[len(b),len(e)]+([1] if o['first']==1 else []); b+=e
h=hashlib.sha1()
for k,b in bins.items(): h.update(b); open(f'{out}{name}-{k}.bin','wb').write(b); print(k,len(packs[k]),len(b)//1024,'KB')
json.dump({'v':h.hexdigest()[:10],'packs':packs},open(out+name+'.json','w'),separators=(',',':'))
