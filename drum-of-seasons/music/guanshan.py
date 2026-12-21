"""关山晚渡 · Original 4-part score for Drum of Seasons.
Run with Python, numpy, scipy and FFmpeg (libmp3lame). The only inputs are the
notes and instrument models below. No sampled instruments or recordings.
"""
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io.wavfile import write
from pathlib import Path
import subprocess

ROOT=Path(__file__).resolve().parent
SR=24000
TAU=2*np.pi
def curve(t,x,y): return np.interp(t,x,y)
def fade(x): return np.sin(np.clip(x,0,1)*np.pi/2)**2
def filt(data,cut,mode='lowpass',order=2):
    return sosfilt(butter(order,cut,btype=mode,fs=SR,output='sos'),data,axis=0)
def hz(note):
    # D yu, F gong. Scale degrees wrap at five, 0 is D4.
    return 293.664768*2**((12*(note//5)+[0,3,5,7,10][note%5])/12)
def span(d):return np.arange(int(SR*d))/SR
def phase(f):return (TAU/SR)*np.cumsum(f)

class Ensemble:
    def __init__(self,bpm,bars,number):
        self.beat=30/bpm
        self.length=int(round(8*bars*self.beat*SR))
        self.loop=number!=3
        self.r=np.random.default_rng(5578+number)
        self.dry=np.zeros((self.length+SR*8,2))
        self.send=np.zeros_like(self.dry)
    def place(self,start,samples,vol,pan,send=.26,jitter=.009):
        p=int((start*self.beat+self.r.uniform(-jitter,jitter))*SR)
        if p<0 and not self.loop:p=0
        if p<0:p+=self.length
        y=samples[:,None]*vol*np.sqrt([1-pan,1+pan])
        self.dry[p:p+len(y)]+=y
        self.send[p:p+len(y)]+=y*send
    def blow(self,u,n,d,level=1,via=None,legato=False):
        # Low vertical flute. Vary the edge tone, drift, air and lip attack
        # independently; more fundamental, less upper partial as breath fades.
        f=hz(n)
        life=d*self.beat
        t=span(life+.17)
        amp=fade(t/(.063 if legato else .118))*fade((life+.137-t)/.21)
        air=self.r.standard_normal(t.size)
        breath=filt(air,[490,2450],'bandpass')
        wind=curve(t,np.arange(0,life+.45,.084),self.r.normal(0,.012,len(np.arange(0,life+.45,.084))))
        vibr=np.sin(TAU*(4.7*t+.115*t**2)+.28*np.sin(t*11))
        pitch=f*(1+(.0038+.0009*level)*vibr*fade((t-.12)/.41)+wind*.067-.011*np.exp(-32*t)-.005*fade((t-life+.11)/.18))
        if via is not None:pitch+=(hz(via)-f)*(1-fade(t/(.134 if legato else .178)))
        p=phase(pitch)
        aircol=.75+.21*np.sin(np.pi*t/life)+.035*vibr+wind*2
        s=np.sin(p)+.22*aircol*np.sin(2*p+.12)+.093*aircol**2*np.sin(3*p+.37)+.023*np.sin(4*p+.11)
        s+=breath*(.078+.095*np.exp(-8*t))*(.75+.21*np.sin(p))
        self.place(u,(amp*s*aircol),level*.142,.065,.36)
    def silk(self,u,n,d,v,pan):
        # Soft bowed lower strings in two slightly detuned choirs.
        f=hz(n);length=d*self.beat;t=span(length+.5);s=np.zeros_like(t)
        for i in range(3):
            w=phase(f*(1+(i-1)*.002+.0016*np.sin(TAU*(4.68+.27*i)*t+i)+.001*np.sin((i+2.2)*t)))
            for h,a in enumerate([1,.49,.22,.146,.11,.048,.026,.019,.012],1):
                s+=a*np.sin(w*h+self.r.uniform(-np.pi,np.pi))
        s=filt(s,1100)*fade(t/.44)*fade((length+.45-t)/.78)
        self.place(u,s,v*.029,pan,.44)
    def pluck(self,u,n,v=1,bend=0,short=False,pan=None):
        # A bank of decaying inharmonic modes excited near the bridge.
        # The high modes decay first. Matched string courses beat slowly.
        f=hz(n);decay=(.284 if short else .81)*(225/f)**.36
        t=span(min(4.4,decay*5));s=np.zeros_like(t)
        chiff=self.r.standard_normal(t.size)
        pos=self.r.uniform(.13,.201)
        motion=1+.004*np.exp(-24*t)+.0019*np.sin(30*t)*fade((t-.19)/.24)
        if bend:motion+=(2**(bend/12)-1)*fade((t-.115)/.223)*(1-.68*fade((t-.44)/.29))
        p=phase(motion*f)
        for harmonic in range(1,14 if short else 12):
            if harmonic*f>3900:break
            theta=harmonic*(1+harmonic**2*.000065)*p
            hit=np.sin(pos*np.pi*harmonic)/np.sin(pos*np.pi)
            mag=hit/harmonic**(1.26 if short else 1.48)
            env=np.exp(-t*(1+.28*(harmonic-1))/decay)
            s+=env*mag*(np.sin(theta)+.3*np.sin(theta*1.0024+.28))
        s+=.087*filt(chiff,[370,2200],'bandpass')*np.exp(-29*t)
        s*=fade(t/(.009 if short else .017))*fade((t[-1]-t)/.078)
        self.place(u,s,v*(.056 if short else .081),(.29 if short else -.31) if pan is None else pan,.31,.012)
    def drum(self,u,v,side=False):
        t=span(1.15);freq=(104 if side else 73)*(1+.52*np.exp(-22*t));p=phase(freq)
        x=np.sin(p)+.43*np.sin(p*1.53)*np.exp(-4*t)+.29*np.sin(p*2.24)*np.exp(-7*t)
        x+=filt(self.r.normal(size=t.size),620)*1.29*np.exp(-31*t)
        x*=np.exp(-t*(7.1 if side else 4.4))*fade(t/.017)
        self.place(u,x,.159*v,.13 if side else -.04,.17)
    def room(self):
        # Early wall reflections and a dark stereo tail. Keep the attack dry.
        out=self.dry.copy()
        t=span(2.3)
        for chan in [0,1]:
            ir=filt(self.r.normal(size=len(t)),2050)*np.exp(-3.25*t)*fade((t-.019)/.045)
            ir*=.93/np.sqrt(np.sum(ir**2))
            for amt,delay in [(.42,.044),(.31,.071),(.19,.133),(.14,.228)]:
                ir[int(SR*(delay+.009*chan))]+=amt
            mix=self.send[:,chan]*.73+self.send[:,1-chan]*.27
            out[:,chan]+=fftconvolve(mix,ir)[:len(mix)]
        out=filt(filt(out,41,'highpass'),2850,order=3)
        y=out[:self.length]
        if self.loop:
            # Fold tails back into the beginning so reverberation does not reset.
            for i in range(self.length,len(out),self.length):
                tail=out[i:i+self.length]
                y[:len(tail)]+=tail
        else:
            y[-int(SR*1.22):]*=fade(np.linspace(1,0,int(SR*1.22)))[:,None]
        return y
    def save(self,name,target):
        a=self.room()
        a*=min(10**(target/20)/np.sqrt(np.mean(a*a)),.72/np.max(abs(a)))
        a=.90*np.tanh(a/.90)
        write(ROOT/(name+'.wav'),SR,(a*32766).astype(np.int16))
        subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(ROOT/(name+'.wav')),'-map_metadata','-1','-codec:a','libmp3lame','-b:a','88k','-ar',str(SR),str(ROOT/(name+'.mp3'))],check=True)
        print(name,round(len(a)/SR,2),'sec, RMS dB',round(10*np.log10(np.mean(a*a)),2),'peak',round(np.max(abs(a)),3))

# Each phrase is a handwritten sequence of (onset, degree, eighths, optional
# approach note). Pauses are deliberately longer at the ends of phrases.
THEME=[
 [(2,0,2.75,-2),(5,1,.93),(6,2,1.94,1)],
 [(0,3,3.55,2),(4,2,1),(5,1,.93),(6,0,1.38)],
 [(.08,-2,1.6),(2,-1,1.84),(4,0,3.06,-1)],
 [(1,1,.93),(2,0,1.88),(4,-2,2.29)],
 [(0,2,2.77,1),(3,3,.84),(4,4,1.71,3),(6,3,1.73)],
 [(0,2,1.89),(2,1,.92),(3,0,2.8,1),(6,-1,1.78)],
 [(0,0,4.63,-1),(5,-2,.92),(6,0,.79)],
 [],
 [(0,3,2.9,2),(3,4,.96),(4,5,2.67,4),(7,4,.93)],
 [(0,3,2.56),(3,2,.86),(4,1,3.1,2)],
 [(0,2,1.92),(2,3,.95),(3,2,.89),(4,0,1.6),(6,-1,1.22)],
 [(0,-2,4.42,-1),(5,0,1),(6,1,.95)],
 [(0,2,2.81,1),(3,3,.95),(4,2,1.29),(5.5,1,.5),(6,0,1.95)],
 [(0,-1,2.86),(3,-2,.94),(4,-3,1.55),(6,-2,1.95,-3)],
 [(0,0,5.52,-1)],[]]
PASS=[
 [(0,0,1.8,-2),(2,1,.9),(3,2,.9),(4,3,2.8,2)],
 [(0,2,2),(2,1,1.81),(4,0,2.68)],
 [(1,-2,.95),(2,0,1.8),(4,2,1.88,1),(6,1,1.6)],
 [(0,0,3.33,-1),(4,-1,1.74),(6,-2,1.57)],
 [(0,3,1.85),(2,4,1.74),(4,5,2.74,4),(7,4,.89)],
 [(0,3,2.72),(3,2,.91),(4,1,1.86),(6,0,1.44)],
 [(0,2,2.81),(3,1,.96),(4,0,3.15,1)],[]]
RIDGE=[
 [(0,-2,1.82),(2,0,2, -1),(4,2,1.35),(5.5,1,.49),(6,0,1.65)],
 [(0,-1,2),(2,0,1),(3,1,.92),(4,2,3.1,1)],
 [(0,3,2.68),(3,4,.94),(4,3,1.86),(6,2,1.34)],
 [(0,1,1.94),(2,0,3.82,-1)],
 [(0,3,2.79,2),(3,2,.88),(4,3,1.85),(6,4,1.97)],
 [(0,5,2.57,4),(3,4,.96),(4,3,2.85,4)],
 [(0,2,2.87),(3,1,.91),(4,0,1.86),(6,-1,1.52)],
 [(0,-2,3.7), (5,-3,.9),(6,-2,1.36)]]
RETURN=[[(0,1,1.85),(2,2,.88),(3,3,2.65,2),(6,1,1.81)],[(0,0,4.92,1)]]
# Bass and upper string notes of suspended, open-fifth and added-sixth chords.
voicings={'d':[-10,-7,-5,-4,-2,0,1,3], 'f':[-9,-6,-4,-2,-1,1,3,4],
          'g':[-8,-5,-3,-1,0,2,4,5], 'c':[-6,-3,-1,0,2,4,5,7],
          'a':[-7,-5,-2,-1,0,3,4,5]}
def compose(part,name,tempo,phrases,harmony,loudness):
    assert len(phrases)==len(harmony)
    e=Ensemble(tempo,len(phrases),part)
    for b,(melody,chord) in enumerate(zip(phrases,harmony)):
        start=b*8
        notes=voicings[chord]
        v=[.84,.95,.94,.94][part]
        for j,note in enumerate(melody):
            u,n,d,*grace=note
            vol=v*(1 if j==0 else .9)*(.89 if n>=4 else 1)*e.r.uniform(.95,1.04)
            e.blow(start+u,n,d,vol,grace[0] if grace else None,j>0)
        e.silk(start,notes[0],7.78,.92 if part==0 else 1.1,-.11)
        e.silk(start+.17,notes[1],7.61,.61 if part==0 else .78,.32)
        if part in (1,2) or (part==0 and b in [4,5,8,9,10,13]):
            e.silk(start+.3,notes[2],7.41,.43,-.33)
        # Guzheng answers the flute, with occasional descending slides.
        fig=[[(0,1),(.99,2),(2,4),(4.13,3),(6,2)],[(0,1),(1.48,2),(2.05,4),(5,3),(6.5,2)],
             [(0,0),(.52,1),(1.05,2),(3,4),(4.01,2),(6.03,3),(7,4)],
             [(0,1),(1,2),(2.52,4),(4,3),(6.03,2)]][b%4]
        if part==3:
            fig=[(0,1),(.25,2),(.49,3),(.78,4),(1.03,5),(3,4),(5,3)] if not b else [(0,0),(.2,1),(.4,2),(.65,4),(.9,5)]
        for j,(u,i) in enumerate(fig):
            e.pluck(start+u,notes[i],(.93 if j==0 else .64)*e.r.uniform(.8,1.05),.8 if j==2 and b%4==0 else 0)
        if part==0 and b in [0,3,7,11,15] or part in (1,2) and b in [3,7]:
            line={0:[-2,0,1,0],3:[0,-2,-3,-2],7:[2,1,0,-2,0,1,2,3],11:[3,2,1,0],15:[3,2,1,0,-2,-3,-2,-1]}[b]
            if part==0 and b==0:
                for j,n in enumerate(line):e.pluck(start+.15+j*.38,n,.72)
            else:
                for j,n in enumerate(line):e.pluck(start+(0 if len(line)>4 else 4)+j*.91,n,.89 if j==0 else .67,1.37 if j==2 else 0,pan=-.09)
        if part in [1,2]:
            # Mellow pipa response, with rests left around the long notes.
            for j,u in enumerate([1.5,3,4.5,5,6.5] if part==1 else [.5,1,2.5,3.5,4,5.5,6,7.5]):
                e.pluck(start+u,notes[[2,4,3,4,2,3,4,1][j]],.77 if j%3 else .93,short=True)
            for u,vel,side in ([(0,.77,False),(3,.29,True),(4,.52,False),(6.5,.34,True)] if part==1 else
                               [(0,.97,False),(1.5,.48,True),(2,.54,False),(3.5,.39,True),(4,.8,False),(6,.62,False),(7,.37,True)]):
                e.drum(start+u,vel,side)
            if b in [3,7]:
                for j in range(5):e.pluck(start+6.2+.31*j,notes[2+j%2],.45,short=True)
        if part==3 and not b:e.drum(.05,.46)
    e.save(name,loudness)
if __name__=='__main__':
    compose(0,'crossing',72,THEME,'dfgcgadddfgagadd',-21.5)
    compose(1,'pass',84,PASS,'dfgdafgd',-20.7)
    compose(2,'ridge',96,RIDGE,'dgfdgfgd',-20.1)
    compose(3,'return',68,RETURN,'fd',-21.3)

    # Listening edition. Match the downbeats across the four arrangements,
    # letting aftertones overlap instead of interrupting the game loop.
    from scipy.io.wavfile import read
    album=None
    for name in ('crossing','pass','ridge','return'):
        rate,pcm=read(ROOT/(name+'.wav'))
        cue=pcm.astype(float)/32768
        if album is None:
            album=cue
            album[:3600]*=fade(np.linspace(0,1,3600))[:,None]
        else:
            overlap=round(SR*.12)
            ramp=fade(np.linspace(0,1,overlap))[:,None]
            album[-overlap:]=album[-overlap:]*(1-ramp)+cue[:overlap]*ramp
            album=np.concatenate((album,cue[overlap:]))
    write(ROOT/'guanshan-wandu.wav',SR,(album*32766).astype(np.int16))
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(ROOT/'guanshan-wandu.wav'),'-codec:a','libmp3lame','-b:a','112k',
                    '-metadata','title=关山晚渡','-metadata','album=鼓鸣四时 · 四器争鸣',str(ROOT/'guanshan-wandu.mp3')],check=True)
