# Boone Video Editor — Remotion demo

Dongeng anak vertikal 1080×1920 (60 detik) "Kiki Kancil dan Bintang Kecil"
dengan Remotion: animasi flat 2D digambar dari kode,
caption karaoke, dan musik yang digenerate dari kode. Repo ini juga dipakai
untuk benchmark render di GitHub Actions.

## Render lokal

```bash
npm ci
python3 scripts/generate-music.py
npm run render        # -> out/boone-video-editor-demo.mp4
npm run studio        # preview interaktif
```

## Render di GitHub Actions

Workflow `.github/workflows/render-video.yml`:

- Jalan otomatis saat `src/`, `scripts/`, atau `public/` berubah,
  atau manual lewat tab **Actions → Render video → Run workflow**.
- MP4 hasil render diunduh dari **Artifacts** pada run tersebut.
  File video tidak di-commit ke repo.

Workflow: script → assets → editing → animation → captions → audio →
render, dengan preview sebelum export final.
