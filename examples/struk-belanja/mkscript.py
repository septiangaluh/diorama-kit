# Membuat script.js: teks dari naskah user, waktu kata dari whisper (voices/words.json). '*' = kata kunci (kotak kuning).
import json
W=[w for s in json.load(open('voices/words.json')) for w in s['words']]
G="""Siapa sangka, niat baik kalian mau
mendaur ulang struk* belanja*
justru bisa merusak*
seluruh proses daur ulang* kertas.*
Banyak yang masih keliru*
mengira semua kertas* bisa disatukan,*
padahal struk belanja
punya rahasia* tersembunyi.*
Struk kasir yang mudah pudar* itu
sebenarnya menggunakan
kertas termal* khusus
yang dilapisi bahan* kimia*
tanpa* menggunakan tinta* sama sekali.
Nah, bahan* kimia* inilah
yang menjadi masalah* besar,*
karena kalau sampai tercampur*
ke tempat daur ulang kertas biasa,
zatnya akan melarut*
dan mengontaminasi*
seluruh bubur* kertas* bersih.
Makanya, mulai sekarang
jangan* salah* lagi ya,
dan pastikan untuk membuang
struk belanja ke tempat
sampah residu.*
Coba cek dompet* kalian sekarang,
lalu ikuti* akun ini
dan tulis di komentar,*
apa kalian selama ini
juga sering salah* buang struk?*""".split('\n')
i=0; out=[]
for g in G:
    ws=[]
    for tok in g.split():
        k=tok.endswith('*'); s=tok.rstrip('*'); w=W[i]
        if w['w'].lower().strip('.,?')!=s.lower().strip('.,?'): print('beda:',w['w'],'->',s)
        ws.append(dict(w=s,t=w['s'],e=w['e'],key=k)); i+=1
    out.append(ws)
assert i==len(W),(i,len(W))
C=[]
for n,ws in enumerate(out):
    nx=out[n+1][0]['t'] if n+1<len(out) else 49.2
    C.append(dict(t0=max(0,ws[0]['t']-.04),t1=min(nx-.04,ws[-1]['e']+.45),words=ws))
C=C[1:]   # kalimat pembuka digantikan judul hook
open('script.js','w').write('// Dibuat oleh mkscript.py\nexport const CAPTIONS = '+json.dumps(C,ensure_ascii=False).replace('}, {"t0"','},\n {"t0"')+';\n')
