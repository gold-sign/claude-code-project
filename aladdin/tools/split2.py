import numpy as np
from PIL import Image
from scipy import ndimage as ndi
out=np.asarray(Image.open('raw/sheetB2.png')).copy()
names='genie,princess,aladdin_scared,lamp'.split(',')
mask=ndi.binary_dilation(out[...,3]>40,iterations=6)
lab,n=ndi.label(mask)
objs=[]
for i,sl in enumerate(ndi.find_objects(lab)):
    if (lab[sl]==i+1).sum()>4000: objs.append((sl[1].start,sl,i+1))
objs.sort(); print(len(objs))
for (x,sl,i),name in zip(objs,names):
    crop=out[sl].copy(); crop[...,3]=np.where(lab[sl]==i,crop[...,3],0)
    Image.fromarray(crop).save(f'sprites/{name}.png'); print(name,crop.shape)
