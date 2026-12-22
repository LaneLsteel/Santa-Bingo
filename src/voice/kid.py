import numpy as np, parselmouth, pyworld as pw
from parselmouth.praat import call
SR=24000
def f0med(a):
    p=parselmouth.Sound(a.astype(np.float64),SR).to_pitch(pitch_floor=90,pitch_ceiling=600).selected_array['frequency']; p=p[p>0]; return float(np.median(p)) if len(p) else 0
def praat(a,ratio,med,rng=1.15,dur=1.0):
    s=parselmouth.Sound(np.concatenate([np.zeros(1200),a.astype(np.float64),np.zeros(1200)]),SR); r=call(s,'Change gender',90,500,ratio,med,rng,dur); return r.values[0].astype(np.float32)
def world(a,ratio,med,rng=1.15,dur=1.0):
    x=np.concatenate([np.zeros(1200),a.astype(np.float64),np.zeros(1200)]).copy(order='C'); f,t=pw.harvest(x,SR,f0_floor=90,f0_ceil=500,frame_period=4); f=pw.stonemask(x,f,t,SR); sp=pw.cheaptrick(x,f,t,SR); ap=pw.d4c(x,f,t,SR); v=f>0; m=np.median(f[v]) if v.any() else med; g=f.copy(); g[v]=med*(f[v]/m)**rng
    n=sp.shape[1]; src=np.arange(n)/ratio; ip=lambda M:np.stack([np.interp(src,np.arange(n),r) for r in M]); sp=np.exp(ip(np.log(sp+1e-16))); ap=np.clip(ip(ap),0,1)
    # a child's voice is a bit airier up high
    air=np.clip((np.arange(n)/n*SR/2-3500)/6000,0,1)*.12; ap=np.clip(ap+air,0,1); return pw.synthesize(g,sp.copy(order='C'),ap.copy(order='C'),SR,4).astype(np.float32)
