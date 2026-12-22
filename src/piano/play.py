# The pianist: turns the notes into a performance on the Salamander Grand (recorded piano notes, 4 loudness layers).
import numpy as np, subprocess, sys, os, glob, re, mido, random, math
from scipy.signal import fftconvolve
from songs import SONGS, SCORES
SR=44100; SMP='/tmp/piano/s%d/audio/%sv%d.mp3'; LAY=[(5,40),(8,62),(10,78),(12,96)]; PC={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def midi(n): m=re.match(r'([A-G])(#|b)?(\d)',n); return (int(m[3])+1)*12+PC[m[1]]+{'#':1,'b':-1,None:0}[m[2]]
cache={}
def sample(p,lay):
    bases=[(midi(f'{n}{o}'),f'{n}{o}') for o in range(1,8) for n in ('C','D#','F#','A')]; b,n=min(bases,key=lambda x:abs(x[0]-p)); key=(p,lay)
    if key not in cache:
        k0=('raw',n,lay)
        if k0 not in cache:
            a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',SMP%(lay,n,lay),'-f','f32le','-ar',str(SR),'-ac','2','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2)
            e=np.abs(a).max(1); on=np.argmax(e>e.max()*.04); a=a[max(0,on-60):on+SR*7].copy(); a[:50]*=np.linspace(0,1,50)[:,None]; cache[k0]=a
        a=cache[k0]; r=2**((p-b)/12)
        if r!=1: x=np.arange(0,len(a)-2,r); a=np.stack([np.interp(x,np.arange(len(a)),a[:,c]) for c in (0,1)],1).astype(np.float32)
        cache[key]=a
    return cache[key]
def render(notes,seed=1): # notes: (sec, sec long, pitch, velocity)
    rnd=random.Random(seed); end=max(t+d for t,d,*_ in notes)+3.2; out=np.zeros((int(end*SR),2),np.float32)
    for t,d,p,v in notes:
        v=max(18,min(112,v+rnd.gauss(0,2.2))); lay,lv=min(LAY,key=lambda x:abs(x[1]-v)); s=sample(p,lay); i=int(max(0,t+rnd.gauss(0,.0045))*SR); rel=int(.16*SR*(1.5 if p<50 else 1)); n=min(len(s),int(d*SR)+rel,len(out)-i)
        if n<=0: continue
        a=s[:n].copy(); r=min(rel,n); a[-r:]*=(np.linspace(1,0,r)**2)[:,None]; out[i:i+n]+=a*(v/lv)**1.3
    # a small hall
    g=np.random.default_rng(3); L=int(1.9*SR); tt=np.arange(L)/SR; ir=g.normal(size=(L,2))*np.exp(-tt*3.9)[:,None]; ir[:int(.018*SR)]=0
    k=np.exp(-np.arange(60)/9); k/=k.sum(); ir=np.stack([np.convolve(ir[:,c],k)[:L] for c in (0,1)],1); ir/=np.sqrt((ir**2).sum(0))
    wet=np.stack([fftconvolve(out[:,c],ir[:,c])[:len(out)] for c in (0,1)],1); y=out+wet*.2; y/=np.abs(y).max()/.89; f=int(1.2*SR); y[-f:]*=np.linspace(1,0,f)[:,None]; return y
CH={'':(0,4,7),'m':(0,3,7),'7':(0,4,7,10)}
def chord(c): m=re.match(r'([A-G][#b]?)(m|7)?$',c); r=(PC[m[1][0]]+(1 if '#' in m[1] else -1 if 'b' in m[1] else 0))%12; return r,[(r+i)%12 for i in CH[m[2] or '']]
def near(pcs,lo,hi): return [p for p in range(lo,hi+1) if p%12 in pcs]
def perform(ev,total,bpm,bar,pick=0,rit=1,accel=0): # beats -> seconds, breathing at phrase ends and slowing at the very end
    N=int(total*16)+64; T=[0.]
    for i in range(N):
        b=i/16; x=b/total; s=1.0; ph=((b-pick)%(bar*4))/(bar*4); s+=.05*max(0,(ph-.9)/.1)+.015*math.sin(ph*math.pi*2)
        if rit and total-b<bar*1.5: s+=.45*(1-(total-b)/(bar*1.5))
        if accel: s/=1+(accel-1)*x
        T.append(T[-1]+60/bpm/16*min(s,1.6))
    at=lambda b: float(np.interp(b*16,np.arange(len(T)),T))
    return [(at(b)+dl,at(b+d)-at(b),p,v) for b,d,p,v,dl in ev]
