
// Each figure has an inline view and a wide presentation view. Both use the
// same source images, coordinates, comparisons and keyboard-accessible controls.
const studies = [
 {topic:'Clinical AI', area:'Multiple sclerosis',method:'Radial-RIM',color:'#a9e7d9',agent:'Review agent',
 titles:['Which lesions deserve','a second look?'],why:['On 7T MRI, a vein can look like a rim.','I studied how the signal changes','as it crosses a lesion boundary.'],
 result:['Three flagged lesions were reclassified','as rim-positive on expert review.'],
 modes:['Profile','Mask','Whole scan'],params:{mode:0,value:28},min:0,max:179,step:1,label:'Diameter angle',
 notes:['Rotate the line. The graph follows display brightness from A to B. The gold dots mark the edges of the lesion mask.','Drag across this 7T image to reveal the lesion mask in red. Switch to Profile to rotate the sampling line.','The red regions are known lesions. The magnified view is a separate example from the same project.'],
 alt:'A rotating line cuts through a lesion. A plot below shows changes in displayed brightness at the two mask edges.'},
 {topic:'Multimodal foundation models',area:'Urology',method:'SAPP',color:'#ebc797',agent:'Tracing agent',
 titles:['One mark,','three views.'],why:['I adapted SAM 2 to combine T2w, DWI and ADC.','One diameter guides the segmentation.','Slice spacing guides how far it travels.'],
 result:['0.76 mean 3D Dice with one diameter','across 3,504 fully labeled scans.'],
 modes:['T2w / DWI','T2w / ADC','DWI / ADC','Slice 1','Slice 2','Slice 3'],params:{mode:0,value:50,zoom:false},min:0,max:100,step:1,label:'Compare MRI inputs',
 notes:['Drag to compare anatomy on T2-weighted MRI with diffusion contrast on high-b-value DWI. Select a thumbnail to see one input.',
        'T2-weighted MRI shows anatomy. The apparent diffusion coefficient (ADC) map shows how freely water moves in the same region.',
        'Compare the high-b-value diffusion image (DWI) with the ADC map derived from diffusion measurements.',
        'Drag to reveal the segmentation on the original T2-weighted slice. The three slices come from the SAPP methods figure.',
        'Follow the teal contour across adjacent slices. Use Zoom to inspect the boundary.',
        'The segmented region narrows on this slice. Slide the divider to see the underlying image.'],
 alt:'T2-weighted MRI, high-b-value DWI and an ADC map of the same prostate slice, followed by segmentation on three T2-weighted slices.'},
 {topic:'Benchmarking',area:'Cardiac CT & MRI',method:'LISynSeg',color:'#b1d5f7',agent:'Evaluation agent',
 titles:['Where should','a vessel end?'],why:['One site labels the trunk. Another','includes the branches. I excluded','uncertain endpoints from the loss.'],
 result:['CARE 2026 Best Paper','VMHeart · Best MRI performance'],
 modes:['MRI','CT','Loss mask','Labels'],params:{mode:0,value:50,baseline:2},min:0,max:100,step:1,label:'Compare heart images',
 notes:['Drag across the pulmonary artery to reveal the segmentation. Choose Reference to compare with the manual labels.','Inspect the wall of the left ventricle. Switch the left view to compare training with real data alone.','Slide left to reveal the training mask. Hatched regions at uncertain endpoints are excluded from the loss.','These are two different scans. The left site labeled the trunk. The right site included branches.'],
 alt:'A movable divider compares aligned cardiac images. The Labels tab shows two separate studies with different labeling conventions.'},
 {topic:'Image registration',area:'Retina & microscopy',method:'BioStitch Lite',color:'#efbfdc',agent:'BioStitch agent',
 titles:['Can you trust','the seam?'],why:['I align overlapping views of the retina','and tissue. Even a small shift can make','one structure appear twice.'],
 result:['Retinal OCT · ISBI oral · IEEE TMI','Microscopy · Cell Reports · BioStitch Lite'],
 modes:['Seam','Two paths','Mosaic'],params:{mode:0,value:14},min:-32,max:32,step:1,label:'B2 horizontal offset',
 notes:['Shift the lower-right field until the tissue lines up. This example uses a synthetic image and a known offset.','Both paths should land at the same point in B2. The magnified inset shows the horizontal disagreement.','The aligned synthetic sample. Use BioStitch Lite to register overlapping fields and inspect the result.'],
 alt:'A synthetic microscope mosaic with four fields. Moving the lower-right field changes the seam and the discrepancy between two paths.'}
];
const inputKeys=['T2w','DWI','ADC'];
const inputPairs=[['T2w','DWI'],['T2w','ADC'],['DWI','ADC']];
const inputLabels={T2w:'T2-weighted',DWI:'DWI · b = 2000',ADC:'ADC map'};
const heartNames=['Reference','Real data only','Input scan'];
const studyFrame={small:[720,570,0,0],large:[1440,720,668,75]};
function compareRect(i,m){
 if(i===0&&m===1)return [151,62,418,418];
 if(i===1)return [42,65,436,434];
 if(i===2&&m<3){const w=[460,588,412][m],h=[427,403,412][m];return [360-w/2,275-h/2,w,h]}
 return null}
