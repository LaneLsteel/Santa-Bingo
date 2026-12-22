import json,sys,os,subprocess,numpy as np,onnxruntime as ort,time
from kokoro_onnx import Kokoro
voice,part,parts=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
ADULT=set(json.load(open('adult.json')))
so=ort.SessionOptions(); so.intra_op_num_threads=1; so.inter_op_num_threads=1
k=Kokoro.from_session(ort.InferenceSession('kokoro.onnx',so,providers=['CPUExecutionProvider']),'voices.bin')
os.makedirs('wav/'+voice,exist_ok=True); L=json.load(open('script.json')); t=time.time(); tot=0
for i,o in enumerate(L):
    if i%parts!=part or i>=int(os.environ.get('MAXI','1140')): continue
    if os.environ.get('CLEAN') and i in ADULT: continue
    if os.environ.get('ONLY') and o['pack'] not in os.environ['ONLY']: continue
    f=f'wav/{voice}/{i}.npy'
    if os.path.exists(f): continue
    sp=0.84 if i<75 else {'calls':1.0,'roasts':1.06,'names':0.95}[o['pack']]
    a,sr=k.create(o['words'].replace('’',"'"),voice=voice,speed=sp,lang='en-us'); a=np.asarray(a,dtype=np.float32).ravel()
    e=np.where(np.abs(a)>0.012*max(1e-3,np.abs(a).max()/0.5))[0]
    if len(e): a=a[max(0,e[0]-600):e[-1]+1500]
    np.save(f,(a*32767).clip(-32767,32767).astype(np.int16)); tot+=len(a)/sr
    if i%40<parts: print(i,round(tot),round(time.time()-t),flush=True)
print('DONE',flush=True)
