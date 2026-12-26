var je,El,Ev,Ho,Jn,ja,Sl,Na,Cl,ei,Zn,Sv,ea=Symbol.for("pv"),za={},Fa=[],Cv=/^m(i|n|o|s|text|space)$/,oi=Array.isArray,Ua=Fa.slice,Go=Object.assign;function lr(e){e&&e.parentNode&&e.remove()}function ri(e,o,r){var a,n,i,s={},l=arguments.length;for(i in o)i=="key"?a=o[i]:i=="ref"&&typeof e!="function"?n=o[i]:s[i]=o[i];return l>2&&(s.children=l>3?Ua.call(arguments,2):r),Ar(e,s,a,n,null)}function ai(e,o,r){var a,n,i,s=Go({},e.props),l=arguments.length;for(i in o)i=="key"?a=o[i]:i=="ref"&&typeof e.type!="function"?n=o[i]:s[i]=o[i];return l>2&&(s.children=l>3?Ua.call(arguments,2):r),Ar(e.type,s,a!==void 0?a:e.key,n!==void 0?n:e.ref,null)}function Ar(e,o,r,a,n){var i={type:e,props:o,key:r,ref:a,__k:null,__:null,__b:0,__e:null,__c:null,constructor:ea,__v:n||++El,__i:-1,__u:0};return!n&&je.vnode&&je.vnode(i),i}function Va(e){return e.children}function Zr(e,o){this.props=e,this.context=o,this.__g=0}function dr(e,o){if(o!=null){for(var r;o<e.__k.length;o++)if((r=e.__k[o])&&r.__e)return r.__e;if(typeof e.type!="function"||e.props.__P)return null}return e.__&&dr(e.__,e.__i+1)}function wl(e){(8&e.__g||(e.__g|=8,Ho.push(e),ja++))&&Jn==je.debounceRendering||((Jn=je.debounceRendering)||queueMicrotask)(Al)}function Al(){try{for(var e,o,r,a,n,i,s,l=1;Ho.length;)if(je.__k&&je.__k(),Ho.length>l&&Ho.sort(Sl),e=Ho.shift(),l=Ho.length,e&&8&e.__g&&(n=e.__P)&&(a=(o=e.__v).__e,i=[],s=[],(r=Go({constructor:ea},o)).__v=o.__v+1,je.vnode&&je.vnode(r),ti(n,r,o,e.__n,n.namespaceURI,32&o.__u?[a]:null,i,a||dr(o),32&o.__u,s),r.__v=o.__v,r.__.__k[r.__i]=r,Pl(i,r,s),o.__=o.__e=null,r.__e!=a))for(;(r=r.__)&&r.__c&&!r.props.__P;)r.__e=null,r.__k.some(function(p){return p&&(r.__e=p.__e)})}finally{(ja=Ho.length)&&(Jn||queueMicrotask)(Al)}}function Rl(e,o,r,a,n,i,s,l,p,c,d){var u,g,f,m,v,$,w,h=a.__k||Fa;for(oi(o)||(o=[o]),p=Av(r,o,h,p,$=o.length),u=0;u<$;u++)(f=r.__k[u])!=null&&(g=~f.__i&&h[f.__i]||za,f.__i=u,w=ti(e,f,g,n,i,s,l,p,c,d),m=f.__e,(g.ref!=f.ref||8&g.__u)&&(g.ref&&ni(g.ref,null,f,g),f.ref&&d.push(f.ref,f.__c||m,f)),v=v||m,!(4&f.__u)||f.__v&&p&&p==g.__e&&typeof f.type=="function"?typeof f.type=="function"&&w!==void 0?p=w:m&&(p=m.nextSibling):p=Tl(f,p,e,!g.__v),g.__&&(g.__=g.__e=null),f.__u&=-21);return r.__e=v,p}function Av(e,o,r,a,n){var i,s,l,p,c,d,u,g,f,m=r.length,v=m,$=0,w=0,h=e.__k=Array(n);for(i=0;i<n;i++)(s=o[i])!=null&&typeof s!="boolean"&&typeof s!="function"?(typeof s!="object"||s.constructor===String?s=h[i]=Ar(null,s):oi(s)?s=h[i]=Ar(Va,{children:s}):s.constructor===ea&&s.__b?s=h[i]=Ar(s.type,s.props,s.key,s.ref,s.__v):h[i]=s,p=i+$,s.__=e,s.__b=e.__b+1,l=null,~(c=s.__i=Rv(s,r,p,v))&&(v--,(l=r[c])&&(l.__u|=2)),l&&l.__v?(s.__u|=16,c==p-1?$--:c==p+1?$++:c!=p&&(c>p?$--:$++,w=1)):(~c||(n>m?$--:n<m&&$++),typeof s.type!="function"&&(s.__u|=4))):h[i]=null;if(w){for(d=[],u=[],i=0;i<n;i++)if((s=h[i])&&16&s.__u){for($=0,g=d.length;$<g;)d[f=$+g>>1]<s.__i?$=f+1:g=f;d[$]=s.__i,u[i]=$+1}for($=d.length;i--;)u[i]&&(u[i]==$?$--:h[i].__u|=4)}if(v)for(i=0;i<m;i++)!(l=r[i])||2&l.__u||(l.__e==a&&(a=dr(l)),ii(l,l));return a}function Tl(e,o,r,a){var n,i,s,l,p;if(typeof e.type=="function"){if(e.props.__P)return o;if(n=e.__k)for(i=0;i<n.length;i++)(s=n[i])&&(s.__=e,o=Tl(s,o,r,!1));return o}for(o&&!o.parentNode&&(o=dr(e))&&!o.parentNode&&(o=null),l=e.__e,p=o;p&&p.nodeType==8;)p=p.nextSibling;for(l!=p&&(!a&&r.moveBefore&&l.parentNode?r.moveBefore(l,o):r.insertBefore(l,o||null)),o=l;(o=o&&o.nextSibling)&&o.nodeType==8&&!o.data.startsWith("$s"););return o}function Ha(e,o){return o=o||[],e!=null&&typeof e!="boolean"&&(oi(e)?e.some(function(r){Ha(r,o)}):o.push(e)),o}function Rv(e,o,r,a){var n,i=e.key,s=e.type,l=o[r],p=l&&!(2&l.__u);if(l===null&&i==null||p&&i==l.key&&s==l.type)return r;if(a>(p?1:0)){for(n=r-1;n>=0;n--)if((l=o[n])&&!(2&l.__u)&&i==l.key&&s==l.type)return n;for(n=r+1;n<o.length;n++)if((l=o[n])&&!(2&l.__u)&&i==l.key&&s==l.type)return n}return-1}function kl(e,o,r){r==null&&(r=""),o[0]=="-"?e.setProperty(o,r):e[o]=r}function Oa(e,o,r,a,n){var i,s;if(o=="style")if(typeof r=="string")e.style.cssText=r;else{if(typeof a=="string"&&(e.style.cssText=a=""),a)for(o in a)r&&o in r||kl(e.style,o);if(r)for(o in r)a&&r[o]===a[o]||kl(e.style,o,r[o])}else if(o[0]=="o"&&o[1]=="n")typeof r!="function"&&(r=null),(e.__e||(e.__e={}))[o]=r,r&&typeof a=="function"||(s=Zn[o]||(Zn[o]=Tv(o)),(e.__a||(e.__a={}))[o]=ei,i=o!=(o=o.replace(Cl,"$1")),(o=o.slice(2))[0]<"a"&&(o=o.toLowerCase()),r?e.addEventListener(o,s,i):e.removeEventListener(o,s,i));else{if(n=="http://www.w3.org/2000/svg")o=o.replace(/xlink(H|:h)/,"h").replace(/sName$/,"s");else if(o!="width"&&o!="height"&&o!="href"&&o!="list"&&o!="form"&&o!="tabIndex"&&o!="download"&&o!="rowSpan"&&o!="colSpan"&&o!="role"&&o!="popover"&&o in e)try{return void(e[o]=r??"")}catch{}if(typeof r=="function")return;r==null||r===!1&&o[4]!="-"?e.removeAttribute(o):e.setAttribute(o,o=="popover"&&r==1?"":r)}}function Tv(e){return function(o){var r=this.__e;if(r){if(r=r[e],o[Na]==null)o[Na]=ei++;else if(o[Na]<this.__a[e])return;return r(je.event?je.event(o):o)}}}function ti(e,o,r,a,n,i,s,l,p,c){var d,u,g,f,m,v,$,w,h,k,C,y,L,O,M,F,S,V,E=o.type;if(o.constructor!==ea)return null;128&r.__u&&(p=32&r.__u,d=r.__c.__z)&&(o.__u|=p,u=i=[],d.nodeType==8?l=Ma(d,i):i.push(d),l=i[0]||l),(d=je.__b)&&d(o);e:if(typeof E=="function"){g=s.length;try{if(w=o.props,h=(d=E.prototype)&&d.render,k=(d=E.contextType)&&a[d.__c],C=d?k?k.props.value:d.__:a,(f=r.__c)?(o.__c=f,2&f.__g&&(f.__g|=1)):(h?o.__c=f=new E(w,C):(o.__c=f=new Zr(w,C),f.constructor=E,f.render=Pv),k&&k.sub(f),f.state||(f.state={}),f.__n=a,f.__g|=8,f.__h=[],f.__k=[]),h&&(f.__s||(f.__s=f.state),E.getDerivedStateFromProps&&(f.__s==f.state&&(f.__s=Go({},f.__s)),Go(f.__s,E.getDerivedStateFromProps(w,f.__s)))),m=f.props,v=f.state,f.__v=o,r.__c){if(w!==m&&h&&!E.getDerivedStateFromProps&&f.componentWillReceiveProps&&f.componentWillReceiveProps(w,C),o.__v==r.__v&&!(8&f.__g)||!(4&f.__g)&&f.shouldComponentUpdate&&f.shouldComponentUpdate(w,f.__s,C)===!1){o.__v!=r.__v&&(f.props=w,f.state=f.__s,f.__g&=-9),o.__e=r.__e,o.__k=r.__k,o.__k.some(function(A){A&&(A.__=o)}),Fa.push.apply(f.__h,f.__k),f.__k=[],f.__h.length&&s.push(f),l=dr(r);break e}f.componentWillUpdate&&f.componentWillUpdate(w,f.__s,C),h&&f.componentDidUpdate&&f.__h.push(function(){f.componentDidUpdate(m,v,$)})}else h&&!E.getDerivedStateFromProps&&f.componentWillMount&&f.componentWillMount(),h&&f.componentDidMount&&f.__h.push(f.componentDidMount);f.context=C,f.props=w,f.__P=e,f.__g&=-5,y=je.__r,L=h?1:25;do f.__g&=-9,y&&y(o),d=f.render(f.props,f.state=f.__s,f.context);while(8&f.__g&&--L);h&&(Fa.push.apply(f.__h,f.__k),f.__k=[]),f.state=f.__s,f.getChildContext&&(a=Go({},a,f.getChildContext())),h&&r.__c&&f.getSnapshotBeforeUpdate&&($=f.getSnapshotBeforeUpdate(m,v)),O=d&&d.type===Va&&d.key==null?d.props.children:d,w.__P&&(d=l,n=(e=w.__P).namespaceURI,p=i=null,r.props&&r.props.__P!=e&&(r.__k.some(function(A){A&&ii(A,A)}),r.__k=null),l=r.__k&&dr(r,0)),l=Rl(e,O,o,r,a,n,i,s,l,p,c),w.__P&&(o.__e=null,l=d),o.__u&=-161,u&&u.some(lr),f.__h.length&&s.push(f),1&f.__g&&(f.__g&=-4)}catch(A){if(s.length=g,o.__v=null,p||i)if(A&&A.then){if(o.__u|=128|p,i){for(~(S=i.indexOf(l||void 0))||(S=i.length);(V=i[S-1])&&V.nodeType==8;)S--;for(;S<i.length;S++)if(V=i[S])if(i[S]=null,M){if(V==F)break}else{if(V.nodeType!=8)break;V.data.startsWith("$s")&&(F=Ma(M=V))}}if(!M){for(;l&&l.nodeType==8&&l.nextSibling;)l=l.nextSibling;M=l}(d=Ma(M=o.__c.__z||(o.__c.__z=M)))?(o.__e=M,l=d):o.__e=l,l=l&&l.nextSibling}else i&&i.some(lr);else o.__e=r.__e;o.__k||(o.__k=r.__k||[]),o.__k.some(function(B){B&&(B.__=o)}),A&&A.then||Ll(o),(d=r.__c)&&d.__v!=o&&((o.__c=d).__v=o),je.__e(A,o,r)}}else l=o.__e=Lv(r.__e,o,r,a,n,i,s,p,c,e);return(d=je.diffed)&&d(o),l}function Ma(e,o){if(e&&e.nodeType==8&&e.data.startsWith("$s"))for(var r=1;e=e.nextSibling;){if(e.nodeType==8){if(e.data.startsWith("$s"))r++;else if(e.data.startsWith("/$s")&&!--r)return e}o&&o.push(e)}}function Ll(e){e&&(e.__c&&(e.__c.__g|=4),e.__k&&e.__k.some(Ll))}function Pl(e,o,r){for(var a=0;a<r.length;)ni(r[a++],r[a++],r[a++]);je.__c&&je.__c(o,e),e.some(function(n){try{e=n.__h,n.__h=[],e.some(function(i){i.call(n)})}catch(i){je.__e(i,n.__v)}})}function Lv(e,o,r,a,n,i,s,l,p,c){var d,u,g,f,m,v,$,w,h=r.props||za,k=o.props,C=o.type;if(C=="svg"?n="http://www.w3.org/2000/svg":C=="math"?n="http://www.w3.org/1998/Math/MathML":n||(n="http://www.w3.org/1999/xhtml"),i){for(d=0;d<i.length;d++)if((m=i[d])&&(C?m.localName==C:m.nodeType==3)){e=m,i[d]=null;break}}if(!e){if(w=c.ownerDocument||document,!C)return w.createTextNode(k);e=w.createElementNS(n,C,k.is?k:c),l&&(je.__m&&je.__m(o,i),l=!1),i=null}if(C){if(c=C=="template"&&e.content||e,i=C=="textarea"&&k.defaultValue!=null?null:i&&Ua.call(c.childNodes),!l&&i)for(h={},d=0;d<e.attributes.length;d++)h[(m=e.attributes[d]).name]=m.value;for(d in h)m=h[d],d=="dangerouslySetInnerHTML"?g=m:d=="children"||d in k||d=="value"&&"defaultValue"in k||d=="checked"&&"defaultChecked"in k||Oa(e,d,null,m,n);for(d in k)m=k[d],d=="children"?f=m:d=="dangerouslySetInnerHTML"?u=m:d=="value"?v=m:d=="checked"?$=m:l&&typeof m!="function"||h[d]===m||Oa(e,d,m,h[d],n);u?(l||g&&(u.__html==g.__html||u.__html==e.innerHTML)||(e.innerHTML=u.__html),o.__k=[]):(g&&(e.textContent=""),(C=="foreignObject"||n=="http://www.w3.org/1998/Math/MathML"&&Cv.test(C))&&(n="http://www.w3.org/1999/xhtml"),Rl(c,f,o,r,a,n,i,s,i?i[0]:r.__k&&dr(r,0),l,p),i&&i.some(lr)),l&&C!="textarea"||(d="value",C=="progress"&&v==null?e.removeAttribute(d):v==null||v===e[d]&&(C!="progress"||v)||Oa(e,d,v,h[d],n),d="checked",$!=null&&$!=e[d]&&Oa(e,d,$,h[d],n))}else h===k||l&&e.data==k||(e.data=k);return e}function ni(e,o,r,a){try{typeof e=="function"?o?o.__x=e(o)||1:a&&(a=a.__c||a.__e)&&(o=a.__x)&&(a.__x=null,typeof o=="function"?o():e(null)):e.current=o}catch(n){je.__e(n,r)}}function ii(e,o,r){var a,n,i,s;if(je.unmount&&je.unmount(e),!(a=e.ref)||a.current&&a.current!=e.__e||ni(a,null,o,e),a=e.__c){if(a.componentWillUnmount)try{a.componentWillUnmount()}catch(l){je.__e(l,o)}a.__P=a.__n=null}if(a=e.__k)for(s=0;s<a.length;s++)a[s]&&ii(a[s],o,typeof e.type!="function"||r&&!e.props.__P);r||((a=e.__c)&&(a=a.__z)&&(n=Ma(a,i=[]))&&(a==e.__e&&i.some(lr),lr(n),lr(a)),lr(e.__e)),e.__e=e.__c=e.__=null}function Pv(e,o,r){return this.constructor(e,r)}function Ga(e,o){var r,a,n,i;je.__&&je.__(e,o),o.nodeType==9&&(o=o.documentElement),a=(r=e&&32&e.__u)?null:o.__k,o.__k=Ar(Va,{children:[e]}),n=[],i=[],ti(o,o.__k,a||za,za,o.namespaceURI,a?null:o.firstChild?Ua.call(o.childNodes):null,n,a?a.__e:o.firstChild,r,i),Pl(n,o.__k,i),o.__k.props.children=null}je={__e:function(e,o,r,a){for(var n,i,s;o=o.__;)if((n=o.__c)&&(o=n.__v)&&!(1&n.__g)){n.__g|=4;try{if((s=(i=n.constructor)&&i.getDerivedStateFromError)&&n.setState(i.getDerivedStateFromError(e)),n.componentDidCatch&&(n.componentDidCatch(e,a||{}),s=1),s&&8&n.__g)return void(n.__g|=2)}catch(l){e=l}}throw ja=0,e}},El=0,Ev=function(e){return e!=null&&e.constructor===ea},Zr.prototype.setState=function(e,o){var r=this.__s;r&&r!=this.state||(r=this.__s=Go({},this.state)),typeof e=="function"&&(e=e(Go({},r),this.props)),e&&(Go(r,e),this.__v&&(o&&this.__k.push(o),wl(this)))},Zr.prototype.forceUpdate=function(e){this.__v&&(this.__g|=4,e&&this.__h.push(e),wl(this))},Zr.prototype.render=Va,Ho=[],ja=0,Sl=function(e,o){return e.__v.__b-o.__v.__b},Na=Symbol(),Cl=/(PointerCapture)$|Capture$/i,ei=0,Zn={},Sv=0;var Dl=function(e,o,r,a){var n;o[0]=0;for(var i=1;i<o.length;i++){var s=o[i++],l=o[i]?(o[0]|=s?1:2,r[o[i++]]):o[++i];s===3?a[0]=l:s===4?a[1]=Object.assign(a[1]||{},l):s===5?(a[1]=a[1]||{})[o[++i]]=l:s===6?a[1][o[++i]]+=l+"":s?(n=e.apply(l,Dl(e,l,r,["",null])),a.push(n),l[0]?o[0]|=2:(o[i-2]=0,o[i]=n)):a.push(l)}return a},ql=new Map;function Il(e){var o=ql.get(this);return o||(o=new Map,ql.set(this,o)),(o=Dl(this,o.get(e)||(o.set(e,o=(function(r){for(var a,n,i=1,s="",l="",p=[0],c=function(g){i===1&&(g||(s=s.replace(/^\s*\n\s*|\s*\n\s*$/g,"")))?p.push(0,g,s):i===3&&(g||s)?(p.push(3,g,s),i=2):i===2&&s==="..."&&g?p.push(4,g,0):i===2&&s&&!g?p.push(5,0,!0,s):i>=5&&((s||!g&&i===5)&&(p.push(i,0,s,n),i=6),g&&(p.push(i,g,0,n),i=6)),s=""},d=0;d<r.length;d++){d&&(i===1&&c(),c(d));for(var u=0;u<r[d].length;u++)a=r[d][u],i===1?a==="<"?(c(),p=[p],i=3):s+=a:i===4?s==="--"&&a===">"?(i=1,s=""):s=a+s[0]:l?a===l?l="":s+=a:a==='"'||a==="'"?l=a:a===">"?(c(),i=1):i&&(a==="="?(i=5,n=s,s=""):a==="/"&&(i<5||r[d][u+1]===">")?(c(),i===3&&(p=p[0]),i=p,(p=p[0]).push(2,0,i),i=0):a===" "||a==="	"||a===`
`||a==="\r"?(c(),i=2):s+=a),i===3&&s==="!--"&&(i=4,p=p[0])}return c(),p})(e)),o),arguments,[])).length>1?o:o[0]}var t=Il.bind(ri);var Ul,So,Bl,si=Object.is,ra=0,Vl=[],Ka=[],co=je,Ol=co.__r,Nl=co.diffed,Ml=co.__c,jl=co.unmount;function di(e){var o=Ul++;co.__h&&co.__h(So,o,ra||e),ra=0;var r=So.__H||(So.__H={__:[],__h:[]});return r.__[o]||(r.__[o]={})}function b(e){return ra=1,Hl(Ql,e)}function Hl(e,o,r){var a,n=di(2);return n.t=e,n.__c||(n.__=[r?r(o):Ql(void 0,o),function(i){var s=(n.__N||n.__)[0],l=n.t(s,i);si(s,l)||(n.__N=[l,n.__[1]],n.__c.setState({}))}],n.__c=So,So.__f||(So.__f=!0,So.shouldComponentUpdate=(a=So.shouldComponentUpdate,function(i,s,l){var p=this.__H;if(!p)return!0;var c=!1,d=this.props!=i;if(p.__.some(function(g){g.__N&&(c=!0,si(g.__[0],g.__N[0])||(d=!0))}),a){var u=a.call(this,i,s,l);return c?u||d:u}return!c||d}))),n.__}function W(e,o){var r=di(3);!co.__s&&Kl(r.__H,o)&&(r.__P=!0,r.__=e,r.u=o,So.__H.__h.push(r))}function qe(e){return ra=5,ci(function(){return{current:e}},[])}function ci(e,o){var r=di(7);return Kl(r.__H,o)&&(r.__=e(),r.__H=o),r.__}function aa(e,o){return ra=8,ci(function(){return e},o)}function Gl(e){for(var o,r=[],a=function(){try{oa(o)}catch(n){e?co.__e(n,{__:(o=o.__P)&&o.__v}):(o.__c=function(){throw n},r.push(o))}};o=Ka.shift();)a();Ka=r}function qv(){var e;do for(Gl(1);e=Vl.shift();){var o=e.__H;if(e.__P&&o)try{o.__h.some(oa),o.__h.some(li),o.__h=[]}catch(r){o.__h=[],co.__e(r,e.__v)}}while(Ka.length)}co.__k=Gl,co.__r=function(e){Ol&&Ol(e);var o=e.__c,r=o.__H;r&&(So==o?o.__h=[]:(r.__h.some(oa),r.__h.some(li)),r.__h=[],r.__.some(function(a){a.__N&&(a.__=a.__N),a.u=a.__N=void 0})),So=o,Ul=0},co.diffed=function(e){Nl&&Nl(e);var o=e.__c;o&&o.__H&&(o.__H.__h.length&&Fl(Vl.push(o)),o.__H.__.some(function(r){r.u&&(r.__H=r.u)})),So=null},co.__c=function(e,o){o.some(function(r){try{r.__h.some(oa),r.__h=r.__h.filter(function(a){return!a.__||li(a)})}catch(a){r.__h=[function(){throw a}]}}),Ml&&Ml(e,o)},co.unmount=function(e){jl&&jl(e);var o,r,a=e.__c;a&&a.__H&&(a.__H.__.some(function(n){try{if(n.__P&&n.__c){if(r===void 0){for(r=e.__;r&&(!r.__c||!r.__c.__P);)r=r.__;r=r&&r.__c}n.__P=r,Fl(Ka.push(n))}else oa(n)}catch(i){o=i}}),a.__H=void 0,o&&co.__e(o,a.__v))};var zl=typeof requestAnimationFrame=="function";function Dv(e){var o=function(){clearTimeout(r),zl&&cancelAnimationFrame(a),setTimeout(e)},r=setTimeout(o,35),a=zl&&requestAnimationFrame(o)}function Fl(e){e!=1&&Bl==co.requestAnimationFrame||((Bl=co.requestAnimationFrame)||Dv)(qv)}function oa(e){var o=e.__c;typeof o=="function"&&(e.__c=void 0,o())}function li(e){e.__c=e.__()}function Kl(e,o){return!e||e.length!=o.length||o.some(function(r,a){return!si(r,e[a])})}function Ql(e,o){return typeof o=="function"?o(e):o}var Iv={primary:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-transparent bg-accion font-semibold whitespace-nowrap no-underline text-accion-texto transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:bg-sol group-[&]/page-header-portada:hover:bg-marfil! [&:hover:not(:disabled)]:bg-accion-2 group-[&]/page-header-portada:text-marca-tinta group-[&]/page-header-portada:hover:text-marca-tinta! [&:hover:not(:disabled)]:text-accion-texto active:[scale:0.98] disabled:cursor-not-allowed disabled:border-control/45 disabled:bg-hundido disabled:text-suave [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60",secondary:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-control/45 bg-superficie font-semibold whitespace-nowrap no-underline text-tinta transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:[border-color:color-mix(in_srgb,_#fff_35%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[border-color:color-mix(in_oklab,_var(--color-white)_35%,_transparent)] [&:hover:not(:disabled)]:border-control [&:hover:not(:disabled)]:bg-hundido group-[&]/page-header-portada:text-white group-[&]/page-header-portada:hover:text-white! [&:hover:not(:disabled)]:text-tinta active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 group-[&]/page-header-portada:[background-color:color-mix(in_srgb,_#fff_12%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_12%,_transparent)] group-[&]/page-header-portada:hover:[background-color:color-mix(in_srgb,_#fff_22%,_transparent)]! group-[&]/page-header-portada:hover:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_22%,_transparent)]!",danger:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-error/45 bg-superficie font-semibold whitespace-nowrap no-underline text-error transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 [&:hover:not(:disabled)]:border-error in-[dialog]:border-transparent [&:hover:not(:disabled)]:bg-error-tenue in-[dialog]:bg-error in-[dialog]:[&:hover:not(:disabled)]:bg-error in-[dialog]:text-accion-texto active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 in-[dialog]:[&:hover:not(:disabled)]:[--tw-brightness:brightness(92%)] in-[dialog]:[&:hover:not(:disabled)]:[filter:var(--tw-blur,)_var(--tw-brightness,)_var(--tw-contrast,)_var(--tw-grayscale,)_var(--tw-hue-rotate,)_var(--tw-invert,)_var(--tw-saturate,)_var(--tw-sepia,)_var(--tw-drop-shadow,)]",ghost:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-transparent bg-transparent font-semibold whitespace-nowrap no-underline text-accion transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/shell-user:flex-1 group-[&]/shell-user:min-h-7 group-[&]/login-card:mt-1 group-[&]/shell-user:px-2 group-[&]/table:in-[td]:px-1.5 group-[&]/shell-user:hover:bg-nav-pasa [&:hover:not(:disabled)]:bg-accion-tenue group-[&]/shell-user:text-nota group-[&]/shell-user:text-nav-texto group-[&]/shell-user:hover:text-nav-fuerte active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60"},Bv={primary:"inline-flex items-center justify-center gap-1.5 min-h-7 py-1 px-2.5 border rounded-lg border-transparent bg-accion font-semibold whitespace-nowrap no-underline text-nota text-accion-texto transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:bg-sol group-[&]/page-header-portada:hover:bg-marfil! [&:hover:not(:disabled)]:bg-accion-2 group-[&]/page-header-portada:text-marca-tinta group-[&]/page-header-portada:hover:text-marca-tinta! [&:hover:not(:disabled)]:text-accion-texto active:[scale:0.98] disabled:cursor-not-allowed disabled:border-control/45 disabled:bg-hundido disabled:text-suave [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60",secondary:"inline-flex items-center justify-center gap-1.5 min-h-7 py-1 px-2.5 border rounded-lg border-control/45 bg-superficie font-semibold whitespace-nowrap no-underline text-nota text-tinta transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:[border-color:color-mix(in_srgb,_#fff_35%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[border-color:color-mix(in_oklab,_var(--color-white)_35%,_transparent)] [&:hover:not(:disabled)]:border-control [&:hover:not(:disabled)]:bg-hundido group-[&]/page-header-portada:text-white group-[&]/page-header-portada:hover:text-white! [&:hover:not(:disabled)]:text-tinta active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 group-[&]/page-header-portada:[background-color:color-mix(in_srgb,_#fff_12%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_12%,_transparent)] group-[&]/page-header-portada:hover:[background-color:color-mix(in_srgb,_#fff_22%,_transparent)]! group-[&]/page-header-portada:hover:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_22%,_transparent)]!",danger:"inline-flex items-center justify-center gap-1.5 min-h-7 py-1 px-2.5 border rounded-lg border-error/45 bg-superficie font-semibold whitespace-nowrap no-underline text-nota text-error transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 [&:hover:not(:disabled)]:border-error in-[dialog]:border-transparent [&:hover:not(:disabled)]:bg-error-tenue in-[dialog]:bg-error in-[dialog]:[&:hover:not(:disabled)]:bg-error in-[dialog]:text-accion-texto active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 in-[dialog]:[&:hover:not(:disabled)]:[--tw-brightness:brightness(92%)] in-[dialog]:[&:hover:not(:disabled)]:[filter:var(--tw-blur,)_var(--tw-brightness,)_var(--tw-contrast,)_var(--tw-grayscale,)_var(--tw-hue-rotate,)_var(--tw-invert,)_var(--tw-saturate,)_var(--tw-sepia,)_var(--tw-drop-shadow,)]",ghost:"inline-flex items-center justify-center gap-1.5 min-h-7 py-1 px-2.5 border rounded-lg border-transparent bg-transparent font-semibold whitespace-nowrap no-underline text-nota text-accion transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/shell-user:flex-1 group-[&]/shell-user:min-h-7 group-[&]/login-card:mt-1 group-[&]/shell-user:px-2 group-[&]/table:in-[td]:px-1.5 group-[&]/shell-user:hover:bg-nav-pasa [&:hover:not(:disabled)]:bg-accion-tenue group-[&]/shell-user:text-nota group-[&]/shell-user:text-nav-texto group-[&]/shell-user:hover:text-nav-fuerte active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60"};function _({children:e,type:o="button",variant:r="primary",size:a="md",disabled:n=!1,busy:i=!1,onClick:s}){let l=p=>p.preventDefault();return t`<button
    type=${o}
    class=${(a==="sm"?Bv:Iv)[r]}
    disabled=${n}
    aria-disabled=${i?"true":void 0}
    aria-busy=${i?"true":void 0}
    onClick=${i?l:s}
  >
    ${i?t`<span class="inline-block max-w-2xl w-3.5 h-3.5 border-2 rounded-full border-current border-r-transparent [background:none] [background-repeat:no-repeat] [background-image:none] animate-[gira_0.7s_linear_infinite] group-[&]/center:w-72" aria-hidden="true"></span>`:null}${e}
  </button>`}function U({small:e=!1,label:o="Cargando"}){return t`<span class=${e?"inline-block max-w-2xl w-3.5 h-3.5 border-2 rounded-full border-current border-r-transparent [background:none] [background-repeat:no-repeat] [background-image:none] animate-[gira_0.7s_linear_infinite] group-[&]/center:w-72":"block h-28 w-full max-w-2xl rounded-lg [background:linear-gradient(var(--linea)_0_0)_0_0_/_38%_14px,_linear-gradient(var(--linea)_0_0)_0_34px_/_100%_12px,_linear-gradient(var(--linea)_0_0)_0_60px_/_92%_12px,_linear-gradient(var(--linea)_0_0)_0_86px_/_74%_12px] animate-[brillo_1.3s_ease-in-out_infinite] [background-repeat:no-repeat] group-[&]/center:w-72"} role="status"><span class="sr-only">${o}</span></span>`}function T({title:e,detail:o,problems:r,requestId:a,onRetry:n,action:i}){return t`<div class="group/banner-error px-3.5 py-2.5 rounded-lg bg-error-tenue" role="alert">
    <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">${e}</p>
    ${o?t`<p class="mt-0.5 text-nota">${o}</p>`:null}
    ${r?.length?t`<ul class="mt-0.5 pl-5 list-disc text-nota">${r.map(s=>t`<li key=${s}>${s}</li>`)}</ul>`:null}
    ${a?t`<p class="mt-0.5 text-nota">Referencia: <code>${a}</code></p>`:null}
    ${n||i?t`<div class="flex gap-2 mt-2.5">
            ${i?t`<${_} variant="secondary" onClick=${i.onClick}>${i.label}<//>`:null}
            ${n?t`<${_} variant="secondary" onClick=${n}>Reintentar<//>`:null}
          </div>`:null}
  </div>`}function Wl({toasts:e,onDismiss:o}){return t`<div class="fixed right-4 bottom-13 z-50 grid gap-2 [width:min(21rem,_calc(100vw_-_2rem))] print:hidden!" aria-live="polite">
    ${e.map(r=>t`<div key=${r.id} class=${r.kind==="error","flex items-start gap-2.5 px-3.5 py-2.5 border rounded-lg border-linea bg-superficie shadow-alta animate-entra [&::before]:[content:var(--texto-visto)] [&::before]:grid [&::before]:place-items-center [&::before]:w-5 [&::before]:h-5 [&::before]:rounded-full [&::before]:bg-ok-tenue [&::before]:text-nota [&::before]:font-bold [&::before]:text-ok [&::before]:shrink-0"} role=${r.kind==="error"?"alert":"status"}>
        <div class="flex-1 min-w-0">
          <p class="font-semibold">${r.title}</p>
          ${r.detail?t`<p class="wrap-anywhere text-nota text-suave">${r.detail}</p>`:null}
          ${r.reference?t`<p class="wrap-anywhere text-nota text-suave">Referencia: <code>${r.reference}</code></p>`:null}
        </div>
        <button type="button" class="border-0 bg-transparent text-lg leading-4 text-tenue hover:text-tinta" aria-label="Cerrar aviso" onClick=${()=>o(r.id)}>×</button>
      </div>`)}
  </div>`}var pi={INVALID_ARGUMENT:"Los datos no son válidos",NOT_FOUND:"No existe",FORBIDDEN:"Operación no permitida",AMBIGUOUS_ID:"El ID está repetido en dos archivos",VERSION_CONFLICT:"La entrada cambió desde que se abrió",POSSIBLE_DUPLICATE:"Ya existe algo muy parecido",WRONG_PROJECT:"El repositorio es de otro proyecto",VALIDATION_FAILED:"No cumple las reglas del vault",SECRET_DETECTED:"El contenido parece incluir un secreto",SENSITIVE_CHANGE:"El cambio necesita una propuesta",TOO_LARGE:"Supera el tamaño permitido",WRITE_FAILED:"No se pudo guardar el cambio",VAULT_NOT_INITIALIZED:"El vault no está inicializado",RATE_LIMITED:"Demasiadas solicitudes; espere un minuto",INVALID_CREDENTIALS:"Usuario o contraseña incorrectos",ACCOUNT_LOCKED:"Demasiados intentos fallidos",PASSWORD_CHANGE_REQUIRED:"Cambie la contraseña temporal para seguir",TOTP_REQUIRED:"Falta el código de verificación",SECOND_FACTOR_REQUIRED:"Configure el segundo factor para seguir",SECOND_FACTOR_ON_SERVER:"Active el segundo factor desde el propio servidor",CONFIRMATION_REQUIRED:"Confirme con el código de su segundo factor para seguir",INCOMPLETE_SAMPLE:"Abra todas las entradas de la muestra antes de aceptar el grupo",OWN_ENTRY:"Quien la escribió o la editó por última vez no la verifica",NO_PUBLIC_URL:"Falta la dirección del servidor",TOO_MANY_REPORTS:"Demasiados reportes en una hora",EVIDENCE_NOT_FOUND:"Sus commits no están en la rama: devuélvala a su autor",LOCKS_OUT_SESSION:"Con ese cambio usted quedaría afuera del panel",NO_BACKUP_KEY:"Falta la clave del respaldo",BACKUP_RUNNING:"Ya hay un respaldo o una prueba en curso",LAST_ADMIN:"Es el último administrador de todos los proyectos",NOT_EMPTY:"Todavía tiene contenido: archívelo",BUSY:"El servidor está ocupado; intente de nuevo en unos segundos",DATABASE_UNAVAILABLE:"La base de cuentas no está disponible",NOT_CONFIGURED:"Falta configurarlo en el servidor",GRAPH_SHRUNK:"El grafo nuevo tiene muchos menos nodos que el actual",BUILDER_OFF:"El constructor está apagado",BUILDER_ERROR:"El constructor no pudo responder",UNAUTHORIZED:"La sesión no es válida o venció",NETWORK:"No se pudo conectar con el servidor",ABORTED:"Se canceló el envío",INTERNAL:"Error interno del servidor"},fe=class extends Error{constructor(o,r,a,n,i,s){super(a),this.status=o,this.code=r,this.details=n,this.requestId=i,this.suggestion=s}};function Qa(e,o){let a=(e instanceof fe?e.details:void 0)?.[o];return Array.isArray(a)?a:[]}function Ov(e){return typeof e=="string"?e:typeof e?.field=="string"&&typeof e.message=="string"?`${e.field}: ${e.message}`:void 0}function Nv(e){return e.code==="INVALID_CREDENTIALS"&&e.details?.factor==="totp"}function De(e){if(e instanceof fe){let o=Nv(e)?"Código de verificación incorrecto":pi[e.code]??pi.INTERNAL,r=[...Qa(e,"problemas"),...Qa(e,"hallazgos"),...Qa(e,"motivos")].map(Ov).filter(a=>a!==void 0);return{title:o,...e.message&&e.message!==o?{detail:e.message}:{},...e.requestId?{requestId:e.requestId}:{},...r.length?{problems:r}:{}}}return{title:pi.INTERNAL,detail:e instanceof Error?e.message:String(e)}}function Wa(e){let o=e instanceof fe?e.details:void 0;return(Array.isArray(o?.similar)?o.similar:[]).filter(a=>typeof a?.id=="string").map(a=>({id:String(a.id),titulo:String(a.titulo??""),...typeof a.proyecto=="string"?{proyecto:a.proyecto}:{},...typeof a.estado=="string"?{estado:a.estado}:{},...Array.isArray(a.motivos)?{motivos:a.motivos.filter(n=>typeof n=="string")}:{}}))}function Yl(e){let o={};for(let r of Qa(e,"problemas"))typeof r?.campo=="string"&&typeof r.mensaje=="string"&&!o[r.campo]&&(o[r.campo]=r.mensaje);return o}var Ya={lector:0,contribuidor:1,revisor:2,admin:3};function se(e,o){let r=Ya[e];return r!==void 0&&r>=Ya[o]}function Ko(e){return!!(e&&se(e.role,"admin")&&e.projects?.includes("*"))}var gi="/login",cr=gi,Bo=0,ui=null,mi=new Set;function ta(){return typeof history>"u"?void 0:history}function fi(){return typeof location>"u"?"":`${location.pathname}${location.search}`}function Xl(e){let o=e?.kb;return typeof o=="string"&&o.startsWith("/")?o:void 0}function Jl(e){let o=e?.step;return Number.isInteger(o)?o:void 0}function $i(){ta()?.replaceState({kb:cr,step:Bo},"",fi())}function Mv(){let e=ta()?.state;cr=Xl(e)??gi,Bo=Jl(e)??0,$i()}Mv();function go(){return cr}function Zl(e){cr=e;for(let o of mi)o(e)}function Oe(e,o={}){e!==cr&&Ja()&&(o.replace?ta()?.replaceState({kb:e,step:Bo},"",fi()):ta()?.pushState({kb:e,step:++Bo},"",fi()),Zl(e))}function zo(e,o){go()===e&&Oe(o)}var Ge="./";function Ze(e){return o=>{o.defaultPrevented||o.button!==0||o.metaKey||o.ctrlKey||o.shiftKey||o.altKey||(o.preventDefault(),Oe(e))}}function qo(e,o){let r=new URLSearchParams;for(let[n,i]of Object.entries(o))i&&r.set(n,i);let a=r.toString();return a?`${e}?${a}`:e}function Xa(e,o){cr=qo(e,o),$i()}function ed(e){let o=e.indexOf("?");return o<0?{}:Object.fromEntries(new URLSearchParams(e.slice(o+1)))}function yo(e){ui=e}function Ja(){return ui===null||ui()}function jv(e){let o=r=>{let a=Xl(r.state)??gi,n=Jl(r.state);if(a===cr){Bo=n??Bo;return}if(!Ja()){n!==void 0&&n!==Bo?ta()?.go(Bo-n):$i();return}Bo=n??Bo,Zl(a)};return mi.add(e),addEventListener("popstate",o),()=>{mi.delete(e),removeEventListener("popstate",o)}}function od(){let[e,o]=b(go);return W(()=>jv(o),[]),e}function Za(e,o){let r=e.split("/").filter(Boolean),a=o.split("?")[0]?.split("/").filter(Boolean)??[];if(r.length!==a.length)return;let n={};for(let[i,s]of r.entries()){let l=a[i]??"";if(s.startsWith(":"))n[s.slice(1)]=l;else if(s!==l)return}return n}function et(e){let o=e,r=new Set;return{get:()=>o,set(a){o={...o,...typeof a=="function"?a(o):a};for(let n of r)n()},subscribe(a){return r.add(a),()=>{r.delete(a)}}}}function ho(e,o){let[,r]=b(0);return W(()=>e.subscribe(()=>r(a=>a+1)),[e]),o(e.get())}var Te=et({session:null,signIn:null,toasts:[],confirmation:null}),Qo="kb.panel.token";var zv=14,Fv=864e5;function ot(){let e=Te.get().session?.user.user;try{sessionStorage.removeItem(Qo)}catch{}yo(null),Te.set({session:null,signIn:{reason:"expired",returnTo:go(),user:e}}),Oe("/login",{replace:!0})}var Uv="kbp_";function Co(e){return!!e?.token.startsWith(Uv)}function rd(){let e=Te.get().session;e&&!e.mustChange&&Te.set({session:{...e,mustChange:!0}}),Oe("/cuenta",{replace:!0})}function ad(){let e=Te.get().session;e&&!e.mustEnroll&&Te.set({session:{...e,mustEnroll:!0}}),Oe("/cuenta",{replace:!0})}function Vv(e,o){if(!e)return;let r=Math.floor((Date.parse(e)-o)/Fv);if(!(r>zv))return`Su token vence ${r<=0?"hoy":`en ${r} día(s)`}`}function td(e,o){if(!e||Co(e))return;let r=Vv(e.user.expires,o);if(r)return se(e.user.role,"admin")?{text:`${r}.`,action:{to:`/usuarios/${e.user.user}`,label:"Renovar el token"}}:{text:`${r}: pida al administrador que lo renueve.`}}var bi="/api/admin";function vi(e){return`Bearer ${e??Te.get().session?.token??""}`}var Hv=new Set(["INVALID_CREDENTIALS","TOTP_REQUIRED"]),sd=Date.now();function ld(e){let o=()=>{sd=Date.now()};e.addEventListener("pointerdown",o,!0),e.addEventListener("keydown",o,!0)}function hi(e=Date.now()){return Math.max(0,Math.floor((e-sd)/1e3))}var na;function dd(e){na=e}function cd(e){return xo("POST","/me/confirmar",{json:{codigo:e.trim()}})}function _i(e,o,r,a){if(e===401&&!Hv.has(r?.error?.code))throw a&&ot(),new fe(401,"UNAUTHORIZED","El token no es válido, venció o fue revocado");if(e===403&&r?.error?.code==="PASSWORD_CHANGE_REQUIRED"&&a&&rd(),e===403&&r?.error?.code==="SECOND_FACTOR_REQUIRED"&&a&&ad(),e===431)throw new fe(431,"TOO_LARGE","La dirección de la solicitud es demasiado larga: acorte los textos que la acompañan");if(e<200||e>299||!r?.ok){let n=r?.error??{};throw new fe(e,n.code??"INTERNAL",n.message??o,n.details,n.request_id,n.sugerencia)}return r.data}async function xo(e,o,r={}){try{return await nd(e,o,r)}catch(a){if(!(a instanceof fe&&a.code==="CONFIRMATION_REQUIRED"&&!r.anonymous&&!r.token)||!na||!await na())throw a;return nd(e,o,r)}}var Gv=3e4,Rr=5*6e4;async function nd(e,o,r){let a=r.anonymous?{}:{authorization:vi(r.token),"x-kb-inactivo":String(hi())};r.json!==void 0&&(a["content-type"]="application/json");let n=r.timeoutMs??Gv,i;try{i=await fetch(`${bi}${o}`,{method:e,headers:a,body:r.json===void 0?void 0:JSON.stringify(r.json),signal:AbortSignal.timeout(n)})}catch(l){throw l instanceof DOMException&&l.name==="TimeoutError"?new fe(0,"TIMEOUT",`El servidor no respondió en ${Math.round(n/1e3)} s: se dejó de esperar. Vuelva a intentarlo; si sigue, avise al administrador.`):new fe(0,"NETWORK",l instanceof Error?l.message:String(l))}let s=await i.json().catch(()=>{});return _i(i.status,i.statusText,s,!r.token&&!r.anonymous)}async function Kv(e,o,r,a){try{return await id(e,o,r,a)}catch(n){if(!(n instanceof fe&&n.code==="CONFIRMATION_REQUIRED")||!na||!await na())throw n;return id(e,o,r,a)}}function id(e,o,r,a){return new Promise((n,i)=>{let s=new XMLHttpRequest;s.open("POST",`${bi}${e}`),s.setRequestHeader("authorization",vi()),s.setRequestHeader("x-kb-inactivo",String(hi())),s.setRequestHeader("content-type","application/octet-stream"),s.upload.onprogress=l=>{l.lengthComputable&&r(l.loaded,l.total)},s.onload=()=>{let l;try{l=JSON.parse(s.responseText)}catch{l=void 0}try{n(_i(s.status,s.statusText,l,!0))}catch(p){i(p)}},s.onerror=()=>i(new fe(0,"NETWORK","Se cortó la conexión mientras se enviaba el archivo")),s.onabort=()=>i(new fe(0,"ABORTED","Se canceló el envío del archivo")),a?.addEventListener("abort",()=>s.abort()),s.send(o)})}async function Qv(e){let o;try{o=await fetch(`${bi}${e}`,{headers:{authorization:vi(),"x-kb-inactivo":String(hi())}})}catch(r){throw new fe(0,"NETWORK",r instanceof Error?r.message:String(r))}return o.ok||_i(o.status,o.statusText,await o.json().catch(()=>{}),!0),{blob:await o.blob(),disposition:o.headers.get("content-disposition")??"",integro:o.headers.get("x-kb-integro")!=="false"}}var q={get:(e,o={})=>xo("GET",e,o),post:(e,o,r={})=>xo("POST",e,{json:o??{},...r}),patch:(e,o)=>xo("PATCH",e,{json:o}),put:(e,o)=>xo("PUT",e,{json:o}),del:e=>xo("DELETE",e),upload:Kv,download:Qv};function I({id:e,value:o,onInput:r,type:a="text",autocomplete:n,placeholder:i,min:s,max:l,maxLength:p,invalid:c=!1,describedBy:d,required:u=!1,disabled:g=!1,autofocus:f=!1}){let m=qe(null);return W(()=>{f&&m.current?.focus()},[]),t`<input
    id=${e}
    ref=${m}
    class="min-h-8.5 w-full px-2.5 py-1 border rounded-lg border-control bg-superficie text-tinta transition-colors group-[&]/listing-tools:w-auto group-[&]/listing-tools:max-w-56 hover:border-tenue aria-invalid:border-error disabled:bg-hundido placeholder:text-tenue disabled:cursor-not-allowed disabled:opacity-70"
    type=${a}
    value=${o}
    onInput=${v=>r(v.currentTarget.value)}
    autocomplete=${n}
    placeholder=${i}
    min=${s}
    max=${l}
    maxlength=${p}
    aria-invalid=${c?"true":void 0}
    aria-describedby=${d}
    required=${u}
    disabled=${g}
    spellcheck=${!1}
  />`}var Wv={1:"mt-0 mb-3 text-grande font-titulo [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0 group-[&]/page-header-portada:leading-9 group-[&]/page-header-portada:text-[1.75rem]",2:"mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0",3:"mt-0 mb-3 text-cuerpo font-semibold [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0"};function D({level:e=1,id:o,focusable:r=!1,children:a}){return t`<${`h${e}`} id=${o} class=${Wv[e]} tabindex=${r?"-1":void 0}>${a}<//>`}function ue({id:e,open:o,title:r,description:a,confirmLabel:n,tone:i="primary",busy:s=!1,onConfirm:l,onCancel:p,children:c}){let d=qe(null);W(()=>{let f=d.current;f&&(o&&!f.open&&f.showModal(),!o&&f.open&&f.close())},[o]);let u=f=>{f.preventDefault(),s||p()},g=f=>{f.preventDefault(),s||l()};return t`<dialog id=${e} ref=${d} class="max-w-md p-5 border rounded-xl border-linea bg-superficie text-tinta shadow-alta [width:calc(100%_-_2rem)] [&:modal]:m-auto backdrop:bg-velo open:animate-cae backdrop:animate-[aparece_0.18s_var(--ease-suave)_both]" aria-labelledby=${`${e}-title`} aria-describedby=${`${e}-description`} onCancel=${u}>
    <form class="group/dialog-body grid gap-3.5 group-[&]/palette:gap-0" onSubmit=${g} noValidate>
      <${D} level=${2} id=${`${e}-title`}>${r}<//>
      <p id=${`${e}-description`}>${a}</p>
      ${c}
      <div class="group/actions flex flex-wrap items-center gap-2 justify-end group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${_} variant="secondary" disabled=${s} onClick=${p}>Cancelar<//>
        <${_} type="submit" variant=${i} busy=${s}>${n}<//>
      </div>
    </form>
  </dialog>`}function Yv(e,o,r){let a=[...(r.describedBy??"").split(" "),o.hint?`${e}-hint`:"",o.error?`${e}-error`:""].filter(Boolean);return{invalid:!!(r.invalid||o.error),describedBy:[...new Set(a)].join(" ")||void 0}}function x({id:e,label:o,hint:r,error:a,wide:n=!1,children:i}){let s=Ha(i).map(l=>typeof l=="object"&&typeof l.type=="function"&&l.props.id===e?ai(l,Yv(e,{hint:r,error:a},l.props)):l);return t`<div class=${n?"grid content-start gap-1 min-w-0 @min-[28rem]:group-[&]/filters:[grid-column:span_2_/_span_2]":"grid content-start gap-1 min-w-0"} data-campo>
    <label class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]" for=${e}>${o}</label>
    ${s}
    ${r?t`<p id=${`${e}-hint`} class="wrap-anywhere text-nota text-tenue">${r}</p>`:null}
    ${a?t`<p id=${`${e}-error`} class="text-nota font-medium text-error animate-cae">${a}</p>`:null}
  </div>`}function pd(){return new Promise(e=>Te.set({confirmation:{resolve:e}}))}function ud(){let e=ho(Te,c=>c.confirmation),[o,r]=b(""),[a,n]=b(void 0),[i,s]=b(!1),l=c=>{e?.resolve(c),Te.set({confirmation:null}),r(""),n(void 0)};return t`<${ue}
    id="confirmar-sesion"
    open=${e!==null}
    title="Confirme que es usted"
    description="Esta operación es de alto riesgo: escriba el código de su segundo factor. La confirmación vale 5 minutos."
    confirmLabel="Confirmar"
    busy=${i}
    onConfirm=${async()=>{if(!o.trim()){n("Escriba el código.");return}s(!0);try{await cd(o),l(!0)}catch(c){let{title:d,detail:u}=De(c);n(u?`${d}: ${u}`:d)}finally{s(!1)}}}
    onCancel=${()=>l(!1)}
  >
    <${x}
      id="confirmar-codigo"
      label="Código de verificación"
      hint="Los 6 números de su aplicación de autenticación, o uno de sus códigos de respaldo."
      error=${a}
    >
      <${I} id="confirmar-codigo" value=${o} onInput=${r} autocomplete="one-time-code" maxLength=${12} describedBy="confirmar-codigo-hint" required autofocus />
    <//>
  <//>`}function rt(e,o){let r=e.getElementById(o);return r?(r.focus(),!0):!1}var yi="kb-tema",md=[{value:"sistema",label:"Del sistema"},{value:"claro",label:"Claro"},{value:"oscuro",label:"Oscuro"}];function xi(e){try{let o=e?.getItem(yi);return o==="claro"||o==="oscuro"?o:"sistema"}catch{return"sistema"}}function Xv(e,o){return e==="claro"||e==="oscuro"?e:o?"oscuro":"claro"}function wi(e,{storage:o,root:r,systemDark:a}){try{e==="sistema"?o?.removeItem(yi):o?.setItem(yi,e)}catch{}let n=Xv(e,a);return r.setAttribute("data-tema",n),n}function pr(){try{return window.localStorage}catch{return}}function fd(){return typeof window.matchMedia=="function"&&window.matchMedia("(prefers-color-scheme: dark)").matches}function gd(){if(typeof window.matchMedia!="function")return()=>{};let e=window.matchMedia("(prefers-color-scheme: dark)"),o=()=>{let r=pr();xi(r)==="sistema"&&wi("sistema",{storage:r,root:document.documentElement,systemDark:e.matches})};return e.addEventListener("change",o),()=>e.removeEventListener("change",o)}var bd="kb-fijados",vd="kb-plegado",hd=12;function $d(e){try{return JSON.parse(pr()?.getItem(e)??"null")}catch{return null}}function _d(e,o){try{pr()?.setItem(e,JSON.stringify(o))}catch{}}function Jv(e){return Array.isArray(e)?e.filter(o=>typeof o?.codigo=="string"&&typeof o.titulo=="string").map(({codigo:o,titulo:r,familia:a})=>({codigo:o,titulo:r,...typeof a=="string"&&a?{familia:a}:{}})).slice(0,hd):[]}var Do=et({pinned:Jv($d(bd)),folded:$d(vd)===!0});function yd({codigo:e,titulo:o,familia:r}){let a=Do.get().pinned,n=a.some(i=>i.codigo===e)?a.filter(i=>i.codigo!==e):[{codigo:e,titulo:o,...r?{familia:r}:{}},...a].slice(0,hd);_d(bd,n),Do.set({pinned:n})}function xd(){let e=!Do.get().folded;_d(vd,e),Do.set({folded:e})}var Zv={inicio:()=>t`<path d="M5.5 4h4A1.5 1.5 0 0 1 11 5.5v4A1.5 1.5 0 0 1 9.5 11h-4A1.5 1.5 0 0 1 4 9.5v-4A1.5 1.5 0 0 1 5.5 4z" /><path
      d="M14.5 4h4A1.5 1.5 0 0 1 20 5.5v4a1.5 1.5 0 0 1-1.5 1.5h-4A1.5 1.5 0 0 1 13 9.5v-4A1.5 1.5 0 0 1 14.5 4zM5.5 13h4a1.5 1.5 0 0 1 1.5 1.5v4A1.5 1.5 0 0 1 9.5 20h-4A1.5 1.5 0 0 1 4 18.5v-4A1.5 1.5 0 0 1 5.5 13zM14.5 13h4a1.5 1.5 0 0 1 1.5 1.5v4a1.5 1.5 0 0 1-1.5 1.5h-4a1.5 1.5 0 0 1-1.5-1.5v-4a1.5 1.5 0 0 1 1.5-1.5z"
    />`,proyectos:()=>t`<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H9l2 2h7.5A2.5 2.5 0 0 1 21 9.5v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z" />`,documentos:()=>t`<path d="M14 3H7.5A2.5 2.5 0 0 0 5 5.5v13A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V8z" /><path d="M14 3v5h5M9 13h6M9 17h4" />`,entradas:()=>t`<path d="M9 6h11M9 12h11M9 18h11" /><circle cx="4.5" cy="6" r="1" /><circle cx="4.5" cy="12" r="1" /><circle cx="4.5" cy="18" r="1" />`,propuestas:()=>t`<path d="M4 7h13M13 3l4 4-4 4M20 17H7M11 13l-4 4 4 4" />`,verificacion:()=>t`<circle cx="12" cy="12" r="9" /><path d="M8 12.5l2.7 2.7L16 9.8" />`,usuarios:()=>t`<circle cx="9" cy="8" r="3.5" /><path d="M3 20a6 6 0 0 1 12 0M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.5a6 6 0 0 1 3 5.5" />`,auditoria:()=>t`<rect x="8.5" y="3" width="7" height="4" rx="1" /><path d="M8.5 5H6.5A2.5 2.5 0 0 0 4 7.5v11A2.5 2.5 0 0 0 6.5 21h11a2.5 2.5 0 0 0 2.5-2.5v-11A2.5 2.5 0 0 0 17.5 5h-2M8 12h8M8 16h5" />`,salud:()=>t`<path d="M3 12h4l2.5-6 5 12 2.5-6h4" />`,grafos:()=>t`<circle cx="6" cy="6" r="2.5" /><circle cx="18" cy="8" r="2.5" /><circle cx="10" cy="18" r="2.5" /><path d="M8.5 6.4l7 1.2M7 8.3l2 7.3M16.4 10l-4.6 6" />`,buscar:()=>t`<circle cx="11" cy="11" r="7" /><path d="M20 20l-3.8-3.8" />`,indicadores:()=>t`<path d="M4 20h16M7 16v-5M12 16V6M17 16v-8" />`,abajo:()=>t`<path d="M6 9.5l6 6 6-6" />`,crear:()=>t`<path d="M12 5v14M5 12h14" />`,fijar:()=>t`<path d="M9 3.5h6l-1 6 3.5 3.5v1.5h-11V13L10 9.5zM12 14.5v6" />`,plegar:()=>t`<rect x="3.5" y="4.5" width="17" height="15" rx="2.5" /><path d="M9.5 4.5v15M16 9.5L13.5 12l2.5 2.5" />`,desplegar:()=>t`<rect x="3.5" y="4.5" width="17" height="15" rx="2.5" /><path d="M9.5 4.5v15M13.5 9.5L16 12l-2.5 2.5" />`,arreglo:()=>t`<path d="M14.5 6.5a4 4 0 0 0-5.2 5.2L4 17v3h3l5.3-5.3a4 4 0 0 0 5.2-5.2l-2.7 2.7-2.6-.4-.4-2.6z" />`,brillo:()=>t`<path d="M12 3.5l2 6.5 6.5 2-6.5 2-2 6.5-2-6.5-6.5-2 6.5-2z" />`,decision:()=>t`<path d="M12 20v-7M12 13L6 7M12 13l6-6M6 11V7h4M14 7h4v4" />`,idea:()=>t`<path d="M9 17h6M10 20h4M12 3.5a5.8 5.8 0 0 1 3.3 10.5c-.6.5-.8 1-.8 1.7V16h-5v-.3c0-.7-.2-1.2-.8-1.7A5.8 5.8 0 0 1 12 3.5z" />`,caja:()=>t`<path d="M12 3.5l7.5 4v9l-7.5 4-7.5-4v-9zM4.5 7.5l7.5 4 7.5-4M12 11.5v9" />`,opcion:()=>t`<rect x="3.5" y="7" width="17" height="10" rx="5" /><circle cx="15.5" cy="12" r="2.2" />`,capas:()=>t`<path d="M12 3.5l8.5 4.5-8.5 4.5L3.5 8zM3.5 12l8.5 4.5 8.5-4.5M3.5 16l8.5 4.5 8.5-4.5" />`,tabla:()=>t`<rect x="3.5" y="4.5" width="17" height="15" rx="2" /><path d="M3.5 10h17M3.5 14.8h17M10 10v9.5" />`,reloj:()=>t`<circle cx="12" cy="12" r="8.5" /><path d="M12 7v5.2l3.5 2" />`,llave:()=>t`<circle cx="8" cy="15.5" r="4" /><path d="M11 12.5l8.5-8.5M16 7.5l3 3" />`,alerta:()=>t`<path d="M12 4l9 15.5H3zM12 10v4.5M12 17h.01" />`,gemelas:()=>t`<rect x="4" y="4" width="11" height="13" rx="2" /><path d="M9 20h9a2 2 0 0 0 2-2V8" />`,ojo:()=>t`<path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="2.8" />`,campana:()=>t`<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />`,menu:()=>t`<path d="M4 7h16M4 12h16M4 17h16" />`,cerrar:()=>t`<path d="M6 6l12 12M18 6L6 18" />`,mas:()=>t`<circle cx="5.5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="18.5" cy="12" r="1" />`,sistema:()=>t`<rect x="3" y="4.5" width="18" height="12" rx="2" /><path d="M9 20h6M12 16.5V20" />`,claro:()=>t`<circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4" />`,oscuro:()=>t`<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />`,servidor:()=>t`<rect x="4" y="4" width="16" height="7" rx="1.5" /><rect x="4" y="13" width="16" height="7" rx="1.5" /><path d="M8 7.5h.01M8 16.5h.01M12 7.5h4M12 16.5h4" />`};function Le({name:e,size:o=16}){return t`<svg
    class="shrink-0 group-[[aria-current=page]]/shell-link:text-sol group-[&]/shell-link:opacity-80 group-[[aria-current=page]]/shell-link:opacity-100"
    width=${o}
    height=${o}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.8"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    ${Zv[e]()}
  </svg>`}var eh={text:"underline",primary:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-transparent bg-accion font-semibold whitespace-nowrap no-underline text-accion-texto transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:bg-sol group-[&]/page-header-portada:hover:bg-marfil! [&:hover:not(:disabled)]:bg-accion-2 group-[&]/page-header-portada:text-marca-tinta group-[&]/page-header-portada:hover:text-marca-tinta! [&:hover:not(:disabled)]:text-accion-texto active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60",secondary:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-control/45 bg-superficie font-semibold whitespace-nowrap no-underline text-tinta transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:[border-color:color-mix(in_srgb,_#fff_35%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[border-color:color-mix(in_oklab,_var(--color-white)_35%,_transparent)] [&:hover:not(:disabled)]:border-control [&:hover:not(:disabled)]:bg-hundido group-[&]/page-header-portada:text-white group-[&]/page-header-portada:hover:text-white! [&:hover:not(:disabled)]:text-tinta active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 group-[&]/page-header-portada:[background-color:color-mix(in_srgb,_#fff_12%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_12%,_transparent)] group-[&]/page-header-portada:hover:[background-color:color-mix(in_srgb,_#fff_22%,_transparent)]! group-[&]/page-header-portada:hover:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_22%,_transparent)]!",ghost:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-transparent bg-transparent font-semibold whitespace-nowrap no-underline text-accion transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/shell-user:flex-1 group-[&]/shell-user:min-h-7 group-[&]/login-card:mt-1 group-[&]/shell-user:px-2 group-[&]/table:in-[td]:px-1.5 group-[&]/shell-user:hover:bg-nav-pasa [&:hover:not(:disabled)]:bg-accion-tenue group-[&]/shell-user:text-nota group-[&]/shell-user:text-nav-texto group-[&]/shell-user:hover:text-nav-fuerte active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60",danger:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-error/45 bg-superficie font-semibold whitespace-nowrap no-underline text-error transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 [&:hover:not(:disabled)]:border-error in-[dialog]:border-transparent [&:hover:not(:disabled)]:bg-error-tenue in-[dialog]:bg-error in-[dialog]:[&:hover:not(:disabled)]:bg-error in-[dialog]:text-accion-texto active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 in-[dialog]:[&:hover:not(:disabled)]:[--tw-brightness:brightness(92%)] in-[dialog]:[&:hover:not(:disabled)]:[filter:var(--tw-blur,)_var(--tw-brightness,)_var(--tw-contrast,)_var(--tw-grayscale,)_var(--tw-hue-rotate,)_var(--tw-invert,)_var(--tw-saturate,)_var(--tw-sepia,)_var(--tw-drop-shadow,)]"};function H({to:e,variant:o="text",children:r}){return t`<a class=${eh[o]} href=${Ge} onClick=${Ze(e)}>${r}</a>`}function wd(e,o,r){if(e==="Escape")return{kind:"close",refocus:!0};if(e==="Tab")return{kind:"close",refocus:!1};if(!(r<1)){if(e==="ArrowDown")return{kind:"move",index:(o+1+r)%r};if(e==="ArrowUp")return{kind:"move",index:(o-1+r)%r};if(e==="Home")return{kind:"move",index:0};if(e==="End")return{kind:"move",index:r-1}}}var oh=264;function at({items:e,label:o="Más acciones",id:r,icon:a="mas"}){let[n,i]=b(!1),[s,l]=b(!1),p=qe(null),c=qe(null),d=()=>[...c.current?.querySelectorAll('[role="menuitem"]')??[]];W(()=>{if(!n)return;d()[0]?.focus();let m=v=>{let $=v.target;!c.current?.contains($)&&!p.current?.contains($)&&i(!1)};return document.addEventListener("mousedown",m),()=>document.removeEventListener("mousedown",m)},[n]);let u=m=>{i(!1),m&&p.current?.focus()},g=m=>{let v=d(),$=wd(m.key,v.indexOf(document.activeElement),v.length);if($){if($.kind==="move"){m.preventDefault(),v[$.index]?.focus();return}$.refocus&&m.preventDefault(),u($.refocus)}},f=m=>{u(!0),m.onSelect?.()};return e.length?t`<div class="relative inline-flex">
    <button
      type="button"
      class="inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-control/45 bg-superficie font-semibold whitespace-nowrap no-underline text-tinta transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:[border-color:color-mix(in_srgb,_#fff_35%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[border-color:color-mix(in_oklab,_var(--color-white)_35%,_transparent)] [&:hover:not(:disabled)]:border-control [&:hover:not(:disabled)]:bg-hundido group-[&]/page-header-portada:text-white group-[&]/page-header-portada:hover:text-white! [&:hover:not(:disabled)]:text-tinta active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 group-[&]/page-header-portada:[background-color:color-mix(in_srgb,_#fff_12%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_12%,_transparent)] group-[&]/page-header-portada:hover:[background-color:color-mix(in_srgb,_#fff_22%,_transparent)]! group-[&]/page-header-portada:hover:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_22%,_transparent)]!"
      aria-label=${o}
      aria-haspopup="menu"
      aria-expanded=${n?"true":"false"}
      aria-controls=${r}
      ref=${p}
      onClick=${()=>{l((p.current?.getBoundingClientRect().right??Number.POSITIVE_INFINITY)<oh),i(!n)}}
    >
      <${Le} name=${a} />
      <span class=${a==="crear"?"max-[40rem]:hidden":void 0}>${o}</span>
    </button>
    <ul
      class=${s?"absolute [top:calc(100%_+_4px)] z-30 right-auto left-0 grid gap-px min-w-56 p-1 list-none border rounded-lg border-linea bg-superficie shadow-alta [&[hidden]]:hidden [&:not([hidden])]:animate-cae":"absolute [top:calc(100%_+_4px)] right-0 z-30 grid gap-px min-w-56 p-1 list-none border rounded-lg border-linea bg-superficie shadow-alta [&[hidden]]:hidden [&:not([hidden])]:animate-cae"}
      role="menu" id=${r} aria-label=${o} hidden=${!n} ref=${c} onKeyDown=${g}>
      ${e.map(m=>t`<li key=${m.key} role="none">
          ${m.to?t`<a
                  role="menuitem"
                  class=${m.danger?"block w-full px-2.5 py-1.5 border-0 rounded-lg bg-transparent text-start no-underline text-error focus-visible:-outline-offset-2 hover:bg-hundido focus-visible:bg-hundido hover:text-error":"block w-full px-2.5 py-1.5 border-0 rounded-lg bg-transparent text-start text-tinta no-underline focus-visible:-outline-offset-2 hover:bg-hundido focus-visible:bg-hundido hover:text-tinta"}
                  href=${Ge}
                  tabindex="-1"
                  onClick=${v=>{u(!1),Ze(m.to??"/")(v)}}
                  >${m.label}</a
                >`:t`<button
                  type="button"
                  role="menuitem"
                  class=${m.danger?"block w-full px-2.5 py-1.5 border-0 rounded-lg bg-transparent text-start no-underline text-error focus-visible:-outline-offset-2 hover:bg-hundido focus-visible:bg-hundido hover:text-error":"block w-full px-2.5 py-1.5 border-0 rounded-lg bg-transparent text-start text-tinta no-underline focus-visible:-outline-offset-2 hover:bg-hundido focus-visible:bg-hundido hover:text-tinta"}
                  tabindex="-1"
                  onClick=${()=>f(m)}
                >
                  ${m.label}
                </button>`}
        </li>`)}
    </ul>
  </div>`:null}function kd({value:e,onChange:o}){return t`<div class="inline-flex gap-px p-0.5 rounded-lg bg-hundido shrink-0" role="group" aria-label="Tema">
    ${md.map(r=>t`<button
        key=${r.value}
        type="button"
        class="inline-flex items-center justify-center h-7.5 w-7.5 border border-transparent rounded-md bg-transparent text-tenue transition-colors aria-pressed:border-control aria-pressed:bg-superficie hover:text-tinta aria-pressed:text-tinta aria-pressed:shadow-suave"
        aria-pressed=${e===r.value?"true":"false"}
        aria-label=${r.label}
        title=${r.label}
        onClick=${()=>o(r.value)}
      >
        <${Le} name=${r.value} size=${16} />
      </button>`)}
  </div>`}var Sd=new Intl.DateTimeFormat("es",{dateStyle:"medium"}),rh=new Intl.DateTimeFormat("es",{dateStyle:"medium",timeStyle:"short"}),ah=new Intl.DateTimeFormat("es",{dateStyle:"short",timeStyle:"medium"}),th=new Intl.DateTimeFormat("es",{month:"long",year:"numeric"}),nh={lector:"Lector",contribuidor:"Contribuidor",revisor:"Revisor",admin:"Administrador"};function Ee(e){return e?Sd.format(new Date(e)):"—"}function ee(e){return e?rh.format(new Date(e)):"—"}function ce(e){let o=typeof e=="string"?/^(\d{4})-(\d{2})-(\d{2})$/.exec(e):null;return o?Sd.format(new Date(Number(o[1]),Number(o[2])-1,Number(o[3]))):typeof e=="string"&&e?e:"—"}function Tr(e){return e?ah.format(new Date(e)):"—"}function ki(e){let[o,r]=e.split("-").map(Number);return o&&r?th.format(new Date(o,r-1,1)):e}function Y(e,o,r){return`${e} ${e===1?o:r}`}function tt(e){return`Le ${e===1?"queda":"quedan"} ${Y(e,"código de respaldo","códigos de respaldo")}`}function $e(e){return e?e.slice(0,7):"—"}function Cd(e){if(!e)return"—";if(!e.commit)return`kb-mcp ${e.kb_mcp}, sin commit que mostrar${e.problema?` (${e.problema})`:""}`;let o=e.sin_confirmar?`; ${Y(e.sin_confirmar,"archivo sin confirmar","archivos sin confirmar")}: lo que corre no es exactamente ese commit`:"";return`kb-mcp ${e.kb_mcp}, commit ${$e(e.commit)} (${e.rama?`rama ${e.rama}`:"sin rama"})${o}`}function to(e){return nh[e]??e}function ia(e){return e.service?`${to(e.role)} · cuenta de servicio`:to(e.role)}function Lr(e){return e.includes("*")?"Todos":e.join(", ")}function Ed(e){return String(e).padStart(2,"0")}function sa(e){let o=new Date(e);return`${o.getFullYear()}-${Ed(o.getMonth()+1)}-${Ed(o.getDate())}`}function Ad(e){return new Date(`${e}T23:59:59`).toISOString()}var He=/^[A-Z]{3}-[A-Za-z0-9][A-Za-z0-9._-]{1,86}$/;var ih={proyecto:"Proyecto",indice:"Índice",modulo:"Módulo",opcion:"Opción",arquitectura:"Arquitectura",decision:"Decisión",conocimiento:"Conocimiento",fix:"Fix",funcionalidad:"Funcionalidad","opcion-nueva":"Opción nueva",documento:"Documento",usuario:"Usuario",propuesta:"Propuesta",solicitud:"Solicitud",tabla:"Tabla de la base de datos"};function ze(e){return ih[e]??e}var Ld={estado:["borrador","vigente","obsoleto","archivado"],verificacion:["pendiente","verificado","devuelta","no-verificable"],confidencialidad:["interna","restringida"],estado_proyecto:["activo","mantenimiento","retirado"],criticidad:["alta","media","baja"],clase:["manual","contrato","tecnico","acta","pruebas"],estado_decision:["propuesta","aceptada","reemplazada","rechazada"],subtipo:["patron","convencion","hallazgo","configuracion","guia","referencia"],estado_cambio:["reportado","en-analisis","resuelto","descartado"],severidad:["critica","alta","media","baja"]},sh={titulo:"Título",tipo:"Tipo",proyecto:"Proyecto",modulo:"Módulo",estado:"Estado",origen:"Origen",verificacion:"Verificación",verificado_por:"Verificado por",fecha_verificacion:"Fecha de verificación",confidencialidad:"Confidencialidad",creado:"Creado",creado_por:"Creado por",actualizado:"Actualizado",actualizado_por:"Actualizado por",aliases:"Alias",tags:"Etiquetas",fuentes:"Fuentes",afecta:"Afecta a",relacionados:"Relacionados",reemplaza:"Reemplaza a",reemplazada_por:"Reemplazada por",tablas:"Tablas de la base de datos",codigo:"Código",codigo_modulo:"Código del módulo",descripcion:"Descripción",familia:"Familia",tecnologias:"Tecnologías",repositorios:"Repositorios",estado_proyecto:"Estado del proyecto",responsables:"Responsables",responsable:"Responsable",rutas_codigo:"Rutas del código",artefactos:"Artefactos",dependencias:"Dependencias",integraciones:"Integraciones",roles:"Roles",estado_decision:"Estado de la decisión",ambito:"Ámbito",decisores:"Decisores",subtipo:"Subtipo",estado_cambio:"Estado del cambio",severidad:"Severidad",incidencia:"Incidencia",commits:"Commits",commits_en_rama:"Commits en la rama",repositorio:"Repositorio",rama:"Rama",fecha_resolucion:"Fecha de resolución",referencias:"Referencias",opcion:"Opción",fecha_creacion:"Fecha de creación",archivo:"Archivo",formato:"Formato",version:"Versión",sha256:"SHA-256",tamano_bytes:"Tamaño",fecha_documento:"Fecha del documento",area:"Área que lo usa",criticidad:"Criticidad",en_uso_desde:"En uso desde",clase:"Clase",revisar_el:"Revisar de nuevo el",revisor_titular:"Revisor titular",revisor_suplente:"Revisor suplente"};function eo(e){let o=sh[e];if(o)return o;let r=e.replaceAll("_"," ");return r.charAt(0).toUpperCase()+r.slice(1)}var lh=new Set(["id","tipo","proyecto","origen","creado","creado_por","actualizado","actualizado_por","verificado_por","fecha_verificacion","aliases","titulo","titulo_generado","reemplazada_por"]),dh={documento:["archivo","formato","version","sha256","tamano_bytes"],modulo:["codigo_modulo"],proyecto:["codigo"],tabla:["nombre","esquema","clase","motor","prefijo","comentario","columnas","claves_primarias","claves_foraneas","generado_en"]},ch={usuario:"se edita desde Usuarios",propuesta:"se resuelve al revisarla",indice:"la genera el servidor con el proyecto"},Rd=["repositorio","rama","commits","commits_en_rama","fecha_resolucion"],ph={fix:["severidad","incidencia","responsable",...Rd],funcionalidad:["referencias","responsable",...Rd],decision:["ambito","decisores"],proyecto:["familia","rama_principal","responsables","area","criticidad","en_uso_desde","revisor_titular","revisor_suplente"],modulo:["rutas_codigo","repositorio","rama_principal","responsables"],opcion:["artefactos","dependencias","integraciones","roles","responsables"],"opcion-nueva":["roles","responsable"],documento:["fecha_documento","clase","responsable","revisar_el"]},Ei=["responsables","decisores","responsable","revisor_titular","revisor_suplente"],uh={descripcion:"longtext",tags:"list",fuentes:"list",tecnologias:"list",repositorios:"list",rutas_codigo:"list",artefactos:"list",dependencias:"list",integraciones:"list",roles:"list",commits:"list",referencias:"list",afecta:"links",relacionados:"links",reemplaza:"links",tablas:"links",responsables:"links",decisores:"links",incidencia:"text",responsable:"link",revisor_titular:"link",revisor_suplente:"link",rama_principal:"text",repositorio:"text",rama:"text",commits_en_rama:"boolean",ambito:"text",familia:"text",area:"text",en_uso_desde:"date",revisar_el:"date"},mh=["afecta","relacionados","reemplaza","tablas"];function Pd(e){let o=e.filter(r=>Ei.includes(r.name)&&(r.kind==="links"||r.kind==="link"));return[...mh.map(r=>({name:r,label:eo(r),people:!1,single:!1})),...o.map(r=>({name:r.name,label:eo(r.name),people:!0,single:r.kind==="link"}))]}function qd(e){return`[[${e}]]`}var Si=/^\[\[([^[\]|#]+)(?:#[^[\]|]*)?(?:\|([^[\]]*))?\]\]$/,fh=/^\d{4}-\d{2}-\d{2}$/;function Wo(e){return typeof e=="string"&&Si.test(e.trim())}function $o(e){return typeof e!="string"?void 0:Si.exec(e.trim())?.[1]?.trim()?.split("/").pop()?.split(" ")[0]||void 0}function la(e){return typeof e=="string"&&Si.exec(e.trim())?.[2]?.trim()||void 0}function Dd(e){let o=$o(e.proyecto);return o?.startsWith("PRY-")?o.slice(4):void 0}var gh=/^[0-9a-f]{7,40}$/i,$h=/^(https?):\/\/(?:[^@/\s]+@)?([^/\s]+)\/(\S+?)(?:\.git)?\/*$/i,bh=/^ssh:\/\/(?:[^@/\s]+@)?([^/:\s]+)(?::\d+)?\/(\S+?)(?:\.git)?\/*$/i,vh=/^(?:[^@/\s]+@)?([^/:\s]+):(?!\/)(\S+?)(?:\.git)?\/*$/;function Id(e,o){if(typeof e!="string"||!gh.test(o))return;let r=e.trim(),a=$h.exec(r),n=a?void 0:bh.exec(r)??vh.exec(r),[i,s,l]=a?[a[1]?.toLowerCase(),a[2],a[3]]:["https",n?.[1],n?.[2]];return s&&l?`${i}://${s}/${l}/-/commit/${o.toLowerCase()}`:void 0}function Ci(e,o){let r=e.repositorio;return typeof r=="string"&&r.trim()?r:Array.isArray(o)&&o.length===1&&typeof o[0]=="string"?o[0]:void 0}function Ai(e){return ch[e]}function Ri(e){return Ai(e)===void 0}function hh(e,o){return lh.has(o)||o.startsWith("engram_")||(dh[e]??[]).includes(o)}function _h(e,o){let r=o===void 0||typeof o=="string";if(e in Ld)return r?"choice":void 0;if(e.startsWith("fecha_"))return r?"date":void 0;let a=uh[e];if(a==="links")return o===void 0||Array.isArray(o)&&o.every(Wo)?"links":void 0;if(a==="link")return o===void 0||Wo(o)||o==="desconocido"?"link":void 0;if(a==="list")return o===void 0||Array.isArray(o)&&o.every(n=>typeof n=="string")?"list":void 0;if(a==="boolean")return o===void 0||typeof o=="boolean"?"boolean":void 0;if(a)return r?a:void 0;if(typeof o=="boolean")return"boolean";if(typeof o=="number")return"number";if(Array.isArray(o))return o.length&&o.every(Wo)?"links":o.every(n=>typeof n=="string")?"list":void 0;if(typeof o=="string")return Wo(o)?void 0:o.length>120?"longtext":"text"}function it(e,o,r={}){if(!Ri(e))return[];let a=[...new Set([...Object.keys(o),...ph[e]??[],"tags"])],n=e==="modulo"?r.repositorios??[]:[],i=e==="proyecto"?r.areas??[]:[];return a.flatMap(s=>{if(hh(e,s))return[];let l=o[s];if(s==="area"&&i.length&&(l===void 0||typeof l=="string")){let d=typeof l=="string"&&!i.includes(l)?[l]:[];return[{name:s,label:eo(s),kind:"choice",value:l,options:["",...d,...i]}]}if(s==="repositorio"&&n.length&&(l===void 0||typeof l=="string")){let d=typeof l=="string"&&!n.includes(l)?[l]:[];return[{name:s,label:eo(s),kind:"choice",value:l,options:["",...d,...n]}]}let p=_h(s,l);if(!p)return[];let c={name:s,label:eo(s),kind:p,value:l};if(p==="choice"){let d=Ld[s],u=typeof l=="string"&&!d.includes(l)?[l]:[];c.options=[...l===void 0?[""]:[],...u,...d]}return[c]})}function st({kind:e,value:o}){return e==="boolean"?o===!0:e==="links"?Array.isArray(o)?o.map(String):[]:e==="link"?Wo(o)?[String(o)]:[]:e==="list"?Array.isArray(o)?o.join(`
`):"":o==null?"":String(o)}function Bd(e){return e.split(`
`).map(o=>o.trim()).filter(Boolean)}function lt(e,o){let r={};for(let{name:a,kind:n}of e){let i=o[a];if(typeof i!="string")continue;let s=i.trim();if(n==="number"&&s&&!Number.isFinite(Number(s)))r[a]="Escriba un número.";else if(n==="date"&&s&&!fh.test(s))r[a]="Escriba la fecha como AAAA-MM-DD.";else if(n==="list"){let l=Bd(i);l.length>50?r[a]="Escriba hasta 50 elementos, uno por línea.":l.some(p=>p.length>500)&&(r[a]="Cada elemento tiene hasta 500 caracteres.")}else s.length>2e3&&(r[a]="Escriba hasta 2000 caracteres.")}return r}function Td(e,o){if(typeof o=="boolean")return o;if(e==="link")return Array.isArray(o)?o[0]??null:null;if(Array.isArray(o))return o;if(e==="list")return Bd(o);let r=o.trim();return r?e==="number"?Number(r):r:null}function Ti(e,o,r){return e.flatMap(({name:a,kind:n})=>{let i=r[a],s=o[a];if(i===void 0||s===void 0)return[];let l=Td(n,i);return JSON.stringify(l)===JSON.stringify(Td(n,s))?[]:[{op:"set_field",campo:a,valor:l}]})}var yh=/^(#{1,6})\s+(.+?)\s*#*\s*$/,xh=/^(`{3,}|~{3,})/;function Od(e){let o=[],r;return e.forEach((a,n)=>{let i=xh.exec(a.trim())?.[1];if(i){r?i[0]===r[0]&&i.length>=r.length&&(r=void 0):r=i;return}if(r)return;let s=yh.exec(a);s&&o.push({title:s[2]??"",level:s[1]?.length??1,line:n})}),o}function nt(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").trim().toLowerCase()}function ur(e){let o=e.split(`
`),r=Od(o);return r.map((a,n)=>({title:a.title,level:a.level,content:o.slice(a.line+1,r[n+1]?.line??o.length).join(`
`).trim()}))}function Nd(e){let o=ur(e).filter(r=>r.level>=2);return o.filter(r=>{let a=nt(r.title);return o.filter(i=>nt(i.title)===a).sort((i,s)=>i.level-s.level)[0]===r})}function Md(e,o){return e.filter(r=>o[r.title]!==void 0&&o[r.title]!==r.content).reverse().map(r=>({op:"replace_section",seccion:r.title,contenido:o[r.title]??""}))}function wh(e,o){let r=Od(e),a=nt(o),n=r.filter(p=>p.level>1&&nt(p.title)===a).sort((p,c)=>p.level-c.level)[0];if(!n)return;let i=r.filter(p=>p.line>n.line),s=i.find(p=>p.level<=n.level)?.line??e.length,l=i.find(p=>p.line<s)?.line??s;return{line:n.line,own:l}}function kh(e,o,r){let a=e.split(`
`),n=wh(a,o),i=r.trim();return n?(a.splice(n.line+1,n.own-n.line-1,...i?["",i,""]:[""]),`${a.join(`
`).trim()}
`):`${[e.trim(),`## ${o.trim()}`,i].filter(Boolean).join(`

`)}
`}function jd(e,o){return o.reduce((r,a)=>a.op==="replace_section"?kh(r,a.seccion,a.contenido):r,e)}var Eh=8,Sh=5,Li=2;function Fd(e){return!!(e.ctrlKey||e.metaKey)&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()==="k"}function da(e){return e.trim().length>=Li}function Ud(e){return`/entries/search?${new URLSearchParams({q:e.trim(),limit:String(Eh)})}`}function Ch(e){return e.tipo==="proyecto"?`/proyectos/${e.proyecto??e.id.replace(/^PRY-/,"")}`:e.tipo==="documento"?`/documentos/${e.id}`:e.tipo==="propuesta"?`/propuestas/${e.id}`:e.tipo==="solicitud"?"/solicitudes":`/entradas/${e.id}`}function zd(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase()}function Ah(e,o){let r=zd(o).split(/\s+/).filter(Boolean);return r.length?e.filter(a=>r.every(n=>zd(`${a.user} ${a.name}`).includes(n))).sort((a,n)=>+(n.active!==!1)-+(a.active!==!1)||a.user.localeCompare(n.user)).slice(0,Sh).map(a=>({kind:"usuario",id:a.user,title:a.name||a.user,detail:`Usuario · ${a.user}`,path:`/usuarios/${a.user}`})):[]}function Vd(e,o,r){return[...e.map(a=>({kind:"entrada",id:a.id,title:a.titulo,detail:[ze(a.tipo),a.proyecto,a.id].filter(Boolean).join(" · "),path:Ch(a)})),...Ah(o,r)]}function Hd(e){return se(e,"admin")}function Rh(e,o,r){return r?e<0?o===1?0:r-1:(e+o+r)%r:-1}function Gd(e,{active:o,results:r,text:a,allPath:n}){if(e==="ArrowDown"||e==="ArrowUp")return{kind:"move",index:Rh(o,e==="ArrowDown"?1:-1,r.length)};if(e==="Escape")return{kind:"close"};if(e!=="Enter")return{kind:"none"};let i=r[o];return i?{kind:"go",path:i.path}:da(a)?{kind:"go",path:n(a)}:{kind:"none"}}var Th=250,Lh=[];function Kd(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase()}function Qd({find:e,onGo:o,allPath:r,shortcuts:a=Lh}){let n=qe(null),i=qe(null),s=qe(null),l=qe(!1),[p,c]=b(!1),[d,u]=b(""),[g,f]=b([]),[m,v]=b(0),$=ho(Do,A=>A.pinned),h=[...[...d.trim()?[]:$.slice(0,4).map(A=>({group:"Fijados",label:A.titulo,path:`/proyectos/${A.codigo}`,detail:A.codigo})),...a.filter(A=>Kd(A.label).includes(Kd(d.trim())))].map(A=>({kind:"atajo",id:A.path,title:A.label,detail:A.detail??"",path:A.path,group:A.group})),...g.map(A=>({...A,group:A.kind==="usuario"?"Personas":"En la base"}))],[k,C]=b(!1),[y,L]=b(void 0);W(()=>{let A=B=>{Fd(B)&&(B.preventDefault(),c(!0))};return document.addEventListener("keydown",A),()=>document.removeEventListener("keydown",A)},[]),W(()=>{let A=n.current;A&&(p&&!A.open&&(A.showModal(),i.current?.select()),!p&&A.open&&(A.close(),l.current&&s.current?.focus()),l.current=!1)},[p]),W(()=>{if(!p||!da(d)){f([]),v(0),C(!1);return}let A=!1;C(!0);let B=setTimeout(async()=>{try{let Z=await e(d);if(A)return;f(Z),v(0),L(void 0)}catch(Z){A||L(De(Z).title)}finally{A||C(!1)}},Th);return()=>{A=!0,clearTimeout(B)}},[d,p]),W(()=>{p&&document.getElementById(`kb-buscar-${m}`)?.scrollIntoView({block:"nearest"})},[m,p]);let O=()=>{l.current=!0,c(!1)},M=A=>{c(!1),u(""),o(A)},F=A=>{let B=Gd(A.key,{active:m,results:h,text:d,allPath:r});B.kind!=="none"&&(A.preventDefault(),B.kind==="move"?v(B.index):B.kind==="go"?M(B.path):O())},S=A=>{A.preventDefault(),O()},V=A=>{A.target===n.current&&O()},E=da(d)?k?"Buscando…":y||(g.length?`${Y(g.length,"resultado","resultados")}: las flechas eligen uno y Enter lo abre.`:`Nada coincide con «${d.trim()}». Pruebe con otras palabras, o con los filtros de Entradas.`):`Escriba al menos ${Li} letras para buscar en la base, o elija a dónde ir.`;return t`<button ref=${s} type="button" class="flex items-center gap-2 h-8.5 w-full px-3 border rounded-full border-linea bg-superficie text-tenue text-start shadow-suave transition-colors max-[40rem]:justify-center max-[40rem]:px-0 focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-accion hover:border-control hover:bg-hundido" aria-haspopup="dialog" onClick=${()=>c(!0)}>
      <${Le} name="buscar" />
      <span class="flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap max-[40rem]:hidden">Buscar o ir a…</span>
      <kbd class="px-1.5 border [border-radius:0.25rem] border-linea bg-hundido text-nota font-sans whitespace-nowrap text-suave max-[40rem]:hidden">Ctrl K</kbd>
    </button>
    <dialog ref=${n} class="group/palette max-w-xl p-0 overflow-hidden border rounded-xl border-linea bg-superficie text-tinta shadow-alta [width:calc(100%_-_2rem)] [&:modal]:m-auto backdrop:bg-velo open:animate-cae backdrop:animate-[aparece_0.18s_var(--ease-suave)_both]" aria-labelledby="kb-buscar-titulo" onCancel=${S} onClick=${V}>
      <div class="group/dialog-body grid gap-3.5 group-[&]/palette:gap-0">
        <h2 id="kb-buscar-titulo" class="sr-only">Buscar en la base</h2>
        <div class="flex items-center gap-2 w-full h-11 max-w-none px-4 border-0 border-b rounded-none border-linea bg-superficie text-tenue text-lectura shadow-suave transition-colors group-[&]/listing-tools:max-w-72 focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-accion hover:border-control focus-within:outline-none focus-within:border-accion">
          <${Le} name="buscar" />
          <label class="sr-only" for="kb-buscar">Entradas, proyectos, módulos, documentos o usuarios</label>
          <input
            ref=${i}
            id="kb-buscar"
            class="flex-1 min-w-0 border-0 outline-none bg-transparent text-tinta placeholder:text-tenue"
            type="search"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded=${h.length>0?"true":"false"}
            aria-controls="kb-buscar-resultados"
            aria-activedescendant=${m>=0?`kb-buscar-${m}`:void 0}
            aria-describedby="kb-buscar-estado"
            value=${d}
            onInput=${A=>u(A.currentTarget.value)}
            onKeyDown=${F}
            placeholder="Entradas, proyectos, módulos, documentos…"
            maxlength="500"
            autocomplete="off"
          />
        </div>
        <p id="kb-buscar-estado" class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${E}</p>
        <ul id="kb-buscar-resultados" class="grid px-2 pb-2 list-none overflow-y-auto [max-height:50vh] empty:hidden" role="listbox" aria-label="Resultados">
          ${h.map((A,B)=>t`${A.group!==h[B-1]?.group?t`<li class="px-2 pt-2 pb-1 text-nota text-tenue" role="presentation" key=${`g-${A.group}`}>${A.group}</li>`:null}<li
              key=${`${A.kind}-${A.id}`}
              id=${`kb-buscar-${B}`}
              role="option"
              aria-selected=${B===m?"true":"false"}
              class=${B===m?"group/palette-result-active":""}
            >
              <a class="grid px-2.5 py-1.5 rounded-lg text-tinta no-underline group-[&]/palette-result-active:bg-accion-tenue hover:text-tinta" href=${Ge} tabindex="-1" onClick=${Z=>{Z.preventDefault(),M(A.path)}} onMouseEnter=${()=>v(B)}>
                <span class="wrap-anywhere font-medium">${A.title}</span>
                ${A.detail?t`<span class="wrap-anywhere text-nota text-suave">${A.detail}</span>`:null}
              </a>
            </li>`)}
        </ul>
        <div class="group/actions flex flex-wrap items-center gap-2 justify-end group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${_} variant="ghost" onClick=${O}>Cerrar<//>
          <${_} variant="secondary" disabled=${!da(d)} onClick=${()=>M(r(d))}>Ver todos en Entradas<//>
        </div>
      </div>
    </dialog>`}var Ph=[{path:"/propuestas",field:"propuestas_pendientes",one:"pendiente",many:"pendientes"},{path:"/verificacion",field:"conocimiento_por_verificar",one:"por verificar",many:"por verificar"}];function Wd(e,o=""){return(e.trim()||o.trim()).split(/\s+/).filter(Boolean).slice(0,2).map(a=>a[0]??"").join("").toUpperCase()}function Pi(e){let o={};if(!e)return o;for(let{path:a,field:n,one:i,many:s}of Ph){let l=e[n];typeof l=="number"&&l>0&&(o[a]={value:l,text:`${l} ${l===1?i:s}`})}let r=e.catalogo_por_aceptar;if(typeof r=="number"&&r>0){let a=o["/verificacion"],n=`${r} de catálogo por aceptar`;o["/verificacion"]=a?{...a,second:r,text:`${a.text}; ${n}`}:{value:0,second:r,text:n}}return o}function Yd(e){return qo("/entradas",{q:e.trim()})}function qh(e){return/\[\[USR-([^|\]]+)/.exec(String(e??""))?.[1]}function Xd(e,o,r){let a=o?o.propuestas.filter(n=>qh(n.solicitante)===r).length:0;return Pi({...e?.por_clase?.conocimiento!==void 0?{conocimiento_por_verificar:e.por_clase.conocimiento}:{},...e?.por_clase?.catalogo!==void 0?{catalogo_por_aceptar:e.por_clase.catalogo}:{},...o?{propuestas_pendientes:o.total-a}:{}})}var Dh=["[--tono:255]","[--tono:25]","[--tono:300]","[--tono:165]","[--tono:75]","[--tono:350]","[--tono:215]","[--tono:130]"];function Jd(e){let o=2166136261;for(let r of e)o=Math.imul(o^r.charCodeAt(0),16777619)>>>0;return Dh[(o>>>5)%8]??"[--tono:255]"}var Ih={sm:"inline-grid place-items-center w-6.5 h-6.5 rounded-full [background:oklch(0.935_0.022_var(--tono))] font-semibold text-[0.625rem] shrink-0 [color:oklch(0.4_0.075_var(--tono))] in-[[data-tema=oscuro]]:[background:oklch(0.34_0.042_var(--tono))] in-[[data-tema=oscuro]]:[color:oklch(0.91_0.035_var(--tono))]",md:"inline-grid place-items-center w-8 h-8 rounded-full [background:oklch(0.935_0.022_var(--tono))] text-nota font-semibold shrink-0 [color:oklch(0.4_0.075_var(--tono))] in-[[data-tema=oscuro]]:[background:oklch(0.34_0.042_var(--tono))] in-[[data-tema=oscuro]]:[color:oklch(0.91_0.035_var(--tono))]",lg:"inline-grid place-items-center w-12 h-12 rounded-full [background:oklch(0.935_0.022_var(--tono))] font-semibold text-destacado shrink-0 [color:oklch(0.4_0.075_var(--tono))] in-[[data-tema=oscuro]]:[background:oklch(0.34_0.042_var(--tono))] in-[[data-tema=oscuro]]:[color:oklch(0.91_0.035_var(--tono))]"},Zd={sm:"inline-grid place-items-center w-6.5 h-6.5 rounded-lg [background:oklch(0.935_0.022_var(--tono))] font-semibold text-[0.625rem] shrink-0 [color:oklch(0.4_0.075_var(--tono))] in-[[data-tema=oscuro]]:[background:oklch(0.34_0.042_var(--tono))] in-[[data-tema=oscuro]]:[color:oklch(0.91_0.035_var(--tono))]",md:"inline-grid place-items-center w-8 h-8 rounded-lg [background:oklch(0.935_0.022_var(--tono))] text-nota font-semibold shrink-0 [color:oklch(0.4_0.075_var(--tono))] in-[[data-tema=oscuro]]:[background:oklch(0.34_0.042_var(--tono))] in-[[data-tema=oscuro]]:[color:oklch(0.91_0.035_var(--tono))]",lg:"inline-grid place-items-center w-12 h-12 rounded-xl [background:oklch(0.935_0.022_var(--tono))] font-semibold text-destacado shrink-0 [color:oklch(0.4_0.075_var(--tono))] in-[[data-tema=oscuro]]:[background:oklch(0.34_0.042_var(--tono))] in-[[data-tema=oscuro]]:[color:oklch(0.91_0.035_var(--tono))]"};function Yo({name:e,user:o="",size:r="md"}){return t`<span class=${`${Ih[r]} ${Jd(o||e)}`} aria-hidden="true">${Wd(e,o)}</span>`}function Pr({code:e,family:o="",size:r="md"}){return t`<span class=${`${Zd[r]} ${Jd(o||e)}`} aria-hidden="true">${e.slice(0,2)}</span>`}var Bh={fix:["arreglo","[--tono:25]"],funcionalidad:["brillo","[--tono:250]"],decision:["decision","[--tono:300]"],conocimiento:["idea","[--tono:80]"],documento:["documentos","[--tono:40]"],modulo:["caja","[--tono:200]"],opcion:["opcion","[--tono:220]"],"opcion-nueva":["brillo","[--tono:190]"],arquitectura:["capas","[--tono:275]"],proyecto:["proyectos","[--tono:255]"],tabla:["tabla","[--tono:230]"],usuario:["usuarios","[--tono:345]"],propuesta:["propuestas","[--tono:65]"],indice:["entradas","[--tono:270]"]};function Ao({type:e,size:o="md"}){let[r,a]=Bh[e]??["entradas","[--tono:270]"];return t`<span class=${`${Zd[o]} ${a}`} aria-hidden="true"><${Le} name=${r} size=${o==="lg"?22:15} /></span>`}function dt({size:e=26}){return t`<svg width=${e} height=${e} viewBox="0 0 34 34" aria-hidden="true" class="shrink-0 group-[[aria-current=page]]/shell-link:text-sol group-[&]/shell-link:opacity-80 group-[[aria-current=page]]/shell-link:opacity-100">
    <path d="M3 9a3 3 0 0 1 3-3h7l3 4h12a3 3 0 0 1 3 3v13a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z" fill="var(--sol)" />
    <path d="M11 19.5l4.5 4.5 8-8.5" fill="none" stroke="#5a3d00" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
  </svg>`}function ec(){return t` <span class="hidden px-1.5 border rounded-full border-marca/60 bg-marca-tenue leading-4 font-medium text-[0.6875rem] text-aviso in-[:root[data-mejoras=si]]:inline-block">Nuevo</span>`}function oc({idPrefix:e,groups:o,counts:r={},isCurrent:a,userName:n,userId:i,roleName:s,onSignOut:l,onAccount:p,onClose:c,folded:d=!1,onFold:u,pinned:g=[]}){return t`<div class="group/side flex flex-col gap-3 min-h-full px-2.5 pt-3 pb-2.5 text-nav-texto [&_:focus-visible]:outline-sol" data-plegado=${d?"":void 0}>
    <div class="flex items-center justify-between gap-2 px-1.5 group-[[data-plegado]]/side:flex-col group-[[data-plegado]]/side:px-0">
      <p class="flex items-center gap-2.5 min-w-0">
        <${dt} />
        <span class="group-[[data-plegado]]/side:hidden"><span class="block leading-4.5 font-titulo text-[0.9375rem] text-nav-fuerte">Base de conocimiento</span><span class="block text-nota leading-4 text-nav-texto">Administración</span></span>
      </p>
      ${c?t`<button type="button" class="inline-flex items-center justify-center w-8 h-8 border-0 rounded-lg bg-transparent text-nav-texto hover:bg-nav-pasa hover:text-nav-fuerte" aria-label="Cerrar el menú" onClick=${c}>
              <${Le} name="cerrar" size=${20} />
            </button>`:t`<button type="button" class="inline-flex items-center justify-center w-8 h-8 border-0 rounded-lg bg-transparent text-nav-texto max-[59.99rem]:hidden hover:bg-nav-pasa hover:text-nav-fuerte" aria-label=${d?"Mostrar los nombres del menú":"Plegar el menú"} title=${d?"Mostrar los nombres":"Plegar"} onClick=${u}><${Le} name=${d?"desplegar":"plegar"} /></button>`}
    </div>
    <nav class="grid flex-1 content-start gap-3 [grid-template-columns:minmax(0,_1fr)] [&_ul]:grid [&_ul]:gap-0.5 [&_ul]:p-0 [&_ul]:list-none [&_ul]:[grid-template-columns:minmax(0,_1fr)]" aria-label="Secciones">
      ${o.map((f,m)=>t`<div class="" key=${f.group??`grupo-${m}`}>
          ${f.group?t`<p class="mb-1 px-2.5 text-nota font-medium text-sol group-[[data-plegado]]/side:h-px group-[[data-plegado]]/side:mx-2 group-[[data-plegado]]/side:mb-1 group-[[data-plegado]]/side:p-0 group-[[data-plegado]]/side:overflow-hidden group-[[data-plegado]]/side:text-transparent group-[[data-plegado]]/side:[background-color:rgb(255_255_255_/_16%)]" id=${`${e}-grupo-${m}`}>${f.group}</p>`:null}
          <ul aria-labelledby=${f.group?`${e}-grupo-${m}`:void 0}>
            ${f.items.map(v=>{let $=r[v.path];return t`<li key=${v.path}>
                <a
                  class="group/shell-link relative flex items-center gap-2.5 min-h-8 px-2.5 py-1 rounded-lg text-nav-texto no-underline transition-colors duration-200 group-[[data-plegado]]/side:justify-center group-[[data-plegado]]/side:min-h-9 group-[[data-plegado]]/side:px-0 hover:bg-nav-pasa hover:text-nav-fuerte [&[aria-current=page]]:font-semibold [&[aria-current=page]]:text-nav-fuerte [&[aria-current=page]]:[background-color:var(--nav-activo)]"
                  data-seccion=${v.path.slice(1)||"inicio"}
                  href=${Ge}
                  title=${d?v.label:void 0}
                  onClick=${Ze(v.path)}
                  aria-current=${a(v.path)?"page":void 0}
                  aria-label=${$?`${v.label}, ${$.text}`:void 0}
                >
                  ${v.icon?t`<${Le} name=${v.icon} />`:null}
                  <span class="flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap group-[[data-plegado]]/side:hidden">${v.label}</span>
                  ${$&&$.value>0?t`<span key=${$.value} class="min-w-5 px-1.5 rounded-full bg-marca text-nota font-semibold tabular-nums text-center text-marca-tinta animate-salta group-[[data-plegado]]/side:absolute group-[[data-plegado]]/side:-top-0.5 group-[[data-plegado]]/side:right-0 group-[[data-plegado]]/side:min-w-4 group-[[data-plegado]]/side:px-1 group-[[data-plegado]]/side:leading-4 group-[[data-plegado]]/side:text-[0.6875rem]" aria-hidden="true">${$.value}</span>`:null}
                  ${$?.second?t`<span class="min-w-5 px-1.5 rounded-full border border-current/30 bg-transparent text-nota tabular-nums text-center font-normal text-inherit animate-salta group-[[data-plegado]]/side:absolute group-[[data-plegado]]/side:-top-0.5 group-[[data-plegado]]/side:right-0 group-[[data-plegado]]/side:hidden group-[[data-plegado]]/side:min-w-4 group-[[data-plegado]]/side:px-1 group-[[data-plegado]]/side:leading-4 group-[[data-plegado]]/side:text-[0.6875rem]" aria-hidden="true">${$.second}</span>`:null}
                </a>
              </li>`})}
          </ul>
        </div>`)}
      ${g.length&&o.length?t`<div class="group-[[data-plegado]]/side:hidden">
              <p class="mb-1 px-2.5 text-nota font-medium text-sol group-[[data-plegado]]/side:h-px group-[[data-plegado]]/side:mx-2 group-[[data-plegado]]/side:mb-1 group-[[data-plegado]]/side:p-0 group-[[data-plegado]]/side:overflow-hidden group-[[data-plegado]]/side:text-transparent group-[[data-plegado]]/side:[background-color:rgb(255_255_255_/_16%)]" id=${`${e}-fijados`}>Proyectos fijados<${ec} /></p>
              <ul aria-labelledby=${`${e}-fijados`}>
                ${g.slice(0,6).map(f=>t`<li key=${f.codigo}><a class="group/shell-link relative flex items-center gap-2.5 min-h-8 px-2.5 py-1 rounded-lg text-nav-texto no-underline transition-colors duration-200 group-[[data-plegado]]/side:justify-center group-[[data-plegado]]/side:min-h-9 group-[[data-plegado]]/side:px-0 hover:bg-nav-pasa hover:text-nav-fuerte [&[aria-current=page]]:font-semibold [&[aria-current=page]]:text-nav-fuerte [&[aria-current=page]]:[background-color:var(--nav-activo)]" href=${Ge} onClick=${Ze(`/proyectos/${f.codigo}`)} title=${f.titulo}><${Pr} code=${f.codigo} family=${f.familia} size="sm" /><span class="flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap group-[[data-plegado]]/side:hidden">${f.titulo}</span></a></li>`)}
              </ul>
            </div>`:null}
    </nav>
    <div class="group/shell-user flex flex-wrap items-center gap-x-2 gap-y-1 px-1.5 pt-2.5 border-t [border-color:rgb(255_255_255_/_16%)] group-[[data-plegado]]/side:justify-center group-[[data-plegado]]/side:px-0">
      <${Yo} name=${n} user=${i} />
      <span class="grid flex-1 min-w-0 group-[[data-plegado]]/side:hidden">
        <span class="overflow-hidden text-cuerpo font-semibold text-ellipsis whitespace-nowrap text-nav-fuerte">${n}</span>
        <span class="overflow-hidden text-nota text-ellipsis whitespace-nowrap text-nav-texto">${s}, ${i}</span>
      </span>
      <span class="flex gap-1 w-full group-[[data-plegado]]/side:hidden">${p?t`<${_} variant="ghost" onClick=${p}>Mi cuenta<//>`:null}
      <${_} variant="ghost" onClick=${l}>Salir<//></span>
    </div>
  </div>`}var Oh="Panel de administración";function ct(e){W(()=>{document.title=`${e} · ${Oh}`},[e])}var Nh=[64,81,98,115,132,149,166,183,200,217,234,251,268];function rc(){return t`<g fill="none" stroke="currentColor" stroke-width=".8">${Nh.map(e=>t`<circle key=${e} cx="262" cy="196" r=${e} />`)}</g>`}function ac(){return t`<svg viewBox="0 0 380 170" aria-hidden="true">${rc()}</svg>`}function tc(){return t`<svg class="group/escena right-0 bottom-0 h-full w-auto overflow-visible absolute! [max-width:48%] max-sm:hidden" viewBox="0 0 380 170" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
    <g class="text-sol opacity-26">${rc()}</g>
    <g class="[--d:0s] group-[&]/escena:animate-[sube-hoja_0.7s_var(--d,_0s)_var(--ease-suave)_both]"><g transform="rotate(-9 200 170)"><rect x="142" y="42" width="106" height="150" rx="3" fill="color-mix(in oklab, var(--brillo) 62%, var(--menu-2))" /><path d="M156 62h44M156 74h70" stroke="#fff" stroke-opacity=".28" stroke-width="2.5" stroke-linecap="round" /></g></g>
    <g class="[--d:.1s] group-[&]/escena:animate-[sube-hoja_0.7s_var(--d,_0s)_var(--ease-suave)_both]"><g transform="rotate(8 300 180)"><rect x="240" y="38" width="106" height="150" rx="3" fill="var(--sol)" /><path d="M306 58h26M288 70h44" stroke="var(--marca-tinta)" stroke-opacity=".3" stroke-width="2.5" stroke-linecap="round" /></g></g>
    <g class="[--d:.2s] group-[&]/escena:animate-[sube-hoja_0.7s_var(--d,_0s)_var(--ease-suave)_both]"><rect x="186" y="24" width="116" height="160" rx="3" fill="var(--marfil)" /><path d="M202 46h52" stroke="var(--menu-2)" stroke-width="4" stroke-linecap="round" /><path d="M202 58h84" stroke="var(--marca)" stroke-width="1" /><path d="M202 72h84M202 82h76M202 92h84M202 102h58" stroke="var(--menu-2)" stroke-opacity=".2" stroke-width="2.5" stroke-linecap="round" /><path d="M202 156v-14M213 156v-24M224 156v-19M235 156v-32" stroke="var(--brillo)" stroke-width="5" /><path d="M200 157h42" stroke="var(--menu-2)" stroke-opacity=".35" /></g>
    <g class="[transform-box:fill-box] [transform-origin:center] animate-[sello_0.5s_0.7s_var(--ease-suave)_both]"><path d="M270 138l-7 30 10-5 7 8 5-30zM290 138l8 30-10-5-7 8-5-30z" fill="color-mix(in oklab, var(--marca) 82%, black)" /><path d="M302.5 124Q306.6 128.7 301.1 131.7Q303.4 137.5 297.2 138.5Q297.4 144.7 291.2 143.5Q289.2 149.4 283.9 146.2Q280 151 276.1 146.2Q270.8 149.4 268.8 143.5Q262.6 144.7 262.8 138.5Q256.6 137.5 258.9 131.7Q253.4 128.7 257.5 124Q253.4 119.3 258.9 116.3Q256.6 110.5 262.8 109.5Q262.6 103.3 268.8 104.5Q270.8 98.6 276.1 101.8Q280 97 283.9 101.8Q289.2 98.6 291.2 104.5Q297.4 103.3 297.2 109.5Q303.4 110.5 301.1 116.3Q306.6 119.3 302.5 124z" fill="var(--marca)" /><circle cx="280" cy="124" r="17.5" fill="none" stroke="var(--marfil)" stroke-opacity=".75" /><path d="M272 124.5l5.5 5.5 10.5-11.5" fill="none" stroke="var(--marfil)" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" /></g>
  </svg>`}function nc(){return t`<svg width="92" height="70" viewBox="0 0 120 90" aria-hidden="true"><path d="M14 26a8 8 0 0 1 8-8h22l9 10h38a8 8 0 0 1 8 8v34a8 8 0 0 1-8 8H22a8 8 0 0 1-8-8z" fill="var(--compa)" /><rect x="28" y="30" width="58" height="40" rx="6" fill="var(--superficie)" stroke="var(--linea)" /><path d="M9 48a7 7 0 0 1 7-6h81a7 7 0 0 1 7 8l-4 21a8 8 0 0 1-8 7H21a8 8 0 0 1-8-7z" fill="color-mix(in oklab, var(--s1) 22%, var(--superficie))" /><circle cx="86" cy="52" r="15" fill="var(--superficie)" stroke="var(--accion)" stroke-width="5" /><path d="M97 63l11 11" stroke="var(--accion)" stroke-width="7" stroke-linecap="round" /></svg>`}var no="pagina-titulo",Mh=new Set(["proyectos","documentos","entradas","propuestas","verificacion","usuarios","auditoria","salud","grafos","indicadores","servidor"]);function J({title:e,description:o,badges:r,meta:a,help:n,actions:i,mark:s,cover:l,children:p}){ct(e);let c=go().split("?")[0]?.split("/")[1]??"",d=Mh.has(c)?c:c==="cuenta"?"usuarios":"inicio";return t`<section class="max-w-6xl mx-auto [container-type:inline-size] animate-[aparece_0.18s_var(--ease-suave)_both]">
    <header class=${l?"group/page-header group/page-header-portada relative flex flex-wrap items-center gap-x-3.5 gap-y-3 min-h-38 mb-4 px-6 py-5 [overflow:clip] rounded-xl border-linea/70 border-0 [background:radial-gradient(26rem_16rem_at_84%_0,_var(--brillo),_transparent_74%),_linear-gradient(100deg,_var(--menu-1),_var(--menu-2))] text-white [box-shadow:var(--sombra)] [:where(&>*)]:relative supports-[color:color-mix(in_lab,_red,_red)]:[background:radial-gradient(26rem_16rem_at_84%_0,_color-mix(in_oklab,_var(--brillo)_34%,_transparent),_transparent_74%),_linear-gradient(100deg,_var(--menu-1),_var(--menu-2))]":"group/page-header relative flex flex-wrap items-center gap-x-3.5 gap-y-3 mb-4 px-4.5 py-3.5 [overflow:clip] border rounded-xl border-linea/70 [background:linear-gradient(100deg,_var(--accion-tenue),_var(--superficie)_46%,_var(--compa))] [:where(&>*)]:relative"} data-portada=${l?"":void 0}>
      ${l?null:t`<span class="top-0 right-0 h-full w-88 overflow-hidden text-marca pointer-events-none absolute! [max-width:60%] opacity-55 [mask-image:linear-gradient(to_left,_black_25%,_transparent)] [&_svg]:absolute [&_svg]:right-0 [&_svg]:bottom-0 [&_svg]:h-42.5 [&_svg]:w-95 [&_svg]:max-w-none" aria-hidden="true"><${ac} /></span>`}
      ${l?null:s??t`<span class="grid place-items-center self-start w-10.5 h-10.5 rounded-lg bg-s1 text-marfil shrink-0" aria-hidden="true"><${Le} name=${d} size=${22} /></span>`}
      <div class="grid [flex:1_1_12rem] gap-0.5 min-w-0 sm:[flex:1_1_18rem] [&&]:group-[&]/page-header-portada:[flex:0_1_100%] [&&]:group-[&]/page-header-portada:sm:[padding-right:46%]">
        <div class="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
          <${D} id=${no} focusable>${e}<//>
          ${r?t`<span class="inline-flex flex-wrap items-center gap-1.5">${r}</span>`:null}
        </div>
        ${a?t`<div class="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-nota text-suave">${a}</div>`:null}
        ${o?t`<p class="text-suave [max-width:72ch] group-[&]/page-header-portada:text-white">${o}</p>`:null}
        ${n?.length?t`<details class="text-nota text-suave [&_ol]:grid [&_ol]:gap-1 [&>summary]:w-fit [&_ol]:max-w-3xl [&_ol]:mt-1.5 [&_ol]:pl-5 [&_ol]:list-decimal group-[:not([data-portada])]/page-header:[&>summary]:text-accion-2 group-[&]/page-header-portada:text-white group-[&]/page-header-portada:[&>summary]:text-white [&>summary]:font-medium [&>summary]:text-accion [&_ol]:animate-cae">
                <summary>¿Cómo funciona esta sección?</summary>
                <ol>
                  ${n.map(u=>t`<li key=${u}>${u}</li>`)}
                </ol>
              </details>`:null}
      </div>
      ${i?t`<div class="group/actions flex flex-wrap items-center gap-2 flex-none max-w-full group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1] [&&]:group-[&]/page-header-portada:basis-full [&&]:group-[&]/page-header-portada:sm:[padding-right:46%] print:hidden!">${i}</div>`:null}
      ${l??null}
    </header>
    <div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">${p}</div>
  </section>`}function jh(e){e.preventDefault(),rt(document,no)}function ic({groups:e,crumbs:o=[],counts:r={},creates:a=[],current:n,userName:i,userId:s,roleName:l,notice:p,search:c,theme:d,onTheme:u,onSignOut:g,onAccount:f,unread:m=0,children:v}){let $=n.split("?")[0]??n,w=F=>F==="/"?$==="/":$===F||$.startsWith(`${F}/`),h=qe(null),k=qe(null),C=()=>{h.current?.open&&h.current.close()};W(C,[n]);let y=ho(Do,F=>F.folded),L=ho(Do,F=>F.pinned),O=(F,S)=>t`<${oc}
      idPrefix=${F}
      groups=${e}
      counts=${r}
      isCurrent=${w}
      userName=${i}
      userId=${s}
      roleName=${l}
      onSignOut=${g}
      onAccount=${f}
      onClose=${S}
      folded=${y&&!S}
      onFold=${xd}
      pinned=${L}
    />`,M=[...e.flatMap(F=>F.items.map(S=>({group:"Ir a",label:S.label,path:S.path}))),...a.map(F=>({group:"Crear",...F}))];return t`<div class="grid min-h-dvh [grid-template:'side_topbar'_3.25rem_'side_notice'_auto_'side_main'_1fr_/_14.25rem_minmax(0,_1fr)] print:block [&[data-menu=plegado]]:[grid-template-columns:4.5rem_minmax(0,_1fr)] max-[59.99rem]:[grid-template:'topbar'_3.25rem_'notice'_auto_'main'_1fr_/_minmax(0,_1fr)] max-[59.99rem]:[&[data-menu=plegado]]:[grid-template:'topbar'_3.25rem_'notice'_auto_'main'_1fr_/_minmax(0,_1fr)]" data-menu=${y?"plegado":void 0}>
    <a href=${Ge} class="fixed top-3 left-3 z-50 px-3 py-2 rounded-lg bg-superficie font-semibold text-accion shadow-alta -translate-y-24 focus:translate-y-0 print:hidden" onClick=${jh}>Saltar al contenido</a>
    <aside class="sticky top-2.5 m-2.5 mr-0 overflow-y-auto rounded-xl [background:linear-gradient(175deg,_var(--menu-2),_var(--menu-1)_70%)] shadow-alta [height:calc(100dvh_-_1.25rem)] [grid-area:side] max-[59.99rem]:hidden print:hidden!">${O("nav",void 0)}</aside>
    <dialog
      class="h-dvh max-w-none m-0 p-0 overflow-y-auto border-0 [border-top-right-radius:var(--radius-xl)] [border-bottom-right-radius:var(--radius-xl)] [background:linear-gradient(170deg,_var(--menu-2),_var(--menu-1)_62%)] [max-height:none] [width:min(16rem,_86vw)] backdrop:bg-velo open:animate-[cajon_0.22s_var(--ease-suave)_both]"
      id="kb-menu"
      aria-label="Menú"
      ref=${h}
      onClick=${F=>{F.target===F.currentTarget&&C()}}
      onClose=${()=>k.current?.focus()}
    >
      ${O("menu",C)}
    </dialog>
    <header class="sticky top-0 z-20 flex items-center gap-2 px-5 bg-fondo/75 backdrop-blur-md [grid-area:topbar] max-[40rem]:gap-1.5 max-[59.99rem]:px-4 max-[40rem]:px-3 print:hidden!">
      <button
        type="button"
        class="hidden items-center gap-2 min-h-8.5 px-2.5 border rounded-lg border-linea bg-transparent font-semibold shrink-0 max-[59.99rem]:inline-flex max-[40rem]:justify-center max-[40rem]:w-9 max-[40rem]:px-0 hover:bg-hundido"
        aria-label="Menú"
        aria-haspopup="dialog"
        aria-controls="kb-menu"
        ref=${k}
        onClick=${()=>h.current?.showModal()}
      >
        <${Le} name="menu" size=${20} />
        <span class="max-[40rem]:hidden">Menú</span>
      </button>
      ${o.length?t`<nav class="flex-1 min-w-0 max-[59.99rem]:[&_li:not(:last-child)]:hidden max-[59.99rem]:[&_li::before]:hidden max-[79.99rem]:[&_li:not(:nth-last-child(-n+2))]:hidden max-[79.99rem]:[&_li:nth-last-child(2)::before]:hidden [&_ol]:flex [&_ol]:items-center [&_ol]:gap-1.5 [&_li]:inline-flex [&_li]:items-center [&_li]:gap-1.5 [&_li]:last:[flex-shrink:1] [&_li+li::before]:[content:var(--texto-barra)] [&_li]:last:min-w-0 [&_ol]:p-0 [&_ol]:list-none [&_ol]:overflow-hidden [&_[aria-current=page]]:overflow-hidden [&_ol]:text-nota [&_ol]:whitespace-nowrap [&_li]:text-tenue [&_li+li::before]:text-linea [&_a]:text-suave [&_a]:no-underline [&_a]:hover:text-accion [&_a]:hover:underline [&_[aria-current=page]]:font-semibold [&_[aria-current=page]]:text-ellipsis [&_[aria-current=page]]:whitespace-nowrap [&_[aria-current=page]]:text-tinta [&_li]:shrink-0" aria-label="Migas">
              <ol>
                ${o.map((F,S)=>t`<li key=${`${S}-${F.label}`}>
                    ${S===o.length-1?t`<span aria-current="page">${F.label}</span>`:F.to?t`<a href=${Ge} onClick=${Ze(F.to)}>${F.label}</a>`:t`<span>${F.label}</span>`}
                  </li>`)}
              </ol>
            </nav>`:t`<span class="flex-1 min-w-0 max-[59.99rem]:[&_li:not(:last-child)]:hidden max-[59.99rem]:[&_li::before]:hidden max-[79.99rem]:[&_li:not(:nth-last-child(-n+2))]:hidden max-[79.99rem]:[&_li:nth-last-child(2)::before]:hidden [&_ol]:flex [&_ol]:items-center [&_ol]:gap-1.5 [&_li]:inline-flex [&_li]:items-center [&_li]:gap-1.5 [&_li]:last:[flex-shrink:1] [&_li+li::before]:[content:var(--texto-barra)] [&_li]:last:min-w-0 [&_ol]:p-0 [&_ol]:list-none [&_ol]:overflow-hidden [&_[aria-current=page]]:overflow-hidden [&_ol]:text-nota [&_ol]:whitespace-nowrap [&_li]:text-tenue [&_li+li::before]:text-linea [&_a]:text-suave [&_a]:no-underline [&_a]:hover:text-accion [&_a]:hover:underline [&_[aria-current=page]]:font-semibold [&_[aria-current=page]]:text-ellipsis [&_[aria-current=page]]:whitespace-nowrap [&_[aria-current=page]]:text-tinta [&_li]:shrink-0"></span>`}
      <div class="flex [flex-shrink:1] w-full max-w-68 min-w-9 ml-auto max-[40rem]:justify-center max-[40rem]:w-9 max-[40rem]:px-0" role="search" aria-label="Buscar en la base">
        <${Qd} find=${c.find} onGo=${c.onGo} allPath=${c.allPath} shortcuts=${M} />
      </div>
      <${at} id="menu-crear" label="Crear" icon="crear" items=${a.map(F=>({key:F.path,label:F.label,to:F.path}))} />
      <a
        href=${Ge}
        onClick=${Ze("/avisos")}
        class="relative inline-flex items-center justify-center h-7.5 w-7.5 border border-transparent rounded-md bg-transparent text-tenue transition-colors hover:text-tinta shrink-0"
        aria-label=${m?`Avisos: ${m} sin leer`:"Avisos"}
        aria-current=${n==="/avisos"?"page":void 0}
      >
        <${Le} name="campana" size=${18} />
        ${m?t`<span key=${m} class="absolute -top-0.5 right-0 min-w-4 px-1 rounded-full bg-marca leading-4 text-[0.6875rem] font-semibold tabular-nums text-center text-marca-tinta animate-salta" aria-hidden="true">${m>99?"99+":m}</span>`:null}
      </a>
      <${kd} value=${d} onChange=${u} />
    </header>
    ${p?t`<div class="group/banner-warn py-2.5 px-5 border-t-0 border-x-0 rounded-none bg-aviso-tenue [grid-area:notice] max-[59.99rem]:px-4" role="status">
            <p>${p.text}${p.action?t` <${H} to=${p.action.to}>${p.action.label}<//>`:null}</p>
          </div>`:null}
    <main class="min-w-0 px-5 pt-1.5 pb-10 [grid-area:main] max-[59.99rem]:px-4 max-[40rem]:px-3" data-seccion=${$.split("/")[1]||"inicio"}>
      ${v}
    </main>
  </div>`}function R(e){let[o,r]=b({data:void 0,error:null,loading:e!==null}),[a,n]=b(0);W(()=>{if(e===null){r(l=>l.loading?{...l,loading:!1}:l);return}let s=!0;return r(l=>({...l,error:null,loading:!0})),q.get(e).then(l=>{s&&r({data:l,error:null,loading:!1})},l=>{s&&r({data:void 0,error:De(l),loading:!1})}),()=>{s=!1}},[e,a]);let i=aa(()=>n(s=>s+1),[]);return{...o,reload:i}}var qr=new Map,sc="kb-borrador:";function pt(e){let o=Te.get().session?.user.user;return o?`${sc}${o}|${e}`:void 0}function lc(e){let o=pt(e);if(o)try{let r=sessionStorage.getItem(o);return r===null?void 0:{value:JSON.parse(r)}}catch{return}}function zh(e,o){let r=pt(e);if(r)try{sessionStorage.setItem(r,JSON.stringify(o))}catch{}}function qi(e){let o=pt(e);if(o)try{sessionStorage.removeItem(o)}catch{}}function dc(e){try{return Object.keys(sessionStorage).filter(o=>o.startsWith(e))}catch{return[]}}function Fh(e,o){if(qr.has(e))return qr.get(e);let r=lc(e);return r?r.value:o}function Uh(e,o,r){qr.set(e,o),r!==void 0&&JSON.stringify(o)===JSON.stringify(r)?qi(e):zh(e,o)}function Vh(e){Te.get().session&&(qr.delete(e),qi(e))}function ut(){qr.clear();for(let e of dc(sc))try{sessionStorage.removeItem(e)}catch{}}function cc(e,o){let r=pt(e);if(!r)return[];let a=r.slice(0,r.length-e.length);return dc(r).map(n=>n.slice(a.length)).filter(n=>!n.startsWith(o)).flatMap(n=>{let i=lc(n);return i?[{key:n,value:i.value}]:[]})}function pc(e){for(let o of e)qr.delete(o),qi(o)}function Pe(e,o){let[r,a]=b(()=>e?Fh(e,o):o);return W(()=>{e&&Uh(e,r,o)},[e,r]),W(()=>()=>{e&&Vh(e)},[e]),[r,a]}function ca(e){try{e(sessionStorage)}catch{}}async function mt(e){let o=await xo("GET","/me",{token:e});return ca(r=>r.setItem(Qo,e)),Te.set({session:{token:e,user:o}}),o}async function uc(){try{return(await xo("GET","/session",{anonymous:!0}))?.modo==="contrasena"?"contrasena":"token"}catch{return"token"}}async function mc(e,o,r){let n=await xo("POST","/session",{anonymous:!0,json:r?{usuario:e,contrasena:o,codigo:r}:{usuario:e,contrasena:o}});return ca(i=>i.setItem(Qo,n.token)),Te.set({session:Di(n)}),n.usuario}function Di(e){return{token:e.token,user:e.usuario,mustChange:e.debe_cambiar,mustEnroll:e.configurar_segundo_factor}}async function fc(e,o){let r=await xo("PUT","/me/contrasena",{json:{actual:e,nueva:o}});pa(Di(r))}async function gc(e){let o=await xo("POST","/me/segundo-factor/confirmar",{json:{codigo:e}});return pa(Di(o)),o.codigos_respaldo}function pa(e){let o=Te.get().session;if(!o)return;let r={...o,...e};e.token&&ca(a=>a.setItem(Qo,r.token)),Te.set({session:r})}function ft(){let e=Te.get().session;Co(e)&&xo("DELETE","/session",{token:e?.token}).catch(()=>{}),ca(o=>o.removeItem(Qo)),Te.set({session:null,signIn:null}),ut(),yo(null),Oe("/login")}function Ii(){let e="";return ca(o=>{e=o.getItem(Qo)??""}),e}function be(){return ho(Te,e=>e.session)}function $c(){return ho(Te,e=>e.signIn)}var Hh=6e3,Gh=1;function j(e){let o=Gh++;Te.set(r=>({toasts:[...r.toasts,{...e,id:o}]})),e.kind!=="error"&&setTimeout(()=>Bi(o),Hh)}function Bi(e){Te.set(o=>({toasts:o.toasts.filter(r=>r.id!==e)}))}function bc(){return ho(Te,e=>e.toasts)}function vc(){return t`<svg class="w-full max-w-md mx-auto max-md:h-36" viewBox="0 0 600 500" aria-hidden="true">
    <g class="animate-[sube_0.6s_var(--ease-suave)_both] [&:nth-of-type(2)]:[animation-delay:0.08s] [&:nth-of-type(3)]:[animation-delay:0.16s] [&:nth-of-type(4)]:[animation-delay:0.24s] [&:nth-of-type(5)]:[animation-delay:0.24s]"><path d="M30 130a10 10 0 0 1 10-10H38q8 0 11-8l3-8q3-8 12-8h104q9 0 12 8l3 8q3 8 11 8H560a10 10 0 0 1 10 10V520H30z" fill="color-mix(in oklab, var(--brillo) 66%, var(--menu-1))" /><text x="116" y="118" text-anchor="middle" font-size="16" font-weight="600" fill="#fff">Proyectos</text></g>
    <g class="animate-[sube_0.6s_var(--ease-suave)_both] [&:nth-of-type(2)]:[animation-delay:0.08s] [&:nth-of-type(3)]:[animation-delay:0.16s] [&:nth-of-type(4)]:[animation-delay:0.24s] [&:nth-of-type(5)]:[animation-delay:0.24s]"><path d="M30 176a10 10 0 0 1 10-10H172q8 0 11-8l3-8q3-8 12-8h104q9 0 12 8l3 8q3 8 11 8H560a10 10 0 0 1 10 10V520H30z" fill="color-mix(in oklab, var(--brillo) 92%, black)" /><text x="250" y="164" text-anchor="middle" font-size="16" font-weight="600" fill="#fff">Decisiones</text></g>
    <g class="animate-[sube_0.6s_var(--ease-suave)_both] [&:nth-of-type(2)]:[animation-delay:0.08s] [&:nth-of-type(3)]:[animation-delay:0.16s] [&:nth-of-type(4)]:[animation-delay:0.24s] [&:nth-of-type(5)]:[animation-delay:0.24s]"><path d="M30 222a10 10 0 0 1 10-10H82q8 0 11-8l3-8q3-8 12-8h104q9 0 12 8l3 8q3 8 11 8H560a10 10 0 0 1 10 10V520H30z" fill="color-mix(in oklab, var(--brillo) 46%, white)" /><text x="160" y="210" text-anchor="middle" font-size="16" font-weight="600" fill="var(--menu-1)">Correcciones</text></g>
    <g class="animate-[sube_0.7s_0.6s_var(--ease-suave)_both]">
      <rect x="332" y="88" width="224" height="330" rx="8" fill="#fff" />
      <text font-size="18" font-weight="700" fill="#22313a"><tspan x="352" y="132">Cómo se calcula</tspan><tspan x="352" y="155">la mora</tspan></text>
      <path d="M352 182h104M352 201h112M352 220h88" stroke="#d3dcdf" stroke-width="7" stroke-linecap="round" />
      <g class="[transform-box:fill-box] [transform-origin:center] animate-[sello_0.4s_1.3s_var(--ease-suave)_both]"><circle cx="512" cy="194" r="32" fill="var(--marca)" /><path d="M498 195l9 9 18-19" fill="none" stroke="var(--marfil)" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" /></g>
    </g>
    <g class="animate-[sube_0.6s_var(--ease-suave)_both] [&:nth-of-type(2)]:[animation-delay:0.08s] [&:nth-of-type(3)]:[animation-delay:0.16s] [&:nth-of-type(4)]:[animation-delay:0.24s] [&:nth-of-type(5)]:[animation-delay:0.24s]"><path d="M30 268a10 10 0 0 1 10-10H366q8 0 11-8l3-8q3-8 12-8h104q9 0 12 8l3 8q3 8 11 8H560a10 10 0 0 1 10 10V520H30z" fill="var(--marca)" /><text x="444" y="256" text-anchor="middle" font-size="16" font-weight="600" fill="var(--marca-tinta)">Conocimiento</text></g>
    <g class="animate-[sube_0.6s_var(--ease-suave)_both] [&:nth-of-type(2)]:[animation-delay:0.08s] [&:nth-of-type(3)]:[animation-delay:0.16s] [&:nth-of-type(4)]:[animation-delay:0.24s] [&:nth-of-type(5)]:[animation-delay:0.24s]"><path d="M30 314a10 10 0 0 1 10-10H200q8 0 11-8l3-8q3-8 12-8h104q9 0 12 8l3 8q3 8 11 8H560a10 10 0 0 1 10 10V520H30z" fill="var(--marfil)" /><text x="278" y="302" text-anchor="middle" font-size="16" font-weight="600" fill="var(--menu-1)">Documentos</text></g>
    <path d="M0 374a12 12 0 0 1 12-12h576a12 12 0 0 1 12 12v126H0z" fill="color-mix(in oklab, var(--menu-1) 88%, black)" /><path d="M12 362.5h576" stroke="var(--marca)" stroke-opacity=".7" />
    <rect x="180.5" y="394.5" width="239" height="43" rx="3" fill="var(--marfil)" stroke="var(--marca)" stroke-width="3" /><text x="300" y="423" text-anchor="middle" font-size="18" class="font-titulo" fill="var(--menu-1)">Base de conocimiento</text>
    <path d="M250 468h100" stroke="var(--marca)" stroke-width="7" stroke-linecap="round" />
  </svg>`}function hc(){ct("Ingresar");let e=$c(),[o,r]=b(null),[a,n]=b(e?.user??""),[i,s]=b(""),[l,p]=b(""),[c,d]=b(""),[u,g]=b(!1),[f,m]=b(!1),[v,$]=b(null);W(()=>{uc().then(r)},[]);let w=o==="contrasena",h=w?a.trim()!==""&&i!==""&&(!u||c.trim()!==""):l.trim()!=="",k=async y=>{if(y.preventDefault(),!(f||!h)){m(!0),$(null);try{let L=w?await mc(a.trim(),i,u?c.trim():void 0):await mt(l.trim());j({kind:"ok",title:`Sesión iniciada como ${L.name}`})}catch(L){if(m(!1),L instanceof fe&&L.code==="TOTP_REQUIRED"){g(!0);return}$(De(L)),d(""),u||s("")}}},C=w?t`<${x} id="usuario" label="Usuario">
          <${I} id="usuario" value=${a} onInput=${n} autocomplete="username" required autofocus=${a===""} />
        <//>
        <${x} id="contrasena" label="Contraseña">
          <${I} id="contrasena" type="password" value=${i} onInput=${s} autocomplete="current-password" required autofocus=${a!==""} />
        <//>
        ${u?t`<${x}
                id="codigo"
                label="Código de verificación"
                hint="Los 6 números de su aplicación de autenticación, o uno de sus códigos de respaldo."
              >
                <${I} id="codigo" value=${c} onInput=${d} autocomplete="one-time-code" maxLength=${12} describedBy="codigo-hint" required autofocus />
              <//>`:null}`:t`<${x} id="token" label="Token de administrador o de revisor" hint="Pegue el token que recibió al crear su usuario. Se guarda solo en esta pestaña.">
        <${I} id="token" type="password" value=${l} onInput=${p} autocomplete="off" describedBy="token-hint" required autofocus />
      <//>`;return t`<main class="grid min-h-dvh [background:radial-gradient(36rem_28rem_at_46%_6%,_var(--brillo),_transparent_72%),_linear-gradient(165deg,_var(--menu-2),_var(--menu-1)_75%)] supports-[color:color-mix(in_lab,_red,_red)]:[background:radial-gradient(36rem_28rem_at_46%_6%,_color-mix(in_oklab,_var(--brillo)_30%,_transparent),_transparent_72%),_linear-gradient(165deg,_var(--menu-2),_var(--menu-1)_75%)] max-md:[grid-template-rows:auto_1fr] md:[grid-template-columns:minmax(0,_1.05fr)_minmax(0,_1fr)]">
    <div class="flex flex-col justify-between gap-6 px-8 pt-10 overflow-hidden text-white max-md:px-5 max-md:pt-6">
      <div class="grid gap-1">
        <p class="flex items-center gap-2.5 text-destacado font-titulo"><${dt} />Base de conocimiento</p>
        <p class="mt-5 leading-10 font-titulo text-[2rem] [max-width:18ch] [text-wrap:balance] max-md:hidden">Lo que el equipo sabe, revisado y a mano</p>
        <p class="text-white [max-width:38ch] max-md:hidden">Proyectos, decisiones y correcciones en un solo lugar, con el sello de quien las comprobó.</p>
      </div>
      <${vc} />
    </div>
    <div class="grid place-items-center p-6 bg-superficie [background-image:radial-gradient(26rem_20rem_at_100%_0,_var(--velo-1),_transparent_70%),_radial-gradient(24rem_20rem_at_0_100%,_var(--velo-2),_transparent_70%)] max-md:[place-items:start] max-md:justify-items-center md:my-2.5 md:mr-2.5 max-md:[border-top-left-radius:var(--radius-2xl)] max-md:[border-top-right-radius:var(--radius-2xl)] md:rounded-2xl">
    <form class="group/login-card grid gap-3.5 w-full max-w-78 p-0 rounded-xl border-linea/70 border-0 bg-transparent shadow-none group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" onSubmit=${k}>
      <div>
        <${D}>${u?"Confirme que es usted":"Panel de administración"}<//>
        <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${u?"Su cuenta pide un segundo paso.":"Ingrese con su usuario de la base."}</p>
      </div>
      ${e?.reason==="expired"&&!v?t`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status">
              <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">La sesión terminó</p>
              <p class="mt-0.5 text-nota">
                ${w?"La sesión venció o se cerró.":"El token venció, fue renovado o fue revocado."} Ingrese de nuevo para volver a donde
                estaba, con lo que había escrito.
              </p>
            </div>`:null}
      ${v?t`<${T} ...${v} />`:null}
      ${o===null?t`<${U} label="Preparando el ingreso" />`:C}
      <${_} type="submit" busy=${f} disabled=${o===null||!h}>Ingresar<//>
    </form>
    </div>
  </main>`}function Ie({title:e,children:o}){return t`<div class="px-5 py-6 border-dashed border rounded-xl border-control/40 bg-superficie text-center text-suave [&>svg]:mx-auto [&>svg]:mb-2 group-[&]/listing:border-0 group-[&]/listing:border-t group-[&]/listing:rounded-none group-[&]/listing:border-linea group-[&]/listing:shadow-none group-[[aria-busy=true]]/results:[cursor:progress] group-[[aria-busy=true]]/results:opacity-60"><${nc} />
    <p class="font-semibold text-tinta">${e}</p>
    ${o?t`<div class="mt-1.5">${o}</div>`:null}
  </div>`}function Oi(e){return e.map(o=>({entrada:o.entrada,por_que:o.por_que??""}))}function Ni(e,o,r){let a=o+r;if(a<0||a>=e.length)return e;let n=[...e],[i]=n.splice(o,1);return i&&n.splice(a,0,i),n}function _c(e){if(e.length>15)return"La ruta lleva hasta 15 elementos.";if(e.some(o=>!o.entrada.trim()))return"Cada elemento lleva el ID de una entrada o un documento del proyecto.";if(e.some(o=>o.por_que.trim().length>160))return"El porqué de cada elemento va en 160 caracteres o menos."}function yc(e){return{elementos:e.map(o=>({entrada:o.entrada.trim(),...o.por_que.trim()?{por_que:o.por_que.trim()}:{}}))}}function X(e){let[o,r]=b(!1);return{busy:o,run:async(...n)=>{r(!0);try{return await e(...n)}catch(i){let{title:s,detail:l,requestId:p}=De(i);j({kind:"error",title:s,detail:l,reference:p});return}finally{r(!1)}}}}var Kh={neutral:"inline-flex items-center gap-1.5 min-h-5 px-2 rounded-full bg-hundido text-nota font-medium whitespace-nowrap text-suave",info:"inline-flex items-center gap-1.5 min-h-5 px-2 rounded-full bg-accion-tenue text-nota font-medium whitespace-nowrap text-accion-2",ok:"inline-flex items-center gap-1.5 min-h-5 px-2 rounded-full bg-ok-tenue text-nota font-medium whitespace-nowrap text-ok",warn:"inline-flex items-center gap-1.5 min-h-5 px-2 rounded-full bg-aviso-tenue text-nota font-medium whitespace-nowrap text-aviso",danger:"inline-flex items-center gap-1.5 min-h-5 px-2 rounded-full bg-error-tenue text-nota font-medium whitespace-nowrap text-error",brand:"inline-flex items-center gap-1.5 min-h-5 px-2 rounded-full bg-accion text-nota font-medium whitespace-nowrap text-accion-texto"};function K({tone:e="neutral",dot:o=!1,children:r}){return t`<span class=${Kh[e]}>${o?t`<span class="w-1.5 h-1.5 rounded-full bg-current shrink-0" aria-hidden="true"></span>`:null}${r}</span>`}function Mi({route:e,linkOf:o}){return t`<ol class="grid gap-1.5 pl-5 m-0">
    ${e.map(r=>t`<li key=${r.entrada}>
        <${H} to=${o(r.entrada)}>${r.titulo??r.entrada}<//>
        ${r.vigente?null:t` <${K} tone="warn" dot=${!0}>${r.aviso??"ya no vigente"}<//>`}
        ${r.por_que?t`<span class="block text-nota text-suave">${r.por_que}</span>`:null}
      </li>`)}
  </ol>`}function wc({code:e,route:o,canEdit:r,onSaved:a}){let[n,i]=b(!1),[s,l]=b([]),[p,c]=b(void 0),d=X(async()=>{let f=await q.get(`/projects/${e}/ruta/sugerencia`);l(Oi(f.sugerencia))}),u=X(async()=>{let f=_c(s);if(f){c(f);return}await q.put(`/projects/${e}/ruta`,yc(s)),j({kind:"ok",title:"Ruta guardada",detail:`${s.length} elemento(s)`}),i(!1),a()}),g=(f,m)=>l(s.map((v,$)=>$===f?{...v,...m}:v));return n?t`<section class="group/stack grid gap-3" aria-label="Editar la ruta">
      <p class="text-nota text-suave">Hasta ${15} entradas o documentos del proyecto, en el orden en que se leen, cada uno con una línea de por qué.</p>
      ${s.map((f,m)=>t`<div key=${m} class="grid gap-2 [grid-template-columns:minmax(0,14rem)_minmax(0,1fr)_auto] items-end">
          <${I} id=${`ruta-${m}`} value=${f.entrada} onInput=${v=>g(m,{entrada:v})} placeholder="ARQ-ERP-…" maxLength=${90} />
          <${I} id=${`ruta-por-que-${m}`} value=${f.por_que} onInput=${v=>g(m,{por_que:v})} placeholder="Por qué se lee" maxLength=${160} />
          <div class="flex gap-1">
            <${_} variant="secondary" onClick=${()=>l(Ni(s,m,-1))}>Subir<//>
            <${_} variant="secondary" onClick=${()=>l(Ni(s,m,1))}>Bajar<//>
            <${_} variant="secondary" onClick=${()=>l(s.filter((v,$)=>$!==m))}>Quitar<//>
          </div>
        </div>`)}
      ${p?t`<p class="text-nota text-error" role="alert">${p}</p>`:null}
      <div class="flex flex-wrap gap-2">
        <${_} variant="secondary" disabled=${s.length>=15} onClick=${()=>l([...s,{entrada:"",por_que:""}])}>Agregar<//>
        <${_} variant="secondary" busy=${d.busy} onClick=${()=>d.run()}>Sugerir una ruta<//>
        <${_} busy=${u.busy} onClick=${()=>u.run()}>Guardar<//>
        <${_} variant="secondary" onClick=${()=>i(!1)}>Cancelar<//>
      </div>
    </section>`:t`<section class="group/stack grid gap-3" aria-label="Para empezar">
    ${o.length?t`<${Mi} route=${o} linkOf=${f=>`/entradas/${f}`} />`:t`<p class="text-suave">Este proyecto no tiene ruta de inducción todavía.</p>`}
    ${r?t`<div><${_}
            variant="secondary"
            onClick=${()=>{l(Oi(o)),c(void 0),i(!0)}}
            >Cambiar la ruta<//
          ></div>`:null}
  </section>`}var Qh={idle:"",copied:"Copiado al portapapeles.",manual:"El navegador no permitió copiar: el texto quedó seleccionado; cópielo con Ctrl+C."};function po({id:e,label:o,value:r,autofocus:a=!1}){let n=qe(null),[i,s]=b("idle");W(()=>{a&&n.current?.focus()},[]);let l=async()=>{try{await navigator.clipboard.writeText(r),s("copied")}catch{n.current?.select(),s("manual")}};return t`<div class="grid content-start gap-1 min-w-0" data-campo>
    <label class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]" for=${e}>${o}</label>
    <div class="flex gap-2">
      <input
        id=${e}
        ref=${n}
        class="min-h-8.5 w-full px-2.5 py-1 border rounded-lg border-control bg-superficie text-tinta text-nota font-mono transition-colors group-[&]/listing-tools:w-auto group-[&]/listing-tools:max-w-56 hover:border-tenue aria-invalid:border-error disabled:bg-hundido placeholder:text-tenue disabled:cursor-not-allowed disabled:opacity-70"
        value=${r}
        readOnly
        spellcheck=${!1}
        aria-describedby=${`${e}-status`}
        onFocus=${p=>p.currentTarget.select()}
      />
      <${_} variant="secondary" onClick=${l}>${i==="copied"?"Copiado":"Copiar"}<//>
    </div>
    <p id=${`${e}-status`} class="wrap-anywhere text-nota text-tenue" aria-live="polite">${Qh[i]}</p>
  </div>`}function kc({codes:e,onDone:o}){return t`<div class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
    <${D} level=${2}>Códigos de respaldo<//>
    <div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="alert">
      <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Estos códigos se muestran una sola vez</p>
      <p class="mt-0.5 text-nota">
        Guárdelos en un lugar seguro, fuera del teléfono (un gestor de contraseñas o papel). Cada uno sirve una vez en lugar del código de la
        aplicación; sin el teléfono y sin estos códigos, solo un administrador puede quitarle el segundo factor.
      </p>
    </div>
    <ul class="grid gap-x-6 gap-y-1 p-0 list-none [grid-template-columns:repeat(2,_max-content)]">
      ${e.map(r=>t`<li key=${r}><code>${r}</code></li>`)}
    </ul>
    <${po} id="codigos-respaldo" label="Los diez códigos, para copiarlos" value=${e.join(" ")} />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} onClick=${o}>Ya los guardé<//>
    </div>
  </div>`}var Ec=/^\d{1,3}(\.\d{1,3}){3}$/;function Sc(e,o){if(!e||!Ec.test(o))return;let r;try{r=new URL(e).hostname}catch{return}return Ec.test(r)?void 0:`${o} ${r}`}function Cc(e){return["Extraiga el archivo en C:\\ con «Extraer todo»: queda la carpeta C:\\kb-kit.","Haga doble clic en C:\\kb-kit\\instalar.cmd y siga lo que pide.",e==="oauth"?"Cierre y vuelva a abrir Claude Code; escriba /mcp, elija kb y entre con su usuario y su contraseña.":"Cierre y vuelva a abrir Claude Code: el instalador le pide su token de la base, que le entrega el administrador."]}function Ac(e,o){let r=new Map((o?.usuarios??[]).map(a=>[a.usuario,a]));return e.map(a=>{let n=r.get(a.user);return n?{...a,kitUsage:n}:{...a}})}function Rc(e,o){return e.filter(r=>(!o.idle||!!r.kitUsage?.sin_actividad)&&(!o.outdated||!!r.kitUsage?.desactualizado))}function Tc(e,o){return!e||e.servicio?"—":e.kit?e.desactualizado?`${e.kit} (hay ${o})`:e.kit:"sin kit"}function Lc({info:e,hostsLine:o,busy:r=!1,failure:a=null,onDownload:n}){let i=!!e?.servidor;return t`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="kit-titulo">
    <h2 id="kit-titulo" class="mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0">Instalar en mi PC</h2>
    <p>
      El kit conecta Claude Code con la base: las skills /kb:contexto, /kb:cerrar y /kb:doc, y la conexión con el servidor.
      ${e?t` Versión ${e.version}.`:null}
    </p>
    ${a?t`<${T} ...${a} />`:null}
    ${e&&!i?t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Todavía no se puede descargar: falta la dirección del servidor en su configuración. Avísele al administrador.</p>`:null}
    ${e&&i?t`<ol class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            ${Cc(e.modo).map(s=>t`<li>${s}</li>`)}
          </ol>`:null}
    ${o?t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
            Su PC todavía no encuentra el servidor por su nombre. Antes de instalar, agregue esta línea al archivo
            C:\\Windows\\System32\\drivers\\etc\\hosts (como administrador): <code>${o}</code>
          </p>`:null}
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} busy=${r} disabled=${!i} onClick=${n}>${e?`Descargar ${e.archivo}`:"Descargar el kit"}<//>
    </div>
  </section>`}function Pc({sessions:e,tokenExpires:o,busy:r,failure:a,onCloseOthers:n}){let i=e.filter(s=>!s.actual).length;return t`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="sesiones-titulo">
    <${D} level=${2} id="sesiones-titulo">Sesiones abiertas<//>
    ${a?t`<${T} ...${a.error} />`:null}
    <ul class="grid gap-1 p-0 list-none">
      ${e.map(s=>t`<li key=${`${s.abierta}-${s.direccion}`}>
          ${s.actual?t`<${K} tone="info">Esta sesión<//> `:null}desde${" "}
          <code class="wrap-anywhere">${s.direccion||"dirección desconocida"}</code> · abierta el ${ee(s.abierta)} · vence el${" "}
          ${ee(s.vence)}
        </li>`)}
    </ul>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Cerrar las demás no cierra Claude Code: su ingreso no es una sesión del panel. Cambiar la contraseña cierra todo.
      ${o?` Su token personal vence el ${Ee(o)}.`:""}
    </p>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} variant="secondary" busy=${r} disabled=${i===0} onClick=${n}>
        ${i===0?"No hay otras sesiones":`Cerrar las demás (${i})`}
      <//>
    </div>
  </section>`}var Wh={pendiente:{tone:"warn",label:"Pendiente"},aprobada:{tone:"ok",label:"Aprobada"},rechazada:{tone:"danger",label:"Rechazada"}};function gt({returned:e,proposals:o,total:r}){return t`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="devueltas-titulo">
      <${D} level=${2} id="devueltas-titulo">Devueltas a usted<//>
      ${e.length?t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Un revisor las devolvió: corríjalas desde Claude Code y vuelven a la cola de verificación.</p>
              <ul class="grid gap-1 p-0 list-none">
                ${e.map(a=>t`<li key=${a.id}>
                    <code class="wrap-anywhere">${a.id}</code> · ${a.titulo}
                    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Devuelta por ${a.devuelta_por||"un revisor"}${a.fecha?` el ${Ee(a.fecha)}`:""}: ${a.motivo}</p>
                  </li>`)}
              </ul>`:t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Nada devuelto.</p>`}
    </section>
    <section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="propuestas-titulo">
      <${D} level=${2} id="propuestas-titulo">Mis propuestas<//>
      ${o.length?t`<ul class="grid gap-1 p-0 list-none">
                ${o.map(a=>{let n=Wh[a.estado_propuesta]??{tone:"neutral",label:a.estado_propuesta};return t`<li key=${a.id}>
                    <${K} tone=${n.tone} dot=${!0}>${n.label}<//> <code class="wrap-anywhere">${a.id}</code> · ${a.titulo}
                    ${a.resolucion?t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${a.fecha_revision?`${Ee(a.fecha_revision)}: `:""}${a.resolucion}</p>`:null}
                  </li>`})}
              </ul>
              ${r>o.length?t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Se muestran las ${o.length} más recientes de ${r}.</p>`:null}`:t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Todavía no propuso cambios.</p>`}
    </section>`}var ua={codigos:{label:"Nuevos códigos de respaldo",submit:"Generar códigos nuevos",note:"Los anteriores dejan de servir y los nuevos se muestran una sola vez."},quitar:{label:"Quitar el segundo factor",submit:"Quitar el segundo factor",note:"Para cambiar de teléfono: quítelo y configure uno nuevo en esta misma página."}};function qc({left:e,required:o,busy:r,failure:a,onSubmit:n}){let[i,s]=b(null),[l,p]=b(""),[c,d]=b(""),u=a?.fields??{},g=m=>{s(m),p(""),d("")},f=m=>{m.preventDefault(),i&&l&&c.trim()&&n(i,l,c.trim())};return t`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="segundo-factor-titulo">
    <${D} level=${2} id="segundo-factor-titulo">Verificación en dos pasos<//>
    <p>Activa: el ingreso pide el código de su aplicación. ${tt(e)} sin usar.</p>
    ${i?t`<form class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" onSubmit=${f}>
            <${D} level=${3}>${ua[i].label}<//>
            <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
              ${ua[i].note}${i==="quitar"&&o?" Su rol lo exige: el próximo ingreso le pide uno nuevo.":""}
            </p>
            ${a?t`<${T} ...${a.error} />`:null}
            <${x} id="factor-contrasena" label="Su contraseña" error=${u.contrasena??""}>
              <${I}
                id="factor-contrasena"
                type="password"
                value=${l}
                onInput=${p}
                autocomplete="current-password"
                invalid=${!!u.contrasena}
                required
                autofocus
              />
            <//>
            <${x} id="factor-codigo" label="Código de la aplicación o uno de respaldo" error=${u.codigo??""}>
              <${I} id="factor-codigo" value=${c} onInput=${d} autocomplete="one-time-code" invalid=${!!u.codigo} required />
            <//>
            <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
              <${_} type="submit" variant=${i==="quitar"?"danger":"primary"} busy=${r} disabled=${!l||!c.trim()}>
                ${ua[i].submit}
              <//>
              <${_} variant="secondary" disabled=${r} onClick=${()=>g(null)}>Cancelar<//>
            </div>
          </form>`:t`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
            <${_} variant="secondary" onClick=${()=>g("codigos")}>${ua.codigos.label}<//>
            <${_} variant="danger" onClick=${()=>g("quitar")}>${ua.quitar.label}<//>
          </div>`}
  </section>`}function Dc({side:e,path:o,label:r}){return t`<svg class="block h-auto w-44 max-w-full rounded-lg" viewBox=${`0 0 ${e} ${e}`} role="img" aria-label=${r} shape-rendering="crispEdges">
    <rect width=${e} height=${e} fill="#ffffff" />
    <path d=${o} fill="#000000" />
  </svg>`}function Ic({required:e,setup:o,busy:r,failure:a,onStart:n,onConfirm:i}){let[s,l]=b(""),p=c=>{c.preventDefault(),s.trim()&&i(s.trim())};return o?t`<form class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" onSubmit=${p} aria-labelledby="segundo-factor-titulo">
    <${D} level=${2} id="segundo-factor-titulo">Verificación en dos pasos<//>
    <ol class="grid gap-1.5 pl-5 list-decimal">
      <li>Instale en su teléfono Google Authenticator o Microsoft Authenticator.</li>
      <li>En la aplicación, toque «+» y escanee este código QR.</li>
      <li>Escriba el código de 6 números que muestra la aplicación.</li>
    </ol>
    <${Dc} side=${o.qr.lado} path=${o.qr.trazo} label=${`Código QR para agregar ${o.emisor} (${o.cuenta}) a la aplicación`} />
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Si no puede escanearlo, elija «Ingresar una clave de configuración» (o «Introducir clave»): como nombre,${" "}
      <strong>${o.emisor} (${o.cuenta})</strong>; como clave, la de abajo; tipo «Basada en el tiempo».
    </p>
    <${po} id="clave-segundo-factor" label="Clave de configuración" value=${o.clave} autofocus />
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Desde el teléfono, este enlace abre la aplicación con la cuenta ya cargada: <a href=${o.enlace}>agregar a la aplicación</a>.</p>
    ${a?t`<${T} ...${a.error} />`:null}
    <${x} id="codigo-segundo-factor" label="Código de la aplicación" error=${a?.fields.codigo??""}>
      <${I}
        id="codigo-segundo-factor"
        value=${s}
        onInput=${l}
        autocomplete="one-time-code"
        maxLength=${7}
        invalid=${!!a?.fields.codigo}
        required
      />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${r} disabled=${s.trim()===""}>Confirmar<//>
      <${_} variant="secondary" disabled=${r} onClick=${n}>Generar otra clave<//>
    </div>
  </form>`:t`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="segundo-factor-titulo">
      <${D} level=${2} id="segundo-factor-titulo">Verificación en dos pasos<//>
      <p>
        ${e?"Su rol verifica y aprueba: para seguir usando el panel necesita un segundo factor, el código de una aplicación de autenticación en su teléfono.":"Además de la contraseña, el ingreso puede pedir el código de una aplicación de autenticación en su teléfono."}
      </p>
      ${a?t`<${T} ...${a.error} />`:null}
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${_} busy=${r} onClick=${n}>Configurar el segundo factor<//>
      </div>
    </section>`}var Yh=new Set(["docm","dotm","xlsm","xltm","xlam","pptm","potm","ppsm","sldm"]),Bc=/^\d{4}-\d{2}-\d{2}$/,Oc=new Intl.NumberFormat("es",{maximumFractionDigits:1}),Xo=2e3,$t=20,Nc=200,Xh=8e3;function Mc(e){return new URLSearchParams({text:e.trim()}).toString().length-5<=Xh}var jc="Tiene demasiados símbolos o tildes para enviarlo con el archivo: acórtelo, o complételo después en la ficha.";function zc(e){return`/documents/${encodeURIComponent(e)}/vista`}function Fc(e){let o=e.lastIndexOf(".");return o>0?e.slice(o+1).toLowerCase():""}function ji(e){let o=e.split(/[\\/]/).pop()??e,r=Fc(o);return(r?o.slice(0,-(r.length+1)):o).replace(/[_]+/g," ").replace(/\s+/g," ").trim()}function bo(e){return typeof e!="number"||!Number.isFinite(e)?"—":e<1024?`${e} B`:e<1024*1024?`${Oc.format(e/1024)} KB`:`${Oc.format(e/(1024*1024))} MB`}function Uc(e,{formatos:o,maxBytes:r}){let a=Fc(e.name);if(e.name.length>Nc)return`El nombre del archivo tiene más de ${Nc} caracteres: acórtelo antes de subirlo.`;if(Yh.has(a))return`.${a} es un formato con macros: no se acepta.`;if(!o.includes(a))return`No se aceptan archivos .${a||"(sin extensión)"}. Se aceptan: ${o.join(", ")}.`;if(e.size===0)return"El archivo está vacío.";if(e.size>r)return`Pesa ${bo(e.size)} y el máximo es ${bo(r)}.`}function Vc(e="",o=""){return{proyecto:e,modulo:o,titulo:"",resumen:"",version:"1",fecha:"",clase:"",responsable:"",revisar_el:""}}function Hc(e,o,r){let a={},n=o?Uc(o,r):"Elija el archivo.";n&&(a.archivo=n),e.proyecto||(a.proyecto="Elija el proyecto.");let i=e.titulo.trim()||(o?ji(o.name):"");return o&&(i.length<3||i.length>120)&&(a.titulo="Escriba un título de 3 a 120 caracteres."),e.resumen.trim().length>Xo?a.resumen=`Escriba hasta ${Xo} caracteres.`:Mc(e.resumen)||(a.resumen=jc),e.version.trim().length>$t&&(a.version=`Escriba hasta ${$t} caracteres.`),e.fecha&&!Bc.test(e.fecha)&&(a.fecha="Indique una fecha."),e.revisar_el&&!Bc.test(e.revisar_el)&&(a.revisar_el="Indique una fecha."),a}function zi(e){return typeof e=="string"&&/^\d+$/.test(e)?String(Number(e)+1):void 0}function Gc(e,o,r,a){let n={},i=o?Uc(o,r):"Elija el archivo de la nueva versión.";i&&(n.archivo=i);let s=e.version.trim();return!s&&zi(a)===void 0?n.version=`La versión actual es «${String(a)}»: indique la nueva.`:s&&s===String(a)?n.version=`La versión ${s} ya es la actual.`:s.length>$t&&(n.version=`Escriba hasta ${$t} caracteres.`),e.notas.trim().length>Xo?n.notas=`Escriba hasta ${Xo} caracteres.`:Mc(e.notas)||(n.notas=jc),n}function Fi(e){let o=new URLSearchParams;for(let[r,a]of Object.entries(e))a.trim()&&o.set(r,a.trim());return o.toString()}function Kc(e,o){return`/documents?${Fi({project:e.proyecto,fileName:o,modulo:e.modulo,titulo:e.titulo,resumen:e.resumen,version:e.version,fecha_documento:e.fecha,clase:e.clase??"",responsable:e.responsable??"",revisar_el:e.revisar_el??""})}`}function Qc(e,o,r){return`/documents/${e}/versions?${Fi({fileName:r,version:o.version,notas:o.notas})}`}function Wc(e,o){return o?`/documents/${e}/archivo?${Fi({commit:o})}`:`/documents/${e}/archivo`}function ma(e){let o=/filename\*=UTF-8''([^;]+)/i.exec(e)?.[1];if(!o)return"documento";try{return decodeURIComponent(o)}catch{return"documento"}}function mr(e,o){let r=URL.createObjectURL(e),a=document.createElement("a");a.href=r,a.download=o,document.body.append(a),a.click(),a.remove(),setTimeout(()=>URL.revokeObjectURL(r),0)}function Se(e,o=(r,a)=>a){let[r,a]=b(!1),[n,i]=b(null);return{busy:r,failure:n,clear:()=>i(null),submit:async(...l)=>{a(!0),i(null);try{return await e(...l)}catch(p){let c=p instanceof fe?p.suggestion:void 0;i(o(p,{error:De(p),fields:Yl(p),similar:Wa(p),...c?{suggestion:c}:{}}));return}finally{a(!1)}}}}function bt({user:e,until:o,onSaved:r}){let[a,n]=b(o??""),i=X(async s=>{await q.put(`/users/${encodeURIComponent(e)}/ausencia`,s?{hasta:s}:{}),j({kind:"ok",title:s?`Ausente hasta el ${ce(s)}`:"De vuelta",detail:s?"Lo nuevo de sus proyectos va al suplente.":"Lo nuevo vuelve a llegarle."}),r()});return t`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <${x} id="ausencia-hasta" label="Ausente hasta (incluido)" hint="Mientras tanto, lo nuevo de sus proyectos lo recibe el revisor suplente.">
      <${I} id="ausencia-hasta" type="date" value=${a} onInput=${n} describedBy="ausencia-hasta-hint" />
    <//>
    <span class="group/actions flex flex-wrap items-center gap-2">
      <${_} variant="secondary" size="sm" busy=${i.busy} disabled=${!a} onClick=${()=>i.run(a)}>Marcar la ausencia<//>
      ${o?t`<${_} variant="ghost" size="sm" disabled=${i.busy} onClick=${()=>i.run(void 0)}>Terminar la ausencia<//>`:null}
    </span>
  </div>`}function Yc(){let e=R("/me/rutas"),o=R("/me/borradores"),r=be(),[a,n]=b(""),[i,s]=b(""),[l,p]=b(""),[c,d]=b(""),[u,g]=b(null),[f,m]=b(null),v=!!r?.mustEnroll,$=!!r?.mustChange||v,w=Co(r)&&!$,h=R(w?"/me/cuenta":null),k=R(w?"/me/sessions":null),C=R(w?"/me/propuestas":null),y=R(w?"/me/devueltas":null),L=w&&se(r?.user.role??"","revisor"),O=R(L?"/me":null),M=Se(async()=>{let{cerradas:P}=await q.post("/me/sessions/close-others");j({kind:"ok",title:P===1?"Se cerró la otra sesión":`Se cerraron ${P} sesiones`,detail:"Esta sigue abierta."}),k.reload()}),F=Se(async(P,re,ye)=>{if(P==="codigos"){let Ae=await q.post("/me/segundo-factor/codigos",{contrasena:re,codigo:ye});m(Ae.codigos_respaldo);return}await q.post("/me/segundo-factor/quitar",{contrasena:re,codigo:ye}),j({kind:"ok",title:"Se quitó su segundo factor",detail:"Puede configurar uno nuevo ahora mismo, en esta página."}),h.reload()}),S=R(r&&!$?"/me/kit/info":null),V=Se(async()=>{let P=await q.download("/me/kit");mr(P.blob,S.data?.archivo??"kb-kit.zip")}),E=t`<${Lc}
    info=${S.data??null}
    hostsLine=${Sc(S.data?.servidor??null,location.hostname)}
    busy=${V.busy}
    failure=${V.failure?.error??S.error??null}
    onDownload=${()=>V.submit()}
  />`,A=Se(async()=>{g(await q.post("/me/segundo-factor"))}),B=Se(async P=>{m(await gc(P)),g(null),j({kind:"ok",title:"Segundo factor configurado",detail:"Desde ahora, el ingreso pide el código de la aplicación."})}),Z=Se(async()=>{await fc(a,i),j({kind:"ok",title:"Contraseña cambiada",detail:"Las demás sesiones abiertas con su usuario se cerraron."});let P=r?.user;P&&Oe(fr(P.role))});if(!Co(r))return t`<${J} title="Mi cuenta">
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Este servidor entra al panel con el token de cada persona: las contraseñas se usan cuando las cuentas viven en la base de datos.</p>
      ${E}
    <//>`;let te=async P=>{if(P.preventDefault(),i!==l){d("No coincide con la contraseña nueva.");return}d(""),await Z.submit()},G=Z.failure?.fields??{};if(f)return t`<${J} title="Mi cuenta"><${kc} codes=${f} onDone=${()=>{m(null),h.reload();let re=r?.user;v&&re&&Oe(fr(re.role))}} /><//>`;let de=h.data,ie=v||de&&de.segundo_factor!=="activo"?t`<${Ic}
          required=${v||!!de?.segundo_factor_obligatorio}
          setup=${u}
          busy=${A.busy||B.busy}
          failure=${B.failure??A.failure}
          onStart=${()=>A.submit()}
          onConfirm=${P=>B.submit(P)}
        />`:de?t`<${qc}
            left=${de.codigos_respaldo??0}
            required=${de.segundo_factor_obligatorio}
            busy=${F.busy}
            failure=${F.failure}
            onSubmit=${(P,re,ye)=>F.submit(P,re,ye)}
          />`:null,pe=w?t`${k.data?t`<${Pc}
              sessions=${k.data.sesiones}
              tokenExpires=${r?.user.expires}
              busy=${M.busy}
              failure=${M.failure}
              onCloseOthers=${()=>M.submit()}
            />`:null}
      ${C.data&&y.data?t`<${gt} returned=${y.data.devueltas} proposals=${C.data.propuestas} total=${C.data.total} />`:null}
      ${O.data?t`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="ausencia-titulo">
              <${D} level=${2} id="ausencia-titulo">Ausencia<//>
              <${bt} user=${O.data.user} until=${O.data.ausente_hasta} onSaved=${O.reload} />
            </section>`:null}
      ${[h,k,C,y].map(P=>P.error?t`<${T} ...${P.error} onRetry=${P.reload} />`:null)}`:null;return v?t`<${J} title="Mi cuenta">${ie}<//>`:t`<${J} title="Mi cuenta">
    ${o.data?.borradores.length?t`<section class="group/stack grid gap-3 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="borradores">
            <h2 id="borradores" class="mt-0 mb-0 leading-6 font-titulo text-[1.0625rem]">Borradores para completar</h2>
            <p class="m-0 text-nota text-suave">Integraciones suyas a la rama principal: complete la causa y la solución con /kb:cerrar o en la entrada.</p>
            <ul class="m-0 grid gap-1.5 pl-5">
              ${o.data.borradores.map(P=>t`<li key=${P.id}><span class="font-semibold">${P.id}</span> · ${P.titulo}<span class="block text-nota text-suave">${P.proyecto} · ${P.rama||"sin rama"}</span></li>`)}
            </ul>
          </section>`:null}
    ${e.data?.rutas.length?t`<section class="group/stack grid gap-3 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="para-empezar">
            <h2 id="para-empezar" class="mt-0 mb-0 leading-6 font-titulo text-[1.0625rem]">Para empezar</h2>
            ${e.data.rutas.map(P=>t`<div key=${P.proyecto} class="grid gap-1.5">
                <h3 class="m-0 text-cuerpo font-semibold">${P.titulo} (${P.proyecto})</h3>
                <${Mi} route=${P.ruta} linkOf=${re=>`/consulta/${re}`} />
              </div>`)}
          </section>`:null}
    ${r?.mustChange?t`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status">
            <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Su contraseña es temporal</p>
            <p class="mt-0.5 text-nota">Elija una contraseña propia para seguir usando el panel.</p>
          </div>`:null}
    <form class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" onSubmit=${te}>
      <input type="text" name="usuario" autocomplete="username" value=${r?.user.user??""} readOnly=${!0} hidden=${!0} />
      ${Z.failure?t`<${T} ...${Z.failure.error} />`:null}
      <${x} id="actual" label=${r?.mustChange?"Contraseña temporal":"Contraseña actual"} error=${G.actual??""}>
        <${I} id="actual" type="password" value=${a} onInput=${n} autocomplete="current-password" invalid=${!!G.actual} required autofocus />
      <//>
      <${x}
        id="nueva"
        label="Contraseña nueva"
        hint="Al menos 12 caracteres, sin el nombre de usuario. Una frase de varias palabras es más fácil de recordar y más segura."
        error=${G.nueva??""}
      >
        <${I}
          id="nueva"
          type="password"
          value=${i}
          onInput=${s}
          autocomplete="new-password"
          invalid=${!!G.nueva}
          describedBy="nueva-hint"
          required
        />
      <//>
      <${x} id="repetida" label="Repita la contraseña nueva" error=${c}>
        <${I} id="repetida" type="password" value=${l} onInput=${p} autocomplete="new-password" invalid=${!!c} required />
      <//>
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${_} type="submit" busy=${Z.busy} disabled=${a===""||i===""||l===""}>Cambiar la contraseña<//>
      </div>
    </form>
    ${ie}
    ${pe}
    ${r?.mustChange?null:E}
  <//>`}var vt={descarga_masiva:"Descarga masiva",lectura_masiva:"Lectura masiva",fuera_de_horario:"Fuera de horario",fallos_repetidos:"Fallos repetidos"},Xc=10;function Jc(e){return e?"/audit/alerts":"/audit/alerts?vistas=false"}function Zc(e){return e.usuario&&e.direccion?`${e.usuario} · ${e.direccion}`:e.usuario??e.direccion??"—"}function ep(e){if(e.lineas_auditoria.length===1)return`/auditoria?referencia=${encodeURIComponent(e.lineas_auditoria[0]??"")}`;if(e.usuario)return`/auditoria?usuario=${encodeURIComponent(e.usuario)}`}function op(e){return e.trim().length<Xc?`La nota dice qué se miró o se hizo: ${Xc} caracteres o más.`:void 0}function we({id:e,checked:o,onChange:r,label:a,describedBy:n,disabled:i=!1}){return t`<label class="inline-flex items-center gap-2 cursor-pointer [&_input]:w-3.5 [&_input]:h-3.5 [&_input]:m-0 [&_input]:accent-accion" for=${e}>
    <input
      id=${e}
      type="checkbox"
      checked=${o}
      onChange=${s=>r(s.currentTarget.checked)}
      aria-describedby=${n}
      disabled=${i}
    />
    <span>${a}</span>
  </label>`}function ne({id:e,value:o,onInput:r,rows:a=4,maxLength:n,code:i=!1,invalid:s=!1,describedBy:l,required:p=!1,disabled:c=!1,autofocus:d=!1}){let u=qe(null);return W(()=>{d&&u.current?.focus()},[]),t`<textarea
    id=${e}
    ref=${u}
    class=${i?"w-full min-h-17 px-2.5 py-2 border rounded-lg border-control bg-superficie text-tinta text-nota font-mono transition-colors resize-y group-[&]/listing-tools:w-auto group-[&]/listing-tools:max-w-56 hover:border-tenue aria-invalid:border-error disabled:bg-hundido placeholder:text-tenue disabled:cursor-not-allowed disabled:opacity-70":"w-full min-h-17 px-2.5 py-2 border rounded-lg border-control bg-superficie text-tinta transition-colors resize-y group-[&]/listing-tools:w-auto group-[&]/listing-tools:max-w-56 hover:border-tenue aria-invalid:border-error disabled:bg-hundido placeholder:text-tenue disabled:cursor-not-allowed disabled:opacity-70"}
    value=${o}
    onInput=${g=>r(g.currentTarget.value)}
    rows=${a}
    maxlength=${n}
    aria-invalid=${s?"true":void 0}
    aria-describedby=${l}
    required=${p}
    disabled=${c}
    spellcheck=${!i}
  ></textarea>`}function Jh(e,o,r){return{from:r===0?0:e+1,to:Math.min(e+o,r),...e>0?{previous:Math.max(0,e-o)}:{},...e+o<r?{next:e+o}:{}}}function rp(e,o,r){return e<r?e:r===0?0:Math.floor((r-1)/o)*o}function uo({offset:e,limit:o,total:r,busy:a=!1,onChange:n}){let{from:i,to:s,previous:l,next:p}=Jh(e,o,r),c=Math.max(0,Math.ceil(r/o)-1),d=Math.floor(e/o),u=[...new Set([0,d-1,d,d+1,c])].filter(g=>g>=0&&g<=c);return t`<nav class="flex flex-wrap items-center gap-1" aria-label="Páginas" aria-busy=${a?"true":void 0}>
    <p class="mr-auto text-nota tabular-nums text-suave">${i} a ${s} de ${r.toLocaleString("es-EC")}</p>
    <${_} variant="secondary" size="sm" disabled=${l===void 0} onClick=${()=>n(l??0)}>Anterior<//>
    ${u.map((g,f)=>t`${f&&g-(u[f-1]??0)>1?t`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-hidden="true">…</span>`:null}<button
          key=${g}
          type="button"
          class="min-h-7.5 min-w-7.5 px-1.5 border-0 rounded-lg bg-transparent text-nota tabular-nums hover:bg-hundido aria-[current=page]:bg-accion-tenue aria-[current=page]:font-semibold aria-[current=page]:text-accion-2"
          aria-label=${`Página ${g+1}`}
          aria-current=${g===d?"page":void 0}
          onClick=${()=>n(g*o)}
        >
          ${g+1}
        </button>`)}
    <${_} variant="secondary" size="sm" disabled=${p===void 0} onClick=${()=>n(p??e)}>Siguiente<//>
  </nav>`}function Zh(e,o){return(r,a)=>{let[n,i]=[e(r),e(a)],s=typeof n=="string"?n.localeCompare(String(i),"es",{numeric:!0}):n-Number(i);return o?-s:s}}function ap(e){return[e.nowrap?"whitespace-nowrap":"",e.numeric?"[&&]:group-[&]/table:tabular-nums [&&]:group-[&]/table:text-end @max-[34rem]:group-[&]/table-fichas:text-start":""].filter(Boolean).join(" ")||void 0}function tp({caption:e,columns:o,rows:r,rowKey:a,empty:n,order:i={key:""},onOrder:s}){if(!r.length)return t`<${Ie} title=${n} />`;let l=d=>!!(d.sort&&s),p=d=>l(d)?t`<button type="button" class="inline-flex items-center gap-1 -mx-1 px-1 py-0.5 border-0 [border-radius:0.25rem] bg-transparent font-semibold text-inherit hover:text-tinta in-[th[aria-sort=ascending]]:text-tinta in-[th[aria-sort=descending]]:text-tinta [&_svg]:transition-[transform,_opacity] [&_svg]:opacity-0 [&:hover_svg]:opacity-50 in-[th[aria-sort=ascending]]:[&_svg]:[rotate:180deg] in-[th[aria-sort=ascending]]:[&_svg]:opacity-100 in-[th[aria-sort=descending]]:[&_svg]:opacity-100" onClick=${()=>s?.({key:d.key,down:i.key===d.key&&!i.down})}>${d.label}<${Le} name="abajo" size=${12} /></button>`:d.label,c=d=>l(d)?i.key===d.key?i.down?"descending":"ascending":"none":void 0;return t`<div class="relative overflow-x-auto border rounded-xl border-linea/70 [background:linear-gradient(to_right,_var(--superficie)_30%,_transparent)_left_/_2.5rem_100%_no-repeat_local,_linear-gradient(to_left,_var(--superficie)_30%,_transparent)_right_/_2.5rem_100%_no-repeat_local,_radial-gradient(farthest-side_at_0_50%,_var(--tinta),_transparent)_left_/_0.7rem_100%_no-repeat_scroll,_radial-gradient(farthest-side_at_100%_50%,_var(--tinta),_transparent)_right_/_0.7rem_100%_no-repeat_scroll,_var(--superficie)] shadow-suave group-[&]/listing:border-0 group-[&]/listing:border-t group-[&]/listing:rounded-none group-[&]/listing:border-linea supports-[color:color-mix(in_lab,_red,_red)]:[background:linear-gradient(to_right,_var(--superficie)_30%,_transparent)_left_/_2.5rem_100%_no-repeat_local,_linear-gradient(to_left,_var(--superficie)_30%,_transparent)_right_/_2.5rem_100%_no-repeat_local,_radial-gradient(farthest-side_at_0_50%,_color-mix(in_srgb,_var(--tinta)_20%,_transparent),_transparent)_left_/_0.7rem_100%_no-repeat_scroll,_radial-gradient(farthest-side_at_100%_50%,_color-mix(in_srgb,_var(--tinta)_20%,_transparent),_transparent)_right_/_0.7rem_100%_no-repeat_scroll,_var(--superficie)] group-[&]/listing:shadow-none group-[[aria-busy=true]]/results:[cursor:progress] group-[[aria-busy=true]]/results:opacity-60" role="region" aria-label=${e} tabindex="0">
    <table class="group/table-fichas group/table w-full border-collapse @max-[34rem]:[&_thead]:hidden @max-[34rem]:block @max-[34rem]:[&_tbody]:block @max-[34rem]:[&_tr]:grid @max-[34rem]:[&_tr]:gap-1 @max-[34rem]:[&_td]:flex @max-[34rem]:[&_td]:items-baseline @max-[34rem]:[&_td]:gap-2 @max-[34rem]:[&_td:not(:first-child)::before]:[content:attr(data-rotulo)] @max-[34rem]:[&_td]:h-auto @max-[34rem]:[&_td:not(:first-child)::before]:w-28 [&_td]:h-11 @max-[34rem]:[&_tr]:px-3 @max-[34rem]:[&_tr]:py-2.5 @max-[34rem]:[&_td]:p-0 [&_th]:px-2.5 [&_th]:first:pl-3.5 [&_th]:last:pr-3.5 [&_td]:px-2.5 [&_td]:first:pl-3.5 [&_td]:last:pr-3.5 [&_th]:py-2 [&_td]:py-1.5 @max-[34rem]:[&_tr]:border-b @max-[34rem]:[&_tr]:border-linea @max-[34rem]:[&_tr]:last:border-0 @max-[34rem]:[&_td]:border-0 [&_th]:border-b [&_th]:border-linea [&_td]:border-b [&_td]:border-linea [&_tbody_tr:last-child_td]:border-b-0 [&_th]:bg-hundido [&_tbody_tr]:hover:bg-accion-tenue/55 @max-[34rem]:[&_td]:whitespace-normal @max-[34rem]:[&_td:not(:first-child)::before]:text-nota @max-[34rem]:[&_td:not(:first-child)::before]:text-tenue [&_th]:text-left [&_td]:text-left [&_th]:text-nota [&_th]:font-semibold [&_th]:whitespace-nowrap [&_th]:text-suave @max-[34rem]:[&_td:not(:first-child)::before]:shrink-0 [&_th]:align-middle [&_td]:align-middle [&_tbody_tr]:transition-colors">
      <caption class="sr-only">${e}</caption>
      <thead>
        <tr>
          ${o.map(d=>t`<th key=${d.key} scope="col" class=${ap(d)} aria-sort=${c(d)}>${p(d)}</th>`)}
        </tr>
      </thead>
      <tbody>
        ${r.map(d=>t`<tr key=${a(d)}>
            ${o.map(u=>t`<td key=${u.key} class=${ap(u)} data-rotulo=${u.label}>${u.render(d)}</td>`)}
          </tr>`)}
      </tbody>
    </table>
  </div>`}function e_({rows:e,pageSize:o,start:r,...a}){let[n,i]=b(r??{key:""}),[s,l]=b(0);W(()=>l(0),[e.length,n.key,n.down]);let p=a.columns.find(g=>g.key===n.key)?.sort,c=p?[...e].sort(Zh(p,!!n.down)):e,d=s<e.length?s:0,u=o?c.slice(d,d+o):c;return t`<${tp} ...${a} rows=${u} order=${n} onOrder=${i} />
    ${o&&e.length>o?t`<div class="px-4 py-2 border-t border-linea text-nota text-suave"><${uo} offset=${d} limit=${o} total=${e.length} onChange=${l} /></div>`:null}`}function le(e){return e.pageSize||e.columns.some(o=>o.sort)?t`<${e_} ...${e} />`:tp(e)}function np(){let[e,o]=b(!1),r=R(Jc(e)),[a,n]=b(null),[i,s]=b(""),[l,p]=b(void 0),c=X(async()=>{if(!a)return;let u=op(i);if(u){p(u);return}await q.post(`/audit/alerts/${a.id}/vista`,{nota:i.trim()}),j({kind:"ok",title:"Alerta marcada como vista",detail:vt[a.regla]??a.regla}),n(null),s(""),r.reload()}),d=[{key:"regla",label:"Regla",nowrap:!0,render:u=>t`<${K} tone=${u.vista_por?"neutral":"warn"} dot=${!0}>${vt[u.regla]??u.regla}<//>`},{key:"quien",label:"Quién y desde dónde",render:u=>t`<span class="wrap-anywhere">${Zc(u)}</span>`},{key:"cuando",label:"Cuándo",nowrap:!0,sort:u=>u.desde,render:u=>`${ee(u.desde)} – ${ee(u.hasta)}`},{key:"detalle",label:"Qué pasó",render:u=>t`<span class="wrap-anywhere">${u.detalle}</span>`},{key:"lineas",label:"Auditoría",render:u=>{let g=ep(u);return g?t`<${H} to=${g} variant="secondary">Ver las líneas<//>`:"—"}},{key:"vista",label:"",render:u=>u.vista_por?t`<span class="text-nota text-suave">Vista por ${u.vista_por}: ${u.nota??""}</span>`:t`<${_}
              variant="secondary"
              onClick=${()=>{n(u),s(""),p(void 0)}}
              >Marcar vista<//
            >`}];return t`<section class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-label="Alertas de uso">
    <p class="text-suave">
      La revisión de cada hora busca descargas o lecturas masivas, escrituras y descargas fuera del horario habitual y fallos de acceso repetidos. Una alerta
      solo informa: revocar o cerrar sesiones lo decide usted.
    </p>
    <${we} id="alertas-vistas" checked=${e} onChange=${o} label="Mostrar también las vistas" />
    ${r.error?t`<${T} ...${r.error} onRetry=${r.reload} />`:null}
    ${r.data?t`<${le}
            caption="Alertas de uso"
            columns=${d}
            rows=${r.data.alertas}
            rowKey=${u=>u.id}
            empty=${e?"No hay alertas.":"No hay alertas sin ver."}
          />`:r.loading?t`<${U} label="Cargando las alertas" />`:null}
    <${ue}
      id="alerta-vista"
      open=${a!==null}
      title="Marcar la alerta como vista"
      description=${a?`${vt[a.regla]??a.regla}: ${a.detalle}`:""}
      confirmLabel="Marcar vista"
      busy=${c.busy}
      onConfirm=${()=>c.run()}
      onCancel=${()=>n(null)}
    >
      <${x} id="alerta-nota" label="Nota" hint="Qué miró o qué hizo: queda en la auditoría. 10 caracteres o más." error=${l}>
        <${ne} id="alerta-nota" value=${i} onInput=${s} rows=${3} maxLength=${500} invalid=${!!l} describedBy=${l?"alerta-nota-hint alerta-nota-error":"alerta-nota-hint"} />
      <//>
    <//>
  </section>`}function io({id:e,label:o,tabs:r,current:a,onChange:n,children:i}){let s=p=>`${e}-${p}`;return t`<div class="grid gap-3.5 group-[&]/listing:gap-0">
    <div class="flex gap-1 overflow-x-auto border-b border-linea [scrollbar-width:none] group-[&]/listing:px-3 group-[&]/listing:pt-1" role="tablist" aria-label=${o} onKeyDown=${p=>{let c=r.findIndex(g=>g.key===a),d={ArrowRight:c+1,ArrowLeft:c-1,Home:0,End:r.length-1}[p.key];if(d===void 0)return;p.preventDefault();let u=r[(d+r.length)%r.length];u&&(n(u.key),document.getElementById(s(u.key))?.focus())}}>
      ${r.map(p=>t`<button
          key=${p.key}
          type="button"
          role="tab"
          id=${s(p.key)}
          class="group/tab inline-flex items-center gap-1.5 min-h-8.5 px-2.5 border-0 border-b-2 border-transparent bg-transparent font-medium whitespace-nowrap text-suave transition-colors [margin-bottom:-1px] aria-selected:border-accion focus-visible:-outline-offset-2 hover:text-tinta aria-selected:font-semibold aria-selected:text-accion"
          aria-selected=${p.key===a?"true":"false"}
          aria-controls=${`${e}-panel`}
          tabindex=${p.key===a?"0":"-1"}
          onClick=${()=>n(p.key)}
        >
          ${p.label}${p.count===void 0?null:t` <span class="px-1.5 rounded-full bg-superficie text-nota font-normal tabular-nums text-suave group-[[aria-selected=true]]/tab:bg-accion-tenue group-[[aria-selected=true]]/tab:text-accion-2">${p.count}</span>`}
        </button>`)}
    </div>
    <div id=${`${e}-panel`} class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 animate-[aparece_0.18s_var(--ease-suave)_both]" role="tabpanel" aria-labelledby=${s(a)} tabindex="0">${i}</div>
  </div>`}var ht=40;function ip(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase()}function o_(e,o){let r=ip(o).split(/\s+/).filter(Boolean);return r.length?e.filter(a=>r.every(n=>ip(a.label).includes(n))):e}function _t({id:e,value:o,onChange:r,options:a,invalid:n=!1,describedBy:i,disabled:s=!1,placeholder:l="Escriba para buscar",onText:p}){let[c,d]=b(!1),[u,g]=b(""),[f,m]=b(0),v=qe(null),$=a.find(L=>L.value===o),w=o_(a,u),h=w.slice(0,ht);W(()=>{if(!c)return;let L=O=>{v.current?.contains(O.target)||d(!1)};return document.addEventListener("mousedown",L),()=>document.removeEventListener("mousedown",L)},[c]),W(()=>{c&&document.getElementById(`${e}-op-${f}`)?.scrollIntoView({block:"nearest"})},[f,c]);let k=()=>{s||c||(g(""),m(Math.max(0,a.slice(0,ht).findIndex(L=>L.value===o))),d(!0))},C=L=>{d(!1),L!==o&&r(L)},y=L=>{if(L.key==="ArrowDown"||L.key==="ArrowUp"){if(L.preventDefault(),!c){k();return}m((f+(L.key==="ArrowDown"?1:-1)+h.length)%Math.max(1,h.length))}else if(L.key==="Enter"&&c){L.preventDefault();let O=h[f];O&&C(O.value)}else L.key==="Escape"&&c?(L.preventDefault(),L.stopPropagation(),d(!1)):L.key==="Tab"&&d(!1)};return t`<div class="relative" ref=${v}>
    <input
      id=${e}
      class="min-h-8.5 w-full px-2.5 py-1 pr-7 border rounded-lg border-control bg-superficie text-tinta transition-colors appearance-none [background-image:linear-gradient(45deg,_transparent_50%,_var(--tenue)_50%),_linear-gradient(-45deg,_transparent_50%,_var(--tenue)_50%)] [background-size:5px_5px] [background-position:right_15px_top_50%,_right_10px_top_50%] [background-repeat:no-repeat] group-[&]/listing-tools:w-auto group-[&]/listing-tools:max-w-56 hover:border-tenue aria-invalid:border-error disabled:bg-hundido placeholder:text-tenue disabled:cursor-not-allowed disabled:opacity-70"
      role="combobox"
      aria-expanded=${c?"true":"false"}
      aria-controls=${`${e}-lista`}
      aria-autocomplete="list"
      aria-activedescendant=${c&&h.length?`${e}-op-${f}`:void 0}
      aria-invalid=${n?"true":void 0}
      aria-describedby=${i}
      disabled=${s}
      autocomplete="off"
      spellcheck=${!1}
      value=${c?u:$?.label??""}
      placeholder=${c?$?.label??l:l}
      onFocus=${k}
      onClick=${k}
      onInput=${L=>{d(!0),g(L.currentTarget.value),p?.(L.currentTarget.value),m(0)}}
      onKeyDown=${y}
    />
    ${c?t`<ul id=${`${e}-lista`} class="absolute [inset-inline:0px] [top:calc(100%_+_4px)] z-30 max-h-64 min-w-60 p-1 list-none overflow-y-auto border rounded-lg border-linea bg-superficie shadow-alta animate-cae" role="listbox">
            ${h.map((L,O)=>t`<li
                key=${L.value}
                id=${`${e}-op-${O}`}
                class="px-2.5 py-1.5 rounded-lg cursor-pointer aria-selected:bg-accion-tenue"
                role="option"
                aria-selected=${O===f?"true":"false"}
                onMouseEnter=${()=>m(O)}
                onMouseDown=${M=>M.preventDefault()}
                onClick=${()=>C(L.value)}
              >
                ${L.label}
              </li>`)}
            ${w.length>ht?t`<li class="px-2.5 py-1.5 text-nota text-tenue" role="presentation">y ${w.length-ht} más: escriba para acotar</li>`:null}
            ${h.length?null:t`<li class="px-2.5 py-1.5 text-nota text-tenue" role="presentation">Nada coincide</li>`}
          </ul>`:null}
  </div>`}var r_=13;function z({id:e,value:o,onChange:r,options:a,invalid:n=!1,describedBy:i,disabled:s=!1}){return a.length>=r_?t`<${_t} id=${e} value=${o} onChange=${r} options=${a} invalid=${n} describedBy=${i} disabled=${s} />`:t`<select
    id=${e}
    class="min-h-8.5 w-full px-2.5 py-1 pr-7 border rounded-lg border-control bg-superficie text-tinta transition-colors appearance-none [background-image:linear-gradient(45deg,_transparent_50%,_var(--tenue)_50%),_linear-gradient(-45deg,_transparent_50%,_var(--tenue)_50%)] [background-size:5px_5px] [background-position:right_15px_top_50%,_right_10px_top_50%] [background-repeat:no-repeat] group-[&]/listing-tools:w-auto group-[&]/listing-tools:max-w-56 hover:border-tenue aria-invalid:border-error disabled:bg-hundido placeholder:text-tenue disabled:cursor-not-allowed disabled:opacity-70"
    value=${o}
    onChange=${l=>r(l.currentTarget.value)}
    aria-invalid=${n?"true":void 0}
    aria-describedby=${i}
    disabled=${s}
  >
    ${a.map(l=>t`<option key=${l.value} value=${l.value}>${l.label}</option>`)}
  </select>`}function Be({label:e,value:o,hint:r,tone:a="neutral",to:n,icon:i,section:s}){let l=t`${i?t`<span class="grid place-items-center self-start w-9 h-9 rounded-lg bg-accion-tenue text-accion shrink-0 group-[:first-child]/attention-task:bg-s1 group-[:first-child]/attention-task:text-marfil group-[&]/tiles-vivas:[grid-row:span_3_/_span_3]" aria-hidden="true"><${Le} name=${i} size=${18} /></span>`:null}<span class="pr-4 text-nota text-suave">${e}</span>
    <span class="text-grande font-bold tabular-nums group-[&]/tile-zero:font-medium group-[&]/tile-zero:text-tenue group-[&]/tiles-vivas:leading-7.5 group-[&]/tiles-vivas:font-normal group-[&]/tiles-vivas:tracking-[var(--tracking-tight)] group-[&]/tiles-vivas:text-[1.5rem]">${typeof o=="number"?o.toLocaleString("es-EC"):o}</span>
    ${r?t`<span class="text-nota text-tenue group-[&]/tiles-vivas:[display:-webkit-box] group-[&]/tiles-vivas:overflow-hidden group-[&]/tiles-vivas:[-webkit-box-orient:vertical] group-[&]/tiles-vivas:[-webkit-line-clamp:2]">${r}</span>`:null}`,d=o===0?a==="warn"?"group/tile-zero relative grid content-start gap-0.5 px-4 py-3 text-tinta no-underline [box-shadow:1px_0_0_var(--linea),_0_1px_0_var(--linea)] [&::after]:absolute [&::after]:top-4 [&::after]:right-4 [&::after]:[content:var(--texto-vacio)] group-[&]/tiles-vivas:gap-x-3 group-[&]/tiles-vivas:gap-y-0 [&::after]:w-2 [&::after]:h-2 group-[&]/tiles-vivas:px-3.5 group-[&]/tiles-vivas:py-3 [&::after]:rounded-full group-[&]/tiles-vivas:border group-[&]/tiles-vivas:rounded-xl group-[&]/tiles-vivas:border-linea/70 group-[&]/tiles-vivas:[a&]:hover:border-marca [&::after]:bg-marca [a&]:hover:bg-hundido group-[&]/tiles-vivas:bg-superficie group-[&]/tiles-vivas:[a&]:hover:bg-superficie [a&]:hover:text-tinta [a&]:transition-colors group-[&]/tiles-vivas:shadow-suave group-[&]/tiles-vivas:[grid-template-columns:auto_minmax(0,_1fr)] group-[&]/tiles-vivas:[a&]:transition-colors":a==="danger"?"group/tile-zero relative grid content-start gap-0.5 px-4 py-3 text-tinta no-underline [box-shadow:1px_0_0_var(--linea),_0_1px_0_var(--linea)] [&::after]:absolute [&::after]:top-4 [&::after]:right-4 [&::after]:[content:var(--texto-vacio)] group-[&]/tiles-vivas:gap-x-3 group-[&]/tiles-vivas:gap-y-0 [&::after]:w-2 [&::after]:h-2 group-[&]/tiles-vivas:px-3.5 group-[&]/tiles-vivas:py-3 [&::after]:rounded-full group-[&]/tiles-vivas:border group-[&]/tiles-vivas:rounded-xl group-[&]/tiles-vivas:border-linea/70 group-[&]/tiles-vivas:[a&]:hover:border-marca [&::after]:bg-error [a&]:hover:bg-hundido group-[&]/tiles-vivas:bg-superficie group-[&]/tiles-vivas:[a&]:hover:bg-superficie [a&]:hover:text-tinta [a&]:transition-colors group-[&]/tiles-vivas:shadow-suave group-[&]/tiles-vivas:[grid-template-columns:auto_minmax(0,_1fr)] group-[&]/tiles-vivas:[a&]:transition-colors":"group/tile-zero relative grid content-start gap-0.5 px-4 py-3 text-tinta no-underline [box-shadow:1px_0_0_var(--linea),_0_1px_0_var(--linea)] group-[&]/tiles-vivas:gap-x-3 group-[&]/tiles-vivas:gap-y-0 group-[&]/tiles-vivas:px-3.5 group-[&]/tiles-vivas:py-3 group-[&]/tiles-vivas:border group-[&]/tiles-vivas:rounded-xl group-[&]/tiles-vivas:border-linea/70 group-[&]/tiles-vivas:[a&]:hover:border-marca [a&]:hover:bg-hundido group-[&]/tiles-vivas:bg-superficie group-[&]/tiles-vivas:[a&]:hover:bg-superficie [a&]:hover:text-tinta [a&]:transition-colors group-[&]/tiles-vivas:shadow-suave group-[&]/tiles-vivas:[grid-template-columns:auto_minmax(0,_1fr)] group-[&]/tiles-vivas:[a&]:transition-colors":a==="warn"?"relative grid content-start gap-0.5 px-4 py-3 text-tinta no-underline [box-shadow:1px_0_0_var(--linea),_0_1px_0_var(--linea)] [&::after]:absolute [&::after]:top-4 [&::after]:right-4 [&::after]:[content:var(--texto-vacio)] group-[&]/tiles-vivas:gap-x-3 group-[&]/tiles-vivas:gap-y-0 [&::after]:w-2 [&::after]:h-2 group-[&]/tiles-vivas:px-3.5 group-[&]/tiles-vivas:py-3 [&::after]:rounded-full group-[&]/tiles-vivas:border group-[&]/tiles-vivas:rounded-xl group-[&]/tiles-vivas:border-linea/70 group-[&]/tiles-vivas:[a&]:hover:border-marca [&::after]:bg-marca [a&]:hover:bg-hundido group-[&]/tiles-vivas:bg-superficie group-[&]/tiles-vivas:[a&]:hover:bg-superficie [a&]:hover:text-tinta [a&]:transition-colors group-[&]/tiles-vivas:shadow-suave group-[&]/tiles-vivas:[grid-template-columns:auto_minmax(0,_1fr)] group-[&]/tiles-vivas:[a&]:transition-colors":a==="danger"?"relative grid content-start gap-0.5 px-4 py-3 text-tinta no-underline [box-shadow:1px_0_0_var(--linea),_0_1px_0_var(--linea)] [&::after]:absolute [&::after]:top-4 [&::after]:right-4 [&::after]:[content:var(--texto-vacio)] group-[&]/tiles-vivas:gap-x-3 group-[&]/tiles-vivas:gap-y-0 [&::after]:w-2 [&::after]:h-2 group-[&]/tiles-vivas:px-3.5 group-[&]/tiles-vivas:py-3 [&::after]:rounded-full group-[&]/tiles-vivas:border group-[&]/tiles-vivas:rounded-xl group-[&]/tiles-vivas:border-linea/70 group-[&]/tiles-vivas:[a&]:hover:border-marca [&::after]:bg-error [a&]:hover:bg-hundido group-[&]/tiles-vivas:bg-superficie group-[&]/tiles-vivas:[a&]:hover:bg-superficie [a&]:hover:text-tinta [a&]:transition-colors group-[&]/tiles-vivas:shadow-suave group-[&]/tiles-vivas:[grid-template-columns:auto_minmax(0,_1fr)] group-[&]/tiles-vivas:[a&]:transition-colors":"relative grid content-start gap-0.5 px-4 py-3 text-tinta no-underline [box-shadow:1px_0_0_var(--linea),_0_1px_0_var(--linea)] group-[&]/tiles-vivas:gap-x-3 group-[&]/tiles-vivas:gap-y-0 group-[&]/tiles-vivas:px-3.5 group-[&]/tiles-vivas:py-3 group-[&]/tiles-vivas:border group-[&]/tiles-vivas:rounded-xl group-[&]/tiles-vivas:border-linea/70 group-[&]/tiles-vivas:[a&]:hover:border-marca [a&]:hover:bg-hundido group-[&]/tiles-vivas:bg-superficie group-[&]/tiles-vivas:[a&]:hover:bg-superficie [a&]:hover:text-tinta [a&]:transition-colors group-[&]/tiles-vivas:shadow-suave group-[&]/tiles-vivas:[grid-template-columns:auto_minmax(0,_1fr)] group-[&]/tiles-vivas:[a&]:transition-colors";return n?t`<a class=${d} data-seccion=${s} href=${Ge} onClick=${Ze(n)}>${l}</a>`:t`<div class=${d} data-seccion=${s}>${l}</div>`}function sp(e){let o=e.saltadas??[];return o.length?`; ${Y(o.length,"línea ilegible","líneas ilegibles")} (${o.join(", ")})`:""}function lp(e){return`; ${e.con_clave_desde?`con clave desde ${e.con_clave_desde}`:"todavía sin clave"}; ${Y(e.anclas??0,"ancla diaria","anclas diarias")}`}function a_(e){return/^(\d{4}-\d{2})\.jsonl:/.exec(e??"")?.[1]}function t_(e){return e.ok?t`<${Be}
      label="Cadena de auditoría"
      value="Íntegra"
      tone=${e.saltadas?.length?"warn":"ok"}
      hint=${`${Y(e.records,"registro verificado","registros verificados")}${lp(e)}${sp(e)}`}
    />`:t`<${Be}
    label="Cadena de auditoría"
    value="Rota"
    tone="danger"
    hint=${`Se rompe en ${e.brokenAt}${e.motivo?` (${e.motivo})`:""}, después de ${Y(e.records,"registro íntegro","registros íntegros")}${lp(e)}${sp(e)}`}
  />`}function dp({result:e,error:o,checking:r,onVerify:a,onExportBroken:n,exporting:i=!1}){let s=t`<${U} label="Verificando la cadena" />`;e?s=t_(e):o&&(s=t`<${T} ...${o} />`);let l=e&&!e.ok?a_(e.brokenAt):void 0;return t`<section class="grid items-start gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template:'text'_'state'_/_1fr] group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[44rem]:[grid-template:'state_text'_/_minmax(11rem,_14rem)_1fr]" aria-labelledby="auditoria-cadena">
    <div class="group/stack grid gap-2.5 text-nota [grid-area:text] [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
      <${D} level=${2} id="auditoria-cadena">Integridad<//>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
        Cada registro guarda la huella del anterior, firmada con una clave del servidor, y una vez por día se anota la última en un ancla que viaja en el respaldo:
        si alguien edita o borra una línea, o corta el final, la cadena se rompe en ese punto. Es la misma comprobación que <code>kb auditoria verificar</code>.
      </p>
      ${l&&n?t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">La cadena rota no se repara: se conserva tal como está. Exporte el mes donde se rompe para investigarlo.</p>`:null}
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${_} variant="secondary" busy=${r} onClick=${a}>Verificar de nuevo<//>
        ${l&&n?t`<${_} variant="secondary" busy=${i} onClick=${()=>n(l)}>Exportar el tramo afectado<//>`:null}
      </div>
    </div>
    <div class="[grid-area:state]">${s}</div>
  </section>`}var yt={user:"",tool:"",result:"",client:"",request_id:"",entrada:"",direccion:"",desde:"",hasta:""},n_=[["usuario","user"],["entrada","entrada"],["direccion","direccion"],["desde","desde"],["hasta","hasta"]],i_=/^\d{4}-\d{2}-\d{2}$/,s_=/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;function Dr(e,o){return o?e?.find(r=>r.nombre===o)?.etiqueta??o:"—"}function Ui(e){return[{value:"",label:"Todos"},...(e??[]).map(o=>({value:o.nombre,label:o.etiqueta}))]}function cp(e){let o={...yt,request_id:Vi(e.referencia??"")??""};for(let[r,a]of n_)e[r]&&(o[a]=e[r]);return o}function xt(e){return`/auditoria?${new URLSearchParams(Object.entries(e).filter(([,r])=>r))}`}function fa(e){return[e.request_id,e.entrada,e.desde,e.hasta].some(o=>o.trim()!=="")}function Vi(e){return e.trim()?s_.exec(e)?.[0].toLowerCase():""}function wt(e){return Object.values(e).some(o=>o!=="")}function pp(e,o,r={}){let a=new URLSearchParams;fa(o)||a.set("month",e);for(let[n,i]of Object.entries(r))a.set(n,i);for(let[n,i]of Object.entries(o)){let s=i.trim();!s||(n==="desde"||n==="hasta")&&!i_.test(s)||a.set(n,s)}return a}function up(e,o,r){return`/audit/events?${pp(e,o,{limit:String(50),...r?{cursor:String(r)}:{}})}`}function Hi(e,o,r="jsonl"){return`/audit/export?${pp(e,o,r==="csv"?{formato:"csv"}:{})}`}function mp(e){let[o,r]=e.split("-").map(Number);if(!o||!r)return;let a=new Date(Date.UTC(o,r-1,1)),n=new Date(Date.UTC(o,r,1));return a.getTimezoneOffset()===0&&n.getTimezoneOffset()===0?void 0:{from:a.toISOString(),to:n.toISOString()}}function Ne({id:e}){return t`<a class="whitespace-nowrap" href=${Ge} onClick=${Ze(`/entradas/${e}`)}><code>${e}</code></a>`}var l_="[grid-template-columns:minmax(6.5rem,_max-content)_minmax(0,_1fr)]",d_="[grid-template-columns:minmax(6.5rem,_1fr)_auto]";function ke({items:e,figures:o=!1}){return t`<dl class=${`grid gap-x-5 gap-y-1.5 m-0 ${o?d_:l_} [&_dd]:m-0 [&_dd]:wrap-anywhere [&_dt]:text-suave group-[&]/dashboard-side:text-nota [&_dd:has(>_ol)]:[grid-column:1_/_-1] group-[&]/grid:[&:has(>_dd_>_ol)]:[grid-template-columns:minmax(0,_1fr)_max-content]`}>
    ${e.map((r,a)=>[t`<dt key=${`${a}:label`}>${r.label}</dt>`,t`<dd key=${`${a}:value`}>${r.value}</dd>`])}
  </dl>`}var c_=new Set(["servidor","desconocido",""]),fp=e=>e==null||e===""?"—":String(e);function gp({record:e,catalog:o,onClose:r}){let a=[{label:"Fecha y hora",value:Tr(e.ts)},{label:"Usuario",value:c_.has(e.user)?fp(e.user):t`<${H} to=${`/usuarios/${encodeURIComponent(e.user)}`}>${e.user}<//> (${fp(e.role)})`},{label:"Operación",value:t`${Dr(o?.operaciones,e.tool)} <code>${e.tool}</code>`},{label:"Resultado",value:e.result==="ok"?t`<${K} tone="ok">Correcto<//>`:t`<${K} tone="danger">Error<//> ${e.code?t`<code>${e.code}</code>`:null}`},{label:"Canal",value:Dr(o?.canales,e.client)},{label:"Dirección de origen",value:e.address?t`<code>${e.address}</code>`:"sin dirección (consola, servidor o registro anterior)"},{label:"Entradas",value:e.ids.length?t`<span class="flex flex-wrap gap-x-2 gap-y-1">${e.ids.map(n=>t`<${Ne} key=${n} id=${n} />`)}</span>`:"—"},{label:"Commit del vault",value:e.commit?t`<code>${e.commit}</code>`:"—"},{label:"Versión que servía",value:e.served?t`<code>${e.served}</code>`:"—"},{label:"Referencia",value:e.request_id?t`<code>${e.request_id}</code>`:"—"},...e.confirmada?[{label:"Sesión",value:"confirmada con el segundo factor"}]:[],...e.veredicto?[{label:"Veredicto",value:e.veredicto}]:[],...e.counts?[{label:"Cantidades",value:Object.entries(e.counts).map(([n,i])=>`${n}: ${i}`).join(", ")}]:[],...e.cambios?[{label:"Cambios",value:t`<ul>
              ${e.cambios.map(n=>t`<li key=${n.clave}><code>${n.clave}</code>: ${JSON.stringify(n.antes)} → ${JSON.stringify(n.despues)}</li>`)}
            </ul>`}]:[],{label:"Huella",value:t`<code>${e.hash}</code> ${e.v===2?"(con clave)":"(SHA-256, sin clave)"}`},{label:"Huella anterior",value:t`<code>${e.prev}</code>`}];return t`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="auditoria-detalle">
    <${D} level=${3} id="auditoria-detalle">Registro del ${Tr(e.ts)}<//>
    <${ke} items=${a} />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} variant="secondary" onClick=${r}>Cerrar<//></div>
  </section>`}function p_(e,o){return[{key:"ts",label:"Fecha y hora",nowrap:!0,render:r=>Tr(r.ts)},{key:"user",label:"Usuario",nowrap:!0,render:r=>r.user},{key:"tool",label:"Operación",render:r=>t`<span title=${r.tool}>${Dr(e?.operaciones,r.tool)}</span>`},{key:"ids",label:"Entradas",render:r=>r.ids.length?t`<span class="flex flex-wrap gap-x-2 gap-y-1">${r.ids.map(a=>t`<${Ne} key=${a} id=${a} />`)}</span>`:"—"},{key:"result",label:"Resultado",nowrap:!0,render:r=>r.result==="ok"?t`<${K} tone="ok">Correcto<//>`:t`<${K} tone="danger">Error<//> ${r.code?t`<code>${r.code}</code>`:null}`},{key:"address",label:"Dirección",nowrap:!0,render:r=>r.address?t`<code>${r.address}</code>`:"—"},{key:"client",label:"Canal",nowrap:!0,render:r=>Dr(e?.canales,r.client)},{key:"request",label:"Referencia",render:r=>r.request_id?t`<code class="inline-block min-w-36 wrap-anywhere">${r.request_id}</code>`:"—"},{key:"open",label:"Registro",nowrap:!0,render:r=>t`<${_} variant="secondary" onClick=${()=>o(r)}>Ver<span class="sr-only"> el registro de ${Tr(r.ts)}</span><//>`}]}function $p({records:e,catalog:o,onOpen:r}){return t`<${le}
    caption="Registros de auditoría"
    columns=${p_(o,r)}
    rows=${e}
    rowKey=${a=>a.hash}
    empty="No hay registros con esos filtros."
  />`}var u_={"/":["Empiece por «Requiere su atención»: cada fila dice qué espera y su botón lleva a la página donde se resuelve.","«Todo en orden» junta las comprobaciones que están en cero: ahí no hay nada que hacer.","Si editó notas en el servidor con Obsidian, «Sincronizar» las confirma sin esperar el período de calma.","El estado se renueva solo cada minuto; «Actualizar» lo pide de nuevo junto con el informe de salud.","Al pie, una línea dice desde cuándo corre el servidor y con qué código; su vault y su mantenimiento están en Sistema → Servidor."],"/proyectos":["Use las pestañas para ver todos los proyectos, los que tienen entradas por verificar o los que están al día.","Abra un proyecto para ver sus módulos, sus repositorios, su base de datos, sus grafos y sus contratos.","«Nuevo proyecto» registra un sistema que todavía no está en la base, con su código y sus repositorios."],"/documentos":["Filtre por proyecto y módulo, o busque por el título del documento.","Abra un documento para leer su resumen, ver sus versiones y descargar el archivo.","«Registrar documento» sube un archivo nuevo; una versión nueva se sube desde la página del documento.","La búsqueda mira también dentro del archivo y dice dónde coincidió; «Solo los vencidos» deja los que pasaron su día de revisión. Un PDF se abre con «Ver», sin descargarlo."],"/entradas":["Escriba en el buscador para ordenar por relevancia, o filtre por proyecto, tipo y estado; «Más filtros» tiene el módulo, la familia, la verificación, la etiqueta, la fecha y el orden.","Abra una entrada para leerla, editar sus campos o sus secciones, o proponer un cambio sensible.","«Nueva entrada» registra un fix, una funcionalidad, una decisión o un conocimiento; «Eliminadas» muestra la papelera.","Vistas guardadas: con los filtros puestos, «Guardar esta vista» les da un nombre; quedan en el servidor y las abre en cualquier navegador. Un administrador puede publicar una para todo el equipo.","Un revisor elige filas y cambia a todas el módulo, las etiquetas o el responsable en un solo commit; lo sensible, como archivar, se propone una por una."],"/propuestas":["Abra una propuesta para ver qué cambia en la entrada: lo que se quita y lo que se agrega.","«Aprobar» aplica el cambio sobre la versión actual de la entrada; «Rechazar» lo descarta con un comentario.","Nadie decide su propia propuesta: la revisa otra persona con rol de revisor o de administrador."],"/verificacion":["En «Conocimiento», arriba va lo más leído, lo reportado y lo más grave; debajo de cada entrada dice por qué. «Más antiguas primero» deja el orden por fecha.","Abra cada entrada y compárela con el código, el commit o el documento. Para verificarla, responda la lista de control de su tipo; un «No» la devuelve al autor.","En «Catálogo», abra la muestra de cada grupo y, si está bien, acepte el grupo entero.","En «Para revisar de nuevo», confirme que lo verificado sigue vigente (a los 90, 180 o 365 días según la criticidad del proyecto), o devuélvalo a su autor.","Quien escribió una entrada o la editó por última vez no la verifica: puede devolverla, y la verifica otro revisor."],"/usuarios":["El lector consulta; el contribuidor registra y propone; el revisor verifica y aprueba; el administrador gestiona todo.","Abra un usuario para cambiar su rol o sus proyectos, renovar su token o revocarlo.","«Nuevo usuario» entrega un enlace para que la persona elija su contraseña; lo que se entrega se muestra una sola vez."],"/auditoria":["Arriba está la integridad del registro: si la cadena está rota, dice dónde y permite exportar el tramo afectado.","Elija el mes y filtre por fechas, usuario, operación, canal, entrada o dirección de origen; «Ver» abre un registro completo.","«Referencia» busca en todos los meses el código que muestra un aviso de error; «Exportar» baja lo filtrado en JSONL o en CSV.","En «Alertas», la revisión de cada hora avisa descargas o lecturas masivas, escrituras fuera de horario y fallos repetidos; márquelas vistas con una nota. Nada se bloquea solo."],"/salud":["Arriba, el resumen del informe y la fecha en que se hizo; debajo, solo las comprobaciones que encontraron algo, y al final, en «Todo en orden», las que están en cero.","Cada hallazgo trae su acción ahí mismo: corregir una nota o un campo, elegir el destino de un enlace roto, conservar un ID, registrar un adjunto, relacionar dos entradas, devolver un cambio a su autor, respaldar o liberar el vault.","Cada comprobación muestra hasta 50 hallazgos; «Ver más» trae los siguientes.","«Revisar de nuevo» rehace el informe al momento; si no, se rehace solo cuando cambia el vault."],"/grafos":["En «Grafos», cada repositorio activo muestra su grafo de código, con la rama, el commit y los días que tiene.","«Constructor» dice si el proceso que arma los grafos está encendido, su último informe y sus trabajos.","En «Credenciales» se cargan las credenciales de GitLab; un repositorio nuevo se agrega desde su proyecto, con «Configurar paso a paso»."],"/preguntar":["Escriba su pregunta: la respuesta son las tres entradas verificadas que mejor la responden, con su fragmento y su enlace.","Lo que nadie comprobó todavía aparece aparte, marcado «Sin verificar».","Si no hay nada verificado, «Pedir este tema» crea una solicitud con lo que usted escriba; su pregunta no se guarda en ningún lado."],"/solicitudes":["Lo que alguien pidió que se documente, por proyecto y estado, con los días que lleva abierta y quién la tiene.","Un contribuidor la toma y, cuando registra la entrada que la responde, la resuelve indicando su ID.","Un revisor puede descartarla con un motivo. Quien la pidió recibe un aviso en cada paso."],"/vencimientos":["Una sola lista, por fecha, de lo que vence en los próximos días y de lo ya vencido: tokens, el certificado, las credenciales de GitLab, las revisiones del conocimiento, los documentos para revisar, el fin de acceso de las personas y la próxima prueba del respaldo.","Lo vencido va arriba; cada fila dice cuántos días faltan y lleva a donde se resuelve.","Se filtra por clase y por proyecto. El servidor prueba solo la restauración del respaldo el día del mes de backup.testDay."],"/integraciones":["Cada hora el servidor mira las integraciones de una rama de cambio (fix/, feature/…) a la rama principal y crea un borrador para quien la hizo, que solo escribe la causa y la solución.","Aquí quedan las de un autor cuyo correo no es el de ninguna cuenta: asígnela a la persona que la hizo (su borrador se crea a su nombre) o descártela.","Lo descartado no vuelve en las vueltas siguientes. Los comienzos de rama se configuran en Servidor (integraciones.*)."],"/seguimiento":["Una fila por persona con lo que tiene abierto en el ciclo: lo que espera a QA y desde cuándo, lo devuelto, lo verificado que no llegó a la rama principal y lo resuelto sin sus commits en la rama.","Una persona frenada tiene algo devuelto, sin evidencia o sin integrar, o más cambios esperando a QA que el tope; su agente no toma trabajo nuevo hasta cerrarlo.","Cada número abre su lista; el tope y los días para integrar se cambian en Sistema → Servidor → Configuración."],"/mi-dia":["Arriba, lo asignado a usted: primero lo vencido, en rojo, y después por su plazo.","Cada elemento dice qué le pide (revisar, verificar, retomar o completar la evidencia) y quién se lo asignó.","Debajo, lo que un revisor le devolvió y sus propuestas que todavía esperan."],"/consulta":["Escriba lo que busca (un síntoma, una opción, una tabla) y elija «Buscar»; filtre por proyecto o por tipo si hace falta.","Cada resultado dice su confianza: «Verificada» la comprobó una persona; «Sin verificar» es una hipótesis.","Abra una entrada para leerla; abajo, «Qué cambió desde que se verificó» y si le sirvió, estaba mal o ya no vale."],"/indicadores":["Arriba, cómo está la base hoy: las colas y su espera, lo verificado, lo leído y quién tiene el kit al día.","Debajo, semana por semana: quién escribe y quién lee, los veredictos y su ritmo, y lo que reportan quienes consultan.","Filtre por proyecto o por fechas; el administrador arma desde aquí el «Informe del mes».","Debajo, lo que falta documentar (búsquedas sin resultado por proyecto, sin guardar qué se buscó), las metas que cargó el administrador y los informes que el servidor guarda el día 1 de cada mes."],"/servidor":["«Estado» dice cómo corre el servidor y permite reiniciarlo, confirmar ya las ediciones del vault («Sincronizar»), volver a leerlo («Recargar») y cambiar los secretos con que arranca.","«Configuración» cambia las claves del servidor; las que se aplican al reiniciar lo dicen al guardarlas.","«Respaldo» programa la copia diaria, la hace al momento y prueba que se pueda restaurar."]};function _e(e){return u_[e]}var m_=[{value:"",label:"Todos"},{value:"ok",label:"Correctos"},{value:"error",label:"Con error"}],f_="Pegue la referencia como aparece en la tabla o en el aviso del error: 36 caracteres con guiones.",g_="«Desde» es posterior a «Hasta».",$_=[{key:"registro",label:"Registro"},{key:"alertas",label:"Alertas"}];function vp({params:e}){let[o,r]=b(e.pestana==="alertas"?"alertas":"registro"),a=R("/audit/months"),n=R("/audit/verify"),i=R("/audit/operations"),[s,l]=b(""),[p,c]=b(()=>cp(e)),[d,u]=b(p),[g,f]=b(""),[m,v]=b(""),[$,w]=b(0),[h,k]=b(null),C=s||a.data?.[0]||"",y=R(C?up(C,d,$):null),L=X(async V=>{let E=await q.download(Hi(C,d,V));mr(E.blob,ma(E.disposition))}),O=X(async V=>{let E=await q.download(Hi(V,yt));mr(E.blob,ma(E.disposition))}),M=V=>{let E=Vi(V.request_id),A=V.desde!==""&&V.hasta!==""&&V.desde>V.hasta;if(f(E===void 0?f_:""),v(A?g_:""),E===void 0||A)return c(V),!1;let B={...V,request_id:E,entrada:V.entrada.trim().toUpperCase(),direccion:V.direccion.trim()};return c(B),u(B),w(0),k(null),!0},F=V=>{V.preventDefault(),M(p)&&y.reload()},S=a.loading?t`<${U} label="Cargando los meses" />`:null;if(a.data&&!a.data.length)S=t`<${Ie} title="Todavía no hay registros de auditoría." />`;else if(a.data){let V=fa(d),E=V?void 0:mp(C),A=y.data?.meses??[],B=y.data?.total??0,Z=wt(d)?Y(B,"registro","registros"):"el mes";S=t`<form class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="search" aria-label="Filtrar los registros" onSubmit=${F}>
        <${x} id="auditoria-mes" label="Mes" hint=${fa(p)?"Con referencia, entrada o fechas se busca en todos los meses.":void 0}>
          <${z}
            id="auditoria-mes"
            value=${C}
            onChange=${te=>{l(te),w(0),k(null)}}
            options=${a.data.map(te=>({value:te,label:ki(te)}))}
            disabled=${fa(p)}
          />
        <//>
        <${x} id="auditoria-desde" label="Desde">
          <${I} id="auditoria-desde" type="date" value=${p.desde} onInput=${te=>M({...p,desde:te})} />
        <//>
        <${x} id="auditoria-hasta" label="Hasta" error=${m}>
          <${I}
            id="auditoria-hasta"
            type="date"
            value=${p.hasta}
            onInput=${te=>M({...p,hasta:te})}
            invalid=${m!==""}
            describedBy=${m?"auditoria-hasta-error":void 0}
          />
        <//>
        <${x} id="auditoria-operacion" label="Operación">
          <${z}
            id="auditoria-operacion"
            value=${p.tool}
            onChange=${te=>M({...p,tool:te})}
            options=${Ui(i.data?.operaciones)}
          />
        <//>
        <${x} id="auditoria-canal" label="Canal">
          <${z}
            id="auditoria-canal"
            value=${p.client}
            onChange=${te=>M({...p,client:te})}
            options=${Ui(i.data?.canales)}
          />
        <//>
        <${x} id="auditoria-resultado" label="Resultado">
          <${z} id="auditoria-resultado" value=${p.result} onChange=${te=>M({...p,result:te})} options=${m_} />
        <//>
        <${x} id="auditoria-usuario" label="Usuario">
          <${I}
            id="auditoria-usuario"
            value=${p.user}
            onInput=${te=>c({...p,user:te.toLowerCase()})}
            placeholder="jperez"
            maxLength=${40}
            describedBy="auditoria-nota"
            autocomplete="off"
          />
        <//>
        <${x} id="auditoria-entrada" label="Entrada" hint="Su ID, o USR- y el usuario.">
          <${I}
            id="auditoria-entrada"
            value=${p.entrada}
            onInput=${te=>c({...p,entrada:te})}
            placeholder="FIX-MV3-20261124-ABCD"
            maxLength=${80}
            describedBy="auditoria-entrada-hint auditoria-nota"
            autocomplete="off"
          />
        <//>
        <${x} id="auditoria-direccion" label="Dirección de origen">
          <${I}
            id="auditoria-direccion"
            value=${p.direccion}
            onInput=${te=>c({...p,direccion:te})}
            placeholder="10.0.0.25"
            maxLength=${45}
            describedBy="auditoria-nota"
            autocomplete="off"
          />
        <//>
        <${x} id="auditoria-referencia" label="Referencia" hint="Se busca en todos los meses." error=${g} wide>
          <${I}
            id="auditoria-referencia"
            value=${p.request_id}
            onInput=${te=>c({...p,request_id:te})}
            maxLength=${120}
            invalid=${g!==""}
            describedBy=${g?"auditoria-referencia-hint auditoria-referencia-error":"auditoria-referencia-hint"}
            autocomplete="off"
          />
        <//>
        <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${_} type="submit">Filtrar<//>
          <${_} variant="secondary" disabled=${!wt(d)&&!wt(p)} onClick=${()=>M(yt)}>Quitar los filtros<//>
        </div>
      </form>
      <p id="auditoria-nota" class="text-suave text-nota group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
        El usuario, la entrada, la dirección y la referencia se buscan por su valor exacto, como aparecen en el registro. La dirección se guarda en cada pedido
        desde el panel, la API y el MCP; los registros anteriores la tienen solo en los ingresos y los tokens rechazados.
        ${E?` Este mes va del ${ee(E.from)} al ${ee(E.to)}, hora local: la auditoría cuenta los meses en UTC.`:""}
        ${V&&A.length?` Se encontraron registros en ${A.map(ki).join(", ")}.`:""}
      </p>
      ${y.error?t`<${T} ...${y.error} onRetry=${y.reload} />`:null}
      ${y.data&&B>0?t`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
              <${_} variant="secondary" busy=${L.busy} onClick=${()=>L.run("jsonl")}>Exportar ${Z} (JSONL)<//>
              <${_} variant="secondary" busy=${L.busy} onClick=${()=>L.run("csv")}>Exportar ${Z} (CSV)<//>
            </div>`:null}
      ${h?t`<${gp} record=${h} catalog=${i.data??void 0} onClose=${()=>k(null)} />`:null}
      ${y.data?t`<${$p} records=${y.data.registros} catalog=${i.data??void 0} onOpen=${k} />
              ${B>50?t`<${uo} offset=${$} limit=${50} total=${B} busy=${y.loading} onChange=${w} />`:null}`:y.loading?t`<${U} label="Cargando los registros" />`:null}`}return t`<${J}
    help=${_e("/auditoria")} title="Auditoría">
    <${io} id="auditoria" label="Partes de la auditoría" tabs=${$_} current=${o} onChange=${r}>
    ${o==="alertas"?t`<${np} />`:t`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <${dp}
      result=${n.data}
      error=${n.error}
      checking=${n.loading}
      onVerify=${n.reload}
      onExportBroken=${O.run}
      exporting=${O.busy}
    />
    <section class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="auditoria-registros">
      <${D} level=${2} id="auditoria-registros">Registros<//>
      ${a.error?t`<${T} ...${a.error} onRetry=${a.reload} />`:null}
      ${i.error?t`<${T} ...${i.error} onRetry=${i.reload} />`:null}
      ${S}
    </section>
    </div>`}
    <//>
  <//>`}var hp=["[--orden:0]","[--orden:1]","[--orden:2]","[--orden:3]","[--orden:4]","[--orden:5]","[--orden:6]","[--orden:7]","[--orden:8]","[--orden:9]","[--orden:10]","[--orden:11]","[--orden:12]","[--orden:13]","[--orden:14]","[--orden:15]"],b_=["h-[0%]","h-[1%]","h-[2%]","h-[3%]","h-[4%]","h-[5%]","h-[6%]","h-[7%]","h-[8%]","h-[9%]","h-[10%]","h-[11%]","h-[12%]","h-[13%]","h-[14%]","h-[15%]","h-[16%]","h-[17%]","h-[18%]","h-[19%]","h-[20%]","h-[21%]","h-[22%]","h-[23%]","h-[24%]","h-[25%]","h-[26%]","h-[27%]","h-[28%]","h-[29%]","h-[30%]","h-[31%]","h-[32%]","h-[33%]","h-[34%]","h-[35%]","h-[36%]","h-[37%]","h-[38%]","h-[39%]","h-[40%]","h-[41%]","h-[42%]","h-[43%]","h-[44%]","h-[45%]","h-[46%]","h-[47%]","h-[48%]","h-[49%]","h-[50%]","h-[51%]","h-[52%]","h-[53%]","h-[54%]","h-[55%]","h-[56%]","h-[57%]","h-[58%]","h-[59%]","h-[60%]","h-[61%]","h-[62%]","h-[63%]","h-[64%]","h-[65%]","h-[66%]","h-[67%]","h-[68%]","h-[69%]","h-[70%]","h-[71%]","h-[72%]","h-[73%]","h-[74%]","h-[75%]","h-[76%]","h-[77%]","h-[78%]","h-[79%]","h-[80%]","h-[81%]","h-[82%]","h-[83%]","h-[84%]","h-[85%]","h-[86%]","h-[87%]","h-[88%]","h-[89%]","h-[90%]","h-[91%]","h-[92%]","h-[93%]","h-[94%]","h-[95%]","h-[96%]","h-[97%]","h-[98%]","h-[99%]","h-[100%]"];function kt(e){return hp[Math.min(Math.max(0,e),hp.length-1)]??"[--orden:0]"}function _p(e){return b_[Math.min(Math.max(0,Math.round(e)),100)]??"h-[0%]"}function Et({label:e,series:o,rows:r}){let a=Math.max(1,...r.flatMap(i=>i.values)),n=r.map(i=>`${i.label}, ${i.values.map((s,l)=>`${s} ${o[l]?.name.toLowerCase()}`).join(" y ")}`).join("; ");return t`<div class="grid items-end gap-2 h-36 pt-4 [grid-auto-columns:minmax(0,_1fr)] [grid-auto-flow:column]" role="img" aria-label=${`${e}: ${n}`}>
      ${r.map((i,s)=>t`<div key=${i.key} class=${`grid gap-1.5 h-full text-center [grid-template-rows:1fr_auto] ${kt(s)}`}>
          <div class="flex items-end justify-center gap-1 border-b border-linea">
            ${i.values.map((l,p)=>t`<span key=${p} class=${`relative w-full max-w-4.5 [border-top-left-radius:var(--radius-xs)] [border-top-right-radius:var(--radius-xs)] [transform-origin:bottom] animate-[crece_0.6s_calc(var(--orden)_*_45ms)_var(--ease-suave)_both] [&_b]:absolute [&_b]:[inset-inline:0px] [&_b]:-top-4 [&_b]:font-semibold [&_b]:text-[0.6875rem] [&_b]:text-suave ${_p(Math.max(3,l/a*100))} ${o[p]?.color??"bg-tenue"}`}><b>${l}</b></span>`)}
          </div>
          <span class="text-[0.6875rem] text-tenue">${i.label}</span>
        </div>`)}
    </div>
    <p class="flex flex-wrap gap-4 text-nota text-suave [&_span]:inline-flex [&_span]:items-center [&_span]:gap-1.5 [&_i]:w-2.5 [&_i]:h-2.5 [&_i]:rounded-full">${o.map(i=>t`<span key=${i.name}><i class=${i.color}></i>${i.name}</span>`)}</p>`}function St({part:e,total:o,label:r,detail:a,color:n="var(--accion)",size:i=96}){let s=o?Math.round(e/o*100):0;return t`<div class="flex items-center gap-3.5 [&_p]:mt-0.5 [&_p]:text-nota [&_svg]:shrink-0">
    <svg width=${i} height=${i} viewBox="0 0 100 100" role="img" aria-label=${`${r}: ${s} %`}>
      <circle cx="50" cy="50" r="41" fill="none" stroke="var(--accion-tenue)" stroke-width="8" />
      <circle class="animate-[dibuja_1s_0.1s_var(--ease-suave)_both]" cx="50" cy="50" r="41" fill="none" stroke=${n} stroke-width="8" stroke-linecap="round" pathLength="100" stroke-dasharray=${`${s} 100`} transform="rotate(-90 50 50)" />
      <text x="50" y="57.5" text-anchor="middle" font-size="21" font-weight="500" fill="var(--tinta)">${s}%</text>
    </svg>
    <div><b>${r}</b>${a?t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${a}</p>`:null}</div>
  </div>`}function yp({report:e,toServer:o}){let r=Cd(e.codigo);return t`<p class="text-nota text-suave">
    Servidor en marcha desde el ${ee(e.iniciado)}${r==="—"?"":`, con ${r}`}.
    ${o?t`<${H} to="/servidor">Ver el servidor<//>`:null}
  </p>`}var v_=14,h_=864e5,__={activo:{tone:"ok",label:"Activo"},"por-vencer":{tone:"warn",label:"Vence pronto"},vencido:{tone:"danger",label:"Vencido"},revocado:{tone:"neutral",label:"Revocado"}};function y_(e,o){if(!e.active)return"revocado";let r=Date.parse(e.expires)-o;return r<=0?"vencido":r<=v_*h_?"por-vencer":"activo"}function Jo({user:e,now:o=Date.now()}){let{tone:r,label:a}=__[y_(e,o)];return t`<${K} tone=${r} dot>${a}<//>`}function xp({tokens:e}){return t`<ul class="grid gap-1 p-0 list-none">
    ${e.map(o=>t`<li key=${o.user}>
        <${H} to=${`/usuarios/${o.user}`}>${o.user}<//> · ${o.name} · vence el ${ee(o.expires)} <${Jo} user=${{active:!0,expires:o.expires}} />
      </li>`)}
  </ul>`}function wp({files:e}){return t`<ul class="grid gap-1 p-0 list-none">
    ${e.map(o=>t`<li key=${o}><code class="wrap-anywhere">${o}</code></li>`)}
  </ul>`}function x_(e){let o=`${e.count} `;return e.text.startsWith(o)?{count:String(e.count),rest:e.text.slice(o.length)}:{rest:e.text}}var kp={vault:["salud","salud"],conocimiento:["verificacion","verificacion"],revision:["reloj","verificacion"],catalogo:["caja","proyectos"],propuestas:["propuestas","propuestas"],fuera_de_rama:["grafos","grafos"],sin_evidencia:["ojo","salud"],sin_verificar:["reloj","verificacion"],estancados:["reloj","documentos"],documentos:["documentos","documentos"],parecidas:["gemelas","entradas"],tokens:["llave","usuarios"],archivos:["servidor","servidor"],kit:["usuarios","usuarios"],grafos:["grafos","grafos"]};function w_(e){let{count:o,rest:r}=x_(e);return o?t`<span class="flex-none text-destacado font-bold tabular-nums text-end [min-width:2ch] group-[:first-child]/attention-task:text-grande">${o}</span> <span>${r}</span>`:r}function Ep({tasks:e,tokens:o,files:r,syncing:a,onSync:n}){return t`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="inicio-atencion">
    <${D} level=${2} id="inicio-atencion">Requiere su atención<//>
    ${e.length?t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${Y(e.length,"tarea espera","tareas esperan")}: empiece por la de arriba.</p>
            <ol class="grid p-0 list-none">
              ${e.map((i,s)=>t`<li key=${i.key} class=${`group/attention-task py-1.5 border-t border-linea animate-[llega_0.35s_calc(var(--orden,_0)_*_40ms)_var(--ease-suave)_both] first:mb-1 first:px-3 first:py-3 [&:not(:first-child)]:px-3 first:border-0 first:rounded-lg [&:nth-child(2)]:border-0 first:[background:linear-gradient(100deg,_var(--accion-tenue),_var(--superficie)_60%,_var(--compa))] ${kt(s)}`} data-seccion=${kp[i.key]?.[1]??"salud"}>
                  <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                    <span class="grid place-items-center self-start w-9 h-9 rounded-lg bg-accion-tenue text-accion shrink-0 group-[:first-child]/attention-task:bg-s1 group-[:first-child]/attention-task:text-marfil group-[&]/tiles-vivas:[grid-row:span_3_/_span_3]" aria-hidden="true"><${Le} name=${kp[i.key]?.[0]??"salud"} size=${17} /></span>
                    <span class="flex [flex:1_1_14rem] items-baseline gap-3 min-w-0 group-[:first-child]/attention-task:font-semibold">${w_(i)}</span>
                    ${i.to?t`<${H} to=${i.to} variant=${s?"secondary":"primary"}>${i.action}<//>`:n?t`<${_} variant="secondary" busy=${a} onClick=${n}>${i.action}<//>`:null}
                  </div>
                  ${i.key==="tokens"&&o.length?t`<details class="mt-1.5 text-nota [&>summary]:w-fit [&>summary]:text-accion"><summary>Ver cuáles</summary><${xp} tokens=${o} /></details>`:null}
                  ${i.key==="archivos"&&r.length?t`<details class="mt-1.5 text-nota [&>summary]:w-fit [&>summary]:text-accion"><summary>Ver cuáles</summary><${wp} files=${r} /></details>`:null}
                </li>`)}
            </ol>`:t`<p class="px-3 py-2 rounded-lg bg-ok-tenue font-medium text-ok">Nada espera a una persona.</p>`}
  </section>`}function Ct({checks:e,id:o="inicio-en-orden",lead:r="Estas comprobaciones no necesitan nada."}){return e.length?t`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby=${o}>
    <${D} level=${2} id=${o}>Todo en orden<//>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${r}</p>
    <ul class="grid gap-1 p-0 list-none [grid-template-columns:repeat(auto-fill,_minmax(min(14rem,_100%),_1fr))] group-[&]/dashboard-side:grid-cols-1 group-[&]/dashboard-side:text-nota">
      ${e.map(a=>t`<li key=${a.key} class="relative pl-5 text-suave [&::before]:absolute [&::before]:left-0.5 [&::before]:[content:var(--texto-visto)] [&::before]:font-bold [&::before]:text-ok">${a.text}</li>`)}
    </ul>
  </section>`:null}var k_={propuesta:"Revisar la propuesta",verificacion:"Verificar",estancado:"Retomarlo o descartarlo",sin_evidencia:"Completar su evidencia"};function Sp({items:e,links:o}){return e.length?t`<ul class="grid gap-1 p-0 list-none">
    ${e.map(r=>{let a=r.tipo==="propuesta"?`/propuestas/${r.id}`:`/entradas/${r.id}`;return t`<li key=${r.id}>
        <${K} tone=${r.vencido?"danger":"neutral"} dot=${r.vencido}>${r.vencido?"Venció el":"Vence el"} ${ce(r.vence_el)}<//>
        ${o?t`<${H} to=${a}>${r.id}<//>`:t`<code class="wrap-anywhere">${r.id}</code>`} · ${r.titulo}
        <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${k_[r.tipo]}${r.motivo?`. ${r.asignado_por}: ${r.motivo}`:""}</p>
      </li>`})}
  </ul>`:t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Nada asignado a usted.</p>`}function E_(e){return e.dias_vencida?`venció el ${ce(e.vence_el)}, hace ${e.dias_vencida===1?"1 día":`${e.dias_vencida} días`}`:`vence el ${ce(e.vence_el)}`}function At({reviews:e,empty:o,onKeep:r,busy:a=!1}){return e.length?t`<ul class="grid gap-1.5 p-0 m-0 list-none">
    ${e.map(n=>t`<li key=${n.user} class="flex flex-wrap items-baseline gap-x-2 gap-y-1 px-3 py-2 rounded-lg bg-hundido">
        <${H} to=${`/usuarios/${n.user}`}>${n.name}<//>
        <span class="text-nota text-suave">${n.user} · ${to(n.role)} · ${n.projects.includes("*")?"todos los proyectos":n.projects.join(", ")||"sin proyectos"}</span>
        <span class="text-nota ${n.dias_vencida>14?"text-error font-medium":"text-suave"} basis-full">La revisión ${E_(n)}.</span>
        ${r?t`<${_} variant="secondary" size="sm" busy=${a} onClick=${()=>r(n)}>Sigue igual<//>`:null}
      </li>`)}
  </ul>`:t`<p class="px-4 py-3 text-suave">${o}</p>`}function Gi({day:e,links:o}){return t`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="mi-dia-asignado">
    <${D} level=${2} id="mi-dia-asignado">Asignado a usted<//>
    <${Sp} items=${e.asignado} links=${o} />
  </section>`}function Cp(){let e=be(),o=R("/me/dia"),r=X(async n=>{await q.post(`/users/${n.user}/revision`,{decision:"sigue",rol:n.role,proyectos:n.projects}),j({kind:"ok",title:"Acceso confirmado",detail:`${n.name} sigue con el mismo rol y los mismos proyectos.`}),o.reload()}),a=se(e?.user.role??"","revisor");return t`<${J} help=${_e("/mi-dia")} title="Mi día" description="Lo que le toca hoy: lo asignado a usted, lo que le devolvieron y sus propuestas que esperan.">
    ${o.error?t`<${T} ...${o.error} onRetry=${o.reload} />`:null}
    ${o.data?t`<${Gi} day=${o.data} links=${a} />
            <${gt} returned=${o.data.devueltas} proposals=${o.data.propuestas} total=${o.data.propuestas.length} />
            ${o.data.accesos_por_revisar?.length?t`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave" aria-labelledby="mi-dia-accesos">
                    <${D} level=${2} id="mi-dia-accesos">Accesos por revisar<//>
                    <${At} reviews=${o.data.accesos_por_revisar} empty="No hay accesos por revisar." onKeep=${n=>r.run(n)} busy=${r.busy} />
                  </section>`:null}`:o.loading?t`<${U} label="Cargando su día" />`:null}
  <//>`}var Ap={fallido:{label:"Falló",tone:"danger"},sin_enviar:{label:"Sin enviar",tone:"warn"},construyendo:{label:"Construyendo",tone:"info"},en_cola:{label:"En cola",tone:"info"},construido:{label:"Al día",tone:"ok"}};function Bp(e){return Object.hasOwn(Ap,e)?Ap[e]:{label:e,tone:"neutral"}}function Ir(e,o){let r=e?.grafos.some(n=>n.estado==="en_cola"||n.estado==="construyendo")??!1,a=o?.en_curso?.some(n=>n.fase==="construir")??!1;return r||a||(o?.cola.length??0)>0}var Rp={encendido:{label:"Encendido",tone:"ok"},reiniciando:{label:"Reiniciándose",tone:"warn"},fallo:{label:"No arrancó",tone:"danger"},detenido:{label:"Detenido",tone:"neutral"}};function Op(e){return Object.hasOwn(Rp,e)?Rp[e]:{label:e,tone:"neutral"}}function Np(e){return e?.estado==="encendido"||e?.estado==="reiniciando"}var S_=6e4;function wo(e,o=Date.now()){if(!e)return"nunca";let r=Math.floor((o-Date.parse(e))/S_);if(r<1)return"hace un momento";if(r<60)return`hace ${r} min`;let a=Math.floor(r/60);if(a<24)return`hace ${a} h`;let n=Math.floor(a/24);return`hace ${n} ${n===1?"día":"días"}`}function Lt(e){let o=Math.round(e/1e3);if(o<60)return`${o} s`;let r=Math.round(o/60);if(r<60)return`${r} min`;let a=Math.floor(r/60),n=r%60;return n?`${a} h ${n} min`:`${a} h`}function qt(e,o=Date.now(),r){if(e.fase==="revisar")return"revisando GitLab";let a=Math.max(0,o-Date.parse(e.desde)),n=e.estimado_ms??r,i=[];return n!==void 0&&i.push(`la última vez tardó ${Lt(n)}`),e.carril==="pesado"&&i.push("pesado"),`construyendo${e.de_cero?" de cero":""} desde hace ${Lt(a)}${i.length?` (${i.join(", ")})`:""}`}var Tp={pedido:"pedido del panel",cambio:"cambió en GitLab",revision:"le toca revisar",programada:"reconstrucción de cero programada"};function Mp(e){return Object.hasOwn(Tp,e)?Tp[e]:e}function jp(e){let o=Math.min(e.pesados??e.paralelo,e.paralelo),r=e.ventana&&e.ventana.desde!==e.ventana.hasta?`, las pesadas solo de ${e.ventana.desde} a ${e.ventana.hasta}`:"";return`revisa cada repositorio cada ${e.intervaloMinutos} min; ${e.paralelo} a la vez, ${o} ${o===1?"pesado":"pesados"} (más de ${e.umbralPesadoMinutos??10} min); de cero cada ${e.reconstruirCadaDias} días desde las ${e.horaReconstruccion} h${r}`}function Qi(e){if(e===void 0)return"—";let o=["B","KB","MB","GB","TB"],r=e,a=0;for(;r>=1024&&a<o.length-1;)r/=1024,a+=1;return`${new Intl.NumberFormat("es",{maximumFractionDigits:a?1:0}).format(r)} ${o[a]}`}function zp(e,o=Date.now()){return e?e.estado==="ok"?{label:"Funciona",tone:"ok",detail:`GitLab respondió ${wo(e.en,o)}.`}:{label:"Falla",tone:"danger",detail:`Ningún repositorio respondió ${wo(e.en,o)}: revise la credencial o la red.`}:{label:"Sin datos",tone:"neutral",detail:"El constructor todavía no preguntó a GitLab."}}function Fp(e,o){return new Set(e.filter(r=>r.proyecto===o&&r.repo!=="_contratos"&&r.grafo).map(r=>r.repo)).size>=2}function Up(e,o,r=Date.now()){let{resumen:a}=e,n=[{key:"grafos",label:"Grafos de código",value:String(a.grafos),detail:a.mas_viejo?`el más viejo, enviado ${wo(a.mas_viejo.enviado_en,r)}`:"ninguno todavía",to:"/grafos",tone:"neutral"}];return a.sin_enviar&&n.push({key:"sin_enviar",label:"Grafos sin enviar",value:String(a.sin_enviar),detail:"su constructor no los envía",to:"/salud",tone:"warn"}),a.fallidos&&n.push({key:"fallidos",label:"Construcciones fallidas",value:String(a.fallidos),detail:"vea el error de cada una",to:"/grafos",tone:"danger"}),o?.sin_latido&&n.push({key:"sin_latido",label:"Constructor sin latido",value:o.latido?wo(o.latido,r):"nunca",detail:`sin informes en más de ${o.minutos_sin_latido} min`,to:"/grafos?pestana=constructor",tone:"danger"}),o?.credenciales?.rechazadas&&n.push({key:"credenciales_rechazadas",label:"Credenciales de GitLab rechazadas",value:String(o.credenciales.rechazadas),detail:"reemplace su token en Grafos",to:"/grafos?pestana=credenciales",tone:"danger"}),o?.credenciales?.por_vencer&&n.push({key:"credenciales_por_vencer",label:"Credenciales de GitLab por vencer",value:String(o.credenciales.por_vencer),detail:"vencen en 14 días o menos",to:"/grafos?pestana=credenciales",tone:"warn"}),n}function Vp(e,o=""){let r=[{key:"grafos",label:"Grafos"},{key:"impacto",label:"Impacto"},{key:"constructor",label:"Constructor"},...e?[{key:"credenciales",label:"Credenciales"}]:[]];return{tabs:r,opening:r.some(a=>a.key===o)?o:"grafos"}}function Hp(e){return{project:e.project,node:e.node.trim(),depth:Math.min(Math.max(Number(e.depth)||1,1),3)}}function Gp(e){return e.map((o,r)=>{let a=new Map;for(let n of o)a.set(n.relation,[...a.get(n.relation)??[],n]);return{nivel:r+1,cuantos:o.length,grupos:[...a].map(([n,i])=>({relation:n,items:i}))}})}function Kp(e,o){return`/grafos?${new URLSearchParams({pestana:"impacto",proyecto:e,nodo:o})}`}var Lp={rechazada:{label:"Rechazada",tone:"danger"},sin_respuesta:{label:"Sin respuesta",tone:"warn"},aceptada:{label:"Aceptada",tone:"ok"}};function Qp(e){return e===void 0?{label:"Sin usar todavía",tone:"neutral"}:Object.hasOwn(Lp,e)?Lp[e]:{label:e,tone:"neutral"}}var Dt={alcance:"",usuario:"oauth2",token:"",nota:"",vence_en:""},C_=/^https:\/\/[^\s/?#@]+\/(?:[^\s/?#]+\/?)*$/i;function Wp(e,{replacing:o=!1}={}){let r={};return!o&&!C_.test(e.alcance.trim())&&(r.alcance="La dirección de un grupo de GitLab, como https://gitlab.viamatica.com/murano1/muranov3-ia/"),/^[^\s]{1,500}$/.test(e.token.trim())||(r.token="Pegue el token, sin espacios (hasta 500 caracteres)."),e.usuario.trim()&&!/^[^\s:]{1,100}$/.test(e.usuario.trim())&&(r.usuario="Sin espacios ni dos puntos; con un token de acceso sirve oauth2."),e.vence_en&&!/^\d{4}-\d{2}-\d{2}$/.test(e.vence_en)&&(r.vence_en="Una fecha (AAAA-MM-DD)."),e.nota.trim().length>200&&(r.nota="Hasta 200 caracteres."),r}function Yp(e){return{alcance:e.alcance.trim(),token:e.token.trim(),...e.usuario.trim()?{usuario:e.usuario.trim()}:{},...e.nota.trim()?{nota:e.nota.trim()}:{},...e.vence_en?{vence_en:e.vence_en}:{}}}function Xp(e){return{token:e.token.trim(),usuario:e.usuario.trim()||"oauth2",nota:e.nota.trim()||null,vence_en:e.vence_en||null}}var ga={"node-ts":"Node y TypeScript","node-ts-vendor":"Node y TypeScript, con vendor propio",angular:"Angular",gateway:"Gateway",php:"PHP con Zend Framework 1 (Murano V2 y V1)",personalizado:"Personalizado: solo las exclusiones extra"},A_=/^(?!\/)(?!.*(?:\.\.|\/\/|@\{))(?!.*[/.]$)[^\s~^:?*[\\\p{Cc}]{1,250}$/u,Pp=200;function Wi(e){return e.split(`
`).map(o=>o.trim()).filter(Boolean)}function Jp(e){return e.map(o=>({repositorio:o.repositorio,configurado:o.configurado,activo:o.activo,rama:o.rama??"",rama_efectiva:o.rama_efectiva,perfil:o.perfil??o.perfil_sugerido??"node-ts",excluir:(o.excluir??[]).join(`
`)}))}function Zp(e){let o={};return e.forEach((r,a)=>{let n={},i=r.rama.trim();i&&!A_.test(i)&&(n.rama="Escriba una rama válida para git, sin espacios ni «..», como development.");let s=Wi(r.excluir);(s.length>Pp||s.some(l=>l.length>300))&&(n.excluir=`Hasta ${Pp} líneas de hasta 300 caracteres.`),Object.keys(n).length&&(o[a]=n)}),o}function R_(e){let o=e.rama.trim(),r=Wi(e.excluir);return{activo:e.activo,...o?{rama:o}:{},perfil:e.perfil,...r.length?{excluir:r}:{}}}function eu(e,o,r){let a={};for(let n of e)(n.configurado||n.activo)&&(a[n.repositorio]=R_(n));return{repos:a,...o?{contratos:o}:{},...r?{revision:r}:{}}}var It={periodica:"Cada cierto tiempo",a_pedido:"Solo cuando se pide desde el panel"};function Bt(e){return{modo:e?.modo??"periodica",minutos:e?.minutos!==void 0?String(e.minutos):""}}function Ot(e){let o=e.minutos.trim();if(e.modo==="periodica"&&o&&!/^\d{1,4}$/.test(o))return"Un número de minutos, de 1 a 1440, o vacío para el del constructor.";if(e.modo==="periodica"&&o&&(Number(o)<1||Number(o)>1440))return"De 1 a 1440 minutos."}function Nt(e){let o=e.minutos.trim();return e.modo==="periodica"&&o?{modo:"periodica",minutos:Number(o)}:{modo:e.modo}}function ou(e){return{intervaloMinutos:String(e.intervaloMinutos),paralelo:String(e.paralelo),pesados:String(e.pesados??1),umbralPesadoMinutos:String(e.umbralPesadoMinutos??10),ventana_desde:e.ventana?.desde??"20:00",ventana_hasta:e.ventana?.hasta??"06:00",reconstruirCadaDias:String(e.reconstruirCadaDias),horaReconstruccion:String(e.horaReconstruccion)}}var T_={intervaloMinutos:[1,1440,"Cada cuántos minutos, de 1 a 1440."],paralelo:[1,16,"Cuántos a la vez, de 1 a 16."],pesados:[1,16,"Cuántos pesados a la vez, de 1 a 16."],umbralPesadoMinutos:[1,600,"Minutos, de 1 a 600."],reconstruirCadaDias:[1,365,"Días, de 1 a 365."],horaReconstruccion:[0,23,"Una hora, de 0 a 23."]},qp=/^(?:[01]\d|2[0-3]):[0-5]\d$/;function ru(e){let o={};for(let[r,[a,n,i]]of Object.entries(T_)){let s=e[r].trim();(!/^\d{1,4}$/.test(s)||Number(s)<a||Number(s)>n)&&(o[r]=i)}return!o.pesados&&!o.paralelo&&Number(e.pesados)>Number(e.paralelo)&&(o.pesados="No más que los que trabajan a la vez."),qp.test(e.ventana_desde)||(o.ventana_desde="Una hora HH:MM, como 20:00."),qp.test(e.ventana_hasta)||(o.ventana_hasta="Una hora HH:MM, como 06:00."),o}function au(e){return{intervaloMinutos:Number(e.intervaloMinutos),paralelo:Number(e.paralelo),pesados:Number(e.pesados),umbralPesadoMinutos:Number(e.umbralPesadoMinutos),ventana:{desde:e.ventana_desde,hasta:e.ventana_hasta},reconstruirCadaDias:Number(e.reconstruirCadaDias),horaReconstruccion:Number(e.horaReconstruccion)}}function tu(e,o){let r={};for(let a of e)!a.configurado||!a.perfil||(r[a.repositorio]={activo:a.activo,...a.rama?{rama:a.rama}:{},perfil:a.perfil,...a.excluir?.length?{excluir:a.excluir}:{}});return{repos:r,contratos:o}}function Ki(e){return Object.entries(e??{}).map(([o,r])=>`${o} = ${r}`).join(`
`)}var Dp=e=>(e??[]).join(", ");function nu(e){return{servicios:Ki(e.servicios),anclas:Ki(e.anclas),variables_repo:e.variables?.repo??"",variables_archivo:e.variables?.archivo??"",variables_patron:e.variables?.patron??"",consumidores_carpeta:e.consumidores?.carpeta??"",consumidores_extensiones:Dp(e.consumidores?.extensiones),consumidores_excluir:Dp(e.consumidores?.excluir),gateway_repo:e.gateway?.repo??"",gateway_archivo:e.gateway?.archivo??"",gateway_ruta:e.gateway?.ruta??"",gateway_entrada:e.gateway?.entrada??"",proxy_repo:e.proxy?.repo??"",proxy_archivo:e.proxy?.archivo??"",proxy_claves:Ki(e.proxy?.claves)}}var Rt=/^[a-z0-9][a-z0-9._-]{0,99}$/,L_=/^[a-z0-9][a-z0-9-]{0,99}$/,P_=/^\/[A-Za-z0-9._~/-]{0,99}$/,q_=/^\.[a-z0-9]{1,10}$/;function Ip(e){return e.length<=300&&!e.startsWith("/")&&!/[\\:\p{Cc}]/u.test(e)&&e.split("/").every(o=>o!==""&&o!=="."&&o!=="..")}function Tt(e,o,r){let a={};for(let n of Wi(e)){let i=n.indexOf("="),s=n.slice(0,i).trim(),l=n.slice(i+1).trim();if(i<1||!o(s)||!r(l))return{problem:n};a[s]=l}return{map:a}}function Pt(e){return e.split(",").map(o=>o.trim()).filter(Boolean)}function iu(e){let o={},r=Tt(e.servicios,c=>L_.test(c),c=>Rt.test(c));"problem"in r&&(o.servicios=`«${r.problem}»: escriba servicio = repositorio, en minúsculas.`);let a=Tt(e.anclas,c=>Rt.test(c),Ip);"problem"in a&&(o.anclas=`«${a.problem}»: escriba repositorio = ruta/del/archivo.ts, dentro del repositorio.`);let n=Tt(e.proxy_claves,c=>P_.test(c),c=>Rt.test(c));"problem"in n&&(o.proxy_claves=`«${n.problem}»: escriba /ruta = repositorio.`);for(let c of["variables_repo","gateway_repo","proxy_repo"])e[c].trim()&&!Rt.test(e[c].trim())&&(o[c]="El nombre del repositorio, en minúsculas.");for(let c of["variables_archivo","consumidores_carpeta","gateway_archivo","gateway_entrada","proxy_archivo"])e[c].trim()&&!Ip(e[c].trim())&&(o[c]="Una ruta relativa dentro del repositorio, con «/», sin «..».");e.variables_archivo.trim()&&!e.variables_archivo.includes("<repo>")&&(o.variables_archivo="Debe incluir <repo>, como ms-<repo>.env.");let i=e.variables_patron.trim();if(i)try{"servicio"in(new RegExp(`${i}|`).exec("")?.groups??{})||(o.variables_patron="Debe tener el grupo (?<servicio>…).")}catch{o.variables_patron="Una expresión regular válida, con el grupo (?<servicio>…)."}let s=e.gateway_ruta.trim();s&&s.split("<servicio>").length!==2&&(o.gateway_ruta="Debe incluir <servicio> una vez, como /api/<servicio>/*.");let l=Pt(e.consumidores_extensiones);e.consumidores_extensiones.trim()&&(l.length>10||!l.every(c=>q_.test(c)))&&(o.consumidores_extensiones="Hasta 10 extensiones separadas por comas, como .ts, .js.");let p=Pt(e.consumidores_excluir);return(p.length>20||p.some(c=>c.length>60))&&(o.consumidores_excluir="Hasta 20 patrones separados por comas."),o}function su(e){let o=i=>{let s=Tt(i,()=>!0,()=>!0);return"map"in s&&Object.keys(s.map).length?s.map:void 0},r=i=>{let s=Object.fromEntries(Object.entries(i).filter(([,l])=>Array.isArray(l)?l.length:l));return Object.keys(s).length?s:void 0},a=i=>i.trim()||void 0,n={servicios:o(e.servicios),variables:r({repo:a(e.variables_repo),archivo:a(e.variables_archivo),patron:a(e.variables_patron)}),consumidores:r({carpeta:a(e.consumidores_carpeta),extensiones:Pt(e.consumidores_extensiones),excluir:Pt(e.consumidores_excluir)}),anclas:o(e.anclas),gateway:r({repo:a(e.gateway_repo),archivo:a(e.gateway_archivo),ruta:a(e.gateway_ruta),entrada:a(e.gateway_entrada)}),proxy:r({repo:a(e.proxy_repo),archivo:a(e.proxy_archivo),claves:o(e.proxy_claves)})};return Object.fromEntries(Object.entries(n).filter(([,i])=>i!==void 0))}var D_={variables:"los archivos de variables",consumidores:"el código que usa las variables",gateway:"las rutas del gateway",proxy:"el proxy del front"},I_="/graphs/contracts/preview";function lu(e,o){let r={preview:void 0,failure:null,asking:!1},a,n,i=0,s=c=>{r={...r,...c},o(r)},l=c=>{let d=++i;s({asking:!0}),e(I_,c).then(u=>{d===i&&s({preview:u,failure:null,asking:!1})},u=>{d===i&&s({failure:u,asking:!1})})},p=()=>{clearTimeout(a),i++};return{ask(c,d){p(),n=c,a=setTimeout(()=>l(c),d)},retry(){n&&(p(),l(n))},stop(){p(),r.asking&&s({asking:!1})}}}function du(e){return e.length?`Cambió de dónde se leen ${e.map(r=>D_[r]??r).join(", ")}: la vista previa usa lo que el constructor leyó antes, y el resultado nuevo llega con su próximo ciclo después de guardar.`:void 0}function cu({overview:e,builder:o,now:r}){return t`<div class="group/tiles-vivas grid gap-2.5 overflow-visible border-linea border-0 rounded-none bg-transparent shadow-none">
    ${Up(e,o,r).map(a=>t`<${Be} icon=${a.key==="grafos"?"grafos":"alerta"} section=${a.key==="grafos"?"grafos":"salud"} key=${a.key} label=${a.label} value=${a.value} hint=${a.detail} tone=${a.tone} to=${a.to} />`)}
  </div>`}function pu({graphs:e,builder:o,now:r}){let a=e.error??o.error,n=e.error?"No se pudieron leer los grafos de código.":"No se pudo leer el estado del constructor de grafos.",i=()=>{e.error&&e.reload(),o.error&&o.reload()};return t`${a?t`<${T} ...${a} detail=${[n,a.detail].filter(Boolean).join(" ")} onRetry=${i} />`:null}
    ${e.data?t`<${cu} overview=${e.data} builder=${o.data} now=${r} />`:null}`}var B_={verificadas_pct:"% de conocimiento verificado",cola_dias_max:"Días máximos en la cola",leyeron_semana:"Personas que leyeron en la semana",sin_resultado_semana:"Búsquedas sin resultado en la semana"};function uu(e){let o=e.comparacion===">="?"≥":"≤";return`${B_[e.clave]??e.clave} ${o} ${e.valor}: hoy ${e.actual??"sin dato"}`}function mu(e){return`/indicadores/informe?mes=${e}&guardado=1`}function fu(e,o){return o?`/indicators/reports/${e}`:`/indicators/report?mes=${e}`}function gu(e){let o=new URLSearchParams;e.desde&&o.set("desde",e.desde),e.hasta&&o.set("hasta",e.hasta),e.proyecto&&o.set("project",e.proyecto.trim().toUpperCase());let r=o.toString();return r?`/indicators?${r}`:"/indicators"}function Mt(e){let o=new Date(e.getFullYear(),e.getMonth()-1,1);return`${o.getFullYear()}-${String(o.getMonth()+1).padStart(2,"0")}`}function gr(e,o=""){if(e==null)return"—";if(typeof e=="object")return`Sin dato (llega con ${e.spec})`;let r=Number.isInteger(e)?e:Math.round(e*10)/10;return o?`${r} ${o}`:String(r)}function $u(e){return"sin_dato"in e?gr(e):Fo(e.comprobados,e.resueltos)}function Fo(e,o){return o?`${e} de ${o} (${Math.round(e/o*100)} %)`:`${e} de ${o}`}function bu(e){let o=e.util??0,r=e.incorrecta??0,a=e.desactualizada??0;return`${o} ${o===1?"útil":"útiles"}, ${r} ${r===1?"incorrecta":"incorrectas"}, ${a} ${a===1?"desactualizada":"desactualizadas"}`}function O_(e){let o=e.curacion.segundos_entre_veredictos,r=gr(o,"s");return e.curacion.apurado?t`<${K} tone="danger" dot=${!0}>${r}: apurado<//>`:r}var N_=[{key:"semana",label:"Semana",nowrap:!0,render:e=>`Desde el ${ce(e.semana)}`},{key:"escribieron",label:"Escribieron",render:e=>String(e.adopcion.escribieron)},{key:"leyeron",label:"Leyeron",render:e=>String(e.adopcion.leyeron)},{key:"conocimiento",label:"Conocimiento nuevo",render:e=>String(e.adopcion.entradas_conocimiento)},{key:"veredictos",label:"Veredictos",render:e=>`${e.curacion.veredictos} (${e.curacion.devueltas} devueltas)`},{key:"ritmo",label:"Entre veredictos",nowrap:!0,render:O_},{key:"uso",label:"Búsquedas, lecturas y grafos",render:e=>`${e.uso.busquedas} · ${e.uso.lecturas} · ${e.uso.consultas_grafos}`},{key:"reportes",label:"Reportes",render:e=>bu(e.uso.reportes)}],jt=[{name:"Entradas nuevas",color:"bg-brillo"},{name:"Veredictos",color:"bg-marca"}],M_=new Intl.DateTimeFormat("es",{day:"numeric",month:"short"});function zt(e){return{key:e.semana,label:M_.format(new Date(`${e.semana}T12:00:00`)),values:[e.adopcion.entradas_conocimiento,e.curacion.veredictos]}}function Ft({weeks:e}){let o=e.flatMap(r=>Object.entries(r.curacion.por_revisor??{}).map(([a,n])=>({week:r.semana,reviewer:a,...n})));return t`<${le}
      caption="Por semana"
      columns=${N_}
      rows=${e}
      rowKey=${r=>r.semana}
      empty="No hay semanas en ese rango."
    />
    ${o.length?t`<${le}
            caption="Veredictos por revisor"
            columns=${[{key:"semana",label:"Semana",nowrap:!0,render:r=>ce(r.week)},{key:"revisor",label:"Revisor",render:r=>r.reviewer},{key:"veredictos",label:"Veredictos",render:r=>String(r.veredictos)},{key:"ritmo",label:"Entre veredictos (mediana)",render:r=>gr(r.segundos_entre_veredictos,"s")}]}
            rows=${o}
            rowKey=${r=>`${r.week}:${r.reviewer}`}
            empty=""
          />`:null}`}function vu({sessions:e}){return e.length?t`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="inicio-sesiones">
    <${D} level=${2} id="inicio-sesiones">Sesiones de las últimas 24 horas<//>
    <ul class="grid gap-2.5 p-0 list-none [&_li]:flex [&_li]:items-center [&_li]:gap-2.5">
      ${e.map(o=>t`<li key=${`${o.desde}-${o.usuario}-${o.direccion}`}>
          <${Yo} name=${o.usuario} size="sm" /><span><${H} to=${`/usuarios/${o.usuario}`}>${o.usuario}<//> (${to(o.rol)}) <span class="block text-nota text-tenue">${ee(o.desde)}, desde <code class="wrap-anywhere">${o.direccion||"dirección desconocida"}</code></span></span>
        </li>`)}
    </ul>
  </section>`:null}function hu({notices:e,missing:o=[]}){return!e.length&&!o.length?null:t`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status">
    ${e.length?t`<p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Avisos de seguridad de la última semana</p>
            <ul class="mt-0.5 text-nota">
              ${e.map(r=>t`<li key=${`${r.en}-${r.texto}`}>${r.texto}, ${ee(r.en)}</li>`)}
            </ul>`:null}
    ${o.length?t`<p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Sin segundo factor, con el panel en la red</p>
            <p class="mt-0.5 text-nota">
              ${o.map(({usuario:r,rol:a})=>`${r} (${to(a)})`).join(", ")}: no entran al panel desde su PC hasta
              activarlo desde el propio servidor.
            </p>`:null}
  </div>`}function _u({problems:e,warnings:o}){return t`${e.length?t`<div class="group/banner-error px-3.5 py-2.5 rounded-lg bg-error-tenue" role="alert">
          <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">${e.length===1?"El servidor tiene un problema":`El servidor tiene ${e.length} problemas`}</p>
          <ul class="mt-0.5 pl-5 list-disc text-nota">
            ${e.map(r=>t`<li key=${r}>${r}</li>`)}
          </ul>
        </div>`:null}
  ${o.length?t`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status">
          <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Avisos del servidor</p>
          <ul class="mt-0.5 pl-5 list-disc text-nota">
            ${o.map(r=>t`<li key=${r}>${r}</li>`)}
          </ul>
        </div>`:null}`}function Br(e,o){return e?o:"ok"}function yu({report:e}){let o=e.problemas_de_carga.length;return t`<div class="group/tiles-vivas grid grid-cols-2 gap-2.5 overflow-visible border-linea border-0 rounded-none bg-transparent [grid-template-columns:repeat(auto-fill,_minmax(max(10rem,_25%),_1fr))] shadow-none @min-[40rem]:grid-cols-4 [&:has(>_:only-child)]:w-fit [&:has(>_:only-child)]:[grid-template-columns:minmax(12rem,_max-content)]">
    <${Be} label="Entradas" icon="entradas" section="entradas" value=${e.entradas} />
    <${Be} label="Propuestas pendientes" icon="propuestas" section="propuestas" value=${e.propuestas_pendientes} tone=${Br(e.propuestas_pendientes,"warn")} to="/propuestas" />
    <${Be}
      label="Conocimiento por verificar" icon="verificacion" section="verificacion"
      value=${e.conocimiento_por_verificar??e.pendientes_de_verificacion}
      tone=${Br(e.conocimiento_por_verificar??e.pendientes_de_verificacion,"warn")}
      hint="Se abre y se verifica de a una entrada."
      to="/verificacion"
    />
    <${Be}
      label="Catálogo por aceptar" icon="caja" section="proyectos"
      value=${e.catalogo_por_aceptar??0}
      hint="Proyectos, módulos, opciones y documentos: se aceptan por grupo."
      to="/verificacion"
    />
    <${Be}
      label="Resueltos sin verificar" icon="reloj" section="documentos"
      value=${e.resueltos_sin_verificar}
      tone=${Br(e.resueltos_sin_verificar,"warn")}
      hint=${e.resueltos_sin_verificar?"Hace más de 14 días; la cola los muestra con los demás resueltos.":void 0}
      to="/verificacion?estado=resuelto"
    />
    <${Be}
      label="Resueltos sin evidencia" icon="ojo" section="salud"
      value=${e.resueltos_sin_evidencia}
      tone=${Br(e.resueltos_sin_evidencia,"warn")}
      to=${e.resueltos_sin_evidencia?"/salud":void 0}
    />
    <${Be}
      label="Ediciones sin confirmar" icon="servidor" section="servidor"
      value=${e.cambios_sin_commit}
      tone=${Br(e.cambios_sin_commit,"warn")}
      hint=${e.cambios_sin_commit?"Se confirman solas tras el período de calma, o ya con «Sincronizar».":void 0}
    />
    <${Be} label="Notas que no cargaron" icon="alerta" section="usuarios" value=${o} tone=${Br(o,"danger")} to=${o?"/salud":void 0} />
  </div>`}function Ue(e,o,r,a,n){return{key:o,label:r,help:a,kind:e,count:n.length,findings:n}}function Xi(e){return[...Q_(e),Ue("problem","problemas_de_carga","Notas que no se pudieron cargar","El servidor no las sirve hasta que se corrijan.",e.problemas_de_carga.map(o=>({paths:[o.path],detail:o.message,actions:[{kind:"editar",label:"Corregir el texto",ruta:o.path}]}))),Ue("problem","ids_duplicados","IDs repetidos","El mismo ID está en más de un archivo: abrir o editar esa entrada por su ID falla hasta que quede uno solo.",e.ids_duplicados.map(o=>({refs:[o.id],paths:o.paths,actions:o.paths.map(r=>({kind:"reparar",label:`Conservar el ID en ${Yi(r)}`,body:{tipo:"id_repetido",conserva:r,otra:o.paths.find(a=>a!==r)},confirm:`${Yi(r)} conserva ${o.id} y los enlaces que ya lo nombran; la otra copia recibe un ID nuevo.`}))}))),Ue("problem","enlaces_rotos","Enlaces rotos","Enlaces que no llevan a ninguna nota del vault: elija a qué entrada llevan, o quítelos y quede su texto. La nota se corrige sin abrirla.",e.enlaces_rotos.flatMap(o=>o.enlaces.map(r=>({refs:[o.id],detail:`[[${r}]]`,actions:[{kind:"enlace",label:"Elegir el destino",id:o.id,enlace:r},{kind:"reparar",label:"Quitar el enlace",body:{tipo:"enlace_roto",id:o.id,enlace:r,accion:"quitar"},confirm:`El enlace [[${r}]] sale de ${o.id} y queda su texto.`}]})))),Ue("problem","metadatos","Notas que no cumplen las reglas","Frontmatter, ID, nombre del archivo o cuerpo fuera de las reglas del vault; incluye posibles secretos, marcadores de conflicto y notas demasiado grandes. Un campo se corrige solo; el texto, en su editor.",e.metadatos.map(o=>({refs:[o.id],detail:o.problemas.map(r=>`${r.field}: ${r.message}`).join("; "),actions:U_(o)}))),Ue("problem","adjuntos_sin_ficha","Adjuntos sin ficha","Archivos adjuntos que ninguna ficha DOC describe.",e.adjuntos_sin_ficha.map(o=>({paths:[o],actions:[{kind:"reparar",label:"Registrarlo como documento",body:{tipo:"adjunto_sin_ficha",ruta:o,accion:"registrar"}},{kind:"reparar",label:"Quitar el archivo",body:{tipo:"adjunto_sin_ficha",ruta:o,accion:"quitar"},confirm:`${Yi(o)} sale del vault; queda en el historial.`}]}))),Ue("problem","documentos_sin_archivo","Documentos sin archivo","Fichas DOC cuyo archivo falta en el vault.",e.documentos_sin_archivo.map(o=>({refs:[o],actions:[{kind:"subir",label:"Subir el archivo",id:o},{kind:"reparar",label:"Archivar la ficha",body:{tipo:"documento_sin_archivo",id:o,accion:"archivar"},confirm:`${o} queda archivado: deja de ofrecerse, y se puede volver a poner vigente.`}]}))),Ue("problem","documentos_modificados","Documentos modificados","El archivo ya no coincide con la huella SHA-256 que se registró al subirlo.",e.documentos_modificados.map(o=>({refs:[o],actions:[{kind:"reparar",label:"Aceptarlo como versión nueva",body:{tipo:"documento_modificado",id:o,accion:"aceptar"},confirm:`El archivo como está ahora pasa a ser la versión siguiente de ${o}, si pasa el control de una subida.`},{kind:"reparar",label:"Volver al archivo registrado",body:{tipo:"documento_modificado",id:o,accion:"volver"},confirm:`El archivo de ${o} vuelve al que registró su ficha; el cambiado queda en el historial.`}]}))),Ue("warning","contenido_duplicado","Contenido duplicado","Entradas con el mismo texto: puede ser una copia, o no. Es un aviso y no cuenta como problema.",e.contenido_duplicado.map(o=>({refs:o,actions:xu(o[0]??"",o[1]??"","tienen el mismo texto")}))),Ue("warning","entradas_parecidas","Entradas que se parecen","Fixes o funcionalidades de un mismo proyecto o de proyectos hermanos con la misma incidencia o commits en común, y que ninguna nombra a la otra: puede ser el mismo trabajo registrado dos veces, o no. Es un aviso y no cuenta como problema.",(e.entradas_parecidas??[]).map(o=>({refs:[o.a,o.b],detail:G_(o),actions:xu(o.a,o.b,"se parecen")}))),Ue("pending","propuestas_pendientes","Propuestas pendientes","Esperan la revisión de otra persona con rol de revisor o administrador.",e.propuestas_pendientes.map(o=>({refs:[o],actions:[{kind:"abrir",label:"Revisar",to:`/propuestas/${o}`}]}))),Ue("pending","resueltos_sin_evidencia","Resueltos sin evidencia","Fixes y funcionalidades declarados resueltos sin ningún commit: quien los registró debe completar repositorio, rama y commits, o reabrirlos.",e.resueltos_sin_evidencia.map(o=>({refs:[o],actions:[{kind:"devolver",label:"Devolver al autor",id:o,motivo:j_},{kind:"evidencia",label:"Completar la evidencia",id:o},{kind:"asignar",label:"Asignar",id:o,para:"autor"}]}))),Ue("pending","resueltos_sin_verificar","Resueltos sin verificar hace más de 14 días","Cambios resueltos que todavía esperan a QA o a un revisor, contados desde la fecha de resolución (o la última actualización, si no la tienen).",e.resueltos_sin_verificar.map(o=>({refs:[o],actions:[{kind:"abrir",label:"Verificar",to:V_(o)}]}))),Ue("pending","cambios_estancados","Cambios estancados","Reportados o en análisis sin ninguna actualización en más de 90 días: conviene retomarlos o descartarlos con motivo. Nada cambia solo.",e.cambios_estancados.map(o=>({refs:[o],actions:[{kind:"devolver",label:"Pedir una actualización",id:o,motivo:z_},{kind:"descartar",label:"Descartar",id:o},{kind:"asignar",label:"Asignar",id:o,para:"autor"}]}))),Ue("pending","vencidos","Asignados vencidos","Lo asignado a una persona cuyo plazo pasó: se ve en rojo en las colas y en «Mi día», y ya se avisó a quien lo tiene y al titular del proyecto. Reasígnelo si esa persona no puede.",(e.vencidos??[]).map(o=>({refs:[o],actions:[{kind:"asignar",label:"Reasignar",id:o,para:"revision"}]}))),Ue("pending","documentos_para_revisar","Documentos para revisar","Llegó el día en que su ficha pide revisarlos de nuevo: quien los mantiene al día los revisa y pone la fecha siguiente, o sube una versión nueva.",(e.documentos_para_revisar??[]).map(o=>({refs:[o],actions:[{kind:"abrir",label:"Abrir el documento",to:`/documentos/${o}`}]}))),Ue("problem","accesos_sin_revisar","Accesos sin revisar","Cuentas activas cuya revisión del acceso venció hace más de 14 días (SC-2026-055): quien responde por su acceso, o un administrador de sus proyectos, confirma que siguen igual, las cambia o las revoca.",(e.accesos_sin_revisar??[]).map(o=>({detail:o,actions:[{kind:"abrir",label:"Revisar el acceso",to:`/usuarios/${encodeURIComponent(o)}`}]}))),Ue("warning","ruta_con_elementos_no_vigentes","Rutas de inducción con elementos que ya no valen","Proyectos cuya ruta «Para empezar» lleva una entrada retirada, archivada o eliminada (SC-2026-061): un revisor del proyecto la cambia por la vigente.",(e.ruta_con_elementos_no_vigentes??[]).map(o=>({refs:o.elementos,detail:o.proyecto,actions:[{kind:"abrir",label:"Cambiar la ruta",to:`/proyectos/${encodeURIComponent(o.proyecto)}`}]}))),Ue("warning","mapa_viejo","Mapas de la base sin importar","Proyectos cuyo mapa de la base no se importa hace más de los días configurados (dbMap.staleDays, 90): se extrae con kb bd extraer y se importa en Proyecto → Base de datos (SC-2026-067).",(e.mapa_viejo??[]).map(o=>({detail:`${o.proyecto}: importado el ${o.importado_en}, hace ${o.dias} días`,actions:[{kind:"abrir",label:"Ir a la base de datos",to:`/proyectos/${encodeURIComponent(o.proyecto)}`}]}))),Ue("problem","integraciones_sin_entrada","Integraciones sin entrada","Integraciones de una rama de cambio a la rama principal cuyo autor no tiene cuenta (SC-2026-060): asígnelas a quien las hizo, que completa su borrador, o descártelas.",(e.integraciones_sin_entrada??[]).map(o=>({detail:`${o.proyecto}: ${o.titulo} (${o.rama_origen||"sin rama"}, ${o.autor_correo||"sin correo"})`,actions:[{kind:"abrir",label:"Asignar o descartar",to:"/integraciones"}]}))),Ue("warning","integraciones_sin_acceso","Integraciones sin revisar","Repositorios cuya última vuelta de integraciones no llegó a GitLab o encontró el constructor detenido: la próxima vuelta sigue desde donde quedó.",(e.integraciones_sin_acceso??[]).map(o=>({detail:`${o.proyecto}: ${o.repositorio} (${o.motivo})`,actions:[{kind:"abrir",label:"Ver los grafos del proyecto",to:`/proyectos/${encodeURIComponent(o.proyecto)}`}]}))),Ue("warning","grafos_desactualizados","Grafos de código sin enviar","Grafos que su constructor no envía hace más de los días configurados (graphs.staleAfterDays): puede haberse detenido. Es un aviso y no cuenta como problema.",e.grafos_desactualizados.map(o=>({detail:o,actions:H_(o)}))),{key:"pendientes_de_verificacion",label:"Pendientes de verificación",help:"Entradas que un revisor todavía no marcó como verificadas.",kind:"pending",count:e.pendientes_de_verificacion,findings:e.pendientes_de_verificacion?[{detail:`${e.pendientes_de_verificacion} ${e.pendientes_de_verificacion===1?"entrada espera":"entradas esperan"} un veredicto.`,actions:[{kind:"abrir",label:"Ir a la cola",to:"/verificacion"}]}]:[]}]}var j_="Está resuelto sin evidencia: complete el repositorio, la rama y los commits que lo contienen, o vuelva a abrirlo.",z_="Lleva más de 90 días sin cambios: actualícelo con lo que se sabe hoy, o descártelo con su motivo.",F_=new Set(["id","tipo","cuerpo","contenido","(raíz)"]);function U_(e){let o=new Map,r=!1;for(let n of e.problemas){let i=n.field.split(".")[0]??n.field;if(F_.has(i)){r=!0;continue}let s=/opciones: (.+)$/.exec(n.message)?.[1]?.split(", ");o.set(i,s??o.get(i))}let a=[...o].map(([n,i])=>({kind:"campo",label:`Corregir ${n}`,id:e.id,campo:n,...i?{opciones:i}:{}}));return r&&a.push(e.ruta?{kind:"editar",label:"Corregir el texto",ruta:e.ruta}:{kind:"abrir",label:"Abrir la entrada",to:`/entradas/${e.id}`}),a}function xu(e,o,r){return[{kind:"reparar",label:"Relacionarlas",body:{tipo:r==="se parecen"?"entradas_parecidas":"contenido_duplicado",a:e,b:o,accion:"relacionar"},confirm:`${e} y ${o} se nombran en «relacionados»; las dos siguen vigentes.`},{kind:"abrir",label:`Retirar ${e} a favor de ${o}`,to:wu(e,o)},{kind:"abrir",label:`Retirar ${o} a favor de ${e}`,to:wu(o,e)}]}function V_(e){return`/entradas/${e}?${new URLSearchParams({veredicto:"1"})}`}function H_(e){let o=/^([A-Z0-9]{2,8})\/([^@]+)@/.exec(e);return o?[{kind:"pedir",label:"Reconstruir ahora",path:"/graphs/rebuild",body:{project:o[1],repositorio:o[2]},done:`El constructor reconstruye ${o[2]} en su próximo ciclo.`}]:[]}function G_(e){return[e.incidencia?.length?`${e.incidencia.length===1?"Incidencia":"Incidencias"} ${e.incidencia.join(", ")}`:"",e.commits?.length?`${e.commits.length===1?"commit":"commits"} ${e.commits.map(o=>o.slice(0,8)).join(", ")} en común`:""].filter(Boolean).join("; ")}function wu(e,o){return`/entradas/${e}?${new URLSearchParams({retirar_a_favor_de:o})}`}function Yi(e){return e.slice(e.lastIndexOf("/")+1)}var K_="el vault no admite escrituras";function ku(e){return typeof e=="string"?{codigo:e.startsWith(K_)?"vault_bloqueado":"",texto:e}:e}function Eu(e){if(!e)return[];if(e.startsWith("usuario:")){let r=e.slice(8);return[{kind:"abrir",label:`Ver a ${r}`,to:`/usuarios/${encodeURIComponent(r)}`}]}let o={sincronizar:{kind:"pedir",label:"Sincronizar ahora",path:"/vault/sync",body:{},done:"Las ediciones manuales quedaron confirmadas."},respaldar:{kind:"pedir",label:"Respaldar ahora",path:"/backups",body:{},done:"El respaldo está en curso; aparece en Sistema → Servidor → Respaldo cuando termina.",confirm:"El servidor hace un respaldo cifrado ahora, como el diario."},respaldo:{kind:"abrir",label:"Ir al respaldo",to:"/servidor?pestana=respaldo"},certificado:{kind:"abrir",label:"Cambiar el certificado",to:"/servidor?pestana=configuracion"},clave_respaldo:{kind:"abrir",label:"Ir a la clave del respaldo",to:"/servidor?pestana=estado"},auditoria:{kind:"abrir",label:"Comprobar la auditoría",to:"/auditoria"},usuarios:{kind:"abrir",label:"Ver los usuarios",to:"/usuarios"}};return o[e]?[o[e]]:[]}function Q_(e){let o=e.servidor;if(!o)return[];let r=o.vault;return[Ue("problem","vault_bloqueado","Vault bloqueado","Git no admite commits en el vault: nadie puede escribir hasta liberarlo. Las lecturas siguen funcionando.",r?[r.liberable?{detail:r.detalle,actions:[{kind:"reparar",label:"Liberar el vault",body:{tipo:"vault_bloqueado"},confirm:"Se aborta el merge o el rebase pendiente, o se quita el bloqueo de un git que se cortó, y se confirman las ediciones que esperaban."}]}:{detail:`${r.detalle}. No se libera desde el panel: lo resuelve el administrador del equipo en la consola.`}]:[]),Ue("problem","servidor_problemas","Problemas del servidor","Sincronización, auditoría, cuentas, certificado y respaldo: lo que el servidor sabe de sí mismo.",o.problemas.map(ku).filter(a=>a.codigo!=="vault_bloqueado").map(a=>({detail:a.texto,actions:Eu(a.accion)}))),Ue("warning","servidor_avisos","Avisos del servidor","Lo que conviene atender antes de que sea un problema.",o.avisos.map(ku).map(a=>({detail:a.texto,actions:Eu(a.accion)})))]}function Su(e){let o=e.filter(r=>r.count>0||r.findings.length>0);return{found:o,clean:e.filter(r=>!o.includes(r))}}function Ut(e){return Xi(e).filter(o=>o.kind==="problem").reduce((o,r)=>o+r.count,0)}var W_=[{key:"vault",count:(e,o)=>o?Ut(o):void 0,task:e=>`${Y(e,"problema","problemas")} en el vault: notas que no cargan, IDs repetidos, enlaces rotos o archivos sin ficha`,quiet:"El vault no tiene problemas",to:"/salud",action:"Ver en Salud"},{key:"conocimiento",count:e=>e?.conocimiento_por_verificar,task:e=>`${Y(e,"entrada de conocimiento espera","entradas de conocimiento esperan")} verificación`,quiet:"No hay conocimiento por verificar",to:"/verificacion",action:"Verificar"},{key:"revision",count:(e,o,r)=>r,task:e=>`${Y(e,"entrada verificada vuelve","entradas verificadas vuelven")} a revisarse: pasaron 180 días`,quiet:"Nada de lo verificado vence todavía",to:"/verificacion",action:"Revisar"},{key:"catalogo",count:e=>e?.catalogo_por_aceptar,task:e=>`${Y(e,"entrada del catálogo espera","entradas del catálogo esperan")} que se acepte su grupo`,quiet:"El catálogo está aceptado",to:"/verificacion",action:"Aceptar"},{key:"propuestas",count:e=>e?.propuestas_pendientes,task:e=>`${Y(e,"propuesta espera","propuestas esperan")} una decisión`,quiet:"No hay propuestas pendientes",to:"/propuestas",action:"Revisar"},{key:"fuera_de_rama",count:e=>e?.resueltos_fuera_de_rama,task:e=>`${Y(e,"cambio resuelto tiene","cambios resueltos tienen")} commits que no están en su rama`,quiet:"Los commits de lo resuelto están en su rama",to:"/verificacion?estado=resuelto&evidencia=no-encontrada",action:"Ver"},{key:"frenadas",count:e=>e?.personas_frenadas,task:e=>`${Y(e,"persona está frenada","personas están frenadas")} en el ciclo: algo devuelto, sin evidencia o sin integrar, o más cambios esperando a QA que el tope`,quiet:"Nadie está frenado en el ciclo",to:"/seguimiento",action:"Ver en Seguimiento"},{key:"sin_integrar",count:e=>e?.sin_integrar,task:e=>`${Y(e,"cambio verificado no llegó","cambios verificados no llegaron")} a la rama principal`,quiet:"Lo verificado está en la rama principal",to:"/seguimiento",action:"Ver en Seguimiento"},{key:"sin_evidencia",count:e=>e?.resueltos_sin_evidencia,task:e=>`${Y(e,"cambio resuelto no tiene","cambios resueltos no tienen")} su evidencia (repositorio, rama y commits)`,quiet:"Lo resuelto tiene su evidencia",to:"/salud",action:"Ver en Salud"},{key:"sin_verificar",count:e=>e?.resueltos_sin_verificar,task:e=>`${Y(e,"cambio resuelto espera","cambios resueltos esperan")} verificación hace más de 14 días`,quiet:"Ningún resuelto espera más de 14 días",to:"/verificacion?estado=resuelto&espera=14&espera_desde=resolucion",action:"Verificar"},{key:"documentos",count:e=>e?.documentos_para_revisar,task:e=>`${Y(e,"documento llegó","documentos llegaron")} al día de revisarse de nuevo`,quiet:"Ningún documento espera su revisión",to:"/salud",action:"Ver en Salud"},{key:"estancados",count:e=>e?.cambios_estancados,task:e=>`${Y(e,"cambio abierto lleva","cambios abiertos llevan")} más de 90 días sin actualizarse`,quiet:"Ningún cambio está estancado",to:"/salud",action:"Ver en Salud"},{key:"parecidas",count:(e,o)=>o?.entradas_parecidas?.length,task:e=>`${Y(e,"par de entradas se parece","pares de entradas se parecen")}: la misma incidencia o commits en común`,quiet:"No hay entradas que se parezcan",to:"/salud",action:"Ver en Salud"},{key:"solicitudes",count:e=>e?.solicitudes_viejas,task:e=>`${Y(e,"solicitud de conocimiento abierta","solicitudes de conocimiento abiertas")} hace más de 14 días: alguien espera que se documente`,quiet:"Ninguna solicitud espera más de 14 días",to:"/solicitudes?estado=abierta",action:"Ver las solicitudes"},{key:"borradores",count:e=>e?.borradores_por_completar,task:e=>`${Y(e,"borrador suyo","borradores suyos")} desde GitLab para completar: escriba la causa y la solución`,quiet:"No tiene borradores para completar",to:"/cuenta",action:"Completarlos"},{key:"integraciones",count:e=>e?.integraciones_sin_entrada,task:e=>`${Y(e,"integración sin entrada","integraciones sin entrada")}: su autor no tiene cuenta`,quiet:"Toda integración tiene su entrada",to:"/integraciones",action:"Asignar o descartar"},{key:"mapas",count:e=>e?.mapas_viejos,task:e=>`${Y(e,"mapa de la base sin importar","mapas de la base sin importar")} hace más de 90 días: puede que ya no diga cómo es la base`,quiet:"Los mapas de la base están al día",to:"/salud",action:"Ver cuáles"},{key:"alertas",count:e=>e?.alertas_sin_ver,task:e=>`${Y(e,"alerta de uso sin ver","alertas de uso sin ver")}: descargas o lecturas masivas, fuera de horario o fallos repetidos`,quiet:"No hay alertas de uso sin ver",to:"/auditoria?pestana=alertas",action:"Ver las alertas"},{key:"vencimientos",count:e=>e?.vencen_este_mes,task:e=>`${Y(e,"cosa vence","cosas vencen")} en los próximos 30 días o ya venció: tokens, certificado, credenciales, revisiones o la prueba del respaldo`,quiet:"Nada vence en los próximos 30 días",to:"/vencimientos",action:"Ver el calendario"},{key:"accesos",count:e=>e?.accesos_por_revisar,task:e=>`${Y(e,"acceso espera","accesos esperan")} su revisión: confirmar que el rol y los proyectos siguen siendo los que corresponden`,quiet:"Los accesos están revisados",to:"/usuarios?por_revisar=si",action:"Revisar"},{key:"tokens",count:e=>e?.tokens_por_vencer.length,task:e=>`${Y(e,"token vence","tokens vencen")} en menos de 14 días`,quiet:"Ningún token vence pronto",to:"/usuarios",action:"Ver en Usuarios"},{key:"archivos",count:e=>e?.archivos_sin_commit.length,task:e=>`${Y(e,"archivo editado","archivos editados")} en el servidor sin confirmar`,quiet:"No hay ediciones sin confirmar",action:"Sincronizar"},{key:"kit",count:e=>e?.personas_sin_kit,task:e=>`${Y(e,"persona con cuenta activa no tiene","personas con cuenta activa no tienen")} el kit o no usó la base en 14 días`,quiet:"Todos tienen el kit y usan la base",to:"/usuarios?sin_actividad=si",action:"Ver en Usuarios"},{key:"grafos",count:(e,o)=>o?.grafos_desactualizados.length,task:e=>`${Y(e,"grafo de código no se envía","grafos de código no se envían")} hace más de los días configurados`,quiet:"Los grafos de código están al día",to:"/grafos",action:"Ver en Grafos"}];function Cu(e,o,r){let a=[],n=[];for(let i of W_){let s=i.count(e,o,r);typeof s=="number"&&(s>0?a.push({key:i.key,count:s,text:i.task(s),action:i.action,...i.to?{to:i.to}:{}}):n.push({key:i.key,text:i.quiet}))}return{tasks:a,quiet:n}}function Vt(e){let o=X(async()=>{let a=await q.post("/vault/sync",{},{timeoutMs:Rr}),n=a.confirmados.length;j(n?{kind:"ok",title:"Ediciones confirmadas",detail:`${Y(n,"archivo","archivos")} en el commit ${$e(a.commit)}`}:{kind:"ok",title:"No había ediciones sin confirmar"}),e()}),r=X(async()=>{let a=await q.post("/vault/reload",{},{timeoutMs:Rr}),n=a.problemas_de_carga.length;j({kind:"ok",title:"Índice recargado",detail:`${Y(a.entradas,"entrada","entradas")}${n?`; ${Y(n,"nota","notas")} sin cargar`:""}`}),e()});return{sync:o,reload:r}}var Y_=6e4,Au="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none",Ru="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none";function Tu(){let e=be(),o=R("/status"),r=Ko(e?.user),a=R(r?"/health":null),n=R("/graphs"),i=R("/graphs/builder"),s=R(r?"/avisos-seguridad":null),l=R(r?"/sessions/recent":null),p=R("/verification/review?limit=1"),[c,d]=b(void 0);W(()=>{o.data&&d(o.data)},[o.data]);let u=()=>{o.reload(),a.reload(),n.reload(),i.reload(),s.reload(),l.reload(),p.reload()};W(()=>{let M=()=>{document.visibilityState==="visible"&&o.reload()},F=setInterval(M,Y_);return document.addEventListener("visibilitychange",M),()=>{clearInterval(F),document.removeEventListener("visibilitychange",M)}},[o.reload]);let{sync:g}=Vt(u),f=o.data??c,m=e?.user,{tasks:v,quiet:$}=Cu(f,a.data,p.data?.total),w=v.find(M=>M.to),h=t`${w?t`<${H} to=${w.to??"/"} variant="primary">Empezar por lo primero<//>`:null}
    <${_} variant="secondary" busy=${a.loading} onClick=${u}>Actualizar<//>`,k=R("/indicators"),C=R("/me/dia"),y=new Date().getHours(),L=`${y<12?"Buenos días":y<19?"Buenas tardes":"Buenas noches"}, ${(m?.name??"").split(" ")[0]}`,O=v.length?`Hay ${Y(v.length,"cosa","cosas")} por atender. ${w?`Lo primero: ${w.text}.`:""}`:"Todo está al día: nada espera a una persona.";return t`<${J}
    title=${L}
    help=${_e("/")}
    description=${O}
    cover=${t`<${tc} />`}
    actions=${h}
  >
    ${o.error?t`<${T} ...${o.error} onRetry=${o.reload} />`:null}
    ${a.error?t`<${T} ...${a.error} onRetry=${a.reload} />`:null}
    ${f?t`<${_u} problems=${f.problemas} warnings=${f.avisos} />`:null}
    <${hu} notices=${s.data?.avisos??[]} missing=${s.data?.sin_segundo_factor??[]} />
    ${f?t`<${yu} report=${f} />`:null}
    <div class="grid items-start gap-4 @min-[50rem]:[grid-template-columns:minmax(0,_1.9fr)_minmax(0,_1fr)]">
      <div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 @max-[50rem]:contents">
        ${C.data?.asignado.length?t`<${Gi} day=${C.data} links=${!0} />`:null}
        ${f?t`<${Ep}
                tasks=${v}
                tokens=${f.tokens_por_vencer??[]}
                files=${f.archivos_sin_commit??[]}
                syncing=${g.busy}
                onSync=${r?g.run:void 0}
              />`:o.loading?t`<div class=${Ru}><${U} label="Cargando lo que espera" /></div>`:null}
        ${k.data?t`<section class=${Au} aria-labelledby="inicio-semanas">
                <div class="group/actions flex flex-wrap items-center gap-2 justify-between group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${D} level=${2} id="inicio-semanas">Semana a semana<//><${H} to="/indicadores">Ver los indicadores<//></div>
                <${Et} label="Semana a semana" series=${jt} rows=${k.data.semanas.map(zt)} />
              </section>`:null}
        ${a.loading&&!a.data?t`<div class=${Ru}><${U} label="Revisando la salud del vault" /></div>`:null}
        ${r?t`<${vu} sessions=${l.data?.sesiones??[]} />`:null}
        ${f?t`<div class="@max-[50rem]:order-last"><${yp} report=${f} toServer=${r} /></div>`:null}
      </div>
      <div class="group/dashboard-side group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 @max-[50rem]:contents">
        ${k.data?t`<section class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" data-seccion="verificacion"><${St}
                part=${k.data.actual.confianza.verificadas}
                total=${k.data.actual.confianza.conocimiento}
                label="Conocimiento verificado"
                detail=${`${k.data.actual.confianza.verificadas.toLocaleString("es-EC")} de ${k.data.actual.confianza.conocimiento.toLocaleString("es-EC")} entradas tienen el sello de un revisor.`}
              /></section>`:null}
        <${pu} graphs=${n} builder=${i} now=${Date.now()} />
        <${Ct} checks=${$} />
        ${m?t`<section class=${Au} aria-labelledby="inicio-sesion">
                <${D} level=${2} id="inicio-sesion">Su sesión<//>
                <${ke}
                  items=${[{label:"Usuario",value:`${m.name} (${m.user})`},{label:"Rol",value:to(m.role)},{label:"Proyectos",value:Lr(m.projects)},{label:"Su token vence",value:t`${Ee(m.expires)} <${Jo} user=${m} />`}]}
                />
                <p><${H} to=${`/usuarios/${m.user}`}>Ver o renovar su usuario<//></p>
              </section>`:null}
      </div>
    </div>
  <//>`}var X_=["Desarrollo","Soporte","Calidad","Infraestructura","Producto","Proyectos"];function Ji(e,o){return[{value:"",label:e},...o.map(([r,a])=>({value:r,label:a}))]}function Zo(e,o=""){let r=e?.length?e:X_;return Ji("Sin definir",[...o&&!r.includes(o)?[o]:[],...r].map(a=>[a,a]))}var Ht=[{value:"interno",label:"Personal de la empresa"},{value:"proveedor",label:"Proveedor externo"},{value:"temporal",label:"Temporal o pasante"}],Or=Ji("Sin definir",[["alta","Alta: detiene la operación"],["media","Media: molesta, pero se sigue"],["baja","Baja: puede esperar"]]),Lu=[{value:"activo",label:"Activo"},{value:"mantenimiento",label:"En mantenimiento"},{value:"retirado",label:"Retirado"}],Gt=Ji("Sin definir",[["manual","Manual"],["contrato","Contrato"],["tecnico","Documento técnico"],["acta","Acta"],["pruebas","Pruebas"]]),Kt=[{value:"interna",label:"Interna: todo el equipo"},{value:"restringida",label:"Confidencial: solo el proyecto"}];function $r(e,o){return[{value:"",label:o},...(e??[]).filter(r=>r.active!==!1&&!r.service).map(r=>({value:r.user,label:`${r.name} (${r.user})`}))]}function br(e,o){return o?e.find(r=>r.value===o)?.label??String(o):"—"}function We({to:e,title:o,id:r,detail:a,mark:n}){let i=t`<a class="group/row-link block min-w-48 no-underline @max-[34rem]:min-w-0" href=${Ge} onClick=${Ze(e)}><span class="block font-medium group-[&]/row-link:font-semibold group-[&]/row-link:text-tinta group-[:hover]/row-link:text-accion group-[:hover]/row-link:underline">${o}</span> <code class="block text-nota text-tenue">${r}</code></a>${a?t`<span class="block mt-0.5 text-nota text-suave">${a}</span>`:null}`;return n?t`<span class="flex items-center gap-2.5 [&>span:last-child]:min-w-0">${n}<span>${i}</span></span>`:i}function Zi(e){return e?e.split("/").pop()??e:"—"}var J_=[{key:"documento",label:"Documento",render:e=>t`<${We} mark=${t`<${Ao} type=${"documento"} />`} to=${`/documentos/${e.id}`} title=${e.titulo} id=${e.id} />
        ${e.coincide_en==="archivo"?t`<span class="block text-nota text-suave wrap-anywhere">Dentro del archivo: ${e.fragmento??""}</span>`:null}
        ${e.revisar_el?t`<span class="block text-nota text-suave">Revisar el ${e.revisar_el}</span>`:null}`},{key:"proyecto",label:"Proyecto",nowrap:!0,render:e=>e.proyecto??"—"},{key:"archivo",label:"Archivo",render:e=>t`<span class="inline-block min-w-36 wrap-anywhere">${Zi(e.archivo)}</span>`},{key:"version",label:"Versión",nowrap:!0,render:e=>e.version_documento??"—"},{key:"tamano",label:"Tamaño",nowrap:!0,render:e=>bo(e.tamano_bytes)},{key:"fecha",label:"Fecha del documento",nowrap:!0,render:e=>ce(e.fecha_documento)},{key:"actualizado",label:"Actualizado",nowrap:!0,render:e=>ce(e.actualizado)}];function Qt({documents:e,empty:o="No hay documentos con esos filtros."}){return t`<${le}
    caption="Documentos"
    columns=${J_}
    rows=${e}
    rowKey=${r=>r.id}
    empty=${o}
  />`}var es={borrador:{label:"Borrador",tone:"neutral"},vigente:{label:"Vigente",tone:"neutral"},obsoleto:{label:"Obsoleto",tone:"neutral"},archivado:{label:"Archivado",tone:"neutral"},reportado:{label:"Reportado",tone:"danger"},"en-analisis":{label:"En análisis",tone:"warn"},resuelto:{label:"Resuelto",tone:"info"},descartado:{label:"Descartado",tone:"neutral"},propuesta:{label:"Propuesta",tone:"warn"},aceptada:{label:"Aceptada",tone:"info"},reemplazada:{label:"Reemplazada",tone:"neutral"},rechazada:{label:"Rechazada",tone:"neutral"},activo:{label:"Activo",tone:"info"},mantenimiento:{label:"En mantenimiento",tone:"warn"},retirado:{label:"Retirado",tone:"neutral"}};function qu(e){if(!(typeof e!="string"||!e))return es[e]??{label:e,tone:"neutral"}}var Pu=["reportado","en-analisis","resuelto"];function Du(e){let o=typeof e.estado_cambio=="string"?e.estado_cambio:void 0,r=typeof e.estado_decision=="string"?e.estado_decision:void 0;if(o){if(o==="descartado")return[{key:"reportado",label:"Reportado",state:"done"},{key:"descartado",label:"Descartado",state:"current",tone:"neutral"}];let a=Pu.indexOf(o);if(a<0)return;let n=Pu.map((l,p)=>({key:l,label:es[l]?.label??l,state:p<a?"done":p===a?"current":"todo"})),s=o==="resuelto"?e.verificacion:void 0;return s==="verificado"?(n[2]={...n[2],key:"resuelto",label:"Resuelto",state:"done"},n.push({key:"verificado",label:"Verificado",state:"current",tone:"ok"})):s==="devuelta"?(n[2]={...n[2],key:"resuelto",label:"Resuelto",state:"done"},n.push({key:"devuelta",label:"Devuelto",state:"current",tone:"danger"})):n.push({key:"verificado",label:"Verificado",state:"todo"}),n}if(r){if(r==="propuesta")return[{key:"propuesta",label:"Propuesta",state:"current"},{key:"aceptada",label:"Aceptada",state:"todo"}];let a=es[r];return a?[{key:"propuesta",label:"Propuesta",state:"done"},{key:r,label:a.label,state:"current",tone:r==="aceptada"?"info":"neutral"}]:void 0}}function ko({value:e}){let o=qu(e);return o?t`<${K} tone=${o.tone} dot>${o.label}<//>`:"—"}var Z_={verificado:{tone:"ok",label:"Verificada"},pendiente:{tone:"warn",label:"Pendiente"},devuelta:{tone:"danger",label:"Devuelta"},"no-verificable":{tone:"neutral",label:"No verificable"}};function _o({value:e}){let o=typeof e=="string"?Z_[e]:void 0;return o?t`<${K} tone=${o.tone} dot>${o.label}<//>`:typeof e=="string"&&e?e:"—"}var ey=new Set(["estado","estado_cambio","estado_decision","estado_proyecto"]),oy=new Set(["id","titulo"]);function Iu(e){let o=$o(e);if(!o)return String(e);let r=la(e);return t`<${Ne} id=${o} />${r&&r!==o?t` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${r}</span>`:null}`}function ve(e,o){return o==null||o===""?"—":e==="tipo"?ze(String(o)):e==="verificacion"?t`<${_o} value=${o} />`:ey.has(e)&&typeof o=="string"?t`<${ko} value=${o} />`:Wo(o)?Iu(o):Array.isArray(o)?o.length?o.every(Wo)?t`<span class="flex flex-wrap gap-x-2 gap-y-1">${o.map(r=>t`<span key=${String(r)}>${Iu(r)}</span>`)}</span>`:o.map(String).join(", "):"—":typeof o=="boolean"?o?"Sí":"No":e==="creado"||e==="actualizado"||e.startsWith("fecha_")?ce(o):typeof o=="object"?t`<code>${JSON.stringify(o)}</code>`:String(o)}function ry(e,o){return!Array.isArray(e)||!e.length?ve("commits",e):t`<span class="flex flex-wrap gap-x-2 gap-y-1">${e.map(r=>{let a=Id(o,String(r)),n=t`<code>${String(r)}</code>`;return t`<span key=${String(r)}>${a?t`<a href=${a} target="_blank" rel="noopener noreferrer">${n}</a>`:n}</span>`})}</span>`}function Wt({frontmatter:e,path:o,repository:r}){let a=Object.entries(e).filter(([n])=>!oy.has(n)).map(([n,i])=>({label:eo(n),value:n==="commits"?ry(i,r):ve(n,i)}));return t`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
    <${ke} items=${[...a,{label:"Archivo",value:t`<code class="wrap-anywhere">${o}</code>`}]} />
  </div>`}function Bu(e,o){let r=ur(e.body).find(a=>a.title===o)?.content??"";return r&&r!=="_Pendiente._"?r:""}function Ou({entry:e}){let{frontmatter:o}=e,r=Bu(e,"Resumen"),a=Bu(e,"Notas de versión");return t`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${ke}
        items=${[{label:"Archivo",value:t`<span class="wrap-anywhere">${Zi(String(o.archivo??""))}</span>`},{label:"Formato",value:ve("formato",o.formato)},{label:"Versión",value:ve("version",o.version)},{label:"Tamaño",value:bo(o.tamano_bytes)},{label:"Fecha del documento",value:ve("fecha_documento",o.fecha_documento)},{label:"Proyecto",value:ve("proyecto",o.proyecto)},{label:"Módulo",value:ve("modulo",o.modulo)},{label:"Actualizado",value:t`${ve("actualizado",o.actualizado)} ${ve("actualizado_por",o.actualizado_por)}`},{label:"Clase",value:br(Gt,typeof o.clase=="string"?o.clase:void 0)},{label:"Quién puede verlo",value:br(Kt,String(o.confidencialidad??"interna"))},{label:"Lo mantiene al día",value:ve("responsable",o.responsable)},{label:"Revisar de nuevo",value:ve("revisar_el",o.revisar_el)},{label:"SHA-256",value:t`<code class="wrap-anywhere">${String(o.sha256??"—")}</code>`}]}
      />
    </div>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="documento-resumen">
      <${D} level=${2} id="documento-resumen">Resumen<//>
      ${r?t`<pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${r}</pre>`:t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Sin resumen. Agréguelo desde la ficha.</p>`}
    </section>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="documento-versiones">
      <${D} level=${2} id="documento-versiones">Notas de versión<//>
      ${a?t`<pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${a}</pre>`:t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Sin notas.</p>`}
    </section>`}function Ce(){let e=qe(null);return W(()=>{e.current!==null&&(document.getElementById(e.current)?.focus(),e.current=null)}),o=>{e.current=o}}function Oo({id:e,label:o,file:r,onChange:a,accept:n,hint:i,error:s,disabled:l=!1}){let[p,c]=b(!1),d=m=>{m.preventDefault(),l||c(!0)},u=m=>{m.preventDefault(),c(!1);let v=m.dataTransfer?.files?.[0];if(l||!v)return;let $=document.getElementById(e);$&&($.value=""),a(v)},g=[`${e}-chosen`,i?`${e}-hint`:"",s?`${e}-error`:""].filter(Boolean).join(" "),f=p?s?"relative flex flex-wrap items-center gap-x-4 gap-y-2 p-3 border-dashed border rounded-lg border-error bg-accion-tenue":"relative flex flex-wrap items-center gap-x-4 gap-y-2 p-3 border-dashed border rounded-lg border-accion bg-accion-tenue":s?"relative flex flex-wrap items-center gap-x-4 gap-y-2 p-3 border-dashed border rounded-lg border-error":"relative flex flex-wrap items-center gap-x-4 gap-y-2 p-3 border-dashed border rounded-lg border-control";return t`<div class="grid content-start gap-1 min-w-0" data-campo>
    <span class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]" id=${`${e}-label`}>${o}</span>
    <div class=${f} data-drop onDragEnter=${d} onDragOver=${d} onDragLeave=${()=>c(!1)} onDrop=${u}>
      <input
        id=${e}
        class="peer/drop-input absolute w-px h-px opacity-0"
        type="file"
        accept=${n}
        aria-labelledby=${`${e}-label ${e}-button`}
        aria-describedby=${g}
        aria-invalid=${s?"true":void 0}
        disabled=${l}
        onChange=${m=>a(m.currentTarget.files?.[0]??null)}
      />
      <label id=${`${e}-button`} class="inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-control/45 bg-superficie font-semibold whitespace-nowrap no-underline text-tinta transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 peer-[:focus-visible]/drop-input:outline-2 peer-[:focus-visible]/drop-input:outline-offset-2 peer-[:focus-visible]/drop-input:outline-accion group-[&]/page-header-portada:[border-color:color-mix(in_srgb,_#fff_35%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[border-color:color-mix(in_oklab,_var(--color-white)_35%,_transparent)] [&:hover:not(:disabled)]:border-control [&:hover:not(:disabled)]:bg-hundido group-[&]/page-header-portada:text-white group-[&]/page-header-portada:hover:text-white! [&:hover:not(:disabled)]:text-tinta peer-[:disabled]/drop-input:cursor-not-allowed peer-[:disabled]/drop-input:opacity-60 active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 group-[&]/page-header-portada:[background-color:color-mix(in_srgb,_#fff_12%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_12%,_transparent)] group-[&]/page-header-portada:hover:[background-color:color-mix(in_srgb,_#fff_22%,_transparent)]! group-[&]/page-header-portada:hover:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_22%,_transparent)]!" for=${e}>Elegir archivo</label>
      <p id=${`${e}-chosen`} class="wrap-anywhere">
        ${r?t`<strong>${r.name}</strong> · ${bo(r.size)}`:"Ningún archivo elegido. También puede arrastrarlo hasta aquí."}
      </p>
    </div>
    ${i?t`<p id=${`${e}-hint`} class="wrap-anywhere text-nota text-tenue">${i}</p>`:null}
    ${s?t`<p id=${`${e}-error`} class="text-nota font-medium text-error animate-cae">${s}</p>`:null}
  </div>`}function Nu({id:e,label:o,value:r,max:a,text:n}){return t`<div class="group/progress grid items-center gap-x-3 gap-y-1 [grid-template-columns:1fr_max-content]">
    <label class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]" for=${e}>${o}</label>
    <progress id=${e} class="h-1.5 w-full overflow-hidden border-0 rounded-full bg-hundido appearance-none [&::-webkit-progress-value]:rounded-full [&::-moz-progress-bar]:bg-accion [&::-webkit-progress-bar]:bg-hundido [&::-webkit-progress-value]:bg-accion" value=${r} max=${a||1}>${n}</progress>
    <span class="text-nota text-suave" aria-hidden="true">${n}</span>
  </div>`}function er({id:e,progress:o,failure:r}){if(o){let a=o.total?Math.round(o.sent/o.total*100):0,n=o.sent>=o.total?"Enviado; el servidor lo está guardando…":`${bo(o.sent)} de ${bo(o.total)} (${a} %)`;return t`<${Nu} id=${e} label="Enviando el archivo" value=${o.sent} max=${o.total} text=${n} />`}return r?t`<${T} ...${r.error} />
    ${r.similar.length?t`<ul class="grid gap-1 p-0 list-none" aria-label="Documentos con el mismo archivo">
            ${r.similar.map(a=>t`<li key=${a.id}><${H} to=${`/documentos/${a.id}`}><code>${a.id}</code><//> ${a.titulo}</li>`)}
          </ul>`:null}`:null}var ay=["archivo","version","notas"];function Mu({current:e,limits:o,progress:r,failure:a,onSubmit:n,onCancel:i,onAbort:s}){let[l,p]=b({version:"",notas:""}),[c,d]=b(null),[u,g]=b({}),f=Ce(),m=r!==null,v=r!==null&&r.sent>=r.total,$=zi(e),w=(C,y)=>{p(L=>({...L,[C]:y})),g(L=>L[C]?{...L,[C]:void 0}:L)},h=C=>{if(C.preventDefault(),m)return;let y=Gc(l,c,o,e);g(y);let L=ay.find(O=>y[O]);L?f(`version-${L}`):c&&n(l,c)},k=C=>[`version-${C}-hint`,u[C]?`version-${C}-error`:""].filter(Boolean).join(" ");return t`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${h} noValidate>
    <${Oo}
      id="version-archivo"
      label="Archivo de la nueva versión"
      file=${c}
      onChange=${C=>{d(C),g(y=>({...y,archivo:void 0}))}}
      accept=${o.formatos.map(C=>`.${C}`).join(",")}
      hint="Reemplaza al archivo actual, que queda en el historial del vault."
      error=${u.archivo}
      disabled=${m}
    />
    <${x}
      id="version-version"
      label="Versión"
      hint=${$?`Ahora es la ${String(e)}. Vacía, pasa a la ${$}.`:`Ahora es «${String(e??"")}»: indique la nueva.`}
      error=${u.version}
    >
      <${I}
        id="version-version"
        value=${l.version}
        onInput=${C=>w("version",C)}
        placeholder=${$??""}
        maxLength=${20}
        autocomplete="off"
        invalid=${!!u.version}
        describedBy=${k("version")}
        disabled=${m}
      />
    <//>
    <${x} id="version-notas" label="Qué cambió (opcional)" hint="Se agrega a las notas de versión del documento." error=${u.notas}>
      <${ne}
        id="version-notas"
        value=${l.notas}
        onInput=${C=>w("notas",C)}
        rows=${3}
        maxLength=${Xo}
        invalid=${!!u.notas}
        describedBy=${k("notas")}
        disabled=${m}
      />
    <//>
    <${er} id="version-progreso" progress=${r} failure=${a} />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${m}>Subir la nueva versión<//>
      <${_} variant="secondary" disabled=${v} onClick=${m?s:i}>${m?"Cancelar el envío":"Cancelar"}<//>
    </div>
  </form>`}function ju({versions:e,downloading:o,onDownload:r,onRestore:a}){return t`<${le}
    caption="Versiones del documento"
    columns=${[{key:"version",label:"Versión",nowrap:!0,render:({version:i,index:s})=>s===0?`${i.version} (vigente)`:i.version},{key:"fecha",label:"Fecha",nowrap:!0,render:({version:i})=>ee(i.fecha)},{key:"por",label:"Por",nowrap:!0,render:({version:i})=>i.por},{key:"archivo",label:"Archivo",render:({version:i})=>t`<span class="inline-block min-w-36 wrap-anywhere">${i.archivo}</span>`},{key:"tamano",label:"Tamaño",nowrap:!0,render:({version:i})=>bo(i.tamano_bytes)},{key:"nota",label:"Nota de la versión",render:({version:i})=>i.nota??"—"},{key:"commit",label:"Commit",nowrap:!0,render:({version:i})=>t`<code>${$e(i.commit)}</code>`},{key:"actions",label:"Acciones",nowrap:!0,render:({version:i,index:s})=>t`<span class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${_} variant="secondary" size="sm" busy=${o===i.commit} onClick=${()=>r(i)}>Descargar<//>
        ${a&&s>0?t`<${_} variant="secondary" size="sm" onClick=${()=>a(i)}>Volver a esta versión<//>`:null}
      </span>`}]}
    rows=${e.map((i,s)=>({version:i,index:s}))}
    rowKey=${i=>i.version.commit}
    empty="El historial no tiene versiones de este documento."
  />`}function so(e,o){return W(()=>{if(!e)return;let r=a=>a.preventDefault();return yo(()=>window.confirm(o)),addEventListener("beforeunload",r),()=>{yo(null),removeEventListener("beforeunload",r)}},[e,o]),()=>yo(null)}function Nr({id:e,query:o,results:r,exclude:a=[],busy:n,invalid:i=!1,describedBy:s,placeholder:l,notFound:p,onQuery:c,onSearch:d,onPick:u}){let g=(r??[]).filter(m=>!a.includes(m.id)&&m.estado!=="obsoleto"&&m.estado!=="archivado");return t`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]" onKeyDown=${m=>{m.key==="Enter"&&(m.preventDefault(),o.trim().length>=2&&d())}}>
      <${I} id=${e} type="search" value=${o} onInput=${c} placeholder=${l} autocomplete="off" invalid=${i} describedBy=${s} />
      <${_} variant="secondary" busy=${n} disabled=${o.trim().length<2} onClick=${()=>d()}>Buscar<//>
    </div>
    ${r&&!g.length?t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${p??"La búsqueda no encontró entradas vigentes para elegir."}</p>`:g.length?t`<ul class="grid gap-1 p-0 list-none" aria-label="Encontradas">
              ${g.map(m=>t`<li key=${m.id}>
                  <${_} variant="secondary" size="sm" onClick=${()=>u(m.id)}>${m.id} · ${m.titulo}<//>
                </li>`)}
            </ul>`:null}
  </div>`}var vo=500,vr="Hay cambios sin guardar: si sale ahora, se pierden. ¿Salir de todos modos?",zu={list:"Uno por línea.",links:"Desmarque los enlaces que quiera quitar; para agregar uno, use «Agregar un enlace»."},ty={query:"",results:void 0,busy:!1,onQuery:()=>{},onSearch:()=>{}},or=e=>`campo-${e}`;function Fu({fields:e,draftKey:o,entryId:r,search:a=ty,busy:n,error:i,onSubmit:s,onCancel:l}){let[p]=b(()=>Object.fromEntries(e.map(E=>[E.name,st(E)]))),[c,d]=Pe(`${o}:valores`,p),u=Pd(e),[g,f]=Pe(`${o}:enlace`,u[0]?.name??"afecta"),[m,v]=Pe(`${o}:relaciones`,[]),[$,w]=Pe(`${o}:motivo`,""),[h,k]=b({}),C=Ce();so(Ti(e,p,c).length>0||m.length>0,vr);let y=u.find(E=>E.name===g)??u[0],L=[...(Array.isArray(c[g])?c[g]:[]).map(E=>$o(E)??E),...m.filter(E=>E.campo===g).map(E=>E.destino),...r?[r]:[]],O=E=>{if(!y)return;if(!y.people){v(B=>[...B,{campo:y.name,destino:E}]);return}let A=qd(E);d(B=>{let Z=Array.isArray(B[y.name])?B[y.name]:[];return{...B,[y.name]:y.single?[A]:[...Z,A]}})},M=(E,A)=>{d(B=>({...B,[E]:A})),k(B=>B[E]?{...B,[E]:void 0}:B)},F=E=>{if(E.preventDefault(),n)return;let A=lt(e,c);$.trim().length>vo&&(A.motivo=`Escriba hasta ${vo} caracteres.`),k(A);let B=[...e.map(te=>te.name),"motivo"].find(te=>A[te]);if(B){C(or(B));return}let Z=m.map(({campo:te,destino:G})=>({op:"add_relation",campo:te,destino_id:G}));s({operaciones:[...Ti(e,p,c),...Z],motivo:$.trim()})},S=(E,A=!1)=>[A?`${or(E)}-hint`:"",h[E]?`${or(E)}-error`:""].filter(Boolean).join(" ")||void 0,V=E=>{let A=or(E.name),B=c[E.name],Z=!!h[E.name];if(E.kind==="boolean")return t`<${we} key=${E.name} id=${A} checked=${B===!0} onChange=${ie=>M(E.name,ie)} label=${E.label} />`;if(E.kind==="links"||E.kind==="link"){let ie=B,pe=p[E.name],P=E.kind==="link"?[...new Set([...ie,...pe])]:[...new Set([...pe,...ie])];return t`<fieldset key=${E.name} class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo aria-describedby=${`${A}-hint`}>
        <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">${E.label}</legend>
        ${P.length?t`<div class="grid gap-1 pl-0">
                ${P.map((re,ye)=>t`<${we}
                    key=${re}
                    id=${ye?`${A}-${ye}`:A}
                    checked=${ie.includes(re)}
                    onChange=${Ae=>M(E.name,E.kind==="link"?Ae?[re]:[]:P.filter(Re=>Re===re?Ae:ie.includes(Re)))}
                    label=${t`<code>${$o(re)??re}</code>${la(re)?` ${la(re)}`:""}`}
                  />`)}
              </div>`:t`<p class="wrap-anywhere text-nota text-tenue">${E.kind==="link"&&E.value==="desconocido"?"Desconocido.":"Sin enlaces."}</p>`}
        <p id=${`${A}-hint`} class="wrap-anywhere text-nota text-tenue">${zu.links}</p>
      </fieldset>`}let te=B,G=ie=>M(E.name,ie),de;if(E.kind==="choice"){let ie=(E.options??[]).map(pe=>({value:pe,label:pe||"(sin valor)"}));de=t`<${z} id=${A} value=${te} onChange=${G} options=${ie} invalid=${Z} describedBy=${S(E.name)} />`}else E.kind==="longtext"||E.kind==="list"?de=t`<${ne}
        id=${A}
        value=${te}
        onInput=${G}
        rows=${E.kind==="list"?3:4}
        invalid=${Z}
        describedBy=${S(E.name,E.kind==="list")}
      />`:de=t`<${I}
        id=${A}
        value=${te}
        onInput=${G}
        placeholder=${E.kind==="date"?"AAAA-MM-DD":void 0}
        autocomplete="off"
        invalid=${Z}
        describedBy=${S(E.name)}
      />`;return t`<${x} key=${E.name} id=${A} label=${E.label} hint=${E.kind==="list"?zu.list:void 0} error=${h[E.name]}>
      ${de}
    <//>`};return t`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${F} noValidate>
    ${i?t`<${T} ...${i} />`:null}
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Un campo vacío se quita de la nota. Renombrar la entrada, moverla a otro módulo o archivarla se hace con «Proponer un cambio»: lo aprueba otro revisor o administrador.
    </p>
    ${e.map(V)}
    <fieldset class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo>
      <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">Agregar un enlace</legend>
      <div class="group/filters grid items-start gap-3 p-3.5 [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5">
        <${x} id="enlace-campo" label="Campo">
          <${z}
            id="enlace-campo"
            value=${g}
            onChange=${E=>{f(E),a.onQuery("")}}
            options=${u.map(E=>({value:E.name,label:E.label}))}
          />
        <//>
        <${x} id=${or("enlace")} label=${y?.people?"Buscar a la persona":"Buscar la entrada"}>
          <${Nr}
            id=${or("enlace")}
            query=${a.query}
            results=${a.results}
            exclude=${L}
            busy=${a.busy}
            placeholder=${y?.people?"nombre o usuario":"título o ID"}
            notFound=${y?.people?"La búsqueda no encontró personas con ese nombre.":void 0}
            onQuery=${a.onQuery}
            onSearch=${()=>a.onSearch(y?.people?{tipo:"usuario"}:{})}
            onPick=${O}
          />
        <//>
      </div>
      ${m.length?t`<ul class="grid gap-1 p-0 list-none" aria-label="Relaciones que se agregan">
              ${m.map((E,A)=>t`<li key=${`${E.campo}:${E.destino}`}>
                  ${eo(E.campo)}: <code>${E.destino}</code>
                  <${_} variant="ghost" size="sm" onClick=${()=>v(B=>B.filter((Z,te)=>te!==A))}>Quitar<//>
                </li>`)}
            </ul>`:null}
    </fieldset>
    <${x} id=${or("motivo")} label="Motivo (opcional)" hint="Queda en el historial, con el cambio." error=${h.motivo}>
      <${I}
        id=${or("motivo")}
        value=${$}
        onInput=${E=>{w(E),k(A=>({...A,motivo:void 0}))}}
        maxLength=${vo}
        autocomplete="off"
        invalid=${!!h.motivo}
        describedBy=${S("motivo",!0)}
      />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${n}>Guardar cambios<//>
      <${_} variant="secondary" disabled=${n} onClick=${l}>Cancelar<//>
    </div>
  </form>`}function rr(){let[e,o]=b(null),[r,a]=b(null),n=qe(null),i=qe(!0);W(()=>()=>{i.current=!1,n.current?.abort()},[]);let s=async(p,c)=>{let d=new AbortController;n.current=d,a(null),o({sent:0,total:c.size});try{return await q.upload(p,c,(u,g)=>o({sent:u,total:g}),d.signal)}catch(u){i.current&&!d.signal.aborted&&a({error:De(u),similar:Wa(u)});return}finally{n.current=null,i.current&&o(null)}},l=e!==null&&e.sent>=e.total;return{busy:e!==null,delivered:l,progress:e,failure:r,clear:()=>a(null),abort:()=>{l||n.current?.abort()},send:s}}function Uu(e,o){let r=new Set(e.map(a=>a.codigo));return[...new Set(o.filter(a=>a&&a!=="*"&&!r.has(a)))].slice(0,50)}function Vu(e,o){let r=new Set(e.map(a=>a.codigo));return[...o.filter(a=>!r.has(a.codigo)),...e]}var ny=250,os=20;function Yt(e,o){let[r,a]=b(e.trim());W(()=>{let c=setTimeout(()=>a(e.trim()),ny);return()=>clearTimeout(c)},[e]);let n=r.length>=2?`&q=${encodeURIComponent(r)}`:"",i=R(`/projects/opciones?limit=${os}${n}`),s=i.data?.opciones??[],l=Uu(s,o),p=R(l.length?`/projects/opciones?codigo=${encodeURIComponent(l.join(","))}`:null);return{options:Vu(s,p.data?.opciones??[]),total:i.data?.total??0,loading:i.loading,error:i.error}}function Me({id:e,value:o,onChange:r,first:a,invalid:n=!1,describedBy:i,disabled:s=!1}){let[l,p]=b(""),{options:c,total:d}=Yt(l,o?[o]:[]),u=d>os||l.trim().length>=2,g=t`<${z}
    id=${e}
    value=${o}
    onChange=${r}
    options=${[{value:"",label:a},...c.map(f=>({value:f.codigo,label:`${f.codigo} · ${f.nombre}`}))]}
    invalid=${n}
    describedBy=${i}
    disabled=${s}
  />`;return u?t`<span class="grid content-start gap-1 min-w-0">
    <label class="sr-only" for=${`${e}-buscar`}>Buscar un proyecto por código o nombre</label>
    <${I} id=${`${e}-buscar`} type="search" value=${l} onInput=${p} placeholder="Buscar un proyecto" maxLength=${120} autocomplete="off" disabled=${s} />
    ${g}
  </span>`:g}var iy=["archivo","proyecto","titulo","resumen","version","fecha","revisar_el"];function Hu({initial:e,users:o,draftKey:r,modules:a,limits:n,progress:i,failure:s,onProjectChange:l,onSubmit:p,onCancel:c,onAbort:d}){let[u,g]=Pe(r&&`${r}:valores`,e),[f,m]=Pe(r&&`${r}:titulado`,!1),[v]=b(()=>JSON.stringify(u)!==JSON.stringify(e)),[$,w]=b(null),[h,k]=b({}),C=Ce(),y=i!==null,L=i!==null&&i.sent>=i.total,O=(E,A)=>{g(B=>({...B,[E]:A,...E==="proyecto"?{modulo:""}:{}})),k(B=>B[E]?{...B,[E]:void 0}:B),E==="proyecto"&&l(A)},M=E=>{w(E),k(A=>({...A,archivo:void 0,titulo:void 0})),E&&!f&&g(A=>({...A,titulo:ji(E.name)}))},F=E=>{if(E.preventDefault(),y)return;let A=Hc(u,$,n);k(A);let B=iy.find(Z=>A[Z]);B?C(`documento-${B}`):$&&p(u,$)},S=(E,A=!1)=>[A?`documento-${E}-hint`:"",h[E]?`documento-${E}-error`:""].filter(Boolean).join(" ")||void 0,V=[{value:"",label:u.proyecto?a?"Ninguno: es del proyecto":"Cargando los módulos…":"Elija primero el proyecto"},...(a??[]).map(E=>({value:E.id,label:`${E.codigo_modulo??E.id} · ${E.titulo}`}))];return t`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${F} noValidate>
    ${v&&!$?t`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">Se recuperó lo que había escrito. Vuelva a elegir el archivo: el navegador no lo conserva.</p>`:null}
    <${Oo}
      id="documento-archivo"
      label="Archivo"
      file=${$}
      onChange=${M}
      accept=${n.formatos.map(E=>`.${E}`).join(",")}
      hint=${`Se guarda tal cual. Hasta ${Math.round(n.maxBytes/(1024*1024))} MB; formatos: ${n.formatos.join(", ")}. Sin macros.`}
      error=${h.archivo}
      disabled=${y}
    />
    <div class="grid gap-4 @min-[34rem]:grid-cols-2">
    <${x} id="documento-proyecto" label="Proyecto" error=${h.proyecto}>
      <${Me}
        id="documento-proyecto"
        value=${u.proyecto}
        onChange=${E=>O("proyecto",E)}
        first="Elija un proyecto"
        invalid=${!!h.proyecto}
        describedBy=${S("proyecto")}
        disabled=${y}
      />
    <//>
    <${x} id="documento-modulo" label="Módulo" hint="Si el documento trata de un módulo, queda en su carpeta doc/; si no, en la del proyecto.">
      <${z}
        id="documento-modulo"
        value=${u.modulo}
        onChange=${E=>O("modulo",E)}
        options=${V}
        describedBy="documento-modulo-hint"
        disabled=${y||!u.proyecto||!a}
      />
    <//>
    </div>
    <${x} id="documento-titulo" label="Título" error=${h.titulo}>
      <${I}
        id="documento-titulo"
        value=${u.titulo}
        onInput=${E=>{m(!0),O("titulo",E)}}
        maxLength=${120}
        autocomplete="off"
        invalid=${!!h.titulo}
        describedBy=${S("titulo")}
        disabled=${y}
      />
    <//>
    <${x} id="documento-resumen" label="Resumen (opcional)" hint="Qué contiene y para qué sirve: lo leen las búsquedas." error=${h.resumen}>
      <${ne}
        id="documento-resumen"
        value=${u.resumen}
        onInput=${E=>O("resumen",E)}
        rows=${4}
        maxLength=${Xo}
        invalid=${!!h.resumen}
        describedBy=${S("resumen",!0)}
        disabled=${y}
      />
    <//>
    <div class="grid gap-4 @min-[34rem]:grid-cols-2">
      <${x} id="documento-version" label="Versión" error=${h.version}>
        <${I}
          id="documento-version"
          value=${u.version}
          onInput=${E=>O("version",E)}
          maxLength=${20}
          autocomplete="off"
          invalid=${!!h.version}
          describedBy=${S("version")}
          disabled=${y}
        />
      <//>
      <${x} id="documento-fecha" label="Fecha del documento (opcional)" error=${h.fecha}>
        <${I}
          id="documento-fecha"
          type="date"
          value=${u.fecha}
          onInput=${E=>O("fecha",E)}
          invalid=${!!h.fecha}
          describedBy=${S("fecha")}
          disabled=${y}
        />
      <//>
    </div>
    <div class="grid gap-4 @min-[34rem]:grid-cols-2">
      <${x} id="documento-clase" label="Clase">
        <${z} id="documento-clase" value=${u.clase??""} onChange=${E=>O("clase",E)} options=${Gt} disabled=${y} />
      <//>
      <${x}
        id="documento-confidencialidad"
        label="Quién puede verlo"
        hint="Todo documento nace interno. Para que lo vea solo el proyecto, proponga restringirlo desde su ficha: lo aprueba un revisor."
      >
        <${z} id="documento-confidencialidad" value="interna" onChange=${()=>{}} options=${Kt} describedBy="documento-confidencialidad-hint" disabled />
      <//>
      ${o?t`<${x} id="documento-responsable" label="Quién lo mantiene al día">
              <${z}
                id="documento-responsable"
                value=${u.responsable??""}
                onChange=${E=>O("responsable",E)}
                options=${$r(o,"Sin definir")}
                disabled=${y}
              />
            <//>`:null}
      <${x} id="documento-revisar_el" label="Revisar de nuevo el (opcional)" hint="Ese día aparece en Inicio y en Salud para revisarlo." error=${h.revisar_el}>
        <${I}
          id="documento-revisar_el"
          type="date"
          value=${u.revisar_el??""}
          onInput=${E=>O("revisar_el",E)}
          invalid=${!!h.revisar_el}
          describedBy=${S("revisar_el",!0)}
          disabled=${y}
        />
      <//>
    </div>
    <${er} id="documento-progreso" progress=${i} failure=${s} />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${y}>Registrar documento<//>
      <${_} variant="secondary" disabled=${L} onClick=${y?d:c}>${y?"Cancelar el envío":"Cancelar"}<//>
    </div>
  </form>`}var Ye=/^[A-Z0-9]{2,8}$/,sy=/^[A-Z0-9]{2,8}$/,ly=/^[a-z0-9]+(-[a-z0-9]+)*$/,dy=/^[a-z0-9-]+$/,Gu=/^\S{1,120}$/,Ku="La rama se escribe sin espacios, como master o development.";function Xt(e){return e.split(`
`).map(o=>o.trim()).filter(Boolean)}function Qu(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,50).replace(/-+$/g,"")||"sin-titulo"}function Wu(){return{codigo:"",nombre:"",descripcion:"",slug:"",tecnologias:"",repositorios:"",rama_principal:"",familia:"",responsable:"",area:"",criticidad:"",etapa:"activo",en_uso_desde:""}}function Yu(e){let o={};Ye.test(e.codigo.trim().toUpperCase())||(o.codigo="Use de 2 a 8 letras sin tilde o números, como ERP.");let r=e.nombre.trim();(r.length<3||r.length>113)&&(o.nombre="Escriba entre 3 y 113 caracteres.");let a=e.descripcion.trim();(a.length<10||a.length>2e3)&&(o.descripcion="Escriba entre 10 y 2000 caracteres.");let n=e.slug.trim();n&&(!ly.test(n)||n.length>60)&&(o.slug="Use minúsculas sin tilde, números y guiones, hasta 60 caracteres.");let i=e.familia.trim();i&&(!dy.test(i)||i.length>60)&&(o.familia="Use minúsculas sin tilde, números y guiones, hasta 60 caracteres.");let s=Xt(e.tecnologias);(s.length>30||s.some(c=>c.length>60))&&(o.tecnologias="Hasta 30, una por línea, de hasta 60 caracteres.");let l=Xt(e.repositorios);(l.length>30||l.some(c=>c.length>300||/\s/.test(c)))&&(o.repositorios="Hasta 30 direcciones, una por línea y sin espacios.");let p=e.rama_principal.trim();return p&&!Gu.test(p)&&(o.rama_principal=Ku),o}function Xu(e){let o=e.slug.trim(),r=e.familia.trim(),a=e.rama_principal.trim();return{codigo:e.codigo.trim().toUpperCase(),nombre:e.nombre.trim(),descripcion:e.descripcion.trim(),...o?{slug:o}:{},tecnologias:Xt(e.tecnologias),repositorios:Xt(e.repositorios),...a?{rama_principal:a}:{},...r?{familia:r}:{},...Object.fromEntries(["responsable","area","criticidad","etapa","en_uso_desde"].flatMap(n=>e[n]&&!(n==="etapa"&&e[n]==="activo")?[[n,e[n]]]:[]))}}function Ju(){return{codigo:"",titulo:"",descripcion:"",repositorio:"",rama_principal:""}}function Zu(e,o=204800,r=[]){let a={};sy.test(e.codigo.trim().toUpperCase())||(a.codigo="Use de 2 a 8 letras sin tilde o números, como CXC.");let n=e.titulo.trim();(n.length<3||n.length>120)&&(a.titulo="Escriba entre 3 y 120 caracteres."),new TextEncoder().encode(e.descripcion.trim()).length>o&&(a.descripcion=`La descripción supera los ${Math.floor(o/1024)} KB que admite una sección: acórtela.`),e.repositorio&&!r.includes(e.repositorio)&&(a.repositorio="Elija uno de los repositorios del proyecto.");let i=e.rama_principal.trim();return i&&!Gu.test(i)&&(a.rama_principal=Ku),a}function em(e){let o=e.descripcion.trim(),r=e.rama_principal.trim();return{codigo:e.codigo.trim().toUpperCase(),titulo:e.titulo.trim(),...o?{descripcion:o}:{},...e.repositorio?{repositorio:e.repositorio}:{},...r?{rama_principal:r}:{}}}var om=[{key:"todos",label:"Todos"},{key:"pendientes",label:"Con pendientes"},{key:"al-dia",label:"Al día"}];function rs(e){return e.pendientes_de_verificacion??0}function No(e){return e.replace(/^[a-z][a-z0-9+.-]*:\/\/[^/]+\//i,"").replace(/^[^@/\s]+@[^:/\s]+:/,"").replace(/\.git$/i,"").replace(/\/+$/,"")||e}function rm(e){let[o,...r]=e.repositorios??[];return o?`${e.codigo} · ${No(o)}${r.length?` y ${r.length} más`:""}`:e.codigo}var am="documento-nuevo",$a="El archivo se está enviando: si sale ahora, el envío se cancela. ¿Salir de todos modos?",ba="El servidor ya recibió el archivo y lo está guardando: si sale ahora, no verá el resultado (revíselo después en Documentos). ¿Salir de todos modos?";function tm({params:e}){let o=Ye.test(e.proyecto??"")?e.proyecto??"":"",r=o&&He.test(e.modulo??"")?e.modulo??"":"",[a,n]=Pe(`${am}:proyecto`,o),i=R("/config"),s=be(),l=R(se(s?.user.role??"","admin")?"/users":null),p=R(Ye.test(a)?`/projects/${a}/modules`:null),c=rr(),d=so(c.busy,c.delivered?ba:$a),u=async(v,$)=>{let w=await c.send(Kc(v,$.name),$);w&&(d(),j({kind:"ok",title:"Documento registrado",detail:`${w.id}, commit ${$e(w.commit)}`}),Oe(`/documentos/${w.id}`))},g=()=>{c.abort(),j({kind:"ok",title:"Envío cancelado",detail:"El documento no se registró."})},f=t`<${U} label="Preparando el formulario" />`,m=i.error;return m?f=t`<${T} ...${m} onRetry=${()=>i.reload()} />`:i.data&&(f=t`<${Hu}
      initial=${Vc(o,r)}
      users=${l.data}
      draftKey=${am}
      modules=${a&&!p.loading?p.data:void 0}
      limits=${{formatos:i.data.formatos,maxBytes:i.data.limites.maxDocumentBytes}}
      progress=${c.progress}
      failure=${c.failure}
      onProjectChange=${n}
      onSubmit=${u}
      onCancel=${()=>Oe("/documentos")}
      onAbort=${g}
    />`),t`<${J} title="Registrar documento">
    ${p.error?t`<${T} ...${p.error} onRetry=${p.reload} />`:null}
    ${f}
  <//>`}function nm({params:e}){let o=e.id??"",r=He.test(o),a=be(),n=se(a?.user.role??"","admin"),i=R(r?`/documents/${o}`:null),[s,l]=b("view"),p=R(r&&s==="view"?`/documents/${o}/versions`:null),c=R(s==="version"?"/config":null),d=rr(),u=so(d.busy,d.delivered?ba:$a),g=Ce(),[f,m]=b(void 0),[v,$]=b(null),[w,h]=b(""),[k,C]=b(""),y=i.data,L=y?.frontmatter.tipo==="documento",O=ie=>{d.clear(),l(ie),g(no)},M=()=>{i.reload(),p.reload()},F=X(async ie=>{m(ie?.commit??"vigente");try{let pe=await q.download(Wc(o,ie?.commit));mr(pe.blob,ma(pe.disposition)),pe.integro||j({kind:"error",title:"El archivo no coincide con el registrado",detail:"Su huella SHA-256 ya no es la que se guardó al subirlo: se cambió fuera del panel. Revíselo en Salud."})}finally{m(void 0)}}),S=async(ie,pe)=>{let P=await d.send(Qc(o,ie,pe.name),pe);P&&(u(),j({kind:"ok",title:`Versión ${P.version} subida`,detail:`Commit ${$e(P.commit)}`}),i.reload(),O("view"))},V=()=>{d.abort(),j({kind:"ok",title:"Envío cancelado",detail:"El documento sigue con la versión que tenía."})},E=X(async ie=>{if(!y)return;let pe=await q.post(`/entries/${o}/restore`,{commit:ie.commit,expected_version:y.version,motivo:w.trim()});j({kind:"ok",title:`Volvió a la versión ${ie.version}`,detail:`Con su archivo, ${ie.archivo}; commit ${$e(pe.commit)}.`}),M()}),A=ie=>{h(""),C(""),$(ie)},B=async()=>{if(!v)return;let ie=w.trim();if(ie.length<5||ie.length>vo){C(`Explique el motivo en 5 a ${vo} caracteres: queda en el historial.`),g("documento-restaurar-motivo");return}await E.run(v),$(null)};if(!r)return t`<${J} title="Documento">
      <${Ie} title="No existe ese documento.">${n?t`<${H} to="/documentos">Volver a Documentos<//>`:null}<//>
    <//>`;let Z=i.loading&&!y?t`<${U} label="Cargando el documento" />`:null;y&&!L?Z=t`<${Ie} title=${`${o} no es un documento.`}><${H} to=${`/entradas/${o}`}>Abrir la entrada<//><//>`:y&&s==="version"?Z=c.error?t`<${T} ...${c.error} onRetry=${c.reload} />`:c.data?t`<${Mu}
            current=${y.frontmatter.version}
            limits=${{formatos:c.data.formatos,maxBytes:c.data.limites.maxDocumentBytes}}
            progress=${d.progress}
            failure=${d.failure}
            onSubmit=${S}
            onCancel=${()=>O("view")}
            onAbort=${V}
          />`:t`<${U} label="Preparando el formulario" />`:y&&(Z=t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota"><code>${y.id}</code></p>
      <${Ou} entry=${y} />
      <section class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="documento-versiones">
        <${D} level=${2} id="documento-versiones">Versiones<//>
        ${p.error?t`<${T} ...${p.error} onRetry=${p.reload} />`:null}
        ${p.data?t`<${ju}
                versions=${p.data.versiones}
                downloading=${F.busy?f:void 0}
                onDownload=${F.run}
                onRestore=${n?A:void 0}
              />`:p.loading?t`<${U} label="Cargando las versiones" />`:null}
      </section>`);let te=X(async()=>{let ie=await q.download(zc(o)),pe=URL.createObjectURL(new Blob([ie.blob],{type:"application/pdf"}));window.open(pe,"_blank","noopener"),setTimeout(()=>URL.revokeObjectURL(pe),6e4)}),G=y&&L&&s==="view"?t`<${_} busy=${F.busy&&f==="vigente"} onClick=${()=>F.run(void 0)}>Descargar<//>
          ${String(y.frontmatter.formato??"").toLowerCase()==="pdf"?t`<${_} variant="secondary" busy=${te.busy} onClick=${()=>te.run()}>Ver<//>`:null}
          ${n?t`<${_} variant="secondary" onClick=${()=>O("version")}>Nueva versión<//>
                  <${H} to=${`/entradas/${o}`} variant="secondary">Editar la ficha<//>`:null}`:null,de=y?String(y.frontmatter.titulo??o):o;return t`<${J} title=${s==="version"?`Nueva versión de ${de}`:de} actions=${G}>
    ${i.error?t`<${T} ...${i.error} onRetry=${i.reload} />`:null}
    ${Z}
    <${ue}
      id="documento-restaurar"
      open=${v!==null}
      title="¿Volver a esta versión?"
      description=${v?`El documento vuelve a la versión ${v.version} (${ee(v.fecha)}) con su archivo, ${v.archivo}. Es un cambio nuevo: el historial conserva todo.`:""}
      confirmLabel="Restaurar"
      busy=${E.busy}
      onConfirm=${B}
      onCancel=${()=>$(null)}
    >
      <${x} id="documento-restaurar-motivo" label="Motivo" error=${k}>
        <${ne}
          id="documento-restaurar-motivo"
          value=${w}
          onInput=${ie=>{h(ie),C("")}}
          rows=${3}
          maxLength=${vo}
          invalid=${!!k}
          describedBy=${k?"documento-restaurar-motivo-error":void 0}
          required
        />
      <//>
    <//>
  <//>`}function Io(e,o,r,a){W(()=>{if(e===void 0)return;let n=rp(o,r,e);n!==o&&a(n)},[e,o])}var Jt=new Map;function Xe(e,o,r){let[a,n]=b(()=>{let s=Jt.has(e)?Jt.get(e):o;if(!r)return s;let l=r(s);return Jt.set(e,l),l});return[a,s=>{Jt.set(e,s),n(s)}]}var Zt=50,sm=200,im={proyecto:"",modulo:"",q:"",orden:"",vencidos:""},lm=["proyecto","modulo","q","orden","vencidos"],cy=[{value:"",label:"Lo más reciente primero"},{value:"antiguo",label:"Lo más antiguo primero"}];function py(e,o){let r=new URLSearchParams({limit:String(Zt),orden:e.orden==="antiguo"?"antiguo":"reciente"});return o&&r.set("cursor",String(o)),e.proyecto&&r.set("project",e.proyecto),e.modulo&&r.set("modulo",e.modulo),e.q.trim()&&r.set("q",e.q.trim()),e.vencidos==="1"&&r.set("vencidos","1"),`/documents?${r}`}function uy(e){let o=Ye.test(e.proyecto??"")?e.proyecto??"":"",r={proyecto:o,modulo:o&&He.test(e.modulo??"")?e.modulo??"":"",q:(e.q??"").trim().slice(0,sm),orden:e.orden==="antiguo"?"antiguo":"",vencidos:e.vencidos==="1"?"1":""};return lm.some(a=>r[a])?r:void 0}function my(e){let o={};for(let r of lm)e[r]&&(o[r]=e[r]);return o}function dm({params:e={}}){let[o,r]=Xe("documentos",{filters:im,offset:0},m=>{let v=uy(e);return v?{filters:v,offset:0}:m}),{filters:a}=o,[n,i]=b(a.q),s=R(Ye.test(a.proyecto)?`/projects/${a.proyecto}/modules`:null),l=R(py(a,o.offset));Io(l.data?.total,o.offset,Zt,m=>r({filters:a,offset:m}));let p=m=>{r({filters:m,offset:0}),Xa("/documentos",my(m))},c=m=>{m.preventDefault(),p({...a,q:n.trim()})},d=()=>{i(""),p(im)},u=a.proyecto&&!s.loading?s.data??[]:[],g=[{value:"",label:a.proyecto?s.loading?"Cargando los módulos…":"Todos":"Elija un proyecto"},...u.map(m=>({value:m.id,label:`${m.codigo_modulo??m.id} · ${m.titulo}`}))],f=t`<${H} to=${qo("/documentos/nuevo",{proyecto:a.proyecto,modulo:a.modulo})} variant="primary">Registrar documento<//>`;return t`<${J}
    help=${_e("/documentos")} title="Documentos" actions=${f}>
    <form class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="search" aria-label="Buscar documentos" onSubmit=${c}>
      <${x} id="documentos-q" label="Buscar" hint="Palabras del título, del resumen o de dentro del archivo.">
        <${I}
          id="documentos-q"
          type="search"
          value=${n}
          onInput=${i}
          placeholder="manual de cobranza"
          maxLength=${sm}
          autocomplete="off"
          describedBy="documentos-q-hint"
        />
      <//>
      <${x} id="documentos-proyecto" label="Proyecto">
        <${Me}
          id="documentos-proyecto"
          value=${a.proyecto}
          onChange=${m=>p({...a,proyecto:m,modulo:""})}
          first="Todos"
        />
      <//>
      <${x} id="documentos-modulo" label="Módulo">
        <${z}
          id="documentos-modulo"
          value=${a.modulo}
          onChange=${m=>p({...a,modulo:m})}
          options=${g}
          disabled=${!a.proyecto||s.loading}
        />
      <//>
      <${we} id="documentos-vencidos" checked=${a.vencidos==="1"} onChange=${m=>p({...a,vencidos:m?"1":""})} label="Solo los vencidos" />
      <${x} id="documentos-orden" label="Orden" wide>
        <${z} id="documentos-orden" value=${a.orden} onChange=${m=>p({...a,orden:m})} options=${cy} />
      <//>
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${_} type="submit">Buscar<//>
        <${_} variant="secondary" disabled=${!Object.values(a).some(Boolean)&&!n} onClick=${d}>Quitar los filtros<//>
      </div>
    </form>
    ${s.error?t`<${T} ...${s.error} onRetry=${s.reload} />`:null}
    ${l.error?t`<${T} ...${l.error} onRetry=${l.reload} />`:null}
    ${l.data?t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${Y(l.data.total,"documento","documentos")}</p>
            <${Qt} documents=${l.data.documentos} />
            ${l.data.total>Zt?t`<${uo}
                    offset=${o.offset}
                    limit=${Zt}
                    total=${l.data.total}
                    busy=${l.loading}
                    onChange=${m=>r({filters:a,offset:m})}
                  />`:null}`:l.loading?t`<${U} label="Cargando los documentos" />`:null}
  <//>`}function cm(e){return Object.fromEntries(Object.entries(e).filter(([,o])=>typeof o=="string"&&o.trim()!==""))}function pm(e,o,r){let a=o.value.trim(),n={};return o.kind==="modulo"&&(n.modulo=a),o.kind==="tags_agregar"&&(n.tags_agregar=[a]),o.kind==="tags_quitar"&&(n.tags_quitar=[a]),o.kind==="responsable"&&(n.responsable=a),o.kind==="archivar"&&(n.estado="archivado"),{ids:e.slice(0,200),cambio:n,...r?{simular:!0}:{}}}function um({filters:e,onOpen:o}){let r=be(),a=se(r?.user.role??"","admin"),n=R(se(r?.user.role??"","revisor")?"/views":null),[i,s]=b(""),[l,p]=b(!1),c=X(async()=>{i.trim()&&(await q.post("/views",{nombre:i.trim(),filtros:cm(e),...a&&l?{publica:!0}:{}}),j({kind:"ok",title:"Vista guardada",detail:i.trim()}),s(""),n.reload())}),d=X(async u=>{await q.del(`/views/${u.id}`),j({kind:"ok",title:"Vista borrada",detail:u.nombre}),n.reload()});return n.data?t`<div class="flex flex-wrap items-end gap-3" role="group" aria-label="Vistas guardadas">
    <${x} id="vistas-abrir" label="Vistas guardadas">
      <${z}
        id="vistas-abrir"
        value=""
        onChange=${u=>{let g=n.data?.vistas.find(f=>f.id===u);g&&o(g.filtros)}}
        options=${[{value:"",label:n.data.vistas.length?"Abrir una vista":"Todavía no hay vistas"},...n.data.vistas.map(u=>({value:u.id,label:`${u.nombre}${u.publica?" (del equipo)":""}`}))]}
      />
    <//>
    <${x} id="vistas-nombre" label="Guardar esta vista como">
      <${I} id="vistas-nombre" value=${i} onInput=${s} maxLength=${80} placeholder="Pendientes de ERP" />
    <//>
    ${a?t`<${we} id="vistas-equipo" checked=${l} onChange=${p} label="Para todo el equipo" />`:null}
    <${_} variant="secondary" busy=${c.busy} disabled=${!i.trim()} onClick=${()=>c.run()}>Guardar esta vista<//>
    ${n.data.vistas.filter(u=>u.propia||a).map(u=>t`<${_} key=${u.id} variant="secondary" onClick=${()=>d.run(u)}>Borrar «${u.nombre}»<//>`)}
  </div>`:null}function mm({chosen:e,pageIds:o,modules:r,onChoose:a,onDone:n}){let[i,s]=b({kind:"",value:""}),[l,p]=b(null),c=X(async d=>{let u=await q.post("/entries/batch",pm(e,i,d));if(d||u.rechazadas.length){p(u);return}j({kind:"ok",title:"Cambio aplicado",detail:`${u.aplicadas} entrada(s) en un commit`}),p(null),n()});return t`<div class="grid gap-2 p-3 border rounded-xl border-linea/70 bg-superficie" role="group" aria-label="Cambio en lote">
    <div class="flex flex-wrap items-end gap-3">
      <span class="text-nota">${e.length} elegida(s), hasta ${200}</span>
      <${_} variant="secondary" onClick=${()=>a([...new Set([...e,...o])])}>Elegir todas las de esta página<//>
      ${e.length?t`<${_} variant="secondary" onClick=${()=>a([])}>Quitar la elección<//>`:null}
      <${x} id="lote-que" label="Cambiar a todas">
        <${z}
          id="lote-que"
          value=${i.kind}
          onChange=${d=>{s({kind:d,value:""}),p(null)}}
          options=${[{value:"",label:"Elija qué"},{value:"modulo",label:"El módulo"},{value:"tags_agregar",label:"Agregar una etiqueta"},{value:"tags_quitar",label:"Quitar una etiqueta"},{value:"responsable",label:"El responsable"},{value:"archivar",label:"Archivar (se propone una por una)"}]}
        />
      <//>
      ${i.kind==="modulo"?t`<${x} id="lote-modulo" label="Módulo"><${z} id="lote-modulo" value=${i.value} onChange=${d=>s({...i,value:d})} options=${[{value:"",label:"Elija uno"},...r.map(d=>({value:d.id,label:d.titulo}))]} /><//>`:["tags_agregar","tags_quitar","responsable"].includes(i.kind)?t`<${x} id="lote-valor" label=${i.kind==="responsable"?"Usuario":"Etiqueta"}><${I} id="lote-valor" value=${i.value} onInput=${d=>s({...i,value:d})} maxLength=${100} /><//>`:null}
      <${_} variant="secondary" busy=${c.busy} disabled=${!e.length||!i.kind} onClick=${()=>c.run(!0)}>Ver qué cambia<//>
      <${_} busy=${c.busy} disabled=${!l||l.rechazadas.length>0||!l.aplicadas} onClick=${()=>c.run(!1)}>Aplicar<//>
    </div>
    ${l?l.rechazadas.length?t`<div role="alert" class="grid gap-1"><p class="m-0 font-medium text-error">No se aplica a ninguna: ${l.rechazadas.length} no se pueden cambiar así.</p>
              <ul class="grid gap-0.5 pl-5 m-0 text-nota">${l.rechazadas.map(d=>t`<li key=${d.id}><code>${d.id}</code>: ${d.motivo}${d.sugerencia?" (ábrala y propóngalo)":""}</li>`)}</ul></div>`:t`<p class="m-0 text-nota" role="status">Cambian ${l.aplicadas} entrada(s), en un solo commit.</p>`:null}
  </div>`}var gy={verificada:{tone:"ok",label:"Verificada"},"sin-verificar":{tone:"warn",label:"Sin verificar"},devuelta:{tone:"danger",label:"Devuelta"},catalogo:{tone:"info",label:"Catálogo"},referencia:{tone:"neutral",label:"Referencia"}};function ar({value:e}){let o=typeof e=="string"?gy[e]:void 0;return o?t`<${K} tone=${o.tone} dot>${o.label}<//>`:typeof e=="string"&&e?e:"—"}var $y=[{key:"entrada",label:"Entrada",render:e=>t`<${We} mark=${t`<${Ao} type=${e.tipo} />`} to=${`/entradas/${e.id}`} title=${e.titulo} id=${e.id} detail=${e.fragmento} />`},{key:"tipo",label:"Tipo",nowrap:!0,render:e=>ze(e.tipo)},{key:"proyecto",label:"Proyecto",nowrap:!0,render:e=>e.proyecto??"—"},{key:"estado",label:"Estado",nowrap:!0,render:e=>t`<${ko} value=${e.estado} />`},{key:"verificacion",label:"Verificación",nowrap:!0,render:e=>t`<${_o} value=${e.verificacion} />`},{key:"actualizado",label:"Actualizada",nowrap:!0,render:e=>ce(e.actualizado)}],by={key:"confianza",label:"Confianza",nowrap:!0,render:e=>t`<${ar} value=${e.confianza} />`};function va({entries:e,caption:o="Entradas",empty:r="No hay entradas con esos filtros.",verification:a=!0,confidence:n=!1,action:i,chosen:s,onChoose:l}){let p=$y.filter(c=>a||c.key!=="verificacion").map(c=>n&&c.key==="verificacion"?by:c);return s&&l&&p.unshift({key:"elegir",label:"Elegir",nowrap:!0,render:c=>t`<${we} id=${`elegir-${c.id}`} checked=${s.includes(c.id)} onChange=${d=>l(c.id,d)} label=${`Elegir ${c.id}`} />`}),i&&p.push({key:"accion",label:i.label,nowrap:!0,render:i.render}),t`<${le} caption=${o} columns=${p} rows=${e} rowKey=${c=>c.id} empty=${r} />`}var vy="Cargando las entradas…";function hy(e,o,r){return r?o<=e?Y(e,"resultado","resultados"):`${e?`${Y(e,"resultado","resultados")} con todas las palabras y`:"Ningún resultado con todas las palabras;"} ${o-e} con la mayoría de ellas`:Y(e,"entrada","entradas")}function fm({data:e,loading:o,searching:r,offset:a,limit:n,onPage:i,chosen:s,onChoose:l}){if(!e)return o?t`<${U} label="Cargando las entradas" />`:null;let p=e.results??e.entries??[],c=hy(e.total,p.length,r);return t`<div class="group/results group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-busy=${o?"true":void 0}>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${o?vy:c}</p>
    <${va} entries=${p} confidence=${r} chosen=${s} onChoose=${l} />
    ${e.total>n?t`<${uo} offset=${a} limit=${n} total=${e.total} busy=${o} onChange=${i} />`:null}
  </div>`}var gm={value:"*",label:"Todos, también las tablas"},hr={q:"",proyecto:"",familia:"",tipo:"",excluir:"",modulo:"",estado:"",etiqueta:"",desde:"",orden:"",verificacion:"",autor:""},$m=["vigente","borrador","obsoleto","archivado","reportado","en-analisis","resuelto","descartado","propuesta","aceptada","reemplazada","rechazada"],bm=[{value:"",label:"Actualizadas primero"},{value:"creado",label:"Creadas primero"},{value:"titulo",label:"Por título"}],en=[{value:"fix,funcionalidad,opcion-nueva",label:"Cambios (fix, funcionalidad y opción nueva)"},{value:"fix,funcionalidad,decision,conocimiento,opcion-nueva,arquitectura",label:"Conocimiento (todos sus tipos)"},{value:"proyecto,modulo,opcion,documento",label:"Catálogo (proyecto, módulo, opción y documento)"}],vm=/^\d{4}-\d{2}-\d{2}$/,hm=Object.keys(hr);function _m(e,o,r=[]){let a={...hr,...e},n=new URLSearchParams({limit:String(50)});o&&n.set("cursor",String(o)),a.proyecto&&n.set("project",a.proyecto),a.familia&&n.set("familia",a.familia);let i=a.tipo.split(",");a.tipo?a.tipo!=="*"&&n.set("tipo",a.excluir&&r.length?r.filter(l=>!i.includes(l)).join(","):a.tipo):n.set("excluir_tipo","tabla"),a.modulo&&n.set("modulo",a.modulo),a.estado&&n.set("estado",a.estado),a.etiqueta.trim()&&n.set("tags",a.etiqueta.trim()),a.verificacion&&n.set("verificacion",a.verificacion),a.autor.trim()&&n.set("autor",a.autor.trim()),vm.test(a.desde)&&n.set("actualizado_desde",a.desde);let s=a.q.trim();return s?(n.set("q",s),`/entries/search?${n}`):(a.orden&&n.set("orden",a.orden),`/entries?${n}`)}function ym(e){let o={};for(let r of hm)e[r]&&(o[r]=e[r]);return o}function xm(e){let o=hm.filter(r=>typeof e[r]=="string"&&e[r]!=="");if(o.length)return{...hr,...Object.fromEntries(o.map(r=>[r,e[r]]))}}function wm(e){return e.desde&&!vm.test(e.desde)?{desde:"Escriba la fecha como AAAA-MM-DD."}:{}}function km(e){return!!(e.modulo||e.excluir||e.familia||e.autor||e.verificacion||e.etiqueta||e.desde||e.orden)}function on(e,o){return[{value:"",label:o},...(e??[]).map(r=>({value:r,label:ze(r)}))]}var _y=[{value:"",label:"Todas"},{value:"pendiente",label:"Pendientes (como la cola)"},{value:"verificado",label:"Verificadas"},{value:"devuelta",label:"Devueltas a su autor"},{value:"no-verificable",label:"No verificables"}],yy=[{value:"",label:"Todos"},...$m.map(e=>({value:e,label:e}))];function xy(e){return Object.values(e).some(Boolean)}var Cm="Escriba al menos 2 caracteres, o deje el campo vacío para ver la lista.";function wy(e,o,r={}){let a=o?.trim()??"",n=xm({...r,q:a.length>=2?a:""});return n?{filters:n,offset:0}:e}function Am({params:e={}}){let[o,r]=Xe("entradas",{filters:hr,offset:0},S=>wy(S,e.q,e)),a=(e.q?.trim()??"").length===1,[n,i]=b({q:a?e.q?.trim()??"":o.filters.q,autor:o.filters.autor,etiqueta:o.filters.etiqueta,desde:o.filters.desde}),[s,l]=b(a?{q:Cm}:{}),p=R("/projects?limit=1"),c=R("/config"),{filters:d}=o,u=be(),g=se(u?.user.role??"","revisor"),[f,m]=b([]),v=R(d.proyecto?`/projects/${d.proyecto}/modules`:null),$=R(_m(d,o.offset,c.data?.tipos??[]));Io($.data?.total,o.offset,50,S=>r({filters:d,offset:S}));let w=S=>{r({filters:S,offset:0}),Xa("/entradas",ym(S))},h=(S,V)=>{i({...n,[S]:V}),l({...s,[S]:""})},k=S=>{S.preventDefault();let V={...d,q:n.q.trim(),autor:n.autor.trim(),etiqueta:n.etiqueta.trim(),desde:n.desde.trim()},E={...wm(V),...V.q.length===1?{q:Cm}:{}};l(E),!Object.values(E).some(Boolean)&&(w(V),$.reload())},C=()=>{i({q:"",autor:"",etiqueta:"",desde:""}),l({}),w(hr)},y=p.data?.familias??[],L=d.q!=="",O=[{value:"",label:d.proyecto?"Todos":"Elija un proyecto"},...(v.data??[]).map(S=>({value:S.id,label:`${S.codigo_modulo??S.id} · ${S.titulo}`}))],M=t`<${H} to="/entradas/eliminadas" variant="secondary">Eliminadas<//>
    <${H} to=${qo("/entradas/nueva",{proyecto:d.proyecto})} variant="primary">Nueva entrada<//>`,F=(S,V=!1)=>[s[S]?`entradas-${S}-error`:"",V?"entradas-nota":""].filter(Boolean).join(" ")||void 0;return t`<${J}
    help=${_e("/entradas")} title="Entradas" actions=${M}>
    <form class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="search" aria-label="Buscar entradas" onSubmit=${k}>
      <${x} id="entradas-q" label="Buscar" error=${s.q} wide>
        <${I}
          id="entradas-q"
          type="search"
          value=${n.q}
          onInput=${S=>h("q",S)}
          placeholder="cobro duplicado"
          maxLength=${500}
          autocomplete="off"
          invalid=${!!s.q}
          describedBy=${F("q",!0)}
        />
      <//>
      <${x} id="entradas-proyecto" label="Proyecto">
        <${Me}
          id="entradas-proyecto"
          value=${d.proyecto}
          onChange=${S=>w({...d,proyecto:S,familia:"",modulo:""})}
          first="Todos"
        />
      <//>
      <${x} id="entradas-tipo" label="Tipo" wide>
        <${z}
          id="entradas-tipo"
          value=${d.tipo}
          onChange=${S=>w({...d,tipo:S,excluir:S&&S!=="*"?d.excluir:""})}
          options=${[...on(c.data?.tipos,"Todos menos las tablas del mapa"),gm,...en]}
        />
      <//>
      <${x} id="entradas-estado" label="Estado">
        <${z} id="entradas-estado" value=${d.estado} onChange=${S=>w({...d,estado:S})} options=${yy} />
      <//>
      <div class="flex flex-wrap items-center gap-x-4 gap-y-3 [grid-column:1_/_-1]">
      <details class="open:basis-full [&>div]:grid [&>div]:items-start [&>div]:gap-3 [&>summary]:w-fit [&>div]:mt-3 [&>summary]:text-nota [&>summary]:font-medium [&>summary]:text-accion [&>div]:animate-cae [&>div]:[grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))]" open=${km(d)}>
        <summary>Más filtros: módulo, familia, autor, verificación, etiqueta, fecha y orden</summary>
        <div>
          <${x} id="entradas-modulo" label="Módulo">
            <${z}
              id="entradas-modulo"
              value=${d.modulo}
              onChange=${S=>w({...d,modulo:S})}
              options=${O}
              disabled=${!d.proyecto}
            />
          <//>
          <div class="flex items-center min-h-8.5 self-end">
            <${we}
              id="entradas-excluir"
              checked=${d.excluir==="1"}
              disabled=${!d.tipo||d.tipo==="*"}
              onChange=${S=>w({...d,excluir:S?"1":""})}
              label="Todos menos el tipo elegido"
            />
          </div>
          ${y.length?t`<${x} id="entradas-familia" label="Familia" hint="Todos los proyectos de la familia, como los forks de un mismo producto.">
                  <${z}
                    id="entradas-familia"
                    value=${d.familia??""}
                    onChange=${S=>w({...d,familia:S,proyecto:"",modulo:""})}
                    options=${[{value:"",label:"Todas"},...y.map(S=>({value:S,label:S}))]}
                    describedBy="entradas-familia-hint"
                  />
                <//>`:null}
          <${x} id="entradas-autor" label="Autor">
            <${I}
              id="entradas-autor"
              value=${n.autor}
              onInput=${S=>h("autor",S)}
              placeholder="Su usuario, como jojeda"
              maxLength=${100}
              autocomplete="off"
              describedBy="entradas-nota"
            />
          <//>
          <${x} id="entradas-verificacion" label="Verificación">
            <${z}
              id="entradas-verificacion"
              value=${d.verificacion}
              onChange=${S=>w({...d,verificacion:S})}
              options=${_y}
              describedBy="entradas-nota"
            />
          <//>
          <${x} id="entradas-etiqueta" label="Etiqueta" error=${s.etiqueta}>
            <${I}
              id="entradas-etiqueta"
              value=${n.etiqueta}
              onInput=${S=>h("etiqueta",S)}
              placeholder="cobranza"
              maxLength=${60}
              autocomplete="off"
            />
          <//>
          <${x} id="entradas-desde" label="Actualizadas desde" error=${s.desde}>
            <${I}
              id="entradas-desde"
              value=${n.desde}
              onInput=${S=>h("desde",S)}
              placeholder="AAAA-MM-DD"
              maxLength=${10}
              autocomplete="off"
              invalid=${!!s.desde}
              describedBy=${F("desde",!0)}
            />
          <//>
          <${x} id="entradas-orden" label="Orden">
            <${z}
              id="entradas-orden"
              value=${L?"":d.orden}
              onChange=${S=>w({...d,orden:S})}
              options=${bm}
              describedBy="entradas-nota"
              disabled=${L}
            />
          <//>
        </div>
      </details>
      <details class="open:basis-full text-nota text-suave [&_ol]:grid [&_ol]:gap-1 [&>summary]:w-fit [&_ol]:max-w-3xl [&_p]:mt-1.5 [&_ol]:mt-1.5 [&_ol]:pl-5 [&_ol]:list-decimal group-[:not([data-portada])]/page-header:[&>summary]:text-accion-2 group-[&]/page-header-portada:text-white group-[&]/page-header-portada:[&>summary]:text-white [&>summary]:font-medium [&>summary]:text-accion [&_p]:[max-width:72ch] [&_ol]:animate-cae">
        <summary>Cómo se ordena la lista</summary>
        <p id="entradas-nota" class="text-nota">
          Con texto, primero van las entradas que tienen todas las palabras, por relevancia y confianza: lo verificado sube; lo devuelto, el catálogo y las tablas sin descripción bajan. El autor, la verificación y la fecha filtran también la búsqueda; el orden lo da la relevancia. Sin texto, el orden es el elegido. «Pendientes» cuenta lo mismo que la cola de verificación. Los filtros se recuerdan mientras esta pestaña del navegador siga abierta.
        </p>
      </details>
      <span class="flex flex-wrap items-center gap-2 ml-auto">
        <${_} type="submit">Buscar<//>
        <${_} variant="secondary" disabled=${!xy(d)&&!n.q&&!n.autor&&!n.etiqueta&&!n.desde} onClick=${C}>Quitar los filtros<//>
      </span>
      </div>
    </form>
    ${p.error?t`<${T} ...${p.error} onRetry=${p.reload} />`:null}
    ${c.error?t`<${T} ...${c.error} onRetry=${c.reload} />`:null}
    ${$.error?t`<${T} ...${$.error} onRetry=${$.reload} />`:null}
    <${um} filters=${d} onOpen=${S=>w({...hr,...S})} />
    ${g?t`<${mm}
            chosen=${f}
            pageIds=${($.data?.results??$.data?.entries??[]).map(S=>S.id)}
            modules=${v.data??[]}
            onChoose=${m}
            onDone=${()=>{m([]),$.reload()}}
          />`:null}
    <${fm}
      data=${$.data}
      loading=${$.loading}
      searching=${L}
      offset=${o.offset}
      limit=${50}
      onPage=${S=>r({filters:d,offset:S})}
      chosen=${g?f:void 0}
      onChoose=${g?(S,V)=>m(V?[...f,S]:f.filter(E=>E!==S)):void 0}
    />
  <//>`}function Rm({rows:e,onRestore:o}){let r=[{key:"entrada",label:"Entrada",render:a=>t`<strong>${a.titulo}</strong><br /><code>${a.id}</code>`},{key:"tipo",label:"Tipo",nowrap:!0,render:a=>ze(a.tipo)},{key:"eliminada",label:"Eliminada",nowrap:!0,render:a=>t`${ee(a.eliminada_en)}<br /><span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${a.eliminada_por}</span>`},{key:"motivo",label:"Motivo",render:a=>t`${a.motivo??"—"}${a.propuesta?t`<br /><${H} to=${`/propuestas/${a.propuesta}`}>${a.propuesta}<//>`:null}`},...o?[{key:"accion",label:"Acción",nowrap:!0,render:a=>t`<${_} variant="secondary" size="sm" onClick=${()=>o(a)}>Restaurar<//>`}]:[]];return t`<${le}
    caption="Entradas eliminadas"
    columns=${r}
    rows=${e}
    rowKey=${a=>a.id}
    empty="No hay entradas eliminadas en estas páginas."
  />`}var ky=20,as=500;function Tm({params:e={}}){let o=be(),r=se(o?.user.role??"","admin"),[a,n]=b(e.proyecto??""),[i,s]=b({key:"",rows:[],next:void 0}),[l,p]=b(null),[c,d]=b(""),[u,g]=b(""),f=Ce(),m=`/entries/deleted?${new URLSearchParams({limit:String(ky),...a?{project:a}:{}})}`,v=R(m),$=`${m}@${v.data?.results[0]?.commit??""}`,w=i.key===$?i:{key:$,rows:[],next:v.data?.next_cursor},h=X(async()=>{if(!w.next)return;let O=await q.get(`${m}&cursor=${w.next}`);s({key:$,rows:[...w.rows,...O.results],next:O.next_cursor})}),k=X(async O=>{let M=await q.post(`/entries/${O.id}/restore`,{motivo:c.trim()});j({kind:"ok",title:`${O.id} restaurada`,detail:`Commit ${$e(M.commit??"")}`}),s({key:"",rows:[],next:void 0}),v.reload()}),C=O=>{d(""),g(""),p(O)},y=async()=>{if(!l)return;let O=c.trim();if(O.length<5||O.length>as){g(`Explique el motivo en 5 a ${as} caracteres: queda en el historial.`),f("eliminada-motivo");return}await k.run(l),p(null)},L=v.data?[...v.data.results,...w.rows]:[];return t`<${J} title="Entradas eliminadas">
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Lo que se eliminó de la base, de lo más reciente a lo más antiguo, con quién lo eliminó, cuándo y el motivo de la propuesta que lo hizo. ${r?"Restaurar devuelve la entrada como estaba antes de eliminarse; un documento vuelve con su archivo.":"Restaurar lo hace el administrador."}
    </p>
    <div class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${x} id="eliminadas-proyecto" label="Proyecto">
        <${Me} id="eliminadas-proyecto" value=${a} onChange=${n} first="Todos" />
      <//>
    </div>
    ${v.error?t`<${T} ...${v.error} onRetry=${v.reload} />`:null}
    ${v.data?t`<${Rm} rows=${L} onRestore=${r?C:void 0} />`:v.loading?t`<${U} label="Cargando lo eliminado" />`:null}
    ${w.next?t`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} variant="secondary" busy=${h.busy} onClick=${()=>h.run()}>Ver más<//></div>`:null}
    <${ue}
      id="restaurar-eliminada"
      open=${l!==null}
      title=${l?`¿Restaurar ${l.id}?`:""}
      description="Vuelve como estaba antes de eliminarse, en su lugar de siempre. Es un cambio nuevo: el historial conserva todo."
      confirmLabel="Restaurar"
      busy=${k.busy}
      onConfirm=${y}
      onCancel=${()=>p(null)}
    >
      <${x} id="eliminada-motivo" label="Motivo" error=${u}>
        <${ne}
          id="eliminada-motivo"
          value=${c}
          onInput=${O=>{d(O),g("")}}
          rows=${3}
          maxLength=${as}
          invalid=${!!u}
          describedBy=${u?"eliminada-motivo-error":void 0}
          required
        />
      <//>
    <//>
  <//>`}var Lm=5,rn=120,Pm=30,qm={fix:"estado_cambio",funcionalidad:"estado_cambio",decision:"estado_decision"},Mr={estado_cambio:["reportado","en-analisis","resuelto","descartado"],estado_decision:["propuesta","aceptada","reemplazada","rechazada"]},Ey={repositorio:"Escriba la URL del repositorio: un cambio resuelto lleva su evidencia.",rama:"Escriba la rama en la que está el commit.",commits:"Escriba al menos un commit, uno por línea; sin un commit subido, el estado real es en-analisis."},Bm=["fix","funcionalidad","opcion-nueva"],Sy={conocimiento:{subtipo:"hallazgo"}};function Om(e){return e.filter(o=>o!=="modulo")}function an(e){return{modulo:e==="opcion"?"required":e==="opcion-nueva"?"none":"optional",...qm[e]?{estado:qm[e]}:{},afecta:Bm.includes(e),opcion:e==="opcion-nueva"}}function _a(e){return it(e,{confidencialidad:"interna",...Sy[e]??{}}).filter(o=>!Ei.includes(o.name))}function ts(e,o,r=""){return{proyecto:e,tipo:o,titulo:"",modulo:r,opcion:"",estado:"",afecta:Bm.includes(o)?r:"",relacionados:"",campos:Object.fromEntries(_a(o).map(a=>[a.name,st(a)])),secciones:{},allow_similar:!1,parecida:"",distinta_porque:""}}function Nm(e,o){let r=ts(e.proyecto,o);return{...e,tipo:o,estado:r.estado,campos:r.campos}}function ha(e){return e.split(`
`).map(o=>o.trim()).filter(Boolean)}function Dm(e){if(e.length>Pm)return`Escriba hasta ${Pm} IDs.`;let o=e.find(r=>!He.test(r));return o?`«${o}» no es el ID de una entrada: escriba uno por línea, como MOD-ERP-CXC.`:void 0}function Mm(e,{types:o,sections:r,maxBodyBytes:a,similar:n=[]}){let i={},s=an(e.tipo);Ye.test(e.proyecto)||(i.proyecto="Elija el proyecto."),o.includes(e.tipo)||(i.tipo="Elija el tipo de entrada.");let l=e.titulo.trim();(l.length<Lm||l.length>rn)&&(i.titulo=`Escriba un título de ${Lm} a ${rn} caracteres.`),s.modulo==="required"&&!e.modulo&&(i.modulo="Elija el módulo: una opción pertenece a uno.");let p=e.opcion.trim();if(s.opcion&&!(p.startsWith("OPC-")&&He.test(p))&&(i.opcion="Escriba el ID de la opción, como OPC-ERP-CXC-ANTICIPOS."),s.estado&&!Mr[s.estado].includes(e.estado)&&(i.estado="Elija el estado."),s.estado==="estado_cambio"&&e.estado==="resuelto")for(let[f,m]of Object.entries(Ey)){let v=e.campos[f];(typeof v!="string"||!v.trim())&&(i[f]=m)}let c=e.campos.rama;typeof c=="string"&&/\s/.test(c.trim())&&(i.rama="La rama se escribe sin espacios, como master o feature/cobros.");let d=ha(e.afecta),u=Dm(d);u?i.afecta=u:s.afecta&&!d.length&&(i.afecta="Escriba al menos un módulo u opción que afecta, como MOD-ERP-CXC.");let g=Dm(ha(e.relacionados));g&&(i.relacionados=g),Object.assign(i,lt(_a(e.tipo),e.campos));for(let f of r){let m=e.secciones[f]??"";if(m.length>2e5||a!==void 0&&new TextEncoder().encode(m).length>a){i.secciones=`«${f}» es demasiado larga: acórtela.`;break}}return Object.assign(i,Cy(e,n)),i}var Im=20;function Cy(e,o){if(!e.allow_similar||!o.some(a=>a.motivos?.length))return{};let r=e.parecida??"";return r?r==="distinta"&&(e.distinta_porque??"").trim().length<Im?{distinta_porque:`Diga por qué no es la misma: ${Im} caracteres o más.`}:{}:{parecida:"Elija con cuál se relaciona, o diga que es distinta."}}function Ay(e){let o=e.parecida??"";return o==="distinta"?{distinta_porque:(e.distinta_porque??"").trim()}:He.test(o)?{relacionada_con:o}:!0}function tn(e){let o={incidencia:"misma incidencia",commits:"commits en común",titulo:"título parecido"};return(e??[]).map(r=>o[r]??r).join(", ")}function Ry(e,o){if(typeof o=="boolean")return o||void 0;if(e.kind==="link")return Array.isArray(o)?o[0]:void 0;if(o===void 0||Array.isArray(o))return o;if(e.kind==="list"){let r=ha(o);return r.length?r:void 0}return o.trim()||void 0}function ns(e,o){let r=an(e.tipo),a={};for(let l of _a(e.tipo)){let p=Ry(l,e.campos[l.name]);p!==void 0&&(a[l.name]=p)}r.opcion&&(a.opcion=e.opcion.trim());let n=Object.fromEntries(o.flatMap(l=>e.secciones[l]?.trim()?[[l,e.secciones[l]]]:[])),i=ha(e.afecta),s=ha(e.relacionados);return{project:e.proyecto,tipo:e.tipo,titulo:e.titulo.trim(),...r.modulo!=="none"&&e.modulo?{modulo:e.modulo}:{},...r.estado?{estado:e.estado}:{},...i.length?{afecta:i}:{},...s.length?{relacionados:s}:{},...Object.keys(a).length?{campos:a}:{},...Object.keys(n).length?{secciones:n}:{},...e.allow_similar?{allow_similar:Ay(e)}:{}}}function jm(e,o,r){let{project:a,...n}=ns(e,o);return{project:a,tipo_cambio:"crear",nueva_entrada:n,motivo:r.trim()}}function is(e){let[o="",r=""]=e.split(".");return o==="campos"&&r?r:o==="estado_cambio"||o==="estado_decision"?"estado":o}function nn({label:e,items:o}){return o.length?t`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <p class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">${e}</p>
    <ul class="grid gap-1 p-0 list-none">
      ${o.map(r=>{let a=tn(r.motivos);return t`<li key=${r.id}><${Ne} id=${r.id} /> ${r.titulo}${a?t` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">(${a})</span>`:null}</li>`})}
    </ul>
  </div>`:null}var Ty={},Ly={query:"",results:void 0,busy:!1,onQuery:()=>{},onSearch:()=>{}},Py={estado_cambio:"Lo que se sabe hoy: reportado (sin arreglo), en-analisis (en curso o sin probar), resuelto (con commit subido y pruebas: pide repositorio, rama y commits) o descartado. Verificada la marca una persona en la cola de verificación.",estado_decision:"Propuesta (en discusión), aceptada, reemplazada por otra o rechazada."},jr=e=>["proyecto","tipo","titulo","modulo","opcion","estado","afecta","relacionados","parecida","distinta_porque"].includes(e)?`entrada-${e}`:`entrada-campo-${e}`;function zm({initial:e,draftKey:o,modules:r,types:a,sectionsOf:n,maxBodyBytes:i,busy:s,error:l,fieldErrors:p=Ty,similar:c=[],search:d=Ly,onProjectChange:u,onSubmit:g,onCancel:f}){let[m,v]=Pe(`${o}:valores`,e),[$,w]=Pe(`${o}:seccion`,""),[h,k]=b({}),[C,y]=b(""),L=Ce();so(JSON.stringify(m)!==JSON.stringify(e),vr),W(()=>{Object.keys(p).length&&k(P=>({...P,...p}))},[p]);let O=an(m.tipo),M=m.tipo?_a(m.tipo):[],F=n[m.tipo]??[],S=F.includes($)?$:F[0]??"",V=P=>k(re=>re[P]?{...re,[P]:void 0}:re),E=(P,re)=>{v(ye=>P==="tipo"?Nm(ye,String(re)):{...ye,[P]:re}),V(P),P==="proyecto"&&(v(ye=>({...ye,modulo:""})),u(String(re)))},A=(P,re)=>{v(ye=>({...ye,campos:{...ye.campos,[P]:re}})),V(P)},B=P=>{if(P.preventDefault(),s)return;let re=Mm(m,{types:a,sections:F,maxBodyBytes:i,similar:c});k(re);let Ae=["parecida","distinta_porque","proyecto","tipo","titulo","modulo","opcion","estado","afecta","relacionados",...M.map(Re=>Re.name)].find(Re=>re[Re]);Ae?L(jr(Ae)):re.secciones?L("entrada-seccion-contenido"):g(m)},Z=(P,re=!1)=>[re?`${jr(P)}-hint`:"",h[P]?`${jr(P)}-error`:""].filter(Boolean).join(" ")||void 0,te=P=>{let re=jr(P.name),ye=m.campos[P.name];if(P.kind==="boolean")return t`<${we} key=${P.name} id=${re} checked=${ye===!0} onChange=${ro=>A(P.name,ro)} label=${P.label} />`;let Ae=typeof ye=="string"?ye:"",Re=ro=>A(P.name,ro),Ve=!!h[P.name],Ke;if(P.kind==="choice"){let ro=(P.options??[]).map(N=>({value:N,label:N||"(sin valor)"}));Ke=t`<${z} id=${re} value=${Ae} onChange=${Re} options=${ro} invalid=${Ve} describedBy=${Z(P.name)} />`}else P.kind==="list"||P.kind==="longtext"?Ke=t`<${ne} id=${re} value=${Ae} onInput=${Re} rows=${3} invalid=${Ve} describedBy=${Z(P.name,P.kind==="list")} />`:Ke=t`<${I}
        id=${re}
        value=${Ae}
        onInput=${Re}
        placeholder=${P.kind==="date"?"AAAA-MM-DD":void 0}
        autocomplete="off"
        invalid=${Ve}
        describedBy=${Z(P.name)}
      />`;let Eo=P.value===void 0?`${P.label} (opcional)`:P.label;return t`<${x} key=${P.name} id=${re} label=${Eo} hint=${P.kind==="list"?"Uno por línea.":void 0} error=${h[P.name]}>
      ${Ke}
    <//>`},G=(P,re,ye)=>t`<${Nr}
    id=${jr(P)}
    query=${C===P?d.query:""}
    results=${C===P?d.results:void 0}
    exclude=${re}
    busy=${C===P&&d.busy}
    placeholder="título o ID"
    invalid=${!!h[P]}
    describedBy=${Z(P,!0)}
    onQuery=${Ae=>{y(P),d.onQuery(Ae)}}
    onSearch=${()=>d.onSearch({...m.proyecto?{project:m.proyecto}:{},...P==="opcion"?{tipo:"opcion"}:{}})}
    onPick=${ye}
  />`,de=(P,re,ye)=>{let Ae=m[P].split(`
`).map(Re=>Re.trim()).filter(Boolean);return t`<${x} id=${jr(P)} label=${ye?re:`${re} (opcional)`} hint="Búsquela por su título o su ID y elíjala." error=${h[P]}>
      ${G(P,Ae,Re=>E(P,[...Ae,Re].join(`
`)))}
      ${Ae.length?t`<ul class="grid gap-1 p-0 list-none" aria-label=${re}>
              ${Ae.map(Re=>t`<li key=${Re}>
                  <code>${Re}</code>
                  <${_} variant="ghost" size="sm" onClick=${()=>E(P,Ae.filter(Ve=>Ve!==Re).join(`
`))}>Quitar<//>
                </li>`)}
            </ul>`:null}
    <//>`},ie=[{value:"",label:m.proyecto?r?O.modulo==="required"?"Elija el módulo":"Ninguno: es del proyecto":"Cargando los módulos…":"Elija primero el proyecto"},...(r??[]).map(P=>({value:P.id,label:`${P.codigo_modulo??P.id} · ${P.titulo}`}))],pe=P=>!!m.secciones[P]?.trim();return t`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${B} noValidate>
    ${l?t`<${T} ...${l} />`:null}
    <${nn} label="Entradas parecidas" items=${c} />
    ${c.length||m.allow_similar?t`<${we}
            id="entrada-parecidas"
            checked=${m.allow_similar}
            onChange=${P=>E("allow_similar",P)}
            label="Crearla aunque haya entradas parecidas"
          />`:null}
    ${m.allow_similar&&c.length?t`<${x} id="entrada-parecida" label="Cómo se relaciona con las parecidas" error=${h.parecida}>
            <${z}
              id="entrada-parecida"
              value=${m.parecida??""}
              onChange=${P=>E("parecida",P)}
              options=${[{value:"",label:"Elija una"},...c.map(P=>({value:P.id,label:`Se relaciona con ${P.id}${P.motivos?.length?` (${tn(P.motivos)})`:""}`})),{value:"distinta",label:"Es distinta de todas"}]}
              invalid=${!!h.parecida}
              describedBy=${Z("parecida")}
            />
          <//>`:null}
    ${m.allow_similar&&m.parecida==="distinta"?t`<${x} id="entrada-distinta_porque" label="Por qué no es la misma" hint="Queda en el historial de la entrada." error=${h.distinta_porque}>
            <${ne}
              id="entrada-distinta_porque"
              value=${m.distinta_porque??""}
              onInput=${P=>E("distinta_porque",P)}
              rows=${2}
              invalid=${!!h.distinta_porque}
              describedBy=${Z("distinta_porque",!0)}
            />
          <//>`:null}
    <${x} id="entrada-proyecto" label="Proyecto" error=${h.proyecto}>
      <${Me}
        id="entrada-proyecto"
        value=${m.proyecto}
        onChange=${P=>E("proyecto",P)}
        first="Elija el proyecto"
        invalid=${!!h.proyecto}
        describedBy=${Z("proyecto")}
      />
    <//>
    <${x} id="entrada-tipo" label="Tipo" error=${h.tipo}>
      <${z}
        id="entrada-tipo"
        value=${m.tipo}
        onChange=${P=>E("tipo",P)}
        options=${[...m.tipo?[]:[{value:"",label:"Elija el tipo"}],...a.map(P=>({value:P,label:ze(P)}))]}
        invalid=${!!h.tipo}
        describedBy=${Z("tipo")}
      />
    <//>
    <${x} id="entrada-titulo" label="Título" error=${h.titulo}>
      <${I}
        id="entrada-titulo"
        value=${m.titulo}
        onInput=${P=>E("titulo",P)}
        maxLength=${rn}
        autocomplete="off"
        invalid=${!!h.titulo}
        describedBy=${Z("titulo")}
      />
    <//>
    ${m.tipo&&O.modulo!=="none"?t`<${x} id="entrada-modulo" label=${O.modulo==="required"?"Módulo":"Módulo (opcional)"} error=${h.modulo}>
            <${z}
              id="entrada-modulo"
              value=${m.modulo}
              onChange=${P=>E("modulo",P)}
              options=${ie}
              invalid=${!!h.modulo}
              describedBy=${Z("modulo")}
            />
          <//>`:null}
    ${O.opcion?t`<${x} id="entrada-opcion" label="Opción" hint="La opción que se agrega: búsquela y elíjala; la nota toma su módulo." error=${h.opcion}>
            ${G("opcion",m.opcion?[m.opcion]:[],P=>E("opcion",P))}
            ${m.opcion?t`<p>Elegida: <code>${m.opcion}</code> <${_} variant="ghost" size="sm" onClick=${()=>E("opcion","")}>Quitar<//></p>`:null}
          <//>`:null}
    ${O.estado?t`<${x} id="entrada-estado" label="Estado" hint=${Py[O.estado]} error=${h.estado}>
            <${z}
              id="entrada-estado"
              value=${m.estado}
              onChange=${P=>E("estado",P)}
              options=${[{value:"",label:"Elija el estado"},...Mr[O.estado].map(P=>({value:P,label:P}))]}
              invalid=${!!h.estado}
              describedBy=${Z("estado",!0)}
            />
          <//>`:null}
    ${m.tipo?de("afecta","Afecta",O.afecta):null} ${m.tipo?de("relacionados","Relacionados",!1):null}
    ${M.map(te)}
    ${F.length?t`<fieldset class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo>
            <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">Secciones</legend>
            <${x} id="entrada-seccion" label="Sección" hint="Las que quedan vacías se completan después.">
              <${z}
                id="entrada-seccion"
                value=${S}
                onChange=${w}
                options=${F.map(P=>({value:P,label:pe(P)?`${P} (con texto)`:P}))}
                describedBy="entrada-seccion-hint"
              />
            <//>
            <${x} id="entrada-seccion-contenido" label=${`Contenido de «${S}»`} hint="En Markdown." error=${h.secciones}>
              <${ne}
                key=${S}
                id="entrada-seccion-contenido"
                value=${m.secciones[S]??""}
                onInput=${P=>{v(re=>({...re,secciones:{...re.secciones,[S]:P}})),V("secciones")}}
                rows=${10}
                code
                invalid=${!!h.secciones}
                describedBy=${["entrada-seccion-contenido-hint",h.secciones?"entrada-seccion-contenido-error":""].filter(Boolean).join(" ")}
              />
            <//>
          </fieldset>`:null}
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${s}>Crear la entrada<//>
      <${_} variant="secondary" disabled=${s} onClick=${f}>Cancelar<//>
    </div>
  </form>`}function xa(e){return!e.delicada||e.estado_propuesta!=="pendiente"?void 0:(Array.isArray(e.aprobaciones)?e.aprobaciones.length:e.aprobaciones??0)>=1?"Falta una aprobación":"Necesita dos aprobaciones"}function Hm(e,o){return(e??[]).some(r=>r.por===o)}var qy={crear:"Crear una entrada",eliminar:"Eliminar la entrada",archivar:"Archivar la entrada",reemplazar_cuerpo:"Reemplazar el contenido",renombrar:"Renombrar",mover:"Mover a otro módulo",cambiar_campos:"Cambiar campos",retirar:"Retirar la entrada",reactivar:"Reactivar la entrada",marcar_restringida:"Restringir o quitar la restricción",otro:"Otro cambio (de antes)"},yr=[{name:"datos_personales",label:"Datos personales"},{name:"datos_pago",label:"Datos de pago"},{name:"toca_autenticacion",label:"Toca la autenticación"},{name:"toca_multitenencia",label:"Toca la multitenencia"}],Dy=["obsoleto","archivado"];function nr(e){return qy[String(e)]??String(e??"—")}var Iy=/````markdown\n([\s\S]*?)\n````/,Gm=/````json\n([\s\S]*?)\n````/,Fm=3,sn=2e3,ya=5,tr=2e3,Um=5,ln=120;function Km(e){let o=Iy.exec(e);return o?`${(o[1]??"").trim()}
`:void 0}function Qm(e){let o=Gm.exec(e);if(o)try{let r=JSON.parse(o[1]??"");return r&&typeof r=="object"&&typeof r.tipo=="string"&&typeof r.titulo=="string"?r:void 0}catch{return}}function ls(e,o){return $o(e.solicitante)===`USR-${o}`}function Wm(e){let o=Gm.exec(e);if(o)try{let r=JSON.parse(o[1]??"");return Array.isArray(r)&&r.length>0&&r.every(n=>n?.op==="set_field"||n?.op==="add_relation")?r:void 0}catch{return}}function Ym(e){if(!e)return"La versión que vio la propuesta ya no está en el historial de la entrada.";let o=[...e.cuerpo?["el contenido"]:[],...e.campos.length?[`${e.campos.length===1?"el campo":"los campos"} ${e.campos.map(eo).join(", ")}`]:[]];return o.length?`Cambió ${o.join(" y ")}.`:"Cambió el archivo de la entrada."}function Xm(e){return e.vigencia?.al_dia===!1}function Jm(e,o){return se(o.role,"revisor")||ls(e,o.user)}function Zm(e){let o=e.trim().length;return o>=Fm&&o<=sn?void 0:`Explique la decisión en ${Fm} a ${sn} caracteres: queda en la propuesta.`}var By=4e6;function ef(e,o){let r=e.replace(/\n$/,"").split(`
`),a=o.replace(/\n$/,"").split(`
`),n="@@ contenido actual → contenido propuesto @@";if(r.length*a.length>By)return[n,...r.map(d=>`-${d}`),...a.map(d=>`+${d}`)].join(`
`);let i=a.length+1,s=new Uint32Array((r.length+1)*i);for(let d=r.length-1;d>=0;d--)for(let u=a.length-1;u>=0;u--)s[d*i+u]=r[d]===a[u]?(s[(d+1)*i+u+1]??0)+1:Math.max(s[(d+1)*i+u]??0,s[d*i+u+1]??0);let l=[n],p=0,c=0;for(;p<r.length&&c<a.length;)r[p]===a[c]?(l.push(` ${r[p++]}`),c++):(s[(p+1)*i+c]??0)>=(s[p*i+c+1]??0)?l.push(`-${r[p++]}`):l.push(`+${a[c++]}`);for(;p<r.length;)l.push(`-${r[p++]}`);for(;c<a.length;)l.push(`+${a[c++]}`);return l.join(`
`)}var of=["renombrar","mover","retirar","reactivar","archivar","marcar_restringida","eliminar","reemplazar_cuerpo","cambiar_campos"],Vm=["proyecto","indice","usuario","propuesta","solicitud"],Oy=["indice","usuario","propuesta","documento","solicitud"];function rf(e,o,r=!1,a=0){let n=String(e.tipo??"");if(Vm.includes(n)&&!se(o,"admin"))return[];let i=Dy.includes(String(e.estado??""));return of.filter(s=>s==="archivar"||s==="retirar"?!i:s==="reactivar"?i:s==="mover"?n!=="modulo"&&!Vm.includes(n):s==="reemplazar_cuerpo"?!r:s==="eliminar"?a===0:s==="cambiar_campos"?!Oy.includes(n)||se(o,"admin"):!0)}function af(e){let o=e.confidencialidad;return o!==void 0&&o!=="interna"||yr.some(r=>e[r.name]===!0)}function tf(e,o){if(e==="proponer_renombrar")return"renombrar";if(e==="proponer_mover")return"mover";if(e==="proponer_archivar")return"archivar";if(e==="proponer_retirar")return"retirar";if(e==="proponer_reactivar")return"reactivar";if(e==="proponer_restringir")return"marcar_restringida";if(e==="proponer")return o.some(r=>r.op==="replace_section")?"reemplazar_cuerpo":"cambiar_campos"}var Ny={tipo:"",nuevo_titulo:"",destino_modulo:"",contenido_propuesto:"",operaciones:[],reemplazada_por:"",restringida:!1,cumplimiento:[],motivo:""};function zr(e,o){return{...Ny,tipo:e,...dn(o)}}function nf(e,o){return{...zr("retirar",e),reemplazada_por:o}}function dn(e){return{restringida:e.confidencialidad==="restringida",cumplimiento:yr.filter(o=>e[o.name]===!0).map(o=>o.name)}}function ds(e,o,r,a={}){let n={...zr(e,a),motivo:o.motivo};for(let i of o.operaciones){if(i.op!=="set_field")continue;if(i.campo==="titulo"&&typeof i.valor=="string"&&(n.nuevo_titulo=i.valor),i.campo==="modulo"&&typeof i.valor=="string"){let l=$o(i.valor)??i.valor;He.test(l)&&(n.destino_modulo=l)}e==="marcar_restringida"&&i.campo==="confidencialidad"&&(n.restringida=i.valor==="restringida");let s=yr.find(l=>l.name===i.campo);e==="marcar_restringida"&&s&&(n.cumplimiento=[...n.cumplimiento.filter(l=>l!==s.name),...i.valor===!0?[s.name]:[]])}return e==="reemplazar_cuerpo"&&(n.contenido_propuesto=jd(r,o.operaciones)),e==="cambiar_campos"&&(n.operaciones=o.operaciones.filter(i=>i.op==="set_field"||i.op==="add_relation")),n}function ss(e){return e==null||e===""?"(sin valor)":Array.isArray(e)?e.map(o=>$o(o)??String(o)).join(", "):$o(e)??String(e)}function cn(e,o){return e.flatMap(r=>r.op==="set_field"?[{field:eo(r.campo),...o?{before:ss(o[r.campo])}:{},after:ss(r.valor)}]:r.op==="add_relation"?[{field:eo(r.campo),...o?{before:ss(o[r.campo])}:{},after:`agregar ${r.destino_id}`}]:[])}function sf(e,o){let r={},a=e.motivo.trim();if((a.length<ya||a.length>tr)&&(r.motivo=`Explique el motivo en ${ya} a ${tr} caracteres: lo lee quien revisa la propuesta.`),of.includes(e.tipo)||(r.tipo="Elija el tipo de cambio."),e.tipo==="renombrar"){let n=e.nuevo_titulo.trim();n.length<Um||n.length>ln?r.nuevo_titulo=`Escriba el título nuevo, de ${Um} a ${ln} caracteres.`:n===o.title&&(r.nuevo_titulo="Es el título actual: escriba el nuevo.")}if(e.tipo==="mover"&&(e.destino_modulo?e.destino_modulo===o.module&&(r.destino_modulo="La entrada ya está en ese módulo."):r.destino_modulo="Elija el módulo de destino."),e.tipo==="reemplazar_cuerpo"){let n=e.contenido_propuesto.trim();n?e.contenido_propuesto.length>2e5?r.contenido_propuesto=`Supera ${2e5.toLocaleString("es")} caracteres.`:n===o.body.trim()&&(r.contenido_propuesto="Es el contenido actual: cámbielo antes de proponerlo."):r.contenido_propuesto="Escriba el contenido que propone."}if(e.tipo==="cambiar_campos"&&e.operaciones.length===0&&(r.operaciones="No hay cambios de campos: hágalos con «Proponer un cambio de campos», en la entrada."),e.tipo==="retirar"&&e.reemplazada_por&&(He.test(e.reemplazada_por)?e.reemplazada_por===o.id&&(r.reemplazada_por="Una entrada no se reemplaza a sí misma."):r.reemplazada_por="Elija la entrada que la reemplaza, o deje el campo vacío."),e.tipo==="marcar_restringida"){let n=dn(o.frontmatter);n.restringida===e.restringida&&[...n.cumplimiento].sort().join()===[...e.cumplimiento].sort().join()&&(r.restringida="La entrada ya está así: cambie la restricción o las banderas antes de proponerlo.")}return r}function lf(e,o){return{id:o.id,tipo_cambio:e.tipo,expected_version:o.version,motivo:e.motivo.trim(),...e.tipo==="renombrar"?{nuevo_titulo:e.nuevo_titulo.trim()}:{},...e.tipo==="mover"?{destino_modulo:e.destino_modulo}:{},...e.tipo==="reemplazar_cuerpo"?{contenido_propuesto:e.contenido_propuesto}:{},...e.tipo==="cambiar_campos"?{operaciones:e.operaciones}:{},...e.tipo==="retirar"&&e.reemplazada_por?{reemplazada_por:e.reemplazada_por}:{},...e.tipo==="marcar_restringida"?{restringida:e.restringida,cumplimiento:e.cumplimiento}:{}}}function wa(e=8){let[o,r]=b(""),[a,n]=b(void 0),i=X(async(s={})=>{let l=await q.get(`/entries/search?${new URLSearchParams({q:o.trim(),limit:String(e),...s})}`);n(l.results)});return{query:o,results:a,busy:i.busy,onQuery:s=>{r(s),n(void 0)},onSearch:s=>{o.trim().length>=2&&i.run(s)}}}var df="entrada-nueva";function My(e,o){if(!(e instanceof fe))return o;let r={};for(let[n,i]of Object.entries(o.fields))r[is(n)]??=i;let a=e.details;if(e.code==="VALIDATION_FAILED"&&Array.isArray(a?.problemas))for(let n of a.problemas)typeof n?.field=="string"&&typeof n.message=="string"&&(r[is(n.field)]??=n.message);return e.code==="POSSIBLE_DUPLICATE"&&o.similar.length&&(r.titulo??="Hay entradas parecidas (por el título, la incidencia o los commits): revise la lista de arriba."),e.code==="SENSITIVE_CHANGE"?{...o,fields:r,error:{...o.error,detail:"Una entrada así necesita una propuesta que apruebe otro revisor o administrador."}}:{...o,fields:r}}function cf({params:e}){let o=wa(),r=Ye.test(e.proyecto??"")?e.proyecto??"":"",a=r&&He.test(e.modulo??"")?e.modulo??"":"",[n,i]=Pe(`${df}:proyecto`,r),s=R("/config"),l=R(Ye.test(n)?`/projects/${n}/modules`:null),[p,c]=b(null),[d,u]=b(!1),[g,f]=b(""),[m,v]=b(""),$=Ce(),w=s.data?Om(s.data.tipos_creables):[],h=s.data?.secciones??{},k=w.includes(e.tipo??"")?e.tipo??"":"",C=Se(async V=>{c(V);let E=go(),A=await q.post("/entries",ns(V,h[V.tipo]??[]));j({kind:"ok",title:"Entrada creada",detail:`${A.id}, commit ${$e(A.commit)}`}),yo(null),zo(E,`/entradas/${A.id}`)},My),y=Se(async V=>{let E=go(),A=await q.post("/proposals",jm(V,h[V.tipo]??[],g));j({kind:"ok",title:`Propuesta ${A.id} creada`,detail:"La entrada se crea cuando otro revisor o administrador la apruebe."}),yo(null),zo(E,`/propuestas/${A.id}`)}),L=async()=>{if(!p)return;let V=g.trim().length;if(V<ya||V>tr){v(`Explique el motivo en ${ya} a ${tr} caracteres: lo lee quien revisa la propuesta.`),$("propuesta-motivo");return}await y.submit(p),u(!1)},O=C.failure?.suggestion==="proponer_crear"&&p!==null,M=C.failure?{...C.failure.error,...O?{action:{label:"Proponer la creación",onClick:()=>{f(""),v(""),y.clear(),u(!0)}}}:{}}:null,F=t`<${U} label="Preparando el formulario" />`,S=s.error;return S?F=t`<${T} ...${S} onRetry=${()=>s.reload()} />`:s.data&&(F=t`<${zm}
      initial=${ts(r,k,a)}
      draftKey=${df}
      modules=${n&&!l.loading?l.data??void 0:void 0}
      types=${w}
      sectionsOf=${h}
      maxBodyBytes=${s.data.limites.maxBodyBytes}
      busy=${C.busy}
      error=${M}
      fieldErrors=${C.failure?.fields}
      similar=${C.failure?.similar}
      search=${o}
      onProjectChange=${i}
      onSubmit=${C.submit}
      onCancel=${()=>Oe("/entradas")}
    />`),t`<${J} title="Nueva entrada">
    ${l.error?t`<${T} ...${l.error} onRetry=${l.reload} />`:null}
    ${y.failure?t`<${T} ...${y.failure.error} />`:null}
    ${F}
    <${ue}
      id="proponer-creacion"
      open=${d}
      title="¿Proponer la creación?"
      description=${p?`La entrada «${p.titulo.trim()}» se crea cuando otro revisor o administrador apruebe la propuesta.`:""}
      confirmLabel="Proponer"
      busy=${y.busy}
      onConfirm=${L}
      onCancel=${()=>u(!1)}
    >
      <${x} id="propuesta-motivo" label="Motivo" error=${m}>
        <${ne}
          id="propuesta-motivo"
          value=${g}
          onInput=${V=>{f(V),v("")}}
          rows=${3}
          maxLength=${tr}
          invalid=${!!m}
          describedBy=${m?"propuesta-motivo-error":void 0}
          required
        />
      <//>
    <//>
  <//>`}var jy={done:{none:"peer/trail-step group/trail-step-done inline-flex items-center gap-1.5 text-nota text-tinta peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",ok:"group/trail-step-ok peer/trail-step group/trail-step-done inline-flex items-center gap-1.5 text-nota text-tinta peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",warn:"group/trail-step-warn peer/trail-step group/trail-step-done inline-flex items-center gap-1.5 text-nota text-tinta peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",danger:"group/trail-step-danger peer/trail-step group/trail-step-done inline-flex items-center gap-1.5 text-nota text-tinta peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",neutral:"group/trail-step-neutral peer/trail-step group/trail-step-done inline-flex items-center gap-1.5 text-nota text-tinta peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60"},current:{none:"peer/trail-step group/trail-step-current inline-flex items-center gap-1.5 text-nota font-semibold text-accion peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",ok:"group/trail-step-ok peer/trail-step group/trail-step-current inline-flex items-center gap-1.5 text-nota font-semibold text-ok peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",warn:"group/trail-step-warn peer/trail-step group/trail-step-current inline-flex items-center gap-1.5 text-nota font-semibold text-aviso peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",danger:"group/trail-step-danger peer/trail-step group/trail-step-current inline-flex items-center gap-1.5 text-nota font-semibold text-error peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",neutral:"group/trail-step-neutral peer/trail-step group/trail-step-current inline-flex items-center gap-1.5 text-nota font-semibold text-tinta peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60"},todo:{none:"peer/trail-step inline-flex items-center gap-1.5 text-nota text-tenue peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",ok:"group/trail-step-ok peer/trail-step inline-flex items-center gap-1.5 text-nota text-tenue peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",warn:"group/trail-step-warn peer/trail-step inline-flex items-center gap-1.5 text-nota text-tenue peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",danger:"group/trail-step-danger peer/trail-step inline-flex items-center gap-1.5 text-nota text-tenue peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",neutral:"group/trail-step-neutral peer/trail-step inline-flex items-center gap-1.5 text-nota text-tenue peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60"}};function pf({steps:e}){if(!e?.length)return null;let o={done:" (hecho)",current:" (actual)",todo:" (falta)"};return t`<ol class="flex flex-wrap items-center gap-y-1.5 p-0 list-none" aria-label="Recorrido del estado">
    ${e.map(r=>t`<li
        key=${r.key}
        class=${jy[r.state]?.[r.tone??"none"]??"peer/trail-step inline-flex items-center gap-1.5 text-nota text-tenue peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60"}
        aria-current=${r.state==="current"?"step":void 0}
      >
        <span class="inline-flex items-center justify-center w-2.5 h-2.5 border rounded-full border-control bg-superficie group-[[aria-current=step]]/trail-step-ok:[&::after]:[content:var(--texto-visto)] group-[&]/trail-step-current:w-3 group-[&]/trail-step-current:h-3 group-[[aria-current=step]]/trail-step-ok:w-4 group-[[aria-current=step]]/trail-step-ok:h-4 group-[&]/trail-step-done:border-suave group-[&]/trail-step-current:border-accion group-[[aria-current=step]]/trail-step-warn:border-aviso group-[[aria-current=step]]/trail-step-danger:border-error group-[[aria-current=step]]/trail-step-neutral:border-suave group-[[aria-current=step]]/trail-step-ok:border-ok group-[&]/trail-step-done:bg-suave group-[&]/trail-step-current:bg-accion group-[[aria-current=step]]/trail-step-warn:bg-aviso group-[[aria-current=step]]/trail-step-danger:bg-error group-[[aria-current=step]]/trail-step-neutral:bg-suave group-[[aria-current=step]]/trail-step-ok:bg-ok group-[[aria-current=step]]/trail-step-ok:[&::after]:leading-none group-[[aria-current=step]]/trail-step-ok:[&::after]:font-[var(--font-weight-extrabold)] group-[[aria-current=step]]/trail-step-ok:[&::after]:text-[0.625rem] group-[[aria-current=step]]/trail-step-ok:[&::after]:text-superficie group-[&]/trail-step-current:ring-3 group-[&]/trail-step-current:ring-accion-tenue group-[[aria-current=step]]/trail-step-warn:[--tw-ring-color:var(--aviso-tenue)] group-[[aria-current=step]]/trail-step-danger:[--tw-ring-color:var(--error-tenue)] group-[[aria-current=step]]/trail-step-neutral:[--tw-ring-color:var(--hundido)] group-[[aria-current=step]]/trail-step-ok:[--tw-ring-color:var(--ok-tenue)] group-[[aria-current=step]]/trail-step-ok:animate-[sello_0.4s_var(--ease-suave)_both]" aria-hidden="true"></span>
        <span class="">${r.label}<span class="sr-only">${o[r.state]}</span></span>
      </li>`)}
  </ol>`}var zy={meta:"block px-3.5 whitespace-pre-wrap text-suave",hunk:"block px-3.5 bg-accion-tenue whitespace-pre-wrap text-accion-2",add:"block px-3.5 bg-ok-tenue whitespace-pre-wrap",del:"block px-3.5 bg-error-tenue whitespace-pre-wrap",same:"block px-3.5 whitespace-pre-wrap"};function Fy(e){let o=!1;return e.replace(/\n$/,"").split(`
`).map(r=>{let a="same";return r.startsWith("@@")?(o=!0,a="hunk"):!o||r.startsWith("diff ")?(o=!1,a="meta"):r.startsWith("+")?a="add":r.startsWith("-")&&(a="del"),{text:r,kind:a}})}function Fr({title:e,diff:o,truncated:r}){return t`<figure class="grid gap-1.5 m-0">
    <figcaption class="font-semibold">${e}</figcaption>
    ${r?t`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">El cambio es muy grande: se muestra solo el comienzo.</p>`:null}
    ${o.trim()?t`<pre class="m-0 py-1.5 overflow-x-auto border rounded-lg border-linea bg-superficie text-nota font-mono">${Fy(o).map((a,n)=>t`<span key=${n} class=${zy[a.kind]}>${a.text||" "}</span>`)}</pre>`:t`<${Ie} title="No hay diferencias en esta nota entre esas versiones." />`}
  </figure>`}var Uy="_Pendiente._";function uf(e,o){let r=e.replace(/\r\n?/g,`
`).split(`
`),a=r.findIndex(c=>c.trim()!=="");a>=0&&/^#\s/.test(r[a]??"")&&(r[a]??"").replace(/^#\s+/,"").trim()===o.trim()&&r.splice(a,1);let n=[],i=[],s=!1,l=null,p=()=>{if(!l)return;let c=l.lines.join(`
`).trim();c===""||c===Uy?i.push(l.name):n.push(l.heading,...l.lines),l=null};for(let c of r){/^\s*(```|~~~)/.test(c)&&(s=!s);let d=s?null:/^##\s+(.+?)\s*#*\s*$/.exec(c);d?(p(),l={heading:c,name:d[1]??"",lines:[]}):l?l.lines.push(c):n.push(c)}return p(),{text:n.join(`
`).replace(/^\n+/,""),empty:i}}var $f=/^ {0,3}(`{3,}|~{3,})(.*)$/,bf=/^ {0,3}(#{1,6})(?:[ \t]+(.*?))?(?:[ \t]+#+)?[ \t]*$/,us=/^ {0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/,pn=/^ {0,3}> ?(.*)$/,un=/^( *)([-*+]|\d{1,9}[.)])(?:[ \t]+(.*)|[ \t]*)$/,Vy=/^:?-+:?$/,Hy=/^[ \t]*$/,Gy=/^[A-Z]{2,5}-[A-Za-z0-9._-]+$/,Ky=/[!-/:-@[-`{-~]/,ps=/[\p{L}\p{N}]/u,mf=/https?:\/\/[^\s<>]+/y,ff=/<(https?:\/\/[^\s<>]+)>/y;var Je=(e,o)=>e[o]??"",Vr=e=>Hy.test(e);function gf(e){let o=0;for(;e[o]===" ";)o++;return o}function cs(e){try{let o=new URL(e.trim());return o.protocol==="http:"||o.protocol==="https:"?o.href:void 0}catch{return}}function ka(e){let o=e.trim();o.startsWith("|")&&(o=o.slice(1)),o.endsWith("|")&&!o.endsWith("\\|")&&(o=o.slice(0,-1));let r=[],a="",n=0;for(;n<o.length;){let i=o[n];if(i==="\\"&&n+1<o.length)a+=o.slice(n,n+2),n+=2;else if(i==="`"){let s=mn(o,n,"`"),l=yf(o,n+s,s),p=l<0?n+s:l+s;a+=o.slice(n,p),n=p}else i==="|"?(r.push(a.trim()),a="",n++):(a+=i,n++)}return r.push(a.trim()),r}function vf(e,o){let r=Je(e,o),a=Je(e,o+1);if(!r.includes("|")||!a.includes("-"))return!1;let n=ka(a);return n.every(i=>Vy.test(i))&&n.length===ka(r).length}function hf(e,o){let r=Je(e,o);return $f.test(r)||bf.test(r)||us.test(r)||pn.test(r)||un.test(r)||vf(e,o)}function Qy(e){let o=e.startsWith(":"),r=e.endsWith(":");return o&&r?"center":r?"right":o?"left":""}function Wy(e){return/^[ \t]*name:[ \t]*(.+?)[ \t]*$/m.exec(e)?.[1]??""}function Yy(e,o,r){let a=un.exec(Je(e,o)),n=(a[1]??"").length,i=/\d/.test(a[2]??""),s=[],l=o;for(;l<e.length;){let p=un.exec(Je(e,l));if(!p||(p[1]??"").length!==n||/\d/.test(p[2]??"")!==i||us.test(Je(e,l)))break;let c=n+(p[2]??"").length+1,d=[p[3]??""];for(l++;l<e.length;){let u=Je(e,l);if(Vr(u)){let f=l+1;for(;f<e.length&&Vr(Je(e,f));)f++;if(f<e.length&&gf(Je(e,f))>n){for(;l<f;l++)d.push("");continue}break}let g=gf(u);if(g>n)d.push(u.slice(Math.min(g,c)));else if(!hf(e,l)&&!Vr(d[d.length-1]??""))d.push(u.trim());else break;l++}s.push(ms(d,r+1))}return{block:{kind:"list",ordered:i,start:i?Number.parseInt(a[2]??"1",10):1,items:s},next:l}}function ms(e,o){let r=[],a=0;for(;a<e.length;){let n=Je(e,a);if(Vr(n)){a++;continue}let i=$f.exec(n),s=i?.[1]??"",l=i?.[2]??"";if(i&&!(s.startsWith("`")&&l.includes("`"))){let d=l.trim().split(/\s+/)[0]??"",u=new RegExp(`^ {0,3}${s.startsWith("`")?"`":"~"}{${s.length},}[ \\t]*$`),g=[];for(a++;a<e.length&&!u.test(Je(e,a));)g.push(Je(e,a++));a++;let f=g.join(`
`);r.push(d==="base"?{kind:"view",name:Wy(f),text:f}:{kind:"code",language:d,text:f});continue}let p=bf.exec(n);if(p){r.push({kind:"heading",level:(p[1]??"#").length,children:Ur(p[2]??"")}),a++;continue}if(us.test(n)){r.push({kind:"rule"}),a++;continue}if(o<24&&pn.test(n)){let d=[];for(let u=pn.exec(Je(e,a));a<e.length&&u;u=pn.exec(Je(e,++a)))d.push(u[1]??"");r.push({kind:"quote",children:ms(d,o+1)});continue}if(o<24&&un.test(n)){let{block:d,next:u}=Yy(e,a,o);r.push(d),a=u;continue}if(vf(e,a)){let d=ka(n),u=ka(Je(e,a+1)).map(Qy),g=[];for(a+=2;a<e.length&&!Vr(Je(e,a))&&Je(e,a).includes("|");){let f=ka(Je(e,a++));g.push(d.map((m,v)=>Ur(f[v]??"")))}r.push({kind:"table",align:u,head:d.map(f=>Ur(f)),rows:g});continue}let c=[n.trim()];for(a++;a<e.length&&!Vr(Je(e,a))&&!hf(e,a);)c.push(Je(e,a++).trim());r.push({kind:"paragraph",children:Ur(c.join(`
`))})}return r}function _f(e){let o=e.replace(/\r\n?/g,`
`).split(`
`).map(r=>r.replace(/^\t+/,a=>"    ".repeat(a.length)));return ms(o,0)}function mn(e,o,r){let a=o;for(;e[a]===r;)a++;return a-o}function yf(e,o,r){let a=e.indexOf("`",o);for(;a>=0;){let n=mn(e,a,"`");if(n===r)return a;a=e.indexOf("`",a+n)}return-1}function Xy(e,o,r){let a=e.indexOf(r,o);for(;a>=0;){let n=r[0],i=e[a-1]??" ",s=e[a+r.length]??" ",l=r.length===1&&(s===n||i===n),p=n==="_"&&ps.test(s);if(!/\s/.test(i)&&!l&&!p&&a>o)return a;a=e.indexOf(r,a+(l?mn(e,a,n):1))}return-1}function Jy(e){let o=new Map,r=[];for(let a=0;a<e.length;a++){let n=e[a];if(n==="\\")a++;else if(n==="[")r.push(a);else if(n==="]"){let i=r.pop();i!==void 0&&o.set(i,a)}}return o}function Zy(e,o){if(e[o]!=="(")return;let r=o+1;for(;e[r]===" ";)r++;let a="";if(e[r]==="<"){let i=e.slice(r,r+2e3).indexOf(">");if(i<0)return;a=e.slice(r+1,r+i),r+=i+1}else{let i=0,s=r,l=Math.min(e.length,s+2e3);for(;r<l;r++){let p=e[r];if(p==="\\")r++;else{if(/\s/.test(p??""))break;if(p==="(")i++;else if(p===")"){if(i===0)break;i--}}}a=e.slice(s,r)}for(;e[r]===" ";)r++;let n=e[r];if(n==='"'||n==="'"){let i=e.slice(r+1,r+1+2e3).indexOf(n);if(i<0)return;for(r+=i+2;e[r]===" ";)r++}return e[r]===")"?{href:a,end:r+1}:void 0}function Ur(e,o=!1,r=0){if(r>24)return e?[{kind:"text",text:e}]:[];let a=[],n=new Map,i=(g,f,m)=>{let v=n.get(g);if(v!==void 0&&f>=v)return-1;let $=m();return $<0&&n.set(g,Math.min(f,v??f)),$},s,l=g=>(s??=Jy(e),s.get(g)??-1),p="",c=()=>{p&&a.push({kind:"text",text:p}),p=""},d=g=>{c(),a.push(g)},u=0;for(;u<e.length;){let g=e[u],f=e[u+1]??"";if(g==="\\"&&Ky.test(f)){p+=f,u+=2;continue}if(g===`
`||g==="\\"&&f===`
`){for(p=p.replace(/ +$/,""),d({kind:"break"}),u+=g===`
`?1:2;e[u]===" ";)u++;continue}if(g==="`"){let $=mn(e,u,"`"),w=i(`code${$}`,u+$,()=>yf(e,u+$,$));if(w<0){p+="`".repeat($),u+=$;continue}let h=e.slice(u+$,w).replace(/\n/g," ");h.length>1&&h.startsWith(" ")&&h.endsWith(" ")&&h.trim()&&(h=h.slice(1,-1)),d({kind:"code",text:h}),u=w+$;continue}let m=g==="!"&&f==="["&&e[u+2]==="[";if(!o&&(g==="["&&f==="["||m)){let $=u+(m?3:2),w=i("]]",$,()=>e.indexOf("]]",$)),h=w<0?"":e.slice($,w);if(h.trim()&&!h.includes(`
`)){let k=h.indexOf("|"),C=(k<0?h:h.slice(0,k)).trim(),y=k<0?"":h.slice(k+1).trim(),L=(C.split("#")[0]??"").trim().split(/\s+/)[0]??"";d({kind:"entry",id:Gy.test(L)?L:"",label:y||C}),u=w+2;continue}}let v=g==="!"&&f==="[";if(!o&&(g==="["||v)){let $=u+(v?2:1),w=l($-1),h=w<0?void 0:Zy(e,w+1);if(h){let k=e.slice($,w),C=cs(h.href),y=v?[{kind:"text",text:k||h.href}]:Ur(k,!0,r+1);C?d({kind:"link",href:C,children:y}):(c(),a.push(...y)),u=h.end;continue}}if(!o&&g==="<"){ff.lastIndex=u;let $=ff.exec(e),w=$?.[1]??"",h=$?cs(w):void 0;if($&&h){d({kind:"link",href:h,children:[{kind:"text",text:w}]}),u+=$[0].length;continue}}if(!o&&g==="h"&&!ps.test(e[u-1]??"")){mf.lastIndex=u;let $=mf.exec(e);if($){let w=$[0].replace(/[.,:;!?'"*_~]+$/,"");for(;w.endsWith(")")&&(w.match(/\(/g)??[]).length<(w.match(/\)/g)??[]).length;)w=w.slice(0,-1);let h=cs(w);if(h){d({kind:"link",href:h,children:[{kind:"text",text:w}]}),u+=w.length;continue}}}if(g==="~"&&f==="~"||g==="*"||g==="_"){let $=f===g,w=$?g+g:g,h=e[u+w.length]??" ",C=!/\s/.test(h)&&!(g==="_"&&ps.test(e[u-1]??""))&&!(!$&&h===g)?i(w,u+w.length,()=>Xy(e,u+w.length,w)):-1;if(C>u+w.length){d({kind:g==="~"?"del":$?"strong":"em",children:Ur(e.slice(u+w.length,C),o,r+1)}),u=C+w.length;continue}p+=w,u+=w.length;continue}p+=g,u++}return c(),a}var fs={text:"",blocks:[]};function ex(e){return e!==fs.text&&(fs={text:e,blocks:_f(e)}),fs.blocks}function Uo(e,o){return e.map((r,a)=>{switch(r.kind){case"text":return r.text;case"code":return t`<code key=${a}>${r.text}</code>`;case"strong":return t`<strong key=${a}>${Uo(r.children,o)}</strong>`;case"em":return t`<em key=${a}>${Uo(r.children,o)}</em>`;case"del":return t`<del key=${a}>${Uo(r.children,o)}</del>`;case"break":return t`<br key=${a} />`;case"link":return t`<a key=${a} class="underline" href=${r.href} target="_blank" rel="noopener noreferrer">${Uo(r.children,o)}</a>`;case"entry":return r.id?!o.exists||o.exists.has(r.id)?t`<a key=${a} class="underline" href=${Ge} onClick=${Ze(`/entradas/${r.id}`)}>${r.label}</a>`:t`<span key=${a} class="text-error underline [cursor:help] [text-decoration-style:wavy]" title=${`No hay una entrada ${r.id}`}>${r.label}<span class="sr-only"> (enlace roto)</span></span>`:r.label;default:return null}})}function ox(e,o){let r=e.filter(a=>a.kind==="paragraph").length;return e.map((a,n)=>a.kind==="paragraph"&&r===1?Uo(a.children,o):gs(a,n,o))}var xf=e=>e?{left:"group-[&]/markdown-table:text-left",center:"group-[&]/markdown-table:text-center",right:"group-[&]/markdown-table:text-right"}[e]:void 0;function gs(e,o,r){switch(e.kind){case"heading":{let a=`h${Math.min(6,e.level+1)}`;return t`<${a} key=${o} class="group-[&]/markdown:mt-2 group-[&]/markdown:first:mt-0 group-[&]/markdown:text-destacado group-[&]/markdown:font-semibold">${Uo(e.children,r)}<//>`}case"paragraph":return t`<p key=${o}>${Uo(e.children,r)}</p>`;case"code":return t`<pre key=${o} class="px-3.5 py-2.5 overflow-x-auto rounded-lg bg-hundido [&_code]:p-0 [&_code]:bg-transparent [&_code]:text-nota [&_code]:whitespace-pre"><code>${e.text}</code></pre>`;case"view":{let a=r.viewLink(e.name),n=e.name||"sin nombre";return t`<p key=${o} class="px-3.5 py-2.5 rounded-lg bg-accion-tenue">
        ${a?t`Vista de Obsidian «${n}»: <a class="underline" href=${Ge} onClick=${Ze(a)}>ver la lista en el panel</a>`:`Vista de Obsidian «${n}», que el panel no reproduce: «Ver el texto original» muestra cómo está escrita.`}
      </p>`}case"quote":return t`<blockquote key=${o} class="grid gap-2 pl-3.5 border-l-2 border-linea text-suave [:where(&>*)]:m-0">${e.children.map((a,n)=>gs(a,n,r))}</blockquote>`;case"list":{let a=e.items.map((n,i)=>t`<li key=${i}>${ox(n,r)}</li>`);return e.ordered?t`<ol key=${o} start=${e.start}>${a}</ol>`:t`<ul key=${o}>${a}</ul>`}case"table":return t`<div key=${o} class="group/markdown-table overflow-x-auto border rounded-lg border-linea">
        <table class="group/table w-full border-collapse [&_td]:h-11 [&_th]:px-2.5 [&_th]:first:pl-3.5 [&_th]:last:pr-3.5 [&_td]:px-2.5 [&_td]:first:pl-3.5 [&_td]:last:pr-3.5 [&_th]:py-2 [&_td]:py-1.5 [&_th]:border-b [&_th]:border-linea [&_td]:border-b [&_td]:border-linea [&_tbody_tr:last-child_td]:border-b-0 [&_th]:bg-hundido [&_tbody_tr]:hover:bg-accion-tenue/55 [&_th]:text-left [&_td]:text-left [&_th]:text-nota [&_th]:font-semibold [&_th]:whitespace-nowrap [&_th]:text-suave [&_th]:align-middle [&_td]:align-middle [&_tbody_tr]:transition-colors">
          <thead>
            <tr>${e.head.map((a,n)=>t`<th key=${n} class=${xf(e.align[n]??"")}>${Uo(a,r)}</th>`)}</tr>
          </thead>
          <tbody>
            ${e.rows.map((a,n)=>t`<tr key=${n}>${a.map((i,s)=>t`<td key=${s} class=${xf(e.align[s]??"")}>${Uo(i,r)}</td>`)}</tr>`)}
          </tbody>
        </table>
      </div>`;case"rule":return t`<hr key=${o} />`}}function xr({text:e,known:o,viewLink:r=()=>{}}){let a={exists:o?new Set(o):void 0,viewLink:r};return t`<div class="group/markdown grid gap-2.5 wrap-anywhere text-lectura [max-width:72ch] [&_ul]:grid [&_ul]:gap-1 [&_ol]:grid [&_ol]:gap-1 [&_hr]:w-full [:where(&>*)]:m-0 [&_ul]:pl-5 [&_ol]:pl-5 [&_code]:px-1 [&_ul]:list-disc [&_ol]:list-decimal [&_code]:[border-radius:0.25rem] [&_hr]:border-0 [&_hr]:border-t [&_hr]:border-linea [&_code]:bg-hundido">${ex(e).map((n,i)=>gs(n,i,a))}</div>`}function fn({body:e,title:o,truncated:r,raw:a,onRaw:n,known:i,viewLink:s}){let l=o===void 0?{text:e,empty:[]}:uf(e,o);return t`${r?t`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">La nota supera el millón de caracteres: aquí se ve el comienzo, y no se edita desde el panel.</p>`:null}
    <div class="flex justify-end"><${we} id="entrada-original" checked=${a} onChange=${n} label="Ver el texto original" /></div>
    ${a?t`<pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${e}</pre>`:t`${xr({text:l.text,known:i,viewLink:s})}${l.empty.length?t`<p class="mt-4 pt-2.5 border-dashed border-t border-linea text-nota text-suave [max-width:72ch]">Sin completar: ${l.empty.join(", ")}.</p>`:null}`}`}function wf({id:e,title:o,ids:r,empty:a}){return t`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby=${e}>
    <${D} level=${3} id=${e}>${o} (${r.length})<//>
    ${r.length?t`<ul class="grid gap-1 p-0 list-none">${r.map(n=>t`<li key=${n}><${Ne} id=${n} /></li>`)}</ul>`:t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${a}</p>`}
  </section>`}function gn({outgoing:e,incoming:o}){return t`<div class="group/grid grid items-start gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(19rem,_100%),_1fr))]">
    <${wf} id="enlaces-salientes" title="Enlaza a" ids=${e} empty="No enlaza a otras entradas." />
    <${wf} id="enlaces-entrantes" title="La enlazan" ids=${o} empty="Ninguna entrada la enlaza." />
  </div>`}function kf(e){return e.length?e.join(", "):"nada"}function Ef({conflict:e,busy:o,onApply:r,onDiscard:a}){let{other:n,clashes:i}=e;return t`<section class="group/banner-warn p-4 px-3.5 py-2.5 border border-linea/70 rounded-lg bg-aviso-tenue shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="conflicto-titulo" role="alert">
    <h2 id="conflicto-titulo" class="mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0">Alguien la modificó mientras usted la editaba</h2>
    <p>Lo que usted escribió sigue en el formulario. El otro cambio tocó los campos ${kf(n.fields.map(eo))} y las secciones ${kf(n.sections)}.</p>
    ${i.length?t`<p>Los dos cambiaron lo mismo en ${i.length===1?"una parte":`${i.length} partes`}: compare y decida.</p>
            <table class="group/table w-full border-collapse [&_td]:h-11 [&_th]:px-2.5 [&_th]:first:pl-3.5 [&_th]:last:pr-3.5 [&_td]:px-2.5 [&_td]:first:pl-3.5 [&_td]:last:pr-3.5 [&_th]:py-2 [&_td]:py-1.5 [&_th]:border-b [&_th]:border-linea [&_td]:border-b [&_td]:border-linea [&_tbody_tr:last-child_td]:border-b-0 [&_th]:bg-hundido [&_tbody_tr]:hover:bg-accion-tenue/55 [&_th]:text-left [&_td]:text-left [&_th]:text-nota [&_th]:font-semibold [&_th]:whitespace-nowrap [&_th]:text-suave [&_th]:align-middle [&_td]:align-middle [&_tbody_tr]:transition-colors">
              <caption class="sr-only">Lo que los dos cambiaron</caption>
              <thead><tr><th scope="col">Parte</th><th scope="col">Lo suyo</th><th scope="col">La versión nueva</th></tr></thead>
              <tbody>
                ${i.map(s=>t`<tr key=${s.part}>
                    <th scope="row">${s.label}</th>
                    <td><pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${s.mine}</pre></td>
                    <td><pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${s.theirs}</pre></td>
                  </tr>`)}
              </tbody>
            </table>`:t`<p>Lo suyo toca otras partes: se puede aplicar sobre la versión nueva sin pisar lo del otro.</p>`}
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} busy=${o} onClick=${r}>${i.length?"Aplicar lo mío de todos modos":"Aplicar lo mío sobre la versión nueva"}<//>
      <${_} variant="secondary" disabled=${o} onClick=${a}>Descartar lo mío y ver la versión nueva<//>
    </div>
  </section>`}function rx(e){return e===0?"ninguna":e===1?"1 entrada":`${e} entradas`}var ax=[{key:"opcion",label:"Opción",render:e=>t`<${We} to=${`/entradas/${e.id}`} title=${e.titulo} id=${e.id} />`},{key:"estado",label:"Estado",nowrap:!0,render:e=>t`<${ko} value=${e.estado} />`},{key:"verificacion",label:"Verificación",nowrap:!0,render:e=>t`<${_o} value=${e.verificacion??void 0} />`},{key:"nombrada_por",label:"La nombran",nowrap:!0,render:e=>rx(e.nombrada_por)}];function Sf({options:e}){return t`<${le}
    caption="Opciones del módulo"
    columns=${ax}
    rows=${e}
    rowKey=${o=>o.id}
    empty="Este módulo todavía no tiene opciones."
  />`}function $n({commits:e,shown:o,onShowDiff:r,onRestore:a}){let n=[{key:"date",label:"Fecha",nowrap:!0,render:({commit:i})=>ee(i.date)},{key:"author",label:"Autor",nowrap:!0,render:({commit:i})=>i.author},{key:"operation",label:"Operación",nowrap:!0,render:({commit:i})=>i.operation?t`<code>${i.operation}</code>`:"—"},{key:"subject",label:"Descripción",render:({commit:i})=>i.subject},{key:"sha",label:"Commit",nowrap:!0,render:({commit:i})=>t`<code>${$e(i.sha)}</code>`}];return(r||a)&&n.push({key:"actions",label:"Acciones",nowrap:!0,render:({commit:i,index:s})=>t`<span class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        ${r&&s<e.length-1?t`<${_} variant=${o===i.sha?"primary":"secondary"} onClick=${()=>r(s)}>Ver cambios<//>`:null}
        ${a&&s>0?t`<${_} variant="secondary" onClick=${()=>a(i)}>Volver a esta versión<//>`:null}
      </span>`}),t`<${le}
    caption="Historial de cambios"
    columns=${n}
    rows=${e.map((i,s)=>({commit:i,index:s}))}
    rowKey=${i=>i.commit.sha}
    empty="No hay commits para esta nota."
  />`}function Cf({ids:e}){return e.length?t`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
    <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">${e.length===1?"Esta entrada tiene una propuesta pendiente":`Esta entrada tiene ${e.length} propuestas pendientes`}</p>
    <p class="mt-0.5 text-nota">
      ${e.map((o,r)=>t`${r?", ":""}<${H} key=${o} to=${`/propuestas/${o}`}>${o}<//>`)}. Al aprobarse, se aplica sobre la
      versión de ese momento.
    </p>
  </div>`:null}function bn({rows:e,caption:o}){let r=e.some(a=>a.before!==void 0);return t`<div class="relative overflow-x-auto border rounded-xl border-linea/70 [background:linear-gradient(to_right,_var(--superficie)_30%,_transparent)_left_/_2.5rem_100%_no-repeat_local,_linear-gradient(to_left,_var(--superficie)_30%,_transparent)_right_/_2.5rem_100%_no-repeat_local,_radial-gradient(farthest-side_at_0_50%,_var(--tinta),_transparent)_left_/_0.7rem_100%_no-repeat_scroll,_radial-gradient(farthest-side_at_100%_50%,_var(--tinta),_transparent)_right_/_0.7rem_100%_no-repeat_scroll,_var(--superficie)] shadow-suave group-[&]/listing:border-0 group-[&]/listing:border-t group-[&]/listing:rounded-none group-[&]/listing:border-linea supports-[color:color-mix(in_lab,_red,_red)]:[background:linear-gradient(to_right,_var(--superficie)_30%,_transparent)_left_/_2.5rem_100%_no-repeat_local,_linear-gradient(to_left,_var(--superficie)_30%,_transparent)_right_/_2.5rem_100%_no-repeat_local,_radial-gradient(farthest-side_at_0_50%,_color-mix(in_srgb,_var(--tinta)_20%,_transparent),_transparent)_left_/_0.7rem_100%_no-repeat_scroll,_radial-gradient(farthest-side_at_100%_50%,_color-mix(in_srgb,_var(--tinta)_20%,_transparent),_transparent)_right_/_0.7rem_100%_no-repeat_scroll,_var(--superficie)] group-[&]/listing:shadow-none group-[[aria-busy=true]]/results:[cursor:progress] group-[[aria-busy=true]]/results:opacity-60">
    <table class="group/table w-full border-collapse [&_td]:h-11 [&_th]:px-2.5 [&_th]:first:pl-3.5 [&_th]:last:pr-3.5 [&_td]:px-2.5 [&_td]:first:pl-3.5 [&_td]:last:pr-3.5 [&_th]:py-2 [&_td]:py-1.5 [&_th]:border-b [&_th]:border-linea [&_td]:border-b [&_td]:border-linea [&_tbody_tr:last-child_td]:border-b-0 [&_th]:bg-hundido [&_tbody_tr]:hover:bg-accion-tenue/55 [&_th]:text-left [&_td]:text-left [&_th]:text-nota [&_th]:font-semibold [&_th]:whitespace-nowrap [&_th]:text-suave [&_th]:align-middle [&_td]:align-middle [&_tbody_tr]:transition-colors">
      <caption class="sr-only">${o}</caption>
      <thead>
        <tr>
          <th scope="col">Campo</th>
          ${r?t`<th scope="col">Ahora</th>`:null}
          <th scope="col">Propuesto</th>
        </tr>
      </thead>
      <tbody>
        ${e.map((a,n)=>t`<tr key=${n}>
            <th scope="row">${a.field}</th>
            ${r?t`<td>${a.before??"—"}</td>`:null}
            <td>${a.after}</td>
          </tr>`)}
      </tbody>
    </table>
  </div>`}function Af({id:e,query:o,results:r,selected:a,exclude:n,busy:i,invalid:s=!1,describedBy:l,onQuery:p,onSearch:c,onPick:d}){return t`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    ${Nr({id:e,query:o,results:r,exclude:[n,a].filter(Boolean),busy:i,invalid:s,describedBy:l,notFound:"La búsqueda no encontró entradas vigentes que puedan reemplazarla.",onQuery:p,onSearch:c,onPick:d})}
    ${a?t`<p>
            La reemplaza: <${Ne} id=${a} />
            <${_} variant="ghost" size="sm" onClick=${()=>d("")}>Quitar<//>
          </p>`:t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Ninguna entrada la reemplaza todavía: búsquela por su título o su ID, o déjelo así.</p>`}
  </div>`}var tx=["tipo","nuevo_titulo","destino_modulo","contenido_propuesto","operaciones","reemplazada_por","restringida","motivo"],oo=e=>`propuesta-${e.replaceAll("_","-")}`,nx={query:"",results:void 0,busy:!1,onQuery:()=>{},onSearch:()=>{}};function Rf({kinds:e,initial:o,target:r,state:a,incoming:n,modules:i,replacement:s=nx,draftKey:l,busy:p,error:c,serverFields:d={},onSubmit:u,onCancel:g}){let[f,m]=Pe(`${l}:valores`,o),v={...o,...f},[$,w]=b({}),h=Ce();so(JSON.stringify(v)!==JSON.stringify(o),vr);let k=(S,V)=>{m(E=>({...E,[S]:V,...S==="tipo"&&V==="reemplazar_cuerpo"&&!E.contenido_propuesto?{contenido_propuesto:r.body}:{}})),w(E=>E[S]?{...E,[S]:void 0}:E)},C=S=>{if(S.preventDefault(),p)return;let V=sf(v,r);w(V);let E=tx.find(A=>V[A]);E?h(oo(E)):u(v)},y=S=>$[S]??d[S],L=(S,V=!1)=>[V?`${oo(S)}-hint`:"",y(S)?`${oo(S)}-error`:""].filter(Boolean).join(" ")||void 0,O=[{value:"",label:i?"Elija un módulo":"Cargando los módulos…"},...(i??[]).filter(S=>S.id!==r.module).map(S=>({value:S.id,label:`${S.codigo_modulo??S.id} · ${S.titulo}`}))],M=null;v.tipo==="renombrar"?M=t`<${x} id=${oo("nuevo_titulo")} label="Nuevo título" hint="El archivo conserva su nombre; el título actual queda como alias." error=${y("nuevo_titulo")}>
      <${I}
        id=${oo("nuevo_titulo")}
        value=${v.nuevo_titulo}
        onInput=${S=>k("nuevo_titulo",S)}
        maxLength=${ln}
        autocomplete="off"
        invalid=${!!y("nuevo_titulo")}
        describedBy=${L("nuevo_titulo",!0)}
      />
    <//>`:v.tipo==="mover"?M=t`<${x} id=${oo("destino_modulo")} label="Módulo de destino" hint="Un módulo del mismo proyecto." error=${y("destino_modulo")}>
      <${z}
        id=${oo("destino_modulo")}
        value=${v.destino_modulo}
        onChange=${S=>k("destino_modulo",S)}
        options=${O}
        invalid=${!!y("destino_modulo")}
        describedBy=${L("destino_modulo",!0)}
      />
    <//>`:v.tipo==="archivar"?M=t`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">
      Estado actual: ${ve("estado",a)}. Al aprobarla queda archivada: sale de las búsquedas y las listas, y sigue en el vault y en el panel.
    </p>`:v.tipo==="eliminar"?M=t`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">Al aprobarla, la entrada se borra del vault; si es un documento, también su archivo. El historial de git conserva los dos.</p>
      ${n.length?t`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">
                ${n.length===1?"Una entrada enlaza":`${n.length} entradas enlazan`} a esta: al eliminarla, sus enlaces quedan rotos. Archivarla la retira sin
                romperlos.
              </p>
              <p><span class="flex flex-wrap gap-x-2 gap-y-1">${n.map(S=>t`<span key=${S}><${Ne} id=${S} /></span>`)}</span></p>`:null}`:v.tipo==="reemplazar_cuerpo"?M=t`<${x}
      id=${oo("contenido_propuesto")}
      label="Contenido propuesto"
      hint="La nota entera en Markdown, con su título: al aprobarla reemplaza el contenido actual."
      error=${y("contenido_propuesto")}
    >
      <${ne}
        id=${oo("contenido_propuesto")}
        value=${v.contenido_propuesto}
        onInput=${S=>k("contenido_propuesto",S)}
        rows=${14}
        code
        invalid=${!!y("contenido_propuesto")}
        describedBy=${L("contenido_propuesto",!0)}
      />
    <//>`:v.tipo==="cambiar_campos"?M=t`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" id=${oo("operaciones")} tabindex="-1">
      ${v.operaciones.length?t`<${bn} rows=${cn(v.operaciones,r.frontmatter)} caption="Cambios de campos propuestos" />`:null}
      ${y("operaciones")?t`<p class="text-nota font-medium text-error animate-cae" id=${`${oo("operaciones")}-error`}>${y("operaciones")}</p>`:null}
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Al aprobarla se aplican estos cambios sobre la versión de la entrada de ese momento.</p>
    </div>`:v.tipo==="retirar"?M=t`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">
        Al aprobarla, la entrada pasa a obsoleta: sale de las búsquedas y de las listas, y quien la pida por su ID lee cuál la reemplaza. Sigue en el
        vault y en el historial, y una propuesta de reactivar la devuelve.
      </p>
      <${x}
        id=${oo("reemplazada_por")}
        label="Entrada que la reemplaza (opcional)"
        hint="Al aprobarla, esa entrada la nombra en «Reemplaza a»."
        error=${y("reemplazada_por")}
      >
        <${Af}
          id=${oo("reemplazada_por")}
          query=${s.query}
          results=${s.results}
          selected=${v.reemplazada_por}
          exclude=${r.id}
          busy=${s.busy}
          invalid=${!!y("reemplazada_por")}
          describedBy=${L("reemplazada_por",!0)}
          onQuery=${s.onQuery}
          onSearch=${s.onSearch}
          onPick=${S=>k("reemplazada_por",S)}
        />
      <//>`:v.tipo==="reactivar"?M=t`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">
      Estado actual: ${ve("estado",a)}. Al aprobarla vuelve a vigente: aparece otra vez en las búsquedas y las listas, y la entrada que la
      reemplazaba deja de nombrarla.
    </p>`:v.tipo==="marcar_restringida"&&(M=t`<fieldset class="min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" aria-describedby=${L("restringida")}>
      <legend>Confidencialidad y cumplimiento</legend>
      <${we}
        id=${oo("restringida")}
        checked=${v.restringida}
        onChange=${S=>k("restringida",S)}
        label="Restringida: sus lecturas quedan en la auditoría y cada cambio necesita una propuesta"
      />
      <div class="grid gap-1 pl-5">
        ${yr.map(S=>t`<${we}
            key=${S.name}
            id=${`propuesta-cumplimiento-${S.name}`}
            checked=${v.cumplimiento.includes(S.name)}
            onChange=${V=>k("cumplimiento",V?[...v.cumplimiento,S.name]:v.cumplimiento.filter(E=>E!==S.name))}
            label=${S.label}
          />`)}
      </div>
      ${y("restringida")?t`<p class="text-nota font-medium text-error animate-cae" id=${`${oo("restringida")}-error`}>${y("restringida")}</p>`:null}
    </fieldset>`);let F=e.filter(S=>S!=="cambiar_campos"||v.operaciones.length>0||v.tipo==="cambiar_campos");return t`<form class=${v.tipo==="reemplazar_cuerpo"?"grid gap-4 max-w-none p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]":"grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]"} onSubmit=${C} noValidate>
    ${c?t`<${T} ...${c} />`:null}
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">La entrada no cambia hasta que otro revisor o administrador apruebe la propuesta; al aprobarla, el cambio se aplica solo.</p>
    <${x} id=${oo("tipo")} label="Tipo de cambio" error=${y("tipo")}>
      <${z}
        id=${oo("tipo")}
        value=${v.tipo}
        onChange=${S=>k("tipo",S)}
        options=${[...v.tipo?[]:[{value:"",label:"Elija el cambio"}],...F.map(S=>({value:S,label:nr(S)}))]}
        invalid=${!!y("tipo")}
        describedBy=${L("tipo")}
      />
    <//>
    ${M}
    <${x} id=${oo("motivo")} label="Motivo" hint="Lo lee quien revisa la propuesta, y queda en ella." error=${y("motivo")}>
      <${ne}
        id=${oo("motivo")}
        value=${v.motivo}
        onInput=${S=>k("motivo",S)}
        rows=${3}
        maxLength=${tr}
        invalid=${!!y("motivo")}
        describedBy=${L("motivo",!0)}
      />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${p}>Enviar la propuesta<//>
      <${_} variant="secondary" disabled=${p} onClick=${g}>Cancelar<//>
    </div>
  </form>`}function Tf({sections:e,draftKey:o,busy:r,error:a,onSubmit:n,onCancel:i}){let[s,l]=Pe(`${o}:elegida`,e[0]?.title??""),[p,c]=Pe(`${o}:textos`,Object.fromEntries(e.map(h=>[h.title,h.content]))),[d,u]=Pe(`${o}:motivo`,""),[g,f]=b({}),m=Ce(),v=e.filter(h=>p[h.title]!==h.content);so(v.length>0,vr);let $=h=>{if(h.preventDefault(),r)return;let k=v.find(y=>(p[y.title]??"").length>2e5),C={};if(k&&(C.contenido=`«${k.title}» supera ${2e5.toLocaleString("es")} caracteres.`),d.trim().length>vo&&(C.motivo=`Escriba hasta ${vo} caracteres.`),f(C),k){l(k.title),m("seccion-contenido");return}if(C.motivo){m("seccion-motivo");return}n({operaciones:Md(e,p),motivo:d.trim()})},w=e.map(h=>({value:h.title,label:`${"— ".repeat(Math.max(0,h.level-2))}${h.title}${v.includes(h)?" (modificada)":""}`}));return t`<form class="grid gap-4 max-w-none p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${$} noValidate>
    ${a?t`<${T} ...${a} />`:null}
    <${x} id="seccion-nombre" label="Sección" hint="Se guardan todas las secciones modificadas.">
      <${z} id="seccion-nombre" value=${s} onChange=${l} options=${w} describedBy="seccion-nombre-hint" />
    <//>
    <div class="grid gap-3 @min-[52rem]:grid-cols-2" data-editor>
    <${x}
      id="seccion-contenido"
      label=${`Contenido de «${s}»`}
      hint="En Markdown. Las subsecciones no aparecen aquí y no cambian."
      error=${g.contenido}
    >
      <${ne}
        key=${s}
        id="seccion-contenido"
        value=${p[s]??""}
        onInput=${h=>{c(k=>({...k,[s]:h})),f(k=>({...k,contenido:void 0}))}}
        rows=${14}
        code
        invalid=${!!g.contenido}
        describedBy=${["seccion-contenido-hint",g.contenido?"seccion-contenido-error":""].filter(Boolean).join(" ")}
      />
    <//>
    <section class="grid content-start gap-2.5 max-h-128 p-3.5 overflow-y-auto border rounded-lg border-linea bg-superficie" aria-labelledby="seccion-vista-previa">
      <p class="text-nota font-semibold text-suave" id="seccion-vista-previa">Vista previa</p>
      ${xr({text:p[s]??""})}
    </section>
    </div>
    <${x} id="seccion-motivo" label="Motivo (opcional)" hint="Queda en el historial, con el cambio." error=${g.motivo}>
      <${I}
        id="seccion-motivo"
        value=${d}
        onInput=${h=>{u(h),f(k=>({...k,motivo:void 0}))}}
        maxLength=${vo}
        autocomplete="off"
        invalid=${!!g.motivo}
        describedBy=${["seccion-motivo-hint",g.motivo?"seccion-motivo-error":""].filter(Boolean).join(" ")}
      />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${r}>Guardar cambios<//>
      <${_} variant="secondary" disabled=${r} onClick=${i}>Cancelar<//>
    </div>
  </form>`}function Lf({result:e}){return t`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="entrada-validacion" aria-live="polite">
    <${D} level=${2} id="entrada-validacion" focusable>Validación<//>
    ${e.valid?t`<p class="px-3 py-2 rounded-lg bg-ok-tenue font-medium text-ok">Cumple el esquema y las reglas del vault, y sus enlaces llevan a notas que existen.</p>`:t`<p class="px-3 py-2 rounded-lg bg-error-tenue font-medium text-error">${Y(e.errors.length,"problema","problemas")}</p>
            <ul class="grid gap-1.5 p-0 list-none">
              ${e.errors.map((o,r)=>t`<li key=${r} class="flex flex-wrap items-baseline gap-x-2 gap-y-1 px-3 py-2 rounded-lg bg-hundido [&_code]:px-1 [&_code]:[border-radius:0.25rem] [&_code]:bg-superficie">
                  <code>${o.field}</code>
                  <span class="text-nota text-suave basis-full">${o.message}</span>
                </li>`)}
            </ul>`}
  </section>`}var ix=new Set(["actualizado","actualizado_por"]);function $s(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").trim().toLowerCase()}function bs(e){return new Map(ur(e.body).map(o=>[$s(o.title),o]))}function Pf(e){return e==null||e===""?"(sin valor)":Array.isArray(e)?e.map(String).join(`
`):String(e)}function sx(e,o){let a=[...new Set([...Object.keys(e.frontmatter),...Object.keys(o.frontmatter)])].filter(l=>!ix.has(l)&&JSON.stringify(e.frontmatter[l])!==JSON.stringify(o.frontmatter[l])),n=bs(e),i=bs(o),s=[...new Set([...n.keys(),...i.keys()])].filter(l=>n.get(l)?.content!==i.get(l)?.content).map(l=>i.get(l)?.title??n.get(l)?.title??l);return{fields:a,sections:s}}function qf(e,o,r){let a=sx(e,o),n=new Set(a.sections.map($s)),i=bs(o),s=[];for(let l of r)if(l.op==="replace_section"){let p=$s(l.seccion);n.has(p)&&s.push({part:`seccion:${p}`,label:l.seccion,mine:l.contenido,theirs:i.get(p)?.content??"(sin valor)"})}else if(a.fields.includes(l.campo)&&!s.some(p=>p.part===`campo:${l.campo}`)){let p=l.op==="set_field"?Pf(l.valor):`agregar ${l.destino_id}`;s.push({part:`campo:${l.campo}`,label:eo(l.campo),mine:p,theirs:Pf(o.frontmatter[l.campo])})}return{other:a,clashes:s}}var[lx,dx,cx]=en.map(e=>e.value),vn={verificacion:"pendiente"},px=new Map([["Opciones",{tipo:"opcion"}],["Documentos",{tipo:"documento"}],["Cambios",{tipo:lx}],["Módulos",{tipo:"modulo"}],["Decisiones",{tipo:"decision"}],["Conocimiento por verificar",{...vn,tipo:dx}],["Catálogo por aceptar",{...vn,tipo:cx}],["Pendientes de verificación",vn],["Pendientes",vn]]);function Df(e,o){let r=px.get(e.trim());if(!r||!o.project)return;let a=o.type==="modulo"?{proyecto:o.project,modulo:o.id}:{proyecto:o.project};return`/entradas?${new URLSearchParams({...a,...r})}`}function hn(e,o){let r=R(e?`${e}?limit=${o}`:null),a=`${e}@${r.data?.commits[0]?.sha??""}`,[n,i]=b({key:"",commits:[],next:void 0}),s=n.key===a?n:{key:a,commits:[],next:r.data?.next_cursor},l=X(async()=>{if(!e||!s.next)return;let p=await q.get(`${e}?limit=${o}&cursor=${s.next}`);i({key:a,commits:[...s.commits,...p.commits],next:p.next_cursor})});return{data:r.data?{...r.data,commits:[...r.data.commits,...s.commits]}:r.data,loading:r.loading,error:r.error,reload:r.reload,hasMore:!!s.next,busy:l.busy,more:l.run}}var ux={util:"Útil",incorrecta:"Incorrecta",desactualizada:"Desactualizada"};function If({reads:e,lastRead:o,reports:r=[]}){return e===void 0?null:t`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="entrada-uso">
    <h2 id="entrada-uso" class="mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0">Uso</h2>
    <p>${e?`Leída ${Y(e,"vez","veces")}; la última, el ${Ee(o)}.`:"Nadie la leyó todavía por MCP ni por el panel."}</p>
    ${r.length?t`<ul class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            ${r.map(a=>t`<li>
                <${K} tone=${a.resultado==="util"?"ok":a.atendido?"neutral":"warn"} dot=${!0}>${ux[a.resultado]}<//>
                ${" "}${a.por}, el ${Ee(a.en)}${a.nota?`: ${a.nota}`:""}
                ${a.atendido?t`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota"> (atendido por ${a.atendido.por})</span>`:null}
              </li>`)}
          </ul>`:t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Sin reportes de quienes la usaron.</p>`}
  </section>`}var mx={registrada:"Registro",estado:"Estado",commits:"Commits",evidencia:"Evidencia",veredicto:"Veredicto",correccion:"Corrección",decision:"Decisión",integracion:"Integración"};function fx(e,o){return t`<li key=${o} class="grid gap-0.5 pl-4 border-l-2 border-linea">
    <span class="text-nota text-suave">${Ee(e.en)} · ${mx[e.tipo]??e.tipo}${e.quien?` · ${e.quien}`:""}</span>
    <span>${e.detalle}${e.commit?t` <code class="text-nota">${e.commit.slice(0,8)}</code>`:null}</span>
    ${e.nota?t`<span class="text-nota text-suave wrap-anywhere">${e.nota}</span>`:null}
  </li>`}function Bf({id:e}){let o=R(`/entries/${encodeURIComponent(e)}/timeline`);return t`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0" aria-labelledby="entrada-trazabilidad">
    <h2 id="entrada-trazabilidad" class="m-0 leading-6 font-titulo text-[1.0625rem]">Trazabilidad</h2>
    ${o.error?t`<${T} ...${o.error} onRetry=${o.reload} />`:null}
    ${o.data?o.data.eventos.length?t`<ol class="grid gap-3 p-0 list-none">${o.data.eventos.map(fx)}</ol>`:t`<p class="text-suave">Todavía no hay nada que contar.</p>`:o.loading?t`<${U} label="Leyendo su historia" />`:null}
  </section>`}var gx={comprobada:{tone:"ok",label:"Commits en la rama"},"no-encontrada":{tone:"danger",label:"Commits que no están en la rama"},"sin-acceso":{tone:"warn",label:"Sin acceso al repositorio"},"sin-comprobar":{tone:"neutral",label:"Sin comprobar todavía"}};function vs(e){if(!e)return null;let o=gx[e.estado]??{tone:"neutral",label:"Sin comprobar todavía"};return t`<${K} tone=${o.tone} dot=${!0}>${o.label}<//>`}function Of({evidence:e,busy:o=!1,failure:r=null,onCheck:a}){return e?t`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="entrada-evidencia">
    <h2 id="entrada-evidencia" class="mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0">Evidencia</h2>
    <p>${vs(e)}${e.comprobada_en?` Comprobada el ${Ee(e.comprobada_en)}.`:""}</p>
    ${e.faltan?.length?t`<p>No están en la rama: ${e.faltan.map(n=>t`<code>${n}</code> `)}</p>`:null}
    ${e.motivo?t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.motivo}</p>`:null}
    ${e.estado==="no-encontrada"?t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Así no se verifica: devuélvala a su autor para que corrija la rama o los commits.</p>`:null}
    ${r?t`<${T} ...${r} />`:null}
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} variant="secondary" busy=${o} onClick=${a}>Comprobar ahora<//></div>
  </section>`:null}var $x={integrada:{tone:"ok",label:"En la rama principal"},pendiente:{tone:"warn",label:"Todavía no está en la rama principal"},"sin-rama-principal":{tone:"warn",label:"La ficha no dice su rama principal"},"sin-acceso":{tone:"warn",label:"Sin acceso al repositorio"},"sin-comprobar":{tone:"neutral",label:"Sin comprobar todavía"}};function bx(e){if(!e)return null;let o=$x[e.estado]??{tone:"neutral",label:"Sin comprobar todavía"};return t`<${K} tone=${o.tone} dot=${!0}>${o.label}<//>`}function Nf({integration:e,busy:o=!1,onCheck:r}){return e?t`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-rail:p-3.5" aria-labelledby="entrada-integracion">
    <h2 id="entrada-integracion" class="m-0 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance]">Integración</h2>
    <p>${bx(e)}${e.comprobada_en?` Comprobada el ${Ee(e.comprobada_en)}.`:""}</p>
    ${e.faltan?.length?t`<p>Faltan en la rama principal: ${e.faltan.map(a=>t`<code>${a}</code> `)}</p>`:null}
    ${e.equivalentes?.length?t`<p class="text-suave">Llegaron como otro commit: ${e.equivalentes.map(a=>t`<code>${a.commit.slice(0,8)}</code> como <code>${a.en.slice(0,8)}</code> `)}</p>`:null}
    ${e.motivo?t`<p class="text-suave">${e.motivo}</p>`:null}
    <div class="group/actions flex flex-wrap items-center gap-2"><${_} variant="secondary" busy=${o} onClick=${r}>Comprobar ahora<//></div>
  </section>`:null}var hs=["fix","funcionalidad","decision","conocimiento","opcion-nueva","arquitectura"],vx=["proyecto","modulo","opcion","documento"],hx=[...hs,...vx],_s=[7,14,30],Ea=50,ys=[{value:"no-encontrada",label:"Commits fuera de su rama"}],xs=[{value:"",label:"La creación"},{value:"resolucion",label:"La resolución"}],_n={proyecto:"",modulo:"",autor:"",tipo:"",estado:"",espera:"",evidencia:"",espera_desde:"",orden:""},jf=[{value:"",label:"Por prioridad"},{value:"antiguedad",label:"Más antiguas primero"}];function ws(e){return e.motivo?.length?e.motivo.join(" · "):""}function zf(e,o){let r=new URLSearchParams({clase:"conocimiento",limit:String(Ea)});return o&&r.set("cursor",String(o)),e.proyecto&&r.set("project",e.proyecto),e.modulo&&r.set("modulo",e.modulo),e.autor&&r.set("autor",e.autor),e.tipo&&r.set("tipo",e.tipo),e.estado&&r.set("estado",e.estado),e.espera&&r.set("espera_min",e.espera),e.evidencia&&r.set("evidencia",e.evidencia),e.espera_desde&&r.set("espera_desde",e.espera_desde),e.orden&&r.set("orden",e.orden),`/verification/queue?${r}`}function Ff(e){return e?`/verification/groups?${new URLSearchParams({project:e})}`:"/verification/groups"}function Uf(e,o){return e.muestra.every(r=>o.includes(r.id))}function Vf(e,o){return{grupo:e.grupo,vistas:e.muestra.map(r=>r.id).filter(r=>o.includes(r))}}function yn(e){return[e.proyecto,e.modulo].filter(Boolean).join(" / ")||"Sin proyecto"}var ks=[{value:"verificado",label:"Verificada: qué se comprobó"},{value:"devuelta",label:"Devuelta al autor: qué está mal o qué falta"},{value:"no-verificable",label:"No verificable: por qué no se puede comprobar"}],Mf=20,Hf=[{value:"si",label:"Sí"},{value:"no",label:"No"},{value:"no_aplica",label:"No aplica"}];function _x(e,o){if(e.some(r=>!o[r]))return"Responda cada punto de la lista de control.";if(e.some(r=>o[r]==="no"))return"Un punto tiene «No»: así no se verifica. Devuélvala diciendo qué falta."}function Gf(e,o,r=[],a={}){if(!ks.some(n=>n.value===e))return"Elija el veredicto.";if(o.trim().length<Mf)return`La nota dice qué se comprobó: ${Mf} caracteres o más.`;if(e==="verificado")return _x(r,a)}function Kf(e,o,r,a=[],n={}){let i=a.filter(s=>n[s]).map(s=>({punto:s,respuesta:n[s]}));return{expected_version:e.version,operaciones:[{op:"set_verdict",veredicto:o,nota:r.trim(),...i.length?{control:i}:{}}]}}function Qf(e,o,r=!1){return se(o,"revisor")&&hx.includes(String(e.tipo))&&(e.verificacion==="pendiente"||r)}var Sa=50;function Wf(e,o){let r=new URLSearchParams({limit:String(Sa)});return o&&r.set("cursor",String(o)),e&&r.set("project",e),`/verification/review?${r}`}function Yf(e){if(e.revisar_en)return e.revision_vencida?{due:!0,text:`Le toca revisarse de nuevo desde el ${ce(e.revisar_en)}: si sigue vigente, verifíquela otra vez con lo que comprobó; si no, devuélvala o proponga retirarla.`}:{due:!1,text:`Se revisa de nuevo el ${ce(e.revisar_en)}.`}}var yx=4;function Xf(e,o){let r=o.at(-1)?.curacion.veredictos??0,a=o.slice(0,-1).slice(-yx),n=a.length?a.reduce((s,l)=>s+l.curacion.veredictos,0)/a.length:0,i=[`${Y(e,"entrada","entradas")} por verificar`,`${Y(r,"veredicto","veredictos")} esta semana`];if(e>0&&n>0){let s=Math.ceil(e/n);i.push(s===1?"a este ritmo, alrededor de 1 semana":`a este ritmo, unas ${s} semanas`)}else e>0&&i.push("sin veredictos en las últimas semanas, no hay un plazo que estimar");return i.join(" · ")}function Jf({choice:e,note:o,checklist:r=[],answers:a={},onAnswer:n=()=>{},busy:i=!1,error:s,onChoice:l,onNote:p,onSubmit:c}){let d=Gf(e,o,r,a),u=e==="verificado"&&r.length>0,g=u&&r.some(f=>a[f]==="no");return t`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="entrada-veredicto">
    <${D} level=${2} id="entrada-veredicto">Verificación<//>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Esta entrada espera el veredicto de un revisor. Diga qué comprobó: la nota queda en la entrada y en su historial.</p>
    <${x} id="veredicto-elegido" label="Veredicto">
      <${z} id="veredicto-elegido" value=${e} onChange=${l} options=${[{value:"",label:"Elija uno"},...ks]} />
    <//>
    ${u?t`<fieldset class="grid gap-2.5 border rounded-lg border-linea/70 p-3">
            <legend class="px-1 text-nota font-medium">Lista de control</legend>
            ${r.map((f,m)=>t`<${x} id=${`veredicto-control-${m}`} label=${f}>
                <${z}
                  id=${`veredicto-control-${m}`}
                  value=${a[f]??""}
                  onChange=${v=>n(f,v)}
                  options=${[{value:"",label:"Elija"},...Hf]}
                />
              <//>`)}
            ${g?t`<p class="text-nota text-error">Un punto tiene «No»: así no se verifica.</p>
                    <div><${_} variant="secondary" onClick=${()=>l("devuelta")}>Devolverla al autor<//></div>`:null}
          </fieldset>`:null}
    <${x} id="veredicto-nota" label="Nota" hint="Qué comprobó, qué está mal o falta, o por qué no se puede comprobar: 20 caracteres o más." error=${s}>
      <${ne}
        id="veredicto-nota"
        value=${o}
        onInput=${p}
        rows=${3}
        maxLength=${2e3}
        invalid=${!!s}
        describedBy=${s?"veredicto-nota-hint veredicto-nota-error":"veredicto-nota-hint"}
      />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} busy=${i} disabled=${d!==void 0} onClick=${c}>Dar el veredicto<//>
    </div>
  </section>`}function Zf({editable:e,editsSections:o,proposes:r,proposesFields:a,retires:n,admin:i}){let s=e?o?"secciones":"campos":void 0,l=[];r&&l.push("proponer"),a&&l.push("proponer-campos"),e&&s!=="campos"&&l.push("campos");let p=["validar"];return i&&p.push("auditoria"),n&&p.push("retirar"),s?{main:s,beside:l,more:p}:{beside:l,more:p}}var xx=30,Es=[{key:"contenido",label:"Contenido"},{key:"ficha",label:"Ficha"},{key:"enlaces",label:"Enlaces"},{key:"historial",label:"Historial"}],wx=[...Es.slice(0,3),{key:"opciones",label:"Opciones"},...Es.slice(3)],kx={campos:"fields",secciones:"sections"};function eg(e,o){return e instanceof fe?e.code==="VERSION_CONFLICT"?{...o,error:{...o.error,detail:"Alguien la modificó mientras usted la editaba. Lo que escribió sigue aquí: arriba se ve qué cambió y qué puede hacer."}}:e.code==="SENSITIVE_CHANGE"?{...o,error:{...o.error,detail:"Necesita una propuesta que apruebe otro revisor o administrador."}}:o:o}function Ex(e){return e.flatMap(({key:o,value:r})=>{let a=o.split("#")[1]??o;return r&&typeof r=="object"&&!Array.isArray(r)?Object.entries(r).map(([n,i])=>`${a} · ${n}: ${Array.isArray(i)?i.join(", "):String(i)}`):[`${a}: ${String(r)}`]}).join(`
`)}function Sx(e,o){let{tipo:r,usuario:a,codigo:n}=e.frontmatter;if(r==="propuesta")return{to:`/propuestas/${e.id}`,label:"Revisar la propuesta"};if(r==="documento")return{to:`/documentos/${e.id}`,label:"Abrir el documento"};if(r==="proyecto"&&typeof n=="string")return{to:`/proyectos/${n}`,label:"Abrir el proyecto"};if(o&&r==="usuario"&&typeof a=="string")return{to:`/usuarios/${a}`,label:"Abrir el usuario"}}function og(e){return{id:e.id,version:e.version,title:String(e.frontmatter.titulo??""),module:$o(e.frontmatter.modulo),body:e.body,frontmatter:e.frontmatter}}function Cx(e){return e?e.due?t`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">${e.text}</p>`:t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.text}</p>`:null}function rg({params:e}){let o=e.id??"",r=He.test(o),a=`/entries/${o}`,n=be(),i=se(n?.user.role??"","admin"),s=R(r?a:null),[l,p]=Pe(`entrada:${o}:modo`,kx[e.editar??""]??"view"),[c,d]=b("contenido"),[u,g]=b(!1),f=hn(r&&c==="historial"?`${a}/history`:null,xx),[m,v]=b(null),[$,w]=b(null),[h,k]=b(null),[C,y]=b(!1),[L,O]=b(""),[M,F]=b(""),S=X(async()=>{let ae=L.trim();if(ae.length<10||ae.length>1e3){F("Escriba la pregunta, de 10 a 1000 caracteres.");return}let me=await q.post(`/entries/${o}/pregunta`,{texto:ae});j({kind:"ok",title:"Pregunta enviada",detail:`${me.para} la ve en sus avisos.`}),y(!1),O("")}),[V,E]=b(""),[A,B]=b(""),[Z,te]=b(null),[G,de]=b(null),[ie,pe]=b(!1),[P,re]=b(0),[ye,Ae]=b(zr("",{})),[Re,Ve]=Pe(`entrada:${o}:campos-propuesta`,!1),Ke=wa(),Eo=wa(),ro=Ce(),N=s.data,xe=R(r?`/proposals?${new URLSearchParams({estado:"pendiente",entrada:o,limit:"5"})}`:null),oe=N?Dd(N.frontmatter):void 0,he=typeof N?.frontmatter.tipo=="string"?N.frontmatter.tipo:"",ao=R(l==="propose"&&oe&&Ye.test(oe)?`/projects/${oe}/modules`:null),Qe=N?.frontmatter.commits,Ro=c==="ficha"&&Array.isArray(Qe)&&Qe.length>0&&!Ci(N?.frontmatter??{},void 0)||l==="fields"&&he==="modulo",To=R(Ro&&oe&&Ye.test(oe)?`/projects/${oe}`:null),kr=N?Ci(N.frontmatter,To.data?.ficha.frontmatter.repositorios):void 0,Er=To.data?.ficha.frontmatter.repositorios,Q=R(l==="fields"&&he==="proyecto"?"/config":null),ge=R(r&&c==="opciones"&&he==="modulo"&&oe&&Ye.test(oe)?`/projects/${oe}/modules/${o}/options`:null),Fe=()=>{s.reload(),f.reload(),v(null),w(null)},lo=ae=>{p(ae),ro(no)},mo=()=>lo("view"),jo=()=>{Lo.clear(),de(null),s.reload(),mo()},Lo=Se(async ae=>{if(N){if(te(ae),de(null),ae.operaciones.length){let me=await Zs(N,ae);j(me.sin_cambios?{kind:"ok",title:"No había cambios que guardar"}:{kind:"ok",title:"Cambios guardados",detail:`Commit ${$e(me.commit)}`}),Fe()}else j({kind:"ok",title:"No había cambios que guardar"});mo()}},eg),Zs=async(ae,me)=>{try{return await q.patch(a,{expected_version:ae.version,operaciones:me.operaciones,...me.motivo?{motivo:me.motivo}:{}})}catch(fo){if(fo instanceof fe&&fo.code==="VERSION_CONFLICT"&&N){let Jr=await q.get(a);de({...qf(N,Jr,me.operaciones),fresh:Jr,change:me})}throw fo}},el=X(async()=>{if(!G)return;let ae=await Zs(G.fresh,G.change);j({kind:"ok",title:"Cambios guardados sobre la versión nueva",detail:`Commit ${$e(ae.commit??"")}`}),de(null),Lo.clear(),Fe(),mo()}),Wr=ae=>{Lo.clear(),Sr.clear(),Ve(!1),Ae(ae),lo("propose")},qa=e.retirar_a_favor_de??"",[ol,pv]=b(!1);W(()=>{!N||ol||!He.test(qa)||qa===N.id||(pv(!0),Wr(nf(N.frontmatter,qa)))},[N,qa,ol]);let rl=e.veredicto==="1";W(()=>{if(!N||!rl)return;let ae=document.getElementById("veredicto-elegido");ae?.scrollIntoView({block:"center"}),ae?.focus()},[N,rl]);let al=()=>{Sr.clear(),s.reload(),mo()},tl=ae=>{Ve(ae),lo("fields")},uv=ae=>{if(N){if(!ae.operaciones.length){j({kind:"ok",title:"No había cambios que proponer"});return}Wr(ds("cambiar_campos",ae,N.body,N.frontmatter))}},Sr=Se(async ae=>{if(!N)return;let me=go(),fo=await q.post("/proposals",lf(ae,og(N)));j({kind:"ok",title:`Propuesta ${fo.id} creada`,detail:fo.aviso??"La aprueba o la rechaza otro revisor o administrador."}),yo(null),zo(me,`/propuestas/${fo.id}`)},eg),[Mn,nl]=b(""),[il,sl]=b(""),[jn,ll]=b({}),[mv,zn]=b(void 0),[Fn,fv]=b(null),dl=X(async()=>{if(!N)return;zn(void 0);try{await q.patch(a,Kf(N,Mn,il,N.lista_control??[],jn)),j({kind:"ok",title:{verificado:"Entrada verificada",devuelta:"Entrada devuelta a su autor","no-verificable":"Entrada marcada como no verificable"}[Mn]??"Veredicto guardado",detail:N.id})}catch(me){throw me instanceof fe&&me.code==="VERSION_CONFLICT"&&s.reload(),me instanceof fe&&(me.code==="OWN_ENTRY"||me.code==="EVIDENCE_NOT_FOUND")&&zn(me.message),me instanceof fe&&me.code==="INVALID_ARGUMENT"&&zn(me.message),me}nl(""),sl(""),ll({}),Fe();let ae=await q.get("/verification/queue?clase=conocimiento&limit=5").catch(()=>{});fv(ae?.results?.find(me=>me.id!==N.id&&me.autor!==n?.user.user)??null)}),cl=X(async()=>{await q.post(`${a}/evidence/check`),s.reload()}),pl=X(async()=>{await q.post(`${a}/integration/check`),s.reload()}),ul=X(async()=>{w(await q.post(`${a}/validate`)),ro("entrada-validacion")}),ml=X(async ae=>{let me=f.data?.commits??[],fo=me[ae],Jr=me[ae+1];if(!fo||!Jr)return;let kv=await q.get(`${a}/history?limit=1&from=${Jr.sha}&to=${fo.sha}`);v({sha:fo.sha,title:`Cambios del commit ${$e(fo.sha)} (${ee(fo.date)}, ${fo.author})`,diff:kv.diff??{diff:"",truncated:!1}}),ro("entrada-diff")}),fl=X(async ae=>{if(!N)return;let me=await q.post(`${a}/restore`,{commit:ae.sha,expected_version:N.version,motivo:V.trim()});j({kind:"ok",title:"Versión restaurada",detail:`Quedó como en ${$e(ae.sha)}; commit ${$e(me.commit)}.`}),Fe()}),gv=ae=>{E(""),B(""),k(ae)},$v=async()=>{if(!h)return;let ae=V.trim();if(ae.length<5||ae.length>vo){B(`Explique el motivo en 5 a ${vo} caracteres: queda en el historial.`),ro("restaurar-motivo");return}await fl.run(h),k(null)};if(!r)return t`<${J} title="Entrada">
      <${Ie} title="No existe esa entrada."><${H} to="/entradas">Volver a Entradas<//><//>
    <//>`;let Yr=N?String(N.frontmatter.titulo??o):o,Da=!!(N&&Ri(he)),gl=Ai(he),Po=N&&!Da?"view":l,Un=N&&!N.truncated?Nd(N.body):[],Vn=N?Sx(N,i):void 0,Cr=N&&Da?rf(N.frontmatter,n?.user.role??"",N.truncated,N.contiene??0):[],$l=N?og(N):void 0,Hn=Lo.failure&&Z?tf(Lo.failure.suggestion,Z.operaciones):void 0,bl=Hn&&Cr.includes(Hn)?Hn:void 0,vl=Lo.failure?{...Lo.failure.error,...bl&&N&&Z?{action:{label:"Proponer este cambio",onClick:()=>Wr(ds(bl,Z,N.body,N.frontmatter))}}:{}}:null,bv=!!(N&&Cr.includes("cambiar_campos")&&af(N.frontmatter)),vv=(xe.data?.propuestas??[]).map(ae=>ae.id),Xr=s.loading&&!N?t`<${U} label="Cargando la entrada" />`:null,Gn=N?cc(`entrada:${o}@`,`entrada:${o}@${N.version}`):[],hv=Gn.length?t`<section class="group/banner-warn p-4 px-3.5 py-2.5 border border-linea/70 rounded-lg bg-aviso-tenue shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="note">
        <p>Hay cambios sin guardar escritos sobre una versión anterior de esta entrada: la entrada cambió desde entonces. Compárelos con la actual y vuelva a hacerlos si hace falta.</p>
        ${ie?t`<pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${Ex(Gn)}</pre>`:null}
        <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${_} variant="secondary" onClick=${()=>pe(!ie)}>${ie?"Ocultar lo que había escrito":"Ver lo que había escrito"}<//>
          <${_}
            variant="secondary"
            onClick=${()=>{pc(Gn.map(ae=>ae.key)),pe(!1),re(P+1)}}
          >
            Descartarlos
          <//>
        </div>
      </section>`:null,hl=G&&(Po==="fields"||Po==="sections")?t`<${Ef} conflict=${G} busy=${el.busy} onApply=${()=>el.run()} onDiscard=${jo} />`:null,Kn=N?`entrada:${o}@${N.version}`:"";if(N&&Po==="fields")Xr=t`${hl}${Re?t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Los cambios no se guardan aquí: al continuar, forman una propuesta que aprueba otro revisor o administrador.</p>`:null}
      <${Fu}
        fields=${it(he,N.frontmatter,{repositorios:Array.isArray(Er)?Er.map(String):[],areas:Q.data?.areas??[]})}
        draftKey=${`${Kn}#campos${Re?"-propuesta":""}`}
        entryId=${N.id}
        search=${Eo}
        busy=${Lo.busy}
        error=${Re?null:vl}
        onSubmit=${Re?uv:Lo.submit}
        onCancel=${jo}
      />`;else if(N&&Po==="sections")Xr=Un.length?t`${hl}<${Tf}
          sections=${Un}
          draftKey=${`${Kn}#secciones`}
          busy=${Lo.busy}
          error=${vl}
          onSubmit=${Lo.submit}
          onCancel=${jo}
        />`:t`<${Ie} title="Esta nota no tiene secciones que se puedan editar aquí."><${_} variant="secondary" onClick=${jo}>Volver<//><//>`;else if(N&&$l&&Po==="propose")Xr=Cr.length?t`<${Rf}
          kinds=${Cr}
          initial=${ye}
          target=${$l}
          state=${N.frontmatter.estado}
          incoming=${N.links.in}
          modules=${ao.data??void 0}
          replacement=${{...Ke,onSearch:()=>Ke.onSearch()}}
          draftKey=${`${Kn}#propuesta`}
          busy=${Sr.busy}
          error=${Sr.failure?.error??null}
          serverFields=${Sr.failure?.fields}
          onSubmit=${Sr.submit}
          onCancel=${al}
        />`:t`<${Ie} title="Sobre esta nota no se proponen cambios desde aquí."><${_} variant="secondary" onClick=${al}>Volver<//><//>`;else if(N){let ae=t`<${fn}
      body=${N.body}
      title=${Yr}
      truncated=${N.truncated}
      raw=${u}
      onRaw=${g}
      known=${[...N.links.out,N.id]}
      viewLink=${me=>Df(me,{id:N.id,type:he,project:oe})}
    />`;c==="ficha"&&(ae=t`<${Wt} frontmatter=${N.frontmatter} path=${N.ruta} repository=${kr} />`),c==="enlaces"&&(ae=t`<${gn} outgoing=${N.links.out} incoming=${N.links.in} />`),c==="opciones"&&(ae=t`${ge.error?t`<${T} ...${ge.error} onRetry=${ge.reload} />`:null}
        ${ge.data?t`<${Sf} options=${ge.data.results} />`:ge.loading?t`<${U} label="Cargando las opciones" />`:null}`),c==="historial"&&(ae=t`${f.error?t`<${T} ...${f.error} onRetry=${f.reload} />`:null}
        ${f.data?t`<${$n} commits=${f.data.commits} shown=${m?.sha} onShowDiff=${ml.run} onRestore=${i?gv:void 0} />
                ${f.hasMore?t`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} variant="secondary" busy=${f.busy} onClick=${()=>f.more()}>Ver más<//></div>`:null}`:f.loading?t`<${U} label="Cargando el historial" />`:null}
        ${ml.busy?t`<${U} label="Cargando los cambios" />`:null}
        ${m?t`<div id="entrada-diff" tabindex="-1"><${Fr} title=${m.title} diff=${m.diff.diff} truncated=${m.diff.truncated} /></div>`:null}`),Xr=t`${N.aviso?t`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
              ${N.aviso}${N.reemplazada_por?t` <${H} to=${`/entradas/${N.reemplazada_por}`}>Abrir ${N.reemplazada_por}<//>`:null}
            </p>`:null}
      ${Cx(Yf(N))}
      ${N.tabla_cambiada?t`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status"><p class="font-semibold text-aviso">Su tabla cambió el ${N.tabla_cambiada.fecha}</p><p class="mt-0.5 text-nota">La importación del mapa cambió <code>${N.tabla_cambiada.tabla}</code>: confirme que la entrada sigue valiendo.</p></div>`:null}
      <${Cf} ids=${vv} />
      ${$?t`<${Lf} result=${$} />`:null}
      <div class="grid items-start gap-5 @min-[45rem]:[grid-template-columns:minmax(0,_1fr)_15.5rem] @min-[58rem]:[grid-template-columns:minmax(0,_1fr)_18.5rem]">
        <div class="group/detail-main grid gap-3.5 min-w-0 [&_[role=tabpanel]]:p-4 [&_[role=tabpanel]]:border [&_[role=tabpanel]]:rounded-xl [&_[role=tabpanel]]:border-linea/70 [&_[role=tabpanel]]:bg-superficie [&_[role=tabpanel]]:shadow-suave">
          <${io} id="entrada" label="Partes de la entrada" tabs=${he==="modulo"?wx:Es} current=${c} onChange=${d}>${ae}<//>
        </div>
        <aside class="group/detail-rail grid gap-3.5 min-w-0" aria-label="Verificación y uso">
          ${Fn?t`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
                  <${D} level=${3}>Siguiente por verificar<//>
                  <p>${Fn.titulo}</p>
                  <div><${H} to=${`/entradas/${Fn.id}`} variant="primary">Abrir la siguiente<//></div>
                </section>`:null}
          ${Qf(N.frontmatter,n?.user.role??"",N.revision_vencida===!0)?t`<${Jf}
                choice=${Mn}
                note=${il}
                checklist=${N.lista_control??[]}
                answers=${jn}
                onAnswer=${(me,fo)=>ll({...jn,[me]:fo})}
                busy=${dl.busy}
                error=${mv}
                onChoice=${nl}
                onNote=${sl}
                onSubmit=${dl.run}
              />`:null}
          ${se(n?.user.role??"","revisor")?t`<${Of} evidence=${N.evidencia} busy=${cl.busy} onCheck=${cl.run} />
                  <${Nf} integration=${N.integracion} busy=${pl.busy} onCheck=${pl.run} />
                  <${Bf} id=${N.id} />`:null}
          <${If} reads=${N.lecturas} lastRead=${N.ultima_lectura} reports=${N.reportes} />
        </aside>
      </div>`}let Ia=Zf({editable:Da,editsSections:Da&&Un.length>0,proposes:Cr.length>0,proposesFields:bv,retires:Cr.includes("retirar"),admin:i}),_l=(ae,me)=>N?ae==="secciones"?t`<${_} key=${ae} variant=${me} onClick=${()=>lo("sections")}>Editar secciones<//>`:ae==="campos"?t`<${_} key=${ae} variant=${me} onClick=${()=>tl(!1)}>Editar campos<//>`:ae==="proponer"?t`<${_} key=${ae} variant=${me} onClick=${()=>Wr(zr("",N.frontmatter))}>Proponer un cambio<//>`:ae==="proponer-campos"?t`<${_} key=${ae} variant=${me} onClick=${()=>tl(!0)}>Proponer un cambio de campos<//>`:null:null,yl=N?{validar:{key:"validar",label:ul.busy?"Validando…":"Validar",onSelect:ul.run},auditoria:{key:"auditoria",label:"Ver en la auditoría",to:xt({entrada:N.id})},retirar:{key:"retirar",label:"Retirar esta entrada",danger:!0,onSelect:()=>Wr(zr("retirar",N.frontmatter))},preguntar:{key:"preguntar",label:"Preguntar al autor",onSelect:()=>y(!0)}}:{},Qn=typeof N?.frontmatter.creado_por=="string"?/^\[\[USR-([^\]|#]+)/.exec(N.frontmatter.creado_por)?.[1]??"":"",_v=!!(Qn&&Qn!==n?.user.user),Wn=N&&he==="modulo"&&Array.isArray(N.frontmatter.rutas_codigo)?N.frontmatter.rutas_codigo:[],xl=Wn.length&&typeof Wn[0]=="string"&&oe&&se(n?.user.role??"","revisor")?Kp(oe,Wn[0]):void 0,yv=N&&Po==="view"?t`<${at} id="entrada-mas" items=${[...Ia.more,..._v?["preguntar"]:[]].flatMap(ae=>yl[ae]?[yl[ae]]:[])} />
          ${Vn?t`<${H} to=${Vn.to} variant="secondary">${Vn.label}<//>`:null}
          ${xl?t`<${H} to=${xl} variant="secondary">Impacto<//>`:null}
          ${Ia.beside.map(ae=>_l(ae,"secondary"))}
          ${Ia.main?_l(Ia.main,"primary"):null}`:null,Yn=N?N.frontmatter.estado_cambio??N.frontmatter.estado_decision??N.frontmatter.estado_proyecto:void 0,Xn=N?.frontmatter.estado,xv=N&&Po==="view"?t`<${K}>${ze(he)}<//>
          ${Yn?t`<${ko} value=${Yn} />`:null}
          ${!Yn||Xn&&Xn!=="vigente"?t`<${ko} value=${Xn} />`:null}
          ${N.frontmatter.verificacion?t`<${_o} value=${N.frontmatter.verificacion} />`:null}`:null,wv=N&&Po==="view"?t`<code class="text-nota text-suave">${N.id}</code>
          <${pf} steps=${Du(N.frontmatter)} />
          ${gl?t`<span>No se edita aquí: ${gl}.</span>`:null}`:null,Ba=`Editar ${Yr}`;return Po==="view"?Ba=Yr:Po==="propose"?Ba=`Proponer un cambio en ${Yr}`:Po==="fields"&&Re&&(Ba=`Proponer un cambio de campos en ${Yr}`),t`<${J} title=${Ba} badges=${xv} meta=${wv} mark=${t`<${Ao} type=${he} size="lg" />`} actions=${yv}>
    ${s.error?t`<${T} ...${s.error} onRetry=${s.reload} />`:null}
    ${hv}
    ${Xr}
    <${ue}
      id="restaurar"
      open=${h!==null}
      title="¿Volver a esta versión?"
      description=${h?`La nota queda como la dejó el commit ${$e(h.sha)} (${ee(h.date)}). Es un cambio nuevo: el historial conserva todo.`:""}
      confirmLabel="Restaurar"
      busy=${fl.busy}
      onConfirm=${$v}
      onCancel=${()=>k(null)}
    >
      <${x} id="restaurar-motivo" label="Motivo" error=${A}>
        <${ne}
          id="restaurar-motivo"
          value=${V}
          onInput=${ae=>{E(ae),B("")}}
          rows=${3}
          maxLength=${vo}
          invalid=${!!A}
          describedBy=${A?"restaurar-motivo-error":void 0}
          required
        />
      <//>
    <//>
    <${ue}
      id="preguntar"
      open=${C}
      title="Preguntar al autor"
      description=${`La pregunta le llega a ${Qn} en sus avisos, en el panel y en Claude Code.`}
      confirmLabel="Enviar la pregunta"
      busy=${S.busy}
      onConfirm=${()=>S.run()}
      onCancel=${()=>y(!1)}
    >
      <${x} id="preguntar-texto" label="Pregunta" error=${M}>
        <${ne}
          id="preguntar-texto"
          value=${L}
          onInput=${ae=>{O(ae),F("")}}
          rows=${4}
          maxLength=${1e3}
          invalid=${!!M}
          describedBy=${M?"preguntar-texto-error":void 0}
          required
        />
      <//>
    <//>
  <//>`}var Ax="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none";function ag({project:e="",node:o=""}){let[r,a]=b({project:e,node:o,depth:"1"}),[n,i]=b(null),s=X(async()=>{i(await q.post("/graphs/impact",Hp(r)))});return t`<section class=${Ax} aria-labelledby="grafos-impacto">
    <${D} level=${2} id="grafos-impacto">Impacto<//>
    <p class="text-suave">Quién depende de un símbolo, un archivo o un id: los que lo llaman o lo importan, antes de cambiarlo.</p>
    <form
      class="flex flex-wrap items-end gap-3"
      onSubmit=${l=>{l.preventDefault(),s.run()}}
    >
      <${x} id="impacto-proyecto" label="Proyecto">
        <${Me} id="impacto-proyecto" value=${r.project} onChange=${l=>a({...r,project:l})} first="Elija uno" />
      <//>
      <${x} id="impacto-nodo" label="Símbolo, archivo o id">
        <${I} id="impacto-nodo" value=${r.node} onInput=${l=>a({...r,node:l})} maxLength=${300} />
      <//>
      <${x} id="impacto-saltos" label="Hasta">
        <${z}
          id="impacto-saltos"
          value=${r.depth}
          onChange=${l=>a({...r,depth:l})}
          options=${[{value:"1",label:"Los que dependen directo"},{value:"2",label:"Más lejos: 2 saltos"},{value:"3",label:"Más lejos: 3 saltos"}]}
        />
      <//>
      <${_} type="submit" busy=${s.busy} disabled=${!r.project||!r.node.trim()}>Ver el impacto<//>
    </form>
    ${n?.mensaje?t`<pre class="whitespace-pre-wrap text-nota">${n.mensaje}</pre>`:n?.nodo?t`<div class="grid gap-3">
              <p><strong>${n.nodo.label}</strong> <span class="text-nota text-suave">${n.nodo.file} ${n.nodo.line} · ${n.nodo.kind}${n.nodo.community?` · ${n.nodo.community}`:""}</span></p>
              ${n.niveles.length?null:t`<p class="text-suave">Nadie depende de este nodo en el grafo.</p>`}
              ${Gp(n.niveles).map(l=>t`<div key=${l.nivel} class="grid gap-1">
                  <h3 class="m-0 text-cuerpo font-semibold">Nivel ${l.nivel} (${l.cuantos})</h3>
                  ${l.grupos.map(p=>t`<div key=${p.relation} class="grid gap-0.5">
                      <span class="text-nota text-suave">${p.relation}</span>
                      <ul class="grid gap-0.5 p-0 m-0 list-none">
                        ${p.items.map(c=>t`<li key=${c.id}><code>${c.label}</code> <span class="text-nota text-suave">${c.file}:${c.line}</span></li>`)}
                      </ul>
                    </div>`)}
                </div>`)}
              ${n.recortado?t`<p class="text-nota text-aviso" role="status">Recortado: se alcanzó el tope de nodos.</p>`:null}
              ${n.entradas.length?t`<div class="grid gap-1">
                      <h3 class="m-0 text-cuerpo font-semibold">Entradas sobre esos módulos</h3>
                      <ul class="grid gap-1 p-0 m-0 list-none">
                        ${n.entradas.map(l=>t`<li key=${l.id} class="flex flex-wrap items-baseline gap-2"><${ar} value=${l.confianza} /><${H} to=${`/entradas/${l.id}`}>${l.titulo}<//></li>`)}
                      </ul>
                    </div>`:null}
            </div>`:null}
  </section>`}var Rx={construido:{label:"Construido",tone:"ok"},sin_cambios:{label:"Sin cambios",tone:"neutral"},error:{label:"Error",tone:"danger"}},Tx={sondeo:"Sondeo",panel:"Panel",webhook:"Webhook"};function tg({jobs:e}){return t`<${le}
    caption="Últimos trabajos del constructor"
    columns=${[{key:"inicio",label:"Inicio",nowrap:!0,render:r=>ee(r.inicio)},{key:"repositorio",label:"Repositorio",render:r=>t`<span class="block font-medium group-[&]/row-link:font-semibold group-[&]/row-link:text-tinta group-[:hover]/row-link:text-accion group-[:hover]/row-link:underline">${r.proyecto} · ${r.repo}</span>
          <span class="block text-nota text-tenue">${r.rama}${r.commit?t` · <code>${$e(r.commit)}</code>`:null}</span>`},{key:"origen",label:"Origen",nowrap:!0,render:r=>Tx[r.origen]??r.origen},{key:"resultado",label:"Resultado",render:r=>{let a=Rx[r.resultado]??{label:r.resultado,tone:"neutral"};return t`<${K} tone=${a.tone} dot>${a.label}<//>${r.de_cero?t`<span class="block text-nota text-tenue">de cero</span>`:null}
          ${r.error?t`<span class="block text-nota text-tenue">${r.error}</span>`:null}`}},{key:"duracion",label:"Duración",nowrap:!0,render:r=>`${(r.duracion_ms/1e3).toLocaleString("es",{maximumFractionDigits:1})} s`}]}
    rows=${e}
    rowKey=${r=>`${r.proyecto}/${r.repo}@${r.rama}:${r.inicio}`}
    empty="El constructor todavía no informó trabajos."
  />`}function ng({process:e,now:o,busy:r,onAction:a}){let n=Op(e.estado),i=e.estado==="encendido",s=e.desde?t` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${wo(e.desde,o)} (${ee(e.desde)})</span>`:null,l=[{label:"Proceso",value:t`<${K} tone=${n.tone} dot>${n.label}<//>${i&&e.pid?t` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">proceso ${e.pid}</span>`:null}${s}`}];return e.estado==="reiniciando"&&e.proximo_intento&&l.push({label:"Próximo intento",value:t`${ee(e.proximo_intento)} <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">(intento ${e.intento??1} seguido)</span>`}),e.mensaje&&l.push({label:"Motivo",value:e.mensaje}),l.push({label:"Carpeta de espejos",value:t`<code>${e.espejos}</code>`},{label:"graphify",value:t`<code>${e.graphify.programa}</code>${e.graphify.version?t` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">versión ${e.graphify.version}</span>`:null}`}),t`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <${ke} items=${l} />
    ${a?t`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
            ${i||e.estado==="reiniciando"?t`<${_} variant="secondary" busy=${r==="reiniciar"} disabled=${r!==void 0} onClick=${()=>a("reiniciar")}>Reiniciar<//>
                    <${_} variant="danger" busy=${r==="detener"} disabled=${r!==void 0} onClick=${()=>a("detener")}>Detener<//>`:t`<${_} busy=${r==="encender"} disabled=${r!==void 0} onClick=${()=>a("encender")}>Encender<//>`}
          </div>`:null}
    <${D} level=${3}>Registro<//>
    ${e.registro.length?t`<pre class="max-h-80 m-0 p-3.5 wrap-anywhere overflow-y-auto border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap" tabindex="0" aria-label="Últimas líneas del constructor">${e.registro.join(`
`)}</pre>`:t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Sin líneas todavía: aparecen cuando el constructor arranca.</p>`}
  </div>`}var ig=[{field:"intervaloMinutos",label:"Revisar cada (minutos)",hint:"Cada cuánto pregunta a GitLab por cada repositorio; un proyecto puede tener los suyos.",type:"number",min:"1",max:"1440"},{field:"paralelo",label:"Trabajos a la vez",hint:"Cuántos repositorios mira o construye al mismo tiempo.",type:"number",min:"1",max:"16"},{field:"pesados",label:"Pesados a la vez",hint:"Cuántos de esos pueden ser construcciones pesadas; el resto queda para las livianas.",type:"number",min:"1",max:"16"},{field:"umbralPesadoMinutos",label:"Pesada desde (minutos)",hint:"Una construcción es pesada si la última de su repositorio tardó más, o si nunca se hizo.",type:"number",min:"1",max:"600"},{field:"ventana_desde",label:"Ventana: desde",hint:"Las reconstrucciones de cero programadas de los pesados esperan esta franja.",type:"time"},{field:"ventana_hasta",label:"Ventana: hasta",hint:"Puede pasar la medianoche; la misma hora dos veces es cualquier hora.",type:"time"},{field:"reconstruirCadaDias",label:"De cero cada (días)",hint:"Aunque no cambie nada, cada cuántos días se construye de cero.",type:"number",min:"1",max:"365"},{field:"horaReconstruccion",label:"Desde la hora",hint:"A partir de qué hora de ese día (0 a 23).",type:"number",min:"0",max:"23"}];function sg({initial:e,busy:o,error:r,onSubmit:a}){let[n,i]=b(e),[s,l]=b({}),p=Ce();return t`<form class="grid gap-4 max-w-none p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${d=>{if(d.preventDefault(),o)return;let u=ru(n);l(u);let g=ig.find(({field:f})=>u[f]);g?p(`constructor-${g.field}`):a(n)}} noValidate>
    ${r?t`<${T} ...${r} />`:null}
    <div class="group/grid grid items-start gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(19rem,_100%),_1fr))]">
      ${ig.map(({field:d,label:u,hint:g,type:f,min:m,max:v})=>{let $=`constructor-${d}`;return t`<${x} key=${d} id=${$} label=${u} hint=${g} error=${s[d]}>
          <${I}
            id=${$}
            type=${f}
            min=${m}
            max=${v}
            value=${n[d]}
            onInput=${w=>{i(h=>({...h,[d]:w})),l(h=>({...h,[d]:void 0}))}}
            invalid=${!!s[d]}
            describedBy=${`${$}-hint${s[d]?` ${$}-error`:""}`}
          />
        <//>`})}
    </div>
    <div class="group/actions flex flex-wrap items-center gap-2 justify-end group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${o}>Guardar<//>
    </div>
  </form>`}function lg({builder:e,now:o}){let r=zp(e.gitlab,o),a=e.latido?t`${wo(e.latido,o)} <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">(${ee(e.latido)})</span>`:t`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">nunca informó</span>`,{constructor:n}=e,i=(e.en_curso??[]).filter(l=>l.fase==="construir"),s=e.en_espera??[];return t`<${ke}
    items=${[{label:"Último informe",value:e.sin_latido?t`<${K} tone="danger" dot>Sin latido<//> ${a}`:e.esperado?t`<${K} tone="ok" dot>Vivo<//> ${a}`:a},{label:"Construyendo",value:i.length?t`<ul class="grid gap-1 p-0 list-none">
              ${i.map(l=>t`<li key=${`${l.proyecto}/${l.repo}`}><strong>${l.proyecto}/${l.repo}</strong>: ${qt(l,o)}</li>`)}
            </ul>`:t`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">nada en este momento</span>`},{label:"En espera",value:s.length?t`<ul class="grid gap-1 p-0 list-none">
              ${s.map(l=>t`<li key=${`${l.proyecto}/${l.repo}`}>${l.proyecto}/${l.repo} <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">(${Mp(l.motivo)})</span></li>`)}
            </ul>`:t`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">nada</span>`},{label:"Pedidos del panel",value:String(e.cola.length)},{label:"GitLab",value:t`<${K} tone=${r.tone} dot>${r.label}<//> <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${r.detail}</span>`},{label:"graphify",value:e.graphify??"—"},{label:"Espejos",value:Qi(e.espejos_bytes)},{label:"Disco libre",value:Qi(e.disco_libre_bytes)},{label:"Cómo trabaja",value:jp(n)},{label:"Webhook de GitLab",value:t`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Sin activar: espera que TI permita a GitLab llamar al servidor (SC-2026-005).</span>`}]}
  />`}function Lx({id:e,values:o,errors:r,replacing:a,suggestions:n,onChange:i}){let s=l=>`${e}-${l}-hint${r[l]?` ${e}-${l}-error`:""}`;return t`
    ${a?null:t`<${x}
            id=${`${e}-alcance`}
            label="Alcance (grupo de GitLab)"
            hint=${n.length?`Sin credencial todavía: ${n.join(" · ")}`:"Por ejemplo, https://gitlab.viamatica.com/murano1/muranov3-ia/"}
            error=${r.alcance}
            wide
          >
            <${I}
              id=${`${e}-alcance`}
              value=${o.alcance}
              placeholder=${n[0]??"https://gitlab.viamatica.com/murano1/muranov3-ia/"}
              onInput=${l=>i({alcance:l})}
              invalid=${!!r.alcance}
              describedBy=${s("alcance")}
            />
          <//>`}
    <${x} id=${`${e}-token`} label="Token" hint="Con read_repository. No se vuelve a mostrar." error=${r.token}>
      <${I}
        id=${`${e}-token`}
        type="password"
        autocomplete="new-password"
        value=${o.token}
        onInput=${l=>i({token:l})}
        invalid=${!!r.token}
        describedBy=${s("token")}
      />
    <//>
    <${x} id=${`${e}-usuario`} label="Usuario" hint="El de un deploy token (gitlab+deploy-token-…), o oauth2 con un token de acceso." error=${r.usuario}>
      <${I}
        id=${`${e}-usuario`}
        value=${o.usuario}
        onInput=${l=>i({usuario:l})}
        invalid=${!!r.usuario}
        describedBy=${s("usuario")}
      />
    <//>
    <${x} id=${`${e}-vence_en`} label="Vence" hint="Opcional: avisa 14 días antes." error=${r.vence_en}>
      <${I}
        id=${`${e}-vence_en`}
        type="date"
        value=${o.vence_en}
        onInput=${l=>i({vence_en:l})}
        invalid=${!!r.vence_en}
        describedBy=${s("vence_en")}
      />
    <//>
    <${x} id=${`${e}-nota`} label="Nota" hint="Opcional: quién lo creó en GitLab, para qué." error=${r.nota}>
      <${I}
        id=${`${e}-nota`}
        value=${o.nota}
        onInput=${l=>i({nota:l})}
        invalid=${!!r.nota}
        describedBy=${s("nota")}
      />
    <//>`}function dg({id:e,initial:o,replacing:r,suggestions:a,busy:n,submitLabel:i,onSubmit:s,onCancel:l}){let[p,c]=b(o),[d,u]=b({});return t`<form class="grid gap-4 max-w-3xl @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${async f=>{if(f.preventDefault(),n)return;let m=Wp(p,{replacing:r});u(m),!Object.keys(m).length&&await s(p)&&c(r?{...p,token:""}:{...Dt})}} noValidate>
    <${Lx}
      id=${e}
      values=${p}
      errors=${d}
      replacing=${r}
      suggestions=${a}
      onChange=${f=>{c(m=>({...m,...f})),u({})}}
    />
    <div class="group/actions flex flex-wrap items-center gap-2 justify-end group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      ${l?t`<${_} variant="secondary" onClick=${l}>Cancelar<//>`:null}
      <${_} type="submit" busy=${n}>${i}<//>
    </div>
  </form>`}function Px(e){if(!e.vence_en)return t`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">—</span>`;let o=e.dias_para_vencer??0;return o<0?t`<${K} tone="danger" dot>Vencida<//> <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.vence_en}</span>`:o<=14?t`<${K} tone="warn" dot>En ${o} días<//> <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.vence_en}</span>`:e.vence_en}function cg({view:e,busy:o,onAdd:r,onReplace:a,onRemove:n}){let[i,s]=b(null),l=e.credenciales.find(c=>c.id===i),p=[{key:"alcance",label:"Alcance",render:c=>t`<code>${c.alcance}</code>`},{key:"usuario",label:"Usuario",render:c=>c.usuario},{key:"repos",label:"Repositorios",render:c=>c.repos.length?t`<span title=${c.repos.map(No).join(`
`)}>${c.repos.length}</span>`:t`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">ninguno</span>`},{key:"gitlab",label:"GitLab",render:c=>{let d=Qp(c.gitlab?.estado);return t`<${K} tone=${d.tone} dot>${d.label}<//>${c.gitlab?t` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${ee(c.gitlab.en)}</span>`:null}`}},{key:"vence",label:"Vence",render:Px},{key:"cargada",label:"Cargada",render:c=>t`${c.cargada_por} <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${ee(c.cargada_en)}</span>`},{key:"acciones",label:"Acciones",nowrap:!0,render:c=>t`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${_} size="sm" variant="secondary" onClick=${()=>s(c.id)}>Reemplazar token<//>
          <${_} size="sm" variant="danger" busy=${o===c.id} onClick=${()=>n(c)}>Quitar<//>
        </div>`}];return t`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      ${e.modo==="cuenta"?"Sin credenciales cargadas, el constructor entra a GitLab con la cuenta de Windows del servidor (su git y su administrador de credenciales). Con una o más, cada repositorio usa la de su grupo y uno sin credencial no se trae.":"Cada repositorio usa la credencial de su grupo (el alcance más largo que lo contiene); uno sin credencial no se trae. Los tokens no se vuelven a mostrar."}
    </p>
    <${le}
      caption="Credenciales de GitLab"
      columns=${p}
      rows=${e.credenciales}
      rowKey=${c=>c.id}
      empty="Sin credenciales cargadas"
    />
    ${e.modo==="panel"&&e.sin_credencial.length?t`<div class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="note">
            <${K} tone="danger" dot>${e.sin_credencial.length} sin credencial<//>
            <p>Estos repositorios no se traen de GitLab hasta que una credencial los cubra: ${e.sin_credencial.map(No).join(", ")}.</p>
          </div>`:null}
    ${l?t`<${D} level=${3}>Reemplazar el token de ${l.alcance}<//>
            <${dg}
              key=${l.id}
              id=${`credencial-${l.id}`}
              initial=${{...Dt,alcance:l.alcance,usuario:l.usuario,nota:l.nota??"",vence_en:l.vence_en??""}}
              replacing=${!0}
              suggestions=${[]}
              busy=${o===l.id}
              submitLabel="Reemplazar"
              onSubmit=${async c=>{let d=await a(l,c);return d&&s(null),d}}
              onCancel=${()=>s(null)}
            />`:t`<${D} level=${3}>Cargar una credencial<//>
            <${dg}
              id="credencial-nueva"
              initial=${Dt}
              replacing=${!1}
              suggestions=${e.sugeridos}
              busy=${o==="nueva"}
              submitLabel="Cargar"
              onSubmit=${r}
            />`}
  </div>`}var Ca=e=>`${e.proyecto}/${e.repo}@${e.rama}`;function qx(e,o){if(e.en_curso?.fase==="construir")return qt(e.en_curso,o,e.ultima_construccion_ms);if(e.pedido)return`${e.pedido.modo==="actualizar"?"actualización pedida":"reconstrucción pedida"} por ${e.pedido.pedido_por} ${wo(e.pedido.pedido_en,o)}`;if(e.estado==="en_cola")return"espera un lugar para construcciones pesadas";if(e.estado==="fallido"&&e.ultimo_trabajo?.error)return e.ultimo_trabajo.error;if(!e.grafo)return"todavía sin grafo";if(!e.activo)return"fuera del plan del constructor"}function Hr({rows:e,now:o,showProject:r=!0,busyKey:a,onUpdate:n,onRebuild:i,onRemove:s,empty:l="Todavía no hay grafos de código."}){let p=[...r?[{key:"proyecto",label:"Proyecto",nowrap:!0,render:c=>c.proyecto}]:[],{key:"repositorio",label:"Repositorio",render:c=>t`<span class="block font-medium group-[&]/row-link:font-semibold group-[&]/row-link:text-tinta group-[:hover]/row-link:text-accion group-[:hover]/row-link:underline">${c.repo==="_contratos"?"Contratos entre repositorios":c.repo}</span>
          <span class="block text-nota text-tenue">${c.rama||"rama por omisión"}</span>`},{key:"commit",label:"Commit",nowrap:!0,render:c=>c.grafo?t`<code>${$e(c.grafo.commit)}</code>${c.grafo.fecha_commit?t`<span class="block text-nota text-tenue">${Ee(c.grafo.fecha_commit)}</span>`:null}`:"—"},{key:"enviado",label:"Enviado",nowrap:!0,render:c=>c.grafo?wo(c.grafo.enviado_en,o):"—"},{key:"nodos",label:"Nodos",nowrap:!0,render:c=>c.grafo?c.grafo.nodos.toLocaleString("es"):"—"},{key:"estado",label:"Estado",render:c=>{let{label:d,tone:u}=Bp(c.estado),g=qx(c,o);return t`<${K} tone=${u} dot>${d}<//>${g?t`<span class="block text-nota text-tenue">${g}</span>`:null}`}}];return(n||i||s)&&p.push({key:"acciones",label:"Acciones",nowrap:!0,render:c=>{let d=a===Ca(c),u=c.activo&&c.repo!=="_contratos",g=c.pedido!==void 0&&c.pedido.modo!=="actualizar";return t`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          ${n&&u?t`<${_} size="sm" variant="secondary" busy=${d} disabled=${!!c.pedido} onClick=${()=>n(c)}>Actualizar<//>`:null}
          ${i&&u?t`<${_} size="sm" variant="ghost" disabled=${d||g} onClick=${()=>i(c)}>Reconstruir de cero<//>`:null}
          ${s&&c.grafo?t`<${_} size="sm" variant="ghost" disabled=${d} onClick=${()=>s(c)}>Borrar<//>`:null}
        </div>`}}),t`<${le} caption="Grafos de código" columns=${p} rows=${e} rowKey=${Ca} empty=${l} />`}function ir(e,o,r){W(()=>{if(!e)return;let a=setInterval(()=>{document.visibilityState==="visible"&&o()},r);return()=>clearInterval(a)},[e,o,r])}var Dx={encender:e=>({title:"Constructor encendido",detail:`Corre como el proceso ${e.pid??"—"} y empieza su primer ciclo ahora; el servidor lo arranca solo cada vez que se levanta.`}),detener:()=>({title:"Constructor detenido",detail:"Los grafos dejan de renovarse hasta que lo encienda otra vez."}),reiniciar:e=>({title:"Constructor reiniciado",detail:`Corre otra vez, como el proceso ${e.pid??"—"}.`})};function pg(e){let[o,r]=b(void 0),[a,n]=b(!1),i=async p=>{r(p);try{let c=await q.post("/graphs/builder/process",{accion:p});c.estado==="fallo"?j({kind:"error",title:"El constructor no arrancó",detail:c.mensaje??""}):j({kind:"ok",...Dx[p](c)}),e()}catch(c){let{title:d,detail:u,requestId:g}=De(c);j({kind:"error",title:d,detail:u,reference:g})}finally{r(void 0),n(!1)}},s=p=>{p==="detener"?n(!0):i(p)},l=t`<${ue}
    id="detener-constructor"
    open=${a}
    title="¿Detener el constructor?"
    description="Corta lo que esté construyendo y los grafos dejan de renovarse desde GitLab hasta que lo encienda otra vez. Tampoco arranca al levantar el servidor."
    confirmLabel="Detener"
    tone="danger"
    busy=${o==="detener"}
    onConfirm=${()=>i("detener")}
    onCancel=${()=>n(!1)}
  />`;return{busy:o,act:s,dialog:l}}function ug(e){let[o,r]=b(void 0),[a,n]=b(null),i=async(d,u,g)=>{r(d);try{return await u(),j({kind:"ok",...g}),e(),!0}catch(f){let{title:m,detail:v,requestId:$}=De(f);return j({kind:"error",title:m,detail:v,reference:$}),!1}finally{r(void 0)}},s=d=>i("nueva",()=>q.post("/graphs/credentials",Yp(d)),{title:"Credencial cargada",detail:"El constructor la recibe ahora y la prueba con GitLab en su próximo minuto."}),l=(d,u)=>i(d.id,()=>q.put(`/graphs/credentials/${encodeURIComponent(d.id)}`,Xp(u)),{title:"Token reemplazado",detail:`${d.alcance}: el constructor usa el nuevo desde su próxima llamada a GitLab.`}),p=async()=>{if(!a)return;let d=a;await i(d.id,()=>q.del(`/graphs/credentials/${encodeURIComponent(d.id)}`),{title:"Credencial quitada",detail:`${d.alcance}: sus repositorios no se traen hasta que otra credencial los cubra.`})&&n(null)},c=t`<${ue}
    id="quitar-credencial"
    open=${a!==null}
    title="¿Quitar esta credencial?"
    description=${a?`Se borra la credencial de ${a.alcance}. ${a.repos.length} repositorio(s) dejan de traerse de GitLab hasta que otra los cubra. El token sigue vigente en GitLab: revóquelo ahí si ya no se usa.`:""}
    confirmLabel="Quitar"
    tone="danger"
    busy=${a!==null&&o===a.id}
    onConfirm=${p}
    onCancel=${()=>n(null)}
  />`;return{busy:o,add:s,replace:l,askRemove:n,dialog:c}}function xn(e){let[o,r]=b(void 0),[a,n]=b(null),[i,s]=b(!1),l=async(f,m,v)=>{r(f);try{await q.post("/graphs/rebuild",m),j({kind:"ok",...v}),e()}catch($){let{title:w,detail:h,requestId:k}=De($);j({kind:"error",title:w,detail:h,reference:k})}finally{r(void 0)}},p=f=>l(Ca(f),{project:f.proyecto,repositorio:f.repo,modo:"actualizar"},{title:"Actualización pedida",detail:`${f.repo}: el constructor pregunta a GitLab en su próximo minuto y construye solo si cambió.`}),c=f=>l(Ca(f),{project:f.proyecto,repositorio:f.repo,modo:"reconstruir"},{title:"Reconstrucción pedida",detail:`${f.repo} se construye de cero: el constructor lo toma en su próximo minuto.`}),d=f=>l(`proyecto:${f}`,{project:f,modo:"actualizar"},{title:"Actualización pedida",detail:`Todos los repositorios de ${f}: el constructor pregunta a GitLab en su próximo minuto.`}),u=async()=>{if(a){s(!0);try{let f=new URLSearchParams({project:a.proyecto,repositorio:a.repo,rama:a.rama});await q.del(`/graphs?${f}`),j({kind:"ok",title:"Grafo borrado",detail:`${a.repo} en ${a.rama}: el próximo envío del constructor lo trae de nuevo si sigue activo.`}),n(null),e()}catch(f){let{title:m,detail:v,requestId:$}=De(f);j({kind:"error",title:m,detail:v,reference:$})}finally{s(!1)}}},g=t`<${ue}
    id="borrar-grafo"
    open=${a!==null}
    title="¿Borrar este grafo?"
    description=${a?`Se borra el grafo de ${a.repo} en la rama ${a.rama} del proyecto ${a.proyecto}. Los agentes dejan de consultarlo hasta que el constructor envíe otro.`:""}
    confirmLabel="Borrar"
    tone="danger"
    busy=${i}
    onConfirm=${u}
    onCancel=${()=>n(null)}
  />`;return{busyKey:o,update:p,rebuild:c,updateProject:d,askRemove:n,dialog:g}}function mg({params:e={}}){let o=be(),r=se(o?.user.role??"","admin"),a=Ko(o?.user),{tabs:n,opening:i}=Vp(a,e.pestana),[s,l]=b(i),p=R("/graphs"),c=R("/graphs/builder"),d=R("/graphs/builder/process"),u=R(a?"/graphs/credentials":null),g=aa(()=>{p.reload(),c.reload(),d.reload(),u.reload()},[p.reload,c.reload,d.reload,u.reload]);ir(Ir(p.data,c.data)||Np(d.data),g,15e3);let f=xn(g),m=pg(g),v=ug(g),$=Se(async h=>{await q.put("/graphs/config/constructor",au(h)),j({kind:"ok",title:"Ajustes guardados",detail:"El constructor los toma en su próximo minuto."}),c.reload()}),w=Date.now();return t`<${J}
    help=${_e("/grafos")}
    title="Grafos de código"
    description="Los grafos que consultan los agentes por el MCP kb-grafos, y el constructor que los mantiene al día desde GitLab."
    actions=${t`<${_} variant="secondary" busy=${p.loading||c.loading} onClick=${g}>Actualizar<//>`}
  >
    <${io} id="grafos" label="Partes de los grafos" tabs=${n} current=${s} onChange=${l}>
    ${s==="grafos"?t`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="grafos-lista">
      <${D} level=${2} id="grafos-lista">Grafos<//>
      ${p.error?t`<${T} ...${p.error} onRetry=${p.reload} />`:null}
      ${p.data?t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
                Un grafo sin enviar en más de ${p.data.dias_aviso} días avisa: su constructor puede haberse detenido. Los repositorios activos sin grafo
                aparecen también.
              </p>
              <${Hr}
                rows=${p.data.grafos}
                now=${w}
                busyKey=${f.busyKey}
                onUpdate=${r?f.update:void 0}
                onRebuild=${r?f.rebuild:void 0}
                onRemove=${r?f.askRemove:void 0}
              />`:p.loading?t`<${U} label="Cargando los grafos" />`:null}
    </section>`:null}
    ${s==="constructor"?t`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="grafos-constructor">
      <${D} level=${2} id="grafos-constructor">Constructor<//>
      ${d.error?t`<${T} ...${d.error} onRetry=${d.reload} />`:null}
      ${d.data?t`<${ng}
              process=${d.data}
              now=${w}
              busy=${m.busy}
              onAction=${a?m.act:void 0}
            />`:d.loading?t`<${U} label="Cargando el proceso del constructor" />`:null}
      <${D} level=${3}>Su último informe<//>
      ${c.error?t`<${T} ...${c.error} onRetry=${c.reload} />`:null}
      ${c.data?t`<${lg} builder=${c.data} now=${w} />
              <${D} level=${3}>Últimos trabajos<//>
              <${tg} jobs=${c.data.trabajos} />`:c.loading?t`<${U} label="Cargando el estado del constructor" />`:null}
      ${a&&c.data?t`<${D} level=${3}>Cómo trabaja<//>
              <${sg}
                key=${JSON.stringify(c.data.constructor)}
                initial=${ou(c.data.constructor)}
                busy=${$.busy}
                error=${$.failure?.error??null}
                onSubmit=${$.submit}
              />`:null}
    </section>`:null}
    ${s==="impacto"?t`<${ag} project=${e.proyecto??""} node=${e.nodo??""} />`:null}
    ${a&&s==="credenciales"?t`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="grafos-credenciales">
            <${D} level=${2} id="grafos-credenciales">Credenciales de GitLab<//>
            ${u.error?t`<${T} ...${u.error} onRetry=${u.reload} />`:null}
            ${u.data?t`<${cg}
                    view=${u.data}
                    busy=${v.busy}
                    onAdd=${v.add}
                    onReplace=${v.replace}
                    onRemove=${v.askRemove}
                  />`:u.loading?t`<${U} label="Cargando las credenciales" />`:null}
          </section>`:null}
    <//>
    ${r?f.dialog:null}
    ${a?m.dialog:null}
    ${a?v.dialog:null}
  <//>`}function Gr({target:e,onDone:o,onCancel:r}){let a=R(e?`/queue/assignees?project=${encodeURIComponent(e.project)}&para=${e.kind}`:null),[n,i]=b(""),[s,l]=b(""),[p,c]=b(""),d=X(async()=>{if(e){if(!n){c("Elija a quién se lo asigna.");return}if(s.trim().length<5){c("Diga por qué, en al menos 5 caracteres.");return}await q.post("/queue/assign",{ids:e.ids,a:n,motivo:s.trim()}),j({kind:"ok",title:"Reasignado",detail:`${n} lo ve en «Mi día» y en sus avisos.`}),i(""),l(""),c(""),o()}}),u=[{value:"",label:a.loading?"Cargando…":"Elija a una persona"},...(a.data??[]).map(g=>({value:g.user,label:`${g.name} (${g.user})`}))];return t`<${ue}
    id="reasignar"
    open=${e!==null}
    title=${e?`Reasignar ${e.title}`:""}
    description="Elija a quién se lo asigna y por qué: el plazo sigue siendo el mismo."
    confirmLabel="Reasignar"
    busy=${d.busy}
    onConfirm=${()=>d.run()}
    onCancel=${r}
  >
    <${x} id="reasignar-a" label="A quién" error=${p&&!n?p:void 0}>
      <${z} id="reasignar-a" value=${n} onChange=${g=>{i(g),c("")}} options=${u} />
    <//>
    <${x} id="reasignar-motivo" label="Motivo" error=${p&&n?p:void 0}>
      <${ne} id="reasignar-motivo" value=${s} onInput=${g=>{l(g),c("")}} rows=${3} maxLength=${500} required />
    <//>
  <//>`}var fg="/health/repairs",Ix=/^[A-Z]{3}-[A-Za-z0-9][A-Za-z0-9._-]{1,86}$/,gg=20;function $g(e){return e.split(`
`).map(o=>o.trim()).filter(Boolean)}function wn(e){return Array.isArray(e)?e.map(String).join(`
`):e==null?"":String(e)}function Bx(e,o,r){if(e.kind==="enlace"){let i=(o.choice||o.text).trim();return Ix.test(i)?{method:"post",path:fg,body:{tipo:"enlace_roto",id:e.id,enlace:e.enlace,accion:"reemplazar",destino:i}}:{problem:"Elija una entrada sugerida, o escriba el ID de otra."}}if(e.kind==="campo"){let s=Array.isArray(r?.frontmatter[e.campo])?$g(o.text):o.text.trim()||null;return{method:"post",path:fg,body:{tipo:"campo_invalido",id:e.id,campo:e.campo,valor:s}}}if(!r)return{problem:"Espere a que cargue la entrada."};let a={expected_version:r.version};if(e.kind==="evidencia"){let i=$g(o.commits);return!o.repository.trim()||!o.branch.trim()||!i.length?{problem:"Indique el repositorio, la rama y al menos un commit."}:{method:"patch",path:`/entries/${e.id}`,body:{...a,operaciones:[{op:"set_field",campo:"repositorio",valor:o.repository.trim()},{op:"set_field",campo:"rama",valor:o.branch.trim()},{op:"set_field",campo:"commits",valor:i}],motivo:"Evidencia completada desde Salud"}}}let n=o.text.trim();return e.kind==="devolver"?n.length<gg?{problem:`Diga qué falta, en al menos ${gg} caracteres.`}:{method:"patch",path:`/entries/${e.id}`,body:{...a,operaciones:[{op:"set_verdict",veredicto:"devuelta",nota:n}]}}:n.length<5?{problem:"Diga por qué se descarta, en al menos 5 caracteres."}:{method:"patch",path:`/entries/${e.id}`,body:{...a,operaciones:[{op:"set_field",campo:"estado_cambio",valor:"descartado"}],motivo:n}}}function Ox(e){switch(e.kind){case"enlace":return{title:`El enlace [[${e.enlace}]] de ${e.id}`,description:"Elija a qué entrada lleva: la nota se corrige sin abrirla, en un commit a su nombre.",confirm:"Apuntar el enlace"};case"campo":return{title:`${e.campo} de ${e.id}`,description:"Corrija solo este campo: se guarda si la nota cumple entonces las reglas de cualquier escritura. Vacío, el campo se quita.",confirm:"Guardar el campo"};case"evidencia":return{title:`La evidencia de ${e.id}`,description:"El repositorio, la rama y los commits que contienen el cambio. Queda a su nombre en el historial.",confirm:"Guardar la evidencia"};case"devolver":return{title:`Devolver ${e.id} a su autor`,description:"Sale de la cola hasta que su autor la actualice; el motivo le llega en sus avisos.",confirm:"Devolver"};default:return{title:`Descartar ${e.id}`,description:"El cambio queda descartado con su motivo, que va al historial.",confirm:"Descartar"}}}function bg({fix:e,onDone:o,onCancel:r}){let a=e!==null&&e.kind!=="enlace",n=R(a&&e?`/entries/${e.id}`:null),i=R(e?.kind==="enlace"?`/health/links?${new URLSearchParams({id:e.id,enlace:e.enlace})}`:null),[s,l]=b({text:"",choice:"",repository:"",branch:"",commits:""}),[p,c]=b("");W(()=>{let m=n.data?.frontmatter??{};c(""),l({text:e?.kind==="devolver"?e.motivo:e?.kind==="campo"?wn(m[e.campo]):"",choice:"",repository:wn(m.repositorio),branch:wn(m.rama),commits:wn(m.commits)})},[e,n.data]);let d=m=>v=>{l({...s,[m]:v}),c("")},u=X(async()=>{if(!e)return;let m=Bx(e,s,n.data);if("problem"in m){c(m.problem);return}let v=m.method==="post"?await q.post(m.path,m.body):await q.patch(m.path,m.body);o(v?.detalle??`${e.id} actualizada`)});if(!e)return t`<${ue} id="salud-arreglo" open=${!1} title="" description="" confirmLabel="" onConfirm=${()=>{}} onCancel=${r} />`;let g=Ox(e),f=p||void 0;return t`<${ue}
    id="salud-arreglo"
    open=${!0}
    title=${g.title}
    description=${g.description}
    confirmLabel=${g.confirm}
    tone=${e.kind==="descartar"?"danger":"primary"}
    busy=${u.busy}
    onConfirm=${()=>u.run()}
    onCancel=${r}
  >
    ${e.kind==="enlace"?Nx(i,s,d,f):null}
    ${e.kind==="campo"?Mx(e,n.data,s,d,f):null}
    ${e.kind==="evidencia"?t`<${x} id="salud-repositorio" label="Repositorio" hint="Su dirección https, la de GitLab.">
              <${I} id="salud-repositorio" value=${s.repository} onInput=${d("repository")} maxLength=${300} autocomplete="off" />
            <//>
            <${x} id="salud-rama" label="Rama">
              <${I} id="salud-rama" value=${s.branch} onInput=${d("branch")} maxLength=${120} autocomplete="off" />
            <//>
            <${x} id="salud-commits" label="Commits" hint="Uno por línea, de 7 a 40 caracteres." error=${f}>
              <${ne} id="salud-commits" value=${s.commits} onInput=${d("commits")} rows=${3} maxLength=${2e3} invalid=${!!f} />
            <//>`:null}
    ${e.kind==="devolver"||e.kind==="descartar"?t`<${x} id="salud-motivo" label="Motivo" error=${f}>
            <${ne} id="salud-motivo" value=${s.text} onInput=${d("text")} rows=${3} maxLength=${2e3} invalid=${!!f} required />
          <//>`:null}
  <//>`}function Nx(e,o,r,a){let n=[{value:"",label:e.loading?"Buscando…":e.data?.sugerencias.length?"Elija una entrada":"El servidor no sugiere ninguna"},...(e.data?.sugerencias??[]).map(i=>({value:i.id,label:`${i.id} · ${i.titulo}`}))];return t`<${x} id="salud-destino" label="Entradas sugeridas">
      <${z} id="salud-destino" value=${o.choice} onChange=${r("choice")} options=${n} />
    <//>
    <${x} id="salud-otro-destino" label="U otra entrada, por su ID" error=${a}>
      <${I} id="salud-otro-destino" value=${o.text} onInput=${r("text")} maxLength=${90} autocomplete="off" invalid=${!!a} disabled=${!!o.choice} />
    <//>`}function Mx(e,o,r,a,n){let i="salud-campo";return e.opciones?.length?t`<${x} id=${i} label=${e.campo} error=${n}>
      <${z} id=${i} value=${r.text} onChange=${a("text")} options=${[{value:"",label:"Elija uno"},...e.opciones.map(s=>({value:s,label:s}))]} />
    <//>`:Array.isArray(o?.frontmatter[e.campo])?t`<${x} id=${i} label=${e.campo} hint="Uno por línea." error=${n}>
      <${ne} id=${i} value=${r.text} onInput=${a("text")} rows=${4} maxLength=${2e3} invalid=${!!n} />
    <//>`:t`<${x} id=${i} label=${e.campo} error=${n}>
    <${I} id=${i} value=${r.text} onInput=${a("text")} maxLength=${2e3} autocomplete="off" invalid=${!!n} />
  <//>`}var jx={problem:"danger",warning:"warn",pending:"warn"};function zx(e,o){return e.length?t`<span class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
    ${e.map(r=>r.kind==="abrir"?t`<${H} key=${r.label} to=${r.to} variant="secondary">${r.label}<//>`:o?t`<${_} key=${r.label} variant="secondary" size="sm" onClick=${()=>o(r)}>${r.label}<//>`:null)}
  </span>`:null}function vg(e,o,r){return t`<li key=${o} class="flex flex-wrap items-baseline gap-x-2 gap-y-1 px-3 py-2 rounded-lg bg-hundido [&_code]:px-1 [&_code]:[border-radius:0.25rem] [&_code]:bg-superficie">
    ${(e.refs??[]).map(a=>t`<${Ne} key=${a} id=${a} />`)}
    ${(e.paths??[]).map(a=>t`<code key=${a} class="wrap-anywhere">${a}</code>`)}
    ${e.detail?t`<span class="text-nota text-suave basis-full">${e.detail}</span>`:null}
    ${zx(e.actions??[],r)}
  </li>`}var Ra=50;function Fx({findings:e,onAction:o}){let[r,a]=b(0),n=e.length-r;return t`${e.slice(0,r).map((i,s)=>vg(i,Ra+s,o))}
    ${n>0?t`<li class="list-none"><${_} variant="ghost" size="sm" onClick=${()=>a(r+Ra)}>Ver más (${n})<//></li>`:null}`}function hg({check:e,onAction:o}){let r=`salud-${e.key}`;return t`<section class="group/health-check grid content-start gap-1 p-4 px-3.5 py-2.5 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 [&_p]:text-nota group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" data-limpio=${e.findings.length?void 0:""} aria-labelledby=${r}>
    <header class="flex items-center justify-between gap-3">
      <${D} level=${3} id=${r}>${e.label}<//>
      <${K} tone=${e.count?jx[e.kind]:"ok"}>${e.count}<//>
    </header>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.help}</p>
    ${e.findings.length?t`<ul class="grid gap-1.5 p-0 list-none">
            ${e.findings.slice(0,Ra).map((a,n)=>vg(a,n,o))}
            ${e.findings.length>Ra?t`<${Fx} findings=${e.findings.slice(Ra)} onAction=${o} />`:null}
          </ul>`:null}
  </section>`}var Ux=[{kind:"problem",title:"Problemas"},{kind:"warning",title:"Avisos"},{kind:"pending",title:"Trabajo pendiente"}];function _g({report:e,onAction:o}){let{found:r,clean:a}=Su(Xi(e)),n=Ut(e);return t`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <p class=${n?"px-3 py-2 rounded-lg bg-error-tenue font-medium text-error":"px-3 py-2 rounded-lg bg-ok-tenue font-medium text-ok"}>
      ${n?Y(n,"problema","problemas"):"Sin problemas"} en ${Y(e.entradas,"entrada revisada","entradas revisadas")}.
      ${e.calculado_en?` Revisado el ${ee(e.calculado_en)}.`:""}
    </p>
    ${Ux.map(i=>{let s=r.filter(l=>l.kind===i.kind);return s.length?t`<section key=${i.kind} class="group/stack grid gap-4 @min-[40rem]:grid-cols-2 @min-[40rem]:gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 @min-[40rem]:[&>:not([data-limpio])]:[grid-column:span_2_/_span_2]" aria-labelledby=${`salud-${i.kind}`}>
            <${D} level=${2} id=${`salud-${i.kind}`}>${i.title}<//>
            ${s.map(l=>t`<${hg} key=${l.key} check=${l} onAction=${o} />`)}
          </section>`:null})}
    <${Ct} id="salud-en-orden" lead="Estas comprobaciones no encontraron nada." checks=${a.map(i=>({key:i.key,text:i.label}))} />
  </div>`}var Ss="/health/repairs";function Vx(e){return`${Ss}/documents/${e}/archivo`}function Hx(e){return`/health/notes?${new URLSearchParams({ruta:e})}`}function yg(){let e=R("/health"),[o,r]=b(null),[a,n]=b(null),[i,s]=b(null),l=R("/health/evolucion?semanas=8"),[p,c]=b(null),[d,u]=b(null),[g,f]=b(null),m=X(async()=>{await q.post("/health/refresh",{},{timeoutMs:Rr}),e.reload()}),v=y=>{j({kind:"ok",title:"Reparado",detail:y.commit?`${y.detalle} (commit ${$e(y.commit)}).`:`${y.detalle}.`}),e.reload()},$=X(async y=>v(await q.post(Ss,y))),w=X(async y=>{await q.post(y.path,y.body,{timeoutMs:Rr}),j({kind:"ok",title:y.label,detail:y.done}),f(null),e.reload()}),h=X(async y=>{c(await q.get(Hx(y)))}),k=y=>{y.kind==="reparar"?y.confirm?r(y):$.run(y.body):y.kind==="subir"?n(y.id):y.kind==="editar"?h.run(y.ruta):y.kind==="asignar"?s({ids:[y.id],project:y.id.split("-")[1]??"",kind:y.para,title:y.id}):y.kind==="pedir"?y.confirm?f(y):w.run(y):y.kind!=="abrir"&&u(y)},C=async()=>{o&&(await $.run(o.body),r(null))};return t`<${J}
    help=${_e("/salud")}
    title="Salud del vault"
    actions=${t`<${_} variant="secondary" busy=${m.busy||e.loading} onClick=${m.run}>Revisar de nuevo<//>`}
  >
    ${e.error?t`<${T} ...${e.error} onRetry=${e.reload} />`:null}
    ${a?t`<${Qx} id=${a} onDone=${y=>{n(null),v(y)}} onCancel=${()=>n(null)} />`:null}
    ${p?t`<${Wx} note=${p} onDone=${y=>{c(null),v(y)}} onCancel=${()=>c(null)} />`:null}
    ${e.data?t`<${_g} report=${e.data} onAction=${k} />`:e.loading?t`<${U} label="Revisando el vault" />`:null}
    ${l.data?t`<${Kx} weeks=${l.data.semanas} />`:null}
    <${bg}
      fix=${d}
      onDone=${y=>{u(null),j({kind:"ok",title:"Resuelto",detail:y}),e.reload()}}
      onCancel=${()=>u(null)}
    />
    <${ue}
      id="salud-pedir"
      open=${g!==null}
      title=${g?`¿${g.label}?`:""}
      description=${g?.confirm??""}
      confirmLabel=${g?.label??"Confirmar"}
      busy=${w.busy}
      onConfirm=${()=>g&&w.run(g)}
      onCancel=${()=>f(null)}
    />
    <${Gr}
      target=${i}
      onDone=${()=>{s(null),e.reload()}}
      onCancel=${()=>s(null)}
    />
    <${ue}
      id="salud-reparar"
      open=${o!==null}
      title=${o?`¿${o.label}?`:""}
      description=${o?.confirm??""}
      confirmLabel=${o?.label??"Confirmar"}
      busy=${$.busy}
      onConfirm=${C}
      onCancel=${()=>r(null)}
    />
  <//>`}var Gx=[{key:"semana",label:"Semana del",nowrap:!0,render:e=>ce(e.desde)},{key:"estancados",label:"Estancados",numeric:!0,render:e=>(e.estancados??"—").toString()},{key:"sin_evidencia",label:"Sin evidencia",numeric:!0,render:e=>(e.sin_evidencia??"—").toString()},{key:"vencidos",label:"Vencidos",numeric:!0,render:e=>(e.vencidos??"—").toString()}];function Kx({weeks:e}){return t`<section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="salud-semanas">
    <${D} level=${2} id="salud-semanas">Cómo cerró cada semana<//>
    <${le} caption="Cómo cerró cada semana" columns=${Gx} rows=${[...e].reverse()} rowKey=${o=>o.semana} empty="Todavía no hay semanas." />
  </section>`}function Qx({id:e,onDone:o,onCancel:r}){let[a,n]=b(null),i=rr(),s=async()=>{if(!a)return;let l=await i.send(Vx(e),a);l&&o(l)};return t`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="salud-subir">
    <${D} level=${2} id="salud-subir">El archivo de ${e}<//>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Se acepta solo el archivo que registró la ficha: su huella SHA-256 tiene que ser la misma. Para otro, use «Nueva versión» en el documento.</p>
    <${Oo} id="salud-archivo" label="Archivo" file=${a} onChange=${n} disabled=${i.busy} />
    <${er} id="salud-progreso" progress=${i.progress} failure=${i.failure} />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} busy=${i.busy} disabled=${!a} onClick=${s}>Subir el archivo<//>
      <${_} variant="secondary" onClick=${r}>Cancelar<//>
    </div>
  </section>`}function Wx({note:e,onDone:o,onCancel:r}){let[a,n]=b(e.contenido),i=X(async()=>{o(await q.post(Ss,{tipo:"nota_que_no_carga",ruta:e.ruta,contenido:a}))});return t`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="salud-nota">
    <${D} level=${2} id="salud-nota">Corregir <code>${e.ruta}</code><//>
    <p class="group/banner-error px-3.5 py-2.5 rounded-lg bg-error-tenue" role="note">No carga: ${e.error}</p>
    <${x} id="salud-contenido" label="Texto de la nota" hint="Se guarda solo si carga y cumple las reglas del vault; pide confirmar la sesión con el código del segundo factor.">
      <${ne} id="salud-contenido" value=${a} onInput=${n} rows=${18} describedBy="salud-contenido-hint" />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} busy=${i.busy} onClick=${i.run}>Guardar<//>
      <${_} variant="secondary" onClick=${r}>Cancelar<//>
    </div>
  </section>`}var Cs="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none",As="mt-0 mb-1 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance]";function kn({missing:e}){let o=e.semanas.map(r=>`${r.semana}: ${r.cuantas}`).join(" · ");return t`<section class=${Cs} aria-labelledby="indicadores-falta">
    <h2 id="indicadores-falta" class=${As}>Lo que falta documentar</h2>
    <p class="text-nota text-suave">Búsquedas sin resultado por semana (sin guardar qué se buscó ni quién): ${o||"ninguna"}.</p>
    <${le}
      caption="Búsquedas sin resultado y solicitudes abiertas por proyecto"
      columns=${[{key:"proyecto",label:"Proyecto",render:r=>r.proyecto==="sin-proyecto"?"Sin proyecto":r.proyecto},{key:"cuantas",label:"Búsquedas sin resultado",sort:r=>r.cuantas,render:r=>String(r.cuantas)},{key:"solicitudes",label:"Solicitudes abiertas",render:r=>String(r.solicitudes_abiertas)}]}
      rows=${e.por_proyecto}
      rowKey=${r=>r.proyecto}
      empty="Ninguna búsqueda quedó sin resultado en estas semanas."
    />
  </section>`}function En({goals:e}){return t`<section class=${Cs} aria-labelledby="indicadores-metas">
    <h2 id="indicadores-metas" class=${As}>Metas</h2>
    <ul class="grid gap-1 p-0 list-none">
      ${e.map(o=>t`<li key=${o.clave} class="flex flex-wrap items-baseline gap-2">
          <${K} tone=${o.cumple?"ok":"warn"} dot=${!0}>${o.cumple?"Se cumple":"No se cumple"}<//>
          <span>${uu(o)}</span>
        </li>`)}
    </ul>
  </section>`}function xg({reports:e}){return t`<section class=${Cs} aria-labelledby="indicadores-informes">
    <h2 id="indicadores-informes" class=${As}>Informes guardados</h2>
    ${e.length?t`<ul class="flex flex-wrap gap-2 p-0 list-none">${e.map(o=>t`<li key=${o.mes}><${H} to=${mu(o.mes)} variant="secondary">${o.mes}<//></li>`)}</ul>`:t`<p class="text-nota text-suave">El servidor guarda el informe del mes anterior el día 1 de cada mes.</p>`}
  </section>`}function Sn({today:e}){let{adopcion:o,curacion:r,confianza:a,uso:n,cobertura:i}=e,s=(l,p,c)=>t`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby=${l}>
      <h2 id=${l} class="mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0">${p}</h2>
      <${ke} items=${c} figures />
    </section>`;return t`<div class="group/grid grid items-start gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(19rem,_100%),_1fr))]">
    ${s("hoy-adopcion","Adopción",[{label:`Con el kit al día (${o.kit})`,value:Fo(o.con_kit_al_dia,o.personas)}])}
    ${s("hoy-curacion","Curación",[{label:"Conocimiento por verificar",value:String(r.cola_conocimiento)},{label:"Catálogo por aceptar",value:String(r.cola_catalogo)},{label:"Espera (mediana)",value:gr(r.antiguedad_mediana_dias,"días")},{label:"La que más espera",value:gr(r.antiguedad_maxima_dias,"días")}])}
    ${s("hoy-confianza","Confianza",[{label:"Conocimiento verificado",value:Fo(a.verificadas,a.conocimiento)},{label:"Verificadas por su propio autor",value:String(a.verificadas_por_su_autor)},{label:"Resueltos con sus commits en la rama",value:$u(a.resueltos_con_evidencia_comprobada)}])}
    ${s("hoy-uso","Uso",[{label:"Conocimiento leído alguna vez",value:Fo(n.leidas_alguna_vez,n.leidas_alguna_vez+n.nunca_leidas)},{label:"Las más leídas",value:n.mas_leidas.length?t`<ol class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">${n.mas_leidas.map(l=>t`<li>${l.titulo} (${l.id}): ${l.lecturas}</li>`)}</ol>`:"Todavía nadie leyó por MCP o por el panel"}])}
    ${s("hoy-cobertura","Cobertura",[{label:"Módulos con conocimiento",value:Fo(i.modulos_con_conocimiento,i.modulos)},{label:"Tablas con descripción",value:Fo(i.tablas_con_descripcion.descritas,i.tablas_con_descripcion.tablas)}])}
  </div>`}function wg(){let e=be(),[o,r]=b(""),[a,n]=b(""),[i,s]=b(""),l=R(gu({desde:o,hasta:a,proyecto:i})),p=se(e?.user.role??"lector","admin"),c=R(p?"/indicators/reports":null),d=p?t`<${H} to=${`/indicadores/informe?mes=${Mt(new Date)}`} variant="secondary">Informe del mes<//>`:null;return t`<${J}
    help=${_e("/indicadores")} title="Indicadores" actions=${d}>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${x} id="indicadores-desde" label="Desde"><${I} id="indicadores-desde" type="date" value=${o} onInput=${r} /><//>
      <${x} id="indicadores-hasta" label="Hasta"><${I} id="indicadores-hasta" type="date" value=${a} onInput=${n} /><//>
      <${x} id="indicadores-proyecto" label="Proyecto" hint="Vacío: todos los que usted ve">
        <${I} id="indicadores-proyecto" value=${i} onInput=${s} describedBy="indicadores-proyecto-hint" />
      <//>
    </div>
    ${l.error?t`<${T} ...${l.error} onRetry=${l.reload} />`:null}
    ${l.data?t`<div class="group/grid grid items-start gap-2.5 [grid-template-columns:repeat(auto-fit,_minmax(min(12.5rem,_100%),_1fr))]">
              ${[["Conocimiento verificado",l.data.actual.confianza.verificadas,l.data.actual.confianza.conocimiento,"verificacion"],["Personas con el kit al día",l.data.actual.adopcion.con_kit_al_dia,l.data.actual.adopcion.personas,"usuarios"],["Módulos con conocimiento",l.data.actual.cobertura.modulos_con_conocimiento,l.data.actual.cobertura.modulos,"grafos"],["Tablas con descripción",l.data.actual.cobertura.tablas_con_descripcion.descritas,l.data.actual.cobertura.tablas_con_descripcion.tablas,"servidor"]].map(([u,g,f,m])=>t`<div key=${u} class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" data-seccion=${m}><${St} size=${78} part=${g} total=${f} label=${u} detail=${`${Number(g).toLocaleString("es-EC")} de ${Number(f).toLocaleString("es-EC")}`} /></div>`)}
            </div>
            <section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="indicadores-semanas"><h2 id="indicadores-semanas" class="mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0">Semana a semana</h2><${Et} label="Semana a semana" series=${jt} rows=${l.data.semanas.map(zt)} /></section>
            ${l.data.metas?.length?t`<${En} goals=${l.data.metas} />`:null}
            <${Sn} today=${l.data.actual} /><${Ft} weeks=${l.data.semanas} />
            ${l.data.sin_resultado?t`<${kn} missing=${l.data.sin_resultado} />`:null}
            ${c.data?t`<${xg} reports=${c.data.informes} />`:null}`:l.loading?t`<${U} label="Midiendo la base" />`:null}
  <//>`}function kg({params:e}){let o=/^\d{4}-\d{2}$/.test(e.mes??"")?String(e.mes):Mt(new Date),r=e.guardado==="1",a=R(fu(o,r)),n=t`<${_} variant="secondary" onClick=${()=>window.print()}>Imprimir o guardar en PDF<//>`;return t`<${J} title=${r?`Informe de ${o} (guardado)`:`Informe de ${o}`} actions=${n}>
    ${a.error?t`<${T} ...${a.error} onRetry=${a.reload} />`:null}
    ${a.data?t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Del ${a.data.desde} al ${a.data.hasta}; generado el ${ee(a.data.generado)}. Lo de «hoy» es el estado de la base al generarlo.</p>
            ${a.data.metas?.length?t`<${En} goals=${a.data.metas} />`:null}
            <${Sn} today=${a.data.actual} />
            <${Ft} weeks=${a.data.semanas} />
            ${a.data.sin_resultado?t`<${kn} missing=${a.data.sin_resultado} />`:null}`:a.loading?t`<${U} label="Armando el informe" />`:null}
  <//>`}var Yx=["codigo","titulo","descripcion","repositorio","rama_principal"],Xx={};function Eg({project:e,initial:o,draftKey:r,busy:a,error:n,fieldErrors:i=Xx,similar:s=[],maxBodyBytes:l,repositories:p=[],onSubmit:c,onCancel:d}){let[u,g]=Pe(r,o),[f,m]=b({}),v=Ce();W(()=>{Object.keys(i).length&&m(k=>({...k,...i}))},[i]);let $=(k,C)=>{g(y=>({...y,[k]:C})),m(y=>y[k]?{...y,[k]:void 0}:y)},w=k=>{if(k.preventDefault(),a)return;let C=Zu(u,l,p);m(C);let y=Yx.find(L=>C[L]);y?v(`modulo-${y}`):c(u)},h=(k,C=!1)=>[C?`modulo-${k}-hint`:"",f[k]?`modulo-${k}-error`:""].filter(Boolean).join(" ")||void 0;return t`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${w} noValidate>
    ${n?t`<${T} ...${n} />`:null}
    <${nn} label="Entradas parecidas" items=${s} />
    <${x}
      id="modulo-codigo"
      label="Código"
      hint=${`De 2 a 8 letras o números. El ID queda MOD-${e}-${u.codigo||"CODIGO"} y no cambia después.`}
      error=${f.codigo}
    >
      <${I}
        id="modulo-codigo"
        value=${u.codigo}
        onInput=${k=>$("codigo",k.trim().toUpperCase())}
        placeholder="CXC"
        maxLength=${8}
        autocomplete="off"
        invalid=${!!f.codigo}
        describedBy=${h("codigo",!0)}
        required
        autofocus
      />
    <//>
    <${x} id="modulo-titulo" label="Título" error=${f.titulo}>
      <${I}
        id="modulo-titulo"
        value=${u.titulo}
        onInput=${k=>$("titulo",k)}
        placeholder="Cuentas por cobrar"
        maxLength=${120}
        autocomplete="off"
        invalid=${!!f.titulo}
        describedBy=${h("titulo")}
        required
      />
    <//>
    <${x} id="modulo-descripcion" label="Descripción (opcional)" hint="Qué hace el módulo. En Markdown; se puede completar después." error=${f.descripcion}>
      <${ne}
        id="modulo-descripcion"
        value=${u.descripcion}
        onInput=${k=>$("descripcion",k)}
        rows=${5}
        invalid=${!!f.descripcion}
        describedBy=${h("descripcion",!0)}
      />
    <//>
    ${p.length>1?t`<${x}
            id="modulo-repositorio"
            label="Repositorio (opcional)"
            hint="El repositorio donde vive el código del módulo. Un agente que trabaja en él encuentra este módulo."
            error=${f.repositorio}
          >
            <${z}
              id="modulo-repositorio"
              value=${u.repositorio}
              onChange=${k=>$("repositorio",k)}
              options=${[{value:"",label:"Ninguno en particular"},...p.map(k=>({value:k,label:No(k)}))]}
              invalid=${!!f.repositorio}
              describedBy=${h("repositorio",!0)}
            />
          <//>`:null}
    <${x}
      id="modulo-rama_principal"
      label="Rama principal (opcional)"
      hint="Donde se integra el código del módulo, como master o development; sin espacios."
      error=${f.rama_principal}
    >
      <${I}
        id="modulo-rama_principal"
        value=${u.rama_principal}
        onInput=${k=>$("rama_principal",k)}
        maxLength=${120}
        autocomplete="off"
        invalid=${!!f.rama_principal}
        describedBy=${h("rama_principal",!0)}
      />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${a}>Crear módulo<//>
      <${_} variant="secondary" disabled=${a} onClick=${d}>Cancelar<//>
    </div>
  </form>`}function Jx(e){return(o,r)=>o instanceof fe&&o.code==="POSSIBLE_DUPLICATE"?o.message.includes(`MOD-${e}-`)?{...r,fields:{codigo:"Ya hay un módulo con ese código en el proyecto."}}:r.similar.length?{...r,fields:{titulo:"Hay módulos con un título muy parecido: revise la lista de arriba."}}:r:r}function Sg({params:e}){let o=e.codigo??"",r=Ye.test(o),a=R(r?"/config":null),i=R(r?`/projects/${o}`:null).data?.ficha.frontmatter.repositorios,s=Array.isArray(i)?i.map(String):[],l=Se(async p=>{let c=go(),d=await q.post(`/projects/${o}/modules`,em(p));j({kind:"ok",title:"Módulo creado",detail:`${d.id}, commit ${$e(d.commit)}`}),zo(c,`/entradas/${d.id}`)},Jx(o));return r?t`<${J} title=${`Nuevo módulo de ${o}`}>
    <${Eg}
      project=${o}
      initial=${Ju()}
      draftKey=${`modulo-nuevo:${o}`}
      busy=${l.busy}
      error=${l.failure?.error??null}
      fieldErrors=${l.failure?.fields}
      similar=${l.failure?.similar}
      maxBodyBytes=${a.data?.limites.maxBodyBytes}
      repositories=${s}
      onSubmit=${l.submit}
      onCancel=${()=>Oe(`/proyectos/${o}`)}
    />
  <//>`:t`<${J} title="Nuevo módulo">
      <${Ie} title="No existe ese proyecto."><${H} to="/proyectos">Volver a Proyectos<//><//>
    <//>`}var e0=["codigo","nombre","descripcion","familia","repositorios","tecnologias","rama_principal","slug"],o0={};function Rs(e,o,r){return t`<section class="group/form-parte grid gap-3.5 pt-4 border-t border-linea first-of-type:pt-0 first-of-type:border-0" aria-labelledby=${e}><${D} level=${2} id=${e}>${o}<//>${r}</section>`}function Cg({initial:e,users:o,areas:r,draftKey:a,busy:n,error:i,fieldErrors:s=o0,onSubmit:l,onCancel:p}){let[c,d]=Pe(a,e),[u,g]=b({}),f=Ce();W(()=>{Object.keys(s).length&&g(h=>({...h,...s}))},[s]);let m=(h,k)=>{d(C=>({...C,[h]:k})),g(C=>C[h]?{...C,[h]:void 0}:C)},v=h=>{if(h.preventDefault(),n)return;let k=Yu(c);g(k);let C=e0.find(y=>k[y]);C?f(`proyecto-${C}`):l(c)},$=(h,k=!1)=>[k?`proyecto-${h}-hint`:"",u[h]?`proyecto-${h}-error`:""].filter(Boolean).join(" ")||void 0,w=h=>k=>m(h,k);return t`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${v} noValidate>
    ${i?t`<${T} ...${i} />`:null}
    ${Rs("proyecto-parte-que","Qué es",t`<div class="grid gap-4 @min-[34rem]:grid-cols-2">
          <${x} id="proyecto-codigo" label="Código" hint="De 2 a 8 letras o números. Empieza cada ID del proyecto: no se puede cambiar después." error=${u.codigo}>
            <${I}
              id="proyecto-codigo"
              value=${c.codigo}
              onInput=${h=>m("codigo",h.trim().toUpperCase())}
              placeholder="ERP"
              maxLength=${8}
              autocomplete="off"
              invalid=${!!u.codigo}
              describedBy=${$("codigo",!0)}
              required
              autofocus
            />
          <//>
          <${x} id="proyecto-nombre" label="Nombre" error=${u.nombre}>
            <${I}
              id="proyecto-nombre"
              value=${c.nombre}
              onInput=${w("nombre")}
              maxLength=${113}
              autocomplete="off"
              invalid=${!!u.nombre}
              describedBy=${$("nombre")}
              required
            />
          <//>
        </div>
        <${x} id="proyecto-descripcion" label="Descripción" hint="Qué es y para qué sirve, en una o dos frases." error=${u.descripcion}>
          <${ne}
            id="proyecto-descripcion"
            value=${c.descripcion}
            onInput=${w("descripcion")}
            rows=${3}
            maxLength=${2e3}
            invalid=${!!u.descripcion}
            describedBy=${$("descripcion",!0)}
            required
          />
        <//>`)}
    ${Rs("proyecto-parte-quien","Quién responde",t`<div class="grid gap-4 @min-[34rem]:grid-cols-2">
        <${x} id="proyecto-responsable" label="Responsable">
          <${z} id="proyecto-responsable" value=${c.responsable} onChange=${w("responsable")} options=${$r(o,"Sin definir")} />
        <//>
        <${x} id="proyecto-area" label="Área que lo usa">
          <${z} id="proyecto-area" value=${c.area} onChange=${w("area")} options=${Zo(r,c.area)} />
        <//>
        <${x} id="proyecto-criticidad" label="Criticidad">
          <${z} id="proyecto-criticidad" value=${c.criticidad} onChange=${w("criticidad")} options=${Or} />
        <//>
        <${x} id="proyecto-etapa" label="Etapa">
          <${z} id="proyecto-etapa" value=${c.etapa} onChange=${w("etapa")} options=${Lu} />
        <//>
        <${x} id="proyecto-en_uso_desde" label="En uso desde (opcional)">
          <${I} id="proyecto-en_uso_desde" type="date" value=${c.en_uso_desde} onInput=${w("en_uso_desde")} />
        <//>
        <${x} id="proyecto-familia" label="Familia (opcional)" hint="Agrupa proyectos emparentados, como murano." error=${u.familia}>
          <${I}
            id="proyecto-familia"
            value=${c.familia}
            onInput=${w("familia")}
            maxLength=${60}
            autocomplete="off"
            invalid=${!!u.familia}
            describedBy=${$("familia",!0)}
          />
        <//>
      </div>`)}
    ${Rs("proyecto-parte-codigo","Dónde vive su código",t`<${x}
          id="proyecto-repositorios"
          label="Repositorios (opcional)"
          hint="Una dirección por línea. Un agente encuentra el proyecto por la URL de su repositorio."
          error=${u.repositorios}
        >
          <${ne}
            id="proyecto-repositorios"
            value=${c.repositorios}
            onInput=${w("repositorios")}
            rows=${2}
            code
            invalid=${!!u.repositorios}
            describedBy=${$("repositorios",!0)}
          />
        <//>
        <div class="grid gap-4 @min-[34rem]:grid-cols-2">
          <${x} id="proyecto-tecnologias" label="Tecnologías (opcional)" hint="Una por línea, como PHP 5.5." error=${u.tecnologias}>
            <${ne}
              id="proyecto-tecnologias"
              value=${c.tecnologias}
              onInput=${w("tecnologias")}
              rows=${3}
              invalid=${!!u.tecnologias}
              describedBy=${$("tecnologias",!0)}
            />
          <//>
          <div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            <${x}
              id="proyecto-rama_principal"
              label="Rama principal (opcional)"
              hint="Donde se integra el código, como master o development; sin espacios. Un módulo puede tener la suya."
              error=${u.rama_principal}
            >
              <${I}
                id="proyecto-rama_principal"
                value=${c.rama_principal}
                onInput=${w("rama_principal")}
                maxLength=${120}
                autocomplete="off"
                invalid=${!!u.rama_principal}
                describedBy=${$("rama_principal",!0)}
              />
            <//>
            <${x}
              id="proyecto-slug"
              label="Carpeta en el vault (opcional)"
              hint=${`Bajo Proyectos/. Vacía, se usa «${Qu(c.nombre||"nombre del proyecto")}».`}
              error=${u.slug}
            >
              <${I}
                id="proyecto-slug"
                value=${c.slug}
                onInput=${w("slug")}
                maxLength=${60}
                autocomplete="off"
                invalid=${!!u.slug}
                describedBy=${$("slug",!0)}
              />
            <//>
          </div>
        </div>`)}
    <div class="group/actions sticky bottom-0 flex flex-wrap items-center gap-2 -mx-4 -mb-4 px-4 py-3 border-t [border-bottom-right-radius:var(--radius-xl)] [border-bottom-left-radius:var(--radius-xl)] border-linea bg-superficie group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${n}>Crear proyecto<//>
      <${_} variant="secondary" disabled=${n} onClick=${p}>Cancelar<//>
    </div>
  </form>`}function r0(e,o){return e instanceof fe&&e.code==="POSSIBLE_DUPLICATE"?{...o,error:{...o.error,title:o.fields.slug?"La carpeta ya es de otro proyecto":"El proyecto ya existe"}}:o}function Ag(){let e=R("/users"),o=R("/config"),r=Se(async a=>{let n=Xu(a),i=go(),s=await q.post("/projects",n);j({kind:"ok",title:"Proyecto creado",detail:`${s.id}, commit ${$e(s.commit)}`}),zo(i,`/proyectos/${n.codigo}`)},r0);return t`<${J} title="Nuevo proyecto">
    <${Cg}
      initial=${Wu()}
      users=${e.data}
      areas=${o.data?.areas}
      draftKey="proyecto-nuevo"
      busy=${r.busy}
      error=${r.failure?.error??null}
      fieldErrors=${r.failure?.fields}
      onSubmit=${r.submit}
      onCancel=${()=>Oe("/proyectos")}
    />
  <//>`}var Tg={modulos_con_verificada:"Módulos con al menos una entrada verificada",decisiones_vigentes:"Decisiones vigentes",documentos:"Documentos",grafo:"Grafo de código construido",mapa_bd:"Mapa de la base de datos importado",sin_pendientes:"Nada pendiente de verificar"};function Lg(e){return e.total!==void 0?`${e.valor} de ${e.total}`:e.clave==="sin_pendientes"?e.valor?`${e.valor} pendiente(s)`:"ninguna":String(e.valor)}var Rg=20;function Pg(e,o){if(!e)return"Cargando los pasos del cierre.";if(e.retirado)return"El proyecto ya está retirado.";if(e.bloqueos.length)return"Resuelva o archive lo pendiente antes de cerrarlo.";if(o.trim().length<Rg)return`La nota de cierre dice el motivo y quién lo reemplaza: ${Rg} caracteres o más.`}function qg({code:e}){let o=R(`/projects/${e}/madurez`);return o.data?t`<section class="group/stack grid gap-2 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave" aria-labelledby="proyecto-madurez">
    <h2 id="proyecto-madurez" class="m-0 leading-6 font-titulo text-[1.0625rem]">Madurez: ${o.data.nivel} de 6</h2>
    <ul class="grid gap-1 p-0 m-0 list-none">
      ${o.data.puntos.map(r=>t`<li key=${r.clave} class="flex flex-wrap items-baseline gap-2">
          <${K} tone=${r.cumple?"ok":"warn"} dot=${!0}>${r.cumple?"Se cumple":"Falta"}<//>
          <${H} to=${r.enlace}>${Tg[r.clave]??r.clave}<//>
          <span class="text-nota text-suave">${Lg(r)}</span>
        </li>`)}
    </ul>
  </section>`:null}function Dg({code:e,open:o,onDone:r,onCancel:a}){let n=R(o?`/projects/${e}/cierre`:null),[i,s]=b(""),l=Pg(n.data,i),p=X(async()=>{l||(await q.post(`/projects/${e}/cierre`,{nota:i.trim()}),j({kind:"ok",title:"Proyecto cerrado",detail:`${e} quedó retirado.`}),s(""),r())});return t`<${ue}
    id="proyecto-cerrar"
    open=${o}
    title=${`¿Cerrar el proyecto ${e}?`}
    description="Revise lo que impide cerrarlo y los pasos del cierre antes de confirmar."
    confirmLabel="Cerrar el proyecto"
    tone="danger"
    busy=${p.busy}
    onConfirm=${()=>p.run()}
    onCancel=${a}
  >
    ${n.data?.bloqueos.length?t`<div class="grid gap-1" role="alert">
            <p class="m-0 font-medium text-error">Lo que impide cerrarlo:</p>
            <ul class="grid gap-0.5 pl-5 m-0">${n.data.bloqueos.map(c=>t`<li key=${c.id}><${H} to=${c.enlace}>${c.titulo}<//> <span class="text-nota text-suave">(${c.motivo})</span></li>`)}</ul>
          </div>`:null}
    ${n.data?t`<ol class="grid gap-0.5 pl-5 m-0 text-nota">${n.data.pasos.map((c,d)=>t`<li key=${d}>${c}</li>`)}</ol>`:null}
    <${x} id="proyecto-cierre-nota" label="Nota de cierre" hint="El motivo y quién lo reemplaza, si algo lo reemplaza: queda en la ficha y en su historial." error=${i&&l?l:void 0}>
      <${ne} id="proyecto-cierre-nota" value=${i} onInput=${s} rows=${3} maxLength=${1e3} />
    <//>
  <//>`}var Ig=[{key:"modulo",label:"Módulo",render:e=>t`<${We} to=${`/entradas/${e.id}`} title=${e.titulo} id=${e.id} />`},{key:"repositorio",label:"Repositorio",render:e=>e.repositorio||e.rama_principal?t`${e.repositorio?t`<code class="wrap-anywhere">${No(e.repositorio)}</code>`:"—"}${e.rama_principal?t` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.rama_principal}</span>`:null}`:"—"},{key:"opciones",label:"Opciones",nowrap:!0,render:e=>e.opciones},{key:"verificacion",label:"Verificación",nowrap:!0,render:e=>t`<${_o} value=${e.verificacion} />`},{key:"actualizado",label:"Actualizado",nowrap:!0,render:e=>ce(e.actualizado)}];function Bg({modules:e}){let o=e.some(r=>r.repositorio||r.rama_principal);return t`<${le}
    caption="Módulos"
    columns=${o?Ig:Ig.filter(r=>r.key!=="repositorio")}
    rows=${e}
    rowKey=${r=>r.id}
    empty="El proyecto todavía no tiene módulos."
  />`}function a0(e){return Array.isArray(e)&&e.length?t`<ul class="grid gap-1 p-0 list-none">${e.map(o=>t`<li key=${String(o)}><code class="wrap-anywhere">${String(o)}</code></li>`)}</ul>`:"—"}function Og({overview:e}){let{frontmatter:o}=e.ficha;return t`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${ke}
        items=${[{label:"Ficha",value:t`<${Ne} id=${e.ficha.id} />`},{label:"Descripción",value:ve("descripcion",o.descripcion)},{label:"Estado",value:ve("estado_proyecto",o.estado_proyecto)},{label:"Familia",value:ve("familia",o.familia)},{label:"Tecnologías",value:ve("tecnologias",o.tecnologias)},{label:"Repositorios",value:a0(o.repositorios)},{label:"Rama principal",value:ve("rama_principal",o.rama_principal)},{label:"Responsables",value:ve("responsables",o.responsables)},{label:"Revisor titular",value:ve("revisor_titular",o.revisor_titular)},{label:"Revisor suplente",value:ve("revisor_suplente",o.revisor_suplente)},{label:"Área que lo usa",value:ve("area",o.area)},{label:"Criticidad",value:br(Or,typeof o.criticidad=="string"?o.criticidad:void 0)},{label:"En uso desde",value:ve("en_uso_desde",o.en_uso_desde)},{label:"Por verificar",value:String(e.pendientes_de_verificacion)}]}
      />
    </div>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="proyecto-cambios">
      <${D} level=${2} id="proyecto-cambios">Cambios recientes<//>
      <${va} entries=${e.cambios_recientes} caption="Cambios recientes" empty="Todavía no hay fixes ni funcionalidades." />
    </section>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="proyecto-decisiones">
      <${D} level=${2} id="proyecto-decisiones">Decisiones vigentes<//>
      <${va} entries=${e.decisiones_vigentes} caption="Decisiones vigentes" empty="Todavía no hay decisiones aceptadas." />
    </section>`}var t0={origen:"de origen",destino:"de destino",proxy:"del proxy"};function Cn({preview:e,loading:o,now:r}){if(!e)return o?t`<${U} label="Calculando la vista previa" />`:null;let{vista:a,ultimo:n}=e;if(!a)return t`<${Ie} title="El constructor todavía no leyó las fuentes de este proyecto.">
      La vista previa aparece después de su primer ciclo con dos o más repositorios activos.
    <//>`;let i=du(e.fuentes_cambian),s=l=>n&&l!==void 0?`el constructor subió ${l}`:void 0;return t`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="contratos-vista" aria-busy=${o?"true":void 0}>
    <${D} level=${2} id="contratos-vista">Vista previa<//>
    <p>
      ${e.borrador?t`<${K} tone="warn" dot>Sin guardar<//>`:t`<${K} tone="ok" dot>Reglas guardadas<//>`}
      <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota"> Fuentes leídas por el constructor ${wo(e.fuentes_en,r)}; grafos de ${a.repos.join(", ")||"ningún repositorio"}.</span>
    </p>
    ${i?t`<p class="text-nota">${i}</p>`:null}
    <div class="grid overflow-hidden border rounded-lg border-linea bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(max(10rem,_25%),_1fr))] [&:has(>_:only-child)]:w-fit [&:has(>_:only-child)]:[grid-template-columns:minmax(12rem,_max-content)]">
      <${Be} label="Llamadas entre servicios" value=${a.aristas_por_tipo.HTTP_CALL} hint=${s(n?.aristas_por_tipo.HTTP_CALL)} />
      <${Be} label="Rutas del gateway" value=${a.aristas_por_tipo.GATEWAY_ROUTE} hint=${s(n?.aristas_por_tipo.GATEWAY_ROUTE)} />
      <${Be} label="Proxy del front" value=${a.aristas_por_tipo.DEV_PROXY} hint=${s(n?.aristas_por_tipo.DEV_PROXY)} />
      <${Be} label="Variables sin declarar" value=${a.env_gap} tone=${a.env_gap?"warn":"ok"} />
      <${Be} label="Anclas que faltan" value=${a.anclas_faltantes.length} tone=${a.anclas_faltantes.length?"warn":"ok"} />
    </div>
    <${D} level=${3}>Servicios sin repositorio<//>
    ${a.ausentes.length?t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Nombrados por las variables o el gateway, sin grafo en el proyecto: quedan como nodos de reemplazo.</p>
            <ul>${a.ausentes.map(l=>t`<li key=${l}><code>${l}</code></li>`)}</ul>`:t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Ninguno.</p>`}
    <${D} level=${3}>Variables usadas sin declarar<//>
    ${a.sin_declarar.length?t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">El código las usa y el archivo de variables de su repositorio no las declara: la llamada falla en ejecución.</p>
            <ul>
              ${a.sin_declarar.map(l=>t`<li key=${`${l.repo}:${l.variable}`}><code>${l.variable}</code> en ${l.repo}, <code>${l.archivo}</code> línea ${l.linea}</li>`)}
            </ul>`:t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Ninguna.</p>`}
    <${D} level=${3}>Anclas que faltan<//>
    ${a.anclas_faltantes.length?t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Archivos que el grafo de su repositorio no tiene: las aristas que los necesitan quedan fuera.</p>
            <ul>
              ${a.anclas_faltantes.map(l=>t`<li key=${`${l.repo}:${l.archivo}:${l.para}`}>
                    ${l.repo}: ${l.archivo?t`<code>${l.archivo}</code>`:"ningún archivo de rutas conocido"} (ancla ${t0[l.para]})
                  </li>`)}
            </ul>`:t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Ninguna.</p>`}
  </section>`}var Ts=e=>Object.entries(e).map(([o,r])=>`${o} = ${r}`).join(`
`);function n0(e){let o="Cambiar esto cambia lo que lee el constructor: el resultado llega con su próximo ciclo después de guardar.";return[{key:"servicios",title:"Servicios y anclas",fields:[{field:"servicios",label:"Servicio y su repositorio",detected:Ts(e.servicios)||"cada servicio en el repositorio de su mismo nombre",hint:"Una por línea, servicio = repositorio, cuando el repositorio de un servicio no se llama como él.",lines:!0},{field:"anclas",label:"Archivo que recibe las llamadas",detected:Ts(e.anclas)||"el primero de src/modules/routes.ts o src/routes/index.ts que tenga su grafo",hint:"Una por línea, repositorio = ruta/del/archivo.ts.",lines:!0}]},{key:"variables",title:"Variables de las direcciones",note:o,fields:[{field:"variables_repo",label:"Repositorio de las variables",detected:e.variables.repo},{field:"variables_archivo",label:"Archivo de cada repositorio",detected:e.variables.archivo,hint:"<repo> es el repositorio que lo lee."},{field:"variables_patron",label:"Patrón de las variables",detected:e.variables.patron,hint:"Una expresión regular con el grupo (?<servicio>…)."}]},{key:"consumidores",title:"Código que usa las variables",note:o,fields:[{field:"consumidores_carpeta",label:"Carpeta",detected:e.consumidores.carpeta},{field:"consumidores_extensiones",label:"Extensiones",detected:e.consumidores.extensiones.join(", "),hint:"Separadas por comas."},{field:"consumidores_excluir",label:"Archivos que no cuentan",detected:e.consumidores.excluir.join(", "),hint:"Patrones separados por comas."}]},{key:"gateway",title:"Gateway",note:o,fields:[{field:"gateway_repo",label:"Repositorio",detected:e.gateway.repo},{field:"gateway_archivo",label:"Archivo de rutas",detected:e.gateway.archivo},{field:"gateway_ruta",label:"Ruta de un servicio",detected:e.gateway.ruta,hint:"<servicio> va donde está su nombre."},{field:"gateway_entrada",label:"Archivo de entrada",detected:e.gateway.entrada,hint:"Este se recalcula al momento: es el nodo del que salen las rutas."}]},{key:"proxy",title:"Proxy de desarrollo del front",note:o,fields:[{field:"proxy_repo",label:"Repositorio",detected:e.proxy.repo},{field:"proxy_archivo",label:"Archivo",detected:e.proxy.archivo},{field:"proxy_claves",label:"Claves y su repositorio",detected:Ts(e.proxy.claves),hint:"Una por línea, /ruta = repositorio. Agregar o quitar una clave lo lee el constructor; cambiar adónde va, no.",lines:!0}]}]}function Ng({values:e,detected:o,errors:r,busy:a,error:n,onChange:i,onSubmit:s}){let l=c=>{c.preventDefault(),a||s()},p=c=>{let d=`contratos-${c.field}`,u=r[c.field],g=`${d}-hint${u?` ${d}-error`:""}`,f=`${c.hint?`${c.hint} `:""}Vacío: ${c.detected} (detectado).`;return t`<${x} key=${c.field} id=${d} label=${c.label} hint=${f} error=${u}>
      ${c.lines?t`<${ne}
              id=${d}
              value=${e[c.field]}
              rows=${3}
              code
              onInput=${m=>i(c.field,m)}
              invalid=${!!u}
              describedBy=${g}
            />`:t`<${I}
              id=${d}
              value=${e[c.field]}
              placeholder=${c.detected}
              onInput=${m=>i(c.field,m)}
              invalid=${!!u}
              describedBy=${g}
            />`}
    <//>`};return t`<form class="grid gap-4 max-w-none p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${l} noValidate>
    ${n?t`<${T} ...${n} />`:null}
    ${n0(o).map(c=>t`<fieldset key=${c.key} class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo>
        <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">${c.title}</legend>
        ${c.note?t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${c.note}</p>`:null}
        ${c.fields.map(p)}
      </fieldset>`)}
    <div class="group/actions flex flex-wrap items-center gap-2 justify-end group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${a}>Guardar las reglas<//>
    </div>
  </form>`}var i0=600;function Mg({code:e}){let o=R("/graphs/config"),r=o.data?.proyectos[e]?.contratos??{},a=JSON.stringify(r),[n,i]=b(null),[s,l]=b({preview:void 0,failure:null,asking:!1}),[p]=b(()=>lu(q.post,l)),{preview:c,asking:d}=s,u=s.failure===null?null:De(s.failure);W(()=>{o.data&&i(nu(JSON.parse(a)))},[o.data,a]);let g=n?iu(n):{},f=Object.keys(g).length===0,m=n&&f?su(n):void 0,v=m&&JSON.stringify(m)!==a?JSON.stringify(m):void 0;W(()=>{if(!(!n||!f))return p.ask({project:e,...v?{reglas:JSON.parse(v)}:{}},c?i0:0),p.stop},[e,v,f,n===null]);let $=Se(async()=>{!o.data||!m||(await q.put(`/graphs/config/proyectos/${e}`,tu(o.data.proyectos[e]?.repos??[],m)),j({kind:"ok",title:"Reglas guardadas",detail:"El constructor arma la capa con ellas en su próximo ciclo."}),o.reload())});return o.error?t`<${T} ...${o.error} onRetry=${o.reload} />`:!c&&u&&!d?t`<${T} ...${u} onRetry=${p.retry} />`:!n||!c?t`<${U} label="Cargando las reglas" />`:t`${u?t`<${T} ...${u} onRetry=${p.retry} />`:null}
    <${Cn} preview=${c} loading=${d} now=${Date.now()} />
    <${Ng}
      values=${n}
      detected=${c.predeterminadas}
      errors=${g}
      busy=${$.busy}
      error=${$.failure?.error??null}
      onChange=${(w,h)=>i(k=>k&&{...k,[w]:h})}
      onSubmit=${()=>f?$.submit():void 0}
    />`}var s0=[{key:"tabla",label:"Tabla",render:e=>t`<${We} to=${`/entradas/${e.id}`} title=${e.nombre} id=${e.id} />`},{key:"clase",label:"Clase",nowrap:!0,render:e=>e.clase},{key:"prefijo",label:"Prefijo",nowrap:!0,render:e=>e.prefijo?t`<code>${e.prefijo}</code>`:"—"},{key:"columnas",label:"Columnas",nowrap:!0,render:e=>String(e.columnas)},{key:"descripcion",label:"Descripción",nowrap:!0,render:e=>e.descripcion?"Escrita":"Pendiente"},{key:"nombrada",label:"La nombran",nowrap:!0,render:e=>e.nombrada_por?Y(e.nombrada_por,"entrada","entradas"):"—"}];function jg({tables:e,empty:o="Ninguna tabla con esos filtros."}){return t`<${le} caption="Tablas del mapa" columns=${s0} rows=${e} rowKey=${r=>r.id} empty=${o} />`}var zg={q:"",prefijo:"",sinDescripcion:!1};function Fg(e,o,r){let a=new URLSearchParams({limit:String(50)});return r&&a.set("cursor",String(r)),o.q.trim()&&a.set("q",o.q.trim()),o.prefijo&&a.set("prefijo",o.prefijo),o.sinDescripcion&&a.set("sin_descripcion","true"),`/projects/${e}/database/tables?${a}`}function Ls(e,{simular:o,reemplaza:r=""}){let a=new URLSearchParams;o&&a.set("simular","true"),r.trim()&&a.set("reemplazar_esquema",r.trim());let n=a.toString();return n?`/projects/${e}/database/import?${n}`:`/projects/${e}/database/import`}function Ug(e){let o=e.columnas?[e.columnas.agregadas.length?`agrega ${e.columnas.agregadas.join(", ")}`:"",e.columnas.cambiadas.length?`cambia ${e.columnas.cambiadas.join(", ")}`:"",e.columnas.quitadas.length?`quita ${e.columnas.quitadas.join(", ")}`:""].filter(Boolean):[];return`${e.tabla} (${e.cambio==="obsoleta"?"queda obsoleta":e.cambio}${o.length?`: ${o.join("; ")}`:""})`}function Vg(e){return[{label:"Esquema",value:e.reemplaza?`${e.esquema} (reemplaza a ${e.reemplaza})`:e.esquema},{label:"Tablas y vistas del archivo",value:String(e.tablas)},{label:"Nuevas",value:String(e.nuevas.length)},{label:"Cambiadas",value:String(e.cambiadas.length)},{label:"Quedan obsoletas",value:String(e.obsoletas.length)},{label:"Sin cambios",value:String(e.sin_cambios)},{label:"Descripciones escritas a mano que se conservan",value:String(e.descripciones_conservadas)},{label:"Comentarios omitidos por parecer un secreto",value:String(e.comentarios_omitidos.length)}]}function Hg({code:e,admin:o}){let r=R(`/projects/${e}/database`),[a,n]=b(zg),[i,s]=b(""),[l,p]=b(0),c=!!r.data?.tablas,d=R(c?Fg(e,a,l):null);Io(d.data?.total,l,50,p);let u=$=>{n($),p(0)},g=$=>{$.preventDefault(),u({...a,q:i.trim()})},f=()=>{r.reload(),d.reload()},m=r.data,v=[{value:"",label:"Todos"},...(d.data?.prefijos??[]).map($=>({value:$.prefijo,label:`${$.prefijo} (${$.tablas})`}))];return t`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    ${r.error?t`<${T} ...${r.error} onRetry=${r.reload} />`:null}
    ${m?t`<${l0} summary=${m} />`:r.loading?t`<${U} label="Cargando el mapa de la base de datos" />`:null}
    ${c?t`<form class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="search" aria-label="Buscar tablas" onSubmit=${g}>
              <${x} id="bd-q" label="Nombre">
                <${I} id="bd-q" type="search" value=${i} onInput=${s} placeholder="vts_turno" maxLength=${100} autocomplete="off" />
              <//>
              <${x} id="bd-prefijo" label="Prefijo">
                <${z} id="bd-prefijo" value=${a.prefijo} onChange=${$=>u({...a,prefijo:$})} options=${v} />
              <//>
              <${we}
                id="bd-sin-descripcion"
                checked=${a.sinDescripcion}
                onChange=${$=>u({...a,sinDescripcion:$})}
                label="Solo las que no tienen descripción"
              />
              <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} type="submit">Buscar<//></div>
            </form>
            <p class="text-suave text-nota group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
              Primero van las tablas que alguna entrada nombra, porque describirlas ayuda a las búsquedas. La descripción y las notas se
              escriben en la página de cada tabla; sus columnas, claves y relaciones vienen de la base y se actualizan al importar.
            </p>
            ${d.error?t`<${T} ...${d.error} onRetry=${d.reload} />`:null}
            ${d.data?t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${Y(d.data.total,"tabla","tablas")}</p>
                    <${jg} tables=${d.data.tablas} />
                    ${d.data.total>50?t`<${uo} offset=${l} limit=${50} total=${d.data.total} busy=${d.loading} onChange=${p} />`:null}`:d.loading?t`<${U} label="Cargando las tablas" />`:null}`:null}
    ${o?t`<${d0} code=${e} current=${m?.esquema??null} onImported=${f} />`:null}
  </div>`}function l0({summary:e}){return e.tablas?t`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="bd-resumen">
    <${D} level=${2} id="bd-resumen">Mapa de la base de datos<//>
    <${ke}
      items=${[{label:"Esquema de referencia",value:t`<code>${e.esquema}</code>`},{label:"Última importación",value:ce(e.importado_en??e.generado_en??void 0)},{label:"Última importación con cambios",value:ce(e.generado_en??void 0)},{label:"Tablas y vistas en uso",value:String(e.tablas)},{label:"Con descripción",value:Fo(e.con_descripcion,e.tablas)},{label:"Nombradas por alguna entrada",value:String(e.nombradas)}]}
    />
  </section>`:t`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="bd-sin-mapa">
      <${D} level=${2} id="bd-sin-mapa">Este proyecto todavía no tiene el mapa de su base de datos<//>
      <p>
        Quien tenga acceso de solo lectura a la base de desarrollo lo extrae en su máquina con <code>kb bd extraer</code> (la contraseña va
        en la variable <code>KB_BD_PASSWORD</code>), y el administrador sube aquí el archivo que escribe. El usuario de solo lectura lo
        entrega el administrador de la base de datos.
      </p>
    </section>`}function d0({code:e,current:o,onImported:r}){let[a,n]=b(null),[i,s]=b(""),[l,p]=b(null),c=rr(),d=so(c.busy,c.delivered?ba:$a),u=()=>{p(null),c.clear()},g=async()=>{if(!a)return;let m=await c.send(Ls(e,{simular:!0,reemplaza:i}),a);m&&p(m)},f=async()=>{if(!a||!l)return;let m=await c.send(Ls(e,{simular:!1,reemplaza:i}),a);m&&(d(),j({kind:"ok",title:"Mapa importado",detail:m.commit?`Commit ${$e(m.commit)}.`:"No había cambios: no se hizo ningún commit."}),n(null),s(""),p(null),r())};return t`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="bd-importar">
    <${D} level=${2} id="bd-importar">Importar una extracción<//>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Suba el archivo JSON que escribe <code>kb bd extraer</code>. Primero se ve qué cambiaría; al importar, todo va en un solo commit, y
      la descripción y las notas que escribieron las personas se conservan.
    </p>
    <${Oo}
      id="bd-archivo"
      label="Archivo del modelo"
      file=${a}
      onChange=${m=>{n(m),u()}}
      accept=".json"
      hint="El archivo que escribe kb bd extraer."
      disabled=${c.busy}
    />
    <${x}
      id="bd-reemplaza"
      label="Esquema que reemplaza (opcional)"
      hint=${`Solo si el archivo es de una copia más nueva de la base, con otro nombre${o?`: escriba ${o}`:""}.`}
    >
      <${I}
        id="bd-reemplaza"
        value=${i}
        onInput=${m=>{s(m),u()}}
        maxLength=${64}
        autocomplete="off"
        describedBy="bd-reemplaza-hint"
      />
    <//>
    <${er} id="bd-progreso" progress=${c.progress} failure=${c.failure} />
    ${l?t`<${ke} items=${Vg(l)} />`:null}
    ${l?.afectadas?.length?t`<div class="grid gap-1.5">
            <p class="m-0 font-medium">Entradas que nombran tablas que cambian: revíselas después de importar</p>
            ${l.afectadas.map(m=>t`<div key=${m.tabla} class="grid gap-0.5">
                <span class="text-nota">${Ug(m)}</span>
                <ul class="grid gap-0.5 pl-5 m-0">${m.entradas.map(v=>t`<li key=${v.id}><${H} to=${`/entradas/${v.id}`}>${v.titulo}<//> <span class="text-nota text-suave">${v.confianza}</span></li>`)}</ul>
              </div>`)}
          </div>`:null}
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} variant=${l?"secondary":"primary"} busy=${c.busy&&!l} disabled=${!a} onClick=${g}>Ver qué cambiaría<//>
      ${l?t`<${_} busy=${c.busy} onClick=${f}>Importar<//>`:null}
    </div>
  </section>`}function Gg({initial:e,initialRevision:o,interval:r,profiles:a,busy:n,error:i,onSubmit:s}){let[l,p]=b(e),[c,d]=b(o),[u,g]=b({}),[f,m]=b(void 0),v=Ce(),$=(C,y)=>{p(L=>L.map((O,M)=>M===C?{...O,...y}:O)),g(L=>{if(!L[C])return L;let{[C]:O,...M}=L;return M})},w=C=>{if(C.preventDefault(),n)return;let y=Ot(c);if(m(y),y){v("grafo-revision-minutos");return}let L=Zp(l);g(L);let O=Object.keys(L)[0];O===void 0?s({rows:l,revision:c}):v(`grafo-${O}-${L[Number(O)]?.rama?"rama":"excluir"}`)},h=Object.entries(ga).map(([C,y])=>({value:C,label:y})),k=Object.entries(It).map(([C,y])=>({value:C,label:y}));return t`<form class="grid gap-4 max-w-none p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${w} noValidate>
    ${i?t`<${T} ...${i} />`:null}
    <fieldset class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo>
      <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">Cuándo se revisa</legend>
      <${x}
        id="grafo-revision-modo"
        label="Revisión"
        hint="El constructor pregunta a GitLab si cambió algo y construye solo lo que cambió. Siempre puede pedirse «Actualizar» a mano."
      >
        <${z}
          id="grafo-revision-modo"
          value=${c.modo}
          options=${k}
          onChange=${C=>{d(y=>({...y,modo:C})),m(void 0)}}
          describedBy="grafo-revision-modo-hint"
        />
      <//>
      ${c.modo==="periodica"?t`<${x} id="grafo-revision-minutos" label="Cada cuántos minutos" hint=${`Vacío: los ${r} min del constructor.`} error=${f}>
              <${I}
                id="grafo-revision-minutos"
                type="number"
                min="1"
                max="1440"
                value=${c.minutos}
                placeholder=${String(r)}
                onInput=${C=>{d(y=>({...y,minutos:C})),m(void 0)}}
                invalid=${!!f}
                describedBy=${`grafo-revision-minutos-hint${f?" grafo-revision-minutos-error":""}`}
              />
            <//>`:t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">El constructor no lo mira por su cuenta: solo cuando alguien aprieta «Actualizar» o «Reconstruir de cero».</p>`}
    </fieldset>
    ${l.map((C,y)=>{let L=`grafo-${y}`,O=a[C.perfil]??[];return t`<fieldset key=${C.repositorio} class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo>
        <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">${No(C.repositorio)}</legend>
        <${we}
          id=${`${L}-activo`}
          checked=${C.activo}
          onChange=${M=>$(y,{activo:M})}
          label="Graficar este repositorio"
        />
        <${x}
          id=${`${L}-rama`}
          label="Rama"
          hint=${`Vacía: ${C.rama_efectiva??"la rama por omisión del repositorio"}.`}
          error=${u[y]?.rama}
        >
          <${I}
            id=${`${L}-rama`}
            value=${C.rama}
            placeholder=${C.rama_efectiva??""}
            onInput=${M=>$(y,{rama:M})}
            invalid=${!!u[y]?.rama}
            describedBy=${`${L}-rama-hint${u[y]?.rama?` ${L}-rama-error`:""}`}
          />
        <//>
        <${x}
          id=${`${L}-perfil`}
          label="Perfil"
          hint=${O.length?`Deja fuera: ${O.join(", ")}`:"No deja fuera nada por sí solo: valen las exclusiones extra."}
        >
          <${z}
            id=${`${L}-perfil`}
            value=${C.perfil}
            options=${h}
            onChange=${M=>$(y,{perfil:M})}
            describedBy=${`${L}-perfil-hint`}
          />
        <//>
        <${x} id=${`${L}-excluir`} label="Exclusiones extra" hint="Una por línea, como en un .graphifyignore." error=${u[y]?.excluir}>
          <${ne}
            id=${`${L}-excluir`}
            value=${C.excluir}
            rows=${3}
            code
            onInput=${M=>$(y,{excluir:M})}
            invalid=${!!u[y]?.excluir}
            describedBy=${`${L}-excluir-hint${u[y]?.excluir?` ${L}-excluir-error`:""}`}
          />
        <//>
      </fieldset>`})}
    <div class="group/actions flex flex-wrap items-center gap-2 justify-end group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${n}>Guardar<//>
    </div>
  </form>`}var Kr=[{paso:1,label:"Repositorios"},{paso:2,label:"Rama"},{paso:3,label:"Qué entra en el grafo"},{paso:4,label:"Revisar y construir"},{paso:5,label:"Contratos"},{paso:6,label:"Probar"}],c0=/^https:\/\/[^\s/?#@]+(?:\/[^\s/?#@]+)+$/i,p0=/^[a-z0-9][a-z0-9._-]{0,99}$/;function Vo(e){return e.trim().toLowerCase().replace(/^[a-z+]+:\/\//,"").replace(/^[^@/]+@/,"").replace(/\/+$/,"").replace(/\.git$/,"").replace(/^([^/:]+):\d+\//,"$1/").replace(":","/")}function u0(e){return Vo(e).split("/").pop()??""}function Wg(e){let o=!e.repos.some(r=>r.configurado);return e.repos.map(r=>({repositorio:r.repositorio,nombre:r.nombre,nuevo:!1,configurado:r.configurado,marcado:o||r.activo,rama:r.rama??r.rama_efectiva??"",perfil:r.perfil,excluir:(r.excluir??[]).join(`
`),credencial:r.credencial,...r.grafo?{grafo:r.grafo}:{}}))}function Yg(e,o){let r=o.trim();if(!c0.test(r))return{error:"Pegue la dirección https del repositorio, como https://gitlab.viamatica.com/grupo/repositorio.git"};let a=u0(r);return p0.test(a)?e.some(n=>Vo(n.repositorio)===Vo(r))?{error:"Ese repositorio ya está en la lista."}:{rows:[...e,{repositorio:r,nombre:a,nuevo:!0,configurado:!1,marcado:!0,rama:"",perfil:"node-ts",excluir:"",credencial:null}]}:{error:`El nombre ${a} no sirve: use minúsculas, números, puntos, guiones o guiones bajos.`}}var Kg={responde:{label:"GitLab responde",tone:"ok"},sin_rama:{label:"GitLab responde; la rama no existe: elíjala en el paso 2",tone:"info"},sin_credencial:{label:"Sin credencial para su grupo",tone:"danger"},rechazada:{label:"GitLab rechazó la credencial",tone:"danger"},sin_respuesta:{label:"GitLab no responde",tone:"warn"}};function qs(e){return Object.hasOwn(Kg,e)?Kg[e]:{label:e,tone:"neutral"}}function m0(e){return e.probe?.estado==="responde"||e.probe?.estado==="sin_rama"}function Xg(e){let o=e.filter(n=>n.marcado);if(!o.length)return"Marque al menos un repositorio.";let r=o.filter(n=>!n.probe);if(r.length)return`Toque «Probar GitLab» para comprobar que el servidor llega a ${r.map(n=>n.nombre).join(", ")}.`;let a=o.find(n=>!m0(n));return a?`${a.nombre}: ${qs(a.probe?.estado??"").label}.`:void 0}function Jg(e){let o=e.filter(r=>r.marcado&&!(r.ramas?.ramas.includes(r.rama)??!1));return o.length?`Elija la rama de ${o.map(r=>r.nombre).join(", ")}.`:void 0}function Mo(e){return e.split(`
`).map(o=>o.trim()).filter(Boolean)}var Qg=200;function Ta(e){let o=Mo(e);if(o.length>Qg)return`Hasta ${Qg} líneas.`;if(o.some(r=>r.length>300))return"Cada línea, hasta 300 caracteres.";if(o.some(r=>/[\u0000-\u001f\u007f]/.test(r)))return"Sin caracteres de control."}var Zg=1200;function La(e){return JSON.stringify([e.rama,e.perfil,Mo(e.excluir)])}function e$(e){return e.find(o=>o.marcado&&o.preview&&o.pedido_de!==La(o)&&!Ta(o.excluir))}function o$(e){let o=e.find(r=>r.marcado&&Ta(r.excluir));return o?`${o.nombre}: ${Ta(o.excluir)}`:void 0}function wr(e){return`${new Intl.NumberFormat("es",{maximumFractionDigits:1}).format(e/1024/1024)} MB`}function r$(e){let o=e.terceros.map(r=>`Entrarían ${r.archivos} archivos de ${r.patron}: casi siempre es código de terceros.`);return e.bytes_estimados>=e.tope_bytes*.8&&o.push(`El grafo pesaría unos ${wr(e.bytes_estimados)}, cerca del tope de ${wr(e.tope_bytes)}: sume exclusiones.`),e.entran||o.push("No entra ningún archivo de código: revise el perfil y las exclusiones."),o}function a$(e){return`${e} ${e===1?"exclusión extra":"exclusiones extra"}`}function t$(e,o){if(e.nuevo)return["nuevo en la ficha"];if(!o?.configurado)return e.marcado?["empieza a graficarse"]:[];if(!e.marcado)return o.activo?["deja de graficarse"]:[];let r=o.activo?[]:["vuelve a graficarse"],a=o.rama??o.rama_efectiva??"";e.rama!==a&&r.push(`rama: ${a||"la de GitLab por omisión"} → ${e.rama}`),e.perfil!==o.perfil&&r.push(`perfil: ${o.perfil} → ${e.perfil}`);let n=o.excluir??[],i=Mo(e.excluir);return n.join(`
`)!==i.join(`
`)&&r.push(`exclusiones extra: ${n.length} → ${i.length}`),r.length?r:["sin cambios"]}function n$(e,o){return e!==void 0?`La última construcción tardó ${Lt(e)}.`:`Primera construcción${o===void 0?"":`, con ${o} archivos de código`}: de unos minutos a casi una hora en un repositorio grande.`}function i$(e){return e.some(o=>o.marcado&&!o.grafo)?"esta_noche":"ahora"}function s$(e){return e.filter(o=>o.marcado).length>=2}function l$(e,o,r){let a={};for(let i of e){if(!i.marcado&&!i.configurado)continue;let s=Mo(i.excluir);a[i.repositorio]={activo:i.marcado,...i.rama?{rama:i.rama}:{},perfil:i.perfil,...s.length?{excluir:s}:{}}}let n=e.filter(i=>i.nuevo&&i.marcado).map(i=>i.repositorio);return{paso:4,...n.length?{nuevos:n}:{},repos:a,revision:o,construir:r}}var An={HTTP_CALL:"Llamada HTTP",EVENT:"Evento",QUEUE:"Cola de mensajes",SHARED_DB:"Tabla compartida"};function d$(e){let o={};return e.desde?.nodo||(o.desde="Elija el nodo de origen entre los que encuentra la búsqueda."),e.hacia?.nodo||(o.hacia="Elija el nodo de destino entre los que encuentra la búsqueda."),Object.hasOwn(An,e.relacion)||(o.relacion="Elija la relación."),e.nota.trim().length>200&&(o.nota="Hasta 200 caracteres."),!o.desde&&!o.hacia&&e.desde?.repo===e.hacia?.repo&&e.desde?.nodo===e.hacia?.nodo&&(o.hacia="El destino es el mismo nodo que el origen."),o}function c$(e,o){return{paso:5,contratos:{...e??{},manuales:o}}}function Ds(e){let[o]=e;return o?{source:`${o.desde.repo}::${o.desde.nodo}`,target:`${o.hacia.repo}::${o.hacia.nodo}`}:void 0}var p$="/kb:contexto <la tarea>";function u$({rows:e,loading:o,onChange:r}){let a=e.filter(s=>s.marcado),n=(s,l)=>r(e.map(p=>p.repositorio===s?{...p,rama:l}:p)),i=s=>r(e.map(l=>l.marcado&&l.ramas?.ramas.includes(s)?{...l,rama:s}:l));return t`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Las ramas salen de GitLab. Viene elegida development cuando el repositorio la tiene; si no, la que GitLab usa por omisión.</p>
    ${o?t`<${U} label="Preguntando las ramas a GitLab" />`:null}
    ${a.map((s,l)=>{let p=`asistente-rama-${l}`,c=(s.ramas?.ramas??[]).map(d=>({value:d,label:d===s.ramas?.por_omision?`${d} (la de GitLab por omisión)`:d}));return t`<${x} key=${s.repositorio} id=${p} label=${s.nombre} hint=${s.ramas?`${s.ramas.ramas.length} ramas en GitLab`:"Todavía sin ramas"}>
        <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${z}
            id=${p}
            value=${s.rama}
            options=${s.ramas?.ramas.includes(s.rama)?c:[{value:"",label:"Elija una rama"},...c]}
            onChange=${d=>n(s.repositorio,d)}
            disabled=${!s.ramas}
            describedBy=${`${p}-hint`}
          />
          ${a.length>1&&s.rama?t`<${_} variant="ghost" size="sm" onClick=${()=>i(s.rama)}>Usar ${s.rama} en todos los que la tengan<//>`:null}
        </div>
      <//>`})}
  </div>`}function m$({rows:e,busy:o,builderOn:r,error:a,onChange:n,onPreview:i}){let s=e.filter($=>$.marcado),[l,p]=b(s[0]?.repositorio??""),c=s.find($=>$.repositorio===l)??s[0];if(!c)return null;let d=$=>n(e.map(w=>w.repositorio===c.repositorio?{...w,...$}:w)),u=Ta(c.excluir),g=c.preview,f=g?.ignore_propio?.filter($=>!Mo(c.excluir).includes($))??[],m=Object.entries(ga).map(([$,w])=>({value:$,label:w})),v=[{key:"ruta",label:"Carpeta",render:$=>t`<code>${$.ruta}</code>`},{key:"entran",label:"Entran",nowrap:!0,render:$=>String($.entran)},{key:"salen",label:"Quedan afuera",nowrap:!0,render:$=>String($.salen)},{key:"ejemplos",label:"Ejemplos",render:$=>t`${$.ejemplos.entran.map(w=>t`<span key=${w} class="block text-nota text-tenue">entra: ${w}</span>`)}
        ${$.ejemplos.salen.map(w=>t`<span key=${w} class="block text-nota text-tenue">afuera: ${w}</span>`)}`}];return t`<${io}
    id="asistente-ignore"
    label="Repositorios marcados"
    tabs=${s.map($=>({key:$.repositorio,label:$.nombre}))}
    current=${c.repositorio}
    onChange=${p}
  >
    <div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
      <${x}
        id="asistente-perfil"
        label="Perfil"
        hint=${g&&g.perfil_detectado!==c.perfil?`Por sus archivos, el sugerido es «${ga[g.perfil_detectado]}».`:"El perfil deja afuera lo de terceros de cada tipo de proyecto."}
      >
        <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${z}
            id="asistente-perfil"
            value=${c.perfil}
            options=${m}
            onChange=${$=>d({perfil:$})}
            describedBy="asistente-perfil-hint"
          />
          ${g&&g.perfil_detectado!==c.perfil?t`<${_} variant="ghost" size="sm" onClick=${()=>d({perfil:g.perfil_detectado})}>Usar el sugerido<//>`:null}
        </div>
      <//>
      <${x} id="asistente-excluir" label="Exclusiones extra" hint="Una por línea, como en un .graphifyignore; se suman a las del perfil." error=${u}>
        <${ne}
          id="asistente-excluir"
          value=${c.excluir}
          rows=${4}
          code
          onInput=${$=>d({excluir:$})}
          invalid=${!!u}
          describedBy=${`asistente-excluir-hint${u?" asistente-excluir-error":""}`}
        />
      <//>
      ${f.length?t`<div class="text-nota">
              <p>El repositorio trae su propio .graphifyignore, que el constructor no usa si no lo suma:</p>
              <pre class="max-h-80 overflow-y-auto"><code>${f.join(`
`)}</code></pre>
              <${_} variant="secondary" size="sm" onClick=${()=>d({excluir:[...Mo(c.excluir),...f].join(`
`)})}>Sumar estas líneas<//>
            </div>`:null}
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${_} variant="secondary" busy=${o} disabled=${!r||!!u} onClick=${()=>i(c)}>Calcular la vista previa<//>
      </div>
      ${r&&g&&!u&&c.preview_de!==La(c)?t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" role="status">La vista previa es de antes del último cambio: se recalcula en un momento.</p>`:null}
      ${a?t`<${T} ...${a} />`:null}
      ${g?t`<div class="grid overflow-hidden border rounded-lg border-linea bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(max(10rem,_25%),_1fr))] [&:has(>_:only-child)]:w-fit [&:has(>_:only-child)]:[grid-template-columns:minmax(12rem,_max-content)]">
                <${Be} label="Archivos de código" value=${g.codigo} hint=${`de ${g.archivos} en la rama ${g.rama}`} />
                <${Be} label="Entran al grafo" value=${g.entran} tone=${g.entran?"ok":"danger"} />
                <${Be} label="Quedan afuera" value=${g.salen} />
                <${Be}
                  label="Tamaño estimado"
                  value=${wr(g.bytes_estimados)}
                  hint=${`tope ${wr(g.tope_bytes)}`}
                  tone=${g.bytes_estimados>=g.tope_bytes*.8?"warn":"neutral"}
                />
              </div>
              ${r$(g).map($=>t`<p key=${$}><${K} tone="warn" dot>Atención<//> ${$}</p>`)}
              <${le} caption="Qué entra en el grafo, por carpeta" columns=${v} rows=${g.carpetas} rowKey=${$=>$.ruta} empty="La rama no tiene archivos de código." />`:t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">La vista previa cuenta los archivos de la rama sin construir nada: tarda unos segundos, o un par de minutos en un repositorio grande.</p>`}
    </div>
  <//>`}function f$({id:e,label:o,code:r,repos:a,value:n,error:i,onChange:s}){let[l,p]=b(n?.repo??a[0]??""),[c,d]=b(""),[u,g]=b([]),[f,m]=b(!1),[v,$]=b(void 0),w=async()=>{if(c.trim()){m(!0),$(void 0);try{let h=new URLSearchParams({project:r,repo:l,q:c.trim()}),k=await q.get(`/graphs/nodes?${h}`);g(k.nodos),k.nodos.length||$("Ningún nodo de ese grafo coincide: pruebe con otro nombre.")}catch(h){$(De(h).detail??De(h).title)}finally{m(!1)}}};return t`<fieldset class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo>
    <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">${o}</legend>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <label class="sr-only" for=${`${e}-repo`}>${o}: repositorio</label>
      <${z}
        id=${`${e}-repo`}
        value=${l}
        options=${a.map(h=>({value:h,label:h}))}
        onChange=${h=>{p(h),g([]),s(void 0)}}
      />
      <label class="sr-only" for=${`${e}-buscar`}>${o}: nombre del nodo</label>
      <${I}
        id=${`${e}-buscar`}
        value=${c}
        onInput=${d}
        placeholder="Nombre de una clase, función o archivo"
        invalid=${!!i}
        describedBy=${i?`${e}-error`:void 0}
      />
      <${_} variant="secondary" size="sm" busy=${f} disabled=${!c.trim()} onClick=${w}>Buscar<//>
    </div>
    ${n?t`<p>Elegido: <code>${n.repo}::${n.nodo}</code>${n.label?t` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">(${n.label})</span>`:null}</p>`:null}
    ${i?t`<p id=${`${e}-error`} class="text-nota font-medium text-error animate-cae">${i}</p>`:null}
    ${v?t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${v}</p>`:null}
    ${u.length?t`<ul class="grid gap-1 p-0 list-none">
            ${u.map(h=>t`<li key=${h.id}>
                <${_} variant="ghost" size="sm" onClick=${()=>s({repo:l,nodo:h.id,label:h.label})}>${h.label}<//>
                <span class="block text-nota text-tenue">${h.archivo}${h.linea?`:${h.linea.replace(/^L/,"")}`:""}</span>
              </li>`)}
          </ul>`:null}
  </fieldset>`}function g$({code:e,repos:o,manuales:r,onChange:a}){let[n,i]=b(void 0),[s,l]=b(void 0),[p,c]=b("QUEUE"),[d,u]=b(""),[g,f]=b({}),[m,v]=b(0),$=()=>{let h=d$({...n?{desde:n}:{},...s?{hacia:s}:{},relacion:p,nota:d});if(f(h),Object.keys(h).length||!n||!s)return;let k={desde:{repo:n.repo,nodo:n.nodo},hacia:{repo:s.repo,nodo:s.nodo},relacion:p,...d.trim()?{nota:d.trim()}:{}};a([...r,k]),i(void 0),l(void 0),u(""),v(C=>C+1)},w=Object.entries(An).map(([h,k])=>({value:h,label:k}));return t`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    ${r.length?t`<ul class="grid gap-1 p-0 list-none">
            ${r.map((h,k)=>t`<li key=${`${h.desde.repo}::${h.desde.nodo}->${h.hacia.repo}::${h.hacia.nodo}:${h.relacion}`}>
                <code>${h.desde.repo}::${h.desde.nodo}</code> → <code>${h.hacia.repo}::${h.hacia.nodo}</code>
                <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota"> (${An[h.relacion]}${h.nota?`: ${h.nota}`:""})</span>
                <${_} variant="ghost" size="sm" onClick=${()=>a(r.filter((C,y)=>y!==k))}>Quitar<//>
              </li>`)}
          </ul>`:t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Todavía no hay contratos a mano.</p>`}
    <div key=${m} class="group/grid grid items-start gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(19rem,_100%),_1fr))]">
      <${f$} id="contrato-desde" label="Desde" code=${e} repos=${o} value=${n} error=${g.desde} onChange=${i} />
      <${f$} id="contrato-hacia" label="Hacia" code=${e} repos=${o} value=${s} error=${g.hacia} onChange=${l} />
    </div>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${x} id="contrato-relacion" label="Relación" error=${g.relacion}>
        <${z} id="contrato-relacion" value=${p} options=${w} onChange=${c} />
      <//>
      <${x} id="contrato-nota" label="Nota (opcional)" error=${g.nota}>
        <${I} id="contrato-nota" value=${d} onInput=${u} maxLength=${200} placeholder="por ejemplo: cola de pedidos" />
      <//>
    </div>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} variant="secondary" onClick=${$}>Agregar el contrato<//>
    </div>
  </div>`}function $$({rows:e,busy:o,builderOn:r,onChange:a,onProbe:n}){let[i,s]=b(""),[l,p]=b(void 0),c=()=>{let u=Yg(e,i);if("error"in u){p(u.error);return}p(void 0),s(""),a(u.rows)},d=(u,g)=>a(e.map((f,m)=>m===u?{...f,marcado:g}:f));return t`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Marque los repositorios que el constructor va a graficar. «Probar GitLab» comprueba, con la credencial del grupo de cada
      uno, que GitLab responde; sin eso no se puede seguir.
    </p>
    <ul class="grid gap-1 p-0 list-none">
      ${e.map((u,g)=>{let f=u.probe?qs(u.probe.estado):void 0;return t`<li key=${u.repositorio} class="grid gap-1 py-2 border-b border-linea last:border-0">
          <${we} id=${`asistente-repo-${g}`} checked=${u.marcado} onChange=${m=>d(g,m)} label=${u.nombre} />
          <span class="block text-nota text-tenue">${u.repositorio}${u.nuevo?" · nuevo: se suma a la ficha al guardar":""}</span>
          <span class="block text-nota text-tenue">${u.credencial?`credencial de ${u.credencial}`:"sin credencial del panel que lo cubra"}</span>
          ${f?t`<span><${K} tone=${f.tone} dot>${f.label}<//>${u.probe?.estado==="sin_credencial"||u.probe?.estado==="rechazada"?t` <${H} to="/grafos?pestana=credenciales">Cargar o reemplazar la credencial<//>`:null}</span>
                ${u.probe?.mensaje&&u.probe.estado!=="responde"?t`<span class="block text-nota text-tenue">${u.probe.mensaje}</span>`:null}`:null}
        </li>`})}
    </ul>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} variant="secondary" busy=${o} disabled=${!r||!e.some(u=>u.marcado)} onClick=${n}>Probar GitLab<//>
    </div>
    <${x} id="asistente-nuevo" label="Agregar un repositorio" hint="Su dirección https; se suma a la ficha del proyecto al guardar." error=${l}>
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${I}
          id="asistente-nuevo"
          value=${i}
          onInput=${u=>{s(u),p(void 0)}}
          placeholder="https://gitlab.viamatica.com/grupo/repositorio.git"
          invalid=${!!l}
          describedBy=${`asistente-nuevo-hint${l?" asistente-nuevo-error":""}`}
        />
        <${_} variant="secondary" disabled=${!i.trim()} onClick=${c}>Agregar<//>
      </div>
    <//>
  </div>`}function b$({current:e,reached:o,skip:r=[],onOpen:a}){return t`<ol class="flex flex-wrap gap-1.5 p-0 list-none" aria-label="Pasos del asistente">
    ${Kr.filter(n=>!r.includes(n.paso)).map(n=>{let i=n.paso===e?"actual":n.paso<=o?"hecho":"pendiente",s=`${n.paso}. ${n.label}`;return t`<li key=${n.paso} class=${i==="actual"?"px-2.5 py-1 border rounded-lg border-accion bg-accion-tenue font-semibold":i==="pendiente"?"px-2.5 py-1 border rounded-lg border-linea bg-superficie text-suave":"px-2.5 py-1 border rounded-lg border-linea bg-superficie"}>
        ${i==="hecho"?t`<${_} variant="ghost" size="sm" onClick=${()=>a(n.paso)}>${s}<//>`:t`<span aria-current=${i==="actual"?"step":void 0}>${s}</span>`}
      </li>`})}
  </ol>`}var v$=75e3,f0=11*6e4;function g0(e){let{title:o,detail:r,problems:a,requestId:n}=De(e);return{title:o,...r?{detail:r}:{},...a?.length?{problems:a}:{},...n?{requestId:n}:{}}}function h$({code:e,onClose:o,onOpenContracts:r}){let a=R(`/graphs/wizard/${e}`);return a.error?t`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${T} ...${a.error} onRetry=${a.reload} />
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} variant="ghost" onClick=${o}>Cerrar el asistente<//></div>
    </section>`:a.data?t`<${$0} code=${e} view=${a.data} onClose=${o} onOpenContracts=${r} />`:t`<${U} label="Abriendo el asistente" />`}function $0({code:e,view:o,onClose:r,onOpenContracts:a}){let[n,i]=b(()=>Wg(o)),[s,l]=b(()=>Math.min(Math.max(o.paso,1),6)),[p,c]=b(o.paso),[d,u]=b(void 0),[g,f]=b(null),[m,v]=b(void 0),[$,w]=b(()=>Bt(o.revision)),[h,k]=b(void 0),C=h??i$(n),[y,L]=b(o.paso>=4),[O,M]=b(o.contratos?.manuales??[]),[F,S]=b(void 0),[V,E]=b(""),[A,B]=b(void 0),[Z,te]=b(()=>Ds(o.contratos?.manuales??[])??{source:"",target:""}),[G,de]=b(void 0),ie=o.constructor.corre,pe=n.filter(Q=>Q.marcado),P=new Map(o.repos.map(Q=>[Q.repositorio,Q])),re=s$(n),ye=R(s>=4?"/graphs":null),Ae=ye.data?.grafos.filter(Q=>Q.proyecto===e)??[];ir(s===4&&y&&Ir(ye.data&&{...ye.data,grafos:Ae},void 0),ye.reload,15e3);let Re=[...new Set(Ae.filter(Q=>Q.grafo&&Q.repo!=="_contratos").map(Q=>Q.repo))],Ve=async(Q,ge)=>{u(Q),f(null);try{await ge()}catch(Fe){f(g0(Fe))}finally{u(void 0)}},Ke=Q=>{i(Q),v(void 0)},Eo=()=>Ve("probar",async()=>{let Q=await q.post(`/graphs/wizard/${e}/repos/test`,{repositorios:pe.map(Fe=>Fe.repositorio)},{timeoutMs:v$}),ge=new Map(Q.resultados.map(Fe=>[Vo(Fe.repositorio),Fe]));Ke(n.map(Fe=>ge.has(Vo(Fe.repositorio))?{...Fe,probe:ge.get(Vo(Fe.repositorio))}:Fe))});W(()=>{if(s!==2||!ie)return;let Q=n.filter(ge=>ge.marcado&&!ge.ramas);Q.length&&Ve("ramas",async()=>{let ge=await Promise.all(Q.map(async lo=>{let mo=new URLSearchParams({repositorio:lo.repositorio});return await q.get(`/graphs/wizard/${e}/branches?${mo}`,{timeoutMs:v$})})),Fe=new Map(ge.map(lo=>[Vo(lo.repositorio),lo]));i(lo=>lo.map(mo=>{let jo=Fe.get(Vo(mo.repositorio));return jo?{...mo,ramas:jo,rama:jo.ramas.includes(mo.rama)?mo.rama:jo.sugerida??""}:mo}))})},[s]);let ro=Q=>{let ge=La(Q);return i(Fe=>Fe.map(lo=>lo.repositorio===Q.repositorio?{...lo,pedido_de:ge}:lo)),Ve(`vista:${Q.repositorio}`,async()=>{let Fe=await q.post(`/graphs/wizard/${e}/preview`,{repositorio:Q.repositorio,rama:Q.rama,perfil:Q.perfil,excluir:Mo(Q.excluir)},{timeoutMs:f0});i(lo=>lo.map(mo=>mo.repositorio===Q.repositorio?{...mo,preview:Fe,preview_de:ge}:mo))})};W(()=>{if(s!==3||!ie||d)return;let Q=e$(n);if(!Q)return;let ge=setTimeout(()=>{ro(Q)},Zg);return()=>clearTimeout(ge)},[s,n,d]);let N=()=>Ve("guardar",async()=>{await q.put(`/graphs/wizard/${e}`,l$(n,Nt($),C)),L(!0),c(Q=>Math.max(Q,4)),i(Q=>Q.map(ge=>({...ge,nuevo:!1,configurado:ge.configurado||ge.marcado}))),j({kind:"ok",title:"Configuración guardada",detail:C==="ahora"?"El constructor empieza en su próximo minuto.":`El constructor construye de ${o.ventana.desde} a ${o.ventana.hasta}.`}),ye.reload()});W(()=>{s===5&&Ve("contratos",async()=>{S(await q.post("/graphs/contracts/preview",{project:e}))})},[s]);let xe=()=>Ve("guardar-contratos",async()=>{await q.put(`/graphs/wizard/${e}`,c$(o.contratos,O)),j({kind:"ok",title:"Contratos guardados",detail:"El constructor rearma la capa en su próximo minuto."}),te(Q=>Q.source.trim()||Q.target.trim()?Q:Ds(O)??Q),c(Q=>Math.max(Q,5)),l(6)}),oe=()=>Ve("consultar",async()=>{let Q=await q.post("/graphs/query",{project:e,query:V.trim()});B(Q.texto)}),he=()=>Ve("camino",async()=>{let Q=await q.post("/graphs/path",{project:e,source:Z.source.trim(),target:Z.target.trim()});de(Q.texto)}),ao=()=>Ve("terminar",async()=>{await q.put(`/graphs/wizard/${e}`,{paso:6}),r()}),Qe=Q=>Q+1===5&&!re?6:Q+1,Ro=Q=>Q-1===5&&!re?4:Q-1,To=()=>{let Q=s===1?Xg(n):s===2?Jg(n):s===3?o$(n):void 0;if(v(Q),Q)return;let ge=Qe(s);c(Fe=>Math.max(Fe,ge)),l(ge)},kr=Q=>{v(void 0),l(Q)},Er=Ot($);return t`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="asistente-titulo">
    <div class="group/actions flex flex-wrap items-center gap-2 justify-between group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${D} level=${2} id="asistente-titulo">Configurar paso a paso<//>
      <${_} variant="ghost" size="sm" onClick=${r}>Cerrar el asistente<//>
    </div>
    <${b$} current=${s} reached=${p} skip=${re?[]:[5]} onOpen=${kr} />
    ${ie?null:t`<p class="text-nota">
            <${K} tone="warn" dot>Constructor apagado<//> El asistente le pregunta a GitLab a través del constructor: enciéndalo en <${H} to="/grafos?pestana=constructor">Sistema → Grafos<//> para probar los repositorios, ver sus ramas y la vista previa.
          </p>`}
    ${g?t`<${T} ...${g} />`:null}

    ${s===1?t`<${$$} rows=${n} busy=${d==="probar"} builderOn=${ie} onChange=${Ke} onProbe=${Eo} />`:null}
    ${s===2?t`<${u$} rows=${n} loading=${d==="ramas"} onChange=${Ke} />`:null}
    ${s===3?t`<${m$}
            rows=${n}
            busy=${d?.startsWith("vista:")??!1}
            builderOn=${ie}
            error=${null}
            onChange=${Ke}
            onPreview=${ro}
          />`:null}
    ${s===4?t`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            <ul class="grid gap-1 p-0 list-none" aria-label="Lo que se guarda">
              ${n.filter(Q=>Q.marcado||Q.configurado).map(Q=>{let ge=Ae.find(Fe=>Fe.repo===Q.nombre)?.ultima_construccion_ms;return t`<li key=${Q.repositorio}>
                    <strong>${Q.nombre}</strong>
                    ${Q.marcado?t`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota"> · rama ${Q.rama} · perfil ${Q.perfil} · ${a$(Mo(Q.excluir).length)}${Q.preview?` · unos ${wr(Q.preview.bytes_estimados)}`:""}</span>`:null}
                    <span class="block text-nota text-tenue">${t$(Q,P.get(Q.repositorio)).join(" · ")}</span>
                    ${Q.marcado?t`<span class="block text-nota text-tenue">${n$(ge,Q.preview?.entran)}</span>`:null}
                  </li>`})}
            </ul>
            <div class="group/grid grid items-start gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(19rem,_100%),_1fr))]">
              <${x} id="asistente-revision" label="Cuándo se revisa" hint="Cada cierto tiempo, el constructor pregunta a GitLab y construye solo lo que cambió.">
                <${z}
                  id="asistente-revision"
                  value=${$.modo}
                  options=${Object.entries(It).map(([Q,ge])=>({value:Q,label:ge}))}
                  onChange=${Q=>w(ge=>({...ge,modo:Q}))}
                  describedBy="asistente-revision-hint"
                />
              <//>
              ${$.modo==="periodica"?t`<${x} id="asistente-minutos" label="Cada cuántos minutos" hint="Vacío: los del constructor." error=${Er}>
                      <${I}
                        id="asistente-minutos"
                        type="number"
                        min="1"
                        max="1440"
                        value=${$.minutos}
                        onInput=${Q=>w(ge=>({...ge,minutos:Q}))}
                        invalid=${!!Er}
                        describedBy="asistente-minutos-hint"
                      />
                    <//>`:null}
              <${x}
                id="asistente-construir"
                label="Cuándo construir"
                hint="Con un repositorio que todavía no tiene grafo, esta noche por omisión: la primera construcción de uno grande puede tardar casi una hora."
              >
                <${z}
                  id="asistente-construir"
                  value=${C}
                  options=${[{value:"ahora",label:"Ahora"},{value:"esta_noche",label:`Esta noche (de ${o.ventana.desde} a ${o.ventana.hasta})`}]}
                  onChange=${Q=>k(Q==="esta_noche"?"esta_noche":"ahora")}
                  describedBy="asistente-construir-hint"
                />
              <//>
            </div>
            <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
              <${_} busy=${d==="guardar"} disabled=${!!Er} onClick=${N}>${y?"Guardar de nuevo":"Guardar y construir"}<//>
            </div>
            ${y?t`<${D} level=${3}>Avance<//>
                    ${ye.data?t`<${Hr} rows=${Ae} now=${Date.now()} showProject=${!1} empty="Todavía no hay grafos: el constructor los trae en su próximo minuto." />`:t`<${U} label="Cargando el avance" />`}`:null}
          </div>`:null}
    ${s===5?t`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
              Las reglas automáticas unen los repositorios por las variables con la URL de cada servicio, las rutas del gateway y el proxy del
              front. Esto es lo que encuentran hoy, con lo último que leyó el constructor:
            </p>
            <${Cn} preview=${F} loading=${d==="contratos"} now=${Date.now()} />
            ${a?t`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} variant="ghost" size="sm" onClick=${a}>Editar las reglas en la pestaña Contratos<//></div>`:null}
            <${D} level=${3}>Contratos a mano<//>
            <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Lo que las reglas no ven, como una cola, un evento o una tabla que dos repositorios usan, se declara aquí, entre nodos que existen en los grafos.</p>
            ${Re.length?t`<${g$} code=${e} repos=${Re} manuales=${O} onChange=${M} />`:t`<p class="text-nota">Los contratos a mano se declaran cuando los repositorios tienen su grafo: vuelva cuando termine la construcción.</p>`}
            <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
              <${_} busy=${d==="guardar-contratos"} onClick=${xe}>Guardar los contratos y seguir<//>
            </div>
          </div>`:null}
    ${s===6?t`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            <${x} id="asistente-consulta" label="Una pregunta al grafo" hint="Nombres de clases, funciones o archivos del proyecto, como los usaría un agente.">
              <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
                <${I} id="asistente-consulta" value=${V} onInput=${E} placeholder=${pe[0]?.nombre??""} describedBy="asistente-consulta-hint" />
                <${_} variant="secondary" busy=${d==="consultar"} disabled=${V.trim().length<2} onClick=${oe}>Consultar el grafo<//>
              </div>
            <//>
            ${A?t`<pre class="max-h-80 overflow-y-auto"><code>${A}</code></pre>`:null}
            ${Re.length>=2?t`<${x} id="asistente-desde" label="Un camino entre dos repositorios" hint="Ids exactos (repositorio::nodo) o nombres; cruza por los contratos.">
                      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
                        <${I} id="asistente-desde" value=${Z.source} onInput=${Q=>te(ge=>({...ge,source:Q}))} placeholder="desde" describedBy="asistente-desde-hint" />
                        <label class="sr-only" for="asistente-hacia">Hacia</label>
                        <${I} id="asistente-hacia" value=${Z.target} onInput=${Q=>te(ge=>({...ge,target:Q}))} placeholder="hacia" />
                        <${_} variant="secondary" busy=${d==="camino"} disabled=${!Z.source.trim()||!Z.target.trim()} onClick=${he}>Buscar el camino<//>
                      </div>
                    <//>
                    ${G?t`<pre class="max-h-80 overflow-y-auto"><code>${G}</code></pre>`:null}`:null}
            <p>En Claude Code, dentro de un repositorio del proyecto, el contexto de una tarea ya consulta este grafo (MCP kb-grafos):</p>
            <${po} id="asistente-comando" label="Comando" value=${p$} />
            <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
              <${_} busy=${d==="terminar"} onClick=${ao}>Terminar<//>
            </div>
          </div>`:null}

    ${m?t`<p class="text-nota font-medium text-error animate-cae" role="alert">${m}</p>`:null}
    <div class="group/actions flex flex-wrap items-center gap-2 justify-between group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      ${s>1?t`<${_} variant="secondary" onClick=${()=>kr(Ro(s))}>Atrás<//>`:t`<span></span>`}
      ${s<=3||s===4&&y?t`<${_} onClick=${To}>Siguiente<//>`:null}
    </div>
  </section>`}function _$({code:e,graphs:o,onOpenContracts:r}){let[a,n]=b(!1),i=R(a?null:"/graphs/config"),l=R(a?null:`/graphs/wizard/${e}`).data?.paso??1,p=l>1&&l<Kr.length?Kr.find(v=>v.paso===l):void 0,c=o.data?.grafos.filter(v=>v.proyecto===e)??[];ir(Ir(o.data&&{...o.data,grafos:c},void 0),o.reload,15e3);let d=xn(o.reload),u=i.data?.proyectos[e],g=c.some(v=>v.activo&&v.repo!=="_contratos"),f=Se(async v=>{await q.put(`/graphs/config/proyectos/${e}`,eu(v.rows,u?.contratos,Nt(v.revision))),j({kind:"ok",title:"Configuración guardada",detail:"El constructor la toma en su próximo minuto."}),i.reload(),o.reload()});if(a)return t`<${h$} code=${e} onClose=${()=>{n(!1),o.reload()}} onOpenContracts=${r} />`;let m=!c.some(v=>v.grafo);return t`<section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="proyecto-grafos">
      <div class="group/actions flex flex-wrap items-center gap-2 justify-between group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${D} level=${2} id="proyecto-grafos">Grafos del proyecto<//>
        <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${_} variant=${m||p?"primary":"secondary"} onClick=${()=>n(!0)}>Configurar paso a paso<//>
          ${g?t`<${_} variant="secondary" busy=${d.busyKey===`proyecto:${e}`} onClick=${()=>d.updateProject(e)}>Actualizar el proyecto<//>`:null}
        </div>
      </div>
      ${p?t`<p class="text-nota">
              El asistente quedó en el paso ${p.paso} de ${Kr.length}, «${p.label}»: «Configurar paso a paso» sigue desde ahí.
            </p>`:null}
      ${o.error?t`<${T} ...${o.error} onRetry=${o.reload} />`:null}
      ${o.data?t`<${Hr}
              rows=${c}
              now=${Date.now()}
              showProject=${!1}
              busyKey=${d.busyKey}
              onUpdate=${d.update}
              onRebuild=${d.rebuild}
              onRemove=${d.askRemove}
              empty="El proyecto todavía no tiene grafos ni repositorios activos."
            />`:t`<${U} label="Cargando los grafos" />`}
    </section>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="proyecto-grafos-config">
      <${D} level=${2} id="proyecto-grafos-config">Qué grafica el constructor<//>
      ${i.error?t`<${T} ...${i.error} onRetry=${i.reload} />`:null}
      ${i.data?u?.repos.length?t`<${Gg}
                key=${JSON.stringify([u.repos,u.revision??null])}
                initial=${Jp(u.repos)}
                initialRevision=${Bt(u.revision)}
                interval=${i.data.constructor.intervaloMinutos}
                profiles=${i.data.contenido_perfiles}
                busy=${f.busy}
                error=${f.failure?.error??null}
                onSubmit=${f.submit}
              />`:t`<${Ie} title="La ficha del proyecto no lista repositorios.">Agréguelos en la ficha para graficarlos.<//>`:i.loading?t`<${U} label="Cargando la configuración" />`:null}
    </section>
    ${d.dialog}`}var Is=[{key:"ficha",label:"Ficha"},{key:"ruta",label:"Para empezar"},{key:"modulos",label:"Módulos"},{key:"documentos",label:"Documentos"},{key:"basedatos",label:"Base de datos"},{key:"historial",label:"Historial"},{key:"grafos",label:"Grafos"}],Bs={key:"contratos",label:"Contratos"},b0=30,Os=200;function y$({params:e}){let o=e.codigo??"",r=Ye.test(o),a=`/projects/${o}`,[n,i]=b("ficha"),[s,l]=b(!1),p=be(),c=se(p?.user.role??"","admin"),d=R(r?a:null),u=R(r&&n==="modulos"?`${a}/modules`:null),g=R(r&&n==="documentos"?`/documents?project=${o}&limit=${Os}`:null),f=hn(r&&n==="historial"?`${a}/history`:null,b0),m=R(r&&c?"/graphs":null),v=c?m.data&&Fp(m.data.grafos,o)?[...Is,Bs]:Is:Is.filter(y=>y.key!=="grafos");if(!r)return t`<${J} title="Proyecto">
      <${Ie} title="No existe ese proyecto."><${H} to="/proyectos">Volver a Proyectos<//><//>
    <//>`;let $=(y,L,O)=>y.error?t`<${T} ...${y.error} onRetry=${y.reload} />`:y.data?O(y.data):t`<${U} label=${L} />`,w=d.data,h=null;if(w&&n==="ficha"&&(h=t`<${Og} overview=${w} /><${qg} code=${o} />`),w&&n==="ruta"&&(h=t`<${wc} code=${o} route=${w.ruta_induccion??[]} canEdit=${se(p?.user.role??"","revisor")} onSaved=${d.reload} />`),n==="modulos"&&(h=t`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        ${c?t`<${H} to=${`/proyectos/${o}/modulos/nuevo`} variant="secondary">Nuevo módulo<//>`:null}
        <${H} to=${qo("/entradas/nueva",{proyecto:o})} variant="secondary">Nueva entrada<//>
      </div>
      ${$(u,"Cargando los módulos",y=>t`<${Bg} modules=${y} />`)}`),n==="documentos"&&(h=t`${c?t`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${H} to=${qo("/documentos/nuevo",{proyecto:o})} variant="secondary">Registrar documento<//></div>`:null}
      ${$(g,"Cargando los documentos",y=>t`<${Qt} documents=${y.documentos} empty="El proyecto todavía no tiene documentos." />
          ${y.total>Os?t`<p class="text-suave text-nota group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
                  Se muestran ${Os} de ${y.total}: <${H} to=${qo("/documentos",{proyecto:o})}>vea todos los del proyecto en Documentos<//>.
                </p>`:null}`)}`),n==="basedatos"&&(h=t`<${Hg} code=${o} admin=${c} />`),n==="grafos"&&c){let y=v.includes(Bs)?()=>i("contratos"):void 0;h=t`<${_$} code=${o} graphs=${m} onOpenContracts=${y} />`}n==="contratos"&&v.includes(Bs)&&(h=t`<${Mg} code=${o} />`),n==="historial"&&(h=t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Los commits que tocaron la carpeta del proyecto, del más reciente al más antiguo. Lo que cambió cada uno se ve en su entrada.</p>
      ${$(f,"Cargando el historial",y=>t`<${$n} commits=${y.commits} />
          ${f.hasMore?t`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} variant="secondary" busy=${f.busy} onClick=${()=>f.more()}>Ver más<//></div>`:null}`)}`);let k=w?.ficha.frontmatter.estado_proyecto==="retirado",C=w&&c?t`<${H} to=${`/entradas/${w.ficha.id}?editar=campos`} variant="secondary">Editar la ficha<//>
          ${k?null:t`<${_} variant="secondary" onClick=${()=>l(!0)}>Cerrar el proyecto<//>`}`:null;return t`<${J}
    title=${w?`${w.ficha.titulo} (${o})`:o}
    badges=${w?t`<${ko} value=${w.ficha.frontmatter.estado_proyecto} />`:null}
    mark=${w?t`<${Pr} code=${o} family=${String(w.ficha.frontmatter.familia??"")} size="lg" />`:void 0}
    actions=${C}
  >
    ${d.error?t`<${T} ...${d.error} onRetry=${d.reload} />`:null}
    ${w?t`<${io} id="proyecto" label="Partes del proyecto" tabs=${v} current=${n} onChange=${i}>${h}<//>`:d.loading?t`<${U} label="Cargando el proyecto" />`:null}
    <${Dg}
      code=${o}
      open=${s}
      onDone=${()=>{l(!1),d.reload()}}
      onCancel=${()=>l(!1)}
    />
  <//>`}function v0({project:e}){let o=rs(e);return o?t`<${K} tone="warn" dot>${o} por verificar<//>`:t`<${K} tone="ok" dot>Al día<//>`}function h0({project:e}){let o=ho(Do,r=>r.pinned.some(a=>a.codigo===e.codigo));return t`<button type="button" class="inline-flex items-center justify-center w-7 h-7 border-0 rounded-lg bg-transparent text-tenue hover:bg-hundido hover:text-tinta aria-pressed:text-accion aria-pressed:[&_path]:fill-accion-tenue" aria-pressed=${o?"true":"false"} aria-label=${`Fijar ${e.titulo} en el menú`} title=${o?"Quitar del menú":"Fijar en el menú"} onClick=${()=>yd(e)}><${Le} name="fijar" /></button>`}var _0=[{key:"proyecto",label:"Proyecto",sort:e=>e.titulo,render:e=>t`<${We} to=${`/proyectos/${e.codigo}`} title=${e.titulo} id=${rm(e)} mark=${t`<${Pr} code=${e.codigo} family=${e.familia} />`} />`},{key:"familia",label:"Familia",nowrap:!0,sort:e=>e.familia??"",render:e=>e.familia??"—"},{key:"modulos",label:"Módulos",numeric:!0,sort:e=>e.modulos??0,render:e=>e.modulos??"—"},{key:"documentos",label:"Documentos",numeric:!0,sort:e=>e.documentos??0,render:e=>e.documentos??"—"},{key:"estado",label:"Estado",nowrap:!0,sort:e=>rs(e),render:e=>t`<${v0} project=${e} />`},{key:"actualizado",label:"Actualizado",nowrap:!0,sort:e=>e.actualizado??"",render:e=>ce(e.actualizado)},{key:"fijar",label:"Fijar",nowrap:!0,render:e=>t`<${h0} project=${e} />`}];function x$({projects:e,empty:o}){return t`<${le}
    caption="Proyectos"
    columns=${_0}
    rows=${e}
    rowKey=${r=>r.codigo}
    pageSize=${25}
    start=${{key:"actualizado",down:!0}}
    empty=${o}
  />`}var Ns=50;function y0(e,o){let r=new URLSearchParams({limit:String(Ns)});o&&r.set("cursor",String(o)),e.tab!=="todos"&&r.set("tab",e.tab),e.text.trim().length>=1&&r.set("q",e.text.trim());for(let a of["familia","area","criticidad"])e[a]&&r.set(a,e[a]??"");return`/projects?${r}`}function x0(e,o){return e?o.text.trim()||o.familia?"Ningún proyecto de esta pestaña coincide con los filtros.":o.tab==="pendientes"?"Ningún proyecto tiene entradas por verificar.":"Todos los proyectos tienen entradas por verificar.":"Todavía no hay proyectos registrados."}function w$(){let[e,o]=Xe("proyectos",{tab:"todos",text:""}),[r,a]=b(0);W(()=>a(0),[e.tab,e.text,e.familia,e.area,e.criticidad]);let n=R(y0(e,r)),i=R("/config"),s=n.data,l=s?.totales??{proyectos:0,modulos:0,documentos:0,pendientes:0},p=s?.proyectos??[],c=!!(e.familia||e.text||e.area||e.criticidad);return t`<${J}
    help=${_e("/proyectos")}
    title="Proyectos"
    description="Los proyectos de la base de conocimiento, con sus módulos, sus documentos y las entradas que falta verificar."
    actions=${t`<${H} to="/proyectos/nuevo" variant="primary">Nuevo proyecto<//>`}
  >
    ${n.error?t`<${T} ...${n.error} onRetry=${n.reload} />`:null}
    ${n.data?t`<div class="group/tiles-vivas grid grid-cols-2 gap-2.5 overflow-visible border-linea border-0 rounded-none bg-transparent [grid-template-columns:repeat(auto-fill,_minmax(max(10rem,_25%),_1fr))] shadow-none @min-[40rem]:grid-cols-4 [&:has(>_:only-child)]:w-fit [&:has(>_:only-child)]:[grid-template-columns:minmax(12rem,_max-content)]">
              <${Be} icon="proyectos" section="proyectos" label="Proyectos" value=${l.proyectos} />
              <${Be} icon="caja" section="grafos" label="Módulos" value=${l.modulos} />
              <${Be} icon="documentos" section="documentos" label="Documentos" value=${l.documentos} />
              <${Be} icon="verificacion" section="verificacion" label="Por verificar" value=${l.pendientes} tone=${l.pendientes?"warn":"ok"} to="/verificacion" />
            </div>
            <div class="group/listing p-0 border rounded-xl border-linea/70 bg-superficie shadow-suave [&_[role=tabpanel]]:gap-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
              <${io}
                id="proyectos"
                label="Proyectos según su verificación"
                tabs=${om.map(d=>({...d,count:s?.pestanas[d.key]??0}))}
                current=${e.tab}
                onChange=${d=>o({...e,tab:d})}
              >
                <div class="group/listing-tools flex flex-wrap items-center gap-2 px-4 py-3">
                  <div class="flex items-center gap-2 h-8.5 w-full max-w-80 px-3 border rounded-full border-linea bg-superficie text-tenue shadow-suave transition-colors group-[&]/listing-tools:max-w-72 focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-accion hover:border-control">
                    <label class="sr-only" for="proyectos-filtro">Filtrar por nombre, código o familia</label>
                    <${Le} name="buscar" />
                    <input
                      id="proyectos-filtro"
                      class="flex-1 min-w-0 border-0 outline-none bg-transparent text-tinta placeholder:text-tenue"
                      type="search"
                      value=${e.text}
                      onInput=${d=>o({...e,text:d.currentTarget.value})}
                      placeholder="Nombre, código o familia"
                      maxlength="120"
                      autocomplete="off"
                    />
                  </div>
                  <div>
                    <label class="sr-only" for="proyectos-familia">Todas las familias</label>
                    <${z}
                      id="proyectos-familia"
                      value=${e.familia??""}
                      onChange=${d=>o({...e,familia:d})}
                      options=${[{value:"",label:"Todas las familias"},...(s?.familias??[]).map(d=>({value:d,label:d}))]}
                    />
                  </div>
                  <div>
                    <label class="sr-only" for="proyectos-area">Todas las áreas</label>
                    <${z}
                      id="proyectos-area"
                      value=${e.area??""}
                      onChange=${d=>o({...e,area:d})}
                      options=${[{value:"",label:"Todas las áreas"},...Zo(i.data?.areas).slice(1)]}
                    />
                  </div>
                  <div>
                    <label class="sr-only" for="proyectos-criticidad">Cualquier criticidad</label>
                    <${z}
                      id="proyectos-criticidad"
                      value=${e.criticidad??""}
                      onChange=${d=>o({...e,criticidad:d})}
                      options=${[{value:"",label:"Cualquier criticidad"},...Or.slice(1)]}
                    />
                  </div>
                  ${c?t`<${_} variant="ghost" size="sm" onClick=${()=>o({tab:e.tab,text:""})}>Quitar los filtros<//>`:null}
                </div>
                <${x$} projects=${p} empty=${x0(l.proyectos,e)} />
                <p class="px-4 py-2 border-t border-linea text-nota text-suave" aria-live="polite">Mostrando ${p.length} de ${Y(s?.total??0,"proyecto","proyectos")}</p>
                ${(s?.total??0)>Ns?t`<${uo} offset=${r} limit=${Ns} total=${s?.total??0} busy=${n.loading} onChange=${a} />`:null}
              <//>
            </div>`:n.loading?t`<${U} label="Cargando los proyectos" />`:null}
  <//>`}function k$({difference:e,canRefresh:o,busy:r,onRefresh:a}){return t`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
    <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">El contenido de la entrada cambió desde la propuesta</p>
    <p class="mt-0.5 text-nota">
      ${Ym(e)} Aprobarla ahora fallaría:${" "}
      ${o?"actualícela sobre la versión actual y revise otra vez el cambio.":"pida a un revisor o a quien la hizo que la actualice."}
    </p>
    ${o?t`<div class="flex gap-2 mt-2.5"><${_} variant="secondary" busy=${r} onClick=${a}>Actualizar la propuesta<//></div>`:null}
  </div>`}var w0={pendiente:{tone:"warn",label:"Pendiente"},aprobada:{tone:"ok",label:"Aprobada"},rechazada:{tone:"neutral",label:"Rechazada"}};function Rn({value:e}){let o=typeof e=="string"?w0[e]:void 0;return o?t`<${K} tone=${o.tone} dot>${o.label}<//>`:String(e??"—")}function Ms(e,o){let r=ur(e.body).find(a=>a.title===o)?.content??"";return r&&r!=="_Pendiente._"?r:""}function js(e){return t`<span class="flex flex-wrap gap-x-2 gap-y-1">${e.map(o=>t`<span key=${o}><${Ne} id=${o} /></span>`)}</span>`}function k0({proposal:e}){let o=Qm(e.body);if(!o)return t`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">La propuesta no trae la entrada a crear: el servidor no podrá aplicarla.</p>`;let r=[{label:"Tipo",value:ze(o.tipo)},{label:"Título",value:o.titulo},{label:"Origen",value:ve("origen",e.frontmatter.origen_propuesto)},...o.estado?[{label:"Estado",value:ve("estado",o.estado)}]:[],...o.modulo?[{label:"Módulo",value:t`<${Ne} id=${o.modulo} />`}]:[],...o.afecta?.length?[{label:"Afecta a",value:js(o.afecta)}]:[],...o.relacionados?.length?[{label:"Relacionados",value:js(o.relacionados)}]:[],...Object.entries(o.campos??{}).map(([a,n])=>({label:eo(a),value:ve(a,n)}))];return t`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none"><${ke} items=${r} /></div>
    ${Object.entries(o.secciones??{}).map(([a,n])=>t`<section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" key=${a}>
        <${D} level=${3}>${a}<//>
        ${xr({text:n})}
      </section>`)}
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Al aprobarla, la entrada se crea a nombre de quien la propuso, con verificación pendiente; el ID y las fechas se asignan en ese momento.</p>`}function E0({proposal:e,target:o}){let{frontmatter:r}=e,a=r.tipo_cambio;if(a==="crear")return t`<${k0} proposal=${e} />`;if(a==="reemplazar_cuerpo"){if(e.truncated)return t`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">
        La propuesta supera el millón de caracteres y no se muestra aquí. Su archivo en el vault es <code class="wrap-anywhere">${e.ruta}</code>.
      </p>`;let n=Km(e.body);if(n===void 0)return t`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">La propuesta no trae el bloque con el contenido propuesto: el servidor no podrá aplicarla.</p>`;let i=t`<section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0"><${D} level=${3}>Cómo queda<//>${xr({text:n})}</section>`;return o&&!o.truncated?t`<${Fr} title="El contenido de la entrada, del actual al propuesto" diff=${ef(o.body,n)} truncated=${!1} />${i}`:i}if(a==="renombrar"||a==="mover"){let n=a==="renombrar";return t`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${ke}
        items=${n?[...o?[{label:"Título actual",value:String(o.frontmatter.titulo??"—")}]:[],{label:"Título nuevo",value:String(r.nuevo_titulo??"—")}]:[...o?[{label:"Módulo actual",value:ve("modulo",o.frontmatter.modulo)}]:[],{label:"Módulo de destino",value:typeof r.destino_modulo=="string"?t`<${Ne} id=${r.destino_modulo} />`:"—"}]}
      />
    </div>
    ${n?t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">El archivo conserva su nombre, que empieza con el ID; el título anterior queda como alias.</p>`:null}`}if(a==="eliminar"){let n=o?.links.in??[];return t`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">Al aprobarla, la entrada se borra del vault; si es un documento, también su archivo. El historial de git conserva los dos.</p>
      ${n.length?t`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">
                ${n.length===1?"Una entrada enlaza":`${n.length} entradas enlazan`} a esta: al eliminarla, sus enlaces quedan rotos. Una
                propuesta de archivar la retira sin romperlos.
              </p>
              <p>${js(n)}</p>`:null}`}if(a==="archivar")return t`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
        <${ke}
          items=${[...o?[{label:"Estado actual",value:ve("estado",o.frontmatter.estado)}]:[],{label:"Estado nuevo",value:"archivado"}]}
        />
      </div>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
        Al aprobarla, la entrada sale de las búsquedas y de las listas por omisión; sigue en el vault, en el panel y en el historial, y «Volver a esta
        versión» la recupera.
      </p>`;if(a==="cambiar_campos"){let n=Wm(e.body);return n?t`<${bn} rows=${cn(n,o?.frontmatter)} caption="Cambios de campos propuestos" />
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Al aprobarla se aplican sobre la versión de la entrada de ese momento, con las mismas reglas que al editarla.</p>`:t`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">La propuesta no trae los cambios de campos: el servidor no podrá aplicarla.</p>`}if(a==="retirar"||a==="reactivar"){let n=a==="retirar",i=r.reemplazo;return t`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
        <${ke}
          items=${[...o?[{label:"Estado actual",value:ve("estado",o.frontmatter.estado)}]:[],{label:"Estado nuevo",value:n?"obsoleto":"vigente"},...n?[{label:"La reemplaza",value:typeof i=="string"?t`<${Ne} id=${i} />`:"Ninguna entrada"}]:[]]}
        />
      </div>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
        ${n?"Al aprobarla, la entrada sale de las búsquedas y de las listas; quien la pida por su ID lee cuál la reemplaza, y esa la nombra en «Reemplaza a».":"Al aprobarla, la entrada vuelve a las búsquedas y a las listas, y la que la reemplazaba deja de nombrarla."}
      </p>`}if(a==="marcar_restringida"){let n=r.cumplimiento_propuesto,i=s=>Array.isArray(s)&&s.length?yr.filter(l=>s.includes(l.name)).map(l=>l.label).join(", "):"Ninguna";return t`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${ke}
        items=${[...o?[{label:"Confidencialidad actual",value:ve("confidencialidad",o.frontmatter.confidencialidad)}]:[],{label:"Confidencialidad nueva",value:ve("confidencialidad",r.confidencialidad_propuesta)},...o&&Array.isArray(n)?[{label:"Banderas actuales",value:i(dn(o.frontmatter).cumplimiento)}]:[],...Array.isArray(n)?[{label:"Banderas nuevas",value:i(n)}]:[]]}
      />
    </div>`}return t`<pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${Ms(e,"Cambio propuesto")||"—"}</pre>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Una propuesta de este tipo, de antes, no se aplica sola: aprobarla deja constancia de la decisión.</p>`}function E$({proposal:e,target:o}){let{frontmatter:r}=e,a=Ms(e,"Resolución"),n=r.estado_propuesta==="pendiente",i=t`—`;return typeof r.entrada=="string"?i=t`<${Ne} id=${r.entrada} />`:r.tipo_cambio==="crear"&&(i=t`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${n?"Se crea al aprobarla":"No se creó"}</span>`),t`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${ke}
        items=${[{label:"Cambio",value:nr(r.tipo_cambio)},{label:"Estado",value:t`<${Rn} value=${r.estado_propuesta} />`},{label:"Entrada",value:i},{label:"Solicitante",value:ve("solicitante",r.solicitante)},{label:"Creada",value:ve("creado",r.creado)},...r.revisado_por?[{label:"Revisada por",value:ve("revisado_por",r.revisado_por)},{label:"Fecha de la revisión",value:ve("fecha_revision",r.fecha_revision)}]:[]]}
      />
    </div>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="propuesta-motivo">
      <${D} level=${2} id="propuesta-motivo">Motivo<//>
      <pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${Ms(e,"Motivo")||"—"}</pre>
    </section>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="propuesta-cambio">
      <${D} level=${2} id="propuesta-cambio">Cambio propuesto<//>
      <${E0} proposal=${e} target=${n?o:void 0} />
    </section>
    ${a?t`<section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="propuesta-resolucion">
            <${D} level=${2} id="propuesta-resolucion">Resolución<//>
            <pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${a}</pre>
          </section>`:null}`}function S$({draftKey:e,busy:o,warning:r,onDecide:a}){let[n,i]=Pe(e,""),[s,l]=b(""),p=Ce(),c=d=>{if(o)return;let u=Zm(n);l(u??""),u?p("revision-comentario"):a(d,n.trim())};return t`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="revision-titulo">
    <${D} level=${2} id="revision-titulo">Decisión<//>
    ${r?t`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">${r}</p>`:null}
    <${x} id="revision-comentario" label="Comentario" hint="Queda escrito en la propuesta, con su decisión." error=${s}>
      <${ne}
        id="revision-comentario"
        value=${n}
        onInput=${d=>{i(d),l("")}}
        rows=${3}
        maxLength=${sn}
        invalid=${!!s}
        describedBy=${["revision-comentario-hint",s?"revision-comentario-error":""].filter(Boolean).join(" ")}
        required
      />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} busy=${o} onClick=${()=>c("aprobar")}>Aprobar<//>
      <${_} variant="danger" disabled=${o} onClick=${()=>c("rechazar")}>Rechazar<//>
    </div>
  </section>`}var S0="El contenido de la entrada cambió desde la propuesta: actualícela antes de aprobarla.";function C$({params:e}){let o=e.id??"",r=He.test(o),a=be(),n=R(r?`/proposals/${o}`:null),i=n.data,s=typeof i?.frontmatter.entrada=="string"?i.frontmatter.entrada:"",l=R(He.test(s)?`/entries/${s}`:null),[p,c]=b(null),d=X(async(k,C)=>{let y;try{y=await q.post(`/proposals/${o}/review`,{decision:k,comentario:C})}catch(L){throw L instanceof fe&&L.code==="VERSION_CONFLICT"&&n.reload(),L}return j(y.falta?{kind:"ok",title:"Aprobada 1 de 2",detail:"Es un cambio delicado: se aplica con la aprobación de otra persona."}:{kind:"ok",title:k==="aprobar"?"Propuesta aprobada":"Propuesta rechazada",detail:`Commit ${$e(y.commit)}`}),n.reload(),l.reload(),!0}),u=X(async()=>{let k=await q.post(`/proposals/${o}/refresh`);j(k.sin_cambios?{kind:"ok",title:"La propuesta ya estaba al día"}:{kind:"ok",title:"Propuesta actualizada",detail:`Revise el cambio sobre la versión actual. Commit ${$e(k.commit)}`}),n.reload(),l.reload()}),[g,f]=b(!1),m=async()=>{if(!p)return;let k=await d.run(p.decision,p.comment);c(null),k&&f(!0)};if(W(()=>{!g||!i||i.frontmatter.estado_propuesta==="pendiente"||(f(!1),document.getElementById(no)?.focus())},[g,i]),!r)return t`<${J} title="Propuesta">
      <${Ie} title="No existe esa propuesta."><${H} to="/propuestas">Volver a Propuestas<//><//>
    <//>`;let v=n.loading&&!i?t`<${U} label="Cargando la propuesta" />`:null;if(i&&i.frontmatter.tipo!=="propuesta")v=t`<${Ie} title=${`${o} no es una propuesta.`}><${H} to=${`/entradas/${o}`}>Abrir la entrada<//><//>`;else if(i){let k=i.frontmatter.estado_propuesta==="pendiente",C=a?ls(i.frontmatter,a.user.user):!1,y=k&&Xm(i),L=y?t`<${k$}
          difference=${i.vigencia?.diferencia}
          canRefresh=${a?Jm(i.frontmatter,a.user):!1}
          busy=${u.busy}
          onRefresh=${u.run}
        />`:null,O=i.aprobaciones,M=xa({delicada:i.delicada===!0,aprobaciones:O,estado_propuesta:i.frontmatter.estado_propuesta}),F=a?Hm(O,a.user.user):!1,S=M?t`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
          <p class="font-semibold text-aviso">${M}</p>
          <p class="mt-0.5 text-nota">
            Es un cambio delicado: se aplica con dos aprobaciones de dos personas, y la segunda pide su sesión confirmada con el segundo factor.
            ${O?.length?` Aprobó ${O.map(B=>`${B.por} el ${B.fecha}`).join(", ")}; la segunda la da otro revisor del proyecto que no hizo la propuesta ni la aprobó.`:""}
          </p>
        </div>`:null,V=null;k&&F?V=t`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
        <p class="font-semibold text-aviso">Ya la aprobó</p>
        <p class="mt-0.5 text-nota">Usted dio la primera aprobación: la segunda la da otra persona. Puede rechazarla si cambió de opinión.</p>
      </div>`:k&&C?V=t`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
        <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Requiere otro revisor</p>
        <p class="mt-0.5 text-nota">
          Usted hizo esta propuesta, y nadie aprueba ni rechaza las suyas. Debe revisarla otra persona con rol de revisor o de administrador, que entra a
          este panel con su propio token.
        </p>
      </div>`:k&&(V=t`<${S$}
        draftKey=${`propuesta:${o}`}
        busy=${d.busy}
        warning=${y?S0:void 0}
        onDecide=${(B,Z)=>c({decision:B,comment:Z})}
      />`);let E=l.error&&k?t`<${T} ...${l.error} onRetry=${l.reload} />`:null,A=l.error&&!k?t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">La entrada ya no está en el vault.</p>`:null;v=t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota"><code>${i.id}</code></p>
      ${E}${A}${L}
      <${E$} proposal=${i} target=${l.data} />
      ${S}${V}`}let $=i?.frontmatter.tipo_cambio,w=p?.decision==="aprobar",h="La propuesta queda rechazada con su comentario; la entrada no cambia.";return w&&$==="crear"?h=`Se crea la entrada «${String(i?.frontmatter.titulo_propuesto??"")}» a nombre de quien la propuso, en el mismo commit, con su comentario.`:w&&$==="otro"?h="La propuesta queda aprobada con su comentario; una propuesta de este tipo, de antes, no cambia ninguna nota.":w&&(h=`Se aplica el cambio («${nr($)}») sobre ${s||"la entrada"} en el mismo commit, con su comentario.`),t`<${J} title=${i?String(i.frontmatter.titulo??o):o}>
    ${n.error?t`<${T} ...${n.error} onRetry=${n.reload} />`:null}
    ${v}
    <${ue}
      id="revisar"
      open=${p!==null}
      title=${w?"¿Aprobar la propuesta?":"¿Rechazar la propuesta?"}
      description=${h}
      confirmLabel=${w?"Aprobar":"Rechazar"}
      tone=${w?"primary":"danger"}
      busy=${d.busy}
      onConfirm=${m}
      onCancel=${()=>c(null)}
    />
  <//>`}function Tn({asignado:e,venceEl:o,vencido:r=!1,onReassign:a}){return t`<span class="grid content-start gap-1 min-w-0">
    <span>${e??"Sin asignar"}</span>
    ${o?t`<${K} tone=${r?"danger":"neutral"} dot=${r}>${r?"Venció el":"Vence el"} ${ce(o)}<//>`:null}
    ${a?t`<${_} variant="ghost" size="sm" onClick=${a}>Reasignar<//>`:null}
  </span>`}var C0=[{key:"propuesta",label:"Propuesta",render:e=>t`<${We} mark=${t`<${Ao} type=${"propuesta"} />`} to=${`/propuestas/${e.id}`} title=${e.titulo} id=${e.id} />`},{key:"cambio",label:"Cambio",nowrap:!0,render:e=>nr(e.tipo_cambio)},{key:"entrada",label:"Entrada",nowrap:!0,render:e=>e.entrada?t`<${Ne} id=${e.entrada} />`:e.titulo_propuesto?t`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.titulo_propuesto}</span>`:"—"},{key:"verificacion",label:"Verificación de la entrada",nowrap:!0,render:e=>e.verificacion_entrada?t`<${_o} value=${e.verificacion_entrada} />`:"—"},{key:"solicitante",label:"Solicitante",nowrap:!0,render:e=>{let o=$o(e.solicitante);return o?t`<${Ne} id=${o} />`:"—"}},{key:"estado",label:"Estado",nowrap:!0,render:e=>t`<${Rn} value=${e.estado_propuesta} />${xa(e)?t`<span class="block text-nota text-aviso">${xa(e)}</span>`:null}`},{key:"espera",label:"Espera",nowrap:!0,render:e=>e.dias_en_espera===void 0?"—":Y(e.dias_en_espera,"día","días")},{key:"actualizado",label:"Actualizada",nowrap:!0,render:e=>ce(e.actualizado)}];function A$({proposals:e,onReassign:o}){let r={key:"asignado",label:"Asignado",render:a=>a.estado_propuesta==="pendiente"?t`<${Tn} asignado=${a.asignado} venceEl=${a.vence_el} vencido=${a.vencido} onReassign=${o?()=>o(a):void 0} />`:"—"};return t`<${le}
    caption="Propuestas"
    columns=${[...C0,r]}
    rows=${e}
    rowKey=${a=>a.id}
    empty="No hay propuestas con esos filtros."
  />`}var Ln=50,A0=[{value:"pendiente",label:"Pendientes"},{value:"aprobada",label:"Aprobadas"},{value:"rechazada",label:"Rechazadas"},{value:"",label:"Todas"}];function R0(e,o){let r=new URLSearchParams({limit:String(Ln)});return o&&r.set("cursor",String(o)),e.estado&&r.set("estado",e.estado),e.proyecto&&r.set("project",e.proyecto),`/proposals?${r}`}function R$(){let[e,o]=Xe("propuestas",{filters:{estado:"pendiente",proyecto:""},offset:0}),{filters:r}=e,a=R(R0(r,e.offset));Io(a.data?.total,e.offset,Ln,p=>o({filters:r,offset:p}));let n=p=>o({filters:p,offset:0}),[i,s]=b(null),l=p=>s({ids:[p.id],project:p.id.split("-")[1]??"",kind:"revision",title:p.id});return t`<${J}
    help=${_e("/propuestas")} title="Propuestas">
    <div class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="group" aria-label="Filtrar las propuestas">
      <${x} id="propuestas-estado" label="Estado">
        <${z} id="propuestas-estado" value=${r.estado} onChange=${p=>n({...r,estado:p})} options=${A0} />
      <//>
      <${x} id="propuestas-proyecto" label="Proyecto">
        <${Me}
          id="propuestas-proyecto"
          value=${r.proyecto}
          onChange=${p=>n({...r,proyecto:p})}
          first="Todos"
        />
      <//>
    </div>
    ${a.error?t`<${T} ...${a.error} onRetry=${a.reload} />`:null}
    ${a.data?t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${Y(a.data.total,"propuesta","propuestas")}</p>
            <${A$} proposals=${a.data.propuestas} onReassign=${l} />
            ${a.data.total>Ln?t`<${uo}
                    offset=${e.offset}
                    limit=${Ln}
                    total=${a.data.total}
                    busy=${a.loading}
                    onChange=${p=>o({filters:r,offset:p})}
                  />`:null}`:a.loading?t`<${U} label="Cargando las propuestas" />`:null}
    <${Gr}
      target=${i}
      onDone=${()=>{s(null),a.reload()}}
      onCancel=${()=>s(null)}
    />
  <//>`}var P$=[{applies:"caliente",title:"Se aplican al guardar",detail:"El servidor las usa apenas se guardan, sin reiniciar."},{applies:"reinicio",title:"Se aplican al reiniciar",detail:"Quedan pendientes hasta «Reiniciar». Si el servidor no arranca con ellas, su supervisor vuelve a la configuración anterior y lo arranca con esa."},{applies:"instalacion",title:"Solo en la instalación",detail:"Se muestran y no se cambian desde el panel: cambiarlas equivale a tomar el servidor o a dejar a todos afuera."}],T0={archivo:"kb.config.json",omision:"Por omisión",entorno:"Variable de entorno"};function q$(e){return T0[e]??e}function zs(e){return e==null?"—":Array.isArray(e)?e.length?e.join(", "):"—":typeof e=="boolean"?e?"Sí":"No":String(e)}function D$(e){return e.aplica!=="instalacion"&&e.origen!=="entorno"}function I$(e){return e.valor===null||e.valor===void 0?"":Array.isArray(e.valor)?e.valor.join(`
`):String(e.valor)}function B$(e,o){let r=o.trim();if(!r)return{error:"Escriba un valor, o use «Volver al valor por omisión»."};switch(e){case"numero":return/^\d+$/.test(r)?{value:Number(r)}:{error:"Debe ser un número entero, sin puntos ni espacios."};case"decimal":{let a=Number(r.replace(",","."));return Number.isFinite(a)?{value:a}:{error:"Debe ser un número, como 0.2."}}case"lista":return{value:r.split(/[\n,]+/).map(a=>a.trim()).filter(Boolean)};case"booleano":return/^(si|sí|true)$/i.test(r)?{value:!0}:/^(no|false)$/i.test(r)?{value:!1}:{error:"Escriba sí o no."};case"fecha":return/^\d{4}-\d{2}-\d{2}$/.test(r)?{value:r}:{error:"Una fecha AAAA-MM-DD."};default:return{value:r}}}function O$(e,o=Date.now()){return Math.floor((Date.parse(e)-o)/864e5)}var T$=64*1024;function N$(e){if(/PRIVATE KEY-----/.test(e))return"El archivo trae una clave privada: elija solo el certificado.";if(!e.includes("-----BEGIN CERTIFICATE-----"))return"No es un certificado en PEM: debe empezar con -----BEGIN CERTIFICATE-----.";if(e.length>T$)return`Supera ${T$/1024} KB: elija solo el certificado con su cadena.`}var L0={pedido:"Pedido",caida:"Caída",configuracion_revertida:"Configuración revertida"};function M$(e){return L0[e]??e}var Fs=[{name:"db",label:"Contraseña de la base de cuentas",hint:"La del usuario de MySQL de las cuentas (la que hoy va en KB_DB_PASSWORD). El servidor se reinicia con ella."},{name:"respaldo",label:"Clave del respaldo",hint:"De 20 caracteres o más, con la que se cifra cada respaldo (KB_RESPALDO_CLAVE). Guárdela también fuera del servidor, y la anterior mientras haya respaldos hechos con ella: sin su clave, un respaldo no se abre."}],Pn=500,L$=20;function j$(e,o){if(!e.trim())return"Escriba el valor nuevo.";if(e.length>Pn)return`Supera ${Pn} caracteres.`;if(o==="respaldo"&&[...e.normalize("NFC")].length<L$)return`La clave del respaldo lleva ${L$} caracteres o más.`}async function z$(e,o={}){let r=o.intervalMs??2e3,a=o.timeoutMs??18e4,n=o.settleMs??5e3,i=o.sleep??(c=>new Promise(d=>setTimeout(d,c))),s=o.now??(()=>Date.now()),l=s(),p=!1;for(;s()-l<a;){await i(r);try{if(await e(),p||s()-l>=n)return!0}catch{p=!0}}return!1}function P0(e,o){let r=O$(e.vence,o),a=Ee(e.vence);return r<0?`Venció el ${a}`:`${a} (${r===0?"hoy":`en ${r} día(s)`})`}function F$({current:e,next:o,file:r,error:a,busy:n,now:i,onFile:s,onSubmit:l}){let p=d=>{d.preventDefault(),!n&&r&&l()};if(!e)return t`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="config-certificado">
      <${D} level=${2} id="config-certificado">Certificado TLS<//>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">El servidor no usa TLS: el certificado se configura al instalarlo (guía 1).</p>
    </section>`;let c=[{label:"Vence",value:P0(e,i)},{label:"Emitido para",value:e.sujeto},...o?[{label:"Al reiniciar",value:`Toma el certificado nuevo, que vence el ${Ee(o.vence)}`}]:[]];return t`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="config-certificado">
    <${D} level=${2} id="config-certificado">Certificado TLS<//>
    <${ke} items=${c} />
    <form class="group/stack grid gap-4 max-w-3xl @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${p} noValidate>
      <${Oo}
        id="config-certificado-archivo"
        label="Certificado nuevo"
        file=${r}
        onChange=${s}
        accept=".pem,.crt,.cer"
        hint="El que entrega TI para la clave privada instalada, en PEM y con su cadena. La clave privada no se envía: queda en la máquina del servidor."
        error=${a}
        disabled=${n}
      />
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${_} type="submit" variant="secondary" busy=${n} disabled=${!r}>Cambiar el certificado<//>
      </div>
    </form>
  </section>`}function q0({item:e,draft:o,error:r,busy:a,withoutPassword:n,onDraft:i,onSave:s,onDefault:l,onCancel:p}){let c=`config-${e.clave.replaceAll(".","-")}`,d=v=>{v.preventDefault(),a||s()},u=[`${c}-hint`,r?`${c}-error`:""].filter(Boolean).join(" "),g=e.tipo==="lista"?`${e.ayuda} Una por línea.`:e.ayuda,f=e.tipo==="numero"?"number":e.tipo==="fecha"?"date":"text",m=e.clave==="auth.personalTokensUntil"&&n!==void 0?t`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
          ${n===0?"Todas las personas activas tienen contraseña: desde esa fecha entran con OAuth.":`${n} persona(s) activa(s) no tienen contraseña: desde esa fecha no entran hasta tenerla (el administrador les da una temporal o un enlace).`}
        </p>`:null;return t`<form class="group/stack grid gap-4 max-w-3xl @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${d} noValidate aria-label=${`Cambiar ${e.clave}`}>
    ${m}
    <${x} id=${c} label=${`Valor nuevo de ${e.clave}`} hint=${g} error=${r}>
      ${e.tipo==="lista"?t`<${ne} id=${c} value=${o} onInput=${i} rows=${4} code invalid=${!!r} describedBy=${u} autofocus />`:t`<${I} id=${c} type=${f} value=${o} onInput=${i} invalid=${!!r} describedBy=${u} autofocus />`}
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${a}>Guardar<//>
      ${e.origen==="archivo"?t`<${_} variant="secondary" disabled=${a} onClick=${l}>Volver al valor por omisión<//>`:null}
      <${_} variant="ghost" disabled=${a} onClick=${p}>Cancelar<//>
    </div>
  </form>`}function U$({view:e,editing:o,draft:r,error:a,busy:n,onEdit:i,onDraft:s,onSave:l,onDefault:p,onCancel:c}){return t`${e.problema?t`<div class="group/banner-error px-3.5 py-2.5 rounded-lg bg-error-tenue" role="alert">
          <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">kb.config.json no pasa sus propias reglas</p>
          <p class="mt-0.5 text-nota">${e.problema}. Se muestran los valores con que corre el servidor; corrija el archivo en su máquina.</p>
        </div>`:null}
  ${P$.map(d=>{let u=e.claves.filter(f=>f.aplica===d.applies),g=`config-grupo-${d.applies}`;return t`<section key=${d.applies} class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby=${g}>
      <${D} level=${2} id=${g}>${d.title}<//>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${d.detail}</p>
      <div class="relative overflow-x-auto border rounded-xl border-linea/70 [background:linear-gradient(to_right,_var(--superficie)_30%,_transparent)_left_/_2.5rem_100%_no-repeat_local,_linear-gradient(to_left,_var(--superficie)_30%,_transparent)_right_/_2.5rem_100%_no-repeat_local,_radial-gradient(farthest-side_at_0_50%,_var(--tinta),_transparent)_left_/_0.7rem_100%_no-repeat_scroll,_radial-gradient(farthest-side_at_100%_50%,_var(--tinta),_transparent)_right_/_0.7rem_100%_no-repeat_scroll,_var(--superficie)] shadow-suave group-[&]/listing:border-0 group-[&]/listing:border-t group-[&]/listing:rounded-none group-[&]/listing:border-linea supports-[color:color-mix(in_lab,_red,_red)]:[background:linear-gradient(to_right,_var(--superficie)_30%,_transparent)_left_/_2.5rem_100%_no-repeat_local,_linear-gradient(to_left,_var(--superficie)_30%,_transparent)_right_/_2.5rem_100%_no-repeat_local,_radial-gradient(farthest-side_at_0_50%,_color-mix(in_srgb,_var(--tinta)_20%,_transparent),_transparent)_left_/_0.7rem_100%_no-repeat_scroll,_radial-gradient(farthest-side_at_100%_50%,_color-mix(in_srgb,_var(--tinta)_20%,_transparent),_transparent)_right_/_0.7rem_100%_no-repeat_scroll,_var(--superficie)] group-[&]/listing:shadow-none group-[[aria-busy=true]]/results:[cursor:progress] group-[[aria-busy=true]]/results:opacity-60">
        <table class="group/table w-full border-collapse [&_td]:h-11 [&_th]:px-2.5 [&_th]:first:pl-3.5 [&_th]:last:pr-3.5 [&_td]:px-2.5 [&_td]:first:pl-3.5 [&_td]:last:pr-3.5 [&_th]:py-2 [&_td]:py-1.5 [&_th]:border-b [&_th]:border-linea [&_td]:border-b [&_td]:border-linea [&_tbody_tr:last-child_td]:border-b-0 [&_th]:bg-hundido [&_tbody_tr]:hover:bg-accion-tenue/55 [&_th]:text-left [&_td]:text-left [&_th]:text-nota [&_th]:font-semibold [&_th]:whitespace-nowrap [&_th]:text-suave [&_th]:align-middle [&_td]:align-middle [&_tbody_tr]:transition-colors">
          <thead>
            <tr>
              <th scope="col">Clave</th>
              <th scope="col">Valor</th>
              <th scope="col">De dónde viene</th>
              <th scope="col"><span class="sr-only">Acción</span></th>
            </tr>
          </thead>
          <tbody>
            ${u.map(f=>t`<tr key=${f.clave}>
                  <td>
                    <code>${f.clave}</code>
                    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${f.ayuda}</p>
                  </td>
                  <td>
                    ${zs(f.valor)}
                    ${f.en_uso!==void 0?t`<p><${K} tone="warn" dot>Pendiente de reinicio<//> <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">en uso: ${zs(f.en_uso)}</span></p>`:null}
                  </td>
                  <td class="whitespace-nowrap">${q$(f.origen)}</td>
                  <td class="whitespace-nowrap">
                    ${D$(f)&&o!==f.clave?t`<${_} variant="secondary" size="sm" disabled=${n} onClick=${()=>i(f.clave)}>Cambiar<//>`:null}
                  </td>
                </tr>
                ${o===f.clave?t`<tr key=${`${f.clave}-form`}>
                        <td colspan="4">
                          <${q0}
                            item=${f}
                            draft=${r}
                            error=${a}
                            busy=${n}
                            withoutPassword=${e.sin_contrasena}
                            onDraft=${s}
                            onSave=${l}
                            onDefault=${p}
                            onCancel=${c}
                          />
                        </td>
                      </tr>`:null}`)}
          </tbody>
        </table>
      </div>
    </section>`})}`}function V$({field:e,value:o,error:r,busy:a,disabled:n,onInput:i,onSubmit:s}){let l=`secreto-${e.name}`;return t`<form class="grid gap-4 max-w-3xl pt-4 border-t border-linea @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${c=>{c.preventDefault(),!a&&!n&&s()}} noValidate>
    <${x} id=${l} label=${e.label} hint=${e.hint} error=${r}>
      <${I}
        id=${l}
        type="password"
        value=${o}
        onInput=${i}
        maxLength=${Pn}
        autocomplete="new-password"
        invalid=${!!r}
        describedBy=${[`${l}-hint`,r?`${l}-error`:""].filter(Boolean).join(" ")}
        disabled=${n}
      />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" variant="secondary" busy=${a} disabled=${n}>Reemplazar y reiniciar<//>
    </div>
  </form>`}function D0(e){if(!e)return"—";if(e.problema!==void 0)return`kb-mcp ${e.kb_mcp}, sin commit que mostrar (${e.problema})`;let o=e.rama?`rama ${e.rama}`:"sin rama",r=e.sin_confirmar?`; ${e.sin_confirmar} archivo(s) sin confirmar en su carpeta`:"";return`kb-mcp ${e.kb_mcp}, commit ${$e(e.commit??"")} (${o})${r}`}function H$({view:e}){let o=[{label:"En marcha desde",value:e.desde?ee(e.desde):"—"},{label:"Código",value:D0(e.codigo)},{label:"Proceso",value:String(e.pid)},{label:"Memoria",value:`${e.memoria_mb} MB`},{label:"Supervisor",value:e.supervisado?`Sí${e.supervisor_desde?`, desde ${ee(e.supervisor_desde)}`:""}: si el servidor se cae, lo vuelve a arrancar`:"No: este servidor se lanzó a mano"}];return t`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none"><${ke} items=${o} /></div>
    <section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="servidor-reinicios">
      <${D} level=${2} id="servidor-reinicios">Reinicios de los últimos 7 días<//>
      ${e.reinicios.length?t`<div class="relative overflow-x-auto border rounded-xl border-linea/70 [background:linear-gradient(to_right,_var(--superficie)_30%,_transparent)_left_/_2.5rem_100%_no-repeat_local,_linear-gradient(to_left,_var(--superficie)_30%,_transparent)_right_/_2.5rem_100%_no-repeat_local,_radial-gradient(farthest-side_at_0_50%,_var(--tinta),_transparent)_left_/_0.7rem_100%_no-repeat_scroll,_radial-gradient(farthest-side_at_100%_50%,_var(--tinta),_transparent)_right_/_0.7rem_100%_no-repeat_scroll,_var(--superficie)] shadow-suave group-[&]/listing:border-0 group-[&]/listing:border-t group-[&]/listing:rounded-none group-[&]/listing:border-linea supports-[color:color-mix(in_lab,_red,_red)]:[background:linear-gradient(to_right,_var(--superficie)_30%,_transparent)_left_/_2.5rem_100%_no-repeat_local,_linear-gradient(to_left,_var(--superficie)_30%,_transparent)_right_/_2.5rem_100%_no-repeat_local,_radial-gradient(farthest-side_at_0_50%,_color-mix(in_srgb,_var(--tinta)_20%,_transparent),_transparent)_left_/_0.7rem_100%_no-repeat_scroll,_radial-gradient(farthest-side_at_100%_50%,_color-mix(in_srgb,_var(--tinta)_20%,_transparent),_transparent)_right_/_0.7rem_100%_no-repeat_scroll,_var(--superficie)] group-[&]/listing:shadow-none group-[[aria-busy=true]]/results:[cursor:progress] group-[[aria-busy=true]]/results:opacity-60">
              <table class="group/table w-full border-collapse [&_td]:h-11 [&_th]:px-2.5 [&_th]:first:pl-3.5 [&_th]:last:pr-3.5 [&_td]:px-2.5 [&_td]:first:pl-3.5 [&_td]:last:pr-3.5 [&_th]:py-2 [&_td]:py-1.5 [&_th]:border-b [&_th]:border-linea [&_td]:border-b [&_td]:border-linea [&_tbody_tr:last-child_td]:border-b-0 [&_th]:bg-hundido [&_tbody_tr]:hover:bg-accion-tenue/55 [&_th]:text-left [&_td]:text-left [&_th]:text-nota [&_th]:font-semibold [&_th]:whitespace-nowrap [&_th]:text-suave [&_th]:align-middle [&_td]:align-middle [&_tbody_tr]:transition-colors">
                <thead>
                  <tr>
                    <th scope="col">Cuándo</th>
                    <th scope="col">Causa</th>
                    <th scope="col">Detalle</th>
                  </tr>
                </thead>
                <tbody>
                  ${[...e.reinicios].reverse().map((r,a)=>t`<tr key=${a}>
                      <td class="whitespace-nowrap">${ee(r.en)}</td>
                      <td class="whitespace-nowrap">${M$(r.causa)}</td>
                      <td>${r.detalle??"—"}</td>
                    </tr>`)}
                </tbody>
              </table>
            </div>`:t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.supervisado?"Ninguno.":"Sin supervisor no se anotan."}</p>`}
    </section>
    <section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="servidor-registro">
      <${D} level=${2} id="servidor-registro">Últimas líneas del registro<//>
      ${e.registro.length?t`<pre class="max-h-80 m-0 p-3.5 wrap-anywhere overflow-y-auto border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap" tabindex="0">${e.registro.join(`
`)}</pre>`:t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.supervisado?"Todavía no hay líneas.":"Sin supervisor, el registro es la consola donde se lanzó."}</p>`}
    </section>`}function G$({report:e,syncing:o,reloading:r,onSync:a,onReload:n,disabled:i=!1}){return t`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="servidor-vault">
    <${D} level=${2} id="servidor-vault">Vault<//>
    <${ke}
      items=${[{label:"Carpeta del vault",value:t`<code class="wrap-anywhere">${e.vault_dir}</code>`},{label:"Commit servido",value:t`<code class="wrap-anywhere">${e.served_commit}</code>`},...e.codigo?[{label:"Carpeta del código",value:t`<code class="wrap-anywhere">${e.codigo.carpeta}</code>`}]:[],{label:"Última revisión de ediciones",value:ee(e.ultima_sincronizacion)}]}
    />
    <div class="grid items-center gap-x-3 gap-y-2 text-nota [grid-template-columns:max-content_minmax(0,_1fr)]">
      <${_} variant="secondary" busy=${o} disabled=${i||r} onClick=${a}>Sincronizar<//>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Confirma ya las ediciones hechas en el servidor (Obsidian), sin esperar el período de calma.</p>
      <${_} variant="secondary" busy=${r} disabled=${i||o} onClick=${n}>Recargar<//>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Vuelve a leer todos los archivos del vault, como al reiniciar el servidor.</p>
    </div>
  </section>`}var K$=5e3;function Q$(e){let o=`conserva los ${e.conservar} más nuevos`;return e.hora?`Todos los días a las ${e.hora}; ${o}`:`Sin programar: el servidor no respalda solo (${o})`}function W$(e,o){let r={};e.trim()&&!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(e.trim())&&(r.hora="Una hora HH:MM, como 13:00.");let a=Number(o);return(!/^\d+$/.test(o.trim())||a<1||a>365)&&(r.conservar="Un número de 1 a 365."),r}function Y$(e,o){return{hora:e.trim()||null,conservar:Number(o)}}function Us(e){return e.resultado==="fallo"?`Falló: ${e.motivo??"sin motivo"}`:e.avisos?.length?`Correcto, con avisos: ${e.avisos.join("; ")}`:"Correcto"}function X$(e){if(!e)return"Sin probar";if(e.resultado==="fallo")return`Falló el ${ee(e.en)}: ${e.problemas.join("; ")}`;let o=e.hallazgos?.length?`; el vault trae ${e.hallazgos.join(", ")} (como en Salud)`:"",r=e.avisos?.length?`; ${e.avisos.join("; ")}`:"";return`Correcta el ${ee(e.en)}: ${e.notas??0} notas, ${e.commits??0} commits${o}${r}`}function J$(e){return e.clave_cargada&&!e.clave_corta&&!e.en_curso}function Z$(e){return e.clave_cargada?e.clave_corta?"La clave es demasiado corta: no se respalda":"Siempre, con la clave del respaldo":"Falta la clave: no se respalda"}function eb(e){return e.tamano===void 0?"—":bo(e.tamano)}function ob(e,o){return o.resultado==="ok"&&e.clave_cargada&&!e.en_curso}function rb({view:e,hour:o,kept:r,errors:a,busy:n,onHour:i,onKept:s,onSchedule:l,onStart:p,onTest:c}){let d=e.respaldos[0],u=e.en_curso,g=$=>{$.preventDefault(),n.schedule||l()},f=[{label:"Último respaldo",value:d?`${ee(d.en)}: ${Us(d)}`:"Ninguno todavía"},{label:"Programación",value:Q$(e.programacion)},{label:"Carpeta",value:e.destino},{label:"Cifrado",value:Z$(e)},{label:"Huella de descifrar.mjs (sha256)",value:t`<code class="wrap-anywhere">${e.descifrador_sha256}</code>`}],m="respaldo-hora",v="respaldo-conservar";return t`${e.clave_cargada?null:t`<div class="group/banner-error px-3.5 py-2.5 rounded-lg bg-error-tenue" role="alert">
          <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Falta la clave del respaldo</p>
          <p class="mt-0.5 text-nota">
            El respaldo va siempre cifrado: sin la clave no se respalda. Cárguela en la pestaña «Estado», en «Secretos de arranque»; el servidor se
            reinicia con ella. Guárdela también fuera del servidor: sin ella, un respaldo no se abre.
          </p>
        </div>`}
    ${e.clave_corta?t`<div class="group/banner-error px-3.5 py-2.5 rounded-lg bg-error-tenue" role="alert">
            <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">La clave del respaldo es demasiado corta</p>
            <p class="mt-0.5 text-nota">
              Con menos de 20 caracteres no se respalda. Cámbiela en la pestaña «Estado», en «Secretos de arranque», y conserve la anterior: abre los
              respaldos ya hechos.
            </p>
          </div>`:null}
    ${e.aviso_destino?t`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">${e.aviso_destino}</p>`:null}
    ${u?t`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status">
            <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">${u.tipo==="respaldo"?"Respaldando":"Probando la restauración"}</p>
            <p class="mt-0.5 text-nota">Desde ${ee(u.desde)}. La página se actualiza sola.</p>
          </div>`:null}
    <div class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${ke} items=${f} />
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
        Guarde la huella junto con la clave, fuera de este servidor. Antes de usar el <code>descifrar.mjs</code> de un respaldo en otra máquina, compare
        su huella con esta: si no coincide, no lo ejecute.
      </p>
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${_} busy=${n.start||u?.tipo==="respaldo"} disabled=${!J$(e)} onClick=${p}>Respaldar ahora<//>
      </div>
    </div>
    <section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="respaldo-programacion">
      <${D} level=${2} id="respaldo-programacion">Programación<//>
      <form class="grid gap-4 max-w-3xl @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${g} noValidate>
        <${x} id=${m} label="Hora del respaldo diario" hint="La del servidor. Vacía, el servidor no respalda solo." error=${a.hora}>
          <${I}
            id=${m}
            type="time"
            value=${o}
            onInput=${i}
            invalid=${!!a.hora}
            describedBy=${[`${m}-hint`,a.hora?`${m}-error`:""].filter(Boolean).join(" ")}
          />
        <//>
        <${x} id=${v} label="Respaldos a conservar" hint="De 1 a 365; los más viejos se borran." error=${a.conservar}>
          <${I}
            id=${v}
            type="number"
            min="1"
            max="365"
            value=${r}
            onInput=${s}
            invalid=${!!a.conservar}
            describedBy=${[`${v}-hint`,a.conservar?`${v}-error`:""].filter(Boolean).join(" ")}
          />
        <//>
        <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} type="submit" variant="secondary" busy=${n.schedule}>Programar<//></div>
      </form>
    </section>
    <section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="respaldo-lista">
      <${D} level=${2} id="respaldo-lista">Respaldos<//>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
        «Probar la restauración» restaura el respaldo en una carpeta temporal, valida el vault y la cadena de auditoría, y borra la carpeta. Pruebe uno
        por mes.
      </p>
      ${e.respaldos.length?t`<div class="relative overflow-x-auto border rounded-xl border-linea/70 [background:linear-gradient(to_right,_var(--superficie)_30%,_transparent)_left_/_2.5rem_100%_no-repeat_local,_linear-gradient(to_left,_var(--superficie)_30%,_transparent)_right_/_2.5rem_100%_no-repeat_local,_radial-gradient(farthest-side_at_0_50%,_var(--tinta),_transparent)_left_/_0.7rem_100%_no-repeat_scroll,_radial-gradient(farthest-side_at_100%_50%,_var(--tinta),_transparent)_right_/_0.7rem_100%_no-repeat_scroll,_var(--superficie)] shadow-suave group-[&]/listing:border-0 group-[&]/listing:border-t group-[&]/listing:rounded-none group-[&]/listing:border-linea supports-[color:color-mix(in_lab,_red,_red)]:[background:linear-gradient(to_right,_var(--superficie)_30%,_transparent)_left_/_2.5rem_100%_no-repeat_local,_linear-gradient(to_left,_var(--superficie)_30%,_transparent)_right_/_2.5rem_100%_no-repeat_local,_radial-gradient(farthest-side_at_0_50%,_color-mix(in_srgb,_var(--tinta)_20%,_transparent),_transparent)_left_/_0.7rem_100%_no-repeat_scroll,_radial-gradient(farthest-side_at_100%_50%,_color-mix(in_srgb,_var(--tinta)_20%,_transparent),_transparent)_right_/_0.7rem_100%_no-repeat_scroll,_var(--superficie)] group-[&]/listing:shadow-none group-[[aria-busy=true]]/results:[cursor:progress] group-[[aria-busy=true]]/results:opacity-60">
              <table class="group/table w-full border-collapse [&_td]:h-11 [&_th]:px-2.5 [&_th]:first:pl-3.5 [&_th]:last:pr-3.5 [&_td]:px-2.5 [&_td]:first:pl-3.5 [&_td]:last:pr-3.5 [&_th]:py-2 [&_td]:py-1.5 [&_th]:border-b [&_th]:border-linea [&_td]:border-b [&_td]:border-linea [&_tbody_tr:last-child_td]:border-b-0 [&_th]:bg-hundido [&_tbody_tr]:hover:bg-accion-tenue/55 [&_th]:text-left [&_td]:text-left [&_th]:text-nota [&_th]:font-semibold [&_th]:whitespace-nowrap [&_th]:text-suave [&_th]:align-middle [&_td]:align-middle [&_tbody_tr]:transition-colors">
                <thead>
                  <tr>
                    <th scope="col">Cuándo</th>
                    <th scope="col">Resultado</th>
                    <th scope="col">Tamaño</th>
                    <th scope="col">Duración</th>
                    <th scope="col">Prueba de restauración</th>
                    <th scope="col"><span class="sr-only">Acción</span></th>
                  </tr>
                </thead>
                <tbody>
                  ${e.respaldos.map($=>t`<tr key=${$.id}>
                      <td class="whitespace-nowrap">${ee($.en)}<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${$.origen==="programado"?"Programado":`Pedido por ${$.por}`}</p></td>
                      <td>
                        <${K} tone=${$.resultado==="ok"?"ok":"danger"} dot>${$.resultado==="ok"?"Correcto":"Falló"}<//>
                        ${$.resultado==="ok"&&!$.avisos?.length?null:t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${Us($)}</p>`}
                      </td>
                      <td class="whitespace-nowrap">${eb($)}</td>
                      <td class="whitespace-nowrap">${$.duracion_s} s</td>
                      <td>${X$($.prueba)}</td>
                      <td class="whitespace-nowrap">
                        ${$.resultado==="ok"?t`<${_}
                                variant="secondary"
                                size="sm"
                                busy=${u?.tipo==="prueba"&&u.id===$.id}
                                disabled=${!ob(e,$)||n.test}
                                onClick=${()=>c($.id)}
                                >Probar la restauración<//
                              >`:null}
                      </td>
                    </tr>`)}
                </tbody>
              </table>
            </div>`:t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Todavía no hay respaldos hechos por el servidor.</p>`}
    </section>`}function ab(){let e=R("/backups"),o=e.data,[r,a]=b(null),[n,i]=b(null),[s,l]=b({});ir(!!o?.en_curso,e.reload,K$);let p=r??o?.programacion.hora??"",c=n??String(o?.programacion.conservar??""),d=X(async()=>{await q.post("/backups"),j({kind:"ok",title:"Respaldo en curso",detail:"Aparece en la lista cuando termina."}),e.reload()}),u=X(async $=>{await q.post(`/backups/${encodeURIComponent($)}/test`),j({kind:"ok",title:"Prueba de restauración en curso",detail:"El resultado aparece en la fila del respaldo."}),e.reload()}),g=Se(async()=>{await q.put("/backups/schedule",Y$(p,c)),a(null),i(null),j({kind:"ok",title:"Programación guardada",detail:"El servidor la usa desde ahora."}),e.reload()}),f=()=>{let $=W$(p,c);l($),!$.hora&&!$.conservar&&g.submit()},m=g.failure,v={hora:s.hora??m?.fields["backup.time"],conservar:s.conservar??m?.fields["backup.keep"]??(m&&!m.fields["backup.time"]?m.error.detail:void 0)};return e.error&&!o?t`<${T} ...${e.error} onRetry=${e.reload} />`:o?t`<${rb}
    view=${o}
    hour=${p}
    kept=${c}
    errors=${v}
    busy=${{start:d.busy,schedule:g.busy,test:u.busy}}
    onHour=${$=>{a($),l(w=>({...w,hora:void 0}))}}
    onKept=${$=>{i($),l(w=>({...w,conservar:void 0}))}}
    onSchedule=${f}
    onStart=${()=>{d.run()}}
    onTest=${$=>{u.run($)}}
  />`:t`<${U} label="Cargando los respaldos" />`}var tb=[{key:"estado",label:"Estado"},{key:"configuracion",label:"Configuración"},{key:"respaldo",label:"Respaldo"}];function nb({params:e={}}){let[o,r]=b(tb.some(oe=>oe.key===e.pestana)?e.pestana??"estado":"estado"),a=R("/server"),n=R(o==="configuracion"?"/server/config":null),i=R(o==="estado"?"/status":null),s=Vt(i.reload),l=a.data,[p,c]=b(null),[d,u]=b(!1),[g,f]=b({}),[m,v]=b({}),[$,w]=b(null),[h,k]=b(""),[C,y]=b(void 0),[L,O]=b(null),[M,F]=b(void 0),S=async()=>{u(!0);let oe=await z$(()=>q.get("/me"));u(!1),j(oe?{kind:"ok",title:"El servidor volvió",detail:"Arrancó otra vez, con el constructor de grafos."}:{kind:"error",title:"El servidor no volvió en 3 minutos",detail:"Mire las últimas líneas del registro en esta página cuando responda, o servidor.log en la máquina."}),a.reload(),n.reload()},V=X(async()=>{await q.post("/server/restart"),S()}),E=X(async oe=>{await q.put(`/server/secrets/${oe}`,{valor:g[oe]??""}),f(he=>({...he,[oe]:""})),S()}),A=Se(async(oe,he)=>{let ao=await q.put("/server/config",{cambios:{[oe]:he}});return w(null),j(ao.aplicadas.length?{kind:"ok",title:"Configuración guardada",detail:`${oe}: el servidor ya la usa.`}:{kind:"ok",title:"Configuración guardada",detail:`${oe}: se aplica al reiniciar el servidor.`}),n.reload(),ao}),B=Se(async oe=>{let he=await q.put("/server/config/certificate",{certificado:oe});return O(null),j({kind:"ok",title:"Certificado guardado",detail:`Vence el ${Ee(he.vence)}; el servidor lo toma al reiniciar.`}),n.reload(),he}),Z=async()=>{let oe=p;c(null),oe==="reiniciar"?await V.run():oe&&await E.run(oe)},te=oe=>{let he=j$(g[oe]??"",oe);v(ao=>({...ao,[oe]:he})),he||c(oe)},G=oe=>{let he=n.data?.claves.find(ao=>ao.clave===oe);he&&(w(oe),k(I$(he)),y(void 0),A.clear())},de=()=>{let oe=n.data?.claves.find(ao=>ao.clave===$);if(!oe)return;let he=B$(oe.tipo,h);y(he.error),he.error===void 0&&A.submit(oe.clave,he.value)},ie=()=>{y(void 0),$&&A.submit($,null)},pe=async()=>{if(!L)return;let oe=await L.text(),he=N$(oe);F(he),he||await B.submit(oe)},P=C??(A.failure&&$?A.failure.fields[$]??A.failure.error.detail:void 0),re=B.failure,ye=M??(re?re.fields.certificado??re.error.detail:void 0),Ae=!l?.supervisado,Re=Fs.find(oe=>oe.name===p),Ve=a.loading&&!l?t`<${U} label="Cargando el servidor" />`:null;l&&(Ve=t`${Ae?t`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
            <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Este servidor se lanzó a mano</p>
            <p class="mt-0.5 text-nota">
              Sin su supervisor no se reinicia ni guarda secretos desde aquí: se apaga y se lanza en la consola de la máquina. Para que arranque con la
              máquina y se reinicie desde el panel, instálelo una vez con scripts\\instalar-servidor.ps1 (guía 1).
            </p>
          </div>`:null}
      ${l.aviso?t`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">${l.aviso}</p>`:null}
      <${H$} view=${l} />
      ${i.error?t`<${T} ...${i.error} onRetry=${i.reload} />`:null}
      ${i.data?t`<${G$}
              report=${i.data}
              syncing=${s.sync.busy}
              reloading=${s.reload.busy}
              onSync=${s.sync.run}
              onReload=${s.reload.run}
              disabled=${d}
            />`:null}
      <section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="servidor-secretos">
        <${D} level=${2} id="servidor-secretos">Secretos de arranque<//>
        <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Se reemplazan, nunca se leen: el supervisor los guarda sellados para su cuenta de Windows y reinicia el servidor con ellos.</p>
        ${Fs.map(oe=>t`<${V$}
            key=${oe.name}
            field=${oe}
            value=${g[oe.name]??""}
            error=${m[oe.name]}
            busy=${E.busy}
            disabled=${Ae||d}
            onInput=${he=>{f(ao=>({...ao,[oe.name]:he})),v(ao=>({...ao,[oe.name]:void 0}))}}
            onSubmit=${()=>te(oe.name)}
          />`)}
      </section>`);let Ke=n.data,Eo=Ke?.pendiente_de_reinicio??[],ro=n.loading&&!Ke?t`<${U} label="Cargando la configuración" />`:null;Ke&&(ro=t`${Eo.length?t`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status">
            <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">${Eo.length===1?"Un cambio espera un reinicio":`${Eo.length} cambios esperan un reinicio`}</p>
            <p class="mt-0.5 text-nota">
              ${Eo.join(", ")}. «Reiniciar» los aplica; si el servidor no arranca con ellos, su supervisor vuelve a la configuración anterior.
            </p>
          </div>`:null}
      <${F$}
        current=${Ke.certificado}
        next=${Ke.certificado_nuevo}
        file=${L}
        error=${ye}
        busy=${B.busy}
        now=${Date.now()}
        onFile=${oe=>{O(oe),F(void 0),B.clear()}}
        onSubmit=${()=>{pe()}}
      />
      <${U$}
        view=${Ke}
        editing=${$}
        draft=${h}
        error=${P}
        busy=${A.busy}
        onEdit=${G}
        onDraft=${oe=>{k(oe),y(void 0)}}
        onSave=${de}
        onDefault=${ie}
        onCancel=${()=>w(null)}
      />`);let N=t`<${_} variant="secondary" busy=${V.busy} disabled=${Ae||d} onClick=${()=>c("reiniciar")}>Reiniciar<//>
    <${_}
      variant="secondary"
      disabled=${d}
      onClick=${()=>{a.reload(),n.reload(),i.reload()}}
      >Actualizar<//
    >`,xe=o==="estado"?a.error:o==="configuracion"?n.error:null;return t`<${J}
    help=${_e("/servidor")}
    title="Servidor"
    description="Cómo corre el servidor, sus reinicios, los secretos con que arranca, su configuración y su respaldo. Su supervisor lo arranca con la máquina y lo vuelve a arrancar si se cae."
    actions=${l?N:null}
  >
    ${d?t`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status"><p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">El servidor está reiniciando</p><p class="mt-0.5 text-nota">La página vuelve sola cuando responda.</p></div>`:null}
    ${xe&&!d?t`<${T} ...${xe} onRetry=${o==="estado"?a.reload:n.reload} />`:null}
    <${io} id="servidor" label="Partes del servidor" tabs=${tb} current=${o} onChange=${r}>
      ${o==="estado"?Ve:o==="configuracion"?ro:t`<${ab} />`}
    <//>
    <${ue}
      id="servidor-confirmar"
      open=${p!==null}
      title=${p==="reiniciar"?"¿Reiniciar el servidor?":`¿Reemplazar «${Re?.label??""}»?`}
      description=${p==="reiniciar"?"El servidor se detiene en orden (termina la escritura en curso) y arranca otra vez, con el constructor de grafos y la configuración guardada. Durante ese minuto nadie entra.":"El supervisor guarda el valor nuevo y reinicia el servidor con él. Si es la contraseña de la base y está mal, el servidor no podrá abrir las cuentas."}
      confirmLabel=${p==="reiniciar"?"Reiniciar":"Reemplazar y reiniciar"}
      tone="danger"
      busy=${V.busy||E.busy}
      onConfirm=${Z}
      onCancel=${()=>c(null)}
    />
  <//>`}function ib({created:e,onDone:o}){let{usuario:r,enlace:a,vence:n,token:i}=e,s=!!(a&&i);return t`<div class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
    <${D} level=${2}>${r.service?`Token de la cuenta de servicio ${r.user}`:`Acceso de ${r.name}`}<//>
    <div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="alert">
      <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">${s?"El enlace y el token se muestran una sola vez":a?"Este enlace se muestra una sola vez":"Este token se muestra una sola vez"}</p>
      <p class="mt-0.5 text-nota">
        ${r.service?"Guárdelo en los secretos del script o de la integración continua, nunca en un repositorio. El servidor no lo guarda: si se pierde, hay que renovarlo.":`Entrégueselo a ${r.name} por un canal privado. El servidor no lo guarda: si se pierde, hay que emitir otro.`}
      </p>
    </div>
    ${a?t`<${po} id="enlace-primer-ingreso" label=${`Enlace de primer ingreso de ${r.user}`} value=${a} autofocus />
            <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
              Sirve una vez, hasta el ${ee(n)}: con él elige su contraseña. Si su rol lo exige, configura el segundo factor al entrar.
            </p>`:null}
    ${i?t`<${po} id="token-emitido" label=${`Token de ${r.user} (vence el ${Ee(r.expires)})`} value=${i} autofocus=${!a} />`:null}
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} onClick=${o}>Ya lo guardé<//>
    </div>
  </div>`}var lb=["telefono","cargo","area","responsable","vinculo","fin_acceso"],I0=/^[+\d][\d -]{6,19}$/;function Gs(e){let o=e.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase().split(/\s+/).map(r=>r.replace(/[^a-z0-9]/g,"")).filter(Boolean);return o.length<2?o[0]??"":`${o[0]?.[0]??""}${o.length>2?o.at(-2):o[1]}`}function sb(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase()}function db(e,{text:o,role:r,area:a=""}){let n=sb(o.trim());return e.filter(i=>(!r||i.role===r)&&(!a||i.datos?.area===a)&&sb(`${i.user} ${i.name} ${i.email}`).includes(n))}var Ks=/^[a-z0-9][a-z0-9._-]{0,38}[a-z0-9]$/,Vs=/[\u0000-\u001f<>]/,B0=/^[^\s<>@]+@[^\s<>@]+$/,cb=/^\d{4}-\d{2}-\d{2}$/,pb=864e5,sr=365,O0=new Set(["servidor","administrador","desconocido","scheduler","nuevo"]),Qs=["lector","contribuidor"],ub=[{value:"enlace",label:"Un enlace para elegir su contraseña (recomendado)"},{value:"enlace_y_token",label:"El enlace y además un token personal"},{value:"token",label:"Solo un token personal"}];function Pa(e){let o={telefono:"",cargo:"",area:"",responsable:"",vinculo:"interno",fin_acceso:"",solicitud:""};if(!e)return{usuario:"",nombre:"",email:"",rol:"",todos:!1,proyectos:[],dias:"180",vence:"",...o};let r=e.projects.includes("*"),a=e.datos??{};return{usuario:e.user,nombre:e.name,email:e.email,rol:e.role,todos:r,proyectos:r?[]:[...e.projects],dias:"180",vence:sa(e.expires),...o,...Object.fromEntries(lb.flatMap(n=>a[n]?[[n,a[n]]]:[]))}}function mb(e){return{today:sa(e.toISOString()),latest:sa(new Date(e.getTime()+sr*pb).toISOString())}}function Ws(e){let o=Number(e);return Number.isInteger(o)&&o>=1&&o<=sr?void 0:`Indique un número entero de días, de 1 a ${sr}.`}function N0(e,{initial:o,today:r,latest:a,self:n}){if(e.vence!==o.vence){if(!cb.test(e.vence)||Number.isNaN(Date.parse(e.vence)))return"Indique una fecha.";if(e.vence<r)return"La fecha ya pasó. Para quitarle el acceso, revoque el usuario.";if(e.vence>a)return`Elija una fecha dentro de los próximos ${sr} días.`;if(n&&e.vence<o.vence)return"No puede adelantar el vencimiento de su propio token: el panel dejaría de funcionar antes de lo previsto. Si necesita otro token, renuévelo."}}function fb(e,o){let r={};o.mode==="create"&&(Ks.test(e.usuario)?O0.has(e.usuario)&&(r.usuario=`«${e.usuario}» está reservado por el sistema: elija otro usuario.`):r.usuario="Use de 2 a 40 caracteres: minúsculas, números, punto, guion o guion bajo, con una letra o un número al principio y al final.");let a=e.nombre.trim();(a.length<3||a.length>120||Vs.test(a))&&(r.nombre="Escriba entre 3 y 120 caracteres, sin < ni >."),B0.test(e.email.trim())||(r.email="Escriba un correo válido, como jperez@empresa.com."),e.servicio||Object.assign(r,j0(e,o)),o.roles.includes(e.rol)?o.mode==="create"&&e.servicio&&!Qs.includes(e.rol)&&(r.rol="Una cuenta de servicio llega como mucho a contribuidor: un script no revisa ni administra."):r.rol="Elija un rol.",!e.todos&&e.proyectos.length===0&&(r.proyectos="Elija al menos un proyecto o marque «Todos los proyectos».");let n=o.mode==="create"?Ws(e.dias):N0(e,o);if(n)r[o.mode==="create"?"dias":"vence"]=n;else if(!r.fin_acceso&&M0(e)){let i=Math.ceil((Date.parse(`${e.fin_acceso}T23:59:59`)-Date.parse(`${o.today}T00:00:00`))/pb);o.mode==="create"&&Number(e.dias)>i&&(r.dias=`Su acceso termina antes: ponga ${i} días o menos.`),o.mode==="edit"&&e.vence!==o.initial.vence&&e.vence>e.fin_acceso&&(r.vence=`Trabaja hasta el ${e.fin_acceso}: elija esa fecha o una anterior.`)}return r}function M0(e){return!e.servicio&&(e.vinculo??"interno")!=="interno"&&cb.test(e.fin_acceso??"")}function j0(e,o){let r={},a=(e.telefono??"").trim();return a&&!I0.test(a)&&(r.telefono="Escriba solo números, espacios o guiones, como 099 555 0123."),Vs.test(e.cargo??"")&&(r.cargo="Escriba hasta 80 caracteres, sin < ni >."),Vs.test(e.solicitud??"")&&(r.solicitud="Escriba hasta 200 caracteres, sin < ni >."),(e.vinculo??"interno")!=="interno"&&(e.fin_acceso?e.fin_acceso!==o.initial.fin_acceso&&e.fin_acceso<o.today&&(r.fin_acceso="Esa fecha ya pasó."):r.fin_acceso="Indique hasta cuándo trabaja con la empresa: su acceso termina ese día."),r}function Hs(e){if(e.servicio)return{};let o=(e.vinculo??"interno")==="interno";return Object.fromEntries(lb.map(r=>[r,r==="fin_acceso"&&o?"":String(e[r]??(r==="vinculo"?"interno":"")).trim()]))}function gb(e){return e.todos?["*"]:e.proyectos}function $b(e){return{usuario:e.usuario,nombre:e.nombre.trim(),email:e.email.trim(),rol:e.rol,proyectos:gb(e),dias:Number(e.dias),...e.servicio?{servicio:!0}:e.entrega?{entrega:e.entrega}:{},...z0(e),...!e.servicio&&(e.solicitud??"").trim()?{solicitud:(e.solicitud??"").trim()}:{}}}function z0(e){let o=Object.entries(Hs(e)).filter(([r,a])=>a&&!(r==="vinculo"&&a==="interno"));return o.length?{datos:Object.fromEntries(o)}:{}}function bb(e,o){let r={},a=e.nombre.trim(),n=e.email.trim(),i=gb(e);a!==o.name&&(r.nombre=a),n!==o.email&&(r.email=n),e.rol!==o.role&&(r.rol=e.rol),[...i].sort().join(",")!==[...o.projects].sort().join(",")&&(r.proyectos=i),e.vence!==sa(o.expires)&&(r.vence=Ad(e.vence));let s=Hs(Pa(o)),l=Object.entries(Hs(e)).filter(([p,c])=>c!==s[p]);return!o.service&&l.length&&(r.datos=Object.fromEntries(l)),r}function qn({id:e,value:o,onChange:r,invalid:a=!1,describedBy:n}){let[i,s]=b(""),{options:l}=Yt(i,o),p=new Map(l.map(d=>[d.codigo,d.nombre])),c=l.filter(d=>!o.includes(d.codigo)).map(d=>({value:d.codigo,label:`${d.codigo} · ${d.nombre}`}));return t`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <${_t}
      id=${e}
      value=""
      options=${c}
      onChange=${d=>r([...o,d])}
      onText=${s}
      placeholder="Agregar un proyecto por nombre o código"
      invalid=${a}
      describedBy=${n}
    />
    ${o.length?t`<ul class="flex flex-wrap gap-1.5 p-0 list-none [&_li]:inline-flex [&_li]:items-center [&_li]:gap-1 [&_button]:inline-flex [&_button]:items-center [&_button]:justify-center [&_button]:w-5 [&_button]:h-5 [&_li]:py-0.5 [&_li]:pr-1 [&_li]:pl-2.5 [&_li]:rounded-full [&_button]:border-0 [&_button]:rounded-full [&_li]:bg-accion-tenue [&_button]:bg-transparent [&_button]:hover:bg-superficie [&_li]:text-nota [&_li]:text-accion-2 [&_button]:text-inherit" aria-label="Proyectos elegidos">
            ${o.map(d=>t`<li key=${d}>
                ${d}${p.has(d)?` · ${p.get(d)}`:""}
                <button type="button" aria-label=${`Quitar ${d}`} onClick=${()=>r(o.filter(u=>u!==d))}><${Le} name="cerrar" size=${12} /></button>
              </li>`)}
          </ul>`:null}
  </div>`}var F0=["nombre","usuario","email","telefono","cargo","fin_acceso","rol","proyectos","entrega","dias","vence","solicitud"],U0={lector:"Busca y lee.",contribuidor:"Además crea y completa entradas, sube documentos de sus proyectos y propone cambios.",revisor:"Además aprueba propuestas de otros y marca entradas verificadas.",admin:"Además gestiona usuarios, proyectos y este panel."},V0=[],H0={};function Dn({mode:e,initial:o,draftKey:r,roles:a,users:n=V0,areas:i,expires:s,self:l=!1,accounts:p=!1,busy:c,error:d,fieldErrors:u=H0,onSubmit:g,onCancel:f}){let[m,v]=Pe(r,o),[$,w]=b({}),h=Ce(),k=mb(new Date),C=s!==void 0&&Date.parse(s)<=Date.now();W(()=>{Object.keys(u).length&&w(G=>({...G,...u}))},[u]);function y(G,de){v(pe=>({...pe,[G]:de}));let ie=G==="todos"?"proyectos":G;w(pe=>pe[ie]?{...pe,[ie]:void 0}:pe)}function L(G){v(de=>({...de,servicio:G,dias:G?"":de.dias||"180"})),w(de=>({...de,rol:void 0,dias:void 0}))}let O=G=>{if(G.preventDefault(),c)return;let de=fb(m,{mode:e,roles:a,initial:o,self:l,...k});w(de);let ie=F0.find(pe=>de[pe]);ie?h(`user-${ie}`):g(m)},M=(G,de=!1)=>[de?`user-${G}-hint`:"",$[G]?`user-${G}-error`:""].filter(Boolean).join(" ")||void 0,F=G=>({id:`user-${G}`,value:String(m[G]??""),invalid:!!$[G],autocomplete:"off"}),S=e==="create"&&!!m.servicio,V=S?a.filter(G=>Qs.includes(G)):a,E=G=>{let de=e==="create"&&!S&&(m.usuario===""||m.usuario===Gs(m.nombre));y("nombre",G),de&&y("usuario",Gs(G))},A=G=>{let de=n.find(pe=>pe.user===G);if(!de)return;let ie=de.projects.includes("*");v(pe=>({...pe,rol:de.role,todos:ie,proyectos:ie?[]:[...de.projects]})),w(pe=>({...pe,rol:void 0,proyectos:void 0}))},B=C?`El token venció el ${ee(s)}. Para devolverle el acceso, renuévelo: se emite un token nuevo.`:`Ahora vence el ${ee(s)}. Si cambia la fecha, deja de funcionar al terminar ese día.`,Z=t`<${x}
    id="user-usuario"
    label="Usuario"
    hint=${S?"Un nombre que diga qué script es, como ci-indexador. No se puede cambiar después.":"Se propone desde el nombre; ajústelo a su usuario de red. No se puede cambiar después."}
    error=${$.usuario}
  >
    <${I} ...${F("usuario")} onInput=${G=>y("usuario",G.trim().toLowerCase())} maxLength=${40} describedBy=${M("usuario",!0)} required />
  <//>`,te=t`<${x} id="user-telefono" label="Teléfono (opcional)" hint="Para entregarle su acceso por un canal privado." error=${$.telefono}>
      <${I} ...${F("telefono")} onInput=${G=>y("telefono",G)} placeholder="099 555 0123" maxLength=${20} describedBy=${M("telefono",!0)} />
    <//>
    <${x} id="user-cargo" label="Cargo (opcional)" error=${$.cargo}>
      <${I} ...${F("cargo")} onInput=${G=>y("cargo",G)} maxLength=${80} describedBy=${M("cargo")} />
    <//>
    <${x} id="user-area" label="Área">
      <${z} id="user-area" value=${m.area} onChange=${G=>y("area",G)} options=${Zo(i,m.area)} />
    <//>
    <${x} id="user-responsable" label="Responde por su acceso" hint="Quien confirma cada cierto tiempo que todavía lo necesita.">
      <${z}
        id="user-responsable"
        value=${m.responsable}
        onChange=${G=>y("responsable",G)}
        options=${$r(n.filter(G=>G.user!==m.usuario),"Nadie todavía")}
        describedBy="user-responsable-hint"
      />
    <//>
    <${x} id="user-vinculo" label="Vínculo">
      <${z} id="user-vinculo" value=${m.vinculo} onChange=${G=>y("vinculo",G)} options=${Ht} />
    <//>
    ${m.vinculo!=="interno"?t`<${x} id="user-fin_acceso" label="Trabaja hasta" hint="Ese día su acceso termina, aunque el token dure más." error=${$.fin_acceso}>
            <${I}
              ...${F("fin_acceso")}
              type="date"
              min=${e==="create"?k.today:void 0}
              onInput=${G=>y("fin_acceso",G)}
              describedBy=${M("fin_acceso",!0)}
              required
            />
          <//>`:null}`;return t`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${O} noValidate>
    ${d?t`<${T} ...${d} />`:null}
    <section class="group/form-parte grid gap-3.5 pt-4 border-t border-linea first-of-type:pt-0 first-of-type:border-0" aria-labelledby="user-parte-persona">
      <${D} level=${2} id="user-parte-persona">${S?"La cuenta":"La persona"}<//>
      ${e==="create"&&p?t`<${we} id="user-servicio" checked=${S} onChange=${L} label="Es una cuenta de servicio: la usa un script o la integración continua, no una persona" />`:null}
      <div class="grid gap-4 @min-[34rem]:grid-cols-2">
        <${x} id="user-nombre" label="Nombre" error=${$.nombre}>
          <${I} ...${F("nombre")} onInput=${E} maxLength=${120} describedBy=${M("nombre")} required autofocus=${e==="create"} />
        <//>
        ${e==="create"?Z:null}
        <${x} id="user-email" label="Correo" error=${$.email}>
          <${I} ...${F("email")} type="email" onInput=${G=>y("email",G)} maxLength=${200} describedBy=${M("email")} required />
        <//>
        ${S?null:te}
      </div>
    </section>
    <section class="group/form-parte grid gap-3.5 pt-4 border-t border-linea first-of-type:pt-0 first-of-type:border-0" aria-labelledby="user-parte-acceso">
      <div class="group/actions flex flex-wrap items-center gap-2 justify-between group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${D} level=${2} id="user-parte-acceso">Qué puede hacer<//>
        ${e==="create"&&!S&&n.length?t`<div class="grid content-start gap-1 min-w-0">
                <label class="sr-only" for="user-copiar">Copiar el acceso de otra persona</label>
                <${z} id="user-copiar" value="" onChange=${A} options=${$r(n,"Copiar el acceso de…")} />
              </div>`:null}
      </div>
      <fieldset class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0">
        <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">Rol</legend>
        <div class="grid gap-2 @min-[34rem]:grid-cols-2">
          ${V.map((G,de)=>t`<label key=${G} class="grid content-start gap-x-2.5 p-3 border rounded-lg border-linea transition-colors cursor-pointer [grid-template-columns:auto_1fr] [&_input]:w-3.5 [&_input]:h-3.5 [&_input]:mt-0.5 has-[*:checked]:border-accion has-[*:focus-visible]:outline-2 has-[*:focus-visible]:outline-accion hover:bg-hundido has-[*:checked]:bg-accion-tenue [&_small]:text-nota [&_small]:text-suave has-[*:disabled]:cursor-not-allowed has-[*:disabled]:opacity-60 [&_input]:accent-accion [&_small]:[grid-column-start:2]">
              <input
                type="radio"
                name="user-rol"
                id=${de?`user-rol-${G}`:"user-rol"}
                checked=${m.rol===G}
                disabled=${l}
                onChange=${()=>y("rol",G)}
                aria-describedby=${$.rol?"user-rol-error":void 0}
              />
              <span>${to(G)}</span>
              <small>${U0[G]??""}</small>
            </label>`)}
        </div>
        ${l?t`<p class="wrap-anywhere text-nota text-tenue">No puede quitarse a sí mismo el rol de administrador.</p>`:null}
        ${$.rol?t`<p id="user-rol-error" class="text-nota font-medium text-error animate-cae">${$.rol}</p>`:null}
      </fieldset>
      <fieldset class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0">
        <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">Proyectos</legend>
        <${we}
          id="user-proyectos"
          checked=${m.todos}
          onChange=${G=>y("todos",G)}
          label="Todos los proyectos, también los que se creen después"
          describedBy=${M("proyectos")}
        />
        ${m.todos?null:t`<${qn}
                id="user-proyectos-lista"
                value=${m.proyectos}
                onChange=${G=>y("proyectos",G)}
                invalid=${!!$.proyectos}
                describedBy=${M("proyectos")}
              />`}
        ${$.proyectos?t`<p id="user-proyectos-error" class="text-nota font-medium text-error animate-cae">${$.proyectos}</p>`:null}
      </fieldset>
    </section>
    <section class="group/form-parte grid gap-3.5 pt-4 border-t border-linea first-of-type:pt-0 first-of-type:border-0" aria-labelledby="user-parte-entrada">
      <${D} level=${2} id="user-parte-entrada">${e==="create"?"Cómo entra y hasta cuándo":"Hasta cuándo"}<//>
      <div class="grid gap-4 @min-[34rem]:grid-cols-2">
        ${e==="create"&&p&&!S?t`<${x}
                id="user-entrega"
                label="Cómo entra"
                hint="Con el enlace elige su contraseña (sirve una vez, por 24 horas); el token personal es para un Claude Code que no entra con su usuario y contraseña."
                error=${$.entrega}
              >
                <${z}
                  id="user-entrega"
                  value=${m.entrega??"enlace"}
                  onChange=${G=>y("entrega",G)}
                  options=${ub}
                  invalid=${!!$.entrega}
                  describedBy=${M("entrega",!0)}
                />
              <//>`:null}
        ${e==="create"?t`<${x}
                id="user-dias"
                label="Días de vigencia del token"
                hint=${S?"Elíjalos a mano: un token de un script que no vence es un riesgo.":"El token vence esa cantidad de días después de hoy."}
                error=${$.dias}
              >
                <${I} ...${F("dias")} type="number" onInput=${G=>y("dias",G)} min="1" max=${String(sr)} describedBy=${M("dias",!0)} required />
              <//>`:t`<${x} id="user-vence" label="El token vence" hint=${B} error=${$.vence}>
                <${I}
                  ...${F("vence")}
                  type="date"
                  onInput=${G=>y("vence",G)}
                  min=${k.today}
                  max=${k.latest}
                  describedBy=${M("vence",!0)}
                  disabled=${C}
                  required
                />
              <//>`}
        ${S||e!=="create"?null:t`<${x} id="user-solicitud" label="Solicitud o motivo (opcional)" hint="Queda para siempre en el registro de auditoría del alta: no escriba datos personales." error=${$.solicitud}>
                <${I} ...${F("solicitud")} onInput=${G=>y("solicitud",G)} placeholder="SOL-1042" maxLength=${200} describedBy=${M("solicitud",!0)} />
              <//>`}
      </div>
    </section>
    <div class="group/actions sticky bottom-0 flex flex-wrap items-center gap-2 -mx-4 -mb-4 px-4 py-3 border-t [border-bottom-right-radius:var(--radius-xl)] [border-bottom-left-radius:var(--radius-xl)] border-linea bg-superficie group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${c}>${e==="create"?"Crear usuario":"Guardar cambios"}<//>
      <${_} variant="secondary" disabled=${c} onClick=${f}>Cancelar<//>
    </div>
  </form>`}function In(e=!0,{people:o=!1}={}){let r=R(e?"/config":null),a=R(e&&o?"/users":null);return{roles:r.data?.roles,areas:r.data?.areas,users:a.data,error:r.error,retry:()=>{r.reload()}}}var G0="Lo que se entrega al usuario nuevo se muestra una sola vez: si sale ahora, se pierde y hay que emitirlo de nuevo. ¿Salir de todos modos?";function K0(e,o){return e instanceof fe&&e.code==="NO_PUBLIC_URL"?{...o,error:{...o.error,title:"Falta la dirección del servidor para el enlace"},fields:{entrega:"No se creó el usuario. Fije la dirección en Sistema → Servidor, o elija «Solo un token personal»."}}:e instanceof fe&&e.code==="POSSIBLE_DUPLICATE"?{...o,error:{...o.error,title:"El usuario ya existe"},fields:{usuario:"Ya hay un usuario activo con ese nombre: ábralo desde Usuarios para editarlo o renovar su token."}}:o}function vb(){let e=In(!0,{people:!0}),o=Co(be()),[r,a]=b(null),n=Se(async l=>{a(await q.post("/users",$b(l)))},K0),i=so(n.busy||r!==null,G0);if(r)return t`<${J} title="Usuario creado">
      <${ib} created=${r} onDone=${()=>{i(),Oe(`/usuarios/${r.usuario.user}`)}} />
    <//>`;let s=t`<${U} label="Preparando el formulario" />`;return e.roles?s=t`<${Dn}
      mode="create"
      initial=${{...Pa(),...o?{entrega:"enlace"}:{}}}
      accounts=${o}
      draftKey="usuario-nuevo"
      roles=${e.roles}
      users=${e.users}
      areas=${e.areas}
      busy=${n.busy}
      error=${n.failure?.error??null}
      fieldErrors=${n.failure?.fields}
      onSubmit=${n.submit}
      onCancel=${()=>Oe("/usuarios")}
    />`:e.error&&(s=t`<${T} ...${e.error} onRetry=${e.retry} />`),t`<${J} title="Nuevo usuario">${s}<//>`}function Q0(e){let o=e.revisado_en?`Revisado el ${Ee(e.revisado_en)} por ${e.revisado_por??"—"}.`:"Nunca se revisó.",r=e.vencida?`La revisión venció el ${ce(e.vence_el)}${e.dias_vencida?`, hace ${e.dias_vencida===1?"1 día":`${e.dias_vencida} días`}`:""}.`:`La próxima revisión vence el ${ce(e.vence_el)}.`;return`${o} ${r}`}function hb({user:e,review:o,roles:r,onRevoke:a,onDone:n}){let[i,s]=b(!1),[l,p]=b(e.role),[c,d]=b(e.projects.filter(f=>f!=="*")),u=X(async()=>{await q.post(`/users/${e.user}/revision`,{decision:"sigue",rol:e.role,proyectos:e.projects}),j({kind:"ok",title:"Acceso confirmado",detail:`${e.name} sigue con el mismo rol y los mismos proyectos.`}),n()}),g=X(async()=>{await q.post(`/users/${e.user}/revision`,{decision:"cambiar",rol:l,...e.projects.includes("*")&&!c.length?{}:{proyectos:c}}),j({kind:"ok",title:"Acceso cambiado",detail:`${e.name} quedó con su rol y sus proyectos nuevos.`}),s(!1),n()});return t`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave" aria-labelledby="usuario-revision">
    <h2 id="usuario-revision" class="m-0 leading-6 font-titulo text-[1.0625rem]">Revisión del acceso</h2>
    <p>${o.vencida?t`<${K} tone="warn" dot=${!0}>Por revisar<//> `:null}${Q0(o)}</p>
    <p class="text-suave text-nota">Confirme que el rol y los proyectos siguen siendo los que corresponden.</p>
    <div class="group/actions flex flex-wrap items-center gap-2">
      <${_} variant="secondary" busy=${u.busy} onClick=${()=>u.run()}>Sigue igual<//>
      <${_} variant="secondary" onClick=${()=>s(!0)}>Cambiar el rol o los proyectos<//>
      <${_} variant="danger" onClick=${a}>Revocar<//>
    </div>
    <${ue}
      id="revision-cambiar"
      open=${i}
      title=${`Cambiar el acceso de ${e.name}`}
      description="El rol y los proyectos nuevos, con las mismas reglas que al editar; la revisión queda hecha a su nombre."
      confirmLabel="Guardar y dar por revisado"
      busy=${g.busy}
      onConfirm=${()=>g.run()}
      onCancel=${()=>s(!1)}
    >
      <${x} id="revision-rol" label="Rol">
        <${z} id="revision-rol" value=${l} onChange=${p} options=${r} />
      <//>
      <${x} id="revision-proyectos" label="Proyectos" hint=${e.projects.includes("*")?"Hoy tiene todos; elegir algunos los acota.":void 0}>
        <${qn} id="revision-proyectos" value=${c} onChange=${d} />
      <//>
    <//>
  </section>`}var _b=[{key:"cambios",label:"Fix y funcionalidades abiertos"},{key:"proyectos_y_modulos",label:"Proyectos y módulos"},{key:"asignaciones",label:"Asignaciones de las colas"}],yb="__nadie__";function W0(e,o){let r={};for(let{key:a,label:n}of _b){if(!e[a].length)continue;let i=o[a]??"";if(!i)return{problem:`Elija a quién pasan «${n}», o «Dejar sin responsable».`};r[a]=i===yb?null:i}return{destinos:r}}function xb({user:e,viaReview:o=!1,onDone:r,onCancel:a}){let n=R(e?`/users/${e.user}/a-cargo`:null),i=R(e?"/users":null),[s,l]=b({}),[p,c]=b("");W(()=>{l({}),c("")},[e?.user]);let d=X(async()=>{if(!e||!n.data)return;let f=W0(n.data,s);if("problem"in f){c(f.problem);return}let m=o?await q.post(`/users/${e.user}/revision`,{decision:"revocar",destinos:f.destinos}):await q.post(`/users/${e.user}/revoke`,{destinos:f.destinos});r(m)}),u=[{value:"",label:"Elija a quién pasa"},...(i.data??[]).filter(f=>f.active&&!f.service&&f.user!==e?.user).map(f=>({value:f.user,label:`${f.name} (${f.user})`})),{value:yb,label:"Dejar sin responsable"}],g=_b.filter(({key:f})=>n.data?.[f].length);return t`<${ue}
    id="revocar"
    open=${e!==null}
    title=${e?`¿Revocar a ${e.name}?`:""}
    description=${e?`El token de ${e.name} deja de funcionar al instante. La ficha USR-${e.user} queda archivada: sigue como autora de lo que escribió, y sus propuestas siguen esperando su revisión.`:""}
    confirmLabel="Revocar"
    tone="danger"
    busy=${d.busy}
    onConfirm=${()=>d.run()}
    onCancel=${a}
  >
    ${n.loading?t`<p class="text-suave">Buscando lo que tiene a cargo…</p>`:null}
    ${n.data&&!g.length?t`<p class="text-suave">No tiene nada a cargo.</p>`:null}
    ${n.data?.fuera_de_su_alcance?t`<p class="text-nota font-medium text-error" role="note">Tiene a cargo ${n.data.fuera_de_su_alcance} cosa(s) de proyectos que usted no administra: la revoca un administrador de todos los proyectos.</p>`:null}
    ${g.map(({key:f,label:m})=>t`<${x} key=${f} id=${`revocar-${f}`} label=${`${m} (${n.data?.[f].length??0})`} hint=${(n.data?.[f]??[]).slice(0,5).map(v=>v.id).join(", ")}>
        <${z}
          id=${`revocar-${f}`}
          value=${s[f]??""}
          onChange=${v=>{l({...s,[f]:v}),c("")}}
          options=${u}
        />
      <//>`)}
    ${p?t`<p class="text-nota font-medium text-error" role="alert">${p}</p>`:null}
  <//>`}var Y0={ninguno:"Sin segundo factor.",pendiente:"Segundo factor sin confirmar: todavía no cuenta.",activo:"Segundo factor activo."},X0={ninguna:"Sin contraseña: no entra hasta recibir una temporal o un enlace para elegirla.",temporal:"Temporal: la cambia la próxima vez que entre.",propia:"Propia."};function wb({status:e,self:o=!1,busy:r=!1,onTemporary:a,onReset:n,onUnlock:i,onRemoveFactor:s}){let l=e.bloqueo;return t`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="cuenta-titulo">
    <${D} level=${2} id="cuenta-titulo">Contraseña del panel<//>
    <p>${X0[e.contrasena]}</p>
    <p>${Y0[e.segundo_factor]}${e.segundo_factor==="activo"?` ${tt(e.codigos_respaldo??0)}.`:""}${e.segundo_factor!=="activo"&&e.segundo_factor_obligatorio?" Su rol lo exige: lo configura al entrar.":""}</p>
    ${e.fallos?t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${Y(e.fallos,"intento fallido","intentos fallidos")} desde el último ingreso.</p>`:null}
    ${l?t`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status">
            <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Cuenta bloqueada desde ${l.direccion} por intentos fallidos</p>
            <p class="mt-0.5 text-nota">
              ${l.hasta?`Desde esa dirección puede volver a intentar a partir de ${ee(l.hasta)}.`:"Desde esa dirección, solo un administrador puede desbloquearla."}
              Desde otra entra igual.
            </p>
          </div>`:null}
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} variant="secondary" busy=${r} onClick=${n}>Enlace para elegir contraseña<//>
      <${_} variant="secondary" busy=${r} onClick=${a}>Dar contraseña temporal<//>
      ${l?t`<${_} variant="secondary" busy=${r} onClick=${i}>Desbloquear<//>`:null}
      ${e.segundo_factor==="ninguno"?null:o?t`<${H} to="/cuenta">Su segundo factor, en Mi cuenta<//>`:t`<${_} variant="danger" busy=${r} onClick=${s}>Quitar segundo factor<//>`}
    </div>
  </section>`}function kb({user:e,password:o,self:r=!1,onDone:a}){return t`<div class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
    <${D} level=${2}>${r?"Su contraseña temporal":`Contraseña temporal de ${e.name}`}<//>
    <div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="alert">
      <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Esta contraseña se muestra una sola vez</p>
      <p class="mt-0.5 text-nota">
        ${r?"Su sesión se cerró: ingrese de nuevo con esta contraseña y elija una propia.":`Entréguela a ${e.name} por un canal privado. La cambia la primera vez que entre al panel; sus sesiones abiertas ya se cerraron.`}
      </p>
    </div>
    <${po} id="contrasena-emitida" label=${r?"Su contraseña temporal":`Contraseña temporal de ${e.user}`} value=${o} autofocus />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} onClick=${a}>Ya la guardé<//>
    </div>
  </div>`}function Eb({reset:e,name:o,onDone:r}){let a=e.reinicia_segundo_factor?". También le quita el segundo factor: si su rol lo exige, configura uno nuevo al entrar":"",n=`Entrégueselo a ${o} por un canal privado, después de confirmar que es quien lo pide. Sirve una vez, hasta el ${ee(e.vence)}; con él elige su contraseña y sus sesiones abiertas se cierran${a}.`;return t`<div class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
    <${D} level=${2}>Enlace para ${o}<//>
    <div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="alert">
      <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Este enlace se muestra una sola vez</p>
      <p class="mt-0.5 text-nota">${n}</p>
    </div>
    <${po} id="enlace-restablecer" label=${`Enlace de ${e.usuario}`} value=${e.enlace} autofocus />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} onClick=${r}>Ya lo guardé<//>
    </div>
  </div>`}function Sb({user:e,token:o,self:r=!1,sessionFollows:a=!0,onDone:n}){let i=`${r?"Su token":`Token de ${e.user}`} (vence el ${Ee(e.expires)})`;return t`<div class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
    <${D} level=${2}>${r?"Su token nuevo":`Token de ${e.name}`}<//>
    <div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="alert">
      <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Este token se muestra una sola vez</p>
      ${r?t`<p class="mt-0.5 text-nota">
              Guárdelo ahora: el anterior ya no funciona, tampoco en Claude Code.${a?" El panel sigue con el nuevo solo mientras esta pestaña esté abierta.":""}
            </p>`:t`<p class="mt-0.5 text-nota">
              Cópielo ahora y entréguelo a ${e.name} por un canal privado. El servidor no guarda el token: si se pierde, hay que renovarlo.
            </p>`}
    </div>
    <${po} id="token-emitido" label=${i} value=${o} autofocus />
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      ${r?"Guárdelo":"La persona lo guarda"} en la variable de usuario <code>KB_TOKEN</code> de Windows, como explica la guía de instalación (Parte 2.3).
    </p>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} onClick=${n}>Ya lo guardé<//>
    </div>
  </div>`}function Cb({user:e,self:o}){let r=null;e.active?e.service?r=t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Es una cuenta de servicio: la usa un script o la integración continua, entra solo con su token y no tiene contraseña ni segundo factor.</p>`:o&&(r=t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Es su propio usuario: no puede revocarlo ni quitarse el rol de administrador. Si renueva el token, el panel sigue con el nuevo.</p>`):r=t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Este usuario está revocado y su token no funciona; su ficha en el vault queda archivada y sigue como autora de lo que escribió. Para darle
      acceso otra vez, <${H} to="/usuarios/nuevo">créelo de nuevo<//> con el mismo usuario: recibe un token nuevo y la ficha vuelve a estar vigente.
    </p>`;let a=e.datos??{},n=e.service?null:t`<div class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
        <${D} level=${2}>La persona<//>
        <${ke}
          items=${[{label:"Cargo",value:a.cargo||"—"},{label:"Área",value:a.area||"—"},{label:"Teléfono",value:a.telefono||"—"},{label:"Responde por su acceso",value:a.responsable?t`<${H} to=${`/usuarios/${a.responsable}`}>${a.responsable}<//>`:"—"},{label:"Vínculo",value:br(Ht,a.vinculo||"interno")},...a.fin_acceso?[{label:"Trabaja hasta",value:Ee(`${a.fin_acceso}T12:00:00`)}]:[]]}
        />
      </div>`;return t`<div class="group/grid grid items-start gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(19rem,_100%),_1fr))]">
      <div class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
        <${D} level=${2}>Su acceso<//>
        <${ke}
        items=${[{label:"Usuario",value:t`<code>${e.user}</code>`},{label:"Nombre",value:e.name},{label:"Correo",value:e.email},{label:"Rol",value:ia(e)},{label:"Proyectos",value:Lr(e.projects)},{label:"Creado",value:ee(e.created)},{label:"El token vence",value:t`${ee(e.expires)} <${Jo} user=${e} />`},{label:"Ficha en el vault",value:t`<${Ne} id=${`USR-${e.user}`} />`}]}
      />
      </div>
      ${n}
    </div>
    ${r}`}var J0="El token nuevo se muestra una sola vez: si sale ahora, se pierde y hay que renovarlo otra vez. ¿Salir de todos modos?",Z0="El enlace se muestra una sola vez: si sale ahora, se pierde y hay que dar otro. ¿Salir de todos modos?",ew="La contraseña temporal se muestra una sola vez: si sale ahora, se pierde y hay que dar otra. ¿Salir de todos modos?",ow=["lector","contribuidor","revisor","admin"].map(e=>({value:e,label:to(e)}));function Ab({params:e}){let o=e.user??"",r=Ks.test(o),a=`/users/${o}`,n=be(),i=n?.user.user===o,s=Co(n),l=R(r?a:null),[p,c]=b("view"),[d,u]=b(null),[g,f]=b("180"),[m,v]=b(""),[$,w]=b(null),[h,k]=b(null),[C,y]=b(null),[L,O]=b(!1),M=R(r&&s?`${a}/cuenta`:null),F=In(p==="edit",{people:!0}),S=Ce(),V=X(async Qe=>{let Ro=await q.post(`${a}/renew`,{dias:Qe});i&&!s&&pa({token:Ro.token,user:Ro.usuario}),w(Ro)}),[E,A]=b(!1),[B,Z]=b(!1),te=Qe=>{let To=Qe?.sin_reasignar??[];j({kind:"ok",title:`Se revocó a ${l.data?.name??o}`,detail:To.length?`El token de ${o} ya no funciona. No se pudieron reasignar ${To.map(kr=>kr.id).join(", ")}: corríjalos a mano (Salud los muestra).`:`El token de ${o} ya no funciona; lo que tenía a cargo pasó a quien se eligió.`}),u(null),A(!0),l.reload()},G=X(async()=>{k(await q.post(`${a}/contrasena`))}),de=X(async()=>{y(await q.post(`${a}/restablecer`,{segundo_factor:L}))}),ie=X(async()=>{await q.post(`${a}/desbloquear`),j({kind:"ok",title:`Se desbloqueó a ${o}`,detail:"Puede volver a iniciar sesión."}),M.reload()}),pe=X(async()=>{await q.del(`${a}/segundo-factor`),j({kind:"ok",title:`Se quitó el segundo factor de ${o}`,detail:"Sus sesiones se cerraron; si su rol lo exige, configura uno nuevo al entrar."}),M.reload()}),P=so(V.busy||$!==null||h!==null||C!==null,h?ew:C?Z0:J0);W(()=>{!E||l.data?.active!==!1||(A(!1),document.getElementById(no)?.focus())},[E,l.data]);let re=Se(async Qe=>{if(!l.data)return;let Ro=bb(Qe,l.data);if(Object.keys(Ro).length){let To=await q.patch(a,Ro);i&&pa({user:To}),j({kind:"ok",title:"Cambios guardados",detail:`${To.name} (${To.user})`}),l.reload()}else j({kind:"ok",title:"No había cambios que guardar"});c("view"),S(no)}),ye=()=>{re.clear(),c("edit")},Ae=()=>{re.clear(),c("view"),S(no)},Re=()=>{f("180"),v(""),u("renew")},Ve=async()=>{let Qe=Ws(g);if(Qe){v(Qe);return}await V.run(Number(g)),u(null)},Ke=async()=>{await pe.run(),u(null)},Eo=()=>{O(!1),u("reset")},ro=async()=>{await de.run(),u(null)},N=async()=>{await G.run(),u(null)};if(!r)return t`<${J} title="Usuario">
      <${Ie} title="No existe ese usuario."><${H} to="/usuarios">Volver a Usuarios<//><//>
    <//>`;if($){let Qe=()=>{P(),w(null),l.reload(),S(no)};return t`<${J} title=${i?"Su token nuevo":"Token renovado"}>
      <${Sb} user=${$.usuario} token=${$.token} self=${i} sessionFollows=${!s} onDone=${Qe} />
    <//>`}if(C){let Qe=()=>{P(),y(null),M.reload(),S(no)};return t`<${J} title="Enlace para elegir contraseña">
      <${Eb} reset=${C} name=${l.data?.name??o} onDone=${Qe} />
    <//>`}if(h){let Qe=()=>{P(),k(null),M.reload(),S(no)};return t`<${J} title="Contraseña temporal">
      <${kb} user=${h.usuario} password=${h.contrasena} self=${i} onDone=${Qe} />
    <//>`}let xe=l.data,oe=l.loading?t`<${U} label="Cargando el usuario" />`:null;xe&&p==="edit"?(oe=t`<${U} label="Preparando el formulario" />`,F.roles?oe=t`<${Dn}
        mode="edit"
        initial=${Pa(xe)}
        roles=${F.roles}
        users=${F.users}
        areas=${F.areas}
        expires=${xe.expires}
        self=${i}
        busy=${re.busy}
        error=${re.failure?.error??null}
        fieldErrors=${re.failure?.fields}
        onSubmit=${re.submit}
        onCancel=${Ae}
      />`:F.error&&(oe=t`<${T} ...${F.error} onRetry=${F.retry} />`)):xe&&(oe=t`<${Cb} user=${xe} self=${i} />
      ${xe.active&&!i&&xe.revision?t`<${hb}
              user=${xe}
              review=${xe.revision}
              roles=${ow}
              onRevoke=${()=>{Z(!0),u("revoke")}}
              onDone=${l.reload}
            />`:null}
      ${xe.active&&!xe.service&&se(xe.role,"revisor")?t`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="ausencia-titulo">
              <${D} level=${2} id="ausencia-titulo">Ausencia<//>
              <${bt} user=${xe.user} until=${xe.ausente_hasta} onSaved=${l.reload} />
            </section>`:null}
      ${M.error?t`<${T} ...${M.error} onRetry=${M.reload} />`:null}
      ${xe.active&&!xe.service&&M.data?t`<${wb}
              status=${M.data}
              self=${i}
              busy=${G.busy||de.busy||ie.busy||pe.busy}
              onTemporary=${()=>u("temporary")}
              onReset=${Eo}
              onUnlock=${()=>ie.run()}
              onRemoveFactor=${()=>u("factor")}
            />`:null}`);let he=t`<${H} variant="secondary" to=${xt({usuario:o})}>Ver en la auditoría<//>`,ao=xe&&p==="view"?xe.active?t`<${_} variant="secondary" onClick=${ye}>Editar<//>
            <${_} variant="secondary" onClick=${Re}>Renovar token<//>
            ${he}
            ${i?null:t`<${_}
                    variant="danger"
                    onClick=${()=>{Z(!1),u("revoke")}}
                    >Revocar<//
                  >`}`:he:null;return t`<${J}
    title=${xe?p==="edit"?`Editar a ${xe.name}`:xe.name:o}
    mark=${xe?t`<${Yo} name=${xe.name} user=${xe.user} size="lg" />`:void 0}
    actions=${ao}
  >
    ${l.error?t`<${T} ...${l.error} onRetry=${l.reload} />`:null}
    ${oe}
    ${xe?t`<${ue}
              id="renovar"
              open=${d==="renew"}
              title=${i?"¿Renovar su token?":`¿Renovar el token de ${xe.name}?`}
              description=${`Al confirmar, el token actual deja de funcionar y se emite uno nuevo, que se muestra una sola vez.${i&&!s?" El panel sigue con el nuevo.":""}`}
              confirmLabel="Renovar token"
              busy=${V.busy}
              onConfirm=${Ve}
              onCancel=${()=>u(null)}
            >
              <${x} id="renovar-dias" label="Días de vigencia del token nuevo" error=${m}>
                <${I}
                  id="renovar-dias"
                  type="number"
                  value=${g}
                  onInput=${Qe=>{f(Qe),v("")}}
                  min="1"
                  max=${String(sr)}
                  invalid=${!!m}
                  describedBy=${m?"renovar-dias-error":void 0}
                  required
                />
              <//>
            <//>
            <${xb}
              user=${d==="revoke"?xe:null}
              viaReview=${B}
              onDone=${te}
              onCancel=${()=>u(null)}
            />
            <${ue}
              id="contrasena-temporal"
              open=${d==="temporary"}
              title=${i?"¿Darse una contraseña temporal?":`¿Dar una contraseña temporal a ${xe.name}?`}
              description=${`La contraseña actual deja de valer, se cierran las sesiones abiertas${i?", también esta,":""} y la cuenta se desbloquea. La temporal se muestra una sola vez y se cambia al entrar.`}
              confirmLabel="Dar contraseña temporal"
              busy=${G.busy}
              onConfirm=${N}
              onCancel=${()=>u(null)}
            />
            <${ue}
              id="enlace-contrasena"
              open=${d==="reset"}
              title=${`¿Dar a ${xe.name} un enlace para elegir su contraseña?`}
              description="Para quien la olvidó o todavía no tiene: el enlace sirve una vez y por 24 horas, y se muestra una sola vez. Al usarlo, su contraseña cambia y sus sesiones se cierran. Uno nuevo anula los anteriores sin usar."
              confirmLabel="Dar enlace"
              busy=${de.busy}
              onConfirm=${ro}
              onCancel=${()=>u(null)}
            >
              <${we}
                id="enlace-segundo-factor"
                checked=${L}
                onChange=${O}
                label="También quitarle el segundo factor (perdió el teléfono y los códigos de respaldo)"
              />
            <//>
            <${ue}
              id="quitar-segundo-factor"
              open=${d==="factor"}
              title=${`¿Quitar el segundo factor de ${xe.name}?`}
              description="Para cuando perdió el teléfono y sus códigos de respaldo: se borran el factor y los códigos, y se cierran sus sesiones. Si su rol lo exige, configura uno nuevo al entrar."
              confirmLabel="Quitar segundo factor"
              tone="danger"
              busy=${pe.busy}
              onConfirm=${Ke}
              onCancel=${()=>u(null)}
            />`:null}
  <//>`}var Bn={min:1024,max:65535};function Rb(e,o){let r={};e.trim()||(r.nombre="Escriba un nombre que diga de quién es, por ejemplo «Claude Code de dfranco».");let a=Number(o);return(!/^\d+$/.test(o.trim())||a<Bn.min||a>Bn.max)&&(r.puerto=`Indique el puerto de vuelta que usará Claude Code, de ${Bn.min} a ${Bn.max}.`),r}function Tb(e){return e==="manual"?"registrado a mano":"se registró solo"}function Lb({clients:e,unavailable:o,registered:r,busy:a,failure:n,onRegister:i,onRemove:s,onDismiss:l}){let[p,c]=b(!1),[d,u]=b(""),[g,f]=b(""),[m,v]=b({}),$={...m,...n?.fields??{}},w=h=>{h.preventDefault();let k=Rb(d,g);v(k),!Object.keys(k).length&&(i(d.trim(),Number(g)),c(!1),u(""),f(""))};return t`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="aplicaciones-titulo">
    <${D} level=${2} id="aplicaciones-titulo">Aplicaciones conectadas<//>
    ${o?t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${o}</p>`:t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Los Claude Code que piden tokens con el usuario y la contraseña de cada persona. Quitar uno corta ya todos sus tokens.</p>
            ${n?t`<${T} ...${n.error} />`:null}
            ${r?t`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
                    <p>Se registró «${r.nombre}». Dele este comando a su dueño: lo pega en una terminal de su PC.</p>
                    <${po} id="cliente-comando" label="Comando para Claude Code" value=${r.comando} autofocus />
                    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} variant="secondary" onClick=${l}>Listo<//></div>
                  </div>`:null}
            ${e?.length?t`<ul class="grid gap-1 p-0 list-none">
                    ${e.map(h=>t`<li key=${h.client_id}>
                        ${h.nombre} · <code class="wrap-anywhere">${h.client_id}</code> · ${Tb(h.origen)} el ${ee(h.registrado)} ·
                        ${h.ultimo_uso?`último uso el ${ee(h.ultimo_uso)}`:"sin uso todavía"}
                        <${_} variant="danger" size="sm" busy=${a} onClick=${()=>s(h)}>Quitar<//>
                      </li>`)}
                  </ul>`:e?t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Ninguna todavía: Claude Code se registra solo la primera vez que alguien entra con su usuario.</p>`:null}
            ${p?t`<form class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" onSubmit=${w} noValidate>
                    <${x} id="cliente-nombre" label="Nombre" error=${$.nombre??""}>
                      <${I} id="cliente-nombre" value=${d} onInput=${u} maxLength=${100} invalid=${!!$.nombre} required autofocus />
                    <//>
                    <${x} id="cliente-puerto" label="Puerto de vuelta" hint="El que se le pasa a Claude Code con --callback-port." error=${$.puerto??""}>
                      <${I} id="cliente-puerto" type="number" value=${g} onInput=${f} invalid=${!!$.puerto} describedBy="cliente-puerto-hint" required />
                    <//>
                    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
                      <${_} type="submit" busy=${a}>Registrar<//>
                      <${_} variant="secondary" disabled=${a} onClick=${()=>c(!1)}>Cancelar<//>
                    </div>
                  </form>`:t`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
                    <${_} variant="secondary" onClick=${()=>c(!0)}>Registrar una a mano<//>
                  </div>`}`}
  </section>`}var Pb=[{key:"user",label:"Usuario",sort:e=>e.name,render:e=>t`<${We} to=${`/usuarios/${e.user}`} title=${e.name} id=${e.user} mark=${t`<${Yo} name=${e.name} user=${e.user} />`} />`},{key:"area",label:"Área",sort:e=>e.datos?.area??"",render:e=>t`${e.datos?.area||"—"}${e.datos?.cargo?t`<span class="block text-nota text-tenue">${e.datos.cargo}</span>`:null}`},{key:"role",label:"Rol",sort:e=>ia(e),render:e=>ia(e)},{key:"status",label:"Estado",nowrap:!0,render:e=>t`<${Jo} user=${e} />`},{key:"projects",label:"Proyectos",nowrap:!0,render:e=>e.projects.length>2?t`${e.projects.slice(0,2).join(", ")}<span class="block text-nota text-tenue">y ${e.projects.length-2} más</span>`:Lr(e.projects)},{key:"expires",label:"Vence",nowrap:!0,sort:e=>e.expires,render:e=>Ee(e.expires)}];function rw(e){return[{key:"kit",label:"Kit",nowrap:!0,render:o=>Tc(o.kitUsage,e)},{key:"actividad",label:"Última actividad",nowrap:!0,sort:o=>o.kitUsage?.ultima_actividad??"",render:o=>o.kitUsage?.ultima_actividad?Ee(o.kitUsage.ultima_actividad):"—"},{key:"entradas",label:"Entradas, 30 días",numeric:!0,sort:o=>o.kitUsage?.entradas_30d??0,render:o=>String(o.kitUsage?.entradas_30d??0)}]}function qb({users:e,kitVersion:o}){let r=o?[...Pb,...rw(o)]:Pb;return t`<${le} caption="Usuarios" columns=${r} rows=${e} rowKey=${a=>a.user} pageSize=${25} start=${{key:"user"}} empty="Ningún usuario coincide con esos filtros." />`}var aw="Claude Code entra con el usuario y la contraseña de cada persona solo con las cuentas en la base de datos y la dirección del servidor fijada en Sistema → Servidor; hasta entonces, cada uno entra con su token personal.";function Db({params:e={}}){let o=R("/users"),r=R("/config"),a=be(),n=Ko(a?.user),i=R(n?"/kit":null),[s,l]=b(!1),[p,c]=b(e.sin_actividad==="si"),[d,u]=b(!1),[g,f]=b(e.por_revisar==="si"),m=R(g?"/users?por_revisar=true":null),[v,$]=Xe("usuarios",{text:"",role:"",area:""}),w=Ac(o.data??[],i.data),h=w.filter(A=>!A.active).length,k=db(Rc(s?w:w.filter(A=>A.active),{idle:p,outdated:d}),v),C=i.data?.dias_sin_actividad??14,y=Co(a),L=R(y&&n?"/oauth/clients":null),[O,M]=b(null),[F,S]=b(null),V=Se(async(A,B)=>{M(await q.post("/oauth/clients",{nombre:A,puerto:B})),L.reload()}),E=X(async()=>{F&&(await q.del(`/oauth/clients/${encodeURIComponent(F.client_id)}`),j({kind:"ok",title:`Se quitó «${F.nombre}»`,detail:"Sus tokens ya no sirven: quien la usaba vuelve a entrar desde Claude Code."}),S(null),L.reload())});return t`<${J}
    help=${_e("/usuarios")} title="Usuarios" actions=${t`<${H} to="/usuarios/nuevo" variant="primary">Nuevo usuario<//>`}>
    ${o.error?t`<${T} ...${o.error} onRetry=${o.reload} />`:null}
    ${i.error?t`<${T} ...${i.error} onRetry=${i.reload} />`:null}
    ${o.data?t`<div class="group/listing p-0 border rounded-xl border-linea/70 bg-superficie shadow-suave [&_[role=tabpanel]]:gap-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
            <div class="group/listing-tools flex flex-wrap items-center gap-2 px-4 py-3">
              <div class="flex items-center gap-2 h-8.5 w-full max-w-80 px-3 border rounded-full border-linea bg-superficie text-tenue shadow-suave transition-colors group-[&]/listing-tools:max-w-72 focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-accion hover:border-control">
                <label class="sr-only" for="usuarios-filtro">Filtrar por nombre, usuario o correo</label>
                <${Le} name="buscar" />
                <input
                  id="usuarios-filtro"
                  class="flex-1 min-w-0 border-0 outline-none bg-transparent text-tinta placeholder:text-tenue"
                  type="search"
                  autocomplete="off"
                  placeholder="Nombre, usuario o correo"
                  value=${v.text}
                  onInput=${A=>$({...v,text:A.currentTarget.value})}
                />
              </div>
              <label class="sr-only" for="usuarios-rol">Rol</label>
              <${z}
                id="usuarios-rol"
                value=${v.role}
                onChange=${A=>$({...v,role:A})}
                options=${[{value:"",label:"Todos los roles"},...Object.keys(Ya).map(A=>({value:A,label:to(A)}))]}
              />
              <label class="sr-only" for="usuarios-area">Área</label>
              <${z}
                id="usuarios-area"
                value=${v.area??""}
                onChange=${A=>$({...v,area:A})}
                options=${[{value:"",label:"Todas las áreas"},...Zo(r.data?.areas).slice(1)]}
              />
              ${h?t`<${we} id="ver-revocados" checked=${s} onChange=${l} label=${`Mostrar los revocados (${h})`} />`:null}
              <${we} id="sin-actividad" checked=${p} onChange=${c} label=${`Sin actividad en ${C} días`} />
              <${we} id="kit-desactualizado" checked=${d} onChange=${u} label="Kit desactualizado" />
              <${we} id="por-revisar" checked=${g} onChange=${f} label="Accesos por revisar" />
            </div>
            ${g?t`${m.error?t`<${T} ...${m.error} onRetry=${m.reload} />`:null}
                    <div class="px-4 pb-3">
                      ${m.data?t`<${At} reviews=${m.data} empty="No hay accesos por revisar." />`:t`<${U} label="Buscando los accesos por revisar" />`}
                    </div>`:t`<${qb} users=${k} kitVersion=${i.data?.version} />`}
            <p class="px-4 py-2 border-t border-linea text-nota text-suave" aria-live="polite">${k.length} de ${Y(w.length,"usuario","usuarios")}</p>
          </div>`:o.loading?t`<${U} label="Cargando los usuarios" />`:null}
    ${L.error?t`<${T} ...${L.error} onRetry=${L.reload} />`:null}
    <${Lb}
      clients=${L.data??null}
      unavailable=${y?void 0:aw}
      registered=${O}
      busy=${V.busy||E.busy}
      failure=${V.failure}
      onRegister=${(A,B)=>V.submit(A,B)}
      onRemove=${S}
      onDismiss=${()=>M(null)}
    />
    <${ue}
      id="quitar-cliente"
      open=${F!==null}
      title=${F?`¿Quitar «${F.nombre}»?`:""}
      description="Todos los tokens que obtuvo dejan de servir ahora mismo. Si Claude Code se registra solo, vuelve a aparecer la próxima vez que alguien entre con él."
      confirmLabel="Quitar"
      tone="danger"
      busy=${E.busy}
      onConfirm=${()=>E.run()}
      onCancel=${()=>S(null)}
    />
  <//>`}var On={abierta:"Abierta",tomada:"Tomada",resuelta:"Resuelta",descartada:"Descartada"};function Ib(e,o){let r=e.trim();return r.length<2?null:`/ask?${new URLSearchParams({q:r,...o?{proyecto:o}:{}})}`}function Bb(e){let o=new URLSearchParams({limit:"100"});return e.proyecto&&o.set("proyecto",e.proyecto),e.estado&&o.set("estado",e.estado),`/requests?${o}`}function Ob(e){if(!e.proyecto)return"Elija el proyecto del tema.";let o=e.titulo.trim().length;if(o<5||o>120)return"Diga qué necesita en 5 a 120 caracteres."}function Nb(e,o){return e.estado==="abierta"&&se(o,"contribuidor")}function Mb(e,o){return e.estado!=="abierta"&&e.estado!=="tomada"?!1:se(o.role,"revisor")?!0:se(o.role,"contribuidor")&&(!e.tomada_por||e.tomada_por===o.user)}function jb(e,o){return(e.estado==="abierta"||e.estado==="tomada")&&se(o,"revisor")}function zb({answer:e}){return t`<li class="grid gap-1 px-3 py-2 rounded-lg bg-hundido">
    <div class="flex flex-wrap items-baseline gap-x-2 gap-y-1">
      <${ar} value=${e.confianza} />
      <${H} to=${e.enlace}>${e.titulo}<//>
      <span class="text-nota text-suave">${ze(e.tipo)}${e.proyecto?` · ${e.proyecto}`:""}${e.fecha_verificacion?` · verificada el ${ce(e.fecha_verificacion)}`:""}</span>
    </div>
    <p class="text-nota wrap-anywhere">${e.fragmento}</p>
  </li>`}function Fb(){let[e,o]=b(""),[r,a]=b(""),[n,i]=b(""),s=R(Ib(r,n)),[l,p]=b(!1),[c,d]=b({proyecto:"",titulo:"",detalle:""}),[u,g]=b(void 0),f=X(async()=>{let $=Ob(c);if($){g($);return}let w=await q.post("/requests",{proyecto:c.proyecto,titulo:c.titulo.trim(),...c.detalle.trim()?{detalle:c.detalle.trim()}:{}});j({kind:"ok",title:"Tema pedido",detail:`${w.id}: alguien del proyecto lo toma y le avisa.`}),p(!1),d({proyecto:"",titulo:"",detalle:""})}),m=$=>{$.preventDefault(),a(e)},v=s.data;return t`<${J} help=${_e("/preguntar")} title="Preguntar" description="La respuesta son las entradas verificadas que mejor la responden, con su fuente.">
    <form class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>button]:min-h-8.5" role="search" onSubmit=${m}>
      <${x} id="preguntar-texto" label="Su pregunta">
        <${I} id="preguntar-texto" type="search" value=${e} onInput=${o} placeholder="¿Cómo se concilian los cheques?" maxLength=${200} autocomplete="off" />
      <//>
      <${x} id="preguntar-proyecto" label="Proyecto">
        <${Me} id="preguntar-proyecto" value=${n} onChange=${i} first="Todos" />
      <//>
      <${_} type="submit">Preguntar<//>
    </form>
    ${s.error?t`<${T} ...${s.error} onRetry=${s.reload} />`:null}
    ${s.loading?t`<${U} label="Buscando la respuesta" />`:null}
    ${v?t`<section class="grid gap-2" aria-label="Respuesta">
            ${v.verificadas.length?t`<ul class="grid gap-1 p-0 list-none">${v.verificadas.map($=>t`<${zb} key=${$.id} answer=${$} />`)}</ul>`:t`<p class="font-medium" role="status">${v.aviso??"No hay una entrada verificada sobre esto."}</p>`}
            ${v.sin_verificar.length?t`<details class="[&>summary]:text-nota [&>summary]:text-suave" open=${!v.verificadas.length}>
                    <summary>Sin verificar (${v.sin_verificar.length}): nadie las comprobó todavía</summary>
                    <ul class="grid gap-1 p-0 mt-2 list-none">${v.sin_verificar.map($=>t`<${zb} key=${$.id} answer=${$} />`)}</ul>
                  </details>`:null}
            ${v.puede_pedir&&!l?t`<div><${_} variant="secondary" onClick=${()=>p(!0)}>Pedir este tema<//></div>`:null}
          </section>`:null}
    ${l?t`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave" aria-labelledby="pedir-tema">
            <h2 id="pedir-tema" class="text-cuerpo font-semibold">Pedir el tema</h2>
            <p class="text-nota text-suave">Diga qué necesita que se documente. Su búsqueda no se guarda: se guarda lo que escriba aquí, con su nombre.</p>
            <${x} id="pedir-proyecto" label="Proyecto">
              <${Me} id="pedir-proyecto" value=${c.proyecto} onChange=${$=>d({...c,proyecto:$})} first="Elija uno" />
            <//>
            <${x} id="pedir-titulo" label="Qué necesita" error=${u}>
              <${I} id="pedir-titulo" value=${c.titulo} onInput=${$=>d({...c,titulo:$})} maxLength=${120} invalid=${!!u} />
            <//>
            <${x} id="pedir-detalle" label="Para qué (opcional)">
              <${ne} id="pedir-detalle" value=${c.detalle} onInput=${$=>d({...c,detalle:$})} rows=${3} maxLength=${4e3} />
            <//>
            <div class="flex flex-wrap gap-2">
              <${_} busy=${f.busy} onClick=${()=>f.run()}>Pedir<//>
              <${_} variant="secondary" onClick=${()=>p(!1)}>Cancelar<//>
            </div>
          </section>`:null}
  <//>`}var Ub={token:"Token",certificado:"Certificado",credencial_git:"Credencial de GitLab",revision:"Revisión del conocimiento",documento:"Documento para revisar",fin_acceso:"Fin de acceso",prueba_respaldo:"Prueba del respaldo"};function tw(e){return e<0?e===-1?"venció ayer":`venció hace ${-e} días`:e===0?"vence hoy":e===1?"mañana":`en ${e} días`}function nw(e){return e.dias<0?"danger":e.avisa?"warn":"neutral"}function iw(e){let o=new URLSearchParams({dias:"90"});return e.clase&&o.set("clase",e.clase),e.proyecto&&o.set("proyecto",e.proyecto),`/expiries?${o}`}var sw=[{key:"vence",label:"Vence",nowrap:!0,sort:e=>e.vence,render:e=>ce(e.vence)},{key:"dias",label:"Cuándo",nowrap:!0,sort:e=>e.dias,render:e=>t`<${K} tone=${nw(e)} dot=${!0}>${tw(e.dias)}<//>`},{key:"clase",label:"Qué",render:e=>Ub[e.clase]??e.clase},{key:"nombre",label:"Nombre",render:e=>t`<span class="wrap-anywhere">${e.nombre}</span>${e.proyecto?t`<span class="block text-nota text-suave">${e.proyecto}</span>`:null}`},{key:"enlace",label:"",render:e=>t`<${H} to=${e.enlace} variant="secondary">Ver<//>`}];function Vb(){let[e,o]=Xe("vencimientos",{clase:"",proyecto:""}),r=R(iw(e));return t`<${J}
    help=${_e("/vencimientos")}
    title="Vencimientos"
    description="Lo que vence en los próximos 90 días y lo ya vencido, en una sola lista."
  >
    <div class="flex flex-wrap items-end gap-3">
      <${x} id="vencimientos-clase" label="Qué">
        <${z}
          id="vencimientos-clase"
          value=${e.clase}
          onChange=${a=>o({...e,clase:a})}
          options=${[{value:"",label:"Todo"},...Object.entries(Ub).map(([a,n])=>({value:a,label:n}))]}
        />
      <//>
      <${x} id="vencimientos-proyecto" label="Proyecto">
        <${Me} id="vencimientos-proyecto" value=${e.proyecto} onChange=${a=>o({...e,proyecto:a})} first="Todos" />
      <//>
    </div>
    ${r.error?t`<${T} ...${r.error} onRetry=${r.reload} />`:null}
    ${r.data?t`<${le}
            caption="Lo que vence"
            columns=${sw}
            rows=${r.data.vencimientos}
            rowKey=${a=>`${a.clase}:${a.id}`}
            empty="Nada vence en los próximos 90 días."
          />`:r.loading?t`<${U} label="Cargando los vencimientos" />`:null}
  <//>`}function Hb(e,o){return`/integrations/${encodeURIComponent(e)}/${o}`}function lw(e,o){return e.filter(r=>r.active&&(r.projects.includes("*")||r.projects.includes(o)))}function Gb(){let e=R("/integrations"),o=R("/users"),[r,a]=b({}),n=X(async l=>{let p=await q.post(Hb(l.merge,"asignar"),{usuario:r[l.merge]});j({kind:"ok",title:"Asignada",detail:`Se creó el borrador ${p.id}.`}),e.reload()}),i=X(async l=>{await q.post(Hb(l.merge,"descartar"),{}),j({kind:"ok",title:"Descartada",detail:"Ninguna vuelta la vuelve a traer."}),e.reload()}),s=[{key:"fecha",label:"Fecha",nowrap:!0,render:l=>ce(l.fecha.slice(0,10))},{key:"titulo",label:"Integración",render:l=>t`<span class="wrap-anywhere">${l.titulo}</span><span class="block text-nota text-suave wrap-anywhere">${l.proyecto} · ${l.rama_origen||"sin rama"} · ${l.merge.slice(0,8)}</span>`},{key:"autor_correo",label:"Autor",render:l=>t`<span class="wrap-anywhere">${l.autor_correo||"—"}</span>`},{key:"acciones",label:"",render:l=>t`<div class="flex flex-wrap items-center gap-2">
        <${x} id=${`integracion-${l.merge}`} label="Persona">
          <${z}
            id=${`integracion-${l.merge}`}
            value=${r[l.merge]??""}
            onChange=${p=>a({...r,[l.merge]:p})}
            options=${[{value:"",label:"Elija la persona"},...lw(o.data??[],l.proyecto).map(p=>({value:p.user,label:`${p.name} (${p.user})`}))]}
          />
        <//>
        <${_} busy=${n.busy} disabled=${!r[l.merge]} onClick=${()=>n.run(l)}>Asignar<//>
        <${_} variant="secondary" busy=${i.busy} onClick=${()=>i.run(l)}>Descartar<//>
      </div>`}];return t`<${J}
    help=${_e("/integraciones")}
    title="Integraciones sin entrada"
    description="Integraciones de una rama de cambio cuyo autor no tiene cuenta: asígnelas a quien las hizo o descártelas."
  >
    ${e.error?t`<${T} ...${e.error} onRetry=${e.reload} />`:null}
    ${e.data?t`<${le}
            caption="Integraciones sin entrada"
            columns=${s}
            rows=${e.data.sin_entrada}
            rowKey=${l=>l.merge}
            empty="Ninguna integración espera dueño."
          />`:e.loading?t`<${U} label="Cargando las integraciones" />`:null}
  <//>`}function Kb({params:e={}}){let o=be(),r={user:o?.user.user??"",role:o?.user.role??""},[a,n]=Xe("solicitudes",{proyecto:"",estado:""},m=>e.estado&&On[e.estado]?{...m,estado:e.estado}:m),i=R(Bb(a)),[s,l]=b(null),[p,c]=b(null),[d,u]=b(""),g=X(async m=>{await q.post(`/requests/${m.request.id}/${m.step}`,m.body??{}),j({kind:"ok",title:{tomar:"Solicitud tomada",resolver:"Solicitud resuelta",descartar:"Solicitud descartada"}[m.step],detail:m.request.id}),l(null),c(null),u(""),i.reload()}),f=[{key:"titulo",label:"Qué se pidió",render:m=>t`<span class="wrap-anywhere">${m.titulo}</span><span class="block text-nota text-suave">${m.id}${m.proyecto?` · ${m.proyecto}`:""}</span>`},{key:"estado",label:"Estado",nowrap:!0,render:m=>t`<${K} tone=${m.estado==="resuelta"?"ok":m.estado==="descartada"?"neutral":"warn"} dot=${!0}>${On[m.estado]??m.estado}<//>`},{key:"solicitante",label:"La pidió",nowrap:!0,render:m=>m.solicitante},{key:"tomada_por",label:"La tiene",nowrap:!0,render:m=>m.tomada_por??"—"},{key:"dias",label:"Abierta",nowrap:!0,sort:m=>m.dias_abierta,render:m=>Y(m.dias_abierta,"día","días")},{key:"acciones",label:"",render:m=>m.respondida_por?t`<span class="text-nota">La responde <code>${m.respondida_por}</code></span>`:m.motivo_descarte?t`<span class="text-nota text-suave">${m.motivo_descarte}</span>`:t`<div class="flex flex-wrap gap-1">
                ${Nb(m,r.role)?t`<${_} variant="secondary" onClick=${()=>g.run({request:m,step:"tomar"})}>Tomar<//>`:null}
                ${Mb(m,r)?t`<${_} variant="secondary" onClick=${()=>{l(m),u("")}}>Resolver<//>`:null}
                ${jb(m,r.role)?t`<${_} variant="secondary" onClick=${()=>{c(m),u("")}}>Descartar<//>`:null}
              </div>`}];return t`<${J} help=${_e("/solicitudes")} title="Solicitudes" description="Lo que alguien pidió que se documente: se toma, se resuelve con la entrada que lo responde o se descarta.">
    <div class="flex flex-wrap items-end gap-3">
      <${x} id="solicitudes-proyecto" label="Proyecto">
        <${Me} id="solicitudes-proyecto" value=${a.proyecto} onChange=${m=>n({...a,proyecto:m})} first="Todos" />
      <//>
      <${x} id="solicitudes-estado" label="Estado">
        <${z}
          id="solicitudes-estado"
          value=${a.estado}
          onChange=${m=>n({...a,estado:m})}
          options=${[{value:"",label:"Todos"},...Object.entries(On).map(([m,v])=>({value:m,label:v}))]}
        />
      <//>
    </div>
    ${i.error?t`<${T} ...${i.error} onRetry=${i.reload} />`:null}
    ${i.data?t`<${le} caption="Solicitudes de conocimiento" columns=${f} rows=${i.data.solicitudes} rowKey=${m=>m.id} empty="No hay solicitudes." />`:i.loading?t`<${U} label="Cargando las solicitudes" />`:null}
    <${ue}
      id="solicitud-resolver"
      open=${s!==null}
      title="Resolver la solicitud"
      description=${s?`«${s.titulo}»: indique la entrada que la responde.`:""}
      confirmLabel="Resolver"
      busy=${g.busy}
      onConfirm=${()=>s&&g.run({request:s,step:"resolver",body:{entrada:d.trim()}})}
      onCancel=${()=>l(null)}
    >
      <${x} id="solicitud-entrada" label="ID de la entrada que la responde">
        <${I} id="solicitud-entrada" value=${d} onInput=${u} placeholder="CON-ERP-20261225-AB12" maxLength=${90} />
      <//>
    <//>
    <${ue}
      id="solicitud-descartar"
      open=${p!==null}
      title="Descartar la solicitud"
      description=${p?`«${p.titulo}»: quien la pidió recibe el motivo.`:""}
      confirmLabel="Descartar"
      tone="danger"
      busy=${g.busy}
      onConfirm=${()=>p&&g.run({request:p,step:"descartar",body:{motivo:d.trim()}})}
      onCancel=${()=>c(null)}
    >
      <${x} id="solicitud-motivo" label="Motivo" hint="Por qué se descarta: 10 caracteres o más.">
        <${ne} id="solicitud-motivo" value=${d} onInput=${u} rows=${3} maxLength=${500} />
      <//>
    <//>
  <//>`}function dw(e){return e?`/work?${new URLSearchParams({proyecto:e})}`:"/work"}function Nn(e,o){return e.length?t`<details class="group/work">
    <summary class="cursor-pointer font-medium" aria-label=${`${e.length} ${o}`}>${e.length}</summary>
    <ul class="grid gap-1 p-0 mt-1 list-none">
      ${e.map(r=>t`<li key=${r.id} class="text-nota">
          <${H} to=${`/entradas/${r.id}`}>${r.id}<//> · ${r.titulo} · ${r.dias===1?"1 día":`${r.dias} días`}
          ${r.detalle?t`<span class="block text-suave wrap-anywhere">${r.detalle}</span>`:null}
        </li>`)}
    </ul>
  </details>`:t`<span class="text-suave">0</span>`}function cw(e){let o=Math.max(...e.map(r=>r.dias));return e.length?` (el más antiguo, ${o===1?"1 día":`${o} días`})`:""}var pw=[{key:"usuario",label:"Persona",render:e=>t`<span class="font-medium">${e.nombre??e.usuario}</span><span class="block text-nota text-suave">${e.usuario}</span>`},{key:"estado",label:"Estado",nowrap:!0,sort:e=>Number(e.frenado),render:e=>e.frenado?t`<${K} tone="danger" dot=${!0}>Frenada<//><span class="block text-nota text-suave">${e.motivos.join(" ")}</span>`:t`<${K} tone="ok" dot=${!0}>Puede seguir<//>`},{key:"esperando_qa",label:"Esperan a QA",sort:e=>e.esperando_qa.length,render:e=>t`${Nn(e.esperando_qa,"esperan a QA")}<span class="text-nota text-suave">${cw(e.esperando_qa)}</span>`},{key:"devueltas",label:"Devueltas",sort:e=>e.devueltas.length,render:e=>Nn(e.devueltas,"devueltas")},{key:"sin_integrar",label:"Sin integrar",sort:e=>e.sin_integrar.length,render:e=>Nn(e.sin_integrar,"sin integrar")},{key:"sin_evidencia",label:"Sin evidencia",sort:e=>e.sin_evidencia.length,render:e=>Nn(e.sin_evidencia,"sin evidencia")}];function Qb(){let[e,o]=Xe("seguimiento",{project:""}),r=R(dw(e.project)),a=r.data?.personas??[],n=a.filter(i=>i.frenado).length;return t`<${J}
    help=${_e("/seguimiento")}
    title="Seguimiento"
    description="Lo que cada persona tiene abierto en el ciclo: lo que espera a QA, lo devuelto y lo verificado que no llegó a la rama principal."
  >
    <div class="flex flex-wrap items-end gap-3">
      <${x} id="seguimiento-proyecto" label="Proyecto">
        <${Me} id="seguimiento-proyecto" value=${e.project} onChange=${i=>o({project:i})} first="Todos" />
      <//>
      ${r.data?t`<p class="text-nota text-suave" aria-live="polite">${n===1?"1 persona frenada":`${n} personas frenadas`}; el tope de cambios esperando a QA es ${r.data.tope}.</p>`:null}
    </div>
    ${r.error?t`<${T} ...${r.error} onRetry=${r.reload} />`:null}
    ${r.data?t`<${le}
            caption="Lo que cada persona tiene abierto"
            columns=${pw}
            rows=${a}
            rowKey=${i=>i.usuario}
            empty="Nadie tiene nada abierto en el ciclo."
          />`:r.loading?t`<${U} label="Cargando el seguimiento" />`:null}
  <//>`}function uw(e,o,r){let a=`${Y(e.total,"entrada","entradas")}; muestra de ${e.muestra.length}, abiertas ${o}.`;return r?a:`${a} Abra cada una antes de aceptar el grupo.`}function Wb({groups:e,seen:o,opening:r,preview:a=null,accepting:n,onOpen:i,onAccept:s}){return e.length?t`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    ${e.map((l,p)=>{let c=Uf(l,o),d=l.muestra.filter(g=>o.includes(g.id)).length,u=`catalogo-grupo-${p}`;return t`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" key=${l.grupo} aria-labelledby=${u}>
        <${D} level=${3} id=${u}>${yn(l)} · ${l.autor||"sin autor"} · ${ce(l.dia)}<//>
        <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
          ${uw(l,d,c)}
        </p>
        <ul class="grid gap-1 p-0 list-none">
          ${l.muestra.map(g=>t`<li key=${g.id}>
              <${_} variant="ghost" size="sm" busy=${r===g.id} onClick=${()=>i(g.id)}>
                ${o.includes(g.id)?"Abierta":"Abrir"}
              <//>
              ${g.titulo} <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${g.id}</span>
              ${a?.id===g.id?t`<pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap" tabindex="0" aria-label=${`Contenido de ${g.id}`}>${a.cuerpo}</pre>`:null}
            </li>`)}
        </ul>
        <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${_} busy=${n===l.grupo} disabled=${!c} onClick=${()=>s(l)}>Aceptar el grupo<//>
        </div>
      </section>`})}
  </div>`:t`<${Ie} title="No hay catálogo esperando aceptación." />`}var mw=[{key:"entrada",label:"Entrada",render:e=>t`<${We} mark=${t`<${Ao} type=${e.tipo} />`} to=${`/entradas/${e.id}`} title=${e.titulo} id=${e.id} />`},{key:"tipo",label:"Tipo",nowrap:!0,render:e=>ze(e.tipo)},{key:"proyecto",label:"Proyecto",nowrap:!0,render:e=>e.proyecto??"—"},{key:"verificado_por",label:"La verificó",nowrap:!0,render:e=>e.verificado_por??"—"},{key:"fecha_verificacion",label:"Verificada el",nowrap:!0,render:e=>ce(e.fecha_verificacion)},{key:"revisar_en",label:"Se revisa desde",nowrap:!0,render:e=>ce(e.revisar_en)}];function Yb({rows:e}){return t`<${le}
    caption="Conocimiento para revisar de nuevo"
    columns=${mw}
    rows=${e}
    rowKey=${o=>o.id}
    empty="No hay conocimiento verificado que deba revisarse de nuevo."
  />`}function fw(e){if(!e?.length)return null;let o=e.map(r=>`${r.por} (${r.resultado}): ${r.nota??""}`).join(`
`);return t`<${K} tone="warn" dot=${!0}><span title=${o}>Reportada</span><//>`}function gw(e){return e?t`<${K} tone="info" dot=${!0}><${H} to=${`/propuestas/${e}`}>Propuesta pendiente<//><//>`:null}var $w=[{key:"entrada",label:"Entrada",render:e=>t`<${We} mark=${t`<${Ao} type=${e.tipo} />`} to=${`/entradas/${e.id}`} title=${e.titulo} id=${e.id} /> ${fw(e.reportada)} ${vs(e.evidencia)}
        ${e.tabla_cambiada?t`<${K} tone="warn" dot=${!0}>Su tabla cambió el ${e.tabla_cambiada.fecha}<//>`:null}
        ${gw(e.propuesta_pendiente)}
        ${ws(e)?t`<span class="block text-nota text-suave" title="Por qué está arriba">${ws(e)}</span>`:null}`},{key:"tipo",label:"Tipo",nowrap:!0,render:e=>ze(e.tipo)},{key:"proyecto",label:"Proyecto",nowrap:!0,render:e=>e.proyecto??"—"},{key:"modulo",label:"Módulo",nowrap:!0,render:e=>e.modulo??"—"},{key:"autor",label:"Autor",nowrap:!0,render:e=>e.autor||"—"},{key:"estado",label:"Estado",nowrap:!0,render:e=>t`<${ko} value=${e.estado} />`},{key:"espera",label:"En espera",nowrap:!0,render:e=>t`<span title=${`Desde el ${ce(e.espera_desde??e.creado)}`}>${Y(e.dias_en_espera,"día","días")}</span>`}];function Xb({rows:e,onReassign:o}){let r={key:"asignado",label:"Asignado",render:a=>t`<${Tn} asignado=${a.asignado} venceEl=${a.vence_el} vencido=${a.vencido} onReassign=${o?()=>o(a):void 0} />`};return t`<${le}
    caption="Conocimiento por verificar"
    columns=${[...$w,r]}
    rows=${e}
    rowKey=${a=>a.id}
    empty="No hay conocimiento esperando verificación con esos filtros."
  />`}var Zb=[...Mr.estado_cambio,...Mr.estado_decision],Ys={tab:"conocimiento",filters:_n,offset:0,catalogProject:""},bw=[["estado",e=>Zb.includes(e)],["evidencia",e=>ys.some(o=>o.value===e)],["espera",e=>_s.some(o=>String(o)===e)],["espera_desde",e=>xs.some(o=>o.value===e&&e!=="")],["orden",e=>e==="antiguedad"]];function vw(e,o={}){let r=bw.filter(([a,n])=>typeof o[a]=="string"&&n(o[a]));return r.length?{...Ys,filters:{..._n,...Object.fromEntries(r.map(([a])=>[a,o[a]]))}}:{...Ys,...e,filters:{..._n,...e.filters}}}function Jb(e){return e==="catalogo"||e==="revision"?e:"conocimiento"}function ev({params:e={}}){let[o,r]=b(null),[a,n]=Xe("verificacion",Ys,B=>vw(B,e)),{filters:i}=a,s=R(a.tab==="conocimiento"?zf(i,a.offset):null),l=R(a.tab==="catalogo"?Ff(a.catalogProject):null),p=a.reviewProject??"",c=a.reviewOffset??0,d=R(a.tab==="revision"?Wf(p,c):null);Io(s.data?.total,a.offset,Ea,B=>n({...a,offset:B})),Io(d.data?.total,c,Sa,B=>n({...a,reviewOffset:B}));let[u,g]=b([]),[f,m]=b(null),[v,$]=b(void 0),[w,h]=b(void 0),k=B=>n({...a,filters:B,offset:0}),C=B=>Z=>k({...i,[B]:Z}),y=X(async B=>{$(B);try{let Z=await q.get(`/entries/${B}`);m({id:Z.id,titulo:Z.titulo,tipo:Z.tipo,cuerpo:Z.body??""}),g(te=>te.includes(B)?te:[...te,B])}finally{$(void 0)}}),L=X(async B=>{h(B.grupo);try{let Z=await q.post("/verification/groups/accept",Vf(B,u)),te=Z.omitidas.length?`; ${Y(Z.omitidas.length,"quedó afuera","quedaron afuera")}: ${Z.omitidas.map(G=>`${G.id} (${G.motivo})`).join(", ")}`:"";j({kind:"ok",title:`Grupo aceptado: ${yn(B)}`,detail:`${Y(Z.verificadas,"entrada verificada","entradas verificadas")}${te}`})}catch(Z){throw Z instanceof fe&&Z.code==="VERSION_CONFLICT"&&l.reload(),Z}finally{h(void 0)}m(null),l.reload()}),O=s.data?.por_clase??l.data?.por_clase??d.data?.por_clase,M=R("/indicators"),F=[{key:"conocimiento",label:"Conocimiento",...O?{count:O.conocimiento}:{}},{key:"catalogo",label:"Catálogo",...O?{count:O.catalogo}:{}},{key:"revision",label:"Para revisar de nuevo",...O?.revision!==void 0?{count:O.revision}:{}}],S=t`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <div class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="group" aria-label="Filtrar el conocimiento">
      <${x} id="verificacion-proyecto" label="Proyecto">
        <${Me} id="verificacion-proyecto" value=${i.proyecto} onChange=${C("proyecto")} first="Todos" />
      <//>
      <${x} id="verificacion-tipo" label="Tipo">
        <${z} id="verificacion-tipo" value=${i.tipo} onChange=${C("tipo")} options=${on(hs,"Todos")} />
      <//>
      <${x} id="verificacion-orden" label="Orden">
        <${z} id="verificacion-orden" value=${i.orden} onChange=${C("orden")} options=${jf} />
      <//>
      <${x} id="verificacion-estado" label="Estado">
        <${z}
          id="verificacion-estado"
          value=${i.estado}
          onChange=${C("estado")}
          options=${[{value:"",label:"Todos"},...Zb.map(B=>({value:B,label:B}))]}
        />
      <//>
      <details class="[grid-column:1_/_-1] [&>div]:grid [&>div]:items-start [&>div]:gap-3 [&>summary]:w-fit [&>div]:mt-3 [&>summary]:text-nota [&>summary]:font-medium [&>summary]:text-accion [&>div]:animate-cae [&>div]:[grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))]" open=${!!(i.modulo||i.autor||i.espera||i.evidencia||i.espera_desde)}>
        <summary>Más filtros: módulo, autor, espera y evidencia</summary>
        <div>
          <${x} id="verificacion-modulo" label="Módulo" hint="Su ID, como MOD-ERP-CXC.">
            <${I} id="verificacion-modulo" value=${i.modulo} onInput=${C("modulo")} />
          <//>
          <${x} id="verificacion-autor" label="Autor">
            <${I} id="verificacion-autor" value=${i.autor} onInput=${C("autor")} />
          <//>
          <${x} id="verificacion-espera" label="En espera">
            <${z}
              id="verificacion-espera"
              value=${i.espera}
              onChange=${C("espera")}
              options=${[{value:"",label:"Cualquiera"},..._s.map(B=>({value:String(B),label:`Más de ${B} días`}))]}
            />
          <//>
          <${x} id="verificacion-espera-desde" label="Contar la espera desde">
            <${z} id="verificacion-espera-desde" value=${i.espera_desde} onChange=${C("espera_desde")} options=${xs} />
          <//>
          <${x} id="verificacion-evidencia" label="Evidencia">
            <${z}
              id="verificacion-evidencia"
              value=${i.evidencia}
              onChange=${C("evidencia")}
              options=${[{value:"",label:"Cualquiera"},...ys]}
            />
          <//>
        </div>
      </details>
    </div>
    ${s.error?t`<${T} ...${s.error} onRetry=${s.reload} />`:null}
    ${s.data?t`<p id="verificacion-total" class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite" tabindex="-1">
              ${Y(s.data.total,"entrada espera","entradas esperan")} verificación${i.orden==="antiguedad"?", de la más antigua a la más nueva.":": arriba lo más leído, lo reportado y lo más grave; debajo de cada entrada, por qué."}
            </p>
            <${Xb}
              rows=${s.data.results}
              onReassign=${B=>r({ids:[B.id],project:B.proyecto??"",kind:"revision",title:B.id})}
            />
            ${s.data.total>Ea?t`<${uo}
                    offset=${a.offset}
                    limit=${Ea}
                    total=${s.data.total}
                    busy=${s.loading}
                    onChange=${B=>n({...a,offset:B})}
                  />`:null}`:s.loading?t`<${U} label="Cargando la cola" />`:null}
  </div>`,V=t`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <div class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="group" aria-label="Filtrar el catálogo">
      <${x} id="catalogo-proyecto" label="Proyecto">
        <${Me}
          id="catalogo-proyecto"
          value=${a.catalogProject}
          onChange=${B=>n({...a,catalogProject:B})}
          first="Todos"
        />
      <//>
    </div>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      El catálogo describe lo que existe y suele cargarse en tandas: se acepta por grupo, después de abrir la muestra que eligió el servidor.
    </p>
    ${l.error?t`<${T} ...${l.error} onRetry=${l.reload} />`:null}
    ${l.data?t`<${Wb}
            groups=${l.data.grupos}
            seen=${u}
            opening=${v}
            preview=${f}
            accepting=${w}
            onOpen=${y.run}
            onAccept=${L.run}
          />`:l.loading?t`<${U} label="Cargando el catálogo" />`:null}
  </div>`,E=t`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <div class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="group" aria-label="Filtrar lo que hay que revisar de nuevo">
      <${x} id="revision-proyecto" label="Proyecto">
        <${Me}
          id="revision-proyecto"
          value=${p}
          onChange=${B=>n({...a,reviewProject:B,reviewOffset:0})}
          first="Todos"
        />
      <//>
    </div>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      El conocimiento, las decisiones y la arquitectura verificados se revisan de nuevo a los 180 días: si siguen vigentes, se verifican otra vez con lo
      que se comprobó; si no, se devuelven o se propone retirarlos.
    </p>
    ${d.error?t`<${T} ...${d.error} onRetry=${d.reload} />`:null}
    ${d.data?t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${Y(d.data.total,"entrada","entradas")} para revisar de nuevo, de la que venció primero a la última.</p>
            <${Yb} rows=${d.data.results} />
            ${d.data.total>Sa?t`<${uo}
                    offset=${c}
                    limit=${Sa}
                    total=${d.data.total}
                    busy=${d.loading}
                    onChange=${B=>n({...a,reviewOffset:B})}
                  />`:null}`:d.loading?t`<${U} label="Cargando lo que hay que revisar de nuevo" />`:null}
  </div>`,A={conocimiento:S,catalogo:V,revision:E};return t`<${J}
    help=${_e("/verificacion")}
    title="Verificación"
    description="El conocimiento se abre y se verifica de a una entrada; el catálogo se acepta por grupo, después de abrir una muestra; lo verificado se revisa de nuevo a los 180 días."
  >
    ${O&&M.data?t`<p class="px-3 py-2 rounded-lg font-medium">${Xf(O.conocimiento,M.data.semanas)}</p>`:null}
    <${io}
      id="verificacion"
      label="Clases de la cola"
      tabs=${F}
      current=${a.tab}
      onChange=${B=>n({...a,tab:Jb(B)})}
      >${A[Jb(a.tab)]}<//
    >
    <${Gr}
      target=${o}
      onDone=${()=>{r(null),s.reload()}}
      onCancel=${()=>r(null)}
    />
  <//>`}var hw={devuelta:{tone:"danger",label:"Devuelta"},verificada:{tone:"ok",label:"Verificada"},reportada:{tone:"warn",label:"Reportada"},propuesta_aprobada:{tone:"ok",label:"Propuesta aprobada"},propuesta_rechazada:{tone:"danger",label:"Propuesta rechazada"},propuesta_nueva:{tone:"warn",label:"Para revisar"},por_verificar:{tone:"warn",label:"Para verificar"},pregunta:{tone:"neutral",label:"Pregunta"}};function ov({notices:e,links:o,unread:r}){return e.length?t`<ul class="grid gap-1 p-0 list-none">
    ${e.map(a=>{let n=hw[a.tipo]??{tone:"neutral",label:a.tipo},i=a.propuesta&&o?`/propuestas/${a.propuesta}`:a.entrada&&o?`/entradas/${a.entrada}`:void 0;return t`<li key=${a.id}>
        <${K} tone=${n.tone} dot=${!0}>${n.label}<//>${r.has(a.id)?t` <${K} tone="warn">Nuevo<//>`:null} ${a.texto}
        <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
          ${ee(a.en)}${i?t` · <${H} to=${i}>Abrir<//>`:null}
        </p>
      </li>`})}
  </ul>`:t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">No tiene avisos. Aquí aparece lo que le toca: una entrada suya devuelta, una propuesta que espera su revisión, una pregunta.</p>`}function rv(){let e=be(),o=R("/me/avisos"),[r,a]=b(new Set),n=o.data;return W(()=>{let i=(n?.avisos??[]).filter(s=>!s.leido_en).map(s=>s.id);i.length&&(a(s=>new Set([...s,...i])),q.post("/me/avisos/leidos",{ids:i}).catch(()=>{}))},[n]),t`<${J} title="Avisos" description="Lo que pasó y le toca: sus entradas, sus propuestas, lo que espera su revisión y las preguntas sobre lo que escribió.">
    ${o.error?t`<${T} ...${o.error} onRetry=${o.reload} />`:null}
    ${n?t`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            <${ov} notices=${n.avisos} links=${se(e?.user.role??"","revisor")} unread=${r} />
          </section>`:o.loading?t`<${U} label="Cargando los avisos" />`:null}
  <//>`}var _w=[{value:"util",label:"Me sirvió"},{value:"incorrecta",label:"Está mal"},{value:"desactualizada",label:"Ya no vale"}];function Xs({params:e}){let o=e.id??"",r=He.test(o),a=R(r?`/entries/${o}`:null),[n,i]=b("contenido"),[s,l]=b(!1),p=R(r&&s?`/entries/${o}/verificada`:null),[c,d]=b(""),[u,g]=b(""),[f,m]=b(""),v=X(async y=>{if(y!=="util"&&u.trim().length<20){m("Diga qué está mal o qué cambió, en al menos 20 caracteres.");return}await q.post(`/entries/${o}/report`,y==="util"?{resultado:y}:{resultado:y,nota:u.trim()}),j({kind:"ok",title:"Gracias",detail:y==="util"?"Quedó anotado que le sirvió.":"Un revisor la vuelve a mirar."}),d(""),g("")}),$=a.data,w=$?String($.frontmatter.titulo??$.id):o,h=$?.frontmatter.fecha_verificacion,k=a.loading?t`<${U} label="Cargando la entrada" />`:null;if($){let y=t`<${fn} body=${$.body} title=${w} truncated=${$.truncated} raw=${!1} onRaw=${()=>{}} known=${[...$.links.out,$.id]} viewLink=${()=>{}} />`;n==="ficha"&&(y=t`<${Wt} frontmatter=${$.frontmatter} path=${$.ruta} />`),n==="enlaces"&&(y=t`<${gn} outgoing=${$.links.out} incoming=${$.links.in} />`),k=t`<${io}
        id="consulta-entrada"
        label="Partes de la entrada"
        tabs=${[{key:"contenido",label:"Contenido"},{key:"ficha",label:"Ficha"},{key:"enlaces",label:"Enlaces"}]}
        current=${n}
        onChange=${i}
        >${y}<//
      >
      <section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="consulta-verificada">
        <${D} level=${2} id="consulta-verificada">Desde que se verificó<//>
        <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
          ${typeof h=="string"?`Una persona la verificó el ${ce(h)}.`:"Ninguna persona la verificó todavía: tómela como una hipótesis."}
        </p>
        ${s?p.data?p.data.verificada?p.data.sin_cambios?t`<p>No cambió nada desde que ${p.data.verificado_por??"una persona"} la verificó.</p>`:t`<${Fr} title=${`Lo que cambió desde la versión que verificó ${p.data.verificado_por??"una persona"}`} diff=${p.data.diff?.diff??""} truncated=${!!p.data.diff?.truncated} />`:t`<p>No hay una versión verificada con la cual comparar.</p>`:p.error?t`<${T} ...${p.error} onRetry=${p.reload} />`:t`<${U} label="Comparando" />`:t`<span><${_} variant="secondary" size="sm" onClick=${()=>l(!0)}>Qué cambió desde que se verificó<//></span>`}
      </section>
      <section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="consulta-sirvio">
        <${D} level=${2} id="consulta-sirvio">¿Le sirvió?<//>
        <span class="group/actions flex flex-wrap items-center gap-2">
          ${_w.map(L=>t`<${_}
              key=${L.value}
              variant=${c===L.value?"primary":"secondary"}
              size="sm"
              busy=${v.busy&&c===L.value}
              onClick=${()=>{d(L.value),m(""),L.value==="util"&&v.run("util")}}
              >${L.label}<//
            >`)}
        </span>
        ${c&&c!=="util"?t`<${x} id="consulta-nota" label=${c==="incorrecta"?"Qué está mal":"Qué cambió"} error=${f}>
                <${ne} id="consulta-nota" value=${u} onInput=${L=>{g(L),m("")}} rows=${3} maxLength=${1e3} invalid=${!!f} describedBy=${f?"consulta-nota-error":void 0} required />
              <//>
              <span><${_} size="sm" busy=${v.busy} onClick=${()=>v.run(c)}>Enviar<//></span>`:null}
      </section>`}let C=$?t`<${K}>${ze(String($.frontmatter.tipo??""))}<//>
        ${$.frontmatter.verificacion?t`<${_o} value=${$.frontmatter.verificacion} />`:null}`:null;return t`<${J} title=${w} badges=${C} meta=${$?t`<code class="text-nota text-suave">${$.id}</code>`:null} actions=${t`<${H} to="/consulta" variant="secondary">Volver a la consulta<//>`}>
    ${a.error?t`<${T} ...${a.error} onRetry=${a.reload} />`:null}
    ${k}
  <//>`}var yw=[{value:"",label:"Todos los tipos"},...["conocimiento","fix","funcionalidad","decision","arquitectura","modulo","opcion","documento"].map(e=>({value:e,label:ze(e)}))];function av(){let[e,o]=Xe("consulta",{text:"",project:"",type:""}),[r,a]=b(e.text),n=e.text.trim().length>=2?`/entries/search?${new URLSearchParams({q:e.text.trim(),limit:"30",...e.project?{project:e.project}:{},...e.type?{tipo:e.type}:{}})}`:null,i=R(n),s=l=>{l.preventDefault(),o({...e,text:r})};return t`<${J} help=${_e("/consulta")} title="Consulta" description="Busque en la base: cada resultado dice si una persona lo comprobó.">
    <form class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>button]:min-h-8.5" role="search" onSubmit=${s}>
      <${x} id="consulta-texto" label="Buscar">
        <${I} id="consulta-texto" type="search" value=${r} onInput=${a} placeholder="Un síntoma, una opción, una tabla" maxLength=${200} autocomplete="off" />
      <//>
      <${x} id="consulta-proyecto" label="Proyecto">
        <${Me} id="consulta-proyecto" value=${e.project} onChange=${l=>o({...e,project:l})} first="Todos" />
      <//>
      <${x} id="consulta-tipo" label="Tipo">
        <${z} id="consulta-tipo" value=${e.type} onChange=${l=>o({...e,type:l})} options=${yw} />
      <//>
      <${_} type="submit">Buscar<//>
    </form>
    ${i.error?t`<${T} ...${i.error} onRetry=${i.reload} />`:null}
    ${n?i.data?t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${Y(i.data.total,"resultado","resultados")}</p>
              <ul class="grid gap-1 p-0 list-none">
                ${i.data.results.map(l=>t`<li key=${l.id} class="flex flex-wrap items-baseline gap-x-2 gap-y-1 px-3 py-2 rounded-lg bg-hundido">
                    <${ar} value=${l.confianza} />
                    <${H} to=${`/consulta/${l.id}`}>${l.titulo}<//>
                    <span class="text-nota text-suave">${ze(l.tipo)}${l.proyecto?` · ${l.proyecto}`:""} · <code>${l.id}</code></span>
                    ${l.proyecto_retirado?t`<span class="text-nota text-aviso">De un proyecto retirado</span>`:null}
                  </li>`)}
              </ul>`:i.loading?t`<${U} label="Buscando" />`:null:t`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Escriba al menos dos letras y elija «Buscar».</p>`}
  <//>`}var Js=[{pattern:"/",label:"Inicio",icon:"inicio",page:Tu,role:"admin"},{pattern:"/mi-dia",label:"Mi día",icon:"reloj",page:Cp,role:"lector"},{pattern:"/consulta",label:"Consulta",icon:"buscar",page:av,role:"lector"},{pattern:"/consulta/:id",crumb:":id",page:Xs,role:"lector"},{pattern:"/preguntar",label:"Preguntar",icon:"idea",page:Fb,role:"lector"},{pattern:"/solicitudes",label:"Solicitudes",icon:"campana",page:Kb,role:"lector"},{pattern:"/proyectos",label:"Proyectos",group:"Gestión",icon:"proyectos",page:w$,role:"admin"},{pattern:"/proyectos/nuevo",crumb:"Nuevo proyecto",page:Ag,role:"admin"},{pattern:"/proyectos/:codigo",crumb:":codigo",page:y$,role:"revisor"},{pattern:"/proyectos/:codigo/modulos/nuevo",crumb:"Nuevo módulo",page:Sg,role:"admin"},{pattern:"/documentos",label:"Documentos",group:"Gestión",icon:"documentos",page:dm,role:"admin"},{pattern:"/documentos/nuevo",crumb:"Registrar documento",page:tm,role:"admin"},{pattern:"/documentos/:id",crumb:":id",page:nm,role:"revisor"},{pattern:"/entradas",label:"Entradas",group:"Gestión",icon:"entradas",page:Am,role:"revisor"},{pattern:"/entradas/nueva",crumb:"Nueva entrada",page:cf,role:"revisor"},{pattern:"/entradas/eliminadas",crumb:"Eliminadas",page:Tm,role:"revisor"},{pattern:"/entradas/:id",crumb:":id",page:rg,role:"revisor"},{pattern:"/propuestas",label:"Propuestas",group:"Revisión",icon:"propuestas",page:R$,role:"revisor"},{pattern:"/propuestas/:id",crumb:":id",page:C$,role:"revisor"},{pattern:"/verificacion",label:"Verificación",group:"Revisión",icon:"verificacion",page:ev,role:"revisor"},{pattern:"/seguimiento",label:"Seguimiento",group:"Revisión",icon:"usuarios",page:Qb,role:"revisor"},{pattern:"/usuarios",label:"Usuarios",group:"Sistema",icon:"usuarios",page:Db,role:"admin"},{pattern:"/usuarios/nuevo",crumb:"Nuevo usuario",page:vb,role:"admin"},{pattern:"/usuarios/:user",crumb:":user",page:Ab,role:"admin"},{pattern:"/auditoria",label:"Auditoría",group:"Sistema",icon:"auditoria",page:vp,role:"admin",server:!0},{pattern:"/salud",label:"Salud",group:"Sistema",icon:"salud",page:yg,role:"admin",server:!0},{pattern:"/grafos",label:"Grafos",group:"Sistema",icon:"grafos",page:mg,role:"revisor"},{pattern:"/indicadores",label:"Indicadores",group:"Sistema",icon:"indicadores",page:wg,role:"revisor"},{pattern:"/indicadores/informe",crumb:"Informe del mes",page:kg,role:"admin"},{pattern:"/servidor",label:"Servidor",group:"Sistema",icon:"servidor",page:nb,role:"admin",server:!0},{pattern:"/vencimientos",label:"Vencimientos",group:"Sistema",icon:"reloj",page:Vb,role:"admin",server:!0},{pattern:"/integraciones",crumb:"Integraciones sin entrada",page:Gb,role:"admin",server:!0},{pattern:"/cuenta",crumb:"Mi cuenta",page:Yc,role:"lector"},{pattern:"/avisos",crumb:"Avisos",page:rv,role:"lector"}];function tv(e,o,r){return se(o,e.role)&&(r||!e.server)}function xw(e,o=!0){return Js.flatMap(r=>r.label&&tv(r,e,o)?[{path:r.pattern,label:r.label,group:r.group,icon:r.icon}]:[])}function nv(e,o=!0){let r=[];for(let a of xw(e,o)){let n=r.at(-1);n&&n.group===a.group?n.items.push(a):r.push({group:a.group,items:[a]})}return r}var ww={"/entradas/nueva":"Nueva entrada","/documentos/nuevo":"Registrar documento","/proyectos/nuevo":"Nuevo proyecto","/usuarios/nuevo":"Nuevo usuario"};function iv(e,o=!0){return Object.entries(ww).flatMap(([r,a])=>Qr(r,e,o)?[{path:r,label:a}]:[])}function sv(e,o,r=!0){let a=e.split("?")[0]??e;if(a==="/"||!Qr(a,o,r))return[];let n=a.split("/").filter(Boolean),i=Qr("/",o)?[{label:"Inicio",to:"/"}]:[];n.forEach((l,p)=>{let c=`/${n.slice(0,p+1).join("/")}`,d=Js.find(f=>Za(f.pattern,c)),u=d?.label??d?.crumb;if(!d||!u)return;p===0&&d.group&&i.push({label:d.group});let g=u.startsWith(":")?Za(d.pattern,c)?.[u.slice(1)]??u:u;i.push({label:g,to:c})});let s=i.at(-1);return s?[...i.slice(0,-1),{label:s.label}]:i}function fr(e){return se(e,"admin")?"/":se(e,"revisor")?"/propuestas":"/cuenta"}function lv(e,o){if(!(!o||o.user!==void 0&&o.user!==e.user))return Qr(o.returnTo,e.role)?o.returnTo:void 0}function kw(e){try{return decodeURIComponent(e)}catch{return e}}function Qr(e,o,r=!0){let a=/^\/entradas\/(?!nueva$|eliminadas$)([^/?]+)$/.exec(e.split("?")[0]??e);if(a&&!se(o,"revisor"))return{page:Xs,params:{id:kw(a[1]??"")}};for(let n of Js){let i=Za(n.pattern,e);if(i)return tv(n,o,r)?{page:n.page,params:{...ed(e),...i}}:void 0}}function dv(){let e=be();return t`<${J} title="Página no encontrada">
    <${Ie} title="Esta dirección no corresponde a ninguna sección del panel.">
      <${H} to=${fr(e?.user.role??"")}>Volver al inicio<//>
    <//>
  <//>`}var Ew=6e4;function Sw(e){return e instanceof fe&&(e.status===401||e.status===403)}function Cw(e){let o=lv(e,Te.get().signIn);return Te.set({signIn:null}),o||ut(),o??fr(e.role)}function Aw(){let e=od(),o=be(),r=bc(),[a,n]=b(()=>!o&&Ii()!==""),[i,s]=b(null),l=()=>{s(null),mt(Ii()).then(()=>n(!1),A=>{if(!Sw(A)){s(De(A));return}A.status===401?ot():ft(),n(!1)})},p=()=>{ft(),n(!1)};W(()=>{a&&l()},[]),W(()=>{dd(o?pd:void 0)},[o]),W(()=>{a||(!o&&e!=="/login"?Oe("/login",{replace:!0}):(o?.mustChange||o?.mustEnroll)&&e!=="/cuenta"?Oe("/cuenta",{replace:!0}):o&&e==="/login"&&Oe(Cw(o.user),{replace:!0}))},[a,o,e]);let c=!!(o&&!o.mustChange&&!o.mustEnroll&&se(o.user.role,"admin")),d=R(c?"/status":null),u=!!(o&&!o.mustChange&&!o.mustEnroll&&!c&&se(o.user.role,"revisor")),g=R(u?"/verification/queue?clase=conocimiento&limit=1":null),f=R(u?"/proposals?estado=pendiente&limit=200":null),m=!!(o&&!o.mustChange&&!o.mustEnroll),v=R(m?"/me/avisos?no_leidos=true":null),$=()=>{m&&v.reload(),c&&d.reload(),u&&(g.reload(),f.reload())};W(()=>{if(!m)return;let A=()=>{document.visibilityState==="visible"&&$()},B=setInterval(A,Ew);return document.addEventListener("visibilitychange",A),()=>{clearInterval(B),document.removeEventListener("visibilitychange",A)}},[m,c,u,v.reload,d.reload,g.reload,f.reload]);let w=qe(e);W(()=>{w.current!==e&&(w.current=e,$(),rt(document,no))},[e]);let[h,k]=b(()=>xi(pr()));W(()=>gd(),[]);let C=A=>{wi(A,{storage:pr(),root:document.documentElement,systemDark:fd()}),k(A)},y=qe(null),L=async A=>{let B=o?.user.role??"",Z=()=>(y.current??=q.get("/users").catch(()=>(y.current=null,[])),y.current),[te,G]=await Promise.all([q.get(Ud(A)),Hd(B)?Z():Promise.resolve([])]);return Vd(te.results,G,A)},O=t`<${Wl} toasts=${r} onDismiss=${Bi} />`;if(a&&i)return t`<main class="grid min-h-dvh [background:radial-gradient(36rem_28rem_at_46%_6%,_var(--brillo),_transparent_72%),_linear-gradient(165deg,_var(--menu-2),_var(--menu-1)_75%)] supports-[color:color-mix(in_lab,_red,_red)]:[background:radial-gradient(36rem_28rem_at_46%_6%,_color-mix(in_oklab,_var(--brillo)_30%,_transparent),_transparent_72%),_linear-gradient(165deg,_var(--menu-2),_var(--menu-1)_75%)] max-md:[grid-template-rows:auto_1fr] md:[grid-template-columns:minmax(0,_1.05fr)_minmax(0,_1fr)]">
      <div class="group/login-card grid gap-3.5 w-full max-w-78 p-0 rounded-xl border-linea/70 border-0 bg-transparent shadow-none group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
        <${T} ...${i} onRetry=${l} />
        <${_} variant="secondary" onClick=${p}>Ingresar con otro token<//>
      </div>
    </main>`;if(a)return t`<main class="group/center grid place-items-center min-h-dvh"><${U} label="Verificando la sesión" /></main>`;if(!o)return t`<${hc} />${O}`;let M=o.user.role,F=Ko(o.user),S=Qr(e,M,F),V=S?.page??dv,E=()=>{Ja()&&ft()};return t`<${ic}
      groups=${nv(M,F)}
      creates=${iv(M,F)}
      crumbs=${sv(e,M,F)}
      counts=${c?Pi(d.data):u?Xd(g.data,f.data,o.user.user):{}}
      current=${e}
      userName=${o.user.name}
      userId=${o.user.user}
      roleName=${to(M)}
      notice=${td(o,Date.now())}
      search=${{find:L,onGo:Oe,allPath:Yd}}
      theme=${h}
      onTheme=${C}
      onSignOut=${E}
      onAccount=${()=>Oe("/cuenta")}
      unread=${e==="/avisos"?0:v.data?.no_leidos??0}
    >
      <${V} key=${e} params=${S?.params??{}} />
    <//>
    <${ud} />
    ${O}`}var cv=document.getElementById("app");cv&&(ld(document),Ga(t`<${Aw} />`,cv));
