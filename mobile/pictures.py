import base64, glob, io
from PIL import Image
for name in sorted(glob.glob('phone/*.png')):
    picture = Image.open(name).convert('RGB')
    picture.thumbnail((300, 700))
    out = io.BytesIO()
    picture.save(out, 'JPEG', quality=62)
    text = base64.b64encode(out.getvalue()).decode()
    print('PICTURE', name)
    for i in range(0, len(text), 900):
        print(text[i:i + 900])
    print('END')
