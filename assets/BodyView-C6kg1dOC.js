import{_ as e,t,x}from"./main-DqpxqMxG.js";import{C,O,i,j,l,n,r,s,w,x as f}from"./stage-Cy81Dy2u.js";var p=x(),m=t();function h({body:t,marked:x,photos:h,turning:g,onDrawn:_}){let v=p.useRef(null),y=x.join(),b=p.useRef(!1);return p.useEffect(()=>{let e=v.current,x=new s({canvas:e,antialias:!0,alpha:!0}),{scene:p,figure:m,skin:c,box:S,used:u}=r(t,y?y.split(`,`):[]),d=S.max.y,T=[...u,x],E=new f(24,1,10,2e3),D=new j(0,d/2,0);E.position.set(110,d*.6,460);let a=new i(E,e);a.target.copy(D),a.enablePan=!1,a.enableZoom=!1,e.style.touchAction=`pan-y`;let k=()=>x.render(p,E);a.addEventListener(`change`,k);let A=0,o=()=>{a.update(),A=requestAnimationFrame(o)};g&&!b.current&&!matchMedia(`(prefers-reduced-motion: reduce)`).matches&&(a.autoRotate=!0,a.autoRotateSpeed=3.2,A=requestAnimationFrame(o)),a.addEventListener(`start`,()=>{cancelAnimationFrame(A),a.autoRotate=!1,b.current=!0});let M=!1;h&&(async()=>{c.setAttribute(`colour`,new l(new Uint8Array(n(t.colours)),3,!0));let e={};if(await Promise.all(Object.entries(t.textures).map(async([t,x])=>{let i=new Image;i.src=x,await i.decode();let j=new O(i);j.colorSpace=C,j.flipY=!1,j.needsUpdate=!0,j.anisotropy=4,e[t]=j})),M)return Object.values(e).forEach(e=>e.dispose());t.layers.forEach(({place:e,weight:t},x)=>{let C=new Float32Array(n(e)),O=new Float32Array(n(t)),i=new Float32Array(O.length*3);O.forEach((e,t)=>i.set([C[2*t],C[2*t+1],e],3*t)),c.setAttribute(`layer${x}`,new l(i,3))});let x=function(e,t){let x=t=>Array.from({length:e},(e,x)=>t(x)).join(`
`);return new w({uniforms:Object.fromEntries(t.map((e,t)=>[`photo${t}`,{value:e}])),vertexShader:`
      attribute vec3 colour;
      varying vec3 vColour; varying vec3 vNormal;
      ${x(e=>`attribute vec3 layer${e}; varying vec3 vLayer${e};`)}
      void main() {
        vColour = pow(colour, vec3(2.2)); vNormal = normalMatrix * normal;
        ${x(e=>`vLayer${e} = layer${e};`)}
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,fragmentShader:`
      varying vec3 vColour; varying vec3 vNormal;
      ${x(e=>`uniform sampler2D photo${e}; varying vec3 vLayer${e};`)}
      void main() {
        vec3 sum = vColour * 0.02; float total = 0.02;
        ${x(e=>`sum += texture2D(photo${e}, vLayer${e}.xy).rgb * vLayer${e}.z; total += vLayer${e}.z;`)}
        // Fotot har redan sitt ljus. Lite skugga i kanten visar formen.
        float light = 0.72 + 0.32 * max(0.0, normalize(vNormal).z);
        gl_FragColor = vec4(sum / total * light, 1.0);
        #include <colorspace_fragment>
      }`,polygonOffset:!0,polygonOffsetFactor:3,polygonOffsetUnits:3})}(t.layers.length,t.layers.map(({photo:t})=>e[t]));m.material=x,T.push(x,...Object.values(e)),k()})().catch(e=>_(`fotona kunde inte läggas på: ${e}`));let N=!1,P=()=>_(`grafiken försvann`);e.addEventListener(`webglcontextlost`,P);let F=new ResizeObserver(()=>{let{clientWidth:t,clientHeight:C}=e;if(!t||!C)return;x.setPixelRatio(Math.min(devicePixelRatio,2)),x.setSize(t,C,!1),E.aspect=t/C;let O=Math.max(475,86/(Math.tan(E.fov*Math.PI/360)*E.aspect));if(E.position.sub(D).setLength(O).add(D),E.updateProjectionMatrix(),k(),N)return;N=!0;let i=x.getContext(),j=new Uint8Array(4);i.readPixels(e.width>>1,e.height>>1,1,1,i.RGBA,i.UNSIGNED_BYTE,j),_(`kroppen ritad ${t}x${C}, mitten ${j.join(` `)}, topp ${Math.round(e.getBoundingClientRect().top)} av ${innerHeight}`)});return F.observe(e),a.update(),()=>{M=!0,cancelAnimationFrame(A),F.disconnect(),e.removeEventListener(`webglcontextlost`,P),a.dispose(),T.forEach(e=>e.dispose())}},[t,y,h,g]),m.jsx(`canvas`,{ref:v,className:`body-view`,role:`img`,"aria-label":e(`scan.view`)})}export{h as default};