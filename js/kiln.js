// 在工作线程预画各朝代纹理，拖动时只需渐混两幅位图。
importScripts('../data/collection.js','geometry.js','art.js','materials.js');
self.onmessage=({data})=>{
  for(const i of data) {
    const disc=ZY.material(i).transferToImageBitmap();
    const leaf=ZY.leaf(i).transferToImageBitmap();
    self.postMessage({i,disc,leaf},[disc,leaf]);
  }
};
