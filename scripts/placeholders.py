"""자리표시 화보(SVG) 생성기 — 진짜 화보가 입고되면 같은 이름의 webp/png로 갈아끼우고 meta.json 경로만 바꾸면 된다."""
import sys, math, random, pathlib
out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
JOBS = [  # 파일명, 비율(w,h), 색1, 색2, 라벨
 ("variant_cover_1", (800,1200), "#3a0c1c", "#0b0a0b", "COVER · REGULAR"),
 ("variant_cover_2", (800,1200), "#1d2a3a", "#2a0a18", "COVER · SPECIAL"),
 ("variant_cover_3", (800,1200), "#3a2a10", "#0b0a0b", "COVER · COLLECTOR'S"),
 ("cover_story", (800,1200), "#2a0f1a", "#120c08", "COVER STORY"),
 ("editor_portrait", (600,800), "#2b2522", "#0e0c0d", "EDITOR"),
 ("look_1", (800,1200), "#41121f", "#0d0b0e", "LOOK 01"),
 ("look_2", (800,1200), "#13303a", "#1b0d14", "LOOK 02"),
 ("look_3", (800,1200), "#3d3214", "#120d10", "LOOK 03"),
 ("pictorial_1", (800,1200), "#24101a", "#05070c", "PICTORIAL 01"),
 ("pictorial_2", (800,1200), "#0f2430", "#160a10", "PICTORIAL 02"),
 ("cand_1", (300,400), "#4a1424", "#100c0e", "A"),
 ("cand_2", (300,400), "#14324a", "#100c0e", "B"),
 ("cand_3", (300,400), "#4a3a14", "#100c0e", "C"),
 ("ad_moonlight", (1200,700), "#1a1a2e", "#05050a", "MOONLIGHT"),
]
for name,(w,h),c1,c2,label in JOBS:
    rnd = random.Random(name)
    # 한 줄의 S라인 — 걸림 잡지는 선이다
    pts=[]; cx=w*0.5
    for i in range(0,41):
        t=i/40; y=h*(0.08+0.86*t)
        x=cx+math.sin(t*math.pi*1.6+rnd.random())*w*0.16*(1-abs(t-0.55))
        pts.append(f"{x:.1f},{y:.1f}")
    path="M"+" L".join(pts)
    fs=max(14,w//22)
    svg=f'''<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">
<defs><radialGradient id="g" cx="{rnd.uniform(.3,.7):.2f}" cy="{rnd.uniform(.25,.5):.2f}" r=".9"><stop offset="0" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></radialGradient>
<linearGradient id="l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E8C98A" stop-opacity="0"/><stop offset=".5" stop-color="#E8C98A" stop-opacity=".85"/><stop offset="1" stop-color="#E8C98A" stop-opacity="0"/></linearGradient></defs>
<rect width="{w}" height="{h}" fill="url(#g)"/>
<path d="{path}" fill="none" stroke="url(#l)" stroke-width="{max(2,w//160)}"/>
<path d="{path}" fill="none" stroke="#E8C98A" stroke-opacity=".12" stroke-width="{w//18}" transform="translate({w*0.04:.0f},0)"/>
<text x="{w/2}" y="{h*0.93:.0f}" fill="#E8C98A" fill-opacity=".55" font-family="Georgia,serif" font-size="{fs}" text-anchor="middle" letter-spacing="4">{label}</text>
<text x="{w/2}" y="{h*0.93+fs*1.3:.0f}" fill="#ffffff" fill-opacity=".35" font-family="sans-serif" font-size="{max(10,fs*0.55):.0f}" text-anchor="middle">PHOTO PENDING · 편집국에서 입고</text>
</svg>'''
    (out/f"{name}.svg").write_text(svg, encoding="utf-8")
print("ok", len(JOBS))
