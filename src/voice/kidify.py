# grown-up recordings -> a child's voice: shorter throat (formants up), higher and livelier pitch, a touch slower
import sys,os,json,numpy as np
from multiprocessing import Pool
from kid import praat,f0med
src,dst,ratio,k,lo,hi=sys.argv[1],sys.argv[2],float(sys.argv[3]),float(sys.argv[4]),float(sys.argv[5]),float(sys.argv[6]); bad=set(json.load(open('adult.json'))); os.makedirs('wav/'+dst,exist_ok=True)
def one(i):
    f=f'wav/{src}/{i}.npy'; o=f'wav/{dst}/{i}.npy'
    if i in bad or not os.path.exists(f) or os.path.exists(o): return 0
    a=np.load(f).astype(np.float32)/32767; m=f0med(a) or 200
    try: y=praat(a,ratio,float(np.clip(m*k,lo,hi)),1.18,1.05)
    except Exception as e: print(i,e); y=a
    e=np.where(np.abs(y)>.01)[0]; y=y[max(0,e[0]-500):e[-1]+1500] if len(e) else y; np.save(o,(np.clip(y/max(1,np.abs(y).max()),-1,1)*32767).astype(np.int16)); return 1
if __name__=='__main__':
    n=len(json.load(open('script.json')))
    with Pool(2) as p: print(sum(p.map(one,range(n),chunksize=20)),'clips')
