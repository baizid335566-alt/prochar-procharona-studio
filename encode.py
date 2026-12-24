import os, subprocess, base64, json
W=os.path.expanduser('~/workspace')
OUT=os.path.join(W,'prochar-github-site'); DEM=os.path.join(OUT,'demos'); TMP='/tmp/prev'
os.makedirs(DEM,exist_ok=True); os.makedirs(TMP,exist_ok=True)
V='user/media_library/video/'; I='user/media_library/image/'
items=[
 # id, cat, title, service, type, path
 ('miking1','miking','মাইকিং ডেমো ১','miking','audio','user/files/upload-8f4f03f5.mp3'),
 ('miking2','miking','মাইকিং ডেমো ২','miking','audio','user/files/upload-31681c68.mp3'),
 ('miking3','miking','মাইকিং ডেমো ৩','miking','audio','user/files/upload-c33cfb35.mp3'),
 ('miking4','miking','মাইকিং ডেমো ৪','miking','audio','user/files/upload-bf0de6f9.mp3'),
 ('miking5','miking','মাইকিং ডেমো ৫','miking','audio','user/files/upload-01e41e95.mp3'),
 ('motion1','motion','মোশন গ্রাফিক্স ডেমো ১','motion','video',V+'2f/2f3b0e919a92a6f8c06d6315b67cd28c7bfc650e9a7a32f8fc3db169ac74755c.mp4'),
 ('motion2','motion','মোশন গ্রাফিক্স ডেমো ২','motion','video',V+'11/113757b286c77b80bb2f5266c8db04f5c397d707946d9e02b79aa4f67a4002b8.mp4'),
 ('motion3','motion','মোশন গ্রাফিক্স ডেমো ৩','motion','video',V+'1d/1dcd21f697665fafca42103d01da75fa07ebbf6c9b74166fb7ebc73c501d21b4.mp4'),
 ('motion4','motion','মোশন গ্রাফিক্স ডেমো ৪','motion','video',V+'eb/eb107ebc149c23e9e418ae21a0c797a76a465466bad551105ee3161f03a1942d.mp4'),
 ('motion5','motion','মোশন গ্রাফিক্স ডেমো ৫','motion','video',V+'d5/d54281bce3616495fc99930d951e5eb33b79bc7e43aa553b92d54a1a31520aec.mp4'),
 ('motion6','motion','মোশন গ্রাফিক্স ডেমো ৬','motion','video',V+'19/19900ade537d719779bbefddd57a4a147589338b9d3c81f4a6af9d88fdf8489b.mp4'),
 ('motion7','motion','ডকুমেন্টারি স্টাইল প্রচারণা','motion','video',V+'b0/b05120c7d222e4d35c15ddd4a9e71acbded2871685873db3bdd2a9e9a6f47b00.mp4'),
 ('vsong1','vsong','ভিডিও গান ডেমো ১','vsong','video',V+'ad/ad139811d3431d3ad3565aab3dc930858e9fc5d5b78e22c51d6df08357ee0327.mp4'),
 ('vsong2','vsong','ভিডিও গান ডেমো ২','vsong','video',V+'00/009958dcfe5016b8c89237b828e75afe7e04bde4ea76eb7748e7ff7adcbba27c.mp4'),
 ('vsong3','vsong','ভিডিও গান ডেমো ৩','vsong','video',V+'8b/8b3fc4e369a30931718c533cf5fb6ee38b80434c197df29ed1e81e0acf784310.mp4'),
 ('vsong4','vsong','ভিডিও গান ডেমো ৪','vsong','video',V+'59/59d01d1be84cd63203ada6c741e7e6c19ecfe4265dd2f52c98cff6a606d915b4.mp4'),
 ('vsong5','vsong','ভিডিও গান ডেমো ৫','vsong','video',V+'04/046b3d8e1187ba9a17e6a19eae739c00d7243dbf8a8131fc018836a0ba11c0d4.mp4'),
 ('photo1','photo','ছবি দিয়ে বিজ্ঞাপন ডেমো ১','photo','video',V+'b7/b710cc6ccda31ee71e4125c2c9ddef15fb96b581378f1261660396d3270d5646.mp4'),
 ('photo2','photo','ছবি দিয়ে বিজ্ঞাপন ডেমো ২','photo','video',V+'7b/7bbeb50de94f942a996bc024d2ce0308a16f05a703983576def8a6e59514abc9.mp4'),
 ('photo3','photo','ছবি দিয়ে বিজ্ঞাপন ডেমো ৩','photo','video',V+'ba/ba3f32adac85549dbd3e1a3f3804cf43387943c2b024605a920e196f5fd81734.mp4'),
]
posters=[
 I+'c4/c4c3dc21c98d751d1ab4987a3d88c798053d95001f3e022c2907eb0475001332.jpg',
 I+'93/9347de2afcae671e5af0aba7ff4ee0c0a85556bb7657ebb9db21c71505e92066.jpg',
 I+'5f/5f95b1008627c65ccbb728a0adfbed2904ceab27d63aabdc03c444c37d4ec699.jpg',
 I+'d6/d6c6f99e493c04201d8a334ccb568ac5bdfc56e5002efff5dbff1a2f509d9bbe.jpg',
 I+'e9/e9ea2a63050ff32bd12dee291793c78c101b0e822d594cbd03268ec10d63c7c8.jpg',
 I+'19/190e80d2dfe9c68f477db3f4f0bfedd9f9093c8c1cd456076442fd62264f5aa9.jpg',
 I+'d6/d615a50d961676c7960fb87852cb57ff20dbffb47cd06cba22318175d9b8a425.jpg',
 I+'72/72d87ce0c968234199779293764934d7eb2f0231a98df016211b36accdf01a81.jpg',
]
for i,p in enumerate(posters,1):
    items.append((f'poster{i}','poster',f'পোস্টার ডিজাইন ডেমো {i}','poster','image',p))

