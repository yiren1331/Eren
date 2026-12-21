"""Build the game's 24 kHz instrument voices, with no BGM or user audio inputs.
Requires numpy, scipy. VSCO 2 CE is CC0, see SOURCES.md for the pinned files.
"""
from pathlib import Path
import json,math,warnings,base64
from urllib.request import urlopen
from urllib.parse import quote
import numpy as np
from scipy import signal as sg
from scipy.io.wavfile import read,WavFileWarning

home=Path(__file__).resolve().parent
root='https://raw.githubusercontent.com/sgossner/VSCO-2-CE/440300901dfe9275fd84e0b7763af1f8443ae62e/'
raw=home/'raw';raw.mkdir(exist_ok=True)
R=24000
rng=np.random.default_rng(88054)
TWOPI=2*np.pi
paths={}
def fil(x,cut,kind='lowpass',order=2):
    return sg.sosfilt(sg.butter(order,cut,fs=R,btype=kind,output='sos'),x)
def fade(u):return np.sin(np.clip(u,0,1)*np.pi*.5)**2
def unit(x):return x/max(1e-7,np.max(abs(x)))
def recording(name,t):
    key=name+'.wav'
    if name.startswith('BKCtbss'):prefix='Strings/Solo Contrabass/'+name.split('_')[1]+'/'
    elif name.startswith('susvib'):prefix='Strings/Cello Section/susvib/'
    elif name.startswith('bdrum'):prefix='VSCO 1 Percussion/drums/bass/'
    else:prefix='VSCO 1 Percussion/drums/other/ethnic/giant/sticks/'
    paths[key]=prefix+key
    file=raw/key
    if not file.exists():
        file.write_bytes(urlopen(root+quote(prefix+key), timeout=45).read())
    with warnings.catch_warnings():
        warnings.simplefilter('ignore',WavFileWarning)
        sr,w=read(file)
    w=w.astype(float)
    if w.ndim>1:w=w.mean(1)
    n=math.gcd(sr,R)
    w=unit(sg.resample_poly(w[:sr*2],R//n,sr//n))
    i=max(0,np.flatnonzero(abs(w)>.043)[0]-int(.003*R))
    return w[i:i+len(t)]
def space(x,send):
    # Short, dark early reflections, printed into each articulation.
    t=np.arange(int(.26*R))/R
    ir=fil(rng.standard_normal(len(t)),2500)*np.exp(-19*t)*fade((t-.016)/.019)
    ir/=np.linalg.norm(ir)
    ir[745]+=.33;ir[1639]+=.27
    return x+send*sg.fftconvolve(x,ir)[:len(x)]
def drum(i,t):
    hit=recording('EthnicLargeSticks_hit_'+['f_1','f_2','mf_1','mf_2','fff_1'][i],t)
    boom=fil(recording('bdrum_f_2',t),170)
    # Inharmonic membrane modes and the lower shell radiation are separate
    # from the stick recordings. Alternate left/right and centre/edge strokes.
    pitch=[90,92,101,106,84][i]
    p=np.cumsum(TWOPI*pitch*(1+.37*np.exp(-41*t))/R)
    skin=sum(a*np.sin(p*h)*np.exp(-t*dec) for h,a,dec in [(1,.59,7.8),(1.596,.33,10.1),(2.14,.21,15),(2.32,.12,17),(2.9,.17,22),(4.06,.08,32)])
    rim=sum(np.sin(TWOPI*f*t)*np.exp(-t/dec) for f,dec in [(478,.030),(938,.023),(1540,.014)])
    x=1.08*hit+fade(t/.002)*(skin*.79+rim*[.075,.066,.16,.18,.068][i])+unit(boom)*[.32,.30,.12,.1,.52][i]
    return space(fil(x,3700),.24)
def bow(k,i,t):
    if k==1:
        label=['E0','A#0','C1','D1','F#1','A1','C#2'][i]
        x=recording('BKCtbss_SusNV_'+label+'_v3_rr1',t)
        # Add matching short bow starts, never a transposed sub-octave drone.
        if label in ('E0','C1','D1'):
            z=recording('BKCtbss_Spic_'+label+'_v3_rr1',t[:int(.305*R)])
            x[:len(z)]+=.47*z*fade((.27-t[:len(z)])/.18)
        x+=.14*fil(x,[115,390],'bandpass')
        x*=.85+.5*np.exp(-t*8)
    else:
        label=['G1','D2','F2','A2','C3','E3','G3'][i]
        x=recording('susvib_'+label+'_v3_1',t)
        x*=fade(t/.019)
        x+=.19*fil(x,[240,850],'bandpass')
    x=fil(x,3600 if k==1 else 3950)
    return space(x*fade((t[-1]-t-.06)/(.245 if k==1 else .262)),.117)
def pipa(i,t):
    # Plucked-string modes. Non-ideal steel string, bridge reflection,
    # nail release, body resonances, and sympathetic open-string transients.
    f=293.664768*2**([-5,0,3,5,7,10,12,15][i]/12)
    pick=[.169,.146,.183,.137,.172,.128,.158,.187][i]
    stiff=.000019+(f/570)*.000033
    pitch=1+.010*np.exp(-t/.022)+.0027*fade((t-.045)/.075)*np.sin(TWOPI*6.03*t)
    p=TWOPI*np.cumsum(pitch*f)/R
    s=np.zeros_like(t)
    for j in range(1,28):
        ratio=j*np.sqrt(1+stiff*j*j)
        if f*ratio>7600:break
        a=np.sin(np.pi*pick*j)/(j**1.15*np.sin(np.pi*pick))
        a*=1+.28*np.exp(-((f*j-970)/280)**2)
        decay=3.85+.98*j+.07*j*j
        phase=p*ratio+rng.uniform(-.23,.23)
        s+=a*np.exp(-decay*t)*(np.sin(phase)+.15*np.sin(phase*1.0018+.31))
    cut=fil(rng.normal(size=t.size),[650,5220],'bandpass')
    nail=unit(cut)*np.exp(-175*t)
    body=np.zeros_like(t)
    for hz,g,d in [(202,.46,12),(396,.66,18),(571,.36,29),(780,.28,32),(1287,.29,53),(1825,.13,61)]:
        body+=np.sin(TWOPI*hz*t+rng.uniform(-.6,.6))*g*np.exp(-d*t)
    for hz in (110,146.832,164.814,220):
        s+=.058*fade(t/.012)*np.sin(TWOPI*hz*t)*np.exp(-t*6)
    x=fade(t/.004)*s+.28*body+.74*nail
    return space(fil(x,4350),.175)
def generate():
    bank=[]
    for k,(cnt,sec,fun) in enumerate([(5,.693,drum),(7,.799,lambda i,t:bow(1,i,t)),(7,.694,lambda i,t:bow(2,i,t)),(8,.548,pipa)]):
        layer=[]
        for i in range(cnt):
            t=np.arange(round(sec*R))/R
            x=fun(i,t)
            x=fil(x,30 if k<2 else 72,'highpass')
            x*=fade(t/(.0006 if k in (0,3) else .006))*fade((t[-1]-t)/.06)
            x=np.tanh(x*[.165,.192,.168,.139][k]/np.sqrt(np.mean(x*x)))
            x*=min(1.22,.91/np.max(abs(x)))
            layer.append(base64.b64encode((x*32767).astype('<i2').tobytes()).decode('ascii'))
        bank.append(layer)
    html='\n'.join(f'<script id="take{k}-{i}" type="application/octet-stream">{s}</script>' for k,layer in enumerate(bank) for i,s in enumerate(layer))
    (home/'bank.html').write_text(html)
    (home/'used.json').write_text(json.dumps(list(paths.values()),indent=2))
    print('Takes',sum(map(len,bank)),len(html),'bytes')
if __name__=='__main__':generate()
