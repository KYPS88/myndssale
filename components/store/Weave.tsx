"use client";

// ลายผ้าที่วาดด้วย canvas ต่อนวัตกรรม (จากไฟล์ Figma) — วาดเมื่อเลื่อนมาใกล้จอ และแคชไว้
import { useEffect, useRef } from "react";
import { INNOVATIONS } from "@/lib/innovations";

// A small, cached, woven swatch for each fabric. Folds are shaded in cloth coordinates.
const samples = new Map<string,HTMLCanvasElement>()
export function Weave({index,wide=false}:{index:number;wide?:boolean}) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(()=>{
    const target=ref.current
    if(!target) return
    const key=index+(wide?'w':'s')
    const draw=()=>{
      let canvas=samples.get(key)
      if(!canvas){
        canvas=document.createElement('canvas')
        const w=canvas.width=wide?1440:660, h=canvas.height=wide?760:700
        const ctx=canvas.getContext('2d')
        if(!ctx) return
        const img=ctx.createImageData(w,h), rgb=INNOVATIONS[index].tint
        const {sin,cos,exp,pow,max}=Math, angle=[.69,-.72,.9,-.39][index]
        const c=cos(angle),s=sin(angle), stride=wide?1.18:1
        let seed=173+index*2345
        for(let y=0,ptr=0;y<h;y++) for(let x=0;x<w;x++){
          const u=((x-w*.5)*c+(y-h*.5)*s)/h, v=((y-h*.5)*c-(x-w*.5)*s)/h
          const bend=v+.125*sin(3.6*u+index)+.055*sin(u*6.8+v*3+index)+.13*u*u
          const t=10.7*bend+index*1.4+.7*cos(5*bend+u*1.6)
          const ridge=sin(t+.36*sin(t)+.14*cos(2*t+u))
          const deep=exp(-6*(1+cos(t-.25)))
          const highlight=pow(max(0,ridge),4)
          const d=1+.32*ridge+.115*sin(t*1.96+.8)+.08*cos(5*u-3*v)-.48*deep
          const weft=(bend*820+17*cos(t)+2.7*sin(4*u))/stride
          const warp=(u*840+39*sin(bend*5+u*1.4)+5*cos(t))/stride
          seed=(1664525*seed+1013904223)>>>0
          const grain=seed/4294967296-.5
          const stitch=index===2?cos(warp)*sin(weft):sin(warp+1.38*sin(weft))*cos(weft*.5)+.3*sin(weft)
          const mesh=index===2?.58*pow(max(0,stitch),2):.22*pow(max(0,stitch),2)
          const surface=(.92+grain*.14+stitch*.13-mesh+.04*sin(warp*2))*max(.17,d-.18*u)
          const light=(highlight*(index===3?42:25)+7)*(1+grain*.65)-deep*7
          img.data[ptr++]=rgb[0]*surface+light;img.data[ptr++]=rgb[1]*surface+light;img.data[ptr++]=rgb[2]*surface+light;img.data[ptr++]=255
        }
        ctx.putImageData(img,0,0); samples.set(key,canvas)
      }
      target.width=canvas.width;target.height=canvas.height;target.getContext('2d')?.drawImage(canvas,0,0)
    }
    const observer = new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting)){observer.disconnect();draw()}},{rootMargin:'300px'})
    observer.observe(target); return ()=>observer.disconnect()
  },[index,wide])
  return <canvas aria-hidden="true" ref={ref} className="weave" />
}
