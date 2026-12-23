import React from "react"
import {createRoot} from "react-dom/client"
import GlassFolder from "./ui/glass-folder-cards"
const items = [
 ["Яндекс","Tasklets в Arcanum · 2025","aurora", ["assets/img/tasklets/list.jpg", "assets/img/tasklets/runs.jpg", "assets/img/tasklets/execution.jpg"]],
 ["Северсталь","MES · 2024–2025","ember", ["assets/img/mes-case/01-shift.webp", "assets/img/mes-case/02-task.webp", "assets/img/mes-case/03-release.webp"]],
 ["Северсталь","AllForms · 2024–2025","verdant", ["assets/img/allforms/constructor.jpg", "assets/img/allforms/report.jpg", "assets/img/allforms/pass-web.jpg"]],
 ["Северсталь","Маркетплейс · 2024–2025","dusk", ["assets/img/market/cart.jpg", "assets/img/market/orders.jpg", "assets/img/market/after.jpg"]],
] as const
function Project({el,i}:{el:HTMLElement,i:number}){
 const [label,meta,art,images]=items[i]
 const [width,setWidth]=React.useState(el.clientWidth)
 React.useEffect(()=>{
  const ro=new ResizeObserver(()=>setWidth(el.clientWidth))
  ro.observe(el);return ()=>ro.disconnect()
 },[el])
 const files=images.map(image=>({name:meta,image}))
 return <GlassFolder preview label={label} meta={meta} files={files} art={art} tone={i===0?'light':'dark'} seed={[3,11,7,5][i]} width={width} appearDelay={i%2*130} action="none" />
}
document.querySelectorAll<HTMLElement>('.project .folder').forEach((el,i)=>{
 createRoot(el).render(<Project el={el} i={i}/>)
})
