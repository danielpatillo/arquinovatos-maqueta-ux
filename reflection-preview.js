/* Plano y esfera de diagnóstico: albedo negro/original, normal y mapas escalares.
 * WebGL 1 sin dependencias. GGX separable/Smith/Schlick con luz de área a contraluz.
 * Es una comparación artística bajo luz fija, no una equivalencia de otro motor.
 */
window.ReflectionPreview=class ReflectionPreview{
 constructor(canvas,onLost){
  this.canvas=canvas;this.epoch=0;this.cache=new Map();this.ready=false;this.active=false;
  const gl=canvas.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:false});
  if(!gl)throw Error('Vista interactiva no disponible');this.gl=gl;
  const vertex='attribute vec2 position; varying vec2 screen; void main(){screen=position;gl_Position=vec4(position,0.0,1.0);}';
  const fragment=`precision highp float;
   varying vec2 screen;
   uniform sampler2D roughMap,specMap,normalMap,originalRough,originalSpec,albedoMap,heightMap,aoMap;
   uniform float roughGain,specGain,normalSign,normalGain,split,aspect,geometry,rotation,rotationYaw,albedoOn,heightStrength,edgeWidth;
   const float PI=3.14159265;
   float smith(float n,float a){return 2.0*n/(n+sqrt(a*a+(1.0-a*a)*n*n));}
   float coverage(float lo,float hi,float center,float width){
    float a=lo-center,b=hi-center;
    return 0.5*(b/sqrt(b*b+width*width)-a/sqrt(a*a+width*width));
   }
   vec3 aces(vec3 x){return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0);}
   vec3 rotateBody(vec3 p,float a){
    float cx=cos(a),sx=sin(a),cy=cos(rotationYaw),sy=sin(rotationYaw);
    vec3 q=vec3(p.x, cx*p.y+sx*p.z, -sx*p.y+cx*p.z);
    return vec3(cy*q.x+sy*q.z,q.y,-sy*q.x+cy*q.z);
   }
   vec3 rotateWorld(vec3 p,float a){
    float cx=cos(a),sx=sin(a),cy=cos(rotationYaw),sy=sin(rotationYaw);
    vec3 q=vec3(cy*p.x-sy*p.z,p.y,sy*p.x+cy*p.z);
    return vec3(q.x,cx*q.y-sx*q.z,sx*q.y+cx*q.z);
   }
   vec2 sphereUV(vec3 p){p=normalize(p);return vec2(fract(atan(p.z,p.x)/(2.0*PI)+0.5),acos(clamp(p.y,-1.0,1.0))/PI);}
   vec3 rembrandtLight(vec3 n,vec3 v,vec3 light,vec3 power,float rough,float spec,vec3 albedo){
    vec3 l=normalize(light),h=normalize(v+l);
    float nl=max(dot(n,l),0.0),nv=max(dot(n,v),0.001),nh=max(dot(n,h),0.0),vh=max(dot(v,h),0.0);
    float a=max(0.08,rough*rough),a2=a*a,d=nh*nh*(a2-1.0)+1.0;
    float distribution=a2/(PI*d*d),F=0.04+0.96*pow(1.0-vh,5.0);
    float reflection=distribution*smith(nl,a)*smith(nv,a)*F*spec/(4.0*max(nl*nv,0.001));
    return power*nl*(albedo/PI+vec3(reflection));
   }
   void main(){
    bool sphere=geometry>0.5;
    vec3 eye=vec3(0.0,1.10+rotation*0.38,3.30),forward=normalize(vec3(0.0,-1.10+rotation*0.58,-4.5));
    if(sphere){eye=vec3(0.0,0.12,3.9);forward=normalize(-eye);}
    vec3 right=vec3(1.0,0.0,0.0),up=normalize(cross(right,forward));
    float fit=sphere?max(1.0,1.0/aspect):1.0;
    vec3 ray=normalize(forward+0.36*fit*(screen.x*aspect*right+screen.y*up));
    vec3 p;vec2 uv;vec3 geometric;
    float edge=1.0;
    mat2 planeRotation=mat2(cos(rotationYaw),-sin(rotationYaw),sin(rotationYaw),cos(rotationYaw));
    if(sphere){
     float b=dot(eye,ray),disc=b*b-dot(eye,eye)+1.0;
     if(disc < -heightStrength * 1.1 - edgeWidth){gl_FragColor=vec4(0.0);return;}
     p=eye+ray*(-b-sqrt(max(0.0,disc)));
     if(heightStrength>0.0){
      vec2 sampleUV=sphereUV(rotateBody(p,rotation));
      float radius=1.0+heightStrength*(texture2D(heightMap,sampleUV).r-0.5);
      disc+=radius*radius-1.0;
      p=eye+ray*(-b-sqrt(max(0.0,disc)));
     }
     edge=smoothstep(-edgeWidth,edgeWidth,disc);
     if(edge<=0.0){gl_FragColor=vec4(0.0);return;}
     geometric=normalize(p);uv=sphereUV(rotateBody(p,rotation));
    }else{
     if(ray.y>=-0.001){gl_FragColor=vec4(0.012,0.014,0.017,1.0);return;}
     p=eye+ray*(-eye.y/ray.y);uv=planeRotation*vec2(p.x,-p.z)*0.42+vec2(0.5);
    }
    bool before=split>=0.0&&(screen.x*0.5+0.5)<split;
    float rough=before?texture2D(originalRough,uv).r:texture2D(roughMap,uv).r;
    float spec=before?texture2D(originalSpec,uv).r:texture2D(specMap,uv).r;
    rough=clamp(rough*(before?1.0:roughGain),0.065,0.97);
    spec=clamp(spec*(before?1.0:specGain),0.0,3.0);
    vec3 local=texture2D(normalMap,uv).xyz*2.0-1.0;
    vec2 tilt=vec2(local.x,local.y*normalSign)*planeRotation*normalGain;
    vec3 n=normalize(vec3(tilt.x,max(local.z,0.2),-tilt.y));
    if(sphere){
     vec3 body=normalize(rotateBody(p,rotation));
     vec3 tangent=rotateWorld(normalize(vec3(-body.z,0.0,body.x)+vec3(0.00001,0.0,0.0)),rotation);
     vec3 bitangent=normalize(cross(geometric,tangent));
     n=normalize(geometric*max(local.z,0.2)+tangent*local.x*normalGain+bitangent*local.y*normalSign*normalGain);
    }
    vec3 v=normalize(eye-p);float nv=max(dot(n,v),0.001);
    float alpha=rough*rough;vec3 radiance=vec3(0.0);
    vec3 albedo=pow(texture2D(albedoMap,uv).rgb,vec3(2.2))*albedoOn;
    if(sphere){
     // Key lateral alta a 45 grados, relleno tenue y borde: esquema Rembrandt.
     radiance=rembrandtLight(n,v,vec3(-3.0,4.0,3.0),vec3(1.0,0.96,0.89)*7.0,rough,spec,albedo);
     radiance+=rembrandtLight(n,v,vec3(3.0,1.0,2.0),vec3(0.83,0.90,1.0)*0.65,rough,spec,albedo);
     radiance+=rembrandtLight(n,v,vec3(2.0,2.0,-3.0),vec3(0.9,0.96,1.0)*3.0,rough,spec,albedo);
     radiance+=albedo*0.08;
     radiance*=mix(0.65,1.0,texture2D(aoMap,uv).r);
     gl_FragColor=vec4(pow(aces(radiance),vec3(1.0/2.2)),edge);return;
    }
    // Prefiltrado analítico de la franja: evita puntos/ruido de muestreo a roughness bajo.
    // Aproximación separable del lóbulo GGX; cámara, luz y exposición se mantienen fijas.
    vec3 reflected=reflect(-v,n);
    if(reflected.z < -0.001){
     float distanceToLight=(-3.6-p.z)/reflected.z;
     if(distanceToLight>0.0){
      vec3 hit=p+reflected*distanceToLight;
      float width=max(0.015,alpha*distanceToLight*1.25);
      float area=coverage(-2.4,2.4,hit.x,width)*coverage(1.4,1.95,hit.y,width);
      float F=0.04+0.96*pow(1.0-nv,5.0);
      radiance=vec3(1.0,0.98,0.94)*F*spec*area*smith(nv,alpha)*12.0;
     }
    }
    // Con albedo negro este término es cero: conserva el plano aprobado.
    radiance+=albedo*(0.10+0.45*max(dot(n,normalize(vec3(-1.0,3.0,-2.0))),0.0));
    vec3 color=pow(aces(radiance*2.0),vec3(1.0/2.2));
    gl_FragColor=vec4(color,1.0);
   }`;
  const shader=(type,source)=>{const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){const reason=gl.getShaderInfoLog(s);gl.deleteShader(s);throw Error(reason)}return s};
  this.program=gl.createProgram();const vs=shader(gl.VERTEX_SHADER,vertex),fs=shader(gl.FRAGMENT_SHADER,fragment);
  gl.attachShader(this.program,vs);gl.attachShader(this.program,fs);gl.linkProgram(this.program);gl.deleteShader(vs);gl.deleteShader(fs);
  if(!gl.getProgramParameter(this.program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(this.program));
  gl.useProgram(this.program);this.buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.buffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
  const loc=gl.getAttribLocation(this.program,'position');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  this.channels=['roughMap','specMap','normalMap','originalRough','originalSpec','albedoMap','heightMap','aoMap'];
  this.uniforms={};for(const name of [...this.channels,'roughGain','specGain','normalSign','normalGain','split','aspect','geometry','rotation','rotationYaw','albedoOn','heightStrength','edgeWidth'])this.uniforms[name]=gl.getUniformLocation(this.program,name);
  this.neutralNormal=this.solid([128,128,255,255]);this.neutralSpec=this.solid([59,59,59,255]);this.neutralAlbedo=this.solid([0,0,0,255]);this.neutralHeight=this.solid([128,128,128,255]);
  this.neutralAO=this.solid([255,255,255,255]);
  this.params={roughness:1,specular:1,normal:.65,compare:false,split:.5,geometry:'plane',albedo:false,motion:true,height:0};this.angle=0;this.yaw=0;this.lastTime=null;
  this.motionTarget=[0,0];this.motionVelocity=[0,0];this.resetInteraction();
  this.motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
  this.onVisibility=()=>{this.lastTime=null;this.resetInteraction();if(document.hidden){cancelAnimationFrame(this.frame);this.frame=null;}else this.schedule();};
  this.onMotionPreference=()=>{this.lastTime=null;this.schedule()};document.addEventListener('visibilitychange',this.onVisibility);this.motionPreference.addEventListener('change',this.onMotionPreference);
  this.observer=new ResizeObserver(()=>{this.pointerRect=null;this.schedule()});this.observer.observe(canvas);
  canvas.addEventListener('pointerenter',()=>{this.pointerSample=null;this.pointerRect=canvas.getBoundingClientRect()});
  canvas.addEventListener('pointerleave',()=>{if(this.dragId===null)this.pointerSample=null});
  canvas.addEventListener('pointerdown',event=>{
   if(!this.interactive()||!event.isPrimary||event.button!==0)return;
   this.resetInteraction();this.dragId=event.pointerId;this.pointerRect=canvas.getBoundingClientRect();
   this.pointerSample={x:event.clientX,y:event.clientY,time:event.timeStamp};canvas.setPointerCapture(event.pointerId);
   canvas.classList.add('dragging-sphere');this.lastTime=null;event.preventDefault();event.stopPropagation();this.schedule();
  });
  canvas.addEventListener('pointermove',event=>this.followPointer(event));
  const release=event=>{if(this.dragId!==event.pointerId)return;this.resetInteraction();this.lastTime=null;this.schedule();event.stopPropagation()};
  canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);canvas.addEventListener('lostpointercapture',release);
  canvas.addEventListener('keydown',event=>{
   if(!this.interactive()||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key))return;
   event.preventDefault();
   if(event.key==='ArrowLeft'||event.key==='ArrowRight')this.yaw+=event.key==='ArrowLeft'?.18:-.18;
   else this.tilt(event.key==='ArrowUp'?-.15:.15);
   this.schedule();
  });
  canvas.addEventListener('webglcontextlost',event=>{if(this.destroyed)return;event.preventDefault();this.clear();this.lost=true;onLost?.()});
 }
 solid(pixel){const gl=this.gl,t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(pixel));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);return t}
 texture(url){
  if(!url)return Promise.resolve(null);if(this.cache.has(url))return this.cache.get(url).promise;
  const group=this.group,entry={texture:null};entry.promise=new Promise((resolve,reject)=>{
   const image=new Image();image.onload=()=>{
    if(group!==this.group||this.lost||this.destroyed){resolve(null);return;}
    const gl=this.gl,t=gl.createTexture();entry.texture=t;gl.bindTexture(gl.TEXTURE_2D,t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
    const powerOfTwo=(image.width&(image.width-1))===0&&(image.height&(image.height-1))===0;
    const wrap=powerOfTwo&&this.params.geometry==='plane'?gl.REPEAT:gl.CLAMP_TO_EDGE;
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrap);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wrap);
    if(powerOfTwo)gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,powerOfTwo?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);resolve(t);
   };image.onerror=()=>{this.cache.delete(url);reject(Error('No se pudo cargar el mapa de la vista interactiva.'))};image.src=url;
  });this.cache.set(url,entry);return entry.promise;
 }
 async configure(config){
  if(this.lost||this.destroyed)throw Error('Vista interactiva no disponible');
  if(this.group!==config.group){this.clear();this.group=config.group;}
  const epoch=++this.epoch;this.active=true;this.ready=false;
  const textures=await Promise.all([config.roughUrl,config.specUrl,config.normalUrl,config.originalRoughUrl,config.originalSpecUrl,config.albedoUrl,config.heightUrl,config.aoUrl].map(url=>this.texture(url)));
  if(epoch!==this.epoch||!this.active)return false;
  if(!textures[0]||!textures[3])throw Error('Falta el roughness de la vista.');
  this.textures=[textures[0],textures[1]||this.neutralSpec,textures[2]||this.neutralNormal,textures[3],textures[4]||this.neutralSpec,textures[5]||this.neutralAlbedo,textures[6]||this.neutralHeight,textures[7]||this.neutralAO];
  this.normalSign=config.normalDirectX?-1:1;this.ready=true;this.render();this.schedule();return true;
 }
 update(params){Object.assign(this.params,params);this.canvas.classList.add('interactive-preview');this.lastPaint=null;this.schedule();}
 interactive(){return this.active&&this.ready&&!this.lost&&!document.hidden;}
 tilt(delta){
  const limit=this.params.geometry==='plane'?1.1:1.23;
  this.angle=Math.max(-limit,Math.min(limit,this.angle+delta));
 }
 resetInteraction(){
  const id=this.dragId;this.dragId=null;this.pointerSample=null;this.pointerRect=null;
  this.motionTarget=[0,0];this.motionVelocity=[0,0];this.canvas.classList.remove('dragging-sphere');
  if(id!=null&&this.canvas.hasPointerCapture(id))this.canvas.releasePointerCapture(id);
 }
 followPointer(event){
  if(!this.interactive()||!event.isPrimary)return;
  const current={x:event.clientX,y:event.clientY,time:event.timeStamp},previous=this.pointerSample;this.pointerSample=current;
  if(!previous)return;
  const rect=this.pointerRect||(this.pointerRect=this.canvas.getBoundingClientRect());if(!rect.width||!rect.height)return;
  const dx=(current.x-previous.x)/rect.width,dy=(current.y-previous.y)/rect.height;
  if(this.dragId===event.pointerId){
   this.tilt(dy*(this.params.geometry==='plane'?1.8:Math.PI*2));this.yaw-=dx*Math.PI*2;event.preventDefault();this.schedule();return;
  }
  if(!this.moving()||event.pointerType==='touch')return;
  const elapsed=(current.time-previous.time)/1000;if(elapsed>.2||elapsed<0)return;
  const seconds=Math.max(1/120,elapsed),limit=value=>Math.max(-4.5,Math.min(4.5,value));
  this.motionTarget=[limit(-dx/seconds*.65),limit(dy/seconds*(this.params.geometry==='plane'?.28:.5))];this.schedule();
 }
 moving(){return this.dragId===null&&this.params.motion&&(!this.motionPreference.matches||this.params.forceMotion);}
 advance(seconds){
  // Dos respuestas amortiguadas: impulso rápido, velocidad con rampa y retorno sin saltos.
  const targetDecay=Math.exp(-seconds/.22),response=Math.exp(-seconds/.13),coupling=.22/(.22-.13);
  for(let i=0;i<2;i++){this.motionVelocity[i]=this.motionVelocity[i]*response+this.motionTarget[i]*(targetDecay-response)*coupling;this.motionTarget[i]*=targetDecay;}
  this.tilt(seconds*this.motionVelocity[1]);this.yaw=(this.yaw+seconds*(.2+this.motionVelocity[0]))%(Math.PI*2);
 }
 schedule(){
  if(!this.active||!this.ready||this.frame||document.hidden)return;
  this.frame=requestAnimationFrame(time=>{
   this.frame=null;
   const moving=this.moving();
   if(moving&&this.lastTime!==null)this.advance(Math.min(.05,(time-this.lastTime)/1000));
   this.lastTime=moving?time:null;
   if(!moving||this.lastPaint==null||time-this.lastPaint>=22){this.render();this.lastPaint=time;}
   if(moving)this.schedule();
  });
 }
 render(){
  if(!this.active||!this.ready||this.lost)return;
  const rect=this.canvas.getBoundingClientRect();if(!rect.width||!rect.height)return;
  const sphere=this.params.geometry==='sphere';
  const scale=Math.min((devicePixelRatio||1)*(sphere?1.35:1),sphere?1.9:1.45,(sphere?1220:840)/Math.max(rect.width,rect.height));
  const w=Math.max(1,Math.round(rect.width*scale)),h=Math.max(1,Math.round(rect.height*scale));
  if(this.canvas.width!==w||this.canvas.height!==h){this.canvas.width=w;this.canvas.height=h;}
  const gl=this.gl;gl.viewport(0,0,w,h);gl.useProgram(this.program);
  this.channels.forEach((name,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,this.textures[i]);gl.uniform1i(this.uniforms[name],i)});
  gl.uniform1f(this.uniforms.roughGain,this.params.roughness);gl.uniform1f(this.uniforms.specGain,this.params.specular);
  gl.uniform1f(this.uniforms.normalSign,this.normalSign);gl.uniform1f(this.uniforms.normalGain,this.params.normal);gl.uniform1f(this.uniforms.aspect,w/h);
  gl.uniform1f(this.uniforms.split,this.params.compare?this.params.split:-1);
  gl.uniform1f(this.uniforms.geometry,this.params.geometry==='sphere'?1:0);gl.uniform1f(this.uniforms.rotation,this.angle);gl.uniform1f(this.uniforms.rotationYaw,this.yaw);
  gl.uniform1f(this.uniforms.albedoOn,this.params.albedo?1:0);gl.uniform1f(this.uniforms.heightStrength,this.params.height||0);
  gl.uniform1f(this.uniforms.edgeWidth,3.2/Math.min(w,h));
  gl.drawArrays(gl.TRIANGLES,0,6);this.canvas.dispatchEvent(new Event('reflectionframe'));
 }
 clear(){this.epoch++;this.group=null;this.active=false;this.ready=false;this.angle=0;this.yaw=0;this.lastTime=null;this.resetInteraction();cancelAnimationFrame(this.frame);this.frame=null;
  for(const entry of this.cache.values())if(entry.texture)this.gl.deleteTexture(entry.texture);this.cache.clear();this.textures=null;}
 pause(){this.active=false;this.lastTime=null;this.resetInteraction();cancelAnimationFrame(this.frame);this.frame=null;}
 destroy(){
  this.destroyed=true;
  this.clear();
  this.observer.disconnect();
  document.removeEventListener('visibilitychange',this.onVisibility);
  this.motionPreference.removeEventListener('change',this.onMotionPreference);
  this.gl.deleteProgram(this.program);
  this.gl.deleteBuffer(this.buffer);
  for(const texture of [this.neutralNormal,this.neutralSpec,this.neutralAlbedo,this.neutralHeight,this.neutralAO])this.gl.deleteTexture(texture);
  this.gl.getExtension('WEBGL_lose_context')?.loseContext();
 }
};
