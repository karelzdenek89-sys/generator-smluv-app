import sys
from PIL import Image, ImageDraw, ImageFont
out=sys.argv[1]
W,H=2480,3508
F='C:/Windows/Fonts/'
def f(n,s): return ImageFont.truetype(F+n,s)
im=Image.new('RGB',(W,H),(246,241,229)); d=ImageDraw.Draw(im)
ink=(30,30,36); soft=(84,82,84); M=300
def center(y,t,font,fill=ink,tr=0):
    if tr:
        w=sum(d.textlength(c,font=font)+tr for c in t)-tr; x=(W-w)/2
        for c in t: d.text((x,y),c,font=font,fill=fill); x+=d.textlength(c,font=font)+tr
    else:
        w=d.textlength(t,font=font); d.text(((W-w)/2,y),t,font=font,fill=fill)
def para(y,t,font,x0=M,x1=W-M,lh=62):
    words=t.split(); line=[]
    lines=[]
    for w in words:
        if d.textlength(' '.join(line+[w]),font=font)>x1-x0: lines.append(line); line=[w]
        else: line.append(w)
    lines.append(line)
    for i,l in enumerate(lines):
        if i<len(lines)-1 and len(l)>1:
            tw=sum(d.textlength(w,font=font) for w in l); gap=(x1-x0-tw)/(len(l)-1); x=x0
            for w in l: d.text((x,y),w,font=font,fill=ink); x+=d.textlength(w,font=font)+gap
        else: d.text((x0,y),' '.join(l),font=font,fill=ink)
        y+=lh
    return y
center(300,'SMLOUVA O DÍLO',f('georgia.ttf',104),tr=16)
center(446,'uzavřená mezi objednatelem a zhotovitelem',f('georgiai.ttf',46),soft)
d.line((W/2-150,560,W/2+150,560),fill=(150,122,62),width=5)
b=f('georgia.ttf',42); h=f('georgiab.ttf',46)
y=650
S=[('1.  Předmět díla','Zhotovitel se zavazuje provést pro objednatele dílo v rozsahu popsaném v příloze této smlouvy, řádně, včas a v dohodnuté kvalitě. Objednatel se zavazuje dílo převzít a zaplatit za ně sjednanou cenu.'),
('2.  Cena a platební podmínky','Smluvní strany se dohodly na pevné ceně díla. Cena zahrnuje veškeré náklady zhotovitele. Záloha je splatná při podpisu smlouvy a doplatek po předání díla bez vad bránících užívání.'),
('3.  Termín a předání','Dílo bude dokončeno a předáno v termínu uvedeném v příloze. O předání sepíší smluvní strany protokol, ve kterém uvedou případné vady a lhůtu pro jejich odstranění.'),
('4.  Změny a vícepráce','Každá změna rozsahu, ceny nebo termínu vyžaduje předchozí písemnou dohodu obou smluvních stran. Bez takové dohody nevzniká nárok na úhradu víceprací.'),
('5.  Závěrečná ustanovení','Smlouva je vyhotovena ve dvou stejnopisech, z nichž každá smluvní strana obdrží jeden. Smluvní strany si smlouvu přečetly, souhlasí s jejím obsahem a na důkaz toho připojují své podpisy.')]
for t,p in S:
    d.text((M,y),t,font=h,fill=ink); y=para(y+76,p,b)+44
sy=2960
s=f('georgia.ttf',40)
d.text((M,sy-330),'V Praze dne',font=b,fill=ink); d.line((M+260,sy-284,M+720,sy-284),fill=(120,118,118),width=3)
d.line((M,sy,M+800,sy),fill=(70,70,74),width=4); d.line((W-M-900,sy,W-M,sy),fill=(70,70,74),width=4)
d.text((M,sy+24),'Objednatel',font=s,fill=soft); d.text((W-M-900,sy+24),'Zhotovitel',font=s,fill=soft)
center(3290,'1 / 2',f('georgia.ttf',34),soft)
im.save(out)