def lead(S,seed):
    rnd=random.Random(seed); mel=[]; b=0
    for t in S['mel'].split(): n,d=t.split(':'); mel.append((b,float(d),midi(n)+S['up'])); b+=float(d)
    bar,pick=S['bar'],S.get('pick',0); bars=S['ch'].split('|'); one=len(bars)*bar; assert abs(b-one)<.01 or abs(b-one-pick)<.01,(S['name'],b,one)
    H=[c for x in bars for c in (lambda y:[y[int(i*len(y)/bar)] for i in range(bar)])(x.split())]
    at=lambda x: chord(H[int(max(0,x-pick))%len(H)]); ev=[]; V=S['verses']; spook=S.get('spooky')
    for v in range(V):
        o=v*one; big=v==V-1
        for i,(b0,d,p) in enumerate(mel):
            if v<V-1 and pick and b0+.01>=one: continue # the next verse's pick-up takes over
            r,pcs=at(b0); strong=(b0-pick)%bar==0; ph=((b0-pick)%(bar*4))/(bar*4); vel=74+8*math.sin(ph*math.pi)+(5 if strong else 0)+(9 if big else 0); 
            if spook: vel=48+46*(o+b0)/(V*one)
            q=p+(0 if not big or p>76 else 12 if p<72 else 0); ev.append((o+b0,d*.97,q,vel,0))
            if big and not spook and q<=81 and d>=1: ev.append((o+b0,d*.95,q+12,vel-20,.004))
            if spook and big: ev.append((o+b0,d*.6,p+12,vel-12,.003))
            elif d>=1 or strong:
                und=[x for x in near(pcs,q-10,q-3)][-(2 if big or d>=2 else 1):]
                for j,x in enumerate(und): ev.append((o+b0,d*.93,x,vel-24,-.006+j*.003))
            if d>=3 and not spook: # a little answer while the tune holds its breath
                up=near(pcs,q+2,q+20)[:4]; st=b0+d-2+(0 if d>3 else 0)
                for j,x in enumerate(up): ev.append((o+st+j*.5,.7,x,vel-26+j*2,0))
        prev=None
        for k in range(one):
            bt=o+pick+k; r,pcs=at(pick+k); bk=k%bar; lv=52+(7 if big else 0)
            if spook: lv=34+44*(bt)/(V*one)
            root=36+r if r>=4 else 48+r; 
            if root>47: root-=12
            if bk==0 or (bar==4 and bk==2) or r!=prev:
                low=root if bk==0 or r!=prev else (root+7 if root+7<50 else root-5); ev.append((bt,.95 if not spook else .5,low,lv+8,-.004)); 
                if big or bk==0 and not spook: ev.append((bt,.95,low-12 if low-12>=26 else low+12,lv-2,-.006))
            else:
                hi=60 if bar==4 else 62; vo=near(pcs,hi-11,hi)[:4] if len(pcs)==4 else near(pcs,hi-11,hi)
                for j,x in enumerate(vo): ev.append((bt,.55 if bar==4 else .7,x,lv-6,j*.004))
            prev=r
    end=V*one+pick*(0); r,pcs=at(pick+one-1); fin=V*one+(0 if abs(b-one)<.01 else pick)
    if not spook:
        for j,x in enumerate([24+r if r>=4 else 36+r]+near(pcs,48,60)+near(pcs,67,86)): ev.append((fin,bar*1.4,x,70-j,j*.05))
    else:
        for j,x in enumerate([33,45,57,60,64,69,81]): ev.append((fin,.5,x,100,0)); ev.append((fin+2,3,x-0,108,0))
    return perform(ev,fin+bar,S['bpm'],bar,pick,accel=S.get('accel',0))
