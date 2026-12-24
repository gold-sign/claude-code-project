import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
def key(path):
    im=np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
    r,g,b=im[...,0],im[...,1],im[...,2]
    d=g-np.maximum(r,b)           # greenness
    a=np.clip((70-d)/50,0,1)      # d>=70 -> 0 ; d<=20 -> 1
    # despill
    g2=np.where(d>0, np.maximum(r,b)+d*a*0.2, g)
    out=np.dstack([r,g2,b,a*255]).astype(np.uint8)
    return out
def split(out,names,prefix,minarea=4000):
    mask=out[...,3]>40
    mask=ndi.binary_dilation(mask,iterations=6)
    lab,n=ndi.label(mask)
    objs=[]
    for i,sl in enumerate(ndi.find_objects(lab)):
        area=(lab[sl]==i+1).sum()
        if area>minarea: objs.append((sl[1].start,sl,i+1))
    objs.sort()
    print(len(objs),'objects')
    for (x,sl,i),name in zip(objs,names):
        crop=out[sl].copy()
        m=ndi.binary_dilation(lab[sl]==i,iterations=2)
        crop[...,3]=np.where(m,crop[...,3],0)
        im=Image.fromarray(crop)
        im.save(f'{prefix}/{name}.png'); print(name,im.size)
import os
os.makedirs('sprites',exist_ok=True)
split(key(sys.argv[1]),sys.argv[2].split(','),'sprites')
