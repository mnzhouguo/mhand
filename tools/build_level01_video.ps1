param(
  [string]$ProjectRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
)

$ErrorActionPreference = 'Stop'
$ffmpeg = (Get-Command ffmpeg).Source
$ffprobe = (Get-Command ffprobe).Source
$outDir = Join-Path $ProjectRoot 'esp32_servo_test\web\learn\assets\video\level-01'
$storyboard = Join-Path $outDir 'storyboard.png'
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

$sceneFile = Join-Path $ProjectRoot 'docs\course\level-01\video-scenes.json'
$scenes = Get-Content -Raw -Encoding UTF8 $sceneFile | ConvertFrom-Json

Add-Type -AssemblyName System.Speech
$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
$synth.SelectVoice('Microsoft Huihui Desktop')
$synth.Rate = 0
$synth.Volume = 100

Push-Location $outDir
try {
  $clips = @()
  for ($i = 0; $i -lt $scenes.Count; $i++) {
    $n = $i + 1
    $wav = "scene-$n.wav"
    $captionFile = "scene-$n-caption.txt"
    $clip = "scene-$n.mp4"
    [IO.File]::WriteAllText((Join-Path $outDir $captionFile), $scenes[$i].Caption, [Text.UTF8Encoding]::new($false))
    $synth.SetOutputToWaveFile((Join-Path $outDir $wav))
    $synth.Speak($scenes[$i].Speech)
    $synth.SetOutputToNull()
    $audioDuration = [double](& $ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 $wav)
    $duration = $audioDuration + 1.1
    $fadeOut = [Math]::Max(0.1, $duration - 0.45).ToString('0.000', [Globalization.CultureInfo]::InvariantCulture)
    $durationText = $duration.ToString('0.000', [Globalization.CultureInfo]::InvariantCulture)
    $crop = $scenes[$i].Crop
    $filter = "crop=$crop,scale=2000:1102,zoompan=z='min(zoom+0.00025,1.055)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1920x1080:fps=30,fade=t=in:st=0:d=0.35,fade=t=out:st=${fadeOut}:d=0.45,drawbox=x=110:y=825:w=1700:h=150:color=0x081424@0.72:t=fill,drawtext=fontfile='C\:/Windows/Fonts/msyh.ttc':textfile='$captionFile':fontcolor=white:fontsize=48:line_spacing=14:x=(w-text_w)/2:y=858"
    $audioFilter = "afade=t=in:st=0:d=0.2,afade=t=out:st=${fadeOut}:d=0.35"
    & $ffmpeg -y -loop 1 -i $storyboard -i $wav -t $durationText -vf $filter -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -c:a aac -b:a 160k -ar 48000 -af $audioFilter -shortest $clip | Out-Null
    if ($LASTEXITCODE -ne 0) { throw "ffmpeg failed for scene $n" }
    $clips += $clip
  }
  $concat = ($clips | ForEach-Object { "file '$_'" }) -join "`n"
  [IO.File]::WriteAllText((Join-Path $outDir 'concat.txt'), $concat, [Text.UTF8Encoding]::new($false))
  & $ffmpeg -y -f concat -safe 0 -i concat.txt -c copy 'level-01-intro.mp4' | Out-Null
  if ($LASTEXITCODE -ne 0) { throw 'ffmpeg concat failed' }
  & $ffmpeg -y -i 'level-01-intro.mp4' -vf "select=eq(n\,60)" -frames:v 1 'level-01-poster.jpg' | Out-Null
  if ($LASTEXITCODE -ne 0) { throw 'ffmpeg poster failed' }
}
finally {
  $synth.Dispose()
  Pop-Location
}
