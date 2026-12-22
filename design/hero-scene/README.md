# Úvodní scéna: kožené desky

Zdroj videa a snímků v `public/hero/`. Render trvá zhruba hodinu na RTX 3080.

1. `python page_tex.py page.png` vytvoří texturu smlouvy.
2. `blender -b --python scene.py -- anim frames` vyrenderuje podsnímky (Blender 5.3, Cycles).
3. `bash encode.sh` je zprůměruje (pohybová neostrost) a zakóduje AV1, H.264 a AVIF/WebP.

Podpis na smlouvě je smyšlený. Rozvržení scény popisuje `DESIGN.md`.
