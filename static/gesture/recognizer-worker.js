// 使用经典 worker，以便本地 WASM 加载器能在独立线程调用 importScripts。
let recognizer;
self.onmessage=async({data})=>{
  try{
    if(data.base){
      const {FilesetResolver,GestureRecognizer}=await import(data.base+'vision_bundle.mjs');
      const files=await FilesetResolver.forVisionTasks(data.base+'wasm');
      recognizer=await GestureRecognizer.createFromOptions(files,{
        baseOptions:{modelAssetPath:data.base+'gesture_recognizer.task'},
        runningMode:'VIDEO',numHands:1
      });
      self.postMessage({ready:true});
    }else{
      const {gestures}=recognizer.recognizeForVideo(data.frame,data.time);
      self.postMessage({gestures});
    }
  }catch(error){
    self.postMessage({error:String(error)});
  }finally{
    data.frame?.close();
  }
};