def score(S,seed):
    m=mido.MidiFile(f"/tmp/piano/mid/{S['mid']}.midi"); tpb=m.ticks_per_beat; tempo=500000; sig=(4,4); N=[]
    for t in m.tracks:
        a=0; on={}
        for e in t:
            a+=e.time
            if e.type=='set_tempo': tempo=e.tempo
            elif e.type=='time_signature': sig=(e.numerator,e.denominator)
            elif e.type=='note_on' and e.velocity: on.setdefault(e.note,[]).append(a)
            elif e.type in('note_off','note_on') and on.get(e.note): s=on[e.note].pop(0); N.append((s/tpb,(a-s)/tpb,e.note))
    N=sorted(set(N)); total=max(b+d for b,d,_ in N); bpm=60e6/tempo/S['k']; bar=sig[0]*4/sig[1]; starts=sorted({b for b,*_ in N}); ev=[]; V=S['verses']; first=N[0][0]
    gap=0
    if S.get('piano'):
        for b,d,p in N: top=max(x for bb,_,x in N if bb==b); ev.append((b,d*.9,p,80 if p==top else 60,0))
        return perform(ev,total,bpm,bar)
    cur=lambda b:[p for bb,d,p in N if bb<=b+.01<bb+d]
    for v in range(V):
        o=v*(total+gap); big=v>0
        for b,d,p in N:
            chordn=cur(b); top=max(chordn); low=min(chordn); ph=(b%(bar*4))/(bar*4); base=66+9*math.sin(ph*math.pi)+(8 if big else 0)
            if p==top:
                ev.append((o+b,d*1.0,p,base+8,0))
                if big and p<=79: ev.append((o+b,d,p+12,base-14,.005))
            elif p==low:
                ev.append((o+b,d*1.02,p,base-10,-.006))
                if p-12>=28 and (big or b%bar==0): ev.append((o+b,d*1.02,p-12,base-14,-.008))
            elif not big: ev.append((o+b,d*.98,p,base-22,.003))
        if big: # second time: the inner voices ripple underneath
            step=.5; b=0.0; j=0
            while b<total-bar*.6:
                c=sorted(set(cur(b)));
                if len(c)>=2:
                    inn=[x for x in c[:-1]] or c; inn=sorted({*inn,*[x+12 for x in inn if x+12<c[-1]-2]}); pat=[0,1,2,1]; x=inn[min(len(inn)-1,pat[j%4]+(1 if len(inn)>3 else 0))]
                    if abs(b%1)>.01 or b%bar: ev.append((o+b,step*1.5,x,50+rippl(j),0))
                b+=step; j+=1
    last=[p for b,d,p in N if b+d>total-.05]; pcs={p%12 for p in last}; fin=V*(total+gap)
    for j,x in enumerate(near(pcs,72,91)): ev.append((fin-.6*0+j*.16,3,x,44-j,0))
    return perform(ev,fin,bpm,bar,first)
rippl=lambda j:[0,-3,2,-4][j%4]
if __name__=='__main__':
    out=sys.argv[1]; os.makedirs(out,exist_ok=True)
    for k,S in {**SONGS,**SCORES}.items():
        if len(sys.argv)>2 and k not in sys.argv[2:]: continue
        n=(lead if 'mel' in S else score)(S,7); y=render(n); subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','112k',f'{out}/{k}.mp3'],input=y.astype(np.float32).tobytes(),check=True); print(k,S['name'],round(len(y)/SR),'s',len(n),'notes',os.path.getsize(f'{out}/{k}.mp3')//1024,'KB',flush=True)
