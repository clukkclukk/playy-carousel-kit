#!/usr/bin/env python3
"""FAY reel renderer: cuts library clips into a 1080x1920 reel with on-screen text and a music bed.

spec.json:
{
  "clips": ["nero-02", "nero-s03", ...],       # clip names from the library (without .mp4), in order
  "seg": 1.6,                                  # seconds per clip (0.8 to 3.0)
  "font": "sans" | "serif",                    # sans = Inter Bold, serif = Fraunces italic
  "hook": "POV: you booked the Lamborghini yacht",   # big text, shown from 0s
  "hook_secs": 2.6,
  "lines": [{"text": "Up to 12 guests", "at": 3.0, "dur": 1.8}],   # optional captions
  "end": {"title": "DM YACHT to book", "sub": "findayacht.com", "secs": 2.4},
  "music_start": 0.0                           # seconds into the track
}
usage: make_reel.py --spec spec.json --clips CLIPDIR --music track.mp3|none --out reel.mp4
"""
import argparse, json, os, subprocess, tempfile, textwrap

HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = {"sans": os.path.join(HERE, "fonts", "Inter-Bold.otf"),
         "serif": os.path.join(HERE, "fonts", "fraunces-latin-800-italic.woff")}
SUB = os.path.join(HERE, "fonts", "Inter-Medium.otf")

def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode:
        raise SystemExit("ffmpeg failed:\n" + r.stderr[-3000:])

def wrap(text, width):
    return "\n".join(textwrap.wrap(text, width=width)) or " "

def esc(p):
    return p.replace("\\", "/").replace(":", "\\:").replace("'", "\\'")

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--spec", required=True); ap.add_argument("--clips", required=True)
    ap.add_argument("--music", default="none"); ap.add_argument("--out", required=True)
    a = ap.parse_args()
    s = json.load(open(a.spec))
    seg = max(0.8, min(3.0, float(s.get("seg", 1.6))))
    end = s.get("end") or {}
    end_secs = float(end.get("secs", 2.4)) if end else 0
    tmp = tempfile.mkdtemp(dir=os.path.dirname(os.path.abspath(a.out)) or ".")
    # 1) trim and join clips
    parts = []
    for i, c in enumerate(s["clips"]):
        src = os.path.join(a.clips, c + ".mp4")
        if not os.path.exists(src):
            raise SystemExit("missing clip " + c)
        p = os.path.join(tmp, f"p{i:02d}.mp4")
        run(["ffmpeg", "-y", "-v", "error", "-i", src, "-t", f"{seg:.2f}", "-vf",
             "scale=1080:1920,setsar=1,fps=30", "-an", "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", p])
        parts.append(p)
    # end card background = last clip frozen and darkened
    if end:
        p = os.path.join(tmp, "end.mp4")
        run(["ffmpeg", "-y", "-v", "error", "-sseof", "-0.1", "-i", os.path.join(a.clips, s["clips"][-1] + ".mp4"),
             "-vf", "scale=1080:1920,setsar=1,fps=30,boxblur=18:2,eq=brightness=-0.28",
             "-frames:v", "1", os.path.join(tmp, "end.png")])
        run(["ffmpeg", "-y", "-v", "error", "-loop", "1", "-i", os.path.join(tmp, "end.png"), "-t", f"{end_secs:.2f}",
             "-vf", "fps=30,format=yuv420p", "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", p])
        parts.append(p)
    lst = os.path.join(tmp, "list.txt")
    open(lst, "w").write("".join(f"file '{p}'\n" for p in parts))
    joined = os.path.join(tmp, "joined.mp4")
    run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", joined])
    total = seg * len(s["clips"]) + end_secs
    body_end = seg * len(s["clips"])
    # 2) text overlays
    font = FONTS.get(s.get("font", "sans"), FONTS["sans"])
    filters = []
    def text(txt, at, dur, size, y, f=font, width=16, box=True):
        # one drawtext per line so every line is centred (TikTok style stacked labels)
        lines = textwrap.wrap(txt, width=width) or [" "]
        if len(lines) > 1 and len(lines[-1]) < 6:          # avoid a lonely last word
            lines = textwrap.wrap(txt, width=width + 4) or lines
        step = int(size * 1.32)
        for k, ln in enumerate(lines):
            tf = os.path.join(tmp, f"t{len(filters)}.txt")
            open(tf, "w").write(ln)
            opts = [f"fontfile='{esc(f)}'", f"textfile='{esc(tf)}'", "fontcolor=white", f"fontsize={size}",
                    "x=(w-text_w)/2", f"y={y}+{k*step}", f"enable='between(t,{at:.2f},{at+dur:.2f})'",
                    "shadowcolor=black@0.6", "shadowx=0", "shadowy=4"]
            if box:
                opts += ["box=1", "boxcolor=black@0.42", "boxborderw=18"]
            filters.append("drawtext=" + ":".join(opts))
    hook = s.get("hook")
    if hook:
        text(hook, 0, float(s.get("hook_secs", 2.6)), 80, "h*0.22", width=18)
    for ln in s.get("lines", []):
        text(ln["text"], float(ln["at"]), float(ln.get("dur", 1.8)), 66, "h*0.30", width=20)
    if end:
        text(end.get("title", ""), body_end, end_secs, 92, "h*0.36", width=14, box=False)
        if end.get("sub"):
            text(end["sub"], body_end + 0.3, end_secs - 0.3, 50, "h*0.36+300", f=SUB, width=34, box=False)
    vf = ",".join(filters) if filters else "null"
    # 3) music
    cmd = ["ffmpeg", "-y", "-v", "error", "-i", joined]
    if a.music and a.music != "none" and os.path.exists(a.music):
        ms = float(s.get("music_start", 0))
        cmd += ["-ss", f"{ms:.2f}", "-i", a.music, "-filter_complex",
                f"[0:v]{vf}[v];[1:a]atrim=0:{total:.2f},asetpts=PTS-STARTPTS,afade=t=in:d=0.05,afade=t=out:st={max(0,total-0.8):.2f}:d=0.8,volume=0.9[a]",
                "-map", "[v]", "-map", "[a]", "-c:a", "aac", "-b:a", "160k"]
    else:
        cmd += ["-vf", vf, "-an"]
    cmd += ["-t", f"{total:.2f}", "-c:v", "libx264", "-preset", "veryfast", "-crf", "21", "-pix_fmt", "yuv420p",
            "-movflags", "+faststart", a.out]
    run(cmd)
    print(json.dumps({"out": a.out, "seconds": round(total, 2), "clips": len(s["clips"])}))

if __name__ == "__main__":
    main()
