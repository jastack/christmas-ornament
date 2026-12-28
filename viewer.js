'use strict';
const canvas=document.getElementById('model'),viewer=document.getElementById('viewer'),loading=document.getElementById('loading'),controls=document.getElementById('controls'),hint=document.getElementById('hint');
const gl=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'low-power'});
let yaw=.66,pitch=.38,distance=3.7,rotating=!matchMedia('(prefers-reduced-motion: reduce)').matches,dirty=true,ready=false,count=0,last=0,program,uView,uProj;
const rotate=document.getElementById('rotate');
function sync(){rotate.textContent=rotating?'Ⅱ':'▶';rotate.setAttribute('aria-label',rotating?'Pause automatic rotation':'Start automatic rotation');}
function pause(){rotating=false;sync();}
function fail(){loading.textContent='Interactive view unavailable on this device. Here is a preview of the gift.';hint.textContent='Preview of your miniature home';}
function shader(type,source){let s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
function norm(v){let d=Math.hypot(...v);return v.map(x=>x/d)}
function cross(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
function dot(a,b){return a.reduce((s,x,i)=>s+x*b[i],0)}
function view(eye){let z=norm(eye),x=norm(cross([0,1,0],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1]);}
function projection(aspect){let f=1/Math.tan(Math.PI/8),n=.03,far=100;return new Float32Array([f/aspect,0,0,0,0,f,0,0,0,0,(far+n)/(n-far),-1,0,0,2*far*n/(n-far),0]);}
function draw(t){requestAnimationFrame(draw);if(!ready)return;if(rotating){yaw+=Math.min((t-last)||0,50)*.00018;dirty=true;}last=t;if(!dirty)return;dirty=false;const dpr=Math.min(devicePixelRatio||1,1.75),w=Math.max(1,Math.round(canvas.clientWidth*dpr)),h=Math.max(1,Math.round(canvas.clientHeight*dpr));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}gl.viewport(0,0,w,h);gl.clearColor(.9569,.9373,.898,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);let aspect=w/h,dist=distance*Math.max(1,1/aspect);let eye=[Math.sin(yaw)*Math.cos(pitch)*dist,Math.sin(pitch)*dist,Math.cos(yaw)*Math.cos(pitch)*dist];gl.uniformMatrix4fv(uView,false,view(eye));gl.uniformMatrix4fv(uProj,false,projection(aspect));gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,0);}
async function load(){if(!gl){fail();return;}try{let data;if(typeof DecompressionStream==='function'){try{let r=await fetch('house.mesh.gz');if(!r.ok)throw Error('Fetch failed');data=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();}catch(e){data=null}}if(!data){let r=await fetch('house.mesh');if(!r.ok)throw Error('Fetch failed');data=await r.arrayBuffer()}let v=new DataView(data),n=v.getUint32(0,true),tri=v.getUint32(4,true);if(!n||!tri||data.byteLength!==8+n*6+tri*12)throw Error('Invalid model');let verts=new Int16Array(data,8,n*3),idx=new Uint32Array(data.slice(8+n*6));count=idx.length;
const vs=shader(gl.VERTEX_SHADER,`#version 300 es
precision highp float;layout(location=0) in vec3 pos;uniform mat4 view;uniform mat4 projection;out vec3 p;void main(){p=(view*vec4(pos,1.)).xyz;gl_Position=projection*vec4(p,1.);}`);
const fs=shader(gl.FRAGMENT_SHADER,`#version 300 es
precision highp float;in vec3 p;out vec4 color;void main(){vec3 n=normalize(cross(dFdx(p),dFdy(p)));if(n.z<0.)n=-n;vec3 light=normalize(vec3(-.65,1.,1.));float lit=.50+.44*max(dot(n,light),0.)+.06*max(n.z,0.);vec3 base=vec3(.91,.86,.77);color=vec4(base*lit,1.);}`);
program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);uView=gl.getUniformLocation(program,'view');uProj=gl.getUniformLocation(program,'projection');gl.bindVertexArray(gl.createVertexArray());let b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,verts,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.SHORT,true,0,0);let ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW);gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);
ready=true;viewer.classList.add('ready');loading.hidden=true;controls.hidden=false;sync();dirty=true;requestAnimationFrame(draw);
}catch(e){console.error(e);fail();}}
function zoom(mult){distance=Math.max(1.65,Math.min(7,distance*mult));dirty=true}
function reset(){yaw=.66;pitch=.38;distance=3.7;dirty=true;pause();}
rotate.onclick=()=>{rotating=!rotating;sync();dirty=true};document.getElementById('plus').onclick=()=>{pause();zoom(.85)};document.getElementById('minus').onclick=()=>{pause();zoom(1.18)};document.getElementById('reset').onclick=reset;
const points=new Map();function gap(){let [a,b]=points.values();return Math.hypot(a.x-b.x,a.y-b.y)}
canvas.addEventListener('pointerdown',e=>{if(!ready)return;pause();canvas.setPointerCapture(e.pointerId);points.set(e.pointerId,{x:e.clientX,y:e.clientY});});
canvas.addEventListener('pointermove',e=>{let old=points.get(e.pointerId);if(!old)return;if(points.size===1){yaw-=(e.clientX-old.x)*.011;pitch=Math.max(-1.35,Math.min(1.35,pitch+(e.clientY-old.y)*.009));points.set(e.pointerId,{x:e.clientX,y:e.clientY});dirty=true;}else if(points.size===2){let before=gap();points.set(e.pointerId,{x:e.clientX,y:e.clientY});let after=gap();if(after>5&&before>5)zoom(before/after)}});
for(let event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,e=>points.delete(e.pointerId));
canvas.addEventListener('wheel',e=>{e.preventDefault();pause();zoom(Math.exp(e.deltaY*.001));},{passive:false});
canvas.addEventListener('keydown',e=>{let handled=true;switch(e.key){case 'ArrowLeft':yaw+=.15;break;case 'ArrowRight':yaw-=.15;break;case 'ArrowUp':pitch=Math.min(1.35,pitch+.12);break;case 'ArrowDown':pitch=Math.max(-1.35,pitch-.12);break;case '+':case '=':zoom(.85);break;case '-':zoom(1.18);break;case 'Home':reset();break;default:handled=false;}if(handled){e.preventDefault();pause();dirty=true;}});
new ResizeObserver(()=>dirty=true).observe(viewer);canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false;viewer.classList.remove('ready');controls.hidden=true;loading.hidden=false;fail()});load();
