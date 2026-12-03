var hu=Object.defineProperty;var du=(s,t,e)=>t in s?hu(s,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):s[t]=e;var R=(s,t,e)=>du(s,typeof t!="symbol"?t+"":t,e);(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))n(i);new MutationObserver(i=>{for(const r of i)if(r.type==="childList")for(const a of r.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&n(a)}).observe(document,{childList:!0,subtree:!0});function e(i){const r={};return i.integrity&&(r.integrity=i.integrity),i.referrerPolicy&&(r.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?r.credentials="include":i.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function n(i){if(i.ep)return;i.ep=!0;const r=e(i);fetch(i.href,r)}})();/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Wl="174",uu=0,vc=1,fu=2,ed=1,nd=2,bi=3,Gi=0,bn=1,wn=2,Si=0,$s=1,Na=2,bc=3,xc=4,pu=5,as=100,mu=101,gu=102,vu=103,bu=104,xu=200,yu=201,_u=202,Mu=203,Ko=204,jo=205,Su=206,wu=207,Tu=208,Au=209,Eu=210,Cu=211,Ru=212,Pu=213,Lu=214,Jo=0,Qo=1,tl=2,Ks=3,el=4,nl=5,il=6,sl=7,id=0,ku=1,Du=2,Hi=0,sd=1,rd=2,ad=3,Xl=4,od=5,ld=6,cd=7,hd=300,js=301,Js=302,rl=303,al=304,Ka=306,ol=1e3,hs=1001,ll=1002,kn=1003,Iu=1004,zr=1005,oi=1006,no=1007,ds=1008,Ti=1009,dd=1010,ud=1011,Cr=1012,ql=1013,us=1014,li=1015,ci=1016,$l=1017,Yl=1018,Qs=1020,fd=35902,pd=1021,md=1022,ei=1023,gd=1024,vd=1025,Ys=1026,tr=1027,Zl=1028,Kl=1029,bd=1030,jl=1031,Jl=1033,La=33776,ka=33777,Da=33778,Ia=33779,cl=35840,hl=35841,dl=35842,ul=35843,fl=36196,pl=37492,ml=37496,gl=37808,vl=37809,bl=37810,xl=37811,yl=37812,_l=37813,Ml=37814,Sl=37815,wl=37816,Tl=37817,Al=37818,El=37819,Cl=37820,Rl=37821,Ua=36492,Pl=36494,Ll=36495,xd=36283,kl=36284,Dl=36285,Il=36286,Uu=3200,Fu=3201,yd=0,Nu=1,zi="",On="srgb",er="srgb-linear",za="linear",_e="srgb",_s=7680,yc=519,zu=512,Bu=513,Ou=514,_d=515,Hu=516,Vu=517,Gu=518,Wu=519,_c=35044,Mc="300 es",_i=2e3,Ba=2001;class rr{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){const n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){const n=this._listeners;if(n===void 0)return;const i=n[t];if(i!==void 0){const r=i.indexOf(e);r!==-1&&i.splice(r,1)}}dispatchEvent(t){const e=this._listeners;if(e===void 0)return;const n=e[t.type];if(n!==void 0){t.target=this;const i=n.slice(0);for(let r=0,a=i.length;r<a;r++)i[r].call(this,t);t.target=null}}}const cn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let Sc=1234567;const _r=Math.PI/180,nr=180/Math.PI;function ms(){const s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(cn[s&255]+cn[s>>8&255]+cn[s>>16&255]+cn[s>>24&255]+"-"+cn[t&255]+cn[t>>8&255]+"-"+cn[t>>16&15|64]+cn[t>>24&255]+"-"+cn[e&63|128]+cn[e>>8&255]+"-"+cn[e>>16&255]+cn[e>>24&255]+cn[n&255]+cn[n>>8&255]+cn[n>>16&255]+cn[n>>24&255]).toLowerCase()}function he(s,t,e){return Math.max(t,Math.min(e,s))}function Ql(s,t){return(s%t+t)%t}function Xu(s,t,e,n,i){return n+(s-t)*(i-n)/(e-t)}function qu(s,t,e){return s!==t?(e-s)/(t-s):0}function Mr(s,t,e){return(1-e)*s+e*t}function $u(s,t,e,n){return Mr(s,t,1-Math.exp(-e*n))}function Yu(s,t=1){return t-Math.abs(Ql(s,t*2)-t)}function Zu(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*(3-2*s))}function Ku(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*s*(s*(s*6-15)+10))}function ju(s,t){return s+Math.floor(Math.random()*(t-s+1))}function Ju(s,t){return s+Math.random()*(t-s)}function Qu(s){return s*(.5-Math.random())}function t0(s){s!==void 0&&(Sc=s);let t=Sc+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function e0(s){return s*_r}function n0(s){return s*nr}function i0(s){return(s&s-1)===0&&s!==0}function s0(s){return Math.pow(2,Math.ceil(Math.log(s)/Math.LN2))}function r0(s){return Math.pow(2,Math.floor(Math.log(s)/Math.LN2))}function a0(s,t,e,n,i){const r=Math.cos,a=Math.sin,o=r(e/2),l=a(e/2),c=r((t+n)/2),u=a((t+n)/2),f=r((t-n)/2),h=a((t-n)/2),d=r((n-t)/2),m=a((n-t)/2);switch(i){case"XYX":s.set(o*u,l*f,l*h,o*c);break;case"YZY":s.set(l*h,o*u,l*f,o*c);break;case"ZXZ":s.set(l*f,l*h,o*u,o*c);break;case"XZX":s.set(o*u,l*m,l*d,o*c);break;case"YXY":s.set(l*d,o*u,l*m,o*c);break;case"ZYZ":s.set(l*m,l*d,o*u,o*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function Hs(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return s/4294967295;case Uint16Array:return s/65535;case Uint8Array:return s/255;case Int32Array:return Math.max(s/2147483647,-1);case Int16Array:return Math.max(s/32767,-1);case Int8Array:return Math.max(s/127,-1);default:throw new Error("Invalid component type.")}}function gn(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return Math.round(s*4294967295);case Uint16Array:return Math.round(s*65535);case Uint8Array:return Math.round(s*255);case Int32Array:return Math.round(s*2147483647);case Int16Array:return Math.round(s*32767);case Int8Array:return Math.round(s*127);default:throw new Error("Invalid component type.")}}const Ni={DEG2RAD:_r,RAD2DEG:nr,generateUUID:ms,clamp:he,euclideanModulo:Ql,mapLinear:Xu,inverseLerp:qu,lerp:Mr,damp:$u,pingpong:Yu,smoothstep:Zu,smootherstep:Ku,randInt:ju,randFloat:Ju,randFloatSpread:Qu,seededRandom:t0,degToRad:e0,radToDeg:n0,isPowerOfTwo:i0,ceilPowerOfTwo:s0,floorPowerOfTwo:r0,setQuaternionFromProperEuler:a0,normalize:gn,denormalize:Hs};class Rt{constructor(t=0,e=0){Rt.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=he(this.x,t.x,e.x),this.y=he(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=he(this.x,t,e),this.y=he(this.y,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(he(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(he(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const n=Math.cos(e),i=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*i+t.x,this.y=r*i+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class ae{constructor(t,e,n,i,r,a,o,l,c){ae.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,l,c)}set(t,e,n,i,r,a,o,l,c){const u=this.elements;return u[0]=t,u[1]=i,u[2]=o,u[3]=e,u[4]=r,u[5]=l,u[6]=n,u[7]=a,u[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],u=n[4],f=n[7],h=n[2],d=n[5],m=n[8],v=i[0],p=i[3],g=i[6],b=i[1],x=i[4],y=i[7],C=i[2],S=i[5],w=i[8];return r[0]=a*v+o*b+l*C,r[3]=a*p+o*x+l*S,r[6]=a*g+o*y+l*w,r[1]=c*v+u*b+f*C,r[4]=c*p+u*x+f*S,r[7]=c*g+u*y+f*w,r[2]=h*v+d*b+m*C,r[5]=h*p+d*x+m*S,r[8]=h*g+d*y+m*w,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],u=t[8];return e*a*u-e*o*c-n*r*u+n*o*l+i*r*c-i*a*l}invert(){const t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],u=t[8],f=u*a-o*c,h=o*l-u*r,d=c*r-a*l,m=e*f+n*h+i*d;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);const v=1/m;return t[0]=f*v,t[1]=(i*c-u*n)*v,t[2]=(o*n-i*a)*v,t[3]=h*v,t[4]=(u*e-i*l)*v,t[5]=(i*r-o*e)*v,t[6]=d*v,t[7]=(n*l-c*e)*v,t[8]=(a*e-n*r)*v,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,r,a,o){const l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+t,-i*c,i*l,-i*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(io.makeScale(t,e)),this}rotate(t){return this.premultiply(io.makeRotation(-t)),this}translate(t,e){return this.premultiply(io.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const io=new ae;function Md(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}function Oa(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function o0(){const s=Oa("canvas");return s.style.display="block",s}const wc={};function is(s){s in wc||(wc[s]=!0,console.warn(s))}function l0(s,t,e){return new Promise(function(n,i){function r(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:i();break;case s.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}function c0(s){const t=s.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function h0(s){const t=s.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}const Tc=new ae().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Ac=new ae().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function d0(){const s={enabled:!0,workingColorSpace:er,spaces:{},convert:function(i,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===_e&&(i.r=wi(i.r),i.g=wi(i.g),i.b=wi(i.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(i.applyMatrix3(this.spaces[r].toXYZ),i.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===_e&&(i.r=Zs(i.r),i.g=Zs(i.g),i.b=Zs(i.b))),i},fromWorkingColorSpace:function(i,r){return this.convert(i,this.workingColorSpace,r)},toWorkingColorSpace:function(i,r){return this.convert(i,r,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===zi?za:this.spaces[i].transfer},getLuminanceCoefficients:function(i,r=this.workingColorSpace){return i.fromArray(this.spaces[r].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,r,a){return i.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return s.define({[er]:{primaries:t,whitePoint:n,transfer:za,toXYZ:Tc,fromXYZ:Ac,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:On},outputColorSpaceConfig:{drawingBufferColorSpace:On}},[On]:{primaries:t,whitePoint:n,transfer:_e,toXYZ:Tc,fromXYZ:Ac,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:On}}}),s}const pe=d0();function wi(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function Zs(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}let Ms;class u0{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{Ms===void 0&&(Ms=Oa("canvas")),Ms.width=t.width,Ms.height=t.height;const n=Ms.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=Ms}return e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=Oa("canvas");e.width=t.width,e.height=t.height;const n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);const i=n.getImageData(0,0,t.width,t.height),r=i.data;for(let a=0;a<r.length;a++)r[a]=wi(r[a]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){const e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(wi(e[n]/255)*255):e[n]=wi(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let f0=0;class tc{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:f0++}),this.uuid=ms(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let a=0,o=i.length;a<o;a++)i[a].isDataTexture?r.push(so(i[a].image)):r.push(so(i[a]))}else r=so(i);n.url=r}return e||(t.images[this.uuid]=n),n}}function so(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?u0.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let p0=0;class xn extends rr{constructor(t=xn.DEFAULT_IMAGE,e=xn.DEFAULT_MAPPING,n=hs,i=hs,r=oi,a=ds,o=ei,l=Ti,c=xn.DEFAULT_ANISOTROPY,u=zi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:p0++}),this.uuid=ms(),this.name="",this.source=new tc(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Rt(0,0),this.repeat=new Rt(1,1),this.center=new Rt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new ae,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==hd)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case ol:t.x=t.x-Math.floor(t.x);break;case hs:t.x=t.x<0?0:1;break;case ll:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case ol:t.y=t.y-Math.floor(t.y);break;case hs:t.y=t.y<0?0:1;break;case ll:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}xn.DEFAULT_IMAGE=null;xn.DEFAULT_MAPPING=hd;xn.DEFAULT_ANISOTROPY=1;class He{constructor(t=0,e=0,n=0,i=1){He.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,n=this.y,i=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*i+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*i+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*i+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*i+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,i,r;const l=t.elements,c=l[0],u=l[4],f=l[8],h=l[1],d=l[5],m=l[9],v=l[2],p=l[6],g=l[10];if(Math.abs(u-h)<.01&&Math.abs(f-v)<.01&&Math.abs(m-p)<.01){if(Math.abs(u+h)<.1&&Math.abs(f+v)<.1&&Math.abs(m+p)<.1&&Math.abs(c+d+g-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const x=(c+1)/2,y=(d+1)/2,C=(g+1)/2,S=(u+h)/4,w=(f+v)/4,T=(m+p)/4;return x>y&&x>C?x<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(x),i=S/n,r=w/n):y>C?y<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(y),n=S/i,r=T/i):C<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(C),n=w/r,i=T/r),this.set(n,i,r,e),this}let b=Math.sqrt((p-m)*(p-m)+(f-v)*(f-v)+(h-u)*(h-u));return Math.abs(b)<.001&&(b=1),this.x=(p-m)/b,this.y=(f-v)/b,this.z=(h-u)/b,this.w=Math.acos((c+d+g-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=he(this.x,t.x,e.x),this.y=he(this.y,t.y,e.y),this.z=he(this.z,t.z,e.z),this.w=he(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=he(this.x,t,e),this.y=he(this.y,t,e),this.z=he(this.z,t,e),this.w=he(this.w,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(he(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class m0 extends rr{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new He(0,0,t,e),this.scissorTest=!1,this.viewport=new He(0,0,t,e);const i={width:t,height:e,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:oi,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);const r=new xn(i,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];const a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let i=0,r=this.textures.length;i<r;i++)this.textures[i].image.width=t,this.textures[i].image.height=e,this.textures[i].image.depth=n;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;const i=Object.assign({},t.textures[e].image);this.textures[e].source=new tc(i)}return this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Hn extends m0{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}}class Sd extends xn{constructor(t=null,e=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=kn,this.minFilter=kn,this.wrapR=hs,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class g0 extends xn{constructor(t=null,e=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=kn,this.minFilter=kn,this.wrapR=hs,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Pe{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,r,a,o){let l=n[i+0],c=n[i+1],u=n[i+2],f=n[i+3];const h=r[a+0],d=r[a+1],m=r[a+2],v=r[a+3];if(o===0){t[e+0]=l,t[e+1]=c,t[e+2]=u,t[e+3]=f;return}if(o===1){t[e+0]=h,t[e+1]=d,t[e+2]=m,t[e+3]=v;return}if(f!==v||l!==h||c!==d||u!==m){let p=1-o;const g=l*h+c*d+u*m+f*v,b=g>=0?1:-1,x=1-g*g;if(x>Number.EPSILON){const C=Math.sqrt(x),S=Math.atan2(C,g*b);p=Math.sin(p*S)/C,o=Math.sin(o*S)/C}const y=o*b;if(l=l*p+h*y,c=c*p+d*y,u=u*p+m*y,f=f*p+v*y,p===1-o){const C=1/Math.sqrt(l*l+c*c+u*u+f*f);l*=C,c*=C,u*=C,f*=C}}t[e]=l,t[e+1]=c,t[e+2]=u,t[e+3]=f}static multiplyQuaternionsFlat(t,e,n,i,r,a){const o=n[i],l=n[i+1],c=n[i+2],u=n[i+3],f=r[a],h=r[a+1],d=r[a+2],m=r[a+3];return t[e]=o*m+u*f+l*d-c*h,t[e+1]=l*m+u*h+c*f-o*d,t[e+2]=c*m+u*d+o*h-l*f,t[e+3]=u*m-o*f-l*h-c*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const n=t._x,i=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(n/2),u=o(i/2),f=o(r/2),h=l(n/2),d=l(i/2),m=l(r/2);switch(a){case"XYZ":this._x=h*u*f+c*d*m,this._y=c*d*f-h*u*m,this._z=c*u*m+h*d*f,this._w=c*u*f-h*d*m;break;case"YXZ":this._x=h*u*f+c*d*m,this._y=c*d*f-h*u*m,this._z=c*u*m-h*d*f,this._w=c*u*f+h*d*m;break;case"ZXY":this._x=h*u*f-c*d*m,this._y=c*d*f+h*u*m,this._z=c*u*m+h*d*f,this._w=c*u*f-h*d*m;break;case"ZYX":this._x=h*u*f-c*d*m,this._y=c*d*f+h*u*m,this._z=c*u*m-h*d*f,this._w=c*u*f+h*d*m;break;case"YZX":this._x=h*u*f+c*d*m,this._y=c*d*f+h*u*m,this._z=c*u*m-h*d*f,this._w=c*u*f-h*d*m;break;case"XZY":this._x=h*u*f-c*d*m,this._y=c*d*f-h*u*m,this._z=c*u*m+h*d*f,this._w=c*u*f+h*d*m;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,n=e[0],i=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],u=e[6],f=e[10],h=n+o+f;if(h>0){const d=.5/Math.sqrt(h+1);this._w=.25/d,this._x=(u-l)*d,this._y=(r-c)*d,this._z=(a-i)*d}else if(n>o&&n>f){const d=2*Math.sqrt(1+n-o-f);this._w=(u-l)/d,this._x=.25*d,this._y=(i+a)/d,this._z=(r+c)/d}else if(o>f){const d=2*Math.sqrt(1+o-n-f);this._w=(r-c)/d,this._x=(i+a)/d,this._y=.25*d,this._z=(l+u)/d}else{const d=2*Math.sqrt(1+f-n-o);this._w=(a-i)/d,this._x=(r+c)/d,this._y=(l+u)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(he(this.dot(t),-1,1)))}rotateTowards(t,e){const n=this.angleTo(t);if(n===0)return this;const i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const n=t._x,i=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,u=e._w;return this._x=n*u+a*o+i*c-r*l,this._y=i*u+a*l+r*o-n*c,this._z=r*u+a*c+n*l-i*o,this._w=a*u-n*o-i*l-r*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const n=this._x,i=this._y,r=this._z,a=this._w;let o=a*t._w+n*t._x+i*t._y+r*t._z;if(o<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,o=-o):this.copy(t),o>=1)return this._w=a,this._x=n,this._y=i,this._z=r,this;const l=1-o*o;if(l<=Number.EPSILON){const d=1-e;return this._w=d*a+e*this._w,this._x=d*n+e*this._x,this._y=d*i+e*this._y,this._z=d*r+e*this._z,this.normalize(),this}const c=Math.sqrt(l),u=Math.atan2(c,o),f=Math.sin((1-e)*u)/c,h=Math.sin(e*u)/c;return this._w=a*f+this._w*h,this._x=n*f+this._x*h,this._y=i*f+this._y*h,this._z=r*f+this._z*h,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class D{constructor(t=0,e=0,n=0){D.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Ec.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Ec.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*i,this.y=r[1]*e+r[4]*n+r[7]*i,this.z=r[2]*e+r[5]*n+r[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,n=this.y,i=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*i+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*i+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*i+r[14])*a,this}applyQuaternion(t){const e=this.x,n=this.y,i=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*i-o*n),u=2*(o*e-r*i),f=2*(r*n-a*e);return this.x=e+l*c+a*f-o*u,this.y=n+l*u+o*c-r*f,this.z=i+l*f+r*u-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*i,this.y=r[1]*e+r[5]*n+r[9]*i,this.z=r[2]*e+r[6]*n+r[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=he(this.x,t.x,e.x),this.y=he(this.y,t.y,e.y),this.z=he(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=he(this.x,t,e),this.y=he(this.y,t,e),this.z=he(this.z,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(he(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const n=t.x,i=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=i*l-r*o,this.y=r*a-n*l,this.z=n*o-i*a,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return ro.copy(this).projectOnVector(t),this.sub(ro)}reflect(t){return this.sub(ro.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(he(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){const i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const ro=new D,Ec=new Pe;class gs{constructor(t=new D(1/0,1/0,1/0),e=new D(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Xn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Xn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const n=Xn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const n=t.geometry;if(n!==void 0){const r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,Xn):Xn.fromBufferAttribute(r,a),Xn.applyMatrix4(t.matrixWorld),this.expandByPoint(Xn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Br.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Br.copy(n.boundingBox)),Br.applyMatrix4(t.matrixWorld),this.union(Br)}const i=t.children;for(let r=0,a=i.length;r<a;r++)this.expandByObject(i[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Xn),Xn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(dr),Or.subVectors(this.max,dr),Ss.subVectors(t.a,dr),ws.subVectors(t.b,dr),Ts.subVectors(t.c,dr),Ei.subVectors(ws,Ss),Ci.subVectors(Ts,ws),qi.subVectors(Ss,Ts);let e=[0,-Ei.z,Ei.y,0,-Ci.z,Ci.y,0,-qi.z,qi.y,Ei.z,0,-Ei.x,Ci.z,0,-Ci.x,qi.z,0,-qi.x,-Ei.y,Ei.x,0,-Ci.y,Ci.x,0,-qi.y,qi.x,0];return!ao(e,Ss,ws,Ts,Or)||(e=[1,0,0,0,1,0,0,0,1],!ao(e,Ss,ws,Ts,Or))?!1:(Hr.crossVectors(Ei,Ci),e=[Hr.x,Hr.y,Hr.z],ao(e,Ss,ws,Ts,Or))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Xn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Xn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(di[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),di[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),di[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),di[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),di[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),di[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),di[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),di[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(di),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const di=[new D,new D,new D,new D,new D,new D,new D,new D],Xn=new D,Br=new gs,Ss=new D,ws=new D,Ts=new D,Ei=new D,Ci=new D,qi=new D,dr=new D,Or=new D,Hr=new D,$i=new D;function ao(s,t,e,n,i){for(let r=0,a=s.length-3;r<=a;r+=3){$i.fromArray(s,r);const o=i.x*Math.abs($i.x)+i.y*Math.abs($i.y)+i.z*Math.abs($i.z),l=t.dot($i),c=e.dot($i),u=n.dot($i);if(Math.max(-Math.max(l,c,u),Math.min(l,c,u))>o)return!1}return!0}const v0=new gs,ur=new D,oo=new D;class ar{constructor(t=new D,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const n=this.center;e!==void 0?n.copy(e):v0.setFromPoints(t).getCenter(n);let i=0;for(let r=0,a=t.length;r<a;r++)i=Math.max(i,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;ur.subVectors(t,this.center);const e=ur.lengthSq();if(e>this.radius*this.radius){const n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector(ur,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(oo.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(ur.copy(t.center).add(oo)),this.expandByPoint(ur.copy(t.center).sub(oo))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}}const ui=new D,lo=new D,Vr=new D,Ri=new D,co=new D,Gr=new D,ho=new D;class wd{constructor(t=new D,e=new D(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,ui)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=ui.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(ui.copy(this.origin).addScaledVector(this.direction,e),ui.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){lo.copy(t).add(e).multiplyScalar(.5),Vr.copy(e).sub(t).normalize(),Ri.copy(this.origin).sub(lo);const r=t.distanceTo(e)*.5,a=-this.direction.dot(Vr),o=Ri.dot(this.direction),l=-Ri.dot(Vr),c=Ri.lengthSq(),u=Math.abs(1-a*a);let f,h,d,m;if(u>0)if(f=a*l-o,h=a*o-l,m=r*u,f>=0)if(h>=-m)if(h<=m){const v=1/u;f*=v,h*=v,d=f*(f+a*h+2*o)+h*(a*f+h+2*l)+c}else h=r,f=Math.max(0,-(a*h+o)),d=-f*f+h*(h+2*l)+c;else h=-r,f=Math.max(0,-(a*h+o)),d=-f*f+h*(h+2*l)+c;else h<=-m?(f=Math.max(0,-(-a*r+o)),h=f>0?-r:Math.min(Math.max(-r,-l),r),d=-f*f+h*(h+2*l)+c):h<=m?(f=0,h=Math.min(Math.max(-r,-l),r),d=h*(h+2*l)+c):(f=Math.max(0,-(a*r+o)),h=f>0?r:Math.min(Math.max(-r,-l),r),d=-f*f+h*(h+2*l)+c);else h=a>0?-r:r,f=Math.max(0,-(a*h+o)),d=-f*f+h*(h+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,f),i&&i.copy(lo).addScaledVector(Vr,h),d}intersectSphere(t,e){ui.subVectors(t.center,this.origin);const n=ui.dot(this.direction),i=ui.dot(ui)-n*n,r=t.radius*t.radius;if(i>r)return null;const a=Math.sqrt(r-i),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){const n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,r,a,o,l;const c=1/this.direction.x,u=1/this.direction.y,f=1/this.direction.z,h=this.origin;return c>=0?(n=(t.min.x-h.x)*c,i=(t.max.x-h.x)*c):(n=(t.max.x-h.x)*c,i=(t.min.x-h.x)*c),u>=0?(r=(t.min.y-h.y)*u,a=(t.max.y-h.y)*u):(r=(t.max.y-h.y)*u,a=(t.min.y-h.y)*u),n>a||r>i||((r>n||isNaN(n))&&(n=r),(a<i||isNaN(i))&&(i=a),f>=0?(o=(t.min.z-h.z)*f,l=(t.max.z-h.z)*f):(o=(t.max.z-h.z)*f,l=(t.min.z-h.z)*f),n>l||o>i)||((o>n||n!==n)&&(n=o),(l<i||i!==i)&&(i=l),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,ui)!==null}intersectTriangle(t,e,n,i,r){co.subVectors(e,t),Gr.subVectors(n,t),ho.crossVectors(co,Gr);let a=this.direction.dot(ho),o;if(a>0){if(i)return null;o=1}else if(a<0)o=-1,a=-a;else return null;Ri.subVectors(this.origin,t);const l=o*this.direction.dot(Gr.crossVectors(Ri,Gr));if(l<0)return null;const c=o*this.direction.dot(co.cross(Ri));if(c<0||l+c>a)return null;const u=-o*Ri.dot(ho);return u<0?null:this.at(u/a,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class se{constructor(t,e,n,i,r,a,o,l,c,u,f,h,d,m,v,p){se.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,l,c,u,f,h,d,m,v,p)}set(t,e,n,i,r,a,o,l,c,u,f,h,d,m,v,p){const g=this.elements;return g[0]=t,g[4]=e,g[8]=n,g[12]=i,g[1]=r,g[5]=a,g[9]=o,g[13]=l,g[2]=c,g[6]=u,g[10]=f,g[14]=h,g[3]=d,g[7]=m,g[11]=v,g[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new se().fromArray(this.elements)}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){const e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,n=t.elements,i=1/As.setFromMatrixColumn(t,0).length(),r=1/As.setFromMatrixColumn(t,1).length(),a=1/As.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,n=t.x,i=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(i),c=Math.sin(i),u=Math.cos(r),f=Math.sin(r);if(t.order==="XYZ"){const h=a*u,d=a*f,m=o*u,v=o*f;e[0]=l*u,e[4]=-l*f,e[8]=c,e[1]=d+m*c,e[5]=h-v*c,e[9]=-o*l,e[2]=v-h*c,e[6]=m+d*c,e[10]=a*l}else if(t.order==="YXZ"){const h=l*u,d=l*f,m=c*u,v=c*f;e[0]=h+v*o,e[4]=m*o-d,e[8]=a*c,e[1]=a*f,e[5]=a*u,e[9]=-o,e[2]=d*o-m,e[6]=v+h*o,e[10]=a*l}else if(t.order==="ZXY"){const h=l*u,d=l*f,m=c*u,v=c*f;e[0]=h-v*o,e[4]=-a*f,e[8]=m+d*o,e[1]=d+m*o,e[5]=a*u,e[9]=v-h*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){const h=a*u,d=a*f,m=o*u,v=o*f;e[0]=l*u,e[4]=m*c-d,e[8]=h*c+v,e[1]=l*f,e[5]=v*c+h,e[9]=d*c-m,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){const h=a*l,d=a*c,m=o*l,v=o*c;e[0]=l*u,e[4]=v-h*f,e[8]=m*f+d,e[1]=f,e[5]=a*u,e[9]=-o*u,e[2]=-c*u,e[6]=d*f+m,e[10]=h-v*f}else if(t.order==="XZY"){const h=a*l,d=a*c,m=o*l,v=o*c;e[0]=l*u,e[4]=-f,e[8]=c*u,e[1]=h*f+v,e[5]=a*u,e[9]=d*f-m,e[2]=m*f-d,e[6]=o*u,e[10]=v*f+h}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(b0,t,x0)}lookAt(t,e,n){const i=this.elements;return Cn.subVectors(t,e),Cn.lengthSq()===0&&(Cn.z=1),Cn.normalize(),Pi.crossVectors(n,Cn),Pi.lengthSq()===0&&(Math.abs(n.z)===1?Cn.x+=1e-4:Cn.z+=1e-4,Cn.normalize(),Pi.crossVectors(n,Cn)),Pi.normalize(),Wr.crossVectors(Cn,Pi),i[0]=Pi.x,i[4]=Wr.x,i[8]=Cn.x,i[1]=Pi.y,i[5]=Wr.y,i[9]=Cn.y,i[2]=Pi.z,i[6]=Wr.z,i[10]=Cn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],u=n[1],f=n[5],h=n[9],d=n[13],m=n[2],v=n[6],p=n[10],g=n[14],b=n[3],x=n[7],y=n[11],C=n[15],S=i[0],w=i[4],T=i[8],_=i[12],M=i[1],A=i[5],z=i[9],F=i[13],V=i[2],B=i[6],N=i[10],H=i[14],O=i[3],$=i[7],q=i[11],et=i[15];return r[0]=a*S+o*M+l*V+c*O,r[4]=a*w+o*A+l*B+c*$,r[8]=a*T+o*z+l*N+c*q,r[12]=a*_+o*F+l*H+c*et,r[1]=u*S+f*M+h*V+d*O,r[5]=u*w+f*A+h*B+d*$,r[9]=u*T+f*z+h*N+d*q,r[13]=u*_+f*F+h*H+d*et,r[2]=m*S+v*M+p*V+g*O,r[6]=m*w+v*A+p*B+g*$,r[10]=m*T+v*z+p*N+g*q,r[14]=m*_+v*F+p*H+g*et,r[3]=b*S+x*M+y*V+C*O,r[7]=b*w+x*A+y*B+C*$,r[11]=b*T+x*z+y*N+C*q,r[15]=b*_+x*F+y*H+C*et,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[4],i=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],u=t[2],f=t[6],h=t[10],d=t[14],m=t[3],v=t[7],p=t[11],g=t[15];return m*(+r*l*f-i*c*f-r*o*h+n*c*h+i*o*d-n*l*d)+v*(+e*l*d-e*c*h+r*a*h-i*a*d+i*c*u-r*l*u)+p*(+e*c*f-e*o*d-r*a*f+n*a*d+r*o*u-n*c*u)+g*(-i*o*u-e*l*f+e*o*h+i*a*f-n*a*h+n*l*u)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){const i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){const t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],u=t[8],f=t[9],h=t[10],d=t[11],m=t[12],v=t[13],p=t[14],g=t[15],b=f*p*c-v*h*c+v*l*d-o*p*d-f*l*g+o*h*g,x=m*h*c-u*p*c-m*l*d+a*p*d+u*l*g-a*h*g,y=u*v*c-m*f*c+m*o*d-a*v*d-u*o*g+a*f*g,C=m*f*l-u*v*l-m*o*h+a*v*h+u*o*p-a*f*p,S=e*b+n*x+i*y+r*C;if(S===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const w=1/S;return t[0]=b*w,t[1]=(v*h*r-f*p*r-v*i*d+n*p*d+f*i*g-n*h*g)*w,t[2]=(o*p*r-v*l*r+v*i*c-n*p*c-o*i*g+n*l*g)*w,t[3]=(f*l*r-o*h*r-f*i*c+n*h*c+o*i*d-n*l*d)*w,t[4]=x*w,t[5]=(u*p*r-m*h*r+m*i*d-e*p*d-u*i*g+e*h*g)*w,t[6]=(m*l*r-a*p*r-m*i*c+e*p*c+a*i*g-e*l*g)*w,t[7]=(a*h*r-u*l*r+u*i*c-e*h*c-a*i*d+e*l*d)*w,t[8]=y*w,t[9]=(m*f*r-u*v*r-m*n*d+e*v*d+u*n*g-e*f*g)*w,t[10]=(a*v*r-m*o*r+m*n*c-e*v*c-a*n*g+e*o*g)*w,t[11]=(u*o*r-a*f*r-u*n*c+e*f*c+a*n*d-e*o*d)*w,t[12]=C*w,t[13]=(u*v*i-m*f*i+m*n*h-e*v*h-u*n*p+e*f*p)*w,t[14]=(m*o*i-a*v*i-m*n*l+e*v*l+a*n*p-e*o*p)*w,t[15]=(a*f*i-u*o*i+u*n*l-e*f*l-a*n*h+e*o*h)*w,this}scale(t){const e=this.elements,n=t.x,i=t.y,r=t.z;return e[0]*=n,e[4]*=i,e[8]*=r,e[1]*=n,e[5]*=i,e[9]*=r,e[2]*=n,e[6]*=i,e[10]*=r,e[3]*=n,e[7]*=i,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const n=Math.cos(e),i=Math.sin(e),r=1-n,a=t.x,o=t.y,l=t.z,c=r*a,u=r*o;return this.set(c*a+n,c*o-i*l,c*l+i*o,0,c*o+i*l,u*o+n,u*l-i*a,0,c*l-i*o,u*l+i*a,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,r,a){return this.set(1,n,r,0,t,1,a,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){const i=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,u=a+a,f=o+o,h=r*c,d=r*u,m=r*f,v=a*u,p=a*f,g=o*f,b=l*c,x=l*u,y=l*f,C=n.x,S=n.y,w=n.z;return i[0]=(1-(v+g))*C,i[1]=(d+y)*C,i[2]=(m-x)*C,i[3]=0,i[4]=(d-y)*S,i[5]=(1-(h+g))*S,i[6]=(p+b)*S,i[7]=0,i[8]=(m+x)*w,i[9]=(p-b)*w,i[10]=(1-(h+v))*w,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){const i=this.elements;let r=As.set(i[0],i[1],i[2]).length();const a=As.set(i[4],i[5],i[6]).length(),o=As.set(i[8],i[9],i[10]).length();this.determinant()<0&&(r=-r),t.x=i[12],t.y=i[13],t.z=i[14],qn.copy(this);const c=1/r,u=1/a,f=1/o;return qn.elements[0]*=c,qn.elements[1]*=c,qn.elements[2]*=c,qn.elements[4]*=u,qn.elements[5]*=u,qn.elements[6]*=u,qn.elements[8]*=f,qn.elements[9]*=f,qn.elements[10]*=f,e.setFromRotationMatrix(qn),n.x=r,n.y=a,n.z=o,this}makePerspective(t,e,n,i,r,a,o=_i){const l=this.elements,c=2*r/(e-t),u=2*r/(n-i),f=(e+t)/(e-t),h=(n+i)/(n-i);let d,m;if(o===_i)d=-(a+r)/(a-r),m=-2*a*r/(a-r);else if(o===Ba)d=-a/(a-r),m=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=f,l[12]=0,l[1]=0,l[5]=u,l[9]=h,l[13]=0,l[2]=0,l[6]=0,l[10]=d,l[14]=m,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,i,r,a,o=_i){const l=this.elements,c=1/(e-t),u=1/(n-i),f=1/(a-r),h=(e+t)*c,d=(n+i)*u;let m,v;if(o===_i)m=(a+r)*f,v=-2*f;else if(o===Ba)m=r*f,v=-1*f;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-h,l[1]=0,l[5]=2*u,l[9]=0,l[13]=-d,l[2]=0,l[6]=0,l[10]=v,l[14]=-m,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){const e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}}const As=new D,qn=new se,b0=new D(0,0,0),x0=new D(1,1,1),Pi=new D,Wr=new D,Cn=new D,Cc=new se,Rc=new Pe;class sn{constructor(t=0,e=0,n=0,i=sn.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){const i=t.elements,r=i[0],a=i[4],o=i[8],l=i[1],c=i[5],u=i[9],f=i[2],h=i[6],d=i[10];switch(e){case"XYZ":this._y=Math.asin(he(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-u,d),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(h,c),this._z=0);break;case"YXZ":this._x=Math.asin(-he(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-f,r),this._z=0);break;case"ZXY":this._x=Math.asin(he(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(-f,d),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-he(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(h,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(he(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-u,c),this._y=Math.atan2(-f,r)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-he(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(h,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-u,d),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Cc.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Cc,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Rc.setFromEuler(this),this.setFromQuaternion(Rc,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}sn.DEFAULT_ORDER="XYZ";class Td{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let y0=0;const Pc=new D,Es=new Pe,fi=new se,Xr=new D,fr=new D,_0=new D,M0=new Pe,Lc=new D(1,0,0),kc=new D(0,1,0),Dc=new D(0,0,1),Ic={type:"added"},S0={type:"removed"},Cs={type:"childadded",child:null},uo={type:"childremoved",child:null};class Ve extends rr{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:y0++}),this.uuid=ms(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Ve.DEFAULT_UP.clone();const t=new D,e=new sn,n=new Pe,i=new D(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new se},normalMatrix:{value:new ae}}),this.matrix=new se,this.matrixWorld=new se,this.matrixAutoUpdate=Ve.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Ve.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Td,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Es.setFromAxisAngle(t,e),this.quaternion.multiply(Es),this}rotateOnWorldAxis(t,e){return Es.setFromAxisAngle(t,e),this.quaternion.premultiply(Es),this}rotateX(t){return this.rotateOnAxis(Lc,t)}rotateY(t){return this.rotateOnAxis(kc,t)}rotateZ(t){return this.rotateOnAxis(Dc,t)}translateOnAxis(t,e){return Pc.copy(t).applyQuaternion(this.quaternion),this.position.add(Pc.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Lc,t)}translateY(t){return this.translateOnAxis(kc,t)}translateZ(t){return this.translateOnAxis(Dc,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(fi.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Xr.copy(t):Xr.set(t,e,n);const i=this.parent;this.updateWorldMatrix(!0,!1),fr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?fi.lookAt(fr,Xr,this.up):fi.lookAt(Xr,fr,this.up),this.quaternion.setFromRotationMatrix(fi),i&&(fi.extractRotation(i.matrixWorld),Es.setFromRotationMatrix(fi),this.quaternion.premultiply(Es.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Ic),Cs.child=t,this.dispatchEvent(Cs),Cs.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(S0),uo.child=t,this.dispatchEvent(uo),uo.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),fi.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),fi.multiply(t.parent.matrixWorld)),t.applyMatrix4(fi),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Ic),Cs.child=t,this.dispatchEvent(Cs),Cs.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){const a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);const i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(fr,t,_0),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(fr,M0,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){const n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.visibility=this._visibility,i.active=this._active,i.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.geometryCount=this._geometryCount,i.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere={center:i.boundingSphere.center.toArray(),radius:i.boundingSphere.radius}),this.boundingBox!==null&&(i.boundingBox={min:i.boundingBox.min.toArray(),max:i.boundingBox.max.toArray()}));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(t.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,u=l.length;c<u;c++){const f=l[c];r(t.shapes,f)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));i.material=o}else i.material=r(t.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];i.animations.push(r(t.animations,l))}}if(e){const o=a(t.geometries),l=a(t.materials),c=a(t.textures),u=a(t.images),f=a(t.shapes),h=a(t.skeletons),d=a(t.animations),m=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),u.length>0&&(n.images=u),f.length>0&&(n.shapes=f),h.length>0&&(n.skeletons=h),d.length>0&&(n.animations=d),m.length>0&&(n.nodes=m)}return n.object=i,n;function a(o){const l=[];for(const c in o){const u=o[c];delete u.metadata,l.push(u)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){const i=t.children[n];this.add(i.clone())}return this}}Ve.DEFAULT_UP=new D(0,1,0);Ve.DEFAULT_MATRIX_AUTO_UPDATE=!0;Ve.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const $n=new D,pi=new D,fo=new D,mi=new D,Rs=new D,Ps=new D,Uc=new D,po=new D,mo=new D,go=new D,vo=new He,bo=new He,xo=new He;class ti{constructor(t=new D,e=new D,n=new D){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,i){i.subVectors(n,e),$n.subVectors(t,e),i.cross($n);const r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(t,e,n,i,r){$n.subVectors(i,e),pi.subVectors(n,e),fo.subVectors(t,e);const a=$n.dot($n),o=$n.dot(pi),l=$n.dot(fo),c=pi.dot(pi),u=pi.dot(fo),f=a*c-o*o;if(f===0)return r.set(0,0,0),null;const h=1/f,d=(c*l-o*u)*h,m=(a*u-o*l)*h;return r.set(1-d-m,m,d)}static containsPoint(t,e,n,i){return this.getBarycoord(t,e,n,i,mi)===null?!1:mi.x>=0&&mi.y>=0&&mi.x+mi.y<=1}static getInterpolation(t,e,n,i,r,a,o,l){return this.getBarycoord(t,e,n,i,mi)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,mi.x),l.addScaledVector(a,mi.y),l.addScaledVector(o,mi.z),l)}static getInterpolatedAttribute(t,e,n,i,r,a){return vo.setScalar(0),bo.setScalar(0),xo.setScalar(0),vo.fromBufferAttribute(t,e),bo.fromBufferAttribute(t,n),xo.fromBufferAttribute(t,i),a.setScalar(0),a.addScaledVector(vo,r.x),a.addScaledVector(bo,r.y),a.addScaledVector(xo,r.z),a}static isFrontFacing(t,e,n,i){return $n.subVectors(n,e),pi.subVectors(t,e),$n.cross(pi).dot(i)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,i){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,n,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return $n.subVectors(this.c,this.b),pi.subVectors(this.a,this.b),$n.cross(pi).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return ti.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return ti.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,i,r){return ti.getInterpolation(t,this.a,this.b,this.c,e,n,i,r)}containsPoint(t){return ti.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return ti.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const n=this.a,i=this.b,r=this.c;let a,o;Rs.subVectors(i,n),Ps.subVectors(r,n),po.subVectors(t,n);const l=Rs.dot(po),c=Ps.dot(po);if(l<=0&&c<=0)return e.copy(n);mo.subVectors(t,i);const u=Rs.dot(mo),f=Ps.dot(mo);if(u>=0&&f<=u)return e.copy(i);const h=l*f-u*c;if(h<=0&&l>=0&&u<=0)return a=l/(l-u),e.copy(n).addScaledVector(Rs,a);go.subVectors(t,r);const d=Rs.dot(go),m=Ps.dot(go);if(m>=0&&d<=m)return e.copy(r);const v=d*c-l*m;if(v<=0&&c>=0&&m<=0)return o=c/(c-m),e.copy(n).addScaledVector(Ps,o);const p=u*m-d*f;if(p<=0&&f-u>=0&&d-m>=0)return Uc.subVectors(r,i),o=(f-u)/(f-u+(d-m)),e.copy(i).addScaledVector(Uc,o);const g=1/(p+v+h);return a=v*g,o=h*g,e.copy(n).addScaledVector(Rs,a).addScaledVector(Ps,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const Ad={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Li={h:0,s:0,l:0},qr={h:0,s:0,l:0};function yo(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}class Tt{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){const i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=On){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,pe.toWorkingColorSpace(this,e),this}setRGB(t,e,n,i=pe.workingColorSpace){return this.r=t,this.g=e,this.b=n,pe.toWorkingColorSpace(this,i),this}setHSL(t,e,n,i=pe.workingColorSpace){if(t=Ql(t,1),e=he(e,0,1),n=he(n,0,1),e===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=yo(a,r,t+1/3),this.g=yo(a,r,t),this.b=yo(a,r,t-1/3)}return pe.toWorkingColorSpace(this,i),this}setStyle(t,e=On){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const a=i[1],o=i[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=i[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=On){const n=Ad[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=wi(t.r),this.g=wi(t.g),this.b=wi(t.b),this}copyLinearToSRGB(t){return this.r=Zs(t.r),this.g=Zs(t.g),this.b=Zs(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=On){return pe.fromWorkingColorSpace(hn.copy(this),t),Math.round(he(hn.r*255,0,255))*65536+Math.round(he(hn.g*255,0,255))*256+Math.round(he(hn.b*255,0,255))}getHexString(t=On){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=pe.workingColorSpace){pe.fromWorkingColorSpace(hn.copy(this),e);const n=hn.r,i=hn.g,r=hn.b,a=Math.max(n,i,r),o=Math.min(n,i,r);let l,c;const u=(o+a)/2;if(o===a)l=0,c=0;else{const f=a-o;switch(c=u<=.5?f/(a+o):f/(2-a-o),a){case n:l=(i-r)/f+(i<r?6:0);break;case i:l=(r-n)/f+2;break;case r:l=(n-i)/f+4;break}l/=6}return t.h=l,t.s=c,t.l=u,t}getRGB(t,e=pe.workingColorSpace){return pe.fromWorkingColorSpace(hn.copy(this),e),t.r=hn.r,t.g=hn.g,t.b=hn.b,t}getStyle(t=On){pe.fromWorkingColorSpace(hn.copy(this),t);const e=hn.r,n=hn.g,i=hn.b;return t!==On?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(Li),this.setHSL(Li.h+t,Li.s+e,Li.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Li),t.getHSL(qr);const n=Mr(Li.h,qr.h,e),i=Mr(Li.s,qr.s,e),r=Mr(Li.l,qr.l,e);return this.setHSL(n,i,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,n=this.g,i=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*i,this.g=r[1]*e+r[4]*n+r[7]*i,this.b=r[2]*e+r[5]*n+r[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const hn=new Tt;Tt.NAMES=Ad;let w0=0;class or extends rr{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:w0++}),this.uuid=ms(),this.name="",this.type="Material",this.blending=$s,this.side=Gi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Ko,this.blendDst=jo,this.blendEquation=as,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Tt(0,0,0),this.blendAlpha=0,this.depthFunc=Ks,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=yc,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=_s,this.stencilZFail=_s,this.stencilZPass=_s,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const i=this[e];if(i===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==$s&&(n.blending=this.blending),this.side!==Gi&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Ko&&(n.blendSrc=this.blendSrc),this.blendDst!==jo&&(n.blendDst=this.blendDst),this.blendEquation!==as&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Ks&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==yc&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==_s&&(n.stencilFail=this.stencilFail),this.stencilZFail!==_s&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==_s&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){const a=[];for(const o in r){const l=r[o];delete l.metadata,a.push(l)}return a}if(e){const r=i(t.textures),a=i(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let n=null;if(e!==null){const i=e.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class Vn extends or{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Tt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new sn,this.combine=id,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const We=new D,$r=new Rt;let T0=0;class Ue{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:T0++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=_c,this.updateRanges=[],this.gpuType=li,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)$r.fromBufferAttribute(this,e),$r.applyMatrix3(t),this.setXY(e,$r.x,$r.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)We.fromBufferAttribute(this,e),We.applyMatrix3(t),this.setXYZ(e,We.x,We.y,We.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)We.fromBufferAttribute(this,e),We.applyMatrix4(t),this.setXYZ(e,We.x,We.y,We.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)We.fromBufferAttribute(this,e),We.applyNormalMatrix(t),this.setXYZ(e,We.x,We.y,We.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)We.fromBufferAttribute(this,e),We.transformDirection(t),this.setXYZ(e,We.x,We.y,We.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=Hs(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=gn(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Hs(e,this.array)),e}setX(t,e){return this.normalized&&(e=gn(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Hs(e,this.array)),e}setY(t,e){return this.normalized&&(e=gn(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Hs(e,this.array)),e}setZ(t,e){return this.normalized&&(e=gn(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Hs(e,this.array)),e}setW(t,e){return this.normalized&&(e=gn(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=gn(e,this.array),n=gn(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=gn(e,this.array),n=gn(n,this.array),i=gn(i,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t*=this.itemSize,this.normalized&&(e=gn(e,this.array),n=gn(n,this.array),i=gn(i,this.array),r=gn(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==_c&&(t.usage=this.usage),t}}class Ed extends Ue{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class Cd extends Ue{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class ee extends Ue{constructor(t,e,n){super(new Float32Array(t),e,n)}}let A0=0;const Un=new se,_o=new Ve,Ls=new D,Rn=new gs,pr=new gs,tn=new D;class be extends rr{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:A0++}),this.uuid=ms(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Md(t)?Cd:Ed)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new ae().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}const i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return Un.makeRotationFromQuaternion(t),this.applyMatrix4(Un),this}rotateX(t){return Un.makeRotationX(t),this.applyMatrix4(Un),this}rotateY(t){return Un.makeRotationY(t),this.applyMatrix4(Un),this}rotateZ(t){return Un.makeRotationZ(t),this.applyMatrix4(Un),this}translate(t,e,n){return Un.makeTranslation(t,e,n),this.applyMatrix4(Un),this}scale(t,e,n){return Un.makeScale(t,e,n),this.applyMatrix4(Un),this}lookAt(t){return _o.lookAt(t),_o.updateMatrix(),this.applyMatrix4(_o.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ls).negate(),this.translate(Ls.x,Ls.y,Ls.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const n=[];for(let i=0,r=t.length;i<r;i++){const a=t[i];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new ee(n,3))}else{const n=Math.min(t.length,e.count);for(let i=0;i<n;i++){const r=t[i];e.setXYZ(i,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new gs);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new D(-1/0,-1/0,-1/0),new D(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){const r=e[n];Rn.setFromBufferAttribute(r),this.morphTargetsRelative?(tn.addVectors(this.boundingBox.min,Rn.min),this.boundingBox.expandByPoint(tn),tn.addVectors(this.boundingBox.max,Rn.max),this.boundingBox.expandByPoint(tn)):(this.boundingBox.expandByPoint(Rn.min),this.boundingBox.expandByPoint(Rn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ar);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new D,1/0);return}if(t){const n=this.boundingSphere.center;if(Rn.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){const o=e[r];pr.setFromBufferAttribute(o),this.morphTargetsRelative?(tn.addVectors(Rn.min,pr.min),Rn.expandByPoint(tn),tn.addVectors(Rn.max,pr.max),Rn.expandByPoint(tn)):(Rn.expandByPoint(pr.min),Rn.expandByPoint(pr.max))}Rn.getCenter(n);let i=0;for(let r=0,a=t.count;r<a;r++)tn.fromBufferAttribute(t,r),i=Math.max(i,n.distanceToSquared(tn));if(e)for(let r=0,a=e.length;r<a;r++){const o=e[r],l=this.morphTargetsRelative;for(let c=0,u=o.count;c<u;c++)tn.fromBufferAttribute(o,c),l&&(Ls.fromBufferAttribute(t,c),tn.add(Ls)),i=Math.max(i,n.distanceToSquared(tn))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=e.position,i=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Ue(new Float32Array(4*n.count),4));const a=this.getAttribute("tangent"),o=[],l=[];for(let T=0;T<n.count;T++)o[T]=new D,l[T]=new D;const c=new D,u=new D,f=new D,h=new Rt,d=new Rt,m=new Rt,v=new D,p=new D;function g(T,_,M){c.fromBufferAttribute(n,T),u.fromBufferAttribute(n,_),f.fromBufferAttribute(n,M),h.fromBufferAttribute(r,T),d.fromBufferAttribute(r,_),m.fromBufferAttribute(r,M),u.sub(c),f.sub(c),d.sub(h),m.sub(h);const A=1/(d.x*m.y-m.x*d.y);isFinite(A)&&(v.copy(u).multiplyScalar(m.y).addScaledVector(f,-d.y).multiplyScalar(A),p.copy(f).multiplyScalar(d.x).addScaledVector(u,-m.x).multiplyScalar(A),o[T].add(v),o[_].add(v),o[M].add(v),l[T].add(p),l[_].add(p),l[M].add(p))}let b=this.groups;b.length===0&&(b=[{start:0,count:t.count}]);for(let T=0,_=b.length;T<_;++T){const M=b[T],A=M.start,z=M.count;for(let F=A,V=A+z;F<V;F+=3)g(t.getX(F+0),t.getX(F+1),t.getX(F+2))}const x=new D,y=new D,C=new D,S=new D;function w(T){C.fromBufferAttribute(i,T),S.copy(C);const _=o[T];x.copy(_),x.sub(C.multiplyScalar(C.dot(_))).normalize(),y.crossVectors(S,_);const A=y.dot(l[T])<0?-1:1;a.setXYZW(T,x.x,x.y,x.z,A)}for(let T=0,_=b.length;T<_;++T){const M=b[T],A=M.start,z=M.count;for(let F=A,V=A+z;F<V;F+=3)w(t.getX(F+0)),w(t.getX(F+1)),w(t.getX(F+2))}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Ue(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let h=0,d=n.count;h<d;h++)n.setXYZ(h,0,0,0);const i=new D,r=new D,a=new D,o=new D,l=new D,c=new D,u=new D,f=new D;if(t)for(let h=0,d=t.count;h<d;h+=3){const m=t.getX(h+0),v=t.getX(h+1),p=t.getX(h+2);i.fromBufferAttribute(e,m),r.fromBufferAttribute(e,v),a.fromBufferAttribute(e,p),u.subVectors(a,r),f.subVectors(i,r),u.cross(f),o.fromBufferAttribute(n,m),l.fromBufferAttribute(n,v),c.fromBufferAttribute(n,p),o.add(u),l.add(u),c.add(u),n.setXYZ(m,o.x,o.y,o.z),n.setXYZ(v,l.x,l.y,l.z),n.setXYZ(p,c.x,c.y,c.z)}else for(let h=0,d=e.count;h<d;h+=3)i.fromBufferAttribute(e,h+0),r.fromBufferAttribute(e,h+1),a.fromBufferAttribute(e,h+2),u.subVectors(a,r),f.subVectors(i,r),u.cross(f),n.setXYZ(h+0,u.x,u.y,u.z),n.setXYZ(h+1,u.x,u.y,u.z),n.setXYZ(h+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)tn.fromBufferAttribute(t,e),tn.normalize(),t.setXYZ(e,tn.x,tn.y,tn.z)}toNonIndexed(){function t(o,l){const c=o.array,u=o.itemSize,f=o.normalized,h=new c.constructor(l.length*u);let d=0,m=0;for(let v=0,p=l.length;v<p;v++){o.isInterleavedBufferAttribute?d=l[v]*o.data.stride+o.offset:d=l[v]*u;for(let g=0;g<u;g++)h[m++]=c[d++]}return new Ue(h,u,f)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new be,n=this.index.array,i=this.attributes;for(const o in i){const l=i[o],c=t(l,n);e.setAttribute(o,c)}const r=this.morphAttributes;for(const o in r){const l=[],c=r[o];for(let u=0,f=c.length;u<f;u++){const h=c[u],d=t(h,n);l.push(d)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,l=a.length;o<l;o++){const c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){const t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const n=this.attributes;for(const l in n){const c=n[l];t.data.attributes[l]=c.toJSON(t.data)}const i={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],u=[];for(let f=0,h=c.length;f<h;f++){const d=c[f];u.push(d.toJSON(t.data))}u.length>0&&(i[l]=u,r=!0)}r&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(t.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const n=t.index;n!==null&&this.setIndex(n.clone(e));const i=t.attributes;for(const c in i){const u=i[c];this.setAttribute(c,u.clone(e))}const r=t.morphAttributes;for(const c in r){const u=[],f=r[c];for(let h=0,d=f.length;h<d;h++)u.push(f[h].clone(e));this.morphAttributes[c]=u}this.morphTargetsRelative=t.morphTargetsRelative;const a=t.groups;for(let c=0,u=a.length;c<u;c++){const f=a[c];this.addGroup(f.start,f.count,f.materialIndex)}const o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Fc=new se,Yi=new wd,Yr=new ar,Nc=new D,Zr=new D,Kr=new D,jr=new D,Mo=new D,Jr=new D,zc=new D,Qr=new D;class Kt extends Ve{constructor(t=new be,e=new Vn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){const o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){const n=this.geometry,i=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;e.fromBufferAttribute(i,t);const o=this.morphTargetInfluences;if(r&&o){Jr.set(0,0,0);for(let l=0,c=r.length;l<c;l++){const u=o[l],f=r[l];u!==0&&(Mo.fromBufferAttribute(f,t),a?Jr.addScaledVector(Mo,u):Jr.addScaledVector(Mo.sub(e),u))}e.add(Jr)}return e}raycast(t,e){const n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Yr.copy(n.boundingSphere),Yr.applyMatrix4(r),Yi.copy(t.ray).recast(t.near),!(Yr.containsPoint(Yi.origin)===!1&&(Yi.intersectSphere(Yr,Nc)===null||Yi.origin.distanceToSquared(Nc)>(t.far-t.near)**2))&&(Fc.copy(r).invert(),Yi.copy(t.ray).applyMatrix4(Fc),!(n.boundingBox!==null&&Yi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Yi)))}_computeIntersections(t,e,n){let i;const r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,u=r.attributes.uv1,f=r.attributes.normal,h=r.groups,d=r.drawRange;if(o!==null)if(Array.isArray(a))for(let m=0,v=h.length;m<v;m++){const p=h[m],g=a[p.materialIndex],b=Math.max(p.start,d.start),x=Math.min(o.count,Math.min(p.start+p.count,d.start+d.count));for(let y=b,C=x;y<C;y+=3){const S=o.getX(y),w=o.getX(y+1),T=o.getX(y+2);i=ta(this,g,t,n,c,u,f,S,w,T),i&&(i.faceIndex=Math.floor(y/3),i.face.materialIndex=p.materialIndex,e.push(i))}}else{const m=Math.max(0,d.start),v=Math.min(o.count,d.start+d.count);for(let p=m,g=v;p<g;p+=3){const b=o.getX(p),x=o.getX(p+1),y=o.getX(p+2);i=ta(this,a,t,n,c,u,f,b,x,y),i&&(i.faceIndex=Math.floor(p/3),e.push(i))}}else if(l!==void 0)if(Array.isArray(a))for(let m=0,v=h.length;m<v;m++){const p=h[m],g=a[p.materialIndex],b=Math.max(p.start,d.start),x=Math.min(l.count,Math.min(p.start+p.count,d.start+d.count));for(let y=b,C=x;y<C;y+=3){const S=y,w=y+1,T=y+2;i=ta(this,g,t,n,c,u,f,S,w,T),i&&(i.faceIndex=Math.floor(y/3),i.face.materialIndex=p.materialIndex,e.push(i))}}else{const m=Math.max(0,d.start),v=Math.min(l.count,d.start+d.count);for(let p=m,g=v;p<g;p+=3){const b=p,x=p+1,y=p+2;i=ta(this,a,t,n,c,u,f,b,x,y),i&&(i.faceIndex=Math.floor(p/3),e.push(i))}}}}function E0(s,t,e,n,i,r,a,o){let l;if(t.side===bn?l=n.intersectTriangle(a,r,i,!0,o):l=n.intersectTriangle(i,r,a,t.side===Gi,o),l===null)return null;Qr.copy(o),Qr.applyMatrix4(s.matrixWorld);const c=e.ray.origin.distanceTo(Qr);return c<e.near||c>e.far?null:{distance:c,point:Qr.clone(),object:s}}function ta(s,t,e,n,i,r,a,o,l,c){s.getVertexPosition(o,Zr),s.getVertexPosition(l,Kr),s.getVertexPosition(c,jr);const u=E0(s,t,e,n,Zr,Kr,jr,zc);if(u){const f=new D;ti.getBarycoord(zc,Zr,Kr,jr,f),i&&(u.uv=ti.getInterpolatedAttribute(i,o,l,c,f,new Rt)),r&&(u.uv1=ti.getInterpolatedAttribute(r,o,l,c,f,new Rt)),a&&(u.normal=ti.getInterpolatedAttribute(a,o,l,c,f,new D),u.normal.dot(n.direction)>0&&u.normal.multiplyScalar(-1));const h={a:o,b:l,c,normal:new D,materialIndex:0};ti.getNormal(Zr,Kr,jr,h.normal),u.face=h,u.barycoord=f}return u}class Ae extends be{constructor(t=1,e=1,n=1,i=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:i,heightSegments:r,depthSegments:a};const o=this;i=Math.floor(i),r=Math.floor(r),a=Math.floor(a);const l=[],c=[],u=[],f=[];let h=0,d=0;m("z","y","x",-1,-1,n,e,t,a,r,0),m("z","y","x",1,-1,n,e,-t,a,r,1),m("x","z","y",1,1,t,n,e,i,a,2),m("x","z","y",1,-1,t,n,-e,i,a,3),m("x","y","z",1,-1,t,e,n,i,r,4),m("x","y","z",-1,-1,t,e,-n,i,r,5),this.setIndex(l),this.setAttribute("position",new ee(c,3)),this.setAttribute("normal",new ee(u,3)),this.setAttribute("uv",new ee(f,2));function m(v,p,g,b,x,y,C,S,w,T,_){const M=y/w,A=C/T,z=y/2,F=C/2,V=S/2,B=w+1,N=T+1;let H=0,O=0;const $=new D;for(let q=0;q<N;q++){const et=q*A-F;for(let pt=0;pt<B;pt++){const xt=pt*M-z;$[v]=xt*b,$[p]=et*x,$[g]=V,c.push($.x,$.y,$.z),$[v]=0,$[p]=0,$[g]=S>0?1:-1,u.push($.x,$.y,$.z),f.push(pt/w),f.push(1-q/T),H+=1}}for(let q=0;q<T;q++)for(let et=0;et<w;et++){const pt=h+et+B*q,xt=h+et+B*(q+1),U=h+(et+1)+B*(q+1),X=h+(et+1)+B*q;l.push(pt,xt,X),l.push(xt,U,X),O+=6}o.addGroup(d,O,_),d+=O,h+=H}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ae(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function ir(s){const t={};for(const e in s){t[e]={};for(const n in s[e]){const i=s[e][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone():Array.isArray(i)?t[e][n]=i.slice():t[e][n]=i}}return t}function vn(s){const t={};for(let e=0;e<s.length;e++){const n=ir(s[e]);for(const i in n)t[i]=n[i]}return t}function C0(s){const t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function Rd(s){const t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:pe.workingColorSpace}const Rr={clone:ir,merge:vn};var R0=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,P0=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Ze extends or{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=R0,this.fragmentShader=P0,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=ir(t.uniforms),this.uniformsGroups=C0(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const i in this.uniforms){const a=this.uniforms[i].value;a&&a.isTexture?e.uniforms[i]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[i]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[i]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[i]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[i]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[i]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[i]={type:"m4",value:a.toArray()}:e.uniforms[i]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const n={};for(const i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}}class Pd extends Ve{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new se,this.projectionMatrix=new se,this.projectionMatrixInverse=new se,this.coordinateSystem=_i}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const ki=new D,Bc=new Rt,Oc=new Rt;class Pn extends Pd{constructor(t=50,e=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=nr*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(_r*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return nr*2*Math.atan(Math.tan(_r*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){ki.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(ki.x,ki.y).multiplyScalar(-t/ki.z),ki.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(ki.x,ki.y).multiplyScalar(-t/ki.z)}getViewSize(t,e){return this.getViewBounds(t,Bc,Oc),e.subVectors(Oc,Bc)}setViewOffset(t,e,n,i,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(_r*.5*this.fov)/this.zoom,n=2*e,i=this.aspect*n,r=-.5*i;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*i/l,e-=a.offsetY*n/c,i*=a.width/l,n*=a.height/c}const o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+i,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const ks=-90,Ds=1;class L0 extends Ve{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const i=new Pn(ks,Ds,t,e);i.layers=this.layers,this.add(i);const r=new Pn(ks,Ds,t,e);r.layers=this.layers,this.add(r);const a=new Pn(ks,Ds,t,e);a.layers=this.layers,this.add(a);const o=new Pn(ks,Ds,t,e);o.layers=this.layers,this.add(o);const l=new Pn(ks,Ds,t,e);l.layers=this.layers,this.add(l);const c=new Pn(ks,Ds,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[n,i,r,a,o,l]=e;for(const c of e)this.remove(c);if(t===_i)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Ba)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,a,o,l,c,u]=this.children,f=t.getRenderTarget(),h=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),m=t.xr.enabled;t.xr.enabled=!1;const v=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,i),t.render(e,r),t.setRenderTarget(n,1,i),t.render(e,a),t.setRenderTarget(n,2,i),t.render(e,o),t.setRenderTarget(n,3,i),t.render(e,l),t.setRenderTarget(n,4,i),t.render(e,c),n.texture.generateMipmaps=v,t.setRenderTarget(n,5,i),t.render(e,u),t.setRenderTarget(f,h,d),t.xr.enabled=m,n.texture.needsPMREMUpdate=!0}}class Ld extends xn{constructor(t,e,n,i,r,a,o,l,c,u){t=t!==void 0?t:[],e=e!==void 0?e:js,super(t,e,n,i,r,a,o,l,c,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class k0 extends Hn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const n={width:t,height:t,depth:1},i=[n,n,n,n,n,n];this.texture=new Ld(i,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:oi}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},i=new Ae(5,5,5),r=new Ze({name:"CubemapFromEquirect",uniforms:ir(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:bn,blending:Si});r.uniforms.tEquirect.value=e;const a=new Kt(i,r),o=e.minFilter;return e.minFilter===ds&&(e.minFilter=oi),new L0(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e,n,i){const r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,i);t.setRenderTarget(r)}}class ve extends Ve{constructor(){super(),this.isGroup=!0,this.type="Group"}}const D0={type:"move"};class So{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ve,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ve,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new D,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new D),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ve,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new D,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new D),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let i=null,r=null,a=null;const o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(const v of t.hand.values()){const p=e.getJointPose(v,n),g=this._getHandJoint(c,v);p!==null&&(g.matrix.fromArray(p.transform.matrix),g.matrix.decompose(g.position,g.rotation,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=p.radius),g.visible=p!==null}const u=c.joints["index-finger-tip"],f=c.joints["thumb-tip"],h=u.position.distanceTo(f.position),d=.02,m=.005;c.inputState.pinching&&h>d+m?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&h<=d-m&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(i=e.getPose(t.targetRaySpace,n),i===null&&r!==null&&(i=r),i!==null&&(o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,i.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(i.linearVelocity)):o.hasLinearVelocity=!1,i.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(i.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(D0)))}return o!==null&&(o.visible=i!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const n=new ve;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}class ec{constructor(t,e=1,n=1e3){this.isFog=!0,this.name="",this.color=new Tt(t),this.near=e,this.far=n}clone(){return new ec(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}}class I0 extends Ve{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new sn,this.environmentIntensity=1,this.environmentRotation=new sn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}}class U0 extends xn{constructor(t=null,e=1,n=1,i,r,a,o,l,c=kn,u=kn,f,h){super(null,a,o,l,c,u,i,r,f,h),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Ha extends Ue{constructor(t,e,n,i=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const Is=new se,Hc=new se,ea=[],Vc=new gs,F0=new se,mr=new Kt,gr=new ar;class nc extends Kt{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Ha(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,F0)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new gs),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Is),Vc.copy(t.boundingBox).applyMatrix4(Is),this.boundingBox.union(Vc)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new ar),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Is),gr.copy(t.boundingSphere).applyMatrix4(Is),this.boundingSphere.union(gr)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){const n=e.morphTargetInfluences,i=this.morphTexture.source.data.data,r=n.length+1,a=t*r+1;for(let o=0;o<n.length;o++)n[o]=i[a+o]}raycast(t,e){const n=this.matrixWorld,i=this.count;if(mr.geometry=this.geometry,mr.material=this.material,mr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),gr.copy(this.boundingSphere),gr.applyMatrix4(n),t.ray.intersectsSphere(gr)!==!1))for(let r=0;r<i;r++){this.getMatrixAt(r,Is),Hc.multiplyMatrices(n,Is),mr.matrixWorld=Hc,mr.raycast(t,ea);for(let a=0,o=ea.length;a<o;a++){const l=ea[a];l.instanceId=r,l.object=this,e.push(l)}ea.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new Ha(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){const n=e.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new U0(new Float32Array(i*this.count),i,this.count,Zl,li));const r=this.morphTexture.source.data.data;let a=0;for(let c=0;c<n.length;c++)a+=n[c];const o=this.geometry.morphTargetsRelative?1:1-a,l=i*t;r[l]=o,r.set(n,l+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}}const wo=new D,N0=new D,z0=new ae;class ss{constructor(t=new D(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){const i=wo.subVectors(n,e).cross(N0.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const n=t.delta(wo),i=this.normal.dot(n);if(i===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const r=-(t.start.dot(this.normal)+this.constant)/i;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){const e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const n=e||z0.getNormalMatrix(t),i=this.coplanarPoint(wo).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const Zi=new ar,na=new D;class ic{constructor(t=new ss,e=new ss,n=new ss,i=new ss,r=new ss,a=new ss){this.planes=[t,e,n,i,r,a]}set(t,e,n,i,r,a){const o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(i),o[4].copy(r),o[5].copy(a),this}copy(t){const e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=_i){const n=this.planes,i=t.elements,r=i[0],a=i[1],o=i[2],l=i[3],c=i[4],u=i[5],f=i[6],h=i[7],d=i[8],m=i[9],v=i[10],p=i[11],g=i[12],b=i[13],x=i[14],y=i[15];if(n[0].setComponents(l-r,h-c,p-d,y-g).normalize(),n[1].setComponents(l+r,h+c,p+d,y+g).normalize(),n[2].setComponents(l+a,h+u,p+m,y+b).normalize(),n[3].setComponents(l-a,h-u,p-m,y-b).normalize(),n[4].setComponents(l-o,h-f,p-v,y-x).normalize(),e===_i)n[5].setComponents(l+o,h+f,p+v,y+x).normalize();else if(e===Ba)n[5].setComponents(o,f,v,x).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Zi.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Zi.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Zi)}intersectsSprite(t){return Zi.center.set(0,0,0),Zi.radius=.7071067811865476,Zi.applyMatrix4(t.matrixWorld),this.intersectsSphere(Zi)}intersectsSphere(t){const e=this.planes,n=t.center,i=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(t){const e=this.planes;for(let n=0;n<6;n++){const i=e[n];if(na.x=i.normal.x>0?t.max.x:t.min.x,na.y=i.normal.y>0?t.max.y:t.min.y,na.z=i.normal.z>0?t.max.z:t.min.z,i.distanceToPoint(na)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class B0 extends or{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Tt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}const Gc=new se,Ul=new wd,ia=new ar,sa=new D;class kd extends Ve{constructor(t=new be,e=new B0){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){const n=this.geometry,i=this.matrixWorld,r=t.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ia.copy(n.boundingSphere),ia.applyMatrix4(i),ia.radius+=r,t.ray.intersectsSphere(ia)===!1)return;Gc.copy(i).invert(),Ul.copy(t.ray).applyMatrix4(Gc);const o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=n.index,f=n.attributes.position;if(c!==null){const h=Math.max(0,a.start),d=Math.min(c.count,a.start+a.count);for(let m=h,v=d;m<v;m++){const p=c.getX(m);sa.fromBufferAttribute(f,p),Wc(sa,p,l,i,t,e,this)}}else{const h=Math.max(0,a.start),d=Math.min(f.count,a.start+a.count);for(let m=h,v=d;m<v;m++)sa.fromBufferAttribute(f,m),Wc(sa,m,l,i,t,e,this)}}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){const o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}}function Wc(s,t,e,n,i,r,a){const o=Ul.distanceSqToPoint(s);if(o<e){const l=new D;Ul.closestPointToPoint(s,l),l.applyMatrix4(n);const c=i.ray.origin.distanceTo(l);if(c<i.near||c>i.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}class Dd extends xn{constructor(t,e,n,i,r,a,o,l,c,u=Ys){if(u!==Ys&&u!==tr)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&u===Ys&&(n=us),n===void 0&&u===tr&&(n=Qs),super(null,i,r,a,o,l,u,n,c),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=o!==void 0?o:kn,this.minFilter=l!==void 0?l:kn,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new tc(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}class hi{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){console.warn("THREE.Curve: .getPoint() not implemented.")}getPointAt(t,e){const n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let n,i=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)n=this.getPoint(a/t),r+=n.distanceTo(i),e.push(r),i=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){const n=this.getLengths();let i=0;const r=n.length;let a;e?a=e:a=t*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(i=Math.floor(o+(l-o)/2),c=n[i]-a,c<0)o=i+1;else if(c>0)l=i-1;else{l=i;break}if(i=l,n[i]===a)return i/(r-1);const u=n[i],h=n[i+1]-u,d=(a-u)/h;return(i+d)/(r-1)}getTangent(t,e){let i=t-1e-4,r=t+1e-4;i<0&&(i=0),r>1&&(r=1);const a=this.getPoint(i),o=this.getPoint(r),l=e||(a.isVector2?new Rt:new D);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){const n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){const n=new D,i=[],r=[],a=[],o=new D,l=new se;for(let d=0;d<=t;d++){const m=d/t;i[d]=this.getTangentAt(m,new D)}r[0]=new D,a[0]=new D;let c=Number.MAX_VALUE;const u=Math.abs(i[0].x),f=Math.abs(i[0].y),h=Math.abs(i[0].z);u<=c&&(c=u,n.set(1,0,0)),f<=c&&(c=f,n.set(0,1,0)),h<=c&&n.set(0,0,1),o.crossVectors(i[0],n).normalize(),r[0].crossVectors(i[0],o),a[0].crossVectors(i[0],r[0]);for(let d=1;d<=t;d++){if(r[d]=r[d-1].clone(),a[d]=a[d-1].clone(),o.crossVectors(i[d-1],i[d]),o.length()>Number.EPSILON){o.normalize();const m=Math.acos(he(i[d-1].dot(i[d]),-1,1));r[d].applyMatrix4(l.makeRotationAxis(o,m))}a[d].crossVectors(i[d],r[d])}if(e===!0){let d=Math.acos(he(r[0].dot(r[t]),-1,1));d/=t,i[0].dot(o.crossVectors(r[0],r[t]))>0&&(d=-d);for(let m=1;m<=t;m++)r[m].applyMatrix4(l.makeRotationAxis(i[m],d*m)),a[m].crossVectors(i[m],r[m])}return{tangents:i,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){const t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}}class sc extends hi{constructor(t=0,e=0,n=1,i=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=i,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new Rt){const n=e,i=Math.PI*2;let r=this.aEndAngle-this.aStartAngle;const a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=i;for(;r>i;)r-=i;r<Number.EPSILON&&(a?r=0:r=i),this.aClockwise===!0&&!a&&(r===i?r=-i:r=r-i);const o=this.aStartAngle+t*r;let l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){const u=Math.cos(this.aRotation),f=Math.sin(this.aRotation),h=l-this.aX,d=c-this.aY;l=h*u-d*f+this.aX,c=h*f+d*u+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){const t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}}class O0 extends sc{constructor(t,e,n,i,r,a){super(t,e,n,n,i,r,a),this.isArcCurve=!0,this.type="ArcCurve"}}function rc(){let s=0,t=0,e=0,n=0;function i(r,a,o,l){s=r,t=o,e=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){i(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,u,f){let h=(a-r)/c-(o-r)/(c+u)+(o-a)/u,d=(o-a)/u-(l-a)/(u+f)+(l-o)/f;h*=u,d*=u,i(a,o,h,d)},calc:function(r){const a=r*r,o=a*r;return s+t*r+e*a+n*o}}}const ra=new D,To=new rc,Ao=new rc,Eo=new rc;class H0 extends hi{constructor(t=[],e=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=i}getPoint(t,e=new D){const n=e,i=this.points,r=i.length,a=(r-(this.closed?0:1))*t;let o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,u;this.closed||o>0?c=i[(o-1)%r]:(ra.subVectors(i[0],i[1]).add(i[0]),c=ra);const f=i[o%r],h=i[(o+1)%r];if(this.closed||o+2<r?u=i[(o+2)%r]:(ra.subVectors(i[r-1],i[r-2]).add(i[r-1]),u=ra),this.curveType==="centripetal"||this.curveType==="chordal"){const d=this.curveType==="chordal"?.5:.25;let m=Math.pow(c.distanceToSquared(f),d),v=Math.pow(f.distanceToSquared(h),d),p=Math.pow(h.distanceToSquared(u),d);v<1e-4&&(v=1),m<1e-4&&(m=v),p<1e-4&&(p=v),To.initNonuniformCatmullRom(c.x,f.x,h.x,u.x,m,v,p),Ao.initNonuniformCatmullRom(c.y,f.y,h.y,u.y,m,v,p),Eo.initNonuniformCatmullRom(c.z,f.z,h.z,u.z,m,v,p)}else this.curveType==="catmullrom"&&(To.initCatmullRom(c.x,f.x,h.x,u.x,this.tension),Ao.initCatmullRom(c.y,f.y,h.y,u.y,this.tension),Eo.initCatmullRom(c.z,f.z,h.z,u.z,this.tension));return n.set(To.calc(l),Ao.calc(l),Eo.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(i.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const i=this.points[e];t.points.push(i.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(new D().fromArray(i))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}function Xc(s,t,e,n,i){const r=(n-t)*.5,a=(i-e)*.5,o=s*s,l=s*o;return(2*e-2*n+r+a)*l+(-3*e+3*n-2*r-a)*o+r*s+e}function V0(s,t){const e=1-s;return e*e*t}function G0(s,t){return 2*(1-s)*s*t}function W0(s,t){return s*s*t}function Sr(s,t,e,n){return V0(s,t)+G0(s,e)+W0(s,n)}function X0(s,t){const e=1-s;return e*e*e*t}function q0(s,t){const e=1-s;return 3*e*e*s*t}function $0(s,t){return 3*(1-s)*s*s*t}function Y0(s,t){return s*s*s*t}function wr(s,t,e,n,i){return X0(s,t)+q0(s,e)+$0(s,n)+Y0(s,i)}class Id extends hi{constructor(t=new Rt,e=new Rt,n=new Rt,i=new Rt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new Rt){const n=e,i=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(wr(t,i.x,r.x,a.x,o.x),wr(t,i.y,r.y,a.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class Z0 extends hi{constructor(t=new D,e=new D,n=new D,i=new D){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new D){const n=e,i=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(wr(t,i.x,r.x,a.x,o.x),wr(t,i.y,r.y,a.y,o.y),wr(t,i.z,r.z,a.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class Ud extends hi{constructor(t=new Rt,e=new Rt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new Rt){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new Rt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class K0 extends hi{constructor(t=new D,e=new D){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new D){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new D){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Fd extends hi{constructor(t=new Rt,e=new Rt,n=new Rt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new Rt){const n=e,i=this.v0,r=this.v1,a=this.v2;return n.set(Sr(t,i.x,r.x,a.x),Sr(t,i.y,r.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class j0 extends hi{constructor(t=new D,e=new D,n=new D){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new D){const n=e,i=this.v0,r=this.v1,a=this.v2;return n.set(Sr(t,i.x,r.x,a.x),Sr(t,i.y,r.y,a.y),Sr(t,i.z,r.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Nd extends hi{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new Rt){const n=e,i=this.points,r=(i.length-1)*t,a=Math.floor(r),o=r-a,l=i[a===0?a:a-1],c=i[a],u=i[a>i.length-2?i.length-1:a+1],f=i[a>i.length-3?i.length-1:a+2];return n.set(Xc(o,l.x,c.x,u.x,f.x),Xc(o,l.y,c.y,u.y,f.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(i.clone())}return this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const i=this.points[e];t.points.push(i.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(new Rt().fromArray(i))}return this}}var Fl=Object.freeze({__proto__:null,ArcCurve:O0,CatmullRomCurve3:H0,CubicBezierCurve:Id,CubicBezierCurve3:Z0,EllipseCurve:sc,LineCurve:Ud,LineCurve3:K0,QuadraticBezierCurve:Fd,QuadraticBezierCurve3:j0,SplineCurve:Nd});class J0 extends hi{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){const t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){const n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Fl[n](e,t))}return this}getPoint(t,e){const n=t*this.getLength(),i=this.getCurveLengths();let r=0;for(;r<i.length;){if(i[r]>=n){const a=i[r]-n,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,e)}r++}return null}getLength(){const t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const t=[];let e=0;for(let n=0,i=this.curves.length;n<i;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){const e=[];let n;for(let i=0,r=this.curves;i<r.length;i++){const a=r[i],o=a.isEllipseCurve?t*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,l=a.getPoints(o);for(let c=0;c<l.length;c++){const u=l[c];n&&n.equals(u)||(e.push(u),n=u)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const i=t.curves[e];this.curves.push(i.clone())}return this.autoClose=t.autoClose,this}toJSON(){const t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){const i=this.curves[e];t.curves.push(i.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const i=t.curves[e];this.curves.push(new Fl[i.type]().fromJSON(i))}return this}}class qc extends J0{constructor(t){super(),this.type="Path",this.currentPoint=new Rt,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){const n=new Ud(this.currentPoint.clone(),new Rt(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,i){const r=new Fd(this.currentPoint.clone(),new Rt(t,e),new Rt(n,i));return this.curves.push(r),this.currentPoint.set(n,i),this}bezierCurveTo(t,e,n,i,r,a){const o=new Id(this.currentPoint.clone(),new Rt(t,e),new Rt(n,i),new Rt(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(t){const e=[this.currentPoint.clone()].concat(t),n=new Nd(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,i,r,a){const o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+o,e+l,n,i,r,a),this}absarc(t,e,n,i,r,a){return this.absellipse(t,e,n,n,i,r,a),this}ellipse(t,e,n,i,r,a,o,l){const c=this.currentPoint.x,u=this.currentPoint.y;return this.absellipse(t+c,e+u,n,i,r,a,o,l),this}absellipse(t,e,n,i,r,a,o,l){const c=new sc(t,e,n,i,r,a,o,l);if(this.curves.length>0){const f=c.getPoint(0);f.equals(this.currentPoint)||this.lineTo(f.x,f.y)}this.curves.push(c);const u=c.getPoint(1);return this.currentPoint.copy(u),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){const t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}}class ac extends be{constructor(t=1,e=32,n=0,i=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:i},e=Math.max(3,e);const r=[],a=[],o=[],l=[],c=new D,u=new Rt;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let f=0,h=3;f<=e;f++,h+=3){const d=n+f/e*i;c.x=t*Math.cos(d),c.y=t*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),u.x=(a[h]/t+1)/2,u.y=(a[h+1]/t+1)/2,l.push(u.x,u.y)}for(let f=1;f<=e;f++)r.push(f,f+1,0);this.setIndex(r),this.setAttribute("position",new ee(a,3)),this.setAttribute("normal",new ee(o,3)),this.setAttribute("uv",new ee(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new ac(t.radius,t.segments,t.thetaStart,t.thetaLength)}}class nn extends be{constructor(t=1,e=1,n=1,i=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:i,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};const c=this;i=Math.floor(i),r=Math.floor(r);const u=[],f=[],h=[],d=[];let m=0;const v=[],p=n/2;let g=0;b(),a===!1&&(t>0&&x(!0),e>0&&x(!1)),this.setIndex(u),this.setAttribute("position",new ee(f,3)),this.setAttribute("normal",new ee(h,3)),this.setAttribute("uv",new ee(d,2));function b(){const y=new D,C=new D;let S=0;const w=(e-t)/n;for(let T=0;T<=r;T++){const _=[],M=T/r,A=M*(e-t)+t;for(let z=0;z<=i;z++){const F=z/i,V=F*l+o,B=Math.sin(V),N=Math.cos(V);C.x=A*B,C.y=-M*n+p,C.z=A*N,f.push(C.x,C.y,C.z),y.set(B,w,N).normalize(),h.push(y.x,y.y,y.z),d.push(F,1-M),_.push(m++)}v.push(_)}for(let T=0;T<i;T++)for(let _=0;_<r;_++){const M=v[_][T],A=v[_+1][T],z=v[_+1][T+1],F=v[_][T+1];(t>0||_!==0)&&(u.push(M,A,F),S+=3),(e>0||_!==r-1)&&(u.push(A,z,F),S+=3)}c.addGroup(g,S,0),g+=S}function x(y){const C=m,S=new Rt,w=new D;let T=0;const _=y===!0?t:e,M=y===!0?1:-1;for(let z=1;z<=i;z++)f.push(0,p*M,0),h.push(0,M,0),d.push(.5,.5),m++;const A=m;for(let z=0;z<=i;z++){const V=z/i*l+o,B=Math.cos(V),N=Math.sin(V);w.x=_*N,w.y=p*M,w.z=_*B,f.push(w.x,w.y,w.z),h.push(0,M,0),S.x=B*.5+.5,S.y=N*.5*M+.5,d.push(S.x,S.y),m++}for(let z=0;z<i;z++){const F=C+z,V=A+z;y===!0?u.push(V,V+1,F):u.push(V+1,V,F),T+=3}c.addGroup(g,T,y===!0?1:2),g+=T}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new nn(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class oc extends nn{constructor(t=1,e=1,n=32,i=1,r=!1,a=0,o=Math.PI*2){super(0,t,e,n,i,r,a,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:i,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(t){return new oc(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class Ir extends be{constructor(t=[],e=[],n=1,i=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:i};const r=[],a=[];o(i),c(n),u(),this.setAttribute("position",new ee(r,3)),this.setAttribute("normal",new ee(r.slice(),3)),this.setAttribute("uv",new ee(a,2)),i===0?this.computeVertexNormals():this.normalizeNormals();function o(b){const x=new D,y=new D,C=new D;for(let S=0;S<e.length;S+=3)d(e[S+0],x),d(e[S+1],y),d(e[S+2],C),l(x,y,C,b)}function l(b,x,y,C){const S=C+1,w=[];for(let T=0;T<=S;T++){w[T]=[];const _=b.clone().lerp(y,T/S),M=x.clone().lerp(y,T/S),A=S-T;for(let z=0;z<=A;z++)z===0&&T===S?w[T][z]=_:w[T][z]=_.clone().lerp(M,z/A)}for(let T=0;T<S;T++)for(let _=0;_<2*(S-T)-1;_++){const M=Math.floor(_/2);_%2===0?(h(w[T][M+1]),h(w[T+1][M]),h(w[T][M])):(h(w[T][M+1]),h(w[T+1][M+1]),h(w[T+1][M]))}}function c(b){const x=new D;for(let y=0;y<r.length;y+=3)x.x=r[y+0],x.y=r[y+1],x.z=r[y+2],x.normalize().multiplyScalar(b),r[y+0]=x.x,r[y+1]=x.y,r[y+2]=x.z}function u(){const b=new D;for(let x=0;x<r.length;x+=3){b.x=r[x+0],b.y=r[x+1],b.z=r[x+2];const y=p(b)/2/Math.PI+.5,C=g(b)/Math.PI+.5;a.push(y,1-C)}m(),f()}function f(){for(let b=0;b<a.length;b+=6){const x=a[b+0],y=a[b+2],C=a[b+4],S=Math.max(x,y,C),w=Math.min(x,y,C);S>.9&&w<.1&&(x<.2&&(a[b+0]+=1),y<.2&&(a[b+2]+=1),C<.2&&(a[b+4]+=1))}}function h(b){r.push(b.x,b.y,b.z)}function d(b,x){const y=b*3;x.x=t[y+0],x.y=t[y+1],x.z=t[y+2]}function m(){const b=new D,x=new D,y=new D,C=new D,S=new Rt,w=new Rt,T=new Rt;for(let _=0,M=0;_<r.length;_+=9,M+=6){b.set(r[_+0],r[_+1],r[_+2]),x.set(r[_+3],r[_+4],r[_+5]),y.set(r[_+6],r[_+7],r[_+8]),S.set(a[M+0],a[M+1]),w.set(a[M+2],a[M+3]),T.set(a[M+4],a[M+5]),C.copy(b).add(x).add(y).divideScalar(3);const A=p(C);v(S,M+0,b,A),v(w,M+2,x,A),v(T,M+4,y,A)}}function v(b,x,y,C){C<0&&b.x===1&&(a[x]=b.x-1),y.x===0&&y.z===0&&(a[x]=C/2/Math.PI+.5)}function p(b){return Math.atan2(b.z,-b.x)}function g(b){return Math.atan2(-b.y,Math.sqrt(b.x*b.x+b.z*b.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ir(t.vertices,t.indices,t.radius,t.details)}}class ja extends Ir{constructor(t=1,e=0){const n=(1+Math.sqrt(5))/2,i=1/n,r=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-i,-n,0,-i,n,0,i,-n,0,i,n,-i,-n,0,-i,n,0,i,-n,0,i,n,0,-n,0,-i,n,0,-i,-n,0,i,n,0,i],a=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(r,a,t,e),this.type="DodecahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new ja(t.radius,t.detail)}}class zd extends qc{constructor(t){super(t),this.uuid=ms(),this.type="Shape",this.holes=[]}getPointsHoles(t){const e=[];for(let n=0,i=this.holes.length;n<i;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){const i=t.holes[e];this.holes.push(i.clone())}return this}toJSON(){const t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){const i=this.holes[e];t.holes.push(i.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){const i=t.holes[e];this.holes.push(new qc().fromJSON(i))}return this}}class Q0{static triangulate(t,e,n=2){const i=e&&e.length,r=i?e[0]*n:t.length;let a=Bd(t,0,r,n,!0);const o=[];if(!a||a.next===a.prev)return o;let l,c,u,f,h,d,m;if(i&&(a=rf(t,e,a,n)),t.length>80*n){l=u=t[0],c=f=t[1];for(let v=n;v<r;v+=n)h=t[v],d=t[v+1],h<l&&(l=h),d<c&&(c=d),h>u&&(u=h),d>f&&(f=d);m=Math.max(u-l,f-c),m=m!==0?32767/m:0}return Pr(a,o,n,l,c,m,0),o}}function Bd(s,t,e,n,i){let r,a;if(i===gf(s,t,e,n)>0)for(r=t;r<e;r+=n)a=$c(r,s[r],s[r+1],a);else for(r=e-n;r>=t;r-=n)a=$c(r,s[r],s[r+1],a);return a&&Ja(a,a.next)&&(kr(a),a=a.next),a}function fs(s,t){if(!s)return s;t||(t=s);let e=s,n;do if(n=!1,!e.steiner&&(Ja(e,e.next)||Ie(e.prev,e,e.next)===0)){if(kr(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function Pr(s,t,e,n,i,r,a){if(!s)return;!a&&r&&hf(s,n,i,r);let o=s,l,c;for(;s.prev!==s.next;){if(l=s.prev,c=s.next,r?ef(s,n,i,r):tf(s)){t.push(l.i/e|0),t.push(s.i/e|0),t.push(c.i/e|0),kr(s),s=c.next,o=c.next;continue}if(s=c,s===o){a?a===1?(s=nf(fs(s),t,e),Pr(s,t,e,n,i,r,2)):a===2&&sf(s,t,e,n,i,r):Pr(fs(s),t,e,n,i,r,1);break}}}function tf(s){const t=s.prev,e=s,n=s.next;if(Ie(t,e,n)>=0)return!1;const i=t.x,r=e.x,a=n.x,o=t.y,l=e.y,c=n.y,u=i<r?i<a?i:a:r<a?r:a,f=o<l?o<c?o:c:l<c?l:c,h=i>r?i>a?i:a:r>a?r:a,d=o>l?o>c?o:c:l>c?l:c;let m=n.next;for(;m!==t;){if(m.x>=u&&m.x<=h&&m.y>=f&&m.y<=d&&Vs(i,o,r,l,a,c,m.x,m.y)&&Ie(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function ef(s,t,e,n){const i=s.prev,r=s,a=s.next;if(Ie(i,r,a)>=0)return!1;const o=i.x,l=r.x,c=a.x,u=i.y,f=r.y,h=a.y,d=o<l?o<c?o:c:l<c?l:c,m=u<f?u<h?u:h:f<h?f:h,v=o>l?o>c?o:c:l>c?l:c,p=u>f?u>h?u:h:f>h?f:h,g=Nl(d,m,t,e,n),b=Nl(v,p,t,e,n);let x=s.prevZ,y=s.nextZ;for(;x&&x.z>=g&&y&&y.z<=b;){if(x.x>=d&&x.x<=v&&x.y>=m&&x.y<=p&&x!==i&&x!==a&&Vs(o,u,l,f,c,h,x.x,x.y)&&Ie(x.prev,x,x.next)>=0||(x=x.prevZ,y.x>=d&&y.x<=v&&y.y>=m&&y.y<=p&&y!==i&&y!==a&&Vs(o,u,l,f,c,h,y.x,y.y)&&Ie(y.prev,y,y.next)>=0))return!1;y=y.nextZ}for(;x&&x.z>=g;){if(x.x>=d&&x.x<=v&&x.y>=m&&x.y<=p&&x!==i&&x!==a&&Vs(o,u,l,f,c,h,x.x,x.y)&&Ie(x.prev,x,x.next)>=0)return!1;x=x.prevZ}for(;y&&y.z<=b;){if(y.x>=d&&y.x<=v&&y.y>=m&&y.y<=p&&y!==i&&y!==a&&Vs(o,u,l,f,c,h,y.x,y.y)&&Ie(y.prev,y,y.next)>=0)return!1;y=y.nextZ}return!0}function nf(s,t,e){let n=s;do{const i=n.prev,r=n.next.next;!Ja(i,r)&&Od(i,n,n.next,r)&&Lr(i,r)&&Lr(r,i)&&(t.push(i.i/e|0),t.push(n.i/e|0),t.push(r.i/e|0),kr(n),kr(n.next),n=s=r),n=n.next}while(n!==s);return fs(n)}function sf(s,t,e,n,i,r){let a=s;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&ff(a,o)){let l=Hd(a,o);a=fs(a,a.next),l=fs(l,l.next),Pr(a,t,e,n,i,r,0),Pr(l,t,e,n,i,r,0);return}o=o.next}a=a.next}while(a!==s)}function rf(s,t,e,n){const i=[];let r,a,o,l,c;for(r=0,a=t.length;r<a;r++)o=t[r]*n,l=r<a-1?t[r+1]*n:s.length,c=Bd(s,o,l,n,!1),c===c.next&&(c.steiner=!0),i.push(uf(c));for(i.sort(af),r=0;r<i.length;r++)e=of(i[r],e);return e}function af(s,t){return s.x-t.x}function of(s,t){const e=lf(s,t);if(!e)return t;const n=Hd(e,s);return fs(n,n.next),fs(e,e.next)}function lf(s,t){let e=t,n=-1/0,i;const r=s.x,a=s.y;do{if(a<=e.y&&a>=e.next.y&&e.next.y!==e.y){const h=e.x+(a-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(h<=r&&h>n&&(n=h,i=e.x<e.next.x?e:e.next,h===r))return i}e=e.next}while(e!==t);if(!i)return null;const o=i,l=i.x,c=i.y;let u=1/0,f;e=i;do r>=e.x&&e.x>=l&&r!==e.x&&Vs(a<c?r:n,a,l,c,a<c?n:r,a,e.x,e.y)&&(f=Math.abs(a-e.y)/(r-e.x),Lr(e,s)&&(f<u||f===u&&(e.x>i.x||e.x===i.x&&cf(i,e)))&&(i=e,u=f)),e=e.next;while(e!==o);return i}function cf(s,t){return Ie(s.prev,s,t.prev)<0&&Ie(t.next,s,s.next)<0}function hf(s,t,e,n){let i=s;do i.z===0&&(i.z=Nl(i.x,i.y,t,e,n)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==s);i.prevZ.nextZ=null,i.prevZ=null,df(i)}function df(s){let t,e,n,i,r,a,o,l,c=1;do{for(e=s,s=null,r=null,a=0;e;){for(a++,n=e,o=0,t=0;t<c&&(o++,n=n.nextZ,!!n);t++);for(l=c;o>0||l>0&&n;)o!==0&&(l===0||!n||e.z<=n.z)?(i=e,e=e.nextZ,o--):(i=n,n=n.nextZ,l--),r?r.nextZ=i:s=i,i.prevZ=r,r=i;e=n}r.nextZ=null,c*=2}while(a>1);return s}function Nl(s,t,e,n,i){return s=(s-e)*i|0,t=(t-n)*i|0,s=(s|s<<8)&16711935,s=(s|s<<4)&252645135,s=(s|s<<2)&858993459,s=(s|s<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,s|t<<1}function uf(s){let t=s,e=s;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==s);return e}function Vs(s,t,e,n,i,r,a,o){return(i-a)*(t-o)>=(s-a)*(r-o)&&(s-a)*(n-o)>=(e-a)*(t-o)&&(e-a)*(r-o)>=(i-a)*(n-o)}function ff(s,t){return s.next.i!==t.i&&s.prev.i!==t.i&&!pf(s,t)&&(Lr(s,t)&&Lr(t,s)&&mf(s,t)&&(Ie(s.prev,s,t.prev)||Ie(s,t.prev,t))||Ja(s,t)&&Ie(s.prev,s,s.next)>0&&Ie(t.prev,t,t.next)>0)}function Ie(s,t,e){return(t.y-s.y)*(e.x-t.x)-(t.x-s.x)*(e.y-t.y)}function Ja(s,t){return s.x===t.x&&s.y===t.y}function Od(s,t,e,n){const i=oa(Ie(s,t,e)),r=oa(Ie(s,t,n)),a=oa(Ie(e,n,s)),o=oa(Ie(e,n,t));return!!(i!==r&&a!==o||i===0&&aa(s,e,t)||r===0&&aa(s,n,t)||a===0&&aa(e,s,n)||o===0&&aa(e,t,n))}function aa(s,t,e){return t.x<=Math.max(s.x,e.x)&&t.x>=Math.min(s.x,e.x)&&t.y<=Math.max(s.y,e.y)&&t.y>=Math.min(s.y,e.y)}function oa(s){return s>0?1:s<0?-1:0}function pf(s,t){let e=s;do{if(e.i!==s.i&&e.next.i!==s.i&&e.i!==t.i&&e.next.i!==t.i&&Od(e,e.next,s,t))return!0;e=e.next}while(e!==s);return!1}function Lr(s,t){return Ie(s.prev,s,s.next)<0?Ie(s,t,s.next)>=0&&Ie(s,s.prev,t)>=0:Ie(s,t,s.prev)<0||Ie(s,s.next,t)<0}function mf(s,t){let e=s,n=!1;const i=(s.x+t.x)/2,r=(s.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&i<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==s);return n}function Hd(s,t){const e=new zl(s.i,s.x,s.y),n=new zl(t.i,t.x,t.y),i=s.next,r=t.prev;return s.next=t,t.prev=s,e.next=i,i.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function $c(s,t,e,n){const i=new zl(s,t,e);return n?(i.next=n.next,i.prev=n,n.next.prev=i,n.next=i):(i.prev=i,i.next=i),i}function kr(s){s.next.prev=s.prev,s.prev.next=s.next,s.prevZ&&(s.prevZ.nextZ=s.nextZ),s.nextZ&&(s.nextZ.prevZ=s.prevZ)}function zl(s,t,e){this.i=s,this.x=t,this.y=e,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function gf(s,t,e,n){let i=0;for(let r=t,a=e-n;r<e;r+=n)i+=(s[a]-s[r])*(s[r+1]+s[a+1]),a=r;return i}class Tr{static area(t){const e=t.length;let n=0;for(let i=e-1,r=0;r<e;i=r++)n+=t[i].x*t[r].y-t[r].x*t[i].y;return n*.5}static isClockWise(t){return Tr.area(t)<0}static triangulateShape(t,e){const n=[],i=[],r=[];Yc(t),Zc(n,t);let a=t.length;e.forEach(Yc);for(let l=0;l<e.length;l++)i.push(a),a+=e[l].length,Zc(n,e[l]);const o=Q0.triangulate(n,i);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}}function Yc(s){const t=s.length;t>2&&s[t-1].equals(s[0])&&s.pop()}function Zc(s,t){for(let e=0;e<t.length;e++)s.push(t[e].x),s.push(t[e].y)}class lc extends be{constructor(t=new zd([new Rt(.5,.5),new Rt(-.5,.5),new Rt(-.5,-.5),new Rt(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];const n=this,i=[],r=[];for(let o=0,l=t.length;o<l;o++){const c=t[o];a(c)}this.setAttribute("position",new ee(i,3)),this.setAttribute("uv",new ee(r,2)),this.computeVertexNormals();function a(o){const l=[],c=e.curveSegments!==void 0?e.curveSegments:12,u=e.steps!==void 0?e.steps:1,f=e.depth!==void 0?e.depth:1;let h=e.bevelEnabled!==void 0?e.bevelEnabled:!0,d=e.bevelThickness!==void 0?e.bevelThickness:.2,m=e.bevelSize!==void 0?e.bevelSize:d-.1,v=e.bevelOffset!==void 0?e.bevelOffset:0,p=e.bevelSegments!==void 0?e.bevelSegments:3;const g=e.extrudePath,b=e.UVGenerator!==void 0?e.UVGenerator:vf;let x,y=!1,C,S,w,T;g&&(x=g.getSpacedPoints(u),y=!0,h=!1,C=g.computeFrenetFrames(u,!1),S=new D,w=new D,T=new D),h||(p=0,d=0,m=0,v=0);const _=o.extractPoints(c);let M=_.shape;const A=_.holes;if(!Tr.isClockWise(M)){M=M.reverse();for(let tt=0,Z=A.length;tt<Z;tt++){const L=A[tt];Tr.isClockWise(L)&&(A[tt]=L.reverse())}}const F=Tr.triangulateShape(M,A),V=M;for(let tt=0,Z=A.length;tt<Z;tt++){const L=A[tt];M=M.concat(L)}function B(tt,Z,L){return Z||console.error("THREE.ExtrudeGeometry: vec does not exist"),tt.clone().addScaledVector(Z,L)}const N=M.length,H=F.length;function O(tt,Z,L){let yt,ct,bt;const St=tt.x-Z.x,Vt=tt.y-Z.y,At=L.x-tt.x,I=L.y-tt.y,E=St*St+Vt*Vt,j=St*I-Vt*At;if(Math.abs(j)>Number.EPSILON){const ht=Math.sqrt(E),ft=Math.sqrt(At*At+I*I),it=Z.x-Vt/ht,Nt=Z.y+St/ht,Ct=L.x-I/ft,Lt=L.y+At/ft,rt=((Ct-it)*I-(Lt-Nt)*At)/(St*I-Vt*At);yt=it+St*rt-tt.x,ct=Nt+Vt*rt-tt.y;const K=yt*yt+ct*ct;if(K<=2)return new Rt(yt,ct);bt=Math.sqrt(K/2)}else{let ht=!1;St>Number.EPSILON?At>Number.EPSILON&&(ht=!0):St<-Number.EPSILON?At<-Number.EPSILON&&(ht=!0):Math.sign(Vt)===Math.sign(I)&&(ht=!0),ht?(yt=-Vt,ct=St,bt=Math.sqrt(E)):(yt=St,ct=Vt,bt=Math.sqrt(E/2))}return new Rt(yt/bt,ct/bt)}const $=[];for(let tt=0,Z=V.length,L=Z-1,yt=tt+1;tt<Z;tt++,L++,yt++)L===Z&&(L=0),yt===Z&&(yt=0),$[tt]=O(V[tt],V[L],V[yt]);const q=[];let et,pt=$.concat();for(let tt=0,Z=A.length;tt<Z;tt++){const L=A[tt];et=[];for(let yt=0,ct=L.length,bt=ct-1,St=yt+1;yt<ct;yt++,bt++,St++)bt===ct&&(bt=0),St===ct&&(St=0),et[yt]=O(L[yt],L[bt],L[St]);q.push(et),pt=pt.concat(et)}for(let tt=0;tt<p;tt++){const Z=tt/p,L=d*Math.cos(Z*Math.PI/2),yt=m*Math.sin(Z*Math.PI/2)+v;for(let ct=0,bt=V.length;ct<bt;ct++){const St=B(V[ct],$[ct],yt);k(St.x,St.y,-L)}for(let ct=0,bt=A.length;ct<bt;ct++){const St=A[ct];et=q[ct];for(let Vt=0,At=St.length;Vt<At;Vt++){const I=B(St[Vt],et[Vt],yt);k(I.x,I.y,-L)}}}const xt=m+v;for(let tt=0;tt<N;tt++){const Z=h?B(M[tt],pt[tt],xt):M[tt];y?(w.copy(C.normals[0]).multiplyScalar(Z.x),S.copy(C.binormals[0]).multiplyScalar(Z.y),T.copy(x[0]).add(w).add(S),k(T.x,T.y,T.z)):k(Z.x,Z.y,0)}for(let tt=1;tt<=u;tt++)for(let Z=0;Z<N;Z++){const L=h?B(M[Z],pt[Z],xt):M[Z];y?(w.copy(C.normals[tt]).multiplyScalar(L.x),S.copy(C.binormals[tt]).multiplyScalar(L.y),T.copy(x[tt]).add(w).add(S),k(T.x,T.y,T.z)):k(L.x,L.y,f/u*tt)}for(let tt=p-1;tt>=0;tt--){const Z=tt/p,L=d*Math.cos(Z*Math.PI/2),yt=m*Math.sin(Z*Math.PI/2)+v;for(let ct=0,bt=V.length;ct<bt;ct++){const St=B(V[ct],$[ct],yt);k(St.x,St.y,f+L)}for(let ct=0,bt=A.length;ct<bt;ct++){const St=A[ct];et=q[ct];for(let Vt=0,At=St.length;Vt<At;Vt++){const I=B(St[Vt],et[Vt],yt);y?k(I.x,I.y+x[u-1].y,x[u-1].x+L):k(I.x,I.y,f+L)}}}U(),X();function U(){const tt=i.length/3;if(h){let Z=0,L=N*Z;for(let yt=0;yt<H;yt++){const ct=F[yt];G(ct[2]+L,ct[1]+L,ct[0]+L)}Z=u+p*2,L=N*Z;for(let yt=0;yt<H;yt++){const ct=F[yt];G(ct[0]+L,ct[1]+L,ct[2]+L)}}else{for(let Z=0;Z<H;Z++){const L=F[Z];G(L[2],L[1],L[0])}for(let Z=0;Z<H;Z++){const L=F[Z];G(L[0]+N*u,L[1]+N*u,L[2]+N*u)}}n.addGroup(tt,i.length/3-tt,0)}function X(){const tt=i.length/3;let Z=0;Q(V,Z),Z+=V.length;for(let L=0,yt=A.length;L<yt;L++){const ct=A[L];Q(ct,Z),Z+=ct.length}n.addGroup(tt,i.length/3-tt,1)}function Q(tt,Z){let L=tt.length;for(;--L>=0;){const yt=L;let ct=L-1;ct<0&&(ct=tt.length-1);for(let bt=0,St=u+p*2;bt<St;bt++){const Vt=N*bt,At=N*(bt+1),I=Z+yt+Vt,E=Z+ct+Vt,j=Z+ct+At,ht=Z+yt+At;nt(I,E,j,ht)}}}function k(tt,Z,L){l.push(tt),l.push(Z),l.push(L)}function G(tt,Z,L){lt(tt),lt(Z),lt(L);const yt=i.length/3,ct=b.generateTopUV(n,i,yt-3,yt-2,yt-1);_t(ct[0]),_t(ct[1]),_t(ct[2])}function nt(tt,Z,L,yt){lt(tt),lt(Z),lt(yt),lt(Z),lt(L),lt(yt);const ct=i.length/3,bt=b.generateSideWallUV(n,i,ct-6,ct-3,ct-2,ct-1);_t(bt[0]),_t(bt[1]),_t(bt[3]),_t(bt[1]),_t(bt[2]),_t(bt[3])}function lt(tt){i.push(l[tt*3+0]),i.push(l[tt*3+1]),i.push(l[tt*3+2])}function _t(tt){r.push(tt.x),r.push(tt.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes,n=this.parameters.options;return bf(e,n,t)}static fromJSON(t,e){const n=[];for(let r=0,a=t.shapes.length;r<a;r++){const o=e[t.shapes[r]];n.push(o)}const i=t.options.extrudePath;return i!==void 0&&(t.options.extrudePath=new Fl[i.type]().fromJSON(i)),new lc(n,t.options)}}const vf={generateTopUV:function(s,t,e,n,i){const r=t[e*3],a=t[e*3+1],o=t[n*3],l=t[n*3+1],c=t[i*3],u=t[i*3+1];return[new Rt(r,a),new Rt(o,l),new Rt(c,u)]},generateSideWallUV:function(s,t,e,n,i,r){const a=t[e*3],o=t[e*3+1],l=t[e*3+2],c=t[n*3],u=t[n*3+1],f=t[n*3+2],h=t[i*3],d=t[i*3+1],m=t[i*3+2],v=t[r*3],p=t[r*3+1],g=t[r*3+2];return Math.abs(o-u)<Math.abs(a-c)?[new Rt(a,1-l),new Rt(c,1-f),new Rt(h,1-m),new Rt(v,1-g)]:[new Rt(o,1-l),new Rt(u,1-f),new Rt(d,1-m),new Rt(p,1-g)]}};function bf(s,t,e){if(e.shapes=[],Array.isArray(s))for(let n=0,i=s.length;n<i;n++){const r=s[n];e.shapes.push(r.uuid)}else e.shapes.push(s.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}class ni extends Ir{constructor(t=1,e=0){const n=(1+Math.sqrt(5))/2,i=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(i,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new ni(t.radius,t.detail)}}class cc extends Ir{constructor(t=1,e=0){const n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],i=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,i,t,e),this.type="OctahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new cc(t.radius,t.detail)}}class Ur extends be{constructor(t=1,e=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:i};const r=t/2,a=e/2,o=Math.floor(n),l=Math.floor(i),c=o+1,u=l+1,f=t/o,h=e/l,d=[],m=[],v=[],p=[];for(let g=0;g<u;g++){const b=g*h-a;for(let x=0;x<c;x++){const y=x*f-r;m.push(y,-b,0),v.push(0,0,1),p.push(x/o),p.push(1-g/l)}}for(let g=0;g<l;g++)for(let b=0;b<o;b++){const x=b+c*g,y=b+c*(g+1),C=b+1+c*(g+1),S=b+1+c*g;d.push(x,y,S),d.push(y,C,S)}this.setIndex(d),this.setAttribute("position",new ee(m,3)),this.setAttribute("normal",new ee(v,3)),this.setAttribute("uv",new ee(p,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ur(t.width,t.height,t.widthSegments,t.heightSegments)}}class hc extends be{constructor(t=1,e=32,n=16,i=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:i,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));const l=Math.min(a+o,Math.PI);let c=0;const u=[],f=new D,h=new D,d=[],m=[],v=[],p=[];for(let g=0;g<=n;g++){const b=[],x=g/n;let y=0;g===0&&a===0?y=.5/e:g===n&&l===Math.PI&&(y=-.5/e);for(let C=0;C<=e;C++){const S=C/e;f.x=-t*Math.cos(i+S*r)*Math.sin(a+x*o),f.y=t*Math.cos(a+x*o),f.z=t*Math.sin(i+S*r)*Math.sin(a+x*o),m.push(f.x,f.y,f.z),h.copy(f).normalize(),v.push(h.x,h.y,h.z),p.push(S+y,1-x),b.push(c++)}u.push(b)}for(let g=0;g<n;g++)for(let b=0;b<e;b++){const x=u[g][b+1],y=u[g][b],C=u[g+1][b],S=u[g+1][b+1];(g!==0||a>0)&&d.push(x,y,S),(g!==n-1||l<Math.PI)&&d.push(y,C,S)}this.setIndex(d),this.setAttribute("position",new ee(m,3)),this.setAttribute("normal",new ee(v,3)),this.setAttribute("uv",new ee(p,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new hc(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class Va extends be{constructor(t=1,e=.4,n=12,i=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:i,arc:r},n=Math.floor(n),i=Math.floor(i);const a=[],o=[],l=[],c=[],u=new D,f=new D,h=new D;for(let d=0;d<=n;d++)for(let m=0;m<=i;m++){const v=m/i*r,p=d/n*Math.PI*2;f.x=(t+e*Math.cos(p))*Math.cos(v),f.y=(t+e*Math.cos(p))*Math.sin(v),f.z=e*Math.sin(p),o.push(f.x,f.y,f.z),u.x=t*Math.cos(v),u.y=t*Math.sin(v),h.subVectors(f,u).normalize(),l.push(h.x,h.y,h.z),c.push(m/i),c.push(d/n)}for(let d=1;d<=n;d++)for(let m=1;m<=i;m++){const v=(i+1)*d+m-1,p=(i+1)*(d-1)+m-1,g=(i+1)*(d-1)+m,b=(i+1)*d+m;a.push(v,p,b),a.push(p,g,b)}this.setIndex(a),this.setAttribute("position",new ee(o,3)),this.setAttribute("normal",new ee(l,3)),this.setAttribute("uv",new ee(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Va(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}}class xf extends Ze{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class Ce extends or{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Tt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Tt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=yd,this.normalScale=new Rt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new sn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class yf extends or{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Uu,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class _f extends or{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}class dc extends Ve{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Tt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}}class Mf extends dc{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Ve.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Tt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}}const Co=new se,Kc=new D,jc=new D;class Vd{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Rt(512,512),this.map=null,this.mapPass=null,this.matrix=new se,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new ic,this._frameExtents=new Rt(1,1),this._viewportCount=1,this._viewports=[new He(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,n=this.matrix;Kc.setFromMatrixPosition(t.matrixWorld),e.position.copy(Kc),jc.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(jc),e.updateMatrixWorld(),Co.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Co),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Co)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}class Sf extends Vd{constructor(){super(new Pn(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1}updateMatrices(t){const e=this.camera,n=nr*2*t.angle*this.focus,i=this.mapSize.width/this.mapSize.height,r=t.distance||e.far;(n!==e.fov||i!==e.aspect||r!==e.far)&&(e.fov=n,e.aspect=i,e.far=r,e.updateProjectionMatrix()),super.updateMatrices(t)}copy(t){return super.copy(t),this.focus=t.focus,this}}class wf extends dc{constructor(t,e,n=0,i=Math.PI/3,r=0,a=2){super(t,e),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(Ve.DEFAULT_UP),this.updateMatrix(),this.target=new Ve,this.distance=n,this.angle=i,this.penumbra=r,this.decay=a,this.map=null,this.shadow=new Sf}get power(){return this.intensity*Math.PI}set power(t){this.intensity=t/Math.PI}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.angle=t.angle,this.penumbra=t.penumbra,this.decay=t.decay,this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}class uc extends Pd{constructor(t=-1,e=1,n=1,i=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=i,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,i,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2;let r=n-t,a=n+t,o=i+e,l=i-e;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=u*this.view.offsetY,l=o-u*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}class Tf extends Vd{constructor(){super(new uc(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Af extends dc{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Ve.DEFAULT_UP),this.updateMatrix(),this.target=new Ve,this.shadow=new Tf}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}class Ef extends Pn{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t,this.index=0}}class Cf{constructor(t=!0){this.autoStart=t,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1}start(){this.startTime=Jc(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let t=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){const e=Jc();t=(e-this.oldTime)/1e3,this.oldTime=e,this.elapsedTime+=t}return t}}function Jc(){return performance.now()}function Qc(s,t,e,n){const i=Rf(n);switch(e){case pd:return s*t;case gd:return s*t;case vd:return s*t*2;case Zl:return s*t/i.components*i.byteLength;case Kl:return s*t/i.components*i.byteLength;case bd:return s*t*2/i.components*i.byteLength;case jl:return s*t*2/i.components*i.byteLength;case md:return s*t*3/i.components*i.byteLength;case ei:return s*t*4/i.components*i.byteLength;case Jl:return s*t*4/i.components*i.byteLength;case La:case ka:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Da:case Ia:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case hl:case ul:return Math.max(s,16)*Math.max(t,8)/4;case cl:case dl:return Math.max(s,8)*Math.max(t,8)/2;case fl:case pl:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case ml:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case gl:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case vl:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case bl:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case xl:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case yl:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case _l:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case Ml:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case Sl:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case wl:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case Tl:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case Al:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case El:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case Cl:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case Rl:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case Ua:case Pl:case Ll:return Math.ceil(s/4)*Math.ceil(t/4)*16;case xd:case kl:return Math.ceil(s/4)*Math.ceil(t/4)*8;case Dl:case Il:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Rf(s){switch(s){case Ti:case dd:return{byteLength:1,components:1};case Cr:case ud:case ci:return{byteLength:2,components:1};case $l:case Yl:return{byteLength:2,components:4};case us:case ql:case li:return{byteLength:4,components:1};case fd:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Wl}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Wl);/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function Gd(){let s=null,t=!1,e=null,n=null;function i(r,a){e(r,a),n=s.requestAnimationFrame(i)}return{start:function(){t!==!0&&e!==null&&(n=s.requestAnimationFrame(i),t=!0)},stop:function(){s.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){s=r}}}function Pf(s){const t=new WeakMap;function e(o,l){const c=o.array,u=o.usage,f=c.byteLength,h=s.createBuffer();s.bindBuffer(l,h),s.bufferData(l,c,u),o.onUploadCallback();let d;if(c instanceof Float32Array)d=s.FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?d=s.HALF_FLOAT:d=s.UNSIGNED_SHORT;else if(c instanceof Int16Array)d=s.SHORT;else if(c instanceof Uint32Array)d=s.UNSIGNED_INT;else if(c instanceof Int32Array)d=s.INT;else if(c instanceof Int8Array)d=s.BYTE;else if(c instanceof Uint8Array)d=s.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)d=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:h,type:d,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:f}}function n(o,l,c){const u=l.array,f=l.updateRanges;if(s.bindBuffer(c,o),f.length===0)s.bufferSubData(c,0,u);else{f.sort((d,m)=>d.start-m.start);let h=0;for(let d=1;d<f.length;d++){const m=f[h],v=f[d];v.start<=m.start+m.count+1?m.count=Math.max(m.count,v.start+v.count-m.start):(++h,f[h]=v)}f.length=h+1;for(let d=0,m=f.length;d<m;d++){const v=f[d];s.bufferSubData(c,v.start*u.BYTES_PER_ELEMENT,u,v.start,v.count)}l.clearUpdateRanges()}l.onUploadCallback()}function i(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);const l=t.get(o);l&&(s.deleteBuffer(l.buffer),t.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const u=t.get(o);(!u||u.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const c=t.get(o);if(c===void 0)t.set(o,e(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:i,remove:r,update:a}}var Lf=`#ifdef USE_ALPHAHASH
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
}`,ce={alphahash_fragment:Lf,alphahash_pars_fragment:kf,alphamap_fragment:Df,alphamap_pars_fragment:If,alphatest_fragment:Uf,alphatest_pars_fragment:Ff,aomap_fragment:Nf,aomap_pars_fragment:zf,batching_pars_vertex:Bf,batching_vertex:Of,begin_vertex:Hf,beginnormal_vertex:Vf,bsdfs:Gf,iridescence_fragment:Wf,bumpmap_pars_fragment:Xf,clipping_planes_fragment:qf,clipping_planes_pars_fragment:$f,clipping_planes_pars_vertex:Yf,clipping_planes_vertex:Zf,color_fragment:Kf,color_pars_fragment:jf,color_pars_vertex:Jf,color_vertex:Qf,common:tp,cube_uv_reflection_fragment:ep,defaultnormal_vertex:np,displacementmap_pars_vertex:ip,displacementmap_vertex:sp,emissivemap_fragment:rp,emissivemap_pars_fragment:ap,colorspace_fragment:op,colorspace_pars_fragment:lp,envmap_fragment:cp,envmap_common_pars_fragment:hp,envmap_pars_fragment:dp,envmap_pars_vertex:up,envmap_physical_pars_fragment:Sp,envmap_vertex:fp,fog_vertex:pp,fog_pars_vertex:mp,fog_fragment:gp,fog_pars_fragment:vp,gradientmap_pars_fragment:bp,lightmap_pars_fragment:xp,lights_lambert_fragment:yp,lights_lambert_pars_fragment:_p,lights_pars_begin:Mp,lights_toon_fragment:wp,lights_toon_pars_fragment:Tp,lights_phong_fragment:Ap,lights_phong_pars_fragment:Ep,lights_physical_fragment:Cp,lights_physical_pars_fragment:Rp,lights_fragment_begin:Pp,lights_fragment_maps:Lp,lights_fragment_end:kp,logdepthbuf_fragment:Dp,logdepthbuf_pars_fragment:Ip,logdepthbuf_pars_vertex:Up,logdepthbuf_vertex:Fp,map_fragment:Np,map_pars_fragment:zp,map_particle_fragment:Bp,map_particle_pars_fragment:Op,metalnessmap_fragment:Hp,metalnessmap_pars_fragment:Vp,morphinstance_vertex:Gp,morphcolor_vertex:Wp,morphnormal_vertex:Xp,morphtarget_pars_vertex:qp,morphtarget_vertex:$p,normal_fragment_begin:Yp,normal_fragment_maps:Zp,normal_pars_fragment:Kp,normal_pars_vertex:jp,normal_vertex:Jp,normalmap_pars_fragment:Qp,clearcoat_normal_fragment_begin:tm,clearcoat_normal_fragment_maps:em,clearcoat_pars_fragment:nm,iridescence_pars_fragment:im,opaque_fragment:sm,packing:rm,premultiplied_alpha_fragment:am,project_vertex:om,dithering_fragment:lm,dithering_pars_fragment:cm,roughnessmap_fragment:hm,roughnessmap_pars_fragment:dm,shadowmap_pars_fragment:um,shadowmap_pars_vertex:fm,shadowmap_vertex:pm,shadowmask_pars_fragment:mm,skinbase_vertex:gm,skinning_pars_vertex:vm,skinning_vertex:bm,skinnormal_vertex:xm,specularmap_fragment:ym,specularmap_pars_fragment:_m,tonemapping_fragment:Mm,tonemapping_pars_fragment:Sm,transmission_fragment:wm,transmission_pars_fragment:Tm,uv_pars_fragment:Am,uv_pars_vertex:Em,uv_vertex:Cm,worldpos_vertex:Rm,background_vert:Pm,background_frag:Lm,backgroundCube_vert:km,backgroundCube_frag:Dm,cube_vert:Im,cube_frag:Um,depth_vert:Fm,depth_frag:Nm,distanceRGBA_vert:zm,distanceRGBA_frag:Bm,equirect_vert:Om,equirect_frag:Hm,linedashed_vert:Vm,linedashed_frag:Gm,meshbasic_vert:Wm,meshbasic_frag:Xm,meshlambert_vert:qm,meshlambert_frag:$m,meshmatcap_vert:Ym,meshmatcap_frag:Zm,meshnormal_vert:Km,meshnormal_frag:jm,meshphong_vert:Jm,meshphong_frag:Qm,meshphysical_vert:tg,meshphysical_frag:eg,meshtoon_vert:ng,meshtoon_frag:ig,points_vert:sg,points_frag:rg,shadow_vert:ag,shadow_frag:og,sprite_vert:lg,sprite_frag:cg},Ot={common:{diffuse:{value:new Tt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new ae},alphaMap:{value:null},alphaMapTransform:{value:new ae},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new ae}},envmap:{envMap:{value:null},envMapRotation:{value:new ae},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new ae}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new ae}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new ae},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new ae},normalScale:{value:new Rt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new ae},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new ae}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new ae}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new ae}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Tt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Tt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new ae},alphaTest:{value:0},uvTransform:{value:new ae}},sprite:{diffuse:{value:new Tt(16777215)},opacity:{value:1},center:{value:new Rt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new ae},alphaMap:{value:null},alphaMapTransform:{value:new ae},alphaTest:{value:0}}},ri={basic:{uniforms:vn([Ot.common,Ot.specularmap,Ot.envmap,Ot.aomap,Ot.lightmap,Ot.fog]),vertexShader:ce.meshbasic_vert,fragmentShader:ce.meshbasic_frag},lambert:{uniforms:vn([Ot.common,Ot.specularmap,Ot.envmap,Ot.aomap,Ot.lightmap,Ot.emissivemap,Ot.bumpmap,Ot.normalmap,Ot.displacementmap,Ot.fog,Ot.lights,{emissive:{value:new Tt(0)}}]),vertexShader:ce.meshlambert_vert,fragmentShader:ce.meshlambert_frag},phong:{uniforms:vn([Ot.common,Ot.specularmap,Ot.envmap,Ot.aomap,Ot.lightmap,Ot.emissivemap,Ot.bumpmap,Ot.normalmap,Ot.displacementmap,Ot.fog,Ot.lights,{emissive:{value:new Tt(0)},specular:{value:new Tt(1118481)},shininess:{value:30}}]),vertexShader:ce.meshphong_vert,fragmentShader:ce.meshphong_frag},standard:{uniforms:vn([Ot.common,Ot.envmap,Ot.aomap,Ot.lightmap,Ot.emissivemap,Ot.bumpmap,Ot.normalmap,Ot.displacementmap,Ot.roughnessmap,Ot.metalnessmap,Ot.fog,Ot.lights,{emissive:{value:new Tt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ce.meshphysical_vert,fragmentShader:ce.meshphysical_frag},toon:{uniforms:vn([Ot.common,Ot.aomap,Ot.lightmap,Ot.emissivemap,Ot.bumpmap,Ot.normalmap,Ot.displacementmap,Ot.gradientmap,Ot.fog,Ot.lights,{emissive:{value:new Tt(0)}}]),vertexShader:ce.meshtoon_vert,fragmentShader:ce.meshtoon_frag},matcap:{uniforms:vn([Ot.common,Ot.bumpmap,Ot.normalmap,Ot.displacementmap,Ot.fog,{matcap:{value:null}}]),vertexShader:ce.meshmatcap_vert,fragmentShader:ce.meshmatcap_frag},points:{uniforms:vn([Ot.points,Ot.fog]),vertexShader:ce.points_vert,fragmentShader:ce.points_frag},dashed:{uniforms:vn([Ot.common,Ot.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ce.linedashed_vert,fragmentShader:ce.linedashed_frag},depth:{uniforms:vn([Ot.common,Ot.displacementmap]),vertexShader:ce.depth_vert,fragmentShader:ce.depth_frag},normal:{uniforms:vn([Ot.common,Ot.bumpmap,Ot.normalmap,Ot.displacementmap,{opacity:{value:1}}]),vertexShader:ce.meshnormal_vert,fragmentShader:ce.meshnormal_frag},sprite:{uniforms:vn([Ot.sprite,Ot.fog]),vertexShader:ce.sprite_vert,fragmentShader:ce.sprite_frag},background:{uniforms:{uvTransform:{value:new ae},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ce.background_vert,fragmentShader:ce.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new ae}},vertexShader:ce.backgroundCube_vert,fragmentShader:ce.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ce.cube_vert,fragmentShader:ce.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ce.equirect_vert,fragmentShader:ce.equirect_frag},distanceRGBA:{uniforms:vn([Ot.common,Ot.displacementmap,{referencePosition:{value:new D},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ce.distanceRGBA_vert,fragmentShader:ce.distanceRGBA_frag},shadow:{uniforms:vn([Ot.lights,Ot.fog,{color:{value:new Tt(0)},opacity:{value:1}}]),vertexShader:ce.shadow_vert,fragmentShader:ce.shadow_frag}};ri.physical={uniforms:vn([ri.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new ae},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new ae},clearcoatNormalScale:{value:new Rt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new ae},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new ae},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new ae},sheen:{value:0},sheenColor:{value:new Tt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new ae},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new ae},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new ae},transmissionSamplerSize:{value:new Rt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new ae},attenuationDistance:{value:0},attenuationColor:{value:new Tt(0)},specularColor:{value:new Tt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new ae},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new ae},anisotropyVector:{value:new Rt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new ae}}]),vertexShader:ce.meshphysical_vert,fragmentShader:ce.meshphysical_frag};const la={r:0,b:0,g:0},Ki=new sn,hg=new se;function dg(s,t,e,n,i,r,a){const o=new Tt(0);let l=r===!0?0:1,c,u,f=null,h=0,d=null;function m(x){let y=x.isScene===!0?x.background:null;return y&&y.isTexture&&(y=(x.backgroundBlurriness>0?e:t).get(y)),y}function v(x){let y=!1;const C=m(x);C===null?g(o,l):C&&C.isColor&&(g(C,1),y=!0);const S=s.xr.getEnvironmentBlendMode();S==="additive"?n.buffers.color.setClear(0,0,0,1,a):S==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(s.autoClear||y)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function p(x,y){const C=m(y);C&&(C.isCubeTexture||C.mapping===Ka)?(u===void 0&&(u=new Kt(new Ae(1,1,1),new Ze({name:"BackgroundCubeMaterial",uniforms:ir(ri.backgroundCube.uniforms),vertexShader:ri.backgroundCube.vertexShader,fragmentShader:ri.backgroundCube.fragmentShader,side:bn,depthTest:!1,depthWrite:!1,fog:!1})),u.geometry.deleteAttribute("normal"),u.geometry.deleteAttribute("uv"),u.onBeforeRender=function(S,w,T){this.matrixWorld.copyPosition(T.matrixWorld)},Object.defineProperty(u.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(u)),Ki.copy(y.backgroundRotation),Ki.x*=-1,Ki.y*=-1,Ki.z*=-1,C.isCubeTexture&&C.isRenderTargetTexture===!1&&(Ki.y*=-1,Ki.z*=-1),u.material.uniforms.envMap.value=C,u.material.uniforms.flipEnvMap.value=C.isCubeTexture&&C.isRenderTargetTexture===!1?-1:1,u.material.uniforms.backgroundBlurriness.value=y.backgroundBlurriness,u.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,u.material.uniforms.backgroundRotation.value.setFromMatrix4(hg.makeRotationFromEuler(Ki)),u.material.toneMapped=pe.getTransfer(C.colorSpace)!==_e,(f!==C||h!==C.version||d!==s.toneMapping)&&(u.material.needsUpdate=!0,f=C,h=C.version,d=s.toneMapping),u.layers.enableAll(),x.unshift(u,u.geometry,u.material,0,0,null)):C&&C.isTexture&&(c===void 0&&(c=new Kt(new Ur(2,2),new Ze({name:"BackgroundMaterial",uniforms:ir(ri.background.uniforms),vertexShader:ri.background.vertexShader,fragmentShader:ri.background.fragmentShader,side:Gi,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(c)),c.material.uniforms.t2D.value=C,c.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,c.material.toneMapped=pe.getTransfer(C.colorSpace)!==_e,C.matrixAutoUpdate===!0&&C.updateMatrix(),c.material.uniforms.uvTransform.value.copy(C.matrix),(f!==C||h!==C.version||d!==s.toneMapping)&&(c.material.needsUpdate=!0,f=C,h=C.version,d=s.toneMapping),c.layers.enableAll(),x.unshift(c,c.geometry,c.material,0,0,null))}function g(x,y){x.getRGB(la,Rd(s)),n.buffers.color.setClear(la.r,la.g,la.b,y,a)}function b(){u!==void 0&&(u.geometry.dispose(),u.material.dispose(),u=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(x,y=1){o.set(x),l=y,g(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(x){l=x,g(o,l)},render:v,addToRenderList:p,dispose:b}}function ug(s,t){const e=s.getParameter(s.MAX_VERTEX_ATTRIBS),n={},i=h(null);let r=i,a=!1;function o(M,A,z,F,V){let B=!1;const N=f(F,z,A);r!==N&&(r=N,c(r.object)),B=d(M,F,z,V),B&&m(M,F,z,V),V!==null&&t.update(V,s.ELEMENT_ARRAY_BUFFER),(B||a)&&(a=!1,y(M,A,z,F),V!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(V).buffer))}function l(){return s.createVertexArray()}function c(M){return s.bindVertexArray(M)}function u(M){return s.deleteVertexArray(M)}function f(M,A,z){const F=z.wireframe===!0;let V=n[M.id];V===void 0&&(V={},n[M.id]=V);let B=V[A.id];B===void 0&&(B={},V[A.id]=B);let N=B[F];return N===void 0&&(N=h(l()),B[F]=N),N}function h(M){const A=[],z=[],F=[];for(let V=0;V<e;V++)A[V]=0,z[V]=0,F[V]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:A,enabledAttributes:z,attributeDivisors:F,object:M,attributes:{},index:null}}function d(M,A,z,F){const V=r.attributes,B=A.attributes;let N=0;const H=z.getAttributes();for(const O in H)if(H[O].location>=0){const q=V[O];let et=B[O];if(et===void 0&&(O==="instanceMatrix"&&M.instanceMatrix&&(et=M.instanceMatrix),O==="instanceColor"&&M.instanceColor&&(et=M.instanceColor)),q===void 0||q.attribute!==et||et&&q.data!==et.data)return!0;N++}return r.attributesNum!==N||r.index!==F}function m(M,A,z,F){const V={},B=A.attributes;let N=0;const H=z.getAttributes();for(const O in H)if(H[O].location>=0){let q=B[O];q===void 0&&(O==="instanceMatrix"&&M.instanceMatrix&&(q=M.instanceMatrix),O==="instanceColor"&&M.instanceColor&&(q=M.instanceColor));const et={};et.attribute=q,q&&q.data&&(et.data=q.data),V[O]=et,N++}r.attributes=V,r.attributesNum=N,r.index=F}function v(){const M=r.newAttributes;for(let A=0,z=M.length;A<z;A++)M[A]=0}function p(M){g(M,0)}function g(M,A){const z=r.newAttributes,F=r.enabledAttributes,V=r.attributeDivisors;z[M]=1,F[M]===0&&(s.enableVertexAttribArray(M),F[M]=1),V[M]!==A&&(s.vertexAttribDivisor(M,A),V[M]=A)}function b(){const M=r.newAttributes,A=r.enabledAttributes;for(let z=0,F=A.length;z<F;z++)A[z]!==M[z]&&(s.disableVertexAttribArray(z),A[z]=0)}function x(M,A,z,F,V,B,N){N===!0?s.vertexAttribIPointer(M,A,z,V,B):s.vertexAttribPointer(M,A,z,F,V,B)}function y(M,A,z,F){v();const V=F.attributes,B=z.getAttributes(),N=A.defaultAttributeValues;for(const H in B){const O=B[H];if(O.location>=0){let $=V[H];if($===void 0&&(H==="instanceMatrix"&&M.instanceMatrix&&($=M.instanceMatrix),H==="instanceColor"&&M.instanceColor&&($=M.instanceColor)),$!==void 0){const q=$.normalized,et=$.itemSize,pt=t.get($);if(pt===void 0)continue;const xt=pt.buffer,U=pt.type,X=pt.bytesPerElement,Q=U===s.INT||U===s.UNSIGNED_INT||$.gpuType===ql;if($.isInterleavedBufferAttribute){const k=$.data,G=k.stride,nt=$.offset;if(k.isInstancedInterleavedBuffer){for(let lt=0;lt<O.locationSize;lt++)g(O.location+lt,k.meshPerAttribute);M.isInstancedMesh!==!0&&F._maxInstanceCount===void 0&&(F._maxInstanceCount=k.meshPerAttribute*k.count)}else for(let lt=0;lt<O.locationSize;lt++)p(O.location+lt);s.bindBuffer(s.ARRAY_BUFFER,xt);for(let lt=0;lt<O.locationSize;lt++)x(O.location+lt,et/O.locationSize,U,q,G*X,(nt+et/O.locationSize*lt)*X,Q)}else{if($.isInstancedBufferAttribute){for(let k=0;k<O.locationSize;k++)g(O.location+k,$.meshPerAttribute);M.isInstancedMesh!==!0&&F._maxInstanceCount===void 0&&(F._maxInstanceCount=$.meshPerAttribute*$.count)}else for(let k=0;k<O.locationSize;k++)p(O.location+k);s.bindBuffer(s.ARRAY_BUFFER,xt);for(let k=0;k<O.locationSize;k++)x(O.location+k,et/O.locationSize,U,q,et*X,et/O.locationSize*k*X,Q)}}else if(N!==void 0){const q=N[H];if(q!==void 0)switch(q.length){case 2:s.vertexAttrib2fv(O.location,q);break;case 3:s.vertexAttrib3fv(O.location,q);break;case 4:s.vertexAttrib4fv(O.location,q);break;default:s.vertexAttrib1fv(O.location,q)}}}}b()}function C(){T();for(const M in n){const A=n[M];for(const z in A){const F=A[z];for(const V in F)u(F[V].object),delete F[V];delete A[z]}delete n[M]}}function S(M){if(n[M.id]===void 0)return;const A=n[M.id];for(const z in A){const F=A[z];for(const V in F)u(F[V].object),delete F[V];delete A[z]}delete n[M.id]}function w(M){for(const A in n){const z=n[A];if(z[M.id]===void 0)continue;const F=z[M.id];for(const V in F)u(F[V].object),delete F[V];delete z[M.id]}}function T(){_(),a=!0,r!==i&&(r=i,c(r.object))}function _(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:o,reset:T,resetDefaultState:_,dispose:C,releaseStatesOfGeometry:S,releaseStatesOfProgram:w,initAttributes:v,enableAttribute:p,disableUnusedAttributes:b}}function fg(s,t,e){let n;function i(c){n=c}function r(c,u){s.drawArrays(n,c,u),e.update(u,n,1)}function a(c,u,f){f!==0&&(s.drawArraysInstanced(n,c,u,f),e.update(u,n,f))}function o(c,u,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,u,0,f);let d=0;for(let m=0;m<f;m++)d+=u[m];e.update(d,n,1)}function l(c,u,f,h){if(f===0)return;const d=t.get("WEBGL_multi_draw");if(d===null)for(let m=0;m<c.length;m++)a(c[m],u[m],h[m]);else{d.multiDrawArraysInstancedWEBGL(n,c,0,u,0,h,0,f);let m=0;for(let v=0;v<f;v++)m+=u[v]*h[v];e.update(m,n,1)}}this.setMode=i,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function pg(s,t,e,n){let i;function r(){if(i!==void 0)return i;if(t.has("EXT_texture_filter_anisotropic")===!0){const w=t.get("EXT_texture_filter_anisotropic");i=s.getParameter(w.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function a(w){return!(w!==ei&&n.convert(w)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(w){const T=w===ci&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(w!==Ti&&n.convert(w)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE)&&w!==li&&!T)}function l(w){if(w==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";w="mediump"}return w==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp";const u=l(c);u!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",u,"instead."),c=u);const f=e.logarithmicDepthBuffer===!0,h=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),d=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),m=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=s.getParameter(s.MAX_TEXTURE_SIZE),p=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),g=s.getParameter(s.MAX_VERTEX_ATTRIBS),b=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),x=s.getParameter(s.MAX_VARYING_VECTORS),y=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),C=m>0,S=s.getParameter(s.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:f,reverseDepthBuffer:h,maxTextures:d,maxVertexTextures:m,maxTextureSize:v,maxCubemapSize:p,maxAttributes:g,maxVertexUniforms:b,maxVaryings:x,maxFragmentUniforms:y,vertexTextures:C,maxSamples:S}}function mg(s){const t=this;let e=null,n=0,i=!1,r=!1;const a=new ss,o=new ae,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(f,h){const d=f.length!==0||h||n!==0||i;return i=h,n=f.length,d},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(f,h){e=u(f,h,0)},this.setState=function(f,h,d){const m=f.clippingPlanes,v=f.clipIntersection,p=f.clipShadows,g=s.get(f);if(!i||m===null||m.length===0||r&&!p)r?u(null):c();else{const b=r?0:n,x=b*4;let y=g.clippingState||null;l.value=y,y=u(m,h,x,d);for(let C=0;C!==x;++C)y[C]=e[C];g.clippingState=y,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=b}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function u(f,h,d,m){const v=f!==null?f.length:0;let p=null;if(v!==0){if(p=l.value,m!==!0||p===null){const g=d+v*4,b=h.matrixWorldInverse;o.getNormalMatrix(b),(p===null||p.length<g)&&(p=new Float32Array(g));for(let x=0,y=d;x!==v;++x,y+=4)a.copy(f[x]).applyMatrix4(b,o),a.normal.toArray(p,y),p[y+3]=a.constant}l.value=p,l.needsUpdate=!0}return t.numPlanes=v,t.numIntersection=0,p}}function gg(s){let t=new WeakMap;function e(a,o){return o===rl?a.mapping=js:o===al&&(a.mapping=Js),a}function n(a){if(a&&a.isTexture){const o=a.mapping;if(o===rl||o===al)if(t.has(a)){const l=t.get(a).texture;return e(l,a.mapping)}else{const l=a.image;if(l&&l.height>0){const c=new k0(l.height);return c.fromEquirectangularTexture(s,a),t.set(a,c),a.addEventListener("dispose",i),e(c.texture,a.mapping)}else return null}}return a}function i(a){const o=a.target;o.removeEventListener("dispose",i);const l=t.get(o);l!==void 0&&(t.delete(o),l.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}const Gs=4,th=[.125,.215,.35,.446,.526,.582],os=20,Ro=new uc,eh=new Tt;let Po=null,Lo=0,ko=0,Do=!1;const rs=(1+Math.sqrt(5))/2,Us=1/rs,nh=[new D(-rs,Us,0),new D(rs,Us,0),new D(-Us,0,rs),new D(Us,0,rs),new D(0,rs,-Us),new D(0,rs,Us),new D(-1,1,-1),new D(1,1,-1),new D(-1,1,1),new D(1,1,1)],vg=new D;class ih{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,i=100,r={}){const{size:a=256,position:o=vg}=r;Po=this._renderer.getRenderTarget(),Lo=this._renderer.getActiveCubeFace(),ko=this._renderer.getActiveMipmapLevel(),Do=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);const l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(t,n,i,l,o),e>0&&this._blur(l,0,0,e),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=ah(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=rh(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(Po,Lo,ko),this._renderer.xr.enabled=Do,t.scissorTest=!1,ca(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===js||t.mapping===Js?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Po=this._renderer.getRenderTarget(),Lo=this._renderer.getActiveCubeFace(),ko=this._renderer.getActiveMipmapLevel(),Do=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:oi,minFilter:oi,generateMipmaps:!1,type:ci,format:ei,colorSpace:er,depthBuffer:!1},i=sh(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=sh(t,e,n);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=bg(r)),this._blurMaterial=xg(r,t,e)}return i}_compileMaterial(t){const e=new Kt(this._lodPlanes[0],t);this._renderer.compile(e,Ro)}_sceneToCubeUV(t,e,n,i,r){const l=new Pn(90,1,e,n),c=[1,-1,1,1,1,1],u=[1,1,1,-1,-1,-1],f=this._renderer,h=f.autoClear,d=f.toneMapping;f.getClearColor(eh),f.toneMapping=Hi,f.autoClear=!1;const m=new Vn({name:"PMREM.Background",side:bn,depthWrite:!1,depthTest:!1}),v=new Kt(new Ae,m);let p=!1;const g=t.background;g?g.isColor&&(m.color.copy(g),t.background=null,p=!0):(m.color.copy(eh),p=!0);for(let b=0;b<6;b++){const x=b%3;x===0?(l.up.set(0,c[b],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+u[b],r.y,r.z)):x===1?(l.up.set(0,0,c[b]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+u[b],r.z)):(l.up.set(0,c[b],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+u[b]));const y=this._cubeSize;ca(i,x*y,b>2?y:0,y,y),f.setRenderTarget(i),p&&f.render(v,l),f.render(t,l)}v.geometry.dispose(),v.material.dispose(),f.toneMapping=d,f.autoClear=h,t.background=g}_textureToCubeUV(t,e){const n=this._renderer,i=t.mapping===js||t.mapping===Js;i?(this._cubemapMaterial===null&&(this._cubemapMaterial=ah()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=rh());const r=i?this._cubemapMaterial:this._equirectMaterial,a=new Kt(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=t;const l=this._cubeSize;ca(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(a,Ro)}_applyPMREM(t){const e=this._renderer,n=e.autoClear;e.autoClear=!1;const i=this._lodPlanes.length;for(let r=1;r<i;r++){const a=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),o=nh[(i-r-1)%nh.length];this._blur(t,r-1,r,a,o)}e.autoClear=n}_blur(t,e,n,i,r){const a=this._pingPongRenderTarget;this._halfBlur(t,a,e,n,i,"latitudinal",r),this._halfBlur(a,t,n,n,i,"longitudinal",r)}_halfBlur(t,e,n,i,r,a,o){const l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const u=3,f=new Kt(this._lodPlanes[i],c),h=c.uniforms,d=this._sizeLods[n]-1,m=isFinite(r)?Math.PI/(2*d):2*Math.PI/(2*os-1),v=r/m,p=isFinite(r)?1+Math.floor(u*v):os;p>os&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${p} samples when the maximum is set to ${os}`);const g=[];let b=0;for(let w=0;w<os;++w){const T=w/v,_=Math.exp(-T*T/2);g.push(_),w===0?b+=_:w<p&&(b+=2*_)}for(let w=0;w<g.length;w++)g[w]=g[w]/b;h.envMap.value=t.texture,h.samples.value=p,h.weights.value=g,h.latitudinal.value=a==="latitudinal",o&&(h.poleAxis.value=o);const{_lodMax:x}=this;h.dTheta.value=m,h.mipInt.value=x-n;const y=this._sizeLods[i],C=3*y*(i>x-Gs?i-x+Gs:0),S=4*(this._cubeSize-y);ca(e,C,S,3*y,2*y),l.setRenderTarget(e),l.render(f,Ro)}}function bg(s){const t=[],e=[],n=[];let i=s;const r=s-Gs+1+th.length;for(let a=0;a<r;a++){const o=Math.pow(2,i);e.push(o);let l=1/o;a>s-Gs?l=th[a-s+Gs-1]:a===0&&(l=0),n.push(l);const c=1/(o-2),u=-c,f=1+c,h=[u,u,f,u,f,f,u,u,f,f,u,f],d=6,m=6,v=3,p=2,g=1,b=new Float32Array(v*m*d),x=new Float32Array(p*m*d),y=new Float32Array(g*m*d);for(let S=0;S<d;S++){const w=S%3*2/3-1,T=S>2?0:-1,_=[w,T,0,w+2/3,T,0,w+2/3,T+1,0,w,T,0,w+2/3,T+1,0,w,T+1,0];b.set(_,v*m*S),x.set(h,p*m*S);const M=[S,S,S,S,S,S];y.set(M,g*m*S)}const C=new be;C.setAttribute("position",new Ue(b,v)),C.setAttribute("uv",new Ue(x,p)),C.setAttribute("faceIndex",new Ue(y,g)),t.push(C),i>Gs&&i--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function sh(s,t,e){const n=new Hn(s,t,e);return n.texture.mapping=Ka,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function ca(s,t,e,n,i){s.viewport.set(t,e,n,i),s.scissor.set(t,e,n,i)}function xg(s,t,e){const n=new Float32Array(os),i=new D(0,1,0);return new Ze({name:"SphericalGaussianBlur",defines:{n:os,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${s}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:fc(),fragmentShader:`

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
		`,blending:Si,depthTest:!1,depthWrite:!1})}function rh(){return new Ze({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:fc(),fragmentShader:`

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
		`,blending:Si,depthTest:!1,depthWrite:!1})}function ah(){return new Ze({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:fc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Si,depthTest:!1,depthWrite:!1})}function fc(){return`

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
	`}function yg(s){let t=new WeakMap,e=null;function n(o){if(o&&o.isTexture){const l=o.mapping,c=l===rl||l===al,u=l===js||l===Js;if(c||u){let f=t.get(o);const h=f!==void 0?f.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==h)return e===null&&(e=new ih(s)),f=c?e.fromEquirectangular(o,f):e.fromCubemap(o,f),f.texture.pmremVersion=o.pmremVersion,t.set(o,f),f.texture;if(f!==void 0)return f.texture;{const d=o.image;return c&&d&&d.height>0||u&&d&&i(d)?(e===null&&(e=new ih(s)),f=c?e.fromEquirectangular(o):e.fromCubemap(o),f.texture.pmremVersion=o.pmremVersion,t.set(o,f),o.addEventListener("dispose",r),f.texture):null}}}return o}function i(o){let l=0;const c=6;for(let u=0;u<c;u++)o[u]!==void 0&&l++;return l===c}function r(o){const l=o.target;l.removeEventListener("dispose",r);const c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function a(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:a}}function _g(s){const t={};function e(n){if(t[n]!==void 0)return t[n];let i;switch(n){case"WEBGL_depth_texture":i=s.getExtension("WEBGL_depth_texture")||s.getExtension("MOZ_WEBGL_depth_texture")||s.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":i=s.getExtension("EXT_texture_filter_anisotropic")||s.getExtension("MOZ_EXT_texture_filter_anisotropic")||s.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":i=s.getExtension("WEBGL_compressed_texture_s3tc")||s.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":i=s.getExtension("WEBGL_compressed_texture_pvrtc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:i=s.getExtension(n)}return t[n]=i,i}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){const i=e(n);return i===null&&is("THREE.WebGLRenderer: "+n+" extension not supported."),i}}}function Mg(s,t,e,n){const i={},r=new WeakMap;function a(f){const h=f.target;h.index!==null&&t.remove(h.index);for(const m in h.attributes)t.remove(h.attributes[m]);h.removeEventListener("dispose",a),delete i[h.id];const d=r.get(h);d&&(t.remove(d),r.delete(h)),n.releaseStatesOfGeometry(h),h.isInstancedBufferGeometry===!0&&delete h._maxInstanceCount,e.memory.geometries--}function o(f,h){return i[h.id]===!0||(h.addEventListener("dispose",a),i[h.id]=!0,e.memory.geometries++),h}function l(f){const h=f.attributes;for(const d in h)t.update(h[d],s.ARRAY_BUFFER)}function c(f){const h=[],d=f.index,m=f.attributes.position;let v=0;if(d!==null){const b=d.array;v=d.version;for(let x=0,y=b.length;x<y;x+=3){const C=b[x+0],S=b[x+1],w=b[x+2];h.push(C,S,S,w,w,C)}}else if(m!==void 0){const b=m.array;v=m.version;for(let x=0,y=b.length/3-1;x<y;x+=3){const C=x+0,S=x+1,w=x+2;h.push(C,S,S,w,w,C)}}else return;const p=new(Md(h)?Cd:Ed)(h,1);p.version=v;const g=r.get(f);g&&t.remove(g),r.set(f,p)}function u(f){const h=r.get(f);if(h){const d=f.index;d!==null&&h.version<d.version&&c(f)}else c(f);return r.get(f)}return{get:o,update:l,getWireframeAttribute:u}}function Sg(s,t,e){let n;function i(h){n=h}let r,a;function o(h){r=h.type,a=h.bytesPerElement}function l(h,d){s.drawElements(n,d,r,h*a),e.update(d,n,1)}function c(h,d,m){m!==0&&(s.drawElementsInstanced(n,d,r,h*a,m),e.update(d,n,m))}function u(h,d,m){if(m===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,h,0,m);let p=0;for(let g=0;g<m;g++)p+=d[g];e.update(p,n,1)}function f(h,d,m,v){if(m===0)return;const p=t.get("WEBGL_multi_draw");if(p===null)for(let g=0;g<h.length;g++)c(h[g]/a,d[g],v[g]);else{p.multiDrawElementsInstancedWEBGL(n,d,0,r,h,0,v,0,m);let g=0;for(let b=0;b<m;b++)g+=d[b]*v[b];e.update(g,n,1)}}this.setMode=i,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=u,this.renderMultiDrawInstances=f}function wg(s){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case s.TRIANGLES:e.triangles+=o*(r/3);break;case s.LINES:e.lines+=o*(r/2);break;case s.LINE_STRIP:e.lines+=o*(r-1);break;case s.LINE_LOOP:e.lines+=o*r;break;case s.POINTS:e.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function i(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:i,update:n}}function Tg(s,t,e){const n=new WeakMap,i=new He;function r(a,o,l){const c=a.morphTargetInfluences,u=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,f=u!==void 0?u.length:0;let h=n.get(o);if(h===void 0||h.count!==f){let M=function(){T.dispose(),n.delete(o),o.removeEventListener("dispose",M)};var d=M;h!==void 0&&h.texture.dispose();const m=o.morphAttributes.position!==void 0,v=o.morphAttributes.normal!==void 0,p=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],b=o.morphAttributes.normal||[],x=o.morphAttributes.color||[];let y=0;m===!0&&(y=1),v===!0&&(y=2),p===!0&&(y=3);let C=o.attributes.position.count*y,S=1;C>t.maxTextureSize&&(S=Math.ceil(C/t.maxTextureSize),C=t.maxTextureSize);const w=new Float32Array(C*S*4*f),T=new Sd(w,C,S,f);T.type=li,T.needsUpdate=!0;const _=y*4;for(let A=0;A<f;A++){const z=g[A],F=b[A],V=x[A],B=C*S*4*A;for(let N=0;N<z.count;N++){const H=N*_;m===!0&&(i.fromBufferAttribute(z,N),w[B+H+0]=i.x,w[B+H+1]=i.y,w[B+H+2]=i.z,w[B+H+3]=0),v===!0&&(i.fromBufferAttribute(F,N),w[B+H+4]=i.x,w[B+H+5]=i.y,w[B+H+6]=i.z,w[B+H+7]=0),p===!0&&(i.fromBufferAttribute(V,N),w[B+H+8]=i.x,w[B+H+9]=i.y,w[B+H+10]=i.z,w[B+H+11]=V.itemSize===4?i.w:1)}}h={count:f,texture:T,size:new Rt(C,S)},n.set(o,h),o.addEventListener("dispose",M)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",a.morphTexture,e);else{let m=0;for(let p=0;p<c.length;p++)m+=c[p];const v=o.morphTargetsRelative?1:1-m;l.getUniforms().setValue(s,"morphTargetBaseInfluence",v),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",h.texture,e),l.getUniforms().setValue(s,"morphTargetsTextureSize",h.size)}return{update:r}}function Ag(s,t,e,n){let i=new WeakMap;function r(l){const c=n.render.frame,u=l.geometry,f=t.get(l,u);if(i.get(f)!==c&&(t.update(f),i.set(f,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),i.get(l)!==c&&(e.update(l.instanceMatrix,s.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,s.ARRAY_BUFFER),i.set(l,c))),l.isSkinnedMesh){const h=l.skeleton;i.get(h)!==c&&(h.update(),i.set(h,c))}return f}function a(){i=new WeakMap}function o(l){const c=l.target;c.removeEventListener("dispose",o),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:a}}const Wd=new xn,oh=new Dd(1,1),Xd=new Sd,qd=new g0,$d=new Ld,lh=[],ch=[],hh=new Float32Array(16),dh=new Float32Array(9),uh=new Float32Array(4);function lr(s,t,e){const n=s[0];if(n<=0||n>0)return s;const i=t*e;let r=lh[i];if(r===void 0&&(r=new Float32Array(i),lh[i]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,s[a].toArray(r,o)}return r}function Ke(s,t){if(s.length!==t.length)return!1;for(let e=0,n=s.length;e<n;e++)if(s[e]!==t[e])return!1;return!0}function je(s,t){for(let e=0,n=t.length;e<n;e++)s[e]=t[e]}function Qa(s,t){let e=ch[t];e===void 0&&(e=new Int32Array(t),ch[t]=e);for(let n=0;n!==t;++n)e[n]=s.allocateTextureUnit();return e}function Eg(s,t){const e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function Cg(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ke(e,t))return;s.uniform2fv(this.addr,t),je(e,t)}}function Rg(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ke(e,t))return;s.uniform3fv(this.addr,t),je(e,t)}}function Pg(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ke(e,t))return;s.uniform4fv(this.addr,t),je(e,t)}}function Lg(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(Ke(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),je(e,t)}else{if(Ke(e,n))return;uh.set(n),s.uniformMatrix2fv(this.addr,!1,uh),je(e,n)}}function kg(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(Ke(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),je(e,t)}else{if(Ke(e,n))return;dh.set(n),s.uniformMatrix3fv(this.addr,!1,dh),je(e,n)}}function Dg(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(Ke(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),je(e,t)}else{if(Ke(e,n))return;hh.set(n),s.uniformMatrix4fv(this.addr,!1,hh),je(e,n)}}function Ig(s,t){const e=this.cache;e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function Ug(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ke(e,t))return;s.uniform2iv(this.addr,t),je(e,t)}}function Fg(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ke(e,t))return;s.uniform3iv(this.addr,t),je(e,t)}}function Ng(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ke(e,t))return;s.uniform4iv(this.addr,t),je(e,t)}}function zg(s,t){const e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function Bg(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ke(e,t))return;s.uniform2uiv(this.addr,t),je(e,t)}}function Og(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ke(e,t))return;s.uniform3uiv(this.addr,t),je(e,t)}}function Hg(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ke(e,t))return;s.uniform4uiv(this.addr,t),je(e,t)}}function Vg(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_2D_SHADOW?(oh.compareFunction=_d,r=oh):r=Wd,e.setTexture2D(t||r,i)}function Gg(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture3D(t||qd,i)}function Wg(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTextureCube(t||$d,i)}function Xg(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture2DArray(t||Xd,i)}function qg(s){switch(s){case 5126:return Eg;case 35664:return Cg;case 35665:return Rg;case 35666:return Pg;case 35674:return Lg;case 35675:return kg;case 35676:return Dg;case 5124:case 35670:return Ig;case 35667:case 35671:return Ug;case 35668:case 35672:return Fg;case 35669:case 35673:return Ng;case 5125:return zg;case 36294:return Bg;case 36295:return Og;case 36296:return Hg;case 35678:case 36198:case 36298:case 36306:case 35682:return Vg;case 35679:case 36299:case 36307:return Gg;case 35680:case 36300:case 36308:case 36293:return Wg;case 36289:case 36303:case 36311:case 36292:return Xg}}function $g(s,t){s.uniform1fv(this.addr,t)}function Yg(s,t){const e=lr(t,this.size,2);s.uniform2fv(this.addr,e)}function Zg(s,t){const e=lr(t,this.size,3);s.uniform3fv(this.addr,e)}function Kg(s,t){const e=lr(t,this.size,4);s.uniform4fv(this.addr,e)}function jg(s,t){const e=lr(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function Jg(s,t){const e=lr(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function Qg(s,t){const e=lr(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function t1(s,t){s.uniform1iv(this.addr,t)}function e1(s,t){s.uniform2iv(this.addr,t)}function n1(s,t){s.uniform3iv(this.addr,t)}function i1(s,t){s.uniform4iv(this.addr,t)}function s1(s,t){s.uniform1uiv(this.addr,t)}function r1(s,t){s.uniform2uiv(this.addr,t)}function a1(s,t){s.uniform3uiv(this.addr,t)}function o1(s,t){s.uniform4uiv(this.addr,t)}function l1(s,t,e){const n=this.cache,i=t.length,r=Qa(e,i);Ke(n,r)||(s.uniform1iv(this.addr,r),je(n,r));for(let a=0;a!==i;++a)e.setTexture2D(t[a]||Wd,r[a])}function c1(s,t,e){const n=this.cache,i=t.length,r=Qa(e,i);Ke(n,r)||(s.uniform1iv(this.addr,r),je(n,r));for(let a=0;a!==i;++a)e.setTexture3D(t[a]||qd,r[a])}function h1(s,t,e){const n=this.cache,i=t.length,r=Qa(e,i);Ke(n,r)||(s.uniform1iv(this.addr,r),je(n,r));for(let a=0;a!==i;++a)e.setTextureCube(t[a]||$d,r[a])}function d1(s,t,e){const n=this.cache,i=t.length,r=Qa(e,i);Ke(n,r)||(s.uniform1iv(this.addr,r),je(n,r));for(let a=0;a!==i;++a)e.setTexture2DArray(t[a]||Xd,r[a])}function u1(s){switch(s){case 5126:return $g;case 35664:return Yg;case 35665:return Zg;case 35666:return Kg;case 35674:return jg;case 35675:return Jg;case 35676:return Qg;case 5124:case 35670:return t1;case 35667:case 35671:return e1;case 35668:case 35672:return n1;case 35669:case 35673:return i1;case 5125:return s1;case 36294:return r1;case 36295:return a1;case 36296:return o1;case 35678:case 36198:case 36298:case 36306:case 35682:return l1;case 35679:case 36299:case 36307:return c1;case 35680:case 36300:case 36308:case 36293:return h1;case 36289:case 36303:case 36311:case 36292:return d1}}class f1{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=qg(e.type)}}class p1{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=u1(e.type)}}class m1{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){const i=this.seq;for(let r=0,a=i.length;r!==a;++r){const o=i[r];o.setValue(t,e[o.id],n)}}}const Io=/(\w+)(\])?(\[|\.)?/g;function fh(s,t){s.seq.push(t),s.map[t.id]=t}function g1(s,t,e){const n=s.name,i=n.length;for(Io.lastIndex=0;;){const r=Io.exec(n),a=Io.lastIndex;let o=r[1];const l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===i){fh(e,c===void 0?new f1(o,s,t):new p1(o,s,t));break}else{let f=e.map[o];f===void 0&&(f=new m1(o),fh(e,f)),e=f}}}class Fa{constructor(t,e){this.seq=[],this.map={};const n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let i=0;i<n;++i){const r=t.getActiveUniform(e,i),a=t.getUniformLocation(e,r.name);g1(r,a,this)}}setValue(t,e,n,i){const r=this.map[e];r!==void 0&&r.setValue(t,n,i)}setOptional(t,e,n){const i=e[n];i!==void 0&&this.setValue(t,n,i)}static upload(t,e,n,i){for(let r=0,a=e.length;r!==a;++r){const o=e[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,i)}}static seqWithValue(t,e){const n=[];for(let i=0,r=t.length;i!==r;++i){const a=t[i];a.id in e&&n.push(a)}return n}}function ph(s,t,e){const n=s.createShader(t);return s.shaderSource(n,e),s.compileShader(n),n}const v1=37297;let b1=0;function x1(s,t){const e=s.split(`
`),n=[],i=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=i;a<r;a++){const o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}const mh=new ae;function y1(s){pe._getMatrix(mh,pe.workingColorSpace,s);const t=`mat3( ${mh.elements.map(e=>e.toFixed(4))} )`;switch(pe.getTransfer(s)){case za:return[t,"LinearTransferOETF"];case _e:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function gh(s,t,e){const n=s.getShaderParameter(t,s.COMPILE_STATUS),i=s.getShaderInfoLog(t).trim();if(n&&i==="")return"";const r=/ERROR: 0:(\d+)/.exec(i);if(r){const a=parseInt(r[1]);return e.toUpperCase()+`

`+i+`

`+x1(s.getShaderSource(t),a)}else return i}function _1(s,t){const e=y1(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function M1(s,t){let e;switch(t){case sd:e="Linear";break;case rd:e="Reinhard";break;case ad:e="Cineon";break;case Xl:e="ACESFilmic";break;case ld:e="AgX";break;case cd:e="Neutral";break;case od:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const ha=new D;function S1(){pe.getLuminanceCoefficients(ha);const s=ha.x.toFixed(4),t=ha.y.toFixed(4),e=ha.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function w1(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(xr).join(`
`)}function T1(s){const t=[];for(const e in s){const n=s[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function A1(s,t){const e={},n=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){const r=s.getActiveAttrib(t,i),a=r.name;let o=1;r.type===s.FLOAT_MAT2&&(o=2),r.type===s.FLOAT_MAT3&&(o=3),r.type===s.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:s.getAttribLocation(t,a),locationSize:o}}return e}function xr(s){return s!==""}function vh(s,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function bh(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const E1=/^[ \t]*#include +<([\w\d./]+)>/gm;function Bl(s){return s.replace(E1,R1)}const C1=new Map;function R1(s,t){let e=ce[t];if(e===void 0){const n=C1.get(t);if(n!==void 0)e=ce[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return Bl(e)}const P1=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function xh(s){return s.replace(P1,L1)}function L1(s,t,e,n){let i="";for(let r=parseInt(t);r<parseInt(e);r++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return i}function yh(s){let t=`precision ${s.precision} float;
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
#define LOW_PRECISION`),t}function k1(s){let t="SHADOWMAP_TYPE_BASIC";return s.shadowMapType===ed?t="SHADOWMAP_TYPE_PCF":s.shadowMapType===nd?t="SHADOWMAP_TYPE_PCF_SOFT":s.shadowMapType===bi&&(t="SHADOWMAP_TYPE_VSM"),t}function D1(s){let t="ENVMAP_TYPE_CUBE";if(s.envMap)switch(s.envMapMode){case js:case Js:t="ENVMAP_TYPE_CUBE";break;case Ka:t="ENVMAP_TYPE_CUBE_UV";break}return t}function I1(s){let t="ENVMAP_MODE_REFLECTION";if(s.envMap)switch(s.envMapMode){case Js:t="ENVMAP_MODE_REFRACTION";break}return t}function U1(s){let t="ENVMAP_BLENDING_NONE";if(s.envMap)switch(s.combine){case id:t="ENVMAP_BLENDING_MULTIPLY";break;case ku:t="ENVMAP_BLENDING_MIX";break;case Du:t="ENVMAP_BLENDING_ADD";break}return t}function F1(s){const t=s.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function N1(s,t,e,n){const i=s.getContext(),r=e.defines;let a=e.vertexShader,o=e.fragmentShader;const l=k1(e),c=D1(e),u=I1(e),f=U1(e),h=F1(e),d=w1(e),m=T1(r),v=i.createProgram();let p,g,b=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(xr).join(`
`),p.length>0&&(p+=`
`),g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(xr).join(`
`),g.length>0&&(g+=`
`)):(p=[yh(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+u:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(xr).join(`
`),g=[yh(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+u:"",e.envMap?"#define "+f:"",h?"#define CUBEUV_TEXEL_WIDTH "+h.texelWidth:"",h?"#define CUBEUV_TEXEL_HEIGHT "+h.texelHeight:"",h?"#define CUBEUV_MAX_MIP "+h.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Hi?"#define TONE_MAPPING":"",e.toneMapping!==Hi?ce.tonemapping_pars_fragment:"",e.toneMapping!==Hi?M1("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",ce.colorspace_pars_fragment,_1("linearToOutputTexel",e.outputColorSpace),S1(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(xr).join(`
`)),a=Bl(a),a=vh(a,e),a=bh(a,e),o=Bl(o),o=vh(o,e),o=bh(o,e),a=xh(a),o=xh(o),e.isRawShaderMaterial!==!0&&(b=`#version 300 es
`,p=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+p,g=["#define varying in",e.glslVersion===Mc?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Mc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);const x=b+p+a,y=b+g+o,C=ph(i,i.VERTEX_SHADER,x),S=ph(i,i.FRAGMENT_SHADER,y);i.attachShader(v,C),i.attachShader(v,S),e.index0AttributeName!==void 0?i.bindAttribLocation(v,0,e.index0AttributeName):e.morphTargets===!0&&i.bindAttribLocation(v,0,"position"),i.linkProgram(v);function w(A){if(s.debug.checkShaderErrors){const z=i.getProgramInfoLog(v).trim(),F=i.getShaderInfoLog(C).trim(),V=i.getShaderInfoLog(S).trim();let B=!0,N=!0;if(i.getProgramParameter(v,i.LINK_STATUS)===!1)if(B=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(i,v,C,S);else{const H=gh(i,C,"vertex"),O=gh(i,S,"fragment");console.error("THREE.WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(v,i.VALIDATE_STATUS)+`

Material Name: `+A.name+`
Material Type: `+A.type+`

Program Info Log: `+z+`
`+H+`
`+O)}else z!==""?console.warn("THREE.WebGLProgram: Program Info Log:",z):(F===""||V==="")&&(N=!1);N&&(A.diagnostics={runnable:B,programLog:z,vertexShader:{log:F,prefix:p},fragmentShader:{log:V,prefix:g}})}i.deleteShader(C),i.deleteShader(S),T=new Fa(i,v),_=A1(i,v)}let T;this.getUniforms=function(){return T===void 0&&w(this),T};let _;this.getAttributes=function(){return _===void 0&&w(this),_};let M=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return M===!1&&(M=i.getProgramParameter(v,v1)),M},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(v),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=b1++,this.cacheKey=t,this.usedTimes=1,this.program=v,this.vertexShader=C,this.fragmentShader=S,this}let z1=0;class B1{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,n=t.fragmentShader,i=this._getShaderStage(e),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(t);return a.has(i)===!1&&(a.add(i),i.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){const e=this.shaderCache;let n=e.get(t);return n===void 0&&(n=new O1(t),e.set(t,n)),n}}class O1{constructor(t){this.id=z1++,this.code=t,this.usedTimes=0}}function H1(s,t,e,n,i,r,a){const o=new Td,l=new B1,c=new Set,u=[],f=i.logarithmicDepthBuffer,h=i.vertexTextures;let d=i.precision;const m={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function v(_){return c.add(_),_===0?"uv":`uv${_}`}function p(_,M,A,z,F){const V=z.fog,B=F.geometry,N=_.isMeshStandardMaterial?z.environment:null,H=(_.isMeshStandardMaterial?e:t).get(_.envMap||N),O=H&&H.mapping===Ka?H.image.height:null,$=m[_.type];_.precision!==null&&(d=i.getMaxPrecision(_.precision),d!==_.precision&&console.warn("THREE.WebGLProgram.getParameters:",_.precision,"not supported, using",d,"instead."));const q=B.morphAttributes.position||B.morphAttributes.normal||B.morphAttributes.color,et=q!==void 0?q.length:0;let pt=0;B.morphAttributes.position!==void 0&&(pt=1),B.morphAttributes.normal!==void 0&&(pt=2),B.morphAttributes.color!==void 0&&(pt=3);let xt,U,X,Q;if($){const $t=ri[$];xt=$t.vertexShader,U=$t.fragmentShader}else xt=_.vertexShader,U=_.fragmentShader,l.update(_),X=l.getVertexShaderID(_),Q=l.getFragmentShaderID(_);const k=s.getRenderTarget(),G=s.state.buffers.depth.getReversed(),nt=F.isInstancedMesh===!0,lt=F.isBatchedMesh===!0,_t=!!_.map,tt=!!_.matcap,Z=!!H,L=!!_.aoMap,yt=!!_.lightMap,ct=!!_.bumpMap,bt=!!_.normalMap,St=!!_.displacementMap,Vt=!!_.emissiveMap,At=!!_.metalnessMap,I=!!_.roughnessMap,E=_.anisotropy>0,j=_.clearcoat>0,ht=_.dispersion>0,ft=_.iridescence>0,it=_.sheen>0,Nt=_.transmission>0,Ct=E&&!!_.anisotropyMap,Lt=j&&!!_.clearcoatMap,rt=j&&!!_.clearcoatNormalMap,K=j&&!!_.clearcoatRoughnessMap,dt=ft&&!!_.iridescenceMap,Mt=ft&&!!_.iridescenceThicknessMap,vt=it&&!!_.sheenColorMap,Et=it&&!!_.sheenRoughnessMap,Ut=!!_.specularMap,It=!!_.specularColorMap,Wt=!!_.specularIntensityMap,W=Nt&&!!_.transmissionMap,wt=Nt&&!!_.thicknessMap,at=!!_.gradientMap,ut=!!_.alphaMap,Dt=_.alphaTest>0,gt=!!_.alphaHash,Bt=!!_.extensions;let qt=Hi;_.toneMapped&&(k===null||k.isXRRenderTarget===!0)&&(qt=s.toneMapping);const te={shaderID:$,shaderType:_.type,shaderName:_.name,vertexShader:xt,fragmentShader:U,defines:_.defines,customVertexShaderID:X,customFragmentShaderID:Q,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:d,batching:lt,batchingColor:lt&&F._colorsTexture!==null,instancing:nt,instancingColor:nt&&F.instanceColor!==null,instancingMorph:nt&&F.morphTexture!==null,supportsVertexTextures:h,outputColorSpace:k===null?s.outputColorSpace:k.isXRRenderTarget===!0?k.texture.colorSpace:er,alphaToCoverage:!!_.alphaToCoverage,map:_t,matcap:tt,envMap:Z,envMapMode:Z&&H.mapping,envMapCubeUVHeight:O,aoMap:L,lightMap:yt,bumpMap:ct,normalMap:bt,displacementMap:h&&St,emissiveMap:Vt,normalMapObjectSpace:bt&&_.normalMapType===Nu,normalMapTangentSpace:bt&&_.normalMapType===yd,metalnessMap:At,roughnessMap:I,anisotropy:E,anisotropyMap:Ct,clearcoat:j,clearcoatMap:Lt,clearcoatNormalMap:rt,clearcoatRoughnessMap:K,dispersion:ht,iridescence:ft,iridescenceMap:dt,iridescenceThicknessMap:Mt,sheen:it,sheenColorMap:vt,sheenRoughnessMap:Et,specularMap:Ut,specularColorMap:It,specularIntensityMap:Wt,transmission:Nt,transmissionMap:W,thicknessMap:wt,gradientMap:at,opaque:_.transparent===!1&&_.blending===$s&&_.alphaToCoverage===!1,alphaMap:ut,alphaTest:Dt,alphaHash:gt,combine:_.combine,mapUv:_t&&v(_.map.channel),aoMapUv:L&&v(_.aoMap.channel),lightMapUv:yt&&v(_.lightMap.channel),bumpMapUv:ct&&v(_.bumpMap.channel),normalMapUv:bt&&v(_.normalMap.channel),displacementMapUv:St&&v(_.displacementMap.channel),emissiveMapUv:Vt&&v(_.emissiveMap.channel),metalnessMapUv:At&&v(_.metalnessMap.channel),roughnessMapUv:I&&v(_.roughnessMap.channel),anisotropyMapUv:Ct&&v(_.anisotropyMap.channel),clearcoatMapUv:Lt&&v(_.clearcoatMap.channel),clearcoatNormalMapUv:rt&&v(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:K&&v(_.clearcoatRoughnessMap.channel),iridescenceMapUv:dt&&v(_.iridescenceMap.channel),iridescenceThicknessMapUv:Mt&&v(_.iridescenceThicknessMap.channel),sheenColorMapUv:vt&&v(_.sheenColorMap.channel),sheenRoughnessMapUv:Et&&v(_.sheenRoughnessMap.channel),specularMapUv:Ut&&v(_.specularMap.channel),specularColorMapUv:It&&v(_.specularColorMap.channel),specularIntensityMapUv:Wt&&v(_.specularIntensityMap.channel),transmissionMapUv:W&&v(_.transmissionMap.channel),thicknessMapUv:wt&&v(_.thicknessMap.channel),alphaMapUv:ut&&v(_.alphaMap.channel),vertexTangents:!!B.attributes.tangent&&(bt||E),vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!B.attributes.color&&B.attributes.color.itemSize===4,pointsUvs:F.isPoints===!0&&!!B.attributes.uv&&(_t||ut),fog:!!V,useFog:_.fog===!0,fogExp2:!!V&&V.isFogExp2,flatShading:_.flatShading===!0,sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:f,reverseDepthBuffer:G,skinning:F.isSkinnedMesh===!0,morphTargets:B.morphAttributes.position!==void 0,morphNormals:B.morphAttributes.normal!==void 0,morphColors:B.morphAttributes.color!==void 0,morphTargetsCount:et,morphTextureStride:pt,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:_.dithering,shadowMapEnabled:s.shadowMap.enabled&&A.length>0,shadowMapType:s.shadowMap.type,toneMapping:qt,decodeVideoTexture:_t&&_.map.isVideoTexture===!0&&pe.getTransfer(_.map.colorSpace)===_e,decodeVideoTextureEmissive:Vt&&_.emissiveMap.isVideoTexture===!0&&pe.getTransfer(_.emissiveMap.colorSpace)===_e,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===wn,flipSided:_.side===bn,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:Bt&&_.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Bt&&_.extensions.multiDraw===!0||lt)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return te.vertexUv1s=c.has(1),te.vertexUv2s=c.has(2),te.vertexUv3s=c.has(3),c.clear(),te}function g(_){const M=[];if(_.shaderID?M.push(_.shaderID):(M.push(_.customVertexShaderID),M.push(_.customFragmentShaderID)),_.defines!==void 0)for(const A in _.defines)M.push(A),M.push(_.defines[A]);return _.isRawShaderMaterial===!1&&(b(M,_),x(M,_),M.push(s.outputColorSpace)),M.push(_.customProgramCacheKey),M.join()}function b(_,M){_.push(M.precision),_.push(M.outputColorSpace),_.push(M.envMapMode),_.push(M.envMapCubeUVHeight),_.push(M.mapUv),_.push(M.alphaMapUv),_.push(M.lightMapUv),_.push(M.aoMapUv),_.push(M.bumpMapUv),_.push(M.normalMapUv),_.push(M.displacementMapUv),_.push(M.emissiveMapUv),_.push(M.metalnessMapUv),_.push(M.roughnessMapUv),_.push(M.anisotropyMapUv),_.push(M.clearcoatMapUv),_.push(M.clearcoatNormalMapUv),_.push(M.clearcoatRoughnessMapUv),_.push(M.iridescenceMapUv),_.push(M.iridescenceThicknessMapUv),_.push(M.sheenColorMapUv),_.push(M.sheenRoughnessMapUv),_.push(M.specularMapUv),_.push(M.specularColorMapUv),_.push(M.specularIntensityMapUv),_.push(M.transmissionMapUv),_.push(M.thicknessMapUv),_.push(M.combine),_.push(M.fogExp2),_.push(M.sizeAttenuation),_.push(M.morphTargetsCount),_.push(M.morphAttributeCount),_.push(M.numDirLights),_.push(M.numPointLights),_.push(M.numSpotLights),_.push(M.numSpotLightMaps),_.push(M.numHemiLights),_.push(M.numRectAreaLights),_.push(M.numDirLightShadows),_.push(M.numPointLightShadows),_.push(M.numSpotLightShadows),_.push(M.numSpotLightShadowsWithMaps),_.push(M.numLightProbes),_.push(M.shadowMapType),_.push(M.toneMapping),_.push(M.numClippingPlanes),_.push(M.numClipIntersection),_.push(M.depthPacking)}function x(_,M){o.disableAll(),M.supportsVertexTextures&&o.enable(0),M.instancing&&o.enable(1),M.instancingColor&&o.enable(2),M.instancingMorph&&o.enable(3),M.matcap&&o.enable(4),M.envMap&&o.enable(5),M.normalMapObjectSpace&&o.enable(6),M.normalMapTangentSpace&&o.enable(7),M.clearcoat&&o.enable(8),M.iridescence&&o.enable(9),M.alphaTest&&o.enable(10),M.vertexColors&&o.enable(11),M.vertexAlphas&&o.enable(12),M.vertexUv1s&&o.enable(13),M.vertexUv2s&&o.enable(14),M.vertexUv3s&&o.enable(15),M.vertexTangents&&o.enable(16),M.anisotropy&&o.enable(17),M.alphaHash&&o.enable(18),M.batching&&o.enable(19),M.dispersion&&o.enable(20),M.batchingColor&&o.enable(21),_.push(o.mask),o.disableAll(),M.fog&&o.enable(0),M.useFog&&o.enable(1),M.flatShading&&o.enable(2),M.logarithmicDepthBuffer&&o.enable(3),M.reverseDepthBuffer&&o.enable(4),M.skinning&&o.enable(5),M.morphTargets&&o.enable(6),M.morphNormals&&o.enable(7),M.morphColors&&o.enable(8),M.premultipliedAlpha&&o.enable(9),M.shadowMapEnabled&&o.enable(10),M.doubleSided&&o.enable(11),M.flipSided&&o.enable(12),M.useDepthPacking&&o.enable(13),M.dithering&&o.enable(14),M.transmission&&o.enable(15),M.sheen&&o.enable(16),M.opaque&&o.enable(17),M.pointsUvs&&o.enable(18),M.decodeVideoTexture&&o.enable(19),M.decodeVideoTextureEmissive&&o.enable(20),M.alphaToCoverage&&o.enable(21),_.push(o.mask)}function y(_){const M=m[_.type];let A;if(M){const z=ri[M];A=Rr.clone(z.uniforms)}else A=_.uniforms;return A}function C(_,M){let A;for(let z=0,F=u.length;z<F;z++){const V=u[z];if(V.cacheKey===M){A=V,++A.usedTimes;break}}return A===void 0&&(A=new N1(s,M,_,r),u.push(A)),A}function S(_){if(--_.usedTimes===0){const M=u.indexOf(_);u[M]=u[u.length-1],u.pop(),_.destroy()}}function w(_){l.remove(_)}function T(){l.dispose()}return{getParameters:p,getProgramCacheKey:g,getUniforms:y,acquireProgram:C,releaseProgram:S,releaseShaderCache:w,programs:u,dispose:T}}function V1(){let s=new WeakMap;function t(a){return s.has(a)}function e(a){let o=s.get(a);return o===void 0&&(o={},s.set(a,o)),o}function n(a){s.delete(a)}function i(a,o,l){s.get(a)[o]=l}function r(){s=new WeakMap}return{has:t,get:e,remove:n,update:i,dispose:r}}function G1(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.z!==t.z?s.z-t.z:s.id-t.id}function _h(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function Mh(){const s=[];let t=0;const e=[],n=[],i=[];function r(){t=0,e.length=0,n.length=0,i.length=0}function a(f,h,d,m,v,p){let g=s[t];return g===void 0?(g={id:f.id,object:f,geometry:h,material:d,groupOrder:m,renderOrder:f.renderOrder,z:v,group:p},s[t]=g):(g.id=f.id,g.object=f,g.geometry=h,g.material=d,g.groupOrder=m,g.renderOrder=f.renderOrder,g.z=v,g.group=p),t++,g}function o(f,h,d,m,v,p){const g=a(f,h,d,m,v,p);d.transmission>0?n.push(g):d.transparent===!0?i.push(g):e.push(g)}function l(f,h,d,m,v,p){const g=a(f,h,d,m,v,p);d.transmission>0?n.unshift(g):d.transparent===!0?i.unshift(g):e.unshift(g)}function c(f,h){e.length>1&&e.sort(f||G1),n.length>1&&n.sort(h||_h),i.length>1&&i.sort(h||_h)}function u(){for(let f=t,h=s.length;f<h;f++){const d=s[f];if(d.id===null)break;d.id=null,d.object=null,d.geometry=null,d.material=null,d.group=null}}return{opaque:e,transmissive:n,transparent:i,init:r,push:o,unshift:l,finish:u,sort:c}}function W1(){let s=new WeakMap;function t(n,i){const r=s.get(n);let a;return r===void 0?(a=new Mh,s.set(n,[a])):i>=r.length?(a=new Mh,r.push(a)):a=r[i],a}function e(){s=new WeakMap}return{get:t,dispose:e}}function X1(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new D,color:new Tt};break;case"SpotLight":e={position:new D,direction:new D,color:new Tt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new D,color:new Tt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new D,skyColor:new Tt,groundColor:new Tt};break;case"RectAreaLight":e={color:new Tt,position:new D,halfWidth:new D,halfHeight:new D};break}return s[t.id]=e,e}}}function q1(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Rt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Rt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Rt,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}let $1=0;function Y1(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function Z1(s){const t=new X1,e=q1(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new D);const i=new D,r=new se,a=new se;function o(c){let u=0,f=0,h=0;for(let _=0;_<9;_++)n.probe[_].set(0,0,0);let d=0,m=0,v=0,p=0,g=0,b=0,x=0,y=0,C=0,S=0,w=0;c.sort(Y1);for(let _=0,M=c.length;_<M;_++){const A=c[_],z=A.color,F=A.intensity,V=A.distance,B=A.shadow&&A.shadow.map?A.shadow.map.texture:null;if(A.isAmbientLight)u+=z.r*F,f+=z.g*F,h+=z.b*F;else if(A.isLightProbe){for(let N=0;N<9;N++)n.probe[N].addScaledVector(A.sh.coefficients[N],F);w++}else if(A.isDirectionalLight){const N=t.get(A);if(N.color.copy(A.color).multiplyScalar(A.intensity),A.castShadow){const H=A.shadow,O=e.get(A);O.shadowIntensity=H.intensity,O.shadowBias=H.bias,O.shadowNormalBias=H.normalBias,O.shadowRadius=H.radius,O.shadowMapSize=H.mapSize,n.directionalShadow[d]=O,n.directionalShadowMap[d]=B,n.directionalShadowMatrix[d]=A.shadow.matrix,b++}n.directional[d]=N,d++}else if(A.isSpotLight){const N=t.get(A);N.position.setFromMatrixPosition(A.matrixWorld),N.color.copy(z).multiplyScalar(F),N.distance=V,N.coneCos=Math.cos(A.angle),N.penumbraCos=Math.cos(A.angle*(1-A.penumbra)),N.decay=A.decay,n.spot[v]=N;const H=A.shadow;if(A.map&&(n.spotLightMap[C]=A.map,C++,H.updateMatrices(A),A.castShadow&&S++),n.spotLightMatrix[v]=H.matrix,A.castShadow){const O=e.get(A);O.shadowIntensity=H.intensity,O.shadowBias=H.bias,O.shadowNormalBias=H.normalBias,O.shadowRadius=H.radius,O.shadowMapSize=H.mapSize,n.spotShadow[v]=O,n.spotShadowMap[v]=B,y++}v++}else if(A.isRectAreaLight){const N=t.get(A);N.color.copy(z).multiplyScalar(F),N.halfWidth.set(A.width*.5,0,0),N.halfHeight.set(0,A.height*.5,0),n.rectArea[p]=N,p++}else if(A.isPointLight){const N=t.get(A);if(N.color.copy(A.color).multiplyScalar(A.intensity),N.distance=A.distance,N.decay=A.decay,A.castShadow){const H=A.shadow,O=e.get(A);O.shadowIntensity=H.intensity,O.shadowBias=H.bias,O.shadowNormalBias=H.normalBias,O.shadowRadius=H.radius,O.shadowMapSize=H.mapSize,O.shadowCameraNear=H.camera.near,O.shadowCameraFar=H.camera.far,n.pointShadow[m]=O,n.pointShadowMap[m]=B,n.pointShadowMatrix[m]=A.shadow.matrix,x++}n.point[m]=N,m++}else if(A.isHemisphereLight){const N=t.get(A);N.skyColor.copy(A.color).multiplyScalar(F),N.groundColor.copy(A.groundColor).multiplyScalar(F),n.hemi[g]=N,g++}}p>0&&(s.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Ot.LTC_FLOAT_1,n.rectAreaLTC2=Ot.LTC_FLOAT_2):(n.rectAreaLTC1=Ot.LTC_HALF_1,n.rectAreaLTC2=Ot.LTC_HALF_2)),n.ambient[0]=u,n.ambient[1]=f,n.ambient[2]=h;const T=n.hash;(T.directionalLength!==d||T.pointLength!==m||T.spotLength!==v||T.rectAreaLength!==p||T.hemiLength!==g||T.numDirectionalShadows!==b||T.numPointShadows!==x||T.numSpotShadows!==y||T.numSpotMaps!==C||T.numLightProbes!==w)&&(n.directional.length=d,n.spot.length=v,n.rectArea.length=p,n.point.length=m,n.hemi.length=g,n.directionalShadow.length=b,n.directionalShadowMap.length=b,n.pointShadow.length=x,n.pointShadowMap.length=x,n.spotShadow.length=y,n.spotShadowMap.length=y,n.directionalShadowMatrix.length=b,n.pointShadowMatrix.length=x,n.spotLightMatrix.length=y+C-S,n.spotLightMap.length=C,n.numSpotLightShadowsWithMaps=S,n.numLightProbes=w,T.directionalLength=d,T.pointLength=m,T.spotLength=v,T.rectAreaLength=p,T.hemiLength=g,T.numDirectionalShadows=b,T.numPointShadows=x,T.numSpotShadows=y,T.numSpotMaps=C,T.numLightProbes=w,n.version=$1++)}function l(c,u){let f=0,h=0,d=0,m=0,v=0;const p=u.matrixWorldInverse;for(let g=0,b=c.length;g<b;g++){const x=c[g];if(x.isDirectionalLight){const y=n.directional[f];y.direction.setFromMatrixPosition(x.matrixWorld),i.setFromMatrixPosition(x.target.matrixWorld),y.direction.sub(i),y.direction.transformDirection(p),f++}else if(x.isSpotLight){const y=n.spot[d];y.position.setFromMatrixPosition(x.matrixWorld),y.position.applyMatrix4(p),y.direction.setFromMatrixPosition(x.matrixWorld),i.setFromMatrixPosition(x.target.matrixWorld),y.direction.sub(i),y.direction.transformDirection(p),d++}else if(x.isRectAreaLight){const y=n.rectArea[m];y.position.setFromMatrixPosition(x.matrixWorld),y.position.applyMatrix4(p),a.identity(),r.copy(x.matrixWorld),r.premultiply(p),a.extractRotation(r),y.halfWidth.set(x.width*.5,0,0),y.halfHeight.set(0,x.height*.5,0),y.halfWidth.applyMatrix4(a),y.halfHeight.applyMatrix4(a),m++}else if(x.isPointLight){const y=n.point[h];y.position.setFromMatrixPosition(x.matrixWorld),y.position.applyMatrix4(p),h++}else if(x.isHemisphereLight){const y=n.hemi[v];y.direction.setFromMatrixPosition(x.matrixWorld),y.direction.transformDirection(p),v++}}}return{setup:o,setupView:l,state:n}}function Sh(s){const t=new Z1(s),e=[],n=[];function i(u){c.camera=u,e.length=0,n.length=0}function r(u){e.push(u)}function a(u){n.push(u)}function o(){t.setup(e)}function l(u){t.setupView(e,u)}const c={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:i,state:c,setupLights:o,setupLightsView:l,pushLight:r,pushShadow:a}}function K1(s){let t=new WeakMap;function e(i,r=0){const a=t.get(i);let o;return a===void 0?(o=new Sh(s),t.set(i,[o])):r>=a.length?(o=new Sh(s),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}const j1=`void main() {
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
}`;function Q1(s,t,e){let n=new ic;const i=new Rt,r=new Rt,a=new He,o=new yf({depthPacking:Fu}),l=new _f,c={},u=e.maxTextureSize,f={[Gi]:bn,[bn]:Gi,[wn]:wn},h=new Ze({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Rt},radius:{value:4}},vertexShader:j1,fragmentShader:J1}),d=h.clone();d.defines.HORIZONTAL_PASS=1;const m=new be;m.setAttribute("position",new Ue(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const v=new Kt(m,h),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=ed;let g=this.type;this.render=function(S,w,T){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||S.length===0)return;const _=s.getRenderTarget(),M=s.getActiveCubeFace(),A=s.getActiveMipmapLevel(),z=s.state;z.setBlending(Si),z.buffers.color.setClear(1,1,1,1),z.buffers.depth.setTest(!0),z.setScissorTest(!1);const F=g!==bi&&this.type===bi,V=g===bi&&this.type!==bi;for(let B=0,N=S.length;B<N;B++){const H=S[B],O=H.shadow;if(O===void 0){console.warn("THREE.WebGLShadowMap:",H,"has no shadow.");continue}if(O.autoUpdate===!1&&O.needsUpdate===!1)continue;i.copy(O.mapSize);const $=O.getFrameExtents();if(i.multiply($),r.copy(O.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(r.x=Math.floor(u/$.x),i.x=r.x*$.x,O.mapSize.x=r.x),i.y>u&&(r.y=Math.floor(u/$.y),i.y=r.y*$.y,O.mapSize.y=r.y)),O.map===null||F===!0||V===!0){const et=this.type!==bi?{minFilter:kn,magFilter:kn}:{};O.map!==null&&O.map.dispose(),O.map=new Hn(i.x,i.y,et),O.map.texture.name=H.name+".shadowMap",O.camera.updateProjectionMatrix()}s.setRenderTarget(O.map),s.clear();const q=O.getViewportCount();for(let et=0;et<q;et++){const pt=O.getViewport(et);a.set(r.x*pt.x,r.y*pt.y,r.x*pt.z,r.y*pt.w),z.viewport(a),O.updateMatrices(H,et),n=O.getFrustum(),y(w,T,O.camera,H,this.type)}O.isPointLightShadow!==!0&&this.type===bi&&b(O,T),O.needsUpdate=!1}g=this.type,p.needsUpdate=!1,s.setRenderTarget(_,M,A)};function b(S,w){const T=t.update(v);h.defines.VSM_SAMPLES!==S.blurSamples&&(h.defines.VSM_SAMPLES=S.blurSamples,d.defines.VSM_SAMPLES=S.blurSamples,h.needsUpdate=!0,d.needsUpdate=!0),S.mapPass===null&&(S.mapPass=new Hn(i.x,i.y)),h.uniforms.shadow_pass.value=S.map.texture,h.uniforms.resolution.value=S.mapSize,h.uniforms.radius.value=S.radius,s.setRenderTarget(S.mapPass),s.clear(),s.renderBufferDirect(w,null,T,h,v,null),d.uniforms.shadow_pass.value=S.mapPass.texture,d.uniforms.resolution.value=S.mapSize,d.uniforms.radius.value=S.radius,s.setRenderTarget(S.map),s.clear(),s.renderBufferDirect(w,null,T,d,v,null)}function x(S,w,T,_){let M=null;const A=T.isPointLight===!0?S.customDistanceMaterial:S.customDepthMaterial;if(A!==void 0)M=A;else if(M=T.isPointLight===!0?l:o,s.localClippingEnabled&&w.clipShadows===!0&&Array.isArray(w.clippingPlanes)&&w.clippingPlanes.length!==0||w.displacementMap&&w.displacementScale!==0||w.alphaMap&&w.alphaTest>0||w.map&&w.alphaTest>0){const z=M.uuid,F=w.uuid;let V=c[z];V===void 0&&(V={},c[z]=V);let B=V[F];B===void 0&&(B=M.clone(),V[F]=B,w.addEventListener("dispose",C)),M=B}if(M.visible=w.visible,M.wireframe=w.wireframe,_===bi?M.side=w.shadowSide!==null?w.shadowSide:w.side:M.side=w.shadowSide!==null?w.shadowSide:f[w.side],M.alphaMap=w.alphaMap,M.alphaTest=w.alphaTest,M.map=w.map,M.clipShadows=w.clipShadows,M.clippingPlanes=w.clippingPlanes,M.clipIntersection=w.clipIntersection,M.displacementMap=w.displacementMap,M.displacementScale=w.displacementScale,M.displacementBias=w.displacementBias,M.wireframeLinewidth=w.wireframeLinewidth,M.linewidth=w.linewidth,T.isPointLight===!0&&M.isMeshDistanceMaterial===!0){const z=s.properties.get(M);z.light=T}return M}function y(S,w,T,_,M){if(S.visible===!1)return;if(S.layers.test(w.layers)&&(S.isMesh||S.isLine||S.isPoints)&&(S.castShadow||S.receiveShadow&&M===bi)&&(!S.frustumCulled||n.intersectsObject(S))){S.modelViewMatrix.multiplyMatrices(T.matrixWorldInverse,S.matrixWorld);const F=t.update(S),V=S.material;if(Array.isArray(V)){const B=F.groups;for(let N=0,H=B.length;N<H;N++){const O=B[N],$=V[O.materialIndex];if($&&$.visible){const q=x(S,$,_,M);S.onBeforeShadow(s,S,w,T,F,q,O),s.renderBufferDirect(T,null,F,q,S,O),S.onAfterShadow(s,S,w,T,F,q,O)}}}else if(V.visible){const B=x(S,V,_,M);S.onBeforeShadow(s,S,w,T,F,B,null),s.renderBufferDirect(T,null,F,B,S,null),S.onAfterShadow(s,S,w,T,F,B,null)}}const z=S.children;for(let F=0,V=z.length;F<V;F++)y(z[F],w,T,_,M)}function C(S){S.target.removeEventListener("dispose",C);for(const T in c){const _=c[T],M=S.target.uuid;M in _&&(_[M].dispose(),delete _[M])}}}const tv={[Jo]:Qo,[tl]:il,[el]:sl,[Ks]:nl,[Qo]:Jo,[il]:tl,[sl]:el,[nl]:Ks};function ev(s,t){function e(){let W=!1;const wt=new He;let at=null;const ut=new He(0,0,0,0);return{setMask:function(Dt){at!==Dt&&!W&&(s.colorMask(Dt,Dt,Dt,Dt),at=Dt)},setLocked:function(Dt){W=Dt},setClear:function(Dt,gt,Bt,qt,te){te===!0&&(Dt*=qt,gt*=qt,Bt*=qt),wt.set(Dt,gt,Bt,qt),ut.equals(wt)===!1&&(s.clearColor(Dt,gt,Bt,qt),ut.copy(wt))},reset:function(){W=!1,at=null,ut.set(-1,0,0,0)}}}function n(){let W=!1,wt=!1,at=null,ut=null,Dt=null;return{setReversed:function(gt){if(wt!==gt){const Bt=t.get("EXT_clip_control");wt?Bt.clipControlEXT(Bt.LOWER_LEFT_EXT,Bt.ZERO_TO_ONE_EXT):Bt.clipControlEXT(Bt.LOWER_LEFT_EXT,Bt.NEGATIVE_ONE_TO_ONE_EXT);const qt=Dt;Dt=null,this.setClear(qt)}wt=gt},getReversed:function(){return wt},setTest:function(gt){gt?k(s.DEPTH_TEST):G(s.DEPTH_TEST)},setMask:function(gt){at!==gt&&!W&&(s.depthMask(gt),at=gt)},setFunc:function(gt){if(wt&&(gt=tv[gt]),ut!==gt){switch(gt){case Jo:s.depthFunc(s.NEVER);break;case Qo:s.depthFunc(s.ALWAYS);break;case tl:s.depthFunc(s.LESS);break;case Ks:s.depthFunc(s.LEQUAL);break;case el:s.depthFunc(s.EQUAL);break;case nl:s.depthFunc(s.GEQUAL);break;case il:s.depthFunc(s.GREATER);break;case sl:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}ut=gt}},setLocked:function(gt){W=gt},setClear:function(gt){Dt!==gt&&(wt&&(gt=1-gt),s.clearDepth(gt),Dt=gt)},reset:function(){W=!1,at=null,ut=null,Dt=null,wt=!1}}}function i(){let W=!1,wt=null,at=null,ut=null,Dt=null,gt=null,Bt=null,qt=null,te=null;return{setTest:function($t){W||($t?k(s.STENCIL_TEST):G(s.STENCIL_TEST))},setMask:function($t){wt!==$t&&!W&&(s.stencilMask($t),wt=$t)},setFunc:function($t,Fe,Je){(at!==$t||ut!==Fe||Dt!==Je)&&(s.stencilFunc($t,Fe,Je),at=$t,ut=Fe,Dt=Je)},setOp:function($t,Fe,Je){(gt!==$t||Bt!==Fe||qt!==Je)&&(s.stencilOp($t,Fe,Je),gt=$t,Bt=Fe,qt=Je)},setLocked:function($t){W=$t},setClear:function($t){te!==$t&&(s.clearStencil($t),te=$t)},reset:function(){W=!1,wt=null,at=null,ut=null,Dt=null,gt=null,Bt=null,qt=null,te=null}}}const r=new e,a=new n,o=new i,l=new WeakMap,c=new WeakMap;let u={},f={},h=new WeakMap,d=[],m=null,v=!1,p=null,g=null,b=null,x=null,y=null,C=null,S=null,w=new Tt(0,0,0),T=0,_=!1,M=null,A=null,z=null,F=null,V=null;const B=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let N=!1,H=0;const O=s.getParameter(s.VERSION);O.indexOf("WebGL")!==-1?(H=parseFloat(/^WebGL (\d)/.exec(O)[1]),N=H>=1):O.indexOf("OpenGL ES")!==-1&&(H=parseFloat(/^OpenGL ES (\d)/.exec(O)[1]),N=H>=2);let $=null,q={};const et=s.getParameter(s.SCISSOR_BOX),pt=s.getParameter(s.VIEWPORT),xt=new He().fromArray(et),U=new He().fromArray(pt);function X(W,wt,at,ut){const Dt=new Uint8Array(4),gt=s.createTexture();s.bindTexture(W,gt),s.texParameteri(W,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(W,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Bt=0;Bt<at;Bt++)W===s.TEXTURE_3D||W===s.TEXTURE_2D_ARRAY?s.texImage3D(wt,0,s.RGBA,1,1,ut,0,s.RGBA,s.UNSIGNED_BYTE,Dt):s.texImage2D(wt+Bt,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,Dt);return gt}const Q={};Q[s.TEXTURE_2D]=X(s.TEXTURE_2D,s.TEXTURE_2D,1),Q[s.TEXTURE_CUBE_MAP]=X(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),Q[s.TEXTURE_2D_ARRAY]=X(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),Q[s.TEXTURE_3D]=X(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),k(s.DEPTH_TEST),a.setFunc(Ks),ct(!1),bt(vc),k(s.CULL_FACE),L(Si);function k(W){u[W]!==!0&&(s.enable(W),u[W]=!0)}function G(W){u[W]!==!1&&(s.disable(W),u[W]=!1)}function nt(W,wt){return f[W]!==wt?(s.bindFramebuffer(W,wt),f[W]=wt,W===s.DRAW_FRAMEBUFFER&&(f[s.FRAMEBUFFER]=wt),W===s.FRAMEBUFFER&&(f[s.DRAW_FRAMEBUFFER]=wt),!0):!1}function lt(W,wt){let at=d,ut=!1;if(W){at=h.get(wt),at===void 0&&(at=[],h.set(wt,at));const Dt=W.textures;if(at.length!==Dt.length||at[0]!==s.COLOR_ATTACHMENT0){for(let gt=0,Bt=Dt.length;gt<Bt;gt++)at[gt]=s.COLOR_ATTACHMENT0+gt;at.length=Dt.length,ut=!0}}else at[0]!==s.BACK&&(at[0]=s.BACK,ut=!0);ut&&s.drawBuffers(at)}function _t(W){return m!==W?(s.useProgram(W),m=W,!0):!1}const tt={[as]:s.FUNC_ADD,[mu]:s.FUNC_SUBTRACT,[gu]:s.FUNC_REVERSE_SUBTRACT};tt[vu]=s.MIN,tt[bu]=s.MAX;const Z={[xu]:s.ZERO,[yu]:s.ONE,[_u]:s.SRC_COLOR,[Ko]:s.SRC_ALPHA,[Eu]:s.SRC_ALPHA_SATURATE,[Tu]:s.DST_COLOR,[Su]:s.DST_ALPHA,[Mu]:s.ONE_MINUS_SRC_COLOR,[jo]:s.ONE_MINUS_SRC_ALPHA,[Au]:s.ONE_MINUS_DST_COLOR,[wu]:s.ONE_MINUS_DST_ALPHA,[Cu]:s.CONSTANT_COLOR,[Ru]:s.ONE_MINUS_CONSTANT_COLOR,[Pu]:s.CONSTANT_ALPHA,[Lu]:s.ONE_MINUS_CONSTANT_ALPHA};function L(W,wt,at,ut,Dt,gt,Bt,qt,te,$t){if(W===Si){v===!0&&(G(s.BLEND),v=!1);return}if(v===!1&&(k(s.BLEND),v=!0),W!==pu){if(W!==p||$t!==_){if((g!==as||y!==as)&&(s.blendEquation(s.FUNC_ADD),g=as,y=as),$t)switch(W){case $s:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Na:s.blendFunc(s.ONE,s.ONE);break;case bc:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case xc:s.blendFuncSeparate(s.ZERO,s.SRC_COLOR,s.ZERO,s.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",W);break}else switch(W){case $s:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Na:s.blendFunc(s.SRC_ALPHA,s.ONE);break;case bc:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case xc:s.blendFunc(s.ZERO,s.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",W);break}b=null,x=null,C=null,S=null,w.set(0,0,0),T=0,p=W,_=$t}return}Dt=Dt||wt,gt=gt||at,Bt=Bt||ut,(wt!==g||Dt!==y)&&(s.blendEquationSeparate(tt[wt],tt[Dt]),g=wt,y=Dt),(at!==b||ut!==x||gt!==C||Bt!==S)&&(s.blendFuncSeparate(Z[at],Z[ut],Z[gt],Z[Bt]),b=at,x=ut,C=gt,S=Bt),(qt.equals(w)===!1||te!==T)&&(s.blendColor(qt.r,qt.g,qt.b,te),w.copy(qt),T=te),p=W,_=!1}function yt(W,wt){W.side===wn?G(s.CULL_FACE):k(s.CULL_FACE);let at=W.side===bn;wt&&(at=!at),ct(at),W.blending===$s&&W.transparent===!1?L(Si):L(W.blending,W.blendEquation,W.blendSrc,W.blendDst,W.blendEquationAlpha,W.blendSrcAlpha,W.blendDstAlpha,W.blendColor,W.blendAlpha,W.premultipliedAlpha),a.setFunc(W.depthFunc),a.setTest(W.depthTest),a.setMask(W.depthWrite),r.setMask(W.colorWrite);const ut=W.stencilWrite;o.setTest(ut),ut&&(o.setMask(W.stencilWriteMask),o.setFunc(W.stencilFunc,W.stencilRef,W.stencilFuncMask),o.setOp(W.stencilFail,W.stencilZFail,W.stencilZPass)),Vt(W.polygonOffset,W.polygonOffsetFactor,W.polygonOffsetUnits),W.alphaToCoverage===!0?k(s.SAMPLE_ALPHA_TO_COVERAGE):G(s.SAMPLE_ALPHA_TO_COVERAGE)}function ct(W){M!==W&&(W?s.frontFace(s.CW):s.frontFace(s.CCW),M=W)}function bt(W){W!==uu?(k(s.CULL_FACE),W!==A&&(W===vc?s.cullFace(s.BACK):W===fu?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):G(s.CULL_FACE),A=W}function St(W){W!==z&&(N&&s.lineWidth(W),z=W)}function Vt(W,wt,at){W?(k(s.POLYGON_OFFSET_FILL),(F!==wt||V!==at)&&(s.polygonOffset(wt,at),F=wt,V=at)):G(s.POLYGON_OFFSET_FILL)}function At(W){W?k(s.SCISSOR_TEST):G(s.SCISSOR_TEST)}function I(W){W===void 0&&(W=s.TEXTURE0+B-1),$!==W&&(s.activeTexture(W),$=W)}function E(W,wt,at){at===void 0&&($===null?at=s.TEXTURE0+B-1:at=$);let ut=q[at];ut===void 0&&(ut={type:void 0,texture:void 0},q[at]=ut),(ut.type!==W||ut.texture!==wt)&&($!==at&&(s.activeTexture(at),$=at),s.bindTexture(W,wt||Q[W]),ut.type=W,ut.texture=wt)}function j(){const W=q[$];W!==void 0&&W.type!==void 0&&(s.bindTexture(W.type,null),W.type=void 0,W.texture=void 0)}function ht(){try{s.compressedTexImage2D(...arguments)}catch(W){console.error("THREE.WebGLState:",W)}}function ft(){try{s.compressedTexImage3D(...arguments)}catch(W){console.error("THREE.WebGLState:",W)}}function it(){try{s.texSubImage2D(...arguments)}catch(W){console.error("THREE.WebGLState:",W)}}function Nt(){try{s.texSubImage3D(...arguments)}catch(W){console.error("THREE.WebGLState:",W)}}function Ct(){try{s.compressedTexSubImage2D(...arguments)}catch(W){console.error("THREE.WebGLState:",W)}}function Lt(){try{s.compressedTexSubImage3D(...arguments)}catch(W){console.error("THREE.WebGLState:",W)}}function rt(){try{s.texStorage2D(...arguments)}catch(W){console.error("THREE.WebGLState:",W)}}function K(){try{s.texStorage3D(...arguments)}catch(W){console.error("THREE.WebGLState:",W)}}function dt(){try{s.texImage2D(...arguments)}catch(W){console.error("THREE.WebGLState:",W)}}function Mt(){try{s.texImage3D(...arguments)}catch(W){console.error("THREE.WebGLState:",W)}}function vt(W){xt.equals(W)===!1&&(s.scissor(W.x,W.y,W.z,W.w),xt.copy(W))}function Et(W){U.equals(W)===!1&&(s.viewport(W.x,W.y,W.z,W.w),U.copy(W))}function Ut(W,wt){let at=c.get(wt);at===void 0&&(at=new WeakMap,c.set(wt,at));let ut=at.get(W);ut===void 0&&(ut=s.getUniformBlockIndex(wt,W.name),at.set(W,ut))}function It(W,wt){const ut=c.get(wt).get(W);l.get(wt)!==ut&&(s.uniformBlockBinding(wt,ut,W.__bindingPointIndex),l.set(wt,ut))}function Wt(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),a.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),u={},$=null,q={},f={},h=new WeakMap,d=[],m=null,v=!1,p=null,g=null,b=null,x=null,y=null,C=null,S=null,w=new Tt(0,0,0),T=0,_=!1,M=null,A=null,z=null,F=null,V=null,xt.set(0,0,s.canvas.width,s.canvas.height),U.set(0,0,s.canvas.width,s.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:k,disable:G,bindFramebuffer:nt,drawBuffers:lt,useProgram:_t,setBlending:L,setMaterial:yt,setFlipSided:ct,setCullFace:bt,setLineWidth:St,setPolygonOffset:Vt,setScissorTest:At,activeTexture:I,bindTexture:E,unbindTexture:j,compressedTexImage2D:ht,compressedTexImage3D:ft,texImage2D:dt,texImage3D:Mt,updateUBOMapping:Ut,uniformBlockBinding:It,texStorage2D:rt,texStorage3D:K,texSubImage2D:it,texSubImage3D:Nt,compressedTexSubImage2D:Ct,compressedTexSubImage3D:Lt,scissor:vt,viewport:Et,reset:Wt}}function nv(s,t,e,n,i,r,a){const o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Rt,u=new WeakMap;let f;const h=new WeakMap;let d=!1;try{d=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(I,E){return d?new OffscreenCanvas(I,E):Oa("canvas")}function v(I,E,j){let ht=1;const ft=At(I);if((ft.width>j||ft.height>j)&&(ht=j/Math.max(ft.width,ft.height)),ht<1)if(typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&I instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&I instanceof ImageBitmap||typeof VideoFrame<"u"&&I instanceof VideoFrame){const it=Math.floor(ht*ft.width),Nt=Math.floor(ht*ft.height);f===void 0&&(f=m(it,Nt));const Ct=E?m(it,Nt):f;return Ct.width=it,Ct.height=Nt,Ct.getContext("2d").drawImage(I,0,0,it,Nt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+ft.width+"x"+ft.height+") to ("+it+"x"+Nt+")."),Ct}else return"data"in I&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+ft.width+"x"+ft.height+")."),I;return I}function p(I){return I.generateMipmaps}function g(I){s.generateMipmap(I)}function b(I){return I.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:I.isWebGL3DRenderTarget?s.TEXTURE_3D:I.isWebGLArrayRenderTarget||I.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function x(I,E,j,ht,ft=!1){if(I!==null){if(s[I]!==void 0)return s[I];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+I+"'")}let it=E;if(E===s.RED&&(j===s.FLOAT&&(it=s.R32F),j===s.HALF_FLOAT&&(it=s.R16F),j===s.UNSIGNED_BYTE&&(it=s.R8)),E===s.RED_INTEGER&&(j===s.UNSIGNED_BYTE&&(it=s.R8UI),j===s.UNSIGNED_SHORT&&(it=s.R16UI),j===s.UNSIGNED_INT&&(it=s.R32UI),j===s.BYTE&&(it=s.R8I),j===s.SHORT&&(it=s.R16I),j===s.INT&&(it=s.R32I)),E===s.RG&&(j===s.FLOAT&&(it=s.RG32F),j===s.HALF_FLOAT&&(it=s.RG16F),j===s.UNSIGNED_BYTE&&(it=s.RG8)),E===s.RG_INTEGER&&(j===s.UNSIGNED_BYTE&&(it=s.RG8UI),j===s.UNSIGNED_SHORT&&(it=s.RG16UI),j===s.UNSIGNED_INT&&(it=s.RG32UI),j===s.BYTE&&(it=s.RG8I),j===s.SHORT&&(it=s.RG16I),j===s.INT&&(it=s.RG32I)),E===s.RGB_INTEGER&&(j===s.UNSIGNED_BYTE&&(it=s.RGB8UI),j===s.UNSIGNED_SHORT&&(it=s.RGB16UI),j===s.UNSIGNED_INT&&(it=s.RGB32UI),j===s.BYTE&&(it=s.RGB8I),j===s.SHORT&&(it=s.RGB16I),j===s.INT&&(it=s.RGB32I)),E===s.RGBA_INTEGER&&(j===s.UNSIGNED_BYTE&&(it=s.RGBA8UI),j===s.UNSIGNED_SHORT&&(it=s.RGBA16UI),j===s.UNSIGNED_INT&&(it=s.RGBA32UI),j===s.BYTE&&(it=s.RGBA8I),j===s.SHORT&&(it=s.RGBA16I),j===s.INT&&(it=s.RGBA32I)),E===s.RGB&&j===s.UNSIGNED_INT_5_9_9_9_REV&&(it=s.RGB9_E5),E===s.RGBA){const Nt=ft?za:pe.getTransfer(ht);j===s.FLOAT&&(it=s.RGBA32F),j===s.HALF_FLOAT&&(it=s.RGBA16F),j===s.UNSIGNED_BYTE&&(it=Nt===_e?s.SRGB8_ALPHA8:s.RGBA8),j===s.UNSIGNED_SHORT_4_4_4_4&&(it=s.RGBA4),j===s.UNSIGNED_SHORT_5_5_5_1&&(it=s.RGB5_A1)}return(it===s.R16F||it===s.R32F||it===s.RG16F||it===s.RG32F||it===s.RGBA16F||it===s.RGBA32F)&&t.get("EXT_color_buffer_float"),it}function y(I,E){let j;return I?E===null||E===us||E===Qs?j=s.DEPTH24_STENCIL8:E===li?j=s.DEPTH32F_STENCIL8:E===Cr&&(j=s.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):E===null||E===us||E===Qs?j=s.DEPTH_COMPONENT24:E===li?j=s.DEPTH_COMPONENT32F:E===Cr&&(j=s.DEPTH_COMPONENT16),j}function C(I,E){return p(I)===!0||I.isFramebufferTexture&&I.minFilter!==kn&&I.minFilter!==oi?Math.log2(Math.max(E.width,E.height))+1:I.mipmaps!==void 0&&I.mipmaps.length>0?I.mipmaps.length:I.isCompressedTexture&&Array.isArray(I.image)?E.mipmaps.length:1}function S(I){const E=I.target;E.removeEventListener("dispose",S),T(E),E.isVideoTexture&&u.delete(E)}function w(I){const E=I.target;E.removeEventListener("dispose",w),M(E)}function T(I){const E=n.get(I);if(E.__webglInit===void 0)return;const j=I.source,ht=h.get(j);if(ht){const ft=ht[E.__cacheKey];ft.usedTimes--,ft.usedTimes===0&&_(I),Object.keys(ht).length===0&&h.delete(j)}n.remove(I)}function _(I){const E=n.get(I);s.deleteTexture(E.__webglTexture);const j=I.source,ht=h.get(j);delete ht[E.__cacheKey],a.memory.textures--}function M(I){const E=n.get(I);if(I.depthTexture&&(I.depthTexture.dispose(),n.remove(I.depthTexture)),I.isWebGLCubeRenderTarget)for(let ht=0;ht<6;ht++){if(Array.isArray(E.__webglFramebuffer[ht]))for(let ft=0;ft<E.__webglFramebuffer[ht].length;ft++)s.deleteFramebuffer(E.__webglFramebuffer[ht][ft]);else s.deleteFramebuffer(E.__webglFramebuffer[ht]);E.__webglDepthbuffer&&s.deleteRenderbuffer(E.__webglDepthbuffer[ht])}else{if(Array.isArray(E.__webglFramebuffer))for(let ht=0;ht<E.__webglFramebuffer.length;ht++)s.deleteFramebuffer(E.__webglFramebuffer[ht]);else s.deleteFramebuffer(E.__webglFramebuffer);if(E.__webglDepthbuffer&&s.deleteRenderbuffer(E.__webglDepthbuffer),E.__webglMultisampledFramebuffer&&s.deleteFramebuffer(E.__webglMultisampledFramebuffer),E.__webglColorRenderbuffer)for(let ht=0;ht<E.__webglColorRenderbuffer.length;ht++)E.__webglColorRenderbuffer[ht]&&s.deleteRenderbuffer(E.__webglColorRenderbuffer[ht]);E.__webglDepthRenderbuffer&&s.deleteRenderbuffer(E.__webglDepthRenderbuffer)}const j=I.textures;for(let ht=0,ft=j.length;ht<ft;ht++){const it=n.get(j[ht]);it.__webglTexture&&(s.deleteTexture(it.__webglTexture),a.memory.textures--),n.remove(j[ht])}n.remove(I)}let A=0;function z(){A=0}function F(){const I=A;return I>=i.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+I+" texture units while this GPU supports only "+i.maxTextures),A+=1,I}function V(I){const E=[];return E.push(I.wrapS),E.push(I.wrapT),E.push(I.wrapR||0),E.push(I.magFilter),E.push(I.minFilter),E.push(I.anisotropy),E.push(I.internalFormat),E.push(I.format),E.push(I.type),E.push(I.generateMipmaps),E.push(I.premultiplyAlpha),E.push(I.flipY),E.push(I.unpackAlignment),E.push(I.colorSpace),E.join()}function B(I,E){const j=n.get(I);if(I.isVideoTexture&&St(I),I.isRenderTargetTexture===!1&&I.version>0&&j.__version!==I.version){const ht=I.image;if(ht===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(ht.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{U(j,I,E);return}}e.bindTexture(s.TEXTURE_2D,j.__webglTexture,s.TEXTURE0+E)}function N(I,E){const j=n.get(I);if(I.version>0&&j.__version!==I.version){U(j,I,E);return}e.bindTexture(s.TEXTURE_2D_ARRAY,j.__webglTexture,s.TEXTURE0+E)}function H(I,E){const j=n.get(I);if(I.version>0&&j.__version!==I.version){U(j,I,E);return}e.bindTexture(s.TEXTURE_3D,j.__webglTexture,s.TEXTURE0+E)}function O(I,E){const j=n.get(I);if(I.version>0&&j.__version!==I.version){X(j,I,E);return}e.bindTexture(s.TEXTURE_CUBE_MAP,j.__webglTexture,s.TEXTURE0+E)}const $={[ol]:s.REPEAT,[hs]:s.CLAMP_TO_EDGE,[ll]:s.MIRRORED_REPEAT},q={[kn]:s.NEAREST,[Iu]:s.NEAREST_MIPMAP_NEAREST,[zr]:s.NEAREST_MIPMAP_LINEAR,[oi]:s.LINEAR,[no]:s.LINEAR_MIPMAP_NEAREST,[ds]:s.LINEAR_MIPMAP_LINEAR},et={[zu]:s.NEVER,[Wu]:s.ALWAYS,[Bu]:s.LESS,[_d]:s.LEQUAL,[Ou]:s.EQUAL,[Gu]:s.GEQUAL,[Hu]:s.GREATER,[Vu]:s.NOTEQUAL};function pt(I,E){if(E.type===li&&t.has("OES_texture_float_linear")===!1&&(E.magFilter===oi||E.magFilter===no||E.magFilter===zr||E.magFilter===ds||E.minFilter===oi||E.minFilter===no||E.minFilter===zr||E.minFilter===ds)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(I,s.TEXTURE_WRAP_S,$[E.wrapS]),s.texParameteri(I,s.TEXTURE_WRAP_T,$[E.wrapT]),(I===s.TEXTURE_3D||I===s.TEXTURE_2D_ARRAY)&&s.texParameteri(I,s.TEXTURE_WRAP_R,$[E.wrapR]),s.texParameteri(I,s.TEXTURE_MAG_FILTER,q[E.magFilter]),s.texParameteri(I,s.TEXTURE_MIN_FILTER,q[E.minFilter]),E.compareFunction&&(s.texParameteri(I,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(I,s.TEXTURE_COMPARE_FUNC,et[E.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(E.magFilter===kn||E.minFilter!==zr&&E.minFilter!==ds||E.type===li&&t.has("OES_texture_float_linear")===!1)return;if(E.anisotropy>1||n.get(E).__currentAnisotropy){const j=t.get("EXT_texture_filter_anisotropic");s.texParameterf(I,j.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(E.anisotropy,i.getMaxAnisotropy())),n.get(E).__currentAnisotropy=E.anisotropy}}}function xt(I,E){let j=!1;I.__webglInit===void 0&&(I.__webglInit=!0,E.addEventListener("dispose",S));const ht=E.source;let ft=h.get(ht);ft===void 0&&(ft={},h.set(ht,ft));const it=V(E);if(it!==I.__cacheKey){ft[it]===void 0&&(ft[it]={texture:s.createTexture(),usedTimes:0},a.memory.textures++,j=!0),ft[it].usedTimes++;const Nt=ft[I.__cacheKey];Nt!==void 0&&(ft[I.__cacheKey].usedTimes--,Nt.usedTimes===0&&_(E)),I.__cacheKey=it,I.__webglTexture=ft[it].texture}return j}function U(I,E,j){let ht=s.TEXTURE_2D;(E.isDataArrayTexture||E.isCompressedArrayTexture)&&(ht=s.TEXTURE_2D_ARRAY),E.isData3DTexture&&(ht=s.TEXTURE_3D);const ft=xt(I,E),it=E.source;e.bindTexture(ht,I.__webglTexture,s.TEXTURE0+j);const Nt=n.get(it);if(it.version!==Nt.__version||ft===!0){e.activeTexture(s.TEXTURE0+j);const Ct=pe.getPrimaries(pe.workingColorSpace),Lt=E.colorSpace===zi?null:pe.getPrimaries(E.colorSpace),rt=E.colorSpace===zi||Ct===Lt?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,E.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,E.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,rt);let K=v(E.image,!1,i.maxTextureSize);K=Vt(E,K);const dt=r.convert(E.format,E.colorSpace),Mt=r.convert(E.type);let vt=x(E.internalFormat,dt,Mt,E.colorSpace,E.isVideoTexture);pt(ht,E);let Et;const Ut=E.mipmaps,It=E.isVideoTexture!==!0,Wt=Nt.__version===void 0||ft===!0,W=it.dataReady,wt=C(E,K);if(E.isDepthTexture)vt=y(E.format===tr,E.type),Wt&&(It?e.texStorage2D(s.TEXTURE_2D,1,vt,K.width,K.height):e.texImage2D(s.TEXTURE_2D,0,vt,K.width,K.height,0,dt,Mt,null));else if(E.isDataTexture)if(Ut.length>0){It&&Wt&&e.texStorage2D(s.TEXTURE_2D,wt,vt,Ut[0].width,Ut[0].height);for(let at=0,ut=Ut.length;at<ut;at++)Et=Ut[at],It?W&&e.texSubImage2D(s.TEXTURE_2D,at,0,0,Et.width,Et.height,dt,Mt,Et.data):e.texImage2D(s.TEXTURE_2D,at,vt,Et.width,Et.height,0,dt,Mt,Et.data);E.generateMipmaps=!1}else It?(Wt&&e.texStorage2D(s.TEXTURE_2D,wt,vt,K.width,K.height),W&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,K.width,K.height,dt,Mt,K.data)):e.texImage2D(s.TEXTURE_2D,0,vt,K.width,K.height,0,dt,Mt,K.data);else if(E.isCompressedTexture)if(E.isCompressedArrayTexture){It&&Wt&&e.texStorage3D(s.TEXTURE_2D_ARRAY,wt,vt,Ut[0].width,Ut[0].height,K.depth);for(let at=0,ut=Ut.length;at<ut;at++)if(Et=Ut[at],E.format!==ei)if(dt!==null)if(It){if(W)if(E.layerUpdates.size>0){const Dt=Qc(Et.width,Et.height,E.format,E.type);for(const gt of E.layerUpdates){const Bt=Et.data.subarray(gt*Dt/Et.data.BYTES_PER_ELEMENT,(gt+1)*Dt/Et.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,at,0,0,gt,Et.width,Et.height,1,dt,Bt)}E.clearLayerUpdates()}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,at,0,0,0,Et.width,Et.height,K.depth,dt,Et.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,at,vt,Et.width,Et.height,K.depth,0,Et.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else It?W&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,at,0,0,0,Et.width,Et.height,K.depth,dt,Mt,Et.data):e.texImage3D(s.TEXTURE_2D_ARRAY,at,vt,Et.width,Et.height,K.depth,0,dt,Mt,Et.data)}else{It&&Wt&&e.texStorage2D(s.TEXTURE_2D,wt,vt,Ut[0].width,Ut[0].height);for(let at=0,ut=Ut.length;at<ut;at++)Et=Ut[at],E.format!==ei?dt!==null?It?W&&e.compressedTexSubImage2D(s.TEXTURE_2D,at,0,0,Et.width,Et.height,dt,Et.data):e.compressedTexImage2D(s.TEXTURE_2D,at,vt,Et.width,Et.height,0,Et.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):It?W&&e.texSubImage2D(s.TEXTURE_2D,at,0,0,Et.width,Et.height,dt,Mt,Et.data):e.texImage2D(s.TEXTURE_2D,at,vt,Et.width,Et.height,0,dt,Mt,Et.data)}else if(E.isDataArrayTexture)if(It){if(Wt&&e.texStorage3D(s.TEXTURE_2D_ARRAY,wt,vt,K.width,K.height,K.depth),W)if(E.layerUpdates.size>0){const at=Qc(K.width,K.height,E.format,E.type);for(const ut of E.layerUpdates){const Dt=K.data.subarray(ut*at/K.data.BYTES_PER_ELEMENT,(ut+1)*at/K.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,ut,K.width,K.height,1,dt,Mt,Dt)}E.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,K.width,K.height,K.depth,dt,Mt,K.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,vt,K.width,K.height,K.depth,0,dt,Mt,K.data);else if(E.isData3DTexture)It?(Wt&&e.texStorage3D(s.TEXTURE_3D,wt,vt,K.width,K.height,K.depth),W&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,K.width,K.height,K.depth,dt,Mt,K.data)):e.texImage3D(s.TEXTURE_3D,0,vt,K.width,K.height,K.depth,0,dt,Mt,K.data);else if(E.isFramebufferTexture){if(Wt)if(It)e.texStorage2D(s.TEXTURE_2D,wt,vt,K.width,K.height);else{let at=K.width,ut=K.height;for(let Dt=0;Dt<wt;Dt++)e.texImage2D(s.TEXTURE_2D,Dt,vt,at,ut,0,dt,Mt,null),at>>=1,ut>>=1}}else if(Ut.length>0){if(It&&Wt){const at=At(Ut[0]);e.texStorage2D(s.TEXTURE_2D,wt,vt,at.width,at.height)}for(let at=0,ut=Ut.length;at<ut;at++)Et=Ut[at],It?W&&e.texSubImage2D(s.TEXTURE_2D,at,0,0,dt,Mt,Et):e.texImage2D(s.TEXTURE_2D,at,vt,dt,Mt,Et);E.generateMipmaps=!1}else if(It){if(Wt){const at=At(K);e.texStorage2D(s.TEXTURE_2D,wt,vt,at.width,at.height)}W&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,dt,Mt,K)}else e.texImage2D(s.TEXTURE_2D,0,vt,dt,Mt,K);p(E)&&g(ht),Nt.__version=it.version,E.onUpdate&&E.onUpdate(E)}I.__version=E.version}function X(I,E,j){if(E.image.length!==6)return;const ht=xt(I,E),ft=E.source;e.bindTexture(s.TEXTURE_CUBE_MAP,I.__webglTexture,s.TEXTURE0+j);const it=n.get(ft);if(ft.version!==it.__version||ht===!0){e.activeTexture(s.TEXTURE0+j);const Nt=pe.getPrimaries(pe.workingColorSpace),Ct=E.colorSpace===zi?null:pe.getPrimaries(E.colorSpace),Lt=E.colorSpace===zi||Nt===Ct?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,E.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,E.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,Lt);const rt=E.isCompressedTexture||E.image[0].isCompressedTexture,K=E.image[0]&&E.image[0].isDataTexture,dt=[];for(let ut=0;ut<6;ut++)!rt&&!K?dt[ut]=v(E.image[ut],!0,i.maxCubemapSize):dt[ut]=K?E.image[ut].image:E.image[ut],dt[ut]=Vt(E,dt[ut]);const Mt=dt[0],vt=r.convert(E.format,E.colorSpace),Et=r.convert(E.type),Ut=x(E.internalFormat,vt,Et,E.colorSpace),It=E.isVideoTexture!==!0,Wt=it.__version===void 0||ht===!0,W=ft.dataReady;let wt=C(E,Mt);pt(s.TEXTURE_CUBE_MAP,E);let at;if(rt){It&&Wt&&e.texStorage2D(s.TEXTURE_CUBE_MAP,wt,Ut,Mt.width,Mt.height);for(let ut=0;ut<6;ut++){at=dt[ut].mipmaps;for(let Dt=0;Dt<at.length;Dt++){const gt=at[Dt];E.format!==ei?vt!==null?It?W&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ut,Dt,0,0,gt.width,gt.height,vt,gt.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ut,Dt,Ut,gt.width,gt.height,0,gt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):It?W&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ut,Dt,0,0,gt.width,gt.height,vt,Et,gt.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ut,Dt,Ut,gt.width,gt.height,0,vt,Et,gt.data)}}}else{if(at=E.mipmaps,It&&Wt){at.length>0&&wt++;const ut=At(dt[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,wt,Ut,ut.width,ut.height)}for(let ut=0;ut<6;ut++)if(K){It?W&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ut,0,0,0,dt[ut].width,dt[ut].height,vt,Et,dt[ut].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ut,0,Ut,dt[ut].width,dt[ut].height,0,vt,Et,dt[ut].data);for(let Dt=0;Dt<at.length;Dt++){const Bt=at[Dt].image[ut].image;It?W&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ut,Dt+1,0,0,Bt.width,Bt.height,vt,Et,Bt.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ut,Dt+1,Ut,Bt.width,Bt.height,0,vt,Et,Bt.data)}}else{It?W&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ut,0,0,0,vt,Et,dt[ut]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ut,0,Ut,vt,Et,dt[ut]);for(let Dt=0;Dt<at.length;Dt++){const gt=at[Dt];It?W&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ut,Dt+1,0,0,vt,Et,gt.image[ut]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ut,Dt+1,Ut,vt,Et,gt.image[ut])}}}p(E)&&g(s.TEXTURE_CUBE_MAP),it.__version=ft.version,E.onUpdate&&E.onUpdate(E)}I.__version=E.version}function Q(I,E,j,ht,ft,it){const Nt=r.convert(j.format,j.colorSpace),Ct=r.convert(j.type),Lt=x(j.internalFormat,Nt,Ct,j.colorSpace),rt=n.get(E),K=n.get(j);if(K.__renderTarget=E,!rt.__hasExternalTextures){const dt=Math.max(1,E.width>>it),Mt=Math.max(1,E.height>>it);ft===s.TEXTURE_3D||ft===s.TEXTURE_2D_ARRAY?e.texImage3D(ft,it,Lt,dt,Mt,E.depth,0,Nt,Ct,null):e.texImage2D(ft,it,Lt,dt,Mt,0,Nt,Ct,null)}e.bindFramebuffer(s.FRAMEBUFFER,I),bt(E)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,ht,ft,K.__webglTexture,0,ct(E)):(ft===s.TEXTURE_2D||ft>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&ft<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,ht,ft,K.__webglTexture,it),e.bindFramebuffer(s.FRAMEBUFFER,null)}function k(I,E,j){if(s.bindRenderbuffer(s.RENDERBUFFER,I),E.depthBuffer){const ht=E.depthTexture,ft=ht&&ht.isDepthTexture?ht.type:null,it=y(E.stencilBuffer,ft),Nt=E.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,Ct=ct(E);bt(E)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,Ct,it,E.width,E.height):j?s.renderbufferStorageMultisample(s.RENDERBUFFER,Ct,it,E.width,E.height):s.renderbufferStorage(s.RENDERBUFFER,it,E.width,E.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,Nt,s.RENDERBUFFER,I)}else{const ht=E.textures;for(let ft=0;ft<ht.length;ft++){const it=ht[ft],Nt=r.convert(it.format,it.colorSpace),Ct=r.convert(it.type),Lt=x(it.internalFormat,Nt,Ct,it.colorSpace),rt=ct(E);j&&bt(E)===!1?s.renderbufferStorageMultisample(s.RENDERBUFFER,rt,Lt,E.width,E.height):bt(E)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,rt,Lt,E.width,E.height):s.renderbufferStorage(s.RENDERBUFFER,Lt,E.width,E.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function G(I,E){if(E&&E.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(s.FRAMEBUFFER,I),!(E.depthTexture&&E.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const ht=n.get(E.depthTexture);ht.__renderTarget=E,(!ht.__webglTexture||E.depthTexture.image.width!==E.width||E.depthTexture.image.height!==E.height)&&(E.depthTexture.image.width=E.width,E.depthTexture.image.height=E.height,E.depthTexture.needsUpdate=!0),B(E.depthTexture,0);const ft=ht.__webglTexture,it=ct(E);if(E.depthTexture.format===Ys)bt(E)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,ft,0,it):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,ft,0);else if(E.depthTexture.format===tr)bt(E)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,ft,0,it):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,ft,0);else throw new Error("Unknown depthTexture format")}function nt(I){const E=n.get(I),j=I.isWebGLCubeRenderTarget===!0;if(E.__boundDepthTexture!==I.depthTexture){const ht=I.depthTexture;if(E.__depthDisposeCallback&&E.__depthDisposeCallback(),ht){const ft=()=>{delete E.__boundDepthTexture,delete E.__depthDisposeCallback,ht.removeEventListener("dispose",ft)};ht.addEventListener("dispose",ft),E.__depthDisposeCallback=ft}E.__boundDepthTexture=ht}if(I.depthTexture&&!E.__autoAllocateDepthBuffer){if(j)throw new Error("target.depthTexture not supported in Cube render targets");G(E.__webglFramebuffer,I)}else if(j){E.__webglDepthbuffer=[];for(let ht=0;ht<6;ht++)if(e.bindFramebuffer(s.FRAMEBUFFER,E.__webglFramebuffer[ht]),E.__webglDepthbuffer[ht]===void 0)E.__webglDepthbuffer[ht]=s.createRenderbuffer(),k(E.__webglDepthbuffer[ht],I,!1);else{const ft=I.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,it=E.__webglDepthbuffer[ht];s.bindRenderbuffer(s.RENDERBUFFER,it),s.framebufferRenderbuffer(s.FRAMEBUFFER,ft,s.RENDERBUFFER,it)}}else if(e.bindFramebuffer(s.FRAMEBUFFER,E.__webglFramebuffer),E.__webglDepthbuffer===void 0)E.__webglDepthbuffer=s.createRenderbuffer(),k(E.__webglDepthbuffer,I,!1);else{const ht=I.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,ft=E.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,ft),s.framebufferRenderbuffer(s.FRAMEBUFFER,ht,s.RENDERBUFFER,ft)}e.bindFramebuffer(s.FRAMEBUFFER,null)}function lt(I,E,j){const ht=n.get(I);E!==void 0&&Q(ht.__webglFramebuffer,I,I.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),j!==void 0&&nt(I)}function _t(I){const E=I.texture,j=n.get(I),ht=n.get(E);I.addEventListener("dispose",w);const ft=I.textures,it=I.isWebGLCubeRenderTarget===!0,Nt=ft.length>1;if(Nt||(ht.__webglTexture===void 0&&(ht.__webglTexture=s.createTexture()),ht.__version=E.version,a.memory.textures++),it){j.__webglFramebuffer=[];for(let Ct=0;Ct<6;Ct++)if(E.mipmaps&&E.mipmaps.length>0){j.__webglFramebuffer[Ct]=[];for(let Lt=0;Lt<E.mipmaps.length;Lt++)j.__webglFramebuffer[Ct][Lt]=s.createFramebuffer()}else j.__webglFramebuffer[Ct]=s.createFramebuffer()}else{if(E.mipmaps&&E.mipmaps.length>0){j.__webglFramebuffer=[];for(let Ct=0;Ct<E.mipmaps.length;Ct++)j.__webglFramebuffer[Ct]=s.createFramebuffer()}else j.__webglFramebuffer=s.createFramebuffer();if(Nt)for(let Ct=0,Lt=ft.length;Ct<Lt;Ct++){const rt=n.get(ft[Ct]);rt.__webglTexture===void 0&&(rt.__webglTexture=s.createTexture(),a.memory.textures++)}if(I.samples>0&&bt(I)===!1){j.__webglMultisampledFramebuffer=s.createFramebuffer(),j.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,j.__webglMultisampledFramebuffer);for(let Ct=0;Ct<ft.length;Ct++){const Lt=ft[Ct];j.__webglColorRenderbuffer[Ct]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,j.__webglColorRenderbuffer[Ct]);const rt=r.convert(Lt.format,Lt.colorSpace),K=r.convert(Lt.type),dt=x(Lt.internalFormat,rt,K,Lt.colorSpace,I.isXRRenderTarget===!0),Mt=ct(I);s.renderbufferStorageMultisample(s.RENDERBUFFER,Mt,dt,I.width,I.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+Ct,s.RENDERBUFFER,j.__webglColorRenderbuffer[Ct])}s.bindRenderbuffer(s.RENDERBUFFER,null),I.depthBuffer&&(j.__webglDepthRenderbuffer=s.createRenderbuffer(),k(j.__webglDepthRenderbuffer,I,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if(it){e.bindTexture(s.TEXTURE_CUBE_MAP,ht.__webglTexture),pt(s.TEXTURE_CUBE_MAP,E);for(let Ct=0;Ct<6;Ct++)if(E.mipmaps&&E.mipmaps.length>0)for(let Lt=0;Lt<E.mipmaps.length;Lt++)Q(j.__webglFramebuffer[Ct][Lt],I,E,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+Ct,Lt);else Q(j.__webglFramebuffer[Ct],I,E,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+Ct,0);p(E)&&g(s.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(Nt){for(let Ct=0,Lt=ft.length;Ct<Lt;Ct++){const rt=ft[Ct],K=n.get(rt);e.bindTexture(s.TEXTURE_2D,K.__webglTexture),pt(s.TEXTURE_2D,rt),Q(j.__webglFramebuffer,I,rt,s.COLOR_ATTACHMENT0+Ct,s.TEXTURE_2D,0),p(rt)&&g(s.TEXTURE_2D)}e.unbindTexture()}else{let Ct=s.TEXTURE_2D;if((I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(Ct=I.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(Ct,ht.__webglTexture),pt(Ct,E),E.mipmaps&&E.mipmaps.length>0)for(let Lt=0;Lt<E.mipmaps.length;Lt++)Q(j.__webglFramebuffer[Lt],I,E,s.COLOR_ATTACHMENT0,Ct,Lt);else Q(j.__webglFramebuffer,I,E,s.COLOR_ATTACHMENT0,Ct,0);p(E)&&g(Ct),e.unbindTexture()}I.depthBuffer&&nt(I)}function tt(I){const E=I.textures;for(let j=0,ht=E.length;j<ht;j++){const ft=E[j];if(p(ft)){const it=b(I),Nt=n.get(ft).__webglTexture;e.bindTexture(it,Nt),g(it),e.unbindTexture()}}}const Z=[],L=[];function yt(I){if(I.samples>0){if(bt(I)===!1){const E=I.textures,j=I.width,ht=I.height;let ft=s.COLOR_BUFFER_BIT;const it=I.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,Nt=n.get(I),Ct=E.length>1;if(Ct)for(let Lt=0;Lt<E.length;Lt++)e.bindFramebuffer(s.FRAMEBUFFER,Nt.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+Lt,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,Nt.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+Lt,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,Nt.__webglMultisampledFramebuffer),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,Nt.__webglFramebuffer);for(let Lt=0;Lt<E.length;Lt++){if(I.resolveDepthBuffer&&(I.depthBuffer&&(ft|=s.DEPTH_BUFFER_BIT),I.stencilBuffer&&I.resolveStencilBuffer&&(ft|=s.STENCIL_BUFFER_BIT)),Ct){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,Nt.__webglColorRenderbuffer[Lt]);const rt=n.get(E[Lt]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,rt,0)}s.blitFramebuffer(0,0,j,ht,0,0,j,ht,ft,s.NEAREST),l===!0&&(Z.length=0,L.length=0,Z.push(s.COLOR_ATTACHMENT0+Lt),I.depthBuffer&&I.resolveDepthBuffer===!1&&(Z.push(it),L.push(it),s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,L)),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,Z))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),Ct)for(let Lt=0;Lt<E.length;Lt++){e.bindFramebuffer(s.FRAMEBUFFER,Nt.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+Lt,s.RENDERBUFFER,Nt.__webglColorRenderbuffer[Lt]);const rt=n.get(E[Lt]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,Nt.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+Lt,s.TEXTURE_2D,rt,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,Nt.__webglMultisampledFramebuffer)}else if(I.depthBuffer&&I.resolveDepthBuffer===!1&&l){const E=I.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[E])}}}function ct(I){return Math.min(i.maxSamples,I.samples)}function bt(I){const E=n.get(I);return I.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&E.__useRenderToTexture!==!1}function St(I){const E=a.render.frame;u.get(I)!==E&&(u.set(I,E),I.update())}function Vt(I,E){const j=I.colorSpace,ht=I.format,ft=I.type;return I.isCompressedTexture===!0||I.isVideoTexture===!0||j!==er&&j!==zi&&(pe.getTransfer(j)===_e?(ht!==ei||ft!==Ti)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",j)),E}function At(I){return typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement?(c.width=I.naturalWidth||I.width,c.height=I.naturalHeight||I.height):typeof VideoFrame<"u"&&I instanceof VideoFrame?(c.width=I.displayWidth,c.height=I.displayHeight):(c.width=I.width,c.height=I.height),c}this.allocateTextureUnit=F,this.resetTextureUnits=z,this.setTexture2D=B,this.setTexture2DArray=N,this.setTexture3D=H,this.setTextureCube=O,this.rebindTextures=lt,this.setupRenderTarget=_t,this.updateRenderTargetMipmap=tt,this.updateMultisampleRenderTarget=yt,this.setupDepthRenderbuffer=nt,this.setupFrameBufferTexture=Q,this.useMultisampledRTT=bt}function iv(s,t){function e(n,i=zi){let r;const a=pe.getTransfer(i);if(n===Ti)return s.UNSIGNED_BYTE;if(n===$l)return s.UNSIGNED_SHORT_4_4_4_4;if(n===Yl)return s.UNSIGNED_SHORT_5_5_5_1;if(n===fd)return s.UNSIGNED_INT_5_9_9_9_REV;if(n===dd)return s.BYTE;if(n===ud)return s.SHORT;if(n===Cr)return s.UNSIGNED_SHORT;if(n===ql)return s.INT;if(n===us)return s.UNSIGNED_INT;if(n===li)return s.FLOAT;if(n===ci)return s.HALF_FLOAT;if(n===pd)return s.ALPHA;if(n===md)return s.RGB;if(n===ei)return s.RGBA;if(n===gd)return s.LUMINANCE;if(n===vd)return s.LUMINANCE_ALPHA;if(n===Ys)return s.DEPTH_COMPONENT;if(n===tr)return s.DEPTH_STENCIL;if(n===Zl)return s.RED;if(n===Kl)return s.RED_INTEGER;if(n===bd)return s.RG;if(n===jl)return s.RG_INTEGER;if(n===Jl)return s.RGBA_INTEGER;if(n===La||n===ka||n===Da||n===Ia)if(a===_e)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===La)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===ka)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Da)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Ia)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===La)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===ka)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Da)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Ia)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===cl||n===hl||n===dl||n===ul)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===cl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===hl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===dl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===ul)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===fl||n===pl||n===ml)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===fl||n===pl)return a===_e?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===ml)return a===_e?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===gl||n===vl||n===bl||n===xl||n===yl||n===_l||n===Ml||n===Sl||n===wl||n===Tl||n===Al||n===El||n===Cl||n===Rl)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===gl)return a===_e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===vl)return a===_e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===bl)return a===_e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===xl)return a===_e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===yl)return a===_e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===_l)return a===_e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Ml)return a===_e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Sl)return a===_e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===wl)return a===_e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Tl)return a===_e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Al)return a===_e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===El)return a===_e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Cl)return a===_e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Rl)return a===_e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Ua||n===Pl||n===Ll)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Ua)return a===_e?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Pl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Ll)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===xd||n===kl||n===Dl||n===Il)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===Ua)return r.COMPRESSED_RED_RGTC1_EXT;if(n===kl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Dl)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Il)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Qs?s.UNSIGNED_INT_24_8:s[n]!==void 0?s[n]:null}return{convert:e}}const sv=`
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

}`;class av{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,n){if(this.texture===null){const i=new xn,r=t.properties.get(i);r.__webglTexture=e.texture,(e.depthNear!==n.depthNear||e.depthFar!==n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,n=new Ze({vertexShader:sv,fragmentShader:rv,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Kt(new Ur(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class ov extends rr{constructor(t,e){super();const n=this;let i=null,r=1,a=null,o="local-floor",l=1,c=null,u=null,f=null,h=null,d=null,m=null;const v=new av,p=e.getContextAttributes();let g=null,b=null;const x=[],y=[],C=new Rt;let S=null;const w=new Pn;w.viewport=new He;const T=new Pn;T.viewport=new He;const _=[w,T],M=new Ef;let A=null,z=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(U){let X=x[U];return X===void 0&&(X=new So,x[U]=X),X.getTargetRaySpace()},this.getControllerGrip=function(U){let X=x[U];return X===void 0&&(X=new So,x[U]=X),X.getGripSpace()},this.getHand=function(U){let X=x[U];return X===void 0&&(X=new So,x[U]=X),X.getHandSpace()};function F(U){const X=y.indexOf(U.inputSource);if(X===-1)return;const Q=x[X];Q!==void 0&&(Q.update(U.inputSource,U.frame,c||a),Q.dispatchEvent({type:U.type,data:U.inputSource}))}function V(){i.removeEventListener("select",F),i.removeEventListener("selectstart",F),i.removeEventListener("selectend",F),i.removeEventListener("squeeze",F),i.removeEventListener("squeezestart",F),i.removeEventListener("squeezeend",F),i.removeEventListener("end",V),i.removeEventListener("inputsourceschange",B);for(let U=0;U<x.length;U++){const X=y[U];X!==null&&(y[U]=null,x[U].disconnect(X))}A=null,z=null,v.reset(),t.setRenderTarget(g),d=null,h=null,f=null,i=null,b=null,xt.stop(),n.isPresenting=!1,t.setPixelRatio(S),t.setSize(C.width,C.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(U){r=U,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(U){o=U,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(U){c=U},this.getBaseLayer=function(){return h!==null?h:d},this.getBinding=function(){return f},this.getFrame=function(){return m},this.getSession=function(){return i},this.setSession=async function(U){if(i=U,i!==null){if(g=t.getRenderTarget(),i.addEventListener("select",F),i.addEventListener("selectstart",F),i.addEventListener("selectend",F),i.addEventListener("squeeze",F),i.addEventListener("squeezestart",F),i.addEventListener("squeezeend",F),i.addEventListener("end",V),i.addEventListener("inputsourceschange",B),p.xrCompatible!==!0&&await e.makeXRCompatible(),S=t.getPixelRatio(),t.getSize(C),typeof XRWebGLBinding<"u"&&"createProjectionLayer"in XRWebGLBinding.prototype){let Q=null,k=null,G=null;p.depth&&(G=p.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,Q=p.stencil?tr:Ys,k=p.stencil?Qs:us);const nt={colorFormat:e.RGBA8,depthFormat:G,scaleFactor:r};f=new XRWebGLBinding(i,e),h=f.createProjectionLayer(nt),i.updateRenderState({layers:[h]}),t.setPixelRatio(1),t.setSize(h.textureWidth,h.textureHeight,!1),b=new Hn(h.textureWidth,h.textureHeight,{format:ei,type:Ti,depthTexture:new Dd(h.textureWidth,h.textureHeight,k,void 0,void 0,void 0,void 0,void 0,void 0,Q),stencilBuffer:p.stencil,colorSpace:t.outputColorSpace,samples:p.antialias?4:0,resolveDepthBuffer:h.ignoreDepthValues===!1,resolveStencilBuffer:h.ignoreDepthValues===!1})}else{const Q={antialias:p.antialias,alpha:!0,depth:p.depth,stencil:p.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(i,e,Q),i.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),b=new Hn(d.framebufferWidth,d.framebufferHeight,{format:ei,type:Ti,colorSpace:t.outputColorSpace,stencilBuffer:p.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await i.requestReferenceSpace(o),xt.setContext(i),xt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return v.getDepthTexture()};function B(U){for(let X=0;X<U.removed.length;X++){const Q=U.removed[X],k=y.indexOf(Q);k>=0&&(y[k]=null,x[k].disconnect(Q))}for(let X=0;X<U.added.length;X++){const Q=U.added[X];let k=y.indexOf(Q);if(k===-1){for(let nt=0;nt<x.length;nt++)if(nt>=y.length){y.push(Q),k=nt;break}else if(y[nt]===null){y[nt]=Q,k=nt;break}if(k===-1)break}const G=x[k];G&&G.connect(Q)}}const N=new D,H=new D;function O(U,X,Q){N.setFromMatrixPosition(X.matrixWorld),H.setFromMatrixPosition(Q.matrixWorld);const k=N.distanceTo(H),G=X.projectionMatrix.elements,nt=Q.projectionMatrix.elements,lt=G[14]/(G[10]-1),_t=G[14]/(G[10]+1),tt=(G[9]+1)/G[5],Z=(G[9]-1)/G[5],L=(G[8]-1)/G[0],yt=(nt[8]+1)/nt[0],ct=lt*L,bt=lt*yt,St=k/(-L+yt),Vt=St*-L;if(X.matrixWorld.decompose(U.position,U.quaternion,U.scale),U.translateX(Vt),U.translateZ(St),U.matrixWorld.compose(U.position,U.quaternion,U.scale),U.matrixWorldInverse.copy(U.matrixWorld).invert(),G[10]===-1)U.projectionMatrix.copy(X.projectionMatrix),U.projectionMatrixInverse.copy(X.projectionMatrixInverse);else{const At=lt+St,I=_t+St,E=ct-Vt,j=bt+(k-Vt),ht=tt*_t/I*At,ft=Z*_t/I*At;U.projectionMatrix.makePerspective(E,j,ht,ft,At,I),U.projectionMatrixInverse.copy(U.projectionMatrix).invert()}}function $(U,X){X===null?U.matrixWorld.copy(U.matrix):U.matrixWorld.multiplyMatrices(X.matrixWorld,U.matrix),U.matrixWorldInverse.copy(U.matrixWorld).invert()}this.updateCamera=function(U){if(i===null)return;let X=U.near,Q=U.far;v.texture!==null&&(v.depthNear>0&&(X=v.depthNear),v.depthFar>0&&(Q=v.depthFar)),M.near=T.near=w.near=X,M.far=T.far=w.far=Q,(A!==M.near||z!==M.far)&&(i.updateRenderState({depthNear:M.near,depthFar:M.far}),A=M.near,z=M.far),w.layers.mask=U.layers.mask|2,T.layers.mask=U.layers.mask|4,M.layers.mask=w.layers.mask|T.layers.mask;const k=U.parent,G=M.cameras;$(M,k);for(let nt=0;nt<G.length;nt++)$(G[nt],k);G.length===2?O(M,w,T):M.projectionMatrix.copy(w.projectionMatrix),q(U,M,k)};function q(U,X,Q){Q===null?U.matrix.copy(X.matrixWorld):(U.matrix.copy(Q.matrixWorld),U.matrix.invert(),U.matrix.multiply(X.matrixWorld)),U.matrix.decompose(U.position,U.quaternion,U.scale),U.updateMatrixWorld(!0),U.projectionMatrix.copy(X.projectionMatrix),U.projectionMatrixInverse.copy(X.projectionMatrixInverse),U.isPerspectiveCamera&&(U.fov=nr*2*Math.atan(1/U.projectionMatrix.elements[5]),U.zoom=1)}this.getCamera=function(){return M},this.getFoveation=function(){if(!(h===null&&d===null))return l},this.setFoveation=function(U){l=U,h!==null&&(h.fixedFoveation=U),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=U)},this.hasDepthSensing=function(){return v.texture!==null},this.getDepthSensingMesh=function(){return v.getMesh(M)};let et=null;function pt(U,X){if(u=X.getViewerPose(c||a),m=X,u!==null){const Q=u.views;d!==null&&(t.setRenderTargetFramebuffer(b,d.framebuffer),t.setRenderTarget(b));let k=!1;Q.length!==M.cameras.length&&(M.cameras.length=0,k=!0);for(let lt=0;lt<Q.length;lt++){const _t=Q[lt];let tt=null;if(d!==null)tt=d.getViewport(_t);else{const L=f.getViewSubImage(h,_t);tt=L.viewport,lt===0&&(t.setRenderTargetTextures(b,L.colorTexture,h.ignoreDepthValues?void 0:L.depthStencilTexture),t.setRenderTarget(b))}let Z=_[lt];Z===void 0&&(Z=new Pn,Z.layers.enable(lt),Z.viewport=new He,_[lt]=Z),Z.matrix.fromArray(_t.transform.matrix),Z.matrix.decompose(Z.position,Z.quaternion,Z.scale),Z.projectionMatrix.fromArray(_t.projectionMatrix),Z.projectionMatrixInverse.copy(Z.projectionMatrix).invert(),Z.viewport.set(tt.x,tt.y,tt.width,tt.height),lt===0&&(M.matrix.copy(Z.matrix),M.matrix.decompose(M.position,M.quaternion,M.scale)),k===!0&&M.cameras.push(Z)}const G=i.enabledFeatures;if(G&&G.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&f){const lt=f.getDepthInformation(Q[0]);lt&&lt.isValid&&lt.texture&&v.init(t,lt,i.renderState)}}for(let Q=0;Q<x.length;Q++){const k=y[Q],G=x[Q];k!==null&&G!==void 0&&G.update(k,X,c||a)}et&&et(U,X),X.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:X}),m=null}const xt=new Gd;xt.setAnimationLoop(pt),this.setAnimationLoop=function(U){et=U},this.dispose=function(){}}}const ji=new sn,lv=new se;function cv(s,t){function e(p,g){p.matrixAutoUpdate===!0&&p.updateMatrix(),g.value.copy(p.matrix)}function n(p,g){g.color.getRGB(p.fogColor.value,Rd(s)),g.isFog?(p.fogNear.value=g.near,p.fogFar.value=g.far):g.isFogExp2&&(p.fogDensity.value=g.density)}function i(p,g,b,x,y){g.isMeshBasicMaterial||g.isMeshLambertMaterial?r(p,g):g.isMeshToonMaterial?(r(p,g),f(p,g)):g.isMeshPhongMaterial?(r(p,g),u(p,g)):g.isMeshStandardMaterial?(r(p,g),h(p,g),g.isMeshPhysicalMaterial&&d(p,g,y)):g.isMeshMatcapMaterial?(r(p,g),m(p,g)):g.isMeshDepthMaterial?r(p,g):g.isMeshDistanceMaterial?(r(p,g),v(p,g)):g.isMeshNormalMaterial?r(p,g):g.isLineBasicMaterial?(a(p,g),g.isLineDashedMaterial&&o(p,g)):g.isPointsMaterial?l(p,g,b,x):g.isSpriteMaterial?c(p,g):g.isShadowMaterial?(p.color.value.copy(g.color),p.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(p,g){p.opacity.value=g.opacity,g.color&&p.diffuse.value.copy(g.color),g.emissive&&p.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(p.map.value=g.map,e(g.map,p.mapTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,e(g.alphaMap,p.alphaMapTransform)),g.bumpMap&&(p.bumpMap.value=g.bumpMap,e(g.bumpMap,p.bumpMapTransform),p.bumpScale.value=g.bumpScale,g.side===bn&&(p.bumpScale.value*=-1)),g.normalMap&&(p.normalMap.value=g.normalMap,e(g.normalMap,p.normalMapTransform),p.normalScale.value.copy(g.normalScale),g.side===bn&&p.normalScale.value.negate()),g.displacementMap&&(p.displacementMap.value=g.displacementMap,e(g.displacementMap,p.displacementMapTransform),p.displacementScale.value=g.displacementScale,p.displacementBias.value=g.displacementBias),g.emissiveMap&&(p.emissiveMap.value=g.emissiveMap,e(g.emissiveMap,p.emissiveMapTransform)),g.specularMap&&(p.specularMap.value=g.specularMap,e(g.specularMap,p.specularMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest);const b=t.get(g),x=b.envMap,y=b.envMapRotation;x&&(p.envMap.value=x,ji.copy(y),ji.x*=-1,ji.y*=-1,ji.z*=-1,x.isCubeTexture&&x.isRenderTargetTexture===!1&&(ji.y*=-1,ji.z*=-1),p.envMapRotation.value.setFromMatrix4(lv.makeRotationFromEuler(ji)),p.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,p.reflectivity.value=g.reflectivity,p.ior.value=g.ior,p.refractionRatio.value=g.refractionRatio),g.lightMap&&(p.lightMap.value=g.lightMap,p.lightMapIntensity.value=g.lightMapIntensity,e(g.lightMap,p.lightMapTransform)),g.aoMap&&(p.aoMap.value=g.aoMap,p.aoMapIntensity.value=g.aoMapIntensity,e(g.aoMap,p.aoMapTransform))}function a(p,g){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,g.map&&(p.map.value=g.map,e(g.map,p.mapTransform))}function o(p,g){p.dashSize.value=g.dashSize,p.totalSize.value=g.dashSize+g.gapSize,p.scale.value=g.scale}function l(p,g,b,x){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,p.size.value=g.size*b,p.scale.value=x*.5,g.map&&(p.map.value=g.map,e(g.map,p.uvTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,e(g.alphaMap,p.alphaMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest)}function c(p,g){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,p.rotation.value=g.rotation,g.map&&(p.map.value=g.map,e(g.map,p.mapTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,e(g.alphaMap,p.alphaMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest)}function u(p,g){p.specular.value.copy(g.specular),p.shininess.value=Math.max(g.shininess,1e-4)}function f(p,g){g.gradientMap&&(p.gradientMap.value=g.gradientMap)}function h(p,g){p.metalness.value=g.metalness,g.metalnessMap&&(p.metalnessMap.value=g.metalnessMap,e(g.metalnessMap,p.metalnessMapTransform)),p.roughness.value=g.roughness,g.roughnessMap&&(p.roughnessMap.value=g.roughnessMap,e(g.roughnessMap,p.roughnessMapTransform)),g.envMap&&(p.envMapIntensity.value=g.envMapIntensity)}function d(p,g,b){p.ior.value=g.ior,g.sheen>0&&(p.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),p.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(p.sheenColorMap.value=g.sheenColorMap,e(g.sheenColorMap,p.sheenColorMapTransform)),g.sheenRoughnessMap&&(p.sheenRoughnessMap.value=g.sheenRoughnessMap,e(g.sheenRoughnessMap,p.sheenRoughnessMapTransform))),g.clearcoat>0&&(p.clearcoat.value=g.clearcoat,p.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(p.clearcoatMap.value=g.clearcoatMap,e(g.clearcoatMap,p.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,e(g.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(p.clearcoatNormalMap.value=g.clearcoatNormalMap,e(g.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===bn&&p.clearcoatNormalScale.value.negate())),g.dispersion>0&&(p.dispersion.value=g.dispersion),g.iridescence>0&&(p.iridescence.value=g.iridescence,p.iridescenceIOR.value=g.iridescenceIOR,p.iridescenceThicknessMinimum.value=g.iridescenceThicknessRange[0],p.iridescenceThicknessMaximum.value=g.iridescenceThicknessRange[1],g.iridescenceMap&&(p.iridescenceMap.value=g.iridescenceMap,e(g.iridescenceMap,p.iridescenceMapTransform)),g.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=g.iridescenceThicknessMap,e(g.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),g.transmission>0&&(p.transmission.value=g.transmission,p.transmissionSamplerMap.value=b.texture,p.transmissionSamplerSize.value.set(b.width,b.height),g.transmissionMap&&(p.transmissionMap.value=g.transmissionMap,e(g.transmissionMap,p.transmissionMapTransform)),p.thickness.value=g.thickness,g.thicknessMap&&(p.thicknessMap.value=g.thicknessMap,e(g.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=g.attenuationDistance,p.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(p.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(p.anisotropyMap.value=g.anisotropyMap,e(g.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=g.specularIntensity,p.specularColor.value.copy(g.specularColor),g.specularColorMap&&(p.specularColorMap.value=g.specularColorMap,e(g.specularColorMap,p.specularColorMapTransform)),g.specularIntensityMap&&(p.specularIntensityMap.value=g.specularIntensityMap,e(g.specularIntensityMap,p.specularIntensityMapTransform))}function m(p,g){g.matcap&&(p.matcap.value=g.matcap)}function v(p,g){const b=t.get(g).light;p.referencePosition.value.setFromMatrixPosition(b.matrixWorld),p.nearDistance.value=b.shadow.camera.near,p.farDistance.value=b.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function hv(s,t,e,n){let i={},r={},a=[];const o=s.getParameter(s.MAX_UNIFORM_BUFFER_BINDINGS);function l(b,x){const y=x.program;n.uniformBlockBinding(b,y)}function c(b,x){let y=i[b.id];y===void 0&&(m(b),y=u(b),i[b.id]=y,b.addEventListener("dispose",p));const C=x.program;n.updateUBOMapping(b,C);const S=t.render.frame;r[b.id]!==S&&(h(b),r[b.id]=S)}function u(b){const x=f();b.__bindingPointIndex=x;const y=s.createBuffer(),C=b.__size,S=b.usage;return s.bindBuffer(s.UNIFORM_BUFFER,y),s.bufferData(s.UNIFORM_BUFFER,C,S),s.bindBuffer(s.UNIFORM_BUFFER,null),s.bindBufferBase(s.UNIFORM_BUFFER,x,y),y}function f(){for(let b=0;b<o;b++)if(a.indexOf(b)===-1)return a.push(b),b;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function h(b){const x=i[b.id],y=b.uniforms,C=b.__cache;s.bindBuffer(s.UNIFORM_BUFFER,x);for(let S=0,w=y.length;S<w;S++){const T=Array.isArray(y[S])?y[S]:[y[S]];for(let _=0,M=T.length;_<M;_++){const A=T[_];if(d(A,S,_,C)===!0){const z=A.__offset,F=Array.isArray(A.value)?A.value:[A.value];let V=0;for(let B=0;B<F.length;B++){const N=F[B],H=v(N);typeof N=="number"||typeof N=="boolean"?(A.__data[0]=N,s.bufferSubData(s.UNIFORM_BUFFER,z+V,A.__data)):N.isMatrix3?(A.__data[0]=N.elements[0],A.__data[1]=N.elements[1],A.__data[2]=N.elements[2],A.__data[3]=0,A.__data[4]=N.elements[3],A.__data[5]=N.elements[4],A.__data[6]=N.elements[5],A.__data[7]=0,A.__data[8]=N.elements[6],A.__data[9]=N.elements[7],A.__data[10]=N.elements[8],A.__data[11]=0):(N.toArray(A.__data,V),V+=H.storage/Float32Array.BYTES_PER_ELEMENT)}s.bufferSubData(s.UNIFORM_BUFFER,z,A.__data)}}}s.bindBuffer(s.UNIFORM_BUFFER,null)}function d(b,x,y,C){const S=b.value,w=x+"_"+y;if(C[w]===void 0)return typeof S=="number"||typeof S=="boolean"?C[w]=S:C[w]=S.clone(),!0;{const T=C[w];if(typeof S=="number"||typeof S=="boolean"){if(T!==S)return C[w]=S,!0}else if(T.equals(S)===!1)return T.copy(S),!0}return!1}function m(b){const x=b.uniforms;let y=0;const C=16;for(let w=0,T=x.length;w<T;w++){const _=Array.isArray(x[w])?x[w]:[x[w]];for(let M=0,A=_.length;M<A;M++){const z=_[M],F=Array.isArray(z.value)?z.value:[z.value];for(let V=0,B=F.length;V<B;V++){const N=F[V],H=v(N),O=y%C,$=O%H.boundary,q=O+$;y+=$,q!==0&&C-q<H.storage&&(y+=C-q),z.__data=new Float32Array(H.storage/Float32Array.BYTES_PER_ELEMENT),z.__offset=y,y+=H.storage}}}const S=y%C;return S>0&&(y+=C-S),b.__size=y,b.__cache={},this}function v(b){const x={boundary:0,storage:0};return typeof b=="number"||typeof b=="boolean"?(x.boundary=4,x.storage=4):b.isVector2?(x.boundary=8,x.storage=8):b.isVector3||b.isColor?(x.boundary=16,x.storage=12):b.isVector4?(x.boundary=16,x.storage=16):b.isMatrix3?(x.boundary=48,x.storage=48):b.isMatrix4?(x.boundary=64,x.storage=64):b.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",b),x}function p(b){const x=b.target;x.removeEventListener("dispose",p);const y=a.indexOf(x.__bindingPointIndex);a.splice(y,1),s.deleteBuffer(i[x.id]),delete i[x.id],delete r[x.id]}function g(){for(const b in i)s.deleteBuffer(i[b]);a=[],i={},r={}}return{bind:l,update:c,dispose:g}}class dv{constructor(t={}){const{canvas:e=o0(),context:n=null,depth:i=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:f=!1,reverseDepthBuffer:h=!1}=t;this.isWebGLRenderer=!0;let d;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");d=n.getContextAttributes().alpha}else d=a;const m=new Uint32Array(4),v=new Int32Array(4);let p=null,g=null;const b=[],x=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=On,this.toneMapping=Hi,this.toneMappingExposure=1;const y=this;let C=!1,S=0,w=0,T=null,_=-1,M=null;const A=new He,z=new He;let F=null;const V=new Tt(0);let B=0,N=e.width,H=e.height,O=1,$=null,q=null;const et=new He(0,0,N,H),pt=new He(0,0,N,H);let xt=!1;const U=new ic;let X=!1,Q=!1;this.transmissionResolutionScale=1;const k=new se,G=new se,nt=new D,lt=new He,_t={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let tt=!1;function Z(){return T===null?O:1}let L=n;function yt(P,Y){return e.getContext(P,Y)}try{const P={alpha:!0,depth:i,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:u,failIfMajorPerformanceCaveat:f};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${Wl}`),e.addEventListener("webglcontextlost",ut,!1),e.addEventListener("webglcontextrestored",Dt,!1),e.addEventListener("webglcontextcreationerror",gt,!1),L===null){const Y="webgl2";if(L=yt(Y,P),L===null)throw yt(Y)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(P){throw console.error("THREE.WebGLRenderer: "+P.message),P}let ct,bt,St,Vt,At,I,E,j,ht,ft,it,Nt,Ct,Lt,rt,K,dt,Mt,vt,Et,Ut,It,Wt,W;function wt(){ct=new _g(L),ct.init(),It=new iv(L,ct),bt=new pg(L,ct,t,It),St=new ev(L,ct),bt.reverseDepthBuffer&&h&&St.buffers.depth.setReversed(!0),Vt=new wg(L),At=new V1,I=new nv(L,ct,St,At,bt,It,Vt),E=new gg(y),j=new yg(y),ht=new Pf(L),Wt=new ug(L,ht),ft=new Mg(L,ht,Vt,Wt),it=new Ag(L,ft,ht,Vt),vt=new Tg(L,bt,I),K=new mg(At),Nt=new H1(y,E,j,ct,bt,Wt,K),Ct=new cv(y,At),Lt=new W1,rt=new K1(ct),Mt=new dg(y,E,j,St,it,d,l),dt=new Q1(y,it,bt),W=new hv(L,Vt,bt,St),Et=new fg(L,ct,Vt),Ut=new Sg(L,ct,Vt),Vt.programs=Nt.programs,y.capabilities=bt,y.extensions=ct,y.properties=At,y.renderLists=Lt,y.shadowMap=dt,y.state=St,y.info=Vt}wt();const at=new ov(y,L);this.xr=at,this.getContext=function(){return L},this.getContextAttributes=function(){return L.getContextAttributes()},this.forceContextLoss=function(){const P=ct.get("WEBGL_lose_context");P&&P.loseContext()},this.forceContextRestore=function(){const P=ct.get("WEBGL_lose_context");P&&P.restoreContext()},this.getPixelRatio=function(){return O},this.setPixelRatio=function(P){P!==void 0&&(O=P,this.setSize(N,H,!1))},this.getSize=function(P){return P.set(N,H)},this.setSize=function(P,Y,st=!0){if(at.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}N=P,H=Y,e.width=Math.floor(P*O),e.height=Math.floor(Y*O),st===!0&&(e.style.width=P+"px",e.style.height=Y+"px"),this.setViewport(0,0,P,Y)},this.getDrawingBufferSize=function(P){return P.set(N*O,H*O).floor()},this.setDrawingBufferSize=function(P,Y,st){N=P,H=Y,O=st,e.width=Math.floor(P*st),e.height=Math.floor(Y*st),this.setViewport(0,0,P,Y)},this.getCurrentViewport=function(P){return P.copy(A)},this.getViewport=function(P){return P.copy(et)},this.setViewport=function(P,Y,st,ot){P.isVector4?et.set(P.x,P.y,P.z,P.w):et.set(P,Y,st,ot),St.viewport(A.copy(et).multiplyScalar(O).round())},this.getScissor=function(P){return P.copy(pt)},this.setScissor=function(P,Y,st,ot){P.isVector4?pt.set(P.x,P.y,P.z,P.w):pt.set(P,Y,st,ot),St.scissor(z.copy(pt).multiplyScalar(O).round())},this.getScissorTest=function(){return xt},this.setScissorTest=function(P){St.setScissorTest(xt=P)},this.setOpaqueSort=function(P){$=P},this.setTransparentSort=function(P){q=P},this.getClearColor=function(P){return P.copy(Mt.getClearColor())},this.setClearColor=function(){Mt.setClearColor(...arguments)},this.getClearAlpha=function(){return Mt.getClearAlpha()},this.setClearAlpha=function(){Mt.setClearAlpha(...arguments)},this.clear=function(P=!0,Y=!0,st=!0){let ot=0;if(P){let J=!1;if(T!==null){const Pt=T.texture.format;J=Pt===Jl||Pt===jl||Pt===Kl}if(J){const Pt=T.texture.type,Ht=Pt===Ti||Pt===us||Pt===Cr||Pt===Qs||Pt===$l||Pt===Yl,Gt=Mt.getClearColor(),Xt=Mt.getClearAlpha(),ne=Gt.r,ie=Gt.g,Yt=Gt.b;Ht?(m[0]=ne,m[1]=ie,m[2]=Yt,m[3]=Xt,L.clearBufferuiv(L.COLOR,0,m)):(v[0]=ne,v[1]=ie,v[2]=Yt,v[3]=Xt,L.clearBufferiv(L.COLOR,0,v))}else ot|=L.COLOR_BUFFER_BIT}Y&&(ot|=L.DEPTH_BUFFER_BIT),st&&(ot|=L.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),L.clear(ot)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",ut,!1),e.removeEventListener("webglcontextrestored",Dt,!1),e.removeEventListener("webglcontextcreationerror",gt,!1),Mt.dispose(),Lt.dispose(),rt.dispose(),At.dispose(),E.dispose(),j.dispose(),it.dispose(),Wt.dispose(),W.dispose(),Nt.dispose(),at.dispose(),at.removeEventListener("sessionstart",Tn),at.removeEventListener("sessionend",$e),Qe.stop()};function ut(P){P.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),C=!0}function Dt(){console.log("THREE.WebGLRenderer: Context Restored."),C=!1;const P=Vt.autoReset,Y=dt.enabled,st=dt.autoUpdate,ot=dt.needsUpdate,J=dt.type;wt(),Vt.autoReset=P,dt.enabled=Y,dt.autoUpdate=st,dt.needsUpdate=ot,dt.type=J}function gt(P){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",P.statusMessage)}function Bt(P){const Y=P.target;Y.removeEventListener("dispose",Bt),qt(Y)}function qt(P){te(P),At.remove(P)}function te(P){const Y=At.get(P).programs;Y!==void 0&&(Y.forEach(function(st){Nt.releaseProgram(st)}),P.isShaderMaterial&&Nt.releaseShaderCache(P))}this.renderBufferDirect=function(P,Y,st,ot,J,Pt){Y===null&&(Y=_t);const Ht=J.isMesh&&J.matrixWorld.determinant()<0,Gt=oe(P,Y,st,ot,J);St.setMaterial(ot,Ht);let Xt=st.index,ne=1;if(ot.wireframe===!0){if(Xt=ft.getWireframeAttribute(st),Xt===void 0)return;ne=2}const ie=st.drawRange,Yt=st.attributes.position;let ue=ie.start*ne,xe=(ie.start+ie.count)*ne;Pt!==null&&(ue=Math.max(ue,Pt.start*ne),xe=Math.min(xe,(Pt.start+Pt.count)*ne)),Xt!==null?(ue=Math.max(ue,0),xe=Math.min(xe,Xt.count)):Yt!=null&&(ue=Math.max(ue,0),xe=Math.min(xe,Yt.count));const Ge=xe-ue;if(Ge<0||Ge===1/0)return;Wt.setup(J,ot,Gt,st,Xt);let ze,ge=Et;if(Xt!==null&&(ze=ht.get(Xt),ge=Ut,ge.setIndex(ze)),J.isMesh)ot.wireframe===!0?(St.setLineWidth(ot.wireframeLinewidth*Z()),ge.setMode(L.LINES)):ge.setMode(L.TRIANGLES);else if(J.isLine){let jt=ot.linewidth;jt===void 0&&(jt=1),St.setLineWidth(jt*Z()),J.isLineSegments?ge.setMode(L.LINES):J.isLineLoop?ge.setMode(L.LINE_LOOP):ge.setMode(L.LINE_STRIP)}else J.isPoints?ge.setMode(L.POINTS):J.isSprite&&ge.setMode(L.TRIANGLES);if(J.isBatchedMesh)if(J._multiDrawInstances!==null)is("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),ge.renderMultiDrawInstances(J._multiDrawStarts,J._multiDrawCounts,J._multiDrawCount,J._multiDrawInstances);else if(ct.get("WEBGL_multi_draw"))ge.renderMultiDraw(J._multiDrawStarts,J._multiDrawCounts,J._multiDrawCount);else{const jt=J._multiDrawStarts,an=J._multiDrawCounts,ye=J._multiDrawCount,Wn=Xt?ht.get(Xt).bytesPerElement:1,ys=At.get(ot).currentProgram.getUniforms();for(let En=0;En<ye;En++)ys.setValue(L,"_gl_DrawID",En),ge.render(jt[En]/Wn,an[En])}else if(J.isInstancedMesh)ge.renderInstances(ue,Ge,J.count);else if(st.isInstancedBufferGeometry){const jt=st._maxInstanceCount!==void 0?st._maxInstanceCount:1/0,an=Math.min(st.instanceCount,jt);ge.renderInstances(ue,Ge,an)}else ge.render(ue,Ge)};function $t(P,Y,st){P.transparent===!0&&P.side===wn&&P.forceSinglePass===!1?(P.side=bn,P.needsUpdate=!0,xs(P,Y,st),P.side=Gi,P.needsUpdate=!0,xs(P,Y,st),P.side=wn):xs(P,Y,st)}this.compile=function(P,Y,st=null){st===null&&(st=P),g=rt.get(st),g.init(Y),x.push(g),st.traverseVisible(function(J){J.isLight&&J.layers.test(Y.layers)&&(g.pushLight(J),J.castShadow&&g.pushShadow(J))}),P!==st&&P.traverseVisible(function(J){J.isLight&&J.layers.test(Y.layers)&&(g.pushLight(J),J.castShadow&&g.pushShadow(J))}),g.setupLights();const ot=new Set;return P.traverse(function(J){if(!(J.isMesh||J.isPoints||J.isLine||J.isSprite))return;const Pt=J.material;if(Pt)if(Array.isArray(Pt))for(let Ht=0;Ht<Pt.length;Ht++){const Gt=Pt[Ht];$t(Gt,st,J),ot.add(Gt)}else $t(Pt,st,J),ot.add(Pt)}),g=x.pop(),ot},this.compileAsync=function(P,Y,st=null){const ot=this.compile(P,Y,st);return new Promise(J=>{function Pt(){if(ot.forEach(function(Ht){At.get(Ht).currentProgram.isReady()&&ot.delete(Ht)}),ot.size===0){J(P);return}setTimeout(Pt,10)}ct.get("KHR_parallel_shader_compile")!==null?Pt():setTimeout(Pt,10)})};let Fe=null;function Je(P){Fe&&Fe(P)}function Tn(){Qe.stop()}function $e(){Qe.start()}const Qe=new Gd;Qe.setAnimationLoop(Je),typeof self<"u"&&Qe.setContext(self),this.setAnimationLoop=function(P){Fe=P,at.setAnimationLoop(P),P===null?Qe.stop():Qe.start()},at.addEventListener("sessionstart",Tn),at.addEventListener("sessionend",$e),this.render=function(P,Y){if(Y!==void 0&&Y.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(C===!0)return;if(P.matrixWorldAutoUpdate===!0&&P.updateMatrixWorld(),Y.parent===null&&Y.matrixWorldAutoUpdate===!0&&Y.updateMatrixWorld(),at.enabled===!0&&at.isPresenting===!0&&(at.cameraAutoUpdate===!0&&at.updateCamera(Y),Y=at.getCamera()),P.isScene===!0&&P.onBeforeRender(y,P,Y,T),g=rt.get(P,x.length),g.init(Y),x.push(g),G.multiplyMatrices(Y.projectionMatrix,Y.matrixWorldInverse),U.setFromProjectionMatrix(G),Q=this.localClippingEnabled,X=K.init(this.clippingPlanes,Q),p=Lt.get(P,b.length),p.init(),b.push(p),at.enabled===!0&&at.isPresenting===!0){const Pt=y.xr.getDepthSensingMesh();Pt!==null&&An(Pt,Y,-1/0,y.sortObjects)}An(P,Y,0,y.sortObjects),p.finish(),y.sortObjects===!0&&p.sort($,q),tt=at.enabled===!1||at.isPresenting===!1||at.hasDepthSensing()===!1,tt&&Mt.addToRenderList(p,P),this.info.render.frame++,X===!0&&K.beginShadows();const st=g.state.shadowsArray;dt.render(st,P,Y),X===!0&&K.endShadows(),this.info.autoReset===!0&&this.info.reset();const ot=p.opaque,J=p.transmissive;if(g.setupLights(),Y.isArrayCamera){const Pt=Y.cameras;if(J.length>0)for(let Ht=0,Gt=Pt.length;Ht<Gt;Ht++){const Xt=Pt[Ht];bs(ot,J,P,Xt)}tt&&Mt.render(P);for(let Ht=0,Gt=Pt.length;Ht<Gt;Ht++){const Xt=Pt[Ht];Gn(p,P,Xt,Xt.viewport)}}else J.length>0&&bs(ot,J,P,Y),tt&&Mt.render(P),Gn(p,P,Y);T!==null&&w===0&&(I.updateMultisampleRenderTarget(T),I.updateRenderTargetMipmap(T)),P.isScene===!0&&P.onAfterRender(y,P,Y),Wt.resetDefaultState(),_=-1,M=null,x.pop(),x.length>0?(g=x[x.length-1],X===!0&&K.setGlobalState(y.clippingPlanes,g.state.camera)):g=null,b.pop(),b.length>0?p=b[b.length-1]:p=null};function An(P,Y,st,ot){if(P.visible===!1)return;if(P.layers.test(Y.layers)){if(P.isGroup)st=P.renderOrder;else if(P.isLOD)P.autoUpdate===!0&&P.update(Y);else if(P.isLight)g.pushLight(P),P.castShadow&&g.pushShadow(P);else if(P.isSprite){if(!P.frustumCulled||U.intersectsSprite(P)){ot&&lt.setFromMatrixPosition(P.matrixWorld).applyMatrix4(G);const Ht=it.update(P),Gt=P.material;Gt.visible&&p.push(P,Ht,Gt,st,lt.z,null)}}else if((P.isMesh||P.isLine||P.isPoints)&&(!P.frustumCulled||U.intersectsObject(P))){const Ht=it.update(P),Gt=P.material;if(ot&&(P.boundingSphere!==void 0?(P.boundingSphere===null&&P.computeBoundingSphere(),lt.copy(P.boundingSphere.center)):(Ht.boundingSphere===null&&Ht.computeBoundingSphere(),lt.copy(Ht.boundingSphere.center)),lt.applyMatrix4(P.matrixWorld).applyMatrix4(G)),Array.isArray(Gt)){const Xt=Ht.groups;for(let ne=0,ie=Xt.length;ne<ie;ne++){const Yt=Xt[ne],ue=Gt[Yt.materialIndex];ue&&ue.visible&&p.push(P,Ht,ue,st,lt.z,Yt)}}else Gt.visible&&p.push(P,Ht,Gt,st,lt.z,null)}}const Pt=P.children;for(let Ht=0,Gt=Pt.length;Ht<Gt;Ht++)An(Pt[Ht],Y,st,ot)}function Gn(P,Y,st,ot){const J=P.opaque,Pt=P.transmissive,Ht=P.transparent;g.setupLightsView(st),X===!0&&K.setGlobalState(y.clippingPlanes,st),ot&&St.viewport(A.copy(ot)),J.length>0&&Wi(J,Y,st),Pt.length>0&&Wi(Pt,Y,st),Ht.length>0&&Wi(Ht,Y,st),St.buffers.depth.setTest(!0),St.buffers.depth.setMask(!0),St.buffers.color.setMask(!0),St.setPolygonOffset(!1)}function bs(P,Y,st,ot){if((st.isScene===!0?st.overrideMaterial:null)!==null)return;g.state.transmissionRenderTarget[ot.id]===void 0&&(g.state.transmissionRenderTarget[ot.id]=new Hn(1,1,{generateMipmaps:!0,type:ct.has("EXT_color_buffer_half_float")||ct.has("EXT_color_buffer_float")?ci:Ti,minFilter:ds,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:pe.workingColorSpace}));const Pt=g.state.transmissionRenderTarget[ot.id],Ht=ot.viewport||A;Pt.setSize(Ht.z*y.transmissionResolutionScale,Ht.w*y.transmissionResolutionScale);const Gt=y.getRenderTarget();y.setRenderTarget(Pt),y.getClearColor(V),B=y.getClearAlpha(),B<1&&y.setClearColor(16777215,.5),y.clear(),tt&&Mt.render(st);const Xt=y.toneMapping;y.toneMapping=Hi;const ne=ot.viewport;if(ot.viewport!==void 0&&(ot.viewport=void 0),g.setupLightsView(ot),X===!0&&K.setGlobalState(y.clippingPlanes,ot),Wi(P,st,ot),I.updateMultisampleRenderTarget(Pt),I.updateRenderTargetMipmap(Pt),ct.has("WEBGL_multisampled_render_to_texture")===!1){let ie=!1;for(let Yt=0,ue=Y.length;Yt<ue;Yt++){const xe=Y[Yt],Ge=xe.object,ze=xe.geometry,ge=xe.material,jt=xe.group;if(ge.side===wn&&Ge.layers.test(ot.layers)){const an=ge.side;ge.side=bn,ge.needsUpdate=!0,Nr(Ge,st,ot,ze,ge,jt),ge.side=an,ge.needsUpdate=!0,ie=!0}}ie===!0&&(I.updateMultisampleRenderTarget(Pt),I.updateRenderTargetMipmap(Pt))}y.setRenderTarget(Gt),y.setClearColor(V,B),ne!==void 0&&(ot.viewport=ne),y.toneMapping=Xt}function Wi(P,Y,st){const ot=Y.isScene===!0?Y.overrideMaterial:null;for(let J=0,Pt=P.length;J<Pt;J++){const Ht=P[J],Gt=Ht.object,Xt=Ht.geometry,ne=ot===null?Ht.material:ot,ie=Ht.group;Gt.layers.test(st.layers)&&Nr(Gt,Y,st,Xt,ne,ie)}}function Nr(P,Y,st,ot,J,Pt){P.onBeforeRender(y,Y,st,ot,J,Pt),P.modelViewMatrix.multiplyMatrices(st.matrixWorldInverse,P.matrixWorld),P.normalMatrix.getNormalMatrix(P.modelViewMatrix),J.onBeforeRender(y,Y,st,ot,P,Pt),J.transparent===!0&&J.side===wn&&J.forceSinglePass===!1?(J.side=bn,J.needsUpdate=!0,y.renderBufferDirect(st,Y,ot,J,P,Pt),J.side=Gi,J.needsUpdate=!0,y.renderBufferDirect(st,Y,ot,J,P,Pt),J.side=wn):y.renderBufferDirect(st,Y,ot,J,P,Pt),P.onAfterRender(y,Y,st,ot,J,Pt)}function xs(P,Y,st){Y.isScene!==!0&&(Y=_t);const ot=At.get(P),J=g.state.lights,Pt=g.state.shadowsArray,Ht=J.state.version,Gt=Nt.getParameters(P,J.state,Pt,Y,st),Xt=Nt.getProgramCacheKey(Gt);let ne=ot.programs;ot.environment=P.isMeshStandardMaterial?Y.environment:null,ot.fog=Y.fog,ot.envMap=(P.isMeshStandardMaterial?j:E).get(P.envMap||ot.environment),ot.envMapRotation=ot.environment!==null&&P.envMap===null?Y.environmentRotation:P.envMapRotation,ne===void 0&&(P.addEventListener("dispose",Bt),ne=new Map,ot.programs=ne);let ie=ne.get(Xt);if(ie!==void 0){if(ot.currentProgram===ie&&ot.lightsStateVersion===Ht)return me(P,Gt),ie}else Gt.uniforms=Nt.getUniforms(P),P.onBeforeCompile(Gt,y),ie=Nt.acquireProgram(Gt,Xt),ne.set(Xt,ie),ot.uniforms=Gt.uniforms;const Yt=ot.uniforms;return(!P.isShaderMaterial&&!P.isRawShaderMaterial||P.clipping===!0)&&(Yt.clippingPlanes=K.uniform),me(P,Gt),ot.needsLights=Re(P),ot.lightsStateVersion=Ht,ot.needsLights&&(Yt.ambientLightColor.value=J.state.ambient,Yt.lightProbe.value=J.state.probe,Yt.directionalLights.value=J.state.directional,Yt.directionalLightShadows.value=J.state.directionalShadow,Yt.spotLights.value=J.state.spot,Yt.spotLightShadows.value=J.state.spotShadow,Yt.rectAreaLights.value=J.state.rectArea,Yt.ltc_1.value=J.state.rectAreaLTC1,Yt.ltc_2.value=J.state.rectAreaLTC2,Yt.pointLights.value=J.state.point,Yt.pointLightShadows.value=J.state.pointShadow,Yt.hemisphereLights.value=J.state.hemi,Yt.directionalShadowMap.value=J.state.directionalShadowMap,Yt.directionalShadowMatrix.value=J.state.directionalShadowMatrix,Yt.spotShadowMap.value=J.state.spotShadowMap,Yt.spotLightMatrix.value=J.state.spotLightMatrix,Yt.spotLightMap.value=J.state.spotLightMap,Yt.pointShadowMap.value=J.state.pointShadowMap,Yt.pointShadowMatrix.value=J.state.pointShadowMatrix),ot.currentProgram=ie,ot.uniformsList=null,ie}function zt(P){if(P.uniformsList===null){const Y=P.currentProgram.getUniforms();P.uniformsList=Fa.seqWithValue(Y.seq,P.uniforms)}return P.uniformsList}function me(P,Y){const st=At.get(P);st.outputColorSpace=Y.outputColorSpace,st.batching=Y.batching,st.batchingColor=Y.batchingColor,st.instancing=Y.instancing,st.instancingColor=Y.instancingColor,st.instancingMorph=Y.instancingMorph,st.skinning=Y.skinning,st.morphTargets=Y.morphTargets,st.morphNormals=Y.morphNormals,st.morphColors=Y.morphColors,st.morphTargetsCount=Y.morphTargetsCount,st.numClippingPlanes=Y.numClippingPlanes,st.numIntersection=Y.numClipIntersection,st.vertexAlphas=Y.vertexAlphas,st.vertexTangents=Y.vertexTangents,st.toneMapping=Y.toneMapping}function oe(P,Y,st,ot,J){Y.isScene!==!0&&(Y=_t),I.resetTextureUnits();const Pt=Y.fog,Ht=ot.isMeshStandardMaterial?Y.environment:null,Gt=T===null?y.outputColorSpace:T.isXRRenderTarget===!0?T.texture.colorSpace:er,Xt=(ot.isMeshStandardMaterial?j:E).get(ot.envMap||Ht),ne=ot.vertexColors===!0&&!!st.attributes.color&&st.attributes.color.itemSize===4,ie=!!st.attributes.tangent&&(!!ot.normalMap||ot.anisotropy>0),Yt=!!st.morphAttributes.position,ue=!!st.morphAttributes.normal,xe=!!st.morphAttributes.color;let Ge=Hi;ot.toneMapped&&(T===null||T.isXRRenderTarget===!0)&&(Ge=y.toneMapping);const ze=st.morphAttributes.position||st.morphAttributes.normal||st.morphAttributes.color,ge=ze!==void 0?ze.length:0,jt=At.get(ot),an=g.state.lights;if(X===!0&&(Q===!0||P!==M)){const pn=P===M&&ot.id===_;K.setState(ot,P,pn)}let ye=!1;ot.version===jt.__version?(jt.needsLights&&jt.lightsStateVersion!==an.state.version||jt.outputColorSpace!==Gt||J.isBatchedMesh&&jt.batching===!1||!J.isBatchedMesh&&jt.batching===!0||J.isBatchedMesh&&jt.batchingColor===!0&&J.colorTexture===null||J.isBatchedMesh&&jt.batchingColor===!1&&J.colorTexture!==null||J.isInstancedMesh&&jt.instancing===!1||!J.isInstancedMesh&&jt.instancing===!0||J.isSkinnedMesh&&jt.skinning===!1||!J.isSkinnedMesh&&jt.skinning===!0||J.isInstancedMesh&&jt.instancingColor===!0&&J.instanceColor===null||J.isInstancedMesh&&jt.instancingColor===!1&&J.instanceColor!==null||J.isInstancedMesh&&jt.instancingMorph===!0&&J.morphTexture===null||J.isInstancedMesh&&jt.instancingMorph===!1&&J.morphTexture!==null||jt.envMap!==Xt||ot.fog===!0&&jt.fog!==Pt||jt.numClippingPlanes!==void 0&&(jt.numClippingPlanes!==K.numPlanes||jt.numIntersection!==K.numIntersection)||jt.vertexAlphas!==ne||jt.vertexTangents!==ie||jt.morphTargets!==Yt||jt.morphNormals!==ue||jt.morphColors!==xe||jt.toneMapping!==Ge||jt.morphTargetsCount!==ge)&&(ye=!0):(ye=!0,jt.__version=ot.version);let Wn=jt.currentProgram;ye===!0&&(Wn=xs(ot,Y,J));let ys=!1,En=!1,hr=!1;const Le=Wn.getUniforms(),Dn=jt.uniforms;if(St.useProgram(Wn.program)&&(ys=!0,En=!0,hr=!0),ot.id!==_&&(_=ot.id,En=!0),ys||M!==P){St.buffers.depth.getReversed()?(k.copy(P.projectionMatrix),c0(k),h0(k),Le.setValue(L,"projectionMatrix",k)):Le.setValue(L,"projectionMatrix",P.projectionMatrix),Le.setValue(L,"viewMatrix",P.matrixWorldInverse);const yn=Le.map.cameraPosition;yn!==void 0&&yn.setValue(L,nt.setFromMatrixPosition(P.matrixWorld)),bt.logarithmicDepthBuffer&&Le.setValue(L,"logDepthBufFC",2/(Math.log(P.far+1)/Math.LN2)),(ot.isMeshPhongMaterial||ot.isMeshToonMaterial||ot.isMeshLambertMaterial||ot.isMeshBasicMaterial||ot.isMeshStandardMaterial||ot.isShaderMaterial)&&Le.setValue(L,"isOrthographic",P.isOrthographicCamera===!0),M!==P&&(M=P,En=!0,hr=!0)}if(J.isSkinnedMesh){Le.setOptional(L,J,"bindMatrix"),Le.setOptional(L,J,"bindMatrixInverse");const pn=J.skeleton;pn&&(pn.boneTexture===null&&pn.computeBoneTexture(),Le.setValue(L,"boneTexture",pn.boneTexture,I))}J.isBatchedMesh&&(Le.setOptional(L,J,"batchingTexture"),Le.setValue(L,"batchingTexture",J._matricesTexture,I),Le.setOptional(L,J,"batchingIdTexture"),Le.setValue(L,"batchingIdTexture",J._indirectTexture,I),Le.setOptional(L,J,"batchingColorTexture"),J._colorsTexture!==null&&Le.setValue(L,"batchingColorTexture",J._colorsTexture,I));const In=st.morphAttributes;if((In.position!==void 0||In.normal!==void 0||In.color!==void 0)&&vt.update(J,st,Wn),(En||jt.receiveShadow!==J.receiveShadow)&&(jt.receiveShadow=J.receiveShadow,Le.setValue(L,"receiveShadow",J.receiveShadow)),ot.isMeshGouraudMaterial&&ot.envMap!==null&&(Dn.envMap.value=Xt,Dn.flipEnvMap.value=Xt.isCubeTexture&&Xt.isRenderTargetTexture===!1?-1:1),ot.isMeshStandardMaterial&&ot.envMap===null&&Y.environment!==null&&(Dn.envMapIntensity.value=Y.environmentIntensity),En&&(Le.setValue(L,"toneMappingExposure",y.toneMappingExposure),jt.needsLights&&le(Dn,hr),Pt&&ot.fog===!0&&Ct.refreshFogUniforms(Dn,Pt),Ct.refreshMaterialUniforms(Dn,ot,O,H,g.state.transmissionRenderTarget[P.id]),Fa.upload(L,zt(jt),Dn,I)),ot.isShaderMaterial&&ot.uniformsNeedUpdate===!0&&(Fa.upload(L,zt(jt),Dn,I),ot.uniformsNeedUpdate=!1),ot.isSpriteMaterial&&Le.setValue(L,"center",J.center),Le.setValue(L,"modelViewMatrix",J.modelViewMatrix),Le.setValue(L,"normalMatrix",J.normalMatrix),Le.setValue(L,"modelMatrix",J.matrixWorld),ot.isShaderMaterial||ot.isRawShaderMaterial){const pn=ot.uniformsGroups;for(let yn=0,eo=pn.length;yn<eo;yn++){const Xi=pn[yn];W.update(Xi,Wn),W.bind(Xi,Wn)}}return Wn}function le(P,Y){P.ambientLightColor.needsUpdate=Y,P.lightProbe.needsUpdate=Y,P.directionalLights.needsUpdate=Y,P.directionalLightShadows.needsUpdate=Y,P.pointLights.needsUpdate=Y,P.pointLightShadows.needsUpdate=Y,P.spotLights.needsUpdate=Y,P.spotLightShadows.needsUpdate=Y,P.rectAreaLights.needsUpdate=Y,P.hemisphereLights.needsUpdate=Y}function Re(P){return P.isMeshLambertMaterial||P.isMeshToonMaterial||P.isMeshPhongMaterial||P.isMeshStandardMaterial||P.isShadowMaterial||P.isShaderMaterial&&P.lights===!0}this.getActiveCubeFace=function(){return S},this.getActiveMipmapLevel=function(){return w},this.getRenderTarget=function(){return T},this.setRenderTargetTextures=function(P,Y,st){At.get(P.texture).__webglTexture=Y,At.get(P.depthTexture).__webglTexture=st;const ot=At.get(P);ot.__hasExternalTextures=!0,ot.__autoAllocateDepthBuffer=st===void 0,ot.__autoAllocateDepthBuffer||ct.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),ot.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(P,Y){const st=At.get(P);st.__webglFramebuffer=Y,st.__useDefaultFramebuffer=Y===void 0};const Ne=L.createFramebuffer();this.setRenderTarget=function(P,Y=0,st=0){T=P,S=Y,w=st;let ot=!0,J=null,Pt=!1,Ht=!1;if(P){const Xt=At.get(P);if(Xt.__useDefaultFramebuffer!==void 0)St.bindFramebuffer(L.FRAMEBUFFER,null),ot=!1;else if(Xt.__webglFramebuffer===void 0)I.setupRenderTarget(P);else if(Xt.__hasExternalTextures)I.rebindTextures(P,At.get(P.texture).__webglTexture,At.get(P.depthTexture).__webglTexture);else if(P.depthBuffer){const Yt=P.depthTexture;if(Xt.__boundDepthTexture!==Yt){if(Yt!==null&&At.has(Yt)&&(P.width!==Yt.image.width||P.height!==Yt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");I.setupDepthRenderbuffer(P)}}const ne=P.texture;(ne.isData3DTexture||ne.isDataArrayTexture||ne.isCompressedArrayTexture)&&(Ht=!0);const ie=At.get(P).__webglFramebuffer;P.isWebGLCubeRenderTarget?(Array.isArray(ie[Y])?J=ie[Y][st]:J=ie[Y],Pt=!0):P.samples>0&&I.useMultisampledRTT(P)===!1?J=At.get(P).__webglMultisampledFramebuffer:Array.isArray(ie)?J=ie[st]:J=ie,A.copy(P.viewport),z.copy(P.scissor),F=P.scissorTest}else A.copy(et).multiplyScalar(O).floor(),z.copy(pt).multiplyScalar(O).floor(),F=xt;if(st!==0&&(J=Ne),St.bindFramebuffer(L.FRAMEBUFFER,J)&&ot&&St.drawBuffers(P,J),St.viewport(A),St.scissor(z),St.setScissorTest(F),Pt){const Xt=At.get(P.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_CUBE_MAP_POSITIVE_X+Y,Xt.__webglTexture,st)}else if(Ht){const Xt=At.get(P.texture),ne=Y;L.framebufferTextureLayer(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,Xt.__webglTexture,st,ne)}else if(P!==null&&st!==0){const Xt=At.get(P.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,Xt.__webglTexture,st)}_=-1},this.readRenderTargetPixels=function(P,Y,st,ot,J,Pt,Ht){if(!(P&&P.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Gt=At.get(P).__webglFramebuffer;if(P.isWebGLCubeRenderTarget&&Ht!==void 0&&(Gt=Gt[Ht]),Gt){St.bindFramebuffer(L.FRAMEBUFFER,Gt);try{const Xt=P.texture,ne=Xt.format,ie=Xt.type;if(!bt.textureFormatReadable(ne)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!bt.textureTypeReadable(ie)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}Y>=0&&Y<=P.width-ot&&st>=0&&st<=P.height-J&&L.readPixels(Y,st,ot,J,It.convert(ne),It.convert(ie),Pt)}finally{const Xt=T!==null?At.get(T).__webglFramebuffer:null;St.bindFramebuffer(L.FRAMEBUFFER,Xt)}}},this.readRenderTargetPixelsAsync=async function(P,Y,st,ot,J,Pt,Ht){if(!(P&&P.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Gt=At.get(P).__webglFramebuffer;if(P.isWebGLCubeRenderTarget&&Ht!==void 0&&(Gt=Gt[Ht]),Gt){const Xt=P.texture,ne=Xt.format,ie=Xt.type;if(!bt.textureFormatReadable(ne))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!bt.textureTypeReadable(ie))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(Y>=0&&Y<=P.width-ot&&st>=0&&st<=P.height-J){St.bindFramebuffer(L.FRAMEBUFFER,Gt);const Yt=L.createBuffer();L.bindBuffer(L.PIXEL_PACK_BUFFER,Yt),L.bufferData(L.PIXEL_PACK_BUFFER,Pt.byteLength,L.STREAM_READ),L.readPixels(Y,st,ot,J,It.convert(ne),It.convert(ie),0);const ue=T!==null?At.get(T).__webglFramebuffer:null;St.bindFramebuffer(L.FRAMEBUFFER,ue);const xe=L.fenceSync(L.SYNC_GPU_COMMANDS_COMPLETE,0);return L.flush(),await l0(L,xe,4),L.bindBuffer(L.PIXEL_PACK_BUFFER,Yt),L.getBufferSubData(L.PIXEL_PACK_BUFFER,0,Pt),L.deleteBuffer(Yt),L.deleteSync(xe),Pt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(P,Y=null,st=0){P.isTexture!==!0&&(is("WebGLRenderer: copyFramebufferToTexture function signature has changed."),Y=arguments[0]||null,P=arguments[1]);const ot=Math.pow(2,-st),J=Math.floor(P.image.width*ot),Pt=Math.floor(P.image.height*ot),Ht=Y!==null?Y.x:0,Gt=Y!==null?Y.y:0;I.setTexture2D(P,0),L.copyTexSubImage2D(L.TEXTURE_2D,st,0,0,Ht,Gt,J,Pt),St.unbindTexture()};const rn=L.createFramebuffer(),Ye=L.createFramebuffer();this.copyTextureToTexture=function(P,Y,st=null,ot=null,J=0,Pt=null){P.isTexture!==!0&&(is("WebGLRenderer: copyTextureToTexture function signature has changed."),ot=arguments[0]||null,P=arguments[1],Y=arguments[2],Pt=arguments[3]||0,st=null),Pt===null&&(J!==0?(is("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),Pt=J,J=0):Pt=0);let Ht,Gt,Xt,ne,ie,Yt,ue,xe,Ge;const ze=P.isCompressedTexture?P.mipmaps[Pt]:P.image;if(st!==null)Ht=st.max.x-st.min.x,Gt=st.max.y-st.min.y,Xt=st.isBox3?st.max.z-st.min.z:1,ne=st.min.x,ie=st.min.y,Yt=st.isBox3?st.min.z:0;else{const In=Math.pow(2,-J);Ht=Math.floor(ze.width*In),Gt=Math.floor(ze.height*In),P.isDataArrayTexture?Xt=ze.depth:P.isData3DTexture?Xt=Math.floor(ze.depth*In):Xt=1,ne=0,ie=0,Yt=0}ot!==null?(ue=ot.x,xe=ot.y,Ge=ot.z):(ue=0,xe=0,Ge=0);const ge=It.convert(Y.format),jt=It.convert(Y.type);let an;Y.isData3DTexture?(I.setTexture3D(Y,0),an=L.TEXTURE_3D):Y.isDataArrayTexture||Y.isCompressedArrayTexture?(I.setTexture2DArray(Y,0),an=L.TEXTURE_2D_ARRAY):(I.setTexture2D(Y,0),an=L.TEXTURE_2D),L.pixelStorei(L.UNPACK_FLIP_Y_WEBGL,Y.flipY),L.pixelStorei(L.UNPACK_PREMULTIPLY_ALPHA_WEBGL,Y.premultiplyAlpha),L.pixelStorei(L.UNPACK_ALIGNMENT,Y.unpackAlignment);const ye=L.getParameter(L.UNPACK_ROW_LENGTH),Wn=L.getParameter(L.UNPACK_IMAGE_HEIGHT),ys=L.getParameter(L.UNPACK_SKIP_PIXELS),En=L.getParameter(L.UNPACK_SKIP_ROWS),hr=L.getParameter(L.UNPACK_SKIP_IMAGES);L.pixelStorei(L.UNPACK_ROW_LENGTH,ze.width),L.pixelStorei(L.UNPACK_IMAGE_HEIGHT,ze.height),L.pixelStorei(L.UNPACK_SKIP_PIXELS,ne),L.pixelStorei(L.UNPACK_SKIP_ROWS,ie),L.pixelStorei(L.UNPACK_SKIP_IMAGES,Yt);const Le=P.isDataArrayTexture||P.isData3DTexture,Dn=Y.isDataArrayTexture||Y.isData3DTexture;if(P.isDepthTexture){const In=At.get(P),pn=At.get(Y),yn=At.get(In.__renderTarget),eo=At.get(pn.__renderTarget);St.bindFramebuffer(L.READ_FRAMEBUFFER,yn.__webglFramebuffer),St.bindFramebuffer(L.DRAW_FRAMEBUFFER,eo.__webglFramebuffer);for(let Xi=0;Xi<Xt;Xi++)Le&&(L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,At.get(P).__webglTexture,J,Yt+Xi),L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,At.get(Y).__webglTexture,Pt,Ge+Xi)),L.blitFramebuffer(ne,ie,Ht,Gt,ue,xe,Ht,Gt,L.DEPTH_BUFFER_BIT,L.NEAREST);St.bindFramebuffer(L.READ_FRAMEBUFFER,null),St.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else if(J!==0||P.isRenderTargetTexture||At.has(P)){const In=At.get(P),pn=At.get(Y);St.bindFramebuffer(L.READ_FRAMEBUFFER,rn),St.bindFramebuffer(L.DRAW_FRAMEBUFFER,Ye);for(let yn=0;yn<Xt;yn++)Le?L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,In.__webglTexture,J,Yt+yn):L.framebufferTexture2D(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,In.__webglTexture,J),Dn?L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,pn.__webglTexture,Pt,Ge+yn):L.framebufferTexture2D(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,pn.__webglTexture,Pt),J!==0?L.blitFramebuffer(ne,ie,Ht,Gt,ue,xe,Ht,Gt,L.COLOR_BUFFER_BIT,L.NEAREST):Dn?L.copyTexSubImage3D(an,Pt,ue,xe,Ge+yn,ne,ie,Ht,Gt):L.copyTexSubImage2D(an,Pt,ue,xe,ne,ie,Ht,Gt);St.bindFramebuffer(L.READ_FRAMEBUFFER,null),St.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else Dn?P.isDataTexture||P.isData3DTexture?L.texSubImage3D(an,Pt,ue,xe,Ge,Ht,Gt,Xt,ge,jt,ze.data):Y.isCompressedArrayTexture?L.compressedTexSubImage3D(an,Pt,ue,xe,Ge,Ht,Gt,Xt,ge,ze.data):L.texSubImage3D(an,Pt,ue,xe,Ge,Ht,Gt,Xt,ge,jt,ze):P.isDataTexture?L.texSubImage2D(L.TEXTURE_2D,Pt,ue,xe,Ht,Gt,ge,jt,ze.data):P.isCompressedTexture?L.compressedTexSubImage2D(L.TEXTURE_2D,Pt,ue,xe,ze.width,ze.height,ge,ze.data):L.texSubImage2D(L.TEXTURE_2D,Pt,ue,xe,Ht,Gt,ge,jt,ze);L.pixelStorei(L.UNPACK_ROW_LENGTH,ye),L.pixelStorei(L.UNPACK_IMAGE_HEIGHT,Wn),L.pixelStorei(L.UNPACK_SKIP_PIXELS,ys),L.pixelStorei(L.UNPACK_SKIP_ROWS,En),L.pixelStorei(L.UNPACK_SKIP_IMAGES,hr),Pt===0&&Y.generateMipmaps&&L.generateMipmap(an),St.unbindTexture()},this.copyTextureToTexture3D=function(P,Y,st=null,ot=null,J=0){return P.isTexture!==!0&&(is("WebGLRenderer: copyTextureToTexture3D function signature has changed."),st=arguments[0]||null,ot=arguments[1]||null,P=arguments[2],Y=arguments[3],J=arguments[4]||0),is('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(P,Y,st,ot,J)},this.initRenderTarget=function(P){At.get(P).__webglFramebuffer===void 0&&I.setupRenderTarget(P)},this.initTexture=function(P){P.isCubeTexture?I.setTextureCube(P,0):P.isData3DTexture?I.setTexture3D(P,0):P.isDataArrayTexture||P.isCompressedArrayTexture?I.setTexture2DArray(P,0):I.setTexture2D(P,0),St.unbindTexture()},this.resetState=function(){S=0,w=0,T=null,St.reset(),Wt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return _i}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorspace=pe._getDrawingBufferColorSpace(t),e.unpackColorSpace=pe._getUnpackColorSpace()}}const da={dirt:{freq:340,sweep:380,q:.9,gain:.1,grit:.03,rumble:.03,modBase:0,modPerSpeed:0,modDepth:0,modShape:"sine",squelch:0,skid:950,thump:105},grass:{freq:1250,sweep:500,q:.5,gain:.05,grit:.012,rumble:.012,modBase:0,modPerSpeed:0,modDepth:0,modShape:"sine",squelch:0,skid:700,thump:90},rock:{freq:620,sweep:520,q:1.4,gain:.085,grit:.06,rumble:.07,modBase:9,modPerSpeed:1.3,modDepth:.35,modShape:"triangle",squelch:0,skid:1700,thump:130},wood:{freq:470,sweep:160,q:2.2,gain:.075,grit:.01,rumble:.15,modBase:2,modPerSpeed:2.6,modDepth:.8,modShape:"sawtooth",squelch:0,skid:1250,thump:150},mud:{freq:215,sweep:110,q:1.6,gain:.13,grit:0,rumble:.05,modBase:2.4,modPerSpeed:.28,modDepth:.6,modShape:"sine",squelch:110,skid:420,thump:80},metal:{freq:880,sweep:300,q:3,gain:.065,grit:.03,rumble:.06,modBase:3,modPerSpeed:3.4,modDepth:.5,modShape:"sawtooth",squelch:0,skid:2100,thump:190},concrete:{freq:520,sweep:420,q:.7,gain:.07,grit:.02,rumble:.02,modBase:0,modPerSpeed:0,modDepth:0,modShape:"sine",squelch:0,skid:1400,thump:125}},ua=96,fa=1e-4;function gi(s){return Number.isFinite(s)?Math.max(0,Math.min(1,s)):0}class uv{constructor(){R(this,"ctx",null);R(this,"masterGain",null);R(this,"noiseBuffer",null);R(this,"pinkBuffer",null);R(this,"bedBus",null);R(this,"fxBus",null);R(this,"ambBus",null);R(this,"tireFilter",null);R(this,"tireGain",null);R(this,"gritGain",null);R(this,"rumbleGain",null);R(this,"surfLfo",null);R(this,"surfDepth",null);R(this,"surfSquelch",null);R(this,"lastSurface",null);R(this,"windFilter",null);R(this,"windGain",null);R(this,"hubOsc",null);R(this,"hubGain",null);R(this,"skidFilter",null);R(this,"skidGain",null);R(this,"brakeGain",null);R(this,"chainOsc",null);R(this,"chainLfo",null);R(this,"chainGain",null);R(this,"ambFilter",null);R(this,"ambGain",null);R(this,"ambience",{wind:0,tone:400,birds:0,night:!1});R(this,"birdTimer",0);R(this,"cricketTimer",0);R(this,"cricketNext",[0,0]);R(this,"volume",.7);R(this,"initialized",!1);R(this,"voices",0);R(this,"airWhooshed",!1);R(this,"lastWhoosh",-10)}unlock(){if(!this.initialized)try{const t=window.AudioContext||window.webkitAudioContext;if(!t)return;const e=new t;this.ctx=e;const n=e.createDynamicsCompressor();n.threshold.value=-10,n.knee.value=8,n.ratio.value=12,n.attack.value=.003,n.release.value=.16;const i=e.createGain();i.gain.value=.72;const r=e.createWaveShaper(),a=new Float32Array(2049);for(let H=0;H<a.length;H++){const O=H/(a.length-1)*2-1,$=Math.abs(O),q=$<=.6?$:.6+.28*Math.tanh(($-.6)/.28);a[H]=Math.sign(O)*q}r.curve=a,this.masterGain=e.createGain(),this.masterGain.gain.value=this.volume,n.connect(i),i.connect(r),r.connect(this.masterGain),this.masterGain.connect(e.destination),this.bedBus=e.createGain(),this.bedBus.gain.value=1.5,this.fxBus=e.createGain(),this.fxBus.gain.value=1.1,this.ambBus=e.createGain(),this.ambBus.gain.value=1.5,this.bedBus.connect(n),this.fxBus.connect(n),this.ambBus.connect(n);const o=e.sampleRate,l=Math.floor(o*2);this.noiseBuffer=e.createBuffer(1,l,o);const c=this.noiseBuffer.getChannelData(0);for(let H=0;H<l;H++)c[H]=Math.random()*2-1;const u=Math.floor(o*3);this.pinkBuffer=e.createBuffer(1,u,o);const f=this.pinkBuffer.getChannelData(0);let h=0,d=0,m=0;for(let H=0;H<u;H++){const O=Math.random()*2-1;h=.99765*h+O*.099046,d=.963*d+O*.2965164,m=.57*m+O*1.0526913,f[H]=(h+d+m+O*.1848)*.22}const v=e.createBufferSource();v.buffer=this.noiseBuffer,v.loop=!0;const p=e.createBufferSource();p.buffer=this.pinkBuffer,p.loop=!0;const g=e.createGain();g.gain.value=1,g.connect(this.bedBus),this.tireFilter=e.createBiquadFilter(),this.tireFilter.type="bandpass",this.tireFilter.frequency.value=340,this.tireFilter.Q.value=1,this.tireGain=e.createGain(),this.tireGain.gain.value=0,v.connect(this.tireFilter),this.tireFilter.connect(this.tireGain),this.tireGain.connect(g);const b=e.createBiquadFilter();b.type="bandpass",b.frequency.value=3400,b.Q.value=.8,this.gritGain=e.createGain(),this.gritGain.gain.value=0,v.connect(b),b.connect(this.gritGain),this.gritGain.connect(g);const x=e.createBiquadFilter();x.type="lowpass",x.frequency.value=170,x.Q.value=.9,this.rumbleGain=e.createGain(),this.rumbleGain.gain.value=0,p.connect(x),x.connect(this.rumbleGain),this.rumbleGain.connect(g),this.surfLfo=e.createOscillator(),this.surfLfo.type="sine",this.surfLfo.frequency.value=4,this.surfDepth=e.createGain(),this.surfDepth.gain.value=0,this.surfSquelch=e.createGain(),this.surfSquelch.gain.value=0,this.surfLfo.connect(this.surfDepth),this.surfDepth.connect(g.gain),this.surfLfo.connect(this.surfSquelch),this.surfSquelch.connect(this.tireFilter.frequency),this.surfLfo.start(),this.windFilter=e.createBiquadFilter(),this.windFilter.type="bandpass",this.windFilter.frequency.value=320,this.windFilter.Q.value=.45,this.windGain=e.createGain(),this.windGain.gain.value=0;const y=e.createGain();y.gain.value=1;const C=e.createOscillator();C.type="sine",C.frequency.value=.27;const S=e.createGain();S.gain.value=.2,C.connect(S),S.connect(y.gain),C.start(),p.connect(this.windFilter),this.windFilter.connect(this.windGain),this.windGain.connect(y),y.connect(this.bedBus),this.hubOsc=e.createOscillator(),this.hubOsc.type="sawtooth",this.hubOsc.frequency.value=60;const w=e.createBiquadFilter();w.type="highpass",w.frequency.value=1300;const T=e.createBiquadFilter();T.type="bandpass",T.frequency.value=2900,T.Q.value=1.6;const _=e.createBiquadFilter();_.type="lowpass",_.frequency.value=5200,this.hubGain=e.createGain(),this.hubGain.gain.value=0,this.hubOsc.connect(w),w.connect(T),T.connect(_),_.connect(this.hubGain),this.hubGain.connect(this.bedBus),this.hubOsc.start(),this.skidFilter=e.createBiquadFilter(),this.skidFilter.type="bandpass",this.skidFilter.frequency.value=950,this.skidFilter.Q.value=.7,this.skidGain=e.createGain(),this.skidGain.gain.value=0,v.connect(this.skidFilter),this.skidFilter.connect(this.skidGain),this.skidGain.connect(this.bedBus);const M=e.createBiquadFilter();M.type="bandpass",M.frequency.value=2300,M.Q.value=3.5,this.brakeGain=e.createGain(),this.brakeGain.gain.value=0,v.connect(M),M.connect(this.brakeGain),this.brakeGain.connect(this.bedBus),this.chainOsc=e.createOscillator(),this.chainOsc.type="sawtooth",this.chainOsc.frequency.value=30;const A=e.createBiquadFilter();A.type="bandpass",A.frequency.value=1700,A.Q.value=1.2;const z=e.createGain();z.gain.value=.6,this.chainLfo=e.createOscillator(),this.chainLfo.type="sine",this.chainLfo.frequency.value=2.4;const F=e.createGain();F.gain.value=.4,this.chainLfo.connect(F),F.connect(z.gain),this.chainGain=e.createGain(),this.chainGain.gain.value=0,this.chainOsc.connect(A),A.connect(z),z.connect(this.chainGain),this.chainGain.connect(this.bedBus),this.chainOsc.start(),this.chainLfo.start(),this.ambFilter=e.createBiquadFilter(),this.ambFilter.type="lowpass",this.ambFilter.frequency.value=this.ambience.tone,this.ambGain=e.createGain(),this.ambGain.gain.value=0;const V=e.createGain();V.gain.value=1;const B=e.createOscillator();B.type="sine",B.frequency.value=.11;const N=e.createGain();N.gain.value=.3,B.connect(N),N.connect(V.gain),B.start(),p.connect(this.ambFilter),this.ambFilter.connect(this.ambGain),this.ambGain.connect(V),V.connect(this.ambBus),v.start(),p.start(),this.initialized=!0,this.setAmbience(this.ambience.wind,this.ambience.tone,this.ambience.birds,this.ambience.night)}catch{}this.ctx&&this.ctx.state==="suspended"&&this.ctx.resume().catch(()=>{})}setAmbience(t,e,n,i){var a,o;if(this.ambience={wind:gi(t),tone:Number.isFinite(e)?Math.max(80,Math.min(4e3,e)):400,birds:Number.isFinite(n)?Math.max(0,Math.min(6,n)):0,night:!!i},window.clearTimeout(this.birdTimer),window.clearInterval(this.cricketTimer),this.birdTimer=0,this.cricketTimer=0,!this.initialized||!this.ctx)return;const r=this.ctx.currentTime;(a=this.ambFilter)==null||a.frequency.setTargetAtTime(this.ambience.tone,r,.5),(o=this.ambGain)==null||o.gain.setTargetAtTime(this.ambience.wind*.13,r,.8),this.ambience.night?(this.cricketNext=[0,0],this.cricketTimer=window.setInterval(()=>this.scheduleCrickets(),1500),this.scheduleCreature()):this.ambience.birds>0&&this.scheduleCreature()}ambienceAudible(){return!!this.ctx&&this.ctx.state==="running"&&!document.hidden}scheduleCreature(){const t=this.ambience.night,e=t?12e3+Math.random()*2e4:(4e3+Math.random()*9e3)/Math.max(.2,this.ambience.birds);this.birdTimer=window.setTimeout(()=>{const n=this.ambience;n.night===t&&(this.ambienceAudible()&&(t?this.playOwl():n.birds>0&&this.playBird()),(t||n.birds>0)&&this.scheduleCreature())},e)}panned(t,e=.8){if(!this.ctx||!t||typeof this.ctx.createStereoPanner!="function")return t;const n=this.ctx.createStereoPanner();return n.pan.value=(Math.random()*2-1)*e,n.connect(t),n}playBird(){if(!this.ctx||!this.ambBus)return;const t=this.panned(this.ambBus)??this.ambBus,e=this.ctx.currentTime+.02,n=.018+Math.random()*.016;switch(Math.floor(Math.random()*6)){case 0:{const r=2+Math.floor(Math.random()*4),a=2400+Math.random()*1800;for(let o=0;o<r;o++){const l=e+o*(.09+Math.random()*.05);this.tone({t:l,dur:.08,f:a*(1+Math.random()*.25),f2:a*(.75+Math.random()*.5),peak:n,attack:.012,dest:t})}break}case 1:{const r=3e3+Math.random()*700;this.tone({t:e,dur:.3,f:r,f2:r*.985,peak:n,attack:.04,dest:t}),this.tone({t:e+.36,dur:.38,f:r*.8,f2:r*.79,peak:n*.9,attack:.04,dest:t});break}case 2:{const r=3400+Math.random()*1400,a=7+Math.floor(Math.random()*7);for(let o=0;o<a;o++)this.tone({t:e+o*.052,dur:.04,f:r*1.04,f2:r*.96,peak:n*(1-o/a*.6),attack:.006,dest:t});break}case 3:{const r=2100+Math.random()*900,a=3+Math.floor(Math.random()*3);for(let o=0;o<a;o++){const l=o%2===0,c=r*(1+Math.random()*.15);this.tone({t:e+o*.16,dur:.15,f:l?c:c*1.35,f2:l?c*1.35:c,peak:n,attack:.03,dest:t})}break}case 4:{const r=660+Math.random()*60;this.tone({t:e,dur:.22,f:r,peak:n*.9,attack:.03,dest:t}),this.tone({t:e+.3,dur:.34,f:r*.83,peak:n*.9,attack:.03,dest:t});break}default:{const r=3600+Math.random()*800,a=2+Math.floor(Math.random()*3);for(let o=0;o<a;o++){const l=e+o*.3;this.tone({t:l,dur:.1,f:r,peak:n,attack:.012,dest:t}),this.tone({t:l+.13,dur:.12,f:r*.74,peak:n*.9,attack:.012,dest:t})}}}}playOwl(){if(!this.ctx||!this.ambBus)return;const t=this.panned(this.ambBus)??this.ambBus,e=this.ctx.currentTime+.02,n=330+Math.random()*50,i=[[0,.24],[.34,.16],[.54,.16],[.86,.55]];for(const[r,a]of i)this.tone({t:e+r,dur:a,f:n*1.03,f2:n*.95,peak:.034,attack:.05,dest:t}),this.tone({t:e+r,dur:a,f:n*2.06,f2:n*1.9,peak:.005,attack:.05,dest:t})}scheduleCrickets(){const t=this.ctx;if(!t||!this.ambBus||!this.ambience.night||!this.ambienceAudible())return;const e=t.currentTime+.05,n=e+2,i=.0075*(.6+.4*Math.min(1,this.ambience.birds));for(let r=0;r<2;r++){let a=Math.max(this.cricketNext[r],e+(r===0?0:.21));if(a>=n)continue;const o=a,l=t.createOscillator(),c=t.createGain();l.type="sine",l.frequency.value=r===0?4150:4720,c.gain.value=0;const u=r===0?3:2;let f=a;for(;a<n;){for(let d=0;d<u;d++){const m=a+d*.036;c.gain.setValueAtTime(0,m),c.gain.linearRampToValueAtTime(i,m+.007),c.gain.linearRampToValueAtTime(0,m+.024),f=m+.024}a+=(r===0?.55:.74)+Math.random()*.05+(Math.random()<.08?.9:0)}this.cricketNext[r]=a;const h=typeof t.createStereoPanner=="function"?t.createStereoPanner():null;l.connect(c),h?(h.pan.value=r===0?-.55:.6,c.connect(h),h.connect(this.ambBus)):c.connect(this.ambBus),l.start(o),l.stop(f+.02)}}setVolume(t){this.volume=gi(t),this.masterGain&&this.ctx&&this.masterGain.gain.setTargetAtTime(this.volume,this.ctx.currentTime,.04)}silenceContinuous(){var e,n,i,r,a,o,l,c;if(!this.initialized||!this.ctx)return;const t=this.ctx.currentTime;(e=this.tireGain)==null||e.gain.setTargetAtTime(0,t,.05),(n=this.gritGain)==null||n.gain.setTargetAtTime(0,t,.05),(i=this.rumbleGain)==null||i.gain.setTargetAtTime(0,t,.05),(r=this.windGain)==null||r.gain.setTargetAtTime(0,t,.05),(a=this.hubGain)==null||a.gain.setTargetAtTime(0,t,.05),(o=this.skidGain)==null||o.gain.setTargetAtTime(0,t,.05),(l=this.brakeGain)==null||l.gain.setTargetAtTime(0,t,.05),(c=this.chainGain)==null||c.gain.setTargetAtTime(0,t,.05)}updateContinuous(t,e){var m,v,p,g,b,x,y,C,S,w,T,_,M,A,z,F,V,B,N,H,O,$,q,et;if(!this.initialized||!this.ctx)return;const n=this.ctx.currentTime,i=Number.isFinite(t.speed)?Math.abs(t.speed):0,r=Math.min(1,i/24),a=da[t.surface]??da.dirt,o=!t.crashed,l=t.grounded&&o&&i>.4,c=t.grounded&&o?Math.max(t.skidding?1:0,gi(t.sliding??0)):0;if(t.surface!==this.lastSurface&&(this.lastSurface=t.surface,this.surfLfo&&(this.surfLfo.type=a.modShape),(m=this.tireFilter)==null||m.Q.setTargetAtTime(a.q,n,.05),(v=this.skidFilter)==null||v.frequency.setTargetAtTime(a.skid,n,.05)),l){const pt=Math.pow(r,.7);(p=this.tireFilter)==null||p.frequency.setTargetAtTime(a.freq+r*a.sweep,n,.06),(g=this.tireGain)==null||g.gain.setTargetAtTime(a.gain*pt,n,.05),(b=this.gritGain)==null||b.gain.setTargetAtTime(a.grit*r+.04*c,n,.05),(x=this.rumbleGain)==null||x.gain.setTargetAtTime(a.rumble*pt,n,.05),(y=this.surfLfo)==null||y.frequency.setTargetAtTime(Math.max(.5,Math.min(46,a.modBase+i*a.modPerSpeed)),n,.05),(C=this.surfDepth)==null||C.gain.setTargetAtTime(a.modDepth,n,.08),(S=this.surfSquelch)==null||S.gain.setTargetAtTime(a.squelch,n,.08)}else(w=this.tireGain)==null||w.gain.setTargetAtTime(0,n,.05),(T=this.gritGain)==null||T.gain.setTargetAtTime(0,n,.05),(_=this.rumbleGain)==null||_.gain.setTargetAtTime(0,n,.05),(M=this.surfSquelch)==null||M.gain.setTargetAtTime(0,n,.08);const u=t.grounded?1:1.45,f=Math.pow(Math.max(0,r-.08),1.5)*.3*u;if((A=this.windFilter)==null||A.frequency.setTargetAtTime(300+r*900,n,.08),(z=this.windGain)==null||z.gain.setTargetAtTime(o?f:0,n,.08),!e&&i>1.4&&o?((F=this.hubOsc)==null||F.frequency.setTargetAtTime(Math.max(10,Math.min(400,i*16.4)),n,.04),(V=this.hubGain)==null||V.gain.setTargetAtTime(.05*Math.min(1,.35+i/14),n,.05)):(B=this.hubGain)==null||B.gain.setTargetAtTime(0,n,.04),e&&o){const pt=gi(t.pedalCadence);(N=this.chainOsc)==null||N.frequency.setTargetAtTime(22+pt*30,n,.08),(H=this.chainLfo)==null||H.frequency.setTargetAtTime(1.8+pt*1.6,n,.1),(O=this.chainGain)==null||O.gain.setTargetAtTime(.022*(.5+.5*pt),n,.06)}else($=this.chainGain)==null||$.gain.setTargetAtTime(0,n,.05);(q=this.skidGain)==null||q.gain.setTargetAtTime(c>.05?.15*c*Math.min(1,i/8):0,n,.04);const h=gi(t.brakeInput),d=l&&h>.05&&i>1?.07*h*Math.min(1,i/9)*(1-.6*c):0;(et=this.brakeGain)==null||et.gain.setTargetAtTime(d,n,.05),t.grounded||!o?this.airWhooshed=!1:!this.airWhooshed&&(t.airTime??0)>.1&&(this.airWhooshed=!0,i>3.5&&n-this.lastWhoosh>.5&&this.playTakeoff(.35+r*.65))}ready(){return this.initialized&&!!this.ctx&&!!this.fxBus&&this.voices<ua}track(t){this.voices++,t.onended=()=>{this.voices=Math.max(0,this.voices-1)}}tone(t){const e=this.ctx,n=t.dest??this.fxBus;if(!e||!n||this.voices>=ua||!(t.peak>0))return;const i=e.createOscillator(),r=e.createGain(),a=Math.min(t.attack??.004,t.dur*.5);i.type=t.type??"sine",i.frequency.setValueAtTime(Math.max(20,t.f),t.t),t.f2!==void 0&&i.frequency.exponentialRampToValueAtTime(Math.max(20,t.f2),t.t+(t.glide??t.dur)),r.gain.setValueAtTime(fa,t.t),r.gain.linearRampToValueAtTime(t.peak,t.t+a),r.gain.exponentialRampToValueAtTime(fa,t.t+t.dur),i.connect(r),r.connect(n),this.track(i),i.start(t.t),i.stop(t.t+t.dur+.02)}noise(t){const e=this.ctx,n=t.dest??this.fxBus,i=t.pink?this.pinkBuffer:this.noiseBuffer;if(!e||!n||!i||this.voices>=ua||!(t.peak>0))return;const r=e.createBufferSource();r.buffer=i,r.loop=!0;const a=e.createBiquadFilter();a.type=t.filter??"bandpass",a.frequency.setValueAtTime(Math.max(30,t.f),t.t),t.f2!==void 0&&a.frequency.exponentialRampToValueAtTime(Math.max(30,t.f2),t.t+t.dur),a.Q.value=t.q??.8;const o=e.createGain(),l=Math.min(t.attack??.003,t.dur*.5);o.gain.setValueAtTime(fa,t.t),o.gain.linearRampToValueAtTime(t.peak,t.t+l),o.gain.exponentialRampToValueAtTime(fa,t.t+t.dur),r.connect(a),a.connect(o),o.connect(n),this.track(r),r.start(t.t,Math.random()*(i.duration-.1)),r.stop(t.t+t.dur+.02)}bellStrike(t,e,n,i,r=!1){const a=i??void 0,o=[[1,1,.42,"triangle"],[1.504,.8,.34,"triangle"],[2.02,.42,.24,"sine"],[2.71,.34,.17,"sine"],[3.56,.2,.11,"sine"],[4.18,.12,.08,"sine"]],l=r?4:o.length;for(let c=0;c<l;c++){const[u,f,h,d]=o[c];this.tone({t,dur:h,f:n*u,f2:n*u*.994,peak:e*f*.34,attack:.002,type:d,dest:a})}this.noise({t,dur:.018,peak:e*.22,f:3200,q:1.2,attack:.001,dest:a})}playHop(){if(!this.ready()||!this.ctx)return;const t=this.ctx.currentTime;this.tone({t,dur:.13,f:110,f2:260,glide:.11,peak:.16,type:"triangle"}),this.noise({t,dur:.09,peak:.06,f:500,f2:1400,q:1})}playTakeoff(t=.6){if(!this.ready()||!this.ctx)return;const e=gi(t);if(e<=0)return;const n=this.ctx.currentTime;this.lastWhoosh=n,this.noise({t:n,dur:.42,peak:.34*e,attack:.14,f:380,f2:1500+700*e,q:1.1,pink:!0})}playLanding(t,e){if(!this.ready()||!this.ctx)return;const n=this.ctx.currentTime,i=Math.max(.15,gi(t)),r=da[e]??da.dirt;switch(this.tone({t:n,dur:.15+.09*i,f:r.thump,f2:36,glide:.15,peak:.27*i}),e){case"mud":this.noise({t:n,dur:.3,peak:.17*i,f:700,f2:170,q:1.6,attack:.012}),this.tone({t:n+.07,dur:.11,f:310,f2:120,peak:.05*i,attack:.015});break;case"grass":this.noise({t:n,dur:.18,peak:.1*i,filter:"lowpass",f:520,q:.5,attack:.01,pink:!0});break;case"rock":this.noise({t:n,dur:.045,peak:.13*i,f:2400,q:2}),this.noise({t:n+.01,dur:.16,peak:.05*i,filter:"highpass",f:3200,q:.5});break;case"wood":for(let a=0;a<2;a++){const o=n+a*.075,l=(a===0?1:.55)*i;this.tone({t:o,dur:.17,f:196,f2:186,peak:.13*l,type:"triangle"}),this.tone({t:o,dur:.1,f:421,peak:.06*l}),this.noise({t:o,dur:.05,peak:.08*l,f:900,q:3})}break;case"metal":this.tone({t:n,dur:.32,f:520,peak:.05*i,type:"triangle"}),this.tone({t:n,dur:.24,f:770,peak:.035*i}),this.tone({t:n,dur:.15,f:1404,peak:.02*i}),this.noise({t:n,dur:.04,peak:.08*i,f:2800,q:1.5});break;case"concrete":this.noise({t:n,dur:.06,peak:.13*i,f:1500,q:1});break;default:this.noise({t:n,dur:.13,peak:.11*i,filter:"lowpass",f:900,q:.5}),this.noise({t:n+.015,dur:.07,peak:.03*i,filter:"highpass",f:3e3,q:.5})}i>.45&&this.noise({t:n+.02,dur:.16,peak:.05*i,f:1900,f2:900,q:1.2,attack:.02})}playPumpBoost(){if(!this.ready()||!this.ctx)return;const t=this.ctx.currentTime;this.tone({t,dur:.17,f:220,f2:440,glide:.14,peak:.1,attack:.01}),this.noise({t,dur:.22,peak:.16,attack:.07,f:420,f2:1300,q:1.2,pink:!0})}playTrick(){if(!this.ready()||!this.ctx)return;const t=this.ctx.currentTime;[659.25,880,1108.73].forEach((n,i)=>{const r=t+i*.042;this.tone({t:r,dur:.18+i*.05,f:n,peak:.085,type:"triangle"}),this.tone({t:r,dur:.1,f:n*2,peak:.02})}),this.noise({t,dur:.12,peak:.02,filter:"highpass",f:6e3,q:.5,attack:.02})}playCheckpoint(t){if(!this.ready()||!this.ctx)return;const e=this.ctx.currentTime,n=t===!1?[880,659.25]:[659.25,880,1318.51];n.forEach((i,r)=>{const a=e+r*.07,o=r===n.length-1;this.tone({t:a,dur:o?.42:.2,f:i,peak:.11}),this.tone({t:a,dur:o?.2:.1,f:i*2.76,peak:.018})})}playCargoTag(){this.playCowbell(1)}playCowbell(t=1){if(!this.ready()||!this.ctx)return;const e=Math.max(.2,gi(t)),n=this.ctx.currentTime,i=610*(.97+Math.random()*.06);this.bellStrike(n,.5*e,i,this.fxBus),this.bellStrike(n+.115,.3*e,i*1.004,this.fxBus,!0)}playChallengeComplete(){if(!this.ready()||!this.ctx)return;const t=this.ctx.currentTime,e=[523.25,659.25,783.99,1046.5];e.forEach((n,i)=>{const r=t+i*.075,a=i===e.length-1;this.tone({t:r,dur:a?.55:.28,f:n,peak:.1,type:"triangle"}),this.tone({t:r,dur:a?.3:.15,f:n*2,peak:.022})})}playFinish(){if(!this.ready()||!this.ctx||!this.fxBus)return;const t=this.ctx,e=t.currentTime,n=t.createBiquadFilter();n.type="lowpass",n.frequency.setValueAtTime(1500,e),n.frequency.linearRampToValueAtTime(2600,e+.45),n.Q.value=.6,n.connect(this.fxBus);const i=(a,o,l,c)=>{this.tone({t:a,dur:o,f:l,peak:c*.55,type:"sawtooth",attack:.018,dest:n}),this.tone({t:a,dur:o,f:l*1.003,peak:c,type:"triangle",attack:.018,dest:n})};i(e,.14,392,.075),i(e+.13,.14,523.25,.075),i(e+.26,.14,659.25,.075);const r=e+.39;i(r,1.1,523.25,.05),i(r,1.1,659.25,.045),i(r,1.1,783.99,.05),i(r,1.2,1046.5,.04),this.tone({t:r,dur:.5,f:130.81,peak:.07,attack:.02})}playCheer(t){if(!this.ready()||!this.ctx||!this.fxBus)return;const e=Math.max(.15,gi(t)),n=this.ctx.currentTime,i=.9+1.5*e;this.noise({t:n,dur:i,peak:.38*e,attack:.22,f:780,f2:1050,q:1.3,pink:!0}),this.noise({t:n+.05,dur:i*.9,peak:.3*e,attack:.28,f:1500,f2:1900,q:1.6,pink:!0});const r=2+Math.round(e*4);for(let d=0;d<r;d++){const m=n+.05+Math.random()*i*.55,v=620+Math.random()*500,p=this.panned(this.fxBus,.7)??this.fxBus;this.noise({t:m,dur:.3+Math.random()*.25,peak:.27*e,attack:.07,f:v,f2:v*(1.5+Math.random()*.5),q:11,dest:p})}const a=Math.round(4+e*9);for(let d=0;d<2;d++){const m=[];for(let v=0;v<a;v++)m.push(n+.08+Math.random()*i*.8);m.sort((v,p)=>v-p),this.pulseTrain(this.noiseBuffer,d===0?1500:2300,1.3,m,.1*e,.006,this.fxBus)}const o=3+Math.round(e*5),l=560+Math.random()*120,c=this.panned(this.fxBus,.6)??this.fxBus,u=[];let f=n+.12;for(let d=0;d<o;d++)u.push(f),f+=.11+Math.random()*.07;const h=[[1,1,.07],[1.504,.8,.06],[2.02,.42,.04],[2.71,.34,.03]];for(const[d,m,v]of h)this.pulseTrain(null,l*d,0,u,.09*e*m,v,c)}pulseTrain(t,e,n,i,r,a,o){const l=this.ctx;if(!l||!o||i.length===0||this.voices>=ua||!(r>0))return;const c=l.createGain();c.gain.value=0;for(const h of i)c.gain.setTargetAtTime(r*(.6+Math.random()*.4),h,.0012),c.gain.setTargetAtTime(0,h+.005,a);const u=i[i.length-1]+.005+a*7;let f;if(t){const h=l.createBufferSource();h.buffer=t,h.loop=!0;const d=l.createBiquadFilter();d.type="bandpass",d.frequency.value=e,d.Q.value=n,h.connect(d),d.connect(c),f=h}else{const h=l.createOscillator();h.type="triangle",h.frequency.value=e,h.connect(c),f=h}c.connect(o),this.track(f),f.start(i[0]-.01>l.currentTime?i[0]-.01:l.currentTime),f.stop(u)}playCrash(){if(!this.ready()||!this.ctx)return;const t=this.ctx.currentTime;this.tone({t,dur:.34,f:125,f2:32,peak:.3}),this.noise({t,dur:.3,peak:.24,filter:"lowpass",f:650,q:.5});for(let e=0;e<5;e++){const n=t+.05+Math.random()*.42;this.noise({t:n,dur:.035,peak:.07*(1-e*.1),f:1500+Math.random()*2500,q:5})}this.tone({t:t+.06,dur:.2,f:1180,peak:.022}),this.tone({t:t+.06,dur:.14,f:1845,peak:.014}),this.noise({t:t+.1,dur:.55,peak:.06,attack:.05,f:900,f2:400,q:.8})}}const fv=new Tt,wh=new D,Th=new D,pa=new D,Uo=new D,Ah=new D,Di=new D,Eh=new D,Ch=new se,Fo=new Pe,Rh=new sn,pv=new D,mv=new D,gv=new D(1,0,0),No=new D(0,1,0);function mt(s=0,t=0,e=0){return new D(s,t,e)}class fn{constructor(){R(this,"pos",[]);R(this,"col",[])}get triangles(){return this.pos.length/9}get empty(){return this.pos.length===0}colorAt(t,e,n,i){return typeof t=="function"?t(e,n,i):fv.set(t)}pushTri(t,e,n,i,r){let a=e,o=n;if(r){wh.subVectors(e,t),Th.subVectors(n,t),pa.crossVectors(wh,Th);const l=(t.x+e.x+n.x)/3-r.x,c=(t.y+e.y+n.y)/3-r.y,u=(t.z+e.z+n.z)/3-r.z;pa.x*l+pa.y*c+pa.z*u<0&&(a=n,o=e)}this.pos.push(t.x,t.y,t.z,a.x,a.y,a.z,o.x,o.y,o.z),this.col.push(i.r,i.g,i.b,i.r,i.g,i.b,i.r,i.g,i.b)}tri(t,e,n,i,r){const a=this.colorAt(i,(t.x+e.x+n.x)/3,(t.y+e.y+n.y)/3,(t.z+e.z+n.z)/3);return this.pushTri(t,e,n,a,r),this}quad(t,e,n,i,r,a){const o=this.colorAt(r,(t.x+e.x+n.x+i.x)/4,(t.y+e.y+n.y+i.y)/4,(t.z+e.z+n.z+i.z)/4);return this.pushTri(t,e,n,o,a),this.pushTri(t,n,i,o,a),this}add(t,e,n){const i=t.index?t.toNonIndexed():t;n&&i.applyMatrix4(n);const r=i.getAttribute("position"),a=new D,o=new D,l=new D;for(let c=0;c+2<r.count;c+=3)a.fromBufferAttribute(r,c),o.fromBufferAttribute(r,c+1),l.fromBufferAttribute(r,c+2),this.tri(a,o,l,e);return i!==t&&i.dispose(),t.dispose(),this}tube(t,e,n,i,r,a,o={}){const l=Math.max(1,o.segs??1),c=o.caps??!0,u=o.flatX??1;Di.subVectors(e,t);const f=Di.length();if(f<1e-6)return this;Di.multiplyScalar(1/f);const h=Math.abs(Di.x)>.92?No:gv;Uo.copy(h).addScaledVector(Di,-h.dot(Di)).normalize(),Ah.crossVectors(Di,Uo);const d=Uo.clone(),m=Ah.clone(),v=Di.clone(),p=[];for(let g=0;g<=l;g++){const b=g/l,x=n+(i-n)*b,y=[];for(let C=0;C<r;C++){const S=(C+.5)/r*Math.PI*2;y.push(new D().copy(t).addScaledVector(v,f*b).addScaledVector(d,Math.cos(S)*x*u).addScaledVector(m,Math.sin(S)*x))}p.push(y)}return this.loft(p,a,c,c)}loft(t,e,n=!0,i=!0){const r=t[0].length,a=t.map(l=>{const c=new D;for(const u of l)c.add(u);return c.multiplyScalar(1/l.length)});for(let l=0;l<t.length-1;l++){const c=t[l],u=t[l+1],f=Array.isArray(e)?e[Math.min(l,e.length-1)]:e;Eh.copy(a[l]).add(a[l+1]).multiplyScalar(.5);const h=Eh.clone();for(let d=0;d<r;d++){const m=(d+1)%r;this.quad(c[d],c[m],u[m],u[d],f,h)}}const o=t.length-1;if(n){const l=Array.isArray(e)?e[0]:e,c=t.length>1?a[1]:a[0].clone().add(No);for(let u=0;u<r;u++)this.tri(a[0],t[0][u],t[0][(u+1)%r],l,c)}if(i){const l=Array.isArray(e)?e[e.length-1]:e,c=t.length>1?a[o-1]:a[0].clone().sub(No);for(let u=0;u<r;u++)this.tri(a[o],t[o][u],t[o][(u+1)%r],l,c)}return this}box(t,e,n,i,r,a,o,l=0,c=0,u=0){Rh.set(l,c,u,"XYZ"),Fo.setFromEuler(Rh);const f=new D(t,e,n),h=(m,v,p)=>new D(m*i/2,v*r/2,p*a/2).applyQuaternion(Fo).add(f),d=[h(-1,-1,-1),h(1,-1,-1),h(1,1,-1),h(-1,1,-1),h(-1,-1,1),h(1,-1,1),h(1,1,1),h(-1,1,1)];return this.quad(d[0],d[1],d[2],d[3],o,f),this.quad(d[4],d[5],d[6],d[7],o,f),this.quad(d[0],d[1],d[5],d[4],o,f),this.quad(d[3],d[2],d[6],d[7],o,f),this.quad(d[0],d[3],d[7],d[4],o,f),this.quad(d[1],d[2],d[6],d[5],o,f),this}revolve(t,e,n,i,r="x",a=0){const o=t.length;let l=0,c=0;for(const[f,h]of t)l+=f,c+=h;l/=o,c/=o;const u=(f,h,d)=>{const m=Math.cos(d)*f,v=Math.sin(d)*f;return r==="x"?new D(i.x+h,i.y+m,i.z+v):new D(i.x+m,i.y+h,i.z+v)};for(let f=0;f<e;f++){const h=a+f/e*Math.PI*2,d=a+(f+1)/e*Math.PI*2,m=u(l,c,(h+d)/2);for(let v=0;v<o;v++){const[p,g]=t[v],[b,x]=t[(v+1)%o];p<1e-5&&b<1e-5||this.quad(u(p,g,h),u(b,x,h),u(b,x,d),u(p,g,d),n,m)}}return this}cylX(t,e,n,i,r,a,o){return this.revolve([[0,-r/2],[i,-r/2],[i,r/2],[0,r/2]],a,o,new D(t,e,n),"x",Math.PI/a)}blob(t,e,n,i,r,a=1,o=1,l=1,c=0){return Ch.compose(mv.set(t,e,n),Fo.identity(),pv.set(a,o,l)),this.add(new ni(i,c),r,Ch.clone())}build(){const t=new be;return t.setAttribute("position",new ee(this.pos,3)),t.setAttribute("color",new ee(this.col,3)),t.computeVertexNormals(),t.computeBoundingSphere(),t.computeBoundingBox(),t}}function De(s,t,e,n,i=0,r=0,a=0){const o=[];for(let l=0;l<n;l++){const c=(l+.5)/n*Math.PI*2,u=Math.sin(c),f=s+(u>0?r:a)*Math.abs(u);o.push(new D(Math.cos(c)*t,f,i+u*e))}return o}function Xe(s,t,e,n,i=.3){const r=t*i;return[new D(-t+r,e,s),new D(t-r,e,s),new D(t,e+(n-e)*.45,s),new D(t-r,n,s),new D(-t+r,n,s),new D(-t,e+(n-e)*.45,s)]}const ii=new D,ke=new D,si=new D,Ga=new se;function ma(s,t,e){return ke.copy(t),ke.lengthSq()<1e-10&&ke.set(0,1,0),ke.normalize(),si.copy(e).addScaledVector(ke,-e.dot(ke)),si.lengthSq()<1e-8&&(si.set(0,0,1).addScaledVector(ke,-ke.z),si.lengthSq()<1e-8&&si.set(1,0,0).addScaledVector(ke,-ke.x)),si.normalize(),ii.crossVectors(ke,si),Ga.makeBasis(ii,ke,si),s.setFromRotationMatrix(Ga)}function Ii(s,t,e){return ke.copy(t),ke.lengthSq()<1e-10&&ke.set(0,1,0),ke.normalize(),ii.copy(e).addScaledVector(ke,-e.dot(ke)),ii.lengthSq()<1e-8&&(ii.set(1,0,0).addScaledVector(ke,-ke.x),ii.lengthSq()<1e-8&&ii.set(0,0,1).addScaledVector(ke,-ke.z)),ii.normalize(),si.crossVectors(ii,ke),Ga.makeBasis(ii,ke,si),s.setFromRotationMatrix(Ga)}function Qt(s,t,e){return s<t?t:s>e?e:s}function ln(s,t,e){const n=Qt((e-s)/(t-s),0,1);return n*n*(3-2*n)}function Jn(s,t,e){return s+(t-s)*e}function re(s,t=0){return typeof s=="number"&&Number.isFinite(s)?s:t}function vv(){return{paint:new Ce({vertexColors:!0,flatShading:!0,roughness:.46,metalness:.08}),metal:new Ce({vertexColors:!0,flatShading:!0,roughness:.34,metalness:.38}),matte:new Ce({vertexColors:!0,flatShading:!0,roughness:.86,metalness:0}),shadowOnly:new Vn({colorWrite:!1,depthWrite:!1})}}class Zn{constructor(){R(this,"paint",new fn);R(this,"metal",new fn);R(this,"matte",new fn)}attach(t,e,n){const i=[],r=[[this.paint,e.paint],[this.metal,e.metal],[this.matte,e.matte]];for(const[a,o]of r){if(a.empty)continue;const l=a.build();n.push(l);const c=new Kt(l,o);c.castShadow=!0,c.receiveShadow=!0,t.add(c),i.push(c)}return i}get triangles(){return this.paint.triangles+this.metal.triangles+this.matte.triangles}}const de="#1c1f23",Fn="#131517",bv="#18191c",Bn="#aeb5be",Ol="#d3d7dd",Ph="#33363c";function ga(s){return Qt(Math.round(Number.isFinite(s)?s:1),1,3)}function xv(s,t,e){const n=Math.sin(s*127.1+t*311.7+e*74.7)*43758.5453;return n-Math.floor(n)}class yv{constructor(t){R(this,"primary");R(this,"accent");R(this,"deep");R(this,"white",new Tt("#f4f3ee"));R(this,"decal");R(this,"pattern");this.primary=new Tt(t.primaryColor),this.accent=new Tt(t.accentColor),this.deep=this.primary.clone().multiplyScalar(.32).lerp(new Tt("#14181d"),.45),this.pattern=t.pattern;const e={h:0,s:0,l:0},n={h:0,s:0,l:0};this.accent.getHSL(e),this.primary.getHSL(n),this.decal=this.pattern==="racing"?this.white.clone():this.accent.clone(),this.pattern!=="racing"&&Math.abs(e.l-n.l)<.12&&Math.abs(e.h-n.h)<.06&&(this.decal=n.l>.5?new Tt("#1c1f23"):this.white.clone())}tubeColor(t,e,n){const{primary:i,accent:r,deep:a,white:o,pattern:l}=this;if(l==="solid")return i;const c=e.clone().sub(t),u=Math.max(1e-6,c.length());c.multiplyScalar(1/u);let f;return l==="stripes"?f=(h,d,m)=>{const v=(m*.8+d*.6)/.105;return v-Math.floor(v)<.36?r:i}:l==="racing"?f=(h,d,m)=>{if(!n)return i;const v=((h-t.x)*c.x+(d-t.y)*c.y+(m-t.z)*c.z)/u;return v>.3&&v<.72?r:v>.235&&v<=.3||v>=.72&&v<.785?o:i}:l==="splatter"?f=(h,d,m)=>{const v=xv(Math.round(h*90),Math.round(d*61),Math.round(m*61));return v<.2?r:v>.95?o:i}:f=(h,d,m)=>{const v=Math.sin(m*19+1.3)*Math.cos(d*23+.7)+.55*Math.sin(m*43+d*31+h*60+2.1);return v>.42?r:v<-.48?a:i},f}segsFor(t,e){return this.pattern==="solid"?1:Math.max(1,Math.round(t.distanceTo(e)/.036))}tube(t,e,n,i,r,a,o=!1,l=1){t.tube(e,n,i,r,a,this.tubeColor(e,n,o),{segs:this.segsFor(e,n),flatX:l})}}function Lh(s,t,e){const n=new Zn,i=s.radius,r=.007+s.tireLevel*.003,a=.017+s.tireLevel*.003,o=i-r,l=mt();n.matte.revolve([[o,-.013],[o,.013],[o-.017,.029],[o-.043,.027],[o-.055,.015],[o-.055,-.015],[o-.043,-.027],[o-.017,-.029]],36,bv,l);const c=30,u="#111214";for(let b=0;b<c;b++){const x=b/c*Math.PI*2,y=Math.cos(x),C=Math.sin(x),S=i-r*.5-.0015;n.matte.box(0,y*S,C*S,a*1.5,r+.004,.02,u,x,0,0);const w=b%2===0?1:-1,T=x+Math.PI/c,_=i-r-.0085;n.matte.box(w*.0235,Math.cos(T)*_,Math.sin(T)*_,a*.8,r+.006,.024,u,T,0,0)}const f=o-.047,h=f-.024;n.metal.revolve([[f,-.0165],[f,.0165],[h,.011],[h,-.011]],36,s.rimColor,l);const d=s.rear?.062:.05;n.metal.cylX(0,0,0,.017,d*2,12,de),n.metal.cylX(.03,0,0,.028,.006,14,de),n.metal.cylX(-.03,0,0,.028,.006,14,de);const m=24;for(let b=0;b<m;b++){const x=b%2===0?1:-1,y=b/m*Math.PI*2,C=y+x*.42;n.metal.tube(mt(x*.03,Math.cos(C)*.026,Math.sin(C)*.026),mt(x*.004,Math.cos(y)*(h+.003),Math.sin(y)*(h+.003)),.0026,.0026,4,Bn,{caps:!1})}const v=.082+s.brakeLevel*.01,p=d-.002;n.metal.revolve([[v,-.0012],[v,.0012],[v-.02,.0012],[v-.02,-.0012]],24,Ol,mt(p,0,0));for(let b=0;b<5;b++){const x=b/5*Math.PI*2,y=(v-.02+.022)/2;n.metal.box(p,Math.cos(x)*y,Math.sin(x)*y,.0024,v-.04,.011,Bn,x+.25,0,0)}s.rear&&(n.metal.cylX(-.043,0,0,.094,.004,12,Bn),n.metal.revolve([[.078,0],[.03,-.024],[.014,-.024],[.014,0]],12,"#8d949d",mt(-.046,0,0)));const g=new ve;return n.attach(g,t,e),{group:g,tris:n.triangles}}function _v(s,t,e,n){const i=[];let r=0;const a=new yv(e),o=a.accent,l=ga(t==null?void 0:t.fork),c=ga(t==null?void 0:t.shock),u=ga(t==null?void 0:t.tires),f=ga(t==null?void 0:t.brakes),h=Qt(s.wheelRadius,.25,.42),d=Qt(s.wheelbase,.9,1.5)/2,m=!!s.fullSuspension,v=!!s.dualCrown,p=Qt(s.forkTravel||.12,.06,.24),g=m?Qt(s.shockTravel||.12,.05,.24)*.62:0,b=Ni.degToRad(v?63.5:m?65:66.5),x=Math.PI/2-b,y=mt(0,Math.sin(b),-Math.cos(b)),C=mt(0,Math.cos(b),Math.sin(b)),S=.046,w=h+p+.052,T=mt(0,h,d),_=mt(0,h,-d),M=T.clone().addScaledVector(C,-S).addScaledVector(y,w),A=v?.1:.112,z=M.clone().addScaledVector(y,.01),F=M.clone().addScaledVector(y,A),V=m?.028:.046,B=m?.442:.428,N=mt(0,h-V,-d+Math.sqrt(B*B-V*V)),H=Ni.degToRad(m?75:73),O=mt(0,Math.sin(H),-Math.cos(H)),$=m?.4:.41,q=N.clone().addScaledVector(O,$),et=N.clone().addScaledVector(O,$*.83),pt=F.clone().addScaledVector(y,-.03).addScaledVector(C,-.012),xt=z.clone().addScaledVector(y,.03).addScaledVector(C,-.014),U=N.clone().add(mt(0,.03,.036)),X=new ve,Q=new Zn;a.tube(Q.paint,z,F,.032,.031,12,!1),Q.metal.tube(z.clone().addScaledVector(y,-.01),z,.034,.034,12,de),Q.metal.tube(F,F.clone().addScaledVector(y,.008),.033,.03,12,de);{const zt=z.clone().lerp(F,.5).addScaledVector(C,.0315);Q.paint.box(zt.x,zt.y,zt.z,.03,.05,.006,a.decal,-x,0,0)}a.tube(Q.paint,U,xt,.035,.033,12,!0,.86),a.tube(Q.paint,et,pt,.022,.027,12,!0,.92),a.tube(Q.paint,N,q,.023,.021,12,!1);{const zt=et.clone().lerp(pt,.2);a.tube(Q.paint,zt,q.clone().addScaledVector(O,-.022),.015,.015,10,!1)}a.tube(Q.paint,xt.clone().lerp(U,.2).add(mt(0,.03,-.012)),pt.clone().lerp(et,.14).add(mt(0,-.012,0)),.013,.013,8,!1),Q.paint.cylX(N.x,N.y,N.z,.037,.09,12,a.primary);{const zt=xt.clone().sub(U).normalize(),me=Math.atan2(zt.y,zt.z),oe=U.clone().addScaledVector(zt,.13).add(mt(0,-Math.cos(me)*.03,Math.sin(me)*.03));Q.matte.box(oe.x,oe.y,oe.z,.05,.016,.2,Fn,-me,0,0);for(let le=0;le<5;le++){const Re=.4+le*.062,Ne=U.clone().lerp(xt,Re),rn=le===2?.02:.034;for(const Ye of[-1,1])Q.paint.box(Ye*.0305,Ne.y,Ne.z,.003,.024,rn,a.decal,-me,0,0)}}Q.metal.tube(q.clone().addScaledVector(O,-.012),q.clone().addScaledVector(O,.008),.0255,.0255,8,o),Q.metal.tube(q,q.clone().addScaledVector(O,.052),.0155,.0155,6,Fn);const k=q.clone().addScaledVector(O,.062);Q.metal.box(k.x,k.y,k.z,.03,.02,.05,de);const G=k.clone().add(mt(0,.012,-.012));{const oe=[[-.128,.05,.004,.022],[-.09,.07,-.006,.026],[-.02,.064,-.008,.022],[.06,.03,-.004,.018],[.13,.02,0,.014]].map(([le,Re,Ne,rn])=>Xe(le,Re,Ne,rn,.28).map(Ye=>Ye.applyAxisAngle(mt(1,0,0),.05).add(G)));Q.matte.loft(oe,"#1d1e22",!0,!0);for(const le of[-1,1])Q.metal.tube(G.clone().add(mt(le*.022,-.004,-.07)),G.clone().add(mt(le*.018,-.006,.07)),.0035,.0035,3,Bn)}const nt=G.clone().add(mt(0,.024,0)),lt=m?N.clone().add(mt(0,.1,-.022)):N.clone(),_t=new ve;_t.position.copy(lt);const tt=new Zn,Z=_.clone().sub(lt),L=mt(0,.2,-.066),yt=mt(0,.205,-.02);if(m){for(const zt of[-1,1]){const me=mt(zt*.05,0,0),oe=mt(zt*.068,Z.y*.42,Z.z*.42),le=mt(zt*.078,Z.y,Z.z),Re=mt(zt*.047,L.y,L.z);a.tube(tt.paint,me,oe,.0175,.016,6,!1),a.tube(tt.paint,oe,le,.016,.013,6,!1),a.tube(tt.paint,le,Re,.012,.0135,6,!1),a.tube(tt.paint,Re,me,.014,.016,6,!1),tt.paint.tube(Re,mt(zt*.024,yt.y,yt.z),.011,.01,4,a.primary),tt.paint.box(le.x,le.y,le.z,.012,.046,.05,a.primary)}tt.metal.cylX(0,0,0,.0155,.128,6,o),tt.metal.cylX(yt.x,yt.y,yt.z,.009,.066,6,de),tt.metal.cylX(0,L.y,L.z,.008,.108,6,de)}else{const zt=et.clone().sub(lt).add(mt(0,.012,-.004));for(const oe of[-1,1]){const le=mt(oe*.04,.002,-.03),Re=mt(oe*.064,Z.y*.4,Z.z*.4),Ne=mt(oe*.074,Z.y,Z.z);a.tube(tt.paint,le,Re,.016,.015,6,!1),a.tube(tt.paint,Re,Ne,.015,.012,6,!1),a.tube(tt.paint,Ne,mt(oe*.03,zt.y,zt.z),.0105,.012,6,!1),tt.paint.box(Ne.x,Ne.y,Ne.z,.012,.046,.05,a.primary)}tt.paint.cylX(0,Z.y*.3+.004,Z.z*.3-.02,.011,.1,5,a.primary);const me=mt(0,zt.y,zt.z).lerp(mt(0,Z.y,Z.z),.24);tt.paint.cylX(me.x,me.y,me.z,.009,.075,5,a.primary)}tt.metal.cylX(Z.x,Z.y,Z.z,.0085,.172,6,de),tt.metal.box(.058,Z.y+.062,Z.z+.058,.024,.05,.036,f>=3?o:de,-.6,0,0),tt.metal.box(-.09,Z.y-.046,Z.z+.004,.02,.05,.05,de,.3,0,0);const ct=mt(-.066,Z.y-.086,Z.z+.018),bt=mt(-.066,Z.y-.168,Z.z+.05);tt.metal.tube(mt(-.079,ct.y,ct.z),mt(-.079,bt.y,bt.z),.012,.012,4,de,{flatX:.3}),tt.metal.cylX(ct.x,ct.y,ct.z,.02,.008,8,o),tt.metal.cylX(bt.x,bt.y,bt.z,.022,.008,8,o),tt.metal.tube(mt(-.066,bt.y-.018,bt.z-.012),mt(-.066,ct.y,ct.z-.02),.005,.005,4,Ph,{flatX:.6}),tt.attach(_t,n,i),r+=tt.triangles;const St=Lh({radius:h,rimColor:e.rimColor,rear:!0,tireLevel:u,brakeLevel:f},n,i),Vt=St.group;r+=St.tris,Vt.position.copy(Z),_t.add(Vt),X.add(_t);let At=null,I=null,E=null;const j=lt.clone().add(yt),ht=mt();let ft=.22,it=.12,Nt=.1;if(m){const zt=xt.clone().sub(U).normalize(),me=mt(0,zt.z,-zt.y);let oe=1e9;for(let Ye=.12;Ye<=.8;Ye+=.01){const P=U.clone().lerp(xt,Ye).addScaledVector(me,.052),Y=Math.abs(P.distanceTo(j)-.225);Y<oe&&P.z>j.z+.08&&(oe=Y,ht.copy(P))}oe>1e8&&ht.copy(U.clone().lerp(xt,.4).addScaledVector(me,.052)),ft=ht.distanceTo(j),it=ft*.52;for(const Ye of[-1,1]){const P=ht.clone().addScaledVector(me,-.03);Q.paint.box(Ye*.02,(P.y+ht.y)/2,(P.z+ht.z)/2,.007,.05,.034,a.primary,Math.atan2(zt.y,zt.z)*-1,0,0)}Q.metal.cylX(ht.x,ht.y,ht.z,.008,.056,6,de),At=new ve;const le=new Zn,Re=c===3?.016:.024;le.metal.tube(mt(0,.012,0),mt(0,it,0),Re,Re,8,c===1?"#2b2e34":Fn),le.metal.tube(mt(0,it-.012,0),mt(0,it,0),Re+.004,Re+.004,8,c===1?Bn:o),le.metal.cylX(0,0,0,.013,.03,6,de),c>=2&&(le.metal.tube(mt(0,0,-.036),mt(0,it*.82,-.036),.014,.014,6,Fn),le.metal.tube(mt(0,it*.82,-.036),mt(0,it*.82+.01,-.036),.012,.012,6,o),le.metal.box(0,.012,-.02,.024,.02,.03,Fn)),c===3&&le.metal.tube(mt(0,it*.3,0),mt(0,it*.3+.008,0),.03,.03,8,de),le.attach(At,n,i),r+=le.triangles,X.add(At),I=new ve;const Ne=new Zn,rn=c===1?Ol:c===2?"#c79a3a":Ol;if(Ne.metal.tube(mt(0,.008,0),mt(0,ft*.62,0),c===3?.007:.011,c===3?.007:.011,6,rn),Ne.metal.cylX(0,0,0,.012,.03,6,de),c===3&&Ne.metal.tube(mt(0,.014,0),mt(0,.022,0),.03,.03,8,de),Ne.attach(I,n,i),r+=Ne.triangles,X.add(I),c===3){const Ye=new fn;Nt=ft-it*.7-.022;const P=6;for(let st=0;st<P;st++){const ot=(st+.5)/P*Nt,J=Nt/P*.3;Ye.revolve([[.03,-J],[.03,J],[.021,J],[.021,-J]],7,o,mt(0,ot,0),"y")}const Y=Ye.build();i.push(Y),r+=Ye.triangles,E=new Kt(Y,n.metal),E.castShadow=!0,I.add(E),E.position.y=.022}}Q.attach(X,n,i),r+=Q.triangles;const Ct=.165,Lt=.138,rt=new ve;rt.position.copy(N);{const zt=new Zn;zt.metal.cylX(0,0,0,.012,.165,6,de),zt.metal.box(-.079,0,Ct/2,.015,.03,Ct+.034,de),zt.metal.box(.079,0,-Ct/2,.015,.03,Ct+.034,de),zt.metal.cylX(-.079,0,0,.022,.018,6,de),zt.metal.cylX(.079,0,0,.022,.018,6,de),zt.metal.cylX(-.092,0,Ct,.007,.03,5,Bn),zt.metal.cylX(.092,0,-Ct,.007,.03,5,Bn),zt.metal.revolve([[.071,-.0025],[.071,.0025],[.055,.0025],[.055,-.0025]],12,Fn,mt(-.056,0,0));for(let me=0;me<4;me++){const oe=me/4*Math.PI*2+.4;zt.metal.box(-.058,Math.cos(oe)*.036,Math.sin(oe)*.036,.005,.05,.014,o,oe,0,0)}zt.attach(rt,n,i),r+=zt.triangles}X.add(rt);const K=zt=>{const me=new ve,oe=new Zn;oe.metal.box(0,0,0,.1,.016,.105,o),oe.metal.box(0,0,0,.104,.008,.04,de);for(const le of[-.04,.04])for(const Re of[-.042,.042])oe.metal.box(le,.0105,Re,.008,.005,.008,Bn);return oe.metal.cylX(-zt*.052,0,0,.007,.02,5,Bn),oe.attach(me,n,i),r+=oe.triangles,me},dt=K(1),Mt=K(-1);X.add(dt,Mt);const vt=new Ae(.007,1,.011);vt.translate(0,.5,0);{const zt=new Float32Array(vt.getAttribute("position").count*3),me=new Tt(Ph);for(let oe=0;oe<zt.length;oe+=3)zt[oe]=me.r,zt[oe+1]=me.g,zt[oe+2]=me.b;vt.setAttribute("color",new Ue(zt,3))}i.push(vt);const Et=new Kt(vt,n.metal),Ut=new Kt(vt,n.metal);X.add(Et,Ut),r+=24;const It=new ve;It.position.copy(M),It.rotation.x=-x;const Wt=new ve;It.add(Wt),X.add(It);const W=v?.078:.066,wt=v?.0205:.0185,at=l===1?"#aab1ba":l===2?"#22252a":"#b98a2e",ut=new Zn;ut.metal.box(0,-.016,.012,W*2+.056,.036,.058,de);const Dt=v?A+.03:-.016;for(const zt of[-1,1])ut.metal.tube(mt(zt*W,Dt,.014),mt(zt*W,-(p+.15),.014),wt,wt,12,at);const gt=mt();if(v){ut.metal.box(0,A+.018,.012,W*2+.054,.028,.062,de);for(const zt of[-1,1])ut.metal.tube(mt(zt*W,A+.03,.014),mt(zt*W,A+.042,.014),wt+.003,wt,8,zt>0?o:Bn);ut.metal.box(0,A+.044,.026,.06,.03,.066,de),ut.metal.box(0,A+.052,.058,.07,.04,.014,Fn),ut.metal.tube(mt(0,A+.03,0),mt(0,A+.038,0),.016,.014,6,o),gt.set(0,A+.052,.044)}else ut.metal.tube(mt(0,A+.006,0),mt(0,A+.024,0),.02,.02,8,Fn),ut.metal.box(0,A+.044,0,.042,.042,.046,de),ut.metal.box(0,A+.046,.03,.038,.034,.05,de),ut.metal.box(0,A+.046,.058,.05,.042,.012,Fn),ut.metal.tube(mt(0,A+.065,0),mt(0,A+.071,0),.016,.014,6,o),gt.set(0,A+.046,.048);ut.attach(Wt,n,i),r+=ut.triangles;const Bt=new ve;Bt.position.copy(gt),Bt.rotation.x=x,Wt.add(Bt);const qt=new Zn,te=v?.024:.034,$t=[],Fe=new ve,Je=new ve;qt.metal.tube(mt(-.046,0,0),mt(.046,0,0),.0165,.0165,12,de);for(const zt of[-1,1]){const me=mt(zt*.045,0,0),oe=mt(zt*.118,te*.82,-.008),le=mt(zt*.39,te+.012,-.046),Re=le.clone().sub(oe).normalize();qt.metal.tube(me,oe,.015,.012,12,de),qt.metal.tube(oe,le.clone().addScaledVector(Re,-.128),.012,.0115,12,de);const Ne=le.clone().addScaledVector(Re,-.132);qt.matte.tube(Ne,le,.0172,.0172,12,"#15161a"),qt.metal.tube(Ne.clone().addScaledVector(Re,-.008),Ne,.0195,.0195,12,o),qt.metal.tube(le,le.clone().addScaledVector(Re,.006),.019,.016,12,de),$t.push(le.clone().addScaledVector(Re,-.064));const rn=le.clone().addScaledVector(Re,-.172);qt.metal.box(rn.x,rn.y-.002,rn.z+.012,.018,.026,.036,de),qt.metal.tube(rn.clone().add(mt(0,-.006,.026)),rn.clone().add(mt(-zt*.055,-.004,.03)),.009,.008,5,f>=3?o:Fn);const Ye=zt>0?Fe:Je;Ye.position.copy(rn).add(mt(0,-.01,.03));const P=new Zn;P.metal.tube(mt(0,0,0),mt(zt*.03,-.004,.018),.0055,.005,4,Bn),P.metal.tube(mt(zt*.03,-.004,.018),mt(zt*.105,-.012,.016),.005,.0042,4,Bn),P.attach(Ye,n,i),r+=P.triangles,Bt.add(Ye),qt.metal.box(rn.x-zt*.03,rn.y-.022,rn.z+.004,.03,.014,.03,Fn)}qt.attach(Bt,n,i),r+=qt.triangles;const Tn=new ve;Wt.add(Tn);const $e=new Zn,Qe=-(p+.056),An=e.forkColor;for(const zt of[-1,1])$e.metal.tube(mt(zt*W,Qe,.014),mt(zt*W,Qe+.014,.014),.0285,.026,12,Fn),$e.paint.tube(mt(zt*W,Qe,.014),mt(zt*W,-w+.05,.02),.0272,.0245,12,An),$e.paint.tube(mt(zt*W,-w+.05,.02),mt(zt*W,-w-.022,S-.002),.0245,.019,12,An),$e.paint.box(zt*W,-w,S,.03,.044,.046,An),$e.paint.tube(mt(zt*W,Qe-.045,.034),mt(zt*.04,Qe+.03,.058),.014,.013,10,An),$e.paint.box(zt*(W+.0262),Qe-.11,.016,.003,.085,.022,a.decal);$e.paint.box(0,Qe+.031,.058,.094,.024,.024,An),$e.metal.cylX(0,-w,S,.009,W*2+.04,6,de),$e.metal.box(W-.02,-w+.07,S-.062,.024,.052,.036,f>=3?o:de,.7,0,0),$e.attach(Tn,n,i),r+=$e.triangles;const Gn=Lh({radius:h,rimColor:e.rimColor,rear:!1,tireLevel:u,brakeLevel:f},n,i),bs=Gn.group;r+=Gn.tris,bs.position.set(0,-w,S),Tn.add(bs);const Wi=zt=>zt.clone().applyAxisAngle(mt(1,0,0),x).add(gt).applyAxisAngle(mt(1,0,0),-x).add(M),Nr=Wi($t[0]),xs=Wi($t[1]);return{chassis:X,swingarm:_t,rearWheel:Vt,frontWheel:bs,crank:rt,pedalL:dt,pedalR:Mt,steerTilt:It,steerSpin:Wt,forkLower:Tn,leverL:Fe,leverR:Je,shockBody:At,shockShaft:I,shockCoil:E,chainTop:Et,chainBottom:Ut,geos:i,triangles:r,bb:N,rearAxle:_,frontAxle:T,crown:M,steerAxis:y,headAngle:b,swingPivot:lt,swingArmLen:Math.abs(Z.z),travelFront:p,travelRear:g,crankLen:Ct,pedalX:Lt,gripL:xs,gripR:Nr,saddleTop:nt,saddleRearZ:G.z-.13,saddleNoseZ:G.z+.13,shockFrameEye:ht,shockArmEye:j,shockRestLen:ft,shockBodyLen:it,coilRestLen:Nt,chainRingTop:N.clone().add(mt(-.056,.069,0)),chainRingBottom:N.clone().add(mt(-.056,-.069,0)),chainCogTop:_.clone().add(mt(-.058,.06,0)),chainPulley:lt.clone().add(mt(-.066,bt.y-.02,bt.z)),comHeight:h+.45}}const Jt={thigh:.44,shin:.43,upperArm:.3,forearm:.26,torso:.5,hipHalf:.095,shoulderHalf:.19,neck:.08,headUp:.1,ankleHeight:.086,wristUp:.03},kt={pelvis:0,chest:1,neckBase:2,headBase:3,head:4,shL:5,elL:6,wrL:7,shR:8,elR:9,wrR:10,hipL:11,knL:12,anL:13,hipR:14,knR:15,anR:16},Ws=17,fe={pelvis:0,chest:1,head:2,handL:3,handR:4,footL:5,footR:6},va=7;class ba{constructor(){R(this,"j",[]);R(this,"q",[]);R(this,"eye",new D);R(this,"cam",new D);for(let t=0;t<Ws;t++)this.j.push(new D);for(let t=0;t<va;t++)this.q.push(new Pe)}copy(t){for(let e=0;e<Ws;e++)this.j[e].copy(t.j[e]);for(let e=0;e<va;e++)this.q[e].copy(t.q[e]);return this.eye.copy(t.eye),this.cam.copy(t.cam),this}transform(t,e){for(let n=0;n<Ws;n++)this.j[n].applyMatrix4(t);for(let n=0;n<va;n++)this.q[n].premultiply(e);return this.eye.applyMatrix4(t),this.cam.applyMatrix4(t),this}blend(t,e,n){for(let i=0;i<Ws;i++)this.j[i].lerpVectors(t.j[i],e.j[i],n);for(let i=0;i<va;i++)this.q[i].slerpQuaternions(t.q[i],e.q[i],n);return this.eye.lerpVectors(t.eye,e.eye,n),this.cam.lerpVectors(t.cam,e.cam,n),this}}function Mv(){return{bb:mt(),pedalL:mt(),pedalR:mt(),footPitchL:0,footPitchR:0,gripL:mt(),gripR:mt(),restGripL:mt(),restGripR:mt(),barRight:mt(-1,0,0),barFwd:mt(0,0,1),barUp:mt(0,1,0),saddleTop:mt(),saddleRearZ:0,saddleNoseZ:0,rearTyreTopY:0,rearAxleZ:0,crouch:0,shift:0,lean:0,pedal:0,crankAngle:0,handsOff:0,armsOut:0,airExtend:0,airTuck:0,heave:0,pitchComp:0,rollComp:0,yawComp:0,steer:0,spinLead:0,flipTuck:0,flipLook:0,style:0,pop:0,tilt:new Pe}}const Zt={helmet:"#f0eee8",helmetDark:"#1b1e24",lens:"#0c0e13",lensFrame:"#161920",jersey:"#2b303c",jerseyShade:"#1f232c",collar:"#15181f",pants:"#464b57",pantsDark:"#323640",glove:"#1a1d24",gloveDark:"#111318",shoe:"#17191f",sole:"#2a231c",strap:"#1c2028"},Se=new D,Ji=new D,mn=new D,Sn=new D,Fi=new D,dn=new D,Fs=new D,xa=new D,zo=new D,Yn=new Pe,ya=new Pe,_a=new Pe,Ma=new sn,Sv=new D(1,0,0),Sa=new D(0,1,0),kh=new D(0,0,1),wv=new D,Tv=new D,Av=new D,Ev=new D,Cv=new D,Rv=new D,Pv=new D;function Dh(s,t,e,n,i,r){Sn.subVectors(t,s);let a=Sn.length();a<1e-5?(Sn.set(0,-1,0),a=1e-5):Sn.multiplyScalar(1/a);const o=Qt(a,Math.abs(e-n)+1e-4,e+n-1e-4),l=(e*e-n*n+o*o)/(2*o),c=Math.sqrt(Math.max(0,e*e-l*l));Fi.copy(i).addScaledVector(Sn,-i.dot(Sn)),Fi.lengthSq()<1e-8&&(Fi.set(0,0,1).addScaledVector(Sn,-Sn.z),Fi.lengthSq()<1e-8&&Fi.set(1,0,0)),Fi.normalize(),r.copy(s).addScaledVector(Sn,l).addScaledVector(Fi,c)}class Lv{constructor(t,e){R(this,"group",new ve);R(this,"triangles",0);R(this,"geos",[]);R(this,"mats");R(this,"pelvis");R(this,"torso");R(this,"neck");R(this,"head",new ve);R(this,"headMeshes",[]);R(this,"upperArm",[]);R(this,"firstPerson",!1);R(this,"fpStyle",0);R(this,"forearm",[]);R(this,"hand",[]);R(this,"finger",[]);R(this,"thigh",[]);R(this,"shin",[]);R(this,"foot",[]);R(this,"fpHidden",[]);this.mats=t,this.group.matrixAutoUpdate=!0,this.build(e)}dispose(){for(const t of this.geos)t.dispose();this.geos.length=0,this.group.clear()}mesh(t,e,n=this.group){const i=t.build();this.geos.push(i),this.triangles+=t.triangles;const r=new Kt(i,e);return r.castShadow=!0,r.receiveShadow=!0,r.frustumCulled=!1,n.add(r),r}build(t){const e=this.mats.matte,n=new Tt(t||"#f97316");{const i=new fn;i.loft([De(-.115,.114,.08,14,-.004),De(-.045,.156,.102,14,-.004),De(.04,.154,.102,14,0),De(.095,.152,.1,14,.003)],[Zt.pants,Zt.pants,Zt.jerseyShade],!0,!0),this.pelvis=this.mesh(i,e),this.fpHidden.push(this.pelvis)}{const i=new fn,r=Zt.jersey;i.loft([De(.05,.153,.102,14,0),De(.185,.152,.1,14,.004),De(.3,.168,.112,14,.01),De(.38,.18,.118,14,.012),De(.46,.186,.106,14,.006),De(.515,.122,.08,14,-.003),De(.548,.068,.064,14,-.002)],[Zt.jerseyShade,r,r,r,Zt.jerseyShade,Zt.collar],!0,!0),this.torso=this.mesh(i,e),this.fpHidden.push(this.torso)}{const i=new fn;i.tube(mt(0,-.02,0),mt(0,Jt.neck+.04,0),.052,.048,12,Zt.collar),this.neck={mesh:this.mesh(i,e),rest:1},this.fpHidden.push(this.neck.mesh)}{const i=new fn;i.loft([De(-.092,.072,.084,14,-.008),De(-.02,.094,.108,14,-.005),De(.05,.092,.104,14,0)],Zt.helmetDark,!0,!0),i.box(0,-.008,.084,.12,.042,.03,Zt.helmetDark);const r=[De(-.088,.104,.122,16,-.01,.02,-.03),De(-.032,.116,.136,16,-.01,.01,-.02),De(.038,.118,.14,16,-.01,0,0),De(.098,.103,.122,16,-.012,0,0),De(.14,.064,.08,16,-.014,0,0)];i.loft(r,[Zt.helmetDark,Zt.helmet,Zt.helmet,Zt.helmet],!0,!0),i.loft([Xe(.015,.106,-.092,-.028,.26),Xe(.078,.092,-.098,-.032,.28),Xe(.132,.064,-.096,-.034,.3),Xe(.158,.038,-.086,-.038,.34)],[Zt.helmet,Zt.helmet,Zt.helmet],!0,!0),i.loft([Xe(.02,.103,-.098,-.086,.28),Xe(.082,.089,-.104,-.091,.3),Xe(.148,.044,-.096,-.083,.34)],[Zt.helmetDark,Zt.helmetDark],!0,!0),i.box(0,-.062,.156,.044,.018,.01,Zt.helmetDark,.08,0,0),i.box(0,.142,-.01,.03,.007,.125,n),i.box(0,.114,-.108,.03,.007,.095,n,-.72,0,0),i.loft([Xe(.086,.094,.052,.068,.22),Xe(.154,.08,.06,.073,.22),Xe(.22,.05,.064,.073,.26)],[Zt.helmet,Zt.helmet],!0,!0),i.box(0,.072,.155,.028,.006,.11,n,-.08,0,0);for(const c of[-1,1])i.box(c*.116,.008,-.004,.012,.032,.18,Zt.strap,.03,c*.07,0);i.box(0,.01,-.136,.154,.032,.014,Zt.strap),i.box(0,.008,.112,.094,.056,.024,Zt.lensFrame);for(const c of[-1,1])i.box(c*.066,.008,.103,.054,.055,.024,Zt.lensFrame,0,c*.34,0),i.box(c*.098,.008,.082,.034,.052,.028,Zt.lensFrame,0,c*.72,0);const a=this.mesh(i,e,this.head),o=new fn;o.box(0,.008,.121,.088,.042,.012,Zt.lens);for(const c of[-1,1])o.box(c*.064,.008,.112,.05,.041,.012,Zt.lens,0,c*.34,0),o.box(c*.093,.008,.092,.028,.039,.014,Zt.lens,0,c*.72,0);const l=this.mesh(o,this.mats.metal,this.head);this.headMeshes.push(a,l),this.fpHidden.push(a,l),this.group.add(this.head)}for(let i=0;i<2;i++){const r=new fn;r.blob(0,0,0,.066,Zt.jersey,1,1,1,1),r.tube(mt(0,0,0),mt(0,Jt.upperArm,0),.055,.045,12,Zt.jersey,{caps:!1}),r.blob(0,Jt.upperArm,0,.046,Zt.jerseyShade,1,1,1,1),this.upperArm.push({mesh:this.mesh(r,e),rest:Jt.upperArm});const a=new fn;a.tube(mt(0,0,0),mt(0,Jt.forearm-.038,0),.045,.036,12,Zt.jersey,{caps:!1}),a.tube(mt(0,Jt.forearm-.042,0),mt(0,Jt.forearm-.024,0),.038,.036,12,n,{caps:!1}),a.tube(mt(0,Jt.forearm-.024,0),mt(0,Jt.forearm+.004,0),.036,.034,12,Zt.gloveDark),this.forearm.push({mesh:this.mesh(a,e),rest:Jt.forearm});const o=i===0?1:-1,l=new fn;l.box(0,.04,.004,.09,.08,.034,Zt.glove,.1,0,0),l.box(0,.088,-.022,.09,.04,.056,Zt.glove,.3,0,0),l.box(0,.07,-.052,.086,.05,.022,Zt.gloveDark,0,0,0),l.box(o*.05,.05,-.03,.022,.06,.026,Zt.gloveDark,.5,0,0),l.box(0,.058,.023,.046,.022,.005,Zt.gloveDark,.1,0,0);const c=this.mesh(l,e);this.hand.push(c);const u=new fn;u.box(0,.036,0,.02,.072,.018,Zt.gloveDark);const f=this.mesh(u,e,c);f.position.set(o*.03,.092,-.004),this.finger.push(f)}for(let i=0;i<2;i++){const r=new fn;r.blob(0,0,0,.092,Zt.pants,1,1,1,1),r.tube(mt(0,0,0),mt(0,.35,0),.092,.07,12,Zt.pants,{caps:!1}),r.tube(mt(0,.35,0),mt(0,Jt.thigh,0),.07,.062,12,Zt.pantsDark,{caps:!1}),this.thigh.push({mesh:this.mesh(r,e),rest:Jt.thigh});const a=new fn;a.blob(0,0,0,.06,Zt.pantsDark,1,1,1,1),a.loft([De(-.05,.056,.032,12,.036),De(0,.064,.036,12,.04),De(.075,.06,.032,12,.034),De(.14,.05,.026,12,.028)],Zt.pantsDark,!0,!0),a.tube(mt(0,0,0),mt(0,.16,-.004),.062,.06,12,Zt.pants,{caps:!1}),a.tube(mt(0,.16,-.004),mt(0,Jt.shin-.03,0),.06,.045,12,Zt.pants,{caps:!1}),a.tube(mt(0,Jt.shin-.03,0),mt(0,Jt.shin+.01,0),.046,.043,12,Zt.pantsDark),this.shin.push({mesh:this.mesh(a,e),rest:Jt.shin});const o=new fn,l=-.086;o.loft([Xe(-.08,.041,l,l+.02,.25),Xe(0,.051,l,l+.02,.2),Xe(.12,.054,l,l+.02,.2),Xe(.2,.037,l,l+.018,.3)],Zt.sole,!0,!0),o.loft([Xe(-.076,.038,l+.02,l+.08,.3),Xe(-.02,.045,l+.02,l+.1,.3),Xe(.04,.048,l+.02,l+.086,.3),Xe(.12,.05,l+.02,l+.058,.3),Xe(.192,.035,l+.018,l+.042,.3)],Zt.shoe,!0,!0),o.box(0,l+.072,.055,.05,.012,.07,Zt.gloveDark,.42,0,0),this.foot.push(this.mesh(o,e))}}setFirstPerson(t){if(this.firstPerson=t,!t){for(const e of this.upperArm)e.mesh.material=this.mats.matte;for(const e of this.thigh)e.mesh.material=this.mats.matte}for(const e of this.fpHidden){const n=e===this.headMeshes[1];e.material=t?this.mats.shadowOnly:n?this.mats.metal:this.mats.matte}}solveRide(t,e){const n=e.j,i=e.q,r=Qt(t.crouch,0,1),a=Qt(t.shift,-1,1),o=Math.max(0,-a),l=Math.max(0,a),c=Qt(t.lean,-1,1),u=Qt(t.pedal,0,1),f=Qt(t.handsOff,0,1),h=Qt(t.armsOut,0,1),d=h*h*(3-2*h),m=Qt(t.spinLead,-1,1),v=Math.abs(m),p=Qt(t.flipTuck,0,1),g=Qt(t.style,-1,1),b=Math.abs(g),x=Qt(t.pop,0,1),y=this.firstPerson?1:0,C=1-.65*y*Math.min(1,b*2.5);this.fpStyle=b;for(let k=0;k<2;k++){const G=k===0?1:-1,nt=k===0?t.pedalL:t.pedalR,lt=k===0?t.footPitchL:t.footPitchR,_t=i[k===0?fe.footL:fe.footR];Ma.set(lt,G*(.1+.05*Math.abs(c)),0,"YXZ"),_t.setFromEuler(Ma),Se.set(G*.004,.009+Jt.ankleHeight,-.085).applyQuaternion(_t),n[k===0?kt.anL:kt.anR].copy(nt).add(Se)}for(let k=0;k<2;k++){const G=k===0?1:-1,nt=k===0?t.gripL:t.gripR,lt=k===0?t.restGripL:t.restGripR,_t=i[k===0?fe.handL:fe.handR],tt=n[k===0?kt.wrL:kt.wrR],Z=.3+.25*r-.2*o;Fs.copy(t.barRight),xa.copy(t.barFwd).multiplyScalar(Math.cos(Z)).addScaledVector(t.barUp,-Math.sin(Z)),Ii(_t,xa,Fs),Se.set(0,-.068,Jt.wristUp).applyQuaternion(_t),tt.copy(nt).add(Se),f>.001&&(Fs.set(-1,0,0),xa.set(G*-.12,-.5,.86),Ii(Yn,xa,Fs),Ji.copy(lt).add(mn.set(G*.03,.13,-.15)),Se.set(0,-.068,Jt.wristUp).applyQuaternion(Yn),Ji.add(Se),tt.lerp(Ji,f),_t.slerp(Yn,f))}const S=Math.sin(t.crankAngle)*.014*u,w=n[kt.pelvis];w.set(c*.05+S+g*.085+m*.03,t.bb.y+.75-.2*r-.15*o+.02*l+.035*u+.05*t.airExtend-.08*t.airTuck+t.heave+.07*x-.07*v-.11*p-.03*b-.1*d,t.bb.z-.185-.03*r-.27*o+.17*l+.045*u-.04*f+Math.min(0,t.pitchComp)*.4-.05*d-.04*p);{const k=ln(t.saddleRearZ-.1,t.saddleRearZ+.02,w.z),G=Jn(t.rearTyreTopY+.165,t.saddleTop.y+.115,k);w.y<G&&(w.y=G)}let T=.7+.3*r-.2*o+.24*l+.04*u+t.pitchComp-.1*f-.12*t.airExtend;T+=.12*v+.24*p-.1*x,T=Jn(Qt(T,.05,1.35),.14,d*.92);const _=-c*.15+t.rollComp+Math.cos(t.crankAngle)*.03*u-m*.1,M=t.yawComp*C+t.steer*.18+c*.16+m*.3-g*.24*C,A=Jt.torso-.035*r,z=wv.set(0,Math.cos(T),Math.sin(T)).applyAxisAngle(kh,_),F=n[kt.chest];F.copy(w).addScaledVector(z,A);const V=(Jt.thigh+Jt.shin)*.985,B=(Jt.upperArm+Jt.forearm)*.985,N=Tv,H=Ev,O=Cv;for(let k=0;k<6;k++){z.subVectors(F,w).normalize(),N.set(Math.cos(M),0,-Math.sin(M)),N.addScaledVector(z,-N.dot(z)).normalize(),O.set(0,1,0).lerp(z,.5).normalize(),H.set(Math.cos(M*.35),0,-Math.sin(M*.35)),H.addScaledVector(O,-H.dot(O)).normalize();for(let nt=0;nt<2;nt++){const lt=nt===0?1:-1,_t=n[nt===0?kt.hipL:kt.hipR];_t.copy(w).addScaledVector(H,lt*Jt.hipHalf).addScaledVector(O,-.02);const tt=n[nt===0?kt.anL:kt.anR];Se.subVectors(tt,_t);const Z=Se.length();Z>V&&(Se.multiplyScalar((Z-V)/Z*.6),w.add(Se),F.add(Se))}for(let nt=0;nt<2;nt++){const lt=nt===0?1:-1,_t=n[nt===0?kt.shL:kt.shR];_t.copy(F).addScaledVector(N,lt*Jt.shoulderHalf).addScaledVector(z,-.012);const tt=n[nt===0?kt.wrL:kt.wrR];Se.subVectors(tt,_t);const Z=Se.length();Z>B&&(Se.multiplyScalar((Z-B)/Z*.7*(1-d)),F.add(Se),w.addScaledVector(Se,.3))}Se.subVectors(F,w);const G=Se.length();G>1e-5&&F.copy(w).addScaledVector(Se,A/G)}z.subVectors(F,w).normalize(),N.set(Math.cos(M),0,-Math.sin(M)),Ii(i[fe.chest],z,N),O.set(0,1,0).lerp(z,.5).normalize(),H.set(Math.cos(M*.35),0,-Math.sin(M*.35)),Ii(i[fe.pelvis],O,H),N.set(1,0,0).applyQuaternion(i[fe.chest]);const $=Av.set(0,0,1).applyQuaternion(i[fe.chest]);H.set(1,0,0).applyQuaternion(i[fe.pelvis]),O.set(0,1,0).applyQuaternion(i[fe.pelvis]);for(let k=0;k<2;k++){const G=k===0?1:-1,nt=c*G<0?Math.abs(c):0,lt=c*G>0?Math.abs(c):0,_t=n[k===0?kt.hipL:kt.hipR];_t.copy(w).addScaledVector(H,G*Jt.hipHalf).addScaledVector(O,-.02);const tt=n[k===0?kt.anL:kt.anR],Z=m*G>0?v:-.2*v,L=g*G>0?b:-.3*b;dn.set(G*(.16+.3*nt+.12*lt+.12*r+.1*f*(1-d)+.5*Z+.36*L-.3*d),.2,1),Dh(_t,tt,Jt.thigh,Jt.shin,dn,n[k===0?kt.knL:kt.knR]);const yt=n[k===0?kt.shL:kt.shR];yt.copy(F).addScaledVector(N,G*Jt.shoulderHalf).addScaledVector(z,-.012);const ct=n[k===0?kt.wrL:kt.wrR];if(d>.001){Se.copy(N).multiplyScalar(G*.8).addScaledVector(Sa,.58).addScaledVector($,-.2).normalize(),Ji.copy(yt).addScaledVector(Se,(Jt.upperArm+Jt.forearm)*.955),ct.lerp(Ji,d);const bt=i[k===0?fe.handL:fe.handR];Ii(Yn,Se,mn.copy(Sa).multiplyScalar(G).addScaledVector($,-.2)),bt.slerp(Yn,d)}dn.copy(N).multiplyScalar(G*(.8+.3*r+.2*l-.45*lt)).addScaledVector($,-.6+.2*l-.2*lt).addScaledVector(Sa,-.5+.18*nt-.6*lt+.25*l),d>.001&&dn.lerp(mn.set(0,-1,0).addScaledVector($,-.5),d),y>0&&b>.001&&(Yn.copy(t.tilt).invert(),dn.addScaledVector(mn.set(0,-1,0).applyQuaternion(Yn),1.6*b)),Dh(yt,ct,Jt.upperArm,Jt.forearm,dn,n[k===0?kt.elL:kt.elR])}const q=n[kt.neckBase];q.copy(F).addScaledVector(z,.032).addScaledVector($,.006),Ma.set(.1-.3*d-Qt(t.flipLook,-1,1)*.6,Qt(t.steer*.55+c*.42+m*.95,-1.05,1.05),-c*.08-m*.1,"YXZ"),Yn.setFromEuler(Ma),ya.copy(t.tilt).invert();const et=1-2*(t.tilt.x*t.tilt.x+t.tilt.z*t.tilt.z),pt=ln(-.35,.35,et)*(1-p*.85);_a.identity().slerp(ya,pt).multiply(Yn);const xt=i[fe.head];xt.copy(i[fe.chest]).rotateTowards(_a,1.48);const U=Rv.set(0,1,0).applyQuaternion(xt),X=Pv.set(0,0,1).applyQuaternion(xt),Q=n[kt.headBase];mn.copy(z).multiplyScalar(.5).addScaledVector(U,.5).addScaledVector($,.12).normalize(),Q.copy(q).addScaledVector(mn,Jt.neck),n[kt.head].copy(Q).addScaledVector(U,Jt.headUp).addScaledVector(X,.018),e.eye.copy(n[kt.head]).addScaledVector(U,.012).addScaledVector(X,.1),e.cam.copy(F).add(mn.set(0,kv,Dv))}solveCrash(t,e,n,i){const r=i.j,a=i.q,o=n.j[kt.pelvis],l=.72,c=.125,u=Math.max(c+.2,o.y),f=(c-u+4.9*l*l)/l;let h;if(t<l)h=u+f*t-4.9*t*t;else{const q=t-l;h=c+.07*Math.abs(Math.sin(q*9))*Math.exp(-q*6.5)}const d=1-Math.exp(-2.5*t),m=r[kt.pelvis];m.set(o.x+e*.72*d,h,o.z+1.85*d);const v=Qt(t/.95,0,1),p=.5*(v*v*(3-2*v))+.5*(1-(1-v)*(1-v)),g=Jn(.7,Math.PI*1.5,p),b=e*.4*p,x=Math.sin(t*7.5)*.3*(1-p);Yn.setFromAxisAngle(Sa,b),ya.setFromAxisAngle(kh,x),_a.setFromAxisAngle(Sv,g);const y=Yn.multiply(ya).multiply(_a).clone(),C=ln(.22,.58,t)*(1-ln(.62,1.05,t)),S=ln(.62,1.05,t),w=Math.max(0,1-C-S),T=(1-p)*.22,_=(q,et,pt)=>{const xt=Uv[q],U=Fv[q],X=Nv[q];return pt.set(xt[0]*w+U[0]*C+X[0]*S+Math.sin(t*13+et)*T,xt[1]*w+U[1]*C+X[1]*S+Math.cos(t*11+et*1.7)*T*.6,xt[2]*w+U[2]*C+X[2]*S+Math.sin(t*9+et*2.3)*T),e<0&&(pt.x=-pt.x),pt.normalize().applyQuaternion(y)},A=e<0?1:0,z=new D(1,0,0).applyQuaternion(y),F=new D(0,0,1).applyQuaternion(y),V=_(0,.3,new D),B=r[kt.chest];B.copy(m).addScaledVector(V,Jt.torso),Ii(a[fe.chest],V,z),Ii(a[fe.pelvis],Se.copy(V).lerp(Ji.set(0,1,0).applyQuaternion(y),.5),z);const N=new D(1,0,0).applyQuaternion(a[fe.chest]),H=_(1,1.1,new D);r[kt.neckBase].copy(B).addScaledVector(V,.032),r[kt.headBase].copy(r[kt.neckBase]).addScaledVector(H,Jt.neck),r[kt.head].copy(r[kt.headBase]).addScaledVector(H,Jt.headUp),ma(a[fe.head],H,F);for(let q=0;q<2;q++){const et=q===0?1:-1,pt=q===A?0:1,xt=r[q===0?kt.shL:kt.shR],U=r[q===0?kt.elL:kt.elR],X=r[q===0?kt.wrL:kt.wrR];xt.copy(B).addScaledVector(N,et*Jt.shoulderHalf).addScaledVector(V,-.012);const Q=_(2+pt*2,2+q,mn);U.copy(xt).addScaledVector(Q,Jt.upperArm);const k=_(3+pt*2,3.1+q,mn);X.copy(U).addScaledVector(k,Jt.forearm),ma(a[q===0?fe.handL:fe.handR],k,F);const G=r[q===0?kt.hipL:kt.hipR],nt=r[q===0?kt.knL:kt.knR],lt=r[q===0?kt.anL:kt.anR];G.copy(m).addScaledVector(z,et*Jt.hipHalf).addScaledVector(V,-.02);const _t=_(6+pt*2,4.2+q,mn);nt.copy(G).addScaledVector(_t,Jt.thigh);const tt=_(7+pt*2,5.3+q,mn);lt.copy(nt).addScaledVector(tt,Jt.shin),Sn.copy(tt).multiplyScalar(-1),ma(a[q===0?fe.footL:fe.footR],Sn,Fi.copy(F).addScaledVector(_t,.4))}for(let q=0;q<Ws;q++){const et=Iv[q];r[q].y<et&&(r[q].y=et)}const O=Se.set(0,1,0).applyQuaternion(a[fe.head]),$=Ji.set(0,0,1).applyQuaternion(a[fe.head]);i.eye.copy(r[kt.head]).addScaledVector(O,.012).addScaledVector($,.1),i.cam.copy(i.eye)}applyPose(t,e,n){const i=t.j,r=t.q;this.pelvis.position.copy(i[kt.pelvis]),this.pelvis.quaternion.copy(r[fe.pelvis]),Se.subVectors(i[kt.chest],i[kt.pelvis]);const a=Se.length();Fs.set(1,0,0).applyQuaternion(r[fe.chest]),Ii(this.torso.quaternion,Se,Fs),this.torso.position.copy(i[kt.pelvis]),this.torso.scale.set(1,a/Jt.torso,1),zo.set(0,0,1).applyQuaternion(r[fe.chest]),this.poseSegment(this.neck,i[kt.neckBase],i[kt.headBase],zo,Jt.neck),this.head.position.copy(i[kt.head]),this.head.quaternion.copy(r[fe.head]);for(let o=0;o<2;o++){const l=i[o===0?kt.shL:kt.shR],c=i[o===0?kt.elL:kt.elR],u=i[o===0?kt.wrL:kt.wrR];mn.copy(l).add(u).multiplyScalar(.5),dn.subVectors(c,mn),dn.lengthSq()<1e-6&&dn.copy(zo).multiplyScalar(-1),this.poseSegment(this.upperArm[o],l,c,dn,Jt.upperArm);const f=this.firstPerson&&this.fpStyle>.12?this.mats.shadowOnly:this.mats.matte;this.upperArm[o].mesh.material!==f&&(this.upperArm[o].mesh.material=f),this.poseSegment(this.forearm[o],c,u,dn,Jt.forearm),this.hand[o].position.copy(u),this.hand[o].quaternion.copy(r[o===0?fe.handL:fe.handR]);const h=this.finger[o],d=Qt(e,0,1)*(1-n);h.rotation.x=Jn(-1.25,-.28,d)+n*.7,h.scale.set(1,Jn(.62,1,Math.max(d,n)),1);const m=i[o===0?kt.hipL:kt.hipR],v=i[o===0?kt.knL:kt.knR],p=i[o===0?kt.anL:kt.anR];mn.copy(m).add(p).multiplyScalar(.5),dn.subVectors(v,mn),dn.lengthSq()<1e-6&&dn.set(0,0,1).applyQuaternion(r[fe.pelvis]),this.poseSegment(this.thigh[o],m,v,dn,Jt.thigh);const g=this.firstPerson&&this.fpStyle>.2?this.mats.shadowOnly:this.mats.matte;this.thigh[o].mesh.material!==g&&(this.thigh[o].mesh.material=g),this.poseSegment(this.shin[o],v,p,dn,Jt.shin),this.foot[o].position.copy(p),this.foot[o].quaternion.copy(r[o===0?fe.footL:fe.footR])}}poseSegment(t,e,n,i,r){Sn.subVectors(n,e);const a=Sn.length();ma(t.mesh.quaternion,Sn,i),t.mesh.position.copy(e),t.mesh.scale.set(1,Math.max(.05,a/r),1)}}const kv=-.075,Dv=-.05,Iv=(()=>{const s=new Array(Ws).fill(.05);return s[kt.pelvis]=.115,s[kt.chest]=.11,s[kt.neckBase]=.1,s[kt.headBase]=.11,s[kt.head]=.135,s[kt.shL]=s[kt.shR]=.07,s[kt.elL]=s[kt.elR]=.05,s[kt.wrL]=s[kt.wrR]=.045,s[kt.hipL]=s[kt.hipR]=.1,s[kt.knL]=s[kt.knR]=.065,s[kt.anL]=s[kt.anR]=.075,s})(),Uv=[[0,1,.14],[0,1,-.2],[.4,.7,.6],[.15,.6,.8],[-.45,.5,.75],[-.1,.35,.95],[.22,-.9,.35],[.1,-.6,-.8],[-.26,-.95,-.1],[-.1,-.75,-.65]],Fv=[[0,.95,.32],[0,.9,.4],[.65,.1,.75],[-.3,.6,.7],[-.7,-.2,.6],[.2,.7,.6],[.26,-.45,.85],[0,-.85,-.5],[-.3,-.7,.65],[0,-.6,-.8]],Nv=[[.04,1,0],[.12,1,.02],[.86,.5,-.1],[.25,.95,-.04],[-.72,-.66,-.09],[-.3,-.95,-.03],[.28,-.95,-.05],[.12,-.99,-.03],[-.3,-.72,.62],[-.05,-.72,-.69]],Nn=new D,zv=new D,wa=new Pe,Ih=new Pe,Bv=new Pe,Uh=new sn,Ov=new D,Bo=new D(1,0,0),Hv=new D(0,0,1),Ns=new D,Qi=new D,Fh=new D,Nh=new se;function Ta(s,t,e){Qi.subVectors(e,t);const n=Qi.length();return n<1e-6?0:(Qi.multiplyScalar(1/n),Ns.set(1,0,0).addScaledVector(Qi,-Qi.x),Ns.lengthSq()<1e-8&&Ns.set(0,0,1),Ns.normalize(),Fh.crossVectors(Ns,Qi),Nh.makeBasis(Ns,Qi,Fh),s.quaternion.setFromRotationMatrix(Nh),s.position.copy(t),n)}function vi(s){let t=(s+Math.PI)%(Math.PI*2);return t<0&&(t+=Math.PI*2),t-Math.PI}function _n(s,t,e,n){return s+(t-s)*(1-Math.exp(-e*n))}class Yd{constructor(t,e,n){R(this,"root",new ve);R(this,"wheelPivot",new ve);R(this,"bikeBody",new ve);R(this,"mats");R(this,"rig");R(this,"rider");R(this,"spec");R(this,"upgrades");R(this,"livery");R(this,"firstPerson",!1);R(this,"last",null);R(this,"appliesSinceUpdate",0);R(this,"settled",!1);R(this,"coast",1);R(this,"pedal",0);R(this,"handsOff",0);R(this,"air",0);R(this,"heave",0);R(this,"heaveVel",0);R(this,"pivotY",0);R(this,"pivotZ",0);R(this,"crankShown",0);R(this,"prevCrank",0);R(this,"brake",0);R(this,"descent",0);R(this,"brakePose",0);R(this,"flipTuck",0);R(this,"flipRate",0);R(this,"prevPitch",0);R(this,"spinLead",0);R(this,"prevSpin",0);R(this,"landKick",0);R(this,"land",0);R(this,"wasGrounded",!0);R(this,"lastAirVy",0);R(this,"wasCrashed",!1);R(this,"fallDir",1);R(this,"haveRidePose",!1);R(this,"rideInput",Mv());R(this,"poseLocal",new ba);R(this,"poseRide",new ba);R(this,"poseCrash",new ba);R(this,"poseFinal",new ba);R(this,"chassisMatrix",new se);R(this,"chassisQuat",new Pe);R(this,"camRest",new D);this.spec=t,this.upgrades=e,this.livery=n,this.mats=vv(),this.root.rotation.order="YXZ",this.wheelPivot.rotation.order="YXZ",this.root.add(this.wheelPivot),this.wheelPivot.add(this.bikeBody),this.rebuild(t,e,n)}rebuild(t,e,n){if(this.spec=t,this.upgrades=e,this.livery=n,this.rig){this.bikeBody.remove(this.rig.chassis);for(const i of this.rig.geos)i.dispose()}this.rider&&(this.root.remove(this.rider.group),this.rider.dispose()),this.rig=_v(t,e,n,this.mats),this.bikeBody.add(this.rig.chassis),this.rider=new Lv(this.mats,n.accentColor),this.root.add(this.rider.group),this.rider.setFirstPerson(this.firstPerson),this.haveRidePose=!1,this.computeRestCam(),this.last?(this.applyState(this.last),this.appliesSinceUpdate=Math.max(0,this.appliesSinceUpdate-1)):(this.applyState(Yv),this.last=null,this.appliesSinceUpdate=0,this.settled=!1)}dispose(){for(const t of this.rig.geos)t.dispose();this.rider.dispose(),this.mats.paint.dispose(),this.mats.metal.dispose(),this.mats.matte.dispose(),this.mats.shadowOnly.dispose()}setFirstPerson(t){this.firstPerson=t,this.rider.setFirstPerson(t)}getHelmetWorldTransform(t,e){this.root.updateMatrixWorld(!0),t.copy(this.poseFinal.cam).applyMatrix4(this.root.matrixWorld),this.root.getWorldQuaternion(e)}getTriangleCount(){return this.rig.triangles+this.rider.triangles}update(t){const e=this.last;if(this.appliesSinceUpdate=0,!e||!(t>0))return;const n=Math.min(t,.1),i=this.targets(e);if(!this.settled){this.snapTo(i),this.settled=!0;return}this.coast=_n(this.coast,i.coast,i.coast>this.coast?5:12,n),this.pedal=_n(this.pedal,i.pedal,6,n),this.handsOff=_n(this.handsOff,i.handsOff,i.handsOff>this.handsOff?20:13,n),this.air=_n(this.air,i.air,9,n),this.brake=_n(this.brake,i.brake,18,n),this.descent=_n(this.descent,i.descent,5,n),this.brakePose=_n(this.brakePose,i.brakePose,i.brakePose>this.brakePose?9:5,n),this.flipTuck=_n(this.flipTuck,i.flipTuck,i.flipTuck>this.flipTuck?9:6,n);const r=!e.grounded&&!e.crashed,a=re(e.pitch),o=Qt(vi(a-this.prevPitch)/n,-12,12);this.prevPitch=a,this.flipRate=_n(this.flipRate,r?o:0,10,n);const l=r?re(e.spinAngle):0,c=Qt(vi(l-this.prevSpin)/n,-12,12);this.prevSpin=l;const u=r?Qt(c/4.5,-1,1):0;this.spinLead=_n(this.spinLead,u,Math.abs(u)>Math.abs(this.spinLead)?11:4.5,n);const f=!!e.grounded;if(f||(this.lastAirVy=re(e.vy)),f&&!this.wasGrounded&&!e.crashed){const g=Qt((-this.lastAirVy-1.2)/6.5,0,1);this.landKick=Math.max(this.landKick,g),this.heaveVel-=g*1.5}this.wasGrounded=f,this.landKick=_n(this.landKick,0,4,n),this.land=_n(this.land,e.crashed?0:this.landKick,24,n),this.pivotY=_n(this.pivotY,i.pivotY,16,n),this.pivotZ=_n(this.pivotZ,i.pivotZ,16,n);const h=Qt(-re(e.suspensionVel)*.042,-.1,.065)*(e.crashed?0:1),d=170,m=17;this.heaveVel+=(d*(h-this.heave)-m*this.heaveVel)*n,this.heave=Qt(this.heave+this.heaveVel*n,-.13,.085);const v=re(e.crankAngle);this.crankShown+=vi(v-this.crankShown)*(1-this.coast)*(1-Math.exp(-10*n));const p=Math.round(this.crankShown/Math.PI)*Math.PI;this.crankShown+=(p-this.crankShown)*this.coast*(1-Math.exp(-7*n))}targets(t){const e=this.spec.wheelbase*.5,n=Qt(re(t.pedalCadence),0,1);let i=t.grounded?0:this.rig.comHeight,r=0;t.grounded&&t.pivotMode==="rear"?(r=-e,i=this.spec.wheelRadius):t.grounded&&t.pivotMode==="front"&&(r=e,i=this.spec.wheelRadius);const a=t.grounded&&!t.crashed,o=!t.grounded&&!t.crashed,l=ln(2.5,8,Math.abs(re(t.speed)));return{descent:a?ln(.1,.42,-re(t.groundPitch)):0,brakePose:a?Qt(re(t.brakeInput),0,1)*l:0,flipTuck:o?ln(.7,1.35,Math.abs(vi(re(t.pitch)))):0,coast:n<.05?1:0,pedal:n,handsOff:Math.max(t.barspinActive?1:0,Qt(re(t.noHandAmount),0,1)),air:t.grounded?0:1,brake:Qt(re(t.brakeInput),0,1),pivotY:i,pivotZ:r}}snapTo(t){this.coast=t.coast,this.pedal=t.pedal,this.handsOff=t.handsOff,this.air=t.air,this.brake=t.brake,this.descent=t.descent,this.brakePose=t.brakePose,this.flipTuck=t.flipTuck,this.flipRate=0,this.landKick=0,this.land=0;const e=this.last&&!this.last.grounded&&!this.last.crashed?re(this.last.spinAngle):0;this.spinLead=Math.sign(e)*Math.abs(Math.sin(e*.5)),this.prevSpin=e,this.prevPitch=this.last?re(this.last.pitch):0,this.pivotY=t.pivotY,this.pivotZ=t.pivotZ,this.heave=0,this.heaveVel=0}applyPhysicsState(t){this.applyState(t)}applyState(t){const e=this.rig;this.last=t,this.appliesSinceUpdate++;const n=this.appliesSinceUpdate>2||!this.settled,i=this.targets(t);n&&this.snapTo(i);const r=re(t.pitch),a=re(t.roll),o=re(t.whipAngle),l=re(t.tabletopAmount),c=re(t.steerAngle),u=re(t.barspinAngle),f=Qt(re(t.frontCompression),0,1),h=Qt(re(t.rearCompression),0,1),d=!!t.crashed,m=d?Math.max(0,re(t.crashTimer)):0;d&&!this.wasCrashed&&(this.fallDir=a>.04?1:a<-.04?-1:c>.02?1:c<-.02?-1:1),!d&&this.wasCrashed&&(this.snapTo(i),this.crankShown=Math.round(re(t.crankAngle)/Math.PI)*Math.PI),this.wasCrashed=d,this.root.position.set(re(t.x),re(t.y),re(t.z)),this.root.rotation.set(0,re(t.yaw)+(d?0:re(t.spinAngle)),0);const v=d||t.grounded?0:Qt(Math.abs(o)/1.57,0,1.05)*this.air;let p=this.pivotY,g=this.pivotZ+.26*v;const b=.34*v*(1-this.flipTuck);Uh.set(-r+b,o,a+l*.95,"YXZ"),this.wheelPivot.quaternion.setFromEuler(Uh);let x=0;const y=this.firstPerson?.34:.66,C=d||t.grounded?0:Qt(-l*.42-o*y,-1.08,1.08)*this.air;let S=c+u+C;if(d){const $=ln(0,.34,m),q=Qt(m/.46,0,1);let et=1.3*q*q;m>.46&&(et-=.07*Math.sin((m-.46)*17)*Math.exp(-(m-.46)*7)),wa.copy(this.wheelPivot.quaternion).slerp(Bv,$),Ih.setFromAxisAngle(Hv,this.fallDir*et),this.wheelPivot.quaternion.copy(Ih).multiply(wa),p=Jn(p,0,$),g=Jn(g,0,$),x=.1*Math.sin(Math.min(Math.PI,m*5.5))+.028*$,S=Jn(vi(S),this.fallDir*-.62,ln(.05,.5,m))}this.wheelPivot.position.set(0,p,g),this.bikeBody.position.set(0,-p+x,-g);const w=e.travelFront*f,T=e.travelRear*h,_=w*Math.sin(e.headAngle);e.forkLower.position.y=w;const M=T>0?Math.asin(Qt(T/e.swingArmLen,-.8,.8)):0;if(e.swingarm.rotation.x=M,e.chassis.position.y=-(_+T)*.5,e.chassis.rotation.x=(_-T)/this.spec.wheelbase,e.shockBody&&e.shockShaft){Nn.copy(e.shockArmEye).sub(e.swingPivot).applyAxisAngle(Bo,M).add(e.swingPivot);const $=Ta(e.shockBody,e.shockFrameEye,Nn);if(Ta(e.shockShaft,Nn,e.shockFrameEye),e.shockCoil){const q=Math.max(.02,$-e.shockBodyLen*.7-.022);e.shockCoil.scale.y=q/e.coilRestLen}}Nn.copy(e.chainCogTop).sub(e.swingPivot).applyAxisAngle(Bo,M).add(e.swingPivot),e.chainTop.scale.y=Ta(e.chainTop,e.chainRingTop,Nn),Nn.copy(e.chainPulley).sub(e.swingPivot).applyAxisAngle(Bo,M).add(e.swingPivot),e.chainBottom.scale.y=Ta(e.chainBottom,e.chainRingBottom,Nn),e.steerSpin.rotation.y=S;const A=re(t.wheelSpin);e.frontWheel.rotation.x=A,e.rearWheel.rotation.x=A;const z=d?0:this.brake;e.leverL.rotation.y=z*.26,e.leverR.rotation.y=-z*.26;const F=re(t.crankAngle);if(n){const $=Math.round(F/Math.PI)*Math.PI;this.crankShown=F+($-F)*this.coast}else{const $=F-this.prevCrank;Math.abs($)<2&&(this.crankShown+=$*(1-this.coast))}this.prevCrank=F;const V=this.crankShown;e.crank.rotation.x=V;const B=this.rideInput,N=Math.sin(V),H=Math.cos(V);B.pedalR.set(e.bb.x-e.pedalX,e.bb.y-e.crankLen*N,e.bb.z+e.crankLen*H),B.pedalL.set(e.bb.x+e.pedalX,e.bb.y+e.crankLen*N,e.bb.z-e.crankLen*H);const O=this.pedal;if(B.footPitchR=.03-.12*H+.1*N*O,B.footPitchL=.03+.12*H-.1*N*O,e.pedalR.position.copy(B.pedalR),e.pedalL.position.copy(B.pedalL),e.pedalR.rotation.x=d?.4:B.footPitchR,e.pedalL.rotation.x=d?-.3:B.footPitchL,this.wheelPivot.updateMatrix(),this.bikeBody.updateMatrix(),e.chassis.updateMatrix(),this.chassisMatrix.multiplyMatrices(this.wheelPivot.matrix,this.bikeBody.matrix).multiply(e.chassis.matrix),this.chassisMatrix.decompose(zv,this.chassisQuat,Ov),!d||!this.haveRidePose){this.fillRideInput(t,c+u+C,r,a,o,l,e.travelRear*h),this.rider.solveRide(B,this.poseLocal);const $=this.poseLocal.cam,q=this.poseLocal.j[kt.chest];$.x=this.camRest.x+($.x-this.camRest.x)*Vv,$.y=this.camRest.y+($.y-this.camRest.y)*Gv,$.z=this.camRest.z+($.z-this.camRest.z)*Wv,$.y=Math.max($.y,q.y-Xv),$.z=Math.max($.z,q.z-qv);const et=this.poseLocal.j;wa.copy(this.chassisQuat).invert(),Nn.set(0,0,1).applyQuaternion(wa);const pt=Math.max(et[kt.shL].dot(Nn),et[kt.shR].dot(Nn))-$v,xt=1-ln(.6,1,Math.abs(vi(r)));$.addScaledVector(Nn,Qt(pt-$.dot(Nn),0,.14)*xt),this.poseRide.copy(this.poseLocal).transform(this.chassisMatrix,this.chassisQuat),this.firstPerson&&v>.01&&(this.poseRide.cam.x=Jn(this.poseRide.cam.x,0,.9*v),this.poseRide.cam.y=Jn(this.poseRide.cam.y,this.camRest.y+.22,.88*v),this.poseRide.cam.z=Jn(this.poseRide.cam.z,.06,.85*v)),this.haveRidePose=!0}d?(this.rider.solveCrash(m,this.fallDir,this.poseRide,this.poseCrash),this.poseFinal.blend(this.poseRide,this.poseCrash,ln(0,.22,m)),this.rider.applyPose(this.poseFinal,0,ln(0,.15,m))):(this.poseFinal.copy(this.poseRide),this.rider.applyPose(this.poseFinal,z,this.handsOff))}computeRestCam(){const t=this.rig,e=this.rideInput;e.bb.copy(t.bb),e.pedalR.set(t.bb.x-t.pedalX,t.bb.y,t.bb.z+t.crankLen),e.pedalL.set(t.bb.x+t.pedalX,t.bb.y,t.bb.z-t.crankLen),e.footPitchR=-.09,e.footPitchL=.15,e.gripL.copy(t.gripL),e.gripR.copy(t.gripR),e.restGripL.copy(t.gripL),e.restGripR.copy(t.gripR),e.barRight.set(-1,0,0),e.barFwd.set(0,0,1),e.barUp.set(0,1,0),e.saddleTop.copy(t.saddleTop),e.saddleRearZ=t.saddleRearZ,e.saddleNoseZ=t.saddleNoseZ,e.rearTyreTopY=t.rearAxle.y+this.spec.wheelRadius,e.rearAxleZ=t.rearAxle.z,e.crouch=e.shift=e.lean=e.pedal=e.crankAngle=0,e.handsOff=e.armsOut=e.airExtend=e.airTuck=e.heave=0,e.pitchComp=e.rollComp=e.yawComp=e.steer=0,e.spinLead=e.flipTuck=e.flipLook=e.style=e.pop=0,e.tilt.identity(),this.rider.solveRide(e,this.poseLocal),this.camRest.copy(this.poseLocal.cam)}fillRideInput(t,e,n,i,r,a,o){const l=this.rig,c=this.rideInput;c.bb.copy(l.bb),c.restGripL.copy(l.gripL),c.restGripR.copy(l.gripR),c.gripL.copy(l.gripL).sub(l.crown).applyAxisAngle(l.steerAxis,e).add(l.crown),c.gripR.copy(l.gripR).sub(l.crown).applyAxisAngle(l.steerAxis,e).add(l.crown),c.barRight.set(-1,0,0).applyAxisAngle(l.steerAxis,e),c.barFwd.set(0,0,1).applyAxisAngle(l.steerAxis,e),c.barUp.set(0,1,0).applyAxisAngle(l.steerAxis,e),c.saddleTop.copy(l.saddleTop),c.saddleRearZ=l.saddleRearZ,c.saddleNoseZ=l.saddleNoseZ,c.rearTyreTopY=l.rearAxle.y+o+this.spec.wheelRadius,c.rearAxleZ=l.rearAxle.z;const u=this.air,f=re(t.airTime),h=re(t.vy),d=t.grounded?0:Qt(h/3.5,0,1)*(1-ln(.04,.3,f)),m=t.grounded?ln(.45,1,Math.max(Qt(re(t.frontCompression),0,1),Qt(re(t.rearCompression),0,1))):0,v=this.descent,p=this.brakePose;c.crouch=Qt(re(t.crouchAmount)*(1-.6*d)+.6*this.land+.22*m+.3*v+.22*p,0,1),c.shift=Qt(re(t.weightShift)-.6*v-.5*p,-1,1),c.pop=d,c.spinLead=this.spinLead*u,c.flipTuck=this.flipTuck;const g=vi(n),b=re(t.pitchVel),x=Math.abs(b)>.5?Math.sign(b):Math.abs(this.flipRate)>.6?Math.sign(this.flipRate):Math.sign(g);c.flipLook=x*this.flipTuck,c.style=Qt(a-r*.65,-1,1)*u,c.lean=Qt(re(t.leanAngle),-1,1),c.pedal=this.pedal*(1-u),c.crankAngle=this.crankShown,c.handsOff=this.handsOff,c.armsOut=Qt(re(t.noHandAmount),0,1);const y=Qt(-h/7,0,1),C=ln(.05,.35,f);c.airExtend=u*C*(1-y),c.airTuck=u*y,c.heave=this.heave,c.steer=Qt(vi(re(t.steerAngle)),-.8,.8);const S=vi(n),w=1-ln(.9,1.5,Math.abs(S));c.pitchComp=Qt(S,-.8,.8)*(S<0?.7:.5)*w;const T=i+a*.95;c.rollComp=-(T*.58),c.yawComp=-(r*.52),c.tilt.copy(this.chassisQuat)}}const Vv=.6,Gv=.45,Wv=.5,Xv=.09,qv=.07,$v=.035,Yv={x:0,y:0,z:0,vy:0,yaw:0,pitch:0,pitchVel:0,roll:0,steerAngle:0,leanAngle:0,wheelSpin:0,crankAngle:0,frontCompression:0,rearCompression:0,grounded:!0,airTime:0,crouchAmount:0,pivotMode:"center",barspinAngle:0,barspinActive:!1,whipAngle:0,tabletopAmount:0,spinAngle:0,noHandAmount:0,crashed:!1,crashTimer:0,weightShift:0,pedalCadence:0,brakeInput:0,suspensionVel:0,groundPitch:0,speed:0},ps=[{id:"camber_ht",name:"Sprout",category:"Trail hardtail",description:"The bike everyone starts on. No rear shock, nothing to hide behind: light, lively, and honest about your line choice.",cost:0,fullSuspension:!1,dualCrown:!1,wheelRadius:.365,wheelbase:1.19,forkTravel:.13,shockTravel:0,maxSpeed:13.4,pedalPower:8.6,brakePower:16.5,hopPower:8.2,agility:1.18,grip:1.1,stability:1.12,defaultLivery:{primaryColor:"#e9e4d6",accentColor:"#e8552d",forkColor:"#1b1d21",rimColor:"#2a2d33",pattern:"solid"}},{id:"timber_150",name:"Tallgrass 140",category:"Trail full-suspension",description:"A do-everything 140 mm trail bike. Calmer over roots and rocks, more forgiving when a landing goes a bit wrong.",cost:900,fullSuspension:!0,dualCrown:!1,wheelRadius:.37,wheelbase:1.23,forkTravel:.15,shockTravel:.14,maxSpeed:13.9,pedalPower:8.6,brakePower:17.2,hopPower:7.9,agility:1.16,grip:1.22,stability:1.28,defaultLivery:{primaryColor:"#2f6b4f",accentColor:"#f2c94c",forkColor:"#181a1f",rimColor:"#2a2d33",pattern:"stripes"}},{id:"kicker_dj",name:"Popcorn",category:"Dirt jumper",description:"Small, stiff and twitchy. Hops like it is spring-loaded, flips and spins fastest of all — and punishes sloppy landings.",cost:1600,fullSuspension:!1,dualCrown:!1,wheelRadius:.335,wheelbase:1.08,forkTravel:.1,shockTravel:0,maxSpeed:13.2,pedalPower:9.2,brakePower:16.8,hopPower:9.4,agility:1.42,grip:1.08,stability:1.04,defaultLivery:{primaryColor:"#3a2f8f",accentColor:"#ffd23c",forkColor:"#f4f1ea",rimColor:"#ffd23c",pattern:"splatter"}},{id:"enduro_170",name:"Scree 170",category:"Enduro",description:"Long, slack and planted. Carries speed through rock gardens and shrugs off drops that would fold a trail bike.",cost:2800,fullSuspension:!0,dualCrown:!1,wheelRadius:.372,wheelbase:1.27,forkTravel:.17,shockTravel:.17,maxSpeed:14.8,pedalPower:9,brakePower:18.4,hopPower:7.8,agility:1.1,grip:1.32,stability:1.42,defaultLivery:{primaryColor:"#c2452d",accentColor:"#f4f1ea",forkColor:"#1b1d21",rimColor:"#1b1d21",pattern:"racing"}},{id:"ridge_dh200",name:"Anvil",category:"Downhill",description:"Dual-crown fork, 200 mm of travel, and no interest in going uphill. The fastest thing down First Light.",cost:4500,fullSuspension:!0,dualCrown:!0,wheelRadius:.375,wheelbase:1.3,forkTravel:.2,shockTravel:.2,maxSpeed:16.2,pedalPower:9.4,brakePower:19.5,hopPower:7.6,agility:1.04,grip:1.42,stability:1.58,defaultLivery:{primaryColor:"#1d2228",accentColor:"#7bd66a",forkColor:"#111418",rimColor:"#7bd66a",pattern:"racing"}}],zh={2:300,3:700},Bh=[{name:"Oat",livery:{primaryColor:"#e9e4d6",accentColor:"#e8552d",forkColor:"#1b1d21",rimColor:"#2a2d33",pattern:"solid"}},{name:"Night Shift",livery:{primaryColor:"#181d22",accentColor:"#7bd66a",forkColor:"#111418",rimColor:"#7bd66a",pattern:"racing"}},{name:"Moss",livery:{primaryColor:"#2f6b4f",accentColor:"#f2c94c",forkColor:"#1b2024",rimColor:"#2a2d33",pattern:"camo"}},{name:"Hazard",livery:{primaryColor:"#f2b233",accentColor:"#111827",forkColor:"#1f2937",rimColor:"#f2b233",pattern:"stripes"}},{name:"Brick",livery:{primaryColor:"#c2452d",accentColor:"#f4f1ea",forkColor:"#1b1d21",rimColor:"#1b1d21",pattern:"racing"}},{name:"Glacier",livery:{primaryColor:"#3d8fc4",accentColor:"#e8f4fb",forkColor:"#0f172a",rimColor:"#e8f4fb",pattern:"splatter"}}];function Bi(s){return ps.find(t=>t.id===s)??ps[0]}function Zd(s,t){const e=1+(t.fork-1)*.14,n=1+(t.shock-1)*.14,i=1+(t.tires-1)*.12,r=1+(t.brakes-1)*.15;return{...s,forkTravel:s.forkTravel*(1+(t.fork-1)*.08),shockTravel:s.fullSuspension?s.shockTravel*(1+(t.shock-1)*.08):0,maxSpeed:s.maxSpeed*(1+(t.tires-1)*.045+(t.shock-1)*.02),pedalPower:s.pedalPower*(1+(t.tires-1)*.06),brakePower:s.brakePower*r,hopPower:s.hopPower*(1+(t.fork-1)*.065),agility:s.agility*(1+(t.fork-1)*.04),grip:s.grip*i,stability:s.stability*(.5*e+.5*n)}}const Kd="loamline_profile_v3",Zv="loamline_profile_v2",Wa="loamline_replays_v2",jd={cameraMode:"first_person",postFx:!0,ghost:!0,steeringSensitivity:1,tiltSteering:!1,touchControls:"auto",fov:88,shadows:!0,volume:.7,units:"kmh",showKeyHints:!0};function Oo(){const s={},t={};for(const e of ps)s[e.id]={fork:1,shock:1,tires:1,brakes:1},t[e.id]={...e.defaultLivery};return{mudCoins:250,selectedBikeId:"camber_ht",unlockedBikes:["camber_ht"],upgrades:s,liveries:t,completedChallenges:{},bestTimes:{},bestScores:{},bestSplits:{},collectedTags:{},settings:{...jd}}}function Kv(){var s,t;try{const e=localStorage.getItem(Kd);if(!e){const a=Oo();try{const o=JSON.parse(localStorage.getItem(Zv)??"null");o&&(a.mudCoins=Math.max(a.mudCoins,o.mudCoins??0),(s=o.unlockedBikes)!=null&&s.length&&(a.unlockedBikes=o.unlockedBikes.filter(l=>ps.some(c=>c.id===l))),a.unlockedBikes.length||(a.unlockedBikes=[ps[0].id]),o.selectedBikeId&&a.unlockedBikes.includes(o.selectedBikeId)&&(a.selectedBikeId=o.selectedBikeId),a.upgrades={...a.upgrades,...o.upgrades??{}})}catch{}return a}const n=JSON.parse(e),i=Oo(),r={...i,...n,settings:{...jd,...n.settings??{}},upgrades:{...i.upgrades,...n.upgrades??{}},liveries:{...i.liveries,...n.liveries??{}},completedChallenges:n.completedChallenges??{},bestTimes:n.bestTimes??{},bestScores:n.bestScores??{},bestSplits:n.bestSplits??{},collectedTags:n.collectedTags??{},unlockedBikes:(t=n.unlockedBikes)!=null&&t.length?n.unlockedBikes:["camber_ht"]};return r.unlockedBikes.includes(r.selectedBikeId)||(r.selectedBikeId=r.unlockedBikes[0]),r}catch{return Oo()}}function Qn(s){try{localStorage.setItem(Kd,JSON.stringify(s))}catch{}}function Xs(s,t){return s.upgrades[t]??{fork:1,shock:1,tires:1,brakes:1}}function Ar(s,t){return s.liveries[t]??{...Bi(t).defaultLivery}}function pc(){try{const s=localStorage.getItem(Wa);if(!s)return[];const t=JSON.parse(s);return Array.isArray(t)?t:[]}catch{return[]}}function jv(s){const t=pc().filter(n=>n.id!==s.id),e=[s,...t].slice(0,4);try{localStorage.setItem(Wa,JSON.stringify(e))}catch{const n=e.slice(0,2);try{return localStorage.setItem(Wa,JSON.stringify(n)),n}catch{return t}}return e}function Jv(s){const t=pc().filter(e=>e.id!==s);try{localStorage.setItem(Wa,JSON.stringify(t))}catch{}return t}const Qv=[{id:"headland",name:"HEADLAND",subtitle:"Cliff-top flow · Sea air, clear skies",difficulty:3,accent:"#ff5038",description:"A fast ribbon along the cliff edge with the sea a long way below. Exposed traverses, linked berms through the gorse, two step-downs, a timber bridge and one gap.",parTime:78,medals:{gold:68,silver:78,bronze:94},cargoTagCount:5,challenges:[{id:"hd_bells",title:"Bell buoys",description:"Ring all 5 cowbells on this trail",reward:220,type:"cargo_tags",target:5},{id:"hd_1",title:"Tailwind",description:"Reach 55 km/h",reward:100,type:"speed",target:55},{id:"hd_2",title:"Gull height",description:"Get 2.5 m of air",reward:110,type:"air_height",target:2.5},{id:"hd_3",title:"Hang in the breeze",description:"Stay airborne for 1.2 seconds",reward:130,type:"air_time",target:1.2},{id:"hd_4",title:"Swell",description:"Pump 5 backsides in one run",reward:130,type:"pump_boosts",target:5},{id:"hd_5",title:"Coast path manual",description:"Manual for 30 metres",reward:140,type:"manual_dist",target:30},{id:"hd_6",title:"Crosswind",description:"Throw 3 whips in one run",reward:140,type:"whip",target:3},{id:"hd_7",title:"Sea view",description:"Throw a no-hander (hold H in the air)",reward:130,type:"nohander",target:1},{id:"hd_8",title:"Step lightly",description:"Land 2 drops cleanly in one run",reward:150,type:"drop_stomp",target:2},{id:"hd_9",title:"Headland",description:"Reach the finish arch",reward:180,type:"finish_run",target:1},{id:"hd_10",title:"Before the tide",description:"Finish in under 78 seconds (silver medal pace)",reward:240,type:"finish_time",target:78},{id:"hd_11",title:"Stay on the cliff",description:"Finish without crashing",reward:290,type:"no_crash_finish",target:1}]},{id:"whiteout",name:"WHITEOUT",subtitle:"Technical descent · Snowbound forest",difficulty:4,accent:"#b04cff",description:"A packed-snow line through silent firs with the snow still falling. Drops, frozen rock gardens, buried roots, two timber bridges and a kicker into the powder.",parTime:69,medals:{gold:60,silver:69,bronze:83},cargoTagCount:5,challenges:[{id:"wo_bells",title:"Sleigh bells",description:"Ring all 5 cowbells on this trail",reward:220,type:"cargo_tags",target:5},{id:"wo_1",title:"Cold start",description:"Reach 52 km/h",reward:100,type:"speed",target:52},{id:"wo_2",title:"Drop zone",description:"Land 3 drops cleanly in one run",reward:160,type:"drop_stomp",target:3},{id:"wo_3",title:"Snow shoes",description:"Ride 35 metres of timber in one run",reward:130,type:"wood_ride",target:35},{id:"wo_4",title:"Powder shot",description:"Get 2.5 m of air",reward:120,type:"air_height",target:2.5},{id:"wo_5",title:"Fallen fir",description:"Hop the log cleanly",reward:110,type:"log_clear",target:1},{id:"wo_6",title:"Slush puppy",description:"Ride 12 m of slush",reward:120,type:"mud_traverse",target:12},{id:"wo_7",title:"Snow angel",description:"Land a tabletop (hold G in the air)",reward:140,type:"tabletop",target:1},{id:"wo_8",title:"Soft landings",description:"Land cleanly 7 times",reward:160,type:"clean_landings",target:7},{id:"wo_9",title:"Whiteout",description:"Reach the finish arch",reward:200,type:"finish_run",target:1},{id:"wo_10",title:"Before it drifts in",description:"Finish in under 69 seconds (silver medal pace)",reward:250,type:"finish_time",target:69},{id:"wo_11",title:"Upright in the snow",description:"Finish without crashing",reward:320,type:"no_crash_finish",target:1}]}],t2=[{id:"honey_run",name:"HONEY RUN",subtitle:"Flow trail · Golden-hour meadow",difficulty:1,accent:"#ffb347",description:"A mellow flow line through wildflower meadows. Logs to hop, rollers to pump, friendly tabletops and one small drop — everything you need to learn the bike.",parTime:61,medals:{gold:53,silver:61,bronze:73},cargoTagCount:5,challenges:[{id:"hr_bells",title:"Meadow bells",description:"Ring all 5 cowbells on this trail",reward:220,type:"cargo_tags",target:5},{id:"hr_1",title:"Front wheel up",description:"Hold ↓ to lean back and manual for 2 seconds",reward:70,type:"manual_time",target:2},{id:"hr_2",title:"Find the balance point",description:"Manual for 5 seconds — feather ↓ to stay in the sweet spot",reward:130,type:"manual_time",target:5},{id:"hr_3",title:"Nose heavy",description:"Hold ↑ and brake (S) to stoppie for 1 second",reward:95,type:"stoppie_time",target:1},{id:"hr_4",title:"Hop the 15",description:"Bunny hop the 15 cm log (hold Space, release to pop)",reward:60,type:"log_clear",target:1},{id:"hr_5",title:"Hop the 25",description:"Clear the 25 cm log as well",reward:90,type:"log_clear",target:2},{id:"hr_6",title:"Hop the 35",description:"Clear all three logs in one run",reward:130,type:"log_clear",target:3},{id:"hr_7",title:"Free speed",description:"Pump 3 roller backsides (hold Shift going down them)",reward:100,type:"pump_boosts",target:3},{id:"hr_8",title:"Wheels up",description:"Stay in the air for 0.9 seconds",reward:90,type:"air_time",target:.9},{id:"hr_9",title:"Honey Run",description:"Reach the finish arch",reward:150,type:"finish_run",target:1},{id:"hr_10",title:"Sweet time",description:"Finish in under 61 seconds (silver medal pace)",reward:200,type:"finish_time",target:61}]},{id:"red_mesa",name:"RED MESA",subtitle:"Jump line · Desert sunset",difficulty:2,accent:"#ff7a45",description:"Sculpted red-dirt tabletops, gap jumps and a step-down on the rim of a canyon. Carry speed, stay loose, and throw shapes.",parTime:60,medals:{gold:54,silver:60,bronze:72},cargoTagCount:5,challenges:[{id:"rm_bells",title:"Desert bells",description:"Ring all 5 cowbells on this trail",reward:220,type:"cargo_tags",target:5},{id:"rm_1",title:"Send it",description:"Get 2.5 m of air",reward:90,type:"air_height",target:2.5},{id:"rm_2",title:"Hang time",description:"Stay airborne for 1.3 seconds",reward:110,type:"air_time",target:1.3},{id:"rm_3",title:"Sideways",description:"Throw 2 whips (← / → in the air)",reward:110,type:"whip",target:2},{id:"rm_4",title:"Lay it flat",description:"Land a tabletop (hold G in the air)",reward:120,type:"tabletop",target:1},{id:"rm_5",title:"Spin the bars",description:"Land 2 barspins in one run (F in the air)",reward:130,type:"barspin",target:2},{id:"rm_6",title:"Over backwards",description:"Land a backflip (hold ↓ in the air)",reward:190,type:"backflip",target:1},{id:"rm_7",title:"Over forwards",description:"Land a frontflip (hold ↑ in the air)",reward:200,type:"frontflip",target:1},{id:"rm_8",title:"Stack them",description:"Bank a 1,200 point combo on one landing",reward:170,type:"combo_score",target:1200},{id:"rm_9",title:"Clean sheet",description:"Finish with 6 clean landings",reward:180,type:"clean_landings",target:6},{id:"rm_10",title:"Canyon express",description:"Finish in under 60 seconds (silver medal pace)",reward:220,type:"finish_time",target:60},{id:"rm_11",title:"Red Mesa",description:"Score 4,000 points in a single run",reward:220,type:"total_score",target:4e3}]},{id:"mossback",name:"MOSSBACK",subtitle:"Technical singletrack · Old-growth forest",difficulty:3,accent:"#7bd66a",description:"Tight, damp and awkward. Root webs, rock gardens, mud bogs and timber ladder bridges between very solid trees.",parTime:60,medals:{gold:53,silver:60,bronze:72},cargoTagCount:5,challenges:[{id:"mb_bells",title:"Forest bells",description:"Ring all 5 cowbells on this trail",reward:220,type:"cargo_tags",target:5},{id:"mb_1",title:"Mud season",description:"Ride 30 m of mud",reward:90,type:"mud_traverse",target:30},{id:"mb_2",title:"Carpenter",description:"Ride 60 m of timber",reward:110,type:"wood_ride",target:60},{id:"mb_3",title:"Step off",description:"Land 2 drops cleanly",reward:130,type:"drop_stomp",target:2},{id:"mb_4",title:"Trust the tyres",description:"Reach 45 km/h between the trees",reward:110,type:"speed",target:45},{id:"mb_5",title:"Root manual",description:"Manual for 3 seconds",reward:130,type:"manual_time",target:3},{id:"mb_6",title:"Wet brakes",description:"Stoppie for 1.2 seconds",reward:120,type:"stoppie_time",target:1.2},{id:"mb_7",title:"Light feet",description:"Land cleanly 5 times",reward:130,type:"clean_landings",target:5},{id:"mb_8",title:"Mossback",description:"Reach the finish arch",reward:170,type:"finish_run",target:1},{id:"mb_9",title:"No time to look",description:"Finish in under 60 seconds (silver medal pace)",reward:230,type:"finish_time",target:60},{id:"mb_10",title:"Bark untouched",description:"Finish without crashing",reward:280,type:"no_crash_finish",target:1}]},{id:"tinderbox",name:"TINDERBOX",subtitle:"Fast flow · Autumn woodland",difficulty:3,accent:"#f08a2c",description:"Copper leaves, low sun and a trail that never stops moving: rhythm rollers, linked berms, a long river bridge and two jumps worth lining up for.",parTime:74,medals:{gold:65,silver:74,bronze:88},cargoTagCount:5,challenges:[{id:"tb_bells",title:"Woodland bells",description:"Ring all 5 cowbells on this trail",reward:220,type:"cargo_tags",target:5},{id:"tb_1",title:"Find the rhythm",description:"Pump 5 backsides in one run",reward:120,type:"pump_boosts",target:5},{id:"tb_2",title:"Kindling",description:"Reach 50 km/h",reward:100,type:"speed",target:50},{id:"tb_3",title:"River crossing",description:"Ride 40 m of timber",reward:100,type:"wood_ride",target:40},{id:"tb_4",title:"Leaf blower",description:"Throw 2 whips in one run",reward:110,type:"whip",target:2},{id:"tb_5",title:"Hands free",description:"Throw a no-hander (hold H in the air)",reward:140,type:"nohander",target:1},{id:"tb_6",title:"Stack the wood",description:"Manual for 4 seconds",reward:140,type:"manual_time",target:4},{id:"tb_7",title:"Light touch",description:"Land cleanly 6 times",reward:140,type:"clean_landings",target:6},{id:"tb_8",title:"Tinderbox",description:"Reach the finish arch",reward:170,type:"finish_run",target:1},{id:"tb_9",title:"Before dark",description:"Finish in under 74 seconds (silver medal pace)",reward:230,type:"finish_time",target:74},{id:"tb_10",title:"No sparks",description:"Finish without crashing",reward:280,type:"no_crash_finish",target:1}]},{id:"slate_works",name:"SLATE WORKS",subtitle:"Freeride · Abandoned quarry",difficulty:4,accent:"#ff5a4a",description:"Quarry benches make big drops. Scaffold kickers, a gantry bridge to nowhere, and 13 lost cowbells hanging in awkward places.",parTime:58,medals:{gold:52,silver:58,bronze:69},cargoTagCount:13,challenges:[{id:"sw_1",title:"Ring one",description:"Collect 3 cowbells",reward:100,type:"cargo_tags",target:3},{id:"sw_2",title:"More cowbell",description:"Collect 7 cowbells",reward:180,type:"cargo_tags",target:7},{id:"sw_3",title:"The full herd",description:"Collect all 13 cowbells",reward:400,type:"cargo_tags",target:13},{id:"sw_4",title:"Bench press",description:"Land 3 drops cleanly in one run",reward:150,type:"drop_stomp",target:3},{id:"sw_5",title:"Quarry air",description:"Get 3.5 m of air",reward:130,type:"air_height",target:3.5},{id:"sw_6",title:"Long way down",description:"Stay airborne for 1.5 seconds",reward:140,type:"air_time",target:1.5},{id:"sw_7",title:"Gravel speed",description:"Reach 60 km/h",reward:120,type:"speed",target:60},{id:"sw_8",title:"Slate flip",description:"Land a backflip",reward:220,type:"backflip",target:1},{id:"sw_9",title:"Whip it",description:"Throw 3 whips in one run",reward:140,type:"whip",target:3},{id:"sw_10",title:"Big bank",description:"Bank a 1,500 point combo",reward:200,type:"combo_score",target:1500},{id:"sw_11",title:"Shift change",description:"Finish in under 58 seconds (silver medal pace)",reward:240,type:"finish_time",target:58},{id:"sw_12",title:"Health and safety",description:"Finish without crashing",reward:300,type:"no_crash_finish",target:1}]},{id:"night_shift",name:"NIGHT SHIFT",subtitle:"Jump park · Lantern-lit, full moon",difficulty:4,accent:"#ff4fa0",description:"The park after closing. A lamp on the bars, lanterns down the line, and the biggest, widest jumps in the game — built for throwing tricks.",parTime:64,medals:{gold:56,silver:64,bronze:77},cargoTagCount:5,challenges:[{id:"ns_bells",title:"Night bells",description:"Ring all 5 cowbells on this trail",reward:220,type:"cargo_tags",target:5},{id:"ns_1",title:"Night flight",description:"Get 3 m of air",reward:110,type:"air_height",target:3},{id:"ns_2",title:"Full rotation",description:"Spin a 360 (steer and lean the same way in the air: A + ← or D + →)",reward:200,type:"spin",target:1},{id:"ns_3",title:"Look, no hands",description:"Throw 2 no-handers in one run (hold H in the air)",reward:150,type:"nohander",target:2},{id:"ns_4",title:"Bar work",description:"Land 3 barspins in one run",reward:150,type:"barspin",target:3},{id:"ns_5",title:"Moonsault",description:"Land a backflip",reward:220,type:"backflip",target:1},{id:"ns_6",title:"Round and round",description:"Spin three 360s in one run",reward:260,type:"spin",target:3},{id:"ns_7",title:"Lights out",description:"Bank a 2,000 point combo on one landing",reward:240,type:"combo_score",target:2e3},{id:"ns_8",title:"Graveyard shift",description:"Score 6,000 points in a single run",reward:250,type:"total_score",target:6e3},{id:"ns_9",title:"Clocking off",description:"Finish in under 64 seconds (silver medal pace)",reward:240,type:"finish_time",target:64},{id:"ns_10",title:"Night Shift",description:"Finish without crashing",reward:320,type:"no_crash_finish",target:1}]},{id:"first_light",name:"FIRST LIGHT",subtitle:"Ridge-line descent · Alpine dawn",difficulty:5,accent:"#ffd23c",description:"A kilometre of exposed ridge at sunrise: fast, loose and long, with rock gardens, three big drops and a gap called The Notch.",parTime:90,medals:{gold:82,silver:90,bronze:108},cargoTagCount:5,challenges:[{id:"fl_bells",title:"Summit bells",description:"Ring all 5 cowbells on this trail",reward:220,type:"cargo_tags",target:5},{id:"fl_1",title:"Wake up",description:"Reach 60 km/h",reward:100,type:"speed",target:60},{id:"fl_2",title:"Wide awake",description:"Reach 72 km/h",reward:170,type:"speed",target:72},{id:"fl_3",title:"Thin air",description:"Get 4 m of air",reward:150,type:"air_height",target:4},{id:"fl_4",title:"The Notch",description:"Stay airborne for 1.8 seconds",reward:180,type:"air_time",target:1.8},{id:"fl_5",title:"Ridge rhythm",description:"Pump 6 backsides in one run",reward:150,type:"pump_boosts",target:6},{id:"fl_6",title:"Skyline manual",description:"Manual for 5 seconds",reward:170,type:"manual_time",target:5},{id:"fl_7",title:"Dawn patrol",description:"Throw 4 whips in one run",reward:160,type:"whip",target:4},{id:"fl_8",title:"Sunrise flip",description:"Land a backflip",reward:250,type:"backflip",target:1},{id:"fl_9",title:"Other way",description:"Land a frontflip",reward:260,type:"frontflip",target:1},{id:"fl_10",title:"Big day out",description:"Score 6,000 points in a single run",reward:250,type:"total_score",target:6e3},{id:"fl_11",title:"Before breakfast",description:"Finish in under 90 seconds (silver medal pace)",reward:290,type:"finish_time",target:90},{id:"fl_12",title:"First Light",description:"Finish without crashing",reward:420,type:"no_crash_finish",target:1}]}],Oh=["honey_run","red_mesa","mossback","tinderbox","headland","slate_works","night_shift","whiteout","first_light"],Kn=[...t2,...Qv].sort((s,t)=>Oh.indexOf(s.id)-Oh.indexOf(t.id));function yi(s){return Kn.find(t=>t.id===s)??Kn[0]}const Aa={dirt:[.62,.44,.28],mud:[.25,.16,.09],wood:[.76,.58,.36],rock:[.62,.64,.66],metal:[.75,.82,.9],grass:[.5,.56,.3],concrete:[.72,.74,.76],sparkle:[1,.86,.3]};class e2{constructor(){R(this,"object",new ve);R(this,"maxClods",260);R(this,"clods");R(this,"clodData");R(this,"clodCount",0);R(this,"clodCursor",0);R(this,"maxDust",220);R(this,"dust");R(this,"dustPos");R(this,"dustCol");R(this,"dustInfo");R(this,"dustData");R(this,"dustCursor",0);R(this,"dummy",new Ve);R(this,"color",new Tt);const t=new cc(.5,0),e=new Ce({roughness:.95,flatShading:!0});this.clods=new nc(t,e,this.maxClods),this.clods.instanceColor=new Ha(new Float32Array(this.maxClods*3),3),this.clods.frustumCulled=!1,this.clods.castShadow=!1,this.clods.count=0,this.clodData=new Float32Array(this.maxClods*10),this.object.add(this.clods),this.dustPos=new Float32Array(this.maxDust*3),this.dustCol=new Float32Array(this.maxDust*3),this.dustInfo=new Float32Array(this.maxDust*2),this.dustData=new Float32Array(this.maxDust*6);const n=new be;n.setAttribute("position",new Ue(this.dustPos,3)),n.setAttribute("color",new Ue(this.dustCol,3)),n.setAttribute("info",new Ue(this.dustInfo,2));const i=new Ze({transparent:!0,depthWrite:!1,uniforms:{uScale:{value:600}},vertexShader:`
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
      `});this.dust=new kd(n,i),this.dust.frustumCulled=!1,this.object.add(this.dust);for(let r=0;r<this.maxDust;r++)this.dustData[r*6+3]=1e9}emit(t,e,n,i,r,a,o,l=1){const[c,u,f]=Aa[o]??Aa.dirt;if(o!=="mud"&&o!=="sparkle"){const h=this.dustCursor;this.dustCursor=(this.dustCursor+1)%this.maxDust,this.dustPos[h*3]=t+(Math.random()-.5)*.3,this.dustPos[h*3+1]=e+Math.random()*.15,this.dustPos[h*3+2]=n+(Math.random()-.5)*.3;const d=.1+Math.random()*.16;this.dustCol[h*3]=c+(1-c)*d,this.dustCol[h*3+1]=u+(1-u)*d,this.dustCol[h*3+2]=f+(1-f)*d,this.dustData[h*6]=i+(Math.random()-.5)*.8,this.dustData[h*6+1]=.3+Math.random()*.5*l,this.dustData[h*6+2]=a+(Math.random()-.5)*.8,this.dustData[h*6+3]=0,this.dustData[h*6+4]=.7+Math.random()*.7,this.dustData[h*6+5]=(.3+Math.random()*.3)*l}(o==="mud"||Math.random()<.3*l)&&this.spawnClod(t,e,n,i,r,a,c,u,f,1)}burst(t,e,n,i,r,a,o,l){const[c,u,f]=Aa[o]??Aa.dirt;for(let h=0;h<l;h++)this.spawnClod(t,e,n,i,r,a,c,u,f,o==="sparkle"?1.3:1.6);if(o!=="sparkle")for(let h=0;h<Math.min(6,l/3);h++)this.emit(t,e,n,i*.3,.4,a*.3,o,1.8)}spawnClod(t,e,n,i,r,a,o,l,c,u){const f=this.clodCursor;this.clodCursor=(this.clodCursor+1)%this.maxClods,this.clodCount<this.maxClods&&this.clodCount++;const h=this.clodData,d=f*10;h[d]=t+(Math.random()-.5)*.3,h[d+1]=e+Math.random()*.12,h[d+2]=n+(Math.random()-.5)*.3,h[d+3]=i+(Math.random()-.5)*2.4*u,h[d+4]=r+.8+Math.random()*2.4*u,h[d+5]=a+(Math.random()-.5)*2.4*u,h[d+6]=0,h[d+7]=.4+Math.random()*.5,h[d+8]=.035+Math.random()*.05,h[d+9]=Math.random()*6;const m=.75+Math.random()*.4;this.clods.setColorAt(f,this.color.setRGB(o*m,l*m,c*m)),this.clods.instanceColor&&(this.clods.instanceColor.needsUpdate=!0)}clear(){this.clodCount=0,this.clodCursor=0,this.clods.count=0;for(let t=0;t<this.maxDust;t++)this.dustData[t*6+3]=1e9,this.dustInfo[t*2+1]=0;this.dust.geometry.attributes.info.needsUpdate=!0}update(t){const e=this.clodData;for(let i=0;i<this.clodCount;i++){const r=i*10;e[r+6]+=t;const a=e[r+6]/e[r+7];a>=1?this.dummy.scale.setScalar(0):(e[r+4]-=15*t,e[r]+=e[r+3]*t,e[r+1]+=e[r+4]*t,e[r+2]+=e[r+5]*t,this.dummy.position.set(e[r],e[r+1],e[r+2]),this.dummy.rotation.set(e[r+9]+e[r+6]*9,e[r+9]*2+e[r+6]*7,0),this.dummy.scale.setScalar(e[r+8]*(1-a*a)*2)),this.dummy.updateMatrix(),this.clods.setMatrixAt(i,this.dummy.matrix)}this.clods.count=this.clodCount,this.clods.instanceMatrix.needsUpdate=!0;const n=this.dustData;for(let i=0;i<this.maxDust;i++){const r=i*6;if(n[r+3]>=n[r+4]){this.dustInfo[i*2+1]=0;continue}n[r+3]+=t;const a=n[r+3]/n[r+4],o=Math.exp(-2.2*t);n[r]*=o,n[r+2]*=o,this.dustPos[i*3]+=n[r]*t,this.dustPos[i*3+1]+=n[r+1]*t,this.dustPos[i*3+2]+=n[r+2]*t,this.dustInfo[i*2]=n[r+5]*(.5+a*1.6),this.dustInfo[i*2+1]=.2*Math.sin(Math.min(1,a*4)*Math.PI*.5)*(1-a)}this.dust.geometry.attributes.position.needsUpdate=!0,this.dust.geometry.attributes.color.needsUpdate=!0,this.dust.geometry.attributes.info.needsUpdate=!0}}class n2{constructor(){R(this,"keys",new Set);R(this,"justPressed",new Set);R(this,"hopCharge",0);R(this,"prevHopHeld",!1);R(this,"prevGamepadButtons",[]);R(this,"prevRightStickDown",!1);R(this,"rightStickDownCharge",0);R(this,"keySteer",0);R(this,"keyLean",0);R(this,"tiltEnabled",!1);R(this,"tiltBaseline",null);R(this,"currentTiltRaw",0);R(this,"currentTiltSteer",0);R(this,"touch",{steer:0,throttle:0,brake:0,pitch:0,lean:0,hopHeld:!1,pumpHeld:!1,barspinQueued:!1,tabletopHeld:!1,noHandHeld:!1});R(this,"lastState");R(this,"onKeyDown",t=>{var n;const e=t.code;(e==="Space"||e==="ArrowUp"||e==="ArrowDown"||e==="ArrowLeft"||e==="ArrowRight")&&((n=document.activeElement)==null?void 0:n.tagName)!=="INPUT"&&t.preventDefault(),this.keys.has(e)||this.justPressed.add(e),this.keys.add(e)});R(this,"onKeyUp",t=>{this.keys.delete(t.code)});R(this,"onBlur",()=>{this.keySteer=0,this.keyLean=0,this.keys.clear(),this.prevHopHeld=!1,this.hopCharge=0,this.justPressed.clear()});R(this,"onDeviceOrientation",t=>{if(t.beta===null&&t.gamma===null)return;const n=window.innerWidth>=window.innerHeight?t.beta??0:t.gamma??0;this.currentTiltRaw=n,this.tiltBaseline===null&&(this.tiltBaseline=n);const i=n-this.tiltBaseline;this.currentTiltSteer=Math.max(-1,Math.min(1,-i/26))});this.lastState=this.createEmptyState(),window.addEventListener("keydown",this.onKeyDown,{passive:!1}),window.addEventListener("keyup",this.onKeyUp),window.addEventListener("blur",this.onBlur),window.addEventListener("deviceorientation",this.onDeviceOrientation)}createEmptyState(){return{throttle:0,brake:0,steer:0,pitch:0,lean:0,hopHeld:!1,hopJustReleased:!1,hopCharge:0,pumpHeld:!1,barspinPressed:!1,tabletopHeld:!1,noHandHeld:!1,cameraTogglePressed:!1,checkpointPressed:!1,restartPressed:!1,setMarkerPressed:!1,gotoMarkerPressed:!1,pausePressed:!1,usingGamepad:!1,tiltAngleDeg:0}}calibrateTilt(){this.tiltBaseline=this.currentTiltRaw}setTiltEnabled(t){if(this.tiltEnabled=t,t){this.calibrateTilt();const e=DeviceOrientationEvent;typeof(e==null?void 0:e.requestPermission)=="function"&&e.requestPermission().catch(()=>{})}}getLastState(){return this.lastState}poll(t,e){var N,H;const n=this.createEmptyState(),i=e.steeringSensitivity,r=this.keys.has("KeyW")?1:0,a=this.keys.has("KeyS")?1:0,o=this.keys.has("KeyA")?1:0,l=this.keys.has("KeyD")?1:0,c=this.keys.has("ArrowDown")||this.keys.has("KeyK")?1:0,u=this.keys.has("ArrowUp")||this.keys.has("KeyI")?1:0,f=this.keys.has("ArrowLeft")||this.keys.has("KeyJ")||this.keys.has("KeyQ")?1:0,h=this.keys.has("ArrowRight")||this.keys.has("KeyL")||this.keys.has("KeyE")?1:0;let d=Math.max(r,this.touch.throttle),m=Math.max(a,this.touch.brake);const v=o-l,p=v===0?5.2:Math.sign(v)!==Math.sign(this.keySteer)&&this.keySteer!==0?6.2:2.85;this.keySteer+=Math.max(-p*t,Math.min(p*t,v-this.keySteer));const g=Math.abs(this.keySteer);let b=Math.sign(this.keySteer)*(.36*g+.64*g*g);const x=Math.abs(this.touch.steer),y=Math.sign(this.touch.steer)*(.52*x+.48*x*x);if(Math.abs(y)>Math.abs(b)&&(b=y),this.tiltEnabled&&e.tiltSteering&&Math.abs(this.currentTiltSteer)>.05){const O=Math.abs(this.currentTiltSteer);b=Math.sign(this.currentTiltSteer)*(.52*O+.48*O*O)}let C=c-u;Math.abs(this.touch.pitch)>Math.abs(C)&&(C=this.touch.pitch);const S=f-h,w=S===0?8.5:7;this.keyLean+=Math.max(-w*t,Math.min(w*t,S-this.keyLean));let T=this.keyLean;Math.abs(this.touch.lean)>Math.abs(T)&&(T=this.touch.lean);let _=this.keys.has("Space")||this.touch.hopHeld,M=this.keys.has("ShiftLeft")||this.keys.has("ShiftRight")||this.touch.pumpHeld,A=this.justPressed.has("KeyF")||this.touch.barspinQueued;this.touch.barspinQueued=!1;let z=this.keys.has("KeyG")||this.touch.tabletopHeld,F=this.keys.has("KeyH")||this.touch.noHandHeld;n.cameraTogglePressed=this.justPressed.has("KeyC"),n.checkpointPressed=this.justPressed.has("KeyR"),n.restartPressed=this.justPressed.has("Backspace"),n.setMarkerPressed=this.justPressed.has("KeyT"),n.gotoMarkerPressed=this.justPressed.has("KeyY"),n.pausePressed=this.justPressed.has("Escape")||this.justPressed.has("KeyP");const B=(navigator.getGamepads?navigator.getGamepads():[]).find(O=>O&&O.connected&&O.mapping==="standard");if(B){const O=(k,G=.14)=>Math.abs(k)<G?0:Math.sign(k)*((Math.abs(k)-G)/(1-G)),$=O(B.axes[0]??0),q=O(B.axes[2]??0),et=O(B.axes[3]??0),pt=((N=B.buttons[7])==null?void 0:N.value)??0,xt=((H=B.buttons[6])==null?void 0:H.value)??0,U=k=>{var G;return!!((G=B.buttons[k])!=null&&G.pressed)},X=k=>U(k)&&!(this.prevGamepadButtons[k]??!1);(Math.abs($)>.01||pt>.05||xt>.05||Math.abs(q)>.01||Math.abs(et)>.01)&&(n.usingGamepad=!0),pt>d&&(d=pt),xt>m&&(m=xt);const Q=-Math.sign($)*(.52*Math.abs($)+.48*$*$);Math.abs(Q)>Math.abs(b)&&(b=Q),Math.abs(et)>Math.abs(C)&&(C=et),Math.abs(q)>Math.abs(T)&&(T=-q),et>.6?(this.rightStickDownCharge=Math.min(1,this.rightStickDownCharge+t*2.4),this.prevRightStickDown=!0):this.prevRightStickDown&&et<-.35?(n.hopJustReleased=!0,n.hopCharge=Math.max(.45,this.rightStickDownCharge),this.prevRightStickDown=!1,this.rightStickDownCharge=0):Math.abs(et)<.25&&(this.rightStickDownCharge=Math.max(0,this.rightStickDownCharge-t*3),this.rightStickDownCharge<=0&&(this.prevRightStickDown=!1)),U(0)&&(_=!0),U(4)&&(M=!0),X(2)&&(A=!0),U(1)&&(z=!0),(U(10)||U(11))&&(F=!0),X(3)&&(n.cameraTogglePressed=!0),X(5)&&(n.checkpointPressed=!0),X(9)&&(n.pausePressed=!0),this.prevGamepadButtons=B.buttons.map(k=>!!(k!=null&&k.pressed))}return _?this.hopCharge=Math.min(1,this.hopCharge+t*2.6):this.prevHopHeld?(n.hopJustReleased=!0,n.hopCharge=Math.max(.35,this.hopCharge),this.hopCharge=0):this.hopCharge=Math.max(0,this.hopCharge-t*5),this.prevHopHeld=_,n.throttle=Math.max(0,Math.min(1,d)),n.brake=Math.max(0,Math.min(1,m)),n.steer=Math.max(-1,Math.min(1,b*i)),n.pitch=Math.max(-1,Math.min(1,C)),n.lean=Math.max(-1,Math.min(1,T)),n.hopHeld=_,n.hopJustReleased||(n.hopCharge=this.hopCharge),n.pumpHeld=M,n.barspinPressed=A,n.tabletopHeld=z,n.noHandHeld=F,n.tiltAngleDeg=this.tiltBaseline!==null?this.currentTiltRaw-this.tiltBaseline:0,this.justPressed.clear(),this.lastState=n,n}dispose(){window.removeEventListener("keydown",this.onKeyDown),window.removeEventListener("keyup",this.onKeyUp),window.removeEventListener("blur",this.onBlur),window.removeEventListener("deviceorientation",this.onDeviceOrientation)}}const un=12.5,Ea=s=>s.wheelRadius+.45,Ho=.92,Hh=.3,Vo=16.5,i2=1.22,s2=1.12,Jd=256,r2=17.5,Ca=.19,a2=un/Jd,we=(s,t,e)=>s<t?t:s>e?e:s,Ui=(s,t,e)=>{const n=we((e-s)/(t-s),0,1);return n*n*(3-2*n)},zs=s=>{let t=(s+Math.PI)%(Math.PI*2);return t<0&&(t+=Math.PI*2),t-Math.PI};class o2{constructor(t,e){R(this,"state");R(this,"spec");R(this,"cb");R(this,"mode","both");R(this,"pitchVel",0);R(this,"slip",0);R(this,"yawRate",0);R(this,"load",1);R(this,"noContact",0);R(this,"prevHF",0);R(this,"prevHR",0);R(this,"prevValid",!1);R(this,"bumpAccum",0);R(this,"bumpTimer",0);R(this,"hopLock",0);R(this,"pumpGain",0);R(this,"pumpCooldown",0);R(this,"airStartY",0);R(this,"airFromHop",!1);R(this,"barspinDoneInAir",!1);R(this,"whipAwardedInAir",!1);R(this,"fatWhipAwardedInAir",!1);R(this,"whipVel",0);R(this,"tabletopTime",0);R(this,"tabletopAwarded",!1);R(this,"wobblePhase",0);R(this,"stoppieGrace",0);R(this,"offCourse",0);R(this,"ext",0);R(this,"prevSupport",0);R(this,"supportValid",!1);R(this,"airMaxY",0);R(this,"travel",0);R(this,"lipSlope",0);R(this,"lipSlopeTimer",0);R(this,"landSlope",0);R(this,"barspinBuffer",0);R(this,"spinVel",0);R(this,"spinDir",0);R(this,"spinHold",0);R(this,"spinNeedRelease",!1);R(this,"spinKeysTime",0);R(this,"spinsThisAir",0);R(this,"noHandTime",0);R(this,"noHandAwarded",!1);R(this,"flipCommitted",!1);this.spec=t,this.cb=e,this.state=this.createInitialState(0,0,0,0)}setSpec(t){this.spec=t}createInitialState(t,e,n,i){return{x:t,y:e,z:n,vx:0,vy:0,vz:0,yaw:i,pitch:0,roll:0,pitchVel:0,rollVel:0,yawVel:0,steerAngle:0,leanAngle:0,speed:0,wheelSpin:0,crankAngle:0,frontCompression:.2,rearCompression:.22,frontGrounded:!0,rearGrounded:!0,grounded:!0,surface:"dirt",groundPitch:0,groundRoll:0,airTime:0,airPeakHeight:0,groundHeightBelow:e,crouchAmount:0,hopCharge:0,manualActive:!1,manualTime:0,manualDist:0,stoppieActive:!1,stoppieTime:0,pivotMode:"center",barspinAngle:0,barspinActive:!1,whipAngle:0,tabletopAmount:0,flipAccumulator:0,spinAccumulator:0,spinAngle:0,noHandAmount:0,mudSplashIntensity:0,skidding:!1,pumping:!1,crashed:!1,crashReason:"",crashTimer:0,mudVisorAmount:0,weightShift:0,pedalCadence:0,brakeInput:0,suspensionVel:0,balance:0,trailS:0,onTrail:!0,sliding:0}}reset(t,e,n,i,r=0){this.state=this.createInitialState(t,e,n,i),this.state.speed=r,this.mode="both",this.pitchVel=0,this.slip=0,this.yawRate=0,this.load=1,this.noContact=0,this.prevValid=!1,this.bumpAccum=0,this.bumpTimer=0,this.hopLock=0,this.pumpGain=0,this.pumpCooldown=0,this.airStartY=e,this.airFromHop=!1,this.barspinDoneInAir=!1,this.barspinBuffer=0,this.whipAwardedInAir=!1,this.fatWhipAwardedInAir=!1,this.whipVel=0,this.tabletopTime=0,this.tabletopAwarded=!1,this.stoppieGrace=0,this.offCourse=0,this.ext=e-a2,this.supportValid=!1,this.airMaxY=e,this.travel=0,this.lipSlope=0,this.lipSlopeTimer=0}step(t,e,n){const i=this.state;if(i.mudVisorAmount>0&&(i.mudVisorAmount=Math.max(0,i.mudVisorAmount-t*(.09+Math.abs(i.speed)*.008))),i.crashed){this.stepCrashed(t,n);return}this.hopLock>0&&(this.hopLock-=t),this.pumpCooldown>0&&(this.pumpCooldown-=t),this.bumpTimer>0&&(this.bumpTimer-=t,this.bumpTimer<=0&&(this.bumpAccum=0)),i.leanAngle+=(e.lean-i.leanAngle)*Math.min(1,t*8.5);const r=Math.abs(e.steer)>.45&&Math.abs(e.lean)>.5&&e.steer*e.lean>0;this.spinKeysTime=r?this.spinKeysTime+t:0;const a=i.grounded&&e.pitch===0?-.35*e.brake*Ui(3,9,i.speed):0;if(i.weightShift+=(we(-e.pitch+a,-1,1)-i.weightShift)*Math.min(1,t*9),i.brakeInput+=(e.brake-i.brakeInput)*Math.min(1,t*18),i.hopCharge=e.hopCharge,i.grounded?this.stepGround(t,e,n):this.stepAir(t,e,n),i.crashed||(i.barspinActive&&(i.barspinAngle+=t*15.5*this.spec.agility,i.barspinAngle>=Math.PI*2&&(i.barspinAngle=0,i.barspinActive=!1,!i.grounded&&!this.barspinDoneInAir&&(this.barspinDoneInAir=!0,this.cb.onTrick("BARSPIN",320,"#facc15")))),i.wheelSpin+=i.speed/Math.max(.2,this.spec.wheelRadius)*t,i.pedalCadence>.02&&(i.crankAngle+=(3.5+Math.abs(i.speed)*.5)*i.pedalCadence*t),this.collideObstacles(n),i.crashed))return;if(n.waterY!==void 0&&i.y<n.waterY-.25){this.triggerCrash("Went for a swim");return}i.trailS<0?(this.offCourse+=t,this.offCourse>2.5&&this.triggerCrash("Lost the trail")):this.offCourse=0;const o=n.bounds;(i.x<o.minX+6||i.x>o.maxX-6||i.z<o.minZ+6||i.z>o.maxZ-6)&&this.triggerCrash("Lost the trail")}stepGround(t,e,n){var ut,Dt;const i=this.state,r=this.spec,a=r.wheelbase,o=a*.5;let l=Math.sin(i.yaw),c=Math.cos(i.yaw),u=-c,f=l;const h=i.y+.45,d=n.sampleGround(i.x,i.z,h),m=this.noContact<.03,v=m?this.load:0;i.surface=d.surface,i.trailS=d.trailS,i.onTrail=d.onTrail;const p=this.travel,g=d.nx*u+d.nz*f;i.groundRoll=Math.asin(we(g,-.75,.75));let b=i.speed;const x=Math.abs(b),y=this.mode==="rear",C=this.mode==="front",S=d.grip*r.grip;let w=m?-un*Math.sin(p):0;const T=e.throttle>.05&&!C&&v>.2;if(T){const gt=Math.max(0,b/r.maxSpeed),Bt=Math.max(0,1-gt*gt*.98),qt=d.surface==="mud"?.6:1;w+=e.throttle*r.pedalPower*Bt*qt*Math.min(1,v)}const _=T&&b<r.maxSpeed*1.04?e.throttle:0;i.pedalCadence+=(_-i.pedalCadence)*Math.min(1,t*8),w-=.0052*b*x,w-=d.drag*(d.surface==="mud"?3.6:1.5)*b*Math.min(1.5,v+.2),i.skidding=!1;let M=0;if(e.brake>.03&&v>.1)if(b>.25){const gt=C?.62:y?.35:1;M=e.brake*r.brakePower*Math.min(1.15,S)*Math.min(1.3,v)*gt,C&&(M*=1-.55*Ui(.28,.56,i.groundPitch-i.pitch)),w-=M,e.brake>.8&&b>4.5&&this.mode==="both"&&(i.skidding=!0)}else w=0,b*=Math.max(0,1-t*12);if(i.pumping=e.pumpHeld,e.pumpHeld&&v>.3&&x>3){const gt=Math.sin(p);gt<-.04?(w+=-gt*8.5,this.pumpGain+=-gt*8.5*t,this.pumpGain>.55&&this.pumpCooldown<=0&&(this.cb.onPumpBoost(this.pumpGain),this.pumpGain=0,this.pumpCooldown=.7)):gt>.05&&(w-=gt*6,this.pumpGain=0)}else e.pumpHeld||(this.pumpGain=0);b+=w*t,b>r.maxSpeed*2.1&&(b=r.maxSpeed*2.1),b<-3&&(b=-3),Math.abs(b)<.02&&Math.abs(w)<.6&&e.throttle<.05&&(b=0);const A=b>=-.1?1:-1,z=1+.24*Math.abs(i.leanAngle),F=y?e.steer*.22:e.steer,V=1/(1+Math.max(0,x-5.5)*.03),B=we(F*.68*V+i.leanAngle*(y?.72:.44),-1.1,1.1),N=12.8*S*(d.surface==="mud"?.75:1),H=we(-g*Math.sign(B||1),-.3,.75),O=Math.max(2,N*Math.max(.15,v)*z+un*Math.tan(H)*1.08),$=1.78*r.agility,q=Math.min($*Math.min(1,x/2.6),O*1.04/Math.max(1.8,x)),et=B*q*A*(m?1:.12);this.yawRate+=(et-this.yawRate)*Math.min(1,t*(4.8+1.9*r.agility)),i.yaw+=this.yawRate*t,i.yawVel=this.yawRate;const pt=e.steer*.36/(1+x*.11)+i.leanAngle*.05;i.steerAngle+=(pt-i.steerAngle)*Math.min(1,t*7.2);const xt=b*Math.cos(p),U=l*xt+u*this.slip,X=c*xt+f*this.slip;l=Math.sin(i.yaw),c=Math.cos(i.yaw),u=-c,f=l;let Q=U*l+X*c;this.slip=U*u+X*f,this.slip+=un*g*.9*t*Math.min(1,v+.2);const G=(i.skidding?3.2:12.5)*S*Math.abs(this.slip),nt=(i.skidding?O*.5:O)*(m?1:.05),lt=Math.min(G,nt);this.slip-=Math.sign(this.slip)*Math.min(Math.abs(this.slip),lt*t);const _t=G>nt*1.02?we((G-nt)/(nt+1),0,1):0;i.sliding+=(Math.max(_t,i.skidding?.7:0)-i.sliding)*Math.min(1,t*10),_t>0&&(Q-=Math.sign(Q)*Math.min(Math.abs(Q),_t*4.2*t)),b=Q/Math.max(.3,Math.cos(p)),i.vx=l*Q+u*this.slip,i.vz=c*Q+f*this.slip;const tt=Math.hypot(i.vx,i.vz)*t;i.x+=i.vx*t,i.z+=i.vz*t;const Z=n.sampleGround(i.x+l*o,i.z+c*o,h),L=n.sampleGround(i.x-l*o,i.z-c*o,h),yt=Z.height,ct=L.height,bt=Math.atan2(yt-ct,a);if(i.groundHeightBelow=Math.max(yt,ct),this.prevValid&&tt>1e-4&&m){const gt=Math.tan(p),Bt=yt-(this.prevHF+gt*tt),qt=ct-(this.prevHR+gt*tt);this.mode==="both"&&(Bt<-.11&&Bt/tt<-1.1?this.mode="rear":qt<-.11&&qt/tt<-1.1&&Bt>-.05&&(this.mode="front"));const te=Math.max(this.mode!=="rear"?Bt:0,qt*.6);if(te>.035&&te/tt>1.15&&b>1.5&&(this.bumpAccum+=te,this.bumpTimer=.18,b*=Math.max(.35,1-te*1.25),i.frontCompression=Math.min(1,i.frontCompression+te*2.4),(Dt=(ut=this.cb).onBump)==null||Dt.call(ut,te),this.bumpAccum>.31&&b>4.2)){i.speed=b,this.triggerCrash(this.bumpAccum>.6?"Cased it":"Front wheel stopped dead");return}}this.prevHF=yt,this.prevHR=ct,this.prevValid=!0;const St=-i.weightShift,Vt=e.pitch>.15;let At=M;const I=(gt,Bt,qt)=>{const te=Ho+Hh*St;let $t=-Vo*Math.cos(te+gt);const Fe=gt-bt;if(Vt&&!qt){const Je=2.4*e.pitch*r.agility*(1-Ui(.04,.34,Fe));$t+=we(13*(Je-Bt),0,30);const Tn=4.2*Math.exp(-i.manualTime/3.4)*(r.stability/1.2);$t+=we(-15*(te+gt-Math.PI/2)-4.5*Bt,-Tn,Tn);const $e=.4+Math.min(2.4,i.manualTime*.3);$t+=$e*(Math.sin(this.wobblePhase*2.3)+.6*Math.sin(this.wobblePhase*5.1+1.3))}return e.throttle>.1&&b<r.maxSpeed&&Fe<.9&&Vt&&($t+=3.5*e.throttle),$t-=26*e.brake,qt&&($t+=.92*Ui(1.5,6.5,b)*Vo*Math.cos(te+gt)),$t-3*Bt},E=(gt,Bt)=>{const qt=Ho+.14*we(i.weightShift,0,1);let te=-Vo*Math.cos(qt+gt)+.82*At*Math.sin(qt+gt)-3.2*Bt;if(e.pitch<-.15){const $t=6.5*Math.exp(-i.stoppieTime/3.5);te+=we(-14*(qt+gt-(Math.PI/2-.14))-4*Bt,-$t,$t)}return b<1.1&&(te-=12),te},j=ct+Math.tan(this.travel)*a-yt>.32;if(this.mode==="both"&&(i.pitch=bt,this.pitchVel=0,m&&b>1.8&&(Vt&&!e.hopHeld&&!j&&I(bt,0,!1)>0?this.mode="rear":e.pitch<-.15&&e.brake>.25&&b>2.6&&(At=Math.max(M,e.brake*r.brakePower*.62*Math.min(1.15,S)),E(-bt,0)>0&&(this.mode="front")))),this.mode==="rear"){this.wobblePhase+=t*(1+i.manualTime*.1);const gt=j;if(this.pitchVel+=I(i.pitch,this.pitchVel,gt)*t,i.pitch+=this.pitchVel*t,i.pitch<=bt)this.pitchVel<-1.5&&(i.frontCompression=Math.min(1,i.frontCompression+-this.pitchVel*.12)),i.pitch=bt,this.pitchVel=0,this.mode="both";else if(i.pitch-bt>i2&&!gt){i.speed=b,this.triggerCrash("Looped out");return}else b<1.2&&!gt&&(this.pitchVel-=14*t)}else if(this.mode==="front"){At<.5&&e.brake>.05&&b>.25&&(At=e.brake*r.brakePower*.62*Math.min(1.15,S)),At*=1-.9*Ui(.28,.56,bt-i.pitch);const gt=E(-i.pitch,-this.pitchVel);if(this.pitchVel-=gt*t,i.pitch+=this.pitchVel*t,i.pitch>=bt)this.pitchVel>1.5&&(i.rearCompression=Math.min(1,i.rearCompression+this.pitchVel*.12)),i.pitch=bt,this.pitchVel=0,this.mode="both";else if(bt-i.pitch>s2){i.speed=b,this.triggerCrash("Over the bars");return}}i.pitchVel=this.pitchVel,i.groundPitch=bt;let ht=bt;if(this.mode==="rear"){const gt=n.sampleGround(i.x-l*(o+.35),i.z-c*(o+.35),h).height;ht=Math.atan2(ct-gt,.35)}else if(this.mode==="front"){const gt=n.sampleGround(i.x+l*(o-.35),i.z+c*(o-.35),h).height;ht=Math.atan2(yt-gt,.35)}const ft=i.pitch-bt;this.mode==="rear"&&ft>.1&&m&&!j?(i.manualActive=!0,i.manualTime+=t,i.manualDist+=Math.abs(b)*t):i.manualActive&&(this.mode!=="rear"||ft<.04)&&(i.manualTime>=.6&&this.cb.onManualComplete(i.manualTime,i.manualDist),i.manualActive=!1,i.manualTime=0,i.manualDist=0),this.mode==="front"&&-ft>.1&&m?(i.stoppieActive=!0,i.stoppieTime+=t,this.stoppieGrace=.12):i.stoppieActive&&(this.stoppieGrace-=t,this.stoppieGrace<=0&&(i.stoppieTime>=.45&&this.cb.onStoppieComplete(i.stoppieTime),i.stoppieActive=!1,i.stoppieTime=0)),this.mode==="rear"&&!j?i.balance=ft/(Math.PI/2-Ho-Hh-bt):this.mode==="front"?i.balance=ft/.5:i.balance+=(0-i.balance)*Math.min(1,t*12);const Ct=Math.sin(i.pitch)*o,Lt=this.mode==="both"?(yt+ct)*.5:this.mode==="rear"?ct+Ct:yt-Ct,rt=this.supportValid?we((Lt-this.prevSupport)/t,-60,60):i.vy;this.prevSupport=Lt,this.supportValid=!0;let K=Lt-this.ext,dt=0;K>0&&(dt=Jd*K+r2*(rt-i.vy),dt<0&&(dt=0),dt>un*9&&(dt=un*9)),i.vy+=(dt-un)*t,this.ext+=i.vy*t,K=Lt-this.ext,K>Ca&&(this.ext=Lt-Ca,i.vy<rt&&(i.vy=Math.min(rt,i.vy+2.2)),K=Ca,dt=Math.max(dt,un*3)),this.load+=(dt/un-this.load)*Math.min(1,t*26),K<-.015?this.noContact+=t:this.noContact=0,K>0?(this.travel=ht,ht>.16?(this.lipSlope=Math.max(this.lipSlope,ht),this.lipSlopeTimer=.09):this.lipSlopeTimer>0&&(this.lipSlopeTimer-=t,this.lipSlopeTimer<=0&&(this.lipSlope=0))):this.lipSlopeTimer>0&&(this.lipSlopeTimer-=t,this.lipSlopeTimer<=0&&(this.lipSlope=0)),i.y=Math.max(Lt,this.ext),i.speed=b;const Mt=we(K/Ca,0,1),vt=e.hopHeld?.35+e.hopCharge*.65:e.pumpHeld?.6:0;if(i.crouchAmount+=(vt-i.crouchAmount)*Math.min(1,t*16),e.hopJustReleased&&this.hopLock<=0&&this.noContact<.09){const gt=r.hopPower*(.32+.27*e.hopCharge),Bt=Math.max(i.vy,rt,0);i.vy=Math.max(gt,Bt+gt*.45),this.ext=Math.max(this.ext,Lt)+.02,i.y=this.ext,this.pitchVel=.9,this.hopLock=.3,this.cb.onHop(e.hopCharge),this.beginAir(!0);return}const Et=this.lipSlope>.2&&b>5&&K<-.045;if(Et||K<-.12||this.noContact>.075){!Et&&this.lipSlope<=.2&&(this.lipSlope=0),this.beginAir(!1);return}i.suspensionVel=we(this.load-1,-1,3);const Ut=d.surface==="rock"?Math.abs(Math.sin(i.x*2.7+i.z*2.3))*.14*Ui(1,6,x):0,It=M*.018;let Wt=.06+Mt*.82+i.crouchAmount*.25+It+Ut,W=.08+Mt*.84+i.crouchAmount*.27-It*.4+Ut;this.mode==="rear"?(Wt=.02,W+=.2):this.mode==="front"&&(W=.02,Wt+=.28),i.frontCompression+=(we(Wt,0,1)-i.frontCompression)*Math.min(1,t*24),i.rearCompression+=(we(W,0,1)-i.rearCompression)*Math.min(1,t*24);const wt=this.yawRate*b,at=we(-Math.atan2(wt,un)*.9+i.groundRoll*.55-i.leanAngle*.18,-.82,.82);i.roll+=(at-i.roll)*Math.min(1,t*7.5),i.whipAngle*=Math.exp(-12*t),this.whipVel=0,i.tabletopAmount*=Math.exp(-12*t),i.noHandAmount*=Math.exp(-14*t),i.frontGrounded=this.mode!=="rear",i.rearGrounded=this.mode!=="front",i.pivotMode=this.mode==="rear"?"rear":this.mode==="front"?"front":"center",i.airTime=0,d.surface==="mud"&&x>3?(i.mudSplashIntensity=Math.min(1,x/12),i.mudVisorAmount=Math.min(1,i.mudVisorAmount+t*.2*i.mudSplashIntensity)):i.mudSplashIntensity=0}beginAir(t){const e=this.state;if(e.manualActive&&e.manualTime>=.6&&this.cb.onManualComplete(e.manualTime,e.manualDist),e.stoppieActive&&e.stoppieTime>=.45&&this.cb.onStoppieComplete(e.stoppieTime),e.manualActive=!1,e.manualTime=0,e.manualDist=0,e.stoppieActive=!1,e.stoppieTime=0,!t&&this.lipSlope>.2&&e.speed>5){const a=e.speed*Math.sin(this.lipSlope)*1.02;e.vy<a&&(e.vy=a)}this.lipSlope=0,this.lipSlopeTimer=0;const n=Ea(this.spec),i=Math.sin(e.pitch),r=Math.cos(e.pitch);e.x-=Math.sin(e.yaw)*n*i,e.z-=Math.cos(e.yaw)*n*i,e.y-=n*(1-r),e.grounded=!1,e.frontGrounded=!1,e.rearGrounded=!1,e.pivotMode="center",e.skidding=!1,e.pumping=!1,e.sliding=0,e.mudSplashIntensity=0,e.airTime=0,e.airPeakHeight=0,e.flipAccumulator=0,e.spinAccumulator=0,e.spinAngle=0,this.spinVel=0,this.spinDir=0,this.spinHold=0,this.spinNeedRelease=this.spinKeysTime>.35,this.spinsThisAir=0,this.noHandTime=0,this.noHandAwarded=!1,this.flipCommitted=!1,e.balance=0,this.airStartY=e.y,this.airMaxY=e.y,this.airFromHop=t,this.supportValid=!1,this.landSlope=e.groundPitch,this.barspinDoneInAir=!1,this.barspinBuffer=0,this.whipAwardedInAir=!1,this.fatWhipAwardedInAir=!1,this.whipVel=0,this.tabletopTime=0,this.tabletopAwarded=!1,this.mode="both",this.prevValid=!1,this.load=0}stepAir(t,e,n){const i=this.state,r=this.spec,a=r.wheelbase*.5,o=Ea(r);i.airTime+=t,i.vy-=un*t;const l=Math.exp(-.035*t);i.vx*=l,i.vz*=l,i.x+=i.vx*t,i.y+=i.vy*t,i.z+=i.vz*t;const c=Math.hypot(i.vx,i.vz);i.speed=c,i.pedalCadence+=(0-i.pedalCadence)*Math.min(1,t*8),i.frontCompression+=(.04-i.frontCompression)*Math.min(1,t*9),i.rearCompression+=(.04-i.rearCompression)*Math.min(1,t*9),i.crouchAmount+=((e.hopHeld?.4:0)-i.crouchAmount)*Math.min(1,t*8);const u=(i.vy+Math.sqrt(Math.max(0,i.vy*i.vy+2*un*Math.max(0,i.y-i.groundHeightBelow))))/un;if(i.airTime+u>(this.airFromHop?1:.5)&&(this.flipCommitted=!0),Math.abs(e.pitch)>.08&&this.flipCommitted){const X=7*r.agility;this.pitchVel+=(e.pitch*X-this.pitchVel)*Math.min(1,t*9)}else if(Math.abs(e.pitch)>.08){const X=zs(this.landSlope*.8+e.pitch*.4-i.pitch);this.pitchVel+=(we(X*6,-3.2,3.2)-this.pitchVel)*Math.min(1,t*7)}else{const X=we(Math.atan2(i.vy,Math.max(2,c))*.3,-.3,.3),Q=zs(this.landSlope*.8+X-i.pitch),k=Math.abs(Q)<1.25,G=k?we(Q*5.5,-3.2,3.2):0;this.pitchVel+=(G-this.pitchVel)*Math.min(1,t*(k?6:1.2))}const f=this.pitchVel*t;i.pitch+=f,i.pitchVel=this.pitchVel,i.flipAccumulator+=f,i.flipAccumulator>Math.PI*1.7?(i.flipAccumulator-=Math.PI*2,this.cb.onTrick("BACKFLIP",650,"#f43f5e")):i.flipAccumulator<-Math.PI*1.7&&(i.flipAccumulator+=Math.PI*2,this.cb.onTrick("FRONTFLIP",700,"#fb7185"));const h=this.spinDir!==0||this.spinHold>0;this.yawRate+=((h?0:e.steer*.15)-this.yawRate)*Math.min(1,t*6),i.yaw+=this.yawRate*t,i.steerAngle+=(e.steer*.4-i.steerAngle)*Math.min(1,t*10);const d=Math.sin(i.yaw),m=Math.cos(i.yaw),v=n.sampleGround(i.x,i.z,i.y+.5);i.groundHeightBelow=v.height,i.trailS=v.trailS;const p=i.y-v.height;p>i.airPeakHeight&&(i.airPeakHeight=p);const g=n.sampleGround(i.x+i.vx*.22,i.z+i.vz*.22,i.y+.5),b=Math.atan(-(g.nx*d+g.nz*m)/Math.max(.3,g.ny));this.landSlope+=(we(b,-.7,.5)-this.landSlope)*Math.min(1,t*9),i.y>this.airMaxY&&(this.airMaxY=i.y);const x=X=>(i.vy+Math.sqrt(Math.max(0,i.vy*i.vy+2*un*Math.max(0,X))))/un;let y=x(p);for(let X=0;X<2;X++){const Q=n.sampleGround(i.x+i.vx*y,i.z+i.vz*y,i.y+.5);y=x(i.y-Q.height)}const C=i.airTime+y,S=Math.abs(e.steer)>.68&&Math.abs(e.lean)>.68&&e.steer*e.lean>0,w=S&&i.airTime>.04;if(this.spinHold=w?this.spinHold+t:0,S||(this.spinNeedRelease=!1),this.spinDir===0&&!this.spinNeedRelease&&this.spinHold>.09&&y>Math.PI*2*1.14/(9.4*r.agility)&&(this.spinDir=Math.sign(e.lean)),this.spinDir!==0){const X=Math.PI*2,Q=9.4*r.agility,k=i.spinAngle*this.spinDir/X,G=(Math.floor(k+1e-4)+1-k)*X,nt=we(G*16,3.2,Q);this.spinVel+=(nt-this.spinVel)*Math.min(1,t*22);const lt=this.spinVel*t;lt>=G?(i.spinAngle=0,this.spinVel=0,this.spinDir=0,this.spinNeedRelease=!0,this.spinsThisAir+=1,this.awardSpin()):i.spinAngle+=this.spinDir*lt,this.whipVel=0,i.whipAngle+=(0-i.whipAngle)*Math.min(1,t*12)}else{const Q=Ui(.01,.08,i.airTime)*Ui(.28,.48,C),k=we(e.lean,-1,1),G=i.airTime>.22&&y<.23&&i.vy<-1.2;if(Math.abs(k)>.1&&!G){const nt=k*1.64*Q,lt=k*i.whipAngle<-.08?1.7:1;this.whipVel+=((nt-i.whipAngle)*152*lt-this.whipVel*14.8)*t}else{const nt=G?2.1:i.vy<-.8&&y<.38?1.55:1.15;this.whipVel+=(-i.whipAngle*168*nt-this.whipVel*18)*t}i.whipAngle=we(i.whipAngle+this.whipVel*t,-1.72,1.72),!this.whipAwardedInAir&&Math.abs(i.whipAngle)>.68&&i.airTime>.14&&C>.42&&(this.whipAwardedInAir=!0,this.cb.onTrick("WHIP",300,"#38bdf8")),!this.fatWhipAwardedInAir&&Math.abs(i.whipAngle)>1.38&&i.airTime>.18&&C>.48&&(this.fatWhipAwardedInAir=!0,this.cb.onTrick("90° WHIP",260,"#fbbf24"))}const T=we(i.whipAngle/1.58,-1.06,1.06),_=this.spinDir!==0?-i.leanAngle*.42:-T*1.05-e.steer*.12;i.roll+=(_-i.roll)*Math.min(1,t*13.5);const M=e.noHandHeld&&p>.7&&i.airTime>.1&&!i.barspinActive?1:0;i.noHandAmount+=(M-i.noHandAmount)*Math.min(1,t*(M?11:14)),i.noHandAmount>.7&&(this.noHandTime+=t,!this.noHandAwarded&&this.noHandTime>.28&&(this.noHandAwarded=!0,this.cb.onTrick("NO-HANDER",380,"#c084fc"))),e.barspinPressed?this.barspinBuffer=.3:this.barspinBuffer>0&&(this.barspinBuffer-=t),this.barspinBuffer>0&&!i.barspinActive&&i.airTime>.06&&(i.barspinActive=!0,i.barspinAngle=0,this.barspinBuffer=0);const A=e.tabletopHeld&&p>.5?1:0;if(i.tabletopAmount+=(A-i.tabletopAmount)*Math.min(1,t*9),i.tabletopAmount>.7&&(this.tabletopTime+=t,!this.tabletopAwarded&&this.tabletopTime>.24&&(this.tabletopAwarded=!0,this.cb.onTrick("TABLETOP",350,"#a3e635"))),this.hopLock>.12)return;const z=Math.sin(i.pitch),F=Math.cos(i.pitch),V=o*(1-F),B=o*z+a*F,N=o*z-a*F,H=i.y+V+a*z,O=i.y+V-a*z,$=Math.min(H,O)+.5,q=n.sampleGround(i.x+d*B,i.z+m*B,$).height,et=n.sampleGround(i.x+d*N,i.z+m*N,$).height;if(F<.2&&i.y+o+F*.8<v.height+.15){this.triggerCrash("Landed on your head");return}if(H>q&&O>et||i.airTime<.1&&i.vy>-2.5)return;if(F<.1){this.triggerCrash("Landed upside down");return}const pt=(X,Q)=>Math.atan2(Q-n.sampleGround(i.x+d*(X-.35),i.z+m*(X-.35),$).height,.35);let xt=null,U=0;O<=et&&H-q>.3?(xt="rear",U=pt(N,et)):H<=q&&O-et>.3&&(xt="front",U=pt(B,q)),this.land(n,xt,U)}land(t,e,n){const i=this.state,r=this.spec,a=r.wheelbase,o=a*.5,l=Ea(r);i.pitch=zs(i.pitch);const c=Math.sin(i.pitch),u=Math.cos(i.pitch),f=Math.sin(i.yaw),h=Math.cos(i.yaw);i.x+=f*l*c,i.z+=h*l*c,i.y+=l*(1-u);const d=t.sampleGround(i.x+f*o,i.z+h*o,i.y+.6).height,m=t.sampleGround(i.x-f*o,i.z-h*o,i.y+.6).height,v=Math.atan2(d-m,a),p=e?n:v,g=i.pitch-p,b=i.vx*f+i.vz*h,x=b*Math.cos(p)+i.vy*Math.sin(p),y=b*Math.sin(p)-i.vy*Math.cos(p);this.slip=i.vx*-h+i.vz*f;const C=i.airTime,S=i.airPeakHeight,w=this.airStartY-i.y,T=C>.26,_=r.stability;i.grounded=!0,i.airTime=0,i.groundPitch=v,this.travel=p,this.noContact=0,this.prevValid=!1,this.hopLock=.12,i.speed=Math.max(0,x),i.vy=Math.tan(p)*b-Math.min(y,7.5)*Math.cos(p),this.supportValid=!1,this.load=we(1+y/3.2,1,5);const M=we(y/11,0,1);if(i.frontCompression=Math.max(i.frontCompression,M),i.rearCompression=Math.max(i.rearCompression,M),i.flipAccumulator=0,e==="rear"||!e&&g>.07?(this.mode="rear",this.pitchVel=Math.min(this.pitchVel,0),i.y=m+Math.sin(i.pitch)*o):e==="front"||!e&&g<-.07?(this.mode="front",this.pitchVel=Math.max(this.pitchVel,0),i.y=d-Math.sin(i.pitch)*o):(this.mode="both",this.pitchVel=0,i.pitch=p,i.y=(d+m)*.5),i.pivotMode=this.mode==="rear"?"rear":this.mode==="front"?"front":"center",this.ext=i.y,!T){i.spinAngle=0,this.spinDir=0,this.spinVel=0;return}const A=12.5+_*2.2;if(y>A){this.triggerCrash(p>.5?"Cased it":"Landed too flat");return}if(g<-(.62+_*.16)&&y>3){this.triggerCrash("Over the bars");return}if(g>.86+_*.16&&y>3){this.triggerCrash("Looped out");return}const z=Math.abs(zs(i.spinAngle));i.whipAngle=we(i.whipAngle+zs(i.spinAngle),-1.65,1.65),i.spinAngle=0,this.spinDir=0,this.spinVel=0,this.whipVel=0;const F=Math.abs(i.whipAngle)*.86+z*.4+Math.abs(this.slip)/Math.max(4,x)+i.tabletopAmount*.9;if(F>.85&&y>2.5){this.triggerCrash("Landed sideways");return}if(i.barspinActive||i.noHandAmount>.4){this.triggerCrash("Hands not on the bars");return}const V=w>1.2&&this.airMaxY-this.airStartY<.45&&!this.airFromHop,B=Math.abs(g);B<.24&&F<.3&&y<A*.72?(i.speed+=.9,this.cb.onLanding("stomped",y,S,C,V)):B<.5&&F<.5?this.cb.onLanding("clean",y,S,C,V):(i.speed*=.8,this.yawRate+=(Math.random()-.5)*1.2,this.cb.onLanding("sketchy",y,S,C,V))}collideObstacles(t){const e=this.state,n=t.obstacles;for(let i=0;i<n.length;i++){const r=n[i],a=e.x-r.x;if(a>6||a<-6)continue;const o=e.z-r.z;if(o>6||o<-6||e.y>r.maxY||e.y+1.5<r.minY)continue;const l=r.radius+.36,c=a*a+o*o;if(c>=l*l)continue;const u=Math.sqrt(c)||.01,f=a/u,h=o/u,d=-(e.vx*f+e.vz*h);if(d>5.5){this.triggerCrash(`Hit ${r.label}`);return}e.x=r.x+f*l,e.z=r.z+h*l,d>0&&(e.speed*=.6,this.slip*=.4)}}stepCrashed(t,e){const n=this.state;n.crashTimer+=t;const i=e.sampleGround(n.x,n.z,n.y+.6);if(n.vy-=un*t,n.x+=n.vx*t,n.z+=n.vz*t,n.y+=n.vy*t,n.y<=i.height){n.y=i.height,n.vy<0&&(n.vy=0);const r=Math.pow(.08,t);n.vx*=r,n.vz*=r}n.speed=Math.hypot(n.vx,n.vz),n.pedalCadence=0,n.sliding=0,n.skidding=!1,n.mudSplashIntensity=0,n.balance=0}awardSpin(){const t=this.spinsThisAir;this.cb.onTrick(t>=3?"1080":t===2?"720":"360",450+t*250,"#22d3ee")}triggerCrash(t){const e=this.state;if(!e.crashed){if(!e.grounded)e.y+=Ea(this.spec)*(1-Math.cos(e.pitch));else{const n=e.speed*Math.cos(this.travel);e.vx=Math.sin(e.yaw)*n,e.vz=Math.cos(e.yaw)*n}e.crashed=!0,e.crashReason=t,e.crashTimer=0,e.barspinActive=!1,e.barspinAngle=0,e.spinAngle=0,e.noHandAmount=0,this.spinDir=0,this.spinVel=0,e.manualActive=!1,e.stoppieActive=!1,e.manualTime=0,e.stoppieTime=0,e.grounded=!0,e.pivotMode="center",e.pitch=zs(e.pitch)*.2,this.mode="both",this.cb.onCrash(t)}}}class l2{constructor(){R(this,"frames",[]);R(this,"sampleAccum",0);R(this,"sampleInterval",1/20);R(this,"maxFrames",3e3)}reset(){this.frames=[],this.sampleAccum=0}record(t,e,n){if(this.sampleAccum+=e,this.sampleAccum<this.sampleInterval)return;this.sampleAccum-=this.sampleInterval,this.frames.length>=this.maxFrames&&this.frames.shift();const i=a=>Math.round(a*1e3)/1e3,r=a=>Math.round(a*100)/100;this.frames.push({t:r(t),x:i(n.x),y:i(n.y),z:i(n.z),yaw:i(n.yaw),pitch:i(n.pitch),roll:i(n.roll),steer:r(n.steerAngle),lean:r(n.leanAngle),fc:r(n.frontCompression),rc:r(n.rearCompression),ws:r(n.wheelSpin),bs:r(n.barspinAngle),whip:r(n.whipAngle),tt:r(n.tabletopAmount),crouch:r(n.crouchAmount),spd:r(n.speed),gnd:n.grounded,crash:n.crashed,pm:n.pivotMode==="rear"?1:n.pivotMode==="front"?2:0,ca:r(n.crankAngle),wsf:r(n.weightShift),pc:r(n.pedalCadence),ct:n.crashed?r(n.crashTimer):0,sp:r(n.spinAngle),nh:r(n.noHandAmount)})}getFrames(){return this.frames}hasFrames(){return this.frames.length>=15}buildSavedReplay(t,e,n,i,r,a,o){const l=new Date,c=`${l.toLocaleDateString()} ${l.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}`;return{id:`rep_${Date.now()}`,zoneId:t,zoneName:e,bikeId:n,livery:{...i},dateStr:c,duration:Math.round(r*10)/10,score:Math.round(a),finished:o,frames:this.frames.slice()}}}function c2(s,t,e){if(s.length===0)return;if(t<=s[0].t){Vh(s[0],e);return}const n=s[s.length-1];if(t>=n.t){Vh(n,e);return}let i=0,r=s.length-1;for(;i+1<r;){const h=i+r>>1;s[h].t<=t?i=h:r=h}const a=s[i],o=s[r],l=Math.max(1e-4,o.t-a.t),c=Math.max(0,Math.min(1,(t-a.t)/l)),u=(h,d)=>h+(d-h)*c,f=(h,d)=>{let m=(d-h+Math.PI)%(Math.PI*2)-Math.PI;return m<-Math.PI&&(m+=Math.PI*2),h+m*c};e.x=u(a.x,o.x),e.y=u(a.y,o.y),e.z=u(a.z,o.z),e.yaw=f(a.yaw,o.yaw),e.pitch=f(a.pitch,o.pitch),e.roll=f(a.roll,o.roll),e.steerAngle=u(a.steer,o.steer),e.leanAngle=u(a.lean??0,o.lean??0),e.frontCompression=u(a.fc,o.fc),e.rearCompression=u(a.rc,o.rc),e.wheelSpin=u(a.ws,o.ws),e.barspinAngle=u(a.bs,o.bs),e.whipAngle=u(a.whip,o.whip),e.tabletopAmount=u(a.tt,o.tt),e.spinAngle=Math.abs((o.sp??0)-(a.sp??0))>3?a.sp??0:u(a.sp??0,o.sp??0),e.noHandAmount=u(a.nh??0,o.nh??0),e.crouchAmount=u(a.crouch,o.crouch),e.speed=u(a.spd,o.spd),e.grounded=a.gnd,e.crashed=a.crash,e.crashTimer=a.crash?u(a.ct??.5,o.crash?o.ct??.5:a.ct??.5):0,e.pivotMode=a.pm===1?"rear":a.pm===2?"front":"center",e.crankAngle=u(a.ca??0,o.ca??0),e.weightShift=u(a.wsf??0,o.wsf??0),e.pedalCadence=u(a.pc??0,o.pc??0),e.manualActive=a.pm===1,e.stoppieActive=a.pm===2,e.airTime=a.gnd?0:.5,e.vx=Math.sin(e.yaw)*e.speed,e.vz=Math.cos(e.yaw)*e.speed}function Vh(s,t){t.x=s.x,t.y=s.y,t.z=s.z,t.yaw=s.yaw,t.pitch=s.pitch,t.roll=s.roll,t.steerAngle=s.steer,t.leanAngle=s.lean??0,t.frontCompression=s.fc,t.rearCompression=s.rc,t.wheelSpin=s.ws,t.barspinAngle=s.bs,t.whipAngle=s.whip,t.tabletopAmount=s.tt,t.spinAngle=s.sp??0,t.noHandAmount=s.nh??0,t.crouchAmount=s.crouch,t.speed=s.spd,t.grounded=s.gnd,t.crashed=s.crash,t.crashTimer=s.crash?s.ct??.5:0,t.pivotMode=s.pm===1?"rear":s.pm===2?"front":"center",t.crankAngle=s.ca??0,t.weightShift=s.wsf??0,t.pedalCadence=s.pc??0,t.vx=Math.sin(t.yaw)*t.speed,t.vz=Math.cos(t.yaw)*t.speed}function Ft(s,t){const e=Math.sin(s*127.1+t*311.7)*43758.5453123;return e-Math.floor(e)}function Oe(s){const t=Math.sin(s*91.3458)*47453.5453;return t-Math.floor(t)}function Oi(s,t){const e=Math.floor(s),n=Math.floor(t),i=s-e,r=t-n,a=i*i*(3-2*i),o=r*r*(3-2*r),l=Ft(e,n),c=Ft(e+1,n),u=Ft(e,n+1),f=Ft(e+1,n+1);return l+(c-l)*a+(u-l)*o+(l-c-u+f)*a*o}function Mn(s,t,e,n=4){let i=1,r=1/e,a=0,o=0;for(let l=0;l<n;l++)a+=(Oi(s*r+l*17.3,t*r-l*9.1)*2-1)*i,o+=i,i*=.5,r*=2.03;return a/o}function Er(s,t,e,n=4){let i=1,r=1/e,a=0,o=0;for(let l=0;l<n;l++){const c=1-Math.abs(Oi(s*r+l*31.7,t*r+l*5.3)*2-1);a+=c*c*i,o+=i,i*=.5,r*=2.1}return a/o}function Te(s,t,e){const n=Math.max(0,Math.min(1,(e-s)/(t-s)));return n*n*(3-2*n)}function Ee(s,t,e){return s<t?t:s>e?e:s}function on(s,t,e){return s+(t-s)*e}function to(s){let t=s>>>0;return()=>{t|=0,t=t+1831565813|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function h2(s,t=!1){const e=s[0].index!==null,n=new Set(Object.keys(s[0].attributes)),i=new Set(Object.keys(s[0].morphAttributes)),r={},a={},o=s[0].morphTargetsRelative,l=new be;let c=0;for(let u=0;u<s.length;++u){const f=s[u];let h=0;if(e!==(f.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(const d in f.attributes){if(!n.has(d))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+'. All geometries must have compatible attributes; make sure "'+d+'" attribute exists among all geometries, or in none of them.'),null;r[d]===void 0&&(r[d]=[]),r[d].push(f.attributes[d]),h++}if(h!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". Make sure all geometries have the same number of attributes."),null;if(o!==f.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(const d in f.morphAttributes){if(!i.has(d))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+".  .morphAttributes must be consistent throughout all geometries."),null;a[d]===void 0&&(a[d]=[]),a[d].push(f.morphAttributes[d])}if(t){let d;if(e)d=f.index.count;else if(f.attributes.position!==void 0)d=f.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,d,u),c+=d}}if(e){let u=0;const f=[];for(let h=0;h<s.length;++h){const d=s[h].index;for(let m=0;m<d.count;++m)f.push(d.getX(m)+u);u+=s[h].attributes.position.count}l.setIndex(f)}for(const u in r){const f=Gh(r[u]);if(!f)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+u+" attribute."),null;l.setAttribute(u,f)}for(const u in a){const f=a[u][0].length;if(f===0)break;l.morphAttributes=l.morphAttributes||{},l.morphAttributes[u]=[];for(let h=0;h<f;++h){const d=[];for(let v=0;v<a[u].length;++v)d.push(a[u][v][h]);const m=Gh(d);if(!m)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+u+" morphAttribute."),null;l.morphAttributes[u].push(m)}}return l}function Gh(s){let t,e,n,i=-1,r=0;for(let c=0;c<s.length;++c){const u=s[c];if(t===void 0&&(t=u.array.constructor),t!==u.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(e===void 0&&(e=u.itemSize),e!==u.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=u.normalized),n!==u.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(i===-1&&(i=u.gpuType),i!==u.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=u.count*e}const a=new t(r),o=new Ue(a,e,n);let l=0;for(let c=0;c<s.length;++c){const u=s[c];if(u.isInterleavedBufferAttribute){const f=l/e;for(let h=0,d=u.count;h<d;h++)for(let m=0;m<e;m++){const v=u.getComponent(h,m);o.setComponent(h+f,m,v)}}else a.set(u.array,l);l+=u.count*e}return i!==void 0&&(o.gpuType=i),o}const Wh=new se,Xa=new Pe,qa=new sn,Qd=new D,tu=new D;function $a(s,t,e,n=0,i=0,r=0,a=1,o=a,l=a){return qa.set(n,i,r),Xa.setFromEuler(qa),new se().compose(Qd.set(s,t,e),Xa,tu.set(a,o,l))}function Me(s,t,e){const n=s.index?s.toNonIndexed():s.clone();e&&n.applyMatrix4(e);const i=t instanceof Tt?t:new Tt(t),r=n.attributes.position.count,a=new Float32Array(r*3);for(let o=0;o<r;o++)a[o*3]=i.r,a[o*3+1]=i.g,a[o*3+2]=i.b;return n.setAttribute("color",new Ue(a,3)),n.deleteAttribute("uv"),n.deleteAttribute("normal"),n}function qe(s){const t=h2(s,!1);t.computeVertexNormals();for(const e of s)e.dispose();return t}function eu(s,t,e){const n=s.index?s.toNonIndexed():s,i=n.attributes.position;for(let r=0;r<i.count;r++){const a=i.getX(r),o=i.getY(r),l=i.getZ(r),c=Math.round(a*53.1)*7.13+Math.round(o*53.1)*3.71+Math.round(l*53.1)*1.93+e;i.setXYZ(r,a+(Ft(c,1.7)-.5)*t,o+(Ft(c,5.3)-.5)*t,l+(Ft(c,9.1)-.5)*t)}return n}const Ln=Math.PI*2;class Mi{constructor(t=new Tt(1,1,1)){R(this,"pos",[]);R(this,"col",[]);this.base=t}tri(t,e,n,i,r,a=r,o=r){const l=e[0]-t[0],c=e[1]-t[1],u=e[2]-t[2],f=n[0]-t[0],h=n[1]-t[1],d=n[2]-t[2],m=c*d-u*h,v=u*f-l*d,p=l*h-c*f,g=m*(t[0]-i[0])+v*(t[1]-i[1])+p*(t[2]-i[2])<0,b=g?[t,n,e]:[t,e,n],x=g?[r,o,a]:[r,a,o];for(let y=0;y<3;y++){this.pos.push(b[y][0],b[y][1],b[y][2]);const C=Ee(x[y],0,1),S=1-C;this.col.push(this.base.r*C*(1-.1*S),this.base.g*C*(1-.02*S),this.base.b*C*(1+.08*S))}}spike(t,e,n,i,r,a=3,o=0){const l=e[0]-t[0],c=e[1]-t[1],u=e[2]-t[2],f=Math.hypot(l,c,u)||1,h=Math.abs(c)>f*.9?[1,0,0]:[0,1,0];let d=c*h[2]-u*h[1],m=u*h[0]-l*h[2],v=l*h[1]-c*h[0];const p=Math.hypot(d,m,v)||1;d/=p,m/=p,v/=p;const g=(c*v-u*m)/f,b=(u*d-l*v)/f,x=(l*m-c*d)/f,y=[];for(let S=0;S<a;S++){const w=o+S/a*Ln,T=Math.cos(w)*n,_=Math.sin(w)*n;y.push([t[0]+d*T+g*_,t[1]+m*T+b*_,t[2]+v*T+x*_])}const C=[t[0]+l*.2,t[1]+c*.2,t[2]+u*.2];for(let S=0;S<a;S++)this.tri(y[S],y[(S+1)%a],e,C,i,i,r)}tube(t,e,n=0){const i=t.map((r,a)=>{const o=[];for(let l=0;l<e;l++){const c=n+a*.5+l/e*Ln;o.push([r.c[0]+Math.sin(c)*r.r,r.c[1],r.c[2]+Math.cos(c)*r.r])}return o});for(let r=0;r<t.length-1;r++){const a=t[r],o=t[r+1],l=[(a.c[0]+o.c[0])/2,(a.c[1]+o.c[1])/2,(a.c[2]+o.c[2])/2];for(let c=0;c<e;c++){const u=(c+1)%e;this.tri(i[r][c],i[r][u],i[r+1][u],l,a.v,a.v,o.v),this.tri(i[r][c],i[r+1][u],i[r+1][c],l,a.v,o.v,o.v)}}}geo(){const t=new be;return t.setAttribute("position",new ee(this.pos,3)),t.setAttribute("color",new ee(this.col,3)),t}}function Ya(s,t,e,n,i){const r=s.attributes.position,a=s.attributes.color;for(let o=0;o<r.count;o++){const l=Ee((r.getY(o)-t)/(e-t),0,1),c=n+(i-n)*l*l*(3-2*l),u=1-c;a.setXYZ(o,c*(1-.1*u),c*(1-.02*u),c*(1+.08*u))}return s}function yr(s,t,e,n,i,r,a,o,l,c,u=.2){const f=Me(eu(new ni(s,1),s*u,t),16777215,$a(e,n,i,0,r,0,a,o,l));return Ya(f,n-s*o*.9,n+s*o*.9,c*.64,c)}function Go(s,t,e,n,i,r,a){const o=e-n,l=Ft(r,91.3)*Ln,c=Ft(r,93.7)*Ln,u=v=>{const p=Ee((v-n*.6)/(e-n*.6),0,1),g=a.bend*p*p;return[Math.sin(l)*g,v,Math.cos(l)*g]},f=new Mi;for(let v=0;v<s;v++){const p=v/s,g=v===s-1,b=t*(1-p*.93)*(.92+Ft(r+v,4.1)*.16),x=g?e-(n+o*p-i):o/s*(a.overlap-p*.3),y=n+o*p-i,C=u(y),S=u(y+x),w=Ft(r,v+.5)*Ln,T=.7+.3*Math.pow(p,.8),_=[],M=[];for(let F=0;F<a.sides;F++){const V=w+(F+(Ft(r+v*7,F+1.3)-.5)*.55)/a.sides*Ln,B=b*(.8+Ft(r+v*5,F+2.9)*.38)*(1+a.asym*Math.cos(V-c));_.push([C[0]+Math.sin(V)*B,y-Ft(r+v*3,F+7.7)*x*a.ragged,C[2]+Math.cos(V)*B]),M.push(Math.min(1,T*(.9+Ft(r+v*11,F+5.1)*.2)))}const A=[C[0],y+x*.35,C[2]],z=[C[0],y+x*.12,C[2]];for(let F=0;F<a.sides;F++){const V=(F+1)%a.sides;f.tri(_[F],_[V],S,A,M[F],M[V],g?1:T*.6),v<a.caps&&f.tri(_[F],_[V],z,A,T*.56,T*.56,T*.4)}}const h=new Mi(new Tt(a.bark)),d=n+o*a.trunkTo,m=n*.48;h.tube([{c:[0,-.35,0],r:t*.165,v:.54},{c:[0,.22,0],r:t*.135,v:.66},{c:u(m),r:t*.1,v:.82},{c:u(d),r:t*.042,v:1}],a.trunkSides,r);for(let v=0;v<a.stubs;v++){const p=Ft(r+v,61.1)*Ln,g=n*(.5+.48*(v+.5)/a.stubs),b=t*(.3+Ft(r+v,67.3)*.28);h.spike([0,g,0],[Math.sin(p)*b,g+b*(.25-Ft(r+v,71.9)*.5),Math.cos(p)*b],t*.028,.95,.7,6,v)}return{foliage:qe([f.geo()]),trunk:qe([h.geo()]),radius:t*.14+.1,height:e}}const d2={sides:12,caps:3,overlap:1.72,bend:.5,asym:.22,stubs:4,ragged:.18,trunkSides:10,trunkTo:.34,bark:5913124},u2={sides:12,caps:2,overlap:1.88,bend:.3,asym:.12,stubs:3,ragged:.18,trunkSides:10,trunkTo:.34,bark:4862754},f2={sides:11,caps:3,overlap:1.34,bend:.4,asym:.2,stubs:2,ragged:.38,trunkSides:10,trunkTo:.9,bark:5981748};function p2(s,t){const e=s==="pine"?d2:s==="fir"?u2:f2,n=t?{...e,sides:7,caps:1,stubs:0,trunkSides:5}:e;return s==="pine"?Go(t?4:6,2,8.6,2.4,.2,11,n):s==="fir"?Go(t?4:8,1.8,12.5,1.7,.5,23,n):Go(t?4:7,1.5,7.4,1.8,.1,37,n)}function Xh(s,t,e,n,i,r=!1){let a=1/0,o=-1/0;for(const[,h,,d]of n)a=Math.min(a,h-d),o=Math.max(o,h+d);const l=n[0],c=r?[Ya(Me(eu(new ni(l[3]*1.22,1),l[3]*.22,i+97),16777215,$a(0,(a+o)*.5,0,0,0,0,1.08,(o-a)/(l[3]*2.5),1.02)),a,o,.6,1)]:n.map(([h,d,m,v],p)=>yr(v,i+p*5,h,d,m,p*1.3,1+Ft(i,p)*.12,.8+Ft(p,i)*.1,1,.8+.2*Ee((d+v-a)/(o-a),0,1))),u=new Mi(new Tt(e)),f=s*.05;if(u.tube([{c:[0,-.25,0],r:t*1.32,v:.48},{c:[f*.25,s*.18,-f*.12],r:t*1.06,v:.72},{c:[f,s*.48,-f*.5],r:t*.85,v:.96},{c:[(f+l[0])*.5,s*.76,(-f*.5+l[2])*.5],r:t*.66,v:.94},{c:[l[0],s,l[2]],r:t*.48,v:.9}],r?5:10,i),!r&&n.length>1)for(let h=1;h<Math.min(n.length,3);h++){const d=n[h];u.spike([f,s*(.44+h*.08),-f*.5],[d[0],d[1],d[2]],t*.48,1,.85,6,h)}return{foliage:qe(c),trunk:qe([u.geo()]),radius:t+.08,height:s+2}}const m2=[[.15,4.7,.05,1.3],[-.85,3.85,.45,1],[.9,3.6,-.4,.92],[-.1,5.7,-.1,.8]],g2=[[.1,2.05,0,1.15],[.8,1.55,.3,.85],[-.7,1.75,-.4,.8]];function nu(s,t=!1){switch(s){case"pine":case"fir":case"larch":return p2(s,t);case"birch":return Xh(4.4,.13,15328472,m2,41,t);case"juniper":return Xh(1.5,.2,7033920,g2,53,t);case"snag":{const e=new Mi(new Tt(9075304));e.tube([{c:[0,-.28,0],r:.29,v:.54},{c:[.04,.9,-.02],r:.22,v:.74},{c:[.12,3,-.06],r:.15,v:.92},{c:[.02,4.6,.03],r:.1,v:.97},{c:[-.08,6,.1],r:.05,v:1}],t?5:10,.4);const n=[[3.9,.3,1.5,.5],[4.8,2.6,1.15,.6],[3,4.4,.95,-.15],[2.2,1.5,.6,-.25],[5.3,5.4,.7,.7],[4.3,3.6,.85,.1]];if(!t)for(const[i,r,a,o]of n)e.spike([.05,i,0],[Math.sin(r)*a,i+a*o,Math.cos(r)*a],.045,.9,1,6,r);return{foliage:null,trunk:qe([e.geo()]),radius:.3,height:6}}case"bush":return{foliage:qe([yr(.62,61,0,.36,0,0,1,.8,1,.92,.3),yr(.44,67,.5,.3,.2,1,1.05,.9,.95,1,.3),yr(.38,71,-.42,.24,-.27,2,1.1,.72,1,.84,.3)]),trunk:null,radius:0,height:.9};case"sage":{const e=new Mi;for(let n=0;n<6;n++){const i=n/6*Ln+Ft(n,31)*.9,r=.08+Ft(n,37)*.2,a=.42+Ft(n,41)*.3,o=Math.sin(i)*r,l=Math.cos(i)*r;e.spike([o,.12,l],[o*2.1,a,l*2.1],.035,.55,1,3,n)}return{foliage:qe([yr(.42,73,0,.17,0,0,1.25,.62,1.05,.88,.3),e.geo()]),trunk:null,radius:0,height:.5}}case"yucca":{const e=new Mi;for(let n=0;n<16;n++){const i=n>=10,r=(i?(n-10)/6:n/10)*Ln+Ft(n,3)*.5,a=i?.22+Ft(n,5)*.25:.7+Ft(n,5)*.55,o=i?.78+Ft(n,9)*.18:.6+Ft(n,9)*.3,l=Math.sin(r)*.06,c=Math.cos(r)*.06;e.spike([l,.02,c],[Math.sin(r)*Math.sin(a)*o,.02+Math.cos(a)*o,Math.cos(r)*Math.sin(a)*o],i?.05:.065,.5,i?1:.78+Ft(n,7)*.2,3,n)}return{foliage:qe([e.geo()]),trunk:null,radius:0,height:.9}}case"fern":{const e=new Mi;for(let n=0;n<7;n++){const i=n/7*Ln+Ft(n,1)*.6,r=.62+Ft(n,2)*.4,a=.3+Ft(n,4)*.2,o=Math.cos(i),l=Math.sin(i),c=(p,g,b)=>[o*p-l*b,g,l*p+o*b],u=.82+Ft(n,5)*.18,f=[o*r*.5,-1,l*r*.5],h=c(.02,.03,-.035),d=c(.02,.03,.035),m=c(r*.58,a,.15),v=c(r*.58,a,-.15);e.tri(h,d,m,f,.45,.45,u*.85),e.tri(h,m,v,f,.45,u*.85,u*.85),e.tri(v,m,c(r,a*.42,0),f,u*.85,u*.85,u)}return{foliage:qe([e.geo()]),trunk:null,radius:0,height:.4}}}}function v2(s){return nu(s,!0)}function Wo(s){const t=new Mi,e=s===2?12:s===1?10:11,n=Ft(s,2.2)*Ln,i=(c,u,f,h)=>{const d=[];for(let m=0;m<e;m++){const v=(m+(Ft(s*3+c,m+.7)-.5)*.46)/e*Ln+c*.24,p=u*(.84+Ft(s*5+c,m+3.3)*.32);d.push([Math.sin(v)*p*1.14+c*.04,f+Math.cos(v-n)*h*u,Math.cos(v)*p*.95])}return d},r=(c,u,f,h,d)=>{const m=[0,(c[0][1]+u[0][1])/2,0];for(let v=0;v<e;v++){const p=(v+1)%e,g=.91+Ft(s*7+d,v+9.1)*.18;t.tri(c[v],c[p],u[p],m,f*g,f*g,h*g),t.tri(c[v],u[p],u[v],m,f*g,h*g,h*g)}},a=i(0,1.08,-.5,0),o=[0,-1,0];if(s===3){const c=i(1,1.02,.04,.12),u=i(2,.9,.52,.2);r(a,c,.58,.78,0),r(c,u,.76,.93,1);const f=[.22,.88,-.12];for(let h=0;h<e;h++)t.tri(u[h],u[(h+1)%e],f,o,.9,.9,1);t.spike([.75,-.2,.55],[1,.42,.72],.34,.5,.92,6,.4)}else{const c=i(1,1.05,-.06,.06),u=i(2,.96,.34,.11),f=i(3,s===2?.66:.6,.8,.16);r(a,c,.56,.74,0),r(c,u,.72,.86,1),r(u,f,.8,.97,2);const h=[s===2?-.06:.08,.92,.04];for(let d=0;d<e;d++){const m=.94+Ft(s*11,d+2.5)*.08;t.tri(f[d],f[(d+1)%e],h,o,.96*m,.96*m,1)}if(s===2){const d=[-.82,-.02,.64],m=7,v=[],p=[];for(let g=0;g<m;g++){const b=g/m*Ln+.3,x=.36*(.85+Ft(29,g)*.3);v.push([d[0]+Math.sin(b)*x*1.15,-.4,d[2]+Math.cos(b)*x]),p.push([d[0]+Math.sin(b)*x*.78+.04,.28+Ft(31,g)*.1,d[2]+Math.cos(b)*x*.75])}for(let g=0;g<m;g++){const b=(g+1)%m;t.tri(v[g],v[b],p[b],d,.52,.52,.84),t.tri(v[g],p[b],p[g],d,.52,.84,.84),t.tri(p[g],p[b],[d[0]+.04,.38,d[2]],d,.86,.86,.98)}}}const l=t.geo();return l.computeVertexNormals(),l}function b2(){const s=[],t=[];for(let i=0;i<5;i++){const r=i/5*Math.PI*2+Ft(i,11)*.8,a=i%2===0&&i<4,o=a?.05+Ft(i,13)*.08:.1+Ft(i,13)*.14,l=a?.34+Ft(i,17)*.12:.15+Ft(i,17)*.11,c=a?.028:.042,u=Math.sin(r)*.06,f=Math.cos(r)*.06,h=Math.cos(r)*c,d=-Math.sin(r)*c,m=[u-h,0,f-d],v=[u+h,0,f+d],p=[u+Math.sin(r)*o,l,f+Math.cos(r)*o];s.push(...m,...v,...p,...v,...m,...p);const g=.56,b=a?1:.86;for(let x=0;x<2;x++)t.push(g,g,g*1.04,g,g,g*1.04,b,b,b)}const e=new be;e.setAttribute("position",new ee(s,3)),e.setAttribute("color",new ee(t,3));const n=new Float32Array(s.length);for(let i=1;i<n.length;i+=3)n[i]=1;return e.setAttribute("normal",new Ue(n,3)),e}function x2(){const s=new Mi;s.spike([0,0,0],[.012,.25,0],.011,.2,.3,6),s.spike([.004,.09,0],[.085,.17,.03],.008,.22,.3,5);const t=Ya(Me(new ni(.055,1),16777215,$a(.012,.26,0,.25,.4,0,1,.6,1)),.225,.29,.6,1),e=Ya(Me(new oc(.028,.06,6,1),16777215,$a(.09,.19,.032,0,0,-.5)),.16,.22,.62,.95);return qe([t,e,s.geo()])}class ts{constructor(){R(this,"mats",[]);R(this,"cols",[]);R(this,"count",0)}add(t,e,n,i,r,a,o,l,c=0,u=0){qa.set(c,i,u),Xa.setFromEuler(qa),Wh.compose(Qd.set(t,e,n),Xa,tu.set(r,a,o));for(let f=0;f<16;f++)this.mats.push(Wh.elements[f]);l?this.cols.push(l.r,l.g,l.b):this.cols.push(1,1,1),this.count++}build(t,e,n,i){if(this.count===0)return null;const r=new nc(t,e,this.count);return r.instanceMatrix.array.set(this.mats),r.instanceColor=new Ha(new Float32Array(this.cols),3),r.castShadow=n,r.receiveShadow=i,r.matrixAutoUpdate=!1,r.computeBoundingSphere(),r}}const Xo=new Tt;function Ra(s,t,e=.1){Xo.setHex(s[Math.floor(t*s.length)%s.length]);const n=1-e+Ft(t*91.7,3.3)*e*2;return Xo.multiplyScalar(n),Xo}function qh(s,t){let e=0;for(const i of s)e+=i.weight;let n=0;for(const i of s)if(n+=i.weight/e,t<=n)return i;return s[s.length-1]}function y2(s,t,e,n,i,r,a,o){const l=to(i*7919+13),c=e.bounds,u=[],f=(B,N,H)=>{for(const O of a){const $=B-O.x,q=N-O.z,et=O.r+H;if($*$+q*q<et*et)return!0}return!1},h=new Ce({vertexColors:!0,roughness:.9,metalness:0,flatShading:!0}),d=new Ce({vertexColors:!0,roughness:.95,metalness:0,flatShading:!0}),m=new Ce({vertexColors:!0,roughness:.92,metalness:0,flatShading:!0});vr(h,.02,u,.02),vr(d,.02,u);const v=new Ce({vertexColors:!0,roughness:.9,metalness:0,flatShading:!0});vr(v,.085,u,.06);const p=new Map,g=new Map,b=(B,N)=>{const H=N?`${B}:far`:B;let O=p.get(H);return O||(O=N?v2(B):nu(B),p.set(H,O),g.set(H,{foliage:new ts,trunk:new ts})),{geo:O,batch:g.get(H)}},x=(B,N,H,O,$,q,et,pt,xt=!1)=>{const{geo:U,batch:X}=b(B,xt),Q=et*37.7,k=$*(.9+Ft(N,O)*.25),G=U.radius>0?.05:.12,nt=(Ft(O,N)-.5)*G,lt=(Ft(N*2,O*3)-.5)*G;U.foliage&&X.foliage.add(N,H,O,Q,$,k,$,Ra(q,et,.12),nt,lt),U.trunk&&X.trunk.add(N,H,O,Q,$,k,$,void 0,nt,lt),pt&&U.radius>0&&r.push({x:N,z:O,radius:U.radius*$,minY:H-.5,maxY:H+U.height*k,label:B==="snag"?"a dead tree":"a tree"})},y=5.4;for(let B=c.minX+4;B<c.maxX-4;B+=y)for(let N=c.minZ+4;N<c.maxZ-4;N+=y){const H=l(),O=l(),$=l(),q=B+(H-.5)*y*.95,et=N+(O-.5)*y*.95,pt=Mn(q+i*11,et-i*5,n.groveScale,3)-n.groveBias;if(pt<0||$>n.treeDensity*Ee(.35+pt*2.6,0,1))continue;const xt=t.locate(q,et,50);let U=!1;const X=!xt||xt.dist>45;if(X&&$>n.treeDensity*.7)continue;if(xt){const lt=t.halfWidthAt(xt);if(xt.dist<lt+3.1)continue;U=xt.dist<lt+22}if(f(q,et,3)||e.slopeAt(q,et)>.95)continue;const k=e.naturalHeight(q,et);if(o!==void 0&&k<o+.5||n.terrain.snowLine!==void 0&&k>n.terrain.snowLine+26)continue;const G=qh(n.trees,l()),nt=.72+l()*.68;x(G.kind,q,k-.12,et,nt,G.tint,l(),U,X)}const C=[Wo(1),Wo(2),Wo(3)],S=[new ts,new ts,new ts],w=4.2;for(let B=c.minX+20;B<c.maxX-20;B+=w)for(let N=c.minZ+20;N<c.maxZ-20;N+=w){const H=l(),O=l(),$=l(),q=B+(H-.5)*w,et=N+(O-.5)*w,pt=t.locate(q,et,50);if(!pt)continue;const xt=t.halfWidthAt(pt);if(pt.dist<xt+1||pt.dist>52||f(q,et,1.5))continue;const U=e.naturalHeight(q,et);if(o!==void 0&&U<o+.3)continue;const X=e.slopeAt(q,et);if($<n.understoryDensity*.22&&X<.8&&n.understory.length){const Q=qh(n.understory,l());x(Q.kind,q,U-.04,et,.7+l()*.7,Q.tint,l(),!1)}else if($>1-n.rockDensity*.16){const Q=Math.floor(l()*3),k=.22+l()*l()*.75;S[Q].add(q,U-k*.12,et,l()*6.28,k*(.8+l()*.6),k*(.7+l()*.5),k,Ra(n.rockTint,l(),.1))}}const T=15;for(let B=c.minX+10;B<c.maxX-10;B+=T)for(let N=c.minZ+10;N<c.maxZ-10;N+=T){const H=l(),O=l();if(l()>n.boulderDensity*.5)continue;const q=B+(H-.5)*T,et=N+(O-.5)*T,pt=t.locate(q,et,30),xt=1.1+l()*l()*2.6;let U=!1;if(pt){const k=t.halfWidthAt(pt);if(pt.dist<k+2.4+xt)continue;U=pt.dist<k+24}if(f(q,et,2+xt))continue;const X=e.naturalHeight(q,et);if(o!==void 0&&X<o)continue;const Q=Math.floor(l()*3);S[Q].add(q,X-xt*.25,et,l()*6.28,xt*(.9+l()*.5),xt*(.75+l()*.5),xt,Ra(n.rockTint,l(),.08)),U&&r.push({x:q,z:et,radius:xt*.82,minY:X-1,maxY:X+xt*.85,label:"a boulder"})}const _=new ts,M=new ts;if(n.grassDensity>0)for(let B=2;B<t.length-1;B+=.9){const N=t.poseAt(B),H=Math.round(8*n.grassDensity+l()*3);for(let O=0;O<H;O++){const $=l()<.5?-1:1,q=N.halfW+.15+l()*l()*11,et=N.x+N.rx*$*q+(l()-.5)*.9,pt=N.z+N.rz*$*q+(l()-.5)*.9,xt=e.sample(et,pt);if(xt.onTrail||o!==void 0&&xt.height<o+.1||f(et,pt,.2))continue;const U=.65+l()*.75;_.add(et,xt.height-.02,pt,l()*6.28,U,U*(.8+l()*.7),U,Ra(n.grassTint,l(),.14))}}if(n.flowerDensity>0&&n.flowerColors.length)for(let B=6;B<t.length-4;B+=7){if(l()>n.flowerDensity*.75)continue;const N=t.poseAt(B+l()*5),H=l()<.5?-1:1,O=N.halfW+.9+l()*8,$=N.x+N.rx*H*O,q=N.z+N.rz*H*O,et=new Tt(n.flowerColors[Math.floor(l()*n.flowerColors.length)]),pt=8+Math.floor(l()*16),xt=.8+l()*1.8;for(let U=0;U<pt;U++){const X=l()*6.28,Q=Math.sqrt(l())*xt,k=$+Math.cos(X)*Q,G=q+Math.sin(X)*Q,nt=e.sample(k,G);if(nt.trailDist<N.halfW+.5&&nt.trailS>=0||o!==void 0&&nt.height<o+.1||f(k,G,.2))continue;const lt=.8+l()*.9;M.add(k,nt.height-.01,G,l()*6.28,lt,lt,lt,et)}}for(const[B,N]of g){const H=p.get(B),O=B.endsWith(":far"),$=H.height>2&&!O;if(H.foliage){const q=N.foliage.build(H.foliage,H.height>2?h:v,$,!0);q&&s.add(q)}if(H.trunk){const q=N.trunk.build(H.trunk,d,!O,!0);q&&s.add(q)}}S.forEach((B,N)=>{const H=B.build(C[N],m,!0,!0);H&&s.add(H)});const A=new Ce({vertexColors:!0,roughness:1,metalness:0});vr(A,.16,u);const z=_.build(b2(),A,!1,!0);z&&s.add(z);const F=new Ce({vertexColors:!0,roughness:.8,metalness:0,flatShading:!0});vr(F,.12,u);const V=M.build(x2(),F,!1,!0);return V&&s.add(V),{windMaterials:u}}const mc={uTime:{value:0}};function vr(s,t,e,n=0){s.onBeforeCompile=i=>{i.uniforms.uTime=mc.uTime,i.vertexShader=i.vertexShader.replace("#include <common>",`#include <common>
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
        #endif`)},e.push(s)}const en=(s,t,e,n=0,i=0,r=0,a=1,o=a,l=a)=>new se().compose(new D(s,t,e),new Pe().setFromEuler(new sn(n,i,r)),new D(a,o,l)),$h=[15226157,4034500,15911244,8115818,11832575,16052714,16748464,3107663];function _2(s,t,e,n,i){const r=to(n*131+7),a=[];for(const h of t.markers)h.kind==="finish"&&a.push({s:h.s-3,n:14},{s:h.s+6,n:8}),h.kind==="checkpoint"&&a.push({s:h.s+2,n:4});for(const h of t.feats)h.lipAt===void 0||h.peak<1.7||a.push({s:h.s0+h.len*.85,n:3+Math.floor(r()*3)});a.push({s:13,n:5});const o=[];for(const h of a)for(let d=0;d<h.n;d++){const m=r()<.5?-1:1,v=h.s+(r()-.5)*9,p=t.poseAt(v),g=p.halfW+5.4+r()*2.6,b=p.x+p.rx*m*g,x=p.z+p.rz*m*g,y=Math.atan2(p.x-b,p.z-x)+(r()-.5)*.5;o.push({x:b,y:e(b,x),z:x,yaw:y,shirt:$h[Math.floor(r()*$h.length)],h:.88+r()*.22}),i.push({x:b,z:x,r:1.3})}if(o.length===0)return;const l=15250572,c=qe([Me(new Ae(.4,.56,.24),16777215,en(0,1.12,0)),Me(new Ae(.11,.5,.11),16777215,en(-.3,1.52,0,0,0,.5)),Me(new Ae(.11,.5,.11),16777215,en(.3,1.52,0,0,0,-.5))]),u=qe([Me(new Ae(.15,.84,.17),2764083,en(-.11,.42,0)),Me(new Ae(.15,.84,.17),2764083,en(.11,.42,0)),Me(new ni(.15,1),l,en(0,1.58,0)),Me(new Ae(.1,.1,.1),l,en(-.43,1.76,0)),Me(new Ae(.1,.1,.1),l,en(.43,1.76,0))]),f=(h,d)=>{const m=new Ce({vertexColors:!0,roughness:.85,flatShading:!0});m.onBeforeCompile=b=>{b.uniforms.uTime=mc.uTime,b.vertexShader=b.vertexShader.replace("#include <common>",`#include <common>
uniform float uTime;`).replace("#include <begin_vertex>",`#include <begin_vertex>
          #ifdef USE_INSTANCING
            vec3 sBase = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
            float sPh = sBase.x * 1.7 + sBase.z * 2.3;
            transformed.y += abs(sin(uTime * (4.0 + fract(sPh) * 2.0) + sPh)) * 0.14;
          #endif`)};const v=new nc(h,m,o.length),p=new Ve,g=new Tt;return o.forEach((b,x)=>{p.position.set(b.x,b.y,b.z),p.rotation.set(0,b.yaw,0),p.scale.set(b.h,b.h,b.h),p.updateMatrix(),v.setMatrixAt(x,p.matrix),v.setColorAt(x,d?g.setHex(b.shirt):g.setRGB(1,1,1))}),v.castShadow=!0,v.receiveShadow=!0,v.matrixAutoUpdate=!1,v};s.add(f(c,!0),f(u,!1))}function M2(s,t,e,n,i){const r=to(i*977+3),a=[],o=[],l=[],c=[],u=new Tt(e.palette.trailRock),f=new Tt;for(const d of t.feats){if(d.kind==="rocks"){const m=Math.round(d.len*2.2);for(let v=0;v<m;v++){const p=d.s0+.8+r()*(d.len-1.6),g=t.poseAt(p),b=(r()*2-1)*(g.halfW+.5),x=t.poseAt(p,b),y=.14+r()*r()*.34,C=n(x.x,x.z);f.copy(u).multiplyScalar(.75+r()*.5);const S=r()<.5?new ja(1,1):new ni(1,1);a.push(Me(S,f,en(x.x,C-y*.3,x.z,r()*.5,r()*6.3,r()*.5,y*(1+r()*.8),y*.42,y)))}}else if(d.kind==="roots"){const v=t.poseAt(d.s0+d.len/2).halfW+.6;for(let p=-1;p<d.len*.42+1;p++){let g=null;for(let b=-v;b<=v+.01;b+=.3){const x=(Math.PI/2+2*Math.PI*p-b*.55-Math.sin(b*.9)*.8)/2.4;if(x<.3||x>d.len-.3){g=null;continue}const y=t.poseAt(d.s0+x,b),C=new D(y.x,n(y.x,y.z)-.035,y.z);if(g){const S=new D().subVectors(C,g),w=S.length(),T=new se().compose(g.clone().addScaledVector(S,.5),new Pe().setFromUnitVectors(new D(0,1,0),S.normalize()),new D(1,1,1));o.push(Me(new nn(.05,.062,w*1.06,10,1),Ft(p,b)>.5?5913892:6965804,T))}g=C}}}else if(d.kind==="mud"){const m=Math.round(d.len/3.2);for(let v=0;v<m;v++){const p=d.s0+2.5+(v+r()*.6)/m*(d.len-5),g=t.poseAt(p),b=t.poseAt(p,(r()*2-1)*g.halfW*.5),x=.7+r()*.9,y=new ac(x,16);y.rotateX(-Math.PI/2),l.push(Me(y,3812386,en(b.x,n(b.x,b.z)+.035,b.z,0,r()*6.3,0,1,1,.55+r()*.4)))}}if(d.kind==="ledge"||d.kind==="double"){const m=d.s0-16;if(m<20)continue;const v=t.poseAt(m);for(const p of[-1,1]){const g=t.poseAt(m,p*(v.halfW+1.3)),b=n(g.x,g.z);c.push(Me(new nn(.035,.045,1.5,10,1),4863268,en(g.x,b+.7,g.z)));const x=g.yaw+Math.PI;c.push(Me(new Ae(.62,.62,.04),15909404,en(g.x,b+1.6,g.z,0,x,Math.PI/4)));const y=Math.sin(x)*.03,C=Math.cos(x)*.03;c.push(Me(new Ae(.09,.3,.02),1316378,en(g.x+y,b+1.66,g.z+C,0,x,0))),c.push(Me(new Ae(.09,.09,.02),1316378,en(g.x+y,b+1.42,g.z+C,0,x,0)))}}}const h=(d,m,v)=>{if(!d.length)return;const p=new Kt(qe(d),m);p.castShadow=v,p.receiveShadow=!0,p.matrixAutoUpdate=!1,s.add(p)};h(a,new Ce({vertexColors:!0,roughness:.92,flatShading:!0}),!0),h(o,new Ce({vertexColors:!0,roughness:.9,flatShading:!0}),!1),h(l,new Ce({vertexColors:!0,roughness:.08,metalness:.35}),!1),h(c,new Ce({vertexColors:!0,roughness:.7,flatShading:!0}),!0)}class S2{constructor(t){R(this,"points");R(this,"uniforms",{uTime:{value:0},uCam:{value:new D},uDrift:{value:new D},uSize:{value:.07},uColor:{value:new Tt},uOpacity:{value:.7},uScale:{value:600}});const e=t.count,n=new Float32Array(e*3);for(let a=0;a<e;a++)n[a*3]=Oe(a*3.1+.3),n[a*3+1]=Oe(a*7.3+1.7),n[a*3+2]=Oe(a*5.7+4.1);const i=new be;i.setAttribute("position",new Ue(n,3)),this.uniforms.uDrift.value.set(...t.drift),this.uniforms.uSize.value=t.size,this.uniforms.uColor.value.setHex(t.color),this.uniforms.uOpacity.value=t.opacity;const r=new Ze({uniforms:this.uniforms,transparent:!0,depthWrite:!1,vertexShader:`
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
      `});this.points=new kd(i,r),this.points.frustumCulled=!1,this.points.renderOrder=4}update(t,e){this.uniforms.uTime.value=t,this.uniforms.uCam.value.copy(e)}}class w2{constructor(t,e,n){R(this,"group",new ve);R(this,"birds",[]);const i=new be;i.setAttribute("position",new ee([0,0,.14,0,0,-.14,.75,0,-.02],3)),i.computeVertexNormals();const r=new Vn({color:n,side:wn});for(let a=0;a<e;a++){const o=t.pts[Math.floor(Oe(a*9.7+2)*(t.pts.length-1))],l=new ve,c=new Kt(i,r),u=new Kt(i,r);u.scale.x=-1,l.add(c,u),l.scale.setScalar(1.3+Oe(a*3.3)*.9),this.group.add(l),this.birds.push({root:l,l:c,r:u,radius:22+Oe(a*5.1)*40,speed:(.16+Oe(a*2.7)*.14)*(a%2?1:-1),phase:Oe(a*8.3)*6.28,cx:o.x+(Oe(a*4.4)-.5)*60,cz:o.z+(Oe(a*6.6)-.5)*60,y:o.y+24+Oe(a*1.9)*30})}}update(t){for(const e of this.birds){const n=e.phase+t*e.speed;e.root.position.set(e.cx+Math.cos(n)*e.radius,e.y+Math.sin(t*.4+e.phase)*2.5,e.cz+Math.sin(n)*e.radius),e.root.rotation.y=-n+(e.speed>0?Math.PI:0)+Math.PI/2;const i=Math.sin(t*7+e.phase)*.55;e.l.rotation.z=i,e.r.rotation.z=-i}}}function T2(s,t,e,n,i){var g;const r=[],a=[],o=[],l=new Tt(e.accent),c=new Tt(16052714),u=3.6,f=((g=t.markers.find(b=>b.kind==="finish"))==null?void 0:g.s)??t.length;let h=[];const d=()=>{if(h.length>=3)for(let b=0;b<h.length;b++){const x=h[b];if(r.push(Me(new nn(.028,.034,1.25,10),2829875,en(x.x,x.y+.55,x.z))),b===0)continue;const y=h[b-1];for(const[C,S]of[[1.05,.085],[.62,.06]]){const w=(b+(C>1?0:1))%2===0?l:c,T=(x.x+y.x)/2,_=(x.z+y.z)/2,M=(x.y+y.y)/2+C-.07,A=(z,F,V,B,N,H)=>{a.push(z,F+S,V,z,F-S,V,B,N+S,H,B,N+S,H,z,F-S,V,B,N-S,H);for(let O=0;O<6;O++)o.push(w.r,w.g,w.b)};A(y.x,y.y+C,y.z,T,M,_),A(T,M,_,x.x,x.y+C,x.z)}}h=[]};for(let b=20;b<f-14;b+=u){const x=t.poseAt(b),y=t.pts[x.i].curv,C=t.markers.some(_=>(_.kind==="bridge"||_.kind==="kicker")&&Math.abs(_.s-b)<_.data.len/2+3);if(Math.abs(y)<.028||C){d();continue}const S=Math.sign(y)*(x.halfW+1.9),w=x.x+x.rx*S,T=x.z+x.rz*S;h.push({x:w,y:n(w,T),z:T})}if(d(),r.length===0)return;const m=new Kt(qe(r),new Ce({vertexColors:!0,roughness:.8,flatShading:!0}));m.castShadow=!0,s.add(m);const v=new be;v.setAttribute("position",new ee(a,3)),v.setAttribute("color",new ee(o,3)),v.computeVertexNormals();const p=new Ce({vertexColors:!0,roughness:.7,side:wn,flatShading:!0,emissive:i?e.accent:0,emissiveIntensity:i?.5:0});s.add(new Kt(v,p))}function A2(s,t,e,n){const i=[],r=[],a=[],o=[],l=new Tt(e),c=11;let u=0;for(let v=8;v<t.length-6;v+=c){const p=t.poseAt(v),g=u++%2===0?1:-1,b=g*(p.halfW+1.25),x=p.x+p.rx*b,y=p.z+p.rz*b,C=n(x,y),S=2.3;i.push(Me(new nn(.035,.05,S,10),2762274,en(x,C+S/2,y)));const w=x-p.rx*g*.28,T=y-p.rz*g*.28;i.push(Me(new Ae(.04,.04,.62),2762274,en(w,C+S-.04,T,0,p.yaw+Math.PI/2,0)));const _=x-p.rx*g*.55,M=y-p.rz*g*.55;r.push(Me(new Ae(.2,.26,.2),16777215,en(_,C+S-.22,M,0,p.yaw,0)));const A=5.2,z=[0,.45,1],F=22,V=(N,H)=>{const O=A*z[N],$=_+Math.cos(H)*O,q=M+Math.sin(H)*O,et=N===0?.62:N===1?.3:0;return[$,n($,q)+.09,q,et]},B=N=>{a.push(N[0],N[1],N[2]),o.push(l.r*N[3],l.g*N[3],l.b*N[3])};for(let N=0;N<F;N++){const H=N/F*Math.PI*2,O=(N+1)/F*Math.PI*2,$=V(0,0),q=V(1,H),et=V(1,O),pt=V(2,H),xt=V(2,O);B($),B(et),B(q),B(q),B(et),B(xt),B(q),B(xt),B(pt)}}if(i.length===0)return;const f=new Kt(qe(i),new Ce({vertexColors:!0,roughness:.9,flatShading:!0}));s.add(f);const h=new Kt(qe(r),new Vn({color:new Tt(e).multiplyScalar(3.2),fog:!1}));s.add(h);const d=new be;d.setAttribute("position",new ee(a,3)),d.setAttribute("color",new ee(o,3));const m=new Kt(d,new Vn({vertexColors:!0,transparent:!0,blending:Na,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4,side:wn}));m.renderOrder=3,s.add(m)}const E2=new D(0,1,0),C2=new D(0,0,1),Yh=new D(1,1,1),Bs=(s,t,e,n=0,i=0,r=0,a=1,o=a,l=a)=>new se().compose(new D(s,t,e),new Pe().setFromEuler(new sn(n,i,r)),new D(a,o,l));class R2{constructor(){R(this,"lit",[]);R(this,"glow",[]);R(this,"tris",0);R(this,"base",new se)}at(t,e,n,i=0){return this.base=Bs(t,e,n,0,i,0),this}add(t,e,n,i=!1){const r=Me(t,e,new se().multiplyMatrices(this.base,n));t.dispose(),this.tris+=r.attributes.position.count/3,(i?this.glow:this.lit).push(r)}box(t,e,n,i,r=0,a=0,o=0,l=0,c=0,u=0,f=!1){this.add(new Ae(t,e,n),i,Bs(r,a+e/2,o,c,l,u),f)}cyl(t,e,n,i,r,a=0,o=0,l=0,c=0,u=!1){const f=i>=5?Math.max(i,12):i;this.add(new nn(t,e,n,f),r,Bs(a,o+n/2,l,0,c,0),u)}tube(t,e,n,i,r,a,o,l,c=10,u=o){const f=new D(i-t,r-e,a-n),h=f.length(),d=new Pe().setFromUnitVectors(E2,f.normalize()),m=new se().compose(new D((t+i)/2,(e+r)/2,(n+a)/2),d,Yh),v=c>=5?Math.max(c,10):c;this.add(new nn(u,o,h,v),l,m)}beam(t,e,n,i,r,a,o,l,c){const u=new D(i-t,r-e,a-n),f=u.length(),h=new Pe().setFromUnitVectors(C2,u.normalize()),d=new se().compose(new D((t+i)/2,(e+r)/2,(n+a)/2),h,Yh);this.add(new Ae(o,l,f),c,d)}gable(t,e,n,i,r=0,a=0,o=0,l=0){const c=new zd([new Rt(-t/2,0),new Rt(t/2,0),new Rt(0,e)]),u=new lc(c,{depth:n,bevelEnabled:!1});u.translate(0,0,-n/2),this.add(u,i,Bs(r,a,o,0,l,0))}rock(t,e,n,i,r,a=1,o=1,l=1,c=0){this.add(new ja(t,1),e,Bs(n,i,r,c,c*1.7,c*.6,a,o,l))}ball(t,e,n,i,r,a=2,o=1,l=!1){this.add(new ni(t,a),e,Bs(n,i,r,0,0,0,1,o,1),l)}}class P2{constructor(t,e){R(this,"used",[]);R(this,"at",[]);R(this,"jumps");this.ctx=t,this.rng=e,this.jumps=t.trail.feats.filter(n=>n.kind==="table"||n.kind==="double"||n.kind==="ledge").map(n=>n.s0+n.len*.5)}clear(t,e,n){const i=this.ctx.trail,r=i.locate(t,e,n+14);return!r||r.dist>=i.halfWidthAt(r)+n}nearEnds(t,e,n){const i=this.ctx.trail,r=i.markers.find(l=>l.kind==="finish"),a=i.poseAt(0),o=i.poseAt(r?r.s:i.length);return Math.hypot(t-a.x,e-a.z)<26+n||Math.hypot(t-o.x,e-o.z)<30+n}free(t,e,n){for(const i of this.used)if(Math.hypot(i.x-t,i.z-e)<i.r+n)return!1;return!0}range(t,e,n){let i=this.ctx.heightAt(t,e),r=i;for(let a=0;a<8;a++){const o=a/8*Math.PI*2,l=this.ctx.heightAt(t+Math.cos(o)*n,e+Math.sin(o)*n);i=Math.min(i,l),r=Math.max(r,l)}return{lo:i,hi:r}}claim(t,e,n){this.used.push({x:t,z:e,r:n}),this.ctx.keepOut.push({x:t,z:e,r:n+1})}spot(t,e,n,i,r,a){const{trail:o,waterY:l}=this.ctx,c=Math.max(28,t),u=Math.min(o.length-34,e),f=[];for(let h=c;h<=u;h+=3){const d=o.pts[o.poseAt(h).i].curv;let m=this.rng()<.5?1:-1,v=this.rng()*.35;if(n==="corner")m=d>0?1:-1,v+=Math.min(Math.abs(d)*22,1.4);else if(n==="straight")v+=1-Math.min(Math.abs(d)*40,1);else if(n==="jump")for(const p of this.jumps)Math.abs(p-h)<14&&(v+=1.2);f.push({s:h,side:m,score:v})}f.sort((h,d)=>d.score-h.score);for(const h of f.slice(0,60))for(const d of[0,5,11])for(const m of[h.side,-h.side]){const v=o.poseAt(h.s),p=m*(v.halfW+r+i+.4+d),g=o.poseAt(h.s,p);if(!this.clear(g.x,g.z,r+i)||!this.free(g.x,g.z,i+2)||this.nearEnds(g.x,g.z,i))continue;const{lo:b,hi:x}=this.range(g.x,g.z,i);if(!(x-b>a)&&!(l!==void 0&&b<l+.3))return{x:g.x,y:b,z:g.z,yaw:Math.atan2(-m*v.rx,-m*v.rz),s:h.s,side:m,lo:b,hi:x}}return null}}function Ai(s,t,e,n,i){const r=s.trail.length,a=i.length,o=i.map((u,f)=>f);for(let u=a-1;u>0;u--){const f=Math.floor(n()*(u+1));[o[u],o[f]]=[o[f],o[u]]}const l=30,c=Math.max(10,r-70);i.forEach((u,f)=>{const h=o[f],d=Math.max(9,u.off??9),m=u.maxRange??.9+u.r*.28,v=e.spot(l+c*h/a,l+c*(h+1)/a,u.pref??"corner",u.r,d,m)??e.spot(l,l+c,u.pref??"corner",u.r,d,m*1.3);if(v){if(e.claim(v.x,v.z,u.r),e.at.push(Math.round(v.s)),u.plinth){t.at(v.x,v.hi+.04,v.z,v.yaw);const p=v.hi-v.lo+.7;t.box(u.plinth*2+.7,p,u.plinth*2+.7,u.plinthColor??9078656,0,-p,0)}else t.at(v.x,v.lo-.12,v.z,v.yaw);u.build(t,n,v)}})}function L2(s,t,e,n){s.at(0,0,0,0);for(let i=0;i<t.length;i++){const r=t[i],a=i>0?t[i-1]:null,o=(n()-.5)*.12;if(e==="rail")s.box(.15,1.2,.15,8018492,r.x,r.y-.15,r.z,n()*3,o,o),a&&(s.beam(a.x,a.y+.42,a.z,r.x,r.y+.5,r.z,.07,.12,9728331),s.beam(a.x,a.y+.9,a.z,r.x,r.y+.82,r.z,.07,.12,9070659));else if(e==="corral"){if(s.box(.17,1.5,.17,9207922,r.x,r.y-.2,r.z,n()*3,o*1.6,o*1.6),a)for(const l of[.4,.78,1.14])n()<.16||s.beam(a.x,a.y+l+(n()-.5)*.1,a.z,r.x,r.y+l+(n()-.5)*.1,r.z,.05,.13,n()<.5?10721162:9865594)}else if(e==="snow"){if(s.box(.12,1.6,.12,7227954,r.x,r.y-.15,r.z),s.box(.2,.1,.2,16054527,r.x,r.y+1.45,r.z),a)for(const l of[.5,.82,1.14])s.beam(a.x,a.y+l,a.z,r.x,r.y+l,r.z,.04,.2,11888698)}else if(a){const l=e==="seawall",c=(l?.6:.85)+n()*.14,u=l?n()<.5?10132632:9145995:n()<.5?9407104:8288882;s.beam(a.x,a.y+c/2-.15,a.z,r.x,r.y+c/2-.15,r.z,l?.75:.62,c+.3,u);const f=(a.x+r.x)/2,h=(a.z+r.z)/2,d=(a.y+r.y)/2,m=Math.atan2(r.x-a.x,r.z-a.z);for(const v of[-.3,.02,.33]){const p=Math.hypot(r.x-a.x,r.z-a.z);s.box(.44,.2+n()*.1,p*.3,l?11645870:10788498,f+Math.sin(m)*v*p,d+c-.03,h+Math.cos(m)*v*p,m+(n()-.5)*.3,0,(n()-.5)*.2)}}}}function Fr(s,t,e,n,i,r,a=.7){const{trail:o,waterY:l}=s,c=i==="rail"||i==="corral"||i==="snow"?2.6:2.2,u=o.markers.filter(h=>h.kind==="bridge"||h.kind==="checkpoint"||h.kind==="gate").map(h=>h.s);let f=0;for(const h of[1,-1]){let d=[];const m=()=>{if(d.length>=5&&f<r&&n()<a){L2(t,d,i,n),f+=d.length*c;for(let v=0;v<d.length;v+=2)s.keepOut.push({x:d[v].x,z:d[v].z,r:1.8})}d=[]};for(let v=32+(h>0?0:9);v<o.length-36;v+=c){const p=o.poseAt(v),g=o.poseAt(v,h*(p.halfW+3.8)),b=s.heightAt(g.x,g.z);if(!(Math.abs(o.pts[p.i].curv)<.02&&Math.abs(b-p.y)<1.2&&(l===void 0||b>l+.25)&&!u.some(y=>Math.abs(y-v)<7)&&e.clear(g.x,g.z,3.1)&&e.free(g.x,g.z,.6))){m();continue}d.push({x:g.x,y:b,z:g.z}),d.length>=12&&(m(),v+=c*(3+Math.floor(n()*5)))}m()}return f}const Za=2831936,k2=16761962,ai=15922940;function vs(s,t){const{w:e,d:n,h:i}=t,r=e*.44,a=t.glow?k2:Za;s.box(e,i,n,t.wall),s.box(e+.14,.22,n+.14,t.trim),s.box(e+.1,.14,n+.1,t.trim,0,i-.14,0),s.gable(e+.9,r,n+1.1,t.roof,0,i,0),t.snow&&s.gable(e+1.2,r+.06,n+.8,ai,0,i+.2,0),s.box(.95,1.9,.1,t.trim,e*.18,.1,n/2+.01),s.box(1,.85,.1,a,-e*.24,i*.42,n/2+.01,0,0,0,!!t.glow),s.box(.6,.6,.1,a,0,i+r*.3,n/2+.52,0,0,0,!!t.glow);for(const o of[-1,1])s.box(.1,.85,1.1,a,o*(e/2+.01),i*.42,n*.12,0,0,0,!!t.glow),s.box(.14,.1,1.3,t.trim,o*(e/2+.02),i*.42-.1,n*.12);if(t.chimney!==void 0){const o=i+r*.75+.9;if(s.box(1,o,1,t.chimney,-(e/2+.35),0,-n*.18),s.box(1.25,.9,1.3,t.chimney,-(e/2+.35),0,-n*.18),s.box(1.2,.18,1.2,5591629,-(e/2+.35),o,-n*.18),t.snow&&s.box(1.1,.14,1.1,ai,-(e/2+.35),o+.18,-n*.18),t.smoke)for(let l=0;l<5;l++)s.ball(.32+l*.16,l<2?14277857:15659251,-(e/2+.35)+l*l*.16,o+.8+l*1.05,-n*.18+l*.12,0,.8)}if(t.porch){s.box(e,.22,1.7,t.trim,0,0,n/2+.85);for(const o of[-1,1])s.box(.14,i-.3,.14,t.trim,o*(e/2-.12),.2,n/2+1.55);s.box(e+.5,.1,2,t.roof,0,i-.5,n/2+.95,0,.2),t.snow&&s.box(e+.6,.12,1.7,ai,0,i-.4,n/2+.95,0,.2)}}function Vi(s,t,e=0,n=0,i=3,r=7,a=!1){for(let o=0;o<i;o++)for(let l=0;l<r-o%2;l++){const c=e+(l-(r-1)/2+o%2*.5)*.36,u=.2+o*.31;s.tube(c,u,n-.55+(t()-.5)*.08,c,u,n+.55+(t()-.5)*.08,.17,t()<.5?10253384:8215096,6),s.box(.2,.2,.02,14268810,c,u-.1,n+.56)}for(const o of[-1,1])s.box(.1,i*.31+.5,.1,6178352,e+o*(r*.18+.12),0,n);a&&s.box(r*.36+.1,.14,1.2,ai,e,i*.31+.05,n)}function qs(s,t,e,n,i,r,a){const o=Math.max(3,Math.round(i/.38));for(let l=0;l<o;l++){const c=l/o,u=(.62-c*.42)*(i/1.6+.4);s.rock(u,l%2?r:a,e+(t()-.5)*.12,c*i+u*.35,n+(t()-.5)*.12,1.15,.55,1.05,t()*3)}}function Dr(s,t,e=0,n=0){s.box(.15,2.9,.15,7230008,e,-.2,n);const i=[15194548,14248762,15194548];for(let r=0;r<3;r++){const a=t()*Math.PI*2;s.box(1,.22,.06,i[r],e+Math.cos(a)*.42,2.2-r*.32,n-Math.sin(a)*.42,a)}qs(s,t,e,n,.5,9276036,8025969)}function iu(s,t,e,n,i,r,a){const{trail:o,waterY:l}=s;for(let c=0;c<30;c++){const u=60+n()*Math.max(10,o.length-150),f=o.poseAt(u);if(Math.abs(o.pts[f.i].curv)>.03)continue;const h=[-74,-44,-(f.halfW+13),f.halfW+13,44,74],d=[];let m=!1;for(const x of h){const y=o.poseAt(u,x),C=s.heightAt(y.x,y.z);if(!e.clear(y.x,y.z,9)||!e.free(y.x,y.z,3)||e.nearEnds(y.x,y.z,2)||l!==void 0&&C<l+.3){Math.abs(x)<40&&(m=!0);continue}d.push({x:y.x,y:C,z:y.z})}if(m||d.length<4)continue;const v=9.5;for(let x=1;x<d.length&&!m;x++)for(let y=0;y<=1;y+=.08){const C=d[x-1].x+(d[x].x-d[x-1].x)*y,S=d[x-1].z+(d[x].z-d[x-1].z)*y,w=d[x-1].y+(d[x].y-d[x-1].y)*y+v,T=o.locate(C,S,12);T&&T.dist<o.halfWidthAt(T)+2&&w-o.pts[T.i].y<6&&(m=!0),w-s.heightAt(C,S)<4.5&&(m=!0)}if(m)continue;const p=Math.atan2(f.rx,f.rz);for(const x of d){e.claim(x.x,x.z,2.2),t.at(x.x,x.y-.3,x.z,p),t.box(1.5,.7,1.5,9277330),t.cyl(.2,.34,v+.2,6,i,0,.3,0),t.box(3.4,.22,.3,i,0,v+.4,0);for(const y of[-1,1])t.box(.14,.5,1.5,3356218,y*1.55,v+.1,0),t.beam(y*1.55,v+.4,0,0,v-1.2,0,.1,.1,i);a&&t.box(3.4,.12,.34,ai,0,v+.62,0)}t.at(0,0,0,0);const g=Math.cos(p)*1.55,b=-Math.sin(p)*1.55;for(let x=1;x<d.length;x++){const y=d[x-1],C=d[x];for(const S of[-1,1]){t.beam(y.x+g*S,y.y+v+.05,y.z+b*S,C.x+g*S,C.y+v+.05,C.z+b*S,.06,.06,2763824);const w=Math.max(1,Math.round(Math.hypot(C.x-y.x,C.z-y.z)/15));for(let T=0;T<w;T++){const _=(T+(S>0?.3:.7))/w,M=y.x+(C.x-y.x)*_+g*S,A=y.z+(C.z-y.z)*_+b*S,z=y.y+(C.y-y.y)*_+v;t.at(M,z,A,p),t.box(.06,2,.06,2763824,0,-2,0),t.box(1.5,.08,.5,r,0,-2.5,.12),t.box(1.5,.6,.08,r,0,-2.45,-.14),t.box(1.6,.05,.05,2763824,0,-2.05,.38);for(const F of[-1,1])t.box(.05,.5,.05,2763824,F*.78,-2.5,.12);t.at(0,0,0,0)}}}return!0}return!1}function D2(s,t,e,n){const i=(r,a)=>{for(let o=0;o<5;o++){const l=a()*Math.PI*2,c=o===0?0:1.6+a()*2.2,u=Math.cos(o*1.9)*c,f=Math.sin(o*1.9)*c;r.tube(u-Math.sin(l)*.7,.82,f-Math.cos(l)*.7,u+Math.sin(l)*.7,.82,f+Math.cos(l)*.7,.8,o%2?14861414:13939540,10),r.tube(u-Math.sin(l)*.72,.82,f-Math.cos(l)*.72,u+Math.sin(l)*.72,.82,f+Math.cos(l)*.72,.42,12162623,8)}};Ai(s,t,e,n,[{r:5.5,plinth:3.6,plinthColor:9407362,build:(r,a)=>{vs(r,{w:5.4,d:4.6,h:2.7,wall:10185539,roof:6113852,trim:5913896,chimney:9407362,porch:!0,smoke:!0}),Vi(r,a,3.6,-1.2,3,5),r.box(1.1,.16,.22,14176330,-5.4*.24,2.7*.42-.2,2.42)}},{r:4,pref:"straight",build:i},{r:3.6,pref:"jump",build:i},{r:1.6,pref:"corner",build:(r,a)=>Dr(r,a)},{r:1.6,pref:"any",build:(r,a)=>Dr(r,a)},{r:3,pref:"any",build:r=>{r.box(2.6,.5,.8,8018492,0,.35,0),r.box(2.3,.08,.55,6266816,0,.8,0);for(const a of[-1,1])r.box(.16,.5,.9,6178352,a*1.1,0,0);r.box(.12,1.5,.12,6178352,-1.6,0,0),r.beam(-1.6,1.4,0,-1,.95,0,.07,.07,7304313)}}]),Fr(s,t,e,n,"rail",260)}function I2(s,t,e,n){const l=(h,d)=>{const m=8+d()*3,v=6.5+d()*2;for(const p of[-1,1]){for(let g=0;g<4;g++){const b=3-g*.3;h.box(b,v/4+.05,b*.9,[11883822,13596482,10241064,11883822][g],p*(m/2+.5-g*.12),g*v/4-.3,(d()-.5)*.3,(d()-.5)*.5),g===1&&h.box(b+.1,.25,b*.9+.1,14721130,p*(m/2+.4),g*v/4+.6,0,(d()-.5)*.3)}h.box(2.6,1.2,2.3,10241064,p*(m/2-1.5),v-1.35,0,0,0,p*.55)}h.box(m+4.4,1.5,2.6,13596482,0,v-.4,0,.06,0,.03),h.box(m+4.5,.26,2.7,14721130,0,v+.5,0,.06,0,.03),h.box(m+2.2,1,2.2,11883822,.4,v+1.05,0,-.08,0,.03),h.box(m*.5,.7,1.7,10241064,-.8,v+2,.1,.2),h.rock(1.3,11883822,m/2+3,.5,1.2,1.2,.8,1,1.3),h.rock(.9,13596482,-m/2-2.6,.3,-1.4,1.1,.8,1,2.1)},c=(h,d)=>{const m=3+Math.floor(d()*2);for(let v=0;v<m;v++){const p=(v-(m-1)/2)*2.5+(d()-.5),g=(d()-.5)*3,b=4.5+d()*4.5,x=.8+d()*.35;h.cyl(x*.72,x*1.25,b*.45,6,11883822,p,-.3,g,d()*3),h.cyl(x*.6,x*.72,.3,6,14721130,p,b*.45-.3,g,d()*3),h.cyl(x*.45,x*.62,b*.4,6,13596482,p,b*.45,g,d()*3),h.cyl(x*.95,x*.78,.55,6,10241064,p,b*.85,g,d()*3),h.cyl(x*.4,x*.7,.4,5,11883822,p,b*.85+.55,g,d()*3)}},u=h=>{for(const v of[-1,1])for(const p of[-1,1])h.beam(v*1.4,-.3,p*1.4,v*.28,9,p*.28,.11,.11,9278617);for(const v of[.25,.5,.75]){const p=9*v,g=1.4-(1.4-.28)*v;h.beam(-g,p,-g,g,p,-g,.07,.07,9278617),h.beam(-g,p,g,g,p,g,.07,.07,9278617),h.beam(-g,p,-g,-g,p,g,.07,.07,9278617),h.beam(g,p,-g,g,p,g,.07,.07,9278617);const b=1.4-(1.4-.28)*(v-.25);h.beam(-b,p-2.25,b,g,p,g,.05,.05,9278617),h.beam(b,p-2.25,-b,-g,p,-g,.05,.05,9278617)}h.box(1,.1,1,8018492,0,8.4,0),h.box(.3,.3,1.1,6054246,0,9,.2);for(let v=0;v<12;v++){const p=v/12*Math.PI*2;h.box(.42,1.45,.04,v%2?12173508:10726320,Math.cos(p)*1.05,9.15+Math.sin(p)*1.05-.725,.8,0,0,p-Math.PI/2)}h.cyl(.2,.2,.2,6,6054246,0,9.05,.85),h.beam(0,9.15,0,0,9.15,-2.2,.06,.06,9278617),h.box(.05,1.1,1.3,11883822,0,8.6,-2.6),h.cyl(1.7,1.7,1.2,10,10134182,3.6,-.2,.4),h.cyl(1.55,1.55,.05,10,4161430,3.6,.98,.4),h.beam(0,.6,0,3.6,1.2,.4,.07,.07,6054246)};Ai(s,t,e,n,[{r:8,off:10,pref:"corner",maxRange:3.4,build:l},{r:7.5,off:12,pref:"straight",maxRange:3.4,build:l},{r:5,pref:"corner",maxRange:2.6,build:c},{r:5,pref:"jump",maxRange:2.6,build:c},{r:5,pref:"any",maxRange:2.6,build:c},{r:4.5,pref:"corner",plinth:2.2,plinthColor:11040591,build:h=>u(h)},{r:5.6,pref:"straight",maxRange:1.6,build:(h,d)=>{for(let b=0;b<9;b++){const x=b/9*Math.PI*2,y=(b+1)/9*Math.PI*2,C=Math.cos(x)*4.6,S=Math.sin(x)*4.6;if(h.box(.18,1.7,.18,9207922,C,-.3,S,x,(d()-.5)*.1,(d()-.5)*.1),b!==2)for(const w of[.35,.75,1.15])d()<.12||h.beam(C,w,S,Math.cos(y)*4.6,w+(d()-.5)*.12,Math.sin(y)*4.6,.05,.13,d()<.5?10721162:9865594)}const p=Math.cos(2/9*Math.PI*2)*4.6,g=Math.sin(2/9*Math.PI*2)*4.6;h.box(.2,2.3,.2,9207922,p,-.3,g),h.box(.34,.26,.3,15525331,p,1.9,g+.2),h.box(.2,.2,.36,14735556,p,1.76,g+.42);for(const b of[-1,1])h.tube(p+b*.15,2.1,g+.2,p+b*.6,2.4,g+.25,.06,14274744,5,.01);h.box(1.6,.5,.7,8022616,-1.5,0,-1.2,.5)}}]),Fr(s,t,e,n,"corral",180,.55)}function U2(s,t,e,n){const a=(c,u)=>{c.tube(-6.5,1,0,6.5,1.05,.6,1.2,5980977,9,.8),c.tube(6.5,1.05,.6,6.56,1.05,.6,.78,13215863,9),c.tube(-7,1,-.02,-6.5,1,0,2.3,4008992,8,1.3);for(let h=0;h<7;h++){const d=h/7*Math.PI*2;c.tube(-6.8,1,0,-7.4,1+Math.sin(d)*2.7,Math.cos(d)*2.7,.24,4863526,5,.05)}for(let h=0;h<7;h++){const d=-5.3+h*1.7+u()*.6,m=1.2-(d+6.5)/(2*6.5)*.4;c.ball(.75+u()*.4,h%2?6261306:5208628,d,1+m*.72,.03*(d+6.5)+(u()-.5)*.7,0,.4)}c.tube(1.5,1.6,.2,2.4,3.6,-.6,.26,5980977,5,.1),c.tube(-2.2,1.6,0,-2.9,3.1,.9,.22,5980977,5,.08),c.tube(4.2,1.5,.5,4.6,2.6,1.4,.18,5980977,5,.06)},o=(c,u)=>{for(let h=0;h<10;h++){const d=h/10*Math.PI*2;h!==2&&c.box(1.05,1.5+u()*1.9,.3,h%2?5980977:5192234,Math.cos(d)*1.5,-.3,Math.sin(d)*1.5,-d-Math.PI/2,0,(u()-.5)*.08)}c.cyl(1.4,1.5,.3,10,2760728);for(let h=0;h<4;h++){const d=h*1.7+.4;c.tube(Math.cos(d)*1.3,.5,Math.sin(d)*1.3,Math.cos(d)*3,-.1,Math.sin(d)*3,.4,5980977,5,.12),c.ball(.5,6261306,Math.cos(d)*1.7,.55,Math.sin(d)*1.7,0,.4)}for(let h=0;h<5;h++){const d=1.9+u()*1.3,m=1.2+u()*1.6;c.cyl(.05,.06,.3,5,15261903,d,0,m),c.cyl(.04,.2,.14,6,13123631,d,.3,m)}};Ai(s,t,e,n,[{r:5.5,plinth:3.5,plinthColor:7302502,build:(c,u)=>{vs(c,{w:5.2,d:4.4,h:2.6,wall:5916210,roof:4020794,trim:3352348,chimney:7828846,porch:!0}),Vi(c,u,3.5,-1,4,5),c.box(.1,4.2,.1,9080724,2.3,2.6,-1.6)}},{r:7.5,pref:"corner",maxRange:2.4,build:a},{r:7.5,pref:"jump",maxRange:2.4,build:a},{r:3.4,pref:"corner",maxRange:1.6,build:o},{r:3.4,pref:"any",maxRange:1.6,build:o},{r:3,pref:"straight",build:(c,u)=>{Vi(c,u,-1.4,0,4,7),Vi(c,u,1.5,.3,3,6),c.cyl(.42,.46,.6,8,8215096,.2,0,2),c.beam(.2,.6,2,.75,1.3,2.1,.05,.05,10253384),c.box(.06,.22,.3,9080724,.2,.55,2)}},{r:8.5,pref:"straight",maxRange:1.5,build:c=>{const f=d=>1.15-.55*(1-d/5.5*(d/5.5));for(const d of[-1,1]){c.box(1.6,1.5,2.4,7302502,d*6.3,-.4,0),c.box(1.5,.1,1.5,9071430,d*7.6,.5,0,0,0,d*-.42);for(const m of[-1,1])c.box(.18,1.7,.18,6178352,d*5.5,1,m*.8)}const h=16;for(let d=0;d<h;d++){const m=-5.5+(d+.5)/h*2*5.5;c.box(.52,.07,1.4,d%3?9071430:7821882,m,f(m)-.05,0,0,0,-1.1*m/30.25)}for(const d of[-1,1])for(let m=0;m<8;m++){const v=-5.5+m/8*2*5.5,p=-5.5+(m+1)/8*2*5.5;c.beam(v,f(v)+1.25,d*.8,p,f(p)+1.25,d*.8,.05,.05,13219212),c.beam(v,f(v),d*.74,p,f(p),d*.74,.05,.05,13219212),m>0&&c.box(.03,1.25,.03,13219212,v,f(v),d*.78)}}}])}function F2(s,t,e,n){const c=m=>{m.box(3,.7,3,9408659,0,-.3,0),m.box(.4,12,.4,13210923,0,.4,0),m.cyl(1.1,1.1,.25,10,2829873,0,.45,0),m.beam(0,1.6,0,8.5,10,0,.32,.32,13210923);for(let p=1;p<7;p++)m.box(.42,.1,.42,2829873,8.5*p/7,1.6+8.4*p/7-.05,0,0,0,.78);m.beam(0,12.3,0,8.5,10,0,.05,.05,2829873),m.beam(0,12.3,0,4.2,5.8,0,.05,.05,2829873);for(const p of[-1,1])m.beam(0,12.3,0,-6,0,p*4.5,.2,.2,9063212);m.beam(-6,.2,-4.5,-6,.2,4.5,.2,.2,9063212),m.box(.04,4.6,.04,2829873,8.5,5.4,0),m.box(.4,.5,.3,13210923,8.5,5,0),m.box(2.4,.22,1.5,5068128,8.5,4.3,0,.3,0,.05);for(const p of[-1,1])m.beam(8.5,5,0,8.5+p*.9,4.5,p*.5,.03,.03,2829873);m.box(2,1.9,1.8,9063212,-1.7,.4,0),m.box(2.2,.12,2,6119782,-1.7,2.3,0,0,0,.08),m.box(.06,.8,1.2,Za,-.68,1.2,0)},u=(m,v)=>{for(const p of[-1,1]){for(const g of[-1,1])m.box(.24,5.6,.24,9063212,p*1.7,-.3,g*1.7);m.beam(p*1.7,2.6,-1.7,p*1.7,.4,1.7,.1,.1,10903347),m.beam(-1.7,2.6,p*1.7,1.7,.4,p*1.7,.1,.1,10903347)}m.cyl(2.75,.75,2.6,4,10903347,0,2.7,0,Math.PI/4),m.box(4,.5,4,9063212,0,5.3,0),m.box(3.6,.08,3.6,3816770,0,5.75,0),m.box(.9,.7,.9,2829873,0,2,0),m.cyl(0,2.3,1.6,7,5989488,0,-.2,0,v()*3),m.beam(11,.5,.3,1.2,6.3,.1,1.2,.22,2829873);for(const p of[-1,1])m.beam(11,.75,.3+p*.62,1.2,6.55,.1+p*.62,.07,.3,9063212);for(const p of[.3,.62]){const g=11-9.8*p,b=.5+5.8*p;for(const x of[-1,1])m.beam(g,b,.25+x*.6,g+.5,-.3,.25+x*1.2,.14,.14,10903347);m.beam(g+.25,b*.5,-.6,g+.25,b*.5,1.1,.08,.08,10903347)}m.box(1.6,1,1.6,13210923,11.4,-.2,.3),m.cyl(0,1.8,1.3,6,5068128,13.2,-.2,-.5,v()*3)},f=(m,v)=>{for(const g of[-1,1])m.beam(-8,.26,g*.48,8,.26,g*.48,.08,.12,7035470);for(let g=-7.6;g<8;g+=1)m.box(.24,.14,1.5,6178352,g,.06,0,(v()-.5)*.1);m.box(.3,1,1.5,9063212,8.2,0,0),m.box(.5,.3,1.7,13210923,8.05,.75,0),[-4.6,-1.9,2.6].forEach((g,b)=>{m.box(1.9,.14,1,2829873,g,.56,0),m.cyl(1.2,.8,.95,4,b%2?7297610:9063212,g,.7,0,Math.PI/4);for(const x of[-1,1])m.tube(g+x*.6,.54,-.55,g+x*.6,.54,.55,.24,2829873,7);b<2&&(m.rock(.62,7108740,g-.15,1.65,.05,1.3,.7,1.1,b+.6),m.rock(.4,5068128,g+.4,1.72,-.2,1.1,.8,1,b+2.2)),m.box(.5,.08,.08,2829873,g+1.2,.62,0)})},h=(m,v)=>{m.box(7,3.1,4.6,8884634),m.box(7,.9,4.619999999999999,8029582,0,3.1,-.3,0,0,0),m.box(7.7,.12,5.8,6976894,0,3.75,0,0,.17);for(let b=0;b<=14;b++){const x=-3.5+b/14*7;Math.abs(x+1.2)<1.5||m.box(.09,3,.06,7502981,x,.05,2.32)}for(let b=0;b<12;b++)m.box(.1,.07,5.699999999999999,6055792,-3.5+(b+.5)/12*7,3.82,0,0,.17);m.box(2.7,2.6,.1,2040356,-1.2,0,2.32),m.box(1.3,2.6,.08,9063212,-3.1,0,2.42,.1),m.box(1.6,1.1,.08,10903347,2.2,1.6,2.3499999999999996),m.box(.9,.7,.08,9063212,1.4,.3,2.3499999999999996),m.box(1,.8,.1,Za,2.4,1.4,2.38),[4030374,9063212,13210923].forEach((b,x)=>m.cyl(.36,.36,1,8,b,4.1+x%2*.5,0,1.4-x*.8+v()*.1))},d=(m,v)=>{for(let p=0;p<4;p++){const g=(p-1.5)*2.5+(v()-.5)*.3,b=(v()-.5)*1.6,x=(v()-.5)*.5;m.box(2,.18,1.4,9071430,g,0,b,x);const y=3+Math.floor(v()*6);for(let C=0;C<y;C++)m.box(1.8-v()*.2,.17,1.25,C%2?5068128:5989488,g+(v()-.5)*.12,.2+C*.18,b+(v()-.5)*.12,x+(v()-.5)*.14)}m.box(1.7,.16,1.2,5068128,.3,.9,2.2,.3,1.15)};Ai(s,t,e,n,[{r:9.5,off:10,pref:"corner",plinth:1.6,plinthColor:9408659,maxRange:3.2,build:m=>c(m)},{r:7,off:13,pref:"corner",maxRange:2.6,build:u},{r:9,pref:"straight",maxRange:1.3,build:f},{r:6,pref:"corner",plinth:4.1,plinthColor:8291208,build:h},{r:6,pref:"jump",plinth:4.1,plinthColor:8291208,build:h},{r:5.5,pref:"any",maxRange:1.4,build:d},{r:5.5,pref:"straight",maxRange:1.4,build:d}])}function N2(s,t,e,n){const a=[4030404,15855592,14241850,5020247,15911244];Ai(s,t,e,n,[{r:6.5,pref:"corner",maxRange:3.5,build:(l,c)=>{qs(l,c,0,0,2.6,9408138,7829370),l.box(.12,4.6,.12,6178352,0,0,0),l.box(1.3,.12,.12,6178352,0,3.7,0);for(const[u,f]of[[5.5,2.5],[-5,3.5],[.5,-6]]){l.box(.1,1,.1,6178352,u,-.1,f);const h=9;for(let d=0;d<h;d++){const m=d/h,v=(d+1)/h,p=b=>4.5-3.7*b-1.1*Math.sin(Math.PI*b);l.beam(u*m,p(m),f*m,u*v,p(v),f*v,.025,.025,2763824);const g=(m+v)/2;l.box(.34,.3,.02,a[d%5],u*g,p(g)-.31,f*g,Math.atan2(u,f)+Math.PI/2)}}}},{r:5,pref:"corner",plinth:3.3,plinthColor:7829370,build:(l,c)=>{vs(l,{w:4.8,d:4.2,h:2.4,wall:9408138,roof:4871520,trim:9188135,chimney:7829370,smoke:!0}),Vi(l,c,3.3,-.8,3,5),l.box(1.8,.4,.5,8018492,-1.3,0,2.9)}},{r:1.8,pref:"corner",maxRange:2,build:(l,c)=>qs(l,c,0,0,1.9,9408138,7829370)},{r:1.8,pref:"jump",maxRange:2,build:(l,c)=>qs(l,c,0,0,1.5,7829370,9408138)},{r:1.8,pref:"any",maxRange:2,build:(l,c)=>qs(l,c,0,0,2.2,9408138,7829370)},{r:1.6,pref:"straight",build:(l,c)=>Dr(l,c)}]),iu(s,t,e,n,7174016,14241850,!1)}function z2(s,t,e,n){const i=[14250539,13123631,14853422,11884074],r=(o,l)=>{for(let c=0;c<5;c++){const u=c*1.4+l(),f=c===0?0:1.4+l()*1.8,h=.8+l()*.7;o.ball(h,i[c%4],Math.cos(u)*f,.12,Math.sin(u)*f,1,.42),o.ball(h*.5,i[(c+1)%4],Math.cos(u)*f+.2,h*.36,Math.sin(u)*f-.1,0,.5)}o.box(1.3,.5,.8,5012053,2.6,.35,.4,.4),o.tube(2.6,.3,1,2.6,.3,-.2,.3,2829873,7),o.beam(1.6,0,.9,2.3,1.9,.5,.05,.05,10253384),o.box(.6,.06,.08,6054246,1.6,.02,.9,.4)},a=o=>{for(const c of[-1,1])o.box(1.6,1.3,3.4,8748916,c*(4.2+.2),-.4,0),o.box(2.4,.14,2.3,8018492,c*(4.2+1.9),.35,0,0,0,c*-.37);o.box(4.2*2+.4,.24,2.5,8018492,0,.66,0);for(const c of[-1,1]){for(let u=0;u<5;u++)o.box(.18,2.5,.18,5913896,-4.2+u*(4.2/2),.9,c*1.15);o.box(4.2*2+.3,.16,.16,5913896,0,3.3,c*1.15),o.box(4.2*2,.75,.08,9187109,0,1,c*1.2),o.box(4.2*2,.1,.14,5913896,0,1.75,c*1.2)}o.gable(3.5,1.25,4.2*2+1,7154210,0,3.45,0,Math.PI/2);for(let c=0;c<6;c++)o.rock(.5,c%2?9276036:7828846,(c-2.5)*1.1,-.05,2.2+c%3*.5,1.2,.5,1,c*1.3);for(let c=0;c<4;c++)o.ball(.55,i[c],-3+c*2,4.25-Math.abs(c-1.5)*.12,(c%2?1:-1)*.8,0,.25)};Ai(s,t,e,n,[{r:7.5,pref:"corner",maxRange:1.7,build:o=>a(o)},{r:3.4,pref:"straight",build:(o,l)=>{Vi(o,l,-1.5,0,4,8),Vi(o,l,1.7,.2,3,6),o.cyl(.42,.46,.6,8,8215096,0,0,2.1),o.beam(0,.6,2.1,.6,1.3,2.2,.05,.05,10253384),o.ball(.7,i[0],-2.4,.1,1.6,0,.4)}},{r:4,pref:"corner",build:r},{r:4,pref:"jump",build:r},{r:4,pref:"any",build:r},{r:5,pref:"any",plinth:3,plinthColor:8748916,build:o=>{vs(o,{w:4.2,d:3.6,h:2.3,wall:10130312,roof:5978668,trim:9187109,chimney:8748916});for(let l=0;l<3;l++)o.box(.7,.45,.5,12159572,-1.6+l*.75,.1,2.3+l%2*.2,l*.3);for(let l=0;l<3;l++)o.ball(.2,l%2?13123631:14250539,-1.6+l*.75,.6,2.35,0)}}]),Fr(s,t,e,n,"wall",300,.75)}function B2(s,t,e,n){const r=l=>{l.box(1.8,.6,1.8,6974834,0,-.3,0);for(const u of[-1,1])for(const f of[-1,1])l.beam(u*.55,.2,f*.55,u*.2,12.5,f*.2,.09,.09,4869975);for(let u=1;u<=6;u++){const f=12.5*u/6.4,h=.55-.35*f/12.5;l.box(h*2+.08,.06,h*2+.08,4869975,0,f,0),l.beam(-h,f,h,h,f-1.953125,h,.05,.05,4869975)}l.box(3.3,2,.3,2369324,0,12.3,.25);for(let u=0;u<4;u++)for(let f=0;f<2;f++)l.box(.62,.7,.1,16773320,(u-1.5)*.78,12.55+f*.9,.42,0,0,0,!0);l.box(1.4,1,.9,13210923,1.6,0,-.4),l.box(.12,.12,.04,8257434,1.3,.7,.07,0,0,0,!0)},a=l=>{vs(l,{w:4.6,d:3.4,h:2.6,wall:3490127,roof:2041133,trim:14212579,glow:!0,porch:!0}),l.box(.08,4.5,.08,9080724,1.8,2.6,-1.2),l.ball(.14,16729139,1.8,7.2,-1.2,0,1,!0),l.box(2.2,.08,.08,9080724,1.8,6.2,-1.2);for(let c=0;c<4;c++)l.cyl(.12,.16,.9,6,2369324,-3.6+c*2.4,0,3.6),l.box(.2,.2,.2,9427199,-3.6+c*2.4,.9,3.6,0,0,0,!0)},o=l=>{const u=[16765562,16747100,10148095,16765562];for(const f of[-1,0,1])l.box(.14,4.6,.14,3817286,f*7,-.3,0);for(let f=0;f<2;f++){const h=-7+f*7;for(let d=0;d<8;d++){const m=d/8,v=(d+1)/8,p=g=>4.2-1*Math.sin(Math.PI*g);l.beam(h+m*7,p(m),0,h+v*7,p(v),0,.03,.03,1842722),l.box(.2,.24,.2,u[(d+f)%4],h+(m+v)/2*7,p((m+v)/2)-.3,0,.6,0,0,!0)}}};Ai(s,t,e,n,[{r:2.4,pref:"corner",plinth:.8,plinthColor:6974834,maxRange:2.5,build:l=>r(l)},{r:2.4,pref:"corner",plinth:.8,plinthColor:6974834,maxRange:2.5,build:l=>r(l)},{r:2.4,pref:"jump",plinth:.8,plinthColor:6974834,maxRange:2.5,build:l=>r(l)},{r:2.4,pref:"corner",plinth:.8,plinthColor:6974834,maxRange:2.5,build:l=>r(l)},{r:2.4,pref:"straight",plinth:.8,plinthColor:6974834,maxRange:2.5,build:l=>r(l)},{r:2.4,pref:"jump",plinth:.8,plinthColor:6974834,maxRange:2.5,build:l=>r(l)},{r:5,pref:"corner",plinth:3.2,plinthColor:4869975,build:l=>a(l)},{r:7.5,pref:"straight",maxRange:1.8,build:l=>o(l)},{r:7.5,pref:"straight",maxRange:1.8,build:l=>o(l)}])}function O2(s,t,e,n){const i=(r,a)=>{r.ball(.8,ai,0,.6,0),r.ball(.58,15331062,0,1.6,0),r.ball(.4,ai,0,2.35,0),r.tube(0,2.35,.35,0,2.3,.85,.08,15234604,5,.01);for(const o of[-1,1])r.box(.07,.07,.05,1842722,o*.15,2.45,.36),r.tube(o*.5,1.7,0,o*1.35,2.2+a()*.3,.1,.035,6178352,4);r.cyl(.42,.42,.14,8,13123631,0,2,0),r.box(.16,.5,.06,13123631,.25,1.55,.36),r.cyl(.46,.46,.05,8,2369324,0,2.68,0),r.cyl(.28,.3,.4,8,2369324,0,2.7,0);for(let o=0;o<3;o++)r.box(.07,.07,.05,1842722,0,1.4+o*.25,.56-Math.abs(o-1)*.05)};Ai(s,t,e,n,[{r:5.5,plinth:3.6,plinthColor:9078656,build:(r,a)=>{vs(r,{w:5.4,d:4.6,h:2.7,wall:8014388,roof:4930099,trim:4008479,chimney:9078656,porch:!0,snow:!0,smoke:!0,glow:!0}),Vi(r,a,3.6,-1.2,3,5,!0);for(let o=0;o<4;o++)r.ball(.8+a()*.5,ai,-3.8+o*2.6,.05,-3+o%2*5.6,0,.45);r.beam(2,.1,2.5,2.1,1.9,2.35,.1,.03,14241850),r.beam(2.25,.1,2.5,2.3,1.9,2.35,.1,.03,14241850)}},{r:1.8,pref:"corner",build:i},{r:1.8,pref:"jump",build:i},{r:1.8,pref:"straight",build:i},{r:1.8,pref:"any",build:(r,a)=>{Dr(r,a),r.box(.3,.12,.3,ai,0,2.7,0),r.ball(.9,ai,.3,0,.2,0,.4)}}]),iu(s,t,e,n,5858158,3108789,!0),Fr(s,t,e,n,"snow",220,.65)}function H2(s,t,e,n){const a=h=>{const m=v=>2.5-1.05*v/15;h.cyl(3.1,3.3,.8,10,9276036,0,-.3,0);for(let v=0;v<5;v++){const p=.5+v*14.5/5,g=.5+(v+1)*(15-.5)/5;h.cyl(m(g),m(p),g-p,10,v%2?13123631:15855592,0,p,0)}h.cyl(2.1,1.9,.3,10,3356218,0,15,0);for(let v=0;v<10;v++){const p=v/10*Math.PI*2,g=(v+1)/10*Math.PI*2;h.box(.06,.8,.06,3356218,Math.cos(p)*1.95,15.3,Math.sin(p)*1.95),h.beam(Math.cos(p)*1.95,16.1,Math.sin(p)*1.95,Math.cos(g)*1.95,16.1,Math.sin(g)*1.95,.05,.05,3356218)}h.cyl(1.05,1.05,1.7,8,16773304,0,15.3,0,0,!0);for(let v=0;v<8;v++){const p=(v+.5)/8*Math.PI*2+Math.PI/8;h.box(.08,1.7,.08,3356218,Math.cos(p)*1.08,15.3,Math.sin(p)*1.08)}h.cyl(0,1.5,1.2,8,13123631,0,17,0),h.cyl(.12,.12,.6,5,3356218,0,18.1,0),h.box(.95,1.9,.2,3104634,0,.5,m(1)+0);for(const v of[5,8.6,11.8])h.box(.5,.75,.2,Za,0,v,m(v)-.02)},o=(h,d)=>{vs(h,{w:4.2,d:3.6,h:2.4,wall:6127503,roof:4869973,trim:15328470,chimney:9276036}),[15226157,15911244,15855592,15226157].forEach((m,v)=>{h.ball(.22,m,.9+v*.36,1.5-v%2*.25,1.95,0),h.box(.02,.6,.02,2763824,.9+v*.36,1.6-v%2*.25,1.9)});for(let m=0;m<3;m++)h.box(.9,.5,.6,8022608,2.9+m%2*.2,m*.5,.6-(m===2?.1:0),(d()-.5)*.3),h.box(.92,.06,.62,5204830,2.9+m%2*.2,m*.5+.5,.6-(m===2?.1:0),(d()-.5)*.3);h.beam(-2.5,0,2.2,-2.2,2.6,1.9,.07,.07,13219212),h.beam(-2.8,0,2.2,-2.45,2.6,1.9,.07,.07,13219212),h.box(.3,.6,.05,13219212,-2.2,2.4,1.9)},l=h=>{for(let m=0;m<4;m++){if(h.box(.14,3,.14,7232068,(m-1.5)*3,-.3,0),m===0)continue;const v=(m-2.5)*3;h.beam(v,2.6,0,v+3,2.6,0,.08,.08,7232068);for(let p=0;p<6;p++){const g=p/6;h.beam(v+g*3,2.55,.02,v+3,2.55-(1-g)*2,.02,.025,.025,5204830),h.beam(v+3-g*3,2.55,.02,v,2.55-(1-g)*2,.02,.025,.025,5204830),p&&h.beam(v,2.55-g*2,.02,v+g*3,.55,.02,.025,.025,5204830),p&&h.beam(v+3,2.55-g*2,.02,v+3-g*3,.55,.02,.025,.025,5204830)}for(let p=0;p<4;p++)h.ball(.13,p%2?15226157:15911244,v+.4+p*.75,.5,.03,0)}h.box(1.2,.6,.9,8022608,5.5,0,.8,.4)},c=(h,d,m,v,p)=>{h.box(1.4,.6,3.2,d,m,v-.2,p),h.box(1,.6,1,d,m,v-.2,p+1.6,Math.PI/4),h.box(1.5,.08,3.2,15855592,m,v+.4,p),h.box(1.06,.08,1.06,15855592,m,v+.4,p+1.6,Math.PI/4),h.box(1.1,.04,2.9,9071430,m,v+.45,p);for(const g of[-.7,.5])h.box(1.3,.08,.3,13219212,m,v+.48,p+g);h.box(.3,.5,.25,2763824,m,v+.2,p-1.7),h.beam(m-.6,v+.55,p-.9,m+.5,v+.6,p+1.2,.05,.05,13219212)};Ai(s,t,e,n,[{r:5,off:13,pref:"corner",plinth:3.1,plinthColor:9276036,maxRange:3,build:h=>a(h)},{r:5,pref:"corner",plinth:3,plinthColor:9276036,build:o},{r:6.5,pref:"straight",maxRange:1.6,build:h=>l(h)},{r:6.5,pref:"any",maxRange:1.6,build:h=>l(h)},{r:3.2,pref:"jump",build:(h,d)=>{c(h,14241850,0,.75,0);for(const m of[-1,1])h.box(1.8,.5,.2,7232068,0,0,m);qs(h,d,2.2,1,.6,9276036,7828846)}},{r:1.6,pref:"any",build:(h,d)=>Dr(h,d)}]);const{trail:u,waterY:f}=s;if(f!==void 0){let h=null;for(let d=45;d<u.length-80;d+=5)for(const m of[1,-1]){const v=u.poseAt(d);for(let p=v.halfW+9;p<70;p+=1.5){const g=u.poseAt(d,m*p);if(!e.clear(g.x,g.z,8)||!e.free(g.x,g.z,2))break;if(s.heightAt(g.x,g.z)<f-.1){const b=u.poseAt(d,m*(p+14)),x=u.poseAt(d,m*(p+7));s.heightAt(b.x,b.z)<f-.5&&s.heightAt(x.x,x.z)<f-.3&&e.clear(b.x,b.z,10)&&(!h||p<h.lat)&&(h={s:d,side:m,lat:p});break}}}if(h){const d=u.poseAt(h.s),m=u.poseAt(h.s,h.side*(h.lat-1.5));e.at.push(Math.round(h.s)),t.at(m.x,f,m.z,Math.atan2(h.side*d.rx,h.side*d.rz));for(let v=0;v<11;v++)t.box(1.9,.12,1.42,v%3?9073752:8021321,0,.75,-1+v*1.45+.7);for(let v=0;v<=15;v+=3.6){for(const p of[-1,1])t.cyl(.13,.16,v>13?4.4:3.6,6,6179384,p*.9,-2.7,v);t.box(2,.14,.14,6179384,0,.6,v)}for(const v of[-1,1])t.beam(v*.9,.7,-1,v*.9,.7,15,.1,.14,7232068);t.box(.5,.4,.5,8022608,.5,.87,13.4,.3),c(t,3108789,2.1,0,10.5),t.beam(.9,1.3,13.6,2.1,.45,12.1,.03,.03,13219212),c(t,15328470,-2.3,0,5.5)}}Fr(s,t,e,n,"seawall",240,.7)}const V2={meadow:D2,mesa:I2,forest:U2,quarry:F2,alpine:N2,autumn:z2,night:B2,winter:O2,coast:H2};function G2(s){const t=V2[s.themeId];if(!t)return;const e=to((s.seed^334462)+977),n=new R2,i=new P2(s,e);if(t(s,n,i,e),n.lit.length){const r=new Kt(qe(n.lit),new Ce({vertexColors:!0,flatShading:!0,roughness:.85}));r.name="landmarks",r.castShadow=!0,r.receiveShadow=!0,s.group.add(r)}if(n.glow.length){const r=new Vn({vertexColors:!0,fog:!1});r.color.setRGB(2.4,2.4,2.4);const a=new Kt(qe(n.glow),r);a.name="landmark-glow",s.group.add(a)}s.group.userData.landmarks={tris:n.tris,at:i.at,sites:i.used.map(r=>({x:Math.round(r.x),z:Math.round(r.z),r:r.r}))},globalThis.__landmarks=s.group.userData.landmarks}const Zh=3.6,Hl=4.8,Vl=new Tt,jn=new Tt;function qo(s,t,e){const n=Ee(t,0,.9999)*(s.length-1),i=Math.floor(n);return Vl.setHex(s[i]),jn.setHex(s[Math.min(s.length-1,i+1)]),e.copy(Vl).lerp(jn,n-i)}function W2(s,t,e){const n=s.pts,i=t.terrain;let r=1/0,a=-1/0,o=1/0,l=-1/0;for(const rt of n)rt.x<r&&(r=rt.x),rt.x>a&&(a=rt.x),rt.z<o&&(o=rt.z),rt.z>l&&(l=rt.z);const c=120;r-=c,a+=c,o-=c,l+=c;let u=0,f=0,h=0;for(const rt of n)u+=rt.x,f+=rt.z,h+=rt.y;const d=n.length,m=u/d,v=f/d,p=h/d;let g=0,b=0,x=0,y=0,C=0;for(const rt of n){const K=rt.x-m,dt=rt.z-v,Mt=rt.y-p;g+=K*K,b+=dt*dt,x+=K*dt,y+=K*Mt,C+=dt*Mt}const S=g*b-x*x||1,w=Ee((y*b-C*x)/S,-.22,.22),T=Ee((C*g-y*x)/S,-.22,.22),_=(rt,K)=>p+w*(rt-m)+T*(K-v),M=(rt,K)=>{let dt=0,Mt=0,vt=1/0;s.forEachNear(rt,K,80,wt=>{if(wt%3!==0&&wt!==n.length-1)return;const at=n[wt],ut=rt-at.x,Dt=K-at.z,gt=ut*ut+Dt*Dt;if(gt>6400)return;const Bt=Math.sqrt(gt);Bt<vt&&(vt=Bt);const qt=1/((gt+4)*(gt+4)),te=Ee(ut*at.rx+Dt*at.rz,-55,55),$t=at.sideSlope*Math.sign(te)*Math.max(0,Math.abs(te)-at.halfW-1.5);Mt+=qt*(at.y+$t),dt+=qt});const Et=_(rt,K);let Ut,It;if(dt>0){It=vt;const wt=Mt/dt;Ut=on(wt,Et,Te(45,80,It))}else It=90,Ut=Et;const Wt=Te(3,32,It);Ut+=Mn(rt+e,K-e,i.noiseScale,4)*i.noiseAmp*Wt,Ut+=Mn(rt-e*2,K+e,i.noiseScale*.22,3)*i.detailAmp*Te(1.5,14,It);const W=Te(i.wallStart,i.wallEnd,It);if(i.wallAmp!==0){const wt=.55+.75*Er(rt*.9+e,K*.9,160,4);Ut+=i.wallAmp*W*W*wt}return Ut},A=3.2,z=Math.ceil((a-r)/A),F=Math.ceil((l-o)/A),V=z+1,B=F+1,N=new Float32Array(V*B),H=new Float32Array(V*B),O=new Float32Array(V*B),$=new Float32Array(V*B);for(let rt=0;rt<B;rt++)for(let K=0;K<V;K++){const dt=rt*V+K,Mt=K===0||rt===0||K===z||rt===F,vt=Mt?0:(Ft(K*1.31+e,rt*2.17)-.5)*.62*A,Et=Mt?0:(Ft(K*3.7-e,rt*.91+4)-.5)*.62*A,Ut=r+K*A+vt,It=o+rt*A+Et;N[dt]=Ut,H[dt]=It,O[dt]=M(Ut,It);const Wt=s.locate(Ut,It,16);if(Wt){const W=s.halfWidthAt(Wt);$[dt]=.95*(1-Te(W+1.4,W+Hl,Wt.dist))}}const q=(rt,K,dt,Mt,vt)=>{const Et=N[dt],Ut=H[dt],It=N[Mt],Wt=H[Mt],W=N[vt],wt=H[vt],at=(Wt-wt)*(Et-W)+(W-It)*(Ut-wt),ut=((Wt-wt)*(rt-W)+(W-It)*(K-wt))/at,Dt=((wt-Ut)*(rt-W)+(Et-W)*(K-wt))/at,gt=1-ut-Dt,Bt=-1e-4;return ut<Bt||Dt<Bt||gt<Bt?NaN:ut*O[dt]+Dt*O[Mt]+gt*O[vt]},et=(rt,K,dt,Mt)=>{if(dt<0||Mt<0||dt>=z||Mt>=F)return NaN;const vt=Mt*V+dt,Et=vt+1,Ut=vt+V,It=Ut+1;let Wt;return dt+Mt&1?(Wt=q(rt,K,vt,Ut,It),Wt===Wt?Wt:q(rt,K,vt,It,Et)):(Wt=q(rt,K,vt,Ut,Et),Wt===Wt?Wt:q(rt,K,Et,Ut,It))},pt=(rt,K)=>{const dt=(rt-r)/A,Mt=(K-o)/A,vt=Math.floor(dt),Et=Math.floor(Mt);if(vt<1||Et<1||vt>=z-1||Et>=F-1)return M(rt,K);let Ut=et(rt,K,vt,Et);if(Ut===Ut)return Ut;for(let It=-1;It<=1;It++)for(let Wt=-1;Wt<=1;Wt++)if(!(Wt===0&&It===0)&&(Ut=et(rt,K,vt+Wt,Et+It),Ut===Ut))return Ut;return M(rt,K)},xt=(rt,K,dt)=>{const Mt=pt(rt,K);if(!dt)return{height:Mt,surface:t.offTrailSurface,onTrail:!1,trailS:-1,trailLat:0,trailDist:99};const vt=s.halfWidthAt(dt);if(dt.dist>=vt+Zh)return{height:Mt,surface:t.offTrailSurface,onTrail:!1,trailS:dt.s,trailLat:dt.lat,trailDist:dt.dist};const Et=s.heightAt(dt,rt,K),Ut=Te(vt,vt+Zh,dt.dist),It=dt.dist<=vt+.25;return{height:on(Et,Mt,Ut),surface:It?s.surfaceAt(dt):t.offTrailSurface,onTrail:It,trailS:dt.s,trailLat:dt.lat,trailDist:dt.dist}},U=(rt,K)=>xt(rt,K,s.locate(rt,K,12)),X=(rt,K)=>U(rt,K).height,Q=(rt,K)=>{const Mt=(pt(rt+1.6,K)-pt(rt-1.6,K))/3.2,vt=(pt(rt,K+1.6)-pt(rt,K-1.6))/(2*1.6);return Math.hypot(Mt,vt)},k=t.palette,G=rt=>.2126*rt.r+.7152*rt.g+.0722*rt.b,nt=(rt,K,dt)=>{const Mt=new Tt(rt.length?rt[0]:dt),vt=new Tt;for(const Et of rt)vt.setHex(Et),(K?G(vt)>G(Mt):G(vt)<G(Mt))&&Mt.copy(vt);return Mt},lt=nt(k.ground,!1,5601075).multiplyScalar(.92),_t=nt(k.ground,!0,8956501).multiplyScalar(1.06),tt=nt(k.rock,!0,10066329),Z=new Tt(0,0,0);for(const rt of k.rock)Z.add(Vl.setHex(rt));k.rock.length?Z.multiplyScalar(1/k.rock.length):Z.setHex(8947848);const L=new Tt(k.dirtLight).lerp(tt,.5),yt=new Tt(k.dry.length?k.dry[0]:k.dirtLight),ct=new Tt(k.snow??15988474),bt=Ee(G(L)/Math.max(.02,G(_t))*1.15,.25,1),St=(rt,K,dt,Mt,vt)=>{const Et=Mn(rt+e*3,K,46,3)*.5+.5,Ut=Ft(Math.floor(rt*.7),Math.floor(K*.7));qo(k.ground,Ee(Et*.85+Ut*.22-.03,0,1),vt);const It=Te(.52,.74,Mn(rt-40,K+e*2,70,3)*.5+.5);It>0&&k.dry.length&&(qo(k.dry,Ut,jn),vt.lerp(jn,It*k.dryAmount));const Wt=Mn(rt+e,K-e,i.noiseScale,4),W=1-Te(i.rockSlope*.45,i.rockSlope*.9,Mt),wt=Te(.1,.48,-Wt)*W;wt>0&&vt.lerp(lt,wt*.36);const at=Te(.06,.44,Wt)*W;at>0&&vt.lerp(_t,at*.62);const ut=Te(.62,.78,Mn(rt+311,K-207+e,30,3)*.5+.5)*W;ut>0&&vt.lerp(L,ut*bt*(.3+Ut*.3));const Dt=Mt+(Ut-.5)*.12,gt=Te(i.rockSlope*.6,i.rockSlope*.9,Dt)*(1-Te(i.rockSlope,i.rockSlope+.2,Dt))*Te(.38,.62,Mn(rt*.6-90,K*1.7+e,34,2)*.5+.5);gt>0&&(jn.copy(Z).lerp(tt,Ut),vt.lerp(jn,gt*(Ut>.5?.66:.2)));const Bt=Te(i.rockSlope,i.rockSlope+.28,Dt);if(Bt>0){const qt=Mn(rt+17,K+9,90,2)*5,te=(dt+qt)/3.4,$t=Math.floor(te),Fe=Ft($t*1.7+e,3.1),Je=Ee(.06+Fe*.72+Ut*.2+(Mn(rt,K+9,18,2)*.5+.5)*.16,0,1);qo(k.rock,Je,jn),Ft($t*.37-5,e*.11)>.78&&jn.lerp(yt,.26),te-$t<.14?jn.multiplyScalar(.88):Fe>.5&&jn.multiplyScalar(1.08),vt.lerp(jn,Bt)}if(i.snowLine!==void 0){const qt=Mn(rt,K,30,2);let te=Te(i.snowLine-6,i.snowLine+10,dt+qt*7)*(1-Te(.55,.95,Mt));const $t=Te(i.snowLine-30,i.snowLine-4,dt+qt*6)*Te(.56,.7,Mn(rt+71,K-33,19,2)*.5+.5+wt*.2)*(1-Te(.4,.75,Mt));te=Math.max(te,$t*.9),te>0&&vt.lerp(ct,te)}},Vt=z*F*2,At=new Float32Array(Vt*9),I=new Float32Array(Vt*9),E=new Tt;let j=0;const ht=(rt,K,dt)=>{const Mt=N[rt],vt=H[rt],Et=O[rt]-$[rt],Ut=N[K],It=H[K],Wt=O[K]-$[K],W=N[dt],wt=H[dt],at=O[dt]-$[dt];At[j]=Mt,At[j+1]=Et,At[j+2]=vt,At[j+3]=Ut,At[j+4]=Wt,At[j+5]=It,At[j+6]=W,At[j+7]=at,At[j+8]=wt;const ut=Ut-Mt,Dt=O[K]-O[rt],gt=It-vt,Bt=W-Mt,qt=O[dt]-O[rt],te=wt-vt,$t=Dt*te-gt*qt,Fe=gt*Bt-ut*te,Je=ut*qt-Dt*Bt,Tn=Math.hypot($t,Je)/Math.max(1e-5,Math.abs(Fe)),$e=(Mt+Ut+W)/3,Qe=(vt+It+wt)/3;St($e,Qe,(O[rt]+O[K]+O[dt])/3,Tn,E);const An=.94+Ft($e*.37,Qe*.53)*.12;for(let Gn=0;Gn<3;Gn++)I[j+Gn*3]=E.r*An,I[j+Gn*3+1]=E.g*An,I[j+Gn*3+2]=E.b*An;j+=9};for(let rt=0;rt<F;rt++)for(let K=0;K<z;K++){const dt=rt*V+K,Mt=dt+1,vt=dt+V,Et=vt+1;K+rt&1?(ht(dt,vt,Et),ht(dt,Et,Mt)):(ht(dt,vt,Mt),ht(Mt,vt,Et))}const ft=new be;ft.setAttribute("position",new Ue(At,3)),ft.setAttribute("color",new Ue(I,3)),ft.computeVertexNormals();const it=new Ce({vertexColors:!0,roughness:.96,metalness:0,flatShading:!0}),Nt=new Kt(ft,it);Nt.receiveShadow=!0,Nt.matrixAutoUpdate=!1;const Ct=X2(s,t,U,St,Q),Lt=q2(t,e,{minX:r,maxX:a,minZ:o,maxZ:l},M,St);return{mesh:Nt,ribbon:Ct,farMesh:Lt,bounds:{minX:r,maxX:a,minZ:o,maxZ:l},sample:U,heightAt:X,naturalHeight:pt,slopeAt:Q,colorAt:St}}function X2(s,t,e,n,i){const r=[];for(let k=0;k<=s.length;k+=.78)r.push(k);r.push(s.length);for(const k of s.feats){for(const G of k.breaks)r.push(Ee(k.s0+G,0,s.length));if(r.push(k.s0,k.s0+k.len),k.kind==="table"||k.kind==="double"||k.kind==="mound"||k.kind==="rollers"||k.kind==="ledge")for(let G=.35;G<k.len;G+=.38)r.push(Ee(k.s0+G,0,s.length))}r.sort((k,G)=>k-G);const a=[];for(const k of r)(a.length===0||k-a[a.length-1]>.045)&&a.push(k);const o=[[0,.14],[0,.34],[0,.6],[0,.82],[1,0],[2,0],[3,1.7],[3,2.9],[3,Hl],[4,Hl+1.6]],l=[];for(let k=o.length-1;k>=0;k--)l.push([-1,o[k][0],o[k][1]]);l.push([0,0,0]);for(const k of o)l.push([1,k[0],k[1]]);const c=l.length,u=(c-1)/2,f=s.pts,h=t.palette,d=a.length,m=new Float32Array(d*c),v=new Float32Array(d*c),p=new Float32Array(d*c),g=new Float32Array(d*c),b=[],x=k=>{let G=0;for(const nt of s.feats){if(nt.lipAt===void 0)continue;const lt=nt.s0+nt.lipAt;k<=lt+.05&&(G=Math.max(G,Te(lt-2.4,lt-.3,k)))}return G},y=k=>Math.abs(f[Ee(Math.round(k/s.ds),0,f.length-1)].curv),C=Math.max(1,Math.round(5/s.ds));for(let k=0;k<d;k++){const G=a[k],nt=s.poseAt(G),lt=f[nt.i],_t=nt.halfW,tt=x(G),Z=Ee(Mn(G,7.7,38,2)*.3+Ee(lt.berm*.22,-.2,.2),-.36,.36)*(1-tt),L=f[Math.max(0,nt.i-C)],yt=f[Math.min(f.length-1,nt.i+C)],ct=(yt.s-L.s)*.5||1,bt=(L.y+yt.y-2*nt.y)/(ct*ct),St=Ee(Te(.003,.012,bt)*.8+Te(.6,.82,Mn(G,91.3,24,2)*.5+.5)*.45,0,1),Vt=Math.max(y(G+7),y(G+12),y(G+17)),At=Te(.012,.04,Vt-y(G)*1.2);let I=0,E=null;for(let ft=0;ft<lt.feats.length;ft++){const it=s.feats[lt.feats[ft]],Nt=G-it.s0;if(Nt<0||Nt>it.len)continue;if(it.kind==="roots"){E=it;continue}if(it.kind==="rocks"||it.kind==="mud"||it.kind==="log"||it.lipAt!==void 0&&Nt<=it.lipAt+.05)continue;const Ct=Math.max(0,Nt-.4),Lt=Math.min(it.len,Nt+.4);if(Lt-Ct<.1)continue;const rt=(it.height(Ct,0,nt.x,nt.z)-it.height(Lt,0,nt.x,nt.z))/(Lt-Ct);I=Math.max(I,Te(.05,.28,rt)*(it.kind==="rollers"?.5:1))}const j=e(nt.x+nt.rx*_t*Z,nt.z+nt.rz*_t*Z).surface;b.push({s:G,surface:j===t.offTrailSurface?"dirt":j,lip:tt,land:I,damp:St,brake:At,roots:E});const ht=Math.floor(G/1.25);for(let ft=0;ft<c;ft++){const it=l[ft][0],Nt=l[ft][1],Ct=l[ft][2];let Lt,rt=0;if(Nt===0){const vt=it*Ct;Lt=_t*(vt+Z*(1-vt*vt))}else if(Nt===1){const vt=Oi(G*.42+it*31.7,5.5+it)*.65+Ft(ht*1.9,it*3.3)*.35;Lt=it*(_t-.04+.34*vt)}else if(Nt===2){const vt=Oi(G*.3+11,it*9.1)*.6+Ft(ht*.77,it*7.9+2)*.4;Lt=it*(_t+.5+.55*vt)}else Lt=it*(_t+Ct),Nt===4&&(rt=-.75);const K=nt.x+nt.rx*Lt,dt=nt.z+nt.rz*Lt,Mt=k*c+ft;m[Mt]=K,v[Mt]=e(K,dt).height+rt,p[Mt]=dt,g[Mt]=Lt}}const S=new Tt(h.dirt),w=new Tt(h.dirtDark),T=new Tt(h.dirtLight),_=new Tt(h.mud),M=new Tt(h.trailRock),A=new Tt(10119996),z=S.clone().lerp(w,.6),F=_.clone().lerp(w,.5),V=T.clone().lerp(new Tt(12165240),.5),B=new Tt(t.skyHorizon),N=new Tt,H=(k,G,nt,lt,_t,tt,Z,L)=>{const yt=Ft(nt*3.17+1.3,_t*2.71),ct=Ft(nt*1.13-7,_t*4.9+2);if(G>=5){n(nt,_t,lt,i(nt,_t),L),L.multiplyScalar(.94+Ft(nt*.37,_t*.53)*.12),G===5?(N.copy(z),k.surface==="mud"?N.lerp(_,.5):k.surface==="rock"&&N.lerp(M,.35),L.lerpColors(N,L,ct>.85?.85:.1+.3*yt)):G===6&&L.lerp(z,.06+.2*yt*yt).lerp(T,.07);return}if(k.surface==="wood"){L.copy(A).multiplyScalar(.9+.2*Ft(Math.floor(Z/.6),4.2));return}if(k.surface==="rock")L.copy(M).multiplyScalar(.8+yt*.42),ct<.2?L.lerp(w,.5):ct>.86&&L.lerp(T,.3),G===4&&L.lerp(S,.4);else if(k.surface==="mud")L.copy(_).multiplyScalar(.9+yt*.2),G===0?L.multiplyScalar(.8):G===1&&ct>.5&&L.multiplyScalar(.86),G<=3&&yt>.74&&L.lerp(B,.05),G===4?L.lerp(S,.45):G===3&&L.lerp(S,.15);else{if(L.copy(S),G===0)L.lerp(w,.26+.2*Oi(Z*.21,3.3));else if(G===1){const bt=Oi(Z*.11+(tt>0?40:0),8.8)>.56?.2:0;L.lerp(w,.08+bt)}else G===2?L.lerp(T,.14+yt*.08):G===3?L.lerp(T,.34+yt*.14):(L.lerp(T,.5+yt*.22),ct<.14?L.lerp(z,.6):ct>.9&&(n(nt,_t,lt,i(nt,_t),N),L.lerp(N,.7)));if(k.roots){const bt=k.roots;bt.height(Ee(Z-bt.s0,0,bt.len),tt,nt,_t)>bt.peak*.22?L.lerp(V,.8).multiplyScalar(.95+yt*.16):L.lerp(w,.34)}k.damp>0&&L.lerp(F,k.damp*(G<=2?.5:.26)),k.brake>0&&G<=2&&(Math.sin(Z*2.513)>0?G<=1&&L.lerp(w,k.brake*.24):L.lerp(T,k.brake*(G===2?.1:.2))),L.multiplyScalar(.96+yt*.09)}k.land>0&&L.lerp(w,k.land*(G<=1?.5:G<=3?.34:.14)),k.lip>0&&L.lerp(T,k.lip*.74).multiplyScalar(1+k.lip*.06)},O=(d-1)*(c-1),$=new Float32Array(O*18),q=new Float32Array(O*18),et=new Tt;let pt=0;const xt=(k,G,nt,lt,_t)=>{const tt=b[lt],Z=(m[k]+m[G]+m[nt])/3,L=(v[k]+v[G]+v[nt])/3,yt=(p[k]+p[G]+p[nt])/3,ct=(g[k]+g[G]+g[nt])/3,bt=(a[Math.floor(k/c)]+a[Math.floor(G/c)]+a[Math.floor(nt/c)])/3;H(tt,_t,Z,L,yt,ct,bt,et);const St=[k,G,nt];for(let Vt=0;Vt<3;Vt++){const At=St[Vt];$[pt]=m[At],$[pt+1]=v[At],$[pt+2]=p[At],q[pt]=et.r,q[pt+1]=et.g,q[pt+2]=et.b,pt+=3}};for(let k=0;k<d-1;k++)for(let G=0;G<c-1;G++){const nt=k*c+G,lt=nt+1,_t=nt+c,tt=_t+1,Z=G>=u?G-u:u-1-G;k+G&1?(xt(nt,tt,_t,k+1,Z),xt(nt,lt,tt,k,Z)):(xt(nt,lt,_t,k,Z),xt(lt,tt,_t,k+1,Z))}const U=new be;U.setAttribute("position",new Ue($,3)),U.setAttribute("color",new Ue(q,3)),U.computeVertexNormals();const X=new Ce({vertexColors:!0,roughness:.94,metalness:0,flatShading:!0,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-6}),Q=new Kt(U,X);return Q.receiveShadow=!0,Q.matrixAutoUpdate=!1,Q}function q2(s,t,e,n,i){const o=e.minX-760,l=e.minZ-760,c=Math.ceil((e.maxX-e.minX+760*2)/26),u=Math.ceil((e.maxZ-e.minZ+760*2)/26),f=c+1,h=new Float32Array(f*(u+1)),d=new Float32Array(f*(u+1)),m=new Float32Array(f*(u+1)),v=new Uint8Array(f*(u+1)),p=s.terrain;for(let T=0;T<=u;T++)for(let _=0;_<=c;_++){const M=T*f+_,A=o+_*26+(Ft(_+t,T)-.5)*26*.55,z=l+T*26+(Ft(_,T-t)-.5)*26*.55;d[M]=A,m[M]=z;const F=Math.max(e.minX-A,A-e.maxX,e.minZ-z,z-e.maxZ);let V=n(Ee(A,e.minX-400,e.maxX+400),Ee(z,e.minZ-400,e.maxZ+400));const B=Te(0,520,F);V+=p.farRelief*B*(Er(A+t*5,z,420,5)-.32)*2.2,V+=p.farRise*B*B,F<-26?(v[M]=1,V-=14):V-=2.2,h[M]=V}const g=[],b=[],x=new Tt,y=new Tt(s.fogColor),C=(T,_,M)=>{if(v[T]&&v[_]&&v[M])return;const A=(d[T]+d[_]+d[M])/3,z=(m[T]+m[_]+m[M])/3,F=h[_]-h[T],V=h[M]-h[T],B=d[_]-d[T],N=m[_]-m[T],H=d[M]-d[T],O=m[M]-m[T],$=F*O-N*V,q=N*H-B*O,et=B*V-F*H,pt=Math.hypot($,et)/Math.max(1e-5,Math.abs(q));i(A,z,(h[T]+h[_]+h[M])/3,pt*.8,x);const xt=Math.max(e.minX-A,A-e.maxX,e.minZ-z,z-e.maxZ);x.lerp(y,Te(120,760,xt)*.35);const U=.93+Ft(A*.11,z*.13)*.14;for(const X of[T,_,M])g.push(d[X],h[X],m[X]),b.push(x.r*U,x.g*U,x.b*U)};for(let T=0;T<u;T++)for(let _=0;_<c;_++){const M=T*f+_,A=M+1,z=M+f,F=z+1;_+T&1?(C(M,z,F),C(M,F,A)):(C(M,z,A),C(A,z,F))}const S=new be;S.setAttribute("position",new ee(g,3)),S.setAttribute("color",new ee(b,3)),S.computeVertexNormals();const w=new Kt(S,new Ce({vertexColors:!0,roughness:1,metalness:0,flatShading:!0}));return w.matrixAutoUpdate=!1,w}const $2={coast:{skyTop:2782418,skyMid:8700144,skyHorizon:14479610,sunDir:[-.42,.7,.44],sunColor:16774364,sunIntensity:3,sunDisc:16777215,hemiSky:12573951,hemiGround:9079906,hemiIntensity:1.78,fogColor:13494004,fogNear:130,fogFar:1300,exposure:1.08,cloudColor:16777215,cloudShade:12900586,cloudCount:13,peaks:{color:7311272,snow:null,height:130,mesa:!0,haze:.66},offTrailSurface:"grass",palette:{ground:[6591034,7905859,9219660,10532950],dry:[12628582,11378520,13615738],dryAmount:.6,rock:[13617334,14736072,11972252,15459798],dirt:12883298,dirtDark:8673583,dirtLight:15255702,mud:5916208,trailRock:12432804},terrain:{noiseAmp:2.8,noiseScale:140,detailAmp:.5,wallAmp:-58,wallStart:22,wallEnd:78,rockSlope:.4,farRelief:30,farRise:-95},trees:[{kind:"pine",weight:2,tint:[3828282,4552004]},{kind:"snag",weight:1,tint:[11576720,10129276]}],treeDensity:.1,groveScale:60,groveBias:.5,understory:[{kind:"bush",weight:4,tint:[5012014,5933106,13481006,14468668,4353068]},{kind:"juniper",weight:1,tint:[4877882,5667392]},{kind:"sage",weight:1.6,tint:[9071260,10123434,8030810]}],understoryDensity:.85,rockTint:[13288112,14472902,11577494],rockDensity:.6,boulderDensity:.25,grassTint:[8825416,10270802,12107876,13617272],grassDensity:1,flowerColors:[15902664,16183780,16766023,15238320],flowerDensity:.75,water:{level:-5,color:2064040},accent:16732216,motes:{color:16777215,count:260,size:.05,drift:[1.8,.1,.6],opacity:.5},birds:9,ambience:{wind:.9,tone:560,birdsong:.5}},winter:{skyTop:4878506,skyMid:11058907,skyHorizon:16768182,sunDir:[.56,.25,-.5],sunColor:16765088,sunIntensity:2.6,sunDisc:16773334,hemiSky:11717375,hemiGround:8884650,hemiIntensity:1.52,fogColor:13030374,fogNear:32,fogFar:440,exposure:1.02,cloudColor:15922426,cloudShade:11122124,cloudCount:16,peaks:{color:6978716,snow:16054268,height:380,mesa:!1,haze:.6},offTrailSurface:"grass",palette:{ground:[13030632,13950958,14739956,15462648],dry:[11584220,12372706],dryAmount:.6,rock:[5199716,6515834,4080976],dirt:8162728,dirtDark:6707276,dirtLight:10662858,mud:5528680,trailRock:6845056},terrain:{noiseAmp:4,noiseScale:95,detailAmp:.7,wallAmp:26,wallStart:38,wallEnd:80,rockSlope:.72,farRelief:70,farRise:45},trees:[{kind:"fir",weight:6,tint:[6064764,8364954,10139828,12373970,4880488]},{kind:"pine",weight:3,tint:[6984836,9416872,12900058]},{kind:"snag",weight:.6,tint:[9076856,10261644]}],treeDensity:.85,groveScale:65,groveBias:-.3,understory:[{kind:"bush",weight:1,tint:[13622248,11123915,8362644,14673904]}],understoryDensity:.5,rockTint:[5923440,7239558,13950698],rockDensity:.45,boulderDensity:.25,grassTint:[12101752,11049064,13156512],grassDensity:.22,flowerColors:[16777215],flowerDensity:0,water:{level:-6,color:10798298},accent:11554047,motes:{color:16777215,count:700,size:.085,drift:[.5,-1.5,.25],opacity:.9},birds:2,ambience:{wind:.6,tone:480,birdsong:.15}}},su={meadow:{skyTop:4025796,skyMid:10273770,skyHorizon:16768174,sunDir:[-.62,.36,.5],sunColor:16767398,sunIntensity:3.1,sunDisc:16773583,hemiSky:12375807,hemiGround:9075278,hemiIntensity:1.66,fogColor:15783604,fogNear:70,fogFar:880,exposure:1.12,cloudColor:16774114,cloudShade:14858652,cloudCount:14,peaks:{color:8227494,snow:16643050,height:420,mesa:!1,haze:.5},offTrailSurface:"grass",palette:{ground:[5012010,6262577,7841338,9680968],dry:[12168533,10852424],dryAmount:.6,rock:[8090732,9800832,11313812],dirt:11106892,dirtDark:7293483,dirtLight:13475948,mud:4928547,trailRock:9209728},terrain:{noiseAmp:3.2,noiseScale:120,detailAmp:.5,wallAmp:34,wallStart:42,wallEnd:80,rockSlope:.62,snowLine:108,farRelief:90,farRise:60},trees:[{kind:"pine",weight:5,tint:[3107381,3897916,2776115]},{kind:"fir",weight:3,tint:[2382388,3107388]},{kind:"larch",weight:2,tint:[14263610,13208876,14924106]},{kind:"birch",weight:1.5,tint:[9417284,11059274,14072126]}],treeDensity:.62,groveScale:95,groveBias:.12,understory:[{kind:"bush",weight:1,tint:[5212726,6986300,4160052]}],understoryDensity:.35,rockTint:[9275520,10722192,7828334],rockDensity:.3,boulderDensity:.1,grassTint:[7317050,9091140,10929234,12764250],grassDensity:1,flowerColors:[16766023,16183780,15167313,8038399,15902664],flowerDensity:1,water:{level:-9,color:4165552},accent:16747050,motes:{color:16773808,count:340,size:.055,drift:[.5,.12,.25],opacity:.6},birds:7,ambience:{wind:.45,tone:420,birdsong:1.6}},mesa:{skyTop:2898562,skyMid:11565734,skyHorizon:16753502,sunDir:[.55,.26,.62],sunColor:16757370,sunIntensity:3.3,sunDisc:16769712,hemiSky:11122416,hemiGround:11037256,hemiIntensity:1.57,fogColor:15906186,fogNear:90,fogFar:1e3,exposure:1.12,cloudColor:16767424,cloudShade:14256760,cloudCount:9,peaks:{color:11884858,snow:null,height:300,mesa:!0,haze:.55},offTrailSurface:"dirt",palette:{ground:[11558712,12414018,13204044,12743752],dry:[9411166,8161876],dryAmount:.42,rock:[10240809,12081718,8533279,13201221],dirt:15318416,dirtDark:10114610,dirtLight:16309432,mud:8014384,trailRock:11561544},terrain:{noiseAmp:2.6,noiseScale:150,detailAmp:.45,wallAmp:-26,wallStart:40,wallEnd:78,rockSlope:.45,farRelief:70,farRise:-30},trees:[{kind:"juniper",weight:5,tint:[5204794,6126146,4481082]},{kind:"snag",weight:1.2,tint:[11573890,10126444]}],treeDensity:.26,groveScale:70,groveBias:.2,understory:[{kind:"sage",weight:4,tint:[9412724,8228968,10661504]},{kind:"yucca",weight:1.4,tint:[8034898,9087068]}],understoryDensity:.7,rockTint:[11884858,10240809,13201221],rockDensity:.5,boulderDensity:.3,grassTint:[13217898,12098650,11053160],grassDensity:.4,flowerColors:[16766023,16747100,15918792],flowerDensity:.25,accent:3461312,motes:{color:16763024,count:300,size:.07,drift:[1.6,.05,.5],opacity:.6},birds:4,ambience:{wind:.8,tone:620,birdsong:.25}},forest:{skyTop:7183016,skyMid:11127238,skyHorizon:14412252,sunDir:[.4,.62,-.45],sunColor:16773583,sunIntensity:2.6,sunDisc:16776168,hemiSky:12180687,hemiGround:4872762,hemiIntensity:1.75,fogColor:11849664,fogNear:26,fogFar:340,exposure:1.15,cloudColor:16054514,cloudShade:12571336,cloudCount:18,peaks:{color:4877922,snow:null,height:260,mesa:!1,haze:.72},offTrailSurface:"grass",palette:{ground:[3037740,3893810,5012024,5933122],dry:[7035190,5916972,8022080],dryAmount:.75,rock:[5660762,7042412,4476232],dirt:7558457,dirtDark:4534559,dirtLight:9399882,mud:3811868,trailRock:6976108},terrain:{noiseAmp:4.2,noiseScale:90,detailAmp:.7,wallAmp:24,wallStart:36,wallEnd:80,rockSlope:.75,farRelief:60,farRise:40},trees:[{kind:"fir",weight:6,tint:[2051891,2513464,1721389]},{kind:"pine",weight:3,tint:[2776886,2314799]},{kind:"snag",weight:.5,tint:[8022616]},{kind:"birch",weight:1,tint:[6986302,8235846]}],treeDensity:.95,groveScale:60,groveBias:-.5,understory:[{kind:"fern",weight:5,tint:[5214010,6266948,4160052]},{kind:"bush",weight:1.5,tint:[3829300,3104560]}],understoryDensity:1,rockTint:[6122076,7306344,5003852],rockDensity:.55,boulderDensity:.25,grassTint:[5212726,6265406,4160050],grassDensity:.7,flowerColors:[16183780,14272767,16769162],flowerDensity:.3,water:{level:-6,color:3960678},accent:16763196,motes:{color:15138768,count:420,size:.055,drift:[.15,-.22,.1],opacity:.55},birds:3,ambience:{wind:.3,tone:300,birdsong:2.4}},quarry:{skyTop:2385608,skyMid:8369386,skyHorizon:13625079,sunDir:[.35,.78,.5],sunColor:16774882,sunIntensity:3,sunDisc:16777215,hemiSky:12573951,hemiGround:6974050,hemiIntensity:1.84,fogColor:13230320,fogNear:110,fogFar:1050,exposure:1.08,cloudColor:16777215,cloudShade:13031142,cloudCount:20,peaks:{color:6715530,snow:null,height:240,mesa:!1,haze:.5},offTrailSurface:"rock",palette:{ground:[7109202,8226906,9213030,8028768],dry:[10131084,8815483,11052186],dryAmount:.85,rock:[5397610,6713470,4278614,8029330],dirt:10721412,dirtDark:7300954,dirtLight:12432287,mud:5196354,trailRock:7305606},terrain:{noiseAmp:3.6,noiseScale:110,detailAmp:.9,wallAmp:30,wallStart:34,wallEnd:76,rockSlope:.36,farRelief:55,farRise:30},trees:[{kind:"birch",weight:4,tint:[8826954,10272852,12894282]},{kind:"pine",weight:3,tint:[3501628,2908214]},{kind:"snag",weight:.6,tint:[9075820]}],treeDensity:.4,groveScale:75,groveBias:.28,understory:[{kind:"bush",weight:1,tint:[6261310,8034888]}],understoryDensity:.45,rockTint:[5923954,7108228,4871008],rockDensity:.85,boulderDensity:.5,grassTint:[9083476,10135646,11579498],grassDensity:.5,flowerColors:[16766023,16183780,11832575],flowerDensity:.45,water:{level:-5,color:3112847},accent:16734794,motes:{color:15791352,count:220,size:.06,drift:[.8,.04,.3],opacity:.5},birds:6,ambience:{wind:.55,tone:520,birdsong:.9}},autumn:{skyTop:4155046,skyMid:12891816,skyHorizon:16765594,sunDir:[.52,.3,-.56],sunColor:16763020,sunIntensity:3.2,sunDisc:16773328,hemiSky:12767472,hemiGround:9069112,hemiIntensity:1.7,fogColor:15517596,fogNear:38,fogFar:560,exposure:1.12,cloudColor:16771535,cloudShade:14064768,cloudCount:11,peaks:{color:9071192,snow:null,height:300,mesa:!1,haze:.6},offTrailSurface:"grass",palette:{ground:[7040812,8157744,9273908,6055980],dry:[12153900,10902054,13208886,9717802],dryAmount:.85,rock:[6971992,8550764,5524806],dirt:9397048,dirtDark:5716256,dirtLight:11568208,mud:4074010,trailRock:8024680},terrain:{noiseAmp:4,noiseScale:100,detailAmp:.7,wallAmp:26,wallStart:38,wallEnd:80,rockSlope:.7,farRelief:70,farRise:45},trees:[{kind:"birch",weight:5,tint:[14850604,14251050,12929574,15317306,12073508]},{kind:"larch",weight:3,tint:[14657845,13602602,15253324]},{kind:"fir",weight:2.2,tint:[2381114,2908224]},{kind:"snag",weight:.5,tint:[9074274]}],treeDensity:.82,groveScale:70,groveBias:-.22,understory:[{kind:"bush",weight:3,tint:[11883562,13203502,9075246]},{kind:"fern",weight:3,tint:[11044910,12753460,8026672]}],understoryDensity:.8,rockTint:[7300956,8748144,5919562],rockDensity:.45,boulderDensity:.2,grassTint:[10129464,11901500,13215302],grassDensity:.7,flowerColors:[15317306,14251050,12929574],flowerDensity:.5,water:{level:-7,color:3107442},accent:3524848,motes:{color:15770172,count:460,size:.1,drift:[.7,-.75,.3],opacity:.85},birds:5,ambience:{wind:.5,tone:380,birdsong:.9}},night:{skyTop:264214,skyMid:792630,skyHorizon:2241630,sunDir:[-.34,.4,.85],sunColor:11059455,sunIntensity:1.9,sunDisc:15922687,hemiSky:5929160,hemiGround:1975862,hemiIntensity:1.35,fogColor:1186872,fogNear:50,fogFar:620,exposure:1.18,cloudColor:2108498,cloudShade:923184,cloudCount:5,peaks:{color:1713734,snow:9347798,height:380,mesa:!1,haze:.35},offTrailSurface:"grass",palette:{ground:[4615740,5406783,6195782,4088376],dry:[8157772,6974020],dryAmount:.5,rock:[6976132,8424092,5660784],dirt:13215100,dirtDark:9071178,dirtLight:15124640,mud:4864040,trailRock:8423572},terrain:{noiseAmp:3,noiseScale:130,detailAmp:.5,wallAmp:30,wallStart:44,wallEnd:80,rockSlope:.6,farRelief:80,farRise:50},trees:[{kind:"pine",weight:5,tint:[3107388,3700804,2776118]},{kind:"fir",weight:3,tint:[2382392,3107394]},{kind:"snag",weight:.4,tint:[9077880]}],treeDensity:.6,groveScale:85,groveBias:.05,understory:[{kind:"bush",weight:1,tint:[4487228,5408324]}],understoryDensity:.4,rockTint:[7502476,9081508,6186614],rockDensity:.4,boulderDensity:.2,grassTint:[5933636,6986316,8038486],grassDensity:.8,flowerColors:[15397119,12110079],flowerDensity:.3,water:{level:-8,color:1849958},accent:16732064,motes:{color:14221162,count:300,size:.085,drift:[.12,.05,.1],opacity:.95},birds:0,ambience:{wind:.35,tone:260,birdsong:0},night:{stars:1,lantern:16761962,lamp:16773330}},alpine:{skyTop:2373756,skyMid:10915012,skyHorizon:16760732,sunDir:[.7,.2,.52],sunColor:16762010,sunIntensity:3.2,sunDisc:16773336,hemiSky:11123186,hemiGround:8024708,hemiIntensity:1.75,fogColor:15319744,fogNear:140,fogFar:1400,exposure:1.12,cloudColor:16770778,cloudShade:13081268,cloudCount:12,peaks:{color:6976150,snow:16773354,height:620,mesa:!1,haze:.42},offTrailSurface:"grass",palette:{ground:[6715466,8030290,9081952,10132070],dry:[10919020,9734238],dryAmount:.7,rock:[7633542,9344160,5922924,10659504],snow:16184310,dirt:9402980,dirtDark:6246208,dirtLight:11245180,mud:4536366,trailRock:8752022},terrain:{noiseAmp:4.5,noiseScale:130,detailAmp:1,wallAmp:-44,wallStart:26,wallEnd:80,rockSlope:.4,snowLine:112,farRelief:150,farRise:-70},trees:[{kind:"pine",weight:3,tint:[3104570,3828288]},{kind:"snag",weight:1,tint:[10129284]}],treeDensity:.14,groveScale:60,groveBias:.42,understory:[{kind:"bush",weight:1,tint:[6978116,8029770]}],understoryDensity:.3,rockTint:[8159886,9607332,6580854],rockDensity:1,boulderDensity:.6,grassTint:[9082452,10134110,11709034],grassDensity:.55,flowerColors:[16183780,11832575,16766023,8038399],flowerDensity:.5,accent:16765500,motes:{color:16777215,count:520,size:.07,drift:[1.4,-1.1,.4],opacity:.8},birds:3,ambience:{wind:1,tone:760,birdsong:.1}}};Object.assign(su,$2);const ls=Math.PI/180;function Kh(s,t){const e=t*ls,n=Math.max(9.2,s/(1-Math.cos(e))),i=Math.min(s,n*(1-Math.cos(e))),r=Math.sqrt(Math.max(.01,2*n*i-i*i)),a=i>1e-4?s/i:1;return{len:r,f:o=>{const l=Ee(o,0,r);return(n-Math.sqrt(Math.max(0,n*n-l*l)))*a}}}function $o(s,t){const e=t*ls;let n=3.1,i=11.5;const r=(n+i)*(1-Math.cos(e));let a=0;if(r>s){const h=s/r;n*=h,i*=h}else a=(s-r)/Math.tan(e);const o=n*Math.sin(e),l=i*Math.sin(e),c=o+a+l,u=s-n*(1-Math.cos(e)),f=u-a*Math.tan(e);return{len:c,breaks:[o,o+a],f:h=>{if(h<=0)return s;if(h<o)return s-(n-Math.sqrt(Math.max(0,n*n-h*h)));if(h<o+a)return u-(h-o)*Math.tan(e);if(h<c){const d=c-h;return Math.min(f,i-Math.sqrt(Math.max(0,i*i-d*d)))}return 0}}}function zn(s,t,e){const n=[],i=Math.max(1,Math.ceil((t-s)/e));for(let r=0;r<=i;r++)n.push(s+(t-s)*r/i);return n}class xi{constructor(t){R(this,"segs",[]);R(this,"feats",[]);R(this,"markers",[]);R(this,"cursor",0);R(this,"cur");R(this,"start");this.start={x:t.x??0,z:t.z??0,y:t.y,heading:(t.heading??0)*ls},this.cur={grade:-.06,width:t.width??4.6,berm:"auto",sideSlope:0,surface:"dirt"}}get s(){return this.cursor}seg(t,e={}){return e.grade!==void 0&&(this.cur.grade=e.grade),e.width!==void 0&&(this.cur.width=e.width),e.sideSlope!==void 0&&(this.cur.sideSlope=e.sideSlope),e.surface!==void 0&&(this.cur.surface=e.surface),this.segs.push({len:t,turn:(e.turn??0)*ls,grade:this.cur.grade,width:this.cur.width,berm:e.berm??"auto",sideSlope:this.cur.sideSlope,surface:this.cur.surface}),this.cursor+=t,this}addFeature(t,e){const n=this.cursor;return this.feats.push({...t,s0:n}),this.seg(t.len,{...e,turn:e.turn??0,berm:e.berm??0})}rollers(t,e,n,i={}){const r=t*n;return this.addFeature({kind:"rollers",len:r,height:a=>e*.5*(1-Math.cos(2*Math.PI*a/n)),breaks:zn(0,r,n/10),peak:e,label:"Rollers"},i)}table(t,e={}){const n=e.lip??30,i=Kh(t,n),r=e.deck??6.2,a=t*.9,o=$o(a,e.land??29),l=i.len+r+o.len,c=e.grade!==void 0?Math.min(e.grade,-.065):Math.min(this.cur.grade,-.07);return this.addFeature({kind:"table",len:l,height:u=>{if(u<i.len)return i.f(u);if(u<i.len+r){const f=(u-i.len)/r,h=Math.sin(Math.PI*f);return t+(a-t)*f-t*.36*h}return o.f(u-i.len-r)},breaks:[...zn(0,i.len,.45),...zn(i.len,i.len+r,.9),...o.breaks.map(u=>i.len+r+u),...zn(i.len+r,l,.75)],lipAt:i.len,peak:t,label:"Tabletop"},{...e,grade:c})}double(t,e,n={}){const i=Kh(t,n.lip??31),r=n.landH??t*.94,a=t/Math.tan(66*ls),o=r>0?r/Math.tan(56*ls):0,l=r>0?$o(r,n.land??30):{len:0,f:()=>0,breaks:[]},c=Math.max(e,a+o+.6),u=i.len+c,f=u+l.len+.5,h=n.grade!==void 0?Math.min(n.grade,-.07):Math.min(this.cur.grade,-.075);return this.addFeature({kind:"double",len:f,height:d=>d<i.len?i.f(d):d<i.len+a?t*(1-(d-i.len)/a):d<u-o?0:d<u?r*(1-(u-d)/Math.max(.001,o)):l.f(d-u),breaks:[...zn(0,i.len,.45),i.len+.02,i.len+a,u-o,u,...l.breaks.map(d=>u+d),...zn(u,u+l.len,.75)],lipAt:i.len,peak:Math.max(t,r),label:r>0?"Gap Jump":"Kicker"},{...n,grade:h})}ledge(t,e={}){const n=e.buildLen??9,i=e.flat??2.5,r=n+i,a=r+.3;return this.addFeature({kind:"ledge",len:a,height:o=>{if(o<n){const l=o/n;return t*l*l*(3-2*l)}return o<r?t:t*Math.max(0,1-(o-r)/.18)},breaks:[...zn(0,n,1),r,r+.18],lipAt:r,peak:t,label:"Drop"},e)}rocks(t,e=.16,n={}){return this.addFeature({kind:"rocks",len:t,surface:"rock",height:(i,r,a,o)=>{const l=Math.min(1,i/2,(t-i)/2),c=Oi(a*.85,o*.85)*.65+Oi(a*2.1+9,o*2.1)*.35;return Math.max(0,l)*e*(c*2-.55)},breaks:zn(0,t,.55),peak:e,label:"Rock Garden"},n)}roots(t,e=.09,n={}){return this.addFeature({kind:"roots",len:t,height:(i,r)=>{const a=Math.min(1,i/1.5,(t-i)/1.5),o=Math.max(0,Math.sin(i*2.4+r*.55+Math.sin(r*.9)*.8));return Math.max(0,a)*e*o*o*o*o},breaks:zn(0,t,.33),peak:e,label:"Roots"},n)}mud(t,e={}){return this.addFeature({kind:"mud",len:t,surface:"mud",height:(n,i)=>{const r=Math.min(1,n/2.5,(t-n)/2.5);return-.1*Math.max(0,r)*Math.max(0,1-i*i/9)},breaks:zn(0,t,1.2),peak:0,label:"Mud"},e)}log(t,e={}){const n=t/2,i=e.side??1,a=this.cur.width/2-1.45;return this.mark("log",{at:n,height:t,side:i,edge:a,label:`${Math.round(t*100)} cm log`}),this.addFeature({kind:"log",len:t,surface:"wood",height:(o,l)=>{const c=l*i-a;if(c>.12)return 0;const u=n+Math.sqrt(Math.max(0,n*n-(o-n)*(o-n)));return c>-.12?u*(.5-c/.24):u},breaks:zn(0,t,t/6),peak:t,label:`${Math.round(t*100)} cm log`},e)}mound(t,e={}){const n=t/Math.tan(58*ls),i=$o(t,e.land??28),r=n+i.len+.4;return this.addFeature({kind:"mound",len:r,height:a=>a<n?t*a/n:i.f(a-n),breaks:[n,...i.breaks.map(a=>n+a),...zn(n,n+i.len,.9)],peak:t,label:"Landing"},e)}bridge(t,e,n={}){return this.mark("bridge",{at:t/2,len:t,h:e,deckW:n.deck??2.6,rampIn:n.rampIn??Math.max(5,e*5),rampOut:n.rampOut??Math.max(5,e*5)}),this.seg(t,{...n,berm:0})}woodKicker(t,e,n={}){return this.mark("kicker",{at:t/2,len:t,lip:e,deckW:n.deck??3.4}),this.seg(t,{...n,berm:0})}mark(t,e={}){const n={};for(const i of Object.keys(e)){const r=e[i];typeof r=="number"&&i!=="lat"&&i!=="up"&&i!=="at"&&(n[i]=r)}return this.markers.push({kind:t,s:this.cursor+(e.at??0),lat:e.lat??0,up:e.up??0,label:e.label??"",data:n}),this}checkpoint(t=""){return this.mark("checkpoint",{label:t})}finish(){return this.mark("finish",{label:"FINISH"})}build(){const e=this.cursor,n=Math.max(8,Math.round(e/1)),i=new Float32Array(n+1),r=new Float32Array(n+1),a=new Float32Array(n+1),o=new Float32Array(n+1),l=new Uint8Array(n+1),c=new Float32Array(n+1),u=[];let f=0,h=0;for(let _=0;_<=n;_++){const M=_*1;for(;f<this.segs.length-1&&M>=h+this.segs[f].len;)h+=this.segs[f].len,f++;const A=this.segs[f];i[_]=A.turn/A.len,r[_]=A.grade,a[_]=A.width,c[_]=A.sideSlope,A.berm==="auto"?l[_]=1:o[_]=A.berm,u.push(A.surface)}const d=(_,M)=>{const A=new Float32Array(_.length);for(let z=0;z<_.length;z++){let F=0,V=0;for(let B=-M;B<=M;B++){const N=Ee(z+B,0,_.length-1),H=M+1-Math.abs(B);F+=_[N]*H,V+=H}A[z]=F/V}return A},m=d(i,3),v=d(r,5),p=d(a,6),g=d(c,12),b=new Float32Array(n+1);for(let _=0;_<=n;_++)if(l[_]){const M=Math.abs(m[_]),A=M<1/60?0:Ee(20*M-.28,0,2.1);b[_]=Math.sign(m[_])*A}else b[_]=o[_];const x=d(b,5),y=[];let C=this.start.x,S=this.start.y,w=this.start.z,T=this.start.heading;for(let _=0;_<=n;_++){const M=Math.sin(T),A=Math.cos(T);y.push({s:_*1,x:C,y:S,z:w,hx:M,hz:A,rx:-A,rz:M,grade:v[_],curv:m[_],halfW:p[_]*.5,berm:x[_],sideSlope:g[_],surface:u[_],feats:[]});const z=T+m[_]*1*.5;C+=Math.sin(z)*1,w+=Math.cos(z)*1,S+=v[_]*1,T+=m[_]*1}return this.feats.forEach((_,M)=>{const A=Math.max(0,Math.floor(_.s0/1)-1),z=Math.min(n,Math.ceil((_.s0+_.len)/1)+1);for(let F=A;F<=z;F++)y[F].feats.push(M)}),new Y2(y,this.feats,this.markers,1)}}class Y2{constructor(t,e,n,i){R(this,"length");R(this,"cell",10);R(this,"buckets",new Map);this.pts=t,this.feats=e,this.markers=n,this.ds=i,this.length=t[t.length-1].s;for(let r=0;r<t.length;r++){const a=this.key(Math.floor(t[r].x/this.cell),Math.floor(t[r].z/this.cell));let o=this.buckets.get(a);o||(o=[],this.buckets.set(a,o)),o.push(r)}}key(t,e){return(t+4096)*8192+(e+4096)}forEachNear(t,e,n,i){const r=Math.ceil(n/this.cell),a=Math.floor(t/this.cell),o=Math.floor(e/this.cell);for(let l=-r;l<=r;l++)for(let c=-r;c<=r;c++){const u=this.buckets.get(this.key(a+l,o+c));if(u)for(let f=0;f<u.length;f++)i(u[f])}}locate(t,e,n=20){const i=Math.ceil(n/this.cell),r=Math.floor(t/this.cell),a=Math.floor(e/this.cell);let o=-1,l=1/0;for(let u=-i;u<=i;u++)for(let f=-i;f<=i;f++){const h=this.buckets.get(this.key(r+u,a+f));if(h)for(let d=0;d<h.length;d++){const m=this.pts[h[d]],v=t-m.x,p=e-m.z,g=v*v+p*p;g<l&&(l=g,o=h[d])}}if(o<0)return null;let c=null;for(const u of[o-1,o]){if(u<0||u>=this.pts.length-1)continue;const f=this.pts[u],h=this.pts[u+1],d=h.x-f.x,m=h.z-f.z,v=Ee(((t-f.x)*d+(e-f.z)*m)/(d*d+m*m),0,1),p=f.x+d*v,g=f.z+m*v,b=t-p,x=e-g,y=Math.hypot(b,x);if(!c||y<c.dist){const C=on(f.rx,h.rx,v),S=on(f.rz,h.rz,v);c={i:u,t:v,s:on(f.s,h.s,v),lat:b*C+x*S,dist:y}}}return c}halfWidthAt(t){return on(this.pts[t.i].halfW,this.pts[t.i+1].halfW,t.t)}heightAt(t,e,n){const i=this.pts[t.i],r=this.pts[t.i+1];let a=on(i.y,r.y,t.t);const o=on(i.berm,r.berm,t.t);if(Math.abs(o)>.02){const c=on(i.halfW,r.halfW,t.t),u=Ee((t.lat*Math.sign(o)/c+.35)/1.35,0,1.12);a+=Math.abs(o)*u*u}const l=i.feats;for(let c=0;c<l.length;c++){const u=this.feats[l[c]],f=t.s-u.s0;f<0||f>u.len||(a+=u.height(f,t.lat,e,n))}return a}surfaceAt(t){const e=this.pts[t.i];for(let n=0;n<e.feats.length;n++){const i=this.feats[e.feats[n]];if(!i.surface)continue;const r=t.s-i.s0;if(r>=0&&r<=i.len)return i.surface}return e.surface}poseAt(t,e=0){const n=Ee(t/this.ds,0,this.pts.length-1.0001),i=Math.floor(n),r=n-i,a=this.pts[i],o=this.pts[i+1],l=on(a.rx,o.rx,r),c=on(a.rz,o.rz,r);return{x:on(a.x,o.x,r)+l*e,y:on(a.y,o.y,r),z:on(a.z,o.z,r)+c*e,yaw:Math.atan2(on(a.hx,o.hx,r),on(a.hz,o.hz,r)),rx:l,rz:c,halfW:on(a.halfW,o.halfW,r),i}}}const Z2={headland:{theme:"coast",seed:97,build:()=>{const s=new xi({y:116,heading:0,width:4.2});return s.seg(12,{grade:-.01}),s.seg(26,{grade:-.2}),s.seg(44,{grade:-.07,sideSlope:.28}),s.rollers(3,.45,9,{grade:-.04}),s.seg(10,{grade:-.06}),s.seg(32,{turn:85,grade:-.06,sideSlope:.2}),s.mark("token",{label:"Clifftop Berm",lat:1.8,up:1.9,at:-16}),s.seg(14,{grade:-.07,sideSlope:0}),s.seg(30,{turn:-110,grade:-.06}),s.seg(12,{grade:-.07}),s.seg(28,{turn:80,grade:-.06}),s.seg(18,{grade:-.1}),s.table(2.05,{lip:30,deck:7,grade:-.08}),s.mark("token",{label:"Gull Table",lat:0,up:3.9,at:-11}),s.seg(24,{grade:-.07}),s.checkpoint("Split 1"),s.seg(40,{grade:-.07,sideSlope:-.3}),s.ledge(1.3,{grade:-.02,buildLen:9}),s.seg(22,{grade:-.17}),s.seg(32,{turn:-130,grade:-.06,sideSlope:-.15}),s.seg(12,{grade:-.05,sideSlope:0}),s.bridge(34,1.5,{grade:-.04,deck:3}),s.mark("token",{label:"Zawn Bridge",lat:0,up:3,at:-17}),s.seg(16,{grade:-.08}),s.rollers(4,.5,9.5,{grade:-.04}),s.seg(8,{grade:-.06}),s.seg(30,{turn:115,grade:-.06}),s.seg(18,{grade:-.1}),s.double(2.25,7.2,{lip:31,grade:-.08}),s.mark("token",{label:"Blowhole Gap",lat:0,up:4.3,at:-11}),s.seg(24,{grade:-.06}),s.checkpoint("Split 2"),s.seg(36,{grade:-.07,sideSlope:.26}),s.seg(30,{turn:-100,grade:-.06,sideSlope:.12}),s.seg(14,{grade:-.08,sideSlope:0}),s.ledge(1.6,{grade:-.02,buildLen:10}),s.seg(24,{grade:-.2}),s.seg(14,{grade:-.04}),s.seg(28,{turn:90,grade:-.06}),s.mark("token",{label:"Lookout Corner",lat:1.8,up:1.9,at:-14}),s.seg(18,{grade:-.1}),s.table(2.4,{lip:32,deck:7.4,grade:-.08}),s.seg(26,{grade:-.05}),s.seg(24,{turn:-50,grade:-.04}),s.seg(26,{grade:-.02,width:7}),s.finish(),s.seg(40,{grade:0,width:9}),s.build()}},whiteout:{theme:"winter",seed:113,build:()=>{const s=new xi({y:122,heading:0,width:3.4});return s.seg(12,{grade:-.01}),s.seg(24,{grade:-.18,sideSlope:.1}),s.roots(14,.08,{grade:-.07}),s.seg(26,{turn:-85,grade:-.07,sideSlope:-.18}),s.seg(12,{grade:-.06}),s.ledge(1.2,{grade:-.02,buildLen:8}),s.seg(22,{grade:-.16}),s.rocks(20,.15,{grade:-.1}),s.mark("token",{label:"Rime Garden",lat:1.1,up:1.4,at:-10}),s.seg(12,{grade:-.06}),s.seg(28,{turn:125,grade:-.07,sideSlope:.2}),s.mark("token",{label:"Cornice Berm",lat:1.6,up:1.9,at:-14}),s.seg(12,{grade:-.05}),s.bridge(30,1.5,{grade:-.05,deck:2.8}),s.mark("token",{label:"Frozen Beck",lat:0,up:3,at:-15}),s.seg(12,{grade:-.08}),s.checkpoint("Split 1"),s.seg(26,{turn:-100,grade:-.07,sideSlope:-.2}),s.seg(12,{grade:-.09}),s.woodKicker(5.8,29,{grade:-.04,deck:3.2}),s.mark("token",{label:"Powder Shot",lat:0,up:4.3,at:4.4}),s.seg(5.8,{grade:-.08}),s.mound(1.85,{grade:-.07,land:29}),s.seg(16,{grade:-.07}),s.roots(16,.09,{grade:-.08}),s.log(.3),s.seg(14,{grade:-.06}),s.seg(28,{turn:110,grade:-.07,sideSlope:.2}),s.seg(10,{grade:-.06}),s.rollers(3,.45,8,{grade:-.04}),s.seg(10,{grade:-.08}),s.ledge(1.8,{grade:-.02,buildLen:10}),s.seg(24,{grade:-.2}),s.seg(14,{grade:-.04}),s.checkpoint("Split 2"),s.seg(28,{turn:-120,grade:-.07,sideSlope:-.18}),s.rocks(20,.17,{grade:-.11}),s.seg(12,{grade:-.05}),s.bridge(22,1.8,{grade:-.02,deck:2.9,rampIn:10,rampOut:0}),s.seg(22,{grade:-.16}),s.seg(26,{turn:95,grade:-.07,sideSlope:.16}),s.seg(16,{grade:-.1}),s.table(2.15,{lip:30,deck:7,grade:-.08}),s.mark("token",{label:"Last Drift",lat:0,up:4,at:-11}),s.seg(18,{grade:-.07}),s.seg(22,{turn:-75,grade:-.07,sideSlope:-.14}),s.seg(10,{grade:-.06}),s.seg(22,{turn:70,grade:-.07,sideSlope:.14}),s.seg(10,{grade:-.06}),s.mud(16,{grade:-.03}),s.seg(10,{grade:-.07}),s.seg(24,{turn:-60,grade:-.05,sideSlope:0}),s.seg(24,{grade:-.02,width:6.5}),s.finish(),s.seg(38,{grade:0,width:8}),s.build()}}},K2={honey_run:{theme:"meadow",seed:3,build:()=>{const s=new xi({y:64,heading:0,width:4});return s.seg(12,{grade:-.01,width:4}),s.seg(20,{grade:-.17}),s.seg(40,{grade:-.04}),s.log(.15,{side:1}),s.seg(22),s.log(.25,{side:-1}),s.seg(24),s.log(.35,{side:1}),s.seg(20,{grade:-.05}),s.seg(30,{turn:70,grade:-.06}),s.seg(16,{grade:-.05}),s.rollers(4,.42,8.5,{grade:-.03}),s.mark("token",{label:"Roller Crest",lat:0,up:1.7,at:-13}),s.seg(10,{grade:-.05}),s.seg(34,{turn:-140,grade:-.06}),s.seg(18,{grade:-.1}),s.table(1.65,{lip:29,deck:5.8,grade:-.07}),s.mark("token",{label:"First Flight",lat:0,up:3.3,at:-9}),s.seg(24,{grade:-.06}),s.checkpoint("Split 1"),s.seg(32,{turn:130,grade:-.06}),s.mark("token",{label:"High on the Berm",lat:1.7,up:1.9,at:-16}),s.seg(14,{grade:-.06}),s.seg(30,{turn:-110,grade:-.06}),s.seg(22,{grade:-.11}),s.table(1.95,{lip:30,deck:6.4,grade:-.075}),s.mark("token",{label:"Meadow Air",lat:0,up:3.8,at:-10}),s.seg(20,{grade:-.06}),s.rollers(3,.5,9.5,{grade:-.03}),s.seg(8,{grade:-.05}),s.seg(28,{turn:100,grade:-.06}),s.ledge(.95,{grade:-.02,buildLen:8}),s.seg(20,{grade:-.14}),s.seg(28,{turn:-90,grade:-.06}),s.checkpoint("Split 2"),s.seg(22,{grade:-.11}),s.table(2.15,{lip:31,deck:6.8,grade:-.08}),s.mark("token",{label:"Last Table",lat:0,up:4.1,at:-11}),s.seg(30,{grade:-.05}),s.seg(26,{turn:40,grade:-.04}),s.seg(26,{grade:-.02,width:6}),s.finish(),s.seg(40,{grade:0,width:8}),s.build()}},red_mesa:{theme:"mesa",seed:17,build:()=>{const s=new xi({y:96,heading:0,width:4.8});return s.seg(12,{grade:-.01}),s.seg(28,{grade:-.24}),s.seg(18,{grade:-.09}),s.table(2.05,{lip:31,deck:7.2,grade:-.08}),s.seg(20,{grade:-.1}),s.table(2.35,{lip:32,deck:7.6,grade:-.085}),s.mark("token",{label:"Second Table",lat:0,up:4.3,at:-12}),s.seg(22,{grade:-.1}),s.double(2.15,7.2,{lip:32,grade:-.08}),s.mark("token",{label:"First Gap",lat:0,up:4.2,at:-11}),s.seg(22,{grade:-.07}),s.seg(30,{turn:105,grade:-.06}),s.seg(18,{grade:-.11}),s.rollers(3,.55,10,{grade:-.04}),s.seg(10,{grade:-.1}),s.table(2.55,{lip:33,deck:7.8,grade:-.085}),s.mark("token",{label:"Rim Shot",lat:0,up:4.8,at:-13}),s.seg(22,{grade:-.09}),s.checkpoint("Split 1"),s.double(2.35,7.6,{lip:32,grade:-.08}),s.seg(22,{grade:-.06}),s.seg(34,{turn:-150,grade:-.06}),s.mark("token",{label:"Hairpin High Line",lat:-2,up:2,at:-17}),s.seg(18,{grade:-.11}),s.ledge(1.8,{grade:-.02,buildLen:10}),s.seg(24,{grade:-.21}),s.seg(16,{grade:-.08}),s.double(2.7,8.2,{lip:33,grade:-.085}),s.mark("token",{label:"Canyon Gap",lat:0,up:5.2,at:-13}),s.seg(26,{grade:-.07}),s.seg(30,{turn:110,grade:-.06}),s.checkpoint("Split 2"),s.seg(16,{grade:-.11}),s.table(2.6,{lip:33,deck:7.8,grade:-.085}),s.seg(20,{grade:-.1}),s.double(2.3,7.4,{lip:32,grade:-.08}),s.seg(22,{grade:-.06}),s.seg(28,{turn:-65,grade:-.05}),s.seg(26,{grade:-.02,width:8}),s.finish(),s.seg(42,{grade:0,width:10}),s.build()}},mossback:{theme:"forest",seed:29,build:()=>{const s=new xi({y:78,heading:0,width:3.2});return s.seg(10,{grade:-.02}),s.seg(22,{grade:-.14,sideSlope:.12}),s.roots(14,.08,{grade:-.07}),s.seg(26,{turn:80,grade:-.07,sideSlope:.2}),s.seg(12,{grade:-.06}),s.bridge(30,1.4,{grade:-.05,deck:2.7}),s.mark("token",{label:"Ladder Bridge",lat:0,up:2.9,at:-14}),s.seg(10,{grade:-.07}),s.seg(30,{turn:-130,grade:-.07,sideSlope:-.18}),s.mud(18,{grade:-.03}),s.seg(14,{grade:-.08}),s.rocks(22,.15,{grade:-.1}),s.seg(12,{grade:-.06}),s.checkpoint("Split 1"),s.seg(28,{turn:120,grade:-.07,sideSlope:.22}),s.seg(10,{grade:-.05}),s.bridge(20,1.8,{grade:-.02,deck:2.8,rampIn:10,rampOut:0}),s.mark("token",{label:"Off the End",lat:0,up:2.4,at:4}),s.seg(22,{grade:-.16}),s.rollers(3,.45,8,{grade:-.04}),s.seg(26,{turn:-100,grade:-.07,sideSlope:-.2}),s.roots(16,.09,{grade:-.08}),s.log(.3),s.seg(14,{grade:-.09}),s.table(1.85,{lip:29,deck:6,grade:-.075}),s.mark("token",{label:"Forest Table",lat:0,up:3.4,at:-10}),s.seg(16,{grade:-.07}),s.seg(26,{turn:95,grade:-.07,sideSlope:.16}),s.checkpoint("Split 2"),s.mud(22,{grade:-.03}),s.mark("token",{label:"Bog Line",lat:-1.2,up:1.4,at:-11}),s.seg(12,{grade:-.1}),s.rocks(18,.17,{grade:-.11}),s.seg(12,{grade:-.08}),s.woodKicker(5.4,28,{grade:-.04,deck:3}),s.seg(5.6,{grade:-.08}),s.mound(1.65,{grade:-.07,land:28}),s.seg(14,{grade:-.07}),s.seg(26,{turn:-85,grade:-.07,sideSlope:-.14}),s.seg(11,{grade:-.06}),s.bridge(32,1.3,{grade:-.05,deck:2.6}),s.mark("token",{label:"Skinny",lat:0,up:2.8,at:-15}),s.seg(12,{grade:-.07}),s.ledge(1.2,{grade:-.02,buildLen:8}),s.seg(22,{grade:-.15}),s.seg(24,{turn:60,grade:-.05,sideSlope:0}),s.seg(22,{grade:-.02,width:6.5}),s.finish(),s.seg(36,{grade:0,width:8}),s.build()}},slate_works:{theme:"quarry",seed:41,build:()=>{const s=new xi({y:110,heading:0,width:4.8}),t=(e,n,i,r=0)=>{s.mark("token",{label:e,lat:n,up:i,at:r})};return s.seg(12,{grade:-.01}),t("Gatehouse",0,1.3,-4),s.seg(24,{grade:-.18}),s.seg(16,{grade:-.05}),s.ledge(1.3,{grade:-.02,buildLen:9}),t("First Bench",0,2.6,1.5),s.seg(22,{grade:-.17}),s.seg(30,{turn:95,grade:-.05}),t("High Line",2.6,1.8,-12),s.rocks(22,.16,{grade:-.09}),s.seg(14,{grade:-.08}),s.woodKicker(6.2,30,{grade:-.04,deck:3.6}),t("Scaffold Air",0,4.4,4.5),s.seg(6.2,{grade:-.085}),s.mound(2.15,{grade:-.07,land:30}),s.seg(18,{grade:-.07}),s.checkpoint("Split 1"),s.seg(34,{turn:-150,grade:-.05}),t("Crusher Corner",-2.8,1.5,-16),s.seg(14,{grade:-.08}),s.ledge(2.2,{grade:-.02,buildLen:11}),t("Second Bench",0,3.4,2),s.seg(26,{grade:-.24}),s.seg(14,{grade:-.08}),s.table(2.45,{lip:32,deck:7.8,grade:-.08}),t("Table Top",0,4.6,-12),s.seg(20,{grade:-.07}),s.seg(30,{turn:120,grade:-.05}),s.seg(11,{grade:-.05}),s.bridge(30,2.2,{grade:-.03,deck:3.2,rampIn:12,rampOut:0}),t("Gantry",0,3.6,-14),s.seg(26,{grade:-.2}),s.checkpoint("Split 2"),s.rollers(3,.55,10,{grade:-.03}),t("Pump House",2.2,1.6,-15),s.seg(12,{grade:-.1}),s.double(2.55,8.2,{lip:33,grade:-.08}),t("Slate Gap",0,4.9,-12),s.seg(22,{grade:-.06}),s.seg(32,{turn:-110,grade:-.05}),t("Inside Line",2.9,1.5,-14),s.rocks(18,.18,{grade:-.1}),s.seg(12,{grade:-.05}),s.ledge(3,{grade:-.02,buildLen:12}),t("The Big Bench",0,4.2,2.5),s.seg(30,{grade:-.27}),s.seg(20,{grade:-.03}),s.seg(26,{turn:45,grade:-.04}),t("Weighbridge",-3.2,1.5,-10),s.seg(26,{grade:-.02,width:8.5}),s.finish(),s.seg(42,{grade:0,width:10}),s.build()}},tinderbox:{theme:"autumn",seed:67,build:()=>{const s=new xi({y:118,heading:0,width:3.8});return s.seg(12,{grade:-.01}),s.seg(24,{grade:-.19}),s.seg(24,{grade:-.06}),s.rollers(5,.45,8.5,{grade:-.04}),s.mark("token",{label:"Rhythm Section",lat:0,up:1.7,at:-21}),s.seg(10,{grade:-.06}),s.seg(30,{turn:95,grade:-.07}),s.seg(12,{grade:-.07}),s.seg(30,{turn:-115,grade:-.07}),s.mark("token",{label:"Second Berm",lat:-1.7,up:1.9,at:-15}),s.seg(18,{grade:-.1}),s.table(2.05,{lip:30,deck:6.8,grade:-.08}),s.seg(22,{grade:-.07}),s.roots(14,.08,{grade:-.07}),s.seg(28,{turn:80,grade:-.06,sideSlope:.15}),s.seg(11,{grade:-.05}),s.bridge(36,1.5,{grade:-.04,deck:3}),s.mark("token",{label:"River Crossing",lat:0,up:3,at:-18}),s.seg(14,{grade:-.08}),s.checkpoint("Split 1"),s.ledge(1.4,{grade:-.02,buildLen:9}),s.seg(22,{grade:-.17}),s.seg(32,{turn:-140,grade:-.06}),s.seg(16,{grade:-.1}),s.double(2.2,7.2,{lip:31,grade:-.08}),s.mark("token",{label:"Leaf Pile Gap",lat:0,up:4.2,at:-11}),s.seg(22,{grade:-.06}),s.rollers(4,.5,9.5,{grade:-.04}),s.seg(8,{grade:-.06}),s.seg(30,{turn:120,grade:-.06}),s.seg(10,{grade:-.06}),s.log(.3,{side:-1}),s.seg(20,{grade:-.07}),s.rocks(18,.14,{grade:-.09}),s.seg(12,{grade:-.06}),s.checkpoint("Split 2"),s.seg(28,{turn:-100,grade:-.06}),s.seg(14,{grade:-.09}),s.woodKicker(5.8,29,{grade:-.04,deck:3.2}),s.seg(6,{grade:-.08}),s.mound(1.85,{grade:-.07,land:29}),s.seg(18,{grade:-.07}),s.seg(28,{turn:90,grade:-.06}),s.seg(18,{grade:-.1}),s.table(2.35,{lip:31,deck:7.4,grade:-.08}),s.mark("token",{label:"Bonfire Table",lat:0,up:4.4,at:-12}),s.seg(26,{grade:-.05}),s.seg(24,{turn:-50,grade:-.04}),s.seg(26,{grade:-.02,width:7}),s.finish(),s.seg(40,{grade:0,width:9}),s.build()}},night_shift:{theme:"night",seed:83,build:()=>{const s=new xi({y:104,heading:0,width:5});return s.seg(12,{grade:-.01}),s.seg(28,{grade:-.24}),s.seg(16,{grade:-.09}),s.table(2.2,{lip:31,deck:7.4,grade:-.08}),s.seg(20,{grade:-.1}),s.table(2.5,{lip:32,deck:7.8,grade:-.085}),s.mark("token",{label:"Second Set",lat:0,up:4.5,at:-12}),s.seg(22,{grade:-.07}),s.seg(32,{turn:-120,grade:-.06}),s.seg(18,{grade:-.1}),s.double(2.3,7.4,{lip:32,grade:-.08}),s.seg(22,{grade:-.08}),s.woodKicker(6.2,30,{grade:-.04,deck:3.6}),s.mark("token",{label:"Moonshot",lat:0,up:4.5,at:4.5}),s.seg(6.2,{grade:-.085}),s.mound(2.1,{grade:-.07,land:30}),s.seg(18,{grade:-.07}),s.checkpoint("Split 1"),s.seg(34,{turn:150,grade:-.06}),s.mark("token",{label:"Lantern Corner",lat:2.2,up:2,at:-17}),s.seg(14,{grade:-.09}),s.rollers(4,.55,10,{grade:-.04}),s.seg(10,{grade:-.1}),s.table(2.7,{lip:33,deck:8,grade:-.085}),s.seg(22,{grade:-.08}),s.ledge(1.9,{grade:-.02,buildLen:10}),s.seg(24,{grade:-.21}),s.seg(14,{grade:-.06}),s.seg(30,{turn:-110,grade:-.06}),s.checkpoint("Split 2"),s.seg(16,{grade:-.1}),s.double(2.5,6.8,{lip:33,grade:-.085}),s.mark("token",{label:"Dark Side",lat:0,up:5.1,at:-13}),s.seg(22,{grade:-.06}),s.bridge(28,2,{grade:-.03,deck:3.4,rampIn:12,rampOut:0}),s.seg(26,{grade:-.21}),s.seg(14,{grade:-.08}),s.table(2.8,{lip:33,deck:8.2,grade:-.085}),s.mark("token",{label:"Last Light",lat:0,up:5.2,at:-13}),s.seg(24,{grade:-.06}),s.seg(28,{turn:70,grade:-.05}),s.seg(26,{grade:-.02,width:8}),s.finish(),s.seg(42,{grade:0,width:10}),s.build()}},first_light:{theme:"alpine",seed:53,build:()=>{const s=new xi({y:150,heading:0,width:3.8});return s.seg(12,{grade:-.01}),s.seg(30,{grade:-.2}),s.seg(40,{grade:-.08,sideSlope:.25}),s.rocks(26,.15,{grade:-.1}),s.seg(34,{turn:60,grade:-.08,sideSlope:.3}),s.seg(24,{grade:-.1}),s.table(2.25,{lip:31,deck:7.4,grade:-.08}),s.mark("token",{label:"Ridge Table",lat:0,up:4.1,at:-12}),s.seg(26,{grade:-.09}),s.seg(34,{turn:-125,grade:-.07,sideSlope:-.3}),s.seg(20,{grade:-.1}),s.ledge(1.8,{grade:-.03,buildLen:10}),s.seg(26,{grade:-.22}),s.rollers(4,.5,9.5,{grade:-.04}),s.checkpoint("Split 1"),s.seg(30,{turn:110,grade:-.07,sideSlope:.28}),s.seg(30,{grade:-.11}),s.double(2.45,6.8,{lip:32,grade:-.08}),s.mark("token",{label:"Scree Gap",lat:0,up:5,at:-12}),s.seg(26,{grade:-.08}),s.rocks(24,.18,{grade:-.12}),s.seg(30,{turn:-95,grade:-.07,sideSlope:-.26}),s.seg(11,{grade:-.07}),s.bridge(34,1.6,{grade:-.05,deck:3}),s.mark("token",{label:"Catwalk",lat:0,up:3.1,at:-16}),s.seg(18,{grade:-.1}),s.checkpoint("Split 2"),s.table(2.6,{lip:32,deck:7.8,grade:-.08}),s.seg(24,{grade:-.09}),s.seg(32,{turn:105,grade:-.07,sideSlope:.24}),s.mud(20,{grade:-.03}),s.seg(16,{grade:-.12}),s.ledge(2.6,{grade:-.03,buildLen:12}),s.seg(30,{grade:-.26}),s.seg(18,{grade:-.05}),s.checkpoint("Split 3"),s.seg(30,{turn:-120,grade:-.06,sideSlope:-.22}),s.seg(26,{grade:-.15}),s.double(2.65,6.9,{lip:33,grade:-.085}),s.mark("token",{label:"The Notch",lat:0,up:5.6,at:-13}),s.seg(30,{grade:-.08}),s.rollers(3,.55,10.5,{grade:-.04}),s.seg(30,{turn:95,grade:-.06,sideSlope:.2}),s.roots(14,.08,{grade:-.08}),s.woodKicker(6.2,30,{grade:-.04,deck:3.4}),s.seg(6.4,{grade:-.085}),s.mound(2.15,{grade:-.07,land:30}),s.seg(20,{grade:-.09}),s.seg(28,{turn:-70,grade:-.06,sideSlope:0}),s.table(2.35,{lip:31,deck:7.4,grade:-.08}),s.mark("token",{label:"Home Table",lat:0,up:4.3,at:-12}),s.seg(26,{grade:-.05}),s.seg(26,{grade:-.02,width:8}),s.finish(),s.seg(44,{grade:0,width:10}),s.build()}}},j2={...K2,...Z2},Yo={dirt:{grip:1,drag:.012},mud:{grip:.55,drag:.05},wood:{grip:.94,drag:.008},rock:{grip:.9,drag:.016},metal:{grip:.9,drag:.007},grass:{grip:.8,drag:.03},concrete:{grip:1.05,drag:.006}};function Gl(s,t){const e=s.length;if(s.kind==="kicker"){const n=s.lipDeg*Math.PI/180,i=e/Math.sin(n),r=Math.max(0,Math.min(e,t));return{h:i-Math.sqrt(Math.max(0,i*i-r*r)),slope:r/Math.sqrt(Math.max(.01,i*i-r*r))}}if(s.kind==="deck")return{h:s.height,slope:0};if(s.rampIn>0&&t<s.rampIn){const n=t/s.rampIn,i=n*n*(3-2*n);return{h:s.height*i,slope:s.height*6*n*(1-n)/s.rampIn}}if(s.rampOut>0&&t>e-s.rampOut){const n=(e-t)/s.rampOut,i=n*n*(3-2*n);return{h:s.height*i,slope:-(s.height*6*n*(1-n))/s.rampOut}}return{h:s.height,slope:0}}function J2(s,t){const e=t*Math.PI/180;return s/Math.sin(e)*(1-Math.cos(e))}function Q2(s,t,e,n){const i=t-s.x,r=e-s.z,a=Math.sin(s.yaw),o=Math.cos(s.yaw),l=i*a+r*o,c=i*o-r*a,u=s.length*.5;if(Math.abs(l)>u||Math.abs(c)>s.width*.5)return null;const{h:f,slope:h}=Gl(s,l+u),d=s.y+s.grade*l+f;if(n!==void 0&&d>n+.55)return null;const m=h+s.grade,v=1/Math.sqrt(1+m*m);return{height:d,nx:-m*v*a,ny:v,nz:-m*v*o}}const Pa=[11896655,11041349,12752220,10252093],br=6965802;function Os(s,t,e,n,i,r,a,o){const l=new D(s,t,e),c=new D(n,i,r),u=new D().subVectors(c,l),f=u.length(),h=new se().compose(l.clone().addScaledVector(u,.5),new Pe().setFromUnitVectors(new D(0,1,0),u.normalize()),new D(1,1,1));return Me(new nn(a,a,f,12,1),o,h)}function tb(s,t){const e=[],n=s.length*.5,i=s.width*.5,r=Math.sin(s.yaw),a=Math.cos(s.yaw),o=b=>s.grade*b+Gl(s,b+n).h,l=(b,x)=>t(s.x+x*r+b*a,s.z+x*a-b*r)-s.y,u=Math.max(6,Math.floor(s.length/.21)),f=s.length/u;for(let b=0;b<u;b++){const x=-n+(b+.5)*f,{slope:y}=Gl(s,x+n),C=(Ft(b,s.x)-.5)*.06,S=-Math.atan(y+s.grade),w=new se().compose(new D(C*.45,o(x)-.03,x),new Pe().setFromEuler(new sn(S,C*.2,0)),new D(1,1,1));e.push(Me(new Ae(s.width+C,.062,f*.9),Pa[b%Pa.length],w))}const h=Math.max(10,Math.ceil(s.length/.45)),d=s.width>2.6?[-(i-.18),0,i-.18]:[-(i-.18),i-.18];for(const b of d){const x=b===0?.072:.088;for(let y=0;y<h;y++){const C=-n+y/h*s.length,S=-n+(y+1)/h*s.length;e.push(Os(b,o(C)-.16,C,b,o(S)-.16,S,x,br))}}if(s.kind==="bridge")for(const b of[-1,1]){const x=b*(i-.06);for(let y=0;y<h;y++){const C=-n+y/h*s.length,S=-n+(y+1)/h*s.length,w=(C+S)*.5;o(w)-l(x,w)<.35||e.push(Os(x,o(C)+.038,C,x,o(S)+.038,S,.036,Pa[(y+1)%Pa.length]))}}const v=Math.max(1,Math.round(s.length/2.4));for(let b=0;b<=v;b++){const x=-n+.25+b/v*(s.length-.5),y=o(x)-.12;let C=!1,S=!1;for(const w of[-1,1]){const T=w*(i-.18),_=l(T,x);y-_<.3||(S=!0,C=C||y-_>1.1,e.push(Os(T,_-.35,x,T,y,x,.105,br)))}if(S&&e.push(Os(-(i-.12),y-.04,x,i-.12,y-.04,x,.068,br)),C){const w=l(-(i-.18),x),T=l(i-.18,x);e.push(Os(-(i-.18),Math.max(w,y-2.2)+.2,x,i-.18,y-.15,x,.052,br)),e.push(Os(i-.18,Math.max(T,y-2.2)+.2,x,-(i-.18),y-.15,x,.052,br))}}const p=qe(e),g=new Kt(p,new Ce({vertexColors:!0,roughness:.86,metalness:0,flatShading:!0}));return g.position.set(s.x,s.y,s.z),g.rotation.y=s.yaw,g.castShadow=!0,g.receiveShadow=!0,g.updateMatrix(),g.matrixAutoUpdate=!1,g}const cs=(s,t={})=>new Ce({color:s,roughness:.85,metalness:0,flatShading:!0,...t});function eb(s){const t=j2[s],e=su[t.theme],n=t.build(),i=W2(n,e,t.seed),r=new ve;r.add(i.mesh,i.ribbon,i.farMesh);const a=[],o=[],l=[],c=[],u=[],f=new Map,h=[],d=[],m=U=>{o.push(U),h.push({x:U.x,z:U.z,r:U.length*.5+2.5})};{const U=n.poseAt(6.5);m({id:"start_deck",kind:"bridge",x:U.x,y:U.y,z:U.z,yaw:U.yaw,grade:n.pts[U.i].grade,length:13,width:U.halfW*2+.6,height:.32,rampIn:0,rampOut:3.5,lipDeg:0})}for(const U of n.markers){if(U.kind!=="bridge"&&U.kind!=="kicker")continue;const X=n.poseAt(U.s),Q=U.data.len,k=n.poseAt(U.s-Q/2).y,G=n.poseAt(U.s+Q/2).y;m({id:`${U.kind}_${Math.round(U.s)}`,kind:U.kind,x:X.x,y:(k+G)/2,z:X.z,yaw:X.yaw,grade:(G-k)/Q,length:Q,width:U.data.deckW,height:U.kind==="kicker"?J2(Q,U.data.lip):U.data.h,rampIn:U.data.rampIn??0,rampOut:U.data.rampOut??0,lipDeg:U.data.lip??0})}const v=o.map(U=>Math.hypot(U.length,U.width)*.5+.5),p=(U,X,Q)=>{const k=i.sample(U,X);for(let Z=0;Z<o.length;Z++){const L=o[Z],yt=v[Z];if(Math.abs(U-L.x)>yt||Math.abs(X-L.z)>yt)continue;const ct=Q2(L,U,X,Q);if(ct&&ct.height>=k.height-.03)return{height:ct.height,nx:ct.nx,ny:ct.ny,nz:ct.nz,surface:"wood",grip:Yo.wood.grip,drag:Yo.wood.drag,onTrail:!0,trailS:k.trailS,trailLat:k.trailLat,onStructure:!0}}const G=.3,nt=(i.heightAt(U+G,X)-i.heightAt(U-G,X))/(2*G),lt=(i.heightAt(U,X+G)-i.heightAt(U,X-G))/(2*G),_t=1/Math.sqrt(nt*nt+1+lt*lt),tt=Yo[k.surface];return{height:k.height,nx:-nt*_t,ny:_t,nz:-lt*_t,surface:k.surface,grip:tt.grip,drag:tt.drag,onTrail:k.onTrail,trailS:k.trailS,trailLat:k.trailLat,onStructure:!1}};for(const U of o)r.add(tb(U,i.heightAt));const g=new ve;r.add(g);const b=cs(8017458),x=cs(5322528),y=!!e.night,C=cs(e.accent,{roughness:.6,emissive:y?e.accent:0,emissiveIntensity:y?.9:0}),S=cs(16052714,{roughness:.7,emissive:y?14674175:0,emissiveIntensity:y?.3:0}),w=cs(2303531,{roughness:.7}),T=(U,X)=>p(U,X).height,_=(U,X)=>{const Q=n.poseAt(U),k=Q.halfW+1.1,G=X?4.6:3.9,nt=new ve;nt.position.set(Q.x,0,Q.z),nt.rotation.y=Q.yaw;for(const Z of[-1,1]){const L=Q.x+Q.rx*Z*k,yt=Q.z+Q.rz*Z*k,ct=T(L,yt),bt=new Kt(new nn(.13,.17,G+.6,14),b);bt.position.set(-Z*k,ct+G*.5-.3,0),bt.castShadow=!0;const St=new Kt(new nn(.06,.06,1.7,10),x);St.position.set(-Z*(k-.55),ct+G-.75,0),St.rotation.z=-Z*.75,nt.add(bt,St)}const lt=Q.y+G,_t=new Kt(new Ae(k*2+.7,.2,.22),b);_t.position.y=lt,_t.castShadow=!0,nt.add(_t);const tt=X?.95:.7;if(X){const L=(k*2-.4)/14;for(let yt=0;yt<2;yt++)for(let ct=0;ct<14;ct++){const bt=new Kt(new Ae(L,tt/2,.05),(yt+ct)%2===0?S:w);bt.position.set(-k+.2+L*(ct+.5),lt-.2-tt/2*(yt+.5),0),nt.add(bt)}}else{const Z=new Kt(new Ae(k*2-.4,tt,.05),C);Z.position.y=lt-.2-tt/2;const L=new Kt(new Ae(k*2-.4,.12,.06),S);L.position.y=lt-.2-tt+.14,nt.add(Z,L)}g.add(nt),h.push({x:Q.x,z:Q.z,r:k+1.5})},M=(U,X,Q,k,G,nt)=>{const lt=new ve,_t=T(U,X);lt.position.set(U,_t,X),lt.rotation.y=Q;const tt=new Kt(new nn(.022,.03,G,10),w);tt.position.y=G*.5;const Z=new ve;Z.position.y=G*.58;const L=new Kt(new Ae(.03,G*.72,.46),k);L.position.z=-.25,L.castShadow=!0;const yt=new Kt(new Ae(.035,G*.14,.46),S);yt.position.set(0,-G*.27,-.25),Z.add(L,yt),lt.add(tt,Z),g.add(lt),d.push({obj:Z,kind:"flag",phase:nt,baseY:0})},A=11;_(A,!1),h.push({x:n.pts[0].x,z:n.pts[0].z,r:9});let z=0;for(const U of n.markers){if(U.kind!=="checkpoint"&&U.kind!=="finish")continue;const X=n.poseAt(U.s),Q=p(X.x,X.z),k=U.kind==="finish";if(l.push({index:z++,x:X.x,y:Q.height,z:X.z,yaw:X.yaw,width:X.halfW*2+5,isFinish:k,label:k?"FINISH":U.label||`Split ${z}`,s:U.s}),k){_(U.s,!0);for(let G=0;G<4;G++)for(const nt of[-1,1]){const lt=n.poseAt(U.s-6-G*5.5,nt*(X.halfW+1.3));M(lt.x,lt.z,lt.yaw,G%2===0?C:S,3.3,G+nt)}}else for(const G of[-1,1]){const nt=n.poseAt(U.s,G*(X.halfW+.9));M(nt.x,nt.z,nt.yaw,C,3.8,U.s+G),h.push({x:nt.x,z:nt.z,r:1.2})}}const F=new nn(.03,.04,1.5,10),V=new be;V.setAttribute("position",new ee([0,.16,0,0,-.16,0,0,0,-.5,0,-.16,0,0,.16,0,0,0,-.5],3)),V.computeVertexNormals();for(const U of n.feats){if(U.lipAt===void 0)continue;const X=n.poseAt(U.s0+U.lipAt-.3);for(const Q of[-1,1]){const k=n.poseAt(U.s0+U.lipAt-.3,Q*(X.halfW+.5)),G=T(k.x,k.z),nt=new Kt(F,S);nt.position.set(k.x,G+.7,k.z);const lt=new Kt(V,C);lt.position.set(k.x,G+1.28,k.z),lt.rotation.y=k.yaw,g.add(nt,lt),d.push({obj:lt,kind:"pennant",phase:U.s0+Q,baseY:k.yaw})}}for(const U of n.markers){if(U.kind!=="log")continue;const X=U.data.height/2,Q=U.data.side,k=n.poseAt(U.s),G=-(k.halfW+.9),nt=U.data.edge,lt=nt-G,_t=n.poseAt(U.s,Q*(G+nt)*.5),tt=new Kt(qe([Me(new nn(X*1.04,X*1.08,lt,20,3),6964518),Me(new nn(X*.88,X*.88,lt+.016,20,1),12885872),Me(new nn(X*.68,X*.68,lt+.026,20,1),14268554)]),new Ce({vertexColors:!0,roughness:.9,flatShading:!0}));tt.rotation.set(0,_t.yaw,Math.PI/2),tt.position.set(_t.x,k.y+X,_t.z),tt.castShadow=!0,tt.receiveShadow=!0,g.add(tt),u.push({id:`log_${Math.round(U.s)}`,x:_t.x,y:k.y,z:_t.z,yaw:_t.yaw,width:lt,height:U.data.height,label:U.label,s:U.s,side:Q,edge:nt})}let B=0;for(const U of n.markers){if(U.kind!=="token")continue;const X=n.poseAt(U.s,U.lat),Q=p(X.x,X.z,1e6).height,k=`${s}_bell_${++B}`,G=nb();G.position.set(X.x,Q+U.up,X.z),g.add(G),f.set(k,G),c.push({id:k,x:X.x,y:Q+U.up,z:X.z,label:U.label}),d.push({obj:G,kind:"token",phase:B*1.7,baseY:Q+U.up})}let N,H=null;if(e.water){let U=1/0;for(const X of n.pts)X.y<U&&(U=X.y);N=U+e.water.level,H=new Kt(new Ur(6e3,6e3,1,1).rotateX(-Math.PI/2),new Ce({color:e.water.color,roughness:.16,metalness:.25,flatShading:!0})),H.position.set(0,N,0),H.receiveShadow=!0,r.add(H)}_2(r,n,i.heightAt,t.seed,h),G2({group:r,themeId:t.theme,trail:n,heightAt:i.heightAt,seed:t.seed,keepOut:h,waterY:N}),y2(r,n,i,e,t.seed,a,h,N),M2(r,n,e,T,t.seed),T2(r,n,e,T,!!e.night),e.night&&A2(r,n,e.night.lantern,T);const O=new S2(e.motes);r.add(O.points);const $=new w2(n,e.birds,2764083);r.add($.group);const q=n.poseAt(3),et={x:q.x,y:p(q.x,q.z,1e6).height+.02,z:q.z,yaw:q.yaw},pt=(U,X,Q)=>{mc.uTime.value=U,O.update(U,Q),$.update(U);for(const k of d)if(k.kind==="token"){if(!k.obj.visible)continue;k.obj.rotation.y=U*1.6+k.phase,k.obj.position.y=k.baseY+Math.sin(U*2.4+k.phase)*.14,k.obj.rotation.z=Math.sin(U*5+k.phase)*.18}else k.kind==="pennant"?k.obj.rotation.y=k.baseY+Math.sin(U*3.1+k.phase)*.35+Math.sin(U*7.3+k.phase)*.1:k.obj.rotation.y=Math.sin(U*2.3+k.phase)*.22+Math.sin(U*5.1+k.phase*2)*.06;H&&(H.position.x=Q.x,H.position.z=Q.z)},xt=()=>{r.traverse(U=>{const X=U;X.geometry&&X.geometry.dispose();const Q=X.material;Array.isArray(Q)?Q.forEach(k=>k.dispose()):Q&&Q.dispose()})};return{zoneId:s,group:r,theme:e,trail:n,terrain:i,structures:o,obstacles:a,checkpoints:l,cargoTags:c,hopLogs:u,cargoTagMeshes:f,spawn:et,startS:A,bounds:i.bounds,waterY:N,sampleGround:p,updateVisuals:pt,dispose:xt}}function nb(){const s=new ve,t=new Ce({color:15906354,emissive:11037192,emissiveIntensity:.55,roughness:.35,metalness:.6,flatShading:!0}),e=new Kt(new nn(.2,.36,.5,14,2),t);e.scale.z=.72,e.castShadow=!0;const n=new Kt(new Va(.15,.045,8,18,Math.PI),cs(11879724,{roughness:.7}));n.position.y=.25;const i=new Kt(new ni(.08,1),cs(3811866));i.position.y=-.3;const r=new Kt(new Va(.62,.035,8,32),new Vn({color:16769162,transparent:!0,opacity:.55}));return r.rotation.x=Math.PI/2,s.add(e,n,i,r),s.scale.setScalar(1.25),s}const ru="loamline_ghosts_v1",Zo=7;function au(){try{return JSON.parse(localStorage.getItem(ru)??"{}")}catch{return{}}}function ib(s,t,e){const n=[],i=c=>Math.round(c*100)/100,r=c=>(c.gnd?1:0)|(c.pm===1?2:0)|(c.pm===2?4:0),a=e.length?e[e.length-1].t:-1;let o=0;for(let c=0;c*.1<=a;c++){const u=c*.1;for(;o+1<e.length&&e[o+1].t<=u;)o++;const f=e[Math.min(o+1,e.length-1)],h=f.t-u<u-e[o].t?f:e[o];n.push(i(h.x),i(h.y),i(h.z),i(h.yaw),i(h.pitch),i(h.roll),r(h))}const l=au();l[s]={time:t,f:n};try{localStorage.setItem(ru,JSON.stringify(l))}catch{}}class sb{constructor(t,e,n,i){R(this,"model");R(this,"data",null);R(this,"state");R(this,"material",new Vn({color:14676991,transparent:!0,opacity:.3,depthWrite:!1}));R(this,"prevX",0);R(this,"prevZ",0);this.model=new Yd(t,e,n),this.state={...i},this.skin(),this.model.root.visible=!1}rebuild(t,e,n){this.model.rebuild(t,e,n),this.skin()}skin(){this.model.root.traverse(t=>{const e=t;e.isMesh&&(e.material=this.material,e.castShadow=!1,e.receiveShadow=!1,e.renderOrder=5)})}load(t){this.data=au()[t]??null,this.model.root.visible=!1}get bestTime(){return this.data?this.data.time:null}update(t,e,n,i,r){var C,S;const a=this.data;if(!a||!n){this.model.root.visible=!1;return}const o=a.f.length/Zo,l=t*10;if(l>=o-1){this.model.root.visible=!1;return}const c=Math.max(0,Math.floor(l)),u=l-c,f=c*Zo,h=f+Zo,d=a.f,m=w=>d[f+w]+(d[h+w]-d[f+w])*u,v=w=>{let T=(d[h+w]-d[f+w]+Math.PI)%(Math.PI*2)-Math.PI;return T<-Math.PI&&(T+=Math.PI*2),d[f+w]+T*u},p=this.state;p.x=m(0),p.y=m(1),p.z=m(2),p.yaw=v(3),p.pitch=v(4),p.roll=v(5);const g=d[f+6];p.grounded=(g&1)!==0,p.pivotMode=g&2?"rear":g&4?"front":"center",p.manualActive=(g&2)!==0,p.stoppieActive=(g&4)!==0,p.weightShift=g&2?-1:g&4?1:0,p.crashed=!1,p.airTime=p.grounded?0:.5;const b=Math.hypot(p.x-this.prevX,p.z-this.prevZ)/Math.max(e,.001);this.prevX=p.x,this.prevZ=p.z,p.speed=Math.min(30,b),p.wheelSpin+=p.speed/.37*e,p.pedalCadence=0,p.frontCompression=.2,p.rearCompression=.2,p.steerAngle=0,p.leanAngle=0;const x=Math.hypot(p.x-i,p.z-r),y=Math.max(0,Math.min(1,(x-2.5)/5));this.material.opacity=.34*y,this.model.root.visible=y>.02,this.model.root.visible&&(this.model.applyPhysicsState(p),(S=(C=this.model).update)==null||S.call(C,e))}}const ou={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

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


		}`};class cr{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}}const rb=new uc(-1,1,1,-1,0,1);class ab extends be{constructor(){super(),this.setAttribute("position",new ee([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new ee([0,2,0,0,2,0],2))}}const ob=new ab;class gc{constructor(t){this._mesh=new Kt(ob,t)}dispose(){this._mesh.geometry.dispose()}render(t){t.render(this._mesh,rb)}get material(){return this._mesh.material}set material(t){this._mesh.material=t}}class lu extends cr{constructor(t,e){super(),this.textureID=e!==void 0?e:"tDiffuse",t instanceof Ze?(this.uniforms=t.uniforms,this.material=t):t&&(this.uniforms=Rr.clone(t.uniforms),this.material=new Ze({name:t.name!==void 0?t.name:"unspecified",defines:Object.assign({},t.defines),uniforms:this.uniforms,vertexShader:t.vertexShader,fragmentShader:t.fragmentShader})),this.fsQuad=new gc(this.material)}render(t,e,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this.fsQuad.material=this.material,this.renderToScreen?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this.fsQuad.render(t))}dispose(){this.material.dispose(),this.fsQuad.dispose()}}class jh extends cr{constructor(t,e){super(),this.scene=t,this.camera=e,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(t,e,n){const i=t.getContext(),r=t.state;r.buffers.color.setMask(!1),r.buffers.depth.setMask(!1),r.buffers.color.setLocked(!0),r.buffers.depth.setLocked(!0);let a,o;this.inverse?(a=0,o=1):(a=1,o=0),r.buffers.stencil.setTest(!0),r.buffers.stencil.setOp(i.REPLACE,i.REPLACE,i.REPLACE),r.buffers.stencil.setFunc(i.ALWAYS,a,4294967295),r.buffers.stencil.setClear(o),r.buffers.stencil.setLocked(!0),t.setRenderTarget(n),this.clear&&t.clear(),t.render(this.scene,this.camera),t.setRenderTarget(e),this.clear&&t.clear(),t.render(this.scene,this.camera),r.buffers.color.setLocked(!1),r.buffers.depth.setLocked(!1),r.buffers.color.setMask(!0),r.buffers.depth.setMask(!0),r.buffers.stencil.setLocked(!1),r.buffers.stencil.setFunc(i.EQUAL,1,4294967295),r.buffers.stencil.setOp(i.KEEP,i.KEEP,i.KEEP),r.buffers.stencil.setLocked(!0)}}class lb extends cr{constructor(){super(),this.needsSwap=!1}render(t){t.state.buffers.stencil.setLocked(!1),t.state.buffers.stencil.setTest(!1)}}class cb{constructor(t,e){if(this.renderer=t,this._pixelRatio=t.getPixelRatio(),e===void 0){const n=t.getSize(new Rt);this._width=n.width,this._height=n.height,e=new Hn(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:ci}),e.texture.name="EffectComposer.rt1"}else this._width=e.width,this._height=e.height;this.renderTarget1=e,this.renderTarget2=e.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new lu(ou),this.copyPass.material.blending=Si,this.clock=new Cf}swapBuffers(){const t=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=t}addPass(t){this.passes.push(t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(t,e){this.passes.splice(e,0,t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(t){const e=this.passes.indexOf(t);e!==-1&&this.passes.splice(e,1)}isLastEnabledPass(t){for(let e=t+1;e<this.passes.length;e++)if(this.passes[e].enabled)return!1;return!0}render(t){t===void 0&&(t=this.clock.getDelta());const e=this.renderer.getRenderTarget();let n=!1;for(let i=0,r=this.passes.length;i<r;i++){const a=this.passes[i];if(a.enabled!==!1){if(a.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(i),a.render(this.renderer,this.writeBuffer,this.readBuffer,t,n),a.needsSwap){if(n){const o=this.renderer.getContext(),l=this.renderer.state.buffers.stencil;l.setFunc(o.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,t),l.setFunc(o.EQUAL,1,4294967295)}this.swapBuffers()}jh!==void 0&&(a instanceof jh?n=!0:a instanceof lb&&(n=!1))}}this.renderer.setRenderTarget(e)}reset(t){if(t===void 0){const e=this.renderer.getSize(new Rt);this._pixelRatio=this.renderer.getPixelRatio(),this._width=e.width,this._height=e.height,t=this.renderTarget1.clone(),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=t,this.renderTarget2=t.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(t,e){this._width=t,this._height=e;const n=this._width*this._pixelRatio,i=this._height*this._pixelRatio;this.renderTarget1.setSize(n,i),this.renderTarget2.setSize(n,i);for(let r=0;r<this.passes.length;r++)this.passes[r].setSize(n,i)}setPixelRatio(t){this._pixelRatio=t,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}}const hb={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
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

		}`};class db extends cr{constructor(){super();const t=hb;this.uniforms=Rr.clone(t.uniforms),this.material=new xf({name:t.name,uniforms:this.uniforms,vertexShader:t.vertexShader,fragmentShader:t.fragmentShader}),this.fsQuad=new gc(this.material),this._outputColorSpace=null,this._toneMapping=null}render(t,e,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=t.toneMappingExposure,(this._outputColorSpace!==t.outputColorSpace||this._toneMapping!==t.toneMapping)&&(this._outputColorSpace=t.outputColorSpace,this._toneMapping=t.toneMapping,this.material.defines={},pe.getTransfer(this._outputColorSpace)===_e&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===sd?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===rd?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===ad?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===Xl?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===ld?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===cd?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===od&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this.fsQuad.render(t))}dispose(){this.material.dispose(),this.fsQuad.dispose()}}class ub extends cr{constructor(t,e,n=null,i=null,r=null){super(),this.scene=t,this.camera=e,this.overrideMaterial=n,this.clearColor=i,this.clearAlpha=r,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this._oldClearColor=new Tt}render(t,e,n){const i=t.autoClear;t.autoClear=!1;let r,a;this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(t.getClearColor(this._oldClearColor),t.setClearColor(this.clearColor,t.getClearAlpha())),this.clearAlpha!==null&&(r=t.getClearAlpha(),t.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&t.clearDepth(),t.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),t.render(this.scene,this.camera),this.clearColor!==null&&t.setClearColor(this._oldClearColor),this.clearAlpha!==null&&t.setClearAlpha(r),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),t.autoClear=i}}const fb={uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new Tt(0)},defaultOpacity:{value:0}},vertexShader:`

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

		}`};class sr extends cr{constructor(t,e,n,i){super(),this.strength=e!==void 0?e:1,this.radius=n,this.threshold=i,this.resolution=t!==void 0?new Rt(t.x,t.y):new Rt(256,256),this.clearColor=new Tt(0,0,0),this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let r=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);this.renderTargetBright=new Hn(r,a,{type:ci}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let f=0;f<this.nMips;f++){const h=new Hn(r,a,{type:ci});h.texture.name="UnrealBloomPass.h"+f,h.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(h);const d=new Hn(r,a,{type:ci});d.texture.name="UnrealBloomPass.v"+f,d.texture.generateMipmaps=!1,this.renderTargetsVertical.push(d),r=Math.round(r/2),a=Math.round(a/2)}const o=fb;this.highPassUniforms=Rr.clone(o.uniforms),this.highPassUniforms.luminosityThreshold.value=i,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new Ze({uniforms:this.highPassUniforms,vertexShader:o.vertexShader,fragmentShader:o.fragmentShader}),this.separableBlurMaterials=[];const l=[3,5,7,9,11];r=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);for(let f=0;f<this.nMips;f++)this.separableBlurMaterials.push(this.getSeparableBlurMaterial(l[f])),this.separableBlurMaterials[f].uniforms.invSize.value=new Rt(1/r,1/a),r=Math.round(r/2),a=Math.round(a/2);this.compositeMaterial=this.getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=e,this.compositeMaterial.uniforms.bloomRadius.value=.1;const c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new D(1,1,1),new D(1,1,1),new D(1,1,1),new D(1,1,1),new D(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors;const u=ou;this.copyUniforms=Rr.clone(u.uniforms),this.blendMaterial=new Ze({uniforms:this.copyUniforms,vertexShader:u.vertexShader,fragmentShader:u.fragmentShader,blending:Na,depthTest:!1,depthWrite:!1,transparent:!0}),this.enabled=!0,this.needsSwap=!1,this._oldClearColor=new Tt,this.oldClearAlpha=1,this.basic=new Vn,this.fsQuad=new gc(null)}dispose(){for(let t=0;t<this.renderTargetsHorizontal.length;t++)this.renderTargetsHorizontal[t].dispose();for(let t=0;t<this.renderTargetsVertical.length;t++)this.renderTargetsVertical[t].dispose();this.renderTargetBright.dispose();for(let t=0;t<this.separableBlurMaterials.length;t++)this.separableBlurMaterials[t].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this.basic.dispose(),this.fsQuad.dispose()}setSize(t,e){let n=Math.round(t/2),i=Math.round(e/2);this.renderTargetBright.setSize(n,i);for(let r=0;r<this.nMips;r++)this.renderTargetsHorizontal[r].setSize(n,i),this.renderTargetsVertical[r].setSize(n,i),this.separableBlurMaterials[r].uniforms.invSize.value=new Rt(1/n,1/i),n=Math.round(n/2),i=Math.round(i/2)}render(t,e,n,i,r){t.getClearColor(this._oldClearColor),this.oldClearAlpha=t.getClearAlpha();const a=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),r&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this.fsQuad.material=this.basic,this.basic.map=n.texture,t.setRenderTarget(null),t.clear(),this.fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=n.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this.fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this.fsQuad.render(t);let o=this.renderTargetBright;for(let l=0;l<this.nMips;l++)this.fsQuad.material=this.separableBlurMaterials[l],this.separableBlurMaterials[l].uniforms.colorTexture.value=o.texture,this.separableBlurMaterials[l].uniforms.direction.value=sr.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[l]),t.clear(),this.fsQuad.render(t),this.separableBlurMaterials[l].uniforms.colorTexture.value=this.renderTargetsHorizontal[l].texture,this.separableBlurMaterials[l].uniforms.direction.value=sr.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[l]),t.clear(),this.fsQuad.render(t),o=this.renderTargetsVertical[l];this.fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this.fsQuad.render(t),this.fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,r&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(n),this.fsQuad.render(t)),t.setClearColor(this._oldClearColor,this.oldClearAlpha),t.autoClear=a}getSeparableBlurMaterial(t){const e=[];for(let n=0;n<t;n++)e.push(.39894*Math.exp(-.5*n*n/(t*t))/t);return new Ze({defines:{KERNEL_RADIUS:t},uniforms:{colorTexture:{value:null},invSize:{value:new Rt(.5,.5)},direction:{value:new Rt(.5,.5)},gaussianCoefficients:{value:e}},vertexShader:`varying vec2 vUv;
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
				}`})}getCompositeMaterial(t){return new Ze({defines:{NUM_MIPS:t},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`varying vec2 vUv;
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
				}`})}}sr.BlurDirectionX=new Rt(1,0);sr.BlurDirectionY=new Rt(0,1);const pb={uniforms:{tDiffuse:{value:null},uVignette:{value:.3},uSpeed:{value:0},uSaturation:{value:1.12},uContrast:{value:1.05},uFlash:{value:0}},vertexShader:`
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
  `};class mb{constructor(t,e,n){R(this,"composer");R(this,"grade");R(this,"bloom");R(this,"enabled",!0);this.renderer=t,this.scene=e,this.camera=n;const i=t.getDrawingBufferSize(new Rt),r=new Hn(i.x,i.y,{type:ci,samples:4});this.composer=new cb(t,r),this.composer.addPass(new ub(e,n)),this.bloom=new sr(new Rt(i.x/2,i.y/2),.22,.7,.92),this.composer.addPass(this.bloom),this.grade=new lu(pb),this.composer.addPass(this.grade),this.composer.addPass(new db)}setSize(t,e,n){this.composer.setPixelRatio(n),this.composer.setSize(t,e)}setBloom(t){this.bloom.enabled=t}setSpeed(t){this.grade.uniforms.uSpeed.value=t}setFlash(t){this.grade.uniforms.uFlash.value=t}render(){this.enabled?this.composer.render():this.renderer.render(this.scene,this.camera)}}const Jh=`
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
`,Qh=1450;class gb{constructor(){R(this,"group",new ve);R(this,"dome");R(this,"uniforms",{top:{value:new Tt},mid:{value:new Tt},horizon:{value:new Tt},warm:{value:new Tt},sunAz:{value:new Rt(1,0)},warmAmt:{value:0},sunDir:{value:new D(0,1,0)},sunColor:{value:new Tt},stars:{value:0},night:{value:0},time:{value:0},discEdge:{value:.99965}});R(this,"cloudUniforms",{lit:{value:new Tt},shade:{value:new Tt},rim:{value:new Tt}});R(this,"clouds",null);R(this,"peaks",null);R(this,"haze",null);R(this,"baseY",0);const t=new Ze({uniforms:this.uniforms,vertexShader:`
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
      `,side:bn,depthWrite:!1,fog:!1});this.dome=new Kt(new hc(5200,32,18),t),this.dome.renderOrder=-10,this.dome.frustumCulled=!1,this.group.add(this.dome)}apply(t,e){this.baseY=e;const n=this.uniforms;n.top.value.setHex(t.skyTop),n.mid.value.setHex(t.skyMid),n.horizon.value.setHex(t.skyHorizon),n.sunDir.value.set(...t.sunDir).normalize(),n.sunColor.value.setHex(t.sunDisc),n.stars.value=t.night?t.night.stars:0,n.night.value=t.night?1:0,n.discEdge.value=t.night?.9989:.99965;const i=n.sunDir.value;n.warmAmt.value=t.night?0:Ni.clamp((.5-i.y)/.3,0,1),n.sunAz.value.set(i.x,i.z),n.sunAz.value.lengthSq()<1e-6&&n.sunAz.value.set(1,0),n.sunAz.value.normalize();const r={h:0,s:0,l:0};n.warm.value.setHex(t.skyHorizon).lerp(new Tt(t.sunColor),.35).getHSL(r),n.warm.value.setHSL(r.h,Math.min(1,r.s*1.2+.05),Math.min(.8,r.l*1.04)),this.cloudUniforms.lit.value.setHex(t.cloudColor),this.cloudUniforms.shade.value.setHex(t.cloudShade),this.cloudUniforms.rim.value.setHex(t.night?t.sunDisc:t.sunColor);for(const a of[this.clouds,this.peaks,this.haze])a&&(this.group.remove(a),a.geometry.dispose(),a.material.dispose());this.clouds=this.buildClouds(t),this.peaks=this.buildPeaks(t),this.haze=this.buildHaze(t),this.group.add(this.clouds,this.peaks,this.haze)}horizonAt(t,e,n){const i=this.uniforms,r=Math.hypot(t,e)||1,a=(t*i.sunAz.value.x+e*i.sunAz.value.y)/r*.5+.5,o=(1-a)*(1-a);return n.copy(i.horizon.value).lerp(i.warm.value,i.warmAmt.value*a*a).lerp(i.mid.value,.3*i.warmAmt.value*o)}buildClouds(t){const e=[],n=[],i=[],r=new ni(1,1),a=r.attributes.position,o=[new D,new D,new D],l=new D,c=new D,u=new D,f=new D,h=new se,d=new Pe,m=new sn,v=(w,T,_,M,A,z)=>{h.compose(w,d.setFromEuler(m.set(M,_,M*.6)),T);for(let F=0;F<a.count;F+=3){for(let B=0;B<3;B++)o[B].fromBufferAttribute(a,F+B).applyMatrix4(h),o[B].y<A&&(o[B].y=A);u.crossVectors(l.subVectors(o[1],o[0]),c.subVectors(o[2],o[0])),f.copy(o[0]).add(o[1]).add(o[2]).multiplyScalar(1/3),u.lengthSq()<1e-6?u.set(0,-1,0):(u.normalize(),u.dot(l.subVectors(f,w))<0&&u.negate());const V=Ni.clamp((f.y-A)/z,0,1);for(let B=0;B<3;B++)e.push(o[B].x,o[B].y,o[B].z),n.push(u.x,u.y,u.z),i.push(V)}},p=new D,g=new D;for(let w=0;w<t.cloudCount;w++){const T=Oe(w*3.1+1)*Math.PI*2,_=750+Math.pow(Oe(w*7.7+2),.7)*2500,M=350+Oe(w*5.3+3)*260+_*.05,A=(75+Oe(w*2.9+4)*135)*(.75+_/2600),z=Math.sin(T),F=-Math.cos(T),V=3+Math.floor(Oe(w*1.3+5)*2.99),B=1+Math.floor(Oe(w*4.1+6)*1.99),N=A*1.15;for(let H=0;H<V;H++){const O=(H-(V-1)/2)/V,$=O*A*2.1+(Ft(w,H)-.5)*A*.3,q=A*(.5+Ft(H,w)*.3)*(1-Math.abs(O)*.9),et=(Ft(w+3,H)-.5)*A*.4;p.set(Math.cos(T)*(_+et)+z*$,M+q*.22,Math.sin(T)*(_+et)+F*$),v(p,g.set(q*1.5,q*.8,q*1.15),Math.PI/2-T+(Ft(w,H+9)-.5),(Ft(H+5,w)-.5)*.5,M,N)}for(let H=0;H<B;H++){const O=(Ft(w+11,H)-.5)*A*.9,$=A*(.36+Ft(H+2,w+7)*.2);p.set(Math.cos(T)*_+z*O,M+A*(.5+.2*H),Math.sin(T)*_+F*O),v(p,g.set($*1.25,$*.95,$*1.05),-T+Ft(w+5,H)*3,(Ft(H,w+13)-.5)*.6,M,N)}}const b=Math.ceil(t.cloudCount*.35);for(let w=0;w<b;w++){const T=Oe(w*6.3+21)*Math.PI*2,_=1300+Oe(w*2.7+22)*1900,M=760+Oe(w*9.1+23)*220+_*.07,A=420+Oe(w*3.7+24)*420;for(let z=0;z<2;z++){const F=(z-.5)*A*.9;p.set(Math.cos(T)*_+Math.sin(T)*F,M+z*9,Math.sin(T)*_-Math.cos(T)*F+z*A*.12),v(p,g.set(A*(.8-z*.25),6+z*3,A*(.07-z*.02)),Math.PI/2-T+.1,0,M-5,16)}}r.dispose();const x=new be;x.setAttribute("position",new ee(e,3)),x.setAttribute("faceN",new ee(n,3)),x.setAttribute("faceH",new ee(i,1));const y=this.uniforms,C=new Ze({uniforms:{top:y.top,mid:y.mid,horizon:y.horizon,warm:y.warm,sunAz:y.sunAz,warmAmt:y.warmAmt,sunDir:y.sunDir,night:y.night,...this.cloudUniforms},vertexShader:`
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
      `,fog:!1}),S=new Kt(x,C);return S.frustumCulled=!1,S.renderOrder=-8,S}buildPeaks(t){const e=[],n=[],i=new Tt(t.peaks.color),r=t.peaks.snow!==null?new Tt(t.peaks.snow):null,a=t.peaks.height,o=t.peaks.mesa,l=new D(...t.sunDir).normalize(),c=-170,u=o?[0,.3,.9,1]:[0,.4,.74,1],f=o?[1,.4,.07,0]:[1,.6,.26,0],h=[{r:1520,segs:132,skip:1,hs:.5,freq:4.3,seed:3.1,dark:.7,haze:t.peaks.haze*.32},{r:2350,segs:132,skip:0,hs:.95,freq:3.1,seed:11.7,dark:.86,haze:t.peaks.haze*.68+.03},{r:3350,segs:120,skip:0,hs:1.5,freq:2.2,seed:23.3,dark:1,haze:t.peaks.haze*.95+.06}],d=new D,m=new Tt,v=new Tt,p=new Tt;for(const x of h){const y=a*x.hs,C=_=>{const M=(_%x.segs+x.segs)%x.segs,A=M/x.segs*Math.PI*2,z=Math.cos(A),F=Math.sin(A);if(o){const B=Er(z*x.freq*.8+x.seed,F*x.freq*.8+x.seed*.37,1,2),N=.5+.2*Math.round(Oe(Math.floor(A*x.freq*1.3)+x.seed)*2),H=Ni.smoothstep(B,.42,.5);return(.07+.04*Ft(M,x.seed)+H*N)*y}let V=Er(z*x.freq+x.seed,F*x.freq+x.seed*.37,1,4);return V=Math.pow(V,1.6)*(.5+.95*Er(z*1.3+x.seed,F*1.3,1,2)),(.1+V*(.82+.36*Ft(M,x.seed)))*y},S=(_,M)=>{const A=(_%x.segs+x.segs)%x.segs,z=M>0&&M<u.length-1,F=C(A),V=(A+(z?(Ft(A+7,M+x.seed)-.5)*.6:0))/x.segs*Math.PI*2,B=F*.9+70,N=x.r-f[M]*B+(z?(Ft(A,M+x.seed)-.5)*B*.3:0),H=c+(F-c)*u[M]+(z&&!o?(Ft(M+x.seed,A)-.5)*F*.16:0);return[Math.cos(V)*N,H,Math.sin(V)*N]},w=a*(.34+.26*x.hs),T=(_,M,A)=>{const z=(_[0]+M[0]+A[0])/3,F=(_[1]+M[1]+A[1])/3,V=(_[2]+M[2]+A[2])/3;m.copy(i).multiplyScalar(x.dark);const B=r!==null&&F>w+(Ft(_[0],_[2])-.5)*a*.16;B&&r&&m.copy(r);const N=M[0]-_[0],H=M[1]-_[1],O=M[2]-_[2],$=A[0]-_[0],q=A[1]-_[1],et=A[2]-_[2];d.set(H*et-O*q,O*$-N*et,N*q-H*$).normalize(),d.x*z+d.z*V>0&&d.negate(),m.multiplyScalar((B?.66:.6)+.56*Math.max(0,d.dot(l)));for(const pt of[_,M,A]){const xt=Ni.clamp((pt[1]-c)/(y-c),0,1),U=Ni.clamp(x.haze+(1-xt)*(1-xt)*.4,0,.94);p.copy(m).lerp(this.horizonAt(pt[0],pt[2],v),U),e.push(pt[0],pt[1],pt[2]),n.push(p.r,p.g,p.b)}};for(let _=x.skip;_<u.length-1;_++)for(let M=0;M<x.segs;M++){const A=S(M,_),z=S(M+1,_),F=S(M,_+1),V=S(M+1,_+1);(M+_)%2===0?(T(A,F,z),T(z,F,V)):(T(A,F,V),T(A,V,z))}}const g=new be;g.setAttribute("position",new ee(e,3)),g.setAttribute("color",new ee(n,3));const b=new Kt(g,new Vn({vertexColors:!0,fog:!1,side:wn}));return b.frustumCulled=!1,b.renderOrder=-9,b}buildHaze(t){const n=[-320,0,45,135],i=Ni.clamp(.34+t.peaks.haze*.5,0,.9),r=[i,i*.8,i*.3,0],a=[],o=[],l=new Tt,c=(h,d)=>{const m=h/48*Math.PI*2,v=Math.cos(m)*Qh,p=Math.sin(m)*Qh;this.horizonAt(v,p,l),a.push(v,n[d],p),o.push(l.r,l.g,l.b,r[d])};for(let h=0;h<n.length-1;h++)for(let d=0;d<48;d++)c(d,h),c(d,h+1),c(d+1,h),c(d+1,h),c(d,h+1),c(d+1,h+1);const u=new be;u.setAttribute("position",new ee(a,3)),u.setAttribute("color",new ee(o,4));const f=new Kt(u,new Vn({vertexColors:!0,transparent:!0,depthWrite:!1,fog:!1,side:wn,forceSinglePass:!0}));return f.frustumCulled=!1,f.renderOrder=-8.5,f}update(t,e){this.uniforms.time.value=e,this.dome.position.copy(t),this.peaks&&this.peaks.position.set(t.x,this.baseY+(t.y-this.baseY)*.7,t.z),this.haze&&this.haze.position.copy(t),this.clouds&&(this.clouds.position.set(t.x,this.baseY,t.z),this.clouds.rotation.y=e*.0035)}}const td=(s,t,e)=>{const n=Math.max(0,Math.min(1,(e-s)/(t-s)));return n*n*(3-2*n)},es=s=>{let t=(s+Math.PI)%(Math.PI*2);return t<0&&(t+=Math.PI*2),t-Math.PI};class vb{constructor(t,e,n){R(this,"profile");R(this,"replays");R(this,"mode","menu");R(this,"paused",!1);R(this,"input");R(this,"sound");R(this,"physics");R(this,"world",null);R(this,"currentZoneId","honey_run");R(this,"runStats");R(this,"trickPopups",[]);R(this,"toasts",[]);R(this,"runStarted",!1);R(this,"splitDelta",null);R(this,"lastMedal",null);R(this,"wrongWay",!1);R(this,"hint","");R(this,"activeReplay",null);R(this,"replayTime",0);R(this,"replayPlaying",!0);R(this,"replaySpeed",1);R(this,"replayCam","chase");R(this,"garageYaw",-Math.PI*.58);R(this,"garagePitch",.14);R(this,"garageDragging",!1);R(this,"garageLastX",0);R(this,"garageLastY",0);R(this,"canvas");R(this,"visorMudEl");R(this,"renderer");R(this,"scene");R(this,"camera");R(this,"sunLight");R(this,"hemi");R(this,"headLamp");R(this,"sky");R(this,"post");R(this,"sunDir",new D(.4,.6,.4));R(this,"bikeModel");R(this,"ghost");R(this,"particles");R(this,"recorder",new l2);R(this,"modelState");R(this,"callbacks");R(this,"rafId",0);R(this,"lastFrameTime",0);R(this,"physicsAccum",0);R(this,"pendHop",!1);R(this,"pendHopCharge",0);R(this,"pendBarspin",!1);R(this,"pendingStart",0);R(this,"lastQualityAvg",0);R(this,"worldTime",0);R(this,"nextPopupId",1);R(this,"nextToastId",1);R(this,"camPos",new D);R(this,"camLook",new D);R(this,"camInitialized",!1);R(this,"camShake",0);R(this,"camKick",0);R(this,"fpRoll",0);R(this,"fpPitch",0);R(this,"fpYawLead",0);R(this,"fpBlend",1);R(this,"chaseYaw",0);R(this,"flash",0);R(this,"replayState");R(this,"headPos",new D);R(this,"headQuat",new Pe);R(this,"sessionMarker",null);R(this,"lastSafeS",3);R(this,"splitTimes",[]);R(this,"clearedLogIds",new Set);R(this,"logState",new Map);R(this,"hudTickAccum",0);R(this,"runCoinsEarned",0);R(this,"prevTrailS",0);R(this,"wrongWayTimer",0);R(this,"dustAccum",0);R(this,"loop",t=>{this.rafId=requestAnimationFrame(this.loop);const e=Math.min(.05,Math.max(.001,(t-this.lastFrameTime)/1e3));this.lastFrameTime=t,this.worldTime+=e,this.watchFrameRate(e),this.mode==="riding"?this.updateRiding(e):this.mode==="menu"?this.updateMenuCamera(e):this.mode==="garage"?this.updateGarageCamera(e):this.mode==="replay"&&this.updateReplay(e),this.paused||this.bikeModel.update(e);const n=this.bikeModel.root.position;if(this.world&&this.world.updateVisuals(this.worldTime,e,n),this.sky.update(this.camera.position,this.worldTime),this.sunLight.position.copy(n).addScaledVector(this.sunDir,220),this.sunLight.target.position.copy(n),this.sunLight.target.updateMatrixWorld(),this.headLamp.visible){const i=this.bikeModel.root.rotation.y,r=Math.sin(i),a=Math.cos(i);this.headLamp.position.set(n.x+r*.55,n.y+1.08,n.z+a*.55),this.headLamp.target.position.set(n.x+r*13,n.y-.9,n.z+a*13),this.headLamp.target.updateMatrixWorld()}this.flash=Math.max(0,this.flash-e*1.6),this.post.setFlash(this.flash*.7),this.particles.update(e),this.post.render()});R(this,"tracksideSlot",-1);R(this,"activeWheelbase",1.2);R(this,"qualityLevel",0);R(this,"frameAccum",0);R(this,"frameCount",0);R(this,"qualityHold",3);R(this,"basePixelRatio",1);R(this,"debugHop",0);R(this,"onResize",()=>{this.camera.aspect=window.innerWidth/window.innerHeight,this.camera.updateProjectionMatrix(),this.renderer.setSize(window.innerWidth,window.innerHeight),this.post.setSize(window.innerWidth,window.innerHeight,this.renderer.getPixelRatio())});R(this,"onPointerDown",t=>{var e;this.sound.unlock(),this.mode==="garage"&&((e=t.target)==null?void 0:e.id)==="game-canvas"&&(this.garageDragging=!0,this.garageLastX=t.clientX,this.garageLastY=t.clientY)});R(this,"onPointerMove",t=>{if(!this.garageDragging)return;const e=t.clientX-this.garageLastX,n=t.clientY-this.garageLastY;this.garageLastX=t.clientX,this.garageLastY=t.clientY,this.garageYaw-=e*.01,this.garagePitch=Math.max(.04,Math.min(.9,this.garagePitch+n*.008))});R(this,"onPointerUp",()=>{this.garageDragging=!1});this.canvas=t,this.visorMudEl=e,this.callbacks=n,this.profile=Kv(),this.replays=pc(),this.input=new n2,this.input.setTiltEnabled(this.profile.settings.tiltSteering),this.sound=new uv,this.sound.setVolume(this.profile.settings.volume),this.renderer=new dv({canvas:this.canvas,antialias:!0,powerPreference:"high-performance"}),this.basePixelRatio=Math.min(window.devicePixelRatio||1,1.75),this.renderer.setPixelRatio(this.basePixelRatio),this.renderer.setSize(window.innerWidth,window.innerHeight),this.renderer.shadowMap.enabled=this.profile.settings.shadows,this.renderer.shadowMap.type=nd,this.renderer.toneMapping=Xl,this.renderer.toneMappingExposure=1,this.scene=new I0,this.camera=new Pn(this.profile.settings.fov,window.innerWidth/window.innerHeight,.1,9e3),this.sky=new gb,this.scene.add(this.sky.group),this.hemi=new Mf(14412542,3878694,.9),this.scene.add(this.hemi),this.sunLight=new Af(16774625,2.6),this.sunLight.castShadow=this.profile.settings.shadows,this.sunLight.shadow.mapSize.set(2048,2048),this.sunLight.shadow.camera.near=10,this.sunLight.shadow.camera.far=520;const i=58;this.sunLight.shadow.camera.left=-i,this.sunLight.shadow.camera.right=i,this.sunLight.shadow.camera.top=i,this.sunLight.shadow.camera.bottom=-i,this.sunLight.shadow.bias=-4e-4,this.sunLight.shadow.normalBias=.12,this.scene.add(this.sunLight),this.scene.add(this.sunLight.target),this.headLamp=new wf(16773330,30,80,.6,.9,1.15),this.headLamp.visible=!1,this.scene.add(this.headLamp),this.scene.add(this.headLamp.target);const r=this.getActiveBikeSpec();this.activeWheelbase=r.wheelbase;const a=Xs(this.profile,this.profile.selectedBikeId),o=Ar(this.profile,this.profile.selectedBikeId);this.bikeModel=new Yd(r,a,o),this.scene.add(this.bikeModel.root),this.physics=new o2(r,{onHop:l=>this.handleHop(l),onLanding:(l,c,u,f,h)=>this.handleLanding(l,c,u,f,h),onPumpBoost:l=>this.handlePumpBoost(l),onTrick:(l,c,u)=>this.handleTrick(l,c,u),onManualComplete:(l,c)=>this.handleManualComplete(l,c),onStoppieComplete:l=>this.handleStoppieComplete(l),onCrash:l=>this.handleCrash(l),onBump:l=>this.handleBump(l)}),this.replayState={...this.physics.state},this.modelState={...this.physics.state},this.ghost=new sb(r,a,o,this.physics.state),this.scene.add(this.ghost.model.root),this.particles=new e2,this.scene.add(this.particles.object),this.post=new mb(this.renderer,this.scene,this.camera),this.post.enabled=this.profile.settings.postFx,this.post.setSize(window.innerWidth,window.innerHeight,this.renderer.getPixelRatio()),this.runStats=this.createEmptyRunStats("honey_run"),this.loadZoneWorld("honey_run"),this.positionBikeAtSpawn(),window.addEventListener("resize",this.onResize),window.addEventListener("pointerdown",this.onPointerDown),window.addEventListener("pointermove",this.onPointerMove),window.addEventListener("pointerup",this.onPointerUp),this.lastFrameTime=performance.now(),this.rafId=requestAnimationFrame(this.loop)}createEmptyRunStats(t){var e;return{zoneId:t,elapsedTime:0,score:0,comboScore:0,comboCount:0,comboTricks:[],maxSpeedKmh:0,maxAirHeight:0,maxAirTime:0,bunnyHops:0,maxManualTime:0,maxManualDist:0,maxStoppieTime:0,logsCleared:0,barspins:0,whips:0,backflips:0,frontflips:0,tabletops:0,spins:0,noHanders:0,pumpBoosts:0,cleanLandings:0,dropStomps:0,mudDistance:0,woodDistance:0,crashes:0,finished:!1,finishTime:0,currentCheckpoint:0,totalCheckpoints:((e=this.world)==null?void 0:e.checkpoints.length)??3,collectedTagIds:Object.keys(this.profile.collectedTags).filter(n=>this.profile.collectedTags[n])}}getActiveBikeSpec(){const t=Bi(this.profile.selectedBikeId),e=Xs(this.profile,t.id);return Zd(t,e)}refreshBikeAppearance(){const t=this.getActiveBikeSpec(),e=Xs(this.profile,this.profile.selectedBikeId),n=Ar(this.profile,this.profile.selectedBikeId);this.physics.setSpec(t),this.activeWheelbase=t.wheelbase,this.bikeModel.rebuild(t,e,n),this.ghost.rebuild(t,e,n),this.bikeModel.setFirstPerson(this.mode==="riding"&&this.profile.settings.cameraMode==="first_person")}applySettings(){this.renderer.shadowMap.enabled=this.profile.settings.shadows&&this.qualityLevel<6,this.sunLight.castShadow=this.profile.settings.shadows&&this.qualityLevel<6,this.post.enabled=this.profile.settings.postFx&&this.qualityLevel<5,this.camera.fov=this.profile.settings.fov,this.camera.updateProjectionMatrix(),this.sound.setVolume(this.profile.settings.volume),this.input.setTiltEnabled(this.profile.settings.tiltSteering),this.bikeModel.setFirstPerson(this.mode==="riding"&&this.profile.settings.cameraMode==="first_person"),Qn(this.profile),this.callbacks.onProfileChange(this.profile)}loadZoneWorld(t){if(this.world&&this.world.zoneId===t)return;this.world&&(this.scene.remove(this.world.group),this.world.dispose()),this.currentZoneId=t,this.world=eb(t),this.scene.add(this.world.group);for(const i of this.world.cargoTags){const r=this.world.cargoTagMeshes.get(i.id);r&&(r.visible=!this.profile.collectedTags[i.id])}const e=this.world.theme,n=this.world.trail;this.sky.apply(e,n.pts[n.pts.length-1].y),this.scene.fog=new ec(e.fogColor,e.fogNear,e.fogFar),this.sunDir.set(...e.sunDir).normalize(),this.sunLight.color.setHex(e.sunColor),this.sunLight.intensity=e.sunIntensity,this.hemi.color.setHex(e.hemiSky),this.hemi.groundColor.setHex(e.hemiGround),this.hemi.intensity=e.hemiIntensity,this.renderer.toneMappingExposure=e.exposure,this.headLamp.visible=!!e.night,e.night&&this.headLamp.color.setHex(e.night.lamp),this.sound.setAmbience(e.ambience.wind,e.ambience.tone,e.ambience.birdsong,!!e.night)}positionBikeAtSpawn(){if(!this.world)return;const t=this.world.spawn;this.physics.reset(t.x,t.y,t.z,t.yaw),this.applyToModel(this.physics.state),this.camInitialized=!1}startZone(t){var e,n;if(this.sound.unlock(),this.world&&this.world.zoneId===t){this.beginZone(t);return}(n=(e=this.callbacks).onLoading)==null||n.call(e,yi(t)),window.clearTimeout(this.pendingStart),this.pendingStart=window.setTimeout(()=>this.beginZone(t),60)}beginZone(t){this.wrongWayTimer=0,this.pendHop=!1,this.pendBarspin=!1,this.camera.clearViewOffset(),this.qualityHold=2.5,this.loadZoneWorld(t),this.refreshBikeAppearance(),this.mode="riding",this.paused=!1,this.sessionMarker=null,this.clearedLogIds.clear(),this.logState.clear(),this.runCoinsEarned=0,this.trickPopups=[],this.particles.clear(),this.recorder.reset(),this.positionBikeAtSpawn(),this.runStats=this.createEmptyRunStats(t),this.ghost.load(t),this.runStarted=!1,this.splitTimes=[],this.splitDelta=null,this.lastMedal=null,this.lastSafeS=3,this.prevTrailS=3,this.wrongWay=!1,this.fpBlend=1,this.profile.settings.tiltSteering&&this.input.calibrateTilt(),this.bikeModel.setFirstPerson(this.profile.settings.cameraMode==="first_person"),this.callbacks.onModeChange("riding"),this.callbacks.onPauseChange(!1),this.callbacks.onHudUpdate()}restartRun(){this.startZone(this.currentZoneId)}respawnAtCheckpoint(){if(this.wrongWayTimer=0,!this.world)return;const t=this.world.trail;let e=Math.max(3,this.lastSafeS);for(let r=0;r<3;r++){for(const a of t.feats)e>a.s0-12&&e<a.s0+a.len+4&&(e=Math.max(3,a.s0-14));for(const a of this.world.structures){if(a.id==="start_deck")continue;const o=t.locate(a.x,a.z,20);o&&e>o.s-a.length*.5-10&&e<o.s+a.length*.5+4&&(e=Math.max(3,o.s-a.length*.5-12))}}const n=t.poseAt(e),i=this.world.sampleGround(n.x,n.z,1e6);this.physics.reset(n.x,i.height+.02,n.z,n.yaw,e>14?7.5:0),this.prevTrailS=e,this.runStats.comboScore=0,this.runStats.comboCount=0,this.runStats.comboTricks=[],this.camInitialized=!1,this.fpBlend=1,this.pushPopup("REWIND",0,"#93c5fd")}openMenu(){this.ghost.model.root.visible=!1,this.camera.clearViewOffset(),this.mode="menu",this.paused=!1,this.sound.silenceContinuous(),this.setVisorMud(0),this.post.setSpeed(0),this.refreshBikeAppearance(),this.bikeModel.setFirstPerson(!1),this.positionBikeAtSpawn(),this.callbacks.onModeChange("menu"),this.callbacks.onPauseChange(!1)}openGarage(){this.ghost.model.root.visible=!1,this.mode="garage",this.paused=!1,this.sound.silenceContinuous(),this.setVisorMud(0),this.post.setSpeed(0),this.refreshBikeAppearance(),this.bikeModel.setFirstPerson(!1),this.positionBikeAtSpawn(),this.callbacks.onModeChange("garage")}startReplay(t){this.ghost.model.root.visible=!1,this.camera.clearViewOffset(),this.sound.unlock(),this.loadZoneWorld(t.zoneId);const e=Bi(t.bikeId),n=Xs(this.profile,t.bikeId);this.bikeModel.rebuild(e,n,t.livery),this.activeReplay=t,this.replayTime=0,this.replayPlaying=!0,this.replaySpeed=1,this.replayCam="chase",this.mode="replay",this.paused=!1,this.sound.silenceContinuous(),this.setVisorMud(0),this.post.setSpeed(0),this.camInitialized=!1,this.bikeModel.setFirstPerson(!1),this.callbacks.onModeChange("replay")}setReplayCam(t){this.replayCam=t,this.bikeModel.setFirstPerson(t==="helmet"),this.camInitialized=!1}saveCurrentRunReplay(){if(!this.recorder.hasFrames())return null;const t=yi(this.currentZoneId),e=Ar(this.profile,this.profile.selectedBikeId),n=this.recorder.buildSavedReplay(this.currentZoneId,t.name,this.profile.selectedBikeId,e,this.runStats.elapsedTime,this.runStats.score,this.runStats.finished);return this.replays=jv(n),this.callbacks.onReplaysChange(this.replays),this.pushToast("REPLAY SAVED",`${t.name} · ${n.duration.toFixed(1)}s`,"#38bdf8"),n}removeReplay(t){this.replays=Jv(t),this.callbacks.onReplaysChange(this.replays)}togglePause(t){this.mode==="riding"&&(this.paused=t!==void 0?t:!this.paused,this.paused&&this.sound.silenceContinuous(),this.callbacks.onPauseChange(this.paused))}cycleCamera(){const t=["first_person","chase","action"],e=t.indexOf(this.profile.settings.cameraMode),n=t[(e+1)%t.length];this.profile.settings.cameraMode=n,this.bikeModel.setFirstPerson(this.mode==="riding"&&n==="first_person"),this.camInitialized=!1,Qn(this.profile),this.callbacks.onProfileChange(this.profile);const i={first_person:"HELMET CAM",chase:"CHASE CAM",action:"LOW CHASE"};this.pushPopup(i[n],0,"#e2e8f0")}getMedalFor(t,e){if(e===void 0)return null;const n=yi(t).medals;return e<=n.gold?"gold":e<=n.silver?"silver":e<=n.bronze?"bronze":null}handleHop(t){this.sound.playHop(),this.runStats.bunnyHops+=1;const e=this.physics.state;this.particles.burst(e.x,e.y,e.z,-e.vx*.15,.6,-e.vz*.15,e.surface,8)}handlePumpBoost(t){this.sound.playPumpBoost(),this.runStats.pumpBoosts+=1,this.runStats.score+=100,this.pushPopup(`PUMP +${Math.max(1,Math.round(t*3.6))} KM/H`,100,"#38bdf8")}handleTrick(t,e,n){this.sound.playTrick(),t==="BARSPIN"&&(this.runStats.barspins+=1),t==="WHIP"&&(this.runStats.whips+=1),t==="BACKFLIP"&&(this.runStats.backflips+=1),t==="FRONTFLIP"&&(this.runStats.frontflips+=1),t==="TABLETOP"&&(this.runStats.tabletops+=1),(t==="360"||t==="720"||t==="1080")&&(this.runStats.spins+=1),t==="NO-HANDER"&&(this.runStats.noHanders+=1),this.addComboTrick(t,e,n)}handleManualComplete(t,e){t>this.runStats.maxManualTime&&(this.runStats.maxManualTime=t),e>this.runStats.maxManualDist&&(this.runStats.maxManualDist=e);const n=Math.round(t*140+e*6);this.runStats.score+=n,this.pushPopup(`MANUAL ${t.toFixed(1)}s`,n,"#fbbf24")}handleStoppieComplete(t){t>this.runStats.maxStoppieTime&&(this.runStats.maxStoppieTime=t);const e=Math.round(t*240);this.runStats.score+=e,this.pushPopup(`STOPPIE ${t.toFixed(1)}s`,e,"#38bdf8")}handleBump(t){this.camShake=Math.max(this.camShake,Math.min(.5,t*1.6)),this.camKick=Math.max(this.camKick,t*.5),t>.1&&this.sound.playLanding(Math.min(1,t*2.5),this.physics.state.surface)}handleLanding(t,e,n,i,r){const a=this.physics.state;if(this.sound.playLanding(e/12,a.surface),n>2.2&&t!=="sketchy"&&this.sound.playCheer(Math.min(.8,n/6)),this.camShake=Math.max(this.camShake,Math.min(.45,e*.03)),this.camKick=Math.max(this.camKick,Math.min(.5,e*.035)),this.rumble(Math.min(1,e/11),140),this.particles.burst(a.x,a.y,a.z,a.vx*.2,1,a.vz*.2,a.surface,t==="sketchy"?22:14),n>this.runStats.maxAirHeight&&(this.runStats.maxAirHeight=n),i>this.runStats.maxAirTime&&(this.runStats.maxAirTime=i),n>1.6&&this.addComboTrick(`${n.toFixed(1)} m AIR`,Math.round(n*80),"#fb923c"),t!=="sketchy")if(this.runStats.cleanLandings+=1,r&&(this.runStats.dropStomps+=1,this.addComboTrick("DROP",200,"#f97316")),this.runStats.comboScore>0){const o=Math.min(4,1+(this.runStats.comboCount-1)*.35),l=Math.round(this.runStats.comboScore*o*(t==="stomped"?1.25:1));this.runStats.score+=l,l>0&&this.checkComboChallenge(l);const c=this.runStats.comboTricks.filter(f=>!f.endsWith("AIR")&&f!=="DROP").length,u=(t==="stomped"?"STOMPED":"CLEAN")+(c>=2?` · ${c}-TRICK COMBO`:"");this.pushPopup(u,l,t==="stomped"?"#a3e635":"#4ade80")}else t==="stomped"&&i>.5&&(this.runStats.score+=80,this.pushPopup("STOMPED",80,"#a3e635"));else{const o=Math.round(this.runStats.comboScore*.4);this.runStats.score+=o,this.pushPopup("SKETCHY",o,"#f59e0b")}this.runStats.comboScore=0,this.runStats.comboCount=0,this.runStats.comboTricks=[]}handleCrash(t){this.sound.playCrash(),this.camShake=.8,this.flash=1,this.rumble(1,380),this.runStats.crashes+=1,this.runStats.comboScore=0,this.runStats.comboCount=0,this.runStats.comboTricks=[];const e=this.physics.state;this.particles.burst(e.x,e.y+.3,e.z,e.vx*.3,2.2,e.vz*.3,e.surface,34),this.pushPopup(t.toUpperCase(),0,"#f87171")}rumble(t,e){var n,i;if(!(!this.input.getLastState().usingGamepad||t<.15))try{const r=navigator.getGamepads?navigator.getGamepads():[];for(const a of r){const o=a==null?void 0:a.vibrationActuator;(i=(n=o==null?void 0:o.playEffect)==null?void 0:n.call(o,"dual-rumble",{duration:e,strongMagnitude:t,weakMagnitude:t*.6}))==null||i.catch(()=>{})}}catch{}}addComboTrick(t,e,n){this.runStats.comboScore+=e,this.runStats.comboCount+=1,this.runStats.comboTricks.push(t),this.pushPopup(t,e,n)}pushPopup(t,e,n){this.trickPopups.unshift({id:this.nextPopupId++,text:t,points:e,color:n,timeLeft:2.2}),this.trickPopups.length>4&&this.trickPopups.pop()}pushToast(t,e,n){this.toasts.unshift({id:this.nextToastId++,title:t,subtitle:e,accent:n,timeLeft:3.8}),this.toasts.length>3&&this.toasts.pop()}watchFrameRate(t){if(document.hidden||this.paused)return;if(this.qualityHold>0){this.qualityHold-=t;return}if(this.frameAccum+=t,this.frameCount++,this.frameAccum<1.6)return;const e=this.frameAccum/this.frameCount;this.frameAccum=0,this.frameCount=0,e>1/43&&this.qualityLevel<6&&!(this.lastQualityAvg>0&&e>this.lastQualityAvg*.92)&&(this.lastQualityAvg=e,this.qualityLevel++,this.applyQuality(),this.qualityHold=1.2)}applyQuality(){const t=this.qualityLevel,e=[1,.8,.66,.66,.55,.55,.45][t]*this.basePixelRatio;this.renderer.setPixelRatio(Math.max(.5,e)),this.post.setBloom(t<3),t>=4&&this.sunLight.shadow.mapSize.set(1024,1024),t>=4&&this.sunLight.shadow.map&&(this.sunLight.shadow.map.dispose(),this.sunLight.shadow.map=null),this.post.enabled=this.profile.settings.postFx&&t<5,t>=6&&(this.renderer.shadowMap.enabled=!1,this.sunLight.castShadow=!1),this.renderer.setSize(window.innerWidth,window.innerHeight),this.post.setSize(window.innerWidth,window.innerHeight,this.renderer.getPixelRatio())}applyToModel(t){const e=this.modelState;if(Object.assign(e,t),t.grounded&&!t.crashed){const n=this.physics_wheelbase()*.5;t.pivotMode==="rear"?e.y=t.y-Math.sin(t.pitch)*n:t.pivotMode==="front"&&(e.y=t.y+Math.sin(t.pitch)*n)}this.bikeModel.applyPhysicsState(e)}physics_wheelbase(){return this.activeWheelbase}debugSim(t,e={},n=0){const i=Math.round(t*60);for(let r=0;r<i;r++){const a={...e};if(n>0&&this.world){const o=this.physics.state,l=this.world.trail.poseAt(Math.max(0,o.trailS)+6+Math.abs(o.speed)*.55),c=es(Math.atan2(l.x-o.x,l.z-o.z)-o.yaw);e.steer===void 0&&(a.steer=Math.max(-1,Math.min(1,c*2.6))),e.lean===void 0&&(a.lean=o.grounded&&Math.abs(a.steer??0)>.35?a.steer:0),e.throttle===void 0&&(a.throttle=o.speed<n?1:0);for(const u of this.world.hopLogs){const f=(u.s-o.trailS)/Math.max(1,o.speed);f>.22&&f<.75?(this.debugHop=Math.min(1,this.debugHop+2.6/60),a.hopHeld=!0,a.hopCharge=this.debugHop):f<=.22&&f>.08&&this.debugHop>0&&(a.hopJustReleased=!0,a.hopCharge=this.debugHop,this.debugHop=0)}}this.updateRiding(1/60,a)}}debugWarp(t,e=8){if(!this.world)return;const n=this.world.trail.poseAt(t),i=this.world.sampleGround(n.x,n.z,1e6);this.physics.reset(n.x,i.height+.02,n.z,n.yaw,e),this.prevTrailS=t,this.lastSafeS=t,this.camInitialized=!1}updateRiding(t,e){var f,h;const n=this.input.poll(t,this.profile.settings);if(e&&Object.assign(n,e),n.pausePressed){this.togglePause();return}if(this.paused)return;if(n.cameraTogglePressed&&this.cycleCamera(),n.checkpointPressed&&this.respawnAtCheckpoint(),n.restartPressed){this.restartRun();return}if(n.setMarkerPressed){const d=this.physics.state;d.grounded&&!d.crashed&&(this.sessionMarker={x:d.x,y:d.y,z:d.z,yaw:d.yaw},this.pushPopup("MARKER SET",0,"#a3e635"))}if(n.gotoMarkerPressed&&this.sessionMarker){const d=this.sessionMarker;this.physics.reset(d.x,d.y+.05,d.z,d.yaw),this.camInitialized=!1,this.pushPopup("BACK TO MARKER",0,"#38bdf8")}const i=1/120;this.physicsAccum=Math.min(.1,this.physicsAccum+t);const r=this.physics.state.x,a=this.physics.state.z;let o=!0;if(this.world)for(n.hopJustReleased&&(this.pendHop=!0,this.pendHopCharge=n.hopCharge),n.barspinPressed&&(this.pendBarspin=!0);this.physicsAccum>=i;)n.hopJustReleased=o&&this.pendHop,n.barspinPressed=o&&this.pendBarspin,n.hopJustReleased&&(n.hopCharge=this.pendHopCharge),this.physics.step(i,n,this.world),this.physicsAccum-=i,o&&(this.pendHop=!1,this.pendBarspin=!1),o=!1;const l=this.physics.state;if(l.crashed&&l.crashTimer>2.1&&this.respawnAtCheckpoint(),!this.runStarted&&this.world&&!l.crashed&&(l.trailS>=this.world.startS||Math.hypot(l.x-this.world.spawn.x,l.z-this.world.spawn.z)>16)&&(this.runStarted=!0,this.sound.playCheckpoint(),this.pushPopup("GO",0,"#a3e635")),this.runStarted&&!this.runStats.finished&&(this.runStats.elapsedTime+=t),l.trailS>=0&&!l.crashed){l.grounded&&l.onTrail&&l.speed>3&&l.trailS>this.lastSafeS+1&&(this.lastSafeS=l.trailS-16);const d=l.trailS-this.prevTrailS;d<-.02&&l.speed>2.5&&!this.runStats.finished?this.wrongWayTimer+=t:d>.01&&(this.wrongWayTimer=0),this.wrongWay=this.wrongWayTimer>1.2,this.prevTrailS=l.trailS}const c=Math.abs(l.speed)*3.6;c>this.runStats.maxSpeedKmh&&(this.runStats.maxSpeedKmh=c),l.manualActive&&(l.manualDist>this.runStats.maxManualDist&&(this.runStats.maxManualDist=l.manualDist),l.manualTime>this.runStats.maxManualTime&&(this.runStats.maxManualTime=l.manualTime)),l.stoppieActive&&l.stoppieTime>this.runStats.maxStoppieTime&&(this.runStats.maxStoppieTime=l.stoppieTime),!l.grounded&&!l.crashed&&(l.airTime>this.runStats.maxAirTime&&(this.runStats.maxAirTime=l.airTime),l.airPeakHeight>this.runStats.maxAirHeight&&(this.runStats.maxAirHeight=l.airPeakHeight)),this.checkHopLogs(l);const u=Math.hypot(l.x-r,l.z-a);l.grounded&&!l.crashed&&u>.001&&u<3&&(l.surface==="mud"&&(this.runStats.mudDistance+=u),l.surface==="wood"&&(this.runStats.woodDistance+=u)),this.emitTrailParticles(t,l),this.checkCheckpoints(l),this.checkCargoTags(l),this.evaluateZoneChallenges(),this.applyToModel(l),(h=(f=this.bikeModel).update)==null||h.call(f,t),this.sound.updateContinuous(l,l.pedalCadence>.3&&l.grounded),this.runStarted&&this.recorder.record(this.runStats.elapsedTime,t,this.modelState),this.setVisorMud(this.profile.settings.cameraMode==="first_person"?l.mudVisorAmount:0),this.updateRidingCamera(t,l,this.profile.settings.cameraMode),this.ghost.update(this.runStats.elapsedTime,t,this.runStarted&&!this.runStats.finished&&this.profile.settings.ghost,l.x,l.z);for(let d=this.trickPopups.length-1;d>=0;d--)this.trickPopups[d].timeLeft-=t,this.trickPopups[d].timeLeft<=0&&this.trickPopups.splice(d,1);for(let d=this.toasts.length-1;d>=0;d--)this.toasts[d].timeLeft-=t,this.toasts[d].timeLeft<=0&&this.toasts.splice(d,1);this.splitDelta&&(this.splitDelta.timeLeft-=t,this.splitDelta.timeLeft<=0&&(this.splitDelta=null)),this.hudTickAccum+=t,this.hudTickAccum>=.033&&(this.hudTickAccum=0,this.hint=this.computeHint(l),this.callbacks.onHudUpdate())}computeHint(t){if(!this.world||!this.profile.settings.showKeyHints||t.crashed||this.runStats.finished)return"";if(!this.runStarted)return"<kbd>W</kbd> pedal &nbsp; <kbd>A</kbd><kbd>D</kbd> steer &nbsp; <kbd>S</kbd> brake — the clock starts at the gate";if(!t.grounded)return t.airTime>.35&&t.airPeakHeight>1.2?"<kbd>←</kbd><kbd>→</kbd> whip &nbsp; <kbd>F</kbd> barspin &nbsp; <kbd>G</kbd> tabletop &nbsp; <kbd>H</kbd> no-hander &nbsp; <kbd>↓</kbd><kbd>↑</kbd> flip &nbsp; <kbd>A</kbd>+<kbd>←</kbd> 360":"";if(t.pivotMode==="rear"&&t.balance>.15)return"Feather <kbd>↓</kbd> to hold the green zone · <kbd>S</kbd> drops the front wheel";if(t.pivotMode==="front"&&t.balance<-.15)return"Ease off <kbd>S</kbd> if the rear climbs too high";if(t.trailS<0)return"";const e=this.world.trail,n=10+Math.abs(t.speed)*1.9;for(const r of e.feats){const a=r.s0-t.trailS;if(!(a<-r.len||a>n)&&!(a<-2&&r.kind!=="rollers"&&r.kind!=="mud"&&r.kind!=="rocks"&&r.kind!=="roots"))switch(r.kind){case"log":return"Hold <kbd>SPACE</kbd> to crouch, release just before the log to hop it — or take the gap beside it";case"rollers":return"Hold <kbd>SHIFT</kbd> down the back of each roller to pump for free speed";case"table":return"Tabletop — stay off the brakes and land on the far slope";case"double":return"Gap jump — commit. Too slow and you will come up short";case"ledge":return"Drop — keep your speed, stay level, land both wheels together";case"mud":return"Mud — slow and slippery, keep it straight";case"rocks":return"Rock garden — stay loose and off the brakes";case"roots":return"Roots — light on the bars, no sudden steering";case"mound":return""}}for(const r of this.world.structures){if(r.id==="start_deck")continue;const a=Math.hypot(r.x-t.x,r.z-t.z)-r.length*.5;if(a<n&&a>-2)return r.kind==="kicker"?"Wooden kicker — hit it straight":"Timber bridge — it is narrow, look where you want to go"}const i=Math.min(e.pts.length-1,Math.max(0,Math.round(t.trailS+n*.6)));return Math.abs(e.pts[i].curv)>.045?"Berm — steer with <kbd>A</kbd><kbd>D</kbd> and lean <kbd>←</kbd><kbd>→</kbd> into it for more grip":t.speed>5&&this.runStats.maxManualTime<2?"Clear straight: hold <kbd>↓</kbd> to lift the front wheel into a manual":t.speed>6&&this.runStats.maxStoppieTime<1?"Try a stoppie: hold <kbd>↑</kbd> and squeeze <kbd>S</kbd>":""}emitTrailParticles(t,e){if(!e.grounded||e.crashed)return;const n=Math.abs(e.speed);if(n<3)return;const i=Math.sin(e.yaw),r=Math.cos(e.yaw),a=e.surface==="mud"?46:e.sliding>.25?60*e.sliding:e.surface==="wood"?0:3+n*.7;for(this.dustAccum+=a*t;this.dustAccum>=1;){this.dustAccum-=1;const o=this.physics_wheelbase()*.5;this.particles.emit(e.x-i*o,e.y+.06,e.z-r*o,-e.vx*.12,e.surface==="mud"?2.6:.7+e.sliding*1.2,-e.vz*.12,e.surface,e.sliding>.25||e.surface==="mud"?1.4:1)}}checkHopLogs(t){if(!(!this.world||this.world.hopLogs.length===0||t.crashed||t.trailS<0))for(const e of this.world.hopLogs){if(this.clearedLogIds.has(e.id))continue;const n=t.trailS-e.s;if(n>-.9&&n<.9){const i=this.world.trail.locate(t.x,t.z,12);if(!i||i.lat*e.side>e.edge-.1){this.logState.set(e.id,-1);continue}const r=t.y-e.y,a=this.logState.get(e.id);this.logState.set(e.id,a===void 0?r:Math.min(a,r))}else if(n>=.9&&n<6){const i=this.logState.get(e.id);i!==void 0&&(this.logState.delete(e.id),i>=e.height*.9&&(this.clearedLogIds.add(e.id),this.runStats.logsCleared+=1,this.runStats.score+=220,this.sound.playTrick(),this.pushPopup(`CLEARED ${e.label.toUpperCase()}`,220,"#a3e635")))}}}checkCheckpoints(t){var a;if(!this.world||this.runStats.finished||t.crashed)return;const e=this.runStats.currentCheckpoint;if(e>=this.world.checkpoints.length)return;const n=this.world.checkpoints[e];if(t.trailS<n.s||t.trailS>n.s+30||Math.hypot(t.x-n.x,t.z-n.z)>n.width+28)return;this.runStats.currentCheckpoint+=1,this.splitTimes.push(this.runStats.elapsedTime);const i=(a=this.profile.bestSplits)==null?void 0:a[this.currentZoneId],r=i&&i[e]!==void 0?this.runStats.elapsedTime-i[e]:null;if(this.splitDelta={value:r,label:n.label??"",timeLeft:3.2},n.isFinish){this.runStats.finished=!0,this.runStats.finishTime=this.runStats.elapsedTime,this.sound.playFinish(),this.sound.playCheer(1);let o=!1;const l=this.profile.bestTimes[this.currentZoneId];(l===void 0||this.runStats.finishTime<l)&&(this.profile.bestTimes[this.currentZoneId]=Math.round(this.runStats.finishTime*100)/100,this.profile.bestSplits||(this.profile.bestSplits={}),this.profile.bestSplits[this.currentZoneId]=this.splitTimes.slice(),ib(this.currentZoneId,this.runStats.finishTime,this.recorder.getFrames()),o=!0);const c=this.profile.bestScores[this.currentZoneId]??0;this.runStats.score>c&&(this.profile.bestScores[this.currentZoneId]=Math.round(this.runStats.score)),this.lastMedal=this.getMedalFor(this.currentZoneId,this.runStats.finishTime);const f=40+(this.lastMedal==="gold"?150:this.lastMedal==="silver"?90:this.lastMedal==="bronze"?50:0)+Math.round(this.runStats.score*.02);this.awardMudCoins(f),this.runCoinsEarned+=f,this.evaluateZoneChallenges(),this.saveCurrentRunReplay(),Qn(this.profile),this.callbacks.onProfileChange(this.profile),this.callbacks.onRunFinished({...this.runStats},o,this.runCoinsEarned)}else this.sound.playCheckpoint(),this.runStats.score+=150}checkCargoTags(t){if(!(!this.world||this.world.cargoTags.length===0))for(const e of this.world.cargoTags){if(this.profile.collectedTags[e.id])continue;const n=t.x-e.x,i=t.y+.8-e.y,r=t.z-e.z;if(n*n+i*i*.6+r*r<2.3*2.3){this.profile.collectedTags[e.id]=!0,this.runStats.collectedTagIds.push(e.id);const a=this.world.cargoTagMeshes.get(e.id);a&&(a.visible=!1),this.sound.playCargoTag(),this.particles.burst(e.x,e.y,e.z,0,2,0,"sparkle",26),this.awardMudCoins(45),this.runCoinsEarned+=45,this.runStats.score+=350;const o=this.world.cargoTags.filter(l=>this.profile.collectedTags[l.id]).length;this.pushToast("COWBELL",`${e.label} (${o}/${this.world.cargoTags.length}) · +45 credits`,"#facc15"),Qn(this.profile),this.callbacks.onProfileChange(this.profile)}}}checkComboChallenge(t){const e=yi(this.currentZoneId);for(const n of e.challenges)n.type==="combo_score"&&!this.profile.completedChallenges[n.id]&&t>=n.target&&this.completeChallenge(n)}evaluateZoneChallenges(){const t=yi(this.currentZoneId),e=this.runStats,n=this.world?this.world.cargoTags.filter(i=>this.profile.collectedTags[i.id]).length:0;for(const i of t.challenges){if(this.profile.completedChallenges[i.id])continue;let r=!1;switch(i.type){case"speed":r=e.maxSpeedKmh>=i.target;break;case"air_height":r=e.maxAirHeight>=i.target;break;case"air_time":r=e.maxAirTime>=i.target;break;case"bunny_hop":r=e.bunnyHops>=i.target;break;case"manual_time":r=e.maxManualTime>=i.target;break;case"manual_dist":r=e.maxManualDist>=i.target;break;case"stoppie_time":r=e.maxStoppieTime>=i.target;break;case"log_clear":r=e.logsCleared>=i.target;break;case"barspin":r=e.barspins>=i.target;break;case"whip":r=e.whips>=i.target;break;case"backflip":r=e.backflips>=i.target;break;case"frontflip":r=e.frontflips>=i.target;break;case"tabletop":r=e.tabletops>=i.target;break;case"spin":r=e.spins>=i.target;break;case"nohander":r=e.noHanders>=i.target;break;case"pump_boosts":r=e.pumpBoosts>=i.target;break;case"clean_landings":r=e.cleanLandings>=i.target;break;case"drop_stomp":r=e.dropStomps>=i.target;break;case"mud_traverse":r=e.mudDistance>=i.target;break;case"wood_ride":r=e.woodDistance>=i.target;break;case"total_score":r=e.score>=i.target;break;case"cargo_tags":r=n>=i.target;break;case"finish_run":r=e.finished;break;case"finish_time":r=e.finished&&e.finishTime<=i.target;break;case"no_crash_finish":r=e.finished&&e.crashes===0;break}r&&this.completeChallenge(i)}}completeChallenge(t){this.profile.completedChallenges[t.id]=!0,this.awardMudCoins(t.reward),this.runCoinsEarned+=t.reward,this.sound.playChallengeComplete(),this.pushToast("CHALLENGE COMPLETE",`${t.title} · +${t.reward} credits`,"#a3e635"),Qn(this.profile),this.callbacks.onProfileChange(this.profile)}awardMudCoins(t){this.profile.mudCoins+=t}updateRidingCamera(t,e,n){this.camShake=Math.max(0,this.camShake-t*2.4),this.camKick=Math.max(0,this.camKick-t*3.2);const i=Math.abs(e.speed),r=e.grounded&&!e.crashed?(e.surface==="rock"?.03:e.surface==="wood"?.012:.006)*td(2,14,i):0,a=this.camShake*.07+r,o=(Math.random()-.5)*a,l=(Math.random()-.5)*a-this.camKick*.12,u=(n==="first_person"?this.profile.settings.fov:this.profile.settings.fov-22)+Math.min(13,Math.max(0,(i-7)*.85));this.camera.fov+=(u-this.camera.fov)*Math.min(1,t*5),this.camera.updateProjectionMatrix(),this.post.setSpeed(td(11,24,i)*(n==="first_person"?.7:.4));const f=Math.sin(e.yaw),h=Math.cos(e.yaw),d=n==="first_person"&&!e.crashed?1:0;if(this.fpBlend+=(d-this.fpBlend)*Math.min(1,t*(d?12:5)),n==="first_person"&&!e.crashed){this.bikeModel.getHelmetWorldTransform(this.headPos,this.headQuat);const T=Math.abs(e.flipAccumulator)>.7||!e.grounded&&Math.abs(es(e.pitch))>1,_=e.grounded?e.pitch-e.groundPitch:0,M=e.grounded?0:Math.min(1,Math.abs(e.whipAngle)/1.57);let z=(T?e.pitch-.1:e.grounded?e.groundPitch*.72+_*.42-.17:es(e.pitch)*.5-.2-M*.11)-this.fpPitch;T&&(z=es(z)),this.fpPitch+=z*Math.min(1,t*(T?18:9)),T||(this.fpPitch=es(this.fpPitch));const F=e.roll*.26+e.tabletopAmount*.32;this.fpRoll+=(F-this.fpRoll)*Math.min(1,t*8);const V=Math.max(-.18,Math.min(.18,e.yawVel*.085+e.steerAngle*.14));this.fpYawLead+=(V-this.fpYawLead)*Math.min(1,t*3.8);const B=e.yaw+this.fpYawLead+e.whipAngle*.04+e.spinAngle,N=Math.cos(this.fpPitch),H=Math.sin(this.fpPitch),O=Math.sin(B)*N,$=H,q=Math.cos(B)*N,et=-Math.cos(B),pt=Math.sin(B),xt=Math.cos(this.fpRoll),U=Math.sin(this.fpRoll);this.camera.position.set(this.headPos.x+o,this.headPos.y+.04+l,this.headPos.z),this.camera.up.set(-Math.sin(B)*H*xt+et*U,N*xt,-Math.cos(B)*H*xt+pt*U).normalize(),this.camera.lookAt(this.camera.position.x+O*10,this.camera.position.y+$*10,this.camera.position.z+q*10),this.camPos.copy(this.camera.position),this.camLook.set(e.x+f*4,e.y+1,e.z+h*4),this.chaseYaw=e.yaw,this.camInitialized=!0;return}this.camera.up.set(0,1,0);const m=n==="action",v=e.crashed,p=v?5.2:m?2.9:5,g=v?2.4:m?1.25:2.3,b=v?0:m?3.5:4.5,x=i>2&&!e.crashed?Math.atan2(e.vx,e.vz):e.yaw;this.camInitialized||(this.chaseYaw=e.yaw),this.chaseYaw+=es(x*.6+e.yaw*.4-this.chaseYaw+(Math.abs(es(x-e.yaw))>2,0))*Math.min(1,t*4.5);const y=Math.sin(this.chaseYaw),C=Math.cos(this.chaseYaw),S=new D(e.x-y*p,e.y+g+(e.grounded?0:.4),e.z-C*p);if(this.world){const T=this.world.sampleGround(S.x,S.z,S.y+3).height;S.y<T+.9&&(S.y=T+.9)}const w=new D(e.x+y*b,e.y+.95,e.z+C*b);this.camInitialized?(this.camPos.x+=(S.x-this.camPos.x)*Math.min(1,t*(m?11:7.5)),this.camPos.z+=(S.z-this.camPos.z)*Math.min(1,t*(m?11:7.5)),this.camPos.y+=(S.y-this.camPos.y)*Math.min(1,t*5.5),this.camLook.lerp(w,Math.min(1,t*12))):(this.camPos.copy(S),this.camLook.copy(w),this.camInitialized=!0),this.camera.position.set(this.camPos.x+o,this.camPos.y+l,this.camPos.z),this.camera.lookAt(this.camLook)}updateMenuCamera(t){var a,o;const e=this.bikeModel.root.position;this.applyToModel(this.physics.state),(o=(a=this.bikeModel).update)==null||o.call(a,t);const n=this.physics.state.yaw,i=n+Math.PI*.78+Math.sin(this.worldTime*.16)*.38,r=4.6;this.camera.fov+=(48-this.camera.fov)*Math.min(1,t*4),this.camera.updateProjectionMatrix(),this.camera.up.set(0,1,0),this.camera.position.set(e.x+Math.sin(i)*r,e.y+1.25+Math.sin(this.worldTime*.23)*.12,e.z+Math.cos(i)*r),this.camera.lookAt(e.x-Math.cos(n)*.9,e.y+1,e.z+Math.sin(n)*.9)}updateGarageCamera(t){var l,c;const e=this.bikeModel.root.position;this.applyToModel(this.physics.state),(c=(l=this.bikeModel).update)==null||c.call(l,t);const n=3.3,i=this.physics.state.yaw+this.garageYaw,r=n*Math.cos(this.garagePitch);this.camera.fov+=(40-this.camera.fov)*Math.min(1,t*4);const a=window.innerWidth,o=window.innerHeight;a>760?this.camera.setViewOffset(a,o,a*.19,0,a,o):this.camera.clearViewOffset(),this.camera.updateProjectionMatrix(),this.camera.up.set(0,1,0),this.camera.position.set(e.x+Math.sin(i)*r,e.y+.85+n*Math.sin(this.garagePitch),e.z+Math.cos(i)*r),this.camera.lookAt(e.x,e.y+.82,e.z)}updateReplay(t){var r,a;if(!this.activeReplay||this.activeReplay.frames.length===0)return;const e=this.activeReplay.frames,n=e[e.length-1].t;this.replayPlaying&&(this.replayTime+=t*this.replaySpeed,this.replayTime>n&&(this.replayTime=e[0].t)),this.replayTime<e[0].t&&(this.replayTime=e[0].t),c2(e,this.replayTime,this.replayState),this.bikeModel.applyPhysicsState(this.replayState),(a=(r=this.bikeModel).update)==null||a.call(r,t);const i=this.replayState;if(this.replayCam==="helmet")this.updateRidingCamera(t,i,"first_person");else if(this.replayCam==="orbit"){this.camera.up.set(0,1,0);const o=this.worldTime*.5;this.camera.position.set(i.x+Math.sin(o)*5,i.y+2.1,i.z+Math.cos(o)*5),this.camera.lookAt(i.x,i.y+.9,i.z)}else if(this.replayCam==="trackside"){this.camera.up.set(0,1,0);const o=Math.floor(this.replayTime/3.2),l=this.replayState;if(!this.camInitialized||this.tracksideSlot!==o){this.tracksideSlot=o;const c=16+Math.abs(i.speed)*1.1,u=o%2===0?1:-1,f=l.x+Math.sin(l.yaw)*c-Math.cos(l.yaw)*5.5*u,h=l.z+Math.cos(l.yaw)*c+Math.sin(l.yaw)*5.5*u,d=this.world?this.world.sampleGround(f,h,1e6).height:l.y;this.camPos.set(f,d+1.5,h),this.camInitialized=!0}this.camera.position.copy(this.camPos),this.camera.fov+=(38-this.camera.fov)*Math.min(1,t*6),this.camera.updateProjectionMatrix(),this.camera.lookAt(i.x,i.y+.9,i.z)}else this.updateRidingCamera(t,i,"chase");this.post.setSpeed(0),this.hudTickAccum+=t,this.hudTickAccum>=.06&&(this.hudTickAccum=0,this.callbacks.onHudUpdate())}setVisorMud(t){this.visorMudEl&&(this.visorMudEl.style.opacity=String(Math.min(.88,t*.9)))}dispose(){cancelAnimationFrame(this.rafId),window.removeEventListener("resize",this.onResize),window.removeEventListener("pointerdown",this.onPointerDown),window.removeEventListener("pointermove",this.onPointerMove),window.removeEventListener("pointerup",this.onPointerUp),this.input.dispose(),this.renderer.dispose()}}function ns(s){const t=Math.floor(s/60),e=s%60;return`${t}:${e<10?"0":""}${e.toFixed(2)}`}function bb(s){return["No","One","Two","Three","Four","Five","Six","Seven","Eight","Nine","Ten","Eleven","Twelve"][s]??String(s)}const xb=["gold","silver","bronze"];class yb{constructor(t,e){R(this,"root");R(this,"engine");R(this,"menuSub","home");R(this,"garageTab","bikes");R(this,"showPauseSettings",!1);R(this,"pendingZone",null);R(this,"challengesExpanded",!0);R(this,"finishModalData",null);R(this,"touchHud",!1);R(this,"hudRefs",{});R(this,"hudCache",{});R(this,"replayRefs",{});this.root=t,this.engine=e,this.render()}onModeChange(t){this.finishModalData=null,this.showPauseSettings=!1,t==="menu"&&(this.menuSub="home"),this.render()}showLoading(t){this.root.innerHTML=`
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
    `,this.bindMenuEvents()}buildZonesModalHtml(){const t=this.engine.profile,e=h=>Object.keys(t.collectedTags).filter(d=>t.collectedTags[d]&&d.startsWith(`${h}_bell_`)).length,n={gold:0,silver:0,bronze:0};let i=0,r=0,a=0,o=0,l=0;const c=Kn.map(h=>{const d=h.challenges.filter(w=>t.completedChallenges[w.id]).length,m=h.challenges.length?Math.round(d/h.challenges.length*100):0,v=t.bestTimes[h.id],p=this.engine.getMedalFor(h.id,v),g=Math.min(e(h.id),h.cargoTagCount),b=Math.max(0,Math.min(5,Math.round(h.difficulty)));p&&(n[p]+=1),v!==void 0&&(l+=1),i+=d,r+=h.challenges.length,a+=g,o+=h.cargoTagCount;const x=p==="gold"?null:p==="silver"?"gold":p==="bronze"?"silver":"bronze",y=p?`${p.toUpperCase()} MEDAL`:v!==void 0?"NO MEDAL YET":"NOT RIDDEN",C=p==="gold"&&d===h.challenges.length&&g===h.cargoTagCount,S=Array.from({length:5},(w,T)=>`<i class="diff-pip${T<b?" on":""}"></i>`).join("");return`
        <div class="zone-card${C?" complete":""}" style="--zone:${h.accent}" data-start-zone="${h.id}">
          <div class="zone-card-head">
            <div class="zone-title">
              <div class="zone-sub"><i class="zone-dot"></i><span class="zone-sub-txt">${h.subtitle}</span></div>
              <h3>${h.name}</h3>
            </div>
            <div class="zone-head-right">
              ${p?`<span class="zone-medal-pill ${p}" title="${y}">${p}</span>`:""}
              <div class="zone-diff" title="Difficulty ${b}/5">${S}</div>
            </div>
          </div>
          <p class="zone-desc">${h.description}</p>
          <div class="zone-foot">
            <div class="zone-stats">
              <div><span>Best</span><strong>${v!==void 0?ns(v):"—"}</strong></div>
              <div><span>${x?`<i class="h2-medal ${x}"></i>Target`:"Status"}</span><strong>${x?ns(h.medals[x]):"Gold"}</strong></div>
              <div><span>Tasks</span><strong>${d}/${h.challenges.length}</strong></div>
              ${h.cargoTagCount>0?`<div><span>Bells</span><strong class="bells">${g}/${h.cargoTagCount}</strong></div>`:""}
            </div>
            <span class="btn accent zone-cta">Ride →</span>
          </div>
          <div class="progress-track" title="Tasks ${d}/${h.challenges.length}"><div class="progress-fill" style="width:${m}%;background:${h.accent}"></div></div>
        </div>
      `}).join(""),u=n.gold+n.silver+n.bronze;return`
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
          <span class="zs-lbl">${u}/${Kn.length} medals</span>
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
    `}bindMenuEvents(){var e;this.root.querySelectorAll("[data-action]").forEach(n=>{n.addEventListener("click",()=>{const i=n.dataset.action;i==="open-zones"?(this.menuSub="zones",this.render()):i==="open-garage"?this.engine.openGarage():i==="open-replays"?(this.menuSub="replays",this.render()):i==="open-controls"?(this.menuSub="controls",this.render()):i==="open-settings"?(this.menuSub="settings",this.render()):i==="close-sub"&&(this.menuSub="home",this.render())})}),this.root.querySelectorAll("[data-start-zone]").forEach(n=>{n.addEventListener("click",()=>{const i=n.dataset.startZone;if(!this.engine.profile.seenIntro){this.pendingZone=i,this.menuSub="intro",this.render();return}this.engine.startZone(i)})});const t=this.root.querySelector("#quick-tilt-toggle");t&&t.addEventListener("change",()=>{this.engine.profile.settings.tiltSteering=t.checked,this.engine.applySettings()}),this.root.querySelectorAll("[data-watch-replay]").forEach(n=>{n.addEventListener("click",()=>{const i=n.dataset.watchReplay,r=this.engine.replays.find(a=>a.id===i);r&&this.engine.startReplay(r)})}),this.root.querySelectorAll("[data-delete-replay]").forEach(n=>{n.addEventListener("click",()=>{const i=n.dataset.deleteReplay;this.engine.removeReplay(i),this.render()})}),(e=this.root.querySelector('[data-action="intro-go"]'))==null||e.addEventListener("click",()=>{this.engine.profile.seenIntro=!0,Qn(this.engine.profile),this.engine.startZone(this.pendingZone??"honey_run")}),this.bindSettingsControls()}bindSettingsControls(){const t=this.engine.profile.settings,e=this.root.querySelector("#set-camera"),n=this.root.querySelector("#set-sens"),i=this.root.querySelector("#set-tilt"),r=this.root.querySelector("#set-touch"),a=this.root.querySelector("#set-fov"),o=this.root.querySelector("#set-shadows"),l=this.root.querySelector("#set-vol"),c=this.root.querySelector("#set-units"),u=this.root.querySelector("#set-hints");if(e&&e.addEventListener("change",()=>{t.cameraMode=e.value,this.engine.applySettings()}),n){const d=this.root.querySelector("#val-sens");n.addEventListener("input",()=>{t.steeringSensitivity=parseFloat(n.value),d&&(d.textContent=`${t.steeringSensitivity.toFixed(2)}×`),this.engine.applySettings()})}if(i&&i.addEventListener("change",()=>{t.tiltSteering=i.checked,this.engine.applySettings()}),r&&r.addEventListener("change",()=>{t.touchControls=r.value,this.engine.applySettings()}),a){const d=this.root.querySelector("#val-fov");a.addEventListener("input",()=>{t.fov=parseInt(a.value,10),d&&(d.textContent=`${t.fov}°`),this.engine.applySettings()})}const f=this.root.querySelector("#set-ghost");f&&f.addEventListener("change",()=>{t.ghost=f.checked,this.engine.applySettings()});const h=this.root.querySelector("#set-postfx");if(h&&h.addEventListener("change",()=>{t.postFx=h.checked,this.engine.applySettings()}),o&&o.addEventListener("change",()=>{t.shadows=o.checked,this.engine.applySettings()}),l){const d=this.root.querySelector("#val-vol");l.addEventListener("input",()=>{t.volume=parseFloat(l.value),d&&(d.textContent=`${Math.round(t.volume*100)}%`),this.engine.applySettings()})}c&&c.addEventListener("change",()=>{t.units=c.value,this.engine.applySettings()}),u&&u.addEventListener("change",()=>{t.showKeyHints=u.checked,this.engine.applySettings()})}renderGarage(){const t=this.engine.profile,e=Bi(t.selectedBikeId),n=Xs(t,e.id),i=Zd(e,n),r=Ar(t,e.id);let a="";if(this.garageTab==="bikes")a=ps.map(o=>{const l=t.unlockedBikes.includes(o.id),c=t.selectedBikeId===o.id;return`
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
        `}).join("");else if(this.garageTab==="upgrades")a=[{key:"fork",name:"Suspension Fork",desc:"More pop, air agility & Kashima stanchions at Lv.3"},{key:"shock",name:"Rear Shock",desc:"Plush drop landings & higher high-speed stability"},{key:"tires",name:"Knobby Mud Tyres",desc:"Extra cornering grip, drive & rolling speed"},{key:"brakes",name:"4-Piston Disc Brakes",desc:"Stronger modulation & stoppie control"}].map(l=>{const c=n[l.key],u=zh[c+1],f=[1,2,3].map(h=>`<i class="lvl-pip${h<=c?" on":""}"></i>`).join("");return`
              <div class="upgrade-row">
                <div>
                  <div class="upgrade-title-row">
                    <span class="upgrade-name">${l.name}</span>
                    <span class="lvl-pips" title="Level ${c}/3">${f}</span>
                  </div>
                  <div class="upgrade-desc">${l.desc}</div>
                </div>
                ${c>=3?'<span class="status-tag gold">Maxed</span>':`<button class="btn accent btn-sm" data-upgrade-part="${l.key}" ${t.mudCoins<u?"disabled":""}>${u} CR</button>`}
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
            ${Bh.map((l,c)=>`<button class="pill-btn" data-preset="${c}"><i class="preset-dot" style="background:${l.livery.primaryColor};border-color:${l.livery.accentColor}"></i>${l.name}</button>`).join("")}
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
    `}bindGarageEvents(){var o,l;const t=this.engine.profile;(o=this.root.querySelector("[data-garage-back]"))==null||o.addEventListener("click",()=>{this.engine.openMenu()}),(l=this.root.querySelector("[data-garage-ride]"))==null||l.addEventListener("click",()=>{this.engine.openMenu(),this.menuSub="zones",this.render()}),this.root.querySelectorAll("[data-gtab]").forEach(c=>{c.addEventListener("click",()=>{this.garageTab=c.dataset.gtab,this.renderGarage()})}),this.root.querySelectorAll("[data-select-bike]").forEach(c=>{c.addEventListener("click",u=>{if(u.target.closest("[data-buy-bike]"))return;const f=c.dataset.selectBike;t.unlockedBikes.includes(f)&&(t.selectedBikeId=f,Qn(t),this.engine.refreshBikeAppearance(),this.renderGarage())})}),this.root.querySelectorAll("[data-buy-bike]").forEach(c=>{c.addEventListener("click",()=>{const u=c.dataset.buyBike,f=Bi(u);t.mudCoins>=f.cost&&!t.unlockedBikes.includes(u)&&(t.mudCoins-=f.cost,t.unlockedBikes.push(u),t.selectedBikeId=u,Qn(t),this.engine.sound.playChallengeComplete(),this.engine.refreshBikeAppearance(),this.renderGarage())})}),this.root.querySelectorAll("[data-upgrade-part]").forEach(c=>{c.addEventListener("click",()=>{const u=c.dataset.upgradePart,f=Xs(t,t.selectedBikeId),h=zh[f[u]+1];h&&t.mudCoins>=h&&(t.mudCoins-=h,f[u]+=1,t.upgrades[t.selectedBikeId]={...f},Qn(t),this.engine.sound.playCheckpoint(),this.engine.refreshBikeAppearance(),this.renderGarage())})});const e=c=>{const u=Ar(t,t.selectedBikeId);t.liveries[t.selectedBikeId]={...u,...c},Qn(t),this.engine.refreshBikeAppearance()},n=this.root.querySelector("#liv-primary"),i=this.root.querySelector("#liv-accent"),r=this.root.querySelector("#liv-fork"),a=this.root.querySelector("#liv-rim");n==null||n.addEventListener("input",()=>e({primaryColor:n.value})),i==null||i.addEventListener("input",()=>e({accentColor:i.value})),r==null||r.addEventListener("input",()=>e({forkColor:r.value})),a==null||a.addEventListener("input",()=>e({rimColor:a.value})),this.root.querySelectorAll("[data-pattern]").forEach(c=>{c.addEventListener("click",()=>{e({pattern:c.dataset.pattern}),this.renderGarage()})}),this.root.querySelectorAll("[data-preset]").forEach(c=>{c.addEventListener("click",()=>{const u=parseInt(c.dataset.preset,10),f=Bh[u];f&&(t.liveries[t.selectedBikeId]={...f.livery},Qn(t),this.engine.refreshBikeAppearance(),this.renderGarage())})})}renderRidingShell(){var m,v,p,g;const t=yi(this.engine.currentZoneId),e=this.engine.profile.settings,n=this.engine.world,i=this.touchActive();this.touchHud=i;let r="";this.finishModalData?r=this.buildFinishModalHtml():this.engine.paused&&(r=this.showPauseSettings?this.buildSettingsModalHtml(!0):this.buildPauseModalHtml());const a=n?n.checkpoints[n.checkpoints.length-1].s:1,o=n?n.checkpoints.filter(b=>!b.isFinish).map(b=>`<i class="h2-tick" style="left:${(b.s/a*100).toFixed(1)}%"></i>`).join(""):"",l=this.engine.profile.bestTimes[this.engine.currentZoneId],c=this.engine.getMedalFor(this.engine.currentZoneId,l),u=c==="gold"?null:c==="silver"?"gold":c==="bronze"?"silver":"bronze",f=(u?`<span class="h2-medal ${u}"></span>${u.toUpperCase()} ${ns(t.medals[u])}`:'<span class="h2-medal gold"></span>GOLD')+(l!==void 0?`<span class="h2-sep">·</span>BEST ${ns(l)}`:""),h=()=>e.cameraMode==="first_person"?"HELMET":e.cameraMode==="chase"?"CHASE":"LOW";this.root.innerHTML=`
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
    `;const d=b=>this.root.querySelector(b)??void 0;this.hudRefs={timer:d("#h2-time"),delta:d("#h2-delta"),prog:d("#h2-prog"),dot:d("#h2-dot"),score:d("#h2-score"),combo:d("#h2-combo"),tags:d("#h2-bells"),taskCount:d("#h2-taskcount"),speedNum:d("#h2-kmh"),surface:d("#h2-surface"),balance:d("#h2-balance"),balanceLbl:d("#h2-ballbl"),needle:d("#h2-needle"),hop:d("#h2-hop"),hopFill:d("#h2-hopfill"),feed:d("#h2-feed"),tasks:d("#h2-tasks"),banner:d("#h2-banner"),hint:d("#h2-hint"),camBtn:d("#h2-cam")},this.hudCache={},(m=this.root.querySelector("#h2-cam"))==null||m.addEventListener("click",b=>{b.stopPropagation(),this.engine.cycleCamera(),this.hudRefs.camBtn&&(this.hudRefs.camBtn.textContent=h())}),(v=this.root.querySelector("#h2-rewind"))==null||v.addEventListener("click",()=>this.engine.respawnAtCheckpoint()),(p=this.root.querySelector("#h2-pause"))==null||p.addEventListener("click",()=>this.engine.togglePause(!0)),(g=this.root.querySelector("#h2-tasks-toggle"))==null||g.addEventListener("click",()=>{this.challengesExpanded=!this.challengesExpanded,this.hudRefs.tasks&&(this.hudRefs.tasks.style.display=this.challengesExpanded?"block":"none")}),i&&!this.engine.paused&&!this.finishModalData&&this.bindTouchControls(),this.bindPauseAndFinishEvents()}setText(t,e,n){!e||this.hudCache[t]===n||(this.hudCache[t]=n,e.textContent=n)}setHtml(t,e,n){!e||this.hudCache[t]===n||(this.hudCache[t]=n,e.innerHTML=n)}patchRidingHud(){const t=this.engine,e=t.physics.state,n=t.runStats,i=t.profile.settings,r=yi(t.currentZoneId),a=this.hudRefs;this.setText("time",a.timer,ns(n.elapsedTime)),a.timer&&a.timer.classList.toggle("idle",!t.runStarted);let o="",l="";t.splitDelta&&(t.splitDelta.value===null?o=t.splitDelta.label:(o=`${t.splitDelta.value<=0?"−":"+"}${Math.abs(t.splitDelta.value).toFixed(2)}`,l=t.splitDelta.value<=0?"ahead":"behind")),this.setText("delta",a.delta,o),a.delta&&this.hudCache.deltaCls!==l&&(this.hudCache.deltaCls=l,a.delta.className=`h2-delta ${l}`);const c=t.world;if(c&&a.prog&&a.dot){const v=c.checkpoints[c.checkpoints.length-1].s,p=Math.max(0,Math.min(1,(e.trailS>=0?e.trailS:0)/v));e.trailS>=0&&(a.prog.style.width=`${(p*100).toFixed(1)}%`,a.dot.style.left=`${(p*100).toFixed(1)}%`)}this.setText("score",a.score,Math.round(n.score).toLocaleString()),this.setText("combo",a.combo,n.comboCount>0&&n.comboScore>0?`${n.comboTricks.slice(-3).join(" + ")}  ${n.comboScore} ×${n.comboCount}`:"");const u=t.profile.completedChallenges,f=r.challenges.filter(v=>u[v.id]).length;if(this.setText("taskCount",a.taskCount,`${f}/${r.challenges.length}`),a.tags&&c){const v=c.cargoTags.filter(p=>t.profile.collectedTags[p.id]).length;this.setText("tags",a.tags,`${v}/${c.cargoTags.length}`)}if(this.challengesExpanded){const v=r.challenges.filter(p=>!u[p.id]).slice(0,3);this.setHtml("tasks",a.tasks,v.length?v.map(p=>`<div class="h2-task"><b>${p.title}</b><span>${this.touchHud?this.touchTask(p.description):p.description}</span></div>`).join(""):'<div class="h2-task done"><b>All tasks complete</b><span>Chase the gold medal time.</span></div>')}const h=Math.abs(e.speed)*3.6;if(this.setText("kmh",a.speedNum,String(Math.round(i.units==="mph"?h*.621371:h))),this.setText("surface",a.surface,e.crashed?"":e.grounded?e.onTrail?e.surface.toUpperCase():"OFF TRAIL":"AIR"),a.hop&&a.hopFill){const v=e.hopCharge>.04&&e.grounded;this.hudCache.hopShow!==String(v)&&(this.hudCache.hopShow=String(v),a.hop.classList.toggle("on",v)),v&&(a.hopFill.style.height=`${Math.round(e.hopCharge*100)}%`)}if(a.balance&&a.needle){const v=e.pivotMode==="rear"&&e.grounded&&e.balance>.12,p=e.pivotMode==="front"&&e.grounded&&e.balance<-.12,g=(v||p)&&!e.crashed;if(this.hudCache.balShow!==String(g)&&(this.hudCache.balShow=String(g),a.balance.classList.toggle("on",g)),g){const b=v?Math.min(1,e.balance/2.5):Math.min(1,-e.balance/2.3);a.needle.style.left=`${(b*100).toFixed(1)}%`;const x=b>.72;this.hudCache.balDanger!==String(x)&&(this.hudCache.balDanger=String(x),a.balance.classList.toggle("danger",x)),this.setText("balLbl",a.balanceLbl,v?`MANUAL ${e.manualTime.toFixed(1)}s`:`STOPPIE ${e.stoppieTime.toFixed(1)}s`)}}if(a.feed){let v="";for(const p of t.trickPopups)v+=`<div class="h2-pop" style="--c:${p.color};opacity:${Math.min(1,p.timeLeft*2).toFixed(2)}">${p.text}${p.points>0?`<b>+${p.points}</b>`:""}</div>`;for(const p of t.toasts)v+=`<div class="h2-toast" style="--c:${p.accent}"><b>${p.title}</b><span>${p.subtitle}</span></div>`;this.setHtml("feed",a.feed,v)}let d="",m="";e.crashed?(d=`${e.crashReason}<small>${this.touchHud?"Tap ↺ to rewind":"R to rewind"}</small>`,m="crash"):t.wrongWay&&(d="WRONG WAY",m="crash"),this.setHtml("banner",a.banner,d),a.banner&&this.hudCache.bannerCls!==m?(this.hudCache.bannerCls=m,a.banner.className=`h2-banner ${m} ${d?"on":""}`):a.banner&&a.banner.classList.toggle("on",!!d),this.setHtml("hint",a.hint,i.showKeyHints?this.touchHud?this.touchHint(t.hint):t.hint:"")}buildPauseModalHtml(){return`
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
      </div>`}buildFinishModalHtml(){const t=this.finishModalData,e=t.stats,n=yi(e.zoneId),i=n.challenges.filter(m=>this.engine.profile.completedChallenges[m.id]).length,r=Kn.findIndex(m=>m.id===e.zoneId),a=Kn[(r+1)%Kn.length],o=this.engine.getMedalFor(e.zoneId,e.finishTime),l=o?`${o.charAt(0).toUpperCase()+o.slice(1)} Medal`:"Run Complete",c=m=>`<div class="fin-target ${e.finishTime<=n.medals[m]?"hit":""}"><span class="h2-medal ${m}"></span><span>${m}</span><strong>${ns(n.medals[m])}</strong></div>`,f=[[e.backflips,"backflip","backflips"],[e.frontflips,"frontflip","frontflips"],[e.spins,"spin","spins"],[e.noHanders,"no-hander","no-handers"],[e.barspins,"barspin","barspins"],[e.tabletops,"tabletop","tabletops"],[e.whips,"whip","whips"]].filter(([m])=>m>0).map(([m,v,p])=>`<span class="fin-trick-chip"><b>${m}</b> ${m===1?v:p}</span>`).join(""),h=o==="gold"?null:o==="silver"?"gold":o==="bronze"?"silver":"bronze",d=h?`<span class="h2-medal ${h}"></span><b>${Math.max(.01,e.finishTime-n.medals[h]).toFixed(2)}s</b> faster for ${h}`:'<span class="h2-medal gold"></span>Gold time beaten — chase your personal ghost';return`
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
            <div class="fin-chase${h?"":" done"}">${d}</div>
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
    `}bindTouchControls(){const t=this.root.querySelector("#touch-joy"),e=this.root.querySelector("#touch-joy-knob"),n=this.engine.input.touch;if(n.steer=n.pitch=n.lean=n.throttle=n.brake=0,n.hopHeld=n.pumpHeld=n.tabletopHeld=n.noHandHeld=!1,t&&e){let f=null;const h=.45,d=.9,m=(p,g)=>{const b=t.getBoundingClientRect(),x=b.left+b.width*.5,y=b.top+b.height*.5,C=b.width*.36;let S=p-x,w=g-y;const T=Math.hypot(S,w);T>C&&(S=S/T*C,w=w/T*C),e.style.transform=`translate(${S}px, ${w}px)`;const _=S/C,M=w/C,A=Math.abs(_)>d,z=!this.engine.physics.state.grounded;n.steer=-_,n.lean=A?-Math.sign(_):z?-_:-_*.45,t.classList.toggle("spin-left",A&&_<0),t.classList.toggle("spin-right",A&&_>0);const F=Math.abs(M);n.pitch=F>h?Math.sign(M)*Math.min(1,(F-h)/(.9-h)):0,t.classList.toggle("pitch-back",n.pitch>0),t.classList.toggle("pitch-fwd",n.pitch<0)};t.addEventListener("pointerdown",p=>{p.preventDefault(),f=p.pointerId,t.setPointerCapture(p.pointerId),m(p.clientX,p.clientY)}),t.addEventListener("pointermove",p=>{f===p.pointerId&&m(p.clientX,p.clientY)});const v=p=>{f===p.pointerId&&(f=null,e.style.transform="translate(0,0)",n.steer=0,n.lean=0,n.pitch=0,t.classList.remove("pitch-back","pitch-fwd","spin-left","spin-right"))};t.addEventListener("pointerup",v),t.addEventListener("pointercancel",v),t.addEventListener("contextmenu",p=>p.preventDefault())}const i=this.root.querySelector("#touch-pad");if(!i)return;const r=Array.from(i.querySelectorAll("[data-tbtn]")),a=new Map,o=(f,h)=>{let d=null,m=26;for(const v of r){const p=v.getBoundingClientRect(),g=Math.max(p.left-f,0,f-p.right),b=Math.max(p.top-h,0,h-p.bottom),x=Math.hypot(g,b);x<m&&(m=x,d=v.dataset.tbtn??null)}return d},l=()=>{const f=new Set(a.values());for(const h of r)h.classList.toggle("active",f.has(h.dataset.tbtn??""));n.throttle=f.has("pedal")?1:0,n.brake=f.has("brake")?1:0,n.hopHeld=f.has("hop"),n.pumpHeld=f.has("pump"),n.tabletopHeld=f.has("tabletop"),n.noHandHeld=f.has("nohand")},c=f=>{const h=o(f.clientX,f.clientY),d=a.get(f.pointerId);h!==d&&(h?a.set(f.pointerId,h):a.delete(f.pointerId),h==="barspin"&&(n.barspinQueued=!0),l())};i.addEventListener("pointerdown",f=>{f.preventDefault(),i.setPointerCapture(f.pointerId),c(f)}),i.addEventListener("pointermove",f=>{i.hasPointerCapture(f.pointerId)&&c(f)});const u=f=>{a.delete(f.pointerId),l()};i.addEventListener("lostpointercapture",u),i.addEventListener("pointerup",u),i.addEventListener("pointercancel",u),i.addEventListener("contextmenu",f=>f.preventDefault())}renderReplayViewer(){var r,a,o;const t=this.engine.activeReplay;if(!t){this.engine.openMenu();return}const e=t.frames.length>0?t.frames[t.frames.length-1].t:1,n=[{id:"chase",label:"CHASE"},{id:"orbit",label:"ORBIT"},{id:"helmet",label:"HELMET POV"},{id:"trackside",label:"TRACKSIDE"}],i=[.25,.5,1,2];this.root.innerHTML=`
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
    `,this.replayRefs={timeLabel:this.root.querySelector("#rep-time")??void 0,scrubber:this.root.querySelector("#rep-scrub")??void 0,playBtn:this.root.querySelector("#rep-play")??void 0},(r=this.root.querySelector("#rep-exit"))==null||r.addEventListener("click",()=>{this.engine.openMenu(),this.menuSub="replays",this.render()}),(a=this.replayRefs.playBtn)==null||a.addEventListener("click",()=>{this.engine.replayPlaying=!this.engine.replayPlaying,this.replayRefs.playBtn&&(this.replayRefs.playBtn.textContent=this.engine.replayPlaying?"PAUSE":"PLAY")}),(o=this.replayRefs.scrubber)==null||o.addEventListener("input",()=>{this.replayRefs.scrubber&&(this.engine.replayTime=parseFloat(this.replayRefs.scrubber.value))}),this.root.querySelectorAll("[data-rep-spd]").forEach(l=>{l.addEventListener("click",()=>{this.engine.replaySpeed=parseFloat(l.dataset.repSpd),this.renderReplayViewer()})}),this.root.querySelectorAll("[data-rep-cam]").forEach(l=>{l.addEventListener("click",()=>{this.engine.setReplayCam(l.dataset.repCam),this.renderReplayViewer()})})}patchReplayHud(){const t=this.engine.activeReplay;if(!t||t.frames.length===0)return;const e=t.frames[t.frames.length-1].t;this.replayRefs.scrubber&&(this.replayRefs.scrubber.value=String(this.engine.replayTime)),this.replayRefs.timeLabel&&(this.replayRefs.timeLabel.textContent=`${this.engine.replayTime.toFixed(1)}s / ${e.toFixed(1)}s`)}}const _b=document.getElementById("game-canvas"),Mb=document.getElementById("visor-mud-layer"),Sb=document.getElementById("ui-layer");let Be=null;const cu=new vb(_b,Mb,{onHudUpdate:()=>Be==null?void 0:Be.updateHud(),onModeChange:s=>Be==null?void 0:Be.onModeChange(s),onRunFinished:(s,t,e)=>Be==null?void 0:Be.onRunFinished(s,t,e),onPauseChange:s=>Be==null?void 0:Be.onPauseChange(s),onProfileChange:()=>Be==null?void 0:Be.onDataChanged(),onReplaysChange:()=>Be==null?void 0:Be.onDataChanged(),onLoading:s=>Be==null?void 0:Be.showLoading(s)});Be=new yb(Sb,cu);window.loamline=cu;