function pairNames(i,q){
 if(i===0)return ['7T MRI','Mask'];
 if(i===1)return inputPairs[q.mode]||['MRI','Segmentation'];
 if(i===2&&q.mode===2)return ['Input CT','Loss mask'];
 return [heartNames[q.baseline],'LISynSeg']}
function naturalSplit(){return 50}
function infoText(i,q){
 if(i===0&&q.mode===1)return 'Mask visible '+(100-q.value)+'%';
 if(i===0)return q.mode===2?'Whole scan':q.value+'°';
 if(i===1)return 'MRI '+q.value+'%';
 if(i===2)return q.mode===3?'Two sites':(q.mode===2?'CT':heartNames[q.baseline])+'  '+q.value+'%';
 return q.mode===2?'Aligned':(q.value>0?'+':'')+q.value+' px';
}
function paintStudy(c,assets,i,q,progress=1) {
 const st=studies[i],a=st.color,fg='#f6f6ee',muted='#adbfbb',dim='#405250',gold='#ffd098',bg='#081111';
 const {PI,cos,sin,abs,max,min,round}=Math;
 const V=Math.round(q.value), M=q.mode;
 const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 function line(x,y,x1,y1,col=dim,weight=1,dash=[]){
  c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);c.strokeStyle=col;c.lineWidth=weight;c.setLineDash(dash);c.stroke();c.setLineDash([]);
 }
 function t(txt,x,y,size=21,col=fg,align='left',mono=false){
  c.textBaseline='middle';c.textAlign=align;c.fillStyle=col;
  c.font=size+'px '+(mono?'"SFMono-Regular", Menlo, Consolas, monospace':'Arial, sans-serif');
  c.fillText(txt,x,y);
 }
 function dot(x,y,r,col,edge=false,th=1){
  c.beginPath();c.arc(x,y,r,0,PI*2);
  if(edge){c.lineWidth=th;c.strokeStyle=col;c.stroke()}else{c.fillStyle=col;c.fill()}
 }
 function clip(x,y,w,h){c.beginPath();c.rect(x,y,w,h);c.clip()}
 function rectMark(x,y,w,h,col=dim){
  for(const [u,v] of [[x,y],[x+w,y],[x,y+h],[x+w,y+h]]){
   line(u,v,u+(u===x?14:-14),v,col,1.5);line(u,v,u,v+(v===y?14:-14),col,1.5);
  }
 }
 function img(key,x,y,w,h,src){
  const el=assets[key];if(!el)return;
  if(src)c.drawImage(el,...src,x,y,w,h);else c.drawImage(el,x,y,w,h);
 }
 function slide(x,y,w,h,draw0,draw1){
  const off=w*V/100,u=x+off;
  if(V<100){c.save();clip(x,y,w,h);draw1();c.restore()}
  if(off>0){c.save();clip(x,y,off,h);draw0();c.restore()}
  if(V===0||V===100){
   // Park the grip just beyond the picture while leaving the full image visible.
   const sign=V===0?-1:1,edge=u+sign*12,cy=y+h*.78;
   line(edge,cy-17,edge,cy+17,a,4);
   line(edge+sign*6,cy-10,edge+sign*6,cy+10,a,2);
   return;
  }
  line(u,y,u,y+h,'#f3f6ec',2.2);
  const cy=y+h*.78;
  dot(u,cy,21,'#101819e6');dot(u,cy,21,a,true,1.5);
  for(let s of [-1,1]){line(u+s*5,cy-6,u+s*11,cy,fg,2);line(u+s*5,cy+6,u+s*11,cy,fg,2)}
 }
 function label(l,r){t(l,27,32,19,a,'left',true);t(r,693,32,19,muted,'right',true)}
 c.save();box(0,0,720,570,bg);
 let gradient=c.createRadialGradient(360,219,2,360,219,392);
 gradient.addColorStop(0,'#162729');gradient.addColorStop(1,bg);box(0,0,720,570,gradient);
 if(i===0){
  label('7T  /  SWI',M===2?'LESION MASKS':M===1?'LESION MASK':String(V).padStart(3,'0')+'°');
  if(M===2){
   c.save();c.globalCompositeOperation='screen';img('swi',133,37,454,471);c.restore();
   dot(408,242,47,a,true,1.7);line(448,215,527,144,a);line(527,144,620,144,a);
   t('Lesions',622,123,21,fg,'right');t('Known lesions in red',360,539,21,muted,'center');
  }else if(M===1){
 const P=profiles,[x,y,w,h]=compareRect(i,M);
 const view=key=>img(key,x,y,w,h,[P.x-P.extent,P.y-P.extent,P.extent*2,P.extent*2]);
 slide(x,y,w,h,()=>view('rim'),()=>view('mask'));rectMark(x,y,w,h,fg);
 t('7T MRI',x,525,22,fg);t('Mask',x+w,525,22,a,'right');
 }else{const P=profiles,x=360,y=192,r=151,a0=-PI*V/180,cs=cos(a0),sn=sin(a0);
   const m=V, rad=[P.radii[m+180],P.radii[m]];
   for(let j=0;j<90;j++){
    let b=PI*2*j/90;
    const l=r+(j%5===0?18:10);
    line(x+(r+5)*cos(b),y+(r+5)*sin(b),x+l*cos(b),y+l*sin(b),j%5===0?'#a4cfc6':'#586e69',j%5===0?1.7:1);
   }
   c.save();c.beginPath();c.arc(x,y,r,0,PI*2);c.clip();
   img('rim',x-r,y-r,2*r,2*r,[P.x-P.extent,P.y-P.extent,P.extent*2,P.extent*2]);c.restore();
   dot(x,y,r,a,true,1.3);
   line(x-r*cs,y-r*sn,x+r*cs,y+r*sn,'#072222',3);line(x-r*cs,y-r*sn,x+r*cs,y+r*sn,'#d7fff2',1.8);
   for(let j of [0,1]){
    const dir=j===0?-1:1,d=dir*rad[j]*r/P.extent,u=x+d*cs,v=y+d*sn;
    dot(u,v,6,'#190e08');dot(u,v,4.4,gold);
    let ut=x+dir*(r+17)*cs,vt=y+dir*(r+17)*sn;
    dot(ut,vt,15,'#11201f');dot(ut,vt,15,a,true);t(j===0?'A':'B',ut,vt+1,18,fg,'center',true);
   }
   dot(x,y,3.5,fg);
   const gx=45,gy=420,gw=630,gh=104,arr=P.readings[m];
   const X=k=>gx+k*gw/256,Y=v=>gy+gh-(v-P.lo)*gh/(P.hi-P.lo);
   const b0=gx+gw*.5*(1-rad[0]/P.extent),b1=gx+gw*.5*(1+rad[1]/P.extent);
   box(b0,gy-5,b1-b0,gh+10,'#98dcd216');
   t('Display brightness',gx,390,20,muted);dot(520,391,4.4,gold);t('Mask edge',535,390,20,gold);
   for(let z=0;z<3;z++)line(gx,gy+z*gh/2,gx+gw,gy+z*gh/2,'#33423e',1,z===1?[4,6]:[]);
   c.beginPath();arr.forEach((v,k)=>k?c.lineTo(X(k),Y(v)):c.moveTo(X(k),Y(v)));c.strokeStyle=a;c.lineJoin='round';c.lineWidth=2.6;c.stroke();
   [b0,b1].forEach(u=>{line(u,gy-5,u,gy+gh+5,gold,1.25,[5,5]);let ind=round((u-gx)/gw*256);dot(X(ind),Y(arr[ind]),5,gold)});
   t('A',gx,546,18,fg,'center',true);t('B',gx+gw,546,18,fg,'center',true);t('Inside mask',360,546,18,muted,'center');
  }
 }
 if(i===1){
  const [x,y,w,h]=compareRect(i,M);
  const inputs=M<3,idx=M%3;
  const [left,right]=pairNames(i,q);
  const full=[0,0,662,658],detail=[[119,166,420,418],[116,158,420,418],[108,184,420,418]][idx];
  const region=q.zoom?detail:full;
  // The three input frames share the display window in the original SAPP
  // methods slide. Only the image viewport is shown, without the viewer UI.
  const windowMRI=q.zoom?[119,170,402,402]:[0,11,635,636];
  const scan=(name,src,X,Y,W,H)=>img(name.toLowerCase(),X,Y,W,H,src);
  label(inputs?'MULTIMODAL MRI':'PROSTATE   /   T2w', inputs?'SAME SLICE':'SLICE   0'+(idx+1)+'  /  03');
  if(inputs){
    slide(x,y,w,h,()=>scan(left,windowMRI,x,y,w,h),()=>scan(right,windowMRI,x,y,w,h));
    t(inputLabels[left],x,532,22,fg);
    t(inputLabels[right],x+w,532,22,a,'right');
  }else{
    const original=()=>img('sapp'+idx,x,y,w,h,region);
    original();
    slide(x,y,w,h,original,()=>img('layer'+idx,x,y,w,h,region));
    t('Original MRI',x,532,22,fg);
    dot(x+w-161,532,7,'#30b3ae');t('Segmentation',x+w,532,22,'#8cddd7','right');
  }
  rectMark(x,y,w,h,fg);
  for(let j=0;j<3;j++){
    const tx=536,ty=65+j*151,tw=132,th=132;
    const name=inputs?inputKeys[j]:'Slice '+(j+1);
    const active=inputs?((left===name&&V>0)||(right===name&&V<100)):j===idx;
    c.save();c.globalAlpha=active?1:.68;
    if(inputs)scan(name,[0,11,635,636],tx,ty,tw,th);
    else {img('sapp'+j,tx,ty,tw,th);img('layer'+j,tx,ty,tw,th)}
    c.restore();
    c.strokeStyle=active?a:'#42514e';c.lineWidth=active?2:1;c.strokeRect(tx-2,ty-2,tw+4,th+4);
    box(tx+2,ty+th-29,inputs?58:81,27,'#081111e0');
    t(name,tx+9,ty+th-15,19,active?a:fg);
  }
 }

 if(i===2){
  const isCT=M===1,isMask=M===2;
  label(M===3?'PULMONARY ARTERY':M===2?'CT   /   TRAINING':M===0?'CARDIAC MRI':'CARDIAC CT',M===3?'TWO SITES':isMask?'ENDPOINTS':'LISynSeg');
  if(M===3){
   img('g17-4',32,157,319,185);img('g17-5',369,157,319,185);
   rectMark(32,157,319,185);rectMark(369,157,319,185);
   t('Trunk only',191,391,26,fg,'center');t('With branches',528,391,26,fg,'center');
   t('Different scans, different labeling rules',360,505,22,a,'center');
  }else{
   const left=isMask?'ignore':'g20-'+((isCT?0:4)+[1,2,0][q.baseline]);
   const right=isMask?'labels':'g20-'+(isCT?3:7);
   const [x,y,w,h]=compareRect(i,M);
   slide(x,y,w,h,()=>img(left,x,y,w,h),()=>img(right,x,y,w,h));
   rectMark(x,y,w,h,fg);t(isMask?'Input CT':heartNames[q.baseline],x,523,23,fg);
   t(isMask?'Loss mask':'LISynSeg',x+w,523,23,a,'right');
  }
 }
 if(i===3){
  label('BIOSTITCH   /   2 × 2','SYNTHETIC SAMPLE');
  const ex=assets.fields,gap=(1-progress)*16;
  if(M===0){
   const x=76,y=65,w=568,h=416,pathY=273;
   for(let j=0;j<4;j++){
    let right=j%2,bottom=+(j>1),tx=x+right*w/2+gap*(right*2-1),ty=y+bottom*h/2+gap*(bottom*2-1);
    const sx=576+(right-1)*w/2-(j===3?V:0),sy=432+(bottom-1)*h/2;
    img('fields',tx,ty,w/2,h/2,[sx,sy,w/2,h/2]);
    let lx=tx+15+right*(w/2-76),ly=ty+15+bottom*(h/2-62);
    box(lx,ly,46,32,'#071212e6');t(['A1','A2','B1','B2'][j],lx+23,ly+16,18,j===3?gold:fg,'center',true);
   }
   rectMark(x,y,w,h,a);
   for(let dir of [-1,1]){
    line(360,pathY+dir*210,360,pathY+dir*219,a,2);
    line(360+dir*285,pathY,360+dir*298,pathY,a,2)
   }
   if(V!==0){line(360+V,482,360+V,494,gold,2);line(360,494,360+V,494,gold,2)}
   t(V===0?'Fields aligned':'B2 offset',x,527,23,V===0?'#b9eeda':fg);
   t((V>0?'+':'')+V+' px',x+w,527,25,V===0?'#b9eeda':gold,'right',true);
  }else if(M===1){
   const u=94,v=151,dx=237,dy=240;
   t('Registration paths',u-24,86,21,muted);
   line(u,v,u+dx,v,a,3);line(u+dx,v,u+dx,v+dy,a,3);
   line(u,v,u,v+dy,gold,3,[8,7]);line(u,v+dy,u+dx,v+dy,gold,3,[8,7]);
   for(let j=0;j<4;j++){
    const x=u+dx*(j%2),y=v+dy*+(j>1);
    dot(x,y,30,bg);dot(x,y,30,j===3?fg:muted,true,1.7);t(['A1','A2','B1','B2'][j],x,y+1,21,fg,'center',true)
   }
   line(369,389,392,389,muted,1);line(392,389,442,346,muted,1);
   dot(548,269,124,'#101c1c');dot(548,269,124,dim,true,1.5);
   line(434,269,662,269,dim);line(548,152,548,386,dim);
   dot(548,269,8,a);dot(548+V*3,269,12,gold,true,2.5);
   t('B2 detail',548,436,20,muted,'center');t('Loop error',72,524,24,fg);t(abs(V)+' px',652,524,26,V===0?'#b9eeda':gold,'right',true);
  }else{
   img('fields',80,68,560,420);t('Aligned sample',360,529,22,muted,'center');
  }
 }
 c.restore();
}
function paintStory(c,assets,i,q,p=1){
 const st=studies[i],a=st.color;
 c.save();
 c.fillStyle='#050909';c.fillRect(0,0,1440,720);
 const line=(x,y,w,col)=>{c.fillStyle=col;c.fillRect(x,y,w,1)};
 function text(str,x,y,font,col,align='left',limit=600){
  c.save();c.fillStyle=col;c.font=font;c.textAlign=align;c.textBaseline='alphabetic';
  c.translate(x,y);let w=c.measureText(str).width;
  if(w>limit)c.scale(limit/w,limit/w);
  c.fillText(str,0,0);c.restore();
 }
 const mono='18px "SFMono-Regular",Menlo,monospace';
 text('0'+(i+1),58,104,mono,a);line(105,97,62,a);
 text(st.topic.toUpperCase(),192,104,mono,a);
 const serif='"Times New Roman", Georgia, serif';
 const sz= [68,77,78,79][i];
 text(st.titles[0],53,235,sz+'px '+serif,'#f2f2eb','left',587);
 text(st.titles[1],53,310,'italic '+(sz+4)+'px '+serif,a,'left',585);
 for(let k=0;k<3;k++)text(st.why[k],57,394+k*40,'28px Arial, sans-serif','#bccac7','left',582);
 line(58,545,535,'#2a3a39');
 text(st.method+'  /  '+st.area,57,583,'20px Arial, sans-serif',a);
 for(let k=0;k<2;k++)text(st.result[k],57,627+31*k,'23px Arial, sans-serif','#e2e9e5');
 c.translate(studyFrame.large[2],studyFrame.large[3]);
 paintStudy(c,assets,i,q,p);
 c.restore();
}

