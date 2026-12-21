"""Karakter başına toplu Gemini sesini satırlara böler (beklenen uzunluğa göre hizalar).
Kullanım: python3 luferpalamut/bol.py <fikra.json> <klasor>  (klasor/raw/<kim>.wav -> klasor/ham/NN.wav)"""
import json,sys,numpy as np,wave
ep=json.load(open(sys.argv[1])); base=sys.argv[2]
from collections import OrderedDict
d=OrderedDict()
for i,s in enumerate(ep["satirlar"]):
    if s["kim"]=="hepsi":
        for k in ("lufer","palamut","hamsi","istavrit"): d.setdefault(k,[]).append((f"{i}_{k}",s["soz"]))
    else: d.setdefault(s["kim"],[]).append((i,s["soz"]))
import os
d=OrderedDict((k,v) for k,v in d.items() if os.path.exists(f"{base}/raw/{k}.wav"))
out={}
for kim,lines in d.items():
    w=wave.open(f"{base}/raw/{kim}.wav"); sr=w.getframerate(); x=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float)/32768
    hop=int(sr*0.01); n=len(x)//hop
    e=np.sqrt(np.mean(x[:n*hop].reshape(n,hop)**2,axis=1))
    thr=max(0.006, np.percentile(e,95)*0.05); sil=e<thr
    gaps=[];i=0
    while i<n:
        if sil[i]:
            j=i
            while j<n and sil[j]: j+=1
            if i>0 and j<n and j-i>=25: gaps.append((i,j))
            i=j
        else: i+=1
    nz=np.where(~sil)[0]; s0,s1=nz[0],nz[-1]+1
    N=len(lines); chars=np.array([len(t) for _,t in lines],float)
    speech=(s1-s0)-sum(b-a for a,b in gaps)*0.0
    G=len(gaps)
    # positions: cut k uses gap g; segment k from start_k to gap.a
    def seglen(a,b): # speech frames excluding internal long gaps
        inner=sum(min(gb,b)-max(ga,a) for ga,gb in gaps if ga>=a and gb<=b)
        return (b-a)-inner*0.5
    tot=sum(seglen(*p) for p in [(s0,s1)])
    exp=tot*chars/chars.sum()
    INF=1e18
    # dp[k][g]: best cost having made k cuts, last at gap g
    starts=[s0]+[g[1] for g in gaps]; ends=[g[0] for g in gaps]+[s1]
    dp=np.full((N,G+1),INF); bp=np.zeros((N,G+1),int)
    for g in range(G+1):  # first segment ends at ends[g]
        if g==G and N>1: continue
        L=seglen(s0,ends[g]); dp[0][g]=((L-exp[0])/exp[0])**2 - 0.002*((gaps[g][1]-gaps[g][0]) if g<G else 0)
    for k in range(1,N):
        for g in range(G+1):
            if (g==G)!=(k==N-1): continue
            best=INF
            for p in range(g):
                if dp[k-1][p]>=INF: continue
                L=seglen(gaps[p][1],ends[g]); c=dp[k-1][p]+((L-exp[k])/exp[k])**2 - 0.002*((gaps[g][1]-gaps[g][0]) if g<G else 0)
                if c<best: best=c; bp[k][g]=p
            dp[k][g]=best
    g=G; segs=[]
    for k in range(N-1,-1,-1):
        p=bp[k][g] if k>0 else None
        a=gaps[p][1] if k>0 else s0; segs.append((a,ends[g])); g=p
    segs=segs[::-1]
    print(kim, "cost=%.2f"%dp[N-1][G])
    for (idx,t),(a,b),ex in zip(lines,segs,exp):
        r=seglen(a,b)/ex; print(f"  {str(idx):>10} {(b-a)/100:5.2f}s r{r:4.2f} {t[:45]}{'  <-?' if r<0.6 or r>1.6 else ''}")
        out[idx]=dict(kim=kim,file=f"raw/{kim}.wav",a=max(0,a*hop-int(0.05*sr))/sr,b=min(len(x),b*hop+int(0.1*sr))/sr)
import subprocess
os.makedirs(f"{base}/ham",exist_ok=True)
for idx,v in out.items():
    name=f"{int(idx):02d}" if isinstance(idx,int) else f"{int(idx.split('_')[0]):02d}_{idx.split('_')[1]}"
    subprocess.run(["ffmpeg","-v","error","-y","-i",f"{base}/{v['file']}","-ss",str(v["a"]),"-to",str(v["b"]),f"{base}/ham/{name}.wav"],check=True)
json.dump({str(k):v for k,v in out.items()},open(f"{base}/kesim.json","w"))
