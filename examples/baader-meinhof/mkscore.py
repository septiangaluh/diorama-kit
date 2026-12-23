import json
ws=[w for s in json.load(open('words_whisper.json')) for w in s['words']]
sp=[]
for w in ws:
    a,b=w['s'],w['e']
    if sp and a-sp[-1][1]<.3: sp[-1][1]=max(b,sp[-1][1])
    else: sp.append([a,b])
sp[0][0]=.3
A=[[48,[60,64,67,71]],[45,[57,60,64,67]],[41,[53,57,60,64]],[43,[55,59,62,64]]]
D=[[41,[53,57,60,64]],[40,[52,55,59,62]],[38,[50,57,60,65]],[43,[55,59,62,65]]]
S=lambda n,a,b,c,**L:dict(name=n,b0=a,b1=b,chords=c,layers=L)
sec=[S('hook',0,11,'A',keys=.5,hat=.3,pad=[.25,.3,.45]),
 S('tenang',11,19,'A',keys=.5,hat=.4,kick=.5,bass=.35,pad=[.2,.35,.45]),
 S('istilah (breakdown)',19,33,'D',pad=[.5,.35,.55],bell=.35,bell2=.25,keys=.2),
 S('hitung',33,42,'A',keys=.5,hat=.4,hat16=1,kick=.5,bass=.45,fill=.25),
 S('isi kepala',42,51,'D',keys=.45,hat=.4,hat16=1,kick=.55,bass=.45,pad=[.3,.3,.6],bell=.2,fill=.25),
 S('radar (groove)',51,62,'A',keys=.6,hat=.5,hat16=1,kick=.65,snare=.35,bass=.55,bass3=1,pad=[.25,.5,.6]),
 S('sorotan (puncak)',62,73,'A',keys=.65,hat=.5,hat16=1,kick=.7,kick2=1,snare=.4,bass=.55,bass3=1,bell=.3,pad=[.3,.5,.65]),
 S('spesial',73,83,'A',keys=.6,hat=.5,hat_open=1,kick=.6,snare=.4,bass=.5,bell2=.2),
 S('outro',83,93,'A',keys=.5,hat=.3,kick=.35,bass=.35,pad=[.3,.5,.3])]
X=[]; f=lambda t,ty,g=.6,**k:X.append(dict(t=round(t,2),type=ty,g=g,**k))
# langkah tokoh (fase jalan world.js: |0,9*2,75| rad/s)
for i in range(5): f(3.8+i*.19,'click',.45,f=1500+i*180)
for i in range(5): f(.65+i*1.27,'thump',.18)
for t in (1.42,3.5): f(t,'pop',.7)
for t in (3.86,4.18,4.5,4.72): f(t,'pop',.55)
f(4.95,'whoosh',.6,dur=1.3)
for i in range(3): f(9.05+i*.24,'pop',.5)
f(10.8,'whoosh',.6,dur=1.0); f(12,'pop'); f(14.8,'whoosh',.5,dur=.9); f(15.5,'stamp',.5); f(17.42,'ding',.55,n=84); f(18.7,'whoosh',.6,dur=1.1)
for i in range(4): f(19.9+i*.28,'click',.6,f=1500+i*200)
f(21.9,'ding',.55,n=88); f(23.1,'whoosh',.7,dur=1.3); f(24.95,'pop',.7); f(26.3,'drop',.45,dur=.95); f(27.3,'thump',.6); f(28.04,'ding',.6,n=91)
for i in range(4): f(28.75+i*.13,'click',.6,f=1400+i*250); f(29.55+i*.32,'pop',.5)
f(31.9,'whoosh',.6,dur=1.1)
for i in range(5): f(32.9+i*.55,'ding',.28,n=96)
f(33,'pop',.5); f(33.75,'pop',.5); f(35.1,'whoosh',.6,dur=.9); f(37.9,'riser',.35,dur=.6); f(38.5,'click',.9,f=1200); f(38.55,'ding',.5,n=79); f(41.4,'whoosh',.55,dur=1.3); f(44.5,'ding',.6,n=93)
f(45.1,'whoosh',.5,dur=1.2)
for i in range(6): f(45.45+i*.1,'pop',.4)
f(47.75,'pop'); f(48.6,'click',.8,f=2000); f(49.7,'pop',.7)
for i in range(3): f(50.85+i*.4,'pop',.55)
f(52.4,'whoosh',.5,dur=1.2)
json.dump(dict(voice='audio/vo.wav',duration=53.73,bpm=105,beats=93,tail=.6,seed=21,speech=sp,bars=dict(A=A,D=D),duck_db=-11,sfx_below_voice_db=-22,music_rel_db=-4,sections=sec,final=dict(chord=[48,[60,64,67,72]],g=.7),sfx=X),open('score.json','w'),indent=1)
print(sp)
