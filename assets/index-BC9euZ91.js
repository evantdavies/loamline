var rd=Object.defineProperty;var ad=(s,t,e)=>t in s?rd(s,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):s[t]=e;var L=(s,t,e)=>ad(s,typeof t!="symbol"?t+"":t,e);(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))n(i);new MutationObserver(i=>{for(const r of i)if(r.type==="childList")for(const a of r.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&n(a)}).observe(document,{childList:!0,subtree:!0});function e(i){const r={};return i.integrity&&(r.integrity=i.integrity),i.referrerPolicy&&(r.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?r.credentials="include":i.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function n(i){if(i.ep)return;i.ep=!0;const r=e(i);fetch(i.href,r)}})();/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const ol="174",od=0,Rl=1,ld=2,lh=1,ch=2,si=3,wi=0,hn=1,Gn=2,oi=0,Rs=1,po=2,Pl=3,Ll=4,cd=5,qi=100,hd=101,dd=102,ud=103,fd=104,pd=200,md=201,gd=202,vd=203,mo=204,go=205,_d=206,xd=207,yd=208,Md=209,bd=210,Sd=211,wd=212,Td=213,Ed=214,vo=0,_o=1,xo=2,Ds=3,yo=4,Mo=5,bo=6,So=7,hh=0,Ad=1,Cd=2,Si=0,dh=1,uh=2,fh=3,ll=4,ph=5,mh=6,gh=7,vh=300,ks=301,Is=302,wo=303,To=304,ga=306,Eo=1e3,ji=1001,Ao=1002,wn=1003,Rd=1004,ur=1005,Zn=1006,Ma=1007,Ji=1008,ci=1009,_h=1010,xh=1011,ar=1012,cl=1013,ts=1014,Kn=1015,jn=1016,hl=1017,dl=1018,Us=1020,yh=35902,Mh=1021,bh=1022,Xn=1023,Sh=1024,wh=1025,Ps=1026,Fs=1027,ul=1028,fl=1029,Th=1030,pl=1031,ml=1033,Qr=33776,ta=33777,ea=33778,na=33779,Co=35840,Ro=35841,Po=35842,Lo=35843,Do=36196,ko=37492,Io=37496,Uo=37808,Fo=37809,No=37810,Bo=37811,Oo=37812,zo=37813,Ho=37814,Vo=37815,Go=37816,Wo=37817,Xo=37818,qo=37819,$o=37820,Yo=37821,ia=36492,Zo=36494,Ko=36495,Eh=36283,jo=36284,Jo=36285,Qo=36286,Pd=3200,Ld=3201,Ah=0,Dd=1,yi="",Dn="srgb",Ns="srgb-linear",ra="linear",xe="srgb",os=7680,Dl=519,kd=512,Id=513,Ud=514,Ch=515,Fd=516,Nd=517,Bd=518,Od=519,kl=35044,Il="300 es",ai=2e3,aa=2001;class zs{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){const n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){const n=this._listeners;if(n===void 0)return;const i=n[t];if(i!==void 0){const r=i.indexOf(e);r!==-1&&i.splice(r,1)}}dispatchEvent(t){const e=this._listeners;if(e===void 0)return;const n=e[t.type];if(n!==void 0){t.target=this;const i=n.slice(0);for(let r=0,a=i.length;r<a;r++)i[r].call(this,t);t.target=null}}}const en=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let Ul=1234567;const ir=Math.PI/180,or=180/Math.PI;function Hs(){const s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(en[s&255]+en[s>>8&255]+en[s>>16&255]+en[s>>24&255]+"-"+en[t&255]+en[t>>8&255]+"-"+en[t>>16&15|64]+en[t>>24&255]+"-"+en[e&63|128]+en[e>>8&255]+"-"+en[e>>16&255]+en[e>>24&255]+en[n&255]+en[n>>8&255]+en[n>>16&255]+en[n>>24&255]).toLowerCase()}function re(s,t,e){return Math.max(t,Math.min(e,s))}function gl(s,t){return(s%t+t)%t}function zd(s,t,e,n,i){return n+(s-t)*(i-n)/(e-t)}function Hd(s,t,e){return s!==t?(e-s)/(t-s):0}function sr(s,t,e){return(1-e)*s+e*t}function Vd(s,t,e,n){return sr(s,t,1-Math.exp(-e*n))}function Gd(s,t=1){return t-Math.abs(gl(s,t*2)-t)}function Wd(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*(3-2*s))}function Xd(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*s*(s*(s*6-15)+10))}function qd(s,t){return s+Math.floor(Math.random()*(t-s+1))}function $d(s,t){return s+Math.random()*(t-s)}function Yd(s){return s*(.5-Math.random())}function Zd(s){s!==void 0&&(Ul=s);let t=Ul+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Kd(s){return s*ir}function jd(s){return s*or}function Jd(s){return(s&s-1)===0&&s!==0}function Qd(s){return Math.pow(2,Math.ceil(Math.log(s)/Math.LN2))}function tu(s){return Math.pow(2,Math.floor(Math.log(s)/Math.LN2))}function eu(s,t,e,n,i){const r=Math.cos,a=Math.sin,o=r(e/2),l=a(e/2),c=r((t+n)/2),h=a((t+n)/2),d=r((t-n)/2),u=a((t-n)/2),f=r((n-t)/2),g=a((n-t)/2);switch(i){case"XYX":s.set(o*h,l*d,l*u,o*c);break;case"YZY":s.set(l*u,o*h,l*d,o*c);break;case"ZXZ":s.set(l*d,l*u,o*h,o*c);break;case"XZX":s.set(o*h,l*g,l*f,o*c);break;case"YXY":s.set(l*f,o*h,l*g,o*c);break;case"ZYZ":s.set(l*g,l*f,o*h,o*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function Ts(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return s/4294967295;case Uint16Array:return s/65535;case Uint8Array:return s/255;case Int32Array:return Math.max(s/2147483647,-1);case Int16Array:return Math.max(s/32767,-1);case Int8Array:return Math.max(s/127,-1);default:throw new Error("Invalid component type.")}}function on(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return Math.round(s*4294967295);case Uint16Array:return Math.round(s*65535);case Uint8Array:return Math.round(s*255);case Int32Array:return Math.round(s*2147483647);case Int16Array:return Math.round(s*32767);case Int8Array:return Math.round(s*127);default:throw new Error("Invalid component type.")}}const tl={DEG2RAD:ir,RAD2DEG:or,generateUUID:Hs,clamp:re,euclideanModulo:gl,mapLinear:zd,inverseLerp:Hd,lerp:sr,damp:Vd,pingpong:Gd,smoothstep:Wd,smootherstep:Xd,randInt:qd,randFloat:$d,randFloatSpread:Yd,seededRandom:Zd,degToRad:Kd,radToDeg:jd,isPowerOfTwo:Jd,ceilPowerOfTwo:Qd,floorPowerOfTwo:tu,setQuaternionFromProperEuler:eu,normalize:on,denormalize:Ts};class Wt{constructor(t=0,e=0){Wt.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=re(this.x,t.x,e.x),this.y=re(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=re(this.x,t,e),this.y=re(this.y,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(re(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(re(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const n=Math.cos(e),i=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*i+t.x,this.y=r*i+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Jt{constructor(t,e,n,i,r,a,o,l,c){Jt.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,l,c)}set(t,e,n,i,r,a,o,l,c){const h=this.elements;return h[0]=t,h[1]=i,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],d=n[7],u=n[2],f=n[5],g=n[8],v=i[0],m=i[3],p=i[6],_=i[1],M=i[4],x=i[7],P=i[2],w=i[5],A=i[8];return r[0]=a*v+o*_+l*P,r[3]=a*m+o*M+l*w,r[6]=a*p+o*x+l*A,r[1]=c*v+h*_+d*P,r[4]=c*m+h*M+d*w,r[7]=c*p+h*x+d*A,r[2]=u*v+f*_+g*P,r[5]=u*m+f*M+g*w,r[8]=u*p+f*x+g*A,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-n*r*h+n*o*l+i*r*c-i*a*l}invert(){const t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],d=h*a-o*c,u=o*l-h*r,f=c*r-a*l,g=e*d+n*u+i*f;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const v=1/g;return t[0]=d*v,t[1]=(i*c-h*n)*v,t[2]=(o*n-i*a)*v,t[3]=u*v,t[4]=(h*e-i*l)*v,t[5]=(i*r-o*e)*v,t[6]=f*v,t[7]=(n*l-c*e)*v,t[8]=(a*e-n*r)*v,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,r,a,o){const l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+t,-i*c,i*l,-i*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(ba.makeScale(t,e)),this}rotate(t){return this.premultiply(ba.makeRotation(-t)),this}translate(t,e){return this.premultiply(ba.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const ba=new Jt;function Rh(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}function oa(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function nu(){const s=oa("canvas");return s.style.display="block",s}const Fl={};function Vi(s){s in Fl||(Fl[s]=!0,console.warn(s))}function iu(s,t,e){return new Promise(function(n,i){function r(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:i();break;case s.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}function su(s){const t=s.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function ru(s){const t=s.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}const Nl=new Jt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Bl=new Jt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function au(){const s={enabled:!0,workingColorSpace:Ns,spaces:{},convert:function(i,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===xe&&(i.r=li(i.r),i.g=li(i.g),i.b=li(i.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(i.applyMatrix3(this.spaces[r].toXYZ),i.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===xe&&(i.r=Ls(i.r),i.g=Ls(i.g),i.b=Ls(i.b))),i},fromWorkingColorSpace:function(i,r){return this.convert(i,this.workingColorSpace,r)},toWorkingColorSpace:function(i,r){return this.convert(i,r,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===yi?ra:this.spaces[i].transfer},getLuminanceCoefficients:function(i,r=this.workingColorSpace){return i.fromArray(this.spaces[r].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,r,a){return i.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return s.define({[Ns]:{primaries:t,whitePoint:n,transfer:ra,toXYZ:Nl,fromXYZ:Bl,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Dn},outputColorSpaceConfig:{drawingBufferColorSpace:Dn}},[Dn]:{primaries:t,whitePoint:n,transfer:xe,toXYZ:Nl,fromXYZ:Bl,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Dn}}}),s}const de=au();function li(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function Ls(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}let ls;class ou{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{ls===void 0&&(ls=oa("canvas")),ls.width=t.width,ls.height=t.height;const n=ls.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=ls}return e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=oa("canvas");e.width=t.width,e.height=t.height;const n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);const i=n.getImageData(0,0,t.width,t.height),r=i.data;for(let a=0;a<r.length;a++)r[a]=li(r[a]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){const e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(li(e[n]/255)*255):e[n]=li(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let lu=0;class vl{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:lu++}),this.uuid=Hs(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let a=0,o=i.length;a<o;a++)i[a].isDataTexture?r.push(Sa(i[a].image)):r.push(Sa(i[a]))}else r=Sa(i);n.url=r}return e||(t.images[this.uuid]=n),n}}function Sa(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?ou.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let cu=0;class dn extends zs{constructor(t=dn.DEFAULT_IMAGE,e=dn.DEFAULT_MAPPING,n=ji,i=ji,r=Zn,a=Ji,o=Xn,l=ci,c=dn.DEFAULT_ANISOTROPY,h=yi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:cu++}),this.uuid=Hs(),this.name="",this.source=new vl(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Wt(0,0),this.repeat=new Wt(1,1),this.center=new Wt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Jt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==vh)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Eo:t.x=t.x-Math.floor(t.x);break;case ji:t.x=t.x<0?0:1;break;case Ao:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Eo:t.y=t.y-Math.floor(t.y);break;case ji:t.y=t.y<0?0:1;break;case Ao:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}dn.DEFAULT_IMAGE=null;dn.DEFAULT_MAPPING=vh;dn.DEFAULT_ANISOTROPY=1;class Ue{constructor(t=0,e=0,n=0,i=1){Ue.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,n=this.y,i=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*i+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*i+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*i+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*i+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,i,r;const l=t.elements,c=l[0],h=l[4],d=l[8],u=l[1],f=l[5],g=l[9],v=l[2],m=l[6],p=l[10];if(Math.abs(h-u)<.01&&Math.abs(d-v)<.01&&Math.abs(g-m)<.01){if(Math.abs(h+u)<.1&&Math.abs(d+v)<.1&&Math.abs(g+m)<.1&&Math.abs(c+f+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const M=(c+1)/2,x=(f+1)/2,P=(p+1)/2,w=(h+u)/4,A=(d+v)/4,R=(g+m)/4;return M>x&&M>P?M<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(M),i=w/n,r=A/n):x>P?x<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(x),n=w/i,r=R/i):P<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(P),n=A/r,i=R/r),this.set(n,i,r,e),this}let _=Math.sqrt((m-g)*(m-g)+(d-v)*(d-v)+(u-h)*(u-h));return Math.abs(_)<.001&&(_=1),this.x=(m-g)/_,this.y=(d-v)/_,this.z=(u-h)/_,this.w=Math.acos((c+f+p-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=re(this.x,t.x,e.x),this.y=re(this.y,t.y,e.y),this.z=re(this.z,t.z,e.z),this.w=re(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=re(this.x,t,e),this.y=re(this.y,t,e),this.z=re(this.z,t,e),this.w=re(this.w,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(re(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class hu extends zs{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new Ue(0,0,t,e),this.scissorTest=!1,this.viewport=new Ue(0,0,t,e);const i={width:t,height:e,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Zn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);const r=new dn(i,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];const a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let i=0,r=this.textures.length;i<r;i++)this.textures[i].image.width=t,this.textures[i].image.height=e,this.textures[i].image.depth=n;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;const i=Object.assign({},t.textures[e].image);this.textures[e].source=new vl(i)}return this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class In extends hu{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}}class Ph extends dn{constructor(t=null,e=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=wn,this.minFilter=wn,this.wrapR=ji,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class du extends dn{constructor(t=null,e=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=wn,this.minFilter=wn,this.wrapR=ji,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Ne{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,r,a,o){let l=n[i+0],c=n[i+1],h=n[i+2],d=n[i+3];const u=r[a+0],f=r[a+1],g=r[a+2],v=r[a+3];if(o===0){t[e+0]=l,t[e+1]=c,t[e+2]=h,t[e+3]=d;return}if(o===1){t[e+0]=u,t[e+1]=f,t[e+2]=g,t[e+3]=v;return}if(d!==v||l!==u||c!==f||h!==g){let m=1-o;const p=l*u+c*f+h*g+d*v,_=p>=0?1:-1,M=1-p*p;if(M>Number.EPSILON){const P=Math.sqrt(M),w=Math.atan2(P,p*_);m=Math.sin(m*w)/P,o=Math.sin(o*w)/P}const x=o*_;if(l=l*m+u*x,c=c*m+f*x,h=h*m+g*x,d=d*m+v*x,m===1-o){const P=1/Math.sqrt(l*l+c*c+h*h+d*d);l*=P,c*=P,h*=P,d*=P}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=d}static multiplyQuaternionsFlat(t,e,n,i,r,a){const o=n[i],l=n[i+1],c=n[i+2],h=n[i+3],d=r[a],u=r[a+1],f=r[a+2],g=r[a+3];return t[e]=o*g+h*d+l*f-c*u,t[e+1]=l*g+h*u+c*d-o*f,t[e+2]=c*g+h*f+o*u-l*d,t[e+3]=h*g-o*d-l*u-c*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const n=t._x,i=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(i/2),d=o(r/2),u=l(n/2),f=l(i/2),g=l(r/2);switch(a){case"XYZ":this._x=u*h*d+c*f*g,this._y=c*f*d-u*h*g,this._z=c*h*g+u*f*d,this._w=c*h*d-u*f*g;break;case"YXZ":this._x=u*h*d+c*f*g,this._y=c*f*d-u*h*g,this._z=c*h*g-u*f*d,this._w=c*h*d+u*f*g;break;case"ZXY":this._x=u*h*d-c*f*g,this._y=c*f*d+u*h*g,this._z=c*h*g+u*f*d,this._w=c*h*d-u*f*g;break;case"ZYX":this._x=u*h*d-c*f*g,this._y=c*f*d+u*h*g,this._z=c*h*g-u*f*d,this._w=c*h*d+u*f*g;break;case"YZX":this._x=u*h*d+c*f*g,this._y=c*f*d+u*h*g,this._z=c*h*g-u*f*d,this._w=c*h*d-u*f*g;break;case"XZY":this._x=u*h*d-c*f*g,this._y=c*f*d-u*h*g,this._z=c*h*g+u*f*d,this._w=c*h*d+u*f*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,n=e[0],i=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],d=e[10],u=n+o+d;if(u>0){const f=.5/Math.sqrt(u+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(a-i)*f}else if(n>o&&n>d){const f=2*Math.sqrt(1+n-o-d);this._w=(h-l)/f,this._x=.25*f,this._y=(i+a)/f,this._z=(r+c)/f}else if(o>d){const f=2*Math.sqrt(1+o-n-d);this._w=(r-c)/f,this._x=(i+a)/f,this._y=.25*f,this._z=(l+h)/f}else{const f=2*Math.sqrt(1+d-n-o);this._w=(a-i)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(re(this.dot(t),-1,1)))}rotateTowards(t,e){const n=this.angleTo(t);if(n===0)return this;const i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const n=t._x,i=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+a*o+i*c-r*l,this._y=i*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-i*o,this._w=a*h-n*o-i*l-r*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const n=this._x,i=this._y,r=this._z,a=this._w;let o=a*t._w+n*t._x+i*t._y+r*t._z;if(o<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,o=-o):this.copy(t),o>=1)return this._w=a,this._x=n,this._y=i,this._z=r,this;const l=1-o*o;if(l<=Number.EPSILON){const f=1-e;return this._w=f*a+e*this._w,this._x=f*n+e*this._x,this._y=f*i+e*this._y,this._z=f*r+e*this._z,this.normalize(),this}const c=Math.sqrt(l),h=Math.atan2(c,o),d=Math.sin((1-e)*h)/c,u=Math.sin(e*h)/c;return this._w=a*d+this._w*u,this._x=n*d+this._x*u,this._y=i*d+this._y*u,this._z=r*d+this._z*u,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class D{constructor(t=0,e=0,n=0){D.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Ol.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Ol.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*i,this.y=r[1]*e+r[4]*n+r[7]*i,this.z=r[2]*e+r[5]*n+r[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,n=this.y,i=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*i+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*i+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*i+r[14])*a,this}applyQuaternion(t){const e=this.x,n=this.y,i=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*i-o*n),h=2*(o*e-r*i),d=2*(r*n-a*e);return this.x=e+l*c+a*d-o*h,this.y=n+l*h+o*c-r*d,this.z=i+l*d+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*i,this.y=r[1]*e+r[5]*n+r[9]*i,this.z=r[2]*e+r[6]*n+r[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=re(this.x,t.x,e.x),this.y=re(this.y,t.y,e.y),this.z=re(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=re(this.x,t,e),this.y=re(this.y,t,e),this.z=re(this.z,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(re(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const n=t.x,i=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=i*l-r*o,this.y=r*a-n*l,this.z=n*o-i*a,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return wa.copy(this).projectOnVector(t),this.sub(wa)}reflect(t){return this.sub(wa.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(re(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){const i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const wa=new D,Ol=new Ne;class is{constructor(t=new D(1/0,1/0,1/0),e=new D(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Fn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Fn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const n=Fn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const n=t.geometry;if(n!==void 0){const r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,Fn):Fn.fromBufferAttribute(r,a),Fn.applyMatrix4(t.matrixWorld),this.expandByPoint(Fn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),fr.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),fr.copy(n.boundingBox)),fr.applyMatrix4(t.matrixWorld),this.union(fr)}const i=t.children;for(let r=0,a=i.length;r<a;r++)this.expandByObject(i[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Fn),Fn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Ys),pr.subVectors(this.max,Ys),cs.subVectors(t.a,Ys),hs.subVectors(t.b,Ys),ds.subVectors(t.c,Ys),di.subVectors(hs,cs),ui.subVectors(ds,hs),Ci.subVectors(cs,ds);let e=[0,-di.z,di.y,0,-ui.z,ui.y,0,-Ci.z,Ci.y,di.z,0,-di.x,ui.z,0,-ui.x,Ci.z,0,-Ci.x,-di.y,di.x,0,-ui.y,ui.x,0,-Ci.y,Ci.x,0];return!Ta(e,cs,hs,ds,pr)||(e=[1,0,0,0,1,0,0,0,1],!Ta(e,cs,hs,ds,pr))?!1:(mr.crossVectors(di,ui),e=[mr.x,mr.y,mr.z],Ta(e,cs,hs,ds,pr))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Fn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Fn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Qn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Qn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Qn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Qn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Qn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Qn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Qn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Qn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Qn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const Qn=[new D,new D,new D,new D,new D,new D,new D,new D],Fn=new D,fr=new is,cs=new D,hs=new D,ds=new D,di=new D,ui=new D,Ci=new D,Ys=new D,pr=new D,mr=new D,Ri=new D;function Ta(s,t,e,n,i){for(let r=0,a=s.length-3;r<=a;r+=3){Ri.fromArray(s,r);const o=i.x*Math.abs(Ri.x)+i.y*Math.abs(Ri.y)+i.z*Math.abs(Ri.z),l=t.dot(Ri),c=e.dot(Ri),h=n.dot(Ri);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}const uu=new is,Zs=new D,Ea=new D;class Vs{constructor(t=new D,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const n=this.center;e!==void 0?n.copy(e):uu.setFromPoints(t).getCenter(n);let i=0;for(let r=0,a=t.length;r<a;r++)i=Math.max(i,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Zs.subVectors(t,this.center);const e=Zs.lengthSq();if(e>this.radius*this.radius){const n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector(Zs,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Ea.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Zs.copy(t.center).add(Ea)),this.expandByPoint(Zs.copy(t.center).sub(Ea))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}}const ti=new D,Aa=new D,gr=new D,fi=new D,Ca=new D,vr=new D,Ra=new D;class Lh{constructor(t=new D,e=new D(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,ti)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=ti.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(ti.copy(this.origin).addScaledVector(this.direction,e),ti.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){Aa.copy(t).add(e).multiplyScalar(.5),gr.copy(e).sub(t).normalize(),fi.copy(this.origin).sub(Aa);const r=t.distanceTo(e)*.5,a=-this.direction.dot(gr),o=fi.dot(this.direction),l=-fi.dot(gr),c=fi.lengthSq(),h=Math.abs(1-a*a);let d,u,f,g;if(h>0)if(d=a*l-o,u=a*o-l,g=r*h,d>=0)if(u>=-g)if(u<=g){const v=1/h;d*=v,u*=v,f=d*(d+a*u+2*o)+u*(a*d+u+2*l)+c}else u=r,d=Math.max(0,-(a*u+o)),f=-d*d+u*(u+2*l)+c;else u=-r,d=Math.max(0,-(a*u+o)),f=-d*d+u*(u+2*l)+c;else u<=-g?(d=Math.max(0,-(-a*r+o)),u=d>0?-r:Math.min(Math.max(-r,-l),r),f=-d*d+u*(u+2*l)+c):u<=g?(d=0,u=Math.min(Math.max(-r,-l),r),f=u*(u+2*l)+c):(d=Math.max(0,-(a*r+o)),u=d>0?r:Math.min(Math.max(-r,-l),r),f=-d*d+u*(u+2*l)+c);else u=a>0?-r:r,d=Math.max(0,-(a*u+o)),f=-d*d+u*(u+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,d),i&&i.copy(Aa).addScaledVector(gr,u),f}intersectSphere(t,e){ti.subVectors(t.center,this.origin);const n=ti.dot(this.direction),i=ti.dot(ti)-n*n,r=t.radius*t.radius;if(i>r)return null;const a=Math.sqrt(r-i),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){const n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,r,a,o,l;const c=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,u=this.origin;return c>=0?(n=(t.min.x-u.x)*c,i=(t.max.x-u.x)*c):(n=(t.max.x-u.x)*c,i=(t.min.x-u.x)*c),h>=0?(r=(t.min.y-u.y)*h,a=(t.max.y-u.y)*h):(r=(t.max.y-u.y)*h,a=(t.min.y-u.y)*h),n>a||r>i||((r>n||isNaN(n))&&(n=r),(a<i||isNaN(i))&&(i=a),d>=0?(o=(t.min.z-u.z)*d,l=(t.max.z-u.z)*d):(o=(t.max.z-u.z)*d,l=(t.min.z-u.z)*d),n>l||o>i)||((o>n||n!==n)&&(n=o),(l<i||i!==i)&&(i=l),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,ti)!==null}intersectTriangle(t,e,n,i,r){Ca.subVectors(e,t),vr.subVectors(n,t),Ra.crossVectors(Ca,vr);let a=this.direction.dot(Ra),o;if(a>0){if(i)return null;o=1}else if(a<0)o=-1,a=-a;else return null;fi.subVectors(this.origin,t);const l=o*this.direction.dot(vr.crossVectors(fi,vr));if(l<0)return null;const c=o*this.direction.dot(Ca.cross(fi));if(c<0||l+c>a)return null;const h=-o*fi.dot(Ra);return h<0?null:this.at(h/a,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class se{constructor(t,e,n,i,r,a,o,l,c,h,d,u,f,g,v,m){se.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,l,c,h,d,u,f,g,v,m)}set(t,e,n,i,r,a,o,l,c,h,d,u,f,g,v,m){const p=this.elements;return p[0]=t,p[4]=e,p[8]=n,p[12]=i,p[1]=r,p[5]=a,p[9]=o,p[13]=l,p[2]=c,p[6]=h,p[10]=d,p[14]=u,p[3]=f,p[7]=g,p[11]=v,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new se().fromArray(this.elements)}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){const e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,n=t.elements,i=1/us.setFromMatrixColumn(t,0).length(),r=1/us.setFromMatrixColumn(t,1).length(),a=1/us.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,n=t.x,i=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(i),c=Math.sin(i),h=Math.cos(r),d=Math.sin(r);if(t.order==="XYZ"){const u=a*h,f=a*d,g=o*h,v=o*d;e[0]=l*h,e[4]=-l*d,e[8]=c,e[1]=f+g*c,e[5]=u-v*c,e[9]=-o*l,e[2]=v-u*c,e[6]=g+f*c,e[10]=a*l}else if(t.order==="YXZ"){const u=l*h,f=l*d,g=c*h,v=c*d;e[0]=u+v*o,e[4]=g*o-f,e[8]=a*c,e[1]=a*d,e[5]=a*h,e[9]=-o,e[2]=f*o-g,e[6]=v+u*o,e[10]=a*l}else if(t.order==="ZXY"){const u=l*h,f=l*d,g=c*h,v=c*d;e[0]=u-v*o,e[4]=-a*d,e[8]=g+f*o,e[1]=f+g*o,e[5]=a*h,e[9]=v-u*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){const u=a*h,f=a*d,g=o*h,v=o*d;e[0]=l*h,e[4]=g*c-f,e[8]=u*c+v,e[1]=l*d,e[5]=v*c+u,e[9]=f*c-g,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){const u=a*l,f=a*c,g=o*l,v=o*c;e[0]=l*h,e[4]=v-u*d,e[8]=g*d+f,e[1]=d,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=f*d+g,e[10]=u-v*d}else if(t.order==="XZY"){const u=a*l,f=a*c,g=o*l,v=o*c;e[0]=l*h,e[4]=-d,e[8]=c*h,e[1]=u*d+v,e[5]=a*h,e[9]=f*d-g,e[2]=g*d-f,e[6]=o*h,e[10]=v*d+u}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(fu,t,pu)}lookAt(t,e,n){const i=this.elements;return yn.subVectors(t,e),yn.lengthSq()===0&&(yn.z=1),yn.normalize(),pi.crossVectors(n,yn),pi.lengthSq()===0&&(Math.abs(n.z)===1?yn.x+=1e-4:yn.z+=1e-4,yn.normalize(),pi.crossVectors(n,yn)),pi.normalize(),_r.crossVectors(yn,pi),i[0]=pi.x,i[4]=_r.x,i[8]=yn.x,i[1]=pi.y,i[5]=_r.y,i[9]=yn.y,i[2]=pi.z,i[6]=_r.z,i[10]=yn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],d=n[5],u=n[9],f=n[13],g=n[2],v=n[6],m=n[10],p=n[14],_=n[3],M=n[7],x=n[11],P=n[15],w=i[0],A=i[4],R=i[8],y=i[12],b=i[1],C=i[5],B=i[9],H=i[13],U=i[2],I=i[6],F=i[10],O=i[14],N=i[3],Q=i[7],Y=i[11],ot=i[15];return r[0]=a*w+o*b+l*U+c*N,r[4]=a*A+o*C+l*I+c*Q,r[8]=a*R+o*B+l*F+c*Y,r[12]=a*y+o*H+l*O+c*ot,r[1]=h*w+d*b+u*U+f*N,r[5]=h*A+d*C+u*I+f*Q,r[9]=h*R+d*B+u*F+f*Y,r[13]=h*y+d*H+u*O+f*ot,r[2]=g*w+v*b+m*U+p*N,r[6]=g*A+v*C+m*I+p*Q,r[10]=g*R+v*B+m*F+p*Y,r[14]=g*y+v*H+m*O+p*ot,r[3]=_*w+M*b+x*U+P*N,r[7]=_*A+M*C+x*I+P*Q,r[11]=_*R+M*B+x*F+P*Y,r[15]=_*y+M*H+x*O+P*ot,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[4],i=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],d=t[6],u=t[10],f=t[14],g=t[3],v=t[7],m=t[11],p=t[15];return g*(+r*l*d-i*c*d-r*o*u+n*c*u+i*o*f-n*l*f)+v*(+e*l*f-e*c*u+r*a*u-i*a*f+i*c*h-r*l*h)+m*(+e*c*d-e*o*f-r*a*d+n*a*f+r*o*h-n*c*h)+p*(-i*o*h-e*l*d+e*o*u+i*a*d-n*a*u+n*l*h)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){const i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){const t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],d=t[9],u=t[10],f=t[11],g=t[12],v=t[13],m=t[14],p=t[15],_=d*m*c-v*u*c+v*l*f-o*m*f-d*l*p+o*u*p,M=g*u*c-h*m*c-g*l*f+a*m*f+h*l*p-a*u*p,x=h*v*c-g*d*c+g*o*f-a*v*f-h*o*p+a*d*p,P=g*d*l-h*v*l-g*o*u+a*v*u+h*o*m-a*d*m,w=e*_+n*M+i*x+r*P;if(w===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const A=1/w;return t[0]=_*A,t[1]=(v*u*r-d*m*r-v*i*f+n*m*f+d*i*p-n*u*p)*A,t[2]=(o*m*r-v*l*r+v*i*c-n*m*c-o*i*p+n*l*p)*A,t[3]=(d*l*r-o*u*r-d*i*c+n*u*c+o*i*f-n*l*f)*A,t[4]=M*A,t[5]=(h*m*r-g*u*r+g*i*f-e*m*f-h*i*p+e*u*p)*A,t[6]=(g*l*r-a*m*r-g*i*c+e*m*c+a*i*p-e*l*p)*A,t[7]=(a*u*r-h*l*r+h*i*c-e*u*c-a*i*f+e*l*f)*A,t[8]=x*A,t[9]=(g*d*r-h*v*r-g*n*f+e*v*f+h*n*p-e*d*p)*A,t[10]=(a*v*r-g*o*r+g*n*c-e*v*c-a*n*p+e*o*p)*A,t[11]=(h*o*r-a*d*r-h*n*c+e*d*c+a*n*f-e*o*f)*A,t[12]=P*A,t[13]=(h*v*i-g*d*i+g*n*u-e*v*u-h*n*m+e*d*m)*A,t[14]=(g*o*i-a*v*i-g*n*l+e*v*l+a*n*m-e*o*m)*A,t[15]=(a*d*i-h*o*i+h*n*l-e*d*l-a*n*u+e*o*u)*A,this}scale(t){const e=this.elements,n=t.x,i=t.y,r=t.z;return e[0]*=n,e[4]*=i,e[8]*=r,e[1]*=n,e[5]*=i,e[9]*=r,e[2]*=n,e[6]*=i,e[10]*=r,e[3]*=n,e[7]*=i,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const n=Math.cos(e),i=Math.sin(e),r=1-n,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-i*l,c*l+i*o,0,c*o+i*l,h*o+n,h*l-i*a,0,c*l-i*o,h*l+i*a,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,r,a){return this.set(1,n,r,0,t,1,a,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){const i=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,d=o+o,u=r*c,f=r*h,g=r*d,v=a*h,m=a*d,p=o*d,_=l*c,M=l*h,x=l*d,P=n.x,w=n.y,A=n.z;return i[0]=(1-(v+p))*P,i[1]=(f+x)*P,i[2]=(g-M)*P,i[3]=0,i[4]=(f-x)*w,i[5]=(1-(u+p))*w,i[6]=(m+_)*w,i[7]=0,i[8]=(g+M)*A,i[9]=(m-_)*A,i[10]=(1-(u+v))*A,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){const i=this.elements;let r=us.set(i[0],i[1],i[2]).length();const a=us.set(i[4],i[5],i[6]).length(),o=us.set(i[8],i[9],i[10]).length();this.determinant()<0&&(r=-r),t.x=i[12],t.y=i[13],t.z=i[14],Nn.copy(this);const c=1/r,h=1/a,d=1/o;return Nn.elements[0]*=c,Nn.elements[1]*=c,Nn.elements[2]*=c,Nn.elements[4]*=h,Nn.elements[5]*=h,Nn.elements[6]*=h,Nn.elements[8]*=d,Nn.elements[9]*=d,Nn.elements[10]*=d,e.setFromRotationMatrix(Nn),n.x=r,n.y=a,n.z=o,this}makePerspective(t,e,n,i,r,a,o=ai){const l=this.elements,c=2*r/(e-t),h=2*r/(n-i),d=(e+t)/(e-t),u=(n+i)/(n-i);let f,g;if(o===ai)f=-(a+r)/(a-r),g=-2*a*r/(a-r);else if(o===aa)f=-a/(a-r),g=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=d,l[12]=0,l[1]=0,l[5]=h,l[9]=u,l[13]=0,l[2]=0,l[6]=0,l[10]=f,l[14]=g,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,i,r,a,o=ai){const l=this.elements,c=1/(e-t),h=1/(n-i),d=1/(a-r),u=(e+t)*c,f=(n+i)*h;let g,v;if(o===ai)g=(a+r)*d,v=-2*d;else if(o===aa)g=r*d,v=-1*d;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-u,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-f,l[2]=0,l[6]=0,l[10]=v,l[14]=-g,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){const e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}}const us=new D,Nn=new se,fu=new D(0,0,0),pu=new D(1,1,1),pi=new D,_r=new D,yn=new D,zl=new se,Hl=new Ne;class tn{constructor(t=0,e=0,n=0,i=tn.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){const i=t.elements,r=i[0],a=i[4],o=i[8],l=i[1],c=i[5],h=i[9],d=i[2],u=i[6],f=i[10];switch(e){case"XYZ":this._y=Math.asin(re(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-re(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(re(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-d,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-re(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(u,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(re(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-re(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return zl.makeRotationFromQuaternion(t),this.setFromRotationMatrix(zl,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Hl.setFromEuler(this),this.setFromQuaternion(Hl,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}tn.DEFAULT_ORDER="XYZ";class Dh{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let mu=0;const Vl=new D,fs=new Ne,ei=new se,xr=new D,Ks=new D,gu=new D,vu=new Ne,Gl=new D(1,0,0),Wl=new D(0,1,0),Xl=new D(0,0,1),ql={type:"added"},_u={type:"removed"},ps={type:"childadded",child:null},Pa={type:"childremoved",child:null};class Ve extends zs{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:mu++}),this.uuid=Hs(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Ve.DEFAULT_UP.clone();const t=new D,e=new tn,n=new Ne,i=new D(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new se},normalMatrix:{value:new Jt}}),this.matrix=new se,this.matrixWorld=new se,this.matrixAutoUpdate=Ve.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Ve.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Dh,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return fs.setFromAxisAngle(t,e),this.quaternion.multiply(fs),this}rotateOnWorldAxis(t,e){return fs.setFromAxisAngle(t,e),this.quaternion.premultiply(fs),this}rotateX(t){return this.rotateOnAxis(Gl,t)}rotateY(t){return this.rotateOnAxis(Wl,t)}rotateZ(t){return this.rotateOnAxis(Xl,t)}translateOnAxis(t,e){return Vl.copy(t).applyQuaternion(this.quaternion),this.position.add(Vl.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Gl,t)}translateY(t){return this.translateOnAxis(Wl,t)}translateZ(t){return this.translateOnAxis(Xl,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(ei.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?xr.copy(t):xr.set(t,e,n);const i=this.parent;this.updateWorldMatrix(!0,!1),Ks.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ei.lookAt(Ks,xr,this.up):ei.lookAt(xr,Ks,this.up),this.quaternion.setFromRotationMatrix(ei),i&&(ei.extractRotation(i.matrixWorld),fs.setFromRotationMatrix(ei),this.quaternion.premultiply(fs.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(ql),ps.child=t,this.dispatchEvent(ps),ps.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(_u),Pa.child=t,this.dispatchEvent(Pa),Pa.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),ei.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),ei.multiply(t.parent.matrixWorld)),t.applyMatrix4(ei),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(ql),ps.child=t,this.dispatchEvent(ps),ps.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){const a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);const i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ks,t,gu),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ks,vu,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){const n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.visibility=this._visibility,i.active=this._active,i.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.geometryCount=this._geometryCount,i.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere={center:i.boundingSphere.center.toArray(),radius:i.boundingSphere.radius}),this.boundingBox!==null&&(i.boundingBox={min:i.boundingBox.min.toArray(),max:i.boundingBox.max.toArray()}));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(t.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const d=l[c];r(t.shapes,d)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));i.material=o}else i.material=r(t.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];i.animations.push(r(t.animations,l))}}if(e){const o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),d=a(t.shapes),u=a(t.skeletons),f=a(t.animations),g=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),d.length>0&&(n.shapes=d),u.length>0&&(n.skeletons=u),f.length>0&&(n.animations=f),g.length>0&&(n.nodes=g)}return n.object=i,n;function a(o){const l=[];for(const c in o){const h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){const i=t.children[n];this.add(i.clone())}return this}}Ve.DEFAULT_UP=new D(0,1,0);Ve.DEFAULT_MATRIX_AUTO_UPDATE=!0;Ve.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const Bn=new D,ni=new D,La=new D,ii=new D,ms=new D,gs=new D,$l=new D,Da=new D,ka=new D,Ia=new D,Ua=new Ue,Fa=new Ue,Na=new Ue;class Wn{constructor(t=new D,e=new D,n=new D){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,i){i.subVectors(n,e),Bn.subVectors(t,e),i.cross(Bn);const r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(t,e,n,i,r){Bn.subVectors(i,e),ni.subVectors(n,e),La.subVectors(t,e);const a=Bn.dot(Bn),o=Bn.dot(ni),l=Bn.dot(La),c=ni.dot(ni),h=ni.dot(La),d=a*c-o*o;if(d===0)return r.set(0,0,0),null;const u=1/d,f=(c*l-o*h)*u,g=(a*h-o*l)*u;return r.set(1-f-g,g,f)}static containsPoint(t,e,n,i){return this.getBarycoord(t,e,n,i,ii)===null?!1:ii.x>=0&&ii.y>=0&&ii.x+ii.y<=1}static getInterpolation(t,e,n,i,r,a,o,l){return this.getBarycoord(t,e,n,i,ii)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,ii.x),l.addScaledVector(a,ii.y),l.addScaledVector(o,ii.z),l)}static getInterpolatedAttribute(t,e,n,i,r,a){return Ua.setScalar(0),Fa.setScalar(0),Na.setScalar(0),Ua.fromBufferAttribute(t,e),Fa.fromBufferAttribute(t,n),Na.fromBufferAttribute(t,i),a.setScalar(0),a.addScaledVector(Ua,r.x),a.addScaledVector(Fa,r.y),a.addScaledVector(Na,r.z),a}static isFrontFacing(t,e,n,i){return Bn.subVectors(n,e),ni.subVectors(t,e),Bn.cross(ni).dot(i)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,i){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,n,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Bn.subVectors(this.c,this.b),ni.subVectors(this.a,this.b),Bn.cross(ni).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return Wn.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return Wn.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,i,r){return Wn.getInterpolation(t,this.a,this.b,this.c,e,n,i,r)}containsPoint(t){return Wn.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return Wn.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const n=this.a,i=this.b,r=this.c;let a,o;ms.subVectors(i,n),gs.subVectors(r,n),Da.subVectors(t,n);const l=ms.dot(Da),c=gs.dot(Da);if(l<=0&&c<=0)return e.copy(n);ka.subVectors(t,i);const h=ms.dot(ka),d=gs.dot(ka);if(h>=0&&d<=h)return e.copy(i);const u=l*d-h*c;if(u<=0&&l>=0&&h<=0)return a=l/(l-h),e.copy(n).addScaledVector(ms,a);Ia.subVectors(t,r);const f=ms.dot(Ia),g=gs.dot(Ia);if(g>=0&&f<=g)return e.copy(r);const v=f*c-l*g;if(v<=0&&c>=0&&g<=0)return o=c/(c-g),e.copy(n).addScaledVector(gs,o);const m=h*g-f*d;if(m<=0&&d-h>=0&&f-g>=0)return $l.subVectors(r,i),o=(d-h)/(d-h+(f-g)),e.copy(i).addScaledVector($l,o);const p=1/(m+v+u);return a=v*p,o=u*p,e.copy(n).addScaledVector(ms,a).addScaledVector(gs,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const kh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},mi={h:0,s:0,l:0},yr={h:0,s:0,l:0};function Ba(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}class Et{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){const i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Dn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,de.toWorkingColorSpace(this,e),this}setRGB(t,e,n,i=de.workingColorSpace){return this.r=t,this.g=e,this.b=n,de.toWorkingColorSpace(this,i),this}setHSL(t,e,n,i=de.workingColorSpace){if(t=gl(t,1),e=re(e,0,1),n=re(n,0,1),e===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=Ba(a,r,t+1/3),this.g=Ba(a,r,t),this.b=Ba(a,r,t-1/3)}return de.toWorkingColorSpace(this,i),this}setStyle(t,e=Dn){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const a=i[1],o=i[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=i[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Dn){const n=kh[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=li(t.r),this.g=li(t.g),this.b=li(t.b),this}copyLinearToSRGB(t){return this.r=Ls(t.r),this.g=Ls(t.g),this.b=Ls(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Dn){return de.fromWorkingColorSpace(nn.copy(this),t),Math.round(re(nn.r*255,0,255))*65536+Math.round(re(nn.g*255,0,255))*256+Math.round(re(nn.b*255,0,255))}getHexString(t=Dn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=de.workingColorSpace){de.fromWorkingColorSpace(nn.copy(this),e);const n=nn.r,i=nn.g,r=nn.b,a=Math.max(n,i,r),o=Math.min(n,i,r);let l,c;const h=(o+a)/2;if(o===a)l=0,c=0;else{const d=a-o;switch(c=h<=.5?d/(a+o):d/(2-a-o),a){case n:l=(i-r)/d+(i<r?6:0);break;case i:l=(r-n)/d+2;break;case r:l=(n-i)/d+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=de.workingColorSpace){return de.fromWorkingColorSpace(nn.copy(this),e),t.r=nn.r,t.g=nn.g,t.b=nn.b,t}getStyle(t=Dn){de.fromWorkingColorSpace(nn.copy(this),t);const e=nn.r,n=nn.g,i=nn.b;return t!==Dn?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(mi),this.setHSL(mi.h+t,mi.s+e,mi.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(mi),t.getHSL(yr);const n=sr(mi.h,yr.h,e),i=sr(mi.s,yr.s,e),r=sr(mi.l,yr.l,e);return this.setHSL(n,i,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,n=this.g,i=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*i,this.g=r[1]*e+r[4]*n+r[7]*i,this.b=r[2]*e+r[5]*n+r[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const nn=new Et;Et.NAMES=kh;let xu=0;class Gs extends zs{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:xu++}),this.uuid=Hs(),this.name="",this.type="Material",this.blending=Rs,this.side=wi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=mo,this.blendDst=go,this.blendEquation=qi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Et(0,0,0),this.blendAlpha=0,this.depthFunc=Ds,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Dl,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=os,this.stencilZFail=os,this.stencilZPass=os,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const i=this[e];if(i===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Rs&&(n.blending=this.blending),this.side!==wi&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==mo&&(n.blendSrc=this.blendSrc),this.blendDst!==go&&(n.blendDst=this.blendDst),this.blendEquation!==qi&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Ds&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Dl&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==os&&(n.stencilFail=this.stencilFail),this.stencilZFail!==os&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==os&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){const a=[];for(const o in r){const l=r[o];delete l.metadata,a.push(l)}return a}if(e){const r=i(t.textures),a=i(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let n=null;if(e!==null){const i=e.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class hi extends Gs{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Et(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new tn,this.combine=hh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const ze=new D,Mr=new Wt;let yu=0;class Re{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:yu++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=kl,this.updateRanges=[],this.gpuType=Kn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Mr.fromBufferAttribute(this,e),Mr.applyMatrix3(t),this.setXY(e,Mr.x,Mr.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)ze.fromBufferAttribute(this,e),ze.applyMatrix3(t),this.setXYZ(e,ze.x,ze.y,ze.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)ze.fromBufferAttribute(this,e),ze.applyMatrix4(t),this.setXYZ(e,ze.x,ze.y,ze.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)ze.fromBufferAttribute(this,e),ze.applyNormalMatrix(t),this.setXYZ(e,ze.x,ze.y,ze.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)ze.fromBufferAttribute(this,e),ze.transformDirection(t),this.setXYZ(e,ze.x,ze.y,ze.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=Ts(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=on(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Ts(e,this.array)),e}setX(t,e){return this.normalized&&(e=on(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Ts(e,this.array)),e}setY(t,e){return this.normalized&&(e=on(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Ts(e,this.array)),e}setZ(t,e){return this.normalized&&(e=on(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Ts(e,this.array)),e}setW(t,e){return this.normalized&&(e=on(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=on(e,this.array),n=on(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=on(e,this.array),n=on(n,this.array),i=on(i,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t*=this.itemSize,this.normalized&&(e=on(e,this.array),n=on(n,this.array),i=on(i,this.array),r=on(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==kl&&(t.usage=this.usage),t}}class Ih extends Re{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class Uh extends Re{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class ce extends Re{constructor(t,e,n){super(new Float32Array(t),e,n)}}let Mu=0;const An=new se,Oa=new Ve,vs=new D,Mn=new is,js=new is,qe=new D;class Se extends zs{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Mu++}),this.uuid=Hs(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Rh(t)?Uh:Ih)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new Jt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}const i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return An.makeRotationFromQuaternion(t),this.applyMatrix4(An),this}rotateX(t){return An.makeRotationX(t),this.applyMatrix4(An),this}rotateY(t){return An.makeRotationY(t),this.applyMatrix4(An),this}rotateZ(t){return An.makeRotationZ(t),this.applyMatrix4(An),this}translate(t,e,n){return An.makeTranslation(t,e,n),this.applyMatrix4(An),this}scale(t,e,n){return An.makeScale(t,e,n),this.applyMatrix4(An),this}lookAt(t){return Oa.lookAt(t),Oa.updateMatrix(),this.applyMatrix4(Oa.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(vs).negate(),this.translate(vs.x,vs.y,vs.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const n=[];for(let i=0,r=t.length;i<r;i++){const a=t[i];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new ce(n,3))}else{const n=Math.min(t.length,e.count);for(let i=0;i<n;i++){const r=t[i];e.setXYZ(i,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new is);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new D(-1/0,-1/0,-1/0),new D(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){const r=e[n];Mn.setFromBufferAttribute(r),this.morphTargetsRelative?(qe.addVectors(this.boundingBox.min,Mn.min),this.boundingBox.expandByPoint(qe),qe.addVectors(this.boundingBox.max,Mn.max),this.boundingBox.expandByPoint(qe)):(this.boundingBox.expandByPoint(Mn.min),this.boundingBox.expandByPoint(Mn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Vs);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new D,1/0);return}if(t){const n=this.boundingSphere.center;if(Mn.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){const o=e[r];js.setFromBufferAttribute(o),this.morphTargetsRelative?(qe.addVectors(Mn.min,js.min),Mn.expandByPoint(qe),qe.addVectors(Mn.max,js.max),Mn.expandByPoint(qe)):(Mn.expandByPoint(js.min),Mn.expandByPoint(js.max))}Mn.getCenter(n);let i=0;for(let r=0,a=t.count;r<a;r++)qe.fromBufferAttribute(t,r),i=Math.max(i,n.distanceToSquared(qe));if(e)for(let r=0,a=e.length;r<a;r++){const o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)qe.fromBufferAttribute(o,c),l&&(vs.fromBufferAttribute(t,c),qe.add(vs)),i=Math.max(i,n.distanceToSquared(qe))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=e.position,i=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Re(new Float32Array(4*n.count),4));const a=this.getAttribute("tangent"),o=[],l=[];for(let R=0;R<n.count;R++)o[R]=new D,l[R]=new D;const c=new D,h=new D,d=new D,u=new Wt,f=new Wt,g=new Wt,v=new D,m=new D;function p(R,y,b){c.fromBufferAttribute(n,R),h.fromBufferAttribute(n,y),d.fromBufferAttribute(n,b),u.fromBufferAttribute(r,R),f.fromBufferAttribute(r,y),g.fromBufferAttribute(r,b),h.sub(c),d.sub(c),f.sub(u),g.sub(u);const C=1/(f.x*g.y-g.x*f.y);isFinite(C)&&(v.copy(h).multiplyScalar(g.y).addScaledVector(d,-f.y).multiplyScalar(C),m.copy(d).multiplyScalar(f.x).addScaledVector(h,-g.x).multiplyScalar(C),o[R].add(v),o[y].add(v),o[b].add(v),l[R].add(m),l[y].add(m),l[b].add(m))}let _=this.groups;_.length===0&&(_=[{start:0,count:t.count}]);for(let R=0,y=_.length;R<y;++R){const b=_[R],C=b.start,B=b.count;for(let H=C,U=C+B;H<U;H+=3)p(t.getX(H+0),t.getX(H+1),t.getX(H+2))}const M=new D,x=new D,P=new D,w=new D;function A(R){P.fromBufferAttribute(i,R),w.copy(P);const y=o[R];M.copy(y),M.sub(P.multiplyScalar(P.dot(y))).normalize(),x.crossVectors(w,y);const C=x.dot(l[R])<0?-1:1;a.setXYZW(R,M.x,M.y,M.z,C)}for(let R=0,y=_.length;R<y;++R){const b=_[R],C=b.start,B=b.count;for(let H=C,U=C+B;H<U;H+=3)A(t.getX(H+0)),A(t.getX(H+1)),A(t.getX(H+2))}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Re(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let u=0,f=n.count;u<f;u++)n.setXYZ(u,0,0,0);const i=new D,r=new D,a=new D,o=new D,l=new D,c=new D,h=new D,d=new D;if(t)for(let u=0,f=t.count;u<f;u+=3){const g=t.getX(u+0),v=t.getX(u+1),m=t.getX(u+2);i.fromBufferAttribute(e,g),r.fromBufferAttribute(e,v),a.fromBufferAttribute(e,m),h.subVectors(a,r),d.subVectors(i,r),h.cross(d),o.fromBufferAttribute(n,g),l.fromBufferAttribute(n,v),c.fromBufferAttribute(n,m),o.add(h),l.add(h),c.add(h),n.setXYZ(g,o.x,o.y,o.z),n.setXYZ(v,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let u=0,f=e.count;u<f;u+=3)i.fromBufferAttribute(e,u+0),r.fromBufferAttribute(e,u+1),a.fromBufferAttribute(e,u+2),h.subVectors(a,r),d.subVectors(i,r),h.cross(d),n.setXYZ(u+0,h.x,h.y,h.z),n.setXYZ(u+1,h.x,h.y,h.z),n.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)qe.fromBufferAttribute(t,e),qe.normalize(),t.setXYZ(e,qe.x,qe.y,qe.z)}toNonIndexed(){function t(o,l){const c=o.array,h=o.itemSize,d=o.normalized,u=new c.constructor(l.length*h);let f=0,g=0;for(let v=0,m=l.length;v<m;v++){o.isInterleavedBufferAttribute?f=l[v]*o.data.stride+o.offset:f=l[v]*h;for(let p=0;p<h;p++)u[g++]=c[f++]}return new Re(u,h,d)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new Se,n=this.index.array,i=this.attributes;for(const o in i){const l=i[o],c=t(l,n);e.setAttribute(o,c)}const r=this.morphAttributes;for(const o in r){const l=[],c=r[o];for(let h=0,d=c.length;h<d;h++){const u=c[h],f=t(u,n);l.push(f)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,l=a.length;o<l;o++){const c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){const t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const n=this.attributes;for(const l in n){const c=n[l];t.data.attributes[l]=c.toJSON(t.data)}const i={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let d=0,u=c.length;d<u;d++){const f=c[d];h.push(f.toJSON(t.data))}h.length>0&&(i[l]=h,r=!0)}r&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(t.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const n=t.index;n!==null&&this.setIndex(n.clone(e));const i=t.attributes;for(const c in i){const h=i[c];this.setAttribute(c,h.clone(e))}const r=t.morphAttributes;for(const c in r){const h=[],d=r[c];for(let u=0,f=d.length;u<f;u++)h.push(d[u].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;const a=t.groups;for(let c=0,h=a.length;c<h;c++){const d=a[c];this.addGroup(d.start,d.count,d.materialIndex)}const o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Yl=new se,Pi=new Lh,br=new Vs,Zl=new D,Sr=new D,wr=new D,Tr=new D,za=new D,Er=new D,Kl=new D,Ar=new D;class Kt extends Ve{constructor(t=new Se,e=new hi){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){const o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){const n=this.geometry,i=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;e.fromBufferAttribute(i,t);const o=this.morphTargetInfluences;if(r&&o){Er.set(0,0,0);for(let l=0,c=r.length;l<c;l++){const h=o[l],d=r[l];h!==0&&(za.fromBufferAttribute(d,t),a?Er.addScaledVector(za,h):Er.addScaledVector(za.sub(e),h))}e.add(Er)}return e}raycast(t,e){const n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),br.copy(n.boundingSphere),br.applyMatrix4(r),Pi.copy(t.ray).recast(t.near),!(br.containsPoint(Pi.origin)===!1&&(Pi.intersectSphere(br,Zl)===null||Pi.origin.distanceToSquared(Zl)>(t.far-t.near)**2))&&(Yl.copy(r).invert(),Pi.copy(t.ray).applyMatrix4(Yl),!(n.boundingBox!==null&&Pi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Pi)))}_computeIntersections(t,e,n){let i;const r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,d=r.attributes.normal,u=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,v=u.length;g<v;g++){const m=u[g],p=a[m.materialIndex],_=Math.max(m.start,f.start),M=Math.min(o.count,Math.min(m.start+m.count,f.start+f.count));for(let x=_,P=M;x<P;x+=3){const w=o.getX(x),A=o.getX(x+1),R=o.getX(x+2);i=Cr(this,p,t,n,c,h,d,w,A,R),i&&(i.faceIndex=Math.floor(x/3),i.face.materialIndex=m.materialIndex,e.push(i))}}else{const g=Math.max(0,f.start),v=Math.min(o.count,f.start+f.count);for(let m=g,p=v;m<p;m+=3){const _=o.getX(m),M=o.getX(m+1),x=o.getX(m+2);i=Cr(this,a,t,n,c,h,d,_,M,x),i&&(i.faceIndex=Math.floor(m/3),e.push(i))}}else if(l!==void 0)if(Array.isArray(a))for(let g=0,v=u.length;g<v;g++){const m=u[g],p=a[m.materialIndex],_=Math.max(m.start,f.start),M=Math.min(l.count,Math.min(m.start+m.count,f.start+f.count));for(let x=_,P=M;x<P;x+=3){const w=x,A=x+1,R=x+2;i=Cr(this,p,t,n,c,h,d,w,A,R),i&&(i.faceIndex=Math.floor(x/3),i.face.materialIndex=m.materialIndex,e.push(i))}}else{const g=Math.max(0,f.start),v=Math.min(l.count,f.start+f.count);for(let m=g,p=v;m<p;m+=3){const _=m,M=m+1,x=m+2;i=Cr(this,a,t,n,c,h,d,_,M,x),i&&(i.faceIndex=Math.floor(m/3),e.push(i))}}}}function bu(s,t,e,n,i,r,a,o){let l;if(t.side===hn?l=n.intersectTriangle(a,r,i,!0,o):l=n.intersectTriangle(i,r,a,t.side===wi,o),l===null)return null;Ar.copy(o),Ar.applyMatrix4(s.matrixWorld);const c=e.ray.origin.distanceTo(Ar);return c<e.near||c>e.far?null:{distance:c,point:Ar.clone(),object:s}}function Cr(s,t,e,n,i,r,a,o,l,c){s.getVertexPosition(o,Sr),s.getVertexPosition(l,wr),s.getVertexPosition(c,Tr);const h=bu(s,t,e,n,Sr,wr,Tr,Kl);if(h){const d=new D;Wn.getBarycoord(Kl,Sr,wr,Tr,d),i&&(h.uv=Wn.getInterpolatedAttribute(i,o,l,c,d,new Wt)),r&&(h.uv1=Wn.getInterpolatedAttribute(r,o,l,c,d,new Wt)),a&&(h.normal=Wn.getInterpolatedAttribute(a,o,l,c,d,new D),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const u={a:o,b:l,c,normal:new D,materialIndex:0};Wn.getNormal(Sr,wr,Tr,u.normal),h.face=u,h.barycoord=d}return h}class Ce extends Se{constructor(t=1,e=1,n=1,i=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:i,heightSegments:r,depthSegments:a};const o=this;i=Math.floor(i),r=Math.floor(r),a=Math.floor(a);const l=[],c=[],h=[],d=[];let u=0,f=0;g("z","y","x",-1,-1,n,e,t,a,r,0),g("z","y","x",1,-1,n,e,-t,a,r,1),g("x","z","y",1,1,t,n,e,i,a,2),g("x","z","y",1,-1,t,n,-e,i,a,3),g("x","y","z",1,-1,t,e,n,i,r,4),g("x","y","z",-1,-1,t,e,-n,i,r,5),this.setIndex(l),this.setAttribute("position",new ce(c,3)),this.setAttribute("normal",new ce(h,3)),this.setAttribute("uv",new ce(d,2));function g(v,m,p,_,M,x,P,w,A,R,y){const b=x/A,C=P/R,B=x/2,H=P/2,U=w/2,I=A+1,F=R+1;let O=0,N=0;const Q=new D;for(let Y=0;Y<F;Y++){const ot=Y*C-H;for(let lt=0;lt<I;lt++){const G=lt*b-B;Q[v]=G*_,Q[m]=ot*M,Q[p]=U,c.push(Q.x,Q.y,Q.z),Q[v]=0,Q[m]=0,Q[p]=w>0?1:-1,h.push(Q.x,Q.y,Q.z),d.push(lt/A),d.push(1-Y/R),O+=1}}for(let Y=0;Y<R;Y++)for(let ot=0;ot<A;ot++){const lt=u+ot+I*Y,G=u+ot+I*(Y+1),z=u+(ot+1)+I*(Y+1),K=u+(ot+1)+I*Y;l.push(lt,G,K),l.push(G,z,K),N+=6}o.addGroup(f,N,y),f+=N,u+=O}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ce(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function Bs(s){const t={};for(const e in s){t[e]={};for(const n in s[e]){const i=s[e][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone():Array.isArray(i)?t[e][n]=i.slice():t[e][n]=i}}return t}function ln(s){const t={};for(let e=0;e<s.length;e++){const n=Bs(s[e]);for(const i in n)t[i]=n[i]}return t}function Su(s){const t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function Fh(s){const t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:de.workingColorSpace}const lr={clone:Bs,merge:ln};var wu=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Tu=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class $e extends Gs{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=wu,this.fragmentShader=Tu,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Bs(t.uniforms),this.uniformsGroups=Su(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const i in this.uniforms){const a=this.uniforms[i].value;a&&a.isTexture?e.uniforms[i]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[i]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[i]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[i]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[i]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[i]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[i]={type:"m4",value:a.toArray()}:e.uniforms[i]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const n={};for(const i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}}class Nh extends Ve{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new se,this.projectionMatrix=new se,this.projectionMatrixInverse=new se,this.coordinateSystem=ai}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const gi=new D,jl=new Wt,Jl=new Wt;class kn extends Nh{constructor(t=50,e=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=or*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(ir*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return or*2*Math.atan(Math.tan(ir*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){gi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(gi.x,gi.y).multiplyScalar(-t/gi.z),gi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(gi.x,gi.y).multiplyScalar(-t/gi.z)}getViewSize(t,e){return this.getViewBounds(t,jl,Jl),e.subVectors(Jl,jl)}setViewOffset(t,e,n,i,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(ir*.5*this.fov)/this.zoom,n=2*e,i=this.aspect*n,r=-.5*i;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*i/l,e-=a.offsetY*n/c,i*=a.width/l,n*=a.height/c}const o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+i,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const _s=-90,xs=1;class Eu extends Ve{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const i=new kn(_s,xs,t,e);i.layers=this.layers,this.add(i);const r=new kn(_s,xs,t,e);r.layers=this.layers,this.add(r);const a=new kn(_s,xs,t,e);a.layers=this.layers,this.add(a);const o=new kn(_s,xs,t,e);o.layers=this.layers,this.add(o);const l=new kn(_s,xs,t,e);l.layers=this.layers,this.add(l);const c=new kn(_s,xs,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[n,i,r,a,o,l]=e;for(const c of e)this.remove(c);if(t===ai)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===aa)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,a,o,l,c,h]=this.children,d=t.getRenderTarget(),u=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;const v=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,i),t.render(e,r),t.setRenderTarget(n,1,i),t.render(e,a),t.setRenderTarget(n,2,i),t.render(e,o),t.setRenderTarget(n,3,i),t.render(e,l),t.setRenderTarget(n,4,i),t.render(e,c),n.texture.generateMipmaps=v,t.setRenderTarget(n,5,i),t.render(e,h),t.setRenderTarget(d,u,f),t.xr.enabled=g,n.texture.needsPMREMUpdate=!0}}class Bh extends dn{constructor(t,e,n,i,r,a,o,l,c,h){t=t!==void 0?t:[],e=e!==void 0?e:ks,super(t,e,n,i,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class Au extends In{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const n={width:t,height:t,depth:1},i=[n,n,n,n,n,n];this.texture=new Bh(i,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:Zn}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},i=new Ce(5,5,5),r=new $e({name:"CubemapFromEquirect",uniforms:Bs(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:hn,blending:oi});r.uniforms.tEquirect.value=e;const a=new Kt(i,r),o=e.minFilter;return e.minFilter===Ji&&(e.minFilter=Zn),new Eu(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e,n,i){const r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,i);t.setRenderTarget(r)}}class me extends Ve{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Cu={type:"move"};class Ha{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new me,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new me,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new D,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new D),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new me,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new D,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new D),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let i=null,r=null,a=null;const o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(const v of t.hand.values()){const m=e.getJointPose(v,n),p=this._getHandJoint(c,v);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}const h=c.joints["index-finger-tip"],d=c.joints["thumb-tip"],u=h.position.distanceTo(d.position),f=.02,g=.005;c.inputState.pinching&&u>f+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&u<=f-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(i=e.getPose(t.targetRaySpace,n),i===null&&r!==null&&(i=r),i!==null&&(o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,i.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(i.linearVelocity)):o.hasLinearVelocity=!1,i.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(i.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Cu)))}return o!==null&&(o.visible=i!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const n=new me;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}class _l{constructor(t,e=1,n=1e3){this.isFog=!0,this.name="",this.color=new Et(t),this.near=e,this.far=n}clone(){return new _l(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}}class Ru extends Ve{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new tn,this.environmentIntensity=1,this.environmentRotation=new tn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}}class Pu extends dn{constructor(t=null,e=1,n=1,i,r,a,o,l,c=wn,h=wn,d,u){super(null,a,o,l,c,h,i,r,d,u),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class la extends Re{constructor(t,e,n,i=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const ys=new se,Ql=new se,Rr=[],tc=new is,Lu=new se,Js=new Kt,Qs=new Vs;class xl extends Kt{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new la(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,Lu)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new is),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,ys),tc.copy(t.boundingBox).applyMatrix4(ys),this.boundingBox.union(tc)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Vs),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,ys),Qs.copy(t.boundingSphere).applyMatrix4(ys),this.boundingSphere.union(Qs)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){const n=e.morphTargetInfluences,i=this.morphTexture.source.data.data,r=n.length+1,a=t*r+1;for(let o=0;o<n.length;o++)n[o]=i[a+o]}raycast(t,e){const n=this.matrixWorld,i=this.count;if(Js.geometry=this.geometry,Js.material=this.material,Js.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Qs.copy(this.boundingSphere),Qs.applyMatrix4(n),t.ray.intersectsSphere(Qs)!==!1))for(let r=0;r<i;r++){this.getMatrixAt(r,ys),Ql.multiplyMatrices(n,ys),Js.matrixWorld=Ql,Js.raycast(t,Rr);for(let a=0,o=Rr.length;a<o;a++){const l=Rr[a];l.instanceId=r,l.object=this,e.push(l)}Rr.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new la(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){const n=e.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new Pu(new Float32Array(i*this.count),i,this.count,ul,Kn));const r=this.morphTexture.source.data.data;let a=0;for(let c=0;c<n.length;c++)a+=n[c];const o=this.geometry.morphTargetsRelative?1:1-a,l=i*t;r[l]=o,r.set(n,l+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}}const Va=new D,Du=new D,ku=new Jt;class Gi{constructor(t=new D(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){const i=Va.subVectors(n,e).cross(Du.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const n=t.delta(Va),i=this.normal.dot(n);if(i===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const r=-(t.start.dot(this.normal)+this.constant)/i;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){const e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const n=e||ku.getNormalMatrix(t),i=this.coplanarPoint(Va).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const Li=new Vs,Pr=new D;class yl{constructor(t=new Gi,e=new Gi,n=new Gi,i=new Gi,r=new Gi,a=new Gi){this.planes=[t,e,n,i,r,a]}set(t,e,n,i,r,a){const o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(i),o[4].copy(r),o[5].copy(a),this}copy(t){const e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=ai){const n=this.planes,i=t.elements,r=i[0],a=i[1],o=i[2],l=i[3],c=i[4],h=i[5],d=i[6],u=i[7],f=i[8],g=i[9],v=i[10],m=i[11],p=i[12],_=i[13],M=i[14],x=i[15];if(n[0].setComponents(l-r,u-c,m-f,x-p).normalize(),n[1].setComponents(l+r,u+c,m+f,x+p).normalize(),n[2].setComponents(l+a,u+h,m+g,x+_).normalize(),n[3].setComponents(l-a,u-h,m-g,x-_).normalize(),n[4].setComponents(l-o,u-d,m-v,x-M).normalize(),e===ai)n[5].setComponents(l+o,u+d,m+v,x+M).normalize();else if(e===aa)n[5].setComponents(o,d,v,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Li.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Li.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Li)}intersectsSprite(t){return Li.center.set(0,0,0),Li.radius=.7071067811865476,Li.applyMatrix4(t.matrixWorld),this.intersectsSphere(Li)}intersectsSphere(t){const e=this.planes,n=t.center,i=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(t){const e=this.planes;for(let n=0;n<6;n++){const i=e[n];if(Pr.x=i.normal.x>0?t.max.x:t.min.x,Pr.y=i.normal.y>0?t.max.y:t.min.y,Pr.z=i.normal.z>0?t.max.z:t.min.z,i.distanceToPoint(Pr)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class Iu extends Gs{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Et(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}const ec=new se,el=new Lh,Lr=new Vs,Dr=new D;class Oh extends Ve{constructor(t=new Se,e=new Iu){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){const n=this.geometry,i=this.matrixWorld,r=t.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Lr.copy(n.boundingSphere),Lr.applyMatrix4(i),Lr.radius+=r,t.ray.intersectsSphere(Lr)===!1)return;ec.copy(i).invert(),el.copy(t.ray).applyMatrix4(ec);const o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=n.index,d=n.attributes.position;if(c!==null){const u=Math.max(0,a.start),f=Math.min(c.count,a.start+a.count);for(let g=u,v=f;g<v;g++){const m=c.getX(g);Dr.fromBufferAttribute(d,m),nc(Dr,m,l,i,t,e,this)}}else{const u=Math.max(0,a.start),f=Math.min(d.count,a.start+a.count);for(let g=u,v=f;g<v;g++)Dr.fromBufferAttribute(d,g),nc(Dr,g,l,i,t,e,this)}}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){const o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}}function nc(s,t,e,n,i,r,a){const o=el.distanceSqToPoint(s);if(o<e){const l=new D;el.closestPointToPoint(s,l),l.applyMatrix4(n);const c=i.ray.origin.distanceTo(l);if(c<i.near||c>i.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}class zh extends dn{constructor(t,e,n,i,r,a,o,l,c,h=Ps){if(h!==Ps&&h!==Fs)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===Ps&&(n=ts),n===void 0&&h===Fs&&(n=Us),super(null,i,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=o!==void 0?o:wn,this.minFilter=l!==void 0?l:wn,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new vl(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}class Ml extends Se{constructor(t=1,e=32,n=0,i=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:i},e=Math.max(3,e);const r=[],a=[],o=[],l=[],c=new D,h=new Wt;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let d=0,u=3;d<=e;d++,u+=3){const f=n+d/e*i;c.x=t*Math.cos(f),c.y=t*Math.sin(f),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[u]/t+1)/2,h.y=(a[u+1]/t+1)/2,l.push(h.x,h.y)}for(let d=1;d<=e;d++)r.push(d,d+1,0);this.setIndex(r),this.setAttribute("position",new ce(a,3)),this.setAttribute("normal",new ce(o,3)),this.setAttribute("uv",new ce(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ml(t.radius,t.segments,t.thetaStart,t.thetaLength)}}class Ie extends Se{constructor(t=1,e=1,n=1,i=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:i,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};const c=this;i=Math.floor(i),r=Math.floor(r);const h=[],d=[],u=[],f=[];let g=0;const v=[],m=n/2;let p=0;_(),a===!1&&(t>0&&M(!0),e>0&&M(!1)),this.setIndex(h),this.setAttribute("position",new ce(d,3)),this.setAttribute("normal",new ce(u,3)),this.setAttribute("uv",new ce(f,2));function _(){const x=new D,P=new D;let w=0;const A=(e-t)/n;for(let R=0;R<=r;R++){const y=[],b=R/r,C=b*(e-t)+t;for(let B=0;B<=i;B++){const H=B/i,U=H*l+o,I=Math.sin(U),F=Math.cos(U);P.x=C*I,P.y=-b*n+m,P.z=C*F,d.push(P.x,P.y,P.z),x.set(I,A,F).normalize(),u.push(x.x,x.y,x.z),f.push(H,1-b),y.push(g++)}v.push(y)}for(let R=0;R<i;R++)for(let y=0;y<r;y++){const b=v[y][R],C=v[y+1][R],B=v[y+1][R+1],H=v[y][R+1];(t>0||y!==0)&&(h.push(b,C,H),w+=3),(e>0||y!==r-1)&&(h.push(C,B,H),w+=3)}c.addGroup(p,w,0),p+=w}function M(x){const P=g,w=new Wt,A=new D;let R=0;const y=x===!0?t:e,b=x===!0?1:-1;for(let B=1;B<=i;B++)d.push(0,m*b,0),u.push(0,b,0),f.push(.5,.5),g++;const C=g;for(let B=0;B<=i;B++){const U=B/i*l+o,I=Math.cos(U),F=Math.sin(U);A.x=y*F,A.y=m*b,A.z=y*I,d.push(A.x,A.y,A.z),u.push(0,b,0),w.x=I*.5+.5,w.y=F*.5*b+.5,f.push(w.x,w.y),g++}for(let B=0;B<i;B++){const H=P+B,U=C+B;x===!0?h.push(U,U+1,H):h.push(U+1,U,H),R+=3}c.addGroup(p,R,x===!0?1:2),p+=R}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ie(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class es extends Ie{constructor(t=1,e=1,n=32,i=1,r=!1,a=0,o=Math.PI*2){super(0,t,e,n,i,r,a,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:i,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(t){return new es(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class cr extends Se{constructor(t=[],e=[],n=1,i=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:i};const r=[],a=[];o(i),c(n),h(),this.setAttribute("position",new ce(r,3)),this.setAttribute("normal",new ce(r.slice(),3)),this.setAttribute("uv",new ce(a,2)),i===0?this.computeVertexNormals():this.normalizeNormals();function o(_){const M=new D,x=new D,P=new D;for(let w=0;w<e.length;w+=3)f(e[w+0],M),f(e[w+1],x),f(e[w+2],P),l(M,x,P,_)}function l(_,M,x,P){const w=P+1,A=[];for(let R=0;R<=w;R++){A[R]=[];const y=_.clone().lerp(x,R/w),b=M.clone().lerp(x,R/w),C=w-R;for(let B=0;B<=C;B++)B===0&&R===w?A[R][B]=y:A[R][B]=y.clone().lerp(b,B/C)}for(let R=0;R<w;R++)for(let y=0;y<2*(w-R)-1;y++){const b=Math.floor(y/2);y%2===0?(u(A[R][b+1]),u(A[R+1][b]),u(A[R][b])):(u(A[R][b+1]),u(A[R+1][b+1]),u(A[R+1][b]))}}function c(_){const M=new D;for(let x=0;x<r.length;x+=3)M.x=r[x+0],M.y=r[x+1],M.z=r[x+2],M.normalize().multiplyScalar(_),r[x+0]=M.x,r[x+1]=M.y,r[x+2]=M.z}function h(){const _=new D;for(let M=0;M<r.length;M+=3){_.x=r[M+0],_.y=r[M+1],_.z=r[M+2];const x=m(_)/2/Math.PI+.5,P=p(_)/Math.PI+.5;a.push(x,1-P)}g(),d()}function d(){for(let _=0;_<a.length;_+=6){const M=a[_+0],x=a[_+2],P=a[_+4],w=Math.max(M,x,P),A=Math.min(M,x,P);w>.9&&A<.1&&(M<.2&&(a[_+0]+=1),x<.2&&(a[_+2]+=1),P<.2&&(a[_+4]+=1))}}function u(_){r.push(_.x,_.y,_.z)}function f(_,M){const x=_*3;M.x=t[x+0],M.y=t[x+1],M.z=t[x+2]}function g(){const _=new D,M=new D,x=new D,P=new D,w=new Wt,A=new Wt,R=new Wt;for(let y=0,b=0;y<r.length;y+=9,b+=6){_.set(r[y+0],r[y+1],r[y+2]),M.set(r[y+3],r[y+4],r[y+5]),x.set(r[y+6],r[y+7],r[y+8]),w.set(a[b+0],a[b+1]),A.set(a[b+2],a[b+3]),R.set(a[b+4],a[b+5]),P.copy(_).add(M).add(x).divideScalar(3);const C=m(P);v(w,b+0,_,C),v(A,b+2,M,C),v(R,b+4,x,C)}}function v(_,M,x,P){P<0&&_.x===1&&(a[M]=_.x-1),x.x===0&&x.z===0&&(a[M]=P/2/Math.PI+.5)}function m(_){return Math.atan2(_.z,-_.x)}function p(_){return Math.atan2(-_.y,Math.sqrt(_.x*_.x+_.z*_.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new cr(t.vertices,t.indices,t.radius,t.details)}}class va extends cr{constructor(t=1,e=0){const n=(1+Math.sqrt(5))/2,i=1/n,r=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-i,-n,0,-i,n,0,i,-n,0,i,n,-i,-n,0,-i,n,0,i,-n,0,i,n,0,-n,0,-i,n,0,-i,-n,0,i,n,0,i],a=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(r,a,t,e),this.type="DodecahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new va(t.radius,t.detail)}}class cn extends cr{constructor(t=1,e=0){const n=(1+Math.sqrt(5))/2,i=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(i,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new cn(t.radius,t.detail)}}class _a extends cr{constructor(t=1,e=0){const n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],i=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,i,t,e),this.type="OctahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new _a(t.radius,t.detail)}}class hr extends Se{constructor(t=1,e=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:i};const r=t/2,a=e/2,o=Math.floor(n),l=Math.floor(i),c=o+1,h=l+1,d=t/o,u=e/l,f=[],g=[],v=[],m=[];for(let p=0;p<h;p++){const _=p*u-a;for(let M=0;M<c;M++){const x=M*d-r;g.push(x,-_,0),v.push(0,0,1),m.push(M/o),m.push(1-p/l)}}for(let p=0;p<l;p++)for(let _=0;_<o;_++){const M=_+c*p,x=_+c*(p+1),P=_+1+c*(p+1),w=_+1+c*p;f.push(M,x,w),f.push(x,P,w)}this.setIndex(f),this.setAttribute("position",new ce(g,3)),this.setAttribute("normal",new ce(v,3)),this.setAttribute("uv",new ce(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new hr(t.width,t.height,t.widthSegments,t.heightSegments)}}class bl extends Se{constructor(t=1,e=32,n=16,i=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:i,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));const l=Math.min(a+o,Math.PI);let c=0;const h=[],d=new D,u=new D,f=[],g=[],v=[],m=[];for(let p=0;p<=n;p++){const _=[],M=p/n;let x=0;p===0&&a===0?x=.5/e:p===n&&l===Math.PI&&(x=-.5/e);for(let P=0;P<=e;P++){const w=P/e;d.x=-t*Math.cos(i+w*r)*Math.sin(a+M*o),d.y=t*Math.cos(a+M*o),d.z=t*Math.sin(i+w*r)*Math.sin(a+M*o),g.push(d.x,d.y,d.z),u.copy(d).normalize(),v.push(u.x,u.y,u.z),m.push(w+x,1-M),_.push(c++)}h.push(_)}for(let p=0;p<n;p++)for(let _=0;_<e;_++){const M=h[p][_+1],x=h[p][_],P=h[p+1][_],w=h[p+1][_+1];(p!==0||a>0)&&f.push(M,x,w),(p!==n-1||l<Math.PI)&&f.push(x,P,w)}this.setIndex(f),this.setAttribute("position",new ce(g,3)),this.setAttribute("normal",new ce(v,3)),this.setAttribute("uv",new ce(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new bl(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class ca extends Se{constructor(t=1,e=.4,n=12,i=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:i,arc:r},n=Math.floor(n),i=Math.floor(i);const a=[],o=[],l=[],c=[],h=new D,d=new D,u=new D;for(let f=0;f<=n;f++)for(let g=0;g<=i;g++){const v=g/i*r,m=f/n*Math.PI*2;d.x=(t+e*Math.cos(m))*Math.cos(v),d.y=(t+e*Math.cos(m))*Math.sin(v),d.z=e*Math.sin(m),o.push(d.x,d.y,d.z),h.x=t*Math.cos(v),h.y=t*Math.sin(v),u.subVectors(d,h).normalize(),l.push(u.x,u.y,u.z),c.push(g/i),c.push(f/n)}for(let f=1;f<=n;f++)for(let g=1;g<=i;g++){const v=(i+1)*f+g-1,m=(i+1)*(f-1)+g-1,p=(i+1)*(f-1)+g,_=(i+1)*f+g;a.push(v,m,_),a.push(m,p,_)}this.setIndex(a),this.setAttribute("position",new ce(o,3)),this.setAttribute("normal",new ce(l,3)),this.setAttribute("uv",new ce(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new ca(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}}class Uu extends $e{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class Fe extends Gs{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Et(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Et(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ah,this.normalScale=new Wt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new tn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class Fu extends Gs{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Pd,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class Nu extends Gs{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}class Hh extends Ve{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Et(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}}class Bu extends Hh{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Ve.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Et(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}}const Ga=new se,ic=new D,sc=new D;class Ou{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Wt(512,512),this.map=null,this.mapPass=null,this.matrix=new se,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new yl,this._frameExtents=new Wt(1,1),this._viewportCount=1,this._viewports=[new Ue(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,n=this.matrix;ic.setFromMatrixPosition(t.matrixWorld),e.position.copy(ic),sc.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(sc),e.updateMatrixWorld(),Ga.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Ga),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Ga)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}class Sl extends Nh{constructor(t=-1,e=1,n=1,i=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=i,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,i,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2;let r=n-t,a=n+t,o=i+e,l=i-e;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}class zu extends Ou{constructor(){super(new Sl(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Hu extends Hh{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Ve.DEFAULT_UP),this.updateMatrix(),this.target=new Ve,this.shadow=new zu}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}class Vu extends kn{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t,this.index=0}}class Gu{constructor(t=!0){this.autoStart=t,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1}start(){this.startTime=rc(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let t=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){const e=rc();t=(e-this.oldTime)/1e3,this.oldTime=e,this.elapsedTime+=t}return t}}function rc(){return performance.now()}function ac(s,t,e,n){const i=Wu(n);switch(e){case Mh:return s*t;case Sh:return s*t;case wh:return s*t*2;case ul:return s*t/i.components*i.byteLength;case fl:return s*t/i.components*i.byteLength;case Th:return s*t*2/i.components*i.byteLength;case pl:return s*t*2/i.components*i.byteLength;case bh:return s*t*3/i.components*i.byteLength;case Xn:return s*t*4/i.components*i.byteLength;case ml:return s*t*4/i.components*i.byteLength;case Qr:case ta:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case ea:case na:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Ro:case Lo:return Math.max(s,16)*Math.max(t,8)/4;case Co:case Po:return Math.max(s,8)*Math.max(t,8)/2;case Do:case ko:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Io:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Uo:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Fo:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case No:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case Bo:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case Oo:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case zo:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case Ho:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case Vo:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case Go:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case Wo:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case Xo:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case qo:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case $o:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case Yo:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case ia:case Zo:case Ko:return Math.ceil(s/4)*Math.ceil(t/4)*16;case Eh:case jo:return Math.ceil(s/4)*Math.ceil(t/4)*8;case Jo:case Qo:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Wu(s){switch(s){case ci:case _h:return{byteLength:1,components:1};case ar:case xh:case jn:return{byteLength:2,components:1};case hl:case dl:return{byteLength:2,components:4};case ts:case cl:case Kn:return{byteLength:4,components:1};case yh:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:ol}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=ol);/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function Vh(){let s=null,t=!1,e=null,n=null;function i(r,a){e(r,a),n=s.requestAnimationFrame(i)}return{start:function(){t!==!0&&e!==null&&(n=s.requestAnimationFrame(i),t=!0)},stop:function(){s.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){s=r}}}function Xu(s){const t=new WeakMap;function e(o,l){const c=o.array,h=o.usage,d=c.byteLength,u=s.createBuffer();s.bindBuffer(l,u),s.bufferData(l,c,h),o.onUploadCallback();let f;if(c instanceof Float32Array)f=s.FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?f=s.HALF_FLOAT:f=s.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=s.SHORT;else if(c instanceof Uint32Array)f=s.UNSIGNED_INT;else if(c instanceof Int32Array)f=s.INT;else if(c instanceof Int8Array)f=s.BYTE;else if(c instanceof Uint8Array)f=s.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:u,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:d}}function n(o,l,c){const h=l.array,d=l.updateRanges;if(s.bindBuffer(c,o),d.length===0)s.bufferSubData(c,0,h);else{d.sort((f,g)=>f.start-g.start);let u=0;for(let f=1;f<d.length;f++){const g=d[u],v=d[f];v.start<=g.start+g.count+1?g.count=Math.max(g.count,v.start+v.count-g.start):(++u,d[u]=v)}d.length=u+1;for(let f=0,g=d.length;f<g;f++){const v=d[f];s.bufferSubData(c,v.start*h.BYTES_PER_ELEMENT,h,v.start,v.count)}l.clearUpdateRanges()}l.onUploadCallback()}function i(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);const l=t.get(o);l&&(s.deleteBuffer(l.buffer),t.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const h=t.get(o);(!h||h.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const c=t.get(o);if(c===void 0)t.set(o,e(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:i,remove:r,update:a}}var qu=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,$u=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Yu=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Zu=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Ku=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,ju=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Ju=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Qu=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,tf=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,ef=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,nf=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,sf=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,rf=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,af=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,of=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,lf=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,cf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,hf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,df=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,uf=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,ff=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,pf=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,mf=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,gf=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,vf=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,_f=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,xf=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,yf=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Mf=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,bf=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Sf="gl_FragColor = linearToOutputTexel( gl_FragColor );",wf=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Tf=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,Ef=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Af=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Cf=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Rf=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Pf=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Lf=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Df=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,kf=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,If=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Uf=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Ff=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Nf=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Bf=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,Of=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,zf=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Hf=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Vf=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Gf=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Wf=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Xf=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,qf=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,$f=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Yf=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Zf=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Kf=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,jf=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Jf=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Qf=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,tp=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,ep=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,np=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,ip=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,sp=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,rp=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,ap=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,op=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,lp=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,cp=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,hp=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,dp=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,up=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,fp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,pp=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,mp=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,gp=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,vp=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,_p=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,xp=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,yp=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Mp=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,bp=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Sp=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,wp=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Tp=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Ep=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Ap=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Cp=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,Rp=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Pp=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Lp=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Dp=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,kp=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Ip=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Up=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Fp=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Np=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Bp=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Op=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,zp=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Hp=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Vp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Gp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Wp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Xp=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const qp=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,$p=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Yp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Zp=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Kp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,jp=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Jp=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Qp=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,t0=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,e0=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,n0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,i0=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,s0=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,r0=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,a0=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,o0=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,l0=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,c0=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,h0=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,d0=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,u0=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,f0=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,p0=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,m0=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,g0=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,v0=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,_0=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,x0=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,y0=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,M0=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,b0=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,S0=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,w0=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,T0=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,ee={alphahash_fragment:qu,alphahash_pars_fragment:$u,alphamap_fragment:Yu,alphamap_pars_fragment:Zu,alphatest_fragment:Ku,alphatest_pars_fragment:ju,aomap_fragment:Ju,aomap_pars_fragment:Qu,batching_pars_vertex:tf,batching_vertex:ef,begin_vertex:nf,beginnormal_vertex:sf,bsdfs:rf,iridescence_fragment:af,bumpmap_pars_fragment:of,clipping_planes_fragment:lf,clipping_planes_pars_fragment:cf,clipping_planes_pars_vertex:hf,clipping_planes_vertex:df,color_fragment:uf,color_pars_fragment:ff,color_pars_vertex:pf,color_vertex:mf,common:gf,cube_uv_reflection_fragment:vf,defaultnormal_vertex:_f,displacementmap_pars_vertex:xf,displacementmap_vertex:yf,emissivemap_fragment:Mf,emissivemap_pars_fragment:bf,colorspace_fragment:Sf,colorspace_pars_fragment:wf,envmap_fragment:Tf,envmap_common_pars_fragment:Ef,envmap_pars_fragment:Af,envmap_pars_vertex:Cf,envmap_physical_pars_fragment:Of,envmap_vertex:Rf,fog_vertex:Pf,fog_pars_vertex:Lf,fog_fragment:Df,fog_pars_fragment:kf,gradientmap_pars_fragment:If,lightmap_pars_fragment:Uf,lights_lambert_fragment:Ff,lights_lambert_pars_fragment:Nf,lights_pars_begin:Bf,lights_toon_fragment:zf,lights_toon_pars_fragment:Hf,lights_phong_fragment:Vf,lights_phong_pars_fragment:Gf,lights_physical_fragment:Wf,lights_physical_pars_fragment:Xf,lights_fragment_begin:qf,lights_fragment_maps:$f,lights_fragment_end:Yf,logdepthbuf_fragment:Zf,logdepthbuf_pars_fragment:Kf,logdepthbuf_pars_vertex:jf,logdepthbuf_vertex:Jf,map_fragment:Qf,map_pars_fragment:tp,map_particle_fragment:ep,map_particle_pars_fragment:np,metalnessmap_fragment:ip,metalnessmap_pars_fragment:sp,morphinstance_vertex:rp,morphcolor_vertex:ap,morphnormal_vertex:op,morphtarget_pars_vertex:lp,morphtarget_vertex:cp,normal_fragment_begin:hp,normal_fragment_maps:dp,normal_pars_fragment:up,normal_pars_vertex:fp,normal_vertex:pp,normalmap_pars_fragment:mp,clearcoat_normal_fragment_begin:gp,clearcoat_normal_fragment_maps:vp,clearcoat_pars_fragment:_p,iridescence_pars_fragment:xp,opaque_fragment:yp,packing:Mp,premultiplied_alpha_fragment:bp,project_vertex:Sp,dithering_fragment:wp,dithering_pars_fragment:Tp,roughnessmap_fragment:Ep,roughnessmap_pars_fragment:Ap,shadowmap_pars_fragment:Cp,shadowmap_pars_vertex:Rp,shadowmap_vertex:Pp,shadowmask_pars_fragment:Lp,skinbase_vertex:Dp,skinning_pars_vertex:kp,skinning_vertex:Ip,skinnormal_vertex:Up,specularmap_fragment:Fp,specularmap_pars_fragment:Np,tonemapping_fragment:Bp,tonemapping_pars_fragment:Op,transmission_fragment:zp,transmission_pars_fragment:Hp,uv_pars_fragment:Vp,uv_pars_vertex:Gp,uv_vertex:Wp,worldpos_vertex:Xp,background_vert:qp,background_frag:$p,backgroundCube_vert:Yp,backgroundCube_frag:Zp,cube_vert:Kp,cube_frag:jp,depth_vert:Jp,depth_frag:Qp,distanceRGBA_vert:t0,distanceRGBA_frag:e0,equirect_vert:n0,equirect_frag:i0,linedashed_vert:s0,linedashed_frag:r0,meshbasic_vert:a0,meshbasic_frag:o0,meshlambert_vert:l0,meshlambert_frag:c0,meshmatcap_vert:h0,meshmatcap_frag:d0,meshnormal_vert:u0,meshnormal_frag:f0,meshphong_vert:p0,meshphong_frag:m0,meshphysical_vert:g0,meshphysical_frag:v0,meshtoon_vert:_0,meshtoon_frag:x0,points_vert:y0,points_frag:M0,shadow_vert:b0,shadow_frag:S0,sprite_vert:w0,sprite_frag:T0},At={common:{diffuse:{value:new Et(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Jt},alphaMap:{value:null},alphaMapTransform:{value:new Jt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Jt}},envmap:{envMap:{value:null},envMapRotation:{value:new Jt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Jt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Jt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Jt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Jt},normalScale:{value:new Wt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Jt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Jt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Jt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Jt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Et(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Et(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Jt},alphaTest:{value:0},uvTransform:{value:new Jt}},sprite:{diffuse:{value:new Et(16777215)},opacity:{value:1},center:{value:new Wt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Jt},alphaMap:{value:null},alphaMapTransform:{value:new Jt},alphaTest:{value:0}}},Yn={basic:{uniforms:ln([At.common,At.specularmap,At.envmap,At.aomap,At.lightmap,At.fog]),vertexShader:ee.meshbasic_vert,fragmentShader:ee.meshbasic_frag},lambert:{uniforms:ln([At.common,At.specularmap,At.envmap,At.aomap,At.lightmap,At.emissivemap,At.bumpmap,At.normalmap,At.displacementmap,At.fog,At.lights,{emissive:{value:new Et(0)}}]),vertexShader:ee.meshlambert_vert,fragmentShader:ee.meshlambert_frag},phong:{uniforms:ln([At.common,At.specularmap,At.envmap,At.aomap,At.lightmap,At.emissivemap,At.bumpmap,At.normalmap,At.displacementmap,At.fog,At.lights,{emissive:{value:new Et(0)},specular:{value:new Et(1118481)},shininess:{value:30}}]),vertexShader:ee.meshphong_vert,fragmentShader:ee.meshphong_frag},standard:{uniforms:ln([At.common,At.envmap,At.aomap,At.lightmap,At.emissivemap,At.bumpmap,At.normalmap,At.displacementmap,At.roughnessmap,At.metalnessmap,At.fog,At.lights,{emissive:{value:new Et(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ee.meshphysical_vert,fragmentShader:ee.meshphysical_frag},toon:{uniforms:ln([At.common,At.aomap,At.lightmap,At.emissivemap,At.bumpmap,At.normalmap,At.displacementmap,At.gradientmap,At.fog,At.lights,{emissive:{value:new Et(0)}}]),vertexShader:ee.meshtoon_vert,fragmentShader:ee.meshtoon_frag},matcap:{uniforms:ln([At.common,At.bumpmap,At.normalmap,At.displacementmap,At.fog,{matcap:{value:null}}]),vertexShader:ee.meshmatcap_vert,fragmentShader:ee.meshmatcap_frag},points:{uniforms:ln([At.points,At.fog]),vertexShader:ee.points_vert,fragmentShader:ee.points_frag},dashed:{uniforms:ln([At.common,At.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ee.linedashed_vert,fragmentShader:ee.linedashed_frag},depth:{uniforms:ln([At.common,At.displacementmap]),vertexShader:ee.depth_vert,fragmentShader:ee.depth_frag},normal:{uniforms:ln([At.common,At.bumpmap,At.normalmap,At.displacementmap,{opacity:{value:1}}]),vertexShader:ee.meshnormal_vert,fragmentShader:ee.meshnormal_frag},sprite:{uniforms:ln([At.sprite,At.fog]),vertexShader:ee.sprite_vert,fragmentShader:ee.sprite_frag},background:{uniforms:{uvTransform:{value:new Jt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ee.background_vert,fragmentShader:ee.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Jt}},vertexShader:ee.backgroundCube_vert,fragmentShader:ee.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ee.cube_vert,fragmentShader:ee.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ee.equirect_vert,fragmentShader:ee.equirect_frag},distanceRGBA:{uniforms:ln([At.common,At.displacementmap,{referencePosition:{value:new D},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ee.distanceRGBA_vert,fragmentShader:ee.distanceRGBA_frag},shadow:{uniforms:ln([At.lights,At.fog,{color:{value:new Et(0)},opacity:{value:1}}]),vertexShader:ee.shadow_vert,fragmentShader:ee.shadow_frag}};Yn.physical={uniforms:ln([Yn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Jt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Jt},clearcoatNormalScale:{value:new Wt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Jt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Jt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Jt},sheen:{value:0},sheenColor:{value:new Et(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Jt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Jt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Jt},transmissionSamplerSize:{value:new Wt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Jt},attenuationDistance:{value:0},attenuationColor:{value:new Et(0)},specularColor:{value:new Et(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Jt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Jt},anisotropyVector:{value:new Wt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Jt}}]),vertexShader:ee.meshphysical_vert,fragmentShader:ee.meshphysical_frag};const kr={r:0,b:0,g:0},Di=new tn,E0=new se;function A0(s,t,e,n,i,r,a){const o=new Et(0);let l=r===!0?0:1,c,h,d=null,u=0,f=null;function g(M){let x=M.isScene===!0?M.background:null;return x&&x.isTexture&&(x=(M.backgroundBlurriness>0?e:t).get(x)),x}function v(M){let x=!1;const P=g(M);P===null?p(o,l):P&&P.isColor&&(p(P,1),x=!0);const w=s.xr.getEnvironmentBlendMode();w==="additive"?n.buffers.color.setClear(0,0,0,1,a):w==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(s.autoClear||x)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function m(M,x){const P=g(x);P&&(P.isCubeTexture||P.mapping===ga)?(h===void 0&&(h=new Kt(new Ce(1,1,1),new $e({name:"BackgroundCubeMaterial",uniforms:Bs(Yn.backgroundCube.uniforms),vertexShader:Yn.backgroundCube.vertexShader,fragmentShader:Yn.backgroundCube.fragmentShader,side:hn,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(w,A,R){this.matrixWorld.copyPosition(R.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(h)),Di.copy(x.backgroundRotation),Di.x*=-1,Di.y*=-1,Di.z*=-1,P.isCubeTexture&&P.isRenderTargetTexture===!1&&(Di.y*=-1,Di.z*=-1),h.material.uniforms.envMap.value=P,h.material.uniforms.flipEnvMap.value=P.isCubeTexture&&P.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=x.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(E0.makeRotationFromEuler(Di)),h.material.toneMapped=de.getTransfer(P.colorSpace)!==xe,(d!==P||u!==P.version||f!==s.toneMapping)&&(h.material.needsUpdate=!0,d=P,u=P.version,f=s.toneMapping),h.layers.enableAll(),M.unshift(h,h.geometry,h.material,0,0,null)):P&&P.isTexture&&(c===void 0&&(c=new Kt(new hr(2,2),new $e({name:"BackgroundMaterial",uniforms:Bs(Yn.background.uniforms),vertexShader:Yn.background.vertexShader,fragmentShader:Yn.background.fragmentShader,side:wi,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(c)),c.material.uniforms.t2D.value=P,c.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,c.material.toneMapped=de.getTransfer(P.colorSpace)!==xe,P.matrixAutoUpdate===!0&&P.updateMatrix(),c.material.uniforms.uvTransform.value.copy(P.matrix),(d!==P||u!==P.version||f!==s.toneMapping)&&(c.material.needsUpdate=!0,d=P,u=P.version,f=s.toneMapping),c.layers.enableAll(),M.unshift(c,c.geometry,c.material,0,0,null))}function p(M,x){M.getRGB(kr,Fh(s)),n.buffers.color.setClear(kr.r,kr.g,kr.b,x,a)}function _(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(M,x=1){o.set(M),l=x,p(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(M){l=M,p(o,l)},render:v,addToRenderList:m,dispose:_}}function C0(s,t){const e=s.getParameter(s.MAX_VERTEX_ATTRIBS),n={},i=u(null);let r=i,a=!1;function o(b,C,B,H,U){let I=!1;const F=d(H,B,C);r!==F&&(r=F,c(r.object)),I=f(b,H,B,U),I&&g(b,H,B,U),U!==null&&t.update(U,s.ELEMENT_ARRAY_BUFFER),(I||a)&&(a=!1,x(b,C,B,H),U!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(U).buffer))}function l(){return s.createVertexArray()}function c(b){return s.bindVertexArray(b)}function h(b){return s.deleteVertexArray(b)}function d(b,C,B){const H=B.wireframe===!0;let U=n[b.id];U===void 0&&(U={},n[b.id]=U);let I=U[C.id];I===void 0&&(I={},U[C.id]=I);let F=I[H];return F===void 0&&(F=u(l()),I[H]=F),F}function u(b){const C=[],B=[],H=[];for(let U=0;U<e;U++)C[U]=0,B[U]=0,H[U]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:C,enabledAttributes:B,attributeDivisors:H,object:b,attributes:{},index:null}}function f(b,C,B,H){const U=r.attributes,I=C.attributes;let F=0;const O=B.getAttributes();for(const N in O)if(O[N].location>=0){const Y=U[N];let ot=I[N];if(ot===void 0&&(N==="instanceMatrix"&&b.instanceMatrix&&(ot=b.instanceMatrix),N==="instanceColor"&&b.instanceColor&&(ot=b.instanceColor)),Y===void 0||Y.attribute!==ot||ot&&Y.data!==ot.data)return!0;F++}return r.attributesNum!==F||r.index!==H}function g(b,C,B,H){const U={},I=C.attributes;let F=0;const O=B.getAttributes();for(const N in O)if(O[N].location>=0){let Y=I[N];Y===void 0&&(N==="instanceMatrix"&&b.instanceMatrix&&(Y=b.instanceMatrix),N==="instanceColor"&&b.instanceColor&&(Y=b.instanceColor));const ot={};ot.attribute=Y,Y&&Y.data&&(ot.data=Y.data),U[N]=ot,F++}r.attributes=U,r.attributesNum=F,r.index=H}function v(){const b=r.newAttributes;for(let C=0,B=b.length;C<B;C++)b[C]=0}function m(b){p(b,0)}function p(b,C){const B=r.newAttributes,H=r.enabledAttributes,U=r.attributeDivisors;B[b]=1,H[b]===0&&(s.enableVertexAttribArray(b),H[b]=1),U[b]!==C&&(s.vertexAttribDivisor(b,C),U[b]=C)}function _(){const b=r.newAttributes,C=r.enabledAttributes;for(let B=0,H=C.length;B<H;B++)C[B]!==b[B]&&(s.disableVertexAttribArray(B),C[B]=0)}function M(b,C,B,H,U,I,F){F===!0?s.vertexAttribIPointer(b,C,B,U,I):s.vertexAttribPointer(b,C,B,H,U,I)}function x(b,C,B,H){v();const U=H.attributes,I=B.getAttributes(),F=C.defaultAttributeValues;for(const O in I){const N=I[O];if(N.location>=0){let Q=U[O];if(Q===void 0&&(O==="instanceMatrix"&&b.instanceMatrix&&(Q=b.instanceMatrix),O==="instanceColor"&&b.instanceColor&&(Q=b.instanceColor)),Q!==void 0){const Y=Q.normalized,ot=Q.itemSize,lt=t.get(Q);if(lt===void 0)continue;const G=lt.buffer,z=lt.type,K=lt.bytesPerElement,$=z===s.INT||z===s.UNSIGNED_INT||Q.gpuType===cl;if(Q.isInterleavedBufferAttribute){const it=Q.data,dt=it.stride,wt=Q.offset;if(it.isInstancedInterleavedBuffer){for(let xt=0;xt<N.locationSize;xt++)p(N.location+xt,it.meshPerAttribute);b.isInstancedMesh!==!0&&H._maxInstanceCount===void 0&&(H._maxInstanceCount=it.meshPerAttribute*it.count)}else for(let xt=0;xt<N.locationSize;xt++)m(N.location+xt);s.bindBuffer(s.ARRAY_BUFFER,G);for(let xt=0;xt<N.locationSize;xt++)M(N.location+xt,ot/N.locationSize,z,Y,dt*K,(wt+ot/N.locationSize*xt)*K,$)}else{if(Q.isInstancedBufferAttribute){for(let it=0;it<N.locationSize;it++)p(N.location+it,Q.meshPerAttribute);b.isInstancedMesh!==!0&&H._maxInstanceCount===void 0&&(H._maxInstanceCount=Q.meshPerAttribute*Q.count)}else for(let it=0;it<N.locationSize;it++)m(N.location+it);s.bindBuffer(s.ARRAY_BUFFER,G);for(let it=0;it<N.locationSize;it++)M(N.location+it,ot/N.locationSize,z,Y,ot*K,ot/N.locationSize*it*K,$)}}else if(F!==void 0){const Y=F[O];if(Y!==void 0)switch(Y.length){case 2:s.vertexAttrib2fv(N.location,Y);break;case 3:s.vertexAttrib3fv(N.location,Y);break;case 4:s.vertexAttrib4fv(N.location,Y);break;default:s.vertexAttrib1fv(N.location,Y)}}}}_()}function P(){R();for(const b in n){const C=n[b];for(const B in C){const H=C[B];for(const U in H)h(H[U].object),delete H[U];delete C[B]}delete n[b]}}function w(b){if(n[b.id]===void 0)return;const C=n[b.id];for(const B in C){const H=C[B];for(const U in H)h(H[U].object),delete H[U];delete C[B]}delete n[b.id]}function A(b){for(const C in n){const B=n[C];if(B[b.id]===void 0)continue;const H=B[b.id];for(const U in H)h(H[U].object),delete H[U];delete B[b.id]}}function R(){y(),a=!0,r!==i&&(r=i,c(r.object))}function y(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:o,reset:R,resetDefaultState:y,dispose:P,releaseStatesOfGeometry:w,releaseStatesOfProgram:A,initAttributes:v,enableAttribute:m,disableUnusedAttributes:_}}function R0(s,t,e){let n;function i(c){n=c}function r(c,h){s.drawArrays(n,c,h),e.update(h,n,1)}function a(c,h,d){d!==0&&(s.drawArraysInstanced(n,c,h,d),e.update(h,n,d))}function o(c,h,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,h,0,d);let f=0;for(let g=0;g<d;g++)f+=h[g];e.update(f,n,1)}function l(c,h,d,u){if(d===0)return;const f=t.get("WEBGL_multi_draw");if(f===null)for(let g=0;g<c.length;g++)a(c[g],h[g],u[g]);else{f.multiDrawArraysInstancedWEBGL(n,c,0,h,0,u,0,d);let g=0;for(let v=0;v<d;v++)g+=h[v]*u[v];e.update(g,n,1)}}this.setMode=i,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function P0(s,t,e,n){let i;function r(){if(i!==void 0)return i;if(t.has("EXT_texture_filter_anisotropic")===!0){const A=t.get("EXT_texture_filter_anisotropic");i=s.getParameter(A.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function a(A){return!(A!==Xn&&n.convert(A)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(A){const R=A===jn&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(A!==ci&&n.convert(A)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE)&&A!==Kn&&!R)}function l(A){if(A==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";A="mediump"}return A==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp";const h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const d=e.logarithmicDepthBuffer===!0,u=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),f=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),g=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=s.getParameter(s.MAX_TEXTURE_SIZE),m=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),p=s.getParameter(s.MAX_VERTEX_ATTRIBS),_=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),M=s.getParameter(s.MAX_VARYING_VECTORS),x=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),P=g>0,w=s.getParameter(s.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:d,reverseDepthBuffer:u,maxTextures:f,maxVertexTextures:g,maxTextureSize:v,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:_,maxVaryings:M,maxFragmentUniforms:x,vertexTextures:P,maxSamples:w}}function L0(s){const t=this;let e=null,n=0,i=!1,r=!1;const a=new Gi,o=new Jt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(d,u){const f=d.length!==0||u||n!==0||i;return i=u,n=d.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,u){e=h(d,u,0)},this.setState=function(d,u,f){const g=d.clippingPlanes,v=d.clipIntersection,m=d.clipShadows,p=s.get(d);if(!i||g===null||g.length===0||r&&!m)r?h(null):c();else{const _=r?0:n,M=_*4;let x=p.clippingState||null;l.value=x,x=h(g,u,M,f);for(let P=0;P!==M;++P)x[P]=e[P];p.clippingState=x,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=_}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(d,u,f,g){const v=d!==null?d.length:0;let m=null;if(v!==0){if(m=l.value,g!==!0||m===null){const p=f+v*4,_=u.matrixWorldInverse;o.getNormalMatrix(_),(m===null||m.length<p)&&(m=new Float32Array(p));for(let M=0,x=f;M!==v;++M,x+=4)a.copy(d[M]).applyMatrix4(_,o),a.normal.toArray(m,x),m[x+3]=a.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=v,t.numIntersection=0,m}}function D0(s){let t=new WeakMap;function e(a,o){return o===wo?a.mapping=ks:o===To&&(a.mapping=Is),a}function n(a){if(a&&a.isTexture){const o=a.mapping;if(o===wo||o===To)if(t.has(a)){const l=t.get(a).texture;return e(l,a.mapping)}else{const l=a.image;if(l&&l.height>0){const c=new Au(l.height);return c.fromEquirectangularTexture(s,a),t.set(a,c),a.addEventListener("dispose",i),e(c.texture,a.mapping)}else return null}}return a}function i(a){const o=a.target;o.removeEventListener("dispose",i);const l=t.get(o);l!==void 0&&(t.delete(o),l.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}const Es=4,oc=[.125,.215,.35,.446,.526,.582],$i=20,Wa=new Sl,lc=new Et;let Xa=null,qa=0,$a=0,Ya=!1;const Wi=(1+Math.sqrt(5))/2,Ms=1/Wi,cc=[new D(-Wi,Ms,0),new D(Wi,Ms,0),new D(-Ms,0,Wi),new D(Ms,0,Wi),new D(0,Wi,-Ms),new D(0,Wi,Ms),new D(-1,1,-1),new D(1,1,-1),new D(-1,1,1),new D(1,1,1)],k0=new D;class hc{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,i=100,r={}){const{size:a=256,position:o=k0}=r;Xa=this._renderer.getRenderTarget(),qa=this._renderer.getActiveCubeFace(),$a=this._renderer.getActiveMipmapLevel(),Ya=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);const l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(t,n,i,l,o),e>0&&this._blur(l,0,0,e),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=fc(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=uc(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(Xa,qa,$a),this._renderer.xr.enabled=Ya,t.scissorTest=!1,Ir(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===ks||t.mapping===Is?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Xa=this._renderer.getRenderTarget(),qa=this._renderer.getActiveCubeFace(),$a=this._renderer.getActiveMipmapLevel(),Ya=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:Zn,minFilter:Zn,generateMipmaps:!1,type:jn,format:Xn,colorSpace:Ns,depthBuffer:!1},i=dc(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=dc(t,e,n);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=I0(r)),this._blurMaterial=U0(r,t,e)}return i}_compileMaterial(t){const e=new Kt(this._lodPlanes[0],t);this._renderer.compile(e,Wa)}_sceneToCubeUV(t,e,n,i,r){const l=new kn(90,1,e,n),c=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],d=this._renderer,u=d.autoClear,f=d.toneMapping;d.getClearColor(lc),d.toneMapping=Si,d.autoClear=!1;const g=new hi({name:"PMREM.Background",side:hn,depthWrite:!1,depthTest:!1}),v=new Kt(new Ce,g);let m=!1;const p=t.background;p?p.isColor&&(g.color.copy(p),t.background=null,m=!0):(g.color.copy(lc),m=!0);for(let _=0;_<6;_++){const M=_%3;M===0?(l.up.set(0,c[_],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+h[_],r.y,r.z)):M===1?(l.up.set(0,0,c[_]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+h[_],r.z)):(l.up.set(0,c[_],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+h[_]));const x=this._cubeSize;Ir(i,M*x,_>2?x:0,x,x),d.setRenderTarget(i),m&&d.render(v,l),d.render(t,l)}v.geometry.dispose(),v.material.dispose(),d.toneMapping=f,d.autoClear=u,t.background=p}_textureToCubeUV(t,e){const n=this._renderer,i=t.mapping===ks||t.mapping===Is;i?(this._cubemapMaterial===null&&(this._cubemapMaterial=fc()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=uc());const r=i?this._cubemapMaterial:this._equirectMaterial,a=new Kt(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=t;const l=this._cubeSize;Ir(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(a,Wa)}_applyPMREM(t){const e=this._renderer,n=e.autoClear;e.autoClear=!1;const i=this._lodPlanes.length;for(let r=1;r<i;r++){const a=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),o=cc[(i-r-1)%cc.length];this._blur(t,r-1,r,a,o)}e.autoClear=n}_blur(t,e,n,i,r){const a=this._pingPongRenderTarget;this._halfBlur(t,a,e,n,i,"latitudinal",r),this._halfBlur(a,t,n,n,i,"longitudinal",r)}_halfBlur(t,e,n,i,r,a,o){const l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const h=3,d=new Kt(this._lodPlanes[i],c),u=c.uniforms,f=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*f):2*Math.PI/(2*$i-1),v=r/g,m=isFinite(r)?1+Math.floor(h*v):$i;m>$i&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${$i}`);const p=[];let _=0;for(let A=0;A<$i;++A){const R=A/v,y=Math.exp(-R*R/2);p.push(y),A===0?_+=y:A<m&&(_+=2*y)}for(let A=0;A<p.length;A++)p[A]=p[A]/_;u.envMap.value=t.texture,u.samples.value=m,u.weights.value=p,u.latitudinal.value=a==="latitudinal",o&&(u.poleAxis.value=o);const{_lodMax:M}=this;u.dTheta.value=g,u.mipInt.value=M-n;const x=this._sizeLods[i],P=3*x*(i>M-Es?i-M+Es:0),w=4*(this._cubeSize-x);Ir(e,P,w,3*x,2*x),l.setRenderTarget(e),l.render(d,Wa)}}function I0(s){const t=[],e=[],n=[];let i=s;const r=s-Es+1+oc.length;for(let a=0;a<r;a++){const o=Math.pow(2,i);e.push(o);let l=1/o;a>s-Es?l=oc[a-s+Es-1]:a===0&&(l=0),n.push(l);const c=1/(o-2),h=-c,d=1+c,u=[h,h,d,h,d,d,h,h,d,d,h,d],f=6,g=6,v=3,m=2,p=1,_=new Float32Array(v*g*f),M=new Float32Array(m*g*f),x=new Float32Array(p*g*f);for(let w=0;w<f;w++){const A=w%3*2/3-1,R=w>2?0:-1,y=[A,R,0,A+2/3,R,0,A+2/3,R+1,0,A,R,0,A+2/3,R+1,0,A,R+1,0];_.set(y,v*g*w),M.set(u,m*g*w);const b=[w,w,w,w,w,w];x.set(b,p*g*w)}const P=new Se;P.setAttribute("position",new Re(_,v)),P.setAttribute("uv",new Re(M,m)),P.setAttribute("faceIndex",new Re(x,p)),t.push(P),i>Es&&i--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function dc(s,t,e){const n=new In(s,t,e);return n.texture.mapping=ga,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Ir(s,t,e,n,i){s.viewport.set(t,e,n,i),s.scissor.set(t,e,n,i)}function U0(s,t,e){const n=new Float32Array($i),i=new D(0,1,0);return new $e({name:"SphericalGaussianBlur",defines:{n:$i,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${s}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:wl(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:oi,depthTest:!1,depthWrite:!1})}function uc(){return new $e({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:wl(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:oi,depthTest:!1,depthWrite:!1})}function fc(){return new $e({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:wl(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:oi,depthTest:!1,depthWrite:!1})}function wl(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function F0(s){let t=new WeakMap,e=null;function n(o){if(o&&o.isTexture){const l=o.mapping,c=l===wo||l===To,h=l===ks||l===Is;if(c||h){let d=t.get(o);const u=d!==void 0?d.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==u)return e===null&&(e=new hc(s)),d=c?e.fromEquirectangular(o,d):e.fromCubemap(o,d),d.texture.pmremVersion=o.pmremVersion,t.set(o,d),d.texture;if(d!==void 0)return d.texture;{const f=o.image;return c&&f&&f.height>0||h&&f&&i(f)?(e===null&&(e=new hc(s)),d=c?e.fromEquirectangular(o):e.fromCubemap(o),d.texture.pmremVersion=o.pmremVersion,t.set(o,d),o.addEventListener("dispose",r),d.texture):null}}}return o}function i(o){let l=0;const c=6;for(let h=0;h<c;h++)o[h]!==void 0&&l++;return l===c}function r(o){const l=o.target;l.removeEventListener("dispose",r);const c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function a(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:a}}function N0(s){const t={};function e(n){if(t[n]!==void 0)return t[n];let i;switch(n){case"WEBGL_depth_texture":i=s.getExtension("WEBGL_depth_texture")||s.getExtension("MOZ_WEBGL_depth_texture")||s.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":i=s.getExtension("EXT_texture_filter_anisotropic")||s.getExtension("MOZ_EXT_texture_filter_anisotropic")||s.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":i=s.getExtension("WEBGL_compressed_texture_s3tc")||s.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":i=s.getExtension("WEBGL_compressed_texture_pvrtc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:i=s.getExtension(n)}return t[n]=i,i}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){const i=e(n);return i===null&&Vi("THREE.WebGLRenderer: "+n+" extension not supported."),i}}}function B0(s,t,e,n){const i={},r=new WeakMap;function a(d){const u=d.target;u.index!==null&&t.remove(u.index);for(const g in u.attributes)t.remove(u.attributes[g]);u.removeEventListener("dispose",a),delete i[u.id];const f=r.get(u);f&&(t.remove(f),r.delete(u)),n.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,e.memory.geometries--}function o(d,u){return i[u.id]===!0||(u.addEventListener("dispose",a),i[u.id]=!0,e.memory.geometries++),u}function l(d){const u=d.attributes;for(const f in u)t.update(u[f],s.ARRAY_BUFFER)}function c(d){const u=[],f=d.index,g=d.attributes.position;let v=0;if(f!==null){const _=f.array;v=f.version;for(let M=0,x=_.length;M<x;M+=3){const P=_[M+0],w=_[M+1],A=_[M+2];u.push(P,w,w,A,A,P)}}else if(g!==void 0){const _=g.array;v=g.version;for(let M=0,x=_.length/3-1;M<x;M+=3){const P=M+0,w=M+1,A=M+2;u.push(P,w,w,A,A,P)}}else return;const m=new(Rh(u)?Uh:Ih)(u,1);m.version=v;const p=r.get(d);p&&t.remove(p),r.set(d,m)}function h(d){const u=r.get(d);if(u){const f=d.index;f!==null&&u.version<f.version&&c(d)}else c(d);return r.get(d)}return{get:o,update:l,getWireframeAttribute:h}}function O0(s,t,e){let n;function i(u){n=u}let r,a;function o(u){r=u.type,a=u.bytesPerElement}function l(u,f){s.drawElements(n,f,r,u*a),e.update(f,n,1)}function c(u,f,g){g!==0&&(s.drawElementsInstanced(n,f,r,u*a,g),e.update(f,n,g))}function h(u,f,g){if(g===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,u,0,g);let m=0;for(let p=0;p<g;p++)m+=f[p];e.update(m,n,1)}function d(u,f,g,v){if(g===0)return;const m=t.get("WEBGL_multi_draw");if(m===null)for(let p=0;p<u.length;p++)c(u[p]/a,f[p],v[p]);else{m.multiDrawElementsInstancedWEBGL(n,f,0,r,u,0,v,0,g);let p=0;for(let _=0;_<g;_++)p+=f[_]*v[_];e.update(p,n,1)}}this.setMode=i,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=d}function z0(s){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case s.TRIANGLES:e.triangles+=o*(r/3);break;case s.LINES:e.lines+=o*(r/2);break;case s.LINE_STRIP:e.lines+=o*(r-1);break;case s.LINE_LOOP:e.lines+=o*r;break;case s.POINTS:e.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function i(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:i,update:n}}function H0(s,t,e){const n=new WeakMap,i=new Ue;function r(a,o,l){const c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,d=h!==void 0?h.length:0;let u=n.get(o);if(u===void 0||u.count!==d){let b=function(){R.dispose(),n.delete(o),o.removeEventListener("dispose",b)};var f=b;u!==void 0&&u.texture.dispose();const g=o.morphAttributes.position!==void 0,v=o.morphAttributes.normal!==void 0,m=o.morphAttributes.color!==void 0,p=o.morphAttributes.position||[],_=o.morphAttributes.normal||[],M=o.morphAttributes.color||[];let x=0;g===!0&&(x=1),v===!0&&(x=2),m===!0&&(x=3);let P=o.attributes.position.count*x,w=1;P>t.maxTextureSize&&(w=Math.ceil(P/t.maxTextureSize),P=t.maxTextureSize);const A=new Float32Array(P*w*4*d),R=new Ph(A,P,w,d);R.type=Kn,R.needsUpdate=!0;const y=x*4;for(let C=0;C<d;C++){const B=p[C],H=_[C],U=M[C],I=P*w*4*C;for(let F=0;F<B.count;F++){const O=F*y;g===!0&&(i.fromBufferAttribute(B,F),A[I+O+0]=i.x,A[I+O+1]=i.y,A[I+O+2]=i.z,A[I+O+3]=0),v===!0&&(i.fromBufferAttribute(H,F),A[I+O+4]=i.x,A[I+O+5]=i.y,A[I+O+6]=i.z,A[I+O+7]=0),m===!0&&(i.fromBufferAttribute(U,F),A[I+O+8]=i.x,A[I+O+9]=i.y,A[I+O+10]=i.z,A[I+O+11]=U.itemSize===4?i.w:1)}}u={count:d,texture:R,size:new Wt(P,w)},n.set(o,u),o.addEventListener("dispose",b)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",a.morphTexture,e);else{let g=0;for(let m=0;m<c.length;m++)g+=c[m];const v=o.morphTargetsRelative?1:1-g;l.getUniforms().setValue(s,"morphTargetBaseInfluence",v),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",u.texture,e),l.getUniforms().setValue(s,"morphTargetsTextureSize",u.size)}return{update:r}}function V0(s,t,e,n){let i=new WeakMap;function r(l){const c=n.render.frame,h=l.geometry,d=t.get(l,h);if(i.get(d)!==c&&(t.update(d),i.set(d,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),i.get(l)!==c&&(e.update(l.instanceMatrix,s.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,s.ARRAY_BUFFER),i.set(l,c))),l.isSkinnedMesh){const u=l.skeleton;i.get(u)!==c&&(u.update(),i.set(u,c))}return d}function a(){i=new WeakMap}function o(l){const c=l.target;c.removeEventListener("dispose",o),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:a}}const Gh=new dn,pc=new zh(1,1),Wh=new Ph,Xh=new du,qh=new Bh,mc=[],gc=[],vc=new Float32Array(16),_c=new Float32Array(9),xc=new Float32Array(4);function Ws(s,t,e){const n=s[0];if(n<=0||n>0)return s;const i=t*e;let r=mc[i];if(r===void 0&&(r=new Float32Array(i),mc[i]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,s[a].toArray(r,o)}return r}function We(s,t){if(s.length!==t.length)return!1;for(let e=0,n=s.length;e<n;e++)if(s[e]!==t[e])return!1;return!0}function Xe(s,t){for(let e=0,n=t.length;e<n;e++)s[e]=t[e]}function xa(s,t){let e=gc[t];e===void 0&&(e=new Int32Array(t),gc[t]=e);for(let n=0;n!==t;++n)e[n]=s.allocateTextureUnit();return e}function G0(s,t){const e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function W0(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(We(e,t))return;s.uniform2fv(this.addr,t),Xe(e,t)}}function X0(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(We(e,t))return;s.uniform3fv(this.addr,t),Xe(e,t)}}function q0(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(We(e,t))return;s.uniform4fv(this.addr,t),Xe(e,t)}}function $0(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(We(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),Xe(e,t)}else{if(We(e,n))return;xc.set(n),s.uniformMatrix2fv(this.addr,!1,xc),Xe(e,n)}}function Y0(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(We(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),Xe(e,t)}else{if(We(e,n))return;_c.set(n),s.uniformMatrix3fv(this.addr,!1,_c),Xe(e,n)}}function Z0(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(We(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),Xe(e,t)}else{if(We(e,n))return;vc.set(n),s.uniformMatrix4fv(this.addr,!1,vc),Xe(e,n)}}function K0(s,t){const e=this.cache;e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function j0(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(We(e,t))return;s.uniform2iv(this.addr,t),Xe(e,t)}}function J0(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(We(e,t))return;s.uniform3iv(this.addr,t),Xe(e,t)}}function Q0(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(We(e,t))return;s.uniform4iv(this.addr,t),Xe(e,t)}}function tm(s,t){const e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function em(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(We(e,t))return;s.uniform2uiv(this.addr,t),Xe(e,t)}}function nm(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(We(e,t))return;s.uniform3uiv(this.addr,t),Xe(e,t)}}function im(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(We(e,t))return;s.uniform4uiv(this.addr,t),Xe(e,t)}}function sm(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_2D_SHADOW?(pc.compareFunction=Ch,r=pc):r=Gh,e.setTexture2D(t||r,i)}function rm(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture3D(t||Xh,i)}function am(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTextureCube(t||qh,i)}function om(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture2DArray(t||Wh,i)}function lm(s){switch(s){case 5126:return G0;case 35664:return W0;case 35665:return X0;case 35666:return q0;case 35674:return $0;case 35675:return Y0;case 35676:return Z0;case 5124:case 35670:return K0;case 35667:case 35671:return j0;case 35668:case 35672:return J0;case 35669:case 35673:return Q0;case 5125:return tm;case 36294:return em;case 36295:return nm;case 36296:return im;case 35678:case 36198:case 36298:case 36306:case 35682:return sm;case 35679:case 36299:case 36307:return rm;case 35680:case 36300:case 36308:case 36293:return am;case 36289:case 36303:case 36311:case 36292:return om}}function cm(s,t){s.uniform1fv(this.addr,t)}function hm(s,t){const e=Ws(t,this.size,2);s.uniform2fv(this.addr,e)}function dm(s,t){const e=Ws(t,this.size,3);s.uniform3fv(this.addr,e)}function um(s,t){const e=Ws(t,this.size,4);s.uniform4fv(this.addr,e)}function fm(s,t){const e=Ws(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function pm(s,t){const e=Ws(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function mm(s,t){const e=Ws(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function gm(s,t){s.uniform1iv(this.addr,t)}function vm(s,t){s.uniform2iv(this.addr,t)}function _m(s,t){s.uniform3iv(this.addr,t)}function xm(s,t){s.uniform4iv(this.addr,t)}function ym(s,t){s.uniform1uiv(this.addr,t)}function Mm(s,t){s.uniform2uiv(this.addr,t)}function bm(s,t){s.uniform3uiv(this.addr,t)}function Sm(s,t){s.uniform4uiv(this.addr,t)}function wm(s,t,e){const n=this.cache,i=t.length,r=xa(e,i);We(n,r)||(s.uniform1iv(this.addr,r),Xe(n,r));for(let a=0;a!==i;++a)e.setTexture2D(t[a]||Gh,r[a])}function Tm(s,t,e){const n=this.cache,i=t.length,r=xa(e,i);We(n,r)||(s.uniform1iv(this.addr,r),Xe(n,r));for(let a=0;a!==i;++a)e.setTexture3D(t[a]||Xh,r[a])}function Em(s,t,e){const n=this.cache,i=t.length,r=xa(e,i);We(n,r)||(s.uniform1iv(this.addr,r),Xe(n,r));for(let a=0;a!==i;++a)e.setTextureCube(t[a]||qh,r[a])}function Am(s,t,e){const n=this.cache,i=t.length,r=xa(e,i);We(n,r)||(s.uniform1iv(this.addr,r),Xe(n,r));for(let a=0;a!==i;++a)e.setTexture2DArray(t[a]||Wh,r[a])}function Cm(s){switch(s){case 5126:return cm;case 35664:return hm;case 35665:return dm;case 35666:return um;case 35674:return fm;case 35675:return pm;case 35676:return mm;case 5124:case 35670:return gm;case 35667:case 35671:return vm;case 35668:case 35672:return _m;case 35669:case 35673:return xm;case 5125:return ym;case 36294:return Mm;case 36295:return bm;case 36296:return Sm;case 35678:case 36198:case 36298:case 36306:case 35682:return wm;case 35679:case 36299:case 36307:return Tm;case 35680:case 36300:case 36308:case 36293:return Em;case 36289:case 36303:case 36311:case 36292:return Am}}class Rm{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=lm(e.type)}}class Pm{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Cm(e.type)}}class Lm{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){const i=this.seq;for(let r=0,a=i.length;r!==a;++r){const o=i[r];o.setValue(t,e[o.id],n)}}}const Za=/(\w+)(\])?(\[|\.)?/g;function yc(s,t){s.seq.push(t),s.map[t.id]=t}function Dm(s,t,e){const n=s.name,i=n.length;for(Za.lastIndex=0;;){const r=Za.exec(n),a=Za.lastIndex;let o=r[1];const l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===i){yc(e,c===void 0?new Rm(o,s,t):new Pm(o,s,t));break}else{let d=e.map[o];d===void 0&&(d=new Lm(o),yc(e,d)),e=d}}}class sa{constructor(t,e){this.seq=[],this.map={};const n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let i=0;i<n;++i){const r=t.getActiveUniform(e,i),a=t.getUniformLocation(e,r.name);Dm(r,a,this)}}setValue(t,e,n,i){const r=this.map[e];r!==void 0&&r.setValue(t,n,i)}setOptional(t,e,n){const i=e[n];i!==void 0&&this.setValue(t,n,i)}static upload(t,e,n,i){for(let r=0,a=e.length;r!==a;++r){const o=e[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,i)}}static seqWithValue(t,e){const n=[];for(let i=0,r=t.length;i!==r;++i){const a=t[i];a.id in e&&n.push(a)}return n}}function Mc(s,t,e){const n=s.createShader(t);return s.shaderSource(n,e),s.compileShader(n),n}const km=37297;let Im=0;function Um(s,t){const e=s.split(`
`),n=[],i=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=i;a<r;a++){const o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}const bc=new Jt;function Fm(s){de._getMatrix(bc,de.workingColorSpace,s);const t=`mat3( ${bc.elements.map(e=>e.toFixed(4))} )`;switch(de.getTransfer(s)){case ra:return[t,"LinearTransferOETF"];case xe:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function Sc(s,t,e){const n=s.getShaderParameter(t,s.COMPILE_STATUS),i=s.getShaderInfoLog(t).trim();if(n&&i==="")return"";const r=/ERROR: 0:(\d+)/.exec(i);if(r){const a=parseInt(r[1]);return e.toUpperCase()+`

`+i+`

`+Um(s.getShaderSource(t),a)}else return i}function Nm(s,t){const e=Fm(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function Bm(s,t){let e;switch(t){case dh:e="Linear";break;case uh:e="Reinhard";break;case fh:e="Cineon";break;case ll:e="ACESFilmic";break;case mh:e="AgX";break;case gh:e="Neutral";break;case ph:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const Ur=new D;function Om(){de.getLuminanceCoefficients(Ur);const s=Ur.x.toFixed(4),t=Ur.y.toFixed(4),e=Ur.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function zm(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(nr).join(`
`)}function Hm(s){const t=[];for(const e in s){const n=s[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function Vm(s,t){const e={},n=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){const r=s.getActiveAttrib(t,i),a=r.name;let o=1;r.type===s.FLOAT_MAT2&&(o=2),r.type===s.FLOAT_MAT3&&(o=3),r.type===s.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:s.getAttribLocation(t,a),locationSize:o}}return e}function nr(s){return s!==""}function wc(s,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Tc(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const Gm=/^[ \t]*#include +<([\w\d./]+)>/gm;function nl(s){return s.replace(Gm,Xm)}const Wm=new Map;function Xm(s,t){let e=ee[t];if(e===void 0){const n=Wm.get(t);if(n!==void 0)e=ee[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return nl(e)}const qm=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Ec(s){return s.replace(qm,$m)}function $m(s,t,e,n){let i="";for(let r=parseInt(t);r<parseInt(e);r++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return i}function Ac(s){let t=`precision ${s.precision} float;
	precision ${s.precision} int;
	precision ${s.precision} sampler2D;
	precision ${s.precision} samplerCube;
	precision ${s.precision} sampler3D;
	precision ${s.precision} sampler2DArray;
	precision ${s.precision} sampler2DShadow;
	precision ${s.precision} samplerCubeShadow;
	precision ${s.precision} sampler2DArrayShadow;
	precision ${s.precision} isampler2D;
	precision ${s.precision} isampler3D;
	precision ${s.precision} isamplerCube;
	precision ${s.precision} isampler2DArray;
	precision ${s.precision} usampler2D;
	precision ${s.precision} usampler3D;
	precision ${s.precision} usamplerCube;
	precision ${s.precision} usampler2DArray;
	`;return s.precision==="highp"?t+=`
#define HIGH_PRECISION`:s.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:s.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function Ym(s){let t="SHADOWMAP_TYPE_BASIC";return s.shadowMapType===lh?t="SHADOWMAP_TYPE_PCF":s.shadowMapType===ch?t="SHADOWMAP_TYPE_PCF_SOFT":s.shadowMapType===si&&(t="SHADOWMAP_TYPE_VSM"),t}function Zm(s){let t="ENVMAP_TYPE_CUBE";if(s.envMap)switch(s.envMapMode){case ks:case Is:t="ENVMAP_TYPE_CUBE";break;case ga:t="ENVMAP_TYPE_CUBE_UV";break}return t}function Km(s){let t="ENVMAP_MODE_REFLECTION";if(s.envMap)switch(s.envMapMode){case Is:t="ENVMAP_MODE_REFRACTION";break}return t}function jm(s){let t="ENVMAP_BLENDING_NONE";if(s.envMap)switch(s.combine){case hh:t="ENVMAP_BLENDING_MULTIPLY";break;case Ad:t="ENVMAP_BLENDING_MIX";break;case Cd:t="ENVMAP_BLENDING_ADD";break}return t}function Jm(s){const t=s.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function Qm(s,t,e,n){const i=s.getContext(),r=e.defines;let a=e.vertexShader,o=e.fragmentShader;const l=Ym(e),c=Zm(e),h=Km(e),d=jm(e),u=Jm(e),f=zm(e),g=Hm(r),v=i.createProgram();let m,p,_=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(nr).join(`
`),m.length>0&&(m+=`
`),p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(nr).join(`
`),p.length>0&&(p+=`
`)):(m=[Ac(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(nr).join(`
`),p=[Ac(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+d:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Si?"#define TONE_MAPPING":"",e.toneMapping!==Si?ee.tonemapping_pars_fragment:"",e.toneMapping!==Si?Bm("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",ee.colorspace_pars_fragment,Nm("linearToOutputTexel",e.outputColorSpace),Om(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(nr).join(`
`)),a=nl(a),a=wc(a,e),a=Tc(a,e),o=nl(o),o=wc(o,e),o=Tc(o,e),a=Ec(a),o=Ec(o),e.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,m=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,p=["#define varying in",e.glslVersion===Il?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Il?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);const M=_+m+a,x=_+p+o,P=Mc(i,i.VERTEX_SHADER,M),w=Mc(i,i.FRAGMENT_SHADER,x);i.attachShader(v,P),i.attachShader(v,w),e.index0AttributeName!==void 0?i.bindAttribLocation(v,0,e.index0AttributeName):e.morphTargets===!0&&i.bindAttribLocation(v,0,"position"),i.linkProgram(v);function A(C){if(s.debug.checkShaderErrors){const B=i.getProgramInfoLog(v).trim(),H=i.getShaderInfoLog(P).trim(),U=i.getShaderInfoLog(w).trim();let I=!0,F=!0;if(i.getProgramParameter(v,i.LINK_STATUS)===!1)if(I=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(i,v,P,w);else{const O=Sc(i,P,"vertex"),N=Sc(i,w,"fragment");console.error("THREE.WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(v,i.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+B+`
`+O+`
`+N)}else B!==""?console.warn("THREE.WebGLProgram: Program Info Log:",B):(H===""||U==="")&&(F=!1);F&&(C.diagnostics={runnable:I,programLog:B,vertexShader:{log:H,prefix:m},fragmentShader:{log:U,prefix:p}})}i.deleteShader(P),i.deleteShader(w),R=new sa(i,v),y=Vm(i,v)}let R;this.getUniforms=function(){return R===void 0&&A(this),R};let y;this.getAttributes=function(){return y===void 0&&A(this),y};let b=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return b===!1&&(b=i.getProgramParameter(v,km)),b},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(v),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Im++,this.cacheKey=t,this.usedTimes=1,this.program=v,this.vertexShader=P,this.fragmentShader=w,this}let tg=0;class eg{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,n=t.fragmentShader,i=this._getShaderStage(e),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(t);return a.has(i)===!1&&(a.add(i),i.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){const e=this.shaderCache;let n=e.get(t);return n===void 0&&(n=new ng(t),e.set(t,n)),n}}class ng{constructor(t){this.id=tg++,this.code=t,this.usedTimes=0}}function ig(s,t,e,n,i,r,a){const o=new Dh,l=new eg,c=new Set,h=[],d=i.logarithmicDepthBuffer,u=i.vertexTextures;let f=i.precision;const g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function v(y){return c.add(y),y===0?"uv":`uv${y}`}function m(y,b,C,B,H){const U=B.fog,I=H.geometry,F=y.isMeshStandardMaterial?B.environment:null,O=(y.isMeshStandardMaterial?e:t).get(y.envMap||F),N=O&&O.mapping===ga?O.image.height:null,Q=g[y.type];y.precision!==null&&(f=i.getMaxPrecision(y.precision),f!==y.precision&&console.warn("THREE.WebGLProgram.getParameters:",y.precision,"not supported, using",f,"instead."));const Y=I.morphAttributes.position||I.morphAttributes.normal||I.morphAttributes.color,ot=Y!==void 0?Y.length:0;let lt=0;I.morphAttributes.position!==void 0&&(lt=1),I.morphAttributes.normal!==void 0&&(lt=2),I.morphAttributes.color!==void 0&&(lt=3);let G,z,K,$;if(Q){const oe=Yn[Q];G=oe.vertexShader,z=oe.fragmentShader}else G=y.vertexShader,z=y.fragmentShader,l.update(y),K=l.getVertexShaderID(y),$=l.getFragmentShaderID(y);const it=s.getRenderTarget(),dt=s.state.buffers.depth.getReversed(),wt=H.isInstancedMesh===!0,xt=H.isBatchedMesh===!0,Nt=!!y.map,Tt=!!y.matcap,ft=!!O,k=!!y.aoMap,Vt=!!y.lightMap,Pt=!!y.bumpMap,Ot=!!y.normalMap,Ft=!!y.displacementMap,ie=!!y.emissiveMap,et=!!y.metalnessMap,E=!!y.roughnessMap,S=y.anisotropy>0,W=y.clearcoat>0,Z=y.dispersion>0,rt=y.iridescence>0,j=y.sheen>0,ut=y.transmission>0,ct=S&&!!y.anisotropyMap,mt=W&&!!y.clearcoatMap,Lt=W&&!!y.clearcoatNormalMap,ht=W&&!!y.clearcoatRoughnessMap,Mt=rt&&!!y.iridescenceMap,It=rt&&!!y.iridescenceThicknessMap,Dt=j&&!!y.sheenColorMap,bt=j&&!!y.sheenRoughnessMap,Gt=!!y.specularMap,Bt=!!y.specularColorMap,ne=!!y.specularIntensityMap,V=ut&&!!y.transmissionMap,yt=ut&&!!y.thicknessMap,st=!!y.gradientMap,J=!!y.alphaMap,vt=y.alphaTest>0,pt=!!y.alphaHash,Rt=!!y.extensions;let Xt=Si;y.toneMapped&&(it===null||it.isXRRenderTarget===!0)&&(Xt=s.toneMapping);const Pe={shaderID:Q,shaderType:y.type,shaderName:y.name,vertexShader:G,fragmentShader:z,defines:y.defines,customVertexShaderID:K,customFragmentShaderID:$,isRawShaderMaterial:y.isRawShaderMaterial===!0,glslVersion:y.glslVersion,precision:f,batching:xt,batchingColor:xt&&H._colorsTexture!==null,instancing:wt,instancingColor:wt&&H.instanceColor!==null,instancingMorph:wt&&H.morphTexture!==null,supportsVertexTextures:u,outputColorSpace:it===null?s.outputColorSpace:it.isXRRenderTarget===!0?it.texture.colorSpace:Ns,alphaToCoverage:!!y.alphaToCoverage,map:Nt,matcap:Tt,envMap:ft,envMapMode:ft&&O.mapping,envMapCubeUVHeight:N,aoMap:k,lightMap:Vt,bumpMap:Pt,normalMap:Ot,displacementMap:u&&Ft,emissiveMap:ie,normalMapObjectSpace:Ot&&y.normalMapType===Dd,normalMapTangentSpace:Ot&&y.normalMapType===Ah,metalnessMap:et,roughnessMap:E,anisotropy:S,anisotropyMap:ct,clearcoat:W,clearcoatMap:mt,clearcoatNormalMap:Lt,clearcoatRoughnessMap:ht,dispersion:Z,iridescence:rt,iridescenceMap:Mt,iridescenceThicknessMap:It,sheen:j,sheenColorMap:Dt,sheenRoughnessMap:bt,specularMap:Gt,specularColorMap:Bt,specularIntensityMap:ne,transmission:ut,transmissionMap:V,thicknessMap:yt,gradientMap:st,opaque:y.transparent===!1&&y.blending===Rs&&y.alphaToCoverage===!1,alphaMap:J,alphaTest:vt,alphaHash:pt,combine:y.combine,mapUv:Nt&&v(y.map.channel),aoMapUv:k&&v(y.aoMap.channel),lightMapUv:Vt&&v(y.lightMap.channel),bumpMapUv:Pt&&v(y.bumpMap.channel),normalMapUv:Ot&&v(y.normalMap.channel),displacementMapUv:Ft&&v(y.displacementMap.channel),emissiveMapUv:ie&&v(y.emissiveMap.channel),metalnessMapUv:et&&v(y.metalnessMap.channel),roughnessMapUv:E&&v(y.roughnessMap.channel),anisotropyMapUv:ct&&v(y.anisotropyMap.channel),clearcoatMapUv:mt&&v(y.clearcoatMap.channel),clearcoatNormalMapUv:Lt&&v(y.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ht&&v(y.clearcoatRoughnessMap.channel),iridescenceMapUv:Mt&&v(y.iridescenceMap.channel),iridescenceThicknessMapUv:It&&v(y.iridescenceThicknessMap.channel),sheenColorMapUv:Dt&&v(y.sheenColorMap.channel),sheenRoughnessMapUv:bt&&v(y.sheenRoughnessMap.channel),specularMapUv:Gt&&v(y.specularMap.channel),specularColorMapUv:Bt&&v(y.specularColorMap.channel),specularIntensityMapUv:ne&&v(y.specularIntensityMap.channel),transmissionMapUv:V&&v(y.transmissionMap.channel),thicknessMapUv:yt&&v(y.thicknessMap.channel),alphaMapUv:J&&v(y.alphaMap.channel),vertexTangents:!!I.attributes.tangent&&(Ot||S),vertexColors:y.vertexColors,vertexAlphas:y.vertexColors===!0&&!!I.attributes.color&&I.attributes.color.itemSize===4,pointsUvs:H.isPoints===!0&&!!I.attributes.uv&&(Nt||J),fog:!!U,useFog:y.fog===!0,fogExp2:!!U&&U.isFogExp2,flatShading:y.flatShading===!0,sizeAttenuation:y.sizeAttenuation===!0,logarithmicDepthBuffer:d,reverseDepthBuffer:dt,skinning:H.isSkinnedMesh===!0,morphTargets:I.morphAttributes.position!==void 0,morphNormals:I.morphAttributes.normal!==void 0,morphColors:I.morphAttributes.color!==void 0,morphTargetsCount:ot,morphTextureStride:lt,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbes:b.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:y.dithering,shadowMapEnabled:s.shadowMap.enabled&&C.length>0,shadowMapType:s.shadowMap.type,toneMapping:Xt,decodeVideoTexture:Nt&&y.map.isVideoTexture===!0&&de.getTransfer(y.map.colorSpace)===xe,decodeVideoTextureEmissive:ie&&y.emissiveMap.isVideoTexture===!0&&de.getTransfer(y.emissiveMap.colorSpace)===xe,premultipliedAlpha:y.premultipliedAlpha,doubleSided:y.side===Gn,flipSided:y.side===hn,useDepthPacking:y.depthPacking>=0,depthPacking:y.depthPacking||0,index0AttributeName:y.index0AttributeName,extensionClipCullDistance:Rt&&y.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Rt&&y.extensions.multiDraw===!0||xt)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:y.customProgramCacheKey()};return Pe.vertexUv1s=c.has(1),Pe.vertexUv2s=c.has(2),Pe.vertexUv3s=c.has(3),c.clear(),Pe}function p(y){const b=[];if(y.shaderID?b.push(y.shaderID):(b.push(y.customVertexShaderID),b.push(y.customFragmentShaderID)),y.defines!==void 0)for(const C in y.defines)b.push(C),b.push(y.defines[C]);return y.isRawShaderMaterial===!1&&(_(b,y),M(b,y),b.push(s.outputColorSpace)),b.push(y.customProgramCacheKey),b.join()}function _(y,b){y.push(b.precision),y.push(b.outputColorSpace),y.push(b.envMapMode),y.push(b.envMapCubeUVHeight),y.push(b.mapUv),y.push(b.alphaMapUv),y.push(b.lightMapUv),y.push(b.aoMapUv),y.push(b.bumpMapUv),y.push(b.normalMapUv),y.push(b.displacementMapUv),y.push(b.emissiveMapUv),y.push(b.metalnessMapUv),y.push(b.roughnessMapUv),y.push(b.anisotropyMapUv),y.push(b.clearcoatMapUv),y.push(b.clearcoatNormalMapUv),y.push(b.clearcoatRoughnessMapUv),y.push(b.iridescenceMapUv),y.push(b.iridescenceThicknessMapUv),y.push(b.sheenColorMapUv),y.push(b.sheenRoughnessMapUv),y.push(b.specularMapUv),y.push(b.specularColorMapUv),y.push(b.specularIntensityMapUv),y.push(b.transmissionMapUv),y.push(b.thicknessMapUv),y.push(b.combine),y.push(b.fogExp2),y.push(b.sizeAttenuation),y.push(b.morphTargetsCount),y.push(b.morphAttributeCount),y.push(b.numDirLights),y.push(b.numPointLights),y.push(b.numSpotLights),y.push(b.numSpotLightMaps),y.push(b.numHemiLights),y.push(b.numRectAreaLights),y.push(b.numDirLightShadows),y.push(b.numPointLightShadows),y.push(b.numSpotLightShadows),y.push(b.numSpotLightShadowsWithMaps),y.push(b.numLightProbes),y.push(b.shadowMapType),y.push(b.toneMapping),y.push(b.numClippingPlanes),y.push(b.numClipIntersection),y.push(b.depthPacking)}function M(y,b){o.disableAll(),b.supportsVertexTextures&&o.enable(0),b.instancing&&o.enable(1),b.instancingColor&&o.enable(2),b.instancingMorph&&o.enable(3),b.matcap&&o.enable(4),b.envMap&&o.enable(5),b.normalMapObjectSpace&&o.enable(6),b.normalMapTangentSpace&&o.enable(7),b.clearcoat&&o.enable(8),b.iridescence&&o.enable(9),b.alphaTest&&o.enable(10),b.vertexColors&&o.enable(11),b.vertexAlphas&&o.enable(12),b.vertexUv1s&&o.enable(13),b.vertexUv2s&&o.enable(14),b.vertexUv3s&&o.enable(15),b.vertexTangents&&o.enable(16),b.anisotropy&&o.enable(17),b.alphaHash&&o.enable(18),b.batching&&o.enable(19),b.dispersion&&o.enable(20),b.batchingColor&&o.enable(21),y.push(o.mask),o.disableAll(),b.fog&&o.enable(0),b.useFog&&o.enable(1),b.flatShading&&o.enable(2),b.logarithmicDepthBuffer&&o.enable(3),b.reverseDepthBuffer&&o.enable(4),b.skinning&&o.enable(5),b.morphTargets&&o.enable(6),b.morphNormals&&o.enable(7),b.morphColors&&o.enable(8),b.premultipliedAlpha&&o.enable(9),b.shadowMapEnabled&&o.enable(10),b.doubleSided&&o.enable(11),b.flipSided&&o.enable(12),b.useDepthPacking&&o.enable(13),b.dithering&&o.enable(14),b.transmission&&o.enable(15),b.sheen&&o.enable(16),b.opaque&&o.enable(17),b.pointsUvs&&o.enable(18),b.decodeVideoTexture&&o.enable(19),b.decodeVideoTextureEmissive&&o.enable(20),b.alphaToCoverage&&o.enable(21),y.push(o.mask)}function x(y){const b=g[y.type];let C;if(b){const B=Yn[b];C=lr.clone(B.uniforms)}else C=y.uniforms;return C}function P(y,b){let C;for(let B=0,H=h.length;B<H;B++){const U=h[B];if(U.cacheKey===b){C=U,++C.usedTimes;break}}return C===void 0&&(C=new Qm(s,b,y,r),h.push(C)),C}function w(y){if(--y.usedTimes===0){const b=h.indexOf(y);h[b]=h[h.length-1],h.pop(),y.destroy()}}function A(y){l.remove(y)}function R(){l.dispose()}return{getParameters:m,getProgramCacheKey:p,getUniforms:x,acquireProgram:P,releaseProgram:w,releaseShaderCache:A,programs:h,dispose:R}}function sg(){let s=new WeakMap;function t(a){return s.has(a)}function e(a){let o=s.get(a);return o===void 0&&(o={},s.set(a,o)),o}function n(a){s.delete(a)}function i(a,o,l){s.get(a)[o]=l}function r(){s=new WeakMap}return{has:t,get:e,remove:n,update:i,dispose:r}}function rg(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.z!==t.z?s.z-t.z:s.id-t.id}function Cc(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function Rc(){const s=[];let t=0;const e=[],n=[],i=[];function r(){t=0,e.length=0,n.length=0,i.length=0}function a(d,u,f,g,v,m){let p=s[t];return p===void 0?(p={id:d.id,object:d,geometry:u,material:f,groupOrder:g,renderOrder:d.renderOrder,z:v,group:m},s[t]=p):(p.id=d.id,p.object=d,p.geometry=u,p.material=f,p.groupOrder=g,p.renderOrder=d.renderOrder,p.z=v,p.group=m),t++,p}function o(d,u,f,g,v,m){const p=a(d,u,f,g,v,m);f.transmission>0?n.push(p):f.transparent===!0?i.push(p):e.push(p)}function l(d,u,f,g,v,m){const p=a(d,u,f,g,v,m);f.transmission>0?n.unshift(p):f.transparent===!0?i.unshift(p):e.unshift(p)}function c(d,u){e.length>1&&e.sort(d||rg),n.length>1&&n.sort(u||Cc),i.length>1&&i.sort(u||Cc)}function h(){for(let d=t,u=s.length;d<u;d++){const f=s[d];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:e,transmissive:n,transparent:i,init:r,push:o,unshift:l,finish:h,sort:c}}function ag(){let s=new WeakMap;function t(n,i){const r=s.get(n);let a;return r===void 0?(a=new Rc,s.set(n,[a])):i>=r.length?(a=new Rc,r.push(a)):a=r[i],a}function e(){s=new WeakMap}return{get:t,dispose:e}}function og(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new D,color:new Et};break;case"SpotLight":e={position:new D,direction:new D,color:new Et,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new D,color:new Et,distance:0,decay:0};break;case"HemisphereLight":e={direction:new D,skyColor:new Et,groundColor:new Et};break;case"RectAreaLight":e={color:new Et,position:new D,halfWidth:new D,halfHeight:new D};break}return s[t.id]=e,e}}}function lg(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Wt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Wt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Wt,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}let cg=0;function hg(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function dg(s){const t=new og,e=lg(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new D);const i=new D,r=new se,a=new se;function o(c){let h=0,d=0,u=0;for(let y=0;y<9;y++)n.probe[y].set(0,0,0);let f=0,g=0,v=0,m=0,p=0,_=0,M=0,x=0,P=0,w=0,A=0;c.sort(hg);for(let y=0,b=c.length;y<b;y++){const C=c[y],B=C.color,H=C.intensity,U=C.distance,I=C.shadow&&C.shadow.map?C.shadow.map.texture:null;if(C.isAmbientLight)h+=B.r*H,d+=B.g*H,u+=B.b*H;else if(C.isLightProbe){for(let F=0;F<9;F++)n.probe[F].addScaledVector(C.sh.coefficients[F],H);A++}else if(C.isDirectionalLight){const F=t.get(C);if(F.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){const O=C.shadow,N=e.get(C);N.shadowIntensity=O.intensity,N.shadowBias=O.bias,N.shadowNormalBias=O.normalBias,N.shadowRadius=O.radius,N.shadowMapSize=O.mapSize,n.directionalShadow[f]=N,n.directionalShadowMap[f]=I,n.directionalShadowMatrix[f]=C.shadow.matrix,_++}n.directional[f]=F,f++}else if(C.isSpotLight){const F=t.get(C);F.position.setFromMatrixPosition(C.matrixWorld),F.color.copy(B).multiplyScalar(H),F.distance=U,F.coneCos=Math.cos(C.angle),F.penumbraCos=Math.cos(C.angle*(1-C.penumbra)),F.decay=C.decay,n.spot[v]=F;const O=C.shadow;if(C.map&&(n.spotLightMap[P]=C.map,P++,O.updateMatrices(C),C.castShadow&&w++),n.spotLightMatrix[v]=O.matrix,C.castShadow){const N=e.get(C);N.shadowIntensity=O.intensity,N.shadowBias=O.bias,N.shadowNormalBias=O.normalBias,N.shadowRadius=O.radius,N.shadowMapSize=O.mapSize,n.spotShadow[v]=N,n.spotShadowMap[v]=I,x++}v++}else if(C.isRectAreaLight){const F=t.get(C);F.color.copy(B).multiplyScalar(H),F.halfWidth.set(C.width*.5,0,0),F.halfHeight.set(0,C.height*.5,0),n.rectArea[m]=F,m++}else if(C.isPointLight){const F=t.get(C);if(F.color.copy(C.color).multiplyScalar(C.intensity),F.distance=C.distance,F.decay=C.decay,C.castShadow){const O=C.shadow,N=e.get(C);N.shadowIntensity=O.intensity,N.shadowBias=O.bias,N.shadowNormalBias=O.normalBias,N.shadowRadius=O.radius,N.shadowMapSize=O.mapSize,N.shadowCameraNear=O.camera.near,N.shadowCameraFar=O.camera.far,n.pointShadow[g]=N,n.pointShadowMap[g]=I,n.pointShadowMatrix[g]=C.shadow.matrix,M++}n.point[g]=F,g++}else if(C.isHemisphereLight){const F=t.get(C);F.skyColor.copy(C.color).multiplyScalar(H),F.groundColor.copy(C.groundColor).multiplyScalar(H),n.hemi[p]=F,p++}}m>0&&(s.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=At.LTC_FLOAT_1,n.rectAreaLTC2=At.LTC_FLOAT_2):(n.rectAreaLTC1=At.LTC_HALF_1,n.rectAreaLTC2=At.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=d,n.ambient[2]=u;const R=n.hash;(R.directionalLength!==f||R.pointLength!==g||R.spotLength!==v||R.rectAreaLength!==m||R.hemiLength!==p||R.numDirectionalShadows!==_||R.numPointShadows!==M||R.numSpotShadows!==x||R.numSpotMaps!==P||R.numLightProbes!==A)&&(n.directional.length=f,n.spot.length=v,n.rectArea.length=m,n.point.length=g,n.hemi.length=p,n.directionalShadow.length=_,n.directionalShadowMap.length=_,n.pointShadow.length=M,n.pointShadowMap.length=M,n.spotShadow.length=x,n.spotShadowMap.length=x,n.directionalShadowMatrix.length=_,n.pointShadowMatrix.length=M,n.spotLightMatrix.length=x+P-w,n.spotLightMap.length=P,n.numSpotLightShadowsWithMaps=w,n.numLightProbes=A,R.directionalLength=f,R.pointLength=g,R.spotLength=v,R.rectAreaLength=m,R.hemiLength=p,R.numDirectionalShadows=_,R.numPointShadows=M,R.numSpotShadows=x,R.numSpotMaps=P,R.numLightProbes=A,n.version=cg++)}function l(c,h){let d=0,u=0,f=0,g=0,v=0;const m=h.matrixWorldInverse;for(let p=0,_=c.length;p<_;p++){const M=c[p];if(M.isDirectionalLight){const x=n.directional[d];x.direction.setFromMatrixPosition(M.matrixWorld),i.setFromMatrixPosition(M.target.matrixWorld),x.direction.sub(i),x.direction.transformDirection(m),d++}else if(M.isSpotLight){const x=n.spot[f];x.position.setFromMatrixPosition(M.matrixWorld),x.position.applyMatrix4(m),x.direction.setFromMatrixPosition(M.matrixWorld),i.setFromMatrixPosition(M.target.matrixWorld),x.direction.sub(i),x.direction.transformDirection(m),f++}else if(M.isRectAreaLight){const x=n.rectArea[g];x.position.setFromMatrixPosition(M.matrixWorld),x.position.applyMatrix4(m),a.identity(),r.copy(M.matrixWorld),r.premultiply(m),a.extractRotation(r),x.halfWidth.set(M.width*.5,0,0),x.halfHeight.set(0,M.height*.5,0),x.halfWidth.applyMatrix4(a),x.halfHeight.applyMatrix4(a),g++}else if(M.isPointLight){const x=n.point[u];x.position.setFromMatrixPosition(M.matrixWorld),x.position.applyMatrix4(m),u++}else if(M.isHemisphereLight){const x=n.hemi[v];x.direction.setFromMatrixPosition(M.matrixWorld),x.direction.transformDirection(m),v++}}}return{setup:o,setupView:l,state:n}}function Pc(s){const t=new dg(s),e=[],n=[];function i(h){c.camera=h,e.length=0,n.length=0}function r(h){e.push(h)}function a(h){n.push(h)}function o(){t.setup(e)}function l(h){t.setupView(e,h)}const c={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:i,state:c,setupLights:o,setupLightsView:l,pushLight:r,pushShadow:a}}function ug(s){let t=new WeakMap;function e(i,r=0){const a=t.get(i);let o;return a===void 0?(o=new Pc(s),t.set(i,[o])):r>=a.length?(o=new Pc(s),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}const fg=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,pg=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function mg(s,t,e){let n=new yl;const i=new Wt,r=new Wt,a=new Ue,o=new Fu({depthPacking:Ld}),l=new Nu,c={},h=e.maxTextureSize,d={[wi]:hn,[hn]:wi,[Gn]:Gn},u=new $e({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Wt},radius:{value:4}},vertexShader:fg,fragmentShader:pg}),f=u.clone();f.defines.HORIZONTAL_PASS=1;const g=new Se;g.setAttribute("position",new Re(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const v=new Kt(g,u),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=lh;let p=this.type;this.render=function(w,A,R){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||w.length===0)return;const y=s.getRenderTarget(),b=s.getActiveCubeFace(),C=s.getActiveMipmapLevel(),B=s.state;B.setBlending(oi),B.buffers.color.setClear(1,1,1,1),B.buffers.depth.setTest(!0),B.setScissorTest(!1);const H=p!==si&&this.type===si,U=p===si&&this.type!==si;for(let I=0,F=w.length;I<F;I++){const O=w[I],N=O.shadow;if(N===void 0){console.warn("THREE.WebGLShadowMap:",O,"has no shadow.");continue}if(N.autoUpdate===!1&&N.needsUpdate===!1)continue;i.copy(N.mapSize);const Q=N.getFrameExtents();if(i.multiply(Q),r.copy(N.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(r.x=Math.floor(h/Q.x),i.x=r.x*Q.x,N.mapSize.x=r.x),i.y>h&&(r.y=Math.floor(h/Q.y),i.y=r.y*Q.y,N.mapSize.y=r.y)),N.map===null||H===!0||U===!0){const ot=this.type!==si?{minFilter:wn,magFilter:wn}:{};N.map!==null&&N.map.dispose(),N.map=new In(i.x,i.y,ot),N.map.texture.name=O.name+".shadowMap",N.camera.updateProjectionMatrix()}s.setRenderTarget(N.map),s.clear();const Y=N.getViewportCount();for(let ot=0;ot<Y;ot++){const lt=N.getViewport(ot);a.set(r.x*lt.x,r.y*lt.y,r.x*lt.z,r.y*lt.w),B.viewport(a),N.updateMatrices(O,ot),n=N.getFrustum(),x(A,R,N.camera,O,this.type)}N.isPointLightShadow!==!0&&this.type===si&&_(N,R),N.needsUpdate=!1}p=this.type,m.needsUpdate=!1,s.setRenderTarget(y,b,C)};function _(w,A){const R=t.update(v);u.defines.VSM_SAMPLES!==w.blurSamples&&(u.defines.VSM_SAMPLES=w.blurSamples,f.defines.VSM_SAMPLES=w.blurSamples,u.needsUpdate=!0,f.needsUpdate=!0),w.mapPass===null&&(w.mapPass=new In(i.x,i.y)),u.uniforms.shadow_pass.value=w.map.texture,u.uniforms.resolution.value=w.mapSize,u.uniforms.radius.value=w.radius,s.setRenderTarget(w.mapPass),s.clear(),s.renderBufferDirect(A,null,R,u,v,null),f.uniforms.shadow_pass.value=w.mapPass.texture,f.uniforms.resolution.value=w.mapSize,f.uniforms.radius.value=w.radius,s.setRenderTarget(w.map),s.clear(),s.renderBufferDirect(A,null,R,f,v,null)}function M(w,A,R,y){let b=null;const C=R.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(C!==void 0)b=C;else if(b=R.isPointLight===!0?l:o,s.localClippingEnabled&&A.clipShadows===!0&&Array.isArray(A.clippingPlanes)&&A.clippingPlanes.length!==0||A.displacementMap&&A.displacementScale!==0||A.alphaMap&&A.alphaTest>0||A.map&&A.alphaTest>0){const B=b.uuid,H=A.uuid;let U=c[B];U===void 0&&(U={},c[B]=U);let I=U[H];I===void 0&&(I=b.clone(),U[H]=I,A.addEventListener("dispose",P)),b=I}if(b.visible=A.visible,b.wireframe=A.wireframe,y===si?b.side=A.shadowSide!==null?A.shadowSide:A.side:b.side=A.shadowSide!==null?A.shadowSide:d[A.side],b.alphaMap=A.alphaMap,b.alphaTest=A.alphaTest,b.map=A.map,b.clipShadows=A.clipShadows,b.clippingPlanes=A.clippingPlanes,b.clipIntersection=A.clipIntersection,b.displacementMap=A.displacementMap,b.displacementScale=A.displacementScale,b.displacementBias=A.displacementBias,b.wireframeLinewidth=A.wireframeLinewidth,b.linewidth=A.linewidth,R.isPointLight===!0&&b.isMeshDistanceMaterial===!0){const B=s.properties.get(b);B.light=R}return b}function x(w,A,R,y,b){if(w.visible===!1)return;if(w.layers.test(A.layers)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&b===si)&&(!w.frustumCulled||n.intersectsObject(w))){w.modelViewMatrix.multiplyMatrices(R.matrixWorldInverse,w.matrixWorld);const H=t.update(w),U=w.material;if(Array.isArray(U)){const I=H.groups;for(let F=0,O=I.length;F<O;F++){const N=I[F],Q=U[N.materialIndex];if(Q&&Q.visible){const Y=M(w,Q,y,b);w.onBeforeShadow(s,w,A,R,H,Y,N),s.renderBufferDirect(R,null,H,Y,w,N),w.onAfterShadow(s,w,A,R,H,Y,N)}}}else if(U.visible){const I=M(w,U,y,b);w.onBeforeShadow(s,w,A,R,H,I,null),s.renderBufferDirect(R,null,H,I,w,null),w.onAfterShadow(s,w,A,R,H,I,null)}}const B=w.children;for(let H=0,U=B.length;H<U;H++)x(B[H],A,R,y,b)}function P(w){w.target.removeEventListener("dispose",P);for(const R in c){const y=c[R],b=w.target.uuid;b in y&&(y[b].dispose(),delete y[b])}}}const gg={[vo]:_o,[xo]:bo,[yo]:So,[Ds]:Mo,[_o]:vo,[bo]:xo,[So]:yo,[Mo]:Ds};function vg(s,t){function e(){let V=!1;const yt=new Ue;let st=null;const J=new Ue(0,0,0,0);return{setMask:function(vt){st!==vt&&!V&&(s.colorMask(vt,vt,vt,vt),st=vt)},setLocked:function(vt){V=vt},setClear:function(vt,pt,Rt,Xt,Pe){Pe===!0&&(vt*=Xt,pt*=Xt,Rt*=Xt),yt.set(vt,pt,Rt,Xt),J.equals(yt)===!1&&(s.clearColor(vt,pt,Rt,Xt),J.copy(yt))},reset:function(){V=!1,st=null,J.set(-1,0,0,0)}}}function n(){let V=!1,yt=!1,st=null,J=null,vt=null;return{setReversed:function(pt){if(yt!==pt){const Rt=t.get("EXT_clip_control");yt?Rt.clipControlEXT(Rt.LOWER_LEFT_EXT,Rt.ZERO_TO_ONE_EXT):Rt.clipControlEXT(Rt.LOWER_LEFT_EXT,Rt.NEGATIVE_ONE_TO_ONE_EXT);const Xt=vt;vt=null,this.setClear(Xt)}yt=pt},getReversed:function(){return yt},setTest:function(pt){pt?it(s.DEPTH_TEST):dt(s.DEPTH_TEST)},setMask:function(pt){st!==pt&&!V&&(s.depthMask(pt),st=pt)},setFunc:function(pt){if(yt&&(pt=gg[pt]),J!==pt){switch(pt){case vo:s.depthFunc(s.NEVER);break;case _o:s.depthFunc(s.ALWAYS);break;case xo:s.depthFunc(s.LESS);break;case Ds:s.depthFunc(s.LEQUAL);break;case yo:s.depthFunc(s.EQUAL);break;case Mo:s.depthFunc(s.GEQUAL);break;case bo:s.depthFunc(s.GREATER);break;case So:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}J=pt}},setLocked:function(pt){V=pt},setClear:function(pt){vt!==pt&&(yt&&(pt=1-pt),s.clearDepth(pt),vt=pt)},reset:function(){V=!1,st=null,J=null,vt=null,yt=!1}}}function i(){let V=!1,yt=null,st=null,J=null,vt=null,pt=null,Rt=null,Xt=null,Pe=null;return{setTest:function(oe){V||(oe?it(s.STENCIL_TEST):dt(s.STENCIL_TEST))},setMask:function(oe){yt!==oe&&!V&&(s.stencilMask(oe),yt=oe)},setFunc:function(oe,Ye,un){(st!==oe||J!==Ye||vt!==un)&&(s.stencilFunc(oe,Ye,un),st=oe,J=Ye,vt=un)},setOp:function(oe,Ye,un){(pt!==oe||Rt!==Ye||Xt!==un)&&(s.stencilOp(oe,Ye,un),pt=oe,Rt=Ye,Xt=un)},setLocked:function(oe){V=oe},setClear:function(oe){Pe!==oe&&(s.clearStencil(oe),Pe=oe)},reset:function(){V=!1,yt=null,st=null,J=null,vt=null,pt=null,Rt=null,Xt=null,Pe=null}}}const r=new e,a=new n,o=new i,l=new WeakMap,c=new WeakMap;let h={},d={},u=new WeakMap,f=[],g=null,v=!1,m=null,p=null,_=null,M=null,x=null,P=null,w=null,A=new Et(0,0,0),R=0,y=!1,b=null,C=null,B=null,H=null,U=null;const I=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let F=!1,O=0;const N=s.getParameter(s.VERSION);N.indexOf("WebGL")!==-1?(O=parseFloat(/^WebGL (\d)/.exec(N)[1]),F=O>=1):N.indexOf("OpenGL ES")!==-1&&(O=parseFloat(/^OpenGL ES (\d)/.exec(N)[1]),F=O>=2);let Q=null,Y={};const ot=s.getParameter(s.SCISSOR_BOX),lt=s.getParameter(s.VIEWPORT),G=new Ue().fromArray(ot),z=new Ue().fromArray(lt);function K(V,yt,st,J){const vt=new Uint8Array(4),pt=s.createTexture();s.bindTexture(V,pt),s.texParameteri(V,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(V,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Rt=0;Rt<st;Rt++)V===s.TEXTURE_3D||V===s.TEXTURE_2D_ARRAY?s.texImage3D(yt,0,s.RGBA,1,1,J,0,s.RGBA,s.UNSIGNED_BYTE,vt):s.texImage2D(yt+Rt,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,vt);return pt}const $={};$[s.TEXTURE_2D]=K(s.TEXTURE_2D,s.TEXTURE_2D,1),$[s.TEXTURE_CUBE_MAP]=K(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),$[s.TEXTURE_2D_ARRAY]=K(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),$[s.TEXTURE_3D]=K(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),it(s.DEPTH_TEST),a.setFunc(Ds),Pt(!1),Ot(Rl),it(s.CULL_FACE),k(oi);function it(V){h[V]!==!0&&(s.enable(V),h[V]=!0)}function dt(V){h[V]!==!1&&(s.disable(V),h[V]=!1)}function wt(V,yt){return d[V]!==yt?(s.bindFramebuffer(V,yt),d[V]=yt,V===s.DRAW_FRAMEBUFFER&&(d[s.FRAMEBUFFER]=yt),V===s.FRAMEBUFFER&&(d[s.DRAW_FRAMEBUFFER]=yt),!0):!1}function xt(V,yt){let st=f,J=!1;if(V){st=u.get(yt),st===void 0&&(st=[],u.set(yt,st));const vt=V.textures;if(st.length!==vt.length||st[0]!==s.COLOR_ATTACHMENT0){for(let pt=0,Rt=vt.length;pt<Rt;pt++)st[pt]=s.COLOR_ATTACHMENT0+pt;st.length=vt.length,J=!0}}else st[0]!==s.BACK&&(st[0]=s.BACK,J=!0);J&&s.drawBuffers(st)}function Nt(V){return g!==V?(s.useProgram(V),g=V,!0):!1}const Tt={[qi]:s.FUNC_ADD,[hd]:s.FUNC_SUBTRACT,[dd]:s.FUNC_REVERSE_SUBTRACT};Tt[ud]=s.MIN,Tt[fd]=s.MAX;const ft={[pd]:s.ZERO,[md]:s.ONE,[gd]:s.SRC_COLOR,[mo]:s.SRC_ALPHA,[bd]:s.SRC_ALPHA_SATURATE,[yd]:s.DST_COLOR,[_d]:s.DST_ALPHA,[vd]:s.ONE_MINUS_SRC_COLOR,[go]:s.ONE_MINUS_SRC_ALPHA,[Md]:s.ONE_MINUS_DST_COLOR,[xd]:s.ONE_MINUS_DST_ALPHA,[Sd]:s.CONSTANT_COLOR,[wd]:s.ONE_MINUS_CONSTANT_COLOR,[Td]:s.CONSTANT_ALPHA,[Ed]:s.ONE_MINUS_CONSTANT_ALPHA};function k(V,yt,st,J,vt,pt,Rt,Xt,Pe,oe){if(V===oi){v===!0&&(dt(s.BLEND),v=!1);return}if(v===!1&&(it(s.BLEND),v=!0),V!==cd){if(V!==m||oe!==y){if((p!==qi||x!==qi)&&(s.blendEquation(s.FUNC_ADD),p=qi,x=qi),oe)switch(V){case Rs:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case po:s.blendFunc(s.ONE,s.ONE);break;case Pl:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case Ll:s.blendFuncSeparate(s.ZERO,s.SRC_COLOR,s.ZERO,s.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",V);break}else switch(V){case Rs:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case po:s.blendFunc(s.SRC_ALPHA,s.ONE);break;case Pl:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case Ll:s.blendFunc(s.ZERO,s.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",V);break}_=null,M=null,P=null,w=null,A.set(0,0,0),R=0,m=V,y=oe}return}vt=vt||yt,pt=pt||st,Rt=Rt||J,(yt!==p||vt!==x)&&(s.blendEquationSeparate(Tt[yt],Tt[vt]),p=yt,x=vt),(st!==_||J!==M||pt!==P||Rt!==w)&&(s.blendFuncSeparate(ft[st],ft[J],ft[pt],ft[Rt]),_=st,M=J,P=pt,w=Rt),(Xt.equals(A)===!1||Pe!==R)&&(s.blendColor(Xt.r,Xt.g,Xt.b,Pe),A.copy(Xt),R=Pe),m=V,y=!1}function Vt(V,yt){V.side===Gn?dt(s.CULL_FACE):it(s.CULL_FACE);let st=V.side===hn;yt&&(st=!st),Pt(st),V.blending===Rs&&V.transparent===!1?k(oi):k(V.blending,V.blendEquation,V.blendSrc,V.blendDst,V.blendEquationAlpha,V.blendSrcAlpha,V.blendDstAlpha,V.blendColor,V.blendAlpha,V.premultipliedAlpha),a.setFunc(V.depthFunc),a.setTest(V.depthTest),a.setMask(V.depthWrite),r.setMask(V.colorWrite);const J=V.stencilWrite;o.setTest(J),J&&(o.setMask(V.stencilWriteMask),o.setFunc(V.stencilFunc,V.stencilRef,V.stencilFuncMask),o.setOp(V.stencilFail,V.stencilZFail,V.stencilZPass)),ie(V.polygonOffset,V.polygonOffsetFactor,V.polygonOffsetUnits),V.alphaToCoverage===!0?it(s.SAMPLE_ALPHA_TO_COVERAGE):dt(s.SAMPLE_ALPHA_TO_COVERAGE)}function Pt(V){b!==V&&(V?s.frontFace(s.CW):s.frontFace(s.CCW),b=V)}function Ot(V){V!==od?(it(s.CULL_FACE),V!==C&&(V===Rl?s.cullFace(s.BACK):V===ld?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):dt(s.CULL_FACE),C=V}function Ft(V){V!==B&&(F&&s.lineWidth(V),B=V)}function ie(V,yt,st){V?(it(s.POLYGON_OFFSET_FILL),(H!==yt||U!==st)&&(s.polygonOffset(yt,st),H=yt,U=st)):dt(s.POLYGON_OFFSET_FILL)}function et(V){V?it(s.SCISSOR_TEST):dt(s.SCISSOR_TEST)}function E(V){V===void 0&&(V=s.TEXTURE0+I-1),Q!==V&&(s.activeTexture(V),Q=V)}function S(V,yt,st){st===void 0&&(Q===null?st=s.TEXTURE0+I-1:st=Q);let J=Y[st];J===void 0&&(J={type:void 0,texture:void 0},Y[st]=J),(J.type!==V||J.texture!==yt)&&(Q!==st&&(s.activeTexture(st),Q=st),s.bindTexture(V,yt||$[V]),J.type=V,J.texture=yt)}function W(){const V=Y[Q];V!==void 0&&V.type!==void 0&&(s.bindTexture(V.type,null),V.type=void 0,V.texture=void 0)}function Z(){try{s.compressedTexImage2D(...arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function rt(){try{s.compressedTexImage3D(...arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function j(){try{s.texSubImage2D(...arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function ut(){try{s.texSubImage3D(...arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function ct(){try{s.compressedTexSubImage2D(...arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function mt(){try{s.compressedTexSubImage3D(...arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function Lt(){try{s.texStorage2D(...arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function ht(){try{s.texStorage3D(...arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function Mt(){try{s.texImage2D(...arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function It(){try{s.texImage3D(...arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function Dt(V){G.equals(V)===!1&&(s.scissor(V.x,V.y,V.z,V.w),G.copy(V))}function bt(V){z.equals(V)===!1&&(s.viewport(V.x,V.y,V.z,V.w),z.copy(V))}function Gt(V,yt){let st=c.get(yt);st===void 0&&(st=new WeakMap,c.set(yt,st));let J=st.get(V);J===void 0&&(J=s.getUniformBlockIndex(yt,V.name),st.set(V,J))}function Bt(V,yt){const J=c.get(yt).get(V);l.get(yt)!==J&&(s.uniformBlockBinding(yt,J,V.__bindingPointIndex),l.set(yt,J))}function ne(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),a.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),h={},Q=null,Y={},d={},u=new WeakMap,f=[],g=null,v=!1,m=null,p=null,_=null,M=null,x=null,P=null,w=null,A=new Et(0,0,0),R=0,y=!1,b=null,C=null,B=null,H=null,U=null,G.set(0,0,s.canvas.width,s.canvas.height),z.set(0,0,s.canvas.width,s.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:it,disable:dt,bindFramebuffer:wt,drawBuffers:xt,useProgram:Nt,setBlending:k,setMaterial:Vt,setFlipSided:Pt,setCullFace:Ot,setLineWidth:Ft,setPolygonOffset:ie,setScissorTest:et,activeTexture:E,bindTexture:S,unbindTexture:W,compressedTexImage2D:Z,compressedTexImage3D:rt,texImage2D:Mt,texImage3D:It,updateUBOMapping:Gt,uniformBlockBinding:Bt,texStorage2D:Lt,texStorage3D:ht,texSubImage2D:j,texSubImage3D:ut,compressedTexSubImage2D:ct,compressedTexSubImage3D:mt,scissor:Dt,viewport:bt,reset:ne}}function _g(s,t,e,n,i,r,a){const o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Wt,h=new WeakMap;let d;const u=new WeakMap;let f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(E,S){return f?new OffscreenCanvas(E,S):oa("canvas")}function v(E,S,W){let Z=1;const rt=et(E);if((rt.width>W||rt.height>W)&&(Z=W/Math.max(rt.width,rt.height)),Z<1)if(typeof HTMLImageElement<"u"&&E instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&E instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&E instanceof ImageBitmap||typeof VideoFrame<"u"&&E instanceof VideoFrame){const j=Math.floor(Z*rt.width),ut=Math.floor(Z*rt.height);d===void 0&&(d=g(j,ut));const ct=S?g(j,ut):d;return ct.width=j,ct.height=ut,ct.getContext("2d").drawImage(E,0,0,j,ut),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+rt.width+"x"+rt.height+") to ("+j+"x"+ut+")."),ct}else return"data"in E&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+rt.width+"x"+rt.height+")."),E;return E}function m(E){return E.generateMipmaps}function p(E){s.generateMipmap(E)}function _(E){return E.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:E.isWebGL3DRenderTarget?s.TEXTURE_3D:E.isWebGLArrayRenderTarget||E.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function M(E,S,W,Z,rt=!1){if(E!==null){if(s[E]!==void 0)return s[E];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+E+"'")}let j=S;if(S===s.RED&&(W===s.FLOAT&&(j=s.R32F),W===s.HALF_FLOAT&&(j=s.R16F),W===s.UNSIGNED_BYTE&&(j=s.R8)),S===s.RED_INTEGER&&(W===s.UNSIGNED_BYTE&&(j=s.R8UI),W===s.UNSIGNED_SHORT&&(j=s.R16UI),W===s.UNSIGNED_INT&&(j=s.R32UI),W===s.BYTE&&(j=s.R8I),W===s.SHORT&&(j=s.R16I),W===s.INT&&(j=s.R32I)),S===s.RG&&(W===s.FLOAT&&(j=s.RG32F),W===s.HALF_FLOAT&&(j=s.RG16F),W===s.UNSIGNED_BYTE&&(j=s.RG8)),S===s.RG_INTEGER&&(W===s.UNSIGNED_BYTE&&(j=s.RG8UI),W===s.UNSIGNED_SHORT&&(j=s.RG16UI),W===s.UNSIGNED_INT&&(j=s.RG32UI),W===s.BYTE&&(j=s.RG8I),W===s.SHORT&&(j=s.RG16I),W===s.INT&&(j=s.RG32I)),S===s.RGB_INTEGER&&(W===s.UNSIGNED_BYTE&&(j=s.RGB8UI),W===s.UNSIGNED_SHORT&&(j=s.RGB16UI),W===s.UNSIGNED_INT&&(j=s.RGB32UI),W===s.BYTE&&(j=s.RGB8I),W===s.SHORT&&(j=s.RGB16I),W===s.INT&&(j=s.RGB32I)),S===s.RGBA_INTEGER&&(W===s.UNSIGNED_BYTE&&(j=s.RGBA8UI),W===s.UNSIGNED_SHORT&&(j=s.RGBA16UI),W===s.UNSIGNED_INT&&(j=s.RGBA32UI),W===s.BYTE&&(j=s.RGBA8I),W===s.SHORT&&(j=s.RGBA16I),W===s.INT&&(j=s.RGBA32I)),S===s.RGB&&W===s.UNSIGNED_INT_5_9_9_9_REV&&(j=s.RGB9_E5),S===s.RGBA){const ut=rt?ra:de.getTransfer(Z);W===s.FLOAT&&(j=s.RGBA32F),W===s.HALF_FLOAT&&(j=s.RGBA16F),W===s.UNSIGNED_BYTE&&(j=ut===xe?s.SRGB8_ALPHA8:s.RGBA8),W===s.UNSIGNED_SHORT_4_4_4_4&&(j=s.RGBA4),W===s.UNSIGNED_SHORT_5_5_5_1&&(j=s.RGB5_A1)}return(j===s.R16F||j===s.R32F||j===s.RG16F||j===s.RG32F||j===s.RGBA16F||j===s.RGBA32F)&&t.get("EXT_color_buffer_float"),j}function x(E,S){let W;return E?S===null||S===ts||S===Us?W=s.DEPTH24_STENCIL8:S===Kn?W=s.DEPTH32F_STENCIL8:S===ar&&(W=s.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):S===null||S===ts||S===Us?W=s.DEPTH_COMPONENT24:S===Kn?W=s.DEPTH_COMPONENT32F:S===ar&&(W=s.DEPTH_COMPONENT16),W}function P(E,S){return m(E)===!0||E.isFramebufferTexture&&E.minFilter!==wn&&E.minFilter!==Zn?Math.log2(Math.max(S.width,S.height))+1:E.mipmaps!==void 0&&E.mipmaps.length>0?E.mipmaps.length:E.isCompressedTexture&&Array.isArray(E.image)?S.mipmaps.length:1}function w(E){const S=E.target;S.removeEventListener("dispose",w),R(S),S.isVideoTexture&&h.delete(S)}function A(E){const S=E.target;S.removeEventListener("dispose",A),b(S)}function R(E){const S=n.get(E);if(S.__webglInit===void 0)return;const W=E.source,Z=u.get(W);if(Z){const rt=Z[S.__cacheKey];rt.usedTimes--,rt.usedTimes===0&&y(E),Object.keys(Z).length===0&&u.delete(W)}n.remove(E)}function y(E){const S=n.get(E);s.deleteTexture(S.__webglTexture);const W=E.source,Z=u.get(W);delete Z[S.__cacheKey],a.memory.textures--}function b(E){const S=n.get(E);if(E.depthTexture&&(E.depthTexture.dispose(),n.remove(E.depthTexture)),E.isWebGLCubeRenderTarget)for(let Z=0;Z<6;Z++){if(Array.isArray(S.__webglFramebuffer[Z]))for(let rt=0;rt<S.__webglFramebuffer[Z].length;rt++)s.deleteFramebuffer(S.__webglFramebuffer[Z][rt]);else s.deleteFramebuffer(S.__webglFramebuffer[Z]);S.__webglDepthbuffer&&s.deleteRenderbuffer(S.__webglDepthbuffer[Z])}else{if(Array.isArray(S.__webglFramebuffer))for(let Z=0;Z<S.__webglFramebuffer.length;Z++)s.deleteFramebuffer(S.__webglFramebuffer[Z]);else s.deleteFramebuffer(S.__webglFramebuffer);if(S.__webglDepthbuffer&&s.deleteRenderbuffer(S.__webglDepthbuffer),S.__webglMultisampledFramebuffer&&s.deleteFramebuffer(S.__webglMultisampledFramebuffer),S.__webglColorRenderbuffer)for(let Z=0;Z<S.__webglColorRenderbuffer.length;Z++)S.__webglColorRenderbuffer[Z]&&s.deleteRenderbuffer(S.__webglColorRenderbuffer[Z]);S.__webglDepthRenderbuffer&&s.deleteRenderbuffer(S.__webglDepthRenderbuffer)}const W=E.textures;for(let Z=0,rt=W.length;Z<rt;Z++){const j=n.get(W[Z]);j.__webglTexture&&(s.deleteTexture(j.__webglTexture),a.memory.textures--),n.remove(W[Z])}n.remove(E)}let C=0;function B(){C=0}function H(){const E=C;return E>=i.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+E+" texture units while this GPU supports only "+i.maxTextures),C+=1,E}function U(E){const S=[];return S.push(E.wrapS),S.push(E.wrapT),S.push(E.wrapR||0),S.push(E.magFilter),S.push(E.minFilter),S.push(E.anisotropy),S.push(E.internalFormat),S.push(E.format),S.push(E.type),S.push(E.generateMipmaps),S.push(E.premultiplyAlpha),S.push(E.flipY),S.push(E.unpackAlignment),S.push(E.colorSpace),S.join()}function I(E,S){const W=n.get(E);if(E.isVideoTexture&&Ft(E),E.isRenderTargetTexture===!1&&E.version>0&&W.__version!==E.version){const Z=E.image;if(Z===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(Z.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{z(W,E,S);return}}e.bindTexture(s.TEXTURE_2D,W.__webglTexture,s.TEXTURE0+S)}function F(E,S){const W=n.get(E);if(E.version>0&&W.__version!==E.version){z(W,E,S);return}e.bindTexture(s.TEXTURE_2D_ARRAY,W.__webglTexture,s.TEXTURE0+S)}function O(E,S){const W=n.get(E);if(E.version>0&&W.__version!==E.version){z(W,E,S);return}e.bindTexture(s.TEXTURE_3D,W.__webglTexture,s.TEXTURE0+S)}function N(E,S){const W=n.get(E);if(E.version>0&&W.__version!==E.version){K(W,E,S);return}e.bindTexture(s.TEXTURE_CUBE_MAP,W.__webglTexture,s.TEXTURE0+S)}const Q={[Eo]:s.REPEAT,[ji]:s.CLAMP_TO_EDGE,[Ao]:s.MIRRORED_REPEAT},Y={[wn]:s.NEAREST,[Rd]:s.NEAREST_MIPMAP_NEAREST,[ur]:s.NEAREST_MIPMAP_LINEAR,[Zn]:s.LINEAR,[Ma]:s.LINEAR_MIPMAP_NEAREST,[Ji]:s.LINEAR_MIPMAP_LINEAR},ot={[kd]:s.NEVER,[Od]:s.ALWAYS,[Id]:s.LESS,[Ch]:s.LEQUAL,[Ud]:s.EQUAL,[Bd]:s.GEQUAL,[Fd]:s.GREATER,[Nd]:s.NOTEQUAL};function lt(E,S){if(S.type===Kn&&t.has("OES_texture_float_linear")===!1&&(S.magFilter===Zn||S.magFilter===Ma||S.magFilter===ur||S.magFilter===Ji||S.minFilter===Zn||S.minFilter===Ma||S.minFilter===ur||S.minFilter===Ji)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(E,s.TEXTURE_WRAP_S,Q[S.wrapS]),s.texParameteri(E,s.TEXTURE_WRAP_T,Q[S.wrapT]),(E===s.TEXTURE_3D||E===s.TEXTURE_2D_ARRAY)&&s.texParameteri(E,s.TEXTURE_WRAP_R,Q[S.wrapR]),s.texParameteri(E,s.TEXTURE_MAG_FILTER,Y[S.magFilter]),s.texParameteri(E,s.TEXTURE_MIN_FILTER,Y[S.minFilter]),S.compareFunction&&(s.texParameteri(E,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(E,s.TEXTURE_COMPARE_FUNC,ot[S.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(S.magFilter===wn||S.minFilter!==ur&&S.minFilter!==Ji||S.type===Kn&&t.has("OES_texture_float_linear")===!1)return;if(S.anisotropy>1||n.get(S).__currentAnisotropy){const W=t.get("EXT_texture_filter_anisotropic");s.texParameterf(E,W.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(S.anisotropy,i.getMaxAnisotropy())),n.get(S).__currentAnisotropy=S.anisotropy}}}function G(E,S){let W=!1;E.__webglInit===void 0&&(E.__webglInit=!0,S.addEventListener("dispose",w));const Z=S.source;let rt=u.get(Z);rt===void 0&&(rt={},u.set(Z,rt));const j=U(S);if(j!==E.__cacheKey){rt[j]===void 0&&(rt[j]={texture:s.createTexture(),usedTimes:0},a.memory.textures++,W=!0),rt[j].usedTimes++;const ut=rt[E.__cacheKey];ut!==void 0&&(rt[E.__cacheKey].usedTimes--,ut.usedTimes===0&&y(S)),E.__cacheKey=j,E.__webglTexture=rt[j].texture}return W}function z(E,S,W){let Z=s.TEXTURE_2D;(S.isDataArrayTexture||S.isCompressedArrayTexture)&&(Z=s.TEXTURE_2D_ARRAY),S.isData3DTexture&&(Z=s.TEXTURE_3D);const rt=G(E,S),j=S.source;e.bindTexture(Z,E.__webglTexture,s.TEXTURE0+W);const ut=n.get(j);if(j.version!==ut.__version||rt===!0){e.activeTexture(s.TEXTURE0+W);const ct=de.getPrimaries(de.workingColorSpace),mt=S.colorSpace===yi?null:de.getPrimaries(S.colorSpace),Lt=S.colorSpace===yi||ct===mt?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,S.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,S.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,Lt);let ht=v(S.image,!1,i.maxTextureSize);ht=ie(S,ht);const Mt=r.convert(S.format,S.colorSpace),It=r.convert(S.type);let Dt=M(S.internalFormat,Mt,It,S.colorSpace,S.isVideoTexture);lt(Z,S);let bt;const Gt=S.mipmaps,Bt=S.isVideoTexture!==!0,ne=ut.__version===void 0||rt===!0,V=j.dataReady,yt=P(S,ht);if(S.isDepthTexture)Dt=x(S.format===Fs,S.type),ne&&(Bt?e.texStorage2D(s.TEXTURE_2D,1,Dt,ht.width,ht.height):e.texImage2D(s.TEXTURE_2D,0,Dt,ht.width,ht.height,0,Mt,It,null));else if(S.isDataTexture)if(Gt.length>0){Bt&&ne&&e.texStorage2D(s.TEXTURE_2D,yt,Dt,Gt[0].width,Gt[0].height);for(let st=0,J=Gt.length;st<J;st++)bt=Gt[st],Bt?V&&e.texSubImage2D(s.TEXTURE_2D,st,0,0,bt.width,bt.height,Mt,It,bt.data):e.texImage2D(s.TEXTURE_2D,st,Dt,bt.width,bt.height,0,Mt,It,bt.data);S.generateMipmaps=!1}else Bt?(ne&&e.texStorage2D(s.TEXTURE_2D,yt,Dt,ht.width,ht.height),V&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,ht.width,ht.height,Mt,It,ht.data)):e.texImage2D(s.TEXTURE_2D,0,Dt,ht.width,ht.height,0,Mt,It,ht.data);else if(S.isCompressedTexture)if(S.isCompressedArrayTexture){Bt&&ne&&e.texStorage3D(s.TEXTURE_2D_ARRAY,yt,Dt,Gt[0].width,Gt[0].height,ht.depth);for(let st=0,J=Gt.length;st<J;st++)if(bt=Gt[st],S.format!==Xn)if(Mt!==null)if(Bt){if(V)if(S.layerUpdates.size>0){const vt=ac(bt.width,bt.height,S.format,S.type);for(const pt of S.layerUpdates){const Rt=bt.data.subarray(pt*vt/bt.data.BYTES_PER_ELEMENT,(pt+1)*vt/bt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,st,0,0,pt,bt.width,bt.height,1,Mt,Rt)}S.clearLayerUpdates()}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,st,0,0,0,bt.width,bt.height,ht.depth,Mt,bt.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,st,Dt,bt.width,bt.height,ht.depth,0,bt.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Bt?V&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,st,0,0,0,bt.width,bt.height,ht.depth,Mt,It,bt.data):e.texImage3D(s.TEXTURE_2D_ARRAY,st,Dt,bt.width,bt.height,ht.depth,0,Mt,It,bt.data)}else{Bt&&ne&&e.texStorage2D(s.TEXTURE_2D,yt,Dt,Gt[0].width,Gt[0].height);for(let st=0,J=Gt.length;st<J;st++)bt=Gt[st],S.format!==Xn?Mt!==null?Bt?V&&e.compressedTexSubImage2D(s.TEXTURE_2D,st,0,0,bt.width,bt.height,Mt,bt.data):e.compressedTexImage2D(s.TEXTURE_2D,st,Dt,bt.width,bt.height,0,bt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Bt?V&&e.texSubImage2D(s.TEXTURE_2D,st,0,0,bt.width,bt.height,Mt,It,bt.data):e.texImage2D(s.TEXTURE_2D,st,Dt,bt.width,bt.height,0,Mt,It,bt.data)}else if(S.isDataArrayTexture)if(Bt){if(ne&&e.texStorage3D(s.TEXTURE_2D_ARRAY,yt,Dt,ht.width,ht.height,ht.depth),V)if(S.layerUpdates.size>0){const st=ac(ht.width,ht.height,S.format,S.type);for(const J of S.layerUpdates){const vt=ht.data.subarray(J*st/ht.data.BYTES_PER_ELEMENT,(J+1)*st/ht.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,J,ht.width,ht.height,1,Mt,It,vt)}S.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,ht.width,ht.height,ht.depth,Mt,It,ht.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,Dt,ht.width,ht.height,ht.depth,0,Mt,It,ht.data);else if(S.isData3DTexture)Bt?(ne&&e.texStorage3D(s.TEXTURE_3D,yt,Dt,ht.width,ht.height,ht.depth),V&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,ht.width,ht.height,ht.depth,Mt,It,ht.data)):e.texImage3D(s.TEXTURE_3D,0,Dt,ht.width,ht.height,ht.depth,0,Mt,It,ht.data);else if(S.isFramebufferTexture){if(ne)if(Bt)e.texStorage2D(s.TEXTURE_2D,yt,Dt,ht.width,ht.height);else{let st=ht.width,J=ht.height;for(let vt=0;vt<yt;vt++)e.texImage2D(s.TEXTURE_2D,vt,Dt,st,J,0,Mt,It,null),st>>=1,J>>=1}}else if(Gt.length>0){if(Bt&&ne){const st=et(Gt[0]);e.texStorage2D(s.TEXTURE_2D,yt,Dt,st.width,st.height)}for(let st=0,J=Gt.length;st<J;st++)bt=Gt[st],Bt?V&&e.texSubImage2D(s.TEXTURE_2D,st,0,0,Mt,It,bt):e.texImage2D(s.TEXTURE_2D,st,Dt,Mt,It,bt);S.generateMipmaps=!1}else if(Bt){if(ne){const st=et(ht);e.texStorage2D(s.TEXTURE_2D,yt,Dt,st.width,st.height)}V&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,Mt,It,ht)}else e.texImage2D(s.TEXTURE_2D,0,Dt,Mt,It,ht);m(S)&&p(Z),ut.__version=j.version,S.onUpdate&&S.onUpdate(S)}E.__version=S.version}function K(E,S,W){if(S.image.length!==6)return;const Z=G(E,S),rt=S.source;e.bindTexture(s.TEXTURE_CUBE_MAP,E.__webglTexture,s.TEXTURE0+W);const j=n.get(rt);if(rt.version!==j.__version||Z===!0){e.activeTexture(s.TEXTURE0+W);const ut=de.getPrimaries(de.workingColorSpace),ct=S.colorSpace===yi?null:de.getPrimaries(S.colorSpace),mt=S.colorSpace===yi||ut===ct?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,S.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,S.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,mt);const Lt=S.isCompressedTexture||S.image[0].isCompressedTexture,ht=S.image[0]&&S.image[0].isDataTexture,Mt=[];for(let J=0;J<6;J++)!Lt&&!ht?Mt[J]=v(S.image[J],!0,i.maxCubemapSize):Mt[J]=ht?S.image[J].image:S.image[J],Mt[J]=ie(S,Mt[J]);const It=Mt[0],Dt=r.convert(S.format,S.colorSpace),bt=r.convert(S.type),Gt=M(S.internalFormat,Dt,bt,S.colorSpace),Bt=S.isVideoTexture!==!0,ne=j.__version===void 0||Z===!0,V=rt.dataReady;let yt=P(S,It);lt(s.TEXTURE_CUBE_MAP,S);let st;if(Lt){Bt&&ne&&e.texStorage2D(s.TEXTURE_CUBE_MAP,yt,Gt,It.width,It.height);for(let J=0;J<6;J++){st=Mt[J].mipmaps;for(let vt=0;vt<st.length;vt++){const pt=st[vt];S.format!==Xn?Dt!==null?Bt?V&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,vt,0,0,pt.width,pt.height,Dt,pt.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,vt,Gt,pt.width,pt.height,0,pt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Bt?V&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,vt,0,0,pt.width,pt.height,Dt,bt,pt.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,vt,Gt,pt.width,pt.height,0,Dt,bt,pt.data)}}}else{if(st=S.mipmaps,Bt&&ne){st.length>0&&yt++;const J=et(Mt[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,yt,Gt,J.width,J.height)}for(let J=0;J<6;J++)if(ht){Bt?V&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,0,0,Mt[J].width,Mt[J].height,Dt,bt,Mt[J].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,Gt,Mt[J].width,Mt[J].height,0,Dt,bt,Mt[J].data);for(let vt=0;vt<st.length;vt++){const Rt=st[vt].image[J].image;Bt?V&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,vt+1,0,0,Rt.width,Rt.height,Dt,bt,Rt.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,vt+1,Gt,Rt.width,Rt.height,0,Dt,bt,Rt.data)}}else{Bt?V&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,0,0,Dt,bt,Mt[J]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,Gt,Dt,bt,Mt[J]);for(let vt=0;vt<st.length;vt++){const pt=st[vt];Bt?V&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,vt+1,0,0,Dt,bt,pt.image[J]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,vt+1,Gt,Dt,bt,pt.image[J])}}}m(S)&&p(s.TEXTURE_CUBE_MAP),j.__version=rt.version,S.onUpdate&&S.onUpdate(S)}E.__version=S.version}function $(E,S,W,Z,rt,j){const ut=r.convert(W.format,W.colorSpace),ct=r.convert(W.type),mt=M(W.internalFormat,ut,ct,W.colorSpace),Lt=n.get(S),ht=n.get(W);if(ht.__renderTarget=S,!Lt.__hasExternalTextures){const Mt=Math.max(1,S.width>>j),It=Math.max(1,S.height>>j);rt===s.TEXTURE_3D||rt===s.TEXTURE_2D_ARRAY?e.texImage3D(rt,j,mt,Mt,It,S.depth,0,ut,ct,null):e.texImage2D(rt,j,mt,Mt,It,0,ut,ct,null)}e.bindFramebuffer(s.FRAMEBUFFER,E),Ot(S)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,Z,rt,ht.__webglTexture,0,Pt(S)):(rt===s.TEXTURE_2D||rt>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&rt<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,Z,rt,ht.__webglTexture,j),e.bindFramebuffer(s.FRAMEBUFFER,null)}function it(E,S,W){if(s.bindRenderbuffer(s.RENDERBUFFER,E),S.depthBuffer){const Z=S.depthTexture,rt=Z&&Z.isDepthTexture?Z.type:null,j=x(S.stencilBuffer,rt),ut=S.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,ct=Pt(S);Ot(S)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,ct,j,S.width,S.height):W?s.renderbufferStorageMultisample(s.RENDERBUFFER,ct,j,S.width,S.height):s.renderbufferStorage(s.RENDERBUFFER,j,S.width,S.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,ut,s.RENDERBUFFER,E)}else{const Z=S.textures;for(let rt=0;rt<Z.length;rt++){const j=Z[rt],ut=r.convert(j.format,j.colorSpace),ct=r.convert(j.type),mt=M(j.internalFormat,ut,ct,j.colorSpace),Lt=Pt(S);W&&Ot(S)===!1?s.renderbufferStorageMultisample(s.RENDERBUFFER,Lt,mt,S.width,S.height):Ot(S)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,Lt,mt,S.width,S.height):s.renderbufferStorage(s.RENDERBUFFER,mt,S.width,S.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function dt(E,S){if(S&&S.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(s.FRAMEBUFFER,E),!(S.depthTexture&&S.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const Z=n.get(S.depthTexture);Z.__renderTarget=S,(!Z.__webglTexture||S.depthTexture.image.width!==S.width||S.depthTexture.image.height!==S.height)&&(S.depthTexture.image.width=S.width,S.depthTexture.image.height=S.height,S.depthTexture.needsUpdate=!0),I(S.depthTexture,0);const rt=Z.__webglTexture,j=Pt(S);if(S.depthTexture.format===Ps)Ot(S)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,rt,0,j):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,rt,0);else if(S.depthTexture.format===Fs)Ot(S)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,rt,0,j):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,rt,0);else throw new Error("Unknown depthTexture format")}function wt(E){const S=n.get(E),W=E.isWebGLCubeRenderTarget===!0;if(S.__boundDepthTexture!==E.depthTexture){const Z=E.depthTexture;if(S.__depthDisposeCallback&&S.__depthDisposeCallback(),Z){const rt=()=>{delete S.__boundDepthTexture,delete S.__depthDisposeCallback,Z.removeEventListener("dispose",rt)};Z.addEventListener("dispose",rt),S.__depthDisposeCallback=rt}S.__boundDepthTexture=Z}if(E.depthTexture&&!S.__autoAllocateDepthBuffer){if(W)throw new Error("target.depthTexture not supported in Cube render targets");dt(S.__webglFramebuffer,E)}else if(W){S.__webglDepthbuffer=[];for(let Z=0;Z<6;Z++)if(e.bindFramebuffer(s.FRAMEBUFFER,S.__webglFramebuffer[Z]),S.__webglDepthbuffer[Z]===void 0)S.__webglDepthbuffer[Z]=s.createRenderbuffer(),it(S.__webglDepthbuffer[Z],E,!1);else{const rt=E.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,j=S.__webglDepthbuffer[Z];s.bindRenderbuffer(s.RENDERBUFFER,j),s.framebufferRenderbuffer(s.FRAMEBUFFER,rt,s.RENDERBUFFER,j)}}else if(e.bindFramebuffer(s.FRAMEBUFFER,S.__webglFramebuffer),S.__webglDepthbuffer===void 0)S.__webglDepthbuffer=s.createRenderbuffer(),it(S.__webglDepthbuffer,E,!1);else{const Z=E.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,rt=S.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,rt),s.framebufferRenderbuffer(s.FRAMEBUFFER,Z,s.RENDERBUFFER,rt)}e.bindFramebuffer(s.FRAMEBUFFER,null)}function xt(E,S,W){const Z=n.get(E);S!==void 0&&$(Z.__webglFramebuffer,E,E.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),W!==void 0&&wt(E)}function Nt(E){const S=E.texture,W=n.get(E),Z=n.get(S);E.addEventListener("dispose",A);const rt=E.textures,j=E.isWebGLCubeRenderTarget===!0,ut=rt.length>1;if(ut||(Z.__webglTexture===void 0&&(Z.__webglTexture=s.createTexture()),Z.__version=S.version,a.memory.textures++),j){W.__webglFramebuffer=[];for(let ct=0;ct<6;ct++)if(S.mipmaps&&S.mipmaps.length>0){W.__webglFramebuffer[ct]=[];for(let mt=0;mt<S.mipmaps.length;mt++)W.__webglFramebuffer[ct][mt]=s.createFramebuffer()}else W.__webglFramebuffer[ct]=s.createFramebuffer()}else{if(S.mipmaps&&S.mipmaps.length>0){W.__webglFramebuffer=[];for(let ct=0;ct<S.mipmaps.length;ct++)W.__webglFramebuffer[ct]=s.createFramebuffer()}else W.__webglFramebuffer=s.createFramebuffer();if(ut)for(let ct=0,mt=rt.length;ct<mt;ct++){const Lt=n.get(rt[ct]);Lt.__webglTexture===void 0&&(Lt.__webglTexture=s.createTexture(),a.memory.textures++)}if(E.samples>0&&Ot(E)===!1){W.__webglMultisampledFramebuffer=s.createFramebuffer(),W.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,W.__webglMultisampledFramebuffer);for(let ct=0;ct<rt.length;ct++){const mt=rt[ct];W.__webglColorRenderbuffer[ct]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,W.__webglColorRenderbuffer[ct]);const Lt=r.convert(mt.format,mt.colorSpace),ht=r.convert(mt.type),Mt=M(mt.internalFormat,Lt,ht,mt.colorSpace,E.isXRRenderTarget===!0),It=Pt(E);s.renderbufferStorageMultisample(s.RENDERBUFFER,It,Mt,E.width,E.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+ct,s.RENDERBUFFER,W.__webglColorRenderbuffer[ct])}s.bindRenderbuffer(s.RENDERBUFFER,null),E.depthBuffer&&(W.__webglDepthRenderbuffer=s.createRenderbuffer(),it(W.__webglDepthRenderbuffer,E,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if(j){e.bindTexture(s.TEXTURE_CUBE_MAP,Z.__webglTexture),lt(s.TEXTURE_CUBE_MAP,S);for(let ct=0;ct<6;ct++)if(S.mipmaps&&S.mipmaps.length>0)for(let mt=0;mt<S.mipmaps.length;mt++)$(W.__webglFramebuffer[ct][mt],E,S,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+ct,mt);else $(W.__webglFramebuffer[ct],E,S,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+ct,0);m(S)&&p(s.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(ut){for(let ct=0,mt=rt.length;ct<mt;ct++){const Lt=rt[ct],ht=n.get(Lt);e.bindTexture(s.TEXTURE_2D,ht.__webglTexture),lt(s.TEXTURE_2D,Lt),$(W.__webglFramebuffer,E,Lt,s.COLOR_ATTACHMENT0+ct,s.TEXTURE_2D,0),m(Lt)&&p(s.TEXTURE_2D)}e.unbindTexture()}else{let ct=s.TEXTURE_2D;if((E.isWebGL3DRenderTarget||E.isWebGLArrayRenderTarget)&&(ct=E.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(ct,Z.__webglTexture),lt(ct,S),S.mipmaps&&S.mipmaps.length>0)for(let mt=0;mt<S.mipmaps.length;mt++)$(W.__webglFramebuffer[mt],E,S,s.COLOR_ATTACHMENT0,ct,mt);else $(W.__webglFramebuffer,E,S,s.COLOR_ATTACHMENT0,ct,0);m(S)&&p(ct),e.unbindTexture()}E.depthBuffer&&wt(E)}function Tt(E){const S=E.textures;for(let W=0,Z=S.length;W<Z;W++){const rt=S[W];if(m(rt)){const j=_(E),ut=n.get(rt).__webglTexture;e.bindTexture(j,ut),p(j),e.unbindTexture()}}}const ft=[],k=[];function Vt(E){if(E.samples>0){if(Ot(E)===!1){const S=E.textures,W=E.width,Z=E.height;let rt=s.COLOR_BUFFER_BIT;const j=E.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,ut=n.get(E),ct=S.length>1;if(ct)for(let mt=0;mt<S.length;mt++)e.bindFramebuffer(s.FRAMEBUFFER,ut.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+mt,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,ut.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+mt,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,ut.__webglMultisampledFramebuffer),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,ut.__webglFramebuffer);for(let mt=0;mt<S.length;mt++){if(E.resolveDepthBuffer&&(E.depthBuffer&&(rt|=s.DEPTH_BUFFER_BIT),E.stencilBuffer&&E.resolveStencilBuffer&&(rt|=s.STENCIL_BUFFER_BIT)),ct){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,ut.__webglColorRenderbuffer[mt]);const Lt=n.get(S[mt]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,Lt,0)}s.blitFramebuffer(0,0,W,Z,0,0,W,Z,rt,s.NEAREST),l===!0&&(ft.length=0,k.length=0,ft.push(s.COLOR_ATTACHMENT0+mt),E.depthBuffer&&E.resolveDepthBuffer===!1&&(ft.push(j),k.push(j),s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,k)),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,ft))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),ct)for(let mt=0;mt<S.length;mt++){e.bindFramebuffer(s.FRAMEBUFFER,ut.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+mt,s.RENDERBUFFER,ut.__webglColorRenderbuffer[mt]);const Lt=n.get(S[mt]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,ut.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+mt,s.TEXTURE_2D,Lt,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,ut.__webglMultisampledFramebuffer)}else if(E.depthBuffer&&E.resolveDepthBuffer===!1&&l){const S=E.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[S])}}}function Pt(E){return Math.min(i.maxSamples,E.samples)}function Ot(E){const S=n.get(E);return E.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&S.__useRenderToTexture!==!1}function Ft(E){const S=a.render.frame;h.get(E)!==S&&(h.set(E,S),E.update())}function ie(E,S){const W=E.colorSpace,Z=E.format,rt=E.type;return E.isCompressedTexture===!0||E.isVideoTexture===!0||W!==Ns&&W!==yi&&(de.getTransfer(W)===xe?(Z!==Xn||rt!==ci)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",W)),S}function et(E){return typeof HTMLImageElement<"u"&&E instanceof HTMLImageElement?(c.width=E.naturalWidth||E.width,c.height=E.naturalHeight||E.height):typeof VideoFrame<"u"&&E instanceof VideoFrame?(c.width=E.displayWidth,c.height=E.displayHeight):(c.width=E.width,c.height=E.height),c}this.allocateTextureUnit=H,this.resetTextureUnits=B,this.setTexture2D=I,this.setTexture2DArray=F,this.setTexture3D=O,this.setTextureCube=N,this.rebindTextures=xt,this.setupRenderTarget=Nt,this.updateRenderTargetMipmap=Tt,this.updateMultisampleRenderTarget=Vt,this.setupDepthRenderbuffer=wt,this.setupFrameBufferTexture=$,this.useMultisampledRTT=Ot}function xg(s,t){function e(n,i=yi){let r;const a=de.getTransfer(i);if(n===ci)return s.UNSIGNED_BYTE;if(n===hl)return s.UNSIGNED_SHORT_4_4_4_4;if(n===dl)return s.UNSIGNED_SHORT_5_5_5_1;if(n===yh)return s.UNSIGNED_INT_5_9_9_9_REV;if(n===_h)return s.BYTE;if(n===xh)return s.SHORT;if(n===ar)return s.UNSIGNED_SHORT;if(n===cl)return s.INT;if(n===ts)return s.UNSIGNED_INT;if(n===Kn)return s.FLOAT;if(n===jn)return s.HALF_FLOAT;if(n===Mh)return s.ALPHA;if(n===bh)return s.RGB;if(n===Xn)return s.RGBA;if(n===Sh)return s.LUMINANCE;if(n===wh)return s.LUMINANCE_ALPHA;if(n===Ps)return s.DEPTH_COMPONENT;if(n===Fs)return s.DEPTH_STENCIL;if(n===ul)return s.RED;if(n===fl)return s.RED_INTEGER;if(n===Th)return s.RG;if(n===pl)return s.RG_INTEGER;if(n===ml)return s.RGBA_INTEGER;if(n===Qr||n===ta||n===ea||n===na)if(a===xe)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Qr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===ta)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===ea)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===na)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Qr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===ta)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===ea)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===na)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Co||n===Ro||n===Po||n===Lo)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Co)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Ro)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Po)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Lo)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Do||n===ko||n===Io)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Do||n===ko)return a===xe?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Io)return a===xe?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===Uo||n===Fo||n===No||n===Bo||n===Oo||n===zo||n===Ho||n===Vo||n===Go||n===Wo||n===Xo||n===qo||n===$o||n===Yo)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Uo)return a===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Fo)return a===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===No)return a===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Bo)return a===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Oo)return a===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===zo)return a===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Ho)return a===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Vo)return a===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Go)return a===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Wo)return a===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Xo)return a===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===qo)return a===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===$o)return a===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Yo)return a===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===ia||n===Zo||n===Ko)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===ia)return a===xe?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Zo)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Ko)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Eh||n===jo||n===Jo||n===Qo)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===ia)return r.COMPRESSED_RED_RGTC1_EXT;if(n===jo)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Jo)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Qo)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Us?s.UNSIGNED_INT_24_8:s[n]!==void 0?s[n]:null}return{convert:e}}const yg=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Mg=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class bg{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,n){if(this.texture===null){const i=new dn,r=t.properties.get(i);r.__webglTexture=e.texture,(e.depthNear!==n.depthNear||e.depthFar!==n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,n=new $e({vertexShader:yg,fragmentShader:Mg,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Kt(new hr(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Sg extends zs{constructor(t,e){super();const n=this;let i=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,d=null,u=null,f=null,g=null;const v=new bg,m=e.getContextAttributes();let p=null,_=null;const M=[],x=[],P=new Wt;let w=null;const A=new kn;A.viewport=new Ue;const R=new kn;R.viewport=new Ue;const y=[A,R],b=new Vu;let C=null,B=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(z){let K=M[z];return K===void 0&&(K=new Ha,M[z]=K),K.getTargetRaySpace()},this.getControllerGrip=function(z){let K=M[z];return K===void 0&&(K=new Ha,M[z]=K),K.getGripSpace()},this.getHand=function(z){let K=M[z];return K===void 0&&(K=new Ha,M[z]=K),K.getHandSpace()};function H(z){const K=x.indexOf(z.inputSource);if(K===-1)return;const $=M[K];$!==void 0&&($.update(z.inputSource,z.frame,c||a),$.dispatchEvent({type:z.type,data:z.inputSource}))}function U(){i.removeEventListener("select",H),i.removeEventListener("selectstart",H),i.removeEventListener("selectend",H),i.removeEventListener("squeeze",H),i.removeEventListener("squeezestart",H),i.removeEventListener("squeezeend",H),i.removeEventListener("end",U),i.removeEventListener("inputsourceschange",I);for(let z=0;z<M.length;z++){const K=x[z];K!==null&&(x[z]=null,M[z].disconnect(K))}C=null,B=null,v.reset(),t.setRenderTarget(p),f=null,u=null,d=null,i=null,_=null,G.stop(),n.isPresenting=!1,t.setPixelRatio(w),t.setSize(P.width,P.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(z){r=z,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(z){o=z,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(z){c=z},this.getBaseLayer=function(){return u!==null?u:f},this.getBinding=function(){return d},this.getFrame=function(){return g},this.getSession=function(){return i},this.setSession=async function(z){if(i=z,i!==null){if(p=t.getRenderTarget(),i.addEventListener("select",H),i.addEventListener("selectstart",H),i.addEventListener("selectend",H),i.addEventListener("squeeze",H),i.addEventListener("squeezestart",H),i.addEventListener("squeezeend",H),i.addEventListener("end",U),i.addEventListener("inputsourceschange",I),m.xrCompatible!==!0&&await e.makeXRCompatible(),w=t.getPixelRatio(),t.getSize(P),typeof XRWebGLBinding<"u"&&"createProjectionLayer"in XRWebGLBinding.prototype){let $=null,it=null,dt=null;m.depth&&(dt=m.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,$=m.stencil?Fs:Ps,it=m.stencil?Us:ts);const wt={colorFormat:e.RGBA8,depthFormat:dt,scaleFactor:r};d=new XRWebGLBinding(i,e),u=d.createProjectionLayer(wt),i.updateRenderState({layers:[u]}),t.setPixelRatio(1),t.setSize(u.textureWidth,u.textureHeight,!1),_=new In(u.textureWidth,u.textureHeight,{format:Xn,type:ci,depthTexture:new zh(u.textureWidth,u.textureHeight,it,void 0,void 0,void 0,void 0,void 0,void 0,$),stencilBuffer:m.stencil,colorSpace:t.outputColorSpace,samples:m.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1})}else{const $={antialias:m.antialias,alpha:!0,depth:m.depth,stencil:m.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(i,e,$),i.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),_=new In(f.framebufferWidth,f.framebufferHeight,{format:Xn,type:ci,colorSpace:t.outputColorSpace,stencilBuffer:m.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}_.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await i.requestReferenceSpace(o),G.setContext(i),G.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return v.getDepthTexture()};function I(z){for(let K=0;K<z.removed.length;K++){const $=z.removed[K],it=x.indexOf($);it>=0&&(x[it]=null,M[it].disconnect($))}for(let K=0;K<z.added.length;K++){const $=z.added[K];let it=x.indexOf($);if(it===-1){for(let wt=0;wt<M.length;wt++)if(wt>=x.length){x.push($),it=wt;break}else if(x[wt]===null){x[wt]=$,it=wt;break}if(it===-1)break}const dt=M[it];dt&&dt.connect($)}}const F=new D,O=new D;function N(z,K,$){F.setFromMatrixPosition(K.matrixWorld),O.setFromMatrixPosition($.matrixWorld);const it=F.distanceTo(O),dt=K.projectionMatrix.elements,wt=$.projectionMatrix.elements,xt=dt[14]/(dt[10]-1),Nt=dt[14]/(dt[10]+1),Tt=(dt[9]+1)/dt[5],ft=(dt[9]-1)/dt[5],k=(dt[8]-1)/dt[0],Vt=(wt[8]+1)/wt[0],Pt=xt*k,Ot=xt*Vt,Ft=it/(-k+Vt),ie=Ft*-k;if(K.matrixWorld.decompose(z.position,z.quaternion,z.scale),z.translateX(ie),z.translateZ(Ft),z.matrixWorld.compose(z.position,z.quaternion,z.scale),z.matrixWorldInverse.copy(z.matrixWorld).invert(),dt[10]===-1)z.projectionMatrix.copy(K.projectionMatrix),z.projectionMatrixInverse.copy(K.projectionMatrixInverse);else{const et=xt+Ft,E=Nt+Ft,S=Pt-ie,W=Ot+(it-ie),Z=Tt*Nt/E*et,rt=ft*Nt/E*et;z.projectionMatrix.makePerspective(S,W,Z,rt,et,E),z.projectionMatrixInverse.copy(z.projectionMatrix).invert()}}function Q(z,K){K===null?z.matrixWorld.copy(z.matrix):z.matrixWorld.multiplyMatrices(K.matrixWorld,z.matrix),z.matrixWorldInverse.copy(z.matrixWorld).invert()}this.updateCamera=function(z){if(i===null)return;let K=z.near,$=z.far;v.texture!==null&&(v.depthNear>0&&(K=v.depthNear),v.depthFar>0&&($=v.depthFar)),b.near=R.near=A.near=K,b.far=R.far=A.far=$,(C!==b.near||B!==b.far)&&(i.updateRenderState({depthNear:b.near,depthFar:b.far}),C=b.near,B=b.far),A.layers.mask=z.layers.mask|2,R.layers.mask=z.layers.mask|4,b.layers.mask=A.layers.mask|R.layers.mask;const it=z.parent,dt=b.cameras;Q(b,it);for(let wt=0;wt<dt.length;wt++)Q(dt[wt],it);dt.length===2?N(b,A,R):b.projectionMatrix.copy(A.projectionMatrix),Y(z,b,it)};function Y(z,K,$){$===null?z.matrix.copy(K.matrixWorld):(z.matrix.copy($.matrixWorld),z.matrix.invert(),z.matrix.multiply(K.matrixWorld)),z.matrix.decompose(z.position,z.quaternion,z.scale),z.updateMatrixWorld(!0),z.projectionMatrix.copy(K.projectionMatrix),z.projectionMatrixInverse.copy(K.projectionMatrixInverse),z.isPerspectiveCamera&&(z.fov=or*2*Math.atan(1/z.projectionMatrix.elements[5]),z.zoom=1)}this.getCamera=function(){return b},this.getFoveation=function(){if(!(u===null&&f===null))return l},this.setFoveation=function(z){l=z,u!==null&&(u.fixedFoveation=z),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=z)},this.hasDepthSensing=function(){return v.texture!==null},this.getDepthSensingMesh=function(){return v.getMesh(b)};let ot=null;function lt(z,K){if(h=K.getViewerPose(c||a),g=K,h!==null){const $=h.views;f!==null&&(t.setRenderTargetFramebuffer(_,f.framebuffer),t.setRenderTarget(_));let it=!1;$.length!==b.cameras.length&&(b.cameras.length=0,it=!0);for(let xt=0;xt<$.length;xt++){const Nt=$[xt];let Tt=null;if(f!==null)Tt=f.getViewport(Nt);else{const k=d.getViewSubImage(u,Nt);Tt=k.viewport,xt===0&&(t.setRenderTargetTextures(_,k.colorTexture,u.ignoreDepthValues?void 0:k.depthStencilTexture),t.setRenderTarget(_))}let ft=y[xt];ft===void 0&&(ft=new kn,ft.layers.enable(xt),ft.viewport=new Ue,y[xt]=ft),ft.matrix.fromArray(Nt.transform.matrix),ft.matrix.decompose(ft.position,ft.quaternion,ft.scale),ft.projectionMatrix.fromArray(Nt.projectionMatrix),ft.projectionMatrixInverse.copy(ft.projectionMatrix).invert(),ft.viewport.set(Tt.x,Tt.y,Tt.width,Tt.height),xt===0&&(b.matrix.copy(ft.matrix),b.matrix.decompose(b.position,b.quaternion,b.scale)),it===!0&&b.cameras.push(ft)}const dt=i.enabledFeatures;if(dt&&dt.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&d){const xt=d.getDepthInformation($[0]);xt&&xt.isValid&&xt.texture&&v.init(t,xt,i.renderState)}}for(let $=0;$<M.length;$++){const it=x[$],dt=M[$];it!==null&&dt!==void 0&&dt.update(it,K,c||a)}ot&&ot(z,K),K.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:K}),g=null}const G=new Vh;G.setAnimationLoop(lt),this.setAnimationLoop=function(z){ot=z},this.dispose=function(){}}}const ki=new tn,wg=new se;function Tg(s,t){function e(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function n(m,p){p.color.getRGB(m.fogColor.value,Fh(s)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function i(m,p,_,M,x){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(m,p):p.isMeshToonMaterial?(r(m,p),d(m,p)):p.isMeshPhongMaterial?(r(m,p),h(m,p)):p.isMeshStandardMaterial?(r(m,p),u(m,p),p.isMeshPhysicalMaterial&&f(m,p,x)):p.isMeshMatcapMaterial?(r(m,p),g(m,p)):p.isMeshDepthMaterial?r(m,p):p.isMeshDistanceMaterial?(r(m,p),v(m,p)):p.isMeshNormalMaterial?r(m,p):p.isLineBasicMaterial?(a(m,p),p.isLineDashedMaterial&&o(m,p)):p.isPointsMaterial?l(m,p,_,M):p.isSpriteMaterial?c(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,e(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===hn&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,e(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===hn&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,e(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,e(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);const _=t.get(p),M=_.envMap,x=_.envMapRotation;M&&(m.envMap.value=M,ki.copy(x),ki.x*=-1,ki.y*=-1,ki.z*=-1,M.isCubeTexture&&M.isRenderTargetTexture===!1&&(ki.y*=-1,ki.z*=-1),m.envMapRotation.value.setFromMatrix4(wg.makeRotationFromEuler(ki)),m.flipEnvMap.value=M.isCubeTexture&&M.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,m.aoMapTransform))}function a(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform))}function o(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function l(m,p,_,M){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*_,m.scale.value=M*.5,p.map&&(m.map.value=p.map,e(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function c(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function h(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function d(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function u(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function f(m,p,_){m.ior.value=p.ior,p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===hn&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=_.texture,m.transmissionSamplerSize.value.set(_.width,_.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,p){p.matcap&&(m.matcap.value=p.matcap)}function v(m,p){const _=t.get(p).light;m.referencePosition.value.setFromMatrixPosition(_.matrixWorld),m.nearDistance.value=_.shadow.camera.near,m.farDistance.value=_.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function Eg(s,t,e,n){let i={},r={},a=[];const o=s.getParameter(s.MAX_UNIFORM_BUFFER_BINDINGS);function l(_,M){const x=M.program;n.uniformBlockBinding(_,x)}function c(_,M){let x=i[_.id];x===void 0&&(g(_),x=h(_),i[_.id]=x,_.addEventListener("dispose",m));const P=M.program;n.updateUBOMapping(_,P);const w=t.render.frame;r[_.id]!==w&&(u(_),r[_.id]=w)}function h(_){const M=d();_.__bindingPointIndex=M;const x=s.createBuffer(),P=_.__size,w=_.usage;return s.bindBuffer(s.UNIFORM_BUFFER,x),s.bufferData(s.UNIFORM_BUFFER,P,w),s.bindBuffer(s.UNIFORM_BUFFER,null),s.bindBufferBase(s.UNIFORM_BUFFER,M,x),x}function d(){for(let _=0;_<o;_++)if(a.indexOf(_)===-1)return a.push(_),_;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function u(_){const M=i[_.id],x=_.uniforms,P=_.__cache;s.bindBuffer(s.UNIFORM_BUFFER,M);for(let w=0,A=x.length;w<A;w++){const R=Array.isArray(x[w])?x[w]:[x[w]];for(let y=0,b=R.length;y<b;y++){const C=R[y];if(f(C,w,y,P)===!0){const B=C.__offset,H=Array.isArray(C.value)?C.value:[C.value];let U=0;for(let I=0;I<H.length;I++){const F=H[I],O=v(F);typeof F=="number"||typeof F=="boolean"?(C.__data[0]=F,s.bufferSubData(s.UNIFORM_BUFFER,B+U,C.__data)):F.isMatrix3?(C.__data[0]=F.elements[0],C.__data[1]=F.elements[1],C.__data[2]=F.elements[2],C.__data[3]=0,C.__data[4]=F.elements[3],C.__data[5]=F.elements[4],C.__data[6]=F.elements[5],C.__data[7]=0,C.__data[8]=F.elements[6],C.__data[9]=F.elements[7],C.__data[10]=F.elements[8],C.__data[11]=0):(F.toArray(C.__data,U),U+=O.storage/Float32Array.BYTES_PER_ELEMENT)}s.bufferSubData(s.UNIFORM_BUFFER,B,C.__data)}}}s.bindBuffer(s.UNIFORM_BUFFER,null)}function f(_,M,x,P){const w=_.value,A=M+"_"+x;if(P[A]===void 0)return typeof w=="number"||typeof w=="boolean"?P[A]=w:P[A]=w.clone(),!0;{const R=P[A];if(typeof w=="number"||typeof w=="boolean"){if(R!==w)return P[A]=w,!0}else if(R.equals(w)===!1)return R.copy(w),!0}return!1}function g(_){const M=_.uniforms;let x=0;const P=16;for(let A=0,R=M.length;A<R;A++){const y=Array.isArray(M[A])?M[A]:[M[A]];for(let b=0,C=y.length;b<C;b++){const B=y[b],H=Array.isArray(B.value)?B.value:[B.value];for(let U=0,I=H.length;U<I;U++){const F=H[U],O=v(F),N=x%P,Q=N%O.boundary,Y=N+Q;x+=Q,Y!==0&&P-Y<O.storage&&(x+=P-Y),B.__data=new Float32Array(O.storage/Float32Array.BYTES_PER_ELEMENT),B.__offset=x,x+=O.storage}}}const w=x%P;return w>0&&(x+=P-w),_.__size=x,_.__cache={},this}function v(_){const M={boundary:0,storage:0};return typeof _=="number"||typeof _=="boolean"?(M.boundary=4,M.storage=4):_.isVector2?(M.boundary=8,M.storage=8):_.isVector3||_.isColor?(M.boundary=16,M.storage=12):_.isVector4?(M.boundary=16,M.storage=16):_.isMatrix3?(M.boundary=48,M.storage=48):_.isMatrix4?(M.boundary=64,M.storage=64):_.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",_),M}function m(_){const M=_.target;M.removeEventListener("dispose",m);const x=a.indexOf(M.__bindingPointIndex);a.splice(x,1),s.deleteBuffer(i[M.id]),delete i[M.id],delete r[M.id]}function p(){for(const _ in i)s.deleteBuffer(i[_]);a=[],i={},r={}}return{bind:l,update:c,dispose:p}}class Ag{constructor(t={}){const{canvas:e=nu(),context:n=null,depth:i=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1,reverseDepthBuffer:u=!1}=t;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=n.getContextAttributes().alpha}else f=a;const g=new Uint32Array(4),v=new Int32Array(4);let m=null,p=null;const _=[],M=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Dn,this.toneMapping=Si,this.toneMappingExposure=1;const x=this;let P=!1,w=0,A=0,R=null,y=-1,b=null;const C=new Ue,B=new Ue;let H=null;const U=new Et(0);let I=0,F=e.width,O=e.height,N=1,Q=null,Y=null;const ot=new Ue(0,0,F,O),lt=new Ue(0,0,F,O);let G=!1;const z=new yl;let K=!1,$=!1;this.transmissionResolutionScale=1;const it=new se,dt=new se,wt=new D,xt=new Ue,Nt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Tt=!1;function ft(){return R===null?N:1}let k=n;function Vt(T,X){return e.getContext(T,X)}try{const T={alpha:!0,depth:i,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${ol}`),e.addEventListener("webglcontextlost",J,!1),e.addEventListener("webglcontextrestored",vt,!1),e.addEventListener("webglcontextcreationerror",pt,!1),k===null){const X="webgl2";if(k=Vt(X,T),k===null)throw Vt(X)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(T){throw console.error("THREE.WebGLRenderer: "+T.message),T}let Pt,Ot,Ft,ie,et,E,S,W,Z,rt,j,ut,ct,mt,Lt,ht,Mt,It,Dt,bt,Gt,Bt,ne,V;function yt(){Pt=new N0(k),Pt.init(),Bt=new xg(k,Pt),Ot=new P0(k,Pt,t,Bt),Ft=new vg(k,Pt),Ot.reverseDepthBuffer&&u&&Ft.buffers.depth.setReversed(!0),ie=new z0(k),et=new sg,E=new _g(k,Pt,Ft,et,Ot,Bt,ie),S=new D0(x),W=new F0(x),Z=new Xu(k),ne=new C0(k,Z),rt=new B0(k,Z,ie,ne),j=new V0(k,rt,Z,ie),Dt=new H0(k,Ot,E),ht=new L0(et),ut=new ig(x,S,W,Pt,Ot,ne,ht),ct=new Tg(x,et),mt=new ag,Lt=new ug(Pt),It=new A0(x,S,W,Ft,j,f,l),Mt=new mg(x,j,Ot),V=new Eg(k,ie,Ot,Ft),bt=new R0(k,Pt,ie),Gt=new O0(k,Pt,ie),ie.programs=ut.programs,x.capabilities=Ot,x.extensions=Pt,x.properties=et,x.renderLists=mt,x.shadowMap=Mt,x.state=Ft,x.info=ie}yt();const st=new Sg(x,k);this.xr=st,this.getContext=function(){return k},this.getContextAttributes=function(){return k.getContextAttributes()},this.forceContextLoss=function(){const T=Pt.get("WEBGL_lose_context");T&&T.loseContext()},this.forceContextRestore=function(){const T=Pt.get("WEBGL_lose_context");T&&T.restoreContext()},this.getPixelRatio=function(){return N},this.setPixelRatio=function(T){T!==void 0&&(N=T,this.setSize(F,O,!1))},this.getSize=function(T){return T.set(F,O)},this.setSize=function(T,X,tt=!0){if(st.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}F=T,O=X,e.width=Math.floor(T*N),e.height=Math.floor(X*N),tt===!0&&(e.style.width=T+"px",e.style.height=X+"px"),this.setViewport(0,0,T,X)},this.getDrawingBufferSize=function(T){return T.set(F*N,O*N).floor()},this.setDrawingBufferSize=function(T,X,tt){F=T,O=X,N=tt,e.width=Math.floor(T*tt),e.height=Math.floor(X*tt),this.setViewport(0,0,T,X)},this.getCurrentViewport=function(T){return T.copy(C)},this.getViewport=function(T){return T.copy(ot)},this.setViewport=function(T,X,tt,nt){T.isVector4?ot.set(T.x,T.y,T.z,T.w):ot.set(T,X,tt,nt),Ft.viewport(C.copy(ot).multiplyScalar(N).round())},this.getScissor=function(T){return T.copy(lt)},this.setScissor=function(T,X,tt,nt){T.isVector4?lt.set(T.x,T.y,T.z,T.w):lt.set(T,X,tt,nt),Ft.scissor(B.copy(lt).multiplyScalar(N).round())},this.getScissorTest=function(){return G},this.setScissorTest=function(T){Ft.setScissorTest(G=T)},this.setOpaqueSort=function(T){Q=T},this.setTransparentSort=function(T){Y=T},this.getClearColor=function(T){return T.copy(It.getClearColor())},this.setClearColor=function(){It.setClearColor(...arguments)},this.getClearAlpha=function(){return It.getClearAlpha()},this.setClearAlpha=function(){It.setClearAlpha(...arguments)},this.clear=function(T=!0,X=!0,tt=!0){let nt=0;if(T){let q=!1;if(R!==null){const gt=R.texture.format;q=gt===ml||gt===pl||gt===fl}if(q){const gt=R.texture.type,Ct=gt===ci||gt===ts||gt===ar||gt===Us||gt===hl||gt===dl,kt=It.getClearColor(),Ut=It.getClearAlpha(),qt=kt.r,Zt=kt.g,zt=kt.b;Ct?(g[0]=qt,g[1]=Zt,g[2]=zt,g[3]=Ut,k.clearBufferuiv(k.COLOR,0,g)):(v[0]=qt,v[1]=Zt,v[2]=zt,v[3]=Ut,k.clearBufferiv(k.COLOR,0,v))}else nt|=k.COLOR_BUFFER_BIT}X&&(nt|=k.DEPTH_BUFFER_BIT),tt&&(nt|=k.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),k.clear(nt)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",J,!1),e.removeEventListener("webglcontextrestored",vt,!1),e.removeEventListener("webglcontextcreationerror",pt,!1),It.dispose(),mt.dispose(),Lt.dispose(),et.dispose(),S.dispose(),W.dispose(),j.dispose(),ne.dispose(),V.dispose(),ut.dispose(),st.dispose(),st.removeEventListener("sessionstart",Ti),st.removeEventListener("sessionend",fn),rn.stop()};function J(T){T.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),P=!0}function vt(){console.log("THREE.WebGLRenderer: Context Restored."),P=!1;const T=ie.autoReset,X=Mt.enabled,tt=Mt.autoUpdate,nt=Mt.needsUpdate,q=Mt.type;yt(),ie.autoReset=T,Mt.enabled=X,Mt.autoUpdate=tt,Mt.needsUpdate=nt,Mt.type=q}function pt(T){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",T.statusMessage)}function Rt(T){const X=T.target;X.removeEventListener("dispose",Rt),Xt(X)}function Xt(T){Pe(T),et.remove(T)}function Pe(T){const X=et.get(T).programs;X!==void 0&&(X.forEach(function(tt){ut.releaseProgram(tt)}),T.isShaderMaterial&&ut.releaseShaderCache(T))}this.renderBufferDirect=function(T,X,tt,nt,q,gt){X===null&&(X=Nt);const Ct=q.isMesh&&q.matrixWorld.determinant()<0,kt=Qt(T,X,tt,nt,q);Ft.setMaterial(nt,Ct);let Ut=tt.index,qt=1;if(nt.wireframe===!0){if(Ut=rt.getWireframeAttribute(tt),Ut===void 0)return;qt=2}const Zt=tt.drawRange,zt=tt.attributes.position;let he=Zt.start*qt,ve=(Zt.start+Zt.count)*qt;gt!==null&&(he=Math.max(he,gt.start*qt),ve=Math.min(ve,(gt.start+gt.count)*qt)),Ut!==null?(he=Math.max(he,0),ve=Math.min(ve,Ut.count)):zt!=null&&(he=Math.max(he,0),ve=Math.min(ve,zt.count));const Oe=ve-he;if(Oe<0||Oe===1/0)return;ne.setup(q,nt,kt,tt,Ut);let De,fe=bt;if(Ut!==null&&(De=Z.get(Ut),fe=Gt,fe.setIndex(De)),q.isMesh)nt.wireframe===!0?(Ft.setLineWidth(nt.wireframeLinewidth*ft()),fe.setMode(k.LINES)):fe.setMode(k.TRIANGLES);else if(q.isLine){let Ht=nt.linewidth;Ht===void 0&&(Ht=1),Ft.setLineWidth(Ht*ft()),q.isLineSegments?fe.setMode(k.LINES):q.isLineLoop?fe.setMode(k.LINE_LOOP):fe.setMode(k.LINE_STRIP)}else q.isPoints?fe.setMode(k.POINTS):q.isSprite&&fe.setMode(k.TRIANGLES);if(q.isBatchedMesh)if(q._multiDrawInstances!==null)Vi("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),fe.renderMultiDrawInstances(q._multiDrawStarts,q._multiDrawCounts,q._multiDrawCount,q._multiDrawInstances);else if(Pt.get("WEBGL_multi_draw"))fe.renderMultiDraw(q._multiDrawStarts,q._multiDrawCounts,q._multiDrawCount);else{const Ht=q._multiDrawStarts,Ke=q._multiDrawCounts,_e=q._multiDrawCount,Un=Ut?Z.get(Ut).bytesPerElement:1,as=et.get(nt).currentProgram.getUniforms();for(let xn=0;xn<_e;xn++)as.setValue(k,"_gl_DrawID",xn),fe.render(Ht[xn]/Un,Ke[xn])}else if(q.isInstancedMesh)fe.renderInstances(he,Oe,q.count);else if(tt.isInstancedBufferGeometry){const Ht=tt._maxInstanceCount!==void 0?tt._maxInstanceCount:1/0,Ke=Math.min(tt.instanceCount,Ht);fe.renderInstances(he,Oe,Ke)}else fe.render(he,Oe)};function oe(T,X,tt){T.transparent===!0&&T.side===Gn&&T.forceSinglePass===!1?(T.side=hn,T.needsUpdate=!0,rs(T,X,tt),T.side=wi,T.needsUpdate=!0,rs(T,X,tt),T.side=Gn):rs(T,X,tt)}this.compile=function(T,X,tt=null){tt===null&&(tt=T),p=Lt.get(tt),p.init(X),M.push(p),tt.traverseVisible(function(q){q.isLight&&q.layers.test(X.layers)&&(p.pushLight(q),q.castShadow&&p.pushShadow(q))}),T!==tt&&T.traverseVisible(function(q){q.isLight&&q.layers.test(X.layers)&&(p.pushLight(q),q.castShadow&&p.pushShadow(q))}),p.setupLights();const nt=new Set;return T.traverse(function(q){if(!(q.isMesh||q.isPoints||q.isLine||q.isSprite))return;const gt=q.material;if(gt)if(Array.isArray(gt))for(let Ct=0;Ct<gt.length;Ct++){const kt=gt[Ct];oe(kt,tt,q),nt.add(kt)}else oe(gt,tt,q),nt.add(gt)}),p=M.pop(),nt},this.compileAsync=function(T,X,tt=null){const nt=this.compile(T,X,tt);return new Promise(q=>{function gt(){if(nt.forEach(function(Ct){et.get(Ct).currentProgram.isReady()&&nt.delete(Ct)}),nt.size===0){q(T);return}setTimeout(gt,10)}Pt.get("KHR_parallel_shader_compile")!==null?gt():setTimeout(gt,10)})};let Ye=null;function un(T){Ye&&Ye(T)}function Ti(){rn.stop()}function fn(){rn.start()}const rn=new Vh;rn.setAnimationLoop(un),typeof self<"u"&&rn.setContext(self),this.setAnimationLoop=function(T){Ye=T,st.setAnimationLoop(T),T===null?rn.stop():rn.start()},st.addEventListener("sessionstart",Ti),st.addEventListener("sessionend",fn),this.render=function(T,X){if(X!==void 0&&X.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(P===!0)return;if(T.matrixWorldAutoUpdate===!0&&T.updateMatrixWorld(),X.parent===null&&X.matrixWorldAutoUpdate===!0&&X.updateMatrixWorld(),st.enabled===!0&&st.isPresenting===!0&&(st.cameraAutoUpdate===!0&&st.updateCamera(X),X=st.getCamera()),T.isScene===!0&&T.onBeforeRender(x,T,X,R),p=Lt.get(T,M.length),p.init(X),M.push(p),dt.multiplyMatrices(X.projectionMatrix,X.matrixWorldInverse),z.setFromProjectionMatrix(dt),$=this.localClippingEnabled,K=ht.init(this.clippingPlanes,$),m=mt.get(T,_.length),m.init(),_.push(m),st.enabled===!0&&st.isPresenting===!0){const gt=x.xr.getDepthSensingMesh();gt!==null&&Jn(gt,X,-1/0,x.sortObjects)}Jn(T,X,0,x.sortObjects),m.finish(),x.sortObjects===!0&&m.sort(Q,Y),Tt=st.enabled===!1||st.isPresenting===!1||st.hasDepthSensing()===!1,Tt&&It.addToRenderList(m,T),this.info.render.frame++,K===!0&&ht.beginShadows();const tt=p.state.shadowsArray;Mt.render(tt,T,X),K===!0&&ht.endShadows(),this.info.autoReset===!0&&this.info.reset();const nt=m.opaque,q=m.transmissive;if(p.setupLights(),X.isArrayCamera){const gt=X.cameras;if(q.length>0)for(let Ct=0,kt=gt.length;Ct<kt;Ct++){const Ut=gt[Ct];ss(nt,q,T,Ut)}Tt&&It.render(T);for(let Ct=0,kt=gt.length;Ct<kt;Ct++){const Ut=gt[Ct];qs(m,T,Ut,Ut.viewport)}}else q.length>0&&ss(nt,q,T,X),Tt&&It.render(T),qs(m,T,X);R!==null&&A===0&&(E.updateMultisampleRenderTarget(R),E.updateRenderTargetMipmap(R)),T.isScene===!0&&T.onAfterRender(x,T,X),ne.resetDefaultState(),y=-1,b=null,M.pop(),M.length>0?(p=M[M.length-1],K===!0&&ht.setGlobalState(x.clippingPlanes,p.state.camera)):p=null,_.pop(),_.length>0?m=_[_.length-1]:m=null};function Jn(T,X,tt,nt){if(T.visible===!1)return;if(T.layers.test(X.layers)){if(T.isGroup)tt=T.renderOrder;else if(T.isLOD)T.autoUpdate===!0&&T.update(X);else if(T.isLight)p.pushLight(T),T.castShadow&&p.pushShadow(T);else if(T.isSprite){if(!T.frustumCulled||z.intersectsSprite(T)){nt&&xt.setFromMatrixPosition(T.matrixWorld).applyMatrix4(dt);const Ct=j.update(T),kt=T.material;kt.visible&&m.push(T,Ct,kt,tt,xt.z,null)}}else if((T.isMesh||T.isLine||T.isPoints)&&(!T.frustumCulled||z.intersectsObject(T))){const Ct=j.update(T),kt=T.material;if(nt&&(T.boundingSphere!==void 0?(T.boundingSphere===null&&T.computeBoundingSphere(),xt.copy(T.boundingSphere.center)):(Ct.boundingSphere===null&&Ct.computeBoundingSphere(),xt.copy(Ct.boundingSphere.center)),xt.applyMatrix4(T.matrixWorld).applyMatrix4(dt)),Array.isArray(kt)){const Ut=Ct.groups;for(let qt=0,Zt=Ut.length;qt<Zt;qt++){const zt=Ut[qt],he=kt[zt.materialIndex];he&&he.visible&&m.push(T,Ct,he,tt,xt.z,zt)}}else kt.visible&&m.push(T,Ct,kt,tt,xt.z,null)}}const gt=T.children;for(let Ct=0,kt=gt.length;Ct<kt;Ct++)Jn(gt[Ct],X,tt,nt)}function qs(T,X,tt,nt){const q=T.opaque,gt=T.transmissive,Ct=T.transparent;p.setupLightsView(tt),K===!0&&ht.setGlobalState(x.clippingPlanes,tt),nt&&Ft.viewport(C.copy(nt)),q.length>0&&Ei(q,X,tt),gt.length>0&&Ei(gt,X,tt),Ct.length>0&&Ei(Ct,X,tt),Ft.buffers.depth.setTest(!0),Ft.buffers.depth.setMask(!0),Ft.buffers.color.setMask(!0),Ft.setPolygonOffset(!1)}function ss(T,X,tt,nt){if((tt.isScene===!0?tt.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[nt.id]===void 0&&(p.state.transmissionRenderTarget[nt.id]=new In(1,1,{generateMipmaps:!0,type:Pt.has("EXT_color_buffer_half_float")||Pt.has("EXT_color_buffer_float")?jn:ci,minFilter:Ji,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:de.workingColorSpace}));const gt=p.state.transmissionRenderTarget[nt.id],Ct=nt.viewport||C;gt.setSize(Ct.z*x.transmissionResolutionScale,Ct.w*x.transmissionResolutionScale);const kt=x.getRenderTarget();x.setRenderTarget(gt),x.getClearColor(U),I=x.getClearAlpha(),I<1&&x.setClearColor(16777215,.5),x.clear(),Tt&&It.render(tt);const Ut=x.toneMapping;x.toneMapping=Si;const qt=nt.viewport;if(nt.viewport!==void 0&&(nt.viewport=void 0),p.setupLightsView(nt),K===!0&&ht.setGlobalState(x.clippingPlanes,nt),Ei(T,tt,nt),E.updateMultisampleRenderTarget(gt),E.updateRenderTargetMipmap(gt),Pt.has("WEBGL_multisampled_render_to_texture")===!1){let Zt=!1;for(let zt=0,he=X.length;zt<he;zt++){const ve=X[zt],Oe=ve.object,De=ve.geometry,fe=ve.material,Ht=ve.group;if(fe.side===Gn&&Oe.layers.test(nt.layers)){const Ke=fe.side;fe.side=hn,fe.needsUpdate=!0,dr(Oe,tt,nt,De,fe,Ht),fe.side=Ke,fe.needsUpdate=!0,Zt=!0}}Zt===!0&&(E.updateMultisampleRenderTarget(gt),E.updateRenderTargetMipmap(gt))}x.setRenderTarget(kt),x.setClearColor(U,I),qt!==void 0&&(nt.viewport=qt),x.toneMapping=Ut}function Ei(T,X,tt){const nt=X.isScene===!0?X.overrideMaterial:null;for(let q=0,gt=T.length;q<gt;q++){const Ct=T[q],kt=Ct.object,Ut=Ct.geometry,qt=nt===null?Ct.material:nt,Zt=Ct.group;kt.layers.test(tt.layers)&&dr(kt,X,tt,Ut,qt,Zt)}}function dr(T,X,tt,nt,q,gt){T.onBeforeRender(x,X,tt,nt,q,gt),T.modelViewMatrix.multiplyMatrices(tt.matrixWorldInverse,T.matrixWorld),T.normalMatrix.getNormalMatrix(T.modelViewMatrix),q.onBeforeRender(x,X,tt,nt,T,gt),q.transparent===!0&&q.side===Gn&&q.forceSinglePass===!1?(q.side=hn,q.needsUpdate=!0,x.renderBufferDirect(tt,X,nt,q,T,gt),q.side=wi,q.needsUpdate=!0,x.renderBufferDirect(tt,X,nt,q,T,gt),q.side=Gn):x.renderBufferDirect(tt,X,nt,q,T,gt),T.onAfterRender(x,X,tt,nt,q,gt)}function rs(T,X,tt){X.isScene!==!0&&(X=Nt);const nt=et.get(T),q=p.state.lights,gt=p.state.shadowsArray,Ct=q.state.version,kt=ut.getParameters(T,q.state,gt,X,tt),Ut=ut.getProgramCacheKey(kt);let qt=nt.programs;nt.environment=T.isMeshStandardMaterial?X.environment:null,nt.fog=X.fog,nt.envMap=(T.isMeshStandardMaterial?W:S).get(T.envMap||nt.environment),nt.envMapRotation=nt.environment!==null&&T.envMap===null?X.environmentRotation:T.envMapRotation,qt===void 0&&(T.addEventListener("dispose",Rt),qt=new Map,nt.programs=qt);let Zt=qt.get(Ut);if(Zt!==void 0){if(nt.currentProgram===Zt&&nt.lightsStateVersion===Ct)return ue(T,kt),Zt}else kt.uniforms=ut.getUniforms(T),T.onBeforeCompile(kt,x),Zt=ut.acquireProgram(kt,Ut),qt.set(Ut,Zt),nt.uniforms=kt.uniforms;const zt=nt.uniforms;return(!T.isShaderMaterial&&!T.isRawShaderMaterial||T.clipping===!0)&&(zt.clippingPlanes=ht.uniform),ue(T,kt),nt.needsLights=Me(T),nt.lightsStateVersion=Ct,nt.needsLights&&(zt.ambientLightColor.value=q.state.ambient,zt.lightProbe.value=q.state.probe,zt.directionalLights.value=q.state.directional,zt.directionalLightShadows.value=q.state.directionalShadow,zt.spotLights.value=q.state.spot,zt.spotLightShadows.value=q.state.spotShadow,zt.rectAreaLights.value=q.state.rectArea,zt.ltc_1.value=q.state.rectAreaLTC1,zt.ltc_2.value=q.state.rectAreaLTC2,zt.pointLights.value=q.state.point,zt.pointLightShadows.value=q.state.pointShadow,zt.hemisphereLights.value=q.state.hemi,zt.directionalShadowMap.value=q.state.directionalShadowMap,zt.directionalShadowMatrix.value=q.state.directionalShadowMatrix,zt.spotShadowMap.value=q.state.spotShadowMap,zt.spotLightMatrix.value=q.state.spotLightMatrix,zt.spotLightMap.value=q.state.spotLightMap,zt.pointShadowMap.value=q.state.pointShadowMap,zt.pointShadowMatrix.value=q.state.pointShadowMatrix),nt.currentProgram=Zt,nt.uniformsList=null,Zt}function St(T){if(T.uniformsList===null){const X=T.currentProgram.getUniforms();T.uniformsList=sa.seqWithValue(X.seq,T.uniforms)}return T.uniformsList}function ue(T,X){const tt=et.get(T);tt.outputColorSpace=X.outputColorSpace,tt.batching=X.batching,tt.batchingColor=X.batchingColor,tt.instancing=X.instancing,tt.instancingColor=X.instancingColor,tt.instancingMorph=X.instancingMorph,tt.skinning=X.skinning,tt.morphTargets=X.morphTargets,tt.morphNormals=X.morphNormals,tt.morphColors=X.morphColors,tt.morphTargetsCount=X.morphTargetsCount,tt.numClippingPlanes=X.numClippingPlanes,tt.numIntersection=X.numClipIntersection,tt.vertexAlphas=X.vertexAlphas,tt.vertexTangents=X.vertexTangents,tt.toneMapping=X.toneMapping}function Qt(T,X,tt,nt,q){X.isScene!==!0&&(X=Nt),E.resetTextureUnits();const gt=X.fog,Ct=nt.isMeshStandardMaterial?X.environment:null,kt=R===null?x.outputColorSpace:R.isXRRenderTarget===!0?R.texture.colorSpace:Ns,Ut=(nt.isMeshStandardMaterial?W:S).get(nt.envMap||Ct),qt=nt.vertexColors===!0&&!!tt.attributes.color&&tt.attributes.color.itemSize===4,Zt=!!tt.attributes.tangent&&(!!nt.normalMap||nt.anisotropy>0),zt=!!tt.morphAttributes.position,he=!!tt.morphAttributes.normal,ve=!!tt.morphAttributes.color;let Oe=Si;nt.toneMapped&&(R===null||R.isXRRenderTarget===!0)&&(Oe=x.toneMapping);const De=tt.morphAttributes.position||tt.morphAttributes.normal||tt.morphAttributes.color,fe=De!==void 0?De.length:0,Ht=et.get(nt),Ke=p.state.lights;if(K===!0&&($===!0||T!==b)){const an=T===b&&nt.id===y;ht.setState(nt,T,an)}let _e=!1;nt.version===Ht.__version?(Ht.needsLights&&Ht.lightsStateVersion!==Ke.state.version||Ht.outputColorSpace!==kt||q.isBatchedMesh&&Ht.batching===!1||!q.isBatchedMesh&&Ht.batching===!0||q.isBatchedMesh&&Ht.batchingColor===!0&&q.colorTexture===null||q.isBatchedMesh&&Ht.batchingColor===!1&&q.colorTexture!==null||q.isInstancedMesh&&Ht.instancing===!1||!q.isInstancedMesh&&Ht.instancing===!0||q.isSkinnedMesh&&Ht.skinning===!1||!q.isSkinnedMesh&&Ht.skinning===!0||q.isInstancedMesh&&Ht.instancingColor===!0&&q.instanceColor===null||q.isInstancedMesh&&Ht.instancingColor===!1&&q.instanceColor!==null||q.isInstancedMesh&&Ht.instancingMorph===!0&&q.morphTexture===null||q.isInstancedMesh&&Ht.instancingMorph===!1&&q.morphTexture!==null||Ht.envMap!==Ut||nt.fog===!0&&Ht.fog!==gt||Ht.numClippingPlanes!==void 0&&(Ht.numClippingPlanes!==ht.numPlanes||Ht.numIntersection!==ht.numIntersection)||Ht.vertexAlphas!==qt||Ht.vertexTangents!==Zt||Ht.morphTargets!==zt||Ht.morphNormals!==he||Ht.morphColors!==ve||Ht.toneMapping!==Oe||Ht.morphTargetsCount!==fe)&&(_e=!0):(_e=!0,Ht.__version=nt.version);let Un=Ht.currentProgram;_e===!0&&(Un=rs(nt,X,q));let as=!1,xn=!1,$s=!1;const we=Un.getUniforms(),Tn=Ht.uniforms;if(Ft.useProgram(Un.program)&&(as=!0,xn=!0,$s=!0),nt.id!==y&&(y=nt.id,xn=!0),as||b!==T){Ft.buffers.depth.getReversed()?(it.copy(T.projectionMatrix),su(it),ru(it),we.setValue(k,"projectionMatrix",it)):we.setValue(k,"projectionMatrix",T.projectionMatrix),we.setValue(k,"viewMatrix",T.matrixWorldInverse);const pn=we.map.cameraPosition;pn!==void 0&&pn.setValue(k,wt.setFromMatrixPosition(T.matrixWorld)),Ot.logarithmicDepthBuffer&&we.setValue(k,"logDepthBufFC",2/(Math.log(T.far+1)/Math.LN2)),(nt.isMeshPhongMaterial||nt.isMeshToonMaterial||nt.isMeshLambertMaterial||nt.isMeshBasicMaterial||nt.isMeshStandardMaterial||nt.isShaderMaterial)&&we.setValue(k,"isOrthographic",T.isOrthographicCamera===!0),b!==T&&(b=T,xn=!0,$s=!0)}if(q.isSkinnedMesh){we.setOptional(k,q,"bindMatrix"),we.setOptional(k,q,"bindMatrixInverse");const an=q.skeleton;an&&(an.boneTexture===null&&an.computeBoneTexture(),we.setValue(k,"boneTexture",an.boneTexture,E))}q.isBatchedMesh&&(we.setOptional(k,q,"batchingTexture"),we.setValue(k,"batchingTexture",q._matricesTexture,E),we.setOptional(k,q,"batchingIdTexture"),we.setValue(k,"batchingIdTexture",q._indirectTexture,E),we.setOptional(k,q,"batchingColorTexture"),q._colorsTexture!==null&&we.setValue(k,"batchingColorTexture",q._colorsTexture,E));const En=tt.morphAttributes;if((En.position!==void 0||En.normal!==void 0||En.color!==void 0)&&Dt.update(q,tt,Un),(xn||Ht.receiveShadow!==q.receiveShadow)&&(Ht.receiveShadow=q.receiveShadow,we.setValue(k,"receiveShadow",q.receiveShadow)),nt.isMeshGouraudMaterial&&nt.envMap!==null&&(Tn.envMap.value=Ut,Tn.flipEnvMap.value=Ut.isCubeTexture&&Ut.isRenderTargetTexture===!1?-1:1),nt.isMeshStandardMaterial&&nt.envMap===null&&X.environment!==null&&(Tn.envMapIntensity.value=X.environmentIntensity),xn&&(we.setValue(k,"toneMappingExposure",x.toneMappingExposure),Ht.needsLights&&te(Tn,$s),gt&&nt.fog===!0&&ct.refreshFogUniforms(Tn,gt),ct.refreshMaterialUniforms(Tn,nt,N,O,p.state.transmissionRenderTarget[T.id]),sa.upload(k,St(Ht),Tn,E)),nt.isShaderMaterial&&nt.uniformsNeedUpdate===!0&&(sa.upload(k,St(Ht),Tn,E),nt.uniformsNeedUpdate=!1),nt.isSpriteMaterial&&we.setValue(k,"center",q.center),we.setValue(k,"modelViewMatrix",q.modelViewMatrix),we.setValue(k,"normalMatrix",q.normalMatrix),we.setValue(k,"modelMatrix",q.matrixWorld),nt.isShaderMaterial||nt.isRawShaderMaterial){const an=nt.uniformsGroups;for(let pn=0,ya=an.length;pn<ya;pn++){const Ai=an[pn];V.update(Ai,Un),V.bind(Ai,Un)}}return Un}function te(T,X){T.ambientLightColor.needsUpdate=X,T.lightProbe.needsUpdate=X,T.directionalLights.needsUpdate=X,T.directionalLightShadows.needsUpdate=X,T.pointLights.needsUpdate=X,T.pointLightShadows.needsUpdate=X,T.spotLights.needsUpdate=X,T.spotLightShadows.needsUpdate=X,T.rectAreaLights.needsUpdate=X,T.hemisphereLights.needsUpdate=X}function Me(T){return T.isMeshLambertMaterial||T.isMeshToonMaterial||T.isMeshPhongMaterial||T.isMeshStandardMaterial||T.isShadowMaterial||T.isShaderMaterial&&T.lights===!0}this.getActiveCubeFace=function(){return w},this.getActiveMipmapLevel=function(){return A},this.getRenderTarget=function(){return R},this.setRenderTargetTextures=function(T,X,tt){et.get(T.texture).__webglTexture=X,et.get(T.depthTexture).__webglTexture=tt;const nt=et.get(T);nt.__hasExternalTextures=!0,nt.__autoAllocateDepthBuffer=tt===void 0,nt.__autoAllocateDepthBuffer||Pt.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),nt.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(T,X){const tt=et.get(T);tt.__webglFramebuffer=X,tt.__useDefaultFramebuffer=X===void 0};const Le=k.createFramebuffer();this.setRenderTarget=function(T,X=0,tt=0){R=T,w=X,A=tt;let nt=!0,q=null,gt=!1,Ct=!1;if(T){const Ut=et.get(T);if(Ut.__useDefaultFramebuffer!==void 0)Ft.bindFramebuffer(k.FRAMEBUFFER,null),nt=!1;else if(Ut.__webglFramebuffer===void 0)E.setupRenderTarget(T);else if(Ut.__hasExternalTextures)E.rebindTextures(T,et.get(T.texture).__webglTexture,et.get(T.depthTexture).__webglTexture);else if(T.depthBuffer){const zt=T.depthTexture;if(Ut.__boundDepthTexture!==zt){if(zt!==null&&et.has(zt)&&(T.width!==zt.image.width||T.height!==zt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");E.setupDepthRenderbuffer(T)}}const qt=T.texture;(qt.isData3DTexture||qt.isDataArrayTexture||qt.isCompressedArrayTexture)&&(Ct=!0);const Zt=et.get(T).__webglFramebuffer;T.isWebGLCubeRenderTarget?(Array.isArray(Zt[X])?q=Zt[X][tt]:q=Zt[X],gt=!0):T.samples>0&&E.useMultisampledRTT(T)===!1?q=et.get(T).__webglMultisampledFramebuffer:Array.isArray(Zt)?q=Zt[tt]:q=Zt,C.copy(T.viewport),B.copy(T.scissor),H=T.scissorTest}else C.copy(ot).multiplyScalar(N).floor(),B.copy(lt).multiplyScalar(N).floor(),H=G;if(tt!==0&&(q=Le),Ft.bindFramebuffer(k.FRAMEBUFFER,q)&&nt&&Ft.drawBuffers(T,q),Ft.viewport(C),Ft.scissor(B),Ft.setScissorTest(H),gt){const Ut=et.get(T.texture);k.framebufferTexture2D(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_CUBE_MAP_POSITIVE_X+X,Ut.__webglTexture,tt)}else if(Ct){const Ut=et.get(T.texture),qt=X;k.framebufferTextureLayer(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,Ut.__webglTexture,tt,qt)}else if(T!==null&&tt!==0){const Ut=et.get(T.texture);k.framebufferTexture2D(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,Ut.__webglTexture,tt)}y=-1},this.readRenderTargetPixels=function(T,X,tt,nt,q,gt,Ct){if(!(T&&T.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let kt=et.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&Ct!==void 0&&(kt=kt[Ct]),kt){Ft.bindFramebuffer(k.FRAMEBUFFER,kt);try{const Ut=T.texture,qt=Ut.format,Zt=Ut.type;if(!Ot.textureFormatReadable(qt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Ot.textureTypeReadable(Zt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}X>=0&&X<=T.width-nt&&tt>=0&&tt<=T.height-q&&k.readPixels(X,tt,nt,q,Bt.convert(qt),Bt.convert(Zt),gt)}finally{const Ut=R!==null?et.get(R).__webglFramebuffer:null;Ft.bindFramebuffer(k.FRAMEBUFFER,Ut)}}},this.readRenderTargetPixelsAsync=async function(T,X,tt,nt,q,gt,Ct){if(!(T&&T.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let kt=et.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&Ct!==void 0&&(kt=kt[Ct]),kt){const Ut=T.texture,qt=Ut.format,Zt=Ut.type;if(!Ot.textureFormatReadable(qt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Ot.textureTypeReadable(Zt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(X>=0&&X<=T.width-nt&&tt>=0&&tt<=T.height-q){Ft.bindFramebuffer(k.FRAMEBUFFER,kt);const zt=k.createBuffer();k.bindBuffer(k.PIXEL_PACK_BUFFER,zt),k.bufferData(k.PIXEL_PACK_BUFFER,gt.byteLength,k.STREAM_READ),k.readPixels(X,tt,nt,q,Bt.convert(qt),Bt.convert(Zt),0);const he=R!==null?et.get(R).__webglFramebuffer:null;Ft.bindFramebuffer(k.FRAMEBUFFER,he);const ve=k.fenceSync(k.SYNC_GPU_COMMANDS_COMPLETE,0);return k.flush(),await iu(k,ve,4),k.bindBuffer(k.PIXEL_PACK_BUFFER,zt),k.getBufferSubData(k.PIXEL_PACK_BUFFER,0,gt),k.deleteBuffer(zt),k.deleteSync(ve),gt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(T,X=null,tt=0){T.isTexture!==!0&&(Vi("WebGLRenderer: copyFramebufferToTexture function signature has changed."),X=arguments[0]||null,T=arguments[1]);const nt=Math.pow(2,-tt),q=Math.floor(T.image.width*nt),gt=Math.floor(T.image.height*nt),Ct=X!==null?X.x:0,kt=X!==null?X.y:0;E.setTexture2D(T,0),k.copyTexSubImage2D(k.TEXTURE_2D,tt,0,0,Ct,kt,q,gt),Ft.unbindTexture()};const Ze=k.createFramebuffer(),Ge=k.createFramebuffer();this.copyTextureToTexture=function(T,X,tt=null,nt=null,q=0,gt=null){T.isTexture!==!0&&(Vi("WebGLRenderer: copyTextureToTexture function signature has changed."),nt=arguments[0]||null,T=arguments[1],X=arguments[2],gt=arguments[3]||0,tt=null),gt===null&&(q!==0?(Vi("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),gt=q,q=0):gt=0);let Ct,kt,Ut,qt,Zt,zt,he,ve,Oe;const De=T.isCompressedTexture?T.mipmaps[gt]:T.image;if(tt!==null)Ct=tt.max.x-tt.min.x,kt=tt.max.y-tt.min.y,Ut=tt.isBox3?tt.max.z-tt.min.z:1,qt=tt.min.x,Zt=tt.min.y,zt=tt.isBox3?tt.min.z:0;else{const En=Math.pow(2,-q);Ct=Math.floor(De.width*En),kt=Math.floor(De.height*En),T.isDataArrayTexture?Ut=De.depth:T.isData3DTexture?Ut=Math.floor(De.depth*En):Ut=1,qt=0,Zt=0,zt=0}nt!==null?(he=nt.x,ve=nt.y,Oe=nt.z):(he=0,ve=0,Oe=0);const fe=Bt.convert(X.format),Ht=Bt.convert(X.type);let Ke;X.isData3DTexture?(E.setTexture3D(X,0),Ke=k.TEXTURE_3D):X.isDataArrayTexture||X.isCompressedArrayTexture?(E.setTexture2DArray(X,0),Ke=k.TEXTURE_2D_ARRAY):(E.setTexture2D(X,0),Ke=k.TEXTURE_2D),k.pixelStorei(k.UNPACK_FLIP_Y_WEBGL,X.flipY),k.pixelStorei(k.UNPACK_PREMULTIPLY_ALPHA_WEBGL,X.premultiplyAlpha),k.pixelStorei(k.UNPACK_ALIGNMENT,X.unpackAlignment);const _e=k.getParameter(k.UNPACK_ROW_LENGTH),Un=k.getParameter(k.UNPACK_IMAGE_HEIGHT),as=k.getParameter(k.UNPACK_SKIP_PIXELS),xn=k.getParameter(k.UNPACK_SKIP_ROWS),$s=k.getParameter(k.UNPACK_SKIP_IMAGES);k.pixelStorei(k.UNPACK_ROW_LENGTH,De.width),k.pixelStorei(k.UNPACK_IMAGE_HEIGHT,De.height),k.pixelStorei(k.UNPACK_SKIP_PIXELS,qt),k.pixelStorei(k.UNPACK_SKIP_ROWS,Zt),k.pixelStorei(k.UNPACK_SKIP_IMAGES,zt);const we=T.isDataArrayTexture||T.isData3DTexture,Tn=X.isDataArrayTexture||X.isData3DTexture;if(T.isDepthTexture){const En=et.get(T),an=et.get(X),pn=et.get(En.__renderTarget),ya=et.get(an.__renderTarget);Ft.bindFramebuffer(k.READ_FRAMEBUFFER,pn.__webglFramebuffer),Ft.bindFramebuffer(k.DRAW_FRAMEBUFFER,ya.__webglFramebuffer);for(let Ai=0;Ai<Ut;Ai++)we&&(k.framebufferTextureLayer(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,et.get(T).__webglTexture,q,zt+Ai),k.framebufferTextureLayer(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,et.get(X).__webglTexture,gt,Oe+Ai)),k.blitFramebuffer(qt,Zt,Ct,kt,he,ve,Ct,kt,k.DEPTH_BUFFER_BIT,k.NEAREST);Ft.bindFramebuffer(k.READ_FRAMEBUFFER,null),Ft.bindFramebuffer(k.DRAW_FRAMEBUFFER,null)}else if(q!==0||T.isRenderTargetTexture||et.has(T)){const En=et.get(T),an=et.get(X);Ft.bindFramebuffer(k.READ_FRAMEBUFFER,Ze),Ft.bindFramebuffer(k.DRAW_FRAMEBUFFER,Ge);for(let pn=0;pn<Ut;pn++)we?k.framebufferTextureLayer(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,En.__webglTexture,q,zt+pn):k.framebufferTexture2D(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,En.__webglTexture,q),Tn?k.framebufferTextureLayer(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,an.__webglTexture,gt,Oe+pn):k.framebufferTexture2D(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,an.__webglTexture,gt),q!==0?k.blitFramebuffer(qt,Zt,Ct,kt,he,ve,Ct,kt,k.COLOR_BUFFER_BIT,k.NEAREST):Tn?k.copyTexSubImage3D(Ke,gt,he,ve,Oe+pn,qt,Zt,Ct,kt):k.copyTexSubImage2D(Ke,gt,he,ve,qt,Zt,Ct,kt);Ft.bindFramebuffer(k.READ_FRAMEBUFFER,null),Ft.bindFramebuffer(k.DRAW_FRAMEBUFFER,null)}else Tn?T.isDataTexture||T.isData3DTexture?k.texSubImage3D(Ke,gt,he,ve,Oe,Ct,kt,Ut,fe,Ht,De.data):X.isCompressedArrayTexture?k.compressedTexSubImage3D(Ke,gt,he,ve,Oe,Ct,kt,Ut,fe,De.data):k.texSubImage3D(Ke,gt,he,ve,Oe,Ct,kt,Ut,fe,Ht,De):T.isDataTexture?k.texSubImage2D(k.TEXTURE_2D,gt,he,ve,Ct,kt,fe,Ht,De.data):T.isCompressedTexture?k.compressedTexSubImage2D(k.TEXTURE_2D,gt,he,ve,De.width,De.height,fe,De.data):k.texSubImage2D(k.TEXTURE_2D,gt,he,ve,Ct,kt,fe,Ht,De);k.pixelStorei(k.UNPACK_ROW_LENGTH,_e),k.pixelStorei(k.UNPACK_IMAGE_HEIGHT,Un),k.pixelStorei(k.UNPACK_SKIP_PIXELS,as),k.pixelStorei(k.UNPACK_SKIP_ROWS,xn),k.pixelStorei(k.UNPACK_SKIP_IMAGES,$s),gt===0&&X.generateMipmaps&&k.generateMipmap(Ke),Ft.unbindTexture()},this.copyTextureToTexture3D=function(T,X,tt=null,nt=null,q=0){return T.isTexture!==!0&&(Vi("WebGLRenderer: copyTextureToTexture3D function signature has changed."),tt=arguments[0]||null,nt=arguments[1]||null,T=arguments[2],X=arguments[3],q=arguments[4]||0),Vi('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(T,X,tt,nt,q)},this.initRenderTarget=function(T){et.get(T).__webglFramebuffer===void 0&&E.setupRenderTarget(T)},this.initTexture=function(T){T.isCubeTexture?E.setTextureCube(T,0):T.isData3DTexture?E.setTexture3D(T,0):T.isDataArrayTexture||T.isCompressedArrayTexture?E.setTexture2DArray(T,0):E.setTexture2D(T,0),Ft.unbindTexture()},this.resetState=function(){w=0,A=0,R=null,Ft.reset(),ne.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return ai}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorspace=de._getDrawingBufferColorSpace(t),e.unpackColorSpace=de._getUnpackColorSpace()}}class Cg{constructor(){L(this,"ctx",null);L(this,"masterGain",null);L(this,"noiseBuffer",null);L(this,"tireSource",null);L(this,"tireFilter",null);L(this,"tireGain",null);L(this,"windSource",null);L(this,"windFilter",null);L(this,"windGain",null);L(this,"hubOsc",null);L(this,"hubLfo",null);L(this,"hubLfoGain",null);L(this,"hubFilter",null);L(this,"hubGain",null);L(this,"skidSource",null);L(this,"skidFilter",null);L(this,"skidGain",null);L(this,"ambSource",null);L(this,"ambFilter",null);L(this,"ambGain",null);L(this,"ambience",{wind:0,tone:400,birds:0});L(this,"birdTimer",0);L(this,"volume",.7);L(this,"initialized",!1)}unlock(){if(!this.initialized)try{const t=window.AudioContext||window.webkitAudioContext;if(!t)return;this.ctx=new t,this.masterGain=this.ctx.createGain(),this.masterGain.gain.value=this.volume,this.masterGain.connect(this.ctx.destination);const e=this.ctx.sampleRate,n=e*2;this.noiseBuffer=this.ctx.createBuffer(1,n,e);const i=this.noiseBuffer.getChannelData(0);for(let r=0;r<n;r++)i[r]=Math.random()*2-1;this.tireSource=this.ctx.createBufferSource(),this.tireSource.buffer=this.noiseBuffer,this.tireSource.loop=!0,this.tireFilter=this.ctx.createBiquadFilter(),this.tireFilter.type="bandpass",this.tireFilter.frequency.value=320,this.tireFilter.Q.value=1.1,this.tireGain=this.ctx.createGain(),this.tireGain.gain.value=0,this.tireSource.connect(this.tireFilter),this.tireFilter.connect(this.tireGain),this.tireGain.connect(this.masterGain),this.tireSource.start(),this.windSource=this.ctx.createBufferSource(),this.windSource.buffer=this.noiseBuffer,this.windSource.loop=!0,this.windFilter=this.ctx.createBiquadFilter(),this.windFilter.type="lowpass",this.windFilter.frequency.value=450,this.windGain=this.ctx.createGain(),this.windGain.gain.value=0,this.windSource.connect(this.windFilter),this.windFilter.connect(this.windGain),this.windGain.connect(this.masterGain),this.windSource.start(),this.hubOsc=this.ctx.createOscillator(),this.hubOsc.type="sawtooth",this.hubOsc.frequency.value=160,this.hubFilter=this.ctx.createBiquadFilter(),this.hubFilter.type="bandpass",this.hubFilter.frequency.value=1800,this.hubFilter.Q.value=3.2,this.hubGain=this.ctx.createGain(),this.hubGain.gain.value=0,this.hubLfo=this.ctx.createOscillator(),this.hubLfo.type="square",this.hubLfo.frequency.value=28,this.hubLfoGain=this.ctx.createGain(),this.hubLfoGain.gain.value=.02,this.hubOsc.connect(this.hubFilter),this.hubFilter.connect(this.hubGain),this.hubGain.connect(this.masterGain),this.hubOsc.start(),this.hubLfo.start(),this.skidSource=this.ctx.createBufferSource(),this.skidSource.buffer=this.noiseBuffer,this.skidSource.loop=!0,this.skidFilter=this.ctx.createBiquadFilter(),this.skidFilter.type="highpass",this.skidFilter.frequency.value=950,this.skidGain=this.ctx.createGain(),this.skidGain.gain.value=0,this.skidSource.connect(this.skidFilter),this.skidFilter.connect(this.skidGain),this.skidGain.connect(this.masterGain),this.skidSource.start(),this.ambSource=this.ctx.createBufferSource(),this.ambSource.buffer=this.noiseBuffer,this.ambSource.loop=!0,this.ambSource.playbackRate.value=.6,this.ambFilter=this.ctx.createBiquadFilter(),this.ambFilter.type="lowpass",this.ambFilter.frequency.value=this.ambience.tone,this.ambGain=this.ctx.createGain(),this.ambGain.gain.value=0,this.ambSource.connect(this.ambFilter),this.ambFilter.connect(this.ambGain),this.ambGain.connect(this.masterGain),this.ambSource.start(),this.initialized=!0,this.setAmbience(this.ambience.wind,this.ambience.tone,this.ambience.birds)}catch{}this.ctx&&this.ctx.state==="suspended"&&this.ctx.resume().catch(()=>{})}setAmbience(t,e,n){var r,a;if(this.ambience={wind:t,tone:e,birds:n},!this.initialized||!this.ctx)return;const i=this.ctx.currentTime;(r=this.ambFilter)==null||r.frequency.setTargetAtTime(e,i,.5),(a=this.ambGain)==null||a.gain.setTargetAtTime(t*.06,i,.8),window.clearTimeout(this.birdTimer),n>0&&this.scheduleBird()}scheduleBird(){const t=(4e3+Math.random()*9e3)/Math.max(.2,this.ambience.birds);this.birdTimer=window.setTimeout(()=>{this.ambience.birds>0&&this.ctx&&this.ctx.state==="running"&&!document.hidden&&this.playBird(),this.ambience.birds>0&&this.scheduleBird()},t)}playBird(){if(!this.ctx||!this.masterGain)return;const t=this.ctx.currentTime,e=2+Math.floor(Math.random()*4),n=2400+Math.random()*1800,i=this.ctx.createStereoPanner();i.pan.value=Math.random()*1.6-.8,i.connect(this.masterGain);for(let r=0;r<e;r++){const a=t+r*(.09+Math.random()*.05),o=this.ctx.createOscillator(),l=this.ctx.createGain();o.type="sine",o.frequency.setValueAtTime(n*(1+Math.random()*.25),a),o.frequency.exponentialRampToValueAtTime(n*(.75+Math.random()*.5),a+.07),l.gain.setValueAtTime(1e-4,a),l.gain.exponentialRampToValueAtTime(.022,a+.012),l.gain.exponentialRampToValueAtTime(1e-4,a+.08),o.connect(l),l.connect(i),o.start(a),o.stop(a+.1)}}setVolume(t){this.volume=Math.max(0,Math.min(1,t)),this.masterGain&&this.ctx&&this.masterGain.gain.setTargetAtTime(this.volume,this.ctx.currentTime,.04)}silenceContinuous(){var e,n,i,r;if(!this.initialized||!this.ctx)return;const t=this.ctx.currentTime;(e=this.tireGain)==null||e.gain.setTargetAtTime(0,t,.05),(n=this.windGain)==null||n.gain.setTargetAtTime(0,t,.05),(i=this.hubGain)==null||i.gain.setTargetAtTime(0,t,.05),(r=this.skidGain)==null||r.gain.setTargetAtTime(0,t,.05)}updateContinuous(t,e){var h,d,u,f,g,v,m,p,_;if(!this.initialized||!this.ctx)return;const n=this.ctx.currentTime,i=Math.abs(t.speed),r=Math.min(1,i/24);if(t.grounded&&!t.crashed&&i>.4){const P=({dirt:340,mud:195,wood:520,rock:660,metal:880,grass:240,concrete:460}[t.surface]??340)+r*380,w=(t.surface==="mud"?.16:t.surface==="wood"?.14:.11)*r;(h=this.tireFilter)==null||h.frequency.setTargetAtTime(P,n,.06),(d=this.tireGain)==null||d.gain.setTargetAtTime(w,n,.05)}else(u=this.tireGain)==null||u.gain.setTargetAtTime(0,n,.05);const a=t.grounded?1:1.5,o=Math.max(0,(r-.15)*.14*a);if((f=this.windFilter)==null||f.frequency.setTargetAtTime(280+r*950,n,.08),(g=this.windGain)==null||g.gain.setTargetAtTime(t.crashed?0:o,n,.08),!e&&i>2.2&&!t.crashed){const M=65+Math.min(260,i*11.5);(v=this.hubOsc)==null||v.frequency.setTargetAtTime(M,n,.04),(m=this.hubGain)==null||m.gain.setTargetAtTime(.032*Math.min(1,i/12),n,.05)}else(p=this.hubGain)==null||p.gain.setTargetAtTime(0,n,.04);const l=Math.max(t.skidding?1:0,t.sliding??0),c=l>.05&&t.grounded&&!t.crashed?.14*l*Math.min(1,i/8):0;(_=this.skidGain)==null||_.gain.setTargetAtTime(c,n,.04)}playHop(){if(!this.initialized||!this.ctx||!this.masterGain)return;const t=this.ctx.currentTime,e=this.ctx.createOscillator(),n=this.ctx.createGain();e.type="triangle",e.frequency.setValueAtTime(110,t),e.frequency.exponentialRampToValueAtTime(260,t+.11),n.gain.setValueAtTime(.18,t),n.gain.exponentialRampToValueAtTime(.001,t+.13),e.connect(n),n.connect(this.masterGain),e.start(t),e.stop(t+.14)}playLanding(t,e){if(!this.initialized||!this.ctx||!this.masterGain)return;const n=this.ctx.currentTime,i=Math.max(.15,Math.min(1,t)),r=this.ctx.createOscillator(),a=this.ctx.createGain();r.type="sine";const o=e==="wood"?145:e==="metal"?210:105;if(r.frequency.setValueAtTime(o,n),r.frequency.exponentialRampToValueAtTime(34,n+.16),a.gain.setValueAtTime(.28*i,n),a.gain.exponentialRampToValueAtTime(.001,n+.18),r.connect(a),a.connect(this.masterGain),r.start(n),r.stop(n+.19),this.noiseBuffer){const l=this.ctx.createBufferSource();l.buffer=this.noiseBuffer;const c=this.ctx.createBiquadFilter();c.type="bandpass",c.frequency.value=e==="mud"?450:1650;const h=this.ctx.createGain();h.gain.setValueAtTime(.12*i,n),h.gain.exponentialRampToValueAtTime(.001,n+.11),l.connect(c),c.connect(h),h.connect(this.masterGain),l.start(n),l.stop(n+.12)}}playPumpBoost(){if(!this.initialized||!this.ctx||!this.masterGain)return;const t=this.ctx.currentTime,e=this.ctx.createOscillator(),n=this.ctx.createGain();e.type="sine",e.frequency.setValueAtTime(220,t),e.frequency.exponentialRampToValueAtTime(440,t+.14),n.gain.setValueAtTime(.12,t),n.gain.exponentialRampToValueAtTime(.001,t+.16),e.connect(n),n.connect(this.masterGain),e.start(t),e.stop(t+.17)}playTrick(){if(!this.initialized||!this.ctx||!this.masterGain)return;const t=this.ctx.currentTime;[523.25,659.25].forEach((n,i)=>{if(!this.ctx||!this.masterGain)return;const r=this.ctx.createOscillator(),a=this.ctx.createGain();r.type="triangle",r.frequency.setValueAtTime(n,t+i*.045),a.gain.setValueAtTime(.12,t+i*.045),a.gain.exponentialRampToValueAtTime(.001,t+i*.045+.16),r.connect(a),a.connect(this.masterGain),r.start(t+i*.045),r.stop(t+i*.045+.17)})}playCheckpoint(){if(!this.initialized||!this.ctx||!this.masterGain)return;const t=this.ctx.currentTime;[440,554.37,659.25].forEach((n,i)=>{if(!this.ctx||!this.masterGain)return;const r=this.ctx.createOscillator(),a=this.ctx.createGain();r.type="sine",r.frequency.setValueAtTime(n,t+i*.06),a.gain.setValueAtTime(.14,t+i*.06),a.gain.exponentialRampToValueAtTime(.001,t+i*.06+.2),r.connect(a),a.connect(this.masterGain),r.start(t+i*.06),r.stop(t+i*.06+.22)})}playCargoTag(){if(!this.initialized||!this.ctx||!this.masterGain)return;const t=this.ctx.currentTime;[587.33,880,1174.66].forEach((n,i)=>{if(!this.ctx||!this.masterGain)return;const r=this.ctx.createOscillator(),a=this.ctx.createGain();r.type="triangle",r.frequency.setValueAtTime(n,t+i*.05),a.gain.setValueAtTime(.15,t+i*.05),a.gain.exponentialRampToValueAtTime(.001,t+i*.05+.24),r.connect(a),a.connect(this.masterGain),r.start(t+i*.05),r.stop(t+i*.05+.25)})}playChallengeComplete(){if(!this.initialized||!this.ctx||!this.masterGain)return;const t=this.ctx.currentTime;[523.25,659.25,783.99,1046.5].forEach((n,i)=>{if(!this.ctx||!this.masterGain)return;const r=this.ctx.createOscillator(),a=this.ctx.createGain();r.type="triangle",r.frequency.setValueAtTime(n,t+i*.07),a.gain.setValueAtTime(.16,t+i*.07),a.gain.exponentialRampToValueAtTime(.001,t+i*.07+.3),r.connect(a),a.connect(this.masterGain),r.start(t+i*.07),r.stop(t+i*.07+.32)})}playCrash(){if(!this.initialized||!this.ctx||!this.masterGain)return;const t=this.ctx.currentTime,e=this.ctx.createOscillator(),n=this.ctx.createGain();if(e.type="sawtooth",e.frequency.setValueAtTime(140,t),e.frequency.exponentialRampToValueAtTime(28,t+.35),n.gain.setValueAtTime(.28,t),n.gain.exponentialRampToValueAtTime(.001,t+.38),e.connect(n),n.connect(this.masterGain),e.start(t),e.stop(t+.4),this.noiseBuffer){const i=this.ctx.createBufferSource();i.buffer=this.noiseBuffer;const r=this.ctx.createBiquadFilter();r.type="lowpass",r.frequency.value=600;const a=this.ctx.createGain();a.gain.setValueAtTime(.26,t),a.gain.exponentialRampToValueAtTime(.001,t+.3),i.connect(r),r.connect(a),a.connect(this.masterGain),i.start(t),i.stop(t+.32)}}}const Rg=new Et,Lc=new D,Dc=new D,Fr=new D,Ka=new D,kc=new D,vi=new D,Ic=new D,Uc=new se,ja=new Ne,Fc=new tn,Pg=new D,Lg=new D,Dg=new D(1,0,0),Ja=new D(0,1,0);function at(s=0,t=0,e=0){return new D(s,t,e)}class sn{constructor(){L(this,"pos",[]);L(this,"col",[])}get triangles(){return this.pos.length/9}get empty(){return this.pos.length===0}colorAt(t,e,n,i){return typeof t=="function"?t(e,n,i):Rg.set(t)}pushTri(t,e,n,i,r){let a=e,o=n;if(r){Lc.subVectors(e,t),Dc.subVectors(n,t),Fr.crossVectors(Lc,Dc);const l=(t.x+e.x+n.x)/3-r.x,c=(t.y+e.y+n.y)/3-r.y,h=(t.z+e.z+n.z)/3-r.z;Fr.x*l+Fr.y*c+Fr.z*h<0&&(a=n,o=e)}this.pos.push(t.x,t.y,t.z,a.x,a.y,a.z,o.x,o.y,o.z),this.col.push(i.r,i.g,i.b,i.r,i.g,i.b,i.r,i.g,i.b)}tri(t,e,n,i,r){const a=this.colorAt(i,(t.x+e.x+n.x)/3,(t.y+e.y+n.y)/3,(t.z+e.z+n.z)/3);return this.pushTri(t,e,n,a,r),this}quad(t,e,n,i,r,a){const o=this.colorAt(r,(t.x+e.x+n.x+i.x)/4,(t.y+e.y+n.y+i.y)/4,(t.z+e.z+n.z+i.z)/4);return this.pushTri(t,e,n,o,a),this.pushTri(t,n,i,o,a),this}add(t,e,n){const i=t.index?t.toNonIndexed():t;n&&i.applyMatrix4(n);const r=i.getAttribute("position"),a=new D,o=new D,l=new D;for(let c=0;c+2<r.count;c+=3)a.fromBufferAttribute(r,c),o.fromBufferAttribute(r,c+1),l.fromBufferAttribute(r,c+2),this.tri(a,o,l,e);return i!==t&&i.dispose(),t.dispose(),this}tube(t,e,n,i,r,a,o={}){const l=Math.max(1,o.segs??1),c=o.caps??!0,h=o.flatX??1;vi.subVectors(e,t);const d=vi.length();if(d<1e-6)return this;vi.multiplyScalar(1/d);const u=Math.abs(vi.x)>.92?Ja:Dg;Ka.copy(u).addScaledVector(vi,-u.dot(vi)).normalize(),kc.crossVectors(vi,Ka);const f=Ka.clone(),g=kc.clone(),v=vi.clone(),m=[];for(let p=0;p<=l;p++){const _=p/l,M=n+(i-n)*_,x=[];for(let P=0;P<r;P++){const w=(P+.5)/r*Math.PI*2;x.push(new D().copy(t).addScaledVector(v,d*_).addScaledVector(f,Math.cos(w)*M*h).addScaledVector(g,Math.sin(w)*M))}m.push(x)}return this.loft(m,a,c,c)}loft(t,e,n=!0,i=!0){const r=t[0].length,a=t.map(l=>{const c=new D;for(const h of l)c.add(h);return c.multiplyScalar(1/l.length)});for(let l=0;l<t.length-1;l++){const c=t[l],h=t[l+1],d=Array.isArray(e)?e[Math.min(l,e.length-1)]:e;Ic.copy(a[l]).add(a[l+1]).multiplyScalar(.5);const u=Ic.clone();for(let f=0;f<r;f++){const g=(f+1)%r;this.quad(c[f],c[g],h[g],h[f],d,u)}}const o=t.length-1;if(n){const l=Array.isArray(e)?e[0]:e,c=t.length>1?a[1]:a[0].clone().add(Ja);for(let h=0;h<r;h++)this.tri(a[0],t[0][h],t[0][(h+1)%r],l,c)}if(i){const l=Array.isArray(e)?e[e.length-1]:e,c=t.length>1?a[o-1]:a[0].clone().sub(Ja);for(let h=0;h<r;h++)this.tri(a[o],t[o][h],t[o][(h+1)%r],l,c)}return this}box(t,e,n,i,r,a,o,l=0,c=0,h=0){Fc.set(l,c,h,"XYZ"),ja.setFromEuler(Fc);const d=new D(t,e,n),u=(g,v,m)=>new D(g*i/2,v*r/2,m*a/2).applyQuaternion(ja).add(d),f=[u(-1,-1,-1),u(1,-1,-1),u(1,1,-1),u(-1,1,-1),u(-1,-1,1),u(1,-1,1),u(1,1,1),u(-1,1,1)];return this.quad(f[0],f[1],f[2],f[3],o,d),this.quad(f[4],f[5],f[6],f[7],o,d),this.quad(f[0],f[1],f[5],f[4],o,d),this.quad(f[3],f[2],f[6],f[7],o,d),this.quad(f[0],f[3],f[7],f[4],o,d),this.quad(f[1],f[2],f[6],f[5],o,d),this}revolve(t,e,n,i,r="x",a=0){const o=t.length;let l=0,c=0;for(const[d,u]of t)l+=d,c+=u;l/=o,c/=o;const h=(d,u,f)=>{const g=Math.cos(f)*d,v=Math.sin(f)*d;return r==="x"?new D(i.x+u,i.y+g,i.z+v):new D(i.x+g,i.y+u,i.z+v)};for(let d=0;d<e;d++){const u=a+d/e*Math.PI*2,f=a+(d+1)/e*Math.PI*2,g=h(l,c,(u+f)/2);for(let v=0;v<o;v++){const[m,p]=t[v],[_,M]=t[(v+1)%o];m<1e-5&&_<1e-5||this.quad(h(m,p,u),h(_,M,u),h(_,M,f),h(m,p,f),n,g)}}return this}cylX(t,e,n,i,r,a,o){return this.revolve([[0,-r/2],[i,-r/2],[i,r/2],[0,r/2]],a,o,new D(t,e,n),"x",Math.PI/a)}blob(t,e,n,i,r,a=1,o=1,l=1,c=0){return Uc.compose(Lg.set(t,e,n),ja.identity(),Pg.set(a,o,l)),this.add(new cn(i,c),r,Uc.clone())}build(){const t=new Se;return t.setAttribute("position",new ce(this.pos,3)),t.setAttribute("color",new ce(this.col,3)),t.computeVertexNormals(),t.computeBoundingSphere(),t.computeBoundingBox(),t}}function ye(s,t,e,n,i=0,r=0,a=0){const o=[];for(let l=0;l<n;l++){const c=(l+.5)/n*Math.PI*2,h=Math.sin(c),d=s+(h>0?r:a)*Math.abs(h);o.push(new D(Math.cos(c)*t,d,i+h*e))}return o}function bn(s,t,e,n,i=.3){const r=t*i;return[new D(-t+r,e,s),new D(t-r,e,s),new D(t,e+(n-e)*.45,s),new D(t-r,n,s),new D(-t+r,n,s),new D(-t,e+(n-e)*.45,s)]}const qn=new D,Ee=new D,$n=new D,ha=new se;function Nr(s,t,e){return Ee.copy(t),Ee.lengthSq()<1e-10&&Ee.set(0,1,0),Ee.normalize(),$n.copy(e).addScaledVector(Ee,-e.dot(Ee)),$n.lengthSq()<1e-8&&($n.set(0,0,1).addScaledVector(Ee,-Ee.z),$n.lengthSq()<1e-8&&$n.set(1,0,0).addScaledVector(Ee,-Ee.x)),$n.normalize(),qn.crossVectors(Ee,$n),ha.makeBasis(qn,Ee,$n),s.setFromRotationMatrix(ha)}function Ii(s,t,e){return Ee.copy(t),Ee.lengthSq()<1e-10&&Ee.set(0,1,0),Ee.normalize(),qn.copy(e).addScaledVector(Ee,-e.dot(Ee)),qn.lengthSq()<1e-8&&(qn.set(1,0,0).addScaledVector(Ee,-Ee.x),qn.lengthSq()<1e-8&&qn.set(0,0,1).addScaledVector(Ee,-Ee.z)),qn.normalize(),$n.crossVectors(qn,Ee),ha.makeBasis(qn,Ee,$n),s.setFromRotationMatrix(ha)}function pe(s,t,e){return s<t?t:s>e?e:s}function Hn(s,t,e){const n=pe((e-s)/(t-s),0,1);return n*n*(3-2*n)}function Qi(s,t,e){return s+(t-s)*e}function be(s,t=0){return typeof s=="number"&&Number.isFinite(s)?s:t}function kg(){return{paint:new Fe({vertexColors:!0,flatShading:!0,roughness:.46,metalness:.08}),metal:new Fe({vertexColors:!0,flatShading:!0,roughness:.34,metalness:.38}),matte:new Fe({vertexColors:!0,flatShading:!0,roughness:.86,metalness:0}),shadowOnly:new hi({colorWrite:!1,depthWrite:!1})}}class zn{constructor(){L(this,"paint",new sn);L(this,"metal",new sn);L(this,"matte",new sn)}attach(t,e,n){const i=[],r=[[this.paint,e.paint],[this.metal,e.metal],[this.matte,e.matte]];for(const[a,o]of r){if(a.empty)continue;const l=a.build();n.push(l);const c=new Kt(l,o);c.castShadow=!0,c.receiveShadow=!0,t.add(c),i.push(c)}return i}get triangles(){return this.paint.triangles+this.metal.triangles+this.matte.triangles}}const le="#1c1f23",Cn="#131517",Ig="#18191c",Ln="#aeb5be",il="#d3d7dd",Nc="#33363c";function Br(s){return pe(Math.round(Number.isFinite(s)?s:1),1,3)}function Ug(s,t,e){const n=Math.sin(s*127.1+t*311.7+e*74.7)*43758.5453;return n-Math.floor(n)}class Fg{constructor(t){L(this,"primary");L(this,"accent");L(this,"deep");L(this,"white",new Et("#f4f3ee"));L(this,"decal");L(this,"pattern");this.primary=new Et(t.primaryColor),this.accent=new Et(t.accentColor),this.deep=this.primary.clone().multiplyScalar(.32).lerp(new Et("#14181d"),.45),this.pattern=t.pattern;const e={h:0,s:0,l:0},n={h:0,s:0,l:0};this.accent.getHSL(e),this.primary.getHSL(n),this.decal=this.pattern==="racing"?this.white.clone():this.accent.clone(),this.pattern!=="racing"&&Math.abs(e.l-n.l)<.12&&Math.abs(e.h-n.h)<.06&&(this.decal=n.l>.5?new Et("#1c1f23"):this.white.clone())}tubeColor(t,e,n){const{primary:i,accent:r,deep:a,white:o,pattern:l}=this;if(l==="solid")return i;const c=e.clone().sub(t),h=Math.max(1e-6,c.length());c.multiplyScalar(1/h);let d;return l==="stripes"?d=(u,f,g)=>{const v=(g*.8+f*.6)/.105;return v-Math.floor(v)<.36?r:i}:l==="racing"?d=(u,f,g)=>{if(!n)return i;const v=((u-t.x)*c.x+(f-t.y)*c.y+(g-t.z)*c.z)/h;return v>.3&&v<.72?r:v>.235&&v<=.3||v>=.72&&v<.785?o:i}:l==="splatter"?d=(u,f,g)=>{const v=Ug(Math.round(u*90),Math.round(f*61),Math.round(g*61));return v<.2?r:v>.95?o:i}:d=(u,f,g)=>{const v=Math.sin(g*19+1.3)*Math.cos(f*23+.7)+.55*Math.sin(g*43+f*31+u*60+2.1);return v>.42?r:v<-.48?a:i},d}segsFor(t,e){return this.pattern==="solid"?1:Math.max(1,Math.round(t.distanceTo(e)/.036))}tube(t,e,n,i,r,a,o=!1,l=1){t.tube(e,n,i,r,a,this.tubeColor(e,n,o),{segs:this.segsFor(e,n),flatX:l})}}function Bc(s,t,e){const n=new zn,i=s.radius,r=.007+s.tireLevel*.003,a=.017+s.tireLevel*.003,o=i-r,l=at();n.matte.revolve([[o,-.013],[o,.013],[o-.017,.029],[o-.043,.027],[o-.055,.015],[o-.055,-.015],[o-.043,-.027],[o-.017,-.029]],24,Ig,l);const c=24,h="#111214";for(let _=0;_<c;_++){const M=_/c*Math.PI*2,x=Math.cos(M),P=Math.sin(M),w=i-r*.5-.0015;n.matte.box(0,x*w,P*w,a*1.5,r+.004,.02,h,M,0,0);const A=_%2===0?1:-1,R=M+Math.PI/c,y=i-r-.0085;n.matte.box(A*.0235,Math.cos(R)*y,Math.sin(R)*y,a*.8,r+.006,.024,h,R,0,0)}const d=o-.047,u=d-.024;n.metal.revolve([[d,-.0165],[d,.0165],[u,.011],[u,-.011]],24,s.rimColor,l);const f=s.rear?.062:.05;n.metal.cylX(0,0,0,.017,f*2,6,le),n.metal.cylX(.03,0,0,.028,.006,8,le),n.metal.cylX(-.03,0,0,.028,.006,8,le);const g=16;for(let _=0;_<g;_++){const M=_%2===0?1:-1,x=_/g*Math.PI*2,P=x+M*.42;n.metal.tube(at(M*.03,Math.cos(P)*.026,Math.sin(P)*.026),at(M*.004,Math.cos(x)*(u+.003),Math.sin(x)*(u+.003)),.0028,.0028,3,Ln,{caps:!1})}const v=.082+s.brakeLevel*.01,m=f-.002;n.metal.revolve([[v,-.0012],[v,.0012],[v-.02,.0012],[v-.02,-.0012]],14,il,at(m,0,0));for(let _=0;_<5;_++){const M=_/5*Math.PI*2,x=(v-.02+.022)/2;n.metal.box(m,Math.cos(M)*x,Math.sin(M)*x,.0024,v-.04,.011,Ln,M+.25,0,0)}s.rear&&(n.metal.cylX(-.043,0,0,.094,.004,12,Ln),n.metal.revolve([[.078,0],[.03,-.024],[.014,-.024],[.014,0]],12,"#8d949d",at(-.046,0,0)));const p=new me;return n.attach(p,t,e),{group:p,tris:n.triangles}}function Ng(s,t,e,n){const i=[];let r=0;const a=new Fg(e),o=a.accent,l=Br(t==null?void 0:t.fork),c=Br(t==null?void 0:t.shock),h=Br(t==null?void 0:t.tires),d=Br(t==null?void 0:t.brakes),u=pe(s.wheelRadius,.25,.42),f=pe(s.wheelbase,.9,1.5)/2,g=!!s.fullSuspension,v=!!s.dualCrown,m=pe(s.forkTravel||.12,.06,.24),p=g?pe(s.shockTravel||.12,.05,.24)*.62:0,_=tl.degToRad(v?63.5:g?65:66.5),M=Math.PI/2-_,x=at(0,Math.sin(_),-Math.cos(_)),P=at(0,Math.cos(_),Math.sin(_)),w=.046,A=u+m+.052,R=at(0,u,f),y=at(0,u,-f),b=R.clone().addScaledVector(P,-w).addScaledVector(x,A),C=v?.1:.112,B=b.clone().addScaledVector(x,.01),H=b.clone().addScaledVector(x,C),U=g?.028:.046,I=g?.442:.428,F=at(0,u-U,-f+Math.sqrt(I*I-U*U)),O=tl.degToRad(g?75:73),N=at(0,Math.sin(O),-Math.cos(O)),Q=g?.4:.41,Y=F.clone().addScaledVector(N,Q),ot=F.clone().addScaledVector(N,Q*.83),lt=H.clone().addScaledVector(x,-.03).addScaledVector(P,-.012),G=B.clone().addScaledVector(x,.03).addScaledVector(P,-.014),z=F.clone().add(at(0,.03,.036)),K=new me,$=new zn;a.tube($.paint,B,H,.032,.031,8,!1),$.metal.tube(B.clone().addScaledVector(x,-.01),B,.034,.034,8,le),$.metal.tube(H,H.clone().addScaledVector(x,.008),.033,.03,8,le);{const St=B.clone().lerp(H,.5).addScaledVector(P,.0315);$.paint.box(St.x,St.y,St.z,.03,.05,.006,a.decal,-M,0,0)}a.tube($.paint,z,G,.035,.033,8,!0,.86),a.tube($.paint,ot,lt,.022,.027,8,!0,.92),a.tube($.paint,F,Y,.023,.021,8,!1);{const St=ot.clone().lerp(lt,.2);a.tube($.paint,St,Y.clone().addScaledVector(N,-.022),.015,.015,6,!1)}a.tube($.paint,G.clone().lerp(z,.2).add(at(0,.03,-.012)),lt.clone().lerp(ot,.14).add(at(0,-.012,0)),.013,.013,4,!1),$.paint.cylX(F.x,F.y,F.z,.037,.09,8,a.primary);{const St=G.clone().sub(z).normalize(),ue=Math.atan2(St.y,St.z),Qt=z.clone().addScaledVector(St,.13).add(at(0,-Math.cos(ue)*.03,Math.sin(ue)*.03));$.matte.box(Qt.x,Qt.y,Qt.z,.05,.016,.2,Cn,-ue,0,0);for(let te=0;te<5;te++){const Me=.4+te*.062,Le=z.clone().lerp(G,Me),Ze=te===2?.02:.034;for(const Ge of[-1,1])$.paint.box(Ge*.0305,Le.y,Le.z,.003,.024,Ze,a.decal,-ue,0,0)}}$.metal.tube(Y.clone().addScaledVector(N,-.012),Y.clone().addScaledVector(N,.008),.0255,.0255,8,o),$.metal.tube(Y,Y.clone().addScaledVector(N,.052),.0155,.0155,6,Cn);const it=Y.clone().addScaledVector(N,.062);$.metal.box(it.x,it.y,it.z,.03,.02,.05,le);const dt=it.clone().add(at(0,.012,-.012));{const Qt=[[-.128,.05,.004,.022],[-.09,.07,-.006,.026],[-.02,.064,-.008,.022],[.06,.03,-.004,.018],[.13,.02,0,.014]].map(([te,Me,Le,Ze])=>bn(te,Me,Le,Ze,.28).map(Ge=>Ge.applyAxisAngle(at(1,0,0),.05).add(dt)));$.matte.loft(Qt,"#1d1e22",!0,!0);for(const te of[-1,1])$.metal.tube(dt.clone().add(at(te*.022,-.004,-.07)),dt.clone().add(at(te*.018,-.006,.07)),.0035,.0035,3,Ln)}const wt=dt.clone().add(at(0,.024,0)),xt=g?F.clone().add(at(0,.1,-.022)):F.clone(),Nt=new me;Nt.position.copy(xt);const Tt=new zn,ft=y.clone().sub(xt),k=at(0,.2,-.066),Vt=at(0,.205,-.02);if(g){for(const St of[-1,1]){const ue=at(St*.05,0,0),Qt=at(St*.068,ft.y*.42,ft.z*.42),te=at(St*.078,ft.y,ft.z),Me=at(St*.047,k.y,k.z);a.tube(Tt.paint,ue,Qt,.0175,.016,6,!1),a.tube(Tt.paint,Qt,te,.016,.013,6,!1),a.tube(Tt.paint,te,Me,.012,.0135,6,!1),a.tube(Tt.paint,Me,ue,.014,.016,6,!1),Tt.paint.tube(Me,at(St*.024,Vt.y,Vt.z),.011,.01,4,a.primary),Tt.paint.box(te.x,te.y,te.z,.012,.046,.05,a.primary)}Tt.metal.cylX(0,0,0,.0155,.128,6,o),Tt.metal.cylX(Vt.x,Vt.y,Vt.z,.009,.066,6,le),Tt.metal.cylX(0,k.y,k.z,.008,.108,6,le)}else{const St=ot.clone().sub(xt).add(at(0,.012,-.004));for(const Qt of[-1,1]){const te=at(Qt*.04,.002,-.03),Me=at(Qt*.064,ft.y*.4,ft.z*.4),Le=at(Qt*.074,ft.y,ft.z);a.tube(Tt.paint,te,Me,.016,.015,6,!1),a.tube(Tt.paint,Me,Le,.015,.012,6,!1),a.tube(Tt.paint,Le,at(Qt*.03,St.y,St.z),.0105,.012,6,!1),Tt.paint.box(Le.x,Le.y,Le.z,.012,.046,.05,a.primary)}Tt.paint.cylX(0,ft.y*.3+.004,ft.z*.3-.02,.011,.1,5,a.primary);const ue=at(0,St.y,St.z).lerp(at(0,ft.y,ft.z),.24);Tt.paint.cylX(ue.x,ue.y,ue.z,.009,.075,5,a.primary)}Tt.metal.cylX(ft.x,ft.y,ft.z,.0085,.172,6,le),Tt.metal.box(.058,ft.y+.062,ft.z+.058,.024,.05,.036,d>=3?o:le,-.6,0,0),Tt.metal.box(-.09,ft.y-.046,ft.z+.004,.02,.05,.05,le,.3,0,0);const Pt=at(-.066,ft.y-.086,ft.z+.018),Ot=at(-.066,ft.y-.168,ft.z+.05);Tt.metal.tube(at(-.079,Pt.y,Pt.z),at(-.079,Ot.y,Ot.z),.012,.012,4,le,{flatX:.3}),Tt.metal.cylX(Pt.x,Pt.y,Pt.z,.02,.008,8,o),Tt.metal.cylX(Ot.x,Ot.y,Ot.z,.022,.008,8,o),Tt.metal.tube(at(-.066,Ot.y-.018,Ot.z-.012),at(-.066,Pt.y,Pt.z-.02),.005,.005,4,Nc,{flatX:.6}),Tt.attach(Nt,n,i),r+=Tt.triangles;const Ft=Bc({radius:u,rimColor:e.rimColor,rear:!0,tireLevel:h,brakeLevel:d},n,i),ie=Ft.group;r+=Ft.tris,ie.position.copy(ft),Nt.add(ie),K.add(Nt);let et=null,E=null,S=null;const W=xt.clone().add(Vt),Z=at();let rt=.22,j=.12,ut=.1;if(g){const St=G.clone().sub(z).normalize(),ue=at(0,St.z,-St.y);let Qt=1e9;for(let Ge=.12;Ge<=.8;Ge+=.01){const T=z.clone().lerp(G,Ge).addScaledVector(ue,.052),X=Math.abs(T.distanceTo(W)-.225);X<Qt&&T.z>W.z+.08&&(Qt=X,Z.copy(T))}Qt>1e8&&Z.copy(z.clone().lerp(G,.4).addScaledVector(ue,.052)),rt=Z.distanceTo(W),j=rt*.52;for(const Ge of[-1,1]){const T=Z.clone().addScaledVector(ue,-.03);$.paint.box(Ge*.02,(T.y+Z.y)/2,(T.z+Z.z)/2,.007,.05,.034,a.primary,Math.atan2(St.y,St.z)*-1,0,0)}$.metal.cylX(Z.x,Z.y,Z.z,.008,.056,6,le),et=new me;const te=new zn,Me=c===3?.016:.024;te.metal.tube(at(0,.012,0),at(0,j,0),Me,Me,8,c===1?"#2b2e34":Cn),te.metal.tube(at(0,j-.012,0),at(0,j,0),Me+.004,Me+.004,8,c===1?Ln:o),te.metal.cylX(0,0,0,.013,.03,6,le),c>=2&&(te.metal.tube(at(0,0,-.036),at(0,j*.82,-.036),.014,.014,6,Cn),te.metal.tube(at(0,j*.82,-.036),at(0,j*.82+.01,-.036),.012,.012,6,o),te.metal.box(0,.012,-.02,.024,.02,.03,Cn)),c===3&&te.metal.tube(at(0,j*.3,0),at(0,j*.3+.008,0),.03,.03,8,le),te.attach(et,n,i),r+=te.triangles,K.add(et),E=new me;const Le=new zn,Ze=c===1?il:c===2?"#c79a3a":il;if(Le.metal.tube(at(0,.008,0),at(0,rt*.62,0),c===3?.007:.011,c===3?.007:.011,6,Ze),Le.metal.cylX(0,0,0,.012,.03,6,le),c===3&&Le.metal.tube(at(0,.014,0),at(0,.022,0),.03,.03,8,le),Le.attach(E,n,i),r+=Le.triangles,K.add(E),c===3){const Ge=new sn;ut=rt-j*.7-.022;const T=6;for(let tt=0;tt<T;tt++){const nt=(tt+.5)/T*ut,q=ut/T*.3;Ge.revolve([[.03,-q],[.03,q],[.021,q],[.021,-q]],7,o,at(0,nt,0),"y")}const X=Ge.build();i.push(X),r+=Ge.triangles,S=new Kt(X,n.metal),S.castShadow=!0,E.add(S),S.position.y=.022}}$.attach(K,n,i),r+=$.triangles;const ct=.165,mt=.138,Lt=new me;Lt.position.copy(F);{const St=new zn;St.metal.cylX(0,0,0,.012,.165,6,le),St.metal.box(-.079,0,ct/2,.015,.03,ct+.034,le),St.metal.box(.079,0,-ct/2,.015,.03,ct+.034,le),St.metal.cylX(-.079,0,0,.022,.018,6,le),St.metal.cylX(.079,0,0,.022,.018,6,le),St.metal.cylX(-.092,0,ct,.007,.03,5,Ln),St.metal.cylX(.092,0,-ct,.007,.03,5,Ln),St.metal.revolve([[.071,-.0025],[.071,.0025],[.055,.0025],[.055,-.0025]],12,Cn,at(-.056,0,0));for(let ue=0;ue<4;ue++){const Qt=ue/4*Math.PI*2+.4;St.metal.box(-.058,Math.cos(Qt)*.036,Math.sin(Qt)*.036,.005,.05,.014,o,Qt,0,0)}St.attach(Lt,n,i),r+=St.triangles}K.add(Lt);const ht=St=>{const ue=new me,Qt=new zn;Qt.metal.box(0,0,0,.1,.016,.105,o),Qt.metal.box(0,0,0,.104,.008,.04,le);for(const te of[-.04,.04])for(const Me of[-.042,.042])Qt.metal.box(te,.0105,Me,.008,.005,.008,Ln);return Qt.metal.cylX(-St*.052,0,0,.007,.02,5,Ln),Qt.attach(ue,n,i),r+=Qt.triangles,ue},Mt=ht(1),It=ht(-1);K.add(Mt,It);const Dt=new Ce(.007,1,.011);Dt.translate(0,.5,0);{const St=new Float32Array(Dt.getAttribute("position").count*3),ue=new Et(Nc);for(let Qt=0;Qt<St.length;Qt+=3)St[Qt]=ue.r,St[Qt+1]=ue.g,St[Qt+2]=ue.b;Dt.setAttribute("color",new Re(St,3))}i.push(Dt);const bt=new Kt(Dt,n.metal),Gt=new Kt(Dt,n.metal);K.add(bt,Gt),r+=24;const Bt=new me;Bt.position.copy(b),Bt.rotation.x=-M;const ne=new me;Bt.add(ne),K.add(Bt);const V=v?.078:.066,yt=v?.0205:.0185,st=l===1?"#aab1ba":l===2?"#22252a":"#b98a2e",J=new zn;J.metal.box(0,-.016,.012,V*2+.056,.036,.058,le);const vt=v?C+.03:-.016;for(const St of[-1,1])J.metal.tube(at(St*V,vt,.014),at(St*V,-(m+.15),.014),yt,yt,8,st);const pt=at();if(v){J.metal.box(0,C+.018,.012,V*2+.054,.028,.062,le);for(const St of[-1,1])J.metal.tube(at(St*V,C+.03,.014),at(St*V,C+.042,.014),yt+.003,yt,8,St>0?o:Ln);J.metal.box(0,C+.044,.026,.06,.03,.066,le),J.metal.box(0,C+.052,.058,.07,.04,.014,Cn),J.metal.tube(at(0,C+.03,0),at(0,C+.038,0),.016,.014,6,o),pt.set(0,C+.052,.044)}else J.metal.tube(at(0,C+.006,0),at(0,C+.024,0),.02,.02,8,Cn),J.metal.box(0,C+.044,0,.042,.042,.046,le),J.metal.box(0,C+.046,.03,.038,.034,.05,le),J.metal.box(0,C+.046,.058,.05,.042,.012,Cn),J.metal.tube(at(0,C+.065,0),at(0,C+.071,0),.016,.014,6,o),pt.set(0,C+.046,.048);J.attach(ne,n,i),r+=J.triangles;const Rt=new me;Rt.position.copy(pt),Rt.rotation.x=M,ne.add(Rt);const Xt=new zn,Pe=v?.024:.034,oe=[],Ye=new me,un=new me;Xt.metal.tube(at(-.046,0,0),at(.046,0,0),.0165,.0165,7,le);for(const St of[-1,1]){const ue=at(St*.045,0,0),Qt=at(St*.118,Pe*.82,-.008),te=at(St*.39,Pe+.012,-.046),Me=te.clone().sub(Qt).normalize();Xt.metal.tube(ue,Qt,.015,.012,7,le),Xt.metal.tube(Qt,te.clone().addScaledVector(Me,-.128),.012,.0115,7,le);const Le=te.clone().addScaledVector(Me,-.132);Xt.matte.tube(Le,te,.0172,.0172,7,"#15161a"),Xt.metal.tube(Le.clone().addScaledVector(Me,-.008),Le,.0195,.0195,7,o),Xt.metal.tube(te,te.clone().addScaledVector(Me,.006),.019,.016,7,le),oe.push(te.clone().addScaledVector(Me,-.064));const Ze=te.clone().addScaledVector(Me,-.172);Xt.metal.box(Ze.x,Ze.y-.002,Ze.z+.012,.018,.026,.036,le),Xt.metal.tube(Ze.clone().add(at(0,-.006,.026)),Ze.clone().add(at(-St*.055,-.004,.03)),.009,.008,5,d>=3?o:Cn);const Ge=St>0?Ye:un;Ge.position.copy(Ze).add(at(0,-.01,.03));const T=new zn;T.metal.tube(at(0,0,0),at(St*.03,-.004,.018),.0055,.005,4,Ln),T.metal.tube(at(St*.03,-.004,.018),at(St*.105,-.012,.016),.005,.0042,4,Ln),T.attach(Ge,n,i),r+=T.triangles,Rt.add(Ge),Xt.metal.box(Ze.x-St*.03,Ze.y-.022,Ze.z+.004,.03,.014,.03,Cn)}Xt.attach(Rt,n,i),r+=Xt.triangles;const Ti=new me;ne.add(Ti);const fn=new zn,rn=-(m+.056),Jn=e.forkColor;for(const St of[-1,1])fn.metal.tube(at(St*V,rn,.014),at(St*V,rn+.014,.014),.0285,.026,8,Cn),fn.paint.tube(at(St*V,rn,.014),at(St*V,-A+.05,.02),.0272,.0245,8,Jn),fn.paint.tube(at(St*V,-A+.05,.02),at(St*V,-A-.022,w-.002),.0245,.019,8,Jn),fn.paint.box(St*V,-A,w,.03,.044,.046,Jn),fn.paint.tube(at(St*V,rn-.045,.034),at(St*.04,rn+.03,.058),.014,.013,5,Jn),fn.paint.box(St*(V+.0262),rn-.11,.016,.003,.085,.022,a.decal);fn.paint.box(0,rn+.031,.058,.094,.024,.024,Jn),fn.metal.cylX(0,-A,w,.009,V*2+.04,6,le),fn.metal.box(V-.02,-A+.07,w-.062,.024,.052,.036,d>=3?o:le,.7,0,0),fn.attach(Ti,n,i),r+=fn.triangles;const qs=Bc({radius:u,rimColor:e.rimColor,rear:!1,tireLevel:h,brakeLevel:d},n,i),ss=qs.group;r+=qs.tris,ss.position.set(0,-A,w),Ti.add(ss);const Ei=St=>St.clone().applyAxisAngle(at(1,0,0),M).add(pt).applyAxisAngle(at(1,0,0),-M).add(b),dr=Ei(oe[0]),rs=Ei(oe[1]);return{chassis:K,swingarm:Nt,rearWheel:ie,frontWheel:ss,crank:Lt,pedalL:Mt,pedalR:It,steerTilt:Bt,steerSpin:ne,forkLower:Ti,leverL:Ye,leverR:un,shockBody:et,shockShaft:E,shockCoil:S,chainTop:bt,chainBottom:Gt,geos:i,triangles:r,bb:F,rearAxle:y,frontAxle:R,crown:b,steerAxis:x,headAngle:_,swingPivot:xt,swingArmLen:Math.abs(ft.z),travelFront:m,travelRear:p,crankLen:ct,pedalX:mt,gripL:rs,gripR:dr,saddleTop:wt,saddleRearZ:dt.z-.13,saddleNoseZ:dt.z+.13,shockFrameEye:Z,shockArmEye:W,shockRestLen:rt,shockBodyLen:j,coilRestLen:ut,chainRingTop:F.clone().add(at(-.056,.069,0)),chainRingBottom:F.clone().add(at(-.056,-.069,0)),chainCogTop:y.clone().add(at(-.058,.06,0)),chainPulley:xt.clone().add(at(-.066,Ot.y-.02,Ot.z)),comHeight:u+.45}}const $t={thigh:.44,shin:.43,upperArm:.3,forearm:.26,torso:.5,hipHalf:.095,shoulderHalf:.19,neck:.08,headUp:.1,ankleHeight:.086,wristUp:.03},_t={pelvis:0,chest:1,neckBase:2,headBase:3,head:4,shL:5,elL:6,wrL:7,shR:8,elR:9,wrR:10,hipL:11,knL:12,anL:13,hipR:14,knR:15,anR:16},As=17,ge={pelvis:0,chest:1,head:2,handL:3,handR:4,footL:5,footR:6},Or=7;class zr{constructor(){L(this,"j",[]);L(this,"q",[]);L(this,"eye",new D);L(this,"cam",new D);for(let t=0;t<As;t++)this.j.push(new D);for(let t=0;t<Or;t++)this.q.push(new Ne)}copy(t){for(let e=0;e<As;e++)this.j[e].copy(t.j[e]);for(let e=0;e<Or;e++)this.q[e].copy(t.q[e]);return this.eye.copy(t.eye),this.cam.copy(t.cam),this}transform(t,e){for(let n=0;n<As;n++)this.j[n].applyMatrix4(t);for(let n=0;n<Or;n++)this.q[n].premultiply(e);return this.eye.applyMatrix4(t),this.cam.applyMatrix4(t),this}blend(t,e,n){for(let i=0;i<As;i++)this.j[i].lerpVectors(t.j[i],e.j[i],n);for(let i=0;i<Or;i++)this.q[i].slerpQuaternions(t.q[i],e.q[i],n);return this.eye.lerpVectors(t.eye,e.eye,n),this.cam.lerpVectors(t.cam,e.cam,n),this}}function Bg(){return{bb:at(),pedalL:at(),pedalR:at(),footPitchL:0,footPitchR:0,gripL:at(),gripR:at(),restGripL:at(),restGripR:at(),barRight:at(-1,0,0),barFwd:at(0,0,1),barUp:at(0,1,0),saddleTop:at(),saddleRearZ:0,saddleNoseZ:0,rearTyreTopY:0,rearAxleZ:0,crouch:0,shift:0,lean:0,pedal:0,crankAngle:0,handsOff:0,airExtend:0,airTuck:0,heave:0,pitchComp:0,rollComp:0,yawComp:0,steer:0,tilt:new Ne}}const Yt={helmet:"#0c5c63",helmetDark:"#083f45",lens:"#ff7a1c",lensFrame:"#1a1c20",jersey:"#d9a514",jerseyShade:"#bf8d0c",band:"#2a2c31",shorts:"#34373d",shortsDark:"#26282d",pad:"#1b1c20",skin:"#d39a6e",glove:"#3a3d43",gloveDark:"#1d1e22",sock:"#e6e2d6",shoe:"#b58d5c",sole:"#8a5a2b",pack:"#2f4858",strap:"#1f2125"},Te=new D,tr=new D,Rn=new D,vn=new D,_i=new D,mn=new D,bs=new D,Hr=new D,Qa=new D,Ui=new Ne,Vr=new Ne,Gr=new Ne,Wr=new tn,Og=new D(1,0,0),Oc=new D(0,1,0),zc=new D(0,0,1),zg=new D,Hg=new D,Vg=new D,Gg=new D,Wg=new D,Xg=new D,qg=new D;function Hc(s,t,e,n,i,r){vn.subVectors(t,s);let a=vn.length();a<1e-5?(vn.set(0,-1,0),a=1e-5):vn.multiplyScalar(1/a);const o=pe(a,Math.abs(e-n)+1e-4,e+n-1e-4),l=(e*e-n*n+o*o)/(2*o),c=Math.sqrt(Math.max(0,e*e-l*l));_i.copy(i).addScaledVector(vn,-i.dot(vn)),_i.lengthSq()<1e-8&&(_i.set(0,0,1).addScaledVector(vn,-vn.z),_i.lengthSq()<1e-8&&_i.set(1,0,0)),_i.normalize(),r.copy(s).addScaledVector(vn,l).addScaledVector(_i,c)}class $g{constructor(t,e){L(this,"group",new me);L(this,"triangles",0);L(this,"geos",[]);L(this,"mats");L(this,"pelvis");L(this,"torso");L(this,"neck");L(this,"head",new me);L(this,"headMeshes",[]);L(this,"upperArm",[]);L(this,"forearm",[]);L(this,"hand",[]);L(this,"finger",[]);L(this,"thigh",[]);L(this,"shin",[]);L(this,"foot",[]);L(this,"fpHidden",[]);this.mats=t,this.group.matrixAutoUpdate=!0,this.build(e)}dispose(){for(const t of this.geos)t.dispose();this.geos.length=0,this.group.clear()}mesh(t,e,n=this.group){const i=t.build();this.geos.push(i),this.triangles+=t.triangles;const r=new Kt(i,e);return r.castShadow=!0,r.receiveShadow=!0,r.frustumCulled=!1,n.add(r),r}build(t){const e=this.mats.matte,n=new Et(t||"#f97316");{const i=new sn;i.loft([ye(-.115,.115,.08,8,-.005),ye(-.05,.16,.105,8,-.005),ye(.04,.158,.105,8,0),ye(.1,.146,.098,8,.004)],[Yt.shorts,Yt.shorts,Yt.shortsDark],!0,!0),i.box(0,.075,-.118,.2,.085,.06,Yt.pack,.12,0,0),i.box(0,.08,-.152,.11,.045,.012,n,.12,0,0),i.loft([ye(.06,.153,.105,8,.002),ye(.092,.151,.103,8,.004)],Yt.strap,!1,!1),this.pelvis=this.mesh(i,e)}{const i=new sn,r=Yt.jersey;i.loft([ye(.055,.152,.104,8,0),ye(.19,.15,.1,8,.004),ye(.3,.168,.112,8,.01),ye(.375,.178,.118,8,.012),ye(.455,.186,.106,8,.006),ye(.515,.12,.078,8,-.004),ye(.545,.062,.06,8,-.002)],[Yt.jerseyShade,r,Yt.band,r,r,Yt.jerseyShade],!0,!0),this.torso=this.mesh(i,e),this.fpHidden.push(this.torso)}{const i=new sn;i.tube(at(0,-.02,0),at(0,$t.neck+.04,0),.05,.046,6,Yt.skin),this.neck={mesh:this.mesh(i,e),rest:1},this.fpHidden.push(this.neck.mesh)}{const i=new sn;i.loft([ye(-.118,.04,.045,8,.022),ye(-.075,.07,.078,8,.008),ye(-.015,.084,.094,8,.002),ye(.045,.086,.096,8,0)],Yt.skin,!0,!0),i.box(0,-.03,.098,.022,.034,.024,Yt.skin,-.25,0,0);const r=[ye(-.012,.116,.134,10,-.012,.05,-.055),ye(.052,.118,.137,10,-.012,.02,-.01),ye(.108,.098,.115,10,-.014,.004,0),ye(.142,.052,.066,10,-.014,0,0)];i.loft(r,[Yt.helmetDark,Yt.helmet,Yt.helmet],!1,!0),i.loft([ye(-.012,.116,.134,10,-.012,.05,-.055),ye(-.012,.08,.092,10,-.004,.05,-.055)],Yt.helmetDark,!1,!1),i.box(0,.143,-.012,.03,.008,.12,n),i.box(0,.119,.078,.03,.008,.08,n,.6,0,0),i.box(0,.108,-.106,.03,.008,.1,n,-.72,0,0);for(const c of[-1,1])i.box(c*.052,.128,0,.022,.014,.075,Yt.helmetDark,0,0,-c*.42);i.loft([bn(.108,.078,.058,.07,.2),bn(.16,.07,.05,.059,.2),bn(.196,.05,.044,.05,.2)],Yt.helmet,!0,!0);for(const c of[-1,1])i.box(c*.082,-.058,.012,.006,.105,.014,Yt.strap,-.22,0,c*.2);i.box(0,.008,.094,.168,.012,.022,Yt.lensFrame);for(const c of[-1,1])i.box(c*.086,0,.05,.006,.018,.09,Yt.lensFrame);const a=this.mesh(i,e,this.head),o=new sn;o.box(0,-.016,.101,.156,.044,.014,Yt.lens);for(const c of[-1,1])o.box(c*.081,-.016,.086,.014,.04,.03,Yt.lens,0,c*.5,0);const l=this.mesh(o,this.mats.metal,this.head);this.headMeshes.push(a,l),this.fpHidden.push(a,l),this.group.add(this.head)}for(let i=0;i<2;i++){const r=new sn;r.blob(0,0,0,.066,Yt.jersey,1,1,1,0),r.tube(at(0,0,0),at(0,$t.upperArm,0),.054,.043,6,Yt.jersey,{caps:!1}),r.blob(0,$t.upperArm,0,.046,Yt.jerseyShade,1,1,1,0),this.upperArm.push({mesh:this.mesh(r,e),rest:$t.upperArm});const a=new sn;a.tube(at(0,0,0),at(0,$t.forearm-.055,0),.043,.033,6,Yt.jersey,{caps:!1}),a.tube(at(0,$t.forearm-.055,0),at(0,$t.forearm+.004,0),.036,.033,6,Yt.gloveDark),this.forearm.push({mesh:this.mesh(a,e),rest:$t.forearm});const o=i===0?1:-1,l=new sn;l.box(0,.04,.004,.09,.08,.034,Yt.glove,.1,0,0),l.box(0,.088,-.022,.09,.04,.056,Yt.glove,.3,0,0),l.box(0,.07,-.052,.086,.05,.022,Yt.gloveDark,0,0,0),l.box(o*.05,.05,-.03,.022,.06,.026,Yt.gloveDark,.5,0,0),l.box(0,.06,.023,.05,.03,.006,n,.1,0,0);const c=this.mesh(l,e);this.hand.push(c);const h=new sn;h.box(0,.036,0,.02,.072,.018,Yt.gloveDark);const d=this.mesh(h,e,c);d.position.set(o*.03,.092,-.004),this.finger.push(d)}for(let i=0;i<2;i++){const r=new sn;r.blob(0,0,0,.092,Yt.shorts,1,1,1,0),r.tube(at(0,0,0),at(0,.33,0),.09,.07,6,Yt.shorts,{caps:!1}),r.tube(at(0,.3,0),at(0,.345,0),.074,.073,6,Yt.shortsDark,{caps:!0}),r.tube(at(0,.33,0),at(0,$t.thigh,0),.056,.052,6,Yt.skin,{caps:!1}),this.thigh.push({mesh:this.mesh(r,e),rest:$t.thigh});const a=new sn;a.blob(0,0,0,.056,Yt.skin,1,1,1,0),a.loft([ye(-.06,.05,.03,6,.04),ye(-.01,.062,.036,6,.045),ye(.07,.058,.032,6,.036),ye(.14,.046,.024,6,.03)],Yt.pad,!0,!0),a.tube(at(0,0,0),at(0,.13,-.006),.052,.058,6,Yt.skin,{caps:!1}),a.tube(at(0,.13,-.006),at(0,.33,0),.058,.04,6,Yt.skin,{caps:!1}),a.tube(at(0,.32,0),at(0,$t.shin+.01,0),.043,.041,6,Yt.sock),this.shin.push({mesh:this.mesh(a,e),rest:$t.shin});const o=new sn,l=-.086;o.loft([bn(-.08,.04,l,l+.02,.25),bn(0,.05,l,l+.02,.2),bn(.12,.053,l,l+.02,.2),bn(.2,.036,l,l+.018,.3)],Yt.sole,!0,!0),o.loft([bn(-.076,.036,l+.02,l+.078,.3),bn(-.02,.044,l+.02,l+.1,.3),bn(.04,.047,l+.02,l+.086,.3),bn(.12,.049,l+.02,l+.056,.3),bn(.19,.034,l+.018,l+.04,.3)],Yt.shoe,!0,!0),o.box(0,l+.072,.055,.05,.012,.07,Yt.sock,.42,0,0),this.foot.push(this.mesh(o,e))}}setFirstPerson(t){for(const e of this.fpHidden){const n=e===this.headMeshes[1];e.material=t?this.mats.shadowOnly:n?this.mats.metal:this.mats.matte}}solveRide(t,e){const n=e.j,i=e.q,r=pe(t.crouch,0,1),a=pe(t.shift,-1,1),o=Math.max(0,-a),l=Math.max(0,a),c=pe(t.lean,-1,1),h=pe(t.pedal,0,1),d=pe(t.handsOff,0,1);for(let O=0;O<2;O++){const N=O===0?1:-1,Q=O===0?t.pedalL:t.pedalR,Y=O===0?t.footPitchL:t.footPitchR,ot=i[O===0?ge.footL:ge.footR];Wr.set(Y,N*(.1+.05*Math.abs(c)),0,"YXZ"),ot.setFromEuler(Wr),Te.set(N*.004,.009+$t.ankleHeight,-.085).applyQuaternion(ot),n[O===0?_t.anL:_t.anR].copy(Q).add(Te)}for(let O=0;O<2;O++){const N=O===0?1:-1,Q=O===0?t.gripL:t.gripR,Y=O===0?t.restGripL:t.restGripR,ot=i[O===0?ge.handL:ge.handR],lt=n[O===0?_t.wrL:_t.wrR],G=.3+.25*r-.2*o;bs.copy(t.barRight),Hr.copy(t.barFwd).multiplyScalar(Math.cos(G)).addScaledVector(t.barUp,-Math.sin(G)),Ii(ot,Hr,bs),Te.set(0,-.068,$t.wristUp).applyQuaternion(ot),lt.copy(Q).add(Te),d>.001&&(bs.set(-1,0,0),Hr.set(N*-.12,-.5,.86),Ii(Ui,Hr,bs),tr.copy(Y).add(Rn.set(N*.03,.13,-.15)),Te.set(0,-.068,$t.wristUp).applyQuaternion(Ui),tr.add(Te),lt.lerp(tr,d),ot.slerp(Ui,d))}const u=Math.sin(t.crankAngle)*.014*h,f=n[_t.pelvis];f.set(c*.05+u,t.bb.y+.75-.2*r-.15*o+.02*l+.035*h+.05*t.airExtend-.08*t.airTuck+t.heave,t.bb.z-.185-.03*r-.27*o+.17*l+.045*h-.04*d+Math.min(0,t.pitchComp)*.4);{const O=Hn(t.saddleRearZ-.1,t.saddleRearZ+.02,f.z),N=Qi(t.rearTyreTopY+.165,t.saddleTop.y+.115,O);f.y<N&&(f.y=N)}let g=.7+.3*r-.2*o+.24*l+.04*h+t.pitchComp-.1*d-.12*t.airExtend;g=pe(g,.05,1.35);const v=-c*.15+t.rollComp+Math.cos(t.crankAngle)*.03*h,m=t.yawComp+t.steer*.18+c*.12,p=$t.torso-.035*r,_=zg.set(0,Math.cos(g),Math.sin(g)).applyAxisAngle(zc,v),M=n[_t.chest];M.copy(f).addScaledVector(_,p);const x=($t.thigh+$t.shin)*.985,P=($t.upperArm+$t.forearm)*.985,w=Hg,A=Gg,R=Wg;for(let O=0;O<6;O++){_.subVectors(M,f).normalize(),w.set(Math.cos(m),0,-Math.sin(m)),w.addScaledVector(_,-w.dot(_)).normalize(),R.set(0,1,0).lerp(_,.5).normalize(),A.set(Math.cos(m*.35),0,-Math.sin(m*.35)),A.addScaledVector(R,-A.dot(R)).normalize();for(let Q=0;Q<2;Q++){const Y=Q===0?1:-1,ot=n[Q===0?_t.hipL:_t.hipR];ot.copy(f).addScaledVector(A,Y*$t.hipHalf).addScaledVector(R,-.02);const lt=n[Q===0?_t.anL:_t.anR];Te.subVectors(lt,ot);const G=Te.length();G>x&&(Te.multiplyScalar((G-x)/G*.6),f.add(Te),M.add(Te))}for(let Q=0;Q<2;Q++){const Y=Q===0?1:-1,ot=n[Q===0?_t.shL:_t.shR];ot.copy(M).addScaledVector(w,Y*$t.shoulderHalf).addScaledVector(_,-.012);const lt=n[Q===0?_t.wrL:_t.wrR];Te.subVectors(lt,ot);const G=Te.length();G>P&&(Te.multiplyScalar((G-P)/G*.7),M.add(Te),f.addScaledVector(Te,.3))}Te.subVectors(M,f);const N=Te.length();N>1e-5&&M.copy(f).addScaledVector(Te,p/N)}_.subVectors(M,f).normalize(),w.set(Math.cos(m),0,-Math.sin(m)),Ii(i[ge.chest],_,w),R.set(0,1,0).lerp(_,.5).normalize(),A.set(Math.cos(m*.35),0,-Math.sin(m*.35)),Ii(i[ge.pelvis],R,A),w.set(1,0,0).applyQuaternion(i[ge.chest]);const y=Vg.set(0,0,1).applyQuaternion(i[ge.chest]);A.set(1,0,0).applyQuaternion(i[ge.pelvis]),R.set(0,1,0).applyQuaternion(i[ge.pelvis]);for(let O=0;O<2;O++){const N=O===0?1:-1,Q=c*N<0?Math.abs(c):0,Y=c*N>0?Math.abs(c):0,ot=n[O===0?_t.hipL:_t.hipR];ot.copy(f).addScaledVector(A,N*$t.hipHalf).addScaledVector(R,-.02);const lt=n[O===0?_t.anL:_t.anR];mn.set(N*(.16+.3*Q+.12*Y+.12*r+.1*d),.2,1),Hc(ot,lt,$t.thigh,$t.shin,mn,n[O===0?_t.knL:_t.knR]);const G=n[O===0?_t.shL:_t.shR];G.copy(M).addScaledVector(w,N*$t.shoulderHalf).addScaledVector(_,-.012);const z=n[O===0?_t.wrL:_t.wrR];mn.copy(w).multiplyScalar(N*(.8+.3*r+.2*l-.45*Y)).addScaledVector(y,-.6+.2*l-.2*Y).addScaledVector(Oc,-.5+.18*Q-.6*Y+.25*l),Hc(G,z,$t.upperArm,$t.forearm,mn,n[O===0?_t.elL:_t.elR])}const b=n[_t.neckBase];b.copy(M).addScaledVector(_,.032).addScaledVector(y,.006),Wr.set(.1,pe(t.steer*.55+c*.22,-.7,.7),-c*.08,"YXZ"),Ui.setFromEuler(Wr),Vr.copy(t.tilt).invert();const C=2*Math.acos(pe(Math.abs(t.tilt.w),0,1)),B=1-Hn(.95,1.7,C);Gr.identity().slerp(Vr,B).multiply(Ui);const H=i[ge.head];H.copy(i[ge.chest]).rotateTowards(Gr,1.2);const U=Xg.set(0,1,0).applyQuaternion(H),I=qg.set(0,0,1).applyQuaternion(H),F=n[_t.headBase];Rn.copy(_).multiplyScalar(.5).addScaledVector(U,.5).addScaledVector(y,.12).normalize(),F.copy(b).addScaledVector(Rn,$t.neck),n[_t.head].copy(F).addScaledVector(U,$t.headUp).addScaledVector(I,.018),e.eye.copy(n[_t.head]).addScaledVector(U,.012).addScaledVector(I,.1),e.cam.copy(M).add(Rn.set(0,Yg,Zg))}solveCrash(t,e,n,i){const r=i.j,a=i.q,o=n.j[_t.pelvis],l=.72,c=.125,h=Math.max(c+.2,o.y),d=(c-h+4.9*l*l)/l;let u;if(t<l)u=h+d*t-4.9*t*t;else{const Y=t-l;u=c+.07*Math.abs(Math.sin(Y*9))*Math.exp(-Y*6.5)}const f=1-Math.exp(-2.5*t),g=r[_t.pelvis];g.set(o.x+e*.72*f,u,o.z+1.85*f);const v=pe(t/.95,0,1),m=.5*(v*v*(3-2*v))+.5*(1-(1-v)*(1-v)),p=Qi(.7,Math.PI*1.5,m),_=e*.4*m,M=Math.sin(t*7.5)*.3*(1-m);Ui.setFromAxisAngle(Oc,_),Vr.setFromAxisAngle(zc,M),Gr.setFromAxisAngle(Og,p);const x=Ui.multiply(Vr).multiply(Gr).clone(),P=Hn(.22,.58,t)*(1-Hn(.62,1.05,t)),w=Hn(.62,1.05,t),A=Math.max(0,1-P-w),R=(1-m)*.22,y=(Y,ot,lt)=>{const G=jg[Y],z=Jg[Y],K=Qg[Y];return lt.set(G[0]*A+z[0]*P+K[0]*w+Math.sin(t*13+ot)*R,G[1]*A+z[1]*P+K[1]*w+Math.cos(t*11+ot*1.7)*R*.6,G[2]*A+z[2]*P+K[2]*w+Math.sin(t*9+ot*2.3)*R),e<0&&(lt.x=-lt.x),lt.normalize().applyQuaternion(x)},C=e<0?1:0,B=new D(1,0,0).applyQuaternion(x),H=new D(0,0,1).applyQuaternion(x),U=y(0,.3,new D),I=r[_t.chest];I.copy(g).addScaledVector(U,$t.torso),Ii(a[ge.chest],U,B),Ii(a[ge.pelvis],Te.copy(U).lerp(tr.set(0,1,0).applyQuaternion(x),.5),B);const F=new D(1,0,0).applyQuaternion(a[ge.chest]),O=y(1,1.1,new D);r[_t.neckBase].copy(I).addScaledVector(U,.032),r[_t.headBase].copy(r[_t.neckBase]).addScaledVector(O,$t.neck),r[_t.head].copy(r[_t.headBase]).addScaledVector(O,$t.headUp),Nr(a[ge.head],O,H);for(let Y=0;Y<2;Y++){const ot=Y===0?1:-1,lt=Y===C?0:1,G=r[Y===0?_t.shL:_t.shR],z=r[Y===0?_t.elL:_t.elR],K=r[Y===0?_t.wrL:_t.wrR];G.copy(I).addScaledVector(F,ot*$t.shoulderHalf).addScaledVector(U,-.012);const $=y(2+lt*2,2+Y,Rn);z.copy(G).addScaledVector($,$t.upperArm);const it=y(3+lt*2,3.1+Y,Rn);K.copy(z).addScaledVector(it,$t.forearm),Nr(a[Y===0?ge.handL:ge.handR],it,H);const dt=r[Y===0?_t.hipL:_t.hipR],wt=r[Y===0?_t.knL:_t.knR],xt=r[Y===0?_t.anL:_t.anR];dt.copy(g).addScaledVector(B,ot*$t.hipHalf).addScaledVector(U,-.02);const Nt=y(6+lt*2,4.2+Y,Rn);wt.copy(dt).addScaledVector(Nt,$t.thigh);const Tt=y(7+lt*2,5.3+Y,Rn);xt.copy(wt).addScaledVector(Tt,$t.shin),vn.copy(Tt).multiplyScalar(-1),Nr(a[Y===0?ge.footL:ge.footR],vn,_i.copy(H).addScaledVector(Nt,.4))}for(let Y=0;Y<As;Y++){const ot=Kg[Y];r[Y].y<ot&&(r[Y].y=ot)}const N=Te.set(0,1,0).applyQuaternion(a[ge.head]),Q=tr.set(0,0,1).applyQuaternion(a[ge.head]);i.eye.copy(r[_t.head]).addScaledVector(N,.012).addScaledVector(Q,.1),i.cam.copy(i.eye)}applyPose(t,e,n){const i=t.j,r=t.q;this.pelvis.position.copy(i[_t.pelvis]),this.pelvis.quaternion.copy(r[ge.pelvis]),Te.subVectors(i[_t.chest],i[_t.pelvis]);const a=Te.length();bs.set(1,0,0).applyQuaternion(r[ge.chest]),Ii(this.torso.quaternion,Te,bs),this.torso.position.copy(i[_t.pelvis]),this.torso.scale.set(1,a/$t.torso,1),Qa.set(0,0,1).applyQuaternion(r[ge.chest]),this.poseSegment(this.neck,i[_t.neckBase],i[_t.headBase],Qa,$t.neck),this.head.position.copy(i[_t.head]),this.head.quaternion.copy(r[ge.head]);for(let o=0;o<2;o++){const l=i[o===0?_t.shL:_t.shR],c=i[o===0?_t.elL:_t.elR],h=i[o===0?_t.wrL:_t.wrR];Rn.copy(l).add(h).multiplyScalar(.5),mn.subVectors(c,Rn),mn.lengthSq()<1e-6&&mn.copy(Qa).multiplyScalar(-1),this.poseSegment(this.upperArm[o],l,c,mn,$t.upperArm),this.poseSegment(this.forearm[o],c,h,mn,$t.forearm),this.hand[o].position.copy(h),this.hand[o].quaternion.copy(r[o===0?ge.handL:ge.handR]);const d=this.finger[o],u=pe(e,0,1)*(1-n);d.rotation.x=Qi(-1.25,-.28,u)+n*.7,d.scale.set(1,Qi(.62,1,Math.max(u,n)),1);const f=i[o===0?_t.hipL:_t.hipR],g=i[o===0?_t.knL:_t.knR],v=i[o===0?_t.anL:_t.anR];Rn.copy(f).add(v).multiplyScalar(.5),mn.subVectors(g,Rn),mn.lengthSq()<1e-6&&mn.set(0,0,1).applyQuaternion(r[ge.pelvis]),this.poseSegment(this.thigh[o],f,g,mn,$t.thigh),this.poseSegment(this.shin[o],g,v,mn,$t.shin),this.foot[o].position.copy(v),this.foot[o].quaternion.copy(r[o===0?ge.footL:ge.footR])}}poseSegment(t,e,n,i,r){vn.subVectors(n,e);const a=vn.length();Nr(t.mesh.quaternion,vn,i),t.mesh.position.copy(e),t.mesh.scale.set(1,Math.max(.05,a/r),1)}}const Yg=-.075,Zg=-.05,Kg=(()=>{const s=new Array(As).fill(.05);return s[_t.pelvis]=.115,s[_t.chest]=.11,s[_t.neckBase]=.1,s[_t.headBase]=.11,s[_t.head]=.135,s[_t.shL]=s[_t.shR]=.07,s[_t.elL]=s[_t.elR]=.05,s[_t.wrL]=s[_t.wrR]=.045,s[_t.hipL]=s[_t.hipR]=.1,s[_t.knL]=s[_t.knR]=.065,s[_t.anL]=s[_t.anR]=.075,s})(),jg=[[0,1,.14],[0,1,-.2],[.4,.7,.6],[.15,.6,.8],[-.45,.5,.75],[-.1,.35,.95],[.22,-.9,.35],[.1,-.6,-.8],[-.26,-.95,-.1],[-.1,-.75,-.65]],Jg=[[0,.95,.32],[0,.9,.4],[.65,.1,.75],[-.3,.6,.7],[-.7,-.2,.6],[.2,.7,.6],[.26,-.45,.85],[0,-.85,-.5],[-.3,-.7,.65],[0,-.6,-.8]],Qg=[[.04,1,0],[.12,1,.02],[.86,.5,-.1],[.25,.95,-.04],[-.72,-.66,-.09],[-.3,-.95,-.03],[.28,-.95,-.05],[.12,-.99,-.03],[-.3,-.72,.62],[-.05,-.72,-.69]],Fi=new D,tv=new D,Vc=new Ne,Gc=new Ne,ev=new Ne,Wc=new tn,nv=new D,to=new D(1,0,0),iv=new D(0,0,1),Ss=new D,Ni=new D,Xc=new D,qc=new se;function Xr(s,t,e){Ni.subVectors(e,t);const n=Ni.length();return n<1e-6?0:(Ni.multiplyScalar(1/n),Ss.set(1,0,0).addScaledVector(Ni,-Ni.x),Ss.lengthSq()<1e-8&&Ss.set(0,0,1),Ss.normalize(),Xc.crossVectors(Ss,Ni),qc.makeBasis(Ss,Ni,Xc),s.quaternion.setFromRotationMatrix(qc),s.position.copy(t),n)}function qr(s){let t=(s+Math.PI)%(Math.PI*2);return t<0&&(t+=Math.PI*2),t-Math.PI}function Bi(s,t,e,n){return s+(t-s)*(1-Math.exp(-e*n))}class $h{constructor(t,e,n){L(this,"root",new me);L(this,"wheelPivot",new me);L(this,"bikeBody",new me);L(this,"mats");L(this,"rig");L(this,"rider");L(this,"spec");L(this,"upgrades");L(this,"livery");L(this,"firstPerson",!1);L(this,"last",null);L(this,"appliesSinceUpdate",0);L(this,"settled",!1);L(this,"coast",1);L(this,"pedal",0);L(this,"handsOff",0);L(this,"air",0);L(this,"heave",0);L(this,"heaveVel",0);L(this,"pivotY",0);L(this,"pivotZ",0);L(this,"crankShown",0);L(this,"prevCrank",0);L(this,"brake",0);L(this,"wasCrashed",!1);L(this,"fallDir",1);L(this,"haveRidePose",!1);L(this,"rideInput",Bg());L(this,"poseLocal",new zr);L(this,"poseRide",new zr);L(this,"poseCrash",new zr);L(this,"poseFinal",new zr);L(this,"chassisMatrix",new se);L(this,"chassisQuat",new Ne);L(this,"camRest",new D);this.spec=t,this.upgrades=e,this.livery=n,this.mats=kg(),this.root.rotation.order="YXZ",this.wheelPivot.rotation.order="YXZ",this.root.add(this.wheelPivot),this.wheelPivot.add(this.bikeBody),this.rebuild(t,e,n)}rebuild(t,e,n){if(this.spec=t,this.upgrades=e,this.livery=n,this.rig){this.bikeBody.remove(this.rig.chassis);for(const i of this.rig.geos)i.dispose()}this.rider&&(this.root.remove(this.rider.group),this.rider.dispose()),this.rig=Ng(t,e,n,this.mats),this.bikeBody.add(this.rig.chassis),this.rider=new $g(this.mats,n.accentColor),this.root.add(this.rider.group),this.rider.setFirstPerson(this.firstPerson),this.haveRidePose=!1,this.computeRestCam(),this.last?(this.applyState(this.last),this.appliesSinceUpdate=Math.max(0,this.appliesSinceUpdate-1)):(this.applyState(cv),this.last=null,this.appliesSinceUpdate=0,this.settled=!1)}dispose(){for(const t of this.rig.geos)t.dispose();this.rider.dispose(),this.mats.paint.dispose(),this.mats.metal.dispose(),this.mats.matte.dispose(),this.mats.shadowOnly.dispose()}setFirstPerson(t){this.firstPerson=t,this.rider.setFirstPerson(t)}getHelmetWorldTransform(t,e){this.root.updateMatrixWorld(!0),t.copy(this.poseFinal.cam).applyMatrix4(this.root.matrixWorld),this.root.getWorldQuaternion(e)}getTriangleCount(){return this.rig.triangles+this.rider.triangles}update(t){const e=this.last;if(this.appliesSinceUpdate=0,!e||!(t>0))return;const n=Math.min(t,.1),i=this.targets(e);if(!this.settled){this.snapTo(i),this.settled=!0;return}this.coast=Bi(this.coast,i.coast,i.coast>this.coast?5:12,n),this.pedal=Bi(this.pedal,i.pedal,6,n),this.handsOff=Bi(this.handsOff,i.handsOff,i.handsOff>this.handsOff?20:13,n),this.air=Bi(this.air,i.air,9,n),this.brake=Bi(this.brake,i.brake,18,n),this.pivotY=Bi(this.pivotY,i.pivotY,16,n),this.pivotZ=Bi(this.pivotZ,i.pivotZ,16,n);const r=pe(-be(e.suspensionVel)*.03,-.07,.05)*(e.crashed?0:1),a=170,o=17;this.heaveVel+=(a*(r-this.heave)-o*this.heaveVel)*n,this.heave=pe(this.heave+this.heaveVel*n,-.1,.08);const l=be(e.crankAngle);this.crankShown+=qr(l-this.crankShown)*(1-this.coast)*(1-Math.exp(-10*n));const c=Math.round(this.crankShown/Math.PI)*Math.PI;this.crankShown+=(c-this.crankShown)*this.coast*(1-Math.exp(-7*n))}targets(t){const e=this.spec.wheelbase*.5,n=pe(be(t.pedalCadence),0,1);let i=t.grounded?0:this.rig.comHeight,r=0;return t.grounded&&t.pivotMode==="rear"?(r=-e,i=this.spec.wheelRadius):t.grounded&&t.pivotMode==="front"&&(r=e,i=this.spec.wheelRadius),{coast:n<.05?1:0,pedal:n,handsOff:t.barspinActive?1:0,air:t.grounded?0:1,brake:pe(be(t.brakeInput),0,1),pivotY:i,pivotZ:r}}snapTo(t){this.coast=t.coast,this.pedal=t.pedal,this.handsOff=t.handsOff,this.air=t.air,this.brake=t.brake,this.pivotY=t.pivotY,this.pivotZ=t.pivotZ,this.heave=0,this.heaveVel=0}applyPhysicsState(t){this.applyState(t)}applyState(t){const e=this.rig;this.last=t,this.appliesSinceUpdate++;const n=this.appliesSinceUpdate>2||!this.settled,i=this.targets(t);n&&this.snapTo(i);const r=be(t.pitch),a=be(t.roll),o=be(t.whipAngle),l=be(t.tabletopAmount),c=be(t.steerAngle),h=be(t.barspinAngle),d=pe(be(t.frontCompression),0,1),u=pe(be(t.rearCompression),0,1),f=!!t.crashed,g=f?Math.max(0,be(t.crashTimer)):0;f&&!this.wasCrashed&&(this.fallDir=a>.04?1:a<-.04?-1:c>.02?1:c<-.02?-1:1),!f&&this.wasCrashed&&(this.snapTo(i),this.crankShown=Math.round(be(t.crankAngle)/Math.PI)*Math.PI),this.wasCrashed=f,this.root.position.set(be(t.x),be(t.y),be(t.z)),this.root.rotation.set(0,be(t.yaw),0);let v=this.pivotY,m=this.pivotZ;Wc.set(-r,o*.72,a+l*.92+o*.32,"YXZ"),this.wheelPivot.quaternion.setFromEuler(Wc);let p=0,_=c+h;if(f){const I=Hn(0,.34,g),F=pe(g/.46,0,1);let O=1.3*F*F;g>.46&&(O-=.07*Math.sin((g-.46)*17)*Math.exp(-(g-.46)*7)),Vc.copy(this.wheelPivot.quaternion).slerp(ev,I),Gc.setFromAxisAngle(iv,this.fallDir*O),this.wheelPivot.quaternion.copy(Gc).multiply(Vc),v=Qi(v,0,I),m=Qi(m,0,I),p=.1*Math.sin(Math.min(Math.PI,g*5.5))+.028*I,_=Qi(qr(_),this.fallDir*-.62,Hn(.05,.5,g))}this.wheelPivot.position.set(0,v,m),this.bikeBody.position.set(0,-v+p,-m);const M=e.travelFront*d,x=e.travelRear*u,P=M*Math.sin(e.headAngle);e.forkLower.position.y=M;const w=x>0?Math.asin(pe(x/e.swingArmLen,-.8,.8)):0;if(e.swingarm.rotation.x=w,e.chassis.position.y=-(P+x)*.5,e.chassis.rotation.x=(P-x)/this.spec.wheelbase,e.shockBody&&e.shockShaft){Fi.copy(e.shockArmEye).sub(e.swingPivot).applyAxisAngle(to,w).add(e.swingPivot);const I=Xr(e.shockBody,e.shockFrameEye,Fi);if(Xr(e.shockShaft,Fi,e.shockFrameEye),e.shockCoil){const F=Math.max(.02,I-e.shockBodyLen*.7-.022);e.shockCoil.scale.y=F/e.coilRestLen}}Fi.copy(e.chainCogTop).sub(e.swingPivot).applyAxisAngle(to,w).add(e.swingPivot),e.chainTop.scale.y=Xr(e.chainTop,e.chainRingTop,Fi),Fi.copy(e.chainPulley).sub(e.swingPivot).applyAxisAngle(to,w).add(e.swingPivot),e.chainBottom.scale.y=Xr(e.chainBottom,e.chainRingBottom,Fi),e.steerSpin.rotation.y=_;const A=be(t.wheelSpin);e.frontWheel.rotation.x=A,e.rearWheel.rotation.x=A;const R=f?0:this.brake;e.leverL.rotation.y=R*.26,e.leverR.rotation.y=-R*.26;const y=be(t.crankAngle);if(n){const I=Math.round(y/Math.PI)*Math.PI;this.crankShown=y+(I-y)*this.coast}else{const I=y-this.prevCrank;Math.abs(I)<2&&(this.crankShown+=I*(1-this.coast))}this.prevCrank=y;const b=this.crankShown;e.crank.rotation.x=b;const C=this.rideInput,B=Math.sin(b),H=Math.cos(b);C.pedalR.set(e.bb.x-e.pedalX,e.bb.y-e.crankLen*B,e.bb.z+e.crankLen*H),C.pedalL.set(e.bb.x+e.pedalX,e.bb.y+e.crankLen*B,e.bb.z-e.crankLen*H);const U=this.pedal;if(C.footPitchR=.03-.12*H+.1*B*U,C.footPitchL=.03+.12*H-.1*B*U,e.pedalR.position.copy(C.pedalR),e.pedalL.position.copy(C.pedalL),e.pedalR.rotation.x=f?.4:C.footPitchR,e.pedalL.rotation.x=f?-.3:C.footPitchL,this.wheelPivot.updateMatrix(),this.bikeBody.updateMatrix(),e.chassis.updateMatrix(),this.chassisMatrix.multiplyMatrices(this.wheelPivot.matrix,this.bikeBody.matrix).multiply(e.chassis.matrix),this.chassisMatrix.decompose(tv,this.chassisQuat,nv),!f||!this.haveRidePose){this.fillRideInput(t,c+h,r,a,o,l,e.travelRear*u),this.rider.solveRide(C,this.poseLocal);const I=this.poseLocal.cam,F=this.poseLocal.j[_t.chest];I.x=this.camRest.x+(I.x-this.camRest.x)*sv,I.y=this.camRest.y+(I.y-this.camRest.y)*rv,I.z=this.camRest.z+(I.z-this.camRest.z)*av,I.y=Math.max(I.y,F.y-ov),I.z=Math.max(I.z,F.z-lv),this.poseRide.copy(this.poseLocal).transform(this.chassisMatrix,this.chassisQuat),this.haveRidePose=!0}f?(this.rider.solveCrash(g,this.fallDir,this.poseRide,this.poseCrash),this.poseFinal.blend(this.poseRide,this.poseCrash,Hn(0,.22,g)),this.rider.applyPose(this.poseFinal,0,Hn(0,.15,g))):(this.poseFinal.copy(this.poseRide),this.rider.applyPose(this.poseFinal,R,this.handsOff))}computeRestCam(){const t=this.rig,e=this.rideInput;e.bb.copy(t.bb),e.pedalR.set(t.bb.x-t.pedalX,t.bb.y,t.bb.z+t.crankLen),e.pedalL.set(t.bb.x+t.pedalX,t.bb.y,t.bb.z-t.crankLen),e.footPitchR=-.09,e.footPitchL=.15,e.gripL.copy(t.gripL),e.gripR.copy(t.gripR),e.restGripL.copy(t.gripL),e.restGripR.copy(t.gripR),e.barRight.set(-1,0,0),e.barFwd.set(0,0,1),e.barUp.set(0,1,0),e.saddleTop.copy(t.saddleTop),e.saddleRearZ=t.saddleRearZ,e.saddleNoseZ=t.saddleNoseZ,e.rearTyreTopY=t.rearAxle.y+this.spec.wheelRadius,e.rearAxleZ=t.rearAxle.z,e.crouch=e.shift=e.lean=e.pedal=e.crankAngle=0,e.handsOff=e.airExtend=e.airTuck=e.heave=0,e.pitchComp=e.rollComp=e.yawComp=e.steer=0,e.tilt.identity(),this.rider.solveRide(e,this.poseLocal),this.camRest.copy(this.poseLocal.cam)}fillRideInput(t,e,n,i,r,a,o){const l=this.rig,c=this.rideInput;c.bb.copy(l.bb),c.restGripL.copy(l.gripL),c.restGripR.copy(l.gripR),c.gripL.copy(l.gripL).sub(l.crown).applyAxisAngle(l.steerAxis,e).add(l.crown),c.gripR.copy(l.gripR).sub(l.crown).applyAxisAngle(l.steerAxis,e).add(l.crown),c.barRight.set(-1,0,0).applyAxisAngle(l.steerAxis,e),c.barFwd.set(0,0,1).applyAxisAngle(l.steerAxis,e),c.barUp.set(0,1,0).applyAxisAngle(l.steerAxis,e),c.saddleTop.copy(l.saddleTop),c.saddleRearZ=l.saddleRearZ,c.saddleNoseZ=l.saddleNoseZ,c.rearTyreTopY=l.rearAxle.y+o+this.spec.wheelRadius,c.rearAxleZ=l.rearAxle.z;const h=this.air;c.crouch=pe(be(t.crouchAmount),0,1),c.shift=pe(be(t.weightShift),-1,1),c.lean=pe(be(t.leanAngle),-1,1),c.pedal=this.pedal*(1-h),c.crankAngle=this.crankShown,c.handsOff=this.handsOff;const d=pe(-be(t.vy)/7,0,1),u=Hn(.05,.35,be(t.airTime));c.airExtend=h*u*(1-d),c.airTuck=h*d,c.heave=this.heave,c.steer=pe(qr(be(t.steerAngle)),-.8,.8);const f=qr(n),g=1-Hn(.9,1.5,Math.abs(f));c.pitchComp=pe(f,-.8,.8)*(f<0?.7:.5)*g;const v=a*.92+r*.32;c.rollComp=-(v*.62+pe(i,-.9,.9)*.12),c.yawComp=-(r*.72)*.45,c.tilt.copy(this.chassisQuat)}}const sv=.6,rv=.45,av=.5,ov=.09,lv=.07,cv={x:0,y:0,z:0,vy:0,yaw:0,pitch:0,roll:0,steerAngle:0,leanAngle:0,wheelSpin:0,crankAngle:0,frontCompression:0,rearCompression:0,grounded:!0,airTime:0,crouchAmount:0,pivotMode:"center",barspinAngle:0,barspinActive:!1,whipAngle:0,tabletopAmount:0,crashed:!1,crashTimer:0,weightShift:0,pedalCadence:0,brakeInput:0,suspensionVel:0},ns=[{id:"camber_ht",name:"Sprout",category:"Trail hardtail",description:"The bike everyone starts on. No rear shock, nothing to hide behind: light, lively, and honest about your line choice.",cost:0,fullSuspension:!1,dualCrown:!1,wheelRadius:.365,wheelbase:1.19,forkTravel:.13,shockTravel:0,maxSpeed:13.4,pedalPower:8.6,brakePower:16.5,hopPower:8.2,agility:1.18,grip:1.1,stability:1.12,defaultLivery:{primaryColor:"#e9e4d6",accentColor:"#e8552d",forkColor:"#1b1d21",rimColor:"#2a2d33",pattern:"solid"}},{id:"timber_150",name:"Tallgrass 140",category:"Trail full-suspension",description:"A do-everything 140 mm trail bike. Calmer over roots and rocks, more forgiving when a landing goes a bit wrong.",cost:900,fullSuspension:!0,dualCrown:!1,wheelRadius:.37,wheelbase:1.23,forkTravel:.15,shockTravel:.14,maxSpeed:13.9,pedalPower:8.6,brakePower:17.2,hopPower:7.9,agility:1.16,grip:1.22,stability:1.28,defaultLivery:{primaryColor:"#2f6b4f",accentColor:"#f2c94c",forkColor:"#181a1f",rimColor:"#2a2d33",pattern:"stripes"}},{id:"kicker_dj",name:"Popcorn",category:"Dirt jumper",description:"Small, stiff and twitchy. Hops like it is spring-loaded, flips and spins fastest of all — and punishes sloppy landings.",cost:1600,fullSuspension:!1,dualCrown:!1,wheelRadius:.335,wheelbase:1.08,forkTravel:.1,shockTravel:0,maxSpeed:13.2,pedalPower:9.2,brakePower:16.8,hopPower:9.4,agility:1.42,grip:1.08,stability:1.04,defaultLivery:{primaryColor:"#3a2f8f",accentColor:"#ffd23c",forkColor:"#f4f1ea",rimColor:"#ffd23c",pattern:"splatter"}},{id:"enduro_170",name:"Scree 170",category:"Enduro",description:"Long, slack and planted. Carries speed through rock gardens and shrugs off drops that would fold a trail bike.",cost:2800,fullSuspension:!0,dualCrown:!1,wheelRadius:.372,wheelbase:1.27,forkTravel:.17,shockTravel:.17,maxSpeed:14.8,pedalPower:9,brakePower:18.4,hopPower:7.8,agility:1.1,grip:1.32,stability:1.42,defaultLivery:{primaryColor:"#c2452d",accentColor:"#f4f1ea",forkColor:"#1b1d21",rimColor:"#1b1d21",pattern:"racing"}},{id:"ridge_dh200",name:"Anvil",category:"Downhill",description:"Dual-crown fork, 200 mm of travel, and no interest in going uphill. The fastest thing down First Light.",cost:4500,fullSuspension:!0,dualCrown:!0,wheelRadius:.375,wheelbase:1.3,forkTravel:.2,shockTravel:.2,maxSpeed:16.2,pedalPower:9.4,brakePower:19.5,hopPower:7.6,agility:1.04,grip:1.42,stability:1.58,defaultLivery:{primaryColor:"#1d2228",accentColor:"#7bd66a",forkColor:"#111418",rimColor:"#7bd66a",pattern:"racing"}}],$c={2:300,3:700},Yc=[{name:"Oat",livery:{primaryColor:"#e9e4d6",accentColor:"#e8552d",forkColor:"#1b1d21",rimColor:"#2a2d33",pattern:"solid"}},{name:"Night Shift",livery:{primaryColor:"#181d22",accentColor:"#7bd66a",forkColor:"#111418",rimColor:"#7bd66a",pattern:"racing"}},{name:"Moss",livery:{primaryColor:"#2f6b4f",accentColor:"#f2c94c",forkColor:"#1b2024",rimColor:"#2a2d33",pattern:"camo"}},{name:"Hazard",livery:{primaryColor:"#f2b233",accentColor:"#111827",forkColor:"#1f2937",rimColor:"#f2b233",pattern:"stripes"}},{name:"Brick",livery:{primaryColor:"#c2452d",accentColor:"#f4f1ea",forkColor:"#1b1d21",rimColor:"#1b1d21",pattern:"racing"}},{name:"Glacier",livery:{primaryColor:"#3d8fc4",accentColor:"#e8f4fb",forkColor:"#0f172a",rimColor:"#e8f4fb",pattern:"splatter"}}];function Mi(s){return ns.find(t=>t.id===s)??ns[0]}function Yh(s,t){const e=1+(t.fork-1)*.14,n=1+(t.shock-1)*.14,i=1+(t.tires-1)*.12,r=1+(t.brakes-1)*.15;return{...s,forkTravel:s.forkTravel*(1+(t.fork-1)*.08),shockTravel:s.fullSuspension?s.shockTravel*(1+(t.shock-1)*.08):0,maxSpeed:s.maxSpeed*(1+(t.tires-1)*.045+(t.shock-1)*.02),pedalPower:s.pedalPower*(1+(t.tires-1)*.06),brakePower:s.brakePower*r,hopPower:s.hopPower*(1+(t.fork-1)*.065),agility:s.agility*(1+(t.fork-1)*.04),grip:s.grip*i,stability:s.stability*(.5*e+.5*n)}}const Zh="loamline_profile_v3",hv="loamline_profile_v2",da="loamline_replays_v2",Kh={cameraMode:"first_person",postFx:!0,ghost:!0,steeringSensitivity:1,tiltSteering:!1,touchControls:"auto",fov:88,shadows:!0,volume:.7,units:"kmh",showKeyHints:!0};function eo(){const s={},t={};for(const e of ns)s[e.id]={fork:1,shock:1,tires:1,brakes:1},t[e.id]={...e.defaultLivery};return{mudCoins:250,selectedBikeId:"camber_ht",unlockedBikes:["camber_ht"],upgrades:s,liveries:t,completedChallenges:{},bestTimes:{},bestScores:{},bestSplits:{},collectedTags:{},settings:{...Kh}}}function dv(){var s,t;try{const e=localStorage.getItem(Zh);if(!e){const a=eo();try{const o=JSON.parse(localStorage.getItem(hv)??"null");o&&(a.mudCoins=Math.max(a.mudCoins,o.mudCoins??0),(s=o.unlockedBikes)!=null&&s.length&&(a.unlockedBikes=o.unlockedBikes.filter(l=>ns.some(c=>c.id===l))),a.unlockedBikes.length||(a.unlockedBikes=[ns[0].id]),o.selectedBikeId&&a.unlockedBikes.includes(o.selectedBikeId)&&(a.selectedBikeId=o.selectedBikeId),a.upgrades={...a.upgrades,...o.upgrades??{}})}catch{}return a}const n=JSON.parse(e),i=eo(),r={...i,...n,settings:{...Kh,...n.settings??{}},upgrades:{...i.upgrades,...n.upgrades??{}},liveries:{...i.liveries,...n.liveries??{}},completedChallenges:n.completedChallenges??{},bestTimes:n.bestTimes??{},bestScores:n.bestScores??{},bestSplits:n.bestSplits??{},collectedTags:n.collectedTags??{},unlockedBikes:(t=n.unlockedBikes)!=null&&t.length?n.unlockedBikes:["camber_ht"]};return r.unlockedBikes.includes(r.selectedBikeId)||(r.selectedBikeId=r.unlockedBikes[0]),r}catch{return eo()}}function Vn(s){try{localStorage.setItem(Zh,JSON.stringify(s))}catch{}}function Cs(s,t){return s.upgrades[t]??{fork:1,shock:1,tires:1,brakes:1}}function rr(s,t){return s.liveries[t]??{...Mi(t).defaultLivery}}function Tl(){try{const s=localStorage.getItem(da);if(!s)return[];const t=JSON.parse(s);return Array.isArray(t)?t:[]}catch{return[]}}function uv(s){const t=Tl().filter(n=>n.id!==s.id),e=[s,...t].slice(0,4);try{localStorage.setItem(da,JSON.stringify(e))}catch{try{localStorage.setItem(da,JSON.stringify(e.slice(0,2)))}catch{}}return e}function fv(s){const t=Tl().filter(e=>e.id!==s);try{localStorage.setItem(da,JSON.stringify(t))}catch{}return t}const Yi=[{id:"honey_run",name:"HONEY RUN",subtitle:"Flow trail · Golden-hour meadow",difficulty:1,accent:"#ffb347",description:"A mellow flow line through wildflower meadows. Logs to hop, rollers to pump, friendly tabletops and one small drop — everything you need to learn the bike.",parTime:61,medals:{gold:53,silver:61,bronze:73},cargoTagCount:5,challenges:[{id:"hr_bells",title:"Meadow bells",description:"Ring all 5 cowbells on this trail",reward:220,type:"cargo_tags",target:5},{id:"hr_1",title:"Front wheel up",description:"Hold ↓ to lean back and manual for 2 seconds",reward:70,type:"manual_time",target:2},{id:"hr_2",title:"Find the balance point",description:"Manual for 5 seconds — feather ↓ to stay in the sweet spot",reward:130,type:"manual_time",target:5},{id:"hr_3",title:"Nose heavy",description:"Hold ↑ and brake (S) to stoppie for 1 second",reward:95,type:"stoppie_time",target:1},{id:"hr_4",title:"Hop the 15",description:"Bunny hop the 15 cm log (hold Space, release to pop)",reward:60,type:"log_clear",target:1},{id:"hr_5",title:"Hop the 25",description:"Clear the 25 cm log as well",reward:90,type:"log_clear",target:2},{id:"hr_6",title:"Hop the 35",description:"Clear all three logs in one run",reward:130,type:"log_clear",target:3},{id:"hr_7",title:"Free speed",description:"Pump 3 roller backsides (hold Shift going down them)",reward:100,type:"pump_boosts",target:3},{id:"hr_8",title:"Wheels up",description:"Stay in the air for 0.9 seconds",reward:90,type:"air_time",target:.9},{id:"hr_9",title:"Honey Run",description:"Reach the finish arch",reward:150,type:"finish_run",target:1},{id:"hr_10",title:"Sweet time",description:"Finish in under 61 seconds (silver medal pace)",reward:200,type:"finish_time",target:61}]},{id:"red_mesa",name:"RED MESA",subtitle:"Jump line · Desert sunset",difficulty:2,accent:"#ff7a45",description:"Sculpted red-dirt tabletops, gap jumps and a step-down on the rim of a canyon. Carry speed, stay loose, and throw shapes.",parTime:60,medals:{gold:54,silver:60,bronze:72},cargoTagCount:5,challenges:[{id:"rm_bells",title:"Desert bells",description:"Ring all 5 cowbells on this trail",reward:220,type:"cargo_tags",target:5},{id:"rm_1",title:"Send it",description:"Get 2.5 m of air",reward:90,type:"air_height",target:2.5},{id:"rm_2",title:"Hang time",description:"Stay airborne for 1.3 seconds",reward:110,type:"air_time",target:1.3},{id:"rm_3",title:"Sideways",description:"Throw 2 whips (← / → in the air)",reward:110,type:"whip",target:2},{id:"rm_4",title:"Lay it flat",description:"Land a tabletop (hold G in the air)",reward:120,type:"tabletop",target:1},{id:"rm_5",title:"Spin the bars",description:"Land 2 barspins in one run (F in the air)",reward:130,type:"barspin",target:2},{id:"rm_6",title:"Over backwards",description:"Land a backflip (hold ↓ in the air)",reward:190,type:"backflip",target:1},{id:"rm_7",title:"Over forwards",description:"Land a frontflip (hold ↑ in the air)",reward:200,type:"frontflip",target:1},{id:"rm_8",title:"Stack them",description:"Bank a 1,200 point combo on one landing",reward:170,type:"combo_score",target:1200},{id:"rm_9",title:"Clean sheet",description:"Finish with 6 clean landings",reward:180,type:"clean_landings",target:6},{id:"rm_10",title:"Canyon express",description:"Finish in under 60 seconds (silver medal pace)",reward:220,type:"finish_time",target:60},{id:"rm_11",title:"Red Mesa",description:"Score 4,000 points in a single run",reward:220,type:"total_score",target:4e3}]},{id:"mossback",name:"MOSSBACK",subtitle:"Technical singletrack · Old-growth forest",difficulty:3,accent:"#7bd66a",description:"Tight, damp and awkward. Root webs, rock gardens, mud bogs and timber ladder bridges between very solid trees.",parTime:60,medals:{gold:53,silver:60,bronze:72},cargoTagCount:5,challenges:[{id:"mb_bells",title:"Forest bells",description:"Ring all 5 cowbells on this trail",reward:220,type:"cargo_tags",target:5},{id:"mb_1",title:"Mud season",description:"Ride 30 m of mud",reward:90,type:"mud_traverse",target:30},{id:"mb_2",title:"Carpenter",description:"Ride 60 m of timber",reward:110,type:"wood_ride",target:60},{id:"mb_3",title:"Step off",description:"Land 2 drops cleanly",reward:130,type:"drop_stomp",target:2},{id:"mb_4",title:"Trust the tyres",description:"Reach 45 km/h between the trees",reward:110,type:"speed",target:45},{id:"mb_5",title:"Root manual",description:"Manual for 3 seconds",reward:130,type:"manual_time",target:3},{id:"mb_6",title:"Wet brakes",description:"Stoppie for 1.2 seconds",reward:120,type:"stoppie_time",target:1.2},{id:"mb_7",title:"Light feet",description:"Land cleanly 5 times",reward:130,type:"clean_landings",target:5},{id:"mb_8",title:"Mossback",description:"Reach the finish arch",reward:170,type:"finish_run",target:1},{id:"mb_9",title:"No time to look",description:"Finish in under 60 seconds (silver medal pace)",reward:230,type:"finish_time",target:60},{id:"mb_10",title:"Bark untouched",description:"Finish without crashing",reward:280,type:"no_crash_finish",target:1}]},{id:"slate_works",name:"SLATE WORKS",subtitle:"Freeride · Abandoned quarry",difficulty:4,accent:"#ff5a4a",description:"Quarry benches make big drops. Scaffold kickers, a gantry bridge to nowhere, and 13 lost cowbells hanging in awkward places.",parTime:58,medals:{gold:52,silver:58,bronze:69},cargoTagCount:13,challenges:[{id:"sw_1",title:"Ring one",description:"Collect 3 cowbells",reward:100,type:"cargo_tags",target:3},{id:"sw_2",title:"More cowbell",description:"Collect 7 cowbells",reward:180,type:"cargo_tags",target:7},{id:"sw_3",title:"The full herd",description:"Collect all 13 cowbells",reward:400,type:"cargo_tags",target:13},{id:"sw_4",title:"Bench press",description:"Land 3 drops cleanly in one run",reward:150,type:"drop_stomp",target:3},{id:"sw_5",title:"Quarry air",description:"Get 3.5 m of air",reward:130,type:"air_height",target:3.5},{id:"sw_6",title:"Long way down",description:"Stay airborne for 1.5 seconds",reward:140,type:"air_time",target:1.5},{id:"sw_7",title:"Gravel speed",description:"Reach 60 km/h",reward:120,type:"speed",target:60},{id:"sw_8",title:"Slate flip",description:"Land a backflip",reward:220,type:"backflip",target:1},{id:"sw_9",title:"Whip it",description:"Throw 3 whips in one run",reward:140,type:"whip",target:3},{id:"sw_10",title:"Big bank",description:"Bank a 1,500 point combo",reward:200,type:"combo_score",target:1500},{id:"sw_11",title:"Shift change",description:"Finish in under 58 seconds (silver medal pace)",reward:240,type:"finish_time",target:58},{id:"sw_12",title:"Health and safety",description:"Finish without crashing",reward:300,type:"no_crash_finish",target:1}]},{id:"first_light",name:"FIRST LIGHT",subtitle:"Ridge-line descent · Alpine dawn",difficulty:5,accent:"#ffd23c",description:"A kilometre of exposed ridge at sunrise: fast, loose and long, with rock gardens, three big drops and a gap called The Notch.",parTime:90,medals:{gold:82,silver:90,bronze:108},cargoTagCount:5,challenges:[{id:"fl_bells",title:"Summit bells",description:"Ring all 5 cowbells on this trail",reward:220,type:"cargo_tags",target:5},{id:"fl_1",title:"Wake up",description:"Reach 60 km/h",reward:100,type:"speed",target:60},{id:"fl_2",title:"Wide awake",description:"Reach 72 km/h",reward:170,type:"speed",target:72},{id:"fl_3",title:"Thin air",description:"Get 4 m of air",reward:150,type:"air_height",target:4},{id:"fl_4",title:"The Notch",description:"Stay airborne for 1.8 seconds",reward:180,type:"air_time",target:1.8},{id:"fl_5",title:"Ridge rhythm",description:"Pump 6 backsides in one run",reward:150,type:"pump_boosts",target:6},{id:"fl_6",title:"Skyline manual",description:"Manual for 5 seconds",reward:170,type:"manual_time",target:5},{id:"fl_7",title:"Dawn patrol",description:"Throw 4 whips in one run",reward:160,type:"whip",target:4},{id:"fl_8",title:"Sunrise flip",description:"Land a backflip",reward:250,type:"backflip",target:1},{id:"fl_9",title:"Other way",description:"Land a frontflip",reward:260,type:"frontflip",target:1},{id:"fl_10",title:"Big day out",description:"Score 6,000 points in a single run",reward:250,type:"total_score",target:6e3},{id:"fl_11",title:"Before breakfast",description:"Finish in under 90 seconds (silver medal pace)",reward:290,type:"finish_time",target:90},{id:"fl_12",title:"First Light",description:"Finish without crashing",reward:420,type:"no_crash_finish",target:1}]}];function bi(s){return Yi.find(t=>t.id===s)??Yi[0]}const $r={dirt:[.62,.44,.28],mud:[.25,.16,.09],wood:[.76,.58,.36],rock:[.62,.64,.66],metal:[.75,.82,.9],grass:[.5,.56,.3],concrete:[.72,.74,.76],sparkle:[1,.86,.3]};class pv{constructor(){L(this,"object",new me);L(this,"maxClods",260);L(this,"clods");L(this,"clodData");L(this,"clodCount",0);L(this,"clodCursor",0);L(this,"maxDust",220);L(this,"dust");L(this,"dustPos");L(this,"dustCol");L(this,"dustInfo");L(this,"dustData");L(this,"dustCursor",0);L(this,"dummy",new Ve);L(this,"color",new Et);const t=new _a(.5,0),e=new Fe({roughness:.95,flatShading:!0});this.clods=new xl(t,e,this.maxClods),this.clods.instanceColor=new la(new Float32Array(this.maxClods*3),3),this.clods.frustumCulled=!1,this.clods.castShadow=!1,this.clods.count=0,this.clodData=new Float32Array(this.maxClods*10),this.object.add(this.clods),this.dustPos=new Float32Array(this.maxDust*3),this.dustCol=new Float32Array(this.maxDust*3),this.dustInfo=new Float32Array(this.maxDust*2),this.dustData=new Float32Array(this.maxDust*6);const n=new Se;n.setAttribute("position",new Re(this.dustPos,3)),n.setAttribute("color",new Re(this.dustCol,3)),n.setAttribute("info",new Re(this.dustInfo,2));const i=new $e({transparent:!0,depthWrite:!1,uniforms:{uScale:{value:600}},vertexShader:`
        attribute vec2 info;
        attribute vec3 color;
        uniform float uScale;
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          vColor = color;
          vAlpha = info.y;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = info.x * uScale / max(0.5, -mv.z);
          gl_Position = projectionMatrix * mv;
        }
      `,fragmentShader:`
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          vec2 c = gl_PointCoord - 0.5;
          float d = dot(c, c) * 4.0;
          if (d > 1.0) discard;
          gl_FragColor = vec4(vColor, vAlpha * (1.0 - d) * (1.0 - d));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `});this.dust=new Oh(n,i),this.dust.frustumCulled=!1,this.object.add(this.dust);for(let r=0;r<this.maxDust;r++)this.dustData[r*6+3]=1e9}emit(t,e,n,i,r,a,o,l=1){const[c,h,d]=$r[o]??$r.dirt;if(o!=="mud"&&o!=="sparkle"){const u=this.dustCursor;this.dustCursor=(this.dustCursor+1)%this.maxDust,this.dustPos[u*3]=t+(Math.random()-.5)*.3,this.dustPos[u*3+1]=e+Math.random()*.15,this.dustPos[u*3+2]=n+(Math.random()-.5)*.3;const f=.25+Math.random()*.2;this.dustCol[u*3]=c+(1-c)*f,this.dustCol[u*3+1]=h+(1-h)*f,this.dustCol[u*3+2]=d+(1-d)*f,this.dustData[u*6]=i+(Math.random()-.5)*.8,this.dustData[u*6+1]=.3+Math.random()*.5*l,this.dustData[u*6+2]=a+(Math.random()-.5)*.8,this.dustData[u*6+3]=0,this.dustData[u*6+4]=.7+Math.random()*.7,this.dustData[u*6+5]=(.22+Math.random()*.22)*l}(o==="mud"||Math.random()<.3*l)&&this.spawnClod(t,e,n,i,r,a,c,h,d,1)}burst(t,e,n,i,r,a,o,l){const[c,h,d]=$r[o]??$r.dirt;for(let u=0;u<l;u++)this.spawnClod(t,e,n,i,r,a,c,h,d,o==="sparkle"?1.3:1.6);if(o!=="sparkle")for(let u=0;u<Math.min(6,l/3);u++)this.emit(t,e,n,i*.3,.4,a*.3,o,1.8)}spawnClod(t,e,n,i,r,a,o,l,c,h){const d=this.clodCursor;this.clodCursor=(this.clodCursor+1)%this.maxClods,this.clodCount<this.maxClods&&this.clodCount++;const u=this.clodData,f=d*10;u[f]=t+(Math.random()-.5)*.3,u[f+1]=e+Math.random()*.12,u[f+2]=n+(Math.random()-.5)*.3,u[f+3]=i+(Math.random()-.5)*2.4*h,u[f+4]=r+.8+Math.random()*2.4*h,u[f+5]=a+(Math.random()-.5)*2.4*h,u[f+6]=0,u[f+7]=.4+Math.random()*.5,u[f+8]=.05+Math.random()*.07,u[f+9]=Math.random()*6;const g=.75+Math.random()*.4;this.clods.setColorAt(d,this.color.setRGB(o*g,l*g,c*g)),this.clods.instanceColor&&(this.clods.instanceColor.needsUpdate=!0)}clear(){this.clodCount=0,this.clodCursor=0,this.clods.count=0;for(let t=0;t<this.maxDust;t++)this.dustData[t*6+3]=1e9,this.dustInfo[t*2+1]=0;this.dust.geometry.attributes.info.needsUpdate=!0}update(t){const e=this.clodData;for(let i=0;i<this.clodCount;i++){const r=i*10;e[r+6]+=t;const a=e[r+6]/e[r+7];a>=1?this.dummy.scale.setScalar(0):(e[r+4]-=15*t,e[r]+=e[r+3]*t,e[r+1]+=e[r+4]*t,e[r+2]+=e[r+5]*t,this.dummy.position.set(e[r],e[r+1],e[r+2]),this.dummy.rotation.set(e[r+9]+e[r+6]*9,e[r+9]*2+e[r+6]*7,0),this.dummy.scale.setScalar(e[r+8]*(1-a*a)*2)),this.dummy.updateMatrix(),this.clods.setMatrixAt(i,this.dummy.matrix)}this.clods.count=this.clodCount,this.clods.instanceMatrix.needsUpdate=!0;const n=this.dustData;for(let i=0;i<this.maxDust;i++){const r=i*6;if(n[r+3]>=n[r+4]){this.dustInfo[i*2+1]=0;continue}n[r+3]+=t;const a=n[r+3]/n[r+4],o=Math.exp(-2.2*t);n[r]*=o,n[r+2]*=o,this.dustPos[i*3]+=n[r]*t,this.dustPos[i*3+1]+=n[r+1]*t,this.dustPos[i*3+2]+=n[r+2]*t,this.dustInfo[i*2]=n[r+5]*(.5+a*1.6),this.dustInfo[i*2+1]=.3*Math.sin(Math.min(1,a*4)*Math.PI*.5)*(1-a)}this.dust.geometry.attributes.position.needsUpdate=!0,this.dust.geometry.attributes.color.needsUpdate=!0,this.dust.geometry.attributes.info.needsUpdate=!0}}class mv{constructor(){L(this,"keys",new Set);L(this,"justPressed",new Set);L(this,"hopCharge",0);L(this,"prevHopHeld",!1);L(this,"prevGamepadButtons",[]);L(this,"prevRightStickDown",!1);L(this,"rightStickDownCharge",0);L(this,"keySteer",0);L(this,"keyLean",0);L(this,"tiltEnabled",!1);L(this,"tiltBaseline",null);L(this,"currentTiltRaw",0);L(this,"currentTiltSteer",0);L(this,"touch",{steer:0,throttle:0,brake:0,pitch:0,lean:0,hopHeld:!1,pumpHeld:!1,barspinQueued:!1,tabletopHeld:!1});L(this,"lastState");L(this,"onKeyDown",t=>{var n;const e=t.code;(e==="Space"||e==="ArrowUp"||e==="ArrowDown"||e==="ArrowLeft"||e==="ArrowRight")&&((n=document.activeElement)==null?void 0:n.tagName)!=="INPUT"&&t.preventDefault(),this.keys.has(e)||this.justPressed.add(e),this.keys.add(e)});L(this,"onKeyUp",t=>{this.keys.delete(t.code)});L(this,"onBlur",()=>{this.keySteer=0,this.keyLean=0,this.keys.clear(),this.justPressed.clear()});L(this,"onDeviceOrientation",t=>{if(t.beta===null&&t.gamma===null)return;const n=window.innerWidth>=window.innerHeight?t.beta??0:t.gamma??0;this.currentTiltRaw=n,this.tiltBaseline===null&&(this.tiltBaseline=n);const i=n-this.tiltBaseline;this.currentTiltSteer=Math.max(-1,Math.min(1,-i/26))});this.lastState=this.createEmptyState(),window.addEventListener("keydown",this.onKeyDown,{passive:!1}),window.addEventListener("keyup",this.onKeyUp),window.addEventListener("blur",this.onBlur),window.addEventListener("deviceorientation",this.onDeviceOrientation)}createEmptyState(){return{throttle:0,brake:0,steer:0,pitch:0,lean:0,hopHeld:!1,hopJustReleased:!1,hopCharge:0,pumpHeld:!1,barspinPressed:!1,tabletopHeld:!1,cameraTogglePressed:!1,checkpointPressed:!1,restartPressed:!1,setMarkerPressed:!1,gotoMarkerPressed:!1,pausePressed:!1,usingGamepad:!1,tiltAngleDeg:0}}calibrateTilt(){this.tiltBaseline=this.currentTiltRaw}setTiltEnabled(t){if(this.tiltEnabled=t,t){this.calibrateTilt();const e=DeviceOrientationEvent;typeof(e==null?void 0:e.requestPermission)=="function"&&e.requestPermission().catch(()=>{})}}getLastState(){return this.lastState}poll(t,e){var B,H;const n=this.createEmptyState(),i=e.steeringSensitivity,r=this.keys.has("KeyW")?1:0,a=this.keys.has("KeyS")?1:0,o=this.keys.has("KeyA")?1:0,l=this.keys.has("KeyD")?1:0,c=this.keys.has("ArrowDown")||this.keys.has("KeyK")?1:0,h=this.keys.has("ArrowUp")||this.keys.has("KeyI")?1:0,d=this.keys.has("ArrowLeft")||this.keys.has("KeyJ")?1:0,u=this.keys.has("ArrowRight")||this.keys.has("KeyL")?1:0;let f=Math.max(r,this.touch.throttle),g=Math.max(a,this.touch.brake);const v=o-l,m=v===0?9:Math.sign(v)!==Math.sign(this.keySteer)&&this.keySteer!==0?16:5.5;this.keySteer+=Math.max(-m*t,Math.min(m*t,v-this.keySteer));let p=this.keySteer;Math.abs(this.touch.steer)>Math.abs(p)&&(p=this.touch.steer),this.tiltEnabled&&e.tiltSteering&&Math.abs(this.currentTiltSteer)>.05&&(p=this.currentTiltSteer);let _=c-h;Math.abs(this.touch.pitch)>Math.abs(_)&&(_=this.touch.pitch);const M=d-u,x=M===0?10:8;this.keyLean+=Math.max(-x*t,Math.min(x*t,M-this.keyLean));let P=this.keyLean;Math.abs(this.touch.lean)>Math.abs(P)&&(P=this.touch.lean);let w=this.keys.has("Space")||this.touch.hopHeld,A=this.keys.has("ShiftLeft")||this.keys.has("ShiftRight")||this.touch.pumpHeld,R=this.justPressed.has("KeyF")||this.touch.barspinQueued;this.touch.barspinQueued=!1;let y=this.keys.has("KeyG")||this.touch.tabletopHeld;n.cameraTogglePressed=this.justPressed.has("KeyC"),n.checkpointPressed=this.justPressed.has("KeyR"),n.restartPressed=this.justPressed.has("Backspace"),n.setMarkerPressed=this.justPressed.has("KeyT"),n.gotoMarkerPressed=this.justPressed.has("KeyY"),n.pausePressed=this.justPressed.has("Escape")||this.justPressed.has("KeyP");const C=(navigator.getGamepads?navigator.getGamepads():[]).find(U=>U&&U.connected);if(C){const U=(lt,G=.14)=>Math.abs(lt)<G?0:Math.sign(lt)*((Math.abs(lt)-G)/(1-G)),I=U(C.axes[0]??0),F=U(C.axes[2]??0),O=U(C.axes[3]??0),N=((B=C.buttons[7])==null?void 0:B.value)??0,Q=((H=C.buttons[6])==null?void 0:H.value)??0,Y=lt=>{var G;return!!((G=C.buttons[lt])!=null&&G.pressed)},ot=lt=>Y(lt)&&!(this.prevGamepadButtons[lt]??!1);(Math.abs(I)>.01||N>.05||Q>.05||Math.abs(F)>.01||Math.abs(O)>.01)&&(n.usingGamepad=!0),N>f&&(f=N),Q>g&&(g=Q),Math.abs(I)>Math.abs(p)&&(p=-I),Math.abs(O)>Math.abs(_)&&(_=O),Math.abs(F)>Math.abs(P)&&(P=-F),O>.6?(this.rightStickDownCharge=Math.min(1,this.rightStickDownCharge+t*2.4),this.prevRightStickDown=!0):this.prevRightStickDown&&O<-.35?(n.hopJustReleased=!0,n.hopCharge=Math.max(.45,this.rightStickDownCharge),this.prevRightStickDown=!1,this.rightStickDownCharge=0):Math.abs(O)<.25&&(this.rightStickDownCharge=Math.max(0,this.rightStickDownCharge-t*3),this.rightStickDownCharge<=0&&(this.prevRightStickDown=!1)),Y(0)&&(w=!0),Y(4)&&(A=!0),ot(2)&&(R=!0),Y(1)&&(y=!0),ot(3)&&(n.cameraTogglePressed=!0),ot(5)&&(n.checkpointPressed=!0),ot(9)&&(n.pausePressed=!0),this.prevGamepadButtons=C.buttons.map(lt=>!!(lt!=null&&lt.pressed))}return w?this.hopCharge=Math.min(1,this.hopCharge+t*2.6):this.prevHopHeld?(n.hopJustReleased=!0,n.hopCharge=Math.max(.35,this.hopCharge),this.hopCharge=0):this.hopCharge=Math.max(0,this.hopCharge-t*5),this.prevHopHeld=w,n.throttle=Math.max(0,Math.min(1,f)),n.brake=Math.max(0,Math.min(1,g)),n.steer=Math.max(-1,Math.min(1,p*i)),n.pitch=Math.max(-1,Math.min(1,_)),n.lean=Math.max(-1,Math.min(1,P)),n.hopHeld=w,n.hopJustReleased||(n.hopCharge=this.hopCharge),n.pumpHeld=A,n.barspinPressed=R,n.tabletopHeld=y,n.tiltAngleDeg=this.tiltBaseline!==null?this.currentTiltRaw-this.tiltBaseline:0,this.justPressed.clear(),this.lastState=n,n}dispose(){window.removeEventListener("keydown",this.onKeyDown),window.removeEventListener("keyup",this.onKeyUp),window.removeEventListener("blur",this.onBlur),window.removeEventListener("deviceorientation",this.onDeviceOrientation)}}const Pn=12.5,Yr=s=>s.wheelRadius+.45,no=.92,Zc=.3,io=16.5,gv=1.22,vv=1.12,jh=256,_v=17.5,Zr=.19,xv=Pn/jh,Be=(s,t,e)=>s<t?t:s>e?e:s,ws=(s,t,e)=>{const n=Be((e-s)/(t-s),0,1);return n*n*(3-2*n)},so=s=>{let t=(s+Math.PI)%(Math.PI*2);return t<0&&(t+=Math.PI*2),t-Math.PI};class yv{constructor(t,e){L(this,"state");L(this,"spec");L(this,"cb");L(this,"mode","both");L(this,"pitchVel",0);L(this,"slip",0);L(this,"yawRate",0);L(this,"load",1);L(this,"noContact",0);L(this,"prevHF",0);L(this,"prevHR",0);L(this,"prevValid",!1);L(this,"bumpAccum",0);L(this,"bumpTimer",0);L(this,"hopLock",0);L(this,"pumpGain",0);L(this,"pumpCooldown",0);L(this,"airStartY",0);L(this,"airFromHop",!1);L(this,"barspinDoneInAir",!1);L(this,"whipAwardedInAir",!1);L(this,"tabletopTime",0);L(this,"tabletopAwarded",!1);L(this,"wobblePhase",0);L(this,"stoppieGrace",0);L(this,"offCourse",0);L(this,"ext",0);L(this,"prevSupport",0);L(this,"supportValid",!1);L(this,"airMaxY",0);L(this,"travel",0);L(this,"landSlope",0);L(this,"barspinBuffer",0);this.spec=t,this.cb=e,this.state=this.createInitialState(0,0,0,0)}setSpec(t){this.spec=t}createInitialState(t,e,n,i){return{x:t,y:e,z:n,vx:0,vy:0,vz:0,yaw:i,pitch:0,roll:0,pitchVel:0,rollVel:0,yawVel:0,steerAngle:0,leanAngle:0,speed:0,wheelSpin:0,crankAngle:0,frontCompression:.2,rearCompression:.22,frontGrounded:!0,rearGrounded:!0,grounded:!0,surface:"dirt",groundPitch:0,groundRoll:0,airTime:0,airPeakHeight:0,groundHeightBelow:e,crouchAmount:0,hopCharge:0,manualActive:!1,manualTime:0,manualDist:0,stoppieActive:!1,stoppieTime:0,pivotMode:"center",barspinAngle:0,barspinActive:!1,whipAngle:0,tabletopAmount:0,flipAccumulator:0,spinAccumulator:0,mudSplashIntensity:0,skidding:!1,pumping:!1,crashed:!1,crashReason:"",crashTimer:0,mudVisorAmount:0,weightShift:0,pedalCadence:0,brakeInput:0,suspensionVel:0,balance:0,trailS:0,onTrail:!0,sliding:0}}reset(t,e,n,i,r=0){this.state=this.createInitialState(t,e,n,i),this.state.speed=r,this.mode="both",this.pitchVel=0,this.slip=0,this.yawRate=0,this.load=1,this.noContact=0,this.prevValid=!1,this.bumpAccum=0,this.bumpTimer=0,this.hopLock=0,this.pumpGain=0,this.pumpCooldown=0,this.airStartY=e,this.airFromHop=!1,this.barspinDoneInAir=!1,this.whipAwardedInAir=!1,this.tabletopTime=0,this.tabletopAwarded=!1,this.stoppieGrace=0,this.offCourse=0,this.ext=e-xv,this.supportValid=!1,this.airMaxY=e,this.travel=0}step(t,e,n){const i=this.state;if(i.mudVisorAmount>0&&(i.mudVisorAmount=Math.max(0,i.mudVisorAmount-t*(.09+Math.abs(i.speed)*.008))),i.crashed){this.stepCrashed(t,n);return}this.hopLock>0&&(this.hopLock-=t),this.pumpCooldown>0&&(this.pumpCooldown-=t),this.bumpTimer>0&&(this.bumpTimer-=t,this.bumpTimer<=0&&(this.bumpAccum=0)),i.leanAngle+=(e.lean-i.leanAngle)*Math.min(1,t*10);const r=i.grounded&&e.pitch===0?-.35*e.brake*ws(3,9,i.speed):0;if(i.weightShift+=(Be(-e.pitch+r,-1,1)-i.weightShift)*Math.min(1,t*9),i.brakeInput+=(e.brake-i.brakeInput)*Math.min(1,t*18),i.hopCharge=e.hopCharge,i.grounded?this.stepGround(t,e,n):this.stepAir(t,e,n),i.crashed||(i.barspinActive&&(i.barspinAngle+=t*15.5*this.spec.agility,i.barspinAngle>=Math.PI*2&&(i.barspinAngle=0,i.barspinActive=!1,!i.grounded&&!this.barspinDoneInAir&&(this.barspinDoneInAir=!0,this.cb.onTrick("BARSPIN",320,"#facc15")))),i.wheelSpin+=i.speed/Math.max(.2,this.spec.wheelRadius)*t,i.pedalCadence>.02&&(i.crankAngle+=(3.5+Math.abs(i.speed)*.5)*i.pedalCadence*t),this.collideObstacles(n),i.crashed))return;if(n.waterY!==void 0&&i.y<n.waterY-.25){this.triggerCrash("Went for a swim");return}i.trailS<0?(this.offCourse+=t,this.offCourse>2.5&&this.triggerCrash("Lost the trail")):this.offCourse=0;const a=n.bounds;(i.x<a.minX+6||i.x>a.maxX-6||i.z<a.minZ+6||i.z>a.maxZ-6)&&this.triggerCrash("Lost the trail")}stepGround(t,e,n){var yt,st;const i=this.state,r=this.spec,a=r.wheelbase,o=a*.5;let l=Math.sin(i.yaw),c=Math.cos(i.yaw),h=-c,d=l;const u=i.y+.45,f=n.sampleGround(i.x,i.z,u),g=this.noContact<.03,v=g?this.load:0;i.surface=f.surface,i.trailS=f.trailS,i.onTrail=f.onTrail;const m=this.travel,p=f.nx*h+f.nz*d;i.groundRoll=Math.asin(Be(p,-.75,.75));let _=i.speed;const M=Math.abs(_),x=this.mode==="rear",P=this.mode==="front",w=f.grip*r.grip;let A=g?-Pn*Math.sin(m):0;const R=e.throttle>.05&&!P&&v>.2;if(R){const J=Math.max(0,_/r.maxSpeed),vt=Math.max(0,1-J*J*.98),pt=f.surface==="mud"?.6:1;A+=e.throttle*r.pedalPower*vt*pt*Math.min(1,v)}const y=R&&_<r.maxSpeed*1.04?e.throttle:0;i.pedalCadence+=(y-i.pedalCadence)*Math.min(1,t*8),A-=.0052*_*M,A-=f.drag*(f.surface==="mud"?3.6:1.5)*_*Math.min(1.5,v+.2),i.skidding=!1;let b=0;if(e.brake>.03&&v>.1)if(_>.25){const J=P?.62:x?.35:1;b=e.brake*r.brakePower*Math.min(1.15,w)*Math.min(1.3,v)*J,P&&(b*=1-.55*ws(.28,.56,i.groundPitch-i.pitch)),A-=b,e.brake>.8&&_>4.5&&this.mode==="both"&&(i.skidding=!0)}else A=0,_*=Math.max(0,1-t*12);if(i.pumping=e.pumpHeld,e.pumpHeld&&v>.3&&M>3){const J=Math.sin(m);J<-.04?(A+=-J*8.5,this.pumpGain+=-J*8.5*t,this.pumpGain>.55&&this.pumpCooldown<=0&&(this.cb.onPumpBoost(this.pumpGain),this.pumpGain=0,this.pumpCooldown=.7)):J>.05&&(A-=J*6,this.pumpGain=0)}else e.pumpHeld||(this.pumpGain=0);_+=A*t,_>r.maxSpeed*2.1&&(_=r.maxSpeed*2.1),_<-3&&(_=-3),Math.abs(_)<.02&&Math.abs(A)<.6&&e.throttle<.05&&(_=0);const C=_>=-.1?1:-1,B=1+.22*Math.abs(i.leanAngle),H=x?e.steer*.25:e.steer,U=Be(H*.82+i.leanAngle*(x?.75:.5),-1.2,1.2),I=15.5*w*(f.surface==="mud"?.75:1),F=Be(-p*Math.sign(U||1),-.3,.72),O=Math.max(2,I*Math.max(.15,v)*B+Pn*Math.tan(F)*.95),N=2.6*r.agility,Q=Math.min(N*Math.min(1,M/2.2),O*1.12/Math.max(1.5,M)),Y=U*Q*C*(g?1:.15);this.yawRate+=(Y-this.yawRate)*Math.min(1,t*(9+4*r.agility)),i.yaw+=this.yawRate*t,i.yawVel=this.yawRate;const ot=e.steer*.5/(1+M*.07)+i.leanAngle*.08;i.steerAngle+=(ot-i.steerAngle)*Math.min(1,t*14);const lt=_*Math.cos(m),G=l*lt+h*this.slip,z=c*lt+d*this.slip;l=Math.sin(i.yaw),c=Math.cos(i.yaw),h=-c,d=l;let K=G*l+z*c;this.slip=G*h+z*d,this.slip+=Pn*p*.9*t*Math.min(1,v+.2);const it=(i.skidding?3.2:12.5)*w*Math.abs(this.slip),dt=(i.skidding?O*.5:O)*(g?1:.05),wt=Math.min(it,dt);this.slip-=Math.sign(this.slip)*Math.min(Math.abs(this.slip),wt*t);const xt=it>dt*1.02?Be((it-dt)/(dt+1),0,1):0;i.sliding+=(Math.max(xt,i.skidding?.7:0)-i.sliding)*Math.min(1,t*10),xt>0&&(K-=Math.sign(K)*Math.min(Math.abs(K),xt*4.2*t)),_=K/Math.max(.3,Math.cos(m)),i.vx=l*K+h*this.slip,i.vz=c*K+d*this.slip;const Nt=Math.hypot(i.vx,i.vz)*t;i.x+=i.vx*t,i.z+=i.vz*t;const Tt=n.sampleGround(i.x+l*o,i.z+c*o,u),ft=n.sampleGround(i.x-l*o,i.z-c*o,u),k=Tt.height,Vt=ft.height,Pt=Math.atan2(k-Vt,a);if(i.groundHeightBelow=Math.max(k,Vt),this.prevValid&&Nt>1e-4&&g){const J=Math.tan(m),vt=k-(this.prevHF+J*Nt),pt=Vt-(this.prevHR+J*Nt);this.mode==="both"&&(vt<-.11&&vt/Nt<-1.1?this.mode="rear":pt<-.11&&pt/Nt<-1.1&&vt>-.05&&(this.mode="front"));const Rt=Math.max(this.mode!=="rear"?vt:0,pt*.6);if(Rt>.035&&Rt/Nt>1.15&&_>1.5&&(this.bumpAccum+=Rt,this.bumpTimer=.18,_*=Math.max(.35,1-Rt*1.25),i.frontCompression=Math.min(1,i.frontCompression+Rt*2.4),(st=(yt=this.cb).onBump)==null||st.call(yt,Rt),this.bumpAccum>.31&&_>4.2)){i.speed=_,this.triggerCrash(this.bumpAccum>.6?"Cased it":"Front wheel stopped dead");return}}this.prevHF=k,this.prevHR=Vt,this.prevValid=!0;const Ot=-i.weightShift,Ft=e.pitch>.15;let ie=b;const et=(J,vt,pt)=>{const Rt=no+Zc*Ot;let Xt=-io*Math.cos(Rt+J);const Pe=J-Pt;if(Ft&&!pt){const oe=2.4*e.pitch*r.agility*(1-ws(.04,.34,Pe));Xt+=Be(13*(oe-vt),0,30);const Ye=4.2*Math.exp(-i.manualTime/3.4)*(r.stability/1.2);Xt+=Be(-15*(Rt+J-Math.PI/2)-4.5*vt,-Ye,Ye);const un=.4+Math.min(2.4,i.manualTime*.3);Xt+=un*(Math.sin(this.wobblePhase*2.3)+.6*Math.sin(this.wobblePhase*5.1+1.3))}return e.throttle>.1&&_<r.maxSpeed&&Pe<.9&&Ft&&(Xt+=3.5*e.throttle),Xt-=26*e.brake,pt&&(Xt+=.92*ws(1.5,6.5,_)*io*Math.cos(Rt+J)),Xt-3*vt},E=(J,vt)=>{const pt=no+.14*Be(i.weightShift,0,1);let Rt=-io*Math.cos(pt+J)+.82*ie*Math.sin(pt+J)-3.2*vt;if(e.pitch<-.15){const Xt=6.5*Math.exp(-i.stoppieTime/3.5);Rt+=Be(-14*(pt+J-(Math.PI/2-.14))-4*vt,-Xt,Xt)}return _<1.1&&(Rt-=12),Rt},S=Vt+Math.tan(this.travel)*a-k>.32;if(this.mode==="both"&&(i.pitch=Pt,this.pitchVel=0,g&&_>1.8&&(Ft&&!e.hopHeld&&!S&&et(Pt,0,!1)>0?this.mode="rear":e.pitch<-.15&&e.brake>.25&&_>2.6&&(ie=Math.max(b,e.brake*r.brakePower*.62*Math.min(1.15,w)),E(-Pt,0)>0&&(this.mode="front")))),this.mode==="rear"){this.wobblePhase+=t*(1+i.manualTime*.1);const J=S;if(this.pitchVel+=et(i.pitch,this.pitchVel,J)*t,i.pitch+=this.pitchVel*t,i.pitch<=Pt)this.pitchVel<-1.5&&(i.frontCompression=Math.min(1,i.frontCompression+-this.pitchVel*.12)),i.pitch=Pt,this.pitchVel=0,this.mode="both";else if(i.pitch-Pt>gv&&!J){i.speed=_,this.triggerCrash("Looped out");return}else _<1.2&&!J&&(this.pitchVel-=14*t)}else if(this.mode==="front"){ie<.5&&e.brake>.05&&_>.25&&(ie=e.brake*r.brakePower*.62*Math.min(1.15,w)),ie*=1-.9*ws(.28,.56,Pt-i.pitch);const J=E(-i.pitch,-this.pitchVel);if(this.pitchVel-=J*t,i.pitch+=this.pitchVel*t,i.pitch>=Pt)this.pitchVel>1.5&&(i.rearCompression=Math.min(1,i.rearCompression+this.pitchVel*.12)),i.pitch=Pt,this.pitchVel=0,this.mode="both";else if(Pt-i.pitch>vv){i.speed=_,this.triggerCrash("Over the bars");return}}i.pitchVel=this.pitchVel,i.groundPitch=Pt;let W=Pt;if(this.mode==="rear"){const J=n.sampleGround(i.x-l*(o+.35),i.z-c*(o+.35),u).height;W=Math.atan2(Vt-J,.35)}else if(this.mode==="front"){const J=n.sampleGround(i.x+l*(o-.35),i.z+c*(o-.35),u).height;W=Math.atan2(k-J,.35)}const Z=i.pitch-Pt;this.mode==="rear"&&Z>.1&&g&&!S?(i.manualActive=!0,i.manualTime+=t,i.manualDist+=Math.abs(_)*t):i.manualActive&&(this.mode!=="rear"||Z<.04)&&(i.manualTime>=.6&&this.cb.onManualComplete(i.manualTime,i.manualDist),i.manualActive=!1,i.manualTime=0,i.manualDist=0),this.mode==="front"&&-Z>.1&&g?(i.stoppieActive=!0,i.stoppieTime+=t,this.stoppieGrace=.12):i.stoppieActive&&(this.stoppieGrace-=t,this.stoppieGrace<=0&&(i.stoppieTime>=.45&&this.cb.onStoppieComplete(i.stoppieTime),i.stoppieActive=!1,i.stoppieTime=0)),this.mode==="rear"&&!S?i.balance=Z/(Math.PI/2-no-Zc-Pt):this.mode==="front"?i.balance=Z/.5:i.balance+=(0-i.balance)*Math.min(1,t*12);const ut=Math.sin(i.pitch)*o,ct=this.mode==="both"?(k+Vt)*.5:this.mode==="rear"?Vt+ut:k-ut,mt=this.supportValid?Be((ct-this.prevSupport)/t,-60,60):i.vy;this.prevSupport=ct,this.supportValid=!0;let Lt=ct-this.ext,ht=0;Lt>0&&(ht=jh*Lt+_v*(mt-i.vy),ht<0&&(ht=0),ht>Pn*9&&(ht=Pn*9)),i.vy+=(ht-Pn)*t,this.ext+=i.vy*t,Lt=ct-this.ext,Lt>Zr&&(this.ext=ct-Zr,i.vy<mt&&(i.vy=Math.min(mt,i.vy+2.2)),Lt=Zr,ht=Math.max(ht,Pn*3)),this.load+=(ht/Pn-this.load)*Math.min(1,t*26),Lt<-.015?this.noContact+=t:this.noContact=0,Lt>0&&(this.travel=W),i.y=Math.max(ct,this.ext),i.speed=_;const Mt=Be(Lt/Zr,0,1),It=e.hopHeld?.35+e.hopCharge*.65:e.pumpHeld?.6:0;if(i.crouchAmount+=(It-i.crouchAmount)*Math.min(1,t*16),e.hopJustReleased&&this.hopLock<=0&&this.noContact<.09){const J=r.hopPower*(.32+.27*e.hopCharge),vt=Math.max(i.vy,mt,0);i.vy=Math.max(J,vt+J*.45),this.ext=Math.max(this.ext,ct)+.02,i.y=this.ext,this.pitchVel=.9,this.hopLock=.3,this.cb.onHop(e.hopCharge),this.beginAir(!0);return}if(Lt<-.12||this.noContact>.075){this.beginAir(!1);return}i.suspensionVel=Be(this.load-1,-1,3);const Dt=f.surface==="rock"?Math.abs(Math.sin(i.x*2.7+i.z*2.3))*.14*ws(1,6,M):0,bt=b*.018;let Gt=.06+Mt*.82+i.crouchAmount*.25+bt+Dt,Bt=.08+Mt*.84+i.crouchAmount*.27-bt*.4+Dt;this.mode==="rear"?(Gt=.02,Bt+=.2):this.mode==="front"&&(Bt=.02,Gt+=.28),i.frontCompression+=(Be(Gt,0,1)-i.frontCompression)*Math.min(1,t*24),i.rearCompression+=(Be(Bt,0,1)-i.rearCompression)*Math.min(1,t*24);const ne=this.yawRate*_,V=Be(-Math.atan2(ne,Pn)*.92+i.groundRoll*.55-i.leanAngle*.2,-.85,.85);i.roll+=(V-i.roll)*Math.min(1,t*10),i.whipAngle*=Math.exp(-12*t),i.tabletopAmount*=Math.exp(-12*t),i.frontGrounded=this.mode!=="rear",i.rearGrounded=this.mode!=="front",i.pivotMode=this.mode==="rear"?"rear":this.mode==="front"?"front":"center",i.airTime=0,f.surface==="mud"&&M>3?(i.mudSplashIntensity=Math.min(1,M/12),i.mudVisorAmount=Math.min(1,i.mudVisorAmount+t*.2*i.mudSplashIntensity)):i.mudSplashIntensity=0}beginAir(t){const e=this.state;e.manualActive&&e.manualTime>=.6&&this.cb.onManualComplete(e.manualTime,e.manualDist),e.stoppieActive&&e.stoppieTime>=.45&&this.cb.onStoppieComplete(e.stoppieTime),e.manualActive=!1,e.manualTime=0,e.manualDist=0,e.stoppieActive=!1,e.stoppieTime=0;const n=Yr(this.spec),i=Math.sin(e.pitch),r=Math.cos(e.pitch);e.x-=Math.sin(e.yaw)*n*i,e.z-=Math.cos(e.yaw)*n*i,e.y-=n*(1-r),e.grounded=!1,e.frontGrounded=!1,e.rearGrounded=!1,e.pivotMode="center",e.skidding=!1,e.pumping=!1,e.sliding=0,e.mudSplashIntensity=0,e.airTime=0,e.airPeakHeight=0,e.flipAccumulator=0,e.spinAccumulator=0,e.balance=0,this.airStartY=e.y,this.airMaxY=e.y,this.airFromHop=t,this.supportValid=!1,this.landSlope=e.groundPitch,this.barspinDoneInAir=!1,this.whipAwardedInAir=!1,this.tabletopTime=0,this.tabletopAwarded=!1,this.mode="both",this.prevValid=!1,this.load=0}stepAir(t,e,n){const i=this.state,r=this.spec,a=r.wheelbase*.5,o=Yr(r);i.airTime+=t,i.vy-=Pn*t;const l=Math.exp(-.035*t);i.vx*=l,i.vz*=l,i.x+=i.vx*t,i.y+=i.vy*t,i.z+=i.vz*t;const c=Math.hypot(i.vx,i.vz);if(i.speed=c,i.pedalCadence+=(0-i.pedalCadence)*Math.min(1,t*8),i.frontCompression+=(.04-i.frontCompression)*Math.min(1,t*9),i.rearCompression+=(.04-i.rearCompression)*Math.min(1,t*9),i.crouchAmount+=((e.hopHeld?.4:0)-i.crouchAmount)*Math.min(1,t*8),Math.abs(e.pitch)>.08){const F=7*r.agility;this.pitchVel+=(e.pitch*F-this.pitchVel)*Math.min(1,t*9)}else{const F=Be(Math.atan2(i.vy,Math.max(2,c))*.3,-.3,.3),O=so(this.landSlope*.8+F-i.pitch),N=Math.abs(O)<1.25,Q=N?Be(O*5.5,-3.2,3.2):0;this.pitchVel+=(Q-this.pitchVel)*Math.min(1,t*(N?6:1.2))}const h=this.pitchVel*t;i.pitch+=h,i.pitchVel=this.pitchVel,i.flipAccumulator+=h,i.flipAccumulator>Math.PI*1.7?(i.flipAccumulator-=Math.PI*2,this.cb.onTrick("BACKFLIP",650,"#f43f5e")):i.flipAccumulator<-Math.PI*1.7&&(i.flipAccumulator+=Math.PI*2,this.cb.onTrick("FRONTFLIP",700,"#fb7185")),this.yawRate+=(e.steer*.75-this.yawRate)*Math.min(1,t*6),i.yaw+=this.yawRate*t,i.steerAngle+=(e.steer*.4-i.steerAngle)*Math.min(1,t*10);const d=Math.sin(i.yaw),u=Math.cos(i.yaw),f=n.sampleGround(i.x,i.z,i.y+.5);i.groundHeightBelow=f.height,i.trailS=f.trailS;const g=i.y-f.height;g>i.airPeakHeight&&(i.airPeakHeight=g);const v=n.sampleGround(i.x+i.vx*.22,i.z+i.vz*.22,i.y+.5),m=Math.atan(-(v.nx*d+v.nz*u)/Math.max(.3,v.ny));this.landSlope+=(Be(m,-.7,.5)-this.landSlope)*Math.min(1,t*9),i.y>this.airMaxY&&(this.airMaxY=i.y),i.whipAngle+=(i.leanAngle*1-i.whipAngle)*Math.min(1,t*8.5),!this.whipAwardedInAir&&Math.abs(i.whipAngle)>.6&&i.airTime>.3&&g>.8&&(this.whipAwardedInAir=!0,this.cb.onTrick("WHIP",300,"#38bdf8"));const p=-i.leanAngle*.5-e.steer*.18;i.roll+=(p-i.roll)*Math.min(1,t*7),e.barspinPressed?this.barspinBuffer=.3:this.barspinBuffer>0&&(this.barspinBuffer-=t),this.barspinBuffer>0&&!i.barspinActive&&i.airTime>.06&&(i.barspinActive=!0,i.barspinAngle=0,this.barspinBuffer=0);const _=e.tabletopHeld&&g>.5?1:0;if(i.tabletopAmount+=(_-i.tabletopAmount)*Math.min(1,t*9),i.tabletopAmount>.7&&(this.tabletopTime+=t,!this.tabletopAwarded&&this.tabletopTime>.24&&(this.tabletopAwarded=!0,this.cb.onTrick("TABLETOP",350,"#a3e635"))),this.hopLock>.12)return;const M=Math.sin(i.pitch),x=Math.cos(i.pitch),P=o*(1-x),w=o*M+a*x,A=o*M-a*x,R=i.y+P+a*M,y=i.y+P-a*M,b=Math.min(R,y)+.5,C=n.sampleGround(i.x+d*w,i.z+u*w,b).height,B=n.sampleGround(i.x+d*A,i.z+u*A,b).height;if(x<.2&&i.y+o+x*.8<f.height+.15){this.triggerCrash("Landed on your head");return}if(R>C&&y>B||i.airTime<.1&&i.vy>-2.5)return;if(x<.1){this.triggerCrash("Landed upside down");return}const H=(F,O)=>Math.atan2(O-n.sampleGround(i.x+d*(F-.35),i.z+u*(F-.35),b).height,.35);let U=null,I=0;y<=B&&R-C>.3?(U="rear",I=H(A,B)):R<=C&&y-B>.3&&(U="front",I=H(w,C)),this.land(n,U,I)}land(t,e,n){const i=this.state,r=this.spec,a=r.wheelbase,o=a*.5,l=Yr(r);i.pitch=so(i.pitch);const c=Math.sin(i.pitch),h=Math.cos(i.pitch),d=Math.sin(i.yaw),u=Math.cos(i.yaw);i.x+=d*l*c,i.z+=u*l*c,i.y+=l*(1-h);const f=t.sampleGround(i.x+d*o,i.z+u*o,i.y+.6).height,g=t.sampleGround(i.x-d*o,i.z-u*o,i.y+.6).height,v=Math.atan2(f-g,a),m=e?n:v,p=i.pitch-m,_=i.vx*d+i.vz*u,M=_*Math.cos(m)+i.vy*Math.sin(m),x=_*Math.sin(m)-i.vy*Math.cos(m);this.slip=i.vx*-u+i.vz*d;const P=i.airTime,w=i.airPeakHeight,A=this.airStartY-i.y,R=P>.26,y=r.stability;i.grounded=!0,i.airTime=0,i.groundPitch=v,this.travel=m,this.noContact=0,this.prevValid=!1,this.hopLock=.12,i.speed=Math.max(0,M),i.vy=Math.tan(m)*_-Math.min(x,7.5)*Math.cos(m),this.supportValid=!1,this.load=Be(1+x/3.2,1,5);const b=Be(x/11,0,1);if(i.frontCompression=Math.max(i.frontCompression,b),i.rearCompression=Math.max(i.rearCompression,b),i.flipAccumulator=0,e==="rear"||!e&&p>.07?(this.mode="rear",this.pitchVel=Math.min(this.pitchVel,0),i.y=g+Math.sin(i.pitch)*o):e==="front"||!e&&p<-.07?(this.mode="front",this.pitchVel=Math.max(this.pitchVel,0),i.y=f-Math.sin(i.pitch)*o):(this.mode="both",this.pitchVel=0,i.pitch=m,i.y=(f+g)*.5),i.pivotMode=this.mode==="rear"?"rear":this.mode==="front"?"front":"center",this.ext=i.y,!R)return;const C=12.5+y*2.2;if(x>C){this.triggerCrash(m>.5?"Cased it":"Landed too flat");return}if(p<-(.62+y*.16)&&x>3){this.triggerCrash("Over the bars");return}if(p>.86+y*.16&&x>3){this.triggerCrash("Looped out");return}const B=Math.abs(i.whipAngle)+Math.abs(this.slip)/Math.max(4,M)+i.tabletopAmount*.9;if(B>.78&&x>2.5){this.triggerCrash("Landed sideways");return}if(i.barspinActive){this.triggerCrash("Hands not on the bars");return}const H=A>1.2&&this.airMaxY-this.airStartY<.45&&!this.airFromHop,U=Math.abs(p);U<.24&&B<.3&&x<C*.72?(i.speed+=.9,this.cb.onLanding("stomped",x,w,P,H)):U<.5&&B<.5?this.cb.onLanding("clean",x,w,P,H):(i.speed*=.8,this.yawRate+=(Math.random()-.5)*1.2,this.cb.onLanding("sketchy",x,w,P,H))}collideObstacles(t){const e=this.state,n=t.obstacles;for(let i=0;i<n.length;i++){const r=n[i],a=e.x-r.x;if(a>6||a<-6)continue;const o=e.z-r.z;if(o>6||o<-6||e.y>r.maxY||e.y+1.5<r.minY)continue;const l=r.radius+.36,c=a*a+o*o;if(c>=l*l)continue;const h=Math.sqrt(c)||.01,d=a/h,u=o/h,f=-(e.vx*d+e.vz*u);if(f>5.5){this.triggerCrash(`Hit ${r.label}`);return}e.x=r.x+d*l,e.z=r.z+u*l,f>0&&(e.speed*=.6,this.slip*=.4)}}stepCrashed(t,e){const n=this.state;n.crashTimer+=t;const i=e.sampleGround(n.x,n.z,n.y+.6);if(n.vy-=Pn*t,n.x+=n.vx*t,n.z+=n.vz*t,n.y+=n.vy*t,n.y<=i.height){n.y=i.height,n.vy<0&&(n.vy=0);const r=Math.pow(.08,t);n.vx*=r,n.vz*=r}n.speed=Math.hypot(n.vx,n.vz),n.pedalCadence=0,n.sliding=0,n.skidding=!1,n.mudSplashIntensity=0,n.balance=0}triggerCrash(t){const e=this.state;if(!e.crashed){if(!e.grounded)e.y+=Yr(this.spec)*(1-Math.cos(e.pitch));else{const n=e.speed*Math.cos(this.travel);e.vx=Math.sin(e.yaw)*n,e.vz=Math.cos(e.yaw)*n}e.crashed=!0,e.crashReason=t,e.crashTimer=0,e.barspinActive=!1,e.barspinAngle=0,e.manualActive=!1,e.stoppieActive=!1,e.manualTime=0,e.stoppieTime=0,e.grounded=!0,e.pivotMode="center",e.pitch=so(e.pitch)*.2,this.mode="both",this.cb.onCrash(t)}}}class Mv{constructor(){L(this,"frames",[]);L(this,"sampleAccum",0);L(this,"sampleInterval",1/20);L(this,"maxFrames",3e3)}reset(){this.frames=[],this.sampleAccum=0}record(t,e,n){if(this.sampleAccum+=e,this.sampleAccum<this.sampleInterval)return;this.sampleAccum-=this.sampleInterval,this.frames.length>=this.maxFrames&&this.frames.shift();const i=a=>Math.round(a*1e3)/1e3,r=a=>Math.round(a*100)/100;this.frames.push({t:r(t),x:i(n.x),y:i(n.y),z:i(n.z),yaw:i(n.yaw),pitch:i(n.pitch),roll:i(n.roll),steer:r(n.steerAngle),lean:r(n.leanAngle),fc:r(n.frontCompression),rc:r(n.rearCompression),ws:r(n.wheelSpin),bs:r(n.barspinAngle),whip:r(n.whipAngle),tt:r(n.tabletopAmount),crouch:r(n.crouchAmount),spd:r(n.speed),gnd:n.grounded,crash:n.crashed,pm:n.pivotMode==="rear"?1:n.pivotMode==="front"?2:0,ca:r(n.crankAngle),wsf:r(n.weightShift),pc:r(n.pedalCadence),ct:n.crashed?r(n.crashTimer):0})}getFrames(){return this.frames}hasFrames(){return this.frames.length>=15}buildSavedReplay(t,e,n,i,r,a,o){const l=new Date,c=`${l.toLocaleDateString()} ${l.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}`;return{id:`rep_${Date.now()}`,zoneId:t,zoneName:e,bikeId:n,livery:{...i},dateStr:c,duration:Math.round(r*10)/10,score:Math.round(a),finished:o,frames:this.frames.slice()}}}function bv(s,t,e){if(s.length===0)return;if(t<=s[0].t){Kc(s[0],e);return}const n=s[s.length-1];if(t>=n.t){Kc(n,e);return}let i=0,r=s.length-1;for(;i+1<r;){const u=i+r>>1;s[u].t<=t?i=u:r=u}const a=s[i],o=s[r],l=Math.max(1e-4,o.t-a.t),c=Math.max(0,Math.min(1,(t-a.t)/l)),h=(u,f)=>u+(f-u)*c,d=(u,f)=>{let g=(f-u+Math.PI)%(Math.PI*2)-Math.PI;return g<-Math.PI&&(g+=Math.PI*2),u+g*c};e.x=h(a.x,o.x),e.y=h(a.y,o.y),e.z=h(a.z,o.z),e.yaw=d(a.yaw,o.yaw),e.pitch=d(a.pitch,o.pitch),e.roll=d(a.roll,o.roll),e.steerAngle=h(a.steer,o.steer),e.leanAngle=h(a.lean??0,o.lean??0),e.frontCompression=h(a.fc,o.fc),e.rearCompression=h(a.rc,o.rc),e.wheelSpin=h(a.ws,o.ws),e.barspinAngle=h(a.bs,o.bs),e.whipAngle=h(a.whip,o.whip),e.tabletopAmount=h(a.tt,o.tt),e.crouchAmount=h(a.crouch,o.crouch),e.speed=h(a.spd,o.spd),e.grounded=a.gnd,e.crashed=a.crash,e.crashTimer=a.crash?h(a.ct??.5,o.crash?o.ct??.5:a.ct??.5):0,e.pivotMode=a.pm===1?"rear":a.pm===2?"front":"center",e.crankAngle=h(a.ca??0,o.ca??0),e.weightShift=h(a.wsf??0,o.wsf??0),e.pedalCadence=h(a.pc??0,o.pc??0),e.manualActive=a.pm===1,e.stoppieActive=a.pm===2,e.airTime=a.gnd?0:.5}function Kc(s,t){t.x=s.x,t.y=s.y,t.z=s.z,t.yaw=s.yaw,t.pitch=s.pitch,t.roll=s.roll,t.steerAngle=s.steer,t.leanAngle=s.lean??0,t.frontCompression=s.fc,t.rearCompression=s.rc,t.wheelSpin=s.ws,t.barspinAngle=s.bs,t.whipAngle=s.whip,t.tabletopAmount=s.tt,t.crouchAmount=s.crouch,t.speed=s.spd,t.grounded=s.gnd,t.crashed=s.crash,t.crashTimer=s.crash?s.ct??.5:0,t.pivotMode=s.pm===1?"rear":s.pm===2?"front":"center",t.crankAngle=s.ca??0,t.weightShift=s.wsf??0,t.pedalCadence=s.pc??0}function ae(s,t){const e=Math.sin(s*127.1+t*311.7)*43758.5453123;return e-Math.floor(e)}function Je(s){const t=Math.sin(s*91.3458)*47453.5453;return t-Math.floor(t)}function ua(s,t){const e=Math.floor(s),n=Math.floor(t),i=s-e,r=t-n,a=i*i*(3-2*i),o=r*r*(3-2*r),l=ae(e,n),c=ae(e+1,n),h=ae(e,n+1),d=ae(e+1,n+1);return l+(c-l)*a+(h-l)*o+(l-c-h+d)*a*o}function Xi(s,t,e,n=4){let i=1,r=1/e,a=0,o=0;for(let l=0;l<n;l++)a+=(ua(s*r+l*17.3,t*r-l*9.1)*2-1)*i,o+=i,i*=.5,r*=2.03;return a/o}function fa(s,t,e,n=4){let i=1,r=1/e,a=0,o=0;for(let l=0;l<n;l++){const c=1-Math.abs(ua(s*r+l*31.7,t*r+l*5.3)*2-1);a+=c*c*i,o+=i,i*=.5,r*=2.1}return a/o}function gn(s,t,e){const n=Math.max(0,Math.min(1,(e-s)/(t-s)));return n*n*(3-2*n)}function Qe(s,t,e){return s<t?t:s>e?e:s}function je(s,t,e){return s+(t-s)*e}function El(s){let t=s>>>0;return()=>{t|=0,t=t+1831565813|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function Sv(s,t=!1){const e=s[0].index!==null,n=new Set(Object.keys(s[0].attributes)),i=new Set(Object.keys(s[0].morphAttributes)),r={},a={},o=s[0].morphTargetsRelative,l=new Se;let c=0;for(let h=0;h<s.length;++h){const d=s[h];let u=0;if(e!==(d.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(const f in d.attributes){if(!n.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+f+'" attribute exists among all geometries, or in none of them.'),null;r[f]===void 0&&(r[f]=[]),r[f].push(d.attributes[f]),u++}if(u!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(o!==d.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(const f in d.morphAttributes){if(!i.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;a[f]===void 0&&(a[f]=[]),a[f].push(d.morphAttributes[f])}if(t){let f;if(e)f=d.index.count;else if(d.attributes.position!==void 0)f=d.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,f,h),c+=f}}if(e){let h=0;const d=[];for(let u=0;u<s.length;++u){const f=s[u].index;for(let g=0;g<f.count;++g)d.push(f.getX(g)+h);h+=s[u].attributes.position.count}l.setIndex(d)}for(const h in r){const d=jc(r[h]);if(!d)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;l.setAttribute(h,d)}for(const h in a){const d=a[h][0].length;if(d===0)break;l.morphAttributes=l.morphAttributes||{},l.morphAttributes[h]=[];for(let u=0;u<d;++u){const f=[];for(let v=0;v<a[h].length;++v)f.push(a[h][v][u]);const g=jc(f);if(!g)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;l.morphAttributes[h].push(g)}}return l}function jc(s){let t,e,n,i=-1,r=0;for(let c=0;c<s.length;++c){const h=s[c];if(t===void 0&&(t=h.array.constructor),t!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(e===void 0&&(e=h.itemSize),e!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=h.normalized),n!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(i===-1&&(i=h.gpuType),i!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*e}const a=new t(r),o=new Re(a,e,n);let l=0;for(let c=0;c<s.length;++c){const h=s[c];if(h.isInterleavedBufferAttribute){const d=l/e;for(let u=0,f=h.count;u<f;u++)for(let g=0;g<e;g++){const v=h.getComponent(u,g);o.setComponent(u+d,g,v)}}else a.set(h.array,l);l+=h.count*e}return i!==void 0&&(o.gpuType=i),o}const Jc=new se,pa=new Ne,ma=new tn,Jh=new D,Qh=new D;function Ae(s,t,e,n=0,i=0,r=0,a=1,o=a,l=a){return ma.set(n,i,r),pa.setFromEuler(ma),new se().compose(Jh.set(s,t,e),pa,Qh.set(a,o,l))}function jt(s,t,e){const n=s.index?s.toNonIndexed():s.clone();e&&n.applyMatrix4(e);const i=t instanceof Et?t:new Et(t),r=n.attributes.position.count,a=new Float32Array(r*3);for(let o=0;o<r;o++)a[o*3]=i.r,a[o*3+1]=i.g,a[o*3+2]=i.b;return n.setAttribute("color",new Re(a,3)),n.deleteAttribute("uv"),n.deleteAttribute("normal"),n}function He(s){const t=Sv(s,!1);t.computeVertexNormals();for(const e of s)e.dispose();return t}function ri(s,t,e){const n=s.index?s.toNonIndexed():s,i=n.attributes.position;for(let r=0;r<i.count;r++){const a=i.getX(r),o=i.getY(r),l=i.getZ(r),c=Math.round(a*53.1)*7.13+Math.round(o*53.1)*3.71+Math.round(l*53.1)*1.93+e;i.setXYZ(r,a+(ae(c,1.7)-.5)*t,o+(ae(c,5.3)-.5)*t,l+(ae(c,9.1)-.5)*t)}return n}const Sn=s=>new Et(s,s,s);function ro(s,t,e,n,i,r){const a=[],o=e-n;for(let c=0;c<s;c++){const h=c/(s-1||1),d=t*(1-h*.72),u=o/s*(1.75-h*.35),f=n+o*c/s+u*.5-i,g=ri(new es(d,u,7,1,c>0),d*.16,r+c*3);a.push(jt(g,Sn(.66+h*.34),Ae((ae(r,c)-.5)*.18,f,(ae(c,r)-.5)*.18,0,c*.9)))}const l=jt(new Ie(t*.07,t*.13,n+o*.35,5,1),5190944,Ae(0,(n+o*.35)*.5-.2,0));return{foliage:He(a),trunk:He([l]),radius:t*.14+.1,height:e}}function Qc(s,t,e,n,i){const r=n.map(([o,l,c,h],d)=>jt(ri(new cn(h,0),h*.3,i+d*5),Sn(.72+l/(s+2)*.28),Ae(o,l,c,0,d*1.3,0,1,.82,1))),a=jt(new Ie(t*.6,t,s,5,1),e,Ae(0,s*.5-.15,0,0,0,.04));return{foliage:He(r),trunk:He([a]),radius:t+.08,height:s+2}}function sl(s){switch(s){case"pine":return ro(4,2,8.6,1.5,.2,11);case"fir":return ro(5,1.8,12.5,1.9,.5,23);case"larch":return ro(3,1.5,7.4,1.8,.1,37);case"birch":return Qc(4.4,.13,15328472,[[.1,4.6,0,1.25],[-.7,3.8,.4,.95],[.75,3.7,-.35,.9],[0,5.5,.1,.85]],41);case"juniper":return Qc(1.5,.2,7033920,[[0,2,0,1.2],[.75,1.6,.3,.85],[-.65,1.7,-.4,.8]],53);case"snag":{const e=[jt(new Ie(.07,.24,6.2,5,1),9075304,Ae(0,3,0,0,0,.05)),jt(new Ie(.03,.08,1.8,4,1),9075304,Ae(.55,4,0,0,0,-.95)),jt(new Ie(.03,.07,1.4,4,1),9075304,Ae(-.4,4.9,.2,.3,0,.85)),jt(new Ie(.02,.06,1.1,4,1),9075304,Ae(.1,3.1,-.4,-.9,0,.1))];return{foliage:null,trunk:He(e),radius:.3,height:6}}case"bush":return{foliage:He([jt(ri(new cn(.62,0),.2,61),Sn(.8),Ae(0,.38,0,0,0,0,1,.75,1)),jt(ri(new cn(.44,0),.16,67),Sn(1),Ae(.48,.3,.2,0,1,0,1,.75,1)),jt(ri(new cn(.38,0),.14,71),Sn(.9),Ae(-.4,.26,-.25,0,2,0,1,.75,1))]),trunk:null,radius:0,height:.9};case"sage":return{foliage:He([jt(ri(new cn(.42,0),.18,73),Sn(.85),Ae(0,.22,0,0,0,0,1.2,.7,1)),jt(ri(new cn(.3,0),.14,79),Sn(1),Ae(.3,.2,.18,0,1,0,1.1,.7,1))]),trunk:null,radius:0,height:.5};case"yucca":{const t=[];for(let e=0;e<9;e++){const n=e/9*Math.PI*2,i=.5+ae(e,3)*.6;t.push(jt(new es(.07,.85,3,1),Sn(.75+ae(e,7)*.25),Ae(Math.sin(n)*.2,.36,Math.cos(n)*.2,i*Math.cos(n),0,-i*Math.sin(n))))}return t.push(jt(new es(.06,.9,3,1),Sn(1),Ae(0,.48,0))),{foliage:He(t),trunk:null,radius:0,height:.9}}case"fern":{const t=[];for(let e=0;e<7;e++){const n=e/7*Math.PI*2+ae(e,1)*.5,i=.6+ae(e,2)*.35,r=new Se;r.setAttribute("position",new ce([0,.02,-.05,0,.02,.05,i*.6,.34,.13,0,.02,-.05,i*.6,.34,.13,i*.6,.34,-.13,i*.6,.34,-.13,i*.6,.34,.13,i,.16,0],3)),t.push(jt(r,Sn(.78+ae(e,5)*.22),Ae(0,0,0,0,n,0)))}return{foliage:He(t),trunk:null,radius:0,height:.4}}}}function wv(s){var n,i;const t=sl(s),e=t.height;if((n=t.foliage)==null||n.dispose(),(i=t.trunk)==null||i.dispose(),s==="pine"||s==="fir"||s==="larch"){const r=s==="fir"?1.75:s==="larch"?1.5:2,a=s==="fir"?1.9:1.5,o=e-a;return{foliage:He([jt(new es(r,o*.66,5,1),Sn(.72),Ae(0,a+o*.33,0)),jt(new es(r*.62,o*.6,5,1),Sn(.95),Ae(0,a+o*.7,0,0,.6))]),trunk:He([jt(new Ie(r*.08,r*.12,a+.6,4,1),5190944,Ae(0,a*.5,0))]),radius:t.radius,height:e}}if(s==="birch"||s==="juniper"){const r=s==="birch"?4.6:1.9,a=s==="birch"?1.5:1.3;return{foliage:He([jt(ri(new cn(a,0),a*.3,97),Sn(.86),Ae(0,r,0,0,0,0,1,.85,1))]),trunk:He([jt(new Ie(.09,.14,r,4,1),s==="birch"?15328472:7033920,Ae(0,r*.5,0))]),radius:t.radius,height:e}}return sl(s)}function ao(s){const t=s%2===0?new va(1,0):new cn(1,0),e=jt(ri(t,.42,s*13.7),16777215,Ae(0,.22,0,0,0,0,1.15,.7,.95));return e.computeVertexNormals(),e}function Tv(){const s=[],t=[];for(let i=0;i<5;i++){const r=i/5*Math.PI*2+ae(i,11)*.8,a=.06+ae(i,13)*.12,o=.16+ae(i,17)*.16,l=.035,c=Math.sin(r)*.05,h=Math.cos(r)*.05,d=Math.cos(r)*l,u=-Math.sin(r)*l,f=[c-d,0,h-u],g=[c+d,0,h+u],v=[c+Math.sin(r)*a,o,h+Math.cos(r)*a];s.push(...f,...g,...v,...g,...f,...v);for(let m=0;m<2;m++)t.push(.62,.62,.62,.62,.62,.62,1,1,1)}const e=new Se;e.setAttribute("position",new ce(s,3)),e.setAttribute("color",new ce(t,3));const n=new Float32Array(s.length);for(let i=1;i<n.length;i+=3)n[i]=1;return e.setAttribute("normal",new Re(n,3)),e}function Ev(){const s=jt(new _a(.05,0),16777215,Ae(0,.25,0,0,.4,0,1,.75,1)),t=jt(new Ie(.006,.009,.24,3,1),new Et(.22,.42,.16),Ae(0,.12,0));return He([s,t])}class Oi{constructor(){L(this,"mats",[]);L(this,"cols",[]);L(this,"count",0)}add(t,e,n,i,r,a,o,l,c=0,h=0){ma.set(c,i,h),pa.setFromEuler(ma),Jc.compose(Jh.set(t,e,n),pa,Qh.set(r,a,o));for(let d=0;d<16;d++)this.mats.push(Jc.elements[d]);l?this.cols.push(l.r,l.g,l.b):this.cols.push(1,1,1),this.count++}build(t,e,n,i){if(this.count===0)return null;const r=new xl(t,e,this.count);return r.instanceMatrix.array.set(this.mats),r.instanceColor=new la(new Float32Array(this.cols),3),r.castShadow=n,r.receiveShadow=i,r.matrixAutoUpdate=!1,r.computeBoundingSphere(),r}}const oo=new Et;function Kr(s,t,e=.1){oo.setHex(s[Math.floor(t*s.length)%s.length]);const n=1-e+ae(t*91.7,3.3)*e*2;return oo.multiplyScalar(n),oo}function th(s,t){let e=0;for(const i of s)e+=i.weight;let n=0;for(const i of s)if(n+=i.weight/e,t<=n)return i;return s[s.length-1]}function Av(s,t,e,n,i,r,a,o){const l=El(i*7919+13),c=e.bounds,h=[],d=(U,I,F)=>{for(const O of a){const N=U-O.x,Q=I-O.z,Y=O.r+F;if(N*N+Q*Q<Y*Y)return!0}return!1},u=new Fe({vertexColors:!0,roughness:.9,metalness:0,flatShading:!0}),f=new Fe({vertexColors:!0,roughness:.95,metalness:0,flatShading:!0}),g=new Fe({vertexColors:!0,roughness:.92,metalness:0,flatShading:!0});lo(u,.02,h);const v=new Map,m=new Map,p=(U,I)=>{const F=I?`${U}:far`:U;let O=v.get(F);return O||(O=I?wv(U):sl(U),v.set(F,O),m.set(F,{foliage:new Oi,trunk:new Oi})),{geo:O,batch:m.get(F)}},_=(U,I,F,O,N,Q,Y,ot,lt=!1)=>{const{geo:G,batch:z}=p(U,lt),K=Y*37.7,$=N*(.9+ae(I,O)*.25),it=G.radius>0?.05:.12,dt=(ae(O,I)-.5)*it,wt=(ae(I*2,O*3)-.5)*it;G.foliage&&z.foliage.add(I,F,O,K,N,$,N,Kr(Q,Y,.12),dt,wt),G.trunk&&z.trunk.add(I,F,O,K,N,$,N,void 0,dt,wt),ot&&G.radius>0&&r.push({x:I,z:O,radius:G.radius*N,minY:F-.5,maxY:F+G.height*$,label:U==="snag"?"a dead tree":"a tree"})},M=5.4;for(let U=c.minX+4;U<c.maxX-4;U+=M)for(let I=c.minZ+4;I<c.maxZ-4;I+=M){const F=l(),O=l(),N=l(),Q=U+(F-.5)*M*.95,Y=I+(O-.5)*M*.95,ot=Xi(Q+i*11,Y-i*5,n.groveScale,3)-n.groveBias;if(ot<0||N>n.treeDensity*Qe(.35+ot*2.6,0,1))continue;const lt=t.locate(Q,Y,50);let G=!1;const z=!lt||lt.dist>45;if(z&&N>n.treeDensity*.7)continue;if(lt){const wt=t.halfWidthAt(lt);if(lt.dist<wt+3.1)continue;G=lt.dist<wt+22}if(d(Q,Y,3)||e.slopeAt(Q,Y)>.95)continue;const $=e.naturalHeight(Q,Y);if(o!==void 0&&$<o+.5||n.terrain.snowLine!==void 0&&$>n.terrain.snowLine+26)continue;const it=th(n.trees,l()),dt=.72+l()*.68;_(it.kind,Q,$-.12,Y,dt,it.tint,l(),G,z)}const x=[ao(1),ao(2),ao(3)],P=[new Oi,new Oi,new Oi],w=4.2;for(let U=c.minX+20;U<c.maxX-20;U+=w)for(let I=c.minZ+20;I<c.maxZ-20;I+=w){const F=l(),O=l(),N=l(),Q=U+(F-.5)*w,Y=I+(O-.5)*w,ot=t.locate(Q,Y,50);if(!ot)continue;const lt=t.halfWidthAt(ot);if(ot.dist<lt+1||ot.dist>52||d(Q,Y,1.5))continue;const G=e.naturalHeight(Q,Y);if(o!==void 0&&G<o+.3)continue;const z=e.slopeAt(Q,Y);if(N<n.understoryDensity*.22&&z<.8&&n.understory.length){const K=th(n.understory,l());_(K.kind,Q,G-.04,Y,.7+l()*.7,K.tint,l(),!1)}else if(N>1-n.rockDensity*.16){const K=Math.floor(l()*3),$=.22+l()*l()*.75;P[K].add(Q,G-$*.12,Y,l()*6.28,$*(.8+l()*.6),$*(.7+l()*.5),$,Kr(n.rockTint,l(),.1))}}const A=15;for(let U=c.minX+10;U<c.maxX-10;U+=A)for(let I=c.minZ+10;I<c.maxZ-10;I+=A){const F=l(),O=l();if(l()>n.boulderDensity*.5)continue;const Q=U+(F-.5)*A,Y=I+(O-.5)*A,ot=t.locate(Q,Y,30),lt=1.1+l()*l()*2.6;let G=!1;if(ot){const $=t.halfWidthAt(ot);if(ot.dist<$+2.4+lt)continue;G=ot.dist<$+24}if(d(Q,Y,2+lt))continue;const z=e.naturalHeight(Q,Y);if(o!==void 0&&z<o)continue;const K=Math.floor(l()*3);P[K].add(Q,z-lt*.25,Y,l()*6.28,lt*(.9+l()*.5),lt*(.75+l()*.5),lt,Kr(n.rockTint,l(),.08)),G&&r.push({x:Q,z:Y,radius:lt*.82,minY:z-1,maxY:z+lt*.85,label:"a boulder"})}const R=new Oi,y=new Oi;if(n.grassDensity>0)for(let U=2;U<t.length-1;U+=.9){const I=t.poseAt(U),F=Math.round(8*n.grassDensity+l()*3);for(let O=0;O<F;O++){const N=l()<.5?-1:1,Q=I.halfW+.15+l()*l()*11,Y=I.x+I.rx*N*Q+(l()-.5)*.9,ot=I.z+I.rz*N*Q+(l()-.5)*.9,lt=e.sample(Y,ot);if(lt.onTrail||o!==void 0&&lt.height<o+.1||d(Y,ot,.2))continue;const G=.65+l()*.75;R.add(Y,lt.height-.02,ot,l()*6.28,G,G*(.8+l()*.7),G,Kr(n.grassTint,l(),.14))}}if(n.flowerDensity>0&&n.flowerColors.length)for(let U=6;U<t.length-4;U+=7){if(l()>n.flowerDensity*.75)continue;const I=t.poseAt(U+l()*5),F=l()<.5?-1:1,O=I.halfW+.9+l()*8,N=I.x+I.rx*F*O,Q=I.z+I.rz*F*O,Y=new Et(n.flowerColors[Math.floor(l()*n.flowerColors.length)]),ot=8+Math.floor(l()*16),lt=.8+l()*1.8;for(let G=0;G<ot;G++){const z=l()*6.28,K=Math.sqrt(l())*lt,$=N+Math.cos(z)*K,it=Q+Math.sin(z)*K,dt=e.sample($,it);if(dt.trailDist<I.halfW+.5&&dt.trailS>=0||o!==void 0&&dt.height<o+.1||d($,it,.2))continue;const wt=.8+l()*.9;y.add($,dt.height-.01,it,l()*6.28,wt,wt,wt,Y)}}for(const[U,I]of m){const F=v.get(U),O=U.endsWith(":far"),N=F.height>2&&!O;if(F.foliage){const Q=I.foliage.build(F.foliage,u,N,!0);Q&&s.add(Q)}if(F.trunk){const Q=I.trunk.build(F.trunk,f,!O,!0);Q&&s.add(Q)}}P.forEach((U,I)=>{const F=U.build(x[I],g,!0,!0);F&&s.add(F)});const b=new Fe({vertexColors:!0,roughness:1,metalness:0});lo(b,.16,h);const C=R.build(Tv(),b,!1,!0);C&&s.add(C);const B=new Fe({vertexColors:!0,roughness:.8,metalness:0,flatShading:!0});lo(B,.12,h);const H=y.build(Ev(),B,!1,!0);return H&&s.add(H),{windMaterials:h}}const Al={uTime:{value:0}};function lo(s,t,e){s.onBeforeCompile=n=>{n.uniforms.uTime=Al.uTime,n.vertexShader=n.vertexShader.replace("#include <common>",`#include <common>
uniform float uTime;`).replace("#include <begin_vertex>",`#include <begin_vertex>
        #ifdef USE_INSTANCING
          vec3 wBase = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
          float wPhase = wBase.x * 0.21 + wBase.z * 0.17;
          float wAmt = ${t.toFixed(3)} * max(0.0, position.y) ;
          transformed.x += sin(uTime * 1.7 + wPhase) * wAmt;
          transformed.z += cos(uTime * 1.3 + wPhase * 1.3) * wAmt * 0.7;
        #endif`)},e.push(s)}const _n=(s,t,e,n=0,i=0,r=0,a=1,o=a,l=a)=>new se().compose(new D(s,t,e),new Ne().setFromEuler(new tn(n,i,r)),new D(a,o,l)),eh=[15226157,4034500,15911244,8115818,11832575,16052714,16748464,3107663];function Cv(s,t,e,n,i){const r=El(n*131+7),a=[];for(const u of t.markers)u.kind==="finish"&&a.push({s:u.s-3,n:14},{s:u.s+6,n:8}),u.kind==="checkpoint"&&a.push({s:u.s+2,n:4});for(const u of t.feats)u.lipAt===void 0||u.peak<1.7||a.push({s:u.s0+u.len*.85,n:3+Math.floor(r()*3)});a.push({s:13,n:5});const o=[];for(const u of a)for(let f=0;f<u.n;f++){const g=r()<.5?-1:1,v=u.s+(r()-.5)*9,m=t.poseAt(v),p=m.halfW+5.4+r()*2.6,_=m.x+m.rx*g*p,M=m.z+m.rz*g*p,x=Math.atan2(m.x-_,m.z-M)+(r()-.5)*.5;o.push({x:_,y:e(_,M),z:M,yaw:x,shirt:eh[Math.floor(r()*eh.length)],h:.88+r()*.22}),i.push({x:_,z:M,r:1.3})}if(o.length===0)return;const l=15250572,c=He([jt(new Ce(.4,.56,.24),16777215,_n(0,1.12,0)),jt(new Ce(.11,.5,.11),16777215,_n(-.3,1.52,0,0,0,.5)),jt(new Ce(.11,.5,.11),16777215,_n(.3,1.52,0,0,0,-.5))]),h=He([jt(new Ce(.15,.84,.17),2764083,_n(-.11,.42,0)),jt(new Ce(.15,.84,.17),2764083,_n(.11,.42,0)),jt(new cn(.15,0),l,_n(0,1.58,0)),jt(new Ce(.1,.1,.1),l,_n(-.43,1.76,0)),jt(new Ce(.1,.1,.1),l,_n(.43,1.76,0))]),d=(u,f)=>{const g=new Fe({vertexColors:!0,roughness:.85,flatShading:!0});g.onBeforeCompile=_=>{_.uniforms.uTime=Al.uTime,_.vertexShader=_.vertexShader.replace("#include <common>",`#include <common>
uniform float uTime;`).replace("#include <begin_vertex>",`#include <begin_vertex>
          #ifdef USE_INSTANCING
            vec3 sBase = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
            float sPh = sBase.x * 1.7 + sBase.z * 2.3;
            transformed.y += abs(sin(uTime * (4.0 + fract(sPh) * 2.0) + sPh)) * 0.14;
          #endif`)};const v=new xl(u,g,o.length),m=new Ve,p=new Et;return o.forEach((_,M)=>{m.position.set(_.x,_.y,_.z),m.rotation.set(0,_.yaw,0),m.scale.set(_.h,_.h,_.h),m.updateMatrix(),v.setMatrixAt(M,m.matrix),v.setColorAt(M,f?p.setHex(_.shirt):p.setRGB(1,1,1))}),v.castShadow=!0,v.receiveShadow=!0,v.matrixAutoUpdate=!1,v};s.add(d(c,!0),d(h,!1))}function Rv(s,t,e,n,i){const r=El(i*977+3),a=[],o=[],l=[],c=[],h=new Et(e.palette.trailRock),d=new Et;for(const f of t.feats){if(f.kind==="rocks"){const g=Math.round(f.len*2.2);for(let v=0;v<g;v++){const m=f.s0+.8+r()*(f.len-1.6),p=t.poseAt(m),_=(r()*2-1)*(p.halfW+.5),M=t.poseAt(m,_),x=.14+r()*r()*.34,P=n(M.x,M.z);d.copy(h).multiplyScalar(.75+r()*.5);const w=r()<.5?new va(1,0):new cn(1,0);a.push(jt(w,d,_n(M.x,P-x*.3,M.z,r()*.5,r()*6.3,r()*.5,x*(1+r()*.8),x*.42,x)))}}else if(f.kind==="roots"){const v=t.poseAt(f.s0+f.len/2).halfW+.6;for(let m=-1;m<f.len*.42+1;m++){let p=null;for(let _=-v;_<=v+.01;_+=.45){const M=(Math.PI/2+2*Math.PI*m-_*.55-Math.sin(_*.9)*.8)/2.4;if(M<.3||M>f.len-.3){p=null;continue}const x=t.poseAt(f.s0+M,_),P=new D(x.x,n(x.x,x.z)-.035,x.z);if(p){const w=new D().subVectors(P,p),A=w.length(),R=new se().compose(p.clone().addScaledVector(w,.5),new Ne().setFromUnitVectors(new D(0,1,0),w.normalize()),new D(1,1,1));o.push(jt(new Ie(.05,.062,A*1.06,5,1),ae(m,_)>.5?5913892:6965804,R))}p=P}}}else if(f.kind==="mud"){const g=Math.round(f.len/3.2);for(let v=0;v<g;v++){const m=f.s0+2.5+(v+r()*.6)/g*(f.len-5),p=t.poseAt(m),_=t.poseAt(m,(r()*2-1)*p.halfW*.5),M=.7+r()*.9,x=new Ml(M,7);x.rotateX(-Math.PI/2),l.push(jt(x,3812386,_n(_.x,n(_.x,_.z)+.035,_.z,0,r()*6.3,0,1,1,.55+r()*.4)))}}if(f.kind==="ledge"||f.kind==="double"){const g=f.s0-16;if(g<20)continue;const v=t.poseAt(g);for(const m of[-1,1]){const p=t.poseAt(g,m*(v.halfW+1.3)),_=n(p.x,p.z);c.push(jt(new Ie(.035,.045,1.5,5,1),4863268,_n(p.x,_+.7,p.z)));const M=p.yaw+Math.PI;c.push(jt(new Ce(.62,.62,.04),15909404,_n(p.x,_+1.6,p.z,0,M,Math.PI/4)));const x=Math.sin(M)*.03,P=Math.cos(M)*.03;c.push(jt(new Ce(.09,.3,.02),1316378,_n(p.x+x,_+1.66,p.z+P,0,M,0))),c.push(jt(new Ce(.09,.09,.02),1316378,_n(p.x+x,_+1.42,p.z+P,0,M,0)))}}}const u=(f,g,v)=>{if(!f.length)return;const m=new Kt(He(f),g);m.castShadow=v,m.receiveShadow=!0,m.matrixAutoUpdate=!1,s.add(m)};u(a,new Fe({vertexColors:!0,roughness:.92,flatShading:!0}),!0),u(o,new Fe({vertexColors:!0,roughness:.9,flatShading:!0}),!1),u(l,new Fe({vertexColors:!0,roughness:.08,metalness:.35}),!1),u(c,new Fe({vertexColors:!0,roughness:.7,flatShading:!0}),!0)}class Pv{constructor(t){L(this,"points");L(this,"uniforms",{uTime:{value:0},uCam:{value:new D},uDrift:{value:new D},uSize:{value:.07},uColor:{value:new Et},uOpacity:{value:.7},uScale:{value:600}});const e=t.count,n=new Float32Array(e*3);for(let a=0;a<e;a++)n[a*3]=Je(a*3.1+.3),n[a*3+1]=Je(a*7.3+1.7),n[a*3+2]=Je(a*5.7+4.1);const i=new Se;i.setAttribute("position",new Re(n,3)),this.uniforms.uDrift.value.set(...t.drift),this.uniforms.uSize.value=t.size,this.uniforms.uColor.value.setHex(t.color),this.uniforms.uOpacity.value=t.opacity;const r=new $e({uniforms:this.uniforms,transparent:!0,depthWrite:!1,vertexShader:`
        uniform float uTime;
        uniform vec3 uCam;
        uniform vec3 uDrift;
        uniform float uSize;
        uniform float uScale;
        varying float vFade;
        const vec3 BOX = vec3(46.0, 18.0, 46.0);
        void main() {
          // Each mote lives at a fixed spot in the world, wrapped into a box that follows the camera.
          vec3 wobble = vec3(sin(uTime * 0.7 + position.y * 40.0), cos(uTime * 0.5 + position.x * 31.0), sin(uTime * 0.6 + position.z * 27.0)) * 0.35;
          vec3 p = position * BOX + uDrift * uTime + wobble;
          vec3 rel = mod(p - uCam, BOX) - BOX * 0.5;
          vec4 mv = viewMatrix * vec4(uCam + rel, 1.0);
          float dist = length(rel);
          vFade = smoothstep(23.0, 14.0, dist) * smoothstep(0.6, 2.2, dist);
          gl_PointSize = uSize * uScale / max(0.5, -mv.z);
          gl_Position = projectionMatrix * mv;
        }
      `,fragmentShader:`
        uniform vec3 uColor;
        uniform float uOpacity;
        varying float vFade;
        void main() {
          vec2 c = gl_PointCoord - 0.5;
          float d = dot(c, c) * 4.0;
          if (d > 1.0) discard;
          gl_FragColor = vec4(uColor, uOpacity * vFade * (1.0 - d));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `});this.points=new Oh(i,r),this.points.frustumCulled=!1,this.points.renderOrder=4}update(t,e){this.uniforms.uTime.value=t,this.uniforms.uCam.value.copy(e)}}class Lv{constructor(t,e,n){L(this,"group",new me);L(this,"birds",[]);const i=new Se;i.setAttribute("position",new ce([0,0,.14,0,0,-.14,.75,0,-.02],3)),i.computeVertexNormals();const r=new hi({color:n,side:Gn});for(let a=0;a<e;a++){const o=t.pts[Math.floor(Je(a*9.7+2)*(t.pts.length-1))],l=new me,c=new Kt(i,r),h=new Kt(i,r);h.scale.x=-1,l.add(c,h),l.scale.setScalar(1.3+Je(a*3.3)*.9),this.group.add(l),this.birds.push({root:l,l:c,r:h,radius:22+Je(a*5.1)*40,speed:(.16+Je(a*2.7)*.14)*(a%2?1:-1),phase:Je(a*8.3)*6.28,cx:o.x+(Je(a*4.4)-.5)*60,cz:o.z+(Je(a*6.6)-.5)*60,y:o.y+24+Je(a*1.9)*30})}}update(t){for(const e of this.birds){const n=e.phase+t*e.speed;e.root.position.set(e.cx+Math.cos(n)*e.radius,e.y+Math.sin(t*.4+e.phase)*2.5,e.cz+Math.sin(n)*e.radius),e.root.rotation.y=-n+(e.speed>0?Math.PI:0)+Math.PI/2;const i=Math.sin(t*7+e.phase)*.55;e.l.rotation.z=i,e.r.rotation.z=-i}}}const nh=3.6,rl=4.8,ih=new Et,xi=new Et;function co(s,t,e){const n=Qe(t,0,.9999)*(s.length-1),i=Math.floor(n);return ih.setHex(s[i]),xi.setHex(s[Math.min(s.length-1,i+1)]),e.copy(ih).lerp(xi,n-i)}function Dv(s,t,e){const n=s.pts,i=t.terrain;let r=1/0,a=-1/0,o=1/0,l=-1/0;for(const et of n)et.x<r&&(r=et.x),et.x>a&&(a=et.x),et.z<o&&(o=et.z),et.z>l&&(l=et.z);const c=120;r-=c,a+=c,o-=c,l+=c;let h=0,d=0,u=0;for(const et of n)h+=et.x,d+=et.z,u+=et.y;const f=n.length,g=h/f,v=d/f,m=u/f;let p=0,_=0,M=0,x=0,P=0;for(const et of n){const E=et.x-g,S=et.z-v,W=et.y-m;p+=E*E,_+=S*S,M+=E*S,x+=E*W,P+=S*W}const w=p*_-M*M||1,A=Qe((x*_-P*M)/w,-.22,.22),R=Qe((P*p-x*M)/w,-.22,.22),y=(et,E)=>m+A*(et-g)+R*(E-v),b=(et,E)=>{let S=0,W=0,Z=1/0;s.forEachNear(et,E,80,Lt=>{if(Lt%3!==0&&Lt!==n.length-1)return;const ht=n[Lt],Mt=et-ht.x,It=E-ht.z,Dt=Mt*Mt+It*It;if(Dt>6400)return;const bt=Math.sqrt(Dt);bt<Z&&(Z=bt);const Gt=1/((Dt+4)*(Dt+4)),Bt=Qe(Mt*ht.rx+It*ht.rz,-55,55),ne=ht.sideSlope*Math.sign(Bt)*Math.max(0,Math.abs(Bt)-ht.halfW-1.5);W+=Gt*(ht.y+ne),S+=Gt});const rt=y(et,E);let j,ut;if(S>0){ut=Z;const Lt=W/S;j=je(Lt,rt,gn(45,80,ut))}else ut=90,j=rt;const ct=gn(3,32,ut);j+=Xi(et+e,E-e,i.noiseScale,4)*i.noiseAmp*ct,j+=Xi(et-e*2,E+e,i.noiseScale*.22,3)*i.detailAmp*gn(1.5,14,ut);const mt=gn(i.wallStart,i.wallEnd,ut);if(i.wallAmp!==0){const Lt=.55+.75*fa(et*.9+e,E*.9,160,4);j+=i.wallAmp*mt*mt*Lt}return j},C=3.2,B=Math.ceil((a-r)/C),H=Math.ceil((l-o)/C),U=B+1,I=H+1,F=new Float32Array(U*I),O=new Float32Array(U*I),N=new Float32Array(U*I),Q=new Float32Array(U*I);for(let et=0;et<I;et++)for(let E=0;E<U;E++){const S=et*U+E,W=E===0||et===0||E===B||et===H,Z=W?0:(ae(E*1.31+e,et*2.17)-.5)*.62*C,rt=W?0:(ae(E*3.7-e,et*.91+4)-.5)*.62*C,j=r+E*C+Z,ut=o+et*C+rt;F[S]=j,O[S]=ut,N[S]=b(j,ut);const ct=s.locate(j,ut,16);if(ct){const mt=s.halfWidthAt(ct);Q[S]=.95*(1-gn(mt+1.4,mt+rl,ct.dist))}}const Y=(et,E,S,W,Z)=>{const rt=F[S],j=O[S],ut=F[W],ct=O[W],mt=F[Z],Lt=O[Z],ht=(ct-Lt)*(rt-mt)+(mt-ut)*(j-Lt),Mt=((ct-Lt)*(et-mt)+(mt-ut)*(E-Lt))/ht,It=((Lt-j)*(et-mt)+(rt-mt)*(E-Lt))/ht,Dt=1-Mt-It,bt=-1e-4;return Mt<bt||It<bt||Dt<bt?NaN:Mt*N[S]+It*N[W]+Dt*N[Z]},ot=(et,E,S,W)=>{if(S<0||W<0||S>=B||W>=H)return NaN;const Z=W*U+S,rt=Z+1,j=Z+U,ut=j+1;let ct;return S+W&1?(ct=Y(et,E,Z,j,ut),ct===ct?ct:Y(et,E,Z,ut,rt)):(ct=Y(et,E,Z,j,rt),ct===ct?ct:Y(et,E,rt,j,ut))},lt=(et,E)=>{const S=(et-r)/C,W=(E-o)/C,Z=Math.floor(S),rt=Math.floor(W);if(Z<1||rt<1||Z>=B-1||rt>=H-1)return b(et,E);let j=ot(et,E,Z,rt);if(j===j)return j;for(let ut=-1;ut<=1;ut++)for(let ct=-1;ct<=1;ct++)if(!(ct===0&&ut===0)&&(j=ot(et,E,Z+ct,rt+ut),j===j))return j;return b(et,E)},G=(et,E,S)=>{const W=lt(et,E);if(!S)return{height:W,surface:t.offTrailSurface,onTrail:!1,trailS:-1,trailLat:0,trailDist:99};const Z=s.halfWidthAt(S);if(S.dist>=Z+nh)return{height:W,surface:t.offTrailSurface,onTrail:!1,trailS:S.s,trailLat:S.lat,trailDist:S.dist};const rt=s.heightAt(S,et,E),j=gn(Z,Z+nh,S.dist),ut=S.dist<=Z+.25;return{height:je(rt,W,j),surface:ut?s.surfaceAt(S):t.offTrailSurface,onTrail:ut,trailS:S.s,trailLat:S.lat,trailDist:S.dist}},z=(et,E)=>G(et,E,s.locate(et,E,12)),K=(et,E)=>z(et,E).height,$=(et,E)=>{const W=(lt(et+1.6,E)-lt(et-1.6,E))/3.2,Z=(lt(et,E+1.6)-lt(et,E-1.6))/(2*1.6);return Math.hypot(W,Z)},it=t.palette,dt=(et,E,S,W,Z)=>{const rt=Xi(et+e*3,E,46,3)*.5+.5,j=ae(Math.floor(et*.7),Math.floor(E*.7));co(it.ground,Qe(rt*.85+j*.22-.03,0,1),Z);const ut=gn(.52,.74,Xi(et-40,E+e*2,70,3)*.5+.5);ut>0&&it.dry.length&&(co(it.dry,j,xi),Z.lerp(xi,ut*it.dryAmount));const ct=gn(i.rockSlope,i.rockSlope+.28,W+(j-.5)*.12);if(ct>0&&(co(it.rock,Qe(j*.7+(Xi(et,E+9,18,2)*.5+.5)*.4,0,1),xi),Z.lerp(xi,ct)),i.snowLine!==void 0){const mt=gn(i.snowLine-6,i.snowLine+10,S+Xi(et,E,30,2)*7)*(1-gn(.55,.95,W));mt>0&&(xi.setHex(it.snow??15988474),Z.lerp(xi,mt))}},wt=B*H*2,xt=new Float32Array(wt*9),Nt=new Float32Array(wt*9),Tt=new Et;let ft=0;const k=(et,E,S)=>{const W=F[et],Z=O[et],rt=N[et]-Q[et],j=F[E],ut=O[E],ct=N[E]-Q[E],mt=F[S],Lt=O[S],ht=N[S]-Q[S];xt[ft]=W,xt[ft+1]=rt,xt[ft+2]=Z,xt[ft+3]=j,xt[ft+4]=ct,xt[ft+5]=ut,xt[ft+6]=mt,xt[ft+7]=ht,xt[ft+8]=Lt;const Mt=j-W,It=N[E]-N[et],Dt=ut-Z,bt=mt-W,Gt=N[S]-N[et],Bt=Lt-Z,ne=It*Bt-Dt*Gt,V=Dt*bt-Mt*Bt,yt=Mt*Gt-It*bt,st=Math.hypot(ne,yt)/Math.max(1e-5,Math.abs(V)),J=(W+j+mt)/3,vt=(Z+ut+Lt)/3;dt(J,vt,(N[et]+N[E]+N[S])/3,st,Tt);const pt=.94+ae(J*.37,vt*.53)*.12;for(let Rt=0;Rt<3;Rt++)Nt[ft+Rt*3]=Tt.r*pt,Nt[ft+Rt*3+1]=Tt.g*pt,Nt[ft+Rt*3+2]=Tt.b*pt;ft+=9};for(let et=0;et<H;et++)for(let E=0;E<B;E++){const S=et*U+E,W=S+1,Z=S+U,rt=Z+1;E+et&1?(k(S,Z,rt),k(S,rt,W)):(k(S,Z,W),k(W,Z,rt))}const Vt=new Se;Vt.setAttribute("position",new Re(xt,3)),Vt.setAttribute("color",new Re(Nt,3)),Vt.computeVertexNormals();const Pt=new Fe({vertexColors:!0,roughness:.96,metalness:0,flatShading:!0}),Ot=new Kt(Vt,Pt);Ot.receiveShadow=!0,Ot.matrixAutoUpdate=!1;const Ft=kv(s,t,z,dt,$),ie=Iv(t,e,{minX:r,maxX:a,minZ:o,maxZ:l},b,dt);return{mesh:Ot,ribbon:Ft,farMesh:ie,bounds:{minX:r,maxX:a,minZ:o,maxZ:l},sample:z,heightAt:K,naturalHeight:lt,slopeAt:$,colorAt:dt}}function kv(s,t,e,n,i){const r=[];for(let w=0;w<=s.length;w+=1.25)r.push(w);r.push(s.length);for(const w of s.feats){for(const A of w.breaks)r.push(Qe(w.s0+A,0,s.length));r.push(w.s0,w.s0+w.len)}r.sort((w,A)=>w-A);const a=[];for(const w of r)(a.length===0||w-a[a.length-1]>.045)&&a.push(w);const o=[[0,0,0],[.34,0,0],[.68,0,0],[1,0,0],[1,.7,0],[1,1.7,0],[1,2.9,0],[1,rl,0],[1,rl+1.6,-.75]],l=[];for(let w=o.length-1;w>=1;w--)l.push([-o[w][0],-o[w][1],o[w][2]]);for(const w of o)l.push(w);const c=l.length,h=new Float32Array(a.length*c*3),d=new Float32Array(a.length*c*3),u=t.palette,f=new Et,g=new Et,v=new Et,m=(w,A,R,y)=>{w==="mud"?y.setHex(u.mud):w==="rock"?y.setHex(u.trailRock):w==="wood"?y.setHex(10119996):y.setHex(u.dirt),v.setHex(u.dirtDark),y.lerp(v,Qe(R*.75+(A-.5)*.5,0,1))},p=w=>{let A=0;for(const R of s.feats){if(R.lipAt===void 0)continue;const y=R.s0+R.lipAt;w<=y+.05&&(A=Math.max(A,gn(y-2.4,y-.3,w)))}return A};for(let w=0;w<a.length;w++){const A=s.poseAt(a[w]),R=p(a[w]);for(let y=0;y<c;y++){const[b,C,B]=l[y],H=b*A.halfW+C,U=A.x+A.rx*H,I=A.z+A.rz*H,F=e(U,I),O=(w*c+y)*3;h[O]=U,h[O+1]=F.height+B,h[O+2]=I;const N=ae(Math.floor(U*1.3),Math.floor(I*1.3)),Q=Math.abs(H)/A.halfW;if(n(U,I,F.height,i(U,I),g),Q<=1.001)m(F.surface===t.offTrailSurface?"dirt":F.surface,N,Math.pow(Q,2.4)*.55,f),v.setHex(u.dirtLight),f.lerp(v,Math.max(0,.42-Q*.75)*(.6+N*.5)),R>0&&f.lerp(v,R*.7);else{m("dirt",N,.75,f);const Y=gn(0,1.9,Math.abs(H)-A.halfW+(N-.5)*.7);f.lerp(g,Y)}d[O]=f.r,d[O+1]=f.g,d[O+2]=f.b}}const _=[];for(let w=0;w<a.length-1;w++)for(let A=0;A<c-1;A++){const R=w*c+A,y=R+1,b=R+c,C=b+1;w+A&1?_.push(R,C,b,R,y,C):_.push(R,y,b,y,C,b)}const M=new Se;M.setAttribute("position",new Re(h,3)),M.setAttribute("color",new Re(d,3)),M.setIndex(_),M.computeVertexNormals();const x=new Fe({vertexColors:!0,roughness:.94,metalness:0,flatShading:!0,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-6}),P=new Kt(M,x);return P.receiveShadow=!0,P.matrixAutoUpdate=!1,P}function Iv(s,t,e,n,i){const o=e.minX-760,l=e.minZ-760,c=Math.ceil((e.maxX-e.minX+760*2)/26),h=Math.ceil((e.maxZ-e.minZ+760*2)/26),d=c+1,u=new Float32Array(d*(h+1)),f=new Float32Array(d*(h+1)),g=new Float32Array(d*(h+1)),v=new Uint8Array(d*(h+1)),m=s.terrain;for(let R=0;R<=h;R++)for(let y=0;y<=c;y++){const b=R*d+y,C=o+y*26+(ae(y+t,R)-.5)*26*.55,B=l+R*26+(ae(y,R-t)-.5)*26*.55;f[b]=C,g[b]=B;const H=Math.max(e.minX-C,C-e.maxX,e.minZ-B,B-e.maxZ);let U=n(Qe(C,e.minX-400,e.maxX+400),Qe(B,e.minZ-400,e.maxZ+400));const I=gn(0,520,H);U+=m.farRelief*I*(fa(C+t*5,B,420,5)-.32)*2.2,U+=m.farRise*I*I,H<-26?(v[b]=1,U-=14):U-=2.2,u[b]=U}const p=[],_=[],M=new Et,x=new Et(s.fogColor),P=(R,y,b)=>{if(v[R]&&v[y]&&v[b])return;const C=(f[R]+f[y]+f[b])/3,B=(g[R]+g[y]+g[b])/3,H=u[y]-u[R],U=u[b]-u[R],I=f[y]-f[R],F=g[y]-g[R],O=f[b]-f[R],N=g[b]-g[R],Q=H*N-F*U,Y=F*O-I*N,ot=I*U-H*O,lt=Math.hypot(Q,ot)/Math.max(1e-5,Math.abs(Y));i(C,B,(u[R]+u[y]+u[b])/3,lt*.8,M);const G=Math.max(e.minX-C,C-e.maxX,e.minZ-B,B-e.maxZ);M.lerp(x,gn(120,760,G)*.35);const z=.93+ae(C*.11,B*.13)*.14;for(const K of[R,y,b])p.push(f[K],u[K],g[K]),_.push(M.r*z,M.g*z,M.b*z)};for(let R=0;R<h;R++)for(let y=0;y<c;y++){const b=R*d+y,C=b+1,B=b+d,H=B+1;y+R&1?(P(b,B,H),P(b,H,C)):(P(b,B,C),P(C,B,H))}const w=new Se;w.setAttribute("position",new ce(p,3)),w.setAttribute("color",new ce(_,3)),w.computeVertexNormals();const A=new Kt(w,new Fe({vertexColors:!0,roughness:1,metalness:0,flatShading:!0}));return A.matrixAutoUpdate=!1,A}const Uv={meadow:{skyTop:4025796,skyMid:10273770,skyHorizon:16768174,sunDir:[-.62,.36,.5],sunColor:16767398,sunIntensity:3.1,sunDisc:16773583,hemiSky:12375807,hemiGround:9075278,hemiIntensity:1.66,fogColor:15783604,fogNear:70,fogFar:880,exposure:1.12,cloudColor:16774114,cloudShade:14858652,cloudCount:14,peaks:{color:8227494,snow:16643050,height:420,mesa:!1,haze:.5},offTrailSurface:"grass",palette:{ground:[5012010,6262577,7841338,9680968],dry:[12168533,10852424],dryAmount:.6,rock:[8090732,9800832,11313812],dirt:11106892,dirtDark:7293483,dirtLight:13475948,mud:4928547,trailRock:9209728},terrain:{noiseAmp:3.2,noiseScale:120,detailAmp:.5,wallAmp:34,wallStart:42,wallEnd:80,rockSlope:.62,snowLine:108,farRelief:90,farRise:60},trees:[{kind:"pine",weight:5,tint:[3107381,3897916,2776115]},{kind:"fir",weight:3,tint:[2382388,3107388]},{kind:"larch",weight:2,tint:[14263610,13208876,14924106]},{kind:"birch",weight:1.5,tint:[9417284,11059274,14072126]}],treeDensity:.62,groveScale:95,groveBias:.12,understory:[{kind:"bush",weight:1,tint:[5212726,6986300,4160052]}],understoryDensity:.35,rockTint:[9275520,10722192,7828334],rockDensity:.3,boulderDensity:.1,grassTint:[7317050,9091140,10929234,12764250],grassDensity:1,flowerColors:[16766023,16183780,15167313,8038399,15902664],flowerDensity:1,water:{level:-9,color:4165552},accent:16747050,motes:{color:16773808,count:340,size:.055,drift:[.5,.12,.25],opacity:.6},birds:7,ambience:{wind:.45,tone:420,birdsong:1.6}},mesa:{skyTop:2898562,skyMid:11565734,skyHorizon:16753502,sunDir:[.55,.26,.62],sunColor:16757370,sunIntensity:3.3,sunDisc:16769712,hemiSky:11122416,hemiGround:11037256,hemiIntensity:1.57,fogColor:15906186,fogNear:90,fogFar:1e3,exposure:1.12,cloudColor:16767424,cloudShade:14256760,cloudCount:9,peaks:{color:11884858,snow:null,height:300,mesa:!0,haze:.55},offTrailSurface:"dirt",palette:{ground:[11558712,12414018,13204044,12743752],dry:[9411166,8161876],dryAmount:.42,rock:[10240809,12081718,8533279,13201221],dirt:15318416,dirtDark:10114610,dirtLight:16309432,mud:8014384,trailRock:11561544},terrain:{noiseAmp:2.6,noiseScale:150,detailAmp:.45,wallAmp:-26,wallStart:40,wallEnd:78,rockSlope:.45,farRelief:70,farRise:-30},trees:[{kind:"juniper",weight:5,tint:[5204794,6126146,4481082]},{kind:"snag",weight:1.2,tint:[11573890,10126444]}],treeDensity:.26,groveScale:70,groveBias:.2,understory:[{kind:"sage",weight:4,tint:[9412724,8228968,10661504]},{kind:"yucca",weight:1.4,tint:[8034898,9087068]}],understoryDensity:.7,rockTint:[11884858,10240809,13201221],rockDensity:.5,boulderDensity:.3,grassTint:[13217898,12098650,11053160],grassDensity:.4,flowerColors:[16766023,16747100,15918792],flowerDensity:.25,accent:3461312,motes:{color:16763024,count:300,size:.07,drift:[1.6,.05,.5],opacity:.6},birds:4,ambience:{wind:.8,tone:620,birdsong:.25}},forest:{skyTop:7183016,skyMid:11127238,skyHorizon:14412252,sunDir:[.4,.62,-.45],sunColor:16773583,sunIntensity:2.6,sunDisc:16776168,hemiSky:12180687,hemiGround:4872762,hemiIntensity:1.75,fogColor:11849664,fogNear:26,fogFar:340,exposure:1.15,cloudColor:16054514,cloudShade:12571336,cloudCount:18,peaks:{color:4877922,snow:null,height:260,mesa:!1,haze:.72},offTrailSurface:"grass",palette:{ground:[3037740,3893810,5012024,5933122],dry:[7035190,5916972,8022080],dryAmount:.75,rock:[5660762,7042412,4476232],dirt:7558457,dirtDark:4534559,dirtLight:9399882,mud:3811868,trailRock:6976108},terrain:{noiseAmp:4.2,noiseScale:90,detailAmp:.7,wallAmp:24,wallStart:36,wallEnd:80,rockSlope:.75,farRelief:60,farRise:40},trees:[{kind:"fir",weight:6,tint:[2051891,2513464,1721389]},{kind:"pine",weight:3,tint:[2776886,2314799]},{kind:"snag",weight:.5,tint:[8022616]},{kind:"birch",weight:1,tint:[6986302,8235846]}],treeDensity:.95,groveScale:60,groveBias:-.5,understory:[{kind:"fern",weight:5,tint:[5214010,6266948,4160052]},{kind:"bush",weight:1.5,tint:[3829300,3104560]}],understoryDensity:1,rockTint:[6122076,7306344,5003852],rockDensity:.55,boulderDensity:.25,grassTint:[5212726,6265406,4160050],grassDensity:.7,flowerColors:[16183780,14272767,16769162],flowerDensity:.3,water:{level:-6,color:3960678},accent:16763196,motes:{color:15138768,count:420,size:.055,drift:[.15,-.22,.1],opacity:.55},birds:3,ambience:{wind:.3,tone:300,birdsong:2.4}},quarry:{skyTop:2385608,skyMid:8369386,skyHorizon:13625079,sunDir:[.35,.78,.5],sunColor:16774882,sunIntensity:3,sunDisc:16777215,hemiSky:12573951,hemiGround:6974050,hemiIntensity:1.84,fogColor:13230320,fogNear:110,fogFar:1050,exposure:1.08,cloudColor:16777215,cloudShade:13031142,cloudCount:20,peaks:{color:6715530,snow:null,height:240,mesa:!1,haze:.5},offTrailSurface:"rock",palette:{ground:[7109202,8226906,9213030,8028768],dry:[10131084,8815483,11052186],dryAmount:.85,rock:[5397610,6713470,4278614,8029330],dirt:10721412,dirtDark:7300954,dirtLight:12432287,mud:5196354,trailRock:7305606},terrain:{noiseAmp:3.6,noiseScale:110,detailAmp:.9,wallAmp:30,wallStart:34,wallEnd:76,rockSlope:.36,farRelief:55,farRise:30},trees:[{kind:"birch",weight:4,tint:[8826954,10272852,12894282]},{kind:"pine",weight:3,tint:[3501628,2908214]},{kind:"snag",weight:.6,tint:[9075820]}],treeDensity:.4,groveScale:75,groveBias:.28,understory:[{kind:"bush",weight:1,tint:[6261310,8034888]}],understoryDensity:.45,rockTint:[5923954,7108228,4871008],rockDensity:.85,boulderDensity:.5,grassTint:[9083476,10135646,11579498],grassDensity:.5,flowerColors:[16766023,16183780,11832575],flowerDensity:.45,water:{level:-5,color:3112847},accent:16734794,motes:{color:15791352,count:220,size:.06,drift:[.8,.04,.3],opacity:.5},birds:6,ambience:{wind:.55,tone:520,birdsong:.9}},alpine:{skyTop:2373756,skyMid:10915012,skyHorizon:16760732,sunDir:[.7,.2,.52],sunColor:16762010,sunIntensity:3.2,sunDisc:16773336,hemiSky:11123186,hemiGround:8024708,hemiIntensity:1.75,fogColor:15319744,fogNear:140,fogFar:1400,exposure:1.12,cloudColor:16770778,cloudShade:13081268,cloudCount:12,peaks:{color:6976150,snow:16773354,height:620,mesa:!1,haze:.42},offTrailSurface:"grass",palette:{ground:[6715466,8030290,9081952,10132070],dry:[10919020,9734238],dryAmount:.7,rock:[7633542,9344160,5922924,10659504],snow:16184310,dirt:9402980,dirtDark:6246208,dirtLight:11245180,mud:4536366,trailRock:8752022},terrain:{noiseAmp:4.5,noiseScale:130,detailAmp:1,wallAmp:-44,wallStart:26,wallEnd:80,rockSlope:.4,snowLine:112,farRelief:150,farRise:-70},trees:[{kind:"pine",weight:3,tint:[3104570,3828288]},{kind:"snag",weight:1,tint:[10129284]}],treeDensity:.14,groveScale:60,groveBias:.42,understory:[{kind:"bush",weight:1,tint:[6978116,8029770]}],understoryDensity:.3,rockTint:[8159886,9607332,6580854],rockDensity:1,boulderDensity:.6,grassTint:[9082452,10134110,11709034],grassDensity:.55,flowerColors:[16183780,11832575,16766023,8038399],flowerDensity:.5,accent:16765500,motes:{color:16777215,count:520,size:.07,drift:[1.4,-1.1,.4],opacity:.8},birds:3,ambience:{wind:1,tone:760,birdsong:.1}}},Zi=Math.PI/180;function sh(s,t){const e=t*Zi,n=s/(1-Math.cos(e)),i=n*Math.sin(e);return{len:i,f:r=>{const a=Qe(r,0,i);return n-Math.sqrt(Math.max(0,n*n-a*a))}}}function ho(s,t){const e=t*Zi;let n=2.6,i=9;const r=(n+i)*(1-Math.cos(e));let a=0;if(r>s){const u=s/r;n*=u,i*=u}else a=(s-r)/Math.tan(e);const o=n*Math.sin(e),l=i*Math.sin(e),c=o+a+l,h=s-n*(1-Math.cos(e)),d=h-a*Math.tan(e);return{len:c,breaks:[o,o+a],f:u=>{if(u<=0)return s;if(u<o)return s-(n-Math.sqrt(Math.max(0,n*n-u*u)));if(u<o+a)return h-(u-o)*Math.tan(e);if(u<c){const f=c-u;return Math.min(d,i-Math.sqrt(Math.max(0,i*i-f*f)))}return 0}}}function On(s,t,e){const n=[],i=Math.max(1,Math.ceil((t-s)/e));for(let r=0;r<=i;r++)n.push(s+(t-s)*r/i);return n}class er{constructor(t){L(this,"segs",[]);L(this,"feats",[]);L(this,"markers",[]);L(this,"cursor",0);L(this,"cur");L(this,"start");this.start={x:t.x??0,z:t.z??0,y:t.y,heading:(t.heading??0)*Zi},this.cur={grade:-.06,width:t.width??4.6,berm:"auto",sideSlope:0,surface:"dirt"}}get s(){return this.cursor}seg(t,e={}){return e.grade!==void 0&&(this.cur.grade=e.grade),e.width!==void 0&&(this.cur.width=e.width),e.sideSlope!==void 0&&(this.cur.sideSlope=e.sideSlope),e.surface!==void 0&&(this.cur.surface=e.surface),this.segs.push({len:t,turn:(e.turn??0)*Zi,grade:this.cur.grade,width:this.cur.width,berm:e.berm??"auto",sideSlope:this.cur.sideSlope,surface:this.cur.surface}),this.cursor+=t,this}addFeature(t,e){const n=this.cursor;return this.feats.push({...t,s0:n}),this.seg(t.len,{...e,turn:e.turn??0,berm:e.berm??0})}rollers(t,e,n,i={}){const r=t*n;return this.addFeature({kind:"rollers",len:r,height:a=>e*.5*(1-Math.cos(2*Math.PI*a/n)),breaks:On(0,r,n/10),peak:e,label:"Rollers"},i)}table(t,e={}){const n=sh(t,e.lip??28),i=e.deck??4.5,r=ho(t,e.land??26),a=n.len+i+r.len;return this.addFeature({kind:"table",len:a,height:o=>o<n.len?n.f(o):o<n.len+i?t:r.f(o-n.len-i),breaks:[...On(0,n.len,.55),n.len+i,...r.breaks.map(o=>n.len+i+o),...On(n.len+i,a,.9)],lipAt:n.len,peak:t,label:"Tabletop"},e)}double(t,e,n={}){const i=sh(t,n.lip??30),r=n.landH??t*.92,a=t/Math.tan(68*Zi),o=r>0?r/Math.tan(58*Zi):0,l=r>0?ho(r,n.land??28):{len:0,f:()=>0,breaks:[]},c=Math.max(e,a+o+.6),h=i.len+c,d=h+l.len+.5;return this.addFeature({kind:"double",len:d,height:u=>u<i.len?i.f(u):u<i.len+a?t*(1-(u-i.len)/a):u<h-o?0:u<h?r*(1-(h-u)/Math.max(.001,o)):l.f(u-h),breaks:[...On(0,i.len,.5),i.len+.02,i.len+a,h-o,h,...l.breaks.map(u=>h+u),...On(h,h+l.len,.9)],lipAt:i.len,peak:Math.max(t,r),label:r>0?"Gap Jump":"Kicker"},n)}ledge(t,e={}){const n=e.buildLen??9,i=e.flat??2.5,r=n+i,a=r+.3;return this.addFeature({kind:"ledge",len:a,height:o=>{if(o<n){const l=o/n;return t*l*l*(3-2*l)}return o<r?t:t*Math.max(0,1-(o-r)/.18)},breaks:[...On(0,n,1),r,r+.18],lipAt:r,peak:t,label:"Drop"},e)}rocks(t,e=.16,n={}){return this.addFeature({kind:"rocks",len:t,surface:"rock",height:(i,r,a,o)=>{const l=Math.min(1,i/2,(t-i)/2),c=ua(a*.85,o*.85)*.65+ua(a*2.1+9,o*2.1)*.35;return Math.max(0,l)*e*(c*2-.55)},breaks:On(0,t,.55),peak:e,label:"Rock Garden"},n)}roots(t,e=.09,n={}){return this.addFeature({kind:"roots",len:t,height:(i,r)=>{const a=Math.min(1,i/1.5,(t-i)/1.5),o=Math.max(0,Math.sin(i*2.4+r*.55+Math.sin(r*.9)*.8));return Math.max(0,a)*e*o*o*o*o},breaks:On(0,t,.33),peak:e,label:"Roots"},n)}mud(t,e={}){return this.addFeature({kind:"mud",len:t,surface:"mud",height:(n,i)=>{const r=Math.min(1,n/2.5,(t-n)/2.5);return-.1*Math.max(0,r)*Math.max(0,1-i*i/9)},breaks:On(0,t,1.2),peak:0,label:"Mud"},e)}log(t,e={}){const n=t/2,i=e.side??1,a=this.cur.width/2-1.45;return this.mark("log",{at:n,height:t,side:i,edge:a,label:`${Math.round(t*100)} cm log`}),this.addFeature({kind:"log",len:t,surface:"wood",height:(o,l)=>{const c=l*i-a;if(c>.12)return 0;const h=n+Math.sqrt(Math.max(0,n*n-(o-n)*(o-n)));return c>-.12?h*(.5-c/.24):h},breaks:On(0,t,t/6),peak:t,label:`${Math.round(t*100)} cm log`},e)}mound(t,e={}){const n=t/Math.tan(58*Zi),i=ho(t,e.land??28),r=n+i.len+.4;return this.addFeature({kind:"mound",len:r,height:a=>a<n?t*a/n:i.f(a-n),breaks:[n,...i.breaks.map(a=>n+a),...On(n,n+i.len,.9)],peak:t,label:"Landing"},e)}bridge(t,e,n={}){return this.mark("bridge",{at:t/2,len:t,h:e,deckW:n.deck??2.6,rampIn:n.rampIn??Math.max(5,e*5),rampOut:n.rampOut??Math.max(5,e*5)}),this.seg(t,{...n,berm:0})}woodKicker(t,e,n={}){return this.mark("kicker",{at:t/2,len:t,lip:e,deckW:n.deck??3.4}),this.seg(t,{...n,berm:0})}mark(t,e={}){const n={};for(const i of Object.keys(e)){const r=e[i];typeof r=="number"&&i!=="lat"&&i!=="up"&&i!=="at"&&(n[i]=r)}return this.markers.push({kind:t,s:this.cursor+(e.at??0),lat:e.lat??0,up:e.up??0,label:e.label??"",data:n}),this}checkpoint(t=""){return this.mark("checkpoint",{label:t})}finish(){return this.mark("finish",{label:"FINISH"})}build(){const e=this.cursor,n=Math.max(8,Math.round(e/1)),i=new Float32Array(n+1),r=new Float32Array(n+1),a=new Float32Array(n+1),o=new Float32Array(n+1),l=new Uint8Array(n+1),c=new Float32Array(n+1),h=[];let d=0,u=0;for(let y=0;y<=n;y++){const b=y*1;for(;d<this.segs.length-1&&b>=u+this.segs[d].len;)u+=this.segs[d].len,d++;const C=this.segs[d];i[y]=C.turn/C.len,r[y]=C.grade,a[y]=C.width,c[y]=C.sideSlope,C.berm==="auto"?l[y]=1:o[y]=C.berm,h.push(C.surface)}const f=(y,b)=>{const C=new Float32Array(y.length);for(let B=0;B<y.length;B++){let H=0,U=0;for(let I=-b;I<=b;I++){const F=Qe(B+I,0,y.length-1),O=b+1-Math.abs(I);H+=y[F]*O,U+=O}C[B]=H/U}return C},g=f(i,3),v=f(r,5),m=f(a,6),p=f(c,12),_=new Float32Array(n+1);for(let y=0;y<=n;y++)if(l[y]){const b=Math.abs(g[y]),C=b<1/60?0:Qe(20*b-.28,0,2.1);_[y]=Math.sign(g[y])*C}else _[y]=o[y];const M=f(_,5),x=[];let P=this.start.x,w=this.start.y,A=this.start.z,R=this.start.heading;for(let y=0;y<=n;y++){const b=Math.sin(R),C=Math.cos(R);x.push({s:y*1,x:P,y:w,z:A,hx:b,hz:C,rx:-C,rz:b,grade:v[y],curv:g[y],halfW:m[y]*.5,berm:M[y],sideSlope:p[y],surface:h[y],feats:[]});const B=R+g[y]*1*.5;P+=Math.sin(B)*1,A+=Math.cos(B)*1,w+=v[y]*1,R+=g[y]*1}return this.feats.forEach((y,b)=>{const C=Math.max(0,Math.floor(y.s0/1)-1),B=Math.min(n,Math.ceil((y.s0+y.len)/1)+1);for(let H=C;H<=B;H++)x[H].feats.push(b)}),new Fv(x,this.feats,this.markers,1)}}class Fv{constructor(t,e,n,i){L(this,"length");L(this,"cell",10);L(this,"buckets",new Map);this.pts=t,this.feats=e,this.markers=n,this.ds=i,this.length=t[t.length-1].s;for(let r=0;r<t.length;r++){const a=this.key(Math.floor(t[r].x/this.cell),Math.floor(t[r].z/this.cell));let o=this.buckets.get(a);o||(o=[],this.buckets.set(a,o)),o.push(r)}}key(t,e){return(t+4096)*8192+(e+4096)}forEachNear(t,e,n,i){const r=Math.ceil(n/this.cell),a=Math.floor(t/this.cell),o=Math.floor(e/this.cell);for(let l=-r;l<=r;l++)for(let c=-r;c<=r;c++){const h=this.buckets.get(this.key(a+l,o+c));if(h)for(let d=0;d<h.length;d++)i(h[d])}}locate(t,e,n=20){const i=Math.ceil(n/this.cell),r=Math.floor(t/this.cell),a=Math.floor(e/this.cell);let o=-1,l=1/0;for(let h=-i;h<=i;h++)for(let d=-i;d<=i;d++){const u=this.buckets.get(this.key(r+h,a+d));if(u)for(let f=0;f<u.length;f++){const g=this.pts[u[f]],v=t-g.x,m=e-g.z,p=v*v+m*m;p<l&&(l=p,o=u[f])}}if(o<0)return null;let c=null;for(const h of[o-1,o]){if(h<0||h>=this.pts.length-1)continue;const d=this.pts[h],u=this.pts[h+1],f=u.x-d.x,g=u.z-d.z,v=Qe(((t-d.x)*f+(e-d.z)*g)/(f*f+g*g),0,1),m=d.x+f*v,p=d.z+g*v,_=t-m,M=e-p,x=Math.hypot(_,M);if(!c||x<c.dist){const P=je(d.rx,u.rx,v),w=je(d.rz,u.rz,v);c={i:h,t:v,s:je(d.s,u.s,v),lat:_*P+M*w,dist:x}}}return c}halfWidthAt(t){return je(this.pts[t.i].halfW,this.pts[t.i+1].halfW,t.t)}heightAt(t,e,n){const i=this.pts[t.i],r=this.pts[t.i+1];let a=je(i.y,r.y,t.t);const o=je(i.berm,r.berm,t.t);if(Math.abs(o)>.02){const c=je(i.halfW,r.halfW,t.t),h=Qe((t.lat*Math.sign(o)/c+.35)/1.35,0,1.12);a+=Math.abs(o)*h*h}const l=i.feats;for(let c=0;c<l.length;c++){const h=this.feats[l[c]],d=t.s-h.s0;d<0||d>h.len||(a+=h.height(d,t.lat,e,n))}return a}surfaceAt(t){const e=this.pts[t.i];for(let n=0;n<e.feats.length;n++){const i=this.feats[e.feats[n]];if(!i.surface)continue;const r=t.s-i.s0;if(r>=0&&r<=i.len)return i.surface}return e.surface}poseAt(t,e=0){const n=Qe(t/this.ds,0,this.pts.length-1.0001),i=Math.floor(n),r=n-i,a=this.pts[i],o=this.pts[i+1],l=je(a.rx,o.rx,r),c=je(a.rz,o.rz,r);return{x:je(a.x,o.x,r)+l*e,y:je(a.y,o.y,r),z:je(a.z,o.z,r)+c*e,yaw:Math.atan2(je(a.hx,o.hx,r),je(a.hz,o.hz,r)),rx:l,rz:c,halfW:je(a.halfW,o.halfW,r),i}}}const Nv={honey_run:{theme:"meadow",seed:3,build:()=>{const s=new er({y:64,heading:0,width:4});return s.seg(12,{grade:-.01,width:4}),s.seg(20,{grade:-.17}),s.seg(40,{grade:-.04}),s.log(.15,{side:1}),s.seg(22),s.log(.25,{side:-1}),s.seg(24),s.log(.35,{side:1}),s.seg(20,{grade:-.05}),s.seg(30,{turn:70,grade:-.06}),s.seg(16,{grade:-.05}),s.rollers(4,.42,8.5,{grade:-.03}),s.mark("token",{label:"Roller Crest",lat:0,up:1.7,at:-13}),s.seg(10,{grade:-.05}),s.seg(34,{turn:-140,grade:-.06}),s.seg(18,{grade:-.07}),s.table(1.15,{lip:24,deck:3.2,grade:-.03}),s.mark("token",{label:"First Flight",lat:0,up:2.6,at:-7}),s.seg(24,{grade:-.06}),s.checkpoint("Split 1"),s.seg(32,{turn:130,grade:-.06}),s.mark("token",{label:"High on the Berm",lat:1.7,up:1.9,at:-16}),s.seg(14,{grade:-.05}),s.seg(30,{turn:-110,grade:-.06}),s.seg(22,{grade:-.08}),s.table(1.5,{lip:27,deck:4.2,grade:-.04}),s.mark("token",{label:"Meadow Air",lat:0,up:3.1,at:-8}),s.seg(20,{grade:-.06}),s.rollers(3,.5,9.5,{grade:-.03}),s.seg(8,{grade:-.05}),s.seg(28,{turn:100,grade:-.06}),s.ledge(.75,{grade:-.02,buildLen:8}),s.seg(20,{grade:-.13}),s.seg(28,{turn:-90,grade:-.06}),s.checkpoint("Split 2"),s.seg(22,{grade:-.08}),s.table(1.85,{lip:29,deck:5,grade:-.04}),s.mark("token",{label:"Last Table",lat:0,up:3.6,at:-9}),s.seg(30,{grade:-.05}),s.seg(26,{turn:40,grade:-.04}),s.seg(26,{grade:-.02,width:6}),s.finish(),s.seg(40,{grade:0,width:8}),s.build()}},red_mesa:{theme:"mesa",seed:17,build:()=>{const s=new er({y:96,heading:0,width:4.8});return s.seg(12,{grade:-.01}),s.seg(26,{grade:-.22}),s.seg(18,{grade:-.05}),s.table(1.6,{lip:28,deck:4.4,grade:-.04}),s.seg(20,{grade:-.07}),s.table(2,{lip:30,deck:5.4,grade:-.04}),s.mark("token",{label:"Second Table",lat:0,up:3.8,at:-10}),s.seg(22,{grade:-.07}),s.double(1.8,5.6,{lip:30,grade:-.05}),s.mark("token",{label:"First Gap",lat:0,up:3.6,at:-9}),s.seg(22,{grade:-.06}),s.seg(30,{turn:105,grade:-.05}),s.seg(16,{grade:-.08}),s.rollers(3,.55,10,{grade:-.03}),s.seg(8,{grade:-.07}),s.table(2.3,{lip:32,deck:6,grade:-.04}),s.mark("token",{label:"Rim Shot",lat:0,up:4.4,at:-11}),s.seg(22,{grade:-.07}),s.checkpoint("Split 1"),s.double(2.1,6.6,{lip:31,grade:-.05}),s.seg(22,{grade:-.06}),s.seg(34,{turn:-150,grade:-.05}),s.mark("token",{label:"Hairpin High Line",lat:-2,up:2,at:-17}),s.seg(18,{grade:-.09}),s.ledge(1.6,{grade:-.02,buildLen:10}),s.seg(24,{grade:-.2}),s.seg(16,{grade:-.04}),s.double(2.5,7.4,{lip:33,grade:-.05}),s.mark("token",{label:"Canyon Gap",lat:0,up:4.8,at:-11}),s.seg(26,{grade:-.06}),s.seg(30,{turn:110,grade:-.05}),s.checkpoint("Split 2"),s.seg(12,{grade:-.08}),s.table(2.4,{lip:32,deck:6.4,grade:-.04}),s.seg(20,{grade:-.07}),s.double(2,6.2,{lip:30,grade:-.05}),s.seg(22,{grade:-.06}),s.seg(28,{turn:-65,grade:-.05}),s.seg(26,{grade:-.02,width:8}),s.finish(),s.seg(42,{grade:0,width:10}),s.build()}},mossback:{theme:"forest",seed:29,build:()=>{const s=new er({y:78,heading:0,width:3.2});return s.seg(10,{grade:-.02}),s.seg(22,{grade:-.14,sideSlope:.12}),s.roots(14,.08,{grade:-.07}),s.seg(26,{turn:80,grade:-.07,sideSlope:.2}),s.seg(12,{grade:-.06}),s.bridge(30,1.4,{grade:-.05,deck:2.7}),s.mark("token",{label:"Ladder Bridge",lat:0,up:2.9,at:-14}),s.seg(10,{grade:-.07}),s.seg(30,{turn:-130,grade:-.07,sideSlope:-.18}),s.mud(18,{grade:-.03}),s.seg(14,{grade:-.08}),s.rocks(22,.15,{grade:-.1}),s.seg(12,{grade:-.06}),s.checkpoint("Split 1"),s.seg(28,{turn:120,grade:-.07,sideSlope:.22}),s.seg(10,{grade:-.05}),s.bridge(20,1.8,{grade:-.02,deck:2.8,rampIn:10,rampOut:0}),s.mark("token",{label:"Off the End",lat:0,up:2.4,at:4}),s.seg(22,{grade:-.16}),s.rollers(3,.45,8,{grade:-.04}),s.seg(26,{turn:-100,grade:-.07,sideSlope:-.2}),s.roots(16,.09,{grade:-.08}),s.log(.3),s.seg(14,{grade:-.06}),s.table(1.4,{lip:27,deck:3.6,grade:-.04}),s.mark("token",{label:"Forest Table",lat:0,up:2.9,at:-7}),s.seg(16,{grade:-.07}),s.seg(26,{turn:95,grade:-.07,sideSlope:.16}),s.checkpoint("Split 2"),s.mud(22,{grade:-.03}),s.mark("token",{label:"Bog Line",lat:-1.2,up:1.4,at:-11}),s.seg(12,{grade:-.09}),s.rocks(18,.17,{grade:-.11}),s.seg(10,{grade:-.05}),s.woodKicker(5.2,26,{grade:-.03,deck:3}),s.seg(3.6,{grade:-.06}),s.mound(1.25,{grade:-.05,land:26}),s.seg(14,{grade:-.07}),s.seg(26,{turn:-85,grade:-.07,sideSlope:-.14}),s.seg(11,{grade:-.06}),s.bridge(32,1.3,{grade:-.05,deck:2.6}),s.mark("token",{label:"Skinny",lat:0,up:2.8,at:-15}),s.seg(12,{grade:-.07}),s.ledge(1.2,{grade:-.02,buildLen:8}),s.seg(22,{grade:-.15}),s.seg(24,{turn:60,grade:-.05,sideSlope:0}),s.seg(22,{grade:-.02,width:6.5}),s.finish(),s.seg(36,{grade:0,width:8}),s.build()}},slate_works:{theme:"quarry",seed:41,build:()=>{const s=new er({y:110,heading:0,width:4.8}),t=(e,n,i,r=0)=>{s.mark("token",{label:e,lat:n,up:i,at:r})};return s.seg(12,{grade:-.01}),t("Gatehouse",0,1.3,-4),s.seg(24,{grade:-.18}),s.seg(16,{grade:-.05}),s.ledge(1.3,{grade:-.02,buildLen:9}),t("First Bench",0,2.6,1.5),s.seg(22,{grade:-.17}),s.seg(30,{turn:95,grade:-.05}),t("High Line",2.6,1.8,-12),s.rocks(22,.16,{grade:-.09}),s.seg(12,{grade:-.05}),s.woodKicker(6.2,30,{grade:-.03,deck:3.6}),t("Scaffold Air",0,4.2,3.5),s.seg(4.4,{grade:-.07}),s.mound(1.9,{grade:-.05,land:29}),s.seg(18,{grade:-.07}),s.checkpoint("Split 1"),s.seg(34,{turn:-150,grade:-.05}),t("Crusher Corner",-2.8,1.5,-16),s.seg(14,{grade:-.08}),s.ledge(2.2,{grade:-.02,buildLen:11}),t("Second Bench",0,3.4,2),s.seg(26,{grade:-.24}),s.seg(14,{grade:-.04}),s.table(2.1,{lip:30,deck:5.6,grade:-.04}),t("Table Top",0,4.4,-9),s.seg(20,{grade:-.07}),s.seg(30,{turn:120,grade:-.05}),s.seg(11,{grade:-.05}),s.bridge(30,2.2,{grade:-.03,deck:3.2,rampIn:12,rampOut:0}),t("Gantry",0,3.6,-14),s.seg(26,{grade:-.2}),s.checkpoint("Split 2"),s.rollers(3,.55,10,{grade:-.03}),t("Pump House",2.2,1.6,-15),s.seg(10,{grade:-.07}),s.double(2.3,7.4,{lip:32,grade:-.05}),t("Slate Gap",0,4.6,-9),s.seg(22,{grade:-.06}),s.seg(32,{turn:-110,grade:-.05}),t("Inside Line",2.9,1.5,-14),s.rocks(18,.18,{grade:-.1}),s.seg(12,{grade:-.05}),s.ledge(3,{grade:-.02,buildLen:12}),t("The Big Bench",0,4.2,2.5),s.seg(30,{grade:-.27}),s.seg(20,{grade:-.03}),s.seg(26,{turn:45,grade:-.04}),t("Weighbridge",-3.2,1.5,-10),s.seg(26,{grade:-.02,width:8.5}),s.finish(),s.seg(42,{grade:0,width:10}),s.build()}},first_light:{theme:"alpine",seed:53,build:()=>{const s=new er({y:150,heading:0,width:3.8});return s.seg(12,{grade:-.01}),s.seg(30,{grade:-.2}),s.seg(40,{grade:-.08,sideSlope:.25}),s.rocks(26,.15,{grade:-.1}),s.seg(34,{turn:60,grade:-.08,sideSlope:.3}),s.seg(24,{grade:-.09}),s.table(1.9,{lip:28,deck:5.2,grade:-.05}),s.mark("token",{label:"Ridge Table",lat:0,up:3.6,at:-10}),s.seg(26,{grade:-.09}),s.seg(34,{turn:-125,grade:-.07,sideSlope:-.3}),s.seg(20,{grade:-.1}),s.ledge(1.8,{grade:-.03,buildLen:10}),s.seg(26,{grade:-.22}),s.rollers(4,.5,9.5,{grade:-.04}),s.checkpoint("Split 1"),s.seg(30,{turn:110,grade:-.07,sideSlope:.28}),s.seg(30,{grade:-.11}),s.double(2.4,7.2,{lip:32,grade:-.06}),s.mark("token",{label:"Scree Gap",lat:0,up:4.8,at:-11}),s.seg(26,{grade:-.08}),s.rocks(24,.18,{grade:-.12}),s.seg(30,{turn:-95,grade:-.07,sideSlope:-.26}),s.seg(11,{grade:-.07}),s.bridge(34,1.6,{grade:-.05,deck:3}),s.mark("token",{label:"Catwalk",lat:0,up:3.1,at:-16}),s.seg(18,{grade:-.1}),s.checkpoint("Split 2"),s.table(2.4,{lip:31,deck:6.2,grade:-.05}),s.seg(24,{grade:-.09}),s.seg(32,{turn:105,grade:-.07,sideSlope:.24}),s.mud(20,{grade:-.03}),s.seg(16,{grade:-.12}),s.ledge(2.6,{grade:-.03,buildLen:12}),s.seg(30,{grade:-.26}),s.seg(18,{grade:-.05}),s.checkpoint("Split 3"),s.seg(30,{turn:-120,grade:-.06,sideSlope:-.22}),s.seg(26,{grade:-.15}),s.double(2.9,8,{lip:34,grade:-.06}),s.mark("token",{label:"The Notch",lat:0,up:5.4,at:-12}),s.seg(30,{grade:-.08}),s.rollers(3,.55,10.5,{grade:-.04}),s.seg(30,{turn:95,grade:-.06,sideSlope:.2}),s.roots(14,.08,{grade:-.08}),s.woodKicker(6,30,{grade:-.04,deck:3.4}),s.seg(4.6,{grade:-.08}),s.mound(1.8,{grade:-.06,land:29}),s.seg(20,{grade:-.08}),s.seg(28,{turn:-70,grade:-.05,sideSlope:0}),s.table(2,{lip:29,deck:5.4,grade:-.04}),s.mark("token",{label:"Home Table",lat:0,up:3.8,at:-10}),s.seg(26,{grade:-.05}),s.seg(26,{grade:-.02,width:8}),s.finish(),s.seg(44,{grade:0,width:10}),s.build()}}},uo={dirt:{grip:1,drag:.012},mud:{grip:.55,drag:.05},wood:{grip:.94,drag:.008},rock:{grip:.9,drag:.016},metal:{grip:.9,drag:.007},grass:{grip:.8,drag:.03},concrete:{grip:1.05,drag:.006}};function al(s,t){const e=s.length;if(s.kind==="kicker"){const n=s.lipDeg*Math.PI/180,i=e/Math.sin(n),r=Math.max(0,Math.min(e,t));return{h:i-Math.sqrt(Math.max(0,i*i-r*r)),slope:r/Math.sqrt(Math.max(.01,i*i-r*r))}}if(s.kind==="deck")return{h:s.height,slope:0};if(s.rampIn>0&&t<s.rampIn){const n=t/s.rampIn,i=n*n*(3-2*n);return{h:s.height*i,slope:s.height*6*n*(1-n)/s.rampIn}}if(s.rampOut>0&&t>e-s.rampOut){const n=(e-t)/s.rampOut,i=n*n*(3-2*n);return{h:s.height*i,slope:-(s.height*6*n*(1-n))/s.rampOut}}return{h:s.height,slope:0}}function Bv(s,t){const e=t*Math.PI/180;return s/Math.sin(e)*(1-Math.cos(e))}function Ov(s,t,e,n){const i=t-s.x,r=e-s.z,a=Math.sin(s.yaw),o=Math.cos(s.yaw),l=i*a+r*o,c=i*o-r*a,h=s.length*.5;if(Math.abs(l)>h||Math.abs(c)>s.width*.5)return null;const{h:d,slope:u}=al(s,l+h),f=s.y+s.grade*l+d;if(n!==void 0&&f>n+.55)return null;const g=u+s.grade,v=1/Math.sqrt(1+g*g);return{height:f,nx:-g*v*a,ny:v,nz:-g*v*o}}const rh=[11896655,11041349,12752220,10252093],jr=6965802;function Jr(s,t,e,n,i,r,a,o){const l=new D(s,t,e),c=new D(n,i,r),h=new D().subVectors(c,l),d=h.length(),u=new se().compose(l.clone().addScaledVector(h,.5),new Ne().setFromUnitVectors(new D(0,1,0),h.normalize()),new D(1,1,1));return jt(new Ie(a,a,d,5,1),o,u)}function zv(s,t){const e=[],n=s.length*.5,i=s.width*.5,r=Math.sin(s.yaw),a=Math.cos(s.yaw),o=p=>s.grade*p+al(s,p+n).h,l=(p,_)=>t(s.x+_*r+p*a,s.z+_*a-p*r)-s.y,h=Math.max(4,Math.floor(s.length/.3)),d=s.length/h;for(let p=0;p<h;p++){const _=-n+(p+.5)*d,{slope:M}=al(s,_+n),x=(ae(p,s.x)-.5)*.08,P=new se().compose(new D(x*.5,o(_)-.03,_),new Ne().setFromEuler(new tn(-Math.atan(M+s.grade),x*.25,0)),new D(1,1,1));e.push(jt(new Ce(s.width+x,.06,d*.9),rh[p%rh.length],P))}const u=Math.max(6,Math.ceil(s.length/.9));for(const p of[-1,1])for(let _=0;_<u;_++){const M=-n+_/u*s.length,x=-n+(_+1)/u*s.length;e.push(Jr(p*(i-.18),o(M)-.16,M,p*(i-.18),o(x)-.16,x,.085,jr))}const g=Math.max(1,Math.round(s.length/2.6));for(let p=0;p<=g;p++){const _=-n+.25+p/g*(s.length-.5),M=o(_)-.12;let x=!1;for(const P of[-1,1]){const w=P*(i-.18),A=l(w,_);M-A<.3||(x=x||M-A>1.1,e.push(Jr(w,A-.35,_,w,M,_,.1,jr)))}if(x){const P=l(-(i-.18),_),w=l(i-.18,_);e.push(Jr(-(i-.18),Math.max(P,M-2.2)+.2,_,i-.18,M-.15,_,.05,jr)),e.push(Jr(i-.18,Math.max(w,M-2.2)+.2,_,-(i-.18),M-.15,_,.05,jr))}}const v=He(e),m=new Kt(v,new Fe({vertexColors:!0,roughness:.86,metalness:0,flatShading:!0}));return m.position.set(s.x,s.y,s.z),m.rotation.y=s.yaw,m.castShadow=!0,m.receiveShadow=!0,m.updateMatrix(),m.matrixAutoUpdate=!1,m}const Ki=(s,t={})=>new Fe({color:s,roughness:.85,metalness:0,flatShading:!0,...t});function Hv(s){const t=Nv[s],e=Uv[t.theme],n=t.build(),i=Dv(n,e,t.seed),r=new me;r.add(i.mesh,i.ribbon,i.farMesh);const a=[],o=[],l=[],c=[],h=[],d=new Map,u=[],f=[],g=G=>{o.push(G),u.push({x:G.x,z:G.z,r:G.length*.5+2.5})};{const G=n.poseAt(6.5);g({id:"start_deck",kind:"bridge",x:G.x,y:G.y,z:G.z,yaw:G.yaw,grade:n.pts[G.i].grade,length:13,width:G.halfW*2+.6,height:.32,rampIn:0,rampOut:3.5,lipDeg:0})}for(const G of n.markers){if(G.kind!=="bridge"&&G.kind!=="kicker")continue;const z=n.poseAt(G.s),K=G.data.len,$=n.poseAt(G.s-K/2).y,it=n.poseAt(G.s+K/2).y;g({id:`${G.kind}_${Math.round(G.s)}`,kind:G.kind,x:z.x,y:($+it)/2,z:z.z,yaw:z.yaw,grade:(it-$)/K,length:K,width:G.data.deckW,height:G.kind==="kicker"?Bv(K,G.data.lip):G.data.h,rampIn:G.data.rampIn??0,rampOut:G.data.rampOut??0,lipDeg:G.data.lip??0})}const v=o.map(G=>Math.hypot(G.length,G.width)*.5+.5),m=(G,z,K)=>{const $=i.sample(G,z);for(let Tt=0;Tt<o.length;Tt++){const ft=o[Tt],k=v[Tt];if(Math.abs(G-ft.x)>k||Math.abs(z-ft.z)>k)continue;const Vt=Ov(ft,G,z,K);if(Vt&&Vt.height>=$.height-.03)return{height:Vt.height,nx:Vt.nx,ny:Vt.ny,nz:Vt.nz,surface:"wood",grip:uo.wood.grip,drag:uo.wood.drag,onTrail:!0,trailS:$.trailS,trailLat:$.trailLat,onStructure:!0}}const it=.3,dt=(i.heightAt(G+it,z)-i.heightAt(G-it,z))/(2*it),wt=(i.heightAt(G,z+it)-i.heightAt(G,z-it))/(2*it),xt=1/Math.sqrt(dt*dt+1+wt*wt),Nt=uo[$.surface];return{height:$.height,nx:-dt*xt,ny:xt,nz:-wt*xt,surface:$.surface,grip:Nt.grip,drag:Nt.drag,onTrail:$.onTrail,trailS:$.trailS,trailLat:$.trailLat,onStructure:!1}};for(const G of o)r.add(zv(G,i.heightAt));const p=new me;r.add(p);const _=Ki(8017458),M=Ki(5322528),x=Ki(e.accent,{roughness:.6}),P=Ki(16052714,{roughness:.7}),w=Ki(2303531,{roughness:.7}),A=(G,z)=>m(G,z).height,R=(G,z)=>{const K=n.poseAt(G),$=K.halfW+1.1,it=z?4.6:3.9,dt=new me;dt.position.set(K.x,0,K.z),dt.rotation.y=K.yaw;for(const Tt of[-1,1]){const ft=K.x+K.rx*Tt*$,k=K.z+K.rz*Tt*$,Vt=A(ft,k),Pt=new Kt(new Ie(.13,.17,it+.6,6),_);Pt.position.set(-Tt*$,Vt+it*.5-.3,0),Pt.castShadow=!0;const Ot=new Kt(new Ie(.06,.06,1.7,5),M);Ot.position.set(-Tt*($-.55),Vt+it-.75,0),Ot.rotation.z=-Tt*.75,dt.add(Pt,Ot)}const wt=K.y+it,xt=new Kt(new Ce($*2+.7,.2,.22),_);xt.position.y=wt,xt.castShadow=!0,dt.add(xt);const Nt=z?.95:.7;if(z){const ft=($*2-.4)/14;for(let k=0;k<2;k++)for(let Vt=0;Vt<14;Vt++){const Pt=new Kt(new Ce(ft,Nt/2,.05),(k+Vt)%2===0?P:w);Pt.position.set(-$+.2+ft*(Vt+.5),wt-.2-Nt/2*(k+.5),0),dt.add(Pt)}}else{const Tt=new Kt(new Ce($*2-.4,Nt,.05),x);Tt.position.y=wt-.2-Nt/2;const ft=new Kt(new Ce($*2-.4,.12,.06),P);ft.position.y=wt-.2-Nt+.14,dt.add(Tt,ft)}p.add(dt),u.push({x:K.x,z:K.z,r:$+1.5})},y=(G,z,K,$,it,dt)=>{const wt=new me,xt=A(G,z);wt.position.set(G,xt,z),wt.rotation.y=K;const Nt=new Kt(new Ie(.022,.03,it,5),w);Nt.position.y=it*.5;const Tt=new me;Tt.position.y=it*.58;const ft=new Kt(new Ce(.03,it*.72,.46),$);ft.position.z=-.25,ft.castShadow=!0;const k=new Kt(new Ce(.035,it*.14,.46),P);k.position.set(0,-it*.27,-.25),Tt.add(ft,k),wt.add(Nt,Tt),p.add(wt),f.push({obj:Tt,kind:"flag",phase:dt,baseY:0})},b=11;R(b,!1),u.push({x:n.pts[0].x,z:n.pts[0].z,r:9});let C=0;for(const G of n.markers){if(G.kind!=="checkpoint"&&G.kind!=="finish")continue;const z=n.poseAt(G.s),K=m(z.x,z.z),$=G.kind==="finish";if(l.push({index:C++,x:z.x,y:K.height,z:z.z,yaw:z.yaw,width:z.halfW*2+5,isFinish:$,label:$?"FINISH":G.label||`Split ${C}`,s:G.s}),$){R(G.s,!0);for(let it=0;it<4;it++)for(const dt of[-1,1]){const wt=n.poseAt(G.s-6-it*5.5,dt*(z.halfW+1.3));y(wt.x,wt.z,wt.yaw,it%2===0?x:P,3.3,it+dt)}}else for(const it of[-1,1]){const dt=n.poseAt(G.s,it*(z.halfW+.9));y(dt.x,dt.z,dt.yaw,x,3.8,G.s+it),u.push({x:dt.x,z:dt.z,r:1.2})}}const B=new Ie(.03,.04,1.5,5),H=new Se;H.setAttribute("position",new ce([0,.16,0,0,-.16,0,0,0,-.5,0,-.16,0,0,.16,0,0,0,-.5],3)),H.computeVertexNormals();for(const G of n.feats){if(G.lipAt===void 0)continue;const z=n.poseAt(G.s0+G.lipAt-.3);for(const K of[-1,1]){const $=n.poseAt(G.s0+G.lipAt-.3,K*(z.halfW+.5)),it=A($.x,$.z),dt=new Kt(B,P);dt.position.set($.x,it+.7,$.z);const wt=new Kt(H,x);wt.position.set($.x,it+1.28,$.z),wt.rotation.y=$.yaw,p.add(dt,wt),f.push({obj:wt,kind:"pennant",phase:G.s0+K,baseY:$.yaw})}}for(const G of n.markers){if(G.kind!=="log")continue;const z=G.data.height/2,K=G.data.side,$=n.poseAt(G.s),it=-($.halfW+.9),dt=G.data.edge,wt=dt-it,xt=n.poseAt(G.s,K*(it+dt)*.5),Nt=new Kt(He([jt(new Ie(z*1.04,z*1.08,wt,8,1),6964518),jt(new Ie(z*.86,z*.86,wt+.02,8,1),14268554)]),new Fe({vertexColors:!0,roughness:.9,flatShading:!0}));Nt.rotation.set(0,xt.yaw,Math.PI/2),Nt.position.set(xt.x,$.y+z,xt.z),Nt.castShadow=!0,Nt.receiveShadow=!0,p.add(Nt),h.push({id:`log_${Math.round(G.s)}`,x:xt.x,y:$.y,z:xt.z,yaw:xt.yaw,width:wt,height:G.data.height,label:G.label,s:G.s,side:K,edge:dt})}let U=0;for(const G of n.markers){if(G.kind!=="token")continue;const z=n.poseAt(G.s,G.lat),K=m(z.x,z.z,1e6).height,$=`${s}_bell_${++U}`,it=Vv();it.position.set(z.x,K+G.up,z.z),p.add(it),d.set($,it),c.push({id:$,x:z.x,y:K+G.up,z:z.z,label:G.label}),f.push({obj:it,kind:"token",phase:U*1.7,baseY:K+G.up})}let I,F=null;if(e.water){let G=1/0;for(const z of n.pts)z.y<G&&(G=z.y);I=G+e.water.level,F=new Kt(new hr(6e3,6e3,1,1).rotateX(-Math.PI/2),new Fe({color:e.water.color,roughness:.16,metalness:.25,flatShading:!0})),F.position.set(0,I,0),F.receiveShadow=!0,r.add(F)}Cv(r,n,i.heightAt,t.seed,u),Av(r,n,i,e,t.seed,a,u,I),Rv(r,n,e,A,t.seed);const O=new Pv(e.motes);r.add(O.points);const N=new Lv(n,e.birds,2764083);r.add(N.group);const Q=n.poseAt(3),Y={x:Q.x,y:m(Q.x,Q.z,1e6).height+.02,z:Q.z,yaw:Q.yaw},ot=(G,z,K)=>{Al.uTime.value=G,O.update(G,K),N.update(G);for(const $ of f)if($.kind==="token"){if(!$.obj.visible)continue;$.obj.rotation.y=G*1.6+$.phase,$.obj.position.y=$.baseY+Math.sin(G*2.4+$.phase)*.14,$.obj.rotation.z=Math.sin(G*5+$.phase)*.18}else $.kind==="pennant"?$.obj.rotation.y=$.baseY+Math.sin(G*3.1+$.phase)*.35+Math.sin(G*7.3+$.phase)*.1:$.obj.rotation.y=Math.sin(G*2.3+$.phase)*.22+Math.sin(G*5.1+$.phase*2)*.06;F&&(F.position.x=K.x,F.position.z=K.z)},lt=()=>{r.traverse(G=>{const z=G;z.geometry&&z.geometry.dispose();const K=z.material;Array.isArray(K)?K.forEach($=>$.dispose()):K&&K.dispose()})};return{zoneId:s,group:r,theme:e,trail:n,terrain:i,structures:o,obstacles:a,checkpoints:l,cargoTags:c,hopLogs:h,cargoTagMeshes:d,spawn:Y,startS:b,bounds:i.bounds,waterY:I,sampleGround:m,updateVisuals:ot,dispose:lt}}function Vv(){const s=new me,t=new Fe({color:15906354,emissive:11037192,emissiveIntensity:.55,roughness:.35,metalness:.6,flatShading:!0}),e=new Kt(new Ie(.2,.36,.5,6,1),t);e.scale.z=.72,e.castShadow=!0;const n=new Kt(new ca(.15,.045,5,10,Math.PI),Ki(11879724,{roughness:.7}));n.position.y=.25;const i=new Kt(new cn(.08,0),Ki(3811866));i.position.y=-.3;const r=new Kt(new ca(.62,.035,5,20),new hi({color:16769162,transparent:!0,opacity:.55}));return r.rotation.x=Math.PI/2,s.add(e,n,i,r),s.scale.setScalar(1.25),s}const td="loamline_ghosts_v1",fo=7;function ed(){try{return JSON.parse(localStorage.getItem(td)??"{}")}catch{return{}}}function Gv(s,t,e){const n=[],i=o=>Math.round(o*100)/100;let r=0;for(const o of e)o.t+1e-6<r||(r=o.t+.1,n.push(i(o.x),i(o.y),i(o.z),i(o.yaw),i(o.pitch),i(o.roll),(o.gnd?1:0)|(o.pm===1?2:0)|(o.pm===2?4:0)));const a=ed();a[s]={time:t,f:n};try{localStorage.setItem(td,JSON.stringify(a))}catch{}}class Wv{constructor(t,e,n,i){L(this,"model");L(this,"data",null);L(this,"state");L(this,"material",new hi({color:14676991,transparent:!0,opacity:.3,depthWrite:!1}));L(this,"prevX",0);L(this,"prevZ",0);this.model=new $h(t,e,n),this.state={...i},this.skin(),this.model.root.visible=!1}rebuild(t,e,n){this.model.rebuild(t,e,n),this.skin()}skin(){this.model.root.traverse(t=>{const e=t;e.isMesh&&(e.material=this.material,e.castShadow=!1,e.receiveShadow=!1,e.renderOrder=5)})}load(t){this.data=ed()[t]??null,this.model.root.visible=!1}get bestTime(){return this.data?this.data.time:null}update(t,e,n,i,r){var P,w;const a=this.data;if(!a||!n){this.model.root.visible=!1;return}const o=a.f.length/fo,l=t*10;if(l>=o-1){this.model.root.visible=!1;return}const c=Math.max(0,Math.floor(l)),h=l-c,d=c*fo,u=d+fo,f=a.f,g=A=>f[d+A]+(f[u+A]-f[d+A])*h,v=A=>{let R=(f[u+A]-f[d+A]+Math.PI)%(Math.PI*2)-Math.PI;return R<-Math.PI&&(R+=Math.PI*2),f[d+A]+R*h},m=this.state;m.x=g(0),m.y=g(1),m.z=g(2),m.yaw=v(3),m.pitch=v(4),m.roll=v(5);const p=f[d+6];m.grounded=(p&1)!==0,m.pivotMode=p&2?"rear":p&4?"front":"center",m.manualActive=(p&2)!==0,m.stoppieActive=(p&4)!==0,m.weightShift=p&2?-1:p&4?1:0,m.crashed=!1,m.airTime=m.grounded?0:.5;const _=Math.hypot(m.x-this.prevX,m.z-this.prevZ)/Math.max(e,.001);this.prevX=m.x,this.prevZ=m.z,m.speed=Math.min(30,_),m.wheelSpin+=m.speed/.37*e,m.pedalCadence=0,m.frontCompression=.2,m.rearCompression=.2,m.steerAngle=0,m.leanAngle=0;const M=Math.hypot(m.x-i,m.z-r),x=Math.max(0,Math.min(1,(M-2.5)/5));this.material.opacity=.34*x,this.model.root.visible=x>.02,this.model.root.visible&&(this.model.applyPhysicsState(m),(w=(P=this.model).update)==null||w.call(P,e))}}const nd={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};class Xs{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}}const Xv=new Sl(-1,1,1,-1,0,1);class qv extends Se{constructor(){super(),this.setAttribute("position",new ce([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new ce([0,2,0,0,2,0],2))}}const $v=new qv;class Cl{constructor(t){this._mesh=new Kt($v,t)}dispose(){this._mesh.geometry.dispose()}render(t){t.render(this._mesh,Xv)}get material(){return this._mesh.material}set material(t){this._mesh.material=t}}class id extends Xs{constructor(t,e){super(),this.textureID=e!==void 0?e:"tDiffuse",t instanceof $e?(this.uniforms=t.uniforms,this.material=t):t&&(this.uniforms=lr.clone(t.uniforms),this.material=new $e({name:t.name!==void 0?t.name:"unspecified",defines:Object.assign({},t.defines),uniforms:this.uniforms,vertexShader:t.vertexShader,fragmentShader:t.fragmentShader})),this.fsQuad=new Cl(this.material)}render(t,e,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this.fsQuad.material=this.material,this.renderToScreen?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this.fsQuad.render(t))}dispose(){this.material.dispose(),this.fsQuad.dispose()}}class ah extends Xs{constructor(t,e){super(),this.scene=t,this.camera=e,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(t,e,n){const i=t.getContext(),r=t.state;r.buffers.color.setMask(!1),r.buffers.depth.setMask(!1),r.buffers.color.setLocked(!0),r.buffers.depth.setLocked(!0);let a,o;this.inverse?(a=0,o=1):(a=1,o=0),r.buffers.stencil.setTest(!0),r.buffers.stencil.setOp(i.REPLACE,i.REPLACE,i.REPLACE),r.buffers.stencil.setFunc(i.ALWAYS,a,4294967295),r.buffers.stencil.setClear(o),r.buffers.stencil.setLocked(!0),t.setRenderTarget(n),this.clear&&t.clear(),t.render(this.scene,this.camera),t.setRenderTarget(e),this.clear&&t.clear(),t.render(this.scene,this.camera),r.buffers.color.setLocked(!1),r.buffers.depth.setLocked(!1),r.buffers.color.setMask(!0),r.buffers.depth.setMask(!0),r.buffers.stencil.setLocked(!1),r.buffers.stencil.setFunc(i.EQUAL,1,4294967295),r.buffers.stencil.setOp(i.KEEP,i.KEEP,i.KEEP),r.buffers.stencil.setLocked(!0)}}class Yv extends Xs{constructor(){super(),this.needsSwap=!1}render(t){t.state.buffers.stencil.setLocked(!1),t.state.buffers.stencil.setTest(!1)}}class Zv{constructor(t,e){if(this.renderer=t,this._pixelRatio=t.getPixelRatio(),e===void 0){const n=t.getSize(new Wt);this._width=n.width,this._height=n.height,e=new In(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:jn}),e.texture.name="EffectComposer.rt1"}else this._width=e.width,this._height=e.height;this.renderTarget1=e,this.renderTarget2=e.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new id(nd),this.copyPass.material.blending=oi,this.clock=new Gu}swapBuffers(){const t=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=t}addPass(t){this.passes.push(t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(t,e){this.passes.splice(e,0,t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(t){const e=this.passes.indexOf(t);e!==-1&&this.passes.splice(e,1)}isLastEnabledPass(t){for(let e=t+1;e<this.passes.length;e++)if(this.passes[e].enabled)return!1;return!0}render(t){t===void 0&&(t=this.clock.getDelta());const e=this.renderer.getRenderTarget();let n=!1;for(let i=0,r=this.passes.length;i<r;i++){const a=this.passes[i];if(a.enabled!==!1){if(a.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(i),a.render(this.renderer,this.writeBuffer,this.readBuffer,t,n),a.needsSwap){if(n){const o=this.renderer.getContext(),l=this.renderer.state.buffers.stencil;l.setFunc(o.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,t),l.setFunc(o.EQUAL,1,4294967295)}this.swapBuffers()}ah!==void 0&&(a instanceof ah?n=!0:a instanceof Yv&&(n=!1))}}this.renderer.setRenderTarget(e)}reset(t){if(t===void 0){const e=this.renderer.getSize(new Wt);this._pixelRatio=this.renderer.getPixelRatio(),this._width=e.width,this._height=e.height,t=this.renderTarget1.clone(),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=t,this.renderTarget2=t.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(t,e){this._width=t,this._height=e;const n=this._width*this._pixelRatio,i=this._height*this._pixelRatio;this.renderTarget1.setSize(n,i),this.renderTarget2.setSize(n,i);for(let r=0;r<this.passes.length;r++)this.passes[r].setSize(n,i)}setPixelRatio(t){this._pixelRatio=t,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}}const Kv={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`};class jv extends Xs{constructor(){super();const t=Kv;this.uniforms=lr.clone(t.uniforms),this.material=new Uu({name:t.name,uniforms:this.uniforms,vertexShader:t.vertexShader,fragmentShader:t.fragmentShader}),this.fsQuad=new Cl(this.material),this._outputColorSpace=null,this._toneMapping=null}render(t,e,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=t.toneMappingExposure,(this._outputColorSpace!==t.outputColorSpace||this._toneMapping!==t.toneMapping)&&(this._outputColorSpace=t.outputColorSpace,this._toneMapping=t.toneMapping,this.material.defines={},de.getTransfer(this._outputColorSpace)===xe&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===dh?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===uh?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===fh?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===ll?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===mh?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===gh?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===ph&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this.fsQuad.render(t))}dispose(){this.material.dispose(),this.fsQuad.dispose()}}class Jv extends Xs{constructor(t,e,n=null,i=null,r=null){super(),this.scene=t,this.camera=e,this.overrideMaterial=n,this.clearColor=i,this.clearAlpha=r,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this._oldClearColor=new Et}render(t,e,n){const i=t.autoClear;t.autoClear=!1;let r,a;this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(t.getClearColor(this._oldClearColor),t.setClearColor(this.clearColor,t.getClearAlpha())),this.clearAlpha!==null&&(r=t.getClearAlpha(),t.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&t.clearDepth(),t.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),t.render(this.scene,this.camera),this.clearColor!==null&&t.setClearColor(this._oldClearColor),this.clearAlpha!==null&&t.setClearAlpha(r),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),t.autoClear=i}}const Qv={uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new Et(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};class Os extends Xs{constructor(t,e,n,i){super(),this.strength=e!==void 0?e:1,this.radius=n,this.threshold=i,this.resolution=t!==void 0?new Wt(t.x,t.y):new Wt(256,256),this.clearColor=new Et(0,0,0),this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let r=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);this.renderTargetBright=new In(r,a,{type:jn}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let d=0;d<this.nMips;d++){const u=new In(r,a,{type:jn});u.texture.name="UnrealBloomPass.h"+d,u.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(u);const f=new In(r,a,{type:jn});f.texture.name="UnrealBloomPass.v"+d,f.texture.generateMipmaps=!1,this.renderTargetsVertical.push(f),r=Math.round(r/2),a=Math.round(a/2)}const o=Qv;this.highPassUniforms=lr.clone(o.uniforms),this.highPassUniforms.luminosityThreshold.value=i,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new $e({uniforms:this.highPassUniforms,vertexShader:o.vertexShader,fragmentShader:o.fragmentShader}),this.separableBlurMaterials=[];const l=[3,5,7,9,11];r=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);for(let d=0;d<this.nMips;d++)this.separableBlurMaterials.push(this.getSeparableBlurMaterial(l[d])),this.separableBlurMaterials[d].uniforms.invSize.value=new Wt(1/r,1/a),r=Math.round(r/2),a=Math.round(a/2);this.compositeMaterial=this.getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=e,this.compositeMaterial.uniforms.bloomRadius.value=.1;const c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new D(1,1,1),new D(1,1,1),new D(1,1,1),new D(1,1,1),new D(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors;const h=nd;this.copyUniforms=lr.clone(h.uniforms),this.blendMaterial=new $e({uniforms:this.copyUniforms,vertexShader:h.vertexShader,fragmentShader:h.fragmentShader,blending:po,depthTest:!1,depthWrite:!1,transparent:!0}),this.enabled=!0,this.needsSwap=!1,this._oldClearColor=new Et,this.oldClearAlpha=1,this.basic=new hi,this.fsQuad=new Cl(null)}dispose(){for(let t=0;t<this.renderTargetsHorizontal.length;t++)this.renderTargetsHorizontal[t].dispose();for(let t=0;t<this.renderTargetsVertical.length;t++)this.renderTargetsVertical[t].dispose();this.renderTargetBright.dispose();for(let t=0;t<this.separableBlurMaterials.length;t++)this.separableBlurMaterials[t].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this.basic.dispose(),this.fsQuad.dispose()}setSize(t,e){let n=Math.round(t/2),i=Math.round(e/2);this.renderTargetBright.setSize(n,i);for(let r=0;r<this.nMips;r++)this.renderTargetsHorizontal[r].setSize(n,i),this.renderTargetsVertical[r].setSize(n,i),this.separableBlurMaterials[r].uniforms.invSize.value=new Wt(1/n,1/i),n=Math.round(n/2),i=Math.round(i/2)}render(t,e,n,i,r){t.getClearColor(this._oldClearColor),this.oldClearAlpha=t.getClearAlpha();const a=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),r&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this.fsQuad.material=this.basic,this.basic.map=n.texture,t.setRenderTarget(null),t.clear(),this.fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=n.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this.fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this.fsQuad.render(t);let o=this.renderTargetBright;for(let l=0;l<this.nMips;l++)this.fsQuad.material=this.separableBlurMaterials[l],this.separableBlurMaterials[l].uniforms.colorTexture.value=o.texture,this.separableBlurMaterials[l].uniforms.direction.value=Os.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[l]),t.clear(),this.fsQuad.render(t),this.separableBlurMaterials[l].uniforms.colorTexture.value=this.renderTargetsHorizontal[l].texture,this.separableBlurMaterials[l].uniforms.direction.value=Os.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[l]),t.clear(),this.fsQuad.render(t),o=this.renderTargetsVertical[l];this.fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this.fsQuad.render(t),this.fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,r&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(n),this.fsQuad.render(t)),t.setClearColor(this._oldClearColor,this.oldClearAlpha),t.autoClear=a}getSeparableBlurMaterial(t){const e=[];for(let n=0;n<t;n++)e.push(.39894*Math.exp(-.5*n*n/(t*t))/t);return new $e({defines:{KERNEL_RADIUS:t},uniforms:{colorTexture:{value:null},invSize:{value:new Wt(.5,.5)},direction:{value:new Wt(.5,.5)},gaussianCoefficients:{value:e}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`#include <common>
				varying vec2 vUv;
				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float gaussianCoefficients[KERNEL_RADIUS];

				void main() {
					float weightSum = gaussianCoefficients[0];
					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * weightSum;
					for( int i = 1; i < KERNEL_RADIUS; i ++ ) {
						float x = float(i);
						float w = gaussianCoefficients[i];
						vec2 uvOffset = direction * invSize * x;
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += (sample1 + sample2) * w;
						weightSum += 2.0 * w;
					}
					gl_FragColor = vec4(diffuseSum/weightSum, 1.0);
				}`})}getCompositeMaterial(t){return new $e({defines:{NUM_MIPS:t},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`varying vec2 vUv;
				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor(const in float factor) {
					float mirrorFactor = 1.2 - factor;
					return mix(factor, mirrorFactor, bloomRadius);
				}

				void main() {
					gl_FragColor = bloomStrength * ( lerpBloomFactor(bloomFactors[0]) * vec4(bloomTintColors[0], 1.0) * texture2D(blurTexture1, vUv) +
						lerpBloomFactor(bloomFactors[1]) * vec4(bloomTintColors[1], 1.0) * texture2D(blurTexture2, vUv) +
						lerpBloomFactor(bloomFactors[2]) * vec4(bloomTintColors[2], 1.0) * texture2D(blurTexture3, vUv) +
						lerpBloomFactor(bloomFactors[3]) * vec4(bloomTintColors[3], 1.0) * texture2D(blurTexture4, vUv) +
						lerpBloomFactor(bloomFactors[4]) * vec4(bloomTintColors[4], 1.0) * texture2D(blurTexture5, vUv) );
				}`})}}Os.BlurDirectionX=new Wt(1,0);Os.BlurDirectionY=new Wt(0,1);const t_={uniforms:{tDiffuse:{value:null},uVignette:{value:.3},uSpeed:{value:0},uSaturation:{value:1.12},uContrast:{value:1.05},uFlash:{value:0}},vertexShader:`
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,fragmentShader:`
    uniform sampler2D tDiffuse;
    uniform float uVignette;
    uniform float uSpeed;
    uniform float uSaturation;
    uniform float uContrast;
    uniform float uFlash;
    varying vec2 vUv;
    void main() {
      vec2 c = vUv - 0.5;
      float r2 = dot(c, c);
      // Speed: radial smear that only touches the edges of the frame, so the trail stays sharp.
      vec3 col = texture2D(tDiffuse, vUv).rgb;
      float blur = uSpeed * smoothstep(0.14, 0.5, r2);
      if (blur > 0.001) {
        vec3 acc = col;
        for (int i = 1; i <= 5; i++) {
          acc += texture2D(tDiffuse, vUv - c * blur * 0.014 * float(i)).rgb;
        }
        col = acc / 6.0;
      }
      float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col = mix(vec3(l), col, uSaturation);
      col = (col - 0.18) * uContrast + 0.18;
      col *= 1.0 - uVignette * smoothstep(0.1, 0.62, r2);
      col = mix(col, vec3(1.0, 0.35, 0.25) * l * 1.6, uFlash * smoothstep(0.02, 0.5, r2));
      gl_FragColor = vec4(max(col, 0.0), 1.0);
    }
  `};class e_{constructor(t,e,n){L(this,"composer");L(this,"grade");L(this,"bloom");L(this,"enabled",!0);this.renderer=t,this.scene=e,this.camera=n;const i=t.getDrawingBufferSize(new Wt),r=new In(i.x,i.y,{type:jn,samples:4});this.composer=new Zv(t,r),this.composer.addPass(new Jv(e,n)),this.bloom=new Os(new Wt(i.x/2,i.y/2),.22,.7,.92),this.composer.addPass(this.bloom),this.grade=new id(t_),this.composer.addPass(this.grade),this.composer.addPass(new jv)}setSize(t,e,n){this.composer.setPixelRatio(n),this.composer.setSize(t,e)}setBloom(t){this.bloom.enabled=t}setSpeed(t){this.grade.uniforms.uSpeed.value=t}setFlash(t){this.grade.uniforms.uFlash.value=t}render(){this.enabled?this.composer.render():this.renderer.render(this.scene,this.camera)}}class n_{constructor(){L(this,"group",new me);L(this,"dome");L(this,"uniforms",{top:{value:new Et},mid:{value:new Et},horizon:{value:new Et},sunDir:{value:new D(0,1,0)},sunColor:{value:new Et}});L(this,"clouds",null);L(this,"peaks",null);L(this,"baseY",0);const t=new $e({uniforms:this.uniforms,vertexShader:`
        varying vec3 vDir;
        void main() {
          vDir = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,fragmentShader:`
        uniform vec3 top;
        uniform vec3 mid;
        uniform vec3 horizon;
        uniform vec3 sunDir;
        uniform vec3 sunColor;
        varying vec3 vDir;
        void main() {
          vec3 d = normalize(vDir);
          float h = d.y;
          vec3 col = mix(horizon, mid, smoothstep(-0.02, 0.24, h));
          col = mix(col, top, smoothstep(0.16, 0.8, h));
          float sd = max(dot(d, sunDir), 0.0);
          // Warm bloom around the sun bleeding into the horizon haze.
          col += sunColor * (pow(sd, 6.0) * 0.16 + pow(sd, 48.0) * 0.4);
          col = mix(col, sunColor * 5.0, smoothstep(0.99965, 0.99985, sd));
          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,side:hn,depthWrite:!1,fog:!1});this.dome=new Kt(new bl(5200,32,18),t),this.dome.renderOrder=-10,this.dome.frustumCulled=!1,this.group.add(this.dome)}apply(t,e){this.baseY=e,this.uniforms.top.value.setHex(t.skyTop),this.uniforms.mid.value.setHex(t.skyMid),this.uniforms.horizon.value.setHex(t.skyHorizon),this.uniforms.sunDir.value.set(...t.sunDir).normalize(),this.uniforms.sunColor.value.setHex(t.sunDisc);for(const n of[this.clouds,this.peaks])n&&(this.group.remove(n),n.geometry.dispose(),n.material.dispose());this.clouds=this.buildClouds(t),this.peaks=this.buildPeaks(t),this.group.add(this.clouds,this.peaks)}buildClouds(t){const e=[],n=new Et(t.cloudColor),i=new Et(t.cloudShade);for(let a=0;a<t.cloudCount;a++){const o=Je(a*3.1+1)*Math.PI*2,l=700+Je(a*7.7+2)*2300,c=330+Je(a*5.3+3)*420+l*.06,h=70+Je(a*2.9+4)*150,d=4+Math.floor(Je(a*1.3+5)*5);for(let u=0;u<d;u++){const f=(u-(d-1)/2)*h*.55+(ae(a,u)-.5)*h*.3,g=h*(.45+ae(u,a)*.4)*(1-Math.abs(u-(d-1)/2)/d),v=new se().compose(new D(Math.cos(o)*l+Math.sin(o)*f,c+g*.18,Math.sin(o)*l-Math.cos(o)*f),new Ne().setFromEuler(new tn(0,ae(a,u+9)*6,0)),new D(g*1.5,g*.5,g*1.1)),m=jt(new cn(1,1),16777215,v),p=m.attributes.position,_=m.attributes.color,M=new Et;for(let x=0;x<p.count;x++){const P=tl.clamp((p.getY(x)-(c-g*.3))/(g*.75),0,1);M.copy(i).lerp(n,P),_.setXYZ(x,M.r,M.g,M.b)}e.push(m)}}const r=new Kt(He(e),new hi({vertexColors:!0,fog:!1}));return r.frustumCulled=!1,r.renderOrder=-8,r}buildPeaks(t){const i=[],r=[],a=new Et(t.peaks.color),o=new Et(t.skyHorizon),l=t.peaks.snow!==null?new Et(t.peaks.snow):null,c=t.peaks.height,h=(v,m)=>{const p=v/150*Math.PI*2,_=m/7,M=1500+_*2100+(m>0&&m<7?(ae(v,m)-.5)*110:0),x=Math.sin(Math.min(1,_*1.25)*Math.PI*.5);let P=fa(Math.cos(p)*3.1+7,Math.sin(p)*3.1+_*1.4,1,4);return P=Math.pow(P,1.5)*(.55+.9*fa(Math.cos(p)*1.3,Math.sin(p)*1.3,1,2)),t.peaks.mesa&&(P=Math.min(P,.34+.1*Math.round(Je(Math.round(p*5))*2))*1.6),[Math.cos(p)*M,-140+x*P*c*(.5+_*.9),Math.sin(p)*M]},d=new Et,u=(v,m,p,_)=>{const M=(v[1]+m[1]+p[1])/3;d.copy(a),l&&M>c*.52+(ae(v[0],v[2])-.5)*c*.2&&d.copy(l);const x=m[0]-v[0],P=m[1]-v[1],w=m[2]-v[2],A=p[0]-v[0],R=p[1]-v[1],y=p[2]-v[2],b=new D(P*y-w*R,w*A-x*y,x*R-P*A).normalize();b.y<0&&b.negate();const C=new D(...t.sunDir).normalize();d.multiplyScalar(.62+.5*Math.max(0,b.dot(C))),d.lerp(o,t.peaks.haze+_*.22);for(const B of[v,m,p])i.push(B[0],B[1],B[2]),r.push(d.r,d.g,d.b)};for(let v=0;v<7;v++)for(let m=0;m<150;m++){const p=h(m,v),_=h(m+1,v),M=h(m,v+1),x=h(m+1,v+1);u(p,M,_,v/7),u(_,M,x,v/7)}const f=new Se;f.setAttribute("position",new ce(i,3)),f.setAttribute("color",new ce(r,3));const g=new Kt(f,new hi({vertexColors:!0,fog:!1,side:Gn}));return g.frustumCulled=!1,g.renderOrder=-9,g}update(t,e){this.dome.position.copy(t),this.peaks&&this.peaks.position.set(t.x,this.baseY,t.z),this.clouds&&(this.clouds.position.set(t.x,this.baseY,t.z),this.clouds.rotation.y=e*.0035)}}const oh=(s,t,e)=>{const n=Math.max(0,Math.min(1,(e-s)/(t-s)));return n*n*(3-2*n)},zi=s=>{let t=(s+Math.PI)%(Math.PI*2);return t<0&&(t+=Math.PI*2),t-Math.PI};class i_{constructor(t,e,n){L(this,"profile");L(this,"replays");L(this,"mode","menu");L(this,"paused",!1);L(this,"input");L(this,"sound");L(this,"physics");L(this,"world",null);L(this,"currentZoneId","honey_run");L(this,"runStats");L(this,"trickPopups",[]);L(this,"toasts",[]);L(this,"runStarted",!1);L(this,"splitDelta",null);L(this,"lastMedal",null);L(this,"wrongWay",!1);L(this,"hint","");L(this,"activeReplay",null);L(this,"replayTime",0);L(this,"replayPlaying",!0);L(this,"replaySpeed",1);L(this,"replayCam","chase");L(this,"garageYaw",-Math.PI*.58);L(this,"garagePitch",.14);L(this,"garageDragging",!1);L(this,"garageLastX",0);L(this,"garageLastY",0);L(this,"canvas");L(this,"visorMudEl");L(this,"renderer");L(this,"scene");L(this,"camera");L(this,"sunLight");L(this,"hemi");L(this,"sky");L(this,"post");L(this,"sunDir",new D(.4,.6,.4));L(this,"bikeModel");L(this,"ghost");L(this,"particles");L(this,"recorder",new Mv);L(this,"modelState");L(this,"callbacks");L(this,"rafId",0);L(this,"lastFrameTime",0);L(this,"physicsAccum",0);L(this,"worldTime",0);L(this,"nextPopupId",1);L(this,"nextToastId",1);L(this,"camPos",new D);L(this,"camLook",new D);L(this,"camInitialized",!1);L(this,"camShake",0);L(this,"camKick",0);L(this,"fpRoll",0);L(this,"fpPitch",0);L(this,"fpYawLead",0);L(this,"fpBlend",1);L(this,"chaseYaw",0);L(this,"flash",0);L(this,"replayState");L(this,"headPos",new D);L(this,"headQuat",new Ne);L(this,"sessionMarker",null);L(this,"lastSafeS",3);L(this,"splitTimes",[]);L(this,"clearedLogIds",new Set);L(this,"logState",new Map);L(this,"hudTickAccum",0);L(this,"runCoinsEarned",0);L(this,"prevTrailS",0);L(this,"wrongWayTimer",0);L(this,"dustAccum",0);L(this,"loop",t=>{this.rafId=requestAnimationFrame(this.loop);const e=Math.min(.05,Math.max(.001,(t-this.lastFrameTime)/1e3));this.lastFrameTime=t,this.worldTime+=e,this.watchFrameRate(e),this.mode==="riding"?this.updateRiding(e):this.mode==="menu"?this.updateMenuCamera(e):this.mode==="garage"?this.updateGarageCamera(e):this.mode==="replay"&&this.updateReplay(e);const n=this.bikeModel.root.position;this.world&&this.world.updateVisuals(this.worldTime,e,n),this.sky.update(this.camera.position,this.worldTime),this.sunLight.position.copy(n).addScaledVector(this.sunDir,220),this.sunLight.target.position.copy(n),this.sunLight.target.updateMatrixWorld(),this.flash=Math.max(0,this.flash-e*1.6),this.post.setFlash(this.flash*.7),this.particles.update(e),this.post.render()});L(this,"tracksideSlot",-1);L(this,"activeWheelbase",1.2);L(this,"qualityLevel",0);L(this,"frameAccum",0);L(this,"frameCount",0);L(this,"qualityHold",3);L(this,"basePixelRatio",1);L(this,"debugHop",0);L(this,"onResize",()=>{this.camera.aspect=window.innerWidth/window.innerHeight,this.camera.updateProjectionMatrix(),this.renderer.setSize(window.innerWidth,window.innerHeight),this.post.setSize(window.innerWidth,window.innerHeight,this.renderer.getPixelRatio())});L(this,"onPointerDown",t=>{var e;this.sound.unlock(),this.mode==="garage"&&((e=t.target)==null?void 0:e.id)==="game-canvas"&&(this.garageDragging=!0,this.garageLastX=t.clientX,this.garageLastY=t.clientY)});L(this,"onPointerMove",t=>{if(!this.garageDragging)return;const e=t.clientX-this.garageLastX,n=t.clientY-this.garageLastY;this.garageLastX=t.clientX,this.garageLastY=t.clientY,this.garageYaw-=e*.01,this.garagePitch=Math.max(.04,Math.min(.9,this.garagePitch+n*.008))});L(this,"onPointerUp",()=>{this.garageDragging=!1});this.canvas=t,this.visorMudEl=e,this.callbacks=n,this.profile=dv(),this.replays=Tl(),this.input=new mv,this.input.setTiltEnabled(this.profile.settings.tiltSteering),this.sound=new Cg,this.sound.setVolume(this.profile.settings.volume),this.renderer=new Ag({canvas:this.canvas,antialias:!0,powerPreference:"high-performance"}),this.basePixelRatio=Math.min(window.devicePixelRatio||1,1.75),this.renderer.setPixelRatio(this.basePixelRatio),this.renderer.setSize(window.innerWidth,window.innerHeight),this.renderer.shadowMap.enabled=this.profile.settings.shadows,this.renderer.shadowMap.type=ch,this.renderer.toneMapping=ll,this.renderer.toneMappingExposure=1,this.scene=new Ru,this.camera=new kn(this.profile.settings.fov,window.innerWidth/window.innerHeight,.1,9e3),this.sky=new n_,this.scene.add(this.sky.group),this.hemi=new Bu(14412542,3878694,.9),this.scene.add(this.hemi),this.sunLight=new Hu(16774625,2.6),this.sunLight.castShadow=this.profile.settings.shadows,this.sunLight.shadow.mapSize.set(2048,2048),this.sunLight.shadow.camera.near=10,this.sunLight.shadow.camera.far=520;const i=58;this.sunLight.shadow.camera.left=-i,this.sunLight.shadow.camera.right=i,this.sunLight.shadow.camera.top=i,this.sunLight.shadow.camera.bottom=-i,this.sunLight.shadow.bias=-4e-4,this.sunLight.shadow.normalBias=.12,this.scene.add(this.sunLight),this.scene.add(this.sunLight.target);const r=this.getActiveBikeSpec();this.activeWheelbase=r.wheelbase;const a=Cs(this.profile,this.profile.selectedBikeId),o=rr(this.profile,this.profile.selectedBikeId);this.bikeModel=new $h(r,a,o),this.scene.add(this.bikeModel.root),this.physics=new yv(r,{onHop:l=>this.handleHop(l),onLanding:(l,c,h,d,u)=>this.handleLanding(l,c,h,d,u),onPumpBoost:l=>this.handlePumpBoost(l),onTrick:(l,c,h)=>this.handleTrick(l,c,h),onManualComplete:(l,c)=>this.handleManualComplete(l,c),onStoppieComplete:l=>this.handleStoppieComplete(l),onCrash:l=>this.handleCrash(l),onBump:l=>this.handleBump(l)}),this.replayState={...this.physics.state},this.modelState={...this.physics.state},this.ghost=new Wv(r,a,o,this.physics.state),this.scene.add(this.ghost.model.root),this.particles=new pv,this.scene.add(this.particles.object),this.post=new e_(this.renderer,this.scene,this.camera),this.post.enabled=this.profile.settings.postFx,this.post.setSize(window.innerWidth,window.innerHeight,this.renderer.getPixelRatio()),this.runStats=this.createEmptyRunStats("honey_run"),this.loadZoneWorld("honey_run"),this.positionBikeAtSpawn(),window.addEventListener("resize",this.onResize),window.addEventListener("pointerdown",this.onPointerDown),window.addEventListener("pointermove",this.onPointerMove),window.addEventListener("pointerup",this.onPointerUp),this.lastFrameTime=performance.now(),this.rafId=requestAnimationFrame(this.loop)}createEmptyRunStats(t){var e;return{zoneId:t,elapsedTime:0,score:0,comboScore:0,comboCount:0,comboTricks:[],maxSpeedKmh:0,maxAirHeight:0,maxAirTime:0,bunnyHops:0,maxManualTime:0,maxManualDist:0,maxStoppieTime:0,logsCleared:0,barspins:0,whips:0,backflips:0,frontflips:0,tabletops:0,pumpBoosts:0,cleanLandings:0,dropStomps:0,mudDistance:0,woodDistance:0,crashes:0,finished:!1,finishTime:0,currentCheckpoint:0,totalCheckpoints:((e=this.world)==null?void 0:e.checkpoints.length)??3,collectedTagIds:Object.keys(this.profile.collectedTags).filter(n=>this.profile.collectedTags[n])}}getActiveBikeSpec(){const t=Mi(this.profile.selectedBikeId),e=Cs(this.profile,t.id);return Yh(t,e)}refreshBikeAppearance(){const t=this.getActiveBikeSpec(),e=Cs(this.profile,this.profile.selectedBikeId),n=rr(this.profile,this.profile.selectedBikeId);this.physics.setSpec(t),this.activeWheelbase=t.wheelbase,this.bikeModel.rebuild(t,e,n),this.ghost.rebuild(t,e,n),this.bikeModel.setFirstPerson(this.mode==="riding"&&this.profile.settings.cameraMode==="first_person")}applySettings(){this.renderer.shadowMap.enabled=this.profile.settings.shadows&&this.qualityLevel<6,this.sunLight.castShadow=this.profile.settings.shadows&&this.qualityLevel<6,this.post.enabled=this.profile.settings.postFx&&this.qualityLevel<5,this.camera.fov=this.profile.settings.fov,this.camera.updateProjectionMatrix(),this.sound.setVolume(this.profile.settings.volume),this.input.setTiltEnabled(this.profile.settings.tiltSteering),this.bikeModel.setFirstPerson(this.mode==="riding"&&this.profile.settings.cameraMode==="first_person"),Vn(this.profile),this.callbacks.onProfileChange(this.profile)}loadZoneWorld(t){if(this.world&&this.world.zoneId===t)return;this.world&&(this.scene.remove(this.world.group),this.world.dispose()),this.currentZoneId=t,this.world=Hv(t),this.scene.add(this.world.group);for(const i of this.world.cargoTags){const r=this.world.cargoTagMeshes.get(i.id);r&&(r.visible=!this.profile.collectedTags[i.id])}const e=this.world.theme,n=this.world.trail;this.sky.apply(e,n.pts[n.pts.length-1].y),this.scene.fog=new _l(e.fogColor,e.fogNear,e.fogFar),this.sunDir.set(...e.sunDir).normalize(),this.sunLight.color.setHex(e.sunColor),this.sunLight.intensity=e.sunIntensity,this.hemi.color.setHex(e.hemiSky),this.hemi.groundColor.setHex(e.hemiGround),this.hemi.intensity=e.hemiIntensity,this.renderer.toneMappingExposure=e.exposure,this.sound.setAmbience(e.ambience.wind,e.ambience.tone,e.ambience.birdsong)}positionBikeAtSpawn(){if(!this.world)return;const t=this.world.spawn;this.physics.reset(t.x,t.y,t.z,t.yaw),this.applyToModel(this.physics.state),this.camInitialized=!1}startZone(t){var e,n;if(this.sound.unlock(),this.world&&this.world.zoneId===t){this.beginZone(t);return}(n=(e=this.callbacks).onLoading)==null||n.call(e,bi(t)),window.setTimeout(()=>this.beginZone(t),60)}beginZone(t){this.camera.clearViewOffset(),this.qualityHold=2.5,this.loadZoneWorld(t),this.refreshBikeAppearance(),this.mode="riding",this.paused=!1,this.sessionMarker=null,this.clearedLogIds.clear(),this.logState.clear(),this.runCoinsEarned=0,this.trickPopups=[],this.particles.clear(),this.recorder.reset(),this.positionBikeAtSpawn(),this.runStats=this.createEmptyRunStats(t),this.ghost.load(t),this.runStarted=!1,this.splitTimes=[],this.splitDelta=null,this.lastMedal=null,this.lastSafeS=3,this.prevTrailS=3,this.wrongWay=!1,this.fpBlend=1,this.profile.settings.tiltSteering&&this.input.calibrateTilt(),this.bikeModel.setFirstPerson(this.profile.settings.cameraMode==="first_person"),this.callbacks.onModeChange("riding"),this.callbacks.onPauseChange(!1),this.callbacks.onHudUpdate()}restartRun(){this.startZone(this.currentZoneId)}respawnAtCheckpoint(){if(!this.world)return;const t=this.world.trail;let e=Math.max(3,this.lastSafeS);for(let r=0;r<3;r++){for(const a of t.feats)e>a.s0-12&&e<a.s0+a.len+4&&(e=Math.max(3,a.s0-14));for(const a of this.world.structures){if(a.id==="start_deck")continue;const o=t.locate(a.x,a.z,20);o&&e>o.s-a.length*.5-10&&e<o.s+a.length*.5+4&&(e=Math.max(3,o.s-a.length*.5-12))}}const n=t.poseAt(e),i=this.world.sampleGround(n.x,n.z,1e6);this.physics.reset(n.x,i.height+.02,n.z,n.yaw,e>14?7.5:0),this.prevTrailS=e,this.runStats.comboScore=0,this.runStats.comboCount=0,this.runStats.comboTricks=[],this.camInitialized=!1,this.fpBlend=1,this.pushPopup("REWIND",0,"#93c5fd")}openMenu(){this.ghost.model.root.visible=!1,this.camera.clearViewOffset(),this.mode="menu",this.paused=!1,this.sound.silenceContinuous(),this.setVisorMud(0),this.post.setSpeed(0),this.refreshBikeAppearance(),this.bikeModel.setFirstPerson(!1),this.positionBikeAtSpawn(),this.callbacks.onModeChange("menu"),this.callbacks.onPauseChange(!1)}openGarage(){this.ghost.model.root.visible=!1,this.mode="garage",this.paused=!1,this.sound.silenceContinuous(),this.setVisorMud(0),this.post.setSpeed(0),this.refreshBikeAppearance(),this.bikeModel.setFirstPerson(!1),this.positionBikeAtSpawn(),this.callbacks.onModeChange("garage")}startReplay(t){this.ghost.model.root.visible=!1,this.camera.clearViewOffset(),this.sound.unlock(),this.loadZoneWorld(t.zoneId);const e=Mi(t.bikeId),n=Cs(this.profile,t.bikeId);this.bikeModel.rebuild(e,n,t.livery),this.activeReplay=t,this.replayTime=0,this.replayPlaying=!0,this.replaySpeed=1,this.replayCam="chase",this.mode="replay",this.paused=!1,this.sound.silenceContinuous(),this.setVisorMud(0),this.post.setSpeed(0),this.camInitialized=!1,this.bikeModel.setFirstPerson(!1),this.callbacks.onModeChange("replay")}setReplayCam(t){this.replayCam=t,this.bikeModel.setFirstPerson(t==="helmet"),this.camInitialized=!1}saveCurrentRunReplay(){if(!this.recorder.hasFrames())return null;const t=bi(this.currentZoneId),e=rr(this.profile,this.profile.selectedBikeId),n=this.recorder.buildSavedReplay(this.currentZoneId,t.name,this.profile.selectedBikeId,e,this.runStats.elapsedTime,this.runStats.score,this.runStats.finished);return this.replays=uv(n),this.callbacks.onReplaysChange(this.replays),this.pushToast("REPLAY SAVED",`${t.name} · ${n.duration.toFixed(1)}s`,"#38bdf8"),n}removeReplay(t){this.replays=fv(t),this.callbacks.onReplaysChange(this.replays)}togglePause(t){this.mode==="riding"&&(this.paused=t!==void 0?t:!this.paused,this.paused&&this.sound.silenceContinuous(),this.callbacks.onPauseChange(this.paused))}cycleCamera(){const t=["first_person","chase","action"],e=t.indexOf(this.profile.settings.cameraMode),n=t[(e+1)%t.length];this.profile.settings.cameraMode=n,this.bikeModel.setFirstPerson(this.mode==="riding"&&n==="first_person"),this.camInitialized=!1,Vn(this.profile),this.callbacks.onProfileChange(this.profile);const i={first_person:"HELMET CAM",chase:"CHASE CAM",action:"LOW CHASE"};this.pushPopup(i[n],0,"#e2e8f0")}getMedalFor(t,e){if(e===void 0)return null;const n=bi(t).medals;return e<=n.gold?"gold":e<=n.silver?"silver":e<=n.bronze?"bronze":null}handleHop(t){this.sound.playHop(),this.runStats.bunnyHops+=1;const e=this.physics.state;this.particles.burst(e.x,e.y,e.z,-e.vx*.15,.6,-e.vz*.15,e.surface,8)}handlePumpBoost(t){this.sound.playPumpBoost(),this.runStats.pumpBoosts+=1,this.runStats.score+=100,this.pushPopup(`PUMP +${Math.max(1,Math.round(t*3.6))} KM/H`,100,"#38bdf8")}handleTrick(t,e,n){this.sound.playTrick(),t==="BARSPIN"&&(this.runStats.barspins+=1),t==="WHIP"&&(this.runStats.whips+=1),t==="BACKFLIP"&&(this.runStats.backflips+=1),t==="FRONTFLIP"&&(this.runStats.frontflips+=1),t==="TABLETOP"&&(this.runStats.tabletops+=1),this.addComboTrick(t,e,n)}handleManualComplete(t,e){t>this.runStats.maxManualTime&&(this.runStats.maxManualTime=t),e>this.runStats.maxManualDist&&(this.runStats.maxManualDist=e);const n=Math.round(t*140+e*6);this.runStats.score+=n,this.pushPopup(`MANUAL ${t.toFixed(1)}s`,n,"#fbbf24")}handleStoppieComplete(t){t>this.runStats.maxStoppieTime&&(this.runStats.maxStoppieTime=t);const e=Math.round(t*240);this.runStats.score+=e,this.pushPopup(`STOPPIE ${t.toFixed(1)}s`,e,"#38bdf8")}handleBump(t){this.camShake=Math.max(this.camShake,Math.min(.5,t*1.6)),this.camKick=Math.max(this.camKick,t*.5),t>.1&&this.sound.playLanding(Math.min(1,t*2.5),this.physics.state.surface)}handleLanding(t,e,n,i,r){const a=this.physics.state;if(this.sound.playLanding(e/12,a.surface),this.camShake=Math.max(this.camShake,Math.min(.45,e*.03)),this.camKick=Math.max(this.camKick,Math.min(.5,e*.035)),this.particles.burst(a.x,a.y,a.z,a.vx*.2,1,a.vz*.2,a.surface,t==="sketchy"?22:14),n>this.runStats.maxAirHeight&&(this.runStats.maxAirHeight=n),i>this.runStats.maxAirTime&&(this.runStats.maxAirTime=i),n>1.6&&this.addComboTrick(`${n.toFixed(1)} m AIR`,Math.round(n*80),"#fb923c"),t!=="sketchy")if(this.runStats.cleanLandings+=1,r&&(this.runStats.dropStomps+=1,this.addComboTrick("DROP",200,"#f97316")),this.runStats.comboScore>0){const o=Math.min(4,1+(this.runStats.comboCount-1)*.35),l=Math.round(this.runStats.comboScore*o*(t==="stomped"?1.25:1));this.runStats.score+=l,l>0&&this.checkComboChallenge(l),this.pushPopup(t==="stomped"?"STOMPED":"CLEAN",l,t==="stomped"?"#a3e635":"#4ade80")}else t==="stomped"&&i>.5&&(this.runStats.score+=80,this.pushPopup("STOMPED",80,"#a3e635"));else{const o=Math.round(this.runStats.comboScore*.4);this.runStats.score+=o,this.pushPopup("SKETCHY",o,"#f59e0b")}this.runStats.comboScore=0,this.runStats.comboCount=0,this.runStats.comboTricks=[]}handleCrash(t){this.sound.playCrash(),this.camShake=.8,this.flash=1,this.runStats.crashes+=1,this.runStats.comboScore=0,this.runStats.comboCount=0,this.runStats.comboTricks=[];const e=this.physics.state;this.particles.burst(e.x,e.y+.3,e.z,e.vx*.3,2.2,e.vz*.3,e.surface,34),this.pushPopup(t.toUpperCase(),0,"#f87171")}addComboTrick(t,e,n){this.runStats.comboScore+=e,this.runStats.comboCount+=1,this.runStats.comboTricks.push(t),this.pushPopup(t,e,n)}pushPopup(t,e,n){this.trickPopups.unshift({id:this.nextPopupId++,text:t,points:e,color:n,timeLeft:2.2}),this.trickPopups.length>4&&this.trickPopups.pop()}pushToast(t,e,n){this.toasts.unshift({id:this.nextToastId++,title:t,subtitle:e,accent:n,timeLeft:3.8}),this.toasts.length>3&&this.toasts.pop()}watchFrameRate(t){if(document.hidden||this.paused)return;if(this.qualityHold>0){this.qualityHold-=t;return}if(this.frameAccum+=t,this.frameCount++,this.frameAccum<1.6)return;const e=this.frameAccum/this.frameCount;this.frameAccum=0,this.frameCount=0,e>1/43&&this.qualityLevel<6&&(this.qualityLevel++,this.applyQuality(),this.qualityHold=1.2)}applyQuality(){const t=this.qualityLevel,e=[1,.8,.66,.66,.55,.55,.45][t]*this.basePixelRatio;this.renderer.setPixelRatio(Math.max(.5,e)),this.post.setBloom(t<3),t>=4&&this.sunLight.shadow.mapSize.set(1024,1024),t>=4&&this.sunLight.shadow.map&&(this.sunLight.shadow.map.dispose(),this.sunLight.shadow.map=null),this.post.enabled=this.profile.settings.postFx&&t<5,t>=6&&(this.renderer.shadowMap.enabled=!1,this.sunLight.castShadow=!1),this.renderer.setSize(window.innerWidth,window.innerHeight),this.post.setSize(window.innerWidth,window.innerHeight,this.renderer.getPixelRatio())}applyToModel(t){const e=this.modelState;if(Object.assign(e,t),t.grounded&&!t.crashed){const n=this.physics_wheelbase()*.5;t.pivotMode==="rear"?e.y=t.y-Math.sin(t.pitch)*n:t.pivotMode==="front"&&(e.y=t.y+Math.sin(t.pitch)*n)}this.bikeModel.applyPhysicsState(e)}physics_wheelbase(){return this.activeWheelbase}debugSim(t,e={},n=0){const i=Math.round(t*60);for(let r=0;r<i;r++){const a={...e};if(n>0&&this.world){const o=this.physics.state,l=this.world.trail.poseAt(Math.max(0,o.trailS)+6+Math.abs(o.speed)*.55),c=zi(Math.atan2(l.x-o.x,l.z-o.z)-o.yaw);a.steer=Math.max(-1,Math.min(1,c*2.6)),a.lean=Math.abs(a.steer)>.35?a.steer:0,a.throttle=o.speed<n?1:0;for(const h of this.world.hopLogs){const d=(h.s-o.trailS)/Math.max(1,o.speed);d>.22&&d<.75?(this.debugHop=Math.min(1,this.debugHop+2.6/60),a.hopHeld=!0,a.hopCharge=this.debugHop):d<=.22&&d>.08&&this.debugHop>0&&(a.hopJustReleased=!0,a.hopCharge=this.debugHop,this.debugHop=0)}}this.updateRiding(1/60,a)}}debugWarp(t,e=8){if(!this.world)return;const n=this.world.trail.poseAt(t),i=this.world.sampleGround(n.x,n.z,1e6);this.physics.reset(n.x,i.height+.02,n.z,n.yaw,e),this.prevTrailS=t,this.lastSafeS=t,this.camInitialized=!1}updateRiding(t,e){var d,u;const n=this.input.poll(t,this.profile.settings);if(e&&Object.assign(n,e),n.pausePressed){this.togglePause();return}if(this.paused)return;if(n.cameraTogglePressed&&this.cycleCamera(),n.checkpointPressed&&this.respawnAtCheckpoint(),n.restartPressed){this.restartRun();return}if(n.setMarkerPressed){const f=this.physics.state;f.grounded&&!f.crashed&&(this.sessionMarker={x:f.x,y:f.y,z:f.z,yaw:f.yaw},this.pushPopup("MARKER SET",0,"#a3e635"))}if(n.gotoMarkerPressed&&this.sessionMarker){const f=this.sessionMarker;this.physics.reset(f.x,f.y+.05,f.z,f.yaw),this.camInitialized=!1,this.pushPopup("BACK TO MARKER",0,"#38bdf8")}const i=1/120;this.physicsAccum=Math.min(.1,this.physicsAccum+t);const r=this.physics.state.x,a=this.physics.state.z;let o=!0;if(this.world)for(;this.physicsAccum>=i;)o||(n.hopJustReleased=!1,n.barspinPressed=!1),this.physics.step(i,n,this.world),this.physicsAccum-=i,o=!1;const l=this.physics.state;if(l.crashed&&l.crashTimer>2.1&&this.respawnAtCheckpoint(),!this.runStarted&&this.world&&!l.crashed&&(l.trailS>=this.world.startS||Math.hypot(l.x-this.world.spawn.x,l.z-this.world.spawn.z)>16)&&(this.runStarted=!0,this.sound.playCheckpoint(),this.pushPopup("GO",0,"#a3e635")),this.runStarted&&!this.runStats.finished&&(this.runStats.elapsedTime+=t),l.trailS>=0&&!l.crashed){l.grounded&&l.onTrail&&l.speed>3&&l.trailS>this.lastSafeS+1&&(this.lastSafeS=l.trailS-16);const f=l.trailS-this.prevTrailS;f<-.02&&l.speed>2.5&&!this.runStats.finished?this.wrongWayTimer+=t:f>.01&&(this.wrongWayTimer=0),this.wrongWay=this.wrongWayTimer>1.2,this.prevTrailS=l.trailS}const c=Math.abs(l.speed)*3.6;c>this.runStats.maxSpeedKmh&&(this.runStats.maxSpeedKmh=c),l.manualActive&&(l.manualDist>this.runStats.maxManualDist&&(this.runStats.maxManualDist=l.manualDist),l.manualTime>this.runStats.maxManualTime&&(this.runStats.maxManualTime=l.manualTime)),l.stoppieActive&&l.stoppieTime>this.runStats.maxStoppieTime&&(this.runStats.maxStoppieTime=l.stoppieTime),!l.grounded&&!l.crashed&&(l.airTime>this.runStats.maxAirTime&&(this.runStats.maxAirTime=l.airTime),l.airPeakHeight>this.runStats.maxAirHeight&&(this.runStats.maxAirHeight=l.airPeakHeight)),this.checkHopLogs(l);const h=Math.hypot(l.x-r,l.z-a);l.grounded&&!l.crashed&&h>.001&&h<3&&(l.surface==="mud"&&(this.runStats.mudDistance+=h),l.surface==="wood"&&(this.runStats.woodDistance+=h)),this.emitTrailParticles(t,l),this.checkCheckpoints(l),this.checkCargoTags(l),this.evaluateZoneChallenges(),this.applyToModel(l),(u=(d=this.bikeModel).update)==null||u.call(d,t),this.sound.updateContinuous(l,l.pedalCadence>.3&&l.grounded),this.runStarted&&this.recorder.record(this.runStats.elapsedTime,t,this.modelState),this.setVisorMud(this.profile.settings.cameraMode==="first_person"?l.mudVisorAmount:0),this.updateRidingCamera(t,l,this.profile.settings.cameraMode),this.ghost.update(this.runStats.elapsedTime,t,this.runStarted&&!this.runStats.finished&&this.profile.settings.ghost,l.x,l.z);for(let f=this.trickPopups.length-1;f>=0;f--)this.trickPopups[f].timeLeft-=t,this.trickPopups[f].timeLeft<=0&&this.trickPopups.splice(f,1);for(let f=this.toasts.length-1;f>=0;f--)this.toasts[f].timeLeft-=t,this.toasts[f].timeLeft<=0&&this.toasts.splice(f,1);this.splitDelta&&(this.splitDelta.timeLeft-=t,this.splitDelta.timeLeft<=0&&(this.splitDelta=null)),this.hudTickAccum+=t,this.hudTickAccum>=.033&&(this.hudTickAccum=0,this.hint=this.computeHint(l),this.callbacks.onHudUpdate())}computeHint(t){if(!this.world||!this.profile.settings.showKeyHints||t.crashed||this.runStats.finished)return"";if(!this.runStarted)return"<kbd>W</kbd> pedal &nbsp; <kbd>A</kbd><kbd>D</kbd> steer &nbsp; <kbd>S</kbd> brake — the clock starts at the gate";if(!t.grounded)return t.airTime>.35&&t.airPeakHeight>1.2?"<kbd>←</kbd><kbd>→</kbd> whip &nbsp; <kbd>F</kbd> barspin &nbsp; <kbd>G</kbd> tabletop &nbsp; <kbd>↓</kbd><kbd>↑</kbd> flip — let go before you land":"";if(t.pivotMode==="rear"&&t.balance>.15)return"Feather <kbd>↓</kbd> to hold the green zone · <kbd>S</kbd> drops the front wheel";if(t.pivotMode==="front"&&t.balance<-.15)return"Ease off <kbd>S</kbd> if the rear climbs too high";if(t.trailS<0)return"";const e=this.world.trail,n=10+Math.abs(t.speed)*1.9;for(const r of e.feats){const a=r.s0-t.trailS;if(!(a<-r.len||a>n)&&!(a<-2&&r.kind!=="rollers"&&r.kind!=="mud"&&r.kind!=="rocks"&&r.kind!=="roots"))switch(r.kind){case"log":return"Hold <kbd>SPACE</kbd> to crouch, release just before the log to hop it — or take the gap beside it";case"rollers":return"Hold <kbd>SHIFT</kbd> down the back of each roller to pump for free speed";case"table":return"Tabletop — stay off the brakes and land on the far slope";case"double":return"Gap jump — commit. Too slow and you will come up short";case"ledge":return"Drop — keep your speed, stay level, land both wheels together";case"mud":return"Mud — slow and slippery, keep it straight";case"rocks":return"Rock garden — stay loose and off the brakes";case"roots":return"Roots — light on the bars, no sudden steering";case"mound":return""}}for(const r of this.world.structures){if(r.id==="start_deck")continue;const a=Math.hypot(r.x-t.x,r.z-t.z)-r.length*.5;if(a<n&&a>-2)return r.kind==="kicker"?"Wooden kicker — hit it straight":"Timber bridge — it is narrow, look where you want to go"}const i=Math.min(e.pts.length-1,Math.max(0,Math.round(t.trailS+n*.6)));return Math.abs(e.pts[i].curv)>.045?"Berm — steer with <kbd>A</kbd><kbd>D</kbd> and lean <kbd>←</kbd><kbd>→</kbd> into it for more grip":t.speed>5&&this.runStats.maxManualTime<2?"Clear straight: hold <kbd>↓</kbd> to lift the front wheel into a manual":t.speed>6&&this.runStats.maxStoppieTime<1?"Try a stoppie: hold <kbd>↑</kbd> and squeeze <kbd>S</kbd>":""}emitTrailParticles(t,e){if(!e.grounded||e.crashed)return;const n=Math.abs(e.speed);if(n<3)return;const i=Math.sin(e.yaw),r=Math.cos(e.yaw),a=e.surface==="mud"?46:e.sliding>.25?60*e.sliding:e.surface==="wood"?0:3+n*.7;for(this.dustAccum+=a*t;this.dustAccum>=1;){this.dustAccum-=1;const o=this.physics_wheelbase()*.5;this.particles.emit(e.x-i*o,e.y+.06,e.z-r*o,-e.vx*.12,e.surface==="mud"?2.6:.7+e.sliding*1.2,-e.vz*.12,e.surface,e.sliding>.25||e.surface==="mud"?1.4:1)}}checkHopLogs(t){if(!(!this.world||this.world.hopLogs.length===0||t.crashed||t.trailS<0))for(const e of this.world.hopLogs){if(this.clearedLogIds.has(e.id))continue;const n=t.trailS-e.s;if(n>-.9&&n<.9){const i=this.world.trail.locate(t.x,t.z,12);if(!i||i.lat*e.side>e.edge-.1){this.logState.set(e.id,-1);continue}const r=t.y-e.y,a=this.logState.get(e.id);this.logState.set(e.id,a===void 0?r:Math.min(a,r))}else if(n>=.9&&n<6){const i=this.logState.get(e.id);i!==void 0&&(this.logState.delete(e.id),i>=e.height*.9&&(this.clearedLogIds.add(e.id),this.runStats.logsCleared+=1,this.runStats.score+=220,this.sound.playTrick(),this.pushPopup(`CLEARED ${e.label.toUpperCase()}`,220,"#a3e635")))}}}checkCheckpoints(t){var a;if(!this.world||this.runStats.finished||t.crashed)return;const e=this.runStats.currentCheckpoint;if(e>=this.world.checkpoints.length)return;const n=this.world.checkpoints[e];if(t.trailS<n.s||t.trailS>n.s+30||Math.hypot(t.x-n.x,t.z-n.z)>n.width+28)return;this.runStats.currentCheckpoint+=1,this.splitTimes.push(this.runStats.elapsedTime);const i=(a=this.profile.bestSplits)==null?void 0:a[this.currentZoneId],r=i&&i[e]!==void 0?this.runStats.elapsedTime-i[e]:null;if(this.splitDelta={value:r,label:n.label??"",timeLeft:3.2},n.isFinish){this.runStats.finished=!0,this.runStats.finishTime=this.runStats.elapsedTime,this.sound.playChallengeComplete();let o=!1;const l=this.profile.bestTimes[this.currentZoneId];(l===void 0||this.runStats.finishTime<l)&&(this.profile.bestTimes[this.currentZoneId]=Math.round(this.runStats.finishTime*100)/100,this.profile.bestSplits||(this.profile.bestSplits={}),this.profile.bestSplits[this.currentZoneId]=this.splitTimes.slice(),Gv(this.currentZoneId,this.runStats.finishTime,this.recorder.getFrames()),o=!0);const c=this.profile.bestScores[this.currentZoneId]??0;this.runStats.score>c&&(this.profile.bestScores[this.currentZoneId]=Math.round(this.runStats.score)),this.lastMedal=this.getMedalFor(this.currentZoneId,this.runStats.finishTime);const d=40+(this.lastMedal==="gold"?150:this.lastMedal==="silver"?90:this.lastMedal==="bronze"?50:0)+Math.round(this.runStats.score*.02);this.awardMudCoins(d),this.runCoinsEarned+=d,this.evaluateZoneChallenges(),this.saveCurrentRunReplay(),Vn(this.profile),this.callbacks.onProfileChange(this.profile),this.callbacks.onRunFinished({...this.runStats},o,this.runCoinsEarned)}else this.sound.playCheckpoint(),this.runStats.score+=150}checkCargoTags(t){if(!(!this.world||this.world.cargoTags.length===0))for(const e of this.world.cargoTags){if(this.profile.collectedTags[e.id])continue;const n=t.x-e.x,i=t.y+.8-e.y,r=t.z-e.z;if(n*n+i*i*.6+r*r<2.3*2.3){this.profile.collectedTags[e.id]=!0,this.runStats.collectedTagIds.push(e.id);const a=this.world.cargoTagMeshes.get(e.id);a&&(a.visible=!1),this.sound.playCargoTag(),this.particles.burst(e.x,e.y,e.z,0,2,0,"sparkle",26),this.awardMudCoins(45),this.runCoinsEarned+=45,this.runStats.score+=350;const o=this.world.cargoTags.filter(l=>this.profile.collectedTags[l.id]).length;this.pushToast("COWBELL",`${e.label} (${o}/${this.world.cargoTags.length}) · +45 credits`,"#facc15"),Vn(this.profile),this.callbacks.onProfileChange(this.profile)}}}checkComboChallenge(t){const e=bi(this.currentZoneId);for(const n of e.challenges)n.type==="combo_score"&&!this.profile.completedChallenges[n.id]&&t>=n.target&&this.completeChallenge(n)}evaluateZoneChallenges(){const t=bi(this.currentZoneId),e=this.runStats,n=this.world?this.world.cargoTags.filter(i=>this.profile.collectedTags[i.id]).length:0;for(const i of t.challenges){if(this.profile.completedChallenges[i.id])continue;let r=!1;switch(i.type){case"speed":r=e.maxSpeedKmh>=i.target;break;case"air_height":r=e.maxAirHeight>=i.target;break;case"air_time":r=e.maxAirTime>=i.target;break;case"bunny_hop":r=e.bunnyHops>=i.target;break;case"manual_time":r=e.maxManualTime>=i.target;break;case"manual_dist":r=e.maxManualDist>=i.target;break;case"stoppie_time":r=e.maxStoppieTime>=i.target;break;case"log_clear":r=e.logsCleared>=i.target;break;case"barspin":r=e.barspins>=i.target;break;case"whip":r=e.whips>=i.target;break;case"backflip":r=e.backflips>=i.target;break;case"frontflip":r=e.frontflips>=i.target;break;case"tabletop":r=e.tabletops>=i.target;break;case"pump_boosts":r=e.pumpBoosts>=i.target;break;case"clean_landings":r=e.cleanLandings>=i.target;break;case"drop_stomp":r=e.dropStomps>=i.target;break;case"mud_traverse":r=e.mudDistance>=i.target;break;case"wood_ride":r=e.woodDistance>=i.target;break;case"total_score":r=e.score>=i.target;break;case"cargo_tags":r=n>=i.target;break;case"finish_run":r=e.finished;break;case"finish_time":r=e.finished&&e.finishTime<=i.target;break;case"no_crash_finish":r=e.finished&&e.crashes===0;break}r&&this.completeChallenge(i)}}completeChallenge(t){this.profile.completedChallenges[t.id]=!0,this.awardMudCoins(t.reward),this.runCoinsEarned+=t.reward,this.sound.playChallengeComplete(),this.pushToast("CHALLENGE COMPLETE",`${t.title} · +${t.reward} credits`,"#a3e635"),Vn(this.profile),this.callbacks.onProfileChange(this.profile)}awardMudCoins(t){this.profile.mudCoins+=t}updateRidingCamera(t,e,n){this.camShake=Math.max(0,this.camShake-t*2.4),this.camKick=Math.max(0,this.camKick-t*3.2);const i=Math.abs(e.speed),r=e.grounded&&!e.crashed?(e.surface==="rock"?.03:e.surface==="wood"?.012:.006)*oh(2,14,i):0,a=this.camShake*.07+r,o=(Math.random()-.5)*a,l=(Math.random()-.5)*a-this.camKick*.12,h=(n==="first_person"?this.profile.settings.fov:this.profile.settings.fov-22)+Math.min(13,Math.max(0,(i-7)*.85));this.camera.fov+=(h-this.camera.fov)*Math.min(1,t*5),this.camera.updateProjectionMatrix(),this.post.setSpeed(oh(11,24,i)*(n==="first_person"?.7:.4));const d=Math.sin(e.yaw),u=Math.cos(e.yaw),f=n==="first_person"&&!e.crashed?1:0;if(this.fpBlend+=(f-this.fpBlend)*Math.min(1,t*(f?12:5)),n==="first_person"&&!e.crashed){this.bikeModel.getHelmetWorldTransform(this.headPos,this.headQuat);const R=Math.abs(e.flipAccumulator)>.7||!e.grounded&&Math.abs(zi(e.pitch))>1,y=e.grounded?e.pitch-e.groundPitch:0;let C=(R?e.pitch-.1:e.grounded?e.groundPitch*.72+y*.42-.17:zi(e.pitch)*.55-.2)-this.fpPitch;R&&(C=zi(C)),this.fpPitch+=C*Math.min(1,t*(R?18:9)),R||(this.fpPitch=zi(this.fpPitch));const B=e.roll*.5+e.whipAngle*.22+e.tabletopAmount*.35;this.fpRoll+=(B-this.fpRoll)*Math.min(1,t*9);const H=Math.max(-.3,Math.min(.3,e.yawVel*.16+e.steerAngle*.25));this.fpYawLead+=(H-this.fpYawLead)*Math.min(1,t*5);const U=e.yaw+this.fpYawLead+e.whipAngle*.3,I=Math.cos(this.fpPitch),F=Math.sin(this.fpPitch),O=Math.sin(U)*I,N=F,Q=Math.cos(U)*I,Y=-Math.cos(U),ot=Math.sin(U),lt=Math.cos(this.fpRoll),G=Math.sin(this.fpRoll);this.camera.position.set(this.headPos.x+o,this.headPos.y+.04+l,this.headPos.z),this.camera.up.set(-Math.sin(U)*F*lt+Y*G,I*lt,-Math.cos(U)*F*lt+ot*G).normalize(),this.camera.lookAt(this.camera.position.x+O*10,this.camera.position.y+N*10,this.camera.position.z+Q*10),this.camPos.copy(this.camera.position),this.camLook.set(e.x+d*4,e.y+1,e.z+u*4),this.chaseYaw=e.yaw,this.camInitialized=!0;return}this.camera.up.set(0,1,0);const g=n==="action",v=e.crashed,m=v?5.2:g?2.9:5,p=v?2.4:g?1.25:2.3,_=v?0:g?3.5:4.5,M=i>2&&!e.crashed?Math.atan2(e.vx,e.vz):e.yaw;this.camInitialized||(this.chaseYaw=e.yaw),this.chaseYaw+=zi(M*.6+e.yaw*.4-this.chaseYaw+(Math.abs(zi(M-e.yaw))>2,0))*Math.min(1,t*4.5);const x=Math.sin(this.chaseYaw),P=Math.cos(this.chaseYaw),w=new D(e.x-x*m,e.y+p+(e.grounded?0:.4),e.z-P*m);if(this.world){const R=this.world.sampleGround(w.x,w.z,w.y+3).height;w.y<R+.9&&(w.y=R+.9)}const A=new D(e.x+x*_,e.y+.95,e.z+P*_);this.camInitialized?(this.camPos.x+=(w.x-this.camPos.x)*Math.min(1,t*(g?11:7.5)),this.camPos.z+=(w.z-this.camPos.z)*Math.min(1,t*(g?11:7.5)),this.camPos.y+=(w.y-this.camPos.y)*Math.min(1,t*5.5),this.camLook.lerp(A,Math.min(1,t*12))):(this.camPos.copy(w),this.camLook.copy(A),this.camInitialized=!0),this.camera.position.set(this.camPos.x+o,this.camPos.y+l,this.camPos.z),this.camera.lookAt(this.camLook)}updateMenuCamera(t){var a,o;const e=this.bikeModel.root.position;this.applyToModel(this.physics.state),(o=(a=this.bikeModel).update)==null||o.call(a,t);const n=this.physics.state.yaw,i=n+Math.PI*.78+Math.sin(this.worldTime*.16)*.38,r=4.6;this.camera.fov+=(48-this.camera.fov)*Math.min(1,t*4),this.camera.updateProjectionMatrix(),this.camera.up.set(0,1,0),this.camera.position.set(e.x+Math.sin(i)*r,e.y+1.25+Math.sin(this.worldTime*.23)*.12,e.z+Math.cos(i)*r),this.camera.lookAt(e.x-Math.cos(n)*.9,e.y+1,e.z+Math.sin(n)*.9)}updateGarageCamera(t){var l,c;const e=this.bikeModel.root.position;this.applyToModel(this.physics.state),(c=(l=this.bikeModel).update)==null||c.call(l,t);const n=3.3,i=this.physics.state.yaw+this.garageYaw,r=n*Math.cos(this.garagePitch);this.camera.fov+=(40-this.camera.fov)*Math.min(1,t*4);const a=window.innerWidth,o=window.innerHeight;a>760?this.camera.setViewOffset(a,o,a*.19,0,a,o):this.camera.clearViewOffset(),this.camera.updateProjectionMatrix(),this.camera.up.set(0,1,0),this.camera.position.set(e.x+Math.sin(i)*r,e.y+.85+n*Math.sin(this.garagePitch),e.z+Math.cos(i)*r),this.camera.lookAt(e.x,e.y+.82,e.z)}updateReplay(t){var r,a;if(!this.activeReplay||this.activeReplay.frames.length===0)return;const e=this.activeReplay.frames,n=e[e.length-1].t;this.replayPlaying&&(this.replayTime+=t*this.replaySpeed,this.replayTime>n&&(this.replayTime=e[0].t)),this.replayTime<e[0].t&&(this.replayTime=e[0].t),bv(e,this.replayTime,this.replayState),this.bikeModel.applyPhysicsState(this.replayState),(a=(r=this.bikeModel).update)==null||a.call(r,t);const i=this.replayState;if(this.replayCam==="helmet")this.updateRidingCamera(t,i,"first_person");else if(this.replayCam==="orbit"){this.camera.up.set(0,1,0);const o=this.worldTime*.5;this.camera.position.set(i.x+Math.sin(o)*5,i.y+2.1,i.z+Math.cos(o)*5),this.camera.lookAt(i.x,i.y+.9,i.z)}else if(this.replayCam==="trackside"){this.camera.up.set(0,1,0);const o=Math.floor(this.replayTime/3.2),l=this.replayState;if(!this.camInitialized||this.tracksideSlot!==o){this.tracksideSlot=o;const c=16+Math.abs(i.speed)*1.1,h=o%2===0?1:-1,d=l.x+Math.sin(l.yaw)*c-Math.cos(l.yaw)*5.5*h,u=l.z+Math.cos(l.yaw)*c+Math.sin(l.yaw)*5.5*h,f=this.world?this.world.sampleGround(d,u,1e6).height:l.y;this.camPos.set(d,f+1.5,u),this.camInitialized=!0}this.camera.position.copy(this.camPos),this.camera.fov+=(38-this.camera.fov)*Math.min(1,t*6),this.camera.updateProjectionMatrix(),this.camera.lookAt(i.x,i.y+.9,i.z)}else this.updateRidingCamera(t,i,"chase");this.post.setSpeed(0),this.hudTickAccum+=t,this.hudTickAccum>=.06&&(this.hudTickAccum=0,this.callbacks.onHudUpdate())}setVisorMud(t){this.visorMudEl&&(this.visorMudEl.style.opacity=String(Math.min(.88,t*.9)))}dispose(){cancelAnimationFrame(this.rafId),window.removeEventListener("resize",this.onResize),window.removeEventListener("pointerdown",this.onPointerDown),window.removeEventListener("pointermove",this.onPointerMove),window.removeEventListener("pointerup",this.onPointerUp),this.input.dispose(),this.renderer.dispose()}}function Hi(s){const t=Math.floor(s/60),e=s%60;return`${t}:${e<10?"0":""}${e.toFixed(2)}`}class s_{constructor(t,e){L(this,"root");L(this,"engine");L(this,"menuSub","home");L(this,"garageTab","bikes");L(this,"showPauseSettings",!1);L(this,"pendingZone",null);L(this,"challengesExpanded",!0);L(this,"finishModalData",null);L(this,"touchHud",!1);L(this,"hudRefs",{});L(this,"hudCache",{});L(this,"replayRefs",{});this.root=t,this.engine=e,this.render()}onModeChange(t){this.finishModalData=null,this.showPauseSettings=!1,t==="menu"&&(this.menuSub="home"),this.render()}showLoading(t){this.root.innerHTML=`
      <div class="load-veil pointer-auto" style="--zone:${t.accent}">
        <div class="load-card">
          <div class="load-sub">${t.subtitle}</div>
          <div class="load-name">${t.name}</div>
          <div class="load-bar"><i></i></div>
        </div>
      </div>
    `}onPauseChange(t){this.showPauseSettings=!1,this.render()}onRunFinished(t,e,n){this.finishModalData={stats:t,newRecord:e,coinsEarned:n},this.render()}onDataChanged(){this.engine.mode!=="riding"&&this.engine.mode!=="replay"&&this.render()}updateHud(){this.engine.mode==="riding"&&!this.engine.paused&&!this.finishModalData?this.patchRidingHud():this.engine.mode==="replay"&&this.patchReplayHud()}render(){if(this.hudRefs={},this.replayRefs={},this.engine.mode==="menu"){this.renderMenu();return}if(this.engine.mode==="garage"){this.renderGarage();return}if(this.engine.mode==="replay"){this.renderReplayViewer();return}this.engine.mode==="riding"&&(this.renderRidingShell(),this.patchRidingHud())}renderMenu(){const t=this.engine.profile,e=Mi(t.selectedBikeId),n=Object.keys(t.completedChallenges).filter(a=>t.completedChallenges[a]).length,i=Yi.reduce((a,o)=>a+o.challenges.length,0);let r="";this.menuSub==="zones"&&(r=this.buildZonesModalHtml()),this.menuSub==="replays"&&(r=this.buildReplaysModalHtml()),this.menuSub==="controls"&&(r=this.buildControlsModalHtml()),this.menuSub==="settings"&&(r=this.buildSettingsModalHtml(!1)),this.menuSub==="intro"&&(r=this.buildIntroModalHtml()),this.root.innerHTML=`
      <div class="menu-shell pointer-auto">
        <div class="menu-topbar">
          <div class="brand-block">
            <h1>LOAM<span>LINE</span></h1>
            <div class="brand-tagline">Five trails · Gravity does the rest</div>
          </div>
          <div class="coin-pill" title="Earn credits from tasks, medals and cowbells">
            <span class="coin-dot"></span>
            <span>${t.mudCoins.toLocaleString()} CREDITS</span>
          </div>
        </div>

        <nav class="menu-nav">
          <button class="nav-btn primary" data-action="open-zones">
            <span>RIDE</span>
            <span class="nav-sub">5 TRAILS · ${n}/${i} TASKS</span>
          </button>
          <button class="nav-btn" data-action="open-garage">
            <span>MY GARAGE</span>
            <span class="nav-sub">${t.unlockedBikes.length}/${ns.length} BIKES</span>
          </button>
          <button class="nav-btn" data-action="open-replays">
            <span>REPLAYS</span>
            <span class="nav-sub">${this.engine.replays.length} SAVED</span>
          </button>
          <button class="nav-btn" data-action="open-controls">
            <span>CONTROLS</span>
            <span class="nav-sub">KB · PAD · TILT</span>
          </button>
          <button class="nav-btn" data-action="open-settings">
            <span>SETTINGS</span>
            <span class="nav-sub">${t.settings.cameraMode==="first_person"?"HELMET POV":"CHASE CAM"}</span>
          </button>
        </nav>

        <div class="menu-footer">
          <div class="active-bike-chip">
            <strong>ACTIVE BIKE:</strong>
            <span style="color:var(--accent)">${e.name}</span>
            <span style="color:var(--text-dim)">(${e.category})</span>
          </div>
          <div>${this.touchActive()?"Left thumb steers · stick down to manual, up + BRAKE to stoppie · right thumb pedals, hops and pumps":"W pedal · S brake · A/D steer · ←/→ lean · ↓ manual · ↑+S stoppie · SPACE hop · SHIFT pump · R rewind"}</div>
        </div>
      </div>
      ${r}
    `,this.bindMenuEvents()}buildZonesModalHtml(){const t=this.engine.profile,e=i=>Object.keys(t.collectedTags).filter(r=>t.collectedTags[r]&&r.startsWith(`${i}_bell_`)).length,n=Yi.map(i=>{const r=i.challenges.filter(c=>t.completedChallenges[c.id]).length,a=Math.round(r/i.challenges.length*100),o=t.bestTimes[i.id],l="★".repeat(i.difficulty)+"☆".repeat(5-i.difficulty);return`
        <div class="zone-card" style="border-top-color:${i.accent}">
          <div class="zone-card-head">
            <div>
              <h3>${i.name}</h3>
              <div style="font-size:0.75rem;color:${i.accent};font-weight:600">${i.subtitle}</div>
            </div>
            <div class="zone-stars" title="Difficulty ${i.difficulty}/5">${l}</div>
          </div>
          <p class="zone-desc">${i.description}</p>
          <div class="zone-meta-row">
            <span>Tasks: <strong>${r}/${i.challenges.length}</strong></span>
            <span>${o!==void 0?`<span class="h2-medal ${this.engine.getMedalFor(i.id,o)??"none"}"></span>Best <strong>${Hi(o)}</strong>`:`<span class="h2-medal gold"></span>Gold ${Hi(i.medals.gold)}`}</span>
          </div>
          ${i.cargoTagCount>0?`<div class="zone-meta-row"><span>Cowbells found</span><strong style="color:var(--accent-gold)">${Math.min(e(i.id),i.cargoTagCount)}/${i.cargoTagCount}</strong></div>`:""}
          <div class="progress-track"><div class="progress-fill" style="width:${a}%;background:${i.accent}"></div></div>
          <button class="btn accent" data-start-zone="${i.id}">DROP IN</button>
        </div>
      `}).join("");return`
      <div class="panel-backdrop pointer-auto">
        <div class="panel-window">
          <div class="panel-header">
            <h2>PICK A TRAIL</h2>
            <div style="display:flex;align-items:center;gap:12px">
              <label style="display:flex;align-items:center;gap:7px;font-size:0.82rem;cursor:pointer">
                <input type="checkbox" id="quick-tilt-toggle" ${t.settings.tiltSteering?"checked":""} />
                <span>Tilt Steering</span>
              </label>
              <button class="btn" data-action="close-sub">BACK</button>
            </div>
          </div>
          <div class="panel-body">
            <div class="zones-grid">${n}</div>
          </div>
        </div>
      </div>
    `}buildIntroModalHtml(){const t=(e,n,i)=>`
      <div class="intro-row">
        <div class="intro-keys">${e}</div>
        <div><b>${n}</b><span>${i}</span></div>
      </div>`;return`
      <div class="panel-backdrop pointer-auto">
        <div class="panel-window" style="width:min(620px,94vw)">
          <div class="panel-header">
            <h2>BEFORE YOU DROP IN</h2>
          </div>
          <div class="panel-body">
            ${this.touchActive()?t("<kbd>STICK</kbd>","Left thumb steers","Slide sideways to steer. Pull it down to lift the front wheel into a manual, push it up while braking to stoppie. In the air the same moves whip and flip.")+t("<kbd>PEDAL</kbd><kbd>BRAKE</kbd>","Right thumb rides","Rest your thumb on PEDAL. You can slide between buttons without lifting.")+t("<kbd>HOP</kbd>","Hop","Hold to crouch, let go to pop — over logs, or off a lip for extra height.")+t("<kbd>PUMP</kbd>","Pump","Hold it down the back of rollers and landings for free speed.")+t("<kbd>↺</kbd>","Rewind","Crashed, or just want that jump again? The arrow at the top puts you back up the trail, rolling."):t("<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd>","Left hand rides the bike","Pedal, brake and steer the bars.")+t("<kbd>←</kbd><kbd>↑</kbd><kbd>↓</kbd><kbd>→</kbd>","Right hand moves your body","Lean into corners with ← →. Lean back with ↓ to manual, forward with ↑ (plus brake) to stoppie. In the air the same keys whip and flip.")+t("<kbd>SPACE</kbd>","Hop","Hold to crouch, let go to pop — over logs, or off a lip for extra height.")+t("<kbd>SHIFT</kbd>","Pump","Hold it down the back of rollers and landings for free speed.")+t("<kbd>R</kbd>","Rewind","Crashed, or just want that jump again? R puts you back up the trail, rolling.")}
            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:18px;gap:12px">
              <span style="font-size:0.78rem;color:var(--text-dim)">Tips pop up as you ride. ${this.touchActive()?"A keyboard or gamepad works too.":"Gamepad and touch work too — see Controls."}</span>
              <button class="btn lime" data-action="intro-go">LET'S RIDE</button>
            </div>
          </div>
        </div>
      </div>
    `}buildReplaysModalHtml(){const t=this.engine.replays;return`
      <div class="panel-backdrop pointer-auto">
        <div class="panel-window" style="width:min(740px,95vw)">
          <div class="panel-header">
            <h2>REPLAYS</h2>
            <button class="btn" data-action="close-sub">BACK</button>
          </div>
          <div class="panel-body">${t.length===0?`<div style="text-align:center;padding:42px 16px;color:var(--text-dim)">
             <p style="font-size:1.05rem;margin-bottom:8px">No saved replays yet!</p>
             <p style="font-size:0.86rem">Finish any zone run (or click <strong>Save Replay</strong> in the Pause menu) to record and watch your lines from multiple camera angles.</p>
           </div>`:t.map(n=>`
            <div class="upgrade-row" style="margin-bottom:10px">
              <div>
                <div style="font-family:var(--font-display);font-weight:700;font-size:1.05rem">
                  ${n.zoneName} ${n.finished?'<span style="color:var(--accent-lime);font-size:0.75rem">FINISHED</span>':'<span style="color:var(--accent-sky);font-size:0.75rem">CLIP</span>'}
                </div>
                <div style="font-size:0.78rem;color:var(--text-dim)">
                  ${n.dateStr} · ${n.duration.toFixed(1)}s · Score ${n.score.toLocaleString()} · ${Mi(n.bikeId).name}
                </div>
              </div>
              <div style="display:flex;gap:8px">
                <button class="btn accent" data-watch-replay="${n.id}">WATCH</button>
                <button class="btn danger" data-delete-replay="${n.id}">DELETE</button>
              </div>
            </div>
          `).join("")}</div>
        </div>
      </div>
    `}buildControlsModalHtml(){return`
      <div class="panel-backdrop pointer-auto">
        <div class="panel-window">
          <div class="panel-header">
            <h2>CONTROLS GUIDE</h2>
            <button class="btn" data-action="close-sub">BACK</button>
          </div>
          <div class="panel-body">
            <div class="controls-grid">
              <div class="control-card">
                <h3>PC Keyboard</h3>
                <div class="bind-row"><span>Pedal / Accelerate</span><span class="bind-key">W</span></div>
                <div class="bind-row"><span>Brake (with ↑: stoppie)</span><span class="bind-key">S</span></div>
                <div class="bind-row"><span>Steer Handlebars Left / Right</span><span class="bind-key">A / D</span></div>
                <div class="bind-row"><span>Manual (Ground) / Backflip (Air)</span><span class="bind-key">↓ / K</span></div>
                <div class="bind-row"><span>Stoppie (Ground) / Frontflip (Air)</span><span class="bind-key">↑ / I</span></div>
                <div class="bind-row"><span>Sideways Lean (Carve / Air Whip)</span><span class="bind-key">← → / J L</span></div>
                <div class="bind-row"><span>Bunny Hop (Hold Preload, Release Pop)</span><span class="bind-key">SPACE</span></div>
                <div class="bind-row"><span>Pump Rollers / Crouch</span><span class="bind-key">SHIFT</span></div>
                <div class="bind-row"><span>Barspin (Mid-Air)</span><span class="bind-key">F</span></div>
                <div class="bind-row"><span>Tabletop (Hold Mid-Air)</span><span class="bind-key">G</span></div>
                <div class="bind-row"><span>Camera (helmet / chase / low)</span><span class="bind-key">C</span></div>
                <div class="bind-row"><span>Rewind / Restart run</span><span class="bind-key">R / BACKSPACE</span></div>
                <div class="bind-row"><span>Set / Warp Session Marker</span><span class="bind-key">T / Y</span></div>
              </div>

              <div class="control-card">
                <h3>External Gamepad / Controller</h3>
                <div class="bind-row"><span>Steer Handlebars</span><span class="bind-key">Left Stick</span></div>
                <div class="bind-row"><span>Pedal / Accelerate</span><span class="bind-key">RT / R2</span></div>
                <div class="bind-row"><span>Brake / Skid</span><span class="bind-key">LT / L2</span></div>
                <div class="bind-row"><span>Manual / Backflip</span><span class="bind-key">Right Stick Down</span></div>
                <div class="bind-row"><span>Stoppie / Frontflip</span><span class="bind-key">Right Stick Up</span></div>
                <div class="bind-row"><span>Sideways Lean / Air Whip</span><span class="bind-key">Right Stick Left/Right</span></div>
                <div class="bind-row"><span>Bunny Hop</span><span class="bind-key">A / Cross</span></div>
                <div class="bind-row"><span>Pump / Crouch</span><span class="bind-key">LB / L1</span></div>
                <div class="bind-row"><span>Barspin / Tabletop</span><span class="bind-key">X / B</span></div>
                <div class="bind-row"><span>Switch Camera / Checkpoint</span><span class="bind-key">Y / RB</span></div>
              </div>

              <div class="control-card">
                <h3>Mobile Touch &amp; Riding Tips</h3>
                <div class="bind-row"><span>Steer</span><span class="bind-key">Left stick ◄ ►</span></div>
                <div class="bind-row"><span>Manual / Stoppie / Flips</span><span class="bind-key">Left stick ▼ ▲</span></div>
                <div class="bind-row"><span>Pedal, Brake, Hop, Pump</span><span class="bind-key">Right-thumb buttons</span></div>
                <div class="bind-row"><span>Barspin / Tabletop</span><span class="bind-key">SPIN / TABLE</span></div>
                <div class="bind-row"><span>Tilt Steering</span><span class="bind-key">Toggle in Settings</span></div>
                <p style="font-size:0.81rem;color:#cbd5e1;line-height:1.5;margin-top:12px">
                  <strong>How it rides</strong><br/>
                  • <strong>Manual:</strong> hold <kbd>↓</kbd> to lift the front wheel, then feather it to stay in the green balance zone. <kbd>S</kbd> drops the wheel if you go too far.<br/>
                  • <strong>Stoppie:</strong> hold <kbd>↑</kbd> and squeeze <kbd>S</kbd>. The faster you are going, the longer it lasts.<br/>
                  • <strong>Corners:</strong> steer with <kbd>A</kbd>/<kbd>D</kbd> and lean <kbd>←</kbd>/<kbd>→</kbd> the same way for more grip. Berms hold far more speed than flat turns.<br/>
                  • <strong>Pump:</strong> hold <kbd>SHIFT</kbd> on the way down rollers and landings, let go on the way up.<br/>
                  • <strong>Jumps:</strong> hands off and the bike lands itself. <kbd>SPACE</kbd> on the lip adds height. Flips need big air — let go early.<br/>
                  • <strong>Rewind:</strong> <kbd>R</kbd> puts you back a few seconds up the trail, rolling.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    `}buildSettingsModalHtml(t){const e=this.engine.profile.settings;return`
      <div class="panel-backdrop pointer-auto">
        <div class="panel-window" style="width:min(640px,95vw)">
          <div class="panel-header">
            <h2>SETTINGS</h2>
            <button class="btn" data-action="${t?"close-pause-settings":"close-sub"}">DONE</button>
          </div>
          <div class="panel-body">
            <div class="setting-row">
              <div>
                <div class="setting-label">Camera Perspective</div>
                <div class="setting-sub">Helmet cam is the default; C cycles while riding</div>
              </div>
              <select id="set-camera" class="btn">
                <option value="first_person" ${e.cameraMode==="first_person"?"selected":""}>Helmet POV (1st Person)</option>
                <option value="chase" ${e.cameraMode==="chase"?"selected":""}>Trail Chase (3rd Person)</option>
                <option value="action" ${e.cameraMode==="action"?"selected":""}>Close Action Cam</option>
              </select>
            </div>

            <div class="setting-row">
              <div>
                <div class="setting-label">Steering Sensitivity (${e.steeringSensitivity.toFixed(2)}x)</div>
                <div class="setting-sub">Adjust steering responsiveness for keyboard, pad, or tilt</div>
              </div>
              <input id="set-sens" type="range" min="0.5" max="1.8" step="0.05" value="${e.steeringSensitivity}" />
            </div>

            <div class="setting-row">
              <div>
                <div class="setting-label">Tilt Steering (Mobile Landscape)</div>
                <div class="setting-sub">Hold phone sideways like a steering wheel; auto-calibrates each run</div>
              </div>
              <input id="set-tilt" type="checkbox" ${e.tiltSteering?"checked":""} style="width:20px;height:20px" />
            </div>

            <div class="setting-row">
              <div>
                <div class="setting-label">On-Screen Touch Controls</div>
                <div class="setting-sub">Show virtual steering joystick &amp; MTB touch buttons</div>
              </div>
              <select id="set-touch" class="btn">
                <option value="auto" ${e.touchControls==="auto"?"selected":""}>Auto (Touch Devices)</option>
                <option value="on" ${e.touchControls==="on"?"selected":""}>Always On</option>
                <option value="off" ${e.touchControls==="off"?"selected":""}>Off</option>
              </select>
            </div>

            <div class="setting-row">
              <div>
                <div class="setting-label">Field of View (${e.fov}°)</div>
                <div class="setting-sub">Wider FOV increases downhill speed sensation</div>
              </div>
              <input id="set-fov" type="range" min="65" max="95" step="1" value="${e.fov}" />
            </div>

            <div class="setting-row">
              <div>
                <div class="setting-label">Ghost Rider</div>
                <div class="setting-sub">Race a see-through replay of your best run on each trail</div>
              </div>
              <input id="set-ghost" type="checkbox" ${e.ghost?"checked":""} style="width:20px;height:20px" />
            </div>

            <div class="setting-row">
              <div>
                <div class="setting-label">Cinematic Effects</div>
                <div class="setting-sub">Bloom, colour grade and speed blur. Turn off if the game runs slowly</div>
              </div>
              <input id="set-postfx" type="checkbox" ${e.postFx?"checked":""} style="width:20px;height:20px" />
            </div>

            <div class="setting-row">
              <div>
                <div class="setting-label">Dynamic Shadows</div>
                <div class="setting-sub">Disable on lower-end devices for extra framerate</div>
              </div>
              <input id="set-shadows" type="checkbox" ${e.shadows?"checked":""} style="width:20px;height:20px" />
            </div>

            <div class="setting-row">
              <div>
                <div class="setting-label">Audio Volume (${Math.round(e.volume*100)}%)</div>
                <div class="setting-sub">Freehub buzz, tire surfaces, suspension &amp; effects</div>
              </div>
              <input id="set-vol" type="range" min="0" max="1" step="0.05" value="${e.volume}" />
            </div>

            <div class="setting-row">
              <div>
                <div class="setting-label">Speed Units</div>
                <div class="setting-sub">Display telemetry in km/h or mph</div>
              </div>
              <select id="set-units" class="btn">
                <option value="kmh" ${e.units==="kmh"?"selected":""}>KM/H</option>
                <option value="mph" ${e.units==="mph"?"selected":""}>MPH</option>
              </select>
            </div>

            <div class="setting-row">
              <div>
                <div class="setting-label">In-Ride Keybind Hints</div>
                <div class="setting-sub">Show compact control strip at bottom of screen</div>
              </div>
              <input id="set-hints" type="checkbox" ${e.showKeyHints?"checked":""} style="width:20px;height:20px" />
            </div>
          </div>
        </div>
      </div>
    `}bindMenuEvents(){var e;this.root.querySelectorAll("[data-action]").forEach(n=>{n.addEventListener("click",()=>{const i=n.dataset.action;i==="open-zones"?(this.menuSub="zones",this.render()):i==="open-garage"?this.engine.openGarage():i==="open-replays"?(this.menuSub="replays",this.render()):i==="open-controls"?(this.menuSub="controls",this.render()):i==="open-settings"?(this.menuSub="settings",this.render()):i==="close-sub"&&(this.menuSub="home",this.render())})}),this.root.querySelectorAll("[data-start-zone]").forEach(n=>{n.addEventListener("click",()=>{const i=n.dataset.startZone;if(!this.engine.profile.seenIntro){this.pendingZone=i,this.menuSub="intro",this.render();return}this.engine.startZone(i)})});const t=this.root.querySelector("#quick-tilt-toggle");t&&t.addEventListener("change",()=>{this.engine.profile.settings.tiltSteering=t.checked,this.engine.applySettings()}),this.root.querySelectorAll("[data-watch-replay]").forEach(n=>{n.addEventListener("click",()=>{const i=n.dataset.watchReplay,r=this.engine.replays.find(a=>a.id===i);r&&this.engine.startReplay(r)})}),this.root.querySelectorAll("[data-delete-replay]").forEach(n=>{n.addEventListener("click",()=>{const i=n.dataset.deleteReplay;this.engine.removeReplay(i),this.render()})}),(e=this.root.querySelector('[data-action="intro-go"]'))==null||e.addEventListener("click",()=>{this.engine.profile.seenIntro=!0,Vn(this.engine.profile),this.engine.startZone(this.pendingZone??"honey_run")}),this.bindSettingsControls()}bindSettingsControls(){const t=this.engine.profile.settings,e=this.root.querySelector("#set-camera"),n=this.root.querySelector("#set-sens"),i=this.root.querySelector("#set-tilt"),r=this.root.querySelector("#set-touch"),a=this.root.querySelector("#set-fov"),o=this.root.querySelector("#set-shadows"),l=this.root.querySelector("#set-vol"),c=this.root.querySelector("#set-units"),h=this.root.querySelector("#set-hints");e&&e.addEventListener("change",()=>{t.cameraMode=e.value,this.engine.applySettings()}),n&&n.addEventListener("input",()=>{t.steeringSensitivity=parseFloat(n.value),this.engine.applySettings()}),i&&i.addEventListener("change",()=>{t.tiltSteering=i.checked,this.engine.applySettings()}),r&&r.addEventListener("change",()=>{t.touchControls=r.value,this.engine.applySettings()}),a&&a.addEventListener("input",()=>{t.fov=parseInt(a.value,10),this.engine.applySettings()});const d=this.root.querySelector("#set-ghost");d&&d.addEventListener("change",()=>{t.ghost=d.checked,this.engine.applySettings()});const u=this.root.querySelector("#set-postfx");u&&u.addEventListener("change",()=>{t.postFx=u.checked,this.engine.applySettings()}),o&&o.addEventListener("change",()=>{t.shadows=o.checked,this.engine.applySettings()}),l&&l.addEventListener("input",()=>{t.volume=parseFloat(l.value),this.engine.applySettings()}),c&&c.addEventListener("change",()=>{t.units=c.value,this.engine.applySettings()}),h&&h.addEventListener("change",()=>{t.showKeyHints=h.checked,this.engine.applySettings()})}renderGarage(){const t=this.engine.profile,e=Mi(t.selectedBikeId),n=Cs(t,e.id),i=Yh(e,n),r=rr(t,e.id);let a="";if(this.garageTab==="bikes")a=ns.map(o=>{const l=t.unlockedBikes.includes(o.id),c=t.selectedBikeId===o.id;return`
          <div class="bike-item ${c?"selected":""}" data-select-bike="${o.id}">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <div>
                <div style="font-family:var(--font-display);font-weight:700;font-size:1.05rem">${o.name}</div>
                <div style="font-size:0.74rem;color:var(--accent)">${o.category}</div>
              </div>
              ${l?c?'<span style="color:var(--accent-lime);font-weight:700;font-size:0.76rem">EQUIPPED</span>':'<span style="color:#cbd5e1;font-size:0.76rem">OWNED</span>':`<button class="btn accent" style="padding:6px 10px;font-size:0.76rem" data-buy-bike="${o.id}" ${t.mudCoins<o.cost?"disabled":""}>BUY ${o.cost}</button>`}
            </div>
            <p style="font-size:0.78rem;color:#cbd5e1;line-height:1.4">${o.description}</p>
          </div>
        `}).join("");else if(this.garageTab==="upgrades")a=[{key:"fork",name:"Suspension Fork",desc:"More pop, air agility & gold Kashima stanchions at Lv.3"},{key:"shock",name:"Rear Shock",desc:"Smoother drop landings & higher stability"},{key:"tires",name:"Knobby Mud Tires",desc:"Extra mud grip, faster pedaling & top speed"},{key:"brakes",name:"4-Piston Disc Brakes",desc:"Sharper corner entry braking & control"}].map(l=>{const c=n[l.key],h=$c[c+1];return`
              <div class="upgrade-row">
                <div>
                  <div style="font-weight:700;font-size:0.9rem">${l.name} <span style="color:var(--accent-lime)">Lv.${c}/3</span></div>
                  <div style="font-size:0.74rem;color:var(--text-dim)">${l.desc}</div>
                </div>
                ${c>=3?'<span style="color:var(--accent-gold);font-family:var(--font-display);font-weight:700;font-size:0.8rem">MAXED</span>':`<button class="btn accent" style="padding:7px 11px;font-size:0.78rem" data-upgrade-part="${l.key}" ${t.mudCoins<h?"disabled":""}>${h} CR</button>`}
              </div>
            `}).join("")+`
          <div style="margin-top:8px;padding:12px;background:var(--bg-card);border-radius:10px;border:1px solid var(--border)">
            <div style="font-family:var(--font-display);font-size:0.82rem;color:var(--accent);margin-bottom:8px">CURRENT BIKE SPECS</div>
            ${this.statBarHtml("TOP SPEED",Math.min(100,Math.round(i.maxSpeed/31*100)))}
            ${this.statBarHtml("BUNNY POP",Math.min(100,Math.round(i.hopPower/10*100)))}
            ${this.statBarHtml("MUD GRIP",Math.min(100,Math.round(i.grip/1.75*100)))}
            ${this.statBarHtml("STABILITY",Math.min(100,Math.round(i.stability/1.8*100)))}
            ${this.statBarHtml("AGILITY",Math.min(100,Math.round(i.agility/1.6*100)))}
          </div>
        `;else{const o=["solid","stripes","splatter","camo","racing"];a=`
        <div>
          <div style="font-size:0.78rem;color:var(--text-dim);margin-bottom:8px">CUSTOM PAINT &amp; HARDWARE</div>
          <div class="swatch-grid">
            <label class="color-field"><span>Frame Paint</span><input type="color" id="liv-primary" value="${r.primaryColor}" /></label>
            <label class="color-field"><span>Graphics / Grips</span><input type="color" id="liv-accent" value="${r.accentColor}" /></label>
            <label class="color-field"><span>Fork Lowers</span><input type="color" id="liv-fork" value="${r.forkColor}" /></label>
            <label class="color-field"><span>Alloy Rims</span><input type="color" id="liv-rim" value="${r.rimColor}" /></label>
          </div>
        </div>
        <div>
          <div style="font-size:0.78rem;color:var(--text-dim);margin-bottom:8px">FRAME GRAPHIC PATTERN</div>
          <div class="pattern-pills">
            ${o.map(l=>`<button class="pill-btn ${r.pattern===l?"active":""}" data-pattern="${l}">${l}</button>`).join("")}
          </div>
        </div>
        <div>
          <div style="font-size:0.78rem;color:var(--text-dim);margin-bottom:8px">FACTORY LIVERY PRESETS</div>
          <div class="pattern-pills">
            ${Yc.map((l,c)=>`<button class="pill-btn" data-preset="${c}">${l.name}</button>`).join("")}
          </div>
        </div>
      `}this.root.innerHTML=`
      <div class="garage-shell">
        <div class="garage-left-hint">
          <div class="garage-badge">
            <button class="btn" data-garage-back>← MENU</button>
            <div>
              <div style="font-family:var(--font-display);font-weight:700;font-size:1.15rem">MY GARAGE</div>
              <div style="font-size:0.76rem;color:var(--text-dim)">Drag anywhere to orbit bike 360°</div>
            </div>
          </div>
          <div class="coin-pill pointer-auto">
            <span class="coin-dot"></span>
            <span>${t.mudCoins.toLocaleString()} CREDITS</span>
          </div>
        </div>

        <aside class="garage-sidebar">
          <div class="garage-tabs">
            <button class="garage-tab ${this.garageTab==="bikes"?"active":""}" data-gtab="bikes">BIKES</button>
            <button class="garage-tab ${this.garageTab==="upgrades"?"active":""}" data-gtab="upgrades">UPGRADES</button>
            <button class="garage-tab ${this.garageTab==="livery"?"active":""}" data-gtab="livery">LIVERY</button>
          </div>
          <div class="garage-content">${a}</div>
          <div style="padding:12px 16px;border-top:1px solid var(--border);display:flex;justify-content:space-between;align-items:center">
            <div style="font-size:0.78rem;color:var(--text-dim)">Selected: <strong style="color:#fff">${e.name}</strong></div>
            <button class="btn lime" data-garage-ride>RIDE NOW</button>
          </div>
        </aside>
      </div>
    `,this.bindGarageEvents()}statBarHtml(t,e){return`
      <div class="stat-row" style="margin-bottom:5px">
        <span style="color:var(--text-dim)">${t}</span>
        <div class="progress-track"><div class="progress-fill" style="width:${e}%"></div></div>
        <span style="text-align:right;font-weight:700">${e}</span>
      </div>
    `}bindGarageEvents(){var o,l;const t=this.engine.profile;(o=this.root.querySelector("[data-garage-back]"))==null||o.addEventListener("click",()=>{this.engine.openMenu()}),(l=this.root.querySelector("[data-garage-ride]"))==null||l.addEventListener("click",()=>{this.engine.openMenu(),this.menuSub="zones",this.render()}),this.root.querySelectorAll("[data-gtab]").forEach(c=>{c.addEventListener("click",()=>{this.garageTab=c.dataset.gtab,this.renderGarage()})}),this.root.querySelectorAll("[data-select-bike]").forEach(c=>{c.addEventListener("click",h=>{if(h.target.closest("[data-buy-bike]"))return;const d=c.dataset.selectBike;t.unlockedBikes.includes(d)&&(t.selectedBikeId=d,Vn(t),this.engine.refreshBikeAppearance(),this.renderGarage())})}),this.root.querySelectorAll("[data-buy-bike]").forEach(c=>{c.addEventListener("click",()=>{const h=c.dataset.buyBike,d=Mi(h);t.mudCoins>=d.cost&&!t.unlockedBikes.includes(h)&&(t.mudCoins-=d.cost,t.unlockedBikes.push(h),t.selectedBikeId=h,Vn(t),this.engine.sound.playChallengeComplete(),this.engine.refreshBikeAppearance(),this.renderGarage())})}),this.root.querySelectorAll("[data-upgrade-part]").forEach(c=>{c.addEventListener("click",()=>{const h=c.dataset.upgradePart,d=Cs(t,t.selectedBikeId),u=$c[d[h]+1];u&&t.mudCoins>=u&&(t.mudCoins-=u,d[h]+=1,t.upgrades[t.selectedBikeId]={...d},Vn(t),this.engine.sound.playCheckpoint(),this.engine.refreshBikeAppearance(),this.renderGarage())})});const e=c=>{const h=rr(t,t.selectedBikeId);t.liveries[t.selectedBikeId]={...h,...c},Vn(t),this.engine.refreshBikeAppearance()},n=this.root.querySelector("#liv-primary"),i=this.root.querySelector("#liv-accent"),r=this.root.querySelector("#liv-fork"),a=this.root.querySelector("#liv-rim");n==null||n.addEventListener("input",()=>e({primaryColor:n.value})),i==null||i.addEventListener("input",()=>e({accentColor:i.value})),r==null||r.addEventListener("input",()=>e({forkColor:r.value})),a==null||a.addEventListener("input",()=>e({rimColor:a.value})),this.root.querySelectorAll("[data-pattern]").forEach(c=>{c.addEventListener("click",()=>{e({pattern:c.dataset.pattern}),this.renderGarage()})}),this.root.querySelectorAll("[data-preset]").forEach(c=>{c.addEventListener("click",()=>{const h=parseInt(c.dataset.preset,10),d=Yc[h];d&&(t.liveries[t.selectedBikeId]={...d.livery},Vn(t),this.engine.refreshBikeAppearance(),this.renderGarage())})})}renderRidingShell(){var g,v,m,p;const t=bi(this.engine.currentZoneId),e=this.engine.profile.settings,n=this.engine.world,i=this.touchActive();this.touchHud=i;let r="";this.finishModalData?r=this.buildFinishModalHtml():this.engine.paused&&(r=this.showPauseSettings?this.buildSettingsModalHtml(!0):this.buildPauseModalHtml());const a=n?n.checkpoints[n.checkpoints.length-1].s:1,o=n?n.checkpoints.filter(_=>!_.isFinish).map(_=>`<i class="h2-tick" style="left:${(_.s/a*100).toFixed(1)}%"></i>`).join(""):"",l=this.engine.profile.bestTimes[this.engine.currentZoneId],c=this.engine.getMedalFor(this.engine.currentZoneId,l),h=c==="gold"?null:c==="silver"?"gold":c==="bronze"?"silver":"bronze",d=(h?`<span class="h2-medal ${h}"></span>${h.toUpperCase()} ${Hi(t.medals[h])}`:'<span class="h2-medal gold"></span>GOLD')+(l!==void 0?`<span class="h2-sep">·</span>BEST ${Hi(l)}`:""),u=()=>e.cameraMode==="first_person"?"HELMET":e.cameraMode==="chase"?"CHASE":"LOW";this.root.innerHTML=`
      <div class="h2-root${i?" touch-on":""}">
        <div class="h2-top">
          <div class="h2-left pointer-auto" id="h2-tasks-toggle">
            <div class="h2-zone" style="--zone:${t.accent}">
              <span>${t.name}</span>
              <span class="h2-count" id="h2-taskcount"></span>
            </div>
            ${t.cargoTagCount>0?'<div class="h2-bells">COWBELLS <strong id="h2-bells"></strong></div>':""}
            <div id="h2-tasks" style="display:${this.challengesExpanded?"block":"none"}"></div>
          </div>

          <div class="h2-center">
            <div class="h2-timer"><span id="h2-time">0:00.00</span><span class="h2-delta" id="h2-delta"></span></div>
            <div class="h2-progress">
              <div class="h2-progress-fill" id="h2-prog"></div>
              ${o}
              <div class="h2-progress-dot" id="h2-dot"></div>
            </div>
            <div class="h2-target">${d}</div>
            <div class="h2-feed" id="h2-feed"></div>
          </div>

          <div class="h2-right pointer-auto">
            <button class="h2-btn" id="h2-cam" title="Switch camera (C)">${u()}</button>
            <button class="h2-btn" id="h2-rewind" title="Rewind (R)">↺</button>
            <button class="h2-btn" id="h2-pause" title="Pause (Esc)">❚❚</button>
          </div>
        </div>

        <div class="h2-banner" id="h2-banner"></div>

        <div class="h2-bottom">
          <div class="h2-score">
            <div class="h2-score-num" id="h2-score">0</div>
            <div class="h2-lbl">SCORE</div>
            <div class="h2-combo" id="h2-combo"></div>
          </div>

          <div class="h2-mid">
            <div class="h2-balance" id="h2-balance">
              <div class="h2-balance-lbl" id="h2-ballbl"></div>
              <div class="h2-balance-track"><div class="h2-balance-needle" id="h2-needle"></div></div>
            </div>
            <div class="h2-hint" id="h2-hint"></div>
          </div>

          <div class="h2-speed">
            <div class="h2-hop" id="h2-hop"><i id="h2-hopfill"></i></div>
            <div class="h2-speed-num" id="h2-kmh">0</div>
            <div class="h2-lbl" id="h2-unit">${e.units==="mph"?"MPH":"KM/H"}</div>
            <div class="h2-surface" id="h2-surface"></div>
          </div>
        </div>
      </div>
      ${i&&!this.engine.paused&&!this.finishModalData?this.buildTouchControlsHtml():""}
      ${r}
    `;const f=_=>this.root.querySelector(_)??void 0;this.hudRefs={timer:f("#h2-time"),delta:f("#h2-delta"),prog:f("#h2-prog"),dot:f("#h2-dot"),score:f("#h2-score"),combo:f("#h2-combo"),tags:f("#h2-bells"),taskCount:f("#h2-taskcount"),speedNum:f("#h2-kmh"),surface:f("#h2-surface"),balance:f("#h2-balance"),balanceLbl:f("#h2-ballbl"),needle:f("#h2-needle"),hop:f("#h2-hop"),hopFill:f("#h2-hopfill"),feed:f("#h2-feed"),tasks:f("#h2-tasks"),banner:f("#h2-banner"),hint:f("#h2-hint"),camBtn:f("#h2-cam")},this.hudCache={},(g=this.root.querySelector("#h2-cam"))==null||g.addEventListener("click",_=>{_.stopPropagation(),this.engine.cycleCamera(),this.hudRefs.camBtn&&(this.hudRefs.camBtn.textContent=u())}),(v=this.root.querySelector("#h2-rewind"))==null||v.addEventListener("click",()=>this.engine.respawnAtCheckpoint()),(m=this.root.querySelector("#h2-pause"))==null||m.addEventListener("click",()=>this.engine.togglePause(!0)),(p=this.root.querySelector("#h2-tasks-toggle"))==null||p.addEventListener("click",()=>{this.challengesExpanded=!this.challengesExpanded,this.hudRefs.tasks&&(this.hudRefs.tasks.style.display=this.challengesExpanded?"block":"none")}),i&&!this.engine.paused&&!this.finishModalData&&this.bindTouchControls(),this.bindPauseAndFinishEvents()}setText(t,e,n){!e||this.hudCache[t]===n||(this.hudCache[t]=n,e.textContent=n)}setHtml(t,e,n){!e||this.hudCache[t]===n||(this.hudCache[t]=n,e.innerHTML=n)}patchRidingHud(){const t=this.engine,e=t.physics.state,n=t.runStats,i=t.profile.settings,r=bi(t.currentZoneId),a=this.hudRefs;this.setText("time",a.timer,Hi(n.elapsedTime)),a.timer&&a.timer.classList.toggle("idle",!t.runStarted);let o="",l="";t.splitDelta&&(t.splitDelta.value===null?o=t.splitDelta.label:(o=`${t.splitDelta.value<=0?"−":"+"}${Math.abs(t.splitDelta.value).toFixed(2)}`,l=t.splitDelta.value<=0?"ahead":"behind")),this.setText("delta",a.delta,o),a.delta&&this.hudCache.deltaCls!==l&&(this.hudCache.deltaCls=l,a.delta.className=`h2-delta ${l}`);const c=t.world;if(c&&a.prog&&a.dot){const v=c.checkpoints[c.checkpoints.length-1].s,m=Math.max(0,Math.min(1,(e.trailS>=0?e.trailS:0)/v));e.trailS>=0&&(a.prog.style.width=`${(m*100).toFixed(1)}%`,a.dot.style.left=`${(m*100).toFixed(1)}%`)}this.setText("score",a.score,Math.round(n.score).toLocaleString()),this.setText("combo",a.combo,n.comboCount>0&&n.comboScore>0?`${n.comboTricks.slice(-3).join(" + ")}  ${n.comboScore} ×${n.comboCount}`:"");const h=t.profile.completedChallenges,d=r.challenges.filter(v=>h[v.id]).length;if(this.setText("taskCount",a.taskCount,`${d}/${r.challenges.length}`),a.tags&&c){const v=c.cargoTags.filter(m=>t.profile.collectedTags[m.id]).length;this.setText("tags",a.tags,`${v}/${c.cargoTags.length}`)}if(this.challengesExpanded){const v=r.challenges.filter(m=>!h[m.id]).slice(0,3);this.setHtml("tasks",a.tasks,v.length?v.map(m=>`<div class="h2-task"><b>${m.title}</b><span>${this.touchHud?this.touchTask(m.description):m.description}</span></div>`).join(""):'<div class="h2-task done"><b>All tasks complete</b><span>Chase the gold medal time.</span></div>')}const u=Math.abs(e.speed)*3.6;if(this.setText("kmh",a.speedNum,String(Math.round(i.units==="mph"?u*.621371:u))),this.setText("surface",a.surface,e.crashed?"":e.grounded?e.onTrail?e.surface.toUpperCase():"OFF TRAIL":"AIR"),a.hop&&a.hopFill){const v=e.hopCharge>.04&&e.grounded;this.hudCache.hopShow!==String(v)&&(this.hudCache.hopShow=String(v),a.hop.classList.toggle("on",v)),v&&(a.hopFill.style.height=`${Math.round(e.hopCharge*100)}%`)}if(a.balance&&a.needle){const v=e.pivotMode==="rear"&&e.grounded&&e.balance>.12,m=e.pivotMode==="front"&&e.grounded&&e.balance<-.12,p=(v||m)&&!e.crashed;if(this.hudCache.balShow!==String(p)&&(this.hudCache.balShow=String(p),a.balance.classList.toggle("on",p)),p){const _=v?Math.min(1,e.balance/2.5):Math.min(1,-e.balance/2.3);a.needle.style.left=`${(_*100).toFixed(1)}%`;const M=_>.72;this.hudCache.balDanger!==String(M)&&(this.hudCache.balDanger=String(M),a.balance.classList.toggle("danger",M)),this.setText("balLbl",a.balanceLbl,v?`MANUAL ${e.manualTime.toFixed(1)}s`:`STOPPIE ${e.stoppieTime.toFixed(1)}s`)}}if(a.feed){let v="";for(const m of t.trickPopups)v+=`<div class="h2-pop" style="--c:${m.color};opacity:${Math.min(1,m.timeLeft*2).toFixed(2)}">${m.text}${m.points>0?`<b>+${m.points}</b>`:""}</div>`;for(const m of t.toasts)v+=`<div class="h2-toast" style="--c:${m.accent}"><b>${m.title}</b><span>${m.subtitle}</span></div>`;this.setHtml("feed",a.feed,v)}let f="",g="";e.crashed?(f=`${e.crashReason}<small>${this.touchHud?"Tap ↺ to rewind":"R to rewind"}</small>`,g="crash"):t.wrongWay&&(f="WRONG WAY",g="crash"),this.setHtml("banner",a.banner,f),a.banner&&this.hudCache.bannerCls!==g?(this.hudCache.bannerCls=g,a.banner.className=`h2-banner ${g} ${f?"on":""}`):a.banner&&a.banner.classList.toggle("on",!!f),this.setHtml("hint",a.hint,i.showKeyHints?this.touchHud?this.touchHint(t.hint):t.hint:"")}buildPauseModalHtml(){return`
      <div class="panel-backdrop pointer-auto">
        <div class="panel-window" style="width:min(420px,92vw)">
          <div class="panel-header">
            <h2>PAUSED</h2>
            <button class="btn lime" data-pause-act="resume">RESUME</button>
          </div>
          <div class="panel-body" style="display:flex;flex-direction:column;gap:10px">
            <button class="btn accent" data-pause-act="restart">RESTART RUN</button>
            <button class="btn" data-pause-act="checkpoint">REWIND A FEW SECONDS</button>
            <button class="btn" data-pause-act="camera">SWITCH CAMERA</button>
            <button class="btn" data-pause-act="save-replay">SAVE REPLAY CLIP</button>
            <button class="btn" data-pause-act="settings">SETTINGS</button>
            <button class="btn danger" data-pause-act="menu">EXIT TO MENU</button>
          </div>
        </div>
      </div>
    `}buildFinishModalHtml(){const t=this.finishModalData,e=t.stats,n=bi(e.zoneId),i=n.challenges.filter(h=>this.engine.profile.completedChallenges[h.id]).length,r=Yi.findIndex(h=>h.id===e.zoneId),a=Yi[(r+1)%Yi.length],o=this.engine.getMedalFor(e.zoneId,e.finishTime),l=o?`${o.toUpperCase()} MEDAL`:"FINISHED",c=h=>`<div class="fin-target ${e.finishTime<=n.medals[h]?"hit":""}"><span class="h2-medal ${h}"></span>${Hi(n.medals[h])}</div>`;return`
      <div class="panel-backdrop pointer-auto">
        <div class="panel-window fin" style="width:min(600px,94vw)">
          <div class="fin-head" style="--zone:${n.accent}">
            <div class="fin-medal ${o??"none"}"></div>
            <div>
              <div class="fin-zone">${n.name}</div>
              <div class="fin-time">${Hi(e.finishTime)}</div>
              <div class="fin-sub">${l}${t.newRecord?" · NEW PERSONAL BEST":""}</div>
            </div>
            <div class="coin-pill" style="margin-left:auto"><span class="coin-dot"></span> +${t.coinsEarned}</div>
          </div>
          <div class="panel-body">
            <div class="fin-targets">${c("gold")}${c("silver")}${c("bronze")}</div>
            <div class="fin-grid">
              <div><span>Score</span><strong>${Math.round(e.score).toLocaleString()}</strong></div>
              <div><span>Top speed</span><strong>${Math.round(e.maxSpeedKmh)} km/h</strong></div>
              <div><span>Biggest air</span><strong>${e.maxAirHeight.toFixed(1)} m</strong></div>
              <div><span>Longest air</span><strong>${e.maxAirTime.toFixed(2)} s</strong></div>
              <div><span>Clean landings</span><strong>${e.cleanLandings}</strong></div>
              <div><span>Crashes</span><strong>${e.crashes}</strong></div>
              <div><span>Longest manual</span><strong>${e.maxManualTime.toFixed(1)} s</strong></div>
              <div><span>Tasks</span><strong>${i}/${n.challenges.length}</strong></div>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:flex-end;margin-top:16px">
              ${this.engine.replays[0]?'<button class="btn" data-finish-act="watch-replay">WATCH REPLAY</button>':""}
              <button class="btn" data-finish-act="menu">MENU</button>
              <button class="btn accent" data-finish-act="next" data-next-zone="${a.id}">NEXT: ${a.name}</button>
              <button class="btn lime" data-finish-act="retry">RIDE AGAIN</button>
            </div>
          </div>
        </div>
      </div>
    `}bindPauseAndFinishEvents(){var t;this.root.querySelectorAll("[data-pause-act]").forEach(e=>{e.addEventListener("click",()=>{const n=e.dataset.pauseAct;n==="resume"&&this.engine.togglePause(!1),n==="restart"&&this.engine.restartRun(),n==="checkpoint"&&(this.engine.togglePause(!1),this.engine.respawnAtCheckpoint()),n==="camera"&&(this.engine.cycleCamera(),this.render()),n==="save-replay"&&(this.engine.saveCurrentRunReplay(),this.engine.togglePause(!1)),n==="settings"&&(this.showPauseSettings=!0,this.render()),n==="menu"&&this.engine.openMenu()})}),(t=this.root.querySelector('[data-action="close-pause-settings"]'))==null||t.addEventListener("click",()=>{this.showPauseSettings=!1,this.render()}),this.bindSettingsControls(),this.root.querySelectorAll("[data-finish-act]").forEach(e=>{e.addEventListener("click",()=>{const n=e.dataset.finishAct;if(n==="retry"&&this.engine.restartRun(),n==="menu"&&this.engine.openMenu(),n==="watch-replay"&&this.engine.replays[0]&&this.engine.startReplay(this.engine.replays[0]),n==="next"){const i=e.dataset.nextZone;this.engine.startZone(i)}})})}touchActive(){const t=this.engine.profile.settings.touchControls;return t==="on"?!0:t==="off"?!1:("ontouchstart"in window||navigator.maxTouchPoints>0)&&window.matchMedia("(pointer: coarse)").matches}touchHint(t){if(!t)return t;const e=n=>`<kbd>${n}</kbd>`;return t.replace("steer with <kbd>A</kbd><kbd>D</kbd> and lean <kbd>←</kbd><kbd>→</kbd> into it for more grip","steer into it early and let the bank hold you").replace(/<kbd>←<\/kbd><kbd>→<\/kbd>/g,e("STICK ◄ ►")).replace(/<kbd>↓<\/kbd><kbd>↑<\/kbd>/g,e("STICK ▲ ▼")).replace(/<kbd>A<\/kbd><kbd>D<\/kbd>/g,e("STICK")).replace(/<kbd>↓<\/kbd>/g,e("STICK ▼")).replace(/<kbd>↑<\/kbd>/g,e("STICK ▲")).replace(/<kbd>W<\/kbd>/g,e("PEDAL")).replace(/<kbd>S<\/kbd>/g,e("BRAKE")).replace(/<kbd>SPACE<\/kbd>/g,e("HOP")).replace(/<kbd>SHIFT<\/kbd>/g,e("PUMP")).replace(/<kbd>F<\/kbd>/g,e("SPIN")).replace(/<kbd>G<\/kbd>/g,e("TABLE")).replace(/<kbd>R<\/kbd>/g,e("↺"))}touchTask(t){return t.replace("Hold ↓ to lean back","Pull the stick down").replace("feather ↓","feather the stick").replace("Hold ↑ and brake (S)","Push the stick up and hold BRAKE").replace("hold Space","hold HOP").replace("hold Shift","hold PUMP").replace("hold G","hold TABLE").replace("hold ↓ in the air","stick down in the air").replace("hold ↑ in the air","stick up in the air")}buildTouchControlsHtml(){return`
      <div class="touch-layer">
        <div class="touch-joystick-zone" id="touch-joy">
          <span class="touch-joy-lbl up">STOPPIE</span>
          <span class="touch-joy-lbl down">MANUAL</span>
          <div class="touch-joystick-knob" id="touch-joy-knob"></div>
        </div>
        <div class="touch-actions-pad" id="touch-pad">
          <div class="touch-btn small" data-tbtn="barspin">SPIN</div>
          <div class="touch-btn small" data-tbtn="tabletop">TABLE</div>
          <div class="touch-btn" data-tbtn="hop">HOP</div>
          <div class="touch-btn" data-tbtn="pump">PUMP</div>
          <div class="touch-btn" data-tbtn="brake">BRAKE</div>
          <div class="touch-btn pedal" data-tbtn="pedal">PEDAL</div>
        </div>
      </div>
    `}bindTouchControls(){const t=this.root.querySelector("#touch-joy"),e=this.root.querySelector("#touch-joy-knob"),n=this.engine.input.touch;if(n.steer=n.pitch=n.lean=n.throttle=n.brake=0,n.hopHeld=n.pumpHeld=n.tabletopHeld=!1,t&&e){let d=null;const u=.45,f=(v,m)=>{const p=t.getBoundingClientRect(),_=p.left+p.width*.5,M=p.top+p.height*.5,x=p.width*.36;let P=v-_,w=m-M;const A=Math.hypot(P,w);A>x&&(P=P/A*x,w=w/A*x),e.style.transform=`translate(${P}px, ${w}px)`;const R=P/x,y=w/x;n.steer=-R,n.lean=-R*.4;const b=Math.abs(y);n.pitch=b>u?Math.sign(y)*Math.min(1,(b-u)/(.9-u)):0,t.classList.toggle("pitch-back",n.pitch>0),t.classList.toggle("pitch-fwd",n.pitch<0)};t.addEventListener("pointerdown",v=>{v.preventDefault(),d=v.pointerId,t.setPointerCapture(v.pointerId),f(v.clientX,v.clientY)}),t.addEventListener("pointermove",v=>{d===v.pointerId&&f(v.clientX,v.clientY)});const g=v=>{d===v.pointerId&&(d=null,e.style.transform="translate(0,0)",n.steer=0,n.lean=0,n.pitch=0,t.classList.remove("pitch-back","pitch-fwd"))};t.addEventListener("pointerup",g),t.addEventListener("pointercancel",g),t.addEventListener("contextmenu",v=>v.preventDefault())}const i=this.root.querySelector("#touch-pad");if(!i)return;const r=Array.from(i.querySelectorAll("[data-tbtn]")),a=new Map,o=(d,u)=>{let f=null,g=26;for(const v of r){const m=v.getBoundingClientRect(),p=Math.max(m.left-d,0,d-m.right),_=Math.max(m.top-u,0,u-m.bottom),M=Math.hypot(p,_);M<g&&(g=M,f=v.dataset.tbtn??null)}return f},l=()=>{const d=new Set(a.values());for(const u of r)u.classList.toggle("active",d.has(u.dataset.tbtn??""));n.throttle=d.has("pedal")?1:0,n.brake=d.has("brake")?1:0,n.hopHeld=d.has("hop"),n.pumpHeld=d.has("pump"),n.tabletopHeld=d.has("tabletop")},c=d=>{const u=o(d.clientX,d.clientY),f=a.get(d.pointerId);u!==f&&(u?a.set(d.pointerId,u):a.delete(d.pointerId),u==="barspin"&&(n.barspinQueued=!0),l())};i.addEventListener("pointerdown",d=>{d.preventDefault(),i.setPointerCapture(d.pointerId),c(d)}),i.addEventListener("pointermove",d=>{i.hasPointerCapture(d.pointerId)&&c(d)});const h=d=>{a.delete(d.pointerId),l()};i.addEventListener("pointerup",h),i.addEventListener("pointercancel",h),i.addEventListener("contextmenu",d=>d.preventDefault())}renderReplayViewer(){var r,a,o;const t=this.engine.activeReplay;if(!t){this.engine.openMenu();return}const e=t.frames.length>0?t.frames[t.frames.length-1].t:1,n=[{id:"chase",label:"CHASE"},{id:"orbit",label:"ORBIT"},{id:"helmet",label:"HELMET POV"},{id:"trackside",label:"TRACKSIDE"}],i=[.25,.5,1,2];this.root.innerHTML=`
      <div class="hud-root">
        <div class="hud-top">
          <div class="hud-card pointer-auto">
            <div class="hud-zone-label">REPLAY VIEWER</div>
            <div style="font-family:var(--font-display);font-weight:700;font-size:1.15rem">${t.zoneName} · ${Mi(t.bikeId).name}</div>
          </div>
          <button class="btn danger pointer-auto" id="rep-exit">EXIT REPLAY</button>
        </div>
      </div>

      <div class="replay-bar pointer-auto">
        <div class="replay-row">
          <input id="rep-scrub" type="range" min="0" max="${e}" step="0.05" value="${this.engine.replayTime}" style="flex:1" />
          <span id="rep-time" style="font-family:var(--font-display);min-width:95px;text-align:right">0.0s / ${e.toFixed(1)}s</span>
        </div>
        <div class="replay-row">
          <div style="display:flex;gap:6px">
            <button class="btn accent" id="rep-play">${this.engine.replayPlaying?"PAUSE":"PLAY"}</button>
            ${i.map(l=>`<button class="pill-btn ${this.engine.replaySpeed===l?"active":""}" data-rep-spd="${l}">${l}x</button>`).join("")}
          </div>
          <div style="display:flex;gap:6px">
            ${n.map(l=>`<button class="pill-btn ${this.engine.replayCam===l.id?"active":""}" data-rep-cam="${l.id}">${l.label}</button>`).join("")}
          </div>
        </div>
      </div>
    `,this.replayRefs={timeLabel:this.root.querySelector("#rep-time")??void 0,scrubber:this.root.querySelector("#rep-scrub")??void 0,playBtn:this.root.querySelector("#rep-play")??void 0},(r=this.root.querySelector("#rep-exit"))==null||r.addEventListener("click",()=>{this.engine.openMenu(),this.menuSub="replays",this.render()}),(a=this.replayRefs.playBtn)==null||a.addEventListener("click",()=>{this.engine.replayPlaying=!this.engine.replayPlaying,this.replayRefs.playBtn&&(this.replayRefs.playBtn.textContent=this.engine.replayPlaying?"PAUSE":"PLAY")}),(o=this.replayRefs.scrubber)==null||o.addEventListener("input",()=>{this.replayRefs.scrubber&&(this.engine.replayTime=parseFloat(this.replayRefs.scrubber.value))}),this.root.querySelectorAll("[data-rep-spd]").forEach(l=>{l.addEventListener("click",()=>{this.engine.replaySpeed=parseFloat(l.dataset.repSpd),this.renderReplayViewer()})}),this.root.querySelectorAll("[data-rep-cam]").forEach(l=>{l.addEventListener("click",()=>{this.engine.setReplayCam(l.dataset.repCam),this.renderReplayViewer()})})}patchReplayHud(){const t=this.engine.activeReplay;if(!t||t.frames.length===0)return;const e=t.frames[t.frames.length-1].t;this.replayRefs.scrubber&&(this.replayRefs.scrubber.value=String(this.engine.replayTime)),this.replayRefs.timeLabel&&(this.replayRefs.timeLabel.textContent=`${this.engine.replayTime.toFixed(1)}s / ${e.toFixed(1)}s`)}}const r_=document.getElementById("game-canvas"),a_=document.getElementById("visor-mud-layer"),o_=document.getElementById("ui-layer");let ke=null;const sd=new i_(r_,a_,{onHudUpdate:()=>ke==null?void 0:ke.updateHud(),onModeChange:s=>ke==null?void 0:ke.onModeChange(s),onRunFinished:(s,t,e)=>ke==null?void 0:ke.onRunFinished(s,t,e),onPauseChange:s=>ke==null?void 0:ke.onPauseChange(s),onProfileChange:()=>ke==null?void 0:ke.onDataChanged(),onReplaysChange:()=>ke==null?void 0:ke.onDataChanged(),onLoading:s=>ke==null?void 0:ke.showLoading(s)});ke=new s_(o_,sd);window.loamline=sd;
