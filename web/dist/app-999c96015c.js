var Ie,As,wb,Vo,Sn,Lt,Ls,Rt,Ps,Tn,Cn,kb,Kr=Symbol.for("pv"),Pt={},Dt=[],Eb=/^m(i|n|o|s|text|space)$/,Rn=Array.isArray,It=Dt.slice,Ho=Object.assign;function ir(e){e&&e.parentNode&&e.remove()}function An(e,o,r){var t,n,i,s={},l=arguments.length;for(i in o)i=="key"?t=o[i]:i=="ref"&&typeof e!="function"?n=o[i]:s[i]=o[i];return l>2&&(s.children=l>3?It.call(arguments,2):r),kr(e,s,t,n,null)}function Ln(e,o,r){var t,n,i,s=Ho({},e.props),l=arguments.length;for(i in o)i=="key"?t=o[i]:i=="ref"&&typeof e.type!="function"?n=o[i]:s[i]=o[i];return l>2&&(s.children=l>3?It.call(arguments,2):r),kr(e.type,s,t!==void 0?t:e.key,n!==void 0?n:e.ref,null)}function kr(e,o,r,t,n){var i={type:e,props:o,key:r,ref:t,__k:null,__:null,__b:0,__e:null,__c:null,constructor:Kr,__v:n||++As,__i:-1,__u:0};return!n&&Ie.vnode&&Ie.vnode(i),i}function Bt(e){return e.children}function Gr(e,o){this.props=e,this.context=o,this.__g=0}function sr(e,o){if(o!=null){for(var r;o<e.__k.length;o++)if((r=e.__k[o])&&r.__e)return r.__e;if(typeof e.type!="function"||e.props.__P)return null}return e.__&&sr(e.__,e.__i+1)}function Ts(e){(8&e.__g||(e.__g|=8,Vo.push(e),Lt++))&&Sn==Ie.debounceRendering||((Sn=Ie.debounceRendering)||queueMicrotask)(Ds)}function Ds(){try{for(var e,o,r,t,n,i,s,l=1;Vo.length;)if(Ie.__k&&Ie.__k(),Vo.length>l&&Vo.sort(Ls),e=Vo.shift(),l=Vo.length,e&&8&e.__g&&(n=e.__P)&&(t=(o=e.__v).__e,i=[],s=[],(r=Ho({constructor:Kr},o)).__v=o.__v+1,Ie.vnode&&Ie.vnode(r),Pn(n,r,o,e.__n,n.namespaceURI,32&o.__u?[t]:null,i,t||sr(o),32&o.__u,s),r.__v=o.__v,r.__.__k[r.__i]=r,qs(i,r,s),o.__=o.__e=null,r.__e!=t))for(;(r=r.__)&&r.__c&&!r.props.__P;)r.__e=null,r.__k.some(function(p){return p&&(r.__e=p.__e)})}finally{(Lt=Vo.length)&&(Sn||queueMicrotask)(Ds)}}function Is(e,o,r,t,n,i,s,l,p,d,c){var m,f,u,$,b,g,x,h=t.__k||Dt;for(Rn(o)||(o=[o]),p=Sb(r,o,h,p,g=o.length),m=0;m<g;m++)(u=r.__k[m])!=null&&(f=~u.__i&&h[u.__i]||Pt,u.__i=m,x=Pn(e,u,f,n,i,s,l,p,d,c),$=u.__e,(f.ref!=u.ref||8&f.__u)&&(f.ref&&Dn(f.ref,null,u,f),u.ref&&c.push(u.ref,u.__c||$,u)),b=b||$,!(4&u.__u)||u.__v&&p&&p==f.__e&&typeof u.type=="function"?typeof u.type=="function"&&x!==void 0?p=x:$&&(p=$.nextSibling):p=Bs(u,p,e,!f.__v),f.__&&(f.__=f.__e=null),u.__u&=-21);return r.__e=b,p}function Sb(e,o,r,t,n){var i,s,l,p,d,c,m,f,u,$=r.length,b=$,g=0,x=0,h=e.__k=Array(n);for(i=0;i<n;i++)(s=o[i])!=null&&typeof s!="boolean"&&typeof s!="function"?(typeof s!="object"||s.constructor===String?s=h[i]=kr(null,s):Rn(s)?s=h[i]=kr(Bt,{children:s}):s.constructor===Kr&&s.__b?s=h[i]=kr(s.type,s.props,s.key,s.ref,s.__v):h[i]=s,p=i+g,s.__=e,s.__b=e.__b+1,l=null,~(d=s.__i=Cb(s,r,p,b))&&(b--,(l=r[d])&&(l.__u|=2)),l&&l.__v?(s.__u|=16,d==p-1?g--:d==p+1?g++:d!=p&&(d>p?g--:g++,x=1)):(~d||(n>$?g--:n<$&&g++),typeof s.type!="function"&&(s.__u|=4))):h[i]=null;if(x){for(c=[],m=[],i=0;i<n;i++)if((s=h[i])&&16&s.__u){for(g=0,f=c.length;g<f;)c[u=g+f>>1]<s.__i?g=u+1:f=u;c[g]=s.__i,m[i]=g+1}for(g=c.length;i--;)m[i]&&(m[i]==g?g--:h[i].__u|=4)}if(b)for(i=0;i<$;i++)!(l=r[i])||2&l.__u||(l.__e==t&&(t=sr(l)),In(l,l));return t}function Bs(e,o,r,t){var n,i,s,l,p;if(typeof e.type=="function"){if(e.props.__P)return o;if(n=e.__k)for(i=0;i<n.length;i++)(s=n[i])&&(s.__=e,o=Bs(s,o,r,!1));return o}for(o&&!o.parentNode&&(o=sr(e))&&!o.parentNode&&(o=null),l=e.__e,p=o;p&&p.nodeType==8;)p=p.nextSibling;for(l!=p&&(!t&&r.moveBefore&&l.parentNode?r.moveBefore(l,o):r.insertBefore(l,o||null)),o=l;(o=o&&o.nextSibling)&&o.nodeType==8&&!o.data.startsWith("$s"););return o}function Ot(e,o){return o=o||[],e!=null&&typeof e!="boolean"&&(Rn(e)?e.some(function(r){Ot(r,o)}):o.push(e)),o}function Cb(e,o,r,t){var n,i=e.key,s=e.type,l=o[r],p=l&&!(2&l.__u);if(l===null&&i==null||p&&i==l.key&&s==l.type)return r;if(t>(p?1:0)){for(n=r-1;n>=0;n--)if((l=o[n])&&!(2&l.__u)&&i==l.key&&s==l.type)return n;for(n=r+1;n<o.length;n++)if((l=o[n])&&!(2&l.__u)&&i==l.key&&s==l.type)return n}return-1}function Rs(e,o,r){r==null&&(r=""),o[0]=="-"?e.setProperty(o,r):e[o]=r}function Tt(e,o,r,t,n){var i,s;if(o=="style")if(typeof r=="string")e.style.cssText=r;else{if(typeof t=="string"&&(e.style.cssText=t=""),t)for(o in t)r&&o in r||Rs(e.style,o);if(r)for(o in r)t&&r[o]===t[o]||Rs(e.style,o,r[o])}else if(o[0]=="o"&&o[1]=="n")typeof r!="function"&&(r=null),(e.__e||(e.__e={}))[o]=r,r&&typeof t=="function"||(s=Cn[o]||(Cn[o]=Tb(o)),(e.__a||(e.__a={}))[o]=Tn,i=o!=(o=o.replace(Ps,"$1")),(o=o.slice(2))[0]<"a"&&(o=o.toLowerCase()),r?e.addEventListener(o,s,i):e.removeEventListener(o,s,i));else{if(n=="http://www.w3.org/2000/svg")o=o.replace(/xlink(H|:h)/,"h").replace(/sName$/,"s");else if(o!="width"&&o!="height"&&o!="href"&&o!="list"&&o!="form"&&o!="tabIndex"&&o!="download"&&o!="rowSpan"&&o!="colSpan"&&o!="role"&&o!="popover"&&o in e)try{return void(e[o]=r??"")}catch{}if(typeof r=="function")return;r==null||r===!1&&o[4]!="-"?e.removeAttribute(o):e.setAttribute(o,o=="popover"&&r==1?"":r)}}function Tb(e){return function(o){var r=this.__e;if(r){if(r=r[e],o[Rt]==null)o[Rt]=Tn++;else if(o[Rt]<this.__a[e])return;return r(Ie.event?Ie.event(o):o)}}}function Pn(e,o,r,t,n,i,s,l,p,d){var c,m,f,u,$,b,g,x,h,y,T,w,E,j,R,U,L,G,S=o.type;if(o.constructor!==Kr)return null;128&r.__u&&(p=32&r.__u,c=r.__c.__z)&&(o.__u|=p,m=i=[],c.nodeType==8?l=At(c,i):i.push(c),l=i[0]||l),(c=Ie.__b)&&c(o);e:if(typeof S=="function"){f=s.length;try{if(x=o.props,h=(c=S.prototype)&&c.render,y=(c=S.contextType)&&t[c.__c],T=c?y?y.props.value:c.__:t,(u=r.__c)?(o.__c=u,2&u.__g&&(u.__g|=1)):(h?o.__c=u=new S(x,T):(o.__c=u=new Gr(x,T),u.constructor=S,u.render=Ab),y&&y.sub(u),u.state||(u.state={}),u.__n=t,u.__g|=8,u.__h=[],u.__k=[]),h&&(u.__s||(u.__s=u.state),S.getDerivedStateFromProps&&(u.__s==u.state&&(u.__s=Ho({},u.__s)),Ho(u.__s,S.getDerivedStateFromProps(x,u.__s)))),$=u.props,b=u.state,u.__v=o,r.__c){if(x!==$&&h&&!S.getDerivedStateFromProps&&u.componentWillReceiveProps&&u.componentWillReceiveProps(x,T),o.__v==r.__v&&!(8&u.__g)||!(4&u.__g)&&u.shouldComponentUpdate&&u.shouldComponentUpdate(x,u.__s,T)===!1){o.__v!=r.__v&&(u.props=x,u.state=u.__s,u.__g&=-9),o.__e=r.__e,o.__k=r.__k,o.__k.some(function(C){C&&(C.__=o)}),Dt.push.apply(u.__h,u.__k),u.__k=[],u.__h.length&&s.push(u),l=sr(r);break e}u.componentWillUpdate&&u.componentWillUpdate(x,u.__s,T),h&&u.componentDidUpdate&&u.__h.push(function(){u.componentDidUpdate($,b,g)})}else h&&!S.getDerivedStateFromProps&&u.componentWillMount&&u.componentWillMount(),h&&u.componentDidMount&&u.__h.push(u.componentDidMount);u.context=T,u.props=x,u.__P=e,u.__g&=-5,w=Ie.__r,E=h?1:25;do u.__g&=-9,w&&w(o),c=u.render(u.props,u.state=u.__s,u.context);while(8&u.__g&&--E);h&&(Dt.push.apply(u.__h,u.__k),u.__k=[]),u.state=u.__s,u.getChildContext&&(t=Ho({},t,u.getChildContext())),h&&r.__c&&u.getSnapshotBeforeUpdate&&(g=u.getSnapshotBeforeUpdate($,b)),j=c&&c.type===Bt&&c.key==null?c.props.children:c,x.__P&&(c=l,n=(e=x.__P).namespaceURI,p=i=null,r.props&&r.props.__P!=e&&(r.__k.some(function(C){C&&In(C,C)}),r.__k=null),l=r.__k&&sr(r,0)),l=Is(e,j,o,r,t,n,i,s,l,p,d),x.__P&&(o.__e=null,l=c),o.__u&=-161,m&&m.some(ir),u.__h.length&&s.push(u),1&u.__g&&(u.__g&=-4)}catch(C){if(s.length=f,o.__v=null,p||i)if(C&&C.then){if(o.__u|=128|p,i){for(~(L=i.indexOf(l||void 0))||(L=i.length);(G=i[L-1])&&G.nodeType==8;)L--;for(;L<i.length;L++)if(G=i[L])if(i[L]=null,R){if(G==U)break}else{if(G.nodeType!=8)break;G.data.startsWith("$s")&&(U=At(R=G))}}if(!R){for(;l&&l.nodeType==8&&l.nextSibling;)l=l.nextSibling;R=l}(c=At(R=o.__c.__z||(o.__c.__z=R)))?(o.__e=R,l=c):o.__e=l,l=l&&l.nextSibling}else i&&i.some(ir);else o.__e=r.__e;o.__k||(o.__k=r.__k||[]),o.__k.some(function(B){B&&(B.__=o)}),C&&C.then||Os(o),(c=r.__c)&&c.__v!=o&&((o.__c=c).__v=o),Ie.__e(C,o,r)}}else l=o.__e=Rb(r.__e,o,r,t,n,i,s,p,d,e);return(c=Ie.diffed)&&c(o),l}function At(e,o){if(e&&e.nodeType==8&&e.data.startsWith("$s"))for(var r=1;e=e.nextSibling;){if(e.nodeType==8){if(e.data.startsWith("$s"))r++;else if(e.data.startsWith("/$s")&&!--r)return e}o&&o.push(e)}}function Os(e){e&&(e.__c&&(e.__c.__g|=4),e.__k&&e.__k.some(Os))}function qs(e,o,r){for(var t=0;t<r.length;)Dn(r[t++],r[t++],r[t++]);Ie.__c&&Ie.__c(o,e),e.some(function(n){try{e=n.__h,n.__h=[],e.some(function(i){i.call(n)})}catch(i){Ie.__e(i,n.__v)}})}function Rb(e,o,r,t,n,i,s,l,p,d){var c,m,f,u,$,b,g,x,h=r.props||Pt,y=o.props,T=o.type;if(T=="svg"?n="http://www.w3.org/2000/svg":T=="math"?n="http://www.w3.org/1998/Math/MathML":n||(n="http://www.w3.org/1999/xhtml"),i){for(c=0;c<i.length;c++)if(($=i[c])&&(T?$.localName==T:$.nodeType==3)){e=$,i[c]=null;break}}if(!e){if(x=d.ownerDocument||document,!T)return x.createTextNode(y);e=x.createElementNS(n,T,y.is?y:d),l&&(Ie.__m&&Ie.__m(o,i),l=!1),i=null}if(T){if(d=T=="template"&&e.content||e,i=T=="textarea"&&y.defaultValue!=null?null:i&&It.call(d.childNodes),!l&&i)for(h={},c=0;c<e.attributes.length;c++)h[($=e.attributes[c]).name]=$.value;for(c in h)$=h[c],c=="dangerouslySetInnerHTML"?f=$:c=="children"||c in y||c=="value"&&"defaultValue"in y||c=="checked"&&"defaultChecked"in y||Tt(e,c,null,$,n);for(c in y)$=y[c],c=="children"?u=$:c=="dangerouslySetInnerHTML"?m=$:c=="value"?b=$:c=="checked"?g=$:l&&typeof $!="function"||h[c]===$||Tt(e,c,$,h[c],n);m?(l||f&&(m.__html==f.__html||m.__html==e.innerHTML)||(e.innerHTML=m.__html),o.__k=[]):(f&&(e.textContent=""),(T=="foreignObject"||n=="http://www.w3.org/1998/Math/MathML"&&Eb.test(T))&&(n="http://www.w3.org/1999/xhtml"),Is(d,u,o,r,t,n,i,s,i?i[0]:r.__k&&sr(r,0),l,p),i&&i.some(ir)),l&&T!="textarea"||(c="value",T=="progress"&&b==null?e.removeAttribute(c):b==null||b===e[c]&&(T!="progress"||b)||Tt(e,c,b,h[c],n),c="checked",g!=null&&g!=e[c]&&Tt(e,c,g,h[c],n))}else h===y||l&&e.data==y||(e.data=y);return e}function Dn(e,o,r,t){try{typeof e=="function"?o?o.__x=e(o)||1:t&&(t=t.__c||t.__e)&&(o=t.__x)&&(t.__x=null,typeof o=="function"?o():e(null)):e.current=o}catch(n){Ie.__e(n,r)}}function In(e,o,r){var t,n,i,s;if(Ie.unmount&&Ie.unmount(e),!(t=e.ref)||t.current&&t.current!=e.__e||Dn(t,null,o,e),t=e.__c){if(t.componentWillUnmount)try{t.componentWillUnmount()}catch(l){Ie.__e(l,o)}t.__P=t.__n=null}if(t=e.__k)for(s=0;s<t.length;s++)t[s]&&In(t[s],o,typeof e.type!="function"||r&&!e.props.__P);r||((t=e.__c)&&(t=t.__z)&&(n=At(t,i=[]))&&(t==e.__e&&i.some(ir),ir(n),ir(t)),ir(e.__e)),e.__e=e.__c=e.__=null}function Ab(e,o,r){return this.constructor(e,r)}function qt(e,o){var r,t,n,i;Ie.__&&Ie.__(e,o),o.nodeType==9&&(o=o.documentElement),t=(r=e&&32&e.__u)?null:o.__k,o.__k=kr(Bt,{children:[e]}),n=[],i=[],Pn(o,o.__k,t||Pt,Pt,o.namespaceURI,t?null:o.firstChild?It.call(o.childNodes):null,n,t?t.__e:o.firstChild,r,i),qs(n,o.__k,i),o.__k.props.children=null}Ie={__e:function(e,o,r,t){for(var n,i,s;o=o.__;)if((n=o.__c)&&(o=n.__v)&&!(1&n.__g)){n.__g|=4;try{if((s=(i=n.constructor)&&i.getDerivedStateFromError)&&n.setState(i.getDerivedStateFromError(e)),n.componentDidCatch&&(n.componentDidCatch(e,t||{}),s=1),s&&8&n.__g)return void(n.__g|=2)}catch(l){e=l}}throw Lt=0,e}},As=0,wb=function(e){return e!=null&&e.constructor===Kr},Gr.prototype.setState=function(e,o){var r=this.__s;r&&r!=this.state||(r=this.__s=Ho({},this.state)),typeof e=="function"&&(e=e(Ho({},r),this.props)),e&&(Ho(r,e),this.__v&&(o&&this.__k.push(o),Ts(this)))},Gr.prototype.forceUpdate=function(e){this.__v&&(this.__g|=4,e&&this.__h.push(e),Ts(this))},Gr.prototype.render=Bt,Vo=[],Lt=0,Ls=function(e,o){return e.__v.__b-o.__v.__b},Rt=Symbol(),Ps=/(PointerCapture)$|Capture$/i,Tn=0,Cn={},kb=0;var Ns=function(e,o,r,t){var n;o[0]=0;for(var i=1;i<o.length;i++){var s=o[i++],l=o[i]?(o[0]|=s?1:2,r[o[i++]]):o[++i];s===3?t[0]=l:s===4?t[1]=Object.assign(t[1]||{},l):s===5?(t[1]=t[1]||{})[o[++i]]=l:s===6?t[1][o[++i]]+=l+"":s?(n=e.apply(l,Ns(e,l,r,["",null])),t.push(n),l[0]?o[0]|=2:(o[i-2]=0,o[i]=n)):t.push(l)}return t},Ms=new Map;function js(e){var o=Ms.get(this);return o||(o=new Map,Ms.set(this,o)),(o=Ns(this,o.get(e)||(o.set(e,o=(function(r){for(var t,n,i=1,s="",l="",p=[0],d=function(f){i===1&&(f||(s=s.replace(/^\s*\n\s*|\s*\n\s*$/g,"")))?p.push(0,f,s):i===3&&(f||s)?(p.push(3,f,s),i=2):i===2&&s==="..."&&f?p.push(4,f,0):i===2&&s&&!f?p.push(5,0,!0,s):i>=5&&((s||!f&&i===5)&&(p.push(i,0,s,n),i=6),f&&(p.push(i,f,0,n),i=6)),s=""},c=0;c<r.length;c++){c&&(i===1&&d(),d(c));for(var m=0;m<r[c].length;m++)t=r[c][m],i===1?t==="<"?(d(),p=[p],i=3):s+=t:i===4?s==="--"&&t===">"?(i=1,s=""):s=t+s[0]:l?t===l?l="":s+=t:t==='"'||t==="'"?l=t:t===">"?(d(),i=1):i&&(t==="="?(i=5,n=s,s=""):t==="/"&&(i<5||r[c][m+1]===">")?(d(),i===3&&(p=p[0]),i=p,(p=p[0]).push(2,0,i),i=0):t===" "||t==="	"||t===`
`||t==="\r"?(d(),i=2):s+=t),i===3&&s==="!--"&&(i=4,p=p[0])}return d(),p})(e)),o),arguments,[])).length>1?o:o[0]}var a=js.bind(An);var Qs,Eo,zs,Bn=Object.is,Wr=0,Ws=[],Mt=[],ro=Ie,Fs=ro.__r,Us=ro.diffed,Vs=ro.__c,Hs=ro.unmount;function qn(e){var o=Qs++;ro.__h&&ro.__h(Eo,o,Wr||e),Wr=0;var r=Eo.__H||(Eo.__H={__:[],__h:[]});return r.__[o]||(r.__[o]={})}function v(e){return Wr=1,Ys(Zs,e)}function Ys(e,o,r){var t,n=qn(2);return n.t=e,n.__c||(n.__=[r?r(o):Zs(void 0,o),function(i){var s=(n.__N||n.__)[0],l=n.t(s,i);Bn(s,l)||(n.__N=[l,n.__[1]],n.__c.setState({}))}],n.__c=Eo,Eo.__f||(Eo.__f=!0,Eo.shouldComponentUpdate=(t=Eo.shouldComponentUpdate,function(i,s,l){var p=this.__H;if(!p)return!0;var d=!1,c=this.props!=i;if(p.__.some(function(f){f.__N&&(d=!0,Bn(f.__[0],f.__N[0])||(c=!0))}),t){var m=t.call(this,i,s,l);return d?m||c:m}return!d||c}))),n.__}function K(e,o){var r=qn(3);!ro.__s&&Js(r.__H,o)&&(r.__P=!0,r.__=e,r.u=o,Eo.__H.__h.push(r))}function Se(e){return Wr=5,Mn(function(){return{current:e}},[])}function Mn(e,o){var r=qn(7);return Js(r.__H,o)&&(r.__=e(),r.__H=o),r.__}function Yr(e,o){return Wr=8,Mn(function(){return e},o)}function Xs(e){for(var o,r=[],t=function(){try{Qr(o)}catch(n){e?ro.__e(n,{__:(o=o.__P)&&o.__v}):(o.__c=function(){throw n},r.push(o))}};o=Mt.shift();)t();Mt=r}function Lb(){var e;do for(Xs(1);e=Ws.shift();){var o=e.__H;if(e.__P&&o)try{o.__h.some(Qr),o.__h.some(On),o.__h=[]}catch(r){o.__h=[],ro.__e(r,e.__v)}}while(Mt.length)}ro.__k=Xs,ro.__r=function(e){Fs&&Fs(e);var o=e.__c,r=o.__H;r&&(Eo==o?o.__h=[]:(r.__h.some(Qr),r.__h.some(On)),r.__h=[],r.__.some(function(t){t.__N&&(t.__=t.__N),t.u=t.__N=void 0})),Eo=o,Qs=0},ro.diffed=function(e){Us&&Us(e);var o=e.__c;o&&o.__H&&(o.__H.__h.length&&Ks(Ws.push(o)),o.__H.__.some(function(r){r.u&&(r.__H=r.u)})),Eo=null},ro.__c=function(e,o){o.some(function(r){try{r.__h.some(Qr),r.__h=r.__h.filter(function(t){return!t.__||On(t)})}catch(t){r.__h=[function(){throw t}]}}),Vs&&Vs(e,o)},ro.unmount=function(e){Hs&&Hs(e);var o,r,t=e.__c;t&&t.__H&&(t.__H.__.some(function(n){try{if(n.__P&&n.__c){if(r===void 0){for(r=e.__;r&&(!r.__c||!r.__c.__P);)r=r.__;r=r&&r.__c}n.__P=r,Ks(Mt.push(n))}else Qr(n)}catch(i){o=i}}),t.__H=void 0,o&&ro.__e(o,t.__v))};var Gs=typeof requestAnimationFrame=="function";function Pb(e){var o=function(){clearTimeout(r),Gs&&cancelAnimationFrame(t),setTimeout(e)},r=setTimeout(o,35),t=Gs&&requestAnimationFrame(o)}function Ks(e){e!=1&&zs==ro.requestAnimationFrame||((zs=ro.requestAnimationFrame)||Pb)(Lb)}function Qr(e){var o=e.__c;typeof o=="function"&&(e.__c=void 0,o())}function On(e){e.__c=e.__()}function Js(e,o){return!e||e.length!=o.length||o.some(function(r,t){return!Bn(r,e[t])})}function Zs(e,o){return typeof o=="function"?o(e):o}var Db={primary:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-transparent bg-accion font-semibold whitespace-nowrap no-underline text-accion-texto transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:bg-sol group-[&]/page-header-portada:hover:bg-marfil! [&:hover:not(:disabled)]:bg-accion-2 group-[&]/page-header-portada:text-marca-tinta group-[&]/page-header-portada:hover:text-marca-tinta! [&:hover:not(:disabled)]:text-accion-texto active:[scale:0.98] disabled:cursor-not-allowed disabled:border-control/45 disabled:bg-hundido disabled:text-suave [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60",secondary:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-control/45 bg-superficie font-semibold whitespace-nowrap no-underline text-tinta transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:[border-color:color-mix(in_srgb,_#fff_35%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[border-color:color-mix(in_oklab,_var(--color-white)_35%,_transparent)] [&:hover:not(:disabled)]:border-control [&:hover:not(:disabled)]:bg-hundido group-[&]/page-header-portada:text-white group-[&]/page-header-portada:hover:text-white! [&:hover:not(:disabled)]:text-tinta active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 group-[&]/page-header-portada:[background-color:color-mix(in_srgb,_#fff_12%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_12%,_transparent)] group-[&]/page-header-portada:hover:[background-color:color-mix(in_srgb,_#fff_22%,_transparent)]! group-[&]/page-header-portada:hover:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_22%,_transparent)]!",danger:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-error/45 bg-superficie font-semibold whitespace-nowrap no-underline text-error transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 [&:hover:not(:disabled)]:border-error in-[dialog]:border-transparent [&:hover:not(:disabled)]:bg-error-tenue in-[dialog]:bg-error in-[dialog]:[&:hover:not(:disabled)]:bg-error in-[dialog]:text-accion-texto active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 in-[dialog]:[&:hover:not(:disabled)]:[--tw-brightness:brightness(92%)] in-[dialog]:[&:hover:not(:disabled)]:[filter:var(--tw-blur,)_var(--tw-brightness,)_var(--tw-contrast,)_var(--tw-grayscale,)_var(--tw-hue-rotate,)_var(--tw-invert,)_var(--tw-saturate,)_var(--tw-sepia,)_var(--tw-drop-shadow,)]",ghost:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-transparent bg-transparent font-semibold whitespace-nowrap no-underline text-accion transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/shell-user:flex-1 group-[&]/shell-user:min-h-7 group-[&]/login-card:mt-1 group-[&]/shell-user:px-2 group-[&]/table:in-[td]:px-1.5 group-[&]/shell-user:hover:bg-nav-pasa [&:hover:not(:disabled)]:bg-accion-tenue group-[&]/shell-user:text-nota group-[&]/shell-user:text-nav-texto group-[&]/shell-user:hover:text-nav-fuerte active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60"},Ib={primary:"inline-flex items-center justify-center gap-1.5 min-h-7 py-1 px-2.5 border rounded-lg border-transparent bg-accion font-semibold whitespace-nowrap no-underline text-nota text-accion-texto transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:bg-sol group-[&]/page-header-portada:hover:bg-marfil! [&:hover:not(:disabled)]:bg-accion-2 group-[&]/page-header-portada:text-marca-tinta group-[&]/page-header-portada:hover:text-marca-tinta! [&:hover:not(:disabled)]:text-accion-texto active:[scale:0.98] disabled:cursor-not-allowed disabled:border-control/45 disabled:bg-hundido disabled:text-suave [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60",secondary:"inline-flex items-center justify-center gap-1.5 min-h-7 py-1 px-2.5 border rounded-lg border-control/45 bg-superficie font-semibold whitespace-nowrap no-underline text-nota text-tinta transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:[border-color:color-mix(in_srgb,_#fff_35%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[border-color:color-mix(in_oklab,_var(--color-white)_35%,_transparent)] [&:hover:not(:disabled)]:border-control [&:hover:not(:disabled)]:bg-hundido group-[&]/page-header-portada:text-white group-[&]/page-header-portada:hover:text-white! [&:hover:not(:disabled)]:text-tinta active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 group-[&]/page-header-portada:[background-color:color-mix(in_srgb,_#fff_12%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_12%,_transparent)] group-[&]/page-header-portada:hover:[background-color:color-mix(in_srgb,_#fff_22%,_transparent)]! group-[&]/page-header-portada:hover:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_22%,_transparent)]!",danger:"inline-flex items-center justify-center gap-1.5 min-h-7 py-1 px-2.5 border rounded-lg border-error/45 bg-superficie font-semibold whitespace-nowrap no-underline text-nota text-error transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 [&:hover:not(:disabled)]:border-error in-[dialog]:border-transparent [&:hover:not(:disabled)]:bg-error-tenue in-[dialog]:bg-error in-[dialog]:[&:hover:not(:disabled)]:bg-error in-[dialog]:text-accion-texto active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 in-[dialog]:[&:hover:not(:disabled)]:[--tw-brightness:brightness(92%)] in-[dialog]:[&:hover:not(:disabled)]:[filter:var(--tw-blur,)_var(--tw-brightness,)_var(--tw-contrast,)_var(--tw-grayscale,)_var(--tw-hue-rotate,)_var(--tw-invert,)_var(--tw-saturate,)_var(--tw-sepia,)_var(--tw-drop-shadow,)]",ghost:"inline-flex items-center justify-center gap-1.5 min-h-7 py-1 px-2.5 border rounded-lg border-transparent bg-transparent font-semibold whitespace-nowrap no-underline text-nota text-accion transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/shell-user:flex-1 group-[&]/shell-user:min-h-7 group-[&]/login-card:mt-1 group-[&]/shell-user:px-2 group-[&]/table:in-[td]:px-1.5 group-[&]/shell-user:hover:bg-nav-pasa [&:hover:not(:disabled)]:bg-accion-tenue group-[&]/shell-user:text-nota group-[&]/shell-user:text-nav-texto group-[&]/shell-user:hover:text-nav-fuerte active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60"};function _({children:e,type:o="button",variant:r="primary",size:t="md",disabled:n=!1,busy:i=!1,onClick:s}){let l=p=>p.preventDefault();return a`<button
    type=${o}
    class=${(t==="sm"?Ib:Db)[r]}
    disabled=${n}
    aria-disabled=${i?"true":void 0}
    aria-busy=${i?"true":void 0}
    onClick=${i?l:s}
  >
    ${i?a`<span class="inline-block max-w-2xl w-3.5 h-3.5 border-2 rounded-full border-current border-r-transparent [background:none] [background-repeat:no-repeat] [background-image:none] animate-[gira_0.7s_linear_infinite] group-[&]/center:w-72" aria-hidden="true"></span>`:null}${e}
  </button>`}function H({small:e=!1,label:o="Cargando"}){return a`<span class=${e?"inline-block max-w-2xl w-3.5 h-3.5 border-2 rounded-full border-current border-r-transparent [background:none] [background-repeat:no-repeat] [background-image:none] animate-[gira_0.7s_linear_infinite] group-[&]/center:w-72":"block h-28 w-full max-w-2xl rounded-lg [background:linear-gradient(var(--linea)_0_0)_0_0_/_38%_14px,_linear-gradient(var(--linea)_0_0)_0_34px_/_100%_12px,_linear-gradient(var(--linea)_0_0)_0_60px_/_92%_12px,_linear-gradient(var(--linea)_0_0)_0_86px_/_74%_12px] animate-[brillo_1.3s_ease-in-out_infinite] [background-repeat:no-repeat] group-[&]/center:w-72"} role="status"><span class="sr-only">${o}</span></span>`}function P({title:e,detail:o,problems:r,requestId:t,onRetry:n,action:i}){return a`<div class="group/banner-error px-3.5 py-2.5 rounded-lg bg-error-tenue" role="alert">
    <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">${e}</p>
    ${o?a`<p class="mt-0.5 text-nota">${o}</p>`:null}
    ${r?.length?a`<ul class="mt-0.5 pl-5 list-disc text-nota">${r.map(s=>a`<li key=${s}>${s}</li>`)}</ul>`:null}
    ${t?a`<p class="mt-0.5 text-nota">Referencia: <code>${t}</code></p>`:null}
    ${n||i?a`<div class="flex gap-2 mt-2.5">
            ${i?a`<${_} variant="secondary" onClick=${i.onClick}>${i.label}<//>`:null}
            ${n?a`<${_} variant="secondary" onClick=${n}>Reintentar<//>`:null}
          </div>`:null}
  </div>`}function el({toasts:e,onDismiss:o}){return a`<div class="fixed right-4 bottom-13 z-50 grid gap-2 [width:min(21rem,_calc(100vw_-_2rem))] print:hidden!" aria-live="polite">
    ${e.map(r=>a`<div key=${r.id} class=${r.kind==="error","flex items-start gap-2.5 px-3.5 py-2.5 border rounded-lg border-linea bg-superficie shadow-alta animate-entra [&::before]:[content:var(--texto-visto)] [&::before]:grid [&::before]:place-items-center [&::before]:w-5 [&::before]:h-5 [&::before]:rounded-full [&::before]:bg-ok-tenue [&::before]:text-nota [&::before]:font-bold [&::before]:text-ok [&::before]:shrink-0"} role=${r.kind==="error"?"alert":"status"}>
        <div class="flex-1 min-w-0">
          <p class="font-semibold">${r.title}</p>
          ${r.detail?a`<p class="wrap-anywhere text-nota text-suave">${r.detail}</p>`:null}
          ${r.reference?a`<p class="wrap-anywhere text-nota text-suave">Referencia: <code>${r.reference}</code></p>`:null}
        </div>
        <button type="button" class="border-0 bg-transparent text-lg leading-4 text-tenue hover:text-tinta" aria-label="Cerrar aviso" onClick=${()=>o(r.id)}>×</button>
      </div>`)}
  </div>`}var Nn={INVALID_ARGUMENT:"Los datos no son válidos",NOT_FOUND:"No existe",FORBIDDEN:"Operación no permitida",AMBIGUOUS_ID:"El ID está repetido en dos archivos",VERSION_CONFLICT:"La entrada cambió desde que se abrió",POSSIBLE_DUPLICATE:"Ya existe algo muy parecido",WRONG_PROJECT:"El repositorio es de otro proyecto",VALIDATION_FAILED:"No cumple las reglas del vault",SECRET_DETECTED:"El contenido parece incluir un secreto",SENSITIVE_CHANGE:"El cambio necesita una propuesta",TOO_LARGE:"Supera el tamaño permitido",WRITE_FAILED:"No se pudo guardar el cambio",VAULT_NOT_INITIALIZED:"El vault no está inicializado",RATE_LIMITED:"Demasiadas solicitudes; espere un minuto",INVALID_CREDENTIALS:"Usuario o contraseña incorrectos",ACCOUNT_LOCKED:"Demasiados intentos fallidos",PASSWORD_CHANGE_REQUIRED:"Cambie la contraseña temporal para seguir",TOTP_REQUIRED:"Falta el código de verificación",SECOND_FACTOR_REQUIRED:"Configure el segundo factor para seguir",SECOND_FACTOR_ON_SERVER:"Active el segundo factor desde el propio servidor",CONFIRMATION_REQUIRED:"Confirme con el código de su segundo factor para seguir",INCOMPLETE_SAMPLE:"Abra todas las entradas de la muestra antes de aceptar el grupo",OWN_ENTRY:"Quien la escribió o la editó por última vez no la verifica",NO_PUBLIC_URL:"Falta la dirección del servidor",TOO_MANY_REPORTS:"Demasiados reportes en una hora",EVIDENCE_NOT_FOUND:"Sus commits no están en la rama: devuélvala a su autor",LOCKS_OUT_SESSION:"Con ese cambio usted quedaría afuera del panel",NO_BACKUP_KEY:"Falta la clave del respaldo",BACKUP_RUNNING:"Ya hay un respaldo o una prueba en curso",LAST_ADMIN:"Es el último administrador de todos los proyectos",NOT_EMPTY:"Todavía tiene contenido: archívelo",BUSY:"El servidor está ocupado; intente de nuevo en unos segundos",DATABASE_UNAVAILABLE:"La base de cuentas no está disponible",NOT_CONFIGURED:"Falta configurarlo en el servidor",GRAPH_SHRUNK:"El grafo nuevo tiene muchos menos nodos que el actual",BUILDER_OFF:"El constructor está apagado",BUILDER_ERROR:"El constructor no pudo responder",UNAUTHORIZED:"La sesión no es válida o venció",NETWORK:"No se pudo conectar con el servidor",ABORTED:"Se canceló el envío",INTERNAL:"Error interno del servidor"},le=class extends Error{constructor(o,r,t,n,i,s){super(t),this.status=o,this.code=r,this.details=n,this.requestId=i,this.suggestion=s}};function Nt(e,o){let t=(e instanceof le?e.details:void 0)?.[o];return Array.isArray(t)?t:[]}function Bb(e){return typeof e=="string"?e:typeof e?.field=="string"&&typeof e.message=="string"?`${e.field}: ${e.message}`:void 0}function Ob(e){return e.code==="INVALID_CREDENTIALS"&&e.details?.factor==="totp"}function Ce(e){if(e instanceof le){let o=Ob(e)?"Código de verificación incorrecto":Nn[e.code]??Nn.INTERNAL,r=[...Nt(e,"problemas"),...Nt(e,"hallazgos"),...Nt(e,"motivos")].map(Bb).filter(t=>t!==void 0);return{title:o,...e.message&&e.message!==o?{detail:e.message}:{},...e.requestId?{requestId:e.requestId}:{},...r.length?{problems:r}:{}}}return{title:Nn.INTERNAL,detail:e instanceof Error?e.message:String(e)}}function jt(e){let o=e instanceof le?e.details:void 0;return(Array.isArray(o?.similar)?o.similar:[]).filter(t=>typeof t?.id=="string").map(t=>({id:String(t.id),titulo:String(t.titulo??""),...typeof t.proyecto=="string"?{proyecto:t.proyecto}:{},...typeof t.estado=="string"?{estado:t.estado}:{},...Array.isArray(t.motivos)?{motivos:t.motivos.filter(n=>typeof n=="string")}:{}}))}function ol(e){let o={};for(let r of Nt(e,"problemas"))typeof r?.campo=="string"&&typeof r.mensaje=="string"&&!o[r.campo]&&(o[r.campo]=r.mensaje);return o}var zt={lector:0,contribuidor:1,revisor:2,admin:3};function ve(e,o){let r=zt[e];return r!==void 0&&r>=zt[o]}function Go(e){return!!(e&&ve(e.role,"admin")&&e.projects?.includes("*"))}var Un="/login",lr=Un,Oo=0,jn=null,zn=new Set;function Xr(){return typeof history>"u"?void 0:history}function Fn(){return typeof location>"u"?"":`${location.pathname}${location.search}`}function rl(e){let o=e?.kb;return typeof o=="string"&&o.startsWith("/")?o:void 0}function tl(e){let o=e?.step;return Number.isInteger(o)?o:void 0}function Vn(){Xr()?.replaceState({kb:lr,step:Oo},"",Fn())}function qb(){let e=Xr()?.state;lr=rl(e)??Un,Oo=tl(e)??0,Vn()}qb();function io(){return lr}function al(e){lr=e;for(let o of zn)o(e)}function Pe(e,o={}){e!==lr&&Ut()&&(o.replace?Xr()?.replaceState({kb:e,step:Oo},"",Fn()):Xr()?.pushState({kb:e,step:++Oo},"",Fn()),al(e))}function jo(e,o){io()===e&&Pe(o)}var Ve="./";function Je(e){return o=>{o.defaultPrevented||o.button!==0||o.metaKey||o.ctrlKey||o.shiftKey||o.altKey||(o.preventDefault(),Pe(e))}}function Lo(e,o){let r=new URLSearchParams;for(let[n,i]of Object.entries(o))i&&r.set(n,i);let t=r.toString();return t?`${e}?${t}`:e}function Ft(e,o){lr=Lo(e,o),Vn()}function nl(e){let o=e.indexOf("?");return o<0?{}:Object.fromEntries(new URLSearchParams(e.slice(o+1)))}function yo(e){jn=e}function Ut(){return jn===null||jn()}function Mb(e){let o=r=>{let t=rl(r.state)??Un,n=tl(r.state);if(t===lr){Oo=n??Oo;return}if(!Ut()){n!==void 0&&n!==Oo?Xr()?.go(Oo-n):Vn();return}Oo=n??Oo,al(t)};return zn.add(e),addEventListener("popstate",o),()=>{zn.delete(e),removeEventListener("popstate",o)}}function il(){let[e,o]=v(io);return K(()=>Mb(o),[]),e}function Vt(e,o){let r=e.split("/").filter(Boolean),t=o.split("?")[0]?.split("/").filter(Boolean)??[];if(r.length!==t.length)return;let n={};for(let[i,s]of r.entries()){let l=t[i]??"";if(s.startsWith(":"))n[s.slice(1)]=l;else if(s!==l)return}return n}function Ht(e){let o=e,r=new Set;return{get:()=>o,set(t){o={...o,...typeof t=="function"?t(o):t};for(let n of r)n()},subscribe(t){return r.add(t),()=>{r.delete(t)}}}}function go(e,o){let[,r]=v(0);return K(()=>e.subscribe(()=>r(t=>t+1)),[e]),o(e.get())}var _e=Ht({session:null,signIn:null,toasts:[],confirmation:null}),Ko="kb.panel.token";var Nb=14,jb=864e5;function Gt(){let e=_e.get().session?.user.user;try{sessionStorage.removeItem(Ko)}catch{}yo(null),_e.set({session:null,signIn:{reason:"expired",returnTo:io(),user:e}}),Pe("/login",{replace:!0})}var zb="kbp_";function So(e){return!!e?.token.startsWith(zb)}function sl(){let e=_e.get().session;e&&!e.mustChange&&_e.set({session:{...e,mustChange:!0}}),Pe("/cuenta",{replace:!0})}function ll(){let e=_e.get().session;e&&!e.mustEnroll&&_e.set({session:{...e,mustEnroll:!0}}),Pe("/cuenta",{replace:!0})}function Fb(e,o){if(!e)return;let r=Math.floor((Date.parse(e)-o)/jb);if(!(r>Nb))return`Su token vence ${r<=0?"hoy":`en ${r} día(s)`}`}function dl(e,o){if(!e||So(e))return;let r=Fb(e.user.expires,o);if(r)return ve(e.user.role,"admin")?{text:`${r}.`,action:{to:`/usuarios/${e.user.user}`,label:"Renovar el token"}}:{text:`${r}: pida al administrador que lo renueve.`}}var Hn="/api/admin";function Gn(e){return`Bearer ${e??_e.get().session?.token??""}`}var Ub=new Set(["INVALID_CREDENTIALS","TOTP_REQUIRED"]),ul=Date.now();function ml(e){let o=()=>{ul=Date.now()};e.addEventListener("pointerdown",o,!0),e.addEventListener("keydown",o,!0)}function Kn(e=Date.now()){return Math.max(0,Math.floor((e-ul)/1e3))}var Jr;function fl(e){Jr=e}function gl(e){return xo("POST","/me/confirmar",{json:{codigo:e.trim()}})}function Qn(e,o,r,t){if(e===401&&!Ub.has(r?.error?.code))throw t&&Gt(),new le(401,"UNAUTHORIZED","El token no es válido, venció o fue revocado");if(e===403&&r?.error?.code==="PASSWORD_CHANGE_REQUIRED"&&t&&sl(),e===403&&r?.error?.code==="SECOND_FACTOR_REQUIRED"&&t&&ll(),e===431)throw new le(431,"TOO_LARGE","La dirección de la solicitud es demasiado larga: acorte los textos que la acompañan");if(e<200||e>299||!r?.ok){let n=r?.error??{};throw new le(e,n.code??"INTERNAL",n.message??o,n.details,n.request_id,n.sugerencia)}return r.data}async function xo(e,o,r={}){try{return await pl(e,o,r)}catch(t){if(!(t instanceof le&&t.code==="CONFIRMATION_REQUIRED"&&!r.anonymous&&!r.token)||!Jr||!await Jr())throw t;return pl(e,o,r)}}var Vb=3e4,Zr=5*6e4;async function pl(e,o,r){let t=r.anonymous?{}:{authorization:Gn(r.token),"x-kb-inactivo":String(Kn())};r.json!==void 0&&(t["content-type"]="application/json");let n=r.timeoutMs??Vb,i;try{i=await fetch(`${Hn}${o}`,{method:e,headers:t,body:r.json===void 0?void 0:JSON.stringify(r.json),signal:AbortSignal.timeout(n)})}catch(l){throw l instanceof DOMException&&l.name==="TimeoutError"?new le(0,"TIMEOUT",`El servidor no respondió en ${Math.round(n/1e3)} s: se dejó de esperar. Vuelva a intentarlo; si sigue, avise al administrador.`):new le(0,"NETWORK",l instanceof Error?l.message:String(l))}let s=await i.json().catch(()=>{});return Qn(i.status,i.statusText,s,!r.token&&!r.anonymous)}async function Hb(e,o,r,t){try{return await cl(e,o,r,t)}catch(n){if(!(n instanceof le&&n.code==="CONFIRMATION_REQUIRED")||!Jr||!await Jr())throw n;return cl(e,o,r,t)}}function cl(e,o,r,t){return new Promise((n,i)=>{let s=new XMLHttpRequest;s.open("POST",`${Hn}${e}`),s.setRequestHeader("authorization",Gn()),s.setRequestHeader("x-kb-inactivo",String(Kn())),s.setRequestHeader("content-type","application/octet-stream"),s.upload.onprogress=l=>{l.lengthComputable&&r(l.loaded,l.total)},s.onload=()=>{let l;try{l=JSON.parse(s.responseText)}catch{l=void 0}try{n(Qn(s.status,s.statusText,l,!0))}catch(p){i(p)}},s.onerror=()=>i(new le(0,"NETWORK","Se cortó la conexión mientras se enviaba el archivo")),s.onabort=()=>i(new le(0,"ABORTED","Se canceló el envío del archivo")),t?.addEventListener("abort",()=>s.abort()),s.send(o)})}async function Gb(e){let o;try{o=await fetch(`${Hn}${e}`,{headers:{authorization:Gn(),"x-kb-inactivo":String(Kn())}})}catch(r){throw new le(0,"NETWORK",r instanceof Error?r.message:String(r))}return o.ok||Qn(o.status,o.statusText,await o.json().catch(()=>{}),!0),{blob:await o.blob(),disposition:o.headers.get("content-disposition")??"",integro:o.headers.get("x-kb-integro")!=="false"}}var N={get:(e,o={})=>xo("GET",e,o),post:(e,o,r={})=>xo("POST",e,{json:o??{},...r}),patch:(e,o)=>xo("PATCH",e,{json:o}),put:(e,o)=>xo("PUT",e,{json:o}),del:e=>xo("DELETE",e),upload:Hb,download:Gb};function q({id:e,value:o,onInput:r,type:t="text",autocomplete:n,placeholder:i,min:s,max:l,maxLength:p,invalid:d=!1,describedBy:c,required:m=!1,disabled:f=!1,autofocus:u=!1}){let $=Se(null);return K(()=>{u&&$.current?.focus()},[]),a`<input
    id=${e}
    ref=${$}
    class="min-h-8.5 w-full px-2.5 py-1 border rounded-lg border-control bg-superficie text-tinta transition-colors group-[&]/listing-tools:w-auto group-[&]/listing-tools:max-w-56 hover:border-tenue aria-invalid:border-error disabled:bg-hundido placeholder:text-tenue disabled:cursor-not-allowed disabled:opacity-70"
    type=${t}
    value=${o}
    onInput=${b=>r(b.currentTarget.value)}
    autocomplete=${n}
    placeholder=${i}
    min=${s}
    max=${l}
    maxlength=${p}
    aria-invalid=${d?"true":void 0}
    aria-describedby=${c}
    required=${m}
    disabled=${f}
    spellcheck=${!1}
  />`}var Kb={1:"mt-0 mb-3 text-grande font-titulo [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0 group-[&]/page-header-portada:leading-9 group-[&]/page-header-portada:text-[1.75rem]",2:"mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0",3:"mt-0 mb-3 text-cuerpo font-semibold [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0"};function D({level:e=1,id:o,focusable:r=!1,children:t}){return a`<${`h${e}`} id=${o} class=${Kb[e]} tabindex=${r?"-1":void 0}>${t}<//>`}function Te({id:e,open:o,title:r,description:t,confirmLabel:n,tone:i="primary",busy:s=!1,onConfirm:l,onCancel:p,children:d}){let c=Se(null);K(()=>{let u=c.current;u&&(o&&!u.open&&u.showModal(),!o&&u.open&&u.close())},[o]);let m=u=>{u.preventDefault(),s||p()},f=u=>{u.preventDefault(),s||l()};return a`<dialog id=${e} ref=${c} class="max-w-md p-5 border rounded-xl border-linea bg-superficie text-tinta shadow-alta [width:calc(100%_-_2rem)] [&:modal]:m-auto backdrop:bg-velo open:animate-cae backdrop:animate-[aparece_0.18s_var(--ease-suave)_both]" aria-labelledby=${`${e}-title`} aria-describedby=${`${e}-description`} onCancel=${m}>
    <form class="group/dialog-body grid gap-3.5 group-[&]/palette:gap-0" onSubmit=${f} noValidate>
      <${D} level=${2} id=${`${e}-title`}>${r}<//>
      <p id=${`${e}-description`}>${t}</p>
      ${d}
      <div class="group/actions flex flex-wrap items-center gap-2 justify-end group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${_} variant="secondary" disabled=${s} onClick=${p}>Cancelar<//>
        <${_} type="submit" variant=${i} busy=${s}>${n}<//>
      </div>
    </form>
  </dialog>`}function Qb(e,o,r){let t=[...(r.describedBy??"").split(" "),o.hint?`${e}-hint`:"",o.error?`${e}-error`:""].filter(Boolean);return{invalid:!!(r.invalid||o.error),describedBy:[...new Set(t)].join(" ")||void 0}}function k({id:e,label:o,hint:r,error:t,wide:n=!1,children:i}){let s=Ot(i).map(l=>typeof l=="object"&&typeof l.type=="function"&&l.props.id===e?Ln(l,Qb(e,{hint:r,error:t},l.props)):l);return a`<div class=${n?"grid content-start gap-1 min-w-0 @min-[28rem]:group-[&]/filters:[grid-column:span_2_/_span_2]":"grid content-start gap-1 min-w-0"} data-campo>
    <label class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]" for=${e}>${o}</label>
    ${s}
    ${r?a`<p id=${`${e}-hint`} class="wrap-anywhere text-nota text-tenue">${r}</p>`:null}
    ${t?a`<p id=${`${e}-error`} class="text-nota font-medium text-error animate-cae">${t}</p>`:null}
  </div>`}function bl(){return new Promise(e=>_e.set({confirmation:{resolve:e}}))}function $l(){let e=go(_e,d=>d.confirmation),[o,r]=v(""),[t,n]=v(void 0),[i,s]=v(!1),l=d=>{e?.resolve(d),_e.set({confirmation:null}),r(""),n(void 0)};return a`<${Te}
    id="confirmar-sesion"
    open=${e!==null}
    title="Confirme que es usted"
    description="Esta operación es de alto riesgo: escriba el código de su segundo factor. La confirmación vale 5 minutos."
    confirmLabel="Confirmar"
    busy=${i}
    onConfirm=${async()=>{if(!o.trim()){n("Escriba el código.");return}s(!0);try{await gl(o),l(!0)}catch(d){let{title:c,detail:m}=Ce(d);n(m?`${c}: ${m}`:c)}finally{s(!1)}}}
    onCancel=${()=>l(!1)}
  >
    <${k}
      id="confirmar-codigo"
      label="Código de verificación"
      hint="Los 6 números de su aplicación de autenticación, o uno de sus códigos de respaldo."
      error=${t}
    >
      <${q} id="confirmar-codigo" value=${o} onInput=${r} autocomplete="one-time-code" maxLength=${12} describedBy="confirmar-codigo-hint" required autofocus />
    <//>
  <//>`}function Kt(e,o){let r=e.getElementById(o);return r?(r.focus(),!0):!1}var Wn="kb-tema",vl=[{value:"sistema",label:"Del sistema"},{value:"claro",label:"Claro"},{value:"oscuro",label:"Oscuro"}];function Yn(e){try{let o=e?.getItem(Wn);return o==="claro"||o==="oscuro"?o:"sistema"}catch{return"sistema"}}function Wb(e,o){return e==="claro"||e==="oscuro"?e:o?"oscuro":"claro"}function Xn(e,{storage:o,root:r,systemDark:t}){try{e==="sistema"?o?.removeItem(Wn):o?.setItem(Wn,e)}catch{}let n=Wb(e,t);return r.setAttribute("data-tema",n),n}function dr(){try{return window.localStorage}catch{return}}function hl(){return typeof window.matchMedia=="function"&&window.matchMedia("(prefers-color-scheme: dark)").matches}function _l(){if(typeof window.matchMedia!="function")return()=>{};let e=window.matchMedia("(prefers-color-scheme: dark)"),o=()=>{let r=dr();Yn(r)==="sistema"&&Xn("sistema",{storage:r,root:document.documentElement,systemDark:e.matches})};return e.addEventListener("change",o),()=>e.removeEventListener("change",o)}var xl="kb-fijados",wl="kb-plegado",kl=12;function yl(e){try{return JSON.parse(dr()?.getItem(e)??"null")}catch{return null}}function El(e,o){try{dr()?.setItem(e,JSON.stringify(o))}catch{}}function Yb(e){return Array.isArray(e)?e.filter(o=>typeof o?.codigo=="string"&&typeof o.titulo=="string").map(({codigo:o,titulo:r,familia:t})=>({codigo:o,titulo:r,...typeof t=="string"&&t?{familia:t}:{}})).slice(0,kl):[]}var Po=Ht({pinned:Yb(yl(xl)),folded:yl(wl)===!0});function Sl({codigo:e,titulo:o,familia:r}){let t=Po.get().pinned,n=t.some(i=>i.codigo===e)?t.filter(i=>i.codigo!==e):[{codigo:e,titulo:o,...r?{familia:r}:{}},...t].slice(0,kl);El(xl,n),Po.set({pinned:n})}function Cl(){let e=!Po.get().folded;El(wl,e),Po.set({folded:e})}var Xb={inicio:()=>a`<path d="M5.5 4h4A1.5 1.5 0 0 1 11 5.5v4A1.5 1.5 0 0 1 9.5 11h-4A1.5 1.5 0 0 1 4 9.5v-4A1.5 1.5 0 0 1 5.5 4z" /><path
      d="M14.5 4h4A1.5 1.5 0 0 1 20 5.5v4a1.5 1.5 0 0 1-1.5 1.5h-4A1.5 1.5 0 0 1 13 9.5v-4A1.5 1.5 0 0 1 14.5 4zM5.5 13h4a1.5 1.5 0 0 1 1.5 1.5v4A1.5 1.5 0 0 1 9.5 20h-4A1.5 1.5 0 0 1 4 18.5v-4A1.5 1.5 0 0 1 5.5 13zM14.5 13h4a1.5 1.5 0 0 1 1.5 1.5v4a1.5 1.5 0 0 1-1.5 1.5h-4a1.5 1.5 0 0 1-1.5-1.5v-4a1.5 1.5 0 0 1 1.5-1.5z"
    />`,proyectos:()=>a`<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H9l2 2h7.5A2.5 2.5 0 0 1 21 9.5v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z" />`,documentos:()=>a`<path d="M14 3H7.5A2.5 2.5 0 0 0 5 5.5v13A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V8z" /><path d="M14 3v5h5M9 13h6M9 17h4" />`,entradas:()=>a`<path d="M9 6h11M9 12h11M9 18h11" /><circle cx="4.5" cy="6" r="1" /><circle cx="4.5" cy="12" r="1" /><circle cx="4.5" cy="18" r="1" />`,propuestas:()=>a`<path d="M4 7h13M13 3l4 4-4 4M20 17H7M11 13l-4 4 4 4" />`,verificacion:()=>a`<circle cx="12" cy="12" r="9" /><path d="M8 12.5l2.7 2.7L16 9.8" />`,usuarios:()=>a`<circle cx="9" cy="8" r="3.5" /><path d="M3 20a6 6 0 0 1 12 0M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.5a6 6 0 0 1 3 5.5" />`,auditoria:()=>a`<rect x="8.5" y="3" width="7" height="4" rx="1" /><path d="M8.5 5H6.5A2.5 2.5 0 0 0 4 7.5v11A2.5 2.5 0 0 0 6.5 21h11a2.5 2.5 0 0 0 2.5-2.5v-11A2.5 2.5 0 0 0 17.5 5h-2M8 12h8M8 16h5" />`,salud:()=>a`<path d="M3 12h4l2.5-6 5 12 2.5-6h4" />`,grafos:()=>a`<circle cx="6" cy="6" r="2.5" /><circle cx="18" cy="8" r="2.5" /><circle cx="10" cy="18" r="2.5" /><path d="M8.5 6.4l7 1.2M7 8.3l2 7.3M16.4 10l-4.6 6" />`,buscar:()=>a`<circle cx="11" cy="11" r="7" /><path d="M20 20l-3.8-3.8" />`,indicadores:()=>a`<path d="M4 20h16M7 16v-5M12 16V6M17 16v-8" />`,abajo:()=>a`<path d="M6 9.5l6 6 6-6" />`,crear:()=>a`<path d="M12 5v14M5 12h14" />`,fijar:()=>a`<path d="M9 3.5h6l-1 6 3.5 3.5v1.5h-11V13L10 9.5zM12 14.5v6" />`,plegar:()=>a`<rect x="3.5" y="4.5" width="17" height="15" rx="2.5" /><path d="M9.5 4.5v15M16 9.5L13.5 12l2.5 2.5" />`,desplegar:()=>a`<rect x="3.5" y="4.5" width="17" height="15" rx="2.5" /><path d="M9.5 4.5v15M13.5 9.5L16 12l-2.5 2.5" />`,arreglo:()=>a`<path d="M14.5 6.5a4 4 0 0 0-5.2 5.2L4 17v3h3l5.3-5.3a4 4 0 0 0 5.2-5.2l-2.7 2.7-2.6-.4-.4-2.6z" />`,brillo:()=>a`<path d="M12 3.5l2 6.5 6.5 2-6.5 2-2 6.5-2-6.5-6.5-2 6.5-2z" />`,decision:()=>a`<path d="M12 20v-7M12 13L6 7M12 13l6-6M6 11V7h4M14 7h4v4" />`,idea:()=>a`<path d="M9 17h6M10 20h4M12 3.5a5.8 5.8 0 0 1 3.3 10.5c-.6.5-.8 1-.8 1.7V16h-5v-.3c0-.7-.2-1.2-.8-1.7A5.8 5.8 0 0 1 12 3.5z" />`,caja:()=>a`<path d="M12 3.5l7.5 4v9l-7.5 4-7.5-4v-9zM4.5 7.5l7.5 4 7.5-4M12 11.5v9" />`,opcion:()=>a`<rect x="3.5" y="7" width="17" height="10" rx="5" /><circle cx="15.5" cy="12" r="2.2" />`,capas:()=>a`<path d="M12 3.5l8.5 4.5-8.5 4.5L3.5 8zM3.5 12l8.5 4.5 8.5-4.5M3.5 16l8.5 4.5 8.5-4.5" />`,tabla:()=>a`<rect x="3.5" y="4.5" width="17" height="15" rx="2" /><path d="M3.5 10h17M3.5 14.8h17M10 10v9.5" />`,reloj:()=>a`<circle cx="12" cy="12" r="8.5" /><path d="M12 7v5.2l3.5 2" />`,llave:()=>a`<circle cx="8" cy="15.5" r="4" /><path d="M11 12.5l8.5-8.5M16 7.5l3 3" />`,alerta:()=>a`<path d="M12 4l9 15.5H3zM12 10v4.5M12 17h.01" />`,gemelas:()=>a`<rect x="4" y="4" width="11" height="13" rx="2" /><path d="M9 20h9a2 2 0 0 0 2-2V8" />`,ojo:()=>a`<path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="2.8" />`,menu:()=>a`<path d="M4 7h16M4 12h16M4 17h16" />`,cerrar:()=>a`<path d="M6 6l12 12M18 6L6 18" />`,mas:()=>a`<circle cx="5.5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="18.5" cy="12" r="1" />`,sistema:()=>a`<rect x="3" y="4.5" width="18" height="12" rx="2" /><path d="M9 20h6M12 16.5V20" />`,claro:()=>a`<circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4" />`,oscuro:()=>a`<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />`,servidor:()=>a`<rect x="4" y="4" width="16" height="7" rx="1.5" /><rect x="4" y="13" width="16" height="7" rx="1.5" /><path d="M8 7.5h.01M8 16.5h.01M12 7.5h4M12 16.5h4" />`};function we({name:e,size:o=16}){return a`<svg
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
    ${Xb[e]()}
  </svg>`}var Jb={text:"underline",primary:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-transparent bg-accion font-semibold whitespace-nowrap no-underline text-accion-texto transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:bg-sol group-[&]/page-header-portada:hover:bg-marfil! [&:hover:not(:disabled)]:bg-accion-2 group-[&]/page-header-portada:text-marca-tinta group-[&]/page-header-portada:hover:text-marca-tinta! [&:hover:not(:disabled)]:text-accion-texto active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60",secondary:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-control/45 bg-superficie font-semibold whitespace-nowrap no-underline text-tinta transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:[border-color:color-mix(in_srgb,_#fff_35%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[border-color:color-mix(in_oklab,_var(--color-white)_35%,_transparent)] [&:hover:not(:disabled)]:border-control [&:hover:not(:disabled)]:bg-hundido group-[&]/page-header-portada:text-white group-[&]/page-header-portada:hover:text-white! [&:hover:not(:disabled)]:text-tinta active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 group-[&]/page-header-portada:[background-color:color-mix(in_srgb,_#fff_12%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_12%,_transparent)] group-[&]/page-header-portada:hover:[background-color:color-mix(in_srgb,_#fff_22%,_transparent)]! group-[&]/page-header-portada:hover:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_22%,_transparent)]!",ghost:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-transparent bg-transparent font-semibold whitespace-nowrap no-underline text-accion transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/shell-user:flex-1 group-[&]/shell-user:min-h-7 group-[&]/login-card:mt-1 group-[&]/shell-user:px-2 group-[&]/table:in-[td]:px-1.5 group-[&]/shell-user:hover:bg-nav-pasa [&:hover:not(:disabled)]:bg-accion-tenue group-[&]/shell-user:text-nota group-[&]/shell-user:text-nav-texto group-[&]/shell-user:hover:text-nav-fuerte active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60",danger:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-error/45 bg-superficie font-semibold whitespace-nowrap no-underline text-error transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 [&:hover:not(:disabled)]:border-error in-[dialog]:border-transparent [&:hover:not(:disabled)]:bg-error-tenue in-[dialog]:bg-error in-[dialog]:[&:hover:not(:disabled)]:bg-error in-[dialog]:text-accion-texto active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 in-[dialog]:[&:hover:not(:disabled)]:[--tw-brightness:brightness(92%)] in-[dialog]:[&:hover:not(:disabled)]:[filter:var(--tw-blur,)_var(--tw-brightness,)_var(--tw-contrast,)_var(--tw-grayscale,)_var(--tw-hue-rotate,)_var(--tw-invert,)_var(--tw-saturate,)_var(--tw-sepia,)_var(--tw-drop-shadow,)]"};function Q({to:e,variant:o="text",children:r}){return a`<a class=${Jb[o]} href=${Ve} onClick=${Je(e)}>${r}</a>`}function Tl(e,o,r){if(e==="Escape")return{kind:"close",refocus:!0};if(e==="Tab")return{kind:"close",refocus:!1};if(!(r<1)){if(e==="ArrowDown")return{kind:"move",index:(o+1+r)%r};if(e==="ArrowUp")return{kind:"move",index:(o-1+r)%r};if(e==="Home")return{kind:"move",index:0};if(e==="End")return{kind:"move",index:r-1}}}var Zb=264;function Qt({items:e,label:o="Más acciones",id:r,icon:t="mas"}){let[n,i]=v(!1),[s,l]=v(!1),p=Se(null),d=Se(null),c=()=>[...d.current?.querySelectorAll('[role="menuitem"]')??[]];K(()=>{if(!n)return;c()[0]?.focus();let $=b=>{let g=b.target;!d.current?.contains(g)&&!p.current?.contains(g)&&i(!1)};return document.addEventListener("mousedown",$),()=>document.removeEventListener("mousedown",$)},[n]);let m=$=>{i(!1),$&&p.current?.focus()},f=$=>{let b=c(),g=Tl($.key,b.indexOf(document.activeElement),b.length);if(g){if(g.kind==="move"){$.preventDefault(),b[g.index]?.focus();return}g.refocus&&$.preventDefault(),m(g.refocus)}},u=$=>{m(!0),$.onSelect?.()};return e.length?a`<div class="relative inline-flex">
    <button
      type="button"
      class="inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-control/45 bg-superficie font-semibold whitespace-nowrap no-underline text-tinta transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:[border-color:color-mix(in_srgb,_#fff_35%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[border-color:color-mix(in_oklab,_var(--color-white)_35%,_transparent)] [&:hover:not(:disabled)]:border-control [&:hover:not(:disabled)]:bg-hundido group-[&]/page-header-portada:text-white group-[&]/page-header-portada:hover:text-white! [&:hover:not(:disabled)]:text-tinta active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 group-[&]/page-header-portada:[background-color:color-mix(in_srgb,_#fff_12%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_12%,_transparent)] group-[&]/page-header-portada:hover:[background-color:color-mix(in_srgb,_#fff_22%,_transparent)]! group-[&]/page-header-portada:hover:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_22%,_transparent)]!"
      aria-label=${o}
      aria-haspopup="menu"
      aria-expanded=${n?"true":"false"}
      aria-controls=${r}
      ref=${p}
      onClick=${()=>{l((p.current?.getBoundingClientRect().right??Number.POSITIVE_INFINITY)<Zb),i(!n)}}
    >
      <${we} name=${t} />
      <span class=${t==="crear"?"max-[40rem]:hidden":void 0}>${o}</span>
    </button>
    <ul
      class=${s?"absolute [top:calc(100%_+_4px)] z-30 right-auto left-0 grid gap-px min-w-56 p-1 list-none border rounded-lg border-linea bg-superficie shadow-alta [&[hidden]]:hidden [&:not([hidden])]:animate-cae":"absolute [top:calc(100%_+_4px)] right-0 z-30 grid gap-px min-w-56 p-1 list-none border rounded-lg border-linea bg-superficie shadow-alta [&[hidden]]:hidden [&:not([hidden])]:animate-cae"}
      role="menu" id=${r} aria-label=${o} hidden=${!n} ref=${d} onKeyDown=${f}>
      ${e.map($=>a`<li key=${$.key} role="none">
          ${$.to?a`<a
                  role="menuitem"
                  class=${$.danger?"block w-full px-2.5 py-1.5 border-0 rounded-lg bg-transparent text-start no-underline text-error focus-visible:-outline-offset-2 hover:bg-hundido focus-visible:bg-hundido hover:text-error":"block w-full px-2.5 py-1.5 border-0 rounded-lg bg-transparent text-start text-tinta no-underline focus-visible:-outline-offset-2 hover:bg-hundido focus-visible:bg-hundido hover:text-tinta"}
                  href=${Ve}
                  tabindex="-1"
                  onClick=${b=>{m(!1),Je($.to??"/")(b)}}
                  >${$.label}</a
                >`:a`<button
                  type="button"
                  role="menuitem"
                  class=${$.danger?"block w-full px-2.5 py-1.5 border-0 rounded-lg bg-transparent text-start no-underline text-error focus-visible:-outline-offset-2 hover:bg-hundido focus-visible:bg-hundido hover:text-error":"block w-full px-2.5 py-1.5 border-0 rounded-lg bg-transparent text-start text-tinta no-underline focus-visible:-outline-offset-2 hover:bg-hundido focus-visible:bg-hundido hover:text-tinta"}
                  tabindex="-1"
                  onClick=${()=>u($)}
                >
                  ${$.label}
                </button>`}
        </li>`)}
    </ul>
  </div>`:null}function Rl({value:e,onChange:o}){return a`<div class="inline-flex gap-px p-0.5 rounded-lg bg-hundido shrink-0" role="group" aria-label="Tema">
    ${vl.map(r=>a`<button
        key=${r.value}
        type="button"
        class="inline-flex items-center justify-center h-7.5 w-7.5 border border-transparent rounded-md bg-transparent text-tenue transition-colors aria-pressed:border-control aria-pressed:bg-superficie hover:text-tinta aria-pressed:text-tinta aria-pressed:shadow-suave"
        aria-pressed=${e===r.value?"true":"false"}
        aria-label=${r.label}
        title=${r.label}
        onClick=${()=>o(r.value)}
      >
        <${we} name=${r.value} size=${16} />
      </button>`)}
  </div>`}var Ll=new Intl.DateTimeFormat("es",{dateStyle:"medium"}),e$=new Intl.DateTimeFormat("es",{dateStyle:"medium",timeStyle:"short"}),o$=new Intl.DateTimeFormat("es",{dateStyle:"short",timeStyle:"medium"}),r$=new Intl.DateTimeFormat("es",{month:"long",year:"numeric"}),t$={lector:"Lector",contribuidor:"Contribuidor",revisor:"Revisor",admin:"Administrador"};function Ne(e){return e?Ll.format(new Date(e)):"—"}function Y(e){return e?e$.format(new Date(e)):"—"}function Be(e){let o=typeof e=="string"?/^(\d{4})-(\d{2})-(\d{2})$/.exec(e):null;return o?Ll.format(new Date(Number(o[1]),Number(o[2])-1,Number(o[3]))):typeof e=="string"&&e?e:"—"}function Er(e){return e?o$.format(new Date(e)):"—"}function Jn(e){let[o,r]=e.split("-").map(Number);return o&&r?r$.format(new Date(o,r-1,1)):e}function W(e,o,r){return`${e} ${e===1?o:r}`}function Wt(e){return`Le ${e===1?"queda":"quedan"} ${W(e,"código de respaldo","códigos de respaldo")}`}function de(e){return e?e.slice(0,7):"—"}function Pl(e){if(!e)return"—";if(!e.commit)return`kb-mcp ${e.kb_mcp}, sin commit que mostrar${e.problema?` (${e.problema})`:""}`;let o=e.sin_confirmar?`; ${W(e.sin_confirmar,"archivo sin confirmar","archivos sin confirmar")}: lo que corre no es exactamente ese commit`:"";return`kb-mcp ${e.kb_mcp}, commit ${de(e.commit)} (${e.rama?`rama ${e.rama}`:"sin rama"})${o}`}function bo(e){return t$[e]??e}function et(e){return e.service?`${bo(e.role)} · cuenta de servicio`:bo(e.role)}function Sr(e){return e.includes("*")?"Todos":e.join(", ")}function Al(e){return String(e).padStart(2,"0")}function ot(e){let o=new Date(e);return`${o.getFullYear()}-${Al(o.getMonth()+1)}-${Al(o.getDate())}`}function Dl(e){return new Date(`${e}T23:59:59`).toISOString()}var He=/^[A-Z]{3}-[A-Za-z0-9][A-Za-z0-9._-]{1,86}$/;var a$={proyecto:"Proyecto",indice:"Índice",modulo:"Módulo",opcion:"Opción",arquitectura:"Arquitectura",decision:"Decisión",conocimiento:"Conocimiento",fix:"Fix",funcionalidad:"Funcionalidad","opcion-nueva":"Opción nueva",documento:"Documento",usuario:"Usuario",propuesta:"Propuesta",tabla:"Tabla de la base de datos"};function Ge(e){return a$[e]??e}var Ol={estado:["borrador","vigente","obsoleto","archivado"],verificacion:["pendiente","verificado","devuelta","no-verificable"],confidencialidad:["interna","restringida"],estado_proyecto:["activo","mantenimiento","retirado"],estado_decision:["propuesta","aceptada","reemplazada","rechazada"],subtipo:["patron","convencion","hallazgo","configuracion","guia","referencia"],estado_cambio:["reportado","en-analisis","resuelto","descartado"],severidad:["critica","alta","media","baja"]},n$={titulo:"Título",tipo:"Tipo",proyecto:"Proyecto",modulo:"Módulo",estado:"Estado",origen:"Origen",verificacion:"Verificación",verificado_por:"Verificado por",fecha_verificacion:"Fecha de verificación",confidencialidad:"Confidencialidad",creado:"Creado",creado_por:"Creado por",actualizado:"Actualizado",actualizado_por:"Actualizado por",aliases:"Alias",tags:"Etiquetas",fuentes:"Fuentes",afecta:"Afecta a",relacionados:"Relacionados",reemplaza:"Reemplaza a",reemplazada_por:"Reemplazada por",tablas:"Tablas de la base de datos",codigo:"Código",codigo_modulo:"Código del módulo",descripcion:"Descripción",familia:"Familia",tecnologias:"Tecnologías",repositorios:"Repositorios",estado_proyecto:"Estado del proyecto",responsables:"Responsables",responsable:"Responsable",rutas_codigo:"Rutas del código",artefactos:"Artefactos",dependencias:"Dependencias",integraciones:"Integraciones",roles:"Roles",estado_decision:"Estado de la decisión",ambito:"Ámbito",decisores:"Decisores",subtipo:"Subtipo",estado_cambio:"Estado del cambio",severidad:"Severidad",incidencia:"Incidencia",commits:"Commits",commits_en_rama:"Commits en la rama",repositorio:"Repositorio",rama:"Rama",fecha_resolucion:"Fecha de resolución",referencias:"Referencias",opcion:"Opción",fecha_creacion:"Fecha de creación",archivo:"Archivo",formato:"Formato",version:"Versión",sha256:"SHA-256",tamano_bytes:"Tamaño",fecha_documento:"Fecha del documento"};function Ze(e){let o=n$[e];if(o)return o;let r=e.replaceAll("_"," ");return r.charAt(0).toUpperCase()+r.slice(1)}var i$=new Set(["id","tipo","proyecto","origen","creado","creado_por","actualizado","actualizado_por","verificado_por","fecha_verificacion","aliases","titulo","titulo_generado","reemplazada_por"]),s$={documento:["archivo","formato","version","sha256","tamano_bytes"],modulo:["codigo_modulo"],proyecto:["codigo"],tabla:["nombre","esquema","clase","motor","prefijo","comentario","columnas","claves_primarias","claves_foraneas","generado_en"]},l$={usuario:"se edita desde Usuarios",propuesta:"se resuelve al revisarla",indice:"la genera el servidor con el proyecto"},Il=["repositorio","rama","commits","commits_en_rama","fecha_resolucion"],d$={fix:["severidad","incidencia","responsable",...Il],funcionalidad:["referencias","responsable",...Il],decision:["ambito","decisores"],proyecto:["familia","rama_principal","responsables"],modulo:["rutas_codigo","repositorio","rama_principal","responsables"],opcion:["artefactos","dependencias","integraciones","roles","responsables"],"opcion-nueva":["roles","responsable"],documento:["fecha_documento"]},Zn=["responsables","decisores","responsable"],p$={descripcion:"longtext",tags:"list",fuentes:"list",tecnologias:"list",repositorios:"list",rutas_codigo:"list",artefactos:"list",dependencias:"list",integraciones:"list",roles:"list",commits:"list",referencias:"list",afecta:"links",relacionados:"links",reemplaza:"links",tablas:"links",responsables:"links",decisores:"links",incidencia:"text",responsable:"link",rama_principal:"text",repositorio:"text",rama:"text",commits_en_rama:"boolean",ambito:"text",familia:"text"},c$=["afecta","relacionados","reemplaza","tablas"];function ql(e){let o=e.filter(r=>Zn.includes(r.name)&&(r.kind==="links"||r.kind==="link"));return[...c$.map(r=>({name:r,label:Ze(r),people:!1,single:!1})),...o.map(r=>({name:r.name,label:Ze(r.name),people:!0,single:r.kind==="link"}))]}function Ml(e){return`[[${e}]]`}var ei=/^\[\[([^[\]|#]+)(?:#[^[\]|]*)?(?:\|([^[\]]*))?\]\]$/,u$=/^\d{4}-\d{2}-\d{2}$/;function Qo(e){return typeof e=="string"&&ei.test(e.trim())}function so(e){return typeof e!="string"?void 0:ei.exec(e.trim())?.[1]?.trim()?.split("/").pop()?.split(" ")[0]||void 0}function rt(e){return typeof e=="string"&&ei.exec(e.trim())?.[2]?.trim()||void 0}function Nl(e){let o=so(e.proyecto);return o?.startsWith("PRY-")?o.slice(4):void 0}var m$=/^[0-9a-f]{7,40}$/i,f$=/^(https?):\/\/(?:[^@/\s]+@)?([^/\s]+)\/(\S+?)(?:\.git)?\/*$/i,g$=/^ssh:\/\/(?:[^@/\s]+@)?([^/:\s]+)(?::\d+)?\/(\S+?)(?:\.git)?\/*$/i,b$=/^(?:[^@/\s]+@)?([^/:\s]+):(?!\/)(\S+?)(?:\.git)?\/*$/;function jl(e,o){if(typeof e!="string"||!m$.test(o))return;let r=e.trim(),t=f$.exec(r),n=t?void 0:g$.exec(r)??b$.exec(r),[i,s,l]=t?[t[1]?.toLowerCase(),t[2],t[3]]:["https",n?.[1],n?.[2]];return s&&l?`${i}://${s}/${l}/-/commit/${o.toLowerCase()}`:void 0}function oi(e,o){let r=e.repositorio;return typeof r=="string"&&r.trim()?r:Array.isArray(o)&&o.length===1&&typeof o[0]=="string"?o[0]:void 0}function ri(e){return l$[e]}function ti(e){return ri(e)===void 0}function $$(e,o){return i$.has(o)||o.startsWith("engram_")||(s$[e]??[]).includes(o)}function v$(e,o){let r=o===void 0||typeof o=="string";if(e in Ol)return r?"choice":void 0;if(e.startsWith("fecha_"))return r?"date":void 0;let t=p$[e];if(t==="links")return o===void 0||Array.isArray(o)&&o.every(Qo)?"links":void 0;if(t==="link")return o===void 0||Qo(o)||o==="desconocido"?"link":void 0;if(t==="list")return o===void 0||Array.isArray(o)&&o.every(n=>typeof n=="string")?"list":void 0;if(t==="boolean")return o===void 0||typeof o=="boolean"?"boolean":void 0;if(t)return r?t:void 0;if(typeof o=="boolean")return"boolean";if(typeof o=="number")return"number";if(Array.isArray(o))return o.length&&o.every(Qo)?"links":o.every(n=>typeof n=="string")?"list":void 0;if(typeof o=="string")return Qo(o)?void 0:o.length>120?"longtext":"text"}function Xt(e,o,r={}){if(!ti(e))return[];let t=[...new Set([...Object.keys(o),...d$[e]??[],"tags"])],n=e==="modulo"?r.repositorios??[]:[];return t.flatMap(i=>{if($$(e,i))return[];let s=o[i];if(i==="repositorio"&&n.length&&(s===void 0||typeof s=="string")){let d=typeof s=="string"&&!n.includes(s)?[s]:[];return[{name:i,label:Ze(i),kind:"choice",value:s,options:["",...d,...n]}]}let l=v$(i,s);if(!l)return[];let p={name:i,label:Ze(i),kind:l,value:s};if(l==="choice"){let d=Ol[i],c=typeof s=="string"&&!d.includes(s)?[s]:[];p.options=[...s===void 0?[""]:[],...c,...d]}return[p]})}function Jt({kind:e,value:o}){return e==="boolean"?o===!0:e==="links"?Array.isArray(o)?o.map(String):[]:e==="link"?Qo(o)?[String(o)]:[]:e==="list"?Array.isArray(o)?o.join(`
`):"":o==null?"":String(o)}function zl(e){return e.split(`
`).map(o=>o.trim()).filter(Boolean)}function Zt(e,o){let r={};for(let{name:t,kind:n}of e){let i=o[t];if(typeof i!="string")continue;let s=i.trim();if(n==="number"&&s&&!Number.isFinite(Number(s)))r[t]="Escriba un número.";else if(n==="date"&&s&&!u$.test(s))r[t]="Escriba la fecha como AAAA-MM-DD.";else if(n==="list"){let l=zl(i);l.length>50?r[t]="Escriba hasta 50 elementos, uno por línea.":l.some(p=>p.length>500)&&(r[t]="Cada elemento tiene hasta 500 caracteres.")}else s.length>2e3&&(r[t]="Escriba hasta 2000 caracteres.")}return r}function Bl(e,o){if(typeof o=="boolean")return o;if(e==="link")return Array.isArray(o)?o[0]??null:null;if(Array.isArray(o))return o;if(e==="list")return zl(o);let r=o.trim();return r?e==="number"?Number(r):r:null}function ai(e,o,r){return e.flatMap(({name:t,kind:n})=>{let i=r[t],s=o[t];if(i===void 0||s===void 0)return[];let l=Bl(n,i);return JSON.stringify(l)===JSON.stringify(Bl(n,s))?[]:[{op:"set_field",campo:t,valor:l}]})}var h$=/^(#{1,6})\s+(.+?)\s*#*\s*$/,_$=/^(`{3,}|~{3,})/;function Fl(e){let o=[],r;return e.forEach((t,n)=>{let i=_$.exec(t.trim())?.[1];if(i){r?i[0]===r[0]&&i.length>=r.length&&(r=void 0):r=i;return}if(r)return;let s=h$.exec(t);s&&o.push({title:s[2]??"",level:s[1]?.length??1,line:n})}),o}function Yt(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").trim().toLowerCase()}function pr(e){let o=e.split(`
`),r=Fl(o);return r.map((t,n)=>({title:t.title,level:t.level,content:o.slice(t.line+1,r[n+1]?.line??o.length).join(`
`).trim()}))}function Ul(e){let o=pr(e).filter(r=>r.level>=2);return o.filter(r=>{let t=Yt(r.title);return o.filter(i=>Yt(i.title)===t).sort((i,s)=>i.level-s.level)[0]===r})}function Vl(e,o){return e.filter(r=>o[r.title]!==void 0&&o[r.title]!==r.content).reverse().map(r=>({op:"replace_section",seccion:r.title,contenido:o[r.title]??""}))}function y$(e,o){let r=Fl(e),t=Yt(o),n=r.filter(p=>p.level>1&&Yt(p.title)===t).sort((p,d)=>p.level-d.level)[0];if(!n)return;let i=r.filter(p=>p.line>n.line),s=i.find(p=>p.level<=n.level)?.line??e.length,l=i.find(p=>p.line<s)?.line??s;return{line:n.line,own:l}}function x$(e,o,r){let t=e.split(`
`),n=y$(t,o),i=r.trim();return n?(t.splice(n.line+1,n.own-n.line-1,...i?["",i,""]:[""]),`${t.join(`
`).trim()}
`):`${[e.trim(),`## ${o.trim()}`,i].filter(Boolean).join(`

`)}
`}function Hl(e,o){return o.reduce((r,t)=>t.op==="replace_section"?x$(r,t.seccion,t.contenido):r,e)}var w$=8,k$=5,ni=2;function Kl(e){return!!(e.ctrlKey||e.metaKey)&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()==="k"}function tt(e){return e.trim().length>=ni}function Ql(e){return`/entries/search?${new URLSearchParams({q:e.trim(),limit:String(w$)})}`}function E$(e){return e.tipo==="proyecto"?`/proyectos/${e.proyecto??e.id.replace(/^PRY-/,"")}`:e.tipo==="documento"?`/documentos/${e.id}`:e.tipo==="propuesta"?`/propuestas/${e.id}`:`/entradas/${e.id}`}function Gl(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase()}function S$(e,o){let r=Gl(o).split(/\s+/).filter(Boolean);return r.length?e.filter(t=>r.every(n=>Gl(`${t.user} ${t.name}`).includes(n))).sort((t,n)=>+(n.active!==!1)-+(t.active!==!1)||t.user.localeCompare(n.user)).slice(0,k$).map(t=>({kind:"usuario",id:t.user,title:t.name||t.user,detail:`Usuario · ${t.user}`,path:`/usuarios/${t.user}`})):[]}function Wl(e,o,r){return[...e.map(t=>({kind:"entrada",id:t.id,title:t.titulo,detail:[Ge(t.tipo),t.proyecto,t.id].filter(Boolean).join(" · "),path:E$(t)})),...S$(o,r)]}function Yl(e){return ve(e,"admin")}function C$(e,o,r){return r?e<0?o===1?0:r-1:(e+o+r)%r:-1}function Xl(e,{active:o,results:r,text:t,allPath:n}){if(e==="ArrowDown"||e==="ArrowUp")return{kind:"move",index:C$(o,e==="ArrowDown"?1:-1,r.length)};if(e==="Escape")return{kind:"close"};if(e!=="Enter")return{kind:"none"};let i=r[o];return i?{kind:"go",path:i.path}:tt(t)?{kind:"go",path:n(t)}:{kind:"none"}}var T$=250,R$=[];function Jl(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase()}function Zl({find:e,onGo:o,allPath:r,shortcuts:t=R$}){let n=Se(null),i=Se(null),s=Se(null),l=Se(!1),[p,d]=v(!1),[c,m]=v(""),[f,u]=v([]),[$,b]=v(0),g=go(Po,C=>C.pinned),h=[...[...c.trim()?[]:g.slice(0,4).map(C=>({group:"Fijados",label:C.titulo,path:`/proyectos/${C.codigo}`,detail:C.codigo})),...t.filter(C=>Jl(C.label).includes(Jl(c.trim())))].map(C=>({kind:"atajo",id:C.path,title:C.label,detail:C.detail??"",path:C.path,group:C.group})),...f.map(C=>({...C,group:C.kind==="usuario"?"Personas":"En la base"}))],[y,T]=v(!1),[w,E]=v(void 0);K(()=>{let C=B=>{Kl(B)&&(B.preventDefault(),d(!0))};return document.addEventListener("keydown",C),()=>document.removeEventListener("keydown",C)},[]),K(()=>{let C=n.current;C&&(p&&!C.open&&(C.showModal(),i.current?.select()),!p&&C.open&&(C.close(),l.current&&s.current?.focus()),l.current=!1)},[p]),K(()=>{if(!p||!tt(c)){u([]),b(0),T(!1);return}let C=!1;T(!0);let B=setTimeout(async()=>{try{let re=await e(c);if(C)return;u(re),b(0),E(void 0)}catch(re){C||E(Ce(re).title)}finally{C||T(!1)}},T$);return()=>{C=!0,clearTimeout(B)}},[c,p]),K(()=>{p&&document.getElementById(`kb-buscar-${$}`)?.scrollIntoView({block:"nearest"})},[$,p]);let j=()=>{l.current=!0,d(!1)},R=C=>{d(!1),m(""),o(C)},U=C=>{let B=Xl(C.key,{active:$,results:h,text:c,allPath:r});B.kind!=="none"&&(C.preventDefault(),B.kind==="move"?b(B.index):B.kind==="go"?R(B.path):j())},L=C=>{C.preventDefault(),j()},G=C=>{C.target===n.current&&j()},S=tt(c)?y?"Buscando…":w||(f.length?`${W(f.length,"resultado","resultados")}: las flechas eligen uno y Enter lo abre.`:`Nada coincide con «${c.trim()}». Pruebe con otras palabras, o con los filtros de Entradas.`):`Escriba al menos ${ni} letras para buscar en la base, o elija a dónde ir.`;return a`<button ref=${s} type="button" class="flex items-center gap-2 h-8.5 w-full px-3 border rounded-full border-linea bg-superficie text-tenue text-start shadow-suave transition-colors max-[40rem]:justify-center max-[40rem]:px-0 focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-accion hover:border-control hover:bg-hundido" aria-haspopup="dialog" onClick=${()=>d(!0)}>
      <${we} name="buscar" />
      <span class="flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap max-[40rem]:hidden">Buscar o ir a…</span>
      <kbd class="px-1.5 border [border-radius:0.25rem] border-linea bg-hundido text-nota font-sans whitespace-nowrap text-suave max-[40rem]:hidden">Ctrl K</kbd>
    </button>
    <dialog ref=${n} class="group/palette max-w-xl p-0 overflow-hidden border rounded-xl border-linea bg-superficie text-tinta shadow-alta [width:calc(100%_-_2rem)] [&:modal]:m-auto backdrop:bg-velo open:animate-cae backdrop:animate-[aparece_0.18s_var(--ease-suave)_both]" aria-labelledby="kb-buscar-titulo" onCancel=${L} onClick=${G}>
      <div class="group/dialog-body grid gap-3.5 group-[&]/palette:gap-0">
        <h2 id="kb-buscar-titulo" class="sr-only">Buscar en la base</h2>
        <div class="flex items-center gap-2 w-full h-11 max-w-none px-4 border-0 border-b rounded-none border-linea bg-superficie text-tenue text-lectura shadow-suave transition-colors group-[&]/listing-tools:max-w-72 focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-accion hover:border-control focus-within:outline-none focus-within:border-accion">
          <${we} name="buscar" />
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
            aria-activedescendant=${$>=0?`kb-buscar-${$}`:void 0}
            aria-describedby="kb-buscar-estado"
            value=${c}
            onInput=${C=>m(C.currentTarget.value)}
            onKeyDown=${U}
            placeholder="Entradas, proyectos, módulos, documentos…"
            maxlength="500"
            autocomplete="off"
          />
        </div>
        <p id="kb-buscar-estado" class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${S}</p>
        <ul id="kb-buscar-resultados" class="grid px-2 pb-2 list-none overflow-y-auto [max-height:50vh] empty:hidden" role="listbox" aria-label="Resultados">
          ${h.map((C,B)=>a`${C.group!==h[B-1]?.group?a`<li class="px-2 pt-2 pb-1 text-nota text-tenue" role="presentation" key=${`g-${C.group}`}>${C.group}</li>`:null}<li
              key=${`${C.kind}-${C.id}`}
              id=${`kb-buscar-${B}`}
              role="option"
              aria-selected=${B===$?"true":"false"}
              class=${B===$?"group/palette-result-active":""}
            >
              <a class="grid px-2.5 py-1.5 rounded-lg text-tinta no-underline group-[&]/palette-result-active:bg-accion-tenue hover:text-tinta" href=${Ve} tabindex="-1" onClick=${re=>{re.preventDefault(),R(C.path)}} onMouseEnter=${()=>b(B)}>
                <span class="wrap-anywhere font-medium">${C.title}</span>
                ${C.detail?a`<span class="wrap-anywhere text-nota text-suave">${C.detail}</span>`:null}
              </a>
            </li>`)}
        </ul>
        <div class="group/actions flex flex-wrap items-center gap-2 justify-end group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${_} variant="ghost" onClick=${j}>Cerrar<//>
          <${_} variant="secondary" disabled=${!tt(c)} onClick=${()=>R(r(c))}>Ver todos en Entradas<//>
        </div>
      </div>
    </dialog>`}var A$=[{path:"/propuestas",field:"propuestas_pendientes",one:"pendiente",many:"pendientes"},{path:"/verificacion",field:"conocimiento_por_verificar",one:"por verificar",many:"por verificar"}];function ed(e,o=""){return(e.trim()||o.trim()).split(/\s+/).filter(Boolean).slice(0,2).map(t=>t[0]??"").join("").toUpperCase()}function ii(e){let o={};if(!e)return o;for(let{path:t,field:n,one:i,many:s}of A$){let l=e[n];typeof l=="number"&&l>0&&(o[t]={value:l,text:`${l} ${l===1?i:s}`})}let r=e.catalogo_por_aceptar;if(typeof r=="number"&&r>0){let t=o["/verificacion"],n=`${r} de catálogo por aceptar`;o["/verificacion"]=t?{...t,second:r,text:`${t.text}; ${n}`}:{value:0,second:r,text:n}}return o}function od(e){return Lo("/entradas",{q:e.trim()})}function L$(e){return/\[\[USR-([^|\]]+)/.exec(String(e??""))?.[1]}function rd(e,o,r){let t=o?o.propuestas.filter(n=>L$(n.solicitante)===r).length:0;return ii({...e?.por_clase?.conocimiento!==void 0?{conocimiento_por_verificar:e.por_clase.conocimiento}:{},...e?.por_clase?.catalogo!==void 0?{catalogo_por_aceptar:e.por_clase.catalogo}:{},...o?{propuestas_pendientes:o.total-t}:{}})}var P$=["[--tono:255]","[--tono:25]","[--tono:300]","[--tono:165]","[--tono:75]","[--tono:350]","[--tono:215]","[--tono:130]"];function td(e){let o=2166136261;for(let r of e)o=Math.imul(o^r.charCodeAt(0),16777619)>>>0;return P$[(o>>>5)%8]??"[--tono:255]"}var D$={sm:"inline-grid place-items-center w-6.5 h-6.5 rounded-full [background:oklch(0.935_0.022_var(--tono))] font-semibold text-[0.625rem] shrink-0 [color:oklch(0.4_0.075_var(--tono))] in-[[data-tema=oscuro]]:[background:oklch(0.34_0.042_var(--tono))] in-[[data-tema=oscuro]]:[color:oklch(0.91_0.035_var(--tono))]",md:"inline-grid place-items-center w-8 h-8 rounded-full [background:oklch(0.935_0.022_var(--tono))] text-nota font-semibold shrink-0 [color:oklch(0.4_0.075_var(--tono))] in-[[data-tema=oscuro]]:[background:oklch(0.34_0.042_var(--tono))] in-[[data-tema=oscuro]]:[color:oklch(0.91_0.035_var(--tono))]",lg:"inline-grid place-items-center w-12 h-12 rounded-full [background:oklch(0.935_0.022_var(--tono))] font-semibold text-destacado shrink-0 [color:oklch(0.4_0.075_var(--tono))] in-[[data-tema=oscuro]]:[background:oklch(0.34_0.042_var(--tono))] in-[[data-tema=oscuro]]:[color:oklch(0.91_0.035_var(--tono))]"},ad={sm:"inline-grid place-items-center w-6.5 h-6.5 rounded-lg [background:oklch(0.935_0.022_var(--tono))] font-semibold text-[0.625rem] shrink-0 [color:oklch(0.4_0.075_var(--tono))] in-[[data-tema=oscuro]]:[background:oklch(0.34_0.042_var(--tono))] in-[[data-tema=oscuro]]:[color:oklch(0.91_0.035_var(--tono))]",md:"inline-grid place-items-center w-8 h-8 rounded-lg [background:oklch(0.935_0.022_var(--tono))] text-nota font-semibold shrink-0 [color:oklch(0.4_0.075_var(--tono))] in-[[data-tema=oscuro]]:[background:oklch(0.34_0.042_var(--tono))] in-[[data-tema=oscuro]]:[color:oklch(0.91_0.035_var(--tono))]",lg:"inline-grid place-items-center w-12 h-12 rounded-xl [background:oklch(0.935_0.022_var(--tono))] font-semibold text-destacado shrink-0 [color:oklch(0.4_0.075_var(--tono))] in-[[data-tema=oscuro]]:[background:oklch(0.34_0.042_var(--tono))] in-[[data-tema=oscuro]]:[color:oklch(0.91_0.035_var(--tono))]"};function Wo({name:e,user:o="",size:r="md"}){return a`<span class=${`${D$[r]} ${td(o||e)}`} aria-hidden="true">${ed(e,o)}</span>`}function Cr({code:e,family:o="",size:r="md"}){return a`<span class=${`${ad[r]} ${td(o||e)}`} aria-hidden="true">${e.slice(0,2)}</span>`}var I$={fix:["arreglo","[--tono:25]"],funcionalidad:["brillo","[--tono:250]"],decision:["decision","[--tono:300]"],conocimiento:["idea","[--tono:80]"],documento:["documentos","[--tono:40]"],modulo:["caja","[--tono:200]"],opcion:["opcion","[--tono:220]"],"opcion-nueva":["brillo","[--tono:190]"],arquitectura:["capas","[--tono:275]"],proyecto:["proyectos","[--tono:255]"],tabla:["tabla","[--tono:230]"],usuario:["usuarios","[--tono:345]"],propuesta:["propuestas","[--tono:65]"],indice:["entradas","[--tono:270]"]};function Co({type:e,size:o="md"}){let[r,t]=I$[e]??["entradas","[--tono:270]"];return a`<span class=${`${ad[o]} ${t}`} aria-hidden="true"><${we} name=${r} size=${o==="lg"?22:15} /></span>`}function ea({size:e=26}){return a`<svg width=${e} height=${e} viewBox="0 0 34 34" aria-hidden="true" class="shrink-0 group-[[aria-current=page]]/shell-link:text-sol group-[&]/shell-link:opacity-80 group-[[aria-current=page]]/shell-link:opacity-100">
    <path d="M3 9a3 3 0 0 1 3-3h7l3 4h12a3 3 0 0 1 3 3v13a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z" fill="var(--sol)" />
    <path d="M11 19.5l4.5 4.5 8-8.5" fill="none" stroke="#5a3d00" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
  </svg>`}function ke(){return a` <span class="hidden px-1.5 border rounded-full border-marca/60 bg-marca-tenue leading-4 font-medium text-[0.6875rem] text-aviso in-[:root[data-mejoras=si]]:inline-block">Nuevo</span>`}function nd({idPrefix:e,groups:o,counts:r={},isCurrent:t,userName:n,userId:i,roleName:s,onSignOut:l,onAccount:p,onClose:d,folded:c=!1,onFold:m,pinned:f=[]}){return a`<div class="group/side flex flex-col gap-3 min-h-full px-2.5 pt-3 pb-2.5 text-nav-texto [&_:focus-visible]:outline-sol" data-plegado=${c?"":void 0}>
    <div class="flex items-center justify-between gap-2 px-1.5 group-[[data-plegado]]/side:flex-col group-[[data-plegado]]/side:px-0">
      <p class="flex items-center gap-2.5 min-w-0">
        <${ea} />
        <span class="group-[[data-plegado]]/side:hidden"><span class="block leading-4.5 font-titulo text-[0.9375rem] text-nav-fuerte">Base de conocimiento</span><span class="block text-nota leading-4 text-nav-texto">Administración</span></span>
      </p>
      ${d?a`<button type="button" class="inline-flex items-center justify-center w-8 h-8 border-0 rounded-lg bg-transparent text-nav-texto hover:bg-nav-pasa hover:text-nav-fuerte" aria-label="Cerrar el menú" onClick=${d}>
              <${we} name="cerrar" size=${20} />
            </button>`:a`<button type="button" class="inline-flex items-center justify-center w-8 h-8 border-0 rounded-lg bg-transparent text-nav-texto max-[59.99rem]:hidden hover:bg-nav-pasa hover:text-nav-fuerte" aria-label=${c?"Mostrar los nombres del menú":"Plegar el menú"} title=${c?"Mostrar los nombres":"Plegar"} onClick=${m}><${we} name=${c?"desplegar":"plegar"} /></button>`}
    </div>
    <nav class="grid flex-1 content-start gap-3 [grid-template-columns:minmax(0,_1fr)] [&_ul]:grid [&_ul]:gap-0.5 [&_ul]:p-0 [&_ul]:list-none [&_ul]:[grid-template-columns:minmax(0,_1fr)]" aria-label="Secciones">
      ${o.map((u,$)=>a`<div class="" key=${u.group??`grupo-${$}`}>
          ${u.group?a`<p class="mb-1 px-2.5 text-nota font-medium text-sol group-[[data-plegado]]/side:h-px group-[[data-plegado]]/side:mx-2 group-[[data-plegado]]/side:mb-1 group-[[data-plegado]]/side:p-0 group-[[data-plegado]]/side:overflow-hidden group-[[data-plegado]]/side:text-transparent group-[[data-plegado]]/side:[background-color:rgb(255_255_255_/_16%)]" id=${`${e}-grupo-${$}`}>${u.group}</p>`:null}
          <ul aria-labelledby=${u.group?`${e}-grupo-${$}`:void 0}>
            ${u.items.map(b=>{let g=r[b.path];return a`<li key=${b.path}>
                <a
                  class="group/shell-link relative flex items-center gap-2.5 min-h-8 px-2.5 py-1 rounded-lg text-nav-texto no-underline transition-colors duration-200 group-[[data-plegado]]/side:justify-center group-[[data-plegado]]/side:min-h-9 group-[[data-plegado]]/side:px-0 hover:bg-nav-pasa hover:text-nav-fuerte [&[aria-current=page]]:font-semibold [&[aria-current=page]]:text-nav-fuerte [&[aria-current=page]]:[background-color:var(--nav-activo)]"
                  data-seccion=${b.path.slice(1)||"inicio"}
                  href=${Ve}
                  title=${c?b.label:void 0}
                  onClick=${Je(b.path)}
                  aria-current=${t(b.path)?"page":void 0}
                  aria-label=${g?`${b.label}, ${g.text}`:void 0}
                >
                  ${b.icon?a`<${we} name=${b.icon} />`:null}
                  <span class="flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap group-[[data-plegado]]/side:hidden">${b.label}</span>
                  ${g&&g.value>0?a`<span key=${g.value} class="min-w-5 px-1.5 rounded-full bg-marca text-nota font-semibold tabular-nums text-center text-marca-tinta animate-salta group-[[data-plegado]]/side:absolute group-[[data-plegado]]/side:-top-0.5 group-[[data-plegado]]/side:right-0 group-[[data-plegado]]/side:min-w-4 group-[[data-plegado]]/side:px-1 group-[[data-plegado]]/side:leading-4 group-[[data-plegado]]/side:text-[0.6875rem]" aria-hidden="true">${g.value}</span>`:null}
                  ${g?.second?a`<span class="min-w-5 px-1.5 rounded-full border border-current/30 bg-transparent text-nota tabular-nums text-center font-normal text-inherit animate-salta group-[[data-plegado]]/side:absolute group-[[data-plegado]]/side:-top-0.5 group-[[data-plegado]]/side:right-0 group-[[data-plegado]]/side:hidden group-[[data-plegado]]/side:min-w-4 group-[[data-plegado]]/side:px-1 group-[[data-plegado]]/side:leading-4 group-[[data-plegado]]/side:text-[0.6875rem]" aria-hidden="true">${g.second}</span>`:null}
                </a>
              </li>`})}
          </ul>
        </div>`)}
      ${f.length&&o.length?a`<div class="group-[[data-plegado]]/side:hidden">
              <p class="mb-1 px-2.5 text-nota font-medium text-sol group-[[data-plegado]]/side:h-px group-[[data-plegado]]/side:mx-2 group-[[data-plegado]]/side:mb-1 group-[[data-plegado]]/side:p-0 group-[[data-plegado]]/side:overflow-hidden group-[[data-plegado]]/side:text-transparent group-[[data-plegado]]/side:[background-color:rgb(255_255_255_/_16%)]" id=${`${e}-fijados`}>Proyectos fijados<${ke} /></p>
              <ul aria-labelledby=${`${e}-fijados`}>
                ${f.slice(0,6).map(u=>a`<li key=${u.codigo}><a class="group/shell-link relative flex items-center gap-2.5 min-h-8 px-2.5 py-1 rounded-lg text-nav-texto no-underline transition-colors duration-200 group-[[data-plegado]]/side:justify-center group-[[data-plegado]]/side:min-h-9 group-[[data-plegado]]/side:px-0 hover:bg-nav-pasa hover:text-nav-fuerte [&[aria-current=page]]:font-semibold [&[aria-current=page]]:text-nav-fuerte [&[aria-current=page]]:[background-color:var(--nav-activo)]" href=${Ve} onClick=${Je(`/proyectos/${u.codigo}`)} title=${u.titulo}><${Cr} code=${u.codigo} family=${u.familia} size="sm" /><span class="flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap group-[[data-plegado]]/side:hidden">${u.titulo}</span></a></li>`)}
              </ul>
            </div>`:null}
    </nav>
    <div class="group/shell-user flex flex-wrap items-center gap-x-2 gap-y-1 px-1.5 pt-2.5 border-t [border-color:rgb(255_255_255_/_16%)] group-[[data-plegado]]/side:justify-center group-[[data-plegado]]/side:px-0">
      <${Wo} name=${n} user=${i} />
      <span class="grid flex-1 min-w-0 group-[[data-plegado]]/side:hidden">
        <span class="overflow-hidden text-cuerpo font-semibold text-ellipsis whitespace-nowrap text-nav-fuerte">${n}</span>
        <span class="overflow-hidden text-nota text-ellipsis whitespace-nowrap text-nav-texto">${s}, ${i}</span>
      </span>
      <span class="flex gap-1 w-full group-[[data-plegado]]/side:hidden">${p?a`<${_} variant="ghost" onClick=${p}>Mi cuenta<//>`:null}
      <${_} variant="ghost" onClick=${l}>Salir<//></span>
    </div>
  </div>`}var B$="Panel de administración";function oa(e){K(()=>{document.title=`${e} · ${B$}`},[e])}var O$=[64,81,98,115,132,149,166,183,200,217,234,251,268];function id(){return a`<g fill="none" stroke="currentColor" stroke-width=".8">${O$.map(e=>a`<circle key=${e} cx="262" cy="196" r=${e} />`)}</g>`}function sd(){return a`<svg viewBox="0 0 380 170" aria-hidden="true">${id()}</svg>`}function ld(){return a`<svg class="group/escena right-0 bottom-0 h-full w-auto overflow-visible absolute! [max-width:48%] max-sm:hidden" viewBox="0 0 380 170" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
    <g class="text-sol opacity-26">${id()}</g>
    <g class="[--d:0s] group-[&]/escena:animate-[sube-hoja_0.7s_var(--d,_0s)_var(--ease-suave)_both]"><g transform="rotate(-9 200 170)"><rect x="142" y="42" width="106" height="150" rx="3" fill="color-mix(in oklab, var(--brillo) 62%, var(--menu-2))" /><path d="M156 62h44M156 74h70" stroke="#fff" stroke-opacity=".28" stroke-width="2.5" stroke-linecap="round" /></g></g>
    <g class="[--d:.1s] group-[&]/escena:animate-[sube-hoja_0.7s_var(--d,_0s)_var(--ease-suave)_both]"><g transform="rotate(8 300 180)"><rect x="240" y="38" width="106" height="150" rx="3" fill="var(--sol)" /><path d="M306 58h26M288 70h44" stroke="var(--marca-tinta)" stroke-opacity=".3" stroke-width="2.5" stroke-linecap="round" /></g></g>
    <g class="[--d:.2s] group-[&]/escena:animate-[sube-hoja_0.7s_var(--d,_0s)_var(--ease-suave)_both]"><rect x="186" y="24" width="116" height="160" rx="3" fill="var(--marfil)" /><path d="M202 46h52" stroke="var(--menu-2)" stroke-width="4" stroke-linecap="round" /><path d="M202 58h84" stroke="var(--marca)" stroke-width="1" /><path d="M202 72h84M202 82h76M202 92h84M202 102h58" stroke="var(--menu-2)" stroke-opacity=".2" stroke-width="2.5" stroke-linecap="round" /><path d="M202 156v-14M213 156v-24M224 156v-19M235 156v-32" stroke="var(--brillo)" stroke-width="5" /><path d="M200 157h42" stroke="var(--menu-2)" stroke-opacity=".35" /></g>
    <g class="[transform-box:fill-box] [transform-origin:center] animate-[sello_0.5s_0.7s_var(--ease-suave)_both]"><path d="M270 138l-7 30 10-5 7 8 5-30zM290 138l8 30-10-5-7 8-5-30z" fill="color-mix(in oklab, var(--marca) 82%, black)" /><path d="M302.5 124Q306.6 128.7 301.1 131.7Q303.4 137.5 297.2 138.5Q297.4 144.7 291.2 143.5Q289.2 149.4 283.9 146.2Q280 151 276.1 146.2Q270.8 149.4 268.8 143.5Q262.6 144.7 262.8 138.5Q256.6 137.5 258.9 131.7Q253.4 128.7 257.5 124Q253.4 119.3 258.9 116.3Q256.6 110.5 262.8 109.5Q262.6 103.3 268.8 104.5Q270.8 98.6 276.1 101.8Q280 97 283.9 101.8Q289.2 98.6 291.2 104.5Q297.4 103.3 297.2 109.5Q303.4 110.5 301.1 116.3Q306.6 119.3 302.5 124z" fill="var(--marca)" /><circle cx="280" cy="124" r="17.5" fill="none" stroke="var(--marfil)" stroke-opacity=".75" /><path d="M272 124.5l5.5 5.5 10.5-11.5" fill="none" stroke="var(--marfil)" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" /></g>
  </svg>`}function dd(){return a`<svg width="92" height="70" viewBox="0 0 120 90" aria-hidden="true"><path d="M14 26a8 8 0 0 1 8-8h22l9 10h38a8 8 0 0 1 8 8v34a8 8 0 0 1-8 8H22a8 8 0 0 1-8-8z" fill="var(--compa)" /><rect x="28" y="30" width="58" height="40" rx="6" fill="var(--superficie)" stroke="var(--linea)" /><path d="M9 48a7 7 0 0 1 7-6h81a7 7 0 0 1 7 8l-4 21a8 8 0 0 1-8 7H21a8 8 0 0 1-8-7z" fill="color-mix(in oklab, var(--s1) 22%, var(--superficie))" /><circle cx="86" cy="52" r="15" fill="var(--superficie)" stroke="var(--accion)" stroke-width="5" /><path d="M97 63l11 11" stroke="var(--accion)" stroke-width="7" stroke-linecap="round" /></svg>`}var eo="pagina-titulo",q$=new Set(["proyectos","documentos","entradas","propuestas","verificacion","usuarios","auditoria","salud","grafos","indicadores","servidor"]);function J({title:e,description:o,badges:r,meta:t,help:n,actions:i,mark:s,cover:l,children:p}){oa(e);let d=io().split("?")[0]?.split("/")[1]??"",c=q$.has(d)?d:d==="cuenta"?"usuarios":"inicio";return a`<section class="max-w-6xl mx-auto [container-type:inline-size] animate-[aparece_0.18s_var(--ease-suave)_both]">
    <header class=${l?"group/page-header group/page-header-portada relative flex flex-wrap items-center gap-x-3.5 gap-y-3 min-h-38 mb-4 px-6 py-5 [overflow:clip] rounded-xl border-linea/70 border-0 [background:radial-gradient(26rem_16rem_at_84%_0,_var(--brillo),_transparent_74%),_linear-gradient(100deg,_var(--menu-1),_var(--menu-2))] text-white [box-shadow:var(--sombra)] [:where(&>*)]:relative supports-[color:color-mix(in_lab,_red,_red)]:[background:radial-gradient(26rem_16rem_at_84%_0,_color-mix(in_oklab,_var(--brillo)_34%,_transparent),_transparent_74%),_linear-gradient(100deg,_var(--menu-1),_var(--menu-2))]":"group/page-header relative flex flex-wrap items-center gap-x-3.5 gap-y-3 mb-4 px-4.5 py-3.5 [overflow:clip] border rounded-xl border-linea/70 [background:linear-gradient(100deg,_var(--accion-tenue),_var(--superficie)_46%,_var(--compa))] [:where(&>*)]:relative"} data-portada=${l?"":void 0}>
      ${l?null:a`<span class="top-0 right-0 h-full w-88 overflow-hidden text-marca pointer-events-none absolute! [max-width:60%] opacity-55 [mask-image:linear-gradient(to_left,_black_25%,_transparent)] [&_svg]:absolute [&_svg]:right-0 [&_svg]:bottom-0 [&_svg]:h-42.5 [&_svg]:w-95 [&_svg]:max-w-none" aria-hidden="true"><${sd} /></span>`}
      ${l?null:s??a`<span class="grid place-items-center self-start w-10.5 h-10.5 rounded-lg bg-s1 text-marfil shrink-0" aria-hidden="true"><${we} name=${c} size=${22} /></span>`}
      <div class="grid [flex:1_1_12rem] gap-0.5 min-w-0 sm:[flex:1_1_18rem] [&&]:group-[&]/page-header-portada:[flex:0_1_100%] [&&]:group-[&]/page-header-portada:sm:[padding-right:46%]">
        <div class="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
          <${D} id=${eo} focusable>${e}<//>
          ${r?a`<span class="inline-flex flex-wrap items-center gap-1.5">${r}</span>`:null}
        </div>
        ${t?a`<div class="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-nota text-suave">${t}</div>`:null}
        ${o?a`<p class="text-suave [max-width:72ch] group-[&]/page-header-portada:text-white">${o}</p>`:null}
        ${n?.length?a`<details class="text-nota text-suave [&_ol]:grid [&_ol]:gap-1 [&>summary]:w-fit [&_ol]:max-w-3xl [&_ol]:mt-1.5 [&_ol]:pl-5 [&_ol]:list-decimal group-[:not([data-portada])]/page-header:[&>summary]:text-accion-2 group-[&]/page-header-portada:text-white group-[&]/page-header-portada:[&>summary]:text-white [&>summary]:font-medium [&>summary]:text-accion [&_ol]:animate-cae">
                <summary>¿Cómo funciona esta sección?</summary>
                <ol>
                  ${n.map(m=>a`<li key=${m}>${m}</li>`)}
                </ol>
              </details>`:null}
      </div>
      ${i?a`<div class="group/actions flex flex-wrap items-center gap-2 flex-none max-w-full group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1] [&&]:group-[&]/page-header-portada:basis-full [&&]:group-[&]/page-header-portada:sm:[padding-right:46%] print:hidden!">${i}</div>`:null}
      ${l??null}
    </header>
    <div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">${p}</div>
  </section>`}function M$(e){e.preventDefault(),Kt(document,eo)}function pd({groups:e,crumbs:o=[],counts:r={},creates:t=[],current:n,userName:i,userId:s,roleName:l,notice:p,search:d,theme:c,onTheme:m,onSignOut:f,onAccount:u,children:$}){let b=n.split("?")[0]??n,g=R=>R==="/"?b==="/":b===R||b.startsWith(`${R}/`),x=Se(null),h=Se(null),y=()=>{x.current?.open&&x.current.close()};K(y,[n]);let T=go(Po,R=>R.folded),w=go(Po,R=>R.pinned),E=(R,U)=>a`<${nd}
      idPrefix=${R}
      groups=${e}
      counts=${r}
      isCurrent=${g}
      userName=${i}
      userId=${s}
      roleName=${l}
      onSignOut=${f}
      onAccount=${u}
      onClose=${U}
      folded=${T&&!U}
      onFold=${Cl}
      pinned=${w}
    />`,j=[...e.flatMap(R=>R.items.map(U=>({group:"Ir a",label:U.label,path:U.path}))),...t.map(R=>({group:"Crear",...R}))];return a`<div class="grid min-h-dvh [grid-template:'side_topbar'_3.25rem_'side_notice'_auto_'side_main'_1fr_/_14.25rem_minmax(0,_1fr)] print:block [&[data-menu=plegado]]:[grid-template-columns:4.5rem_minmax(0,_1fr)] max-[59.99rem]:[grid-template:'topbar'_3.25rem_'notice'_auto_'main'_1fr_/_minmax(0,_1fr)] max-[59.99rem]:[&[data-menu=plegado]]:[grid-template:'topbar'_3.25rem_'notice'_auto_'main'_1fr_/_minmax(0,_1fr)]" data-menu=${T?"plegado":void 0}>
    <a href=${Ve} class="fixed top-3 left-3 z-50 px-3 py-2 rounded-lg bg-superficie font-semibold text-accion shadow-alta -translate-y-24 focus:translate-y-0 print:hidden" onClick=${M$}>Saltar al contenido</a>
    <aside class="sticky top-2.5 m-2.5 mr-0 overflow-y-auto rounded-xl [background:linear-gradient(175deg,_var(--menu-2),_var(--menu-1)_70%)] shadow-alta [height:calc(100dvh_-_1.25rem)] [grid-area:side] max-[59.99rem]:hidden print:hidden!">${E("nav",void 0)}</aside>
    <dialog
      class="h-dvh max-w-none m-0 p-0 overflow-y-auto border-0 [border-top-right-radius:var(--radius-xl)] [border-bottom-right-radius:var(--radius-xl)] [background:linear-gradient(170deg,_var(--menu-2),_var(--menu-1)_62%)] [max-height:none] [width:min(16rem,_86vw)] backdrop:bg-velo open:animate-[cajon_0.22s_var(--ease-suave)_both]"
      id="kb-menu"
      aria-label="Menú"
      ref=${x}
      onClick=${R=>{R.target===R.currentTarget&&y()}}
      onClose=${()=>h.current?.focus()}
    >
      ${E("menu",y)}
    </dialog>
    <header class="sticky top-0 z-20 flex items-center gap-2 px-5 bg-fondo/75 backdrop-blur-md [grid-area:topbar] max-[40rem]:gap-1.5 max-[59.99rem]:px-4 max-[40rem]:px-3 print:hidden!">
      <button
        type="button"
        class="hidden items-center gap-2 min-h-8.5 px-2.5 border rounded-lg border-linea bg-transparent font-semibold shrink-0 max-[59.99rem]:inline-flex max-[40rem]:justify-center max-[40rem]:w-9 max-[40rem]:px-0 hover:bg-hundido"
        aria-label="Menú"
        aria-haspopup="dialog"
        aria-controls="kb-menu"
        ref=${h}
        onClick=${()=>x.current?.showModal()}
      >
        <${we} name="menu" size=${20} />
        <span class="max-[40rem]:hidden">Menú</span>
      </button>
      ${o.length?a`<nav class="flex-1 min-w-0 max-[59.99rem]:[&_li:not(:last-child)]:hidden max-[59.99rem]:[&_li::before]:hidden max-[79.99rem]:[&_li:not(:nth-last-child(-n+2))]:hidden max-[79.99rem]:[&_li:nth-last-child(2)::before]:hidden [&_ol]:flex [&_ol]:items-center [&_ol]:gap-1.5 [&_li]:inline-flex [&_li]:items-center [&_li]:gap-1.5 [&_li]:last:[flex-shrink:1] [&_li+li::before]:[content:var(--texto-barra)] [&_li]:last:min-w-0 [&_ol]:p-0 [&_ol]:list-none [&_ol]:overflow-hidden [&_[aria-current=page]]:overflow-hidden [&_ol]:text-nota [&_ol]:whitespace-nowrap [&_li]:text-tenue [&_li+li::before]:text-linea [&_a]:text-suave [&_a]:no-underline [&_a]:hover:text-accion [&_a]:hover:underline [&_[aria-current=page]]:font-semibold [&_[aria-current=page]]:text-ellipsis [&_[aria-current=page]]:whitespace-nowrap [&_[aria-current=page]]:text-tinta [&_li]:shrink-0" aria-label="Migas">
              <ol>
                ${o.map((R,U)=>a`<li key=${`${U}-${R.label}`}>
                    ${U===o.length-1?a`<span aria-current="page">${R.label}</span>`:R.to?a`<a href=${Ve} onClick=${Je(R.to)}>${R.label}</a>`:a`<span>${R.label}</span>`}
                  </li>`)}
              </ol>
            </nav>`:a`<span class="flex-1 min-w-0 max-[59.99rem]:[&_li:not(:last-child)]:hidden max-[59.99rem]:[&_li::before]:hidden max-[79.99rem]:[&_li:not(:nth-last-child(-n+2))]:hidden max-[79.99rem]:[&_li:nth-last-child(2)::before]:hidden [&_ol]:flex [&_ol]:items-center [&_ol]:gap-1.5 [&_li]:inline-flex [&_li]:items-center [&_li]:gap-1.5 [&_li]:last:[flex-shrink:1] [&_li+li::before]:[content:var(--texto-barra)] [&_li]:last:min-w-0 [&_ol]:p-0 [&_ol]:list-none [&_ol]:overflow-hidden [&_[aria-current=page]]:overflow-hidden [&_ol]:text-nota [&_ol]:whitespace-nowrap [&_li]:text-tenue [&_li+li::before]:text-linea [&_a]:text-suave [&_a]:no-underline [&_a]:hover:text-accion [&_a]:hover:underline [&_[aria-current=page]]:font-semibold [&_[aria-current=page]]:text-ellipsis [&_[aria-current=page]]:whitespace-nowrap [&_[aria-current=page]]:text-tinta [&_li]:shrink-0"></span>`}
      <div class="flex [flex-shrink:1] w-full max-w-68 min-w-9 ml-auto max-[40rem]:justify-center max-[40rem]:w-9 max-[40rem]:px-0" role="search" aria-label="Buscar en la base">
        <${Zl} find=${d.find} onGo=${d.onGo} allPath=${d.allPath} shortcuts=${j} />
      </div>
      <${Qt} id="menu-crear" label="Crear" icon="crear" items=${t.map(R=>({key:R.path,label:R.label,to:R.path}))} />
      <${Rl} value=${c} onChange=${m} />
    </header>
    ${p?a`<div class="group/banner-warn py-2.5 px-5 border-t-0 border-x-0 rounded-none bg-aviso-tenue [grid-area:notice] max-[59.99rem]:px-4" role="status">
            <p>${p.text}${p.action?a` <${Q} to=${p.action.to}>${p.action.label}<//>`:null}</p>
          </div>`:null}
    <main class="min-w-0 px-5 pt-1.5 pb-10 [grid-area:main] max-[59.99rem]:px-4 max-[40rem]:px-3" data-seccion=${b.split("/")[1]||"inicio"}>
      ${$}
    </main>
  </div>`}function O(e){let[o,r]=v({data:void 0,error:null,loading:e!==null}),[t,n]=v(0);K(()=>{if(e===null){r(l=>l.loading?{...l,loading:!1}:l);return}let s=!0;return r(l=>({...l,error:null,loading:!0})),N.get(e).then(l=>{s&&r({data:l,error:null,loading:!1})},l=>{s&&r({data:void 0,error:Ce(l),loading:!1})}),()=>{s=!1}},[e,t]);let i=Yr(()=>n(s=>s+1),[]);return{...o,reload:i}}var Tr=new Map,cd="kb-borrador:";function ra(e){let o=_e.get().session?.user.user;return o?`${cd}${o}|${e}`:void 0}function ud(e){let o=ra(e);if(o)try{let r=sessionStorage.getItem(o);return r===null?void 0:{value:JSON.parse(r)}}catch{return}}function N$(e,o){let r=ra(e);if(r)try{sessionStorage.setItem(r,JSON.stringify(o))}catch{}}function si(e){let o=ra(e);if(o)try{sessionStorage.removeItem(o)}catch{}}function md(e){try{return Object.keys(sessionStorage).filter(o=>o.startsWith(e))}catch{return[]}}function j$(e,o){if(Tr.has(e))return Tr.get(e);let r=ud(e);return r?r.value:o}function z$(e,o,r){Tr.set(e,o),r!==void 0&&JSON.stringify(o)===JSON.stringify(r)?si(e):N$(e,o)}function F$(e){_e.get().session&&(Tr.delete(e),si(e))}function ta(){Tr.clear();for(let e of md(cd))try{sessionStorage.removeItem(e)}catch{}}function fd(e,o){let r=ra(e);if(!r)return[];let t=r.slice(0,r.length-e.length);return md(r).map(n=>n.slice(t.length)).filter(n=>!n.startsWith(o)).flatMap(n=>{let i=ud(n);return i?[{key:n,value:i.value}]:[]})}function gd(e){for(let o of e)Tr.delete(o),si(o)}function ye(e,o){let[r,t]=v(()=>e?j$(e,o):o);return K(()=>{e&&z$(e,r,o)},[e,r]),K(()=>()=>{e&&F$(e)},[e]),[r,t]}function at(e){try{e(sessionStorage)}catch{}}async function aa(e){let o=await xo("GET","/me",{token:e});return at(r=>r.setItem(Ko,e)),_e.set({session:{token:e,user:o}}),o}async function bd(){try{return(await xo("GET","/session",{anonymous:!0}))?.modo==="contrasena"?"contrasena":"token"}catch{return"token"}}async function $d(e,o,r){let n=await xo("POST","/session",{anonymous:!0,json:r?{usuario:e,contrasena:o,codigo:r}:{usuario:e,contrasena:o}});return at(i=>i.setItem(Ko,n.token)),_e.set({session:li(n)}),n.usuario}function li(e){return{token:e.token,user:e.usuario,mustChange:e.debe_cambiar,mustEnroll:e.configurar_segundo_factor}}async function vd(e,o){let r=await xo("PUT","/me/contrasena",{json:{actual:e,nueva:o}});nt(li(r))}async function hd(e){let o=await xo("POST","/me/segundo-factor/confirmar",{json:{codigo:e}});return nt(li(o)),o.codigos_respaldo}function nt(e){let o=_e.get().session;if(!o)return;let r={...o,...e};e.token&&at(t=>t.setItem(Ko,r.token)),_e.set({session:r})}function na(){let e=_e.get().session;So(e)&&xo("DELETE","/session",{token:e?.token}).catch(()=>{}),at(o=>o.removeItem(Ko)),_e.set({session:null,signIn:null}),ta(),yo(null),Pe("/login")}function di(){let e="";return at(o=>{e=o.getItem(Ko)??""}),e}function Oe(){return go(_e,e=>e.session)}function _d(){return go(_e,e=>e.signIn)}var U$=6e3,V$=1;function V(e){let o=V$++;_e.set(r=>({toasts:[...r.toasts,{...e,id:o}]})),e.kind!=="error"&&setTimeout(()=>pi(o),U$)}function pi(e){_e.set(o=>({toasts:o.toasts.filter(r=>r.id!==e)}))}function yd(){return go(_e,e=>e.toasts)}function xd(){return a`<svg class="w-full max-w-md mx-auto max-md:h-36" viewBox="0 0 600 500" aria-hidden="true">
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
  </svg>`}function wd(){oa("Ingresar");let e=_d(),[o,r]=v(null),[t,n]=v(e?.user??""),[i,s]=v(""),[l,p]=v(""),[d,c]=v(""),[m,f]=v(!1),[u,$]=v(!1),[b,g]=v(null);K(()=>{bd().then(r)},[]);let x=o==="contrasena",h=x?t.trim()!==""&&i!==""&&(!m||d.trim()!==""):l.trim()!=="",y=async w=>{if(w.preventDefault(),!(u||!h)){$(!0),g(null);try{let E=x?await $d(t.trim(),i,m?d.trim():void 0):await aa(l.trim());V({kind:"ok",title:`Sesión iniciada como ${E.name}`})}catch(E){if($(!1),E instanceof le&&E.code==="TOTP_REQUIRED"){f(!0);return}g(Ce(E)),c(""),m||s("")}}},T=x?a`<${k} id="usuario" label="Usuario">
          <${q} id="usuario" value=${t} onInput=${n} autocomplete="username" required autofocus=${t===""} />
        <//>
        <${k} id="contrasena" label="Contraseña">
          <${q} id="contrasena" type="password" value=${i} onInput=${s} autocomplete="current-password" required autofocus=${t!==""} />
        <//>
        ${m?a`<${k}
                id="codigo"
                label="Código de verificación"
                hint="Los 6 números de su aplicación de autenticación, o uno de sus códigos de respaldo."
              >
                <${q} id="codigo" value=${d} onInput=${c} autocomplete="one-time-code" maxLength=${12} describedBy="codigo-hint" required autofocus />
              <//>`:null}`:a`<${k} id="token" label="Token de administrador o de revisor" hint="Pegue el token que recibió al crear su usuario. Se guarda solo en esta pestaña.">
        <${q} id="token" type="password" value=${l} onInput=${p} autocomplete="off" describedBy="token-hint" required autofocus />
      <//>`;return a`<main class="grid min-h-dvh [background:radial-gradient(36rem_28rem_at_46%_6%,_var(--brillo),_transparent_72%),_linear-gradient(165deg,_var(--menu-2),_var(--menu-1)_75%)] supports-[color:color-mix(in_lab,_red,_red)]:[background:radial-gradient(36rem_28rem_at_46%_6%,_color-mix(in_oklab,_var(--brillo)_30%,_transparent),_transparent_72%),_linear-gradient(165deg,_var(--menu-2),_var(--menu-1)_75%)] max-md:[grid-template-rows:auto_1fr] md:[grid-template-columns:minmax(0,_1.05fr)_minmax(0,_1fr)]">
    <div class="flex flex-col justify-between gap-6 px-8 pt-10 overflow-hidden text-white max-md:px-5 max-md:pt-6">
      <div class="grid gap-1">
        <p class="flex items-center gap-2.5 text-destacado font-titulo"><${ea} />Base de conocimiento</p>
        <p class="mt-5 leading-10 font-titulo text-[2rem] [max-width:18ch] [text-wrap:balance] max-md:hidden">Lo que el equipo sabe, revisado y a mano</p>
        <p class="text-white [max-width:38ch] max-md:hidden">Proyectos, decisiones y correcciones en un solo lugar, con el sello de quien las comprobó.</p>
      </div>
      <${xd} />
    </div>
    <div class="grid place-items-center p-6 bg-superficie [background-image:radial-gradient(26rem_20rem_at_100%_0,_var(--velo-1),_transparent_70%),_radial-gradient(24rem_20rem_at_0_100%,_var(--velo-2),_transparent_70%)] max-md:[place-items:start] max-md:justify-items-center md:my-2.5 md:mr-2.5 max-md:[border-top-left-radius:var(--radius-2xl)] max-md:[border-top-right-radius:var(--radius-2xl)] md:rounded-2xl">
    <form class="group/login-card grid gap-3.5 w-full max-w-78 p-0 rounded-xl border-linea/70 border-0 bg-transparent shadow-none group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" onSubmit=${y}>
      <div>
        <${D}>${m?"Confirme que es usted":"Panel de administración"}<//>
        <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${m?"Su cuenta pide un segundo paso.":"Ingrese con su usuario de la base."}</p>
      </div>
      ${e?.reason==="expired"&&!b?a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status">
              <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">La sesión terminó</p>
              <p class="mt-0.5 text-nota">
                ${x?"La sesión venció o se cerró.":"El token venció, fue renovado o fue revocado."} Ingrese de nuevo para volver a donde
                estaba, con lo que había escrito.
              </p>
            </div>`:null}
      ${b?a`<${P} ...${b} />`:null}
      ${o===null?a`<${H} label="Preparando el ingreso" />`:T}
      <${_} type="submit" busy=${u} disabled=${o===null||!h}>Ingresar<//>
    </form>
    </div>
  </main>`}function Re({title:e,children:o}){return a`<div class="px-5 py-6 border-dashed border rounded-xl border-control/40 bg-superficie text-center text-suave [&>svg]:mx-auto [&>svg]:mb-2 group-[&]/listing:border-0 group-[&]/listing:border-t group-[&]/listing:rounded-none group-[&]/listing:border-linea group-[&]/listing:shadow-none group-[[aria-busy=true]]/results:[cursor:progress] group-[[aria-busy=true]]/results:opacity-60"><${dd} />
    <p class="font-semibold text-tinta">${e}</p>
    ${o?a`<div class="mt-1.5">${o}</div>`:null}
  </div>`}var H$={idle:"",copied:"Copiado al portapapeles.",manual:"El navegador no permitió copiar: el texto quedó seleccionado; cópielo con Ctrl+C."};function to({id:e,label:o,value:r,autofocus:t=!1}){let n=Se(null),[i,s]=v("idle");K(()=>{t&&n.current?.focus()},[]);let l=async()=>{try{await navigator.clipboard.writeText(r),s("copied")}catch{n.current?.select(),s("manual")}};return a`<div class="grid content-start gap-1 min-w-0" data-campo>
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
    <p id=${`${e}-status`} class="wrap-anywhere text-nota text-tenue" aria-live="polite">${H$[i]}</p>
  </div>`}function kd({codes:e,onDone:o}){return a`<div class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
    <${D} level=${2}>Códigos de respaldo<//>
    <div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="alert">
      <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Estos códigos se muestran una sola vez</p>
      <p class="mt-0.5 text-nota">
        Guárdelos en un lugar seguro, fuera del teléfono (un gestor de contraseñas o papel). Cada uno sirve una vez en lugar del código de la
        aplicación; sin el teléfono y sin estos códigos, solo un administrador puede quitarle el segundo factor.
      </p>
    </div>
    <ul class="grid gap-x-6 gap-y-1 p-0 list-none [grid-template-columns:repeat(2,_max-content)]">
      ${e.map(r=>a`<li key=${r}><code>${r}</code></li>`)}
    </ul>
    <${to} id="codigos-respaldo" label="Los diez códigos, para copiarlos" value=${e.join(" ")} />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} onClick=${o}>Ya los guardé<//>
    </div>
  </div>`}var Ed=/^\d{1,3}(\.\d{1,3}){3}$/;function Sd(e,o){if(!e||!Ed.test(o))return;let r;try{r=new URL(e).hostname}catch{return}return Ed.test(r)?void 0:`${o} ${r}`}function Cd(e){return["Extraiga el archivo en C:\\ con «Extraer todo»: queda la carpeta C:\\kb-kit.","Haga doble clic en C:\\kb-kit\\instalar.cmd y siga lo que pide.",e==="oauth"?"Cierre y vuelva a abrir Claude Code; escriba /mcp, elija kb y entre con su usuario y su contraseña.":"Cierre y vuelva a abrir Claude Code: el instalador le pide su token de la base, que le entrega el administrador."]}function Td(e,o){let r=new Map((o?.usuarios??[]).map(t=>[t.usuario,t]));return e.map(t=>{let n=r.get(t.user);return n?{...t,kitUsage:n}:{...t}})}function Rd(e,o){return e.filter(r=>(!o.idle||!!r.kitUsage?.sin_actividad)&&(!o.outdated||!!r.kitUsage?.desactualizado))}function Ad(e,o){return!e||e.servicio?"—":e.kit?e.desactualizado?`${e.kit} (hay ${o})`:e.kit:"sin kit"}function Ld({info:e,hostsLine:o,busy:r=!1,failure:t=null,onDownload:n}){let i=!!e?.servidor;return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="kit-titulo">
    <h2 id="kit-titulo" class="mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0">Instalar en mi PC</h2>
    <p>
      El kit conecta Claude Code con la base: las skills /kb:contexto, /kb:cerrar y /kb:doc, y la conexión con el servidor.
      ${e?a` Versión ${e.version}.`:null}
    </p>
    ${t?a`<${P} ...${t} />`:null}
    ${e&&!i?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Todavía no se puede descargar: falta la dirección del servidor en su configuración. Avísele al administrador.</p>`:null}
    ${e&&i?a`<ol class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            ${Cd(e.modo).map(s=>a`<li>${s}</li>`)}
          </ol>`:null}
    ${o?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
            Su PC todavía no encuentra el servidor por su nombre. Antes de instalar, agregue esta línea al archivo
            C:\\Windows\\System32\\drivers\\etc\\hosts (como administrador): <code>${o}</code>
          </p>`:null}
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} busy=${r} disabled=${!i} onClick=${n}>${e?`Descargar ${e.archivo}`:"Descargar el kit"}<//>
    </div>
  </section>`}var G$={neutral:"inline-flex items-center gap-1.5 min-h-5 px-2 rounded-full bg-hundido text-nota font-medium whitespace-nowrap text-suave",info:"inline-flex items-center gap-1.5 min-h-5 px-2 rounded-full bg-accion-tenue text-nota font-medium whitespace-nowrap text-accion-2",ok:"inline-flex items-center gap-1.5 min-h-5 px-2 rounded-full bg-ok-tenue text-nota font-medium whitespace-nowrap text-ok",warn:"inline-flex items-center gap-1.5 min-h-5 px-2 rounded-full bg-aviso-tenue text-nota font-medium whitespace-nowrap text-aviso",danger:"inline-flex items-center gap-1.5 min-h-5 px-2 rounded-full bg-error-tenue text-nota font-medium whitespace-nowrap text-error",brand:"inline-flex items-center gap-1.5 min-h-5 px-2 rounded-full bg-accion text-nota font-medium whitespace-nowrap text-accion-texto"};function Z({tone:e="neutral",dot:o=!1,children:r}){return a`<span class=${G$[e]}>${o?a`<span class="w-1.5 h-1.5 rounded-full bg-current shrink-0" aria-hidden="true"></span>`:null}${r}</span>`}function Pd({sessions:e,tokenExpires:o,busy:r,failure:t,onCloseOthers:n}){let i=e.filter(s=>!s.actual).length;return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="sesiones-titulo">
    <${D} level=${2} id="sesiones-titulo">Sesiones abiertas<//>
    ${t?a`<${P} ...${t.error} />`:null}
    <ul class="grid gap-1 p-0 list-none">
      ${e.map(s=>a`<li key=${`${s.abierta}-${s.direccion}`}>
          ${s.actual?a`<${Z} tone="info">Esta sesión<//> `:null}desde${" "}
          <code class="wrap-anywhere">${s.direccion||"dirección desconocida"}</code> · abierta el ${Y(s.abierta)} · vence el${" "}
          ${Y(s.vence)}
        </li>`)}
    </ul>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Cerrar las demás no cierra Claude Code: su ingreso no es una sesión del panel. Cambiar la contraseña cierra todo.
      ${o?` Su token personal vence el ${Ne(o)}.`:""}
    </p>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} variant="secondary" busy=${r} disabled=${i===0} onClick=${n}>
        ${i===0?"No hay otras sesiones":`Cerrar las demás (${i})`}
      <//>
    </div>
  </section>`}var K$={pendiente:{tone:"warn",label:"Pendiente"},aprobada:{tone:"ok",label:"Aprobada"},rechazada:{tone:"danger",label:"Rechazada"}};function Dd({returned:e,proposals:o,total:r}){return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="devueltas-titulo">
      <${D} level=${2} id="devueltas-titulo">Devueltas a usted<//>
      ${e.length?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Un revisor las devolvió: corríjalas desde Claude Code y vuelven a la cola de verificación.</p>
              <ul class="grid gap-1 p-0 list-none">
                ${e.map(t=>a`<li key=${t.id}>
                    <code class="wrap-anywhere">${t.id}</code> · ${t.titulo}
                    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Devuelta por ${t.devuelta_por||"un revisor"}${t.fecha?` el ${Ne(t.fecha)}`:""}: ${t.motivo}</p>
                  </li>`)}
              </ul>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Nada devuelto.</p>`}
    </section>
    <section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="propuestas-titulo">
      <${D} level=${2} id="propuestas-titulo">Mis propuestas<//>
      ${o.length?a`<ul class="grid gap-1 p-0 list-none">
                ${o.map(t=>{let n=K$[t.estado_propuesta]??{tone:"neutral",label:t.estado_propuesta};return a`<li key=${t.id}>
                    <${Z} tone=${n.tone} dot=${!0}>${n.label}<//> <code class="wrap-anywhere">${t.id}</code> · ${t.titulo}
                    ${t.resolucion?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${t.fecha_revision?`${Ne(t.fecha_revision)}: `:""}${t.resolucion}</p>`:null}
                  </li>`})}
              </ul>
              ${r>o.length?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Se muestran las ${o.length} más recientes de ${r}.</p>`:null}`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Todavía no propuso cambios.</p>`}
    </section>`}var it={codigos:{label:"Nuevos códigos de respaldo",submit:"Generar códigos nuevos",note:"Los anteriores dejan de servir y los nuevos se muestran una sola vez."},quitar:{label:"Quitar el segundo factor",submit:"Quitar el segundo factor",note:"Para cambiar de teléfono: quítelo y configure uno nuevo en esta misma página."}};function Id({left:e,required:o,busy:r,failure:t,onSubmit:n}){let[i,s]=v(null),[l,p]=v(""),[d,c]=v(""),m=t?.fields??{},f=$=>{s($),p(""),c("")},u=$=>{$.preventDefault(),i&&l&&d.trim()&&n(i,l,d.trim())};return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="segundo-factor-titulo">
    <${D} level=${2} id="segundo-factor-titulo">Verificación en dos pasos<//>
    <p>Activa: el ingreso pide el código de su aplicación. ${Wt(e)} sin usar.</p>
    ${i?a`<form class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" onSubmit=${u}>
            <${D} level=${3}>${it[i].label}<//>
            <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
              ${it[i].note}${i==="quitar"&&o?" Su rol lo exige: el próximo ingreso le pide uno nuevo.":""}
            </p>
            ${t?a`<${P} ...${t.error} />`:null}
            <${k} id="factor-contrasena" label="Su contraseña" error=${m.contrasena??""}>
              <${q}
                id="factor-contrasena"
                type="password"
                value=${l}
                onInput=${p}
                autocomplete="current-password"
                invalid=${!!m.contrasena}
                required
                autofocus
              />
            <//>
            <${k} id="factor-codigo" label="Código de la aplicación o uno de respaldo" error=${m.codigo??""}>
              <${q} id="factor-codigo" value=${d} onInput=${c} autocomplete="one-time-code" invalid=${!!m.codigo} required />
            <//>
            <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
              <${_} type="submit" variant=${i==="quitar"?"danger":"primary"} busy=${r} disabled=${!l||!d.trim()}>
                ${it[i].submit}
              <//>
              <${_} variant="secondary" disabled=${r} onClick=${()=>f(null)}>Cancelar<//>
            </div>
          </form>`:a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
            <${_} variant="secondary" onClick=${()=>f("codigos")}>${it.codigos.label}<//>
            <${_} variant="danger" onClick=${()=>f("quitar")}>${it.quitar.label}<//>
          </div>`}
  </section>`}function Bd({side:e,path:o,label:r}){return a`<svg class="block h-auto w-44 max-w-full rounded-lg" viewBox=${`0 0 ${e} ${e}`} role="img" aria-label=${r} shape-rendering="crispEdges">
    <rect width=${e} height=${e} fill="#ffffff" />
    <path d=${o} fill="#000000" />
  </svg>`}function Od({required:e,setup:o,busy:r,failure:t,onStart:n,onConfirm:i}){let[s,l]=v(""),p=d=>{d.preventDefault(),s.trim()&&i(s.trim())};return o?a`<form class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" onSubmit=${p} aria-labelledby="segundo-factor-titulo">
    <${D} level=${2} id="segundo-factor-titulo">Verificación en dos pasos<//>
    <ol class="grid gap-1.5 pl-5 list-decimal">
      <li>Instale en su teléfono Google Authenticator o Microsoft Authenticator.</li>
      <li>En la aplicación, toque «+» y escanee este código QR.</li>
      <li>Escriba el código de 6 números que muestra la aplicación.</li>
    </ol>
    <${Bd} side=${o.qr.lado} path=${o.qr.trazo} label=${`Código QR para agregar ${o.emisor} (${o.cuenta}) a la aplicación`} />
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Si no puede escanearlo, elija «Ingresar una clave de configuración» (o «Introducir clave»): como nombre,${" "}
      <strong>${o.emisor} (${o.cuenta})</strong>; como clave, la de abajo; tipo «Basada en el tiempo».
    </p>
    <${to} id="clave-segundo-factor" label="Clave de configuración" value=${o.clave} autofocus />
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Desde el teléfono, este enlace abre la aplicación con la cuenta ya cargada: <a href=${o.enlace}>agregar a la aplicación</a>.</p>
    ${t?a`<${P} ...${t.error} />`:null}
    <${k} id="codigo-segundo-factor" label="Código de la aplicación" error=${t?.fields.codigo??""}>
      <${q}
        id="codigo-segundo-factor"
        value=${s}
        onInput=${l}
        autocomplete="one-time-code"
        maxLength=${7}
        invalid=${!!t?.fields.codigo}
        required
      />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${r} disabled=${s.trim()===""}>Confirmar<//>
      <${_} variant="secondary" disabled=${r} onClick=${n}>Generar otra clave<//>
    </div>
  </form>`:a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="segundo-factor-titulo">
      <${D} level=${2} id="segundo-factor-titulo">Verificación en dos pasos<//>
      <p>
        ${e?"Su rol verifica y aprueba: para seguir usando el panel necesita un segundo factor, el código de una aplicación de autenticación en su teléfono.":"Además de la contraseña, el ingreso puede pedir el código de una aplicación de autenticación en su teléfono."}
      </p>
      ${t?a`<${P} ...${t.error} />`:null}
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${_} busy=${r} onClick=${n}>Configurar el segundo factor<//>
      </div>
    </section>`}var Q$=new Set(["docm","dotm","xlsm","xltm","xlam","pptm","potm","ppsm","sldm"]),W$=/^\d{4}-\d{2}-\d{2}$/,qd=new Intl.NumberFormat("es",{maximumFractionDigits:1}),Yo=2e3,ia=20,Md=200,Y$=8e3;function Nd(e){return new URLSearchParams({text:e.trim()}).toString().length-5<=Y$}var jd="Tiene demasiados símbolos o tildes para enviarlo con el archivo: acórtelo, o complételo después en la ficha.";function zd(e){let o=e.lastIndexOf(".");return o>0?e.slice(o+1).toLowerCase():""}function ci(e){let o=e.split(/[\\/]/).pop()??e,r=zd(o);return(r?o.slice(0,-(r.length+1)):o).replace(/[_]+/g," ").replace(/\s+/g," ").trim()}function lo(e){return typeof e!="number"||!Number.isFinite(e)?"—":e<1024?`${e} B`:e<1024*1024?`${qd.format(e/1024)} KB`:`${qd.format(e/(1024*1024))} MB`}function Fd(e,{formatos:o,maxBytes:r}){let t=zd(e.name);if(e.name.length>Md)return`El nombre del archivo tiene más de ${Md} caracteres: acórtelo antes de subirlo.`;if(Q$.has(t))return`.${t} es un formato con macros: no se acepta.`;if(!o.includes(t))return`No se aceptan archivos .${t||"(sin extensión)"}. Se aceptan: ${o.join(", ")}.`;if(e.size===0)return"El archivo está vacío.";if(e.size>r)return`Pesa ${lo(e.size)} y el máximo es ${lo(r)}.`}function Ud(e="",o=""){return{proyecto:e,modulo:o,titulo:"",resumen:"",version:"1",fecha:""}}function Vd(e,o,r){let t={},n=o?Fd(o,r):"Elija el archivo.";n&&(t.archivo=n),e.proyecto||(t.proyecto="Elija el proyecto.");let i=e.titulo.trim()||(o?ci(o.name):"");return o&&(i.length<3||i.length>120)&&(t.titulo="Escriba un título de 3 a 120 caracteres."),e.resumen.trim().length>Yo?t.resumen=`Escriba hasta ${Yo} caracteres.`:Nd(e.resumen)||(t.resumen=jd),e.version.trim().length>ia&&(t.version=`Escriba hasta ${ia} caracteres.`),e.fecha&&!W$.test(e.fecha)&&(t.fecha="Indique una fecha."),t}function ui(e){return typeof e=="string"&&/^\d+$/.test(e)?String(Number(e)+1):void 0}function Hd(e,o,r,t){let n={},i=o?Fd(o,r):"Elija el archivo de la nueva versión.";i&&(n.archivo=i);let s=e.version.trim();return!s&&ui(t)===void 0?n.version=`La versión actual es «${String(t)}»: indique la nueva.`:s&&s===String(t)?n.version=`La versión ${s} ya es la actual.`:s.length>ia&&(n.version=`Escriba hasta ${ia} caracteres.`),e.notas.trim().length>Yo?n.notas=`Escriba hasta ${Yo} caracteres.`:Nd(e.notas)||(n.notas=jd),n}function mi(e){let o=new URLSearchParams;for(let[r,t]of Object.entries(e))t.trim()&&o.set(r,t.trim());return o.toString()}function Gd(e,o){return`/documents?${mi({project:e.proyecto,fileName:o,modulo:e.modulo,titulo:e.titulo,resumen:e.resumen,version:e.version,fecha_documento:e.fecha})}`}function Kd(e,o,r){return`/documents/${e}/versions?${mi({fileName:r,version:o.version,notas:o.notas})}`}function Qd(e,o){return o?`/documents/${e}/archivo?${mi({commit:o})}`:`/documents/${e}/archivo`}function st(e){let o=/filename\*=UTF-8''([^;]+)/i.exec(e)?.[1];if(!o)return"documento";try{return decodeURIComponent(o)}catch{return"documento"}}function cr(e,o){let r=URL.createObjectURL(e),t=document.createElement("a");t.href=r,t.download=o,document.body.append(t),t.click(),t.remove(),setTimeout(()=>URL.revokeObjectURL(r),0)}function be(e,o=(r,t)=>t){let[r,t]=v(!1),[n,i]=v(null);return{busy:r,failure:n,clear:()=>i(null),submit:async(...l)=>{t(!0),i(null);try{return await e(...l)}catch(p){let d=p instanceof le?p.suggestion:void 0;i(o(p,{error:Ce(p),fields:ol(p),similar:jt(p),...d?{suggestion:d}:{}}));return}finally{t(!1)}}}}function Wd(){let e=Oe(),[o,r]=v(""),[t,n]=v(""),[i,s]=v(""),[l,p]=v(""),[d,c]=v(null),[m,f]=v(null),u=!!e?.mustEnroll,$=!!e?.mustChange||u,b=So(e)&&!$,g=ve(e?.user.role??"lector","revisor"),x=O(b?"/me/cuenta":null),h=O(b?"/me/sessions":null),y=O(b&&!g?"/me/propuestas":null),T=O(b&&!g?"/me/devueltas":null),w=be(async()=>{let{cerradas:M}=await N.post("/me/sessions/close-others");V({kind:"ok",title:M===1?"Se cerró la otra sesión":`Se cerraron ${M} sesiones`,detail:"Esta sigue abierta."}),h.reload()}),E=be(async(M,X,se)=>{if(M==="codigos"){let xe=await N.post("/me/segundo-factor/codigos",{contrasena:X,codigo:se});f(xe.codigos_respaldo);return}await N.post("/me/segundo-factor/quitar",{contrasena:X,codigo:se}),V({kind:"ok",title:"Se quitó su segundo factor",detail:"Puede configurar uno nuevo ahora mismo, en esta página."}),x.reload()}),j=O(e&&!$?"/me/kit/info":null),R=be(async()=>{let M=await N.download("/me/kit");cr(M.blob,j.data?.archivo??"kb-kit.zip")}),U=a`<${Ld}
    info=${j.data??null}
    hostsLine=${Sd(j.data?.servidor??null,location.hostname)}
    busy=${R.busy}
    failure=${R.failure?.error??j.error??null}
    onDownload=${()=>R.submit()}
  />`,L=be(async()=>{c(await N.post("/me/segundo-factor"))}),G=be(async M=>{f(await hd(M)),c(null),V({kind:"ok",title:"Segundo factor configurado",detail:"Desde ahora, el ingreso pide el código de la aplicación."})}),S=be(async()=>{await vd(o,t),V({kind:"ok",title:"Contraseña cambiada",detail:"Las demás sesiones abiertas con su usuario se cerraron."});let M=e?.user;M&&Pe(ur(M.role))});if(!So(e))return a`<${J} title="Mi cuenta">
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Este servidor entra al panel con el token de cada persona: las contraseñas se usan cuando las cuentas viven en la base de datos.</p>
      ${U}
    <//>`;let C=async M=>{if(M.preventDefault(),t!==i){p("No coincide con la contraseña nueva.");return}p(""),await S.submit()},B=S.failure?.fields??{};if(m)return a`<${J} title="Mi cuenta"><${kd} codes=${m} onDone=${()=>{f(null),x.reload();let X=e?.user;u&&X&&Pe(ur(X.role))}} /><//>`;let re=x.data,ae=u||re&&re.segundo_factor!=="activo"?a`<${Od}
          required=${u||!!re?.segundo_factor_obligatorio}
          setup=${d}
          busy=${L.busy||G.busy}
          failure=${G.failure??L.failure}
          onStart=${()=>L.submit()}
          onConfirm=${M=>G.submit(M)}
        />`:re?a`<${Id}
            left=${re.codigos_respaldo??0}
            required=${re.segundo_factor_obligatorio}
            busy=${E.busy}
            failure=${E.failure}
            onSubmit=${(M,X,se)=>E.submit(M,X,se)}
          />`:null,je=b?a`${h.data?a`<${Pd}
              sessions=${h.data.sesiones}
              tokenExpires=${e?.user.expires}
              busy=${w.busy}
              failure=${w.failure}
              onCloseOthers=${()=>w.submit()}
            />`:null}
      ${y.data&&T.data?a`<${Dd} returned=${T.data.devueltas} proposals=${y.data.propuestas} total=${y.data.total} />`:null}
      ${[x,h,y,T].map(M=>M.error?a`<${P} ...${M.error} onRetry=${M.reload} />`:null)}`:null;return u?a`<${J} title="Mi cuenta">${ae}<//>`:a`<${J} title="Mi cuenta">
    ${e?.mustChange?a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status">
            <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Su contraseña es temporal</p>
            <p class="mt-0.5 text-nota">Elija una contraseña propia para seguir usando el panel.</p>
          </div>`:null}
    <form class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" onSubmit=${C}>
      <input type="text" name="usuario" autocomplete="username" value=${e?.user.user??""} readOnly=${!0} hidden=${!0} />
      ${S.failure?a`<${P} ...${S.failure.error} />`:null}
      <${k} id="actual" label=${e?.mustChange?"Contraseña temporal":"Contraseña actual"} error=${B.actual??""}>
        <${q} id="actual" type="password" value=${o} onInput=${r} autocomplete="current-password" invalid=${!!B.actual} required autofocus />
      <//>
      <${k}
        id="nueva"
        label="Contraseña nueva"
        hint="Al menos 12 caracteres, sin el nombre de usuario. Una frase de varias palabras es más fácil de recordar y más segura."
        error=${B.nueva??""}
      >
        <${q}
          id="nueva"
          type="password"
          value=${t}
          onInput=${n}
          autocomplete="new-password"
          invalid=${!!B.nueva}
          describedBy="nueva-hint"
          required
        />
      <//>
      <${k} id="repetida" label="Repita la contraseña nueva" error=${l}>
        <${q} id="repetida" type="password" value=${i} onInput=${s} autocomplete="new-password" invalid=${!!l} required />
      <//>
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${_} type="submit" busy=${S.busy} disabled=${o===""||t===""||i===""}>Cambiar la contraseña<//>
      </div>
    </form>
    ${ae}
    ${je}
    ${e?.mustChange?null:U}
  <//>`}var sa=40;function Yd(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase()}function X$(e,o){let r=Yd(o).split(/\s+/).filter(Boolean);return r.length?e.filter(t=>r.every(n=>Yd(t.label).includes(n))):e}function la({id:e,value:o,onChange:r,options:t,invalid:n=!1,describedBy:i,disabled:s=!1,placeholder:l="Escriba para buscar"}){let[p,d]=v(!1),[c,m]=v(""),[f,u]=v(0),$=Se(null),b=t.find(w=>w.value===o),g=X$(t,c),x=g.slice(0,sa);K(()=>{if(!p)return;let w=E=>{$.current?.contains(E.target)||d(!1)};return document.addEventListener("mousedown",w),()=>document.removeEventListener("mousedown",w)},[p]),K(()=>{p&&document.getElementById(`${e}-op-${f}`)?.scrollIntoView({block:"nearest"})},[f,p]);let h=()=>{s||p||(m(""),u(Math.max(0,t.slice(0,sa).findIndex(w=>w.value===o))),d(!0))},y=w=>{d(!1),w!==o&&r(w)},T=w=>{if(w.key==="ArrowDown"||w.key==="ArrowUp"){if(w.preventDefault(),!p){h();return}u((f+(w.key==="ArrowDown"?1:-1)+x.length)%Math.max(1,x.length))}else if(w.key==="Enter"&&p){w.preventDefault();let E=x[f];E&&y(E.value)}else w.key==="Escape"&&p?(w.preventDefault(),w.stopPropagation(),d(!1)):w.key==="Tab"&&d(!1)};return a`<div class="relative" ref=${$}>
    <input
      id=${e}
      class="min-h-8.5 w-full px-2.5 py-1 pr-7 border rounded-lg border-control bg-superficie text-tinta transition-colors appearance-none [background-image:linear-gradient(45deg,_transparent_50%,_var(--tenue)_50%),_linear-gradient(-45deg,_transparent_50%,_var(--tenue)_50%)] [background-size:5px_5px] [background-position:right_15px_top_50%,_right_10px_top_50%] [background-repeat:no-repeat] group-[&]/listing-tools:w-auto group-[&]/listing-tools:max-w-56 hover:border-tenue aria-invalid:border-error disabled:bg-hundido placeholder:text-tenue disabled:cursor-not-allowed disabled:opacity-70"
      role="combobox"
      aria-expanded=${p?"true":"false"}
      aria-controls=${`${e}-lista`}
      aria-autocomplete="list"
      aria-activedescendant=${p&&x.length?`${e}-op-${f}`:void 0}
      aria-invalid=${n?"true":void 0}
      aria-describedby=${i}
      disabled=${s}
      autocomplete="off"
      spellcheck=${!1}
      value=${p?c:b?.label??""}
      placeholder=${p?b?.label??l:l}
      onFocus=${h}
      onClick=${h}
      onInput=${w=>{d(!0),m(w.currentTarget.value),u(0)}}
      onKeyDown=${T}
    />
    ${p?a`<ul id=${`${e}-lista`} class="absolute [inset-inline:0px] [top:calc(100%_+_4px)] z-30 max-h-64 min-w-60 p-1 list-none overflow-y-auto border rounded-lg border-linea bg-superficie shadow-alta animate-cae" role="listbox">
            ${x.map((w,E)=>a`<li
                key=${w.value}
                id=${`${e}-op-${E}`}
                class="px-2.5 py-1.5 rounded-lg cursor-pointer aria-selected:bg-accion-tenue"
                role="option"
                aria-selected=${E===f?"true":"false"}
                onMouseEnter=${()=>u(E)}
                onMouseDown=${j=>j.preventDefault()}
                onClick=${()=>y(w.value)}
              >
                ${w.label}
              </li>`)}
            ${g.length>sa?a`<li class="px-2.5 py-1.5 text-nota text-tenue" role="presentation">y ${g.length-sa} más: escriba para acotar</li>`:null}
            ${x.length?null:a`<li class="px-2.5 py-1.5 text-nota text-tenue" role="presentation">Nada coincide</li>`}
          </ul>`:null}
  </div>`}var J$=13;function F({id:e,value:o,onChange:r,options:t,invalid:n=!1,describedBy:i,disabled:s=!1}){return t.length>=J$?a`<${la} id=${e} value=${o} onChange=${r} options=${t} invalid=${n} describedBy=${i} disabled=${s} />`:a`<select
    id=${e}
    class="min-h-8.5 w-full px-2.5 py-1 pr-7 border rounded-lg border-control bg-superficie text-tinta transition-colors appearance-none [background-image:linear-gradient(45deg,_transparent_50%,_var(--tenue)_50%),_linear-gradient(-45deg,_transparent_50%,_var(--tenue)_50%)] [background-size:5px_5px] [background-position:right_15px_top_50%,_right_10px_top_50%] [background-repeat:no-repeat] group-[&]/listing-tools:w-auto group-[&]/listing-tools:max-w-56 hover:border-tenue aria-invalid:border-error disabled:bg-hundido placeholder:text-tenue disabled:cursor-not-allowed disabled:opacity-70"
    value=${o}
    onChange=${l=>r(l.currentTarget.value)}
    aria-invalid=${n?"true":void 0}
    aria-describedby=${i}
    disabled=${s}
  >
    ${t.map(l=>a`<option key=${l.value} value=${l.value}>${l.label}</option>`)}
  </select>`}function Z$(e,o,r){return{from:r===0?0:e+1,to:Math.min(e+o,r),...e>0?{previous:Math.max(0,e-o)}:{},...e+o<r?{next:e+o}:{}}}function Xd(e,o,r){return e<r?e:r===0?0:Math.floor((r-1)/o)*o}function po({offset:e,limit:o,total:r,busy:t=!1,onChange:n}){let{from:i,to:s,previous:l,next:p}=Z$(e,o,r),d=Math.max(0,Math.ceil(r/o)-1),c=Math.floor(e/o),m=[...new Set([0,c-1,c,c+1,d])].filter(f=>f>=0&&f<=d);return a`<nav class="flex flex-wrap items-center gap-1" aria-label="Páginas" aria-busy=${t?"true":void 0}>
    <p class="mr-auto text-nota tabular-nums text-suave">${i} a ${s} de ${r.toLocaleString("es-EC")}</p>
    <${_} variant="secondary" size="sm" disabled=${l===void 0} onClick=${()=>n(l??0)}>Anterior<//>
    ${m.map((f,u)=>a`${u&&f-(m[u-1]??0)>1?a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-hidden="true">…</span>`:null}<button
          key=${f}
          type="button"
          class="min-h-7.5 min-w-7.5 px-1.5 border-0 rounded-lg bg-transparent text-nota tabular-nums hover:bg-hundido aria-[current=page]:bg-accion-tenue aria-[current=page]:font-semibold aria-[current=page]:text-accion-2"
          aria-label=${`Página ${f+1}`}
          aria-current=${f===c?"page":void 0}
          onClick=${()=>n(f*o)}
        >
          ${f+1}
        </button>`)}
    <${_} variant="secondary" size="sm" disabled=${p===void 0} onClick=${()=>n(p??e)}>Siguiente<//>
  </nav>`}function Ae({label:e,value:o,hint:r,tone:t="neutral",to:n,icon:i,section:s}){let l=a`${i?a`<span class="grid place-items-center self-start w-9 h-9 rounded-lg bg-accion-tenue text-accion shrink-0 group-[:first-child]/attention-task:bg-s1 group-[:first-child]/attention-task:text-marfil group-[&]/tiles-vivas:[grid-row:span_3_/_span_3]" aria-hidden="true"><${we} name=${i} size=${18} /></span>`:null}<span class="pr-4 text-nota text-suave">${e}</span>
    <span class="text-grande font-bold tabular-nums group-[&]/tile-zero:font-medium group-[&]/tile-zero:text-tenue group-[&]/tiles-vivas:leading-7.5 group-[&]/tiles-vivas:font-normal group-[&]/tiles-vivas:tracking-[var(--tracking-tight)] group-[&]/tiles-vivas:text-[1.5rem]">${typeof o=="number"?o.toLocaleString("es-EC"):o}</span>
    ${r?a`<span class="text-nota text-tenue group-[&]/tiles-vivas:[display:-webkit-box] group-[&]/tiles-vivas:overflow-hidden group-[&]/tiles-vivas:[-webkit-box-orient:vertical] group-[&]/tiles-vivas:[-webkit-line-clamp:2]">${r}</span>`:null}`,c=o===0?t==="warn"?"group/tile-zero relative grid content-start gap-0.5 px-4 py-3 text-tinta no-underline [box-shadow:1px_0_0_var(--linea),_0_1px_0_var(--linea)] [&::after]:absolute [&::after]:top-4 [&::after]:right-4 [&::after]:[content:var(--texto-vacio)] group-[&]/tiles-vivas:gap-x-3 group-[&]/tiles-vivas:gap-y-0 [&::after]:w-2 [&::after]:h-2 group-[&]/tiles-vivas:px-3.5 group-[&]/tiles-vivas:py-3 [&::after]:rounded-full group-[&]/tiles-vivas:border group-[&]/tiles-vivas:rounded-xl group-[&]/tiles-vivas:border-linea/70 group-[&]/tiles-vivas:[a&]:hover:border-marca [&::after]:bg-marca [a&]:hover:bg-hundido group-[&]/tiles-vivas:bg-superficie group-[&]/tiles-vivas:[a&]:hover:bg-superficie [a&]:hover:text-tinta [a&]:transition-colors group-[&]/tiles-vivas:shadow-suave group-[&]/tiles-vivas:[grid-template-columns:auto_minmax(0,_1fr)] group-[&]/tiles-vivas:[a&]:transition-colors":t==="danger"?"group/tile-zero relative grid content-start gap-0.5 px-4 py-3 text-tinta no-underline [box-shadow:1px_0_0_var(--linea),_0_1px_0_var(--linea)] [&::after]:absolute [&::after]:top-4 [&::after]:right-4 [&::after]:[content:var(--texto-vacio)] group-[&]/tiles-vivas:gap-x-3 group-[&]/tiles-vivas:gap-y-0 [&::after]:w-2 [&::after]:h-2 group-[&]/tiles-vivas:px-3.5 group-[&]/tiles-vivas:py-3 [&::after]:rounded-full group-[&]/tiles-vivas:border group-[&]/tiles-vivas:rounded-xl group-[&]/tiles-vivas:border-linea/70 group-[&]/tiles-vivas:[a&]:hover:border-marca [&::after]:bg-error [a&]:hover:bg-hundido group-[&]/tiles-vivas:bg-superficie group-[&]/tiles-vivas:[a&]:hover:bg-superficie [a&]:hover:text-tinta [a&]:transition-colors group-[&]/tiles-vivas:shadow-suave group-[&]/tiles-vivas:[grid-template-columns:auto_minmax(0,_1fr)] group-[&]/tiles-vivas:[a&]:transition-colors":"group/tile-zero relative grid content-start gap-0.5 px-4 py-3 text-tinta no-underline [box-shadow:1px_0_0_var(--linea),_0_1px_0_var(--linea)] group-[&]/tiles-vivas:gap-x-3 group-[&]/tiles-vivas:gap-y-0 group-[&]/tiles-vivas:px-3.5 group-[&]/tiles-vivas:py-3 group-[&]/tiles-vivas:border group-[&]/tiles-vivas:rounded-xl group-[&]/tiles-vivas:border-linea/70 group-[&]/tiles-vivas:[a&]:hover:border-marca [a&]:hover:bg-hundido group-[&]/tiles-vivas:bg-superficie group-[&]/tiles-vivas:[a&]:hover:bg-superficie [a&]:hover:text-tinta [a&]:transition-colors group-[&]/tiles-vivas:shadow-suave group-[&]/tiles-vivas:[grid-template-columns:auto_minmax(0,_1fr)] group-[&]/tiles-vivas:[a&]:transition-colors":t==="warn"?"relative grid content-start gap-0.5 px-4 py-3 text-tinta no-underline [box-shadow:1px_0_0_var(--linea),_0_1px_0_var(--linea)] [&::after]:absolute [&::after]:top-4 [&::after]:right-4 [&::after]:[content:var(--texto-vacio)] group-[&]/tiles-vivas:gap-x-3 group-[&]/tiles-vivas:gap-y-0 [&::after]:w-2 [&::after]:h-2 group-[&]/tiles-vivas:px-3.5 group-[&]/tiles-vivas:py-3 [&::after]:rounded-full group-[&]/tiles-vivas:border group-[&]/tiles-vivas:rounded-xl group-[&]/tiles-vivas:border-linea/70 group-[&]/tiles-vivas:[a&]:hover:border-marca [&::after]:bg-marca [a&]:hover:bg-hundido group-[&]/tiles-vivas:bg-superficie group-[&]/tiles-vivas:[a&]:hover:bg-superficie [a&]:hover:text-tinta [a&]:transition-colors group-[&]/tiles-vivas:shadow-suave group-[&]/tiles-vivas:[grid-template-columns:auto_minmax(0,_1fr)] group-[&]/tiles-vivas:[a&]:transition-colors":t==="danger"?"relative grid content-start gap-0.5 px-4 py-3 text-tinta no-underline [box-shadow:1px_0_0_var(--linea),_0_1px_0_var(--linea)] [&::after]:absolute [&::after]:top-4 [&::after]:right-4 [&::after]:[content:var(--texto-vacio)] group-[&]/tiles-vivas:gap-x-3 group-[&]/tiles-vivas:gap-y-0 [&::after]:w-2 [&::after]:h-2 group-[&]/tiles-vivas:px-3.5 group-[&]/tiles-vivas:py-3 [&::after]:rounded-full group-[&]/tiles-vivas:border group-[&]/tiles-vivas:rounded-xl group-[&]/tiles-vivas:border-linea/70 group-[&]/tiles-vivas:[a&]:hover:border-marca [&::after]:bg-error [a&]:hover:bg-hundido group-[&]/tiles-vivas:bg-superficie group-[&]/tiles-vivas:[a&]:hover:bg-superficie [a&]:hover:text-tinta [a&]:transition-colors group-[&]/tiles-vivas:shadow-suave group-[&]/tiles-vivas:[grid-template-columns:auto_minmax(0,_1fr)] group-[&]/tiles-vivas:[a&]:transition-colors":"relative grid content-start gap-0.5 px-4 py-3 text-tinta no-underline [box-shadow:1px_0_0_var(--linea),_0_1px_0_var(--linea)] group-[&]/tiles-vivas:gap-x-3 group-[&]/tiles-vivas:gap-y-0 group-[&]/tiles-vivas:px-3.5 group-[&]/tiles-vivas:py-3 group-[&]/tiles-vivas:border group-[&]/tiles-vivas:rounded-xl group-[&]/tiles-vivas:border-linea/70 group-[&]/tiles-vivas:[a&]:hover:border-marca [a&]:hover:bg-hundido group-[&]/tiles-vivas:bg-superficie group-[&]/tiles-vivas:[a&]:hover:bg-superficie [a&]:hover:text-tinta [a&]:transition-colors group-[&]/tiles-vivas:shadow-suave group-[&]/tiles-vivas:[grid-template-columns:auto_minmax(0,_1fr)] group-[&]/tiles-vivas:[a&]:transition-colors";return n?a`<a class=${c} data-seccion=${s} href=${Ve} onClick=${Je(n)}>${l}</a>`:a`<div class=${c} data-seccion=${s}>${l}</div>`}function Jd(e){let o=e.saltadas??[];return o.length?`; ${W(o.length,"línea ilegible","líneas ilegibles")} (${o.join(", ")})`:""}function Zd(e){return`; ${e.con_clave_desde?`con clave desde ${e.con_clave_desde}`:"todavía sin clave"}; ${W(e.anclas??0,"ancla diaria","anclas diarias")}`}function ev(e){return/^(\d{4}-\d{2})\.jsonl:/.exec(e??"")?.[1]}function ov(e){return e.ok?a`<${Ae}
      label="Cadena de auditoría"
      value="Íntegra"
      tone=${e.saltadas?.length?"warn":"ok"}
      hint=${`${W(e.records,"registro verificado","registros verificados")}${Zd(e)}${Jd(e)}`}
    />`:a`<${Ae}
    label="Cadena de auditoría"
    value="Rota"
    tone="danger"
    hint=${`Se rompe en ${e.brokenAt}${e.motivo?` (${e.motivo})`:""}, después de ${W(e.records,"registro íntegro","registros íntegros")}${Zd(e)}${Jd(e)}`}
  />`}function ep({result:e,error:o,checking:r,onVerify:t,onExportBroken:n,exporting:i=!1}){let s=a`<${H} label="Verificando la cadena" />`;e?s=ov(e):o&&(s=a`<${P} ...${o} />`);let l=e&&!e.ok?ev(e.brokenAt):void 0;return a`<section class="grid items-start gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template:'text'_'state'_/_1fr] group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[44rem]:[grid-template:'state_text'_/_minmax(11rem,_14rem)_1fr]" aria-labelledby="auditoria-cadena">
    <div class="group/stack grid gap-2.5 text-nota [grid-area:text] [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
      <${D} level=${2} id="auditoria-cadena">Integridad<//>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
        Cada registro guarda la huella del anterior, firmada con una clave del servidor, y una vez por día se anota la última en un ancla que viaja en el respaldo:
        si alguien edita o borra una línea, o corta el final, la cadena se rompe en ese punto. Es la misma comprobación que <code>kb auditoria verificar</code>.
      </p>
      ${l&&n?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">La cadena rota no se repara: se conserva tal como está. Exporte el mes donde se rompe para investigarlo.</p>`:null}
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${_} variant="secondary" busy=${r} onClick=${t}>Verificar de nuevo<//>
        ${l&&n?a`<${_} variant="secondary" busy=${i} onClick=${()=>n(l)}>Exportar el tramo afectado<//>`:null}
      </div>
    </div>
    <div class="[grid-area:state]">${s}</div>
  </section>`}var da={user:"",tool:"",result:"",client:"",request_id:"",entrada:"",direccion:"",desde:"",hasta:""},rv=[["usuario","user"],["entrada","entrada"],["direccion","direccion"],["desde","desde"],["hasta","hasta"]],tv=/^\d{4}-\d{2}-\d{2}$/,av=/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;function Rr(e,o){return o?e?.find(r=>r.nombre===o)?.etiqueta??o:"—"}function fi(e){return[{value:"",label:"Todos"},...(e??[]).map(o=>({value:o.nombre,label:o.etiqueta}))]}function op(e){let o={...da,request_id:gi(e.referencia??"")??""};for(let[r,t]of rv)e[r]&&(o[t]=e[r]);return o}function pa(e){return`/auditoria?${new URLSearchParams(Object.entries(e).filter(([,r])=>r))}`}function lt(e){return[e.request_id,e.entrada,e.desde,e.hasta].some(o=>o.trim()!=="")}function gi(e){return e.trim()?av.exec(e)?.[0].toLowerCase():""}function ca(e){return Object.values(e).some(o=>o!=="")}function rp(e,o,r={}){let t=new URLSearchParams;lt(o)||t.set("month",e);for(let[n,i]of Object.entries(r))t.set(n,i);for(let[n,i]of Object.entries(o)){let s=i.trim();!s||(n==="desde"||n==="hasta")&&!tv.test(s)||t.set(n,s)}return t}function tp(e,o,r){return`/audit/events?${rp(e,o,{limit:String(50),...r?{cursor:String(r)}:{}})}`}function bi(e,o,r="jsonl"){return`/audit/export?${rp(e,o,r==="csv"?{formato:"csv"}:{})}`}function ap(e){let[o,r]=e.split("-").map(Number);if(!o||!r)return;let t=new Date(Date.UTC(o,r-1,1)),n=new Date(Date.UTC(o,r,1));return t.getTimezoneOffset()===0&&n.getTimezoneOffset()===0?void 0:{from:t.toISOString(),to:n.toISOString()}}function De({id:e}){return a`<a class="whitespace-nowrap" href=${Ve} onClick=${Je(`/entradas/${e}`)}><code>${e}</code></a>`}var nv="[grid-template-columns:minmax(6.5rem,_max-content)_minmax(0,_1fr)]",iv="[grid-template-columns:minmax(6.5rem,_1fr)_auto]";function fe({items:e,figures:o=!1}){return a`<dl class=${`grid gap-x-5 gap-y-1.5 m-0 ${o?iv:nv} [&_dd]:m-0 [&_dd]:wrap-anywhere [&_dt]:text-suave group-[&]/dashboard-side:text-nota [&_dd:has(>_ol)]:[grid-column:1_/_-1] group-[&]/grid:[&:has(>_dd_>_ol)]:[grid-template-columns:minmax(0,_1fr)_max-content]`}>
    ${e.map((r,t)=>[a`<dt key=${`${t}:label`}>${r.label}</dt>`,a`<dd key=${`${t}:value`}>${r.value}</dd>`])}
  </dl>`}var sv=new Set(["servidor","desconocido",""]),np=e=>e==null||e===""?"—":String(e);function ip({record:e,catalog:o,onClose:r}){let t=[{label:"Fecha y hora",value:Er(e.ts)},{label:"Usuario",value:sv.has(e.user)?np(e.user):a`<${Q} to=${`/usuarios/${encodeURIComponent(e.user)}`}>${e.user}<//> (${np(e.role)})`},{label:"Operación",value:a`${Rr(o?.operaciones,e.tool)} <code>${e.tool}</code>`},{label:"Resultado",value:e.result==="ok"?a`<${Z} tone="ok">Correcto<//>`:a`<${Z} tone="danger">Error<//> ${e.code?a`<code>${e.code}</code>`:null}`},{label:"Canal",value:Rr(o?.canales,e.client)},{label:"Dirección de origen",value:e.address?a`<code>${e.address}</code>`:"sin dirección (consola, servidor o registro anterior)"},{label:"Entradas",value:e.ids.length?a`<span class="flex flex-wrap gap-x-2 gap-y-1">${e.ids.map(n=>a`<${De} key=${n} id=${n} />`)}</span>`:"—"},{label:"Commit del vault",value:e.commit?a`<code>${e.commit}</code>`:"—"},{label:"Versión que servía",value:e.served?a`<code>${e.served}</code>`:"—"},{label:"Referencia",value:e.request_id?a`<code>${e.request_id}</code>`:"—"},...e.confirmada?[{label:"Sesión",value:"confirmada con el segundo factor"}]:[],...e.veredicto?[{label:"Veredicto",value:e.veredicto}]:[],...e.counts?[{label:"Cantidades",value:Object.entries(e.counts).map(([n,i])=>`${n}: ${i}`).join(", ")}]:[],...e.cambios?[{label:"Cambios",value:a`<ul>
              ${e.cambios.map(n=>a`<li key=${n.clave}><code>${n.clave}</code>: ${JSON.stringify(n.antes)} → ${JSON.stringify(n.despues)}</li>`)}
            </ul>`}]:[],{label:"Huella",value:a`<code>${e.hash}</code> ${e.v===2?"(con clave)":"(SHA-256, sin clave)"}`},{label:"Huella anterior",value:a`<code>${e.prev}</code>`}];return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="auditoria-detalle">
    <${D} level=${3} id="auditoria-detalle">Registro del ${Er(e.ts)}<//>
    <${fe} items=${t} />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} variant="secondary" onClick=${r}>Cerrar<//></div>
  </section>`}function lv(e,o){return(r,t)=>{let[n,i]=[e(r),e(t)],s=typeof n=="string"?n.localeCompare(String(i),"es",{numeric:!0}):n-Number(i);return o?-s:s}}function sp(e){return[e.nowrap?"whitespace-nowrap":"",e.numeric?"[&&]:group-[&]/table:tabular-nums [&&]:group-[&]/table:text-end @max-[34rem]:group-[&]/table-fichas:text-start":""].filter(Boolean).join(" ")||void 0}function lp({caption:e,columns:o,rows:r,rowKey:t,empty:n,order:i={key:""},onOrder:s}){if(!r.length)return a`<${Re} title=${n} />`;let l=c=>!!(c.sort&&s),p=c=>l(c)?a`<button type="button" class="inline-flex items-center gap-1 -mx-1 px-1 py-0.5 border-0 [border-radius:0.25rem] bg-transparent font-semibold text-inherit hover:text-tinta in-[th[aria-sort=ascending]]:text-tinta in-[th[aria-sort=descending]]:text-tinta [&_svg]:transition-[transform,_opacity] [&_svg]:opacity-0 [&:hover_svg]:opacity-50 in-[th[aria-sort=ascending]]:[&_svg]:[rotate:180deg] in-[th[aria-sort=ascending]]:[&_svg]:opacity-100 in-[th[aria-sort=descending]]:[&_svg]:opacity-100" onClick=${()=>s?.({key:c.key,down:i.key===c.key&&!i.down})}>${c.label}<${we} name="abajo" size=${12} /></button>`:c.label,d=c=>l(c)?i.key===c.key?i.down?"descending":"ascending":"none":void 0;return a`<div class="relative overflow-x-auto border rounded-xl border-linea/70 [background:linear-gradient(to_right,_var(--superficie)_30%,_transparent)_left_/_2.5rem_100%_no-repeat_local,_linear-gradient(to_left,_var(--superficie)_30%,_transparent)_right_/_2.5rem_100%_no-repeat_local,_radial-gradient(farthest-side_at_0_50%,_var(--tinta),_transparent)_left_/_0.7rem_100%_no-repeat_scroll,_radial-gradient(farthest-side_at_100%_50%,_var(--tinta),_transparent)_right_/_0.7rem_100%_no-repeat_scroll,_var(--superficie)] shadow-suave group-[&]/listing:border-0 group-[&]/listing:border-t group-[&]/listing:rounded-none group-[&]/listing:border-linea supports-[color:color-mix(in_lab,_red,_red)]:[background:linear-gradient(to_right,_var(--superficie)_30%,_transparent)_left_/_2.5rem_100%_no-repeat_local,_linear-gradient(to_left,_var(--superficie)_30%,_transparent)_right_/_2.5rem_100%_no-repeat_local,_radial-gradient(farthest-side_at_0_50%,_color-mix(in_srgb,_var(--tinta)_20%,_transparent),_transparent)_left_/_0.7rem_100%_no-repeat_scroll,_radial-gradient(farthest-side_at_100%_50%,_color-mix(in_srgb,_var(--tinta)_20%,_transparent),_transparent)_right_/_0.7rem_100%_no-repeat_scroll,_var(--superficie)] group-[&]/listing:shadow-none group-[[aria-busy=true]]/results:[cursor:progress] group-[[aria-busy=true]]/results:opacity-60" role="region" aria-label=${e} tabindex="0">
    <table class="group/table-fichas group/table w-full border-collapse @max-[34rem]:[&_thead]:hidden @max-[34rem]:block @max-[34rem]:[&_tbody]:block @max-[34rem]:[&_tr]:grid @max-[34rem]:[&_tr]:gap-1 @max-[34rem]:[&_td]:flex @max-[34rem]:[&_td]:items-baseline @max-[34rem]:[&_td]:gap-2 @max-[34rem]:[&_td:not(:first-child)::before]:[content:attr(data-rotulo)] @max-[34rem]:[&_td]:h-auto @max-[34rem]:[&_td:not(:first-child)::before]:w-28 [&_td]:h-11 @max-[34rem]:[&_tr]:px-3 @max-[34rem]:[&_tr]:py-2.5 @max-[34rem]:[&_td]:p-0 [&_th]:px-2.5 [&_th]:first:pl-3.5 [&_th]:last:pr-3.5 [&_td]:px-2.5 [&_td]:first:pl-3.5 [&_td]:last:pr-3.5 [&_th]:py-2 [&_td]:py-1.5 @max-[34rem]:[&_tr]:border-b @max-[34rem]:[&_tr]:border-linea @max-[34rem]:[&_tr]:last:border-0 @max-[34rem]:[&_td]:border-0 [&_th]:border-b [&_th]:border-linea [&_td]:border-b [&_td]:border-linea [&_tbody_tr:last-child_td]:border-b-0 [&_th]:bg-hundido [&_tbody_tr]:hover:bg-accion-tenue/55 @max-[34rem]:[&_td]:whitespace-normal @max-[34rem]:[&_td:not(:first-child)::before]:text-nota @max-[34rem]:[&_td:not(:first-child)::before]:text-tenue [&_th]:text-left [&_td]:text-left [&_th]:text-nota [&_th]:font-semibold [&_th]:whitespace-nowrap [&_th]:text-suave @max-[34rem]:[&_td:not(:first-child)::before]:shrink-0 [&_th]:align-middle [&_td]:align-middle [&_tbody_tr]:transition-colors">
      <caption class="sr-only">${e}</caption>
      <thead>
        <tr>
          ${o.map(c=>a`<th key=${c.key} scope="col" class=${sp(c)} aria-sort=${d(c)}>${p(c)}</th>`)}
        </tr>
      </thead>
      <tbody>
        ${r.map(c=>a`<tr key=${t(c)}>
            ${o.map(m=>a`<td key=${m.key} class=${sp(m)} data-rotulo=${m.label}>${m.render(c)}</td>`)}
          </tr>`)}
      </tbody>
    </table>
  </div>`}function dv({rows:e,pageSize:o,start:r,...t}){let[n,i]=v(r??{key:""}),[s,l]=v(0);K(()=>l(0),[e.length,n.key,n.down]);let p=t.columns.find(f=>f.key===n.key)?.sort,d=p?[...e].sort(lv(p,!!n.down)):e,c=s<e.length?s:0,m=o?d.slice(c,c+o):d;return a`<${lp} ...${t} rows=${m} order=${n} onOrder=${i} />
    ${o&&e.length>o?a`<div class="px-4 py-2 border-t border-linea text-nota text-suave"><${po} offset=${c} limit=${o} total=${e.length} onChange=${l} /></div>`:null}`}function ce(e){return e.pageSize||e.columns.some(o=>o.sort)?a`<${dv} ...${e} />`:lp(e)}function pv(e,o){return[{key:"ts",label:"Fecha y hora",nowrap:!0,render:r=>Er(r.ts)},{key:"user",label:"Usuario",nowrap:!0,render:r=>r.user},{key:"tool",label:"Operación",render:r=>a`<span title=${r.tool}>${Rr(e?.operaciones,r.tool)}</span>`},{key:"ids",label:"Entradas",render:r=>r.ids.length?a`<span class="flex flex-wrap gap-x-2 gap-y-1">${r.ids.map(t=>a`<${De} key=${t} id=${t} />`)}</span>`:"—"},{key:"result",label:"Resultado",nowrap:!0,render:r=>r.result==="ok"?a`<${Z} tone="ok">Correcto<//>`:a`<${Z} tone="danger">Error<//> ${r.code?a`<code>${r.code}</code>`:null}`},{key:"address",label:"Dirección",nowrap:!0,render:r=>r.address?a`<code>${r.address}</code>`:"—"},{key:"client",label:"Canal",nowrap:!0,render:r=>Rr(e?.canales,r.client)},{key:"request",label:"Referencia",render:r=>r.request_id?a`<code class="inline-block min-w-36 wrap-anywhere">${r.request_id}</code>`:"—"},{key:"open",label:"Registro",nowrap:!0,render:r=>a`<${_} variant="secondary" onClick=${()=>o(r)}>Ver<span class="sr-only"> el registro de ${Er(r.ts)}</span><//>`}]}function dp({records:e,catalog:o,onOpen:r}){return a`<${ce}
    caption="Registros de auditoría"
    columns=${pv(o,r)}
    rows=${e}
    rowKey=${t=>t.hash}
    empty="No hay registros con esos filtros."
  />`}function te(e){let[o,r]=v(!1);return{busy:o,run:async(...n)=>{r(!0);try{return await e(...n)}catch(i){let{title:s,detail:l,requestId:p}=Ce(i);V({kind:"error",title:s,detail:l,reference:p});return}finally{r(!1)}}}}var cv={"/":["Empiece por «Requiere su atención»: cada fila dice qué espera y su botón lleva a la página donde se resuelve.","«Todo en orden» junta las comprobaciones que están en cero: ahí no hay nada que hacer.","Si editó notas en el servidor con Obsidian, «Sincronizar» las confirma sin esperar el período de calma.","El estado se renueva solo cada minuto; «Actualizar» lo pide de nuevo junto con el informe de salud.","Al pie, una línea dice desde cuándo corre el servidor y con qué código; su vault y su mantenimiento están en Sistema → Servidor."],"/proyectos":["Use las pestañas para ver todos los proyectos, los que tienen entradas por verificar o los que están al día.","Abra un proyecto para ver sus módulos, sus repositorios, su base de datos, sus grafos y sus contratos.","«Nuevo proyecto» registra un sistema que todavía no está en la base, con su código y sus repositorios."],"/documentos":["Filtre por proyecto y módulo, o busque por el título del documento.","Abra un documento para leer su resumen, ver sus versiones y descargar el archivo.","«Registrar documento» sube un archivo nuevo; una versión nueva se sube desde la página del documento."],"/entradas":["Escriba en el buscador para ordenar por relevancia, o filtre por proyecto, tipo y estado; «Más filtros» tiene el módulo, la familia, la verificación, la etiqueta, la fecha y el orden.","Abra una entrada para leerla, editar sus campos o sus secciones, o proponer un cambio sensible.","«Nueva entrada» registra un fix, una funcionalidad, una decisión o un conocimiento; «Eliminadas» muestra la papelera."],"/propuestas":["Abra una propuesta para ver qué cambia en la entrada: lo que se quita y lo que se agrega.","«Aprobar» aplica el cambio sobre la versión actual de la entrada; «Rechazar» lo descarta con un comentario.","Nadie decide su propia propuesta: la revisa otra persona con rol de revisor o de administrador."],"/verificacion":["En «Conocimiento», abra cada entrada y compárela con el código, el commit o el documento; el veredicto se da en su página, con una nota de lo que comprobó.","En «Catálogo», abra la muestra de cada grupo y, si está bien, acepte el grupo entero.","En «Para revisar de nuevo», confirme que lo verificado hace 180 días sigue vigente, o devuélvalo a su autor.","Quien escribió una entrada o la editó por última vez no la verifica: puede devolverla, y la verifica otro revisor."],"/usuarios":["El lector consulta; el contribuidor registra y propone; el revisor verifica y aprueba; el administrador gestiona todo.","Abra un usuario para cambiar su rol o sus proyectos, renovar su token o revocarlo.","«Nuevo usuario» entrega un enlace para que la persona elija su contraseña; lo que se entrega se muestra una sola vez."],"/auditoria":["Arriba está la integridad del registro: si la cadena está rota, dice dónde y permite exportar el tramo afectado.","Elija el mes y filtre por fechas, usuario, operación, canal, entrada o dirección de origen; «Ver» abre un registro completo.","«Referencia» busca en todos los meses el código que muestra un aviso de error; «Exportar» baja lo filtrado en JSONL o en CSV."],"/salud":["Arriba, el resumen del informe y la fecha en que se hizo; debajo, solo las comprobaciones que encontraron algo, y al final, en «Todo en orden», las que están en cero.","Cada hallazgo trae su acción ahí mismo: corregir una nota, conservar un ID, registrar un adjunto, relacionar dos entradas que se parecen o liberar el vault.","«Revisar de nuevo» rehace el informe al momento; si no, se rehace solo cuando cambia el vault."],"/grafos":["En «Grafos», cada repositorio activo muestra su grafo de código, con la rama, el commit y los días que tiene.","«Constructor» dice si el proceso que arma los grafos está encendido, su último informe y sus trabajos.","En «Credenciales» se cargan las credenciales de GitLab; un repositorio nuevo se agrega desde su proyecto, con «Configurar paso a paso»."],"/indicadores":["Arriba, cómo está la base hoy: las colas y su espera, lo verificado, lo leído y quién tiene el kit al día.","Debajo, semana por semana: quién escribe y quién lee, los veredictos y su ritmo, y lo que reportan quienes consultan.","Filtre por proyecto o por fechas; el administrador arma desde aquí el «Informe del mes»."],"/servidor":["«Estado» dice cómo corre el servidor y permite reiniciarlo, confirmar ya las ediciones del vault («Sincronizar»), volver a leerlo («Recargar») y cambiar los secretos con que arranca.","«Configuración» cambia las claves del servidor; las que se aplican al reiniciar lo dicen al guardarlas.","«Respaldo» programa la copia diaria, la hace al momento y prueba que se pueda restaurar."]};function Fe(e){return cv[e]}var uv=[{value:"",label:"Todos"},{value:"ok",label:"Correctos"},{value:"error",label:"Con error"}],mv="Pegue la referencia como aparece en la tabla o en el aviso del error: 36 caracteres con guiones.",fv="«Desde» es posterior a «Hasta».";function cp({params:e}){let o=O("/audit/months"),r=O("/audit/verify"),t=O("/audit/operations"),[n,i]=v(""),[s,l]=v(()=>op(e)),[p,d]=v(s),[c,m]=v(""),[f,u]=v(""),[$,b]=v(0),[g,x]=v(null),h=n||o.data?.[0]||"",y=O(h?tp(h,p,$):null),T=te(async U=>{let L=await N.download(bi(h,p,U));cr(L.blob,st(L.disposition))}),w=te(async U=>{let L=await N.download(bi(U,da));cr(L.blob,st(L.disposition))}),E=U=>{let L=gi(U.request_id),G=U.desde!==""&&U.hasta!==""&&U.desde>U.hasta;if(m(L===void 0?mv:""),u(G?fv:""),L===void 0||G)return l(U),!1;let S={...U,request_id:L,entrada:U.entrada.trim().toUpperCase(),direccion:U.direccion.trim()};return l(S),d(S),b(0),x(null),!0},j=U=>{U.preventDefault(),E(s)&&y.reload()},R=o.loading?a`<${H} label="Cargando los meses" />`:null;if(o.data&&!o.data.length)R=a`<${Re} title="Todavía no hay registros de auditoría." />`;else if(o.data){let U=lt(p),L=U?void 0:ap(h),G=y.data?.meses??[],S=y.data?.total??0,C=ca(p)?W(S,"registro","registros"):"el mes";R=a`<form class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="search" aria-label="Filtrar los registros" onSubmit=${j}>
        <${k} id="auditoria-mes" label="Mes" hint=${lt(s)?"Con referencia, entrada o fechas se busca en todos los meses.":void 0}>
          <${F}
            id="auditoria-mes"
            value=${h}
            onChange=${B=>{i(B),b(0),x(null)}}
            options=${o.data.map(B=>({value:B,label:Jn(B)}))}
            disabled=${lt(s)}
          />
        <//>
        <${k} id="auditoria-desde" label="Desde">
          <${q} id="auditoria-desde" type="date" value=${s.desde} onInput=${B=>E({...s,desde:B})} />
        <//>
        <${k} id="auditoria-hasta" label="Hasta" error=${f}>
          <${q}
            id="auditoria-hasta"
            type="date"
            value=${s.hasta}
            onInput=${B=>E({...s,hasta:B})}
            invalid=${f!==""}
            describedBy=${f?"auditoria-hasta-error":void 0}
          />
        <//>
        <${k} id="auditoria-operacion" label="Operación">
          <${F}
            id="auditoria-operacion"
            value=${s.tool}
            onChange=${B=>E({...s,tool:B})}
            options=${fi(t.data?.operaciones)}
          />
        <//>
        <${k} id="auditoria-canal" label="Canal">
          <${F}
            id="auditoria-canal"
            value=${s.client}
            onChange=${B=>E({...s,client:B})}
            options=${fi(t.data?.canales)}
          />
        <//>
        <${k} id="auditoria-resultado" label="Resultado">
          <${F} id="auditoria-resultado" value=${s.result} onChange=${B=>E({...s,result:B})} options=${uv} />
        <//>
        <${k} id="auditoria-usuario" label="Usuario">
          <${q}
            id="auditoria-usuario"
            value=${s.user}
            onInput=${B=>l({...s,user:B.toLowerCase()})}
            placeholder="jperez"
            maxLength=${40}
            describedBy="auditoria-nota"
            autocomplete="off"
          />
        <//>
        <${k} id="auditoria-entrada" label="Entrada" hint="Su ID, o USR- y el usuario.">
          <${q}
            id="auditoria-entrada"
            value=${s.entrada}
            onInput=${B=>l({...s,entrada:B})}
            placeholder="FIX-MV3-20261124-ABCD"
            maxLength=${80}
            describedBy="auditoria-entrada-hint auditoria-nota"
            autocomplete="off"
          />
        <//>
        <${k} id="auditoria-direccion" label="Dirección de origen">
          <${q}
            id="auditoria-direccion"
            value=${s.direccion}
            onInput=${B=>l({...s,direccion:B})}
            placeholder="10.0.0.25"
            maxLength=${45}
            describedBy="auditoria-nota"
            autocomplete="off"
          />
        <//>
        <${k} id="auditoria-referencia" label="Referencia" hint="Se busca en todos los meses." error=${c} wide>
          <${q}
            id="auditoria-referencia"
            value=${s.request_id}
            onInput=${B=>l({...s,request_id:B})}
            maxLength=${120}
            invalid=${c!==""}
            describedBy=${c?"auditoria-referencia-hint auditoria-referencia-error":"auditoria-referencia-hint"}
            autocomplete="off"
          />
        <//>
        <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${_} type="submit">Filtrar<//>
          <${_} variant="secondary" disabled=${!ca(p)&&!ca(s)} onClick=${()=>E(da)}>Quitar los filtros<//>
        </div>
      </form>
      <p id="auditoria-nota" class="text-suave text-nota group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
        El usuario, la entrada, la dirección y la referencia se buscan por su valor exacto, como aparecen en el registro. La dirección se guarda en cada pedido
        desde el panel, la API y el MCP; los registros anteriores la tienen solo en los ingresos y los tokens rechazados.
        ${L?` Este mes va del ${Y(L.from)} al ${Y(L.to)}, hora local: la auditoría cuenta los meses en UTC.`:""}
        ${U&&G.length?` Se encontraron registros en ${G.map(Jn).join(", ")}.`:""}
      </p>
      ${y.error?a`<${P} ...${y.error} onRetry=${y.reload} />`:null}
      ${y.data&&S>0?a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
              <${_} variant="secondary" busy=${T.busy} onClick=${()=>T.run("jsonl")}>Exportar ${C} (JSONL)<//>
              <${_} variant="secondary" busy=${T.busy} onClick=${()=>T.run("csv")}>Exportar ${C} (CSV)<//>
            </div>`:null}
      ${g?a`<${ip} record=${g} catalog=${t.data??void 0} onClose=${()=>x(null)} />`:null}
      ${y.data?a`<${dp} records=${y.data.registros} catalog=${t.data??void 0} onOpen=${x} />
              ${S>50?a`<${po} offset=${$} limit=${50} total=${S} busy=${y.loading} onChange=${b} />`:null}`:y.loading?a`<${H} label="Cargando los registros" />`:null}`}return a`<${J}
    help=${Fe("/auditoria")} title="Auditoría">
    <${ep}
      result=${r.data}
      error=${r.error}
      checking=${r.loading}
      onVerify=${r.reload}
      onExportBroken=${w.run}
      exporting=${w.busy}
    />
    <section class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="auditoria-registros">
      <${D} level=${2} id="auditoria-registros">Registros<//>
      ${o.error?a`<${P} ...${o.error} onRetry=${o.reload} />`:null}
      ${t.error?a`<${P} ...${t.error} onRetry=${t.reload} />`:null}
      ${R}
    </section>
  <//>`}var up=["[--orden:0]","[--orden:1]","[--orden:2]","[--orden:3]","[--orden:4]","[--orden:5]","[--orden:6]","[--orden:7]","[--orden:8]","[--orden:9]","[--orden:10]","[--orden:11]","[--orden:12]","[--orden:13]","[--orden:14]","[--orden:15]"],gv=["h-[0%]","h-[1%]","h-[2%]","h-[3%]","h-[4%]","h-[5%]","h-[6%]","h-[7%]","h-[8%]","h-[9%]","h-[10%]","h-[11%]","h-[12%]","h-[13%]","h-[14%]","h-[15%]","h-[16%]","h-[17%]","h-[18%]","h-[19%]","h-[20%]","h-[21%]","h-[22%]","h-[23%]","h-[24%]","h-[25%]","h-[26%]","h-[27%]","h-[28%]","h-[29%]","h-[30%]","h-[31%]","h-[32%]","h-[33%]","h-[34%]","h-[35%]","h-[36%]","h-[37%]","h-[38%]","h-[39%]","h-[40%]","h-[41%]","h-[42%]","h-[43%]","h-[44%]","h-[45%]","h-[46%]","h-[47%]","h-[48%]","h-[49%]","h-[50%]","h-[51%]","h-[52%]","h-[53%]","h-[54%]","h-[55%]","h-[56%]","h-[57%]","h-[58%]","h-[59%]","h-[60%]","h-[61%]","h-[62%]","h-[63%]","h-[64%]","h-[65%]","h-[66%]","h-[67%]","h-[68%]","h-[69%]","h-[70%]","h-[71%]","h-[72%]","h-[73%]","h-[74%]","h-[75%]","h-[76%]","h-[77%]","h-[78%]","h-[79%]","h-[80%]","h-[81%]","h-[82%]","h-[83%]","h-[84%]","h-[85%]","h-[86%]","h-[87%]","h-[88%]","h-[89%]","h-[90%]","h-[91%]","h-[92%]","h-[93%]","h-[94%]","h-[95%]","h-[96%]","h-[97%]","h-[98%]","h-[99%]","h-[100%]"];function ua(e){return up[Math.min(Math.max(0,e),up.length-1)]??"[--orden:0]"}function mp(e){return gv[Math.min(Math.max(0,Math.round(e)),100)]??"h-[0%]"}function ma({label:e,series:o,rows:r}){let t=Math.max(1,...r.flatMap(i=>i.values)),n=r.map(i=>`${i.label}, ${i.values.map((s,l)=>`${s} ${o[l]?.name.toLowerCase()}`).join(" y ")}`).join("; ");return a`<div class="grid items-end gap-2 h-36 pt-4 [grid-auto-columns:minmax(0,_1fr)] [grid-auto-flow:column]" role="img" aria-label=${`${e}: ${n}`}>
      ${r.map((i,s)=>a`<div key=${i.key} class=${`grid gap-1.5 h-full text-center [grid-template-rows:1fr_auto] ${ua(s)}`}>
          <div class="flex items-end justify-center gap-1 border-b border-linea">
            ${i.values.map((l,p)=>a`<span key=${p} class=${`relative w-full max-w-4.5 [border-top-left-radius:var(--radius-xs)] [border-top-right-radius:var(--radius-xs)] [transform-origin:bottom] animate-[crece_0.6s_calc(var(--orden)_*_45ms)_var(--ease-suave)_both] [&_b]:absolute [&_b]:[inset-inline:0px] [&_b]:-top-4 [&_b]:font-semibold [&_b]:text-[0.6875rem] [&_b]:text-suave ${mp(Math.max(3,l/t*100))} ${o[p]?.color??"bg-tenue"}`}><b>${l}</b></span>`)}
          </div>
          <span class="text-[0.6875rem] text-tenue">${i.label}</span>
        </div>`)}
    </div>
    <p class="flex flex-wrap gap-4 text-nota text-suave [&_span]:inline-flex [&_span]:items-center [&_span]:gap-1.5 [&_i]:w-2.5 [&_i]:h-2.5 [&_i]:rounded-full">${o.map(i=>a`<span key=${i.name}><i class=${i.color}></i>${i.name}</span>`)}</p>`}function fa({part:e,total:o,label:r,detail:t,color:n="var(--accion)",size:i=96}){let s=o?Math.round(e/o*100):0;return a`<div class="flex items-center gap-3.5 [&_p]:mt-0.5 [&_p]:text-nota [&_svg]:shrink-0">
    <svg width=${i} height=${i} viewBox="0 0 100 100" role="img" aria-label=${`${r}: ${s} %`}>
      <circle cx="50" cy="50" r="41" fill="none" stroke="var(--accion-tenue)" stroke-width="8" />
      <circle class="animate-[dibuja_1s_0.1s_var(--ease-suave)_both]" cx="50" cy="50" r="41" fill="none" stroke=${n} stroke-width="8" stroke-linecap="round" pathLength="100" stroke-dasharray=${`${s} 100`} transform="rotate(-90 50 50)" />
      <text x="50" y="57.5" text-anchor="middle" font-size="21" font-weight="500" fill="var(--tinta)">${s}%</text>
    </svg>
    <div><b>${r}</b>${t?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${t}</p>`:null}</div>
  </div>`}function fp({report:e,toServer:o}){let r=Pl(e.codigo);return a`<p class="text-nota text-suave">
    Servidor en marcha desde el ${Y(e.iniciado)}${r==="—"?"":`, con ${r}`}.
    ${o?a`<${Q} to="/servidor">Ver el servidor<//>`:null}
  </p>`}var bv=14,$v=864e5,vv={activo:{tone:"ok",label:"Activo"},"por-vencer":{tone:"warn",label:"Vence pronto"},vencido:{tone:"danger",label:"Vencido"},revocado:{tone:"neutral",label:"Revocado"}};function hv(e,o){if(!e.active)return"revocado";let r=Date.parse(e.expires)-o;return r<=0?"vencido":r<=bv*$v?"por-vencer":"activo"}function Xo({user:e,now:o=Date.now()}){let{tone:r,label:t}=vv[hv(e,o)];return a`<${Z} tone=${r} dot>${t}<//>`}function gp({tokens:e}){return a`<ul class="grid gap-1 p-0 list-none">
    ${e.map(o=>a`<li key=${o.user}>
        <${Q} to=${`/usuarios/${o.user}`}>${o.user}<//> · ${o.name} · vence el ${Y(o.expires)} <${Xo} user=${{active:!0,expires:o.expires}} />
      </li>`)}
  </ul>`}function bp({files:e}){return a`<ul class="grid gap-1 p-0 list-none">
    ${e.map(o=>a`<li key=${o}><code class="wrap-anywhere">${o}</code></li>`)}
  </ul>`}function _v(e){let o=`${e.count} `;return e.text.startsWith(o)?{count:String(e.count),rest:e.text.slice(o.length)}:{rest:e.text}}var $p={vault:["salud","salud"],conocimiento:["verificacion","verificacion"],revision:["reloj","verificacion"],catalogo:["caja","proyectos"],propuestas:["propuestas","propuestas"],fuera_de_rama:["grafos","grafos"],sin_evidencia:["ojo","salud"],sin_verificar:["reloj","verificacion"],estancados:["reloj","documentos"],parecidas:["gemelas","entradas"],tokens:["llave","usuarios"],archivos:["servidor","servidor"],kit:["usuarios","usuarios"],grafos:["grafos","grafos"]};function yv(e){let{count:o,rest:r}=_v(e);return o?a`<span class="flex-none text-destacado font-bold tabular-nums text-end [min-width:2ch] group-[:first-child]/attention-task:text-grande">${o}</span> <span>${r}</span>`:r}function vp({tasks:e,tokens:o,files:r,syncing:t,onSync:n}){return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="inicio-atencion">
    <${D} level=${2} id="inicio-atencion">Requiere su atención<//>
    ${e.length?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${W(e.length,"tarea espera","tareas esperan")}: empiece por la de arriba.</p>
            <ol class="grid p-0 list-none">
              ${e.map((i,s)=>a`<li key=${i.key} class=${`group/attention-task py-1.5 border-t border-linea animate-[llega_0.35s_calc(var(--orden,_0)_*_40ms)_var(--ease-suave)_both] first:mb-1 first:px-3 first:py-3 [&:not(:first-child)]:px-3 first:border-0 first:rounded-lg [&:nth-child(2)]:border-0 first:[background:linear-gradient(100deg,_var(--accion-tenue),_var(--superficie)_60%,_var(--compa))] ${ua(s)}`} data-seccion=${$p[i.key]?.[1]??"salud"}>
                  <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                    <span class="grid place-items-center self-start w-9 h-9 rounded-lg bg-accion-tenue text-accion shrink-0 group-[:first-child]/attention-task:bg-s1 group-[:first-child]/attention-task:text-marfil group-[&]/tiles-vivas:[grid-row:span_3_/_span_3]" aria-hidden="true"><${we} name=${$p[i.key]?.[0]??"salud"} size=${17} /></span>
                    <span class="flex [flex:1_1_14rem] items-baseline gap-3 min-w-0 group-[:first-child]/attention-task:font-semibold">${yv(i)}</span>
                    ${i.to?a`<${Q} to=${i.to} variant=${s?"secondary":"primary"}>${i.action}<//>`:n?a`<${_} variant="secondary" busy=${t} onClick=${n}>${i.action}<//>`:null}
                  </div>
                  ${i.key==="tokens"&&o.length?a`<details class="mt-1.5 text-nota [&>summary]:w-fit [&>summary]:text-accion"><summary>Ver cuáles</summary><${gp} tokens=${o} /></details>`:null}
                  ${i.key==="archivos"&&r.length?a`<details class="mt-1.5 text-nota [&>summary]:w-fit [&>summary]:text-accion"><summary>Ver cuáles</summary><${bp} files=${r} /></details>`:null}
                </li>`)}
            </ol>`:a`<p class="px-3 py-2 rounded-lg bg-ok-tenue font-medium text-ok">Nada espera a una persona.</p>`}
  </section>`}function ga({checks:e,id:o="inicio-en-orden",lead:r="Estas comprobaciones no necesitan nada."}){return e.length?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby=${o}>
    <${D} level=${2} id=${o}>Todo en orden<//>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${r}</p>
    <ul class="grid gap-1 p-0 list-none [grid-template-columns:repeat(auto-fill,_minmax(min(14rem,_100%),_1fr))] group-[&]/dashboard-side:grid-cols-1 group-[&]/dashboard-side:text-nota">
      ${e.map(t=>a`<li key=${t.key} class="relative pl-5 text-suave [&::before]:absolute [&::before]:left-0.5 [&::before]:[content:var(--texto-visto)] [&::before]:font-bold [&::before]:text-ok">${t.text}</li>`)}
    </ul>
  </section>`:null}var hp={fallido:{label:"Falló",tone:"danger"},sin_enviar:{label:"Sin enviar",tone:"warn"},construyendo:{label:"Construyendo",tone:"info"},en_cola:{label:"En cola",tone:"info"},construido:{label:"Al día",tone:"ok"}};function Cp(e){return Object.hasOwn(hp,e)?hp[e]:{label:e,tone:"neutral"}}function Ar(e,o){let r=e?.grafos.some(n=>n.estado==="en_cola"||n.estado==="construyendo")??!1,t=o?.en_curso?.some(n=>n.fase==="construir")??!1;return r||t||(o?.cola.length??0)>0}var _p={encendido:{label:"Encendido",tone:"ok"},reiniciando:{label:"Reiniciándose",tone:"warn"},fallo:{label:"No arrancó",tone:"danger"},detenido:{label:"Detenido",tone:"neutral"}};function Tp(e){return Object.hasOwn(_p,e)?_p[e]:{label:e,tone:"neutral"}}function Rp(e){return e?.estado==="encendido"||e?.estado==="reiniciando"}var xv=6e4;function wo(e,o=Date.now()){if(!e)return"nunca";let r=Math.floor((o-Date.parse(e))/xv);if(r<1)return"hace un momento";if(r<60)return`hace ${r} min`;let t=Math.floor(r/60);if(t<24)return`hace ${t} h`;let n=Math.floor(t/24);return`hace ${n} ${n===1?"día":"días"}`}function va(e){let o=Math.round(e/1e3);if(o<60)return`${o} s`;let r=Math.round(o/60);if(r<60)return`${r} min`;let t=Math.floor(r/60),n=r%60;return n?`${t} h ${n} min`:`${t} h`}function _a(e,o=Date.now(),r){if(e.fase==="revisar")return"revisando GitLab";let t=Math.max(0,o-Date.parse(e.desde)),n=e.estimado_ms??r,i=[];return n!==void 0&&i.push(`la última vez tardó ${va(n)}`),e.carril==="pesado"&&i.push("pesado"),`construyendo${e.de_cero?" de cero":""} desde hace ${va(t)}${i.length?` (${i.join(", ")})`:""}`}var yp={pedido:"pedido del panel",cambio:"cambió en GitLab",revision:"le toca revisar",programada:"reconstrucción de cero programada"};function Ap(e){return Object.hasOwn(yp,e)?yp[e]:e}function Lp(e){let o=Math.min(e.pesados??e.paralelo,e.paralelo),r=e.ventana&&e.ventana.desde!==e.ventana.hasta?`, las pesadas solo de ${e.ventana.desde} a ${e.ventana.hasta}`:"";return`revisa cada repositorio cada ${e.intervaloMinutos} min; ${e.paralelo} a la vez, ${o} ${o===1?"pesado":"pesados"} (más de ${e.umbralPesadoMinutos??10} min); de cero cada ${e.reconstruirCadaDias} días desde las ${e.horaReconstruccion} h${r}`}function vi(e){if(e===void 0)return"—";let o=["B","KB","MB","GB","TB"],r=e,t=0;for(;r>=1024&&t<o.length-1;)r/=1024,t+=1;return`${new Intl.NumberFormat("es",{maximumFractionDigits:t?1:0}).format(r)} ${o[t]}`}function Pp(e,o=Date.now()){return e?e.estado==="ok"?{label:"Funciona",tone:"ok",detail:`GitLab respondió ${wo(e.en,o)}.`}:{label:"Falla",tone:"danger",detail:`Ningún repositorio respondió ${wo(e.en,o)}: revise la credencial o la red.`}:{label:"Sin datos",tone:"neutral",detail:"El constructor todavía no preguntó a GitLab."}}function Dp(e,o){return new Set(e.filter(r=>r.proyecto===o&&r.repo!=="_contratos"&&r.grafo).map(r=>r.repo)).size>=2}function Ip(e,o,r=Date.now()){let{resumen:t}=e,n=[{key:"grafos",label:"Grafos de código",value:String(t.grafos),detail:t.mas_viejo?`el más viejo, enviado ${wo(t.mas_viejo.enviado_en,r)}`:"ninguno todavía",to:"/grafos",tone:"neutral"}];return t.sin_enviar&&n.push({key:"sin_enviar",label:"Grafos sin enviar",value:String(t.sin_enviar),detail:"su constructor no los envía",to:"/salud",tone:"warn"}),t.fallidos&&n.push({key:"fallidos",label:"Construcciones fallidas",value:String(t.fallidos),detail:"vea el error de cada una",to:"/grafos",tone:"danger"}),o?.sin_latido&&n.push({key:"sin_latido",label:"Constructor sin latido",value:o.latido?wo(o.latido,r):"nunca",detail:`sin informes en más de ${o.minutos_sin_latido} min`,to:"/grafos?pestana=constructor",tone:"danger"}),o?.credenciales?.rechazadas&&n.push({key:"credenciales_rechazadas",label:"Credenciales de GitLab rechazadas",value:String(o.credenciales.rechazadas),detail:"reemplace su token en Grafos",to:"/grafos?pestana=credenciales",tone:"danger"}),o?.credenciales?.por_vencer&&n.push({key:"credenciales_por_vencer",label:"Credenciales de GitLab por vencer",value:String(o.credenciales.por_vencer),detail:"vencen en 14 días o menos",to:"/grafos?pestana=credenciales",tone:"warn"}),n}function Bp(e,o=""){let r=[{key:"grafos",label:"Grafos"},{key:"constructor",label:"Constructor"},...e?[{key:"credenciales",label:"Credenciales"}]:[]];return{tabs:r,opening:r.some(t=>t.key===o)?o:"grafos"}}var xp={rechazada:{label:"Rechazada",tone:"danger"},sin_respuesta:{label:"Sin respuesta",tone:"warn"},aceptada:{label:"Aceptada",tone:"ok"}};function Op(e){return e===void 0?{label:"Sin usar todavía",tone:"neutral"}:Object.hasOwn(xp,e)?xp[e]:{label:e,tone:"neutral"}}var ya={alcance:"",usuario:"oauth2",token:"",nota:"",vence_en:""},wv=/^https:\/\/[^\s/?#@]+\/(?:[^\s/?#]+\/?)*$/i;function qp(e,{replacing:o=!1}={}){let r={};return!o&&!wv.test(e.alcance.trim())&&(r.alcance="La dirección de un grupo de GitLab, como https://gitlab.viamatica.com/murano1/muranov3-ia/"),/^[^\s]{1,500}$/.test(e.token.trim())||(r.token="Pegue el token, sin espacios (hasta 500 caracteres)."),e.usuario.trim()&&!/^[^\s:]{1,100}$/.test(e.usuario.trim())&&(r.usuario="Sin espacios ni dos puntos; con un token de acceso sirve oauth2."),e.vence_en&&!/^\d{4}-\d{2}-\d{2}$/.test(e.vence_en)&&(r.vence_en="Una fecha (AAAA-MM-DD)."),e.nota.trim().length>200&&(r.nota="Hasta 200 caracteres."),r}function Mp(e){return{alcance:e.alcance.trim(),token:e.token.trim(),...e.usuario.trim()?{usuario:e.usuario.trim()}:{},...e.nota.trim()?{nota:e.nota.trim()}:{},...e.vence_en?{vence_en:e.vence_en}:{}}}function Np(e){return{token:e.token.trim(),usuario:e.usuario.trim()||"oauth2",nota:e.nota.trim()||null,vence_en:e.vence_en||null}}var dt={"node-ts":"Node y TypeScript","node-ts-vendor":"Node y TypeScript, con vendor propio",angular:"Angular",gateway:"Gateway",php:"PHP con Zend Framework 1 (Murano V2 y V1)",personalizado:"Personalizado: solo las exclusiones extra"},kv=/^(?!\/)(?!.*(?:\.\.|\/\/|@\{))(?!.*[/.]$)[^\s~^:?*[\\\p{Cc}]{1,250}$/u,wp=200;function hi(e){return e.split(`
`).map(o=>o.trim()).filter(Boolean)}function jp(e){return e.map(o=>({repositorio:o.repositorio,configurado:o.configurado,activo:o.activo,rama:o.rama??"",rama_efectiva:o.rama_efectiva,perfil:o.perfil??o.perfil_sugerido??"node-ts",excluir:(o.excluir??[]).join(`
`)}))}function zp(e){let o={};return e.forEach((r,t)=>{let n={},i=r.rama.trim();i&&!kv.test(i)&&(n.rama="Escriba una rama válida para git, sin espacios ni «..», como development.");let s=hi(r.excluir);(s.length>wp||s.some(l=>l.length>300))&&(n.excluir=`Hasta ${wp} líneas de hasta 300 caracteres.`),Object.keys(n).length&&(o[t]=n)}),o}function Ev(e){let o=e.rama.trim(),r=hi(e.excluir);return{activo:e.activo,...o?{rama:o}:{},perfil:e.perfil,...r.length?{excluir:r}:{}}}function Fp(e,o,r){let t={};for(let n of e)(n.configurado||n.activo)&&(t[n.repositorio]=Ev(n));return{repos:t,...o?{contratos:o}:{},...r?{revision:r}:{}}}var xa={periodica:"Cada cierto tiempo",a_pedido:"Solo cuando se pide desde el panel"};function wa(e){return{modo:e?.modo??"periodica",minutos:e?.minutos!==void 0?String(e.minutos):""}}function ka(e){let o=e.minutos.trim();if(e.modo==="periodica"&&o&&!/^\d{1,4}$/.test(o))return"Un número de minutos, de 1 a 1440, o vacío para el del constructor.";if(e.modo==="periodica"&&o&&(Number(o)<1||Number(o)>1440))return"De 1 a 1440 minutos."}function Ea(e){let o=e.minutos.trim();return e.modo==="periodica"&&o?{modo:"periodica",minutos:Number(o)}:{modo:e.modo}}function Up(e){return{intervaloMinutos:String(e.intervaloMinutos),paralelo:String(e.paralelo),pesados:String(e.pesados??1),umbralPesadoMinutos:String(e.umbralPesadoMinutos??10),ventana_desde:e.ventana?.desde??"20:00",ventana_hasta:e.ventana?.hasta??"06:00",reconstruirCadaDias:String(e.reconstruirCadaDias),horaReconstruccion:String(e.horaReconstruccion)}}var Sv={intervaloMinutos:[1,1440,"Cada cuántos minutos, de 1 a 1440."],paralelo:[1,16,"Cuántos a la vez, de 1 a 16."],pesados:[1,16,"Cuántos pesados a la vez, de 1 a 16."],umbralPesadoMinutos:[1,600,"Minutos, de 1 a 600."],reconstruirCadaDias:[1,365,"Días, de 1 a 365."],horaReconstruccion:[0,23,"Una hora, de 0 a 23."]},kp=/^(?:[01]\d|2[0-3]):[0-5]\d$/;function Vp(e){let o={};for(let[r,[t,n,i]]of Object.entries(Sv)){let s=e[r].trim();(!/^\d{1,4}$/.test(s)||Number(s)<t||Number(s)>n)&&(o[r]=i)}return!o.pesados&&!o.paralelo&&Number(e.pesados)>Number(e.paralelo)&&(o.pesados="No más que los que trabajan a la vez."),kp.test(e.ventana_desde)||(o.ventana_desde="Una hora HH:MM, como 20:00."),kp.test(e.ventana_hasta)||(o.ventana_hasta="Una hora HH:MM, como 06:00."),o}function Hp(e){return{intervaloMinutos:Number(e.intervaloMinutos),paralelo:Number(e.paralelo),pesados:Number(e.pesados),umbralPesadoMinutos:Number(e.umbralPesadoMinutos),ventana:{desde:e.ventana_desde,hasta:e.ventana_hasta},reconstruirCadaDias:Number(e.reconstruirCadaDias),horaReconstruccion:Number(e.horaReconstruccion)}}function Gp(e,o){let r={};for(let t of e)!t.configurado||!t.perfil||(r[t.repositorio]={activo:t.activo,...t.rama?{rama:t.rama}:{},perfil:t.perfil,...t.excluir?.length?{excluir:t.excluir}:{}});return{repos:r,contratos:o}}function $i(e){return Object.entries(e??{}).map(([o,r])=>`${o} = ${r}`).join(`
`)}var Ep=e=>(e??[]).join(", ");function Kp(e){return{servicios:$i(e.servicios),anclas:$i(e.anclas),variables_repo:e.variables?.repo??"",variables_archivo:e.variables?.archivo??"",variables_patron:e.variables?.patron??"",consumidores_carpeta:e.consumidores?.carpeta??"",consumidores_extensiones:Ep(e.consumidores?.extensiones),consumidores_excluir:Ep(e.consumidores?.excluir),gateway_repo:e.gateway?.repo??"",gateway_archivo:e.gateway?.archivo??"",gateway_ruta:e.gateway?.ruta??"",gateway_entrada:e.gateway?.entrada??"",proxy_repo:e.proxy?.repo??"",proxy_archivo:e.proxy?.archivo??"",proxy_claves:$i(e.proxy?.claves)}}var ba=/^[a-z0-9][a-z0-9._-]{0,99}$/,Cv=/^[a-z0-9][a-z0-9-]{0,99}$/,Tv=/^\/[A-Za-z0-9._~/-]{0,99}$/,Rv=/^\.[a-z0-9]{1,10}$/;function Sp(e){return e.length<=300&&!e.startsWith("/")&&!/[\\:\p{Cc}]/u.test(e)&&e.split("/").every(o=>o!==""&&o!=="."&&o!=="..")}function $a(e,o,r){let t={};for(let n of hi(e)){let i=n.indexOf("="),s=n.slice(0,i).trim(),l=n.slice(i+1).trim();if(i<1||!o(s)||!r(l))return{problem:n};t[s]=l}return{map:t}}function ha(e){return e.split(",").map(o=>o.trim()).filter(Boolean)}function Qp(e){let o={},r=$a(e.servicios,d=>Cv.test(d),d=>ba.test(d));"problem"in r&&(o.servicios=`«${r.problem}»: escriba servicio = repositorio, en minúsculas.`);let t=$a(e.anclas,d=>ba.test(d),Sp);"problem"in t&&(o.anclas=`«${t.problem}»: escriba repositorio = ruta/del/archivo.ts, dentro del repositorio.`);let n=$a(e.proxy_claves,d=>Tv.test(d),d=>ba.test(d));"problem"in n&&(o.proxy_claves=`«${n.problem}»: escriba /ruta = repositorio.`);for(let d of["variables_repo","gateway_repo","proxy_repo"])e[d].trim()&&!ba.test(e[d].trim())&&(o[d]="El nombre del repositorio, en minúsculas.");for(let d of["variables_archivo","consumidores_carpeta","gateway_archivo","gateway_entrada","proxy_archivo"])e[d].trim()&&!Sp(e[d].trim())&&(o[d]="Una ruta relativa dentro del repositorio, con «/», sin «..».");e.variables_archivo.trim()&&!e.variables_archivo.includes("<repo>")&&(o.variables_archivo="Debe incluir <repo>, como ms-<repo>.env.");let i=e.variables_patron.trim();if(i)try{"servicio"in(new RegExp(`${i}|`).exec("")?.groups??{})||(o.variables_patron="Debe tener el grupo (?<servicio>…).")}catch{o.variables_patron="Una expresión regular válida, con el grupo (?<servicio>…)."}let s=e.gateway_ruta.trim();s&&s.split("<servicio>").length!==2&&(o.gateway_ruta="Debe incluir <servicio> una vez, como /api/<servicio>/*.");let l=ha(e.consumidores_extensiones);e.consumidores_extensiones.trim()&&(l.length>10||!l.every(d=>Rv.test(d)))&&(o.consumidores_extensiones="Hasta 10 extensiones separadas por comas, como .ts, .js.");let p=ha(e.consumidores_excluir);return(p.length>20||p.some(d=>d.length>60))&&(o.consumidores_excluir="Hasta 20 patrones separados por comas."),o}function Wp(e){let o=i=>{let s=$a(i,()=>!0,()=>!0);return"map"in s&&Object.keys(s.map).length?s.map:void 0},r=i=>{let s=Object.fromEntries(Object.entries(i).filter(([,l])=>Array.isArray(l)?l.length:l));return Object.keys(s).length?s:void 0},t=i=>i.trim()||void 0,n={servicios:o(e.servicios),variables:r({repo:t(e.variables_repo),archivo:t(e.variables_archivo),patron:t(e.variables_patron)}),consumidores:r({carpeta:t(e.consumidores_carpeta),extensiones:ha(e.consumidores_extensiones),excluir:ha(e.consumidores_excluir)}),anclas:o(e.anclas),gateway:r({repo:t(e.gateway_repo),archivo:t(e.gateway_archivo),ruta:t(e.gateway_ruta),entrada:t(e.gateway_entrada)}),proxy:r({repo:t(e.proxy_repo),archivo:t(e.proxy_archivo),claves:o(e.proxy_claves)})};return Object.fromEntries(Object.entries(n).filter(([,i])=>i!==void 0))}var Av={variables:"los archivos de variables",consumidores:"el código que usa las variables",gateway:"las rutas del gateway",proxy:"el proxy del front"},Lv="/graphs/contracts/preview";function Yp(e,o){let r={preview:void 0,failure:null,asking:!1},t,n,i=0,s=d=>{r={...r,...d},o(r)},l=d=>{let c=++i;s({asking:!0}),e(Lv,d).then(m=>{c===i&&s({preview:m,failure:null,asking:!1})},m=>{c===i&&s({failure:m,asking:!1})})},p=()=>{clearTimeout(t),i++};return{ask(d,c){p(),n=d,t=setTimeout(()=>l(d),c)},retry(){n&&(p(),l(n))},stop(){p(),r.asking&&s({asking:!1})}}}function Xp(e){return e.length?`Cambió de dónde se leen ${e.map(r=>Av[r]??r).join(", ")}: la vista previa usa lo que el constructor leyó antes, y el resultado nuevo llega con su próximo ciclo después de guardar.`:void 0}function Jp({overview:e,builder:o,now:r}){return a`<div class="group/tiles-vivas grid gap-2.5 overflow-visible border-linea border-0 rounded-none bg-transparent shadow-none">
    ${Ip(e,o,r).map(t=>a`<${Ae} icon=${t.key==="grafos"?"grafos":"alerta"} section=${t.key==="grafos"?"grafos":"salud"} key=${t.key} label=${t.label} value=${t.value} hint=${t.detail} tone=${t.tone} to=${t.to} />`)}
  </div>`}function Zp({graphs:e,builder:o,now:r}){let t=e.error??o.error,n=e.error?"No se pudieron leer los grafos de código.":"No se pudo leer el estado del constructor de grafos.",i=()=>{e.error&&e.reload(),o.error&&o.reload()};return a`${t?a`<${P} ...${t} detail=${[n,t.detail].filter(Boolean).join(" ")} onRetry=${i} />`:null}
    ${e.data?a`<${Jp} overview=${e.data} builder=${o.data} now=${r} />`:null}`}function ec(e){let o=new URLSearchParams;e.desde&&o.set("desde",e.desde),e.hasta&&o.set("hasta",e.hasta),e.proyecto&&o.set("project",e.proyecto.trim().toUpperCase());let r=o.toString();return r?`/indicators?${r}`:"/indicators"}function Sa(e){let o=new Date(e.getFullYear(),e.getMonth()-1,1);return`${o.getFullYear()}-${String(o.getMonth()+1).padStart(2,"0")}`}function mr(e,o=""){if(e==null)return"—";if(typeof e=="object")return`Sin dato (llega con ${e.spec})`;let r=Number.isInteger(e)?e:Math.round(e*10)/10;return o?`${r} ${o}`:String(r)}function oc(e){return"sin_dato"in e?mr(e):zo(e.comprobados,e.resueltos)}function zo(e,o){return o?`${e} de ${o} (${Math.round(e/o*100)} %)`:`${e} de ${o}`}function rc(e){let o=e.util??0,r=e.incorrecta??0,t=e.desactualizada??0;return`${o} ${o===1?"útil":"útiles"}, ${r} ${r===1?"incorrecta":"incorrectas"}, ${t} ${t===1?"desactualizada":"desactualizadas"}`}function Pv(e){let o=e.curacion.segundos_entre_veredictos,r=mr(o,"s");return e.curacion.apurado?a`<${Z} tone="danger" dot=${!0}>${r}: apurado<//>`:r}var Dv=[{key:"semana",label:"Semana",nowrap:!0,render:e=>`Desde el ${Be(e.semana)}`},{key:"escribieron",label:"Escribieron",render:e=>String(e.adopcion.escribieron)},{key:"leyeron",label:"Leyeron",render:e=>String(e.adopcion.leyeron)},{key:"conocimiento",label:"Conocimiento nuevo",render:e=>String(e.adopcion.entradas_conocimiento)},{key:"veredictos",label:"Veredictos",render:e=>`${e.curacion.veredictos} (${e.curacion.devueltas} devueltas)`},{key:"ritmo",label:"Entre veredictos",nowrap:!0,render:Pv},{key:"uso",label:"Búsquedas, lecturas y grafos",render:e=>`${e.uso.busquedas} · ${e.uso.lecturas} · ${e.uso.consultas_grafos}`},{key:"reportes",label:"Reportes",render:e=>rc(e.uso.reportes)}],Ca=[{name:"Entradas nuevas",color:"bg-brillo"},{name:"Veredictos",color:"bg-marca"}],Iv=new Intl.DateTimeFormat("es",{day:"numeric",month:"short"});function Ta(e){return{key:e.semana,label:Iv.format(new Date(`${e.semana}T12:00:00`)),values:[e.adopcion.entradas_conocimiento,e.curacion.veredictos]}}function Ra({weeks:e}){let o=e.flatMap(r=>Object.entries(r.curacion.por_revisor??{}).map(([t,n])=>({week:r.semana,reviewer:t,...n})));return a`<${ce}
      caption="Por semana"
      columns=${Dv}
      rows=${e}
      rowKey=${r=>r.semana}
      empty="No hay semanas en ese rango."
    />
    ${o.length?a`<${ce}
            caption="Veredictos por revisor"
            columns=${[{key:"semana",label:"Semana",nowrap:!0,render:r=>Be(r.week)},{key:"revisor",label:"Revisor",render:r=>r.reviewer},{key:"veredictos",label:"Veredictos",render:r=>String(r.veredictos)},{key:"ritmo",label:"Entre veredictos (mediana)",render:r=>mr(r.segundos_entre_veredictos,"s")}]}
            rows=${o}
            rowKey=${r=>`${r.week}:${r.reviewer}`}
            empty=""
          />`:null}`}function tc({sessions:e}){return e.length?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="inicio-sesiones">
    <${D} level=${2} id="inicio-sesiones">Sesiones de las últimas 24 horas<//>
    <ul class="grid gap-2.5 p-0 list-none [&_li]:flex [&_li]:items-center [&_li]:gap-2.5">
      ${e.map(o=>a`<li key=${`${o.desde}-${o.usuario}-${o.direccion}`}>
          <${Wo} name=${o.usuario} size="sm" /><span><${Q} to=${`/usuarios/${o.usuario}`}>${o.usuario}<//> (${bo(o.rol)}) <span class="block text-nota text-tenue">${Y(o.desde)}, desde <code class="wrap-anywhere">${o.direccion||"dirección desconocida"}</code></span></span>
        </li>`)}
    </ul>
  </section>`:null}function ac({notices:e,missing:o=[]}){return!e.length&&!o.length?null:a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status">
    ${e.length?a`<p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Avisos de seguridad de la última semana</p>
            <ul class="mt-0.5 text-nota">
              ${e.map(r=>a`<li key=${`${r.en}-${r.texto}`}>${r.texto}, ${Y(r.en)}</li>`)}
            </ul>`:null}
    ${o.length?a`<p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Sin segundo factor, con el panel en la red</p>
            <p class="mt-0.5 text-nota">
              ${o.map(({usuario:r,rol:t})=>`${r} (${bo(t)})`).join(", ")}: no entran al panel desde su PC hasta
              activarlo desde el propio servidor.
            </p>`:null}
  </div>`}function nc({problems:e,warnings:o}){return a`${e.length?a`<div class="group/banner-error px-3.5 py-2.5 rounded-lg bg-error-tenue" role="alert">
          <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">${e.length===1?"El servidor tiene un problema":`El servidor tiene ${e.length} problemas`}</p>
          <ul class="mt-0.5 pl-5 list-disc text-nota">
            ${e.map(r=>a`<li key=${r}>${r}</li>`)}
          </ul>
        </div>`:null}
  ${o.length?a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status">
          <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Avisos del servidor</p>
          <ul class="mt-0.5 pl-5 list-disc text-nota">
            ${o.map(r=>a`<li key=${r}>${r}</li>`)}
          </ul>
        </div>`:null}`}function Lr(e,o){return e?o:"ok"}function ic({report:e}){let o=e.problemas_de_carga.length;return a`<div class="group/tiles-vivas grid grid-cols-2 gap-2.5 overflow-visible border-linea border-0 rounded-none bg-transparent [grid-template-columns:repeat(auto-fill,_minmax(max(10rem,_25%),_1fr))] shadow-none @min-[40rem]:grid-cols-4 [&:has(>_:only-child)]:w-fit [&:has(>_:only-child)]:[grid-template-columns:minmax(12rem,_max-content)]">
    <${Ae} label="Entradas" icon="entradas" section="entradas" value=${e.entradas} />
    <${Ae} label="Propuestas pendientes" icon="propuestas" section="propuestas" value=${e.propuestas_pendientes} tone=${Lr(e.propuestas_pendientes,"warn")} to="/propuestas" />
    <${Ae}
      label="Conocimiento por verificar" icon="verificacion" section="verificacion"
      value=${e.conocimiento_por_verificar??e.pendientes_de_verificacion}
      tone=${Lr(e.conocimiento_por_verificar??e.pendientes_de_verificacion,"warn")}
      hint="Se abre y se verifica de a una entrada."
      to="/verificacion"
    />
    <${Ae}
      label="Catálogo por aceptar" icon="caja" section="proyectos"
      value=${e.catalogo_por_aceptar??0}
      hint="Proyectos, módulos, opciones y documentos: se aceptan por grupo."
      to="/verificacion"
    />
    <${Ae}
      label="Resueltos sin verificar" icon="reloj" section="documentos"
      value=${e.resueltos_sin_verificar}
      tone=${Lr(e.resueltos_sin_verificar,"warn")}
      hint=${e.resueltos_sin_verificar?"Hace más de 14 días; la cola los muestra con los demás resueltos.":void 0}
      to="/verificacion?estado=resuelto"
    />
    <${Ae}
      label="Resueltos sin evidencia" icon="ojo" section="salud"
      value=${e.resueltos_sin_evidencia}
      tone=${Lr(e.resueltos_sin_evidencia,"warn")}
      to=${e.resueltos_sin_evidencia?"/salud":void 0}
    />
    <${Ae}
      label="Ediciones sin confirmar" icon="servidor" section="servidor"
      value=${e.cambios_sin_commit}
      tone=${Lr(e.cambios_sin_commit,"warn")}
      hint=${e.cambios_sin_commit?"Se confirman solas tras el período de calma, o ya con «Sincronizar».":void 0}
    />
    <${Ae} label="Notas que no cargaron" icon="alerta" section="usuarios" value=${o} tone=${Lr(o,"danger")} to=${o?"/salud":void 0} />
  </div>`}function ao(e,o,r,t,n){return{key:o,label:r,help:t,kind:e,count:n.length,findings:n}}function yi(e){return[...qv(e),ao("problem","problemas_de_carga","Notas que no se pudieron cargar","El servidor no las sirve hasta que se corrijan.",e.problemas_de_carga.map(o=>({paths:[o.path],detail:o.message,actions:[{kind:"editar",label:"Corregir el texto",ruta:o.path}]}))),ao("problem","ids_duplicados","IDs repetidos","El mismo ID está en más de un archivo: abrir o editar esa entrada por su ID falla hasta que quede uno solo.",e.ids_duplicados.map(o=>({refs:[o.id],paths:o.paths,actions:o.paths.map(r=>({kind:"reparar",label:`Conservar el ID en ${_i(r)}`,body:{tipo:"id_repetido",conserva:r,otra:o.paths.find(t=>t!==r)},confirm:`${_i(r)} conserva ${o.id} y los enlaces que ya lo nombran; la otra copia recibe un ID nuevo.`}))}))),ao("problem","enlaces_rotos","Enlaces rotos","Enlaces que no llevan a ninguna nota del vault.",e.enlaces_rotos.map(o=>({refs:[o.id],detail:o.enlaces.join(", "),actions:[{kind:"abrir",label:"Abrir la entrada",to:`/entradas/${o.id}`}]}))),ao("problem","metadatos","Notas que no cumplen las reglas","Frontmatter, ID, nombre del archivo o cuerpo fuera de las reglas del vault; incluye posibles secretos, marcadores de conflicto y notas demasiado grandes.",e.metadatos.map(o=>({refs:[o.id],detail:o.problemas.map(r=>`${r.field}: ${r.message}`).join("; "),actions:[{kind:"abrir",label:"Abrir la entrada",to:`/entradas/${o.id}`}]}))),ao("problem","adjuntos_sin_ficha","Adjuntos sin ficha","Archivos adjuntos que ninguna ficha DOC describe.",e.adjuntos_sin_ficha.map(o=>({paths:[o],actions:[{kind:"reparar",label:"Registrarlo como documento",body:{tipo:"adjunto_sin_ficha",ruta:o,accion:"registrar"}},{kind:"reparar",label:"Quitar el archivo",body:{tipo:"adjunto_sin_ficha",ruta:o,accion:"quitar"},confirm:`${_i(o)} sale del vault; queda en el historial.`}]}))),ao("problem","documentos_sin_archivo","Documentos sin archivo","Fichas DOC cuyo archivo falta en el vault.",e.documentos_sin_archivo.map(o=>({refs:[o],actions:[{kind:"subir",label:"Subir el archivo",id:o},{kind:"reparar",label:"Archivar la ficha",body:{tipo:"documento_sin_archivo",id:o,accion:"archivar"},confirm:`${o} queda archivado: deja de ofrecerse, y se puede volver a poner vigente.`}]}))),ao("problem","documentos_modificados","Documentos modificados","El archivo ya no coincide con la huella SHA-256 que se registró al subirlo.",e.documentos_modificados.map(o=>({refs:[o],actions:[{kind:"reparar",label:"Aceptarlo como versión nueva",body:{tipo:"documento_modificado",id:o,accion:"aceptar"},confirm:`El archivo como está ahora pasa a ser la versión siguiente de ${o}, si pasa el control de una subida.`},{kind:"reparar",label:"Volver al archivo registrado",body:{tipo:"documento_modificado",id:o,accion:"volver"},confirm:`El archivo de ${o} vuelve al que registró su ficha; el cambiado queda en el historial.`}]}))),ao("warning","contenido_duplicado","Contenido duplicado","Entradas con el mismo texto: puede ser una copia, o no. Es un aviso y no cuenta como problema.",e.contenido_duplicado.map(o=>({refs:o}))),ao("warning","entradas_parecidas","Entradas que se parecen","Fixes o funcionalidades de un mismo proyecto o de proyectos hermanos con la misma incidencia o commits en común, y que ninguna nombra a la otra: puede ser el mismo trabajo registrado dos veces, o no. Es un aviso y no cuenta como problema.",(e.entradas_parecidas??[]).map(o=>({refs:[o.a,o.b],detail:Bv(o),actions:[{kind:"reparar",label:"Relacionarlas",body:{tipo:"entradas_parecidas",a:o.a,b:o.b,accion:"relacionar"},confirm:`${o.a} y ${o.b} se nombran en «relacionados»; las dos siguen vigentes.`},{kind:"abrir",label:`Retirar ${o.a} a favor de ${o.b}`,to:sc(o.a,o.b)},{kind:"abrir",label:`Retirar ${o.b} a favor de ${o.a}`,to:sc(o.b,o.a)}]}))),ao("pending","propuestas_pendientes","Propuestas pendientes","Esperan la revisión de otra persona con rol de revisor o administrador.",e.propuestas_pendientes.map(o=>({refs:[o]}))),ao("pending","resueltos_sin_evidencia","Resueltos sin evidencia","Fixes y funcionalidades declarados resueltos sin ningún commit: quien los registró debe completar repositorio, rama y commits, o reabrirlos.",e.resueltos_sin_evidencia.map(o=>({refs:[o]}))),ao("pending","resueltos_sin_verificar","Resueltos sin verificar hace más de 14 días","Cambios resueltos que todavía esperan a QA o a un revisor, contados desde la fecha de resolución (o la última actualización, si no la tienen).",e.resueltos_sin_verificar.map(o=>({refs:[o]}))),ao("pending","cambios_estancados","Cambios estancados","Reportados o en análisis sin ninguna actualización en más de 90 días: conviene retomarlos o descartarlos con motivo. Nada cambia solo.",e.cambios_estancados.map(o=>({refs:[o]}))),ao("warning","grafos_desactualizados","Grafos de código sin enviar","Grafos que su constructor no envía hace más de los días configurados (graphs.staleAfterDays): puede haberse detenido. Es un aviso y no cuenta como problema.",e.grafos_desactualizados.map(o=>({detail:o}))),{key:"pendientes_de_verificacion",label:"Pendientes de verificación",help:"Entradas que un revisor todavía no marcó como verificadas.",kind:"pending",count:e.pendientes_de_verificacion,findings:[]}]}function Bv(e){return[e.incidencia?.length?`${e.incidencia.length===1?"Incidencia":"Incidencias"} ${e.incidencia.join(", ")}`:"",e.commits?.length?`${e.commits.length===1?"commit":"commits"} ${e.commits.map(o=>o.slice(0,8)).join(", ")} en común`:""].filter(Boolean).join("; ")}function sc(e,o){return`/entradas/${e}?${new URLSearchParams({retirar_a_favor_de:o})}`}function _i(e){return e.slice(e.lastIndexOf("/")+1)}var Ov="el vault no admite escrituras";function qv(e){let o=e.servidor;if(!o)return[];let r=o.vault;return[ao("problem","vault_bloqueado","Vault bloqueado","Git no admite commits en el vault: nadie puede escribir hasta liberarlo. Las lecturas siguen funcionando.",r?[r.liberable?{detail:r.detalle,actions:[{kind:"reparar",label:"Liberar el vault",body:{tipo:"vault_bloqueado"},confirm:"Se aborta el merge o el rebase pendiente, o se quita el bloqueo de un git que se cortó, y se confirman las ediciones que esperaban."}]}:{detail:`${r.detalle}. No se libera desde el panel: lo resuelve el administrador del equipo en la consola.`}]:[]),ao("problem","servidor_problemas","Problemas del servidor","Sincronización, auditoría, cuentas, certificado y respaldo: lo que el servidor sabe de sí mismo.",o.problemas.filter(t=>!t.startsWith(Ov)).map(t=>({detail:t}))),ao("warning","servidor_avisos","Avisos del servidor","Lo que conviene atender antes de que sea un problema.",o.avisos.map(t=>({detail:t})))]}function lc(e){let o=e.filter(r=>r.count>0||r.findings.length>0);return{found:o,clean:e.filter(r=>!o.includes(r))}}function Aa(e){return yi(e).filter(o=>o.kind==="problem").reduce((o,r)=>o+r.count,0)}var Mv=[{key:"vault",count:(e,o)=>o?Aa(o):void 0,task:e=>`${W(e,"problema","problemas")} en el vault: notas que no cargan, IDs repetidos, enlaces rotos o archivos sin ficha`,quiet:"El vault no tiene problemas",to:"/salud",action:"Ver en Salud"},{key:"conocimiento",count:e=>e?.conocimiento_por_verificar,task:e=>`${W(e,"entrada de conocimiento espera","entradas de conocimiento esperan")} verificación`,quiet:"No hay conocimiento por verificar",to:"/verificacion",action:"Verificar"},{key:"revision",count:(e,o,r)=>r,task:e=>`${W(e,"entrada verificada vuelve","entradas verificadas vuelven")} a revisarse: pasaron 180 días`,quiet:"Nada de lo verificado vence todavía",to:"/verificacion",action:"Revisar"},{key:"catalogo",count:e=>e?.catalogo_por_aceptar,task:e=>`${W(e,"entrada del catálogo espera","entradas del catálogo esperan")} que se acepte su grupo`,quiet:"El catálogo está aceptado",to:"/verificacion",action:"Aceptar"},{key:"propuestas",count:e=>e?.propuestas_pendientes,task:e=>`${W(e,"propuesta espera","propuestas esperan")} una decisión`,quiet:"No hay propuestas pendientes",to:"/propuestas",action:"Revisar"},{key:"fuera_de_rama",count:e=>e?.resueltos_fuera_de_rama,task:e=>`${W(e,"cambio resuelto tiene","cambios resueltos tienen")} commits que no están en su rama`,quiet:"Los commits de lo resuelto están en su rama",to:"/verificacion?estado=resuelto",action:"Ver"},{key:"sin_evidencia",count:e=>e?.resueltos_sin_evidencia,task:e=>`${W(e,"cambio resuelto no tiene","cambios resueltos no tienen")} su evidencia (repositorio, rama y commits)`,quiet:"Lo resuelto tiene su evidencia",to:"/salud",action:"Ver en Salud"},{key:"sin_verificar",count:e=>e?.resueltos_sin_verificar,task:e=>`${W(e,"cambio resuelto espera","cambios resueltos esperan")} verificación hace más de 14 días`,quiet:"Ningún resuelto espera más de 14 días",to:"/verificacion?estado=resuelto",action:"Verificar"},{key:"estancados",count:e=>e?.cambios_estancados,task:e=>`${W(e,"cambio abierto lleva","cambios abiertos llevan")} más de 90 días sin actualizarse`,quiet:"Ningún cambio está estancado",to:"/salud",action:"Ver en Salud"},{key:"parecidas",count:(e,o)=>o?.entradas_parecidas?.length,task:e=>`${W(e,"par de entradas se parece","pares de entradas se parecen")}: la misma incidencia o commits en común`,quiet:"No hay entradas que se parezcan",to:"/salud",action:"Ver en Salud"},{key:"tokens",count:e=>e?.tokens_por_vencer.length,task:e=>`${W(e,"token vence","tokens vencen")} en menos de 14 días`,quiet:"Ningún token vence pronto",to:"/usuarios",action:"Ver en Usuarios"},{key:"archivos",count:e=>e?.archivos_sin_commit.length,task:e=>`${W(e,"archivo editado","archivos editados")} en el servidor sin confirmar`,quiet:"No hay ediciones sin confirmar",action:"Sincronizar"},{key:"kit",count:e=>e?.personas_sin_kit,task:e=>`${W(e,"persona con cuenta activa no tiene","personas con cuenta activa no tienen")} el kit o no usó la base en 14 días`,quiet:"Todos tienen el kit y usan la base",to:"/usuarios",action:"Ver en Usuarios"},{key:"grafos",count:(e,o)=>o?.grafos_desactualizados.length,task:e=>`${W(e,"grafo de código no se envía","grafos de código no se envían")} hace más de los días configurados`,quiet:"Los grafos de código están al día",to:"/grafos",action:"Ver en Grafos"}];function dc(e,o,r){let t=[],n=[];for(let i of Mv){let s=i.count(e,o,r);typeof s=="number"&&(s>0?t.push({key:i.key,count:s,text:i.task(s),action:i.action,...i.to?{to:i.to}:{}}):n.push({key:i.key,text:i.quiet}))}return{tasks:t,quiet:n}}function La(e){let o=te(async()=>{let t=await N.post("/vault/sync",{},{timeoutMs:Zr}),n=t.confirmados.length;V(n?{kind:"ok",title:"Ediciones confirmadas",detail:`${W(n,"archivo","archivos")} en el commit ${de(t.commit)}`}:{kind:"ok",title:"No había ediciones sin confirmar"}),e()}),r=te(async()=>{let t=await N.post("/vault/reload",{},{timeoutMs:Zr}),n=t.problemas_de_carga.length;V({kind:"ok",title:"Índice recargado",detail:`${W(t.entradas,"entrada","entradas")}${n?`; ${W(n,"nota","notas")} sin cargar`:""}`}),e()});return{sync:o,reload:r}}var Nv=6e4,pc="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none",cc="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none";function uc(){let e=Oe(),o=O("/status"),r=Go(e?.user),t=O(r?"/health":null),n=O("/graphs"),i=O("/graphs/builder"),s=O(r?"/avisos-seguridad":null),l=O(r?"/sessions/recent":null),p=O("/verification/review?limit=1"),[d,c]=v(void 0);K(()=>{o.data&&c(o.data)},[o.data]);let m=()=>{o.reload(),t.reload(),n.reload(),i.reload(),s.reload(),l.reload(),p.reload()};K(()=>{let j=()=>{document.visibilityState==="visible"&&o.reload()},R=setInterval(j,Nv);return document.addEventListener("visibilitychange",j),()=>{clearInterval(R),document.removeEventListener("visibilitychange",j)}},[o.reload]);let{sync:f}=La(m),u=o.data??d,$=e?.user,{tasks:b,quiet:g}=dc(u,t.data,p.data?.total),x=b.find(j=>j.to),h=a`${x?a`<${Q} to=${x.to??"/"} variant="primary">Empezar por lo primero<//>`:null}
    <${_} variant="secondary" busy=${t.loading} onClick=${m}>Actualizar<//>`,y=O("/indicators"),T=new Date().getHours(),w=`${T<12?"Buenos días":T<19?"Buenas tardes":"Buenas noches"}, ${($?.name??"").split(" ")[0]}`,E=b.length?`Hay ${W(b.length,"cosa","cosas")} por atender. ${x?`Lo primero: ${x.text}.`:""}`:"Todo está al día: nada espera a una persona.";return a`<${J}
    title=${w}
    help=${Fe("/")}
    description=${E}
    cover=${a`<${ld} />`}
    actions=${h}
  >
    ${o.error?a`<${P} ...${o.error} onRetry=${o.reload} />`:null}
    ${t.error?a`<${P} ...${t.error} onRetry=${t.reload} />`:null}
    ${u?a`<${nc} problems=${u.problemas} warnings=${u.avisos} />`:null}
    <${ac} notices=${s.data?.avisos??[]} missing=${s.data?.sin_segundo_factor??[]} />
    ${u?a`<${ic} report=${u} />`:null}
    <div class="grid items-start gap-4 @min-[50rem]:[grid-template-columns:minmax(0,_1.9fr)_minmax(0,_1fr)]">
      <div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 @max-[50rem]:contents">
        ${u?a`<${vp}
                tasks=${b}
                tokens=${u.tokens_por_vencer??[]}
                files=${u.archivos_sin_commit??[]}
                syncing=${f.busy}
                onSync=${r?f.run:void 0}
              />`:o.loading?a`<div class=${cc}><${H} label="Cargando lo que espera" /></div>`:null}
        ${y.data?a`<section class=${pc} aria-labelledby="inicio-semanas">
                <div class="group/actions flex flex-wrap items-center gap-2 justify-between group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${D} level=${2} id="inicio-semanas">Semana a semana<//><${Q} to="/indicadores">Ver los indicadores<//></div>
                <${ma} label="Semana a semana" series=${Ca} rows=${y.data.semanas.map(Ta)} />
              </section>`:null}
        ${t.loading&&!t.data?a`<div class=${cc}><${H} label="Revisando la salud del vault" /></div>`:null}
        ${r?a`<${tc} sessions=${l.data?.sesiones??[]} />`:null}
        ${u?a`<div class="@max-[50rem]:order-last"><${fp} report=${u} toServer=${r} /></div>`:null}
      </div>
      <div class="group/dashboard-side group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 @max-[50rem]:contents">
        ${y.data?a`<section class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" data-seccion="verificacion"><${fa}
                part=${y.data.actual.confianza.verificadas}
                total=${y.data.actual.confianza.conocimiento}
                label="Conocimiento verificado"
                detail=${`${y.data.actual.confianza.verificadas.toLocaleString("es-EC")} de ${y.data.actual.confianza.conocimiento.toLocaleString("es-EC")} entradas tienen el sello de un revisor.`}
              /></section>`:null}
        <${Zp} graphs=${n} builder=${i} now=${Date.now()} />
        <${ga} checks=${g} />
        ${$?a`<section class=${pc} aria-labelledby="inicio-sesion">
                <${D} level=${2} id="inicio-sesion">Su sesión<//>
                <${fe}
                  items=${[{label:"Usuario",value:`${$.name} (${$.user})`},{label:"Rol",value:bo($.role)},{label:"Proyectos",value:Sr($.projects)},{label:"Su token vence",value:a`${Ne($.expires)} <${Xo} user=${$} />`}]}
                />
                <p><${Q} to=${`/usuarios/${$.user}`}>Ver o renovar su usuario<//></p>
              </section>`:null}
      </div>
    </div>
  <//>`}function ie({id:e,value:o,onInput:r,rows:t=4,maxLength:n,code:i=!1,invalid:s=!1,describedBy:l,required:p=!1,disabled:d=!1,autofocus:c=!1}){let m=Se(null);return K(()=>{c&&m.current?.focus()},[]),a`<textarea
    id=${e}
    ref=${m}
    class=${i?"w-full min-h-17 px-2.5 py-2 border rounded-lg border-control bg-superficie text-tinta text-nota font-mono transition-colors resize-y group-[&]/listing-tools:w-auto group-[&]/listing-tools:max-w-56 hover:border-tenue aria-invalid:border-error disabled:bg-hundido placeholder:text-tenue disabled:cursor-not-allowed disabled:opacity-70":"w-full min-h-17 px-2.5 py-2 border rounded-lg border-control bg-superficie text-tinta transition-colors resize-y group-[&]/listing-tools:w-auto group-[&]/listing-tools:max-w-56 hover:border-tenue aria-invalid:border-error disabled:bg-hundido placeholder:text-tenue disabled:cursor-not-allowed disabled:opacity-70"}
    value=${o}
    onInput=${f=>r(f.currentTarget.value)}
    rows=${t}
    maxlength=${n}
    aria-invalid=${s?"true":void 0}
    aria-describedby=${l}
    required=${p}
    disabled=${d}
    spellcheck=${!i}
  ></textarea>`}function Ke({to:e,title:o,id:r,detail:t,mark:n}){let i=a`<a class="group/row-link block min-w-48 no-underline @max-[34rem]:min-w-0" href=${Ve} onClick=${Je(e)}><span class="block font-medium group-[&]/row-link:font-semibold group-[&]/row-link:text-tinta group-[:hover]/row-link:text-accion group-[:hover]/row-link:underline">${o}</span> <code class="block text-nota text-tenue">${r}</code></a>${t?a`<span class="block mt-0.5 text-nota text-suave">${t}</span>`:null}`;return n?a`<span class="flex items-center gap-2.5 [&>span:last-child]:min-w-0">${n}<span>${i}</span></span>`:i}function xi(e){return e?e.split("/").pop()??e:"—"}var jv=[{key:"documento",label:"Documento",render:e=>a`<${Ke} mark=${a`<${Co} type=${"documento"} />`} to=${`/documentos/${e.id}`} title=${e.titulo} id=${e.id} />`},{key:"proyecto",label:"Proyecto",nowrap:!0,render:e=>e.proyecto??"—"},{key:"archivo",label:"Archivo",render:e=>a`<span class="inline-block min-w-36 wrap-anywhere">${xi(e.archivo)}</span>`},{key:"version",label:"Versión",nowrap:!0,render:e=>e.version_documento??"—"},{key:"tamano",label:"Tamaño",nowrap:!0,render:e=>lo(e.tamano_bytes)},{key:"fecha",label:"Fecha del documento",nowrap:!0,render:e=>Be(e.fecha_documento)},{key:"actualizado",label:"Actualizado",nowrap:!0,render:e=>Be(e.actualizado)}];function Pa({documents:e,empty:o="No hay documentos con esos filtros."}){return a`<${ce}
    caption="Documentos"
    columns=${jv}
    rows=${e}
    rowKey=${r=>r.id}
    empty=${o}
  />`}var wi={borrador:{label:"Borrador",tone:"neutral"},vigente:{label:"Vigente",tone:"neutral"},obsoleto:{label:"Obsoleto",tone:"neutral"},archivado:{label:"Archivado",tone:"neutral"},reportado:{label:"Reportado",tone:"danger"},"en-analisis":{label:"En análisis",tone:"warn"},resuelto:{label:"Resuelto",tone:"info"},descartado:{label:"Descartado",tone:"neutral"},propuesta:{label:"Propuesta",tone:"warn"},aceptada:{label:"Aceptada",tone:"info"},reemplazada:{label:"Reemplazada",tone:"neutral"},rechazada:{label:"Rechazada",tone:"neutral"},activo:{label:"Activo",tone:"info"},mantenimiento:{label:"En mantenimiento",tone:"warn"},retirado:{label:"Retirado",tone:"neutral"}};function fc(e){if(!(typeof e!="string"||!e))return wi[e]??{label:e,tone:"neutral"}}var mc=["reportado","en-analisis","resuelto"];function gc(e){let o=typeof e.estado_cambio=="string"?e.estado_cambio:void 0,r=typeof e.estado_decision=="string"?e.estado_decision:void 0;if(o){if(o==="descartado")return[{key:"reportado",label:"Reportado",state:"done"},{key:"descartado",label:"Descartado",state:"current",tone:"neutral"}];let t=mc.indexOf(o);if(t<0)return;let n=mc.map((l,p)=>({key:l,label:wi[l]?.label??l,state:p<t?"done":p===t?"current":"todo"})),s=o==="resuelto"?e.verificacion:void 0;return s==="verificado"?(n[2]={...n[2],key:"resuelto",label:"Resuelto",state:"done"},n.push({key:"verificado",label:"Verificado",state:"current",tone:"ok"})):s==="devuelta"?(n[2]={...n[2],key:"resuelto",label:"Resuelto",state:"done"},n.push({key:"devuelta",label:"Devuelto",state:"current",tone:"danger"})):n.push({key:"verificado",label:"Verificado",state:"todo"}),n}if(r){if(r==="propuesta")return[{key:"propuesta",label:"Propuesta",state:"current"},{key:"aceptada",label:"Aceptada",state:"todo"}];let t=wi[r];return t?[{key:"propuesta",label:"Propuesta",state:"done"},{key:r,label:t.label,state:"current",tone:r==="aceptada"?"info":"neutral"}]:void 0}}function ko({value:e}){let o=fc(e);return o?a`<${Z} tone=${o.tone} dot>${o.label}<//>`:"—"}var zv={verificado:{tone:"ok",label:"Verificada"},pendiente:{tone:"warn",label:"Pendiente"},devuelta:{tone:"danger",label:"Devuelta"},"no-verificable":{tone:"neutral",label:"No verificable"}};function To({value:e}){let o=typeof e=="string"?zv[e]:void 0;return o?a`<${Z} tone=${o.tone} dot>${o.label}<//>`:typeof e=="string"&&e?e:"—"}var Fv=new Set(["estado","estado_cambio","estado_decision","estado_proyecto"]),Uv=new Set(["id","titulo"]);function bc(e){let o=so(e);if(!o)return String(e);let r=rt(e);return a`<${De} id=${o} />${r&&r!==o?a` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${r}</span>`:null}`}function he(e,o){return o==null||o===""?"—":e==="tipo"?Ge(String(o)):e==="verificacion"?a`<${To} value=${o} />`:Fv.has(e)&&typeof o=="string"?a`<${ko} value=${o} />`:Qo(o)?bc(o):Array.isArray(o)?o.length?o.every(Qo)?a`<span class="flex flex-wrap gap-x-2 gap-y-1">${o.map(r=>a`<span key=${String(r)}>${bc(r)}</span>`)}</span>`:o.map(String).join(", "):"—":typeof o=="boolean"?o?"Sí":"No":e==="creado"||e==="actualizado"||e.startsWith("fecha_")?Be(o):typeof o=="object"?a`<code>${JSON.stringify(o)}</code>`:String(o)}function Vv(e,o){return!Array.isArray(e)||!e.length?he("commits",e):a`<span class="flex flex-wrap gap-x-2 gap-y-1">${e.map(r=>{let t=jl(o,String(r)),n=a`<code>${String(r)}</code>`;return a`<span key=${String(r)}>${t?a`<a href=${t} target="_blank" rel="noopener noreferrer">${n}</a>`:n}</span>`})}</span>`}function $c({frontmatter:e,path:o,repository:r}){let t=Object.entries(e).filter(([n])=>!Uv.has(n)).map(([n,i])=>({label:Ze(n),value:n==="commits"?Vv(i,r):he(n,i)}));return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
    <${fe} items=${[...t,{label:"Archivo",value:a`<code class="wrap-anywhere">${o}</code>`}]} />
  </div>`}function vc(e,o){let r=pr(e.body).find(t=>t.title===o)?.content??"";return r&&r!=="_Pendiente._"?r:""}function hc({entry:e}){let{frontmatter:o}=e,r=vc(e,"Resumen"),t=vc(e,"Notas de versión");return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${fe}
        items=${[{label:"Archivo",value:a`<span class="wrap-anywhere">${xi(String(o.archivo??""))}</span>`},{label:"Formato",value:he("formato",o.formato)},{label:"Versión",value:he("version",o.version)},{label:"Tamaño",value:lo(o.tamano_bytes)},{label:"Fecha del documento",value:he("fecha_documento",o.fecha_documento)},{label:"Proyecto",value:he("proyecto",o.proyecto)},{label:"Módulo",value:he("modulo",o.modulo)},{label:"Actualizado",value:a`${he("actualizado",o.actualizado)} ${he("actualizado_por",o.actualizado_por)}`},{label:a`Clase<${ke} />`,value:"—"},{label:a`Quién puede verlo<${ke} />`,value:"—"},{label:a`Lo mantiene al día<${ke} />`,value:"—"},{label:a`Revisar de nuevo<${ke} />`,value:"—"},{label:"SHA-256",value:a`<code class="wrap-anywhere">${String(o.sha256??"—")}</code>`}]}
      />
    </div>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="documento-resumen">
      <${D} level=${2} id="documento-resumen">Resumen<//>
      ${r?a`<pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${r}</pre>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Sin resumen. Agréguelo desde la ficha.</p>`}
    </section>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="documento-versiones">
      <${D} level=${2} id="documento-versiones">Notas de versión<//>
      ${t?a`<pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${t}</pre>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Sin notas.</p>`}
    </section>`}function $e(){let e=Se(null);return K(()=>{e.current!==null&&(document.getElementById(e.current)?.focus(),e.current=null)}),o=>{e.current=o}}function qo({id:e,label:o,file:r,onChange:t,accept:n,hint:i,error:s,disabled:l=!1}){let[p,d]=v(!1),c=$=>{$.preventDefault(),l||d(!0)},m=$=>{$.preventDefault(),d(!1);let b=$.dataTransfer?.files?.[0];if(l||!b)return;let g=document.getElementById(e);g&&(g.value=""),t(b)},f=[`${e}-chosen`,i?`${e}-hint`:"",s?`${e}-error`:""].filter(Boolean).join(" "),u=p?s?"relative flex flex-wrap items-center gap-x-4 gap-y-2 p-3 border-dashed border rounded-lg border-error bg-accion-tenue":"relative flex flex-wrap items-center gap-x-4 gap-y-2 p-3 border-dashed border rounded-lg border-accion bg-accion-tenue":s?"relative flex flex-wrap items-center gap-x-4 gap-y-2 p-3 border-dashed border rounded-lg border-error":"relative flex flex-wrap items-center gap-x-4 gap-y-2 p-3 border-dashed border rounded-lg border-control";return a`<div class="grid content-start gap-1 min-w-0" data-campo>
    <span class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]" id=${`${e}-label`}>${o}</span>
    <div class=${u} data-drop onDragEnter=${c} onDragOver=${c} onDragLeave=${()=>d(!1)} onDrop=${m}>
      <input
        id=${e}
        class="peer/drop-input absolute w-px h-px opacity-0"
        type="file"
        accept=${n}
        aria-labelledby=${`${e}-label ${e}-button`}
        aria-describedby=${f}
        aria-invalid=${s?"true":void 0}
        disabled=${l}
        onChange=${$=>t($.currentTarget.files?.[0]??null)}
      />
      <label id=${`${e}-button`} class="inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-control/45 bg-superficie font-semibold whitespace-nowrap no-underline text-tinta transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 peer-[:focus-visible]/drop-input:outline-2 peer-[:focus-visible]/drop-input:outline-offset-2 peer-[:focus-visible]/drop-input:outline-accion group-[&]/page-header-portada:[border-color:color-mix(in_srgb,_#fff_35%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[border-color:color-mix(in_oklab,_var(--color-white)_35%,_transparent)] [&:hover:not(:disabled)]:border-control [&:hover:not(:disabled)]:bg-hundido group-[&]/page-header-portada:text-white group-[&]/page-header-portada:hover:text-white! [&:hover:not(:disabled)]:text-tinta peer-[:disabled]/drop-input:cursor-not-allowed peer-[:disabled]/drop-input:opacity-60 active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 group-[&]/page-header-portada:[background-color:color-mix(in_srgb,_#fff_12%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_12%,_transparent)] group-[&]/page-header-portada:hover:[background-color:color-mix(in_srgb,_#fff_22%,_transparent)]! group-[&]/page-header-portada:hover:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_22%,_transparent)]!" for=${e}>Elegir archivo</label>
      <p id=${`${e}-chosen`} class="wrap-anywhere">
        ${r?a`<strong>${r.name}</strong> · ${lo(r.size)}`:"Ningún archivo elegido. También puede arrastrarlo hasta aquí."}
      </p>
    </div>
    ${i?a`<p id=${`${e}-hint`} class="wrap-anywhere text-nota text-tenue">${i}</p>`:null}
    ${s?a`<p id=${`${e}-error`} class="text-nota font-medium text-error animate-cae">${s}</p>`:null}
  </div>`}function _c({id:e,label:o,value:r,max:t,text:n}){return a`<div class="group/progress grid items-center gap-x-3 gap-y-1 [grid-template-columns:1fr_max-content]">
    <label class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]" for=${e}>${o}</label>
    <progress id=${e} class="h-1.5 w-full overflow-hidden border-0 rounded-full bg-hundido appearance-none [&::-webkit-progress-value]:rounded-full [&::-moz-progress-bar]:bg-accion [&::-webkit-progress-bar]:bg-hundido [&::-webkit-progress-value]:bg-accion" value=${r} max=${t||1}>${n}</progress>
    <span class="text-nota text-suave" aria-hidden="true">${n}</span>
  </div>`}function Jo({id:e,progress:o,failure:r}){if(o){let t=o.total?Math.round(o.sent/o.total*100):0,n=o.sent>=o.total?"Enviado; el servidor lo está guardando…":`${lo(o.sent)} de ${lo(o.total)} (${t} %)`;return a`<${_c} id=${e} label="Enviando el archivo" value=${o.sent} max=${o.total} text=${n} />`}return r?a`<${P} ...${r.error} />
    ${r.similar.length?a`<ul class="grid gap-1 p-0 list-none" aria-label="Documentos con el mismo archivo">
            ${r.similar.map(t=>a`<li key=${t.id}><${Q} to=${`/documentos/${t.id}`}><code>${t.id}</code><//> ${t.titulo}</li>`)}
          </ul>`:null}`:null}var Hv=["archivo","version","notas"];function yc({current:e,limits:o,progress:r,failure:t,onSubmit:n,onCancel:i,onAbort:s}){let[l,p]=v({version:"",notas:""}),[d,c]=v(null),[m,f]=v({}),u=$e(),$=r!==null,b=r!==null&&r.sent>=r.total,g=ui(e),x=(T,w)=>{p(E=>({...E,[T]:w})),f(E=>E[T]?{...E,[T]:void 0}:E)},h=T=>{if(T.preventDefault(),$)return;let w=Hd(l,d,o,e);f(w);let E=Hv.find(j=>w[j]);E?u(`version-${E}`):d&&n(l,d)},y=T=>[`version-${T}-hint`,m[T]?`version-${T}-error`:""].filter(Boolean).join(" ");return a`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${h} noValidate>
    <${qo}
      id="version-archivo"
      label="Archivo de la nueva versión"
      file=${d}
      onChange=${T=>{c(T),f(w=>({...w,archivo:void 0}))}}
      accept=${o.formatos.map(T=>`.${T}`).join(",")}
      hint="Reemplaza al archivo actual, que queda en el historial del vault."
      error=${m.archivo}
      disabled=${$}
    />
    <${k}
      id="version-version"
      label="Versión"
      hint=${g?`Ahora es la ${String(e)}. Vacía, pasa a la ${g}.`:`Ahora es «${String(e??"")}»: indique la nueva.`}
      error=${m.version}
    >
      <${q}
        id="version-version"
        value=${l.version}
        onInput=${T=>x("version",T)}
        placeholder=${g??""}
        maxLength=${20}
        autocomplete="off"
        invalid=${!!m.version}
        describedBy=${y("version")}
        disabled=${$}
      />
    <//>
    <${k} id="version-notas" label="Qué cambió (opcional)" hint="Se agrega a las notas de versión del documento." error=${m.notas}>
      <${ie}
        id="version-notas"
        value=${l.notas}
        onInput=${T=>x("notas",T)}
        rows=${3}
        maxLength=${Yo}
        invalid=${!!m.notas}
        describedBy=${y("notas")}
        disabled=${$}
      />
    <//>
    <${Jo} id="version-progreso" progress=${r} failure=${t} />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${$}>Subir la nueva versión<//>
      <${_} variant="secondary" disabled=${b} onClick=${$?s:i}>${$?"Cancelar el envío":"Cancelar"}<//>
    </div>
  </form>`}function xc({versions:e,downloading:o,onDownload:r,onRestore:t}){return a`<${ce}
    caption="Versiones del documento"
    columns=${[{key:"version",label:"Versión",nowrap:!0,render:({version:i,index:s})=>s===0?`${i.version} (vigente)`:i.version},{key:"fecha",label:"Fecha",nowrap:!0,render:({version:i})=>Y(i.fecha)},{key:"por",label:"Por",nowrap:!0,render:({version:i})=>i.por},{key:"archivo",label:"Archivo",render:({version:i})=>a`<span class="inline-block min-w-36 wrap-anywhere">${i.archivo}</span>`},{key:"tamano",label:"Tamaño",nowrap:!0,render:({version:i})=>lo(i.tamano_bytes)},{key:"nota",label:"Nota de la versión",render:({version:i})=>i.nota??"—"},{key:"commit",label:"Commit",nowrap:!0,render:({version:i})=>a`<code>${de(i.commit)}</code>`},{key:"actions",label:"Acciones",nowrap:!0,render:({version:i,index:s})=>a`<span class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${_} variant="secondary" size="sm" busy=${o===i.commit} onClick=${()=>r(i)}>Descargar<//>
        ${t&&s>0?a`<${_} variant="secondary" size="sm" onClick=${()=>t(i)}>Volver a esta versión<//>`:null}
      </span>`}]}
    rows=${e.map((i,s)=>({version:i,index:s}))}
    rowKey=${i=>i.version.commit}
    empty="El historial no tiene versiones de este documento."
  />`}function oo(e,o){return K(()=>{if(!e)return;let r=t=>t.preventDefault();return yo(()=>window.confirm(o)),addEventListener("beforeunload",r),()=>{yo(null),removeEventListener("beforeunload",r)}},[e,o]),()=>yo(null)}function qe({id:e,checked:o,onChange:r,label:t,describedBy:n,disabled:i=!1}){return a`<label class="inline-flex items-center gap-2 cursor-pointer [&_input]:w-3.5 [&_input]:h-3.5 [&_input]:m-0 [&_input]:accent-accion" for=${e}>
    <input
      id=${e}
      type="checkbox"
      checked=${o}
      onChange=${s=>r(s.currentTarget.checked)}
      aria-describedby=${n}
      disabled=${i}
    />
    <span>${t}</span>
  </label>`}function Pr({id:e,query:o,results:r,exclude:t=[],busy:n,invalid:i=!1,describedBy:s,placeholder:l,notFound:p,onQuery:d,onSearch:c,onPick:m}){let f=(r??[]).filter($=>!t.includes($.id)&&$.estado!=="obsoleto"&&$.estado!=="archivado");return a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]" onKeyDown=${$=>{$.key==="Enter"&&($.preventDefault(),o.trim().length>=2&&c())}}>
      <${q} id=${e} type="search" value=${o} onInput=${d} placeholder=${l} autocomplete="off" invalid=${i} describedBy=${s} />
      <${_} variant="secondary" busy=${n} disabled=${o.trim().length<2} onClick=${()=>c()}>Buscar<//>
    </div>
    ${r&&!f.length?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${p??"La búsqueda no encontró entradas vigentes para elegir."}</p>`:f.length?a`<ul class="grid gap-1 p-0 list-none" aria-label="Encontradas">
              ${f.map($=>a`<li key=${$.id}>
                  <${_} variant="secondary" size="sm" onClick=${()=>m($.id)}>${$.id} · ${$.titulo}<//>
                </li>`)}
            </ul>`:null}
  </div>`}var co=500,fr="Hay cambios sin guardar: si sale ahora, se pierden. ¿Salir de todos modos?",wc={list:"Uno por línea.",links:"Desmarque los enlaces que quiera quitar; para agregar uno, use «Agregar un enlace»."},Gv={query:"",results:void 0,busy:!1,onQuery:()=>{},onSearch:()=>{}},Zo=e=>`campo-${e}`;function kc({fields:e,draftKey:o,entryId:r,search:t=Gv,busy:n,error:i,onSubmit:s,onCancel:l}){let[p]=v(()=>Object.fromEntries(e.map(S=>[S.name,Jt(S)]))),[d,c]=ye(`${o}:valores`,p),m=ql(e),[f,u]=ye(`${o}:enlace`,m[0]?.name??"afecta"),[$,b]=ye(`${o}:relaciones`,[]),[g,x]=ye(`${o}:motivo`,""),[h,y]=v({}),T=$e();oo(ai(e,p,d).length>0||$.length>0,fr);let w=m.find(S=>S.name===f)??m[0],E=[...(Array.isArray(d[f])?d[f]:[]).map(S=>so(S)??S),...$.filter(S=>S.campo===f).map(S=>S.destino),...r?[r]:[]],j=S=>{if(!w)return;if(!w.people){b(B=>[...B,{campo:w.name,destino:S}]);return}let C=Ml(S);c(B=>{let re=Array.isArray(B[w.name])?B[w.name]:[];return{...B,[w.name]:w.single?[C]:[...re,C]}})},R=(S,C)=>{c(B=>({...B,[S]:C})),y(B=>B[S]?{...B,[S]:void 0}:B)},U=S=>{if(S.preventDefault(),n)return;let C=Zt(e,d);g.trim().length>co&&(C.motivo=`Escriba hasta ${co} caracteres.`),y(C);let B=[...e.map(ae=>ae.name),"motivo"].find(ae=>C[ae]);if(B){T(Zo(B));return}let re=$.map(({campo:ae,destino:je})=>({op:"add_relation",campo:ae,destino_id:je}));s({operaciones:[...ai(e,p,d),...re],motivo:g.trim()})},L=(S,C=!1)=>[C?`${Zo(S)}-hint`:"",h[S]?`${Zo(S)}-error`:""].filter(Boolean).join(" ")||void 0,G=S=>{let C=Zo(S.name),B=d[S.name],re=!!h[S.name];if(S.kind==="boolean")return a`<${qe} key=${S.name} id=${C} checked=${B===!0} onChange=${X=>R(S.name,X)} label=${S.label} />`;if(S.kind==="links"||S.kind==="link"){let X=B,se=p[S.name],xe=S.kind==="link"?[...new Set([...X,...se])]:[...new Set([...se,...X])];return a`<fieldset key=${S.name} class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo aria-describedby=${`${C}-hint`}>
        <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">${S.label}</legend>
        ${xe.length?a`<div class="grid gap-1 pl-0">
                ${xe.map((I,A)=>a`<${qe}
                    key=${I}
                    id=${A?`${C}-${A}`:C}
                    checked=${X.includes(I)}
                    onChange=${Ee=>R(S.name,S.kind==="link"?Ee?[I]:[]:xe.filter(ue=>ue===I?Ee:X.includes(ue)))}
                    label=${a`<code>${so(I)??I}</code>${rt(I)?` ${rt(I)}`:""}`}
                  />`)}
              </div>`:a`<p class="wrap-anywhere text-nota text-tenue">${S.kind==="link"&&S.value==="desconocido"?"Desconocido.":"Sin enlaces."}</p>`}
        <p id=${`${C}-hint`} class="wrap-anywhere text-nota text-tenue">${wc.links}</p>
      </fieldset>`}let ae=B,je=X=>R(S.name,X),M;if(S.kind==="choice"){let X=(S.options??[]).map(se=>({value:se,label:se||"(sin valor)"}));M=a`<${F} id=${C} value=${ae} onChange=${je} options=${X} invalid=${re} describedBy=${L(S.name)} />`}else S.kind==="longtext"||S.kind==="list"?M=a`<${ie}
        id=${C}
        value=${ae}
        onInput=${je}
        rows=${S.kind==="list"?3:4}
        invalid=${re}
        describedBy=${L(S.name,S.kind==="list")}
      />`:M=a`<${q}
        id=${C}
        value=${ae}
        onInput=${je}
        placeholder=${S.kind==="date"?"AAAA-MM-DD":void 0}
        autocomplete="off"
        invalid=${re}
        describedBy=${L(S.name)}
      />`;return a`<${k} key=${S.name} id=${C} label=${S.label} hint=${S.kind==="list"?wc.list:void 0} error=${h[S.name]}>
      ${M}
    <//>`};return a`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${U} noValidate>
    ${i?a`<${P} ...${i} />`:null}
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Un campo vacío se quita de la nota. Renombrar la entrada, moverla a otro módulo o archivarla se hace con «Proponer un cambio»: lo aprueba otro revisor o administrador.
    </p>
    ${e.map(G)}
    <fieldset class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo>
      <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">Agregar un enlace</legend>
      <div class="group/filters grid items-start gap-3 p-3.5 [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5">
        <${k} id="enlace-campo" label="Campo">
          <${F}
            id="enlace-campo"
            value=${f}
            onChange=${S=>{u(S),t.onQuery("")}}
            options=${m.map(S=>({value:S.name,label:S.label}))}
          />
        <//>
        <${k} id=${Zo("enlace")} label=${w?.people?"Buscar a la persona":"Buscar la entrada"}>
          <${Pr}
            id=${Zo("enlace")}
            query=${t.query}
            results=${t.results}
            exclude=${E}
            busy=${t.busy}
            placeholder=${w?.people?"nombre o usuario":"título o ID"}
            notFound=${w?.people?"La búsqueda no encontró personas con ese nombre.":void 0}
            onQuery=${t.onQuery}
            onSearch=${()=>t.onSearch(w?.people?{tipo:"usuario"}:{})}
            onPick=${j}
          />
        <//>
      </div>
      ${$.length?a`<ul class="grid gap-1 p-0 list-none" aria-label="Relaciones que se agregan">
              ${$.map((S,C)=>a`<li key=${`${S.campo}:${S.destino}`}>
                  ${Ze(S.campo)}: <code>${S.destino}</code>
                  <${_} variant="ghost" size="sm" onClick=${()=>b(B=>B.filter((re,ae)=>ae!==C))}>Quitar<//>
                </li>`)}
            </ul>`:null}
    </fieldset>
    <${k} id=${Zo("motivo")} label="Motivo (opcional)" hint="Queda en el historial, con el cambio." error=${h.motivo}>
      <${q}
        id=${Zo("motivo")}
        value=${g}
        onInput=${S=>{x(S),y(C=>({...C,motivo:void 0}))}}
        maxLength=${co}
        autocomplete="off"
        invalid=${!!h.motivo}
        describedBy=${L("motivo",!0)}
      />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${n}>Guardar cambios<//>
      <${_} variant="secondary" disabled=${n} onClick=${l}>Cancelar<//>
    </div>
  </form>`}function er(){let[e,o]=v(null),[r,t]=v(null),n=Se(null),i=Se(!0);K(()=>()=>{i.current=!1,n.current?.abort()},[]);let s=async(p,d)=>{let c=new AbortController;n.current=c,t(null),o({sent:0,total:d.size});try{return await N.upload(p,d,(m,f)=>o({sent:m,total:f}),c.signal)}catch(m){i.current&&!c.signal.aborted&&t({error:Ce(m),similar:jt(m)});return}finally{n.current=null,i.current&&o(null)}},l=e!==null&&e.sent>=e.total;return{busy:e!==null,delivered:l,progress:e,failure:r,clear:()=>t(null),abort:()=>{l||n.current?.abort()},send:s}}var gr="Los campos deshabilitados todavía no se guardan: el servidor los recibirá en una próxima versión.",pt=["Desarrollo","Soporte","Calidad","Infraestructura","Producto","Proyectos"];function ki(e,o){return[{value:"",label:e},...o.map(([r,t])=>({value:r,label:t}))]}var Da=ki("Sin definir",pt.map(e=>[e,e])),Ec=[{value:"interno",label:"Personal de la empresa"},{value:"proveedor",label:"Proveedor externo"},{value:"temporal",label:"Temporal o pasante"}],Ia=ki("Sin definir",[["alta","Alta: detiene la operación"],["media","Media: molesta, pero se sigue"],["baja","Baja: puede esperar"]]),Sc=[{value:"activo",label:"Activo"},{value:"mantenimiento",label:"En mantenimiento"},{value:"retirado",label:"Retirado"}],Cc=ki("Sin definir",[["Manual","Manual"],["Contrato","Contrato"],["Técnico","Documento técnico"],["Acta","Acta"],["Pruebas","Pruebas"]]),Tc=[{value:"interna",label:"Interna: todo el equipo"},{value:"confidencial",label:"Confidencial: solo el proyecto"}];function Rc(e,o){return[{value:"",label:o},...(e??[]).filter(r=>r.active!==!1&&!r.service).map(r=>({value:r.user,label:`${r.name} (${r.user})`}))]}function $o(e,o){return[{value:"",label:o},...(e??[]).map(r=>({value:r.codigo,label:`${r.codigo} · ${r.titulo}`}))]}function Ba(e,o){return[{value:"",label:o},...(e??[]).map(r=>({value:r,label:Ge(r)}))]}var Kv=["archivo","proyecto","titulo","resumen","version","fecha"];function Ac({initial:e,draftKey:o,projects:r,modules:t,limits:n,progress:i,failure:s,onProjectChange:l,onSubmit:p,onCancel:d,onAbort:c}){let[m,f]=ye(o&&`${o}:valores`,e),[u,$]=ye(o&&`${o}:titulado`,!1),[b]=v(()=>JSON.stringify(m)!==JSON.stringify(e)),[g,x]=v(null),[h,y]=v({}),T=$e(),w=i!==null,E=i!==null&&i.sent>=i.total,j=(S,C)=>{f(B=>({...B,[S]:C,...S==="proyecto"?{modulo:""}:{}})),y(B=>B[S]?{...B,[S]:void 0}:B),S==="proyecto"&&l(C)},R=S=>{x(S),y(C=>({...C,archivo:void 0,titulo:void 0})),S&&!u&&f(C=>({...C,titulo:ci(S.name)}))},U=S=>{if(S.preventDefault(),w)return;let C=Vd(m,g,n);y(C);let B=Kv.find(re=>C[re]);B?T(`documento-${B}`):g&&p(m,g)},L=(S,C=!1)=>[C?`documento-${S}-hint`:"",h[S]?`documento-${S}-error`:""].filter(Boolean).join(" ")||void 0,G=[{value:"",label:m.proyecto?t?"Ninguno: es del proyecto":"Cargando los módulos…":"Elija primero el proyecto"},...(t??[]).map(S=>({value:S.id,label:`${S.codigo_modulo??S.id} · ${S.titulo}`}))];return a`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${U} noValidate>
    ${b&&!g?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">Se recuperó lo que había escrito. Vuelva a elegir el archivo: el navegador no lo conserva.</p>`:null}
    <${qo}
      id="documento-archivo"
      label="Archivo"
      file=${g}
      onChange=${R}
      accept=${n.formatos.map(S=>`.${S}`).join(",")}
      hint=${`Se guarda tal cual. Hasta ${Math.round(n.maxBytes/(1024*1024))} MB; formatos: ${n.formatos.join(", ")}. Sin macros.`}
      error=${h.archivo}
      disabled=${w}
    />
    <div class="grid gap-4 @min-[34rem]:grid-cols-2">
    <${k} id="documento-proyecto" label="Proyecto" error=${h.proyecto}>
      <${F}
        id="documento-proyecto"
        value=${m.proyecto}
        onChange=${S=>j("proyecto",S)}
        options=${$o(r,"Elija un proyecto")}
        invalid=${!!h.proyecto}
        describedBy=${L("proyecto")}
        disabled=${w}
      />
    <//>
    <${k} id="documento-modulo" label="Módulo" hint="Si el documento trata de un módulo, queda en su carpeta doc/; si no, en la del proyecto.">
      <${F}
        id="documento-modulo"
        value=${m.modulo}
        onChange=${S=>j("modulo",S)}
        options=${G}
        describedBy="documento-modulo-hint"
        disabled=${w||!m.proyecto||!t}
      />
    <//>
    </div>
    <${k} id="documento-titulo" label="Título" error=${h.titulo}>
      <${q}
        id="documento-titulo"
        value=${m.titulo}
        onInput=${S=>{$(!0),j("titulo",S)}}
        maxLength=${120}
        autocomplete="off"
        invalid=${!!h.titulo}
        describedBy=${L("titulo")}
        disabled=${w}
      />
    <//>
    <${k} id="documento-resumen" label="Resumen (opcional)" hint="Qué contiene y para qué sirve: lo leen las búsquedas." error=${h.resumen}>
      <${ie}
        id="documento-resumen"
        value=${m.resumen}
        onInput=${S=>j("resumen",S)}
        rows=${4}
        maxLength=${Yo}
        invalid=${!!h.resumen}
        describedBy=${L("resumen",!0)}
        disabled=${w}
      />
    <//>
    <div class="grid gap-4 @min-[34rem]:grid-cols-2">
      <${k} id="documento-version" label="Versión" error=${h.version}>
        <${q}
          id="documento-version"
          value=${m.version}
          onInput=${S=>j("version",S)}
          maxLength=${20}
          autocomplete="off"
          invalid=${!!h.version}
          describedBy=${L("version")}
          disabled=${w}
        />
      <//>
      <${k} id="documento-fecha" label="Fecha del documento (opcional)" error=${h.fecha}>
        <${q}
          id="documento-fecha"
          type="date"
          value=${m.fecha}
          onInput=${S=>j("fecha",S)}
          invalid=${!!h.fecha}
          describedBy=${L("fecha")}
          disabled=${w}
        />
      <//>
    </div>
    <p class="wrap-anywhere text-nota text-tenue">${gr}</p>
    <div class="grid gap-4 @min-[34rem]:grid-cols-2">
      <${k} id="documento-clase" label=${a`Clase<${ke} />`}>
        <${F} id="documento-clase" value="" onChange=${()=>{}} options=${Cc} disabled />
      <//>
      <${k} id="documento-confidencialidad" label=${a`Quién puede verlo<${ke} />`}>
        <${F} id="documento-confidencialidad" value="interna" onChange=${()=>{}} options=${Tc} disabled />
      <//>
      <${k} id="documento-responsable" label=${a`Quién lo mantiene al día<${ke} />`}>
        <${F} id="documento-responsable" value="" onChange=${()=>{}} options=${[{value:"",label:"Sin definir"}]} disabled />
      <//>
      <${k} id="documento-revisar" label=${a`Revisar de nuevo el (opcional)<${ke} />`}>
        <${q} id="documento-revisar" type="date" value="" onInput=${()=>{}} disabled />
      <//>
    </div>
    <${Jo} id="documento-progreso" progress=${i} failure=${s} />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${w}>Registrar documento<//>
      <${_} variant="secondary" disabled=${E} onClick=${w?c:d}>${w?"Cancelar el envío":"Cancelar"}<//>
    </div>
  </form>`}var Qe=/^[A-Z0-9]{2,8}$/,Qv=/^[A-Z0-9]{2,8}$/,Wv=/^[a-z0-9]+(-[a-z0-9]+)*$/,Yv=/^[a-z0-9-]+$/,Pc=/^\S{1,120}$/,Dc="La rama se escribe sin espacios, como master o development.";function Oa(e){return e.split(`
`).map(o=>o.trim()).filter(Boolean)}function Ic(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,50).replace(/-+$/g,"")||"sin-titulo"}function Bc(){return{codigo:"",nombre:"",descripcion:"",slug:"",tecnologias:"",repositorios:"",rama_principal:"",familia:""}}function Oc(e){let o={};Qe.test(e.codigo.trim().toUpperCase())||(o.codigo="Use de 2 a 8 letras sin tilde o números, como ERP.");let r=e.nombre.trim();(r.length<3||r.length>113)&&(o.nombre="Escriba entre 3 y 113 caracteres.");let t=e.descripcion.trim();(t.length<10||t.length>2e3)&&(o.descripcion="Escriba entre 10 y 2000 caracteres.");let n=e.slug.trim();n&&(!Wv.test(n)||n.length>60)&&(o.slug="Use minúsculas sin tilde, números y guiones, hasta 60 caracteres.");let i=e.familia.trim();i&&(!Yv.test(i)||i.length>60)&&(o.familia="Use minúsculas sin tilde, números y guiones, hasta 60 caracteres.");let s=Oa(e.tecnologias);(s.length>30||s.some(d=>d.length>60))&&(o.tecnologias="Hasta 30, una por línea, de hasta 60 caracteres.");let l=Oa(e.repositorios);(l.length>30||l.some(d=>d.length>300||/\s/.test(d)))&&(o.repositorios="Hasta 30 direcciones, una por línea y sin espacios.");let p=e.rama_principal.trim();return p&&!Pc.test(p)&&(o.rama_principal=Dc),o}function qc(e){let o=e.slug.trim(),r=e.familia.trim(),t=e.rama_principal.trim();return{codigo:e.codigo.trim().toUpperCase(),nombre:e.nombre.trim(),descripcion:e.descripcion.trim(),...o?{slug:o}:{},tecnologias:Oa(e.tecnologias),repositorios:Oa(e.repositorios),...t?{rama_principal:t}:{},...r?{familia:r}:{}}}function Mc(){return{codigo:"",titulo:"",descripcion:"",repositorio:"",rama_principal:""}}function Nc(e,o=204800,r=[]){let t={};Qv.test(e.codigo.trim().toUpperCase())||(t.codigo="Use de 2 a 8 letras sin tilde o números, como CXC.");let n=e.titulo.trim();(n.length<3||n.length>120)&&(t.titulo="Escriba entre 3 y 120 caracteres."),new TextEncoder().encode(e.descripcion.trim()).length>o&&(t.descripcion=`La descripción supera los ${Math.floor(o/1024)} KB que admite una sección: acórtela.`),e.repositorio&&!r.includes(e.repositorio)&&(t.repositorio="Elija uno de los repositorios del proyecto.");let i=e.rama_principal.trim();return i&&!Pc.test(i)&&(t.rama_principal=Dc),t}function jc(e){let o=e.descripcion.trim(),r=e.rama_principal.trim();return{codigo:e.codigo.trim().toUpperCase(),titulo:e.titulo.trim(),...o?{descripcion:o}:{},...e.repositorio?{repositorio:e.repositorio}:{},...r?{rama_principal:r}:{}}}var Xv=[{key:"todos",label:"Todos"},{key:"pendientes",label:"Con pendientes"},{key:"al-dia",label:"Al día"}];function Dr(e){return e.pendientes_de_verificacion??0}function zc(e){return{proyectos:e.length,modulos:e.reduce((o,r)=>o+(r.modulos??0),0),documentos:e.reduce((o,r)=>o+(r.documentos??0),0),pendientes:e.reduce((o,r)=>o+Dr(r),0)}}function Fc(e,o){return o==="pendientes"?Dr(e)>0:o==="al-dia"?Dr(e)===0:!0}function Uc(e){return Xv.map(o=>({...o,count:e.filter(r=>Fc(r,o.key)).length}))}function Mo(e){return e.replace(/^[a-z][a-z0-9+.-]*:\/\/[^/]+\//i,"").replace(/^[^@/\s]+@[^:/\s]+:/,"").replace(/\.git$/i,"").replace(/\/+$/,"")||e}function qa(e){return[...new Set(e.flatMap(o=>o.familia?[o.familia]:[]))].sort()}function Vc(e){let[o,...r]=e.repositorios??[];return o?`${e.codigo} · ${Mo(o)}${r.length?` y ${r.length} más`:""}`:e.codigo}function Lc(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase()}function Hc(e,{tab:o,text:r,familia:t=""}){let n=Lc(r.trim());return e.filter(i=>Fc(i,o)&&(!t||i.familia===t)&&(!n||Lc(`${i.titulo} ${i.codigo} ${i.familia??""}`).includes(n)))}var Gc="documento-nuevo",ct="El archivo se está enviando: si sale ahora, el envío se cancela. ¿Salir de todos modos?",ut="El servidor ya recibió el archivo y lo está guardando: si sale ahora, no verá el resultado (revíselo después en Documentos). ¿Salir de todos modos?";function Kc({params:e}){let o=Qe.test(e.proyecto??"")?e.proyecto??"":"",r=o&&He.test(e.modulo??"")?e.modulo??"":"",[t,n]=ye(`${Gc}:proyecto`,o),i=O("/projects"),s=O("/config"),l=O(Qe.test(t)?`/projects/${t}/modules`:null),p=er(),d=oo(p.busy,p.delivered?ut:ct),c=async($,b)=>{let g=await p.send(Gd($,b.name),b);g&&(d(),V({kind:"ok",title:"Documento registrado",detail:`${g.id}, commit ${de(g.commit)}`}),Pe(`/documentos/${g.id}`))},m=()=>{p.abort(),V({kind:"ok",title:"Envío cancelado",detail:"El documento no se registró."})},f=a`<${H} label="Preparando el formulario" />`,u=i.error??s.error;return u?f=a`<${P}
      ...${u}
      onRetry=${()=>{i.reload(),s.reload()}}
    />`:i.data&&s.data&&(f=a`<${Ac}
      initial=${Ud(o,r)}
      draftKey=${Gc}
      projects=${i.data}
      modules=${t&&!l.loading?l.data:void 0}
      limits=${{formatos:s.data.formatos,maxBytes:s.data.limites.maxDocumentBytes}}
      progress=${p.progress}
      failure=${p.failure}
      onProjectChange=${n}
      onSubmit=${c}
      onCancel=${()=>Pe("/documentos")}
      onAbort=${m}
    />`),a`<${J} title="Registrar documento">
    ${l.error?a`<${P} ...${l.error} onRetry=${l.reload} />`:null}
    ${f}
  <//>`}function Qc({params:e}){let o=e.id??"",r=He.test(o),t=Oe(),n=ve(t?.user.role??"","admin"),i=O(r?`/documents/${o}`:null),[s,l]=v("view"),p=O(r&&s==="view"?`/documents/${o}/versions`:null),d=O(s==="version"?"/config":null),c=er(),m=oo(c.busy,c.delivered?ut:ct),f=$e(),[u,$]=v(void 0),[b,g]=v(null),[x,h]=v(""),[y,T]=v(""),w=i.data,E=w?.frontmatter.tipo==="documento",j=M=>{c.clear(),l(M),f(eo)},R=()=>{i.reload(),p.reload()},U=te(async M=>{$(M?.commit??"vigente");try{let X=await N.download(Qd(o,M?.commit));cr(X.blob,st(X.disposition)),X.integro||V({kind:"error",title:"El archivo no coincide con el registrado",detail:"Su huella SHA-256 ya no es la que se guardó al subirlo: se cambió fuera del panel. Revíselo en Salud."})}finally{$(void 0)}}),L=async(M,X)=>{let se=await c.send(Kd(o,M,X.name),X);se&&(m(),V({kind:"ok",title:`Versión ${se.version} subida`,detail:`Commit ${de(se.commit)}`}),i.reload(),j("view"))},G=()=>{c.abort(),V({kind:"ok",title:"Envío cancelado",detail:"El documento sigue con la versión que tenía."})},S=te(async M=>{if(!w)return;let X=await N.post(`/entries/${o}/restore`,{commit:M.commit,expected_version:w.version,motivo:x.trim()});V({kind:"ok",title:`Volvió a la versión ${M.version}`,detail:`Con su archivo, ${M.archivo}; commit ${de(X.commit)}.`}),R()}),C=M=>{h(""),T(""),g(M)},B=async()=>{if(!b)return;let M=x.trim();if(M.length<5||M.length>co){T(`Explique el motivo en 5 a ${co} caracteres: queda en el historial.`),f("documento-restaurar-motivo");return}await S.run(b),g(null)};if(!r)return a`<${J} title="Documento">
      <${Re} title="No existe ese documento.">${n?a`<${Q} to="/documentos">Volver a Documentos<//>`:null}<//>
    <//>`;let re=i.loading&&!w?a`<${H} label="Cargando el documento" />`:null;w&&!E?re=a`<${Re} title=${`${o} no es un documento.`}><${Q} to=${`/entradas/${o}`}>Abrir la entrada<//><//>`:w&&s==="version"?re=d.error?a`<${P} ...${d.error} onRetry=${d.reload} />`:d.data?a`<${yc}
            current=${w.frontmatter.version}
            limits=${{formatos:d.data.formatos,maxBytes:d.data.limites.maxDocumentBytes}}
            progress=${c.progress}
            failure=${c.failure}
            onSubmit=${L}
            onCancel=${()=>j("view")}
            onAbort=${G}
          />`:a`<${H} label="Preparando el formulario" />`:w&&(re=a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota"><code>${w.id}</code></p>
      <${hc} entry=${w} />
      <section class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="documento-versiones">
        <${D} level=${2} id="documento-versiones">Versiones<//>
        ${p.error?a`<${P} ...${p.error} onRetry=${p.reload} />`:null}
        ${p.data?a`<${xc}
                versions=${p.data.versiones}
                downloading=${U.busy?u:void 0}
                onDownload=${U.run}
                onRestore=${n?C:void 0}
              />`:p.loading?a`<${H} label="Cargando las versiones" />`:null}
      </section>`);let ae=w&&E&&s==="view"?a`<${_} busy=${U.busy&&u==="vigente"} onClick=${()=>U.run(void 0)}>Descargar<//>
          ${n?a`<${_} variant="secondary" onClick=${()=>j("version")}>Nueva versión<//>
                  <${Q} to=${`/entradas/${o}`} variant="secondary">Editar la ficha<//>`:null}`:null,je=w?String(w.frontmatter.titulo??o):o;return a`<${J} title=${s==="version"?`Nueva versión de ${je}`:je} actions=${ae}>
    ${i.error?a`<${P} ...${i.error} onRetry=${i.reload} />`:null}
    ${re}
    <${Te}
      id="documento-restaurar"
      open=${b!==null}
      title="¿Volver a esta versión?"
      description=${b?`El documento vuelve a la versión ${b.version} (${Y(b.fecha)}) con su archivo, ${b.archivo}. Es un cambio nuevo: el historial conserva todo.`:""}
      confirmLabel="Restaurar"
      busy=${S.busy}
      onConfirm=${B}
      onCancel=${()=>g(null)}
    >
      <${k} id="documento-restaurar-motivo" label="Motivo" error=${y}>
        <${ie}
          id="documento-restaurar-motivo"
          value=${x}
          onInput=${M=>{h(M),T("")}}
          rows=${3}
          maxLength=${co}
          invalid=${!!y}
          describedBy=${y?"documento-restaurar-motivo-error":void 0}
          required
        />
      <//>
    <//>
  <//>`}function Do(e,o,r,t){K(()=>{if(e===void 0)return;let n=Xd(o,r,e);n!==o&&t(n)},[e,o])}var Ma=new Map;function Ro(e,o,r){let[t,n]=v(()=>{let s=Ma.has(e)?Ma.get(e):o;if(!r)return s;let l=r(s);return Ma.set(e,l),l});return[t,s=>{Ma.set(e,s),n(s)}]}var Na=50,Yc=200,Wc={proyecto:"",modulo:"",q:"",orden:""},Xc=["proyecto","modulo","q","orden"],Jv=[{value:"",label:"Lo más reciente primero"},{value:"antiguo",label:"Lo más antiguo primero"}];function Zv(e,o){let r=new URLSearchParams({limit:String(Na),orden:e.orden==="antiguo"?"antiguo":"reciente"});return o&&r.set("cursor",String(o)),e.proyecto&&r.set("project",e.proyecto),e.modulo&&r.set("modulo",e.modulo),e.q.trim()&&r.set("q",e.q.trim()),`/documents?${r}`}function eh(e){let o=Qe.test(e.proyecto??"")?e.proyecto??"":"",r={proyecto:o,modulo:o&&He.test(e.modulo??"")?e.modulo??"":"",q:(e.q??"").trim().slice(0,Yc),orden:e.orden==="antiguo"?"antiguo":""};return Xc.some(t=>r[t])?r:void 0}function oh(e){let o={};for(let r of Xc)e[r]&&(o[r]=e[r]);return o}function Jc({params:e={}}){let[o,r]=Ro("documentos",{filters:Wc,offset:0},b=>{let g=eh(e);return g?{filters:g,offset:0}:b}),{filters:t}=o,[n,i]=v(t.q),s=O("/projects"),l=O(Qe.test(t.proyecto)?`/projects/${t.proyecto}/modules`:null),p=O(Zv(t,o.offset));Do(p.data?.total,o.offset,Na,b=>r({filters:t,offset:b}));let d=b=>{r({filters:b,offset:0}),Ft("/documentos",oh(b))},c=b=>{b.preventDefault(),d({...t,q:n.trim()})},m=()=>{i(""),d(Wc)},f=t.proyecto&&!l.loading?l.data??[]:[],u=[{value:"",label:t.proyecto?l.loading?"Cargando los módulos…":"Todos":"Elija un proyecto"},...f.map(b=>({value:b.id,label:`${b.codigo_modulo??b.id} · ${b.titulo}`}))],$=a`<${Q} to=${Lo("/documentos/nuevo",{proyecto:t.proyecto,modulo:t.modulo})} variant="primary">Registrar documento<//>`;return a`<${J}
    help=${Fe("/documentos")} title="Documentos" actions=${$}>
    <form class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="search" aria-label="Buscar documentos" onSubmit=${c}>
      <${k} id="documentos-q" label="Buscar" hint="Palabras del título, del nombre del archivo o del resumen.">
        <${q}
          id="documentos-q"
          type="search"
          value=${n}
          onInput=${i}
          placeholder="manual de cobranza"
          maxLength=${Yc}
          autocomplete="off"
          describedBy="documentos-q-hint"
        />
      <//>
      <${k} id="documentos-proyecto" label="Proyecto">
        <${F}
          id="documentos-proyecto"
          value=${t.proyecto}
          onChange=${b=>d({...t,proyecto:b,modulo:""})}
          options=${$o(s.data,"Todos")}
        />
      <//>
      <${k} id="documentos-modulo" label="Módulo">
        <${F}
          id="documentos-modulo"
          value=${t.modulo}
          onChange=${b=>d({...t,modulo:b})}
          options=${u}
          disabled=${!t.proyecto||l.loading}
        />
      <//>
      <${k} id="documentos-orden" label="Orden" wide>
        <${F} id="documentos-orden" value=${t.orden} onChange=${b=>d({...t,orden:b})} options=${Jv} />
      <//>
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${_} type="submit">Buscar<//>
        <${_} variant="secondary" disabled=${!Object.values(t).some(Boolean)&&!n} onClick=${m}>Quitar los filtros<//>
      </div>
    </form>
    ${s.error?a`<${P} ...${s.error} onRetry=${s.reload} />`:null}
    ${l.error?a`<${P} ...${l.error} onRetry=${l.reload} />`:null}
    ${p.error?a`<${P} ...${p.error} onRetry=${p.reload} />`:null}
    ${p.data?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${W(p.data.total,"documento","documentos")}</p>
            <${Pa} documents=${p.data.documentos} />
            ${p.data.total>Na?a`<${po}
                    offset=${o.offset}
                    limit=${Na}
                    total=${p.data.total}
                    busy=${p.loading}
                    onChange=${b=>r({filters:t,offset:b})}
                  />`:null}`:p.loading?a`<${H} label="Cargando los documentos" />`:null}
  <//>`}var rh={verificada:{tone:"ok",label:"Verificada"},"sin-verificar":{tone:"warn",label:"Sin verificar"},devuelta:{tone:"danger",label:"Devuelta"},catalogo:{tone:"info",label:"Catálogo"},referencia:{tone:"neutral",label:"Referencia"}};function Zc({value:e}){let o=typeof e=="string"?rh[e]:void 0;return o?a`<${Z} tone=${o.tone} dot>${o.label}<//>`:typeof e=="string"&&e?e:"—"}var th=[{key:"entrada",label:"Entrada",render:e=>a`<${Ke} mark=${a`<${Co} type=${e.tipo} />`} to=${`/entradas/${e.id}`} title=${e.titulo} id=${e.id} detail=${e.fragmento} />`},{key:"tipo",label:"Tipo",nowrap:!0,render:e=>Ge(e.tipo)},{key:"proyecto",label:"Proyecto",nowrap:!0,render:e=>e.proyecto??"—"},{key:"estado",label:"Estado",nowrap:!0,render:e=>a`<${ko} value=${e.estado} />`},{key:"verificacion",label:"Verificación",nowrap:!0,render:e=>a`<${To} value=${e.verificacion} />`},{key:"actualizado",label:"Actualizada",nowrap:!0,render:e=>Be(e.actualizado)}],ah={key:"confianza",label:"Confianza",nowrap:!0,render:e=>a`<${Zc} value=${e.confianza} />`};function mt({entries:e,caption:o="Entradas",empty:r="No hay entradas con esos filtros.",verification:t=!0,confidence:n=!1,action:i}){let s=th.filter(l=>t||l.key!=="verificacion").map(l=>n&&l.key==="verificacion"?ah:l);return i&&s.push({key:"accion",label:i.label,nowrap:!0,render:i.render}),a`<${ce} caption=${o} columns=${s} rows=${e} rowKey=${l=>l.id} empty=${r} />`}var nh="Cargando las entradas…";function ih(e,o,r){return r?o<=e?W(e,"resultado","resultados"):`${e?`${W(e,"resultado","resultados")} con todas las palabras y`:"Ningún resultado con todas las palabras;"} ${o-e} con la mayoría de ellas`:W(e,"entrada","entradas")}function eu({data:e,loading:o,searching:r,offset:t,limit:n,onPage:i}){if(!e)return o?a`<${H} label="Cargando las entradas" />`:null;let s=e.results??e.entries??[],l=ih(e.total,s.length,r);return a`<div class="group/results group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-busy=${o?"true":void 0}>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${o?nh:l}</p>
    <${mt} entries=${s} confidence=${r} />
    ${e.total>n?a`<${po} offset=${t} limit=${n} total=${e.total} busy=${o} onChange=${i} />`:null}
  </div>`}var ou={value:"*",label:"Todos, también las tablas"},Ir={q:"",proyecto:"",familia:"",tipo:"",excluir:"",modulo:"",estado:"",etiqueta:"",desde:"",orden:"",verificacion:""},ru=["vigente","borrador","obsoleto","archivado","reportado","en-analisis","resuelto","descartado","propuesta","aceptada","reemplazada","rechazada"],tu=[{value:"",label:"Actualizadas primero"},{value:"creado",label:"Creadas primero"},{value:"titulo",label:"Por título"}],ja=[{value:"fix,funcionalidad,opcion-nueva",label:"Cambios (fix, funcionalidad y opción nueva)"},{value:"fix,funcionalidad,decision,conocimiento,opcion-nueva,arquitectura",label:"Conocimiento (todos sus tipos)"},{value:"proyecto,modulo,opcion,documento",label:"Catálogo (proyecto, módulo, opción y documento)"}],au=/^\d{4}-\d{2}-\d{2}$/,nu=Object.keys(Ir);function iu(e,o,r=[]){let t={...Ir,...e},n=new URLSearchParams({limit:String(50)});o&&n.set("cursor",String(o)),t.proyecto&&n.set("project",t.proyecto),t.familia&&n.set("familia",t.familia);let i=t.tipo.split(",");t.tipo?t.tipo!=="*"&&n.set("tipo",t.excluir&&r.length?r.filter(l=>!i.includes(l)).join(","):t.tipo):n.set("excluir_tipo","tabla"),t.modulo&&n.set("modulo",t.modulo),t.estado&&n.set("estado",t.estado),t.etiqueta.trim()&&n.set("tags",t.etiqueta.trim());let s=t.q.trim();return s?(n.set("q",s),`/entries/search?${n}`):(t.verificacion&&n.set("verificacion",t.verificacion),au.test(t.desde)&&n.set("actualizado_desde",t.desde),t.orden&&n.set("orden",t.orden),`/entries?${n}`)}function su(e){let o={};for(let r of nu)e[r]&&(o[r]=e[r]);return o}function lu(e){let o=nu.filter(r=>typeof e[r]=="string"&&e[r]!=="");if(o.length)return{...Ir,...Object.fromEntries(o.map(r=>[r,e[r]]))}}function du(e){return e.desde&&!au.test(e.desde)?{desde:"Escriba la fecha como AAAA-MM-DD."}:{}}function pu(e){return!!(e.modulo||e.excluir||e.familia||e.verificacion||e.etiqueta||e.desde||e.orden)}var sh=[{value:"",label:"Todas"},{value:"pendiente",label:"Pendientes (como la cola)"},{value:"verificado",label:"Verificadas"},{value:"devuelta",label:"Devueltas a su autor"},{value:"no-verificable",label:"No verificables"}],lh=[{value:"",label:"Todos"},...ru.map(e=>({value:e,label:e}))];function dh(e){return Object.values(e).some(Boolean)}var mu="Escriba al menos 2 caracteres, o deje el campo vacío para ver la lista.";function ph(e,o,r={}){let t=o?.trim()??"",n=lu({...r,q:t.length>=2?t:""});return n?{filters:n,offset:0}:e}function fu({params:e={}}){let[o,r]=Ro("entradas",{filters:Ir,offset:0},E=>ph(E,e.q,e)),t=(e.q?.trim()??"").length===1,[n,i]=v({q:t?e.q?.trim()??"":o.filters.q,etiqueta:o.filters.etiqueta,desde:o.filters.desde}),[s,l]=v(t?{q:mu}:{}),p=O("/projects"),d=O("/config"),{filters:c}=o,m=O(c.proyecto?`/projects/${c.proyecto}/modules`:null),f=O(iu(c,o.offset,d.data?.tipos??[]));Do(f.data?.total,o.offset,50,E=>r({filters:c,offset:E}));let u=E=>{r({filters:E,offset:0}),Ft("/entradas",su(E))},$=(E,j)=>{i({...n,[E]:j}),l({...s,[E]:""})},b=E=>{E.preventDefault();let j={...c,q:n.q.trim(),etiqueta:n.etiqueta.trim(),desde:n.desde.trim()},R={...du(j),...j.q.length===1?{q:mu}:{}};l(R),!Object.values(R).some(Boolean)&&(u(j),f.reload())},g=()=>{i({q:"",etiqueta:"",desde:""}),l({}),u(Ir)},x=qa(p.data??[]),h=c.q!=="",y=[{value:"",label:c.proyecto?"Todos":"Elija un proyecto"},...(m.data??[]).map(E=>({value:E.id,label:`${E.codigo_modulo??E.id} · ${E.titulo}`}))],T=a`<${Q} to="/entradas/eliminadas" variant="secondary">Eliminadas<//>
    <${Q} to=${Lo("/entradas/nueva",{proyecto:c.proyecto})} variant="primary">Nueva entrada<//>`,w=(E,j=!1)=>[s[E]?`entradas-${E}-error`:"",j?"entradas-nota":""].filter(Boolean).join(" ")||void 0;return a`<${J}
    help=${Fe("/entradas")} title="Entradas" actions=${T}>
    <form class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="search" aria-label="Buscar entradas" onSubmit=${b}>
      <${k} id="entradas-q" label="Buscar" error=${s.q} wide>
        <${q}
          id="entradas-q"
          type="search"
          value=${n.q}
          onInput=${E=>$("q",E)}
          placeholder="cobro duplicado"
          maxLength=${500}
          autocomplete="off"
          invalid=${!!s.q}
          describedBy=${w("q",!0)}
        />
      <//>
      <${k} id="entradas-proyecto" label="Proyecto">
        <${F}
          id="entradas-proyecto"
          value=${c.proyecto}
          onChange=${E=>u({...c,proyecto:E,familia:"",modulo:""})}
          options=${$o(p.data,"Todos")}
        />
      <//>
      <${k} id="entradas-tipo" label="Tipo" wide>
        <${F}
          id="entradas-tipo"
          value=${c.tipo}
          onChange=${E=>u({...c,tipo:E,excluir:E&&E!=="*"?c.excluir:""})}
          options=${[...Ba(d.data?.tipos,"Todos menos las tablas del mapa"),ou,...ja]}
        />
      <//>
      <${k} id="entradas-estado" label="Estado">
        <${F} id="entradas-estado" value=${c.estado} onChange=${E=>u({...c,estado:E})} options=${lh} />
      <//>
      <div class="flex flex-wrap items-center gap-x-4 gap-y-3 [grid-column:1_/_-1]">
      <details class="open:basis-full [&>div]:grid [&>div]:items-start [&>div]:gap-3 [&>summary]:w-fit [&>div]:mt-3 [&>summary]:text-nota [&>summary]:font-medium [&>summary]:text-accion [&>div]:animate-cae [&>div]:[grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))]" open=${pu(c)}>
        <summary>Más filtros: módulo, familia, verificación, etiqueta, fecha y orden</summary>
        <div>
          <${k} id="entradas-modulo" label="Módulo">
            <${F}
              id="entradas-modulo"
              value=${c.modulo}
              onChange=${E=>u({...c,modulo:E})}
              options=${y}
              disabled=${!c.proyecto}
            />
          <//>
          <div class="flex items-center min-h-8.5 self-end">
            <${qe}
              id="entradas-excluir"
              checked=${c.excluir==="1"}
              disabled=${!c.tipo||c.tipo==="*"}
              onChange=${E=>u({...c,excluir:E?"1":""})}
              label="Todos menos el tipo elegido"
            />
          </div>
          ${x.length?a`<${k} id="entradas-familia" label="Familia" hint="Todos los proyectos de la familia, como los forks de un mismo producto.">
                  <${F}
                    id="entradas-familia"
                    value=${c.familia??""}
                    onChange=${E=>u({...c,familia:E,proyecto:"",modulo:""})}
                    options=${[{value:"",label:"Todas"},...x.map(E=>({value:E,label:E}))]}
                    describedBy="entradas-familia-hint"
                  />
                <//>`:null}
          <${k} id="entradas-verificacion" label="Verificación">
            <${F}
              id="entradas-verificacion"
              value=${h?"":c.verificacion}
              onChange=${E=>u({...c,verificacion:E})}
              options=${sh}
              describedBy="entradas-nota"
              disabled=${h}
            />
          <//>
          <${k} id="entradas-etiqueta" label="Etiqueta" error=${s.etiqueta}>
            <${q}
              id="entradas-etiqueta"
              value=${n.etiqueta}
              onInput=${E=>$("etiqueta",E)}
              placeholder="cobranza"
              maxLength=${60}
              autocomplete="off"
            />
          <//>
          <${k} id="entradas-desde" label="Actualizadas desde" error=${s.desde}>
            <${q}
              id="entradas-desde"
              value=${n.desde}
              onInput=${E=>$("desde",E)}
              placeholder="AAAA-MM-DD"
              maxLength=${10}
              autocomplete="off"
              invalid=${!!s.desde}
              describedBy=${w("desde",!0)}
              disabled=${h}
            />
          <//>
          <${k} id="entradas-orden" label="Orden">
            <${F}
              id="entradas-orden"
              value=${h?"":c.orden}
              onChange=${E=>u({...c,orden:E})}
              options=${tu}
              describedBy="entradas-nota"
              disabled=${h}
            />
          <//>
        </div>
      </details>
      <details class="open:basis-full text-nota text-suave [&_ol]:grid [&_ol]:gap-1 [&>summary]:w-fit [&_ol]:max-w-3xl [&_p]:mt-1.5 [&_ol]:mt-1.5 [&_ol]:pl-5 [&_ol]:list-decimal group-[:not([data-portada])]/page-header:[&>summary]:text-accion-2 group-[&]/page-header-portada:text-white group-[&]/page-header-portada:[&>summary]:text-white [&>summary]:font-medium [&>summary]:text-accion [&_p]:[max-width:72ch] [&_ol]:animate-cae">
        <summary>Cómo se ordena la lista</summary>
        <p id="entradas-nota" class="text-nota">
          Con texto, primero van las entradas que tienen todas las palabras, por relevancia y confianza: lo verificado sube; lo devuelto, el catálogo y las tablas sin descripción bajan. La búsqueda no filtra por verificación ni por fecha, ni cambia de orden. Sin texto, el orden es el elegido. «Pendientes» cuenta lo mismo que la cola de verificación. La dirección de la página lleva los filtros: cópiela para compartir la lista.
        </p>
      </details>
      <span class="flex flex-wrap items-center gap-2 ml-auto">
        <${_} type="submit">Buscar<//>
        <${_} variant="secondary" disabled=${!dh(c)&&!n.q&&!n.etiqueta&&!n.desde} onClick=${g}>Quitar los filtros<//>
      </span>
      </div>
    </form>
    ${p.error?a`<${P} ...${p.error} onRetry=${p.reload} />`:null}
    ${d.error?a`<${P} ...${d.error} onRetry=${d.reload} />`:null}
    ${f.error?a`<${P} ...${f.error} onRetry=${f.reload} />`:null}
    <${eu}
      data=${f.data}
      loading=${f.loading}
      searching=${h}
      offset=${o.offset}
      limit=${50}
      onPage=${E=>r({filters:c,offset:E})}
    />
  <//>`}function gu({rows:e,onRestore:o}){let r=[{key:"entrada",label:"Entrada",render:t=>a`<strong>${t.titulo}</strong><br /><code>${t.id}</code>`},{key:"tipo",label:"Tipo",nowrap:!0,render:t=>Ge(t.tipo)},{key:"eliminada",label:"Eliminada",nowrap:!0,render:t=>a`${Y(t.eliminada_en)}<br /><span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${t.eliminada_por}</span>`},{key:"motivo",label:"Motivo",render:t=>a`${t.motivo??"—"}${t.propuesta?a`<br /><${Q} to=${`/propuestas/${t.propuesta}`}>${t.propuesta}<//>`:null}`},...o?[{key:"accion",label:"Acción",nowrap:!0,render:t=>a`<${_} variant="secondary" size="sm" onClick=${()=>o(t)}>Restaurar<//>`}]:[]];return a`<${ce}
    caption="Entradas eliminadas"
    columns=${r}
    rows=${e}
    rowKey=${t=>t.id}
    empty="No hay entradas eliminadas en estas páginas."
  />`}var ch=20,Ei=500;function bu({params:e={}}){let o=Oe(),r=ve(o?.user.role??"","admin"),[t,n]=v(e.proyecto??""),[i,s]=v({key:"",rows:[],next:void 0}),[l,p]=v(null),[d,c]=v(""),[m,f]=v(""),u=$e(),$=O("/projects"),b=`/entries/deleted?${new URLSearchParams({limit:String(ch),...t?{project:t}:{}})}`,g=O(b),x=`${b}@${g.data?.results[0]?.commit??""}`,h=i.key===x?i:{key:x,rows:[],next:g.data?.next_cursor},y=te(async()=>{if(!h.next)return;let R=await N.get(`${b}&cursor=${h.next}`);s({key:x,rows:[...h.rows,...R.results],next:R.next_cursor})}),T=te(async R=>{let U=await N.post(`/entries/${R.id}/restore`,{motivo:d.trim()});V({kind:"ok",title:`${R.id} restaurada`,detail:`Commit ${de(U.commit??"")}`}),s({key:"",rows:[],next:void 0}),g.reload()}),w=R=>{c(""),f(""),p(R)},E=async()=>{if(!l)return;let R=d.trim();if(R.length<5||R.length>Ei){f(`Explique el motivo en 5 a ${Ei} caracteres: queda en el historial.`),u("eliminada-motivo");return}await T.run(l),p(null)},j=g.data?[...g.data.results,...h.rows]:[];return a`<${J} title="Entradas eliminadas">
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Lo que se eliminó de la base, de lo más reciente a lo más antiguo, con quién lo eliminó, cuándo y el motivo de la propuesta que lo hizo. ${r?"Restaurar devuelve la entrada como estaba antes de eliminarse; un documento vuelve con su archivo.":"Restaurar lo hace el administrador."}
    </p>
    <div class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${k} id="eliminadas-proyecto" label="Proyecto">
        <${F} id="eliminadas-proyecto" value=${t} onChange=${n} options=${$o($.data,"Todos")} />
      <//>
    </div>
    ${g.error?a`<${P} ...${g.error} onRetry=${g.reload} />`:null}
    ${g.data?a`<${gu} rows=${j} onRestore=${r?w:void 0} />`:g.loading?a`<${H} label="Cargando lo eliminado" />`:null}
    ${h.next?a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} variant="secondary" busy=${y.busy} onClick=${()=>y.run()}>Ver más<//></div>`:null}
    <${Te}
      id="restaurar-eliminada"
      open=${l!==null}
      title=${l?`¿Restaurar ${l.id}?`:""}
      description="Vuelve como estaba antes de eliminarse, en su lugar de siempre. Es un cambio nuevo: el historial conserva todo."
      confirmLabel="Restaurar"
      busy=${T.busy}
      onConfirm=${E}
      onCancel=${()=>p(null)}
    >
      <${k} id="eliminada-motivo" label="Motivo" error=${m}>
        <${ie}
          id="eliminada-motivo"
          value=${d}
          onInput=${R=>{c(R),f("")}}
          rows=${3}
          maxLength=${Ei}
          invalid=${!!m}
          describedBy=${m?"eliminada-motivo-error":void 0}
          required
        />
      <//>
    <//>
  <//>`}var $u=5,za=120,vu=30,hu={fix:"estado_cambio",funcionalidad:"estado_cambio",decision:"estado_decision"},Br={estado_cambio:["reportado","en-analisis","resuelto","descartado"],estado_decision:["propuesta","aceptada","reemplazada","rechazada"]},uh={repositorio:"Escriba la URL del repositorio: un cambio resuelto lleva su evidencia.",rama:"Escriba la rama en la que está el commit.",commits:"Escriba al menos un commit, uno por línea; sin un commit subido, el estado real es en-analisis."},xu=["fix","funcionalidad","opcion-nueva"],mh={conocimiento:{subtipo:"hallazgo"}};function wu(e){return e.filter(o=>o!=="modulo")}function Fa(e){return{modulo:e==="opcion"?"required":e==="opcion-nueva"?"none":"optional",...hu[e]?{estado:hu[e]}:{},afecta:xu.includes(e),opcion:e==="opcion-nueva"}}function gt(e){return Xt(e,{confidencialidad:"interna",...mh[e]??{}}).filter(o=>!Zn.includes(o.name))}function Si(e,o,r=""){return{proyecto:e,tipo:o,titulo:"",modulo:r,opcion:"",estado:"",afecta:xu.includes(o)?r:"",relacionados:"",campos:Object.fromEntries(gt(o).map(t=>[t.name,Jt(t)])),secciones:{},allow_similar:!1,parecida:"",distinta_porque:""}}function ku(e,o){let r=Si(e.proyecto,o);return{...e,tipo:o,estado:r.estado,campos:r.campos}}function ft(e){return e.split(`
`).map(o=>o.trim()).filter(Boolean)}function _u(e){if(e.length>vu)return`Escriba hasta ${vu} IDs.`;let o=e.find(r=>!He.test(r));return o?`«${o}» no es el ID de una entrada: escriba uno por línea, como MOD-ERP-CXC.`:void 0}function Eu(e,{types:o,sections:r,maxBodyBytes:t,similar:n=[]}){let i={},s=Fa(e.tipo);Qe.test(e.proyecto)||(i.proyecto="Elija el proyecto."),o.includes(e.tipo)||(i.tipo="Elija el tipo de entrada.");let l=e.titulo.trim();(l.length<$u||l.length>za)&&(i.titulo=`Escriba un título de ${$u} a ${za} caracteres.`),s.modulo==="required"&&!e.modulo&&(i.modulo="Elija el módulo: una opción pertenece a uno.");let p=e.opcion.trim();if(s.opcion&&!(p.startsWith("OPC-")&&He.test(p))&&(i.opcion="Escriba el ID de la opción, como OPC-ERP-CXC-ANTICIPOS."),s.estado&&!Br[s.estado].includes(e.estado)&&(i.estado="Elija el estado."),s.estado==="estado_cambio"&&e.estado==="resuelto")for(let[u,$]of Object.entries(uh)){let b=e.campos[u];(typeof b!="string"||!b.trim())&&(i[u]=$)}let d=e.campos.rama;typeof d=="string"&&/\s/.test(d.trim())&&(i.rama="La rama se escribe sin espacios, como master o feature/cobros.");let c=ft(e.afecta),m=_u(c);m?i.afecta=m:s.afecta&&!c.length&&(i.afecta="Escriba al menos un módulo u opción que afecta, como MOD-ERP-CXC.");let f=_u(ft(e.relacionados));f&&(i.relacionados=f),Object.assign(i,Zt(gt(e.tipo),e.campos));for(let u of r){let $=e.secciones[u]??"";if($.length>2e5||t!==void 0&&new TextEncoder().encode($).length>t){i.secciones=`«${u}» es demasiado larga: acórtela.`;break}}return Object.assign(i,fh(e,n)),i}var yu=20;function fh(e,o){if(!e.allow_similar||!o.some(t=>t.motivos?.length))return{};let r=e.parecida??"";return r?r==="distinta"&&(e.distinta_porque??"").trim().length<yu?{distinta_porque:`Diga por qué no es la misma: ${yu} caracteres o más.`}:{}:{parecida:"Elija con cuál se relaciona, o diga que es distinta."}}function gh(e){let o=e.parecida??"";return o==="distinta"?{distinta_porque:(e.distinta_porque??"").trim()}:He.test(o)?{relacionada_con:o}:!0}function Ua(e){let o={incidencia:"misma incidencia",commits:"commits en común",titulo:"título parecido"};return(e??[]).map(r=>o[r]??r).join(", ")}function bh(e,o){if(typeof o=="boolean")return o||void 0;if(e.kind==="link")return Array.isArray(o)?o[0]:void 0;if(o===void 0||Array.isArray(o))return o;if(e.kind==="list"){let r=ft(o);return r.length?r:void 0}return o.trim()||void 0}function Ci(e,o){let r=Fa(e.tipo),t={};for(let l of gt(e.tipo)){let p=bh(l,e.campos[l.name]);p!==void 0&&(t[l.name]=p)}r.opcion&&(t.opcion=e.opcion.trim());let n=Object.fromEntries(o.flatMap(l=>e.secciones[l]?.trim()?[[l,e.secciones[l]]]:[])),i=ft(e.afecta),s=ft(e.relacionados);return{project:e.proyecto,tipo:e.tipo,titulo:e.titulo.trim(),...r.modulo!=="none"&&e.modulo?{modulo:e.modulo}:{},...r.estado?{estado:e.estado}:{},...i.length?{afecta:i}:{},...s.length?{relacionados:s}:{},...Object.keys(t).length?{campos:t}:{},...Object.keys(n).length?{secciones:n}:{},...e.allow_similar?{allow_similar:gh(e)}:{}}}function Su(e,o,r){let{project:t,...n}=Ci(e,o);return{project:t,tipo_cambio:"crear",nueva_entrada:n,motivo:r.trim()}}function Ti(e){let[o="",r=""]=e.split(".");return o==="campos"&&r?r:o==="estado_cambio"||o==="estado_decision"?"estado":o}function Va({label:e,items:o}){return o.length?a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <p class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">${e}</p>
    <ul class="grid gap-1 p-0 list-none">
      ${o.map(r=>{let t=Ua(r.motivos);return a`<li key=${r.id}><${De} id=${r.id} /> ${r.titulo}${t?a` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">(${t})</span>`:null}</li>`})}
    </ul>
  </div>`:null}var $h={},vh={query:"",results:void 0,busy:!1,onQuery:()=>{},onSearch:()=>{}},hh={estado_cambio:"Lo que se sabe hoy: reportado (sin arreglo), en-analisis (en curso o sin probar), resuelto (con commit subido y pruebas: pide repositorio, rama y commits) o descartado. Verificada la marca una persona en la cola de verificación.",estado_decision:"Propuesta (en discusión), aceptada, reemplazada por otra o rechazada."},Or=e=>["proyecto","tipo","titulo","modulo","opcion","estado","afecta","relacionados","parecida","distinta_porque"].includes(e)?`entrada-${e}`:`entrada-campo-${e}`;function Cu({initial:e,draftKey:o,projects:r,modules:t,types:n,sectionsOf:i,maxBodyBytes:s,busy:l,error:p,fieldErrors:d=$h,similar:c=[],search:m=vh,onProjectChange:f,onSubmit:u,onCancel:$}){let[b,g]=ye(`${o}:valores`,e),[x,h]=ye(`${o}:seccion`,""),[y,T]=v({}),[w,E]=v(""),j=$e();oo(JSON.stringify(b)!==JSON.stringify(e),fr),K(()=>{Object.keys(d).length&&T(I=>({...I,...d}))},[d]);let R=Fa(b.tipo),U=b.tipo?gt(b.tipo):[],L=i[b.tipo]??[],G=L.includes(x)?x:L[0]??"",S=I=>T(A=>A[I]?{...A,[I]:void 0}:A),C=(I,A)=>{g(Ee=>I==="tipo"?ku(Ee,String(A)):{...Ee,[I]:A}),S(I),I==="proyecto"&&(g(Ee=>({...Ee,modulo:""})),f(String(A)))},B=(I,A)=>{g(Ee=>({...Ee,campos:{...Ee.campos,[I]:A}})),S(I)},re=I=>{if(I.preventDefault(),l)return;let A=Eu(b,{types:n,sections:L,maxBodyBytes:s,similar:c});T(A);let ue=["parecida","distinta_porque","proyecto","tipo","titulo","modulo","opcion","estado","afecta","relacionados",...U.map(ne=>ne.name)].find(ne=>A[ne]);ue?j(Or(ue)):A.secciones?j("entrada-seccion-contenido"):u(b)},ae=(I,A=!1)=>[A?`${Or(I)}-hint`:"",y[I]?`${Or(I)}-error`:""].filter(Boolean).join(" ")||void 0,je=I=>{let A=Or(I.name),Ee=b.campos[I.name];if(I.kind==="boolean")return a`<${qe} key=${I.name} id=${A} checked=${Ee===!0} onChange=${me=>B(I.name,me)} label=${I.label} />`;let ue=typeof Ee=="string"?Ee:"",ne=me=>B(I.name,me),Ye=!!y[I.name],uo;if(I.kind==="choice"){let me=(I.options??[]).map(ee=>({value:ee,label:ee||"(sin valor)"}));uo=a`<${F} id=${A} value=${ue} onChange=${ne} options=${me} invalid=${Ye} describedBy=${ae(I.name)} />`}else I.kind==="list"||I.kind==="longtext"?uo=a`<${ie} id=${A} value=${ue} onInput=${ne} rows=${3} invalid=${Ye} describedBy=${ae(I.name,I.kind==="list")} />`:uo=a`<${q}
        id=${A}
        value=${ue}
        onInput=${ne}
        placeholder=${I.kind==="date"?"AAAA-MM-DD":void 0}
        autocomplete="off"
        invalid=${Ye}
        describedBy=${ae(I.name)}
      />`;let Io=I.value===void 0?`${I.label} (opcional)`:I.label;return a`<${k} key=${I.name} id=${A} label=${Io} hint=${I.kind==="list"?"Uno por línea.":void 0} error=${y[I.name]}>
      ${uo}
    <//>`},M=(I,A,Ee)=>a`<${Pr}
    id=${Or(I)}
    query=${w===I?m.query:""}
    results=${w===I?m.results:void 0}
    exclude=${A}
    busy=${w===I&&m.busy}
    placeholder="título o ID"
    invalid=${!!y[I]}
    describedBy=${ae(I,!0)}
    onQuery=${ue=>{E(I),m.onQuery(ue)}}
    onSearch=${()=>m.onSearch({...b.proyecto?{project:b.proyecto}:{},...I==="opcion"?{tipo:"opcion"}:{}})}
    onPick=${Ee}
  />`,X=(I,A,Ee)=>{let ue=b[I].split(`
`).map(ne=>ne.trim()).filter(Boolean);return a`<${k} id=${Or(I)} label=${Ee?A:`${A} (opcional)`} hint="Búsquela por su título o su ID y elíjala." error=${y[I]}>
      ${M(I,ue,ne=>C(I,[...ue,ne].join(`
`)))}
      ${ue.length?a`<ul class="grid gap-1 p-0 list-none" aria-label=${A}>
              ${ue.map(ne=>a`<li key=${ne}>
                  <code>${ne}</code>
                  <${_} variant="ghost" size="sm" onClick=${()=>C(I,ue.filter(Ye=>Ye!==ne).join(`
`))}>Quitar<//>
                </li>`)}
            </ul>`:null}
    <//>`},se=[{value:"",label:b.proyecto?t?R.modulo==="required"?"Elija el módulo":"Ninguno: es del proyecto":"Cargando los módulos…":"Elija primero el proyecto"},...(t??[]).map(I=>({value:I.id,label:`${I.codigo_modulo??I.id} · ${I.titulo}`}))],xe=I=>!!b.secciones[I]?.trim();return a`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${re} noValidate>
    ${p?a`<${P} ...${p} />`:null}
    <${Va} label="Entradas parecidas" items=${c} />
    ${c.length||b.allow_similar?a`<${qe}
            id="entrada-parecidas"
            checked=${b.allow_similar}
            onChange=${I=>C("allow_similar",I)}
            label="Crearla aunque haya entradas parecidas"
          />`:null}
    ${b.allow_similar&&c.length?a`<${k} id="entrada-parecida" label="Cómo se relaciona con las parecidas" error=${y.parecida}>
            <${F}
              id="entrada-parecida"
              value=${b.parecida??""}
              onChange=${I=>C("parecida",I)}
              options=${[{value:"",label:"Elija una"},...c.map(I=>({value:I.id,label:`Se relaciona con ${I.id}${I.motivos?.length?` (${Ua(I.motivos)})`:""}`})),{value:"distinta",label:"Es distinta de todas"}]}
              invalid=${!!y.parecida}
              describedBy=${ae("parecida")}
            />
          <//>`:null}
    ${b.allow_similar&&b.parecida==="distinta"?a`<${k} id="entrada-distinta_porque" label="Por qué no es la misma" hint="Queda en el historial de la entrada." error=${y.distinta_porque}>
            <${ie}
              id="entrada-distinta_porque"
              value=${b.distinta_porque??""}
              onInput=${I=>C("distinta_porque",I)}
              rows=${2}
              invalid=${!!y.distinta_porque}
              describedBy=${ae("distinta_porque",!0)}
            />
          <//>`:null}
    <${k} id="entrada-proyecto" label="Proyecto" error=${y.proyecto}>
      <${F}
        id="entrada-proyecto"
        value=${b.proyecto}
        onChange=${I=>C("proyecto",I)}
        options=${[{value:"",label:"Elija el proyecto"},...r.map(I=>({value:I.codigo,label:`${I.codigo} · ${I.titulo}`}))]}
        invalid=${!!y.proyecto}
        describedBy=${ae("proyecto")}
      />
    <//>
    <${k} id="entrada-tipo" label="Tipo" error=${y.tipo}>
      <${F}
        id="entrada-tipo"
        value=${b.tipo}
        onChange=${I=>C("tipo",I)}
        options=${[...b.tipo?[]:[{value:"",label:"Elija el tipo"}],...n.map(I=>({value:I,label:Ge(I)}))]}
        invalid=${!!y.tipo}
        describedBy=${ae("tipo")}
      />
    <//>
    <${k} id="entrada-titulo" label="Título" error=${y.titulo}>
      <${q}
        id="entrada-titulo"
        value=${b.titulo}
        onInput=${I=>C("titulo",I)}
        maxLength=${za}
        autocomplete="off"
        invalid=${!!y.titulo}
        describedBy=${ae("titulo")}
      />
    <//>
    ${b.tipo&&R.modulo!=="none"?a`<${k} id="entrada-modulo" label=${R.modulo==="required"?"Módulo":"Módulo (opcional)"} error=${y.modulo}>
            <${F}
              id="entrada-modulo"
              value=${b.modulo}
              onChange=${I=>C("modulo",I)}
              options=${se}
              invalid=${!!y.modulo}
              describedBy=${ae("modulo")}
            />
          <//>`:null}
    ${R.opcion?a`<${k} id="entrada-opcion" label="Opción" hint="La opción que se agrega: búsquela y elíjala; la nota toma su módulo." error=${y.opcion}>
            ${M("opcion",b.opcion?[b.opcion]:[],I=>C("opcion",I))}
            ${b.opcion?a`<p>Elegida: <code>${b.opcion}</code> <${_} variant="ghost" size="sm" onClick=${()=>C("opcion","")}>Quitar<//></p>`:null}
          <//>`:null}
    ${R.estado?a`<${k} id="entrada-estado" label="Estado" hint=${hh[R.estado]} error=${y.estado}>
            <${F}
              id="entrada-estado"
              value=${b.estado}
              onChange=${I=>C("estado",I)}
              options=${[{value:"",label:"Elija el estado"},...Br[R.estado].map(I=>({value:I,label:I}))]}
              invalid=${!!y.estado}
              describedBy=${ae("estado",!0)}
            />
          <//>`:null}
    ${b.tipo?X("afecta","Afecta",R.afecta):null} ${b.tipo?X("relacionados","Relacionados",!1):null}
    ${U.map(je)}
    ${L.length?a`<fieldset class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo>
            <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">Secciones</legend>
            <${k} id="entrada-seccion" label="Sección" hint="Las que quedan vacías se completan después.">
              <${F}
                id="entrada-seccion"
                value=${G}
                onChange=${h}
                options=${L.map(I=>({value:I,label:xe(I)?`${I} (con texto)`:I}))}
                describedBy="entrada-seccion-hint"
              />
            <//>
            <${k} id="entrada-seccion-contenido" label=${`Contenido de «${G}»`} hint="En Markdown." error=${y.secciones}>
              <${ie}
                key=${G}
                id="entrada-seccion-contenido"
                value=${b.secciones[G]??""}
                onInput=${I=>{g(A=>({...A,secciones:{...A.secciones,[G]:I}})),S("secciones")}}
                rows=${10}
                code
                invalid=${!!y.secciones}
                describedBy=${["entrada-seccion-contenido-hint",y.secciones?"entrada-seccion-contenido-error":""].filter(Boolean).join(" ")}
              />
            <//>
          </fieldset>`:null}
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${l}>Crear la entrada<//>
      <${_} variant="secondary" disabled=${l} onClick=${$}>Cancelar<//>
    </div>
  </form>`}var _h={crear:"Crear una entrada",eliminar:"Eliminar la entrada",archivar:"Archivar la entrada",reemplazar_cuerpo:"Reemplazar el contenido",renombrar:"Renombrar",mover:"Mover a otro módulo",cambiar_campos:"Cambiar campos",retirar:"Retirar la entrada",reactivar:"Reactivar la entrada",marcar_restringida:"Restringir o quitar la restricción",otro:"Otro cambio (de antes)"},$r=[{name:"datos_personales",label:"Datos personales"},{name:"datos_pago",label:"Datos de pago"},{name:"toca_autenticacion",label:"Toca la autenticación"},{name:"toca_multitenencia",label:"Toca la multitenencia"}],yh=["obsoleto","archivado"];function rr(e){return _h[String(e)]??String(e??"—")}var xh=/````markdown\n([\s\S]*?)\n````/,Lu=/````json\n([\s\S]*?)\n````/,Tu=3,Ha=2e3,bt=5,or=2e3,Ru=5,Ga=120;function Pu(e){let o=xh.exec(e);return o?`${(o[1]??"").trim()}
`:void 0}function Du(e){let o=Lu.exec(e);if(o)try{let r=JSON.parse(o[1]??"");return r&&typeof r=="object"&&typeof r.tipo=="string"&&typeof r.titulo=="string"?r:void 0}catch{return}}function Ai(e,o){return so(e.solicitante)===`USR-${o}`}function Iu(e){let o=Lu.exec(e);if(o)try{let r=JSON.parse(o[1]??"");return Array.isArray(r)&&r.length>0&&r.every(n=>n?.op==="set_field"||n?.op==="add_relation")?r:void 0}catch{return}}function Bu(e){if(!e)return"La versión que vio la propuesta ya no está en el historial de la entrada.";let o=[...e.cuerpo?["el contenido"]:[],...e.campos.length?[`${e.campos.length===1?"el campo":"los campos"} ${e.campos.map(Ze).join(", ")}`]:[]];return o.length?`Cambió ${o.join(" y ")}.`:"Cambió el archivo de la entrada."}function Ou(e){return e.vigencia?.al_dia===!1}function qu(e,o){return ve(o.role,"revisor")||Ai(e,o.user)}function Mu(e){let o=e.trim().length;return o>=Tu&&o<=Ha?void 0:`Explique la decisión en ${Tu} a ${Ha} caracteres: queda en la propuesta.`}var wh=4e6;function Nu(e,o){let r=e.replace(/\n$/,"").split(`
`),t=o.replace(/\n$/,"").split(`
`),n="@@ contenido actual → contenido propuesto @@";if(r.length*t.length>wh)return[n,...r.map(c=>`-${c}`),...t.map(c=>`+${c}`)].join(`
`);let i=t.length+1,s=new Uint32Array((r.length+1)*i);for(let c=r.length-1;c>=0;c--)for(let m=t.length-1;m>=0;m--)s[c*i+m]=r[c]===t[m]?(s[(c+1)*i+m+1]??0)+1:Math.max(s[(c+1)*i+m]??0,s[c*i+m+1]??0);let l=[n],p=0,d=0;for(;p<r.length&&d<t.length;)r[p]===t[d]?(l.push(` ${r[p++]}`),d++):(s[(p+1)*i+d]??0)>=(s[p*i+d+1]??0)?l.push(`-${r[p++]}`):l.push(`+${t[d++]}`);for(;p<r.length;)l.push(`-${r[p++]}`);for(;d<t.length;)l.push(`+${t[d++]}`);return l.join(`
`)}var ju=["renombrar","mover","retirar","reactivar","archivar","marcar_restringida","eliminar","reemplazar_cuerpo","cambiar_campos"],Au=["proyecto","indice","usuario","propuesta"],kh=["indice","usuario","propuesta","documento"];function zu(e,o,r=!1,t=0){let n=String(e.tipo??"");if(Au.includes(n)&&!ve(o,"admin"))return[];let i=yh.includes(String(e.estado??""));return ju.filter(s=>s==="archivar"||s==="retirar"?!i:s==="reactivar"?i:s==="mover"?n!=="modulo"&&!Au.includes(n):s==="reemplazar_cuerpo"?!r:s==="eliminar"?t===0:s==="cambiar_campos"?!kh.includes(n)||ve(o,"admin"):!0)}function Fu(e){let o=e.confidencialidad;return o!==void 0&&o!=="interna"||$r.some(r=>e[r.name]===!0)}function Uu(e,o){if(e==="proponer_renombrar")return"renombrar";if(e==="proponer_mover")return"mover";if(e==="proponer_archivar")return"archivar";if(e==="proponer_retirar")return"retirar";if(e==="proponer_reactivar")return"reactivar";if(e==="proponer_restringir")return"marcar_restringida";if(e==="proponer")return o.some(r=>r.op==="replace_section")?"reemplazar_cuerpo":"cambiar_campos"}var Eh={tipo:"",nuevo_titulo:"",destino_modulo:"",contenido_propuesto:"",operaciones:[],reemplazada_por:"",restringida:!1,cumplimiento:[],motivo:""};function qr(e,o){return{...Eh,tipo:e,...Ka(o)}}function Vu(e,o){return{...qr("retirar",e),reemplazada_por:o}}function Ka(e){return{restringida:e.confidencialidad==="restringida",cumplimiento:$r.filter(o=>e[o.name]===!0).map(o=>o.name)}}function Li(e,o,r,t={}){let n={...qr(e,t),motivo:o.motivo};for(let i of o.operaciones){if(i.op!=="set_field")continue;if(i.campo==="titulo"&&typeof i.valor=="string"&&(n.nuevo_titulo=i.valor),i.campo==="modulo"&&typeof i.valor=="string"){let l=so(i.valor)??i.valor;He.test(l)&&(n.destino_modulo=l)}e==="marcar_restringida"&&i.campo==="confidencialidad"&&(n.restringida=i.valor==="restringida");let s=$r.find(l=>l.name===i.campo);e==="marcar_restringida"&&s&&(n.cumplimiento=[...n.cumplimiento.filter(l=>l!==s.name),...i.valor===!0?[s.name]:[]])}return e==="reemplazar_cuerpo"&&(n.contenido_propuesto=Hl(r,o.operaciones)),e==="cambiar_campos"&&(n.operaciones=o.operaciones.filter(i=>i.op==="set_field"||i.op==="add_relation")),n}function Ri(e){return e==null||e===""?"(sin valor)":Array.isArray(e)?e.map(o=>so(o)??String(o)).join(", "):so(e)??String(e)}function Qa(e,o){return e.flatMap(r=>r.op==="set_field"?[{field:Ze(r.campo),...o?{before:Ri(o[r.campo])}:{},after:Ri(r.valor)}]:r.op==="add_relation"?[{field:Ze(r.campo),...o?{before:Ri(o[r.campo])}:{},after:`agregar ${r.destino_id}`}]:[])}function Hu(e,o){let r={},t=e.motivo.trim();if((t.length<bt||t.length>or)&&(r.motivo=`Explique el motivo en ${bt} a ${or} caracteres: lo lee quien revisa la propuesta.`),ju.includes(e.tipo)||(r.tipo="Elija el tipo de cambio."),e.tipo==="renombrar"){let n=e.nuevo_titulo.trim();n.length<Ru||n.length>Ga?r.nuevo_titulo=`Escriba el título nuevo, de ${Ru} a ${Ga} caracteres.`:n===o.title&&(r.nuevo_titulo="Es el título actual: escriba el nuevo.")}if(e.tipo==="mover"&&(e.destino_modulo?e.destino_modulo===o.module&&(r.destino_modulo="La entrada ya está en ese módulo."):r.destino_modulo="Elija el módulo de destino."),e.tipo==="reemplazar_cuerpo"){let n=e.contenido_propuesto.trim();n?e.contenido_propuesto.length>2e5?r.contenido_propuesto=`Supera ${2e5.toLocaleString("es")} caracteres.`:n===o.body.trim()&&(r.contenido_propuesto="Es el contenido actual: cámbielo antes de proponerlo."):r.contenido_propuesto="Escriba el contenido que propone."}if(e.tipo==="cambiar_campos"&&e.operaciones.length===0&&(r.operaciones="No hay cambios de campos: hágalos con «Proponer un cambio de campos», en la entrada."),e.tipo==="retirar"&&e.reemplazada_por&&(He.test(e.reemplazada_por)?e.reemplazada_por===o.id&&(r.reemplazada_por="Una entrada no se reemplaza a sí misma."):r.reemplazada_por="Elija la entrada que la reemplaza, o deje el campo vacío."),e.tipo==="marcar_restringida"){let n=Ka(o.frontmatter);n.restringida===e.restringida&&[...n.cumplimiento].sort().join()===[...e.cumplimiento].sort().join()&&(r.restringida="La entrada ya está así: cambie la restricción o las banderas antes de proponerlo.")}return r}function Gu(e,o){return{id:o.id,tipo_cambio:e.tipo,expected_version:o.version,motivo:e.motivo.trim(),...e.tipo==="renombrar"?{nuevo_titulo:e.nuevo_titulo.trim()}:{},...e.tipo==="mover"?{destino_modulo:e.destino_modulo}:{},...e.tipo==="reemplazar_cuerpo"?{contenido_propuesto:e.contenido_propuesto}:{},...e.tipo==="cambiar_campos"?{operaciones:e.operaciones}:{},...e.tipo==="retirar"&&e.reemplazada_por?{reemplazada_por:e.reemplazada_por}:{},...e.tipo==="marcar_restringida"?{restringida:e.restringida,cumplimiento:e.cumplimiento}:{}}}function $t(e=8){let[o,r]=v(""),[t,n]=v(void 0),i=te(async(s={})=>{let l=await N.get(`/entries/search?${new URLSearchParams({q:o.trim(),limit:String(e),...s})}`);n(l.results)});return{query:o,results:t,busy:i.busy,onQuery:s=>{r(s),n(void 0)},onSearch:s=>{o.trim().length>=2&&i.run(s)}}}var Ku="entrada-nueva";function Sh(e,o){if(!(e instanceof le))return o;let r={};for(let[n,i]of Object.entries(o.fields))r[Ti(n)]??=i;let t=e.details;if(e.code==="VALIDATION_FAILED"&&Array.isArray(t?.problemas))for(let n of t.problemas)typeof n?.field=="string"&&typeof n.message=="string"&&(r[Ti(n.field)]??=n.message);return e.code==="POSSIBLE_DUPLICATE"&&o.similar.length&&(r.titulo??="Hay entradas parecidas (por el título, la incidencia o los commits): revise la lista de arriba."),e.code==="SENSITIVE_CHANGE"?{...o,fields:r,error:{...o.error,detail:"Una entrada así necesita una propuesta que apruebe otro revisor o administrador."}}:{...o,fields:r}}function Qu({params:e}){let o=$t(),r=Qe.test(e.proyecto??"")?e.proyecto??"":"",t=r&&He.test(e.modulo??"")?e.modulo??"":"",[n,i]=ye(`${Ku}:proyecto`,r),s=O("/projects"),l=O("/config"),p=O(Qe.test(n)?`/projects/${n}/modules`:null),[d,c]=v(null),[m,f]=v(!1),[u,$]=v(""),[b,g]=v(""),x=$e(),h=l.data?wu(l.data.tipos_creables):[],y=l.data?.secciones??{},T=h.includes(e.tipo??"")?e.tipo??"":"",w=be(async S=>{c(S);let C=io(),B=await N.post("/entries",Ci(S,y[S.tipo]??[]));V({kind:"ok",title:"Entrada creada",detail:`${B.id}, commit ${de(B.commit)}`}),yo(null),jo(C,`/entradas/${B.id}`)},Sh),E=be(async S=>{let C=io(),B=await N.post("/proposals",Su(S,y[S.tipo]??[],u));V({kind:"ok",title:`Propuesta ${B.id} creada`,detail:"La entrada se crea cuando otro revisor o administrador la apruebe."}),yo(null),jo(C,`/propuestas/${B.id}`)}),j=async()=>{if(!d)return;let S=u.trim().length;if(S<bt||S>or){g(`Explique el motivo en ${bt} a ${or} caracteres: lo lee quien revisa la propuesta.`),x("propuesta-motivo");return}await E.submit(d),f(!1)},R=w.failure?.suggestion==="proponer_crear"&&d!==null,U=w.failure?{...w.failure.error,...R?{action:{label:"Proponer la creación",onClick:()=>{$(""),g(""),E.clear(),f(!0)}}}:{}}:null,L=a`<${H} label="Preparando el formulario" />`,G=s.error??l.error;return G?L=a`<${P}
      ...${G}
      onRetry=${()=>{s.reload(),l.reload()}}
    />`:s.data&&l.data&&(L=a`<${Cu}
      initial=${Si(r,T,t)}
      draftKey=${Ku}
      projects=${s.data}
      modules=${n&&!p.loading?p.data??void 0:void 0}
      types=${h}
      sectionsOf=${y}
      maxBodyBytes=${l.data.limites.maxBodyBytes}
      busy=${w.busy}
      error=${U}
      fieldErrors=${w.failure?.fields}
      similar=${w.failure?.similar}
      search=${o}
      onProjectChange=${i}
      onSubmit=${w.submit}
      onCancel=${()=>Pe("/entradas")}
    />`),a`<${J} title="Nueva entrada">
    ${p.error?a`<${P} ...${p.error} onRetry=${p.reload} />`:null}
    ${E.failure?a`<${P} ...${E.failure.error} />`:null}
    ${L}
    <${Te}
      id="proponer-creacion"
      open=${m}
      title="¿Proponer la creación?"
      description=${d?`La entrada «${d.titulo.trim()}» se crea cuando otro revisor o administrador apruebe la propuesta.`:""}
      confirmLabel="Proponer"
      busy=${E.busy}
      onConfirm=${j}
      onCancel=${()=>f(!1)}
    >
      <${k} id="propuesta-motivo" label="Motivo" error=${b}>
        <${ie}
          id="propuesta-motivo"
          value=${u}
          onInput=${S=>{$(S),g("")}}
          rows=${3}
          maxLength=${or}
          invalid=${!!b}
          describedBy=${b?"propuesta-motivo-error":void 0}
          required
        />
      <//>
    <//>
  <//>`}var Ch={done:{none:"peer/trail-step group/trail-step-done inline-flex items-center gap-1.5 text-nota text-tinta peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",ok:"group/trail-step-ok peer/trail-step group/trail-step-done inline-flex items-center gap-1.5 text-nota text-tinta peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",warn:"group/trail-step-warn peer/trail-step group/trail-step-done inline-flex items-center gap-1.5 text-nota text-tinta peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",danger:"group/trail-step-danger peer/trail-step group/trail-step-done inline-flex items-center gap-1.5 text-nota text-tinta peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",neutral:"group/trail-step-neutral peer/trail-step group/trail-step-done inline-flex items-center gap-1.5 text-nota text-tinta peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60"},current:{none:"peer/trail-step group/trail-step-current inline-flex items-center gap-1.5 text-nota font-semibold text-accion peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",ok:"group/trail-step-ok peer/trail-step group/trail-step-current inline-flex items-center gap-1.5 text-nota font-semibold text-ok peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",warn:"group/trail-step-warn peer/trail-step group/trail-step-current inline-flex items-center gap-1.5 text-nota font-semibold text-aviso peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",danger:"group/trail-step-danger peer/trail-step group/trail-step-current inline-flex items-center gap-1.5 text-nota font-semibold text-error peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",neutral:"group/trail-step-neutral peer/trail-step group/trail-step-current inline-flex items-center gap-1.5 text-nota font-semibold text-tinta peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60"},todo:{none:"peer/trail-step inline-flex items-center gap-1.5 text-nota text-tenue peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",ok:"group/trail-step-ok peer/trail-step inline-flex items-center gap-1.5 text-nota text-tenue peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",warn:"group/trail-step-warn peer/trail-step inline-flex items-center gap-1.5 text-nota text-tenue peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",danger:"group/trail-step-danger peer/trail-step inline-flex items-center gap-1.5 text-nota text-tenue peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",neutral:"group/trail-step-neutral peer/trail-step inline-flex items-center gap-1.5 text-nota text-tenue peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60"}};function Wu({steps:e}){if(!e?.length)return null;let o={done:" (hecho)",current:" (actual)",todo:" (falta)"};return a`<ol class="flex flex-wrap items-center gap-y-1.5 p-0 list-none" aria-label="Recorrido del estado">
    ${e.map(r=>a`<li
        key=${r.key}
        class=${Ch[r.state]?.[r.tone??"none"]??"peer/trail-step inline-flex items-center gap-1.5 text-nota text-tenue peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60"}
        aria-current=${r.state==="current"?"step":void 0}
      >
        <span class="inline-flex items-center justify-center w-2.5 h-2.5 border rounded-full border-control bg-superficie group-[[aria-current=step]]/trail-step-ok:[&::after]:[content:var(--texto-visto)] group-[&]/trail-step-current:w-3 group-[&]/trail-step-current:h-3 group-[[aria-current=step]]/trail-step-ok:w-4 group-[[aria-current=step]]/trail-step-ok:h-4 group-[&]/trail-step-done:border-suave group-[&]/trail-step-current:border-accion group-[[aria-current=step]]/trail-step-warn:border-aviso group-[[aria-current=step]]/trail-step-danger:border-error group-[[aria-current=step]]/trail-step-neutral:border-suave group-[[aria-current=step]]/trail-step-ok:border-ok group-[&]/trail-step-done:bg-suave group-[&]/trail-step-current:bg-accion group-[[aria-current=step]]/trail-step-warn:bg-aviso group-[[aria-current=step]]/trail-step-danger:bg-error group-[[aria-current=step]]/trail-step-neutral:bg-suave group-[[aria-current=step]]/trail-step-ok:bg-ok group-[[aria-current=step]]/trail-step-ok:[&::after]:leading-none group-[[aria-current=step]]/trail-step-ok:[&::after]:font-[var(--font-weight-extrabold)] group-[[aria-current=step]]/trail-step-ok:[&::after]:text-[0.625rem] group-[[aria-current=step]]/trail-step-ok:[&::after]:text-superficie group-[&]/trail-step-current:ring-3 group-[&]/trail-step-current:ring-accion-tenue group-[[aria-current=step]]/trail-step-warn:[--tw-ring-color:var(--aviso-tenue)] group-[[aria-current=step]]/trail-step-danger:[--tw-ring-color:var(--error-tenue)] group-[[aria-current=step]]/trail-step-neutral:[--tw-ring-color:var(--hundido)] group-[[aria-current=step]]/trail-step-ok:[--tw-ring-color:var(--ok-tenue)] group-[[aria-current=step]]/trail-step-ok:animate-[sello_0.4s_var(--ease-suave)_both]" aria-hidden="true"></span>
        <span class="">${r.label}<span class="sr-only">${o[r.state]}</span></span>
      </li>`)}
  </ol>`}function vo({id:e,label:o,tabs:r,current:t,onChange:n,children:i}){let s=p=>`${e}-${p}`;return a`<div class="grid gap-3.5 group-[&]/listing:gap-0">
    <div class="flex gap-1 overflow-x-auto border-b border-linea [scrollbar-width:none] group-[&]/listing:px-3 group-[&]/listing:pt-1" role="tablist" aria-label=${o} onKeyDown=${p=>{let d=r.findIndex(f=>f.key===t),c={ArrowRight:d+1,ArrowLeft:d-1,Home:0,End:r.length-1}[p.key];if(c===void 0)return;p.preventDefault();let m=r[(c+r.length)%r.length];m&&(n(m.key),document.getElementById(s(m.key))?.focus())}}>
      ${r.map(p=>a`<button
          key=${p.key}
          type="button"
          role="tab"
          id=${s(p.key)}
          class="group/tab inline-flex items-center gap-1.5 min-h-8.5 px-2.5 border-0 border-b-2 border-transparent bg-transparent font-medium whitespace-nowrap text-suave transition-colors [margin-bottom:-1px] aria-selected:border-accion focus-visible:-outline-offset-2 hover:text-tinta aria-selected:font-semibold aria-selected:text-accion"
          aria-selected=${p.key===t?"true":"false"}
          aria-controls=${`${e}-panel`}
          tabindex=${p.key===t?"0":"-1"}
          onClick=${()=>n(p.key)}
        >
          ${p.label}${p.count===void 0?null:a` <span class="px-1.5 rounded-full bg-superficie text-nota font-normal tabular-nums text-suave group-[[aria-selected=true]]/tab:bg-accion-tenue group-[[aria-selected=true]]/tab:text-accion-2">${p.count}</span>`}
        </button>`)}
    </div>
    <div id=${`${e}-panel`} class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 animate-[aparece_0.18s_var(--ease-suave)_both]" role="tabpanel" aria-labelledby=${s(t)} tabindex="0">${i}</div>
  </div>`}var Th={meta:"block px-3.5 whitespace-pre-wrap text-suave",hunk:"block px-3.5 bg-accion-tenue whitespace-pre-wrap text-accion-2",add:"block px-3.5 bg-ok-tenue whitespace-pre-wrap",del:"block px-3.5 bg-error-tenue whitespace-pre-wrap",same:"block px-3.5 whitespace-pre-wrap"};function Rh(e){let o=!1;return e.replace(/\n$/,"").split(`
`).map(r=>{let t="same";return r.startsWith("@@")?(o=!0,t="hunk"):!o||r.startsWith("diff ")?(o=!1,t="meta"):r.startsWith("+")?t="add":r.startsWith("-")&&(t="del"),{text:r,kind:t}})}function Wa({title:e,diff:o,truncated:r}){return a`<figure class="grid gap-1.5 m-0">
    <figcaption class="font-semibold">${e}</figcaption>
    ${r?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">El cambio es muy grande: se muestra solo el comienzo.</p>`:null}
    ${o.trim()?a`<pre class="m-0 py-1.5 overflow-x-auto border rounded-lg border-linea bg-superficie text-nota font-mono">${Rh(o).map((t,n)=>a`<span key=${n} class=${Th[t.kind]}>${t.text||" "}</span>`)}</pre>`:a`<${Re} title="No hay diferencias en esta nota entre esas versiones." />`}
  </figure>`}var Ah="_Pendiente._";function Yu(e,o){let r=e.replace(/\r\n?/g,`
`).split(`
`),t=r.findIndex(d=>d.trim()!=="");t>=0&&/^#\s/.test(r[t]??"")&&(r[t]??"").replace(/^#\s+/,"").trim()===o.trim()&&r.splice(t,1);let n=[],i=[],s=!1,l=null,p=()=>{if(!l)return;let d=l.lines.join(`
`).trim();d===""||d===Ah?i.push(l.name):n.push(l.heading,...l.lines),l=null};for(let d of r){/^\s*(```|~~~)/.test(d)&&(s=!s);let c=s?null:/^##\s+(.+?)\s*#*\s*$/.exec(d);c?(p(),l={heading:d,name:c[1]??"",lines:[]}):l?l.lines.push(d):n.push(d)}return p(),{text:n.join(`
`).replace(/^\n+/,""),empty:i}}var em=/^ {0,3}(`{3,}|~{3,})(.*)$/,om=/^ {0,3}(#{1,6})(?:[ \t]+(.*?))?(?:[ \t]+#+)?[ \t]*$/,Ii=/^ {0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/,Ya=/^ {0,3}> ?(.*)$/,Xa=/^( *)([-*+]|\d{1,9}[.)])(?:[ \t]+(.*)|[ \t]*)$/,Lh=/^:?-+:?$/,Ph=/^[ \t]*$/,Dh=/^[A-Z]{2,5}-[A-Za-z0-9._-]+$/,Ih=/[!-/:-@[-`{-~]/,Di=/[\p{L}\p{N}]/u,Xu=/https?:\/\/[^\s<>]+/y,Ju=/<(https?:\/\/[^\s<>]+)>/y;var We=(e,o)=>e[o]??"",Nr=e=>Ph.test(e);function Zu(e){let o=0;for(;e[o]===" ";)o++;return o}function Pi(e){try{let o=new URL(e.trim());return o.protocol==="http:"||o.protocol==="https:"?o.href:void 0}catch{return}}function vt(e){let o=e.trim();o.startsWith("|")&&(o=o.slice(1)),o.endsWith("|")&&!o.endsWith("\\|")&&(o=o.slice(0,-1));let r=[],t="",n=0;for(;n<o.length;){let i=o[n];if(i==="\\"&&n+1<o.length)t+=o.slice(n,n+2),n+=2;else if(i==="`"){let s=Ja(o,n,"`"),l=nm(o,n+s,s),p=l<0?n+s:l+s;t+=o.slice(n,p),n=p}else i==="|"?(r.push(t.trim()),t="",n++):(t+=i,n++)}return r.push(t.trim()),r}function rm(e,o){let r=We(e,o),t=We(e,o+1);if(!r.includes("|")||!t.includes("-"))return!1;let n=vt(t);return n.every(i=>Lh.test(i))&&n.length===vt(r).length}function tm(e,o){let r=We(e,o);return em.test(r)||om.test(r)||Ii.test(r)||Ya.test(r)||Xa.test(r)||rm(e,o)}function Bh(e){let o=e.startsWith(":"),r=e.endsWith(":");return o&&r?"center":r?"right":o?"left":""}function Oh(e){return/^[ \t]*name:[ \t]*(.+?)[ \t]*$/m.exec(e)?.[1]??""}function qh(e,o,r){let t=Xa.exec(We(e,o)),n=(t[1]??"").length,i=/\d/.test(t[2]??""),s=[],l=o;for(;l<e.length;){let p=Xa.exec(We(e,l));if(!p||(p[1]??"").length!==n||/\d/.test(p[2]??"")!==i||Ii.test(We(e,l)))break;let d=n+(p[2]??"").length+1,c=[p[3]??""];for(l++;l<e.length;){let m=We(e,l);if(Nr(m)){let u=l+1;for(;u<e.length&&Nr(We(e,u));)u++;if(u<e.length&&Zu(We(e,u))>n){for(;l<u;l++)c.push("");continue}break}let f=Zu(m);if(f>n)c.push(m.slice(Math.min(f,d)));else if(!tm(e,l)&&!Nr(c[c.length-1]??""))c.push(m.trim());else break;l++}s.push(Bi(c,r+1))}return{block:{kind:"list",ordered:i,start:i?Number.parseInt(t[2]??"1",10):1,items:s},next:l}}function Bi(e,o){let r=[],t=0;for(;t<e.length;){let n=We(e,t);if(Nr(n)){t++;continue}let i=em.exec(n),s=i?.[1]??"",l=i?.[2]??"";if(i&&!(s.startsWith("`")&&l.includes("`"))){let c=l.trim().split(/\s+/)[0]??"",m=new RegExp(`^ {0,3}${s.startsWith("`")?"`":"~"}{${s.length},}[ \\t]*$`),f=[];for(t++;t<e.length&&!m.test(We(e,t));)f.push(We(e,t++));t++;let u=f.join(`
`);r.push(c==="base"?{kind:"view",name:Oh(u),text:u}:{kind:"code",language:c,text:u});continue}let p=om.exec(n);if(p){r.push({kind:"heading",level:(p[1]??"#").length,children:Mr(p[2]??"")}),t++;continue}if(Ii.test(n)){r.push({kind:"rule"}),t++;continue}if(o<24&&Ya.test(n)){let c=[];for(let m=Ya.exec(We(e,t));t<e.length&&m;m=Ya.exec(We(e,++t)))c.push(m[1]??"");r.push({kind:"quote",children:Bi(c,o+1)});continue}if(o<24&&Xa.test(n)){let{block:c,next:m}=qh(e,t,o);r.push(c),t=m;continue}if(rm(e,t)){let c=vt(n),m=vt(We(e,t+1)).map(Bh),f=[];for(t+=2;t<e.length&&!Nr(We(e,t))&&We(e,t).includes("|");){let u=vt(We(e,t++));f.push(c.map(($,b)=>Mr(u[b]??"")))}r.push({kind:"table",align:m,head:c.map(u=>Mr(u)),rows:f});continue}let d=[n.trim()];for(t++;t<e.length&&!Nr(We(e,t))&&!tm(e,t);)d.push(We(e,t++).trim());r.push({kind:"paragraph",children:Mr(d.join(`
`))})}return r}function am(e){let o=e.replace(/\r\n?/g,`
`).split(`
`).map(r=>r.replace(/^\t+/,t=>"    ".repeat(t.length)));return Bi(o,0)}function Ja(e,o,r){let t=o;for(;e[t]===r;)t++;return t-o}function nm(e,o,r){let t=e.indexOf("`",o);for(;t>=0;){let n=Ja(e,t,"`");if(n===r)return t;t=e.indexOf("`",t+n)}return-1}function Mh(e,o,r){let t=e.indexOf(r,o);for(;t>=0;){let n=r[0],i=e[t-1]??" ",s=e[t+r.length]??" ",l=r.length===1&&(s===n||i===n),p=n==="_"&&Di.test(s);if(!/\s/.test(i)&&!l&&!p&&t>o)return t;t=e.indexOf(r,t+(l?Ja(e,t,n):1))}return-1}function Nh(e){let o=new Map,r=[];for(let t=0;t<e.length;t++){let n=e[t];if(n==="\\")t++;else if(n==="[")r.push(t);else if(n==="]"){let i=r.pop();i!==void 0&&o.set(i,t)}}return o}function jh(e,o){if(e[o]!=="(")return;let r=o+1;for(;e[r]===" ";)r++;let t="";if(e[r]==="<"){let i=e.slice(r,r+2e3).indexOf(">");if(i<0)return;t=e.slice(r+1,r+i),r+=i+1}else{let i=0,s=r,l=Math.min(e.length,s+2e3);for(;r<l;r++){let p=e[r];if(p==="\\")r++;else{if(/\s/.test(p??""))break;if(p==="(")i++;else if(p===")"){if(i===0)break;i--}}}t=e.slice(s,r)}for(;e[r]===" ";)r++;let n=e[r];if(n==='"'||n==="'"){let i=e.slice(r+1,r+1+2e3).indexOf(n);if(i<0)return;for(r+=i+2;e[r]===" ";)r++}return e[r]===")"?{href:t,end:r+1}:void 0}function Mr(e,o=!1,r=0){if(r>24)return e?[{kind:"text",text:e}]:[];let t=[],n=new Map,i=(f,u,$)=>{let b=n.get(f);if(b!==void 0&&u>=b)return-1;let g=$();return g<0&&n.set(f,Math.min(u,b??u)),g},s,l=f=>(s??=Nh(e),s.get(f)??-1),p="",d=()=>{p&&t.push({kind:"text",text:p}),p=""},c=f=>{d(),t.push(f)},m=0;for(;m<e.length;){let f=e[m],u=e[m+1]??"";if(f==="\\"&&Ih.test(u)){p+=u,m+=2;continue}if(f===`
`||f==="\\"&&u===`
`){for(p=p.replace(/ +$/,""),c({kind:"break"}),m+=f===`
`?1:2;e[m]===" ";)m++;continue}if(f==="`"){let g=Ja(e,m,"`"),x=i(`code${g}`,m+g,()=>nm(e,m+g,g));if(x<0){p+="`".repeat(g),m+=g;continue}let h=e.slice(m+g,x).replace(/\n/g," ");h.length>1&&h.startsWith(" ")&&h.endsWith(" ")&&h.trim()&&(h=h.slice(1,-1)),c({kind:"code",text:h}),m=x+g;continue}let $=f==="!"&&u==="["&&e[m+2]==="[";if(!o&&(f==="["&&u==="["||$)){let g=m+($?3:2),x=i("]]",g,()=>e.indexOf("]]",g)),h=x<0?"":e.slice(g,x);if(h.trim()&&!h.includes(`
`)){let y=h.indexOf("|"),T=(y<0?h:h.slice(0,y)).trim(),w=y<0?"":h.slice(y+1).trim(),E=(T.split("#")[0]??"").trim().split(/\s+/)[0]??"";c({kind:"entry",id:Dh.test(E)?E:"",label:w||T}),m=x+2;continue}}let b=f==="!"&&u==="[";if(!o&&(f==="["||b)){let g=m+(b?2:1),x=l(g-1),h=x<0?void 0:jh(e,x+1);if(h){let y=e.slice(g,x),T=Pi(h.href),w=b?[{kind:"text",text:y||h.href}]:Mr(y,!0,r+1);T?c({kind:"link",href:T,children:w}):(d(),t.push(...w)),m=h.end;continue}}if(!o&&f==="<"){Ju.lastIndex=m;let g=Ju.exec(e),x=g?.[1]??"",h=g?Pi(x):void 0;if(g&&h){c({kind:"link",href:h,children:[{kind:"text",text:x}]}),m+=g[0].length;continue}}if(!o&&f==="h"&&!Di.test(e[m-1]??"")){Xu.lastIndex=m;let g=Xu.exec(e);if(g){let x=g[0].replace(/[.,:;!?'"*_~]+$/,"");for(;x.endsWith(")")&&(x.match(/\(/g)??[]).length<(x.match(/\)/g)??[]).length;)x=x.slice(0,-1);let h=Pi(x);if(h){c({kind:"link",href:h,children:[{kind:"text",text:x}]}),m+=x.length;continue}}}if(f==="~"&&u==="~"||f==="*"||f==="_"){let g=u===f,x=g?f+f:f,h=e[m+x.length]??" ",T=!/\s/.test(h)&&!(f==="_"&&Di.test(e[m-1]??""))&&!(!g&&h===f)?i(x,m+x.length,()=>Mh(e,m+x.length,x)):-1;if(T>m+x.length){c({kind:f==="~"?"del":g?"strong":"em",children:Mr(e.slice(m+x.length,T),o,r+1)}),m=T+x.length;continue}p+=x,m+=x.length;continue}p+=f,m++}return d(),t}var Oi={text:"",blocks:[]};function zh(e){return e!==Oi.text&&(Oi={text:e,blocks:am(e)}),Oi.blocks}function Fo(e,o){return e.map((r,t)=>{switch(r.kind){case"text":return r.text;case"code":return a`<code key=${t}>${r.text}</code>`;case"strong":return a`<strong key=${t}>${Fo(r.children,o)}</strong>`;case"em":return a`<em key=${t}>${Fo(r.children,o)}</em>`;case"del":return a`<del key=${t}>${Fo(r.children,o)}</del>`;case"break":return a`<br key=${t} />`;case"link":return a`<a key=${t} class="underline" href=${r.href} target="_blank" rel="noopener noreferrer">${Fo(r.children,o)}</a>`;case"entry":return r.id?!o.exists||o.exists.has(r.id)?a`<a key=${t} class="underline" href=${Ve} onClick=${Je(`/entradas/${r.id}`)}>${r.label}</a>`:a`<span key=${t} class="text-error underline [cursor:help] [text-decoration-style:wavy]" title=${`No hay una entrada ${r.id}`}>${r.label}<span class="sr-only"> (enlace roto)</span></span>`:r.label;default:return null}})}function Fh(e,o){let r=e.filter(t=>t.kind==="paragraph").length;return e.map((t,n)=>t.kind==="paragraph"&&r===1?Fo(t.children,o):qi(t,n,o))}var im=e=>e?{left:"group-[&]/markdown-table:text-left",center:"group-[&]/markdown-table:text-center",right:"group-[&]/markdown-table:text-right"}[e]:void 0;function qi(e,o,r){switch(e.kind){case"heading":{let t=`h${Math.min(6,e.level+1)}`;return a`<${t} key=${o} class="group-[&]/markdown:mt-2 group-[&]/markdown:first:mt-0 group-[&]/markdown:text-destacado group-[&]/markdown:font-semibold">${Fo(e.children,r)}<//>`}case"paragraph":return a`<p key=${o}>${Fo(e.children,r)}</p>`;case"code":return a`<pre key=${o} class="px-3.5 py-2.5 overflow-x-auto rounded-lg bg-hundido [&_code]:p-0 [&_code]:bg-transparent [&_code]:text-nota [&_code]:whitespace-pre"><code>${e.text}</code></pre>`;case"view":{let t=r.viewLink(e.name),n=e.name||"sin nombre";return a`<p key=${o} class="px-3.5 py-2.5 rounded-lg bg-accion-tenue">
        ${t?a`Vista de Obsidian «${n}»: <a class="underline" href=${Ve} onClick=${Je(t)}>ver la lista en el panel</a>`:`Vista de Obsidian «${n}», que el panel no reproduce: «Ver el texto original» muestra cómo está escrita.`}
      </p>`}case"quote":return a`<blockquote key=${o} class="grid gap-2 pl-3.5 border-l-2 border-linea text-suave [:where(&>*)]:m-0">${e.children.map((t,n)=>qi(t,n,r))}</blockquote>`;case"list":{let t=e.items.map((n,i)=>a`<li key=${i}>${Fh(n,r)}</li>`);return e.ordered?a`<ol key=${o} start=${e.start}>${t}</ol>`:a`<ul key=${o}>${t}</ul>`}case"table":return a`<div key=${o} class="group/markdown-table overflow-x-auto border rounded-lg border-linea">
        <table class="group/table w-full border-collapse [&_td]:h-11 [&_th]:px-2.5 [&_th]:first:pl-3.5 [&_th]:last:pr-3.5 [&_td]:px-2.5 [&_td]:first:pl-3.5 [&_td]:last:pr-3.5 [&_th]:py-2 [&_td]:py-1.5 [&_th]:border-b [&_th]:border-linea [&_td]:border-b [&_td]:border-linea [&_tbody_tr:last-child_td]:border-b-0 [&_th]:bg-hundido [&_tbody_tr]:hover:bg-accion-tenue/55 [&_th]:text-left [&_td]:text-left [&_th]:text-nota [&_th]:font-semibold [&_th]:whitespace-nowrap [&_th]:text-suave [&_th]:align-middle [&_td]:align-middle [&_tbody_tr]:transition-colors">
          <thead>
            <tr>${e.head.map((t,n)=>a`<th key=${n} class=${im(e.align[n]??"")}>${Fo(t,r)}</th>`)}</tr>
          </thead>
          <tbody>
            ${e.rows.map((t,n)=>a`<tr key=${n}>${t.map((i,s)=>a`<td key=${s} class=${im(e.align[s]??"")}>${Fo(i,r)}</td>`)}</tr>`)}
          </tbody>
        </table>
      </div>`;case"rule":return a`<hr key=${o} />`}}function vr({text:e,known:o,viewLink:r=()=>{}}){let t={exists:o?new Set(o):void 0,viewLink:r};return a`<div class="group/markdown grid gap-2.5 wrap-anywhere text-lectura [max-width:72ch] [&_ul]:grid [&_ul]:gap-1 [&_ol]:grid [&_ol]:gap-1 [&_hr]:w-full [:where(&>*)]:m-0 [&_ul]:pl-5 [&_ol]:pl-5 [&_code]:px-1 [&_ul]:list-disc [&_ol]:list-decimal [&_code]:[border-radius:0.25rem] [&_hr]:border-0 [&_hr]:border-t [&_hr]:border-linea [&_code]:bg-hundido">${zh(e).map((n,i)=>qi(n,i,t))}</div>`}function sm({body:e,title:o,truncated:r,raw:t,onRaw:n,known:i,viewLink:s}){let l=o===void 0?{text:e,empty:[]}:Yu(e,o);return a`${r?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">La nota supera el millón de caracteres: aquí se ve el comienzo, y no se edita desde el panel.</p>`:null}
    <div class="flex justify-end"><${qe} id="entrada-original" checked=${t} onChange=${n} label="Ver el texto original" /></div>
    ${t?a`<pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${e}</pre>`:a`${vr({text:l.text,known:i,viewLink:s})}${l.empty.length?a`<p class="mt-4 pt-2.5 border-dashed border-t border-linea text-nota text-suave [max-width:72ch]">Sin completar: ${l.empty.join(", ")}.</p>`:null}`}`}function lm({id:e,title:o,ids:r,empty:t}){return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby=${e}>
    <${D} level=${3} id=${e}>${o} (${r.length})<//>
    ${r.length?a`<ul class="grid gap-1 p-0 list-none">${r.map(n=>a`<li key=${n}><${De} id=${n} /></li>`)}</ul>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${t}</p>`}
  </section>`}function dm({outgoing:e,incoming:o}){return a`<div class="group/grid grid items-start gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(19rem,_100%),_1fr))]">
    <${lm} id="enlaces-salientes" title="Enlaza a" ids=${e} empty="No enlaza a otras entradas." />
    <${lm} id="enlaces-entrantes" title="La enlazan" ids=${o} empty="Ninguna entrada la enlaza." />
  </div>`}function pm(e){return e.length?e.join(", "):"nada"}function cm({conflict:e,busy:o,onApply:r,onDiscard:t}){let{other:n,clashes:i}=e;return a`<section class="group/banner-warn p-4 px-3.5 py-2.5 border border-linea/70 rounded-lg bg-aviso-tenue shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="conflicto-titulo" role="alert">
    <h2 id="conflicto-titulo" class="mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0">Alguien la modificó mientras usted la editaba</h2>
    <p>Lo que usted escribió sigue en el formulario. El otro cambio tocó los campos ${pm(n.fields.map(Ze))} y las secciones ${pm(n.sections)}.</p>
    ${i.length?a`<p>Los dos cambiaron lo mismo en ${i.length===1?"una parte":`${i.length} partes`}: compare y decida.</p>
            <table class="group/table w-full border-collapse [&_td]:h-11 [&_th]:px-2.5 [&_th]:first:pl-3.5 [&_th]:last:pr-3.5 [&_td]:px-2.5 [&_td]:first:pl-3.5 [&_td]:last:pr-3.5 [&_th]:py-2 [&_td]:py-1.5 [&_th]:border-b [&_th]:border-linea [&_td]:border-b [&_td]:border-linea [&_tbody_tr:last-child_td]:border-b-0 [&_th]:bg-hundido [&_tbody_tr]:hover:bg-accion-tenue/55 [&_th]:text-left [&_td]:text-left [&_th]:text-nota [&_th]:font-semibold [&_th]:whitespace-nowrap [&_th]:text-suave [&_th]:align-middle [&_td]:align-middle [&_tbody_tr]:transition-colors">
              <caption class="sr-only">Lo que los dos cambiaron</caption>
              <thead><tr><th scope="col">Parte</th><th scope="col">Lo suyo</th><th scope="col">La versión nueva</th></tr></thead>
              <tbody>
                ${i.map(s=>a`<tr key=${s.part}>
                    <th scope="row">${s.label}</th>
                    <td><pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${s.mine}</pre></td>
                    <td><pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${s.theirs}</pre></td>
                  </tr>`)}
              </tbody>
            </table>`:a`<p>Lo suyo toca otras partes: se puede aplicar sobre la versión nueva sin pisar lo del otro.</p>`}
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} busy=${o} onClick=${r}>${i.length?"Aplicar lo mío de todos modos":"Aplicar lo mío sobre la versión nueva"}<//>
      <${_} variant="secondary" disabled=${o} onClick=${t}>Descartar lo mío y ver la versión nueva<//>
    </div>
  </section>`}function Uh(e){return e===0?"ninguna":e===1?"1 entrada":`${e} entradas`}var Vh=[{key:"opcion",label:"Opción",render:e=>a`<${Ke} to=${`/entradas/${e.id}`} title=${e.titulo} id=${e.id} />`},{key:"estado",label:"Estado",nowrap:!0,render:e=>a`<${ko} value=${e.estado} />`},{key:"verificacion",label:"Verificación",nowrap:!0,render:e=>a`<${To} value=${e.verificacion??void 0} />`},{key:"nombrada_por",label:"La nombran",nowrap:!0,render:e=>Uh(e.nombrada_por)}];function um({options:e}){return a`<${ce}
    caption="Opciones del módulo"
    columns=${Vh}
    rows=${e}
    rowKey=${o=>o.id}
    empty="Este módulo todavía no tiene opciones."
  />`}function Za({commits:e,shown:o,onShowDiff:r,onRestore:t}){let n=[{key:"date",label:"Fecha",nowrap:!0,render:({commit:i})=>Y(i.date)},{key:"author",label:"Autor",nowrap:!0,render:({commit:i})=>i.author},{key:"operation",label:"Operación",nowrap:!0,render:({commit:i})=>i.operation?a`<code>${i.operation}</code>`:"—"},{key:"subject",label:"Descripción",render:({commit:i})=>i.subject},{key:"sha",label:"Commit",nowrap:!0,render:({commit:i})=>a`<code>${de(i.sha)}</code>`}];return(r||t)&&n.push({key:"actions",label:"Acciones",nowrap:!0,render:({commit:i,index:s})=>a`<span class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        ${r&&s<e.length-1?a`<${_} variant=${o===i.sha?"primary":"secondary"} onClick=${()=>r(s)}>Ver cambios<//>`:null}
        ${t&&s>0?a`<${_} variant="secondary" onClick=${()=>t(i)}>Volver a esta versión<//>`:null}
      </span>`}),a`<${ce}
    caption="Historial de cambios"
    columns=${n}
    rows=${e.map((i,s)=>({commit:i,index:s}))}
    rowKey=${i=>i.commit.sha}
    empty="No hay commits para esta nota."
  />`}function mm({ids:e}){return e.length?a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
    <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">${e.length===1?"Esta entrada tiene una propuesta pendiente":`Esta entrada tiene ${e.length} propuestas pendientes`}</p>
    <p class="mt-0.5 text-nota">
      ${e.map((o,r)=>a`${r?", ":""}<${Q} key=${o} to=${`/propuestas/${o}`}>${o}<//>`)}. Al aprobarse, se aplica sobre la
      versión de ese momento.
    </p>
  </div>`:null}function en({rows:e,caption:o}){let r=e.some(t=>t.before!==void 0);return a`<div class="relative overflow-x-auto border rounded-xl border-linea/70 [background:linear-gradient(to_right,_var(--superficie)_30%,_transparent)_left_/_2.5rem_100%_no-repeat_local,_linear-gradient(to_left,_var(--superficie)_30%,_transparent)_right_/_2.5rem_100%_no-repeat_local,_radial-gradient(farthest-side_at_0_50%,_var(--tinta),_transparent)_left_/_0.7rem_100%_no-repeat_scroll,_radial-gradient(farthest-side_at_100%_50%,_var(--tinta),_transparent)_right_/_0.7rem_100%_no-repeat_scroll,_var(--superficie)] shadow-suave group-[&]/listing:border-0 group-[&]/listing:border-t group-[&]/listing:rounded-none group-[&]/listing:border-linea supports-[color:color-mix(in_lab,_red,_red)]:[background:linear-gradient(to_right,_var(--superficie)_30%,_transparent)_left_/_2.5rem_100%_no-repeat_local,_linear-gradient(to_left,_var(--superficie)_30%,_transparent)_right_/_2.5rem_100%_no-repeat_local,_radial-gradient(farthest-side_at_0_50%,_color-mix(in_srgb,_var(--tinta)_20%,_transparent),_transparent)_left_/_0.7rem_100%_no-repeat_scroll,_radial-gradient(farthest-side_at_100%_50%,_color-mix(in_srgb,_var(--tinta)_20%,_transparent),_transparent)_right_/_0.7rem_100%_no-repeat_scroll,_var(--superficie)] group-[&]/listing:shadow-none group-[[aria-busy=true]]/results:[cursor:progress] group-[[aria-busy=true]]/results:opacity-60">
    <table class="group/table w-full border-collapse [&_td]:h-11 [&_th]:px-2.5 [&_th]:first:pl-3.5 [&_th]:last:pr-3.5 [&_td]:px-2.5 [&_td]:first:pl-3.5 [&_td]:last:pr-3.5 [&_th]:py-2 [&_td]:py-1.5 [&_th]:border-b [&_th]:border-linea [&_td]:border-b [&_td]:border-linea [&_tbody_tr:last-child_td]:border-b-0 [&_th]:bg-hundido [&_tbody_tr]:hover:bg-accion-tenue/55 [&_th]:text-left [&_td]:text-left [&_th]:text-nota [&_th]:font-semibold [&_th]:whitespace-nowrap [&_th]:text-suave [&_th]:align-middle [&_td]:align-middle [&_tbody_tr]:transition-colors">
      <caption class="sr-only">${o}</caption>
      <thead>
        <tr>
          <th scope="col">Campo</th>
          ${r?a`<th scope="col">Ahora</th>`:null}
          <th scope="col">Propuesto</th>
        </tr>
      </thead>
      <tbody>
        ${e.map((t,n)=>a`<tr key=${n}>
            <th scope="row">${t.field}</th>
            ${r?a`<td>${t.before??"—"}</td>`:null}
            <td>${t.after}</td>
          </tr>`)}
      </tbody>
    </table>
  </div>`}function fm({id:e,query:o,results:r,selected:t,exclude:n,busy:i,invalid:s=!1,describedBy:l,onQuery:p,onSearch:d,onPick:c}){return a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    ${Pr({id:e,query:o,results:r,exclude:[n,t].filter(Boolean),busy:i,invalid:s,describedBy:l,notFound:"La búsqueda no encontró entradas vigentes que puedan reemplazarla.",onQuery:p,onSearch:d,onPick:c})}
    ${t?a`<p>
            La reemplaza: <${De} id=${t} />
            <${_} variant="ghost" size="sm" onClick=${()=>c("")}>Quitar<//>
          </p>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Ninguna entrada la reemplaza todavía: búsquela por su título o su ID, o déjelo así.</p>`}
  </div>`}var Hh=["tipo","nuevo_titulo","destino_modulo","contenido_propuesto","operaciones","reemplazada_por","restringida","motivo"],Xe=e=>`propuesta-${e.replaceAll("_","-")}`,Gh={query:"",results:void 0,busy:!1,onQuery:()=>{},onSearch:()=>{}};function gm({kinds:e,initial:o,target:r,state:t,incoming:n,modules:i,replacement:s=Gh,draftKey:l,busy:p,error:d,serverFields:c={},onSubmit:m,onCancel:f}){let[u,$]=ye(`${l}:valores`,o),b={...o,...u},[g,x]=v({}),h=$e();oo(JSON.stringify(b)!==JSON.stringify(o),fr);let y=(L,G)=>{$(S=>({...S,[L]:G,...L==="tipo"&&G==="reemplazar_cuerpo"&&!S.contenido_propuesto?{contenido_propuesto:r.body}:{}})),x(S=>S[L]?{...S,[L]:void 0}:S)},T=L=>{if(L.preventDefault(),p)return;let G=Hu(b,r);x(G);let S=Hh.find(C=>G[C]);S?h(Xe(S)):m(b)},w=L=>g[L]??c[L],E=(L,G=!1)=>[G?`${Xe(L)}-hint`:"",w(L)?`${Xe(L)}-error`:""].filter(Boolean).join(" ")||void 0,j=[{value:"",label:i?"Elija un módulo":"Cargando los módulos…"},...(i??[]).filter(L=>L.id!==r.module).map(L=>({value:L.id,label:`${L.codigo_modulo??L.id} · ${L.titulo}`}))],R=null;b.tipo==="renombrar"?R=a`<${k} id=${Xe("nuevo_titulo")} label="Nuevo título" hint="El archivo conserva su nombre; el título actual queda como alias." error=${w("nuevo_titulo")}>
      <${q}
        id=${Xe("nuevo_titulo")}
        value=${b.nuevo_titulo}
        onInput=${L=>y("nuevo_titulo",L)}
        maxLength=${Ga}
        autocomplete="off"
        invalid=${!!w("nuevo_titulo")}
        describedBy=${E("nuevo_titulo",!0)}
      />
    <//>`:b.tipo==="mover"?R=a`<${k} id=${Xe("destino_modulo")} label="Módulo de destino" hint="Un módulo del mismo proyecto." error=${w("destino_modulo")}>
      <${F}
        id=${Xe("destino_modulo")}
        value=${b.destino_modulo}
        onChange=${L=>y("destino_modulo",L)}
        options=${j}
        invalid=${!!w("destino_modulo")}
        describedBy=${E("destino_modulo",!0)}
      />
    <//>`:b.tipo==="archivar"?R=a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">
      Estado actual: ${he("estado",t)}. Al aprobarla queda archivada: sale de las búsquedas y las listas, y sigue en el vault y en el panel.
    </p>`:b.tipo==="eliminar"?R=a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">Al aprobarla, la entrada se borra del vault; si es un documento, también su archivo. El historial de git conserva los dos.</p>
      ${n.length?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">
                ${n.length===1?"Una entrada enlaza":`${n.length} entradas enlazan`} a esta: al eliminarla, sus enlaces quedan rotos. Archivarla la retira sin
                romperlos.
              </p>
              <p><span class="flex flex-wrap gap-x-2 gap-y-1">${n.map(L=>a`<span key=${L}><${De} id=${L} /></span>`)}</span></p>`:null}`:b.tipo==="reemplazar_cuerpo"?R=a`<${k}
      id=${Xe("contenido_propuesto")}
      label="Contenido propuesto"
      hint="La nota entera en Markdown, con su título: al aprobarla reemplaza el contenido actual."
      error=${w("contenido_propuesto")}
    >
      <${ie}
        id=${Xe("contenido_propuesto")}
        value=${b.contenido_propuesto}
        onInput=${L=>y("contenido_propuesto",L)}
        rows=${14}
        code
        invalid=${!!w("contenido_propuesto")}
        describedBy=${E("contenido_propuesto",!0)}
      />
    <//>`:b.tipo==="cambiar_campos"?R=a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" id=${Xe("operaciones")} tabindex="-1">
      ${b.operaciones.length?a`<${en} rows=${Qa(b.operaciones,r.frontmatter)} caption="Cambios de campos propuestos" />`:null}
      ${w("operaciones")?a`<p class="text-nota font-medium text-error animate-cae" id=${`${Xe("operaciones")}-error`}>${w("operaciones")}</p>`:null}
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Al aprobarla se aplican estos cambios sobre la versión de la entrada de ese momento.</p>
    </div>`:b.tipo==="retirar"?R=a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">
        Al aprobarla, la entrada pasa a obsoleta: sale de las búsquedas y de las listas, y quien la pida por su ID lee cuál la reemplaza. Sigue en el
        vault y en el historial, y una propuesta de reactivar la devuelve.
      </p>
      <${k}
        id=${Xe("reemplazada_por")}
        label="Entrada que la reemplaza (opcional)"
        hint="Al aprobarla, esa entrada la nombra en «Reemplaza a»."
        error=${w("reemplazada_por")}
      >
        <${fm}
          id=${Xe("reemplazada_por")}
          query=${s.query}
          results=${s.results}
          selected=${b.reemplazada_por}
          exclude=${r.id}
          busy=${s.busy}
          invalid=${!!w("reemplazada_por")}
          describedBy=${E("reemplazada_por",!0)}
          onQuery=${s.onQuery}
          onSearch=${s.onSearch}
          onPick=${L=>y("reemplazada_por",L)}
        />
      <//>`:b.tipo==="reactivar"?R=a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">
      Estado actual: ${he("estado",t)}. Al aprobarla vuelve a vigente: aparece otra vez en las búsquedas y las listas, y la entrada que la
      reemplazaba deja de nombrarla.
    </p>`:b.tipo==="marcar_restringida"&&(R=a`<fieldset class="min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" aria-describedby=${E("restringida")}>
      <legend>Confidencialidad y cumplimiento</legend>
      <${qe}
        id=${Xe("restringida")}
        checked=${b.restringida}
        onChange=${L=>y("restringida",L)}
        label="Restringida: sus lecturas quedan en la auditoría y cada cambio necesita una propuesta"
      />
      <div class="grid gap-1 pl-5">
        ${$r.map(L=>a`<${qe}
            key=${L.name}
            id=${`propuesta-cumplimiento-${L.name}`}
            checked=${b.cumplimiento.includes(L.name)}
            onChange=${G=>y("cumplimiento",G?[...b.cumplimiento,L.name]:b.cumplimiento.filter(S=>S!==L.name))}
            label=${L.label}
          />`)}
      </div>
      ${w("restringida")?a`<p class="text-nota font-medium text-error animate-cae" id=${`${Xe("restringida")}-error`}>${w("restringida")}</p>`:null}
    </fieldset>`);let U=e.filter(L=>L!=="cambiar_campos"||b.operaciones.length>0||b.tipo==="cambiar_campos");return a`<form class=${b.tipo==="reemplazar_cuerpo"?"grid gap-4 max-w-none p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]":"grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]"} onSubmit=${T} noValidate>
    ${d?a`<${P} ...${d} />`:null}
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">La entrada no cambia hasta que otro revisor o administrador apruebe la propuesta; al aprobarla, el cambio se aplica solo.</p>
    <${k} id=${Xe("tipo")} label="Tipo de cambio" error=${w("tipo")}>
      <${F}
        id=${Xe("tipo")}
        value=${b.tipo}
        onChange=${L=>y("tipo",L)}
        options=${[...b.tipo?[]:[{value:"",label:"Elija el cambio"}],...U.map(L=>({value:L,label:rr(L)}))]}
        invalid=${!!w("tipo")}
        describedBy=${E("tipo")}
      />
    <//>
    ${R}
    <${k} id=${Xe("motivo")} label="Motivo" hint="Lo lee quien revisa la propuesta, y queda en ella." error=${w("motivo")}>
      <${ie}
        id=${Xe("motivo")}
        value=${b.motivo}
        onInput=${L=>y("motivo",L)}
        rows=${3}
        maxLength=${or}
        invalid=${!!w("motivo")}
        describedBy=${E("motivo",!0)}
      />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${p}>Enviar la propuesta<//>
      <${_} variant="secondary" disabled=${p} onClick=${f}>Cancelar<//>
    </div>
  </form>`}function bm({sections:e,draftKey:o,busy:r,error:t,onSubmit:n,onCancel:i}){let[s,l]=ye(`${o}:elegida`,e[0]?.title??""),[p,d]=ye(`${o}:textos`,Object.fromEntries(e.map(h=>[h.title,h.content]))),[c,m]=ye(`${o}:motivo`,""),[f,u]=v({}),$=$e(),b=e.filter(h=>p[h.title]!==h.content);oo(b.length>0,fr);let g=h=>{if(h.preventDefault(),r)return;let y=b.find(w=>(p[w.title]??"").length>2e5),T={};if(y&&(T.contenido=`«${y.title}» supera ${2e5.toLocaleString("es")} caracteres.`),c.trim().length>co&&(T.motivo=`Escriba hasta ${co} caracteres.`),u(T),y){l(y.title),$("seccion-contenido");return}if(T.motivo){$("seccion-motivo");return}n({operaciones:Vl(e,p),motivo:c.trim()})},x=e.map(h=>({value:h.title,label:`${"— ".repeat(Math.max(0,h.level-2))}${h.title}${b.includes(h)?" (modificada)":""}`}));return a`<form class="grid gap-4 max-w-none p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${g} noValidate>
    ${t?a`<${P} ...${t} />`:null}
    <${k} id="seccion-nombre" label="Sección" hint="Se guardan todas las secciones modificadas.">
      <${F} id="seccion-nombre" value=${s} onChange=${l} options=${x} describedBy="seccion-nombre-hint" />
    <//>
    <div class="grid gap-3 @min-[52rem]:grid-cols-2" data-editor>
    <${k}
      id="seccion-contenido"
      label=${`Contenido de «${s}»`}
      hint="En Markdown. Las subsecciones no aparecen aquí y no cambian."
      error=${f.contenido}
    >
      <${ie}
        key=${s}
        id="seccion-contenido"
        value=${p[s]??""}
        onInput=${h=>{d(y=>({...y,[s]:h})),u(y=>({...y,contenido:void 0}))}}
        rows=${14}
        code
        invalid=${!!f.contenido}
        describedBy=${["seccion-contenido-hint",f.contenido?"seccion-contenido-error":""].filter(Boolean).join(" ")}
      />
    <//>
    <section class="grid content-start gap-2.5 max-h-128 p-3.5 overflow-y-auto border rounded-lg border-linea bg-superficie" aria-labelledby="seccion-vista-previa">
      <p class="text-nota font-semibold text-suave" id="seccion-vista-previa">Vista previa</p>
      ${vr({text:p[s]??""})}
    </section>
    </div>
    <${k} id="seccion-motivo" label="Motivo (opcional)" hint="Queda en el historial, con el cambio." error=${f.motivo}>
      <${q}
        id="seccion-motivo"
        value=${c}
        onInput=${h=>{m(h),u(y=>({...y,motivo:void 0}))}}
        maxLength=${co}
        autocomplete="off"
        invalid=${!!f.motivo}
        describedBy=${["seccion-motivo-hint",f.motivo?"seccion-motivo-error":""].filter(Boolean).join(" ")}
      />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${r}>Guardar cambios<//>
      <${_} variant="secondary" disabled=${r} onClick=${i}>Cancelar<//>
    </div>
  </form>`}function $m({result:e}){return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="entrada-validacion" aria-live="polite">
    <${D} level=${2} id="entrada-validacion" focusable>Validación<//>
    ${e.valid?a`<p class="px-3 py-2 rounded-lg bg-ok-tenue font-medium text-ok">Cumple el esquema y las reglas del vault, y sus enlaces llevan a notas que existen.</p>`:a`<p class="px-3 py-2 rounded-lg bg-error-tenue font-medium text-error">${W(e.errors.length,"problema","problemas")}</p>
            <ul class="grid gap-1.5 p-0 list-none">
              ${e.errors.map((o,r)=>a`<li key=${r} class="flex flex-wrap items-baseline gap-x-2 gap-y-1 px-3 py-2 rounded-lg bg-hundido [&_code]:px-1 [&_code]:[border-radius:0.25rem] [&_code]:bg-superficie">
                  <code>${o.field}</code>
                  <span class="text-nota text-suave basis-full">${o.message}</span>
                </li>`)}
            </ul>`}
  </section>`}var Kh=new Set(["actualizado","actualizado_por"]);function Mi(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").trim().toLowerCase()}function Ni(e){return new Map(pr(e.body).map(o=>[Mi(o.title),o]))}function vm(e){return e==null||e===""?"(sin valor)":Array.isArray(e)?e.map(String).join(`
`):String(e)}function Qh(e,o){let t=[...new Set([...Object.keys(e.frontmatter),...Object.keys(o.frontmatter)])].filter(l=>!Kh.has(l)&&JSON.stringify(e.frontmatter[l])!==JSON.stringify(o.frontmatter[l])),n=Ni(e),i=Ni(o),s=[...new Set([...n.keys(),...i.keys()])].filter(l=>n.get(l)?.content!==i.get(l)?.content).map(l=>i.get(l)?.title??n.get(l)?.title??l);return{fields:t,sections:s}}function hm(e,o,r){let t=Qh(e,o),n=new Set(t.sections.map(Mi)),i=Ni(o),s=[];for(let l of r)if(l.op==="replace_section"){let p=Mi(l.seccion);n.has(p)&&s.push({part:`seccion:${p}`,label:l.seccion,mine:l.contenido,theirs:i.get(p)?.content??"(sin valor)"})}else if(t.fields.includes(l.campo)&&!s.some(p=>p.part===`campo:${l.campo}`)){let p=l.op==="set_field"?vm(l.valor):`agregar ${l.destino_id}`;s.push({part:`campo:${l.campo}`,label:Ze(l.campo),mine:p,theirs:vm(o.frontmatter[l.campo])})}return{other:t,clashes:s}}var[Wh,Yh,Xh]=ja.map(e=>e.value),on={verificacion:"pendiente"},Jh=new Map([["Opciones",{tipo:"opcion"}],["Documentos",{tipo:"documento"}],["Cambios",{tipo:Wh}],["Módulos",{tipo:"modulo"}],["Decisiones",{tipo:"decision"}],["Conocimiento por verificar",{...on,tipo:Yh}],["Catálogo por aceptar",{...on,tipo:Xh}],["Pendientes de verificación",on],["Pendientes",on]]);function _m(e,o){let r=Jh.get(e.trim());if(!r||!o.project)return;let t=o.type==="modulo"?{proyecto:o.project,modulo:o.id}:{proyecto:o.project};return`/entradas?${new URLSearchParams({...t,...r})}`}function rn(e,o){let r=O(e?`${e}?limit=${o}`:null),t=`${e}@${r.data?.commits[0]?.sha??""}`,[n,i]=v({key:"",commits:[],next:void 0}),s=n.key===t?n:{key:t,commits:[],next:r.data?.next_cursor},l=te(async()=>{if(!e||!s.next)return;let p=await N.get(`${e}?limit=${o}&cursor=${s.next}`);i({key:t,commits:[...s.commits,...p.commits],next:p.next_cursor})});return{data:r.data?{...r.data,commits:[...r.data.commits,...s.commits]}:r.data,loading:r.loading,error:r.error,reload:r.reload,hasMore:!!s.next,busy:l.busy,more:l.run}}var Zh={util:"Útil",incorrecta:"Incorrecta",desactualizada:"Desactualizada"};function ym({reads:e,lastRead:o,reports:r=[]}){return e===void 0?null:a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="entrada-uso">
    <h2 id="entrada-uso" class="mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0">Uso</h2>
    <p>${e?`Leída ${W(e,"vez","veces")}; la última, el ${Ne(o)}.`:"Nadie la leyó todavía por MCP ni por el panel."}</p>
    ${r.length?a`<ul class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            ${r.map(t=>a`<li>
                <${Z} tone=${t.resultado==="util"?"ok":t.atendido?"neutral":"warn"} dot=${!0}>${Zh[t.resultado]}<//>
                ${" "}${t.por}, el ${Ne(t.en)}${t.nota?`: ${t.nota}`:""}
                ${t.atendido?a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota"> (atendido por ${t.atendido.por})</span>`:null}
              </li>`)}
          </ul>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Sin reportes de quienes la usaron.</p>`}
  </section>`}var e_={comprobada:{tone:"ok",label:"Commits en la rama"},"no-encontrada":{tone:"danger",label:"Commits que no están en la rama"},"sin-acceso":{tone:"warn",label:"Sin acceso al repositorio"},"sin-comprobar":{tone:"neutral",label:"Sin comprobar todavía"}};function ji(e){if(!e)return null;let o=e_[e.estado]??{tone:"neutral",label:"Sin comprobar todavía"};return a`<${Z} tone=${o.tone} dot=${!0}>${o.label}<//>`}function xm({evidence:e,busy:o=!1,failure:r=null,onCheck:t}){return e?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="entrada-evidencia">
    <h2 id="entrada-evidencia" class="mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0">Evidencia</h2>
    <p>${ji(e)}${e.comprobada_en?` Comprobada el ${Ne(e.comprobada_en)}.`:""}</p>
    ${e.faltan?.length?a`<p>No están en la rama: ${e.faltan.map(n=>a`<code>${n}</code> `)}</p>`:null}
    ${e.motivo?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.motivo}</p>`:null}
    ${e.estado==="no-encontrada"?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Así no se verifica: devuélvala a su autor para que corrija la rama o los commits.</p>`:null}
    ${r?a`<${P} ...${r} />`:null}
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} variant="secondary" busy=${o} onClick=${t}>Comprobar ahora<//></div>
  </section>`:null}var zi=["fix","funcionalidad","decision","conocimiento","opcion-nueva","arquitectura"],o_=["proyecto","modulo","opcion","documento"],r_=[...zi,...o_],km=[7,14,30],ht=50,tn={proyecto:"",modulo:"",autor:"",tipo:"",estado:"",espera:""};function Em(e,o){let r=new URLSearchParams({clase:"conocimiento",limit:String(ht)});return o&&r.set("cursor",String(o)),e.proyecto&&r.set("project",e.proyecto),e.modulo&&r.set("modulo",e.modulo),e.autor&&r.set("autor",e.autor),e.tipo&&r.set("tipo",e.tipo),e.estado&&r.set("estado",e.estado),e.espera&&r.set("espera_min",e.espera),`/verification/queue?${r}`}function Sm(e){return e?`/verification/groups?${new URLSearchParams({project:e})}`:"/verification/groups"}function Cm(e,o){return e.muestra.every(r=>o.includes(r.id))}function Tm(e,o){return{grupo:e.grupo,vistas:e.muestra.map(r=>r.id).filter(r=>o.includes(r))}}function an(e){return[e.proyecto,e.modulo].filter(Boolean).join(" / ")||"Sin proyecto"}var Fi=[{value:"verificado",label:"Verificada: qué se comprobó"},{value:"devuelta",label:"Devuelta al autor: qué está mal o qué falta"},{value:"no-verificable",label:"No verificable: por qué no se puede comprobar"}],wm=20;function Rm(e,o){if(!Fi.some(r=>r.value===e))return"Elija el veredicto.";if(o.trim().length<wm)return`La nota dice qué se comprobó: ${wm} caracteres o más.`}function Am(e,o,r){return{expected_version:e.version,operaciones:[{op:"set_verdict",veredicto:o,nota:r.trim()}]}}function Lm(e,o,r=!1){return ve(o,"revisor")&&r_.includes(String(e.tipo))&&(e.verificacion==="pendiente"||r)}var _t=50;function Pm(e,o){let r=new URLSearchParams({limit:String(_t)});return o&&r.set("cursor",String(o)),e&&r.set("project",e),`/verification/review?${r}`}function Dm(e){if(e.revisar_en)return e.revision_vencida?{due:!0,text:`Le toca revisarse de nuevo desde el ${Be(e.revisar_en)}: si sigue vigente, verifíquela otra vez con lo que comprobó; si no, devuélvala o proponga retirarla.`}:{due:!1,text:`Se revisa de nuevo el ${Be(e.revisar_en)}.`}}var t_=4;function Im(e,o){let r=o.at(-1)?.curacion.veredictos??0,t=o.slice(0,-1).slice(-t_),n=t.length?t.reduce((s,l)=>s+l.curacion.veredictos,0)/t.length:0,i=[`${W(e,"entrada","entradas")} por verificar`,`${W(r,"veredicto","veredictos")} esta semana`];if(e>0&&n>0){let s=Math.ceil(e/n);i.push(s===1?"a este ritmo, alrededor de 1 semana":`a este ritmo, unas ${s} semanas`)}else e>0&&i.push("sin veredictos en las últimas semanas, no hay un plazo que estimar");return i.join(" · ")}function Bm({choice:e,note:o,busy:r=!1,error:t,onChoice:n,onNote:i,onSubmit:s}){let l=Rm(e,o);return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="entrada-veredicto">
    <${D} level=${2} id="entrada-veredicto">Verificación<//>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Esta entrada espera el veredicto de un revisor. Diga qué comprobó: la nota queda en la entrada y en su historial.</p>
    <${k} id="veredicto-elegido" label="Veredicto">
      <${F} id="veredicto-elegido" value=${e} onChange=${n} options=${[{value:"",label:"Elija uno"},...Fi]} />
    <//>
    <${k} id="veredicto-nota" label="Nota" hint="Qué comprobó, qué está mal o falta, o por qué no se puede comprobar: 20 caracteres o más." error=${t}>
      <${ie}
        id="veredicto-nota"
        value=${o}
        onInput=${i}
        rows=${3}
        maxLength=${2e3}
        invalid=${!!t}
        describedBy=${t?"veredicto-nota-hint veredicto-nota-error":"veredicto-nota-hint"}
      />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} busy=${r} disabled=${l!==void 0} onClick=${s}>Dar el veredicto<//>
    </div>
  </section>`}function Om({editable:e,editsSections:o,proposes:r,proposesFields:t,retires:n,admin:i}){let s=e?o?"secciones":"campos":void 0,l=[];r&&l.push("proponer"),t&&l.push("proponer-campos"),e&&s!=="campos"&&l.push("campos");let p=["validar"];return i&&p.push("auditoria"),n&&p.push("retirar"),s?{main:s,beside:l,more:p}:{beside:l,more:p}}var a_=30,Ui=[{key:"contenido",label:"Contenido"},{key:"ficha",label:"Ficha"},{key:"enlaces",label:"Enlaces"},{key:"historial",label:"Historial"}],n_=[...Ui.slice(0,3),{key:"opciones",label:"Opciones"},...Ui.slice(3)],i_={campos:"fields",secciones:"sections"};function qm(e,o){return e instanceof le?e.code==="VERSION_CONFLICT"?{...o,error:{...o.error,detail:"Alguien la modificó mientras usted la editaba. Lo que escribió sigue aquí: arriba se ve qué cambió y qué puede hacer."}}:e.code==="SENSITIVE_CHANGE"?{...o,error:{...o.error,detail:"Necesita una propuesta que apruebe otro revisor o administrador."}}:o:o}function s_(e){return e.flatMap(({key:o,value:r})=>{let t=o.split("#")[1]??o;return r&&typeof r=="object"&&!Array.isArray(r)?Object.entries(r).map(([n,i])=>`${t} · ${n}: ${Array.isArray(i)?i.join(", "):String(i)}`):[`${t}: ${String(r)}`]}).join(`
`)}function l_(e,o){let{tipo:r,usuario:t,codigo:n}=e.frontmatter;if(r==="propuesta")return{to:`/propuestas/${e.id}`,label:"Revisar la propuesta"};if(r==="documento")return{to:`/documentos/${e.id}`,label:"Abrir el documento"};if(r==="proyecto"&&typeof n=="string")return{to:`/proyectos/${n}`,label:"Abrir el proyecto"};if(o&&r==="usuario"&&typeof t=="string")return{to:`/usuarios/${t}`,label:"Abrir el usuario"}}function Mm(e){return{id:e.id,version:e.version,title:String(e.frontmatter.titulo??""),module:so(e.frontmatter.modulo),body:e.body,frontmatter:e.frontmatter}}function d_(e){return e?e.due?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">${e.text}</p>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.text}</p>`:null}function Nm({params:e}){let o=e.id??"",r=He.test(o),t=`/entries/${o}`,n=Oe(),i=ve(n?.user.role??"","admin"),s=O(r?t:null),[l,p]=ye(`entrada:${o}:modo`,i_[e.editar??""]??"view"),[d,c]=v("contenido"),[m,f]=v(!1),u=rn(r&&d==="historial"?`${t}/history`:null,a_),[$,b]=v(null),[g,x]=v(null),[h,y]=v(null),[T,w]=v(""),[E,j]=v(""),[R,U]=v(null),[L,G]=v(null),[S,C]=v(!1),[B,re]=v(0),[ae,je]=v(qr("",{})),[M,X]=ye(`entrada:${o}:campos-propuesta`,!1),se=$t(),xe=$t(),I=$e(),A=s.data,Ee=O(r?`/proposals?${new URLSearchParams({estado:"pendiente",entrada:o,limit:"5"})}`:null),ue=A?Nl(A.frontmatter):void 0,ne=typeof A?.frontmatter.tipo=="string"?A.frontmatter.tipo:"",Ye=O(l==="propose"&&ue&&Qe.test(ue)?`/projects/${ue}/modules`:null),uo=A?.frontmatter.commits,Io=d==="ficha"&&Array.isArray(uo)&&uo.length>0&&!oi(A?.frontmatter??{},void 0)||l==="fields"&&ne==="modulo",me=O(Io&&ue&&Qe.test(ue)?`/projects/${ue}`:null),ee=A?oi(A.frontmatter,me.data?.ficha.frontmatter.repositorios):void 0,Le=me.data?.ficha.frontmatter.repositorios,Ue=O(r&&d==="opciones"&&ne==="modulo"&&ue&&Qe.test(ue)?`/projects/${ue}/modules/${o}/options`:null),ze=()=>{s.reload(),u.reload(),b(null),x(null)},ho=oe=>{p(oe),I(eo)},Bo=()=>ho("view"),_r=()=>{mo.clear(),G(null),s.reload(),Bo()},mo=be(async oe=>{if(A){if(U(oe),G(null),oe.operaciones.length){let ge=await yr(A,oe);V(ge.sin_cambios?{kind:"ok",title:"No había cambios que guardar"}:{kind:"ok",title:"Cambios guardados",detail:`Commit ${de(ge.commit)}`}),ze()}else V({kind:"ok",title:"No había cambios que guardar"});Bo()}},qm),yr=async(oe,ge)=>{try{return await N.patch(t,{expected_version:oe.version,operaciones:ge.operaciones,...ge.motivo?{motivo:ge.motivo}:{}})}catch(fo){if(fo instanceof le&&fo.code==="VERSION_CONFLICT"&&A){let Hr=await N.get(t);G({...hm(A,Hr,ge.operaciones),fresh:Hr,change:ge})}throw fo}},z=te(async()=>{if(!L)return;let oe=await yr(L.fresh,L.change);V({kind:"ok",title:"Cambios guardados sobre la versión nueva",detail:`Commit ${de(oe.commit??"")}`}),G(null),mo.clear(),ze(),Bo()}),pe=oe=>{mo.clear(),xr.clear(),X(!1),je(oe),ho("propose")},Me=e.retirar_a_favor_de??"",[no,_o]=v(!1);K(()=>{!A||no||!He.test(Me)||Me===A.id||(_o(!0),pe(Vu(A.frontmatter,Me)))},[A,Me,no]);let nr=()=>{xr.clear(),s.reload(),Bo()},cs=oe=>{X(oe),ho("fields")},cb=oe=>{if(A){if(!oe.operaciones.length){V({kind:"ok",title:"No había cambios que proponer"});return}pe(Li("cambiar_campos",oe,A.body,A.frontmatter))}},xr=be(async oe=>{if(!A)return;let ge=io(),fo=await N.post("/proposals",Gu(oe,Mm(A)));V({kind:"ok",title:`Propuesta ${fo.id} creada`,detail:fo.aviso??"La aprueba o la rechaza otro revisor o administrador."}),yo(null),jo(ge,`/propuestas/${fo.id}`)},qm),[$n,us]=v(""),[ms,fs]=v(""),[ub,gs]=v(void 0),[vn,mb]=v(null),bs=te(async()=>{if(!A)return;gs(void 0);try{await N.patch(t,Am(A,$n,ms)),V({kind:"ok",title:{verificado:"Entrada verificada",devuelta:"Entrada devuelta a su autor","no-verificable":"Entrada marcada como no verificable"}[$n]??"Veredicto guardado",detail:A.id})}catch(ge){throw ge instanceof le&&ge.code==="VERSION_CONFLICT"&&s.reload(),ge instanceof le&&(ge.code==="OWN_ENTRY"||ge.code==="EVIDENCE_NOT_FOUND")&&gs(ge.message),ge}us(""),fs(""),ze();let oe=await N.get("/verification/queue?clase=conocimiento&limit=5").catch(()=>{});mb(oe?.results?.find(ge=>ge.id!==A.id&&ge.autor!==n?.user.user)??null)}),$s=te(async()=>{await N.post(`${t}/evidence/check`),s.reload()}),vs=te(async()=>{x(await N.post(`${t}/validate`)),I("entrada-validacion")}),hs=te(async oe=>{let ge=u.data?.commits??[],fo=ge[oe],Hr=ge[oe+1];if(!fo||!Hr)return;let xb=await N.get(`${t}/history?limit=1&from=${Hr.sha}&to=${fo.sha}`);b({sha:fo.sha,title:`Cambios del commit ${de(fo.sha)} (${Y(fo.date)}, ${fo.author})`,diff:xb.diff??{diff:"",truncated:!1}}),I("entrada-diff")}),_s=te(async oe=>{if(!A)return;let ge=await N.post(`${t}/restore`,{commit:oe.sha,expected_version:A.version,motivo:T.trim()});V({kind:"ok",title:"Versión restaurada",detail:`Quedó como en ${de(oe.sha)}; commit ${de(ge.commit)}.`}),ze()}),fb=oe=>{w(""),j(""),y(oe)},gb=async()=>{if(!h)return;let oe=T.trim();if(oe.length<5||oe.length>co){j(`Explique el motivo en 5 a ${co} caracteres: queda en el historial.`),I("restaurar-motivo");return}await _s.run(h),y(null)};if(!r)return a`<${J} title="Entrada">
      <${Re} title="No existe esa entrada."><${Q} to="/entradas">Volver a Entradas<//><//>
    <//>`;let Ur=A?String(A.frontmatter.titulo??o):o,Et=!!(A&&ti(ne)),ys=ri(ne),Ao=A&&!Et?"view":l,hn=A&&!A.truncated?Ul(A.body):[],_n=A?l_(A,i):void 0,wr=A&&Et?zu(A.frontmatter,n?.user.role??"",A.truncated,A.contiene??0):[],xs=A?Mm(A):void 0,yn=mo.failure&&R?Uu(mo.failure.suggestion,R.operaciones):void 0,ws=yn&&wr.includes(yn)?yn:void 0,ks=mo.failure?{...mo.failure.error,...ws&&A&&R?{action:{label:"Proponer este cambio",onClick:()=>pe(Li(ws,R,A.body,A.frontmatter))}}:{}}:null,bb=!!(A&&wr.includes("cambiar_campos")&&Fu(A.frontmatter)),$b=(Ee.data?.propuestas??[]).map(oe=>oe.id),Vr=s.loading&&!A?a`<${H} label="Cargando la entrada" />`:null,xn=A?fd(`entrada:${o}@`,`entrada:${o}@${A.version}`):[],vb=xn.length?a`<section class="group/banner-warn p-4 px-3.5 py-2.5 border border-linea/70 rounded-lg bg-aviso-tenue shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="note">
        <p>Hay cambios sin guardar escritos sobre una versión anterior de esta entrada: la entrada cambió desde entonces. Compárelos con la actual y vuelva a hacerlos si hace falta.</p>
        ${S?a`<pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${s_(xn)}</pre>`:null}
        <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${_} variant="secondary" onClick=${()=>C(!S)}>${S?"Ocultar lo que había escrito":"Ver lo que había escrito"}<//>
          <${_}
            variant="secondary"
            onClick=${()=>{gd(xn.map(oe=>oe.key)),C(!1),re(B+1)}}
          >
            Descartarlos
          <//>
        </div>
      </section>`:null,Es=L&&(Ao==="fields"||Ao==="sections")?a`<${cm} conflict=${L} busy=${z.busy} onApply=${()=>z.run()} onDiscard=${_r} />`:null,wn=A?`entrada:${o}@${A.version}`:"";if(A&&Ao==="fields")Vr=a`${Es}${M?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Los cambios no se guardan aquí: al continuar, forman una propuesta que aprueba otro revisor o administrador.</p>`:null}
      <${kc}
        fields=${Xt(ne,A.frontmatter,{repositorios:Array.isArray(Le)?Le.map(String):[]})}
        draftKey=${`${wn}#campos${M?"-propuesta":""}`}
        entryId=${A.id}
        search=${xe}
        busy=${mo.busy}
        error=${M?null:ks}
        onSubmit=${M?cb:mo.submit}
        onCancel=${_r}
      />`;else if(A&&Ao==="sections")Vr=hn.length?a`${Es}<${bm}
          sections=${hn}
          draftKey=${`${wn}#secciones`}
          busy=${mo.busy}
          error=${ks}
          onSubmit=${mo.submit}
          onCancel=${_r}
        />`:a`<${Re} title="Esta nota no tiene secciones que se puedan editar aquí."><${_} variant="secondary" onClick=${_r}>Volver<//><//>`;else if(A&&xs&&Ao==="propose")Vr=wr.length?a`<${gm}
          kinds=${wr}
          initial=${ae}
          target=${xs}
          state=${A.frontmatter.estado}
          incoming=${A.links.in}
          modules=${Ye.data??void 0}
          replacement=${{...se,onSearch:()=>se.onSearch()}}
          draftKey=${`${wn}#propuesta`}
          busy=${xr.busy}
          error=${xr.failure?.error??null}
          serverFields=${xr.failure?.fields}
          onSubmit=${xr.submit}
          onCancel=${nr}
        />`:a`<${Re} title="Sobre esta nota no se proponen cambios desde aquí."><${_} variant="secondary" onClick=${nr}>Volver<//><//>`;else if(A){let oe=a`<${sm}
      body=${A.body}
      title=${Ur}
      truncated=${A.truncated}
      raw=${m}
      onRaw=${f}
      known=${[...A.links.out,A.id]}
      viewLink=${ge=>_m(ge,{id:A.id,type:ne,project:ue})}
    />`;d==="ficha"&&(oe=a`<${$c} frontmatter=${A.frontmatter} path=${A.ruta} repository=${ee} />`),d==="enlaces"&&(oe=a`<${dm} outgoing=${A.links.out} incoming=${A.links.in} />`),d==="opciones"&&(oe=a`${Ue.error?a`<${P} ...${Ue.error} onRetry=${Ue.reload} />`:null}
        ${Ue.data?a`<${um} options=${Ue.data.results} />`:Ue.loading?a`<${H} label="Cargando las opciones" />`:null}`),d==="historial"&&(oe=a`${u.error?a`<${P} ...${u.error} onRetry=${u.reload} />`:null}
        ${u.data?a`<${Za} commits=${u.data.commits} shown=${$?.sha} onShowDiff=${hs.run} onRestore=${i?fb:void 0} />
                ${u.hasMore?a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} variant="secondary" busy=${u.busy} onClick=${()=>u.more()}>Ver más<//></div>`:null}`:u.loading?a`<${H} label="Cargando el historial" />`:null}
        ${hs.busy?a`<${H} label="Cargando los cambios" />`:null}
        ${$?a`<div id="entrada-diff" tabindex="-1"><${Wa} title=${$.title} diff=${$.diff.diff} truncated=${$.diff.truncated} /></div>`:null}`),Vr=a`${A.aviso?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
              ${A.aviso}${A.reemplazada_por?a` <${Q} to=${`/entradas/${A.reemplazada_por}`}>Abrir ${A.reemplazada_por}<//>`:null}
            </p>`:null}
      ${d_(Dm(A))}
      <${mm} ids=${$b} />
      ${g?a`<${$m} result=${g} />`:null}
      <div class="grid items-start gap-5 @min-[45rem]:[grid-template-columns:minmax(0,_1fr)_15.5rem] @min-[58rem]:[grid-template-columns:minmax(0,_1fr)_18.5rem]">
        <div class="group/detail-main grid gap-3.5 min-w-0 [&_[role=tabpanel]]:p-4 [&_[role=tabpanel]]:border [&_[role=tabpanel]]:rounded-xl [&_[role=tabpanel]]:border-linea/70 [&_[role=tabpanel]]:bg-superficie [&_[role=tabpanel]]:shadow-suave">
          <${vo} id="entrada" label="Partes de la entrada" tabs=${ne==="modulo"?n_:Ui} current=${d} onChange=${c}>${oe}<//>
        </div>
        <aside class="group/detail-rail grid gap-3.5 min-w-0" aria-label="Verificación y uso">
          ${vn?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
                  <${D} level=${3}>Siguiente por verificar<//>
                  <p>${vn.titulo}</p>
                  <div><${Q} to=${`/entradas/${vn.id}`} variant="primary">Abrir la siguiente<//></div>
                </section>`:null}
          ${Lm(A.frontmatter,n?.user.role??"",A.revision_vencida===!0)?a`<${Bm}
                choice=${$n}
                note=${ms}
                busy=${bs.busy}
                error=${ub}
                onChoice=${us}
                onNote=${fs}
                onSubmit=${bs.run}
              />`:null}
          ${ve(n?.user.role??"","revisor")?a`<${xm} evidence=${A.evidencia} busy=${$s.busy} onCheck=${$s.run} />`:null}
          <${ym} reads=${A.lecturas} lastRead=${A.ultima_lectura} reports=${A.reportes} />
        </aside>
      </div>`}let St=Om({editable:Et,editsSections:Et&&hn.length>0,proposes:wr.length>0,proposesFields:bb,retires:wr.includes("retirar"),admin:i}),Ss=(oe,ge)=>A?oe==="secciones"?a`<${_} key=${oe} variant=${ge} onClick=${()=>ho("sections")}>Editar secciones<//>`:oe==="campos"?a`<${_} key=${oe} variant=${ge} onClick=${()=>cs(!1)}>Editar campos<//>`:oe==="proponer"?a`<${_} key=${oe} variant=${ge} onClick=${()=>pe(qr("",A.frontmatter))}>Proponer un cambio<//>`:oe==="proponer-campos"?a`<${_} key=${oe} variant=${ge} onClick=${()=>cs(!0)}>Proponer un cambio de campos<//>`:null:null,Cs=A?{validar:{key:"validar",label:vs.busy?"Validando…":"Validar",onSelect:vs.run},auditoria:{key:"auditoria",label:"Ver en la auditoría",to:pa({entrada:A.id})},retirar:{key:"retirar",label:"Retirar esta entrada",danger:!0,onSelect:()=>pe(qr("retirar",A.frontmatter))}}:{},hb=A&&Ao==="view"?a`<${Qt} id="entrada-mas" items=${St.more.flatMap(oe=>Cs[oe]?[Cs[oe]]:[])} />
          ${_n?a`<${Q} to=${_n.to} variant="secondary">${_n.label}<//>`:null}
          ${St.beside.map(oe=>Ss(oe,"secondary"))}
          ${St.main?Ss(St.main,"primary"):null}`:null,kn=A?A.frontmatter.estado_cambio??A.frontmatter.estado_decision??A.frontmatter.estado_proyecto:void 0,En=A?.frontmatter.estado,_b=A&&Ao==="view"?a`<${Z}>${Ge(ne)}<//>
          ${kn?a`<${ko} value=${kn} />`:null}
          ${!kn||En&&En!=="vigente"?a`<${ko} value=${En} />`:null}
          ${A.frontmatter.verificacion?a`<${To} value=${A.frontmatter.verificacion} />`:null}`:null,yb=A&&Ao==="view"?a`<code class="text-nota text-suave">${A.id}</code>
          <${Wu} steps=${gc(A.frontmatter)} />
          ${ys?a`<span>No se edita aquí: ${ys}.</span>`:null}`:null,Ct=`Editar ${Ur}`;return Ao==="view"?Ct=Ur:Ao==="propose"?Ct=`Proponer un cambio en ${Ur}`:Ao==="fields"&&M&&(Ct=`Proponer un cambio de campos en ${Ur}`),a`<${J} title=${Ct} badges=${_b} meta=${yb} mark=${a`<${Co} type=${ne} size="lg" />`} actions=${hb}>
    ${s.error?a`<${P} ...${s.error} onRetry=${s.reload} />`:null}
    ${vb}
    ${Vr}
    <${Te}
      id="restaurar"
      open=${h!==null}
      title="¿Volver a esta versión?"
      description=${h?`La nota queda como la dejó el commit ${de(h.sha)} (${Y(h.date)}). Es un cambio nuevo: el historial conserva todo.`:""}
      confirmLabel="Restaurar"
      busy=${_s.busy}
      onConfirm=${gb}
      onCancel=${()=>y(null)}
    >
      <${k} id="restaurar-motivo" label="Motivo" error=${E}>
        <${ie}
          id="restaurar-motivo"
          value=${T}
          onInput=${oe=>{w(oe),j("")}}
          rows=${3}
          maxLength=${co}
          invalid=${!!E}
          describedBy=${E?"restaurar-motivo-error":void 0}
          required
        />
      <//>
    <//>
  <//>`}var p_={construido:{label:"Construido",tone:"ok"},sin_cambios:{label:"Sin cambios",tone:"neutral"},error:{label:"Error",tone:"danger"}},c_={sondeo:"Sondeo",panel:"Panel",webhook:"Webhook"};function jm({jobs:e}){return a`<${ce}
    caption="Últimos trabajos del constructor"
    columns=${[{key:"inicio",label:"Inicio",nowrap:!0,render:r=>Y(r.inicio)},{key:"repositorio",label:"Repositorio",render:r=>a`<span class="block font-medium group-[&]/row-link:font-semibold group-[&]/row-link:text-tinta group-[:hover]/row-link:text-accion group-[:hover]/row-link:underline">${r.proyecto} · ${r.repo}</span>
          <span class="block text-nota text-tenue">${r.rama}${r.commit?a` · <code>${de(r.commit)}</code>`:null}</span>`},{key:"origen",label:"Origen",nowrap:!0,render:r=>c_[r.origen]??r.origen},{key:"resultado",label:"Resultado",render:r=>{let t=p_[r.resultado]??{label:r.resultado,tone:"neutral"};return a`<${Z} tone=${t.tone} dot>${t.label}<//>${r.de_cero?a`<span class="block text-nota text-tenue">de cero</span>`:null}
          ${r.error?a`<span class="block text-nota text-tenue">${r.error}</span>`:null}`}},{key:"duracion",label:"Duración",nowrap:!0,render:r=>`${(r.duracion_ms/1e3).toLocaleString("es",{maximumFractionDigits:1})} s`}]}
    rows=${e}
    rowKey=${r=>`${r.proyecto}/${r.repo}@${r.rama}:${r.inicio}`}
    empty="El constructor todavía no informó trabajos."
  />`}function zm({process:e,now:o,busy:r,onAction:t}){let n=Tp(e.estado),i=e.estado==="encendido",s=e.desde?a` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${wo(e.desde,o)} (${Y(e.desde)})</span>`:null,l=[{label:"Proceso",value:a`<${Z} tone=${n.tone} dot>${n.label}<//>${i&&e.pid?a` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">proceso ${e.pid}</span>`:null}${s}`}];return e.estado==="reiniciando"&&e.proximo_intento&&l.push({label:"Próximo intento",value:a`${Y(e.proximo_intento)} <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">(intento ${e.intento??1} seguido)</span>`}),e.mensaje&&l.push({label:"Motivo",value:e.mensaje}),l.push({label:"Carpeta de espejos",value:a`<code>${e.espejos}</code>`},{label:"graphify",value:a`<code>${e.graphify.programa}</code>${e.graphify.version?a` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">versión ${e.graphify.version}</span>`:null}`}),a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <${fe} items=${l} />
    ${t?a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
            ${i||e.estado==="reiniciando"?a`<${_} variant="secondary" busy=${r==="reiniciar"} disabled=${r!==void 0} onClick=${()=>t("reiniciar")}>Reiniciar<//>
                    <${_} variant="danger" busy=${r==="detener"} disabled=${r!==void 0} onClick=${()=>t("detener")}>Detener<//>`:a`<${_} busy=${r==="encender"} disabled=${r!==void 0} onClick=${()=>t("encender")}>Encender<//>`}
          </div>`:null}
    <${D} level=${3}>Registro<//>
    ${e.registro.length?a`<pre class="max-h-80 m-0 p-3.5 wrap-anywhere overflow-y-auto border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap" tabindex="0" aria-label="Últimas líneas del constructor">${e.registro.join(`
`)}</pre>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Sin líneas todavía: aparecen cuando el constructor arranca.</p>`}
  </div>`}var Fm=[{field:"intervaloMinutos",label:"Revisar cada (minutos)",hint:"Cada cuánto pregunta a GitLab por cada repositorio; un proyecto puede tener los suyos.",type:"number",min:"1",max:"1440"},{field:"paralelo",label:"Trabajos a la vez",hint:"Cuántos repositorios mira o construye al mismo tiempo.",type:"number",min:"1",max:"16"},{field:"pesados",label:"Pesados a la vez",hint:"Cuántos de esos pueden ser construcciones pesadas; el resto queda para las livianas.",type:"number",min:"1",max:"16"},{field:"umbralPesadoMinutos",label:"Pesada desde (minutos)",hint:"Una construcción es pesada si la última de su repositorio tardó más, o si nunca se hizo.",type:"number",min:"1",max:"600"},{field:"ventana_desde",label:"Ventana: desde",hint:"Las reconstrucciones de cero programadas de los pesados esperan esta franja.",type:"time"},{field:"ventana_hasta",label:"Ventana: hasta",hint:"Puede pasar la medianoche; la misma hora dos veces es cualquier hora.",type:"time"},{field:"reconstruirCadaDias",label:"De cero cada (días)",hint:"Aunque no cambie nada, cada cuántos días se construye de cero.",type:"number",min:"1",max:"365"},{field:"horaReconstruccion",label:"Desde la hora",hint:"A partir de qué hora de ese día (0 a 23).",type:"number",min:"0",max:"23"}];function Um({initial:e,busy:o,error:r,onSubmit:t}){let[n,i]=v(e),[s,l]=v({}),p=$e();return a`<form class="grid gap-4 max-w-none p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${c=>{if(c.preventDefault(),o)return;let m=Vp(n);l(m);let f=Fm.find(({field:u})=>m[u]);f?p(`constructor-${f.field}`):t(n)}} noValidate>
    ${r?a`<${P} ...${r} />`:null}
    <div class="group/grid grid items-start gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(19rem,_100%),_1fr))]">
      ${Fm.map(({field:c,label:m,hint:f,type:u,min:$,max:b})=>{let g=`constructor-${c}`;return a`<${k} key=${c} id=${g} label=${m} hint=${f} error=${s[c]}>
          <${q}
            id=${g}
            type=${u}
            min=${$}
            max=${b}
            value=${n[c]}
            onInput=${x=>{i(h=>({...h,[c]:x})),l(h=>({...h,[c]:void 0}))}}
            invalid=${!!s[c]}
            describedBy=${`${g}-hint${s[c]?` ${g}-error`:""}`}
          />
        <//>`})}
    </div>
    <div class="group/actions flex flex-wrap items-center gap-2 justify-end group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${o}>Guardar<//>
    </div>
  </form>`}function Vm({builder:e,now:o}){let r=Pp(e.gitlab,o),t=e.latido?a`${wo(e.latido,o)} <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">(${Y(e.latido)})</span>`:a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">nunca informó</span>`,{constructor:n}=e,i=(e.en_curso??[]).filter(l=>l.fase==="construir"),s=e.en_espera??[];return a`<${fe}
    items=${[{label:"Último informe",value:e.sin_latido?a`<${Z} tone="danger" dot>Sin latido<//> ${t}`:e.esperado?a`<${Z} tone="ok" dot>Vivo<//> ${t}`:t},{label:"Construyendo",value:i.length?a`<ul class="grid gap-1 p-0 list-none">
              ${i.map(l=>a`<li key=${`${l.proyecto}/${l.repo}`}><strong>${l.proyecto}/${l.repo}</strong>: ${_a(l,o)}</li>`)}
            </ul>`:a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">nada en este momento</span>`},{label:"En espera",value:s.length?a`<ul class="grid gap-1 p-0 list-none">
              ${s.map(l=>a`<li key=${`${l.proyecto}/${l.repo}`}>${l.proyecto}/${l.repo} <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">(${Ap(l.motivo)})</span></li>`)}
            </ul>`:a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">nada</span>`},{label:"Pedidos del panel",value:String(e.cola.length)},{label:"GitLab",value:a`<${Z} tone=${r.tone} dot>${r.label}<//> <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${r.detail}</span>`},{label:"graphify",value:e.graphify??"—"},{label:"Espejos",value:vi(e.espejos_bytes)},{label:"Disco libre",value:vi(e.disco_libre_bytes)},{label:"Cómo trabaja",value:Lp(n)},{label:"Webhook de GitLab",value:a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Sin activar: espera que TI permita a GitLab llamar al servidor (SC-2026-005).</span>`}]}
  />`}function u_({id:e,values:o,errors:r,replacing:t,suggestions:n,onChange:i}){let s=l=>`${e}-${l}-hint${r[l]?` ${e}-${l}-error`:""}`;return a`
    ${t?null:a`<${k}
            id=${`${e}-alcance`}
            label="Alcance (grupo de GitLab)"
            hint=${n.length?`Sin credencial todavía: ${n.join(" · ")}`:"Por ejemplo, https://gitlab.viamatica.com/murano1/muranov3-ia/"}
            error=${r.alcance}
            wide
          >
            <${q}
              id=${`${e}-alcance`}
              value=${o.alcance}
              placeholder=${n[0]??"https://gitlab.viamatica.com/murano1/muranov3-ia/"}
              onInput=${l=>i({alcance:l})}
              invalid=${!!r.alcance}
              describedBy=${s("alcance")}
            />
          <//>`}
    <${k} id=${`${e}-token`} label="Token" hint="Con read_repository. No se vuelve a mostrar." error=${r.token}>
      <${q}
        id=${`${e}-token`}
        type="password"
        autocomplete="new-password"
        value=${o.token}
        onInput=${l=>i({token:l})}
        invalid=${!!r.token}
        describedBy=${s("token")}
      />
    <//>
    <${k} id=${`${e}-usuario`} label="Usuario" hint="El de un deploy token (gitlab+deploy-token-…), o oauth2 con un token de acceso." error=${r.usuario}>
      <${q}
        id=${`${e}-usuario`}
        value=${o.usuario}
        onInput=${l=>i({usuario:l})}
        invalid=${!!r.usuario}
        describedBy=${s("usuario")}
      />
    <//>
    <${k} id=${`${e}-vence_en`} label="Vence" hint="Opcional: avisa 14 días antes." error=${r.vence_en}>
      <${q}
        id=${`${e}-vence_en`}
        type="date"
        value=${o.vence_en}
        onInput=${l=>i({vence_en:l})}
        invalid=${!!r.vence_en}
        describedBy=${s("vence_en")}
      />
    <//>
    <${k} id=${`${e}-nota`} label="Nota" hint="Opcional: quién lo creó en GitLab, para qué." error=${r.nota}>
      <${q}
        id=${`${e}-nota`}
        value=${o.nota}
        onInput=${l=>i({nota:l})}
        invalid=${!!r.nota}
        describedBy=${s("nota")}
      />
    <//>`}function Hm({id:e,initial:o,replacing:r,suggestions:t,busy:n,submitLabel:i,onSubmit:s,onCancel:l}){let[p,d]=v(o),[c,m]=v({});return a`<form class="grid gap-4 max-w-3xl @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${async u=>{if(u.preventDefault(),n)return;let $=qp(p,{replacing:r});m($),!Object.keys($).length&&await s(p)&&d(r?{...p,token:""}:{...ya})}} noValidate>
    <${u_}
      id=${e}
      values=${p}
      errors=${c}
      replacing=${r}
      suggestions=${t}
      onChange=${u=>{d($=>({...$,...u})),m({})}}
    />
    <div class="group/actions flex flex-wrap items-center gap-2 justify-end group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      ${l?a`<${_} variant="secondary" onClick=${l}>Cancelar<//>`:null}
      <${_} type="submit" busy=${n}>${i}<//>
    </div>
  </form>`}function m_(e){if(!e.vence_en)return a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">—</span>`;let o=e.dias_para_vencer??0;return o<0?a`<${Z} tone="danger" dot>Vencida<//> <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.vence_en}</span>`:o<=14?a`<${Z} tone="warn" dot>En ${o} días<//> <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.vence_en}</span>`:e.vence_en}function Gm({view:e,busy:o,onAdd:r,onReplace:t,onRemove:n}){let[i,s]=v(null),l=e.credenciales.find(d=>d.id===i),p=[{key:"alcance",label:"Alcance",render:d=>a`<code>${d.alcance}</code>`},{key:"usuario",label:"Usuario",render:d=>d.usuario},{key:"repos",label:"Repositorios",render:d=>d.repos.length?a`<span title=${d.repos.map(Mo).join(`
`)}>${d.repos.length}</span>`:a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">ninguno</span>`},{key:"gitlab",label:"GitLab",render:d=>{let c=Op(d.gitlab?.estado);return a`<${Z} tone=${c.tone} dot>${c.label}<//>${d.gitlab?a` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${Y(d.gitlab.en)}</span>`:null}`}},{key:"vence",label:"Vence",render:m_},{key:"cargada",label:"Cargada",render:d=>a`${d.cargada_por} <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${Y(d.cargada_en)}</span>`},{key:"acciones",label:"Acciones",nowrap:!0,render:d=>a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${_} size="sm" variant="secondary" onClick=${()=>s(d.id)}>Reemplazar token<//>
          <${_} size="sm" variant="danger" busy=${o===d.id} onClick=${()=>n(d)}>Quitar<//>
        </div>`}];return a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      ${e.modo==="cuenta"?"Sin credenciales cargadas, el constructor entra a GitLab con la cuenta de Windows del servidor (su git y su administrador de credenciales). Con una o más, cada repositorio usa la de su grupo y uno sin credencial no se trae.":"Cada repositorio usa la credencial de su grupo (el alcance más largo que lo contiene); uno sin credencial no se trae. Los tokens no se vuelven a mostrar."}
    </p>
    <${ce}
      caption="Credenciales de GitLab"
      columns=${p}
      rows=${e.credenciales}
      rowKey=${d=>d.id}
      empty="Sin credenciales cargadas"
    />
    ${e.modo==="panel"&&e.sin_credencial.length?a`<div class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="note">
            <${Z} tone="danger" dot>${e.sin_credencial.length} sin credencial<//>
            <p>Estos repositorios no se traen de GitLab hasta que una credencial los cubra: ${e.sin_credencial.map(Mo).join(", ")}.</p>
          </div>`:null}
    ${l?a`<${D} level=${3}>Reemplazar el token de ${l.alcance}<//>
            <${Hm}
              key=${l.id}
              id=${`credencial-${l.id}`}
              initial=${{...ya,alcance:l.alcance,usuario:l.usuario,nota:l.nota??"",vence_en:l.vence_en??""}}
              replacing=${!0}
              suggestions=${[]}
              busy=${o===l.id}
              submitLabel="Reemplazar"
              onSubmit=${async d=>{let c=await t(l,d);return c&&s(null),c}}
              onCancel=${()=>s(null)}
            />`:a`<${D} level=${3}>Cargar una credencial<//>
            <${Hm}
              id="credencial-nueva"
              initial=${ya}
              replacing=${!1}
              suggestions=${e.sugeridos}
              busy=${o==="nueva"}
              submitLabel="Cargar"
              onSubmit=${r}
            />`}
  </div>`}var yt=e=>`${e.proyecto}/${e.repo}@${e.rama}`;function f_(e,o){if(e.en_curso?.fase==="construir")return _a(e.en_curso,o,e.ultima_construccion_ms);if(e.pedido)return`${e.pedido.modo==="actualizar"?"actualización pedida":"reconstrucción pedida"} por ${e.pedido.pedido_por} ${wo(e.pedido.pedido_en,o)}`;if(e.estado==="en_cola")return"espera un lugar para construcciones pesadas";if(e.estado==="fallido"&&e.ultimo_trabajo?.error)return e.ultimo_trabajo.error;if(!e.grafo)return"todavía sin grafo";if(!e.activo)return"fuera del plan del constructor"}function jr({rows:e,now:o,showProject:r=!0,busyKey:t,onUpdate:n,onRebuild:i,onRemove:s,empty:l="Todavía no hay grafos de código."}){let p=[...r?[{key:"proyecto",label:"Proyecto",nowrap:!0,render:d=>d.proyecto}]:[],{key:"repositorio",label:"Repositorio",render:d=>a`<span class="block font-medium group-[&]/row-link:font-semibold group-[&]/row-link:text-tinta group-[:hover]/row-link:text-accion group-[:hover]/row-link:underline">${d.repo==="_contratos"?"Contratos entre repositorios":d.repo}</span>
          <span class="block text-nota text-tenue">${d.rama||"rama por omisión"}</span>`},{key:"commit",label:"Commit",nowrap:!0,render:d=>d.grafo?a`<code>${de(d.grafo.commit)}</code>${d.grafo.fecha_commit?a`<span class="block text-nota text-tenue">${Ne(d.grafo.fecha_commit)}</span>`:null}`:"—"},{key:"enviado",label:"Enviado",nowrap:!0,render:d=>d.grafo?wo(d.grafo.enviado_en,o):"—"},{key:"nodos",label:"Nodos",nowrap:!0,render:d=>d.grafo?d.grafo.nodos.toLocaleString("es"):"—"},{key:"estado",label:"Estado",render:d=>{let{label:c,tone:m}=Cp(d.estado),f=f_(d,o);return a`<${Z} tone=${m} dot>${c}<//>${f?a`<span class="block text-nota text-tenue">${f}</span>`:null}`}}];return(n||i||s)&&p.push({key:"acciones",label:"Acciones",nowrap:!0,render:d=>{let c=t===yt(d),m=d.activo&&d.repo!=="_contratos",f=d.pedido!==void 0&&d.pedido.modo!=="actualizar";return a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          ${n&&m?a`<${_} size="sm" variant="secondary" busy=${c} disabled=${!!d.pedido} onClick=${()=>n(d)}>Actualizar<//>`:null}
          ${i&&m?a`<${_} size="sm" variant="ghost" disabled=${c||f} onClick=${()=>i(d)}>Reconstruir de cero<//>`:null}
          ${s&&d.grafo?a`<${_} size="sm" variant="ghost" disabled=${c} onClick=${()=>s(d)}>Borrar<//>`:null}
        </div>`}}),a`<${ce} caption="Grafos de código" columns=${p} rows=${e} rowKey=${yt} empty=${l} />`}function tr(e,o,r){K(()=>{if(!e)return;let t=setInterval(()=>{document.visibilityState==="visible"&&o()},r);return()=>clearInterval(t)},[e,o,r])}var g_={encender:e=>({title:"Constructor encendido",detail:`Corre como el proceso ${e.pid??"—"} y empieza su primer ciclo ahora; el servidor lo arranca solo cada vez que se levanta.`}),detener:()=>({title:"Constructor detenido",detail:"Los grafos dejan de renovarse hasta que lo encienda otra vez."}),reiniciar:e=>({title:"Constructor reiniciado",detail:`Corre otra vez, como el proceso ${e.pid??"—"}.`})};function Km(e){let[o,r]=v(void 0),[t,n]=v(!1),i=async p=>{r(p);try{let d=await N.post("/graphs/builder/process",{accion:p});d.estado==="fallo"?V({kind:"error",title:"El constructor no arrancó",detail:d.mensaje??""}):V({kind:"ok",...g_[p](d)}),e()}catch(d){let{title:c,detail:m,requestId:f}=Ce(d);V({kind:"error",title:c,detail:m,reference:f})}finally{r(void 0),n(!1)}},s=p=>{p==="detener"?n(!0):i(p)},l=a`<${Te}
    id="detener-constructor"
    open=${t}
    title="¿Detener el constructor?"
    description="Corta lo que esté construyendo y los grafos dejan de renovarse desde GitLab hasta que lo encienda otra vez. Tampoco arranca al levantar el servidor."
    confirmLabel="Detener"
    tone="danger"
    busy=${o==="detener"}
    onConfirm=${()=>i("detener")}
    onCancel=${()=>n(!1)}
  />`;return{busy:o,act:s,dialog:l}}function Qm(e){let[o,r]=v(void 0),[t,n]=v(null),i=async(c,m,f)=>{r(c);try{return await m(),V({kind:"ok",...f}),e(),!0}catch(u){let{title:$,detail:b,requestId:g}=Ce(u);return V({kind:"error",title:$,detail:b,reference:g}),!1}finally{r(void 0)}},s=c=>i("nueva",()=>N.post("/graphs/credentials",Mp(c)),{title:"Credencial cargada",detail:"El constructor la recibe ahora y la prueba con GitLab en su próximo minuto."}),l=(c,m)=>i(c.id,()=>N.put(`/graphs/credentials/${encodeURIComponent(c.id)}`,Np(m)),{title:"Token reemplazado",detail:`${c.alcance}: el constructor usa el nuevo desde su próxima llamada a GitLab.`}),p=async()=>{if(!t)return;let c=t;await i(c.id,()=>N.del(`/graphs/credentials/${encodeURIComponent(c.id)}`),{title:"Credencial quitada",detail:`${c.alcance}: sus repositorios no se traen hasta que otra credencial los cubra.`})&&n(null)},d=a`<${Te}
    id="quitar-credencial"
    open=${t!==null}
    title="¿Quitar esta credencial?"
    description=${t?`Se borra la credencial de ${t.alcance}. ${t.repos.length} repositorio(s) dejan de traerse de GitLab hasta que otra los cubra. El token sigue vigente en GitLab: revóquelo ahí si ya no se usa.`:""}
    confirmLabel="Quitar"
    tone="danger"
    busy=${t!==null&&o===t.id}
    onConfirm=${p}
    onCancel=${()=>n(null)}
  />`;return{busy:o,add:s,replace:l,askRemove:n,dialog:d}}function nn(e){let[o,r]=v(void 0),[t,n]=v(null),[i,s]=v(!1),l=async(u,$,b)=>{r(u);try{await N.post("/graphs/rebuild",$),V({kind:"ok",...b}),e()}catch(g){let{title:x,detail:h,requestId:y}=Ce(g);V({kind:"error",title:x,detail:h,reference:y})}finally{r(void 0)}},p=u=>l(yt(u),{project:u.proyecto,repositorio:u.repo,modo:"actualizar"},{title:"Actualización pedida",detail:`${u.repo}: el constructor pregunta a GitLab en su próximo minuto y construye solo si cambió.`}),d=u=>l(yt(u),{project:u.proyecto,repositorio:u.repo,modo:"reconstruir"},{title:"Reconstrucción pedida",detail:`${u.repo} se construye de cero: el constructor lo toma en su próximo minuto.`}),c=u=>l(`proyecto:${u}`,{project:u,modo:"actualizar"},{title:"Actualización pedida",detail:`Todos los repositorios de ${u}: el constructor pregunta a GitLab en su próximo minuto.`}),m=async()=>{if(t){s(!0);try{let u=new URLSearchParams({project:t.proyecto,repositorio:t.repo,rama:t.rama});await N.del(`/graphs?${u}`),V({kind:"ok",title:"Grafo borrado",detail:`${t.repo} en ${t.rama}: el próximo envío del constructor lo trae de nuevo si sigue activo.`}),n(null),e()}catch(u){let{title:$,detail:b,requestId:g}=Ce(u);V({kind:"error",title:$,detail:b,reference:g})}finally{s(!1)}}},f=a`<${Te}
    id="borrar-grafo"
    open=${t!==null}
    title="¿Borrar este grafo?"
    description=${t?`Se borra el grafo de ${t.repo} en la rama ${t.rama} del proyecto ${t.proyecto}. Los agentes dejan de consultarlo hasta que el constructor envíe otro.`:""}
    confirmLabel="Borrar"
    tone="danger"
    busy=${i}
    onConfirm=${m}
    onCancel=${()=>n(null)}
  />`;return{busyKey:o,update:p,rebuild:d,updateProject:c,askRemove:n,dialog:f}}function Wm({params:e={}}){let o=Oe(),r=ve(o?.user.role??"","admin"),t=Go(o?.user),{tabs:n,opening:i}=Bp(t,e.pestana),[s,l]=v(i),p=O("/graphs"),d=O("/graphs/builder"),c=O("/graphs/builder/process"),m=O(t?"/graphs/credentials":null),f=Yr(()=>{p.reload(),d.reload(),c.reload(),m.reload()},[p.reload,d.reload,c.reload,m.reload]);tr(Ar(p.data,d.data)||Rp(c.data),f,15e3);let u=nn(f),$=Km(f),b=Qm(f),g=be(async h=>{await N.put("/graphs/config/constructor",Hp(h)),V({kind:"ok",title:"Ajustes guardados",detail:"El constructor los toma en su próximo minuto."}),d.reload()}),x=Date.now();return a`<${J}
    help=${Fe("/grafos")}
    title="Grafos de código"
    description="Los grafos que consultan los agentes por el MCP kb-grafos, y el constructor que los mantiene al día desde GitLab."
    actions=${a`<${_} variant="secondary" busy=${p.loading||d.loading} onClick=${f}>Actualizar<//>`}
  >
    <${vo} id="grafos" label="Partes de los grafos" tabs=${n} current=${s} onChange=${l}>
    ${s==="grafos"?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="grafos-lista">
      <${D} level=${2} id="grafos-lista">Grafos<//>
      ${p.error?a`<${P} ...${p.error} onRetry=${p.reload} />`:null}
      ${p.data?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
                Un grafo sin enviar en más de ${p.data.dias_aviso} días avisa: su constructor puede haberse detenido. Los repositorios activos sin grafo
                aparecen también.
              </p>
              <${jr}
                rows=${p.data.grafos}
                now=${x}
                busyKey=${u.busyKey}
                onUpdate=${r?u.update:void 0}
                onRebuild=${r?u.rebuild:void 0}
                onRemove=${r?u.askRemove:void 0}
              />`:p.loading?a`<${H} label="Cargando los grafos" />`:null}
    </section>`:null}
    ${s==="constructor"?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="grafos-constructor">
      <${D} level=${2} id="grafos-constructor">Constructor<//>
      ${c.error?a`<${P} ...${c.error} onRetry=${c.reload} />`:null}
      ${c.data?a`<${zm}
              process=${c.data}
              now=${x}
              busy=${$.busy}
              onAction=${t?$.act:void 0}
            />`:c.loading?a`<${H} label="Cargando el proceso del constructor" />`:null}
      <${D} level=${3}>Su último informe<//>
      ${d.error?a`<${P} ...${d.error} onRetry=${d.reload} />`:null}
      ${d.data?a`<${Vm} builder=${d.data} now=${x} />
              <${D} level=${3}>Últimos trabajos<//>
              <${jm} jobs=${d.data.trabajos} />`:d.loading?a`<${H} label="Cargando el estado del constructor" />`:null}
      ${t&&d.data?a`<${D} level=${3}>Cómo trabaja<//>
              <${Um}
                key=${JSON.stringify(d.data.constructor)}
                initial=${Up(d.data.constructor)}
                busy=${g.busy}
                error=${g.failure?.error??null}
                onSubmit=${g.submit}
              />`:null}
    </section>`:null}
    ${t&&s==="credenciales"?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="grafos-credenciales">
            <${D} level=${2} id="grafos-credenciales">Credenciales de GitLab<//>
            ${m.error?a`<${P} ...${m.error} onRetry=${m.reload} />`:null}
            ${m.data?a`<${Gm}
                    view=${m.data}
                    busy=${b.busy}
                    onAdd=${b.add}
                    onReplace=${b.replace}
                    onRemove=${b.askRemove}
                  />`:m.loading?a`<${H} label="Cargando las credenciales" />`:null}
          </section>`:null}
    <//>
    ${r?u.dialog:null}
    ${t?$.dialog:null}
    ${t?b.dialog:null}
  <//>`}var b_={problem:"danger",warning:"warn",pending:"warn"};function $_(e,o){return e.length?a`<span class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
    ${e.map(r=>r.kind==="abrir"?a`<${Q} key=${r.label} to=${r.to} variant="secondary">${r.label}<//>`:o?a`<${_} key=${r.label} variant="secondary" size="sm" onClick=${()=>o(r)}>${r.label}<//>`:null)}
  </span>`:null}function v_(e,o,r){return a`<li key=${o} class="flex flex-wrap items-baseline gap-x-2 gap-y-1 px-3 py-2 rounded-lg bg-hundido [&_code]:px-1 [&_code]:[border-radius:0.25rem] [&_code]:bg-superficie">
    ${(e.refs??[]).map(t=>a`<${De} key=${t} id=${t} />`)}
    ${(e.paths??[]).map(t=>a`<code key=${t} class="wrap-anywhere">${t}</code>`)}
    ${e.detail?a`<span class="text-nota text-suave basis-full">${e.detail}</span>`:null}
    ${$_(e.actions??[],r)}
  </li>`}function Ym({check:e,onAction:o}){let r=`salud-${e.key}`;return a`<section class="group/health-check grid content-start gap-1 p-4 px-3.5 py-2.5 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 [&_p]:text-nota group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" data-limpio=${e.findings.length?void 0:""} aria-labelledby=${r}>
    <header class="flex items-center justify-between gap-3">
      <${D} level=${3} id=${r}>${e.label}<//>
      <${Z} tone=${e.count?b_[e.kind]:"ok"}>${e.count}<//>
    </header>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.help}</p>
    ${e.findings.length?a`<ul class="grid gap-1.5 p-0 list-none">${e.findings.map((t,n)=>v_(t,n,o))}</ul>`:null}
  </section>`}var h_=[{kind:"problem",title:"Problemas"},{kind:"warning",title:"Avisos"},{kind:"pending",title:"Trabajo pendiente"}];function Xm({report:e,onAction:o}){let{found:r,clean:t}=lc(yi(e)),n=Aa(e);return a`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <p class=${n?"px-3 py-2 rounded-lg bg-error-tenue font-medium text-error":"px-3 py-2 rounded-lg bg-ok-tenue font-medium text-ok"}>
      ${n?W(n,"problema","problemas"):"Sin problemas"} en ${W(e.entradas,"entrada revisada","entradas revisadas")}.
      ${e.calculado_en?` Revisado el ${Y(e.calculado_en)}.`:""}
    </p>
    ${h_.map(i=>{let s=r.filter(l=>l.kind===i.kind);return s.length?a`<section key=${i.kind} class="group/stack grid gap-4 @min-[40rem]:grid-cols-2 @min-[40rem]:gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 @min-[40rem]:[&>:not([data-limpio])]:[grid-column:span_2_/_span_2]" aria-labelledby=${`salud-${i.kind}`}>
            <${D} level=${2} id=${`salud-${i.kind}`}>${i.title}<//>
            ${s.map(l=>a`<${Ym} key=${l.key} check=${l} onAction=${o} />`)}
          </section>`:null})}
    <${ga} id="salud-en-orden" lead="Estas comprobaciones no encontraron nada." checks=${t.map(i=>({key:i.key,text:i.label}))} />
  </div>`}var Vi="/health/repairs";function __(e){return`${Vi}/documents/${e}/archivo`}function y_(e){return`/health/notes?${new URLSearchParams({ruta:e})}`}function Jm(){let e=O("/health"),[o,r]=v(null),[t,n]=v(null),[i,s]=v(null),l=te(async()=>{await N.post("/health/refresh",{},{timeoutMs:Zr}),e.reload()}),p=u=>{V({kind:"ok",title:"Reparado",detail:u.commit?`${u.detalle} (commit ${de(u.commit)}).`:`${u.detalle}.`}),e.reload()},d=te(async u=>p(await N.post(Vi,u))),c=te(async u=>{s(await N.get(y_(u)))}),m=u=>{u.kind==="reparar"?u.confirm?r(u):d.run(u.body):u.kind==="subir"?n(u.id):u.kind==="editar"&&c.run(u.ruta)},f=async()=>{o&&(await d.run(o.body),r(null))};return a`<${J}
    help=${Fe("/salud")}
    title="Salud del vault"
    actions=${a`<${_} variant="secondary" busy=${l.busy||e.loading} onClick=${l.run}>Revisar de nuevo<//>`}
  >
    ${e.error?a`<${P} ...${e.error} onRetry=${e.reload} />`:null}
    ${t?a`<${x_} id=${t} onDone=${u=>{n(null),p(u)}} onCancel=${()=>n(null)} />`:null}
    ${i?a`<${w_} note=${i} onDone=${u=>{s(null),p(u)}} onCancel=${()=>s(null)} />`:null}
    ${e.data?a`<${Xm} report=${e.data} onAction=${m} />`:e.loading?a`<${H} label="Revisando el vault" />`:null}
    <${Te}
      id="salud-reparar"
      open=${o!==null}
      title=${o?`¿${o.label}?`:""}
      description=${o?.confirm??""}
      confirmLabel=${o?.label??"Confirmar"}
      busy=${d.busy}
      onConfirm=${f}
      onCancel=${()=>r(null)}
    />
  <//>`}function x_({id:e,onDone:o,onCancel:r}){let[t,n]=v(null),i=er(),s=async()=>{if(!t)return;let l=await i.send(__(e),t);l&&o(l)};return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="salud-subir">
    <${D} level=${2} id="salud-subir">El archivo de ${e}<//>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Se acepta solo el archivo que registró la ficha: su huella SHA-256 tiene que ser la misma. Para otro, use «Nueva versión» en el documento.</p>
    <${qo} id="salud-archivo" label="Archivo" file=${t} onChange=${n} disabled=${i.busy} />
    <${Jo} id="salud-progreso" progress=${i.progress} failure=${i.failure} />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} busy=${i.busy} disabled=${!t} onClick=${s}>Subir el archivo<//>
      <${_} variant="secondary" onClick=${r}>Cancelar<//>
    </div>
  </section>`}function w_({note:e,onDone:o,onCancel:r}){let[t,n]=v(e.contenido),i=te(async()=>{o(await N.post(Vi,{tipo:"nota_que_no_carga",ruta:e.ruta,contenido:t}))});return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="salud-nota">
    <${D} level=${2} id="salud-nota">Corregir <code>${e.ruta}</code><//>
    <p class="group/banner-error px-3.5 py-2.5 rounded-lg bg-error-tenue" role="note">No carga: ${e.error}</p>
    <${k} id="salud-contenido" label="Texto de la nota" hint="Se guarda solo si carga y cumple las reglas del vault; pide confirmar la sesión con el código del segundo factor.">
      <${ie} id="salud-contenido" value=${t} onInput=${n} rows=${18} describedBy="salud-contenido-hint" />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} busy=${i.busy} onClick=${i.run}>Guardar<//>
      <${_} variant="secondary" onClick=${r}>Cancelar<//>
    </div>
  </section>`}function sn({today:e}){let{adopcion:o,curacion:r,confianza:t,uso:n,cobertura:i}=e,s=(l,p,d)=>a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby=${l}>
      <h2 id=${l} class="mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0">${p}</h2>
      <${fe} items=${d} figures />
    </section>`;return a`<div class="group/grid grid items-start gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(19rem,_100%),_1fr))]">
    ${s("hoy-adopcion","Adopción",[{label:`Con el kit al día (${o.kit})`,value:zo(o.con_kit_al_dia,o.personas)}])}
    ${s("hoy-curacion","Curación",[{label:"Conocimiento por verificar",value:String(r.cola_conocimiento)},{label:"Catálogo por aceptar",value:String(r.cola_catalogo)},{label:"Espera (mediana)",value:mr(r.antiguedad_mediana_dias,"días")},{label:"La que más espera",value:mr(r.antiguedad_maxima_dias,"días")}])}
    ${s("hoy-confianza","Confianza",[{label:"Conocimiento verificado",value:zo(t.verificadas,t.conocimiento)},{label:"Verificadas por su propio autor",value:String(t.verificadas_por_su_autor)},{label:"Resueltos con sus commits en la rama",value:oc(t.resueltos_con_evidencia_comprobada)}])}
    ${s("hoy-uso","Uso",[{label:"Conocimiento leído alguna vez",value:zo(n.leidas_alguna_vez,n.leidas_alguna_vez+n.nunca_leidas)},{label:"Las más leídas",value:n.mas_leidas.length?a`<ol class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">${n.mas_leidas.map(l=>a`<li>${l.titulo} (${l.id}): ${l.lecturas}</li>`)}</ol>`:"Todavía nadie leyó por MCP o por el panel"}])}
    ${s("hoy-cobertura","Cobertura",[{label:"Módulos con conocimiento",value:zo(i.modulos_con_conocimiento,i.modulos)},{label:"Tablas con descripción",value:zo(i.tablas_con_descripcion.descritas,i.tablas_con_descripcion.tablas)}])}
  </div>`}function Zm(){let e=Oe(),[o,r]=v(""),[t,n]=v(""),[i,s]=v(""),l=O(ec({desde:o,hasta:t,proyecto:i})),d=ve(e?.user.role??"lector","admin")?a`<${Q} to=${`/indicadores/informe?mes=${Sa(new Date)}`} variant="secondary">Informe del mes<//>`:null;return a`<${J}
    help=${Fe("/indicadores")} title="Indicadores" actions=${d}>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${k} id="indicadores-desde" label="Desde"><${q} id="indicadores-desde" type="date" value=${o} onInput=${r} /><//>
      <${k} id="indicadores-hasta" label="Hasta"><${q} id="indicadores-hasta" type="date" value=${t} onInput=${n} /><//>
      <${k} id="indicadores-proyecto" label="Proyecto" hint="Vacío: todos los que usted ve">
        <${q} id="indicadores-proyecto" value=${i} onInput=${s} describedBy="indicadores-proyecto-hint" />
      <//>
    </div>
    ${l.error?a`<${P} ...${l.error} onRetry=${l.reload} />`:null}
    ${l.data?a`<div class="group/grid grid items-start gap-2.5 [grid-template-columns:repeat(auto-fit,_minmax(min(12.5rem,_100%),_1fr))]">
              ${[["Conocimiento verificado",l.data.actual.confianza.verificadas,l.data.actual.confianza.conocimiento,"verificacion"],["Personas con el kit al día",l.data.actual.adopcion.con_kit_al_dia,l.data.actual.adopcion.personas,"usuarios"],["Módulos con conocimiento",l.data.actual.cobertura.modulos_con_conocimiento,l.data.actual.cobertura.modulos,"grafos"],["Tablas con descripción",l.data.actual.cobertura.tablas_con_descripcion.descritas,l.data.actual.cobertura.tablas_con_descripcion.tablas,"servidor"]].map(([c,m,f,u])=>a`<div key=${c} class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" data-seccion=${u}><${fa} size=${78} part=${m} total=${f} label=${c} detail=${`${Number(m).toLocaleString("es-EC")} de ${Number(f).toLocaleString("es-EC")}`} /></div>`)}
            </div>
            <section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="indicadores-semanas"><h2 id="indicadores-semanas" class="mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0">Semana a semana</h2><${ma} label="Semana a semana" series=${Ca} rows=${l.data.semanas.map(Ta)} /></section>
            <${sn} today=${l.data.actual} /><${Ra} weeks=${l.data.semanas} />`:l.loading?a`<${H} label="Midiendo la base" />`:null}
  <//>`}function ef({params:e}){let o=/^\d{4}-\d{2}$/.test(e.mes??"")?String(e.mes):Sa(new Date),r=O(`/indicators/report?mes=${o}`),t=a`<${_} variant="secondary" onClick=${()=>window.print()}>Imprimir o guardar en PDF<//>`;return a`<${J} title=${`Informe de ${o}`} actions=${t}>
    ${r.error?a`<${P} ...${r.error} onRetry=${r.reload} />`:null}
    ${r.data?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Del ${r.data.desde} al ${r.data.hasta}; generado el ${Y(r.data.generado)}. Lo de «hoy» es el estado de la base al generarlo.</p>
            <${sn} today=${r.data.actual} />
            <${Ra} weeks=${r.data.semanas} />`:r.loading?a`<${H} label="Armando el informe" />`:null}
  <//>`}var k_=["codigo","titulo","descripcion","repositorio","rama_principal"],E_={};function of({project:e,initial:o,draftKey:r,busy:t,error:n,fieldErrors:i=E_,similar:s=[],maxBodyBytes:l,repositories:p=[],onSubmit:d,onCancel:c}){let[m,f]=ye(r,o),[u,$]=v({}),b=$e();K(()=>{Object.keys(i).length&&$(y=>({...y,...i}))},[i]);let g=(y,T)=>{f(w=>({...w,[y]:T})),$(w=>w[y]?{...w,[y]:void 0}:w)},x=y=>{if(y.preventDefault(),t)return;let T=Nc(m,l,p);$(T);let w=k_.find(E=>T[E]);w?b(`modulo-${w}`):d(m)},h=(y,T=!1)=>[T?`modulo-${y}-hint`:"",u[y]?`modulo-${y}-error`:""].filter(Boolean).join(" ")||void 0;return a`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${x} noValidate>
    ${n?a`<${P} ...${n} />`:null}
    <${Va} label="Entradas parecidas" items=${s} />
    <${k}
      id="modulo-codigo"
      label="Código"
      hint=${`De 2 a 8 letras o números. El ID queda MOD-${e}-${m.codigo||"CODIGO"} y no cambia después.`}
      error=${u.codigo}
    >
      <${q}
        id="modulo-codigo"
        value=${m.codigo}
        onInput=${y=>g("codigo",y.trim().toUpperCase())}
        placeholder="CXC"
        maxLength=${8}
        autocomplete="off"
        invalid=${!!u.codigo}
        describedBy=${h("codigo",!0)}
        required
        autofocus
      />
    <//>
    <${k} id="modulo-titulo" label="Título" error=${u.titulo}>
      <${q}
        id="modulo-titulo"
        value=${m.titulo}
        onInput=${y=>g("titulo",y)}
        placeholder="Cuentas por cobrar"
        maxLength=${120}
        autocomplete="off"
        invalid=${!!u.titulo}
        describedBy=${h("titulo")}
        required
      />
    <//>
    <${k} id="modulo-descripcion" label="Descripción (opcional)" hint="Qué hace el módulo. En Markdown; se puede completar después." error=${u.descripcion}>
      <${ie}
        id="modulo-descripcion"
        value=${m.descripcion}
        onInput=${y=>g("descripcion",y)}
        rows=${5}
        invalid=${!!u.descripcion}
        describedBy=${h("descripcion",!0)}
      />
    <//>
    ${p.length>1?a`<${k}
            id="modulo-repositorio"
            label="Repositorio (opcional)"
            hint="El repositorio donde vive el código del módulo. Un agente que trabaja en él encuentra este módulo."
            error=${u.repositorio}
          >
            <${F}
              id="modulo-repositorio"
              value=${m.repositorio}
              onChange=${y=>g("repositorio",y)}
              options=${[{value:"",label:"Ninguno en particular"},...p.map(y=>({value:y,label:Mo(y)}))]}
              invalid=${!!u.repositorio}
              describedBy=${h("repositorio",!0)}
            />
          <//>`:null}
    <${k}
      id="modulo-rama_principal"
      label="Rama principal (opcional)"
      hint="Donde se integra el código del módulo, como master o development; sin espacios."
      error=${u.rama_principal}
    >
      <${q}
        id="modulo-rama_principal"
        value=${m.rama_principal}
        onInput=${y=>g("rama_principal",y)}
        maxLength=${120}
        autocomplete="off"
        invalid=${!!u.rama_principal}
        describedBy=${h("rama_principal",!0)}
      />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${t}>Crear módulo<//>
      <${_} variant="secondary" disabled=${t} onClick=${c}>Cancelar<//>
    </div>
  </form>`}function S_(e){return(o,r)=>o instanceof le&&o.code==="POSSIBLE_DUPLICATE"?o.message.includes(`MOD-${e}-`)?{...r,fields:{codigo:"Ya hay un módulo con ese código en el proyecto."}}:r.similar.length?{...r,fields:{titulo:"Hay módulos con un título muy parecido: revise la lista de arriba."}}:r:r}function rf({params:e}){let o=e.codigo??"",r=Qe.test(o),t=O(r?"/config":null),i=O(r?"/projects":null).data?.find(l=>l.codigo===o)?.repositorios??[],s=be(async l=>{let p=io(),d=await N.post(`/projects/${o}/modules`,jc(l));V({kind:"ok",title:"Módulo creado",detail:`${d.id}, commit ${de(d.commit)}`}),jo(p,`/entradas/${d.id}`)},S_(o));return r?a`<${J} title=${`Nuevo módulo de ${o}`}>
    <${of}
      project=${o}
      initial=${Mc()}
      draftKey=${`modulo-nuevo:${o}`}
      busy=${s.busy}
      error=${s.failure?.error??null}
      fieldErrors=${s.failure?.fields}
      similar=${s.failure?.similar}
      maxBodyBytes=${t.data?.limites.maxBodyBytes}
      repositories=${i}
      onSubmit=${s.submit}
      onCancel=${()=>Pe(`/proyectos/${o}`)}
    />
  <//>`:a`<${J} title="Nuevo módulo">
      <${Re} title="No existe ese proyecto."><${Q} to="/proyectos">Volver a Proyectos<//><//>
    <//>`}var T_=["codigo","nombre","descripcion","familia","repositorios","tecnologias","rama_principal","slug"],R_={};function Hi(e,o,r){return a`<section class="group/form-parte grid gap-3.5 pt-4 border-t border-linea first-of-type:pt-0 first-of-type:border-0" aria-labelledby=${e}><${D} level=${2} id=${e}>${o}<//>${r}</section>`}function tf({initial:e,draftKey:o,busy:r,error:t,fieldErrors:n=R_,onSubmit:i,onCancel:s}){let[l,p]=ye(o,e),[d,c]=v({}),m=$e();K(()=>{Object.keys(n).length&&c(x=>({...x,...n}))},[n]);let f=(x,h)=>{p(y=>({...y,[x]:h})),c(y=>y[x]?{...y,[x]:void 0}:y)},u=x=>{if(x.preventDefault(),r)return;let h=Oc(l);c(h);let y=T_.find(T=>h[T]);y?m(`proyecto-${y}`):i(l)},$=(x,h=!1)=>[h?`proyecto-${x}-hint`:"",d[x]?`proyecto-${x}-error`:""].filter(Boolean).join(" ")||void 0,b=x=>h=>f(x,h),g=()=>{};return a`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${u} noValidate>
    ${t?a`<${P} ...${t} />`:null}
    ${Hi("proyecto-parte-que","Qué es",a`<div class="grid gap-4 @min-[34rem]:grid-cols-2">
          <${k} id="proyecto-codigo" label="Código" hint="De 2 a 8 letras o números. Empieza cada ID del proyecto: no se puede cambiar después." error=${d.codigo}>
            <${q}
              id="proyecto-codigo"
              value=${l.codigo}
              onInput=${x=>f("codigo",x.trim().toUpperCase())}
              placeholder="ERP"
              maxLength=${8}
              autocomplete="off"
              invalid=${!!d.codigo}
              describedBy=${$("codigo",!0)}
              required
              autofocus
            />
          <//>
          <${k} id="proyecto-nombre" label="Nombre" error=${d.nombre}>
            <${q}
              id="proyecto-nombre"
              value=${l.nombre}
              onInput=${b("nombre")}
              maxLength=${113}
              autocomplete="off"
              invalid=${!!d.nombre}
              describedBy=${$("nombre")}
              required
            />
          <//>
        </div>
        <${k} id="proyecto-descripcion" label="Descripción" hint="Qué es y para qué sirve, en una o dos frases." error=${d.descripcion}>
          <${ie}
            id="proyecto-descripcion"
            value=${l.descripcion}
            onInput=${b("descripcion")}
            rows=${3}
            maxLength=${2e3}
            invalid=${!!d.descripcion}
            describedBy=${$("descripcion",!0)}
            required
          />
        <//>`)}
    ${Hi("proyecto-parte-quien","Quién responde",a`<p class="wrap-anywhere text-nota text-tenue">${gr}</p>
        <div class="grid gap-4 @min-[34rem]:grid-cols-2">
        <${k} id="proyecto-responsable" label=${a`Responsable<${ke} />`}>
          <${F} id="proyecto-responsable" value="" onChange=${g} options=${[{value:"",label:"Sin definir"}]} disabled />
        <//>
        <${k} id="proyecto-area" label=${a`Área que lo usa<${ke} />`}>
          <${F} id="proyecto-area" value="" onChange=${g} options=${Da} disabled />
        <//>
        <${k} id="proyecto-criticidad" label=${a`Criticidad<${ke} />`}>
          <${F} id="proyecto-criticidad" value="" onChange=${g} options=${Ia} disabled />
        <//>
        <${k} id="proyecto-etapa" label=${a`Etapa<${ke} />`}>
          <${F} id="proyecto-etapa" value="activo" onChange=${g} options=${Sc} disabled />
        <//>
        <${k} id="proyecto-inicio" label=${a`En uso desde (opcional)<${ke} />`}>
          <${q} id="proyecto-inicio" type="date" value="" onInput=${g} disabled />
        <//>
        <${k} id="proyecto-familia" label="Familia (opcional)" hint="Agrupa proyectos emparentados, como murano." error=${d.familia}>
          <${q}
            id="proyecto-familia"
            value=${l.familia}
            onInput=${b("familia")}
            maxLength=${60}
            autocomplete="off"
            invalid=${!!d.familia}
            describedBy=${$("familia",!0)}
          />
        <//>
      </div>`)}
    ${Hi("proyecto-parte-codigo","Dónde vive su código",a`<${k}
          id="proyecto-repositorios"
          label="Repositorios (opcional)"
          hint="Una dirección por línea. Un agente encuentra el proyecto por la URL de su repositorio."
          error=${d.repositorios}
        >
          <${ie}
            id="proyecto-repositorios"
            value=${l.repositorios}
            onInput=${b("repositorios")}
            rows=${2}
            code
            invalid=${!!d.repositorios}
            describedBy=${$("repositorios",!0)}
          />
        <//>
        <div class="grid gap-4 @min-[34rem]:grid-cols-2">
          <${k} id="proyecto-tecnologias" label="Tecnologías (opcional)" hint="Una por línea, como PHP 5.5." error=${d.tecnologias}>
            <${ie}
              id="proyecto-tecnologias"
              value=${l.tecnologias}
              onInput=${b("tecnologias")}
              rows=${3}
              invalid=${!!d.tecnologias}
              describedBy=${$("tecnologias",!0)}
            />
          <//>
          <div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            <${k}
              id="proyecto-rama_principal"
              label="Rama principal (opcional)"
              hint="Donde se integra el código, como master o development; sin espacios. Un módulo puede tener la suya."
              error=${d.rama_principal}
            >
              <${q}
                id="proyecto-rama_principal"
                value=${l.rama_principal}
                onInput=${b("rama_principal")}
                maxLength=${120}
                autocomplete="off"
                invalid=${!!d.rama_principal}
                describedBy=${$("rama_principal",!0)}
              />
            <//>
            <${k}
              id="proyecto-slug"
              label="Carpeta en el vault (opcional)"
              hint=${`Bajo Proyectos/. Vacía, se usa «${Ic(l.nombre||"nombre del proyecto")}».`}
              error=${d.slug}
            >
              <${q}
                id="proyecto-slug"
                value=${l.slug}
                onInput=${b("slug")}
                maxLength=${60}
                autocomplete="off"
                invalid=${!!d.slug}
                describedBy=${$("slug",!0)}
              />
            <//>
          </div>
        </div>`)}
    <div class="group/actions sticky bottom-0 flex flex-wrap items-center gap-2 -mx-4 -mb-4 px-4 py-3 border-t [border-bottom-right-radius:var(--radius-xl)] [border-bottom-left-radius:var(--radius-xl)] border-linea bg-superficie group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${r}>Crear proyecto<//>
      <${_} variant="secondary" disabled=${r} onClick=${s}>Cancelar<//>
    </div>
  </form>`}function A_(e,o){return e instanceof le&&e.code==="POSSIBLE_DUPLICATE"?{...o,error:{...o.error,title:o.fields.slug?"La carpeta ya es de otro proyecto":"El proyecto ya existe"}}:o}function af(){let e=be(async o=>{let r=qc(o),t=io(),n=await N.post("/projects",r);V({kind:"ok",title:"Proyecto creado",detail:`${n.id}, commit ${de(n.commit)}`}),jo(t,`/proyectos/${r.codigo}`)},A_);return a`<${J} title="Nuevo proyecto">
    <${tf}
      initial=${Bc()}
      draftKey="proyecto-nuevo"
      busy=${e.busy}
      error=${e.failure?.error??null}
      fieldErrors=${e.failure?.fields}
      onSubmit=${e.submit}
      onCancel=${()=>Pe("/proyectos")}
    />
  <//>`}var nf=[{key:"modulo",label:"Módulo",render:e=>a`<${Ke} to=${`/entradas/${e.id}`} title=${e.titulo} id=${e.id} />`},{key:"repositorio",label:"Repositorio",render:e=>e.repositorio||e.rama_principal?a`${e.repositorio?a`<code class="wrap-anywhere">${Mo(e.repositorio)}</code>`:"—"}${e.rama_principal?a` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.rama_principal}</span>`:null}`:"—"},{key:"opciones",label:"Opciones",nowrap:!0,render:e=>e.opciones},{key:"verificacion",label:"Verificación",nowrap:!0,render:e=>a`<${To} value=${e.verificacion} />`},{key:"actualizado",label:"Actualizado",nowrap:!0,render:e=>Be(e.actualizado)}];function sf({modules:e}){let o=e.some(r=>r.repositorio||r.rama_principal);return a`<${ce}
    caption="Módulos"
    columns=${o?nf:nf.filter(r=>r.key!=="repositorio")}
    rows=${e}
    rowKey=${r=>r.id}
    empty="El proyecto todavía no tiene módulos."
  />`}function L_(e){return Array.isArray(e)&&e.length?a`<ul class="grid gap-1 p-0 list-none">${e.map(o=>a`<li key=${String(o)}><code class="wrap-anywhere">${String(o)}</code></li>`)}</ul>`:"—"}function lf({overview:e}){let{frontmatter:o}=e.ficha;return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${fe}
        items=${[{label:"Ficha",value:a`<${De} id=${e.ficha.id} />`},{label:"Descripción",value:he("descripcion",o.descripcion)},{label:"Estado",value:he("estado_proyecto",o.estado_proyecto)},{label:"Familia",value:he("familia",o.familia)},{label:"Tecnologías",value:he("tecnologias",o.tecnologias)},{label:"Repositorios",value:L_(o.repositorios)},{label:"Rama principal",value:he("rama_principal",o.rama_principal)},{label:"Responsables",value:he("responsables",o.responsables)},{label:a`Área que lo usa<${ke} />`,value:"—"},{label:a`Criticidad<${ke} />`,value:"—"},{label:a`En uso desde<${ke} />`,value:"—"},{label:"Por verificar",value:String(e.pendientes_de_verificacion)}]}
      />
    </div>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="proyecto-cambios">
      <${D} level=${2} id="proyecto-cambios">Cambios recientes<//>
      <${mt} entries=${e.cambios_recientes} caption="Cambios recientes" empty="Todavía no hay fixes ni funcionalidades." />
    </section>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="proyecto-decisiones">
      <${D} level=${2} id="proyecto-decisiones">Decisiones vigentes<//>
      <${mt} entries=${e.decisiones_vigentes} caption="Decisiones vigentes" empty="Todavía no hay decisiones aceptadas." />
    </section>`}var P_={origen:"de origen",destino:"de destino",proxy:"del proxy"};function ln({preview:e,loading:o,now:r}){if(!e)return o?a`<${H} label="Calculando la vista previa" />`:null;let{vista:t,ultimo:n}=e;if(!t)return a`<${Re} title="El constructor todavía no leyó las fuentes de este proyecto.">
      La vista previa aparece después de su primer ciclo con dos o más repositorios activos.
    <//>`;let i=Xp(e.fuentes_cambian),s=l=>n&&l!==void 0?`el constructor subió ${l}`:void 0;return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="contratos-vista" aria-busy=${o?"true":void 0}>
    <${D} level=${2} id="contratos-vista">Vista previa<//>
    <p>
      ${e.borrador?a`<${Z} tone="warn" dot>Sin guardar<//>`:a`<${Z} tone="ok" dot>Reglas guardadas<//>`}
      <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota"> Fuentes leídas por el constructor ${wo(e.fuentes_en,r)}; grafos de ${t.repos.join(", ")||"ningún repositorio"}.</span>
    </p>
    ${i?a`<p class="text-nota">${i}</p>`:null}
    <div class="grid overflow-hidden border rounded-lg border-linea bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(max(10rem,_25%),_1fr))] [&:has(>_:only-child)]:w-fit [&:has(>_:only-child)]:[grid-template-columns:minmax(12rem,_max-content)]">
      <${Ae} label="Llamadas entre servicios" value=${t.aristas_por_tipo.HTTP_CALL} hint=${s(n?.aristas_por_tipo.HTTP_CALL)} />
      <${Ae} label="Rutas del gateway" value=${t.aristas_por_tipo.GATEWAY_ROUTE} hint=${s(n?.aristas_por_tipo.GATEWAY_ROUTE)} />
      <${Ae} label="Proxy del front" value=${t.aristas_por_tipo.DEV_PROXY} hint=${s(n?.aristas_por_tipo.DEV_PROXY)} />
      <${Ae} label="Variables sin declarar" value=${t.env_gap} tone=${t.env_gap?"warn":"ok"} />
      <${Ae} label="Anclas que faltan" value=${t.anclas_faltantes.length} tone=${t.anclas_faltantes.length?"warn":"ok"} />
    </div>
    <${D} level=${3}>Servicios sin repositorio<//>
    ${t.ausentes.length?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Nombrados por las variables o el gateway, sin grafo en el proyecto: quedan como nodos de reemplazo.</p>
            <ul>${t.ausentes.map(l=>a`<li key=${l}><code>${l}</code></li>`)}</ul>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Ninguno.</p>`}
    <${D} level=${3}>Variables usadas sin declarar<//>
    ${t.sin_declarar.length?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">El código las usa y el archivo de variables de su repositorio no las declara: la llamada falla en ejecución.</p>
            <ul>
              ${t.sin_declarar.map(l=>a`<li key=${`${l.repo}:${l.variable}`}><code>${l.variable}</code> en ${l.repo}, <code>${l.archivo}</code> línea ${l.linea}</li>`)}
            </ul>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Ninguna.</p>`}
    <${D} level=${3}>Anclas que faltan<//>
    ${t.anclas_faltantes.length?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Archivos que el grafo de su repositorio no tiene: las aristas que los necesitan quedan fuera.</p>
            <ul>
              ${t.anclas_faltantes.map(l=>a`<li key=${`${l.repo}:${l.archivo}:${l.para}`}>
                    ${l.repo}: ${l.archivo?a`<code>${l.archivo}</code>`:"ningún archivo de rutas conocido"} (ancla ${P_[l.para]})
                  </li>`)}
            </ul>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Ninguna.</p>`}
  </section>`}var Gi=e=>Object.entries(e).map(([o,r])=>`${o} = ${r}`).join(`
`);function D_(e){let o="Cambiar esto cambia lo que lee el constructor: el resultado llega con su próximo ciclo después de guardar.";return[{key:"servicios",title:"Servicios y anclas",fields:[{field:"servicios",label:"Servicio y su repositorio",detected:Gi(e.servicios)||"cada servicio en el repositorio de su mismo nombre",hint:"Una por línea, servicio = repositorio, cuando el repositorio de un servicio no se llama como él.",lines:!0},{field:"anclas",label:"Archivo que recibe las llamadas",detected:Gi(e.anclas)||"el primero de src/modules/routes.ts o src/routes/index.ts que tenga su grafo",hint:"Una por línea, repositorio = ruta/del/archivo.ts.",lines:!0}]},{key:"variables",title:"Variables de las direcciones",note:o,fields:[{field:"variables_repo",label:"Repositorio de las variables",detected:e.variables.repo},{field:"variables_archivo",label:"Archivo de cada repositorio",detected:e.variables.archivo,hint:"<repo> es el repositorio que lo lee."},{field:"variables_patron",label:"Patrón de las variables",detected:e.variables.patron,hint:"Una expresión regular con el grupo (?<servicio>…)."}]},{key:"consumidores",title:"Código que usa las variables",note:o,fields:[{field:"consumidores_carpeta",label:"Carpeta",detected:e.consumidores.carpeta},{field:"consumidores_extensiones",label:"Extensiones",detected:e.consumidores.extensiones.join(", "),hint:"Separadas por comas."},{field:"consumidores_excluir",label:"Archivos que no cuentan",detected:e.consumidores.excluir.join(", "),hint:"Patrones separados por comas."}]},{key:"gateway",title:"Gateway",note:o,fields:[{field:"gateway_repo",label:"Repositorio",detected:e.gateway.repo},{field:"gateway_archivo",label:"Archivo de rutas",detected:e.gateway.archivo},{field:"gateway_ruta",label:"Ruta de un servicio",detected:e.gateway.ruta,hint:"<servicio> va donde está su nombre."},{field:"gateway_entrada",label:"Archivo de entrada",detected:e.gateway.entrada,hint:"Este se recalcula al momento: es el nodo del que salen las rutas."}]},{key:"proxy",title:"Proxy de desarrollo del front",note:o,fields:[{field:"proxy_repo",label:"Repositorio",detected:e.proxy.repo},{field:"proxy_archivo",label:"Archivo",detected:e.proxy.archivo},{field:"proxy_claves",label:"Claves y su repositorio",detected:Gi(e.proxy.claves),hint:"Una por línea, /ruta = repositorio. Agregar o quitar una clave lo lee el constructor; cambiar adónde va, no.",lines:!0}]}]}function df({values:e,detected:o,errors:r,busy:t,error:n,onChange:i,onSubmit:s}){let l=d=>{d.preventDefault(),t||s()},p=d=>{let c=`contratos-${d.field}`,m=r[d.field],f=`${c}-hint${m?` ${c}-error`:""}`,u=`${d.hint?`${d.hint} `:""}Vacío: ${d.detected} (detectado).`;return a`<${k} key=${d.field} id=${c} label=${d.label} hint=${u} error=${m}>
      ${d.lines?a`<${ie}
              id=${c}
              value=${e[d.field]}
              rows=${3}
              code
              onInput=${$=>i(d.field,$)}
              invalid=${!!m}
              describedBy=${f}
            />`:a`<${q}
              id=${c}
              value=${e[d.field]}
              placeholder=${d.detected}
              onInput=${$=>i(d.field,$)}
              invalid=${!!m}
              describedBy=${f}
            />`}
    <//>`};return a`<form class="grid gap-4 max-w-none p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${l} noValidate>
    ${n?a`<${P} ...${n} />`:null}
    ${D_(o).map(d=>a`<fieldset key=${d.key} class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo>
        <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">${d.title}</legend>
        ${d.note?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${d.note}</p>`:null}
        ${d.fields.map(p)}
      </fieldset>`)}
    <div class="group/actions flex flex-wrap items-center gap-2 justify-end group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${t}>Guardar las reglas<//>
    </div>
  </form>`}var I_=600;function pf({code:e}){let o=O("/graphs/config"),r=o.data?.proyectos[e]?.contratos??{},t=JSON.stringify(r),[n,i]=v(null),[s,l]=v({preview:void 0,failure:null,asking:!1}),[p]=v(()=>Yp(N.post,l)),{preview:d,asking:c}=s,m=s.failure===null?null:Ce(s.failure);K(()=>{o.data&&i(Kp(JSON.parse(t)))},[o.data,t]);let f=n?Qp(n):{},u=Object.keys(f).length===0,$=n&&u?Wp(n):void 0,b=$&&JSON.stringify($)!==t?JSON.stringify($):void 0;K(()=>{if(!(!n||!u))return p.ask({project:e,...b?{reglas:JSON.parse(b)}:{}},d?I_:0),p.stop},[e,b,u,n===null]);let g=be(async()=>{!o.data||!$||(await N.put(`/graphs/config/proyectos/${e}`,Gp(o.data.proyectos[e]?.repos??[],$)),V({kind:"ok",title:"Reglas guardadas",detail:"El constructor arma la capa con ellas en su próximo ciclo."}),o.reload())});return o.error?a`<${P} ...${o.error} onRetry=${o.reload} />`:!d&&m&&!c?a`<${P} ...${m} onRetry=${p.retry} />`:!n||!d?a`<${H} label="Cargando las reglas" />`:a`${m?a`<${P} ...${m} onRetry=${p.retry} />`:null}
    <${ln} preview=${d} loading=${c} now=${Date.now()} />
    <${df}
      values=${n}
      detected=${d.predeterminadas}
      errors=${f}
      busy=${g.busy}
      error=${g.failure?.error??null}
      onChange=${(x,h)=>i(y=>y&&{...y,[x]:h})}
      onSubmit=${()=>u?g.submit():void 0}
    />`}var B_=[{key:"tabla",label:"Tabla",render:e=>a`<${Ke} to=${`/entradas/${e.id}`} title=${e.nombre} id=${e.id} />`},{key:"clase",label:"Clase",nowrap:!0,render:e=>e.clase},{key:"prefijo",label:"Prefijo",nowrap:!0,render:e=>e.prefijo?a`<code>${e.prefijo}</code>`:"—"},{key:"columnas",label:"Columnas",nowrap:!0,render:e=>String(e.columnas)},{key:"descripcion",label:"Descripción",nowrap:!0,render:e=>e.descripcion?"Escrita":"Pendiente"},{key:"nombrada",label:"La nombran",nowrap:!0,render:e=>e.nombrada_por?W(e.nombrada_por,"entrada","entradas"):"—"}];function cf({tables:e,empty:o="Ninguna tabla con esos filtros."}){return a`<${ce} caption="Tablas del mapa" columns=${B_} rows=${e} rowKey=${r=>r.id} empty=${o} />`}var uf={q:"",prefijo:"",sinDescripcion:!1};function mf(e,o,r){let t=new URLSearchParams({limit:String(50)});return r&&t.set("cursor",String(r)),o.q.trim()&&t.set("q",o.q.trim()),o.prefijo&&t.set("prefijo",o.prefijo),o.sinDescripcion&&t.set("sin_descripcion","true"),`/projects/${e}/database/tables?${t}`}function Ki(e,{simular:o,reemplaza:r=""}){let t=new URLSearchParams;o&&t.set("simular","true"),r.trim()&&t.set("reemplazar_esquema",r.trim());let n=t.toString();return n?`/projects/${e}/database/import?${n}`:`/projects/${e}/database/import`}function ff(e){return[{label:"Esquema",value:e.reemplaza?`${e.esquema} (reemplaza a ${e.reemplaza})`:e.esquema},{label:"Tablas y vistas del archivo",value:String(e.tablas)},{label:"Nuevas",value:String(e.nuevas.length)},{label:"Cambiadas",value:String(e.cambiadas.length)},{label:"Quedan obsoletas",value:String(e.obsoletas.length)},{label:"Sin cambios",value:String(e.sin_cambios)},{label:"Descripciones escritas a mano que se conservan",value:String(e.descripciones_conservadas)},{label:"Comentarios omitidos por parecer un secreto",value:String(e.comentarios_omitidos.length)}]}function gf({code:e,admin:o}){let r=O(`/projects/${e}/database`),[t,n]=v(uf),[i,s]=v(""),[l,p]=v(0),d=!!r.data?.tablas,c=O(d?mf(e,t,l):null);Do(c.data?.total,l,50,p);let m=g=>{n(g),p(0)},f=g=>{g.preventDefault(),m({...t,q:i.trim()})},u=()=>{r.reload(),c.reload()},$=r.data,b=[{value:"",label:"Todos"},...(c.data?.prefijos??[]).map(g=>({value:g.prefijo,label:`${g.prefijo} (${g.tablas})`}))];return a`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    ${r.error?a`<${P} ...${r.error} onRetry=${r.reload} />`:null}
    ${$?a`<${O_} summary=${$} />`:r.loading?a`<${H} label="Cargando el mapa de la base de datos" />`:null}
    ${d?a`<form class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="search" aria-label="Buscar tablas" onSubmit=${f}>
              <${k} id="bd-q" label="Nombre">
                <${q} id="bd-q" type="search" value=${i} onInput=${s} placeholder="vts_turno" maxLength=${100} autocomplete="off" />
              <//>
              <${k} id="bd-prefijo" label="Prefijo">
                <${F} id="bd-prefijo" value=${t.prefijo} onChange=${g=>m({...t,prefijo:g})} options=${b} />
              <//>
              <${qe}
                id="bd-sin-descripcion"
                checked=${t.sinDescripcion}
                onChange=${g=>m({...t,sinDescripcion:g})}
                label="Solo las que no tienen descripción"
              />
              <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} type="submit">Buscar<//></div>
            </form>
            <p class="text-suave text-nota group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
              Primero van las tablas que alguna entrada nombra, porque describirlas ayuda a las búsquedas. La descripción y las notas se
              escriben en la página de cada tabla; sus columnas, claves y relaciones vienen de la base y se actualizan al importar.
            </p>
            ${c.error?a`<${P} ...${c.error} onRetry=${c.reload} />`:null}
            ${c.data?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${W(c.data.total,"tabla","tablas")}</p>
                    <${cf} tables=${c.data.tablas} />
                    ${c.data.total>50?a`<${po} offset=${l} limit=${50} total=${c.data.total} busy=${c.loading} onChange=${p} />`:null}`:c.loading?a`<${H} label="Cargando las tablas" />`:null}`:null}
    ${o?a`<${q_} code=${e} current=${$?.esquema??null} onImported=${u} />`:null}
  </div>`}function O_({summary:e}){return e.tablas?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="bd-resumen">
    <${D} level=${2} id="bd-resumen">Mapa de la base de datos<//>
    <${fe}
      items=${[{label:"Esquema de referencia",value:a`<code>${e.esquema}</code>`},{label:"Última importación con cambios",value:Be(e.generado_en??void 0)},{label:"Tablas y vistas en uso",value:String(e.tablas)},{label:"Con descripción",value:zo(e.con_descripcion,e.tablas)},{label:"Nombradas por alguna entrada",value:String(e.nombradas)}]}
    />
  </section>`:a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="bd-sin-mapa">
      <${D} level=${2} id="bd-sin-mapa">Este proyecto todavía no tiene el mapa de su base de datos<//>
      <p>
        Quien tenga acceso de solo lectura a la base de desarrollo lo extrae en su máquina con <code>kb bd extraer</code> (la contraseña va
        en la variable <code>KB_BD_PASSWORD</code>), y el administrador sube aquí el archivo que escribe. El usuario de solo lectura lo
        entrega el administrador de la base de datos.
      </p>
    </section>`}function q_({code:e,current:o,onImported:r}){let[t,n]=v(null),[i,s]=v(""),[l,p]=v(null),d=er(),c=oo(d.busy,d.delivered?ut:ct),m=()=>{p(null),d.clear()},f=async()=>{if(!t)return;let $=await d.send(Ki(e,{simular:!0,reemplaza:i}),t);$&&p($)},u=async()=>{if(!t||!l)return;let $=await d.send(Ki(e,{simular:!1,reemplaza:i}),t);$&&(c(),V({kind:"ok",title:"Mapa importado",detail:$.commit?`Commit ${de($.commit)}.`:"No había cambios: no se hizo ningún commit."}),n(null),s(""),p(null),r())};return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="bd-importar">
    <${D} level=${2} id="bd-importar">Importar una extracción<//>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Suba el archivo JSON que escribe <code>kb bd extraer</code>. Primero se ve qué cambiaría; al importar, todo va en un solo commit, y
      la descripción y las notas que escribieron las personas se conservan.
    </p>
    <${qo}
      id="bd-archivo"
      label="Archivo del modelo"
      file=${t}
      onChange=${$=>{n($),m()}}
      accept=".json"
      hint="El archivo que escribe kb bd extraer."
      disabled=${d.busy}
    />
    <${k}
      id="bd-reemplaza"
      label="Esquema que reemplaza (opcional)"
      hint=${`Solo si el archivo es de una copia más nueva de la base, con otro nombre${o?`: escriba ${o}`:""}.`}
    >
      <${q}
        id="bd-reemplaza"
        value=${i}
        onInput=${$=>{s($),m()}}
        maxLength=${64}
        autocomplete="off"
        describedBy="bd-reemplaza-hint"
      />
    <//>
    <${Jo} id="bd-progreso" progress=${d.progress} failure=${d.failure} />
    ${l?a`<${fe} items=${ff(l)} />`:null}
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} variant=${l?"secondary":"primary"} busy=${d.busy&&!l} disabled=${!t} onClick=${f}>Ver qué cambiaría<//>
      ${l?a`<${_} busy=${d.busy} onClick=${u}>Importar<//>`:null}
    </div>
  </section>`}function bf({initial:e,initialRevision:o,interval:r,profiles:t,busy:n,error:i,onSubmit:s}){let[l,p]=v(e),[d,c]=v(o),[m,f]=v({}),[u,$]=v(void 0),b=$e(),g=(T,w)=>{p(E=>E.map((j,R)=>R===T?{...j,...w}:j)),f(E=>{if(!E[T])return E;let{[T]:j,...R}=E;return R})},x=T=>{if(T.preventDefault(),n)return;let w=ka(d);if($(w),w){b("grafo-revision-minutos");return}let E=zp(l);f(E);let j=Object.keys(E)[0];j===void 0?s({rows:l,revision:d}):b(`grafo-${j}-${E[Number(j)]?.rama?"rama":"excluir"}`)},h=Object.entries(dt).map(([T,w])=>({value:T,label:w})),y=Object.entries(xa).map(([T,w])=>({value:T,label:w}));return a`<form class="grid gap-4 max-w-none p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${x} noValidate>
    ${i?a`<${P} ...${i} />`:null}
    <fieldset class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo>
      <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">Cuándo se revisa</legend>
      <${k}
        id="grafo-revision-modo"
        label="Revisión"
        hint="El constructor pregunta a GitLab si cambió algo y construye solo lo que cambió. Siempre puede pedirse «Actualizar» a mano."
      >
        <${F}
          id="grafo-revision-modo"
          value=${d.modo}
          options=${y}
          onChange=${T=>{c(w=>({...w,modo:T})),$(void 0)}}
          describedBy="grafo-revision-modo-hint"
        />
      <//>
      ${d.modo==="periodica"?a`<${k} id="grafo-revision-minutos" label="Cada cuántos minutos" hint=${`Vacío: los ${r} min del constructor.`} error=${u}>
              <${q}
                id="grafo-revision-minutos"
                type="number"
                min="1"
                max="1440"
                value=${d.minutos}
                placeholder=${String(r)}
                onInput=${T=>{c(w=>({...w,minutos:T})),$(void 0)}}
                invalid=${!!u}
                describedBy=${`grafo-revision-minutos-hint${u?" grafo-revision-minutos-error":""}`}
              />
            <//>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">El constructor no lo mira por su cuenta: solo cuando alguien aprieta «Actualizar» o «Reconstruir de cero».</p>`}
    </fieldset>
    ${l.map((T,w)=>{let E=`grafo-${w}`,j=t[T.perfil]??[];return a`<fieldset key=${T.repositorio} class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo>
        <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">${Mo(T.repositorio)}</legend>
        <${qe}
          id=${`${E}-activo`}
          checked=${T.activo}
          onChange=${R=>g(w,{activo:R})}
          label="Graficar este repositorio"
        />
        <${k}
          id=${`${E}-rama`}
          label="Rama"
          hint=${`Vacía: ${T.rama_efectiva??"la rama por omisión del repositorio"}.`}
          error=${m[w]?.rama}
        >
          <${q}
            id=${`${E}-rama`}
            value=${T.rama}
            placeholder=${T.rama_efectiva??""}
            onInput=${R=>g(w,{rama:R})}
            invalid=${!!m[w]?.rama}
            describedBy=${`${E}-rama-hint${m[w]?.rama?` ${E}-rama-error`:""}`}
          />
        <//>
        <${k}
          id=${`${E}-perfil`}
          label="Perfil"
          hint=${j.length?`Deja fuera: ${j.join(", ")}`:"No deja fuera nada por sí solo: valen las exclusiones extra."}
        >
          <${F}
            id=${`${E}-perfil`}
            value=${T.perfil}
            options=${h}
            onChange=${R=>g(w,{perfil:R})}
            describedBy=${`${E}-perfil-hint`}
          />
        <//>
        <${k} id=${`${E}-excluir`} label="Exclusiones extra" hint="Una por línea, como en un .graphifyignore." error=${m[w]?.excluir}>
          <${ie}
            id=${`${E}-excluir`}
            value=${T.excluir}
            rows=${3}
            code
            onInput=${R=>g(w,{excluir:R})}
            invalid=${!!m[w]?.excluir}
            describedBy=${`${E}-excluir-hint${m[w]?.excluir?` ${E}-excluir-error`:""}`}
          />
        <//>
      </fieldset>`})}
    <div class="group/actions flex flex-wrap items-center gap-2 justify-end group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${n}>Guardar<//>
    </div>
  </form>`}var zr=[{paso:1,label:"Repositorios"},{paso:2,label:"Rama"},{paso:3,label:"Qué entra en el grafo"},{paso:4,label:"Revisar y construir"},{paso:5,label:"Contratos"},{paso:6,label:"Probar"}],M_=/^https:\/\/[^\s/?#@]+(?:\/[^\s/?#@]+)+$/i,N_=/^[a-z0-9][a-z0-9._-]{0,99}$/;function Uo(e){return e.trim().toLowerCase().replace(/^[a-z+]+:\/\//,"").replace(/^[^@/]+@/,"").replace(/\/+$/,"").replace(/\.git$/,"").replace(/^([^/:]+):\d+\//,"$1/").replace(":","/")}function j_(e){return Uo(e).split("/").pop()??""}function hf(e){let o=!e.repos.some(r=>r.configurado);return e.repos.map(r=>({repositorio:r.repositorio,nombre:r.nombre,nuevo:!1,configurado:r.configurado,marcado:o||r.activo,rama:r.rama??r.rama_efectiva??"",perfil:r.perfil,excluir:(r.excluir??[]).join(`
`),credencial:r.credencial,...r.grafo?{grafo:r.grafo}:{}}))}function _f(e,o){let r=o.trim();if(!M_.test(r))return{error:"Pegue la dirección https del repositorio, como https://gitlab.viamatica.com/grupo/repositorio.git"};let t=j_(r);return N_.test(t)?e.some(n=>Uo(n.repositorio)===Uo(r))?{error:"Ese repositorio ya está en la lista."}:{rows:[...e,{repositorio:r,nombre:t,nuevo:!0,configurado:!1,marcado:!0,rama:"",perfil:"node-ts",excluir:"",credencial:null}]}:{error:`El nombre ${t} no sirve: use minúsculas, números, puntos, guiones o guiones bajos.`}}var $f={responde:{label:"GitLab responde",tone:"ok"},sin_rama:{label:"GitLab responde; la rama no existe: elíjala en el paso 2",tone:"info"},sin_credencial:{label:"Sin credencial para su grupo",tone:"danger"},rechazada:{label:"GitLab rechazó la credencial",tone:"danger"},sin_respuesta:{label:"GitLab no responde",tone:"warn"}};function Wi(e){return Object.hasOwn($f,e)?$f[e]:{label:e,tone:"neutral"}}function z_(e){return e.probe?.estado==="responde"||e.probe?.estado==="sin_rama"}function yf(e){let o=e.filter(n=>n.marcado);if(!o.length)return"Marque al menos un repositorio.";let r=o.filter(n=>!n.probe);if(r.length)return`Toque «Probar GitLab» para comprobar que el servidor llega a ${r.map(n=>n.nombre).join(", ")}.`;let t=o.find(n=>!z_(n));return t?`${t.nombre}: ${Wi(t.probe?.estado??"").label}.`:void 0}function xf(e){let o=e.filter(r=>r.marcado&&!(r.ramas?.ramas.includes(r.rama)??!1));return o.length?`Elija la rama de ${o.map(r=>r.nombre).join(", ")}.`:void 0}function No(e){return e.split(`
`).map(o=>o.trim()).filter(Boolean)}var vf=200;function wt(e){let o=No(e);if(o.length>vf)return`Hasta ${vf} líneas.`;if(o.some(r=>r.length>300))return"Cada línea, hasta 300 caracteres.";if(o.some(r=>/[\u0000-\u001f\u007f]/.test(r)))return"Sin caracteres de control."}var wf=1200;function kt(e){return JSON.stringify([e.rama,e.perfil,No(e.excluir)])}function kf(e){return e.find(o=>o.marcado&&o.preview&&o.pedido_de!==kt(o)&&!wt(o.excluir))}function Ef(e){let o=e.find(r=>r.marcado&&wt(r.excluir));return o?`${o.nombre}: ${wt(o.excluir)}`:void 0}function hr(e){return`${new Intl.NumberFormat("es",{maximumFractionDigits:1}).format(e/1024/1024)} MB`}function Sf(e){let o=e.terceros.map(r=>`Entrarían ${r.archivos} archivos de ${r.patron}: casi siempre es código de terceros.`);return e.bytes_estimados>=e.tope_bytes*.8&&o.push(`El grafo pesaría unos ${hr(e.bytes_estimados)}, cerca del tope de ${hr(e.tope_bytes)}: sume exclusiones.`),e.entran||o.push("No entra ningún archivo de código: revise el perfil y las exclusiones."),o}function Cf(e){return`${e} ${e===1?"exclusión extra":"exclusiones extra"}`}function Tf(e,o){if(e.nuevo)return["nuevo en la ficha"];if(!o?.configurado)return e.marcado?["empieza a graficarse"]:[];if(!e.marcado)return o.activo?["deja de graficarse"]:[];let r=o.activo?[]:["vuelve a graficarse"],t=o.rama??o.rama_efectiva??"";e.rama!==t&&r.push(`rama: ${t||"la de GitLab por omisión"} → ${e.rama}`),e.perfil!==o.perfil&&r.push(`perfil: ${o.perfil} → ${e.perfil}`);let n=o.excluir??[],i=No(e.excluir);return n.join(`
`)!==i.join(`
`)&&r.push(`exclusiones extra: ${n.length} → ${i.length}`),r.length?r:["sin cambios"]}function Rf(e,o){return e!==void 0?`La última construcción tardó ${va(e)}.`:`Primera construcción${o===void 0?"":`, con ${o} archivos de código`}: de unos minutos a casi una hora en un repositorio grande.`}function Af(e){return e.some(o=>o.marcado&&!o.grafo)?"esta_noche":"ahora"}function Lf(e){return e.filter(o=>o.marcado).length>=2}function Pf(e,o,r){let t={};for(let i of e){if(!i.marcado&&!i.configurado)continue;let s=No(i.excluir);t[i.repositorio]={activo:i.marcado,...i.rama?{rama:i.rama}:{},perfil:i.perfil,...s.length?{excluir:s}:{}}}let n=e.filter(i=>i.nuevo&&i.marcado).map(i=>i.repositorio);return{paso:4,...n.length?{nuevos:n}:{},repos:t,revision:o,construir:r}}var dn={HTTP_CALL:"Llamada HTTP",EVENT:"Evento",QUEUE:"Cola de mensajes",SHARED_DB:"Tabla compartida"};function Df(e){let o={};return e.desde?.nodo||(o.desde="Elija el nodo de origen entre los que encuentra la búsqueda."),e.hacia?.nodo||(o.hacia="Elija el nodo de destino entre los que encuentra la búsqueda."),Object.hasOwn(dn,e.relacion)||(o.relacion="Elija la relación."),e.nota.trim().length>200&&(o.nota="Hasta 200 caracteres."),!o.desde&&!o.hacia&&e.desde?.repo===e.hacia?.repo&&e.desde?.nodo===e.hacia?.nodo&&(o.hacia="El destino es el mismo nodo que el origen."),o}function If(e,o){return{paso:5,contratos:{...e??{},manuales:o}}}function Yi(e){let[o]=e;return o?{source:`${o.desde.repo}::${o.desde.nodo}`,target:`${o.hacia.repo}::${o.hacia.nodo}`}:void 0}var Bf="/kb:contexto <la tarea>";function Of({rows:e,loading:o,onChange:r}){let t=e.filter(s=>s.marcado),n=(s,l)=>r(e.map(p=>p.repositorio===s?{...p,rama:l}:p)),i=s=>r(e.map(l=>l.marcado&&l.ramas?.ramas.includes(s)?{...l,rama:s}:l));return a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Las ramas salen de GitLab. Viene elegida development cuando el repositorio la tiene; si no, la que GitLab usa por omisión.</p>
    ${o?a`<${H} label="Preguntando las ramas a GitLab" />`:null}
    ${t.map((s,l)=>{let p=`asistente-rama-${l}`,d=(s.ramas?.ramas??[]).map(c=>({value:c,label:c===s.ramas?.por_omision?`${c} (la de GitLab por omisión)`:c}));return a`<${k} key=${s.repositorio} id=${p} label=${s.nombre} hint=${s.ramas?`${s.ramas.ramas.length} ramas en GitLab`:"Todavía sin ramas"}>
        <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${F}
            id=${p}
            value=${s.rama}
            options=${s.ramas?.ramas.includes(s.rama)?d:[{value:"",label:"Elija una rama"},...d]}
            onChange=${c=>n(s.repositorio,c)}
            disabled=${!s.ramas}
            describedBy=${`${p}-hint`}
          />
          ${t.length>1&&s.rama?a`<${_} variant="ghost" size="sm" onClick=${()=>i(s.rama)}>Usar ${s.rama} en todos los que la tengan<//>`:null}
        </div>
      <//>`})}
  </div>`}function qf({rows:e,busy:o,builderOn:r,error:t,onChange:n,onPreview:i}){let s=e.filter(g=>g.marcado),[l,p]=v(s[0]?.repositorio??""),d=s.find(g=>g.repositorio===l)??s[0];if(!d)return null;let c=g=>n(e.map(x=>x.repositorio===d.repositorio?{...x,...g}:x)),m=wt(d.excluir),f=d.preview,u=f?.ignore_propio?.filter(g=>!No(d.excluir).includes(g))??[],$=Object.entries(dt).map(([g,x])=>({value:g,label:x})),b=[{key:"ruta",label:"Carpeta",render:g=>a`<code>${g.ruta}</code>`},{key:"entran",label:"Entran",nowrap:!0,render:g=>String(g.entran)},{key:"salen",label:"Quedan afuera",nowrap:!0,render:g=>String(g.salen)},{key:"ejemplos",label:"Ejemplos",render:g=>a`${g.ejemplos.entran.map(x=>a`<span key=${x} class="block text-nota text-tenue">entra: ${x}</span>`)}
        ${g.ejemplos.salen.map(x=>a`<span key=${x} class="block text-nota text-tenue">afuera: ${x}</span>`)}`}];return a`<${vo}
    id="asistente-ignore"
    label="Repositorios marcados"
    tabs=${s.map(g=>({key:g.repositorio,label:g.nombre}))}
    current=${d.repositorio}
    onChange=${p}
  >
    <div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
      <${k}
        id="asistente-perfil"
        label="Perfil"
        hint=${f&&f.perfil_detectado!==d.perfil?`Por sus archivos, el sugerido es «${dt[f.perfil_detectado]}».`:"El perfil deja afuera lo de terceros de cada tipo de proyecto."}
      >
        <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${F}
            id="asistente-perfil"
            value=${d.perfil}
            options=${$}
            onChange=${g=>c({perfil:g})}
            describedBy="asistente-perfil-hint"
          />
          ${f&&f.perfil_detectado!==d.perfil?a`<${_} variant="ghost" size="sm" onClick=${()=>c({perfil:f.perfil_detectado})}>Usar el sugerido<//>`:null}
        </div>
      <//>
      <${k} id="asistente-excluir" label="Exclusiones extra" hint="Una por línea, como en un .graphifyignore; se suman a las del perfil." error=${m}>
        <${ie}
          id="asistente-excluir"
          value=${d.excluir}
          rows=${4}
          code
          onInput=${g=>c({excluir:g})}
          invalid=${!!m}
          describedBy=${`asistente-excluir-hint${m?" asistente-excluir-error":""}`}
        />
      <//>
      ${u.length?a`<div class="text-nota">
              <p>El repositorio trae su propio .graphifyignore, que el constructor no usa si no lo suma:</p>
              <pre class="max-h-80 overflow-y-auto"><code>${u.join(`
`)}</code></pre>
              <${_} variant="secondary" size="sm" onClick=${()=>c({excluir:[...No(d.excluir),...u].join(`
`)})}>Sumar estas líneas<//>
            </div>`:null}
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${_} variant="secondary" busy=${o} disabled=${!r||!!m} onClick=${()=>i(d)}>Calcular la vista previa<//>
      </div>
      ${r&&f&&!m&&d.preview_de!==kt(d)?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" role="status">La vista previa es de antes del último cambio: se recalcula en un momento.</p>`:null}
      ${t?a`<${P} ...${t} />`:null}
      ${f?a`<div class="grid overflow-hidden border rounded-lg border-linea bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(max(10rem,_25%),_1fr))] [&:has(>_:only-child)]:w-fit [&:has(>_:only-child)]:[grid-template-columns:minmax(12rem,_max-content)]">
                <${Ae} label="Archivos de código" value=${f.codigo} hint=${`de ${f.archivos} en la rama ${f.rama}`} />
                <${Ae} label="Entran al grafo" value=${f.entran} tone=${f.entran?"ok":"danger"} />
                <${Ae} label="Quedan afuera" value=${f.salen} />
                <${Ae}
                  label="Tamaño estimado"
                  value=${hr(f.bytes_estimados)}
                  hint=${`tope ${hr(f.tope_bytes)}`}
                  tone=${f.bytes_estimados>=f.tope_bytes*.8?"warn":"neutral"}
                />
              </div>
              ${Sf(f).map(g=>a`<p key=${g}><${Z} tone="warn" dot>Atención<//> ${g}</p>`)}
              <${ce} caption="Qué entra en el grafo, por carpeta" columns=${b} rows=${f.carpetas} rowKey=${g=>g.ruta} empty="La rama no tiene archivos de código." />`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">La vista previa cuenta los archivos de la rama sin construir nada: tarda unos segundos, o un par de minutos en un repositorio grande.</p>`}
    </div>
  <//>`}function Mf({id:e,label:o,code:r,repos:t,value:n,error:i,onChange:s}){let[l,p]=v(n?.repo??t[0]??""),[d,c]=v(""),[m,f]=v([]),[u,$]=v(!1),[b,g]=v(void 0),x=async()=>{if(d.trim()){$(!0),g(void 0);try{let h=new URLSearchParams({project:r,repo:l,q:d.trim()}),y=await N.get(`/graphs/nodes?${h}`);f(y.nodos),y.nodos.length||g("Ningún nodo de ese grafo coincide: pruebe con otro nombre.")}catch(h){g(Ce(h).detail??Ce(h).title)}finally{$(!1)}}};return a`<fieldset class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo>
    <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">${o}</legend>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <label class="sr-only" for=${`${e}-repo`}>${o}: repositorio</label>
      <${F}
        id=${`${e}-repo`}
        value=${l}
        options=${t.map(h=>({value:h,label:h}))}
        onChange=${h=>{p(h),f([]),s(void 0)}}
      />
      <label class="sr-only" for=${`${e}-buscar`}>${o}: nombre del nodo</label>
      <${q}
        id=${`${e}-buscar`}
        value=${d}
        onInput=${c}
        placeholder="Nombre de una clase, función o archivo"
        invalid=${!!i}
        describedBy=${i?`${e}-error`:void 0}
      />
      <${_} variant="secondary" size="sm" busy=${u} disabled=${!d.trim()} onClick=${x}>Buscar<//>
    </div>
    ${n?a`<p>Elegido: <code>${n.repo}::${n.nodo}</code>${n.label?a` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">(${n.label})</span>`:null}</p>`:null}
    ${i?a`<p id=${`${e}-error`} class="text-nota font-medium text-error animate-cae">${i}</p>`:null}
    ${b?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${b}</p>`:null}
    ${m.length?a`<ul class="grid gap-1 p-0 list-none">
            ${m.map(h=>a`<li key=${h.id}>
                <${_} variant="ghost" size="sm" onClick=${()=>s({repo:l,nodo:h.id,label:h.label})}>${h.label}<//>
                <span class="block text-nota text-tenue">${h.archivo}${h.linea?`:${h.linea.replace(/^L/,"")}`:""}</span>
              </li>`)}
          </ul>`:null}
  </fieldset>`}function Nf({code:e,repos:o,manuales:r,onChange:t}){let[n,i]=v(void 0),[s,l]=v(void 0),[p,d]=v("QUEUE"),[c,m]=v(""),[f,u]=v({}),[$,b]=v(0),g=()=>{let h=Df({...n?{desde:n}:{},...s?{hacia:s}:{},relacion:p,nota:c});if(u(h),Object.keys(h).length||!n||!s)return;let y={desde:{repo:n.repo,nodo:n.nodo},hacia:{repo:s.repo,nodo:s.nodo},relacion:p,...c.trim()?{nota:c.trim()}:{}};t([...r,y]),i(void 0),l(void 0),m(""),b(T=>T+1)},x=Object.entries(dn).map(([h,y])=>({value:h,label:y}));return a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    ${r.length?a`<ul class="grid gap-1 p-0 list-none">
            ${r.map((h,y)=>a`<li key=${`${h.desde.repo}::${h.desde.nodo}->${h.hacia.repo}::${h.hacia.nodo}:${h.relacion}`}>
                <code>${h.desde.repo}::${h.desde.nodo}</code> → <code>${h.hacia.repo}::${h.hacia.nodo}</code>
                <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota"> (${dn[h.relacion]}${h.nota?`: ${h.nota}`:""})</span>
                <${_} variant="ghost" size="sm" onClick=${()=>t(r.filter((T,w)=>w!==y))}>Quitar<//>
              </li>`)}
          </ul>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Todavía no hay contratos a mano.</p>`}
    <div key=${$} class="group/grid grid items-start gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(19rem,_100%),_1fr))]">
      <${Mf} id="contrato-desde" label="Desde" code=${e} repos=${o} value=${n} error=${f.desde} onChange=${i} />
      <${Mf} id="contrato-hacia" label="Hacia" code=${e} repos=${o} value=${s} error=${f.hacia} onChange=${l} />
    </div>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${k} id="contrato-relacion" label="Relación" error=${f.relacion}>
        <${F} id="contrato-relacion" value=${p} options=${x} onChange=${d} />
      <//>
      <${k} id="contrato-nota" label="Nota (opcional)" error=${f.nota}>
        <${q} id="contrato-nota" value=${c} onInput=${m} maxLength=${200} placeholder="por ejemplo: cola de pedidos" />
      <//>
    </div>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} variant="secondary" onClick=${g}>Agregar el contrato<//>
    </div>
  </div>`}function jf({rows:e,busy:o,builderOn:r,onChange:t,onProbe:n}){let[i,s]=v(""),[l,p]=v(void 0),d=()=>{let m=_f(e,i);if("error"in m){p(m.error);return}p(void 0),s(""),t(m.rows)},c=(m,f)=>t(e.map((u,$)=>$===m?{...u,marcado:f}:u));return a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Marque los repositorios que el constructor va a graficar. «Probar GitLab» comprueba, con la credencial del grupo de cada
      uno, que GitLab responde; sin eso no se puede seguir.
    </p>
    <ul class="grid gap-1 p-0 list-none">
      ${e.map((m,f)=>{let u=m.probe?Wi(m.probe.estado):void 0;return a`<li key=${m.repositorio} class="grid gap-1 py-2 border-b border-linea last:border-0">
          <${qe} id=${`asistente-repo-${f}`} checked=${m.marcado} onChange=${$=>c(f,$)} label=${m.nombre} />
          <span class="block text-nota text-tenue">${m.repositorio}${m.nuevo?" · nuevo: se suma a la ficha al guardar":""}</span>
          <span class="block text-nota text-tenue">${m.credencial?`credencial de ${m.credencial}`:"sin credencial del panel que lo cubra"}</span>
          ${u?a`<span><${Z} tone=${u.tone} dot>${u.label}<//>${m.probe?.estado==="sin_credencial"||m.probe?.estado==="rechazada"?a` <${Q} to="/grafos?pestana=credenciales">Cargar o reemplazar la credencial<//>`:null}</span>
                ${m.probe?.mensaje&&m.probe.estado!=="responde"?a`<span class="block text-nota text-tenue">${m.probe.mensaje}</span>`:null}`:null}
        </li>`})}
    </ul>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} variant="secondary" busy=${o} disabled=${!r||!e.some(m=>m.marcado)} onClick=${n}>Probar GitLab<//>
    </div>
    <${k} id="asistente-nuevo" label="Agregar un repositorio" hint="Su dirección https; se suma a la ficha del proyecto al guardar." error=${l}>
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${q}
          id="asistente-nuevo"
          value=${i}
          onInput=${m=>{s(m),p(void 0)}}
          placeholder="https://gitlab.viamatica.com/grupo/repositorio.git"
          invalid=${!!l}
          describedBy=${`asistente-nuevo-hint${l?" asistente-nuevo-error":""}`}
        />
        <${_} variant="secondary" disabled=${!i.trim()} onClick=${d}>Agregar<//>
      </div>
    <//>
  </div>`}function zf({current:e,reached:o,skip:r=[],onOpen:t}){return a`<ol class="flex flex-wrap gap-1.5 p-0 list-none" aria-label="Pasos del asistente">
    ${zr.filter(n=>!r.includes(n.paso)).map(n=>{let i=n.paso===e?"actual":n.paso<=o?"hecho":"pendiente",s=`${n.paso}. ${n.label}`;return a`<li key=${n.paso} class=${i==="actual"?"px-2.5 py-1 border rounded-lg border-accion bg-accion-tenue font-semibold":i==="pendiente"?"px-2.5 py-1 border rounded-lg border-linea bg-superficie text-suave":"px-2.5 py-1 border rounded-lg border-linea bg-superficie"}>
        ${i==="hecho"?a`<${_} variant="ghost" size="sm" onClick=${()=>t(n.paso)}>${s}<//>`:a`<span aria-current=${i==="actual"?"step":void 0}>${s}</span>`}
      </li>`})}
  </ol>`}var Ff=75e3,F_=11*6e4;function U_(e){let{title:o,detail:r,problems:t,requestId:n}=Ce(e);return{title:o,...r?{detail:r}:{},...t?.length?{problems:t}:{},...n?{requestId:n}:{}}}function Uf({code:e,onClose:o,onOpenContracts:r}){let t=O(`/graphs/wizard/${e}`);return t.error?a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${P} ...${t.error} onRetry=${t.reload} />
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} variant="ghost" onClick=${o}>Cerrar el asistente<//></div>
    </section>`:t.data?a`<${V_} code=${e} view=${t.data} onClose=${o} onOpenContracts=${r} />`:a`<${H} label="Abriendo el asistente" />`}function V_({code:e,view:o,onClose:r,onOpenContracts:t}){let[n,i]=v(()=>hf(o)),[s,l]=v(()=>Math.min(Math.max(o.paso,1),6)),[p,d]=v(o.paso),[c,m]=v(void 0),[f,u]=v(null),[$,b]=v(void 0),[g,x]=v(()=>wa(o.revision)),[h,y]=v(void 0),T=h??Af(n),[w,E]=v(o.paso>=4),[j,R]=v(o.contratos?.manuales??[]),[U,L]=v(void 0),[G,S]=v(""),[C,B]=v(void 0),[re,ae]=v(()=>Yi(o.contratos?.manuales??[])??{source:"",target:""}),[je,M]=v(void 0),X=o.constructor.corre,se=n.filter(z=>z.marcado),xe=new Map(o.repos.map(z=>[z.repositorio,z])),I=Lf(n),A=O(s>=4?"/graphs":null),Ee=A.data?.grafos.filter(z=>z.proyecto===e)??[];tr(s===4&&w&&Ar(A.data&&{...A.data,grafos:Ee},void 0),A.reload,15e3);let ue=[...new Set(Ee.filter(z=>z.grafo&&z.repo!=="_contratos").map(z=>z.repo))],ne=async(z,pe)=>{m(z),u(null);try{await pe()}catch(Me){u(U_(Me))}finally{m(void 0)}},Ye=z=>{i(z),b(void 0)},uo=()=>ne("probar",async()=>{let z=await N.post(`/graphs/wizard/${e}/repos/test`,{repositorios:se.map(Me=>Me.repositorio)},{timeoutMs:Ff}),pe=new Map(z.resultados.map(Me=>[Uo(Me.repositorio),Me]));Ye(n.map(Me=>pe.has(Uo(Me.repositorio))?{...Me,probe:pe.get(Uo(Me.repositorio))}:Me))});K(()=>{if(s!==2||!X)return;let z=n.filter(pe=>pe.marcado&&!pe.ramas);z.length&&ne("ramas",async()=>{let pe=await Promise.all(z.map(async no=>{let _o=new URLSearchParams({repositorio:no.repositorio});return await N.get(`/graphs/wizard/${e}/branches?${_o}`,{timeoutMs:Ff})})),Me=new Map(pe.map(no=>[Uo(no.repositorio),no]));i(no=>no.map(_o=>{let nr=Me.get(Uo(_o.repositorio));return nr?{..._o,ramas:nr,rama:nr.ramas.includes(_o.rama)?_o.rama:nr.sugerida??""}:_o}))})},[s]);let Io=z=>{let pe=kt(z);return i(Me=>Me.map(no=>no.repositorio===z.repositorio?{...no,pedido_de:pe}:no)),ne(`vista:${z.repositorio}`,async()=>{let Me=await N.post(`/graphs/wizard/${e}/preview`,{repositorio:z.repositorio,rama:z.rama,perfil:z.perfil,excluir:No(z.excluir)},{timeoutMs:F_});i(no=>no.map(_o=>_o.repositorio===z.repositorio?{..._o,preview:Me,preview_de:pe}:_o))})};K(()=>{if(s!==3||!X||c)return;let z=kf(n);if(!z)return;let pe=setTimeout(()=>{Io(z)},wf);return()=>clearTimeout(pe)},[s,n,c]);let me=()=>ne("guardar",async()=>{await N.put(`/graphs/wizard/${e}`,Pf(n,Ea(g),T)),E(!0),d(z=>Math.max(z,4)),i(z=>z.map(pe=>({...pe,nuevo:!1,configurado:pe.configurado||pe.marcado}))),V({kind:"ok",title:"Configuración guardada",detail:T==="ahora"?"El constructor empieza en su próximo minuto.":`El constructor construye de ${o.ventana.desde} a ${o.ventana.hasta}.`}),A.reload()});K(()=>{s===5&&ne("contratos",async()=>{L(await N.post("/graphs/contracts/preview",{project:e}))})},[s]);let ee=()=>ne("guardar-contratos",async()=>{await N.put(`/graphs/wizard/${e}`,If(o.contratos,j)),V({kind:"ok",title:"Contratos guardados",detail:"El constructor rearma la capa en su próximo minuto."}),ae(z=>z.source.trim()||z.target.trim()?z:Yi(j)??z),d(z=>Math.max(z,5)),l(6)}),Le=()=>ne("consultar",async()=>{let z=await N.post("/graphs/query",{project:e,query:G.trim()});B(z.texto)}),Ue=()=>ne("camino",async()=>{let z=await N.post("/graphs/path",{project:e,source:re.source.trim(),target:re.target.trim()});M(z.texto)}),ze=()=>ne("terminar",async()=>{await N.put(`/graphs/wizard/${e}`,{paso:6}),r()}),ho=z=>z+1===5&&!I?6:z+1,Bo=z=>z-1===5&&!I?4:z-1,_r=()=>{let z=s===1?yf(n):s===2?xf(n):s===3?Ef(n):void 0;if(b(z),z)return;let pe=ho(s);d(Me=>Math.max(Me,pe)),l(pe)},mo=z=>{b(void 0),l(z)},yr=ka(g);return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="asistente-titulo">
    <div class="group/actions flex flex-wrap items-center gap-2 justify-between group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${D} level=${2} id="asistente-titulo">Configurar paso a paso<//>
      <${_} variant="ghost" size="sm" onClick=${r}>Cerrar el asistente<//>
    </div>
    <${zf} current=${s} reached=${p} skip=${I?[]:[5]} onOpen=${mo} />
    ${X?null:a`<p class="text-nota">
            <${Z} tone="warn" dot>Constructor apagado<//> El asistente le pregunta a GitLab a través del constructor: enciéndalo en <${Q} to="/grafos?pestana=constructor">Sistema → Grafos<//> para probar los repositorios, ver sus ramas y la vista previa.
          </p>`}
    ${f?a`<${P} ...${f} />`:null}

    ${s===1?a`<${jf} rows=${n} busy=${c==="probar"} builderOn=${X} onChange=${Ye} onProbe=${uo} />`:null}
    ${s===2?a`<${Of} rows=${n} loading=${c==="ramas"} onChange=${Ye} />`:null}
    ${s===3?a`<${qf}
            rows=${n}
            busy=${c?.startsWith("vista:")??!1}
            builderOn=${X}
            error=${null}
            onChange=${Ye}
            onPreview=${Io}
          />`:null}
    ${s===4?a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            <ul class="grid gap-1 p-0 list-none" aria-label="Lo que se guarda">
              ${n.filter(z=>z.marcado||z.configurado).map(z=>{let pe=Ee.find(Me=>Me.repo===z.nombre)?.ultima_construccion_ms;return a`<li key=${z.repositorio}>
                    <strong>${z.nombre}</strong>
                    ${z.marcado?a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota"> · rama ${z.rama} · perfil ${z.perfil} · ${Cf(No(z.excluir).length)}${z.preview?` · unos ${hr(z.preview.bytes_estimados)}`:""}</span>`:null}
                    <span class="block text-nota text-tenue">${Tf(z,xe.get(z.repositorio)).join(" · ")}</span>
                    ${z.marcado?a`<span class="block text-nota text-tenue">${Rf(pe,z.preview?.entran)}</span>`:null}
                  </li>`})}
            </ul>
            <div class="group/grid grid items-start gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(19rem,_100%),_1fr))]">
              <${k} id="asistente-revision" label="Cuándo se revisa" hint="Cada cierto tiempo, el constructor pregunta a GitLab y construye solo lo que cambió.">
                <${F}
                  id="asistente-revision"
                  value=${g.modo}
                  options=${Object.entries(xa).map(([z,pe])=>({value:z,label:pe}))}
                  onChange=${z=>x(pe=>({...pe,modo:z}))}
                  describedBy="asistente-revision-hint"
                />
              <//>
              ${g.modo==="periodica"?a`<${k} id="asistente-minutos" label="Cada cuántos minutos" hint="Vacío: los del constructor." error=${yr}>
                      <${q}
                        id="asistente-minutos"
                        type="number"
                        min="1"
                        max="1440"
                        value=${g.minutos}
                        onInput=${z=>x(pe=>({...pe,minutos:z}))}
                        invalid=${!!yr}
                        describedBy="asistente-minutos-hint"
                      />
                    <//>`:null}
              <${k}
                id="asistente-construir"
                label="Cuándo construir"
                hint="Con un repositorio que todavía no tiene grafo, esta noche por omisión: la primera construcción de uno grande puede tardar casi una hora."
              >
                <${F}
                  id="asistente-construir"
                  value=${T}
                  options=${[{value:"ahora",label:"Ahora"},{value:"esta_noche",label:`Esta noche (de ${o.ventana.desde} a ${o.ventana.hasta})`}]}
                  onChange=${z=>y(z==="esta_noche"?"esta_noche":"ahora")}
                  describedBy="asistente-construir-hint"
                />
              <//>
            </div>
            <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
              <${_} busy=${c==="guardar"} disabled=${!!yr} onClick=${me}>${w?"Guardar de nuevo":"Guardar y construir"}<//>
            </div>
            ${w?a`<${D} level=${3}>Avance<//>
                    ${A.data?a`<${jr} rows=${Ee} now=${Date.now()} showProject=${!1} empty="Todavía no hay grafos: el constructor los trae en su próximo minuto." />`:a`<${H} label="Cargando el avance" />`}`:null}
          </div>`:null}
    ${s===5?a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
              Las reglas automáticas unen los repositorios por las variables con la URL de cada servicio, las rutas del gateway y el proxy del
              front. Esto es lo que encuentran hoy, con lo último que leyó el constructor:
            </p>
            <${ln} preview=${U} loading=${c==="contratos"} now=${Date.now()} />
            ${t?a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} variant="ghost" size="sm" onClick=${t}>Editar las reglas en la pestaña Contratos<//></div>`:null}
            <${D} level=${3}>Contratos a mano<//>
            <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Lo que las reglas no ven, como una cola, un evento o una tabla que dos repositorios usan, se declara aquí, entre nodos que existen en los grafos.</p>
            ${ue.length?a`<${Nf} code=${e} repos=${ue} manuales=${j} onChange=${R} />`:a`<p class="text-nota">Los contratos a mano se declaran cuando los repositorios tienen su grafo: vuelva cuando termine la construcción.</p>`}
            <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
              <${_} busy=${c==="guardar-contratos"} onClick=${ee}>Guardar los contratos y seguir<//>
            </div>
          </div>`:null}
    ${s===6?a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            <${k} id="asistente-consulta" label="Una pregunta al grafo" hint="Nombres de clases, funciones o archivos del proyecto, como los usaría un agente.">
              <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
                <${q} id="asistente-consulta" value=${G} onInput=${S} placeholder=${se[0]?.nombre??""} describedBy="asistente-consulta-hint" />
                <${_} variant="secondary" busy=${c==="consultar"} disabled=${G.trim().length<2} onClick=${Le}>Consultar el grafo<//>
              </div>
            <//>
            ${C?a`<pre class="max-h-80 overflow-y-auto"><code>${C}</code></pre>`:null}
            ${ue.length>=2?a`<${k} id="asistente-desde" label="Un camino entre dos repositorios" hint="Ids exactos (repositorio::nodo) o nombres; cruza por los contratos.">
                      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
                        <${q} id="asistente-desde" value=${re.source} onInput=${z=>ae(pe=>({...pe,source:z}))} placeholder="desde" describedBy="asistente-desde-hint" />
                        <label class="sr-only" for="asistente-hacia">Hacia</label>
                        <${q} id="asistente-hacia" value=${re.target} onInput=${z=>ae(pe=>({...pe,target:z}))} placeholder="hacia" />
                        <${_} variant="secondary" busy=${c==="camino"} disabled=${!re.source.trim()||!re.target.trim()} onClick=${Ue}>Buscar el camino<//>
                      </div>
                    <//>
                    ${je?a`<pre class="max-h-80 overflow-y-auto"><code>${je}</code></pre>`:null}`:null}
            <p>En Claude Code, dentro de un repositorio del proyecto, el contexto de una tarea ya consulta este grafo (MCP kb-grafos):</p>
            <${to} id="asistente-comando" label="Comando" value=${Bf} />
            <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
              <${_} busy=${c==="terminar"} onClick=${ze}>Terminar<//>
            </div>
          </div>`:null}

    ${$?a`<p class="text-nota font-medium text-error animate-cae" role="alert">${$}</p>`:null}
    <div class="group/actions flex flex-wrap items-center gap-2 justify-between group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      ${s>1?a`<${_} variant="secondary" onClick=${()=>mo(Bo(s))}>Atrás<//>`:a`<span></span>`}
      ${s<=3||s===4&&w?a`<${_} onClick=${_r}>Siguiente<//>`:null}
    </div>
  </section>`}function Vf({code:e,graphs:o,onOpenContracts:r}){let[t,n]=v(!1),i=O(t?null:"/graphs/config"),l=O(t?null:`/graphs/wizard/${e}`).data?.paso??1,p=l>1&&l<zr.length?zr.find(b=>b.paso===l):void 0,d=o.data?.grafos.filter(b=>b.proyecto===e)??[];tr(Ar(o.data&&{...o.data,grafos:d},void 0),o.reload,15e3);let c=nn(o.reload),m=i.data?.proyectos[e],f=d.some(b=>b.activo&&b.repo!=="_contratos"),u=be(async b=>{await N.put(`/graphs/config/proyectos/${e}`,Fp(b.rows,m?.contratos,Ea(b.revision))),V({kind:"ok",title:"Configuración guardada",detail:"El constructor la toma en su próximo minuto."}),i.reload(),o.reload()});if(t)return a`<${Uf} code=${e} onClose=${()=>{n(!1),o.reload()}} onOpenContracts=${r} />`;let $=!d.some(b=>b.grafo);return a`<section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="proyecto-grafos">
      <div class="group/actions flex flex-wrap items-center gap-2 justify-between group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${D} level=${2} id="proyecto-grafos">Grafos del proyecto<//>
        <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${_} variant=${$||p?"primary":"secondary"} onClick=${()=>n(!0)}>Configurar paso a paso<//>
          ${f?a`<${_} variant="secondary" busy=${c.busyKey===`proyecto:${e}`} onClick=${()=>c.updateProject(e)}>Actualizar el proyecto<//>`:null}
        </div>
      </div>
      ${p?a`<p class="text-nota">
              El asistente quedó en el paso ${p.paso} de ${zr.length}, «${p.label}»: «Configurar paso a paso» sigue desde ahí.
            </p>`:null}
      ${o.error?a`<${P} ...${o.error} onRetry=${o.reload} />`:null}
      ${o.data?a`<${jr}
              rows=${d}
              now=${Date.now()}
              showProject=${!1}
              busyKey=${c.busyKey}
              onUpdate=${c.update}
              onRebuild=${c.rebuild}
              onRemove=${c.askRemove}
              empty="El proyecto todavía no tiene grafos ni repositorios activos."
            />`:a`<${H} label="Cargando los grafos" />`}
    </section>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="proyecto-grafos-config">
      <${D} level=${2} id="proyecto-grafos-config">Qué grafica el constructor<//>
      ${i.error?a`<${P} ...${i.error} onRetry=${i.reload} />`:null}
      ${i.data?m?.repos.length?a`<${bf}
                key=${JSON.stringify([m.repos,m.revision??null])}
                initial=${jp(m.repos)}
                initialRevision=${wa(m.revision)}
                interval=${i.data.constructor.intervaloMinutos}
                profiles=${i.data.contenido_perfiles}
                busy=${u.busy}
                error=${u.failure?.error??null}
                onSubmit=${u.submit}
              />`:a`<${Re} title="La ficha del proyecto no lista repositorios.">Agréguelos en la ficha para graficarlos.<//>`:i.loading?a`<${H} label="Cargando la configuración" />`:null}
    </section>
    ${c.dialog}`}var Xi=[{key:"ficha",label:"Ficha"},{key:"modulos",label:"Módulos"},{key:"documentos",label:"Documentos"},{key:"basedatos",label:"Base de datos"},{key:"historial",label:"Historial"},{key:"grafos",label:"Grafos"}],Ji={key:"contratos",label:"Contratos"},H_=30,Zi=200;function Hf({params:e}){let o=e.codigo??"",r=Qe.test(o),t=`/projects/${o}`,[n,i]=v("ficha"),s=Oe(),l=ve(s?.user.role??"","admin"),p=O(r?t:null),d=O(r&&n==="modulos"?`${t}/modules`:null),c=O(r&&n==="documentos"?`/documents?project=${o}&limit=${Zi}`:null),m=rn(r&&n==="historial"?`${t}/history`:null,H_),f=O(r&&l?"/graphs":null),u=l?f.data&&Dp(f.data.grafos,o)?[...Xi,Ji]:Xi:Xi.filter(h=>h.key!=="grafos");if(!r)return a`<${J} title="Proyecto">
      <${Re} title="No existe ese proyecto."><${Q} to="/proyectos">Volver a Proyectos<//><//>
    <//>`;let $=(h,y,T)=>h.error?a`<${P} ...${h.error} onRetry=${h.reload} />`:h.data?T(h.data):a`<${H} label=${y} />`,b=p.data,g=null;if(b&&n==="ficha"&&(g=a`<${lf} overview=${b} />`),n==="modulos"&&(g=a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        ${l?a`<${Q} to=${`/proyectos/${o}/modulos/nuevo`} variant="secondary">Nuevo módulo<//>`:null}
        <${Q} to=${Lo("/entradas/nueva",{proyecto:o})} variant="secondary">Nueva entrada<//>
      </div>
      ${$(d,"Cargando los módulos",h=>a`<${sf} modules=${h} />`)}`),n==="documentos"&&(g=a`${l?a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${Q} to=${Lo("/documentos/nuevo",{proyecto:o})} variant="secondary">Registrar documento<//></div>`:null}
      ${$(c,"Cargando los documentos",h=>a`<${Pa} documents=${h.documentos} empty="El proyecto todavía no tiene documentos." />
          ${h.total>Zi?a`<p class="text-suave text-nota group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
                  Se muestran ${Zi} de ${h.total}: <${Q} to=${Lo("/documentos",{proyecto:o})}>vea todos los del proyecto en Documentos<//>.
                </p>`:null}`)}`),n==="basedatos"&&(g=a`<${gf} code=${o} admin=${l} />`),n==="grafos"&&l){let h=u.includes(Ji)?()=>i("contratos"):void 0;g=a`<${Vf} code=${o} graphs=${f} onOpenContracts=${h} />`}n==="contratos"&&u.includes(Ji)&&(g=a`<${pf} code=${o} />`),n==="historial"&&(g=a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Los commits que tocaron la carpeta del proyecto, del más reciente al más antiguo. Lo que cambió cada uno se ve en su entrada.</p>
      ${$(m,"Cargando el historial",h=>a`<${Za} commits=${h.commits} />
          ${m.hasMore?a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} variant="secondary" busy=${m.busy} onClick=${()=>m.more()}>Ver más<//></div>`:null}`)}`);let x=b&&l?a`<${Q} to=${`/entradas/${b.ficha.id}?editar=campos`} variant="secondary">Editar la ficha<//>`:null;return a`<${J}
    title=${b?`${b.ficha.titulo} (${o})`:o}
    badges=${b?a`<${ko} value=${b.ficha.frontmatter.estado_proyecto} />`:null}
    mark=${b?a`<${Cr} code=${o} family=${String(b.ficha.frontmatter.familia??"")} size="lg" />`:void 0}
    actions=${x}
  >
    ${p.error?a`<${P} ...${p.error} onRetry=${p.reload} />`:null}
    ${b?a`<${vo} id="proyecto" label="Partes del proyecto" tabs=${u} current=${n} onChange=${i}>${g}<//>`:p.loading?a`<${H} label="Cargando el proyecto" />`:null}
  <//>`}function G_({project:e}){let o=Dr(e);return o?a`<${Z} tone="warn" dot>${o} por verificar<//>`:a`<${Z} tone="ok" dot>Al día<//>`}function K_({project:e}){let o=go(Po,r=>r.pinned.some(t=>t.codigo===e.codigo));return a`<button type="button" class="inline-flex items-center justify-center w-7 h-7 border-0 rounded-lg bg-transparent text-tenue hover:bg-hundido hover:text-tinta aria-pressed:text-accion aria-pressed:[&_path]:fill-accion-tenue" aria-pressed=${o?"true":"false"} aria-label=${`Fijar ${e.titulo} en el menú`} title=${o?"Quitar del menú":"Fijar en el menú"} onClick=${()=>Sl(e)}><${we} name="fijar" /></button>`}var Q_=[{key:"proyecto",label:"Proyecto",sort:e=>e.titulo,render:e=>a`<${Ke} to=${`/proyectos/${e.codigo}`} title=${e.titulo} id=${Vc(e)} mark=${a`<${Cr} code=${e.codigo} family=${e.familia} />`} />`},{key:"familia",label:"Familia",nowrap:!0,sort:e=>e.familia??"",render:e=>e.familia??"—"},{key:"modulos",label:"Módulos",numeric:!0,sort:e=>e.modulos??0,render:e=>e.modulos??"—"},{key:"documentos",label:"Documentos",numeric:!0,sort:e=>e.documentos??0,render:e=>e.documentos??"—"},{key:"estado",label:"Estado",nowrap:!0,sort:e=>Dr(e),render:e=>a`<${G_} project=${e} />`},{key:"actualizado",label:"Actualizado",nowrap:!0,sort:e=>e.actualizado??"",render:e=>Be(e.actualizado)},{key:"fijar",label:"Fijar",nowrap:!0,render:e=>a`<${K_} project=${e} />`}];function Gf({projects:e,empty:o}){return a`<${ce}
    caption="Proyectos"
    columns=${Q_}
    rows=${e}
    rowKey=${r=>r.codigo}
    pageSize=${25}
    start=${{key:"actualizado",down:!0}}
    empty=${o}
  />`}function W_(e,o){return e.length?o.text.trim()||o.familia?"Ningún proyecto de esta pestaña coincide con los filtros.":o.tab==="pendientes"?"Ningún proyecto tiene entradas por verificar.":"Todos los proyectos tienen entradas por verificar.":"Todavía no hay proyectos registrados."}function Kf(){let e=O("/projects"),[o,r]=Ro("proyectos",{tab:"todos",text:""}),t=e.data??[],n=zc(t),i=Hc(t,o),s=!!(o.familia||o.text);return a`<${J}
    help=${Fe("/proyectos")}
    title="Proyectos"
    description="Los proyectos de la base de conocimiento, con sus módulos, sus documentos y las entradas que falta verificar."
    actions=${a`<${Q} to="/proyectos/nuevo" variant="primary">Nuevo proyecto<//>`}
  >
    ${e.error?a`<${P} ...${e.error} onRetry=${e.reload} />`:null}
    ${e.data?a`<div class="group/tiles-vivas grid grid-cols-2 gap-2.5 overflow-visible border-linea border-0 rounded-none bg-transparent [grid-template-columns:repeat(auto-fill,_minmax(max(10rem,_25%),_1fr))] shadow-none @min-[40rem]:grid-cols-4 [&:has(>_:only-child)]:w-fit [&:has(>_:only-child)]:[grid-template-columns:minmax(12rem,_max-content)]">
              <${Ae} icon="proyectos" section="proyectos" label="Proyectos" value=${n.proyectos} />
              <${Ae} icon="caja" section="grafos" label="Módulos" value=${n.modulos} />
              <${Ae} icon="documentos" section="documentos" label="Documentos" value=${n.documentos} />
              <${Ae} icon="verificacion" section="verificacion" label="Por verificar" value=${n.pendientes} tone=${n.pendientes?"warn":"ok"} to="/verificacion" />
            </div>
            <div class="group/listing p-0 border rounded-xl border-linea/70 bg-superficie shadow-suave [&_[role=tabpanel]]:gap-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
              <${vo}
                id="proyectos"
                label="Proyectos según su verificación"
                tabs=${Uc(t)}
                current=${o.tab}
                onChange=${l=>r({...o,tab:l})}
              >
                <div class="group/listing-tools flex flex-wrap items-center gap-2 px-4 py-3">
                  <div class="flex items-center gap-2 h-8.5 w-full max-w-80 px-3 border rounded-full border-linea bg-superficie text-tenue shadow-suave transition-colors group-[&]/listing-tools:max-w-72 focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-accion hover:border-control">
                    <label class="sr-only" for="proyectos-filtro">Filtrar por nombre, código o familia</label>
                    <${we} name="buscar" />
                    <input
                      id="proyectos-filtro"
                      class="flex-1 min-w-0 border-0 outline-none bg-transparent text-tinta placeholder:text-tenue"
                      type="search"
                      value=${o.text}
                      onInput=${l=>r({...o,text:l.currentTarget.value})}
                      placeholder="Nombre, código o familia"
                      maxlength="120"
                      autocomplete="off"
                    />
                  </div>
                  <div>
                    <label class="sr-only" for="proyectos-familia">Todas las familias</label>
                    <${F}
                      id="proyectos-familia"
                      value=${o.familia??""}
                      onChange=${l=>r({...o,familia:l})}
                      options=${[{value:"",label:"Todas las familias"},...qa(t).map(l=>({value:l,label:l}))]}
                    />
                  </div>
                  <div>
                    <label class="sr-only" for="proyectos-area">Todas las áreas</label>
                    <${F} id="proyectos-area" value="" onChange=${()=>{}} options=${[{value:"",label:"Todas las áreas"},...pt.map(l=>({value:l,label:l}))]} disabled />
                  </div>
                  <div>
                    <label class="sr-only" for="proyectos-criticidad">Cualquier criticidad</label>
                    <${F} id="proyectos-criticidad" value="" onChange=${()=>{}} options=${[{value:"",label:"Cualquier criticidad"},...Ia.slice(1)]} disabled />
                  </div>
                  ${s?a`<${_} variant="ghost" size="sm" onClick=${()=>r({tab:o.tab,text:""})}>Quitar los filtros<//>`:null}
                </div>
                <${Gf} projects=${i} empty=${W_(t,o)} />
                <p class="px-4 py-2 border-t border-linea text-nota text-suave" aria-live="polite">Mostrando ${i.length} de ${W(t.length,"proyecto","proyectos")}</p>
              <//>
            </div>`:e.loading?a`<${H} label="Cargando los proyectos" />`:null}
  <//>`}function Qf({difference:e,canRefresh:o,busy:r,onRefresh:t}){return a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
    <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">El contenido de la entrada cambió desde la propuesta</p>
    <p class="mt-0.5 text-nota">
      ${Bu(e)} Aprobarla ahora fallaría:${" "}
      ${o?"actualícela sobre la versión actual y revise otra vez el cambio.":"pida a un revisor o a quien la hizo que la actualice."}
    </p>
    ${o?a`<div class="flex gap-2 mt-2.5"><${_} variant="secondary" busy=${r} onClick=${t}>Actualizar la propuesta<//></div>`:null}
  </div>`}var Y_={pendiente:{tone:"warn",label:"Pendiente"},aprobada:{tone:"ok",label:"Aprobada"},rechazada:{tone:"neutral",label:"Rechazada"}};function pn({value:e}){let o=typeof e=="string"?Y_[e]:void 0;return o?a`<${Z} tone=${o.tone} dot>${o.label}<//>`:String(e??"—")}function es(e,o){let r=pr(e.body).find(t=>t.title===o)?.content??"";return r&&r!=="_Pendiente._"?r:""}function os(e){return a`<span class="flex flex-wrap gap-x-2 gap-y-1">${e.map(o=>a`<span key=${o}><${De} id=${o} /></span>`)}</span>`}function X_({proposal:e}){let o=Du(e.body);if(!o)return a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">La propuesta no trae la entrada a crear: el servidor no podrá aplicarla.</p>`;let r=[{label:"Tipo",value:Ge(o.tipo)},{label:"Título",value:o.titulo},{label:"Origen",value:he("origen",e.frontmatter.origen_propuesto)},...o.estado?[{label:"Estado",value:he("estado",o.estado)}]:[],...o.modulo?[{label:"Módulo",value:a`<${De} id=${o.modulo} />`}]:[],...o.afecta?.length?[{label:"Afecta a",value:os(o.afecta)}]:[],...o.relacionados?.length?[{label:"Relacionados",value:os(o.relacionados)}]:[],...Object.entries(o.campos??{}).map(([t,n])=>({label:Ze(t),value:he(t,n)}))];return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none"><${fe} items=${r} /></div>
    ${Object.entries(o.secciones??{}).map(([t,n])=>a`<section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" key=${t}>
        <${D} level=${3}>${t}<//>
        ${vr({text:n})}
      </section>`)}
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Al aprobarla, la entrada se crea a nombre de quien la propuso, con verificación pendiente; el ID y las fechas se asignan en ese momento.</p>`}function J_({proposal:e,target:o}){let{frontmatter:r}=e,t=r.tipo_cambio;if(t==="crear")return a`<${X_} proposal=${e} />`;if(t==="reemplazar_cuerpo"){if(e.truncated)return a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">
        La propuesta supera el millón de caracteres y no se muestra aquí. Su archivo en el vault es <code class="wrap-anywhere">${e.ruta}</code>.
      </p>`;let n=Pu(e.body);if(n===void 0)return a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">La propuesta no trae el bloque con el contenido propuesto: el servidor no podrá aplicarla.</p>`;let i=a`<section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0"><${D} level=${3}>Cómo queda<//>${vr({text:n})}</section>`;return o&&!o.truncated?a`<${Wa} title="El contenido de la entrada, del actual al propuesto" diff=${Nu(o.body,n)} truncated=${!1} />${i}`:i}if(t==="renombrar"||t==="mover"){let n=t==="renombrar";return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${fe}
        items=${n?[...o?[{label:"Título actual",value:String(o.frontmatter.titulo??"—")}]:[],{label:"Título nuevo",value:String(r.nuevo_titulo??"—")}]:[...o?[{label:"Módulo actual",value:he("modulo",o.frontmatter.modulo)}]:[],{label:"Módulo de destino",value:typeof r.destino_modulo=="string"?a`<${De} id=${r.destino_modulo} />`:"—"}]}
      />
    </div>
    ${n?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">El archivo conserva su nombre, que empieza con el ID; el título anterior queda como alias.</p>`:null}`}if(t==="eliminar"){let n=o?.links.in??[];return a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">Al aprobarla, la entrada se borra del vault; si es un documento, también su archivo. El historial de git conserva los dos.</p>
      ${n.length?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">
                ${n.length===1?"Una entrada enlaza":`${n.length} entradas enlazan`} a esta: al eliminarla, sus enlaces quedan rotos. Una
                propuesta de archivar la retira sin romperlos.
              </p>
              <p>${os(n)}</p>`:null}`}if(t==="archivar")return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
        <${fe}
          items=${[...o?[{label:"Estado actual",value:he("estado",o.frontmatter.estado)}]:[],{label:"Estado nuevo",value:"archivado"}]}
        />
      </div>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
        Al aprobarla, la entrada sale de las búsquedas y de las listas por omisión; sigue en el vault, en el panel y en el historial, y «Volver a esta
        versión» la recupera.
      </p>`;if(t==="cambiar_campos"){let n=Iu(e.body);return n?a`<${en} rows=${Qa(n,o?.frontmatter)} caption="Cambios de campos propuestos" />
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Al aprobarla se aplican sobre la versión de la entrada de ese momento, con las mismas reglas que al editarla.</p>`:a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">La propuesta no trae los cambios de campos: el servidor no podrá aplicarla.</p>`}if(t==="retirar"||t==="reactivar"){let n=t==="retirar",i=r.reemplazo;return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
        <${fe}
          items=${[...o?[{label:"Estado actual",value:he("estado",o.frontmatter.estado)}]:[],{label:"Estado nuevo",value:n?"obsoleto":"vigente"},...n?[{label:"La reemplaza",value:typeof i=="string"?a`<${De} id=${i} />`:"Ninguna entrada"}]:[]]}
        />
      </div>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
        ${n?"Al aprobarla, la entrada sale de las búsquedas y de las listas; quien la pida por su ID lee cuál la reemplaza, y esa la nombra en «Reemplaza a».":"Al aprobarla, la entrada vuelve a las búsquedas y a las listas, y la que la reemplazaba deja de nombrarla."}
      </p>`}if(t==="marcar_restringida"){let n=r.cumplimiento_propuesto,i=s=>Array.isArray(s)&&s.length?$r.filter(l=>s.includes(l.name)).map(l=>l.label).join(", "):"Ninguna";return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${fe}
        items=${[...o?[{label:"Confidencialidad actual",value:he("confidencialidad",o.frontmatter.confidencialidad)}]:[],{label:"Confidencialidad nueva",value:he("confidencialidad",r.confidencialidad_propuesta)},...o&&Array.isArray(n)?[{label:"Banderas actuales",value:i(Ka(o.frontmatter).cumplimiento)}]:[],...Array.isArray(n)?[{label:"Banderas nuevas",value:i(n)}]:[]]}
      />
    </div>`}return a`<pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${es(e,"Cambio propuesto")||"—"}</pre>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Una propuesta de este tipo, de antes, no se aplica sola: aprobarla deja constancia de la decisión.</p>`}function Wf({proposal:e,target:o}){let{frontmatter:r}=e,t=es(e,"Resolución"),n=r.estado_propuesta==="pendiente",i=a`—`;return typeof r.entrada=="string"?i=a`<${De} id=${r.entrada} />`:r.tipo_cambio==="crear"&&(i=a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${n?"Se crea al aprobarla":"No se creó"}</span>`),a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${fe}
        items=${[{label:"Cambio",value:rr(r.tipo_cambio)},{label:"Estado",value:a`<${pn} value=${r.estado_propuesta} />`},{label:"Entrada",value:i},{label:"Solicitante",value:he("solicitante",r.solicitante)},{label:"Creada",value:he("creado",r.creado)},...r.revisado_por?[{label:"Revisada por",value:he("revisado_por",r.revisado_por)},{label:"Fecha de la revisión",value:he("fecha_revision",r.fecha_revision)}]:[]]}
      />
    </div>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="propuesta-motivo">
      <${D} level=${2} id="propuesta-motivo">Motivo<//>
      <pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${es(e,"Motivo")||"—"}</pre>
    </section>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="propuesta-cambio">
      <${D} level=${2} id="propuesta-cambio">Cambio propuesto<//>
      <${J_} proposal=${e} target=${n?o:void 0} />
    </section>
    ${t?a`<section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="propuesta-resolucion">
            <${D} level=${2} id="propuesta-resolucion">Resolución<//>
            <pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${t}</pre>
          </section>`:null}`}function Yf({draftKey:e,busy:o,warning:r,onDecide:t}){let[n,i]=ye(e,""),[s,l]=v(""),p=$e(),d=c=>{if(o)return;let m=Mu(n);l(m??""),m?p("revision-comentario"):t(c,n.trim())};return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="revision-titulo">
    <${D} level=${2} id="revision-titulo">Decisión<//>
    ${r?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">${r}</p>`:null}
    <${k} id="revision-comentario" label="Comentario" hint="Queda escrito en la propuesta, con su decisión." error=${s}>
      <${ie}
        id="revision-comentario"
        value=${n}
        onInput=${c=>{i(c),l("")}}
        rows=${3}
        maxLength=${Ha}
        invalid=${!!s}
        describedBy=${["revision-comentario-hint",s?"revision-comentario-error":""].filter(Boolean).join(" ")}
        required
      />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} busy=${o} onClick=${()=>d("aprobar")}>Aprobar<//>
      <${_} variant="danger" disabled=${o} onClick=${()=>d("rechazar")}>Rechazar<//>
    </div>
  </section>`}var Z_="El contenido de la entrada cambió desde la propuesta: actualícela antes de aprobarla.";function Xf({params:e}){let o=e.id??"",r=He.test(o),t=Oe(),n=O(r?`/proposals/${o}`:null),i=n.data,s=typeof i?.frontmatter.entrada=="string"?i.frontmatter.entrada:"",l=O(He.test(s)?`/entries/${s}`:null),[p,d]=v(null),c=te(async(y,T)=>{let w;try{w=await N.post(`/proposals/${o}/review`,{decision:y,comentario:T})}catch(E){throw E instanceof le&&E.code==="VERSION_CONFLICT"&&n.reload(),E}return V({kind:"ok",title:y==="aprobar"?"Propuesta aprobada":"Propuesta rechazada",detail:`Commit ${de(w.commit)}`}),n.reload(),l.reload(),!0}),m=te(async()=>{let y=await N.post(`/proposals/${o}/refresh`);V(y.sin_cambios?{kind:"ok",title:"La propuesta ya estaba al día"}:{kind:"ok",title:"Propuesta actualizada",detail:`Revise el cambio sobre la versión actual. Commit ${de(y.commit)}`}),n.reload(),l.reload()}),[f,u]=v(!1),$=async()=>{if(!p)return;let y=await c.run(p.decision,p.comment);d(null),y&&u(!0)};if(K(()=>{!f||!i||i.frontmatter.estado_propuesta==="pendiente"||(u(!1),document.getElementById(eo)?.focus())},[f,i]),!r)return a`<${J} title="Propuesta">
      <${Re} title="No existe esa propuesta."><${Q} to="/propuestas">Volver a Propuestas<//><//>
    <//>`;let b=n.loading&&!i?a`<${H} label="Cargando la propuesta" />`:null;if(i&&i.frontmatter.tipo!=="propuesta")b=a`<${Re} title=${`${o} no es una propuesta.`}><${Q} to=${`/entradas/${o}`}>Abrir la entrada<//><//>`;else if(i){let y=i.frontmatter.estado_propuesta==="pendiente",T=t?Ai(i.frontmatter,t.user.user):!1,w=y&&Ou(i),E=w?a`<${Qf}
          difference=${i.vigencia?.diferencia}
          canRefresh=${t?qu(i.frontmatter,t.user):!1}
          busy=${m.busy}
          onRefresh=${m.run}
        />`:null,j=null;y&&T?j=a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
        <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Requiere otro revisor</p>
        <p class="mt-0.5 text-nota">
          Usted hizo esta propuesta, y nadie aprueba ni rechaza las suyas. Debe revisarla otra persona con rol de revisor o de administrador, que entra a
          este panel con su propio token.
        </p>
      </div>`:y&&(j=a`<${Yf}
        draftKey=${`propuesta:${o}`}
        busy=${c.busy}
        warning=${w?Z_:void 0}
        onDecide=${(L,G)=>d({decision:L,comment:G})}
      />`);let R=l.error&&y?a`<${P} ...${l.error} onRetry=${l.reload} />`:null,U=l.error&&!y?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">La entrada ya no está en el vault.</p>`:null;b=a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota"><code>${i.id}</code></p>
      ${R}${U}${E}
      <${Wf} proposal=${i} target=${l.data} />
      ${j}`}let g=i?.frontmatter.tipo_cambio,x=p?.decision==="aprobar",h="La propuesta queda rechazada con su comentario; la entrada no cambia.";return x&&g==="crear"?h=`Se crea la entrada «${String(i?.frontmatter.titulo_propuesto??"")}» a nombre de quien la propuso, en el mismo commit, con su comentario.`:x&&g==="otro"?h="La propuesta queda aprobada con su comentario; una propuesta de este tipo, de antes, no cambia ninguna nota.":x&&(h=`Se aplica el cambio («${rr(g)}») sobre ${s||"la entrada"} en el mismo commit, con su comentario.`),a`<${J} title=${i?String(i.frontmatter.titulo??o):o}>
    ${n.error?a`<${P} ...${n.error} onRetry=${n.reload} />`:null}
    ${b}
    <${Te}
      id="revisar"
      open=${p!==null}
      title=${x?"¿Aprobar la propuesta?":"¿Rechazar la propuesta?"}
      description=${h}
      confirmLabel=${x?"Aprobar":"Rechazar"}
      tone=${x?"primary":"danger"}
      busy=${c.busy}
      onConfirm=${$}
      onCancel=${()=>d(null)}
    />
  <//>`}var ey=[{key:"propuesta",label:"Propuesta",render:e=>a`<${Ke} mark=${a`<${Co} type=${"propuesta"} />`} to=${`/propuestas/${e.id}`} title=${e.titulo} id=${e.id} />`},{key:"cambio",label:"Cambio",nowrap:!0,render:e=>rr(e.tipo_cambio)},{key:"entrada",label:"Entrada",nowrap:!0,render:e=>e.entrada?a`<${De} id=${e.entrada} />`:e.titulo_propuesto?a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.titulo_propuesto}</span>`:"—"},{key:"verificacion",label:"Verificación de la entrada",nowrap:!0,render:e=>e.verificacion_entrada?a`<${To} value=${e.verificacion_entrada} />`:"—"},{key:"solicitante",label:"Solicitante",nowrap:!0,render:e=>{let o=so(e.solicitante);return o?a`<${De} id=${o} />`:"—"}},{key:"estado",label:"Estado",nowrap:!0,render:e=>a`<${pn} value=${e.estado_propuesta} />`},{key:"actualizado",label:"Actualizada",nowrap:!0,render:e=>Be(e.actualizado)}];function Jf({proposals:e}){return a`<${ce}
    caption="Propuestas"
    columns=${ey}
    rows=${e}
    rowKey=${o=>o.id}
    empty="No hay propuestas con esos filtros."
  />`}var cn=50,oy=[{value:"pendiente",label:"Pendientes"},{value:"aprobada",label:"Aprobadas"},{value:"rechazada",label:"Rechazadas"},{value:"",label:"Todas"}];function ry(e,o){let r=new URLSearchParams({limit:String(cn)});return o&&r.set("cursor",String(o)),e.estado&&r.set("estado",e.estado),e.proyecto&&r.set("project",e.proyecto),`/proposals?${r}`}function Zf(){let[e,o]=Ro("propuestas",{filters:{estado:"pendiente",proyecto:""},offset:0}),{filters:r}=e,t=O("/projects"),n=O(ry(r,e.offset));Do(n.data?.total,e.offset,cn,s=>o({filters:r,offset:s}));let i=s=>o({filters:s,offset:0});return a`<${J}
    help=${Fe("/propuestas")} title="Propuestas">
    <div class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="group" aria-label="Filtrar las propuestas">
      <${k} id="propuestas-estado" label="Estado">
        <${F} id="propuestas-estado" value=${r.estado} onChange=${s=>i({...r,estado:s})} options=${oy} />
      <//>
      <${k} id="propuestas-proyecto" label="Proyecto">
        <${F}
          id="propuestas-proyecto"
          value=${r.proyecto}
          onChange=${s=>i({...r,proyecto:s})}
          options=${$o(t.data,"Todos")}
        />
      <//>
    </div>
    ${t.error?a`<${P} ...${t.error} onRetry=${t.reload} />`:null}
    ${n.error?a`<${P} ...${n.error} onRetry=${n.reload} />`:null}
    ${n.data?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${W(n.data.total,"propuesta","propuestas")}</p>
            <${Jf} proposals=${n.data.propuestas} />
            ${n.data.total>cn?a`<${po}
                    offset=${e.offset}
                    limit=${cn}
                    total=${n.data.total}
                    busy=${n.loading}
                    onChange=${s=>o({filters:r,offset:s})}
                  />`:null}`:n.loading?a`<${H} label="Cargando las propuestas" />`:null}
  <//>`}var rg=[{applies:"caliente",title:"Se aplican al guardar",detail:"El servidor las usa apenas se guardan, sin reiniciar."},{applies:"reinicio",title:"Se aplican al reiniciar",detail:"Quedan pendientes hasta «Reiniciar». Si el servidor no arranca con ellas, su supervisor vuelve a la configuración anterior y lo arranca con esa."},{applies:"instalacion",title:"Solo en la instalación",detail:"Se muestran y no se cambian desde el panel: cambiarlas equivale a tomar el servidor o a dejar a todos afuera."}],ty={archivo:"kb.config.json",omision:"Por omisión",entorno:"Variable de entorno"};function tg(e){return ty[e]??e}function rs(e){return e==null?"—":Array.isArray(e)?e.length?e.join(", "):"—":typeof e=="boolean"?e?"Sí":"No":String(e)}function ag(e){return e.aplica!=="instalacion"&&e.origen!=="entorno"}function ng(e){return e.valor===null||e.valor===void 0?"":Array.isArray(e.valor)?e.valor.join(`
`):String(e.valor)}function ig(e,o){let r=o.trim();if(!r)return{error:"Escriba un valor, o use «Volver al valor por omisión»."};switch(e){case"numero":return/^\d+$/.test(r)?{value:Number(r)}:{error:"Debe ser un número entero, sin puntos ni espacios."};case"decimal":{let t=Number(r.replace(",","."));return Number.isFinite(t)?{value:t}:{error:"Debe ser un número, como 0.2."}}case"lista":return{value:r.split(/[\n,]+/).map(t=>t.trim()).filter(Boolean)};case"booleano":return/^(si|sí|true)$/i.test(r)?{value:!0}:/^(no|false)$/i.test(r)?{value:!1}:{error:"Escriba sí o no."};case"fecha":return/^\d{4}-\d{2}-\d{2}$/.test(r)?{value:r}:{error:"Una fecha AAAA-MM-DD."};default:return{value:r}}}function sg(e,o=Date.now()){return Math.floor((Date.parse(e)-o)/864e5)}var eg=64*1024;function lg(e){if(/PRIVATE KEY-----/.test(e))return"El archivo trae una clave privada: elija solo el certificado.";if(!e.includes("-----BEGIN CERTIFICATE-----"))return"No es un certificado en PEM: debe empezar con -----BEGIN CERTIFICATE-----.";if(e.length>eg)return`Supera ${eg/1024} KB: elija solo el certificado con su cadena.`}var ay={pedido:"Pedido",caida:"Caída",configuracion_revertida:"Configuración revertida"};function dg(e){return ay[e]??e}var ts=[{name:"db",label:"Contraseña de la base de cuentas",hint:"La del usuario de MySQL de las cuentas (la que hoy va en KB_DB_PASSWORD). El servidor se reinicia con ella."},{name:"respaldo",label:"Clave del respaldo",hint:"De 20 caracteres o más, con la que se cifra cada respaldo (KB_RESPALDO_CLAVE). Guárdela también fuera del servidor, y la anterior mientras haya respaldos hechos con ella: sin su clave, un respaldo no se abre."}],un=500,og=20;function pg(e,o){if(!e.trim())return"Escriba el valor nuevo.";if(e.length>un)return`Supera ${un} caracteres.`;if(o==="respaldo"&&[...e.normalize("NFC")].length<og)return`La clave del respaldo lleva ${og} caracteres o más.`}async function cg(e,o={}){let r=o.intervalMs??2e3,t=o.timeoutMs??18e4,n=o.settleMs??5e3,i=o.sleep??(d=>new Promise(c=>setTimeout(c,d))),s=o.now??(()=>Date.now()),l=s(),p=!1;for(;s()-l<t;){await i(r);try{if(await e(),p||s()-l>=n)return!0}catch{p=!0}}return!1}function ny(e,o){let r=sg(e.vence,o),t=Ne(e.vence);return r<0?`Venció el ${t}`:`${t} (${r===0?"hoy":`en ${r} día(s)`})`}function ug({current:e,next:o,file:r,error:t,busy:n,now:i,onFile:s,onSubmit:l}){let p=c=>{c.preventDefault(),!n&&r&&l()};if(!e)return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="config-certificado">
      <${D} level=${2} id="config-certificado">Certificado TLS<//>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">El servidor no usa TLS: el certificado se configura al instalarlo (guía 1).</p>
    </section>`;let d=[{label:"Vence",value:ny(e,i)},{label:"Emitido para",value:e.sujeto},...o?[{label:"Al reiniciar",value:`Toma el certificado nuevo, que vence el ${Ne(o.vence)}`}]:[]];return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="config-certificado">
    <${D} level=${2} id="config-certificado">Certificado TLS<//>
    <${fe} items=${d} />
    <form class="group/stack grid gap-4 max-w-3xl @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${p} noValidate>
      <${qo}
        id="config-certificado-archivo"
        label="Certificado nuevo"
        file=${r}
        onChange=${s}
        accept=".pem,.crt,.cer"
        hint="El que entrega TI para la clave privada instalada, en PEM y con su cadena. La clave privada no se envía: queda en la máquina del servidor."
        error=${t}
        disabled=${n}
      />
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${_} type="submit" variant="secondary" busy=${n} disabled=${!r}>Cambiar el certificado<//>
      </div>
    </form>
  </section>`}function iy({item:e,draft:o,error:r,busy:t,withoutPassword:n,onDraft:i,onSave:s,onDefault:l,onCancel:p}){let d=`config-${e.clave.replaceAll(".","-")}`,c=b=>{b.preventDefault(),t||s()},m=[`${d}-hint`,r?`${d}-error`:""].filter(Boolean).join(" "),f=e.tipo==="lista"?`${e.ayuda} Una por línea.`:e.ayuda,u=e.tipo==="numero"?"number":e.tipo==="fecha"?"date":"text",$=e.clave==="auth.personalTokensUntil"&&n!==void 0?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
          ${n===0?"Todas las personas activas tienen contraseña: desde esa fecha entran con OAuth.":`${n} persona(s) activa(s) no tienen contraseña: desde esa fecha no entran hasta tenerla (el administrador les da una temporal o un enlace).`}
        </p>`:null;return a`<form class="group/stack grid gap-4 max-w-3xl @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${c} noValidate aria-label=${`Cambiar ${e.clave}`}>
    ${$}
    <${k} id=${d} label=${`Valor nuevo de ${e.clave}`} hint=${f} error=${r}>
      ${e.tipo==="lista"?a`<${ie} id=${d} value=${o} onInput=${i} rows=${4} code invalid=${!!r} describedBy=${m} autofocus />`:a`<${q} id=${d} type=${u} value=${o} onInput=${i} invalid=${!!r} describedBy=${m} autofocus />`}
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${t}>Guardar<//>
      ${e.origen==="archivo"?a`<${_} variant="secondary" disabled=${t} onClick=${l}>Volver al valor por omisión<//>`:null}
      <${_} variant="ghost" disabled=${t} onClick=${p}>Cancelar<//>
    </div>
  </form>`}function mg({view:e,editing:o,draft:r,error:t,busy:n,onEdit:i,onDraft:s,onSave:l,onDefault:p,onCancel:d}){return a`${e.problema?a`<div class="group/banner-error px-3.5 py-2.5 rounded-lg bg-error-tenue" role="alert">
          <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">kb.config.json no pasa sus propias reglas</p>
          <p class="mt-0.5 text-nota">${e.problema}. Se muestran los valores con que corre el servidor; corrija el archivo en su máquina.</p>
        </div>`:null}
  ${rg.map(c=>{let m=e.claves.filter(u=>u.aplica===c.applies),f=`config-grupo-${c.applies}`;return a`<section key=${c.applies} class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby=${f}>
      <${D} level=${2} id=${f}>${c.title}<//>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${c.detail}</p>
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
            ${m.map(u=>a`<tr key=${u.clave}>
                  <td>
                    <code>${u.clave}</code>
                    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${u.ayuda}</p>
                  </td>
                  <td>
                    ${rs(u.valor)}
                    ${u.en_uso!==void 0?a`<p><${Z} tone="warn" dot>Pendiente de reinicio<//> <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">en uso: ${rs(u.en_uso)}</span></p>`:null}
                  </td>
                  <td class="whitespace-nowrap">${tg(u.origen)}</td>
                  <td class="whitespace-nowrap">
                    ${ag(u)&&o!==u.clave?a`<${_} variant="secondary" size="sm" disabled=${n} onClick=${()=>i(u.clave)}>Cambiar<//>`:null}
                  </td>
                </tr>
                ${o===u.clave?a`<tr key=${`${u.clave}-form`}>
                        <td colspan="4">
                          <${iy}
                            item=${u}
                            draft=${r}
                            error=${t}
                            busy=${n}
                            withoutPassword=${e.sin_contrasena}
                            onDraft=${s}
                            onSave=${l}
                            onDefault=${p}
                            onCancel=${d}
                          />
                        </td>
                      </tr>`:null}`)}
          </tbody>
        </table>
      </div>
    </section>`})}`}function fg({field:e,value:o,error:r,busy:t,disabled:n,onInput:i,onSubmit:s}){let l=`secreto-${e.name}`;return a`<form class="grid gap-4 max-w-3xl pt-4 border-t border-linea @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${d=>{d.preventDefault(),!t&&!n&&s()}} noValidate>
    <${k} id=${l} label=${e.label} hint=${e.hint} error=${r}>
      <${q}
        id=${l}
        type="password"
        value=${o}
        onInput=${i}
        maxLength=${un}
        autocomplete="new-password"
        invalid=${!!r}
        describedBy=${[`${l}-hint`,r?`${l}-error`:""].filter(Boolean).join(" ")}
        disabled=${n}
      />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" variant="secondary" busy=${t} disabled=${n}>Reemplazar y reiniciar<//>
    </div>
  </form>`}function sy(e){if(!e)return"—";if(e.problema!==void 0)return`kb-mcp ${e.kb_mcp}, sin commit que mostrar (${e.problema})`;let o=e.rama?`rama ${e.rama}`:"sin rama",r=e.sin_confirmar?`; ${e.sin_confirmar} archivo(s) sin confirmar en su carpeta`:"";return`kb-mcp ${e.kb_mcp}, commit ${de(e.commit??"")} (${o})${r}`}function gg({view:e}){let o=[{label:"En marcha desde",value:e.desde?Y(e.desde):"—"},{label:"Código",value:sy(e.codigo)},{label:"Proceso",value:String(e.pid)},{label:"Memoria",value:`${e.memoria_mb} MB`},{label:"Supervisor",value:e.supervisado?`Sí${e.supervisor_desde?`, desde ${Y(e.supervisor_desde)}`:""}: si el servidor se cae, lo vuelve a arrancar`:"No: este servidor se lanzó a mano"}];return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none"><${fe} items=${o} /></div>
    <section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="servidor-reinicios">
      <${D} level=${2} id="servidor-reinicios">Reinicios de los últimos 7 días<//>
      ${e.reinicios.length?a`<div class="relative overflow-x-auto border rounded-xl border-linea/70 [background:linear-gradient(to_right,_var(--superficie)_30%,_transparent)_left_/_2.5rem_100%_no-repeat_local,_linear-gradient(to_left,_var(--superficie)_30%,_transparent)_right_/_2.5rem_100%_no-repeat_local,_radial-gradient(farthest-side_at_0_50%,_var(--tinta),_transparent)_left_/_0.7rem_100%_no-repeat_scroll,_radial-gradient(farthest-side_at_100%_50%,_var(--tinta),_transparent)_right_/_0.7rem_100%_no-repeat_scroll,_var(--superficie)] shadow-suave group-[&]/listing:border-0 group-[&]/listing:border-t group-[&]/listing:rounded-none group-[&]/listing:border-linea supports-[color:color-mix(in_lab,_red,_red)]:[background:linear-gradient(to_right,_var(--superficie)_30%,_transparent)_left_/_2.5rem_100%_no-repeat_local,_linear-gradient(to_left,_var(--superficie)_30%,_transparent)_right_/_2.5rem_100%_no-repeat_local,_radial-gradient(farthest-side_at_0_50%,_color-mix(in_srgb,_var(--tinta)_20%,_transparent),_transparent)_left_/_0.7rem_100%_no-repeat_scroll,_radial-gradient(farthest-side_at_100%_50%,_color-mix(in_srgb,_var(--tinta)_20%,_transparent),_transparent)_right_/_0.7rem_100%_no-repeat_scroll,_var(--superficie)] group-[&]/listing:shadow-none group-[[aria-busy=true]]/results:[cursor:progress] group-[[aria-busy=true]]/results:opacity-60">
              <table class="group/table w-full border-collapse [&_td]:h-11 [&_th]:px-2.5 [&_th]:first:pl-3.5 [&_th]:last:pr-3.5 [&_td]:px-2.5 [&_td]:first:pl-3.5 [&_td]:last:pr-3.5 [&_th]:py-2 [&_td]:py-1.5 [&_th]:border-b [&_th]:border-linea [&_td]:border-b [&_td]:border-linea [&_tbody_tr:last-child_td]:border-b-0 [&_th]:bg-hundido [&_tbody_tr]:hover:bg-accion-tenue/55 [&_th]:text-left [&_td]:text-left [&_th]:text-nota [&_th]:font-semibold [&_th]:whitespace-nowrap [&_th]:text-suave [&_th]:align-middle [&_td]:align-middle [&_tbody_tr]:transition-colors">
                <thead>
                  <tr>
                    <th scope="col">Cuándo</th>
                    <th scope="col">Causa</th>
                    <th scope="col">Detalle</th>
                  </tr>
                </thead>
                <tbody>
                  ${[...e.reinicios].reverse().map((r,t)=>a`<tr key=${t}>
                      <td class="whitespace-nowrap">${Y(r.en)}</td>
                      <td class="whitespace-nowrap">${dg(r.causa)}</td>
                      <td>${r.detalle??"—"}</td>
                    </tr>`)}
                </tbody>
              </table>
            </div>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.supervisado?"Ninguno.":"Sin supervisor no se anotan."}</p>`}
    </section>
    <section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="servidor-registro">
      <${D} level=${2} id="servidor-registro">Últimas líneas del registro<//>
      ${e.registro.length?a`<pre class="max-h-80 m-0 p-3.5 wrap-anywhere overflow-y-auto border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap" tabindex="0">${e.registro.join(`
`)}</pre>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.supervisado?"Todavía no hay líneas.":"Sin supervisor, el registro es la consola donde se lanzó."}</p>`}
    </section>`}function bg({report:e,syncing:o,reloading:r,onSync:t,onReload:n,disabled:i=!1}){return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="servidor-vault">
    <${D} level=${2} id="servidor-vault">Vault<//>
    <${fe}
      items=${[{label:"Carpeta del vault",value:a`<code class="wrap-anywhere">${e.vault_dir}</code>`},{label:"Commit servido",value:a`<code class="wrap-anywhere">${e.served_commit}</code>`},...e.codigo?[{label:"Carpeta del código",value:a`<code class="wrap-anywhere">${e.codigo.carpeta}</code>`}]:[],{label:"Última revisión de ediciones",value:Y(e.ultima_sincronizacion)}]}
    />
    <div class="grid items-center gap-x-3 gap-y-2 text-nota [grid-template-columns:max-content_minmax(0,_1fr)]">
      <${_} variant="secondary" busy=${o} disabled=${i||r} onClick=${t}>Sincronizar<//>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Confirma ya las ediciones hechas en el servidor (Obsidian), sin esperar el período de calma.</p>
      <${_} variant="secondary" busy=${r} disabled=${i||o} onClick=${n}>Recargar<//>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Vuelve a leer todos los archivos del vault, como al reiniciar el servidor.</p>
    </div>
  </section>`}var $g=5e3;function vg(e){let o=`conserva los ${e.conservar} más nuevos`;return e.hora?`Todos los días a las ${e.hora}; ${o}`:`Sin programar: el servidor no respalda solo (${o})`}function hg(e,o){let r={};e.trim()&&!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(e.trim())&&(r.hora="Una hora HH:MM, como 13:00.");let t=Number(o);return(!/^\d+$/.test(o.trim())||t<1||t>365)&&(r.conservar="Un número de 1 a 365."),r}function _g(e,o){return{hora:e.trim()||null,conservar:Number(o)}}function as(e){return e.resultado==="fallo"?`Falló: ${e.motivo??"sin motivo"}`:e.avisos?.length?`Correcto, con avisos: ${e.avisos.join("; ")}`:"Correcto"}function yg(e){if(!e)return"Sin probar";if(e.resultado==="fallo")return`Falló el ${Y(e.en)}: ${e.problemas.join("; ")}`;let o=e.hallazgos?.length?`; el vault trae ${e.hallazgos.join(", ")} (como en Salud)`:"",r=e.avisos?.length?`; ${e.avisos.join("; ")}`:"";return`Correcta el ${Y(e.en)}: ${e.notas??0} notas, ${e.commits??0} commits${o}${r}`}function xg(e){return e.clave_cargada&&!e.clave_corta&&!e.en_curso}function wg(e){return e.clave_cargada?e.clave_corta?"La clave es demasiado corta: no se respalda":"Siempre, con la clave del respaldo":"Falta la clave: no se respalda"}function kg(e){return e.tamano===void 0?"—":lo(e.tamano)}function Eg(e,o){return o.resultado==="ok"&&e.clave_cargada&&!e.en_curso}function Sg({view:e,hour:o,kept:r,errors:t,busy:n,onHour:i,onKept:s,onSchedule:l,onStart:p,onTest:d}){let c=e.respaldos[0],m=e.en_curso,f=g=>{g.preventDefault(),n.schedule||l()},u=[{label:"Último respaldo",value:c?`${Y(c.en)}: ${as(c)}`:"Ninguno todavía"},{label:"Programación",value:vg(e.programacion)},{label:"Carpeta",value:e.destino},{label:"Cifrado",value:wg(e)},{label:"Huella de descifrar.mjs (sha256)",value:a`<code class="wrap-anywhere">${e.descifrador_sha256}</code>`}],$="respaldo-hora",b="respaldo-conservar";return a`${e.clave_cargada?null:a`<div class="group/banner-error px-3.5 py-2.5 rounded-lg bg-error-tenue" role="alert">
          <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Falta la clave del respaldo</p>
          <p class="mt-0.5 text-nota">
            El respaldo va siempre cifrado: sin la clave no se respalda. Cárguela en la pestaña «Estado», en «Secretos de arranque»; el servidor se
            reinicia con ella. Guárdela también fuera del servidor: sin ella, un respaldo no se abre.
          </p>
        </div>`}
    ${e.clave_corta?a`<div class="group/banner-error px-3.5 py-2.5 rounded-lg bg-error-tenue" role="alert">
            <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">La clave del respaldo es demasiado corta</p>
            <p class="mt-0.5 text-nota">
              Con menos de 20 caracteres no se respalda. Cámbiela en la pestaña «Estado», en «Secretos de arranque», y conserve la anterior: abre los
              respaldos ya hechos.
            </p>
          </div>`:null}
    ${e.aviso_destino?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">${e.aviso_destino}</p>`:null}
    ${m?a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status">
            <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">${m.tipo==="respaldo"?"Respaldando":"Probando la restauración"}</p>
            <p class="mt-0.5 text-nota">Desde ${Y(m.desde)}. La página se actualiza sola.</p>
          </div>`:null}
    <div class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${fe} items=${u} />
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
        Guarde la huella junto con la clave, fuera de este servidor. Antes de usar el <code>descifrar.mjs</code> de un respaldo en otra máquina, compare
        su huella con esta: si no coincide, no lo ejecute.
      </p>
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${_} busy=${n.start||m?.tipo==="respaldo"} disabled=${!xg(e)} onClick=${p}>Respaldar ahora<//>
      </div>
    </div>
    <section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="respaldo-programacion">
      <${D} level=${2} id="respaldo-programacion">Programación<//>
      <form class="grid gap-4 max-w-3xl @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${f} noValidate>
        <${k} id=${$} label="Hora del respaldo diario" hint="La del servidor. Vacía, el servidor no respalda solo." error=${t.hora}>
          <${q}
            id=${$}
            type="time"
            value=${o}
            onInput=${i}
            invalid=${!!t.hora}
            describedBy=${[`${$}-hint`,t.hora?`${$}-error`:""].filter(Boolean).join(" ")}
          />
        <//>
        <${k} id=${b} label="Respaldos a conservar" hint="De 1 a 365; los más viejos se borran." error=${t.conservar}>
          <${q}
            id=${b}
            type="number"
            min="1"
            max="365"
            value=${r}
            onInput=${s}
            invalid=${!!t.conservar}
            describedBy=${[`${b}-hint`,t.conservar?`${b}-error`:""].filter(Boolean).join(" ")}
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
      ${e.respaldos.length?a`<div class="relative overflow-x-auto border rounded-xl border-linea/70 [background:linear-gradient(to_right,_var(--superficie)_30%,_transparent)_left_/_2.5rem_100%_no-repeat_local,_linear-gradient(to_left,_var(--superficie)_30%,_transparent)_right_/_2.5rem_100%_no-repeat_local,_radial-gradient(farthest-side_at_0_50%,_var(--tinta),_transparent)_left_/_0.7rem_100%_no-repeat_scroll,_radial-gradient(farthest-side_at_100%_50%,_var(--tinta),_transparent)_right_/_0.7rem_100%_no-repeat_scroll,_var(--superficie)] shadow-suave group-[&]/listing:border-0 group-[&]/listing:border-t group-[&]/listing:rounded-none group-[&]/listing:border-linea supports-[color:color-mix(in_lab,_red,_red)]:[background:linear-gradient(to_right,_var(--superficie)_30%,_transparent)_left_/_2.5rem_100%_no-repeat_local,_linear-gradient(to_left,_var(--superficie)_30%,_transparent)_right_/_2.5rem_100%_no-repeat_local,_radial-gradient(farthest-side_at_0_50%,_color-mix(in_srgb,_var(--tinta)_20%,_transparent),_transparent)_left_/_0.7rem_100%_no-repeat_scroll,_radial-gradient(farthest-side_at_100%_50%,_color-mix(in_srgb,_var(--tinta)_20%,_transparent),_transparent)_right_/_0.7rem_100%_no-repeat_scroll,_var(--superficie)] group-[&]/listing:shadow-none group-[[aria-busy=true]]/results:[cursor:progress] group-[[aria-busy=true]]/results:opacity-60">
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
                  ${e.respaldos.map(g=>a`<tr key=${g.id}>
                      <td class="whitespace-nowrap">${Y(g.en)}<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${g.origen==="programado"?"Programado":`Pedido por ${g.por}`}</p></td>
                      <td>
                        <${Z} tone=${g.resultado==="ok"?"ok":"danger"} dot>${g.resultado==="ok"?"Correcto":"Falló"}<//>
                        ${g.resultado==="ok"&&!g.avisos?.length?null:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${as(g)}</p>`}
                      </td>
                      <td class="whitespace-nowrap">${kg(g)}</td>
                      <td class="whitespace-nowrap">${g.duracion_s} s</td>
                      <td>${yg(g.prueba)}</td>
                      <td class="whitespace-nowrap">
                        ${g.resultado==="ok"?a`<${_}
                                variant="secondary"
                                size="sm"
                                busy=${m?.tipo==="prueba"&&m.id===g.id}
                                disabled=${!Eg(e,g)||n.test}
                                onClick=${()=>d(g.id)}
                                >Probar la restauración<//
                              >`:null}
                      </td>
                    </tr>`)}
                </tbody>
              </table>
            </div>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Todavía no hay respaldos hechos por el servidor.</p>`}
    </section>`}function Cg(){let e=O("/backups"),o=e.data,[r,t]=v(null),[n,i]=v(null),[s,l]=v({});tr(!!o?.en_curso,e.reload,$g);let p=r??o?.programacion.hora??"",d=n??String(o?.programacion.conservar??""),c=te(async()=>{await N.post("/backups"),V({kind:"ok",title:"Respaldo en curso",detail:"Aparece en la lista cuando termina."}),e.reload()}),m=te(async g=>{await N.post(`/backups/${encodeURIComponent(g)}/test`),V({kind:"ok",title:"Prueba de restauración en curso",detail:"El resultado aparece en la fila del respaldo."}),e.reload()}),f=be(async()=>{await N.put("/backups/schedule",_g(p,d)),t(null),i(null),V({kind:"ok",title:"Programación guardada",detail:"El servidor la usa desde ahora."}),e.reload()}),u=()=>{let g=hg(p,d);l(g),!g.hora&&!g.conservar&&f.submit()},$=f.failure,b={hora:s.hora??$?.fields["backup.time"],conservar:s.conservar??$?.fields["backup.keep"]??($&&!$.fields["backup.time"]?$.error.detail:void 0)};return e.error&&!o?a`<${P} ...${e.error} onRetry=${e.reload} />`:o?a`<${Sg}
    view=${o}
    hour=${p}
    kept=${d}
    errors=${b}
    busy=${{start:c.busy,schedule:f.busy,test:m.busy}}
    onHour=${g=>{t(g),l(x=>({...x,hora:void 0}))}}
    onKept=${g=>{i(g),l(x=>({...x,conservar:void 0}))}}
    onSchedule=${u}
    onStart=${()=>{c.run()}}
    onTest=${g=>{m.run(g)}}
  />`:a`<${H} label="Cargando los respaldos" />`}var ly=[{key:"estado",label:"Estado"},{key:"configuracion",label:"Configuración"},{key:"respaldo",label:"Respaldo"}];function Tg(){let[e,o]=v("estado"),r=O("/server"),t=O(e==="configuracion"?"/server/config":null),n=O(e==="estado"?"/status":null),i=La(n.reload),s=r.data,[l,p]=v(null),[d,c]=v(!1),[m,f]=v({}),[u,$]=v({}),[b,g]=v(null),[x,h]=v(""),[y,T]=v(void 0),[w,E]=v(null),[j,R]=v(void 0),U=async()=>{c(!0);let ee=await cg(()=>N.get("/me"));c(!1),V(ee?{kind:"ok",title:"El servidor volvió",detail:"Arrancó otra vez, con el constructor de grafos."}:{kind:"error",title:"El servidor no volvió en 3 minutos",detail:"Mire las últimas líneas del registro en esta página cuando responda, o servidor.log en la máquina."}),r.reload(),t.reload()},L=te(async()=>{await N.post("/server/restart"),U()}),G=te(async ee=>{await N.put(`/server/secrets/${ee}`,{valor:m[ee]??""}),f(Le=>({...Le,[ee]:""})),U()}),S=be(async(ee,Le)=>{let Ue=await N.put("/server/config",{cambios:{[ee]:Le}});return g(null),V(Ue.aplicadas.length?{kind:"ok",title:"Configuración guardada",detail:`${ee}: el servidor ya la usa.`}:{kind:"ok",title:"Configuración guardada",detail:`${ee}: se aplica al reiniciar el servidor.`}),t.reload(),Ue}),C=be(async ee=>{let Le=await N.put("/server/config/certificate",{certificado:ee});return E(null),V({kind:"ok",title:"Certificado guardado",detail:`Vence el ${Ne(Le.vence)}; el servidor lo toma al reiniciar.`}),t.reload(),Le}),B=async()=>{let ee=l;p(null),ee==="reiniciar"?await L.run():ee&&await G.run(ee)},re=ee=>{let Le=pg(m[ee]??"",ee);$(Ue=>({...Ue,[ee]:Le})),Le||p(ee)},ae=ee=>{let Le=t.data?.claves.find(Ue=>Ue.clave===ee);Le&&(g(ee),h(ng(Le)),T(void 0),S.clear())},je=()=>{let ee=t.data?.claves.find(Ue=>Ue.clave===b);if(!ee)return;let Le=ig(ee.tipo,x);T(Le.error),Le.error===void 0&&S.submit(ee.clave,Le.value)},M=()=>{T(void 0),b&&S.submit(b,null)},X=async()=>{if(!w)return;let ee=await w.text(),Le=lg(ee);R(Le),Le||await C.submit(ee)},se=y??(S.failure&&b?S.failure.fields[b]??S.failure.error.detail:void 0),xe=C.failure,I=j??(xe?xe.fields.certificado??xe.error.detail:void 0),A=!s?.supervisado,Ee=ts.find(ee=>ee.name===l),ue=r.loading&&!s?a`<${H} label="Cargando el servidor" />`:null;s&&(ue=a`${A?a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
            <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Este servidor se lanzó a mano</p>
            <p class="mt-0.5 text-nota">
              Sin su supervisor no se reinicia ni guarda secretos desde aquí: se apaga y se lanza en la consola de la máquina. Para que arranque con la
              máquina y se reinicie desde el panel, instálelo una vez con scripts\\instalar-servidor.ps1 (guía 1).
            </p>
          </div>`:null}
      ${s.aviso?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">${s.aviso}</p>`:null}
      <${gg} view=${s} />
      ${n.error?a`<${P} ...${n.error} onRetry=${n.reload} />`:null}
      ${n.data?a`<${bg}
              report=${n.data}
              syncing=${i.sync.busy}
              reloading=${i.reload.busy}
              onSync=${i.sync.run}
              onReload=${i.reload.run}
              disabled=${d}
            />`:null}
      <section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="servidor-secretos">
        <${D} level=${2} id="servidor-secretos">Secretos de arranque<//>
        <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Se reemplazan, nunca se leen: el supervisor los guarda sellados para su cuenta de Windows y reinicia el servidor con ellos.</p>
        ${ts.map(ee=>a`<${fg}
            key=${ee.name}
            field=${ee}
            value=${m[ee.name]??""}
            error=${u[ee.name]}
            busy=${G.busy}
            disabled=${A||d}
            onInput=${Le=>{f(Ue=>({...Ue,[ee.name]:Le})),$(Ue=>({...Ue,[ee.name]:void 0}))}}
            onSubmit=${()=>re(ee.name)}
          />`)}
      </section>`);let ne=t.data,Ye=ne?.pendiente_de_reinicio??[],uo=t.loading&&!ne?a`<${H} label="Cargando la configuración" />`:null;ne&&(uo=a`${Ye.length?a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status">
            <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">${Ye.length===1?"Un cambio espera un reinicio":`${Ye.length} cambios esperan un reinicio`}</p>
            <p class="mt-0.5 text-nota">
              ${Ye.join(", ")}. «Reiniciar» los aplica; si el servidor no arranca con ellos, su supervisor vuelve a la configuración anterior.
            </p>
          </div>`:null}
      <${ug}
        current=${ne.certificado}
        next=${ne.certificado_nuevo}
        file=${w}
        error=${I}
        busy=${C.busy}
        now=${Date.now()}
        onFile=${ee=>{E(ee),R(void 0),C.clear()}}
        onSubmit=${()=>{X()}}
      />
      <${mg}
        view=${ne}
        editing=${b}
        draft=${x}
        error=${se}
        busy=${S.busy}
        onEdit=${ae}
        onDraft=${ee=>{h(ee),T(void 0)}}
        onSave=${je}
        onDefault=${M}
        onCancel=${()=>g(null)}
      />`);let Io=a`<${_} variant="secondary" busy=${L.busy} disabled=${A||d} onClick=${()=>p("reiniciar")}>Reiniciar<//>
    <${_}
      variant="secondary"
      disabled=${d}
      onClick=${()=>{r.reload(),t.reload(),n.reload()}}
      >Actualizar<//
    >`,me=e==="estado"?r.error:e==="configuracion"?t.error:null;return a`<${J}
    help=${Fe("/servidor")}
    title="Servidor"
    description="Cómo corre el servidor, sus reinicios, los secretos con que arranca, su configuración y su respaldo. Su supervisor lo arranca con la máquina y lo vuelve a arrancar si se cae."
    actions=${s?Io:null}
  >
    ${d?a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status"><p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">El servidor está reiniciando</p><p class="mt-0.5 text-nota">La página vuelve sola cuando responda.</p></div>`:null}
    ${me&&!d?a`<${P} ...${me} onRetry=${e==="estado"?r.reload:t.reload} />`:null}
    <${vo} id="servidor" label="Partes del servidor" tabs=${ly} current=${e} onChange=${o}>
      ${e==="estado"?ue:e==="configuracion"?uo:a`<${Cg} />`}
    <//>
    <${Te}
      id="servidor-confirmar"
      open=${l!==null}
      title=${l==="reiniciar"?"¿Reiniciar el servidor?":`¿Reemplazar «${Ee?.label??""}»?`}
      description=${l==="reiniciar"?"El servidor se detiene en orden (termina la escritura en curso) y arranca otra vez, con el constructor de grafos y la configuración guardada. Durante ese minuto nadie entra.":"El supervisor guarda el valor nuevo y reinicia el servidor con él. Si es la contraseña de la base y está mal, el servidor no podrá abrir las cuentas."}
      confirmLabel=${l==="reiniciar"?"Reiniciar":"Reemplazar y reiniciar"}
      tone="danger"
      busy=${L.busy||G.busy}
      onConfirm=${B}
      onCancel=${()=>p(null)}
    />
  <//>`}function Rg({created:e,onDone:o}){let{usuario:r,enlace:t,vence:n,token:i}=e,s=!!(t&&i);return a`<div class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
    <${D} level=${2}>${r.service?`Token de la cuenta de servicio ${r.user}`:`Acceso de ${r.name}`}<//>
    <div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="alert">
      <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">${s?"El enlace y el token se muestran una sola vez":t?"Este enlace se muestra una sola vez":"Este token se muestra una sola vez"}</p>
      <p class="mt-0.5 text-nota">
        ${r.service?"Guárdelo en los secretos del script o de la integración continua, nunca en un repositorio. El servidor no lo guarda: si se pierde, hay que renovarlo.":`Entrégueselo a ${r.name} por un canal privado. El servidor no lo guarda: si se pierde, hay que emitir otro.`}
      </p>
    </div>
    ${t?a`<${to} id="enlace-primer-ingreso" label=${`Enlace de primer ingreso de ${r.user}`} value=${t} autofocus />
            <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
              Sirve una vez, hasta el ${Y(n)}: con él elige su contraseña. Si su rol lo exige, configura el segundo factor al entrar.
            </p>`:null}
    ${i?a`<${to} id="token-emitido" label=${`Token de ${r.user} (vence el ${Ne(r.expires)})`} value=${i} autofocus=${!t} />`:null}
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} onClick=${o}>Ya lo guardé<//>
    </div>
  </div>`}function ns(e){let o=e.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase().split(/\s+/).map(r=>r.replace(/[^a-z0-9]/g,"")).filter(Boolean);return o.length<2?o[0]??"":`${o[0]?.[0]??""}${o.length>2?o.at(-2):o[1]}`}function Ag(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase()}function Lg(e,{text:o,role:r}){let t=Ag(o.trim());return e.filter(n=>(!r||n.role===r)&&Ag(`${n.user} ${n.name} ${n.email}`).includes(t))}var is=/^[a-z0-9][a-z0-9._-]{0,38}[a-z0-9]$/,dy=/[\u0000-\u001f<>]/,py=/^[^\s<>@]+@[^\s<>@]+$/,cy=/^\d{4}-\d{2}-\d{2}$/,uy=864e5,ar=365,my=new Set(["servidor","administrador","desconocido","scheduler","nuevo"]),ss=["lector","contribuidor"],Pg=[{value:"enlace",label:"Un enlace para elegir su contraseña (recomendado)"},{value:"enlace_y_token",label:"El enlace y además un token personal"},{value:"token",label:"Solo un token personal"}];function mn(e){if(!e)return{usuario:"",nombre:"",email:"",rol:"",todos:!1,proyectos:[],dias:"180",vence:""};let o=e.projects.includes("*");return{usuario:e.user,nombre:e.name,email:e.email,rol:e.role,todos:o,proyectos:o?[]:[...e.projects],dias:"180",vence:ot(e.expires)}}function Dg(e){return{today:ot(e.toISOString()),latest:ot(new Date(e.getTime()+ar*uy).toISOString())}}function ls(e){let o=Number(e);return Number.isInteger(o)&&o>=1&&o<=ar?void 0:`Indique un número entero de días, de 1 a ${ar}.`}function fy(e,{initial:o,today:r,latest:t,self:n}){if(e.vence!==o.vence){if(!cy.test(e.vence)||Number.isNaN(Date.parse(e.vence)))return"Indique una fecha.";if(e.vence<r)return"La fecha ya pasó. Para quitarle el acceso, revoque el usuario.";if(e.vence>t)return`Elija una fecha dentro de los próximos ${ar} días.`;if(n&&e.vence<o.vence)return"No puede adelantar el vencimiento de su propio token: el panel dejaría de funcionar antes de lo previsto. Si necesita otro token, renuévelo."}}function Ig(e,o){let r={};o.mode==="create"&&(is.test(e.usuario)?my.has(e.usuario)&&(r.usuario=`«${e.usuario}» está reservado por el sistema: elija otro usuario.`):r.usuario="Use de 2 a 40 caracteres: minúsculas, números, punto, guion o guion bajo, con una letra o un número al principio y al final.");let t=e.nombre.trim();(t.length<3||t.length>120||dy.test(t))&&(r.nombre="Escriba entre 3 y 120 caracteres, sin < ni >."),py.test(e.email.trim())||(r.email="Escriba un correo válido, como jperez@empresa.com."),o.roles.includes(e.rol)?o.mode==="create"&&e.servicio&&!ss.includes(e.rol)&&(r.rol="Una cuenta de servicio llega como mucho a contribuidor: un script no revisa ni administra."):r.rol="Elija un rol.",!e.todos&&e.proyectos.length===0&&(r.proyectos="Elija al menos un proyecto o marque «Todos los proyectos».");let n=o.mode==="create"?ls(e.dias):fy(e,o);return n&&(r[o.mode==="create"?"dias":"vence"]=n),r}function Bg(e){return e.todos?["*"]:e.proyectos}function Og(e){return{usuario:e.usuario,nombre:e.nombre.trim(),email:e.email.trim(),rol:e.rol,proyectos:Bg(e),dias:Number(e.dias),...e.servicio?{servicio:!0}:e.entrega?{entrega:e.entrega}:{}}}function qg(e,o){let r={},t=e.nombre.trim(),n=e.email.trim(),i=Bg(e);return t!==o.name&&(r.nombre=t),n!==o.email&&(r.email=n),e.rol!==o.role&&(r.rol=e.rol),[...i].sort().join(",")!==[...o.projects].sort().join(",")&&(r.proyectos=i),e.vence!==ot(o.expires)&&(r.vence=Dl(e.vence)),r}function Mg({id:e,projects:o,value:r,onChange:t,invalid:n=!1,describedBy:i}){let s=new Map(o.map(p=>[p.codigo,p.titulo])),l=o.filter(p=>!r.includes(p.codigo)).map(p=>({value:p.codigo,label:`${p.codigo} · ${p.titulo}`}));return a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <${la}
      id=${e}
      value=""
      options=${l}
      onChange=${p=>t([...r,p])}
      placeholder="Agregar un proyecto por nombre o código"
      invalid=${n}
      describedBy=${i}
    />
    ${r.length?a`<ul class="flex flex-wrap gap-1.5 p-0 list-none [&_li]:inline-flex [&_li]:items-center [&_li]:gap-1 [&_button]:inline-flex [&_button]:items-center [&_button]:justify-center [&_button]:w-5 [&_button]:h-5 [&_li]:py-0.5 [&_li]:pr-1 [&_li]:pl-2.5 [&_li]:rounded-full [&_button]:border-0 [&_button]:rounded-full [&_li]:bg-accion-tenue [&_button]:bg-transparent [&_button]:hover:bg-superficie [&_li]:text-nota [&_li]:text-accion-2 [&_button]:text-inherit" aria-label="Proyectos elegidos">
            ${r.map(p=>a`<li key=${p}>
                ${p}${s.has(p)?` · ${s.get(p)}`:""}
                <button type="button" aria-label=${`Quitar ${p}`} onClick=${()=>t(r.filter(d=>d!==p))}><${we} name="cerrar" size=${12} /></button>
              </li>`)}
          </ul>`:null}
  </div>`}var gy=["nombre","usuario","email","rol","proyectos","entrega","dias","vence"],by={lector:"Busca y lee.",contribuidor:"Además crea y completa entradas, sube documentos de sus proyectos y propone cambios.",revisor:"Además aprueba propuestas de otros y marca entradas verificadas.",admin:"Además gestiona usuarios, proyectos y este panel."},$y=[],vy={};function fn({mode:e,initial:o,draftKey:r,roles:t,projects:n,users:i=$y,expires:s,self:l=!1,accounts:p=!1,busy:d,error:c,fieldErrors:m=vy,onSubmit:f,onCancel:u}){let[$,b]=ye(r,o),[g,x]=v({}),h=$e(),y=Dg(new Date),T=s!==void 0&&Date.parse(s)<=Date.now();K(()=>{Object.keys(m).length&&x(M=>({...M,...m}))},[m]);function w(M,X){b(xe=>({...xe,[M]:X}));let se=M==="todos"?"proyectos":M;x(xe=>xe[se]?{...xe,[se]:void 0}:xe)}function E(M){b(X=>({...X,servicio:M,dias:M?"":X.dias||"180"})),x(X=>({...X,rol:void 0,dias:void 0}))}let j=M=>{if(M.preventDefault(),d)return;let X=Ig($,{mode:e,roles:t,initial:o,self:l,...y});x(X);let se=gy.find(xe=>X[xe]);se?h(`user-${se}`):f($)},R=(M,X=!1)=>[X?`user-${M}-hint`:"",g[M]?`user-${M}-error`:""].filter(Boolean).join(" ")||void 0,U=M=>({id:`user-${M}`,value:String($[M]??""),invalid:!!g[M],autocomplete:"off"}),L=e==="create"&&!!$.servicio,G=L?t.filter(M=>ss.includes(M)):t,S=M=>{let X=e==="create"&&!L&&($.usuario===""||$.usuario===ns($.nombre));w("nombre",M),X&&w("usuario",ns(M))},C=M=>{let X=i.find(xe=>xe.user===M);if(!X)return;let se=X.projects.includes("*");b(xe=>({...xe,rol:X.role,todos:se,proyectos:se?[]:[...X.projects]})),x(xe=>({...xe,rol:void 0,proyectos:void 0}))},B=()=>{},re=T?`El token venció el ${Y(s)}. Para devolverle el acceso, renuévelo: se emite un token nuevo.`:`Ahora vence el ${Y(s)}. Si cambia la fecha, deja de funcionar al terminar ese día.`,ae=a`<${k}
    id="user-usuario"
    label="Usuario"
    hint=${L?"Un nombre que diga qué script es, como ci-indexador. No se puede cambiar después.":"Se propone desde el nombre; ajústelo a su usuario de red. No se puede cambiar después."}
    error=${g.usuario}
  >
    <${q} ...${U("usuario")} onInput=${M=>w("usuario",M.trim().toLowerCase())} maxLength=${40} describedBy=${R("usuario",!0)} required />
  <//>`,je=a`<${k} id="user-telefono" label=${a`Teléfono (opcional)<${ke} />`}>
      <${q} id="user-telefono" value="" onInput=${B} placeholder="099 555 0123" disabled />
    <//>
    <${k} id="user-cargo" label=${a`Cargo (opcional)<${ke} />`}>
      <${q} id="user-cargo" value="" onInput=${B} disabled />
    <//>
    <${k} id="user-area" label=${a`Área<${ke} />`}>
      <${F} id="user-area" value="" onChange=${B} options=${Da} disabled />
    <//>
    <${k} id="user-responsable" label=${a`Responde por su acceso<${ke} />`}>
      <${F} id="user-responsable" value="" onChange=${B} options=${[{value:"",label:"Nadie todavía"}]} disabled />
    <//>
    <${k} id="user-vinculo" label=${a`Vínculo<${ke} />`}>
      <${F} id="user-vinculo" value="interno" onChange=${B} options=${Ec} disabled />
    <//>`;return a`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${j} noValidate>
    ${c?a`<${P} ...${c} />`:null}
    <section class="group/form-parte grid gap-3.5 pt-4 border-t border-linea first-of-type:pt-0 first-of-type:border-0" aria-labelledby="user-parte-persona">
      <${D} level=${2} id="user-parte-persona">${L?"La cuenta":"La persona"}<//>
      ${e==="create"&&p?a`<${qe} id="user-servicio" checked=${L} onChange=${E} label="Es una cuenta de servicio: la usa un script o la integración continua, no una persona" />`:null}
      ${L?null:a`<p class="wrap-anywhere text-nota text-tenue">${gr}</p>`}
      <div class="grid gap-4 @min-[34rem]:grid-cols-2">
        <${k} id="user-nombre" label="Nombre" error=${g.nombre}>
          <${q} ...${U("nombre")} onInput=${S} maxLength=${120} describedBy=${R("nombre")} required autofocus=${e==="create"} />
        <//>
        ${e==="create"?ae:null}
        <${k} id="user-email" label="Correo" error=${g.email}>
          <${q} ...${U("email")} type="email" onInput=${M=>w("email",M)} maxLength=${200} describedBy=${R("email")} required />
        <//>
        ${L?null:je}
      </div>
    </section>
    <section class="group/form-parte grid gap-3.5 pt-4 border-t border-linea first-of-type:pt-0 first-of-type:border-0" aria-labelledby="user-parte-acceso">
      <div class="group/actions flex flex-wrap items-center gap-2 justify-between group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${D} level=${2} id="user-parte-acceso">Qué puede hacer<//>
        ${e==="create"&&!L&&i.length?a`<div class="grid content-start gap-1 min-w-0">
                <label class="sr-only" for="user-copiar">Copiar el acceso de otra persona</label>
                <${F} id="user-copiar" value="" onChange=${C} options=${Rc(i,"Copiar el acceso de…")} />
              </div>`:null}
      </div>
      <fieldset class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0">
        <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">Rol</legend>
        <div class="grid gap-2 @min-[34rem]:grid-cols-2">
          ${G.map((M,X)=>a`<label key=${M} class="grid content-start gap-x-2.5 p-3 border rounded-lg border-linea transition-colors cursor-pointer [grid-template-columns:auto_1fr] [&_input]:w-3.5 [&_input]:h-3.5 [&_input]:mt-0.5 has-[*:checked]:border-accion has-[*:focus-visible]:outline-2 has-[*:focus-visible]:outline-accion hover:bg-hundido has-[*:checked]:bg-accion-tenue [&_small]:text-nota [&_small]:text-suave has-[*:disabled]:cursor-not-allowed has-[*:disabled]:opacity-60 [&_input]:accent-accion [&_small]:[grid-column-start:2]">
              <input
                type="radio"
                name="user-rol"
                id=${X?`user-rol-${M}`:"user-rol"}
                checked=${$.rol===M}
                disabled=${l}
                onChange=${()=>w("rol",M)}
                aria-describedby=${g.rol?"user-rol-error":void 0}
              />
              <span>${bo(M)}</span>
              <small>${by[M]??""}</small>
            </label>`)}
        </div>
        ${l?a`<p class="wrap-anywhere text-nota text-tenue">No puede quitarse a sí mismo el rol de administrador.</p>`:null}
        ${g.rol?a`<p id="user-rol-error" class="text-nota font-medium text-error animate-cae">${g.rol}</p>`:null}
      </fieldset>
      <fieldset class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0">
        <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">Proyectos</legend>
        <${qe}
          id="user-proyectos"
          checked=${$.todos}
          onChange=${M=>w("todos",M)}
          label="Todos los proyectos, también los que se creen después"
          describedBy=${R("proyectos")}
        />
        ${$.todos?null:n.length?a`<${Mg}
                  id="user-proyectos-lista"
                  projects=${n}
                  value=${$.proyectos}
                  onChange=${M=>w("proyectos",M)}
                  invalid=${!!g.proyectos}
                  describedBy=${R("proyectos")}
                />`:a`<p class="wrap-anywhere text-nota text-tenue">No hay proyectos registrados en el vault.</p>`}
        ${g.proyectos?a`<p id="user-proyectos-error" class="text-nota font-medium text-error animate-cae">${g.proyectos}</p>`:null}
      </fieldset>
    </section>
    <section class="group/form-parte grid gap-3.5 pt-4 border-t border-linea first-of-type:pt-0 first-of-type:border-0" aria-labelledby="user-parte-entrada">
      <${D} level=${2} id="user-parte-entrada">${e==="create"?"Cómo entra y hasta cuándo":"Hasta cuándo"}<//>
      ${L?null:a`<p class="wrap-anywhere text-nota text-tenue">${gr}</p>`}
      <div class="grid gap-4 @min-[34rem]:grid-cols-2">
        ${e==="create"&&p&&!L?a`<${k}
                id="user-entrega"
                label="Cómo entra"
                hint="Con el enlace elige su contraseña (sirve una vez, por 24 horas); el token personal es para un Claude Code que no entra con su usuario y contraseña."
                error=${g.entrega}
              >
                <${F}
                  id="user-entrega"
                  value=${$.entrega??"enlace"}
                  onChange=${M=>w("entrega",M)}
                  options=${Pg}
                  invalid=${!!g.entrega}
                  describedBy=${R("entrega",!0)}
                />
              <//>`:null}
        ${e==="create"?a`<${k}
                id="user-dias"
                label="Días de vigencia del token"
                hint=${L?"Elíjalos a mano: un token de un script que no vence es un riesgo.":"El token vence esa cantidad de días después de hoy."}
                error=${g.dias}
              >
                <${q} ...${U("dias")} type="number" onInput=${M=>w("dias",M)} min="1" max=${String(ar)} describedBy=${R("dias",!0)} required />
              <//>`:a`<${k} id="user-vence" label="El token vence" hint=${re} error=${g.vence}>
                <${q}
                  ...${U("vence")}
                  type="date"
                  onInput=${M=>w("vence",M)}
                  min=${y.today}
                  max=${y.latest}
                  describedBy=${R("vence",!0)}
                  disabled=${T}
                  required
                />
              <//>`}
        ${L?null:a`<${k} id="user-solicitud" label=${a`Solicitud o motivo (opcional)<${ke} />`}>
                <${q} id="user-solicitud" value="" onInput=${B} placeholder="SOL-1042" disabled />
              <//>`}
      </div>
    </section>
    <div class="group/actions sticky bottom-0 flex flex-wrap items-center gap-2 -mx-4 -mb-4 px-4 py-3 border-t [border-bottom-right-radius:var(--radius-xl)] [border-bottom-left-radius:var(--radius-xl)] border-linea bg-superficie group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${d}>${e==="create"?"Crear usuario":"Guardar cambios"}<//>
      <${_} variant="secondary" disabled=${d} onClick=${u}>Cancelar<//>
    </div>
  </form>`}function gn(e=!0,{people:o=!1}={}){let r=O(e?"/config":null),t=O(e?"/projects":null),n=O(e&&o?"/users":null);return{roles:r.data?.roles,projects:t.data,users:n.data,error:r.error??t.error,retry:()=>{r.reload(),t.reload()}}}var hy="Lo que se entrega al usuario nuevo se muestra una sola vez: si sale ahora, se pierde y hay que emitirlo de nuevo. ¿Salir de todos modos?";function _y(e,o){return e instanceof le&&e.code==="NO_PUBLIC_URL"?{...o,error:{...o.error,title:"Falta la dirección del servidor para el enlace"},fields:{entrega:"No se creó el usuario. Fije la dirección en Sistema → Servidor, o elija «Solo un token personal»."}}:e instanceof le&&e.code==="POSSIBLE_DUPLICATE"?{...o,error:{...o.error,title:"El usuario ya existe"},fields:{usuario:"Ya hay un usuario activo con ese nombre: ábralo desde Usuarios para editarlo o renovar su token."}}:o}function Ng(){let e=gn(!0,{people:!0}),o=So(Oe()),[r,t]=v(null),n=be(async l=>{t(await N.post("/users",Og(l)))},_y),i=oo(n.busy||r!==null,hy);if(r)return a`<${J} title="Usuario creado">
      <${Rg} created=${r} onDone=${()=>{i(),Pe(`/usuarios/${r.usuario.user}`)}} />
    <//>`;let s=a`<${H} label="Preparando el formulario" />`;return e.roles&&e.projects?s=a`<${fn}
      mode="create"
      initial=${{...mn(),...o?{entrega:"enlace"}:{}}}
      accounts=${o}
      draftKey="usuario-nuevo"
      roles=${e.roles}
      projects=${e.projects}
      users=${e.users}
      busy=${n.busy}
      error=${n.failure?.error??null}
      fieldErrors=${n.failure?.fields}
      onSubmit=${n.submit}
      onCancel=${()=>Pe("/usuarios")}
    />`:e.error&&(s=a`<${P} ...${e.error} onRetry=${e.retry} />`),a`<${J} title="Nuevo usuario">${s}<//>`}var yy={ninguno:"Sin segundo factor.",pendiente:"Segundo factor sin confirmar: todavía no cuenta.",activo:"Segundo factor activo."},xy={ninguna:"Sin contraseña: no entra hasta recibir una temporal o un enlace para elegirla.",temporal:"Temporal: la cambia la próxima vez que entre.",propia:"Propia."};function jg({status:e,self:o=!1,busy:r=!1,onTemporary:t,onReset:n,onUnlock:i,onRemoveFactor:s}){let l=e.bloqueo;return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="cuenta-titulo">
    <${D} level=${2} id="cuenta-titulo">Contraseña del panel<//>
    <p>${xy[e.contrasena]}</p>
    <p>${yy[e.segundo_factor]}${e.segundo_factor==="activo"?` ${Wt(e.codigos_respaldo??0)}.`:""}${e.segundo_factor!=="activo"&&e.segundo_factor_obligatorio?" Su rol lo exige: lo configura al entrar.":""}</p>
    ${e.fallos?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${W(e.fallos,"intento fallido","intentos fallidos")} desde el último ingreso.</p>`:null}
    ${l?a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status">
            <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Cuenta bloqueada desde ${l.direccion} por intentos fallidos</p>
            <p class="mt-0.5 text-nota">
              ${l.hasta?`Desde esa dirección puede volver a intentar a partir de ${Y(l.hasta)}.`:"Desde esa dirección, solo un administrador puede desbloquearla."}
              Desde otra entra igual.
            </p>
          </div>`:null}
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} variant="secondary" busy=${r} onClick=${n}>Enlace para elegir contraseña<//>
      <${_} variant="secondary" busy=${r} onClick=${t}>Dar contraseña temporal<//>
      ${l?a`<${_} variant="secondary" busy=${r} onClick=${i}>Desbloquear<//>`:null}
      ${e.segundo_factor==="ninguno"?null:o?a`<${Q} to="/cuenta">Su segundo factor, en Mi cuenta<//>`:a`<${_} variant="danger" busy=${r} onClick=${s}>Quitar segundo factor<//>`}
    </div>
  </section>`}function zg({user:e,password:o,self:r=!1,onDone:t}){return a`<div class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
    <${D} level=${2}>${r?"Su contraseña temporal":`Contraseña temporal de ${e.name}`}<//>
    <div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="alert">
      <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Esta contraseña se muestra una sola vez</p>
      <p class="mt-0.5 text-nota">
        ${r?"Su sesión se cerró: ingrese de nuevo con esta contraseña y elija una propia.":`Entréguela a ${e.name} por un canal privado. La cambia la primera vez que entre al panel; sus sesiones abiertas ya se cerraron.`}
      </p>
    </div>
    <${to} id="contrasena-emitida" label=${r?"Su contraseña temporal":`Contraseña temporal de ${e.user}`} value=${o} autofocus />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} onClick=${t}>Ya la guardé<//>
    </div>
  </div>`}function Fg({reset:e,name:o,onDone:r}){let t=e.reinicia_segundo_factor?". También le quita el segundo factor: si su rol lo exige, configura uno nuevo al entrar":"",n=`Entrégueselo a ${o} por un canal privado, después de confirmar que es quien lo pide. Sirve una vez, hasta el ${Y(e.vence)}; con él elige su contraseña y sus sesiones abiertas se cierran${t}.`;return a`<div class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
    <${D} level=${2}>Enlace para ${o}<//>
    <div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="alert">
      <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Este enlace se muestra una sola vez</p>
      <p class="mt-0.5 text-nota">${n}</p>
    </div>
    <${to} id="enlace-restablecer" label=${`Enlace de ${e.usuario}`} value=${e.enlace} autofocus />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} onClick=${r}>Ya lo guardé<//>
    </div>
  </div>`}function Ug({user:e,token:o,self:r=!1,sessionFollows:t=!0,onDone:n}){let i=`${r?"Su token":`Token de ${e.user}`} (vence el ${Ne(e.expires)})`;return a`<div class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
    <${D} level=${2}>${r?"Su token nuevo":`Token de ${e.name}`}<//>
    <div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="alert">
      <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Este token se muestra una sola vez</p>
      ${r?a`<p class="mt-0.5 text-nota">
              Guárdelo ahora: el anterior ya no funciona, tampoco en Claude Code.${t?" El panel sigue con el nuevo solo mientras esta pestaña esté abierta.":""}
            </p>`:a`<p class="mt-0.5 text-nota">
              Cópielo ahora y entréguelo a ${e.name} por un canal privado. El servidor no guarda el token: si se pierde, hay que renovarlo.
            </p>`}
    </div>
    <${to} id="token-emitido" label=${i} value=${o} autofocus />
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      ${r?"Guárdelo":"La persona lo guarda"} en la variable de usuario <code>KB_TOKEN</code> de Windows, como explica la guía de instalación (Parte 2.3).
    </p>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} onClick=${n}>Ya lo guardé<//>
    </div>
  </div>`}function Vg({user:e,self:o}){let r=null;e.active?e.service?r=a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Es una cuenta de servicio: la usa un script o la integración continua, entra solo con su token y no tiene contraseña ni segundo factor.</p>`:o&&(r=a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Es su propio usuario: no puede revocarlo ni quitarse el rol de administrador. Si renueva el token, el panel sigue con el nuevo.</p>`):r=a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Este usuario está revocado y su token no funciona; su ficha en el vault queda archivada y sigue como autora de lo que escribió. Para darle
      acceso otra vez, <${Q} to="/usuarios/nuevo">créelo de nuevo<//> con el mismo usuario: recibe un token nuevo y la ficha vuelve a estar vigente.
    </p>`;let t=e.service?null:a`<div class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
        <${D} level=${2}>La persona<${ke} /><//>
        <${fe}
          items=${[{label:"Cargo",value:"—"},{label:"Área",value:"—"},{label:"Teléfono",value:"—"},{label:"Responde por su acceso",value:"—"},{label:"Vínculo",value:"—"},{label:"Solicitud",value:"—"}]}
        />
      </div>`;return a`<div class="group/grid grid items-start gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(19rem,_100%),_1fr))]">
      <div class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
        <${D} level=${2}>Su acceso<//>
        <${fe}
        items=${[{label:"Usuario",value:a`<code>${e.user}</code>`},{label:"Nombre",value:e.name},{label:"Correo",value:e.email},{label:"Rol",value:et(e)},{label:"Proyectos",value:Sr(e.projects)},{label:"Creado",value:Y(e.created)},{label:"El token vence",value:a`${Y(e.expires)} <${Xo} user=${e} />`},{label:"Ficha en el vault",value:a`<${De} id=${`USR-${e.user}`} />`}]}
      />
      </div>
      ${t}
    </div>
    ${r}`}var wy="El token nuevo se muestra una sola vez: si sale ahora, se pierde y hay que renovarlo otra vez. ¿Salir de todos modos?",ky="El enlace se muestra una sola vez: si sale ahora, se pierde y hay que dar otro. ¿Salir de todos modos?",Ey="La contraseña temporal se muestra una sola vez: si sale ahora, se pierde y hay que dar otra. ¿Salir de todos modos?";function Hg({params:e}){let o=e.user??"",r=is.test(o),t=`/users/${o}`,n=Oe(),i=n?.user.user===o,s=So(n),l=O(r?t:null),[p,d]=v("view"),[c,m]=v(null),[f,u]=v("180"),[$,b]=v(""),[g,x]=v(null),[h,y]=v(null),[T,w]=v(null),[E,j]=v(!1),R=O(r&&s?`${t}/cuenta`:null),U=gn(p==="edit"),L=$e(),G=te(async ze=>{let ho=await N.post(`${t}/renew`,{dias:ze});i&&!s&&nt({token:ho.token,user:ho.usuario}),x(ho)}),[S,C]=v(!1),B=te(async()=>{let ze=await N.del(t);V({kind:"ok",title:`Se revocó a ${ze.name}`,detail:`El token de ${ze.user} ya no funciona.`}),C(!0),l.reload()}),re=te(async()=>{y(await N.post(`${t}/contrasena`))}),ae=te(async()=>{w(await N.post(`${t}/restablecer`,{segundo_factor:E}))}),je=te(async()=>{await N.post(`${t}/desbloquear`),V({kind:"ok",title:`Se desbloqueó a ${o}`,detail:"Puede volver a iniciar sesión."}),R.reload()}),M=te(async()=>{await N.del(`${t}/segundo-factor`),V({kind:"ok",title:`Se quitó el segundo factor de ${o}`,detail:"Sus sesiones se cerraron; si su rol lo exige, configura uno nuevo al entrar."}),R.reload()}),X=oo(G.busy||g!==null||h!==null||T!==null,h?Ey:T?ky:wy);K(()=>{!S||l.data?.active!==!1||(C(!1),document.getElementById(eo)?.focus())},[S,l.data]);let se=be(async ze=>{if(!l.data)return;let ho=qg(ze,l.data);if(Object.keys(ho).length){let Bo=await N.patch(t,ho);i&&nt({user:Bo}),V({kind:"ok",title:"Cambios guardados",detail:`${Bo.name} (${Bo.user})`}),l.reload()}else V({kind:"ok",title:"No había cambios que guardar"});d("view"),L(eo)}),xe=()=>{se.clear(),d("edit")},I=()=>{se.clear(),d("view"),L(eo)},A=()=>{u("180"),b(""),m("renew")},Ee=async()=>{let ze=ls(f);if(ze){b(ze);return}await G.run(Number(f)),m(null)},ue=async()=>{await B.run(),m(null)},ne=async()=>{await M.run(),m(null)},Ye=()=>{j(!1),m("reset")},uo=async()=>{await ae.run(),m(null)},Io=async()=>{await re.run(),m(null)};if(!r)return a`<${J} title="Usuario">
      <${Re} title="No existe ese usuario."><${Q} to="/usuarios">Volver a Usuarios<//><//>
    <//>`;if(g){let ze=()=>{X(),x(null),l.reload(),L(eo)};return a`<${J} title=${i?"Su token nuevo":"Token renovado"}>
      <${Ug} user=${g.usuario} token=${g.token} self=${i} sessionFollows=${!s} onDone=${ze} />
    <//>`}if(T){let ze=()=>{X(),w(null),R.reload(),L(eo)};return a`<${J} title="Enlace para elegir contraseña">
      <${Fg} reset=${T} name=${l.data?.name??o} onDone=${ze} />
    <//>`}if(h){let ze=()=>{X(),y(null),R.reload(),L(eo)};return a`<${J} title="Contraseña temporal">
      <${zg} user=${h.usuario} password=${h.contrasena} self=${i} onDone=${ze} />
    <//>`}let me=l.data,ee=l.loading?a`<${H} label="Cargando el usuario" />`:null;me&&p==="edit"?(ee=a`<${H} label="Preparando el formulario" />`,U.roles&&U.projects?ee=a`<${fn}
        mode="edit"
        initial=${mn(me)}
        roles=${U.roles}
        projects=${U.projects}
        expires=${me.expires}
        self=${i}
        busy=${se.busy}
        error=${se.failure?.error??null}
        fieldErrors=${se.failure?.fields}
        onSubmit=${se.submit}
        onCancel=${I}
      />`:U.error&&(ee=a`<${P} ...${U.error} onRetry=${U.retry} />`)):me&&(ee=a`<${Vg} user=${me} self=${i} />
      ${R.error?a`<${P} ...${R.error} onRetry=${R.reload} />`:null}
      ${me.active&&!me.service&&R.data?a`<${jg}
              status=${R.data}
              self=${i}
              busy=${re.busy||ae.busy||je.busy||M.busy}
              onTemporary=${()=>m("temporary")}
              onReset=${Ye}
              onUnlock=${()=>je.run()}
              onRemoveFactor=${()=>m("factor")}
            />`:null}`);let Le=a`<${Q} variant="secondary" to=${pa({usuario:o})}>Ver en la auditoría<//>`,Ue=me&&p==="view"?me.active?a`<${_} variant="secondary" onClick=${xe}>Editar<//>
            <${_} variant="secondary" onClick=${A}>Renovar token<//>
            ${Le}
            ${i?null:a`<${_} variant="danger" onClick=${()=>m("revoke")}>Revocar<//>`}`:Le:null;return a`<${J}
    title=${me?p==="edit"?`Editar a ${me.name}`:me.name:o}
    mark=${me?a`<${Wo} name=${me.name} user=${me.user} size="lg" />`:void 0}
    actions=${Ue}
  >
    ${l.error?a`<${P} ...${l.error} onRetry=${l.reload} />`:null}
    ${ee}
    ${me?a`<${Te}
              id="renovar"
              open=${c==="renew"}
              title=${i?"¿Renovar su token?":`¿Renovar el token de ${me.name}?`}
              description=${`Al confirmar, el token actual deja de funcionar y se emite uno nuevo, que se muestra una sola vez.${i&&!s?" El panel sigue con el nuevo.":""}`}
              confirmLabel="Renovar token"
              busy=${G.busy}
              onConfirm=${Ee}
              onCancel=${()=>m(null)}
            >
              <${k} id="renovar-dias" label="Días de vigencia del token nuevo" error=${$}>
                <${q}
                  id="renovar-dias"
                  type="number"
                  value=${f}
                  onInput=${ze=>{u(ze),b("")}}
                  min="1"
                  max=${String(ar)}
                  invalid=${!!$}
                  describedBy=${$?"renovar-dias-error":void 0}
                  required
                />
              <//>
            <//>
            <${Te}
              id="revocar"
              open=${c==="revoke"}
              title=${`¿Revocar a ${me.name}?`}
              description=${`El token de ${me.name} deja de funcionar al instante. La ficha USR-${me.user} queda archivada: sigue como autora de lo que escribió.`}
              confirmLabel="Revocar"
              tone="danger"
              busy=${B.busy}
              onConfirm=${ue}
              onCancel=${()=>m(null)}
            />
            <${Te}
              id="contrasena-temporal"
              open=${c==="temporary"}
              title=${i?"¿Darse una contraseña temporal?":`¿Dar una contraseña temporal a ${me.name}?`}
              description=${`La contraseña actual deja de valer, se cierran las sesiones abiertas${i?", también esta,":""} y la cuenta se desbloquea. La temporal se muestra una sola vez y se cambia al entrar.`}
              confirmLabel="Dar contraseña temporal"
              busy=${re.busy}
              onConfirm=${Io}
              onCancel=${()=>m(null)}
            />
            <${Te}
              id="enlace-contrasena"
              open=${c==="reset"}
              title=${`¿Dar a ${me.name} un enlace para elegir su contraseña?`}
              description="Para quien la olvidó o todavía no tiene: el enlace sirve una vez y por 24 horas, y se muestra una sola vez. Al usarlo, su contraseña cambia y sus sesiones se cierran. Uno nuevo anula los anteriores sin usar."
              confirmLabel="Dar enlace"
              busy=${ae.busy}
              onConfirm=${uo}
              onCancel=${()=>m(null)}
            >
              <${qe}
                id="enlace-segundo-factor"
                checked=${E}
                onChange=${j}
                label="También quitarle el segundo factor (perdió el teléfono y los códigos de respaldo)"
              />
            <//>
            <${Te}
              id="quitar-segundo-factor"
              open=${c==="factor"}
              title=${`¿Quitar el segundo factor de ${me.name}?`}
              description="Para cuando perdió el teléfono y sus códigos de respaldo: se borran el factor y los códigos, y se cierran sus sesiones. Si su rol lo exige, configura uno nuevo al entrar."
              confirmLabel="Quitar segundo factor"
              tone="danger"
              busy=${M.busy}
              onConfirm=${ne}
              onCancel=${()=>m(null)}
            />`:null}
  <//>`}var bn={min:1024,max:65535};function Gg(e,o){let r={};e.trim()||(r.nombre="Escriba un nombre que diga de quién es, por ejemplo «Claude Code de dfranco».");let t=Number(o);return(!/^\d+$/.test(o.trim())||t<bn.min||t>bn.max)&&(r.puerto=`Indique el puerto de vuelta que usará Claude Code, de ${bn.min} a ${bn.max}.`),r}function Kg(e){return e==="manual"?"registrado a mano":"se registró solo"}function Qg({clients:e,unavailable:o,registered:r,busy:t,failure:n,onRegister:i,onRemove:s,onDismiss:l}){let[p,d]=v(!1),[c,m]=v(""),[f,u]=v(""),[$,b]=v({}),g={...$,...n?.fields??{}},x=h=>{h.preventDefault();let y=Gg(c,f);b(y),!Object.keys(y).length&&(i(c.trim(),Number(f)),d(!1),m(""),u(""))};return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="aplicaciones-titulo">
    <${D} level=${2} id="aplicaciones-titulo">Aplicaciones conectadas<//>
    ${o?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${o}</p>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Los Claude Code que piden tokens con el usuario y la contraseña de cada persona. Quitar uno corta ya todos sus tokens.</p>
            ${n?a`<${P} ...${n.error} />`:null}
            ${r?a`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
                    <p>Se registró «${r.nombre}». Dele este comando a su dueño: lo pega en una terminal de su PC.</p>
                    <${to} id="cliente-comando" label="Comando para Claude Code" value=${r.comando} autofocus />
                    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} variant="secondary" onClick=${l}>Listo<//></div>
                  </div>`:null}
            ${e?.length?a`<ul class="grid gap-1 p-0 list-none">
                    ${e.map(h=>a`<li key=${h.client_id}>
                        ${h.nombre} · <code class="wrap-anywhere">${h.client_id}</code> · ${Kg(h.origen)} el ${Y(h.registrado)} ·
                        ${h.ultimo_uso?`último uso el ${Y(h.ultimo_uso)}`:"sin uso todavía"}
                        <${_} variant="danger" size="sm" busy=${t} onClick=${()=>s(h)}>Quitar<//>
                      </li>`)}
                  </ul>`:e?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Ninguna todavía: Claude Code se registra solo la primera vez que alguien entra con su usuario.</p>`:null}
            ${p?a`<form class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" onSubmit=${x} noValidate>
                    <${k} id="cliente-nombre" label="Nombre" error=${g.nombre??""}>
                      <${q} id="cliente-nombre" value=${c} onInput=${m} maxLength=${100} invalid=${!!g.nombre} required autofocus />
                    <//>
                    <${k} id="cliente-puerto" label="Puerto de vuelta" hint="El que se le pasa a Claude Code con --callback-port." error=${g.puerto??""}>
                      <${q} id="cliente-puerto" type="number" value=${f} onInput=${u} invalid=${!!g.puerto} describedBy="cliente-puerto-hint" required />
                    <//>
                    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
                      <${_} type="submit" busy=${t}>Registrar<//>
                      <${_} variant="secondary" disabled=${t} onClick=${()=>d(!1)}>Cancelar<//>
                    </div>
                  </form>`:a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
                    <${_} variant="secondary" onClick=${()=>d(!0)}>Registrar una a mano<//>
                  </div>`}`}
  </section>`}var Wg=[{key:"user",label:"Usuario",sort:e=>e.name,render:e=>a`<${Ke} to=${`/usuarios/${e.user}`} title=${e.name} id=${e.user} mark=${a`<${Wo} name=${e.name} user=${e.user} />`} />`},{key:"area",label:"Área",render:()=>"—"},{key:"role",label:"Rol",sort:e=>et(e),render:e=>et(e)},{key:"status",label:"Estado",nowrap:!0,render:e=>a`<${Xo} user=${e} />`},{key:"projects",label:"Proyectos",nowrap:!0,render:e=>e.projects.length>2?a`${e.projects.slice(0,2).join(", ")}<span class="block text-nota text-tenue">y ${e.projects.length-2} más</span>`:Sr(e.projects)},{key:"expires",label:"Vence",nowrap:!0,sort:e=>e.expires,render:e=>Ne(e.expires)}];function Sy(e){return[{key:"kit",label:"Kit",nowrap:!0,render:o=>Ad(o.kitUsage,e)},{key:"actividad",label:"Última actividad",nowrap:!0,sort:o=>o.kitUsage?.ultima_actividad??"",render:o=>o.kitUsage?.ultima_actividad?Ne(o.kitUsage.ultima_actividad):"—"},{key:"entradas",label:"Entradas, 30 días",numeric:!0,sort:o=>o.kitUsage?.entradas_30d??0,render:o=>String(o.kitUsage?.entradas_30d??0)}]}function Yg({users:e,kitVersion:o}){let r=o?[...Wg,...Sy(o)]:Wg;return a`<${ce} caption="Usuarios" columns=${r} rows=${e} rowKey=${t=>t.user} pageSize=${25} start=${{key:"user"}} empty="Ningún usuario coincide con esos filtros." />`}var Cy="Claude Code entra con el usuario y la contraseña de cada persona solo con las cuentas en la base de datos y la dirección del servidor fijada en Sistema → Servidor; hasta entonces, cada uno entra con su token personal.";function Xg(){let e=O("/users"),o=Oe(),r=Go(o?.user),t=O(r?"/kit":null),[n,i]=v(!1),[s,l]=v(!1),[p,d]=v(!1),[c,m]=Ro("usuarios",{text:"",role:""}),f=Td(e.data??[],t.data),u=f.filter(R=>!R.active).length,$=Lg(Rd(n?f:f.filter(R=>R.active),{idle:s,outdated:p}),c),b=t.data?.dias_sin_actividad??14,g=So(o),x=O(g&&r?"/oauth/clients":null),[h,y]=v(null),[T,w]=v(null),E=be(async(R,U)=>{y(await N.post("/oauth/clients",{nombre:R,puerto:U})),x.reload()}),j=te(async()=>{T&&(await N.del(`/oauth/clients/${encodeURIComponent(T.client_id)}`),V({kind:"ok",title:`Se quitó «${T.nombre}»`,detail:"Sus tokens ya no sirven: quien la usaba vuelve a entrar desde Claude Code."}),w(null),x.reload())});return a`<${J}
    help=${Fe("/usuarios")} title="Usuarios" actions=${a`<${Q} to="/usuarios/nuevo" variant="primary">Nuevo usuario<//>`}>
    ${e.error?a`<${P} ...${e.error} onRetry=${e.reload} />`:null}
    ${t.error?a`<${P} ...${t.error} onRetry=${t.reload} />`:null}
    ${e.data?a`<div class="group/listing p-0 border rounded-xl border-linea/70 bg-superficie shadow-suave [&_[role=tabpanel]]:gap-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
            <div class="group/listing-tools flex flex-wrap items-center gap-2 px-4 py-3">
              <div class="flex items-center gap-2 h-8.5 w-full max-w-80 px-3 border rounded-full border-linea bg-superficie text-tenue shadow-suave transition-colors group-[&]/listing-tools:max-w-72 focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-accion hover:border-control">
                <label class="sr-only" for="usuarios-filtro">Filtrar por nombre, usuario o correo</label>
                <${we} name="buscar" />
                <input
                  id="usuarios-filtro"
                  class="flex-1 min-w-0 border-0 outline-none bg-transparent text-tinta placeholder:text-tenue"
                  type="search"
                  autocomplete="off"
                  placeholder="Nombre, usuario o correo"
                  value=${c.text}
                  onInput=${R=>m({...c,text:R.currentTarget.value})}
                />
              </div>
              <label class="sr-only" for="usuarios-rol">Rol</label>
              <${F}
                id="usuarios-rol"
                value=${c.role}
                onChange=${R=>m({...c,role:R})}
                options=${[{value:"",label:"Todos los roles"},...Object.keys(zt).map(R=>({value:R,label:bo(R)}))]}
              />
              <label class="sr-only" for="usuarios-area">Área</label>
              <${F} id="usuarios-area" value="" onChange=${()=>{}} options=${[{value:"",label:"Todas las áreas"},...pt.map(R=>({value:R,label:R}))]} disabled />
              ${u?a`<${qe} id="ver-revocados" checked=${n} onChange=${i} label=${`Mostrar los revocados (${u})`} />`:null}
              <${qe} id="sin-actividad" checked=${s} onChange=${l} label=${`Sin actividad en ${b} días`} />
              <${qe} id="kit-desactualizado" checked=${p} onChange=${d} label="Kit desactualizado" />
            </div>
            <${Yg} users=${$} kitVersion=${t.data?.version} />
            <p class="px-4 py-2 border-t border-linea text-nota text-suave" aria-live="polite">${$.length} de ${W(f.length,"usuario","usuarios")}</p>
          </div>`:e.loading?a`<${H} label="Cargando los usuarios" />`:null}
    ${x.error?a`<${P} ...${x.error} onRetry=${x.reload} />`:null}
    <${Qg}
      clients=${x.data??null}
      unavailable=${g?void 0:Cy}
      registered=${h}
      busy=${E.busy||j.busy}
      failure=${E.failure}
      onRegister=${(R,U)=>E.submit(R,U)}
      onRemove=${w}
      onDismiss=${()=>y(null)}
    />
    <${Te}
      id="quitar-cliente"
      open=${T!==null}
      title=${T?`¿Quitar «${T.nombre}»?`:""}
      description="Todos los tokens que obtuvo dejan de servir ahora mismo. Si Claude Code se registra solo, vuelve a aparecer la próxima vez que alguien entre con él."
      confirmLabel="Quitar"
      tone="danger"
      busy=${j.busy}
      onConfirm=${()=>j.run()}
      onCancel=${()=>w(null)}
    />
  <//>`}function Ty(e,o,r){let t=`${W(e.total,"entrada","entradas")}; muestra de ${e.muestra.length}, abiertas ${o}.`;return r?t:`${t} Abra cada una antes de aceptar el grupo.`}function Jg({groups:e,seen:o,opening:r,preview:t=null,accepting:n,onOpen:i,onAccept:s}){return e.length?a`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    ${e.map((l,p)=>{let d=Cm(l,o),c=l.muestra.filter(f=>o.includes(f.id)).length,m=`catalogo-grupo-${p}`;return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" key=${l.grupo} aria-labelledby=${m}>
        <${D} level=${3} id=${m}>${an(l)} · ${l.autor||"sin autor"} · ${Be(l.dia)}<//>
        <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
          ${Ty(l,c,d)}
        </p>
        <ul class="grid gap-1 p-0 list-none">
          ${l.muestra.map(f=>a`<li key=${f.id}>
              <${_} variant="ghost" size="sm" busy=${r===f.id} onClick=${()=>i(f.id)}>
                ${o.includes(f.id)?"Abierta":"Abrir"}
              <//>
              ${f.titulo} <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${f.id}</span>
              ${t?.id===f.id?a`<pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap" tabindex="0" aria-label=${`Contenido de ${f.id}`}>${t.cuerpo}</pre>`:null}
            </li>`)}
        </ul>
        <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${_} busy=${n===l.grupo} disabled=${!d} onClick=${()=>s(l)}>Aceptar el grupo<//>
        </div>
      </section>`})}
  </div>`:a`<${Re} title="No hay catálogo esperando aceptación." />`}var Ry=[{key:"entrada",label:"Entrada",render:e=>a`<${Ke} mark=${a`<${Co} type=${e.tipo} />`} to=${`/entradas/${e.id}`} title=${e.titulo} id=${e.id} />`},{key:"tipo",label:"Tipo",nowrap:!0,render:e=>Ge(e.tipo)},{key:"proyecto",label:"Proyecto",nowrap:!0,render:e=>e.proyecto??"—"},{key:"verificado_por",label:"La verificó",nowrap:!0,render:e=>e.verificado_por??"—"},{key:"fecha_verificacion",label:"Verificada el",nowrap:!0,render:e=>Be(e.fecha_verificacion)},{key:"revisar_en",label:"Se revisa desde",nowrap:!0,render:e=>Be(e.revisar_en)}];function Zg({rows:e}){return a`<${ce}
    caption="Conocimiento para revisar de nuevo"
    columns=${Ry}
    rows=${e}
    rowKey=${o=>o.id}
    empty="No hay conocimiento verificado que deba revisarse de nuevo."
  />`}function Ay(e){if(!e?.length)return null;let o=e.map(r=>`${r.por} (${r.resultado}): ${r.nota??""}`).join(`
`);return a`<${Z} tone="warn" dot=${!0}><span title=${o}>Reportada</span><//>`}function Ly(e){return e?a`<${Z} tone="info" dot=${!0}><${Q} to=${`/propuestas/${e}`}>Propuesta pendiente<//><//>`:null}var Py=[{key:"entrada",label:"Entrada",render:e=>a`<${Ke} mark=${a`<${Co} type=${e.tipo} />`} to=${`/entradas/${e.id}`} title=${e.titulo} id=${e.id} /> ${Ay(e.reportada)} ${ji(e.evidencia)}
        ${Ly(e.propuesta_pendiente)}`},{key:"tipo",label:"Tipo",nowrap:!0,render:e=>Ge(e.tipo)},{key:"proyecto",label:"Proyecto",nowrap:!0,render:e=>e.proyecto??"—"},{key:"modulo",label:"Módulo",nowrap:!0,render:e=>e.modulo??"—"},{key:"autor",label:"Autor",nowrap:!0,render:e=>e.autor||"—"},{key:"estado",label:"Estado",nowrap:!0,render:e=>a`<${ko} value=${e.estado} />`},{key:"espera",label:"En espera",nowrap:!0,render:e=>a`<span title=${`Desde el ${Be(e.creado)}`}>${W(e.dias_en_espera,"día","días")}</span>`}];function eb({rows:e}){return a`<${ce}
    caption="Conocimiento por verificar"
    columns=${Py}
    rows=${e}
    rowKey=${o=>o.id}
    empty="No hay conocimiento esperando verificación con esos filtros."
  />`}var rb=[...Br.estado_cambio,...Br.estado_decision],ds={tab:"conocimiento",filters:tn,offset:0,catalogProject:""};function Dy(e,o){return o&&rb.includes(o)?{...ds,filters:{...tn,estado:o}}:{...ds,...e,filters:{...tn,...e.filters}}}function ob(e){return e==="catalogo"||e==="revision"?e:"conocimiento"}function tb({params:e={}}){let[o,r]=Ro("verificacion",ds,C=>Dy(C,e.estado)),{filters:t}=o,n=O("/projects"),i=O(o.tab==="conocimiento"?Em(t,o.offset):null),s=O(o.tab==="catalogo"?Sm(o.catalogProject):null),l=o.reviewProject??"",p=o.reviewOffset??0,d=O(o.tab==="revision"?Pm(l,p):null);Do(i.data?.total,o.offset,ht,C=>r({...o,offset:C})),Do(d.data?.total,p,_t,C=>r({...o,reviewOffset:C}));let[c,m]=v([]),[f,u]=v(null),[$,b]=v(void 0),[g,x]=v(void 0),h=C=>r({...o,filters:C,offset:0}),y=C=>B=>h({...t,[C]:B}),T=te(async C=>{b(C);try{let B=await N.get(`/entries/${C}`);u({id:B.id,titulo:B.titulo,tipo:B.tipo,cuerpo:B.body??""}),m(re=>re.includes(C)?re:[...re,C])}finally{b(void 0)}}),w=te(async C=>{x(C.grupo);try{let B=await N.post("/verification/groups/accept",Tm(C,c)),re=B.omitidas.length?`; ${W(B.omitidas.length,"quedó afuera","quedaron afuera")}: ${B.omitidas.map(ae=>`${ae.id} (${ae.motivo})`).join(", ")}`:"";V({kind:"ok",title:`Grupo aceptado: ${an(C)}`,detail:`${W(B.verificadas,"entrada verificada","entradas verificadas")}${re}`})}catch(B){throw B instanceof le&&B.code==="VERSION_CONFLICT"&&s.reload(),B}finally{x(void 0)}u(null),s.reload()}),E=i.data?.por_clase??s.data?.por_clase??d.data?.por_clase,j=O("/indicators"),R=[{key:"conocimiento",label:"Conocimiento",...E?{count:E.conocimiento}:{}},{key:"catalogo",label:"Catálogo",...E?{count:E.catalogo}:{}},{key:"revision",label:"Para revisar de nuevo",...E?.revision!==void 0?{count:E.revision}:{}}],U=a`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <div class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="group" aria-label="Filtrar el conocimiento">
      <${k} id="verificacion-proyecto" label="Proyecto">
        <${F} id="verificacion-proyecto" value=${t.proyecto} onChange=${y("proyecto")} options=${$o(n.data,"Todos")} />
      <//>
      <${k} id="verificacion-tipo" label="Tipo">
        <${F} id="verificacion-tipo" value=${t.tipo} onChange=${y("tipo")} options=${Ba(zi,"Todos")} />
      <//>
      <${k} id="verificacion-estado" label="Estado">
        <${F}
          id="verificacion-estado"
          value=${t.estado}
          onChange=${y("estado")}
          options=${[{value:"",label:"Todos"},...rb.map(C=>({value:C,label:C}))]}
        />
      <//>
      <details class="[grid-column:1_/_-1] [&>div]:grid [&>div]:items-start [&>div]:gap-3 [&>summary]:w-fit [&>div]:mt-3 [&>summary]:text-nota [&>summary]:font-medium [&>summary]:text-accion [&>div]:animate-cae [&>div]:[grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))]" open=${!!(t.modulo||t.autor||t.espera)}>
        <summary>Más filtros: módulo, autor y espera</summary>
        <div>
          <${k} id="verificacion-modulo" label="Módulo" hint="Su ID, como MOD-ERP-CXC.">
            <${q} id="verificacion-modulo" value=${t.modulo} onInput=${y("modulo")} />
          <//>
          <${k} id="verificacion-autor" label="Autor">
            <${q} id="verificacion-autor" value=${t.autor} onInput=${y("autor")} />
          <//>
          <${k} id="verificacion-espera" label="En espera">
            <${F}
              id="verificacion-espera"
              value=${t.espera}
              onChange=${y("espera")}
              options=${[{value:"",label:"Cualquiera"},...km.map(C=>({value:String(C),label:`Más de ${C} días`}))]}
            />
          <//>
        </div>
      </details>
    </div>
    ${i.error?a`<${P} ...${i.error} onRetry=${i.reload} />`:null}
    ${i.data?a`<p id="verificacion-total" class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite" tabindex="-1">
              ${W(i.data.total,"entrada espera","entradas esperan")} verificación, de la más antigua a la más nueva.
            </p>
            <${eb} rows=${i.data.results} />
            ${i.data.total>ht?a`<${po}
                    offset=${o.offset}
                    limit=${ht}
                    total=${i.data.total}
                    busy=${i.loading}
                    onChange=${C=>r({...o,offset:C})}
                  />`:null}`:i.loading?a`<${H} label="Cargando la cola" />`:null}
  </div>`,L=a`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <div class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="group" aria-label="Filtrar el catálogo">
      <${k} id="catalogo-proyecto" label="Proyecto">
        <${F}
          id="catalogo-proyecto"
          value=${o.catalogProject}
          onChange=${C=>r({...o,catalogProject:C})}
          options=${$o(n.data,"Todos")}
        />
      <//>
    </div>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      El catálogo describe lo que existe y suele cargarse en tandas: se acepta por grupo, después de abrir la muestra que eligió el servidor.
    </p>
    ${s.error?a`<${P} ...${s.error} onRetry=${s.reload} />`:null}
    ${s.data?a`<${Jg}
            groups=${s.data.grupos}
            seen=${c}
            opening=${$}
            preview=${f}
            accepting=${g}
            onOpen=${T.run}
            onAccept=${w.run}
          />`:s.loading?a`<${H} label="Cargando el catálogo" />`:null}
  </div>`,G=a`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <div class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="group" aria-label="Filtrar lo que hay que revisar de nuevo">
      <${k} id="revision-proyecto" label="Proyecto">
        <${F}
          id="revision-proyecto"
          value=${l}
          onChange=${C=>r({...o,reviewProject:C,reviewOffset:0})}
          options=${$o(n.data,"Todos")}
        />
      <//>
    </div>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      El conocimiento, las decisiones y la arquitectura verificados se revisan de nuevo a los 180 días: si siguen vigentes, se verifican otra vez con lo
      que se comprobó; si no, se devuelven o se propone retirarlos.
    </p>
    ${d.error?a`<${P} ...${d.error} onRetry=${d.reload} />`:null}
    ${d.data?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${W(d.data.total,"entrada","entradas")} para revisar de nuevo, de la que venció primero a la última.</p>
            <${Zg} rows=${d.data.results} />
            ${d.data.total>_t?a`<${po}
                    offset=${p}
                    limit=${_t}
                    total=${d.data.total}
                    busy=${d.loading}
                    onChange=${C=>r({...o,reviewOffset:C})}
                  />`:null}`:d.loading?a`<${H} label="Cargando lo que hay que revisar de nuevo" />`:null}
  </div>`,S={conocimiento:U,catalogo:L,revision:G};return a`<${J}
    help=${Fe("/verificacion")}
    title="Verificación"
    description="El conocimiento se abre y se verifica de a una entrada; el catálogo se acepta por grupo, después de abrir una muestra; lo verificado se revisa de nuevo a los 180 días."
  >
    ${n.error?a`<${P} ...${n.error} onRetry=${n.reload} />`:null}
    ${E&&j.data?a`<p class="px-3 py-2 rounded-lg font-medium">${Im(E.conocimiento,j.data.semanas)}</p>`:null}
    <${vo}
      id="verificacion"
      label="Clases de la cola"
      tabs=${R}
      current=${o.tab}
      onChange=${C=>r({...o,tab:ob(C)})}
      >${S[ob(o.tab)]}<//
    >
  <//>`}var ps=[{pattern:"/",label:"Inicio",icon:"inicio",page:uc,role:"admin"},{pattern:"/proyectos",label:"Proyectos",group:"Gestión",icon:"proyectos",page:Kf,role:"admin"},{pattern:"/proyectos/nuevo",crumb:"Nuevo proyecto",page:af,role:"admin"},{pattern:"/proyectos/:codigo",crumb:":codigo",page:Hf,role:"revisor"},{pattern:"/proyectos/:codigo/modulos/nuevo",crumb:"Nuevo módulo",page:rf,role:"admin"},{pattern:"/documentos",label:"Documentos",group:"Gestión",icon:"documentos",page:Jc,role:"admin"},{pattern:"/documentos/nuevo",crumb:"Registrar documento",page:Kc,role:"admin"},{pattern:"/documentos/:id",crumb:":id",page:Qc,role:"revisor"},{pattern:"/entradas",label:"Entradas",group:"Gestión",icon:"entradas",page:fu,role:"revisor"},{pattern:"/entradas/nueva",crumb:"Nueva entrada",page:Qu,role:"revisor"},{pattern:"/entradas/eliminadas",crumb:"Eliminadas",page:bu,role:"revisor"},{pattern:"/entradas/:id",crumb:":id",page:Nm,role:"revisor"},{pattern:"/propuestas",label:"Propuestas",group:"Revisión",icon:"propuestas",page:Zf,role:"revisor"},{pattern:"/propuestas/:id",crumb:":id",page:Xf,role:"revisor"},{pattern:"/verificacion",label:"Verificación",group:"Revisión",icon:"verificacion",page:tb,role:"revisor"},{pattern:"/usuarios",label:"Usuarios",group:"Sistema",icon:"usuarios",page:Xg,role:"admin"},{pattern:"/usuarios/nuevo",crumb:"Nuevo usuario",page:Ng,role:"admin"},{pattern:"/usuarios/:user",crumb:":user",page:Hg,role:"admin"},{pattern:"/auditoria",label:"Auditoría",group:"Sistema",icon:"auditoria",page:cp,role:"admin",server:!0},{pattern:"/salud",label:"Salud",group:"Sistema",icon:"salud",page:Jm,role:"admin",server:!0},{pattern:"/grafos",label:"Grafos",group:"Sistema",icon:"grafos",page:Wm,role:"revisor"},{pattern:"/indicadores",label:"Indicadores",group:"Sistema",icon:"indicadores",page:Zm,role:"revisor"},{pattern:"/indicadores/informe",crumb:"Informe del mes",page:ef,role:"admin"},{pattern:"/servidor",label:"Servidor",group:"Sistema",icon:"servidor",page:Tg,role:"admin",server:!0},{pattern:"/cuenta",crumb:"Mi cuenta",page:Wd,role:"lector"}];function ab(e,o,r){return ve(o,e.role)&&(r||!e.server)}function Iy(e,o=!0){return ps.flatMap(r=>r.label&&ab(r,e,o)?[{path:r.pattern,label:r.label,group:r.group,icon:r.icon}]:[])}function nb(e,o=!0){let r=[];for(let t of Iy(e,o)){let n=r.at(-1);n&&n.group===t.group?n.items.push(t):r.push({group:t.group,items:[t]})}return r}var By={"/entradas/nueva":"Nueva entrada","/documentos/nuevo":"Registrar documento","/proyectos/nuevo":"Nuevo proyecto","/usuarios/nuevo":"Nuevo usuario"};function ib(e,o=!0){return Object.entries(By).flatMap(([r,t])=>Fr(r,e,o)?[{path:r,label:t}]:[])}function sb(e,o,r=!0){let t=e.split("?")[0]??e;if(t==="/"||!Fr(t,o,r))return[];let n=t.split("/").filter(Boolean),i=Fr("/",o)?[{label:"Inicio",to:"/"}]:[];n.forEach((l,p)=>{let d=`/${n.slice(0,p+1).join("/")}`,c=ps.find(u=>Vt(u.pattern,d)),m=c?.label??c?.crumb;if(!c||!m)return;p===0&&c.group&&i.push({label:c.group});let f=m.startsWith(":")?Vt(c.pattern,d)?.[m.slice(1)]??m:m;i.push({label:f,to:d})});let s=i.at(-1);return s?[...i.slice(0,-1),{label:s.label}]:i}function ur(e){return ve(e,"admin")?"/":ve(e,"revisor")?"/propuestas":"/cuenta"}function lb(e,o){if(!(!o||o.user!==void 0&&o.user!==e.user))return Fr(o.returnTo,e.role)?o.returnTo:void 0}function Fr(e,o,r=!0){for(let t of ps){let n=Vt(t.pattern,e);if(n)return ab(t,o,r)?{page:t.page,params:{...nl(e),...n}}:void 0}}function db(){let e=Oe();return a`<${J} title="Página no encontrada">
    <${Re} title="Esta dirección no corresponde a ninguna sección del panel.">
      <${Q} to=${ur(e?.user.role??"")}>Volver al inicio<//>
    <//>
  <//>`}var Oy=6e4;function qy(e){return e instanceof le&&(e.status===401||e.status===403)}function My(e){let o=lb(e,_e.get().signIn);return _e.set({signIn:null}),o||ta(),o??ur(e.role)}function Ny(){let e=il(),o=Oe(),r=yd(),[t,n]=v(()=>!o&&di()!==""),[i,s]=v(null),l=()=>{s(null),aa(di()).then(()=>n(!1),G=>{if(!qy(G)){s(Ce(G));return}G.status===401?Gt():na(),n(!1)})},p=()=>{na(),n(!1)};K(()=>{t&&l()},[]),K(()=>{fl(o?bl:void 0)},[o]),K(()=>{t||(!o&&e!=="/login"?Pe("/login",{replace:!0}):(o?.mustChange||o?.mustEnroll)&&e!=="/cuenta"?Pe("/cuenta",{replace:!0}):o&&e==="/login"&&Pe(My(o.user),{replace:!0}))},[t,o,e]);let d=!!(o&&!o.mustChange&&!o.mustEnroll&&ve(o.user.role,"admin")),c=O(d?"/status":null),m=!!(o&&!o.mustChange&&!o.mustEnroll&&!d&&ve(o.user.role,"revisor")),f=O(m?"/verification/queue?clase=conocimiento&limit=1":null),u=O(m?"/proposals?estado=pendiente&limit=200":null),$=()=>{d&&c.reload(),m&&(f.reload(),u.reload())};K(()=>{if(!d&&!m)return;let G=()=>{document.visibilityState==="visible"&&$()},S=setInterval(G,Oy);return document.addEventListener("visibilitychange",G),()=>{clearInterval(S),document.removeEventListener("visibilitychange",G)}},[d,m,c.reload,f.reload,u.reload]);let b=Se(e);K(()=>{b.current!==e&&(b.current=e,$(),Kt(document,eo))},[e]);let[g,x]=v(()=>Yn(dr()));K(()=>_l(),[]);let h=G=>{Xn(G,{storage:dr(),root:document.documentElement,systemDark:hl()}),x(G)},y=Se(null),T=async G=>{let S=o?.user.role??"",C=()=>(y.current??=N.get("/users").catch(()=>(y.current=null,[])),y.current),[B,re]=await Promise.all([N.get(Ql(G)),Yl(S)?C():Promise.resolve([])]);return Wl(B.results,re,G)},w=a`<${el} toasts=${r} onDismiss=${pi} />`;if(t&&i)return a`<main class="grid min-h-dvh [background:radial-gradient(36rem_28rem_at_46%_6%,_var(--brillo),_transparent_72%),_linear-gradient(165deg,_var(--menu-2),_var(--menu-1)_75%)] supports-[color:color-mix(in_lab,_red,_red)]:[background:radial-gradient(36rem_28rem_at_46%_6%,_color-mix(in_oklab,_var(--brillo)_30%,_transparent),_transparent_72%),_linear-gradient(165deg,_var(--menu-2),_var(--menu-1)_75%)] max-md:[grid-template-rows:auto_1fr] md:[grid-template-columns:minmax(0,_1.05fr)_minmax(0,_1fr)]">
      <div class="group/login-card grid gap-3.5 w-full max-w-78 p-0 rounded-xl border-linea/70 border-0 bg-transparent shadow-none group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
        <${P} ...${i} onRetry=${l} />
        <${_} variant="secondary" onClick=${p}>Ingresar con otro token<//>
      </div>
    </main>`;if(t)return a`<main class="group/center grid place-items-center min-h-dvh"><${H} label="Verificando la sesión" /></main>`;if(!o)return a`<${wd} />${w}`;let E=o.user.role,j=Go(o.user),R=Fr(e,E,j),U=R?.page??db,L=()=>{Ut()&&na()};return a`<${pd}
      groups=${nb(E,j)}
      creates=${ib(E,j)}
      crumbs=${sb(e,E,j)}
      counts=${d?ii(c.data):m?rd(f.data,u.data,o.user.user):{}}
      current=${e}
      userName=${o.user.name}
      userId=${o.user.user}
      roleName=${bo(E)}
      notice=${dl(o,Date.now())}
      search=${{find:T,onGo:Pe,allPath:od}}
      theme=${g}
      onTheme=${h}
      onSignOut=${L}
      onAccount=${()=>Pe("/cuenta")}
    >
      <${U} key=${e} params=${R?.params??{}} />
    <//>
    <${$l} />
    ${w}`}var pb=document.getElementById("app");pb&&(ml(document),qt(a`<${Ny} />`,pb));
