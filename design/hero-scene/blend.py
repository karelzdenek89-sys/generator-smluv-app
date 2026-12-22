# průměr podsnímků v lineárním světle = pohybová neostrost; výstup b/NNN.png
import sys,glob,os,re
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image
os.makedirs('b',exist_ok=True)
def one(n):
    out=f'b/{n:03d}.png'
    if os.path.exists(out): return
    fs=sorted(glob.glob(f'frames/f{n:03d}_*.png'))
    if len(fs)==1: Image.open(fs[0]).convert('RGB').save(out); return
    acc=sum((np.asarray(Image.open(f).convert('RGB'),np.float32)/255)**2.2 for f in fs)/len(fs)
    Image.fromarray((np.clip(acc**(1/2.2),0,1)*255+.5).astype('uint8')).save(out)
if __name__=='__main__':
    a,b=int(sys.argv[1]),int(sys.argv[2])
    with ProcessPoolExecutor(5) as ex: list(ex.map(one,range(a,b)))
