import sys
from PIL import Image
closed,opened,out=sys.argv[1:4]
for name,src in(('closed',closed),('open',opened)):
    im=Image.open(src).convert('RGB'); w,h=im.size
    d=im.resize((1600,900),Image.LANCZOS)
    cw=int(h*1.5); x=min(w-cw,int(w*.97)-cw)
    m=im.crop((max(x,0),0,max(x,0)+cw,h)).resize((1080,720),Image.LANCZOS)
    d.save(f'{out}/folio-{name}-desktop.avif',quality=62); m.save(f'{out}/folio-{name}-mobile.avif',quality=58)
    if name=='open': d.save(f'{out}/folio-open-desktop.webp',quality=78)
