"""
Yeni oyun üçün sayt materiallarını avtomatik hazırlayır.

İstifadə:
    python yeni_oyun.py <oyun-id> <treyler.mp4> [qisa_video_9x16.mp4]

Nümunə:
    python yeni_oyun.py qaranliq-meshe "C:\\Users\\Asus\\Desktop\\treyler.mp4"

Nə edir:
  games/<oyun-id>/ qovluğunu yaradır və içinə bunları qoyur:
    cover.jpg        – kartda görünən əsas şəkil (treylerin ortasından)
    shots/01..09.jpg – ekran şəkilləri (treylerdən bərabər aralıqla)
    preview.mp4      – kartda və fonda oynayan 8 saniyəlik səssiz video
    trailer.mp4      – sayt üçün kiçildilmiş treyler (720p)
    short.mp4        – (istəyə görə) şaquli qısa video
  Sonda games.js faylına əlavə etmək üçün hazır bloku ekrana çıxarır.

Lazım olan: Python 3 və ffmpeg (pip install imageio-ffmpeg).
"""
import os
import subprocess
import sys


def ffmpeg_path():
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except ImportError:
        return "ffmpeg"


def run(args):
    subprocess.run(args, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def duration(ff, src):
    p = subprocess.run([ff, "-hide_banner", "-i", src], capture_output=True, text=True)
    for line in p.stderr.splitlines():
        line = line.strip()
        if line.startswith("Duration:"):
            h, m, s = line.split(",")[0].split()[1].split(":")
            return int(h) * 3600 + int(m) * 60 + float(s)
    raise SystemExit("Videonun uzunluğu oxunmadı: " + src)


def main():
    try:
        sys.stdout.reconfigure(encoding="utf-8")  # Windows konsolunda Azərbaycan hərfləri üçün
    except Exception:
        pass
    if len(sys.argv) < 3:
        print(__doc__)
        sys.exit(1)
    gid, trailer = sys.argv[1], sys.argv[2]
    short = sys.argv[3] if len(sys.argv) > 3 else ""
    if not gid.replace("-", "").isalnum() or gid.lower() != gid:
        raise SystemExit("oyun-id yalnız kiçik ingilis hərfləri, rəqəm və '-' ola bilər (məs: qaranliq-meshe)")
    if not os.path.isfile(trailer):
        raise SystemExit("Treyler tapılmadı: " + trailer)

    ff = ffmpeg_path()
    root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "games", gid)
    os.makedirs(os.path.join(root, "shots"), exist_ok=True)
    dur = duration(ff, trailer)
    print(f"Treyler: {dur:.1f} san. Hazırlanır: {root}")

    # ekran şəkilləri: videonun 8%-dən 92%-nə qədər bərabər aralıqla 9 kadr
    for i in range(9):
        t = dur * (0.08 + 0.84 * i / 8)
        run([ff, "-y", "-ss", f"{t:.2f}", "-i", trailer, "-frames:v", "1",
             "-vf", "scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720", "-q:v", "3",
             os.path.join(root, "shots", f"{i + 1:02d}.jpg")])
    # örtük şəkli
    run([ff, "-y", "-ss", f"{dur * 0.6:.2f}", "-i", trailer, "-frames:v", "1",
         "-vf", "scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720", "-q:v", "2",
         os.path.join(root, "cover.jpg")])
    # 8 saniyəlik səssiz önizləmə
    start = max(0.0, dur * 0.35)
    run([ff, "-y", "-ss", f"{start:.2f}", "-t", "8", "-i", trailer, "-an",
         "-vf", "scale=960:540:force_original_aspect_ratio=increase,crop=960:540,fps=30",
         "-c:v", "libx264", "-preset", "slow", "-crf", "29", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
         os.path.join(root, "preview.mp4")])
    # sayt üçün treyler
    run([ff, "-y", "-i", trailer, "-vf", "scale=-2:720", "-c:v", "libx264", "-preset", "slow", "-crf", "27",
         "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-c:a", "aac", "-b:a", "96k",
         os.path.join(root, "trailer.mp4")])
    if short:
        run([ff, "-y", "-i", short, "-vf", "scale=540:-2", "-c:v", "libx264", "-preset", "slow", "-crf", "28",
             "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-c:a", "aac", "-b:a", "96k",
             os.path.join(root, "short.mp4")])

    shots = ",\n".join(f'        "games/{gid}/shots/{i + 1:02d}.jpg"' for i in range(9))
    print(f"""
Hazırdır. Aşağıdakı bloku assets/js/games.js faylında son oyundan sonra (vergüllə) əlavə edin
və mətnləri öz oyununuza görə dəyişin:

  {{
    id: "{gid}",
    status: "released",
    title: {{ az: "OYUNUN ADI", en: "GAME TITLE", ru: "НАЗВАНИЕ" }},
    tagline: {{ az: "Bir cümləlik şüar", en: "One-line tagline" }},
    short: {{ az: "Kartda görünən qısa təsvir", en: "Short card description" }},
    description: {{ az: ["Birinci abzas", "İkinci abzas"], en: ["First paragraph"] }},
    features: {{ az: ["Xüsusiyyət 1", "Xüsusiyyət 2"], en: ["Feature 1"] }},
    genres: {{ az: ["Janr"], en: ["Genre"] }},
    platforms: ["windows"],
    languages: "AZ · EN",
    engine: "Unreal Engine 5",
    release: "2027",
    version: "1.0",
    size: "1 GB",
    price: 0,
    currency: "USD",
    buyUrl: "",
    downloadUrl: "",
    media: {{
      cover: "games/{gid}/cover.jpg",
      preview: "games/{gid}/preview.mp4",
      trailer: "games/{gid}/trailer.mp4",
      short: "{f'games/{gid}/short.mp4' if short else ''}",
      screenshots: [
{shots}
      ]
    }}
  }}
""")


if __name__ == "__main__":
    main()
