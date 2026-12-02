var hu=Object.defineProperty;var du=(s,t,e)=>t in s?hu(s,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):s[t]=e;var R=(s,t,e)=>du(s,typeof t!="symbol"?t+"":t,e);(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))n(i);new MutationObserver(i=>{for(const r of i)if(r.type==="childList")for(const a of r.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&n(a)}).observe(document,{childList:!0,subtree:!0});function e(i){const r={};return i.integrity&&(r.integrity=i.integrity),i.referrerPolicy&&(r.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?r.credentials="include":i.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function n(i){if(i.ep)return;i.ep=!0;const r=e(i);fetch(i.href,r)}})();/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Wl="174",uu=0,gc=1,fu=2,ed=1,nd=2,vi=3,Gi=0,vn=1,Sn=2,Si=0,qs=1,Fa=2,vc=3,bc=4,pu=5,as=100,mu=101,gu=102,vu=103,bu=104,xu=200,yu=201,_u=202,Mu=203,Ko=204,jo=205,Su=206,wu=207,Tu=208,Au=209,Eu=210,Cu=211,Ru=212,Pu=213,Lu=214,Jo=0,Qo=1,tl=2,Zs=3,el=4,nl=5,il=6,sl=7,id=0,ku=1,Du=2,Hi=0,sd=1,rd=2,ad=3,Xl=4,od=5,ld=6,cd=7,hd=300,Ks=301,js=302,rl=303,al=304,Za=306,ol=1e3,hs=1001,ll=1002,Pn=1003,Iu=1004,Fr=1005,ri=1006,no=1007,ds=1008,Ti=1009,dd=1010,ud=1011,Ar=1012,ql=1013,us=1014,ai=1015,oi=1016,$l=1017,Yl=1018,Js=1020,fd=35902,pd=1021,md=1022,ti=1023,gd=1024,vd=1025,$s=1026,Qs=1027,Zl=1028,Kl=1029,bd=1030,jl=1031,Jl=1033,Pa=33776,La=33777,ka=33778,Da=33779,cl=35840,hl=35841,dl=35842,ul=35843,fl=36196,pl=37492,ml=37496,gl=37808,vl=37809,bl=37810,xl=37811,yl=37812,_l=37813,Ml=37814,Sl=37815,wl=37816,Tl=37817,Al=37818,El=37819,Cl=37820,Rl=37821,Ia=36492,Pl=36494,Ll=36495,xd=36283,kl=36284,Dl=36285,Il=36286,Uu=3200,Fu=3201,yd=0,Nu=1,zi="",zn="srgb",tr="srgb-linear",Na="linear",_e="srgb",_s=7680,xc=519,zu=512,Bu=513,Ou=514,_d=515,Hu=516,Vu=517,Gu=518,Wu=519,yc=35044,_c="300 es",_i=2e3,za=2001;class sr{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){const n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){const n=this._listeners;if(n===void 0)return;const i=n[t];if(i!==void 0){const r=i.indexOf(e);r!==-1&&i.splice(r,1)}}dispatchEvent(t){const e=this._listeners;if(e===void 0)return;const n=e[t.type];if(n!==void 0){t.target=this;const i=n.slice(0);for(let r=0,a=i.length;r<a;r++)i[r].call(this,t);t.target=null}}}const ln=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let Mc=1234567;const xr=Math.PI/180,er=180/Math.PI;function ms(){const s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(ln[s&255]+ln[s>>8&255]+ln[s>>16&255]+ln[s>>24&255]+"-"+ln[t&255]+ln[t>>8&255]+"-"+ln[t>>16&15|64]+ln[t>>24&255]+"-"+ln[e&63|128]+ln[e>>8&255]+"-"+ln[e>>16&255]+ln[e>>24&255]+ln[n&255]+ln[n>>8&255]+ln[n>>16&255]+ln[n>>24&255]).toLowerCase()}function he(s,t,e){return Math.max(t,Math.min(e,s))}function Ql(s,t){return(s%t+t)%t}function Xu(s,t,e,n,i){return n+(s-t)*(i-n)/(e-t)}function qu(s,t,e){return s!==t?(e-s)/(t-s):0}function yr(s,t,e){return(1-e)*s+e*t}function $u(s,t,e,n){return yr(s,t,1-Math.exp(-e*n))}function Yu(s,t=1){return t-Math.abs(Ql(s,t*2)-t)}function Zu(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*(3-2*s))}function Ku(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*s*(s*(s*6-15)+10))}function ju(s,t){return s+Math.floor(Math.random()*(t-s+1))}function Ju(s,t){return s+Math.random()*(t-s)}function Qu(s){return s*(.5-Math.random())}function t0(s){s!==void 0&&(Mc=s);let t=Mc+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function e0(s){return s*xr}function n0(s){return s*er}function i0(s){return(s&s-1)===0&&s!==0}function s0(s){return Math.pow(2,Math.ceil(Math.log(s)/Math.LN2))}function r0(s){return Math.pow(2,Math.floor(Math.log(s)/Math.LN2))}function a0(s,t,e,n,i){const r=Math.cos,a=Math.sin,o=r(e/2),l=a(e/2),c=r((t+n)/2),d=a((t+n)/2),f=r((t-n)/2),h=a((t-n)/2),u=r((n-t)/2),m=a((n-t)/2);switch(i){case"XYX":s.set(o*d,l*f,l*h,o*c);break;case"YZY":s.set(l*h,o*d,l*f,o*c);break;case"ZXZ":s.set(l*f,l*h,o*d,o*c);break;case"XZX":s.set(o*d,l*m,l*u,o*c);break;case"YXY":s.set(l*u,o*d,l*m,o*c);break;case"ZYZ":s.set(l*m,l*u,o*d,o*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function Os(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return s/4294967295;case Uint16Array:return s/65535;case Uint8Array:return s/255;case Int32Array:return Math.max(s/2147483647,-1);case Int16Array:return Math.max(s/32767,-1);case Int8Array:return Math.max(s/127,-1);default:throw new Error("Invalid component type.")}}function mn(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return Math.round(s*4294967295);case Uint16Array:return Math.round(s*65535);case Uint8Array:return Math.round(s*255);case Int32Array:return Math.round(s*2147483647);case Int16Array:return Math.round(s*32767);case Int8Array:return Math.round(s*127);default:throw new Error("Invalid component type.")}}const Ni={DEG2RAD:xr,RAD2DEG:er,generateUUID:ms,clamp:he,euclideanModulo:Ql,mapLinear:Xu,inverseLerp:qu,lerp:yr,damp:$u,pingpong:Yu,smoothstep:Zu,smootherstep:Ku,randInt:ju,randFloat:Ju,randFloatSpread:Qu,seededRandom:t0,degToRad:e0,radToDeg:n0,isPowerOfTwo:i0,ceilPowerOfTwo:s0,floorPowerOfTwo:r0,setQuaternionFromProperEuler:a0,normalize:mn,denormalize:Os};class Pt{constructor(t=0,e=0){Pt.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=he(this.x,t.x,e.x),this.y=he(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=he(this.x,t,e),this.y=he(this.y,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(he(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(he(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const n=Math.cos(e),i=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*i+t.x,this.y=r*i+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class ae{constructor(t,e,n,i,r,a,o,l,c){ae.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,l,c)}set(t,e,n,i,r,a,o,l,c){const d=this.elements;return d[0]=t,d[1]=i,d[2]=o,d[3]=e,d[4]=r,d[5]=l,d[6]=n,d[7]=a,d[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],d=n[4],f=n[7],h=n[2],u=n[5],m=n[8],v=i[0],p=i[3],g=i[6],b=i[1],x=i[4],y=i[7],C=i[2],w=i[5],S=i[8];return r[0]=a*v+o*b+l*C,r[3]=a*p+o*x+l*w,r[6]=a*g+o*y+l*S,r[1]=c*v+d*b+f*C,r[4]=c*p+d*x+f*w,r[7]=c*g+d*y+f*S,r[2]=h*v+u*b+m*C,r[5]=h*p+u*x+m*w,r[8]=h*g+u*y+m*S,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],d=t[8];return e*a*d-e*o*c-n*r*d+n*o*l+i*r*c-i*a*l}invert(){const t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],d=t[8],f=d*a-o*c,h=o*l-d*r,u=c*r-a*l,m=e*f+n*h+i*u;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);const v=1/m;return t[0]=f*v,t[1]=(i*c-d*n)*v,t[2]=(o*n-i*a)*v,t[3]=h*v,t[4]=(d*e-i*l)*v,t[5]=(i*r-o*e)*v,t[6]=u*v,t[7]=(n*l-c*e)*v,t[8]=(a*e-n*r)*v,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,r,a,o){const l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+t,-i*c,i*l,-i*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(io.makeScale(t,e)),this}rotate(t){return this.premultiply(io.makeRotation(-t)),this}translate(t,e){return this.premultiply(io.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const io=new ae;function Md(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}function Ba(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function o0(){const s=Ba("canvas");return s.style.display="block",s}const Sc={};function is(s){s in Sc||(Sc[s]=!0,console.warn(s))}function l0(s,t,e){return new Promise(function(n,i){function r(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:i();break;case s.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}function c0(s){const t=s.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function h0(s){const t=s.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}const wc=new ae().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Tc=new ae().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function d0(){const s={enabled:!0,workingColorSpace:tr,spaces:{},convert:function(i,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===_e&&(i.r=wi(i.r),i.g=wi(i.g),i.b=wi(i.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(i.applyMatrix3(this.spaces[r].toXYZ),i.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===_e&&(i.r=Ys(i.r),i.g=Ys(i.g),i.b=Ys(i.b))),i},fromWorkingColorSpace:function(i,r){return this.convert(i,this.workingColorSpace,r)},toWorkingColorSpace:function(i,r){return this.convert(i,r,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===zi?Na:this.spaces[i].transfer},getLuminanceCoefficients:function(i,r=this.workingColorSpace){return i.fromArray(this.spaces[r].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,r,a){return i.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return s.define({[tr]:{primaries:t,whitePoint:n,transfer:Na,toXYZ:wc,fromXYZ:Tc,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:zn},outputColorSpaceConfig:{drawingBufferColorSpace:zn}},[zn]:{primaries:t,whitePoint:n,transfer:_e,toXYZ:wc,fromXYZ:Tc,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:zn}}}),s}const pe=d0();function wi(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function Ys(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}let Ms;class u0{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{Ms===void 0&&(Ms=Ba("canvas")),Ms.width=t.width,Ms.height=t.height;const n=Ms.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=Ms}return e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=Ba("canvas");e.width=t.width,e.height=t.height;const n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);const i=n.getImageData(0,0,t.width,t.height),r=i.data;for(let a=0;a<r.length;a++)r[a]=wi(r[a]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){const e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(wi(e[n]/255)*255):e[n]=wi(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let f0=0;class tc{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:f0++}),this.uuid=ms(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let a=0,o=i.length;a<o;a++)i[a].isDataTexture?r.push(so(i[a].image)):r.push(so(i[a]))}else r=so(i);n.url=r}return e||(t.images[this.uuid]=n),n}}function so(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?u0.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let p0=0;class bn extends sr{constructor(t=bn.DEFAULT_IMAGE,e=bn.DEFAULT_MAPPING,n=hs,i=hs,r=ri,a=ds,o=ti,l=Ti,c=bn.DEFAULT_ANISOTROPY,d=zi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:p0++}),this.uuid=ms(),this.name="",this.source=new tc(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Pt(0,0),this.repeat=new Pt(1,1),this.center=new Pt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new ae,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=d,this.userData={},this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==hd)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case ol:t.x=t.x-Math.floor(t.x);break;case hs:t.x=t.x<0?0:1;break;case ll:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case ol:t.y=t.y-Math.floor(t.y);break;case hs:t.y=t.y<0?0:1;break;case ll:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}bn.DEFAULT_IMAGE=null;bn.DEFAULT_MAPPING=hd;bn.DEFAULT_ANISOTROPY=1;class Oe{constructor(t=0,e=0,n=0,i=1){Oe.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,n=this.y,i=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*i+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*i+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*i+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*i+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,i,r;const l=t.elements,c=l[0],d=l[4],f=l[8],h=l[1],u=l[5],m=l[9],v=l[2],p=l[6],g=l[10];if(Math.abs(d-h)<.01&&Math.abs(f-v)<.01&&Math.abs(m-p)<.01){if(Math.abs(d+h)<.1&&Math.abs(f+v)<.1&&Math.abs(m+p)<.1&&Math.abs(c+u+g-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const x=(c+1)/2,y=(u+1)/2,C=(g+1)/2,w=(d+h)/4,S=(f+v)/4,A=(m+p)/4;return x>y&&x>C?x<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(x),i=w/n,r=S/n):y>C?y<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(y),n=w/i,r=A/i):C<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(C),n=S/r,i=A/r),this.set(n,i,r,e),this}let b=Math.sqrt((p-m)*(p-m)+(f-v)*(f-v)+(h-d)*(h-d));return Math.abs(b)<.001&&(b=1),this.x=(p-m)/b,this.y=(f-v)/b,this.z=(h-d)/b,this.w=Math.acos((c+u+g-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=he(this.x,t.x,e.x),this.y=he(this.y,t.y,e.y),this.z=he(this.z,t.z,e.z),this.w=he(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=he(this.x,t,e),this.y=he(this.y,t,e),this.z=he(this.z,t,e),this.w=he(this.w,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(he(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class m0 extends sr{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new Oe(0,0,t,e),this.scissorTest=!1,this.viewport=new Oe(0,0,t,e);const i={width:t,height:e,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:ri,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);const r=new bn(i,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];const a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let i=0,r=this.textures.length;i<r;i++)this.textures[i].image.width=t,this.textures[i].image.height=e,this.textures[i].image.depth=n;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;const i=Object.assign({},t.textures[e].image);this.textures[e].source=new tc(i)}return this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class On extends m0{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}}class Sd extends bn{constructor(t=null,e=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=Pn,this.minFilter=Pn,this.wrapR=hs,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class g0 extends bn{constructor(t=null,e=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=Pn,this.minFilter=Pn,this.wrapR=hs,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Le{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,r,a,o){let l=n[i+0],c=n[i+1],d=n[i+2],f=n[i+3];const h=r[a+0],u=r[a+1],m=r[a+2],v=r[a+3];if(o===0){t[e+0]=l,t[e+1]=c,t[e+2]=d,t[e+3]=f;return}if(o===1){t[e+0]=h,t[e+1]=u,t[e+2]=m,t[e+3]=v;return}if(f!==v||l!==h||c!==u||d!==m){let p=1-o;const g=l*h+c*u+d*m+f*v,b=g>=0?1:-1,x=1-g*g;if(x>Number.EPSILON){const C=Math.sqrt(x),w=Math.atan2(C,g*b);p=Math.sin(p*w)/C,o=Math.sin(o*w)/C}const y=o*b;if(l=l*p+h*y,c=c*p+u*y,d=d*p+m*y,f=f*p+v*y,p===1-o){const C=1/Math.sqrt(l*l+c*c+d*d+f*f);l*=C,c*=C,d*=C,f*=C}}t[e]=l,t[e+1]=c,t[e+2]=d,t[e+3]=f}static multiplyQuaternionsFlat(t,e,n,i,r,a){const o=n[i],l=n[i+1],c=n[i+2],d=n[i+3],f=r[a],h=r[a+1],u=r[a+2],m=r[a+3];return t[e]=o*m+d*f+l*u-c*h,t[e+1]=l*m+d*h+c*f-o*u,t[e+2]=c*m+d*u+o*h-l*f,t[e+3]=d*m-o*f-l*h-c*u,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const n=t._x,i=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(n/2),d=o(i/2),f=o(r/2),h=l(n/2),u=l(i/2),m=l(r/2);switch(a){case"XYZ":this._x=h*d*f+c*u*m,this._y=c*u*f-h*d*m,this._z=c*d*m+h*u*f,this._w=c*d*f-h*u*m;break;case"YXZ":this._x=h*d*f+c*u*m,this._y=c*u*f-h*d*m,this._z=c*d*m-h*u*f,this._w=c*d*f+h*u*m;break;case"ZXY":this._x=h*d*f-c*u*m,this._y=c*u*f+h*d*m,this._z=c*d*m+h*u*f,this._w=c*d*f-h*u*m;break;case"ZYX":this._x=h*d*f-c*u*m,this._y=c*u*f+h*d*m,this._z=c*d*m-h*u*f,this._w=c*d*f+h*u*m;break;case"YZX":this._x=h*d*f+c*u*m,this._y=c*u*f+h*d*m,this._z=c*d*m-h*u*f,this._w=c*d*f-h*u*m;break;case"XZY":this._x=h*d*f-c*u*m,this._y=c*u*f-h*d*m,this._z=c*d*m+h*u*f,this._w=c*d*f+h*u*m;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,n=e[0],i=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],d=e[6],f=e[10],h=n+o+f;if(h>0){const u=.5/Math.sqrt(h+1);this._w=.25/u,this._x=(d-l)*u,this._y=(r-c)*u,this._z=(a-i)*u}else if(n>o&&n>f){const u=2*Math.sqrt(1+n-o-f);this._w=(d-l)/u,this._x=.25*u,this._y=(i+a)/u,this._z=(r+c)/u}else if(o>f){const u=2*Math.sqrt(1+o-n-f);this._w=(r-c)/u,this._x=(i+a)/u,this._y=.25*u,this._z=(l+d)/u}else{const u=2*Math.sqrt(1+f-n-o);this._w=(a-i)/u,this._x=(r+c)/u,this._y=(l+d)/u,this._z=.25*u}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(he(this.dot(t),-1,1)))}rotateTowards(t,e){const n=this.angleTo(t);if(n===0)return this;const i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const n=t._x,i=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,d=e._w;return this._x=n*d+a*o+i*c-r*l,this._y=i*d+a*l+r*o-n*c,this._z=r*d+a*c+n*l-i*o,this._w=a*d-n*o-i*l-r*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const n=this._x,i=this._y,r=this._z,a=this._w;let o=a*t._w+n*t._x+i*t._y+r*t._z;if(o<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,o=-o):this.copy(t),o>=1)return this._w=a,this._x=n,this._y=i,this._z=r,this;const l=1-o*o;if(l<=Number.EPSILON){const u=1-e;return this._w=u*a+e*this._w,this._x=u*n+e*this._x,this._y=u*i+e*this._y,this._z=u*r+e*this._z,this.normalize(),this}const c=Math.sqrt(l),d=Math.atan2(c,o),f=Math.sin((1-e)*d)/c,h=Math.sin(e*d)/c;return this._w=a*f+this._w*h,this._x=n*f+this._x*h,this._y=i*f+this._y*h,this._z=r*f+this._z*h,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class D{constructor(t=0,e=0,n=0){D.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Ac.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Ac.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*i,this.y=r[1]*e+r[4]*n+r[7]*i,this.z=r[2]*e+r[5]*n+r[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,n=this.y,i=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*i+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*i+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*i+r[14])*a,this}applyQuaternion(t){const e=this.x,n=this.y,i=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*i-o*n),d=2*(o*e-r*i),f=2*(r*n-a*e);return this.x=e+l*c+a*f-o*d,this.y=n+l*d+o*c-r*f,this.z=i+l*f+r*d-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*i,this.y=r[1]*e+r[5]*n+r[9]*i,this.z=r[2]*e+r[6]*n+r[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=he(this.x,t.x,e.x),this.y=he(this.y,t.y,e.y),this.z=he(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=he(this.x,t,e),this.y=he(this.y,t,e),this.z=he(this.z,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(he(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const n=t.x,i=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=i*l-r*o,this.y=r*a-n*l,this.z=n*o-i*a,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return ro.copy(this).projectOnVector(t),this.sub(ro)}reflect(t){return this.sub(ro.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(he(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){const i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const ro=new D,Ac=new Le;class gs{constructor(t=new D(1/0,1/0,1/0),e=new D(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Wn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Wn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const n=Wn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const n=t.geometry;if(n!==void 0){const r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,Wn):Wn.fromBufferAttribute(r,a),Wn.applyMatrix4(t.matrixWorld),this.expandByPoint(Wn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Nr.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Nr.copy(n.boundingBox)),Nr.applyMatrix4(t.matrixWorld),this.union(Nr)}const i=t.children;for(let r=0,a=i.length;r<a;r++)this.expandByObject(i[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Wn),Wn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(hr),zr.subVectors(this.max,hr),Ss.subVectors(t.a,hr),ws.subVectors(t.b,hr),Ts.subVectors(t.c,hr),Ei.subVectors(ws,Ss),Ci.subVectors(Ts,ws),qi.subVectors(Ss,Ts);let e=[0,-Ei.z,Ei.y,0,-Ci.z,Ci.y,0,-qi.z,qi.y,Ei.z,0,-Ei.x,Ci.z,0,-Ci.x,qi.z,0,-qi.x,-Ei.y,Ei.x,0,-Ci.y,Ci.x,0,-qi.y,qi.x,0];return!ao(e,Ss,ws,Ts,zr)||(e=[1,0,0,0,1,0,0,0,1],!ao(e,Ss,ws,Ts,zr))?!1:(Br.crossVectors(Ei,Ci),e=[Br.x,Br.y,Br.z],ao(e,Ss,ws,Ts,zr))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Wn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Wn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(hi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),hi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),hi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),hi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),hi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),hi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),hi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),hi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(hi),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const hi=[new D,new D,new D,new D,new D,new D,new D,new D],Wn=new D,Nr=new gs,Ss=new D,ws=new D,Ts=new D,Ei=new D,Ci=new D,qi=new D,hr=new D,zr=new D,Br=new D,$i=new D;function ao(s,t,e,n,i){for(let r=0,a=s.length-3;r<=a;r+=3){$i.fromArray(s,r);const o=i.x*Math.abs($i.x)+i.y*Math.abs($i.y)+i.z*Math.abs($i.z),l=t.dot($i),c=e.dot($i),d=n.dot($i);if(Math.max(-Math.max(l,c,d),Math.min(l,c,d))>o)return!1}return!0}const v0=new gs,dr=new D,oo=new D;class rr{constructor(t=new D,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const n=this.center;e!==void 0?n.copy(e):v0.setFromPoints(t).getCenter(n);let i=0;for(let r=0,a=t.length;r<a;r++)i=Math.max(i,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;dr.subVectors(t,this.center);const e=dr.lengthSq();if(e>this.radius*this.radius){const n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector(dr,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(oo.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(dr.copy(t.center).add(oo)),this.expandByPoint(dr.copy(t.center).sub(oo))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}}const di=new D,lo=new D,Or=new D,Ri=new D,co=new D,Hr=new D,ho=new D;class wd{constructor(t=new D,e=new D(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,di)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=di.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(di.copy(this.origin).addScaledVector(this.direction,e),di.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){lo.copy(t).add(e).multiplyScalar(.5),Or.copy(e).sub(t).normalize(),Ri.copy(this.origin).sub(lo);const r=t.distanceTo(e)*.5,a=-this.direction.dot(Or),o=Ri.dot(this.direction),l=-Ri.dot(Or),c=Ri.lengthSq(),d=Math.abs(1-a*a);let f,h,u,m;if(d>0)if(f=a*l-o,h=a*o-l,m=r*d,f>=0)if(h>=-m)if(h<=m){const v=1/d;f*=v,h*=v,u=f*(f+a*h+2*o)+h*(a*f+h+2*l)+c}else h=r,f=Math.max(0,-(a*h+o)),u=-f*f+h*(h+2*l)+c;else h=-r,f=Math.max(0,-(a*h+o)),u=-f*f+h*(h+2*l)+c;else h<=-m?(f=Math.max(0,-(-a*r+o)),h=f>0?-r:Math.min(Math.max(-r,-l),r),u=-f*f+h*(h+2*l)+c):h<=m?(f=0,h=Math.min(Math.max(-r,-l),r),u=h*(h+2*l)+c):(f=Math.max(0,-(a*r+o)),h=f>0?r:Math.min(Math.max(-r,-l),r),u=-f*f+h*(h+2*l)+c);else h=a>0?-r:r,f=Math.max(0,-(a*h+o)),u=-f*f+h*(h+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,f),i&&i.copy(lo).addScaledVector(Or,h),u}intersectSphere(t,e){di.subVectors(t.center,this.origin);const n=di.dot(this.direction),i=di.dot(di)-n*n,r=t.radius*t.radius;if(i>r)return null;const a=Math.sqrt(r-i),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){const n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,r,a,o,l;const c=1/this.direction.x,d=1/this.direction.y,f=1/this.direction.z,h=this.origin;return c>=0?(n=(t.min.x-h.x)*c,i=(t.max.x-h.x)*c):(n=(t.max.x-h.x)*c,i=(t.min.x-h.x)*c),d>=0?(r=(t.min.y-h.y)*d,a=(t.max.y-h.y)*d):(r=(t.max.y-h.y)*d,a=(t.min.y-h.y)*d),n>a||r>i||((r>n||isNaN(n))&&(n=r),(a<i||isNaN(i))&&(i=a),f>=0?(o=(t.min.z-h.z)*f,l=(t.max.z-h.z)*f):(o=(t.max.z-h.z)*f,l=(t.min.z-h.z)*f),n>l||o>i)||((o>n||n!==n)&&(n=o),(l<i||i!==i)&&(i=l),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,di)!==null}intersectTriangle(t,e,n,i,r){co.subVectors(e,t),Hr.subVectors(n,t),ho.crossVectors(co,Hr);let a=this.direction.dot(ho),o;if(a>0){if(i)return null;o=1}else if(a<0)o=-1,a=-a;else return null;Ri.subVectors(this.origin,t);const l=o*this.direction.dot(Hr.crossVectors(Ri,Hr));if(l<0)return null;const c=o*this.direction.dot(co.cross(Ri));if(c<0||l+c>a)return null;const d=-o*Ri.dot(ho);return d<0?null:this.at(d/a,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class se{constructor(t,e,n,i,r,a,o,l,c,d,f,h,u,m,v,p){se.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,l,c,d,f,h,u,m,v,p)}set(t,e,n,i,r,a,o,l,c,d,f,h,u,m,v,p){const g=this.elements;return g[0]=t,g[4]=e,g[8]=n,g[12]=i,g[1]=r,g[5]=a,g[9]=o,g[13]=l,g[2]=c,g[6]=d,g[10]=f,g[14]=h,g[3]=u,g[7]=m,g[11]=v,g[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new se().fromArray(this.elements)}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){const e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,n=t.elements,i=1/As.setFromMatrixColumn(t,0).length(),r=1/As.setFromMatrixColumn(t,1).length(),a=1/As.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,n=t.x,i=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(i),c=Math.sin(i),d=Math.cos(r),f=Math.sin(r);if(t.order==="XYZ"){const h=a*d,u=a*f,m=o*d,v=o*f;e[0]=l*d,e[4]=-l*f,e[8]=c,e[1]=u+m*c,e[5]=h-v*c,e[9]=-o*l,e[2]=v-h*c,e[6]=m+u*c,e[10]=a*l}else if(t.order==="YXZ"){const h=l*d,u=l*f,m=c*d,v=c*f;e[0]=h+v*o,e[4]=m*o-u,e[8]=a*c,e[1]=a*f,e[5]=a*d,e[9]=-o,e[2]=u*o-m,e[6]=v+h*o,e[10]=a*l}else if(t.order==="ZXY"){const h=l*d,u=l*f,m=c*d,v=c*f;e[0]=h-v*o,e[4]=-a*f,e[8]=m+u*o,e[1]=u+m*o,e[5]=a*d,e[9]=v-h*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){const h=a*d,u=a*f,m=o*d,v=o*f;e[0]=l*d,e[4]=m*c-u,e[8]=h*c+v,e[1]=l*f,e[5]=v*c+h,e[9]=u*c-m,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){const h=a*l,u=a*c,m=o*l,v=o*c;e[0]=l*d,e[4]=v-h*f,e[8]=m*f+u,e[1]=f,e[5]=a*d,e[9]=-o*d,e[2]=-c*d,e[6]=u*f+m,e[10]=h-v*f}else if(t.order==="XZY"){const h=a*l,u=a*c,m=o*l,v=o*c;e[0]=l*d,e[4]=-f,e[8]=c*d,e[1]=h*f+v,e[5]=a*d,e[9]=u*f-m,e[2]=m*f-u,e[6]=o*d,e[10]=v*f+h}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(b0,t,x0)}lookAt(t,e,n){const i=this.elements;return An.subVectors(t,e),An.lengthSq()===0&&(An.z=1),An.normalize(),Pi.crossVectors(n,An),Pi.lengthSq()===0&&(Math.abs(n.z)===1?An.x+=1e-4:An.z+=1e-4,An.normalize(),Pi.crossVectors(n,An)),Pi.normalize(),Vr.crossVectors(An,Pi),i[0]=Pi.x,i[4]=Vr.x,i[8]=An.x,i[1]=Pi.y,i[5]=Vr.y,i[9]=An.y,i[2]=Pi.z,i[6]=Vr.z,i[10]=An.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],d=n[1],f=n[5],h=n[9],u=n[13],m=n[2],v=n[6],p=n[10],g=n[14],b=n[3],x=n[7],y=n[11],C=n[15],w=i[0],S=i[4],A=i[8],_=i[12],M=i[1],T=i[5],F=i[9],B=i[13],V=i[2],O=i[6],z=i[10],H=i[14],N=i[3],Q=i[7],X=i[11],et=i[15];return r[0]=a*w+o*M+l*V+c*N,r[4]=a*S+o*T+l*O+c*Q,r[8]=a*A+o*F+l*z+c*X,r[12]=a*_+o*B+l*H+c*et,r[1]=d*w+f*M+h*V+u*N,r[5]=d*S+f*T+h*O+u*Q,r[9]=d*A+f*F+h*z+u*X,r[13]=d*_+f*B+h*H+u*et,r[2]=m*w+v*M+p*V+g*N,r[6]=m*S+v*T+p*O+g*Q,r[10]=m*A+v*F+p*z+g*X,r[14]=m*_+v*B+p*H+g*et,r[3]=b*w+x*M+y*V+C*N,r[7]=b*S+x*T+y*O+C*Q,r[11]=b*A+x*F+y*z+C*X,r[15]=b*_+x*B+y*H+C*et,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[4],i=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],d=t[2],f=t[6],h=t[10],u=t[14],m=t[3],v=t[7],p=t[11],g=t[15];return m*(+r*l*f-i*c*f-r*o*h+n*c*h+i*o*u-n*l*u)+v*(+e*l*u-e*c*h+r*a*h-i*a*u+i*c*d-r*l*d)+p*(+e*c*f-e*o*u-r*a*f+n*a*u+r*o*d-n*c*d)+g*(-i*o*d-e*l*f+e*o*h+i*a*f-n*a*h+n*l*d)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){const i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){const t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],d=t[8],f=t[9],h=t[10],u=t[11],m=t[12],v=t[13],p=t[14],g=t[15],b=f*p*c-v*h*c+v*l*u-o*p*u-f*l*g+o*h*g,x=m*h*c-d*p*c-m*l*u+a*p*u+d*l*g-a*h*g,y=d*v*c-m*f*c+m*o*u-a*v*u-d*o*g+a*f*g,C=m*f*l-d*v*l-m*o*h+a*v*h+d*o*p-a*f*p,w=e*b+n*x+i*y+r*C;if(w===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const S=1/w;return t[0]=b*S,t[1]=(v*h*r-f*p*r-v*i*u+n*p*u+f*i*g-n*h*g)*S,t[2]=(o*p*r-v*l*r+v*i*c-n*p*c-o*i*g+n*l*g)*S,t[3]=(f*l*r-o*h*r-f*i*c+n*h*c+o*i*u-n*l*u)*S,t[4]=x*S,t[5]=(d*p*r-m*h*r+m*i*u-e*p*u-d*i*g+e*h*g)*S,t[6]=(m*l*r-a*p*r-m*i*c+e*p*c+a*i*g-e*l*g)*S,t[7]=(a*h*r-d*l*r+d*i*c-e*h*c-a*i*u+e*l*u)*S,t[8]=y*S,t[9]=(m*f*r-d*v*r-m*n*u+e*v*u+d*n*g-e*f*g)*S,t[10]=(a*v*r-m*o*r+m*n*c-e*v*c-a*n*g+e*o*g)*S,t[11]=(d*o*r-a*f*r-d*n*c+e*f*c+a*n*u-e*o*u)*S,t[12]=C*S,t[13]=(d*v*i-m*f*i+m*n*h-e*v*h-d*n*p+e*f*p)*S,t[14]=(m*o*i-a*v*i-m*n*l+e*v*l+a*n*p-e*o*p)*S,t[15]=(a*f*i-d*o*i+d*n*l-e*f*l-a*n*h+e*o*h)*S,this}scale(t){const e=this.elements,n=t.x,i=t.y,r=t.z;return e[0]*=n,e[4]*=i,e[8]*=r,e[1]*=n,e[5]*=i,e[9]*=r,e[2]*=n,e[6]*=i,e[10]*=r,e[3]*=n,e[7]*=i,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const n=Math.cos(e),i=Math.sin(e),r=1-n,a=t.x,o=t.y,l=t.z,c=r*a,d=r*o;return this.set(c*a+n,c*o-i*l,c*l+i*o,0,c*o+i*l,d*o+n,d*l-i*a,0,c*l-i*o,d*l+i*a,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,r,a){return this.set(1,n,r,0,t,1,a,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){const i=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,d=a+a,f=o+o,h=r*c,u=r*d,m=r*f,v=a*d,p=a*f,g=o*f,b=l*c,x=l*d,y=l*f,C=n.x,w=n.y,S=n.z;return i[0]=(1-(v+g))*C,i[1]=(u+y)*C,i[2]=(m-x)*C,i[3]=0,i[4]=(u-y)*w,i[5]=(1-(h+g))*w,i[6]=(p+b)*w,i[7]=0,i[8]=(m+x)*S,i[9]=(p-b)*S,i[10]=(1-(h+v))*S,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){const i=this.elements;let r=As.set(i[0],i[1],i[2]).length();const a=As.set(i[4],i[5],i[6]).length(),o=As.set(i[8],i[9],i[10]).length();this.determinant()<0&&(r=-r),t.x=i[12],t.y=i[13],t.z=i[14],Xn.copy(this);const c=1/r,d=1/a,f=1/o;return Xn.elements[0]*=c,Xn.elements[1]*=c,Xn.elements[2]*=c,Xn.elements[4]*=d,Xn.elements[5]*=d,Xn.elements[6]*=d,Xn.elements[8]*=f,Xn.elements[9]*=f,Xn.elements[10]*=f,e.setFromRotationMatrix(Xn),n.x=r,n.y=a,n.z=o,this}makePerspective(t,e,n,i,r,a,o=_i){const l=this.elements,c=2*r/(e-t),d=2*r/(n-i),f=(e+t)/(e-t),h=(n+i)/(n-i);let u,m;if(o===_i)u=-(a+r)/(a-r),m=-2*a*r/(a-r);else if(o===za)u=-a/(a-r),m=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=f,l[12]=0,l[1]=0,l[5]=d,l[9]=h,l[13]=0,l[2]=0,l[6]=0,l[10]=u,l[14]=m,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,i,r,a,o=_i){const l=this.elements,c=1/(e-t),d=1/(n-i),f=1/(a-r),h=(e+t)*c,u=(n+i)*d;let m,v;if(o===_i)m=(a+r)*f,v=-2*f;else if(o===za)m=r*f,v=-1*f;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-h,l[1]=0,l[5]=2*d,l[9]=0,l[13]=-u,l[2]=0,l[6]=0,l[10]=v,l[14]=-m,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){const e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}}const As=new D,Xn=new se,b0=new D(0,0,0),x0=new D(1,1,1),Pi=new D,Vr=new D,An=new D,Ec=new se,Cc=new Le;class tn{constructor(t=0,e=0,n=0,i=tn.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){const i=t.elements,r=i[0],a=i[4],o=i[8],l=i[1],c=i[5],d=i[9],f=i[2],h=i[6],u=i[10];switch(e){case"XYZ":this._y=Math.asin(he(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-d,u),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(h,c),this._z=0);break;case"YXZ":this._x=Math.asin(-he(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(o,u),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-f,r),this._z=0);break;case"ZXY":this._x=Math.asin(he(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(-f,u),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-he(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(h,u),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(he(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-d,c),this._y=Math.atan2(-f,r)):(this._x=0,this._y=Math.atan2(o,u));break;case"XZY":this._z=Math.asin(-he(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(h,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-d,u),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Ec.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Ec,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Cc.setFromEuler(this),this.setFromQuaternion(Cc,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}tn.DEFAULT_ORDER="XYZ";class Td{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let y0=0;const Rc=new D,Es=new Le,ui=new se,Gr=new D,ur=new D,_0=new D,M0=new Le,Pc=new D(1,0,0),Lc=new D(0,1,0),kc=new D(0,0,1),Dc={type:"added"},S0={type:"removed"},Cs={type:"childadded",child:null},uo={type:"childremoved",child:null};class He extends sr{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:y0++}),this.uuid=ms(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=He.DEFAULT_UP.clone();const t=new D,e=new tn,n=new Le,i=new D(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new se},normalMatrix:{value:new ae}}),this.matrix=new se,this.matrixWorld=new se,this.matrixAutoUpdate=He.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=He.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Td,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Es.setFromAxisAngle(t,e),this.quaternion.multiply(Es),this}rotateOnWorldAxis(t,e){return Es.setFromAxisAngle(t,e),this.quaternion.premultiply(Es),this}rotateX(t){return this.rotateOnAxis(Pc,t)}rotateY(t){return this.rotateOnAxis(Lc,t)}rotateZ(t){return this.rotateOnAxis(kc,t)}translateOnAxis(t,e){return Rc.copy(t).applyQuaternion(this.quaternion),this.position.add(Rc.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Pc,t)}translateY(t){return this.translateOnAxis(Lc,t)}translateZ(t){return this.translateOnAxis(kc,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(ui.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Gr.copy(t):Gr.set(t,e,n);const i=this.parent;this.updateWorldMatrix(!0,!1),ur.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ui.lookAt(ur,Gr,this.up):ui.lookAt(Gr,ur,this.up),this.quaternion.setFromRotationMatrix(ui),i&&(ui.extractRotation(i.matrixWorld),Es.setFromRotationMatrix(ui),this.quaternion.premultiply(Es.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Dc),Cs.child=t,this.dispatchEvent(Cs),Cs.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(S0),uo.child=t,this.dispatchEvent(uo),uo.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),ui.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),ui.multiply(t.parent.matrixWorld)),t.applyMatrix4(ui),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Dc),Cs.child=t,this.dispatchEvent(Cs),Cs.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){const a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);const i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ur,t,_0),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ur,M0,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){const n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.visibility=this._visibility,i.active=this._active,i.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.geometryCount=this._geometryCount,i.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere={center:i.boundingSphere.center.toArray(),radius:i.boundingSphere.radius}),this.boundingBox!==null&&(i.boundingBox={min:i.boundingBox.min.toArray(),max:i.boundingBox.max.toArray()}));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(t.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,d=l.length;c<d;c++){const f=l[c];r(t.shapes,f)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));i.material=o}else i.material=r(t.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];i.animations.push(r(t.animations,l))}}if(e){const o=a(t.geometries),l=a(t.materials),c=a(t.textures),d=a(t.images),f=a(t.shapes),h=a(t.skeletons),u=a(t.animations),m=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),d.length>0&&(n.images=d),f.length>0&&(n.shapes=f),h.length>0&&(n.skeletons=h),u.length>0&&(n.animations=u),m.length>0&&(n.nodes=m)}return n.object=i,n;function a(o){const l=[];for(const c in o){const d=o[c];delete d.metadata,l.push(d)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){const i=t.children[n];this.add(i.clone())}return this}}He.DEFAULT_UP=new D(0,1,0);He.DEFAULT_MATRIX_AUTO_UPDATE=!0;He.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const qn=new D,fi=new D,fo=new D,pi=new D,Rs=new D,Ps=new D,Ic=new D,po=new D,mo=new D,go=new D,vo=new Oe,bo=new Oe,xo=new Oe;class Qn{constructor(t=new D,e=new D,n=new D){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,i){i.subVectors(n,e),qn.subVectors(t,e),i.cross(qn);const r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(t,e,n,i,r){qn.subVectors(i,e),fi.subVectors(n,e),fo.subVectors(t,e);const a=qn.dot(qn),o=qn.dot(fi),l=qn.dot(fo),c=fi.dot(fi),d=fi.dot(fo),f=a*c-o*o;if(f===0)return r.set(0,0,0),null;const h=1/f,u=(c*l-o*d)*h,m=(a*d-o*l)*h;return r.set(1-u-m,m,u)}static containsPoint(t,e,n,i){return this.getBarycoord(t,e,n,i,pi)===null?!1:pi.x>=0&&pi.y>=0&&pi.x+pi.y<=1}static getInterpolation(t,e,n,i,r,a,o,l){return this.getBarycoord(t,e,n,i,pi)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,pi.x),l.addScaledVector(a,pi.y),l.addScaledVector(o,pi.z),l)}static getInterpolatedAttribute(t,e,n,i,r,a){return vo.setScalar(0),bo.setScalar(0),xo.setScalar(0),vo.fromBufferAttribute(t,e),bo.fromBufferAttribute(t,n),xo.fromBufferAttribute(t,i),a.setScalar(0),a.addScaledVector(vo,r.x),a.addScaledVector(bo,r.y),a.addScaledVector(xo,r.z),a}static isFrontFacing(t,e,n,i){return qn.subVectors(n,e),fi.subVectors(t,e),qn.cross(fi).dot(i)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,i){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,n,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return qn.subVectors(this.c,this.b),fi.subVectors(this.a,this.b),qn.cross(fi).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return Qn.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return Qn.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,i,r){return Qn.getInterpolation(t,this.a,this.b,this.c,e,n,i,r)}containsPoint(t){return Qn.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return Qn.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const n=this.a,i=this.b,r=this.c;let a,o;Rs.subVectors(i,n),Ps.subVectors(r,n),po.subVectors(t,n);const l=Rs.dot(po),c=Ps.dot(po);if(l<=0&&c<=0)return e.copy(n);mo.subVectors(t,i);const d=Rs.dot(mo),f=Ps.dot(mo);if(d>=0&&f<=d)return e.copy(i);const h=l*f-d*c;if(h<=0&&l>=0&&d<=0)return a=l/(l-d),e.copy(n).addScaledVector(Rs,a);go.subVectors(t,r);const u=Rs.dot(go),m=Ps.dot(go);if(m>=0&&u<=m)return e.copy(r);const v=u*c-l*m;if(v<=0&&c>=0&&m<=0)return o=c/(c-m),e.copy(n).addScaledVector(Ps,o);const p=d*m-u*f;if(p<=0&&f-d>=0&&u-m>=0)return Ic.subVectors(r,i),o=(f-d)/(f-d+(u-m)),e.copy(i).addScaledVector(Ic,o);const g=1/(p+v+h);return a=v*g,o=h*g,e.copy(n).addScaledVector(Rs,a).addScaledVector(Ps,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const Ad={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Li={h:0,s:0,l:0},Wr={h:0,s:0,l:0};function yo(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}class At{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){const i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=zn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,pe.toWorkingColorSpace(this,e),this}setRGB(t,e,n,i=pe.workingColorSpace){return this.r=t,this.g=e,this.b=n,pe.toWorkingColorSpace(this,i),this}setHSL(t,e,n,i=pe.workingColorSpace){if(t=Ql(t,1),e=he(e,0,1),n=he(n,0,1),e===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=yo(a,r,t+1/3),this.g=yo(a,r,t),this.b=yo(a,r,t-1/3)}return pe.toWorkingColorSpace(this,i),this}setStyle(t,e=zn){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const a=i[1],o=i[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=i[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=zn){const n=Ad[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=wi(t.r),this.g=wi(t.g),this.b=wi(t.b),this}copyLinearToSRGB(t){return this.r=Ys(t.r),this.g=Ys(t.g),this.b=Ys(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=zn){return pe.fromWorkingColorSpace(cn.copy(this),t),Math.round(he(cn.r*255,0,255))*65536+Math.round(he(cn.g*255,0,255))*256+Math.round(he(cn.b*255,0,255))}getHexString(t=zn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=pe.workingColorSpace){pe.fromWorkingColorSpace(cn.copy(this),e);const n=cn.r,i=cn.g,r=cn.b,a=Math.max(n,i,r),o=Math.min(n,i,r);let l,c;const d=(o+a)/2;if(o===a)l=0,c=0;else{const f=a-o;switch(c=d<=.5?f/(a+o):f/(2-a-o),a){case n:l=(i-r)/f+(i<r?6:0);break;case i:l=(r-n)/f+2;break;case r:l=(n-i)/f+4;break}l/=6}return t.h=l,t.s=c,t.l=d,t}getRGB(t,e=pe.workingColorSpace){return pe.fromWorkingColorSpace(cn.copy(this),e),t.r=cn.r,t.g=cn.g,t.b=cn.b,t}getStyle(t=zn){pe.fromWorkingColorSpace(cn.copy(this),t);const e=cn.r,n=cn.g,i=cn.b;return t!==zn?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(Li),this.setHSL(Li.h+t,Li.s+e,Li.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Li),t.getHSL(Wr);const n=yr(Li.h,Wr.h,e),i=yr(Li.s,Wr.s,e),r=yr(Li.l,Wr.l,e);return this.setHSL(n,i,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,n=this.g,i=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*i,this.g=r[1]*e+r[4]*n+r[7]*i,this.b=r[2]*e+r[5]*n+r[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const cn=new At;At.NAMES=Ad;let w0=0;class ar extends sr{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:w0++}),this.uuid=ms(),this.name="",this.type="Material",this.blending=qs,this.side=Gi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Ko,this.blendDst=jo,this.blendEquation=as,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new At(0,0,0),this.blendAlpha=0,this.depthFunc=Zs,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=xc,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=_s,this.stencilZFail=_s,this.stencilZPass=_s,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const i=this[e];if(i===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==qs&&(n.blending=this.blending),this.side!==Gi&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Ko&&(n.blendSrc=this.blendSrc),this.blendDst!==jo&&(n.blendDst=this.blendDst),this.blendEquation!==as&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Zs&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==xc&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==_s&&(n.stencilFail=this.stencilFail),this.stencilZFail!==_s&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==_s&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){const a=[];for(const o in r){const l=r[o];delete l.metadata,a.push(l)}return a}if(e){const r=i(t.textures),a=i(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let n=null;if(e!==null){const i=e.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class Hn extends ar{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new At(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new tn,this.combine=id,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const We=new D,Xr=new Pt;let T0=0;class Ue{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:T0++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=yc,this.updateRanges=[],this.gpuType=ai,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Xr.fromBufferAttribute(this,e),Xr.applyMatrix3(t),this.setXY(e,Xr.x,Xr.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)We.fromBufferAttribute(this,e),We.applyMatrix3(t),this.setXYZ(e,We.x,We.y,We.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)We.fromBufferAttribute(this,e),We.applyMatrix4(t),this.setXYZ(e,We.x,We.y,We.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)We.fromBufferAttribute(this,e),We.applyNormalMatrix(t),this.setXYZ(e,We.x,We.y,We.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)We.fromBufferAttribute(this,e),We.transformDirection(t),this.setXYZ(e,We.x,We.y,We.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=Os(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=mn(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Os(e,this.array)),e}setX(t,e){return this.normalized&&(e=mn(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Os(e,this.array)),e}setY(t,e){return this.normalized&&(e=mn(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Os(e,this.array)),e}setZ(t,e){return this.normalized&&(e=mn(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Os(e,this.array)),e}setW(t,e){return this.normalized&&(e=mn(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=mn(e,this.array),n=mn(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=mn(e,this.array),n=mn(n,this.array),i=mn(i,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t*=this.itemSize,this.normalized&&(e=mn(e,this.array),n=mn(n,this.array),i=mn(i,this.array),r=mn(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==yc&&(t.usage=this.usage),t}}class Ed extends Ue{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class Cd extends Ue{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class Jt extends Ue{constructor(t,e,n){super(new Float32Array(t),e,n)}}let A0=0;const In=new se,_o=new He,Ls=new D,En=new gs,fr=new gs,Je=new D;class be extends sr{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:A0++}),this.uuid=ms(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Md(t)?Cd:Ed)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new ae().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}const i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return In.makeRotationFromQuaternion(t),this.applyMatrix4(In),this}rotateX(t){return In.makeRotationX(t),this.applyMatrix4(In),this}rotateY(t){return In.makeRotationY(t),this.applyMatrix4(In),this}rotateZ(t){return In.makeRotationZ(t),this.applyMatrix4(In),this}translate(t,e,n){return In.makeTranslation(t,e,n),this.applyMatrix4(In),this}scale(t,e,n){return In.makeScale(t,e,n),this.applyMatrix4(In),this}lookAt(t){return _o.lookAt(t),_o.updateMatrix(),this.applyMatrix4(_o.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ls).negate(),this.translate(Ls.x,Ls.y,Ls.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const n=[];for(let i=0,r=t.length;i<r;i++){const a=t[i];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Jt(n,3))}else{const n=Math.min(t.length,e.count);for(let i=0;i<n;i++){const r=t[i];e.setXYZ(i,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new gs);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new D(-1/0,-1/0,-1/0),new D(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){const r=e[n];En.setFromBufferAttribute(r),this.morphTargetsRelative?(Je.addVectors(this.boundingBox.min,En.min),this.boundingBox.expandByPoint(Je),Je.addVectors(this.boundingBox.max,En.max),this.boundingBox.expandByPoint(Je)):(this.boundingBox.expandByPoint(En.min),this.boundingBox.expandByPoint(En.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new rr);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new D,1/0);return}if(t){const n=this.boundingSphere.center;if(En.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){const o=e[r];fr.setFromBufferAttribute(o),this.morphTargetsRelative?(Je.addVectors(En.min,fr.min),En.expandByPoint(Je),Je.addVectors(En.max,fr.max),En.expandByPoint(Je)):(En.expandByPoint(fr.min),En.expandByPoint(fr.max))}En.getCenter(n);let i=0;for(let r=0,a=t.count;r<a;r++)Je.fromBufferAttribute(t,r),i=Math.max(i,n.distanceToSquared(Je));if(e)for(let r=0,a=e.length;r<a;r++){const o=e[r],l=this.morphTargetsRelative;for(let c=0,d=o.count;c<d;c++)Je.fromBufferAttribute(o,c),l&&(Ls.fromBufferAttribute(t,c),Je.add(Ls)),i=Math.max(i,n.distanceToSquared(Je))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=e.position,i=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Ue(new Float32Array(4*n.count),4));const a=this.getAttribute("tangent"),o=[],l=[];for(let A=0;A<n.count;A++)o[A]=new D,l[A]=new D;const c=new D,d=new D,f=new D,h=new Pt,u=new Pt,m=new Pt,v=new D,p=new D;function g(A,_,M){c.fromBufferAttribute(n,A),d.fromBufferAttribute(n,_),f.fromBufferAttribute(n,M),h.fromBufferAttribute(r,A),u.fromBufferAttribute(r,_),m.fromBufferAttribute(r,M),d.sub(c),f.sub(c),u.sub(h),m.sub(h);const T=1/(u.x*m.y-m.x*u.y);isFinite(T)&&(v.copy(d).multiplyScalar(m.y).addScaledVector(f,-u.y).multiplyScalar(T),p.copy(f).multiplyScalar(u.x).addScaledVector(d,-m.x).multiplyScalar(T),o[A].add(v),o[_].add(v),o[M].add(v),l[A].add(p),l[_].add(p),l[M].add(p))}let b=this.groups;b.length===0&&(b=[{start:0,count:t.count}]);for(let A=0,_=b.length;A<_;++A){const M=b[A],T=M.start,F=M.count;for(let B=T,V=T+F;B<V;B+=3)g(t.getX(B+0),t.getX(B+1),t.getX(B+2))}const x=new D,y=new D,C=new D,w=new D;function S(A){C.fromBufferAttribute(i,A),w.copy(C);const _=o[A];x.copy(_),x.sub(C.multiplyScalar(C.dot(_))).normalize(),y.crossVectors(w,_);const T=y.dot(l[A])<0?-1:1;a.setXYZW(A,x.x,x.y,x.z,T)}for(let A=0,_=b.length;A<_;++A){const M=b[A],T=M.start,F=M.count;for(let B=T,V=T+F;B<V;B+=3)S(t.getX(B+0)),S(t.getX(B+1)),S(t.getX(B+2))}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Ue(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let h=0,u=n.count;h<u;h++)n.setXYZ(h,0,0,0);const i=new D,r=new D,a=new D,o=new D,l=new D,c=new D,d=new D,f=new D;if(t)for(let h=0,u=t.count;h<u;h+=3){const m=t.getX(h+0),v=t.getX(h+1),p=t.getX(h+2);i.fromBufferAttribute(e,m),r.fromBufferAttribute(e,v),a.fromBufferAttribute(e,p),d.subVectors(a,r),f.subVectors(i,r),d.cross(f),o.fromBufferAttribute(n,m),l.fromBufferAttribute(n,v),c.fromBufferAttribute(n,p),o.add(d),l.add(d),c.add(d),n.setXYZ(m,o.x,o.y,o.z),n.setXYZ(v,l.x,l.y,l.z),n.setXYZ(p,c.x,c.y,c.z)}else for(let h=0,u=e.count;h<u;h+=3)i.fromBufferAttribute(e,h+0),r.fromBufferAttribute(e,h+1),a.fromBufferAttribute(e,h+2),d.subVectors(a,r),f.subVectors(i,r),d.cross(f),n.setXYZ(h+0,d.x,d.y,d.z),n.setXYZ(h+1,d.x,d.y,d.z),n.setXYZ(h+2,d.x,d.y,d.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Je.fromBufferAttribute(t,e),Je.normalize(),t.setXYZ(e,Je.x,Je.y,Je.z)}toNonIndexed(){function t(o,l){const c=o.array,d=o.itemSize,f=o.normalized,h=new c.constructor(l.length*d);let u=0,m=0;for(let v=0,p=l.length;v<p;v++){o.isInterleavedBufferAttribute?u=l[v]*o.data.stride+o.offset:u=l[v]*d;for(let g=0;g<d;g++)h[m++]=c[u++]}return new Ue(h,d,f)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new be,n=this.index.array,i=this.attributes;for(const o in i){const l=i[o],c=t(l,n);e.setAttribute(o,c)}const r=this.morphAttributes;for(const o in r){const l=[],c=r[o];for(let d=0,f=c.length;d<f;d++){const h=c[d],u=t(h,n);l.push(u)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,l=a.length;o<l;o++){const c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){const t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const n=this.attributes;for(const l in n){const c=n[l];t.data.attributes[l]=c.toJSON(t.data)}const i={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],d=[];for(let f=0,h=c.length;f<h;f++){const u=c[f];d.push(u.toJSON(t.data))}d.length>0&&(i[l]=d,r=!0)}r&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(t.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const n=t.index;n!==null&&this.setIndex(n.clone(e));const i=t.attributes;for(const c in i){const d=i[c];this.setAttribute(c,d.clone(e))}const r=t.morphAttributes;for(const c in r){const d=[],f=r[c];for(let h=0,u=f.length;h<u;h++)d.push(f[h].clone(e));this.morphAttributes[c]=d}this.morphTargetsRelative=t.morphTargetsRelative;const a=t.groups;for(let c=0,d=a.length;c<d;c++){const f=a[c];this.addGroup(f.start,f.count,f.materialIndex)}const o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Uc=new se,Yi=new wd,qr=new rr,Fc=new D,$r=new D,Yr=new D,Zr=new D,Mo=new D,Kr=new D,Nc=new D,jr=new D;class Yt extends He{constructor(t=new be,e=new Hn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){const o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){const n=this.geometry,i=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;e.fromBufferAttribute(i,t);const o=this.morphTargetInfluences;if(r&&o){Kr.set(0,0,0);for(let l=0,c=r.length;l<c;l++){const d=o[l],f=r[l];d!==0&&(Mo.fromBufferAttribute(f,t),a?Kr.addScaledVector(Mo,d):Kr.addScaledVector(Mo.sub(e),d))}e.add(Kr)}return e}raycast(t,e){const n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),qr.copy(n.boundingSphere),qr.applyMatrix4(r),Yi.copy(t.ray).recast(t.near),!(qr.containsPoint(Yi.origin)===!1&&(Yi.intersectSphere(qr,Fc)===null||Yi.origin.distanceToSquared(Fc)>(t.far-t.near)**2))&&(Uc.copy(r).invert(),Yi.copy(t.ray).applyMatrix4(Uc),!(n.boundingBox!==null&&Yi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Yi)))}_computeIntersections(t,e,n){let i;const r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,d=r.attributes.uv1,f=r.attributes.normal,h=r.groups,u=r.drawRange;if(o!==null)if(Array.isArray(a))for(let m=0,v=h.length;m<v;m++){const p=h[m],g=a[p.materialIndex],b=Math.max(p.start,u.start),x=Math.min(o.count,Math.min(p.start+p.count,u.start+u.count));for(let y=b,C=x;y<C;y+=3){const w=o.getX(y),S=o.getX(y+1),A=o.getX(y+2);i=Jr(this,g,t,n,c,d,f,w,S,A),i&&(i.faceIndex=Math.floor(y/3),i.face.materialIndex=p.materialIndex,e.push(i))}}else{const m=Math.max(0,u.start),v=Math.min(o.count,u.start+u.count);for(let p=m,g=v;p<g;p+=3){const b=o.getX(p),x=o.getX(p+1),y=o.getX(p+2);i=Jr(this,a,t,n,c,d,f,b,x,y),i&&(i.faceIndex=Math.floor(p/3),e.push(i))}}else if(l!==void 0)if(Array.isArray(a))for(let m=0,v=h.length;m<v;m++){const p=h[m],g=a[p.materialIndex],b=Math.max(p.start,u.start),x=Math.min(l.count,Math.min(p.start+p.count,u.start+u.count));for(let y=b,C=x;y<C;y+=3){const w=y,S=y+1,A=y+2;i=Jr(this,g,t,n,c,d,f,w,S,A),i&&(i.faceIndex=Math.floor(y/3),i.face.materialIndex=p.materialIndex,e.push(i))}}else{const m=Math.max(0,u.start),v=Math.min(l.count,u.start+u.count);for(let p=m,g=v;p<g;p+=3){const b=p,x=p+1,y=p+2;i=Jr(this,a,t,n,c,d,f,b,x,y),i&&(i.faceIndex=Math.floor(p/3),e.push(i))}}}}function E0(s,t,e,n,i,r,a,o){let l;if(t.side===vn?l=n.intersectTriangle(a,r,i,!0,o):l=n.intersectTriangle(i,r,a,t.side===Gi,o),l===null)return null;jr.copy(o),jr.applyMatrix4(s.matrixWorld);const c=e.ray.origin.distanceTo(jr);return c<e.near||c>e.far?null:{distance:c,point:jr.clone(),object:s}}function Jr(s,t,e,n,i,r,a,o,l,c){s.getVertexPosition(o,$r),s.getVertexPosition(l,Yr),s.getVertexPosition(c,Zr);const d=E0(s,t,e,n,$r,Yr,Zr,Nc);if(d){const f=new D;Qn.getBarycoord(Nc,$r,Yr,Zr,f),i&&(d.uv=Qn.getInterpolatedAttribute(i,o,l,c,f,new Pt)),r&&(d.uv1=Qn.getInterpolatedAttribute(r,o,l,c,f,new Pt)),a&&(d.normal=Qn.getInterpolatedAttribute(a,o,l,c,f,new D),d.normal.dot(n.direction)>0&&d.normal.multiplyScalar(-1));const h={a:o,b:l,c,normal:new D,materialIndex:0};Qn.getNormal($r,Yr,Zr,h.normal),d.face=h,d.barycoord=f}return d}class Ee extends be{constructor(t=1,e=1,n=1,i=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:i,heightSegments:r,depthSegments:a};const o=this;i=Math.floor(i),r=Math.floor(r),a=Math.floor(a);const l=[],c=[],d=[],f=[];let h=0,u=0;m("z","y","x",-1,-1,n,e,t,a,r,0),m("z","y","x",1,-1,n,e,-t,a,r,1),m("x","z","y",1,1,t,n,e,i,a,2),m("x","z","y",1,-1,t,n,-e,i,a,3),m("x","y","z",1,-1,t,e,n,i,r,4),m("x","y","z",-1,-1,t,e,-n,i,r,5),this.setIndex(l),this.setAttribute("position",new Jt(c,3)),this.setAttribute("normal",new Jt(d,3)),this.setAttribute("uv",new Jt(f,2));function m(v,p,g,b,x,y,C,w,S,A,_){const M=y/S,T=C/A,F=y/2,B=C/2,V=w/2,O=S+1,z=A+1;let H=0,N=0;const Q=new D;for(let X=0;X<z;X++){const et=X*T-B;for(let lt=0;lt<O;lt++){const vt=lt*M-F;Q[v]=vt*b,Q[p]=et*x,Q[g]=V,c.push(Q.x,Q.y,Q.z),Q[v]=0,Q[p]=0,Q[g]=w>0?1:-1,d.push(Q.x,Q.y,Q.z),f.push(lt/S),f.push(1-X/A),H+=1}}for(let X=0;X<A;X++)for(let et=0;et<S;et++){const lt=h+et+O*X,vt=h+et+O*(X+1),I=h+(et+1)+O*(X+1),q=h+(et+1)+O*X;l.push(lt,vt,q),l.push(vt,I,q),N+=6}o.addGroup(u,N,_),u+=N,h+=H}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ee(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function nr(s){const t={};for(const e in s){t[e]={};for(const n in s[e]){const i=s[e][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone():Array.isArray(i)?t[e][n]=i.slice():t[e][n]=i}}return t}function gn(s){const t={};for(let e=0;e<s.length;e++){const n=nr(s[e]);for(const i in n)t[i]=n[i]}return t}function C0(s){const t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function Rd(s){const t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:pe.workingColorSpace}const Er={clone:nr,merge:gn};var R0=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,P0=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Ye extends ar{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=R0,this.fragmentShader=P0,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=nr(t.uniforms),this.uniformsGroups=C0(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const i in this.uniforms){const a=this.uniforms[i].value;a&&a.isTexture?e.uniforms[i]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[i]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[i]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[i]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[i]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[i]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[i]={type:"m4",value:a.toArray()}:e.uniforms[i]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const n={};for(const i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}}class Pd extends He{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new se,this.projectionMatrix=new se,this.projectionMatrixInverse=new se,this.coordinateSystem=_i}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const ki=new D,zc=new Pt,Bc=new Pt;class Rn extends Pd{constructor(t=50,e=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=er*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(xr*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return er*2*Math.atan(Math.tan(xr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){ki.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(ki.x,ki.y).multiplyScalar(-t/ki.z),ki.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(ki.x,ki.y).multiplyScalar(-t/ki.z)}getViewSize(t,e){return this.getViewBounds(t,zc,Bc),e.subVectors(Bc,zc)}setViewOffset(t,e,n,i,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(xr*.5*this.fov)/this.zoom,n=2*e,i=this.aspect*n,r=-.5*i;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*i/l,e-=a.offsetY*n/c,i*=a.width/l,n*=a.height/c}const o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+i,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const ks=-90,Ds=1;class L0 extends He{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const i=new Rn(ks,Ds,t,e);i.layers=this.layers,this.add(i);const r=new Rn(ks,Ds,t,e);r.layers=this.layers,this.add(r);const a=new Rn(ks,Ds,t,e);a.layers=this.layers,this.add(a);const o=new Rn(ks,Ds,t,e);o.layers=this.layers,this.add(o);const l=new Rn(ks,Ds,t,e);l.layers=this.layers,this.add(l);const c=new Rn(ks,Ds,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[n,i,r,a,o,l]=e;for(const c of e)this.remove(c);if(t===_i)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===za)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,a,o,l,c,d]=this.children,f=t.getRenderTarget(),h=t.getActiveCubeFace(),u=t.getActiveMipmapLevel(),m=t.xr.enabled;t.xr.enabled=!1;const v=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,i),t.render(e,r),t.setRenderTarget(n,1,i),t.render(e,a),t.setRenderTarget(n,2,i),t.render(e,o),t.setRenderTarget(n,3,i),t.render(e,l),t.setRenderTarget(n,4,i),t.render(e,c),n.texture.generateMipmaps=v,t.setRenderTarget(n,5,i),t.render(e,d),t.setRenderTarget(f,h,u),t.xr.enabled=m,n.texture.needsPMREMUpdate=!0}}class Ld extends bn{constructor(t,e,n,i,r,a,o,l,c,d){t=t!==void 0?t:[],e=e!==void 0?e:Ks,super(t,e,n,i,r,a,o,l,c,d),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class k0 extends On{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const n={width:t,height:t,depth:1},i=[n,n,n,n,n,n];this.texture=new Ld(i,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:ri}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},i=new Ee(5,5,5),r=new Ye({name:"CubemapFromEquirect",uniforms:nr(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:vn,blending:Si});r.uniforms.tEquirect.value=e;const a=new Yt(i,r),o=e.minFilter;return e.minFilter===ds&&(e.minFilter=ri),new L0(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e,n,i){const r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,i);t.setRenderTarget(r)}}class ve extends He{constructor(){super(),this.isGroup=!0,this.type="Group"}}const D0={type:"move"};class So{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ve,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ve,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new D,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new D),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ve,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new D,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new D),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let i=null,r=null,a=null;const o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(const v of t.hand.values()){const p=e.getJointPose(v,n),g=this._getHandJoint(c,v);p!==null&&(g.matrix.fromArray(p.transform.matrix),g.matrix.decompose(g.position,g.rotation,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=p.radius),g.visible=p!==null}const d=c.joints["index-finger-tip"],f=c.joints["thumb-tip"],h=d.position.distanceTo(f.position),u=.02,m=.005;c.inputState.pinching&&h>u+m?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&h<=u-m&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(i=e.getPose(t.targetRaySpace,n),i===null&&r!==null&&(i=r),i!==null&&(o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,i.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(i.linearVelocity)):o.hasLinearVelocity=!1,i.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(i.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(D0)))}return o!==null&&(o.visible=i!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const n=new ve;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}class ec{constructor(t,e=1,n=1e3){this.isFog=!0,this.name="",this.color=new At(t),this.near=e,this.far=n}clone(){return new ec(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}}class I0 extends He{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new tn,this.environmentIntensity=1,this.environmentRotation=new tn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}}class U0 extends bn{constructor(t=null,e=1,n=1,i,r,a,o,l,c=Pn,d=Pn,f,h){super(null,a,o,l,c,d,i,r,f,h),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Oa extends Ue{constructor(t,e,n,i=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const Is=new se,Oc=new se,Qr=[],Hc=new gs,F0=new se,pr=new Yt,mr=new rr;class nc extends Yt{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Oa(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,F0)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new gs),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Is),Hc.copy(t.boundingBox).applyMatrix4(Is),this.boundingBox.union(Hc)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new rr),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Is),mr.copy(t.boundingSphere).applyMatrix4(Is),this.boundingSphere.union(mr)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){const n=e.morphTargetInfluences,i=this.morphTexture.source.data.data,r=n.length+1,a=t*r+1;for(let o=0;o<n.length;o++)n[o]=i[a+o]}raycast(t,e){const n=this.matrixWorld,i=this.count;if(pr.geometry=this.geometry,pr.material=this.material,pr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),mr.copy(this.boundingSphere),mr.applyMatrix4(n),t.ray.intersectsSphere(mr)!==!1))for(let r=0;r<i;r++){this.getMatrixAt(r,Is),Oc.multiplyMatrices(n,Is),pr.matrixWorld=Oc,pr.raycast(t,Qr);for(let a=0,o=Qr.length;a<o;a++){const l=Qr[a];l.instanceId=r,l.object=this,e.push(l)}Qr.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new Oa(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){const n=e.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new U0(new Float32Array(i*this.count),i,this.count,Zl,ai));const r=this.morphTexture.source.data.data;let a=0;for(let c=0;c<n.length;c++)a+=n[c];const o=this.geometry.morphTargetsRelative?1:1-a,l=i*t;r[l]=o,r.set(n,l+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}}const wo=new D,N0=new D,z0=new ae;class ss{constructor(t=new D(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){const i=wo.subVectors(n,e).cross(N0.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const n=t.delta(wo),i=this.normal.dot(n);if(i===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const r=-(t.start.dot(this.normal)+this.constant)/i;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){const e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const n=e||z0.getNormalMatrix(t),i=this.coplanarPoint(wo).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const Zi=new rr,ta=new D;class ic{constructor(t=new ss,e=new ss,n=new ss,i=new ss,r=new ss,a=new ss){this.planes=[t,e,n,i,r,a]}set(t,e,n,i,r,a){const o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(i),o[4].copy(r),o[5].copy(a),this}copy(t){const e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=_i){const n=this.planes,i=t.elements,r=i[0],a=i[1],o=i[2],l=i[3],c=i[4],d=i[5],f=i[6],h=i[7],u=i[8],m=i[9],v=i[10],p=i[11],g=i[12],b=i[13],x=i[14],y=i[15];if(n[0].setComponents(l-r,h-c,p-u,y-g).normalize(),n[1].setComponents(l+r,h+c,p+u,y+g).normalize(),n[2].setComponents(l+a,h+d,p+m,y+b).normalize(),n[3].setComponents(l-a,h-d,p-m,y-b).normalize(),n[4].setComponents(l-o,h-f,p-v,y-x).normalize(),e===_i)n[5].setComponents(l+o,h+f,p+v,y+x).normalize();else if(e===za)n[5].setComponents(o,f,v,x).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Zi.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Zi.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Zi)}intersectsSprite(t){return Zi.center.set(0,0,0),Zi.radius=.7071067811865476,Zi.applyMatrix4(t.matrixWorld),this.intersectsSphere(Zi)}intersectsSphere(t){const e=this.planes,n=t.center,i=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(t){const e=this.planes;for(let n=0;n<6;n++){const i=e[n];if(ta.x=i.normal.x>0?t.max.x:t.min.x,ta.y=i.normal.y>0?t.max.y:t.min.y,ta.z=i.normal.z>0?t.max.z:t.min.z,i.distanceToPoint(ta)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class B0 extends ar{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new At(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}const Vc=new se,Ul=new wd,ea=new rr,na=new D;class kd extends He{constructor(t=new be,e=new B0){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){const n=this.geometry,i=this.matrixWorld,r=t.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ea.copy(n.boundingSphere),ea.applyMatrix4(i),ea.radius+=r,t.ray.intersectsSphere(ea)===!1)return;Vc.copy(i).invert(),Ul.copy(t.ray).applyMatrix4(Vc);const o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=n.index,f=n.attributes.position;if(c!==null){const h=Math.max(0,a.start),u=Math.min(c.count,a.start+a.count);for(let m=h,v=u;m<v;m++){const p=c.getX(m);na.fromBufferAttribute(f,p),Gc(na,p,l,i,t,e,this)}}else{const h=Math.max(0,a.start),u=Math.min(f.count,a.start+a.count);for(let m=h,v=u;m<v;m++)na.fromBufferAttribute(f,m),Gc(na,m,l,i,t,e,this)}}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){const o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}}function Gc(s,t,e,n,i,r,a){const o=Ul.distanceSqToPoint(s);if(o<e){const l=new D;Ul.closestPointToPoint(s,l),l.applyMatrix4(n);const c=i.ray.origin.distanceTo(l);if(c<i.near||c>i.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}class Dd extends bn{constructor(t,e,n,i,r,a,o,l,c,d=$s){if(d!==$s&&d!==Qs)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&d===$s&&(n=us),n===void 0&&d===Qs&&(n=Js),super(null,i,r,a,o,l,d,n,c),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=o!==void 0?o:Pn,this.minFilter=l!==void 0?l:Pn,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new tc(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}class li{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){console.warn("THREE.Curve: .getPoint() not implemented.")}getPointAt(t,e){const n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let n,i=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)n=this.getPoint(a/t),r+=n.distanceTo(i),e.push(r),i=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){const n=this.getLengths();let i=0;const r=n.length;let a;e?a=e:a=t*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(i=Math.floor(o+(l-o)/2),c=n[i]-a,c<0)o=i+1;else if(c>0)l=i-1;else{l=i;break}if(i=l,n[i]===a)return i/(r-1);const d=n[i],h=n[i+1]-d,u=(a-d)/h;return(i+u)/(r-1)}getTangent(t,e){let i=t-1e-4,r=t+1e-4;i<0&&(i=0),r>1&&(r=1);const a=this.getPoint(i),o=this.getPoint(r),l=e||(a.isVector2?new Pt:new D);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){const n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){const n=new D,i=[],r=[],a=[],o=new D,l=new se;for(let u=0;u<=t;u++){const m=u/t;i[u]=this.getTangentAt(m,new D)}r[0]=new D,a[0]=new D;let c=Number.MAX_VALUE;const d=Math.abs(i[0].x),f=Math.abs(i[0].y),h=Math.abs(i[0].z);d<=c&&(c=d,n.set(1,0,0)),f<=c&&(c=f,n.set(0,1,0)),h<=c&&n.set(0,0,1),o.crossVectors(i[0],n).normalize(),r[0].crossVectors(i[0],o),a[0].crossVectors(i[0],r[0]);for(let u=1;u<=t;u++){if(r[u]=r[u-1].clone(),a[u]=a[u-1].clone(),o.crossVectors(i[u-1],i[u]),o.length()>Number.EPSILON){o.normalize();const m=Math.acos(he(i[u-1].dot(i[u]),-1,1));r[u].applyMatrix4(l.makeRotationAxis(o,m))}a[u].crossVectors(i[u],r[u])}if(e===!0){let u=Math.acos(he(r[0].dot(r[t]),-1,1));u/=t,i[0].dot(o.crossVectors(r[0],r[t]))>0&&(u=-u);for(let m=1;m<=t;m++)r[m].applyMatrix4(l.makeRotationAxis(i[m],u*m)),a[m].crossVectors(i[m],r[m])}return{tangents:i,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){const t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}}class sc extends li{constructor(t=0,e=0,n=1,i=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=i,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new Pt){const n=e,i=Math.PI*2;let r=this.aEndAngle-this.aStartAngle;const a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=i;for(;r>i;)r-=i;r<Number.EPSILON&&(a?r=0:r=i),this.aClockwise===!0&&!a&&(r===i?r=-i:r=r-i);const o=this.aStartAngle+t*r;let l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){const d=Math.cos(this.aRotation),f=Math.sin(this.aRotation),h=l-this.aX,u=c-this.aY;l=h*d-u*f+this.aX,c=h*f+u*d+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){const t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}}class O0 extends sc{constructor(t,e,n,i,r,a){super(t,e,n,n,i,r,a),this.isArcCurve=!0,this.type="ArcCurve"}}function rc(){let s=0,t=0,e=0,n=0;function i(r,a,o,l){s=r,t=o,e=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){i(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,d,f){let h=(a-r)/c-(o-r)/(c+d)+(o-a)/d,u=(o-a)/d-(l-a)/(d+f)+(l-o)/f;h*=d,u*=d,i(a,o,h,u)},calc:function(r){const a=r*r,o=a*r;return s+t*r+e*a+n*o}}}const ia=new D,To=new rc,Ao=new rc,Eo=new rc;class H0 extends li{constructor(t=[],e=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=i}getPoint(t,e=new D){const n=e,i=this.points,r=i.length,a=(r-(this.closed?0:1))*t;let o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,d;this.closed||o>0?c=i[(o-1)%r]:(ia.subVectors(i[0],i[1]).add(i[0]),c=ia);const f=i[o%r],h=i[(o+1)%r];if(this.closed||o+2<r?d=i[(o+2)%r]:(ia.subVectors(i[r-1],i[r-2]).add(i[r-1]),d=ia),this.curveType==="centripetal"||this.curveType==="chordal"){const u=this.curveType==="chordal"?.5:.25;let m=Math.pow(c.distanceToSquared(f),u),v=Math.pow(f.distanceToSquared(h),u),p=Math.pow(h.distanceToSquared(d),u);v<1e-4&&(v=1),m<1e-4&&(m=v),p<1e-4&&(p=v),To.initNonuniformCatmullRom(c.x,f.x,h.x,d.x,m,v,p),Ao.initNonuniformCatmullRom(c.y,f.y,h.y,d.y,m,v,p),Eo.initNonuniformCatmullRom(c.z,f.z,h.z,d.z,m,v,p)}else this.curveType==="catmullrom"&&(To.initCatmullRom(c.x,f.x,h.x,d.x,this.tension),Ao.initCatmullRom(c.y,f.y,h.y,d.y,this.tension),Eo.initCatmullRom(c.z,f.z,h.z,d.z,this.tension));return n.set(To.calc(l),Ao.calc(l),Eo.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(i.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const i=this.points[e];t.points.push(i.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(new D().fromArray(i))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}function Wc(s,t,e,n,i){const r=(n-t)*.5,a=(i-e)*.5,o=s*s,l=s*o;return(2*e-2*n+r+a)*l+(-3*e+3*n-2*r-a)*o+r*s+e}function V0(s,t){const e=1-s;return e*e*t}function G0(s,t){return 2*(1-s)*s*t}function W0(s,t){return s*s*t}function _r(s,t,e,n){return V0(s,t)+G0(s,e)+W0(s,n)}function X0(s,t){const e=1-s;return e*e*e*t}function q0(s,t){const e=1-s;return 3*e*e*s*t}function $0(s,t){return 3*(1-s)*s*s*t}function Y0(s,t){return s*s*s*t}function Mr(s,t,e,n,i){return X0(s,t)+q0(s,e)+$0(s,n)+Y0(s,i)}class Id extends li{constructor(t=new Pt,e=new Pt,n=new Pt,i=new Pt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new Pt){const n=e,i=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(Mr(t,i.x,r.x,a.x,o.x),Mr(t,i.y,r.y,a.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class Z0 extends li{constructor(t=new D,e=new D,n=new D,i=new D){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new D){const n=e,i=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(Mr(t,i.x,r.x,a.x,o.x),Mr(t,i.y,r.y,a.y,o.y),Mr(t,i.z,r.z,a.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class Ud extends li{constructor(t=new Pt,e=new Pt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new Pt){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new Pt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class K0 extends li{constructor(t=new D,e=new D){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new D){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new D){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Fd extends li{constructor(t=new Pt,e=new Pt,n=new Pt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new Pt){const n=e,i=this.v0,r=this.v1,a=this.v2;return n.set(_r(t,i.x,r.x,a.x),_r(t,i.y,r.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class j0 extends li{constructor(t=new D,e=new D,n=new D){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new D){const n=e,i=this.v0,r=this.v1,a=this.v2;return n.set(_r(t,i.x,r.x,a.x),_r(t,i.y,r.y,a.y),_r(t,i.z,r.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Nd extends li{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new Pt){const n=e,i=this.points,r=(i.length-1)*t,a=Math.floor(r),o=r-a,l=i[a===0?a:a-1],c=i[a],d=i[a>i.length-2?i.length-1:a+1],f=i[a>i.length-3?i.length-1:a+2];return n.set(Wc(o,l.x,c.x,d.x,f.x),Wc(o,l.y,c.y,d.y,f.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(i.clone())}return this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const i=this.points[e];t.points.push(i.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(new Pt().fromArray(i))}return this}}var Fl=Object.freeze({__proto__:null,ArcCurve:O0,CatmullRomCurve3:H0,CubicBezierCurve:Id,CubicBezierCurve3:Z0,EllipseCurve:sc,LineCurve:Ud,LineCurve3:K0,QuadraticBezierCurve:Fd,QuadraticBezierCurve3:j0,SplineCurve:Nd});class J0 extends li{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){const t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){const n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Fl[n](e,t))}return this}getPoint(t,e){const n=t*this.getLength(),i=this.getCurveLengths();let r=0;for(;r<i.length;){if(i[r]>=n){const a=i[r]-n,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,e)}r++}return null}getLength(){const t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const t=[];let e=0;for(let n=0,i=this.curves.length;n<i;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){const e=[];let n;for(let i=0,r=this.curves;i<r.length;i++){const a=r[i],o=a.isEllipseCurve?t*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,l=a.getPoints(o);for(let c=0;c<l.length;c++){const d=l[c];n&&n.equals(d)||(e.push(d),n=d)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const i=t.curves[e];this.curves.push(i.clone())}return this.autoClose=t.autoClose,this}toJSON(){const t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){const i=this.curves[e];t.curves.push(i.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const i=t.curves[e];this.curves.push(new Fl[i.type]().fromJSON(i))}return this}}class Xc extends J0{constructor(t){super(),this.type="Path",this.currentPoint=new Pt,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){const n=new Ud(this.currentPoint.clone(),new Pt(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,i){const r=new Fd(this.currentPoint.clone(),new Pt(t,e),new Pt(n,i));return this.curves.push(r),this.currentPoint.set(n,i),this}bezierCurveTo(t,e,n,i,r,a){const o=new Id(this.currentPoint.clone(),new Pt(t,e),new Pt(n,i),new Pt(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(t){const e=[this.currentPoint.clone()].concat(t),n=new Nd(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,i,r,a){const o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+o,e+l,n,i,r,a),this}absarc(t,e,n,i,r,a){return this.absellipse(t,e,n,n,i,r,a),this}ellipse(t,e,n,i,r,a,o,l){const c=this.currentPoint.x,d=this.currentPoint.y;return this.absellipse(t+c,e+d,n,i,r,a,o,l),this}absellipse(t,e,n,i,r,a,o,l){const c=new sc(t,e,n,i,r,a,o,l);if(this.curves.length>0){const f=c.getPoint(0);f.equals(this.currentPoint)||this.lineTo(f.x,f.y)}this.curves.push(c);const d=c.getPoint(1);return this.currentPoint.copy(d),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){const t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}}class ac extends be{constructor(t=1,e=32,n=0,i=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:i},e=Math.max(3,e);const r=[],a=[],o=[],l=[],c=new D,d=new Pt;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let f=0,h=3;f<=e;f++,h+=3){const u=n+f/e*i;c.x=t*Math.cos(u),c.y=t*Math.sin(u),a.push(c.x,c.y,c.z),o.push(0,0,1),d.x=(a[h]/t+1)/2,d.y=(a[h+1]/t+1)/2,l.push(d.x,d.y)}for(let f=1;f<=e;f++)r.push(f,f+1,0);this.setIndex(r),this.setAttribute("position",new Jt(a,3)),this.setAttribute("normal",new Jt(o,3)),this.setAttribute("uv",new Jt(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new ac(t.radius,t.segments,t.thetaStart,t.thetaLength)}}class on extends be{constructor(t=1,e=1,n=1,i=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:i,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};const c=this;i=Math.floor(i),r=Math.floor(r);const d=[],f=[],h=[],u=[];let m=0;const v=[],p=n/2;let g=0;b(),a===!1&&(t>0&&x(!0),e>0&&x(!1)),this.setIndex(d),this.setAttribute("position",new Jt(f,3)),this.setAttribute("normal",new Jt(h,3)),this.setAttribute("uv",new Jt(u,2));function b(){const y=new D,C=new D;let w=0;const S=(e-t)/n;for(let A=0;A<=r;A++){const _=[],M=A/r,T=M*(e-t)+t;for(let F=0;F<=i;F++){const B=F/i,V=B*l+o,O=Math.sin(V),z=Math.cos(V);C.x=T*O,C.y=-M*n+p,C.z=T*z,f.push(C.x,C.y,C.z),y.set(O,S,z).normalize(),h.push(y.x,y.y,y.z),u.push(B,1-M),_.push(m++)}v.push(_)}for(let A=0;A<i;A++)for(let _=0;_<r;_++){const M=v[_][A],T=v[_+1][A],F=v[_+1][A+1],B=v[_][A+1];(t>0||_!==0)&&(d.push(M,T,B),w+=3),(e>0||_!==r-1)&&(d.push(T,F,B),w+=3)}c.addGroup(g,w,0),g+=w}function x(y){const C=m,w=new Pt,S=new D;let A=0;const _=y===!0?t:e,M=y===!0?1:-1;for(let F=1;F<=i;F++)f.push(0,p*M,0),h.push(0,M,0),u.push(.5,.5),m++;const T=m;for(let F=0;F<=i;F++){const V=F/i*l+o,O=Math.cos(V),z=Math.sin(V);S.x=_*z,S.y=p*M,S.z=_*O,f.push(S.x,S.y,S.z),h.push(0,M,0),w.x=O*.5+.5,w.y=z*.5*M+.5,u.push(w.x,w.y),m++}for(let F=0;F<i;F++){const B=C+F,V=T+F;y===!0?d.push(V,V+1,B):d.push(V+1,V,B),A+=3}c.addGroup(g,A,y===!0?1:2),g+=A}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new on(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class oc extends on{constructor(t=1,e=1,n=32,i=1,r=!1,a=0,o=Math.PI*2){super(0,t,e,n,i,r,a,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:i,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(t){return new oc(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class kr extends be{constructor(t=[],e=[],n=1,i=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:i};const r=[],a=[];o(i),c(n),d(),this.setAttribute("position",new Jt(r,3)),this.setAttribute("normal",new Jt(r.slice(),3)),this.setAttribute("uv",new Jt(a,2)),i===0?this.computeVertexNormals():this.normalizeNormals();function o(b){const x=new D,y=new D,C=new D;for(let w=0;w<e.length;w+=3)u(e[w+0],x),u(e[w+1],y),u(e[w+2],C),l(x,y,C,b)}function l(b,x,y,C){const w=C+1,S=[];for(let A=0;A<=w;A++){S[A]=[];const _=b.clone().lerp(y,A/w),M=x.clone().lerp(y,A/w),T=w-A;for(let F=0;F<=T;F++)F===0&&A===w?S[A][F]=_:S[A][F]=_.clone().lerp(M,F/T)}for(let A=0;A<w;A++)for(let _=0;_<2*(w-A)-1;_++){const M=Math.floor(_/2);_%2===0?(h(S[A][M+1]),h(S[A+1][M]),h(S[A][M])):(h(S[A][M+1]),h(S[A+1][M+1]),h(S[A+1][M]))}}function c(b){const x=new D;for(let y=0;y<r.length;y+=3)x.x=r[y+0],x.y=r[y+1],x.z=r[y+2],x.normalize().multiplyScalar(b),r[y+0]=x.x,r[y+1]=x.y,r[y+2]=x.z}function d(){const b=new D;for(let x=0;x<r.length;x+=3){b.x=r[x+0],b.y=r[x+1],b.z=r[x+2];const y=p(b)/2/Math.PI+.5,C=g(b)/Math.PI+.5;a.push(y,1-C)}m(),f()}function f(){for(let b=0;b<a.length;b+=6){const x=a[b+0],y=a[b+2],C=a[b+4],w=Math.max(x,y,C),S=Math.min(x,y,C);w>.9&&S<.1&&(x<.2&&(a[b+0]+=1),y<.2&&(a[b+2]+=1),C<.2&&(a[b+4]+=1))}}function h(b){r.push(b.x,b.y,b.z)}function u(b,x){const y=b*3;x.x=t[y+0],x.y=t[y+1],x.z=t[y+2]}function m(){const b=new D,x=new D,y=new D,C=new D,w=new Pt,S=new Pt,A=new Pt;for(let _=0,M=0;_<r.length;_+=9,M+=6){b.set(r[_+0],r[_+1],r[_+2]),x.set(r[_+3],r[_+4],r[_+5]),y.set(r[_+6],r[_+7],r[_+8]),w.set(a[M+0],a[M+1]),S.set(a[M+2],a[M+3]),A.set(a[M+4],a[M+5]),C.copy(b).add(x).add(y).divideScalar(3);const T=p(C);v(w,M+0,b,T),v(S,M+2,x,T),v(A,M+4,y,T)}}function v(b,x,y,C){C<0&&b.x===1&&(a[x]=b.x-1),y.x===0&&y.z===0&&(a[x]=C/2/Math.PI+.5)}function p(b){return Math.atan2(b.z,-b.x)}function g(b){return Math.atan2(-b.y,Math.sqrt(b.x*b.x+b.z*b.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new kr(t.vertices,t.indices,t.radius,t.details)}}class Ka extends kr{constructor(t=1,e=0){const n=(1+Math.sqrt(5))/2,i=1/n,r=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-i,-n,0,-i,n,0,i,-n,0,i,n,-i,-n,0,-i,n,0,i,-n,0,i,n,0,-n,0,-i,n,0,-i,-n,0,i,n,0,i],a=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(r,a,t,e),this.type="DodecahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new Ka(t.radius,t.detail)}}class zd extends Xc{constructor(t){super(t),this.uuid=ms(),this.type="Shape",this.holes=[]}getPointsHoles(t){const e=[];for(let n=0,i=this.holes.length;n<i;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){const i=t.holes[e];this.holes.push(i.clone())}return this}toJSON(){const t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){const i=this.holes[e];t.holes.push(i.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){const i=t.holes[e];this.holes.push(new Xc().fromJSON(i))}return this}}class Q0{static triangulate(t,e,n=2){const i=e&&e.length,r=i?e[0]*n:t.length;let a=Bd(t,0,r,n,!0);const o=[];if(!a||a.next===a.prev)return o;let l,c,d,f,h,u,m;if(i&&(a=rf(t,e,a,n)),t.length>80*n){l=d=t[0],c=f=t[1];for(let v=n;v<r;v+=n)h=t[v],u=t[v+1],h<l&&(l=h),u<c&&(c=u),h>d&&(d=h),u>f&&(f=u);m=Math.max(d-l,f-c),m=m!==0?32767/m:0}return Cr(a,o,n,l,c,m,0),o}}function Bd(s,t,e,n,i){let r,a;if(i===gf(s,t,e,n)>0)for(r=t;r<e;r+=n)a=qc(r,s[r],s[r+1],a);else for(r=e-n;r>=t;r-=n)a=qc(r,s[r],s[r+1],a);return a&&ja(a,a.next)&&(Pr(a),a=a.next),a}function fs(s,t){if(!s)return s;t||(t=s);let e=s,n;do if(n=!1,!e.steiner&&(ja(e,e.next)||Ie(e.prev,e,e.next)===0)){if(Pr(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function Cr(s,t,e,n,i,r,a){if(!s)return;!a&&r&&hf(s,n,i,r);let o=s,l,c;for(;s.prev!==s.next;){if(l=s.prev,c=s.next,r?ef(s,n,i,r):tf(s)){t.push(l.i/e|0),t.push(s.i/e|0),t.push(c.i/e|0),Pr(s),s=c.next,o=c.next;continue}if(s=c,s===o){a?a===1?(s=nf(fs(s),t,e),Cr(s,t,e,n,i,r,2)):a===2&&sf(s,t,e,n,i,r):Cr(fs(s),t,e,n,i,r,1);break}}}function tf(s){const t=s.prev,e=s,n=s.next;if(Ie(t,e,n)>=0)return!1;const i=t.x,r=e.x,a=n.x,o=t.y,l=e.y,c=n.y,d=i<r?i<a?i:a:r<a?r:a,f=o<l?o<c?o:c:l<c?l:c,h=i>r?i>a?i:a:r>a?r:a,u=o>l?o>c?o:c:l>c?l:c;let m=n.next;for(;m!==t;){if(m.x>=d&&m.x<=h&&m.y>=f&&m.y<=u&&Hs(i,o,r,l,a,c,m.x,m.y)&&Ie(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function ef(s,t,e,n){const i=s.prev,r=s,a=s.next;if(Ie(i,r,a)>=0)return!1;const o=i.x,l=r.x,c=a.x,d=i.y,f=r.y,h=a.y,u=o<l?o<c?o:c:l<c?l:c,m=d<f?d<h?d:h:f<h?f:h,v=o>l?o>c?o:c:l>c?l:c,p=d>f?d>h?d:h:f>h?f:h,g=Nl(u,m,t,e,n),b=Nl(v,p,t,e,n);let x=s.prevZ,y=s.nextZ;for(;x&&x.z>=g&&y&&y.z<=b;){if(x.x>=u&&x.x<=v&&x.y>=m&&x.y<=p&&x!==i&&x!==a&&Hs(o,d,l,f,c,h,x.x,x.y)&&Ie(x.prev,x,x.next)>=0||(x=x.prevZ,y.x>=u&&y.x<=v&&y.y>=m&&y.y<=p&&y!==i&&y!==a&&Hs(o,d,l,f,c,h,y.x,y.y)&&Ie(y.prev,y,y.next)>=0))return!1;y=y.nextZ}for(;x&&x.z>=g;){if(x.x>=u&&x.x<=v&&x.y>=m&&x.y<=p&&x!==i&&x!==a&&Hs(o,d,l,f,c,h,x.x,x.y)&&Ie(x.prev,x,x.next)>=0)return!1;x=x.prevZ}for(;y&&y.z<=b;){if(y.x>=u&&y.x<=v&&y.y>=m&&y.y<=p&&y!==i&&y!==a&&Hs(o,d,l,f,c,h,y.x,y.y)&&Ie(y.prev,y,y.next)>=0)return!1;y=y.nextZ}return!0}function nf(s,t,e){let n=s;do{const i=n.prev,r=n.next.next;!ja(i,r)&&Od(i,n,n.next,r)&&Rr(i,r)&&Rr(r,i)&&(t.push(i.i/e|0),t.push(n.i/e|0),t.push(r.i/e|0),Pr(n),Pr(n.next),n=s=r),n=n.next}while(n!==s);return fs(n)}function sf(s,t,e,n,i,r){let a=s;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&ff(a,o)){let l=Hd(a,o);a=fs(a,a.next),l=fs(l,l.next),Cr(a,t,e,n,i,r,0),Cr(l,t,e,n,i,r,0);return}o=o.next}a=a.next}while(a!==s)}function rf(s,t,e,n){const i=[];let r,a,o,l,c;for(r=0,a=t.length;r<a;r++)o=t[r]*n,l=r<a-1?t[r+1]*n:s.length,c=Bd(s,o,l,n,!1),c===c.next&&(c.steiner=!0),i.push(uf(c));for(i.sort(af),r=0;r<i.length;r++)e=of(i[r],e);return e}function af(s,t){return s.x-t.x}function of(s,t){const e=lf(s,t);if(!e)return t;const n=Hd(e,s);return fs(n,n.next),fs(e,e.next)}function lf(s,t){let e=t,n=-1/0,i;const r=s.x,a=s.y;do{if(a<=e.y&&a>=e.next.y&&e.next.y!==e.y){const h=e.x+(a-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(h<=r&&h>n&&(n=h,i=e.x<e.next.x?e:e.next,h===r))return i}e=e.next}while(e!==t);if(!i)return null;const o=i,l=i.x,c=i.y;let d=1/0,f;e=i;do r>=e.x&&e.x>=l&&r!==e.x&&Hs(a<c?r:n,a,l,c,a<c?n:r,a,e.x,e.y)&&(f=Math.abs(a-e.y)/(r-e.x),Rr(e,s)&&(f<d||f===d&&(e.x>i.x||e.x===i.x&&cf(i,e)))&&(i=e,d=f)),e=e.next;while(e!==o);return i}function cf(s,t){return Ie(s.prev,s,t.prev)<0&&Ie(t.next,s,s.next)<0}function hf(s,t,e,n){let i=s;do i.z===0&&(i.z=Nl(i.x,i.y,t,e,n)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==s);i.prevZ.nextZ=null,i.prevZ=null,df(i)}function df(s){let t,e,n,i,r,a,o,l,c=1;do{for(e=s,s=null,r=null,a=0;e;){for(a++,n=e,o=0,t=0;t<c&&(o++,n=n.nextZ,!!n);t++);for(l=c;o>0||l>0&&n;)o!==0&&(l===0||!n||e.z<=n.z)?(i=e,e=e.nextZ,o--):(i=n,n=n.nextZ,l--),r?r.nextZ=i:s=i,i.prevZ=r,r=i;e=n}r.nextZ=null,c*=2}while(a>1);return s}function Nl(s,t,e,n,i){return s=(s-e)*i|0,t=(t-n)*i|0,s=(s|s<<8)&16711935,s=(s|s<<4)&252645135,s=(s|s<<2)&858993459,s=(s|s<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,s|t<<1}function uf(s){let t=s,e=s;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==s);return e}function Hs(s,t,e,n,i,r,a,o){return(i-a)*(t-o)>=(s-a)*(r-o)&&(s-a)*(n-o)>=(e-a)*(t-o)&&(e-a)*(r-o)>=(i-a)*(n-o)}function ff(s,t){return s.next.i!==t.i&&s.prev.i!==t.i&&!pf(s,t)&&(Rr(s,t)&&Rr(t,s)&&mf(s,t)&&(Ie(s.prev,s,t.prev)||Ie(s,t.prev,t))||ja(s,t)&&Ie(s.prev,s,s.next)>0&&Ie(t.prev,t,t.next)>0)}function Ie(s,t,e){return(t.y-s.y)*(e.x-t.x)-(t.x-s.x)*(e.y-t.y)}function ja(s,t){return s.x===t.x&&s.y===t.y}function Od(s,t,e,n){const i=ra(Ie(s,t,e)),r=ra(Ie(s,t,n)),a=ra(Ie(e,n,s)),o=ra(Ie(e,n,t));return!!(i!==r&&a!==o||i===0&&sa(s,e,t)||r===0&&sa(s,n,t)||a===0&&sa(e,s,n)||o===0&&sa(e,t,n))}function sa(s,t,e){return t.x<=Math.max(s.x,e.x)&&t.x>=Math.min(s.x,e.x)&&t.y<=Math.max(s.y,e.y)&&t.y>=Math.min(s.y,e.y)}function ra(s){return s>0?1:s<0?-1:0}function pf(s,t){let e=s;do{if(e.i!==s.i&&e.next.i!==s.i&&e.i!==t.i&&e.next.i!==t.i&&Od(e,e.next,s,t))return!0;e=e.next}while(e!==s);return!1}function Rr(s,t){return Ie(s.prev,s,s.next)<0?Ie(s,t,s.next)>=0&&Ie(s,s.prev,t)>=0:Ie(s,t,s.prev)<0||Ie(s,s.next,t)<0}function mf(s,t){let e=s,n=!1;const i=(s.x+t.x)/2,r=(s.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&i<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==s);return n}function Hd(s,t){const e=new zl(s.i,s.x,s.y),n=new zl(t.i,t.x,t.y),i=s.next,r=t.prev;return s.next=t,t.prev=s,e.next=i,i.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function qc(s,t,e,n){const i=new zl(s,t,e);return n?(i.next=n.next,i.prev=n,n.next.prev=i,n.next=i):(i.prev=i,i.next=i),i}function Pr(s){s.next.prev=s.prev,s.prev.next=s.next,s.prevZ&&(s.prevZ.nextZ=s.nextZ),s.nextZ&&(s.nextZ.prevZ=s.prevZ)}function zl(s,t,e){this.i=s,this.x=t,this.y=e,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function gf(s,t,e,n){let i=0;for(let r=t,a=e-n;r<e;r+=n)i+=(s[a]-s[r])*(s[r+1]+s[a+1]),a=r;return i}class Sr{static area(t){const e=t.length;let n=0;for(let i=e-1,r=0;r<e;i=r++)n+=t[i].x*t[r].y-t[r].x*t[i].y;return n*.5}static isClockWise(t){return Sr.area(t)<0}static triangulateShape(t,e){const n=[],i=[],r=[];$c(t),Yc(n,t);let a=t.length;e.forEach($c);for(let l=0;l<e.length;l++)i.push(a),a+=e[l].length,Yc(n,e[l]);const o=Q0.triangulate(n,i);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}}function $c(s){const t=s.length;t>2&&s[t-1].equals(s[0])&&s.pop()}function Yc(s,t){for(let e=0;e<t.length;e++)s.push(t[e].x),s.push(t[e].y)}class lc extends be{constructor(t=new zd([new Pt(.5,.5),new Pt(-.5,.5),new Pt(-.5,-.5),new Pt(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];const n=this,i=[],r=[];for(let o=0,l=t.length;o<l;o++){const c=t[o];a(c)}this.setAttribute("position",new Jt(i,3)),this.setAttribute("uv",new Jt(r,2)),this.computeVertexNormals();function a(o){const l=[],c=e.curveSegments!==void 0?e.curveSegments:12,d=e.steps!==void 0?e.steps:1,f=e.depth!==void 0?e.depth:1;let h=e.bevelEnabled!==void 0?e.bevelEnabled:!0,u=e.bevelThickness!==void 0?e.bevelThickness:.2,m=e.bevelSize!==void 0?e.bevelSize:u-.1,v=e.bevelOffset!==void 0?e.bevelOffset:0,p=e.bevelSegments!==void 0?e.bevelSegments:3;const g=e.extrudePath,b=e.UVGenerator!==void 0?e.UVGenerator:vf;let x,y=!1,C,w,S,A;g&&(x=g.getSpacedPoints(d),y=!0,h=!1,C=g.computeFrenetFrames(d,!1),w=new D,S=new D,A=new D),h||(p=0,u=0,m=0,v=0);const _=o.extractPoints(c);let M=_.shape;const T=_.holes;if(!Sr.isClockWise(M)){M=M.reverse();for(let J=0,Y=T.length;J<Y;J++){const L=T[J];Sr.isClockWise(L)&&(T[J]=L.reverse())}}const B=Sr.triangulateShape(M,T),V=M;for(let J=0,Y=T.length;J<Y;J++){const L=T[J];M=M.concat(L)}function O(J,Y,L){return Y||console.error("THREE.ExtrudeGeometry: vec does not exist"),J.clone().addScaledVector(Y,L)}const z=M.length,H=B.length;function N(J,Y,L){let yt,ct,xt;const wt=J.x-Y.x,Vt=J.y-Y.y,Et=L.x-J.x,U=L.y-J.y,E=wt*wt+Vt*Vt,Z=wt*U-Vt*Et;if(Math.abs(Z)>Number.EPSILON){const ht=Math.sqrt(E),pt=Math.sqrt(Et*Et+U*U),nt=Y.x-Vt/ht,Ft=Y.y+wt/ht,Rt=L.x-U/pt,kt=L.y+Et/pt,rt=((Rt-nt)*U-(kt-Ft)*Et)/(wt*U-Vt*Et);yt=nt+wt*rt-J.x,ct=Ft+Vt*rt-J.y;const K=yt*yt+ct*ct;if(K<=2)return new Pt(yt,ct);xt=Math.sqrt(K/2)}else{let ht=!1;wt>Number.EPSILON?Et>Number.EPSILON&&(ht=!0):wt<-Number.EPSILON?Et<-Number.EPSILON&&(ht=!0):Math.sign(Vt)===Math.sign(U)&&(ht=!0),ht?(yt=-Vt,ct=wt,xt=Math.sqrt(E)):(yt=wt,ct=Vt,xt=Math.sqrt(E/2))}return new Pt(yt/xt,ct/xt)}const Q=[];for(let J=0,Y=V.length,L=Y-1,yt=J+1;J<Y;J++,L++,yt++)L===Y&&(L=0),yt===Y&&(yt=0),Q[J]=N(V[J],V[L],V[yt]);const X=[];let et,lt=Q.concat();for(let J=0,Y=T.length;J<Y;J++){const L=T[J];et=[];for(let yt=0,ct=L.length,xt=ct-1,wt=yt+1;yt<ct;yt++,xt++,wt++)xt===ct&&(xt=0),wt===ct&&(wt=0),et[yt]=N(L[yt],L[xt],L[wt]);X.push(et),lt=lt.concat(et)}for(let J=0;J<p;J++){const Y=J/p,L=u*Math.cos(Y*Math.PI/2),yt=m*Math.sin(Y*Math.PI/2)+v;for(let ct=0,xt=V.length;ct<xt;ct++){const wt=O(V[ct],Q[ct],yt);k(wt.x,wt.y,-L)}for(let ct=0,xt=T.length;ct<xt;ct++){const wt=T[ct];et=X[ct];for(let Vt=0,Et=wt.length;Vt<Et;Vt++){const U=O(wt[Vt],et[Vt],yt);k(U.x,U.y,-L)}}}const vt=m+v;for(let J=0;J<z;J++){const Y=h?O(M[J],lt[J],vt):M[J];y?(S.copy(C.normals[0]).multiplyScalar(Y.x),w.copy(C.binormals[0]).multiplyScalar(Y.y),A.copy(x[0]).add(S).add(w),k(A.x,A.y,A.z)):k(Y.x,Y.y,0)}for(let J=1;J<=d;J++)for(let Y=0;Y<z;Y++){const L=h?O(M[Y],lt[Y],vt):M[Y];y?(S.copy(C.normals[J]).multiplyScalar(L.x),w.copy(C.binormals[J]).multiplyScalar(L.y),A.copy(x[J]).add(S).add(w),k(A.x,A.y,A.z)):k(L.x,L.y,f/d*J)}for(let J=p-1;J>=0;J--){const Y=J/p,L=u*Math.cos(Y*Math.PI/2),yt=m*Math.sin(Y*Math.PI/2)+v;for(let ct=0,xt=V.length;ct<xt;ct++){const wt=O(V[ct],Q[ct],yt);k(wt.x,wt.y,f+L)}for(let ct=0,xt=T.length;ct<xt;ct++){const wt=T[ct];et=X[ct];for(let Vt=0,Et=wt.length;Vt<Et;Vt++){const U=O(wt[Vt],et[Vt],yt);y?k(U.x,U.y+x[d-1].y,x[d-1].x+L):k(U.x,U.y,f+L)}}}I(),q();function I(){const J=i.length/3;if(h){let Y=0,L=z*Y;for(let yt=0;yt<H;yt++){const ct=B[yt];W(ct[2]+L,ct[1]+L,ct[0]+L)}Y=d+p*2,L=z*Y;for(let yt=0;yt<H;yt++){const ct=B[yt];W(ct[0]+L,ct[1]+L,ct[2]+L)}}else{for(let Y=0;Y<H;Y++){const L=B[Y];W(L[2],L[1],L[0])}for(let Y=0;Y<H;Y++){const L=B[Y];W(L[0]+z*d,L[1]+z*d,L[2]+z*d)}}n.addGroup(J,i.length/3-J,0)}function q(){const J=i.length/3;let Y=0;tt(V,Y),Y+=V.length;for(let L=0,yt=T.length;L<yt;L++){const ct=T[L];tt(ct,Y),Y+=ct.length}n.addGroup(J,i.length/3-J,1)}function tt(J,Y){let L=J.length;for(;--L>=0;){const yt=L;let ct=L-1;ct<0&&(ct=J.length-1);for(let xt=0,wt=d+p*2;xt<wt;xt++){const Vt=z*xt,Et=z*(xt+1),U=Y+yt+Vt,E=Y+ct+Vt,Z=Y+ct+Et,ht=Y+yt+Et;it(U,E,Z,ht)}}}function k(J,Y,L){l.push(J),l.push(Y),l.push(L)}function W(J,Y,L){ft(J),ft(Y),ft(L);const yt=i.length/3,ct=b.generateTopUV(n,i,yt-3,yt-2,yt-1);Mt(ct[0]),Mt(ct[1]),Mt(ct[2])}function it(J,Y,L,yt){ft(J),ft(Y),ft(yt),ft(Y),ft(L),ft(yt);const ct=i.length/3,xt=b.generateSideWallUV(n,i,ct-6,ct-3,ct-2,ct-1);Mt(xt[0]),Mt(xt[1]),Mt(xt[3]),Mt(xt[1]),Mt(xt[2]),Mt(xt[3])}function ft(J){i.push(l[J*3+0]),i.push(l[J*3+1]),i.push(l[J*3+2])}function Mt(J){r.push(J.x),r.push(J.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes,n=this.parameters.options;return bf(e,n,t)}static fromJSON(t,e){const n=[];for(let r=0,a=t.shapes.length;r<a;r++){const o=e[t.shapes[r]];n.push(o)}const i=t.options.extrudePath;return i!==void 0&&(t.options.extrudePath=new Fl[i.type]().fromJSON(i)),new lc(n,t.options)}}const vf={generateTopUV:function(s,t,e,n,i){const r=t[e*3],a=t[e*3+1],o=t[n*3],l=t[n*3+1],c=t[i*3],d=t[i*3+1];return[new Pt(r,a),new Pt(o,l),new Pt(c,d)]},generateSideWallUV:function(s,t,e,n,i,r){const a=t[e*3],o=t[e*3+1],l=t[e*3+2],c=t[n*3],d=t[n*3+1],f=t[n*3+2],h=t[i*3],u=t[i*3+1],m=t[i*3+2],v=t[r*3],p=t[r*3+1],g=t[r*3+2];return Math.abs(o-d)<Math.abs(a-c)?[new Pt(a,1-l),new Pt(c,1-f),new Pt(h,1-m),new Pt(v,1-g)]:[new Pt(o,1-l),new Pt(d,1-f),new Pt(u,1-m),new Pt(p,1-g)]}};function bf(s,t,e){if(e.shapes=[],Array.isArray(s))for(let n=0,i=s.length;n<i;n++){const r=s[n];e.shapes.push(r.uuid)}else e.shapes.push(s.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}class ci extends kr{constructor(t=1,e=0){const n=(1+Math.sqrt(5))/2,i=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(i,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new ci(t.radius,t.detail)}}class Ja extends kr{constructor(t=1,e=0){const n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],i=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,i,t,e),this.type="OctahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new Ja(t.radius,t.detail)}}class Dr extends be{constructor(t=1,e=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:i};const r=t/2,a=e/2,o=Math.floor(n),l=Math.floor(i),c=o+1,d=l+1,f=t/o,h=e/l,u=[],m=[],v=[],p=[];for(let g=0;g<d;g++){const b=g*h-a;for(let x=0;x<c;x++){const y=x*f-r;m.push(y,-b,0),v.push(0,0,1),p.push(x/o),p.push(1-g/l)}}for(let g=0;g<l;g++)for(let b=0;b<o;b++){const x=b+c*g,y=b+c*(g+1),C=b+1+c*(g+1),w=b+1+c*g;u.push(x,y,w),u.push(y,C,w)}this.setIndex(u),this.setAttribute("position",new Jt(m,3)),this.setAttribute("normal",new Jt(v,3)),this.setAttribute("uv",new Jt(p,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Dr(t.width,t.height,t.widthSegments,t.heightSegments)}}class cc extends be{constructor(t=1,e=32,n=16,i=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:i,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));const l=Math.min(a+o,Math.PI);let c=0;const d=[],f=new D,h=new D,u=[],m=[],v=[],p=[];for(let g=0;g<=n;g++){const b=[],x=g/n;let y=0;g===0&&a===0?y=.5/e:g===n&&l===Math.PI&&(y=-.5/e);for(let C=0;C<=e;C++){const w=C/e;f.x=-t*Math.cos(i+w*r)*Math.sin(a+x*o),f.y=t*Math.cos(a+x*o),f.z=t*Math.sin(i+w*r)*Math.sin(a+x*o),m.push(f.x,f.y,f.z),h.copy(f).normalize(),v.push(h.x,h.y,h.z),p.push(w+y,1-x),b.push(c++)}d.push(b)}for(let g=0;g<n;g++)for(let b=0;b<e;b++){const x=d[g][b+1],y=d[g][b],C=d[g+1][b],w=d[g+1][b+1];(g!==0||a>0)&&u.push(x,y,w),(g!==n-1||l<Math.PI)&&u.push(y,C,w)}this.setIndex(u),this.setAttribute("position",new Jt(m,3)),this.setAttribute("normal",new Jt(v,3)),this.setAttribute("uv",new Jt(p,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new cc(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class Ha extends be{constructor(t=1,e=.4,n=12,i=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:i,arc:r},n=Math.floor(n),i=Math.floor(i);const a=[],o=[],l=[],c=[],d=new D,f=new D,h=new D;for(let u=0;u<=n;u++)for(let m=0;m<=i;m++){const v=m/i*r,p=u/n*Math.PI*2;f.x=(t+e*Math.cos(p))*Math.cos(v),f.y=(t+e*Math.cos(p))*Math.sin(v),f.z=e*Math.sin(p),o.push(f.x,f.y,f.z),d.x=t*Math.cos(v),d.y=t*Math.sin(v),h.subVectors(f,d).normalize(),l.push(h.x,h.y,h.z),c.push(m/i),c.push(u/n)}for(let u=1;u<=n;u++)for(let m=1;m<=i;m++){const v=(i+1)*u+m-1,p=(i+1)*(u-1)+m-1,g=(i+1)*(u-1)+m,b=(i+1)*u+m;a.push(v,p,b),a.push(p,g,b)}this.setIndex(a),this.setAttribute("position",new Jt(o,3)),this.setAttribute("normal",new Jt(l,3)),this.setAttribute("uv",new Jt(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ha(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}}class xf extends Ye{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class Ce extends ar{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new At(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new At(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=yd,this.normalScale=new Pt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new tn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class yf extends ar{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Uu,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class _f extends ar{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}class hc extends He{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new At(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}}class Mf extends hc{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(He.DEFAULT_UP),this.updateMatrix(),this.groundColor=new At(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}}const Co=new se,Zc=new D,Kc=new D;class Vd{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Pt(512,512),this.map=null,this.mapPass=null,this.matrix=new se,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new ic,this._frameExtents=new Pt(1,1),this._viewportCount=1,this._viewports=[new Oe(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,n=this.matrix;Zc.setFromMatrixPosition(t.matrixWorld),e.position.copy(Zc),Kc.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Kc),e.updateMatrixWorld(),Co.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Co),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Co)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}class Sf extends Vd{constructor(){super(new Rn(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1}updateMatrices(t){const e=this.camera,n=er*2*t.angle*this.focus,i=this.mapSize.width/this.mapSize.height,r=t.distance||e.far;(n!==e.fov||i!==e.aspect||r!==e.far)&&(e.fov=n,e.aspect=i,e.far=r,e.updateProjectionMatrix()),super.updateMatrices(t)}copy(t){return super.copy(t),this.focus=t.focus,this}}class wf extends hc{constructor(t,e,n=0,i=Math.PI/3,r=0,a=2){super(t,e),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(He.DEFAULT_UP),this.updateMatrix(),this.target=new He,this.distance=n,this.angle=i,this.penumbra=r,this.decay=a,this.map=null,this.shadow=new Sf}get power(){return this.intensity*Math.PI}set power(t){this.intensity=t/Math.PI}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.angle=t.angle,this.penumbra=t.penumbra,this.decay=t.decay,this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}class dc extends Pd{constructor(t=-1,e=1,n=1,i=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=i,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,i,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2;let r=n-t,a=n+t,o=i+e,l=i-e;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,d=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=d*this.view.offsetY,l=o-d*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}class Tf extends Vd{constructor(){super(new dc(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Af extends hc{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(He.DEFAULT_UP),this.updateMatrix(),this.target=new He,this.shadow=new Tf}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}class Ef extends Rn{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t,this.index=0}}class Cf{constructor(t=!0){this.autoStart=t,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1}start(){this.startTime=jc(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let t=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){const e=jc();t=(e-this.oldTime)/1e3,this.oldTime=e,this.elapsedTime+=t}return t}}function jc(){return performance.now()}function Jc(s,t,e,n){const i=Rf(n);switch(e){case pd:return s*t;case gd:return s*t;case vd:return s*t*2;case Zl:return s*t/i.components*i.byteLength;case Kl:return s*t/i.components*i.byteLength;case bd:return s*t*2/i.components*i.byteLength;case jl:return s*t*2/i.components*i.byteLength;case md:return s*t*3/i.components*i.byteLength;case ti:return s*t*4/i.components*i.byteLength;case Jl:return s*t*4/i.components*i.byteLength;case Pa:case La:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case ka:case Da:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case hl:case ul:return Math.max(s,16)*Math.max(t,8)/4;case cl:case dl:return Math.max(s,8)*Math.max(t,8)/2;case fl:case pl:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case ml:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case gl:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case vl:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case bl:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case xl:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case yl:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case _l:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case Ml:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case Sl:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case wl:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case Tl:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case Al:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case El:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case Cl:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case Rl:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case Ia:case Pl:case Ll:return Math.ceil(s/4)*Math.ceil(t/4)*16;case xd:case kl:return Math.ceil(s/4)*Math.ceil(t/4)*8;case Dl:case Il:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Rf(s){switch(s){case Ti:case dd:return{byteLength:1,components:1};case Ar:case ud:case oi:return{byteLength:2,components:1};case $l:case Yl:return{byteLength:2,components:4};case us:case ql:case ai:return{byteLength:4,components:1};case fd:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Wl}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Wl);/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function Gd(){let s=null,t=!1,e=null,n=null;function i(r,a){e(r,a),n=s.requestAnimationFrame(i)}return{start:function(){t!==!0&&e!==null&&(n=s.requestAnimationFrame(i),t=!0)},stop:function(){s.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){s=r}}}function Pf(s){const t=new WeakMap;function e(o,l){const c=o.array,d=o.usage,f=c.byteLength,h=s.createBuffer();s.bindBuffer(l,h),s.bufferData(l,c,d),o.onUploadCallback();let u;if(c instanceof Float32Array)u=s.FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?u=s.HALF_FLOAT:u=s.UNSIGNED_SHORT;else if(c instanceof Int16Array)u=s.SHORT;else if(c instanceof Uint32Array)u=s.UNSIGNED_INT;else if(c instanceof Int32Array)u=s.INT;else if(c instanceof Int8Array)u=s.BYTE;else if(c instanceof Uint8Array)u=s.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)u=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:h,type:u,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:f}}function n(o,l,c){const d=l.array,f=l.updateRanges;if(s.bindBuffer(c,o),f.length===0)s.bufferSubData(c,0,d);else{f.sort((u,m)=>u.start-m.start);let h=0;for(let u=1;u<f.length;u++){const m=f[h],v=f[u];v.start<=m.start+m.count+1?m.count=Math.max(m.count,v.start+v.count-m.start):(++h,f[h]=v)}f.length=h+1;for(let u=0,m=f.length;u<m;u++){const v=f[u];s.bufferSubData(c,v.start*d.BYTES_PER_ELEMENT,d,v.start,v.count)}l.clearUpdateRanges()}l.onUploadCallback()}function i(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);const l=t.get(o);l&&(s.deleteBuffer(l.buffer),t.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const d=t.get(o);(!d||d.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const c=t.get(o);if(c===void 0)t.set(o,e(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:i,remove:r,update:a}}var Lf=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,kf=`#ifdef USE_ALPHAHASH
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
#endif`,Df=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,If=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Uf=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Ff=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Nf=`#ifdef USE_AOMAP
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
#endif`,zf=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Bf=`#ifdef USE_BATCHING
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
#endif`,Of=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Hf=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Vf=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Gf=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Wf=`#ifdef USE_IRIDESCENCE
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
#endif`,Xf=`#ifdef USE_BUMPMAP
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
#endif`,qf=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,$f=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Yf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Zf=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Kf=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,jf=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Jf=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Qf=`#if defined( USE_COLOR_ALPHA )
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
#endif`,tp=`#define PI 3.141592653589793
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
} // validated`,ep=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,np=`vec3 transformedNormal = objectNormal;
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
#endif`,ip=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,sp=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,rp=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,ap=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,op="gl_FragColor = linearToOutputTexel( gl_FragColor );",lp=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,cp=`#ifdef USE_ENVMAP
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
#endif`,hp=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,dp=`#ifdef USE_ENVMAP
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
#endif`,up=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,fp=`#ifdef USE_ENVMAP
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
#endif`,pp=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,mp=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,gp=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,vp=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,bp=`#ifdef USE_GRADIENTMAP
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
}`,xp=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,yp=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,_p=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Mp=`uniform bool receiveShadow;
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
#endif`,Sp=`#ifdef USE_ENVMAP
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
#endif`,wp=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Tp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Ap=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Ep=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Cp=`PhysicalMaterial material;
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
#endif`,Rp=`struct PhysicalMaterial {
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
}`,Pp=`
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
#endif`,Lp=`#if defined( RE_IndirectDiffuse )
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
#endif`,kp=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Dp=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Ip=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Up=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Fp=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Np=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,zp=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Bp=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Op=`#if defined( USE_POINTS_UV )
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
#endif`,Hp=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Vp=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Gp=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Wp=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Xp=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,qp=`#ifdef USE_MORPHTARGETS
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
#endif`,$p=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Yp=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Zp=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Kp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,jp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Jp=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Qp=`#ifdef USE_NORMALMAP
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
#endif`,tm=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,em=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,nm=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,im=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,sm=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,rm=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,am=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,om=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,lm=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,cm=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,hm=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,dm=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,um=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,fm=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,pm=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,mm=`float getShadowMask() {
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
}`,gm=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,vm=`#ifdef USE_SKINNING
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
#endif`,bm=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,xm=`#ifdef USE_SKINNING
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
#endif`,ym=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,_m=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Mm=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Sm=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,wm=`#ifdef USE_TRANSMISSION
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
#endif`,Tm=`#ifdef USE_TRANSMISSION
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
#endif`,Am=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Em=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Cm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Rm=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Pm=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Lm=`uniform sampler2D t2D;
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
}`,km=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Dm=`#ifdef ENVMAP_TYPE_CUBE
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
}`,Im=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Um=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Fm=`#include <common>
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
}`,Nm=`#if DEPTH_PACKING == 3200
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
}`,zm=`#define DISTANCE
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
}`,Bm=`#define DISTANCE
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
}`,Om=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Hm=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Vm=`uniform float scale;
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
}`,Gm=`uniform vec3 diffuse;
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
}`,Wm=`#include <common>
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
}`,Xm=`uniform vec3 diffuse;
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
}`,qm=`#define LAMBERT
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
}`,$m=`#define LAMBERT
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
}`,Ym=`#define MATCAP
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
}`,Zm=`#define MATCAP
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
}`,Km=`#define NORMAL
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
}`,jm=`#define NORMAL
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
}`,Jm=`#define PHONG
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
}`,Qm=`#define PHONG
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
}`,tg=`#define STANDARD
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
}`,eg=`#define STANDARD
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
}`,ng=`#define TOON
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
}`,ig=`#define TOON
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
}`,sg=`uniform float size;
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
}`,rg=`uniform vec3 diffuse;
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
}`,ag=`#include <common>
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
}`,og=`uniform vec3 color;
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
}`,lg=`uniform float rotation;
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
}`,cg=`uniform vec3 diffuse;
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
}`,ce={alphahash_fragment:Lf,alphahash_pars_fragment:kf,alphamap_fragment:Df,alphamap_pars_fragment:If,alphatest_fragment:Uf,alphatest_pars_fragment:Ff,aomap_fragment:Nf,aomap_pars_fragment:zf,batching_pars_vertex:Bf,batching_vertex:Of,begin_vertex:Hf,beginnormal_vertex:Vf,bsdfs:Gf,iridescence_fragment:Wf,bumpmap_pars_fragment:Xf,clipping_planes_fragment:qf,clipping_planes_pars_fragment:$f,clipping_planes_pars_vertex:Yf,clipping_planes_vertex:Zf,color_fragment:Kf,color_pars_fragment:jf,color_pars_vertex:Jf,color_vertex:Qf,common:tp,cube_uv_reflection_fragment:ep,defaultnormal_vertex:np,displacementmap_pars_vertex:ip,displacementmap_vertex:sp,emissivemap_fragment:rp,emissivemap_pars_fragment:ap,colorspace_fragment:op,colorspace_pars_fragment:lp,envmap_fragment:cp,envmap_common_pars_fragment:hp,envmap_pars_fragment:dp,envmap_pars_vertex:up,envmap_physical_pars_fragment:Sp,envmap_vertex:fp,fog_vertex:pp,fog_pars_vertex:mp,fog_fragment:gp,fog_pars_fragment:vp,gradientmap_pars_fragment:bp,lightmap_pars_fragment:xp,lights_lambert_fragment:yp,lights_lambert_pars_fragment:_p,lights_pars_begin:Mp,lights_toon_fragment:wp,lights_toon_pars_fragment:Tp,lights_phong_fragment:Ap,lights_phong_pars_fragment:Ep,lights_physical_fragment:Cp,lights_physical_pars_fragment:Rp,lights_fragment_begin:Pp,lights_fragment_maps:Lp,lights_fragment_end:kp,logdepthbuf_fragment:Dp,logdepthbuf_pars_fragment:Ip,logdepthbuf_pars_vertex:Up,logdepthbuf_vertex:Fp,map_fragment:Np,map_pars_fragment:zp,map_particle_fragment:Bp,map_particle_pars_fragment:Op,metalnessmap_fragment:Hp,metalnessmap_pars_fragment:Vp,morphinstance_vertex:Gp,morphcolor_vertex:Wp,morphnormal_vertex:Xp,morphtarget_pars_vertex:qp,morphtarget_vertex:$p,normal_fragment_begin:Yp,normal_fragment_maps:Zp,normal_pars_fragment:Kp,normal_pars_vertex:jp,normal_vertex:Jp,normalmap_pars_fragment:Qp,clearcoat_normal_fragment_begin:tm,clearcoat_normal_fragment_maps:em,clearcoat_pars_fragment:nm,iridescence_pars_fragment:im,opaque_fragment:sm,packing:rm,premultiplied_alpha_fragment:am,project_vertex:om,dithering_fragment:lm,dithering_pars_fragment:cm,roughnessmap_fragment:hm,roughnessmap_pars_fragment:dm,shadowmap_pars_fragment:um,shadowmap_pars_vertex:fm,shadowmap_vertex:pm,shadowmask_pars_fragment:mm,skinbase_vertex:gm,skinning_pars_vertex:vm,skinning_vertex:bm,skinnormal_vertex:xm,specularmap_fragment:ym,specularmap_pars_fragment:_m,tonemapping_fragment:Mm,tonemapping_pars_fragment:Sm,transmission_fragment:wm,transmission_pars_fragment:Tm,uv_pars_fragment:Am,uv_pars_vertex:Em,uv_vertex:Cm,worldpos_vertex:Rm,background_vert:Pm,background_frag:Lm,backgroundCube_vert:km,backgroundCube_frag:Dm,cube_vert:Im,cube_frag:Um,depth_vert:Fm,depth_frag:Nm,distanceRGBA_vert:zm,distanceRGBA_frag:Bm,equirect_vert:Om,equirect_frag:Hm,linedashed_vert:Vm,linedashed_frag:Gm,meshbasic_vert:Wm,meshbasic_frag:Xm,meshlambert_vert:qm,meshlambert_frag:$m,meshmatcap_vert:Ym,meshmatcap_frag:Zm,meshnormal_vert:Km,meshnormal_frag:jm,meshphong_vert:Jm,meshphong_frag:Qm,meshphysical_vert:tg,meshphysical_frag:eg,meshtoon_vert:ng,meshtoon_frag:ig,points_vert:sg,points_frag:rg,shadow_vert:ag,shadow_frag:og,sprite_vert:lg,sprite_frag:cg},Bt={common:{diffuse:{value:new At(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new ae},alphaMap:{value:null},alphaMapTransform:{value:new ae},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new ae}},envmap:{envMap:{value:null},envMapRotation:{value:new ae},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new ae}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new ae}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new ae},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new ae},normalScale:{value:new Pt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new ae},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new ae}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new ae}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new ae}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new At(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new At(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new ae},alphaTest:{value:0},uvTransform:{value:new ae}},sprite:{diffuse:{value:new At(16777215)},opacity:{value:1},center:{value:new Pt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new ae},alphaMap:{value:null},alphaMapTransform:{value:new ae},alphaTest:{value:0}}},ii={basic:{uniforms:gn([Bt.common,Bt.specularmap,Bt.envmap,Bt.aomap,Bt.lightmap,Bt.fog]),vertexShader:ce.meshbasic_vert,fragmentShader:ce.meshbasic_frag},lambert:{uniforms:gn([Bt.common,Bt.specularmap,Bt.envmap,Bt.aomap,Bt.lightmap,Bt.emissivemap,Bt.bumpmap,Bt.normalmap,Bt.displacementmap,Bt.fog,Bt.lights,{emissive:{value:new At(0)}}]),vertexShader:ce.meshlambert_vert,fragmentShader:ce.meshlambert_frag},phong:{uniforms:gn([Bt.common,Bt.specularmap,Bt.envmap,Bt.aomap,Bt.lightmap,Bt.emissivemap,Bt.bumpmap,Bt.normalmap,Bt.displacementmap,Bt.fog,Bt.lights,{emissive:{value:new At(0)},specular:{value:new At(1118481)},shininess:{value:30}}]),vertexShader:ce.meshphong_vert,fragmentShader:ce.meshphong_frag},standard:{uniforms:gn([Bt.common,Bt.envmap,Bt.aomap,Bt.lightmap,Bt.emissivemap,Bt.bumpmap,Bt.normalmap,Bt.displacementmap,Bt.roughnessmap,Bt.metalnessmap,Bt.fog,Bt.lights,{emissive:{value:new At(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ce.meshphysical_vert,fragmentShader:ce.meshphysical_frag},toon:{uniforms:gn([Bt.common,Bt.aomap,Bt.lightmap,Bt.emissivemap,Bt.bumpmap,Bt.normalmap,Bt.displacementmap,Bt.gradientmap,Bt.fog,Bt.lights,{emissive:{value:new At(0)}}]),vertexShader:ce.meshtoon_vert,fragmentShader:ce.meshtoon_frag},matcap:{uniforms:gn([Bt.common,Bt.bumpmap,Bt.normalmap,Bt.displacementmap,Bt.fog,{matcap:{value:null}}]),vertexShader:ce.meshmatcap_vert,fragmentShader:ce.meshmatcap_frag},points:{uniforms:gn([Bt.points,Bt.fog]),vertexShader:ce.points_vert,fragmentShader:ce.points_frag},dashed:{uniforms:gn([Bt.common,Bt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ce.linedashed_vert,fragmentShader:ce.linedashed_frag},depth:{uniforms:gn([Bt.common,Bt.displacementmap]),vertexShader:ce.depth_vert,fragmentShader:ce.depth_frag},normal:{uniforms:gn([Bt.common,Bt.bumpmap,Bt.normalmap,Bt.displacementmap,{opacity:{value:1}}]),vertexShader:ce.meshnormal_vert,fragmentShader:ce.meshnormal_frag},sprite:{uniforms:gn([Bt.sprite,Bt.fog]),vertexShader:ce.sprite_vert,fragmentShader:ce.sprite_frag},background:{uniforms:{uvTransform:{value:new ae},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ce.background_vert,fragmentShader:ce.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new ae}},vertexShader:ce.backgroundCube_vert,fragmentShader:ce.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ce.cube_vert,fragmentShader:ce.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ce.equirect_vert,fragmentShader:ce.equirect_frag},distanceRGBA:{uniforms:gn([Bt.common,Bt.displacementmap,{referencePosition:{value:new D},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ce.distanceRGBA_vert,fragmentShader:ce.distanceRGBA_frag},shadow:{uniforms:gn([Bt.lights,Bt.fog,{color:{value:new At(0)},opacity:{value:1}}]),vertexShader:ce.shadow_vert,fragmentShader:ce.shadow_frag}};ii.physical={uniforms:gn([ii.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new ae},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new ae},clearcoatNormalScale:{value:new Pt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new ae},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new ae},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new ae},sheen:{value:0},sheenColor:{value:new At(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new ae},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new ae},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new ae},transmissionSamplerSize:{value:new Pt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new ae},attenuationDistance:{value:0},attenuationColor:{value:new At(0)},specularColor:{value:new At(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new ae},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new ae},anisotropyVector:{value:new Pt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new ae}}]),vertexShader:ce.meshphysical_vert,fragmentShader:ce.meshphysical_frag};const aa={r:0,b:0,g:0},Ki=new tn,hg=new se;function dg(s,t,e,n,i,r,a){const o=new At(0);let l=r===!0?0:1,c,d,f=null,h=0,u=null;function m(x){let y=x.isScene===!0?x.background:null;return y&&y.isTexture&&(y=(x.backgroundBlurriness>0?e:t).get(y)),y}function v(x){let y=!1;const C=m(x);C===null?g(o,l):C&&C.isColor&&(g(C,1),y=!0);const w=s.xr.getEnvironmentBlendMode();w==="additive"?n.buffers.color.setClear(0,0,0,1,a):w==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(s.autoClear||y)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function p(x,y){const C=m(y);C&&(C.isCubeTexture||C.mapping===Za)?(d===void 0&&(d=new Yt(new Ee(1,1,1),new Ye({name:"BackgroundCubeMaterial",uniforms:nr(ii.backgroundCube.uniforms),vertexShader:ii.backgroundCube.vertexShader,fragmentShader:ii.backgroundCube.fragmentShader,side:vn,depthTest:!1,depthWrite:!1,fog:!1})),d.geometry.deleteAttribute("normal"),d.geometry.deleteAttribute("uv"),d.onBeforeRender=function(w,S,A){this.matrixWorld.copyPosition(A.matrixWorld)},Object.defineProperty(d.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(d)),Ki.copy(y.backgroundRotation),Ki.x*=-1,Ki.y*=-1,Ki.z*=-1,C.isCubeTexture&&C.isRenderTargetTexture===!1&&(Ki.y*=-1,Ki.z*=-1),d.material.uniforms.envMap.value=C,d.material.uniforms.flipEnvMap.value=C.isCubeTexture&&C.isRenderTargetTexture===!1?-1:1,d.material.uniforms.backgroundBlurriness.value=y.backgroundBlurriness,d.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,d.material.uniforms.backgroundRotation.value.setFromMatrix4(hg.makeRotationFromEuler(Ki)),d.material.toneMapped=pe.getTransfer(C.colorSpace)!==_e,(f!==C||h!==C.version||u!==s.toneMapping)&&(d.material.needsUpdate=!0,f=C,h=C.version,u=s.toneMapping),d.layers.enableAll(),x.unshift(d,d.geometry,d.material,0,0,null)):C&&C.isTexture&&(c===void 0&&(c=new Yt(new Dr(2,2),new Ye({name:"BackgroundMaterial",uniforms:nr(ii.background.uniforms),vertexShader:ii.background.vertexShader,fragmentShader:ii.background.fragmentShader,side:Gi,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(c)),c.material.uniforms.t2D.value=C,c.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,c.material.toneMapped=pe.getTransfer(C.colorSpace)!==_e,C.matrixAutoUpdate===!0&&C.updateMatrix(),c.material.uniforms.uvTransform.value.copy(C.matrix),(f!==C||h!==C.version||u!==s.toneMapping)&&(c.material.needsUpdate=!0,f=C,h=C.version,u=s.toneMapping),c.layers.enableAll(),x.unshift(c,c.geometry,c.material,0,0,null))}function g(x,y){x.getRGB(aa,Rd(s)),n.buffers.color.setClear(aa.r,aa.g,aa.b,y,a)}function b(){d!==void 0&&(d.geometry.dispose(),d.material.dispose(),d=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(x,y=1){o.set(x),l=y,g(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(x){l=x,g(o,l)},render:v,addToRenderList:p,dispose:b}}function ug(s,t){const e=s.getParameter(s.MAX_VERTEX_ATTRIBS),n={},i=h(null);let r=i,a=!1;function o(M,T,F,B,V){let O=!1;const z=f(B,F,T);r!==z&&(r=z,c(r.object)),O=u(M,B,F,V),O&&m(M,B,F,V),V!==null&&t.update(V,s.ELEMENT_ARRAY_BUFFER),(O||a)&&(a=!1,y(M,T,F,B),V!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(V).buffer))}function l(){return s.createVertexArray()}function c(M){return s.bindVertexArray(M)}function d(M){return s.deleteVertexArray(M)}function f(M,T,F){const B=F.wireframe===!0;let V=n[M.id];V===void 0&&(V={},n[M.id]=V);let O=V[T.id];O===void 0&&(O={},V[T.id]=O);let z=O[B];return z===void 0&&(z=h(l()),O[B]=z),z}function h(M){const T=[],F=[],B=[];for(let V=0;V<e;V++)T[V]=0,F[V]=0,B[V]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:T,enabledAttributes:F,attributeDivisors:B,object:M,attributes:{},index:null}}function u(M,T,F,B){const V=r.attributes,O=T.attributes;let z=0;const H=F.getAttributes();for(const N in H)if(H[N].location>=0){const X=V[N];let et=O[N];if(et===void 0&&(N==="instanceMatrix"&&M.instanceMatrix&&(et=M.instanceMatrix),N==="instanceColor"&&M.instanceColor&&(et=M.instanceColor)),X===void 0||X.attribute!==et||et&&X.data!==et.data)return!0;z++}return r.attributesNum!==z||r.index!==B}function m(M,T,F,B){const V={},O=T.attributes;let z=0;const H=F.getAttributes();for(const N in H)if(H[N].location>=0){let X=O[N];X===void 0&&(N==="instanceMatrix"&&M.instanceMatrix&&(X=M.instanceMatrix),N==="instanceColor"&&M.instanceColor&&(X=M.instanceColor));const et={};et.attribute=X,X&&X.data&&(et.data=X.data),V[N]=et,z++}r.attributes=V,r.attributesNum=z,r.index=B}function v(){const M=r.newAttributes;for(let T=0,F=M.length;T<F;T++)M[T]=0}function p(M){g(M,0)}function g(M,T){const F=r.newAttributes,B=r.enabledAttributes,V=r.attributeDivisors;F[M]=1,B[M]===0&&(s.enableVertexAttribArray(M),B[M]=1),V[M]!==T&&(s.vertexAttribDivisor(M,T),V[M]=T)}function b(){const M=r.newAttributes,T=r.enabledAttributes;for(let F=0,B=T.length;F<B;F++)T[F]!==M[F]&&(s.disableVertexAttribArray(F),T[F]=0)}function x(M,T,F,B,V,O,z){z===!0?s.vertexAttribIPointer(M,T,F,V,O):s.vertexAttribPointer(M,T,F,B,V,O)}function y(M,T,F,B){v();const V=B.attributes,O=F.getAttributes(),z=T.defaultAttributeValues;for(const H in O){const N=O[H];if(N.location>=0){let Q=V[H];if(Q===void 0&&(H==="instanceMatrix"&&M.instanceMatrix&&(Q=M.instanceMatrix),H==="instanceColor"&&M.instanceColor&&(Q=M.instanceColor)),Q!==void 0){const X=Q.normalized,et=Q.itemSize,lt=t.get(Q);if(lt===void 0)continue;const vt=lt.buffer,I=lt.type,q=lt.bytesPerElement,tt=I===s.INT||I===s.UNSIGNED_INT||Q.gpuType===ql;if(Q.isInterleavedBufferAttribute){const k=Q.data,W=k.stride,it=Q.offset;if(k.isInstancedInterleavedBuffer){for(let ft=0;ft<N.locationSize;ft++)g(N.location+ft,k.meshPerAttribute);M.isInstancedMesh!==!0&&B._maxInstanceCount===void 0&&(B._maxInstanceCount=k.meshPerAttribute*k.count)}else for(let ft=0;ft<N.locationSize;ft++)p(N.location+ft);s.bindBuffer(s.ARRAY_BUFFER,vt);for(let ft=0;ft<N.locationSize;ft++)x(N.location+ft,et/N.locationSize,I,X,W*q,(it+et/N.locationSize*ft)*q,tt)}else{if(Q.isInstancedBufferAttribute){for(let k=0;k<N.locationSize;k++)g(N.location+k,Q.meshPerAttribute);M.isInstancedMesh!==!0&&B._maxInstanceCount===void 0&&(B._maxInstanceCount=Q.meshPerAttribute*Q.count)}else for(let k=0;k<N.locationSize;k++)p(N.location+k);s.bindBuffer(s.ARRAY_BUFFER,vt);for(let k=0;k<N.locationSize;k++)x(N.location+k,et/N.locationSize,I,X,et*q,et/N.locationSize*k*q,tt)}}else if(z!==void 0){const X=z[H];if(X!==void 0)switch(X.length){case 2:s.vertexAttrib2fv(N.location,X);break;case 3:s.vertexAttrib3fv(N.location,X);break;case 4:s.vertexAttrib4fv(N.location,X);break;default:s.vertexAttrib1fv(N.location,X)}}}}b()}function C(){A();for(const M in n){const T=n[M];for(const F in T){const B=T[F];for(const V in B)d(B[V].object),delete B[V];delete T[F]}delete n[M]}}function w(M){if(n[M.id]===void 0)return;const T=n[M.id];for(const F in T){const B=T[F];for(const V in B)d(B[V].object),delete B[V];delete T[F]}delete n[M.id]}function S(M){for(const T in n){const F=n[T];if(F[M.id]===void 0)continue;const B=F[M.id];for(const V in B)d(B[V].object),delete B[V];delete F[M.id]}}function A(){_(),a=!0,r!==i&&(r=i,c(r.object))}function _(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:o,reset:A,resetDefaultState:_,dispose:C,releaseStatesOfGeometry:w,releaseStatesOfProgram:S,initAttributes:v,enableAttribute:p,disableUnusedAttributes:b}}function fg(s,t,e){let n;function i(c){n=c}function r(c,d){s.drawArrays(n,c,d),e.update(d,n,1)}function a(c,d,f){f!==0&&(s.drawArraysInstanced(n,c,d,f),e.update(d,n,f))}function o(c,d,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,d,0,f);let u=0;for(let m=0;m<f;m++)u+=d[m];e.update(u,n,1)}function l(c,d,f,h){if(f===0)return;const u=t.get("WEBGL_multi_draw");if(u===null)for(let m=0;m<c.length;m++)a(c[m],d[m],h[m]);else{u.multiDrawArraysInstancedWEBGL(n,c,0,d,0,h,0,f);let m=0;for(let v=0;v<f;v++)m+=d[v]*h[v];e.update(m,n,1)}}this.setMode=i,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function pg(s,t,e,n){let i;function r(){if(i!==void 0)return i;if(t.has("EXT_texture_filter_anisotropic")===!0){const S=t.get("EXT_texture_filter_anisotropic");i=s.getParameter(S.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function a(S){return!(S!==ti&&n.convert(S)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(S){const A=S===oi&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(S!==Ti&&n.convert(S)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE)&&S!==ai&&!A)}function l(S){if(S==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";S="mediump"}return S==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp";const d=l(c);d!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",d,"instead."),c=d);const f=e.logarithmicDepthBuffer===!0,h=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),u=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),m=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=s.getParameter(s.MAX_TEXTURE_SIZE),p=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),g=s.getParameter(s.MAX_VERTEX_ATTRIBS),b=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),x=s.getParameter(s.MAX_VARYING_VECTORS),y=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),C=m>0,w=s.getParameter(s.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:f,reverseDepthBuffer:h,maxTextures:u,maxVertexTextures:m,maxTextureSize:v,maxCubemapSize:p,maxAttributes:g,maxVertexUniforms:b,maxVaryings:x,maxFragmentUniforms:y,vertexTextures:C,maxSamples:w}}function mg(s){const t=this;let e=null,n=0,i=!1,r=!1;const a=new ss,o=new ae,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(f,h){const u=f.length!==0||h||n!==0||i;return i=h,n=f.length,u},this.beginShadows=function(){r=!0,d(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(f,h){e=d(f,h,0)},this.setState=function(f,h,u){const m=f.clippingPlanes,v=f.clipIntersection,p=f.clipShadows,g=s.get(f);if(!i||m===null||m.length===0||r&&!p)r?d(null):c();else{const b=r?0:n,x=b*4;let y=g.clippingState||null;l.value=y,y=d(m,h,x,u);for(let C=0;C!==x;++C)y[C]=e[C];g.clippingState=y,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=b}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function d(f,h,u,m){const v=f!==null?f.length:0;let p=null;if(v!==0){if(p=l.value,m!==!0||p===null){const g=u+v*4,b=h.matrixWorldInverse;o.getNormalMatrix(b),(p===null||p.length<g)&&(p=new Float32Array(g));for(let x=0,y=u;x!==v;++x,y+=4)a.copy(f[x]).applyMatrix4(b,o),a.normal.toArray(p,y),p[y+3]=a.constant}l.value=p,l.needsUpdate=!0}return t.numPlanes=v,t.numIntersection=0,p}}function gg(s){let t=new WeakMap;function e(a,o){return o===rl?a.mapping=Ks:o===al&&(a.mapping=js),a}function n(a){if(a&&a.isTexture){const o=a.mapping;if(o===rl||o===al)if(t.has(a)){const l=t.get(a).texture;return e(l,a.mapping)}else{const l=a.image;if(l&&l.height>0){const c=new k0(l.height);return c.fromEquirectangularTexture(s,a),t.set(a,c),a.addEventListener("dispose",i),e(c.texture,a.mapping)}else return null}}return a}function i(a){const o=a.target;o.removeEventListener("dispose",i);const l=t.get(o);l!==void 0&&(t.delete(o),l.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}const Vs=4,Qc=[.125,.215,.35,.446,.526,.582],os=20,Ro=new dc,th=new At;let Po=null,Lo=0,ko=0,Do=!1;const rs=(1+Math.sqrt(5))/2,Us=1/rs,eh=[new D(-rs,Us,0),new D(rs,Us,0),new D(-Us,0,rs),new D(Us,0,rs),new D(0,rs,-Us),new D(0,rs,Us),new D(-1,1,-1),new D(1,1,-1),new D(-1,1,1),new D(1,1,1)],vg=new D;class nh{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,i=100,r={}){const{size:a=256,position:o=vg}=r;Po=this._renderer.getRenderTarget(),Lo=this._renderer.getActiveCubeFace(),ko=this._renderer.getActiveMipmapLevel(),Do=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);const l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(t,n,i,l,o),e>0&&this._blur(l,0,0,e),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=rh(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=sh(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(Po,Lo,ko),this._renderer.xr.enabled=Do,t.scissorTest=!1,oa(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===Ks||t.mapping===js?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Po=this._renderer.getRenderTarget(),Lo=this._renderer.getActiveCubeFace(),ko=this._renderer.getActiveMipmapLevel(),Do=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:ri,minFilter:ri,generateMipmaps:!1,type:oi,format:ti,colorSpace:tr,depthBuffer:!1},i=ih(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=ih(t,e,n);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=bg(r)),this._blurMaterial=xg(r,t,e)}return i}_compileMaterial(t){const e=new Yt(this._lodPlanes[0],t);this._renderer.compile(e,Ro)}_sceneToCubeUV(t,e,n,i,r){const l=new Rn(90,1,e,n),c=[1,-1,1,1,1,1],d=[1,1,1,-1,-1,-1],f=this._renderer,h=f.autoClear,u=f.toneMapping;f.getClearColor(th),f.toneMapping=Hi,f.autoClear=!1;const m=new Hn({name:"PMREM.Background",side:vn,depthWrite:!1,depthTest:!1}),v=new Yt(new Ee,m);let p=!1;const g=t.background;g?g.isColor&&(m.color.copy(g),t.background=null,p=!0):(m.color.copy(th),p=!0);for(let b=0;b<6;b++){const x=b%3;x===0?(l.up.set(0,c[b],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+d[b],r.y,r.z)):x===1?(l.up.set(0,0,c[b]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+d[b],r.z)):(l.up.set(0,c[b],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+d[b]));const y=this._cubeSize;oa(i,x*y,b>2?y:0,y,y),f.setRenderTarget(i),p&&f.render(v,l),f.render(t,l)}v.geometry.dispose(),v.material.dispose(),f.toneMapping=u,f.autoClear=h,t.background=g}_textureToCubeUV(t,e){const n=this._renderer,i=t.mapping===Ks||t.mapping===js;i?(this._cubemapMaterial===null&&(this._cubemapMaterial=rh()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=sh());const r=i?this._cubemapMaterial:this._equirectMaterial,a=new Yt(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=t;const l=this._cubeSize;oa(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(a,Ro)}_applyPMREM(t){const e=this._renderer,n=e.autoClear;e.autoClear=!1;const i=this._lodPlanes.length;for(let r=1;r<i;r++){const a=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),o=eh[(i-r-1)%eh.length];this._blur(t,r-1,r,a,o)}e.autoClear=n}_blur(t,e,n,i,r){const a=this._pingPongRenderTarget;this._halfBlur(t,a,e,n,i,"latitudinal",r),this._halfBlur(a,t,n,n,i,"longitudinal",r)}_halfBlur(t,e,n,i,r,a,o){const l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const d=3,f=new Yt(this._lodPlanes[i],c),h=c.uniforms,u=this._sizeLods[n]-1,m=isFinite(r)?Math.PI/(2*u):2*Math.PI/(2*os-1),v=r/m,p=isFinite(r)?1+Math.floor(d*v):os;p>os&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${p} samples when the maximum is set to ${os}`);const g=[];let b=0;for(let S=0;S<os;++S){const A=S/v,_=Math.exp(-A*A/2);g.push(_),S===0?b+=_:S<p&&(b+=2*_)}for(let S=0;S<g.length;S++)g[S]=g[S]/b;h.envMap.value=t.texture,h.samples.value=p,h.weights.value=g,h.latitudinal.value=a==="latitudinal",o&&(h.poleAxis.value=o);const{_lodMax:x}=this;h.dTheta.value=m,h.mipInt.value=x-n;const y=this._sizeLods[i],C=3*y*(i>x-Vs?i-x+Vs:0),w=4*(this._cubeSize-y);oa(e,C,w,3*y,2*y),l.setRenderTarget(e),l.render(f,Ro)}}function bg(s){const t=[],e=[],n=[];let i=s;const r=s-Vs+1+Qc.length;for(let a=0;a<r;a++){const o=Math.pow(2,i);e.push(o);let l=1/o;a>s-Vs?l=Qc[a-s+Vs-1]:a===0&&(l=0),n.push(l);const c=1/(o-2),d=-c,f=1+c,h=[d,d,f,d,f,f,d,d,f,f,d,f],u=6,m=6,v=3,p=2,g=1,b=new Float32Array(v*m*u),x=new Float32Array(p*m*u),y=new Float32Array(g*m*u);for(let w=0;w<u;w++){const S=w%3*2/3-1,A=w>2?0:-1,_=[S,A,0,S+2/3,A,0,S+2/3,A+1,0,S,A,0,S+2/3,A+1,0,S,A+1,0];b.set(_,v*m*w),x.set(h,p*m*w);const M=[w,w,w,w,w,w];y.set(M,g*m*w)}const C=new be;C.setAttribute("position",new Ue(b,v)),C.setAttribute("uv",new Ue(x,p)),C.setAttribute("faceIndex",new Ue(y,g)),t.push(C),i>Vs&&i--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function ih(s,t,e){const n=new On(s,t,e);return n.texture.mapping=Za,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function oa(s,t,e,n,i){s.viewport.set(t,e,n,i),s.scissor.set(t,e,n,i)}function xg(s,t,e){const n=new Float32Array(os),i=new D(0,1,0);return new Ye({name:"SphericalGaussianBlur",defines:{n:os,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${s}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:uc(),fragmentShader:`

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
		`,blending:Si,depthTest:!1,depthWrite:!1})}function sh(){return new Ye({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:uc(),fragmentShader:`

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
		`,blending:Si,depthTest:!1,depthWrite:!1})}function rh(){return new Ye({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:uc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Si,depthTest:!1,depthWrite:!1})}function uc(){return`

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
	`}function yg(s){let t=new WeakMap,e=null;function n(o){if(o&&o.isTexture){const l=o.mapping,c=l===rl||l===al,d=l===Ks||l===js;if(c||d){let f=t.get(o);const h=f!==void 0?f.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==h)return e===null&&(e=new nh(s)),f=c?e.fromEquirectangular(o,f):e.fromCubemap(o,f),f.texture.pmremVersion=o.pmremVersion,t.set(o,f),f.texture;if(f!==void 0)return f.texture;{const u=o.image;return c&&u&&u.height>0||d&&u&&i(u)?(e===null&&(e=new nh(s)),f=c?e.fromEquirectangular(o):e.fromCubemap(o),f.texture.pmremVersion=o.pmremVersion,t.set(o,f),o.addEventListener("dispose",r),f.texture):null}}}return o}function i(o){let l=0;const c=6;for(let d=0;d<c;d++)o[d]!==void 0&&l++;return l===c}function r(o){const l=o.target;l.removeEventListener("dispose",r);const c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function a(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:a}}function _g(s){const t={};function e(n){if(t[n]!==void 0)return t[n];let i;switch(n){case"WEBGL_depth_texture":i=s.getExtension("WEBGL_depth_texture")||s.getExtension("MOZ_WEBGL_depth_texture")||s.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":i=s.getExtension("EXT_texture_filter_anisotropic")||s.getExtension("MOZ_EXT_texture_filter_anisotropic")||s.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":i=s.getExtension("WEBGL_compressed_texture_s3tc")||s.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":i=s.getExtension("WEBGL_compressed_texture_pvrtc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:i=s.getExtension(n)}return t[n]=i,i}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){const i=e(n);return i===null&&is("THREE.WebGLRenderer: "+n+" extension not supported."),i}}}function Mg(s,t,e,n){const i={},r=new WeakMap;function a(f){const h=f.target;h.index!==null&&t.remove(h.index);for(const m in h.attributes)t.remove(h.attributes[m]);h.removeEventListener("dispose",a),delete i[h.id];const u=r.get(h);u&&(t.remove(u),r.delete(h)),n.releaseStatesOfGeometry(h),h.isInstancedBufferGeometry===!0&&delete h._maxInstanceCount,e.memory.geometries--}function o(f,h){return i[h.id]===!0||(h.addEventListener("dispose",a),i[h.id]=!0,e.memory.geometries++),h}function l(f){const h=f.attributes;for(const u in h)t.update(h[u],s.ARRAY_BUFFER)}function c(f){const h=[],u=f.index,m=f.attributes.position;let v=0;if(u!==null){const b=u.array;v=u.version;for(let x=0,y=b.length;x<y;x+=3){const C=b[x+0],w=b[x+1],S=b[x+2];h.push(C,w,w,S,S,C)}}else if(m!==void 0){const b=m.array;v=m.version;for(let x=0,y=b.length/3-1;x<y;x+=3){const C=x+0,w=x+1,S=x+2;h.push(C,w,w,S,S,C)}}else return;const p=new(Md(h)?Cd:Ed)(h,1);p.version=v;const g=r.get(f);g&&t.remove(g),r.set(f,p)}function d(f){const h=r.get(f);if(h){const u=f.index;u!==null&&h.version<u.version&&c(f)}else c(f);return r.get(f)}return{get:o,update:l,getWireframeAttribute:d}}function Sg(s,t,e){let n;function i(h){n=h}let r,a;function o(h){r=h.type,a=h.bytesPerElement}function l(h,u){s.drawElements(n,u,r,h*a),e.update(u,n,1)}function c(h,u,m){m!==0&&(s.drawElementsInstanced(n,u,r,h*a,m),e.update(u,n,m))}function d(h,u,m){if(m===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,u,0,r,h,0,m);let p=0;for(let g=0;g<m;g++)p+=u[g];e.update(p,n,1)}function f(h,u,m,v){if(m===0)return;const p=t.get("WEBGL_multi_draw");if(p===null)for(let g=0;g<h.length;g++)c(h[g]/a,u[g],v[g]);else{p.multiDrawElementsInstancedWEBGL(n,u,0,r,h,0,v,0,m);let g=0;for(let b=0;b<m;b++)g+=u[b]*v[b];e.update(g,n,1)}}this.setMode=i,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=d,this.renderMultiDrawInstances=f}function wg(s){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case s.TRIANGLES:e.triangles+=o*(r/3);break;case s.LINES:e.lines+=o*(r/2);break;case s.LINE_STRIP:e.lines+=o*(r-1);break;case s.LINE_LOOP:e.lines+=o*r;break;case s.POINTS:e.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function i(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:i,update:n}}function Tg(s,t,e){const n=new WeakMap,i=new Oe;function r(a,o,l){const c=a.morphTargetInfluences,d=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,f=d!==void 0?d.length:0;let h=n.get(o);if(h===void 0||h.count!==f){let M=function(){A.dispose(),n.delete(o),o.removeEventListener("dispose",M)};var u=M;h!==void 0&&h.texture.dispose();const m=o.morphAttributes.position!==void 0,v=o.morphAttributes.normal!==void 0,p=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],b=o.morphAttributes.normal||[],x=o.morphAttributes.color||[];let y=0;m===!0&&(y=1),v===!0&&(y=2),p===!0&&(y=3);let C=o.attributes.position.count*y,w=1;C>t.maxTextureSize&&(w=Math.ceil(C/t.maxTextureSize),C=t.maxTextureSize);const S=new Float32Array(C*w*4*f),A=new Sd(S,C,w,f);A.type=ai,A.needsUpdate=!0;const _=y*4;for(let T=0;T<f;T++){const F=g[T],B=b[T],V=x[T],O=C*w*4*T;for(let z=0;z<F.count;z++){const H=z*_;m===!0&&(i.fromBufferAttribute(F,z),S[O+H+0]=i.x,S[O+H+1]=i.y,S[O+H+2]=i.z,S[O+H+3]=0),v===!0&&(i.fromBufferAttribute(B,z),S[O+H+4]=i.x,S[O+H+5]=i.y,S[O+H+6]=i.z,S[O+H+7]=0),p===!0&&(i.fromBufferAttribute(V,z),S[O+H+8]=i.x,S[O+H+9]=i.y,S[O+H+10]=i.z,S[O+H+11]=V.itemSize===4?i.w:1)}}h={count:f,texture:A,size:new Pt(C,w)},n.set(o,h),o.addEventListener("dispose",M)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",a.morphTexture,e);else{let m=0;for(let p=0;p<c.length;p++)m+=c[p];const v=o.morphTargetsRelative?1:1-m;l.getUniforms().setValue(s,"morphTargetBaseInfluence",v),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",h.texture,e),l.getUniforms().setValue(s,"morphTargetsTextureSize",h.size)}return{update:r}}function Ag(s,t,e,n){let i=new WeakMap;function r(l){const c=n.render.frame,d=l.geometry,f=t.get(l,d);if(i.get(f)!==c&&(t.update(f),i.set(f,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),i.get(l)!==c&&(e.update(l.instanceMatrix,s.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,s.ARRAY_BUFFER),i.set(l,c))),l.isSkinnedMesh){const h=l.skeleton;i.get(h)!==c&&(h.update(),i.set(h,c))}return f}function a(){i=new WeakMap}function o(l){const c=l.target;c.removeEventListener("dispose",o),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:a}}const Wd=new bn,ah=new Dd(1,1),Xd=new Sd,qd=new g0,$d=new Ld,oh=[],lh=[],ch=new Float32Array(16),hh=new Float32Array(9),dh=new Float32Array(4);function or(s,t,e){const n=s[0];if(n<=0||n>0)return s;const i=t*e;let r=oh[i];if(r===void 0&&(r=new Float32Array(i),oh[i]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,s[a].toArray(r,o)}return r}function Ze(s,t){if(s.length!==t.length)return!1;for(let e=0,n=s.length;e<n;e++)if(s[e]!==t[e])return!1;return!0}function Ke(s,t){for(let e=0,n=t.length;e<n;e++)s[e]=t[e]}function Qa(s,t){let e=lh[t];e===void 0&&(e=new Int32Array(t),lh[t]=e);for(let n=0;n!==t;++n)e[n]=s.allocateTextureUnit();return e}function Eg(s,t){const e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function Cg(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ze(e,t))return;s.uniform2fv(this.addr,t),Ke(e,t)}}function Rg(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ze(e,t))return;s.uniform3fv(this.addr,t),Ke(e,t)}}function Pg(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ze(e,t))return;s.uniform4fv(this.addr,t),Ke(e,t)}}function Lg(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(Ze(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),Ke(e,t)}else{if(Ze(e,n))return;dh.set(n),s.uniformMatrix2fv(this.addr,!1,dh),Ke(e,n)}}function kg(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(Ze(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),Ke(e,t)}else{if(Ze(e,n))return;hh.set(n),s.uniformMatrix3fv(this.addr,!1,hh),Ke(e,n)}}function Dg(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(Ze(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),Ke(e,t)}else{if(Ze(e,n))return;ch.set(n),s.uniformMatrix4fv(this.addr,!1,ch),Ke(e,n)}}function Ig(s,t){const e=this.cache;e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function Ug(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ze(e,t))return;s.uniform2iv(this.addr,t),Ke(e,t)}}function Fg(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ze(e,t))return;s.uniform3iv(this.addr,t),Ke(e,t)}}function Ng(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ze(e,t))return;s.uniform4iv(this.addr,t),Ke(e,t)}}function zg(s,t){const e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function Bg(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ze(e,t))return;s.uniform2uiv(this.addr,t),Ke(e,t)}}function Og(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ze(e,t))return;s.uniform3uiv(this.addr,t),Ke(e,t)}}function Hg(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ze(e,t))return;s.uniform4uiv(this.addr,t),Ke(e,t)}}function Vg(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_2D_SHADOW?(ah.compareFunction=_d,r=ah):r=Wd,e.setTexture2D(t||r,i)}function Gg(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture3D(t||qd,i)}function Wg(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTextureCube(t||$d,i)}function Xg(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture2DArray(t||Xd,i)}function qg(s){switch(s){case 5126:return Eg;case 35664:return Cg;case 35665:return Rg;case 35666:return Pg;case 35674:return Lg;case 35675:return kg;case 35676:return Dg;case 5124:case 35670:return Ig;case 35667:case 35671:return Ug;case 35668:case 35672:return Fg;case 35669:case 35673:return Ng;case 5125:return zg;case 36294:return Bg;case 36295:return Og;case 36296:return Hg;case 35678:case 36198:case 36298:case 36306:case 35682:return Vg;case 35679:case 36299:case 36307:return Gg;case 35680:case 36300:case 36308:case 36293:return Wg;case 36289:case 36303:case 36311:case 36292:return Xg}}function $g(s,t){s.uniform1fv(this.addr,t)}function Yg(s,t){const e=or(t,this.size,2);s.uniform2fv(this.addr,e)}function Zg(s,t){const e=or(t,this.size,3);s.uniform3fv(this.addr,e)}function Kg(s,t){const e=or(t,this.size,4);s.uniform4fv(this.addr,e)}function jg(s,t){const e=or(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function Jg(s,t){const e=or(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function Qg(s,t){const e=or(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function t1(s,t){s.uniform1iv(this.addr,t)}function e1(s,t){s.uniform2iv(this.addr,t)}function n1(s,t){s.uniform3iv(this.addr,t)}function i1(s,t){s.uniform4iv(this.addr,t)}function s1(s,t){s.uniform1uiv(this.addr,t)}function r1(s,t){s.uniform2uiv(this.addr,t)}function a1(s,t){s.uniform3uiv(this.addr,t)}function o1(s,t){s.uniform4uiv(this.addr,t)}function l1(s,t,e){const n=this.cache,i=t.length,r=Qa(e,i);Ze(n,r)||(s.uniform1iv(this.addr,r),Ke(n,r));for(let a=0;a!==i;++a)e.setTexture2D(t[a]||Wd,r[a])}function c1(s,t,e){const n=this.cache,i=t.length,r=Qa(e,i);Ze(n,r)||(s.uniform1iv(this.addr,r),Ke(n,r));for(let a=0;a!==i;++a)e.setTexture3D(t[a]||qd,r[a])}function h1(s,t,e){const n=this.cache,i=t.length,r=Qa(e,i);Ze(n,r)||(s.uniform1iv(this.addr,r),Ke(n,r));for(let a=0;a!==i;++a)e.setTextureCube(t[a]||$d,r[a])}function d1(s,t,e){const n=this.cache,i=t.length,r=Qa(e,i);Ze(n,r)||(s.uniform1iv(this.addr,r),Ke(n,r));for(let a=0;a!==i;++a)e.setTexture2DArray(t[a]||Xd,r[a])}function u1(s){switch(s){case 5126:return $g;case 35664:return Yg;case 35665:return Zg;case 35666:return Kg;case 35674:return jg;case 35675:return Jg;case 35676:return Qg;case 5124:case 35670:return t1;case 35667:case 35671:return e1;case 35668:case 35672:return n1;case 35669:case 35673:return i1;case 5125:return s1;case 36294:return r1;case 36295:return a1;case 36296:return o1;case 35678:case 36198:case 36298:case 36306:case 35682:return l1;case 35679:case 36299:case 36307:return c1;case 35680:case 36300:case 36308:case 36293:return h1;case 36289:case 36303:case 36311:case 36292:return d1}}class f1{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=qg(e.type)}}class p1{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=u1(e.type)}}class m1{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){const i=this.seq;for(let r=0,a=i.length;r!==a;++r){const o=i[r];o.setValue(t,e[o.id],n)}}}const Io=/(\w+)(\])?(\[|\.)?/g;function uh(s,t){s.seq.push(t),s.map[t.id]=t}function g1(s,t,e){const n=s.name,i=n.length;for(Io.lastIndex=0;;){const r=Io.exec(n),a=Io.lastIndex;let o=r[1];const l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===i){uh(e,c===void 0?new f1(o,s,t):new p1(o,s,t));break}else{let f=e.map[o];f===void 0&&(f=new m1(o),uh(e,f)),e=f}}}class Ua{constructor(t,e){this.seq=[],this.map={};const n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let i=0;i<n;++i){const r=t.getActiveUniform(e,i),a=t.getUniformLocation(e,r.name);g1(r,a,this)}}setValue(t,e,n,i){const r=this.map[e];r!==void 0&&r.setValue(t,n,i)}setOptional(t,e,n){const i=e[n];i!==void 0&&this.setValue(t,n,i)}static upload(t,e,n,i){for(let r=0,a=e.length;r!==a;++r){const o=e[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,i)}}static seqWithValue(t,e){const n=[];for(let i=0,r=t.length;i!==r;++i){const a=t[i];a.id in e&&n.push(a)}return n}}function fh(s,t,e){const n=s.createShader(t);return s.shaderSource(n,e),s.compileShader(n),n}const v1=37297;let b1=0;function x1(s,t){const e=s.split(`
`),n=[],i=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=i;a<r;a++){const o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}const ph=new ae;function y1(s){pe._getMatrix(ph,pe.workingColorSpace,s);const t=`mat3( ${ph.elements.map(e=>e.toFixed(4))} )`;switch(pe.getTransfer(s)){case Na:return[t,"LinearTransferOETF"];case _e:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function mh(s,t,e){const n=s.getShaderParameter(t,s.COMPILE_STATUS),i=s.getShaderInfoLog(t).trim();if(n&&i==="")return"";const r=/ERROR: 0:(\d+)/.exec(i);if(r){const a=parseInt(r[1]);return e.toUpperCase()+`

`+i+`

`+x1(s.getShaderSource(t),a)}else return i}function _1(s,t){const e=y1(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function M1(s,t){let e;switch(t){case sd:e="Linear";break;case rd:e="Reinhard";break;case ad:e="Cineon";break;case Xl:e="ACESFilmic";break;case ld:e="AgX";break;case cd:e="Neutral";break;case od:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const la=new D;function S1(){pe.getLuminanceCoefficients(la);const s=la.x.toFixed(4),t=la.y.toFixed(4),e=la.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function w1(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(vr).join(`
`)}function T1(s){const t=[];for(const e in s){const n=s[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function A1(s,t){const e={},n=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){const r=s.getActiveAttrib(t,i),a=r.name;let o=1;r.type===s.FLOAT_MAT2&&(o=2),r.type===s.FLOAT_MAT3&&(o=3),r.type===s.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:s.getAttribLocation(t,a),locationSize:o}}return e}function vr(s){return s!==""}function gh(s,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function vh(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const E1=/^[ \t]*#include +<([\w\d./]+)>/gm;function Bl(s){return s.replace(E1,R1)}const C1=new Map;function R1(s,t){let e=ce[t];if(e===void 0){const n=C1.get(t);if(n!==void 0)e=ce[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return Bl(e)}const P1=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function bh(s){return s.replace(P1,L1)}function L1(s,t,e,n){let i="";for(let r=parseInt(t);r<parseInt(e);r++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return i}function xh(s){let t=`precision ${s.precision} float;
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
#define LOW_PRECISION`),t}function k1(s){let t="SHADOWMAP_TYPE_BASIC";return s.shadowMapType===ed?t="SHADOWMAP_TYPE_PCF":s.shadowMapType===nd?t="SHADOWMAP_TYPE_PCF_SOFT":s.shadowMapType===vi&&(t="SHADOWMAP_TYPE_VSM"),t}function D1(s){let t="ENVMAP_TYPE_CUBE";if(s.envMap)switch(s.envMapMode){case Ks:case js:t="ENVMAP_TYPE_CUBE";break;case Za:t="ENVMAP_TYPE_CUBE_UV";break}return t}function I1(s){let t="ENVMAP_MODE_REFLECTION";if(s.envMap)switch(s.envMapMode){case js:t="ENVMAP_MODE_REFRACTION";break}return t}function U1(s){let t="ENVMAP_BLENDING_NONE";if(s.envMap)switch(s.combine){case id:t="ENVMAP_BLENDING_MULTIPLY";break;case ku:t="ENVMAP_BLENDING_MIX";break;case Du:t="ENVMAP_BLENDING_ADD";break}return t}function F1(s){const t=s.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function N1(s,t,e,n){const i=s.getContext(),r=e.defines;let a=e.vertexShader,o=e.fragmentShader;const l=k1(e),c=D1(e),d=I1(e),f=U1(e),h=F1(e),u=w1(e),m=T1(r),v=i.createProgram();let p,g,b=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(vr).join(`
`),p.length>0&&(p+=`
`),g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(vr).join(`
`),g.length>0&&(g+=`
`)):(p=[xh(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+d:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(vr).join(`
`),g=[xh(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+d:"",e.envMap?"#define "+f:"",h?"#define CUBEUV_TEXEL_WIDTH "+h.texelWidth:"",h?"#define CUBEUV_TEXEL_HEIGHT "+h.texelHeight:"",h?"#define CUBEUV_MAX_MIP "+h.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Hi?"#define TONE_MAPPING":"",e.toneMapping!==Hi?ce.tonemapping_pars_fragment:"",e.toneMapping!==Hi?M1("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",ce.colorspace_pars_fragment,_1("linearToOutputTexel",e.outputColorSpace),S1(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(vr).join(`
`)),a=Bl(a),a=gh(a,e),a=vh(a,e),o=Bl(o),o=gh(o,e),o=vh(o,e),a=bh(a),o=bh(o),e.isRawShaderMaterial!==!0&&(b=`#version 300 es
`,p=[u,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+p,g=["#define varying in",e.glslVersion===_c?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===_c?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);const x=b+p+a,y=b+g+o,C=fh(i,i.VERTEX_SHADER,x),w=fh(i,i.FRAGMENT_SHADER,y);i.attachShader(v,C),i.attachShader(v,w),e.index0AttributeName!==void 0?i.bindAttribLocation(v,0,e.index0AttributeName):e.morphTargets===!0&&i.bindAttribLocation(v,0,"position"),i.linkProgram(v);function S(T){if(s.debug.checkShaderErrors){const F=i.getProgramInfoLog(v).trim(),B=i.getShaderInfoLog(C).trim(),V=i.getShaderInfoLog(w).trim();let O=!0,z=!0;if(i.getProgramParameter(v,i.LINK_STATUS)===!1)if(O=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(i,v,C,w);else{const H=mh(i,C,"vertex"),N=mh(i,w,"fragment");console.error("THREE.WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(v,i.VALIDATE_STATUS)+`

Material Name: `+T.name+`
Material Type: `+T.type+`

Program Info Log: `+F+`
`+H+`
`+N)}else F!==""?console.warn("THREE.WebGLProgram: Program Info Log:",F):(B===""||V==="")&&(z=!1);z&&(T.diagnostics={runnable:O,programLog:F,vertexShader:{log:B,prefix:p},fragmentShader:{log:V,prefix:g}})}i.deleteShader(C),i.deleteShader(w),A=new Ua(i,v),_=A1(i,v)}let A;this.getUniforms=function(){return A===void 0&&S(this),A};let _;this.getAttributes=function(){return _===void 0&&S(this),_};let M=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return M===!1&&(M=i.getProgramParameter(v,v1)),M},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(v),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=b1++,this.cacheKey=t,this.usedTimes=1,this.program=v,this.vertexShader=C,this.fragmentShader=w,this}let z1=0;class B1{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,n=t.fragmentShader,i=this._getShaderStage(e),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(t);return a.has(i)===!1&&(a.add(i),i.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){const e=this.shaderCache;let n=e.get(t);return n===void 0&&(n=new O1(t),e.set(t,n)),n}}class O1{constructor(t){this.id=z1++,this.code=t,this.usedTimes=0}}function H1(s,t,e,n,i,r,a){const o=new Td,l=new B1,c=new Set,d=[],f=i.logarithmicDepthBuffer,h=i.vertexTextures;let u=i.precision;const m={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function v(_){return c.add(_),_===0?"uv":`uv${_}`}function p(_,M,T,F,B){const V=F.fog,O=B.geometry,z=_.isMeshStandardMaterial?F.environment:null,H=(_.isMeshStandardMaterial?e:t).get(_.envMap||z),N=H&&H.mapping===Za?H.image.height:null,Q=m[_.type];_.precision!==null&&(u=i.getMaxPrecision(_.precision),u!==_.precision&&console.warn("THREE.WebGLProgram.getParameters:",_.precision,"not supported, using",u,"instead."));const X=O.morphAttributes.position||O.morphAttributes.normal||O.morphAttributes.color,et=X!==void 0?X.length:0;let lt=0;O.morphAttributes.position!==void 0&&(lt=1),O.morphAttributes.normal!==void 0&&(lt=2),O.morphAttributes.color!==void 0&&(lt=3);let vt,I,q,tt;if(Q){const Qt=ii[Q];vt=Qt.vertexShader,I=Qt.fragmentShader}else vt=_.vertexShader,I=_.fragmentShader,l.update(_),q=l.getVertexShaderID(_),tt=l.getFragmentShaderID(_);const k=s.getRenderTarget(),W=s.state.buffers.depth.getReversed(),it=B.isInstancedMesh===!0,ft=B.isBatchedMesh===!0,Mt=!!_.map,J=!!_.matcap,Y=!!H,L=!!_.aoMap,yt=!!_.lightMap,ct=!!_.bumpMap,xt=!!_.normalMap,wt=!!_.displacementMap,Vt=!!_.emissiveMap,Et=!!_.metalnessMap,U=!!_.roughnessMap,E=_.anisotropy>0,Z=_.clearcoat>0,ht=_.dispersion>0,pt=_.iridescence>0,nt=_.sheen>0,Ft=_.transmission>0,Rt=E&&!!_.anisotropyMap,kt=Z&&!!_.clearcoatMap,rt=Z&&!!_.clearcoatNormalMap,K=Z&&!!_.clearcoatRoughnessMap,dt=pt&&!!_.iridescenceMap,St=pt&&!!_.iridescenceThicknessMap,bt=nt&&!!_.sheenColorMap,Ct=nt&&!!_.sheenRoughnessMap,Ut=!!_.specularMap,It=!!_.specularColorMap,Wt=!!_.specularIntensityMap,G=Ft&&!!_.transmissionMap,Tt=Ft&&!!_.thicknessMap,at=!!_.gradientMap,ut=!!_.alphaMap,gt=_.alphaTest>0,_t=!!_.alphaHash,Ot=!!_.extensions;let qt=Hi;_.toneMapped&&(k===null||k.isXRRenderTarget===!0)&&(qt=s.toneMapping);const ne={shaderID:Q,shaderType:_.type,shaderName:_.name,vertexShader:vt,fragmentShader:I,defines:_.defines,customVertexShaderID:q,customFragmentShaderID:tt,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:u,batching:ft,batchingColor:ft&&B._colorsTexture!==null,instancing:it,instancingColor:it&&B.instanceColor!==null,instancingMorph:it&&B.morphTexture!==null,supportsVertexTextures:h,outputColorSpace:k===null?s.outputColorSpace:k.isXRRenderTarget===!0?k.texture.colorSpace:tr,alphaToCoverage:!!_.alphaToCoverage,map:Mt,matcap:J,envMap:Y,envMapMode:Y&&H.mapping,envMapCubeUVHeight:N,aoMap:L,lightMap:yt,bumpMap:ct,normalMap:xt,displacementMap:h&&wt,emissiveMap:Vt,normalMapObjectSpace:xt&&_.normalMapType===Nu,normalMapTangentSpace:xt&&_.normalMapType===yd,metalnessMap:Et,roughnessMap:U,anisotropy:E,anisotropyMap:Rt,clearcoat:Z,clearcoatMap:kt,clearcoatNormalMap:rt,clearcoatRoughnessMap:K,dispersion:ht,iridescence:pt,iridescenceMap:dt,iridescenceThicknessMap:St,sheen:nt,sheenColorMap:bt,sheenRoughnessMap:Ct,specularMap:Ut,specularColorMap:It,specularIntensityMap:Wt,transmission:Ft,transmissionMap:G,thicknessMap:Tt,gradientMap:at,opaque:_.transparent===!1&&_.blending===qs&&_.alphaToCoverage===!1,alphaMap:ut,alphaTest:gt,alphaHash:_t,combine:_.combine,mapUv:Mt&&v(_.map.channel),aoMapUv:L&&v(_.aoMap.channel),lightMapUv:yt&&v(_.lightMap.channel),bumpMapUv:ct&&v(_.bumpMap.channel),normalMapUv:xt&&v(_.normalMap.channel),displacementMapUv:wt&&v(_.displacementMap.channel),emissiveMapUv:Vt&&v(_.emissiveMap.channel),metalnessMapUv:Et&&v(_.metalnessMap.channel),roughnessMapUv:U&&v(_.roughnessMap.channel),anisotropyMapUv:Rt&&v(_.anisotropyMap.channel),clearcoatMapUv:kt&&v(_.clearcoatMap.channel),clearcoatNormalMapUv:rt&&v(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:K&&v(_.clearcoatRoughnessMap.channel),iridescenceMapUv:dt&&v(_.iridescenceMap.channel),iridescenceThicknessMapUv:St&&v(_.iridescenceThicknessMap.channel),sheenColorMapUv:bt&&v(_.sheenColorMap.channel),sheenRoughnessMapUv:Ct&&v(_.sheenRoughnessMap.channel),specularMapUv:Ut&&v(_.specularMap.channel),specularColorMapUv:It&&v(_.specularColorMap.channel),specularIntensityMapUv:Wt&&v(_.specularIntensityMap.channel),transmissionMapUv:G&&v(_.transmissionMap.channel),thicknessMapUv:Tt&&v(_.thicknessMap.channel),alphaMapUv:ut&&v(_.alphaMap.channel),vertexTangents:!!O.attributes.tangent&&(xt||E),vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!O.attributes.color&&O.attributes.color.itemSize===4,pointsUvs:B.isPoints===!0&&!!O.attributes.uv&&(Mt||ut),fog:!!V,useFog:_.fog===!0,fogExp2:!!V&&V.isFogExp2,flatShading:_.flatShading===!0,sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:f,reverseDepthBuffer:W,skinning:B.isSkinnedMesh===!0,morphTargets:O.morphAttributes.position!==void 0,morphNormals:O.morphAttributes.normal!==void 0,morphColors:O.morphAttributes.color!==void 0,morphTargetsCount:et,morphTextureStride:lt,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:_.dithering,shadowMapEnabled:s.shadowMap.enabled&&T.length>0,shadowMapType:s.shadowMap.type,toneMapping:qt,decodeVideoTexture:Mt&&_.map.isVideoTexture===!0&&pe.getTransfer(_.map.colorSpace)===_e,decodeVideoTextureEmissive:Vt&&_.emissiveMap.isVideoTexture===!0&&pe.getTransfer(_.emissiveMap.colorSpace)===_e,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===Sn,flipSided:_.side===vn,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:Ot&&_.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ot&&_.extensions.multiDraw===!0||ft)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return ne.vertexUv1s=c.has(1),ne.vertexUv2s=c.has(2),ne.vertexUv3s=c.has(3),c.clear(),ne}function g(_){const M=[];if(_.shaderID?M.push(_.shaderID):(M.push(_.customVertexShaderID),M.push(_.customFragmentShaderID)),_.defines!==void 0)for(const T in _.defines)M.push(T),M.push(_.defines[T]);return _.isRawShaderMaterial===!1&&(b(M,_),x(M,_),M.push(s.outputColorSpace)),M.push(_.customProgramCacheKey),M.join()}function b(_,M){_.push(M.precision),_.push(M.outputColorSpace),_.push(M.envMapMode),_.push(M.envMapCubeUVHeight),_.push(M.mapUv),_.push(M.alphaMapUv),_.push(M.lightMapUv),_.push(M.aoMapUv),_.push(M.bumpMapUv),_.push(M.normalMapUv),_.push(M.displacementMapUv),_.push(M.emissiveMapUv),_.push(M.metalnessMapUv),_.push(M.roughnessMapUv),_.push(M.anisotropyMapUv),_.push(M.clearcoatMapUv),_.push(M.clearcoatNormalMapUv),_.push(M.clearcoatRoughnessMapUv),_.push(M.iridescenceMapUv),_.push(M.iridescenceThicknessMapUv),_.push(M.sheenColorMapUv),_.push(M.sheenRoughnessMapUv),_.push(M.specularMapUv),_.push(M.specularColorMapUv),_.push(M.specularIntensityMapUv),_.push(M.transmissionMapUv),_.push(M.thicknessMapUv),_.push(M.combine),_.push(M.fogExp2),_.push(M.sizeAttenuation),_.push(M.morphTargetsCount),_.push(M.morphAttributeCount),_.push(M.numDirLights),_.push(M.numPointLights),_.push(M.numSpotLights),_.push(M.numSpotLightMaps),_.push(M.numHemiLights),_.push(M.numRectAreaLights),_.push(M.numDirLightShadows),_.push(M.numPointLightShadows),_.push(M.numSpotLightShadows),_.push(M.numSpotLightShadowsWithMaps),_.push(M.numLightProbes),_.push(M.shadowMapType),_.push(M.toneMapping),_.push(M.numClippingPlanes),_.push(M.numClipIntersection),_.push(M.depthPacking)}function x(_,M){o.disableAll(),M.supportsVertexTextures&&o.enable(0),M.instancing&&o.enable(1),M.instancingColor&&o.enable(2),M.instancingMorph&&o.enable(3),M.matcap&&o.enable(4),M.envMap&&o.enable(5),M.normalMapObjectSpace&&o.enable(6),M.normalMapTangentSpace&&o.enable(7),M.clearcoat&&o.enable(8),M.iridescence&&o.enable(9),M.alphaTest&&o.enable(10),M.vertexColors&&o.enable(11),M.vertexAlphas&&o.enable(12),M.vertexUv1s&&o.enable(13),M.vertexUv2s&&o.enable(14),M.vertexUv3s&&o.enable(15),M.vertexTangents&&o.enable(16),M.anisotropy&&o.enable(17),M.alphaHash&&o.enable(18),M.batching&&o.enable(19),M.dispersion&&o.enable(20),M.batchingColor&&o.enable(21),_.push(o.mask),o.disableAll(),M.fog&&o.enable(0),M.useFog&&o.enable(1),M.flatShading&&o.enable(2),M.logarithmicDepthBuffer&&o.enable(3),M.reverseDepthBuffer&&o.enable(4),M.skinning&&o.enable(5),M.morphTargets&&o.enable(6),M.morphNormals&&o.enable(7),M.morphColors&&o.enable(8),M.premultipliedAlpha&&o.enable(9),M.shadowMapEnabled&&o.enable(10),M.doubleSided&&o.enable(11),M.flipSided&&o.enable(12),M.useDepthPacking&&o.enable(13),M.dithering&&o.enable(14),M.transmission&&o.enable(15),M.sheen&&o.enable(16),M.opaque&&o.enable(17),M.pointsUvs&&o.enable(18),M.decodeVideoTexture&&o.enable(19),M.decodeVideoTextureEmissive&&o.enable(20),M.alphaToCoverage&&o.enable(21),_.push(o.mask)}function y(_){const M=m[_.type];let T;if(M){const F=ii[M];T=Er.clone(F.uniforms)}else T=_.uniforms;return T}function C(_,M){let T;for(let F=0,B=d.length;F<B;F++){const V=d[F];if(V.cacheKey===M){T=V,++T.usedTimes;break}}return T===void 0&&(T=new N1(s,M,_,r),d.push(T)),T}function w(_){if(--_.usedTimes===0){const M=d.indexOf(_);d[M]=d[d.length-1],d.pop(),_.destroy()}}function S(_){l.remove(_)}function A(){l.dispose()}return{getParameters:p,getProgramCacheKey:g,getUniforms:y,acquireProgram:C,releaseProgram:w,releaseShaderCache:S,programs:d,dispose:A}}function V1(){let s=new WeakMap;function t(a){return s.has(a)}function e(a){let o=s.get(a);return o===void 0&&(o={},s.set(a,o)),o}function n(a){s.delete(a)}function i(a,o,l){s.get(a)[o]=l}function r(){s=new WeakMap}return{has:t,get:e,remove:n,update:i,dispose:r}}function G1(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.z!==t.z?s.z-t.z:s.id-t.id}function yh(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function _h(){const s=[];let t=0;const e=[],n=[],i=[];function r(){t=0,e.length=0,n.length=0,i.length=0}function a(f,h,u,m,v,p){let g=s[t];return g===void 0?(g={id:f.id,object:f,geometry:h,material:u,groupOrder:m,renderOrder:f.renderOrder,z:v,group:p},s[t]=g):(g.id=f.id,g.object=f,g.geometry=h,g.material=u,g.groupOrder=m,g.renderOrder=f.renderOrder,g.z=v,g.group=p),t++,g}function o(f,h,u,m,v,p){const g=a(f,h,u,m,v,p);u.transmission>0?n.push(g):u.transparent===!0?i.push(g):e.push(g)}function l(f,h,u,m,v,p){const g=a(f,h,u,m,v,p);u.transmission>0?n.unshift(g):u.transparent===!0?i.unshift(g):e.unshift(g)}function c(f,h){e.length>1&&e.sort(f||G1),n.length>1&&n.sort(h||yh),i.length>1&&i.sort(h||yh)}function d(){for(let f=t,h=s.length;f<h;f++){const u=s[f];if(u.id===null)break;u.id=null,u.object=null,u.geometry=null,u.material=null,u.group=null}}return{opaque:e,transmissive:n,transparent:i,init:r,push:o,unshift:l,finish:d,sort:c}}function W1(){let s=new WeakMap;function t(n,i){const r=s.get(n);let a;return r===void 0?(a=new _h,s.set(n,[a])):i>=r.length?(a=new _h,r.push(a)):a=r[i],a}function e(){s=new WeakMap}return{get:t,dispose:e}}function X1(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new D,color:new At};break;case"SpotLight":e={position:new D,direction:new D,color:new At,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new D,color:new At,distance:0,decay:0};break;case"HemisphereLight":e={direction:new D,skyColor:new At,groundColor:new At};break;case"RectAreaLight":e={color:new At,position:new D,halfWidth:new D,halfHeight:new D};break}return s[t.id]=e,e}}}function q1(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Pt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Pt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Pt,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}let $1=0;function Y1(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function Z1(s){const t=new X1,e=q1(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new D);const i=new D,r=new se,a=new se;function o(c){let d=0,f=0,h=0;for(let _=0;_<9;_++)n.probe[_].set(0,0,0);let u=0,m=0,v=0,p=0,g=0,b=0,x=0,y=0,C=0,w=0,S=0;c.sort(Y1);for(let _=0,M=c.length;_<M;_++){const T=c[_],F=T.color,B=T.intensity,V=T.distance,O=T.shadow&&T.shadow.map?T.shadow.map.texture:null;if(T.isAmbientLight)d+=F.r*B,f+=F.g*B,h+=F.b*B;else if(T.isLightProbe){for(let z=0;z<9;z++)n.probe[z].addScaledVector(T.sh.coefficients[z],B);S++}else if(T.isDirectionalLight){const z=t.get(T);if(z.color.copy(T.color).multiplyScalar(T.intensity),T.castShadow){const H=T.shadow,N=e.get(T);N.shadowIntensity=H.intensity,N.shadowBias=H.bias,N.shadowNormalBias=H.normalBias,N.shadowRadius=H.radius,N.shadowMapSize=H.mapSize,n.directionalShadow[u]=N,n.directionalShadowMap[u]=O,n.directionalShadowMatrix[u]=T.shadow.matrix,b++}n.directional[u]=z,u++}else if(T.isSpotLight){const z=t.get(T);z.position.setFromMatrixPosition(T.matrixWorld),z.color.copy(F).multiplyScalar(B),z.distance=V,z.coneCos=Math.cos(T.angle),z.penumbraCos=Math.cos(T.angle*(1-T.penumbra)),z.decay=T.decay,n.spot[v]=z;const H=T.shadow;if(T.map&&(n.spotLightMap[C]=T.map,C++,H.updateMatrices(T),T.castShadow&&w++),n.spotLightMatrix[v]=H.matrix,T.castShadow){const N=e.get(T);N.shadowIntensity=H.intensity,N.shadowBias=H.bias,N.shadowNormalBias=H.normalBias,N.shadowRadius=H.radius,N.shadowMapSize=H.mapSize,n.spotShadow[v]=N,n.spotShadowMap[v]=O,y++}v++}else if(T.isRectAreaLight){const z=t.get(T);z.color.copy(F).multiplyScalar(B),z.halfWidth.set(T.width*.5,0,0),z.halfHeight.set(0,T.height*.5,0),n.rectArea[p]=z,p++}else if(T.isPointLight){const z=t.get(T);if(z.color.copy(T.color).multiplyScalar(T.intensity),z.distance=T.distance,z.decay=T.decay,T.castShadow){const H=T.shadow,N=e.get(T);N.shadowIntensity=H.intensity,N.shadowBias=H.bias,N.shadowNormalBias=H.normalBias,N.shadowRadius=H.radius,N.shadowMapSize=H.mapSize,N.shadowCameraNear=H.camera.near,N.shadowCameraFar=H.camera.far,n.pointShadow[m]=N,n.pointShadowMap[m]=O,n.pointShadowMatrix[m]=T.shadow.matrix,x++}n.point[m]=z,m++}else if(T.isHemisphereLight){const z=t.get(T);z.skyColor.copy(T.color).multiplyScalar(B),z.groundColor.copy(T.groundColor).multiplyScalar(B),n.hemi[g]=z,g++}}p>0&&(s.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Bt.LTC_FLOAT_1,n.rectAreaLTC2=Bt.LTC_FLOAT_2):(n.rectAreaLTC1=Bt.LTC_HALF_1,n.rectAreaLTC2=Bt.LTC_HALF_2)),n.ambient[0]=d,n.ambient[1]=f,n.ambient[2]=h;const A=n.hash;(A.directionalLength!==u||A.pointLength!==m||A.spotLength!==v||A.rectAreaLength!==p||A.hemiLength!==g||A.numDirectionalShadows!==b||A.numPointShadows!==x||A.numSpotShadows!==y||A.numSpotMaps!==C||A.numLightProbes!==S)&&(n.directional.length=u,n.spot.length=v,n.rectArea.length=p,n.point.length=m,n.hemi.length=g,n.directionalShadow.length=b,n.directionalShadowMap.length=b,n.pointShadow.length=x,n.pointShadowMap.length=x,n.spotShadow.length=y,n.spotShadowMap.length=y,n.directionalShadowMatrix.length=b,n.pointShadowMatrix.length=x,n.spotLightMatrix.length=y+C-w,n.spotLightMap.length=C,n.numSpotLightShadowsWithMaps=w,n.numLightProbes=S,A.directionalLength=u,A.pointLength=m,A.spotLength=v,A.rectAreaLength=p,A.hemiLength=g,A.numDirectionalShadows=b,A.numPointShadows=x,A.numSpotShadows=y,A.numSpotMaps=C,A.numLightProbes=S,n.version=$1++)}function l(c,d){let f=0,h=0,u=0,m=0,v=0;const p=d.matrixWorldInverse;for(let g=0,b=c.length;g<b;g++){const x=c[g];if(x.isDirectionalLight){const y=n.directional[f];y.direction.setFromMatrixPosition(x.matrixWorld),i.setFromMatrixPosition(x.target.matrixWorld),y.direction.sub(i),y.direction.transformDirection(p),f++}else if(x.isSpotLight){const y=n.spot[u];y.position.setFromMatrixPosition(x.matrixWorld),y.position.applyMatrix4(p),y.direction.setFromMatrixPosition(x.matrixWorld),i.setFromMatrixPosition(x.target.matrixWorld),y.direction.sub(i),y.direction.transformDirection(p),u++}else if(x.isRectAreaLight){const y=n.rectArea[m];y.position.setFromMatrixPosition(x.matrixWorld),y.position.applyMatrix4(p),a.identity(),r.copy(x.matrixWorld),r.premultiply(p),a.extractRotation(r),y.halfWidth.set(x.width*.5,0,0),y.halfHeight.set(0,x.height*.5,0),y.halfWidth.applyMatrix4(a),y.halfHeight.applyMatrix4(a),m++}else if(x.isPointLight){const y=n.point[h];y.position.setFromMatrixPosition(x.matrixWorld),y.position.applyMatrix4(p),h++}else if(x.isHemisphereLight){const y=n.hemi[v];y.direction.setFromMatrixPosition(x.matrixWorld),y.direction.transformDirection(p),v++}}}return{setup:o,setupView:l,state:n}}function Mh(s){const t=new Z1(s),e=[],n=[];function i(d){c.camera=d,e.length=0,n.length=0}function r(d){e.push(d)}function a(d){n.push(d)}function o(){t.setup(e)}function l(d){t.setupView(e,d)}const c={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:i,state:c,setupLights:o,setupLightsView:l,pushLight:r,pushShadow:a}}function K1(s){let t=new WeakMap;function e(i,r=0){const a=t.get(i);let o;return a===void 0?(o=new Mh(s),t.set(i,[o])):r>=a.length?(o=new Mh(s),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}const j1=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,J1=`uniform sampler2D shadow_pass;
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
}`;function Q1(s,t,e){let n=new ic;const i=new Pt,r=new Pt,a=new Oe,o=new yf({depthPacking:Fu}),l=new _f,c={},d=e.maxTextureSize,f={[Gi]:vn,[vn]:Gi,[Sn]:Sn},h=new Ye({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Pt},radius:{value:4}},vertexShader:j1,fragmentShader:J1}),u=h.clone();u.defines.HORIZONTAL_PASS=1;const m=new be;m.setAttribute("position",new Ue(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const v=new Yt(m,h),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=ed;let g=this.type;this.render=function(w,S,A){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||w.length===0)return;const _=s.getRenderTarget(),M=s.getActiveCubeFace(),T=s.getActiveMipmapLevel(),F=s.state;F.setBlending(Si),F.buffers.color.setClear(1,1,1,1),F.buffers.depth.setTest(!0),F.setScissorTest(!1);const B=g!==vi&&this.type===vi,V=g===vi&&this.type!==vi;for(let O=0,z=w.length;O<z;O++){const H=w[O],N=H.shadow;if(N===void 0){console.warn("THREE.WebGLShadowMap:",H,"has no shadow.");continue}if(N.autoUpdate===!1&&N.needsUpdate===!1)continue;i.copy(N.mapSize);const Q=N.getFrameExtents();if(i.multiply(Q),r.copy(N.mapSize),(i.x>d||i.y>d)&&(i.x>d&&(r.x=Math.floor(d/Q.x),i.x=r.x*Q.x,N.mapSize.x=r.x),i.y>d&&(r.y=Math.floor(d/Q.y),i.y=r.y*Q.y,N.mapSize.y=r.y)),N.map===null||B===!0||V===!0){const et=this.type!==vi?{minFilter:Pn,magFilter:Pn}:{};N.map!==null&&N.map.dispose(),N.map=new On(i.x,i.y,et),N.map.texture.name=H.name+".shadowMap",N.camera.updateProjectionMatrix()}s.setRenderTarget(N.map),s.clear();const X=N.getViewportCount();for(let et=0;et<X;et++){const lt=N.getViewport(et);a.set(r.x*lt.x,r.y*lt.y,r.x*lt.z,r.y*lt.w),F.viewport(a),N.updateMatrices(H,et),n=N.getFrustum(),y(S,A,N.camera,H,this.type)}N.isPointLightShadow!==!0&&this.type===vi&&b(N,A),N.needsUpdate=!1}g=this.type,p.needsUpdate=!1,s.setRenderTarget(_,M,T)};function b(w,S){const A=t.update(v);h.defines.VSM_SAMPLES!==w.blurSamples&&(h.defines.VSM_SAMPLES=w.blurSamples,u.defines.VSM_SAMPLES=w.blurSamples,h.needsUpdate=!0,u.needsUpdate=!0),w.mapPass===null&&(w.mapPass=new On(i.x,i.y)),h.uniforms.shadow_pass.value=w.map.texture,h.uniforms.resolution.value=w.mapSize,h.uniforms.radius.value=w.radius,s.setRenderTarget(w.mapPass),s.clear(),s.renderBufferDirect(S,null,A,h,v,null),u.uniforms.shadow_pass.value=w.mapPass.texture,u.uniforms.resolution.value=w.mapSize,u.uniforms.radius.value=w.radius,s.setRenderTarget(w.map),s.clear(),s.renderBufferDirect(S,null,A,u,v,null)}function x(w,S,A,_){let M=null;const T=A.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(T!==void 0)M=T;else if(M=A.isPointLight===!0?l:o,s.localClippingEnabled&&S.clipShadows===!0&&Array.isArray(S.clippingPlanes)&&S.clippingPlanes.length!==0||S.displacementMap&&S.displacementScale!==0||S.alphaMap&&S.alphaTest>0||S.map&&S.alphaTest>0){const F=M.uuid,B=S.uuid;let V=c[F];V===void 0&&(V={},c[F]=V);let O=V[B];O===void 0&&(O=M.clone(),V[B]=O,S.addEventListener("dispose",C)),M=O}if(M.visible=S.visible,M.wireframe=S.wireframe,_===vi?M.side=S.shadowSide!==null?S.shadowSide:S.side:M.side=S.shadowSide!==null?S.shadowSide:f[S.side],M.alphaMap=S.alphaMap,M.alphaTest=S.alphaTest,M.map=S.map,M.clipShadows=S.clipShadows,M.clippingPlanes=S.clippingPlanes,M.clipIntersection=S.clipIntersection,M.displacementMap=S.displacementMap,M.displacementScale=S.displacementScale,M.displacementBias=S.displacementBias,M.wireframeLinewidth=S.wireframeLinewidth,M.linewidth=S.linewidth,A.isPointLight===!0&&M.isMeshDistanceMaterial===!0){const F=s.properties.get(M);F.light=A}return M}function y(w,S,A,_,M){if(w.visible===!1)return;if(w.layers.test(S.layers)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&M===vi)&&(!w.frustumCulled||n.intersectsObject(w))){w.modelViewMatrix.multiplyMatrices(A.matrixWorldInverse,w.matrixWorld);const B=t.update(w),V=w.material;if(Array.isArray(V)){const O=B.groups;for(let z=0,H=O.length;z<H;z++){const N=O[z],Q=V[N.materialIndex];if(Q&&Q.visible){const X=x(w,Q,_,M);w.onBeforeShadow(s,w,S,A,B,X,N),s.renderBufferDirect(A,null,B,X,w,N),w.onAfterShadow(s,w,S,A,B,X,N)}}}else if(V.visible){const O=x(w,V,_,M);w.onBeforeShadow(s,w,S,A,B,O,null),s.renderBufferDirect(A,null,B,O,w,null),w.onAfterShadow(s,w,S,A,B,O,null)}}const F=w.children;for(let B=0,V=F.length;B<V;B++)y(F[B],S,A,_,M)}function C(w){w.target.removeEventListener("dispose",C);for(const A in c){const _=c[A],M=w.target.uuid;M in _&&(_[M].dispose(),delete _[M])}}}const tv={[Jo]:Qo,[tl]:il,[el]:sl,[Zs]:nl,[Qo]:Jo,[il]:tl,[sl]:el,[nl]:Zs};function ev(s,t){function e(){let G=!1;const Tt=new Oe;let at=null;const ut=new Oe(0,0,0,0);return{setMask:function(gt){at!==gt&&!G&&(s.colorMask(gt,gt,gt,gt),at=gt)},setLocked:function(gt){G=gt},setClear:function(gt,_t,Ot,qt,ne){ne===!0&&(gt*=qt,_t*=qt,Ot*=qt),Tt.set(gt,_t,Ot,qt),ut.equals(Tt)===!1&&(s.clearColor(gt,_t,Ot,qt),ut.copy(Tt))},reset:function(){G=!1,at=null,ut.set(-1,0,0,0)}}}function n(){let G=!1,Tt=!1,at=null,ut=null,gt=null;return{setReversed:function(_t){if(Tt!==_t){const Ot=t.get("EXT_clip_control");Tt?Ot.clipControlEXT(Ot.LOWER_LEFT_EXT,Ot.ZERO_TO_ONE_EXT):Ot.clipControlEXT(Ot.LOWER_LEFT_EXT,Ot.NEGATIVE_ONE_TO_ONE_EXT);const qt=gt;gt=null,this.setClear(qt)}Tt=_t},getReversed:function(){return Tt},setTest:function(_t){_t?k(s.DEPTH_TEST):W(s.DEPTH_TEST)},setMask:function(_t){at!==_t&&!G&&(s.depthMask(_t),at=_t)},setFunc:function(_t){if(Tt&&(_t=tv[_t]),ut!==_t){switch(_t){case Jo:s.depthFunc(s.NEVER);break;case Qo:s.depthFunc(s.ALWAYS);break;case tl:s.depthFunc(s.LESS);break;case Zs:s.depthFunc(s.LEQUAL);break;case el:s.depthFunc(s.EQUAL);break;case nl:s.depthFunc(s.GEQUAL);break;case il:s.depthFunc(s.GREATER);break;case sl:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}ut=_t}},setLocked:function(_t){G=_t},setClear:function(_t){gt!==_t&&(Tt&&(_t=1-_t),s.clearDepth(_t),gt=_t)},reset:function(){G=!1,at=null,ut=null,gt=null,Tt=!1}}}function i(){let G=!1,Tt=null,at=null,ut=null,gt=null,_t=null,Ot=null,qt=null,ne=null;return{setTest:function(Qt){G||(Qt?k(s.STENCIL_TEST):W(s.STENCIL_TEST))},setMask:function(Qt){Tt!==Qt&&!G&&(s.stencilMask(Qt),Tt=Qt)},setFunc:function(Qt,Ve,qe){(at!==Qt||ut!==Ve||gt!==qe)&&(s.stencilFunc(Qt,Ve,qe),at=Qt,ut=Ve,gt=qe)},setOp:function(Qt,Ve,qe){(_t!==Qt||Ot!==Ve||qt!==qe)&&(s.stencilOp(Qt,Ve,qe),_t=Qt,Ot=Ve,qt=qe)},setLocked:function(Qt){G=Qt},setClear:function(Qt){ne!==Qt&&(s.clearStencil(Qt),ne=Qt)},reset:function(){G=!1,Tt=null,at=null,ut=null,gt=null,_t=null,Ot=null,qt=null,ne=null}}}const r=new e,a=new n,o=new i,l=new WeakMap,c=new WeakMap;let d={},f={},h=new WeakMap,u=[],m=null,v=!1,p=null,g=null,b=null,x=null,y=null,C=null,w=null,S=new At(0,0,0),A=0,_=!1,M=null,T=null,F=null,B=null,V=null;const O=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let z=!1,H=0;const N=s.getParameter(s.VERSION);N.indexOf("WebGL")!==-1?(H=parseFloat(/^WebGL (\d)/.exec(N)[1]),z=H>=1):N.indexOf("OpenGL ES")!==-1&&(H=parseFloat(/^OpenGL ES (\d)/.exec(N)[1]),z=H>=2);let Q=null,X={};const et=s.getParameter(s.SCISSOR_BOX),lt=s.getParameter(s.VIEWPORT),vt=new Oe().fromArray(et),I=new Oe().fromArray(lt);function q(G,Tt,at,ut){const gt=new Uint8Array(4),_t=s.createTexture();s.bindTexture(G,_t),s.texParameteri(G,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(G,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Ot=0;Ot<at;Ot++)G===s.TEXTURE_3D||G===s.TEXTURE_2D_ARRAY?s.texImage3D(Tt,0,s.RGBA,1,1,ut,0,s.RGBA,s.UNSIGNED_BYTE,gt):s.texImage2D(Tt+Ot,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,gt);return _t}const tt={};tt[s.TEXTURE_2D]=q(s.TEXTURE_2D,s.TEXTURE_2D,1),tt[s.TEXTURE_CUBE_MAP]=q(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),tt[s.TEXTURE_2D_ARRAY]=q(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),tt[s.TEXTURE_3D]=q(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),k(s.DEPTH_TEST),a.setFunc(Zs),ct(!1),xt(gc),k(s.CULL_FACE),L(Si);function k(G){d[G]!==!0&&(s.enable(G),d[G]=!0)}function W(G){d[G]!==!1&&(s.disable(G),d[G]=!1)}function it(G,Tt){return f[G]!==Tt?(s.bindFramebuffer(G,Tt),f[G]=Tt,G===s.DRAW_FRAMEBUFFER&&(f[s.FRAMEBUFFER]=Tt),G===s.FRAMEBUFFER&&(f[s.DRAW_FRAMEBUFFER]=Tt),!0):!1}function ft(G,Tt){let at=u,ut=!1;if(G){at=h.get(Tt),at===void 0&&(at=[],h.set(Tt,at));const gt=G.textures;if(at.length!==gt.length||at[0]!==s.COLOR_ATTACHMENT0){for(let _t=0,Ot=gt.length;_t<Ot;_t++)at[_t]=s.COLOR_ATTACHMENT0+_t;at.length=gt.length,ut=!0}}else at[0]!==s.BACK&&(at[0]=s.BACK,ut=!0);ut&&s.drawBuffers(at)}function Mt(G){return m!==G?(s.useProgram(G),m=G,!0):!1}const J={[as]:s.FUNC_ADD,[mu]:s.FUNC_SUBTRACT,[gu]:s.FUNC_REVERSE_SUBTRACT};J[vu]=s.MIN,J[bu]=s.MAX;const Y={[xu]:s.ZERO,[yu]:s.ONE,[_u]:s.SRC_COLOR,[Ko]:s.SRC_ALPHA,[Eu]:s.SRC_ALPHA_SATURATE,[Tu]:s.DST_COLOR,[Su]:s.DST_ALPHA,[Mu]:s.ONE_MINUS_SRC_COLOR,[jo]:s.ONE_MINUS_SRC_ALPHA,[Au]:s.ONE_MINUS_DST_COLOR,[wu]:s.ONE_MINUS_DST_ALPHA,[Cu]:s.CONSTANT_COLOR,[Ru]:s.ONE_MINUS_CONSTANT_COLOR,[Pu]:s.CONSTANT_ALPHA,[Lu]:s.ONE_MINUS_CONSTANT_ALPHA};function L(G,Tt,at,ut,gt,_t,Ot,qt,ne,Qt){if(G===Si){v===!0&&(W(s.BLEND),v=!1);return}if(v===!1&&(k(s.BLEND),v=!0),G!==pu){if(G!==p||Qt!==_){if((g!==as||y!==as)&&(s.blendEquation(s.FUNC_ADD),g=as,y=as),Qt)switch(G){case qs:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Fa:s.blendFunc(s.ONE,s.ONE);break;case vc:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case bc:s.blendFuncSeparate(s.ZERO,s.SRC_COLOR,s.ZERO,s.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",G);break}else switch(G){case qs:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Fa:s.blendFunc(s.SRC_ALPHA,s.ONE);break;case vc:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case bc:s.blendFunc(s.ZERO,s.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",G);break}b=null,x=null,C=null,w=null,S.set(0,0,0),A=0,p=G,_=Qt}return}gt=gt||Tt,_t=_t||at,Ot=Ot||ut,(Tt!==g||gt!==y)&&(s.blendEquationSeparate(J[Tt],J[gt]),g=Tt,y=gt),(at!==b||ut!==x||_t!==C||Ot!==w)&&(s.blendFuncSeparate(Y[at],Y[ut],Y[_t],Y[Ot]),b=at,x=ut,C=_t,w=Ot),(qt.equals(S)===!1||ne!==A)&&(s.blendColor(qt.r,qt.g,qt.b,ne),S.copy(qt),A=ne),p=G,_=!1}function yt(G,Tt){G.side===Sn?W(s.CULL_FACE):k(s.CULL_FACE);let at=G.side===vn;Tt&&(at=!at),ct(at),G.blending===qs&&G.transparent===!1?L(Si):L(G.blending,G.blendEquation,G.blendSrc,G.blendDst,G.blendEquationAlpha,G.blendSrcAlpha,G.blendDstAlpha,G.blendColor,G.blendAlpha,G.premultipliedAlpha),a.setFunc(G.depthFunc),a.setTest(G.depthTest),a.setMask(G.depthWrite),r.setMask(G.colorWrite);const ut=G.stencilWrite;o.setTest(ut),ut&&(o.setMask(G.stencilWriteMask),o.setFunc(G.stencilFunc,G.stencilRef,G.stencilFuncMask),o.setOp(G.stencilFail,G.stencilZFail,G.stencilZPass)),Vt(G.polygonOffset,G.polygonOffsetFactor,G.polygonOffsetUnits),G.alphaToCoverage===!0?k(s.SAMPLE_ALPHA_TO_COVERAGE):W(s.SAMPLE_ALPHA_TO_COVERAGE)}function ct(G){M!==G&&(G?s.frontFace(s.CW):s.frontFace(s.CCW),M=G)}function xt(G){G!==uu?(k(s.CULL_FACE),G!==T&&(G===gc?s.cullFace(s.BACK):G===fu?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):W(s.CULL_FACE),T=G}function wt(G){G!==F&&(z&&s.lineWidth(G),F=G)}function Vt(G,Tt,at){G?(k(s.POLYGON_OFFSET_FILL),(B!==Tt||V!==at)&&(s.polygonOffset(Tt,at),B=Tt,V=at)):W(s.POLYGON_OFFSET_FILL)}function Et(G){G?k(s.SCISSOR_TEST):W(s.SCISSOR_TEST)}function U(G){G===void 0&&(G=s.TEXTURE0+O-1),Q!==G&&(s.activeTexture(G),Q=G)}function E(G,Tt,at){at===void 0&&(Q===null?at=s.TEXTURE0+O-1:at=Q);let ut=X[at];ut===void 0&&(ut={type:void 0,texture:void 0},X[at]=ut),(ut.type!==G||ut.texture!==Tt)&&(Q!==at&&(s.activeTexture(at),Q=at),s.bindTexture(G,Tt||tt[G]),ut.type=G,ut.texture=Tt)}function Z(){const G=X[Q];G!==void 0&&G.type!==void 0&&(s.bindTexture(G.type,null),G.type=void 0,G.texture=void 0)}function ht(){try{s.compressedTexImage2D(...arguments)}catch(G){console.error("THREE.WebGLState:",G)}}function pt(){try{s.compressedTexImage3D(...arguments)}catch(G){console.error("THREE.WebGLState:",G)}}function nt(){try{s.texSubImage2D(...arguments)}catch(G){console.error("THREE.WebGLState:",G)}}function Ft(){try{s.texSubImage3D(...arguments)}catch(G){console.error("THREE.WebGLState:",G)}}function Rt(){try{s.compressedTexSubImage2D(...arguments)}catch(G){console.error("THREE.WebGLState:",G)}}function kt(){try{s.compressedTexSubImage3D(...arguments)}catch(G){console.error("THREE.WebGLState:",G)}}function rt(){try{s.texStorage2D(...arguments)}catch(G){console.error("THREE.WebGLState:",G)}}function K(){try{s.texStorage3D(...arguments)}catch(G){console.error("THREE.WebGLState:",G)}}function dt(){try{s.texImage2D(...arguments)}catch(G){console.error("THREE.WebGLState:",G)}}function St(){try{s.texImage3D(...arguments)}catch(G){console.error("THREE.WebGLState:",G)}}function bt(G){vt.equals(G)===!1&&(s.scissor(G.x,G.y,G.z,G.w),vt.copy(G))}function Ct(G){I.equals(G)===!1&&(s.viewport(G.x,G.y,G.z,G.w),I.copy(G))}function Ut(G,Tt){let at=c.get(Tt);at===void 0&&(at=new WeakMap,c.set(Tt,at));let ut=at.get(G);ut===void 0&&(ut=s.getUniformBlockIndex(Tt,G.name),at.set(G,ut))}function It(G,Tt){const ut=c.get(Tt).get(G);l.get(Tt)!==ut&&(s.uniformBlockBinding(Tt,ut,G.__bindingPointIndex),l.set(Tt,ut))}function Wt(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),a.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),d={},Q=null,X={},f={},h=new WeakMap,u=[],m=null,v=!1,p=null,g=null,b=null,x=null,y=null,C=null,w=null,S=new At(0,0,0),A=0,_=!1,M=null,T=null,F=null,B=null,V=null,vt.set(0,0,s.canvas.width,s.canvas.height),I.set(0,0,s.canvas.width,s.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:k,disable:W,bindFramebuffer:it,drawBuffers:ft,useProgram:Mt,setBlending:L,setMaterial:yt,setFlipSided:ct,setCullFace:xt,setLineWidth:wt,setPolygonOffset:Vt,setScissorTest:Et,activeTexture:U,bindTexture:E,unbindTexture:Z,compressedTexImage2D:ht,compressedTexImage3D:pt,texImage2D:dt,texImage3D:St,updateUBOMapping:Ut,uniformBlockBinding:It,texStorage2D:rt,texStorage3D:K,texSubImage2D:nt,texSubImage3D:Ft,compressedTexSubImage2D:Rt,compressedTexSubImage3D:kt,scissor:bt,viewport:Ct,reset:Wt}}function nv(s,t,e,n,i,r,a){const o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Pt,d=new WeakMap;let f;const h=new WeakMap;let u=!1;try{u=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(U,E){return u?new OffscreenCanvas(U,E):Ba("canvas")}function v(U,E,Z){let ht=1;const pt=Et(U);if((pt.width>Z||pt.height>Z)&&(ht=Z/Math.max(pt.width,pt.height)),ht<1)if(typeof HTMLImageElement<"u"&&U instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&U instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&U instanceof ImageBitmap||typeof VideoFrame<"u"&&U instanceof VideoFrame){const nt=Math.floor(ht*pt.width),Ft=Math.floor(ht*pt.height);f===void 0&&(f=m(nt,Ft));const Rt=E?m(nt,Ft):f;return Rt.width=nt,Rt.height=Ft,Rt.getContext("2d").drawImage(U,0,0,nt,Ft),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+pt.width+"x"+pt.height+") to ("+nt+"x"+Ft+")."),Rt}else return"data"in U&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+pt.width+"x"+pt.height+")."),U;return U}function p(U){return U.generateMipmaps}function g(U){s.generateMipmap(U)}function b(U){return U.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:U.isWebGL3DRenderTarget?s.TEXTURE_3D:U.isWebGLArrayRenderTarget||U.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function x(U,E,Z,ht,pt=!1){if(U!==null){if(s[U]!==void 0)return s[U];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+U+"'")}let nt=E;if(E===s.RED&&(Z===s.FLOAT&&(nt=s.R32F),Z===s.HALF_FLOAT&&(nt=s.R16F),Z===s.UNSIGNED_BYTE&&(nt=s.R8)),E===s.RED_INTEGER&&(Z===s.UNSIGNED_BYTE&&(nt=s.R8UI),Z===s.UNSIGNED_SHORT&&(nt=s.R16UI),Z===s.UNSIGNED_INT&&(nt=s.R32UI),Z===s.BYTE&&(nt=s.R8I),Z===s.SHORT&&(nt=s.R16I),Z===s.INT&&(nt=s.R32I)),E===s.RG&&(Z===s.FLOAT&&(nt=s.RG32F),Z===s.HALF_FLOAT&&(nt=s.RG16F),Z===s.UNSIGNED_BYTE&&(nt=s.RG8)),E===s.RG_INTEGER&&(Z===s.UNSIGNED_BYTE&&(nt=s.RG8UI),Z===s.UNSIGNED_SHORT&&(nt=s.RG16UI),Z===s.UNSIGNED_INT&&(nt=s.RG32UI),Z===s.BYTE&&(nt=s.RG8I),Z===s.SHORT&&(nt=s.RG16I),Z===s.INT&&(nt=s.RG32I)),E===s.RGB_INTEGER&&(Z===s.UNSIGNED_BYTE&&(nt=s.RGB8UI),Z===s.UNSIGNED_SHORT&&(nt=s.RGB16UI),Z===s.UNSIGNED_INT&&(nt=s.RGB32UI),Z===s.BYTE&&(nt=s.RGB8I),Z===s.SHORT&&(nt=s.RGB16I),Z===s.INT&&(nt=s.RGB32I)),E===s.RGBA_INTEGER&&(Z===s.UNSIGNED_BYTE&&(nt=s.RGBA8UI),Z===s.UNSIGNED_SHORT&&(nt=s.RGBA16UI),Z===s.UNSIGNED_INT&&(nt=s.RGBA32UI),Z===s.BYTE&&(nt=s.RGBA8I),Z===s.SHORT&&(nt=s.RGBA16I),Z===s.INT&&(nt=s.RGBA32I)),E===s.RGB&&Z===s.UNSIGNED_INT_5_9_9_9_REV&&(nt=s.RGB9_E5),E===s.RGBA){const Ft=pt?Na:pe.getTransfer(ht);Z===s.FLOAT&&(nt=s.RGBA32F),Z===s.HALF_FLOAT&&(nt=s.RGBA16F),Z===s.UNSIGNED_BYTE&&(nt=Ft===_e?s.SRGB8_ALPHA8:s.RGBA8),Z===s.UNSIGNED_SHORT_4_4_4_4&&(nt=s.RGBA4),Z===s.UNSIGNED_SHORT_5_5_5_1&&(nt=s.RGB5_A1)}return(nt===s.R16F||nt===s.R32F||nt===s.RG16F||nt===s.RG32F||nt===s.RGBA16F||nt===s.RGBA32F)&&t.get("EXT_color_buffer_float"),nt}function y(U,E){let Z;return U?E===null||E===us||E===Js?Z=s.DEPTH24_STENCIL8:E===ai?Z=s.DEPTH32F_STENCIL8:E===Ar&&(Z=s.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):E===null||E===us||E===Js?Z=s.DEPTH_COMPONENT24:E===ai?Z=s.DEPTH_COMPONENT32F:E===Ar&&(Z=s.DEPTH_COMPONENT16),Z}function C(U,E){return p(U)===!0||U.isFramebufferTexture&&U.minFilter!==Pn&&U.minFilter!==ri?Math.log2(Math.max(E.width,E.height))+1:U.mipmaps!==void 0&&U.mipmaps.length>0?U.mipmaps.length:U.isCompressedTexture&&Array.isArray(U.image)?E.mipmaps.length:1}function w(U){const E=U.target;E.removeEventListener("dispose",w),A(E),E.isVideoTexture&&d.delete(E)}function S(U){const E=U.target;E.removeEventListener("dispose",S),M(E)}function A(U){const E=n.get(U);if(E.__webglInit===void 0)return;const Z=U.source,ht=h.get(Z);if(ht){const pt=ht[E.__cacheKey];pt.usedTimes--,pt.usedTimes===0&&_(U),Object.keys(ht).length===0&&h.delete(Z)}n.remove(U)}function _(U){const E=n.get(U);s.deleteTexture(E.__webglTexture);const Z=U.source,ht=h.get(Z);delete ht[E.__cacheKey],a.memory.textures--}function M(U){const E=n.get(U);if(U.depthTexture&&(U.depthTexture.dispose(),n.remove(U.depthTexture)),U.isWebGLCubeRenderTarget)for(let ht=0;ht<6;ht++){if(Array.isArray(E.__webglFramebuffer[ht]))for(let pt=0;pt<E.__webglFramebuffer[ht].length;pt++)s.deleteFramebuffer(E.__webglFramebuffer[ht][pt]);else s.deleteFramebuffer(E.__webglFramebuffer[ht]);E.__webglDepthbuffer&&s.deleteRenderbuffer(E.__webglDepthbuffer[ht])}else{if(Array.isArray(E.__webglFramebuffer))for(let ht=0;ht<E.__webglFramebuffer.length;ht++)s.deleteFramebuffer(E.__webglFramebuffer[ht]);else s.deleteFramebuffer(E.__webglFramebuffer);if(E.__webglDepthbuffer&&s.deleteRenderbuffer(E.__webglDepthbuffer),E.__webglMultisampledFramebuffer&&s.deleteFramebuffer(E.__webglMultisampledFramebuffer),E.__webglColorRenderbuffer)for(let ht=0;ht<E.__webglColorRenderbuffer.length;ht++)E.__webglColorRenderbuffer[ht]&&s.deleteRenderbuffer(E.__webglColorRenderbuffer[ht]);E.__webglDepthRenderbuffer&&s.deleteRenderbuffer(E.__webglDepthRenderbuffer)}const Z=U.textures;for(let ht=0,pt=Z.length;ht<pt;ht++){const nt=n.get(Z[ht]);nt.__webglTexture&&(s.deleteTexture(nt.__webglTexture),a.memory.textures--),n.remove(Z[ht])}n.remove(U)}let T=0;function F(){T=0}function B(){const U=T;return U>=i.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+U+" texture units while this GPU supports only "+i.maxTextures),T+=1,U}function V(U){const E=[];return E.push(U.wrapS),E.push(U.wrapT),E.push(U.wrapR||0),E.push(U.magFilter),E.push(U.minFilter),E.push(U.anisotropy),E.push(U.internalFormat),E.push(U.format),E.push(U.type),E.push(U.generateMipmaps),E.push(U.premultiplyAlpha),E.push(U.flipY),E.push(U.unpackAlignment),E.push(U.colorSpace),E.join()}function O(U,E){const Z=n.get(U);if(U.isVideoTexture&&wt(U),U.isRenderTargetTexture===!1&&U.version>0&&Z.__version!==U.version){const ht=U.image;if(ht===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(ht.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{I(Z,U,E);return}}e.bindTexture(s.TEXTURE_2D,Z.__webglTexture,s.TEXTURE0+E)}function z(U,E){const Z=n.get(U);if(U.version>0&&Z.__version!==U.version){I(Z,U,E);return}e.bindTexture(s.TEXTURE_2D_ARRAY,Z.__webglTexture,s.TEXTURE0+E)}function H(U,E){const Z=n.get(U);if(U.version>0&&Z.__version!==U.version){I(Z,U,E);return}e.bindTexture(s.TEXTURE_3D,Z.__webglTexture,s.TEXTURE0+E)}function N(U,E){const Z=n.get(U);if(U.version>0&&Z.__version!==U.version){q(Z,U,E);return}e.bindTexture(s.TEXTURE_CUBE_MAP,Z.__webglTexture,s.TEXTURE0+E)}const Q={[ol]:s.REPEAT,[hs]:s.CLAMP_TO_EDGE,[ll]:s.MIRRORED_REPEAT},X={[Pn]:s.NEAREST,[Iu]:s.NEAREST_MIPMAP_NEAREST,[Fr]:s.NEAREST_MIPMAP_LINEAR,[ri]:s.LINEAR,[no]:s.LINEAR_MIPMAP_NEAREST,[ds]:s.LINEAR_MIPMAP_LINEAR},et={[zu]:s.NEVER,[Wu]:s.ALWAYS,[Bu]:s.LESS,[_d]:s.LEQUAL,[Ou]:s.EQUAL,[Gu]:s.GEQUAL,[Hu]:s.GREATER,[Vu]:s.NOTEQUAL};function lt(U,E){if(E.type===ai&&t.has("OES_texture_float_linear")===!1&&(E.magFilter===ri||E.magFilter===no||E.magFilter===Fr||E.magFilter===ds||E.minFilter===ri||E.minFilter===no||E.minFilter===Fr||E.minFilter===ds)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(U,s.TEXTURE_WRAP_S,Q[E.wrapS]),s.texParameteri(U,s.TEXTURE_WRAP_T,Q[E.wrapT]),(U===s.TEXTURE_3D||U===s.TEXTURE_2D_ARRAY)&&s.texParameteri(U,s.TEXTURE_WRAP_R,Q[E.wrapR]),s.texParameteri(U,s.TEXTURE_MAG_FILTER,X[E.magFilter]),s.texParameteri(U,s.TEXTURE_MIN_FILTER,X[E.minFilter]),E.compareFunction&&(s.texParameteri(U,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(U,s.TEXTURE_COMPARE_FUNC,et[E.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(E.magFilter===Pn||E.minFilter!==Fr&&E.minFilter!==ds||E.type===ai&&t.has("OES_texture_float_linear")===!1)return;if(E.anisotropy>1||n.get(E).__currentAnisotropy){const Z=t.get("EXT_texture_filter_anisotropic");s.texParameterf(U,Z.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(E.anisotropy,i.getMaxAnisotropy())),n.get(E).__currentAnisotropy=E.anisotropy}}}function vt(U,E){let Z=!1;U.__webglInit===void 0&&(U.__webglInit=!0,E.addEventListener("dispose",w));const ht=E.source;let pt=h.get(ht);pt===void 0&&(pt={},h.set(ht,pt));const nt=V(E);if(nt!==U.__cacheKey){pt[nt]===void 0&&(pt[nt]={texture:s.createTexture(),usedTimes:0},a.memory.textures++,Z=!0),pt[nt].usedTimes++;const Ft=pt[U.__cacheKey];Ft!==void 0&&(pt[U.__cacheKey].usedTimes--,Ft.usedTimes===0&&_(E)),U.__cacheKey=nt,U.__webglTexture=pt[nt].texture}return Z}function I(U,E,Z){let ht=s.TEXTURE_2D;(E.isDataArrayTexture||E.isCompressedArrayTexture)&&(ht=s.TEXTURE_2D_ARRAY),E.isData3DTexture&&(ht=s.TEXTURE_3D);const pt=vt(U,E),nt=E.source;e.bindTexture(ht,U.__webglTexture,s.TEXTURE0+Z);const Ft=n.get(nt);if(nt.version!==Ft.__version||pt===!0){e.activeTexture(s.TEXTURE0+Z);const Rt=pe.getPrimaries(pe.workingColorSpace),kt=E.colorSpace===zi?null:pe.getPrimaries(E.colorSpace),rt=E.colorSpace===zi||Rt===kt?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,E.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,E.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,rt);let K=v(E.image,!1,i.maxTextureSize);K=Vt(E,K);const dt=r.convert(E.format,E.colorSpace),St=r.convert(E.type);let bt=x(E.internalFormat,dt,St,E.colorSpace,E.isVideoTexture);lt(ht,E);let Ct;const Ut=E.mipmaps,It=E.isVideoTexture!==!0,Wt=Ft.__version===void 0||pt===!0,G=nt.dataReady,Tt=C(E,K);if(E.isDepthTexture)bt=y(E.format===Qs,E.type),Wt&&(It?e.texStorage2D(s.TEXTURE_2D,1,bt,K.width,K.height):e.texImage2D(s.TEXTURE_2D,0,bt,K.width,K.height,0,dt,St,null));else if(E.isDataTexture)if(Ut.length>0){It&&Wt&&e.texStorage2D(s.TEXTURE_2D,Tt,bt,Ut[0].width,Ut[0].height);for(let at=0,ut=Ut.length;at<ut;at++)Ct=Ut[at],It?G&&e.texSubImage2D(s.TEXTURE_2D,at,0,0,Ct.width,Ct.height,dt,St,Ct.data):e.texImage2D(s.TEXTURE_2D,at,bt,Ct.width,Ct.height,0,dt,St,Ct.data);E.generateMipmaps=!1}else It?(Wt&&e.texStorage2D(s.TEXTURE_2D,Tt,bt,K.width,K.height),G&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,K.width,K.height,dt,St,K.data)):e.texImage2D(s.TEXTURE_2D,0,bt,K.width,K.height,0,dt,St,K.data);else if(E.isCompressedTexture)if(E.isCompressedArrayTexture){It&&Wt&&e.texStorage3D(s.TEXTURE_2D_ARRAY,Tt,bt,Ut[0].width,Ut[0].height,K.depth);for(let at=0,ut=Ut.length;at<ut;at++)if(Ct=Ut[at],E.format!==ti)if(dt!==null)if(It){if(G)if(E.layerUpdates.size>0){const gt=Jc(Ct.width,Ct.height,E.format,E.type);for(const _t of E.layerUpdates){const Ot=Ct.data.subarray(_t*gt/Ct.data.BYTES_PER_ELEMENT,(_t+1)*gt/Ct.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,at,0,0,_t,Ct.width,Ct.height,1,dt,Ot)}E.clearLayerUpdates()}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,at,0,0,0,Ct.width,Ct.height,K.depth,dt,Ct.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,at,bt,Ct.width,Ct.height,K.depth,0,Ct.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else It?G&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,at,0,0,0,Ct.width,Ct.height,K.depth,dt,St,Ct.data):e.texImage3D(s.TEXTURE_2D_ARRAY,at,bt,Ct.width,Ct.height,K.depth,0,dt,St,Ct.data)}else{It&&Wt&&e.texStorage2D(s.TEXTURE_2D,Tt,bt,Ut[0].width,Ut[0].height);for(let at=0,ut=Ut.length;at<ut;at++)Ct=Ut[at],E.format!==ti?dt!==null?It?G&&e.compressedTexSubImage2D(s.TEXTURE_2D,at,0,0,Ct.width,Ct.height,dt,Ct.data):e.compressedTexImage2D(s.TEXTURE_2D,at,bt,Ct.width,Ct.height,0,Ct.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):It?G&&e.texSubImage2D(s.TEXTURE_2D,at,0,0,Ct.width,Ct.height,dt,St,Ct.data):e.texImage2D(s.TEXTURE_2D,at,bt,Ct.width,Ct.height,0,dt,St,Ct.data)}else if(E.isDataArrayTexture)if(It){if(Wt&&e.texStorage3D(s.TEXTURE_2D_ARRAY,Tt,bt,K.width,K.height,K.depth),G)if(E.layerUpdates.size>0){const at=Jc(K.width,K.height,E.format,E.type);for(const ut of E.layerUpdates){const gt=K.data.subarray(ut*at/K.data.BYTES_PER_ELEMENT,(ut+1)*at/K.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,ut,K.width,K.height,1,dt,St,gt)}E.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,K.width,K.height,K.depth,dt,St,K.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,bt,K.width,K.height,K.depth,0,dt,St,K.data);else if(E.isData3DTexture)It?(Wt&&e.texStorage3D(s.TEXTURE_3D,Tt,bt,K.width,K.height,K.depth),G&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,K.width,K.height,K.depth,dt,St,K.data)):e.texImage3D(s.TEXTURE_3D,0,bt,K.width,K.height,K.depth,0,dt,St,K.data);else if(E.isFramebufferTexture){if(Wt)if(It)e.texStorage2D(s.TEXTURE_2D,Tt,bt,K.width,K.height);else{let at=K.width,ut=K.height;for(let gt=0;gt<Tt;gt++)e.texImage2D(s.TEXTURE_2D,gt,bt,at,ut,0,dt,St,null),at>>=1,ut>>=1}}else if(Ut.length>0){if(It&&Wt){const at=Et(Ut[0]);e.texStorage2D(s.TEXTURE_2D,Tt,bt,at.width,at.height)}for(let at=0,ut=Ut.length;at<ut;at++)Ct=Ut[at],It?G&&e.texSubImage2D(s.TEXTURE_2D,at,0,0,dt,St,Ct):e.texImage2D(s.TEXTURE_2D,at,bt,dt,St,Ct);E.generateMipmaps=!1}else if(It){if(Wt){const at=Et(K);e.texStorage2D(s.TEXTURE_2D,Tt,bt,at.width,at.height)}G&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,dt,St,K)}else e.texImage2D(s.TEXTURE_2D,0,bt,dt,St,K);p(E)&&g(ht),Ft.__version=nt.version,E.onUpdate&&E.onUpdate(E)}U.__version=E.version}function q(U,E,Z){if(E.image.length!==6)return;const ht=vt(U,E),pt=E.source;e.bindTexture(s.TEXTURE_CUBE_MAP,U.__webglTexture,s.TEXTURE0+Z);const nt=n.get(pt);if(pt.version!==nt.__version||ht===!0){e.activeTexture(s.TEXTURE0+Z);const Ft=pe.getPrimaries(pe.workingColorSpace),Rt=E.colorSpace===zi?null:pe.getPrimaries(E.colorSpace),kt=E.colorSpace===zi||Ft===Rt?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,E.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,E.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,kt);const rt=E.isCompressedTexture||E.image[0].isCompressedTexture,K=E.image[0]&&E.image[0].isDataTexture,dt=[];for(let ut=0;ut<6;ut++)!rt&&!K?dt[ut]=v(E.image[ut],!0,i.maxCubemapSize):dt[ut]=K?E.image[ut].image:E.image[ut],dt[ut]=Vt(E,dt[ut]);const St=dt[0],bt=r.convert(E.format,E.colorSpace),Ct=r.convert(E.type),Ut=x(E.internalFormat,bt,Ct,E.colorSpace),It=E.isVideoTexture!==!0,Wt=nt.__version===void 0||ht===!0,G=pt.dataReady;let Tt=C(E,St);lt(s.TEXTURE_CUBE_MAP,E);let at;if(rt){It&&Wt&&e.texStorage2D(s.TEXTURE_CUBE_MAP,Tt,Ut,St.width,St.height);for(let ut=0;ut<6;ut++){at=dt[ut].mipmaps;for(let gt=0;gt<at.length;gt++){const _t=at[gt];E.format!==ti?bt!==null?It?G&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ut,gt,0,0,_t.width,_t.height,bt,_t.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ut,gt,Ut,_t.width,_t.height,0,_t.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):It?G&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ut,gt,0,0,_t.width,_t.height,bt,Ct,_t.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ut,gt,Ut,_t.width,_t.height,0,bt,Ct,_t.data)}}}else{if(at=E.mipmaps,It&&Wt){at.length>0&&Tt++;const ut=Et(dt[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,Tt,Ut,ut.width,ut.height)}for(let ut=0;ut<6;ut++)if(K){It?G&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ut,0,0,0,dt[ut].width,dt[ut].height,bt,Ct,dt[ut].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ut,0,Ut,dt[ut].width,dt[ut].height,0,bt,Ct,dt[ut].data);for(let gt=0;gt<at.length;gt++){const Ot=at[gt].image[ut].image;It?G&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ut,gt+1,0,0,Ot.width,Ot.height,bt,Ct,Ot.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ut,gt+1,Ut,Ot.width,Ot.height,0,bt,Ct,Ot.data)}}else{It?G&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ut,0,0,0,bt,Ct,dt[ut]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ut,0,Ut,bt,Ct,dt[ut]);for(let gt=0;gt<at.length;gt++){const _t=at[gt];It?G&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ut,gt+1,0,0,bt,Ct,_t.image[ut]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ut,gt+1,Ut,bt,Ct,_t.image[ut])}}}p(E)&&g(s.TEXTURE_CUBE_MAP),nt.__version=pt.version,E.onUpdate&&E.onUpdate(E)}U.__version=E.version}function tt(U,E,Z,ht,pt,nt){const Ft=r.convert(Z.format,Z.colorSpace),Rt=r.convert(Z.type),kt=x(Z.internalFormat,Ft,Rt,Z.colorSpace),rt=n.get(E),K=n.get(Z);if(K.__renderTarget=E,!rt.__hasExternalTextures){const dt=Math.max(1,E.width>>nt),St=Math.max(1,E.height>>nt);pt===s.TEXTURE_3D||pt===s.TEXTURE_2D_ARRAY?e.texImage3D(pt,nt,kt,dt,St,E.depth,0,Ft,Rt,null):e.texImage2D(pt,nt,kt,dt,St,0,Ft,Rt,null)}e.bindFramebuffer(s.FRAMEBUFFER,U),xt(E)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,ht,pt,K.__webglTexture,0,ct(E)):(pt===s.TEXTURE_2D||pt>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&pt<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,ht,pt,K.__webglTexture,nt),e.bindFramebuffer(s.FRAMEBUFFER,null)}function k(U,E,Z){if(s.bindRenderbuffer(s.RENDERBUFFER,U),E.depthBuffer){const ht=E.depthTexture,pt=ht&&ht.isDepthTexture?ht.type:null,nt=y(E.stencilBuffer,pt),Ft=E.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,Rt=ct(E);xt(E)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,Rt,nt,E.width,E.height):Z?s.renderbufferStorageMultisample(s.RENDERBUFFER,Rt,nt,E.width,E.height):s.renderbufferStorage(s.RENDERBUFFER,nt,E.width,E.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,Ft,s.RENDERBUFFER,U)}else{const ht=E.textures;for(let pt=0;pt<ht.length;pt++){const nt=ht[pt],Ft=r.convert(nt.format,nt.colorSpace),Rt=r.convert(nt.type),kt=x(nt.internalFormat,Ft,Rt,nt.colorSpace),rt=ct(E);Z&&xt(E)===!1?s.renderbufferStorageMultisample(s.RENDERBUFFER,rt,kt,E.width,E.height):xt(E)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,rt,kt,E.width,E.height):s.renderbufferStorage(s.RENDERBUFFER,kt,E.width,E.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function W(U,E){if(E&&E.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(s.FRAMEBUFFER,U),!(E.depthTexture&&E.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const ht=n.get(E.depthTexture);ht.__renderTarget=E,(!ht.__webglTexture||E.depthTexture.image.width!==E.width||E.depthTexture.image.height!==E.height)&&(E.depthTexture.image.width=E.width,E.depthTexture.image.height=E.height,E.depthTexture.needsUpdate=!0),O(E.depthTexture,0);const pt=ht.__webglTexture,nt=ct(E);if(E.depthTexture.format===$s)xt(E)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,pt,0,nt):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,pt,0);else if(E.depthTexture.format===Qs)xt(E)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,pt,0,nt):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,pt,0);else throw new Error("Unknown depthTexture format")}function it(U){const E=n.get(U),Z=U.isWebGLCubeRenderTarget===!0;if(E.__boundDepthTexture!==U.depthTexture){const ht=U.depthTexture;if(E.__depthDisposeCallback&&E.__depthDisposeCallback(),ht){const pt=()=>{delete E.__boundDepthTexture,delete E.__depthDisposeCallback,ht.removeEventListener("dispose",pt)};ht.addEventListener("dispose",pt),E.__depthDisposeCallback=pt}E.__boundDepthTexture=ht}if(U.depthTexture&&!E.__autoAllocateDepthBuffer){if(Z)throw new Error("target.depthTexture not supported in Cube render targets");W(E.__webglFramebuffer,U)}else if(Z){E.__webglDepthbuffer=[];for(let ht=0;ht<6;ht++)if(e.bindFramebuffer(s.FRAMEBUFFER,E.__webglFramebuffer[ht]),E.__webglDepthbuffer[ht]===void 0)E.__webglDepthbuffer[ht]=s.createRenderbuffer(),k(E.__webglDepthbuffer[ht],U,!1);else{const pt=U.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,nt=E.__webglDepthbuffer[ht];s.bindRenderbuffer(s.RENDERBUFFER,nt),s.framebufferRenderbuffer(s.FRAMEBUFFER,pt,s.RENDERBUFFER,nt)}}else if(e.bindFramebuffer(s.FRAMEBUFFER,E.__webglFramebuffer),E.__webglDepthbuffer===void 0)E.__webglDepthbuffer=s.createRenderbuffer(),k(E.__webglDepthbuffer,U,!1);else{const ht=U.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,pt=E.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,pt),s.framebufferRenderbuffer(s.FRAMEBUFFER,ht,s.RENDERBUFFER,pt)}e.bindFramebuffer(s.FRAMEBUFFER,null)}function ft(U,E,Z){const ht=n.get(U);E!==void 0&&tt(ht.__webglFramebuffer,U,U.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),Z!==void 0&&it(U)}function Mt(U){const E=U.texture,Z=n.get(U),ht=n.get(E);U.addEventListener("dispose",S);const pt=U.textures,nt=U.isWebGLCubeRenderTarget===!0,Ft=pt.length>1;if(Ft||(ht.__webglTexture===void 0&&(ht.__webglTexture=s.createTexture()),ht.__version=E.version,a.memory.textures++),nt){Z.__webglFramebuffer=[];for(let Rt=0;Rt<6;Rt++)if(E.mipmaps&&E.mipmaps.length>0){Z.__webglFramebuffer[Rt]=[];for(let kt=0;kt<E.mipmaps.length;kt++)Z.__webglFramebuffer[Rt][kt]=s.createFramebuffer()}else Z.__webglFramebuffer[Rt]=s.createFramebuffer()}else{if(E.mipmaps&&E.mipmaps.length>0){Z.__webglFramebuffer=[];for(let Rt=0;Rt<E.mipmaps.length;Rt++)Z.__webglFramebuffer[Rt]=s.createFramebuffer()}else Z.__webglFramebuffer=s.createFramebuffer();if(Ft)for(let Rt=0,kt=pt.length;Rt<kt;Rt++){const rt=n.get(pt[Rt]);rt.__webglTexture===void 0&&(rt.__webglTexture=s.createTexture(),a.memory.textures++)}if(U.samples>0&&xt(U)===!1){Z.__webglMultisampledFramebuffer=s.createFramebuffer(),Z.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,Z.__webglMultisampledFramebuffer);for(let Rt=0;Rt<pt.length;Rt++){const kt=pt[Rt];Z.__webglColorRenderbuffer[Rt]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,Z.__webglColorRenderbuffer[Rt]);const rt=r.convert(kt.format,kt.colorSpace),K=r.convert(kt.type),dt=x(kt.internalFormat,rt,K,kt.colorSpace,U.isXRRenderTarget===!0),St=ct(U);s.renderbufferStorageMultisample(s.RENDERBUFFER,St,dt,U.width,U.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+Rt,s.RENDERBUFFER,Z.__webglColorRenderbuffer[Rt])}s.bindRenderbuffer(s.RENDERBUFFER,null),U.depthBuffer&&(Z.__webglDepthRenderbuffer=s.createRenderbuffer(),k(Z.__webglDepthRenderbuffer,U,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if(nt){e.bindTexture(s.TEXTURE_CUBE_MAP,ht.__webglTexture),lt(s.TEXTURE_CUBE_MAP,E);for(let Rt=0;Rt<6;Rt++)if(E.mipmaps&&E.mipmaps.length>0)for(let kt=0;kt<E.mipmaps.length;kt++)tt(Z.__webglFramebuffer[Rt][kt],U,E,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+Rt,kt);else tt(Z.__webglFramebuffer[Rt],U,E,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+Rt,0);p(E)&&g(s.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(Ft){for(let Rt=0,kt=pt.length;Rt<kt;Rt++){const rt=pt[Rt],K=n.get(rt);e.bindTexture(s.TEXTURE_2D,K.__webglTexture),lt(s.TEXTURE_2D,rt),tt(Z.__webglFramebuffer,U,rt,s.COLOR_ATTACHMENT0+Rt,s.TEXTURE_2D,0),p(rt)&&g(s.TEXTURE_2D)}e.unbindTexture()}else{let Rt=s.TEXTURE_2D;if((U.isWebGL3DRenderTarget||U.isWebGLArrayRenderTarget)&&(Rt=U.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(Rt,ht.__webglTexture),lt(Rt,E),E.mipmaps&&E.mipmaps.length>0)for(let kt=0;kt<E.mipmaps.length;kt++)tt(Z.__webglFramebuffer[kt],U,E,s.COLOR_ATTACHMENT0,Rt,kt);else tt(Z.__webglFramebuffer,U,E,s.COLOR_ATTACHMENT0,Rt,0);p(E)&&g(Rt),e.unbindTexture()}U.depthBuffer&&it(U)}function J(U){const E=U.textures;for(let Z=0,ht=E.length;Z<ht;Z++){const pt=E[Z];if(p(pt)){const nt=b(U),Ft=n.get(pt).__webglTexture;e.bindTexture(nt,Ft),g(nt),e.unbindTexture()}}}const Y=[],L=[];function yt(U){if(U.samples>0){if(xt(U)===!1){const E=U.textures,Z=U.width,ht=U.height;let pt=s.COLOR_BUFFER_BIT;const nt=U.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,Ft=n.get(U),Rt=E.length>1;if(Rt)for(let kt=0;kt<E.length;kt++)e.bindFramebuffer(s.FRAMEBUFFER,Ft.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+kt,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,Ft.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+kt,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,Ft.__webglMultisampledFramebuffer),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,Ft.__webglFramebuffer);for(let kt=0;kt<E.length;kt++){if(U.resolveDepthBuffer&&(U.depthBuffer&&(pt|=s.DEPTH_BUFFER_BIT),U.stencilBuffer&&U.resolveStencilBuffer&&(pt|=s.STENCIL_BUFFER_BIT)),Rt){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,Ft.__webglColorRenderbuffer[kt]);const rt=n.get(E[kt]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,rt,0)}s.blitFramebuffer(0,0,Z,ht,0,0,Z,ht,pt,s.NEAREST),l===!0&&(Y.length=0,L.length=0,Y.push(s.COLOR_ATTACHMENT0+kt),U.depthBuffer&&U.resolveDepthBuffer===!1&&(Y.push(nt),L.push(nt),s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,L)),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,Y))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),Rt)for(let kt=0;kt<E.length;kt++){e.bindFramebuffer(s.FRAMEBUFFER,Ft.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+kt,s.RENDERBUFFER,Ft.__webglColorRenderbuffer[kt]);const rt=n.get(E[kt]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,Ft.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+kt,s.TEXTURE_2D,rt,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,Ft.__webglMultisampledFramebuffer)}else if(U.depthBuffer&&U.resolveDepthBuffer===!1&&l){const E=U.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[E])}}}function ct(U){return Math.min(i.maxSamples,U.samples)}function xt(U){const E=n.get(U);return U.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&E.__useRenderToTexture!==!1}function wt(U){const E=a.render.frame;d.get(U)!==E&&(d.set(U,E),U.update())}function Vt(U,E){const Z=U.colorSpace,ht=U.format,pt=U.type;return U.isCompressedTexture===!0||U.isVideoTexture===!0||Z!==tr&&Z!==zi&&(pe.getTransfer(Z)===_e?(ht!==ti||pt!==Ti)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",Z)),E}function Et(U){return typeof HTMLImageElement<"u"&&U instanceof HTMLImageElement?(c.width=U.naturalWidth||U.width,c.height=U.naturalHeight||U.height):typeof VideoFrame<"u"&&U instanceof VideoFrame?(c.width=U.displayWidth,c.height=U.displayHeight):(c.width=U.width,c.height=U.height),c}this.allocateTextureUnit=B,this.resetTextureUnits=F,this.setTexture2D=O,this.setTexture2DArray=z,this.setTexture3D=H,this.setTextureCube=N,this.rebindTextures=ft,this.setupRenderTarget=Mt,this.updateRenderTargetMipmap=J,this.updateMultisampleRenderTarget=yt,this.setupDepthRenderbuffer=it,this.setupFrameBufferTexture=tt,this.useMultisampledRTT=xt}function iv(s,t){function e(n,i=zi){let r;const a=pe.getTransfer(i);if(n===Ti)return s.UNSIGNED_BYTE;if(n===$l)return s.UNSIGNED_SHORT_4_4_4_4;if(n===Yl)return s.UNSIGNED_SHORT_5_5_5_1;if(n===fd)return s.UNSIGNED_INT_5_9_9_9_REV;if(n===dd)return s.BYTE;if(n===ud)return s.SHORT;if(n===Ar)return s.UNSIGNED_SHORT;if(n===ql)return s.INT;if(n===us)return s.UNSIGNED_INT;if(n===ai)return s.FLOAT;if(n===oi)return s.HALF_FLOAT;if(n===pd)return s.ALPHA;if(n===md)return s.RGB;if(n===ti)return s.RGBA;if(n===gd)return s.LUMINANCE;if(n===vd)return s.LUMINANCE_ALPHA;if(n===$s)return s.DEPTH_COMPONENT;if(n===Qs)return s.DEPTH_STENCIL;if(n===Zl)return s.RED;if(n===Kl)return s.RED_INTEGER;if(n===bd)return s.RG;if(n===jl)return s.RG_INTEGER;if(n===Jl)return s.RGBA_INTEGER;if(n===Pa||n===La||n===ka||n===Da)if(a===_e)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Pa)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===La)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===ka)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Da)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Pa)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===La)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===ka)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Da)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===cl||n===hl||n===dl||n===ul)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===cl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===hl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===dl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===ul)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===fl||n===pl||n===ml)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===fl||n===pl)return a===_e?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===ml)return a===_e?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===gl||n===vl||n===bl||n===xl||n===yl||n===_l||n===Ml||n===Sl||n===wl||n===Tl||n===Al||n===El||n===Cl||n===Rl)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===gl)return a===_e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===vl)return a===_e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===bl)return a===_e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===xl)return a===_e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===yl)return a===_e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===_l)return a===_e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Ml)return a===_e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Sl)return a===_e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===wl)return a===_e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Tl)return a===_e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Al)return a===_e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===El)return a===_e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Cl)return a===_e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Rl)return a===_e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Ia||n===Pl||n===Ll)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Ia)return a===_e?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Pl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Ll)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===xd||n===kl||n===Dl||n===Il)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===Ia)return r.COMPRESSED_RED_RGTC1_EXT;if(n===kl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Dl)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Il)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Js?s.UNSIGNED_INT_24_8:s[n]!==void 0?s[n]:null}return{convert:e}}const sv=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,rv=`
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

}`;class av{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,n){if(this.texture===null){const i=new bn,r=t.properties.get(i);r.__webglTexture=e.texture,(e.depthNear!==n.depthNear||e.depthFar!==n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,n=new Ye({vertexShader:sv,fragmentShader:rv,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Yt(new Dr(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class ov extends sr{constructor(t,e){super();const n=this;let i=null,r=1,a=null,o="local-floor",l=1,c=null,d=null,f=null,h=null,u=null,m=null;const v=new av,p=e.getContextAttributes();let g=null,b=null;const x=[],y=[],C=new Pt;let w=null;const S=new Rn;S.viewport=new Oe;const A=new Rn;A.viewport=new Oe;const _=[S,A],M=new Ef;let T=null,F=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(I){let q=x[I];return q===void 0&&(q=new So,x[I]=q),q.getTargetRaySpace()},this.getControllerGrip=function(I){let q=x[I];return q===void 0&&(q=new So,x[I]=q),q.getGripSpace()},this.getHand=function(I){let q=x[I];return q===void 0&&(q=new So,x[I]=q),q.getHandSpace()};function B(I){const q=y.indexOf(I.inputSource);if(q===-1)return;const tt=x[q];tt!==void 0&&(tt.update(I.inputSource,I.frame,c||a),tt.dispatchEvent({type:I.type,data:I.inputSource}))}function V(){i.removeEventListener("select",B),i.removeEventListener("selectstart",B),i.removeEventListener("selectend",B),i.removeEventListener("squeeze",B),i.removeEventListener("squeezestart",B),i.removeEventListener("squeezeend",B),i.removeEventListener("end",V),i.removeEventListener("inputsourceschange",O);for(let I=0;I<x.length;I++){const q=y[I];q!==null&&(y[I]=null,x[I].disconnect(q))}T=null,F=null,v.reset(),t.setRenderTarget(g),u=null,h=null,f=null,i=null,b=null,vt.stop(),n.isPresenting=!1,t.setPixelRatio(w),t.setSize(C.width,C.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(I){r=I,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(I){o=I,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(I){c=I},this.getBaseLayer=function(){return h!==null?h:u},this.getBinding=function(){return f},this.getFrame=function(){return m},this.getSession=function(){return i},this.setSession=async function(I){if(i=I,i!==null){if(g=t.getRenderTarget(),i.addEventListener("select",B),i.addEventListener("selectstart",B),i.addEventListener("selectend",B),i.addEventListener("squeeze",B),i.addEventListener("squeezestart",B),i.addEventListener("squeezeend",B),i.addEventListener("end",V),i.addEventListener("inputsourceschange",O),p.xrCompatible!==!0&&await e.makeXRCompatible(),w=t.getPixelRatio(),t.getSize(C),typeof XRWebGLBinding<"u"&&"createProjectionLayer"in XRWebGLBinding.prototype){let tt=null,k=null,W=null;p.depth&&(W=p.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,tt=p.stencil?Qs:$s,k=p.stencil?Js:us);const it={colorFormat:e.RGBA8,depthFormat:W,scaleFactor:r};f=new XRWebGLBinding(i,e),h=f.createProjectionLayer(it),i.updateRenderState({layers:[h]}),t.setPixelRatio(1),t.setSize(h.textureWidth,h.textureHeight,!1),b=new On(h.textureWidth,h.textureHeight,{format:ti,type:Ti,depthTexture:new Dd(h.textureWidth,h.textureHeight,k,void 0,void 0,void 0,void 0,void 0,void 0,tt),stencilBuffer:p.stencil,colorSpace:t.outputColorSpace,samples:p.antialias?4:0,resolveDepthBuffer:h.ignoreDepthValues===!1,resolveStencilBuffer:h.ignoreDepthValues===!1})}else{const tt={antialias:p.antialias,alpha:!0,depth:p.depth,stencil:p.stencil,framebufferScaleFactor:r};u=new XRWebGLLayer(i,e,tt),i.updateRenderState({baseLayer:u}),t.setPixelRatio(1),t.setSize(u.framebufferWidth,u.framebufferHeight,!1),b=new On(u.framebufferWidth,u.framebufferHeight,{format:ti,type:Ti,colorSpace:t.outputColorSpace,stencilBuffer:p.stencil,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await i.requestReferenceSpace(o),vt.setContext(i),vt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return v.getDepthTexture()};function O(I){for(let q=0;q<I.removed.length;q++){const tt=I.removed[q],k=y.indexOf(tt);k>=0&&(y[k]=null,x[k].disconnect(tt))}for(let q=0;q<I.added.length;q++){const tt=I.added[q];let k=y.indexOf(tt);if(k===-1){for(let it=0;it<x.length;it++)if(it>=y.length){y.push(tt),k=it;break}else if(y[it]===null){y[it]=tt,k=it;break}if(k===-1)break}const W=x[k];W&&W.connect(tt)}}const z=new D,H=new D;function N(I,q,tt){z.setFromMatrixPosition(q.matrixWorld),H.setFromMatrixPosition(tt.matrixWorld);const k=z.distanceTo(H),W=q.projectionMatrix.elements,it=tt.projectionMatrix.elements,ft=W[14]/(W[10]-1),Mt=W[14]/(W[10]+1),J=(W[9]+1)/W[5],Y=(W[9]-1)/W[5],L=(W[8]-1)/W[0],yt=(it[8]+1)/it[0],ct=ft*L,xt=ft*yt,wt=k/(-L+yt),Vt=wt*-L;if(q.matrixWorld.decompose(I.position,I.quaternion,I.scale),I.translateX(Vt),I.translateZ(wt),I.matrixWorld.compose(I.position,I.quaternion,I.scale),I.matrixWorldInverse.copy(I.matrixWorld).invert(),W[10]===-1)I.projectionMatrix.copy(q.projectionMatrix),I.projectionMatrixInverse.copy(q.projectionMatrixInverse);else{const Et=ft+wt,U=Mt+wt,E=ct-Vt,Z=xt+(k-Vt),ht=J*Mt/U*Et,pt=Y*Mt/U*Et;I.projectionMatrix.makePerspective(E,Z,ht,pt,Et,U),I.projectionMatrixInverse.copy(I.projectionMatrix).invert()}}function Q(I,q){q===null?I.matrixWorld.copy(I.matrix):I.matrixWorld.multiplyMatrices(q.matrixWorld,I.matrix),I.matrixWorldInverse.copy(I.matrixWorld).invert()}this.updateCamera=function(I){if(i===null)return;let q=I.near,tt=I.far;v.texture!==null&&(v.depthNear>0&&(q=v.depthNear),v.depthFar>0&&(tt=v.depthFar)),M.near=A.near=S.near=q,M.far=A.far=S.far=tt,(T!==M.near||F!==M.far)&&(i.updateRenderState({depthNear:M.near,depthFar:M.far}),T=M.near,F=M.far),S.layers.mask=I.layers.mask|2,A.layers.mask=I.layers.mask|4,M.layers.mask=S.layers.mask|A.layers.mask;const k=I.parent,W=M.cameras;Q(M,k);for(let it=0;it<W.length;it++)Q(W[it],k);W.length===2?N(M,S,A):M.projectionMatrix.copy(S.projectionMatrix),X(I,M,k)};function X(I,q,tt){tt===null?I.matrix.copy(q.matrixWorld):(I.matrix.copy(tt.matrixWorld),I.matrix.invert(),I.matrix.multiply(q.matrixWorld)),I.matrix.decompose(I.position,I.quaternion,I.scale),I.updateMatrixWorld(!0),I.projectionMatrix.copy(q.projectionMatrix),I.projectionMatrixInverse.copy(q.projectionMatrixInverse),I.isPerspectiveCamera&&(I.fov=er*2*Math.atan(1/I.projectionMatrix.elements[5]),I.zoom=1)}this.getCamera=function(){return M},this.getFoveation=function(){if(!(h===null&&u===null))return l},this.setFoveation=function(I){l=I,h!==null&&(h.fixedFoveation=I),u!==null&&u.fixedFoveation!==void 0&&(u.fixedFoveation=I)},this.hasDepthSensing=function(){return v.texture!==null},this.getDepthSensingMesh=function(){return v.getMesh(M)};let et=null;function lt(I,q){if(d=q.getViewerPose(c||a),m=q,d!==null){const tt=d.views;u!==null&&(t.setRenderTargetFramebuffer(b,u.framebuffer),t.setRenderTarget(b));let k=!1;tt.length!==M.cameras.length&&(M.cameras.length=0,k=!0);for(let ft=0;ft<tt.length;ft++){const Mt=tt[ft];let J=null;if(u!==null)J=u.getViewport(Mt);else{const L=f.getViewSubImage(h,Mt);J=L.viewport,ft===0&&(t.setRenderTargetTextures(b,L.colorTexture,h.ignoreDepthValues?void 0:L.depthStencilTexture),t.setRenderTarget(b))}let Y=_[ft];Y===void 0&&(Y=new Rn,Y.layers.enable(ft),Y.viewport=new Oe,_[ft]=Y),Y.matrix.fromArray(Mt.transform.matrix),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.projectionMatrix.fromArray(Mt.projectionMatrix),Y.projectionMatrixInverse.copy(Y.projectionMatrix).invert(),Y.viewport.set(J.x,J.y,J.width,J.height),ft===0&&(M.matrix.copy(Y.matrix),M.matrix.decompose(M.position,M.quaternion,M.scale)),k===!0&&M.cameras.push(Y)}const W=i.enabledFeatures;if(W&&W.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&f){const ft=f.getDepthInformation(tt[0]);ft&&ft.isValid&&ft.texture&&v.init(t,ft,i.renderState)}}for(let tt=0;tt<x.length;tt++){const k=y[tt],W=x[tt];k!==null&&W!==void 0&&W.update(k,q,c||a)}et&&et(I,q),q.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:q}),m=null}const vt=new Gd;vt.setAnimationLoop(lt),this.setAnimationLoop=function(I){et=I},this.dispose=function(){}}}const ji=new tn,lv=new se;function cv(s,t){function e(p,g){p.matrixAutoUpdate===!0&&p.updateMatrix(),g.value.copy(p.matrix)}function n(p,g){g.color.getRGB(p.fogColor.value,Rd(s)),g.isFog?(p.fogNear.value=g.near,p.fogFar.value=g.far):g.isFogExp2&&(p.fogDensity.value=g.density)}function i(p,g,b,x,y){g.isMeshBasicMaterial||g.isMeshLambertMaterial?r(p,g):g.isMeshToonMaterial?(r(p,g),f(p,g)):g.isMeshPhongMaterial?(r(p,g),d(p,g)):g.isMeshStandardMaterial?(r(p,g),h(p,g),g.isMeshPhysicalMaterial&&u(p,g,y)):g.isMeshMatcapMaterial?(r(p,g),m(p,g)):g.isMeshDepthMaterial?r(p,g):g.isMeshDistanceMaterial?(r(p,g),v(p,g)):g.isMeshNormalMaterial?r(p,g):g.isLineBasicMaterial?(a(p,g),g.isLineDashedMaterial&&o(p,g)):g.isPointsMaterial?l(p,g,b,x):g.isSpriteMaterial?c(p,g):g.isShadowMaterial?(p.color.value.copy(g.color),p.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(p,g){p.opacity.value=g.opacity,g.color&&p.diffuse.value.copy(g.color),g.emissive&&p.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(p.map.value=g.map,e(g.map,p.mapTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,e(g.alphaMap,p.alphaMapTransform)),g.bumpMap&&(p.bumpMap.value=g.bumpMap,e(g.bumpMap,p.bumpMapTransform),p.bumpScale.value=g.bumpScale,g.side===vn&&(p.bumpScale.value*=-1)),g.normalMap&&(p.normalMap.value=g.normalMap,e(g.normalMap,p.normalMapTransform),p.normalScale.value.copy(g.normalScale),g.side===vn&&p.normalScale.value.negate()),g.displacementMap&&(p.displacementMap.value=g.displacementMap,e(g.displacementMap,p.displacementMapTransform),p.displacementScale.value=g.displacementScale,p.displacementBias.value=g.displacementBias),g.emissiveMap&&(p.emissiveMap.value=g.emissiveMap,e(g.emissiveMap,p.emissiveMapTransform)),g.specularMap&&(p.specularMap.value=g.specularMap,e(g.specularMap,p.specularMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest);const b=t.get(g),x=b.envMap,y=b.envMapRotation;x&&(p.envMap.value=x,ji.copy(y),ji.x*=-1,ji.y*=-1,ji.z*=-1,x.isCubeTexture&&x.isRenderTargetTexture===!1&&(ji.y*=-1,ji.z*=-1),p.envMapRotation.value.setFromMatrix4(lv.makeRotationFromEuler(ji)),p.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,p.reflectivity.value=g.reflectivity,p.ior.value=g.ior,p.refractionRatio.value=g.refractionRatio),g.lightMap&&(p.lightMap.value=g.lightMap,p.lightMapIntensity.value=g.lightMapIntensity,e(g.lightMap,p.lightMapTransform)),g.aoMap&&(p.aoMap.value=g.aoMap,p.aoMapIntensity.value=g.aoMapIntensity,e(g.aoMap,p.aoMapTransform))}function a(p,g){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,g.map&&(p.map.value=g.map,e(g.map,p.mapTransform))}function o(p,g){p.dashSize.value=g.dashSize,p.totalSize.value=g.dashSize+g.gapSize,p.scale.value=g.scale}function l(p,g,b,x){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,p.size.value=g.size*b,p.scale.value=x*.5,g.map&&(p.map.value=g.map,e(g.map,p.uvTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,e(g.alphaMap,p.alphaMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest)}function c(p,g){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,p.rotation.value=g.rotation,g.map&&(p.map.value=g.map,e(g.map,p.mapTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,e(g.alphaMap,p.alphaMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest)}function d(p,g){p.specular.value.copy(g.specular),p.shininess.value=Math.max(g.shininess,1e-4)}function f(p,g){g.gradientMap&&(p.gradientMap.value=g.gradientMap)}function h(p,g){p.metalness.value=g.metalness,g.metalnessMap&&(p.metalnessMap.value=g.metalnessMap,e(g.metalnessMap,p.metalnessMapTransform)),p.roughness.value=g.roughness,g.roughnessMap&&(p.roughnessMap.value=g.roughnessMap,e(g.roughnessMap,p.roughnessMapTransform)),g.envMap&&(p.envMapIntensity.value=g.envMapIntensity)}function u(p,g,b){p.ior.value=g.ior,g.sheen>0&&(p.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),p.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(p.sheenColorMap.value=g.sheenColorMap,e(g.sheenColorMap,p.sheenColorMapTransform)),g.sheenRoughnessMap&&(p.sheenRoughnessMap.value=g.sheenRoughnessMap,e(g.sheenRoughnessMap,p.sheenRoughnessMapTransform))),g.clearcoat>0&&(p.clearcoat.value=g.clearcoat,p.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(p.clearcoatMap.value=g.clearcoatMap,e(g.clearcoatMap,p.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,e(g.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(p.clearcoatNormalMap.value=g.clearcoatNormalMap,e(g.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===vn&&p.clearcoatNormalScale.value.negate())),g.dispersion>0&&(p.dispersion.value=g.dispersion),g.iridescence>0&&(p.iridescence.value=g.iridescence,p.iridescenceIOR.value=g.iridescenceIOR,p.iridescenceThicknessMinimum.value=g.iridescenceThicknessRange[0],p.iridescenceThicknessMaximum.value=g.iridescenceThicknessRange[1],g.iridescenceMap&&(p.iridescenceMap.value=g.iridescenceMap,e(g.iridescenceMap,p.iridescenceMapTransform)),g.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=g.iridescenceThicknessMap,e(g.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),g.transmission>0&&(p.transmission.value=g.transmission,p.transmissionSamplerMap.value=b.texture,p.transmissionSamplerSize.value.set(b.width,b.height),g.transmissionMap&&(p.transmissionMap.value=g.transmissionMap,e(g.transmissionMap,p.transmissionMapTransform)),p.thickness.value=g.thickness,g.thicknessMap&&(p.thicknessMap.value=g.thicknessMap,e(g.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=g.attenuationDistance,p.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(p.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(p.anisotropyMap.value=g.anisotropyMap,e(g.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=g.specularIntensity,p.specularColor.value.copy(g.specularColor),g.specularColorMap&&(p.specularColorMap.value=g.specularColorMap,e(g.specularColorMap,p.specularColorMapTransform)),g.specularIntensityMap&&(p.specularIntensityMap.value=g.specularIntensityMap,e(g.specularIntensityMap,p.specularIntensityMapTransform))}function m(p,g){g.matcap&&(p.matcap.value=g.matcap)}function v(p,g){const b=t.get(g).light;p.referencePosition.value.setFromMatrixPosition(b.matrixWorld),p.nearDistance.value=b.shadow.camera.near,p.farDistance.value=b.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function hv(s,t,e,n){let i={},r={},a=[];const o=s.getParameter(s.MAX_UNIFORM_BUFFER_BINDINGS);function l(b,x){const y=x.program;n.uniformBlockBinding(b,y)}function c(b,x){let y=i[b.id];y===void 0&&(m(b),y=d(b),i[b.id]=y,b.addEventListener("dispose",p));const C=x.program;n.updateUBOMapping(b,C);const w=t.render.frame;r[b.id]!==w&&(h(b),r[b.id]=w)}function d(b){const x=f();b.__bindingPointIndex=x;const y=s.createBuffer(),C=b.__size,w=b.usage;return s.bindBuffer(s.UNIFORM_BUFFER,y),s.bufferData(s.UNIFORM_BUFFER,C,w),s.bindBuffer(s.UNIFORM_BUFFER,null),s.bindBufferBase(s.UNIFORM_BUFFER,x,y),y}function f(){for(let b=0;b<o;b++)if(a.indexOf(b)===-1)return a.push(b),b;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function h(b){const x=i[b.id],y=b.uniforms,C=b.__cache;s.bindBuffer(s.UNIFORM_BUFFER,x);for(let w=0,S=y.length;w<S;w++){const A=Array.isArray(y[w])?y[w]:[y[w]];for(let _=0,M=A.length;_<M;_++){const T=A[_];if(u(T,w,_,C)===!0){const F=T.__offset,B=Array.isArray(T.value)?T.value:[T.value];let V=0;for(let O=0;O<B.length;O++){const z=B[O],H=v(z);typeof z=="number"||typeof z=="boolean"?(T.__data[0]=z,s.bufferSubData(s.UNIFORM_BUFFER,F+V,T.__data)):z.isMatrix3?(T.__data[0]=z.elements[0],T.__data[1]=z.elements[1],T.__data[2]=z.elements[2],T.__data[3]=0,T.__data[4]=z.elements[3],T.__data[5]=z.elements[4],T.__data[6]=z.elements[5],T.__data[7]=0,T.__data[8]=z.elements[6],T.__data[9]=z.elements[7],T.__data[10]=z.elements[8],T.__data[11]=0):(z.toArray(T.__data,V),V+=H.storage/Float32Array.BYTES_PER_ELEMENT)}s.bufferSubData(s.UNIFORM_BUFFER,F,T.__data)}}}s.bindBuffer(s.UNIFORM_BUFFER,null)}function u(b,x,y,C){const w=b.value,S=x+"_"+y;if(C[S]===void 0)return typeof w=="number"||typeof w=="boolean"?C[S]=w:C[S]=w.clone(),!0;{const A=C[S];if(typeof w=="number"||typeof w=="boolean"){if(A!==w)return C[S]=w,!0}else if(A.equals(w)===!1)return A.copy(w),!0}return!1}function m(b){const x=b.uniforms;let y=0;const C=16;for(let S=0,A=x.length;S<A;S++){const _=Array.isArray(x[S])?x[S]:[x[S]];for(let M=0,T=_.length;M<T;M++){const F=_[M],B=Array.isArray(F.value)?F.value:[F.value];for(let V=0,O=B.length;V<O;V++){const z=B[V],H=v(z),N=y%C,Q=N%H.boundary,X=N+Q;y+=Q,X!==0&&C-X<H.storage&&(y+=C-X),F.__data=new Float32Array(H.storage/Float32Array.BYTES_PER_ELEMENT),F.__offset=y,y+=H.storage}}}const w=y%C;return w>0&&(y+=C-w),b.__size=y,b.__cache={},this}function v(b){const x={boundary:0,storage:0};return typeof b=="number"||typeof b=="boolean"?(x.boundary=4,x.storage=4):b.isVector2?(x.boundary=8,x.storage=8):b.isVector3||b.isColor?(x.boundary=16,x.storage=12):b.isVector4?(x.boundary=16,x.storage=16):b.isMatrix3?(x.boundary=48,x.storage=48):b.isMatrix4?(x.boundary=64,x.storage=64):b.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",b),x}function p(b){const x=b.target;x.removeEventListener("dispose",p);const y=a.indexOf(x.__bindingPointIndex);a.splice(y,1),s.deleteBuffer(i[x.id]),delete i[x.id],delete r[x.id]}function g(){for(const b in i)s.deleteBuffer(i[b]);a=[],i={},r={}}return{bind:l,update:c,dispose:g}}class dv{constructor(t={}){const{canvas:e=o0(),context:n=null,depth:i=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:d="default",failIfMajorPerformanceCaveat:f=!1,reverseDepthBuffer:h=!1}=t;this.isWebGLRenderer=!0;let u;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");u=n.getContextAttributes().alpha}else u=a;const m=new Uint32Array(4),v=new Int32Array(4);let p=null,g=null;const b=[],x=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=zn,this.toneMapping=Hi,this.toneMappingExposure=1;const y=this;let C=!1,w=0,S=0,A=null,_=-1,M=null;const T=new Oe,F=new Oe;let B=null;const V=new At(0);let O=0,z=e.width,H=e.height,N=1,Q=null,X=null;const et=new Oe(0,0,z,H),lt=new Oe(0,0,z,H);let vt=!1;const I=new ic;let q=!1,tt=!1;this.transmissionResolutionScale=1;const k=new se,W=new se,it=new D,ft=new Oe,Mt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let J=!1;function Y(){return A===null?N:1}let L=n;function yt(P,$){return e.getContext(P,$)}try{const P={alpha:!0,depth:i,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:d,failIfMajorPerformanceCaveat:f};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${Wl}`),e.addEventListener("webglcontextlost",ut,!1),e.addEventListener("webglcontextrestored",gt,!1),e.addEventListener("webglcontextcreationerror",_t,!1),L===null){const $="webgl2";if(L=yt($,P),L===null)throw yt($)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(P){throw console.error("THREE.WebGLRenderer: "+P.message),P}let ct,xt,wt,Vt,Et,U,E,Z,ht,pt,nt,Ft,Rt,kt,rt,K,dt,St,bt,Ct,Ut,It,Wt,G;function Tt(){ct=new _g(L),ct.init(),It=new iv(L,ct),xt=new pg(L,ct,t,It),wt=new ev(L,ct),xt.reverseDepthBuffer&&h&&wt.buffers.depth.setReversed(!0),Vt=new wg(L),Et=new V1,U=new nv(L,ct,wt,Et,xt,It,Vt),E=new gg(y),Z=new yg(y),ht=new Pf(L),Wt=new ug(L,ht),pt=new Mg(L,ht,Vt,Wt),nt=new Ag(L,pt,ht,Vt),bt=new Tg(L,xt,U),K=new mg(Et),Ft=new H1(y,E,Z,ct,xt,Wt,K),Rt=new cv(y,Et),kt=new W1,rt=new K1(ct),St=new dg(y,E,Z,wt,nt,u,l),dt=new Q1(y,nt,xt),G=new hv(L,Vt,xt,wt),Ct=new fg(L,ct,Vt),Ut=new Sg(L,ct,Vt),Vt.programs=Ft.programs,y.capabilities=xt,y.extensions=ct,y.properties=Et,y.renderLists=kt,y.shadowMap=dt,y.state=wt,y.info=Vt}Tt();const at=new ov(y,L);this.xr=at,this.getContext=function(){return L},this.getContextAttributes=function(){return L.getContextAttributes()},this.forceContextLoss=function(){const P=ct.get("WEBGL_lose_context");P&&P.loseContext()},this.forceContextRestore=function(){const P=ct.get("WEBGL_lose_context");P&&P.restoreContext()},this.getPixelRatio=function(){return N},this.setPixelRatio=function(P){P!==void 0&&(N=P,this.setSize(z,H,!1))},this.getSize=function(P){return P.set(z,H)},this.setSize=function(P,$,st=!0){if(at.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}z=P,H=$,e.width=Math.floor(P*N),e.height=Math.floor($*N),st===!0&&(e.style.width=P+"px",e.style.height=$+"px"),this.setViewport(0,0,P,$)},this.getDrawingBufferSize=function(P){return P.set(z*N,H*N).floor()},this.setDrawingBufferSize=function(P,$,st){z=P,H=$,N=st,e.width=Math.floor(P*st),e.height=Math.floor($*st),this.setViewport(0,0,P,$)},this.getCurrentViewport=function(P){return P.copy(T)},this.getViewport=function(P){return P.copy(et)},this.setViewport=function(P,$,st,ot){P.isVector4?et.set(P.x,P.y,P.z,P.w):et.set(P,$,st,ot),wt.viewport(T.copy(et).multiplyScalar(N).round())},this.getScissor=function(P){return P.copy(lt)},this.setScissor=function(P,$,st,ot){P.isVector4?lt.set(P.x,P.y,P.z,P.w):lt.set(P,$,st,ot),wt.scissor(F.copy(lt).multiplyScalar(N).round())},this.getScissorTest=function(){return vt},this.setScissorTest=function(P){wt.setScissorTest(vt=P)},this.setOpaqueSort=function(P){Q=P},this.setTransparentSort=function(P){X=P},this.getClearColor=function(P){return P.copy(St.getClearColor())},this.setClearColor=function(){St.setClearColor(...arguments)},this.getClearAlpha=function(){return St.getClearAlpha()},this.setClearAlpha=function(){St.setClearAlpha(...arguments)},this.clear=function(P=!0,$=!0,st=!0){let ot=0;if(P){let j=!1;if(A!==null){const Lt=A.texture.format;j=Lt===Jl||Lt===jl||Lt===Kl}if(j){const Lt=A.texture.type,Ht=Lt===Ti||Lt===us||Lt===Ar||Lt===Js||Lt===$l||Lt===Yl,Gt=St.getClearColor(),Xt=St.getClearAlpha(),te=Gt.r,ie=Gt.g,$t=Gt.b;Ht?(m[0]=te,m[1]=ie,m[2]=$t,m[3]=Xt,L.clearBufferuiv(L.COLOR,0,m)):(v[0]=te,v[1]=ie,v[2]=$t,v[3]=Xt,L.clearBufferiv(L.COLOR,0,v))}else ot|=L.COLOR_BUFFER_BIT}$&&(ot|=L.DEPTH_BUFFER_BIT),st&&(ot|=L.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),L.clear(ot)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",ut,!1),e.removeEventListener("webglcontextrestored",gt,!1),e.removeEventListener("webglcontextcreationerror",_t,!1),St.dispose(),kt.dispose(),rt.dispose(),Et.dispose(),E.dispose(),Z.dispose(),nt.dispose(),Wt.dispose(),G.dispose(),Ft.dispose(),at.dispose(),at.removeEventListener("sessionstart",Ln),at.removeEventListener("sessionend",en),je.stop()};function ut(P){P.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),C=!0}function gt(){console.log("THREE.WebGLRenderer: Context Restored."),C=!1;const P=Vt.autoReset,$=dt.enabled,st=dt.autoUpdate,ot=dt.needsUpdate,j=dt.type;Tt(),Vt.autoReset=P,dt.enabled=$,dt.autoUpdate=st,dt.needsUpdate=ot,dt.type=j}function _t(P){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",P.statusMessage)}function Ot(P){const $=P.target;$.removeEventListener("dispose",Ot),qt($)}function qt(P){ne(P),Et.remove(P)}function ne(P){const $=Et.get(P).programs;$!==void 0&&($.forEach(function(st){Ft.releaseProgram(st)}),P.isShaderMaterial&&Ft.releaseShaderCache(P))}this.renderBufferDirect=function(P,$,st,ot,j,Lt){$===null&&($=Mt);const Ht=j.isMesh&&j.matrixWorld.determinant()<0,Gt=oe(P,$,st,ot,j);wt.setMaterial(ot,Ht);let Xt=st.index,te=1;if(ot.wireframe===!0){if(Xt=pt.getWireframeAttribute(st),Xt===void 0)return;te=2}const ie=st.drawRange,$t=st.attributes.position;let ue=ie.start*te,xe=(ie.start+ie.count)*te;Lt!==null&&(ue=Math.max(ue,Lt.start*te),xe=Math.min(xe,(Lt.start+Lt.count)*te)),Xt!==null?(ue=Math.max(ue,0),xe=Math.min(xe,Xt.count)):$t!=null&&(ue=Math.max(ue,0),xe=Math.min(xe,$t.count));const Ge=xe-ue;if(Ge<0||Ge===1/0)return;Wt.setup(j,ot,Gt,st,Xt);let Ne,ge=Ct;if(Xt!==null&&(Ne=ht.get(Xt),ge=Ut,ge.setIndex(Ne)),j.isMesh)ot.wireframe===!0?(wt.setLineWidth(ot.wireframeLinewidth*Y()),ge.setMode(L.LINES)):ge.setMode(L.TRIANGLES);else if(j.isLine){let Zt=ot.linewidth;Zt===void 0&&(Zt=1),wt.setLineWidth(Zt*Y()),j.isLineSegments?ge.setMode(L.LINES):j.isLineLoop?ge.setMode(L.LINE_LOOP):ge.setMode(L.LINE_STRIP)}else j.isPoints?ge.setMode(L.POINTS):j.isSprite&&ge.setMode(L.TRIANGLES);if(j.isBatchedMesh)if(j._multiDrawInstances!==null)is("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),ge.renderMultiDrawInstances(j._multiDrawStarts,j._multiDrawCounts,j._multiDrawCount,j._multiDrawInstances);else if(ct.get("WEBGL_multi_draw"))ge.renderMultiDraw(j._multiDrawStarts,j._multiDrawCounts,j._multiDrawCount);else{const Zt=j._multiDrawStarts,sn=j._multiDrawCounts,ye=j._multiDrawCount,Gn=Xt?ht.get(Xt).bytesPerElement:1,ys=Et.get(ot).currentProgram.getUniforms();for(let Tn=0;Tn<ye;Tn++)ys.setValue(L,"_gl_DrawID",Tn),ge.render(Zt[Tn]/Gn,sn[Tn])}else if(j.isInstancedMesh)ge.renderInstances(ue,Ge,j.count);else if(st.isInstancedBufferGeometry){const Zt=st._maxInstanceCount!==void 0?st._maxInstanceCount:1/0,sn=Math.min(st.instanceCount,Zt);ge.renderInstances(ue,Ge,sn)}else ge.render(ue,Ge)};function Qt(P,$,st){P.transparent===!0&&P.side===Sn&&P.forceSinglePass===!1?(P.side=vn,P.needsUpdate=!0,xs(P,$,st),P.side=Gi,P.needsUpdate=!0,xs(P,$,st),P.side=Sn):xs(P,$,st)}this.compile=function(P,$,st=null){st===null&&(st=P),g=rt.get(st),g.init($),x.push(g),st.traverseVisible(function(j){j.isLight&&j.layers.test($.layers)&&(g.pushLight(j),j.castShadow&&g.pushShadow(j))}),P!==st&&P.traverseVisible(function(j){j.isLight&&j.layers.test($.layers)&&(g.pushLight(j),j.castShadow&&g.pushShadow(j))}),g.setupLights();const ot=new Set;return P.traverse(function(j){if(!(j.isMesh||j.isPoints||j.isLine||j.isSprite))return;const Lt=j.material;if(Lt)if(Array.isArray(Lt))for(let Ht=0;Ht<Lt.length;Ht++){const Gt=Lt[Ht];Qt(Gt,st,j),ot.add(Gt)}else Qt(Lt,st,j),ot.add(Lt)}),g=x.pop(),ot},this.compileAsync=function(P,$,st=null){const ot=this.compile(P,$,st);return new Promise(j=>{function Lt(){if(ot.forEach(function(Ht){Et.get(Ht).currentProgram.isReady()&&ot.delete(Ht)}),ot.size===0){j(P);return}setTimeout(Lt,10)}ct.get("KHR_parallel_shader_compile")!==null?Lt():setTimeout(Lt,10)})};let Ve=null;function qe(P){Ve&&Ve(P)}function Ln(){je.stop()}function en(){je.start()}const je=new Gd;je.setAnimationLoop(qe),typeof self<"u"&&je.setContext(self),this.setAnimationLoop=function(P){Ve=P,at.setAnimationLoop(P),P===null?je.stop():je.start()},at.addEventListener("sessionstart",Ln),at.addEventListener("sessionend",en),this.render=function(P,$){if($!==void 0&&$.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(C===!0)return;if(P.matrixWorldAutoUpdate===!0&&P.updateMatrixWorld(),$.parent===null&&$.matrixWorldAutoUpdate===!0&&$.updateMatrixWorld(),at.enabled===!0&&at.isPresenting===!0&&(at.cameraAutoUpdate===!0&&at.updateCamera($),$=at.getCamera()),P.isScene===!0&&P.onBeforeRender(y,P,$,A),g=rt.get(P,x.length),g.init($),x.push(g),W.multiplyMatrices($.projectionMatrix,$.matrixWorldInverse),I.setFromProjectionMatrix(W),tt=this.localClippingEnabled,q=K.init(this.clippingPlanes,tt),p=kt.get(P,b.length),p.init(),b.push(p),at.enabled===!0&&at.isPresenting===!0){const Lt=y.xr.getDepthSensingMesh();Lt!==null&&wn(Lt,$,-1/0,y.sortObjects)}wn(P,$,0,y.sortObjects),p.finish(),y.sortObjects===!0&&p.sort(Q,X),J=at.enabled===!1||at.isPresenting===!1||at.hasDepthSensing()===!1,J&&St.addToRenderList(p,P),this.info.render.frame++,q===!0&&K.beginShadows();const st=g.state.shadowsArray;dt.render(st,P,$),q===!0&&K.endShadows(),this.info.autoReset===!0&&this.info.reset();const ot=p.opaque,j=p.transmissive;if(g.setupLights(),$.isArrayCamera){const Lt=$.cameras;if(j.length>0)for(let Ht=0,Gt=Lt.length;Ht<Gt;Ht++){const Xt=Lt[Ht];bs(ot,j,P,Xt)}J&&St.render(P);for(let Ht=0,Gt=Lt.length;Ht<Gt;Ht++){const Xt=Lt[Ht];Vn(p,P,Xt,Xt.viewport)}}else j.length>0&&bs(ot,j,P,$),J&&St.render(P),Vn(p,P,$);A!==null&&S===0&&(U.updateMultisampleRenderTarget(A),U.updateRenderTargetMipmap(A)),P.isScene===!0&&P.onAfterRender(y,P,$),Wt.resetDefaultState(),_=-1,M=null,x.pop(),x.length>0?(g=x[x.length-1],q===!0&&K.setGlobalState(y.clippingPlanes,g.state.camera)):g=null,b.pop(),b.length>0?p=b[b.length-1]:p=null};function wn(P,$,st,ot){if(P.visible===!1)return;if(P.layers.test($.layers)){if(P.isGroup)st=P.renderOrder;else if(P.isLOD)P.autoUpdate===!0&&P.update($);else if(P.isLight)g.pushLight(P),P.castShadow&&g.pushShadow(P);else if(P.isSprite){if(!P.frustumCulled||I.intersectsSprite(P)){ot&&ft.setFromMatrixPosition(P.matrixWorld).applyMatrix4(W);const Ht=nt.update(P),Gt=P.material;Gt.visible&&p.push(P,Ht,Gt,st,ft.z,null)}}else if((P.isMesh||P.isLine||P.isPoints)&&(!P.frustumCulled||I.intersectsObject(P))){const Ht=nt.update(P),Gt=P.material;if(ot&&(P.boundingSphere!==void 0?(P.boundingSphere===null&&P.computeBoundingSphere(),ft.copy(P.boundingSphere.center)):(Ht.boundingSphere===null&&Ht.computeBoundingSphere(),ft.copy(Ht.boundingSphere.center)),ft.applyMatrix4(P.matrixWorld).applyMatrix4(W)),Array.isArray(Gt)){const Xt=Ht.groups;for(let te=0,ie=Xt.length;te<ie;te++){const $t=Xt[te],ue=Gt[$t.materialIndex];ue&&ue.visible&&p.push(P,Ht,ue,st,ft.z,$t)}}else Gt.visible&&p.push(P,Ht,Gt,st,ft.z,null)}}const Lt=P.children;for(let Ht=0,Gt=Lt.length;Ht<Gt;Ht++)wn(Lt[Ht],$,st,ot)}function Vn(P,$,st,ot){const j=P.opaque,Lt=P.transmissive,Ht=P.transparent;g.setupLightsView(st),q===!0&&K.setGlobalState(y.clippingPlanes,st),ot&&wt.viewport(T.copy(ot)),j.length>0&&Wi(j,$,st),Lt.length>0&&Wi(Lt,$,st),Ht.length>0&&Wi(Ht,$,st),wt.buffers.depth.setTest(!0),wt.buffers.depth.setMask(!0),wt.buffers.color.setMask(!0),wt.setPolygonOffset(!1)}function bs(P,$,st,ot){if((st.isScene===!0?st.overrideMaterial:null)!==null)return;g.state.transmissionRenderTarget[ot.id]===void 0&&(g.state.transmissionRenderTarget[ot.id]=new On(1,1,{generateMipmaps:!0,type:ct.has("EXT_color_buffer_half_float")||ct.has("EXT_color_buffer_float")?oi:Ti,minFilter:ds,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:pe.workingColorSpace}));const Lt=g.state.transmissionRenderTarget[ot.id],Ht=ot.viewport||T;Lt.setSize(Ht.z*y.transmissionResolutionScale,Ht.w*y.transmissionResolutionScale);const Gt=y.getRenderTarget();y.setRenderTarget(Lt),y.getClearColor(V),O=y.getClearAlpha(),O<1&&y.setClearColor(16777215,.5),y.clear(),J&&St.render(st);const Xt=y.toneMapping;y.toneMapping=Hi;const te=ot.viewport;if(ot.viewport!==void 0&&(ot.viewport=void 0),g.setupLightsView(ot),q===!0&&K.setGlobalState(y.clippingPlanes,ot),Wi(P,st,ot),U.updateMultisampleRenderTarget(Lt),U.updateRenderTargetMipmap(Lt),ct.has("WEBGL_multisampled_render_to_texture")===!1){let ie=!1;for(let $t=0,ue=$.length;$t<ue;$t++){const xe=$[$t],Ge=xe.object,Ne=xe.geometry,ge=xe.material,Zt=xe.group;if(ge.side===Sn&&Ge.layers.test(ot.layers)){const sn=ge.side;ge.side=vn,ge.needsUpdate=!0,Ur(Ge,st,ot,Ne,ge,Zt),ge.side=sn,ge.needsUpdate=!0,ie=!0}}ie===!0&&(U.updateMultisampleRenderTarget(Lt),U.updateRenderTargetMipmap(Lt))}y.setRenderTarget(Gt),y.setClearColor(V,O),te!==void 0&&(ot.viewport=te),y.toneMapping=Xt}function Wi(P,$,st){const ot=$.isScene===!0?$.overrideMaterial:null;for(let j=0,Lt=P.length;j<Lt;j++){const Ht=P[j],Gt=Ht.object,Xt=Ht.geometry,te=ot===null?Ht.material:ot,ie=Ht.group;Gt.layers.test(st.layers)&&Ur(Gt,$,st,Xt,te,ie)}}function Ur(P,$,st,ot,j,Lt){P.onBeforeRender(y,$,st,ot,j,Lt),P.modelViewMatrix.multiplyMatrices(st.matrixWorldInverse,P.matrixWorld),P.normalMatrix.getNormalMatrix(P.modelViewMatrix),j.onBeforeRender(y,$,st,ot,P,Lt),j.transparent===!0&&j.side===Sn&&j.forceSinglePass===!1?(j.side=vn,j.needsUpdate=!0,y.renderBufferDirect(st,$,ot,j,P,Lt),j.side=Gi,j.needsUpdate=!0,y.renderBufferDirect(st,$,ot,j,P,Lt),j.side=Sn):y.renderBufferDirect(st,$,ot,j,P,Lt),P.onAfterRender(y,$,st,ot,j,Lt)}function xs(P,$,st){$.isScene!==!0&&($=Mt);const ot=Et.get(P),j=g.state.lights,Lt=g.state.shadowsArray,Ht=j.state.version,Gt=Ft.getParameters(P,j.state,Lt,$,st),Xt=Ft.getProgramCacheKey(Gt);let te=ot.programs;ot.environment=P.isMeshStandardMaterial?$.environment:null,ot.fog=$.fog,ot.envMap=(P.isMeshStandardMaterial?Z:E).get(P.envMap||ot.environment),ot.envMapRotation=ot.environment!==null&&P.envMap===null?$.environmentRotation:P.envMapRotation,te===void 0&&(P.addEventListener("dispose",Ot),te=new Map,ot.programs=te);let ie=te.get(Xt);if(ie!==void 0){if(ot.currentProgram===ie&&ot.lightsStateVersion===Ht)return me(P,Gt),ie}else Gt.uniforms=Ft.getUniforms(P),P.onBeforeCompile(Gt,y),ie=Ft.acquireProgram(Gt,Xt),te.set(Xt,ie),ot.uniforms=Gt.uniforms;const $t=ot.uniforms;return(!P.isShaderMaterial&&!P.isRawShaderMaterial||P.clipping===!0)&&($t.clippingPlanes=K.uniform),me(P,Gt),ot.needsLights=Re(P),ot.lightsStateVersion=Ht,ot.needsLights&&($t.ambientLightColor.value=j.state.ambient,$t.lightProbe.value=j.state.probe,$t.directionalLights.value=j.state.directional,$t.directionalLightShadows.value=j.state.directionalShadow,$t.spotLights.value=j.state.spot,$t.spotLightShadows.value=j.state.spotShadow,$t.rectAreaLights.value=j.state.rectArea,$t.ltc_1.value=j.state.rectAreaLTC1,$t.ltc_2.value=j.state.rectAreaLTC2,$t.pointLights.value=j.state.point,$t.pointLightShadows.value=j.state.pointShadow,$t.hemisphereLights.value=j.state.hemi,$t.directionalShadowMap.value=j.state.directionalShadowMap,$t.directionalShadowMatrix.value=j.state.directionalShadowMatrix,$t.spotShadowMap.value=j.state.spotShadowMap,$t.spotLightMatrix.value=j.state.spotLightMatrix,$t.spotLightMap.value=j.state.spotLightMap,$t.pointShadowMap.value=j.state.pointShadowMap,$t.pointShadowMatrix.value=j.state.pointShadowMatrix),ot.currentProgram=ie,ot.uniformsList=null,ie}function Nt(P){if(P.uniformsList===null){const $=P.currentProgram.getUniforms();P.uniformsList=Ua.seqWithValue($.seq,P.uniforms)}return P.uniformsList}function me(P,$){const st=Et.get(P);st.outputColorSpace=$.outputColorSpace,st.batching=$.batching,st.batchingColor=$.batchingColor,st.instancing=$.instancing,st.instancingColor=$.instancingColor,st.instancingMorph=$.instancingMorph,st.skinning=$.skinning,st.morphTargets=$.morphTargets,st.morphNormals=$.morphNormals,st.morphColors=$.morphColors,st.morphTargetsCount=$.morphTargetsCount,st.numClippingPlanes=$.numClippingPlanes,st.numIntersection=$.numClipIntersection,st.vertexAlphas=$.vertexAlphas,st.vertexTangents=$.vertexTangents,st.toneMapping=$.toneMapping}function oe(P,$,st,ot,j){$.isScene!==!0&&($=Mt),U.resetTextureUnits();const Lt=$.fog,Ht=ot.isMeshStandardMaterial?$.environment:null,Gt=A===null?y.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:tr,Xt=(ot.isMeshStandardMaterial?Z:E).get(ot.envMap||Ht),te=ot.vertexColors===!0&&!!st.attributes.color&&st.attributes.color.itemSize===4,ie=!!st.attributes.tangent&&(!!ot.normalMap||ot.anisotropy>0),$t=!!st.morphAttributes.position,ue=!!st.morphAttributes.normal,xe=!!st.morphAttributes.color;let Ge=Hi;ot.toneMapped&&(A===null||A.isXRRenderTarget===!0)&&(Ge=y.toneMapping);const Ne=st.morphAttributes.position||st.morphAttributes.normal||st.morphAttributes.color,ge=Ne!==void 0?Ne.length:0,Zt=Et.get(ot),sn=g.state.lights;if(q===!0&&(tt===!0||P!==M)){const fn=P===M&&ot.id===_;K.setState(ot,P,fn)}let ye=!1;ot.version===Zt.__version?(Zt.needsLights&&Zt.lightsStateVersion!==sn.state.version||Zt.outputColorSpace!==Gt||j.isBatchedMesh&&Zt.batching===!1||!j.isBatchedMesh&&Zt.batching===!0||j.isBatchedMesh&&Zt.batchingColor===!0&&j.colorTexture===null||j.isBatchedMesh&&Zt.batchingColor===!1&&j.colorTexture!==null||j.isInstancedMesh&&Zt.instancing===!1||!j.isInstancedMesh&&Zt.instancing===!0||j.isSkinnedMesh&&Zt.skinning===!1||!j.isSkinnedMesh&&Zt.skinning===!0||j.isInstancedMesh&&Zt.instancingColor===!0&&j.instanceColor===null||j.isInstancedMesh&&Zt.instancingColor===!1&&j.instanceColor!==null||j.isInstancedMesh&&Zt.instancingMorph===!0&&j.morphTexture===null||j.isInstancedMesh&&Zt.instancingMorph===!1&&j.morphTexture!==null||Zt.envMap!==Xt||ot.fog===!0&&Zt.fog!==Lt||Zt.numClippingPlanes!==void 0&&(Zt.numClippingPlanes!==K.numPlanes||Zt.numIntersection!==K.numIntersection)||Zt.vertexAlphas!==te||Zt.vertexTangents!==ie||Zt.morphTargets!==$t||Zt.morphNormals!==ue||Zt.morphColors!==xe||Zt.toneMapping!==Ge||Zt.morphTargetsCount!==ge)&&(ye=!0):(ye=!0,Zt.__version=ot.version);let Gn=Zt.currentProgram;ye===!0&&(Gn=xs(ot,$,j));let ys=!1,Tn=!1,cr=!1;const ke=Gn.getUniforms(),kn=Zt.uniforms;if(wt.useProgram(Gn.program)&&(ys=!0,Tn=!0,cr=!0),ot.id!==_&&(_=ot.id,Tn=!0),ys||M!==P){wt.buffers.depth.getReversed()?(k.copy(P.projectionMatrix),c0(k),h0(k),ke.setValue(L,"projectionMatrix",k)):ke.setValue(L,"projectionMatrix",P.projectionMatrix),ke.setValue(L,"viewMatrix",P.matrixWorldInverse);const xn=ke.map.cameraPosition;xn!==void 0&&xn.setValue(L,it.setFromMatrixPosition(P.matrixWorld)),xt.logarithmicDepthBuffer&&ke.setValue(L,"logDepthBufFC",2/(Math.log(P.far+1)/Math.LN2)),(ot.isMeshPhongMaterial||ot.isMeshToonMaterial||ot.isMeshLambertMaterial||ot.isMeshBasicMaterial||ot.isMeshStandardMaterial||ot.isShaderMaterial)&&ke.setValue(L,"isOrthographic",P.isOrthographicCamera===!0),M!==P&&(M=P,Tn=!0,cr=!0)}if(j.isSkinnedMesh){ke.setOptional(L,j,"bindMatrix"),ke.setOptional(L,j,"bindMatrixInverse");const fn=j.skeleton;fn&&(fn.boneTexture===null&&fn.computeBoneTexture(),ke.setValue(L,"boneTexture",fn.boneTexture,U))}j.isBatchedMesh&&(ke.setOptional(L,j,"batchingTexture"),ke.setValue(L,"batchingTexture",j._matricesTexture,U),ke.setOptional(L,j,"batchingIdTexture"),ke.setValue(L,"batchingIdTexture",j._indirectTexture,U),ke.setOptional(L,j,"batchingColorTexture"),j._colorsTexture!==null&&ke.setValue(L,"batchingColorTexture",j._colorsTexture,U));const Dn=st.morphAttributes;if((Dn.position!==void 0||Dn.normal!==void 0||Dn.color!==void 0)&&bt.update(j,st,Gn),(Tn||Zt.receiveShadow!==j.receiveShadow)&&(Zt.receiveShadow=j.receiveShadow,ke.setValue(L,"receiveShadow",j.receiveShadow)),ot.isMeshGouraudMaterial&&ot.envMap!==null&&(kn.envMap.value=Xt,kn.flipEnvMap.value=Xt.isCubeTexture&&Xt.isRenderTargetTexture===!1?-1:1),ot.isMeshStandardMaterial&&ot.envMap===null&&$.environment!==null&&(kn.envMapIntensity.value=$.environmentIntensity),Tn&&(ke.setValue(L,"toneMappingExposure",y.toneMappingExposure),Zt.needsLights&&le(kn,cr),Lt&&ot.fog===!0&&Rt.refreshFogUniforms(kn,Lt),Rt.refreshMaterialUniforms(kn,ot,N,H,g.state.transmissionRenderTarget[P.id]),Ua.upload(L,Nt(Zt),kn,U)),ot.isShaderMaterial&&ot.uniformsNeedUpdate===!0&&(Ua.upload(L,Nt(Zt),kn,U),ot.uniformsNeedUpdate=!1),ot.isSpriteMaterial&&ke.setValue(L,"center",j.center),ke.setValue(L,"modelViewMatrix",j.modelViewMatrix),ke.setValue(L,"normalMatrix",j.normalMatrix),ke.setValue(L,"modelMatrix",j.matrixWorld),ot.isShaderMaterial||ot.isRawShaderMaterial){const fn=ot.uniformsGroups;for(let xn=0,eo=fn.length;xn<eo;xn++){const Xi=fn[xn];G.update(Xi,Gn),G.bind(Xi,Gn)}}return Gn}function le(P,$){P.ambientLightColor.needsUpdate=$,P.lightProbe.needsUpdate=$,P.directionalLights.needsUpdate=$,P.directionalLightShadows.needsUpdate=$,P.pointLights.needsUpdate=$,P.pointLightShadows.needsUpdate=$,P.spotLights.needsUpdate=$,P.spotLightShadows.needsUpdate=$,P.rectAreaLights.needsUpdate=$,P.hemisphereLights.needsUpdate=$}function Re(P){return P.isMeshLambertMaterial||P.isMeshToonMaterial||P.isMeshPhongMaterial||P.isMeshStandardMaterial||P.isShadowMaterial||P.isShaderMaterial&&P.lights===!0}this.getActiveCubeFace=function(){return w},this.getActiveMipmapLevel=function(){return S},this.getRenderTarget=function(){return A},this.setRenderTargetTextures=function(P,$,st){Et.get(P.texture).__webglTexture=$,Et.get(P.depthTexture).__webglTexture=st;const ot=Et.get(P);ot.__hasExternalTextures=!0,ot.__autoAllocateDepthBuffer=st===void 0,ot.__autoAllocateDepthBuffer||ct.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),ot.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(P,$){const st=Et.get(P);st.__webglFramebuffer=$,st.__useDefaultFramebuffer=$===void 0};const Fe=L.createFramebuffer();this.setRenderTarget=function(P,$=0,st=0){A=P,w=$,S=st;let ot=!0,j=null,Lt=!1,Ht=!1;if(P){const Xt=Et.get(P);if(Xt.__useDefaultFramebuffer!==void 0)wt.bindFramebuffer(L.FRAMEBUFFER,null),ot=!1;else if(Xt.__webglFramebuffer===void 0)U.setupRenderTarget(P);else if(Xt.__hasExternalTextures)U.rebindTextures(P,Et.get(P.texture).__webglTexture,Et.get(P.depthTexture).__webglTexture);else if(P.depthBuffer){const $t=P.depthTexture;if(Xt.__boundDepthTexture!==$t){if($t!==null&&Et.has($t)&&(P.width!==$t.image.width||P.height!==$t.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");U.setupDepthRenderbuffer(P)}}const te=P.texture;(te.isData3DTexture||te.isDataArrayTexture||te.isCompressedArrayTexture)&&(Ht=!0);const ie=Et.get(P).__webglFramebuffer;P.isWebGLCubeRenderTarget?(Array.isArray(ie[$])?j=ie[$][st]:j=ie[$],Lt=!0):P.samples>0&&U.useMultisampledRTT(P)===!1?j=Et.get(P).__webglMultisampledFramebuffer:Array.isArray(ie)?j=ie[st]:j=ie,T.copy(P.viewport),F.copy(P.scissor),B=P.scissorTest}else T.copy(et).multiplyScalar(N).floor(),F.copy(lt).multiplyScalar(N).floor(),B=vt;if(st!==0&&(j=Fe),wt.bindFramebuffer(L.FRAMEBUFFER,j)&&ot&&wt.drawBuffers(P,j),wt.viewport(T),wt.scissor(F),wt.setScissorTest(B),Lt){const Xt=Et.get(P.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_CUBE_MAP_POSITIVE_X+$,Xt.__webglTexture,st)}else if(Ht){const Xt=Et.get(P.texture),te=$;L.framebufferTextureLayer(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,Xt.__webglTexture,st,te)}else if(P!==null&&st!==0){const Xt=Et.get(P.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,Xt.__webglTexture,st)}_=-1},this.readRenderTargetPixels=function(P,$,st,ot,j,Lt,Ht){if(!(P&&P.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Gt=Et.get(P).__webglFramebuffer;if(P.isWebGLCubeRenderTarget&&Ht!==void 0&&(Gt=Gt[Ht]),Gt){wt.bindFramebuffer(L.FRAMEBUFFER,Gt);try{const Xt=P.texture,te=Xt.format,ie=Xt.type;if(!xt.textureFormatReadable(te)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!xt.textureTypeReadable(ie)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}$>=0&&$<=P.width-ot&&st>=0&&st<=P.height-j&&L.readPixels($,st,ot,j,It.convert(te),It.convert(ie),Lt)}finally{const Xt=A!==null?Et.get(A).__webglFramebuffer:null;wt.bindFramebuffer(L.FRAMEBUFFER,Xt)}}},this.readRenderTargetPixelsAsync=async function(P,$,st,ot,j,Lt,Ht){if(!(P&&P.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Gt=Et.get(P).__webglFramebuffer;if(P.isWebGLCubeRenderTarget&&Ht!==void 0&&(Gt=Gt[Ht]),Gt){const Xt=P.texture,te=Xt.format,ie=Xt.type;if(!xt.textureFormatReadable(te))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!xt.textureTypeReadable(ie))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if($>=0&&$<=P.width-ot&&st>=0&&st<=P.height-j){wt.bindFramebuffer(L.FRAMEBUFFER,Gt);const $t=L.createBuffer();L.bindBuffer(L.PIXEL_PACK_BUFFER,$t),L.bufferData(L.PIXEL_PACK_BUFFER,Lt.byteLength,L.STREAM_READ),L.readPixels($,st,ot,j,It.convert(te),It.convert(ie),0);const ue=A!==null?Et.get(A).__webglFramebuffer:null;wt.bindFramebuffer(L.FRAMEBUFFER,ue);const xe=L.fenceSync(L.SYNC_GPU_COMMANDS_COMPLETE,0);return L.flush(),await l0(L,xe,4),L.bindBuffer(L.PIXEL_PACK_BUFFER,$t),L.getBufferSubData(L.PIXEL_PACK_BUFFER,0,Lt),L.deleteBuffer($t),L.deleteSync(xe),Lt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(P,$=null,st=0){P.isTexture!==!0&&(is("WebGLRenderer: copyFramebufferToTexture function signature has changed."),$=arguments[0]||null,P=arguments[1]);const ot=Math.pow(2,-st),j=Math.floor(P.image.width*ot),Lt=Math.floor(P.image.height*ot),Ht=$!==null?$.x:0,Gt=$!==null?$.y:0;U.setTexture2D(P,0),L.copyTexSubImage2D(L.TEXTURE_2D,st,0,0,Ht,Gt,j,Lt),wt.unbindTexture()};const nn=L.createFramebuffer(),$e=L.createFramebuffer();this.copyTextureToTexture=function(P,$,st=null,ot=null,j=0,Lt=null){P.isTexture!==!0&&(is("WebGLRenderer: copyTextureToTexture function signature has changed."),ot=arguments[0]||null,P=arguments[1],$=arguments[2],Lt=arguments[3]||0,st=null),Lt===null&&(j!==0?(is("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),Lt=j,j=0):Lt=0);let Ht,Gt,Xt,te,ie,$t,ue,xe,Ge;const Ne=P.isCompressedTexture?P.mipmaps[Lt]:P.image;if(st!==null)Ht=st.max.x-st.min.x,Gt=st.max.y-st.min.y,Xt=st.isBox3?st.max.z-st.min.z:1,te=st.min.x,ie=st.min.y,$t=st.isBox3?st.min.z:0;else{const Dn=Math.pow(2,-j);Ht=Math.floor(Ne.width*Dn),Gt=Math.floor(Ne.height*Dn),P.isDataArrayTexture?Xt=Ne.depth:P.isData3DTexture?Xt=Math.floor(Ne.depth*Dn):Xt=1,te=0,ie=0,$t=0}ot!==null?(ue=ot.x,xe=ot.y,Ge=ot.z):(ue=0,xe=0,Ge=0);const ge=It.convert($.format),Zt=It.convert($.type);let sn;$.isData3DTexture?(U.setTexture3D($,0),sn=L.TEXTURE_3D):$.isDataArrayTexture||$.isCompressedArrayTexture?(U.setTexture2DArray($,0),sn=L.TEXTURE_2D_ARRAY):(U.setTexture2D($,0),sn=L.TEXTURE_2D),L.pixelStorei(L.UNPACK_FLIP_Y_WEBGL,$.flipY),L.pixelStorei(L.UNPACK_PREMULTIPLY_ALPHA_WEBGL,$.premultiplyAlpha),L.pixelStorei(L.UNPACK_ALIGNMENT,$.unpackAlignment);const ye=L.getParameter(L.UNPACK_ROW_LENGTH),Gn=L.getParameter(L.UNPACK_IMAGE_HEIGHT),ys=L.getParameter(L.UNPACK_SKIP_PIXELS),Tn=L.getParameter(L.UNPACK_SKIP_ROWS),cr=L.getParameter(L.UNPACK_SKIP_IMAGES);L.pixelStorei(L.UNPACK_ROW_LENGTH,Ne.width),L.pixelStorei(L.UNPACK_IMAGE_HEIGHT,Ne.height),L.pixelStorei(L.UNPACK_SKIP_PIXELS,te),L.pixelStorei(L.UNPACK_SKIP_ROWS,ie),L.pixelStorei(L.UNPACK_SKIP_IMAGES,$t);const ke=P.isDataArrayTexture||P.isData3DTexture,kn=$.isDataArrayTexture||$.isData3DTexture;if(P.isDepthTexture){const Dn=Et.get(P),fn=Et.get($),xn=Et.get(Dn.__renderTarget),eo=Et.get(fn.__renderTarget);wt.bindFramebuffer(L.READ_FRAMEBUFFER,xn.__webglFramebuffer),wt.bindFramebuffer(L.DRAW_FRAMEBUFFER,eo.__webglFramebuffer);for(let Xi=0;Xi<Xt;Xi++)ke&&(L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,Et.get(P).__webglTexture,j,$t+Xi),L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,Et.get($).__webglTexture,Lt,Ge+Xi)),L.blitFramebuffer(te,ie,Ht,Gt,ue,xe,Ht,Gt,L.DEPTH_BUFFER_BIT,L.NEAREST);wt.bindFramebuffer(L.READ_FRAMEBUFFER,null),wt.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else if(j!==0||P.isRenderTargetTexture||Et.has(P)){const Dn=Et.get(P),fn=Et.get($);wt.bindFramebuffer(L.READ_FRAMEBUFFER,nn),wt.bindFramebuffer(L.DRAW_FRAMEBUFFER,$e);for(let xn=0;xn<Xt;xn++)ke?L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,Dn.__webglTexture,j,$t+xn):L.framebufferTexture2D(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,Dn.__webglTexture,j),kn?L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,fn.__webglTexture,Lt,Ge+xn):L.framebufferTexture2D(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,fn.__webglTexture,Lt),j!==0?L.blitFramebuffer(te,ie,Ht,Gt,ue,xe,Ht,Gt,L.COLOR_BUFFER_BIT,L.NEAREST):kn?L.copyTexSubImage3D(sn,Lt,ue,xe,Ge+xn,te,ie,Ht,Gt):L.copyTexSubImage2D(sn,Lt,ue,xe,te,ie,Ht,Gt);wt.bindFramebuffer(L.READ_FRAMEBUFFER,null),wt.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else kn?P.isDataTexture||P.isData3DTexture?L.texSubImage3D(sn,Lt,ue,xe,Ge,Ht,Gt,Xt,ge,Zt,Ne.data):$.isCompressedArrayTexture?L.compressedTexSubImage3D(sn,Lt,ue,xe,Ge,Ht,Gt,Xt,ge,Ne.data):L.texSubImage3D(sn,Lt,ue,xe,Ge,Ht,Gt,Xt,ge,Zt,Ne):P.isDataTexture?L.texSubImage2D(L.TEXTURE_2D,Lt,ue,xe,Ht,Gt,ge,Zt,Ne.data):P.isCompressedTexture?L.compressedTexSubImage2D(L.TEXTURE_2D,Lt,ue,xe,Ne.width,Ne.height,ge,Ne.data):L.texSubImage2D(L.TEXTURE_2D,Lt,ue,xe,Ht,Gt,ge,Zt,Ne);L.pixelStorei(L.UNPACK_ROW_LENGTH,ye),L.pixelStorei(L.UNPACK_IMAGE_HEIGHT,Gn),L.pixelStorei(L.UNPACK_SKIP_PIXELS,ys),L.pixelStorei(L.UNPACK_SKIP_ROWS,Tn),L.pixelStorei(L.UNPACK_SKIP_IMAGES,cr),Lt===0&&$.generateMipmaps&&L.generateMipmap(sn),wt.unbindTexture()},this.copyTextureToTexture3D=function(P,$,st=null,ot=null,j=0){return P.isTexture!==!0&&(is("WebGLRenderer: copyTextureToTexture3D function signature has changed."),st=arguments[0]||null,ot=arguments[1]||null,P=arguments[2],$=arguments[3],j=arguments[4]||0),is('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(P,$,st,ot,j)},this.initRenderTarget=function(P){Et.get(P).__webglFramebuffer===void 0&&U.setupRenderTarget(P)},this.initTexture=function(P){P.isCubeTexture?U.setTextureCube(P,0):P.isData3DTexture?U.setTexture3D(P,0):P.isDataArrayTexture||P.isCompressedArrayTexture?U.setTexture2DArray(P,0):U.setTexture2D(P,0),wt.unbindTexture()},this.resetState=function(){w=0,S=0,A=null,wt.reset(),Wt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return _i}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorspace=pe._getDrawingBufferColorSpace(t),e.unpackColorSpace=pe._getUnpackColorSpace()}}const ca={dirt:{freq:340,sweep:380,q:.9,gain:.1,grit:.03,rumble:.03,modBase:0,modPerSpeed:0,modDepth:0,modShape:"sine",squelch:0,skid:950,thump:105},grass:{freq:1250,sweep:500,q:.5,gain:.05,grit:.012,rumble:.012,modBase:0,modPerSpeed:0,modDepth:0,modShape:"sine",squelch:0,skid:700,thump:90},rock:{freq:620,sweep:520,q:1.4,gain:.085,grit:.06,rumble:.07,modBase:9,modPerSpeed:1.3,modDepth:.35,modShape:"triangle",squelch:0,skid:1700,thump:130},wood:{freq:470,sweep:160,q:2.2,gain:.075,grit:.01,rumble:.15,modBase:2,modPerSpeed:2.6,modDepth:.8,modShape:"sawtooth",squelch:0,skid:1250,thump:150},mud:{freq:215,sweep:110,q:1.6,gain:.13,grit:0,rumble:.05,modBase:2.4,modPerSpeed:.28,modDepth:.6,modShape:"sine",squelch:110,skid:420,thump:80},metal:{freq:880,sweep:300,q:3,gain:.065,grit:.03,rumble:.06,modBase:3,modPerSpeed:3.4,modDepth:.5,modShape:"sawtooth",squelch:0,skid:2100,thump:190},concrete:{freq:520,sweep:420,q:.7,gain:.07,grit:.02,rumble:.02,modBase:0,modPerSpeed:0,modDepth:0,modShape:"sine",squelch:0,skid:1400,thump:125}},ha=96,da=1e-4;function mi(s){return Number.isFinite(s)?Math.max(0,Math.min(1,s)):0}class uv{constructor(){R(this,"ctx",null);R(this,"masterGain",null);R(this,"noiseBuffer",null);R(this,"pinkBuffer",null);R(this,"bedBus",null);R(this,"fxBus",null);R(this,"ambBus",null);R(this,"tireFilter",null);R(this,"tireGain",null);R(this,"gritGain",null);R(this,"rumbleGain",null);R(this,"surfLfo",null);R(this,"surfDepth",null);R(this,"surfSquelch",null);R(this,"lastSurface",null);R(this,"windFilter",null);R(this,"windGain",null);R(this,"hubOsc",null);R(this,"hubGain",null);R(this,"skidFilter",null);R(this,"skidGain",null);R(this,"brakeGain",null);R(this,"chainOsc",null);R(this,"chainLfo",null);R(this,"chainGain",null);R(this,"ambFilter",null);R(this,"ambGain",null);R(this,"ambience",{wind:0,tone:400,birds:0,night:!1});R(this,"birdTimer",0);R(this,"cricketTimer",0);R(this,"cricketNext",[0,0]);R(this,"volume",.7);R(this,"initialized",!1);R(this,"voices",0);R(this,"airWhooshed",!1);R(this,"lastWhoosh",-10)}unlock(){if(!this.initialized)try{const t=window.AudioContext||window.webkitAudioContext;if(!t)return;const e=new t;this.ctx=e;const n=e.createDynamicsCompressor();n.threshold.value=-10,n.knee.value=8,n.ratio.value=12,n.attack.value=.003,n.release.value=.16;const i=e.createGain();i.gain.value=.72;const r=e.createWaveShaper(),a=new Float32Array(2049);for(let H=0;H<a.length;H++){const N=H/(a.length-1)*2-1,Q=Math.abs(N),X=Q<=.6?Q:.6+.28*Math.tanh((Q-.6)/.28);a[H]=Math.sign(N)*X}r.curve=a,this.masterGain=e.createGain(),this.masterGain.gain.value=this.volume,n.connect(i),i.connect(r),r.connect(this.masterGain),this.masterGain.connect(e.destination),this.bedBus=e.createGain(),this.bedBus.gain.value=1.5,this.fxBus=e.createGain(),this.fxBus.gain.value=1.1,this.ambBus=e.createGain(),this.ambBus.gain.value=1.5,this.bedBus.connect(n),this.fxBus.connect(n),this.ambBus.connect(n);const o=e.sampleRate,l=Math.floor(o*2);this.noiseBuffer=e.createBuffer(1,l,o);const c=this.noiseBuffer.getChannelData(0);for(let H=0;H<l;H++)c[H]=Math.random()*2-1;const d=Math.floor(o*3);this.pinkBuffer=e.createBuffer(1,d,o);const f=this.pinkBuffer.getChannelData(0);let h=0,u=0,m=0;for(let H=0;H<d;H++){const N=Math.random()*2-1;h=.99765*h+N*.099046,u=.963*u+N*.2965164,m=.57*m+N*1.0526913,f[H]=(h+u+m+N*.1848)*.22}const v=e.createBufferSource();v.buffer=this.noiseBuffer,v.loop=!0;const p=e.createBufferSource();p.buffer=this.pinkBuffer,p.loop=!0;const g=e.createGain();g.gain.value=1,g.connect(this.bedBus),this.tireFilter=e.createBiquadFilter(),this.tireFilter.type="bandpass",this.tireFilter.frequency.value=340,this.tireFilter.Q.value=1,this.tireGain=e.createGain(),this.tireGain.gain.value=0,v.connect(this.tireFilter),this.tireFilter.connect(this.tireGain),this.tireGain.connect(g);const b=e.createBiquadFilter();b.type="bandpass",b.frequency.value=3400,b.Q.value=.8,this.gritGain=e.createGain(),this.gritGain.gain.value=0,v.connect(b),b.connect(this.gritGain),this.gritGain.connect(g);const x=e.createBiquadFilter();x.type="lowpass",x.frequency.value=170,x.Q.value=.9,this.rumbleGain=e.createGain(),this.rumbleGain.gain.value=0,p.connect(x),x.connect(this.rumbleGain),this.rumbleGain.connect(g),this.surfLfo=e.createOscillator(),this.surfLfo.type="sine",this.surfLfo.frequency.value=4,this.surfDepth=e.createGain(),this.surfDepth.gain.value=0,this.surfSquelch=e.createGain(),this.surfSquelch.gain.value=0,this.surfLfo.connect(this.surfDepth),this.surfDepth.connect(g.gain),this.surfLfo.connect(this.surfSquelch),this.surfSquelch.connect(this.tireFilter.frequency),this.surfLfo.start(),this.windFilter=e.createBiquadFilter(),this.windFilter.type="bandpass",this.windFilter.frequency.value=320,this.windFilter.Q.value=.45,this.windGain=e.createGain(),this.windGain.gain.value=0;const y=e.createGain();y.gain.value=1;const C=e.createOscillator();C.type="sine",C.frequency.value=.27;const w=e.createGain();w.gain.value=.2,C.connect(w),w.connect(y.gain),C.start(),p.connect(this.windFilter),this.windFilter.connect(this.windGain),this.windGain.connect(y),y.connect(this.bedBus),this.hubOsc=e.createOscillator(),this.hubOsc.type="sawtooth",this.hubOsc.frequency.value=60;const S=e.createBiquadFilter();S.type="highpass",S.frequency.value=1300;const A=e.createBiquadFilter();A.type="bandpass",A.frequency.value=2900,A.Q.value=1.6;const _=e.createBiquadFilter();_.type="lowpass",_.frequency.value=5200,this.hubGain=e.createGain(),this.hubGain.gain.value=0,this.hubOsc.connect(S),S.connect(A),A.connect(_),_.connect(this.hubGain),this.hubGain.connect(this.bedBus),this.hubOsc.start(),this.skidFilter=e.createBiquadFilter(),this.skidFilter.type="bandpass",this.skidFilter.frequency.value=950,this.skidFilter.Q.value=.7,this.skidGain=e.createGain(),this.skidGain.gain.value=0,v.connect(this.skidFilter),this.skidFilter.connect(this.skidGain),this.skidGain.connect(this.bedBus);const M=e.createBiquadFilter();M.type="bandpass",M.frequency.value=2300,M.Q.value=3.5,this.brakeGain=e.createGain(),this.brakeGain.gain.value=0,v.connect(M),M.connect(this.brakeGain),this.brakeGain.connect(this.bedBus),this.chainOsc=e.createOscillator(),this.chainOsc.type="sawtooth",this.chainOsc.frequency.value=30;const T=e.createBiquadFilter();T.type="bandpass",T.frequency.value=1700,T.Q.value=1.2;const F=e.createGain();F.gain.value=.6,this.chainLfo=e.createOscillator(),this.chainLfo.type="sine",this.chainLfo.frequency.value=2.4;const B=e.createGain();B.gain.value=.4,this.chainLfo.connect(B),B.connect(F.gain),this.chainGain=e.createGain(),this.chainGain.gain.value=0,this.chainOsc.connect(T),T.connect(F),F.connect(this.chainGain),this.chainGain.connect(this.bedBus),this.chainOsc.start(),this.chainLfo.start(),this.ambFilter=e.createBiquadFilter(),this.ambFilter.type="lowpass",this.ambFilter.frequency.value=this.ambience.tone,this.ambGain=e.createGain(),this.ambGain.gain.value=0;const V=e.createGain();V.gain.value=1;const O=e.createOscillator();O.type="sine",O.frequency.value=.11;const z=e.createGain();z.gain.value=.3,O.connect(z),z.connect(V.gain),O.start(),p.connect(this.ambFilter),this.ambFilter.connect(this.ambGain),this.ambGain.connect(V),V.connect(this.ambBus),v.start(),p.start(),this.initialized=!0,this.setAmbience(this.ambience.wind,this.ambience.tone,this.ambience.birds,this.ambience.night)}catch{}this.ctx&&this.ctx.state==="suspended"&&this.ctx.resume().catch(()=>{})}setAmbience(t,e,n,i){var a,o;if(this.ambience={wind:mi(t),tone:Number.isFinite(e)?Math.max(80,Math.min(4e3,e)):400,birds:Number.isFinite(n)?Math.max(0,Math.min(6,n)):0,night:!!i},window.clearTimeout(this.birdTimer),window.clearInterval(this.cricketTimer),this.birdTimer=0,this.cricketTimer=0,!this.initialized||!this.ctx)return;const r=this.ctx.currentTime;(a=this.ambFilter)==null||a.frequency.setTargetAtTime(this.ambience.tone,r,.5),(o=this.ambGain)==null||o.gain.setTargetAtTime(this.ambience.wind*.13,r,.8),this.ambience.night?(this.cricketNext=[0,0],this.cricketTimer=window.setInterval(()=>this.scheduleCrickets(),1500),this.scheduleCreature()):this.ambience.birds>0&&this.scheduleCreature()}ambienceAudible(){return!!this.ctx&&this.ctx.state==="running"&&!document.hidden}scheduleCreature(){const t=this.ambience.night,e=t?12e3+Math.random()*2e4:(4e3+Math.random()*9e3)/Math.max(.2,this.ambience.birds);this.birdTimer=window.setTimeout(()=>{const n=this.ambience;n.night===t&&(this.ambienceAudible()&&(t?this.playOwl():n.birds>0&&this.playBird()),(t||n.birds>0)&&this.scheduleCreature())},e)}panned(t,e=.8){if(!this.ctx||!t||typeof this.ctx.createStereoPanner!="function")return t;const n=this.ctx.createStereoPanner();return n.pan.value=(Math.random()*2-1)*e,n.connect(t),n}playBird(){if(!this.ctx||!this.ambBus)return;const t=this.panned(this.ambBus)??this.ambBus,e=this.ctx.currentTime+.02,n=.018+Math.random()*.016;switch(Math.floor(Math.random()*6)){case 0:{const r=2+Math.floor(Math.random()*4),a=2400+Math.random()*1800;for(let o=0;o<r;o++){const l=e+o*(.09+Math.random()*.05);this.tone({t:l,dur:.08,f:a*(1+Math.random()*.25),f2:a*(.75+Math.random()*.5),peak:n,attack:.012,dest:t})}break}case 1:{const r=3e3+Math.random()*700;this.tone({t:e,dur:.3,f:r,f2:r*.985,peak:n,attack:.04,dest:t}),this.tone({t:e+.36,dur:.38,f:r*.8,f2:r*.79,peak:n*.9,attack:.04,dest:t});break}case 2:{const r=3400+Math.random()*1400,a=7+Math.floor(Math.random()*7);for(let o=0;o<a;o++)this.tone({t:e+o*.052,dur:.04,f:r*1.04,f2:r*.96,peak:n*(1-o/a*.6),attack:.006,dest:t});break}case 3:{const r=2100+Math.random()*900,a=3+Math.floor(Math.random()*3);for(let o=0;o<a;o++){const l=o%2===0,c=r*(1+Math.random()*.15);this.tone({t:e+o*.16,dur:.15,f:l?c:c*1.35,f2:l?c*1.35:c,peak:n,attack:.03,dest:t})}break}case 4:{const r=660+Math.random()*60;this.tone({t:e,dur:.22,f:r,peak:n*.9,attack:.03,dest:t}),this.tone({t:e+.3,dur:.34,f:r*.83,peak:n*.9,attack:.03,dest:t});break}default:{const r=3600+Math.random()*800,a=2+Math.floor(Math.random()*3);for(let o=0;o<a;o++){const l=e+o*.3;this.tone({t:l,dur:.1,f:r,peak:n,attack:.012,dest:t}),this.tone({t:l+.13,dur:.12,f:r*.74,peak:n*.9,attack:.012,dest:t})}}}}playOwl(){if(!this.ctx||!this.ambBus)return;const t=this.panned(this.ambBus)??this.ambBus,e=this.ctx.currentTime+.02,n=330+Math.random()*50,i=[[0,.24],[.34,.16],[.54,.16],[.86,.55]];for(const[r,a]of i)this.tone({t:e+r,dur:a,f:n*1.03,f2:n*.95,peak:.034,attack:.05,dest:t}),this.tone({t:e+r,dur:a,f:n*2.06,f2:n*1.9,peak:.005,attack:.05,dest:t})}scheduleCrickets(){const t=this.ctx;if(!t||!this.ambBus||!this.ambience.night||!this.ambienceAudible())return;const e=t.currentTime+.05,n=e+2,i=.0075*(.6+.4*Math.min(1,this.ambience.birds));for(let r=0;r<2;r++){let a=Math.max(this.cricketNext[r],e+(r===0?0:.21));if(a>=n)continue;const o=a,l=t.createOscillator(),c=t.createGain();l.type="sine",l.frequency.value=r===0?4150:4720,c.gain.value=0;const d=r===0?3:2;let f=a;for(;a<n;){for(let u=0;u<d;u++){const m=a+u*.036;c.gain.setValueAtTime(0,m),c.gain.linearRampToValueAtTime(i,m+.007),c.gain.linearRampToValueAtTime(0,m+.024),f=m+.024}a+=(r===0?.55:.74)+Math.random()*.05+(Math.random()<.08?.9:0)}this.cricketNext[r]=a;const h=typeof t.createStereoPanner=="function"?t.createStereoPanner():null;l.connect(c),h?(h.pan.value=r===0?-.55:.6,c.connect(h),h.connect(this.ambBus)):c.connect(this.ambBus),l.start(o),l.stop(f+.02)}}setVolume(t){this.volume=mi(t),this.masterGain&&this.ctx&&this.masterGain.gain.setTargetAtTime(this.volume,this.ctx.currentTime,.04)}silenceContinuous(){var e,n,i,r,a,o,l,c;if(!this.initialized||!this.ctx)return;const t=this.ctx.currentTime;(e=this.tireGain)==null||e.gain.setTargetAtTime(0,t,.05),(n=this.gritGain)==null||n.gain.setTargetAtTime(0,t,.05),(i=this.rumbleGain)==null||i.gain.setTargetAtTime(0,t,.05),(r=this.windGain)==null||r.gain.setTargetAtTime(0,t,.05),(a=this.hubGain)==null||a.gain.setTargetAtTime(0,t,.05),(o=this.skidGain)==null||o.gain.setTargetAtTime(0,t,.05),(l=this.brakeGain)==null||l.gain.setTargetAtTime(0,t,.05),(c=this.chainGain)==null||c.gain.setTargetAtTime(0,t,.05)}updateContinuous(t,e){var m,v,p,g,b,x,y,C,w,S,A,_,M,T,F,B,V,O,z,H,N,Q,X,et;if(!this.initialized||!this.ctx)return;const n=this.ctx.currentTime,i=Number.isFinite(t.speed)?Math.abs(t.speed):0,r=Math.min(1,i/24),a=ca[t.surface]??ca.dirt,o=!t.crashed,l=t.grounded&&o&&i>.4,c=t.grounded&&o?Math.max(t.skidding?1:0,mi(t.sliding??0)):0;if(t.surface!==this.lastSurface&&(this.lastSurface=t.surface,this.surfLfo&&(this.surfLfo.type=a.modShape),(m=this.tireFilter)==null||m.Q.setTargetAtTime(a.q,n,.05),(v=this.skidFilter)==null||v.frequency.setTargetAtTime(a.skid,n,.05)),l){const lt=Math.pow(r,.7);(p=this.tireFilter)==null||p.frequency.setTargetAtTime(a.freq+r*a.sweep,n,.06),(g=this.tireGain)==null||g.gain.setTargetAtTime(a.gain*lt,n,.05),(b=this.gritGain)==null||b.gain.setTargetAtTime(a.grit*r+.04*c,n,.05),(x=this.rumbleGain)==null||x.gain.setTargetAtTime(a.rumble*lt,n,.05),(y=this.surfLfo)==null||y.frequency.setTargetAtTime(Math.max(.5,Math.min(46,a.modBase+i*a.modPerSpeed)),n,.05),(C=this.surfDepth)==null||C.gain.setTargetAtTime(a.modDepth,n,.08),(w=this.surfSquelch)==null||w.gain.setTargetAtTime(a.squelch,n,.08)}else(S=this.tireGain)==null||S.gain.setTargetAtTime(0,n,.05),(A=this.gritGain)==null||A.gain.setTargetAtTime(0,n,.05),(_=this.rumbleGain)==null||_.gain.setTargetAtTime(0,n,.05),(M=this.surfSquelch)==null||M.gain.setTargetAtTime(0,n,.08);const d=t.grounded?1:1.45,f=Math.pow(Math.max(0,r-.08),1.5)*.3*d;if((T=this.windFilter)==null||T.frequency.setTargetAtTime(300+r*900,n,.08),(F=this.windGain)==null||F.gain.setTargetAtTime(o?f:0,n,.08),!e&&i>1.4&&o?((B=this.hubOsc)==null||B.frequency.setTargetAtTime(Math.max(10,Math.min(400,i*16.4)),n,.04),(V=this.hubGain)==null||V.gain.setTargetAtTime(.05*Math.min(1,.35+i/14),n,.05)):(O=this.hubGain)==null||O.gain.setTargetAtTime(0,n,.04),e&&o){const lt=mi(t.pedalCadence);(z=this.chainOsc)==null||z.frequency.setTargetAtTime(22+lt*30,n,.08),(H=this.chainLfo)==null||H.frequency.setTargetAtTime(1.8+lt*1.6,n,.1),(N=this.chainGain)==null||N.gain.setTargetAtTime(.022*(.5+.5*lt),n,.06)}else(Q=this.chainGain)==null||Q.gain.setTargetAtTime(0,n,.05);(X=this.skidGain)==null||X.gain.setTargetAtTime(c>.05?.15*c*Math.min(1,i/8):0,n,.04);const h=mi(t.brakeInput),u=l&&h>.05&&i>1?.07*h*Math.min(1,i/9)*(1-.6*c):0;(et=this.brakeGain)==null||et.gain.setTargetAtTime(u,n,.05),t.grounded||!o?this.airWhooshed=!1:!this.airWhooshed&&(t.airTime??0)>.1&&(this.airWhooshed=!0,i>3.5&&n-this.lastWhoosh>.5&&this.playTakeoff(.35+r*.65))}ready(){return this.initialized&&!!this.ctx&&!!this.fxBus&&this.voices<ha}track(t){this.voices++,t.onended=()=>{this.voices=Math.max(0,this.voices-1)}}tone(t){const e=this.ctx,n=t.dest??this.fxBus;if(!e||!n||this.voices>=ha||!(t.peak>0))return;const i=e.createOscillator(),r=e.createGain(),a=Math.min(t.attack??.004,t.dur*.5);i.type=t.type??"sine",i.frequency.setValueAtTime(Math.max(20,t.f),t.t),t.f2!==void 0&&i.frequency.exponentialRampToValueAtTime(Math.max(20,t.f2),t.t+(t.glide??t.dur)),r.gain.setValueAtTime(da,t.t),r.gain.linearRampToValueAtTime(t.peak,t.t+a),r.gain.exponentialRampToValueAtTime(da,t.t+t.dur),i.connect(r),r.connect(n),this.track(i),i.start(t.t),i.stop(t.t+t.dur+.02)}noise(t){const e=this.ctx,n=t.dest??this.fxBus,i=t.pink?this.pinkBuffer:this.noiseBuffer;if(!e||!n||!i||this.voices>=ha||!(t.peak>0))return;const r=e.createBufferSource();r.buffer=i,r.loop=!0;const a=e.createBiquadFilter();a.type=t.filter??"bandpass",a.frequency.setValueAtTime(Math.max(30,t.f),t.t),t.f2!==void 0&&a.frequency.exponentialRampToValueAtTime(Math.max(30,t.f2),t.t+t.dur),a.Q.value=t.q??.8;const o=e.createGain(),l=Math.min(t.attack??.003,t.dur*.5);o.gain.setValueAtTime(da,t.t),o.gain.linearRampToValueAtTime(t.peak,t.t+l),o.gain.exponentialRampToValueAtTime(da,t.t+t.dur),r.connect(a),a.connect(o),o.connect(n),this.track(r),r.start(t.t,Math.random()*(i.duration-.1)),r.stop(t.t+t.dur+.02)}bellStrike(t,e,n,i,r=!1){const a=i??void 0,o=[[1,1,.42,"triangle"],[1.504,.8,.34,"triangle"],[2.02,.42,.24,"sine"],[2.71,.34,.17,"sine"],[3.56,.2,.11,"sine"],[4.18,.12,.08,"sine"]],l=r?4:o.length;for(let c=0;c<l;c++){const[d,f,h,u]=o[c];this.tone({t,dur:h,f:n*d,f2:n*d*.994,peak:e*f*.34,attack:.002,type:u,dest:a})}this.noise({t,dur:.018,peak:e*.22,f:3200,q:1.2,attack:.001,dest:a})}playHop(){if(!this.ready()||!this.ctx)return;const t=this.ctx.currentTime;this.tone({t,dur:.13,f:110,f2:260,glide:.11,peak:.16,type:"triangle"}),this.noise({t,dur:.09,peak:.06,f:500,f2:1400,q:1})}playTakeoff(t=.6){if(!this.ready()||!this.ctx)return;const e=mi(t);if(e<=0)return;const n=this.ctx.currentTime;this.lastWhoosh=n,this.noise({t:n,dur:.42,peak:.34*e,attack:.14,f:380,f2:1500+700*e,q:1.1,pink:!0})}playLanding(t,e){if(!this.ready()||!this.ctx)return;const n=this.ctx.currentTime,i=Math.max(.15,mi(t)),r=ca[e]??ca.dirt;switch(this.tone({t:n,dur:.15+.09*i,f:r.thump,f2:36,glide:.15,peak:.27*i}),e){case"mud":this.noise({t:n,dur:.3,peak:.17*i,f:700,f2:170,q:1.6,attack:.012}),this.tone({t:n+.07,dur:.11,f:310,f2:120,peak:.05*i,attack:.015});break;case"grass":this.noise({t:n,dur:.18,peak:.1*i,filter:"lowpass",f:520,q:.5,attack:.01,pink:!0});break;case"rock":this.noise({t:n,dur:.045,peak:.13*i,f:2400,q:2}),this.noise({t:n+.01,dur:.16,peak:.05*i,filter:"highpass",f:3200,q:.5});break;case"wood":for(let a=0;a<2;a++){const o=n+a*.075,l=(a===0?1:.55)*i;this.tone({t:o,dur:.17,f:196,f2:186,peak:.13*l,type:"triangle"}),this.tone({t:o,dur:.1,f:421,peak:.06*l}),this.noise({t:o,dur:.05,peak:.08*l,f:900,q:3})}break;case"metal":this.tone({t:n,dur:.32,f:520,peak:.05*i,type:"triangle"}),this.tone({t:n,dur:.24,f:770,peak:.035*i}),this.tone({t:n,dur:.15,f:1404,peak:.02*i}),this.noise({t:n,dur:.04,peak:.08*i,f:2800,q:1.5});break;case"concrete":this.noise({t:n,dur:.06,peak:.13*i,f:1500,q:1});break;default:this.noise({t:n,dur:.13,peak:.11*i,filter:"lowpass",f:900,q:.5}),this.noise({t:n+.015,dur:.07,peak:.03*i,filter:"highpass",f:3e3,q:.5})}i>.45&&this.noise({t:n+.02,dur:.16,peak:.05*i,f:1900,f2:900,q:1.2,attack:.02})}playPumpBoost(){if(!this.ready()||!this.ctx)return;const t=this.ctx.currentTime;this.tone({t,dur:.17,f:220,f2:440,glide:.14,peak:.1,attack:.01}),this.noise({t,dur:.22,peak:.16,attack:.07,f:420,f2:1300,q:1.2,pink:!0})}playTrick(){if(!this.ready()||!this.ctx)return;const t=this.ctx.currentTime;[659.25,880,1108.73].forEach((n,i)=>{const r=t+i*.042;this.tone({t:r,dur:.18+i*.05,f:n,peak:.085,type:"triangle"}),this.tone({t:r,dur:.1,f:n*2,peak:.02})}),this.noise({t,dur:.12,peak:.02,filter:"highpass",f:6e3,q:.5,attack:.02})}playCheckpoint(t){if(!this.ready()||!this.ctx)return;const e=this.ctx.currentTime,n=t===!1?[880,659.25]:[659.25,880,1318.51];n.forEach((i,r)=>{const a=e+r*.07,o=r===n.length-1;this.tone({t:a,dur:o?.42:.2,f:i,peak:.11}),this.tone({t:a,dur:o?.2:.1,f:i*2.76,peak:.018})})}playCargoTag(){this.playCowbell(1)}playCowbell(t=1){if(!this.ready()||!this.ctx)return;const e=Math.max(.2,mi(t)),n=this.ctx.currentTime,i=610*(.97+Math.random()*.06);this.bellStrike(n,.5*e,i,this.fxBus),this.bellStrike(n+.115,.3*e,i*1.004,this.fxBus,!0)}playChallengeComplete(){if(!this.ready()||!this.ctx)return;const t=this.ctx.currentTime,e=[523.25,659.25,783.99,1046.5];e.forEach((n,i)=>{const r=t+i*.075,a=i===e.length-1;this.tone({t:r,dur:a?.55:.28,f:n,peak:.1,type:"triangle"}),this.tone({t:r,dur:a?.3:.15,f:n*2,peak:.022})})}playFinish(){if(!this.ready()||!this.ctx||!this.fxBus)return;const t=this.ctx,e=t.currentTime,n=t.createBiquadFilter();n.type="lowpass",n.frequency.setValueAtTime(1500,e),n.frequency.linearRampToValueAtTime(2600,e+.45),n.Q.value=.6,n.connect(this.fxBus);const i=(a,o,l,c)=>{this.tone({t:a,dur:o,f:l,peak:c*.55,type:"sawtooth",attack:.018,dest:n}),this.tone({t:a,dur:o,f:l*1.003,peak:c,type:"triangle",attack:.018,dest:n})};i(e,.14,392,.075),i(e+.13,.14,523.25,.075),i(e+.26,.14,659.25,.075);const r=e+.39;i(r,1.1,523.25,.05),i(r,1.1,659.25,.045),i(r,1.1,783.99,.05),i(r,1.2,1046.5,.04),this.tone({t:r,dur:.5,f:130.81,peak:.07,attack:.02})}playCheer(t){if(!this.ready()||!this.ctx||!this.fxBus)return;const e=Math.max(.15,mi(t)),n=this.ctx.currentTime,i=.9+1.5*e;this.noise({t:n,dur:i,peak:.38*e,attack:.22,f:780,f2:1050,q:1.3,pink:!0}),this.noise({t:n+.05,dur:i*.9,peak:.3*e,attack:.28,f:1500,f2:1900,q:1.6,pink:!0});const r=2+Math.round(e*4);for(let u=0;u<r;u++){const m=n+.05+Math.random()*i*.55,v=620+Math.random()*500,p=this.panned(this.fxBus,.7)??this.fxBus;this.noise({t:m,dur:.3+Math.random()*.25,peak:.27*e,attack:.07,f:v,f2:v*(1.5+Math.random()*.5),q:11,dest:p})}const a=Math.round(4+e*9);for(let u=0;u<2;u++){const m=[];for(let v=0;v<a;v++)m.push(n+.08+Math.random()*i*.8);m.sort((v,p)=>v-p),this.pulseTrain(this.noiseBuffer,u===0?1500:2300,1.3,m,.1*e,.006,this.fxBus)}const o=3+Math.round(e*5),l=560+Math.random()*120,c=this.panned(this.fxBus,.6)??this.fxBus,d=[];let f=n+.12;for(let u=0;u<o;u++)d.push(f),f+=.11+Math.random()*.07;const h=[[1,1,.07],[1.504,.8,.06],[2.02,.42,.04],[2.71,.34,.03]];for(const[u,m,v]of h)this.pulseTrain(null,l*u,0,d,.09*e*m,v,c)}pulseTrain(t,e,n,i,r,a,o){const l=this.ctx;if(!l||!o||i.length===0||this.voices>=ha||!(r>0))return;const c=l.createGain();c.gain.value=0;for(const h of i)c.gain.setTargetAtTime(r*(.6+Math.random()*.4),h,.0012),c.gain.setTargetAtTime(0,h+.005,a);const d=i[i.length-1]+.005+a*7;let f;if(t){const h=l.createBufferSource();h.buffer=t,h.loop=!0;const u=l.createBiquadFilter();u.type="bandpass",u.frequency.value=e,u.Q.value=n,h.connect(u),u.connect(c),f=h}else{const h=l.createOscillator();h.type="triangle",h.frequency.value=e,h.connect(c),f=h}c.connect(o),this.track(f),f.start(i[0]-.01>l.currentTime?i[0]-.01:l.currentTime),f.stop(d)}playCrash(){if(!this.ready()||!this.ctx)return;const t=this.ctx.currentTime;this.tone({t,dur:.34,f:125,f2:32,peak:.3}),this.noise({t,dur:.3,peak:.24,filter:"lowpass",f:650,q:.5});for(let e=0;e<5;e++){const n=t+.05+Math.random()*.42;this.noise({t:n,dur:.035,peak:.07*(1-e*.1),f:1500+Math.random()*2500,q:5})}this.tone({t:t+.06,dur:.2,f:1180,peak:.022}),this.tone({t:t+.06,dur:.14,f:1845,peak:.014}),this.noise({t:t+.1,dur:.55,peak:.06,attack:.05,f:900,f2:400,q:.8})}}const fv=new At,Sh=new D,wh=new D,ua=new D,Uo=new D,Th=new D,Di=new D,Ah=new D,Eh=new se,Fo=new Le,Ch=new tn,pv=new D,mv=new D,gv=new D(1,0,0),No=new D(0,1,0);function mt(s=0,t=0,e=0){return new D(s,t,e)}class un{constructor(){R(this,"pos",[]);R(this,"col",[])}get triangles(){return this.pos.length/9}get empty(){return this.pos.length===0}colorAt(t,e,n,i){return typeof t=="function"?t(e,n,i):fv.set(t)}pushTri(t,e,n,i,r){let a=e,o=n;if(r){Sh.subVectors(e,t),wh.subVectors(n,t),ua.crossVectors(Sh,wh);const l=(t.x+e.x+n.x)/3-r.x,c=(t.y+e.y+n.y)/3-r.y,d=(t.z+e.z+n.z)/3-r.z;ua.x*l+ua.y*c+ua.z*d<0&&(a=n,o=e)}this.pos.push(t.x,t.y,t.z,a.x,a.y,a.z,o.x,o.y,o.z),this.col.push(i.r,i.g,i.b,i.r,i.g,i.b,i.r,i.g,i.b)}tri(t,e,n,i,r){const a=this.colorAt(i,(t.x+e.x+n.x)/3,(t.y+e.y+n.y)/3,(t.z+e.z+n.z)/3);return this.pushTri(t,e,n,a,r),this}quad(t,e,n,i,r,a){const o=this.colorAt(r,(t.x+e.x+n.x+i.x)/4,(t.y+e.y+n.y+i.y)/4,(t.z+e.z+n.z+i.z)/4);return this.pushTri(t,e,n,o,a),this.pushTri(t,n,i,o,a),this}add(t,e,n){const i=t.index?t.toNonIndexed():t;n&&i.applyMatrix4(n);const r=i.getAttribute("position"),a=new D,o=new D,l=new D;for(let c=0;c+2<r.count;c+=3)a.fromBufferAttribute(r,c),o.fromBufferAttribute(r,c+1),l.fromBufferAttribute(r,c+2),this.tri(a,o,l,e);return i!==t&&i.dispose(),t.dispose(),this}tube(t,e,n,i,r,a,o={}){const l=Math.max(1,o.segs??1),c=o.caps??!0,d=o.flatX??1;Di.subVectors(e,t);const f=Di.length();if(f<1e-6)return this;Di.multiplyScalar(1/f);const h=Math.abs(Di.x)>.92?No:gv;Uo.copy(h).addScaledVector(Di,-h.dot(Di)).normalize(),Th.crossVectors(Di,Uo);const u=Uo.clone(),m=Th.clone(),v=Di.clone(),p=[];for(let g=0;g<=l;g++){const b=g/l,x=n+(i-n)*b,y=[];for(let C=0;C<r;C++){const w=(C+.5)/r*Math.PI*2;y.push(new D().copy(t).addScaledVector(v,f*b).addScaledVector(u,Math.cos(w)*x*d).addScaledVector(m,Math.sin(w)*x))}p.push(y)}return this.loft(p,a,c,c)}loft(t,e,n=!0,i=!0){const r=t[0].length,a=t.map(l=>{const c=new D;for(const d of l)c.add(d);return c.multiplyScalar(1/l.length)});for(let l=0;l<t.length-1;l++){const c=t[l],d=t[l+1],f=Array.isArray(e)?e[Math.min(l,e.length-1)]:e;Ah.copy(a[l]).add(a[l+1]).multiplyScalar(.5);const h=Ah.clone();for(let u=0;u<r;u++){const m=(u+1)%r;this.quad(c[u],c[m],d[m],d[u],f,h)}}const o=t.length-1;if(n){const l=Array.isArray(e)?e[0]:e,c=t.length>1?a[1]:a[0].clone().add(No);for(let d=0;d<r;d++)this.tri(a[0],t[0][d],t[0][(d+1)%r],l,c)}if(i){const l=Array.isArray(e)?e[e.length-1]:e,c=t.length>1?a[o-1]:a[0].clone().sub(No);for(let d=0;d<r;d++)this.tri(a[o],t[o][d],t[o][(d+1)%r],l,c)}return this}box(t,e,n,i,r,a,o,l=0,c=0,d=0){Ch.set(l,c,d,"XYZ"),Fo.setFromEuler(Ch);const f=new D(t,e,n),h=(m,v,p)=>new D(m*i/2,v*r/2,p*a/2).applyQuaternion(Fo).add(f),u=[h(-1,-1,-1),h(1,-1,-1),h(1,1,-1),h(-1,1,-1),h(-1,-1,1),h(1,-1,1),h(1,1,1),h(-1,1,1)];return this.quad(u[0],u[1],u[2],u[3],o,f),this.quad(u[4],u[5],u[6],u[7],o,f),this.quad(u[0],u[1],u[5],u[4],o,f),this.quad(u[3],u[2],u[6],u[7],o,f),this.quad(u[0],u[3],u[7],u[4],o,f),this.quad(u[1],u[2],u[6],u[5],o,f),this}revolve(t,e,n,i,r="x",a=0){const o=t.length;let l=0,c=0;for(const[f,h]of t)l+=f,c+=h;l/=o,c/=o;const d=(f,h,u)=>{const m=Math.cos(u)*f,v=Math.sin(u)*f;return r==="x"?new D(i.x+h,i.y+m,i.z+v):new D(i.x+m,i.y+h,i.z+v)};for(let f=0;f<e;f++){const h=a+f/e*Math.PI*2,u=a+(f+1)/e*Math.PI*2,m=d(l,c,(h+u)/2);for(let v=0;v<o;v++){const[p,g]=t[v],[b,x]=t[(v+1)%o];p<1e-5&&b<1e-5||this.quad(d(p,g,h),d(b,x,h),d(b,x,u),d(p,g,u),n,m)}}return this}cylX(t,e,n,i,r,a,o){return this.revolve([[0,-r/2],[i,-r/2],[i,r/2],[0,r/2]],a,o,new D(t,e,n),"x",Math.PI/a)}blob(t,e,n,i,r,a=1,o=1,l=1,c=0){return Eh.compose(mv.set(t,e,n),Fo.identity(),pv.set(a,o,l)),this.add(new ci(i,c),r,Eh.clone())}build(){const t=new be;return t.setAttribute("position",new Jt(this.pos,3)),t.setAttribute("color",new Jt(this.col,3)),t.computeVertexNormals(),t.computeBoundingSphere(),t.computeBoundingBox(),t}}function Se(s,t,e,n,i=0,r=0,a=0){const o=[];for(let l=0;l<n;l++){const c=(l+.5)/n*Math.PI*2,d=Math.sin(c),f=s+(d>0?r:a)*Math.abs(d);o.push(new D(Math.cos(c)*t,f,i+d*e))}return o}function Cn(s,t,e,n,i=.3){const r=t*i;return[new D(-t+r,e,s),new D(t-r,e,s),new D(t,e+(n-e)*.45,s),new D(t-r,n,s),new D(-t+r,n,s),new D(-t,e+(n-e)*.45,s)]}const ei=new D,De=new D,ni=new D,Va=new se;function fa(s,t,e){return De.copy(t),De.lengthSq()<1e-10&&De.set(0,1,0),De.normalize(),ni.copy(e).addScaledVector(De,-e.dot(De)),ni.lengthSq()<1e-8&&(ni.set(0,0,1).addScaledVector(De,-De.z),ni.lengthSq()<1e-8&&ni.set(1,0,0).addScaledVector(De,-De.x)),ni.normalize(),ei.crossVectors(De,ni),Va.makeBasis(ei,De,ni),s.setFromRotationMatrix(Va)}function Ii(s,t,e){return De.copy(t),De.lengthSq()<1e-10&&De.set(0,1,0),De.normalize(),ei.copy(e).addScaledVector(De,-e.dot(De)),ei.lengthSq()<1e-8&&(ei.set(1,0,0).addScaledVector(De,-De.x),ei.lengthSq()<1e-8&&ei.set(0,0,1).addScaledVector(De,-De.z)),ei.normalize(),ni.crossVectors(ei,De),Va.makeBasis(ei,De,ni),s.setFromRotationMatrix(Va)}function Kt(s,t,e){return s<t?t:s>e?e:s}function an(s,t,e){const n=Kt((e-s)/(t-s),0,1);return n*n*(3-2*n)}function xi(s,t,e){return s+(t-s)*e}function re(s,t=0){return typeof s=="number"&&Number.isFinite(s)?s:t}function vv(){return{paint:new Ce({vertexColors:!0,flatShading:!0,roughness:.46,metalness:.08}),metal:new Ce({vertexColors:!0,flatShading:!0,roughness:.34,metalness:.38}),matte:new Ce({vertexColors:!0,flatShading:!0,roughness:.86,metalness:0}),shadowOnly:new Hn({colorWrite:!1,depthWrite:!1})}}class Zn{constructor(){R(this,"paint",new un);R(this,"metal",new un);R(this,"matte",new un)}attach(t,e,n){const i=[],r=[[this.paint,e.paint],[this.metal,e.metal],[this.matte,e.matte]];for(const[a,o]of r){if(a.empty)continue;const l=a.build();n.push(l);const c=new Yt(l,o);c.castShadow=!0,c.receiveShadow=!0,t.add(c),i.push(c)}return i}get triangles(){return this.paint.triangles+this.metal.triangles+this.matte.triangles}}const de="#1c1f23",Un="#131517",bv="#18191c",Nn="#aeb5be",Ol="#d3d7dd",Rh="#33363c";function pa(s){return Kt(Math.round(Number.isFinite(s)?s:1),1,3)}function xv(s,t,e){const n=Math.sin(s*127.1+t*311.7+e*74.7)*43758.5453;return n-Math.floor(n)}class yv{constructor(t){R(this,"primary");R(this,"accent");R(this,"deep");R(this,"white",new At("#f4f3ee"));R(this,"decal");R(this,"pattern");this.primary=new At(t.primaryColor),this.accent=new At(t.accentColor),this.deep=this.primary.clone().multiplyScalar(.32).lerp(new At("#14181d"),.45),this.pattern=t.pattern;const e={h:0,s:0,l:0},n={h:0,s:0,l:0};this.accent.getHSL(e),this.primary.getHSL(n),this.decal=this.pattern==="racing"?this.white.clone():this.accent.clone(),this.pattern!=="racing"&&Math.abs(e.l-n.l)<.12&&Math.abs(e.h-n.h)<.06&&(this.decal=n.l>.5?new At("#1c1f23"):this.white.clone())}tubeColor(t,e,n){const{primary:i,accent:r,deep:a,white:o,pattern:l}=this;if(l==="solid")return i;const c=e.clone().sub(t),d=Math.max(1e-6,c.length());c.multiplyScalar(1/d);let f;return l==="stripes"?f=(h,u,m)=>{const v=(m*.8+u*.6)/.105;return v-Math.floor(v)<.36?r:i}:l==="racing"?f=(h,u,m)=>{if(!n)return i;const v=((h-t.x)*c.x+(u-t.y)*c.y+(m-t.z)*c.z)/d;return v>.3&&v<.72?r:v>.235&&v<=.3||v>=.72&&v<.785?o:i}:l==="splatter"?f=(h,u,m)=>{const v=xv(Math.round(h*90),Math.round(u*61),Math.round(m*61));return v<.2?r:v>.95?o:i}:f=(h,u,m)=>{const v=Math.sin(m*19+1.3)*Math.cos(u*23+.7)+.55*Math.sin(m*43+u*31+h*60+2.1);return v>.42?r:v<-.48?a:i},f}segsFor(t,e){return this.pattern==="solid"?1:Math.max(1,Math.round(t.distanceTo(e)/.036))}tube(t,e,n,i,r,a,o=!1,l=1){t.tube(e,n,i,r,a,this.tubeColor(e,n,o),{segs:this.segsFor(e,n),flatX:l})}}function Ph(s,t,e){const n=new Zn,i=s.radius,r=.007+s.tireLevel*.003,a=.017+s.tireLevel*.003,o=i-r,l=mt();n.matte.revolve([[o,-.013],[o,.013],[o-.017,.029],[o-.043,.027],[o-.055,.015],[o-.055,-.015],[o-.043,-.027],[o-.017,-.029]],24,bv,l);const c=24,d="#111214";for(let b=0;b<c;b++){const x=b/c*Math.PI*2,y=Math.cos(x),C=Math.sin(x),w=i-r*.5-.0015;n.matte.box(0,y*w,C*w,a*1.5,r+.004,.02,d,x,0,0);const S=b%2===0?1:-1,A=x+Math.PI/c,_=i-r-.0085;n.matte.box(S*.0235,Math.cos(A)*_,Math.sin(A)*_,a*.8,r+.006,.024,d,A,0,0)}const f=o-.047,h=f-.024;n.metal.revolve([[f,-.0165],[f,.0165],[h,.011],[h,-.011]],24,s.rimColor,l);const u=s.rear?.062:.05;n.metal.cylX(0,0,0,.017,u*2,6,de),n.metal.cylX(.03,0,0,.028,.006,8,de),n.metal.cylX(-.03,0,0,.028,.006,8,de);const m=16;for(let b=0;b<m;b++){const x=b%2===0?1:-1,y=b/m*Math.PI*2,C=y+x*.42;n.metal.tube(mt(x*.03,Math.cos(C)*.026,Math.sin(C)*.026),mt(x*.004,Math.cos(y)*(h+.003),Math.sin(y)*(h+.003)),.0028,.0028,3,Nn,{caps:!1})}const v=.082+s.brakeLevel*.01,p=u-.002;n.metal.revolve([[v,-.0012],[v,.0012],[v-.02,.0012],[v-.02,-.0012]],14,Ol,mt(p,0,0));for(let b=0;b<5;b++){const x=b/5*Math.PI*2,y=(v-.02+.022)/2;n.metal.box(p,Math.cos(x)*y,Math.sin(x)*y,.0024,v-.04,.011,Nn,x+.25,0,0)}s.rear&&(n.metal.cylX(-.043,0,0,.094,.004,12,Nn),n.metal.revolve([[.078,0],[.03,-.024],[.014,-.024],[.014,0]],12,"#8d949d",mt(-.046,0,0)));const g=new ve;return n.attach(g,t,e),{group:g,tris:n.triangles}}function _v(s,t,e,n){const i=[];let r=0;const a=new yv(e),o=a.accent,l=pa(t==null?void 0:t.fork),c=pa(t==null?void 0:t.shock),d=pa(t==null?void 0:t.tires),f=pa(t==null?void 0:t.brakes),h=Kt(s.wheelRadius,.25,.42),u=Kt(s.wheelbase,.9,1.5)/2,m=!!s.fullSuspension,v=!!s.dualCrown,p=Kt(s.forkTravel||.12,.06,.24),g=m?Kt(s.shockTravel||.12,.05,.24)*.62:0,b=Ni.degToRad(v?63.5:m?65:66.5),x=Math.PI/2-b,y=mt(0,Math.sin(b),-Math.cos(b)),C=mt(0,Math.cos(b),Math.sin(b)),w=.046,S=h+p+.052,A=mt(0,h,u),_=mt(0,h,-u),M=A.clone().addScaledVector(C,-w).addScaledVector(y,S),T=v?.1:.112,F=M.clone().addScaledVector(y,.01),B=M.clone().addScaledVector(y,T),V=m?.028:.046,O=m?.442:.428,z=mt(0,h-V,-u+Math.sqrt(O*O-V*V)),H=Ni.degToRad(m?75:73),N=mt(0,Math.sin(H),-Math.cos(H)),Q=m?.4:.41,X=z.clone().addScaledVector(N,Q),et=z.clone().addScaledVector(N,Q*.83),lt=B.clone().addScaledVector(y,-.03).addScaledVector(C,-.012),vt=F.clone().addScaledVector(y,.03).addScaledVector(C,-.014),I=z.clone().add(mt(0,.03,.036)),q=new ve,tt=new Zn;a.tube(tt.paint,F,B,.032,.031,8,!1),tt.metal.tube(F.clone().addScaledVector(y,-.01),F,.034,.034,8,de),tt.metal.tube(B,B.clone().addScaledVector(y,.008),.033,.03,8,de);{const Nt=F.clone().lerp(B,.5).addScaledVector(C,.0315);tt.paint.box(Nt.x,Nt.y,Nt.z,.03,.05,.006,a.decal,-x,0,0)}a.tube(tt.paint,I,vt,.035,.033,8,!0,.86),a.tube(tt.paint,et,lt,.022,.027,8,!0,.92),a.tube(tt.paint,z,X,.023,.021,8,!1);{const Nt=et.clone().lerp(lt,.2);a.tube(tt.paint,Nt,X.clone().addScaledVector(N,-.022),.015,.015,6,!1)}a.tube(tt.paint,vt.clone().lerp(I,.2).add(mt(0,.03,-.012)),lt.clone().lerp(et,.14).add(mt(0,-.012,0)),.013,.013,4,!1),tt.paint.cylX(z.x,z.y,z.z,.037,.09,8,a.primary);{const Nt=vt.clone().sub(I).normalize(),me=Math.atan2(Nt.y,Nt.z),oe=I.clone().addScaledVector(Nt,.13).add(mt(0,-Math.cos(me)*.03,Math.sin(me)*.03));tt.matte.box(oe.x,oe.y,oe.z,.05,.016,.2,Un,-me,0,0);for(let le=0;le<5;le++){const Re=.4+le*.062,Fe=I.clone().lerp(vt,Re),nn=le===2?.02:.034;for(const $e of[-1,1])tt.paint.box($e*.0305,Fe.y,Fe.z,.003,.024,nn,a.decal,-me,0,0)}}tt.metal.tube(X.clone().addScaledVector(N,-.012),X.clone().addScaledVector(N,.008),.0255,.0255,8,o),tt.metal.tube(X,X.clone().addScaledVector(N,.052),.0155,.0155,6,Un);const k=X.clone().addScaledVector(N,.062);tt.metal.box(k.x,k.y,k.z,.03,.02,.05,de);const W=k.clone().add(mt(0,.012,-.012));{const oe=[[-.128,.05,.004,.022],[-.09,.07,-.006,.026],[-.02,.064,-.008,.022],[.06,.03,-.004,.018],[.13,.02,0,.014]].map(([le,Re,Fe,nn])=>Cn(le,Re,Fe,nn,.28).map($e=>$e.applyAxisAngle(mt(1,0,0),.05).add(W)));tt.matte.loft(oe,"#1d1e22",!0,!0);for(const le of[-1,1])tt.metal.tube(W.clone().add(mt(le*.022,-.004,-.07)),W.clone().add(mt(le*.018,-.006,.07)),.0035,.0035,3,Nn)}const it=W.clone().add(mt(0,.024,0)),ft=m?z.clone().add(mt(0,.1,-.022)):z.clone(),Mt=new ve;Mt.position.copy(ft);const J=new Zn,Y=_.clone().sub(ft),L=mt(0,.2,-.066),yt=mt(0,.205,-.02);if(m){for(const Nt of[-1,1]){const me=mt(Nt*.05,0,0),oe=mt(Nt*.068,Y.y*.42,Y.z*.42),le=mt(Nt*.078,Y.y,Y.z),Re=mt(Nt*.047,L.y,L.z);a.tube(J.paint,me,oe,.0175,.016,6,!1),a.tube(J.paint,oe,le,.016,.013,6,!1),a.tube(J.paint,le,Re,.012,.0135,6,!1),a.tube(J.paint,Re,me,.014,.016,6,!1),J.paint.tube(Re,mt(Nt*.024,yt.y,yt.z),.011,.01,4,a.primary),J.paint.box(le.x,le.y,le.z,.012,.046,.05,a.primary)}J.metal.cylX(0,0,0,.0155,.128,6,o),J.metal.cylX(yt.x,yt.y,yt.z,.009,.066,6,de),J.metal.cylX(0,L.y,L.z,.008,.108,6,de)}else{const Nt=et.clone().sub(ft).add(mt(0,.012,-.004));for(const oe of[-1,1]){const le=mt(oe*.04,.002,-.03),Re=mt(oe*.064,Y.y*.4,Y.z*.4),Fe=mt(oe*.074,Y.y,Y.z);a.tube(J.paint,le,Re,.016,.015,6,!1),a.tube(J.paint,Re,Fe,.015,.012,6,!1),a.tube(J.paint,Fe,mt(oe*.03,Nt.y,Nt.z),.0105,.012,6,!1),J.paint.box(Fe.x,Fe.y,Fe.z,.012,.046,.05,a.primary)}J.paint.cylX(0,Y.y*.3+.004,Y.z*.3-.02,.011,.1,5,a.primary);const me=mt(0,Nt.y,Nt.z).lerp(mt(0,Y.y,Y.z),.24);J.paint.cylX(me.x,me.y,me.z,.009,.075,5,a.primary)}J.metal.cylX(Y.x,Y.y,Y.z,.0085,.172,6,de),J.metal.box(.058,Y.y+.062,Y.z+.058,.024,.05,.036,f>=3?o:de,-.6,0,0),J.metal.box(-.09,Y.y-.046,Y.z+.004,.02,.05,.05,de,.3,0,0);const ct=mt(-.066,Y.y-.086,Y.z+.018),xt=mt(-.066,Y.y-.168,Y.z+.05);J.metal.tube(mt(-.079,ct.y,ct.z),mt(-.079,xt.y,xt.z),.012,.012,4,de,{flatX:.3}),J.metal.cylX(ct.x,ct.y,ct.z,.02,.008,8,o),J.metal.cylX(xt.x,xt.y,xt.z,.022,.008,8,o),J.metal.tube(mt(-.066,xt.y-.018,xt.z-.012),mt(-.066,ct.y,ct.z-.02),.005,.005,4,Rh,{flatX:.6}),J.attach(Mt,n,i),r+=J.triangles;const wt=Ph({radius:h,rimColor:e.rimColor,rear:!0,tireLevel:d,brakeLevel:f},n,i),Vt=wt.group;r+=wt.tris,Vt.position.copy(Y),Mt.add(Vt),q.add(Mt);let Et=null,U=null,E=null;const Z=ft.clone().add(yt),ht=mt();let pt=.22,nt=.12,Ft=.1;if(m){const Nt=vt.clone().sub(I).normalize(),me=mt(0,Nt.z,-Nt.y);let oe=1e9;for(let $e=.12;$e<=.8;$e+=.01){const P=I.clone().lerp(vt,$e).addScaledVector(me,.052),$=Math.abs(P.distanceTo(Z)-.225);$<oe&&P.z>Z.z+.08&&(oe=$,ht.copy(P))}oe>1e8&&ht.copy(I.clone().lerp(vt,.4).addScaledVector(me,.052)),pt=ht.distanceTo(Z),nt=pt*.52;for(const $e of[-1,1]){const P=ht.clone().addScaledVector(me,-.03);tt.paint.box($e*.02,(P.y+ht.y)/2,(P.z+ht.z)/2,.007,.05,.034,a.primary,Math.atan2(Nt.y,Nt.z)*-1,0,0)}tt.metal.cylX(ht.x,ht.y,ht.z,.008,.056,6,de),Et=new ve;const le=new Zn,Re=c===3?.016:.024;le.metal.tube(mt(0,.012,0),mt(0,nt,0),Re,Re,8,c===1?"#2b2e34":Un),le.metal.tube(mt(0,nt-.012,0),mt(0,nt,0),Re+.004,Re+.004,8,c===1?Nn:o),le.metal.cylX(0,0,0,.013,.03,6,de),c>=2&&(le.metal.tube(mt(0,0,-.036),mt(0,nt*.82,-.036),.014,.014,6,Un),le.metal.tube(mt(0,nt*.82,-.036),mt(0,nt*.82+.01,-.036),.012,.012,6,o),le.metal.box(0,.012,-.02,.024,.02,.03,Un)),c===3&&le.metal.tube(mt(0,nt*.3,0),mt(0,nt*.3+.008,0),.03,.03,8,de),le.attach(Et,n,i),r+=le.triangles,q.add(Et),U=new ve;const Fe=new Zn,nn=c===1?Ol:c===2?"#c79a3a":Ol;if(Fe.metal.tube(mt(0,.008,0),mt(0,pt*.62,0),c===3?.007:.011,c===3?.007:.011,6,nn),Fe.metal.cylX(0,0,0,.012,.03,6,de),c===3&&Fe.metal.tube(mt(0,.014,0),mt(0,.022,0),.03,.03,8,de),Fe.attach(U,n,i),r+=Fe.triangles,q.add(U),c===3){const $e=new un;Ft=pt-nt*.7-.022;const P=6;for(let st=0;st<P;st++){const ot=(st+.5)/P*Ft,j=Ft/P*.3;$e.revolve([[.03,-j],[.03,j],[.021,j],[.021,-j]],7,o,mt(0,ot,0),"y")}const $=$e.build();i.push($),r+=$e.triangles,E=new Yt($,n.metal),E.castShadow=!0,U.add(E),E.position.y=.022}}tt.attach(q,n,i),r+=tt.triangles;const Rt=.165,kt=.138,rt=new ve;rt.position.copy(z);{const Nt=new Zn;Nt.metal.cylX(0,0,0,.012,.165,6,de),Nt.metal.box(-.079,0,Rt/2,.015,.03,Rt+.034,de),Nt.metal.box(.079,0,-Rt/2,.015,.03,Rt+.034,de),Nt.metal.cylX(-.079,0,0,.022,.018,6,de),Nt.metal.cylX(.079,0,0,.022,.018,6,de),Nt.metal.cylX(-.092,0,Rt,.007,.03,5,Nn),Nt.metal.cylX(.092,0,-Rt,.007,.03,5,Nn),Nt.metal.revolve([[.071,-.0025],[.071,.0025],[.055,.0025],[.055,-.0025]],12,Un,mt(-.056,0,0));for(let me=0;me<4;me++){const oe=me/4*Math.PI*2+.4;Nt.metal.box(-.058,Math.cos(oe)*.036,Math.sin(oe)*.036,.005,.05,.014,o,oe,0,0)}Nt.attach(rt,n,i),r+=Nt.triangles}q.add(rt);const K=Nt=>{const me=new ve,oe=new Zn;oe.metal.box(0,0,0,.1,.016,.105,o),oe.metal.box(0,0,0,.104,.008,.04,de);for(const le of[-.04,.04])for(const Re of[-.042,.042])oe.metal.box(le,.0105,Re,.008,.005,.008,Nn);return oe.metal.cylX(-Nt*.052,0,0,.007,.02,5,Nn),oe.attach(me,n,i),r+=oe.triangles,me},dt=K(1),St=K(-1);q.add(dt,St);const bt=new Ee(.007,1,.011);bt.translate(0,.5,0);{const Nt=new Float32Array(bt.getAttribute("position").count*3),me=new At(Rh);for(let oe=0;oe<Nt.length;oe+=3)Nt[oe]=me.r,Nt[oe+1]=me.g,Nt[oe+2]=me.b;bt.setAttribute("color",new Ue(Nt,3))}i.push(bt);const Ct=new Yt(bt,n.metal),Ut=new Yt(bt,n.metal);q.add(Ct,Ut),r+=24;const It=new ve;It.position.copy(M),It.rotation.x=-x;const Wt=new ve;It.add(Wt),q.add(It);const G=v?.078:.066,Tt=v?.0205:.0185,at=l===1?"#aab1ba":l===2?"#22252a":"#b98a2e",ut=new Zn;ut.metal.box(0,-.016,.012,G*2+.056,.036,.058,de);const gt=v?T+.03:-.016;for(const Nt of[-1,1])ut.metal.tube(mt(Nt*G,gt,.014),mt(Nt*G,-(p+.15),.014),Tt,Tt,8,at);const _t=mt();if(v){ut.metal.box(0,T+.018,.012,G*2+.054,.028,.062,de);for(const Nt of[-1,1])ut.metal.tube(mt(Nt*G,T+.03,.014),mt(Nt*G,T+.042,.014),Tt+.003,Tt,8,Nt>0?o:Nn);ut.metal.box(0,T+.044,.026,.06,.03,.066,de),ut.metal.box(0,T+.052,.058,.07,.04,.014,Un),ut.metal.tube(mt(0,T+.03,0),mt(0,T+.038,0),.016,.014,6,o),_t.set(0,T+.052,.044)}else ut.metal.tube(mt(0,T+.006,0),mt(0,T+.024,0),.02,.02,8,Un),ut.metal.box(0,T+.044,0,.042,.042,.046,de),ut.metal.box(0,T+.046,.03,.038,.034,.05,de),ut.metal.box(0,T+.046,.058,.05,.042,.012,Un),ut.metal.tube(mt(0,T+.065,0),mt(0,T+.071,0),.016,.014,6,o),_t.set(0,T+.046,.048);ut.attach(Wt,n,i),r+=ut.triangles;const Ot=new ve;Ot.position.copy(_t),Ot.rotation.x=x,Wt.add(Ot);const qt=new Zn,ne=v?.024:.034,Qt=[],Ve=new ve,qe=new ve;qt.metal.tube(mt(-.046,0,0),mt(.046,0,0),.0165,.0165,7,de);for(const Nt of[-1,1]){const me=mt(Nt*.045,0,0),oe=mt(Nt*.118,ne*.82,-.008),le=mt(Nt*.39,ne+.012,-.046),Re=le.clone().sub(oe).normalize();qt.metal.tube(me,oe,.015,.012,7,de),qt.metal.tube(oe,le.clone().addScaledVector(Re,-.128),.012,.0115,7,de);const Fe=le.clone().addScaledVector(Re,-.132);qt.matte.tube(Fe,le,.0172,.0172,7,"#15161a"),qt.metal.tube(Fe.clone().addScaledVector(Re,-.008),Fe,.0195,.0195,7,o),qt.metal.tube(le,le.clone().addScaledVector(Re,.006),.019,.016,7,de),Qt.push(le.clone().addScaledVector(Re,-.064));const nn=le.clone().addScaledVector(Re,-.172);qt.metal.box(nn.x,nn.y-.002,nn.z+.012,.018,.026,.036,de),qt.metal.tube(nn.clone().add(mt(0,-.006,.026)),nn.clone().add(mt(-Nt*.055,-.004,.03)),.009,.008,5,f>=3?o:Un);const $e=Nt>0?Ve:qe;$e.position.copy(nn).add(mt(0,-.01,.03));const P=new Zn;P.metal.tube(mt(0,0,0),mt(Nt*.03,-.004,.018),.0055,.005,4,Nn),P.metal.tube(mt(Nt*.03,-.004,.018),mt(Nt*.105,-.012,.016),.005,.0042,4,Nn),P.attach($e,n,i),r+=P.triangles,Ot.add($e),qt.metal.box(nn.x-Nt*.03,nn.y-.022,nn.z+.004,.03,.014,.03,Un)}qt.attach(Ot,n,i),r+=qt.triangles;const Ln=new ve;Wt.add(Ln);const en=new Zn,je=-(p+.056),wn=e.forkColor;for(const Nt of[-1,1])en.metal.tube(mt(Nt*G,je,.014),mt(Nt*G,je+.014,.014),.0285,.026,8,Un),en.paint.tube(mt(Nt*G,je,.014),mt(Nt*G,-S+.05,.02),.0272,.0245,8,wn),en.paint.tube(mt(Nt*G,-S+.05,.02),mt(Nt*G,-S-.022,w-.002),.0245,.019,8,wn),en.paint.box(Nt*G,-S,w,.03,.044,.046,wn),en.paint.tube(mt(Nt*G,je-.045,.034),mt(Nt*.04,je+.03,.058),.014,.013,5,wn),en.paint.box(Nt*(G+.0262),je-.11,.016,.003,.085,.022,a.decal);en.paint.box(0,je+.031,.058,.094,.024,.024,wn),en.metal.cylX(0,-S,w,.009,G*2+.04,6,de),en.metal.box(G-.02,-S+.07,w-.062,.024,.052,.036,f>=3?o:de,.7,0,0),en.attach(Ln,n,i),r+=en.triangles;const Vn=Ph({radius:h,rimColor:e.rimColor,rear:!1,tireLevel:d,brakeLevel:f},n,i),bs=Vn.group;r+=Vn.tris,bs.position.set(0,-S,w),Ln.add(bs);const Wi=Nt=>Nt.clone().applyAxisAngle(mt(1,0,0),x).add(_t).applyAxisAngle(mt(1,0,0),-x).add(M),Ur=Wi(Qt[0]),xs=Wi(Qt[1]);return{chassis:q,swingarm:Mt,rearWheel:Vt,frontWheel:bs,crank:rt,pedalL:dt,pedalR:St,steerTilt:It,steerSpin:Wt,forkLower:Ln,leverL:Ve,leverR:qe,shockBody:Et,shockShaft:U,shockCoil:E,chainTop:Ct,chainBottom:Ut,geos:i,triangles:r,bb:z,rearAxle:_,frontAxle:A,crown:M,steerAxis:y,headAngle:b,swingPivot:ft,swingArmLen:Math.abs(Y.z),travelFront:p,travelRear:g,crankLen:Rt,pedalX:kt,gripL:xs,gripR:Ur,saddleTop:it,saddleRearZ:W.z-.13,saddleNoseZ:W.z+.13,shockFrameEye:ht,shockArmEye:Z,shockRestLen:pt,shockBodyLen:nt,coilRestLen:Ft,chainRingTop:z.clone().add(mt(-.056,.069,0)),chainRingBottom:z.clone().add(mt(-.056,-.069,0)),chainCogTop:_.clone().add(mt(-.058,.06,0)),chainPulley:ft.clone().add(mt(-.066,xt.y-.02,xt.z)),comHeight:h+.45}}const jt={thigh:.44,shin:.43,upperArm:.3,forearm:.26,torso:.5,hipHalf:.095,shoulderHalf:.19,neck:.08,headUp:.1,ankleHeight:.086,wristUp:.03},Dt={pelvis:0,chest:1,neckBase:2,headBase:3,head:4,shL:5,elL:6,wrL:7,shR:8,elR:9,wrR:10,hipL:11,knL:12,anL:13,hipR:14,knR:15,anR:16},Gs=17,fe={pelvis:0,chest:1,head:2,handL:3,handR:4,footL:5,footR:6},ma=7;class ga{constructor(){R(this,"j",[]);R(this,"q",[]);R(this,"eye",new D);R(this,"cam",new D);for(let t=0;t<Gs;t++)this.j.push(new D);for(let t=0;t<ma;t++)this.q.push(new Le)}copy(t){for(let e=0;e<Gs;e++)this.j[e].copy(t.j[e]);for(let e=0;e<ma;e++)this.q[e].copy(t.q[e]);return this.eye.copy(t.eye),this.cam.copy(t.cam),this}transform(t,e){for(let n=0;n<Gs;n++)this.j[n].applyMatrix4(t);for(let n=0;n<ma;n++)this.q[n].premultiply(e);return this.eye.applyMatrix4(t),this.cam.applyMatrix4(t),this}blend(t,e,n){for(let i=0;i<Gs;i++)this.j[i].lerpVectors(t.j[i],e.j[i],n);for(let i=0;i<ma;i++)this.q[i].slerpQuaternions(t.q[i],e.q[i],n);return this.eye.lerpVectors(t.eye,e.eye,n),this.cam.lerpVectors(t.cam,e.cam,n),this}}function Mv(){return{bb:mt(),pedalL:mt(),pedalR:mt(),footPitchL:0,footPitchR:0,gripL:mt(),gripR:mt(),restGripL:mt(),restGripR:mt(),barRight:mt(-1,0,0),barFwd:mt(0,0,1),barUp:mt(0,1,0),saddleTop:mt(),saddleRearZ:0,saddleNoseZ:0,rearTyreTopY:0,rearAxleZ:0,crouch:0,shift:0,lean:0,pedal:0,crankAngle:0,handsOff:0,armsOut:0,airExtend:0,airTuck:0,heave:0,pitchComp:0,rollComp:0,yawComp:0,steer:0,spinLead:0,flipTuck:0,flipLook:0,style:0,pop:0,tilt:new Le}}const ee={helmet:"#0c5c63",helmetDark:"#083f45",lens:"#ff7a1c",lensFrame:"#1a1c20",jersey:"#d9a514",jerseyShade:"#bf8d0c",band:"#2a2c31",shorts:"#34373d",shortsDark:"#26282d",pad:"#1b1c20",skin:"#d39a6e",glove:"#3a3d43",gloveDark:"#1d1e22",sock:"#e6e2d6",shoe:"#b58d5c",sole:"#8a5a2b",pack:"#2f4858",strap:"#1f2125"},we=new D,Ji=new D,pn=new D,Mn=new D,Fi=new D,hn=new D,Fs=new D,va=new D,zo=new D,$n=new Le,ba=new Le,xa=new Le,ya=new tn,Sv=new D(1,0,0),_a=new D(0,1,0),Lh=new D(0,0,1),wv=new D,Tv=new D,Av=new D,Ev=new D,Cv=new D,Rv=new D,Pv=new D;function kh(s,t,e,n,i,r){Mn.subVectors(t,s);let a=Mn.length();a<1e-5?(Mn.set(0,-1,0),a=1e-5):Mn.multiplyScalar(1/a);const o=Kt(a,Math.abs(e-n)+1e-4,e+n-1e-4),l=(e*e-n*n+o*o)/(2*o),c=Math.sqrt(Math.max(0,e*e-l*l));Fi.copy(i).addScaledVector(Mn,-i.dot(Mn)),Fi.lengthSq()<1e-8&&(Fi.set(0,0,1).addScaledVector(Mn,-Mn.z),Fi.lengthSq()<1e-8&&Fi.set(1,0,0)),Fi.normalize(),r.copy(s).addScaledVector(Mn,l).addScaledVector(Fi,c)}class Lv{constructor(t,e){R(this,"group",new ve);R(this,"triangles",0);R(this,"geos",[]);R(this,"mats");R(this,"pelvis");R(this,"torso");R(this,"neck");R(this,"head",new ve);R(this,"headMeshes",[]);R(this,"upperArm",[]);R(this,"firstPerson",!1);R(this,"fpStyle",0);R(this,"forearm",[]);R(this,"hand",[]);R(this,"finger",[]);R(this,"thigh",[]);R(this,"shin",[]);R(this,"foot",[]);R(this,"fpHidden",[]);this.mats=t,this.group.matrixAutoUpdate=!0,this.build(e)}dispose(){for(const t of this.geos)t.dispose();this.geos.length=0,this.group.clear()}mesh(t,e,n=this.group){const i=t.build();this.geos.push(i),this.triangles+=t.triangles;const r=new Yt(i,e);return r.castShadow=!0,r.receiveShadow=!0,r.frustumCulled=!1,n.add(r),r}build(t){const e=this.mats.matte,n=new At(t||"#f97316");{const i=new un;i.loft([Se(-.115,.115,.08,8,-.005),Se(-.05,.16,.105,8,-.005),Se(.04,.158,.105,8,0),Se(.1,.146,.098,8,.004)],[ee.shorts,ee.shorts,ee.shortsDark],!0,!0),i.box(0,.075,-.118,.2,.085,.06,ee.pack,.12,0,0),i.box(0,.08,-.152,.11,.045,.012,n,.12,0,0),i.loft([Se(.06,.153,.105,8,.002),Se(.092,.151,.103,8,.004)],ee.strap,!1,!1),this.pelvis=this.mesh(i,e)}{const i=new un,r=ee.jersey;i.loft([Se(.055,.152,.104,8,0),Se(.19,.15,.1,8,.004),Se(.3,.168,.112,8,.01),Se(.375,.178,.118,8,.012),Se(.455,.186,.106,8,.006),Se(.515,.12,.078,8,-.004),Se(.545,.062,.06,8,-.002)],[ee.jerseyShade,r,ee.band,r,r,ee.jerseyShade],!0,!0),this.torso=this.mesh(i,e),this.fpHidden.push(this.torso)}{const i=new un;i.tube(mt(0,-.02,0),mt(0,jt.neck+.04,0),.05,.046,6,ee.skin),this.neck={mesh:this.mesh(i,e),rest:1},this.fpHidden.push(this.neck.mesh)}{const i=new un;i.loft([Se(-.118,.04,.045,8,.022),Se(-.075,.07,.078,8,.008),Se(-.015,.084,.094,8,.002),Se(.045,.086,.096,8,0)],ee.skin,!0,!0),i.box(0,-.03,.098,.022,.034,.024,ee.skin,-.25,0,0);const r=[Se(-.012,.116,.134,10,-.012,.05,-.055),Se(.052,.118,.137,10,-.012,.02,-.01),Se(.108,.098,.115,10,-.014,.004,0),Se(.142,.052,.066,10,-.014,0,0)];i.loft(r,[ee.helmetDark,ee.helmet,ee.helmet],!1,!0),i.loft([Se(-.012,.116,.134,10,-.012,.05,-.055),Se(-.012,.08,.092,10,-.004,.05,-.055)],ee.helmetDark,!1,!1),i.box(0,.143,-.012,.03,.008,.12,n),i.box(0,.119,.078,.03,.008,.08,n,.6,0,0),i.box(0,.108,-.106,.03,.008,.1,n,-.72,0,0);for(const c of[-1,1])i.box(c*.052,.128,0,.022,.014,.075,ee.helmetDark,0,0,-c*.42);i.loft([Cn(.108,.078,.058,.07,.2),Cn(.16,.07,.05,.059,.2),Cn(.196,.05,.044,.05,.2)],ee.helmet,!0,!0);for(const c of[-1,1])i.box(c*.082,-.058,.012,.006,.105,.014,ee.strap,-.22,0,c*.2);i.box(0,.008,.094,.168,.012,.022,ee.lensFrame);for(const c of[-1,1])i.box(c*.086,0,.05,.006,.018,.09,ee.lensFrame);const a=this.mesh(i,e,this.head),o=new un;o.box(0,-.016,.101,.156,.044,.014,ee.lens);for(const c of[-1,1])o.box(c*.081,-.016,.086,.014,.04,.03,ee.lens,0,c*.5,0);const l=this.mesh(o,this.mats.metal,this.head);this.headMeshes.push(a,l),this.fpHidden.push(a,l),this.group.add(this.head)}for(let i=0;i<2;i++){const r=new un;r.blob(0,0,0,.066,ee.jersey,1,1,1,0),r.tube(mt(0,0,0),mt(0,jt.upperArm,0),.054,.043,6,ee.jersey,{caps:!1}),r.blob(0,jt.upperArm,0,.046,ee.jerseyShade,1,1,1,0),this.upperArm.push({mesh:this.mesh(r,e),rest:jt.upperArm});const a=new un;a.tube(mt(0,0,0),mt(0,jt.forearm-.055,0),.043,.033,6,ee.jersey,{caps:!1}),a.tube(mt(0,jt.forearm-.055,0),mt(0,jt.forearm+.004,0),.036,.033,6,ee.gloveDark),this.forearm.push({mesh:this.mesh(a,e),rest:jt.forearm});const o=i===0?1:-1,l=new un;l.box(0,.04,.004,.09,.08,.034,ee.glove,.1,0,0),l.box(0,.088,-.022,.09,.04,.056,ee.glove,.3,0,0),l.box(0,.07,-.052,.086,.05,.022,ee.gloveDark,0,0,0),l.box(o*.05,.05,-.03,.022,.06,.026,ee.gloveDark,.5,0,0),l.box(0,.06,.023,.05,.03,.006,n,.1,0,0);const c=this.mesh(l,e);this.hand.push(c);const d=new un;d.box(0,.036,0,.02,.072,.018,ee.gloveDark);const f=this.mesh(d,e,c);f.position.set(o*.03,.092,-.004),this.finger.push(f)}for(let i=0;i<2;i++){const r=new un;r.blob(0,0,0,.092,ee.shorts,1,1,1,0),r.tube(mt(0,0,0),mt(0,.33,0),.09,.07,6,ee.shorts,{caps:!1}),r.tube(mt(0,.3,0),mt(0,.345,0),.074,.073,6,ee.shortsDark,{caps:!0}),r.tube(mt(0,.33,0),mt(0,jt.thigh,0),.056,.052,6,ee.skin,{caps:!1}),this.thigh.push({mesh:this.mesh(r,e),rest:jt.thigh});const a=new un;a.blob(0,0,0,.056,ee.skin,1,1,1,0),a.loft([Se(-.06,.05,.03,6,.04),Se(-.01,.062,.036,6,.045),Se(.07,.058,.032,6,.036),Se(.14,.046,.024,6,.03)],ee.pad,!0,!0),a.tube(mt(0,0,0),mt(0,.13,-.006),.052,.058,6,ee.skin,{caps:!1}),a.tube(mt(0,.13,-.006),mt(0,.33,0),.058,.04,6,ee.skin,{caps:!1}),a.tube(mt(0,.32,0),mt(0,jt.shin+.01,0),.043,.041,6,ee.sock),this.shin.push({mesh:this.mesh(a,e),rest:jt.shin});const o=new un,l=-.086;o.loft([Cn(-.08,.04,l,l+.02,.25),Cn(0,.05,l,l+.02,.2),Cn(.12,.053,l,l+.02,.2),Cn(.2,.036,l,l+.018,.3)],ee.sole,!0,!0),o.loft([Cn(-.076,.036,l+.02,l+.078,.3),Cn(-.02,.044,l+.02,l+.1,.3),Cn(.04,.047,l+.02,l+.086,.3),Cn(.12,.049,l+.02,l+.056,.3),Cn(.19,.034,l+.018,l+.04,.3)],ee.shoe,!0,!0),o.box(0,l+.072,.055,.05,.012,.07,ee.sock,.42,0,0),this.foot.push(this.mesh(o,e))}}setFirstPerson(t){if(this.firstPerson=t,!t)for(const e of this.upperArm)e.mesh.material=this.mats.matte;for(const e of this.fpHidden){const n=e===this.headMeshes[1];e.material=t?this.mats.shadowOnly:n?this.mats.metal:this.mats.matte}}solveRide(t,e){const n=e.j,i=e.q,r=Kt(t.crouch,0,1),a=Kt(t.shift,-1,1),o=Math.max(0,-a),l=Math.max(0,a),c=Kt(t.lean,-1,1),d=Kt(t.pedal,0,1),f=Kt(t.handsOff,0,1),h=Kt(t.armsOut,0,1),u=h*h*(3-2*h),m=Kt(t.spinLead,-1,1),v=Math.abs(m),p=Kt(t.flipTuck,0,1),g=Kt(t.style,-1,1),b=Math.abs(g),x=Kt(t.pop,0,1),y=this.firstPerson?1:0,C=1-.65*y*Math.min(1,b*2.5);this.fpStyle=b;for(let k=0;k<2;k++){const W=k===0?1:-1,it=k===0?t.pedalL:t.pedalR,ft=k===0?t.footPitchL:t.footPitchR,Mt=i[k===0?fe.footL:fe.footR];ya.set(ft,W*(.1+.05*Math.abs(c)),0,"YXZ"),Mt.setFromEuler(ya),we.set(W*.004,.009+jt.ankleHeight,-.085).applyQuaternion(Mt),n[k===0?Dt.anL:Dt.anR].copy(it).add(we)}for(let k=0;k<2;k++){const W=k===0?1:-1,it=k===0?t.gripL:t.gripR,ft=k===0?t.restGripL:t.restGripR,Mt=i[k===0?fe.handL:fe.handR],J=n[k===0?Dt.wrL:Dt.wrR],Y=.3+.25*r-.2*o;Fs.copy(t.barRight),va.copy(t.barFwd).multiplyScalar(Math.cos(Y)).addScaledVector(t.barUp,-Math.sin(Y)),Ii(Mt,va,Fs),we.set(0,-.068,jt.wristUp).applyQuaternion(Mt),J.copy(it).add(we),f>.001&&(Fs.set(-1,0,0),va.set(W*-.12,-.5,.86),Ii($n,va,Fs),Ji.copy(ft).add(pn.set(W*.03,.13,-.15)),we.set(0,-.068,jt.wristUp).applyQuaternion($n),Ji.add(we),J.lerp(Ji,f),Mt.slerp($n,f))}const w=Math.sin(t.crankAngle)*.014*d,S=n[Dt.pelvis];S.set(c*.05+w+g*.085+m*.03,t.bb.y+.75-.2*r-.15*o+.02*l+.035*d+.05*t.airExtend-.08*t.airTuck+t.heave+.07*x-.07*v-.11*p-.03*b-.1*u,t.bb.z-.185-.03*r-.27*o+.17*l+.045*d-.04*f+Math.min(0,t.pitchComp)*.4-.05*u-.04*p);{const k=an(t.saddleRearZ-.1,t.saddleRearZ+.02,S.z),W=xi(t.rearTyreTopY+.165,t.saddleTop.y+.115,k);S.y<W&&(S.y=W)}let A=.7+.3*r-.2*o+.24*l+.04*d+t.pitchComp-.1*f-.12*t.airExtend;A+=.12*v+.24*p-.1*x,A=xi(Kt(A,.05,1.35),.14,u*.92);const _=-c*.15+t.rollComp+Math.cos(t.crankAngle)*.03*d-m*.1,M=t.yawComp*C+t.steer*.18+c*.16+m*.3-g*.24*C,T=jt.torso-.035*r,F=wv.set(0,Math.cos(A),Math.sin(A)).applyAxisAngle(Lh,_),B=n[Dt.chest];B.copy(S).addScaledVector(F,T);const V=(jt.thigh+jt.shin)*.985,O=(jt.upperArm+jt.forearm)*.985,z=Tv,H=Ev,N=Cv;for(let k=0;k<6;k++){F.subVectors(B,S).normalize(),z.set(Math.cos(M),0,-Math.sin(M)),z.addScaledVector(F,-z.dot(F)).normalize(),N.set(0,1,0).lerp(F,.5).normalize(),H.set(Math.cos(M*.35),0,-Math.sin(M*.35)),H.addScaledVector(N,-H.dot(N)).normalize();for(let it=0;it<2;it++){const ft=it===0?1:-1,Mt=n[it===0?Dt.hipL:Dt.hipR];Mt.copy(S).addScaledVector(H,ft*jt.hipHalf).addScaledVector(N,-.02);const J=n[it===0?Dt.anL:Dt.anR];we.subVectors(J,Mt);const Y=we.length();Y>V&&(we.multiplyScalar((Y-V)/Y*.6),S.add(we),B.add(we))}for(let it=0;it<2;it++){const ft=it===0?1:-1,Mt=n[it===0?Dt.shL:Dt.shR];Mt.copy(B).addScaledVector(z,ft*jt.shoulderHalf).addScaledVector(F,-.012);const J=n[it===0?Dt.wrL:Dt.wrR];we.subVectors(J,Mt);const Y=we.length();Y>O&&(we.multiplyScalar((Y-O)/Y*.7*(1-u)),B.add(we),S.addScaledVector(we,.3))}we.subVectors(B,S);const W=we.length();W>1e-5&&B.copy(S).addScaledVector(we,T/W)}F.subVectors(B,S).normalize(),z.set(Math.cos(M),0,-Math.sin(M)),Ii(i[fe.chest],F,z),N.set(0,1,0).lerp(F,.5).normalize(),H.set(Math.cos(M*.35),0,-Math.sin(M*.35)),Ii(i[fe.pelvis],N,H),z.set(1,0,0).applyQuaternion(i[fe.chest]);const Q=Av.set(0,0,1).applyQuaternion(i[fe.chest]);H.set(1,0,0).applyQuaternion(i[fe.pelvis]),N.set(0,1,0).applyQuaternion(i[fe.pelvis]);for(let k=0;k<2;k++){const W=k===0?1:-1,it=c*W<0?Math.abs(c):0,ft=c*W>0?Math.abs(c):0,Mt=n[k===0?Dt.hipL:Dt.hipR];Mt.copy(S).addScaledVector(H,W*jt.hipHalf).addScaledVector(N,-.02);const J=n[k===0?Dt.anL:Dt.anR],Y=m*W>0?v:-.2*v,L=g*W>0?b:-.3*b;hn.set(W*(.16+.3*it+.12*ft+.12*r+.1*f*(1-u)+.5*Y+.36*L-.3*u),.2,1),kh(Mt,J,jt.thigh,jt.shin,hn,n[k===0?Dt.knL:Dt.knR]);const yt=n[k===0?Dt.shL:Dt.shR];yt.copy(B).addScaledVector(z,W*jt.shoulderHalf).addScaledVector(F,-.012);const ct=n[k===0?Dt.wrL:Dt.wrR];if(u>.001){we.copy(z).multiplyScalar(W*.8).addScaledVector(_a,.58).addScaledVector(Q,-.2).normalize(),Ji.copy(yt).addScaledVector(we,(jt.upperArm+jt.forearm)*.955),ct.lerp(Ji,u);const xt=i[k===0?fe.handL:fe.handR];Ii($n,we,pn.copy(_a).multiplyScalar(W).addScaledVector(Q,-.2)),xt.slerp($n,u)}hn.copy(z).multiplyScalar(W*(.8+.3*r+.2*l-.45*ft)).addScaledVector(Q,-.6+.2*l-.2*ft).addScaledVector(_a,-.5+.18*it-.6*ft+.25*l),u>.001&&hn.lerp(pn.set(0,-1,0).addScaledVector(Q,-.5),u),y>0&&b>.001&&($n.copy(t.tilt).invert(),hn.addScaledVector(pn.set(0,-1,0).applyQuaternion($n),1.6*b)),kh(yt,ct,jt.upperArm,jt.forearm,hn,n[k===0?Dt.elL:Dt.elR])}const X=n[Dt.neckBase];X.copy(B).addScaledVector(F,.032).addScaledVector(Q,.006),ya.set(.1-.3*u-Kt(t.flipLook,-1,1)*.6,Kt(t.steer*.55+c*.42+m*.95,-1.05,1.05),-c*.08-m*.1,"YXZ"),$n.setFromEuler(ya),ba.copy(t.tilt).invert();const et=1-2*(t.tilt.x*t.tilt.x+t.tilt.z*t.tilt.z),lt=an(-.35,.35,et)*(1-p*.85);xa.identity().slerp(ba,lt).multiply($n);const vt=i[fe.head];vt.copy(i[fe.chest]).rotateTowards(xa,1.48);const I=Rv.set(0,1,0).applyQuaternion(vt),q=Pv.set(0,0,1).applyQuaternion(vt),tt=n[Dt.headBase];pn.copy(F).multiplyScalar(.5).addScaledVector(I,.5).addScaledVector(Q,.12).normalize(),tt.copy(X).addScaledVector(pn,jt.neck),n[Dt.head].copy(tt).addScaledVector(I,jt.headUp).addScaledVector(q,.018),e.eye.copy(n[Dt.head]).addScaledVector(I,.012).addScaledVector(q,.1),e.cam.copy(B).add(pn.set(0,kv,Dv))}solveCrash(t,e,n,i){const r=i.j,a=i.q,o=n.j[Dt.pelvis],l=.72,c=.125,d=Math.max(c+.2,o.y),f=(c-d+4.9*l*l)/l;let h;if(t<l)h=d+f*t-4.9*t*t;else{const X=t-l;h=c+.07*Math.abs(Math.sin(X*9))*Math.exp(-X*6.5)}const u=1-Math.exp(-2.5*t),m=r[Dt.pelvis];m.set(o.x+e*.72*u,h,o.z+1.85*u);const v=Kt(t/.95,0,1),p=.5*(v*v*(3-2*v))+.5*(1-(1-v)*(1-v)),g=xi(.7,Math.PI*1.5,p),b=e*.4*p,x=Math.sin(t*7.5)*.3*(1-p);$n.setFromAxisAngle(_a,b),ba.setFromAxisAngle(Lh,x),xa.setFromAxisAngle(Sv,g);const y=$n.multiply(ba).multiply(xa).clone(),C=an(.22,.58,t)*(1-an(.62,1.05,t)),w=an(.62,1.05,t),S=Math.max(0,1-C-w),A=(1-p)*.22,_=(X,et,lt)=>{const vt=Uv[X],I=Fv[X],q=Nv[X];return lt.set(vt[0]*S+I[0]*C+q[0]*w+Math.sin(t*13+et)*A,vt[1]*S+I[1]*C+q[1]*w+Math.cos(t*11+et*1.7)*A*.6,vt[2]*S+I[2]*C+q[2]*w+Math.sin(t*9+et*2.3)*A),e<0&&(lt.x=-lt.x),lt.normalize().applyQuaternion(y)},T=e<0?1:0,F=new D(1,0,0).applyQuaternion(y),B=new D(0,0,1).applyQuaternion(y),V=_(0,.3,new D),O=r[Dt.chest];O.copy(m).addScaledVector(V,jt.torso),Ii(a[fe.chest],V,F),Ii(a[fe.pelvis],we.copy(V).lerp(Ji.set(0,1,0).applyQuaternion(y),.5),F);const z=new D(1,0,0).applyQuaternion(a[fe.chest]),H=_(1,1.1,new D);r[Dt.neckBase].copy(O).addScaledVector(V,.032),r[Dt.headBase].copy(r[Dt.neckBase]).addScaledVector(H,jt.neck),r[Dt.head].copy(r[Dt.headBase]).addScaledVector(H,jt.headUp),fa(a[fe.head],H,B);for(let X=0;X<2;X++){const et=X===0?1:-1,lt=X===T?0:1,vt=r[X===0?Dt.shL:Dt.shR],I=r[X===0?Dt.elL:Dt.elR],q=r[X===0?Dt.wrL:Dt.wrR];vt.copy(O).addScaledVector(z,et*jt.shoulderHalf).addScaledVector(V,-.012);const tt=_(2+lt*2,2+X,pn);I.copy(vt).addScaledVector(tt,jt.upperArm);const k=_(3+lt*2,3.1+X,pn);q.copy(I).addScaledVector(k,jt.forearm),fa(a[X===0?fe.handL:fe.handR],k,B);const W=r[X===0?Dt.hipL:Dt.hipR],it=r[X===0?Dt.knL:Dt.knR],ft=r[X===0?Dt.anL:Dt.anR];W.copy(m).addScaledVector(F,et*jt.hipHalf).addScaledVector(V,-.02);const Mt=_(6+lt*2,4.2+X,pn);it.copy(W).addScaledVector(Mt,jt.thigh);const J=_(7+lt*2,5.3+X,pn);ft.copy(it).addScaledVector(J,jt.shin),Mn.copy(J).multiplyScalar(-1),fa(a[X===0?fe.footL:fe.footR],Mn,Fi.copy(B).addScaledVector(Mt,.4))}for(let X=0;X<Gs;X++){const et=Iv[X];r[X].y<et&&(r[X].y=et)}const N=we.set(0,1,0).applyQuaternion(a[fe.head]),Q=Ji.set(0,0,1).applyQuaternion(a[fe.head]);i.eye.copy(r[Dt.head]).addScaledVector(N,.012).addScaledVector(Q,.1),i.cam.copy(i.eye)}applyPose(t,e,n){const i=t.j,r=t.q;this.pelvis.position.copy(i[Dt.pelvis]),this.pelvis.quaternion.copy(r[fe.pelvis]),we.subVectors(i[Dt.chest],i[Dt.pelvis]);const a=we.length();Fs.set(1,0,0).applyQuaternion(r[fe.chest]),Ii(this.torso.quaternion,we,Fs),this.torso.position.copy(i[Dt.pelvis]),this.torso.scale.set(1,a/jt.torso,1),zo.set(0,0,1).applyQuaternion(r[fe.chest]),this.poseSegment(this.neck,i[Dt.neckBase],i[Dt.headBase],zo,jt.neck),this.head.position.copy(i[Dt.head]),this.head.quaternion.copy(r[fe.head]);for(let o=0;o<2;o++){const l=i[o===0?Dt.shL:Dt.shR],c=i[o===0?Dt.elL:Dt.elR],d=i[o===0?Dt.wrL:Dt.wrR];pn.copy(l).add(d).multiplyScalar(.5),hn.subVectors(c,pn),hn.lengthSq()<1e-6&&hn.copy(zo).multiplyScalar(-1),this.poseSegment(this.upperArm[o],l,c,hn,jt.upperArm);const f=this.firstPerson&&this.fpStyle>.12?this.mats.shadowOnly:this.mats.matte;this.upperArm[o].mesh.material!==f&&(this.upperArm[o].mesh.material=f),this.poseSegment(this.forearm[o],c,d,hn,jt.forearm),this.hand[o].position.copy(d),this.hand[o].quaternion.copy(r[o===0?fe.handL:fe.handR]);const h=this.finger[o],u=Kt(e,0,1)*(1-n);h.rotation.x=xi(-1.25,-.28,u)+n*.7,h.scale.set(1,xi(.62,1,Math.max(u,n)),1);const m=i[o===0?Dt.hipL:Dt.hipR],v=i[o===0?Dt.knL:Dt.knR],p=i[o===0?Dt.anL:Dt.anR];pn.copy(m).add(p).multiplyScalar(.5),hn.subVectors(v,pn),hn.lengthSq()<1e-6&&hn.set(0,0,1).applyQuaternion(r[fe.pelvis]),this.poseSegment(this.thigh[o],m,v,hn,jt.thigh),this.poseSegment(this.shin[o],v,p,hn,jt.shin),this.foot[o].position.copy(p),this.foot[o].quaternion.copy(r[o===0?fe.footL:fe.footR])}}poseSegment(t,e,n,i,r){Mn.subVectors(n,e);const a=Mn.length();fa(t.mesh.quaternion,Mn,i),t.mesh.position.copy(e),t.mesh.scale.set(1,Math.max(.05,a/r),1)}}const kv=-.075,Dv=-.05,Iv=(()=>{const s=new Array(Gs).fill(.05);return s[Dt.pelvis]=.115,s[Dt.chest]=.11,s[Dt.neckBase]=.1,s[Dt.headBase]=.11,s[Dt.head]=.135,s[Dt.shL]=s[Dt.shR]=.07,s[Dt.elL]=s[Dt.elR]=.05,s[Dt.wrL]=s[Dt.wrR]=.045,s[Dt.hipL]=s[Dt.hipR]=.1,s[Dt.knL]=s[Dt.knR]=.065,s[Dt.anL]=s[Dt.anR]=.075,s})(),Uv=[[0,1,.14],[0,1,-.2],[.4,.7,.6],[.15,.6,.8],[-.45,.5,.75],[-.1,.35,.95],[.22,-.9,.35],[.1,-.6,-.8],[-.26,-.95,-.1],[-.1,-.75,-.65]],Fv=[[0,.95,.32],[0,.9,.4],[.65,.1,.75],[-.3,.6,.7],[-.7,-.2,.6],[.2,.7,.6],[.26,-.45,.85],[0,-.85,-.5],[-.3,-.7,.65],[0,-.6,-.8]],Nv=[[.04,1,0],[.12,1,.02],[.86,.5,-.1],[.25,.95,-.04],[-.72,-.66,-.09],[-.3,-.95,-.03],[.28,-.95,-.05],[.12,-.99,-.03],[-.3,-.72,.62],[-.05,-.72,-.69]],Fn=new D,zv=new D,Ma=new Le,Dh=new Le,Bv=new Le,Ih=new tn,Ov=new D,Bo=new D(1,0,0),Hv=new D(0,0,1),Ns=new D,Qi=new D,Uh=new D,Fh=new se;function Sa(s,t,e){Qi.subVectors(e,t);const n=Qi.length();return n<1e-6?0:(Qi.multiplyScalar(1/n),Ns.set(1,0,0).addScaledVector(Qi,-Qi.x),Ns.lengthSq()<1e-8&&Ns.set(0,0,1),Ns.normalize(),Uh.crossVectors(Ns,Qi),Fh.makeBasis(Ns,Qi,Uh),s.quaternion.setFromRotationMatrix(Fh),s.position.copy(t),n)}function gi(s){let t=(s+Math.PI)%(Math.PI*2);return t<0&&(t+=Math.PI*2),t-Math.PI}function yn(s,t,e,n){return s+(t-s)*(1-Math.exp(-e*n))}class Yd{constructor(t,e,n){R(this,"root",new ve);R(this,"wheelPivot",new ve);R(this,"bikeBody",new ve);R(this,"mats");R(this,"rig");R(this,"rider");R(this,"spec");R(this,"upgrades");R(this,"livery");R(this,"firstPerson",!1);R(this,"last",null);R(this,"appliesSinceUpdate",0);R(this,"settled",!1);R(this,"coast",1);R(this,"pedal",0);R(this,"handsOff",0);R(this,"air",0);R(this,"heave",0);R(this,"heaveVel",0);R(this,"pivotY",0);R(this,"pivotZ",0);R(this,"crankShown",0);R(this,"prevCrank",0);R(this,"brake",0);R(this,"descent",0);R(this,"brakePose",0);R(this,"flipTuck",0);R(this,"flipRate",0);R(this,"prevPitch",0);R(this,"spinLead",0);R(this,"prevSpin",0);R(this,"landKick",0);R(this,"land",0);R(this,"wasGrounded",!0);R(this,"lastAirVy",0);R(this,"wasCrashed",!1);R(this,"fallDir",1);R(this,"haveRidePose",!1);R(this,"rideInput",Mv());R(this,"poseLocal",new ga);R(this,"poseRide",new ga);R(this,"poseCrash",new ga);R(this,"poseFinal",new ga);R(this,"chassisMatrix",new se);R(this,"chassisQuat",new Le);R(this,"camRest",new D);this.spec=t,this.upgrades=e,this.livery=n,this.mats=vv(),this.root.rotation.order="YXZ",this.wheelPivot.rotation.order="YXZ",this.root.add(this.wheelPivot),this.wheelPivot.add(this.bikeBody),this.rebuild(t,e,n)}rebuild(t,e,n){if(this.spec=t,this.upgrades=e,this.livery=n,this.rig){this.bikeBody.remove(this.rig.chassis);for(const i of this.rig.geos)i.dispose()}this.rider&&(this.root.remove(this.rider.group),this.rider.dispose()),this.rig=_v(t,e,n,this.mats),this.bikeBody.add(this.rig.chassis),this.rider=new Lv(this.mats,n.accentColor),this.root.add(this.rider.group),this.rider.setFirstPerson(this.firstPerson),this.haveRidePose=!1,this.computeRestCam(),this.last?(this.applyState(this.last),this.appliesSinceUpdate=Math.max(0,this.appliesSinceUpdate-1)):(this.applyState(Yv),this.last=null,this.appliesSinceUpdate=0,this.settled=!1)}dispose(){for(const t of this.rig.geos)t.dispose();this.rider.dispose(),this.mats.paint.dispose(),this.mats.metal.dispose(),this.mats.matte.dispose(),this.mats.shadowOnly.dispose()}setFirstPerson(t){this.firstPerson=t,this.rider.setFirstPerson(t)}getHelmetWorldTransform(t,e){this.root.updateMatrixWorld(!0),t.copy(this.poseFinal.cam).applyMatrix4(this.root.matrixWorld),this.root.getWorldQuaternion(e)}getTriangleCount(){return this.rig.triangles+this.rider.triangles}update(t){const e=this.last;if(this.appliesSinceUpdate=0,!e||!(t>0))return;const n=Math.min(t,.1),i=this.targets(e);if(!this.settled){this.snapTo(i),this.settled=!0;return}this.coast=yn(this.coast,i.coast,i.coast>this.coast?5:12,n),this.pedal=yn(this.pedal,i.pedal,6,n),this.handsOff=yn(this.handsOff,i.handsOff,i.handsOff>this.handsOff?20:13,n),this.air=yn(this.air,i.air,9,n),this.brake=yn(this.brake,i.brake,18,n),this.descent=yn(this.descent,i.descent,5,n),this.brakePose=yn(this.brakePose,i.brakePose,i.brakePose>this.brakePose?9:5,n),this.flipTuck=yn(this.flipTuck,i.flipTuck,i.flipTuck>this.flipTuck?9:6,n);const r=!e.grounded&&!e.crashed,a=re(e.pitch),o=Kt(gi(a-this.prevPitch)/n,-12,12);this.prevPitch=a,this.flipRate=yn(this.flipRate,r?o:0,10,n);const l=r?re(e.spinAngle):0,c=Kt(gi(l-this.prevSpin)/n,-12,12);this.prevSpin=l;const d=r?Kt(c/4.5,-1,1):0;this.spinLead=yn(this.spinLead,d,Math.abs(d)>Math.abs(this.spinLead)?11:4.5,n);const f=!!e.grounded;if(f||(this.lastAirVy=re(e.vy)),f&&!this.wasGrounded&&!e.crashed){const g=Kt((-this.lastAirVy-1.2)/6.5,0,1);this.landKick=Math.max(this.landKick,g),this.heaveVel-=g*1.5}this.wasGrounded=f,this.landKick=yn(this.landKick,0,4,n),this.land=yn(this.land,e.crashed?0:this.landKick,24,n),this.pivotY=yn(this.pivotY,i.pivotY,16,n),this.pivotZ=yn(this.pivotZ,i.pivotZ,16,n);const h=Kt(-re(e.suspensionVel)*.042,-.1,.065)*(e.crashed?0:1),u=170,m=17;this.heaveVel+=(u*(h-this.heave)-m*this.heaveVel)*n,this.heave=Kt(this.heave+this.heaveVel*n,-.13,.085);const v=re(e.crankAngle);this.crankShown+=gi(v-this.crankShown)*(1-this.coast)*(1-Math.exp(-10*n));const p=Math.round(this.crankShown/Math.PI)*Math.PI;this.crankShown+=(p-this.crankShown)*this.coast*(1-Math.exp(-7*n))}targets(t){const e=this.spec.wheelbase*.5,n=Kt(re(t.pedalCadence),0,1);let i=t.grounded?0:this.rig.comHeight,r=0;t.grounded&&t.pivotMode==="rear"?(r=-e,i=this.spec.wheelRadius):t.grounded&&t.pivotMode==="front"&&(r=e,i=this.spec.wheelRadius);const a=t.grounded&&!t.crashed,o=!t.grounded&&!t.crashed,l=an(2.5,8,Math.abs(re(t.speed)));return{descent:a?an(.1,.42,-re(t.groundPitch)):0,brakePose:a?Kt(re(t.brakeInput),0,1)*l:0,flipTuck:o?an(.7,1.35,Math.abs(gi(re(t.pitch)))):0,coast:n<.05?1:0,pedal:n,handsOff:Math.max(t.barspinActive?1:0,Kt(re(t.noHandAmount),0,1)),air:t.grounded?0:1,brake:Kt(re(t.brakeInput),0,1),pivotY:i,pivotZ:r}}snapTo(t){this.coast=t.coast,this.pedal=t.pedal,this.handsOff=t.handsOff,this.air=t.air,this.brake=t.brake,this.descent=t.descent,this.brakePose=t.brakePose,this.flipTuck=t.flipTuck,this.flipRate=0,this.landKick=0,this.land=0;const e=this.last&&!this.last.grounded&&!this.last.crashed?re(this.last.spinAngle):0;this.spinLead=Math.sign(e)*Math.abs(Math.sin(e*.5)),this.prevSpin=e,this.prevPitch=this.last?re(this.last.pitch):0,this.pivotY=t.pivotY,this.pivotZ=t.pivotZ,this.heave=0,this.heaveVel=0}applyPhysicsState(t){this.applyState(t)}applyState(t){const e=this.rig;this.last=t,this.appliesSinceUpdate++;const n=this.appliesSinceUpdate>2||!this.settled,i=this.targets(t);n&&this.snapTo(i);const r=re(t.pitch),a=re(t.roll),o=re(t.whipAngle),l=re(t.tabletopAmount),c=re(t.steerAngle),d=re(t.barspinAngle),f=Kt(re(t.frontCompression),0,1),h=Kt(re(t.rearCompression),0,1),u=!!t.crashed,m=u?Math.max(0,re(t.crashTimer)):0;u&&!this.wasCrashed&&(this.fallDir=a>.04?1:a<-.04?-1:c>.02?1:c<-.02?-1:1),!u&&this.wasCrashed&&(this.snapTo(i),this.crankShown=Math.round(re(t.crankAngle)/Math.PI)*Math.PI),this.wasCrashed=u,this.root.position.set(re(t.x),re(t.y),re(t.z)),this.root.rotation.set(0,re(t.yaw)+(u?0:re(t.spinAngle)),0);const v=u||t.grounded?0:Kt(Math.abs(o)/1.57,0,1.05)*this.air;let p=this.pivotY,g=this.pivotZ+.26*v;const b=.34*v*(1-this.flipTuck);Ih.set(-r+b,o,a+l*.95,"YXZ"),this.wheelPivot.quaternion.setFromEuler(Ih);let x=0;const y=u||t.grounded?0:Kt(-l*.42-o*.66,-1.08,1.08)*this.air;let C=c+d+y;if(u){const N=an(0,.34,m),Q=Kt(m/.46,0,1);let X=1.3*Q*Q;m>.46&&(X-=.07*Math.sin((m-.46)*17)*Math.exp(-(m-.46)*7)),Ma.copy(this.wheelPivot.quaternion).slerp(Bv,N),Dh.setFromAxisAngle(Hv,this.fallDir*X),this.wheelPivot.quaternion.copy(Dh).multiply(Ma),p=xi(p,0,N),g=xi(g,0,N),x=.1*Math.sin(Math.min(Math.PI,m*5.5))+.028*N,C=xi(gi(C),this.fallDir*-.62,an(.05,.5,m))}this.wheelPivot.position.set(0,p,g),this.bikeBody.position.set(0,-p+x,-g);const w=e.travelFront*f,S=e.travelRear*h,A=w*Math.sin(e.headAngle);e.forkLower.position.y=w;const _=S>0?Math.asin(Kt(S/e.swingArmLen,-.8,.8)):0;if(e.swingarm.rotation.x=_,e.chassis.position.y=-(A+S)*.5,e.chassis.rotation.x=(A-S)/this.spec.wheelbase,e.shockBody&&e.shockShaft){Fn.copy(e.shockArmEye).sub(e.swingPivot).applyAxisAngle(Bo,_).add(e.swingPivot);const N=Sa(e.shockBody,e.shockFrameEye,Fn);if(Sa(e.shockShaft,Fn,e.shockFrameEye),e.shockCoil){const Q=Math.max(.02,N-e.shockBodyLen*.7-.022);e.shockCoil.scale.y=Q/e.coilRestLen}}Fn.copy(e.chainCogTop).sub(e.swingPivot).applyAxisAngle(Bo,_).add(e.swingPivot),e.chainTop.scale.y=Sa(e.chainTop,e.chainRingTop,Fn),Fn.copy(e.chainPulley).sub(e.swingPivot).applyAxisAngle(Bo,_).add(e.swingPivot),e.chainBottom.scale.y=Sa(e.chainBottom,e.chainRingBottom,Fn),e.steerSpin.rotation.y=C;const M=re(t.wheelSpin);e.frontWheel.rotation.x=M,e.rearWheel.rotation.x=M;const T=u?0:this.brake;e.leverL.rotation.y=T*.26,e.leverR.rotation.y=-T*.26;const F=re(t.crankAngle);if(n){const N=Math.round(F/Math.PI)*Math.PI;this.crankShown=F+(N-F)*this.coast}else{const N=F-this.prevCrank;Math.abs(N)<2&&(this.crankShown+=N*(1-this.coast))}this.prevCrank=F;const B=this.crankShown;e.crank.rotation.x=B;const V=this.rideInput,O=Math.sin(B),z=Math.cos(B);V.pedalR.set(e.bb.x-e.pedalX,e.bb.y-e.crankLen*O,e.bb.z+e.crankLen*z),V.pedalL.set(e.bb.x+e.pedalX,e.bb.y+e.crankLen*O,e.bb.z-e.crankLen*z);const H=this.pedal;if(V.footPitchR=.03-.12*z+.1*O*H,V.footPitchL=.03+.12*z-.1*O*H,e.pedalR.position.copy(V.pedalR),e.pedalL.position.copy(V.pedalL),e.pedalR.rotation.x=u?.4:V.footPitchR,e.pedalL.rotation.x=u?-.3:V.footPitchL,this.wheelPivot.updateMatrix(),this.bikeBody.updateMatrix(),e.chassis.updateMatrix(),this.chassisMatrix.multiplyMatrices(this.wheelPivot.matrix,this.bikeBody.matrix).multiply(e.chassis.matrix),this.chassisMatrix.decompose(zv,this.chassisQuat,Ov),!u||!this.haveRidePose){this.fillRideInput(t,c+d+y,r,a,o,l,e.travelRear*h),this.rider.solveRide(V,this.poseLocal);const N=this.poseLocal.cam,Q=this.poseLocal.j[Dt.chest];N.x=this.camRest.x+(N.x-this.camRest.x)*Vv,N.y=this.camRest.y+(N.y-this.camRest.y)*Gv,N.z=this.camRest.z+(N.z-this.camRest.z)*Wv,N.y=Math.max(N.y,Q.y-Xv),N.z=Math.max(N.z,Q.z-qv);const X=this.poseLocal.j;Ma.copy(this.chassisQuat).invert(),Fn.set(0,0,1).applyQuaternion(Ma);const et=Math.max(X[Dt.shL].dot(Fn),X[Dt.shR].dot(Fn))-$v,lt=1-an(.6,1,Math.abs(gi(r)));N.addScaledVector(Fn,Kt(et-N.dot(Fn),0,.14)*lt),this.poseRide.copy(this.poseLocal).transform(this.chassisMatrix,this.chassisQuat),this.firstPerson&&v>.01&&(this.poseRide.cam.x=xi(this.poseRide.cam.x,0,.72*v),this.poseRide.cam.y+=.12*v,this.poseRide.cam.z+=.08*v),this.haveRidePose=!0}u?(this.rider.solveCrash(m,this.fallDir,this.poseRide,this.poseCrash),this.poseFinal.blend(this.poseRide,this.poseCrash,an(0,.22,m)),this.rider.applyPose(this.poseFinal,0,an(0,.15,m))):(this.poseFinal.copy(this.poseRide),this.rider.applyPose(this.poseFinal,T,this.handsOff))}computeRestCam(){const t=this.rig,e=this.rideInput;e.bb.copy(t.bb),e.pedalR.set(t.bb.x-t.pedalX,t.bb.y,t.bb.z+t.crankLen),e.pedalL.set(t.bb.x+t.pedalX,t.bb.y,t.bb.z-t.crankLen),e.footPitchR=-.09,e.footPitchL=.15,e.gripL.copy(t.gripL),e.gripR.copy(t.gripR),e.restGripL.copy(t.gripL),e.restGripR.copy(t.gripR),e.barRight.set(-1,0,0),e.barFwd.set(0,0,1),e.barUp.set(0,1,0),e.saddleTop.copy(t.saddleTop),e.saddleRearZ=t.saddleRearZ,e.saddleNoseZ=t.saddleNoseZ,e.rearTyreTopY=t.rearAxle.y+this.spec.wheelRadius,e.rearAxleZ=t.rearAxle.z,e.crouch=e.shift=e.lean=e.pedal=e.crankAngle=0,e.handsOff=e.armsOut=e.airExtend=e.airTuck=e.heave=0,e.pitchComp=e.rollComp=e.yawComp=e.steer=0,e.spinLead=e.flipTuck=e.flipLook=e.style=e.pop=0,e.tilt.identity(),this.rider.solveRide(e,this.poseLocal),this.camRest.copy(this.poseLocal.cam)}fillRideInput(t,e,n,i,r,a,o){const l=this.rig,c=this.rideInput;c.bb.copy(l.bb),c.restGripL.copy(l.gripL),c.restGripR.copy(l.gripR),c.gripL.copy(l.gripL).sub(l.crown).applyAxisAngle(l.steerAxis,e).add(l.crown),c.gripR.copy(l.gripR).sub(l.crown).applyAxisAngle(l.steerAxis,e).add(l.crown),c.barRight.set(-1,0,0).applyAxisAngle(l.steerAxis,e),c.barFwd.set(0,0,1).applyAxisAngle(l.steerAxis,e),c.barUp.set(0,1,0).applyAxisAngle(l.steerAxis,e),c.saddleTop.copy(l.saddleTop),c.saddleRearZ=l.saddleRearZ,c.saddleNoseZ=l.saddleNoseZ,c.rearTyreTopY=l.rearAxle.y+o+this.spec.wheelRadius,c.rearAxleZ=l.rearAxle.z;const d=this.air,f=re(t.airTime),h=re(t.vy),u=t.grounded?0:Kt(h/3.5,0,1)*(1-an(.04,.3,f)),m=t.grounded?an(.45,1,Math.max(Kt(re(t.frontCompression),0,1),Kt(re(t.rearCompression),0,1))):0,v=this.descent,p=this.brakePose;c.crouch=Kt(re(t.crouchAmount)*(1-.6*u)+.6*this.land+.22*m+.3*v+.22*p,0,1),c.shift=Kt(re(t.weightShift)-.6*v-.5*p,-1,1),c.pop=u,c.spinLead=this.spinLead*d,c.flipTuck=this.flipTuck;const g=gi(n),b=re(t.pitchVel),x=Math.abs(b)>.5?Math.sign(b):Math.abs(this.flipRate)>.6?Math.sign(this.flipRate):Math.sign(g);c.flipLook=x*this.flipTuck,c.style=Kt(a-r*.65,-1,1)*d,c.lean=Kt(re(t.leanAngle),-1,1),c.pedal=this.pedal*(1-d),c.crankAngle=this.crankShown,c.handsOff=this.handsOff,c.armsOut=Kt(re(t.noHandAmount),0,1);const y=Kt(-h/7,0,1),C=an(.05,.35,f);c.airExtend=d*C*(1-y),c.airTuck=d*y,c.heave=this.heave,c.steer=Kt(gi(re(t.steerAngle)),-.8,.8);const w=gi(n),S=1-an(.9,1.5,Math.abs(w));c.pitchComp=Kt(w,-.8,.8)*(w<0?.7:.5)*S;const A=i+a*.95;c.rollComp=-(A*.58),c.yawComp=-(r*.52),c.tilt.copy(this.chassisQuat)}}const Vv=.6,Gv=.45,Wv=.5,Xv=.09,qv=.07,$v=.035,Yv={x:0,y:0,z:0,vy:0,yaw:0,pitch:0,pitchVel:0,roll:0,steerAngle:0,leanAngle:0,wheelSpin:0,crankAngle:0,frontCompression:0,rearCompression:0,grounded:!0,airTime:0,crouchAmount:0,pivotMode:"center",barspinAngle:0,barspinActive:!1,whipAngle:0,tabletopAmount:0,spinAngle:0,noHandAmount:0,crashed:!1,crashTimer:0,weightShift:0,pedalCadence:0,brakeInput:0,suspensionVel:0,groundPitch:0,speed:0},ps=[{id:"camber_ht",name:"Sprout",category:"Trail hardtail",description:"The bike everyone starts on. No rear shock, nothing to hide behind: light, lively, and honest about your line choice.",cost:0,fullSuspension:!1,dualCrown:!1,wheelRadius:.365,wheelbase:1.19,forkTravel:.13,shockTravel:0,maxSpeed:13.4,pedalPower:8.6,brakePower:16.5,hopPower:8.2,agility:1.18,grip:1.1,stability:1.12,defaultLivery:{primaryColor:"#e9e4d6",accentColor:"#e8552d",forkColor:"#1b1d21",rimColor:"#2a2d33",pattern:"solid"}},{id:"timber_150",name:"Tallgrass 140",category:"Trail full-suspension",description:"A do-everything 140 mm trail bike. Calmer over roots and rocks, more forgiving when a landing goes a bit wrong.",cost:900,fullSuspension:!0,dualCrown:!1,wheelRadius:.37,wheelbase:1.23,forkTravel:.15,shockTravel:.14,maxSpeed:13.9,pedalPower:8.6,brakePower:17.2,hopPower:7.9,agility:1.16,grip:1.22,stability:1.28,defaultLivery:{primaryColor:"#2f6b4f",accentColor:"#f2c94c",forkColor:"#181a1f",rimColor:"#2a2d33",pattern:"stripes"}},{id:"kicker_dj",name:"Popcorn",category:"Dirt jumper",description:"Small, stiff and twitchy. Hops like it is spring-loaded, flips and spins fastest of all — and punishes sloppy landings.",cost:1600,fullSuspension:!1,dualCrown:!1,wheelRadius:.335,wheelbase:1.08,forkTravel:.1,shockTravel:0,maxSpeed:13.2,pedalPower:9.2,brakePower:16.8,hopPower:9.4,agility:1.42,grip:1.08,stability:1.04,defaultLivery:{primaryColor:"#3a2f8f",accentColor:"#ffd23c",forkColor:"#f4f1ea",rimColor:"#ffd23c",pattern:"splatter"}},{id:"enduro_170",name:"Scree 170",category:"Enduro",description:"Long, slack and planted. Carries speed through rock gardens and shrugs off drops that would fold a trail bike.",cost:2800,fullSuspension:!0,dualCrown:!1,wheelRadius:.372,wheelbase:1.27,forkTravel:.17,shockTravel:.17,maxSpeed:14.8,pedalPower:9,brakePower:18.4,hopPower:7.8,agility:1.1,grip:1.32,stability:1.42,defaultLivery:{primaryColor:"#c2452d",accentColor:"#f4f1ea",forkColor:"#1b1d21",rimColor:"#1b1d21",pattern:"racing"}},{id:"ridge_dh200",name:"Anvil",category:"Downhill",description:"Dual-crown fork, 200 mm of travel, and no interest in going uphill. The fastest thing down First Light.",cost:4500,fullSuspension:!0,dualCrown:!0,wheelRadius:.375,wheelbase:1.3,forkTravel:.2,shockTravel:.2,maxSpeed:16.2,pedalPower:9.4,brakePower:19.5,hopPower:7.6,agility:1.04,grip:1.42,stability:1.58,defaultLivery:{primaryColor:"#1d2228",accentColor:"#7bd66a",forkColor:"#111418",rimColor:"#7bd66a",pattern:"racing"}}],Nh={2:300,3:700},zh=[{name:"Oat",livery:{primaryColor:"#e9e4d6",accentColor:"#e8552d",forkColor:"#1b1d21",rimColor:"#2a2d33",pattern:"solid"}},{name:"Night Shift",livery:{primaryColor:"#181d22",accentColor:"#7bd66a",forkColor:"#111418",rimColor:"#7bd66a",pattern:"racing"}},{name:"Moss",livery:{primaryColor:"#2f6b4f",accentColor:"#f2c94c",forkColor:"#1b2024",rimColor:"#2a2d33",pattern:"camo"}},{name:"Hazard",livery:{primaryColor:"#f2b233",accentColor:"#111827",forkColor:"#1f2937",rimColor:"#f2b233",pattern:"stripes"}},{name:"Brick",livery:{primaryColor:"#c2452d",accentColor:"#f4f1ea",forkColor:"#1b1d21",rimColor:"#1b1d21",pattern:"racing"}},{name:"Glacier",livery:{primaryColor:"#3d8fc4",accentColor:"#e8f4fb",forkColor:"#0f172a",rimColor:"#e8f4fb",pattern:"splatter"}}];function Bi(s){return ps.find(t=>t.id===s)??ps[0]}function Zd(s,t){const e=1+(t.fork-1)*.14,n=1+(t.shock-1)*.14,i=1+(t.tires-1)*.12,r=1+(t.brakes-1)*.15;return{...s,forkTravel:s.forkTravel*(1+(t.fork-1)*.08),shockTravel:s.fullSuspension?s.shockTravel*(1+(t.shock-1)*.08):0,maxSpeed:s.maxSpeed*(1+(t.tires-1)*.045+(t.shock-1)*.02),pedalPower:s.pedalPower*(1+(t.tires-1)*.06),brakePower:s.brakePower*r,hopPower:s.hopPower*(1+(t.fork-1)*.065),agility:s.agility*(1+(t.fork-1)*.04),grip:s.grip*i,stability:s.stability*(.5*e+.5*n)}}const Kd="loamline_profile_v3",Zv="loamline_profile_v2",Ga="loamline_replays_v2",jd={cameraMode:"first_person",postFx:!0,ghost:!0,steeringSensitivity:1,tiltSteering:!1,touchControls:"auto",fov:88,shadows:!0,volume:.7,units:"kmh",showKeyHints:!0};function Oo(){const s={},t={};for(const e of ps)s[e.id]={fork:1,shock:1,tires:1,brakes:1},t[e.id]={...e.defaultLivery};return{mudCoins:250,selectedBikeId:"camber_ht",unlockedBikes:["camber_ht"],upgrades:s,liveries:t,completedChallenges:{},bestTimes:{},bestScores:{},bestSplits:{},collectedTags:{},settings:{...jd}}}function Kv(){var s,t;try{const e=localStorage.getItem(Kd);if(!e){const a=Oo();try{const o=JSON.parse(localStorage.getItem(Zv)??"null");o&&(a.mudCoins=Math.max(a.mudCoins,o.mudCoins??0),(s=o.unlockedBikes)!=null&&s.length&&(a.unlockedBikes=o.unlockedBikes.filter(l=>ps.some(c=>c.id===l))),a.unlockedBikes.length||(a.unlockedBikes=[ps[0].id]),o.selectedBikeId&&a.unlockedBikes.includes(o.selectedBikeId)&&(a.selectedBikeId=o.selectedBikeId),a.upgrades={...a.upgrades,...o.upgrades??{}})}catch{}return a}const n=JSON.parse(e),i=Oo(),r={...i,...n,settings:{...jd,...n.settings??{}},upgrades:{...i.upgrades,...n.upgrades??{}},liveries:{...i.liveries,...n.liveries??{}},completedChallenges:n.completedChallenges??{},bestTimes:n.bestTimes??{},bestScores:n.bestScores??{},bestSplits:n.bestSplits??{},collectedTags:n.collectedTags??{},unlockedBikes:(t=n.unlockedBikes)!=null&&t.length?n.unlockedBikes:["camber_ht"]};return r.unlockedBikes.includes(r.selectedBikeId)||(r.selectedBikeId=r.unlockedBikes[0]),r}catch{return Oo()}}function Jn(s){try{localStorage.setItem(Kd,JSON.stringify(s))}catch{}}function Ws(s,t){return s.upgrades[t]??{fork:1,shock:1,tires:1,brakes:1}}function wr(s,t){return s.liveries[t]??{...Bi(t).defaultLivery}}function fc(){try{const s=localStorage.getItem(Ga);if(!s)return[];const t=JSON.parse(s);return Array.isArray(t)?t:[]}catch{return[]}}function jv(s){const t=fc().filter(n=>n.id!==s.id),e=[s,...t].slice(0,4);try{localStorage.setItem(Ga,JSON.stringify(e))}catch{const n=e.slice(0,2);try{return localStorage.setItem(Ga,JSON.stringify(n)),n}catch{return t}}return e}function Jv(s){const t=fc().filter(e=>e.id!==s);try{localStorage.setItem(Ga,JSON.stringify(t))}catch{}return t}const Qv=[{id:"headland",name:"HEADLAND",subtitle:"Cliff-top flow · Sea air, clear skies",difficulty:3,accent:"#ff5038",description:"A fast ribbon along the cliff edge with the sea a long way below. Exposed traverses, linked berms through the gorse, two step-downs, a timber bridge and one gap.",parTime:78,medals:{gold:68,silver:78,bronze:94},cargoTagCount:5,challenges:[{id:"hd_bells",title:"Bell buoys",description:"Ring all 5 cowbells on this trail",reward:220,type:"cargo_tags",target:5},{id:"hd_1",title:"Tailwind",description:"Reach 55 km/h",reward:100,type:"speed",target:55},{id:"hd_2",title:"Gull height",description:"Get 2.5 m of air",reward:110,type:"air_height",target:2.5},{id:"hd_3",title:"Hang in the breeze",description:"Stay airborne for 1.2 seconds",reward:130,type:"air_time",target:1.2},{id:"hd_4",title:"Swell",description:"Pump 5 backsides in one run",reward:130,type:"pump_boosts",target:5},{id:"hd_5",title:"Coast path manual",description:"Manual for 30 metres",reward:140,type:"manual_dist",target:30},{id:"hd_6",title:"Crosswind",description:"Throw 3 whips in one run",reward:140,type:"whip",target:3},{id:"hd_7",title:"Sea view",description:"Throw a no-hander (hold H in the air)",reward:130,type:"nohander",target:1},{id:"hd_8",title:"Step lightly",description:"Land 2 drops cleanly in one run",reward:150,type:"drop_stomp",target:2},{id:"hd_9",title:"Headland",description:"Reach the finish arch",reward:180,type:"finish_run",target:1},{id:"hd_10",title:"Before the tide",description:"Finish in under 78 seconds (silver medal pace)",reward:240,type:"finish_time",target:78},{id:"hd_11",title:"Stay on the cliff",description:"Finish without crashing",reward:290,type:"no_crash_finish",target:1}]},{id:"whiteout",name:"WHITEOUT",subtitle:"Technical descent · Snowbound forest",difficulty:4,accent:"#b04cff",description:"A packed-snow line through silent firs with the snow still falling. Drops, frozen rock gardens, buried roots, two timber bridges and a kicker into the powder.",parTime:69,medals:{gold:60,silver:69,bronze:83},cargoTagCount:5,challenges:[{id:"wo_bells",title:"Sleigh bells",description:"Ring all 5 cowbells on this trail",reward:220,type:"cargo_tags",target:5},{id:"wo_1",title:"Cold start",description:"Reach 52 km/h",reward:100,type:"speed",target:52},{id:"wo_2",title:"Drop zone",description:"Land 3 drops cleanly in one run",reward:160,type:"drop_stomp",target:3},{id:"wo_3",title:"Snow shoes",description:"Ride 35 metres of timber in one run",reward:130,type:"wood_ride",target:35},{id:"wo_4",title:"Powder shot",description:"Get 2.5 m of air",reward:120,type:"air_height",target:2.5},{id:"wo_5",title:"Fallen fir",description:"Hop the log cleanly",reward:110,type:"log_clear",target:1},{id:"wo_6",title:"Slush puppy",description:"Ride 12 m of slush",reward:120,type:"mud_traverse",target:12},{id:"wo_7",title:"Snow angel",description:"Land a tabletop (hold G in the air)",reward:140,type:"tabletop",target:1},{id:"wo_8",title:"Soft landings",description:"Land cleanly 7 times",reward:160,type:"clean_landings",target:7},{id:"wo_9",title:"Whiteout",description:"Reach the finish arch",reward:200,type:"finish_run",target:1},{id:"wo_10",title:"Before it drifts in",description:"Finish in under 69 seconds (silver medal pace)",reward:250,type:"finish_time",target:69},{id:"wo_11",title:"Upright in the snow",description:"Finish without crashing",reward:320,type:"no_crash_finish",target:1}]}],t2=[{id:"honey_run",name:"HONEY RUN",subtitle:"Flow trail · Golden-hour meadow",difficulty:1,accent:"#ffb347",description:"A mellow flow line through wildflower meadows. Logs to hop, rollers to pump, friendly tabletops and one small drop — everything you need to learn the bike.",parTime:61,medals:{gold:53,silver:61,bronze:73},cargoTagCount:5,challenges:[{id:"hr_bells",title:"Meadow bells",description:"Ring all 5 cowbells on this trail",reward:220,type:"cargo_tags",target:5},{id:"hr_1",title:"Front wheel up",description:"Hold ↓ to lean back and manual for 2 seconds",reward:70,type:"manual_time",target:2},{id:"hr_2",title:"Find the balance point",description:"Manual for 5 seconds — feather ↓ to stay in the sweet spot",reward:130,type:"manual_time",target:5},{id:"hr_3",title:"Nose heavy",description:"Hold ↑ and brake (S) to stoppie for 1 second",reward:95,type:"stoppie_time",target:1},{id:"hr_4",title:"Hop the 15",description:"Bunny hop the 15 cm log (hold Space, release to pop)",reward:60,type:"log_clear",target:1},{id:"hr_5",title:"Hop the 25",description:"Clear the 25 cm log as well",reward:90,type:"log_clear",target:2},{id:"hr_6",title:"Hop the 35",description:"Clear all three logs in one run",reward:130,type:"log_clear",target:3},{id:"hr_7",title:"Free speed",description:"Pump 3 roller backsides (hold Shift going down them)",reward:100,type:"pump_boosts",target:3},{id:"hr_8",title:"Wheels up",description:"Stay in the air for 0.9 seconds",reward:90,type:"air_time",target:.9},{id:"hr_9",title:"Honey Run",description:"Reach the finish arch",reward:150,type:"finish_run",target:1},{id:"hr_10",title:"Sweet time",description:"Finish in under 61 seconds (silver medal pace)",reward:200,type:"finish_time",target:61}]},{id:"red_mesa",name:"RED MESA",subtitle:"Jump line · Desert sunset",difficulty:2,accent:"#ff7a45",description:"Sculpted red-dirt tabletops, gap jumps and a step-down on the rim of a canyon. Carry speed, stay loose, and throw shapes.",parTime:60,medals:{gold:54,silver:60,bronze:72},cargoTagCount:5,challenges:[{id:"rm_bells",title:"Desert bells",description:"Ring all 5 cowbells on this trail",reward:220,type:"cargo_tags",target:5},{id:"rm_1",title:"Send it",description:"Get 2.5 m of air",reward:90,type:"air_height",target:2.5},{id:"rm_2",title:"Hang time",description:"Stay airborne for 1.3 seconds",reward:110,type:"air_time",target:1.3},{id:"rm_3",title:"Sideways",description:"Throw 2 whips (← / → in the air)",reward:110,type:"whip",target:2},{id:"rm_4",title:"Lay it flat",description:"Land a tabletop (hold G in the air)",reward:120,type:"tabletop",target:1},{id:"rm_5",title:"Spin the bars",description:"Land 2 barspins in one run (F in the air)",reward:130,type:"barspin",target:2},{id:"rm_6",title:"Over backwards",description:"Land a backflip (hold ↓ in the air)",reward:190,type:"backflip",target:1},{id:"rm_7",title:"Over forwards",description:"Land a frontflip (hold ↑ in the air)",reward:200,type:"frontflip",target:1},{id:"rm_8",title:"Stack them",description:"Bank a 1,200 point combo on one landing",reward:170,type:"combo_score",target:1200},{id:"rm_9",title:"Clean sheet",description:"Finish with 6 clean landings",reward:180,type:"clean_landings",target:6},{id:"rm_10",title:"Canyon express",description:"Finish in under 60 seconds (silver medal pace)",reward:220,type:"finish_time",target:60},{id:"rm_11",title:"Red Mesa",description:"Score 4,000 points in a single run",reward:220,type:"total_score",target:4e3}]},{id:"mossback",name:"MOSSBACK",subtitle:"Technical singletrack · Old-growth forest",difficulty:3,accent:"#7bd66a",description:"Tight, damp and awkward. Root webs, rock gardens, mud bogs and timber ladder bridges between very solid trees.",parTime:60,medals:{gold:53,silver:60,bronze:72},cargoTagCount:5,challenges:[{id:"mb_bells",title:"Forest bells",description:"Ring all 5 cowbells on this trail",reward:220,type:"cargo_tags",target:5},{id:"mb_1",title:"Mud season",description:"Ride 30 m of mud",reward:90,type:"mud_traverse",target:30},{id:"mb_2",title:"Carpenter",description:"Ride 60 m of timber",reward:110,type:"wood_ride",target:60},{id:"mb_3",title:"Step off",description:"Land 2 drops cleanly",reward:130,type:"drop_stomp",target:2},{id:"mb_4",title:"Trust the tyres",description:"Reach 45 km/h between the trees",reward:110,type:"speed",target:45},{id:"mb_5",title:"Root manual",description:"Manual for 3 seconds",reward:130,type:"manual_time",target:3},{id:"mb_6",title:"Wet brakes",description:"Stoppie for 1.2 seconds",reward:120,type:"stoppie_time",target:1.2},{id:"mb_7",title:"Light feet",description:"Land cleanly 5 times",reward:130,type:"clean_landings",target:5},{id:"mb_8",title:"Mossback",description:"Reach the finish arch",reward:170,type:"finish_run",target:1},{id:"mb_9",title:"No time to look",description:"Finish in under 60 seconds (silver medal pace)",reward:230,type:"finish_time",target:60},{id:"mb_10",title:"Bark untouched",description:"Finish without crashing",reward:280,type:"no_crash_finish",target:1}]},{id:"tinderbox",name:"TINDERBOX",subtitle:"Fast flow · Autumn woodland",difficulty:3,accent:"#f08a2c",description:"Copper leaves, low sun and a trail that never stops moving: rhythm rollers, linked berms, a long river bridge and two jumps worth lining up for.",parTime:74,medals:{gold:65,silver:74,bronze:88},cargoTagCount:5,challenges:[{id:"tb_bells",title:"Woodland bells",description:"Ring all 5 cowbells on this trail",reward:220,type:"cargo_tags",target:5},{id:"tb_1",title:"Find the rhythm",description:"Pump 5 backsides in one run",reward:120,type:"pump_boosts",target:5},{id:"tb_2",title:"Kindling",description:"Reach 50 km/h",reward:100,type:"speed",target:50},{id:"tb_3",title:"River crossing",description:"Ride 40 m of timber",reward:100,type:"wood_ride",target:40},{id:"tb_4",title:"Leaf blower",description:"Throw 2 whips in one run",reward:110,type:"whip",target:2},{id:"tb_5",title:"Hands free",description:"Throw a no-hander (hold H in the air)",reward:140,type:"nohander",target:1},{id:"tb_6",title:"Stack the wood",description:"Manual for 4 seconds",reward:140,type:"manual_time",target:4},{id:"tb_7",title:"Light touch",description:"Land cleanly 6 times",reward:140,type:"clean_landings",target:6},{id:"tb_8",title:"Tinderbox",description:"Reach the finish arch",reward:170,type:"finish_run",target:1},{id:"tb_9",title:"Before dark",description:"Finish in under 74 seconds (silver medal pace)",reward:230,type:"finish_time",target:74},{id:"tb_10",title:"No sparks",description:"Finish without crashing",reward:280,type:"no_crash_finish",target:1}]},{id:"slate_works",name:"SLATE WORKS",subtitle:"Freeride · Abandoned quarry",difficulty:4,accent:"#ff5a4a",description:"Quarry benches make big drops. Scaffold kickers, a gantry bridge to nowhere, and 13 lost cowbells hanging in awkward places.",parTime:58,medals:{gold:52,silver:58,bronze:69},cargoTagCount:13,challenges:[{id:"sw_1",title:"Ring one",description:"Collect 3 cowbells",reward:100,type:"cargo_tags",target:3},{id:"sw_2",title:"More cowbell",description:"Collect 7 cowbells",reward:180,type:"cargo_tags",target:7},{id:"sw_3",title:"The full herd",description:"Collect all 13 cowbells",reward:400,type:"cargo_tags",target:13},{id:"sw_4",title:"Bench press",description:"Land 3 drops cleanly in one run",reward:150,type:"drop_stomp",target:3},{id:"sw_5",title:"Quarry air",description:"Get 3.5 m of air",reward:130,type:"air_height",target:3.5},{id:"sw_6",title:"Long way down",description:"Stay airborne for 1.5 seconds",reward:140,type:"air_time",target:1.5},{id:"sw_7",title:"Gravel speed",description:"Reach 60 km/h",reward:120,type:"speed",target:60},{id:"sw_8",title:"Slate flip",description:"Land a backflip",reward:220,type:"backflip",target:1},{id:"sw_9",title:"Whip it",description:"Throw 3 whips in one run",reward:140,type:"whip",target:3},{id:"sw_10",title:"Big bank",description:"Bank a 1,500 point combo",reward:200,type:"combo_score",target:1500},{id:"sw_11",title:"Shift change",description:"Finish in under 58 seconds (silver medal pace)",reward:240,type:"finish_time",target:58},{id:"sw_12",title:"Health and safety",description:"Finish without crashing",reward:300,type:"no_crash_finish",target:1}]},{id:"night_shift",name:"NIGHT SHIFT",subtitle:"Jump park · Lantern-lit, full moon",difficulty:4,accent:"#ff4fa0",description:"The park after closing. A lamp on the bars, lanterns down the line, and the biggest, widest jumps in the game — built for throwing tricks.",parTime:64,medals:{gold:56,silver:64,bronze:77},cargoTagCount:5,challenges:[{id:"ns_bells",title:"Night bells",description:"Ring all 5 cowbells on this trail",reward:220,type:"cargo_tags",target:5},{id:"ns_1",title:"Night flight",description:"Get 3 m of air",reward:110,type:"air_height",target:3},{id:"ns_2",title:"Full rotation",description:"Spin a 360 (steer and lean the same way in the air: A + ← or D + →)",reward:200,type:"spin",target:1},{id:"ns_3",title:"Look, no hands",description:"Throw 2 no-handers in one run (hold H in the air)",reward:150,type:"nohander",target:2},{id:"ns_4",title:"Bar work",description:"Land 3 barspins in one run",reward:150,type:"barspin",target:3},{id:"ns_5",title:"Moonsault",description:"Land a backflip",reward:220,type:"backflip",target:1},{id:"ns_6",title:"Round and round",description:"Spin three 360s in one run",reward:260,type:"spin",target:3},{id:"ns_7",title:"Lights out",description:"Bank a 2,000 point combo on one landing",reward:240,type:"combo_score",target:2e3},{id:"ns_8",title:"Graveyard shift",description:"Score 6,000 points in a single run",reward:250,type:"total_score",target:6e3},{id:"ns_9",title:"Clocking off",description:"Finish in under 64 seconds (silver medal pace)",reward:240,type:"finish_time",target:64},{id:"ns_10",title:"Night Shift",description:"Finish without crashing",reward:320,type:"no_crash_finish",target:1}]},{id:"first_light",name:"FIRST LIGHT",subtitle:"Ridge-line descent · Alpine dawn",difficulty:5,accent:"#ffd23c",description:"A kilometre of exposed ridge at sunrise: fast, loose and long, with rock gardens, three big drops and a gap called The Notch.",parTime:90,medals:{gold:82,silver:90,bronze:108},cargoTagCount:5,challenges:[{id:"fl_bells",title:"Summit bells",description:"Ring all 5 cowbells on this trail",reward:220,type:"cargo_tags",target:5},{id:"fl_1",title:"Wake up",description:"Reach 60 km/h",reward:100,type:"speed",target:60},{id:"fl_2",title:"Wide awake",description:"Reach 72 km/h",reward:170,type:"speed",target:72},{id:"fl_3",title:"Thin air",description:"Get 4 m of air",reward:150,type:"air_height",target:4},{id:"fl_4",title:"The Notch",description:"Stay airborne for 1.8 seconds",reward:180,type:"air_time",target:1.8},{id:"fl_5",title:"Ridge rhythm",description:"Pump 6 backsides in one run",reward:150,type:"pump_boosts",target:6},{id:"fl_6",title:"Skyline manual",description:"Manual for 5 seconds",reward:170,type:"manual_time",target:5},{id:"fl_7",title:"Dawn patrol",description:"Throw 4 whips in one run",reward:160,type:"whip",target:4},{id:"fl_8",title:"Sunrise flip",description:"Land a backflip",reward:250,type:"backflip",target:1},{id:"fl_9",title:"Other way",description:"Land a frontflip",reward:260,type:"frontflip",target:1},{id:"fl_10",title:"Big day out",description:"Score 6,000 points in a single run",reward:250,type:"total_score",target:6e3},{id:"fl_11",title:"Before breakfast",description:"Finish in under 90 seconds (silver medal pace)",reward:290,type:"finish_time",target:90},{id:"fl_12",title:"First Light",description:"Finish without crashing",reward:420,type:"no_crash_finish",target:1}]}],Bh=["honey_run","red_mesa","mossback","tinderbox","headland","slate_works","night_shift","whiteout","first_light"],Kn=[...t2,...Qv].sort((s,t)=>Bh.indexOf(s.id)-Bh.indexOf(t.id));function yi(s){return Kn.find(t=>t.id===s)??Kn[0]}const wa={dirt:[.62,.44,.28],mud:[.25,.16,.09],wood:[.76,.58,.36],rock:[.62,.64,.66],metal:[.75,.82,.9],grass:[.5,.56,.3],concrete:[.72,.74,.76],sparkle:[1,.86,.3]};class e2{constructor(){R(this,"object",new ve);R(this,"maxClods",260);R(this,"clods");R(this,"clodData");R(this,"clodCount",0);R(this,"clodCursor",0);R(this,"maxDust",220);R(this,"dust");R(this,"dustPos");R(this,"dustCol");R(this,"dustInfo");R(this,"dustData");R(this,"dustCursor",0);R(this,"dummy",new He);R(this,"color",new At);const t=new Ja(.5,0),e=new Ce({roughness:.95,flatShading:!0});this.clods=new nc(t,e,this.maxClods),this.clods.instanceColor=new Oa(new Float32Array(this.maxClods*3),3),this.clods.frustumCulled=!1,this.clods.castShadow=!1,this.clods.count=0,this.clodData=new Float32Array(this.maxClods*10),this.object.add(this.clods),this.dustPos=new Float32Array(this.maxDust*3),this.dustCol=new Float32Array(this.maxDust*3),this.dustInfo=new Float32Array(this.maxDust*2),this.dustData=new Float32Array(this.maxDust*6);const n=new be;n.setAttribute("position",new Ue(this.dustPos,3)),n.setAttribute("color",new Ue(this.dustCol,3)),n.setAttribute("info",new Ue(this.dustInfo,2));const i=new Ye({transparent:!0,depthWrite:!1,uniforms:{uScale:{value:600}},vertexShader:`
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
      `});this.dust=new kd(n,i),this.dust.frustumCulled=!1,this.object.add(this.dust);for(let r=0;r<this.maxDust;r++)this.dustData[r*6+3]=1e9}emit(t,e,n,i,r,a,o,l=1){const[c,d,f]=wa[o]??wa.dirt;if(o!=="mud"&&o!=="sparkle"){const h=this.dustCursor;this.dustCursor=(this.dustCursor+1)%this.maxDust,this.dustPos[h*3]=t+(Math.random()-.5)*.3,this.dustPos[h*3+1]=e+Math.random()*.15,this.dustPos[h*3+2]=n+(Math.random()-.5)*.3;const u=.1+Math.random()*.16;this.dustCol[h*3]=c+(1-c)*u,this.dustCol[h*3+1]=d+(1-d)*u,this.dustCol[h*3+2]=f+(1-f)*u,this.dustData[h*6]=i+(Math.random()-.5)*.8,this.dustData[h*6+1]=.3+Math.random()*.5*l,this.dustData[h*6+2]=a+(Math.random()-.5)*.8,this.dustData[h*6+3]=0,this.dustData[h*6+4]=.7+Math.random()*.7,this.dustData[h*6+5]=(.3+Math.random()*.3)*l}(o==="mud"||Math.random()<.3*l)&&this.spawnClod(t,e,n,i,r,a,c,d,f,1)}burst(t,e,n,i,r,a,o,l){const[c,d,f]=wa[o]??wa.dirt;for(let h=0;h<l;h++)this.spawnClod(t,e,n,i,r,a,c,d,f,o==="sparkle"?1.3:1.6);if(o!=="sparkle")for(let h=0;h<Math.min(6,l/3);h++)this.emit(t,e,n,i*.3,.4,a*.3,o,1.8)}spawnClod(t,e,n,i,r,a,o,l,c,d){const f=this.clodCursor;this.clodCursor=(this.clodCursor+1)%this.maxClods,this.clodCount<this.maxClods&&this.clodCount++;const h=this.clodData,u=f*10;h[u]=t+(Math.random()-.5)*.3,h[u+1]=e+Math.random()*.12,h[u+2]=n+(Math.random()-.5)*.3,h[u+3]=i+(Math.random()-.5)*2.4*d,h[u+4]=r+.8+Math.random()*2.4*d,h[u+5]=a+(Math.random()-.5)*2.4*d,h[u+6]=0,h[u+7]=.4+Math.random()*.5,h[u+8]=.035+Math.random()*.05,h[u+9]=Math.random()*6;const m=.75+Math.random()*.4;this.clods.setColorAt(f,this.color.setRGB(o*m,l*m,c*m)),this.clods.instanceColor&&(this.clods.instanceColor.needsUpdate=!0)}clear(){this.clodCount=0,this.clodCursor=0,this.clods.count=0;for(let t=0;t<this.maxDust;t++)this.dustData[t*6+3]=1e9,this.dustInfo[t*2+1]=0;this.dust.geometry.attributes.info.needsUpdate=!0}update(t){const e=this.clodData;for(let i=0;i<this.clodCount;i++){const r=i*10;e[r+6]+=t;const a=e[r+6]/e[r+7];a>=1?this.dummy.scale.setScalar(0):(e[r+4]-=15*t,e[r]+=e[r+3]*t,e[r+1]+=e[r+4]*t,e[r+2]+=e[r+5]*t,this.dummy.position.set(e[r],e[r+1],e[r+2]),this.dummy.rotation.set(e[r+9]+e[r+6]*9,e[r+9]*2+e[r+6]*7,0),this.dummy.scale.setScalar(e[r+8]*(1-a*a)*2)),this.dummy.updateMatrix(),this.clods.setMatrixAt(i,this.dummy.matrix)}this.clods.count=this.clodCount,this.clods.instanceMatrix.needsUpdate=!0;const n=this.dustData;for(let i=0;i<this.maxDust;i++){const r=i*6;if(n[r+3]>=n[r+4]){this.dustInfo[i*2+1]=0;continue}n[r+3]+=t;const a=n[r+3]/n[r+4],o=Math.exp(-2.2*t);n[r]*=o,n[r+2]*=o,this.dustPos[i*3]+=n[r]*t,this.dustPos[i*3+1]+=n[r+1]*t,this.dustPos[i*3+2]+=n[r+2]*t,this.dustInfo[i*2]=n[r+5]*(.5+a*1.6),this.dustInfo[i*2+1]=.2*Math.sin(Math.min(1,a*4)*Math.PI*.5)*(1-a)}this.dust.geometry.attributes.position.needsUpdate=!0,this.dust.geometry.attributes.color.needsUpdate=!0,this.dust.geometry.attributes.info.needsUpdate=!0}}class n2{constructor(){R(this,"keys",new Set);R(this,"justPressed",new Set);R(this,"hopCharge",0);R(this,"prevHopHeld",!1);R(this,"prevGamepadButtons",[]);R(this,"prevRightStickDown",!1);R(this,"rightStickDownCharge",0);R(this,"keySteer",0);R(this,"keyLean",0);R(this,"tiltEnabled",!1);R(this,"tiltBaseline",null);R(this,"currentTiltRaw",0);R(this,"currentTiltSteer",0);R(this,"touch",{steer:0,throttle:0,brake:0,pitch:0,lean:0,hopHeld:!1,pumpHeld:!1,barspinQueued:!1,tabletopHeld:!1,noHandHeld:!1});R(this,"lastState");R(this,"onKeyDown",t=>{var n;const e=t.code;(e==="Space"||e==="ArrowUp"||e==="ArrowDown"||e==="ArrowLeft"||e==="ArrowRight")&&((n=document.activeElement)==null?void 0:n.tagName)!=="INPUT"&&t.preventDefault(),this.keys.has(e)||this.justPressed.add(e),this.keys.add(e)});R(this,"onKeyUp",t=>{this.keys.delete(t.code)});R(this,"onBlur",()=>{this.keySteer=0,this.keyLean=0,this.keys.clear(),this.prevHopHeld=!1,this.hopCharge=0,this.justPressed.clear()});R(this,"onDeviceOrientation",t=>{if(t.beta===null&&t.gamma===null)return;const n=window.innerWidth>=window.innerHeight?t.beta??0:t.gamma??0;this.currentTiltRaw=n,this.tiltBaseline===null&&(this.tiltBaseline=n);const i=n-this.tiltBaseline;this.currentTiltSteer=Math.max(-1,Math.min(1,-i/26))});this.lastState=this.createEmptyState(),window.addEventListener("keydown",this.onKeyDown,{passive:!1}),window.addEventListener("keyup",this.onKeyUp),window.addEventListener("blur",this.onBlur),window.addEventListener("deviceorientation",this.onDeviceOrientation)}createEmptyState(){return{throttle:0,brake:0,steer:0,pitch:0,lean:0,hopHeld:!1,hopJustReleased:!1,hopCharge:0,pumpHeld:!1,barspinPressed:!1,tabletopHeld:!1,noHandHeld:!1,cameraTogglePressed:!1,checkpointPressed:!1,restartPressed:!1,setMarkerPressed:!1,gotoMarkerPressed:!1,pausePressed:!1,usingGamepad:!1,tiltAngleDeg:0}}calibrateTilt(){this.tiltBaseline=this.currentTiltRaw}setTiltEnabled(t){if(this.tiltEnabled=t,t){this.calibrateTilt();const e=DeviceOrientationEvent;typeof(e==null?void 0:e.requestPermission)=="function"&&e.requestPermission().catch(()=>{})}}getLastState(){return this.lastState}poll(t,e){var z,H;const n=this.createEmptyState(),i=e.steeringSensitivity,r=this.keys.has("KeyW")?1:0,a=this.keys.has("KeyS")?1:0,o=this.keys.has("KeyA")?1:0,l=this.keys.has("KeyD")?1:0,c=this.keys.has("ArrowDown")||this.keys.has("KeyK")?1:0,d=this.keys.has("ArrowUp")||this.keys.has("KeyI")?1:0,f=this.keys.has("ArrowLeft")||this.keys.has("KeyJ")?1:0,h=this.keys.has("ArrowRight")||this.keys.has("KeyL")?1:0;let u=Math.max(r,this.touch.throttle),m=Math.max(a,this.touch.brake);const v=o-l,p=v===0?5.2:Math.sign(v)!==Math.sign(this.keySteer)&&this.keySteer!==0?6.2:2.85;this.keySteer+=Math.max(-p*t,Math.min(p*t,v-this.keySteer));const g=Math.abs(this.keySteer);let b=Math.sign(this.keySteer)*(.36*g+.64*g*g);const x=Math.abs(this.touch.steer),y=Math.sign(this.touch.steer)*(.52*x+.48*x*x);if(Math.abs(y)>Math.abs(b)&&(b=y),this.tiltEnabled&&e.tiltSteering&&Math.abs(this.currentTiltSteer)>.05){const N=Math.abs(this.currentTiltSteer);b=Math.sign(this.currentTiltSteer)*(.52*N+.48*N*N)}let C=c-d;Math.abs(this.touch.pitch)>Math.abs(C)&&(C=this.touch.pitch);const w=f-h,S=w===0?8.5:7;this.keyLean+=Math.max(-S*t,Math.min(S*t,w-this.keyLean));let A=this.keyLean;Math.abs(this.touch.lean)>Math.abs(A)&&(A=this.touch.lean);let _=this.keys.has("Space")||this.touch.hopHeld,M=this.keys.has("ShiftLeft")||this.keys.has("ShiftRight")||this.touch.pumpHeld,T=this.justPressed.has("KeyF")||this.touch.barspinQueued;this.touch.barspinQueued=!1;let F=this.keys.has("KeyG")||this.touch.tabletopHeld,B=this.keys.has("KeyH")||this.touch.noHandHeld;n.cameraTogglePressed=this.justPressed.has("KeyC"),n.checkpointPressed=this.justPressed.has("KeyR"),n.restartPressed=this.justPressed.has("Backspace"),n.setMarkerPressed=this.justPressed.has("KeyT"),n.gotoMarkerPressed=this.justPressed.has("KeyY"),n.pausePressed=this.justPressed.has("Escape")||this.justPressed.has("KeyP");const O=(navigator.getGamepads?navigator.getGamepads():[]).find(N=>N&&N.connected&&N.mapping==="standard");if(O){const N=(k,W=.14)=>Math.abs(k)<W?0:Math.sign(k)*((Math.abs(k)-W)/(1-W)),Q=N(O.axes[0]??0),X=N(O.axes[2]??0),et=N(O.axes[3]??0),lt=((z=O.buttons[7])==null?void 0:z.value)??0,vt=((H=O.buttons[6])==null?void 0:H.value)??0,I=k=>{var W;return!!((W=O.buttons[k])!=null&&W.pressed)},q=k=>I(k)&&!(this.prevGamepadButtons[k]??!1);(Math.abs(Q)>.01||lt>.05||vt>.05||Math.abs(X)>.01||Math.abs(et)>.01)&&(n.usingGamepad=!0),lt>u&&(u=lt),vt>m&&(m=vt);const tt=-Math.sign(Q)*(.52*Math.abs(Q)+.48*Q*Q);Math.abs(tt)>Math.abs(b)&&(b=tt),Math.abs(et)>Math.abs(C)&&(C=et),Math.abs(X)>Math.abs(A)&&(A=-X),et>.6?(this.rightStickDownCharge=Math.min(1,this.rightStickDownCharge+t*2.4),this.prevRightStickDown=!0):this.prevRightStickDown&&et<-.35?(n.hopJustReleased=!0,n.hopCharge=Math.max(.45,this.rightStickDownCharge),this.prevRightStickDown=!1,this.rightStickDownCharge=0):Math.abs(et)<.25&&(this.rightStickDownCharge=Math.max(0,this.rightStickDownCharge-t*3),this.rightStickDownCharge<=0&&(this.prevRightStickDown=!1)),I(0)&&(_=!0),I(4)&&(M=!0),q(2)&&(T=!0),I(1)&&(F=!0),(I(10)||I(11))&&(B=!0),q(3)&&(n.cameraTogglePressed=!0),q(5)&&(n.checkpointPressed=!0),q(9)&&(n.pausePressed=!0),this.prevGamepadButtons=O.buttons.map(k=>!!(k!=null&&k.pressed))}return _?this.hopCharge=Math.min(1,this.hopCharge+t*2.6):this.prevHopHeld?(n.hopJustReleased=!0,n.hopCharge=Math.max(.35,this.hopCharge),this.hopCharge=0):this.hopCharge=Math.max(0,this.hopCharge-t*5),this.prevHopHeld=_,n.throttle=Math.max(0,Math.min(1,u)),n.brake=Math.max(0,Math.min(1,m)),n.steer=Math.max(-1,Math.min(1,b*i)),n.pitch=Math.max(-1,Math.min(1,C)),n.lean=Math.max(-1,Math.min(1,A)),n.hopHeld=_,n.hopJustReleased||(n.hopCharge=this.hopCharge),n.pumpHeld=M,n.barspinPressed=T,n.tabletopHeld=F,n.noHandHeld=B,n.tiltAngleDeg=this.tiltBaseline!==null?this.currentTiltRaw-this.tiltBaseline:0,this.justPressed.clear(),this.lastState=n,n}dispose(){window.removeEventListener("keydown",this.onKeyDown),window.removeEventListener("keyup",this.onKeyUp),window.removeEventListener("blur",this.onBlur),window.removeEventListener("deviceorientation",this.onDeviceOrientation)}}const dn=12.5,Ta=s=>s.wheelRadius+.45,Ho=.92,Oh=.3,Vo=16.5,i2=1.22,s2=1.12,Jd=256,r2=17.5,Aa=.19,a2=dn/Jd,Te=(s,t,e)=>s<t?t:s>e?e:s,Ui=(s,t,e)=>{const n=Te((e-s)/(t-s),0,1);return n*n*(3-2*n)},zs=s=>{let t=(s+Math.PI)%(Math.PI*2);return t<0&&(t+=Math.PI*2),t-Math.PI};class o2{constructor(t,e){R(this,"state");R(this,"spec");R(this,"cb");R(this,"mode","both");R(this,"pitchVel",0);R(this,"slip",0);R(this,"yawRate",0);R(this,"load",1);R(this,"noContact",0);R(this,"prevHF",0);R(this,"prevHR",0);R(this,"prevValid",!1);R(this,"bumpAccum",0);R(this,"bumpTimer",0);R(this,"hopLock",0);R(this,"pumpGain",0);R(this,"pumpCooldown",0);R(this,"airStartY",0);R(this,"airFromHop",!1);R(this,"barspinDoneInAir",!1);R(this,"whipAwardedInAir",!1);R(this,"fatWhipAwardedInAir",!1);R(this,"whipVel",0);R(this,"tabletopTime",0);R(this,"tabletopAwarded",!1);R(this,"wobblePhase",0);R(this,"stoppieGrace",0);R(this,"offCourse",0);R(this,"ext",0);R(this,"prevSupport",0);R(this,"supportValid",!1);R(this,"airMaxY",0);R(this,"travel",0);R(this,"landSlope",0);R(this,"barspinBuffer",0);R(this,"spinVel",0);R(this,"spinDir",0);R(this,"spinHold",0);R(this,"spinNeedRelease",!1);R(this,"spinKeysTime",0);R(this,"spinsThisAir",0);R(this,"noHandTime",0);R(this,"noHandAwarded",!1);R(this,"flipCommitted",!1);this.spec=t,this.cb=e,this.state=this.createInitialState(0,0,0,0)}setSpec(t){this.spec=t}createInitialState(t,e,n,i){return{x:t,y:e,z:n,vx:0,vy:0,vz:0,yaw:i,pitch:0,roll:0,pitchVel:0,rollVel:0,yawVel:0,steerAngle:0,leanAngle:0,speed:0,wheelSpin:0,crankAngle:0,frontCompression:.2,rearCompression:.22,frontGrounded:!0,rearGrounded:!0,grounded:!0,surface:"dirt",groundPitch:0,groundRoll:0,airTime:0,airPeakHeight:0,groundHeightBelow:e,crouchAmount:0,hopCharge:0,manualActive:!1,manualTime:0,manualDist:0,stoppieActive:!1,stoppieTime:0,pivotMode:"center",barspinAngle:0,barspinActive:!1,whipAngle:0,tabletopAmount:0,flipAccumulator:0,spinAccumulator:0,spinAngle:0,noHandAmount:0,mudSplashIntensity:0,skidding:!1,pumping:!1,crashed:!1,crashReason:"",crashTimer:0,mudVisorAmount:0,weightShift:0,pedalCadence:0,brakeInput:0,suspensionVel:0,balance:0,trailS:0,onTrail:!0,sliding:0}}reset(t,e,n,i,r=0){this.state=this.createInitialState(t,e,n,i),this.state.speed=r,this.mode="both",this.pitchVel=0,this.slip=0,this.yawRate=0,this.load=1,this.noContact=0,this.prevValid=!1,this.bumpAccum=0,this.bumpTimer=0,this.hopLock=0,this.pumpGain=0,this.pumpCooldown=0,this.airStartY=e,this.airFromHop=!1,this.barspinDoneInAir=!1,this.barspinBuffer=0,this.whipAwardedInAir=!1,this.fatWhipAwardedInAir=!1,this.whipVel=0,this.tabletopTime=0,this.tabletopAwarded=!1,this.stoppieGrace=0,this.offCourse=0,this.ext=e-a2,this.supportValid=!1,this.airMaxY=e,this.travel=0}step(t,e,n){const i=this.state;if(i.mudVisorAmount>0&&(i.mudVisorAmount=Math.max(0,i.mudVisorAmount-t*(.09+Math.abs(i.speed)*.008))),i.crashed){this.stepCrashed(t,n);return}this.hopLock>0&&(this.hopLock-=t),this.pumpCooldown>0&&(this.pumpCooldown-=t),this.bumpTimer>0&&(this.bumpTimer-=t,this.bumpTimer<=0&&(this.bumpAccum=0)),i.leanAngle+=(e.lean-i.leanAngle)*Math.min(1,t*8.5);const r=Math.abs(e.steer)>.45&&Math.abs(e.lean)>.5&&e.steer*e.lean>0;this.spinKeysTime=r?this.spinKeysTime+t:0;const a=i.grounded&&e.pitch===0?-.35*e.brake*Ui(3,9,i.speed):0;if(i.weightShift+=(Te(-e.pitch+a,-1,1)-i.weightShift)*Math.min(1,t*9),i.brakeInput+=(e.brake-i.brakeInput)*Math.min(1,t*18),i.hopCharge=e.hopCharge,i.grounded?this.stepGround(t,e,n):this.stepAir(t,e,n),i.crashed||(i.barspinActive&&(i.barspinAngle+=t*15.5*this.spec.agility,i.barspinAngle>=Math.PI*2&&(i.barspinAngle=0,i.barspinActive=!1,!i.grounded&&!this.barspinDoneInAir&&(this.barspinDoneInAir=!0,this.cb.onTrick("BARSPIN",320,"#facc15")))),i.wheelSpin+=i.speed/Math.max(.2,this.spec.wheelRadius)*t,i.pedalCadence>.02&&(i.crankAngle+=(3.5+Math.abs(i.speed)*.5)*i.pedalCadence*t),this.collideObstacles(n),i.crashed))return;if(n.waterY!==void 0&&i.y<n.waterY-.25){this.triggerCrash("Went for a swim");return}i.trailS<0?(this.offCourse+=t,this.offCourse>2.5&&this.triggerCrash("Lost the trail")):this.offCourse=0;const o=n.bounds;(i.x<o.minX+6||i.x>o.maxX-6||i.z<o.minZ+6||i.z>o.maxZ-6)&&this.triggerCrash("Lost the trail")}stepGround(t,e,n){var at,ut;const i=this.state,r=this.spec,a=r.wheelbase,o=a*.5;let l=Math.sin(i.yaw),c=Math.cos(i.yaw),d=-c,f=l;const h=i.y+.45,u=n.sampleGround(i.x,i.z,h),m=this.noContact<.03,v=m?this.load:0;i.surface=u.surface,i.trailS=u.trailS,i.onTrail=u.onTrail;const p=this.travel,g=u.nx*d+u.nz*f;i.groundRoll=Math.asin(Te(g,-.75,.75));let b=i.speed;const x=Math.abs(b),y=this.mode==="rear",C=this.mode==="front",w=u.grip*r.grip;let S=m?-dn*Math.sin(p):0;const A=e.throttle>.05&&!C&&v>.2;if(A){const gt=Math.max(0,b/r.maxSpeed),_t=Math.max(0,1-gt*gt*.98),Ot=u.surface==="mud"?.6:1;S+=e.throttle*r.pedalPower*_t*Ot*Math.min(1,v)}const _=A&&b<r.maxSpeed*1.04?e.throttle:0;i.pedalCadence+=(_-i.pedalCadence)*Math.min(1,t*8),S-=.0052*b*x,S-=u.drag*(u.surface==="mud"?3.6:1.5)*b*Math.min(1.5,v+.2),i.skidding=!1;let M=0;if(e.brake>.03&&v>.1)if(b>.25){const gt=C?.62:y?.35:1;M=e.brake*r.brakePower*Math.min(1.15,w)*Math.min(1.3,v)*gt,C&&(M*=1-.55*Ui(.28,.56,i.groundPitch-i.pitch)),S-=M,e.brake>.8&&b>4.5&&this.mode==="both"&&(i.skidding=!0)}else S=0,b*=Math.max(0,1-t*12);if(i.pumping=e.pumpHeld,e.pumpHeld&&v>.3&&x>3){const gt=Math.sin(p);gt<-.04?(S+=-gt*8.5,this.pumpGain+=-gt*8.5*t,this.pumpGain>.55&&this.pumpCooldown<=0&&(this.cb.onPumpBoost(this.pumpGain),this.pumpGain=0,this.pumpCooldown=.7)):gt>.05&&(S-=gt*6,this.pumpGain=0)}else e.pumpHeld||(this.pumpGain=0);b+=S*t,b>r.maxSpeed*2.1&&(b=r.maxSpeed*2.1),b<-3&&(b=-3),Math.abs(b)<.02&&Math.abs(S)<.6&&e.throttle<.05&&(b=0);const T=b>=-.1?1:-1,F=1+.24*Math.abs(i.leanAngle),B=y?e.steer*.22:e.steer,V=1/(1+Math.max(0,x-5.5)*.03),O=Te(B*.68*V+i.leanAngle*(y?.72:.44),-1.1,1.1),z=12.8*w*(u.surface==="mud"?.75:1),H=Te(-g*Math.sign(O||1),-.3,.75),N=Math.max(2,z*Math.max(.15,v)*F+dn*Math.tan(H)*1.08),Q=1.78*r.agility,X=Math.min(Q*Math.min(1,x/2.6),N*1.04/Math.max(1.8,x)),et=O*X*T*(m?1:.12);this.yawRate+=(et-this.yawRate)*Math.min(1,t*(4.8+1.9*r.agility)),i.yaw+=this.yawRate*t,i.yawVel=this.yawRate;const lt=e.steer*.36/(1+x*.11)+i.leanAngle*.05;i.steerAngle+=(lt-i.steerAngle)*Math.min(1,t*7.2);const vt=b*Math.cos(p),I=l*vt+d*this.slip,q=c*vt+f*this.slip;l=Math.sin(i.yaw),c=Math.cos(i.yaw),d=-c,f=l;let tt=I*l+q*c;this.slip=I*d+q*f,this.slip+=dn*g*.9*t*Math.min(1,v+.2);const W=(i.skidding?3.2:12.5)*w*Math.abs(this.slip),it=(i.skidding?N*.5:N)*(m?1:.05),ft=Math.min(W,it);this.slip-=Math.sign(this.slip)*Math.min(Math.abs(this.slip),ft*t);const Mt=W>it*1.02?Te((W-it)/(it+1),0,1):0;i.sliding+=(Math.max(Mt,i.skidding?.7:0)-i.sliding)*Math.min(1,t*10),Mt>0&&(tt-=Math.sign(tt)*Math.min(Math.abs(tt),Mt*4.2*t)),b=tt/Math.max(.3,Math.cos(p)),i.vx=l*tt+d*this.slip,i.vz=c*tt+f*this.slip;const J=Math.hypot(i.vx,i.vz)*t;i.x+=i.vx*t,i.z+=i.vz*t;const Y=n.sampleGround(i.x+l*o,i.z+c*o,h),L=n.sampleGround(i.x-l*o,i.z-c*o,h),yt=Y.height,ct=L.height,xt=Math.atan2(yt-ct,a);if(i.groundHeightBelow=Math.max(yt,ct),this.prevValid&&J>1e-4&&m){const gt=Math.tan(p),_t=yt-(this.prevHF+gt*J),Ot=ct-(this.prevHR+gt*J);this.mode==="both"&&(_t<-.11&&_t/J<-1.1?this.mode="rear":Ot<-.11&&Ot/J<-1.1&&_t>-.05&&(this.mode="front"));const qt=Math.max(this.mode!=="rear"?_t:0,Ot*.6);if(qt>.035&&qt/J>1.15&&b>1.5&&(this.bumpAccum+=qt,this.bumpTimer=.18,b*=Math.max(.35,1-qt*1.25),i.frontCompression=Math.min(1,i.frontCompression+qt*2.4),(ut=(at=this.cb).onBump)==null||ut.call(at,qt),this.bumpAccum>.31&&b>4.2)){i.speed=b,this.triggerCrash(this.bumpAccum>.6?"Cased it":"Front wheel stopped dead");return}}this.prevHF=yt,this.prevHR=ct,this.prevValid=!0;const wt=-i.weightShift,Vt=e.pitch>.15;let Et=M;const U=(gt,_t,Ot)=>{const qt=Ho+Oh*wt;let ne=-Vo*Math.cos(qt+gt);const Qt=gt-xt;if(Vt&&!Ot){const Ve=2.4*e.pitch*r.agility*(1-Ui(.04,.34,Qt));ne+=Te(13*(Ve-_t),0,30);const qe=4.2*Math.exp(-i.manualTime/3.4)*(r.stability/1.2);ne+=Te(-15*(qt+gt-Math.PI/2)-4.5*_t,-qe,qe);const Ln=.4+Math.min(2.4,i.manualTime*.3);ne+=Ln*(Math.sin(this.wobblePhase*2.3)+.6*Math.sin(this.wobblePhase*5.1+1.3))}return e.throttle>.1&&b<r.maxSpeed&&Qt<.9&&Vt&&(ne+=3.5*e.throttle),ne-=26*e.brake,Ot&&(ne+=.92*Ui(1.5,6.5,b)*Vo*Math.cos(qt+gt)),ne-3*_t},E=(gt,_t)=>{const Ot=Ho+.14*Te(i.weightShift,0,1);let qt=-Vo*Math.cos(Ot+gt)+.82*Et*Math.sin(Ot+gt)-3.2*_t;if(e.pitch<-.15){const ne=6.5*Math.exp(-i.stoppieTime/3.5);qt+=Te(-14*(Ot+gt-(Math.PI/2-.14))-4*_t,-ne,ne)}return b<1.1&&(qt-=12),qt},Z=ct+Math.tan(this.travel)*a-yt>.32;if(this.mode==="both"&&(i.pitch=xt,this.pitchVel=0,m&&b>1.8&&(Vt&&!e.hopHeld&&!Z&&U(xt,0,!1)>0?this.mode="rear":e.pitch<-.15&&e.brake>.25&&b>2.6&&(Et=Math.max(M,e.brake*r.brakePower*.62*Math.min(1.15,w)),E(-xt,0)>0&&(this.mode="front")))),this.mode==="rear"){this.wobblePhase+=t*(1+i.manualTime*.1);const gt=Z;if(this.pitchVel+=U(i.pitch,this.pitchVel,gt)*t,i.pitch+=this.pitchVel*t,i.pitch<=xt)this.pitchVel<-1.5&&(i.frontCompression=Math.min(1,i.frontCompression+-this.pitchVel*.12)),i.pitch=xt,this.pitchVel=0,this.mode="both";else if(i.pitch-xt>i2&&!gt){i.speed=b,this.triggerCrash("Looped out");return}else b<1.2&&!gt&&(this.pitchVel-=14*t)}else if(this.mode==="front"){Et<.5&&e.brake>.05&&b>.25&&(Et=e.brake*r.brakePower*.62*Math.min(1.15,w)),Et*=1-.9*Ui(.28,.56,xt-i.pitch);const gt=E(-i.pitch,-this.pitchVel);if(this.pitchVel-=gt*t,i.pitch+=this.pitchVel*t,i.pitch>=xt)this.pitchVel>1.5&&(i.rearCompression=Math.min(1,i.rearCompression+this.pitchVel*.12)),i.pitch=xt,this.pitchVel=0,this.mode="both";else if(xt-i.pitch>s2){i.speed=b,this.triggerCrash("Over the bars");return}}i.pitchVel=this.pitchVel,i.groundPitch=xt;let ht=xt;if(this.mode==="rear"){const gt=n.sampleGround(i.x-l*(o+.35),i.z-c*(o+.35),h).height;ht=Math.atan2(ct-gt,.35)}else if(this.mode==="front"){const gt=n.sampleGround(i.x+l*(o-.35),i.z+c*(o-.35),h).height;ht=Math.atan2(yt-gt,.35)}const pt=i.pitch-xt;this.mode==="rear"&&pt>.1&&m&&!Z?(i.manualActive=!0,i.manualTime+=t,i.manualDist+=Math.abs(b)*t):i.manualActive&&(this.mode!=="rear"||pt<.04)&&(i.manualTime>=.6&&this.cb.onManualComplete(i.manualTime,i.manualDist),i.manualActive=!1,i.manualTime=0,i.manualDist=0),this.mode==="front"&&-pt>.1&&m?(i.stoppieActive=!0,i.stoppieTime+=t,this.stoppieGrace=.12):i.stoppieActive&&(this.stoppieGrace-=t,this.stoppieGrace<=0&&(i.stoppieTime>=.45&&this.cb.onStoppieComplete(i.stoppieTime),i.stoppieActive=!1,i.stoppieTime=0)),this.mode==="rear"&&!Z?i.balance=pt/(Math.PI/2-Ho-Oh-xt):this.mode==="front"?i.balance=pt/.5:i.balance+=(0-i.balance)*Math.min(1,t*12);const Rt=Math.sin(i.pitch)*o,kt=this.mode==="both"?(yt+ct)*.5:this.mode==="rear"?ct+Rt:yt-Rt,rt=this.supportValid?Te((kt-this.prevSupport)/t,-60,60):i.vy;this.prevSupport=kt,this.supportValid=!0;let K=kt-this.ext,dt=0;K>0&&(dt=Jd*K+r2*(rt-i.vy),dt<0&&(dt=0),dt>dn*9&&(dt=dn*9)),i.vy+=(dt-dn)*t,this.ext+=i.vy*t,K=kt-this.ext,K>Aa&&(this.ext=kt-Aa,i.vy<rt&&(i.vy=Math.min(rt,i.vy+2.2)),K=Aa,dt=Math.max(dt,dn*3)),this.load+=(dt/dn-this.load)*Math.min(1,t*26),K<-.015?this.noContact+=t:this.noContact=0,K>0&&(this.travel=ht),i.y=Math.max(kt,this.ext),i.speed=b;const St=Te(K/Aa,0,1),bt=e.hopHeld?.35+e.hopCharge*.65:e.pumpHeld?.6:0;if(i.crouchAmount+=(bt-i.crouchAmount)*Math.min(1,t*16),e.hopJustReleased&&this.hopLock<=0&&this.noContact<.09){const gt=r.hopPower*(.32+.27*e.hopCharge),_t=Math.max(i.vy,rt,0);i.vy=Math.max(gt,_t+gt*.45),this.ext=Math.max(this.ext,kt)+.02,i.y=this.ext,this.pitchVel=.9,this.hopLock=.3,this.cb.onHop(e.hopCharge),this.beginAir(!0);return}if(K<-.12||this.noContact>.075){this.beginAir(!1);return}i.suspensionVel=Te(this.load-1,-1,3);const Ct=u.surface==="rock"?Math.abs(Math.sin(i.x*2.7+i.z*2.3))*.14*Ui(1,6,x):0,Ut=M*.018;let It=.06+St*.82+i.crouchAmount*.25+Ut+Ct,Wt=.08+St*.84+i.crouchAmount*.27-Ut*.4+Ct;this.mode==="rear"?(It=.02,Wt+=.2):this.mode==="front"&&(Wt=.02,It+=.28),i.frontCompression+=(Te(It,0,1)-i.frontCompression)*Math.min(1,t*24),i.rearCompression+=(Te(Wt,0,1)-i.rearCompression)*Math.min(1,t*24);const G=this.yawRate*b,Tt=Te(-Math.atan2(G,dn)*.9+i.groundRoll*.55-i.leanAngle*.18,-.82,.82);i.roll+=(Tt-i.roll)*Math.min(1,t*7.5),i.whipAngle*=Math.exp(-12*t),this.whipVel=0,i.tabletopAmount*=Math.exp(-12*t),i.noHandAmount*=Math.exp(-14*t),i.frontGrounded=this.mode!=="rear",i.rearGrounded=this.mode!=="front",i.pivotMode=this.mode==="rear"?"rear":this.mode==="front"?"front":"center",i.airTime=0,u.surface==="mud"&&x>3?(i.mudSplashIntensity=Math.min(1,x/12),i.mudVisorAmount=Math.min(1,i.mudVisorAmount+t*.2*i.mudSplashIntensity)):i.mudSplashIntensity=0}beginAir(t){const e=this.state;e.manualActive&&e.manualTime>=.6&&this.cb.onManualComplete(e.manualTime,e.manualDist),e.stoppieActive&&e.stoppieTime>=.45&&this.cb.onStoppieComplete(e.stoppieTime),e.manualActive=!1,e.manualTime=0,e.manualDist=0,e.stoppieActive=!1,e.stoppieTime=0;const n=Ta(this.spec),i=Math.sin(e.pitch),r=Math.cos(e.pitch);e.x-=Math.sin(e.yaw)*n*i,e.z-=Math.cos(e.yaw)*n*i,e.y-=n*(1-r),e.grounded=!1,e.frontGrounded=!1,e.rearGrounded=!1,e.pivotMode="center",e.skidding=!1,e.pumping=!1,e.sliding=0,e.mudSplashIntensity=0,e.airTime=0,e.airPeakHeight=0,e.flipAccumulator=0,e.spinAccumulator=0,e.spinAngle=0,this.spinVel=0,this.spinDir=0,this.spinHold=0,this.spinNeedRelease=this.spinKeysTime>.35,this.spinsThisAir=0,this.noHandTime=0,this.noHandAwarded=!1,this.flipCommitted=!1,e.balance=0,this.airStartY=e.y,this.airMaxY=e.y,this.airFromHop=t,this.supportValid=!1,this.landSlope=e.groundPitch,this.barspinDoneInAir=!1,this.barspinBuffer=0,this.whipAwardedInAir=!1,this.fatWhipAwardedInAir=!1,this.whipVel=0,this.tabletopTime=0,this.tabletopAwarded=!1,this.mode="both",this.prevValid=!1,this.load=0}stepAir(t,e,n){const i=this.state,r=this.spec,a=r.wheelbase*.5,o=Ta(r);i.airTime+=t,i.vy-=dn*t;const l=Math.exp(-.035*t);i.vx*=l,i.vz*=l,i.x+=i.vx*t,i.y+=i.vy*t,i.z+=i.vz*t;const c=Math.hypot(i.vx,i.vz);i.speed=c,i.pedalCadence+=(0-i.pedalCadence)*Math.min(1,t*8),i.frontCompression+=(.04-i.frontCompression)*Math.min(1,t*9),i.rearCompression+=(.04-i.rearCompression)*Math.min(1,t*9),i.crouchAmount+=((e.hopHeld?.4:0)-i.crouchAmount)*Math.min(1,t*8);const d=(i.vy+Math.sqrt(Math.max(0,i.vy*i.vy+2*dn*Math.max(0,i.y-i.groundHeightBelow))))/dn;if(i.airTime+d>(this.airFromHop?1:.5)&&(this.flipCommitted=!0),Math.abs(e.pitch)>.08&&this.flipCommitted){const lt=7*r.agility;this.pitchVel+=(e.pitch*lt-this.pitchVel)*Math.min(1,t*9)}else if(Math.abs(e.pitch)>.08){const lt=zs(this.landSlope*.8+e.pitch*.4-i.pitch);this.pitchVel+=(Te(lt*6,-3.2,3.2)-this.pitchVel)*Math.min(1,t*7)}else{const lt=Te(Math.atan2(i.vy,Math.max(2,c))*.3,-.3,.3),vt=zs(this.landSlope*.8+lt-i.pitch),I=Math.abs(vt)<1.25,q=I?Te(vt*5.5,-3.2,3.2):0;this.pitchVel+=(q-this.pitchVel)*Math.min(1,t*(I?6:1.2))}const f=this.pitchVel*t;i.pitch+=f,i.pitchVel=this.pitchVel,i.flipAccumulator+=f,i.flipAccumulator>Math.PI*1.7?(i.flipAccumulator-=Math.PI*2,this.cb.onTrick("BACKFLIP",650,"#f43f5e")):i.flipAccumulator<-Math.PI*1.7&&(i.flipAccumulator+=Math.PI*2,this.cb.onTrick("FRONTFLIP",700,"#fb7185"));const h=this.spinDir!==0||this.spinHold>0;this.yawRate+=((h?0:e.steer*.75)-this.yawRate)*Math.min(1,t*6),i.yaw+=this.yawRate*t,i.steerAngle+=(e.steer*.4-i.steerAngle)*Math.min(1,t*10);const u=Math.sin(i.yaw),m=Math.cos(i.yaw),v=n.sampleGround(i.x,i.z,i.y+.5);i.groundHeightBelow=v.height,i.trailS=v.trailS;const p=i.y-v.height;p>i.airPeakHeight&&(i.airPeakHeight=p);const g=n.sampleGround(i.x+i.vx*.22,i.z+i.vz*.22,i.y+.5),b=Math.atan(-(g.nx*u+g.nz*m)/Math.max(.3,g.ny));this.landSlope+=(Te(b,-.7,.5)-this.landSlope)*Math.min(1,t*9),i.y>this.airMaxY&&(this.airMaxY=i.y);const x=Math.abs(e.steer)>.45&&Math.abs(e.lean)>.5&&e.steer*e.lean>0,y=x&&i.airTime>.04;if(this.spinHold=y?this.spinHold+t:0,x||(this.spinNeedRelease=!1),this.spinDir===0&&!this.spinNeedRelease&&this.spinHold>.07){const lt=I=>(i.vy+Math.sqrt(Math.max(0,i.vy*i.vy+2*dn*Math.max(0,I))))/dn;let vt=lt(p);for(let I=0;I<2;I++){const q=n.sampleGround(i.x+i.vx*vt,i.z+i.vz*vt,i.y+.5);vt=lt(i.y-q.height)}vt>Math.PI*2*1.12/(9.4*r.agility)&&(this.spinDir=Math.sign(e.lean))}if(this.spinDir!==0){const lt=Math.PI*2,vt=9.4*r.agility,I=i.spinAngle*this.spinDir/lt,q=(Math.floor(I+1e-4)+1-I)*lt,tt=Te(q*16,3.2,vt);this.spinVel+=(tt-this.spinVel)*Math.min(1,t*22);const k=this.spinVel*t;k>=q?(i.spinAngle=0,this.spinVel=0,this.spinDir=0,this.spinNeedRelease=!0,this.spinsThisAir+=1,this.awardSpin()):i.spinAngle+=this.spinDir*k,this.whipVel=0,i.whipAngle+=(0-i.whipAngle)*Math.min(1,t*12)}else{const vt=Ui(.02,.12,i.airTime)*Ui(.24,.62,Math.max(p,i.airPeakHeight)),I=Te(e.lean,-1,1);if(Math.abs(I)>.12&&!y){const q=I*1.64*vt,tt=I*i.whipAngle<-.08?1.65:1;this.whipVel+=((q-i.whipAngle)*136*tt-this.whipVel*14.5)*t}else{const q=i.vy<-.8&&p<1.8?1.55:1;this.whipVel+=(-i.whipAngle*146*q-this.whipVel*16.8)*t}i.whipAngle=Te(i.whipAngle+this.whipVel*t,-1.72,1.72),!this.whipAwardedInAir&&Math.abs(i.whipAngle)>.72&&i.airTime>.18&&Math.max(p,i.airPeakHeight)>.65&&(this.whipAwardedInAir=!0,this.cb.onTrick("WHIP",300,"#38bdf8")),!this.fatWhipAwardedInAir&&Math.abs(i.whipAngle)>1.42&&i.airTime>.22&&Math.max(p,i.airPeakHeight)>.75&&(this.fatWhipAwardedInAir=!0,this.cb.onTrick("90° WHIP",260,"#fbbf24"))}const C=Te(i.whipAngle/1.58,-1.06,1.06),w=this.spinDir!==0?-i.leanAngle*.42:-C*1.04-e.steer*.14;i.roll+=(w-i.roll)*Math.min(1,t*12.5);const S=e.noHandHeld&&p>.7&&i.airTime>.1&&!i.barspinActive?1:0;i.noHandAmount+=(S-i.noHandAmount)*Math.min(1,t*(S?11:14)),i.noHandAmount>.7&&(this.noHandTime+=t,!this.noHandAwarded&&this.noHandTime>.28&&(this.noHandAwarded=!0,this.cb.onTrick("NO-HANDER",380,"#c084fc"))),e.barspinPressed?this.barspinBuffer=.3:this.barspinBuffer>0&&(this.barspinBuffer-=t),this.barspinBuffer>0&&!i.barspinActive&&i.airTime>.06&&(i.barspinActive=!0,i.barspinAngle=0,this.barspinBuffer=0);const A=e.tabletopHeld&&p>.5?1:0;if(i.tabletopAmount+=(A-i.tabletopAmount)*Math.min(1,t*9),i.tabletopAmount>.7&&(this.tabletopTime+=t,!this.tabletopAwarded&&this.tabletopTime>.24&&(this.tabletopAwarded=!0,this.cb.onTrick("TABLETOP",350,"#a3e635"))),this.hopLock>.12)return;const _=Math.sin(i.pitch),M=Math.cos(i.pitch),T=o*(1-M),F=o*_+a*M,B=o*_-a*M,V=i.y+T+a*_,O=i.y+T-a*_,z=Math.min(V,O)+.5,H=n.sampleGround(i.x+u*F,i.z+m*F,z).height,N=n.sampleGround(i.x+u*B,i.z+m*B,z).height;if(M<.2&&i.y+o+M*.8<v.height+.15){this.triggerCrash("Landed on your head");return}if(V>H&&O>N||i.airTime<.1&&i.vy>-2.5)return;if(M<.1){this.triggerCrash("Landed upside down");return}const Q=(lt,vt)=>Math.atan2(vt-n.sampleGround(i.x+u*(lt-.35),i.z+m*(lt-.35),z).height,.35);let X=null,et=0;O<=N&&V-H>.3?(X="rear",et=Q(B,N)):V<=H&&O-N>.3&&(X="front",et=Q(F,H)),this.land(n,X,et)}land(t,e,n){const i=this.state,r=this.spec,a=r.wheelbase,o=a*.5,l=Ta(r);i.pitch=zs(i.pitch);const c=Math.sin(i.pitch),d=Math.cos(i.pitch),f=Math.sin(i.yaw),h=Math.cos(i.yaw);i.x+=f*l*c,i.z+=h*l*c,i.y+=l*(1-d);const u=t.sampleGround(i.x+f*o,i.z+h*o,i.y+.6).height,m=t.sampleGround(i.x-f*o,i.z-h*o,i.y+.6).height,v=Math.atan2(u-m,a),p=e?n:v,g=i.pitch-p,b=i.vx*f+i.vz*h,x=b*Math.cos(p)+i.vy*Math.sin(p),y=b*Math.sin(p)-i.vy*Math.cos(p);this.slip=i.vx*-h+i.vz*f;const C=i.airTime,w=i.airPeakHeight,S=this.airStartY-i.y,A=C>.26,_=r.stability;i.grounded=!0,i.airTime=0,i.groundPitch=v,this.travel=p,this.noContact=0,this.prevValid=!1,this.hopLock=.12,i.speed=Math.max(0,x),i.vy=Math.tan(p)*b-Math.min(y,7.5)*Math.cos(p),this.supportValid=!1,this.load=Te(1+y/3.2,1,5);const M=Te(y/11,0,1);if(i.frontCompression=Math.max(i.frontCompression,M),i.rearCompression=Math.max(i.rearCompression,M),i.flipAccumulator=0,e==="rear"||!e&&g>.07?(this.mode="rear",this.pitchVel=Math.min(this.pitchVel,0),i.y=m+Math.sin(i.pitch)*o):e==="front"||!e&&g<-.07?(this.mode="front",this.pitchVel=Math.max(this.pitchVel,0),i.y=u-Math.sin(i.pitch)*o):(this.mode="both",this.pitchVel=0,i.pitch=p,i.y=(u+m)*.5),i.pivotMode=this.mode==="rear"?"rear":this.mode==="front"?"front":"center",this.ext=i.y,!A){i.spinAngle=0,this.spinDir=0,this.spinVel=0;return}const T=12.5+_*2.2;if(y>T){this.triggerCrash(p>.5?"Cased it":"Landed too flat");return}if(g<-(.62+_*.16)&&y>3){this.triggerCrash("Over the bars");return}if(g>.86+_*.16&&y>3){this.triggerCrash("Looped out");return}const F=Math.abs(zs(i.spinAngle));i.whipAngle=Te(i.whipAngle+zs(i.spinAngle),-1.65,1.65),i.spinAngle=0,this.spinDir=0,this.spinVel=0,this.whipVel=0;const B=Math.abs(i.whipAngle)*.86+F*.4+Math.abs(this.slip)/Math.max(4,x)+i.tabletopAmount*.9;if(B>.85&&y>2.5){this.triggerCrash("Landed sideways");return}if(i.barspinActive||i.noHandAmount>.4){this.triggerCrash("Hands not on the bars");return}const V=S>1.2&&this.airMaxY-this.airStartY<.45&&!this.airFromHop,O=Math.abs(g);O<.24&&B<.3&&y<T*.72?(i.speed+=.9,this.cb.onLanding("stomped",y,w,C,V)):O<.5&&B<.5?this.cb.onLanding("clean",y,w,C,V):(i.speed*=.8,this.yawRate+=(Math.random()-.5)*1.2,this.cb.onLanding("sketchy",y,w,C,V))}collideObstacles(t){const e=this.state,n=t.obstacles;for(let i=0;i<n.length;i++){const r=n[i],a=e.x-r.x;if(a>6||a<-6)continue;const o=e.z-r.z;if(o>6||o<-6||e.y>r.maxY||e.y+1.5<r.minY)continue;const l=r.radius+.36,c=a*a+o*o;if(c>=l*l)continue;const d=Math.sqrt(c)||.01,f=a/d,h=o/d,u=-(e.vx*f+e.vz*h);if(u>5.5){this.triggerCrash(`Hit ${r.label}`);return}e.x=r.x+f*l,e.z=r.z+h*l,u>0&&(e.speed*=.6,this.slip*=.4)}}stepCrashed(t,e){const n=this.state;n.crashTimer+=t;const i=e.sampleGround(n.x,n.z,n.y+.6);if(n.vy-=dn*t,n.x+=n.vx*t,n.z+=n.vz*t,n.y+=n.vy*t,n.y<=i.height){n.y=i.height,n.vy<0&&(n.vy=0);const r=Math.pow(.08,t);n.vx*=r,n.vz*=r}n.speed=Math.hypot(n.vx,n.vz),n.pedalCadence=0,n.sliding=0,n.skidding=!1,n.mudSplashIntensity=0,n.balance=0}awardSpin(){const t=this.spinsThisAir;this.cb.onTrick(t>=3?"1080":t===2?"720":"360",450+t*250,"#22d3ee")}triggerCrash(t){const e=this.state;if(!e.crashed){if(!e.grounded)e.y+=Ta(this.spec)*(1-Math.cos(e.pitch));else{const n=e.speed*Math.cos(this.travel);e.vx=Math.sin(e.yaw)*n,e.vz=Math.cos(e.yaw)*n}e.crashed=!0,e.crashReason=t,e.crashTimer=0,e.barspinActive=!1,e.barspinAngle=0,e.spinAngle=0,e.noHandAmount=0,this.spinDir=0,this.spinVel=0,e.manualActive=!1,e.stoppieActive=!1,e.manualTime=0,e.stoppieTime=0,e.grounded=!0,e.pivotMode="center",e.pitch=zs(e.pitch)*.2,this.mode="both",this.cb.onCrash(t)}}}class l2{constructor(){R(this,"frames",[]);R(this,"sampleAccum",0);R(this,"sampleInterval",1/20);R(this,"maxFrames",3e3)}reset(){this.frames=[],this.sampleAccum=0}record(t,e,n){if(this.sampleAccum+=e,this.sampleAccum<this.sampleInterval)return;this.sampleAccum-=this.sampleInterval,this.frames.length>=this.maxFrames&&this.frames.shift();const i=a=>Math.round(a*1e3)/1e3,r=a=>Math.round(a*100)/100;this.frames.push({t:r(t),x:i(n.x),y:i(n.y),z:i(n.z),yaw:i(n.yaw),pitch:i(n.pitch),roll:i(n.roll),steer:r(n.steerAngle),lean:r(n.leanAngle),fc:r(n.frontCompression),rc:r(n.rearCompression),ws:r(n.wheelSpin),bs:r(n.barspinAngle),whip:r(n.whipAngle),tt:r(n.tabletopAmount),crouch:r(n.crouchAmount),spd:r(n.speed),gnd:n.grounded,crash:n.crashed,pm:n.pivotMode==="rear"?1:n.pivotMode==="front"?2:0,ca:r(n.crankAngle),wsf:r(n.weightShift),pc:r(n.pedalCadence),ct:n.crashed?r(n.crashTimer):0,sp:r(n.spinAngle),nh:r(n.noHandAmount)})}getFrames(){return this.frames}hasFrames(){return this.frames.length>=15}buildSavedReplay(t,e,n,i,r,a,o){const l=new Date,c=`${l.toLocaleDateString()} ${l.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}`;return{id:`rep_${Date.now()}`,zoneId:t,zoneName:e,bikeId:n,livery:{...i},dateStr:c,duration:Math.round(r*10)/10,score:Math.round(a),finished:o,frames:this.frames.slice()}}}function c2(s,t,e){if(s.length===0)return;if(t<=s[0].t){Hh(s[0],e);return}const n=s[s.length-1];if(t>=n.t){Hh(n,e);return}let i=0,r=s.length-1;for(;i+1<r;){const h=i+r>>1;s[h].t<=t?i=h:r=h}const a=s[i],o=s[r],l=Math.max(1e-4,o.t-a.t),c=Math.max(0,Math.min(1,(t-a.t)/l)),d=(h,u)=>h+(u-h)*c,f=(h,u)=>{let m=(u-h+Math.PI)%(Math.PI*2)-Math.PI;return m<-Math.PI&&(m+=Math.PI*2),h+m*c};e.x=d(a.x,o.x),e.y=d(a.y,o.y),e.z=d(a.z,o.z),e.yaw=f(a.yaw,o.yaw),e.pitch=f(a.pitch,o.pitch),e.roll=f(a.roll,o.roll),e.steerAngle=d(a.steer,o.steer),e.leanAngle=d(a.lean??0,o.lean??0),e.frontCompression=d(a.fc,o.fc),e.rearCompression=d(a.rc,o.rc),e.wheelSpin=d(a.ws,o.ws),e.barspinAngle=d(a.bs,o.bs),e.whipAngle=d(a.whip,o.whip),e.tabletopAmount=d(a.tt,o.tt),e.spinAngle=Math.abs((o.sp??0)-(a.sp??0))>3?a.sp??0:d(a.sp??0,o.sp??0),e.noHandAmount=d(a.nh??0,o.nh??0),e.crouchAmount=d(a.crouch,o.crouch),e.speed=d(a.spd,o.spd),e.grounded=a.gnd,e.crashed=a.crash,e.crashTimer=a.crash?d(a.ct??.5,o.crash?o.ct??.5:a.ct??.5):0,e.pivotMode=a.pm===1?"rear":a.pm===2?"front":"center",e.crankAngle=d(a.ca??0,o.ca??0),e.weightShift=d(a.wsf??0,o.wsf??0),e.pedalCadence=d(a.pc??0,o.pc??0),e.manualActive=a.pm===1,e.stoppieActive=a.pm===2,e.airTime=a.gnd?0:.5,e.vx=Math.sin(e.yaw)*e.speed,e.vz=Math.cos(e.yaw)*e.speed}function Hh(s,t){t.x=s.x,t.y=s.y,t.z=s.z,t.yaw=s.yaw,t.pitch=s.pitch,t.roll=s.roll,t.steerAngle=s.steer,t.leanAngle=s.lean??0,t.frontCompression=s.fc,t.rearCompression=s.rc,t.wheelSpin=s.ws,t.barspinAngle=s.bs,t.whipAngle=s.whip,t.tabletopAmount=s.tt,t.spinAngle=s.sp??0,t.noHandAmount=s.nh??0,t.crouchAmount=s.crouch,t.speed=s.spd,t.grounded=s.gnd,t.crashed=s.crash,t.crashTimer=s.crash?s.ct??.5:0,t.pivotMode=s.pm===1?"rear":s.pm===2?"front":"center",t.crankAngle=s.ca??0,t.weightShift=s.wsf??0,t.pedalCadence=s.pc??0,t.vx=Math.sin(t.yaw)*t.speed,t.vz=Math.cos(t.yaw)*t.speed}function zt(s,t){const e=Math.sin(s*127.1+t*311.7)*43758.5453123;return e-Math.floor(e)}function Be(s){const t=Math.sin(s*91.3458)*47453.5453;return t-Math.floor(t)}function Oi(s,t){const e=Math.floor(s),n=Math.floor(t),i=s-e,r=t-n,a=i*i*(3-2*i),o=r*r*(3-2*r),l=zt(e,n),c=zt(e+1,n),d=zt(e,n+1),f=zt(e+1,n+1);return l+(c-l)*a+(d-l)*o+(l-c-d+f)*a*o}function _n(s,t,e,n=4){let i=1,r=1/e,a=0,o=0;for(let l=0;l<n;l++)a+=(Oi(s*r+l*17.3,t*r-l*9.1)*2-1)*i,o+=i,i*=.5,r*=2.03;return a/o}function Tr(s,t,e,n=4){let i=1,r=1/e,a=0,o=0;for(let l=0;l<n;l++){const c=1-Math.abs(Oi(s*r+l*31.7,t*r+l*5.3)*2-1);a+=c*c*i,o+=i,i*=.5,r*=2.1}return a/o}function Ae(s,t,e){const n=Math.max(0,Math.min(1,(e-s)/(t-s)));return n*n*(3-2*n)}function Pe(s,t,e){return s<t?t:s>e?e:s}function rn(s,t,e){return s+(t-s)*e}function to(s){let t=s>>>0;return()=>{t|=0,t=t+1831565813|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function h2(s,t=!1){const e=s[0].index!==null,n=new Set(Object.keys(s[0].attributes)),i=new Set(Object.keys(s[0].morphAttributes)),r={},a={},o=s[0].morphTargetsRelative,l=new be;let c=0;for(let d=0;d<s.length;++d){const f=s[d];let h=0;if(e!==(f.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+d+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(const u in f.attributes){if(!n.has(u))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+d+'. All geometries must have compatible attributes; make sure "'+u+'" attribute exists among all geometries, or in none of them.'),null;r[u]===void 0&&(r[u]=[]),r[u].push(f.attributes[u]),h++}if(h!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+d+". Make sure all geometries have the same number of attributes."),null;if(o!==f.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+d+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(const u in f.morphAttributes){if(!i.has(u))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+d+".  .morphAttributes must be consistent throughout all geometries."),null;a[u]===void 0&&(a[u]=[]),a[u].push(f.morphAttributes[u])}if(t){let u;if(e)u=f.index.count;else if(f.attributes.position!==void 0)u=f.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+d+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,u,d),c+=u}}if(e){let d=0;const f=[];for(let h=0;h<s.length;++h){const u=s[h].index;for(let m=0;m<u.count;++m)f.push(u.getX(m)+d);d+=s[h].attributes.position.count}l.setIndex(f)}for(const d in r){const f=Vh(r[d]);if(!f)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+d+" attribute."),null;l.setAttribute(d,f)}for(const d in a){const f=a[d][0].length;if(f===0)break;l.morphAttributes=l.morphAttributes||{},l.morphAttributes[d]=[];for(let h=0;h<f;++h){const u=[];for(let v=0;v<a[d].length;++v)u.push(a[d][v][h]);const m=Vh(u);if(!m)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+d+" morphAttribute."),null;l.morphAttributes[d].push(m)}}return l}function Vh(s){let t,e,n,i=-1,r=0;for(let c=0;c<s.length;++c){const d=s[c];if(t===void 0&&(t=d.array.constructor),t!==d.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(e===void 0&&(e=d.itemSize),e!==d.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=d.normalized),n!==d.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(i===-1&&(i=d.gpuType),i!==d.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=d.count*e}const a=new t(r),o=new Ue(a,e,n);let l=0;for(let c=0;c<s.length;++c){const d=s[c];if(d.isInterleavedBufferAttribute){const f=l/e;for(let h=0,u=d.count;h<u;h++)for(let m=0;m<e;m++){const v=d.getComponent(h,m);o.setComponent(h+f,m,v)}}else a.set(d.array,l);l+=d.count*e}return i!==void 0&&(o.gpuType=i),o}const Gh=new se,Wa=new Le,Xa=new tn,Qd=new D,tu=new D;function qa(s,t,e,n=0,i=0,r=0,a=1,o=a,l=a){return Xa.set(n,i,r),Wa.setFromEuler(Xa),new se().compose(Qd.set(s,t,e),Wa,tu.set(a,o,l))}function Me(s,t,e){const n=s.index?s.toNonIndexed():s.clone();e&&n.applyMatrix4(e);const i=t instanceof At?t:new At(t),r=n.attributes.position.count,a=new Float32Array(r*3);for(let o=0;o<r;o++)a[o*3]=i.r,a[o*3+1]=i.g,a[o*3+2]=i.b;return n.setAttribute("color",new Ue(a,3)),n.deleteAttribute("uv"),n.deleteAttribute("normal"),n}function Xe(s){const t=h2(s,!1);t.computeVertexNormals();for(const e of s)e.dispose();return t}function eu(s,t,e){const n=s.index?s.toNonIndexed():s,i=n.attributes.position;for(let r=0;r<i.count;r++){const a=i.getX(r),o=i.getY(r),l=i.getZ(r),c=Math.round(a*53.1)*7.13+Math.round(o*53.1)*3.71+Math.round(l*53.1)*1.93+e;i.setXYZ(r,a+(zt(c,1.7)-.5)*t,o+(zt(c,5.3)-.5)*t,l+(zt(c,9.1)-.5)*t)}return n}const Bn=Math.PI*2;class Mi{constructor(t=new At(1,1,1)){R(this,"pos",[]);R(this,"col",[]);this.base=t}tri(t,e,n,i,r,a=r,o=r){const l=e[0]-t[0],c=e[1]-t[1],d=e[2]-t[2],f=n[0]-t[0],h=n[1]-t[1],u=n[2]-t[2],m=c*u-d*h,v=d*f-l*u,p=l*h-c*f,g=m*(t[0]-i[0])+v*(t[1]-i[1])+p*(t[2]-i[2])<0,b=g?[t,n,e]:[t,e,n],x=g?[r,o,a]:[r,a,o];for(let y=0;y<3;y++){this.pos.push(b[y][0],b[y][1],b[y][2]);const C=Pe(x[y],0,1),w=1-C;this.col.push(this.base.r*C*(1-.1*w),this.base.g*C*(1-.02*w),this.base.b*C*(1+.08*w))}}spike(t,e,n,i,r,a=3,o=0){const l=e[0]-t[0],c=e[1]-t[1],d=e[2]-t[2],f=Math.hypot(l,c,d)||1,h=Math.abs(c)>f*.9?[1,0,0]:[0,1,0];let u=c*h[2]-d*h[1],m=d*h[0]-l*h[2],v=l*h[1]-c*h[0];const p=Math.hypot(u,m,v)||1;u/=p,m/=p,v/=p;const g=(c*v-d*m)/f,b=(d*u-l*v)/f,x=(l*m-c*u)/f,y=[];for(let w=0;w<a;w++){const S=o+w/a*Bn,A=Math.cos(S)*n,_=Math.sin(S)*n;y.push([t[0]+u*A+g*_,t[1]+m*A+b*_,t[2]+v*A+x*_])}const C=[t[0]+l*.2,t[1]+c*.2,t[2]+d*.2];for(let w=0;w<a;w++)this.tri(y[w],y[(w+1)%a],e,C,i,i,r)}tube(t,e,n=0){const i=t.map((r,a)=>{const o=[];for(let l=0;l<e;l++){const c=n+a*.5+l/e*Bn;o.push([r.c[0]+Math.sin(c)*r.r,r.c[1],r.c[2]+Math.cos(c)*r.r])}return o});for(let r=0;r<t.length-1;r++){const a=t[r],o=t[r+1],l=[(a.c[0]+o.c[0])/2,(a.c[1]+o.c[1])/2,(a.c[2]+o.c[2])/2];for(let c=0;c<e;c++){const d=(c+1)%e;this.tri(i[r][c],i[r][d],i[r+1][d],l,a.v,a.v,o.v),this.tri(i[r][c],i[r+1][d],i[r+1][c],l,a.v,o.v,o.v)}}}geo(){const t=new be;return t.setAttribute("position",new Jt(this.pos,3)),t.setAttribute("color",new Jt(this.col,3)),t}}function $a(s,t,e,n,i){const r=s.attributes.position,a=s.attributes.color;for(let o=0;o<r.count;o++){const l=Pe((r.getY(o)-t)/(e-t),0,1),c=n+(i-n)*l*l*(3-2*l),d=1-c;a.setXYZ(o,c*(1-.1*d),c*(1-.02*d),c*(1+.08*d))}return s}function br(s,t,e,n,i,r,a,o,l,c,d=.22){const f=Me(eu(new ci(s,0),s*d,t),16777215,qa(e,n,i,0,r,0,a,o,l));return $a(f,n-s*o*.9,n+s*o*.9,c*.64,c)}function Go(s,t,e,n,i,r,a){const o=e-n,l=zt(r,91.3)*Bn,c=zt(r,93.7)*Bn,d=m=>{const v=Pe((m-n*.6)/(e-n*.6),0,1),p=a.bend*v*v;return[Math.sin(l)*p,m,Math.cos(l)*p]},f=new Mi;for(let m=0;m<s;m++){const v=m/s,p=m===s-1,g=t*(1-v*.93)*(.92+zt(r+m,4.1)*.16),b=p?e-(n+o*v-i):o/s*(a.overlap-v*.3),x=n+o*v-i,y=d(x),C=d(x+b),w=zt(r,m+.5)*Bn,S=.7+.3*Math.pow(v,.8),A=[],_=[];for(let F=0;F<a.sides;F++){const B=w+(F+(zt(r+m*7,F+1.3)-.5)*.55)/a.sides*Bn,V=g*(.8+zt(r+m*5,F+2.9)*.38)*(1+a.asym*Math.cos(B-c));A.push([y[0]+Math.sin(B)*V,x-zt(r+m*3,F+7.7)*b*a.ragged,y[2]+Math.cos(B)*V]),_.push(Math.min(1,S*(.9+zt(r+m*11,F+5.1)*.2)))}const M=[y[0],x+b*.35,y[2]],T=[y[0],x+b*.12,y[2]];for(let F=0;F<a.sides;F++){const B=(F+1)%a.sides;f.tri(A[F],A[B],C,M,_[F],_[B],p?1:S*.6),m<a.caps&&f.tri(A[F],A[B],T,M,S*.56,S*.56,S*.4)}}const h=new Mi(new At(a.bark)),u=n+o*a.trunkTo;h.tube([{c:[0,-.3,0],r:t*.135,v:.62},{c:d(u),r:t*.04,v:1}],a.trunkSides,r);for(let m=0;m<a.stubs;m++){const v=zt(r+m,61.1)*Bn,p=n*(.5+.48*(m+.5)/a.stubs),g=t*(.3+zt(r+m,67.3)*.28);h.spike([0,p,0],[Math.sin(v)*g,p+g*(.25-zt(r+m,71.9)*.5),Math.cos(v)*g],t*.028,.95,.7)}return{foliage:Xe([f.geo()]),trunk:Xe([h.geo()]),radius:t*.14+.1,height:e}}const d2={sides:6,caps:2,overlap:1.7,bend:.5,asym:.22,stubs:3,ragged:.2,trunkSides:4,trunkTo:.3,bark:5913124},u2={sides:6,caps:1,overlap:1.85,bend:.3,asym:.12,stubs:2,ragged:.2,trunkSides:4,trunkTo:.3,bark:4862754},f2={sides:5,caps:2,overlap:1.3,bend:.4,asym:.2,stubs:1,ragged:.42,trunkSides:4,trunkTo:.9,bark:5981748};function p2(s,t){const e=s==="pine"?d2:s==="fir"?u2:f2,n=t?{...e,sides:5,caps:1,stubs:0,trunkSides:3}:e;return s==="pine"?Go(t?3:4,2,8.6,2.4,.2,11,n):s==="fir"?Go(t?3:6,1.8,12.5,1.7,.5,23,n):Go(t?3:5,1.5,7.4,1.8,.1,37,n)}function Wh(s,t,e,n,i,r=!1){let a=1/0,o=-1/0;for(const[,h,,u]of n)a=Math.min(a,h-u),o=Math.max(o,h+u);const l=n[0],c=r?[$a(Me(eu(new ci(l[3]*1.22,0),l[3]*.26,i+97),16777215,qa(0,(a+o)*.5,0,0,0,0,1.08,(o-a)/(l[3]*2.5),1.02)),a,o,.6,1)]:n.map(([h,u,m,v],p)=>br(v,i+p*5,h,u,m,p*1.3,1+zt(i,p)*.12,.8+zt(p,i)*.1,1,.8+.2*Pe((u+v-a)/(o-a),0,1))),d=new Mi(new At(e)),f=s*.05;if(d.tube([{c:[0,-.2,0],r:t*1.2,v:.5},{c:[f,s*.45,-f*.5],r:t*.85,v:1},{c:[l[0],s,l[2]],r:t*.5,v:.9}],r?3:4,i),!r&&n.length>1){const h=n[1];d.spike([f,s*.5,-f*.5],[h[0],h[1],h[2]],t*.5,1,.85)}return{foliage:Xe(c),trunk:Xe([d.geo()]),radius:t+.08,height:s+2}}const m2=[[.15,4.7,.05,1.3],[-.85,3.85,.45,1],[.9,3.6,-.4,.92],[-.1,5.7,-.1,.8]],g2=[[.1,2.05,0,1.15],[.8,1.55,.3,.85],[-.7,1.75,-.4,.8]];function nu(s,t=!1){switch(s){case"pine":case"fir":case"larch":return p2(s,t);case"birch":return Wh(4.4,.13,15328472,m2,41,t);case"juniper":return Wh(1.5,.2,7033920,g2,53,t);case"snag":{const e=new Mi(new At(9075304));e.tube([{c:[0,-.2,0],r:.25,v:.6},{c:[.12,3,-.06],r:.15,v:.92},{c:[-.08,6,.1],r:.05,v:1}],4,.4);const n=[[3.9,.3,1.5,.5],[4.8,2.6,1.15,.6],[3,4.4,.95,-.15],[2.2,1.5,.6,-.25],[5.3,5.4,.7,.7],[4.3,3.6,.85,.1]];for(const[i,r,a,o]of n)e.spike([.05,i,0],[Math.sin(r)*a,i+a*o,Math.cos(r)*a],.045,.9,1);return{foliage:null,trunk:Xe([e.geo()]),radius:.3,height:6}}case"bush":return{foliage:Xe([br(.62,61,0,.36,0,0,1,.8,1,.92,.3),br(.44,67,.5,.3,.2,1,1.05,.9,.95,1,.3),br(.38,71,-.42,.24,-.27,2,1.1,.72,1,.84,.3)]),trunk:null,radius:0,height:.9};case"sage":{const e=new Mi;for(let n=0;n<6;n++){const i=n/6*Bn+zt(n,31)*.9,r=.08+zt(n,37)*.2,a=.42+zt(n,41)*.3,o=Math.sin(i)*r,l=Math.cos(i)*r;e.spike([o,.12,l],[o*2.1,a,l*2.1],.035,.55,1,3,n)}return{foliage:Xe([br(.42,73,0,.17,0,0,1.25,.62,1.05,.88,.3),e.geo()]),trunk:null,radius:0,height:.5}}case"yucca":{const e=new Mi;for(let n=0;n<16;n++){const i=n>=10,r=(i?(n-10)/6:n/10)*Bn+zt(n,3)*.5,a=i?.22+zt(n,5)*.25:.7+zt(n,5)*.55,o=i?.78+zt(n,9)*.18:.6+zt(n,9)*.3,l=Math.sin(r)*.06,c=Math.cos(r)*.06;e.spike([l,.02,c],[Math.sin(r)*Math.sin(a)*o,.02+Math.cos(a)*o,Math.cos(r)*Math.sin(a)*o],i?.05:.065,.5,i?1:.78+zt(n,7)*.2,3,n)}return{foliage:Xe([e.geo()]),trunk:null,radius:0,height:.9}}case"fern":{const e=new Mi;for(let n=0;n<7;n++){const i=n/7*Bn+zt(n,1)*.6,r=.62+zt(n,2)*.4,a=.3+zt(n,4)*.2,o=Math.cos(i),l=Math.sin(i),c=(p,g,b)=>[o*p-l*b,g,l*p+o*b],d=.82+zt(n,5)*.18,f=[o*r*.5,-1,l*r*.5],h=c(.02,.03,-.035),u=c(.02,.03,.035),m=c(r*.58,a,.15),v=c(r*.58,a,-.15);e.tri(h,u,m,f,.45,.45,d*.85),e.tri(h,m,v,f,.45,d*.85,d*.85),e.tri(v,m,c(r,a*.42,0),f,d*.85,d*.85,d)}return{foliage:Xe([e.geo()]),trunk:null,radius:0,height:.4}}}}function v2(s){return nu(s,!0)}function Wo(s){const t=new Mi,e=s===2?6:s===1?4:5,n=zt(s,2.2)*Bn,i=(c,d,f,h)=>{const u=[];for(let m=0;m<e;m++){const v=(m+(zt(s*3+c,m+.7)-.5)*.6)/e*Bn+c*.35,p=d*(.8+zt(s*5+c,m+3.3)*.4);u.push([Math.sin(v)*p*1.15+c*.06,f+Math.cos(v-n)*h*d,Math.cos(v)*p*.95])}return u},r=(c,d,f,h,u)=>{const m=[0,(c[0][1]+d[0][1])/2,0];for(let v=0;v<e;v++){const p=(v+1)%e,g=.9+zt(s*7+u,v+9.1)*.2;t.tri(c[v],c[p],d[p],m,f*g,f*g,h*g),t.tri(c[v],d[p],d[v],m,f*g,h*g,h*g)}},a=i(0,1.08,-.5,0),o=[0,-1,0];if(s===3){const c=i(1,.92,.5,.2);r(a,c,.6,.92,0);const d=[.22,.88,-.12];for(let f=0;f<e;f++)t.tri(c[f],c[(f+1)%e],d,o,.9,.9,1);t.spike([.75,-.2,.55],[1,.42,.72],.34,.5,.92,3,.4)}else{const c=i(1,1,.26,.1),d=i(2,s===2?.66:.6,.84,.16);r(a,c,.6,.84,0),r(c,d,.76,.97,1);for(let f=1;f<e-1;f++)t.tri(d[0],d[f],d[f+1],o,1,.96,1);if(s===2){const f=[-1.25,-.4,.5],h=[-.7,-.4,1.05],u=[-.55,-.4,.3],m=[-1.05,.28,.55],v=[-.72,.36,.86],p=[-.62,.3,.42],g=[-.8,0,.6],b=[f,h,u],x=[m,v,p];for(let y=0;y<3;y++){const C=(y+1)%3;t.tri(b[y],b[C],x[C],g,.5,.5,.84),t.tri(b[y],x[C],x[y],g,.5,.84,.84)}t.tri(m,v,p,g,1)}}const l=t.geo();return l.computeVertexNormals(),l}function b2(){const s=[],t=[];for(let i=0;i<5;i++){const r=i/5*Math.PI*2+zt(i,11)*.8,a=i%2===0&&i<4,o=a?.05+zt(i,13)*.08:.1+zt(i,13)*.14,l=a?.34+zt(i,17)*.12:.15+zt(i,17)*.11,c=a?.028:.042,d=Math.sin(r)*.06,f=Math.cos(r)*.06,h=Math.cos(r)*c,u=-Math.sin(r)*c,m=[d-h,0,f-u],v=[d+h,0,f+u],p=[d+Math.sin(r)*o,l,f+Math.cos(r)*o];s.push(...m,...v,...p,...v,...m,...p);const g=.56,b=a?1:.86;for(let x=0;x<2;x++)t.push(g,g,g*1.04,g,g,g*1.04,b,b,b)}const e=new be;e.setAttribute("position",new Jt(s,3)),e.setAttribute("color",new Jt(t,3));const n=new Float32Array(s.length);for(let i=1;i<n.length;i+=3)n[i]=1;return e.setAttribute("normal",new Ue(n,3)),e}function x2(){const s=new Mi;s.spike([0,0,0],[.012,.25,0],.011,.2,.3),s.spike([.004,.09,0],[.085,.17,.03],.008,.22,.3);const t=$a(Me(new Ja(.055,0),16777215,qa(.012,.26,0,.25,.4,0,1,.6,1)),.225,.29,.6,1),e=$a(Me(new oc(.028,.06,3,1),16777215,qa(.09,.19,.032,0,0,-.5)),.16,.22,.62,.95);return Xe([t,e,s.geo()])}class ts{constructor(){R(this,"mats",[]);R(this,"cols",[]);R(this,"count",0)}add(t,e,n,i,r,a,o,l,c=0,d=0){Xa.set(c,i,d),Wa.setFromEuler(Xa),Gh.compose(Qd.set(t,e,n),Wa,tu.set(r,a,o));for(let f=0;f<16;f++)this.mats.push(Gh.elements[f]);l?this.cols.push(l.r,l.g,l.b):this.cols.push(1,1,1),this.count++}build(t,e,n,i){if(this.count===0)return null;const r=new nc(t,e,this.count);return r.instanceMatrix.array.set(this.mats),r.instanceColor=new Oa(new Float32Array(this.cols),3),r.castShadow=n,r.receiveShadow=i,r.matrixAutoUpdate=!1,r.computeBoundingSphere(),r}}const Xo=new At;function Ea(s,t,e=.1){Xo.setHex(s[Math.floor(t*s.length)%s.length]);const n=1-e+zt(t*91.7,3.3)*e*2;return Xo.multiplyScalar(n),Xo}function Xh(s,t){let e=0;for(const i of s)e+=i.weight;let n=0;for(const i of s)if(n+=i.weight/e,t<=n)return i;return s[s.length-1]}function y2(s,t,e,n,i,r,a,o){const l=to(i*7919+13),c=e.bounds,d=[],f=(O,z,H)=>{for(const N of a){const Q=O-N.x,X=z-N.z,et=N.r+H;if(Q*Q+X*X<et*et)return!0}return!1},h=new Ce({vertexColors:!0,roughness:.9,metalness:0,flatShading:!0}),u=new Ce({vertexColors:!0,roughness:.95,metalness:0,flatShading:!0}),m=new Ce({vertexColors:!0,roughness:.92,metalness:0,flatShading:!0});gr(h,.02,d,.02),gr(u,.02,d);const v=new Ce({vertexColors:!0,roughness:.9,metalness:0,flatShading:!0});gr(v,.085,d,.06);const p=new Map,g=new Map,b=(O,z)=>{const H=z?`${O}:far`:O;let N=p.get(H);return N||(N=z?v2(O):nu(O),p.set(H,N),g.set(H,{foliage:new ts,trunk:new ts})),{geo:N,batch:g.get(H)}},x=(O,z,H,N,Q,X,et,lt,vt=!1)=>{const{geo:I,batch:q}=b(O,vt),tt=et*37.7,k=Q*(.9+zt(z,N)*.25),W=I.radius>0?.05:.12,it=(zt(N,z)-.5)*W,ft=(zt(z*2,N*3)-.5)*W;I.foliage&&q.foliage.add(z,H,N,tt,Q,k,Q,Ea(X,et,.12),it,ft),I.trunk&&q.trunk.add(z,H,N,tt,Q,k,Q,void 0,it,ft),lt&&I.radius>0&&r.push({x:z,z:N,radius:I.radius*Q,minY:H-.5,maxY:H+I.height*k,label:O==="snag"?"a dead tree":"a tree"})},y=5.4;for(let O=c.minX+4;O<c.maxX-4;O+=y)for(let z=c.minZ+4;z<c.maxZ-4;z+=y){const H=l(),N=l(),Q=l(),X=O+(H-.5)*y*.95,et=z+(N-.5)*y*.95,lt=_n(X+i*11,et-i*5,n.groveScale,3)-n.groveBias;if(lt<0||Q>n.treeDensity*Pe(.35+lt*2.6,0,1))continue;const vt=t.locate(X,et,50);let I=!1;const q=!vt||vt.dist>45;if(q&&Q>n.treeDensity*.7)continue;if(vt){const ft=t.halfWidthAt(vt);if(vt.dist<ft+3.1)continue;I=vt.dist<ft+22}if(f(X,et,3)||e.slopeAt(X,et)>.95)continue;const k=e.naturalHeight(X,et);if(o!==void 0&&k<o+.5||n.terrain.snowLine!==void 0&&k>n.terrain.snowLine+26)continue;const W=Xh(n.trees,l()),it=.72+l()*.68;x(W.kind,X,k-.12,et,it,W.tint,l(),I,q)}const C=[Wo(1),Wo(2),Wo(3)],w=[new ts,new ts,new ts],S=4.2;for(let O=c.minX+20;O<c.maxX-20;O+=S)for(let z=c.minZ+20;z<c.maxZ-20;z+=S){const H=l(),N=l(),Q=l(),X=O+(H-.5)*S,et=z+(N-.5)*S,lt=t.locate(X,et,50);if(!lt)continue;const vt=t.halfWidthAt(lt);if(lt.dist<vt+1||lt.dist>52||f(X,et,1.5))continue;const I=e.naturalHeight(X,et);if(o!==void 0&&I<o+.3)continue;const q=e.slopeAt(X,et);if(Q<n.understoryDensity*.22&&q<.8&&n.understory.length){const tt=Xh(n.understory,l());x(tt.kind,X,I-.04,et,.7+l()*.7,tt.tint,l(),!1)}else if(Q>1-n.rockDensity*.16){const tt=Math.floor(l()*3),k=.22+l()*l()*.75;w[tt].add(X,I-k*.12,et,l()*6.28,k*(.8+l()*.6),k*(.7+l()*.5),k,Ea(n.rockTint,l(),.1))}}const A=15;for(let O=c.minX+10;O<c.maxX-10;O+=A)for(let z=c.minZ+10;z<c.maxZ-10;z+=A){const H=l(),N=l();if(l()>n.boulderDensity*.5)continue;const X=O+(H-.5)*A,et=z+(N-.5)*A,lt=t.locate(X,et,30),vt=1.1+l()*l()*2.6;let I=!1;if(lt){const k=t.halfWidthAt(lt);if(lt.dist<k+2.4+vt)continue;I=lt.dist<k+24}if(f(X,et,2+vt))continue;const q=e.naturalHeight(X,et);if(o!==void 0&&q<o)continue;const tt=Math.floor(l()*3);w[tt].add(X,q-vt*.25,et,l()*6.28,vt*(.9+l()*.5),vt*(.75+l()*.5),vt,Ea(n.rockTint,l(),.08)),I&&r.push({x:X,z:et,radius:vt*.82,minY:q-1,maxY:q+vt*.85,label:"a boulder"})}const _=new ts,M=new ts;if(n.grassDensity>0)for(let O=2;O<t.length-1;O+=.9){const z=t.poseAt(O),H=Math.round(8*n.grassDensity+l()*3);for(let N=0;N<H;N++){const Q=l()<.5?-1:1,X=z.halfW+.15+l()*l()*11,et=z.x+z.rx*Q*X+(l()-.5)*.9,lt=z.z+z.rz*Q*X+(l()-.5)*.9,vt=e.sample(et,lt);if(vt.onTrail||o!==void 0&&vt.height<o+.1||f(et,lt,.2))continue;const I=.65+l()*.75;_.add(et,vt.height-.02,lt,l()*6.28,I,I*(.8+l()*.7),I,Ea(n.grassTint,l(),.14))}}if(n.flowerDensity>0&&n.flowerColors.length)for(let O=6;O<t.length-4;O+=7){if(l()>n.flowerDensity*.75)continue;const z=t.poseAt(O+l()*5),H=l()<.5?-1:1,N=z.halfW+.9+l()*8,Q=z.x+z.rx*H*N,X=z.z+z.rz*H*N,et=new At(n.flowerColors[Math.floor(l()*n.flowerColors.length)]),lt=8+Math.floor(l()*16),vt=.8+l()*1.8;for(let I=0;I<lt;I++){const q=l()*6.28,tt=Math.sqrt(l())*vt,k=Q+Math.cos(q)*tt,W=X+Math.sin(q)*tt,it=e.sample(k,W);if(it.trailDist<z.halfW+.5&&it.trailS>=0||o!==void 0&&it.height<o+.1||f(k,W,.2))continue;const ft=.8+l()*.9;M.add(k,it.height-.01,W,l()*6.28,ft,ft,ft,et)}}for(const[O,z]of g){const H=p.get(O),N=O.endsWith(":far"),Q=H.height>2&&!N;if(H.foliage){const X=z.foliage.build(H.foliage,H.height>2?h:v,Q,!0);X&&s.add(X)}if(H.trunk){const X=z.trunk.build(H.trunk,u,!N,!0);X&&s.add(X)}}w.forEach((O,z)=>{const H=O.build(C[z],m,!0,!0);H&&s.add(H)});const T=new Ce({vertexColors:!0,roughness:1,metalness:0});gr(T,.16,d);const F=_.build(b2(),T,!1,!0);F&&s.add(F);const B=new Ce({vertexColors:!0,roughness:.8,metalness:0,flatShading:!0});gr(B,.12,d);const V=M.build(x2(),B,!1,!0);return V&&s.add(V),{windMaterials:d}}const pc={uTime:{value:0}};function gr(s,t,e,n=0){s.onBeforeCompile=i=>{i.uniforms.uTime=pc.uTime,i.vertexShader=i.vertexShader.replace("#include <common>",`#include <common>
uniform float uTime;`).replace("#include <begin_vertex>",`#include <begin_vertex>
        #ifdef USE_INSTANCING
          vec3 wBase = instanceMatrix[3].xyz;
          vec3 wUp = instanceMatrix[1].xyz;
          float wS2 = max(dot(wUp, wUp), 0.0001);
          float wS = sqrt(wS2);
          float wPhase = wBase.x * 0.21 + wBase.z * 0.17;
          float wGust = 0.62 + 0.38 * sin(uTime * 0.9 - wBase.x * 0.19 - wBase.z * 0.12)
            * (0.6 + 0.4 * sin(uTime * 0.23 + wBase.x * 0.031 - wBase.z * 0.043));
          float wAmt = ${t.toFixed(3)} * max(0.0, position.y) * wS * wGust;
          float wAlong = 0.4 + 0.8 * sin(uTime * 1.7 + wPhase);
          float wAcross = 0.5 * cos(uTime * 1.3 + wPhase * 1.3);
          // World-space push (prevailing wind runs roughly +x), so yawed instances agree on it.
          vec3 wOff = vec3(0.86 * wAlong - 0.5 * wAcross, 0.0, 0.5 * wAlong + 0.86 * wAcross) * wAmt;
          wOff.y += sin(uTime * 4.1 + wPhase * 2.0 + position.x * 3.1 + position.z * 2.3 + position.y * 1.7)
            * ${n.toFixed(3)} * length(position.xz) * wS * wGust;
          transformed += vec3(dot(instanceMatrix[0].xyz, wOff), dot(wUp, wOff), dot(instanceMatrix[2].xyz, wOff)) / wS2;
        #endif`)},e.push(s)}const Qe=(s,t,e,n=0,i=0,r=0,a=1,o=a,l=a)=>new se().compose(new D(s,t,e),new Le().setFromEuler(new tn(n,i,r)),new D(a,o,l)),qh=[15226157,4034500,15911244,8115818,11832575,16052714,16748464,3107663];function _2(s,t,e,n,i){const r=to(n*131+7),a=[];for(const h of t.markers)h.kind==="finish"&&a.push({s:h.s-3,n:14},{s:h.s+6,n:8}),h.kind==="checkpoint"&&a.push({s:h.s+2,n:4});for(const h of t.feats)h.lipAt===void 0||h.peak<1.7||a.push({s:h.s0+h.len*.85,n:3+Math.floor(r()*3)});a.push({s:13,n:5});const o=[];for(const h of a)for(let u=0;u<h.n;u++){const m=r()<.5?-1:1,v=h.s+(r()-.5)*9,p=t.poseAt(v),g=p.halfW+5.4+r()*2.6,b=p.x+p.rx*m*g,x=p.z+p.rz*m*g,y=Math.atan2(p.x-b,p.z-x)+(r()-.5)*.5;o.push({x:b,y:e(b,x),z:x,yaw:y,shirt:qh[Math.floor(r()*qh.length)],h:.88+r()*.22}),i.push({x:b,z:x,r:1.3})}if(o.length===0)return;const l=15250572,c=Xe([Me(new Ee(.4,.56,.24),16777215,Qe(0,1.12,0)),Me(new Ee(.11,.5,.11),16777215,Qe(-.3,1.52,0,0,0,.5)),Me(new Ee(.11,.5,.11),16777215,Qe(.3,1.52,0,0,0,-.5))]),d=Xe([Me(new Ee(.15,.84,.17),2764083,Qe(-.11,.42,0)),Me(new Ee(.15,.84,.17),2764083,Qe(.11,.42,0)),Me(new ci(.15,0),l,Qe(0,1.58,0)),Me(new Ee(.1,.1,.1),l,Qe(-.43,1.76,0)),Me(new Ee(.1,.1,.1),l,Qe(.43,1.76,0))]),f=(h,u)=>{const m=new Ce({vertexColors:!0,roughness:.85,flatShading:!0});m.onBeforeCompile=b=>{b.uniforms.uTime=pc.uTime,b.vertexShader=b.vertexShader.replace("#include <common>",`#include <common>
uniform float uTime;`).replace("#include <begin_vertex>",`#include <begin_vertex>
          #ifdef USE_INSTANCING
            vec3 sBase = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
            float sPh = sBase.x * 1.7 + sBase.z * 2.3;
            transformed.y += abs(sin(uTime * (4.0 + fract(sPh) * 2.0) + sPh)) * 0.14;
          #endif`)};const v=new nc(h,m,o.length),p=new He,g=new At;return o.forEach((b,x)=>{p.position.set(b.x,b.y,b.z),p.rotation.set(0,b.yaw,0),p.scale.set(b.h,b.h,b.h),p.updateMatrix(),v.setMatrixAt(x,p.matrix),v.setColorAt(x,u?g.setHex(b.shirt):g.setRGB(1,1,1))}),v.castShadow=!0,v.receiveShadow=!0,v.matrixAutoUpdate=!1,v};s.add(f(c,!0),f(d,!1))}function M2(s,t,e,n,i){const r=to(i*977+3),a=[],o=[],l=[],c=[],d=new At(e.palette.trailRock),f=new At;for(const u of t.feats){if(u.kind==="rocks"){const m=Math.round(u.len*2.2);for(let v=0;v<m;v++){const p=u.s0+.8+r()*(u.len-1.6),g=t.poseAt(p),b=(r()*2-1)*(g.halfW+.5),x=t.poseAt(p,b),y=.14+r()*r()*.34,C=n(x.x,x.z);f.copy(d).multiplyScalar(.75+r()*.5);const w=r()<.5?new Ka(1,0):new ci(1,0);a.push(Me(w,f,Qe(x.x,C-y*.3,x.z,r()*.5,r()*6.3,r()*.5,y*(1+r()*.8),y*.42,y)))}}else if(u.kind==="roots"){const v=t.poseAt(u.s0+u.len/2).halfW+.6;for(let p=-1;p<u.len*.42+1;p++){let g=null;for(let b=-v;b<=v+.01;b+=.45){const x=(Math.PI/2+2*Math.PI*p-b*.55-Math.sin(b*.9)*.8)/2.4;if(x<.3||x>u.len-.3){g=null;continue}const y=t.poseAt(u.s0+x,b),C=new D(y.x,n(y.x,y.z)-.035,y.z);if(g){const w=new D().subVectors(C,g),S=w.length(),A=new se().compose(g.clone().addScaledVector(w,.5),new Le().setFromUnitVectors(new D(0,1,0),w.normalize()),new D(1,1,1));o.push(Me(new on(.05,.062,S*1.06,5,1),zt(p,b)>.5?5913892:6965804,A))}g=C}}}else if(u.kind==="mud"){const m=Math.round(u.len/3.2);for(let v=0;v<m;v++){const p=u.s0+2.5+(v+r()*.6)/m*(u.len-5),g=t.poseAt(p),b=t.poseAt(p,(r()*2-1)*g.halfW*.5),x=.7+r()*.9,y=new ac(x,7);y.rotateX(-Math.PI/2),l.push(Me(y,3812386,Qe(b.x,n(b.x,b.z)+.035,b.z,0,r()*6.3,0,1,1,.55+r()*.4)))}}if(u.kind==="ledge"||u.kind==="double"){const m=u.s0-16;if(m<20)continue;const v=t.poseAt(m);for(const p of[-1,1]){const g=t.poseAt(m,p*(v.halfW+1.3)),b=n(g.x,g.z);c.push(Me(new on(.035,.045,1.5,5,1),4863268,Qe(g.x,b+.7,g.z)));const x=g.yaw+Math.PI;c.push(Me(new Ee(.62,.62,.04),15909404,Qe(g.x,b+1.6,g.z,0,x,Math.PI/4)));const y=Math.sin(x)*.03,C=Math.cos(x)*.03;c.push(Me(new Ee(.09,.3,.02),1316378,Qe(g.x+y,b+1.66,g.z+C,0,x,0))),c.push(Me(new Ee(.09,.09,.02),1316378,Qe(g.x+y,b+1.42,g.z+C,0,x,0)))}}}const h=(u,m,v)=>{if(!u.length)return;const p=new Yt(Xe(u),m);p.castShadow=v,p.receiveShadow=!0,p.matrixAutoUpdate=!1,s.add(p)};h(a,new Ce({vertexColors:!0,roughness:.92,flatShading:!0}),!0),h(o,new Ce({vertexColors:!0,roughness:.9,flatShading:!0}),!1),h(l,new Ce({vertexColors:!0,roughness:.08,metalness:.35}),!1),h(c,new Ce({vertexColors:!0,roughness:.7,flatShading:!0}),!0)}class S2{constructor(t){R(this,"points");R(this,"uniforms",{uTime:{value:0},uCam:{value:new D},uDrift:{value:new D},uSize:{value:.07},uColor:{value:new At},uOpacity:{value:.7},uScale:{value:600}});const e=t.count,n=new Float32Array(e*3);for(let a=0;a<e;a++)n[a*3]=Be(a*3.1+.3),n[a*3+1]=Be(a*7.3+1.7),n[a*3+2]=Be(a*5.7+4.1);const i=new be;i.setAttribute("position",new Ue(n,3)),this.uniforms.uDrift.value.set(...t.drift),this.uniforms.uSize.value=t.size,this.uniforms.uColor.value.setHex(t.color),this.uniforms.uOpacity.value=t.opacity;const r=new Ye({uniforms:this.uniforms,transparent:!0,depthWrite:!1,vertexShader:`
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
      `});this.points=new kd(i,r),this.points.frustumCulled=!1,this.points.renderOrder=4}update(t,e){this.uniforms.uTime.value=t,this.uniforms.uCam.value.copy(e)}}class w2{constructor(t,e,n){R(this,"group",new ve);R(this,"birds",[]);const i=new be;i.setAttribute("position",new Jt([0,0,.14,0,0,-.14,.75,0,-.02],3)),i.computeVertexNormals();const r=new Hn({color:n,side:Sn});for(let a=0;a<e;a++){const o=t.pts[Math.floor(Be(a*9.7+2)*(t.pts.length-1))],l=new ve,c=new Yt(i,r),d=new Yt(i,r);d.scale.x=-1,l.add(c,d),l.scale.setScalar(1.3+Be(a*3.3)*.9),this.group.add(l),this.birds.push({root:l,l:c,r:d,radius:22+Be(a*5.1)*40,speed:(.16+Be(a*2.7)*.14)*(a%2?1:-1),phase:Be(a*8.3)*6.28,cx:o.x+(Be(a*4.4)-.5)*60,cz:o.z+(Be(a*6.6)-.5)*60,y:o.y+24+Be(a*1.9)*30})}}update(t){for(const e of this.birds){const n=e.phase+t*e.speed;e.root.position.set(e.cx+Math.cos(n)*e.radius,e.y+Math.sin(t*.4+e.phase)*2.5,e.cz+Math.sin(n)*e.radius),e.root.rotation.y=-n+(e.speed>0?Math.PI:0)+Math.PI/2;const i=Math.sin(t*7+e.phase)*.55;e.l.rotation.z=i,e.r.rotation.z=-i}}}function T2(s,t,e,n,i){var g;const r=[],a=[],o=[],l=new At(e.accent),c=new At(16052714),d=3.6,f=((g=t.markers.find(b=>b.kind==="finish"))==null?void 0:g.s)??t.length;let h=[];const u=()=>{if(h.length>=3)for(let b=0;b<h.length;b++){const x=h[b];if(r.push(Me(new on(.028,.034,1.25,5),2829875,Qe(x.x,x.y+.55,x.z))),b===0)continue;const y=h[b-1];for(const[C,w]of[[1.05,.085],[.62,.06]]){const S=(b+(C>1?0:1))%2===0?l:c,A=(x.x+y.x)/2,_=(x.z+y.z)/2,M=(x.y+y.y)/2+C-.07,T=(F,B,V,O,z,H)=>{a.push(F,B+w,V,F,B-w,V,O,z+w,H,O,z+w,H,F,B-w,V,O,z-w,H);for(let N=0;N<6;N++)o.push(S.r,S.g,S.b)};T(y.x,y.y+C,y.z,A,M,_),T(A,M,_,x.x,x.y+C,x.z)}}h=[]};for(let b=20;b<f-14;b+=d){const x=t.poseAt(b),y=t.pts[x.i].curv,C=t.markers.some(_=>(_.kind==="bridge"||_.kind==="kicker")&&Math.abs(_.s-b)<_.data.len/2+3);if(Math.abs(y)<.028||C){u();continue}const w=Math.sign(y)*(x.halfW+1.9),S=x.x+x.rx*w,A=x.z+x.rz*w;h.push({x:S,y:n(S,A),z:A})}if(u(),r.length===0)return;const m=new Yt(Xe(r),new Ce({vertexColors:!0,roughness:.8,flatShading:!0}));m.castShadow=!0,s.add(m);const v=new be;v.setAttribute("position",new Jt(a,3)),v.setAttribute("color",new Jt(o,3)),v.computeVertexNormals();const p=new Ce({vertexColors:!0,roughness:.7,side:Sn,flatShading:!0,emissive:i?e.accent:0,emissiveIntensity:i?.5:0});s.add(new Yt(v,p))}function A2(s,t,e,n){const i=[],r=[],a=[],o=[],l=new At(e),c=11;let d=0;for(let v=8;v<t.length-6;v+=c){const p=t.poseAt(v),g=d++%2===0?1:-1,b=g*(p.halfW+1.25),x=p.x+p.rx*b,y=p.z+p.rz*b,C=n(x,y),w=2.3;i.push(Me(new on(.035,.05,w,5),2762274,Qe(x,C+w/2,y)));const S=x-p.rx*g*.28,A=y-p.rz*g*.28;i.push(Me(new Ee(.04,.04,.62),2762274,Qe(S,C+w-.04,A,0,p.yaw+Math.PI/2,0)));const _=x-p.rx*g*.55,M=y-p.rz*g*.55;r.push(Me(new Ee(.2,.26,.2),16777215,Qe(_,C+w-.22,M,0,p.yaw,0)));const T=5.2,F=[0,.45,1],B=14,V=(z,H)=>{const N=T*F[z],Q=_+Math.cos(H)*N,X=M+Math.sin(H)*N,et=z===0?.62:z===1?.3:0;return[Q,n(Q,X)+.09,X,et]},O=z=>{a.push(z[0],z[1],z[2]),o.push(l.r*z[3],l.g*z[3],l.b*z[3])};for(let z=0;z<B;z++){const H=z/B*Math.PI*2,N=(z+1)/B*Math.PI*2,Q=V(0,0),X=V(1,H),et=V(1,N),lt=V(2,H),vt=V(2,N);O(Q),O(et),O(X),O(X),O(et),O(vt),O(X),O(vt),O(lt)}}if(i.length===0)return;const f=new Yt(Xe(i),new Ce({vertexColors:!0,roughness:.9,flatShading:!0}));s.add(f);const h=new Yt(Xe(r),new Hn({color:new At(e).multiplyScalar(3.2),fog:!1}));s.add(h);const u=new be;u.setAttribute("position",new Jt(a,3)),u.setAttribute("color",new Jt(o,3));const m=new Yt(u,new Hn({vertexColors:!0,transparent:!0,blending:Fa,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4,side:Sn}));m.renderOrder=3,s.add(m)}const E2=new D(0,1,0),C2=new D(0,0,1),$h=new D(1,1,1),Bs=(s,t,e,n=0,i=0,r=0,a=1,o=a,l=a)=>new se().compose(new D(s,t,e),new Le().setFromEuler(new tn(n,i,r)),new D(a,o,l));class R2{constructor(){R(this,"lit",[]);R(this,"glow",[]);R(this,"tris",0);R(this,"base",new se)}at(t,e,n,i=0){return this.base=Bs(t,e,n,0,i,0),this}add(t,e,n,i=!1){const r=Me(t,e,new se().multiplyMatrices(this.base,n));t.dispose(),this.tris+=r.attributes.position.count/3,(i?this.glow:this.lit).push(r)}box(t,e,n,i,r=0,a=0,o=0,l=0,c=0,d=0,f=!1){this.add(new Ee(t,e,n),i,Bs(r,a+e/2,o,c,l,d),f)}cyl(t,e,n,i,r,a=0,o=0,l=0,c=0,d=!1){this.add(new on(t,e,n,i),r,Bs(a,o+n/2,l,0,c,0),d)}tube(t,e,n,i,r,a,o,l,c=6,d=o){const f=new D(i-t,r-e,a-n),h=f.length(),u=new Le().setFromUnitVectors(E2,f.normalize()),m=new se().compose(new D((t+i)/2,(e+r)/2,(n+a)/2),u,$h);this.add(new on(d,o,h,c),l,m)}beam(t,e,n,i,r,a,o,l,c){const d=new D(i-t,r-e,a-n),f=d.length(),h=new Le().setFromUnitVectors(C2,d.normalize()),u=new se().compose(new D((t+i)/2,(e+r)/2,(n+a)/2),h,$h);this.add(new Ee(o,l,f),c,u)}gable(t,e,n,i,r=0,a=0,o=0,l=0){const c=new zd([new Pt(-t/2,0),new Pt(t/2,0),new Pt(0,e)]),d=new lc(c,{depth:n,bevelEnabled:!1});d.translate(0,0,-n/2),this.add(d,i,Bs(r,a,o,0,l,0))}rock(t,e,n,i,r,a=1,o=1,l=1,c=0){this.add(new Ka(t,0),e,Bs(n,i,r,c,c*1.7,c*.6,a,o,l))}ball(t,e,n,i,r,a=1,o=1,l=!1){this.add(new ci(t,a),e,Bs(n,i,r,0,0,0,1,o,1),l)}}class P2{constructor(t,e){R(this,"used",[]);R(this,"at",[]);R(this,"jumps");this.ctx=t,this.rng=e,this.jumps=t.trail.feats.filter(n=>n.kind==="table"||n.kind==="double"||n.kind==="ledge").map(n=>n.s0+n.len*.5)}clear(t,e,n){const i=this.ctx.trail,r=i.locate(t,e,n+14);return!r||r.dist>=i.halfWidthAt(r)+n}nearEnds(t,e,n){const i=this.ctx.trail,r=i.markers.find(l=>l.kind==="finish"),a=i.poseAt(0),o=i.poseAt(r?r.s:i.length);return Math.hypot(t-a.x,e-a.z)<26+n||Math.hypot(t-o.x,e-o.z)<30+n}free(t,e,n){for(const i of this.used)if(Math.hypot(i.x-t,i.z-e)<i.r+n)return!1;return!0}range(t,e,n){let i=this.ctx.heightAt(t,e),r=i;for(let a=0;a<8;a++){const o=a/8*Math.PI*2,l=this.ctx.heightAt(t+Math.cos(o)*n,e+Math.sin(o)*n);i=Math.min(i,l),r=Math.max(r,l)}return{lo:i,hi:r}}claim(t,e,n){this.used.push({x:t,z:e,r:n}),this.ctx.keepOut.push({x:t,z:e,r:n+1})}spot(t,e,n,i,r,a){const{trail:o,waterY:l}=this.ctx,c=Math.max(28,t),d=Math.min(o.length-34,e),f=[];for(let h=c;h<=d;h+=3){const u=o.pts[o.poseAt(h).i].curv;let m=this.rng()<.5?1:-1,v=this.rng()*.35;if(n==="corner")m=u>0?1:-1,v+=Math.min(Math.abs(u)*22,1.4);else if(n==="straight")v+=1-Math.min(Math.abs(u)*40,1);else if(n==="jump")for(const p of this.jumps)Math.abs(p-h)<14&&(v+=1.2);f.push({s:h,side:m,score:v})}f.sort((h,u)=>u.score-h.score);for(const h of f.slice(0,60))for(const u of[0,5,11])for(const m of[h.side,-h.side]){const v=o.poseAt(h.s),p=m*(v.halfW+r+i+.4+u),g=o.poseAt(h.s,p);if(!this.clear(g.x,g.z,r+i)||!this.free(g.x,g.z,i+2)||this.nearEnds(g.x,g.z,i))continue;const{lo:b,hi:x}=this.range(g.x,g.z,i);if(!(x-b>a)&&!(l!==void 0&&b<l+.3))return{x:g.x,y:b,z:g.z,yaw:Math.atan2(-m*v.rx,-m*v.rz),s:h.s,side:m,lo:b,hi:x}}return null}}function Ai(s,t,e,n,i){const r=s.trail.length,a=i.length,o=i.map((d,f)=>f);for(let d=a-1;d>0;d--){const f=Math.floor(n()*(d+1));[o[d],o[f]]=[o[f],o[d]]}const l=30,c=Math.max(10,r-70);i.forEach((d,f)=>{const h=o[f],u=Math.max(9,d.off??9),m=d.maxRange??.9+d.r*.28,v=e.spot(l+c*h/a,l+c*(h+1)/a,d.pref??"corner",d.r,u,m)??e.spot(l,l+c,d.pref??"corner",d.r,u,m*1.3);if(v){if(e.claim(v.x,v.z,d.r),e.at.push(Math.round(v.s)),d.plinth){t.at(v.x,v.hi+.04,v.z,v.yaw);const p=v.hi-v.lo+.7;t.box(d.plinth*2+.7,p,d.plinth*2+.7,d.plinthColor??9078656,0,-p,0)}else t.at(v.x,v.lo-.12,v.z,v.yaw);d.build(t,n,v)}})}function L2(s,t,e,n){s.at(0,0,0,0);for(let i=0;i<t.length;i++){const r=t[i],a=i>0?t[i-1]:null,o=(n()-.5)*.12;if(e==="rail")s.box(.15,1.2,.15,8018492,r.x,r.y-.15,r.z,n()*3,o,o),a&&(s.beam(a.x,a.y+.42,a.z,r.x,r.y+.5,r.z,.07,.12,9728331),s.beam(a.x,a.y+.9,a.z,r.x,r.y+.82,r.z,.07,.12,9070659));else if(e==="corral"){if(s.box(.17,1.5,.17,9207922,r.x,r.y-.2,r.z,n()*3,o*1.6,o*1.6),a)for(const l of[.4,.78,1.14])n()<.16||s.beam(a.x,a.y+l+(n()-.5)*.1,a.z,r.x,r.y+l+(n()-.5)*.1,r.z,.05,.13,n()<.5?10721162:9865594)}else if(e==="snow"){if(s.box(.12,1.6,.12,7227954,r.x,r.y-.15,r.z),s.box(.2,.1,.2,16054527,r.x,r.y+1.45,r.z),a)for(const l of[.5,.82,1.14])s.beam(a.x,a.y+l,a.z,r.x,r.y+l,r.z,.04,.2,11888698)}else if(a){const l=e==="seawall",c=(l?.6:.85)+n()*.14,d=l?n()<.5?10132632:9145995:n()<.5?9407104:8288882;s.beam(a.x,a.y+c/2-.15,a.z,r.x,r.y+c/2-.15,r.z,l?.75:.62,c+.3,d);const f=(a.x+r.x)/2,h=(a.z+r.z)/2,u=(a.y+r.y)/2,m=Math.atan2(r.x-a.x,r.z-a.z);for(const v of[-.3,.02,.33]){const p=Math.hypot(r.x-a.x,r.z-a.z);s.box(.44,.2+n()*.1,p*.3,l?11645870:10788498,f+Math.sin(m)*v*p,u+c-.03,h+Math.cos(m)*v*p,m+(n()-.5)*.3,0,(n()-.5)*.2)}}}}function Ir(s,t,e,n,i,r,a=.7){const{trail:o,waterY:l}=s,c=i==="rail"||i==="corral"||i==="snow"?2.6:2.2,d=o.markers.filter(h=>h.kind==="bridge"||h.kind==="checkpoint"||h.kind==="gate").map(h=>h.s);let f=0;for(const h of[1,-1]){let u=[];const m=()=>{if(u.length>=5&&f<r&&n()<a){L2(t,u,i,n),f+=u.length*c;for(let v=0;v<u.length;v+=2)s.keepOut.push({x:u[v].x,z:u[v].z,r:1.8})}u=[]};for(let v=32+(h>0?0:9);v<o.length-36;v+=c){const p=o.poseAt(v),g=o.poseAt(v,h*(p.halfW+3.8)),b=s.heightAt(g.x,g.z);if(!(Math.abs(o.pts[p.i].curv)<.02&&Math.abs(b-p.y)<1.2&&(l===void 0||b>l+.25)&&!d.some(y=>Math.abs(y-v)<7)&&e.clear(g.x,g.z,3.1)&&e.free(g.x,g.z,.6))){m();continue}u.push({x:g.x,y:b,z:g.z}),u.length>=12&&(m(),v+=c*(3+Math.floor(n()*5)))}m()}return f}const Ya=2831936,k2=16761962,si=15922940;function vs(s,t){const{w:e,d:n,h:i}=t,r=e*.44,a=t.glow?k2:Ya;s.box(e,i,n,t.wall),s.box(e+.14,.22,n+.14,t.trim),s.box(e+.1,.14,n+.1,t.trim,0,i-.14,0),s.gable(e+.9,r,n+1.1,t.roof,0,i,0),t.snow&&s.gable(e+1.2,r+.06,n+.8,si,0,i+.2,0),s.box(.95,1.9,.1,t.trim,e*.18,.1,n/2+.01),s.box(1,.85,.1,a,-e*.24,i*.42,n/2+.01,0,0,0,!!t.glow),s.box(.6,.6,.1,a,0,i+r*.3,n/2+.52,0,0,0,!!t.glow);for(const o of[-1,1])s.box(.1,.85,1.1,a,o*(e/2+.01),i*.42,n*.12,0,0,0,!!t.glow),s.box(.14,.1,1.3,t.trim,o*(e/2+.02),i*.42-.1,n*.12);if(t.chimney!==void 0){const o=i+r*.75+.9;if(s.box(1,o,1,t.chimney,-(e/2+.35),0,-n*.18),s.box(1.25,.9,1.3,t.chimney,-(e/2+.35),0,-n*.18),s.box(1.2,.18,1.2,5591629,-(e/2+.35),o,-n*.18),t.snow&&s.box(1.1,.14,1.1,si,-(e/2+.35),o+.18,-n*.18),t.smoke)for(let l=0;l<5;l++)s.ball(.32+l*.16,l<2?14277857:15659251,-(e/2+.35)+l*l*.16,o+.8+l*1.05,-n*.18+l*.12,0,.8)}if(t.porch){s.box(e,.22,1.7,t.trim,0,0,n/2+.85);for(const o of[-1,1])s.box(.14,i-.3,.14,t.trim,o*(e/2-.12),.2,n/2+1.55);s.box(e+.5,.1,2,t.roof,0,i-.5,n/2+.95,0,.2),t.snow&&s.box(e+.6,.12,1.7,si,0,i-.4,n/2+.95,0,.2)}}function Vi(s,t,e=0,n=0,i=3,r=7,a=!1){for(let o=0;o<i;o++)for(let l=0;l<r-o%2;l++){const c=e+(l-(r-1)/2+o%2*.5)*.36,d=.2+o*.31;s.tube(c,d,n-.55+(t()-.5)*.08,c,d,n+.55+(t()-.5)*.08,.17,t()<.5?10253384:8215096,6),s.box(.2,.2,.02,14268810,c,d-.1,n+.56)}for(const o of[-1,1])s.box(.1,i*.31+.5,.1,6178352,e+o*(r*.18+.12),0,n);a&&s.box(r*.36+.1,.14,1.2,si,e,i*.31+.05,n)}function Xs(s,t,e,n,i,r,a){const o=Math.max(3,Math.round(i/.38));for(let l=0;l<o;l++){const c=l/o,d=(.62-c*.42)*(i/1.6+.4);s.rock(d,l%2?r:a,e+(t()-.5)*.12,c*i+d*.35,n+(t()-.5)*.12,1.15,.55,1.05,t()*3)}}function Lr(s,t,e=0,n=0){s.box(.15,2.9,.15,7230008,e,-.2,n);const i=[15194548,14248762,15194548];for(let r=0;r<3;r++){const a=t()*Math.PI*2;s.box(1,.22,.06,i[r],e+Math.cos(a)*.42,2.2-r*.32,n-Math.sin(a)*.42,a)}Xs(s,t,e,n,.5,9276036,8025969)}function iu(s,t,e,n,i,r,a){const{trail:o,waterY:l}=s;for(let c=0;c<30;c++){const d=60+n()*Math.max(10,o.length-150),f=o.poseAt(d);if(Math.abs(o.pts[f.i].curv)>.03)continue;const h=[-74,-44,-(f.halfW+13),f.halfW+13,44,74],u=[];let m=!1;for(const x of h){const y=o.poseAt(d,x),C=s.heightAt(y.x,y.z);if(!e.clear(y.x,y.z,9)||!e.free(y.x,y.z,3)||e.nearEnds(y.x,y.z,2)||l!==void 0&&C<l+.3){Math.abs(x)<40&&(m=!0);continue}u.push({x:y.x,y:C,z:y.z})}if(m||u.length<4)continue;const v=9.5;for(let x=1;x<u.length&&!m;x++)for(let y=0;y<=1;y+=.08){const C=u[x-1].x+(u[x].x-u[x-1].x)*y,w=u[x-1].z+(u[x].z-u[x-1].z)*y,S=u[x-1].y+(u[x].y-u[x-1].y)*y+v,A=o.locate(C,w,12);A&&A.dist<o.halfWidthAt(A)+2&&S-o.pts[A.i].y<6&&(m=!0),S-s.heightAt(C,w)<4.5&&(m=!0)}if(m)continue;const p=Math.atan2(f.rx,f.rz);for(const x of u){e.claim(x.x,x.z,2.2),t.at(x.x,x.y-.3,x.z,p),t.box(1.5,.7,1.5,9277330),t.cyl(.2,.34,v+.2,6,i,0,.3,0),t.box(3.4,.22,.3,i,0,v+.4,0);for(const y of[-1,1])t.box(.14,.5,1.5,3356218,y*1.55,v+.1,0),t.beam(y*1.55,v+.4,0,0,v-1.2,0,.1,.1,i);a&&t.box(3.4,.12,.34,si,0,v+.62,0)}t.at(0,0,0,0);const g=Math.cos(p)*1.55,b=-Math.sin(p)*1.55;for(let x=1;x<u.length;x++){const y=u[x-1],C=u[x];for(const w of[-1,1]){t.beam(y.x+g*w,y.y+v+.05,y.z+b*w,C.x+g*w,C.y+v+.05,C.z+b*w,.06,.06,2763824);const S=Math.max(1,Math.round(Math.hypot(C.x-y.x,C.z-y.z)/15));for(let A=0;A<S;A++){const _=(A+(w>0?.3:.7))/S,M=y.x+(C.x-y.x)*_+g*w,T=y.z+(C.z-y.z)*_+b*w,F=y.y+(C.y-y.y)*_+v;t.at(M,F,T,p),t.box(.06,2,.06,2763824,0,-2,0),t.box(1.5,.08,.5,r,0,-2.5,.12),t.box(1.5,.6,.08,r,0,-2.45,-.14),t.box(1.6,.05,.05,2763824,0,-2.05,.38);for(const B of[-1,1])t.box(.05,.5,.05,2763824,B*.78,-2.5,.12);t.at(0,0,0,0)}}}return!0}return!1}function D2(s,t,e,n){const i=(r,a)=>{for(let o=0;o<5;o++){const l=a()*Math.PI*2,c=o===0?0:1.6+a()*2.2,d=Math.cos(o*1.9)*c,f=Math.sin(o*1.9)*c;r.tube(d-Math.sin(l)*.7,.82,f-Math.cos(l)*.7,d+Math.sin(l)*.7,.82,f+Math.cos(l)*.7,.8,o%2?14861414:13939540,10),r.tube(d-Math.sin(l)*.72,.82,f-Math.cos(l)*.72,d+Math.sin(l)*.72,.82,f+Math.cos(l)*.72,.42,12162623,8)}};Ai(s,t,e,n,[{r:5.5,plinth:3.6,plinthColor:9407362,build:(r,a)=>{vs(r,{w:5.4,d:4.6,h:2.7,wall:10185539,roof:6113852,trim:5913896,chimney:9407362,porch:!0,smoke:!0}),Vi(r,a,3.6,-1.2,3,5),r.box(1.1,.16,.22,14176330,-5.4*.24,2.7*.42-.2,2.42)}},{r:4,pref:"straight",build:i},{r:3.6,pref:"jump",build:i},{r:1.6,pref:"corner",build:(r,a)=>Lr(r,a)},{r:1.6,pref:"any",build:(r,a)=>Lr(r,a)},{r:3,pref:"any",build:r=>{r.box(2.6,.5,.8,8018492,0,.35,0),r.box(2.3,.08,.55,6266816,0,.8,0);for(const a of[-1,1])r.box(.16,.5,.9,6178352,a*1.1,0,0);r.box(.12,1.5,.12,6178352,-1.6,0,0),r.beam(-1.6,1.4,0,-1,.95,0,.07,.07,7304313)}}]),Ir(s,t,e,n,"rail",260)}function I2(s,t,e,n){const l=(h,u)=>{const m=8+u()*3,v=6.5+u()*2;for(const p of[-1,1]){for(let g=0;g<4;g++){const b=3-g*.3;h.box(b,v/4+.05,b*.9,[11883822,13596482,10241064,11883822][g],p*(m/2+.5-g*.12),g*v/4-.3,(u()-.5)*.3,(u()-.5)*.5),g===1&&h.box(b+.1,.25,b*.9+.1,14721130,p*(m/2+.4),g*v/4+.6,0,(u()-.5)*.3)}h.box(2.6,1.2,2.3,10241064,p*(m/2-1.5),v-1.35,0,0,0,p*.55)}h.box(m+4.4,1.5,2.6,13596482,0,v-.4,0,.06,0,.03),h.box(m+4.5,.26,2.7,14721130,0,v+.5,0,.06,0,.03),h.box(m+2.2,1,2.2,11883822,.4,v+1.05,0,-.08,0,.03),h.box(m*.5,.7,1.7,10241064,-.8,v+2,.1,.2),h.rock(1.3,11883822,m/2+3,.5,1.2,1.2,.8,1,1.3),h.rock(.9,13596482,-m/2-2.6,.3,-1.4,1.1,.8,1,2.1)},c=(h,u)=>{const m=3+Math.floor(u()*2);for(let v=0;v<m;v++){const p=(v-(m-1)/2)*2.5+(u()-.5),g=(u()-.5)*3,b=4.5+u()*4.5,x=.8+u()*.35;h.cyl(x*.72,x*1.25,b*.45,6,11883822,p,-.3,g,u()*3),h.cyl(x*.6,x*.72,.3,6,14721130,p,b*.45-.3,g,u()*3),h.cyl(x*.45,x*.62,b*.4,6,13596482,p,b*.45,g,u()*3),h.cyl(x*.95,x*.78,.55,6,10241064,p,b*.85,g,u()*3),h.cyl(x*.4,x*.7,.4,5,11883822,p,b*.85+.55,g,u()*3)}},d=h=>{for(const v of[-1,1])for(const p of[-1,1])h.beam(v*1.4,-.3,p*1.4,v*.28,9,p*.28,.11,.11,9278617);for(const v of[.25,.5,.75]){const p=9*v,g=1.4-(1.4-.28)*v;h.beam(-g,p,-g,g,p,-g,.07,.07,9278617),h.beam(-g,p,g,g,p,g,.07,.07,9278617),h.beam(-g,p,-g,-g,p,g,.07,.07,9278617),h.beam(g,p,-g,g,p,g,.07,.07,9278617);const b=1.4-(1.4-.28)*(v-.25);h.beam(-b,p-2.25,b,g,p,g,.05,.05,9278617),h.beam(b,p-2.25,-b,-g,p,-g,.05,.05,9278617)}h.box(1,.1,1,8018492,0,8.4,0),h.box(.3,.3,1.1,6054246,0,9,.2);for(let v=0;v<12;v++){const p=v/12*Math.PI*2;h.box(.42,1.45,.04,v%2?12173508:10726320,Math.cos(p)*1.05,9.15+Math.sin(p)*1.05-.725,.8,0,0,p-Math.PI/2)}h.cyl(.2,.2,.2,6,6054246,0,9.05,.85),h.beam(0,9.15,0,0,9.15,-2.2,.06,.06,9278617),h.box(.05,1.1,1.3,11883822,0,8.6,-2.6),h.cyl(1.7,1.7,1.2,10,10134182,3.6,-.2,.4),h.cyl(1.55,1.55,.05,10,4161430,3.6,.98,.4),h.beam(0,.6,0,3.6,1.2,.4,.07,.07,6054246)};Ai(s,t,e,n,[{r:8,off:10,pref:"corner",maxRange:3.4,build:l},{r:7.5,off:12,pref:"straight",maxRange:3.4,build:l},{r:5,pref:"corner",maxRange:2.6,build:c},{r:5,pref:"jump",maxRange:2.6,build:c},{r:5,pref:"any",maxRange:2.6,build:c},{r:4.5,pref:"corner",plinth:2.2,plinthColor:11040591,build:h=>d(h)},{r:5.6,pref:"straight",maxRange:1.6,build:(h,u)=>{for(let b=0;b<9;b++){const x=b/9*Math.PI*2,y=(b+1)/9*Math.PI*2,C=Math.cos(x)*4.6,w=Math.sin(x)*4.6;if(h.box(.18,1.7,.18,9207922,C,-.3,w,x,(u()-.5)*.1,(u()-.5)*.1),b!==2)for(const S of[.35,.75,1.15])u()<.12||h.beam(C,S,w,Math.cos(y)*4.6,S+(u()-.5)*.12,Math.sin(y)*4.6,.05,.13,u()<.5?10721162:9865594)}const p=Math.cos(2/9*Math.PI*2)*4.6,g=Math.sin(2/9*Math.PI*2)*4.6;h.box(.2,2.3,.2,9207922,p,-.3,g),h.box(.34,.26,.3,15525331,p,1.9,g+.2),h.box(.2,.2,.36,14735556,p,1.76,g+.42);for(const b of[-1,1])h.tube(p+b*.15,2.1,g+.2,p+b*.6,2.4,g+.25,.06,14274744,5,.01);h.box(1.6,.5,.7,8022616,-1.5,0,-1.2,.5)}}]),Ir(s,t,e,n,"corral",180,.55)}function U2(s,t,e,n){const a=(c,d)=>{c.tube(-6.5,1,0,6.5,1.05,.6,1.2,5980977,9,.8),c.tube(6.5,1.05,.6,6.56,1.05,.6,.78,13215863,9),c.tube(-7,1,-.02,-6.5,1,0,2.3,4008992,8,1.3);for(let h=0;h<7;h++){const u=h/7*Math.PI*2;c.tube(-6.8,1,0,-7.4,1+Math.sin(u)*2.7,Math.cos(u)*2.7,.24,4863526,5,.05)}for(let h=0;h<7;h++){const u=-5.3+h*1.7+d()*.6,m=1.2-(u+6.5)/(2*6.5)*.4;c.ball(.75+d()*.4,h%2?6261306:5208628,u,1+m*.72,.03*(u+6.5)+(d()-.5)*.7,0,.4)}c.tube(1.5,1.6,.2,2.4,3.6,-.6,.26,5980977,5,.1),c.tube(-2.2,1.6,0,-2.9,3.1,.9,.22,5980977,5,.08),c.tube(4.2,1.5,.5,4.6,2.6,1.4,.18,5980977,5,.06)},o=(c,d)=>{for(let h=0;h<10;h++){const u=h/10*Math.PI*2;h!==2&&c.box(1.05,1.5+d()*1.9,.3,h%2?5980977:5192234,Math.cos(u)*1.5,-.3,Math.sin(u)*1.5,-u-Math.PI/2,0,(d()-.5)*.08)}c.cyl(1.4,1.5,.3,10,2760728);for(let h=0;h<4;h++){const u=h*1.7+.4;c.tube(Math.cos(u)*1.3,.5,Math.sin(u)*1.3,Math.cos(u)*3,-.1,Math.sin(u)*3,.4,5980977,5,.12),c.ball(.5,6261306,Math.cos(u)*1.7,.55,Math.sin(u)*1.7,0,.4)}for(let h=0;h<5;h++){const u=1.9+d()*1.3,m=1.2+d()*1.6;c.cyl(.05,.06,.3,5,15261903,u,0,m),c.cyl(.04,.2,.14,6,13123631,u,.3,m)}};Ai(s,t,e,n,[{r:5.5,plinth:3.5,plinthColor:7302502,build:(c,d)=>{vs(c,{w:5.2,d:4.4,h:2.6,wall:5916210,roof:4020794,trim:3352348,chimney:7828846,porch:!0}),Vi(c,d,3.5,-1,4,5),c.box(.1,4.2,.1,9080724,2.3,2.6,-1.6)}},{r:7.5,pref:"corner",maxRange:2.4,build:a},{r:7.5,pref:"jump",maxRange:2.4,build:a},{r:3.4,pref:"corner",maxRange:1.6,build:o},{r:3.4,pref:"any",maxRange:1.6,build:o},{r:3,pref:"straight",build:(c,d)=>{Vi(c,d,-1.4,0,4,7),Vi(c,d,1.5,.3,3,6),c.cyl(.42,.46,.6,8,8215096,.2,0,2),c.beam(.2,.6,2,.75,1.3,2.1,.05,.05,10253384),c.box(.06,.22,.3,9080724,.2,.55,2)}},{r:8.5,pref:"straight",maxRange:1.5,build:c=>{const f=u=>1.15-.55*(1-u/5.5*(u/5.5));for(const u of[-1,1]){c.box(1.6,1.5,2.4,7302502,u*6.3,-.4,0),c.box(1.5,.1,1.5,9071430,u*7.6,.5,0,0,0,u*-.42);for(const m of[-1,1])c.box(.18,1.7,.18,6178352,u*5.5,1,m*.8)}const h=16;for(let u=0;u<h;u++){const m=-5.5+(u+.5)/h*2*5.5;c.box(.52,.07,1.4,u%3?9071430:7821882,m,f(m)-.05,0,0,0,-1.1*m/30.25)}for(const u of[-1,1])for(let m=0;m<8;m++){const v=-5.5+m/8*2*5.5,p=-5.5+(m+1)/8*2*5.5;c.beam(v,f(v)+1.25,u*.8,p,f(p)+1.25,u*.8,.05,.05,13219212),c.beam(v,f(v),u*.74,p,f(p),u*.74,.05,.05,13219212),m>0&&c.box(.03,1.25,.03,13219212,v,f(v),u*.78)}}}])}function F2(s,t,e,n){const c=m=>{m.box(3,.7,3,9408659,0,-.3,0),m.box(.4,12,.4,13210923,0,.4,0),m.cyl(1.1,1.1,.25,10,2829873,0,.45,0),m.beam(0,1.6,0,8.5,10,0,.32,.32,13210923);for(let p=1;p<7;p++)m.box(.42,.1,.42,2829873,8.5*p/7,1.6+8.4*p/7-.05,0,0,0,.78);m.beam(0,12.3,0,8.5,10,0,.05,.05,2829873),m.beam(0,12.3,0,4.2,5.8,0,.05,.05,2829873);for(const p of[-1,1])m.beam(0,12.3,0,-6,0,p*4.5,.2,.2,9063212);m.beam(-6,.2,-4.5,-6,.2,4.5,.2,.2,9063212),m.box(.04,4.6,.04,2829873,8.5,5.4,0),m.box(.4,.5,.3,13210923,8.5,5,0),m.box(2.4,.22,1.5,5068128,8.5,4.3,0,.3,0,.05);for(const p of[-1,1])m.beam(8.5,5,0,8.5+p*.9,4.5,p*.5,.03,.03,2829873);m.box(2,1.9,1.8,9063212,-1.7,.4,0),m.box(2.2,.12,2,6119782,-1.7,2.3,0,0,0,.08),m.box(.06,.8,1.2,Ya,-.68,1.2,0)},d=(m,v)=>{for(const p of[-1,1]){for(const g of[-1,1])m.box(.24,5.6,.24,9063212,p*1.7,-.3,g*1.7);m.beam(p*1.7,2.6,-1.7,p*1.7,.4,1.7,.1,.1,10903347),m.beam(-1.7,2.6,p*1.7,1.7,.4,p*1.7,.1,.1,10903347)}m.cyl(2.75,.75,2.6,4,10903347,0,2.7,0,Math.PI/4),m.box(4,.5,4,9063212,0,5.3,0),m.box(3.6,.08,3.6,3816770,0,5.75,0),m.box(.9,.7,.9,2829873,0,2,0),m.cyl(0,2.3,1.6,7,5989488,0,-.2,0,v()*3),m.beam(11,.5,.3,1.2,6.3,.1,1.2,.22,2829873);for(const p of[-1,1])m.beam(11,.75,.3+p*.62,1.2,6.55,.1+p*.62,.07,.3,9063212);for(const p of[.3,.62]){const g=11-9.8*p,b=.5+5.8*p;for(const x of[-1,1])m.beam(g,b,.25+x*.6,g+.5,-.3,.25+x*1.2,.14,.14,10903347);m.beam(g+.25,b*.5,-.6,g+.25,b*.5,1.1,.08,.08,10903347)}m.box(1.6,1,1.6,13210923,11.4,-.2,.3),m.cyl(0,1.8,1.3,6,5068128,13.2,-.2,-.5,v()*3)},f=(m,v)=>{for(const g of[-1,1])m.beam(-8,.26,g*.48,8,.26,g*.48,.08,.12,7035470);for(let g=-7.6;g<8;g+=1)m.box(.24,.14,1.5,6178352,g,.06,0,(v()-.5)*.1);m.box(.3,1,1.5,9063212,8.2,0,0),m.box(.5,.3,1.7,13210923,8.05,.75,0),[-4.6,-1.9,2.6].forEach((g,b)=>{m.box(1.9,.14,1,2829873,g,.56,0),m.cyl(1.2,.8,.95,4,b%2?7297610:9063212,g,.7,0,Math.PI/4);for(const x of[-1,1])m.tube(g+x*.6,.54,-.55,g+x*.6,.54,.55,.24,2829873,7);b<2&&(m.rock(.62,7108740,g-.15,1.65,.05,1.3,.7,1.1,b+.6),m.rock(.4,5068128,g+.4,1.72,-.2,1.1,.8,1,b+2.2)),m.box(.5,.08,.08,2829873,g+1.2,.62,0)})},h=(m,v)=>{m.box(7,3.1,4.6,8884634),m.box(7,.9,4.619999999999999,8029582,0,3.1,-.3,0,0,0),m.box(7.7,.12,5.8,6976894,0,3.75,0,0,.17);for(let b=0;b<=14;b++){const x=-3.5+b/14*7;Math.abs(x+1.2)<1.5||m.box(.09,3,.06,7502981,x,.05,2.32)}for(let b=0;b<12;b++)m.box(.1,.07,5.699999999999999,6055792,-3.5+(b+.5)/12*7,3.82,0,0,.17);m.box(2.7,2.6,.1,2040356,-1.2,0,2.32),m.box(1.3,2.6,.08,9063212,-3.1,0,2.42,.1),m.box(1.6,1.1,.08,10903347,2.2,1.6,2.3499999999999996),m.box(.9,.7,.08,9063212,1.4,.3,2.3499999999999996),m.box(1,.8,.1,Ya,2.4,1.4,2.38),[4030374,9063212,13210923].forEach((b,x)=>m.cyl(.36,.36,1,8,b,4.1+x%2*.5,0,1.4-x*.8+v()*.1))},u=(m,v)=>{for(let p=0;p<4;p++){const g=(p-1.5)*2.5+(v()-.5)*.3,b=(v()-.5)*1.6,x=(v()-.5)*.5;m.box(2,.18,1.4,9071430,g,0,b,x);const y=3+Math.floor(v()*6);for(let C=0;C<y;C++)m.box(1.8-v()*.2,.17,1.25,C%2?5068128:5989488,g+(v()-.5)*.12,.2+C*.18,b+(v()-.5)*.12,x+(v()-.5)*.14)}m.box(1.7,.16,1.2,5068128,.3,.9,2.2,.3,1.15)};Ai(s,t,e,n,[{r:9.5,off:10,pref:"corner",plinth:1.6,plinthColor:9408659,maxRange:3.2,build:m=>c(m)},{r:7,off:13,pref:"corner",maxRange:2.6,build:d},{r:9,pref:"straight",maxRange:1.3,build:f},{r:6,pref:"corner",plinth:4.1,plinthColor:8291208,build:h},{r:6,pref:"jump",plinth:4.1,plinthColor:8291208,build:h},{r:5.5,pref:"any",maxRange:1.4,build:u},{r:5.5,pref:"straight",maxRange:1.4,build:u}])}function N2(s,t,e,n){const a=[4030404,15855592,14241850,5020247,15911244];Ai(s,t,e,n,[{r:6.5,pref:"corner",maxRange:3.5,build:(l,c)=>{Xs(l,c,0,0,2.6,9408138,7829370),l.box(.12,4.6,.12,6178352,0,0,0),l.box(1.3,.12,.12,6178352,0,3.7,0);for(const[d,f]of[[5.5,2.5],[-5,3.5],[.5,-6]]){l.box(.1,1,.1,6178352,d,-.1,f);const h=9;for(let u=0;u<h;u++){const m=u/h,v=(u+1)/h,p=b=>4.5-3.7*b-1.1*Math.sin(Math.PI*b);l.beam(d*m,p(m),f*m,d*v,p(v),f*v,.025,.025,2763824);const g=(m+v)/2;l.box(.34,.3,.02,a[u%5],d*g,p(g)-.31,f*g,Math.atan2(d,f)+Math.PI/2)}}}},{r:5,pref:"corner",plinth:3.3,plinthColor:7829370,build:(l,c)=>{vs(l,{w:4.8,d:4.2,h:2.4,wall:9408138,roof:4871520,trim:9188135,chimney:7829370,smoke:!0}),Vi(l,c,3.3,-.8,3,5),l.box(1.8,.4,.5,8018492,-1.3,0,2.9)}},{r:1.8,pref:"corner",maxRange:2,build:(l,c)=>Xs(l,c,0,0,1.9,9408138,7829370)},{r:1.8,pref:"jump",maxRange:2,build:(l,c)=>Xs(l,c,0,0,1.5,7829370,9408138)},{r:1.8,pref:"any",maxRange:2,build:(l,c)=>Xs(l,c,0,0,2.2,9408138,7829370)},{r:1.6,pref:"straight",build:(l,c)=>Lr(l,c)}]),iu(s,t,e,n,7174016,14241850,!1)}function z2(s,t,e,n){const i=[14250539,13123631,14853422,11884074],r=(o,l)=>{for(let c=0;c<5;c++){const d=c*1.4+l(),f=c===0?0:1.4+l()*1.8,h=.8+l()*.7;o.ball(h,i[c%4],Math.cos(d)*f,.12,Math.sin(d)*f,1,.42),o.ball(h*.5,i[(c+1)%4],Math.cos(d)*f+.2,h*.36,Math.sin(d)*f-.1,0,.5)}o.box(1.3,.5,.8,5012053,2.6,.35,.4,.4),o.tube(2.6,.3,1,2.6,.3,-.2,.3,2829873,7),o.beam(1.6,0,.9,2.3,1.9,.5,.05,.05,10253384),o.box(.6,.06,.08,6054246,1.6,.02,.9,.4)},a=o=>{for(const c of[-1,1])o.box(1.6,1.3,3.4,8748916,c*(4.2+.2),-.4,0),o.box(2.4,.14,2.3,8018492,c*(4.2+1.9),.35,0,0,0,c*-.37);o.box(4.2*2+.4,.24,2.5,8018492,0,.66,0);for(const c of[-1,1]){for(let d=0;d<5;d++)o.box(.18,2.5,.18,5913896,-4.2+d*(4.2/2),.9,c*1.15);o.box(4.2*2+.3,.16,.16,5913896,0,3.3,c*1.15),o.box(4.2*2,.75,.08,9187109,0,1,c*1.2),o.box(4.2*2,.1,.14,5913896,0,1.75,c*1.2)}o.gable(3.5,1.25,4.2*2+1,7154210,0,3.45,0,Math.PI/2);for(let c=0;c<6;c++)o.rock(.5,c%2?9276036:7828846,(c-2.5)*1.1,-.05,2.2+c%3*.5,1.2,.5,1,c*1.3);for(let c=0;c<4;c++)o.ball(.55,i[c],-3+c*2,4.25-Math.abs(c-1.5)*.12,(c%2?1:-1)*.8,0,.25)};Ai(s,t,e,n,[{r:7.5,pref:"corner",maxRange:1.7,build:o=>a(o)},{r:3.4,pref:"straight",build:(o,l)=>{Vi(o,l,-1.5,0,4,8),Vi(o,l,1.7,.2,3,6),o.cyl(.42,.46,.6,8,8215096,0,0,2.1),o.beam(0,.6,2.1,.6,1.3,2.2,.05,.05,10253384),o.ball(.7,i[0],-2.4,.1,1.6,0,.4)}},{r:4,pref:"corner",build:r},{r:4,pref:"jump",build:r},{r:4,pref:"any",build:r},{r:5,pref:"any",plinth:3,plinthColor:8748916,build:o=>{vs(o,{w:4.2,d:3.6,h:2.3,wall:10130312,roof:5978668,trim:9187109,chimney:8748916});for(let l=0;l<3;l++)o.box(.7,.45,.5,12159572,-1.6+l*.75,.1,2.3+l%2*.2,l*.3);for(let l=0;l<3;l++)o.ball(.2,l%2?13123631:14250539,-1.6+l*.75,.6,2.35,0)}}]),Ir(s,t,e,n,"wall",300,.75)}function B2(s,t,e,n){const r=l=>{l.box(1.8,.6,1.8,6974834,0,-.3,0);for(const d of[-1,1])for(const f of[-1,1])l.beam(d*.55,.2,f*.55,d*.2,12.5,f*.2,.09,.09,4869975);for(let d=1;d<=6;d++){const f=12.5*d/6.4,h=.55-.35*f/12.5;l.box(h*2+.08,.06,h*2+.08,4869975,0,f,0),l.beam(-h,f,h,h,f-1.953125,h,.05,.05,4869975)}l.box(3.3,2,.3,2369324,0,12.3,.25);for(let d=0;d<4;d++)for(let f=0;f<2;f++)l.box(.62,.7,.1,16773320,(d-1.5)*.78,12.55+f*.9,.42,0,0,0,!0);l.box(1.4,1,.9,13210923,1.6,0,-.4),l.box(.12,.12,.04,8257434,1.3,.7,.07,0,0,0,!0)},a=l=>{vs(l,{w:4.6,d:3.4,h:2.6,wall:3490127,roof:2041133,trim:14212579,glow:!0,porch:!0}),l.box(.08,4.5,.08,9080724,1.8,2.6,-1.2),l.ball(.14,16729139,1.8,7.2,-1.2,0,1,!0),l.box(2.2,.08,.08,9080724,1.8,6.2,-1.2);for(let c=0;c<4;c++)l.cyl(.12,.16,.9,6,2369324,-3.6+c*2.4,0,3.6),l.box(.2,.2,.2,9427199,-3.6+c*2.4,.9,3.6,0,0,0,!0)},o=l=>{const d=[16765562,16747100,10148095,16765562];for(const f of[-1,0,1])l.box(.14,4.6,.14,3817286,f*7,-.3,0);for(let f=0;f<2;f++){const h=-7+f*7;for(let u=0;u<8;u++){const m=u/8,v=(u+1)/8,p=g=>4.2-1*Math.sin(Math.PI*g);l.beam(h+m*7,p(m),0,h+v*7,p(v),0,.03,.03,1842722),l.box(.2,.24,.2,d[(u+f)%4],h+(m+v)/2*7,p((m+v)/2)-.3,0,.6,0,0,!0)}}};Ai(s,t,e,n,[{r:2.4,pref:"corner",plinth:.8,plinthColor:6974834,maxRange:2.5,build:l=>r(l)},{r:2.4,pref:"corner",plinth:.8,plinthColor:6974834,maxRange:2.5,build:l=>r(l)},{r:2.4,pref:"jump",plinth:.8,plinthColor:6974834,maxRange:2.5,build:l=>r(l)},{r:2.4,pref:"corner",plinth:.8,plinthColor:6974834,maxRange:2.5,build:l=>r(l)},{r:2.4,pref:"straight",plinth:.8,plinthColor:6974834,maxRange:2.5,build:l=>r(l)},{r:2.4,pref:"jump",plinth:.8,plinthColor:6974834,maxRange:2.5,build:l=>r(l)},{r:5,pref:"corner",plinth:3.2,plinthColor:4869975,build:l=>a(l)},{r:7.5,pref:"straight",maxRange:1.8,build:l=>o(l)},{r:7.5,pref:"straight",maxRange:1.8,build:l=>o(l)}])}function O2(s,t,e,n){const i=(r,a)=>{r.ball(.8,si,0,.6,0),r.ball(.58,15331062,0,1.6,0),r.ball(.4,si,0,2.35,0),r.tube(0,2.35,.35,0,2.3,.85,.08,15234604,5,.01);for(const o of[-1,1])r.box(.07,.07,.05,1842722,o*.15,2.45,.36),r.tube(o*.5,1.7,0,o*1.35,2.2+a()*.3,.1,.035,6178352,4);r.cyl(.42,.42,.14,8,13123631,0,2,0),r.box(.16,.5,.06,13123631,.25,1.55,.36),r.cyl(.46,.46,.05,8,2369324,0,2.68,0),r.cyl(.28,.3,.4,8,2369324,0,2.7,0);for(let o=0;o<3;o++)r.box(.07,.07,.05,1842722,0,1.4+o*.25,.56-Math.abs(o-1)*.05)};Ai(s,t,e,n,[{r:5.5,plinth:3.6,plinthColor:9078656,build:(r,a)=>{vs(r,{w:5.4,d:4.6,h:2.7,wall:8014388,roof:4930099,trim:4008479,chimney:9078656,porch:!0,snow:!0,smoke:!0,glow:!0}),Vi(r,a,3.6,-1.2,3,5,!0);for(let o=0;o<4;o++)r.ball(.8+a()*.5,si,-3.8+o*2.6,.05,-3+o%2*5.6,0,.45);r.beam(2,.1,2.5,2.1,1.9,2.35,.1,.03,14241850),r.beam(2.25,.1,2.5,2.3,1.9,2.35,.1,.03,14241850)}},{r:1.8,pref:"corner",build:i},{r:1.8,pref:"jump",build:i},{r:1.8,pref:"straight",build:i},{r:1.8,pref:"any",build:(r,a)=>{Lr(r,a),r.box(.3,.12,.3,si,0,2.7,0),r.ball(.9,si,.3,0,.2,0,.4)}}]),iu(s,t,e,n,5858158,3108789,!0),Ir(s,t,e,n,"snow",220,.65)}function H2(s,t,e,n){const a=h=>{const m=v=>2.5-1.05*v/15;h.cyl(3.1,3.3,.8,10,9276036,0,-.3,0);for(let v=0;v<5;v++){const p=.5+v*14.5/5,g=.5+(v+1)*(15-.5)/5;h.cyl(m(g),m(p),g-p,10,v%2?13123631:15855592,0,p,0)}h.cyl(2.1,1.9,.3,10,3356218,0,15,0);for(let v=0;v<10;v++){const p=v/10*Math.PI*2,g=(v+1)/10*Math.PI*2;h.box(.06,.8,.06,3356218,Math.cos(p)*1.95,15.3,Math.sin(p)*1.95),h.beam(Math.cos(p)*1.95,16.1,Math.sin(p)*1.95,Math.cos(g)*1.95,16.1,Math.sin(g)*1.95,.05,.05,3356218)}h.cyl(1.05,1.05,1.7,8,16773304,0,15.3,0,0,!0);for(let v=0;v<8;v++){const p=(v+.5)/8*Math.PI*2+Math.PI/8;h.box(.08,1.7,.08,3356218,Math.cos(p)*1.08,15.3,Math.sin(p)*1.08)}h.cyl(0,1.5,1.2,8,13123631,0,17,0),h.cyl(.12,.12,.6,5,3356218,0,18.1,0),h.box(.95,1.9,.2,3104634,0,.5,m(1)+0);for(const v of[5,8.6,11.8])h.box(.5,.75,.2,Ya,0,v,m(v)-.02)},o=(h,u)=>{vs(h,{w:4.2,d:3.6,h:2.4,wall:6127503,roof:4869973,trim:15328470,chimney:9276036}),[15226157,15911244,15855592,15226157].forEach((m,v)=>{h.ball(.22,m,.9+v*.36,1.5-v%2*.25,1.95,0),h.box(.02,.6,.02,2763824,.9+v*.36,1.6-v%2*.25,1.9)});for(let m=0;m<3;m++)h.box(.9,.5,.6,8022608,2.9+m%2*.2,m*.5,.6-(m===2?.1:0),(u()-.5)*.3),h.box(.92,.06,.62,5204830,2.9+m%2*.2,m*.5+.5,.6-(m===2?.1:0),(u()-.5)*.3);h.beam(-2.5,0,2.2,-2.2,2.6,1.9,.07,.07,13219212),h.beam(-2.8,0,2.2,-2.45,2.6,1.9,.07,.07,13219212),h.box(.3,.6,.05,13219212,-2.2,2.4,1.9)},l=h=>{for(let m=0;m<4;m++){if(h.box(.14,3,.14,7232068,(m-1.5)*3,-.3,0),m===0)continue;const v=(m-2.5)*3;h.beam(v,2.6,0,v+3,2.6,0,.08,.08,7232068);for(let p=0;p<6;p++){const g=p/6;h.beam(v+g*3,2.55,.02,v+3,2.55-(1-g)*2,.02,.025,.025,5204830),h.beam(v+3-g*3,2.55,.02,v,2.55-(1-g)*2,.02,.025,.025,5204830),p&&h.beam(v,2.55-g*2,.02,v+g*3,.55,.02,.025,.025,5204830),p&&h.beam(v+3,2.55-g*2,.02,v+3-g*3,.55,.02,.025,.025,5204830)}for(let p=0;p<4;p++)h.ball(.13,p%2?15226157:15911244,v+.4+p*.75,.5,.03,0)}h.box(1.2,.6,.9,8022608,5.5,0,.8,.4)},c=(h,u,m,v,p)=>{h.box(1.4,.6,3.2,u,m,v-.2,p),h.box(1,.6,1,u,m,v-.2,p+1.6,Math.PI/4),h.box(1.5,.08,3.2,15855592,m,v+.4,p),h.box(1.06,.08,1.06,15855592,m,v+.4,p+1.6,Math.PI/4),h.box(1.1,.04,2.9,9071430,m,v+.45,p);for(const g of[-.7,.5])h.box(1.3,.08,.3,13219212,m,v+.48,p+g);h.box(.3,.5,.25,2763824,m,v+.2,p-1.7),h.beam(m-.6,v+.55,p-.9,m+.5,v+.6,p+1.2,.05,.05,13219212)};Ai(s,t,e,n,[{r:5,off:13,pref:"corner",plinth:3.1,plinthColor:9276036,maxRange:3,build:h=>a(h)},{r:5,pref:"corner",plinth:3,plinthColor:9276036,build:o},{r:6.5,pref:"straight",maxRange:1.6,build:h=>l(h)},{r:6.5,pref:"any",maxRange:1.6,build:h=>l(h)},{r:3.2,pref:"jump",build:(h,u)=>{c(h,14241850,0,.75,0);for(const m of[-1,1])h.box(1.8,.5,.2,7232068,0,0,m);Xs(h,u,2.2,1,.6,9276036,7828846)}},{r:1.6,pref:"any",build:(h,u)=>Lr(h,u)}]);const{trail:d,waterY:f}=s;if(f!==void 0){let h=null;for(let u=45;u<d.length-80;u+=5)for(const m of[1,-1]){const v=d.poseAt(u);for(let p=v.halfW+9;p<70;p+=1.5){const g=d.poseAt(u,m*p);if(!e.clear(g.x,g.z,8)||!e.free(g.x,g.z,2))break;if(s.heightAt(g.x,g.z)<f-.1){const b=d.poseAt(u,m*(p+14)),x=d.poseAt(u,m*(p+7));s.heightAt(b.x,b.z)<f-.5&&s.heightAt(x.x,x.z)<f-.3&&e.clear(b.x,b.z,10)&&(!h||p<h.lat)&&(h={s:u,side:m,lat:p});break}}}if(h){const u=d.poseAt(h.s),m=d.poseAt(h.s,h.side*(h.lat-1.5));e.at.push(Math.round(h.s)),t.at(m.x,f,m.z,Math.atan2(h.side*u.rx,h.side*u.rz));for(let v=0;v<11;v++)t.box(1.9,.12,1.42,v%3?9073752:8021321,0,.75,-1+v*1.45+.7);for(let v=0;v<=15;v+=3.6){for(const p of[-1,1])t.cyl(.13,.16,v>13?4.4:3.6,6,6179384,p*.9,-2.7,v);t.box(2,.14,.14,6179384,0,.6,v)}for(const v of[-1,1])t.beam(v*.9,.7,-1,v*.9,.7,15,.1,.14,7232068);t.box(.5,.4,.5,8022608,.5,.87,13.4,.3),c(t,3108789,2.1,0,10.5),t.beam(.9,1.3,13.6,2.1,.45,12.1,.03,.03,13219212),c(t,15328470,-2.3,0,5.5)}}Ir(s,t,e,n,"seawall",240,.7)}const V2={meadow:D2,mesa:I2,forest:U2,quarry:F2,alpine:N2,autumn:z2,night:B2,winter:O2,coast:H2};function G2(s){const t=V2[s.themeId];if(!t)return;const e=to((s.seed^334462)+977),n=new R2,i=new P2(s,e);if(t(s,n,i,e),n.lit.length){const r=new Yt(Xe(n.lit),new Ce({vertexColors:!0,flatShading:!0,roughness:.85}));r.name="landmarks",r.castShadow=!0,r.receiveShadow=!0,s.group.add(r)}if(n.glow.length){const r=new Hn({vertexColors:!0,fog:!1});r.color.setRGB(2.4,2.4,2.4);const a=new Yt(Xe(n.glow),r);a.name="landmark-glow",s.group.add(a)}s.group.userData.landmarks={tris:n.tris,at:i.at,sites:i.used.map(r=>({x:Math.round(r.x),z:Math.round(r.z),r:r.r}))},globalThis.__landmarks=s.group.userData.landmarks}const Yh=3.6,Hl=4.8,Vl=new At,jn=new At;function qo(s,t,e){const n=Pe(t,0,.9999)*(s.length-1),i=Math.floor(n);return Vl.setHex(s[i]),jn.setHex(s[Math.min(s.length-1,i+1)]),e.copy(Vl).lerp(jn,n-i)}function W2(s,t,e){const n=s.pts,i=t.terrain;let r=1/0,a=-1/0,o=1/0,l=-1/0;for(const rt of n)rt.x<r&&(r=rt.x),rt.x>a&&(a=rt.x),rt.z<o&&(o=rt.z),rt.z>l&&(l=rt.z);const c=120;r-=c,a+=c,o-=c,l+=c;let d=0,f=0,h=0;for(const rt of n)d+=rt.x,f+=rt.z,h+=rt.y;const u=n.length,m=d/u,v=f/u,p=h/u;let g=0,b=0,x=0,y=0,C=0;for(const rt of n){const K=rt.x-m,dt=rt.z-v,St=rt.y-p;g+=K*K,b+=dt*dt,x+=K*dt,y+=K*St,C+=dt*St}const w=g*b-x*x||1,S=Pe((y*b-C*x)/w,-.22,.22),A=Pe((C*g-y*x)/w,-.22,.22),_=(rt,K)=>p+S*(rt-m)+A*(K-v),M=(rt,K)=>{let dt=0,St=0,bt=1/0;s.forEachNear(rt,K,80,Tt=>{if(Tt%3!==0&&Tt!==n.length-1)return;const at=n[Tt],ut=rt-at.x,gt=K-at.z,_t=ut*ut+gt*gt;if(_t>6400)return;const Ot=Math.sqrt(_t);Ot<bt&&(bt=Ot);const qt=1/((_t+4)*(_t+4)),ne=Pe(ut*at.rx+gt*at.rz,-55,55),Qt=at.sideSlope*Math.sign(ne)*Math.max(0,Math.abs(ne)-at.halfW-1.5);St+=qt*(at.y+Qt),dt+=qt});const Ct=_(rt,K);let Ut,It;if(dt>0){It=bt;const Tt=St/dt;Ut=rn(Tt,Ct,Ae(45,80,It))}else It=90,Ut=Ct;const Wt=Ae(3,32,It);Ut+=_n(rt+e,K-e,i.noiseScale,4)*i.noiseAmp*Wt,Ut+=_n(rt-e*2,K+e,i.noiseScale*.22,3)*i.detailAmp*Ae(1.5,14,It);const G=Ae(i.wallStart,i.wallEnd,It);if(i.wallAmp!==0){const Tt=.55+.75*Tr(rt*.9+e,K*.9,160,4);Ut+=i.wallAmp*G*G*Tt}return Ut},T=3.2,F=Math.ceil((a-r)/T),B=Math.ceil((l-o)/T),V=F+1,O=B+1,z=new Float32Array(V*O),H=new Float32Array(V*O),N=new Float32Array(V*O),Q=new Float32Array(V*O);for(let rt=0;rt<O;rt++)for(let K=0;K<V;K++){const dt=rt*V+K,St=K===0||rt===0||K===F||rt===B,bt=St?0:(zt(K*1.31+e,rt*2.17)-.5)*.62*T,Ct=St?0:(zt(K*3.7-e,rt*.91+4)-.5)*.62*T,Ut=r+K*T+bt,It=o+rt*T+Ct;z[dt]=Ut,H[dt]=It,N[dt]=M(Ut,It);const Wt=s.locate(Ut,It,16);if(Wt){const G=s.halfWidthAt(Wt);Q[dt]=.95*(1-Ae(G+1.4,G+Hl,Wt.dist))}}const X=(rt,K,dt,St,bt)=>{const Ct=z[dt],Ut=H[dt],It=z[St],Wt=H[St],G=z[bt],Tt=H[bt],at=(Wt-Tt)*(Ct-G)+(G-It)*(Ut-Tt),ut=((Wt-Tt)*(rt-G)+(G-It)*(K-Tt))/at,gt=((Tt-Ut)*(rt-G)+(Ct-G)*(K-Tt))/at,_t=1-ut-gt,Ot=-1e-4;return ut<Ot||gt<Ot||_t<Ot?NaN:ut*N[dt]+gt*N[St]+_t*N[bt]},et=(rt,K,dt,St)=>{if(dt<0||St<0||dt>=F||St>=B)return NaN;const bt=St*V+dt,Ct=bt+1,Ut=bt+V,It=Ut+1;let Wt;return dt+St&1?(Wt=X(rt,K,bt,Ut,It),Wt===Wt?Wt:X(rt,K,bt,It,Ct)):(Wt=X(rt,K,bt,Ut,Ct),Wt===Wt?Wt:X(rt,K,Ct,Ut,It))},lt=(rt,K)=>{const dt=(rt-r)/T,St=(K-o)/T,bt=Math.floor(dt),Ct=Math.floor(St);if(bt<1||Ct<1||bt>=F-1||Ct>=B-1)return M(rt,K);let Ut=et(rt,K,bt,Ct);if(Ut===Ut)return Ut;for(let It=-1;It<=1;It++)for(let Wt=-1;Wt<=1;Wt++)if(!(Wt===0&&It===0)&&(Ut=et(rt,K,bt+Wt,Ct+It),Ut===Ut))return Ut;return M(rt,K)},vt=(rt,K,dt)=>{const St=lt(rt,K);if(!dt)return{height:St,surface:t.offTrailSurface,onTrail:!1,trailS:-1,trailLat:0,trailDist:99};const bt=s.halfWidthAt(dt);if(dt.dist>=bt+Yh)return{height:St,surface:t.offTrailSurface,onTrail:!1,trailS:dt.s,trailLat:dt.lat,trailDist:dt.dist};const Ct=s.heightAt(dt,rt,K),Ut=Ae(bt,bt+Yh,dt.dist),It=dt.dist<=bt+.25;return{height:rn(Ct,St,Ut),surface:It?s.surfaceAt(dt):t.offTrailSurface,onTrail:It,trailS:dt.s,trailLat:dt.lat,trailDist:dt.dist}},I=(rt,K)=>vt(rt,K,s.locate(rt,K,12)),q=(rt,K)=>I(rt,K).height,tt=(rt,K)=>{const St=(lt(rt+1.6,K)-lt(rt-1.6,K))/3.2,bt=(lt(rt,K+1.6)-lt(rt,K-1.6))/(2*1.6);return Math.hypot(St,bt)},k=t.palette,W=rt=>.2126*rt.r+.7152*rt.g+.0722*rt.b,it=(rt,K,dt)=>{const St=new At(rt.length?rt[0]:dt),bt=new At;for(const Ct of rt)bt.setHex(Ct),(K?W(bt)>W(St):W(bt)<W(St))&&St.copy(bt);return St},ft=it(k.ground,!1,5601075).multiplyScalar(.92),Mt=it(k.ground,!0,8956501).multiplyScalar(1.06),J=it(k.rock,!0,10066329),Y=new At(0,0,0);for(const rt of k.rock)Y.add(Vl.setHex(rt));k.rock.length?Y.multiplyScalar(1/k.rock.length):Y.setHex(8947848);const L=new At(k.dirtLight).lerp(J,.5),yt=new At(k.dry.length?k.dry[0]:k.dirtLight),ct=new At(k.snow??15988474),xt=Pe(W(L)/Math.max(.02,W(Mt))*1.15,.25,1),wt=(rt,K,dt,St,bt)=>{const Ct=_n(rt+e*3,K,46,3)*.5+.5,Ut=zt(Math.floor(rt*.7),Math.floor(K*.7));qo(k.ground,Pe(Ct*.85+Ut*.22-.03,0,1),bt);const It=Ae(.52,.74,_n(rt-40,K+e*2,70,3)*.5+.5);It>0&&k.dry.length&&(qo(k.dry,Ut,jn),bt.lerp(jn,It*k.dryAmount));const Wt=_n(rt+e,K-e,i.noiseScale,4),G=1-Ae(i.rockSlope*.45,i.rockSlope*.9,St),Tt=Ae(.1,.48,-Wt)*G;Tt>0&&bt.lerp(ft,Tt*.36);const at=Ae(.06,.44,Wt)*G;at>0&&bt.lerp(Mt,at*.62);const ut=Ae(.62,.78,_n(rt+311,K-207+e,30,3)*.5+.5)*G;ut>0&&bt.lerp(L,ut*xt*(.3+Ut*.3));const gt=St+(Ut-.5)*.12,_t=Ae(i.rockSlope*.6,i.rockSlope*.9,gt)*(1-Ae(i.rockSlope,i.rockSlope+.2,gt))*Ae(.38,.62,_n(rt*.6-90,K*1.7+e,34,2)*.5+.5);_t>0&&(jn.copy(Y).lerp(J,Ut),bt.lerp(jn,_t*(Ut>.5?.66:.2)));const Ot=Ae(i.rockSlope,i.rockSlope+.28,gt);if(Ot>0){const qt=_n(rt+17,K+9,90,2)*5,ne=(dt+qt)/3.4,Qt=Math.floor(ne),Ve=zt(Qt*1.7+e,3.1),qe=Pe(.06+Ve*.72+Ut*.2+(_n(rt,K+9,18,2)*.5+.5)*.16,0,1);qo(k.rock,qe,jn),zt(Qt*.37-5,e*.11)>.78&&jn.lerp(yt,.26),ne-Qt<.14?jn.multiplyScalar(.88):Ve>.5&&jn.multiplyScalar(1.08),bt.lerp(jn,Ot)}if(i.snowLine!==void 0){const qt=_n(rt,K,30,2);let ne=Ae(i.snowLine-6,i.snowLine+10,dt+qt*7)*(1-Ae(.55,.95,St));const Qt=Ae(i.snowLine-30,i.snowLine-4,dt+qt*6)*Ae(.56,.7,_n(rt+71,K-33,19,2)*.5+.5+Tt*.2)*(1-Ae(.4,.75,St));ne=Math.max(ne,Qt*.9),ne>0&&bt.lerp(ct,ne)}},Vt=F*B*2,Et=new Float32Array(Vt*9),U=new Float32Array(Vt*9),E=new At;let Z=0;const ht=(rt,K,dt)=>{const St=z[rt],bt=H[rt],Ct=N[rt]-Q[rt],Ut=z[K],It=H[K],Wt=N[K]-Q[K],G=z[dt],Tt=H[dt],at=N[dt]-Q[dt];Et[Z]=St,Et[Z+1]=Ct,Et[Z+2]=bt,Et[Z+3]=Ut,Et[Z+4]=Wt,Et[Z+5]=It,Et[Z+6]=G,Et[Z+7]=at,Et[Z+8]=Tt;const ut=Ut-St,gt=N[K]-N[rt],_t=It-bt,Ot=G-St,qt=N[dt]-N[rt],ne=Tt-bt,Qt=gt*ne-_t*qt,Ve=_t*Ot-ut*ne,qe=ut*qt-gt*Ot,Ln=Math.hypot(Qt,qe)/Math.max(1e-5,Math.abs(Ve)),en=(St+Ut+G)/3,je=(bt+It+Tt)/3;wt(en,je,(N[rt]+N[K]+N[dt])/3,Ln,E);const wn=.94+zt(en*.37,je*.53)*.12;for(let Vn=0;Vn<3;Vn++)U[Z+Vn*3]=E.r*wn,U[Z+Vn*3+1]=E.g*wn,U[Z+Vn*3+2]=E.b*wn;Z+=9};for(let rt=0;rt<B;rt++)for(let K=0;K<F;K++){const dt=rt*V+K,St=dt+1,bt=dt+V,Ct=bt+1;K+rt&1?(ht(dt,bt,Ct),ht(dt,Ct,St)):(ht(dt,bt,St),ht(St,bt,Ct))}const pt=new be;pt.setAttribute("position",new Ue(Et,3)),pt.setAttribute("color",new Ue(U,3)),pt.computeVertexNormals();const nt=new Ce({vertexColors:!0,roughness:.96,metalness:0,flatShading:!0}),Ft=new Yt(pt,nt);Ft.receiveShadow=!0,Ft.matrixAutoUpdate=!1;const Rt=X2(s,t,I,wt,tt),kt=q2(t,e,{minX:r,maxX:a,minZ:o,maxZ:l},M,wt);return{mesh:Ft,ribbon:Rt,farMesh:kt,bounds:{minX:r,maxX:a,minZ:o,maxZ:l},sample:I,heightAt:q,naturalHeight:lt,slopeAt:tt,colorAt:wt}}function X2(s,t,e,n,i){const r=[];for(let k=0;k<=s.length;k+=1.25)r.push(k);r.push(s.length);for(const k of s.feats){for(const W of k.breaks)r.push(Pe(k.s0+W,0,s.length));r.push(k.s0,k.s0+k.len)}r.sort((k,W)=>k-W);const a=[];for(const k of r)(a.length===0||k-a[a.length-1]>.045)&&a.push(k);const o=[[0,.14],[0,.34],[0,.6],[0,.82],[1,0],[2,0],[3,1.7],[3,2.9],[3,Hl],[4,Hl+1.6]],l=[];for(let k=o.length-1;k>=0;k--)l.push([-1,o[k][0],o[k][1]]);l.push([0,0,0]);for(const k of o)l.push([1,k[0],k[1]]);const c=l.length,d=(c-1)/2,f=s.pts,h=t.palette,u=a.length,m=new Float32Array(u*c),v=new Float32Array(u*c),p=new Float32Array(u*c),g=new Float32Array(u*c),b=[],x=k=>{let W=0;for(const it of s.feats){if(it.lipAt===void 0)continue;const ft=it.s0+it.lipAt;k<=ft+.05&&(W=Math.max(W,Ae(ft-2.4,ft-.3,k)))}return W},y=k=>Math.abs(f[Pe(Math.round(k/s.ds),0,f.length-1)].curv),C=Math.max(1,Math.round(5/s.ds));for(let k=0;k<u;k++){const W=a[k],it=s.poseAt(W),ft=f[it.i],Mt=it.halfW,J=x(W),Y=Pe(_n(W,7.7,38,2)*.3+Pe(ft.berm*.22,-.2,.2),-.36,.36)*(1-J),L=f[Math.max(0,it.i-C)],yt=f[Math.min(f.length-1,it.i+C)],ct=(yt.s-L.s)*.5||1,xt=(L.y+yt.y-2*it.y)/(ct*ct),wt=Pe(Ae(.003,.012,xt)*.8+Ae(.6,.82,_n(W,91.3,24,2)*.5+.5)*.45,0,1),Vt=Math.max(y(W+7),y(W+12),y(W+17)),Et=Ae(.012,.04,Vt-y(W)*1.2);let U=0,E=null;for(let pt=0;pt<ft.feats.length;pt++){const nt=s.feats[ft.feats[pt]],Ft=W-nt.s0;if(Ft<0||Ft>nt.len)continue;if(nt.kind==="roots"){E=nt;continue}if(nt.kind==="rocks"||nt.kind==="mud"||nt.kind==="log"||nt.lipAt!==void 0&&Ft<=nt.lipAt+.05)continue;const Rt=Math.max(0,Ft-.4),kt=Math.min(nt.len,Ft+.4);if(kt-Rt<.1)continue;const rt=(nt.height(Rt,0,it.x,it.z)-nt.height(kt,0,it.x,it.z))/(kt-Rt);U=Math.max(U,Ae(.05,.28,rt)*(nt.kind==="rollers"?.5:1))}const Z=e(it.x+it.rx*Mt*Y,it.z+it.rz*Mt*Y).surface;b.push({s:W,surface:Z===t.offTrailSurface?"dirt":Z,lip:J,land:U,damp:wt,brake:Et,roots:E});const ht=Math.floor(W/1.25);for(let pt=0;pt<c;pt++){const nt=l[pt][0],Ft=l[pt][1],Rt=l[pt][2];let kt,rt=0;if(Ft===0){const bt=nt*Rt;kt=Mt*(bt+Y*(1-bt*bt))}else if(Ft===1){const bt=Oi(W*.42+nt*31.7,5.5+nt)*.65+zt(ht*1.9,nt*3.3)*.35;kt=nt*(Mt-.04+.34*bt)}else if(Ft===2){const bt=Oi(W*.3+11,nt*9.1)*.6+zt(ht*.77,nt*7.9+2)*.4;kt=nt*(Mt+.5+.55*bt)}else kt=nt*(Mt+Rt),Ft===4&&(rt=-.75);const K=it.x+it.rx*kt,dt=it.z+it.rz*kt,St=k*c+pt;m[St]=K,v[St]=e(K,dt).height+rt,p[St]=dt,g[St]=kt}}const w=new At(h.dirt),S=new At(h.dirtDark),A=new At(h.dirtLight),_=new At(h.mud),M=new At(h.trailRock),T=new At(10119996),F=w.clone().lerp(S,.6),B=_.clone().lerp(S,.5),V=A.clone().lerp(new At(12165240),.5),O=new At(t.skyHorizon),z=new At,H=(k,W,it,ft,Mt,J,Y,L)=>{const yt=zt(it*3.17+1.3,Mt*2.71),ct=zt(it*1.13-7,Mt*4.9+2);if(W>=5){n(it,Mt,ft,i(it,Mt),L),L.multiplyScalar(.94+zt(it*.37,Mt*.53)*.12),W===5?(z.copy(F),k.surface==="mud"?z.lerp(_,.5):k.surface==="rock"&&z.lerp(M,.35),L.lerpColors(z,L,ct>.85?.85:.1+.3*yt)):W===6&&L.lerp(F,.06+.2*yt*yt).lerp(A,.07);return}if(k.surface==="wood"){L.copy(T).multiplyScalar(.9+.2*zt(Math.floor(Y/.6),4.2));return}if(k.surface==="rock")L.copy(M).multiplyScalar(.8+yt*.42),ct<.2?L.lerp(S,.5):ct>.86&&L.lerp(A,.3),W===4&&L.lerp(w,.4);else if(k.surface==="mud")L.copy(_).multiplyScalar(.9+yt*.2),W===0?L.multiplyScalar(.8):W===1&&ct>.5&&L.multiplyScalar(.86),W<=3&&yt>.74&&L.lerp(O,.05),W===4?L.lerp(w,.45):W===3&&L.lerp(w,.15);else{if(L.copy(w),W===0)L.lerp(S,.26+.2*Oi(Y*.21,3.3));else if(W===1){const xt=Oi(Y*.11+(J>0?40:0),8.8)>.56?.2:0;L.lerp(S,.08+xt)}else W===2?L.lerp(A,.14+yt*.08):W===3?L.lerp(A,.34+yt*.14):(L.lerp(A,.5+yt*.22),ct<.14?L.lerp(F,.6):ct>.9&&(n(it,Mt,ft,i(it,Mt),z),L.lerp(z,.7)));if(k.roots){const xt=k.roots;xt.height(Pe(Y-xt.s0,0,xt.len),J,it,Mt)>xt.peak*.22?L.lerp(V,.8).multiplyScalar(.95+yt*.16):L.lerp(S,.34)}k.damp>0&&L.lerp(B,k.damp*(W<=2?.5:.26)),k.brake>0&&W<=2&&(Math.sin(Y*2.513)>0?W<=1&&L.lerp(S,k.brake*.24):L.lerp(A,k.brake*(W===2?.1:.2))),L.multiplyScalar(.96+yt*.09)}k.land>0&&L.lerp(S,k.land*(W<=1?.5:W<=3?.34:.14)),k.lip>0&&L.lerp(A,k.lip*.74).multiplyScalar(1+k.lip*.06)},N=(u-1)*(c-1),Q=new Float32Array(N*18),X=new Float32Array(N*18),et=new At;let lt=0;const vt=(k,W,it,ft,Mt)=>{const J=b[ft],Y=(m[k]+m[W]+m[it])/3,L=(v[k]+v[W]+v[it])/3,yt=(p[k]+p[W]+p[it])/3,ct=(g[k]+g[W]+g[it])/3,xt=(a[Math.floor(k/c)]+a[Math.floor(W/c)]+a[Math.floor(it/c)])/3;H(J,Mt,Y,L,yt,ct,xt,et);const wt=[k,W,it];for(let Vt=0;Vt<3;Vt++){const Et=wt[Vt];Q[lt]=m[Et],Q[lt+1]=v[Et],Q[lt+2]=p[Et],X[lt]=et.r,X[lt+1]=et.g,X[lt+2]=et.b,lt+=3}};for(let k=0;k<u-1;k++)for(let W=0;W<c-1;W++){const it=k*c+W,ft=it+1,Mt=it+c,J=Mt+1,Y=W>=d?W-d:d-1-W;k+W&1?(vt(it,J,Mt,k+1,Y),vt(it,ft,J,k,Y)):(vt(it,ft,Mt,k,Y),vt(ft,J,Mt,k+1,Y))}const I=new be;I.setAttribute("position",new Ue(Q,3)),I.setAttribute("color",new Ue(X,3)),I.computeVertexNormals();const q=new Ce({vertexColors:!0,roughness:.94,metalness:0,flatShading:!0,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-6}),tt=new Yt(I,q);return tt.receiveShadow=!0,tt.matrixAutoUpdate=!1,tt}function q2(s,t,e,n,i){const o=e.minX-760,l=e.minZ-760,c=Math.ceil((e.maxX-e.minX+760*2)/26),d=Math.ceil((e.maxZ-e.minZ+760*2)/26),f=c+1,h=new Float32Array(f*(d+1)),u=new Float32Array(f*(d+1)),m=new Float32Array(f*(d+1)),v=new Uint8Array(f*(d+1)),p=s.terrain;for(let A=0;A<=d;A++)for(let _=0;_<=c;_++){const M=A*f+_,T=o+_*26+(zt(_+t,A)-.5)*26*.55,F=l+A*26+(zt(_,A-t)-.5)*26*.55;u[M]=T,m[M]=F;const B=Math.max(e.minX-T,T-e.maxX,e.minZ-F,F-e.maxZ);let V=n(Pe(T,e.minX-400,e.maxX+400),Pe(F,e.minZ-400,e.maxZ+400));const O=Ae(0,520,B);V+=p.farRelief*O*(Tr(T+t*5,F,420,5)-.32)*2.2,V+=p.farRise*O*O,B<-26?(v[M]=1,V-=14):V-=2.2,h[M]=V}const g=[],b=[],x=new At,y=new At(s.fogColor),C=(A,_,M)=>{if(v[A]&&v[_]&&v[M])return;const T=(u[A]+u[_]+u[M])/3,F=(m[A]+m[_]+m[M])/3,B=h[_]-h[A],V=h[M]-h[A],O=u[_]-u[A],z=m[_]-m[A],H=u[M]-u[A],N=m[M]-m[A],Q=B*N-z*V,X=z*H-O*N,et=O*V-B*H,lt=Math.hypot(Q,et)/Math.max(1e-5,Math.abs(X));i(T,F,(h[A]+h[_]+h[M])/3,lt*.8,x);const vt=Math.max(e.minX-T,T-e.maxX,e.minZ-F,F-e.maxZ);x.lerp(y,Ae(120,760,vt)*.35);const I=.93+zt(T*.11,F*.13)*.14;for(const q of[A,_,M])g.push(u[q],h[q],m[q]),b.push(x.r*I,x.g*I,x.b*I)};for(let A=0;A<d;A++)for(let _=0;_<c;_++){const M=A*f+_,T=M+1,F=M+f,B=F+1;_+A&1?(C(M,F,B),C(M,B,T)):(C(M,F,T),C(T,F,B))}const w=new be;w.setAttribute("position",new Jt(g,3)),w.setAttribute("color",new Jt(b,3)),w.computeVertexNormals();const S=new Yt(w,new Ce({vertexColors:!0,roughness:1,metalness:0,flatShading:!0}));return S.matrixAutoUpdate=!1,S}const $2={coast:{skyTop:2782418,skyMid:8700144,skyHorizon:14479610,sunDir:[-.42,.7,.44],sunColor:16774364,sunIntensity:3,sunDisc:16777215,hemiSky:12573951,hemiGround:9079906,hemiIntensity:1.78,fogColor:13494004,fogNear:130,fogFar:1300,exposure:1.08,cloudColor:16777215,cloudShade:12900586,cloudCount:13,peaks:{color:7311272,snow:null,height:130,mesa:!0,haze:.66},offTrailSurface:"grass",palette:{ground:[6591034,7905859,9219660,10532950],dry:[12628582,11378520,13615738],dryAmount:.6,rock:[13617334,14736072,11972252,15459798],dirt:12883298,dirtDark:8673583,dirtLight:15255702,mud:5916208,trailRock:12432804},terrain:{noiseAmp:2.8,noiseScale:140,detailAmp:.5,wallAmp:-58,wallStart:22,wallEnd:78,rockSlope:.4,farRelief:30,farRise:-95},trees:[{kind:"pine",weight:2,tint:[3828282,4552004]},{kind:"snag",weight:1,tint:[11576720,10129276]}],treeDensity:.1,groveScale:60,groveBias:.5,understory:[{kind:"bush",weight:4,tint:[5012014,5933106,13481006,14468668,4353068]},{kind:"juniper",weight:1,tint:[4877882,5667392]},{kind:"sage",weight:1.6,tint:[9071260,10123434,8030810]}],understoryDensity:.85,rockTint:[13288112,14472902,11577494],rockDensity:.6,boulderDensity:.25,grassTint:[8825416,10270802,12107876,13617272],grassDensity:1,flowerColors:[15902664,16183780,16766023,15238320],flowerDensity:.75,water:{level:-5,color:2064040},accent:16732216,motes:{color:16777215,count:260,size:.05,drift:[1.8,.1,.6],opacity:.5},birds:9,ambience:{wind:.9,tone:560,birdsong:.5}},winter:{skyTop:4878506,skyMid:11058907,skyHorizon:16768182,sunDir:[.56,.25,-.5],sunColor:16765088,sunIntensity:2.6,sunDisc:16773334,hemiSky:11717375,hemiGround:8884650,hemiIntensity:1.52,fogColor:13030374,fogNear:32,fogFar:440,exposure:1.02,cloudColor:15922426,cloudShade:11122124,cloudCount:16,peaks:{color:6978716,snow:16054268,height:380,mesa:!1,haze:.6},offTrailSurface:"grass",palette:{ground:[13030632,13950958,14739956,15462648],dry:[11584220,12372706],dryAmount:.6,rock:[5199716,6515834,4080976],dirt:8162728,dirtDark:6707276,dirtLight:10662858,mud:5528680,trailRock:6845056},terrain:{noiseAmp:4,noiseScale:95,detailAmp:.7,wallAmp:26,wallStart:38,wallEnd:80,rockSlope:.72,farRelief:70,farRise:45},trees:[{kind:"fir",weight:6,tint:[6064764,8364954,10139828,12373970,4880488]},{kind:"pine",weight:3,tint:[6984836,9416872,12900058]},{kind:"snag",weight:.6,tint:[9076856,10261644]}],treeDensity:.85,groveScale:65,groveBias:-.3,understory:[{kind:"bush",weight:1,tint:[13622248,11123915,8362644,14673904]}],understoryDensity:.5,rockTint:[5923440,7239558,13950698],rockDensity:.45,boulderDensity:.25,grassTint:[12101752,11049064,13156512],grassDensity:.22,flowerColors:[16777215],flowerDensity:0,water:{level:-6,color:10798298},accent:11554047,motes:{color:16777215,count:700,size:.085,drift:[.5,-1.5,.25],opacity:.9},birds:2,ambience:{wind:.6,tone:480,birdsong:.15}}},su={meadow:{skyTop:4025796,skyMid:10273770,skyHorizon:16768174,sunDir:[-.62,.36,.5],sunColor:16767398,sunIntensity:3.1,sunDisc:16773583,hemiSky:12375807,hemiGround:9075278,hemiIntensity:1.66,fogColor:15783604,fogNear:70,fogFar:880,exposure:1.12,cloudColor:16774114,cloudShade:14858652,cloudCount:14,peaks:{color:8227494,snow:16643050,height:420,mesa:!1,haze:.5},offTrailSurface:"grass",palette:{ground:[5012010,6262577,7841338,9680968],dry:[12168533,10852424],dryAmount:.6,rock:[8090732,9800832,11313812],dirt:11106892,dirtDark:7293483,dirtLight:13475948,mud:4928547,trailRock:9209728},terrain:{noiseAmp:3.2,noiseScale:120,detailAmp:.5,wallAmp:34,wallStart:42,wallEnd:80,rockSlope:.62,snowLine:108,farRelief:90,farRise:60},trees:[{kind:"pine",weight:5,tint:[3107381,3897916,2776115]},{kind:"fir",weight:3,tint:[2382388,3107388]},{kind:"larch",weight:2,tint:[14263610,13208876,14924106]},{kind:"birch",weight:1.5,tint:[9417284,11059274,14072126]}],treeDensity:.62,groveScale:95,groveBias:.12,understory:[{kind:"bush",weight:1,tint:[5212726,6986300,4160052]}],understoryDensity:.35,rockTint:[9275520,10722192,7828334],rockDensity:.3,boulderDensity:.1,grassTint:[7317050,9091140,10929234,12764250],grassDensity:1,flowerColors:[16766023,16183780,15167313,8038399,15902664],flowerDensity:1,water:{level:-9,color:4165552},accent:16747050,motes:{color:16773808,count:340,size:.055,drift:[.5,.12,.25],opacity:.6},birds:7,ambience:{wind:.45,tone:420,birdsong:1.6}},mesa:{skyTop:2898562,skyMid:11565734,skyHorizon:16753502,sunDir:[.55,.26,.62],sunColor:16757370,sunIntensity:3.3,sunDisc:16769712,hemiSky:11122416,hemiGround:11037256,hemiIntensity:1.57,fogColor:15906186,fogNear:90,fogFar:1e3,exposure:1.12,cloudColor:16767424,cloudShade:14256760,cloudCount:9,peaks:{color:11884858,snow:null,height:300,mesa:!0,haze:.55},offTrailSurface:"dirt",palette:{ground:[11558712,12414018,13204044,12743752],dry:[9411166,8161876],dryAmount:.42,rock:[10240809,12081718,8533279,13201221],dirt:15318416,dirtDark:10114610,dirtLight:16309432,mud:8014384,trailRock:11561544},terrain:{noiseAmp:2.6,noiseScale:150,detailAmp:.45,wallAmp:-26,wallStart:40,wallEnd:78,rockSlope:.45,farRelief:70,farRise:-30},trees:[{kind:"juniper",weight:5,tint:[5204794,6126146,4481082]},{kind:"snag",weight:1.2,tint:[11573890,10126444]}],treeDensity:.26,groveScale:70,groveBias:.2,understory:[{kind:"sage",weight:4,tint:[9412724,8228968,10661504]},{kind:"yucca",weight:1.4,tint:[8034898,9087068]}],understoryDensity:.7,rockTint:[11884858,10240809,13201221],rockDensity:.5,boulderDensity:.3,grassTint:[13217898,12098650,11053160],grassDensity:.4,flowerColors:[16766023,16747100,15918792],flowerDensity:.25,accent:3461312,motes:{color:16763024,count:300,size:.07,drift:[1.6,.05,.5],opacity:.6},birds:4,ambience:{wind:.8,tone:620,birdsong:.25}},forest:{skyTop:7183016,skyMid:11127238,skyHorizon:14412252,sunDir:[.4,.62,-.45],sunColor:16773583,sunIntensity:2.6,sunDisc:16776168,hemiSky:12180687,hemiGround:4872762,hemiIntensity:1.75,fogColor:11849664,fogNear:26,fogFar:340,exposure:1.15,cloudColor:16054514,cloudShade:12571336,cloudCount:18,peaks:{color:4877922,snow:null,height:260,mesa:!1,haze:.72},offTrailSurface:"grass",palette:{ground:[3037740,3893810,5012024,5933122],dry:[7035190,5916972,8022080],dryAmount:.75,rock:[5660762,7042412,4476232],dirt:7558457,dirtDark:4534559,dirtLight:9399882,mud:3811868,trailRock:6976108},terrain:{noiseAmp:4.2,noiseScale:90,detailAmp:.7,wallAmp:24,wallStart:36,wallEnd:80,rockSlope:.75,farRelief:60,farRise:40},trees:[{kind:"fir",weight:6,tint:[2051891,2513464,1721389]},{kind:"pine",weight:3,tint:[2776886,2314799]},{kind:"snag",weight:.5,tint:[8022616]},{kind:"birch",weight:1,tint:[6986302,8235846]}],treeDensity:.95,groveScale:60,groveBias:-.5,understory:[{kind:"fern",weight:5,tint:[5214010,6266948,4160052]},{kind:"bush",weight:1.5,tint:[3829300,3104560]}],understoryDensity:1,rockTint:[6122076,7306344,5003852],rockDensity:.55,boulderDensity:.25,grassTint:[5212726,6265406,4160050],grassDensity:.7,flowerColors:[16183780,14272767,16769162],flowerDensity:.3,water:{level:-6,color:3960678},accent:16763196,motes:{color:15138768,count:420,size:.055,drift:[.15,-.22,.1],opacity:.55},birds:3,ambience:{wind:.3,tone:300,birdsong:2.4}},quarry:{skyTop:2385608,skyMid:8369386,skyHorizon:13625079,sunDir:[.35,.78,.5],sunColor:16774882,sunIntensity:3,sunDisc:16777215,hemiSky:12573951,hemiGround:6974050,hemiIntensity:1.84,fogColor:13230320,fogNear:110,fogFar:1050,exposure:1.08,cloudColor:16777215,cloudShade:13031142,cloudCount:20,peaks:{color:6715530,snow:null,height:240,mesa:!1,haze:.5},offTrailSurface:"rock",palette:{ground:[7109202,8226906,9213030,8028768],dry:[10131084,8815483,11052186],dryAmount:.85,rock:[5397610,6713470,4278614,8029330],dirt:10721412,dirtDark:7300954,dirtLight:12432287,mud:5196354,trailRock:7305606},terrain:{noiseAmp:3.6,noiseScale:110,detailAmp:.9,wallAmp:30,wallStart:34,wallEnd:76,rockSlope:.36,farRelief:55,farRise:30},trees:[{kind:"birch",weight:4,tint:[8826954,10272852,12894282]},{kind:"pine",weight:3,tint:[3501628,2908214]},{kind:"snag",weight:.6,tint:[9075820]}],treeDensity:.4,groveScale:75,groveBias:.28,understory:[{kind:"bush",weight:1,tint:[6261310,8034888]}],understoryDensity:.45,rockTint:[5923954,7108228,4871008],rockDensity:.85,boulderDensity:.5,grassTint:[9083476,10135646,11579498],grassDensity:.5,flowerColors:[16766023,16183780,11832575],flowerDensity:.45,water:{level:-5,color:3112847},accent:16734794,motes:{color:15791352,count:220,size:.06,drift:[.8,.04,.3],opacity:.5},birds:6,ambience:{wind:.55,tone:520,birdsong:.9}},autumn:{skyTop:4155046,skyMid:12891816,skyHorizon:16765594,sunDir:[.52,.3,-.56],sunColor:16763020,sunIntensity:3.2,sunDisc:16773328,hemiSky:12767472,hemiGround:9069112,hemiIntensity:1.7,fogColor:15517596,fogNear:38,fogFar:560,exposure:1.12,cloudColor:16771535,cloudShade:14064768,cloudCount:11,peaks:{color:9071192,snow:null,height:300,mesa:!1,haze:.6},offTrailSurface:"grass",palette:{ground:[7040812,8157744,9273908,6055980],dry:[12153900,10902054,13208886,9717802],dryAmount:.85,rock:[6971992,8550764,5524806],dirt:9397048,dirtDark:5716256,dirtLight:11568208,mud:4074010,trailRock:8024680},terrain:{noiseAmp:4,noiseScale:100,detailAmp:.7,wallAmp:26,wallStart:38,wallEnd:80,rockSlope:.7,farRelief:70,farRise:45},trees:[{kind:"birch",weight:5,tint:[14850604,14251050,12929574,15317306,12073508]},{kind:"larch",weight:3,tint:[14657845,13602602,15253324]},{kind:"fir",weight:2.2,tint:[2381114,2908224]},{kind:"snag",weight:.5,tint:[9074274]}],treeDensity:.82,groveScale:70,groveBias:-.22,understory:[{kind:"bush",weight:3,tint:[11883562,13203502,9075246]},{kind:"fern",weight:3,tint:[11044910,12753460,8026672]}],understoryDensity:.8,rockTint:[7300956,8748144,5919562],rockDensity:.45,boulderDensity:.2,grassTint:[10129464,11901500,13215302],grassDensity:.7,flowerColors:[15317306,14251050,12929574],flowerDensity:.5,water:{level:-7,color:3107442},accent:3524848,motes:{color:15770172,count:460,size:.1,drift:[.7,-.75,.3],opacity:.85},birds:5,ambience:{wind:.5,tone:380,birdsong:.9}},night:{skyTop:264214,skyMid:792630,skyHorizon:2241630,sunDir:[-.34,.4,.85],sunColor:11059455,sunIntensity:1.9,sunDisc:15922687,hemiSky:5929160,hemiGround:1975862,hemiIntensity:1.35,fogColor:1186872,fogNear:50,fogFar:620,exposure:1.18,cloudColor:2108498,cloudShade:923184,cloudCount:5,peaks:{color:1713734,snow:9347798,height:380,mesa:!1,haze:.35},offTrailSurface:"grass",palette:{ground:[4615740,5406783,6195782,4088376],dry:[8157772,6974020],dryAmount:.5,rock:[6976132,8424092,5660784],dirt:13215100,dirtDark:9071178,dirtLight:15124640,mud:4864040,trailRock:8423572},terrain:{noiseAmp:3,noiseScale:130,detailAmp:.5,wallAmp:30,wallStart:44,wallEnd:80,rockSlope:.6,farRelief:80,farRise:50},trees:[{kind:"pine",weight:5,tint:[3107388,3700804,2776118]},{kind:"fir",weight:3,tint:[2382392,3107394]},{kind:"snag",weight:.4,tint:[9077880]}],treeDensity:.6,groveScale:85,groveBias:.05,understory:[{kind:"bush",weight:1,tint:[4487228,5408324]}],understoryDensity:.4,rockTint:[7502476,9081508,6186614],rockDensity:.4,boulderDensity:.2,grassTint:[5933636,6986316,8038486],grassDensity:.8,flowerColors:[15397119,12110079],flowerDensity:.3,water:{level:-8,color:1849958},accent:16732064,motes:{color:14221162,count:300,size:.085,drift:[.12,.05,.1],opacity:.95},birds:0,ambience:{wind:.35,tone:260,birdsong:0},night:{stars:1,lantern:16761962,lamp:16773330}},alpine:{skyTop:2373756,skyMid:10915012,skyHorizon:16760732,sunDir:[.7,.2,.52],sunColor:16762010,sunIntensity:3.2,sunDisc:16773336,hemiSky:11123186,hemiGround:8024708,hemiIntensity:1.75,fogColor:15319744,fogNear:140,fogFar:1400,exposure:1.12,cloudColor:16770778,cloudShade:13081268,cloudCount:12,peaks:{color:6976150,snow:16773354,height:620,mesa:!1,haze:.42},offTrailSurface:"grass",palette:{ground:[6715466,8030290,9081952,10132070],dry:[10919020,9734238],dryAmount:.7,rock:[7633542,9344160,5922924,10659504],snow:16184310,dirt:9402980,dirtDark:6246208,dirtLight:11245180,mud:4536366,trailRock:8752022},terrain:{noiseAmp:4.5,noiseScale:130,detailAmp:1,wallAmp:-44,wallStart:26,wallEnd:80,rockSlope:.4,snowLine:112,farRelief:150,farRise:-70},trees:[{kind:"pine",weight:3,tint:[3104570,3828288]},{kind:"snag",weight:1,tint:[10129284]}],treeDensity:.14,groveScale:60,groveBias:.42,understory:[{kind:"bush",weight:1,tint:[6978116,8029770]}],understoryDensity:.3,rockTint:[8159886,9607332,6580854],rockDensity:1,boulderDensity:.6,grassTint:[9082452,10134110,11709034],grassDensity:.55,flowerColors:[16183780,11832575,16766023,8038399],flowerDensity:.5,accent:16765500,motes:{color:16777215,count:520,size:.07,drift:[1.4,-1.1,.4],opacity:.8},birds:3,ambience:{wind:1,tone:760,birdsong:.1}}};Object.assign(su,$2);const ls=Math.PI/180;function Zh(s,t){const e=t*ls,n=s/(1-Math.cos(e)),i=n*Math.sin(e);return{len:i,f:r=>{const a=Pe(r,0,i);return n-Math.sqrt(Math.max(0,n*n-a*a))}}}function $o(s,t){const e=t*ls;let n=2.6,i=9;const r=(n+i)*(1-Math.cos(e));let a=0;if(r>s){const h=s/r;n*=h,i*=h}else a=(s-r)/Math.tan(e);const o=n*Math.sin(e),l=i*Math.sin(e),c=o+a+l,d=s-n*(1-Math.cos(e)),f=d-a*Math.tan(e);return{len:c,breaks:[o,o+a],f:h=>{if(h<=0)return s;if(h<o)return s-(n-Math.sqrt(Math.max(0,n*n-h*h)));if(h<o+a)return d-(h-o)*Math.tan(e);if(h<c){const u=c-h;return Math.min(f,i-Math.sqrt(Math.max(0,i*i-u*u)))}return 0}}}function Yn(s,t,e){const n=[],i=Math.max(1,Math.ceil((t-s)/e));for(let r=0;r<=i;r++)n.push(s+(t-s)*r/i);return n}class bi{constructor(t){R(this,"segs",[]);R(this,"feats",[]);R(this,"markers",[]);R(this,"cursor",0);R(this,"cur");R(this,"start");this.start={x:t.x??0,z:t.z??0,y:t.y,heading:(t.heading??0)*ls},this.cur={grade:-.06,width:t.width??4.6,berm:"auto",sideSlope:0,surface:"dirt"}}get s(){return this.cursor}seg(t,e={}){return e.grade!==void 0&&(this.cur.grade=e.grade),e.width!==void 0&&(this.cur.width=e.width),e.sideSlope!==void 0&&(this.cur.sideSlope=e.sideSlope),e.surface!==void 0&&(this.cur.surface=e.surface),this.segs.push({len:t,turn:(e.turn??0)*ls,grade:this.cur.grade,width:this.cur.width,berm:e.berm??"auto",sideSlope:this.cur.sideSlope,surface:this.cur.surface}),this.cursor+=t,this}addFeature(t,e){const n=this.cursor;return this.feats.push({...t,s0:n}),this.seg(t.len,{...e,turn:e.turn??0,berm:e.berm??0})}rollers(t,e,n,i={}){const r=t*n;return this.addFeature({kind:"rollers",len:r,height:a=>e*.5*(1-Math.cos(2*Math.PI*a/n)),breaks:Yn(0,r,n/10),peak:e,label:"Rollers"},i)}table(t,e={}){const n=Zh(t,e.lip??28),i=e.deck??4.5,r=$o(t,e.land??26),a=n.len+i+r.len;return this.addFeature({kind:"table",len:a,height:o=>o<n.len?n.f(o):o<n.len+i?t:r.f(o-n.len-i),breaks:[...Yn(0,n.len,.55),n.len+i,...r.breaks.map(o=>n.len+i+o),...Yn(n.len+i,a,.9)],lipAt:n.len,peak:t,label:"Tabletop"},e)}double(t,e,n={}){const i=Zh(t,n.lip??30),r=n.landH??t*.92,a=t/Math.tan(68*ls),o=r>0?r/Math.tan(58*ls):0,l=r>0?$o(r,n.land??28):{len:0,f:()=>0,breaks:[]},c=Math.max(e,a+o+.6),d=i.len+c,f=d+l.len+.5;return this.addFeature({kind:"double",len:f,height:h=>h<i.len?i.f(h):h<i.len+a?t*(1-(h-i.len)/a):h<d-o?0:h<d?r*(1-(d-h)/Math.max(.001,o)):l.f(h-d),breaks:[...Yn(0,i.len,.5),i.len+.02,i.len+a,d-o,d,...l.breaks.map(h=>d+h),...Yn(d,d+l.len,.9)],lipAt:i.len,peak:Math.max(t,r),label:r>0?"Gap Jump":"Kicker"},n)}ledge(t,e={}){const n=e.buildLen??9,i=e.flat??2.5,r=n+i,a=r+.3;return this.addFeature({kind:"ledge",len:a,height:o=>{if(o<n){const l=o/n;return t*l*l*(3-2*l)}return o<r?t:t*Math.max(0,1-(o-r)/.18)},breaks:[...Yn(0,n,1),r,r+.18],lipAt:r,peak:t,label:"Drop"},e)}rocks(t,e=.16,n={}){return this.addFeature({kind:"rocks",len:t,surface:"rock",height:(i,r,a,o)=>{const l=Math.min(1,i/2,(t-i)/2),c=Oi(a*.85,o*.85)*.65+Oi(a*2.1+9,o*2.1)*.35;return Math.max(0,l)*e*(c*2-.55)},breaks:Yn(0,t,.55),peak:e,label:"Rock Garden"},n)}roots(t,e=.09,n={}){return this.addFeature({kind:"roots",len:t,height:(i,r)=>{const a=Math.min(1,i/1.5,(t-i)/1.5),o=Math.max(0,Math.sin(i*2.4+r*.55+Math.sin(r*.9)*.8));return Math.max(0,a)*e*o*o*o*o},breaks:Yn(0,t,.33),peak:e,label:"Roots"},n)}mud(t,e={}){return this.addFeature({kind:"mud",len:t,surface:"mud",height:(n,i)=>{const r=Math.min(1,n/2.5,(t-n)/2.5);return-.1*Math.max(0,r)*Math.max(0,1-i*i/9)},breaks:Yn(0,t,1.2),peak:0,label:"Mud"},e)}log(t,e={}){const n=t/2,i=e.side??1,a=this.cur.width/2-1.45;return this.mark("log",{at:n,height:t,side:i,edge:a,label:`${Math.round(t*100)} cm log`}),this.addFeature({kind:"log",len:t,surface:"wood",height:(o,l)=>{const c=l*i-a;if(c>.12)return 0;const d=n+Math.sqrt(Math.max(0,n*n-(o-n)*(o-n)));return c>-.12?d*(.5-c/.24):d},breaks:Yn(0,t,t/6),peak:t,label:`${Math.round(t*100)} cm log`},e)}mound(t,e={}){const n=t/Math.tan(58*ls),i=$o(t,e.land??28),r=n+i.len+.4;return this.addFeature({kind:"mound",len:r,height:a=>a<n?t*a/n:i.f(a-n),breaks:[n,...i.breaks.map(a=>n+a),...Yn(n,n+i.len,.9)],peak:t,label:"Landing"},e)}bridge(t,e,n={}){return this.mark("bridge",{at:t/2,len:t,h:e,deckW:n.deck??2.6,rampIn:n.rampIn??Math.max(5,e*5),rampOut:n.rampOut??Math.max(5,e*5)}),this.seg(t,{...n,berm:0})}woodKicker(t,e,n={}){return this.mark("kicker",{at:t/2,len:t,lip:e,deckW:n.deck??3.4}),this.seg(t,{...n,berm:0})}mark(t,e={}){const n={};for(const i of Object.keys(e)){const r=e[i];typeof r=="number"&&i!=="lat"&&i!=="up"&&i!=="at"&&(n[i]=r)}return this.markers.push({kind:t,s:this.cursor+(e.at??0),lat:e.lat??0,up:e.up??0,label:e.label??"",data:n}),this}checkpoint(t=""){return this.mark("checkpoint",{label:t})}finish(){return this.mark("finish",{label:"FINISH"})}build(){const e=this.cursor,n=Math.max(8,Math.round(e/1)),i=new Float32Array(n+1),r=new Float32Array(n+1),a=new Float32Array(n+1),o=new Float32Array(n+1),l=new Uint8Array(n+1),c=new Float32Array(n+1),d=[];let f=0,h=0;for(let _=0;_<=n;_++){const M=_*1;for(;f<this.segs.length-1&&M>=h+this.segs[f].len;)h+=this.segs[f].len,f++;const T=this.segs[f];i[_]=T.turn/T.len,r[_]=T.grade,a[_]=T.width,c[_]=T.sideSlope,T.berm==="auto"?l[_]=1:o[_]=T.berm,d.push(T.surface)}const u=(_,M)=>{const T=new Float32Array(_.length);for(let F=0;F<_.length;F++){let B=0,V=0;for(let O=-M;O<=M;O++){const z=Pe(F+O,0,_.length-1),H=M+1-Math.abs(O);B+=_[z]*H,V+=H}T[F]=B/V}return T},m=u(i,3),v=u(r,5),p=u(a,6),g=u(c,12),b=new Float32Array(n+1);for(let _=0;_<=n;_++)if(l[_]){const M=Math.abs(m[_]),T=M<1/60?0:Pe(20*M-.28,0,2.1);b[_]=Math.sign(m[_])*T}else b[_]=o[_];const x=u(b,5),y=[];let C=this.start.x,w=this.start.y,S=this.start.z,A=this.start.heading;for(let _=0;_<=n;_++){const M=Math.sin(A),T=Math.cos(A);y.push({s:_*1,x:C,y:w,z:S,hx:M,hz:T,rx:-T,rz:M,grade:v[_],curv:m[_],halfW:p[_]*.5,berm:x[_],sideSlope:g[_],surface:d[_],feats:[]});const F=A+m[_]*1*.5;C+=Math.sin(F)*1,S+=Math.cos(F)*1,w+=v[_]*1,A+=m[_]*1}return this.feats.forEach((_,M)=>{const T=Math.max(0,Math.floor(_.s0/1)-1),F=Math.min(n,Math.ceil((_.s0+_.len)/1)+1);for(let B=T;B<=F;B++)y[B].feats.push(M)}),new Y2(y,this.feats,this.markers,1)}}class Y2{constructor(t,e,n,i){R(this,"length");R(this,"cell",10);R(this,"buckets",new Map);this.pts=t,this.feats=e,this.markers=n,this.ds=i,this.length=t[t.length-1].s;for(let r=0;r<t.length;r++){const a=this.key(Math.floor(t[r].x/this.cell),Math.floor(t[r].z/this.cell));let o=this.buckets.get(a);o||(o=[],this.buckets.set(a,o)),o.push(r)}}key(t,e){return(t+4096)*8192+(e+4096)}forEachNear(t,e,n,i){const r=Math.ceil(n/this.cell),a=Math.floor(t/this.cell),o=Math.floor(e/this.cell);for(let l=-r;l<=r;l++)for(let c=-r;c<=r;c++){const d=this.buckets.get(this.key(a+l,o+c));if(d)for(let f=0;f<d.length;f++)i(d[f])}}locate(t,e,n=20){const i=Math.ceil(n/this.cell),r=Math.floor(t/this.cell),a=Math.floor(e/this.cell);let o=-1,l=1/0;for(let d=-i;d<=i;d++)for(let f=-i;f<=i;f++){const h=this.buckets.get(this.key(r+d,a+f));if(h)for(let u=0;u<h.length;u++){const m=this.pts[h[u]],v=t-m.x,p=e-m.z,g=v*v+p*p;g<l&&(l=g,o=h[u])}}if(o<0)return null;let c=null;for(const d of[o-1,o]){if(d<0||d>=this.pts.length-1)continue;const f=this.pts[d],h=this.pts[d+1],u=h.x-f.x,m=h.z-f.z,v=Pe(((t-f.x)*u+(e-f.z)*m)/(u*u+m*m),0,1),p=f.x+u*v,g=f.z+m*v,b=t-p,x=e-g,y=Math.hypot(b,x);if(!c||y<c.dist){const C=rn(f.rx,h.rx,v),w=rn(f.rz,h.rz,v);c={i:d,t:v,s:rn(f.s,h.s,v),lat:b*C+x*w,dist:y}}}return c}halfWidthAt(t){return rn(this.pts[t.i].halfW,this.pts[t.i+1].halfW,t.t)}heightAt(t,e,n){const i=this.pts[t.i],r=this.pts[t.i+1];let a=rn(i.y,r.y,t.t);const o=rn(i.berm,r.berm,t.t);if(Math.abs(o)>.02){const c=rn(i.halfW,r.halfW,t.t),d=Pe((t.lat*Math.sign(o)/c+.35)/1.35,0,1.12);a+=Math.abs(o)*d*d}const l=i.feats;for(let c=0;c<l.length;c++){const d=this.feats[l[c]],f=t.s-d.s0;f<0||f>d.len||(a+=d.height(f,t.lat,e,n))}return a}surfaceAt(t){const e=this.pts[t.i];for(let n=0;n<e.feats.length;n++){const i=this.feats[e.feats[n]];if(!i.surface)continue;const r=t.s-i.s0;if(r>=0&&r<=i.len)return i.surface}return e.surface}poseAt(t,e=0){const n=Pe(t/this.ds,0,this.pts.length-1.0001),i=Math.floor(n),r=n-i,a=this.pts[i],o=this.pts[i+1],l=rn(a.rx,o.rx,r),c=rn(a.rz,o.rz,r);return{x:rn(a.x,o.x,r)+l*e,y:rn(a.y,o.y,r),z:rn(a.z,o.z,r)+c*e,yaw:Math.atan2(rn(a.hx,o.hx,r),rn(a.hz,o.hz,r)),rx:l,rz:c,halfW:rn(a.halfW,o.halfW,r),i}}}const Z2={headland:{theme:"coast",seed:97,build:()=>{const s=new bi({y:116,heading:0,width:4.2});return s.seg(12,{grade:-.01}),s.seg(26,{grade:-.2}),s.seg(44,{grade:-.07,sideSlope:.28}),s.rollers(3,.45,9,{grade:-.04}),s.seg(10,{grade:-.06}),s.seg(32,{turn:85,grade:-.06,sideSlope:.2}),s.mark("token",{label:"Clifftop Berm",lat:1.8,up:1.9,at:-16}),s.seg(14,{grade:-.07,sideSlope:0}),s.seg(30,{turn:-110,grade:-.06}),s.seg(12,{grade:-.07}),s.seg(28,{turn:80,grade:-.06}),s.seg(18,{grade:-.08}),s.table(1.7,{lip:28,deck:4.8,grade:-.04}),s.mark("token",{label:"Gull Table",lat:0,up:3.4,at:-9}),s.seg(24,{grade:-.07}),s.checkpoint("Split 1"),s.seg(40,{grade:-.07,sideSlope:-.3}),s.ledge(1.3,{grade:-.02,buildLen:9}),s.seg(22,{grade:-.17}),s.seg(32,{turn:-130,grade:-.06,sideSlope:-.15}),s.seg(12,{grade:-.05,sideSlope:0}),s.bridge(34,1.5,{grade:-.04,deck:3}),s.mark("token",{label:"Zawn Bridge",lat:0,up:3,at:-17}),s.seg(16,{grade:-.08}),s.rollers(4,.5,9.5,{grade:-.04}),s.seg(8,{grade:-.06}),s.seg(30,{turn:115,grade:-.06}),s.seg(18,{grade:-.08}),s.double(2,6.2,{lip:30,grade:-.05}),s.mark("token",{label:"Blowhole Gap",lat:0,up:3.9,at:-9}),s.seg(24,{grade:-.06}),s.checkpoint("Split 2"),s.seg(36,{grade:-.07,sideSlope:.26}),s.seg(30,{turn:-100,grade:-.06,sideSlope:.12}),s.seg(14,{grade:-.08,sideSlope:0}),s.ledge(1.6,{grade:-.02,buildLen:10}),s.seg(24,{grade:-.2}),s.seg(14,{grade:-.04}),s.seg(28,{turn:90,grade:-.06}),s.mark("token",{label:"Lookout Corner",lat:1.8,up:1.9,at:-14}),s.seg(18,{grade:-.09}),s.table(2.2,{lip:30,deck:5.8,grade:-.04}),s.seg(26,{grade:-.05}),s.seg(24,{turn:-50,grade:-.04}),s.seg(26,{grade:-.02,width:7}),s.finish(),s.seg(40,{grade:0,width:9}),s.build()}},whiteout:{theme:"winter",seed:113,build:()=>{const s=new bi({y:122,heading:0,width:3.4});return s.seg(12,{grade:-.01}),s.seg(24,{grade:-.18,sideSlope:.1}),s.roots(14,.08,{grade:-.07}),s.seg(26,{turn:-85,grade:-.07,sideSlope:-.18}),s.seg(12,{grade:-.06}),s.ledge(1.2,{grade:-.02,buildLen:8}),s.seg(22,{grade:-.16}),s.rocks(20,.15,{grade:-.1}),s.mark("token",{label:"Rime Garden",lat:1.1,up:1.4,at:-10}),s.seg(12,{grade:-.06}),s.seg(28,{turn:125,grade:-.07,sideSlope:.2}),s.mark("token",{label:"Cornice Berm",lat:1.6,up:1.9,at:-14}),s.seg(12,{grade:-.05}),s.bridge(30,1.5,{grade:-.05,deck:2.8}),s.mark("token",{label:"Frozen Beck",lat:0,up:3,at:-15}),s.seg(12,{grade:-.08}),s.checkpoint("Split 1"),s.seg(26,{turn:-100,grade:-.07,sideSlope:-.2}),s.seg(12,{grade:-.08}),s.woodKicker(5.6,28,{grade:-.03,deck:3.2}),s.mark("token",{label:"Powder Shot",lat:0,up:4,at:3.5}),s.seg(4,{grade:-.06}),s.mound(1.5,{grade:-.05,land:27}),s.seg(16,{grade:-.07}),s.roots(16,.09,{grade:-.08}),s.log(.3),s.seg(14,{grade:-.06}),s.seg(28,{turn:110,grade:-.07,sideSlope:.2}),s.seg(10,{grade:-.06}),s.rollers(3,.45,8,{grade:-.04}),s.seg(10,{grade:-.08}),s.ledge(1.8,{grade:-.02,buildLen:10}),s.seg(24,{grade:-.2}),s.seg(14,{grade:-.04}),s.checkpoint("Split 2"),s.seg(28,{turn:-120,grade:-.07,sideSlope:-.18}),s.rocks(20,.17,{grade:-.11}),s.seg(12,{grade:-.05}),s.bridge(22,1.8,{grade:-.02,deck:2.9,rampIn:10,rampOut:0}),s.seg(22,{grade:-.16}),s.seg(26,{turn:95,grade:-.07,sideSlope:.16}),s.seg(14,{grade:-.08}),s.table(1.8,{lip:28,deck:5,grade:-.04}),s.mark("token",{label:"Last Drift",lat:0,up:3.5,at:-9}),s.seg(18,{grade:-.07}),s.seg(22,{turn:-75,grade:-.07,sideSlope:-.14}),s.seg(10,{grade:-.06}),s.seg(22,{turn:70,grade:-.07,sideSlope:.14}),s.seg(10,{grade:-.06}),s.mud(16,{grade:-.03}),s.seg(10,{grade:-.07}),s.seg(24,{turn:-60,grade:-.05,sideSlope:0}),s.seg(24,{grade:-.02,width:6.5}),s.finish(),s.seg(38,{grade:0,width:8}),s.build()}}},K2={honey_run:{theme:"meadow",seed:3,build:()=>{const s=new bi({y:64,heading:0,width:4});return s.seg(12,{grade:-.01,width:4}),s.seg(20,{grade:-.17}),s.seg(40,{grade:-.04}),s.log(.15,{side:1}),s.seg(22),s.log(.25,{side:-1}),s.seg(24),s.log(.35,{side:1}),s.seg(20,{grade:-.05}),s.seg(30,{turn:70,grade:-.06}),s.seg(16,{grade:-.05}),s.rollers(4,.42,8.5,{grade:-.03}),s.mark("token",{label:"Roller Crest",lat:0,up:1.7,at:-13}),s.seg(10,{grade:-.05}),s.seg(34,{turn:-140,grade:-.06}),s.seg(18,{grade:-.07}),s.table(1.15,{lip:24,deck:3.2,grade:-.03}),s.mark("token",{label:"First Flight",lat:0,up:2.6,at:-7}),s.seg(24,{grade:-.06}),s.checkpoint("Split 1"),s.seg(32,{turn:130,grade:-.06}),s.mark("token",{label:"High on the Berm",lat:1.7,up:1.9,at:-16}),s.seg(14,{grade:-.05}),s.seg(30,{turn:-110,grade:-.06}),s.seg(22,{grade:-.08}),s.table(1.5,{lip:27,deck:4.2,grade:-.04}),s.mark("token",{label:"Meadow Air",lat:0,up:3.1,at:-8}),s.seg(20,{grade:-.06}),s.rollers(3,.5,9.5,{grade:-.03}),s.seg(8,{grade:-.05}),s.seg(28,{turn:100,grade:-.06}),s.ledge(.75,{grade:-.02,buildLen:8}),s.seg(20,{grade:-.13}),s.seg(28,{turn:-90,grade:-.06}),s.checkpoint("Split 2"),s.seg(22,{grade:-.08}),s.table(1.85,{lip:29,deck:5,grade:-.04}),s.mark("token",{label:"Last Table",lat:0,up:3.6,at:-9}),s.seg(30,{grade:-.05}),s.seg(26,{turn:40,grade:-.04}),s.seg(26,{grade:-.02,width:6}),s.finish(),s.seg(40,{grade:0,width:8}),s.build()}},red_mesa:{theme:"mesa",seed:17,build:()=>{const s=new bi({y:96,heading:0,width:4.8});return s.seg(12,{grade:-.01}),s.seg(26,{grade:-.22}),s.seg(18,{grade:-.05}),s.table(1.6,{lip:28,deck:4.4,grade:-.04}),s.seg(20,{grade:-.07}),s.table(2,{lip:30,deck:5.4,grade:-.04}),s.mark("token",{label:"Second Table",lat:0,up:3.8,at:-10}),s.seg(22,{grade:-.07}),s.double(1.8,5.6,{lip:30,grade:-.05}),s.mark("token",{label:"First Gap",lat:0,up:3.6,at:-9}),s.seg(22,{grade:-.06}),s.seg(30,{turn:105,grade:-.05}),s.seg(16,{grade:-.08}),s.rollers(3,.55,10,{grade:-.03}),s.seg(8,{grade:-.07}),s.table(2.3,{lip:32,deck:6,grade:-.04}),s.mark("token",{label:"Rim Shot",lat:0,up:4.4,at:-11}),s.seg(22,{grade:-.07}),s.checkpoint("Split 1"),s.double(2.1,6.6,{lip:31,grade:-.05}),s.seg(22,{grade:-.06}),s.seg(34,{turn:-150,grade:-.05}),s.mark("token",{label:"Hairpin High Line",lat:-2,up:2,at:-17}),s.seg(18,{grade:-.09}),s.ledge(1.6,{grade:-.02,buildLen:10}),s.seg(24,{grade:-.2}),s.seg(16,{grade:-.04}),s.double(2.5,7.4,{lip:33,grade:-.05}),s.mark("token",{label:"Canyon Gap",lat:0,up:4.8,at:-11}),s.seg(26,{grade:-.06}),s.seg(30,{turn:110,grade:-.05}),s.checkpoint("Split 2"),s.seg(12,{grade:-.08}),s.table(2.4,{lip:32,deck:6.4,grade:-.04}),s.seg(20,{grade:-.07}),s.double(2,6.2,{lip:30,grade:-.05}),s.seg(22,{grade:-.06}),s.seg(28,{turn:-65,grade:-.05}),s.seg(26,{grade:-.02,width:8}),s.finish(),s.seg(42,{grade:0,width:10}),s.build()}},mossback:{theme:"forest",seed:29,build:()=>{const s=new bi({y:78,heading:0,width:3.2});return s.seg(10,{grade:-.02}),s.seg(22,{grade:-.14,sideSlope:.12}),s.roots(14,.08,{grade:-.07}),s.seg(26,{turn:80,grade:-.07,sideSlope:.2}),s.seg(12,{grade:-.06}),s.bridge(30,1.4,{grade:-.05,deck:2.7}),s.mark("token",{label:"Ladder Bridge",lat:0,up:2.9,at:-14}),s.seg(10,{grade:-.07}),s.seg(30,{turn:-130,grade:-.07,sideSlope:-.18}),s.mud(18,{grade:-.03}),s.seg(14,{grade:-.08}),s.rocks(22,.15,{grade:-.1}),s.seg(12,{grade:-.06}),s.checkpoint("Split 1"),s.seg(28,{turn:120,grade:-.07,sideSlope:.22}),s.seg(10,{grade:-.05}),s.bridge(20,1.8,{grade:-.02,deck:2.8,rampIn:10,rampOut:0}),s.mark("token",{label:"Off the End",lat:0,up:2.4,at:4}),s.seg(22,{grade:-.16}),s.rollers(3,.45,8,{grade:-.04}),s.seg(26,{turn:-100,grade:-.07,sideSlope:-.2}),s.roots(16,.09,{grade:-.08}),s.log(.3),s.seg(14,{grade:-.06}),s.table(1.4,{lip:27,deck:3.6,grade:-.04}),s.mark("token",{label:"Forest Table",lat:0,up:2.9,at:-7}),s.seg(16,{grade:-.07}),s.seg(26,{turn:95,grade:-.07,sideSlope:.16}),s.checkpoint("Split 2"),s.mud(22,{grade:-.03}),s.mark("token",{label:"Bog Line",lat:-1.2,up:1.4,at:-11}),s.seg(12,{grade:-.09}),s.rocks(18,.17,{grade:-.11}),s.seg(10,{grade:-.05}),s.woodKicker(5.2,26,{grade:-.03,deck:3}),s.seg(3.6,{grade:-.06}),s.mound(1.25,{grade:-.05,land:26}),s.seg(14,{grade:-.07}),s.seg(26,{turn:-85,grade:-.07,sideSlope:-.14}),s.seg(11,{grade:-.06}),s.bridge(32,1.3,{grade:-.05,deck:2.6}),s.mark("token",{label:"Skinny",lat:0,up:2.8,at:-15}),s.seg(12,{grade:-.07}),s.ledge(1.2,{grade:-.02,buildLen:8}),s.seg(22,{grade:-.15}),s.seg(24,{turn:60,grade:-.05,sideSlope:0}),s.seg(22,{grade:-.02,width:6.5}),s.finish(),s.seg(36,{grade:0,width:8}),s.build()}},slate_works:{theme:"quarry",seed:41,build:()=>{const s=new bi({y:110,heading:0,width:4.8}),t=(e,n,i,r=0)=>{s.mark("token",{label:e,lat:n,up:i,at:r})};return s.seg(12,{grade:-.01}),t("Gatehouse",0,1.3,-4),s.seg(24,{grade:-.18}),s.seg(16,{grade:-.05}),s.ledge(1.3,{grade:-.02,buildLen:9}),t("First Bench",0,2.6,1.5),s.seg(22,{grade:-.17}),s.seg(30,{turn:95,grade:-.05}),t("High Line",2.6,1.8,-12),s.rocks(22,.16,{grade:-.09}),s.seg(12,{grade:-.05}),s.woodKicker(6.2,30,{grade:-.03,deck:3.6}),t("Scaffold Air",0,4.2,3.5),s.seg(4.4,{grade:-.07}),s.mound(1.9,{grade:-.05,land:29}),s.seg(18,{grade:-.07}),s.checkpoint("Split 1"),s.seg(34,{turn:-150,grade:-.05}),t("Crusher Corner",-2.8,1.5,-16),s.seg(14,{grade:-.08}),s.ledge(2.2,{grade:-.02,buildLen:11}),t("Second Bench",0,3.4,2),s.seg(26,{grade:-.24}),s.seg(14,{grade:-.04}),s.table(2.1,{lip:30,deck:5.6,grade:-.04}),t("Table Top",0,4.4,-9),s.seg(20,{grade:-.07}),s.seg(30,{turn:120,grade:-.05}),s.seg(11,{grade:-.05}),s.bridge(30,2.2,{grade:-.03,deck:3.2,rampIn:12,rampOut:0}),t("Gantry",0,3.6,-14),s.seg(26,{grade:-.2}),s.checkpoint("Split 2"),s.rollers(3,.55,10,{grade:-.03}),t("Pump House",2.2,1.6,-15),s.seg(10,{grade:-.07}),s.double(2.3,7.4,{lip:32,grade:-.05}),t("Slate Gap",0,4.6,-9),s.seg(22,{grade:-.06}),s.seg(32,{turn:-110,grade:-.05}),t("Inside Line",2.9,1.5,-14),s.rocks(18,.18,{grade:-.1}),s.seg(12,{grade:-.05}),s.ledge(3,{grade:-.02,buildLen:12}),t("The Big Bench",0,4.2,2.5),s.seg(30,{grade:-.27}),s.seg(20,{grade:-.03}),s.seg(26,{turn:45,grade:-.04}),t("Weighbridge",-3.2,1.5,-10),s.seg(26,{grade:-.02,width:8.5}),s.finish(),s.seg(42,{grade:0,width:10}),s.build()}},tinderbox:{theme:"autumn",seed:67,build:()=>{const s=new bi({y:118,heading:0,width:3.8});return s.seg(12,{grade:-.01}),s.seg(24,{grade:-.19}),s.seg(24,{grade:-.06}),s.rollers(5,.45,8.5,{grade:-.04}),s.mark("token",{label:"Rhythm Section",lat:0,up:1.7,at:-21}),s.seg(10,{grade:-.06}),s.seg(30,{turn:95,grade:-.07}),s.seg(12,{grade:-.07}),s.seg(30,{turn:-115,grade:-.07}),s.mark("token",{label:"Second Berm",lat:-1.7,up:1.9,at:-15}),s.seg(18,{grade:-.08}),s.table(1.6,{lip:28,deck:4.6,grade:-.04}),s.seg(22,{grade:-.07}),s.roots(14,.08,{grade:-.07}),s.seg(28,{turn:80,grade:-.06,sideSlope:.15}),s.seg(11,{grade:-.05}),s.bridge(36,1.5,{grade:-.04,deck:3}),s.mark("token",{label:"River Crossing",lat:0,up:3,at:-18}),s.seg(14,{grade:-.08}),s.checkpoint("Split 1"),s.ledge(1.4,{grade:-.02,buildLen:9}),s.seg(22,{grade:-.17}),s.seg(32,{turn:-140,grade:-.06}),s.seg(16,{grade:-.08}),s.double(1.9,6,{lip:30,grade:-.05}),s.mark("token",{label:"Leaf Pile Gap",lat:0,up:3.8,at:-9}),s.seg(22,{grade:-.06}),s.rollers(4,.5,9.5,{grade:-.04}),s.seg(8,{grade:-.06}),s.seg(30,{turn:120,grade:-.06}),s.seg(10,{grade:-.06}),s.log(.3,{side:-1}),s.seg(20,{grade:-.07}),s.rocks(18,.14,{grade:-.09}),s.seg(12,{grade:-.06}),s.checkpoint("Split 2"),s.seg(28,{turn:-100,grade:-.06}),s.seg(12,{grade:-.08}),s.woodKicker(5.6,28,{grade:-.03,deck:3.2}),s.seg(4,{grade:-.06}),s.mound(1.5,{grade:-.05,land:27}),s.seg(18,{grade:-.07}),s.seg(28,{turn:90,grade:-.06}),s.seg(18,{grade:-.09}),s.table(2.1,{lip:30,deck:5.6,grade:-.04}),s.mark("token",{label:"Bonfire Table",lat:0,up:4,at:-10}),s.seg(26,{grade:-.05}),s.seg(24,{turn:-50,grade:-.04}),s.seg(26,{grade:-.02,width:7}),s.finish(),s.seg(40,{grade:0,width:9}),s.build()}},night_shift:{theme:"night",seed:83,build:()=>{const s=new bi({y:104,heading:0,width:5});return s.seg(12,{grade:-.01}),s.seg(28,{grade:-.22}),s.seg(16,{grade:-.05}),s.table(1.8,{lip:29,deck:5,grade:-.04}),s.seg(20,{grade:-.07}),s.table(2.2,{lip:31,deck:5.8,grade:-.04}),s.mark("token",{label:"Second Set",lat:0,up:4.2,at:-10}),s.seg(22,{grade:-.07}),s.seg(32,{turn:-120,grade:-.05}),s.seg(16,{grade:-.08}),s.double(2,6.2,{lip:30,grade:-.05}),s.seg(22,{grade:-.06}),s.woodKicker(6,30,{grade:-.03,deck:3.6}),s.mark("token",{label:"Moonshot",lat:0,up:4.2,at:3.5}),s.seg(4.4,{grade:-.07}),s.mound(1.8,{grade:-.05,land:29}),s.seg(18,{grade:-.07}),s.checkpoint("Split 1"),s.seg(34,{turn:150,grade:-.05}),s.mark("token",{label:"Lantern Corner",lat:2.2,up:2,at:-17}),s.seg(14,{grade:-.08}),s.rollers(4,.55,10,{grade:-.03}),s.seg(8,{grade:-.07}),s.table(2.5,{lip:32,deck:6.6,grade:-.04}),s.seg(22,{grade:-.07}),s.ledge(1.8,{grade:-.02,buildLen:10}),s.seg(24,{grade:-.2}),s.seg(14,{grade:-.04}),s.seg(30,{turn:-110,grade:-.05}),s.checkpoint("Split 2"),s.seg(12,{grade:-.08}),s.double(2.4,7.2,{lip:32,grade:-.05}),s.mark("token",{label:"Dark Side",lat:0,up:4.8,at:-11}),s.seg(22,{grade:-.06}),s.bridge(28,2,{grade:-.03,deck:3.4,rampIn:12,rampOut:0}),s.seg(26,{grade:-.2}),s.seg(14,{grade:-.04}),s.table(2.6,{lip:33,deck:6.8,grade:-.04}),s.mark("token",{label:"Last Light",lat:0,up:4.9,at:-11}),s.seg(24,{grade:-.06}),s.seg(28,{turn:70,grade:-.05}),s.seg(26,{grade:-.02,width:8}),s.finish(),s.seg(42,{grade:0,width:10}),s.build()}},first_light:{theme:"alpine",seed:53,build:()=>{const s=new bi({y:150,heading:0,width:3.8});return s.seg(12,{grade:-.01}),s.seg(30,{grade:-.2}),s.seg(40,{grade:-.08,sideSlope:.25}),s.rocks(26,.15,{grade:-.1}),s.seg(34,{turn:60,grade:-.08,sideSlope:.3}),s.seg(24,{grade:-.09}),s.table(1.9,{lip:28,deck:5.2,grade:-.05}),s.mark("token",{label:"Ridge Table",lat:0,up:3.6,at:-10}),s.seg(26,{grade:-.09}),s.seg(34,{turn:-125,grade:-.07,sideSlope:-.3}),s.seg(20,{grade:-.1}),s.ledge(1.8,{grade:-.03,buildLen:10}),s.seg(26,{grade:-.22}),s.rollers(4,.5,9.5,{grade:-.04}),s.checkpoint("Split 1"),s.seg(30,{turn:110,grade:-.07,sideSlope:.28}),s.seg(30,{grade:-.11}),s.double(2.4,7.2,{lip:32,grade:-.06}),s.mark("token",{label:"Scree Gap",lat:0,up:4.8,at:-11}),s.seg(26,{grade:-.08}),s.rocks(24,.18,{grade:-.12}),s.seg(30,{turn:-95,grade:-.07,sideSlope:-.26}),s.seg(11,{grade:-.07}),s.bridge(34,1.6,{grade:-.05,deck:3}),s.mark("token",{label:"Catwalk",lat:0,up:3.1,at:-16}),s.seg(18,{grade:-.1}),s.checkpoint("Split 2"),s.table(2.4,{lip:31,deck:6.2,grade:-.05}),s.seg(24,{grade:-.09}),s.seg(32,{turn:105,grade:-.07,sideSlope:.24}),s.mud(20,{grade:-.03}),s.seg(16,{grade:-.12}),s.ledge(2.6,{grade:-.03,buildLen:12}),s.seg(30,{grade:-.26}),s.seg(18,{grade:-.05}),s.checkpoint("Split 3"),s.seg(30,{turn:-120,grade:-.06,sideSlope:-.22}),s.seg(26,{grade:-.15}),s.double(2.7,7.3,{lip:33,grade:-.06}),s.mark("token",{label:"The Notch",lat:0,up:5.4,at:-12}),s.seg(30,{grade:-.08}),s.rollers(3,.55,10.5,{grade:-.04}),s.seg(30,{turn:95,grade:-.06,sideSlope:.2}),s.roots(14,.08,{grade:-.08}),s.woodKicker(6,30,{grade:-.04,deck:3.4}),s.seg(4.6,{grade:-.08}),s.mound(1.8,{grade:-.06,land:29}),s.seg(20,{grade:-.08}),s.seg(28,{turn:-70,grade:-.05,sideSlope:0}),s.table(2,{lip:29,deck:5.4,grade:-.04}),s.mark("token",{label:"Home Table",lat:0,up:3.8,at:-10}),s.seg(26,{grade:-.05}),s.seg(26,{grade:-.02,width:8}),s.finish(),s.seg(44,{grade:0,width:10}),s.build()}}},j2={...K2,...Z2},Yo={dirt:{grip:1,drag:.012},mud:{grip:.55,drag:.05},wood:{grip:.94,drag:.008},rock:{grip:.9,drag:.016},metal:{grip:.9,drag:.007},grass:{grip:.8,drag:.03},concrete:{grip:1.05,drag:.006}};function Gl(s,t){const e=s.length;if(s.kind==="kicker"){const n=s.lipDeg*Math.PI/180,i=e/Math.sin(n),r=Math.max(0,Math.min(e,t));return{h:i-Math.sqrt(Math.max(0,i*i-r*r)),slope:r/Math.sqrt(Math.max(.01,i*i-r*r))}}if(s.kind==="deck")return{h:s.height,slope:0};if(s.rampIn>0&&t<s.rampIn){const n=t/s.rampIn,i=n*n*(3-2*n);return{h:s.height*i,slope:s.height*6*n*(1-n)/s.rampIn}}if(s.rampOut>0&&t>e-s.rampOut){const n=(e-t)/s.rampOut,i=n*n*(3-2*n);return{h:s.height*i,slope:-(s.height*6*n*(1-n))/s.rampOut}}return{h:s.height,slope:0}}function J2(s,t){const e=t*Math.PI/180;return s/Math.sin(e)*(1-Math.cos(e))}function Q2(s,t,e,n){const i=t-s.x,r=e-s.z,a=Math.sin(s.yaw),o=Math.cos(s.yaw),l=i*a+r*o,c=i*o-r*a,d=s.length*.5;if(Math.abs(l)>d||Math.abs(c)>s.width*.5)return null;const{h:f,slope:h}=Gl(s,l+d),u=s.y+s.grade*l+f;if(n!==void 0&&u>n+.55)return null;const m=h+s.grade,v=1/Math.sqrt(1+m*m);return{height:u,nx:-m*v*a,ny:v,nz:-m*v*o}}const Kh=[11896655,11041349,12752220,10252093],Ca=6965802;function Ra(s,t,e,n,i,r,a,o){const l=new D(s,t,e),c=new D(n,i,r),d=new D().subVectors(c,l),f=d.length(),h=new se().compose(l.clone().addScaledVector(d,.5),new Le().setFromUnitVectors(new D(0,1,0),d.normalize()),new D(1,1,1));return Me(new on(a,a,f,5,1),o,h)}function tb(s,t){const e=[],n=s.length*.5,i=s.width*.5,r=Math.sin(s.yaw),a=Math.cos(s.yaw),o=g=>s.grade*g+Gl(s,g+n).h,l=(g,b)=>t(s.x+b*r+g*a,s.z+b*a-g*r)-s.y,d=Math.max(4,Math.floor(s.length/.3)),f=s.length/d;for(let g=0;g<d;g++){const b=-n+(g+.5)*f,{slope:x}=Gl(s,b+n),y=(zt(g,s.x)-.5)*.08,C=new se().compose(new D(y*.5,o(b)-.03,b),new Le().setFromEuler(new tn(-Math.atan(x+s.grade),y*.25,0)),new D(1,1,1));e.push(Me(new Ee(s.width+y,.06,f*.9),Kh[g%Kh.length],C))}const h=Math.max(6,Math.ceil(s.length/.9));for(const g of[-1,1])for(let b=0;b<h;b++){const x=-n+b/h*s.length,y=-n+(b+1)/h*s.length;e.push(Ra(g*(i-.18),o(x)-.16,x,g*(i-.18),o(y)-.16,y,.085,Ca))}const m=Math.max(1,Math.round(s.length/2.6));for(let g=0;g<=m;g++){const b=-n+.25+g/m*(s.length-.5),x=o(b)-.12;let y=!1;for(const C of[-1,1]){const w=C*(i-.18),S=l(w,b);x-S<.3||(y=y||x-S>1.1,e.push(Ra(w,S-.35,b,w,x,b,.1,Ca)))}if(y){const C=l(-(i-.18),b),w=l(i-.18,b);e.push(Ra(-(i-.18),Math.max(C,x-2.2)+.2,b,i-.18,x-.15,b,.05,Ca)),e.push(Ra(i-.18,Math.max(w,x-2.2)+.2,b,-(i-.18),x-.15,b,.05,Ca))}}const v=Xe(e),p=new Yt(v,new Ce({vertexColors:!0,roughness:.86,metalness:0,flatShading:!0}));return p.position.set(s.x,s.y,s.z),p.rotation.y=s.yaw,p.castShadow=!0,p.receiveShadow=!0,p.updateMatrix(),p.matrixAutoUpdate=!1,p}const cs=(s,t={})=>new Ce({color:s,roughness:.85,metalness:0,flatShading:!0,...t});function eb(s){const t=j2[s],e=su[t.theme],n=t.build(),i=W2(n,e,t.seed),r=new ve;r.add(i.mesh,i.ribbon,i.farMesh);const a=[],o=[],l=[],c=[],d=[],f=new Map,h=[],u=[],m=I=>{o.push(I),h.push({x:I.x,z:I.z,r:I.length*.5+2.5})};{const I=n.poseAt(6.5);m({id:"start_deck",kind:"bridge",x:I.x,y:I.y,z:I.z,yaw:I.yaw,grade:n.pts[I.i].grade,length:13,width:I.halfW*2+.6,height:.32,rampIn:0,rampOut:3.5,lipDeg:0})}for(const I of n.markers){if(I.kind!=="bridge"&&I.kind!=="kicker")continue;const q=n.poseAt(I.s),tt=I.data.len,k=n.poseAt(I.s-tt/2).y,W=n.poseAt(I.s+tt/2).y;m({id:`${I.kind}_${Math.round(I.s)}`,kind:I.kind,x:q.x,y:(k+W)/2,z:q.z,yaw:q.yaw,grade:(W-k)/tt,length:tt,width:I.data.deckW,height:I.kind==="kicker"?J2(tt,I.data.lip):I.data.h,rampIn:I.data.rampIn??0,rampOut:I.data.rampOut??0,lipDeg:I.data.lip??0})}const v=o.map(I=>Math.hypot(I.length,I.width)*.5+.5),p=(I,q,tt)=>{const k=i.sample(I,q);for(let Y=0;Y<o.length;Y++){const L=o[Y],yt=v[Y];if(Math.abs(I-L.x)>yt||Math.abs(q-L.z)>yt)continue;const ct=Q2(L,I,q,tt);if(ct&&ct.height>=k.height-.03)return{height:ct.height,nx:ct.nx,ny:ct.ny,nz:ct.nz,surface:"wood",grip:Yo.wood.grip,drag:Yo.wood.drag,onTrail:!0,trailS:k.trailS,trailLat:k.trailLat,onStructure:!0}}const W=.3,it=(i.heightAt(I+W,q)-i.heightAt(I-W,q))/(2*W),ft=(i.heightAt(I,q+W)-i.heightAt(I,q-W))/(2*W),Mt=1/Math.sqrt(it*it+1+ft*ft),J=Yo[k.surface];return{height:k.height,nx:-it*Mt,ny:Mt,nz:-ft*Mt,surface:k.surface,grip:J.grip,drag:J.drag,onTrail:k.onTrail,trailS:k.trailS,trailLat:k.trailLat,onStructure:!1}};for(const I of o)r.add(tb(I,i.heightAt));const g=new ve;r.add(g);const b=cs(8017458),x=cs(5322528),y=!!e.night,C=cs(e.accent,{roughness:.6,emissive:y?e.accent:0,emissiveIntensity:y?.9:0}),w=cs(16052714,{roughness:.7,emissive:y?14674175:0,emissiveIntensity:y?.3:0}),S=cs(2303531,{roughness:.7}),A=(I,q)=>p(I,q).height,_=(I,q)=>{const tt=n.poseAt(I),k=tt.halfW+1.1,W=q?4.6:3.9,it=new ve;it.position.set(tt.x,0,tt.z),it.rotation.y=tt.yaw;for(const Y of[-1,1]){const L=tt.x+tt.rx*Y*k,yt=tt.z+tt.rz*Y*k,ct=A(L,yt),xt=new Yt(new on(.13,.17,W+.6,6),b);xt.position.set(-Y*k,ct+W*.5-.3,0),xt.castShadow=!0;const wt=new Yt(new on(.06,.06,1.7,5),x);wt.position.set(-Y*(k-.55),ct+W-.75,0),wt.rotation.z=-Y*.75,it.add(xt,wt)}const ft=tt.y+W,Mt=new Yt(new Ee(k*2+.7,.2,.22),b);Mt.position.y=ft,Mt.castShadow=!0,it.add(Mt);const J=q?.95:.7;if(q){const L=(k*2-.4)/14;for(let yt=0;yt<2;yt++)for(let ct=0;ct<14;ct++){const xt=new Yt(new Ee(L,J/2,.05),(yt+ct)%2===0?w:S);xt.position.set(-k+.2+L*(ct+.5),ft-.2-J/2*(yt+.5),0),it.add(xt)}}else{const Y=new Yt(new Ee(k*2-.4,J,.05),C);Y.position.y=ft-.2-J/2;const L=new Yt(new Ee(k*2-.4,.12,.06),w);L.position.y=ft-.2-J+.14,it.add(Y,L)}g.add(it),h.push({x:tt.x,z:tt.z,r:k+1.5})},M=(I,q,tt,k,W,it)=>{const ft=new ve,Mt=A(I,q);ft.position.set(I,Mt,q),ft.rotation.y=tt;const J=new Yt(new on(.022,.03,W,5),S);J.position.y=W*.5;const Y=new ve;Y.position.y=W*.58;const L=new Yt(new Ee(.03,W*.72,.46),k);L.position.z=-.25,L.castShadow=!0;const yt=new Yt(new Ee(.035,W*.14,.46),w);yt.position.set(0,-W*.27,-.25),Y.add(L,yt),ft.add(J,Y),g.add(ft),u.push({obj:Y,kind:"flag",phase:it,baseY:0})},T=11;_(T,!1),h.push({x:n.pts[0].x,z:n.pts[0].z,r:9});let F=0;for(const I of n.markers){if(I.kind!=="checkpoint"&&I.kind!=="finish")continue;const q=n.poseAt(I.s),tt=p(q.x,q.z),k=I.kind==="finish";if(l.push({index:F++,x:q.x,y:tt.height,z:q.z,yaw:q.yaw,width:q.halfW*2+5,isFinish:k,label:k?"FINISH":I.label||`Split ${F}`,s:I.s}),k){_(I.s,!0);for(let W=0;W<4;W++)for(const it of[-1,1]){const ft=n.poseAt(I.s-6-W*5.5,it*(q.halfW+1.3));M(ft.x,ft.z,ft.yaw,W%2===0?C:w,3.3,W+it)}}else for(const W of[-1,1]){const it=n.poseAt(I.s,W*(q.halfW+.9));M(it.x,it.z,it.yaw,C,3.8,I.s+W),h.push({x:it.x,z:it.z,r:1.2})}}const B=new on(.03,.04,1.5,5),V=new be;V.setAttribute("position",new Jt([0,.16,0,0,-.16,0,0,0,-.5,0,-.16,0,0,.16,0,0,0,-.5],3)),V.computeVertexNormals();for(const I of n.feats){if(I.lipAt===void 0)continue;const q=n.poseAt(I.s0+I.lipAt-.3);for(const tt of[-1,1]){const k=n.poseAt(I.s0+I.lipAt-.3,tt*(q.halfW+.5)),W=A(k.x,k.z),it=new Yt(B,w);it.position.set(k.x,W+.7,k.z);const ft=new Yt(V,C);ft.position.set(k.x,W+1.28,k.z),ft.rotation.y=k.yaw,g.add(it,ft),u.push({obj:ft,kind:"pennant",phase:I.s0+tt,baseY:k.yaw})}}for(const I of n.markers){if(I.kind!=="log")continue;const q=I.data.height/2,tt=I.data.side,k=n.poseAt(I.s),W=-(k.halfW+.9),it=I.data.edge,ft=it-W,Mt=n.poseAt(I.s,tt*(W+it)*.5),J=new Yt(Xe([Me(new on(q*1.04,q*1.08,ft,8,1),6964518),Me(new on(q*.86,q*.86,ft+.02,8,1),14268554)]),new Ce({vertexColors:!0,roughness:.9,flatShading:!0}));J.rotation.set(0,Mt.yaw,Math.PI/2),J.position.set(Mt.x,k.y+q,Mt.z),J.castShadow=!0,J.receiveShadow=!0,g.add(J),d.push({id:`log_${Math.round(I.s)}`,x:Mt.x,y:k.y,z:Mt.z,yaw:Mt.yaw,width:ft,height:I.data.height,label:I.label,s:I.s,side:tt,edge:it})}let O=0;for(const I of n.markers){if(I.kind!=="token")continue;const q=n.poseAt(I.s,I.lat),tt=p(q.x,q.z,1e6).height,k=`${s}_bell_${++O}`,W=nb();W.position.set(q.x,tt+I.up,q.z),g.add(W),f.set(k,W),c.push({id:k,x:q.x,y:tt+I.up,z:q.z,label:I.label}),u.push({obj:W,kind:"token",phase:O*1.7,baseY:tt+I.up})}let z,H=null;if(e.water){let I=1/0;for(const q of n.pts)q.y<I&&(I=q.y);z=I+e.water.level,H=new Yt(new Dr(6e3,6e3,1,1).rotateX(-Math.PI/2),new Ce({color:e.water.color,roughness:.16,metalness:.25,flatShading:!0})),H.position.set(0,z,0),H.receiveShadow=!0,r.add(H)}_2(r,n,i.heightAt,t.seed,h),G2({group:r,themeId:t.theme,trail:n,heightAt:i.heightAt,seed:t.seed,keepOut:h,waterY:z}),y2(r,n,i,e,t.seed,a,h,z),M2(r,n,e,A,t.seed),T2(r,n,e,A,!!e.night),e.night&&A2(r,n,e.night.lantern,A);const N=new S2(e.motes);r.add(N.points);const Q=new w2(n,e.birds,2764083);r.add(Q.group);const X=n.poseAt(3),et={x:X.x,y:p(X.x,X.z,1e6).height+.02,z:X.z,yaw:X.yaw},lt=(I,q,tt)=>{pc.uTime.value=I,N.update(I,tt),Q.update(I);for(const k of u)if(k.kind==="token"){if(!k.obj.visible)continue;k.obj.rotation.y=I*1.6+k.phase,k.obj.position.y=k.baseY+Math.sin(I*2.4+k.phase)*.14,k.obj.rotation.z=Math.sin(I*5+k.phase)*.18}else k.kind==="pennant"?k.obj.rotation.y=k.baseY+Math.sin(I*3.1+k.phase)*.35+Math.sin(I*7.3+k.phase)*.1:k.obj.rotation.y=Math.sin(I*2.3+k.phase)*.22+Math.sin(I*5.1+k.phase*2)*.06;H&&(H.position.x=tt.x,H.position.z=tt.z)},vt=()=>{r.traverse(I=>{const q=I;q.geometry&&q.geometry.dispose();const tt=q.material;Array.isArray(tt)?tt.forEach(k=>k.dispose()):tt&&tt.dispose()})};return{zoneId:s,group:r,theme:e,trail:n,terrain:i,structures:o,obstacles:a,checkpoints:l,cargoTags:c,hopLogs:d,cargoTagMeshes:f,spawn:et,startS:T,bounds:i.bounds,waterY:z,sampleGround:p,updateVisuals:lt,dispose:vt}}function nb(){const s=new ve,t=new Ce({color:15906354,emissive:11037192,emissiveIntensity:.55,roughness:.35,metalness:.6,flatShading:!0}),e=new Yt(new on(.2,.36,.5,6,1),t);e.scale.z=.72,e.castShadow=!0;const n=new Yt(new Ha(.15,.045,5,10,Math.PI),cs(11879724,{roughness:.7}));n.position.y=.25;const i=new Yt(new ci(.08,0),cs(3811866));i.position.y=-.3;const r=new Yt(new Ha(.62,.035,5,20),new Hn({color:16769162,transparent:!0,opacity:.55}));return r.rotation.x=Math.PI/2,s.add(e,n,i,r),s.scale.setScalar(1.25),s}const ru="loamline_ghosts_v1",Zo=7;function au(){try{return JSON.parse(localStorage.getItem(ru)??"{}")}catch{return{}}}function ib(s,t,e){const n=[],i=c=>Math.round(c*100)/100,r=c=>(c.gnd?1:0)|(c.pm===1?2:0)|(c.pm===2?4:0),a=e.length?e[e.length-1].t:-1;let o=0;for(let c=0;c*.1<=a;c++){const d=c*.1;for(;o+1<e.length&&e[o+1].t<=d;)o++;const f=e[Math.min(o+1,e.length-1)],h=f.t-d<d-e[o].t?f:e[o];n.push(i(h.x),i(h.y),i(h.z),i(h.yaw),i(h.pitch),i(h.roll),r(h))}const l=au();l[s]={time:t,f:n};try{localStorage.setItem(ru,JSON.stringify(l))}catch{}}class sb{constructor(t,e,n,i){R(this,"model");R(this,"data",null);R(this,"state");R(this,"material",new Hn({color:14676991,transparent:!0,opacity:.3,depthWrite:!1}));R(this,"prevX",0);R(this,"prevZ",0);this.model=new Yd(t,e,n),this.state={...i},this.skin(),this.model.root.visible=!1}rebuild(t,e,n){this.model.rebuild(t,e,n),this.skin()}skin(){this.model.root.traverse(t=>{const e=t;e.isMesh&&(e.material=this.material,e.castShadow=!1,e.receiveShadow=!1,e.renderOrder=5)})}load(t){this.data=au()[t]??null,this.model.root.visible=!1}get bestTime(){return this.data?this.data.time:null}update(t,e,n,i,r){var C,w;const a=this.data;if(!a||!n){this.model.root.visible=!1;return}const o=a.f.length/Zo,l=t*10;if(l>=o-1){this.model.root.visible=!1;return}const c=Math.max(0,Math.floor(l)),d=l-c,f=c*Zo,h=f+Zo,u=a.f,m=S=>u[f+S]+(u[h+S]-u[f+S])*d,v=S=>{let A=(u[h+S]-u[f+S]+Math.PI)%(Math.PI*2)-Math.PI;return A<-Math.PI&&(A+=Math.PI*2),u[f+S]+A*d},p=this.state;p.x=m(0),p.y=m(1),p.z=m(2),p.yaw=v(3),p.pitch=v(4),p.roll=v(5);const g=u[f+6];p.grounded=(g&1)!==0,p.pivotMode=g&2?"rear":g&4?"front":"center",p.manualActive=(g&2)!==0,p.stoppieActive=(g&4)!==0,p.weightShift=g&2?-1:g&4?1:0,p.crashed=!1,p.airTime=p.grounded?0:.5;const b=Math.hypot(p.x-this.prevX,p.z-this.prevZ)/Math.max(e,.001);this.prevX=p.x,this.prevZ=p.z,p.speed=Math.min(30,b),p.wheelSpin+=p.speed/.37*e,p.pedalCadence=0,p.frontCompression=.2,p.rearCompression=.2,p.steerAngle=0,p.leanAngle=0;const x=Math.hypot(p.x-i,p.z-r),y=Math.max(0,Math.min(1,(x-2.5)/5));this.material.opacity=.34*y,this.model.root.visible=y>.02,this.model.root.visible&&(this.model.applyPhysicsState(p),(w=(C=this.model).update)==null||w.call(C,e))}}const ou={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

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


		}`};class lr{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}}const rb=new dc(-1,1,1,-1,0,1);class ab extends be{constructor(){super(),this.setAttribute("position",new Jt([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new Jt([0,2,0,0,2,0],2))}}const ob=new ab;class mc{constructor(t){this._mesh=new Yt(ob,t)}dispose(){this._mesh.geometry.dispose()}render(t){t.render(this._mesh,rb)}get material(){return this._mesh.material}set material(t){this._mesh.material=t}}class lu extends lr{constructor(t,e){super(),this.textureID=e!==void 0?e:"tDiffuse",t instanceof Ye?(this.uniforms=t.uniforms,this.material=t):t&&(this.uniforms=Er.clone(t.uniforms),this.material=new Ye({name:t.name!==void 0?t.name:"unspecified",defines:Object.assign({},t.defines),uniforms:this.uniforms,vertexShader:t.vertexShader,fragmentShader:t.fragmentShader})),this.fsQuad=new mc(this.material)}render(t,e,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this.fsQuad.material=this.material,this.renderToScreen?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this.fsQuad.render(t))}dispose(){this.material.dispose(),this.fsQuad.dispose()}}class jh extends lr{constructor(t,e){super(),this.scene=t,this.camera=e,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(t,e,n){const i=t.getContext(),r=t.state;r.buffers.color.setMask(!1),r.buffers.depth.setMask(!1),r.buffers.color.setLocked(!0),r.buffers.depth.setLocked(!0);let a,o;this.inverse?(a=0,o=1):(a=1,o=0),r.buffers.stencil.setTest(!0),r.buffers.stencil.setOp(i.REPLACE,i.REPLACE,i.REPLACE),r.buffers.stencil.setFunc(i.ALWAYS,a,4294967295),r.buffers.stencil.setClear(o),r.buffers.stencil.setLocked(!0),t.setRenderTarget(n),this.clear&&t.clear(),t.render(this.scene,this.camera),t.setRenderTarget(e),this.clear&&t.clear(),t.render(this.scene,this.camera),r.buffers.color.setLocked(!1),r.buffers.depth.setLocked(!1),r.buffers.color.setMask(!0),r.buffers.depth.setMask(!0),r.buffers.stencil.setLocked(!1),r.buffers.stencil.setFunc(i.EQUAL,1,4294967295),r.buffers.stencil.setOp(i.KEEP,i.KEEP,i.KEEP),r.buffers.stencil.setLocked(!0)}}class lb extends lr{constructor(){super(),this.needsSwap=!1}render(t){t.state.buffers.stencil.setLocked(!1),t.state.buffers.stencil.setTest(!1)}}class cb{constructor(t,e){if(this.renderer=t,this._pixelRatio=t.getPixelRatio(),e===void 0){const n=t.getSize(new Pt);this._width=n.width,this._height=n.height,e=new On(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:oi}),e.texture.name="EffectComposer.rt1"}else this._width=e.width,this._height=e.height;this.renderTarget1=e,this.renderTarget2=e.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new lu(ou),this.copyPass.material.blending=Si,this.clock=new Cf}swapBuffers(){const t=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=t}addPass(t){this.passes.push(t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(t,e){this.passes.splice(e,0,t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(t){const e=this.passes.indexOf(t);e!==-1&&this.passes.splice(e,1)}isLastEnabledPass(t){for(let e=t+1;e<this.passes.length;e++)if(this.passes[e].enabled)return!1;return!0}render(t){t===void 0&&(t=this.clock.getDelta());const e=this.renderer.getRenderTarget();let n=!1;for(let i=0,r=this.passes.length;i<r;i++){const a=this.passes[i];if(a.enabled!==!1){if(a.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(i),a.render(this.renderer,this.writeBuffer,this.readBuffer,t,n),a.needsSwap){if(n){const o=this.renderer.getContext(),l=this.renderer.state.buffers.stencil;l.setFunc(o.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,t),l.setFunc(o.EQUAL,1,4294967295)}this.swapBuffers()}jh!==void 0&&(a instanceof jh?n=!0:a instanceof lb&&(n=!1))}}this.renderer.setRenderTarget(e)}reset(t){if(t===void 0){const e=this.renderer.getSize(new Pt);this._pixelRatio=this.renderer.getPixelRatio(),this._width=e.width,this._height=e.height,t=this.renderTarget1.clone(),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=t,this.renderTarget2=t.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(t,e){this._width=t,this._height=e;const n=this._width*this._pixelRatio,i=this._height*this._pixelRatio;this.renderTarget1.setSize(n,i),this.renderTarget2.setSize(n,i);for(let r=0;r<this.passes.length;r++)this.passes[r].setSize(n,i)}setPixelRatio(t){this._pixelRatio=t,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}}const hb={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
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

		}`};class db extends lr{constructor(){super();const t=hb;this.uniforms=Er.clone(t.uniforms),this.material=new xf({name:t.name,uniforms:this.uniforms,vertexShader:t.vertexShader,fragmentShader:t.fragmentShader}),this.fsQuad=new mc(this.material),this._outputColorSpace=null,this._toneMapping=null}render(t,e,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=t.toneMappingExposure,(this._outputColorSpace!==t.outputColorSpace||this._toneMapping!==t.toneMapping)&&(this._outputColorSpace=t.outputColorSpace,this._toneMapping=t.toneMapping,this.material.defines={},pe.getTransfer(this._outputColorSpace)===_e&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===sd?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===rd?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===ad?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===Xl?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===ld?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===cd?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===od&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this.fsQuad.render(t))}dispose(){this.material.dispose(),this.fsQuad.dispose()}}class ub extends lr{constructor(t,e,n=null,i=null,r=null){super(),this.scene=t,this.camera=e,this.overrideMaterial=n,this.clearColor=i,this.clearAlpha=r,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this._oldClearColor=new At}render(t,e,n){const i=t.autoClear;t.autoClear=!1;let r,a;this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(t.getClearColor(this._oldClearColor),t.setClearColor(this.clearColor,t.getClearAlpha())),this.clearAlpha!==null&&(r=t.getClearAlpha(),t.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&t.clearDepth(),t.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),t.render(this.scene,this.camera),this.clearColor!==null&&t.setClearColor(this._oldClearColor),this.clearAlpha!==null&&t.setClearAlpha(r),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),t.autoClear=i}}const fb={uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new At(0)},defaultOpacity:{value:0}},vertexShader:`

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

		}`};class ir extends lr{constructor(t,e,n,i){super(),this.strength=e!==void 0?e:1,this.radius=n,this.threshold=i,this.resolution=t!==void 0?new Pt(t.x,t.y):new Pt(256,256),this.clearColor=new At(0,0,0),this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let r=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);this.renderTargetBright=new On(r,a,{type:oi}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let f=0;f<this.nMips;f++){const h=new On(r,a,{type:oi});h.texture.name="UnrealBloomPass.h"+f,h.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(h);const u=new On(r,a,{type:oi});u.texture.name="UnrealBloomPass.v"+f,u.texture.generateMipmaps=!1,this.renderTargetsVertical.push(u),r=Math.round(r/2),a=Math.round(a/2)}const o=fb;this.highPassUniforms=Er.clone(o.uniforms),this.highPassUniforms.luminosityThreshold.value=i,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new Ye({uniforms:this.highPassUniforms,vertexShader:o.vertexShader,fragmentShader:o.fragmentShader}),this.separableBlurMaterials=[];const l=[3,5,7,9,11];r=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);for(let f=0;f<this.nMips;f++)this.separableBlurMaterials.push(this.getSeparableBlurMaterial(l[f])),this.separableBlurMaterials[f].uniforms.invSize.value=new Pt(1/r,1/a),r=Math.round(r/2),a=Math.round(a/2);this.compositeMaterial=this.getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=e,this.compositeMaterial.uniforms.bloomRadius.value=.1;const c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new D(1,1,1),new D(1,1,1),new D(1,1,1),new D(1,1,1),new D(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors;const d=ou;this.copyUniforms=Er.clone(d.uniforms),this.blendMaterial=new Ye({uniforms:this.copyUniforms,vertexShader:d.vertexShader,fragmentShader:d.fragmentShader,blending:Fa,depthTest:!1,depthWrite:!1,transparent:!0}),this.enabled=!0,this.needsSwap=!1,this._oldClearColor=new At,this.oldClearAlpha=1,this.basic=new Hn,this.fsQuad=new mc(null)}dispose(){for(let t=0;t<this.renderTargetsHorizontal.length;t++)this.renderTargetsHorizontal[t].dispose();for(let t=0;t<this.renderTargetsVertical.length;t++)this.renderTargetsVertical[t].dispose();this.renderTargetBright.dispose();for(let t=0;t<this.separableBlurMaterials.length;t++)this.separableBlurMaterials[t].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this.basic.dispose(),this.fsQuad.dispose()}setSize(t,e){let n=Math.round(t/2),i=Math.round(e/2);this.renderTargetBright.setSize(n,i);for(let r=0;r<this.nMips;r++)this.renderTargetsHorizontal[r].setSize(n,i),this.renderTargetsVertical[r].setSize(n,i),this.separableBlurMaterials[r].uniforms.invSize.value=new Pt(1/n,1/i),n=Math.round(n/2),i=Math.round(i/2)}render(t,e,n,i,r){t.getClearColor(this._oldClearColor),this.oldClearAlpha=t.getClearAlpha();const a=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),r&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this.fsQuad.material=this.basic,this.basic.map=n.texture,t.setRenderTarget(null),t.clear(),this.fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=n.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this.fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this.fsQuad.render(t);let o=this.renderTargetBright;for(let l=0;l<this.nMips;l++)this.fsQuad.material=this.separableBlurMaterials[l],this.separableBlurMaterials[l].uniforms.colorTexture.value=o.texture,this.separableBlurMaterials[l].uniforms.direction.value=ir.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[l]),t.clear(),this.fsQuad.render(t),this.separableBlurMaterials[l].uniforms.colorTexture.value=this.renderTargetsHorizontal[l].texture,this.separableBlurMaterials[l].uniforms.direction.value=ir.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[l]),t.clear(),this.fsQuad.render(t),o=this.renderTargetsVertical[l];this.fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this.fsQuad.render(t),this.fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,r&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(n),this.fsQuad.render(t)),t.setClearColor(this._oldClearColor,this.oldClearAlpha),t.autoClear=a}getSeparableBlurMaterial(t){const e=[];for(let n=0;n<t;n++)e.push(.39894*Math.exp(-.5*n*n/(t*t))/t);return new Ye({defines:{KERNEL_RADIUS:t},uniforms:{colorTexture:{value:null},invSize:{value:new Pt(.5,.5)},direction:{value:new Pt(.5,.5)},gaussianCoefficients:{value:e}},vertexShader:`varying vec2 vUv;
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
				}`})}getCompositeMaterial(t){return new Ye({defines:{NUM_MIPS:t},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`varying vec2 vUv;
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
				}`})}}ir.BlurDirectionX=new Pt(1,0);ir.BlurDirectionY=new Pt(0,1);const pb={uniforms:{tDiffuse:{value:null},uVignette:{value:.3},uSpeed:{value:0},uSaturation:{value:1.12},uContrast:{value:1.05},uFlash:{value:0}},vertexShader:`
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
  `};class mb{constructor(t,e,n){R(this,"composer");R(this,"grade");R(this,"bloom");R(this,"enabled",!0);this.renderer=t,this.scene=e,this.camera=n;const i=t.getDrawingBufferSize(new Pt),r=new On(i.x,i.y,{type:oi,samples:4});this.composer=new cb(t,r),this.composer.addPass(new ub(e,n)),this.bloom=new ir(new Pt(i.x/2,i.y/2),.22,.7,.92),this.composer.addPass(this.bloom),this.grade=new lu(pb),this.composer.addPass(this.grade),this.composer.addPass(new db)}setSize(t,e,n){this.composer.setPixelRatio(n),this.composer.setSize(t,e)}setBloom(t){this.bloom.enabled=t}setSpeed(t){this.grade.uniforms.uSpeed.value=t}setFlash(t){this.grade.uniforms.uFlash.value=t}render(){this.enabled?this.composer.render():this.renderer.render(this.scene,this.camera)}}const Jh=`
  uniform vec3 top;
  uniform vec3 mid;
  uniform vec3 horizon;
  uniform vec3 warm;
  uniform vec2 sunAz;
  uniform float warmAmt;
  vec3 skyGradient(vec3 d) {
    float h = d.y;
    vec2 az = normalize(d.xz + vec2(1e-5));
    float toward = dot(az, sunAz) * 0.5 + 0.5;
    float t2 = toward * toward;
    float away = (1.0 - toward) * (1.0 - toward);
    // Low sun: a warm band toward the sun, a cooler dusky one opposite it.
    vec3 hz = mix(horizon, warm, warmAmt * t2);
    hz = mix(hz, mid, 0.3 * warmAmt * away);
    vec3 col = mix(hz, mid, smoothstep(-0.02, 0.24 + 0.1 * warmAmt * t2, h));
    col = mix(col, top, smoothstep(0.16, 0.8, h));
    return col;
  }
`,Qh=1450;class gb{constructor(){R(this,"group",new ve);R(this,"dome");R(this,"uniforms",{top:{value:new At},mid:{value:new At},horizon:{value:new At},warm:{value:new At},sunAz:{value:new Pt(1,0)},warmAmt:{value:0},sunDir:{value:new D(0,1,0)},sunColor:{value:new At},stars:{value:0},night:{value:0},time:{value:0},discEdge:{value:.99965}});R(this,"cloudUniforms",{lit:{value:new At},shade:{value:new At},rim:{value:new At}});R(this,"clouds",null);R(this,"peaks",null);R(this,"haze",null);R(this,"baseY",0);const t=new Ye({uniforms:this.uniforms,vertexShader:`
        varying vec3 vDir;
        void main() {
          vDir = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,fragmentShader:`
        ${Jh}
        uniform vec3 sunDir;
        uniform vec3 sunColor;
        uniform float stars;
        uniform float night;
        uniform float time;
        uniform float discEdge;
        varying vec3 vDir;
        float hash3(vec3 p) {
          return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
        }
        // One possible star per cell of a grid wrapped round the sky.
        vec3 starLayer(vec3 d, float scale, float thresh) {
          vec3 q = d * scale;
          vec3 cell = floor(q);
          float pick = hash3(cell);
          float mag = hash3(cell + 3.3);
          vec3 centre = cell + 0.5 + (vec3(hash3(cell + 1.7), hash3(cell + 5.3), hash3(cell + 9.1)) - 0.5) * 0.5;
          float rad = 0.07 + 0.13 * mag * mag;
          float s = smoothstep(rad, rad * 0.25, length(q - centre)) * step(thresh, pick);
          float tw = 0.76 + 0.24 * sin(time * (1.4 + 4.0 * mag) + pick * 60.0);
          vec3 tint = mix(vec3(1.0, 0.8, 0.62), vec3(0.72, 0.84, 1.0), smoothstep(0.12, 0.55, hash3(cell + 7.7)));
          return tint * s * tw * (0.3 + 2.6 * mag * mag);
        }
        void main() {
          vec3 d = normalize(vDir);
          float h = d.y;
          vec3 col = skyGradient(d);
          float sd = max(dot(d, sunDir), 0.0);
          // Warm bloom around the sun bleeding into the horizon haze, plus a tight halo for the bloom pass.
          float glow = pow(sd, 6.0) * 0.16 + pow(sd, 48.0) * 0.4 + pow(sd, 700.0) * 0.7;
          col += sunColor * glow * mix(1.0, 0.45, night);
          if (stars > 0.0) {
            float above = smoothstep(0.015, 0.2, h) * (1.0 - smoothstep(0.985, 0.9985, sd));
            // A soft band of denser stars tilted across the sky.
            float bd = dot(d, vec3(0.44, 0.36, -0.82));
            float band = exp(-bd * bd * 13.0);
            float patchy = 0.8 + 0.2 * sin(d.x * 9.0 + d.z * 7.0) * sin(d.y * 11.0 + d.x * 5.0);
            vec3 st = starLayer(d, 85.0, 0.9 - 0.07 * band) + starLayer(d, 170.0, 0.94 - 0.3 * band) * 0.55;
            col += (st + vec3(0.04, 0.052, 0.1) * band * patchy) * stars * above;
          }
          if (night > 0.5) {
            // Moon: limb shading and a few mare patches on a disc facing the viewer.
            vec3 tx = normalize(cross(vec3(0.0, 1.0, 0.0), sunDir));
            vec3 ty = cross(sunDir, tx);
            vec2 uv = vec2(dot(d, tx), dot(d, ty)) / sqrt(max(1.0 - discEdge * discEdge, 1e-6));
            float r = length(uv);
            if (r < 1.0 && sd > 0.0) {
              float mare = smoothstep(0.42, 0.24, length(uv - vec2(-0.28, 0.32)));
              mare += smoothstep(0.33, 0.18, length(uv - vec2(0.22, 0.4)));
              mare += smoothstep(0.3, 0.16, length(uv - vec2(0.4, -0.04)));
              mare += smoothstep(0.25, 0.13, length(uv - vec2(-0.1, -0.36)));
              mare += smoothstep(0.15, 0.07, length(uv - vec2(-0.52, -0.1)));
              mare = min(mare, 1.0);
              float limb = 0.6 + 0.4 * sqrt(1.0 - r * r);
              vec3 moon = sunColor * 1.9 * limb * (1.0 - 0.45 * mare);
              col = mix(col, moon, smoothstep(1.0, 0.96, r));
            }
          } else {
            col = mix(col, sunColor * 5.0, smoothstep(discEdge, discEdge + 0.00012, sd));
          }
          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,side:vn,depthWrite:!1,fog:!1});this.dome=new Yt(new cc(5200,32,18),t),this.dome.renderOrder=-10,this.dome.frustumCulled=!1,this.group.add(this.dome)}apply(t,e){this.baseY=e;const n=this.uniforms;n.top.value.setHex(t.skyTop),n.mid.value.setHex(t.skyMid),n.horizon.value.setHex(t.skyHorizon),n.sunDir.value.set(...t.sunDir).normalize(),n.sunColor.value.setHex(t.sunDisc),n.stars.value=t.night?t.night.stars:0,n.night.value=t.night?1:0,n.discEdge.value=t.night?.9989:.99965;const i=n.sunDir.value;n.warmAmt.value=t.night?0:Ni.clamp((.5-i.y)/.3,0,1),n.sunAz.value.set(i.x,i.z),n.sunAz.value.lengthSq()<1e-6&&n.sunAz.value.set(1,0),n.sunAz.value.normalize();const r={h:0,s:0,l:0};n.warm.value.setHex(t.skyHorizon).lerp(new At(t.sunColor),.35).getHSL(r),n.warm.value.setHSL(r.h,Math.min(1,r.s*1.2+.05),Math.min(.8,r.l*1.04)),this.cloudUniforms.lit.value.setHex(t.cloudColor),this.cloudUniforms.shade.value.setHex(t.cloudShade),this.cloudUniforms.rim.value.setHex(t.night?t.sunDisc:t.sunColor);for(const a of[this.clouds,this.peaks,this.haze])a&&(this.group.remove(a),a.geometry.dispose(),a.material.dispose());this.clouds=this.buildClouds(t),this.peaks=this.buildPeaks(t),this.haze=this.buildHaze(t),this.group.add(this.clouds,this.peaks,this.haze)}horizonAt(t,e,n){const i=this.uniforms,r=Math.hypot(t,e)||1,a=(t*i.sunAz.value.x+e*i.sunAz.value.y)/r*.5+.5,o=(1-a)*(1-a);return n.copy(i.horizon.value).lerp(i.warm.value,i.warmAmt.value*a*a).lerp(i.mid.value,.3*i.warmAmt.value*o)}buildClouds(t){const e=[],n=[],i=[],r=new ci(1,1),a=r.attributes.position,o=[new D,new D,new D],l=new D,c=new D,d=new D,f=new D,h=new se,u=new Le,m=new tn,v=(S,A,_,M,T,F)=>{h.compose(S,u.setFromEuler(m.set(M,_,M*.6)),A);for(let B=0;B<a.count;B+=3){for(let O=0;O<3;O++)o[O].fromBufferAttribute(a,B+O).applyMatrix4(h),o[O].y<T&&(o[O].y=T);d.crossVectors(l.subVectors(o[1],o[0]),c.subVectors(o[2],o[0])),f.copy(o[0]).add(o[1]).add(o[2]).multiplyScalar(1/3),d.lengthSq()<1e-6?d.set(0,-1,0):(d.normalize(),d.dot(l.subVectors(f,S))<0&&d.negate());const V=Ni.clamp((f.y-T)/F,0,1);for(let O=0;O<3;O++)e.push(o[O].x,o[O].y,o[O].z),n.push(d.x,d.y,d.z),i.push(V)}},p=new D,g=new D;for(let S=0;S<t.cloudCount;S++){const A=Be(S*3.1+1)*Math.PI*2,_=750+Math.pow(Be(S*7.7+2),.7)*2500,M=350+Be(S*5.3+3)*260+_*.05,T=(75+Be(S*2.9+4)*135)*(.75+_/2600),F=Math.sin(A),B=-Math.cos(A),V=3+Math.floor(Be(S*1.3+5)*2.99),O=1+Math.floor(Be(S*4.1+6)*1.99),z=T*1.15;for(let H=0;H<V;H++){const N=(H-(V-1)/2)/V,Q=N*T*2.1+(zt(S,H)-.5)*T*.3,X=T*(.5+zt(H,S)*.3)*(1-Math.abs(N)*.9),et=(zt(S+3,H)-.5)*T*.4;p.set(Math.cos(A)*(_+et)+F*Q,M+X*.22,Math.sin(A)*(_+et)+B*Q),v(p,g.set(X*1.5,X*.8,X*1.15),Math.PI/2-A+(zt(S,H+9)-.5),(zt(H+5,S)-.5)*.5,M,z)}for(let H=0;H<O;H++){const N=(zt(S+11,H)-.5)*T*.9,Q=T*(.36+zt(H+2,S+7)*.2);p.set(Math.cos(A)*_+F*N,M+T*(.5+.2*H),Math.sin(A)*_+B*N),v(p,g.set(Q*1.25,Q*.95,Q*1.05),-A+zt(S+5,H)*3,(zt(H,S+13)-.5)*.6,M,z)}}const b=Math.ceil(t.cloudCount*.35);for(let S=0;S<b;S++){const A=Be(S*6.3+21)*Math.PI*2,_=1300+Be(S*2.7+22)*1900,M=760+Be(S*9.1+23)*220+_*.07,T=420+Be(S*3.7+24)*420;for(let F=0;F<2;F++){const B=(F-.5)*T*.9;p.set(Math.cos(A)*_+Math.sin(A)*B,M+F*9,Math.sin(A)*_-Math.cos(A)*B+F*T*.12),v(p,g.set(T*(.8-F*.25),6+F*3,T*(.07-F*.02)),Math.PI/2-A+.1,0,M-5,16)}}r.dispose();const x=new be;x.setAttribute("position",new Jt(e,3)),x.setAttribute("faceN",new Jt(n,3)),x.setAttribute("faceH",new Jt(i,1));const y=this.uniforms,C=new Ye({uniforms:{top:y.top,mid:y.mid,horizon:y.horizon,warm:y.warm,sunAz:y.sunAz,warmAmt:y.warmAmt,sunDir:y.sunDir,night:y.night,...this.cloudUniforms},vertexShader:`
        ${Jh}
        attribute vec3 faceN;
        attribute float faceH;
        uniform vec3 sunDir;
        uniform vec3 lit;
        uniform vec3 shade;
        uniform vec3 rim;
        uniform float night;
        varying vec3 vCol;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vec3 n = normalize(mat3(modelMatrix) * faceN);
          vec3 d = normalize(wp.xyz - cameraPosition);
          float sdc = max(dot(d, sunDir), 0.0);
          vec3 sky = skyGradient(d) + rim * (pow(sdc, 6.0) * 0.16 + pow(sdc, 48.0) * 0.4) * mix(1.0, 0.45, night);
          float ndl = dot(n, sunDir);
          float light = clamp(0.5 + 0.5 * ndl, 0.0, 1.0);
          // Lit toward the sun and upward; flat bellies stay in shade.
          float t = clamp(0.3 * faceH + 0.7 * light, 0.0, 1.0) * (0.45 + 0.55 * smoothstep(-0.85, -0.1, n.y));
          vec3 c = mix(shade, lit, t);
          c += rim * (pow(max(ndl, 0.0), 3.0) * 0.3 + pow(sdc, 10.0) * 0.22);
          // Distant clouds sink into the horizon haze.
          c = mix(c, sky, (1.0 - smoothstep(0.03, 0.27, d.y)) * 0.72);
          // At night: the sky itself plus a little moonlight, so a cloud is never a dark hole.
          vec3 nc = sky * 1.04 + rim * (0.01 + 0.06 * pow(max(ndl, 0.0), 2.0) + 0.025 * faceH * light);
          vCol = mix(c, nc, night);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,fragmentShader:`
        varying vec3 vCol;
        void main() {
          gl_FragColor = vec4(vCol, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,fog:!1}),w=new Yt(x,C);return w.frustumCulled=!1,w.renderOrder=-8,w}buildPeaks(t){const e=[],n=[],i=new At(t.peaks.color),r=t.peaks.snow!==null?new At(t.peaks.snow):null,a=t.peaks.height,o=t.peaks.mesa,l=new D(...t.sunDir).normalize(),c=-170,d=o?[0,.3,.9,1]:[0,.4,.74,1],f=o?[1,.4,.07,0]:[1,.6,.26,0],h=[{r:1520,segs:132,skip:1,hs:.5,freq:4.3,seed:3.1,dark:.7,haze:t.peaks.haze*.32},{r:2350,segs:132,skip:0,hs:.95,freq:3.1,seed:11.7,dark:.86,haze:t.peaks.haze*.68+.03},{r:3350,segs:120,skip:0,hs:1.5,freq:2.2,seed:23.3,dark:1,haze:t.peaks.haze*.95+.06}],u=new D,m=new At,v=new At,p=new At;for(const x of h){const y=a*x.hs,C=_=>{const M=(_%x.segs+x.segs)%x.segs,T=M/x.segs*Math.PI*2,F=Math.cos(T),B=Math.sin(T);if(o){const O=Tr(F*x.freq*.8+x.seed,B*x.freq*.8+x.seed*.37,1,2),z=.5+.2*Math.round(Be(Math.floor(T*x.freq*1.3)+x.seed)*2),H=Ni.smoothstep(O,.42,.5);return(.07+.04*zt(M,x.seed)+H*z)*y}let V=Tr(F*x.freq+x.seed,B*x.freq+x.seed*.37,1,4);return V=Math.pow(V,1.6)*(.5+.95*Tr(F*1.3+x.seed,B*1.3,1,2)),(.1+V*(.82+.36*zt(M,x.seed)))*y},w=(_,M)=>{const T=(_%x.segs+x.segs)%x.segs,F=M>0&&M<d.length-1,B=C(T),V=(T+(F?(zt(T+7,M+x.seed)-.5)*.6:0))/x.segs*Math.PI*2,O=B*.9+70,z=x.r-f[M]*O+(F?(zt(T,M+x.seed)-.5)*O*.3:0),H=c+(B-c)*d[M]+(F&&!o?(zt(M+x.seed,T)-.5)*B*.16:0);return[Math.cos(V)*z,H,Math.sin(V)*z]},S=a*(.34+.26*x.hs),A=(_,M,T)=>{const F=(_[0]+M[0]+T[0])/3,B=(_[1]+M[1]+T[1])/3,V=(_[2]+M[2]+T[2])/3;m.copy(i).multiplyScalar(x.dark);const O=r!==null&&B>S+(zt(_[0],_[2])-.5)*a*.16;O&&r&&m.copy(r);const z=M[0]-_[0],H=M[1]-_[1],N=M[2]-_[2],Q=T[0]-_[0],X=T[1]-_[1],et=T[2]-_[2];u.set(H*et-N*X,N*Q-z*et,z*X-H*Q).normalize(),u.x*F+u.z*V>0&&u.negate(),m.multiplyScalar((O?.66:.6)+.56*Math.max(0,u.dot(l)));for(const lt of[_,M,T]){const vt=Ni.clamp((lt[1]-c)/(y-c),0,1),I=Ni.clamp(x.haze+(1-vt)*(1-vt)*.4,0,.94);p.copy(m).lerp(this.horizonAt(lt[0],lt[2],v),I),e.push(lt[0],lt[1],lt[2]),n.push(p.r,p.g,p.b)}};for(let _=x.skip;_<d.length-1;_++)for(let M=0;M<x.segs;M++){const T=w(M,_),F=w(M+1,_),B=w(M,_+1),V=w(M+1,_+1);(M+_)%2===0?(A(T,B,F),A(F,B,V)):(A(T,B,V),A(T,V,F))}}const g=new be;g.setAttribute("position",new Jt(e,3)),g.setAttribute("color",new Jt(n,3));const b=new Yt(g,new Hn({vertexColors:!0,fog:!1,side:Sn}));return b.frustumCulled=!1,b.renderOrder=-9,b}buildHaze(t){const n=[-320,0,45,135],i=Ni.clamp(.34+t.peaks.haze*.5,0,.9),r=[i,i*.8,i*.3,0],a=[],o=[],l=new At,c=(h,u)=>{const m=h/48*Math.PI*2,v=Math.cos(m)*Qh,p=Math.sin(m)*Qh;this.horizonAt(v,p,l),a.push(v,n[u],p),o.push(l.r,l.g,l.b,r[u])};for(let h=0;h<n.length-1;h++)for(let u=0;u<48;u++)c(u,h),c(u,h+1),c(u+1,h),c(u+1,h),c(u,h+1),c(u+1,h+1);const d=new be;d.setAttribute("position",new Jt(a,3)),d.setAttribute("color",new Jt(o,4));const f=new Yt(d,new Hn({vertexColors:!0,transparent:!0,depthWrite:!1,fog:!1,side:Sn,forceSinglePass:!0}));return f.frustumCulled=!1,f.renderOrder=-8.5,f}update(t,e){this.uniforms.time.value=e,this.dome.position.copy(t),this.peaks&&this.peaks.position.set(t.x,this.baseY+(t.y-this.baseY)*.7,t.z),this.haze&&this.haze.position.copy(t),this.clouds&&(this.clouds.position.set(t.x,this.baseY,t.z),this.clouds.rotation.y=e*.0035)}}const td=(s,t,e)=>{const n=Math.max(0,Math.min(1,(e-s)/(t-s)));return n*n*(3-2*n)},es=s=>{let t=(s+Math.PI)%(Math.PI*2);return t<0&&(t+=Math.PI*2),t-Math.PI};class vb{constructor(t,e,n){R(this,"profile");R(this,"replays");R(this,"mode","menu");R(this,"paused",!1);R(this,"input");R(this,"sound");R(this,"physics");R(this,"world",null);R(this,"currentZoneId","honey_run");R(this,"runStats");R(this,"trickPopups",[]);R(this,"toasts",[]);R(this,"runStarted",!1);R(this,"splitDelta",null);R(this,"lastMedal",null);R(this,"wrongWay",!1);R(this,"hint","");R(this,"activeReplay",null);R(this,"replayTime",0);R(this,"replayPlaying",!0);R(this,"replaySpeed",1);R(this,"replayCam","chase");R(this,"garageYaw",-Math.PI*.58);R(this,"garagePitch",.14);R(this,"garageDragging",!1);R(this,"garageLastX",0);R(this,"garageLastY",0);R(this,"canvas");R(this,"visorMudEl");R(this,"renderer");R(this,"scene");R(this,"camera");R(this,"sunLight");R(this,"hemi");R(this,"headLamp");R(this,"sky");R(this,"post");R(this,"sunDir",new D(.4,.6,.4));R(this,"bikeModel");R(this,"ghost");R(this,"particles");R(this,"recorder",new l2);R(this,"modelState");R(this,"callbacks");R(this,"rafId",0);R(this,"lastFrameTime",0);R(this,"physicsAccum",0);R(this,"pendHop",!1);R(this,"pendHopCharge",0);R(this,"pendBarspin",!1);R(this,"pendingStart",0);R(this,"lastQualityAvg",0);R(this,"worldTime",0);R(this,"nextPopupId",1);R(this,"nextToastId",1);R(this,"camPos",new D);R(this,"camLook",new D);R(this,"camInitialized",!1);R(this,"camShake",0);R(this,"camKick",0);R(this,"fpRoll",0);R(this,"fpPitch",0);R(this,"fpYawLead",0);R(this,"fpBlend",1);R(this,"chaseYaw",0);R(this,"flash",0);R(this,"replayState");R(this,"headPos",new D);R(this,"headQuat",new Le);R(this,"sessionMarker",null);R(this,"lastSafeS",3);R(this,"splitTimes",[]);R(this,"clearedLogIds",new Set);R(this,"logState",new Map);R(this,"hudTickAccum",0);R(this,"runCoinsEarned",0);R(this,"prevTrailS",0);R(this,"wrongWayTimer",0);R(this,"dustAccum",0);R(this,"loop",t=>{this.rafId=requestAnimationFrame(this.loop);const e=Math.min(.05,Math.max(.001,(t-this.lastFrameTime)/1e3));this.lastFrameTime=t,this.worldTime+=e,this.watchFrameRate(e),this.mode==="riding"?this.updateRiding(e):this.mode==="menu"?this.updateMenuCamera(e):this.mode==="garage"?this.updateGarageCamera(e):this.mode==="replay"&&this.updateReplay(e),this.paused||this.bikeModel.update(e);const n=this.bikeModel.root.position;if(this.world&&this.world.updateVisuals(this.worldTime,e,n),this.sky.update(this.camera.position,this.worldTime),this.sunLight.position.copy(n).addScaledVector(this.sunDir,220),this.sunLight.target.position.copy(n),this.sunLight.target.updateMatrixWorld(),this.headLamp.visible){const i=this.bikeModel.root.rotation.y,r=Math.sin(i),a=Math.cos(i);this.headLamp.position.set(n.x+r*.55,n.y+1.08,n.z+a*.55),this.headLamp.target.position.set(n.x+r*13,n.y-.9,n.z+a*13),this.headLamp.target.updateMatrixWorld()}this.flash=Math.max(0,this.flash-e*1.6),this.post.setFlash(this.flash*.7),this.particles.update(e),this.post.render()});R(this,"tracksideSlot",-1);R(this,"activeWheelbase",1.2);R(this,"qualityLevel",0);R(this,"frameAccum",0);R(this,"frameCount",0);R(this,"qualityHold",3);R(this,"basePixelRatio",1);R(this,"debugHop",0);R(this,"onResize",()=>{this.camera.aspect=window.innerWidth/window.innerHeight,this.camera.updateProjectionMatrix(),this.renderer.setSize(window.innerWidth,window.innerHeight),this.post.setSize(window.innerWidth,window.innerHeight,this.renderer.getPixelRatio())});R(this,"onPointerDown",t=>{var e;this.sound.unlock(),this.mode==="garage"&&((e=t.target)==null?void 0:e.id)==="game-canvas"&&(this.garageDragging=!0,this.garageLastX=t.clientX,this.garageLastY=t.clientY)});R(this,"onPointerMove",t=>{if(!this.garageDragging)return;const e=t.clientX-this.garageLastX,n=t.clientY-this.garageLastY;this.garageLastX=t.clientX,this.garageLastY=t.clientY,this.garageYaw-=e*.01,this.garagePitch=Math.max(.04,Math.min(.9,this.garagePitch+n*.008))});R(this,"onPointerUp",()=>{this.garageDragging=!1});this.canvas=t,this.visorMudEl=e,this.callbacks=n,this.profile=Kv(),this.replays=fc(),this.input=new n2,this.input.setTiltEnabled(this.profile.settings.tiltSteering),this.sound=new uv,this.sound.setVolume(this.profile.settings.volume),this.renderer=new dv({canvas:this.canvas,antialias:!0,powerPreference:"high-performance"}),this.basePixelRatio=Math.min(window.devicePixelRatio||1,1.75),this.renderer.setPixelRatio(this.basePixelRatio),this.renderer.setSize(window.innerWidth,window.innerHeight),this.renderer.shadowMap.enabled=this.profile.settings.shadows,this.renderer.shadowMap.type=nd,this.renderer.toneMapping=Xl,this.renderer.toneMappingExposure=1,this.scene=new I0,this.camera=new Rn(this.profile.settings.fov,window.innerWidth/window.innerHeight,.1,9e3),this.sky=new gb,this.scene.add(this.sky.group),this.hemi=new Mf(14412542,3878694,.9),this.scene.add(this.hemi),this.sunLight=new Af(16774625,2.6),this.sunLight.castShadow=this.profile.settings.shadows,this.sunLight.shadow.mapSize.set(2048,2048),this.sunLight.shadow.camera.near=10,this.sunLight.shadow.camera.far=520;const i=58;this.sunLight.shadow.camera.left=-i,this.sunLight.shadow.camera.right=i,this.sunLight.shadow.camera.top=i,this.sunLight.shadow.camera.bottom=-i,this.sunLight.shadow.bias=-4e-4,this.sunLight.shadow.normalBias=.12,this.scene.add(this.sunLight),this.scene.add(this.sunLight.target),this.headLamp=new wf(16773330,30,80,.6,.9,1.15),this.headLamp.visible=!1,this.scene.add(this.headLamp),this.scene.add(this.headLamp.target);const r=this.getActiveBikeSpec();this.activeWheelbase=r.wheelbase;const a=Ws(this.profile,this.profile.selectedBikeId),o=wr(this.profile,this.profile.selectedBikeId);this.bikeModel=new Yd(r,a,o),this.scene.add(this.bikeModel.root),this.physics=new o2(r,{onHop:l=>this.handleHop(l),onLanding:(l,c,d,f,h)=>this.handleLanding(l,c,d,f,h),onPumpBoost:l=>this.handlePumpBoost(l),onTrick:(l,c,d)=>this.handleTrick(l,c,d),onManualComplete:(l,c)=>this.handleManualComplete(l,c),onStoppieComplete:l=>this.handleStoppieComplete(l),onCrash:l=>this.handleCrash(l),onBump:l=>this.handleBump(l)}),this.replayState={...this.physics.state},this.modelState={...this.physics.state},this.ghost=new sb(r,a,o,this.physics.state),this.scene.add(this.ghost.model.root),this.particles=new e2,this.scene.add(this.particles.object),this.post=new mb(this.renderer,this.scene,this.camera),this.post.enabled=this.profile.settings.postFx,this.post.setSize(window.innerWidth,window.innerHeight,this.renderer.getPixelRatio()),this.runStats=this.createEmptyRunStats("honey_run"),this.loadZoneWorld("honey_run"),this.positionBikeAtSpawn(),window.addEventListener("resize",this.onResize),window.addEventListener("pointerdown",this.onPointerDown),window.addEventListener("pointermove",this.onPointerMove),window.addEventListener("pointerup",this.onPointerUp),this.lastFrameTime=performance.now(),this.rafId=requestAnimationFrame(this.loop)}createEmptyRunStats(t){var e;return{zoneId:t,elapsedTime:0,score:0,comboScore:0,comboCount:0,comboTricks:[],maxSpeedKmh:0,maxAirHeight:0,maxAirTime:0,bunnyHops:0,maxManualTime:0,maxManualDist:0,maxStoppieTime:0,logsCleared:0,barspins:0,whips:0,backflips:0,frontflips:0,tabletops:0,spins:0,noHanders:0,pumpBoosts:0,cleanLandings:0,dropStomps:0,mudDistance:0,woodDistance:0,crashes:0,finished:!1,finishTime:0,currentCheckpoint:0,totalCheckpoints:((e=this.world)==null?void 0:e.checkpoints.length)??3,collectedTagIds:Object.keys(this.profile.collectedTags).filter(n=>this.profile.collectedTags[n])}}getActiveBikeSpec(){const t=Bi(this.profile.selectedBikeId),e=Ws(this.profile,t.id);return Zd(t,e)}refreshBikeAppearance(){const t=this.getActiveBikeSpec(),e=Ws(this.profile,this.profile.selectedBikeId),n=wr(this.profile,this.profile.selectedBikeId);this.physics.setSpec(t),this.activeWheelbase=t.wheelbase,this.bikeModel.rebuild(t,e,n),this.ghost.rebuild(t,e,n),this.bikeModel.setFirstPerson(this.mode==="riding"&&this.profile.settings.cameraMode==="first_person")}applySettings(){this.renderer.shadowMap.enabled=this.profile.settings.shadows&&this.qualityLevel<6,this.sunLight.castShadow=this.profile.settings.shadows&&this.qualityLevel<6,this.post.enabled=this.profile.settings.postFx&&this.qualityLevel<5,this.camera.fov=this.profile.settings.fov,this.camera.updateProjectionMatrix(),this.sound.setVolume(this.profile.settings.volume),this.input.setTiltEnabled(this.profile.settings.tiltSteering),this.bikeModel.setFirstPerson(this.mode==="riding"&&this.profile.settings.cameraMode==="first_person"),Jn(this.profile),this.callbacks.onProfileChange(this.profile)}loadZoneWorld(t){if(this.world&&this.world.zoneId===t)return;this.world&&(this.scene.remove(this.world.group),this.world.dispose()),this.currentZoneId=t,this.world=eb(t),this.scene.add(this.world.group);for(const i of this.world.cargoTags){const r=this.world.cargoTagMeshes.get(i.id);r&&(r.visible=!this.profile.collectedTags[i.id])}const e=this.world.theme,n=this.world.trail;this.sky.apply(e,n.pts[n.pts.length-1].y),this.scene.fog=new ec(e.fogColor,e.fogNear,e.fogFar),this.sunDir.set(...e.sunDir).normalize(),this.sunLight.color.setHex(e.sunColor),this.sunLight.intensity=e.sunIntensity,this.hemi.color.setHex(e.hemiSky),this.hemi.groundColor.setHex(e.hemiGround),this.hemi.intensity=e.hemiIntensity,this.renderer.toneMappingExposure=e.exposure,this.headLamp.visible=!!e.night,e.night&&this.headLamp.color.setHex(e.night.lamp),this.sound.setAmbience(e.ambience.wind,e.ambience.tone,e.ambience.birdsong,!!e.night)}positionBikeAtSpawn(){if(!this.world)return;const t=this.world.spawn;this.physics.reset(t.x,t.y,t.z,t.yaw),this.applyToModel(this.physics.state),this.camInitialized=!1}startZone(t){var e,n;if(this.sound.unlock(),this.world&&this.world.zoneId===t){this.beginZone(t);return}(n=(e=this.callbacks).onLoading)==null||n.call(e,yi(t)),window.clearTimeout(this.pendingStart),this.pendingStart=window.setTimeout(()=>this.beginZone(t),60)}beginZone(t){this.wrongWayTimer=0,this.pendHop=!1,this.pendBarspin=!1,this.camera.clearViewOffset(),this.qualityHold=2.5,this.loadZoneWorld(t),this.refreshBikeAppearance(),this.mode="riding",this.paused=!1,this.sessionMarker=null,this.clearedLogIds.clear(),this.logState.clear(),this.runCoinsEarned=0,this.trickPopups=[],this.particles.clear(),this.recorder.reset(),this.positionBikeAtSpawn(),this.runStats=this.createEmptyRunStats(t),this.ghost.load(t),this.runStarted=!1,this.splitTimes=[],this.splitDelta=null,this.lastMedal=null,this.lastSafeS=3,this.prevTrailS=3,this.wrongWay=!1,this.fpBlend=1,this.profile.settings.tiltSteering&&this.input.calibrateTilt(),this.bikeModel.setFirstPerson(this.profile.settings.cameraMode==="first_person"),this.callbacks.onModeChange("riding"),this.callbacks.onPauseChange(!1),this.callbacks.onHudUpdate()}restartRun(){this.startZone(this.currentZoneId)}respawnAtCheckpoint(){if(this.wrongWayTimer=0,!this.world)return;const t=this.world.trail;let e=Math.max(3,this.lastSafeS);for(let r=0;r<3;r++){for(const a of t.feats)e>a.s0-12&&e<a.s0+a.len+4&&(e=Math.max(3,a.s0-14));for(const a of this.world.structures){if(a.id==="start_deck")continue;const o=t.locate(a.x,a.z,20);o&&e>o.s-a.length*.5-10&&e<o.s+a.length*.5+4&&(e=Math.max(3,o.s-a.length*.5-12))}}const n=t.poseAt(e),i=this.world.sampleGround(n.x,n.z,1e6);this.physics.reset(n.x,i.height+.02,n.z,n.yaw,e>14?7.5:0),this.prevTrailS=e,this.runStats.comboScore=0,this.runStats.comboCount=0,this.runStats.comboTricks=[],this.camInitialized=!1,this.fpBlend=1,this.pushPopup("REWIND",0,"#93c5fd")}openMenu(){this.ghost.model.root.visible=!1,this.camera.clearViewOffset(),this.mode="menu",this.paused=!1,this.sound.silenceContinuous(),this.setVisorMud(0),this.post.setSpeed(0),this.refreshBikeAppearance(),this.bikeModel.setFirstPerson(!1),this.positionBikeAtSpawn(),this.callbacks.onModeChange("menu"),this.callbacks.onPauseChange(!1)}openGarage(){this.ghost.model.root.visible=!1,this.mode="garage",this.paused=!1,this.sound.silenceContinuous(),this.setVisorMud(0),this.post.setSpeed(0),this.refreshBikeAppearance(),this.bikeModel.setFirstPerson(!1),this.positionBikeAtSpawn(),this.callbacks.onModeChange("garage")}startReplay(t){this.ghost.model.root.visible=!1,this.camera.clearViewOffset(),this.sound.unlock(),this.loadZoneWorld(t.zoneId);const e=Bi(t.bikeId),n=Ws(this.profile,t.bikeId);this.bikeModel.rebuild(e,n,t.livery),this.activeReplay=t,this.replayTime=0,this.replayPlaying=!0,this.replaySpeed=1,this.replayCam="chase",this.mode="replay",this.paused=!1,this.sound.silenceContinuous(),this.setVisorMud(0),this.post.setSpeed(0),this.camInitialized=!1,this.bikeModel.setFirstPerson(!1),this.callbacks.onModeChange("replay")}setReplayCam(t){this.replayCam=t,this.bikeModel.setFirstPerson(t==="helmet"),this.camInitialized=!1}saveCurrentRunReplay(){if(!this.recorder.hasFrames())return null;const t=yi(this.currentZoneId),e=wr(this.profile,this.profile.selectedBikeId),n=this.recorder.buildSavedReplay(this.currentZoneId,t.name,this.profile.selectedBikeId,e,this.runStats.elapsedTime,this.runStats.score,this.runStats.finished);return this.replays=jv(n),this.callbacks.onReplaysChange(this.replays),this.pushToast("REPLAY SAVED",`${t.name} · ${n.duration.toFixed(1)}s`,"#38bdf8"),n}removeReplay(t){this.replays=Jv(t),this.callbacks.onReplaysChange(this.replays)}togglePause(t){this.mode==="riding"&&(this.paused=t!==void 0?t:!this.paused,this.paused&&this.sound.silenceContinuous(),this.callbacks.onPauseChange(this.paused))}cycleCamera(){const t=["first_person","chase","action"],e=t.indexOf(this.profile.settings.cameraMode),n=t[(e+1)%t.length];this.profile.settings.cameraMode=n,this.bikeModel.setFirstPerson(this.mode==="riding"&&n==="first_person"),this.camInitialized=!1,Jn(this.profile),this.callbacks.onProfileChange(this.profile);const i={first_person:"HELMET CAM",chase:"CHASE CAM",action:"LOW CHASE"};this.pushPopup(i[n],0,"#e2e8f0")}getMedalFor(t,e){if(e===void 0)return null;const n=yi(t).medals;return e<=n.gold?"gold":e<=n.silver?"silver":e<=n.bronze?"bronze":null}handleHop(t){this.sound.playHop(),this.runStats.bunnyHops+=1;const e=this.physics.state;this.particles.burst(e.x,e.y,e.z,-e.vx*.15,.6,-e.vz*.15,e.surface,8)}handlePumpBoost(t){this.sound.playPumpBoost(),this.runStats.pumpBoosts+=1,this.runStats.score+=100,this.pushPopup(`PUMP +${Math.max(1,Math.round(t*3.6))} KM/H`,100,"#38bdf8")}handleTrick(t,e,n){this.sound.playTrick(),t==="BARSPIN"&&(this.runStats.barspins+=1),t==="WHIP"&&(this.runStats.whips+=1),t==="BACKFLIP"&&(this.runStats.backflips+=1),t==="FRONTFLIP"&&(this.runStats.frontflips+=1),t==="TABLETOP"&&(this.runStats.tabletops+=1),(t==="360"||t==="720"||t==="1080")&&(this.runStats.spins+=1),t==="NO-HANDER"&&(this.runStats.noHanders+=1),this.addComboTrick(t,e,n)}handleManualComplete(t,e){t>this.runStats.maxManualTime&&(this.runStats.maxManualTime=t),e>this.runStats.maxManualDist&&(this.runStats.maxManualDist=e);const n=Math.round(t*140+e*6);this.runStats.score+=n,this.pushPopup(`MANUAL ${t.toFixed(1)}s`,n,"#fbbf24")}handleStoppieComplete(t){t>this.runStats.maxStoppieTime&&(this.runStats.maxStoppieTime=t);const e=Math.round(t*240);this.runStats.score+=e,this.pushPopup(`STOPPIE ${t.toFixed(1)}s`,e,"#38bdf8")}handleBump(t){this.camShake=Math.max(this.camShake,Math.min(.5,t*1.6)),this.camKick=Math.max(this.camKick,t*.5),t>.1&&this.sound.playLanding(Math.min(1,t*2.5),this.physics.state.surface)}handleLanding(t,e,n,i,r){const a=this.physics.state;if(this.sound.playLanding(e/12,a.surface),n>2.2&&t!=="sketchy"&&this.sound.playCheer(Math.min(.8,n/6)),this.camShake=Math.max(this.camShake,Math.min(.45,e*.03)),this.camKick=Math.max(this.camKick,Math.min(.5,e*.035)),this.rumble(Math.min(1,e/11),140),this.particles.burst(a.x,a.y,a.z,a.vx*.2,1,a.vz*.2,a.surface,t==="sketchy"?22:14),n>this.runStats.maxAirHeight&&(this.runStats.maxAirHeight=n),i>this.runStats.maxAirTime&&(this.runStats.maxAirTime=i),n>1.6&&this.addComboTrick(`${n.toFixed(1)} m AIR`,Math.round(n*80),"#fb923c"),t!=="sketchy")if(this.runStats.cleanLandings+=1,r&&(this.runStats.dropStomps+=1,this.addComboTrick("DROP",200,"#f97316")),this.runStats.comboScore>0){const o=Math.min(4,1+(this.runStats.comboCount-1)*.35),l=Math.round(this.runStats.comboScore*o*(t==="stomped"?1.25:1));this.runStats.score+=l,l>0&&this.checkComboChallenge(l);const c=this.runStats.comboTricks.filter(f=>!f.endsWith("AIR")&&f!=="DROP").length,d=(t==="stomped"?"STOMPED":"CLEAN")+(c>=2?` · ${c}-TRICK COMBO`:"");this.pushPopup(d,l,t==="stomped"?"#a3e635":"#4ade80")}else t==="stomped"&&i>.5&&(this.runStats.score+=80,this.pushPopup("STOMPED",80,"#a3e635"));else{const o=Math.round(this.runStats.comboScore*.4);this.runStats.score+=o,this.pushPopup("SKETCHY",o,"#f59e0b")}this.runStats.comboScore=0,this.runStats.comboCount=0,this.runStats.comboTricks=[]}handleCrash(t){this.sound.playCrash(),this.camShake=.8,this.flash=1,this.rumble(1,380),this.runStats.crashes+=1,this.runStats.comboScore=0,this.runStats.comboCount=0,this.runStats.comboTricks=[];const e=this.physics.state;this.particles.burst(e.x,e.y+.3,e.z,e.vx*.3,2.2,e.vz*.3,e.surface,34),this.pushPopup(t.toUpperCase(),0,"#f87171")}rumble(t,e){var n,i;if(!(!this.input.getLastState().usingGamepad||t<.15))try{const r=navigator.getGamepads?navigator.getGamepads():[];for(const a of r){const o=a==null?void 0:a.vibrationActuator;(i=(n=o==null?void 0:o.playEffect)==null?void 0:n.call(o,"dual-rumble",{duration:e,strongMagnitude:t,weakMagnitude:t*.6}))==null||i.catch(()=>{})}}catch{}}addComboTrick(t,e,n){this.runStats.comboScore+=e,this.runStats.comboCount+=1,this.runStats.comboTricks.push(t),this.pushPopup(t,e,n)}pushPopup(t,e,n){this.trickPopups.unshift({id:this.nextPopupId++,text:t,points:e,color:n,timeLeft:2.2}),this.trickPopups.length>4&&this.trickPopups.pop()}pushToast(t,e,n){this.toasts.unshift({id:this.nextToastId++,title:t,subtitle:e,accent:n,timeLeft:3.8}),this.toasts.length>3&&this.toasts.pop()}watchFrameRate(t){if(document.hidden||this.paused)return;if(this.qualityHold>0){this.qualityHold-=t;return}if(this.frameAccum+=t,this.frameCount++,this.frameAccum<1.6)return;const e=this.frameAccum/this.frameCount;this.frameAccum=0,this.frameCount=0,e>1/43&&this.qualityLevel<6&&!(this.lastQualityAvg>0&&e>this.lastQualityAvg*.92)&&(this.lastQualityAvg=e,this.qualityLevel++,this.applyQuality(),this.qualityHold=1.2)}applyQuality(){const t=this.qualityLevel,e=[1,.8,.66,.66,.55,.55,.45][t]*this.basePixelRatio;this.renderer.setPixelRatio(Math.max(.5,e)),this.post.setBloom(t<3),t>=4&&this.sunLight.shadow.mapSize.set(1024,1024),t>=4&&this.sunLight.shadow.map&&(this.sunLight.shadow.map.dispose(),this.sunLight.shadow.map=null),this.post.enabled=this.profile.settings.postFx&&t<5,t>=6&&(this.renderer.shadowMap.enabled=!1,this.sunLight.castShadow=!1),this.renderer.setSize(window.innerWidth,window.innerHeight),this.post.setSize(window.innerWidth,window.innerHeight,this.renderer.getPixelRatio())}applyToModel(t){const e=this.modelState;if(Object.assign(e,t),t.grounded&&!t.crashed){const n=this.physics_wheelbase()*.5;t.pivotMode==="rear"?e.y=t.y-Math.sin(t.pitch)*n:t.pivotMode==="front"&&(e.y=t.y+Math.sin(t.pitch)*n)}this.bikeModel.applyPhysicsState(e)}physics_wheelbase(){return this.activeWheelbase}debugSim(t,e={},n=0){const i=Math.round(t*60);for(let r=0;r<i;r++){const a={...e};if(n>0&&this.world){const o=this.physics.state,l=this.world.trail.poseAt(Math.max(0,o.trailS)+6+Math.abs(o.speed)*.55),c=es(Math.atan2(l.x-o.x,l.z-o.z)-o.yaw);a.steer=Math.max(-1,Math.min(1,c*2.6)),a.lean=Math.abs(a.steer)>.35?a.steer:0,a.throttle=o.speed<n?1:0;for(const d of this.world.hopLogs){const f=(d.s-o.trailS)/Math.max(1,o.speed);f>.22&&f<.75?(this.debugHop=Math.min(1,this.debugHop+2.6/60),a.hopHeld=!0,a.hopCharge=this.debugHop):f<=.22&&f>.08&&this.debugHop>0&&(a.hopJustReleased=!0,a.hopCharge=this.debugHop,this.debugHop=0)}}this.updateRiding(1/60,a)}}debugWarp(t,e=8){if(!this.world)return;const n=this.world.trail.poseAt(t),i=this.world.sampleGround(n.x,n.z,1e6);this.physics.reset(n.x,i.height+.02,n.z,n.yaw,e),this.prevTrailS=t,this.lastSafeS=t,this.camInitialized=!1}updateRiding(t,e){var f,h;const n=this.input.poll(t,this.profile.settings);if(e&&Object.assign(n,e),n.pausePressed){this.togglePause();return}if(this.paused)return;if(n.cameraTogglePressed&&this.cycleCamera(),n.checkpointPressed&&this.respawnAtCheckpoint(),n.restartPressed){this.restartRun();return}if(n.setMarkerPressed){const u=this.physics.state;u.grounded&&!u.crashed&&(this.sessionMarker={x:u.x,y:u.y,z:u.z,yaw:u.yaw},this.pushPopup("MARKER SET",0,"#a3e635"))}if(n.gotoMarkerPressed&&this.sessionMarker){const u=this.sessionMarker;this.physics.reset(u.x,u.y+.05,u.z,u.yaw),this.camInitialized=!1,this.pushPopup("BACK TO MARKER",0,"#38bdf8")}const i=1/120;this.physicsAccum=Math.min(.1,this.physicsAccum+t);const r=this.physics.state.x,a=this.physics.state.z;let o=!0;if(this.world)for(n.hopJustReleased&&(this.pendHop=!0,this.pendHopCharge=n.hopCharge),n.barspinPressed&&(this.pendBarspin=!0);this.physicsAccum>=i;)n.hopJustReleased=o&&this.pendHop,n.barspinPressed=o&&this.pendBarspin,n.hopJustReleased&&(n.hopCharge=this.pendHopCharge),this.physics.step(i,n,this.world),this.physicsAccum-=i,o&&(this.pendHop=!1,this.pendBarspin=!1),o=!1;const l=this.physics.state;if(l.crashed&&l.crashTimer>2.1&&this.respawnAtCheckpoint(),!this.runStarted&&this.world&&!l.crashed&&(l.trailS>=this.world.startS||Math.hypot(l.x-this.world.spawn.x,l.z-this.world.spawn.z)>16)&&(this.runStarted=!0,this.sound.playCheckpoint(),this.pushPopup("GO",0,"#a3e635")),this.runStarted&&!this.runStats.finished&&(this.runStats.elapsedTime+=t),l.trailS>=0&&!l.crashed){l.grounded&&l.onTrail&&l.speed>3&&l.trailS>this.lastSafeS+1&&(this.lastSafeS=l.trailS-16);const u=l.trailS-this.prevTrailS;u<-.02&&l.speed>2.5&&!this.runStats.finished?this.wrongWayTimer+=t:u>.01&&(this.wrongWayTimer=0),this.wrongWay=this.wrongWayTimer>1.2,this.prevTrailS=l.trailS}const c=Math.abs(l.speed)*3.6;c>this.runStats.maxSpeedKmh&&(this.runStats.maxSpeedKmh=c),l.manualActive&&(l.manualDist>this.runStats.maxManualDist&&(this.runStats.maxManualDist=l.manualDist),l.manualTime>this.runStats.maxManualTime&&(this.runStats.maxManualTime=l.manualTime)),l.stoppieActive&&l.stoppieTime>this.runStats.maxStoppieTime&&(this.runStats.maxStoppieTime=l.stoppieTime),!l.grounded&&!l.crashed&&(l.airTime>this.runStats.maxAirTime&&(this.runStats.maxAirTime=l.airTime),l.airPeakHeight>this.runStats.maxAirHeight&&(this.runStats.maxAirHeight=l.airPeakHeight)),this.checkHopLogs(l);const d=Math.hypot(l.x-r,l.z-a);l.grounded&&!l.crashed&&d>.001&&d<3&&(l.surface==="mud"&&(this.runStats.mudDistance+=d),l.surface==="wood"&&(this.runStats.woodDistance+=d)),this.emitTrailParticles(t,l),this.checkCheckpoints(l),this.checkCargoTags(l),this.evaluateZoneChallenges(),this.applyToModel(l),(h=(f=this.bikeModel).update)==null||h.call(f,t),this.sound.updateContinuous(l,l.pedalCadence>.3&&l.grounded),this.runStarted&&this.recorder.record(this.runStats.elapsedTime,t,this.modelState),this.setVisorMud(this.profile.settings.cameraMode==="first_person"?l.mudVisorAmount:0),this.updateRidingCamera(t,l,this.profile.settings.cameraMode),this.ghost.update(this.runStats.elapsedTime,t,this.runStarted&&!this.runStats.finished&&this.profile.settings.ghost,l.x,l.z);for(let u=this.trickPopups.length-1;u>=0;u--)this.trickPopups[u].timeLeft-=t,this.trickPopups[u].timeLeft<=0&&this.trickPopups.splice(u,1);for(let u=this.toasts.length-1;u>=0;u--)this.toasts[u].timeLeft-=t,this.toasts[u].timeLeft<=0&&this.toasts.splice(u,1);this.splitDelta&&(this.splitDelta.timeLeft-=t,this.splitDelta.timeLeft<=0&&(this.splitDelta=null)),this.hudTickAccum+=t,this.hudTickAccum>=.033&&(this.hudTickAccum=0,this.hint=this.computeHint(l),this.callbacks.onHudUpdate())}computeHint(t){if(!this.world||!this.profile.settings.showKeyHints||t.crashed||this.runStats.finished)return"";if(!this.runStarted)return"<kbd>W</kbd> pedal &nbsp; <kbd>A</kbd><kbd>D</kbd> steer &nbsp; <kbd>S</kbd> brake — the clock starts at the gate";if(!t.grounded)return t.airTime>.35&&t.airPeakHeight>1.2?"<kbd>←</kbd><kbd>→</kbd> whip &nbsp; <kbd>F</kbd> barspin &nbsp; <kbd>G</kbd> tabletop &nbsp; <kbd>H</kbd> no-hander &nbsp; <kbd>↓</kbd><kbd>↑</kbd> flip &nbsp; <kbd>A</kbd>+<kbd>←</kbd> 360":"";if(t.pivotMode==="rear"&&t.balance>.15)return"Feather <kbd>↓</kbd> to hold the green zone · <kbd>S</kbd> drops the front wheel";if(t.pivotMode==="front"&&t.balance<-.15)return"Ease off <kbd>S</kbd> if the rear climbs too high";if(t.trailS<0)return"";const e=this.world.trail,n=10+Math.abs(t.speed)*1.9;for(const r of e.feats){const a=r.s0-t.trailS;if(!(a<-r.len||a>n)&&!(a<-2&&r.kind!=="rollers"&&r.kind!=="mud"&&r.kind!=="rocks"&&r.kind!=="roots"))switch(r.kind){case"log":return"Hold <kbd>SPACE</kbd> to crouch, release just before the log to hop it — or take the gap beside it";case"rollers":return"Hold <kbd>SHIFT</kbd> down the back of each roller to pump for free speed";case"table":return"Tabletop — stay off the brakes and land on the far slope";case"double":return"Gap jump — commit. Too slow and you will come up short";case"ledge":return"Drop — keep your speed, stay level, land both wheels together";case"mud":return"Mud — slow and slippery, keep it straight";case"rocks":return"Rock garden — stay loose and off the brakes";case"roots":return"Roots — light on the bars, no sudden steering";case"mound":return""}}for(const r of this.world.structures){if(r.id==="start_deck")continue;const a=Math.hypot(r.x-t.x,r.z-t.z)-r.length*.5;if(a<n&&a>-2)return r.kind==="kicker"?"Wooden kicker — hit it straight":"Timber bridge — it is narrow, look where you want to go"}const i=Math.min(e.pts.length-1,Math.max(0,Math.round(t.trailS+n*.6)));return Math.abs(e.pts[i].curv)>.045?"Berm — steer with <kbd>A</kbd><kbd>D</kbd> and lean <kbd>←</kbd><kbd>→</kbd> into it for more grip":t.speed>5&&this.runStats.maxManualTime<2?"Clear straight: hold <kbd>↓</kbd> to lift the front wheel into a manual":t.speed>6&&this.runStats.maxStoppieTime<1?"Try a stoppie: hold <kbd>↑</kbd> and squeeze <kbd>S</kbd>":""}emitTrailParticles(t,e){if(!e.grounded||e.crashed)return;const n=Math.abs(e.speed);if(n<3)return;const i=Math.sin(e.yaw),r=Math.cos(e.yaw),a=e.surface==="mud"?46:e.sliding>.25?60*e.sliding:e.surface==="wood"?0:3+n*.7;for(this.dustAccum+=a*t;this.dustAccum>=1;){this.dustAccum-=1;const o=this.physics_wheelbase()*.5;this.particles.emit(e.x-i*o,e.y+.06,e.z-r*o,-e.vx*.12,e.surface==="mud"?2.6:.7+e.sliding*1.2,-e.vz*.12,e.surface,e.sliding>.25||e.surface==="mud"?1.4:1)}}checkHopLogs(t){if(!(!this.world||this.world.hopLogs.length===0||t.crashed||t.trailS<0))for(const e of this.world.hopLogs){if(this.clearedLogIds.has(e.id))continue;const n=t.trailS-e.s;if(n>-.9&&n<.9){const i=this.world.trail.locate(t.x,t.z,12);if(!i||i.lat*e.side>e.edge-.1){this.logState.set(e.id,-1);continue}const r=t.y-e.y,a=this.logState.get(e.id);this.logState.set(e.id,a===void 0?r:Math.min(a,r))}else if(n>=.9&&n<6){const i=this.logState.get(e.id);i!==void 0&&(this.logState.delete(e.id),i>=e.height*.9&&(this.clearedLogIds.add(e.id),this.runStats.logsCleared+=1,this.runStats.score+=220,this.sound.playTrick(),this.pushPopup(`CLEARED ${e.label.toUpperCase()}`,220,"#a3e635")))}}}checkCheckpoints(t){var a;if(!this.world||this.runStats.finished||t.crashed)return;const e=this.runStats.currentCheckpoint;if(e>=this.world.checkpoints.length)return;const n=this.world.checkpoints[e];if(t.trailS<n.s||t.trailS>n.s+30||Math.hypot(t.x-n.x,t.z-n.z)>n.width+28)return;this.runStats.currentCheckpoint+=1,this.splitTimes.push(this.runStats.elapsedTime);const i=(a=this.profile.bestSplits)==null?void 0:a[this.currentZoneId],r=i&&i[e]!==void 0?this.runStats.elapsedTime-i[e]:null;if(this.splitDelta={value:r,label:n.label??"",timeLeft:3.2},n.isFinish){this.runStats.finished=!0,this.runStats.finishTime=this.runStats.elapsedTime,this.sound.playFinish(),this.sound.playCheer(1);let o=!1;const l=this.profile.bestTimes[this.currentZoneId];(l===void 0||this.runStats.finishTime<l)&&(this.profile.bestTimes[this.currentZoneId]=Math.round(this.runStats.finishTime*100)/100,this.profile.bestSplits||(this.profile.bestSplits={}),this.profile.bestSplits[this.currentZoneId]=this.splitTimes.slice(),ib(this.currentZoneId,this.runStats.finishTime,this.recorder.getFrames()),o=!0);const c=this.profile.bestScores[this.currentZoneId]??0;this.runStats.score>c&&(this.profile.bestScores[this.currentZoneId]=Math.round(this.runStats.score)),this.lastMedal=this.getMedalFor(this.currentZoneId,this.runStats.finishTime);const f=40+(this.lastMedal==="gold"?150:this.lastMedal==="silver"?90:this.lastMedal==="bronze"?50:0)+Math.round(this.runStats.score*.02);this.awardMudCoins(f),this.runCoinsEarned+=f,this.evaluateZoneChallenges(),this.saveCurrentRunReplay(),Jn(this.profile),this.callbacks.onProfileChange(this.profile),this.callbacks.onRunFinished({...this.runStats},o,this.runCoinsEarned)}else this.sound.playCheckpoint(),this.runStats.score+=150}checkCargoTags(t){if(!(!this.world||this.world.cargoTags.length===0))for(const e of this.world.cargoTags){if(this.profile.collectedTags[e.id])continue;const n=t.x-e.x,i=t.y+.8-e.y,r=t.z-e.z;if(n*n+i*i*.6+r*r<2.3*2.3){this.profile.collectedTags[e.id]=!0,this.runStats.collectedTagIds.push(e.id);const a=this.world.cargoTagMeshes.get(e.id);a&&(a.visible=!1),this.sound.playCargoTag(),this.particles.burst(e.x,e.y,e.z,0,2,0,"sparkle",26),this.awardMudCoins(45),this.runCoinsEarned+=45,this.runStats.score+=350;const o=this.world.cargoTags.filter(l=>this.profile.collectedTags[l.id]).length;this.pushToast("COWBELL",`${e.label} (${o}/${this.world.cargoTags.length}) · +45 credits`,"#facc15"),Jn(this.profile),this.callbacks.onProfileChange(this.profile)}}}checkComboChallenge(t){const e=yi(this.currentZoneId);for(const n of e.challenges)n.type==="combo_score"&&!this.profile.completedChallenges[n.id]&&t>=n.target&&this.completeChallenge(n)}evaluateZoneChallenges(){const t=yi(this.currentZoneId),e=this.runStats,n=this.world?this.world.cargoTags.filter(i=>this.profile.collectedTags[i.id]).length:0;for(const i of t.challenges){if(this.profile.completedChallenges[i.id])continue;let r=!1;switch(i.type){case"speed":r=e.maxSpeedKmh>=i.target;break;case"air_height":r=e.maxAirHeight>=i.target;break;case"air_time":r=e.maxAirTime>=i.target;break;case"bunny_hop":r=e.bunnyHops>=i.target;break;case"manual_time":r=e.maxManualTime>=i.target;break;case"manual_dist":r=e.maxManualDist>=i.target;break;case"stoppie_time":r=e.maxStoppieTime>=i.target;break;case"log_clear":r=e.logsCleared>=i.target;break;case"barspin":r=e.barspins>=i.target;break;case"whip":r=e.whips>=i.target;break;case"backflip":r=e.backflips>=i.target;break;case"frontflip":r=e.frontflips>=i.target;break;case"tabletop":r=e.tabletops>=i.target;break;case"spin":r=e.spins>=i.target;break;case"nohander":r=e.noHanders>=i.target;break;case"pump_boosts":r=e.pumpBoosts>=i.target;break;case"clean_landings":r=e.cleanLandings>=i.target;break;case"drop_stomp":r=e.dropStomps>=i.target;break;case"mud_traverse":r=e.mudDistance>=i.target;break;case"wood_ride":r=e.woodDistance>=i.target;break;case"total_score":r=e.score>=i.target;break;case"cargo_tags":r=n>=i.target;break;case"finish_run":r=e.finished;break;case"finish_time":r=e.finished&&e.finishTime<=i.target;break;case"no_crash_finish":r=e.finished&&e.crashes===0;break}r&&this.completeChallenge(i)}}completeChallenge(t){this.profile.completedChallenges[t.id]=!0,this.awardMudCoins(t.reward),this.runCoinsEarned+=t.reward,this.sound.playChallengeComplete(),this.pushToast("CHALLENGE COMPLETE",`${t.title} · +${t.reward} credits`,"#a3e635"),Jn(this.profile),this.callbacks.onProfileChange(this.profile)}awardMudCoins(t){this.profile.mudCoins+=t}updateRidingCamera(t,e,n){this.camShake=Math.max(0,this.camShake-t*2.4),this.camKick=Math.max(0,this.camKick-t*3.2);const i=Math.abs(e.speed),r=e.grounded&&!e.crashed?(e.surface==="rock"?.03:e.surface==="wood"?.012:.006)*td(2,14,i):0,a=this.camShake*.07+r,o=(Math.random()-.5)*a,l=(Math.random()-.5)*a-this.camKick*.12,d=(n==="first_person"?this.profile.settings.fov:this.profile.settings.fov-22)+Math.min(13,Math.max(0,(i-7)*.85));this.camera.fov+=(d-this.camera.fov)*Math.min(1,t*5),this.camera.updateProjectionMatrix(),this.post.setSpeed(td(11,24,i)*(n==="first_person"?.7:.4));const f=Math.sin(e.yaw),h=Math.cos(e.yaw),u=n==="first_person"&&!e.crashed?1:0;if(this.fpBlend+=(u-this.fpBlend)*Math.min(1,t*(u?12:5)),n==="first_person"&&!e.crashed){this.bikeModel.getHelmetWorldTransform(this.headPos,this.headQuat);const A=Math.abs(e.flipAccumulator)>.7||!e.grounded&&Math.abs(es(e.pitch))>1,_=e.grounded?e.pitch-e.groundPitch:0;let T=(A?e.pitch-.1:e.grounded?e.groundPitch*.72+_*.42-.17:es(e.pitch)*.55-.2)-this.fpPitch;A&&(T=es(T)),this.fpPitch+=T*Math.min(1,t*(A?18:9)),A||(this.fpPitch=es(this.fpPitch));const F=e.roll*.32+e.tabletopAmount*.32;this.fpRoll+=(F-this.fpRoll)*Math.min(1,t*8);const B=Math.max(-.18,Math.min(.18,e.yawVel*.085+e.steerAngle*.14));this.fpYawLead+=(B-this.fpYawLead)*Math.min(1,t*3.8);const V=e.yaw+this.fpYawLead+e.whipAngle*.14+e.spinAngle,O=Math.cos(this.fpPitch),z=Math.sin(this.fpPitch),H=Math.sin(V)*O,N=z,Q=Math.cos(V)*O,X=-Math.cos(V),et=Math.sin(V),lt=Math.cos(this.fpRoll),vt=Math.sin(this.fpRoll);this.camera.position.set(this.headPos.x+o,this.headPos.y+.04+l,this.headPos.z),this.camera.up.set(-Math.sin(V)*z*lt+X*vt,O*lt,-Math.cos(V)*z*lt+et*vt).normalize(),this.camera.lookAt(this.camera.position.x+H*10,this.camera.position.y+N*10,this.camera.position.z+Q*10),this.camPos.copy(this.camera.position),this.camLook.set(e.x+f*4,e.y+1,e.z+h*4),this.chaseYaw=e.yaw,this.camInitialized=!0;return}this.camera.up.set(0,1,0);const m=n==="action",v=e.crashed,p=v?5.2:m?2.9:5,g=v?2.4:m?1.25:2.3,b=v?0:m?3.5:4.5,x=i>2&&!e.crashed?Math.atan2(e.vx,e.vz):e.yaw;this.camInitialized||(this.chaseYaw=e.yaw),this.chaseYaw+=es(x*.6+e.yaw*.4-this.chaseYaw+(Math.abs(es(x-e.yaw))>2,0))*Math.min(1,t*4.5);const y=Math.sin(this.chaseYaw),C=Math.cos(this.chaseYaw),w=new D(e.x-y*p,e.y+g+(e.grounded?0:.4),e.z-C*p);if(this.world){const A=this.world.sampleGround(w.x,w.z,w.y+3).height;w.y<A+.9&&(w.y=A+.9)}const S=new D(e.x+y*b,e.y+.95,e.z+C*b);this.camInitialized?(this.camPos.x+=(w.x-this.camPos.x)*Math.min(1,t*(m?11:7.5)),this.camPos.z+=(w.z-this.camPos.z)*Math.min(1,t*(m?11:7.5)),this.camPos.y+=(w.y-this.camPos.y)*Math.min(1,t*5.5),this.camLook.lerp(S,Math.min(1,t*12))):(this.camPos.copy(w),this.camLook.copy(S),this.camInitialized=!0),this.camera.position.set(this.camPos.x+o,this.camPos.y+l,this.camPos.z),this.camera.lookAt(this.camLook)}updateMenuCamera(t){var a,o;const e=this.bikeModel.root.position;this.applyToModel(this.physics.state),(o=(a=this.bikeModel).update)==null||o.call(a,t);const n=this.physics.state.yaw,i=n+Math.PI*.78+Math.sin(this.worldTime*.16)*.38,r=4.6;this.camera.fov+=(48-this.camera.fov)*Math.min(1,t*4),this.camera.updateProjectionMatrix(),this.camera.up.set(0,1,0),this.camera.position.set(e.x+Math.sin(i)*r,e.y+1.25+Math.sin(this.worldTime*.23)*.12,e.z+Math.cos(i)*r),this.camera.lookAt(e.x-Math.cos(n)*.9,e.y+1,e.z+Math.sin(n)*.9)}updateGarageCamera(t){var l,c;const e=this.bikeModel.root.position;this.applyToModel(this.physics.state),(c=(l=this.bikeModel).update)==null||c.call(l,t);const n=3.3,i=this.physics.state.yaw+this.garageYaw,r=n*Math.cos(this.garagePitch);this.camera.fov+=(40-this.camera.fov)*Math.min(1,t*4);const a=window.innerWidth,o=window.innerHeight;a>760?this.camera.setViewOffset(a,o,a*.19,0,a,o):this.camera.clearViewOffset(),this.camera.updateProjectionMatrix(),this.camera.up.set(0,1,0),this.camera.position.set(e.x+Math.sin(i)*r,e.y+.85+n*Math.sin(this.garagePitch),e.z+Math.cos(i)*r),this.camera.lookAt(e.x,e.y+.82,e.z)}updateReplay(t){var r,a;if(!this.activeReplay||this.activeReplay.frames.length===0)return;const e=this.activeReplay.frames,n=e[e.length-1].t;this.replayPlaying&&(this.replayTime+=t*this.replaySpeed,this.replayTime>n&&(this.replayTime=e[0].t)),this.replayTime<e[0].t&&(this.replayTime=e[0].t),c2(e,this.replayTime,this.replayState),this.bikeModel.applyPhysicsState(this.replayState),(a=(r=this.bikeModel).update)==null||a.call(r,t);const i=this.replayState;if(this.replayCam==="helmet")this.updateRidingCamera(t,i,"first_person");else if(this.replayCam==="orbit"){this.camera.up.set(0,1,0);const o=this.worldTime*.5;this.camera.position.set(i.x+Math.sin(o)*5,i.y+2.1,i.z+Math.cos(o)*5),this.camera.lookAt(i.x,i.y+.9,i.z)}else if(this.replayCam==="trackside"){this.camera.up.set(0,1,0);const o=Math.floor(this.replayTime/3.2),l=this.replayState;if(!this.camInitialized||this.tracksideSlot!==o){this.tracksideSlot=o;const c=16+Math.abs(i.speed)*1.1,d=o%2===0?1:-1,f=l.x+Math.sin(l.yaw)*c-Math.cos(l.yaw)*5.5*d,h=l.z+Math.cos(l.yaw)*c+Math.sin(l.yaw)*5.5*d,u=this.world?this.world.sampleGround(f,h,1e6).height:l.y;this.camPos.set(f,u+1.5,h),this.camInitialized=!0}this.camera.position.copy(this.camPos),this.camera.fov+=(38-this.camera.fov)*Math.min(1,t*6),this.camera.updateProjectionMatrix(),this.camera.lookAt(i.x,i.y+.9,i.z)}else this.updateRidingCamera(t,i,"chase");this.post.setSpeed(0),this.hudTickAccum+=t,this.hudTickAccum>=.06&&(this.hudTickAccum=0,this.callbacks.onHudUpdate())}setVisorMud(t){this.visorMudEl&&(this.visorMudEl.style.opacity=String(Math.min(.88,t*.9)))}dispose(){cancelAnimationFrame(this.rafId),window.removeEventListener("resize",this.onResize),window.removeEventListener("pointerdown",this.onPointerDown),window.removeEventListener("pointermove",this.onPointerMove),window.removeEventListener("pointerup",this.onPointerUp),this.input.dispose(),this.renderer.dispose()}}function ns(s){const t=Math.floor(s/60),e=s%60;return`${t}:${e<10?"0":""}${e.toFixed(2)}`}function bb(s){return["No","One","Two","Three","Four","Five","Six","Seven","Eight","Nine","Ten","Eleven","Twelve"][s]??String(s)}const xb=["gold","silver","bronze"];class yb{constructor(t,e){R(this,"root");R(this,"engine");R(this,"menuSub","home");R(this,"garageTab","bikes");R(this,"showPauseSettings",!1);R(this,"pendingZone",null);R(this,"challengesExpanded",!0);R(this,"finishModalData",null);R(this,"touchHud",!1);R(this,"hudRefs",{});R(this,"hudCache",{});R(this,"replayRefs",{});this.root=t,this.engine=e,this.render()}onModeChange(t){this.finishModalData=null,this.showPauseSettings=!1,t==="menu"&&(this.menuSub="home"),this.render()}showLoading(t){this.root.innerHTML=`
      <div class="load-veil pointer-auto" style="--zone:${t.accent}">
        <div class="load-card">
          <div class="load-sub">${t.subtitle}</div>
          <div class="load-name">${t.name}</div>
          <div class="load-bar"><i></i></div>
        </div>
      </div>
    `}onPauseChange(t){this.showPauseSettings=!1,this.render()}onRunFinished(t,e,n){this.finishModalData={stats:t,newRecord:e,coinsEarned:n},this.render()}onDataChanged(){this.engine.mode!=="riding"&&this.engine.mode!=="replay"&&this.render()}updateHud(){this.engine.mode==="riding"&&!this.engine.paused&&!this.finishModalData?this.patchRidingHud():this.engine.mode==="replay"&&this.patchReplayHud()}render(){if(this.hudRefs={},this.replayRefs={},this.engine.mode==="menu"){this.renderMenu();return}if(this.engine.mode==="garage"){this.renderGarage();return}if(this.engine.mode==="replay"){this.renderReplayViewer();return}this.engine.mode==="riding"&&(this.renderRidingShell(),this.patchRidingHud())}renderMenu(){const t=this.engine.profile,e=Bi(t.selectedBikeId),n=Object.keys(t.completedChallenges).filter(a=>t.completedChallenges[a]).length,i=Kn.reduce((a,o)=>a+o.challenges.length,0);let r="";this.menuSub==="zones"&&(r=this.buildZonesModalHtml()),this.menuSub==="replays"&&(r=this.buildReplaysModalHtml()),this.menuSub==="controls"&&(r=this.buildControlsModalHtml()),this.menuSub==="settings"&&(r=this.buildSettingsModalHtml(!1)),this.menuSub==="intro"&&(r=this.buildIntroModalHtml()),this.root.innerHTML=`
      <div class="menu-shell pointer-auto">
        <header class="menu-topbar">
          <div class="brand-block">
            <div class="brand-eyebrow"><span class="brand-dot"></span>DOWNHILL &amp; FREERIDE</div>
            <h1>Loamline</h1>
            <div class="brand-tagline">${bb(Kn.length)} handcrafted trails · Physics-driven MTB</div>
          </div>
          <div class="menu-status-group">
            <button class="bike-pill" data-action="open-garage" title="Open Garage">
              <span class="bike-pill-lbl">Bike</span>
              <strong>${e.name}</strong>
              <span class="bike-pill-cat">${e.category}</span>
            </button>
            <div class="coin-pill" title="Earn credits from tasks, medals and cowbells">
              <svg class="cr-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 1.5L14 8L8 14.5L2 8L8 1.5Z" stroke="currentColor" stroke-width="1.5"/></svg>
              <span>${t.mudCoins.toLocaleString()}</span>
              <small>CR</small>
            </div>
          </div>
        </header>

        <nav class="menu-nav" aria-label="Main menu">
          <button class="nav-btn primary" data-action="open-zones">
            <div class="nav-btn-main">
              <span class="nav-title">Ride</span>
              <span class="nav-sub">${Kn.length} trails · ${n}/${i} tasks</span>
            </div>
            <span class="nav-arrow" aria-hidden="true">→</span>
          </button>
          <button class="nav-btn" data-action="open-garage">
            <div class="nav-btn-main">
              <span class="nav-title">Garage</span>
              <span class="nav-sub">${t.unlockedBikes.length}/${ps.length} bikes · upgrades &amp; paint</span>
            </div>
            <span class="nav-chevron" aria-hidden="true">›</span>
          </button>
          <button class="nav-btn" data-action="open-replays">
            <div class="nav-btn-main">
              <span class="nav-title">Replays</span>
              <span class="nav-sub">${this.engine.replays.length} saved</span>
            </div>
            <span class="nav-chevron" aria-hidden="true">›</span>
          </button>
          <button class="nav-btn" data-action="open-controls">
            <div class="nav-btn-main">
              <span class="nav-title">Controls</span>
              <span class="nav-sub">Keyboard · Pad · Touch</span>
            </div>
            <span class="nav-chevron" aria-hidden="true">›</span>
          </button>
          <button class="nav-btn" data-action="open-settings">
            <div class="nav-btn-main">
              <span class="nav-title">Settings</span>
              <span class="nav-sub">${t.settings.cameraMode==="first_person"?"Helmet POV":t.settings.cameraMode==="chase"?"Chase Cam":"Low Cam"}</span>
            </div>
            <span class="nav-chevron" aria-hidden="true">›</span>
          </button>
        </nav>

        <footer class="menu-footer">
          <div class="menu-controls-strip">
            ${this.touchActive()?'<span><b>Left stick</b> Steer, Manual &amp; 90° Whip</span><span class="m-dot">·</span><span><b>Right pad</b> Pedal, Brake, Hop &amp; Pump</span>':'<span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> Ride &amp; Steer</span><span class="m-dot">·</span><span><kbd>←</kbd><kbd>→</kbd> Lean &amp; 90° Whip</span><span class="m-dot">·</span><span><kbd>↓</kbd><kbd>↑</kbd> Manual / Flip</span><span class="m-dot">·</span><span><kbd>Space</kbd> Hop</span><span class="m-dot">·</span><span><kbd>Shift</kbd> Pump</span>'}
          </div>
        </footer>
      </div>
      ${r}
    `,this.bindMenuEvents()}buildZonesModalHtml(){const t=this.engine.profile,e=h=>Object.keys(t.collectedTags).filter(u=>t.collectedTags[u]&&u.startsWith(`${h}_bell_`)).length,n={gold:0,silver:0,bronze:0};let i=0,r=0,a=0,o=0,l=0;const c=Kn.map(h=>{const u=h.challenges.filter(S=>t.completedChallenges[S.id]).length,m=h.challenges.length?Math.round(u/h.challenges.length*100):0,v=t.bestTimes[h.id],p=this.engine.getMedalFor(h.id,v),g=Math.min(e(h.id),h.cargoTagCount),b=Math.max(0,Math.min(5,Math.round(h.difficulty)));p&&(n[p]+=1),v!==void 0&&(l+=1),i+=u,r+=h.challenges.length,a+=g,o+=h.cargoTagCount;const x=p==="gold"?null:p==="silver"?"gold":p==="bronze"?"silver":"bronze",y=p?`${p.toUpperCase()} MEDAL`:v!==void 0?"NO MEDAL YET":"NOT RIDDEN",C=p==="gold"&&u===h.challenges.length&&g===h.cargoTagCount,w=Array.from({length:5},(S,A)=>`<i class="diff-pip${A<b?" on":""}"></i>`).join("");return`
        <div class="zone-card${C?" complete":""}" style="--zone:${h.accent}" data-start-zone="${h.id}">
          <div class="zone-card-head">
            <div class="zone-title">
              <div class="zone-sub"><i class="zone-dot"></i><span class="zone-sub-txt">${h.subtitle}</span></div>
              <h3>${h.name}</h3>
            </div>
            <div class="zone-head-right">
              ${p?`<span class="zone-medal-pill ${p}" title="${y}">${p}</span>`:""}
              <div class="zone-diff" title="Difficulty ${b}/5">${w}</div>
            </div>
          </div>
          <p class="zone-desc">${h.description}</p>
          <div class="zone-foot">
            <div class="zone-stats">
              <div><span>Best</span><strong>${v!==void 0?ns(v):"—"}</strong></div>
              <div><span>${x?`<i class="h2-medal ${x}"></i>Target`:"Status"}</span><strong>${x?ns(h.medals[x]):"Gold"}</strong></div>
              <div><span>Tasks</span><strong>${u}/${h.challenges.length}</strong></div>
              ${h.cargoTagCount>0?`<div><span>Bells</span><strong class="bells">${g}/${h.cargoTagCount}</strong></div>`:""}
            </div>
            <span class="btn accent zone-cta">Ride →</span>
          </div>
          <div class="progress-track" title="Tasks ${u}/${h.challenges.length}"><div class="progress-fill" style="width:${m}%;background:${h.accent}"></div></div>
        </div>
      `}).join(""),d=n.gold+n.silver+n.bronze;return`
      <div class="panel-backdrop pointer-auto">
        <div class="panel-window zones-window">
          <div class="panel-header">
            <div>
              <div class="panel-eyebrow">NINE TRAILS</div>
              <h2>Select Trail</h2>
            </div>
            <button class="btn ghost-close" data-action="close-sub">← Back</button>
          </div>
          ${`
      <div class="zones-summary">
        <div class="zs-medals" title="Medals earned across all trails">
          ${xb.map(h=>`<span class="zs-medal${n[h]?"":" zero"}"><i class="h2-medal ${h}"></i>${n[h]}</span>`).join("")}
          <span class="zs-lbl">${d}/${Kn.length} medals</span>
        </div>
        <div class="zs-item zs-ridden"><strong>${l}/${Kn.length}</strong> ridden</div>
        <div class="zs-item"><strong>${i}/${r}</strong> tasks</div>
        ${o>0?`<div class="zs-item"><strong>${a}/${o}</strong> cowbells</div>`:""}
        <label class="zs-tilt ui-switch-row">
          <span>Tilt steering</span>
          <span class="ui-switch"><input type="checkbox" id="quick-tilt-toggle" ${t.settings.tiltSteering?"checked":""} /><i></i></span>
        </label>
      </div>`}
          <div class="panel-body">
            <div class="zones-grid">${c}</div>
          </div>
        </div>
      </div>
    `}buildIntroModalHtml(){const t=(e,n,i)=>`
      <div class="intro-row">
        <div class="intro-keys">${e}</div>
        <div><b>${n}</b><span>${i}</span></div>
      </div>`;return`
      <div class="panel-backdrop pointer-auto">
        <div class="panel-window" style="width:min(600px,94vw)">
          <div class="panel-header">
            <div>
              <div class="panel-eyebrow">QUICK BRIEFING</div>
              <h2>Before You Drop In</h2>
            </div>
          </div>
          <div class="panel-body">
            ${this.touchActive()?t("<kbd>STICK</kbd>","Left thumb steers","Slide sideways to carve smoothly. Pull down to lift into a manual, push up while braking to stoppie. In the air, kick out a 90° whip and release to bring it back.")+t("<kbd>PEDAL</kbd><kbd>BRAKE</kbd>","Right thumb rides","Rest your thumb on PEDAL. Slide between buttons without lifting.")+t("<kbd>HOP</kbd>","Hop","Hold to crouch, release to pop — over logs, or off a lip for extra height.")+t("<kbd>PUMP</kbd>","Pump","Hold down the back of rollers and landings for free speed.")+t("<kbd>SPIN</kbd><kbd>TABLE</kbd><kbd>HANDS</kbd>","Mid-air tricks","Tap SPIN for a barspin, hold TABLE or HANDS for a tabletop or no-hander. Push the stick hard left or right to spin a 360.")+t("<kbd>↺</kbd>","Rewind","Crashed, or want another hit at that jump? Rewind puts you back up the trail, rolling."):t("<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd>","Left hand rides the bike","Pedal, brake, and smoothly carve the bars.")+t("<kbd>←</kbd><kbd>↑</kbd><kbd>↓</kbd><kbd>→</kbd>","Right hand moves your body","Lean into berms with ← →. Hold ↓ to manual, ↑ + S to stoppie. In the air, hold ← or → to throw a 90° whip and release to snap it back.")+t("<kbd>Space</kbd>","Hop","Hold to crouch, release to pop — over logs, or off a lip for extra height.")+t("<kbd>Shift</kbd>","Pump","Hold down the back of rollers and landings for free speed.")+t("<kbd>F</kbd><kbd>G</kbd><kbd>H</kbd>","Mid-air tricks","F barspin, hold G tabletop, hold H no-hander. Steer + lean the same way (A + ← or D + →) to spin a 360.")+t("<kbd>R</kbd>","Rewind","Crashed, or want that jump again? R puts you back up the trail, rolling.")}
            <div class="intro-foot">
              <span>Tips appear organically as you ride. ${this.touchActive()?"Keyboard &amp; gamepad work too.":"Gamepad &amp; touch supported."}</span>
              <button class="btn lime" data-action="intro-go">Start Ride →</button>
            </div>
          </div>
        </div>
      </div>
    `}buildReplaysModalHtml(){const t=this.engine.replays;return`
      <div class="panel-backdrop pointer-auto">
        <div class="panel-window" style="width:min(720px,95vw)">
          <div class="panel-header">
            <div>
              <div class="panel-eyebrow">SAVED LINES</div>
              <h2>Replays</h2>
            </div>
            <button class="btn ghost-close" data-action="close-sub">← Back</button>
          </div>
          <div class="panel-body">${t.length===0?`<div class="empty-state">
             <div class="empty-title">No saved replays yet</div>
             <p>Finish any trail run — or choose <strong>Save Replay Clip</strong> from the Pause menu — to watch your lines from chase, orbit, helmet, and trackside cameras.</p>
           </div>`:t.map(n=>`
            <div class="replay-list-row">
              <div>
                <div class="replay-list-title">
                  <span>${n.zoneName}</span>
                  <span class="status-tag ${n.finished?"ok":"clip"}">${n.finished?"Finished":"Clip"}</span>
                </div>
                <div class="replay-list-meta">
                  ${n.dateStr} · ${n.duration.toFixed(1)}s · ${n.score.toLocaleString()} pts · ${Bi(n.bikeId).name}
                </div>
              </div>
              <div class="replay-list-actions">
                <button class="btn accent" data-watch-replay="${n.id}">Watch →</button>
                <button class="btn danger" data-delete-replay="${n.id}">Delete</button>
              </div>
            </div>
          `).join("")}</div>
        </div>
      </div>
    `}buildControlsModalHtml(){return`
      <div class="panel-backdrop pointer-auto">
        <div class="panel-window">
          <div class="panel-header">
            <div>
              <div class="panel-eyebrow">INPUT &amp; TECHNIQUE</div>
              <h2>Controls</h2>
            </div>
            <button class="btn ghost-close" data-action="close-sub">← Back</button>
          </div>
          <div class="panel-body">
            <div class="controls-grid">
              <div class="control-card">
                <h3>Keyboard</h3>
                <div class="bind-row"><span>Pedal / Accelerate</span><span class="bind-key">W</span></div>
                <div class="bind-row"><span>Brake (with ↑: stoppie)</span><span class="bind-key">S</span></div>
                <div class="bind-row"><span>Steer Left / Right</span><span class="bind-key">A / D</span></div>
                <div class="bind-row"><span>Manual (Ground) · Backflip (Air)</span><span class="bind-key">↓ / K</span></div>
                <div class="bind-row"><span>Stoppie (Ground) · Frontflip (Air)</span><span class="bind-key">↑ / I</span></div>
                <div class="bind-row"><span>Carve Lean · 90° Whip (Hold Air)</span><span class="bind-key">← → / J L</span></div>
                <div class="bind-row"><span>Bunny Hop (Hold &amp; Release)</span><span class="bind-key">Space</span></div>
                <div class="bind-row"><span>Pump Rollers / Crouch</span><span class="bind-key">Shift</span></div>
                <div class="bind-row"><span>Barspin (Mid-Air)</span><span class="bind-key">F</span></div>
                <div class="bind-row"><span>Tabletop (Hold Mid-Air)</span><span class="bind-key">G</span></div>
                <div class="bind-row"><span>No-Hander (Hold Mid-Air)</span><span class="bind-key">H</span></div>
                <div class="bind-row"><span>360 Spin (Hold Both, Mid-Air)</span><span class="bind-key">A + ← / D + →</span></div>
                <div class="bind-row"><span>Cycle Camera</span><span class="bind-key">C</span></div>
                <div class="bind-row"><span>Rewind · Restart Run</span><span class="bind-key">R / Backspace</span></div>
                <div class="bind-row"><span>Session Marker Set / Warp</span><span class="bind-key">T / Y</span></div>
              </div>

              <div class="control-card">
                <h3>Gamepad</h3>
                <div class="bind-row"><span>Steer Handlebars</span><span class="bind-key">Left Stick</span></div>
                <div class="bind-row"><span>Pedal / Accelerate</span><span class="bind-key">RT / R2</span></div>
                <div class="bind-row"><span>Brake / Skid</span><span class="bind-key">LT / L2</span></div>
                <div class="bind-row"><span>Manual · Backflip</span><span class="bind-key">Right Stick ↓</span></div>
                <div class="bind-row"><span>Stoppie · Frontflip</span><span class="bind-key">Right Stick ↑</span></div>
                <div class="bind-row"><span>Carve · 90° Whip</span><span class="bind-key">Right Stick ← →</span></div>
                <div class="bind-row"><span>Bunny Hop</span><span class="bind-key">A / Cross</span></div>
                <div class="bind-row"><span>Pump / Crouch</span><span class="bind-key">LB / L1</span></div>
                <div class="bind-row"><span>Barspin · Tabletop</span><span class="bind-key">X / B</span></div>
                <div class="bind-row"><span>No-Hander (Hold Mid-Air)</span><span class="bind-key">L3 / R3</span></div>
                <div class="bind-row"><span>360 Spin (Mid-Air)</span><span class="bind-key">Both Sticks</span></div>
                <div class="bind-row"><span>Camera · Rewind</span><span class="bind-key">Y / RB</span></div>
              </div>

              <div class="control-card">
                <h3>Touch &amp; Riding Guide</h3>
                <div class="bind-row"><span>Steer &amp; 90° Whip</span><span class="bind-key">Left stick ◄ ►</span></div>
                <div class="bind-row"><span>Manual · Stoppie · Flips</span><span class="bind-key">Left stick ▼ ▲</span></div>
                <div class="bind-row"><span>Pedal, Brake, Hop, Pump</span><span class="bind-key">Right pad</span></div>
                <div class="bind-row"><span>Barspin · Tabletop · Hands</span><span class="bind-key">SPIN / TABLE / HANDS</span></div>
                <div class="bind-row"><span>360 Spin (Mid-Air)</span><span class="bind-key">Stick rim ◄ ►</span></div>
                <div class="bind-row"><span>Tilt Steering</span><span class="bind-key">Settings toggle</span></div>
                <div class="riding-guide-notes">
                  ${this.touchActive()?`
                  <p><strong>90° Whips:</strong> Slide the stick sideways in the air to lay the bike flat and kick the tail 90° out — let go before landing to snap it back straight.</p>
                  <p><strong>Manual &amp; Stoppie:</strong> Pull <kbd>▼</kbd> to manual and feather the green zone; push <kbd>▲</kbd> + <kbd>BRAKE</kbd> for a rolling stoppie.</p>
                  <p><strong>Flow:</strong> Ease into berms, hold <kbd>PUMP</kbd> down backsides, and <kbd>HOP</kbd> off lips for extra air.</p>
                  `:`
                  <p><strong>90° Whips:</strong> Hold <kbd>←</kbd> or <kbd>→</kbd> in the air to lay the bike flat and kick the rear wheel a full 90° sideways — release before touchdown to snap it back inline.</p>
                  <p><strong>Manual &amp; Stoppie:</strong> Hold <kbd>↓</kbd> and feather the balance zone; hold <kbd>↑</kbd> + <kbd>S</kbd> for rolling stoppies.</p>
                  <p><strong>Flow:</strong> Smoothly carve berms with <kbd>A</kbd>/<kbd>D</kbd> + <kbd>←</kbd>/<kbd>→</kbd>, hold <kbd>Shift</kbd> down backsides, and pop <kbd>Space</kbd> off lips.</p>
                  `}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `}buildSettingsModalHtml(t){const e=this.engine.profile.settings;return`
      <div class="panel-backdrop pointer-auto">
        <div class="panel-window" style="width:min(620px,95vw)">
          <div class="panel-header">
            <div>
              <div class="panel-eyebrow">PREFERENCES</div>
              <h2>Settings</h2>
            </div>
            <button class="btn lime" data-action="${t?"close-pause-settings":"close-sub"}">Done</button>
          </div>
          <div class="panel-body settings-list">
            <div class="setting-row">
              <div>
                <div class="setting-label">Camera Perspective</div>
                <div class="setting-sub">Helmet POV is default; press C anytime while riding</div>
              </div>
              <select id="set-camera" class="ui-select">
                <option value="first_person" ${e.cameraMode==="first_person"?"selected":""}>Helmet POV (1st Person)</option>
                <option value="chase" ${e.cameraMode==="chase"?"selected":""}>Trail Chase (3rd Person)</option>
                <option value="action" ${e.cameraMode==="action"?"selected":""}>Close Action Cam</option>
              </select>
            </div>

            <div class="setting-row">
              <div>
                <div class="setting-label">Steering Sensitivity <span class="setting-val" id="val-sens">${e.steeringSensitivity.toFixed(2)}×</span></div>
                <div class="setting-sub">Fine-tune bar rate across keyboard, controller, and touch</div>
              </div>
              <input id="set-sens" class="ui-range" type="range" min="0.5" max="1.8" step="0.05" value="${e.steeringSensitivity}" />
            </div>

            <div class="setting-row">
              <div>
                <div class="setting-label">Field of View <span class="setting-val" id="val-fov">${e.fov}°</span></div>
                <div class="setting-sub">Wider FOV heightens downhill speed sensation</div>
              </div>
              <input id="set-fov" class="ui-range" type="range" min="65" max="95" step="1" value="${e.fov}" />
            </div>

            <div class="setting-row">
              <div>
                <div class="setting-label">Audio Volume <span class="setting-val" id="val-vol">${Math.round(e.volume*100)}%</span></div>
                <div class="setting-sub">Freehub buzz, surface tyres, cowbells &amp; ambience</div>
              </div>
              <input id="set-vol" class="ui-range" type="range" min="0" max="1" step="0.05" value="${e.volume}" />
            </div>

            <div class="setting-row">
              <div>
                <div class="setting-label">On-Screen Touch Controls</div>
                <div class="setting-sub">Virtual thumbstick and right-hand action pad</div>
              </div>
              <select id="set-touch" class="ui-select">
                <option value="auto" ${e.touchControls==="auto"?"selected":""}>Auto (Touch Devices)</option>
                <option value="on" ${e.touchControls==="on"?"selected":""}>Always On</option>
                <option value="off" ${e.touchControls==="off"?"selected":""}>Off</option>
              </select>
            </div>

            <div class="setting-row">
              <div>
                <div class="setting-label">Speed Units</div>
                <div class="setting-sub">Telemetry display units</div>
              </div>
              <select id="set-units" class="ui-select">
                <option value="kmh" ${e.units==="kmh"?"selected":""}>KM/H</option>
                <option value="mph" ${e.units==="mph"?"selected":""}>MPH</option>
              </select>
            </div>

            <label class="setting-row clickable">
              <div>
                <div class="setting-label">Ghost Rider</div>
                <div class="setting-sub">Race a translucent replay of your personal best on each trail</div>
              </div>
              <span class="ui-switch"><input id="set-ghost" type="checkbox" ${e.ghost?"checked":""} /><i></i></span>
            </label>

            <label class="setting-row clickable">
              <div>
                <div class="setting-label">Cinematic Post-FX</div>
                <div class="setting-sub">Subtle bloom, colour grade, and high-speed peripheral motion</div>
              </div>
              <span class="ui-switch"><input id="set-postfx" type="checkbox" ${e.postFx?"checked":""} /><i></i></span>
            </label>

            <label class="setting-row clickable">
              <div>
                <div class="setting-label">Dynamic Shadows</div>
                <div class="setting-sub">Real-time sun shadows from trees, riders, and terrain</div>
              </div>
              <span class="ui-switch"><input id="set-shadows" type="checkbox" ${e.shadows?"checked":""} /><i></i></span>
            </label>

            <label class="setting-row clickable">
              <div>
                <div class="setting-label">In-Ride Coaching Hints</div>
                <div class="setting-sub">Show contextual trail &amp; trick hints at bottom of HUD</div>
              </div>
              <span class="ui-switch"><input id="set-hints" type="checkbox" ${e.showKeyHints?"checked":""} /><i></i></span>
            </label>

            <label class="setting-row clickable">
              <div>
                <div class="setting-label">Tilt Steering (Mobile)</div>
                <div class="setting-sub">Steer by tilting phone in landscape; auto-calibrates each run</div>
              </div>
              <span class="ui-switch"><input id="set-tilt" type="checkbox" ${e.tiltSteering?"checked":""} /><i></i></span>
            </label>
          </div>
        </div>
      </div>
    `}bindMenuEvents(){var e;this.root.querySelectorAll("[data-action]").forEach(n=>{n.addEventListener("click",()=>{const i=n.dataset.action;i==="open-zones"?(this.menuSub="zones",this.render()):i==="open-garage"?this.engine.openGarage():i==="open-replays"?(this.menuSub="replays",this.render()):i==="open-controls"?(this.menuSub="controls",this.render()):i==="open-settings"?(this.menuSub="settings",this.render()):i==="close-sub"&&(this.menuSub="home",this.render())})}),this.root.querySelectorAll("[data-start-zone]").forEach(n=>{n.addEventListener("click",()=>{const i=n.dataset.startZone;if(!this.engine.profile.seenIntro){this.pendingZone=i,this.menuSub="intro",this.render();return}this.engine.startZone(i)})});const t=this.root.querySelector("#quick-tilt-toggle");t&&t.addEventListener("change",()=>{this.engine.profile.settings.tiltSteering=t.checked,this.engine.applySettings()}),this.root.querySelectorAll("[data-watch-replay]").forEach(n=>{n.addEventListener("click",()=>{const i=n.dataset.watchReplay,r=this.engine.replays.find(a=>a.id===i);r&&this.engine.startReplay(r)})}),this.root.querySelectorAll("[data-delete-replay]").forEach(n=>{n.addEventListener("click",()=>{const i=n.dataset.deleteReplay;this.engine.removeReplay(i),this.render()})}),(e=this.root.querySelector('[data-action="intro-go"]'))==null||e.addEventListener("click",()=>{this.engine.profile.seenIntro=!0,Jn(this.engine.profile),this.engine.startZone(this.pendingZone??"honey_run")}),this.bindSettingsControls()}bindSettingsControls(){const t=this.engine.profile.settings,e=this.root.querySelector("#set-camera"),n=this.root.querySelector("#set-sens"),i=this.root.querySelector("#set-tilt"),r=this.root.querySelector("#set-touch"),a=this.root.querySelector("#set-fov"),o=this.root.querySelector("#set-shadows"),l=this.root.querySelector("#set-vol"),c=this.root.querySelector("#set-units"),d=this.root.querySelector("#set-hints");if(e&&e.addEventListener("change",()=>{t.cameraMode=e.value,this.engine.applySettings()}),n){const u=this.root.querySelector("#val-sens");n.addEventListener("input",()=>{t.steeringSensitivity=parseFloat(n.value),u&&(u.textContent=`${t.steeringSensitivity.toFixed(2)}×`),this.engine.applySettings()})}if(i&&i.addEventListener("change",()=>{t.tiltSteering=i.checked,this.engine.applySettings()}),r&&r.addEventListener("change",()=>{t.touchControls=r.value,this.engine.applySettings()}),a){const u=this.root.querySelector("#val-fov");a.addEventListener("input",()=>{t.fov=parseInt(a.value,10),u&&(u.textContent=`${t.fov}°`),this.engine.applySettings()})}const f=this.root.querySelector("#set-ghost");f&&f.addEventListener("change",()=>{t.ghost=f.checked,this.engine.applySettings()});const h=this.root.querySelector("#set-postfx");if(h&&h.addEventListener("change",()=>{t.postFx=h.checked,this.engine.applySettings()}),o&&o.addEventListener("change",()=>{t.shadows=o.checked,this.engine.applySettings()}),l){const u=this.root.querySelector("#val-vol");l.addEventListener("input",()=>{t.volume=parseFloat(l.value),u&&(u.textContent=`${Math.round(t.volume*100)}%`),this.engine.applySettings()})}c&&c.addEventListener("change",()=>{t.units=c.value,this.engine.applySettings()}),d&&d.addEventListener("change",()=>{t.showKeyHints=d.checked,this.engine.applySettings()})}renderGarage(){const t=this.engine.profile,e=Bi(t.selectedBikeId),n=Ws(t,e.id),i=Zd(e,n),r=wr(t,e.id);let a="";if(this.garageTab==="bikes")a=ps.map(o=>{const l=t.unlockedBikes.includes(o.id),c=t.selectedBikeId===o.id;return`
          <div class="bike-item ${c?"selected":""}" data-select-bike="${o.id}">
            <div class="bike-item-head">
              <div>
                <div class="bike-item-name">${o.name}</div>
                <div class="bike-item-cat">${o.category}</div>
              </div>
              ${l?c?'<span class="status-tag ok">Equipped</span>':'<span class="status-tag">Owned</span>':`<button class="btn accent btn-sm" data-buy-bike="${o.id}" ${t.mudCoins<o.cost?"disabled":""}>Buy · ${o.cost.toLocaleString()}</button>`}
            </div>
            <p class="bike-item-desc">${o.description}</p>
          </div>
        `}).join("");else if(this.garageTab==="upgrades")a=[{key:"fork",name:"Suspension Fork",desc:"More pop, air agility & Kashima stanchions at Lv.3"},{key:"shock",name:"Rear Shock",desc:"Plush drop landings & higher high-speed stability"},{key:"tires",name:"Knobby Mud Tyres",desc:"Extra cornering grip, drive & rolling speed"},{key:"brakes",name:"4-Piston Disc Brakes",desc:"Stronger modulation & stoppie control"}].map(l=>{const c=n[l.key],d=Nh[c+1],f=[1,2,3].map(h=>`<i class="lvl-pip${h<=c?" on":""}"></i>`).join("");return`
              <div class="upgrade-row">
                <div>
                  <div class="upgrade-title-row">
                    <span class="upgrade-name">${l.name}</span>
                    <span class="lvl-pips" title="Level ${c}/3">${f}</span>
                  </div>
                  <div class="upgrade-desc">${l.desc}</div>
                </div>
                ${c>=3?'<span class="status-tag gold">Maxed</span>':`<button class="btn accent btn-sm" data-upgrade-part="${l.key}" ${t.mudCoins<d?"disabled":""}>${d} CR</button>`}
              </div>
            `}).join("")+`
          <div class="specs-card">
            <div class="specs-card-title">Performance Profile</div>
            ${this.statBarHtml("Speed",Math.min(100,Math.round(i.maxSpeed/18*100)))}
            ${this.statBarHtml("Bunny Pop",Math.min(100,Math.round(i.hopPower/10.5*100)))}
            ${this.statBarHtml("Trail Grip",Math.min(100,Math.round(i.grip/1.75*100)))}
            ${this.statBarHtml("Stability",Math.min(100,Math.round(i.stability/1.85*100)))}
            ${this.statBarHtml("Agility",Math.min(100,Math.round(i.agility/1.6*100)))}
          </div>
        `;else{const o=["solid","stripes","splatter","camo","racing"];a=`
        <div class="livery-section">
          <div class="livery-heading">Custom Paint &amp; Hardware</div>
          <div class="swatch-grid">
            <label class="color-field"><span>Frame</span><input type="color" id="liv-primary" value="${r.primaryColor}" /></label>
            <label class="color-field"><span>Accents</span><input type="color" id="liv-accent" value="${r.accentColor}" /></label>
            <label class="color-field"><span>Fork Lowers</span><input type="color" id="liv-fork" value="${r.forkColor}" /></label>
            <label class="color-field"><span>Rims</span><input type="color" id="liv-rim" value="${r.rimColor}" /></label>
          </div>
        </div>
        <div class="livery-section">
          <div class="livery-heading">Frame Pattern</div>
          <div class="pattern-pills">
            ${o.map(l=>`<button class="pill-btn ${r.pattern===l?"active":""}" data-pattern="${l}">${l}</button>`).join("")}
          </div>
        </div>
        <div class="livery-section">
          <div class="livery-heading">Factory Presets</div>
          <div class="pattern-pills">
            ${zh.map((l,c)=>`<button class="pill-btn" data-preset="${c}"><i class="preset-dot" style="background:${l.livery.primaryColor};border-color:${l.livery.accentColor}"></i>${l.name}</button>`).join("")}
          </div>
        </div>
      `}this.root.innerHTML=`
      <div class="garage-shell">
        <div class="garage-left-hint">
          <div class="garage-badge">
            <button class="btn ghost-close" data-garage-back>← Menu</button>
            <div class="garage-badge-meta">
              <div class="garage-badge-title">${e.name}</div>
              <div class="garage-badge-sub">${e.category} · Drag bike to orbit 360°</div>
            </div>
          </div>
          <div class="coin-pill pointer-auto">
            <svg class="cr-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 1.5L14 8L8 14.5L2 8L8 1.5Z" stroke="currentColor" stroke-width="1.5"/></svg>
            <span>${t.mudCoins.toLocaleString()}</span>
            <small>CR</small>
          </div>
        </div>

        <aside class="garage-sidebar">
          <div class="garage-tabs-wrap">
            <div class="garage-tabs">
              <button class="garage-tab ${this.garageTab==="bikes"?"active":""}" data-gtab="bikes">Bikes</button>
              <button class="garage-tab ${this.garageTab==="upgrades"?"active":""}" data-gtab="upgrades">Upgrades</button>
              <button class="garage-tab ${this.garageTab==="livery"?"active":""}" data-gtab="livery">Livery</button>
            </div>
          </div>
          <div class="garage-content">${a}</div>
          <div class="garage-footer">
            <div class="garage-selected-lbl">Equipped <strong>${e.name}</strong></div>
            <button class="btn lime" data-garage-ride>Ride →</button>
          </div>
        </aside>
      </div>
    `,this.bindGarageEvents()}statBarHtml(t,e){return`
      <div class="stat-row" style="margin-bottom:5px">
        <span style="color:var(--text-dim)">${t}</span>
        <div class="progress-track"><div class="progress-fill" style="width:${e}%"></div></div>
        <span style="text-align:right;font-weight:700">${e}</span>
      </div>
    `}bindGarageEvents(){var o,l;const t=this.engine.profile;(o=this.root.querySelector("[data-garage-back]"))==null||o.addEventListener("click",()=>{this.engine.openMenu()}),(l=this.root.querySelector("[data-garage-ride]"))==null||l.addEventListener("click",()=>{this.engine.openMenu(),this.menuSub="zones",this.render()}),this.root.querySelectorAll("[data-gtab]").forEach(c=>{c.addEventListener("click",()=>{this.garageTab=c.dataset.gtab,this.renderGarage()})}),this.root.querySelectorAll("[data-select-bike]").forEach(c=>{c.addEventListener("click",d=>{if(d.target.closest("[data-buy-bike]"))return;const f=c.dataset.selectBike;t.unlockedBikes.includes(f)&&(t.selectedBikeId=f,Jn(t),this.engine.refreshBikeAppearance(),this.renderGarage())})}),this.root.querySelectorAll("[data-buy-bike]").forEach(c=>{c.addEventListener("click",()=>{const d=c.dataset.buyBike,f=Bi(d);t.mudCoins>=f.cost&&!t.unlockedBikes.includes(d)&&(t.mudCoins-=f.cost,t.unlockedBikes.push(d),t.selectedBikeId=d,Jn(t),this.engine.sound.playChallengeComplete(),this.engine.refreshBikeAppearance(),this.renderGarage())})}),this.root.querySelectorAll("[data-upgrade-part]").forEach(c=>{c.addEventListener("click",()=>{const d=c.dataset.upgradePart,f=Ws(t,t.selectedBikeId),h=Nh[f[d]+1];h&&t.mudCoins>=h&&(t.mudCoins-=h,f[d]+=1,t.upgrades[t.selectedBikeId]={...f},Jn(t),this.engine.sound.playCheckpoint(),this.engine.refreshBikeAppearance(),this.renderGarage())})});const e=c=>{const d=wr(t,t.selectedBikeId);t.liveries[t.selectedBikeId]={...d,...c},Jn(t),this.engine.refreshBikeAppearance()},n=this.root.querySelector("#liv-primary"),i=this.root.querySelector("#liv-accent"),r=this.root.querySelector("#liv-fork"),a=this.root.querySelector("#liv-rim");n==null||n.addEventListener("input",()=>e({primaryColor:n.value})),i==null||i.addEventListener("input",()=>e({accentColor:i.value})),r==null||r.addEventListener("input",()=>e({forkColor:r.value})),a==null||a.addEventListener("input",()=>e({rimColor:a.value})),this.root.querySelectorAll("[data-pattern]").forEach(c=>{c.addEventListener("click",()=>{e({pattern:c.dataset.pattern}),this.renderGarage()})}),this.root.querySelectorAll("[data-preset]").forEach(c=>{c.addEventListener("click",()=>{const d=parseInt(c.dataset.preset,10),f=zh[d];f&&(t.liveries[t.selectedBikeId]={...f.livery},Jn(t),this.engine.refreshBikeAppearance(),this.renderGarage())})})}renderRidingShell(){var m,v,p,g;const t=yi(this.engine.currentZoneId),e=this.engine.profile.settings,n=this.engine.world,i=this.touchActive();this.touchHud=i;let r="";this.finishModalData?r=this.buildFinishModalHtml():this.engine.paused&&(r=this.showPauseSettings?this.buildSettingsModalHtml(!0):this.buildPauseModalHtml());const a=n?n.checkpoints[n.checkpoints.length-1].s:1,o=n?n.checkpoints.filter(b=>!b.isFinish).map(b=>`<i class="h2-tick" style="left:${(b.s/a*100).toFixed(1)}%"></i>`).join(""):"",l=this.engine.profile.bestTimes[this.engine.currentZoneId],c=this.engine.getMedalFor(this.engine.currentZoneId,l),d=c==="gold"?null:c==="silver"?"gold":c==="bronze"?"silver":"bronze",f=(d?`<span class="h2-medal ${d}"></span>${d.toUpperCase()} ${ns(t.medals[d])}`:'<span class="h2-medal gold"></span>GOLD')+(l!==void 0?`<span class="h2-sep">·</span>BEST ${ns(l)}`:""),h=()=>e.cameraMode==="first_person"?"HELMET":e.cameraMode==="chase"?"CHASE":"LOW";this.root.innerHTML=`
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
            <div class="h2-target">${f}</div>
            <div class="h2-feed" id="h2-feed"></div>
          </div>

          <div class="h2-right pointer-auto">
            <button class="h2-btn" id="h2-cam" title="Switch camera (C)">${h()}</button>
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
    `;const u=b=>this.root.querySelector(b)??void 0;this.hudRefs={timer:u("#h2-time"),delta:u("#h2-delta"),prog:u("#h2-prog"),dot:u("#h2-dot"),score:u("#h2-score"),combo:u("#h2-combo"),tags:u("#h2-bells"),taskCount:u("#h2-taskcount"),speedNum:u("#h2-kmh"),surface:u("#h2-surface"),balance:u("#h2-balance"),balanceLbl:u("#h2-ballbl"),needle:u("#h2-needle"),hop:u("#h2-hop"),hopFill:u("#h2-hopfill"),feed:u("#h2-feed"),tasks:u("#h2-tasks"),banner:u("#h2-banner"),hint:u("#h2-hint"),camBtn:u("#h2-cam")},this.hudCache={},(m=this.root.querySelector("#h2-cam"))==null||m.addEventListener("click",b=>{b.stopPropagation(),this.engine.cycleCamera(),this.hudRefs.camBtn&&(this.hudRefs.camBtn.textContent=h())}),(v=this.root.querySelector("#h2-rewind"))==null||v.addEventListener("click",()=>this.engine.respawnAtCheckpoint()),(p=this.root.querySelector("#h2-pause"))==null||p.addEventListener("click",()=>this.engine.togglePause(!0)),(g=this.root.querySelector("#h2-tasks-toggle"))==null||g.addEventListener("click",()=>{this.challengesExpanded=!this.challengesExpanded,this.hudRefs.tasks&&(this.hudRefs.tasks.style.display=this.challengesExpanded?"block":"none")}),i&&!this.engine.paused&&!this.finishModalData&&this.bindTouchControls(),this.bindPauseAndFinishEvents()}setText(t,e,n){!e||this.hudCache[t]===n||(this.hudCache[t]=n,e.textContent=n)}setHtml(t,e,n){!e||this.hudCache[t]===n||(this.hudCache[t]=n,e.innerHTML=n)}patchRidingHud(){const t=this.engine,e=t.physics.state,n=t.runStats,i=t.profile.settings,r=yi(t.currentZoneId),a=this.hudRefs;this.setText("time",a.timer,ns(n.elapsedTime)),a.timer&&a.timer.classList.toggle("idle",!t.runStarted);let o="",l="";t.splitDelta&&(t.splitDelta.value===null?o=t.splitDelta.label:(o=`${t.splitDelta.value<=0?"−":"+"}${Math.abs(t.splitDelta.value).toFixed(2)}`,l=t.splitDelta.value<=0?"ahead":"behind")),this.setText("delta",a.delta,o),a.delta&&this.hudCache.deltaCls!==l&&(this.hudCache.deltaCls=l,a.delta.className=`h2-delta ${l}`);const c=t.world;if(c&&a.prog&&a.dot){const v=c.checkpoints[c.checkpoints.length-1].s,p=Math.max(0,Math.min(1,(e.trailS>=0?e.trailS:0)/v));e.trailS>=0&&(a.prog.style.width=`${(p*100).toFixed(1)}%`,a.dot.style.left=`${(p*100).toFixed(1)}%`)}this.setText("score",a.score,Math.round(n.score).toLocaleString()),this.setText("combo",a.combo,n.comboCount>0&&n.comboScore>0?`${n.comboTricks.slice(-3).join(" + ")}  ${n.comboScore} ×${n.comboCount}`:"");const d=t.profile.completedChallenges,f=r.challenges.filter(v=>d[v.id]).length;if(this.setText("taskCount",a.taskCount,`${f}/${r.challenges.length}`),a.tags&&c){const v=c.cargoTags.filter(p=>t.profile.collectedTags[p.id]).length;this.setText("tags",a.tags,`${v}/${c.cargoTags.length}`)}if(this.challengesExpanded){const v=r.challenges.filter(p=>!d[p.id]).slice(0,3);this.setHtml("tasks",a.tasks,v.length?v.map(p=>`<div class="h2-task"><b>${p.title}</b><span>${this.touchHud?this.touchTask(p.description):p.description}</span></div>`).join(""):'<div class="h2-task done"><b>All tasks complete</b><span>Chase the gold medal time.</span></div>')}const h=Math.abs(e.speed)*3.6;if(this.setText("kmh",a.speedNum,String(Math.round(i.units==="mph"?h*.621371:h))),this.setText("surface",a.surface,e.crashed?"":e.grounded?e.onTrail?e.surface.toUpperCase():"OFF TRAIL":"AIR"),a.hop&&a.hopFill){const v=e.hopCharge>.04&&e.grounded;this.hudCache.hopShow!==String(v)&&(this.hudCache.hopShow=String(v),a.hop.classList.toggle("on",v)),v&&(a.hopFill.style.height=`${Math.round(e.hopCharge*100)}%`)}if(a.balance&&a.needle){const v=e.pivotMode==="rear"&&e.grounded&&e.balance>.12,p=e.pivotMode==="front"&&e.grounded&&e.balance<-.12,g=(v||p)&&!e.crashed;if(this.hudCache.balShow!==String(g)&&(this.hudCache.balShow=String(g),a.balance.classList.toggle("on",g)),g){const b=v?Math.min(1,e.balance/2.5):Math.min(1,-e.balance/2.3);a.needle.style.left=`${(b*100).toFixed(1)}%`;const x=b>.72;this.hudCache.balDanger!==String(x)&&(this.hudCache.balDanger=String(x),a.balance.classList.toggle("danger",x)),this.setText("balLbl",a.balanceLbl,v?`MANUAL ${e.manualTime.toFixed(1)}s`:`STOPPIE ${e.stoppieTime.toFixed(1)}s`)}}if(a.feed){let v="";for(const p of t.trickPopups)v+=`<div class="h2-pop" style="--c:${p.color};opacity:${Math.min(1,p.timeLeft*2).toFixed(2)}">${p.text}${p.points>0?`<b>+${p.points}</b>`:""}</div>`;for(const p of t.toasts)v+=`<div class="h2-toast" style="--c:${p.accent}"><b>${p.title}</b><span>${p.subtitle}</span></div>`;this.setHtml("feed",a.feed,v)}let u="",m="";e.crashed?(u=`${e.crashReason}<small>${this.touchHud?"Tap ↺ to rewind":"R to rewind"}</small>`,m="crash"):t.wrongWay&&(u="WRONG WAY",m="crash"),this.setHtml("banner",a.banner,u),a.banner&&this.hudCache.bannerCls!==m?(this.hudCache.bannerCls=m,a.banner.className=`h2-banner ${m} ${u?"on":""}`):a.banner&&a.banner.classList.toggle("on",!!u),this.setHtml("hint",a.hint,i.showKeyHints?this.touchHud?this.touchHint(t.hint):t.hint:"")}buildPauseModalHtml(){return`
      <div class="panel-backdrop pointer-auto">
        <div class="panel-window pause-window">
          <div class="panel-header">
            <div>
              <div class="panel-eyebrow">${yi(this.engine.currentZoneId).name.toUpperCase()}</div>
              <h2>Paused</h2>
            </div>
            <button class="btn lime" data-pause-act="resume">Resume →</button>
          </div>
          <div class="panel-body pause-body">
            <div class="pause-actions-col">
              <button class="btn accent" data-pause-act="restart">Restart Run</button>
              <button class="btn" data-pause-act="checkpoint">Rewind a Few Seconds</button>
              <button class="btn" data-pause-act="camera">Switch Camera</button>
              <button class="btn" data-pause-act="save-replay">Save Replay Clip</button>
              <button class="btn" data-pause-act="settings">Settings</button>
              <button class="btn danger" data-pause-act="menu">Exit to Menu</button>
            </div>
            ${this.buildTrickListHtml()}
          </div>
        </div>
      </div>
    `}buildTrickListHtml(){const t=this.touchActive();return`
      <div class="trick-list">
        <div class="trick-list-title">Trick Guide</div>
        ${[["90° Whip","Hold ← or → in air, release to snap back","Stick ◄ ► in air, release to snap back"],["Manual","↓ on the ground, feather balance","Stick ▼ on the ground"],["Stoppie","↑ + S on the ground","Stick ▲ + BRAKE"],["Barspin","F in the air","Tap SPIN in the air"],["Tabletop","Hold G in the air","Hold TABLE in the air"],["No-Hander","Hold H in the air","Hold HANDS in the air"],["360 Spin","A + ← or D + → in the air","Stick hard ◄ or ► in the air"],["Backflip","Hold ↓ off a big jump","Stick ▼ off a big jump"],["Frontflip","Hold ↑ off a big jump","Stick ▲ off a big jump"]].map(([n,i,r])=>`<div class="trick-row"><b>${n}</b><span>${t?r:i}</span></div>`).join("")}
      </div>`}buildFinishModalHtml(){const t=this.finishModalData,e=t.stats,n=yi(e.zoneId),i=n.challenges.filter(m=>this.engine.profile.completedChallenges[m.id]).length,r=Kn.findIndex(m=>m.id===e.zoneId),a=Kn[(r+1)%Kn.length],o=this.engine.getMedalFor(e.zoneId,e.finishTime),l=o?`${o.charAt(0).toUpperCase()+o.slice(1)} Medal`:"Run Complete",c=m=>`<div class="fin-target ${e.finishTime<=n.medals[m]?"hit":""}"><span class="h2-medal ${m}"></span><span>${m}</span><strong>${ns(n.medals[m])}</strong></div>`,f=[[e.backflips,"backflip","backflips"],[e.frontflips,"frontflip","frontflips"],[e.spins,"spin","spins"],[e.noHanders,"no-hander","no-handers"],[e.barspins,"barspin","barspins"],[e.tabletops,"tabletop","tabletops"],[e.whips,"whip","whips"]].filter(([m])=>m>0).map(([m,v,p])=>`<span class="fin-trick-chip"><b>${m}</b> ${m===1?v:p}</span>`).join(""),h=o==="gold"?null:o==="silver"?"gold":o==="bronze"?"silver":"bronze",u=h?`<span class="h2-medal ${h}"></span><b>${Math.max(.01,e.finishTime-n.medals[h]).toFixed(2)}s</b> faster for ${h}`:'<span class="h2-medal gold"></span>Gold time beaten — chase your personal ghost';return`
      <div class="panel-backdrop pointer-auto">
        <div class="panel-window fin" style="width:min(580px,94vw)">
          <div class="fin-head" style="--zone:${n.accent}">
            <div class="fin-medal ${o??"none"}">${o?o.charAt(0).toUpperCase():"✓"}</div>
            <div>
              <div class="fin-zone">${n.name}</div>
              <div class="fin-time">${ns(e.finishTime)}</div>
              <div class="fin-sub">${l}${t.newRecord?" · New Personal Best":""}</div>
            </div>
            <div class="coin-pill" style="margin-left:auto">
              <svg class="cr-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 1.5L14 8L8 14.5L2 8L8 1.5Z" stroke="currentColor" stroke-width="1.5"/></svg>
              <span>+${t.coinsEarned}</span>
              <small>CR</small>
            </div>
          </div>
          <div class="panel-body">
            <div class="fin-targets">${c("gold")}${c("silver")}${c("bronze")}</div>
            <div class="fin-chase${h?"":" done"}">${u}</div>
            <div class="fin-grid">
              <div><span>Score</span><strong>${Math.round(e.score).toLocaleString()}</strong></div>
              <div><span>Top speed</span><strong>${this.engine.profile.settings.units==="mph"?`${Math.round(e.maxSpeedKmh*.621371)} mph`:`${Math.round(e.maxSpeedKmh)} km/h`}</strong></div>
              <div><span>Biggest air</span><strong>${e.maxAirHeight.toFixed(1)} m</strong></div>
              <div><span>Longest air</span><strong>${e.maxAirTime.toFixed(2)} s</strong></div>
              <div><span>Clean landings</span><strong>${e.cleanLandings}</strong></div>
              <div><span>Crashes</span><strong>${e.crashes}</strong></div>
              <div><span>Longest manual</span><strong>${e.maxManualTime.toFixed(1)} s</strong></div>
              <div><span>Tasks</span><strong>${i}/${n.challenges.length}</strong></div>
            </div>
            <div class="fin-tricks"><span class="fin-tricks-lbl">Tricks</span>${f||'<span class="none">None — throw a 90° whip off the next lip</span>'}</div>
            <div class="fin-actions">
              ${this.engine.replays[0]?'<button class="btn" data-finish-act="watch-replay">Replay</button>':""}
              <button class="btn" data-finish-act="menu">Menu</button>
              <button class="btn" data-finish-act="retry">Ride Again</button>
              <button class="btn lime" data-finish-act="next" data-next-zone="${a.id}">Next: ${a.name} →</button>
            </div>
          </div>
        </div>
      </div>
    `}bindPauseAndFinishEvents(){var t;this.root.querySelectorAll("[data-pause-act]").forEach(e=>{e.addEventListener("click",()=>{const n=e.dataset.pauseAct;n==="resume"&&this.engine.togglePause(!1),n==="restart"&&this.engine.restartRun(),n==="checkpoint"&&(this.engine.togglePause(!1),this.engine.respawnAtCheckpoint()),n==="camera"&&(this.engine.cycleCamera(),this.render()),n==="save-replay"&&(this.engine.saveCurrentRunReplay(),this.engine.togglePause(!1)),n==="settings"&&(this.showPauseSettings=!0,this.render()),n==="menu"&&this.engine.openMenu()})}),(t=this.root.querySelector('[data-action="close-pause-settings"]'))==null||t.addEventListener("click",()=>{this.showPauseSettings=!1,this.render()}),this.bindSettingsControls(),this.root.querySelectorAll("[data-finish-act]").forEach(e=>{e.addEventListener("click",()=>{const n=e.dataset.finishAct;if(n==="retry"&&this.engine.restartRun(),n==="menu"&&this.engine.openMenu(),n==="watch-replay"&&this.engine.replays[0]&&this.engine.startReplay(this.engine.replays[0]),n==="next"){const i=e.dataset.nextZone;this.engine.startZone(i)}})})}touchActive(){const t=this.engine.profile.settings.touchControls;return t==="on"?!0:t==="off"?!1:("ontouchstart"in window||navigator.maxTouchPoints>0)&&window.matchMedia("(pointer: coarse)").matches}touchHint(t){if(!t)return t;const e=n=>`<kbd>${n}</kbd>`;return t.replace("steer with <kbd>A</kbd><kbd>D</kbd> and lean <kbd>←</kbd><kbd>→</kbd> into it for more grip","steer into it early and let the bank hold you").replace(/<kbd>[AD]<\/kbd>\s*\+\s*<kbd>[←→]<\/kbd>\s*360/g,`${e("STICK")} hard over = 360`).replace(/<kbd>H<\/kbd>/g,e("HANDS")).replace(/<kbd>←<\/kbd><kbd>→<\/kbd>/g,e("STICK ◄ ►")).replace(/<kbd>↓<\/kbd><kbd>↑<\/kbd>/g,e("STICK ▲ ▼")).replace(/<kbd>A<\/kbd><kbd>D<\/kbd>/g,e("STICK")).replace(/<kbd>↓<\/kbd>/g,e("STICK ▼")).replace(/<kbd>↑<\/kbd>/g,e("STICK ▲")).replace(/<kbd>W<\/kbd>/g,e("PEDAL")).replace(/<kbd>S<\/kbd>/g,e("BRAKE")).replace(/<kbd>SPACE<\/kbd>/g,e("HOP")).replace(/<kbd>SHIFT<\/kbd>/g,e("PUMP")).replace(/<kbd>F<\/kbd>/g,e("SPIN")).replace(/<kbd>G<\/kbd>/g,e("TABLE")).replace(/<kbd>R<\/kbd>/g,e("↺"))}touchTask(t){return t.replace("Hold ↓ to lean back","Pull the stick down").replace("feather ↓","feather the stick").replace("Hold ↑ and brake (S)","Push the stick up and hold BRAKE").replace("hold Space","hold HOP").replace("hold Shift","hold PUMP").replace("hold G","hold TABLE").replace("hold H in the air","hold HANDS in the air").replace("steer and lean the same way in the air: A + ← or D + →","push the stick hard left or right in the air").replace("A + ← or D + →","stick hard left or right").replace("hold ↓ in the air","stick down in the air").replace("hold ↑ in the air","stick up in the air")}buildTouchControlsHtml(){return`
      <div class="touch-layer">
        <div class="touch-joystick-zone" id="touch-joy">
          <span class="touch-joy-lbl up">STOPPIE</span>
          <span class="touch-joy-lbl down">MANUAL</span>
          <span class="touch-joy-lbl side left">360</span>
          <span class="touch-joy-lbl side right">360</span>
          <div class="touch-joystick-knob" id="touch-joy-knob"></div>
        </div>
        <div class="touch-actions-pad" id="touch-pad">
          <div class="touch-row tricks">
            <div class="touch-btn small" data-tbtn="barspin">SPIN</div>
            <div class="touch-btn small" data-tbtn="tabletop">TABLE</div>
            <div class="touch-btn small" data-tbtn="nohand">HANDS</div>
            <div class="touch-btn small hop" data-tbtn="hop">HOP</div>
          </div>
          <div class="touch-row">
            <div class="touch-btn" data-tbtn="pump">PUMP</div>
            <div class="touch-btn" data-tbtn="brake">BRAKE</div>
            <div class="touch-btn pedal" data-tbtn="pedal">PEDAL</div>
          </div>
        </div>
      </div>
    `}bindTouchControls(){const t=this.root.querySelector("#touch-joy"),e=this.root.querySelector("#touch-joy-knob"),n=this.engine.input.touch;if(n.steer=n.pitch=n.lean=n.throttle=n.brake=0,n.hopHeld=n.pumpHeld=n.tabletopHeld=n.noHandHeld=!1,t&&e){let f=null;const h=.45,u=.9,m=(p,g)=>{const b=t.getBoundingClientRect(),x=b.left+b.width*.5,y=b.top+b.height*.5,C=b.width*.36;let w=p-x,S=g-y;const A=Math.hypot(w,S);A>C&&(w=w/A*C,S=S/A*C),e.style.transform=`translate(${w}px, ${S}px)`;const _=w/C,M=S/C,T=Math.abs(_)>u;n.steer=-_,n.lean=T?-Math.sign(_):-_*.4,t.classList.toggle("spin-left",T&&_<0),t.classList.toggle("spin-right",T&&_>0);const F=Math.abs(M);n.pitch=F>h?Math.sign(M)*Math.min(1,(F-h)/(.9-h)):0,t.classList.toggle("pitch-back",n.pitch>0),t.classList.toggle("pitch-fwd",n.pitch<0)};t.addEventListener("pointerdown",p=>{p.preventDefault(),f=p.pointerId,t.setPointerCapture(p.pointerId),m(p.clientX,p.clientY)}),t.addEventListener("pointermove",p=>{f===p.pointerId&&m(p.clientX,p.clientY)});const v=p=>{f===p.pointerId&&(f=null,e.style.transform="translate(0,0)",n.steer=0,n.lean=0,n.pitch=0,t.classList.remove("pitch-back","pitch-fwd","spin-left","spin-right"))};t.addEventListener("pointerup",v),t.addEventListener("pointercancel",v),t.addEventListener("contextmenu",p=>p.preventDefault())}const i=this.root.querySelector("#touch-pad");if(!i)return;const r=Array.from(i.querySelectorAll("[data-tbtn]")),a=new Map,o=(f,h)=>{let u=null,m=26;for(const v of r){const p=v.getBoundingClientRect(),g=Math.max(p.left-f,0,f-p.right),b=Math.max(p.top-h,0,h-p.bottom),x=Math.hypot(g,b);x<m&&(m=x,u=v.dataset.tbtn??null)}return u},l=()=>{const f=new Set(a.values());for(const h of r)h.classList.toggle("active",f.has(h.dataset.tbtn??""));n.throttle=f.has("pedal")?1:0,n.brake=f.has("brake")?1:0,n.hopHeld=f.has("hop"),n.pumpHeld=f.has("pump"),n.tabletopHeld=f.has("tabletop"),n.noHandHeld=f.has("nohand")},c=f=>{const h=o(f.clientX,f.clientY),u=a.get(f.pointerId);h!==u&&(h?a.set(f.pointerId,h):a.delete(f.pointerId),h==="barspin"&&(n.barspinQueued=!0),l())};i.addEventListener("pointerdown",f=>{f.preventDefault(),i.setPointerCapture(f.pointerId),c(f)}),i.addEventListener("pointermove",f=>{i.hasPointerCapture(f.pointerId)&&c(f)});const d=f=>{a.delete(f.pointerId),l()};i.addEventListener("lostpointercapture",d),i.addEventListener("pointerup",d),i.addEventListener("pointercancel",d),i.addEventListener("contextmenu",f=>f.preventDefault())}renderReplayViewer(){var r,a,o;const t=this.engine.activeReplay;if(!t){this.engine.openMenu();return}const e=t.frames.length>0?t.frames[t.frames.length-1].t:1,n=[{id:"chase",label:"CHASE"},{id:"orbit",label:"ORBIT"},{id:"helmet",label:"HELMET POV"},{id:"trackside",label:"TRACKSIDE"}],i=[.25,.5,1,2];this.root.innerHTML=`
      <div class="hud-root">
        <div class="hud-top">
          <div class="garage-badge pointer-auto">
            <button class="btn ghost-close" id="rep-exit">← Exit Replay</button>
            <div class="garage-badge-meta">
              <div class="garage-badge-title">${t.zoneName}</div>
              <div class="garage-badge-sub">${Bi(t.bikeId).name} · Replay Viewer</div>
            </div>
          </div>
        </div>
      </div>

      <div class="replay-bar pointer-auto">
        <div class="replay-row">
          <input id="rep-scrub" class="ui-range" type="range" min="0" max="${e}" step="0.05" value="${this.engine.replayTime}" style="flex:1" />
          <span id="rep-time" class="replay-time-lbl">0.0s / ${e.toFixed(1)}s</span>
        </div>
        <div class="replay-row">
          <div style="display:flex;gap:6px">
            <button class="btn lime btn-sm" id="rep-play">${this.engine.replayPlaying?"Pause":"Play"}</button>
            ${i.map(l=>`<button class="pill-btn ${this.engine.replaySpeed===l?"active":""}" data-rep-spd="${l}">${l}×</button>`).join("")}
          </div>
          <div style="display:flex;gap:6px">
            ${n.map(l=>`<button class="pill-btn ${this.engine.replayCam===l.id?"active":""}" data-rep-cam="${l.id}">${l.label}</button>`).join("")}
          </div>
        </div>
      </div>
    `,this.replayRefs={timeLabel:this.root.querySelector("#rep-time")??void 0,scrubber:this.root.querySelector("#rep-scrub")??void 0,playBtn:this.root.querySelector("#rep-play")??void 0},(r=this.root.querySelector("#rep-exit"))==null||r.addEventListener("click",()=>{this.engine.openMenu(),this.menuSub="replays",this.render()}),(a=this.replayRefs.playBtn)==null||a.addEventListener("click",()=>{this.engine.replayPlaying=!this.engine.replayPlaying,this.replayRefs.playBtn&&(this.replayRefs.playBtn.textContent=this.engine.replayPlaying?"PAUSE":"PLAY")}),(o=this.replayRefs.scrubber)==null||o.addEventListener("input",()=>{this.replayRefs.scrubber&&(this.engine.replayTime=parseFloat(this.replayRefs.scrubber.value))}),this.root.querySelectorAll("[data-rep-spd]").forEach(l=>{l.addEventListener("click",()=>{this.engine.replaySpeed=parseFloat(l.dataset.repSpd),this.renderReplayViewer()})}),this.root.querySelectorAll("[data-rep-cam]").forEach(l=>{l.addEventListener("click",()=>{this.engine.setReplayCam(l.dataset.repCam),this.renderReplayViewer()})})}patchReplayHud(){const t=this.engine.activeReplay;if(!t||t.frames.length===0)return;const e=t.frames[t.frames.length-1].t;this.replayRefs.scrubber&&(this.replayRefs.scrubber.value=String(this.engine.replayTime)),this.replayRefs.timeLabel&&(this.replayRefs.timeLabel.textContent=`${this.engine.replayTime.toFixed(1)}s / ${e.toFixed(1)}s`)}}const _b=document.getElementById("game-canvas"),Mb=document.getElementById("visor-mud-layer"),Sb=document.getElementById("ui-layer");let ze=null;const cu=new vb(_b,Mb,{onHudUpdate:()=>ze==null?void 0:ze.updateHud(),onModeChange:s=>ze==null?void 0:ze.onModeChange(s),onRunFinished:(s,t,e)=>ze==null?void 0:ze.onRunFinished(s,t,e),onPauseChange:s=>ze==null?void 0:ze.onPauseChange(s),onProfileChange:()=>ze==null?void 0:ze.onDataChanged(),onReplaysChange:()=>ze==null?void 0:ze.onDataChanged(),onLoading:s=>ze==null?void 0:ze.showLoading(s)});ze=new yb(Sb,cu);window.loamline=cu;
