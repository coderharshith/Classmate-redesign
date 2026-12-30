$ErrorActionPreference = 'Stop'
$project = Split-Path -Parent $PSScriptRoot
Push-Location $project
try {
  ffmpeg -n -framerate 24 -i '.work/frames/f%04d.jpg' -i public/assets/score.mp3 -i public/assets/turn.mp3 -filter_complex "[2:a]asplit=4[a][b][c][d];[a]adelay=13000:all=1[a1];[b]adelay=21025:all=1[a2];[c]adelay=22300:all=1[a3];[d]adelay=24000:all=1[a4];[1:a][a1][a2][a3][a4]amix=inputs=5:duration=first:normalize=0:weights='0.9 0.22 0.3 0.36 0.33',alimiter=limit=0.94:level=false[mix]" -map 0:v -map "[mix]" -t 45 -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -threads 4 -crf 17 -preset veryfast -movflags +faststart -c:a aac -b:a 192k portfolio/Classmate-Artwork.mp4
  if ($LASTEXITCODE -ne 0) {throw "FFmpeg export failed"}
} finally {
  Pop-Location
}


