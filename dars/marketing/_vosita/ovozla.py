"""dars.json -> ovoz/<id>.mp3 + vaqt.json (belgilar va subtitr vaqtlari).
Ishlatish: python ovozla.py <dars papkasi> [sahna_id ...]  (id berilsa, faqat o'sha sahnalar qayta yasaladi)
Talab: pip install edge-tts
"""
import asyncio, json, re, sys, os
import edge_tts

OVOZ = "uz-UZ-MadinaNeural"

def tozala(matn):
    belgilar, chiqish = {}, []
    for m in re.finditer(r"\{(\d+)\}|[^{]+|\{", matn):
        if m.group(1):
            belgilar[int(m.group(1))] = len("".join(chiqish))
        else:
            chiqish.append(m.group(0))
    return "".join(chiqish), belgilar

async def sahna(s, papka, tezlik):
    toza, belgilar = tozala(s["matn"])
    c = edge_tts.Communicate(toza, OVOZ, rate=tezlik, boundary="WordBoundary")
    audio, sozlar, qidir = bytearray(), [], 0
    async for ch in c.stream():
        if ch["type"] == "audio":
            audio += ch["data"]
        elif ch["type"] == "WordBoundary":
            t = ch["offset"] / 1e7
            joy = toza.find(ch["text"], qidir)
            if joy < 0: joy = qidir
            sozlar.append((t, joy, joy + len(ch["text"]), (ch["offset"] + ch["duration"]) / 1e7))
            qidir = joy + len(ch["text"])
    with open(os.path.join(papka, "ovoz", f"{s['id']}.mp3"), "wb") as f:
        f.write(audio)
    def vaqt_belgi(pos):
        for t, a, b, _ in sozlar:
            if a >= pos: return round(t - 0.15, 2)
        return round(sozlar[-1][0], 2) if sozlar else 0
    marks = {str(k): max(0, vaqt_belgi(v)) for k, v in sorted(belgilar.items())}
    gaplar = []
    for m in re.finditer(r"[^.!?]+[.!?]+[»\"]?\s*|[^.!?]+$", toza):
        g = m.group(0).strip()
        if not g: continue
        t = next((w[0] for w in sozlar if w[1] >= m.start()), None)
        if t is not None: gaplar.append([round(t, 2), g])
    davom = round(sozlar[-1][3] + 0.4, 2) if sozlar else 1
    return s["id"], {"davom": davom, "belgilar": marks, "gaplar": gaplar}

async def main(papka, faqat, tezlik="-4%"):
    dars = json.load(open(os.path.join(papka, "dars.json"), encoding="utf-8"))
    os.makedirs(os.path.join(papka, "ovoz"), exist_ok=True)
    yol = os.path.join(papka, "vaqt.json")
    natija = json.load(open(yol, encoding="utf-8")) if (faqat and os.path.exists(yol)) else {}
    for s in dars["sahnalar"]:
        if faqat and s["id"] not in faqat: continue
        for _ in range(3):
            try:
                k, v = await sahna(s, papka, tezlik); natija[k] = v
                print(k, v["davom"], "s,", len(v["belgilar"]), "belgi", flush=True); break
            except Exception as e:
                print(s["id"], "xato:", e, flush=True); await asyncio.sleep(3)
    json.dump(natija, open(yol, "w", encoding="utf-8"), ensure_ascii=False, indent=1)

asyncio.run(main(sys.argv[1], set(sys.argv[2:])))
