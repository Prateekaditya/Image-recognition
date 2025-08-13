"use client";

import { useEffect, useRef } from "react";
import * as cocoSsd from "@tensorflow-models/coco-ssd";
import "@tensorflow/tfjs";
import Link from "next/link";

export default function Home() {
  const videoRef = useRef(null);
  const canvasRef =useRef(null);
  const detectFrame = (video, model) => {
    model.detect(video).then((predictions) => {
      renderPredictions(predictions)
      requestAnimationFrame(() => {
        detectFrame(video, model);
      });
    });
  };
  const renderPredictions= (pred)=>{
    const ctx= canvasRef.current.getContext("2d")
    ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height)
    const font ="16px sans-serif";
    ctx.font=font;
    ctx.textBaseline="top"
    pred.forEach((predictions)=>{
      const [x,y,width,height]=predictions.bbox

      ctx.strokeStyle="#55AD9B"
      ctx.lineWidth=4;
      ctx.strokeRect(x,y,width,height)

      ctx.fillStyle ="#55AD9B"
      const textWidth=ctx.measureText(predictions.class).width;
      ctx.fillRect (x,y,textWidth+4,parseInt(font,10)+4)  

      ctx.fillStyle ="#000000"
      ctx.fillText(predictions.class,x,y)
    })
  }

  const runDetection = () => {
    const doesExist = navigator.mediaDevices.getUserMedia({video: true}) instanceof Promise;
    if (!doesExist) {
      return alert('camera not found');
    }

    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      const webCameraPromise = navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {facingMode: "user"}
      }).then((stream) => {
        videoRef.current.srcObject = stream;
        return new Promise((resolve, reject) => {
          videoRef.current.onloadedmetadata = () => {
            videoRef.current.play();
            resolve();
          };
        });
      });

      const modelPromise = cocoSsd.load();
      
      Promise.all([modelPromise, webCameraPromise]).then((values) => {
        detectFrame(videoRef.current, values[0]);
      });
    }
  };

  useEffect(() => {
    runDetection();
  }, []);

  return (
    <div className="relative h-screen flex justify-center items-center  bg-[#55AD9B]">
      <h1 className="absolute top-10 text-5xl text-[#FFFBDE] font-bold bg-[#096B68] border-b-2 rounded-b-2xl px-2 py-3">Object Detection</h1>
      <div className="absolute right-20 top-30 " >
        <button className="bg-[#096B68] py-4 px-3 rounded-2xl border-2 text-[#FFFBDE] transition-all duration-300 ease-in-out hover:scale-105"><Link href="/image">Classification</Link></button>
      </div>
      <video className="absolute mt-10  top-1/2 left-1/2  -translate-x-1/2 -translate-y-1/2 border-dashed border-5 rounded-2xl border-[#D8EFD3]" height={350} width={500} autoPlay ref={videoRef}/>
      <canvas className="absolute  top-1/2 left-1/2  -translate-x-1/2 -translate-y-1/2" height={350} width={500} ref={canvasRef}/>
    </div>
  );
}