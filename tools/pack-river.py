# The only visual inputs are Chrome screencast frames. Preserve the browser's presentation timestamps.
import os,sys,subprocess,json,hashlib
from pathlib import Path
root=Path(__file__).resolve().parent
test='--test' in sys.argv
base=root/('qa' if test else 'live')
folder=base/os.getenv('RUN_ID','capture')
ff='ffmpeg'
log=json.loads((folder/'capture.json').read_text('utf-8'))
assert log['passed'] and log['live']!=test
out=base/'live-river.mp4' if not test else base/'localproof.mp4'
segments=[]
fps=30
proc=subprocess.Popen([str(ff),'-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',str(fps),'-vcodec','mjpeg','-i','-','-vf','scale=540:1168:in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p,setsar=1','-an','-threads','5','-c:v','libx264','-preset','veryfast','-crf','20','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart',str(out)],stdin=subprocess.PIPE)
n=0
for ch in log['chapters']:
    frames=ch['frames']
    assert len(frames)>10
    start=frames[0][1]
    elapsed=frames[-1][1]-start
    i=0
    segments.append(dict(name=ch['title'],start=round(n/fps,2),duration=round(elapsed,2),screen_frames=len(frames)))
    cursor=None
    for tick in range(round(elapsed*fps)+1):
        t=start+tick/fps
        while i<len(frames)-1 and frames[i+1][1]<=t:i+=1
        if i!=cursor:
            cursor=i
            data=(folder/(str(frames[i][0])+'.jpg')).read_bytes()
        proc.stdin.write(data);n+=1
    print(segments[-1],flush=True)
proc.stdin.close()
assert proc.wait()==0
result=dict(frames=n,bytes=out.stat().st_size,seconds=n/fps,chapters=segments,sha256=hashlib.sha256(out.read_bytes()).hexdigest())
(base/'chapters.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
print(n,out.stat().st_size)

