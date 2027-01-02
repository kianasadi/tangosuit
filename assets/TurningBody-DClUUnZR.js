import{t as e,x as t}from"./main-m-FMqZW-.js";import{A as n,C as o,D as i,E as a,M as r,N as s,S as c,T as l,_ as u,a as d,b,c as S,d as ee,f,g,h,i as _,j,k,m,o as x,p,r as C,s as O,t as T,u as E,v as D,w,x as te,y as ne}from"./stage-Cy81Dy2u.js";import{t as re}from"./Site-8Y27ECwu.js";var y=t(),A=new S,v=new j,M=class extends p{constructor(){super(),this.isLineSegmentsGeometry=!0,this.type=`LineSegmentsGeometry`,this.setIndex([0,2,1,2,3,1,2,4,3,4,5,3,4,6,5,6,7,5]),this.setAttribute(`position`,new f([-1,2,0,1,2,0,-1,1,0,1,1,0,-1,0,0,1,0,0,-1,-1,0,1,-1,0],3)),this.setAttribute(`uv`,new f([-1,2,1,2,-1,1,1,1,-1,-1,1,-1,-1,-2,1,-2],2))}applyMatrix4(e){let t=this.attributes.instanceStart,n=this.attributes.instanceEnd;return t!==void 0&&(t.applyMatrix4(e),n.applyMatrix4(e),t.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}setPositions(e){let t;e instanceof Float32Array?t=e:Array.isArray(e)&&(t=new Float32Array(e));let n=this.attributes.instanceStart;if(n!==void 0&&n.count===t.length/6)n.data.array=t,n.data.needsUpdate=!0;else{let e=new m(t,6,1);this.setAttribute(`instanceStart`,new h(e,3,0)),this.setAttribute(`instanceEnd`,new h(e,3,3))}return this.instanceCount=this.attributes.instanceStart.count,this.computeBoundingBox(),this.computeBoundingSphere(),this}setColors(e){let t;e instanceof Float32Array?t=e:Array.isArray(e)&&(t=new Float32Array(e));let n=this.attributes.instanceColorStart;if(n!==void 0&&n.count===t.length/6)n.data.array=t,n.data.needsUpdate=!0;else{let e=new m(t,6,1);this.setAttribute(`instanceColorStart`,new h(e,3,0)),this.setAttribute(`instanceColorEnd`,new h(e,3,3))}return this}fromWireframeGeometry(e){return this.setPositions(e.attributes.position.array),this}fromEdgesGeometry(e){return this.setPositions(e.attributes.position.array),this}fromMesh(e){return this.fromWireframeGeometry(new s(e.geometry)),this}fromLineSegments(e){let t=e.geometry;return this.setPositions(t.attributes.position.array),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new S);let e=this.attributes.instanceStart,t=this.attributes.instanceEnd;e!==void 0&&t!==void 0&&(this.boundingBox.setFromBufferAttribute(e),A.setFromBufferAttribute(t),this.boundingBox.union(A))}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new l),this.boundingBox===null&&this.computeBoundingBox();let e=this.attributes.instanceStart,t=this.attributes.instanceEnd;if(e!==void 0&&t!==void 0){let n=this.boundingSphere.center;this.boundingBox.getCenter(n);let r=0;for(let i=0,a=e.count;i<a;i++)v.fromBufferAttribute(e,i),r=Math.max(r,n.distanceToSquared(v)),v.fromBufferAttribute(t,i),r=Math.max(r,n.distanceToSquared(v));this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error(`THREE.LineSegmentsGeometry.computeBoundingSphere(): Computed radius is NaN. The instanced position data is likely to have NaN values.`,this)}}toJSON(){}};x.line={worldUnits:{value:1},linewidth:{value:1},resolution:{value:new n},dashOffset:{value:0},dashScale:{value:1},dashSize:{value:1},gapSize:{value:1}},d.line={uniforms:k.merge([x.common,x.fog,x.line]),vertexShader:`
		#include <common>
		#include <color_pars_vertex>
		#include <fog_pars_vertex>
		#include <logdepthbuf_pars_vertex>
		#include <clipping_planes_pars_vertex>

		uniform float linewidth;
		uniform vec2 resolution;

		attribute vec3 instanceStart;
		attribute vec3 instanceEnd;

		attribute vec3 instanceColorStart;
		attribute vec3 instanceColorEnd;

		#ifdef WORLD_UNITS

			varying vec4 worldPos;
			varying vec3 worldStart;
			varying vec3 worldEnd;

			#ifdef USE_DASH

				varying vec2 vUv;

			#endif

		#else

			varying vec2 vUv;

		#endif

		#ifdef USE_DASH

			uniform float dashScale;
			attribute float instanceDistanceStart;
			attribute float instanceDistanceEnd;
			varying float vLineDistance;

		#endif

		float trimSegmentAlpha( const in vec4 start, const in vec4 end ) {

			// compute the interpolation factor needed to trim the segment so it terminates
			// between the camera plane and the near plane

			// conservative estimate of the near plane
			float a = projectionMatrix[ 2 ][ 2 ]; // 3nd entry in 3th column
			float b = projectionMatrix[ 3 ][ 2 ]; // 3nd entry in 4th column

			// we need different nearEstimate formula for reversed and default depth buffer
			// a is positive with a reversed depth buffer so it can be used for controlling the code flow
			float nearEstimate = ( a > 0.0 ) ? ( - b / ( a + 1.0 ) ) : ( - 0.5 * b / a );

			return ( nearEstimate - start.z ) / ( end.z - start.z );

		}

		void main() {

			#ifdef USE_COLOR

				vColor.xyz = ( position.y < 0.5 ) ? instanceColorStart : instanceColorEnd;

			#endif

			float aspect = resolution.x / resolution.y;

			// camera space
			vec4 start = modelViewMatrix * vec4( instanceStart, 1.0 );
			vec4 end = modelViewMatrix * vec4( instanceEnd, 1.0 );

			#ifdef USE_DASH

				float lineDistanceStart = dashScale * instanceDistanceStart;
				float lineDistanceEnd = dashScale * instanceDistanceEnd;

			#endif

			#ifdef WORLD_UNITS

				worldStart = start.xyz;
				worldEnd = end.xyz;

			#else

				vUv = uv;

			#endif

			// special case for perspective projection, and segments that terminate either in, or behind, the camera plane
			// clearly the gpu firmware has a way of addressing this issue when projecting into ndc space
			// but we need to perform ndc-space calculations in the shader, so we must address this issue directly
			// perhaps there is a more elegant solution -- WestLangley

			bool perspective = ( projectionMatrix[ 2 ][ 3 ] == - 1.0 ); // 4th entry in the 3rd column

			if ( perspective ) {

				if ( start.z < 0.0 && end.z >= 0.0 ) {

					float alpha = trimSegmentAlpha( start, end );
					end.xyz = mix( start.xyz, end.xyz, alpha );

					#ifdef USE_DASH

						lineDistanceEnd = mix( lineDistanceStart, lineDistanceEnd, alpha );

					#endif

				} else if ( end.z < 0.0 && start.z >= 0.0 ) {

					float alpha = trimSegmentAlpha( end, start );
					start.xyz = mix( end.xyz, start.xyz, alpha );

					#ifdef USE_DASH

						lineDistanceStart = mix( lineDistanceEnd, lineDistanceStart, alpha );

					#endif

				}

			}

			#ifdef USE_DASH

				vLineDistance = ( position.y < 0.5 ) ? lineDistanceStart : lineDistanceEnd;
				vUv = uv;

			#endif

			// clip space
			vec4 clipStart = projectionMatrix * start;
			vec4 clipEnd = projectionMatrix * end;

			// ndc space
			vec3 ndcStart = clipStart.xyz / clipStart.w;
			vec3 ndcEnd = clipEnd.xyz / clipEnd.w;

			// direction
			vec2 dir = ndcEnd.xy - ndcStart.xy;

			// account for clip-space aspect ratio
			dir.x *= aspect;
			dir = normalize( dir );

			#ifdef WORLD_UNITS

				vec3 worldDir = normalize( end.xyz - start.xyz );
				vec3 tmpFwd = perspective ? normalize( mix( start.xyz, end.xyz, 0.5 ) ) : vec3( 0.0, 0.0, - 1.0 );
				vec3 worldUp = normalize( cross( worldDir, tmpFwd ) );
				vec3 worldFwd = cross( worldDir, worldUp );
				worldPos = position.y < 0.5 ? start: end;

				// height offset
				float hw = linewidth * 0.5;
				worldPos.xyz += position.x < 0.0 ? hw * worldUp : - hw * worldUp;

				// don't extend the line if we're rendering dashes because we
				// won't be rendering the endcaps
				#ifndef USE_DASH

					// cap extension
					worldPos.xyz += position.y < 0.5 ? - hw * worldDir : hw * worldDir;

					// add width to the box
					worldPos.xyz += worldFwd * hw;

					// endcaps
					if ( position.y > 1.0 || position.y < 0.0 ) {

						worldPos.xyz -= worldFwd * 2.0 * hw;

					}

				#endif

				// project the worldpos
				vec4 clip = projectionMatrix * worldPos;

				// shift the depth of the projected points so the line
				// segments overlap neatly
				vec3 clipPose = ( position.y < 0.5 ) ? ndcStart : ndcEnd;

				// only shift the depth of vertices in front of the camera (#35137)
				if ( clip.w > 0.0 ) clip.z = clipPose.z * clip.w;

			#else

				vec2 offset = vec2( dir.y, - dir.x );
				// undo aspect ratio adjustment
				dir.x /= aspect;
				offset.x /= aspect;

				// sign flip
				if ( position.x < 0.0 ) offset *= - 1.0;

				// endcaps
				if ( position.y < 0.0 ) {

					offset += - dir;

				} else if ( position.y > 1.0 ) {

					offset += dir;

				}

				// adjust for linewidth
				offset *= linewidth;

				// adjust for clip-space to screen-space conversion // maybe resolution should be based on viewport ...
				offset /= resolution.y;

				// select end
				vec4 clip = ( position.y < 0.5 ) ? clipStart : clipEnd;

				// back to clip space
				offset *= clip.w;

				clip.xy += offset;

			#endif

			gl_Position = clip;

			vec4 mvPosition = ( position.y < 0.5 ) ? start : end; // this is an approximation

			#include <logdepthbuf_vertex>
			#include <clipping_planes_vertex>
			#include <fog_vertex>

		}
		`,fragmentShader:`
		uniform vec3 diffuse;
		uniform float opacity;
		uniform float linewidth;

		#ifdef USE_DASH

			uniform float dashOffset;
			uniform float dashSize;
			uniform float gapSize;

		#endif

		varying float vLineDistance;

		#ifdef WORLD_UNITS

			varying vec4 worldPos;
			varying vec3 worldStart;
			varying vec3 worldEnd;

			#ifdef USE_DASH

				varying vec2 vUv;

			#endif

		#else

			varying vec2 vUv;

		#endif

		#include <common>
		#include <color_pars_fragment>
		#include <fog_pars_fragment>
		#include <logdepthbuf_pars_fragment>
		#include <clipping_planes_pars_fragment>

		vec2 closestLineToLine(vec3 p1, vec3 p2, vec3 p3, vec3 p4) {

			float mua;
			float mub;

			vec3 p13 = p1 - p3;
			vec3 p43 = p4 - p3;

			vec3 p21 = p2 - p1;

			float d1343 = dot( p13, p43 );
			float d4321 = dot( p43, p21 );
			float d1321 = dot( p13, p21 );
			float d4343 = dot( p43, p43 );
			float d2121 = dot( p21, p21 );

			float denom = d2121 * d4343 - d4321 * d4321;

			float numer = d1343 * d4321 - d1321 * d4343;

			mua = numer / denom;
			mua = clamp( mua, 0.0, 1.0 );
			mub = ( d1343 + d4321 * ( mua ) ) / d4343;
			mub = clamp( mub, 0.0, 1.0 );

			return vec2( mua, mub );

		}

		void main() {

			float alpha = opacity;
			vec4 diffuseColor = vec4( diffuse, alpha );

			#include <clipping_planes_fragment>

			#ifdef USE_DASH

				if ( vUv.y < - 1.0 || vUv.y > 1.0 ) discard; // discard endcaps

				if ( mod( vLineDistance + dashOffset, dashSize + gapSize ) > dashSize ) discard; // todo - FIX

			#endif

			#ifdef WORLD_UNITS

				float len;

				if ( isOrthographic ) {

					// View rays are parallel to the z axis so the distance reduces to camera-space XY
					vec2 lineDir = worldEnd.xy - worldStart.xy;
					float t = clamp( dot( worldPos.xy - worldStart.xy, lineDir ) / dot( lineDir, lineDir ), 0.0, 1.0 );
					len = length( worldStart.xy + lineDir * t - worldPos.xy );

				} else {

					// Find the closest points on the view ray and the line segment
					vec3 rayEnd = normalize( worldPos.xyz ) * 1e5;
					vec3 lineDir = worldEnd - worldStart;
					vec2 params = closestLineToLine( worldStart, worldEnd, vec3( 0.0, 0.0, 0.0 ), rayEnd );

					vec3 p1 = worldStart + lineDir * params.x;
					vec3 p2 = rayEnd * params.y;
					vec3 delta = p1 - p2;
					len = length( delta );

				}

				float norm = len / linewidth;

				#ifndef USE_DASH

					#ifdef USE_ALPHA_TO_COVERAGE

						float dnorm = fwidth( norm );
						alpha = 1.0 - smoothstep( 0.5 - dnorm, 0.5 + dnorm, norm );

					#else

						if ( norm > 0.5 ) {

							discard;

						}

					#endif

				#endif

			#else

				#ifdef USE_ALPHA_TO_COVERAGE

					// artifacts appear on some hardware if a derivative is taken within a conditional
					float a = vUv.x;
					float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
					float len2 = a * a + b * b;
					float dlen = fwidth( len2 );

					if ( abs( vUv.y ) > 1.0 ) {

						alpha = 1.0 - smoothstep( 1.0 - dlen, 1.0 + dlen, len2 );

					}

				#else

					if ( abs( vUv.y ) > 1.0 ) {

						float a = vUv.x;
						float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
						float len2 = a * a + b * b;

						if ( len2 > 1.0 ) discard;

					}

				#endif

			#endif

			#include <logdepthbuf_fragment>
			#include <color_fragment>

			gl_FragColor = vec4( diffuseColor.rgb, alpha );

			#include <tonemapping_fragment>
			#include <colorspace_fragment>
			#include <fog_fragment>
			#include <premultiplied_alpha_fragment>

		}
		`};var N=class extends w{constructor(e){super({type:`LineMaterial`,uniforms:k.clone(d.line.uniforms),vertexShader:d.line.vertexShader,fragmentShader:d.line.fragmentShader,clipping:!0}),this.isLineMaterial=!0,this.setValues(e)}get color(){return this.uniforms.diffuse.value}set color(e){this.uniforms.diffuse.value=e}get worldUnits(){return`WORLD_UNITS`in this.defines}set worldUnits(e){e===!0!==this.worldUnits&&(this.needsUpdate=!0),e===!0?this.defines.WORLD_UNITS=``:delete this.defines.WORLD_UNITS}get linewidth(){return this.uniforms.linewidth.value}set linewidth(e){this.uniforms.linewidth&&(this.uniforms.linewidth.value=e)}get dashed(){return`USE_DASH`in this.defines}set dashed(e){e===!0!==this.dashed&&(this.needsUpdate=!0),e===!0?this.defines.USE_DASH=``:delete this.defines.USE_DASH}get dashScale(){return this.uniforms.dashScale.value}set dashScale(e){this.uniforms.dashScale.value=e}get dashSize(){return this.uniforms.dashSize.value}set dashSize(e){this.uniforms.dashSize.value=e}get dashOffset(){return this.uniforms.dashOffset.value}set dashOffset(e){this.uniforms.dashOffset.value=e}get gapSize(){return this.uniforms.gapSize.value}set gapSize(e){this.uniforms.gapSize.value=e}get opacity(){return this.uniforms.opacity.value}set opacity(e){this.uniforms&&(this.uniforms.opacity.value=e)}get resolution(){return this.uniforms.resolution.value}set resolution(e){this.uniforms.resolution.value.copy(e)}get alphaToCoverage(){return`USE_ALPHA_TO_COVERAGE`in this.defines}set alphaToCoverage(e){this.defines&&(e===!0!==this.alphaToCoverage&&(this.needsUpdate=!0),e===!0?this.defines.USE_ALPHA_TO_COVERAGE=``:delete this.defines.USE_ALPHA_TO_COVERAGE)}},P=new r,F=new j,I=new j,L=new r,R=new r,z=new r,B=new j,V=new D,H=new g,U=new j,W=new S,G=new l,K=new r,q,J;function Y(e,t,n){return K.set(0,0,-t,1).applyMatrix4(e.projectionMatrix),K.multiplyScalar(1/K.w),K.x=J/n.width,K.y=J/n.height,K.applyMatrix4(e.projectionMatrixInverse),K.multiplyScalar(1/K.w),Math.abs(Math.max(K.x,K.y))}var ie=class extends ne{constructor(e=new M,t=new N({color:Math.random()*0xffffff})){super(e,t),this.isLineSegments2=!0,this.type=`LineSegments2`}computeLineDistances(){let e=this.geometry,t=e.attributes.instanceStart,n=e.attributes.instanceEnd,r=new Float32Array(2*t.count);for(let e=0,i=0,a=t.count;e<a;e++,i+=2)F.fromBufferAttribute(t,e),I.fromBufferAttribute(n,e),r[i]=i===0?0:r[i-1],r[i+1]=r[i]+F.distanceTo(I);let i=e.attributes.instanceDistanceStart;if(i!==void 0&&i.count===t.count)i.data.array=r,i.data.needsUpdate=!0;else{let t=new m(r,2,1);e.setAttribute(`instanceDistanceStart`,new h(t,1,0)),e.setAttribute(`instanceDistanceEnd`,new h(t,1,1))}return this}raycast(e,t){let n=this.material.worldUnits,r=e.camera;if(r===null&&!n&&console.error(`LineSegments2: "Raycaster.camera" needs to be set in order to raycast against LineSegments2 while worldUnits is set to false.`),n===!1&&(this.material.resolution.x===0||this.material.resolution.y===0))return;let i=e.params.Line2===void 0?0:e.params.Line2.threshold||0;q=e.ray;let a=this.matrixWorld,o=this.geometry,s=this.material,c,l;J=s.linewidth+i,o.boundingSphere===null&&o.computeBoundingSphere(),G.copy(o.boundingSphere).applyMatrix4(a),c=n?J*.5:Y(r,Math.max(r.near,G.distanceToPoint(q.origin)),s.resolution),G.radius+=c,q.intersectsSphere(G)!==!1&&(o.boundingBox===null&&o.computeBoundingBox(),W.copy(o.boundingBox).applyMatrix4(a),l=n?J*.5:Y(r,Math.max(r.near,W.distanceToPoint(q.origin)),s.resolution),W.expandByScalar(l),q.intersectsBox(W)!==!1&&(n?function(e,t){let n=e.matrixWorld,r=e.geometry,i=r.attributes.instanceStart,a=r.attributes.instanceEnd,o=Math.min(r.instanceCount,i.count);for(let r=0,s=o;r<s;r++){H.start.fromBufferAttribute(i,r),H.end.fromBufferAttribute(a,r),H.applyMatrix4(n);let o=new j,s=new j;q.distanceSqToSegment(H.start,H.end,s,o),s.distanceTo(o)<J*.5&&t.push({point:s,pointOnLine:o,distance:q.origin.distanceTo(s),object:e,face:null,faceIndex:r,uv:null,uv1:null})}}(this,t):function(e,t,n){let r=t.projectionMatrix,i=e.material.resolution,a=e.matrixWorld,o=e.geometry,s=o.attributes.instanceStart,c=o.attributes.instanceEnd,l=Math.min(o.instanceCount,s.count),d=-t.near;q.at(1,z),z.w=1,z.applyMatrix4(t.matrixWorldInverse),z.applyMatrix4(r),z.multiplyScalar(1/z.w),z.x*=i.x/2,z.y*=i.y/2,z.z=0,B.copy(z),V.multiplyMatrices(t.matrixWorldInverse,a);for(let t=0,o=l;t<o;t++){if(L.fromBufferAttribute(s,t),R.fromBufferAttribute(c,t),L.w=1,R.w=1,L.applyMatrix4(V),R.applyMatrix4(V),L.z>d&&R.z>d)continue;if(L.z>d){let e=L.z-R.z,t=(L.z-d)/e;L.lerp(R,t)}else if(R.z>d){let e=R.z-L.z,t=(R.z-d)/e;R.lerp(L,t)}L.applyMatrix4(r),R.applyMatrix4(r),L.multiplyScalar(1/L.w),R.multiplyScalar(1/R.w),L.x*=i.x/2,L.y*=i.y/2,R.x*=i.x/2,R.y*=i.y/2,H.start.copy(L),H.start.z=0,H.end.copy(R),H.end.z=0;let o=H.closestPointToPointParameter(B,!0);H.at(o,U);let l=u.lerp(L.z,R.z,o),b=l>=-1&&l<=1,S=B.distanceTo(U)<J*.5;if(b&&S){H.start.fromBufferAttribute(s,t),H.end.fromBufferAttribute(c,t),H.start.applyMatrix4(a),H.end.applyMatrix4(a);let r=new j,i=new j;q.distanceSqToSegment(H.start,H.end,i,r),n.push({point:i,pointOnLine:r,distance:q.origin.distanceTo(i),object:e,face:null,faceIndex:t,uv:null,uv1:null})}}}(this,r,t)))}onBeforeRender(e){let t=this.material.uniforms;t&&t.resolution&&(e.getViewport(P),this.material.uniforms.resolution.value.set(P.z,P.w))}},ae=class extends M{constructor(){super(),this.isLineGeometry=!0,this.type=`LineGeometry`}setPositions(e){let t=e.length-3,n=new Float32Array(2*t);for(let r=0;r<t;r+=3)n[2*r]=e[r],n[2*r+1]=e[r+1],n[2*r+2]=e[r+2],n[2*r+3]=e[r+3],n[2*r+4]=e[r+4],n[2*r+5]=e[r+5];return super.setPositions(n),this}setColors(e){let t=e.length-3,n=new Float32Array(2*t);for(let r=0;r<t;r+=3)n[2*r]=e[r],n[2*r+1]=e[r+1],n[2*r+2]=e[r+2],n[2*r+3]=e[r+3],n[2*r+4]=e[r+4],n[2*r+5]=e[r+5];return super.setColors(n),this}setFromPoints(e){let t=e.length-1,n=new Float32Array(6*t);for(let r=0;r<t;r++)n[6*r]=e[r].x,n[6*r+1]=e[r].y,n[6*r+2]=e[r].z||0,n[6*r+3]=e[r+1].x,n[6*r+4]=e[r+1].y,n[6*r+5]=e[r+1].z||0;return super.setPositions(n),this}fromLine(e){let t=e.geometry;return this.setPositions(t.attributes.position.array),this}},oe=class extends ie{constructor(e=new ae,t=new N({color:Math.random()*0xffffff})){super(e,t),this.isLine2=!0,this.type=`Line2`}},se={neck:`front`,chest:`front`,waist:`front`,trouserWaist:`front`,hips:`front`,thigh:`front`,upperArm:`front`,wrist:`front`,outseam:`front`,jacketLength:`front`,rise:`side`,shoulders:`back`,backLength:`back`,sleeve:`back`},ce=new Set([`waist`,`thigh`]),le=.4,X=e(),Z=`#64202e`,ue=20,de={front:0,side:Math.PI/2,back:Math.PI},et={outseam:1.95,rise:1.95,wrist:.45,upperArm:.45,thigh:.3,jacketLength:-.3,sleeve:2.7};function tt(e,t){let n=document.createElement(`canvas`);n.width=n.height=128;let r=n.getContext(`2d`);r.beginPath(),r.arc(64,64,56,0,2*Math.PI),r.fillStyle=t?Z:`#fff`,r.fill(),r.lineWidth=7,r.strokeStyle=Z,r.stroke(),r.fillStyle=t?`#fff`:Z,r.font=`600 66px "Schibsted Grotesk Variable", sans-serif`,r.textAlign=`center`,r.textBaseline=`middle`,r.fillText(String(e),64,68);let i=new E(n);return i.colorSpace=o,i}function Q({body:e,tapes:t,label:n,numberOf:r,pointed:o,guided:s,resting:l,onPoint:u,children:d}){let S=y.useRef(null),f=y.useRef(null),g=y.useRef({pointed:o,guided:s,resting:l,onPoint:u}),h=y.useRef(()=>{}),k=JSON.stringify(t);return y.useEffect(()=>{g.current={pointed:o,guided:s,resting:l,onPoint:u},h.current()}),y.useEffect(()=>{let t=S.current,n=new O({canvas:t,antialias:!0,alpha:!0}),{scene:o,figure:s,skin:l,box:u,used:d}=C({...e,lines:{}}),m=new j(0,(u.max.y+u.min.y)/2,0),x=new te(20,1,10,3e3);x.position.set(0,m.y+30,600);let p=[];o.traverse(e=>{e instanceof ee&&p.push([e,e.position.clone()])});let E=function(e,t,n){let r=new b({side:2}),i=new ne(e,r),a=(e,t)=>new c(e,t).intersectObject(i)[0]?.point,o=(e,t,n)=>{let r=new j().setComponent(n,1),i=Math.max(2,Math.ceil(t/2)),o=-1/0;return Array.from({length:i+1},(s,c)=>{let l=new j(...e);l.y-=t*c/i;let u=a(l,r);return u&&u.getComponent(n)<30&&(o=Math.max(o,u.getComponent(n)+le)),Number.isFinite(o)&&l.setComponent(n,o),l.toArray()})},s=e=>{let t=new j(0,.45,-1).normalize();return e.flatMap((t,n)=>n===e.length-1?[t]:Array.from({length:12},(r,i)=>t.map((t,r)=>t+(e[n+1][r]-t)*i/12))).map(e=>{let n=new j(...e),r=a(n.clone().addScaledVector(t,14),t.clone().negate());return r&&r.distanceTo(n)<12?r.addScaledVector(t,le).toArray():e})},{neck:l,trouserWaist:u,outseam:d}=t,S={...t};if(l?.length&&(S.jacketLength=o([Math.min(...l.map(([e])=>e))-1.5,Math.max(...l.map(([,e])=>e))-3,0],n.jacketLength??74,2)),u?.length){let e=u.map(([,,e])=>e);S.rise=o([8,u[0][1],(Math.min(...e)+Math.max(...e))/2],n.rise??27,0)}d?.length&&(S.outseam=o([8,d[0][1],d[0][2]],d[0][1],0));for(let e of[`shoulders`,`sleeve`])S[e]?.length&&(S[e]=s(S[e]));return r.dispose(),re.flatMap(({id:e})=>{let t=S[e];if(!t?.length)return[];let n=!T.has(e)&&e!==`jacketLength`&&e!==`rise`,r=n?function(e){let t=e.reduce(([t,n],[r],i)=>[r<e[t][0]?i:t,r>e[n][0]?i:n],[0,0]),n=(t,n)=>Array.from({length:(n-t+e.length)%e.length+1},(n,r)=>e[(t+r)%e.length]),r=[n(t[0],t[1]),n(t[1],t[0])],i=e=>e.reduce((e,[,,t])=>e+t,0)/e.length;return i(r[0])>i(r[1])?r[0]:r[1]}(t):t,i=e===`shoulders`?.25:e===`jacketLength`?.42:.5,a=n?r.reduce((t,n)=>(e===`upperArm`||e===`wrist`?n[1]>t[1]:ce.has(e)?n[0]>t[0]:n[0]<t[0])?n:t):r[Math.round((r.length-1)*i)];return[{id:e,side:se[e],line:t,round:n,seen:r,anchor:a}]})}(l,e.lines,JSON.parse(k)).map(e=>{let t=new ae().setPositions((e.round?[...e.line,e.line[0]]:e.line).flat()),n=new N({color:Z,linewidth:1.6,transparent:!0}),s=new oe(t,n);s.computeLineDistances();let c=tt(r(e.id),!1),l=tt(r(e.id),!0),u=new i({map:c,transparent:!0,depthTest:!1,sizeAttenuation:!1}),b=new a(u);return b.renderOrder=2,b.position.set(...e.anchor),o.add(s,b),d.push(t,n,c,l,u),{...e,line:e.round?[...e.line,e.line[0]]:e.line,drawn:s,ink:n,number:b,paint:u,plain:c,filled:l}}),D=new _(x,t);D.target.copy(m),D.enablePan=!1,D.enableZoom=!1,D.minPolarAngle=Math.PI*.36,D.maxPolarAngle=Math.PI*.56,t.style.touchAction=`pan-y`;let w=matchMedia(`(prefers-reduced-motion: reduce)`).matches,y=new j(0,1,0),A=new j,[v,M,P,F,I]=[0,0,!0,!1,!1],L,R,z,[B,V,H]=[600,!1,!1],U=new c,W=new j,G=(e,t)=>{let n=W.set(...e).sub(x.position).length();U.set(x.position,W.normalize());let r=U.intersectObject(s)[0];return!!r&&r.distance<n-t},[K,q]=[0,E.length],J=e=>{for(;e&&q;e--,q--){let{number:e,anchor:t}=E[K=(K+1)%E.length];e.visible=!G(t,3)}},Y=([e,n,r])=>(A.set(e,n,r).project(x),[(A.x+1)/2*t.clientWidth,(1-A.y)/2*t.clientHeight]),ie=()=>{let e=D.getAzimuthalAngle();p.forEach(([t,n])=>t.position.copy(n).applyAxisAngle(y,e));let{pointed:r}=g.current;for(let{id:e,drawn:t,ink:n,paint:i,plain:a,filled:o}of E){let s=e===r;n.linewidth=s?5:1.6,n.opacity=r&&!s?.2:1,i.opacity=r&&!s?.25:1,i.map=s?o:a,t.renderOrder=+!!s}n.render(o,x);let i=E.find(({id:e})=>e===r);if(!f.current||!i)return;let{clientWidth:a,clientHeight:s}=t,{offsetWidth:c,offsetHeight:l}=f.current,u=i.line.map(Y),d=Y(i.anchor),[b,S]=Y(V?i.seen[i.seen.length>>1]:R??i.anchor),ee=Math.min(d[1]-8,...u.map(([,e])=>e)),h=Math.max(d[1]+8,...u.map(([,e])=>e)),_=u.reduce((e,t)=>t[1]<e[1]?t:e)[0],[j,k,m,C]=[[b-c/2,S-l-14],[b-c/2,S+14],[b+18,S-l/2],[b-c-18,S-l/2]],O=[(i.round?b:_)-c/2,ee-l-10],T=[...V?[O]:i.round?[j,k,m,C]:[m,C,j,k],O,[O[0],h+10],[a,S-l/2],[0,S-l/2]].map(([e,t])=>[Math.min(Math.max(e,0),a-c),Math.min(Math.max(t,0),s-l)]),[w,te]=T.find(([e,t])=>d[0]>e-14&&d[0]<e+c+14&&d[1]>t-14&&d[1]<t+l+14?!1:u.every((n,r)=>{let i=u[Math.max(0,r-1)],a=Math.ceil(Math.hypot(n[0]-i[0],n[1]-i[1])/4)||1;return Array.from({length:a+1},(e,t)=>t/a).every(r=>{let[a,o]=[i[0]+(n[0]-i[0])*r,i[1]+(n[1]-i[1])*r];return a<e-5||a>e+c+5||o<t-5||o>t+l+5})}))??T[0];f.current.style.transform=`translate(${w}px, ${te}px)`},X=e=>{v=0;let t=Math.min(e-M,50);M=e;let n=0;if(z){let e=w?1:1-Math.exp(-t/150),r=D.getAzimuthalAngle(),i=z.angle===void 0?0:Math.atan2(Math.sin(z.angle-r),Math.cos(z.angle-r)),a=x.position.distanceTo(D.target),o=Math.abs(i)<.004&&Math.abs(z.distance-a)<.5&&D.target.distanceTo(z.target)<.15;n=i*e;let s=D.getPolarAngle()+((V?1.5:1.52)-D.getPolarAngle())*e;D.target.lerp(z.target,o?1:e),x.position.setFromSphericalCoords(a+(z.distance-a)*(o?1:e),s,r+n).add(D.target),o&&(z=void 0),n||=1e-6}else w||F||I||g.current.resting||g.current.pointed||(n=t*35e-5,x.position.sub(D.target).applyAxisAngle(y,n).add(D.target));(D.update()||n)&&(q=E.length),J(3),ie(),(n||z||q)&&Q()},Q=()=>{!v&&P&&(M=performance.now(),v=requestAnimationFrame(e=>X(Math.max(e,M))))};h.current=()=>{let{pointed:e,guided:t}=g.current,n=t?E.find(t=>t.id===e):void 0;if(e!==L||!!n!==V){if(L=e,n){let e=[0,1,2].map(e=>n.seen.map(t=>t[e])).map(e=>(Math.min(...e)+Math.max(...e))/2),t=new j(...e),r=Math.max(...n.seen.map(e=>t.distanceTo(A.set(...e)))),i=(r*1.15+Math.min(12,5+r*1.5))/(Math.tan(x.fov*Math.PI/360)*Math.min(1,x.aspect));z={target:t,distance:Math.min(B,i),angle:et[n.id]??de[n.side]}}else V&&(z={target:m,distance:B});(V=!!n)||(H=!1)}Q()};let nt=({clientX:e,clientY:n})=>{let r=t.getBoundingClientRect(),[i,a]=[e-r.left,n-r.top];return E.flatMap(({id:e,line:t,anchor:n})=>{let r=[],[o,s]=Y(n);Math.hypot(o-i,s-a)<13&&r.push({id:e,gap:-1,at:n});let c=Y(t[0]);for(let n=1;n<t.length;n++){let o=Y(t[n]),[s,l]=[o[0]-c[0],o[1]-c[1]],u=s*s+l*l,d=u?Math.min(1,Math.max(0,((i-c[0])*s+(a-c[1])*l)/u)):0,b=Math.hypot(i-c[0]-d*s,a-c[1]-d*l);b<ue&&r.push({id:e,gap:b,at:t[n-1].map((e,r)=>e+(t[n][r]-e)*d)}),c=o}return r}).sort((e,t)=>e.gap-t.gap).slice(0,24).find(({at:e})=>!G(e,2.5))},rt=(e,t=!1)=>{let n=nt(e);H=t&&!!n,t||(R=n?.at,L=n?.id),g.current.onPoint(n?.id,t&&!!n),Q()},$=e=>{e.pointerType===`mouse`&&(F=!0,I||H||z&&V||rt(e))},it=e=>{e.pointerType===`mouse`&&(F=!1,I||(H=!1,g.current.onPoint(void 0)),Q())},at=({clientX:e,clientY:t})=>{let n=r=>{removeEventListener(`pointerup`,n),removeEventListener(`pointercancel`,n),r.type===`pointerup`&&Math.hypot(r.clientX-e,r.clientY-t)<6&&rt(r,!0)};addEventListener(`pointerup`,n),addEventListener(`pointercancel`,n)};t.addEventListener(`pointermove`,$),t.addEventListener(`pointerleave`,it),t.addEventListener(`pointerdown`,at),D.addEventListener(`start`,()=>{I=!0,z=void 0}),D.addEventListener(`end`,()=>{I=!1,Q()}),D.addEventListener(`change`,()=>{q=E.length,Q()});let ot=new ResizeObserver(()=>{let{clientWidth:e,clientHeight:r}=t;if(!e||!r)return;n.setPixelRatio(Math.min(devicePixelRatio,2)),n.setSize(e,r,!1),E.forEach(({ink:t})=>t.resolution.set(e,r)),x.aspect=e/r;let i=Math.tan(x.fov*Math.PI/360),a=(u.max.y-u.min.y)/2+9,o=Math.max(u.max.x,-u.min.x)+8;B=Math.max(a/i+20,o/(i*x.aspect)+20),V||x.position.sub(D.target).setLength(B).add(D.target),E.forEach(({number:e})=>e.scale.setScalar(Math.min(25,Math.max(18,r*.044))*2*i/r)),x.updateProjectionMatrix(),Q()});ot.observe(t);let st=new IntersectionObserver(([e])=>{P=e.isIntersecting,Q()});return st.observe(t),D.update(),()=>{h.current=()=>{},cancelAnimationFrame(v),ot.disconnect(),st.disconnect(),t.removeEventListener(`pointermove`,$),t.removeEventListener(`pointerleave`,it),t.removeEventListener(`pointerdown`,at),D.dispose(),d.forEach(e=>e.dispose()),n.dispose()}},[e,k]),X.jsxs(`div`,{className:`turning`,children:[X.jsx(`canvas`,{ref:S,role:`img`,"aria-label":n}),o&&X.jsx(`div`,{ref:f,className:`measure-tip`,role:`status`,children:d})]})}export{Q as default};