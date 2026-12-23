#!/usr/bin/env python3
"""町のドット絵（どの町でも使う共通の背景）を townart.js に書き出す。使い方: python3 tools/make_townart.py"""
def R(x,y,w,h,c): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{c}"/>'
def house(x,y,roof):
    return (R(x,y+3,12,2,roof)+R(x+1,y+1,10,2,roof)+R(x+3,y,6,1,roof)+R(x+1,y+5,10,7,'#FFF4DE')+
            R(x+2,y+7,3,3,'#7CC4F2')+R(x+7,y+8,3,4,'#8A5A3B')+R(x+1,y+12,10,1,'#6B6255'))
def tree(x,y):
    return R(x+1,y,4,1,'#3F8F4A')+R(x,y+1,6,4,'#4FA35A')+R(x+1,y+2,2,1,'#7CC77A')+R(x+2,y+5,2,2,'#7A5236')
def build():
    s=[]
    s.append(R(0,0,181,226,'#A8D98F'))
    # grass texture
    for (x,y) in [(30,100),(60,108),(150,120),(20,215),(170,200),(110,196),(140,104),(50,46),(160,48)]:
        s.append(R(x,y,2,1,'#93C97A')+R(x+3,y+1,1,1,'#93C97A'))
    # sea + waves
    s.append(R(0,0,181,32,'#6EC1EE'))
    for i,y in enumerate([5,13,21]):
        for x in range((i*9)%18,181,18): s.append(R(x,y,6,1,'#A9DEF9'))
    s.append(R(0,32,181,7,'#F3E2AE'))
    for x in range(4,181,11): s.append(R(x,34,2,1,'#E3CC8C'))
    s.append(R(0,39,181,3,'#B8B1A0'))  # 堤防
    # river (left)
    s.append(R(0,42,13,184,'#6EC1EE')+R(13,42,2,184,'#5E9E58'))
    for y in range(52,226,16): s.append(R(3,y,5,1,'#A9DEF9'))
    s.append(R(0,120,15,10,'#C9C2B0'))  # bridge
    # roads
    s.append(R(15,118,166,12,'#D9D3C3')+R(82,42,12,184,'#D9D3C3'))
    for x in range(20,181,10):
        if not 80<x<96: s.append(R(x,123,5,2,'#FFFFFF'))
    for y in range(46,226,10):
        if not 114<y<132: s.append(R(87,y,2,5,'#FFFFFF'))
    for i in range(5): s.append(R(96,119+i*2+ (0),6,1,'#FFFFFF')) if False else None
    for i in range(6): s.append(R(83+i*2,131,1,5,'#FFFFFF'))  # crosswalk
    # rice fields
    s.append(R(20,140,56,30,'#7FBF66'))
    for y in range(142,170,4): s.append(R(20,y,56,1,'#6AA956'))
    s.append(R(47,140,2,30,'#C9B98A'))
    # railway (bottom)
    s.append(R(15,206,166,8,'#BFB6A2'))
    for x in range(17,181,5): s.append(R(x,206,2,8,'#8A6A4A'))
    s.append(R(15,207,166,1,'#6B6B78')+R(15,212,166,1,'#6B6B78'))
    # hospital (top-left)
    s.append(R(24,54,44,32,'#FFFFFF')+R(24,52,44,3,'#9AA9B8')+R(24,86,44,1,'#6B6255'))
    for cx in range(28,66,8):
        for cy in (60,70): s.append(R(cx,cy,5,5,'#8FD0F2'))
    s.append(R(42,58,8,22,'#FFFFFF')+R(44,62,4,12,'#D7314B')+R(40,66,12,4,'#D7314B'))
    s.append(R(42,80,8,6,'#8FD0F2'))
    # school (top-right) + yard
    s.append(R(112,50,58,34,'#F6E3C2')+R(110,48,62,3,'#C0563A')+R(112,84,58,1,'#6B6255'))
    for cx in range(116,168,8):
        for cy in (60,72): s.append(R(cx,cy,5,6,'#8FD0F2'))
    s.append(R(136,40,10,10,'#F6E3C2')+R(138,42,6,6,'#FFFFFF')+R(140,43,1,3,'#22253A')+R(141,45,2,1,'#22253A'))
    s.append(R(112,86,58,26,'#E7D3A0'))
    for x in range(114,170,12): s.append(R(x,98,6,1,'#D5BE85'))
    s.append(R(166,88,1,14,'#6B6B78')+R(167,88,6,4,'#D7314B'))
    # bus stop (right of crossing, above road)
    s.append(R(100,100,10,3,'#5D7DA8')+R(100,103,10,1,'#3E5A80')+R(101,104,1,12,'#6B6B78')+R(108,104,1,12,'#6B6B78'))
    s.append(R(103,92,1,24,'#6B6B78')+R(100,88,7,7,'#FFC93C')+R(101,89,5,5,'#FFFFFF')+R(102,91,3,1,'#22253A'))
    # city hall + station (bottom-right)
    s.append(R(112,146,58,40,'#D8DBE4')+R(112,144,58,3,'#7C8396')+R(112,186,58,1,'#6B6255'))
    for cx in range(116,168,7):
        for cy in (152,162,172): s.append(R(cx,cy,4,5,'#8FD0F2'))
    s.append(R(134,134,14,12,'#D8DBE4')+R(138,137,6,6,'#FFFFFF')+R(140,138,1,3,'#22253A'))
    s.append(R(136,178,10,8,'#5A6070'))
    s.append(R(120,196,44,4,'#7C8396')+R(122,200,2,6,'#6B6B78')+R(160,200,2,6,'#6B6B78'))
    # houses & trees
    for (x,y,c) in [(66,100,'#8A5A3B'),(98,140,'#3E6FB5'),(98,160,'#C0563A'),(98,180,'#8A5A3B'),(150,214,'#3E6FB5')]:
        s.append(house(x,y,c))
    for (x,y) in [(70,48),(74,56),(100,52),(18,46),(70,96),(172,120),(104,192),(78,150),(78,170),(36,108)]:
        s.append(tree(x,y))
    # nursery (保育所)
    s.append(R(22,96,40,3,'#E86A9A')+R(24,93,36,3,'#E86A9A')+R(24,99,36,13,'#FFF4DE')+R(24,112,36,1,'#6B6255'))
    for cx in (27,35,49): s.append(R(cx,102,5,5,'#8FD0F2'))
    s.append(R(42,104,5,8,'#8A5A3B')+R(54,101,2,2,'#FFC93C')+R(57,104,2,2,'#4FA35A'))
    # shelter (公民館)
    s.append(R(24,176,46,3,'#7A5A9E')+R(26,173,42,3,'#7A5A9E')+R(26,179,42,19,'#EFE8F7')+R(26,198,42,1,'#6B6255'))
    for cx in (29,37,53,61): s.append(R(cx,183,5,5,'#8FD0F2'))
    s.append(R(44,186,6,12,'#5A6070')+R(43,177,8,1,'#FFFFFF'))
    # evacuation tower near beach
    s.append(R(124,22,14,3,'#7C8396')+R(125,25,2,14,'#7C8396')+R(135,25,2,14,'#7C8396')+R(125,30,12,1,'#7C8396')+R(129,18,4,4,'#FFC93C'))
    return f'<svg viewBox="0 0 181 226" width="100%" height="100%" preserveAspectRatio="none" shape-rendering="crispEdges" aria-hidden="true" style="position:absolute;left:0;top:0">{"".join(x for x in s if x)}</svg>'


if __name__ == "__main__":
    import os
    svg = build().replace(' style="position:absolute;left:0;top:0"', "")
    out = os.path.join(os.path.dirname(__file__), "..", "townart.js")
    with open(out, "w", encoding="utf-8") as f:
        f.write("// 自動生成: tools/make_townart.py\nconst TOWN_ART = " + __import__("json").dumps(svg) + ";\n")
    print("ok", len(svg))
