console.log("BEDAZZLING V3 ready");
const $ = id => document.getElementById(id);
const photoUpload=$("photoUpload"), addPhotoBtn=$("addPhotoBtn"), uploadedPhoto=$("uploadedPhoto");
const photoPlaceholder=$("photoPlaceholder"), photoCanvas=$("photoCanvas"), stickerLayer=$("stickerLayer");
const undoBtn=$("undoBtn"), deleteBtn=$("deleteBtn"), downloadBtn=$("downloadBtn"), intensity=$("intensity");
const colorPreviewGem=$("colorPreviewGem"), stickersTab=$("stickersTab"), colorsTab=$("colorsTab");
const stickerGrid=$("stickerGrid"), stickerPanel=$("stickerPanel"), colorPanel=$("colorPanel");
const shapes=["round","star","heart","bow","drop","diamond"];
const colors=["silver","gold","pink","orange","yellow","green","blue","black","white","purple"];
const previewColors=colors;
let selectedSticker=null, selectedColor="silver", currentIntensity=100, history=[], restoring=false;
const MAX_HISTORY=60;
const asset=(shape,color)=>`assets/rhinestones/${shape}-${color}.png`;
function filterFor(color, amount=100){
  // Each sticker already uses its own true-color transparent PNG.
  // Intensity therefore changes saturation only; it does not hue-shift the gem.
  return `saturate(${Math.max(0, amount/100)})`;
}
function makeLibrary(){
  stickerGrid.innerHTML="";
  shapes.forEach(shape=>previewColors.forEach(color=>{
    const b=document.createElement("button"); b.type="button"; b.className="sticker-item";
    b.setAttribute("aria-label",`${color} ${shape} rhinestone`);
    const img=document.createElement("img"); img.className="sticker-preview"; img.src=asset(shape,color); img.alt="";
    b.append(img); b.addEventListener("click",()=>createSticker(shape,color)); stickerGrid.append(b);
  }));
}
function snapshot(){
  return {stickers:[...stickerLayer.querySelectorAll(".placed-sticker")].map(s=>({
    id:s.dataset.id,shape:s.dataset.shape,color:s.dataset.color,size:s.dataset.size,angle:s.dataset.angle,
    intensity:s.dataset.intensity,left:s.style.left,top:s.style.top,z:s.style.zIndex
  })),selectedId:selectedSticker?.dataset.id||null,selectedColor,currentIntensity};
}
function saveHistory(){if(!restoring){history.push(snapshot());if(history.length>MAX_HISTORY)history.shift();}}
function updatePreview(){
  if(!colorPreviewGem)return;
  colorPreviewGem.src=asset("heart",selectedColor);
  colorPreviewGem.style.filter=filterFor(selectedColor,currentIntensity);
}
function updateSticker(s){
  s.src=asset(s.dataset.shape,s.dataset.color);
  s.style.filter=filterFor(s.dataset.color,Number(s.dataset.intensity||100));
  const size=Number(s.dataset.size||70), angle=Number(s.dataset.angle||0);
  s.style.width=`${size}px`;s.style.height=`${size}px`;
  s.style.transform=`translate(-50%,-50%) rotate(${angle}deg)`;
}
function selectSticker(s){
  if(selectedSticker)selectedSticker.classList.remove("selected");
  selectedSticker=s;
  if(s){
    s.classList.add("selected");selectedColor=s.dataset.color;currentIntensity=Number(s.dataset.intensity||100);
    intensity.value=currentIntensity;controls.style.display="flex";
  }else controls.style.display="none";
  document.querySelectorAll(".color-item").forEach(b=>b.classList.toggle("selected",b.dataset.color===selectedColor));
  updatePreview();
}
function restore(data){
  restoring=true;stickerLayer.querySelectorAll(".placed-sticker").forEach(s=>s.remove());selectedSticker=null;
  data.stickers.forEach(d=>{
    const s=document.createElement("img");s.className="placed-sticker";s.alt="";
    Object.assign(s.dataset,{id:d.id,shape:d.shape,color:d.color,size:d.size,angle:d.angle,intensity:d.intensity});
    s.style.left=d.left;s.style.top=d.top;s.style.zIndex=d.z||"5";updateSticker(s);stickerLayer.append(s);enableDrag(s);
  });
  selectedColor=data.selectedColor||"silver";currentIntensity=data.currentIntensity??100;intensity.value=currentIntensity;
  selectSticker(data.selectedId?stickerLayer.querySelector(`[data-id="${data.selectedId}"]`):null);
  restoring=false;
}
const controls=document.createElement("div");controls.className="sticker-controls";
[["−","smaller"],["+","larger"],["↶","left"],["↷","right"]].forEach(([label,action])=>{
  const b=document.createElement("button");b.type="button";b.textContent=label;b.title=action;
  b.addEventListener("click",e=>{e.stopPropagation();if(!selectedSticker)return;saveHistory();
    let size=Number(selectedSticker.dataset.size),angle=Number(selectedSticker.dataset.angle);
    if(action==="smaller")size=Math.max(24,size-6);if(action==="larger")size=Math.min(240,size+6);
    if(action==="left")angle-=15;if(action==="right")angle+=15;
    selectedSticker.dataset.size=size;selectedSticker.dataset.angle=angle;updateSticker(selectedSticker);
  });controls.append(b);
});photoCanvas.append(controls);
function createSticker(shape,color){
  saveHistory();const s=document.createElement("img");s.className="placed-sticker";s.alt="";
  Object.assign(s.dataset,{id:crypto.randomUUID?crypto.randomUUID():String(Date.now()+Math.random()),shape,color,size:"72",angle:"0",intensity:String(currentIntensity)});
  s.style.left="50%";s.style.top="50%";s.style.zIndex="5";updateSticker(s);stickerLayer.append(s);selectSticker(s);enableDrag(s);
}
function enableDrag(s){
  let sx=0,sy=0,left=50,top=50,moved=false,before=null;
  s.addEventListener("pointerdown",e=>{
    if(e.button!==undefined&&e.button!==0)return;e.preventDefault();selectSticker(s);
    sx=e.clientX;sy=e.clientY;left=parseFloat(s.style.left)||50;top=parseFloat(s.style.top)||50;moved=false;before=null;
    s.setPointerCapture(e.pointerId);
  });
  s.addEventListener("pointermove",e=>{
    if(!s.hasPointerCapture(e.pointerId))return;
    const r=stickerLayer.getBoundingClientRect();if(!r.width||!r.height)return;
    const dx=(e.clientX-sx)/r.width*100,dy=(e.clientY-sy)/r.height*100;
    if(!moved&&(Math.abs(dx)>.15||Math.abs(dy)>.15)){moved=true;before=snapshot();}
    s.style.left=`${Math.max(0,Math.min(100,left+dx))}%`;s.style.top=`${Math.max(0,Math.min(100,top+dy))}%`;
  });
  const finish=e=>{if(!s.hasPointerCapture(e.pointerId))return;s.releasePointerCapture(e.pointerId);if(moved&&before&&!restoring){history.push(before);if(history.length>MAX_HISTORY)history.shift();}};
  s.addEventListener("pointerup",finish);s.addEventListener("pointercancel",finish);
}
addPhotoBtn.addEventListener("click",()=>photoUpload.click());
photoUpload.addEventListener("change",e=>{
  const file=e.target.files?.[0];if(!file)return;
  if(!file.type.startsWith("image/")){alert("Please choose an image file.");return;}
  const reader=new FileReader();reader.onload=ev=>{
    uploadedPhoto.onload=()=>{uploadedPhoto.style.display="block";photoPlaceholder.style.display="none";};
    uploadedPhoto.onerror=()=>alert("Unable to display this image.");
    uploadedPhoto.src=ev.target.result;
  };reader.onerror=()=>alert("Unable to read this image.");reader.readAsDataURL(file);
});
document.querySelectorAll(".color-item").forEach(b=>b.addEventListener("click",()=>{
  const c=b.dataset.color;if(!colors.includes(c))return;
  if(selectedSticker){saveHistory();selectedSticker.dataset.color=c;updateSticker(selectedSticker);}
  selectedColor=c;document.querySelectorAll(".color-item").forEach(x=>x.classList.toggle("selected",x===b));updatePreview();
}));
let intensityBefore=null;
intensity.addEventListener("pointerdown",()=>{if(selectedSticker)intensityBefore=snapshot();});
intensity.addEventListener("input",()=>{
  currentIntensity=Number(intensity.value);
  if(selectedSticker){selectedSticker.dataset.intensity=String(currentIntensity);updateSticker(selectedSticker);}
  updatePreview();
});
intensity.addEventListener("change",()=>{
  if(intensityBefore&&selectedSticker){history.push(intensityBefore);if(history.length>MAX_HISTORY)history.shift();}
  intensityBefore=null;
});
undoBtn.addEventListener("click",()=>{if(intensityBefore){intensity.dispatchEvent(new Event("change"));}const prev=history.pop();if(prev)restore(prev);});
deleteBtn.addEventListener("click",()=>{if(!selectedSticker)return;saveHistory();selectedSticker.remove();selectSticker(null);});
photoCanvas.addEventListener("pointerdown",e=>{
  if([photoCanvas,uploadedPhoto,photoPlaceholder,stickerLayer].includes(e.target))selectSticker(null);
});
stickersTab.addEventListener("click",()=>{stickersTab.classList.add("active");colorsTab.classList.remove("active");stickerPanel.hidden=false;colorPanel.hidden=true;});
colorsTab.addEventListener("click",()=>{colorsTab.classList.add("active");stickersTab.classList.remove("active");colorPanel.hidden=false;stickerPanel.hidden=true;});
function loadImage(src){return new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(Error("Could not load "+src));i.src=src;});}
async function exportJPG(){
  if(!uploadedPhoto.src||uploadedPhoto.style.display==="none"||!uploadedPhoto.complete||!uploadedPhoto.naturalWidth){alert("Please add a photo first.");return;}
  downloadBtn.disabled=true;const old=downloadBtn.innerHTML;downloadBtn.textContent="WORKING…";
  try{
    const r=stickerLayer.getBoundingClientRect(),w=r.width,h=r.height,scale=2;
    const out=document.createElement("canvas");out.width=Math.round(w*scale);out.height=Math.round(h*scale);
    const ctx=out.getContext("2d");ctx.scale(scale,scale);ctx.fillStyle="#fff5f8";ctx.fillRect(0,0,w,h);
    const pr=uploadedPhoto.naturalWidth/uploadedPhoto.naturalHeight,cr=w/h;let pw,ph;
    if(pr>cr){pw=w;ph=w/pr;}else{ph=h;pw=h*pr;}
    ctx.drawImage(uploadedPhoto,(w-pw)/2,(h-ph)/2,pw,ph);
    const stickers=[...stickerLayer.querySelectorAll(".placed-sticker")];
    for(const s of stickers){
      const img=await loadImage(s.src);const x=parseFloat(s.style.left)/100*w,y=parseFloat(s.style.top)/100*h;
      const size=Number(s.dataset.size||72),angle=Number(s.dataset.angle||0);
      ctx.save();ctx.translate(x,y);ctx.rotate(angle*Math.PI/180);ctx.filter=filterFor(s.dataset.color,Number(s.dataset.intensity||100));
      ctx.drawImage(img,-size/2,-size/2,size,size);ctx.restore();
    }
    const blob=await new Promise((res,rej)=>out.toBlob(b=>b?res(b):rej(Error("JPG export failed")),"image/jpeg",.95));
    const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="BEDAZZLING-creation.jpg";a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);
  }catch(err){console.error(err);alert("Export failed. Please check the rhinestone image files.");}
  finally{downloadBtn.disabled=false;downloadBtn.innerHTML=old;}
}
downloadBtn.addEventListener("click",exportJPG);
makeLibrary();updatePreview();colorPanel.hidden=true;
console.log("BEDAZZLING V3 — ready");