def run(cmd): subprocess.run(cmd,check=True,capture_output=True)
meta=[]
for id_,cat,title,svc,typ,rel in items:
    src=os.path.join(W,rel)
    if not os.path.exists(src): print('MISSING',rel); continue
    if typ=='video':
        out=f'{TMP}/{id_}.mp4'; th=f'{TMP}/{id_}.jpg'
        # start at 5s to skip blank intro, 40s preview
        run(['ffmpeg','-y','-ss','5','-t','40','-i',src,'-vf',"scale='min(360,iw)':-2",'-c:v','libx264','-preset','veryfast','-crf','30','-maxrate','320k','-bufsize','640k','-c:a','aac','-b:a','56k','-movflags','+faststart',out])
        run(['ffmpeg','-y','-ss','6','-i',src,'-frames:v','1','-vf',"scale='min(360,iw)':-2",'-q:v','6',th])
        mime='video/mp4'
    elif typ=='audio':
        out=f'{TMP}/{id_}.mp3'; th=None
        run(['ffmpeg','-y','-t','60','-i',src,'-codec:a','libmp3lame','-b:a','64k',out])
        mime='audio/mpeg'
    else:
        out=f'{TMP}/{id_}.jpg'; th=out
        run(['ffmpeg','-y','-i',src,'-vf',"scale='min(720,iw)':-2",'-q:v','6',out])
        mime='image/jpeg'
    data=open(out,'rb').read()
    b64=base64.b64encode(data).decode()
    with open(f'{DEM}/{id_}.js','w') as f:
        f.write(f'window.__demo&&window.__demo("{id_}","data:{mime};base64,{b64}");')
    thumb=''
    if th and os.path.exists(th):
        thumb='data:image/jpeg;base64,'+base64.b64encode(open(th,'rb').read()).decode()
    meta.append(dict(id=id_,cat=cat,title=title,svc=svc,type=typ,thumb=thumb))
    print(id_,len(data)//1024,'KB')
json.dump(meta,open(f'{OUT}/meta.json','w'),ensure_ascii=False)
print('total meta',len(meta))
