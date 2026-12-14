(() => {
'use strict';
const $=id=>document.getElementById(id), notice=t=>{$('notice').textContent=t;};
if(!window.L){notice('Leaflet gagal dimuat. Periksa koneksi internet atau kebijakan jaringan.');return;}
const defs=window.PALM_LAYERS, bounds=L.latLngBounds([[-3.067896148999978,109.80805951400004],[-0.3241940149999323,111.34160699300008]]);
const adminDefs=[
{id:'boundary-county',group:'Batas administrasi',name:'Batas Kabupaten Ketapang',vector:window.PALM_ADMIN.county,pane:'countyBoundary',color:'#fff7cc',weight:2.6,active:true,opacity:1,source:'BIG 2026 · data tim penelitian',legend:[['#fff7cc','Batas kabupaten']]},
{id:'boundary-district',group:'Batas administrasi',name:'Batas 20 kecamatan',vector:window.PALM_ADMIN.districts,pane:'districtBoundary',color:'#284d55',weight:1.5,active:false,opacity:1,source:'BIG 2026 · klik kecamatan untuk nama dan kode',legend:[['#284d55','Batas kecamatan']]}
];defs.push(...adminDefs);
const map=L.map('map',{zoomControl:false,preferCanvas:true,maxZoom:18, minZoom:2,worldCopyJump:true});
// Basemap lokal berada di bawah tile online. XYZ global z0–4, diperbesar bila zoom lebih tinggi.
map.createPane('districtBoundary');map.getPane('districtBoundary').style.zIndex=450;
map.createPane('countyBoundary');map.getPane('countyBoundary').style.zIndex=460;map.getPane('countyBoundary').style.pointerEvents='none';
map.createPane('baseLocal'); map.getPane('baseLocal').style.zIndex=180;
map.createPane('baseOnline'); map.getPane('baseOnline').style.zIndex=190;
const local=L.tileLayer('assets/basemap/blue-marble/{z}/{x}/{y}.jpg',{pane:'baseLocal',maxNativeZoom:4,maxZoom:18,keepBuffer:2,attribution:'Blue Marble: NASA Earth Observatory / Reto Stöckli (lokal, resolusi rendah)'});
const onlineOptions={pane:'baseOnline',maxZoom:18,keepBuffer:3,updateWhenIdle:true,updateWhenZooming:false,updateInterval:200,detectRetina:false,tileSize:256};
const bases={satellite:L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{...onlineOptions,attribution:'Tiles &copy; Esri — Sources: Esri, Maxar, Earthstar Geographics, and the GIS User Community',maxNativeZoom:18}),osm:L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{...onlineOptions,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',maxNativeZoom:18})};
let baseKey='local', cycle={ok:0,fail:0}, timer=null;
const baseStatus=t=>{$('base-status').textContent=t;};
function clearTimer(){if(timer!==null)clearTimeout(timer);timer=null;}
for(const [key,b] of Object.entries(bases)){
 b.on('loading',()=>{if(baseKey!==key)return;cycle={ok:0,fail:0};baseStatus('Memuat tile online… Peta lokal tetap terlihat.');clearTimer();timer=setTimeout(()=>{if(baseKey===key&&b.isLoading())baseStatus('Tile online masih lambat. Peta lokal tetap tersedia; coba muat ulang atau ganti basemap.');},8000);});
 b.on('tileload',()=>{if(baseKey===key)cycle.ok++;});
 b.on('tileerror',()=>{if(baseKey===key){cycle.fail++;baseStatus('Sebagian tile online gagal. Peta lokal mengisi area yang kosong.');}});
 b.on('load',()=>{if(baseKey!==key)return;clearTimer();baseStatus(cycle.fail?`${cycle.ok} tile berhasil, ${cycle.fail} gagal pada pemuatan terakhir. Peta lokal mengisi celah.`:'Pemuatan tile online selesai.');});
}
local.on('tileerror',()=>baseStatus('Tile lokal gagal. Pastikan ZIP diekstrak lengkap dan dijalankan melalui server lokal.'));
function changeBase(key){clearTimer();if(bases[baseKey]&&map.hasLayer(bases[baseKey]))map.removeLayer(bases[baseKey]);baseKey=key;cycle={ok:0,fail:0};if(key==='none'){if(map.hasLayer(local))map.removeLayer(local);baseStatus('Tanpa basemap.');}else{if(!map.hasLayer(local))local.addTo(map);if(bases[key]){baseStatus('Memuat tile online… Peta lokal tetap terlihat.');bases[key].addTo(map);}else baseStatus('Blue Marble lokal aktif · detail terbatas.');}$('retry-base').disabled=!bases[key];}
const fit=()=>map.fitBounds(bounds,{paddingTopLeft:[24,90],paddingBottomRight:[!$('layer-panel').hidden&&innerWidth>600?365:24,45],maxZoom:12});
fit(); changeBase('local'); L.control.scale({imperial:false,position:'bottomleft'}).addTo(map);
requestAnimationFrame(()=>map.invalidateSize({pan:false}));window.addEventListener('resize',()=>map.invalidateSize({pan:false}));
map.on('mousemove',e=>{$('coordinates').textContent=`${e.latlng.lat.toFixed(5)}°, ${e.latlng.lng.toFixed(5)}° · WGS 84`;});
map.on('zoomend',()=>notice(`Zoom ${map.getZoom()}`));
for(const el of document.querySelectorAll('[name=base]'))el.addEventListener('change',()=>changeBase(el.value));
$('retry-base').onclick=()=>{if(bases[baseKey]){baseStatus('Memuat ulang peta online…');bases[baseKey].redraw();}};
$('zoom-plus').onclick=()=>map.zoomIn();$('zoom-minus').onclick=()=>map.zoomOut();$('home-map').onclick=fit;
$('full-map').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch(e){notice('Mode fullscreen browser tidak tersedia. Peta tetap memenuhi halaman.');}};
document.addEventListener('fullscreenchange',()=>map.invalidateSize());
function panel(id,button,show){$(id).hidden=!show;$(button).setAttribute('aria-expanded',String(show));}
$('layer-toggle').onclick=()=>{panel('layer-panel','layer-toggle',$('layer-panel').hidden);panel('info-panel','info-toggle',false);};$('close-layers').onclick=()=>panel('layer-panel','layer-toggle',false);
$('info-toggle').onclick=()=>{const show=$('info-panel').hidden;panel('info-panel','info-toggle',show);if(show)panel('layer-panel','layer-toggle',false);};$('close-info').onclick=()=>panel('info-panel','info-toggle',false);
$('legend-toggle').onclick=()=>{const show=$('legend-body').hidden;$('legend-body').hidden=!show;$('legend-toggle').textContent=show?'−':'+';$('legend-toggle').setAttribute('aria-expanded',String(show));};
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;}
let nextLayerZ=100;
function showLayer(d){d.active=true;d.overlay.addTo(map);d.overlay.setZIndex(++nextLayerZ);}
function attach(d){if(d.overlay)map.removeLayer(d.overlay);const options={opacity:d.opacity??.8,zIndex:10+defs.indexOf(d)};if(d.tiles){d.overlay=L.tileLayer(d.tiles,{...options,pane:'overlayPane',bounds:d.bounds,minZoom:2,maxZoom:18,minNativeZoom:d.minNativeZoom,maxNativeZoom:d.maxNativeZoom,tileSize:256,noWrap:true,keepBuffer:2,updateWhenIdle:true,updateWhenZooming:false,className:'variable-tile-layer'});d.overlay.on('tileerror',()=>notice('Tile lokal '+d.name+' gagal dimuat. Pastikan seluruh folder diekstrak.'));}else{d.overlay=L.imageOverlay(d.url,d.bounds,{...options,className:d.kind==='classes'||d.kind==='binary'||d.kind==='peat'?'layer-class-image':'',interactive:false});d.overlay.on('error',()=>notice('Layer '+d.name+' gagal dimuat.'));}if(d.active)showLayer(d);}
for(const d of defs){
 if(d.vector){
  const style={pane:d.pane,color:d.color,weight:d.weight,opacity:d.opacity,fill:d.id==='boundary-district',fillColor:d.color,fillOpacity:d.id==='boundary-district' ? .001 : 0,interactive:d.id==='boundary-district'};
  d.overlay=L.geoJSON(d.vector,{pane:d.pane,style:()=>style,onEachFeature:(f,l)=>{
   if(d.id==='boundary-district'){
    const p=f.properties, content=el('div','');content.append(el('strong','',p.name),el('p','','Kode kecamatan: '+p.code));
    l.bindPopup(content);
   }
  }});
  d.overlay.setZIndex=()=>d.overlay; // fixed pane keeps vector boundaries above raster layers
  d.overlay.setOpacity=v=>d.overlay.setStyle({opacity:v,fillOpacity:d.id==='boundary-district'&&v>0 ? .001 : 0});
  if(d.active)showLayer(d);
 }else if((d.url||d.tiles)&&d.bounds)attach(d);
}
function updateLegend(){const host=$('legend-body');host.replaceChildren();const active=defs.filter(d=>d.overlay&&map.hasLayer(d.overlay));if(!active.length){host.append(el('p','','Tidak ada layer tematik aktif.'));return;}for(const d of active){const b=el('div','legend-block');b.append(el('strong','',d.name));if(d.legend){for(const [color,label] of d.legend){const r=el('div','legend-row'),s=el('span','swatch');s.style.background=color;if(d.vector){s.style.height='3px';s.style.borderRadius='0';if(d.id==='boundary-county')s.style.outline='1px solid #839088';}r.append(s,el('span','',label));b.append(r);}}else{b.append(el('div','ramp'));const l=el('div','ramp-labels');l.append(el('span','',fmt(d.min)),el('span','',fmt(d.max)+(d.unit?' '+d.unit:'')));b.append(l);}host.append(b);}}
function fmt(x){return Number.isFinite(x)?x.toLocaleString('id-ID',{maximumFractionDigits:3}):'—';}
function render(){const list=$('layer-list'),opened=new Set([...list.querySelectorAll('details[open]')].map(e=>e.dataset.group)),had=list.children.length;list.replaceChildren();for(const group of [...new Set(defs.map(d=>d.group))]){const ds=defs.filter(d=>d.group===group),details=el('details','group');details.dataset.group=group;details.open=had?opened.has(group):true;details.append(el('summary','group-title',group));for(const d of ds){const item=el('div','layer-item');item.dataset.search=(d.name+' '+d.group).toLowerCase();const label=el('label','layer-row'),cb=el('input');cb.type='checkbox';cb.disabled=!d.overlay;cb.checked=!!d.overlay&&map.hasLayer(d.overlay);label.append(cb,el('span','',d.name));if(!d.overlay)label.append(el('small','','Belum tersedia'));cb.onchange=()=>{d.active=cb.checked;if(cb.checked){showLayer(d);}else map.removeLayer(d.overlay);updateLegend();};item.append(label);const opt=el('div','layer-options');if(d.overlay){const slider=el('input');slider.type='range';slider.min=0;slider.max=100;slider.value=Math.round((d.opacity??.8)*100);slider.setAttribute('aria-label','Opasitas '+d.name);const value=el('output','',slider.value+'%');slider.oninput=()=>{d.opacity=Number(slider.value)/100;d.overlay.setOpacity(d.opacity);value.textContent=slider.value+'%';};opt.append(el('span','','Opasitas'),slider,value);const solo=el('button','solo-button','Hanya ini');solo.type='button';solo.setAttribute('aria-label','Tampilkan hanya '+d.name);solo.onclick=()=>{for(const other of defs){if(other.overlay&&other!==d&&(d.vector||!other.vector)){map.removeLayer(other.overlay);other.active=false;}}showLayer(d);render();};opt.append(solo);}else{const upload=el('button','import-button','+ Impor TIFF');upload.type='button';upload.onclick=()=>pickFile(d);opt.append(upload);}item.append(opt);details.append(item);}list.append(details);}filter();updateLegend();}
function filter(){const q=$('layer-search').value.trim().toLowerCase();for(const g of $('layer-list').querySelectorAll('.group')){let count=0;for(const row of g.querySelectorAll('.layer-item')){row.hidden=!row.dataset.search.includes(q);if(!row.hidden)count++;}g.hidden=!count;if(q&&count)g.open=true;}}
$('layer-search').oninput=filter;
function pickFile(d){const input=el('input');input.type='file';input.accept='.tif,.tiff';input.onchange=()=>{if(input.files[0])importRaster(d,input.files[0]);};input.click();}
let geotiffPromise;
function getTiff(){if(window.GeoTIFF)return Promise.resolve(window.GeoTIFF);if(!geotiffPromise)geotiffPromise=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='https://cdn.jsdelivr.net/npm/geotiff@2.1.3/dist-browser/geotiff.js';script.onload=()=>window.GeoTIFF?resolve(window.GeoTIFF):reject(Error('GeoTIFF decoder tidak tersedia'));script.onerror=()=>reject(Error('GeoTIFF decoder gagal dimuat'));document.head.append(script);}).catch(e=>{geotiffPromise=null;throw e;});return geotiffPromise;}
const palette=[[215,25,28],[253,174,97],[166,217,106],[26,150,65]];
function ramp(t){const p=Math.max(0,Math.min(1,t))*3,i=Math.min(2,Math.floor(p));return palette[i].map((v,j)=>Math.round(v+(palette[i+1][j]-v)*(p-i)));}
const peatColors=['#ddd9d0','#c8a98b','#a97d60','#83513d','#59382d'];
function rgb(hex){return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));}
async function importRaster(d,file){try{notice('Memuat '+file.name+'…');const G=await getTiff(),tiff=await G.fromArrayBuffer(await file.arrayBuffer()),image=await tiff.getImage();const keys=image.getGeoKeys();if(Number(keys.ProjectedCSTypeGeoKey)!==3857)throw Error('CRS harus EPSG:3857. Reproject di QGIS terlebih dahulu.');if(image.getSamplesPerPixel()!==1)throw Error('Gunakan GeoTIFF satu band.');const fd=image.getFileDirectory();if(fd.ModelTransformation)throw Error('Gunakan raster north-up tanpa rotasi.');const b=image.getBoundingBox();if(!b.every(Number.isFinite))throw Error('Koordinat raster tidak valid.');const w0=image.getWidth(),h0=image.getHeight(),f=Math.min(1,2600/Math.max(w0,h0)),w=Math.max(1,Math.round(w0*f)),h=Math.max(1,Math.round(h0*f)),a=await image.readRasters({samples:[0],width:w,height:h,interleave:true,resampleMethod:'nearest'});const nd=image.getGDALNoData(),valid=v=>Number.isFinite(v)&&(nd===null||v!==nd);let lo=Infinity,hi=-Infinity;for(const v of a)if(valid(v)){if(v<lo)lo=v;if(v>hi)hi=v;}if(!Number.isFinite(lo))throw Error('Tidak ada piksel valid.');if(d.kind==='binary'&&(lo<0||hi>1))throw Error('Layer biner harus berisi 0 dan 1 (serta NoData yang didefinisikan).');if(d.kind==='peat'&&(lo<0||hi>4))throw Error('Kelas gambut harus berisi kode 0–4.');const canvas=el('canvas');canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(w,h);for(let i=0;i<a.length;i++){const v=a[i];if(!valid(v))continue;let c;if(d.kind==='binary')c=v===1?[26,150,65]:[205,205,190];else if(d.kind==='peat')c=rgb(peatColors[Math.round(v)]);else c=ramp(hi===lo?.5:(v-lo)/(hi-lo));pixels.data.set([...c,255],i*4);}ctx.putImageData(pixels,0,0);const sw=L.CRS.EPSG3857.unproject(L.point(b[0],b[1])),ne=L.CRS.EPSG3857.unproject(L.point(b[2],b[3]));d.bounds=[[sw.lat,sw.lng],[ne.lat,ne.lng]];d.url=canvas.toDataURL('image/png');d.min=lo;d.max=hi;d.active=true;d.opacity=.8;if(d.kind==='binary')d.legend=[['#1a9641',d.id==='y'?'Sawit (1)':'Kandidat (1)'],['#cdcdbE',d.id==='y'?'Non-sawit (0)':'Lainnya (0)']];if(d.kind==='peat')d.legend=peatColors.map((c,i)=>[c,['Non-gambut','Dangkal','Sedang','Dalam','Sangat dalam'][i]]);attach(d);render();notice('Layer ditambahkan untuk sesi ini: '+d.name);}catch(err){notice('Impor gagal: '+err.message);alert('Impor gagal: '+err.message);}}
render();notice('X1–X8 + Y · Hasil CNN · Batas administrasi');
})();
