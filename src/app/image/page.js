"use client";
import "@tensorflow/tfjs"
import * as mobilenet from "@tensorflow-models/mobilenet"
import { useState } from "react";
import Link from "next/link";

export default function Page(){
    const [imageUrl,setImageUrl] =useState(null);
    const [loading,setLoading] =useState(false);
    const [pred ,setPred]=useState(null);
    const handleImageUpload = (e)=>{
        const file = e.target.files[0];
        if(file){
            const image=URL.createObjectURL(file);
            setImageUrl(image);
        }
    }
    const handleClassify = async()=>{
        try{
            setLoading(true);
            const imgElement= document.querySelector("#uploaded-image")
            const model =await mobilenet.load();
            const prediction =  await model.classify(imgElement);
            setPred(prediction)
        }
        catch(e){
            console.log("error in classify");
        }
        finally{
            setLoading(false);
        }
    }
    return(
        <div className="h-screen flex flex-col gap-2 justify-center items-center text-[#FFFBDE] bg-[#55AD9B]">
            <h1 className="absolute top-5  text-5xl text-[#FFFBDE] font-bold bg-[#096B68] border-b-2 rounded-b-2xl px-2 py-3">Image Classification</h1>
            <Link className="bg-[#096B68] py-4 px-3 rounded-2xl border-2 transition-all duration-200 ease-in hover:scale-105 absolute top-10 left-10 " href="/">Go Back</Link>
            
            <label className="mt-20">
                <span className="border-dotted  border-4 px-5 bg-[#096B68] py-3 rounded-2xl">Upload Here</span>
            <input type="file" accept="image/*" hidden onChange={handleImageUpload}/>
            </label>
            {imageUrl && <>
                <img id="uploaded-image" className="w-[250px] h-[300px] mt-4 rounded-2xl" src={imageUrl} alt={imageUrl} />
                <button onClick={handleClassify} className="px-5 py-4 rounded-3xl bg-[#096B68] border-2 ">{loading? "Loading....." : "Classify"}</button>
            </>}
            <div className="bg-[#096B68] px-10 py-3">
            {pred?.map((prediction,index)=>{
                    return <div className="flex gap-4 "  key={index}>
                        <span>-</span>
                        <div>{prediction.className}</div>
                        <div>{(prediction.probability*100).toFixed(2)}%</div>
                    </div>
                })
                
            }</div>
        </div>
    )
}