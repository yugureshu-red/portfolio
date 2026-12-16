import React from "react"
import {createRoot} from "react-dom/client"
import GlassFolder,{type ArtPreset} from "./ui/glass-folder-cards"
const items = [
 ["Tasklets","Яндекс · 2025","aurora","role solution results","Моя роль|Решение|Итог"],
 ["MES","Северсталь · 2024–25","ember","role research desktop","Моя роль|Интервью|Макеты"],
 ["AllForms","Северсталь · 2024–25","verdant","research solution results","Интервью|Решение|Итог"],
 ["Маркетплейс","Северсталь · 2024–25","dusk","research solution results","Интервью|Решение|Итог"]
]
function Project({el,i,url,image}:{el:HTMLElement,i:number,url:string,image:string}){
 const [label,meta,art,ids,titles]=items[i]
 const [width,setWidth]=React.useState(el.clientWidth)
 const [status,setStatus]=React.useState('')
 React.useEffect(()=>{
  const ro=new ResizeObserver(()=>setWidth(el.clientWidth))
  ro.observe(el);return ()=>ro.disconnect()
 },[el])
 const files=ids.split(' ').map((id,j)=>({name:titles.split('|')[j],href:url+'#'+id,image:j===1?image:undefined,art:j===2?art as ArtPreset:undefined}))
 async function copy(){
   const link=new URL(url,location.href).href
   try {await navigator.clipboard.writeText(link);setStatus("Ссылка скопирована");setTimeout(()=>setStatus(''),2400)}
   catch{window.prompt("Скопируйте ссылку",link)}
 }
 return <><GlassFolder label={label} meta={meta} files={files} art={art as ArtPreset} tone={i===0?'light':'dark'} seed={[3,11,7,5][i]} width={width} appearDelay={i%2*130} action="more" menu={[{label:'Читать кейс',onSelect:()=>location.assign(url)},{label:'Копировать ссылку',onSelect:copy}]} /><span role="status">{status}</span></>
}
document.querySelectorAll<HTMLElement>('.project .folder').forEach((el,i)=>{
 const url=el.querySelector('a')!.getAttribute('href')!, image=el.querySelector('img')!.getAttribute('src')!
 createRoot(el).render(<Project el={el} i={i} url={url} image={image}/>)
})
