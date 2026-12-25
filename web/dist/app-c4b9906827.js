var Oe,Ys,Wb,Uo,On,qt,Xs,Bt,Js,Mn,qn,Qb,Yr=Symbol.for("pv"),Mt={},Nt=[],Yb=/^m(i|n|o|s|text|space)$/,Nn=Array.isArray,jt=Nt.slice,Vo=Object.assign;function ir(e){e&&e.parentNode&&e.remove()}function jn(e,o,r){var t,n,i,s={},l=arguments.length;for(i in o)i=="key"?t=o[i]:i=="ref"&&typeof e!="function"?n=o[i]:s[i]=o[i];return l>2&&(s.children=l>3?jt.call(arguments,2):r),kr(e,s,t,n,null)}function Fn(e,o,r){var t,n,i,s=Vo({},e.props),l=arguments.length;for(i in o)i=="key"?t=o[i]:i=="ref"&&typeof e.type!="function"?n=o[i]:s[i]=o[i];return l>2&&(s.children=l>3?jt.call(arguments,2):r),kr(e.type,s,t!==void 0?t:e.key,n!==void 0?n:e.ref,null)}function kr(e,o,r,t,n){var i={type:e,props:o,key:r,ref:t,__k:null,__:null,__b:0,__e:null,__c:null,constructor:Yr,__v:n||++Ys,__i:-1,__u:0};return!n&&Oe.vnode&&Oe.vnode(i),i}function Ft(e){return e.children}function Qr(e,o){this.props=e,this.context=o,this.__g=0}function sr(e,o){if(o!=null){for(var r;o<e.__k.length;o++)if((r=e.__k[o])&&r.__e)return r.__e;if(typeof e.type!="function"||e.props.__P)return null}return e.__&&sr(e.__,e.__i+1)}function Ws(e){(8&e.__g||(e.__g|=8,Uo.push(e),qt++))&&On==Oe.debounceRendering||((On=Oe.debounceRendering)||queueMicrotask)(Zs)}function Zs(){try{for(var e,o,r,t,n,i,s,l=1;Uo.length;)if(Oe.__k&&Oe.__k(),Uo.length>l&&Uo.sort(Xs),e=Uo.shift(),l=Uo.length,e&&8&e.__g&&(n=e.__P)&&(t=(o=e.__v).__e,i=[],s=[],(r=Vo({constructor:Yr},o)).__v=o.__v+1,Oe.vnode&&Oe.vnode(r),zn(n,r,o,e.__n,n.namespaceURI,32&o.__u?[t]:null,i,t||sr(o),32&o.__u,s),r.__v=o.__v,r.__.__k[r.__i]=r,tl(i,r,s),o.__=o.__e=null,r.__e!=t))for(;(r=r.__)&&r.__c&&!r.props.__P;)r.__e=null,r.__k.some(function(p){return p&&(r.__e=p.__e)})}finally{(qt=Uo.length)&&(On||queueMicrotask)(Zs)}}function el(e,o,r,t,n,i,s,l,p,d,c){var u,f,m,v,b,g,x,h=t.__k||Nt;for(Nn(o)||(o=[o]),p=Xb(r,o,h,p,g=o.length),u=0;u<g;u++)(m=r.__k[u])!=null&&(f=~m.__i&&h[m.__i]||Mt,m.__i=u,x=zn(e,m,f,n,i,s,l,p,d,c),v=m.__e,(f.ref!=m.ref||8&f.__u)&&(f.ref&&Un(f.ref,null,m,f),m.ref&&c.push(m.ref,m.__c||v,m)),b=b||v,!(4&m.__u)||m.__v&&p&&p==f.__e&&typeof m.type=="function"?typeof m.type=="function"&&x!==void 0?p=x:v&&(p=v.nextSibling):p=ol(m,p,e,!f.__v),f.__&&(f.__=f.__e=null),m.__u&=-21);return r.__e=b,p}function Xb(e,o,r,t,n){var i,s,l,p,d,c,u,f,m,v=r.length,b=v,g=0,x=0,h=e.__k=Array(n);for(i=0;i<n;i++)(s=o[i])!=null&&typeof s!="boolean"&&typeof s!="function"?(typeof s!="object"||s.constructor===String?s=h[i]=kr(null,s):Nn(s)?s=h[i]=kr(Ft,{children:s}):s.constructor===Yr&&s.__b?s=h[i]=kr(s.type,s.props,s.key,s.ref,s.__v):h[i]=s,p=i+g,s.__=e,s.__b=e.__b+1,l=null,~(d=s.__i=Jb(s,r,p,b))&&(b--,(l=r[d])&&(l.__u|=2)),l&&l.__v?(s.__u|=16,d==p-1?g--:d==p+1?g++:d!=p&&(d>p?g--:g++,x=1)):(~d||(n>v?g--:n<v&&g++),typeof s.type!="function"&&(s.__u|=4))):h[i]=null;if(x){for(c=[],u=[],i=0;i<n;i++)if((s=h[i])&&16&s.__u){for(g=0,f=c.length;g<f;)c[m=g+f>>1]<s.__i?g=m+1:f=m;c[g]=s.__i,u[i]=g+1}for(g=c.length;i--;)u[i]&&(u[i]==g?g--:h[i].__u|=4)}if(b)for(i=0;i<v;i++)!(l=r[i])||2&l.__u||(l.__e==t&&(t=sr(l)),Vn(l,l));return t}function ol(e,o,r,t){var n,i,s,l,p;if(typeof e.type=="function"){if(e.props.__P)return o;if(n=e.__k)for(i=0;i<n.length;i++)(s=n[i])&&(s.__=e,o=ol(s,o,r,!1));return o}for(o&&!o.parentNode&&(o=sr(e))&&!o.parentNode&&(o=null),l=e.__e,p=o;p&&p.nodeType==8;)p=p.nextSibling;for(l!=p&&(!t&&r.moveBefore&&l.parentNode?r.moveBefore(l,o):r.insertBefore(l,o||null)),o=l;(o=o&&o.nextSibling)&&o.nodeType==8&&!o.data.startsWith("$s"););return o}function zt(e,o){return o=o||[],e!=null&&typeof e!="boolean"&&(Nn(e)?e.some(function(r){zt(r,o)}):o.push(e)),o}function Jb(e,o,r,t){var n,i=e.key,s=e.type,l=o[r],p=l&&!(2&l.__u);if(l===null&&i==null||p&&i==l.key&&s==l.type)return r;if(t>(p?1:0)){for(n=r-1;n>=0;n--)if((l=o[n])&&!(2&l.__u)&&i==l.key&&s==l.type)return n;for(n=r+1;n<o.length;n++)if((l=o[n])&&!(2&l.__u)&&i==l.key&&s==l.type)return n}return-1}function Qs(e,o,r){r==null&&(r=""),o[0]=="-"?e.setProperty(o,r):e[o]=r}function It(e,o,r,t,n){var i,s;if(o=="style")if(typeof r=="string")e.style.cssText=r;else{if(typeof t=="string"&&(e.style.cssText=t=""),t)for(o in t)r&&o in r||Qs(e.style,o);if(r)for(o in r)t&&r[o]===t[o]||Qs(e.style,o,r[o])}else if(o[0]=="o"&&o[1]=="n")typeof r!="function"&&(r=null),(e.__e||(e.__e={}))[o]=r,r&&typeof t=="function"||(s=qn[o]||(qn[o]=Zb(o)),(e.__a||(e.__a={}))[o]=Mn,i=o!=(o=o.replace(Js,"$1")),(o=o.slice(2))[0]<"a"&&(o=o.toLowerCase()),r?e.addEventListener(o,s,i):e.removeEventListener(o,s,i));else{if(n=="http://www.w3.org/2000/svg")o=o.replace(/xlink(H|:h)/,"h").replace(/sName$/,"s");else if(o!="width"&&o!="height"&&o!="href"&&o!="list"&&o!="form"&&o!="tabIndex"&&o!="download"&&o!="rowSpan"&&o!="colSpan"&&o!="role"&&o!="popover"&&o in e)try{return void(e[o]=r??"")}catch{}if(typeof r=="function")return;r==null||r===!1&&o[4]!="-"?e.removeAttribute(o):e.setAttribute(o,o=="popover"&&r==1?"":r)}}function Zb(e){return function(o){var r=this.__e;if(r){if(r=r[e],o[Bt]==null)o[Bt]=Mn++;else if(o[Bt]<this.__a[e])return;return r(Oe.event?Oe.event(o):o)}}}function zn(e,o,r,t,n,i,s,l,p,d){var c,u,f,m,v,b,g,x,h,y,C,E,k,K,D,O,T,H,A=o.type;if(o.constructor!==Yr)return null;128&r.__u&&(p=32&r.__u,c=r.__c.__z)&&(o.__u|=p,u=i=[],c.nodeType==8?l=Ot(c,i):i.push(c),l=i[0]||l),(c=Oe.__b)&&c(o);e:if(typeof A=="function"){f=s.length;try{if(x=o.props,h=(c=A.prototype)&&c.render,y=(c=A.contextType)&&t[c.__c],C=c?y?y.props.value:c.__:t,(m=r.__c)?(o.__c=m,2&m.__g&&(m.__g|=1)):(h?o.__c=m=new A(x,C):(o.__c=m=new Qr(x,C),m.constructor=A,m.render=o$),y&&y.sub(m),m.state||(m.state={}),m.__n=t,m.__g|=8,m.__h=[],m.__k=[]),h&&(m.__s||(m.__s=m.state),A.getDerivedStateFromProps&&(m.__s==m.state&&(m.__s=Vo({},m.__s)),Vo(m.__s,A.getDerivedStateFromProps(x,m.__s)))),v=m.props,b=m.state,m.__v=o,r.__c){if(x!==v&&h&&!A.getDerivedStateFromProps&&m.componentWillReceiveProps&&m.componentWillReceiveProps(x,C),o.__v==r.__v&&!(8&m.__g)||!(4&m.__g)&&m.shouldComponentUpdate&&m.shouldComponentUpdate(x,m.__s,C)===!1){o.__v!=r.__v&&(m.props=x,m.state=m.__s,m.__g&=-9),o.__e=r.__e,o.__k=r.__k,o.__k.some(function(S){S&&(S.__=o)}),Nt.push.apply(m.__h,m.__k),m.__k=[],m.__h.length&&s.push(m),l=sr(r);break e}m.componentWillUpdate&&m.componentWillUpdate(x,m.__s,C),h&&m.componentDidUpdate&&m.__h.push(function(){m.componentDidUpdate(v,b,g)})}else h&&!A.getDerivedStateFromProps&&m.componentWillMount&&m.componentWillMount(),h&&m.componentDidMount&&m.__h.push(m.componentDidMount);m.context=C,m.props=x,m.__P=e,m.__g&=-5,E=Oe.__r,k=h?1:25;do m.__g&=-9,E&&E(o),c=m.render(m.props,m.state=m.__s,m.context);while(8&m.__g&&--k);h&&(Nt.push.apply(m.__h,m.__k),m.__k=[]),m.state=m.__s,m.getChildContext&&(t=Vo({},t,m.getChildContext())),h&&r.__c&&m.getSnapshotBeforeUpdate&&(g=m.getSnapshotBeforeUpdate(v,b)),K=c&&c.type===Ft&&c.key==null?c.props.children:c,x.__P&&(c=l,n=(e=x.__P).namespaceURI,p=i=null,r.props&&r.props.__P!=e&&(r.__k.some(function(S){S&&Vn(S,S)}),r.__k=null),l=r.__k&&sr(r,0)),l=el(e,K,o,r,t,n,i,s,l,p,d),x.__P&&(o.__e=null,l=c),o.__u&=-161,u&&u.some(ir),m.__h.length&&s.push(m),1&m.__g&&(m.__g&=-4)}catch(S){if(s.length=f,o.__v=null,p||i)if(S&&S.then){if(o.__u|=128|p,i){for(~(T=i.indexOf(l||void 0))||(T=i.length);(H=i[T-1])&&H.nodeType==8;)T--;for(;T<i.length;T++)if(H=i[T])if(i[T]=null,D){if(H==O)break}else{if(H.nodeType!=8)break;H.data.startsWith("$s")&&(O=Ot(D=H))}}if(!D){for(;l&&l.nodeType==8&&l.nextSibling;)l=l.nextSibling;D=l}(c=Ot(D=o.__c.__z||(o.__c.__z=D)))?(o.__e=D,l=c):o.__e=l,l=l&&l.nextSibling}else i&&i.some(ir);else o.__e=r.__e;o.__k||(o.__k=r.__k||[]),o.__k.some(function(N){N&&(N.__=o)}),S&&S.then||rl(o),(c=r.__c)&&c.__v!=o&&((o.__c=c).__v=o),Oe.__e(S,o,r)}}else l=o.__e=e$(r.__e,o,r,t,n,i,s,p,d,e);return(c=Oe.diffed)&&c(o),l}function Ot(e,o){if(e&&e.nodeType==8&&e.data.startsWith("$s"))for(var r=1;e=e.nextSibling;){if(e.nodeType==8){if(e.data.startsWith("$s"))r++;else if(e.data.startsWith("/$s")&&!--r)return e}o&&o.push(e)}}function rl(e){e&&(e.__c&&(e.__c.__g|=4),e.__k&&e.__k.some(rl))}function tl(e,o,r){for(var t=0;t<r.length;)Un(r[t++],r[t++],r[t++]);Oe.__c&&Oe.__c(o,e),e.some(function(n){try{e=n.__h,n.__h=[],e.some(function(i){i.call(n)})}catch(i){Oe.__e(i,n.__v)}})}function e$(e,o,r,t,n,i,s,l,p,d){var c,u,f,m,v,b,g,x,h=r.props||Mt,y=o.props,C=o.type;if(C=="svg"?n="http://www.w3.org/2000/svg":C=="math"?n="http://www.w3.org/1998/Math/MathML":n||(n="http://www.w3.org/1999/xhtml"),i){for(c=0;c<i.length;c++)if((v=i[c])&&(C?v.localName==C:v.nodeType==3)){e=v,i[c]=null;break}}if(!e){if(x=d.ownerDocument||document,!C)return x.createTextNode(y);e=x.createElementNS(n,C,y.is?y:d),l&&(Oe.__m&&Oe.__m(o,i),l=!1),i=null}if(C){if(d=C=="template"&&e.content||e,i=C=="textarea"&&y.defaultValue!=null?null:i&&jt.call(d.childNodes),!l&&i)for(h={},c=0;c<e.attributes.length;c++)h[(v=e.attributes[c]).name]=v.value;for(c in h)v=h[c],c=="dangerouslySetInnerHTML"?f=v:c=="children"||c in y||c=="value"&&"defaultValue"in y||c=="checked"&&"defaultChecked"in y||It(e,c,null,v,n);for(c in y)v=y[c],c=="children"?m=v:c=="dangerouslySetInnerHTML"?u=v:c=="value"?b=v:c=="checked"?g=v:l&&typeof v!="function"||h[c]===v||It(e,c,v,h[c],n);u?(l||f&&(u.__html==f.__html||u.__html==e.innerHTML)||(e.innerHTML=u.__html),o.__k=[]):(f&&(e.textContent=""),(C=="foreignObject"||n=="http://www.w3.org/1998/Math/MathML"&&Yb.test(C))&&(n="http://www.w3.org/1999/xhtml"),el(d,m,o,r,t,n,i,s,i?i[0]:r.__k&&sr(r,0),l,p),i&&i.some(ir)),l&&C!="textarea"||(c="value",C=="progress"&&b==null?e.removeAttribute(c):b==null||b===e[c]&&(C!="progress"||b)||It(e,c,b,h[c],n),c="checked",g!=null&&g!=e[c]&&It(e,c,g,h[c],n))}else h===y||l&&e.data==y||(e.data=y);return e}function Un(e,o,r,t){try{typeof e=="function"?o?o.__x=e(o)||1:t&&(t=t.__c||t.__e)&&(o=t.__x)&&(t.__x=null,typeof o=="function"?o():e(null)):e.current=o}catch(n){Oe.__e(n,r)}}function Vn(e,o,r){var t,n,i,s;if(Oe.unmount&&Oe.unmount(e),!(t=e.ref)||t.current&&t.current!=e.__e||Un(t,null,o,e),t=e.__c){if(t.componentWillUnmount)try{t.componentWillUnmount()}catch(l){Oe.__e(l,o)}t.__P=t.__n=null}if(t=e.__k)for(s=0;s<t.length;s++)t[s]&&Vn(t[s],o,typeof e.type!="function"||r&&!e.props.__P);r||((t=e.__c)&&(t=t.__z)&&(n=Ot(t,i=[]))&&(t==e.__e&&i.some(ir),ir(n),ir(t)),ir(e.__e)),e.__e=e.__c=e.__=null}function o$(e,o,r){return this.constructor(e,r)}function Ut(e,o){var r,t,n,i;Oe.__&&Oe.__(e,o),o.nodeType==9&&(o=o.documentElement),t=(r=e&&32&e.__u)?null:o.__k,o.__k=kr(Ft,{children:[e]}),n=[],i=[],zn(o,o.__k,t||Mt,Mt,o.namespaceURI,t?null:o.firstChild?jt.call(o.childNodes):null,n,t?t.__e:o.firstChild,r,i),tl(n,o.__k,i),o.__k.props.children=null}Oe={__e:function(e,o,r,t){for(var n,i,s;o=o.__;)if((n=o.__c)&&(o=n.__v)&&!(1&n.__g)){n.__g|=4;try{if((s=(i=n.constructor)&&i.getDerivedStateFromError)&&n.setState(i.getDerivedStateFromError(e)),n.componentDidCatch&&(n.componentDidCatch(e,t||{}),s=1),s&&8&n.__g)return void(n.__g|=2)}catch(l){e=l}}throw qt=0,e}},Ys=0,Wb=function(e){return e!=null&&e.constructor===Yr},Qr.prototype.setState=function(e,o){var r=this.__s;r&&r!=this.state||(r=this.__s=Vo({},this.state)),typeof e=="function"&&(e=e(Vo({},r),this.props)),e&&(Vo(r,e),this.__v&&(o&&this.__k.push(o),Ws(this)))},Qr.prototype.forceUpdate=function(e){this.__v&&(this.__g|=4,e&&this.__h.push(e),Ws(this))},Qr.prototype.render=Ft,Uo=[],qt=0,Xs=function(e,o){return e.__v.__b-o.__v.__b},Bt=Symbol(),Js=/(PointerCapture)$|Capture$/i,Mn=0,qn={},Qb=0;var nl=function(e,o,r,t){var n;o[0]=0;for(var i=1;i<o.length;i++){var s=o[i++],l=o[i]?(o[0]|=s?1:2,r[o[i++]]):o[++i];s===3?t[0]=l:s===4?t[1]=Object.assign(t[1]||{},l):s===5?(t[1]=t[1]||{})[o[++i]]=l:s===6?t[1][o[++i]]+=l+"":s?(n=e.apply(l,nl(e,l,r,["",null])),t.push(n),l[0]?o[0]|=2:(o[i-2]=0,o[i]=n)):t.push(l)}return t},al=new Map;function il(e){var o=al.get(this);return o||(o=new Map,al.set(this,o)),(o=nl(this,o.get(e)||(o.set(e,o=(function(r){for(var t,n,i=1,s="",l="",p=[0],d=function(f){i===1&&(f||(s=s.replace(/^\s*\n\s*|\s*\n\s*$/g,"")))?p.push(0,f,s):i===3&&(f||s)?(p.push(3,f,s),i=2):i===2&&s==="..."&&f?p.push(4,f,0):i===2&&s&&!f?p.push(5,0,!0,s):i>=5&&((s||!f&&i===5)&&(p.push(i,0,s,n),i=6),f&&(p.push(i,f,0,n),i=6)),s=""},c=0;c<r.length;c++){c&&(i===1&&d(),d(c));for(var u=0;u<r[c].length;u++)t=r[c][u],i===1?t==="<"?(d(),p=[p],i=3):s+=t:i===4?s==="--"&&t===">"?(i=1,s=""):s=t+s[0]:l?t===l?l="":s+=t:t==='"'||t==="'"?l=t:t===">"?(d(),i=1):i&&(t==="="?(i=5,n=s,s=""):t==="/"&&(i<5||r[c][u+1]===">")?(d(),i===3&&(p=p[0]),i=p,(p=p[0]).push(2,0,i),i=0):t===" "||t==="	"||t===`
`||t==="\r"?(d(),i=2):s+=t),i===3&&s==="!--"&&(i=4,p=p[0])}return d(),p})(e)),o),arguments,[])).length>1?o:o[0]}var a=il.bind(jn);var fl,wo,sl,Hn=Object.is,Jr=0,gl=[],Vt=[],to=Oe,ll=to.__r,dl=to.diffed,pl=to.__c,cl=to.unmount;function Kn(e){var o=fl++;to.__h&&to.__h(wo,o,Jr||e),Jr=0;var r=wo.__H||(wo.__H={__:[],__h:[]});return r.__[o]||(r.__[o]={})}function $(e){return Jr=1,bl(hl,e)}function bl(e,o,r){var t,n=Kn(2);return n.t=e,n.__c||(n.__=[r?r(o):hl(void 0,o),function(i){var s=(n.__N||n.__)[0],l=n.t(s,i);Hn(s,l)||(n.__N=[l,n.__[1]],n.__c.setState({}))}],n.__c=wo,wo.__f||(wo.__f=!0,wo.shouldComponentUpdate=(t=wo.shouldComponentUpdate,function(i,s,l){var p=this.__H;if(!p)return!0;var d=!1,c=this.props!=i;if(p.__.some(function(f){f.__N&&(d=!0,Hn(f.__[0],f.__N[0])||(c=!0))}),t){var u=t.call(this,i,s,l);return d?u||c:u}return!d||c}))),n.__}function Q(e,o){var r=Kn(3);!to.__s&&vl(r.__H,o)&&(r.__P=!0,r.__=e,r.u=o,wo.__H.__h.push(r))}function Re(e){return Jr=5,Wn(function(){return{current:e}},[])}function Wn(e,o){var r=Kn(7);return vl(r.__H,o)&&(r.__=e(),r.__H=o),r.__}function Zr(e,o){return Jr=8,Wn(function(){return e},o)}function $l(e){for(var o,r=[],t=function(){try{Xr(o)}catch(n){e?to.__e(n,{__:(o=o.__P)&&o.__v}):(o.__c=function(){throw n},r.push(o))}};o=Vt.shift();)t();Vt=r}function r$(){var e;do for($l(1);e=gl.shift();){var o=e.__H;if(e.__P&&o)try{o.__h.some(Xr),o.__h.some(Gn),o.__h=[]}catch(r){o.__h=[],to.__e(r,e.__v)}}while(Vt.length)}to.__k=$l,to.__r=function(e){ll&&ll(e);var o=e.__c,r=o.__H;r&&(wo==o?o.__h=[]:(r.__h.some(Xr),r.__h.some(Gn)),r.__h=[],r.__.some(function(t){t.__N&&(t.__=t.__N),t.u=t.__N=void 0})),wo=o,fl=0},to.diffed=function(e){dl&&dl(e);var o=e.__c;o&&o.__H&&(o.__H.__h.length&&ml(gl.push(o)),o.__H.__.some(function(r){r.u&&(r.__H=r.u)})),wo=null},to.__c=function(e,o){o.some(function(r){try{r.__h.some(Xr),r.__h=r.__h.filter(function(t){return!t.__||Gn(t)})}catch(t){r.__h=[function(){throw t}]}}),pl&&pl(e,o)},to.unmount=function(e){cl&&cl(e);var o,r,t=e.__c;t&&t.__H&&(t.__H.__.some(function(n){try{if(n.__P&&n.__c){if(r===void 0){for(r=e.__;r&&(!r.__c||!r.__c.__P);)r=r.__;r=r&&r.__c}n.__P=r,ml(Vt.push(n))}else Xr(n)}catch(i){o=i}}),t.__H=void 0,o&&to.__e(o,t.__v))};var ul=typeof requestAnimationFrame=="function";function t$(e){var o=function(){clearTimeout(r),ul&&cancelAnimationFrame(t),setTimeout(e)},r=setTimeout(o,35),t=ul&&requestAnimationFrame(o)}function ml(e){e!=1&&sl==to.requestAnimationFrame||((sl=to.requestAnimationFrame)||t$)(r$)}function Xr(e){var o=e.__c;typeof o=="function"&&(e.__c=void 0,o())}function Gn(e){e.__c=e.__()}function vl(e,o){return!e||e.length!=o.length||o.some(function(r,t){return!Hn(r,e[t])})}function hl(e,o){return typeof o=="function"?o(e):o}var a$={primary:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-transparent bg-accion font-semibold whitespace-nowrap no-underline text-accion-texto transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:bg-sol group-[&]/page-header-portada:hover:bg-marfil! [&:hover:not(:disabled)]:bg-accion-2 group-[&]/page-header-portada:text-marca-tinta group-[&]/page-header-portada:hover:text-marca-tinta! [&:hover:not(:disabled)]:text-accion-texto active:[scale:0.98] disabled:cursor-not-allowed disabled:border-control/45 disabled:bg-hundido disabled:text-suave [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60",secondary:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-control/45 bg-superficie font-semibold whitespace-nowrap no-underline text-tinta transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:[border-color:color-mix(in_srgb,_#fff_35%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[border-color:color-mix(in_oklab,_var(--color-white)_35%,_transparent)] [&:hover:not(:disabled)]:border-control [&:hover:not(:disabled)]:bg-hundido group-[&]/page-header-portada:text-white group-[&]/page-header-portada:hover:text-white! [&:hover:not(:disabled)]:text-tinta active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 group-[&]/page-header-portada:[background-color:color-mix(in_srgb,_#fff_12%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_12%,_transparent)] group-[&]/page-header-portada:hover:[background-color:color-mix(in_srgb,_#fff_22%,_transparent)]! group-[&]/page-header-portada:hover:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_22%,_transparent)]!",danger:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-error/45 bg-superficie font-semibold whitespace-nowrap no-underline text-error transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 [&:hover:not(:disabled)]:border-error in-[dialog]:border-transparent [&:hover:not(:disabled)]:bg-error-tenue in-[dialog]:bg-error in-[dialog]:[&:hover:not(:disabled)]:bg-error in-[dialog]:text-accion-texto active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 in-[dialog]:[&:hover:not(:disabled)]:[--tw-brightness:brightness(92%)] in-[dialog]:[&:hover:not(:disabled)]:[filter:var(--tw-blur,)_var(--tw-brightness,)_var(--tw-contrast,)_var(--tw-grayscale,)_var(--tw-hue-rotate,)_var(--tw-invert,)_var(--tw-saturate,)_var(--tw-sepia,)_var(--tw-drop-shadow,)]",ghost:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-transparent bg-transparent font-semibold whitespace-nowrap no-underline text-accion transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/shell-user:flex-1 group-[&]/shell-user:min-h-7 group-[&]/login-card:mt-1 group-[&]/shell-user:px-2 group-[&]/table:in-[td]:px-1.5 group-[&]/shell-user:hover:bg-nav-pasa [&:hover:not(:disabled)]:bg-accion-tenue group-[&]/shell-user:text-nota group-[&]/shell-user:text-nav-texto group-[&]/shell-user:hover:text-nav-fuerte active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60"},n$={primary:"inline-flex items-center justify-center gap-1.5 min-h-7 py-1 px-2.5 border rounded-lg border-transparent bg-accion font-semibold whitespace-nowrap no-underline text-nota text-accion-texto transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:bg-sol group-[&]/page-header-portada:hover:bg-marfil! [&:hover:not(:disabled)]:bg-accion-2 group-[&]/page-header-portada:text-marca-tinta group-[&]/page-header-portada:hover:text-marca-tinta! [&:hover:not(:disabled)]:text-accion-texto active:[scale:0.98] disabled:cursor-not-allowed disabled:border-control/45 disabled:bg-hundido disabled:text-suave [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60",secondary:"inline-flex items-center justify-center gap-1.5 min-h-7 py-1 px-2.5 border rounded-lg border-control/45 bg-superficie font-semibold whitespace-nowrap no-underline text-nota text-tinta transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:[border-color:color-mix(in_srgb,_#fff_35%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[border-color:color-mix(in_oklab,_var(--color-white)_35%,_transparent)] [&:hover:not(:disabled)]:border-control [&:hover:not(:disabled)]:bg-hundido group-[&]/page-header-portada:text-white group-[&]/page-header-portada:hover:text-white! [&:hover:not(:disabled)]:text-tinta active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 group-[&]/page-header-portada:[background-color:color-mix(in_srgb,_#fff_12%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_12%,_transparent)] group-[&]/page-header-portada:hover:[background-color:color-mix(in_srgb,_#fff_22%,_transparent)]! group-[&]/page-header-portada:hover:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_22%,_transparent)]!",danger:"inline-flex items-center justify-center gap-1.5 min-h-7 py-1 px-2.5 border rounded-lg border-error/45 bg-superficie font-semibold whitespace-nowrap no-underline text-nota text-error transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 [&:hover:not(:disabled)]:border-error in-[dialog]:border-transparent [&:hover:not(:disabled)]:bg-error-tenue in-[dialog]:bg-error in-[dialog]:[&:hover:not(:disabled)]:bg-error in-[dialog]:text-accion-texto active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 in-[dialog]:[&:hover:not(:disabled)]:[--tw-brightness:brightness(92%)] in-[dialog]:[&:hover:not(:disabled)]:[filter:var(--tw-blur,)_var(--tw-brightness,)_var(--tw-contrast,)_var(--tw-grayscale,)_var(--tw-hue-rotate,)_var(--tw-invert,)_var(--tw-saturate,)_var(--tw-sepia,)_var(--tw-drop-shadow,)]",ghost:"inline-flex items-center justify-center gap-1.5 min-h-7 py-1 px-2.5 border rounded-lg border-transparent bg-transparent font-semibold whitespace-nowrap no-underline text-nota text-accion transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/shell-user:flex-1 group-[&]/shell-user:min-h-7 group-[&]/login-card:mt-1 group-[&]/shell-user:px-2 group-[&]/table:in-[td]:px-1.5 group-[&]/shell-user:hover:bg-nav-pasa [&:hover:not(:disabled)]:bg-accion-tenue group-[&]/shell-user:text-nota group-[&]/shell-user:text-nav-texto group-[&]/shell-user:hover:text-nav-fuerte active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60"};function _({children:e,type:o="button",variant:r="primary",size:t="md",disabled:n=!1,busy:i=!1,onClick:s}){let l=p=>p.preventDefault();return a`<button
    type=${o}
    class=${(t==="sm"?n$:a$)[r]}
    disabled=${n}
    aria-disabled=${i?"true":void 0}
    aria-busy=${i?"true":void 0}
    onClick=${i?l:s}
  >
    ${i?a`<span class="inline-block max-w-2xl w-3.5 h-3.5 border-2 rounded-full border-current border-r-transparent [background:none] [background-repeat:no-repeat] [background-image:none] animate-[gira_0.7s_linear_infinite] group-[&]/center:w-72" aria-hidden="true"></span>`:null}${e}
  </button>`}function G({small:e=!1,label:o="Cargando"}){return a`<span class=${e?"inline-block max-w-2xl w-3.5 h-3.5 border-2 rounded-full border-current border-r-transparent [background:none] [background-repeat:no-repeat] [background-image:none] animate-[gira_0.7s_linear_infinite] group-[&]/center:w-72":"block h-28 w-full max-w-2xl rounded-lg [background:linear-gradient(var(--linea)_0_0)_0_0_/_38%_14px,_linear-gradient(var(--linea)_0_0)_0_34px_/_100%_12px,_linear-gradient(var(--linea)_0_0)_0_60px_/_92%_12px,_linear-gradient(var(--linea)_0_0)_0_86px_/_74%_12px] animate-[brillo_1.3s_ease-in-out_infinite] [background-repeat:no-repeat] group-[&]/center:w-72"} role="status"><span class="sr-only">${o}</span></span>`}function L({title:e,detail:o,problems:r,requestId:t,onRetry:n,action:i}){return a`<div class="group/banner-error px-3.5 py-2.5 rounded-lg bg-error-tenue" role="alert">
    <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">${e}</p>
    ${o?a`<p class="mt-0.5 text-nota">${o}</p>`:null}
    ${r?.length?a`<ul class="mt-0.5 pl-5 list-disc text-nota">${r.map(s=>a`<li key=${s}>${s}</li>`)}</ul>`:null}
    ${t?a`<p class="mt-0.5 text-nota">Referencia: <code>${t}</code></p>`:null}
    ${n||i?a`<div class="flex gap-2 mt-2.5">
            ${i?a`<${_} variant="secondary" onClick=${i.onClick}>${i.label}<//>`:null}
            ${n?a`<${_} variant="secondary" onClick=${n}>Reintentar<//>`:null}
          </div>`:null}
  </div>`}function _l({toasts:e,onDismiss:o}){return a`<div class="fixed right-4 bottom-13 z-50 grid gap-2 [width:min(21rem,_calc(100vw_-_2rem))] print:hidden!" aria-live="polite">
    ${e.map(r=>a`<div key=${r.id} class=${r.kind==="error","flex items-start gap-2.5 px-3.5 py-2.5 border rounded-lg border-linea bg-superficie shadow-alta animate-entra [&::before]:[content:var(--texto-visto)] [&::before]:grid [&::before]:place-items-center [&::before]:w-5 [&::before]:h-5 [&::before]:rounded-full [&::before]:bg-ok-tenue [&::before]:text-nota [&::before]:font-bold [&::before]:text-ok [&::before]:shrink-0"} role=${r.kind==="error"?"alert":"status"}>
        <div class="flex-1 min-w-0">
          <p class="font-semibold">${r.title}</p>
          ${r.detail?a`<p class="wrap-anywhere text-nota text-suave">${r.detail}</p>`:null}
          ${r.reference?a`<p class="wrap-anywhere text-nota text-suave">Referencia: <code>${r.reference}</code></p>`:null}
        </div>
        <button type="button" class="border-0 bg-transparent text-lg leading-4 text-tenue hover:text-tinta" aria-label="Cerrar aviso" onClick=${()=>o(r.id)}>×</button>
      </div>`)}
  </div>`}var Qn={INVALID_ARGUMENT:"Los datos no son válidos",NOT_FOUND:"No existe",FORBIDDEN:"Operación no permitida",AMBIGUOUS_ID:"El ID está repetido en dos archivos",VERSION_CONFLICT:"La entrada cambió desde que se abrió",POSSIBLE_DUPLICATE:"Ya existe algo muy parecido",WRONG_PROJECT:"El repositorio es de otro proyecto",VALIDATION_FAILED:"No cumple las reglas del vault",SECRET_DETECTED:"El contenido parece incluir un secreto",SENSITIVE_CHANGE:"El cambio necesita una propuesta",TOO_LARGE:"Supera el tamaño permitido",WRITE_FAILED:"No se pudo guardar el cambio",VAULT_NOT_INITIALIZED:"El vault no está inicializado",RATE_LIMITED:"Demasiadas solicitudes; espere un minuto",INVALID_CREDENTIALS:"Usuario o contraseña incorrectos",ACCOUNT_LOCKED:"Demasiados intentos fallidos",PASSWORD_CHANGE_REQUIRED:"Cambie la contraseña temporal para seguir",TOTP_REQUIRED:"Falta el código de verificación",SECOND_FACTOR_REQUIRED:"Configure el segundo factor para seguir",SECOND_FACTOR_ON_SERVER:"Active el segundo factor desde el propio servidor",CONFIRMATION_REQUIRED:"Confirme con el código de su segundo factor para seguir",INCOMPLETE_SAMPLE:"Abra todas las entradas de la muestra antes de aceptar el grupo",OWN_ENTRY:"Quien la escribió o la editó por última vez no la verifica",NO_PUBLIC_URL:"Falta la dirección del servidor",TOO_MANY_REPORTS:"Demasiados reportes en una hora",EVIDENCE_NOT_FOUND:"Sus commits no están en la rama: devuélvala a su autor",LOCKS_OUT_SESSION:"Con ese cambio usted quedaría afuera del panel",NO_BACKUP_KEY:"Falta la clave del respaldo",BACKUP_RUNNING:"Ya hay un respaldo o una prueba en curso",LAST_ADMIN:"Es el último administrador de todos los proyectos",NOT_EMPTY:"Todavía tiene contenido: archívelo",BUSY:"El servidor está ocupado; intente de nuevo en unos segundos",DATABASE_UNAVAILABLE:"La base de cuentas no está disponible",NOT_CONFIGURED:"Falta configurarlo en el servidor",GRAPH_SHRUNK:"El grafo nuevo tiene muchos menos nodos que el actual",BUILDER_OFF:"El constructor está apagado",BUILDER_ERROR:"El constructor no pudo responder",UNAUTHORIZED:"La sesión no es válida o venció",NETWORK:"No se pudo conectar con el servidor",ABORTED:"Se canceló el envío",INTERNAL:"Error interno del servidor"},ce=class extends Error{constructor(o,r,t,n,i,s){super(t),this.status=o,this.code=r,this.details=n,this.requestId=i,this.suggestion=s}};function Ht(e,o){let t=(e instanceof ce?e.details:void 0)?.[o];return Array.isArray(t)?t:[]}function i$(e){return typeof e=="string"?e:typeof e?.field=="string"&&typeof e.message=="string"?`${e.field}: ${e.message}`:void 0}function s$(e){return e.code==="INVALID_CREDENTIALS"&&e.details?.factor==="totp"}function Le(e){if(e instanceof ce){let o=s$(e)?"Código de verificación incorrecto":Qn[e.code]??Qn.INTERNAL,r=[...Ht(e,"problemas"),...Ht(e,"hallazgos"),...Ht(e,"motivos")].map(i$).filter(t=>t!==void 0);return{title:o,...e.message&&e.message!==o?{detail:e.message}:{},...e.requestId?{requestId:e.requestId}:{},...r.length?{problems:r}:{}}}return{title:Qn.INTERNAL,detail:e instanceof Error?e.message:String(e)}}function Gt(e){let o=e instanceof ce?e.details:void 0;return(Array.isArray(o?.similar)?o.similar:[]).filter(t=>typeof t?.id=="string").map(t=>({id:String(t.id),titulo:String(t.titulo??""),...typeof t.proyecto=="string"?{proyecto:t.proyecto}:{},...typeof t.estado=="string"?{estado:t.estado}:{},...Array.isArray(t.motivos)?{motivos:t.motivos.filter(n=>typeof n=="string")}:{}}))}function yl(e){let o={};for(let r of Ht(e,"problemas"))typeof r?.campo=="string"&&typeof r.mensaje=="string"&&!o[r.campo]&&(o[r.campo]=r.mensaje);return o}var Kt={lector:0,contribuidor:1,revisor:2,admin:3};function le(e,o){let r=Kt[e];return r!==void 0&&r>=Kt[o]}function Ho(e){return!!(e&&le(e.role,"admin")&&e.projects?.includes("*"))}var Zn="/login",lr=Zn,Io=0,Yn=null,Xn=new Set;function et(){return typeof history>"u"?void 0:history}function Jn(){return typeof location>"u"?"":`${location.pathname}${location.search}`}function xl(e){let o=e?.kb;return typeof o=="string"&&o.startsWith("/")?o:void 0}function wl(e){let o=e?.step;return Number.isInteger(o)?o:void 0}function ei(){et()?.replaceState({kb:lr,step:Io},"",Jn())}function l$(){let e=et()?.state;lr=xl(e)??Zn,Io=wl(e)??0,ei()}l$();function io(){return lr}function kl(e){lr=e;for(let o of Xn)o(e)}function Ie(e,o={}){e!==lr&&Qt()&&(o.replace?et()?.replaceState({kb:e,step:Io},"",Jn()):et()?.pushState({kb:e,step:++Io},"",Jn()),kl(e))}function No(e,o){io()===e&&Ie(o)}var ze="./";function Ye(e){return o=>{o.defaultPrevented||o.button!==0||o.metaKey||o.ctrlKey||o.shiftKey||o.altKey||(o.preventDefault(),Ie(e))}}function Lo(e,o){let r=new URLSearchParams;for(let[n,i]of Object.entries(o))i&&r.set(n,i);let t=r.toString();return t?`${e}?${t}`:e}function Wt(e,o){lr=Lo(e,o),ei()}function El(e){let o=e.indexOf("?");return o<0?{}:Object.fromEntries(new URLSearchParams(e.slice(o+1)))}function ho(e){Yn=e}function Qt(){return Yn===null||Yn()}function d$(e){let o=r=>{let t=xl(r.state)??Zn,n=wl(r.state);if(t===lr){Io=n??Io;return}if(!Qt()){n!==void 0&&n!==Io?et()?.go(Io-n):ei();return}Io=n??Io,kl(t)};return Xn.add(e),addEventListener("popstate",o),()=>{Xn.delete(e),removeEventListener("popstate",o)}}function Sl(){let[e,o]=$(io);return Q(()=>d$(o),[]),e}function Yt(e,o){let r=e.split("/").filter(Boolean),t=o.split("?")[0]?.split("/").filter(Boolean)??[];if(r.length!==t.length)return;let n={};for(let[i,s]of r.entries()){let l=t[i]??"";if(s.startsWith(":"))n[s.slice(1)]=l;else if(s!==l)return}return n}function Xt(e){let o=e,r=new Set;return{get:()=>o,set(t){o={...o,...typeof t=="function"?t(o):t};for(let n of r)n()},subscribe(t){return r.add(t),()=>{r.delete(t)}}}}function mo(e,o){let[,r]=$(0);return Q(()=>e.subscribe(()=>r(t=>t+1)),[e]),o(e.get())}var Se=Xt({session:null,signIn:null,toasts:[],confirmation:null}),Go="kb.panel.token";var p$=14,c$=864e5;function Jt(){let e=Se.get().session?.user.user;try{sessionStorage.removeItem(Go)}catch{}ho(null),Se.set({session:null,signIn:{reason:"expired",returnTo:io(),user:e}}),Ie("/login",{replace:!0})}var u$="kbp_";function ko(e){return!!e?.token.startsWith(u$)}function Cl(){let e=Se.get().session;e&&!e.mustChange&&Se.set({session:{...e,mustChange:!0}}),Ie("/cuenta",{replace:!0})}function Tl(){let e=Se.get().session;e&&!e.mustEnroll&&Se.set({session:{...e,mustEnroll:!0}}),Ie("/cuenta",{replace:!0})}function m$(e,o){if(!e)return;let r=Math.floor((Date.parse(e)-o)/c$);if(!(r>p$))return`Su token vence ${r<=0?"hoy":`en ${r} día(s)`}`}function Al(e,o){if(!e||ko(e))return;let r=m$(e.user.expires,o);if(r)return le(e.user.role,"admin")?{text:`${r}.`,action:{to:`/usuarios/${e.user.user}`,label:"Renovar el token"}}:{text:`${r}: pida al administrador que lo renueve.`}}var oi="/api/admin";function ri(e){return`Bearer ${e??Se.get().session?.token??""}`}var f$=new Set(["INVALID_CREDENTIALS","TOTP_REQUIRED"]),Pl=Date.now();function Dl(e){let o=()=>{Pl=Date.now()};e.addEventListener("pointerdown",o,!0),e.addEventListener("keydown",o,!0)}function ti(e=Date.now()){return Math.max(0,Math.floor((e-Pl)/1e3))}var ot;function Il(e){ot=e}function Bl(e){return _o("POST","/me/confirmar",{json:{codigo:e.trim()}})}function ai(e,o,r,t){if(e===401&&!f$.has(r?.error?.code))throw t&&Jt(),new ce(401,"UNAUTHORIZED","El token no es válido, venció o fue revocado");if(e===403&&r?.error?.code==="PASSWORD_CHANGE_REQUIRED"&&t&&Cl(),e===403&&r?.error?.code==="SECOND_FACTOR_REQUIRED"&&t&&Tl(),e===431)throw new ce(431,"TOO_LARGE","La dirección de la solicitud es demasiado larga: acorte los textos que la acompañan");if(e<200||e>299||!r?.ok){let n=r?.error??{};throw new ce(e,n.code??"INTERNAL",n.message??o,n.details,n.request_id,n.sugerencia)}return r.data}async function _o(e,o,r={}){try{return await Rl(e,o,r)}catch(t){if(!(t instanceof ce&&t.code==="CONFIRMATION_REQUIRED"&&!r.anonymous&&!r.token)||!ot||!await ot())throw t;return Rl(e,o,r)}}var g$=3e4,rt=5*6e4;async function Rl(e,o,r){let t=r.anonymous?{}:{authorization:ri(r.token),"x-kb-inactivo":String(ti())};r.json!==void 0&&(t["content-type"]="application/json");let n=r.timeoutMs??g$,i;try{i=await fetch(`${oi}${o}`,{method:e,headers:t,body:r.json===void 0?void 0:JSON.stringify(r.json),signal:AbortSignal.timeout(n)})}catch(l){throw l instanceof DOMException&&l.name==="TimeoutError"?new ce(0,"TIMEOUT",`El servidor no respondió en ${Math.round(n/1e3)} s: se dejó de esperar. Vuelva a intentarlo; si sigue, avise al administrador.`):new ce(0,"NETWORK",l instanceof Error?l.message:String(l))}let s=await i.json().catch(()=>{});return ai(i.status,i.statusText,s,!r.token&&!r.anonymous)}async function b$(e,o,r,t){try{return await Ll(e,o,r,t)}catch(n){if(!(n instanceof ce&&n.code==="CONFIRMATION_REQUIRED")||!ot||!await ot())throw n;return Ll(e,o,r,t)}}function Ll(e,o,r,t){return new Promise((n,i)=>{let s=new XMLHttpRequest;s.open("POST",`${oi}${e}`),s.setRequestHeader("authorization",ri()),s.setRequestHeader("x-kb-inactivo",String(ti())),s.setRequestHeader("content-type","application/octet-stream"),s.upload.onprogress=l=>{l.lengthComputable&&r(l.loaded,l.total)},s.onload=()=>{let l;try{l=JSON.parse(s.responseText)}catch{l=void 0}try{n(ai(s.status,s.statusText,l,!0))}catch(p){i(p)}},s.onerror=()=>i(new ce(0,"NETWORK","Se cortó la conexión mientras se enviaba el archivo")),s.onabort=()=>i(new ce(0,"ABORTED","Se canceló el envío del archivo")),t?.addEventListener("abort",()=>s.abort()),s.send(o)})}async function $$(e){let o;try{o=await fetch(`${oi}${e}`,{headers:{authorization:ri(),"x-kb-inactivo":String(ti())}})}catch(r){throw new ce(0,"NETWORK",r instanceof Error?r.message:String(r))}return o.ok||ai(o.status,o.statusText,await o.json().catch(()=>{}),!0),{blob:await o.blob(),disposition:o.headers.get("content-disposition")??"",integro:o.headers.get("x-kb-integro")!=="false"}}var M={get:(e,o={})=>_o("GET",e,o),post:(e,o,r={})=>_o("POST",e,{json:o??{},...r}),patch:(e,o)=>_o("PATCH",e,{json:o}),put:(e,o)=>_o("PUT",e,{json:o}),del:e=>_o("DELETE",e),upload:b$,download:$$};function q({id:e,value:o,onInput:r,type:t="text",autocomplete:n,placeholder:i,min:s,max:l,maxLength:p,invalid:d=!1,describedBy:c,required:u=!1,disabled:f=!1,autofocus:m=!1}){let v=Re(null);return Q(()=>{m&&v.current?.focus()},[]),a`<input
    id=${e}
    ref=${v}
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
    required=${u}
    disabled=${f}
    spellcheck=${!1}
  />`}var v$={1:"mt-0 mb-3 text-grande font-titulo [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0 group-[&]/page-header-portada:leading-9 group-[&]/page-header-portada:text-[1.75rem]",2:"mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0",3:"mt-0 mb-3 text-cuerpo font-semibold [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0"};function P({level:e=1,id:o,focusable:r=!1,children:t}){return a`<${`h${e}`} id=${o} class=${v$[e]} tabindex=${r?"-1":void 0}>${t}<//>`}function ke({id:e,open:o,title:r,description:t,confirmLabel:n,tone:i="primary",busy:s=!1,onConfirm:l,onCancel:p,children:d}){let c=Re(null);Q(()=>{let m=c.current;m&&(o&&!m.open&&m.showModal(),!o&&m.open&&m.close())},[o]);let u=m=>{m.preventDefault(),s||p()},f=m=>{m.preventDefault(),s||l()};return a`<dialog id=${e} ref=${c} class="max-w-md p-5 border rounded-xl border-linea bg-superficie text-tinta shadow-alta [width:calc(100%_-_2rem)] [&:modal]:m-auto backdrop:bg-velo open:animate-cae backdrop:animate-[aparece_0.18s_var(--ease-suave)_both]" aria-labelledby=${`${e}-title`} aria-describedby=${`${e}-description`} onCancel=${u}>
    <form class="group/dialog-body grid gap-3.5 group-[&]/palette:gap-0" onSubmit=${f} noValidate>
      <${P} level=${2} id=${`${e}-title`}>${r}<//>
      <p id=${`${e}-description`}>${t}</p>
      ${d}
      <div class="group/actions flex flex-wrap items-center gap-2 justify-end group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${_} variant="secondary" disabled=${s} onClick=${p}>Cancelar<//>
        <${_} type="submit" variant=${i} busy=${s}>${n}<//>
      </div>
    </form>
  </dialog>`}function h$(e,o,r){let t=[...(r.describedBy??"").split(" "),o.hint?`${e}-hint`:"",o.error?`${e}-error`:""].filter(Boolean);return{invalid:!!(r.invalid||o.error),describedBy:[...new Set(t)].join(" ")||void 0}}function w({id:e,label:o,hint:r,error:t,wide:n=!1,children:i}){let s=zt(i).map(l=>typeof l=="object"&&typeof l.type=="function"&&l.props.id===e?Fn(l,h$(e,{hint:r,error:t},l.props)):l);return a`<div class=${n?"grid content-start gap-1 min-w-0 @min-[28rem]:group-[&]/filters:[grid-column:span_2_/_span_2]":"grid content-start gap-1 min-w-0"} data-campo>
    <label class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]" for=${e}>${o}</label>
    ${s}
    ${r?a`<p id=${`${e}-hint`} class="wrap-anywhere text-nota text-tenue">${r}</p>`:null}
    ${t?a`<p id=${`${e}-error`} class="text-nota font-medium text-error animate-cae">${t}</p>`:null}
  </div>`}function Ol(){return new Promise(e=>Se.set({confirmation:{resolve:e}}))}function ql(){let e=mo(Se,d=>d.confirmation),[o,r]=$(""),[t,n]=$(void 0),[i,s]=$(!1),l=d=>{e?.resolve(d),Se.set({confirmation:null}),r(""),n(void 0)};return a`<${ke}
    id="confirmar-sesion"
    open=${e!==null}
    title="Confirme que es usted"
    description="Esta operación es de alto riesgo: escriba el código de su segundo factor. La confirmación vale 5 minutos."
    confirmLabel="Confirmar"
    busy=${i}
    onConfirm=${async()=>{if(!o.trim()){n("Escriba el código.");return}s(!0);try{await Bl(o),l(!0)}catch(d){let{title:c,detail:u}=Le(d);n(u?`${c}: ${u}`:c)}finally{s(!1)}}}
    onCancel=${()=>l(!1)}
  >
    <${w}
      id="confirmar-codigo"
      label="Código de verificación"
      hint="Los 6 números de su aplicación de autenticación, o uno de sus códigos de respaldo."
      error=${t}
    >
      <${q} id="confirmar-codigo" value=${o} onInput=${r} autocomplete="one-time-code" maxLength=${12} describedBy="confirmar-codigo-hint" required autofocus />
    <//>
  <//>`}function Zt(e,o){let r=e.getElementById(o);return r?(r.focus(),!0):!1}var ni="kb-tema",Ml=[{value:"sistema",label:"Del sistema"},{value:"claro",label:"Claro"},{value:"oscuro",label:"Oscuro"}];function ii(e){try{let o=e?.getItem(ni);return o==="claro"||o==="oscuro"?o:"sistema"}catch{return"sistema"}}function _$(e,o){return e==="claro"||e==="oscuro"?e:o?"oscuro":"claro"}function si(e,{storage:o,root:r,systemDark:t}){try{e==="sistema"?o?.removeItem(ni):o?.setItem(ni,e)}catch{}let n=_$(e,t);return r.setAttribute("data-tema",n),n}function dr(){try{return window.localStorage}catch{return}}function Nl(){return typeof window.matchMedia=="function"&&window.matchMedia("(prefers-color-scheme: dark)").matches}function jl(){if(typeof window.matchMedia!="function")return()=>{};let e=window.matchMedia("(prefers-color-scheme: dark)"),o=()=>{let r=dr();ii(r)==="sistema"&&si("sistema",{storage:r,root:document.documentElement,systemDark:e.matches})};return e.addEventListener("change",o),()=>e.removeEventListener("change",o)}var zl="kb-fijados",Ul="kb-plegado",Vl=12;function Fl(e){try{return JSON.parse(dr()?.getItem(e)??"null")}catch{return null}}function Hl(e,o){try{dr()?.setItem(e,JSON.stringify(o))}catch{}}function y$(e){return Array.isArray(e)?e.filter(o=>typeof o?.codigo=="string"&&typeof o.titulo=="string").map(({codigo:o,titulo:r,familia:t})=>({codigo:o,titulo:r,...typeof t=="string"&&t?{familia:t}:{}})).slice(0,Vl):[]}var Po=Xt({pinned:y$(Fl(zl)),folded:Fl(Ul)===!0});function Gl({codigo:e,titulo:o,familia:r}){let t=Po.get().pinned,n=t.some(i=>i.codigo===e)?t.filter(i=>i.codigo!==e):[{codigo:e,titulo:o,...r?{familia:r}:{}},...t].slice(0,Vl);Hl(zl,n),Po.set({pinned:n})}function Kl(){let e=!Po.get().folded;Hl(Ul,e),Po.set({folded:e})}var x$={inicio:()=>a`<path d="M5.5 4h4A1.5 1.5 0 0 1 11 5.5v4A1.5 1.5 0 0 1 9.5 11h-4A1.5 1.5 0 0 1 4 9.5v-4A1.5 1.5 0 0 1 5.5 4z" /><path
      d="M14.5 4h4A1.5 1.5 0 0 1 20 5.5v4a1.5 1.5 0 0 1-1.5 1.5h-4A1.5 1.5 0 0 1 13 9.5v-4A1.5 1.5 0 0 1 14.5 4zM5.5 13h4a1.5 1.5 0 0 1 1.5 1.5v4A1.5 1.5 0 0 1 9.5 20h-4A1.5 1.5 0 0 1 4 18.5v-4A1.5 1.5 0 0 1 5.5 13zM14.5 13h4a1.5 1.5 0 0 1 1.5 1.5v4a1.5 1.5 0 0 1-1.5 1.5h-4a1.5 1.5 0 0 1-1.5-1.5v-4a1.5 1.5 0 0 1 1.5-1.5z"
    />`,proyectos:()=>a`<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H9l2 2h7.5A2.5 2.5 0 0 1 21 9.5v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z" />`,documentos:()=>a`<path d="M14 3H7.5A2.5 2.5 0 0 0 5 5.5v13A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V8z" /><path d="M14 3v5h5M9 13h6M9 17h4" />`,entradas:()=>a`<path d="M9 6h11M9 12h11M9 18h11" /><circle cx="4.5" cy="6" r="1" /><circle cx="4.5" cy="12" r="1" /><circle cx="4.5" cy="18" r="1" />`,propuestas:()=>a`<path d="M4 7h13M13 3l4 4-4 4M20 17H7M11 13l-4 4 4 4" />`,verificacion:()=>a`<circle cx="12" cy="12" r="9" /><path d="M8 12.5l2.7 2.7L16 9.8" />`,usuarios:()=>a`<circle cx="9" cy="8" r="3.5" /><path d="M3 20a6 6 0 0 1 12 0M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.5a6 6 0 0 1 3 5.5" />`,auditoria:()=>a`<rect x="8.5" y="3" width="7" height="4" rx="1" /><path d="M8.5 5H6.5A2.5 2.5 0 0 0 4 7.5v11A2.5 2.5 0 0 0 6.5 21h11a2.5 2.5 0 0 0 2.5-2.5v-11A2.5 2.5 0 0 0 17.5 5h-2M8 12h8M8 16h5" />`,salud:()=>a`<path d="M3 12h4l2.5-6 5 12 2.5-6h4" />`,grafos:()=>a`<circle cx="6" cy="6" r="2.5" /><circle cx="18" cy="8" r="2.5" /><circle cx="10" cy="18" r="2.5" /><path d="M8.5 6.4l7 1.2M7 8.3l2 7.3M16.4 10l-4.6 6" />`,buscar:()=>a`<circle cx="11" cy="11" r="7" /><path d="M20 20l-3.8-3.8" />`,indicadores:()=>a`<path d="M4 20h16M7 16v-5M12 16V6M17 16v-8" />`,abajo:()=>a`<path d="M6 9.5l6 6 6-6" />`,crear:()=>a`<path d="M12 5v14M5 12h14" />`,fijar:()=>a`<path d="M9 3.5h6l-1 6 3.5 3.5v1.5h-11V13L10 9.5zM12 14.5v6" />`,plegar:()=>a`<rect x="3.5" y="4.5" width="17" height="15" rx="2.5" /><path d="M9.5 4.5v15M16 9.5L13.5 12l2.5 2.5" />`,desplegar:()=>a`<rect x="3.5" y="4.5" width="17" height="15" rx="2.5" /><path d="M9.5 4.5v15M13.5 9.5L16 12l-2.5 2.5" />`,arreglo:()=>a`<path d="M14.5 6.5a4 4 0 0 0-5.2 5.2L4 17v3h3l5.3-5.3a4 4 0 0 0 5.2-5.2l-2.7 2.7-2.6-.4-.4-2.6z" />`,brillo:()=>a`<path d="M12 3.5l2 6.5 6.5 2-6.5 2-2 6.5-2-6.5-6.5-2 6.5-2z" />`,decision:()=>a`<path d="M12 20v-7M12 13L6 7M12 13l6-6M6 11V7h4M14 7h4v4" />`,idea:()=>a`<path d="M9 17h6M10 20h4M12 3.5a5.8 5.8 0 0 1 3.3 10.5c-.6.5-.8 1-.8 1.7V16h-5v-.3c0-.7-.2-1.2-.8-1.7A5.8 5.8 0 0 1 12 3.5z" />`,caja:()=>a`<path d="M12 3.5l7.5 4v9l-7.5 4-7.5-4v-9zM4.5 7.5l7.5 4 7.5-4M12 11.5v9" />`,opcion:()=>a`<rect x="3.5" y="7" width="17" height="10" rx="5" /><circle cx="15.5" cy="12" r="2.2" />`,capas:()=>a`<path d="M12 3.5l8.5 4.5-8.5 4.5L3.5 8zM3.5 12l8.5 4.5 8.5-4.5M3.5 16l8.5 4.5 8.5-4.5" />`,tabla:()=>a`<rect x="3.5" y="4.5" width="17" height="15" rx="2" /><path d="M3.5 10h17M3.5 14.8h17M10 10v9.5" />`,reloj:()=>a`<circle cx="12" cy="12" r="8.5" /><path d="M12 7v5.2l3.5 2" />`,llave:()=>a`<circle cx="8" cy="15.5" r="4" /><path d="M11 12.5l8.5-8.5M16 7.5l3 3" />`,alerta:()=>a`<path d="M12 4l9 15.5H3zM12 10v4.5M12 17h.01" />`,gemelas:()=>a`<rect x="4" y="4" width="11" height="13" rx="2" /><path d="M9 20h9a2 2 0 0 0 2-2V8" />`,ojo:()=>a`<path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="2.8" />`,campana:()=>a`<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />`,menu:()=>a`<path d="M4 7h16M4 12h16M4 17h16" />`,cerrar:()=>a`<path d="M6 6l12 12M18 6L6 18" />`,mas:()=>a`<circle cx="5.5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="18.5" cy="12" r="1" />`,sistema:()=>a`<rect x="3" y="4.5" width="18" height="12" rx="2" /><path d="M9 20h6M12 16.5V20" />`,claro:()=>a`<circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4" />`,oscuro:()=>a`<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />`,servidor:()=>a`<rect x="4" y="4" width="16" height="7" rx="1.5" /><rect x="4" y="13" width="16" height="7" rx="1.5" /><path d="M8 7.5h.01M8 16.5h.01M12 7.5h4M12 16.5h4" />`};function Ce({name:e,size:o=16}){return a`<svg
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
    ${x$[e]()}
  </svg>`}var w$={text:"underline",primary:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-transparent bg-accion font-semibold whitespace-nowrap no-underline text-accion-texto transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:bg-sol group-[&]/page-header-portada:hover:bg-marfil! [&:hover:not(:disabled)]:bg-accion-2 group-[&]/page-header-portada:text-marca-tinta group-[&]/page-header-portada:hover:text-marca-tinta! [&:hover:not(:disabled)]:text-accion-texto active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60",secondary:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-control/45 bg-superficie font-semibold whitespace-nowrap no-underline text-tinta transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:[border-color:color-mix(in_srgb,_#fff_35%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[border-color:color-mix(in_oklab,_var(--color-white)_35%,_transparent)] [&:hover:not(:disabled)]:border-control [&:hover:not(:disabled)]:bg-hundido group-[&]/page-header-portada:text-white group-[&]/page-header-portada:hover:text-white! [&:hover:not(:disabled)]:text-tinta active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 group-[&]/page-header-portada:[background-color:color-mix(in_srgb,_#fff_12%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_12%,_transparent)] group-[&]/page-header-portada:hover:[background-color:color-mix(in_srgb,_#fff_22%,_transparent)]! group-[&]/page-header-portada:hover:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_22%,_transparent)]!",ghost:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-transparent bg-transparent font-semibold whitespace-nowrap no-underline text-accion transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/shell-user:flex-1 group-[&]/shell-user:min-h-7 group-[&]/login-card:mt-1 group-[&]/shell-user:px-2 group-[&]/table:in-[td]:px-1.5 group-[&]/shell-user:hover:bg-nav-pasa [&:hover:not(:disabled)]:bg-accion-tenue group-[&]/shell-user:text-nota group-[&]/shell-user:text-nav-texto group-[&]/shell-user:hover:text-nav-fuerte active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60",danger:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-error/45 bg-superficie font-semibold whitespace-nowrap no-underline text-error transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 [&:hover:not(:disabled)]:border-error in-[dialog]:border-transparent [&:hover:not(:disabled)]:bg-error-tenue in-[dialog]:bg-error in-[dialog]:[&:hover:not(:disabled)]:bg-error in-[dialog]:text-accion-texto active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 in-[dialog]:[&:hover:not(:disabled)]:[--tw-brightness:brightness(92%)] in-[dialog]:[&:hover:not(:disabled)]:[filter:var(--tw-blur,)_var(--tw-brightness,)_var(--tw-contrast,)_var(--tw-grayscale,)_var(--tw-hue-rotate,)_var(--tw-invert,)_var(--tw-saturate,)_var(--tw-sepia,)_var(--tw-drop-shadow,)]"};function Y({to:e,variant:o="text",children:r}){return a`<a class=${w$[o]} href=${ze} onClick=${Ye(e)}>${r}</a>`}function Wl(e,o,r){if(e==="Escape")return{kind:"close",refocus:!0};if(e==="Tab")return{kind:"close",refocus:!1};if(!(r<1)){if(e==="ArrowDown")return{kind:"move",index:(o+1+r)%r};if(e==="ArrowUp")return{kind:"move",index:(o-1+r)%r};if(e==="Home")return{kind:"move",index:0};if(e==="End")return{kind:"move",index:r-1}}}var k$=264;function ea({items:e,label:o="Más acciones",id:r,icon:t="mas"}){let[n,i]=$(!1),[s,l]=$(!1),p=Re(null),d=Re(null),c=()=>[...d.current?.querySelectorAll('[role="menuitem"]')??[]];Q(()=>{if(!n)return;c()[0]?.focus();let v=b=>{let g=b.target;!d.current?.contains(g)&&!p.current?.contains(g)&&i(!1)};return document.addEventListener("mousedown",v),()=>document.removeEventListener("mousedown",v)},[n]);let u=v=>{i(!1),v&&p.current?.focus()},f=v=>{let b=c(),g=Wl(v.key,b.indexOf(document.activeElement),b.length);if(g){if(g.kind==="move"){v.preventDefault(),b[g.index]?.focus();return}g.refocus&&v.preventDefault(),u(g.refocus)}},m=v=>{u(!0),v.onSelect?.()};return e.length?a`<div class="relative inline-flex">
    <button
      type="button"
      class="inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-control/45 bg-superficie font-semibold whitespace-nowrap no-underline text-tinta transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:[border-color:color-mix(in_srgb,_#fff_35%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[border-color:color-mix(in_oklab,_var(--color-white)_35%,_transparent)] [&:hover:not(:disabled)]:border-control [&:hover:not(:disabled)]:bg-hundido group-[&]/page-header-portada:text-white group-[&]/page-header-portada:hover:text-white! [&:hover:not(:disabled)]:text-tinta active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 group-[&]/page-header-portada:[background-color:color-mix(in_srgb,_#fff_12%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_12%,_transparent)] group-[&]/page-header-portada:hover:[background-color:color-mix(in_srgb,_#fff_22%,_transparent)]! group-[&]/page-header-portada:hover:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_22%,_transparent)]!"
      aria-label=${o}
      aria-haspopup="menu"
      aria-expanded=${n?"true":"false"}
      aria-controls=${r}
      ref=${p}
      onClick=${()=>{l((p.current?.getBoundingClientRect().right??Number.POSITIVE_INFINITY)<k$),i(!n)}}
    >
      <${Ce} name=${t} />
      <span class=${t==="crear"?"max-[40rem]:hidden":void 0}>${o}</span>
    </button>
    <ul
      class=${s?"absolute [top:calc(100%_+_4px)] z-30 right-auto left-0 grid gap-px min-w-56 p-1 list-none border rounded-lg border-linea bg-superficie shadow-alta [&[hidden]]:hidden [&:not([hidden])]:animate-cae":"absolute [top:calc(100%_+_4px)] right-0 z-30 grid gap-px min-w-56 p-1 list-none border rounded-lg border-linea bg-superficie shadow-alta [&[hidden]]:hidden [&:not([hidden])]:animate-cae"}
      role="menu" id=${r} aria-label=${o} hidden=${!n} ref=${d} onKeyDown=${f}>
      ${e.map(v=>a`<li key=${v.key} role="none">
          ${v.to?a`<a
                  role="menuitem"
                  class=${v.danger?"block w-full px-2.5 py-1.5 border-0 rounded-lg bg-transparent text-start no-underline text-error focus-visible:-outline-offset-2 hover:bg-hundido focus-visible:bg-hundido hover:text-error":"block w-full px-2.5 py-1.5 border-0 rounded-lg bg-transparent text-start text-tinta no-underline focus-visible:-outline-offset-2 hover:bg-hundido focus-visible:bg-hundido hover:text-tinta"}
                  href=${ze}
                  tabindex="-1"
                  onClick=${b=>{u(!1),Ye(v.to??"/")(b)}}
                  >${v.label}</a
                >`:a`<button
                  type="button"
                  role="menuitem"
                  class=${v.danger?"block w-full px-2.5 py-1.5 border-0 rounded-lg bg-transparent text-start no-underline text-error focus-visible:-outline-offset-2 hover:bg-hundido focus-visible:bg-hundido hover:text-error":"block w-full px-2.5 py-1.5 border-0 rounded-lg bg-transparent text-start text-tinta no-underline focus-visible:-outline-offset-2 hover:bg-hundido focus-visible:bg-hundido hover:text-tinta"}
                  tabindex="-1"
                  onClick=${()=>m(v)}
                >
                  ${v.label}
                </button>`}
        </li>`)}
    </ul>
  </div>`:null}function Ql({value:e,onChange:o}){return a`<div class="inline-flex gap-px p-0.5 rounded-lg bg-hundido shrink-0" role="group" aria-label="Tema">
    ${Ml.map(r=>a`<button
        key=${r.value}
        type="button"
        class="inline-flex items-center justify-center h-7.5 w-7.5 border border-transparent rounded-md bg-transparent text-tenue transition-colors aria-pressed:border-control aria-pressed:bg-superficie hover:text-tinta aria-pressed:text-tinta aria-pressed:shadow-suave"
        aria-pressed=${e===r.value?"true":"false"}
        aria-label=${r.label}
        title=${r.label}
        onClick=${()=>o(r.value)}
      >
        <${Ce} name=${r.value} size=${16} />
      </button>`)}
  </div>`}var Xl=new Intl.DateTimeFormat("es",{dateStyle:"medium"}),E$=new Intl.DateTimeFormat("es",{dateStyle:"medium",timeStyle:"short"}),S$=new Intl.DateTimeFormat("es",{dateStyle:"short",timeStyle:"medium"}),C$=new Intl.DateTimeFormat("es",{month:"long",year:"numeric"}),T$={lector:"Lector",contribuidor:"Contribuidor",revisor:"Revisor",admin:"Administrador"};function qe(e){return e?Xl.format(new Date(e)):"—"}function Z(e){return e?E$.format(new Date(e)):"—"}function he(e){let o=typeof e=="string"?/^(\d{4})-(\d{2})-(\d{2})$/.exec(e):null;return o?Xl.format(new Date(Number(o[1]),Number(o[2])-1,Number(o[3]))):typeof e=="string"&&e?e:"—"}function Er(e){return e?S$.format(new Date(e)):"—"}function li(e){let[o,r]=e.split("-").map(Number);return o&&r?C$.format(new Date(o,r-1,1)):e}function X(e,o,r){return`${e} ${e===1?o:r}`}function oa(e){return`Le ${e===1?"queda":"quedan"} ${X(e,"código de respaldo","códigos de respaldo")}`}function ue(e){return e?e.slice(0,7):"—"}function Jl(e){if(!e)return"—";if(!e.commit)return`kb-mcp ${e.kb_mcp}, sin commit que mostrar${e.problema?` (${e.problema})`:""}`;let o=e.sin_confirmar?`; ${X(e.sin_confirmar,"archivo sin confirmar","archivos sin confirmar")}: lo que corre no es exactamente ese commit`:"";return`kb-mcp ${e.kb_mcp}, commit ${ue(e.commit)} (${e.rama?`rama ${e.rama}`:"sin rama"})${o}`}function fo(e){return T$[e]??e}function tt(e){return e.service?`${fo(e.role)} · cuenta de servicio`:fo(e.role)}function Sr(e){return e.includes("*")?"Todos":e.join(", ")}function Yl(e){return String(e).padStart(2,"0")}function at(e){let o=new Date(e);return`${o.getFullYear()}-${Yl(o.getMonth()+1)}-${Yl(o.getDate())}`}function Zl(e){return new Date(`${e}T23:59:59`).toISOString()}var Ve=/^[A-Z]{3}-[A-Za-z0-9][A-Za-z0-9._-]{1,86}$/;var A$={proyecto:"Proyecto",indice:"Índice",modulo:"Módulo",opcion:"Opción",arquitectura:"Arquitectura",decision:"Decisión",conocimiento:"Conocimiento",fix:"Fix",funcionalidad:"Funcionalidad","opcion-nueva":"Opción nueva",documento:"Documento",usuario:"Usuario",propuesta:"Propuesta",tabla:"Tabla de la base de datos"};function Ge(e){return A$[e]??e}var rd={estado:["borrador","vigente","obsoleto","archivado"],verificacion:["pendiente","verificado","devuelta","no-verificable"],confidencialidad:["interna","restringida"],estado_proyecto:["activo","mantenimiento","retirado"],criticidad:["alta","media","baja"],clase:["manual","contrato","tecnico","acta","pruebas"],estado_decision:["propuesta","aceptada","reemplazada","rechazada"],subtipo:["patron","convencion","hallazgo","configuracion","guia","referencia"],estado_cambio:["reportado","en-analisis","resuelto","descartado"],severidad:["critica","alta","media","baja"]},R$={titulo:"Título",tipo:"Tipo",proyecto:"Proyecto",modulo:"Módulo",estado:"Estado",origen:"Origen",verificacion:"Verificación",verificado_por:"Verificado por",fecha_verificacion:"Fecha de verificación",confidencialidad:"Confidencialidad",creado:"Creado",creado_por:"Creado por",actualizado:"Actualizado",actualizado_por:"Actualizado por",aliases:"Alias",tags:"Etiquetas",fuentes:"Fuentes",afecta:"Afecta a",relacionados:"Relacionados",reemplaza:"Reemplaza a",reemplazada_por:"Reemplazada por",tablas:"Tablas de la base de datos",codigo:"Código",codigo_modulo:"Código del módulo",descripcion:"Descripción",familia:"Familia",tecnologias:"Tecnologías",repositorios:"Repositorios",estado_proyecto:"Estado del proyecto",responsables:"Responsables",responsable:"Responsable",rutas_codigo:"Rutas del código",artefactos:"Artefactos",dependencias:"Dependencias",integraciones:"Integraciones",roles:"Roles",estado_decision:"Estado de la decisión",ambito:"Ámbito",decisores:"Decisores",subtipo:"Subtipo",estado_cambio:"Estado del cambio",severidad:"Severidad",incidencia:"Incidencia",commits:"Commits",commits_en_rama:"Commits en la rama",repositorio:"Repositorio",rama:"Rama",fecha_resolucion:"Fecha de resolución",referencias:"Referencias",opcion:"Opción",fecha_creacion:"Fecha de creación",archivo:"Archivo",formato:"Formato",version:"Versión",sha256:"SHA-256",tamano_bytes:"Tamaño",fecha_documento:"Fecha del documento",area:"Área que lo usa",criticidad:"Criticidad",en_uso_desde:"En uso desde",clase:"Clase",revisar_el:"Revisar de nuevo el",revisor_titular:"Revisor titular",revisor_suplente:"Revisor suplente"};function Xe(e){let o=R$[e];if(o)return o;let r=e.replaceAll("_"," ");return r.charAt(0).toUpperCase()+r.slice(1)}var L$=new Set(["id","tipo","proyecto","origen","creado","creado_por","actualizado","actualizado_por","verificado_por","fecha_verificacion","aliases","titulo","titulo_generado","reemplazada_por"]),P$={documento:["archivo","formato","version","sha256","tamano_bytes"],modulo:["codigo_modulo"],proyecto:["codigo"],tabla:["nombre","esquema","clase","motor","prefijo","comentario","columnas","claves_primarias","claves_foraneas","generado_en"]},D$={usuario:"se edita desde Usuarios",propuesta:"se resuelve al revisarla",indice:"la genera el servidor con el proyecto"},ed=["repositorio","rama","commits","commits_en_rama","fecha_resolucion"],I$={fix:["severidad","incidencia","responsable",...ed],funcionalidad:["referencias","responsable",...ed],decision:["ambito","decisores"],proyecto:["familia","rama_principal","responsables","area","criticidad","en_uso_desde","revisor_titular","revisor_suplente"],modulo:["rutas_codigo","repositorio","rama_principal","responsables"],opcion:["artefactos","dependencias","integraciones","roles","responsables"],"opcion-nueva":["roles","responsable"],documento:["fecha_documento","clase","responsable","revisar_el"]},di=["responsables","decisores","responsable","revisor_titular","revisor_suplente"],B$={descripcion:"longtext",tags:"list",fuentes:"list",tecnologias:"list",repositorios:"list",rutas_codigo:"list",artefactos:"list",dependencias:"list",integraciones:"list",roles:"list",commits:"list",referencias:"list",afecta:"links",relacionados:"links",reemplaza:"links",tablas:"links",responsables:"links",decisores:"links",incidencia:"text",responsable:"link",revisor_titular:"link",revisor_suplente:"link",rama_principal:"text",repositorio:"text",rama:"text",commits_en_rama:"boolean",ambito:"text",familia:"text",area:"text",en_uso_desde:"date",revisar_el:"date"},O$=["afecta","relacionados","reemplaza","tablas"];function td(e){let o=e.filter(r=>di.includes(r.name)&&(r.kind==="links"||r.kind==="link"));return[...O$.map(r=>({name:r,label:Xe(r),people:!1,single:!1})),...o.map(r=>({name:r.name,label:Xe(r.name),people:!0,single:r.kind==="link"}))]}function ad(e){return`[[${e}]]`}var pi=/^\[\[([^[\]|#]+)(?:#[^[\]|]*)?(?:\|([^[\]]*))?\]\]$/,q$=/^\d{4}-\d{2}-\d{2}$/;function Ko(e){return typeof e=="string"&&pi.test(e.trim())}function so(e){return typeof e!="string"?void 0:pi.exec(e.trim())?.[1]?.trim()?.split("/").pop()?.split(" ")[0]||void 0}function nt(e){return typeof e=="string"&&pi.exec(e.trim())?.[2]?.trim()||void 0}function nd(e){let o=so(e.proyecto);return o?.startsWith("PRY-")?o.slice(4):void 0}var M$=/^[0-9a-f]{7,40}$/i,N$=/^(https?):\/\/(?:[^@/\s]+@)?([^/\s]+)\/(\S+?)(?:\.git)?\/*$/i,j$=/^ssh:\/\/(?:[^@/\s]+@)?([^/:\s]+)(?::\d+)?\/(\S+?)(?:\.git)?\/*$/i,F$=/^(?:[^@/\s]+@)?([^/:\s]+):(?!\/)(\S+?)(?:\.git)?\/*$/;function id(e,o){if(typeof e!="string"||!M$.test(o))return;let r=e.trim(),t=N$.exec(r),n=t?void 0:j$.exec(r)??F$.exec(r),[i,s,l]=t?[t[1]?.toLowerCase(),t[2],t[3]]:["https",n?.[1],n?.[2]];return s&&l?`${i}://${s}/${l}/-/commit/${o.toLowerCase()}`:void 0}function ci(e,o){let r=e.repositorio;return typeof r=="string"&&r.trim()?r:Array.isArray(o)&&o.length===1&&typeof o[0]=="string"?o[0]:void 0}function ui(e){return D$[e]}function mi(e){return ui(e)===void 0}function z$(e,o){return L$.has(o)||o.startsWith("engram_")||(P$[e]??[]).includes(o)}function U$(e,o){let r=o===void 0||typeof o=="string";if(e in rd)return r?"choice":void 0;if(e.startsWith("fecha_"))return r?"date":void 0;let t=B$[e];if(t==="links")return o===void 0||Array.isArray(o)&&o.every(Ko)?"links":void 0;if(t==="link")return o===void 0||Ko(o)||o==="desconocido"?"link":void 0;if(t==="list")return o===void 0||Array.isArray(o)&&o.every(n=>typeof n=="string")?"list":void 0;if(t==="boolean")return o===void 0||typeof o=="boolean"?"boolean":void 0;if(t)return r?t:void 0;if(typeof o=="boolean")return"boolean";if(typeof o=="number")return"number";if(Array.isArray(o))return o.length&&o.every(Ko)?"links":o.every(n=>typeof n=="string")?"list":void 0;if(typeof o=="string")return Ko(o)?void 0:o.length>120?"longtext":"text"}function ta(e,o,r={}){if(!mi(e))return[];let t=[...new Set([...Object.keys(o),...I$[e]??[],"tags"])],n=e==="modulo"?r.repositorios??[]:[],i=e==="proyecto"?r.areas??[]:[];return t.flatMap(s=>{if(z$(e,s))return[];let l=o[s];if(s==="area"&&i.length&&(l===void 0||typeof l=="string")){let c=typeof l=="string"&&!i.includes(l)?[l]:[];return[{name:s,label:Xe(s),kind:"choice",value:l,options:["",...c,...i]}]}if(s==="repositorio"&&n.length&&(l===void 0||typeof l=="string")){let c=typeof l=="string"&&!n.includes(l)?[l]:[];return[{name:s,label:Xe(s),kind:"choice",value:l,options:["",...c,...n]}]}let p=U$(s,l);if(!p)return[];let d={name:s,label:Xe(s),kind:p,value:l};if(p==="choice"){let c=rd[s],u=typeof l=="string"&&!c.includes(l)?[l]:[];d.options=[...l===void 0?[""]:[],...u,...c]}return[d]})}function aa({kind:e,value:o}){return e==="boolean"?o===!0:e==="links"?Array.isArray(o)?o.map(String):[]:e==="link"?Ko(o)?[String(o)]:[]:e==="list"?Array.isArray(o)?o.join(`
`):"":o==null?"":String(o)}function sd(e){return e.split(`
`).map(o=>o.trim()).filter(Boolean)}function na(e,o){let r={};for(let{name:t,kind:n}of e){let i=o[t];if(typeof i!="string")continue;let s=i.trim();if(n==="number"&&s&&!Number.isFinite(Number(s)))r[t]="Escriba un número.";else if(n==="date"&&s&&!q$.test(s))r[t]="Escriba la fecha como AAAA-MM-DD.";else if(n==="list"){let l=sd(i);l.length>50?r[t]="Escriba hasta 50 elementos, uno por línea.":l.some(p=>p.length>500)&&(r[t]="Cada elemento tiene hasta 500 caracteres.")}else s.length>2e3&&(r[t]="Escriba hasta 2000 caracteres.")}return r}function od(e,o){if(typeof o=="boolean")return o;if(e==="link")return Array.isArray(o)?o[0]??null:null;if(Array.isArray(o))return o;if(e==="list")return sd(o);let r=o.trim();return r?e==="number"?Number(r):r:null}function fi(e,o,r){return e.flatMap(({name:t,kind:n})=>{let i=r[t],s=o[t];if(i===void 0||s===void 0)return[];let l=od(n,i);return JSON.stringify(l)===JSON.stringify(od(n,s))?[]:[{op:"set_field",campo:t,valor:l}]})}var V$=/^(#{1,6})\s+(.+?)\s*#*\s*$/,H$=/^(`{3,}|~{3,})/;function ld(e){let o=[],r;return e.forEach((t,n)=>{let i=H$.exec(t.trim())?.[1];if(i){r?i[0]===r[0]&&i.length>=r.length&&(r=void 0):r=i;return}if(r)return;let s=V$.exec(t);s&&o.push({title:s[2]??"",level:s[1]?.length??1,line:n})}),o}function ra(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").trim().toLowerCase()}function pr(e){let o=e.split(`
`),r=ld(o);return r.map((t,n)=>({title:t.title,level:t.level,content:o.slice(t.line+1,r[n+1]?.line??o.length).join(`
`).trim()}))}function dd(e){let o=pr(e).filter(r=>r.level>=2);return o.filter(r=>{let t=ra(r.title);return o.filter(i=>ra(i.title)===t).sort((i,s)=>i.level-s.level)[0]===r})}function pd(e,o){return e.filter(r=>o[r.title]!==void 0&&o[r.title]!==r.content).reverse().map(r=>({op:"replace_section",seccion:r.title,contenido:o[r.title]??""}))}function G$(e,o){let r=ld(e),t=ra(o),n=r.filter(p=>p.level>1&&ra(p.title)===t).sort((p,d)=>p.level-d.level)[0];if(!n)return;let i=r.filter(p=>p.line>n.line),s=i.find(p=>p.level<=n.level)?.line??e.length,l=i.find(p=>p.line<s)?.line??s;return{line:n.line,own:l}}function K$(e,o,r){let t=e.split(`
`),n=G$(t,o),i=r.trim();return n?(t.splice(n.line+1,n.own-n.line-1,...i?["",i,""]:[""]),`${t.join(`
`).trim()}
`):`${[e.trim(),`## ${o.trim()}`,i].filter(Boolean).join(`

`)}
`}function cd(e,o){return o.reduce((r,t)=>t.op==="replace_section"?K$(r,t.seccion,t.contenido):r,e)}var W$=8,Q$=5,gi=2;function md(e){return!!(e.ctrlKey||e.metaKey)&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()==="k"}function it(e){return e.trim().length>=gi}function fd(e){return`/entries/search?${new URLSearchParams({q:e.trim(),limit:String(W$)})}`}function Y$(e){return e.tipo==="proyecto"?`/proyectos/${e.proyecto??e.id.replace(/^PRY-/,"")}`:e.tipo==="documento"?`/documentos/${e.id}`:e.tipo==="propuesta"?`/propuestas/${e.id}`:`/entradas/${e.id}`}function ud(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase()}function X$(e,o){let r=ud(o).split(/\s+/).filter(Boolean);return r.length?e.filter(t=>r.every(n=>ud(`${t.user} ${t.name}`).includes(n))).sort((t,n)=>+(n.active!==!1)-+(t.active!==!1)||t.user.localeCompare(n.user)).slice(0,Q$).map(t=>({kind:"usuario",id:t.user,title:t.name||t.user,detail:`Usuario · ${t.user}`,path:`/usuarios/${t.user}`})):[]}function gd(e,o,r){return[...e.map(t=>({kind:"entrada",id:t.id,title:t.titulo,detail:[Ge(t.tipo),t.proyecto,t.id].filter(Boolean).join(" · "),path:Y$(t)})),...X$(o,r)]}function bd(e){return le(e,"admin")}function J$(e,o,r){return r?e<0?o===1?0:r-1:(e+o+r)%r:-1}function $d(e,{active:o,results:r,text:t,allPath:n}){if(e==="ArrowDown"||e==="ArrowUp")return{kind:"move",index:J$(o,e==="ArrowDown"?1:-1,r.length)};if(e==="Escape")return{kind:"close"};if(e!=="Enter")return{kind:"none"};let i=r[o];return i?{kind:"go",path:i.path}:it(t)?{kind:"go",path:n(t)}:{kind:"none"}}var Z$=250,ev=[];function vd(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase()}function hd({find:e,onGo:o,allPath:r,shortcuts:t=ev}){let n=Re(null),i=Re(null),s=Re(null),l=Re(!1),[p,d]=$(!1),[c,u]=$(""),[f,m]=$([]),[v,b]=$(0),g=mo(Po,S=>S.pinned),h=[...[...c.trim()?[]:g.slice(0,4).map(S=>({group:"Fijados",label:S.titulo,path:`/proyectos/${S.codigo}`,detail:S.codigo})),...t.filter(S=>vd(S.label).includes(vd(c.trim())))].map(S=>({kind:"atajo",id:S.path,title:S.label,detail:S.detail??"",path:S.path,group:S.group})),...f.map(S=>({...S,group:S.kind==="usuario"?"Personas":"En la base"}))],[y,C]=$(!1),[E,k]=$(void 0);Q(()=>{let S=N=>{md(N)&&(N.preventDefault(),d(!0))};return document.addEventListener("keydown",S),()=>document.removeEventListener("keydown",S)},[]),Q(()=>{let S=n.current;S&&(p&&!S.open&&(S.showModal(),i.current?.select()),!p&&S.open&&(S.close(),l.current&&s.current?.focus()),l.current=!1)},[p]),Q(()=>{if(!p||!it(c)){m([]),b(0),C(!1);return}let S=!1;C(!0);let N=setTimeout(async()=>{try{let F=await e(c);if(S)return;m(F),b(0),k(void 0)}catch(F){S||k(Le(F).title)}finally{S||C(!1)}},Z$);return()=>{S=!0,clearTimeout(N)}},[c,p]),Q(()=>{p&&document.getElementById(`kb-buscar-${v}`)?.scrollIntoView({block:"nearest"})},[v,p]);let K=()=>{l.current=!0,d(!1)},D=S=>{d(!1),u(""),o(S)},O=S=>{let N=$d(S.key,{active:v,results:h,text:c,allPath:r});N.kind!=="none"&&(S.preventDefault(),N.kind==="move"?b(N.index):N.kind==="go"?D(N.path):K())},T=S=>{S.preventDefault(),K()},H=S=>{S.target===n.current&&K()},A=it(c)?y?"Buscando…":E||(f.length?`${X(f.length,"resultado","resultados")}: las flechas eligen uno y Enter lo abre.`:`Nada coincide con «${c.trim()}». Pruebe con otras palabras, o con los filtros de Entradas.`):`Escriba al menos ${gi} letras para buscar en la base, o elija a dónde ir.`;return a`<button ref=${s} type="button" class="flex items-center gap-2 h-8.5 w-full px-3 border rounded-full border-linea bg-superficie text-tenue text-start shadow-suave transition-colors max-[40rem]:justify-center max-[40rem]:px-0 focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-accion hover:border-control hover:bg-hundido" aria-haspopup="dialog" onClick=${()=>d(!0)}>
      <${Ce} name="buscar" />
      <span class="flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap max-[40rem]:hidden">Buscar o ir a…</span>
      <kbd class="px-1.5 border [border-radius:0.25rem] border-linea bg-hundido text-nota font-sans whitespace-nowrap text-suave max-[40rem]:hidden">Ctrl K</kbd>
    </button>
    <dialog ref=${n} class="group/palette max-w-xl p-0 overflow-hidden border rounded-xl border-linea bg-superficie text-tinta shadow-alta [width:calc(100%_-_2rem)] [&:modal]:m-auto backdrop:bg-velo open:animate-cae backdrop:animate-[aparece_0.18s_var(--ease-suave)_both]" aria-labelledby="kb-buscar-titulo" onCancel=${T} onClick=${H}>
      <div class="group/dialog-body grid gap-3.5 group-[&]/palette:gap-0">
        <h2 id="kb-buscar-titulo" class="sr-only">Buscar en la base</h2>
        <div class="flex items-center gap-2 w-full h-11 max-w-none px-4 border-0 border-b rounded-none border-linea bg-superficie text-tenue text-lectura shadow-suave transition-colors group-[&]/listing-tools:max-w-72 focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-accion hover:border-control focus-within:outline-none focus-within:border-accion">
          <${Ce} name="buscar" />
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
            aria-activedescendant=${v>=0?`kb-buscar-${v}`:void 0}
            aria-describedby="kb-buscar-estado"
            value=${c}
            onInput=${S=>u(S.currentTarget.value)}
            onKeyDown=${O}
            placeholder="Entradas, proyectos, módulos, documentos…"
            maxlength="500"
            autocomplete="off"
          />
        </div>
        <p id="kb-buscar-estado" class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${A}</p>
        <ul id="kb-buscar-resultados" class="grid px-2 pb-2 list-none overflow-y-auto [max-height:50vh] empty:hidden" role="listbox" aria-label="Resultados">
          ${h.map((S,N)=>a`${S.group!==h[N-1]?.group?a`<li class="px-2 pt-2 pb-1 text-nota text-tenue" role="presentation" key=${`g-${S.group}`}>${S.group}</li>`:null}<li
              key=${`${S.kind}-${S.id}`}
              id=${`kb-buscar-${N}`}
              role="option"
              aria-selected=${N===v?"true":"false"}
              class=${N===v?"group/palette-result-active":""}
            >
              <a class="grid px-2.5 py-1.5 rounded-lg text-tinta no-underline group-[&]/palette-result-active:bg-accion-tenue hover:text-tinta" href=${ze} tabindex="-1" onClick=${F=>{F.preventDefault(),D(S.path)}} onMouseEnter=${()=>b(N)}>
                <span class="wrap-anywhere font-medium">${S.title}</span>
                ${S.detail?a`<span class="wrap-anywhere text-nota text-suave">${S.detail}</span>`:null}
              </a>
            </li>`)}
        </ul>
        <div class="group/actions flex flex-wrap items-center gap-2 justify-end group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${_} variant="ghost" onClick=${K}>Cerrar<//>
          <${_} variant="secondary" disabled=${!it(c)} onClick=${()=>D(r(c))}>Ver todos en Entradas<//>
        </div>
      </div>
    </dialog>`}var ov=[{path:"/propuestas",field:"propuestas_pendientes",one:"pendiente",many:"pendientes"},{path:"/verificacion",field:"conocimiento_por_verificar",one:"por verificar",many:"por verificar"}];function _d(e,o=""){return(e.trim()||o.trim()).split(/\s+/).filter(Boolean).slice(0,2).map(t=>t[0]??"").join("").toUpperCase()}function bi(e){let o={};if(!e)return o;for(let{path:t,field:n,one:i,many:s}of ov){let l=e[n];typeof l=="number"&&l>0&&(o[t]={value:l,text:`${l} ${l===1?i:s}`})}let r=e.catalogo_por_aceptar;if(typeof r=="number"&&r>0){let t=o["/verificacion"],n=`${r} de catálogo por aceptar`;o["/verificacion"]=t?{...t,second:r,text:`${t.text}; ${n}`}:{value:0,second:r,text:n}}return o}function yd(e){return Lo("/entradas",{q:e.trim()})}function rv(e){return/\[\[USR-([^|\]]+)/.exec(String(e??""))?.[1]}function xd(e,o,r){let t=o?o.propuestas.filter(n=>rv(n.solicitante)===r).length:0;return bi({...e?.por_clase?.conocimiento!==void 0?{conocimiento_por_verificar:e.por_clase.conocimiento}:{},...e?.por_clase?.catalogo!==void 0?{catalogo_por_aceptar:e.por_clase.catalogo}:{},...o?{propuestas_pendientes:o.total-t}:{}})}var tv=["[--tono:255]","[--tono:25]","[--tono:300]","[--tono:165]","[--tono:75]","[--tono:350]","[--tono:215]","[--tono:130]"];function wd(e){let o=2166136261;for(let r of e)o=Math.imul(o^r.charCodeAt(0),16777619)>>>0;return tv[(o>>>5)%8]??"[--tono:255]"}var av={sm:"inline-grid place-items-center w-6.5 h-6.5 rounded-full [background:oklch(0.935_0.022_var(--tono))] font-semibold text-[0.625rem] shrink-0 [color:oklch(0.4_0.075_var(--tono))] in-[[data-tema=oscuro]]:[background:oklch(0.34_0.042_var(--tono))] in-[[data-tema=oscuro]]:[color:oklch(0.91_0.035_var(--tono))]",md:"inline-grid place-items-center w-8 h-8 rounded-full [background:oklch(0.935_0.022_var(--tono))] text-nota font-semibold shrink-0 [color:oklch(0.4_0.075_var(--tono))] in-[[data-tema=oscuro]]:[background:oklch(0.34_0.042_var(--tono))] in-[[data-tema=oscuro]]:[color:oklch(0.91_0.035_var(--tono))]",lg:"inline-grid place-items-center w-12 h-12 rounded-full [background:oklch(0.935_0.022_var(--tono))] font-semibold text-destacado shrink-0 [color:oklch(0.4_0.075_var(--tono))] in-[[data-tema=oscuro]]:[background:oklch(0.34_0.042_var(--tono))] in-[[data-tema=oscuro]]:[color:oklch(0.91_0.035_var(--tono))]"},kd={sm:"inline-grid place-items-center w-6.5 h-6.5 rounded-lg [background:oklch(0.935_0.022_var(--tono))] font-semibold text-[0.625rem] shrink-0 [color:oklch(0.4_0.075_var(--tono))] in-[[data-tema=oscuro]]:[background:oklch(0.34_0.042_var(--tono))] in-[[data-tema=oscuro]]:[color:oklch(0.91_0.035_var(--tono))]",md:"inline-grid place-items-center w-8 h-8 rounded-lg [background:oklch(0.935_0.022_var(--tono))] text-nota font-semibold shrink-0 [color:oklch(0.4_0.075_var(--tono))] in-[[data-tema=oscuro]]:[background:oklch(0.34_0.042_var(--tono))] in-[[data-tema=oscuro]]:[color:oklch(0.91_0.035_var(--tono))]",lg:"inline-grid place-items-center w-12 h-12 rounded-xl [background:oklch(0.935_0.022_var(--tono))] font-semibold text-destacado shrink-0 [color:oklch(0.4_0.075_var(--tono))] in-[[data-tema=oscuro]]:[background:oklch(0.34_0.042_var(--tono))] in-[[data-tema=oscuro]]:[color:oklch(0.91_0.035_var(--tono))]"};function Wo({name:e,user:o="",size:r="md"}){return a`<span class=${`${av[r]} ${wd(o||e)}`} aria-hidden="true">${_d(e,o)}</span>`}function Cr({code:e,family:o="",size:r="md"}){return a`<span class=${`${kd[r]} ${wd(o||e)}`} aria-hidden="true">${e.slice(0,2)}</span>`}var nv={fix:["arreglo","[--tono:25]"],funcionalidad:["brillo","[--tono:250]"],decision:["decision","[--tono:300]"],conocimiento:["idea","[--tono:80]"],documento:["documentos","[--tono:40]"],modulo:["caja","[--tono:200]"],opcion:["opcion","[--tono:220]"],"opcion-nueva":["brillo","[--tono:190]"],arquitectura:["capas","[--tono:275]"],proyecto:["proyectos","[--tono:255]"],tabla:["tabla","[--tono:230]"],usuario:["usuarios","[--tono:345]"],propuesta:["propuestas","[--tono:65]"],indice:["entradas","[--tono:270]"]};function Eo({type:e,size:o="md"}){let[r,t]=nv[e]??["entradas","[--tono:270]"];return a`<span class=${`${kd[o]} ${t}`} aria-hidden="true"><${Ce} name=${r} size=${o==="lg"?22:15} /></span>`}function ia({size:e=26}){return a`<svg width=${e} height=${e} viewBox="0 0 34 34" aria-hidden="true" class="shrink-0 group-[[aria-current=page]]/shell-link:text-sol group-[&]/shell-link:opacity-80 group-[[aria-current=page]]/shell-link:opacity-100">
    <path d="M3 9a3 3 0 0 1 3-3h7l3 4h12a3 3 0 0 1 3 3v13a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z" fill="var(--sol)" />
    <path d="M11 19.5l4.5 4.5 8-8.5" fill="none" stroke="#5a3d00" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
  </svg>`}function Ed(){return a` <span class="hidden px-1.5 border rounded-full border-marca/60 bg-marca-tenue leading-4 font-medium text-[0.6875rem] text-aviso in-[:root[data-mejoras=si]]:inline-block">Nuevo</span>`}function Sd({idPrefix:e,groups:o,counts:r={},isCurrent:t,userName:n,userId:i,roleName:s,onSignOut:l,onAccount:p,onClose:d,folded:c=!1,onFold:u,pinned:f=[]}){return a`<div class="group/side flex flex-col gap-3 min-h-full px-2.5 pt-3 pb-2.5 text-nav-texto [&_:focus-visible]:outline-sol" data-plegado=${c?"":void 0}>
    <div class="flex items-center justify-between gap-2 px-1.5 group-[[data-plegado]]/side:flex-col group-[[data-plegado]]/side:px-0">
      <p class="flex items-center gap-2.5 min-w-0">
        <${ia} />
        <span class="group-[[data-plegado]]/side:hidden"><span class="block leading-4.5 font-titulo text-[0.9375rem] text-nav-fuerte">Base de conocimiento</span><span class="block text-nota leading-4 text-nav-texto">Administración</span></span>
      </p>
      ${d?a`<button type="button" class="inline-flex items-center justify-center w-8 h-8 border-0 rounded-lg bg-transparent text-nav-texto hover:bg-nav-pasa hover:text-nav-fuerte" aria-label="Cerrar el menú" onClick=${d}>
              <${Ce} name="cerrar" size=${20} />
            </button>`:a`<button type="button" class="inline-flex items-center justify-center w-8 h-8 border-0 rounded-lg bg-transparent text-nav-texto max-[59.99rem]:hidden hover:bg-nav-pasa hover:text-nav-fuerte" aria-label=${c?"Mostrar los nombres del menú":"Plegar el menú"} title=${c?"Mostrar los nombres":"Plegar"} onClick=${u}><${Ce} name=${c?"desplegar":"plegar"} /></button>`}
    </div>
    <nav class="grid flex-1 content-start gap-3 [grid-template-columns:minmax(0,_1fr)] [&_ul]:grid [&_ul]:gap-0.5 [&_ul]:p-0 [&_ul]:list-none [&_ul]:[grid-template-columns:minmax(0,_1fr)]" aria-label="Secciones">
      ${o.map((m,v)=>a`<div class="" key=${m.group??`grupo-${v}`}>
          ${m.group?a`<p class="mb-1 px-2.5 text-nota font-medium text-sol group-[[data-plegado]]/side:h-px group-[[data-plegado]]/side:mx-2 group-[[data-plegado]]/side:mb-1 group-[[data-plegado]]/side:p-0 group-[[data-plegado]]/side:overflow-hidden group-[[data-plegado]]/side:text-transparent group-[[data-plegado]]/side:[background-color:rgb(255_255_255_/_16%)]" id=${`${e}-grupo-${v}`}>${m.group}</p>`:null}
          <ul aria-labelledby=${m.group?`${e}-grupo-${v}`:void 0}>
            ${m.items.map(b=>{let g=r[b.path];return a`<li key=${b.path}>
                <a
                  class="group/shell-link relative flex items-center gap-2.5 min-h-8 px-2.5 py-1 rounded-lg text-nav-texto no-underline transition-colors duration-200 group-[[data-plegado]]/side:justify-center group-[[data-plegado]]/side:min-h-9 group-[[data-plegado]]/side:px-0 hover:bg-nav-pasa hover:text-nav-fuerte [&[aria-current=page]]:font-semibold [&[aria-current=page]]:text-nav-fuerte [&[aria-current=page]]:[background-color:var(--nav-activo)]"
                  data-seccion=${b.path.slice(1)||"inicio"}
                  href=${ze}
                  title=${c?b.label:void 0}
                  onClick=${Ye(b.path)}
                  aria-current=${t(b.path)?"page":void 0}
                  aria-label=${g?`${b.label}, ${g.text}`:void 0}
                >
                  ${b.icon?a`<${Ce} name=${b.icon} />`:null}
                  <span class="flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap group-[[data-plegado]]/side:hidden">${b.label}</span>
                  ${g&&g.value>0?a`<span key=${g.value} class="min-w-5 px-1.5 rounded-full bg-marca text-nota font-semibold tabular-nums text-center text-marca-tinta animate-salta group-[[data-plegado]]/side:absolute group-[[data-plegado]]/side:-top-0.5 group-[[data-plegado]]/side:right-0 group-[[data-plegado]]/side:min-w-4 group-[[data-plegado]]/side:px-1 group-[[data-plegado]]/side:leading-4 group-[[data-plegado]]/side:text-[0.6875rem]" aria-hidden="true">${g.value}</span>`:null}
                  ${g?.second?a`<span class="min-w-5 px-1.5 rounded-full border border-current/30 bg-transparent text-nota tabular-nums text-center font-normal text-inherit animate-salta group-[[data-plegado]]/side:absolute group-[[data-plegado]]/side:-top-0.5 group-[[data-plegado]]/side:right-0 group-[[data-plegado]]/side:hidden group-[[data-plegado]]/side:min-w-4 group-[[data-plegado]]/side:px-1 group-[[data-plegado]]/side:leading-4 group-[[data-plegado]]/side:text-[0.6875rem]" aria-hidden="true">${g.second}</span>`:null}
                </a>
              </li>`})}
          </ul>
        </div>`)}
      ${f.length&&o.length?a`<div class="group-[[data-plegado]]/side:hidden">
              <p class="mb-1 px-2.5 text-nota font-medium text-sol group-[[data-plegado]]/side:h-px group-[[data-plegado]]/side:mx-2 group-[[data-plegado]]/side:mb-1 group-[[data-plegado]]/side:p-0 group-[[data-plegado]]/side:overflow-hidden group-[[data-plegado]]/side:text-transparent group-[[data-plegado]]/side:[background-color:rgb(255_255_255_/_16%)]" id=${`${e}-fijados`}>Proyectos fijados<${Ed} /></p>
              <ul aria-labelledby=${`${e}-fijados`}>
                ${f.slice(0,6).map(m=>a`<li key=${m.codigo}><a class="group/shell-link relative flex items-center gap-2.5 min-h-8 px-2.5 py-1 rounded-lg text-nav-texto no-underline transition-colors duration-200 group-[[data-plegado]]/side:justify-center group-[[data-plegado]]/side:min-h-9 group-[[data-plegado]]/side:px-0 hover:bg-nav-pasa hover:text-nav-fuerte [&[aria-current=page]]:font-semibold [&[aria-current=page]]:text-nav-fuerte [&[aria-current=page]]:[background-color:var(--nav-activo)]" href=${ze} onClick=${Ye(`/proyectos/${m.codigo}`)} title=${m.titulo}><${Cr} code=${m.codigo} family=${m.familia} size="sm" /><span class="flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap group-[[data-plegado]]/side:hidden">${m.titulo}</span></a></li>`)}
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
  </div>`}var iv="Panel de administración";function sa(e){Q(()=>{document.title=`${e} · ${iv}`},[e])}var sv=[64,81,98,115,132,149,166,183,200,217,234,251,268];function Cd(){return a`<g fill="none" stroke="currentColor" stroke-width=".8">${sv.map(e=>a`<circle key=${e} cx="262" cy="196" r=${e} />`)}</g>`}function Td(){return a`<svg viewBox="0 0 380 170" aria-hidden="true">${Cd()}</svg>`}function Ad(){return a`<svg class="group/escena right-0 bottom-0 h-full w-auto overflow-visible absolute! [max-width:48%] max-sm:hidden" viewBox="0 0 380 170" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
    <g class="text-sol opacity-26">${Cd()}</g>
    <g class="[--d:0s] group-[&]/escena:animate-[sube-hoja_0.7s_var(--d,_0s)_var(--ease-suave)_both]"><g transform="rotate(-9 200 170)"><rect x="142" y="42" width="106" height="150" rx="3" fill="color-mix(in oklab, var(--brillo) 62%, var(--menu-2))" /><path d="M156 62h44M156 74h70" stroke="#fff" stroke-opacity=".28" stroke-width="2.5" stroke-linecap="round" /></g></g>
    <g class="[--d:.1s] group-[&]/escena:animate-[sube-hoja_0.7s_var(--d,_0s)_var(--ease-suave)_both]"><g transform="rotate(8 300 180)"><rect x="240" y="38" width="106" height="150" rx="3" fill="var(--sol)" /><path d="M306 58h26M288 70h44" stroke="var(--marca-tinta)" stroke-opacity=".3" stroke-width="2.5" stroke-linecap="round" /></g></g>
    <g class="[--d:.2s] group-[&]/escena:animate-[sube-hoja_0.7s_var(--d,_0s)_var(--ease-suave)_both]"><rect x="186" y="24" width="116" height="160" rx="3" fill="var(--marfil)" /><path d="M202 46h52" stroke="var(--menu-2)" stroke-width="4" stroke-linecap="round" /><path d="M202 58h84" stroke="var(--marca)" stroke-width="1" /><path d="M202 72h84M202 82h76M202 92h84M202 102h58" stroke="var(--menu-2)" stroke-opacity=".2" stroke-width="2.5" stroke-linecap="round" /><path d="M202 156v-14M213 156v-24M224 156v-19M235 156v-32" stroke="var(--brillo)" stroke-width="5" /><path d="M200 157h42" stroke="var(--menu-2)" stroke-opacity=".35" /></g>
    <g class="[transform-box:fill-box] [transform-origin:center] animate-[sello_0.5s_0.7s_var(--ease-suave)_both]"><path d="M270 138l-7 30 10-5 7 8 5-30zM290 138l8 30-10-5-7 8-5-30z" fill="color-mix(in oklab, var(--marca) 82%, black)" /><path d="M302.5 124Q306.6 128.7 301.1 131.7Q303.4 137.5 297.2 138.5Q297.4 144.7 291.2 143.5Q289.2 149.4 283.9 146.2Q280 151 276.1 146.2Q270.8 149.4 268.8 143.5Q262.6 144.7 262.8 138.5Q256.6 137.5 258.9 131.7Q253.4 128.7 257.5 124Q253.4 119.3 258.9 116.3Q256.6 110.5 262.8 109.5Q262.6 103.3 268.8 104.5Q270.8 98.6 276.1 101.8Q280 97 283.9 101.8Q289.2 98.6 291.2 104.5Q297.4 103.3 297.2 109.5Q303.4 110.5 301.1 116.3Q306.6 119.3 302.5 124z" fill="var(--marca)" /><circle cx="280" cy="124" r="17.5" fill="none" stroke="var(--marfil)" stroke-opacity=".75" /><path d="M272 124.5l5.5 5.5 10.5-11.5" fill="none" stroke="var(--marfil)" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" /></g>
  </svg>`}function Rd(){return a`<svg width="92" height="70" viewBox="0 0 120 90" aria-hidden="true"><path d="M14 26a8 8 0 0 1 8-8h22l9 10h38a8 8 0 0 1 8 8v34a8 8 0 0 1-8 8H22a8 8 0 0 1-8-8z" fill="var(--compa)" /><rect x="28" y="30" width="58" height="40" rx="6" fill="var(--superficie)" stroke="var(--linea)" /><path d="M9 48a7 7 0 0 1 7-6h81a7 7 0 0 1 7 8l-4 21a8 8 0 0 1-8 7H21a8 8 0 0 1-8-7z" fill="color-mix(in oklab, var(--s1) 22%, var(--superficie))" /><circle cx="86" cy="52" r="15" fill="var(--superficie)" stroke="var(--accion)" stroke-width="5" /><path d="M97 63l11 11" stroke="var(--accion)" stroke-width="7" stroke-linecap="round" /></svg>`}var eo="pagina-titulo",lv=new Set(["proyectos","documentos","entradas","propuestas","verificacion","usuarios","auditoria","salud","grafos","indicadores","servidor"]);function ee({title:e,description:o,badges:r,meta:t,help:n,actions:i,mark:s,cover:l,children:p}){sa(e);let d=io().split("?")[0]?.split("/")[1]??"",c=lv.has(d)?d:d==="cuenta"?"usuarios":"inicio";return a`<section class="max-w-6xl mx-auto [container-type:inline-size] animate-[aparece_0.18s_var(--ease-suave)_both]">
    <header class=${l?"group/page-header group/page-header-portada relative flex flex-wrap items-center gap-x-3.5 gap-y-3 min-h-38 mb-4 px-6 py-5 [overflow:clip] rounded-xl border-linea/70 border-0 [background:radial-gradient(26rem_16rem_at_84%_0,_var(--brillo),_transparent_74%),_linear-gradient(100deg,_var(--menu-1),_var(--menu-2))] text-white [box-shadow:var(--sombra)] [:where(&>*)]:relative supports-[color:color-mix(in_lab,_red,_red)]:[background:radial-gradient(26rem_16rem_at_84%_0,_color-mix(in_oklab,_var(--brillo)_34%,_transparent),_transparent_74%),_linear-gradient(100deg,_var(--menu-1),_var(--menu-2))]":"group/page-header relative flex flex-wrap items-center gap-x-3.5 gap-y-3 mb-4 px-4.5 py-3.5 [overflow:clip] border rounded-xl border-linea/70 [background:linear-gradient(100deg,_var(--accion-tenue),_var(--superficie)_46%,_var(--compa))] [:where(&>*)]:relative"} data-portada=${l?"":void 0}>
      ${l?null:a`<span class="top-0 right-0 h-full w-88 overflow-hidden text-marca pointer-events-none absolute! [max-width:60%] opacity-55 [mask-image:linear-gradient(to_left,_black_25%,_transparent)] [&_svg]:absolute [&_svg]:right-0 [&_svg]:bottom-0 [&_svg]:h-42.5 [&_svg]:w-95 [&_svg]:max-w-none" aria-hidden="true"><${Td} /></span>`}
      ${l?null:s??a`<span class="grid place-items-center self-start w-10.5 h-10.5 rounded-lg bg-s1 text-marfil shrink-0" aria-hidden="true"><${Ce} name=${c} size=${22} /></span>`}
      <div class="grid [flex:1_1_12rem] gap-0.5 min-w-0 sm:[flex:1_1_18rem] [&&]:group-[&]/page-header-portada:[flex:0_1_100%] [&&]:group-[&]/page-header-portada:sm:[padding-right:46%]">
        <div class="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
          <${P} id=${eo} focusable>${e}<//>
          ${r?a`<span class="inline-flex flex-wrap items-center gap-1.5">${r}</span>`:null}
        </div>
        ${t?a`<div class="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-nota text-suave">${t}</div>`:null}
        ${o?a`<p class="text-suave [max-width:72ch] group-[&]/page-header-portada:text-white">${o}</p>`:null}
        ${n?.length?a`<details class="text-nota text-suave [&_ol]:grid [&_ol]:gap-1 [&>summary]:w-fit [&_ol]:max-w-3xl [&_ol]:mt-1.5 [&_ol]:pl-5 [&_ol]:list-decimal group-[:not([data-portada])]/page-header:[&>summary]:text-accion-2 group-[&]/page-header-portada:text-white group-[&]/page-header-portada:[&>summary]:text-white [&>summary]:font-medium [&>summary]:text-accion [&_ol]:animate-cae">
                <summary>¿Cómo funciona esta sección?</summary>
                <ol>
                  ${n.map(u=>a`<li key=${u}>${u}</li>`)}
                </ol>
              </details>`:null}
      </div>
      ${i?a`<div class="group/actions flex flex-wrap items-center gap-2 flex-none max-w-full group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1] [&&]:group-[&]/page-header-portada:basis-full [&&]:group-[&]/page-header-portada:sm:[padding-right:46%] print:hidden!">${i}</div>`:null}
      ${l??null}
    </header>
    <div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">${p}</div>
  </section>`}function dv(e){e.preventDefault(),Zt(document,eo)}function Ld({groups:e,crumbs:o=[],counts:r={},creates:t=[],current:n,userName:i,userId:s,roleName:l,notice:p,search:d,theme:c,onTheme:u,onSignOut:f,onAccount:m,unread:v=0,children:b}){let g=n.split("?")[0]??n,x=O=>O==="/"?g==="/":g===O||g.startsWith(`${O}/`),h=Re(null),y=Re(null),C=()=>{h.current?.open&&h.current.close()};Q(C,[n]);let E=mo(Po,O=>O.folded),k=mo(Po,O=>O.pinned),K=(O,T)=>a`<${Sd}
      idPrefix=${O}
      groups=${e}
      counts=${r}
      isCurrent=${x}
      userName=${i}
      userId=${s}
      roleName=${l}
      onSignOut=${f}
      onAccount=${m}
      onClose=${T}
      folded=${E&&!T}
      onFold=${Kl}
      pinned=${k}
    />`,D=[...e.flatMap(O=>O.items.map(T=>({group:"Ir a",label:T.label,path:T.path}))),...t.map(O=>({group:"Crear",...O}))];return a`<div class="grid min-h-dvh [grid-template:'side_topbar'_3.25rem_'side_notice'_auto_'side_main'_1fr_/_14.25rem_minmax(0,_1fr)] print:block [&[data-menu=plegado]]:[grid-template-columns:4.5rem_minmax(0,_1fr)] max-[59.99rem]:[grid-template:'topbar'_3.25rem_'notice'_auto_'main'_1fr_/_minmax(0,_1fr)] max-[59.99rem]:[&[data-menu=plegado]]:[grid-template:'topbar'_3.25rem_'notice'_auto_'main'_1fr_/_minmax(0,_1fr)]" data-menu=${E?"plegado":void 0}>
    <a href=${ze} class="fixed top-3 left-3 z-50 px-3 py-2 rounded-lg bg-superficie font-semibold text-accion shadow-alta -translate-y-24 focus:translate-y-0 print:hidden" onClick=${dv}>Saltar al contenido</a>
    <aside class="sticky top-2.5 m-2.5 mr-0 overflow-y-auto rounded-xl [background:linear-gradient(175deg,_var(--menu-2),_var(--menu-1)_70%)] shadow-alta [height:calc(100dvh_-_1.25rem)] [grid-area:side] max-[59.99rem]:hidden print:hidden!">${K("nav",void 0)}</aside>
    <dialog
      class="h-dvh max-w-none m-0 p-0 overflow-y-auto border-0 [border-top-right-radius:var(--radius-xl)] [border-bottom-right-radius:var(--radius-xl)] [background:linear-gradient(170deg,_var(--menu-2),_var(--menu-1)_62%)] [max-height:none] [width:min(16rem,_86vw)] backdrop:bg-velo open:animate-[cajon_0.22s_var(--ease-suave)_both]"
      id="kb-menu"
      aria-label="Menú"
      ref=${h}
      onClick=${O=>{O.target===O.currentTarget&&C()}}
      onClose=${()=>y.current?.focus()}
    >
      ${K("menu",C)}
    </dialog>
    <header class="sticky top-0 z-20 flex items-center gap-2 px-5 bg-fondo/75 backdrop-blur-md [grid-area:topbar] max-[40rem]:gap-1.5 max-[59.99rem]:px-4 max-[40rem]:px-3 print:hidden!">
      <button
        type="button"
        class="hidden items-center gap-2 min-h-8.5 px-2.5 border rounded-lg border-linea bg-transparent font-semibold shrink-0 max-[59.99rem]:inline-flex max-[40rem]:justify-center max-[40rem]:w-9 max-[40rem]:px-0 hover:bg-hundido"
        aria-label="Menú"
        aria-haspopup="dialog"
        aria-controls="kb-menu"
        ref=${y}
        onClick=${()=>h.current?.showModal()}
      >
        <${Ce} name="menu" size=${20} />
        <span class="max-[40rem]:hidden">Menú</span>
      </button>
      ${o.length?a`<nav class="flex-1 min-w-0 max-[59.99rem]:[&_li:not(:last-child)]:hidden max-[59.99rem]:[&_li::before]:hidden max-[79.99rem]:[&_li:not(:nth-last-child(-n+2))]:hidden max-[79.99rem]:[&_li:nth-last-child(2)::before]:hidden [&_ol]:flex [&_ol]:items-center [&_ol]:gap-1.5 [&_li]:inline-flex [&_li]:items-center [&_li]:gap-1.5 [&_li]:last:[flex-shrink:1] [&_li+li::before]:[content:var(--texto-barra)] [&_li]:last:min-w-0 [&_ol]:p-0 [&_ol]:list-none [&_ol]:overflow-hidden [&_[aria-current=page]]:overflow-hidden [&_ol]:text-nota [&_ol]:whitespace-nowrap [&_li]:text-tenue [&_li+li::before]:text-linea [&_a]:text-suave [&_a]:no-underline [&_a]:hover:text-accion [&_a]:hover:underline [&_[aria-current=page]]:font-semibold [&_[aria-current=page]]:text-ellipsis [&_[aria-current=page]]:whitespace-nowrap [&_[aria-current=page]]:text-tinta [&_li]:shrink-0" aria-label="Migas">
              <ol>
                ${o.map((O,T)=>a`<li key=${`${T}-${O.label}`}>
                    ${T===o.length-1?a`<span aria-current="page">${O.label}</span>`:O.to?a`<a href=${ze} onClick=${Ye(O.to)}>${O.label}</a>`:a`<span>${O.label}</span>`}
                  </li>`)}
              </ol>
            </nav>`:a`<span class="flex-1 min-w-0 max-[59.99rem]:[&_li:not(:last-child)]:hidden max-[59.99rem]:[&_li::before]:hidden max-[79.99rem]:[&_li:not(:nth-last-child(-n+2))]:hidden max-[79.99rem]:[&_li:nth-last-child(2)::before]:hidden [&_ol]:flex [&_ol]:items-center [&_ol]:gap-1.5 [&_li]:inline-flex [&_li]:items-center [&_li]:gap-1.5 [&_li]:last:[flex-shrink:1] [&_li+li::before]:[content:var(--texto-barra)] [&_li]:last:min-w-0 [&_ol]:p-0 [&_ol]:list-none [&_ol]:overflow-hidden [&_[aria-current=page]]:overflow-hidden [&_ol]:text-nota [&_ol]:whitespace-nowrap [&_li]:text-tenue [&_li+li::before]:text-linea [&_a]:text-suave [&_a]:no-underline [&_a]:hover:text-accion [&_a]:hover:underline [&_[aria-current=page]]:font-semibold [&_[aria-current=page]]:text-ellipsis [&_[aria-current=page]]:whitespace-nowrap [&_[aria-current=page]]:text-tinta [&_li]:shrink-0"></span>`}
      <div class="flex [flex-shrink:1] w-full max-w-68 min-w-9 ml-auto max-[40rem]:justify-center max-[40rem]:w-9 max-[40rem]:px-0" role="search" aria-label="Buscar en la base">
        <${hd} find=${d.find} onGo=${d.onGo} allPath=${d.allPath} shortcuts=${D} />
      </div>
      <${ea} id="menu-crear" label="Crear" icon="crear" items=${t.map(O=>({key:O.path,label:O.label,to:O.path}))} />
      <a
        href=${ze}
        onClick=${Ye("/avisos")}
        class="relative inline-flex items-center justify-center h-7.5 w-7.5 border border-transparent rounded-md bg-transparent text-tenue transition-colors hover:text-tinta shrink-0"
        aria-label=${v?`Avisos: ${v} sin leer`:"Avisos"}
        aria-current=${n==="/avisos"?"page":void 0}
      >
        <${Ce} name="campana" size=${18} />
        ${v?a`<span key=${v} class="absolute -top-0.5 right-0 min-w-4 px-1 rounded-full bg-marca leading-4 text-[0.6875rem] font-semibold tabular-nums text-center text-marca-tinta animate-salta" aria-hidden="true">${v>99?"99+":v}</span>`:null}
      </a>
      <${Ql} value=${c} onChange=${u} />
    </header>
    ${p?a`<div class="group/banner-warn py-2.5 px-5 border-t-0 border-x-0 rounded-none bg-aviso-tenue [grid-area:notice] max-[59.99rem]:px-4" role="status">
            <p>${p.text}${p.action?a` <${Y} to=${p.action.to}>${p.action.label}<//>`:null}</p>
          </div>`:null}
    <main class="min-w-0 px-5 pt-1.5 pb-10 [grid-area:main] max-[59.99rem]:px-4 max-[40rem]:px-3" data-seccion=${g.split("/")[1]||"inicio"}>
      ${b}
    </main>
  </div>`}function I(e){let[o,r]=$({data:void 0,error:null,loading:e!==null}),[t,n]=$(0);Q(()=>{if(e===null){r(l=>l.loading?{...l,loading:!1}:l);return}let s=!0;return r(l=>({...l,error:null,loading:!0})),M.get(e).then(l=>{s&&r({data:l,error:null,loading:!1})},l=>{s&&r({data:void 0,error:Le(l),loading:!1})}),()=>{s=!1}},[e,t]);let i=Zr(()=>n(s=>s+1),[]);return{...o,reload:i}}var Tr=new Map,Pd="kb-borrador:";function la(e){let o=Se.get().session?.user.user;return o?`${Pd}${o}|${e}`:void 0}function Dd(e){let o=la(e);if(o)try{let r=sessionStorage.getItem(o);return r===null?void 0:{value:JSON.parse(r)}}catch{return}}function pv(e,o){let r=la(e);if(r)try{sessionStorage.setItem(r,JSON.stringify(o))}catch{}}function $i(e){let o=la(e);if(o)try{sessionStorage.removeItem(o)}catch{}}function Id(e){try{return Object.keys(sessionStorage).filter(o=>o.startsWith(e))}catch{return[]}}function cv(e,o){if(Tr.has(e))return Tr.get(e);let r=Dd(e);return r?r.value:o}function uv(e,o,r){Tr.set(e,o),r!==void 0&&JSON.stringify(o)===JSON.stringify(r)?$i(e):pv(e,o)}function mv(e){Se.get().session&&(Tr.delete(e),$i(e))}function da(){Tr.clear();for(let e of Id(Pd))try{sessionStorage.removeItem(e)}catch{}}function Bd(e,o){let r=la(e);if(!r)return[];let t=r.slice(0,r.length-e.length);return Id(r).map(n=>n.slice(t.length)).filter(n=>!n.startsWith(o)).flatMap(n=>{let i=Dd(n);return i?[{key:n,value:i.value}]:[]})}function Od(e){for(let o of e)Tr.delete(o),$i(o)}function Te(e,o){let[r,t]=$(()=>e?cv(e,o):o);return Q(()=>{e&&uv(e,r,o)},[e,r]),Q(()=>()=>{e&&mv(e)},[e]),[r,t]}function st(e){try{e(sessionStorage)}catch{}}async function pa(e){let o=await _o("GET","/me",{token:e});return st(r=>r.setItem(Go,e)),Se.set({session:{token:e,user:o}}),o}async function qd(){try{return(await _o("GET","/session",{anonymous:!0}))?.modo==="contrasena"?"contrasena":"token"}catch{return"token"}}async function Md(e,o,r){let n=await _o("POST","/session",{anonymous:!0,json:r?{usuario:e,contrasena:o,codigo:r}:{usuario:e,contrasena:o}});return st(i=>i.setItem(Go,n.token)),Se.set({session:vi(n)}),n.usuario}function vi(e){return{token:e.token,user:e.usuario,mustChange:e.debe_cambiar,mustEnroll:e.configurar_segundo_factor}}async function Nd(e,o){let r=await _o("PUT","/me/contrasena",{json:{actual:e,nueva:o}});lt(vi(r))}async function jd(e){let o=await _o("POST","/me/segundo-factor/confirmar",{json:{codigo:e}});return lt(vi(o)),o.codigos_respaldo}function lt(e){let o=Se.get().session;if(!o)return;let r={...o,...e};e.token&&st(t=>t.setItem(Go,r.token)),Se.set({session:r})}function ca(){let e=Se.get().session;ko(e)&&_o("DELETE","/session",{token:e?.token}).catch(()=>{}),st(o=>o.removeItem(Go)),Se.set({session:null,signIn:null}),da(),ho(null),Ie("/login")}function hi(){let e="";return st(o=>{e=o.getItem(Go)??""}),e}function ye(){return mo(Se,e=>e.session)}function Fd(){return mo(Se,e=>e.signIn)}var fv=6e3,gv=1;function V(e){let o=gv++;Se.set(r=>({toasts:[...r.toasts,{...e,id:o}]})),e.kind!=="error"&&setTimeout(()=>_i(o),fv)}function _i(e){Se.set(o=>({toasts:o.toasts.filter(r=>r.id!==e)}))}function zd(){return mo(Se,e=>e.toasts)}function Ud(){return a`<svg class="w-full max-w-md mx-auto max-md:h-36" viewBox="0 0 600 500" aria-hidden="true">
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
  </svg>`}function Vd(){sa("Ingresar");let e=Fd(),[o,r]=$(null),[t,n]=$(e?.user??""),[i,s]=$(""),[l,p]=$(""),[d,c]=$(""),[u,f]=$(!1),[m,v]=$(!1),[b,g]=$(null);Q(()=>{qd().then(r)},[]);let x=o==="contrasena",h=x?t.trim()!==""&&i!==""&&(!u||d.trim()!==""):l.trim()!=="",y=async E=>{if(E.preventDefault(),!(m||!h)){v(!0),g(null);try{let k=x?await Md(t.trim(),i,u?d.trim():void 0):await pa(l.trim());V({kind:"ok",title:`Sesión iniciada como ${k.name}`})}catch(k){if(v(!1),k instanceof ce&&k.code==="TOTP_REQUIRED"){f(!0);return}g(Le(k)),c(""),u||s("")}}},C=x?a`<${w} id="usuario" label="Usuario">
          <${q} id="usuario" value=${t} onInput=${n} autocomplete="username" required autofocus=${t===""} />
        <//>
        <${w} id="contrasena" label="Contraseña">
          <${q} id="contrasena" type="password" value=${i} onInput=${s} autocomplete="current-password" required autofocus=${t!==""} />
        <//>
        ${u?a`<${w}
                id="codigo"
                label="Código de verificación"
                hint="Los 6 números de su aplicación de autenticación, o uno de sus códigos de respaldo."
              >
                <${q} id="codigo" value=${d} onInput=${c} autocomplete="one-time-code" maxLength=${12} describedBy="codigo-hint" required autofocus />
              <//>`:null}`:a`<${w} id="token" label="Token de administrador o de revisor" hint="Pegue el token que recibió al crear su usuario. Se guarda solo en esta pestaña.">
        <${q} id="token" type="password" value=${l} onInput=${p} autocomplete="off" describedBy="token-hint" required autofocus />
      <//>`;return a`<main class="grid min-h-dvh [background:radial-gradient(36rem_28rem_at_46%_6%,_var(--brillo),_transparent_72%),_linear-gradient(165deg,_var(--menu-2),_var(--menu-1)_75%)] supports-[color:color-mix(in_lab,_red,_red)]:[background:radial-gradient(36rem_28rem_at_46%_6%,_color-mix(in_oklab,_var(--brillo)_30%,_transparent),_transparent_72%),_linear-gradient(165deg,_var(--menu-2),_var(--menu-1)_75%)] max-md:[grid-template-rows:auto_1fr] md:[grid-template-columns:minmax(0,_1.05fr)_minmax(0,_1fr)]">
    <div class="flex flex-col justify-between gap-6 px-8 pt-10 overflow-hidden text-white max-md:px-5 max-md:pt-6">
      <div class="grid gap-1">
        <p class="flex items-center gap-2.5 text-destacado font-titulo"><${ia} />Base de conocimiento</p>
        <p class="mt-5 leading-10 font-titulo text-[2rem] [max-width:18ch] [text-wrap:balance] max-md:hidden">Lo que el equipo sabe, revisado y a mano</p>
        <p class="text-white [max-width:38ch] max-md:hidden">Proyectos, decisiones y correcciones en un solo lugar, con el sello de quien las comprobó.</p>
      </div>
      <${Ud} />
    </div>
    <div class="grid place-items-center p-6 bg-superficie [background-image:radial-gradient(26rem_20rem_at_100%_0,_var(--velo-1),_transparent_70%),_radial-gradient(24rem_20rem_at_0_100%,_var(--velo-2),_transparent_70%)] max-md:[place-items:start] max-md:justify-items-center md:my-2.5 md:mr-2.5 max-md:[border-top-left-radius:var(--radius-2xl)] max-md:[border-top-right-radius:var(--radius-2xl)] md:rounded-2xl">
    <form class="group/login-card grid gap-3.5 w-full max-w-78 p-0 rounded-xl border-linea/70 border-0 bg-transparent shadow-none group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" onSubmit=${y}>
      <div>
        <${P}>${u?"Confirme que es usted":"Panel de administración"}<//>
        <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${u?"Su cuenta pide un segundo paso.":"Ingrese con su usuario de la base."}</p>
      </div>
      ${e?.reason==="expired"&&!b?a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status">
              <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">La sesión terminó</p>
              <p class="mt-0.5 text-nota">
                ${x?"La sesión venció o se cerró.":"El token venció, fue renovado o fue revocado."} Ingrese de nuevo para volver a donde
                estaba, con lo que había escrito.
              </p>
            </div>`:null}
      ${b?a`<${L} ...${b} />`:null}
      ${o===null?a`<${G} label="Preparando el ingreso" />`:C}
      <${_} type="submit" busy=${m} disabled=${o===null||!h}>Ingresar<//>
    </form>
    </div>
  </main>`}function Pe({title:e,children:o}){return a`<div class="px-5 py-6 border-dashed border rounded-xl border-control/40 bg-superficie text-center text-suave [&>svg]:mx-auto [&>svg]:mb-2 group-[&]/listing:border-0 group-[&]/listing:border-t group-[&]/listing:rounded-none group-[&]/listing:border-linea group-[&]/listing:shadow-none group-[[aria-busy=true]]/results:[cursor:progress] group-[[aria-busy=true]]/results:opacity-60"><${Rd} />
    <p class="font-semibold text-tinta">${e}</p>
    ${o?a`<div class="mt-1.5">${o}</div>`:null}
  </div>`}var bv={idle:"",copied:"Copiado al portapapeles.",manual:"El navegador no permitió copiar: el texto quedó seleccionado; cópielo con Ctrl+C."};function ao({id:e,label:o,value:r,autofocus:t=!1}){let n=Re(null),[i,s]=$("idle");Q(()=>{t&&n.current?.focus()},[]);let l=async()=>{try{await navigator.clipboard.writeText(r),s("copied")}catch{n.current?.select(),s("manual")}};return a`<div class="grid content-start gap-1 min-w-0" data-campo>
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
    <p id=${`${e}-status`} class="wrap-anywhere text-nota text-tenue" aria-live="polite">${bv[i]}</p>
  </div>`}function Hd({codes:e,onDone:o}){return a`<div class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
    <${P} level=${2}>Códigos de respaldo<//>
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
    <${ao} id="codigos-respaldo" label="Los diez códigos, para copiarlos" value=${e.join(" ")} />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} onClick=${o}>Ya los guardé<//>
    </div>
  </div>`}var Gd=/^\d{1,3}(\.\d{1,3}){3}$/;function Kd(e,o){if(!e||!Gd.test(o))return;let r;try{r=new URL(e).hostname}catch{return}return Gd.test(r)?void 0:`${o} ${r}`}function Wd(e){return["Extraiga el archivo en C:\\ con «Extraer todo»: queda la carpeta C:\\kb-kit.","Haga doble clic en C:\\kb-kit\\instalar.cmd y siga lo que pide.",e==="oauth"?"Cierre y vuelva a abrir Claude Code; escriba /mcp, elija kb y entre con su usuario y su contraseña.":"Cierre y vuelva a abrir Claude Code: el instalador le pide su token de la base, que le entrega el administrador."]}function Qd(e,o){let r=new Map((o?.usuarios??[]).map(t=>[t.usuario,t]));return e.map(t=>{let n=r.get(t.user);return n?{...t,kitUsage:n}:{...t}})}function Yd(e,o){return e.filter(r=>(!o.idle||!!r.kitUsage?.sin_actividad)&&(!o.outdated||!!r.kitUsage?.desactualizado))}function Xd(e,o){return!e||e.servicio?"—":e.kit?e.desactualizado?`${e.kit} (hay ${o})`:e.kit:"sin kit"}function Jd({info:e,hostsLine:o,busy:r=!1,failure:t=null,onDownload:n}){let i=!!e?.servidor;return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="kit-titulo">
    <h2 id="kit-titulo" class="mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0">Instalar en mi PC</h2>
    <p>
      El kit conecta Claude Code con la base: las skills /kb:contexto, /kb:cerrar y /kb:doc, y la conexión con el servidor.
      ${e?a` Versión ${e.version}.`:null}
    </p>
    ${t?a`<${L} ...${t} />`:null}
    ${e&&!i?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Todavía no se puede descargar: falta la dirección del servidor en su configuración. Avísele al administrador.</p>`:null}
    ${e&&i?a`<ol class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            ${Wd(e.modo).map(s=>a`<li>${s}</li>`)}
          </ol>`:null}
    ${o?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
            Su PC todavía no encuentra el servidor por su nombre. Antes de instalar, agregue esta línea al archivo
            C:\\Windows\\System32\\drivers\\etc\\hosts (como administrador): <code>${o}</code>
          </p>`:null}
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} busy=${r} disabled=${!i} onClick=${n}>${e?`Descargar ${e.archivo}`:"Descargar el kit"}<//>
    </div>
  </section>`}var $v={neutral:"inline-flex items-center gap-1.5 min-h-5 px-2 rounded-full bg-hundido text-nota font-medium whitespace-nowrap text-suave",info:"inline-flex items-center gap-1.5 min-h-5 px-2 rounded-full bg-accion-tenue text-nota font-medium whitespace-nowrap text-accion-2",ok:"inline-flex items-center gap-1.5 min-h-5 px-2 rounded-full bg-ok-tenue text-nota font-medium whitespace-nowrap text-ok",warn:"inline-flex items-center gap-1.5 min-h-5 px-2 rounded-full bg-aviso-tenue text-nota font-medium whitespace-nowrap text-aviso",danger:"inline-flex items-center gap-1.5 min-h-5 px-2 rounded-full bg-error-tenue text-nota font-medium whitespace-nowrap text-error",brand:"inline-flex items-center gap-1.5 min-h-5 px-2 rounded-full bg-accion text-nota font-medium whitespace-nowrap text-accion-texto"};function J({tone:e="neutral",dot:o=!1,children:r}){return a`<span class=${$v[e]}>${o?a`<span class="w-1.5 h-1.5 rounded-full bg-current shrink-0" aria-hidden="true"></span>`:null}${r}</span>`}function Zd({sessions:e,tokenExpires:o,busy:r,failure:t,onCloseOthers:n}){let i=e.filter(s=>!s.actual).length;return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="sesiones-titulo">
    <${P} level=${2} id="sesiones-titulo">Sesiones abiertas<//>
    ${t?a`<${L} ...${t.error} />`:null}
    <ul class="grid gap-1 p-0 list-none">
      ${e.map(s=>a`<li key=${`${s.abierta}-${s.direccion}`}>
          ${s.actual?a`<${J} tone="info">Esta sesión<//> `:null}desde${" "}
          <code class="wrap-anywhere">${s.direccion||"dirección desconocida"}</code> · abierta el ${Z(s.abierta)} · vence el${" "}
          ${Z(s.vence)}
        </li>`)}
    </ul>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Cerrar las demás no cierra Claude Code: su ingreso no es una sesión del panel. Cambiar la contraseña cierra todo.
      ${o?` Su token personal vence el ${qe(o)}.`:""}
    </p>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} variant="secondary" busy=${r} disabled=${i===0} onClick=${n}>
        ${i===0?"No hay otras sesiones":`Cerrar las demás (${i})`}
      <//>
    </div>
  </section>`}var vv={pendiente:{tone:"warn",label:"Pendiente"},aprobada:{tone:"ok",label:"Aprobada"},rechazada:{tone:"danger",label:"Rechazada"}};function ua({returned:e,proposals:o,total:r}){return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="devueltas-titulo">
      <${P} level=${2} id="devueltas-titulo">Devueltas a usted<//>
      ${e.length?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Un revisor las devolvió: corríjalas desde Claude Code y vuelven a la cola de verificación.</p>
              <ul class="grid gap-1 p-0 list-none">
                ${e.map(t=>a`<li key=${t.id}>
                    <code class="wrap-anywhere">${t.id}</code> · ${t.titulo}
                    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Devuelta por ${t.devuelta_por||"un revisor"}${t.fecha?` el ${qe(t.fecha)}`:""}: ${t.motivo}</p>
                  </li>`)}
              </ul>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Nada devuelto.</p>`}
    </section>
    <section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="propuestas-titulo">
      <${P} level=${2} id="propuestas-titulo">Mis propuestas<//>
      ${o.length?a`<ul class="grid gap-1 p-0 list-none">
                ${o.map(t=>{let n=vv[t.estado_propuesta]??{tone:"neutral",label:t.estado_propuesta};return a`<li key=${t.id}>
                    <${J} tone=${n.tone} dot=${!0}>${n.label}<//> <code class="wrap-anywhere">${t.id}</code> · ${t.titulo}
                    ${t.resolucion?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${t.fecha_revision?`${qe(t.fecha_revision)}: `:""}${t.resolucion}</p>`:null}
                  </li>`})}
              </ul>
              ${r>o.length?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Se muestran las ${o.length} más recientes de ${r}.</p>`:null}`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Todavía no propuso cambios.</p>`}
    </section>`}var dt={codigos:{label:"Nuevos códigos de respaldo",submit:"Generar códigos nuevos",note:"Los anteriores dejan de servir y los nuevos se muestran una sola vez."},quitar:{label:"Quitar el segundo factor",submit:"Quitar el segundo factor",note:"Para cambiar de teléfono: quítelo y configure uno nuevo en esta misma página."}};function ep({left:e,required:o,busy:r,failure:t,onSubmit:n}){let[i,s]=$(null),[l,p]=$(""),[d,c]=$(""),u=t?.fields??{},f=v=>{s(v),p(""),c("")},m=v=>{v.preventDefault(),i&&l&&d.trim()&&n(i,l,d.trim())};return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="segundo-factor-titulo">
    <${P} level=${2} id="segundo-factor-titulo">Verificación en dos pasos<//>
    <p>Activa: el ingreso pide el código de su aplicación. ${oa(e)} sin usar.</p>
    ${i?a`<form class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" onSubmit=${m}>
            <${P} level=${3}>${dt[i].label}<//>
            <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
              ${dt[i].note}${i==="quitar"&&o?" Su rol lo exige: el próximo ingreso le pide uno nuevo.":""}
            </p>
            ${t?a`<${L} ...${t.error} />`:null}
            <${w} id="factor-contrasena" label="Su contraseña" error=${u.contrasena??""}>
              <${q}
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
            <${w} id="factor-codigo" label="Código de la aplicación o uno de respaldo" error=${u.codigo??""}>
              <${q} id="factor-codigo" value=${d} onInput=${c} autocomplete="one-time-code" invalid=${!!u.codigo} required />
            <//>
            <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
              <${_} type="submit" variant=${i==="quitar"?"danger":"primary"} busy=${r} disabled=${!l||!d.trim()}>
                ${dt[i].submit}
              <//>
              <${_} variant="secondary" disabled=${r} onClick=${()=>f(null)}>Cancelar<//>
            </div>
          </form>`:a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
            <${_} variant="secondary" onClick=${()=>f("codigos")}>${dt.codigos.label}<//>
            <${_} variant="danger" onClick=${()=>f("quitar")}>${dt.quitar.label}<//>
          </div>`}
  </section>`}function op({side:e,path:o,label:r}){return a`<svg class="block h-auto w-44 max-w-full rounded-lg" viewBox=${`0 0 ${e} ${e}`} role="img" aria-label=${r} shape-rendering="crispEdges">
    <rect width=${e} height=${e} fill="#ffffff" />
    <path d=${o} fill="#000000" />
  </svg>`}function rp({required:e,setup:o,busy:r,failure:t,onStart:n,onConfirm:i}){let[s,l]=$(""),p=d=>{d.preventDefault(),s.trim()&&i(s.trim())};return o?a`<form class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" onSubmit=${p} aria-labelledby="segundo-factor-titulo">
    <${P} level=${2} id="segundo-factor-titulo">Verificación en dos pasos<//>
    <ol class="grid gap-1.5 pl-5 list-decimal">
      <li>Instale en su teléfono Google Authenticator o Microsoft Authenticator.</li>
      <li>En la aplicación, toque «+» y escanee este código QR.</li>
      <li>Escriba el código de 6 números que muestra la aplicación.</li>
    </ol>
    <${op} side=${o.qr.lado} path=${o.qr.trazo} label=${`Código QR para agregar ${o.emisor} (${o.cuenta}) a la aplicación`} />
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Si no puede escanearlo, elija «Ingresar una clave de configuración» (o «Introducir clave»): como nombre,${" "}
      <strong>${o.emisor} (${o.cuenta})</strong>; como clave, la de abajo; tipo «Basada en el tiempo».
    </p>
    <${ao} id="clave-segundo-factor" label="Clave de configuración" value=${o.clave} autofocus />
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Desde el teléfono, este enlace abre la aplicación con la cuenta ya cargada: <a href=${o.enlace}>agregar a la aplicación</a>.</p>
    ${t?a`<${L} ...${t.error} />`:null}
    <${w} id="codigo-segundo-factor" label="Código de la aplicación" error=${t?.fields.codigo??""}>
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
      <${P} level=${2} id="segundo-factor-titulo">Verificación en dos pasos<//>
      <p>
        ${e?"Su rol verifica y aprueba: para seguir usando el panel necesita un segundo factor, el código de una aplicación de autenticación en su teléfono.":"Además de la contraseña, el ingreso puede pedir el código de una aplicación de autenticación en su teléfono."}
      </p>
      ${t?a`<${L} ...${t.error} />`:null}
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${_} busy=${r} onClick=${n}>Configurar el segundo factor<//>
      </div>
    </section>`}var hv=new Set(["docm","dotm","xlsm","xltm","xlam","pptm","potm","ppsm","sldm"]),tp=/^\d{4}-\d{2}-\d{2}$/,ap=new Intl.NumberFormat("es",{maximumFractionDigits:1}),Qo=2e3,ma=20,np=200,_v=8e3;function ip(e){return new URLSearchParams({text:e.trim()}).toString().length-5<=_v}var sp="Tiene demasiados símbolos o tildes para enviarlo con el archivo: acórtelo, o complételo después en la ficha.";function lp(e){let o=e.lastIndexOf(".");return o>0?e.slice(o+1).toLowerCase():""}function yi(e){let o=e.split(/[\\/]/).pop()??e,r=lp(o);return(r?o.slice(0,-(r.length+1)):o).replace(/[_]+/g," ").replace(/\s+/g," ").trim()}function lo(e){return typeof e!="number"||!Number.isFinite(e)?"—":e<1024?`${e} B`:e<1024*1024?`${ap.format(e/1024)} KB`:`${ap.format(e/(1024*1024))} MB`}function dp(e,{formatos:o,maxBytes:r}){let t=lp(e.name);if(e.name.length>np)return`El nombre del archivo tiene más de ${np} caracteres: acórtelo antes de subirlo.`;if(hv.has(t))return`.${t} es un formato con macros: no se acepta.`;if(!o.includes(t))return`No se aceptan archivos .${t||"(sin extensión)"}. Se aceptan: ${o.join(", ")}.`;if(e.size===0)return"El archivo está vacío.";if(e.size>r)return`Pesa ${lo(e.size)} y el máximo es ${lo(r)}.`}function pp(e="",o=""){return{proyecto:e,modulo:o,titulo:"",resumen:"",version:"1",fecha:"",clase:"",responsable:"",revisar_el:""}}function cp(e,o,r){let t={},n=o?dp(o,r):"Elija el archivo.";n&&(t.archivo=n),e.proyecto||(t.proyecto="Elija el proyecto.");let i=e.titulo.trim()||(o?yi(o.name):"");return o&&(i.length<3||i.length>120)&&(t.titulo="Escriba un título de 3 a 120 caracteres."),e.resumen.trim().length>Qo?t.resumen=`Escriba hasta ${Qo} caracteres.`:ip(e.resumen)||(t.resumen=sp),e.version.trim().length>ma&&(t.version=`Escriba hasta ${ma} caracteres.`),e.fecha&&!tp.test(e.fecha)&&(t.fecha="Indique una fecha."),e.revisar_el&&!tp.test(e.revisar_el)&&(t.revisar_el="Indique una fecha."),t}function xi(e){return typeof e=="string"&&/^\d+$/.test(e)?String(Number(e)+1):void 0}function up(e,o,r,t){let n={},i=o?dp(o,r):"Elija el archivo de la nueva versión.";i&&(n.archivo=i);let s=e.version.trim();return!s&&xi(t)===void 0?n.version=`La versión actual es «${String(t)}»: indique la nueva.`:s&&s===String(t)?n.version=`La versión ${s} ya es la actual.`:s.length>ma&&(n.version=`Escriba hasta ${ma} caracteres.`),e.notas.trim().length>Qo?n.notas=`Escriba hasta ${Qo} caracteres.`:ip(e.notas)||(n.notas=sp),n}function wi(e){let o=new URLSearchParams;for(let[r,t]of Object.entries(e))t.trim()&&o.set(r,t.trim());return o.toString()}function mp(e,o){return`/documents?${wi({project:e.proyecto,fileName:o,modulo:e.modulo,titulo:e.titulo,resumen:e.resumen,version:e.version,fecha_documento:e.fecha,clase:e.clase??"",responsable:e.responsable??"",revisar_el:e.revisar_el??""})}`}function fp(e,o,r){return`/documents/${e}/versions?${wi({fileName:r,version:o.version,notas:o.notas})}`}function gp(e,o){return o?`/documents/${e}/archivo?${wi({commit:o})}`:`/documents/${e}/archivo`}function pt(e){let o=/filename\*=UTF-8''([^;]+)/i.exec(e)?.[1];if(!o)return"documento";try{return decodeURIComponent(o)}catch{return"documento"}}function cr(e,o){let r=URL.createObjectURL(e),t=document.createElement("a");t.href=r,t.download=o,document.body.append(t),t.click(),t.remove(),setTimeout(()=>URL.revokeObjectURL(r),0)}function xe(e,o=(r,t)=>t){let[r,t]=$(!1),[n,i]=$(null);return{busy:r,failure:n,clear:()=>i(null),submit:async(...l)=>{t(!0),i(null);try{return await e(...l)}catch(p){let d=p instanceof ce?p.suggestion:void 0;i(o(p,{error:Le(p),fields:yl(p),similar:Gt(p),...d?{suggestion:d}:{}}));return}finally{t(!1)}}}}function ae(e){let[o,r]=$(!1);return{busy:o,run:async(...n)=>{r(!0);try{return await e(...n)}catch(i){let{title:s,detail:l,requestId:p}=Le(i);V({kind:"error",title:s,detail:l,reference:p});return}finally{r(!1)}}}}function fa({user:e,until:o,onSaved:r}){let[t,n]=$(o??""),i=ae(async s=>{await M.put(`/users/${encodeURIComponent(e)}/ausencia`,s?{hasta:s}:{}),V({kind:"ok",title:s?`Ausente hasta el ${he(s)}`:"De vuelta",detail:s?"Lo nuevo de sus proyectos va al suplente.":"Lo nuevo vuelve a llegarle."}),r()});return a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <${w} id="ausencia-hasta" label="Ausente hasta (incluido)" hint="Mientras tanto, lo nuevo de sus proyectos lo recibe el revisor suplente.">
      <${q} id="ausencia-hasta" type="date" value=${t} onInput=${n} describedBy="ausencia-hasta-hint" />
    <//>
    <span class="group/actions flex flex-wrap items-center gap-2">
      <${_} variant="secondary" size="sm" busy=${i.busy} disabled=${!t} onClick=${()=>i.run(t)}>Marcar la ausencia<//>
      ${o?a`<${_} variant="ghost" size="sm" disabled=${i.busy} onClick=${()=>i.run(void 0)}>Terminar la ausencia<//>`:null}
    </span>
  </div>`}function bp(){let e=ye(),[o,r]=$(""),[t,n]=$(""),[i,s]=$(""),[l,p]=$(""),[d,c]=$(null),[u,f]=$(null),m=!!e?.mustEnroll,v=!!e?.mustChange||m,b=ko(e)&&!v,g=I(b?"/me/cuenta":null),x=I(b?"/me/sessions":null),h=I(b?"/me/propuestas":null),y=I(b?"/me/devueltas":null),C=b&&le(e?.user.role??"","revisor"),E=I(C?"/me":null),k=xe(async()=>{let{cerradas:W}=await M.post("/me/sessions/close-others");V({kind:"ok",title:W===1?"Se cerró la otra sesión":`Se cerraron ${W} sesiones`,detail:"Esta sigue abierta."}),x.reload()}),K=xe(async(W,se,_e)=>{if(W==="codigos"){let B=await M.post("/me/segundo-factor/codigos",{contrasena:se,codigo:_e});f(B.codigos_respaldo);return}await M.post("/me/segundo-factor/quitar",{contrasena:se,codigo:_e}),V({kind:"ok",title:"Se quitó su segundo factor",detail:"Puede configurar uno nuevo ahora mismo, en esta página."}),g.reload()}),D=I(e&&!v?"/me/kit/info":null),O=xe(async()=>{let W=await M.download("/me/kit");cr(W.blob,D.data?.archivo??"kb-kit.zip")}),T=a`<${Jd}
    info=${D.data??null}
    hostsLine=${Kd(D.data?.servidor??null,location.hostname)}
    busy=${O.busy}
    failure=${O.failure?.error??D.error??null}
    onDownload=${()=>O.submit()}
  />`,H=xe(async()=>{c(await M.post("/me/segundo-factor"))}),A=xe(async W=>{f(await jd(W)),c(null),V({kind:"ok",title:"Segundo factor configurado",detail:"Desde ahora, el ingreso pide el código de la aplicación."})}),S=xe(async()=>{await Nd(o,t),V({kind:"ok",title:"Contraseña cambiada",detail:"Las demás sesiones abiertas con su usuario se cerraron."});let W=e?.user;W&&Ie(ur(W.role))});if(!ko(e))return a`<${ee} title="Mi cuenta">
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Este servidor entra al panel con el token de cada persona: las contraseñas se usan cuando las cuentas viven en la base de datos.</p>
      ${T}
    <//>`;let N=async W=>{if(W.preventDefault(),t!==i){p("No coincide con la contraseña nueva.");return}p(""),await S.submit()},F=S.failure?.fields??{};if(u)return a`<${ee} title="Mi cuenta"><${Hd} codes=${u} onDone=${()=>{f(null),g.reload();let se=e?.user;m&&se&&Ie(ur(se.role))}} /><//>`;let oe=g.data,fe=m||oe&&oe.segundo_factor!=="activo"?a`<${rp}
          required=${m||!!oe?.segundo_factor_obligatorio}
          setup=${d}
          busy=${H.busy||A.busy}
          failure=${A.failure??H.failure}
          onStart=${()=>H.submit()}
          onConfirm=${W=>A.submit(W)}
        />`:oe?a`<${ep}
            left=${oe.codigos_respaldo??0}
            required=${oe.segundo_factor_obligatorio}
            busy=${K.busy}
            failure=${K.failure}
            onSubmit=${(W,se,_e)=>K.submit(W,se,_e)}
          />`:null,j=b?a`${x.data?a`<${Zd}
              sessions=${x.data.sesiones}
              tokenExpires=${e?.user.expires}
              busy=${k.busy}
              failure=${k.failure}
              onCloseOthers=${()=>k.submit()}
            />`:null}
      ${h.data&&y.data?a`<${ua} returned=${y.data.devueltas} proposals=${h.data.propuestas} total=${h.data.total} />`:null}
      ${E.data?a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="ausencia-titulo">
              <${P} level=${2} id="ausencia-titulo">Ausencia<//>
              <${fa} user=${E.data.user} until=${E.data.ausente_hasta} onSaved=${E.reload} />
            </section>`:null}
      ${[g,x,h,y].map(W=>W.error?a`<${L} ...${W.error} onRetry=${W.reload} />`:null)}`:null;return m?a`<${ee} title="Mi cuenta">${fe}<//>`:a`<${ee} title="Mi cuenta">
    ${e?.mustChange?a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status">
            <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Su contraseña es temporal</p>
            <p class="mt-0.5 text-nota">Elija una contraseña propia para seguir usando el panel.</p>
          </div>`:null}
    <form class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" onSubmit=${N}>
      <input type="text" name="usuario" autocomplete="username" value=${e?.user.user??""} readOnly=${!0} hidden=${!0} />
      ${S.failure?a`<${L} ...${S.failure.error} />`:null}
      <${w} id="actual" label=${e?.mustChange?"Contraseña temporal":"Contraseña actual"} error=${F.actual??""}>
        <${q} id="actual" type="password" value=${o} onInput=${r} autocomplete="current-password" invalid=${!!F.actual} required autofocus />
      <//>
      <${w}
        id="nueva"
        label="Contraseña nueva"
        hint="Al menos 12 caracteres, sin el nombre de usuario. Una frase de varias palabras es más fácil de recordar y más segura."
        error=${F.nueva??""}
      >
        <${q}
          id="nueva"
          type="password"
          value=${t}
          onInput=${n}
          autocomplete="new-password"
          invalid=${!!F.nueva}
          describedBy="nueva-hint"
          required
        />
      <//>
      <${w} id="repetida" label="Repita la contraseña nueva" error=${l}>
        <${q} id="repetida" type="password" value=${i} onInput=${s} autocomplete="new-password" invalid=${!!l} required />
      <//>
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${_} type="submit" busy=${S.busy} disabled=${o===""||t===""||i===""}>Cambiar la contraseña<//>
      </div>
    </form>
    ${fe}
    ${j}
    ${e?.mustChange?null:T}
  <//>`}var ga=40;function $p(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase()}function yv(e,o){let r=$p(o).split(/\s+/).filter(Boolean);return r.length?e.filter(t=>r.every(n=>$p(t.label).includes(n))):e}function ba({id:e,value:o,onChange:r,options:t,invalid:n=!1,describedBy:i,disabled:s=!1,placeholder:l="Escriba para buscar"}){let[p,d]=$(!1),[c,u]=$(""),[f,m]=$(0),v=Re(null),b=t.find(E=>E.value===o),g=yv(t,c),x=g.slice(0,ga);Q(()=>{if(!p)return;let E=k=>{v.current?.contains(k.target)||d(!1)};return document.addEventListener("mousedown",E),()=>document.removeEventListener("mousedown",E)},[p]),Q(()=>{p&&document.getElementById(`${e}-op-${f}`)?.scrollIntoView({block:"nearest"})},[f,p]);let h=()=>{s||p||(u(""),m(Math.max(0,t.slice(0,ga).findIndex(E=>E.value===o))),d(!0))},y=E=>{d(!1),E!==o&&r(E)},C=E=>{if(E.key==="ArrowDown"||E.key==="ArrowUp"){if(E.preventDefault(),!p){h();return}m((f+(E.key==="ArrowDown"?1:-1)+x.length)%Math.max(1,x.length))}else if(E.key==="Enter"&&p){E.preventDefault();let k=x[f];k&&y(k.value)}else E.key==="Escape"&&p?(E.preventDefault(),E.stopPropagation(),d(!1)):E.key==="Tab"&&d(!1)};return a`<div class="relative" ref=${v}>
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
      onInput=${E=>{d(!0),u(E.currentTarget.value),m(0)}}
      onKeyDown=${C}
    />
    ${p?a`<ul id=${`${e}-lista`} class="absolute [inset-inline:0px] [top:calc(100%_+_4px)] z-30 max-h-64 min-w-60 p-1 list-none overflow-y-auto border rounded-lg border-linea bg-superficie shadow-alta animate-cae" role="listbox">
            ${x.map((E,k)=>a`<li
                key=${E.value}
                id=${`${e}-op-${k}`}
                class="px-2.5 py-1.5 rounded-lg cursor-pointer aria-selected:bg-accion-tenue"
                role="option"
                aria-selected=${k===f?"true":"false"}
                onMouseEnter=${()=>m(k)}
                onMouseDown=${K=>K.preventDefault()}
                onClick=${()=>y(E.value)}
              >
                ${E.label}
              </li>`)}
            ${g.length>ga?a`<li class="px-2.5 py-1.5 text-nota text-tenue" role="presentation">y ${g.length-ga} más: escriba para acotar</li>`:null}
            ${x.length?null:a`<li class="px-2.5 py-1.5 text-nota text-tenue" role="presentation">Nada coincide</li>`}
          </ul>`:null}
  </div>`}var xv=13;function z({id:e,value:o,onChange:r,options:t,invalid:n=!1,describedBy:i,disabled:s=!1}){return t.length>=xv?a`<${ba} id=${e} value=${o} onChange=${r} options=${t} invalid=${n} describedBy=${i} disabled=${s} />`:a`<select
    id=${e}
    class="min-h-8.5 w-full px-2.5 py-1 pr-7 border rounded-lg border-control bg-superficie text-tinta transition-colors appearance-none [background-image:linear-gradient(45deg,_transparent_50%,_var(--tenue)_50%),_linear-gradient(-45deg,_transparent_50%,_var(--tenue)_50%)] [background-size:5px_5px] [background-position:right_15px_top_50%,_right_10px_top_50%] [background-repeat:no-repeat] group-[&]/listing-tools:w-auto group-[&]/listing-tools:max-w-56 hover:border-tenue aria-invalid:border-error disabled:bg-hundido placeholder:text-tenue disabled:cursor-not-allowed disabled:opacity-70"
    value=${o}
    onChange=${l=>r(l.currentTarget.value)}
    aria-invalid=${n?"true":void 0}
    aria-describedby=${i}
    disabled=${s}
  >
    ${t.map(l=>a`<option key=${l.value} value=${l.value}>${l.label}</option>`)}
  </select>`}function wv(e,o,r){return{from:r===0?0:e+1,to:Math.min(e+o,r),...e>0?{previous:Math.max(0,e-o)}:{},...e+o<r?{next:e+o}:{}}}function vp(e,o,r){return e<r?e:r===0?0:Math.floor((r-1)/o)*o}function po({offset:e,limit:o,total:r,busy:t=!1,onChange:n}){let{from:i,to:s,previous:l,next:p}=wv(e,o,r),d=Math.max(0,Math.ceil(r/o)-1),c=Math.floor(e/o),u=[...new Set([0,c-1,c,c+1,d])].filter(f=>f>=0&&f<=d);return a`<nav class="flex flex-wrap items-center gap-1" aria-label="Páginas" aria-busy=${t?"true":void 0}>
    <p class="mr-auto text-nota tabular-nums text-suave">${i} a ${s} de ${r.toLocaleString("es-EC")}</p>
    <${_} variant="secondary" size="sm" disabled=${l===void 0} onClick=${()=>n(l??0)}>Anterior<//>
    ${u.map((f,m)=>a`${m&&f-(u[m-1]??0)>1?a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-hidden="true">…</span>`:null}<button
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
  </nav>`}function De({label:e,value:o,hint:r,tone:t="neutral",to:n,icon:i,section:s}){let l=a`${i?a`<span class="grid place-items-center self-start w-9 h-9 rounded-lg bg-accion-tenue text-accion shrink-0 group-[:first-child]/attention-task:bg-s1 group-[:first-child]/attention-task:text-marfil group-[&]/tiles-vivas:[grid-row:span_3_/_span_3]" aria-hidden="true"><${Ce} name=${i} size=${18} /></span>`:null}<span class="pr-4 text-nota text-suave">${e}</span>
    <span class="text-grande font-bold tabular-nums group-[&]/tile-zero:font-medium group-[&]/tile-zero:text-tenue group-[&]/tiles-vivas:leading-7.5 group-[&]/tiles-vivas:font-normal group-[&]/tiles-vivas:tracking-[var(--tracking-tight)] group-[&]/tiles-vivas:text-[1.5rem]">${typeof o=="number"?o.toLocaleString("es-EC"):o}</span>
    ${r?a`<span class="text-nota text-tenue group-[&]/tiles-vivas:[display:-webkit-box] group-[&]/tiles-vivas:overflow-hidden group-[&]/tiles-vivas:[-webkit-box-orient:vertical] group-[&]/tiles-vivas:[-webkit-line-clamp:2]">${r}</span>`:null}`,c=o===0?t==="warn"?"group/tile-zero relative grid content-start gap-0.5 px-4 py-3 text-tinta no-underline [box-shadow:1px_0_0_var(--linea),_0_1px_0_var(--linea)] [&::after]:absolute [&::after]:top-4 [&::after]:right-4 [&::after]:[content:var(--texto-vacio)] group-[&]/tiles-vivas:gap-x-3 group-[&]/tiles-vivas:gap-y-0 [&::after]:w-2 [&::after]:h-2 group-[&]/tiles-vivas:px-3.5 group-[&]/tiles-vivas:py-3 [&::after]:rounded-full group-[&]/tiles-vivas:border group-[&]/tiles-vivas:rounded-xl group-[&]/tiles-vivas:border-linea/70 group-[&]/tiles-vivas:[a&]:hover:border-marca [&::after]:bg-marca [a&]:hover:bg-hundido group-[&]/tiles-vivas:bg-superficie group-[&]/tiles-vivas:[a&]:hover:bg-superficie [a&]:hover:text-tinta [a&]:transition-colors group-[&]/tiles-vivas:shadow-suave group-[&]/tiles-vivas:[grid-template-columns:auto_minmax(0,_1fr)] group-[&]/tiles-vivas:[a&]:transition-colors":t==="danger"?"group/tile-zero relative grid content-start gap-0.5 px-4 py-3 text-tinta no-underline [box-shadow:1px_0_0_var(--linea),_0_1px_0_var(--linea)] [&::after]:absolute [&::after]:top-4 [&::after]:right-4 [&::after]:[content:var(--texto-vacio)] group-[&]/tiles-vivas:gap-x-3 group-[&]/tiles-vivas:gap-y-0 [&::after]:w-2 [&::after]:h-2 group-[&]/tiles-vivas:px-3.5 group-[&]/tiles-vivas:py-3 [&::after]:rounded-full group-[&]/tiles-vivas:border group-[&]/tiles-vivas:rounded-xl group-[&]/tiles-vivas:border-linea/70 group-[&]/tiles-vivas:[a&]:hover:border-marca [&::after]:bg-error [a&]:hover:bg-hundido group-[&]/tiles-vivas:bg-superficie group-[&]/tiles-vivas:[a&]:hover:bg-superficie [a&]:hover:text-tinta [a&]:transition-colors group-[&]/tiles-vivas:shadow-suave group-[&]/tiles-vivas:[grid-template-columns:auto_minmax(0,_1fr)] group-[&]/tiles-vivas:[a&]:transition-colors":"group/tile-zero relative grid content-start gap-0.5 px-4 py-3 text-tinta no-underline [box-shadow:1px_0_0_var(--linea),_0_1px_0_var(--linea)] group-[&]/tiles-vivas:gap-x-3 group-[&]/tiles-vivas:gap-y-0 group-[&]/tiles-vivas:px-3.5 group-[&]/tiles-vivas:py-3 group-[&]/tiles-vivas:border group-[&]/tiles-vivas:rounded-xl group-[&]/tiles-vivas:border-linea/70 group-[&]/tiles-vivas:[a&]:hover:border-marca [a&]:hover:bg-hundido group-[&]/tiles-vivas:bg-superficie group-[&]/tiles-vivas:[a&]:hover:bg-superficie [a&]:hover:text-tinta [a&]:transition-colors group-[&]/tiles-vivas:shadow-suave group-[&]/tiles-vivas:[grid-template-columns:auto_minmax(0,_1fr)] group-[&]/tiles-vivas:[a&]:transition-colors":t==="warn"?"relative grid content-start gap-0.5 px-4 py-3 text-tinta no-underline [box-shadow:1px_0_0_var(--linea),_0_1px_0_var(--linea)] [&::after]:absolute [&::after]:top-4 [&::after]:right-4 [&::after]:[content:var(--texto-vacio)] group-[&]/tiles-vivas:gap-x-3 group-[&]/tiles-vivas:gap-y-0 [&::after]:w-2 [&::after]:h-2 group-[&]/tiles-vivas:px-3.5 group-[&]/tiles-vivas:py-3 [&::after]:rounded-full group-[&]/tiles-vivas:border group-[&]/tiles-vivas:rounded-xl group-[&]/tiles-vivas:border-linea/70 group-[&]/tiles-vivas:[a&]:hover:border-marca [&::after]:bg-marca [a&]:hover:bg-hundido group-[&]/tiles-vivas:bg-superficie group-[&]/tiles-vivas:[a&]:hover:bg-superficie [a&]:hover:text-tinta [a&]:transition-colors group-[&]/tiles-vivas:shadow-suave group-[&]/tiles-vivas:[grid-template-columns:auto_minmax(0,_1fr)] group-[&]/tiles-vivas:[a&]:transition-colors":t==="danger"?"relative grid content-start gap-0.5 px-4 py-3 text-tinta no-underline [box-shadow:1px_0_0_var(--linea),_0_1px_0_var(--linea)] [&::after]:absolute [&::after]:top-4 [&::after]:right-4 [&::after]:[content:var(--texto-vacio)] group-[&]/tiles-vivas:gap-x-3 group-[&]/tiles-vivas:gap-y-0 [&::after]:w-2 [&::after]:h-2 group-[&]/tiles-vivas:px-3.5 group-[&]/tiles-vivas:py-3 [&::after]:rounded-full group-[&]/tiles-vivas:border group-[&]/tiles-vivas:rounded-xl group-[&]/tiles-vivas:border-linea/70 group-[&]/tiles-vivas:[a&]:hover:border-marca [&::after]:bg-error [a&]:hover:bg-hundido group-[&]/tiles-vivas:bg-superficie group-[&]/tiles-vivas:[a&]:hover:bg-superficie [a&]:hover:text-tinta [a&]:transition-colors group-[&]/tiles-vivas:shadow-suave group-[&]/tiles-vivas:[grid-template-columns:auto_minmax(0,_1fr)] group-[&]/tiles-vivas:[a&]:transition-colors":"relative grid content-start gap-0.5 px-4 py-3 text-tinta no-underline [box-shadow:1px_0_0_var(--linea),_0_1px_0_var(--linea)] group-[&]/tiles-vivas:gap-x-3 group-[&]/tiles-vivas:gap-y-0 group-[&]/tiles-vivas:px-3.5 group-[&]/tiles-vivas:py-3 group-[&]/tiles-vivas:border group-[&]/tiles-vivas:rounded-xl group-[&]/tiles-vivas:border-linea/70 group-[&]/tiles-vivas:[a&]:hover:border-marca [a&]:hover:bg-hundido group-[&]/tiles-vivas:bg-superficie group-[&]/tiles-vivas:[a&]:hover:bg-superficie [a&]:hover:text-tinta [a&]:transition-colors group-[&]/tiles-vivas:shadow-suave group-[&]/tiles-vivas:[grid-template-columns:auto_minmax(0,_1fr)] group-[&]/tiles-vivas:[a&]:transition-colors";return n?a`<a class=${c} data-seccion=${s} href=${ze} onClick=${Ye(n)}>${l}</a>`:a`<div class=${c} data-seccion=${s}>${l}</div>`}function hp(e){let o=e.saltadas??[];return o.length?`; ${X(o.length,"línea ilegible","líneas ilegibles")} (${o.join(", ")})`:""}function _p(e){return`; ${e.con_clave_desde?`con clave desde ${e.con_clave_desde}`:"todavía sin clave"}; ${X(e.anclas??0,"ancla diaria","anclas diarias")}`}function kv(e){return/^(\d{4}-\d{2})\.jsonl:/.exec(e??"")?.[1]}function Ev(e){return e.ok?a`<${De}
      label="Cadena de auditoría"
      value="Íntegra"
      tone=${e.saltadas?.length?"warn":"ok"}
      hint=${`${X(e.records,"registro verificado","registros verificados")}${_p(e)}${hp(e)}`}
    />`:a`<${De}
    label="Cadena de auditoría"
    value="Rota"
    tone="danger"
    hint=${`Se rompe en ${e.brokenAt}${e.motivo?` (${e.motivo})`:""}, después de ${X(e.records,"registro íntegro","registros íntegros")}${_p(e)}${hp(e)}`}
  />`}function yp({result:e,error:o,checking:r,onVerify:t,onExportBroken:n,exporting:i=!1}){let s=a`<${G} label="Verificando la cadena" />`;e?s=Ev(e):o&&(s=a`<${L} ...${o} />`);let l=e&&!e.ok?kv(e.brokenAt):void 0;return a`<section class="grid items-start gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template:'text'_'state'_/_1fr] group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[44rem]:[grid-template:'state_text'_/_minmax(11rem,_14rem)_1fr]" aria-labelledby="auditoria-cadena">
    <div class="group/stack grid gap-2.5 text-nota [grid-area:text] [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
      <${P} level=${2} id="auditoria-cadena">Integridad<//>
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
  </section>`}var $a={user:"",tool:"",result:"",client:"",request_id:"",entrada:"",direccion:"",desde:"",hasta:""},Sv=[["usuario","user"],["entrada","entrada"],["direccion","direccion"],["desde","desde"],["hasta","hasta"]],Cv=/^\d{4}-\d{2}-\d{2}$/,Tv=/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;function Ar(e,o){return o?e?.find(r=>r.nombre===o)?.etiqueta??o:"—"}function ki(e){return[{value:"",label:"Todos"},...(e??[]).map(o=>({value:o.nombre,label:o.etiqueta}))]}function xp(e){let o={...$a,request_id:Ei(e.referencia??"")??""};for(let[r,t]of Sv)e[r]&&(o[t]=e[r]);return o}function va(e){return`/auditoria?${new URLSearchParams(Object.entries(e).filter(([,r])=>r))}`}function ct(e){return[e.request_id,e.entrada,e.desde,e.hasta].some(o=>o.trim()!=="")}function Ei(e){return e.trim()?Tv.exec(e)?.[0].toLowerCase():""}function ha(e){return Object.values(e).some(o=>o!=="")}function wp(e,o,r={}){let t=new URLSearchParams;ct(o)||t.set("month",e);for(let[n,i]of Object.entries(r))t.set(n,i);for(let[n,i]of Object.entries(o)){let s=i.trim();!s||(n==="desde"||n==="hasta")&&!Cv.test(s)||t.set(n,s)}return t}function kp(e,o,r){return`/audit/events?${wp(e,o,{limit:String(50),...r?{cursor:String(r)}:{}})}`}function Si(e,o,r="jsonl"){return`/audit/export?${wp(e,o,r==="csv"?{formato:"csv"}:{})}`}function Ep(e){let[o,r]=e.split("-").map(Number);if(!o||!r)return;let t=new Date(Date.UTC(o,r-1,1)),n=new Date(Date.UTC(o,r,1));return t.getTimezoneOffset()===0&&n.getTimezoneOffset()===0?void 0:{from:t.toISOString(),to:n.toISOString()}}function Be({id:e}){return a`<a class="whitespace-nowrap" href=${ze} onClick=${Ye(`/entradas/${e}`)}><code>${e}</code></a>`}var Av="[grid-template-columns:minmax(6.5rem,_max-content)_minmax(0,_1fr)]",Rv="[grid-template-columns:minmax(6.5rem,_1fr)_auto]";function $e({items:e,figures:o=!1}){return a`<dl class=${`grid gap-x-5 gap-y-1.5 m-0 ${o?Rv:Av} [&_dd]:m-0 [&_dd]:wrap-anywhere [&_dt]:text-suave group-[&]/dashboard-side:text-nota [&_dd:has(>_ol)]:[grid-column:1_/_-1] group-[&]/grid:[&:has(>_dd_>_ol)]:[grid-template-columns:minmax(0,_1fr)_max-content]`}>
    ${e.map((r,t)=>[a`<dt key=${`${t}:label`}>${r.label}</dt>`,a`<dd key=${`${t}:value`}>${r.value}</dd>`])}
  </dl>`}var Lv=new Set(["servidor","desconocido",""]),Sp=e=>e==null||e===""?"—":String(e);function Cp({record:e,catalog:o,onClose:r}){let t=[{label:"Fecha y hora",value:Er(e.ts)},{label:"Usuario",value:Lv.has(e.user)?Sp(e.user):a`<${Y} to=${`/usuarios/${encodeURIComponent(e.user)}`}>${e.user}<//> (${Sp(e.role)})`},{label:"Operación",value:a`${Ar(o?.operaciones,e.tool)} <code>${e.tool}</code>`},{label:"Resultado",value:e.result==="ok"?a`<${J} tone="ok">Correcto<//>`:a`<${J} tone="danger">Error<//> ${e.code?a`<code>${e.code}</code>`:null}`},{label:"Canal",value:Ar(o?.canales,e.client)},{label:"Dirección de origen",value:e.address?a`<code>${e.address}</code>`:"sin dirección (consola, servidor o registro anterior)"},{label:"Entradas",value:e.ids.length?a`<span class="flex flex-wrap gap-x-2 gap-y-1">${e.ids.map(n=>a`<${Be} key=${n} id=${n} />`)}</span>`:"—"},{label:"Commit del vault",value:e.commit?a`<code>${e.commit}</code>`:"—"},{label:"Versión que servía",value:e.served?a`<code>${e.served}</code>`:"—"},{label:"Referencia",value:e.request_id?a`<code>${e.request_id}</code>`:"—"},...e.confirmada?[{label:"Sesión",value:"confirmada con el segundo factor"}]:[],...e.veredicto?[{label:"Veredicto",value:e.veredicto}]:[],...e.counts?[{label:"Cantidades",value:Object.entries(e.counts).map(([n,i])=>`${n}: ${i}`).join(", ")}]:[],...e.cambios?[{label:"Cambios",value:a`<ul>
              ${e.cambios.map(n=>a`<li key=${n.clave}><code>${n.clave}</code>: ${JSON.stringify(n.antes)} → ${JSON.stringify(n.despues)}</li>`)}
            </ul>`}]:[],{label:"Huella",value:a`<code>${e.hash}</code> ${e.v===2?"(con clave)":"(SHA-256, sin clave)"}`},{label:"Huella anterior",value:a`<code>${e.prev}</code>`}];return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="auditoria-detalle">
    <${P} level=${3} id="auditoria-detalle">Registro del ${Er(e.ts)}<//>
    <${$e} items=${t} />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} variant="secondary" onClick=${r}>Cerrar<//></div>
  </section>`}function Pv(e,o){return(r,t)=>{let[n,i]=[e(r),e(t)],s=typeof n=="string"?n.localeCompare(String(i),"es",{numeric:!0}):n-Number(i);return o?-s:s}}function Tp(e){return[e.nowrap?"whitespace-nowrap":"",e.numeric?"[&&]:group-[&]/table:tabular-nums [&&]:group-[&]/table:text-end @max-[34rem]:group-[&]/table-fichas:text-start":""].filter(Boolean).join(" ")||void 0}function Ap({caption:e,columns:o,rows:r,rowKey:t,empty:n,order:i={key:""},onOrder:s}){if(!r.length)return a`<${Pe} title=${n} />`;let l=c=>!!(c.sort&&s),p=c=>l(c)?a`<button type="button" class="inline-flex items-center gap-1 -mx-1 px-1 py-0.5 border-0 [border-radius:0.25rem] bg-transparent font-semibold text-inherit hover:text-tinta in-[th[aria-sort=ascending]]:text-tinta in-[th[aria-sort=descending]]:text-tinta [&_svg]:transition-[transform,_opacity] [&_svg]:opacity-0 [&:hover_svg]:opacity-50 in-[th[aria-sort=ascending]]:[&_svg]:[rotate:180deg] in-[th[aria-sort=ascending]]:[&_svg]:opacity-100 in-[th[aria-sort=descending]]:[&_svg]:opacity-100" onClick=${()=>s?.({key:c.key,down:i.key===c.key&&!i.down})}>${c.label}<${Ce} name="abajo" size=${12} /></button>`:c.label,d=c=>l(c)?i.key===c.key?i.down?"descending":"ascending":"none":void 0;return a`<div class="relative overflow-x-auto border rounded-xl border-linea/70 [background:linear-gradient(to_right,_var(--superficie)_30%,_transparent)_left_/_2.5rem_100%_no-repeat_local,_linear-gradient(to_left,_var(--superficie)_30%,_transparent)_right_/_2.5rem_100%_no-repeat_local,_radial-gradient(farthest-side_at_0_50%,_var(--tinta),_transparent)_left_/_0.7rem_100%_no-repeat_scroll,_radial-gradient(farthest-side_at_100%_50%,_var(--tinta),_transparent)_right_/_0.7rem_100%_no-repeat_scroll,_var(--superficie)] shadow-suave group-[&]/listing:border-0 group-[&]/listing:border-t group-[&]/listing:rounded-none group-[&]/listing:border-linea supports-[color:color-mix(in_lab,_red,_red)]:[background:linear-gradient(to_right,_var(--superficie)_30%,_transparent)_left_/_2.5rem_100%_no-repeat_local,_linear-gradient(to_left,_var(--superficie)_30%,_transparent)_right_/_2.5rem_100%_no-repeat_local,_radial-gradient(farthest-side_at_0_50%,_color-mix(in_srgb,_var(--tinta)_20%,_transparent),_transparent)_left_/_0.7rem_100%_no-repeat_scroll,_radial-gradient(farthest-side_at_100%_50%,_color-mix(in_srgb,_var(--tinta)_20%,_transparent),_transparent)_right_/_0.7rem_100%_no-repeat_scroll,_var(--superficie)] group-[&]/listing:shadow-none group-[[aria-busy=true]]/results:[cursor:progress] group-[[aria-busy=true]]/results:opacity-60" role="region" aria-label=${e} tabindex="0">
    <table class="group/table-fichas group/table w-full border-collapse @max-[34rem]:[&_thead]:hidden @max-[34rem]:block @max-[34rem]:[&_tbody]:block @max-[34rem]:[&_tr]:grid @max-[34rem]:[&_tr]:gap-1 @max-[34rem]:[&_td]:flex @max-[34rem]:[&_td]:items-baseline @max-[34rem]:[&_td]:gap-2 @max-[34rem]:[&_td:not(:first-child)::before]:[content:attr(data-rotulo)] @max-[34rem]:[&_td]:h-auto @max-[34rem]:[&_td:not(:first-child)::before]:w-28 [&_td]:h-11 @max-[34rem]:[&_tr]:px-3 @max-[34rem]:[&_tr]:py-2.5 @max-[34rem]:[&_td]:p-0 [&_th]:px-2.5 [&_th]:first:pl-3.5 [&_th]:last:pr-3.5 [&_td]:px-2.5 [&_td]:first:pl-3.5 [&_td]:last:pr-3.5 [&_th]:py-2 [&_td]:py-1.5 @max-[34rem]:[&_tr]:border-b @max-[34rem]:[&_tr]:border-linea @max-[34rem]:[&_tr]:last:border-0 @max-[34rem]:[&_td]:border-0 [&_th]:border-b [&_th]:border-linea [&_td]:border-b [&_td]:border-linea [&_tbody_tr:last-child_td]:border-b-0 [&_th]:bg-hundido [&_tbody_tr]:hover:bg-accion-tenue/55 @max-[34rem]:[&_td]:whitespace-normal @max-[34rem]:[&_td:not(:first-child)::before]:text-nota @max-[34rem]:[&_td:not(:first-child)::before]:text-tenue [&_th]:text-left [&_td]:text-left [&_th]:text-nota [&_th]:font-semibold [&_th]:whitespace-nowrap [&_th]:text-suave @max-[34rem]:[&_td:not(:first-child)::before]:shrink-0 [&_th]:align-middle [&_td]:align-middle [&_tbody_tr]:transition-colors">
      <caption class="sr-only">${e}</caption>
      <thead>
        <tr>
          ${o.map(c=>a`<th key=${c.key} scope="col" class=${Tp(c)} aria-sort=${d(c)}>${p(c)}</th>`)}
        </tr>
      </thead>
      <tbody>
        ${r.map(c=>a`<tr key=${t(c)}>
            ${o.map(u=>a`<td key=${u.key} class=${Tp(u)} data-rotulo=${u.label}>${u.render(c)}</td>`)}
          </tr>`)}
      </tbody>
    </table>
  </div>`}function Dv({rows:e,pageSize:o,start:r,...t}){let[n,i]=$(r??{key:""}),[s,l]=$(0);Q(()=>l(0),[e.length,n.key,n.down]);let p=t.columns.find(f=>f.key===n.key)?.sort,d=p?[...e].sort(Pv(p,!!n.down)):e,c=s<e.length?s:0,u=o?d.slice(c,c+o):d;return a`<${Ap} ...${t} rows=${u} order=${n} onOrder=${i} />
    ${o&&e.length>o?a`<div class="px-4 py-2 border-t border-linea text-nota text-suave"><${po} offset=${c} limit=${o} total=${e.length} onChange=${l} /></div>`:null}`}function de(e){return e.pageSize||e.columns.some(o=>o.sort)?a`<${Dv} ...${e} />`:Ap(e)}function Iv(e,o){return[{key:"ts",label:"Fecha y hora",nowrap:!0,render:r=>Er(r.ts)},{key:"user",label:"Usuario",nowrap:!0,render:r=>r.user},{key:"tool",label:"Operación",render:r=>a`<span title=${r.tool}>${Ar(e?.operaciones,r.tool)}</span>`},{key:"ids",label:"Entradas",render:r=>r.ids.length?a`<span class="flex flex-wrap gap-x-2 gap-y-1">${r.ids.map(t=>a`<${Be} key=${t} id=${t} />`)}</span>`:"—"},{key:"result",label:"Resultado",nowrap:!0,render:r=>r.result==="ok"?a`<${J} tone="ok">Correcto<//>`:a`<${J} tone="danger">Error<//> ${r.code?a`<code>${r.code}</code>`:null}`},{key:"address",label:"Dirección",nowrap:!0,render:r=>r.address?a`<code>${r.address}</code>`:"—"},{key:"client",label:"Canal",nowrap:!0,render:r=>Ar(e?.canales,r.client)},{key:"request",label:"Referencia",render:r=>r.request_id?a`<code class="inline-block min-w-36 wrap-anywhere">${r.request_id}</code>`:"—"},{key:"open",label:"Registro",nowrap:!0,render:r=>a`<${_} variant="secondary" onClick=${()=>o(r)}>Ver<span class="sr-only"> el registro de ${Er(r.ts)}</span><//>`}]}function Rp({records:e,catalog:o,onOpen:r}){return a`<${de}
    caption="Registros de auditoría"
    columns=${Iv(o,r)}
    rows=${e}
    rowKey=${t=>t.hash}
    empty="No hay registros con esos filtros."
  />`}var Bv={"/":["Empiece por «Requiere su atención»: cada fila dice qué espera y su botón lleva a la página donde se resuelve.","«Todo en orden» junta las comprobaciones que están en cero: ahí no hay nada que hacer.","Si editó notas en el servidor con Obsidian, «Sincronizar» las confirma sin esperar el período de calma.","El estado se renueva solo cada minuto; «Actualizar» lo pide de nuevo junto con el informe de salud.","Al pie, una línea dice desde cuándo corre el servidor y con qué código; su vault y su mantenimiento están en Sistema → Servidor."],"/proyectos":["Use las pestañas para ver todos los proyectos, los que tienen entradas por verificar o los que están al día.","Abra un proyecto para ver sus módulos, sus repositorios, su base de datos, sus grafos y sus contratos.","«Nuevo proyecto» registra un sistema que todavía no está en la base, con su código y sus repositorios."],"/documentos":["Filtre por proyecto y módulo, o busque por el título del documento.","Abra un documento para leer su resumen, ver sus versiones y descargar el archivo.","«Registrar documento» sube un archivo nuevo; una versión nueva se sube desde la página del documento."],"/entradas":["Escriba en el buscador para ordenar por relevancia, o filtre por proyecto, tipo y estado; «Más filtros» tiene el módulo, la familia, la verificación, la etiqueta, la fecha y el orden.","Abra una entrada para leerla, editar sus campos o sus secciones, o proponer un cambio sensible.","«Nueva entrada» registra un fix, una funcionalidad, una decisión o un conocimiento; «Eliminadas» muestra la papelera."],"/propuestas":["Abra una propuesta para ver qué cambia en la entrada: lo que se quita y lo que se agrega.","«Aprobar» aplica el cambio sobre la versión actual de la entrada; «Rechazar» lo descarta con un comentario.","Nadie decide su propia propuesta: la revisa otra persona con rol de revisor o de administrador."],"/verificacion":["En «Conocimiento», abra cada entrada y compárela con el código, el commit o el documento; el veredicto se da en su página, con una nota de lo que comprobó.","En «Catálogo», abra la muestra de cada grupo y, si está bien, acepte el grupo entero.","En «Para revisar de nuevo», confirme que lo verificado hace 180 días sigue vigente, o devuélvalo a su autor.","Quien escribió una entrada o la editó por última vez no la verifica: puede devolverla, y la verifica otro revisor."],"/usuarios":["El lector consulta; el contribuidor registra y propone; el revisor verifica y aprueba; el administrador gestiona todo.","Abra un usuario para cambiar su rol o sus proyectos, renovar su token o revocarlo.","«Nuevo usuario» entrega un enlace para que la persona elija su contraseña; lo que se entrega se muestra una sola vez."],"/auditoria":["Arriba está la integridad del registro: si la cadena está rota, dice dónde y permite exportar el tramo afectado.","Elija el mes y filtre por fechas, usuario, operación, canal, entrada o dirección de origen; «Ver» abre un registro completo.","«Referencia» busca en todos los meses el código que muestra un aviso de error; «Exportar» baja lo filtrado en JSONL o en CSV."],"/salud":["Arriba, el resumen del informe y la fecha en que se hizo; debajo, solo las comprobaciones que encontraron algo, y al final, en «Todo en orden», las que están en cero.","Cada hallazgo trae su acción ahí mismo: corregir una nota, conservar un ID, registrar un adjunto, relacionar dos entradas que se parecen o liberar el vault.","«Revisar de nuevo» rehace el informe al momento; si no, se rehace solo cuando cambia el vault."],"/grafos":["En «Grafos», cada repositorio activo muestra su grafo de código, con la rama, el commit y los días que tiene.","«Constructor» dice si el proceso que arma los grafos está encendido, su último informe y sus trabajos.","En «Credenciales» se cargan las credenciales de GitLab; un repositorio nuevo se agrega desde su proyecto, con «Configurar paso a paso»."],"/mi-dia":["Arriba, lo asignado a usted: primero lo vencido, en rojo, y después por su plazo.","Cada elemento dice qué le pide (revisar, verificar, retomar o completar la evidencia) y quién se lo asignó.","Debajo, lo que un revisor le devolvió y sus propuestas que todavía esperan."],"/indicadores":["Arriba, cómo está la base hoy: las colas y su espera, lo verificado, lo leído y quién tiene el kit al día.","Debajo, semana por semana: quién escribe y quién lee, los veredictos y su ritmo, y lo que reportan quienes consultan.","Filtre por proyecto o por fechas; el administrador arma desde aquí el «Informe del mes»."],"/servidor":["«Estado» dice cómo corre el servidor y permite reiniciarlo, confirmar ya las ediciones del vault («Sincronizar»), volver a leerlo («Recargar») y cambiar los secretos con que arranca.","«Configuración» cambia las claves del servidor; las que se aplican al reiniciar lo dicen al guardarlas.","«Respaldo» programa la copia diaria, la hace al momento y prueba que se pueda restaurar."]};function Fe(e){return Bv[e]}var Ov=[{value:"",label:"Todos"},{value:"ok",label:"Correctos"},{value:"error",label:"Con error"}],qv="Pegue la referencia como aparece en la tabla o en el aviso del error: 36 caracteres con guiones.",Mv="«Desde» es posterior a «Hasta».";function Pp({params:e}){let o=I("/audit/months"),r=I("/audit/verify"),t=I("/audit/operations"),[n,i]=$(""),[s,l]=$(()=>xp(e)),[p,d]=$(s),[c,u]=$(""),[f,m]=$(""),[v,b]=$(0),[g,x]=$(null),h=n||o.data?.[0]||"",y=I(h?kp(h,p,v):null),C=ae(async O=>{let T=await M.download(Si(h,p,O));cr(T.blob,pt(T.disposition))}),E=ae(async O=>{let T=await M.download(Si(O,$a));cr(T.blob,pt(T.disposition))}),k=O=>{let T=Ei(O.request_id),H=O.desde!==""&&O.hasta!==""&&O.desde>O.hasta;if(u(T===void 0?qv:""),m(H?Mv:""),T===void 0||H)return l(O),!1;let A={...O,request_id:T,entrada:O.entrada.trim().toUpperCase(),direccion:O.direccion.trim()};return l(A),d(A),b(0),x(null),!0},K=O=>{O.preventDefault(),k(s)&&y.reload()},D=o.loading?a`<${G} label="Cargando los meses" />`:null;if(o.data&&!o.data.length)D=a`<${Pe} title="Todavía no hay registros de auditoría." />`;else if(o.data){let O=ct(p),T=O?void 0:Ep(h),H=y.data?.meses??[],A=y.data?.total??0,S=ha(p)?X(A,"registro","registros"):"el mes";D=a`<form class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="search" aria-label="Filtrar los registros" onSubmit=${K}>
        <${w} id="auditoria-mes" label="Mes" hint=${ct(s)?"Con referencia, entrada o fechas se busca en todos los meses.":void 0}>
          <${z}
            id="auditoria-mes"
            value=${h}
            onChange=${N=>{i(N),b(0),x(null)}}
            options=${o.data.map(N=>({value:N,label:li(N)}))}
            disabled=${ct(s)}
          />
        <//>
        <${w} id="auditoria-desde" label="Desde">
          <${q} id="auditoria-desde" type="date" value=${s.desde} onInput=${N=>k({...s,desde:N})} />
        <//>
        <${w} id="auditoria-hasta" label="Hasta" error=${f}>
          <${q}
            id="auditoria-hasta"
            type="date"
            value=${s.hasta}
            onInput=${N=>k({...s,hasta:N})}
            invalid=${f!==""}
            describedBy=${f?"auditoria-hasta-error":void 0}
          />
        <//>
        <${w} id="auditoria-operacion" label="Operación">
          <${z}
            id="auditoria-operacion"
            value=${s.tool}
            onChange=${N=>k({...s,tool:N})}
            options=${ki(t.data?.operaciones)}
          />
        <//>
        <${w} id="auditoria-canal" label="Canal">
          <${z}
            id="auditoria-canal"
            value=${s.client}
            onChange=${N=>k({...s,client:N})}
            options=${ki(t.data?.canales)}
          />
        <//>
        <${w} id="auditoria-resultado" label="Resultado">
          <${z} id="auditoria-resultado" value=${s.result} onChange=${N=>k({...s,result:N})} options=${Ov} />
        <//>
        <${w} id="auditoria-usuario" label="Usuario">
          <${q}
            id="auditoria-usuario"
            value=${s.user}
            onInput=${N=>l({...s,user:N.toLowerCase()})}
            placeholder="jperez"
            maxLength=${40}
            describedBy="auditoria-nota"
            autocomplete="off"
          />
        <//>
        <${w} id="auditoria-entrada" label="Entrada" hint="Su ID, o USR- y el usuario.">
          <${q}
            id="auditoria-entrada"
            value=${s.entrada}
            onInput=${N=>l({...s,entrada:N})}
            placeholder="FIX-MV3-20261124-ABCD"
            maxLength=${80}
            describedBy="auditoria-entrada-hint auditoria-nota"
            autocomplete="off"
          />
        <//>
        <${w} id="auditoria-direccion" label="Dirección de origen">
          <${q}
            id="auditoria-direccion"
            value=${s.direccion}
            onInput=${N=>l({...s,direccion:N})}
            placeholder="10.0.0.25"
            maxLength=${45}
            describedBy="auditoria-nota"
            autocomplete="off"
          />
        <//>
        <${w} id="auditoria-referencia" label="Referencia" hint="Se busca en todos los meses." error=${c} wide>
          <${q}
            id="auditoria-referencia"
            value=${s.request_id}
            onInput=${N=>l({...s,request_id:N})}
            maxLength=${120}
            invalid=${c!==""}
            describedBy=${c?"auditoria-referencia-hint auditoria-referencia-error":"auditoria-referencia-hint"}
            autocomplete="off"
          />
        <//>
        <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${_} type="submit">Filtrar<//>
          <${_} variant="secondary" disabled=${!ha(p)&&!ha(s)} onClick=${()=>k($a)}>Quitar los filtros<//>
        </div>
      </form>
      <p id="auditoria-nota" class="text-suave text-nota group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
        El usuario, la entrada, la dirección y la referencia se buscan por su valor exacto, como aparecen en el registro. La dirección se guarda en cada pedido
        desde el panel, la API y el MCP; los registros anteriores la tienen solo en los ingresos y los tokens rechazados.
        ${T?` Este mes va del ${Z(T.from)} al ${Z(T.to)}, hora local: la auditoría cuenta los meses en UTC.`:""}
        ${O&&H.length?` Se encontraron registros en ${H.map(li).join(", ")}.`:""}
      </p>
      ${y.error?a`<${L} ...${y.error} onRetry=${y.reload} />`:null}
      ${y.data&&A>0?a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
              <${_} variant="secondary" busy=${C.busy} onClick=${()=>C.run("jsonl")}>Exportar ${S} (JSONL)<//>
              <${_} variant="secondary" busy=${C.busy} onClick=${()=>C.run("csv")}>Exportar ${S} (CSV)<//>
            </div>`:null}
      ${g?a`<${Cp} record=${g} catalog=${t.data??void 0} onClose=${()=>x(null)} />`:null}
      ${y.data?a`<${Rp} records=${y.data.registros} catalog=${t.data??void 0} onOpen=${x} />
              ${A>50?a`<${po} offset=${v} limit=${50} total=${A} busy=${y.loading} onChange=${b} />`:null}`:y.loading?a`<${G} label="Cargando los registros" />`:null}`}return a`<${ee}
    help=${Fe("/auditoria")} title="Auditoría">
    <${yp}
      result=${r.data}
      error=${r.error}
      checking=${r.loading}
      onVerify=${r.reload}
      onExportBroken=${E.run}
      exporting=${E.busy}
    />
    <section class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="auditoria-registros">
      <${P} level=${2} id="auditoria-registros">Registros<//>
      ${o.error?a`<${L} ...${o.error} onRetry=${o.reload} />`:null}
      ${t.error?a`<${L} ...${t.error} onRetry=${t.reload} />`:null}
      ${D}
    </section>
  <//>`}var Dp=["[--orden:0]","[--orden:1]","[--orden:2]","[--orden:3]","[--orden:4]","[--orden:5]","[--orden:6]","[--orden:7]","[--orden:8]","[--orden:9]","[--orden:10]","[--orden:11]","[--orden:12]","[--orden:13]","[--orden:14]","[--orden:15]"],Nv=["h-[0%]","h-[1%]","h-[2%]","h-[3%]","h-[4%]","h-[5%]","h-[6%]","h-[7%]","h-[8%]","h-[9%]","h-[10%]","h-[11%]","h-[12%]","h-[13%]","h-[14%]","h-[15%]","h-[16%]","h-[17%]","h-[18%]","h-[19%]","h-[20%]","h-[21%]","h-[22%]","h-[23%]","h-[24%]","h-[25%]","h-[26%]","h-[27%]","h-[28%]","h-[29%]","h-[30%]","h-[31%]","h-[32%]","h-[33%]","h-[34%]","h-[35%]","h-[36%]","h-[37%]","h-[38%]","h-[39%]","h-[40%]","h-[41%]","h-[42%]","h-[43%]","h-[44%]","h-[45%]","h-[46%]","h-[47%]","h-[48%]","h-[49%]","h-[50%]","h-[51%]","h-[52%]","h-[53%]","h-[54%]","h-[55%]","h-[56%]","h-[57%]","h-[58%]","h-[59%]","h-[60%]","h-[61%]","h-[62%]","h-[63%]","h-[64%]","h-[65%]","h-[66%]","h-[67%]","h-[68%]","h-[69%]","h-[70%]","h-[71%]","h-[72%]","h-[73%]","h-[74%]","h-[75%]","h-[76%]","h-[77%]","h-[78%]","h-[79%]","h-[80%]","h-[81%]","h-[82%]","h-[83%]","h-[84%]","h-[85%]","h-[86%]","h-[87%]","h-[88%]","h-[89%]","h-[90%]","h-[91%]","h-[92%]","h-[93%]","h-[94%]","h-[95%]","h-[96%]","h-[97%]","h-[98%]","h-[99%]","h-[100%]"];function _a(e){return Dp[Math.min(Math.max(0,e),Dp.length-1)]??"[--orden:0]"}function Ip(e){return Nv[Math.min(Math.max(0,Math.round(e)),100)]??"h-[0%]"}function ya({label:e,series:o,rows:r}){let t=Math.max(1,...r.flatMap(i=>i.values)),n=r.map(i=>`${i.label}, ${i.values.map((s,l)=>`${s} ${o[l]?.name.toLowerCase()}`).join(" y ")}`).join("; ");return a`<div class="grid items-end gap-2 h-36 pt-4 [grid-auto-columns:minmax(0,_1fr)] [grid-auto-flow:column]" role="img" aria-label=${`${e}: ${n}`}>
      ${r.map((i,s)=>a`<div key=${i.key} class=${`grid gap-1.5 h-full text-center [grid-template-rows:1fr_auto] ${_a(s)}`}>
          <div class="flex items-end justify-center gap-1 border-b border-linea">
            ${i.values.map((l,p)=>a`<span key=${p} class=${`relative w-full max-w-4.5 [border-top-left-radius:var(--radius-xs)] [border-top-right-radius:var(--radius-xs)] [transform-origin:bottom] animate-[crece_0.6s_calc(var(--orden)_*_45ms)_var(--ease-suave)_both] [&_b]:absolute [&_b]:[inset-inline:0px] [&_b]:-top-4 [&_b]:font-semibold [&_b]:text-[0.6875rem] [&_b]:text-suave ${Ip(Math.max(3,l/t*100))} ${o[p]?.color??"bg-tenue"}`}><b>${l}</b></span>`)}
          </div>
          <span class="text-[0.6875rem] text-tenue">${i.label}</span>
        </div>`)}
    </div>
    <p class="flex flex-wrap gap-4 text-nota text-suave [&_span]:inline-flex [&_span]:items-center [&_span]:gap-1.5 [&_i]:w-2.5 [&_i]:h-2.5 [&_i]:rounded-full">${o.map(i=>a`<span key=${i.name}><i class=${i.color}></i>${i.name}</span>`)}</p>`}function xa({part:e,total:o,label:r,detail:t,color:n="var(--accion)",size:i=96}){let s=o?Math.round(e/o*100):0;return a`<div class="flex items-center gap-3.5 [&_p]:mt-0.5 [&_p]:text-nota [&_svg]:shrink-0">
    <svg width=${i} height=${i} viewBox="0 0 100 100" role="img" aria-label=${`${r}: ${s} %`}>
      <circle cx="50" cy="50" r="41" fill="none" stroke="var(--accion-tenue)" stroke-width="8" />
      <circle class="animate-[dibuja_1s_0.1s_var(--ease-suave)_both]" cx="50" cy="50" r="41" fill="none" stroke=${n} stroke-width="8" stroke-linecap="round" pathLength="100" stroke-dasharray=${`${s} 100`} transform="rotate(-90 50 50)" />
      <text x="50" y="57.5" text-anchor="middle" font-size="21" font-weight="500" fill="var(--tinta)">${s}%</text>
    </svg>
    <div><b>${r}</b>${t?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${t}</p>`:null}</div>
  </div>`}function Bp({report:e,toServer:o}){let r=Jl(e.codigo);return a`<p class="text-nota text-suave">
    Servidor en marcha desde el ${Z(e.iniciado)}${r==="—"?"":`, con ${r}`}.
    ${o?a`<${Y} to="/servidor">Ver el servidor<//>`:null}
  </p>`}var jv=14,Fv=864e5,zv={activo:{tone:"ok",label:"Activo"},"por-vencer":{tone:"warn",label:"Vence pronto"},vencido:{tone:"danger",label:"Vencido"},revocado:{tone:"neutral",label:"Revocado"}};function Uv(e,o){if(!e.active)return"revocado";let r=Date.parse(e.expires)-o;return r<=0?"vencido":r<=jv*Fv?"por-vencer":"activo"}function Yo({user:e,now:o=Date.now()}){let{tone:r,label:t}=zv[Uv(e,o)];return a`<${J} tone=${r} dot>${t}<//>`}function Op({tokens:e}){return a`<ul class="grid gap-1 p-0 list-none">
    ${e.map(o=>a`<li key=${o.user}>
        <${Y} to=${`/usuarios/${o.user}`}>${o.user}<//> · ${o.name} · vence el ${Z(o.expires)} <${Yo} user=${{active:!0,expires:o.expires}} />
      </li>`)}
  </ul>`}function qp({files:e}){return a`<ul class="grid gap-1 p-0 list-none">
    ${e.map(o=>a`<li key=${o}><code class="wrap-anywhere">${o}</code></li>`)}
  </ul>`}function Vv(e){let o=`${e.count} `;return e.text.startsWith(o)?{count:String(e.count),rest:e.text.slice(o.length)}:{rest:e.text}}var Mp={vault:["salud","salud"],conocimiento:["verificacion","verificacion"],revision:["reloj","verificacion"],catalogo:["caja","proyectos"],propuestas:["propuestas","propuestas"],fuera_de_rama:["grafos","grafos"],sin_evidencia:["ojo","salud"],sin_verificar:["reloj","verificacion"],estancados:["reloj","documentos"],documentos:["documentos","documentos"],parecidas:["gemelas","entradas"],tokens:["llave","usuarios"],archivos:["servidor","servidor"],kit:["usuarios","usuarios"],grafos:["grafos","grafos"]};function Hv(e){let{count:o,rest:r}=Vv(e);return o?a`<span class="flex-none text-destacado font-bold tabular-nums text-end [min-width:2ch] group-[:first-child]/attention-task:text-grande">${o}</span> <span>${r}</span>`:r}function Np({tasks:e,tokens:o,files:r,syncing:t,onSync:n}){return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="inicio-atencion">
    <${P} level=${2} id="inicio-atencion">Requiere su atención<//>
    ${e.length?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${X(e.length,"tarea espera","tareas esperan")}: empiece por la de arriba.</p>
            <ol class="grid p-0 list-none">
              ${e.map((i,s)=>a`<li key=${i.key} class=${`group/attention-task py-1.5 border-t border-linea animate-[llega_0.35s_calc(var(--orden,_0)_*_40ms)_var(--ease-suave)_both] first:mb-1 first:px-3 first:py-3 [&:not(:first-child)]:px-3 first:border-0 first:rounded-lg [&:nth-child(2)]:border-0 first:[background:linear-gradient(100deg,_var(--accion-tenue),_var(--superficie)_60%,_var(--compa))] ${_a(s)}`} data-seccion=${Mp[i.key]?.[1]??"salud"}>
                  <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                    <span class="grid place-items-center self-start w-9 h-9 rounded-lg bg-accion-tenue text-accion shrink-0 group-[:first-child]/attention-task:bg-s1 group-[:first-child]/attention-task:text-marfil group-[&]/tiles-vivas:[grid-row:span_3_/_span_3]" aria-hidden="true"><${Ce} name=${Mp[i.key]?.[0]??"salud"} size=${17} /></span>
                    <span class="flex [flex:1_1_14rem] items-baseline gap-3 min-w-0 group-[:first-child]/attention-task:font-semibold">${Hv(i)}</span>
                    ${i.to?a`<${Y} to=${i.to} variant=${s?"secondary":"primary"}>${i.action}<//>`:n?a`<${_} variant="secondary" busy=${t} onClick=${n}>${i.action}<//>`:null}
                  </div>
                  ${i.key==="tokens"&&o.length?a`<details class="mt-1.5 text-nota [&>summary]:w-fit [&>summary]:text-accion"><summary>Ver cuáles</summary><${Op} tokens=${o} /></details>`:null}
                  ${i.key==="archivos"&&r.length?a`<details class="mt-1.5 text-nota [&>summary]:w-fit [&>summary]:text-accion"><summary>Ver cuáles</summary><${qp} files=${r} /></details>`:null}
                </li>`)}
            </ol>`:a`<p class="px-3 py-2 rounded-lg bg-ok-tenue font-medium text-ok">Nada espera a una persona.</p>`}
  </section>`}function wa({checks:e,id:o="inicio-en-orden",lead:r="Estas comprobaciones no necesitan nada."}){return e.length?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby=${o}>
    <${P} level=${2} id=${o}>Todo en orden<//>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${r}</p>
    <ul class="grid gap-1 p-0 list-none [grid-template-columns:repeat(auto-fill,_minmax(min(14rem,_100%),_1fr))] group-[&]/dashboard-side:grid-cols-1 group-[&]/dashboard-side:text-nota">
      ${e.map(t=>a`<li key=${t.key} class="relative pl-5 text-suave [&::before]:absolute [&::before]:left-0.5 [&::before]:[content:var(--texto-visto)] [&::before]:font-bold [&::before]:text-ok">${t.text}</li>`)}
    </ul>
  </section>`:null}var Gv={propuesta:"Revisar la propuesta",verificacion:"Verificar",estancado:"Retomarlo o descartarlo",sin_evidencia:"Completar su evidencia"};function jp({items:e,links:o}){return e.length?a`<ul class="grid gap-1 p-0 list-none">
    ${e.map(r=>{let t=r.tipo==="propuesta"?`/propuestas/${r.id}`:`/entradas/${r.id}`;return a`<li key=${r.id}>
        <${J} tone=${r.vencido?"danger":"neutral"} dot=${r.vencido}>${r.vencido?"Venció el":"Vence el"} ${he(r.vence_el)}<//>
        ${o?a`<${Y} to=${t}>${r.id}<//>`:a`<code class="wrap-anywhere">${r.id}</code>`} · ${r.titulo}
        <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${Gv[r.tipo]}${r.motivo?`. ${r.asignado_por}: ${r.motivo}`:""}</p>
      </li>`})}
  </ul>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Nada asignado a usted.</p>`}function Ci({day:e,links:o}){return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="mi-dia-asignado">
    <${P} level=${2} id="mi-dia-asignado">Asignado a usted<//>
    <${jp} items=${e.asignado} links=${o} />
  </section>`}function Fp(){let e=ye(),o=I("/me/dia"),r=le(e?.user.role??"","revisor");return a`<${ee} help=${Fe("/mi-dia")} title="Mi día" description="Lo que le toca hoy: lo asignado a usted, lo que le devolvieron y sus propuestas que esperan.">
    ${o.error?a`<${L} ...${o.error} onRetry=${o.reload} />`:null}
    ${o.data?a`<${Ci} day=${o.data} links=${r} />
            <${ua} returned=${o.data.devueltas} proposals=${o.data.propuestas} total=${o.data.propuestas.length} />`:o.loading?a`<${G} label="Cargando su día" />`:null}
  <//>`}var zp={fallido:{label:"Falló",tone:"danger"},sin_enviar:{label:"Sin enviar",tone:"warn"},construyendo:{label:"Construyendo",tone:"info"},en_cola:{label:"En cola",tone:"info"},construido:{label:"Al día",tone:"ok"}};function Yp(e){return Object.hasOwn(zp,e)?zp[e]:{label:e,tone:"neutral"}}function Rr(e,o){let r=e?.grafos.some(n=>n.estado==="en_cola"||n.estado==="construyendo")??!1,t=o?.en_curso?.some(n=>n.fase==="construir")??!1;return r||t||(o?.cola.length??0)>0}var Up={encendido:{label:"Encendido",tone:"ok"},reiniciando:{label:"Reiniciándose",tone:"warn"},fallo:{label:"No arrancó",tone:"danger"},detenido:{label:"Detenido",tone:"neutral"}};function Xp(e){return Object.hasOwn(Up,e)?Up[e]:{label:e,tone:"neutral"}}function Jp(e){return e?.estado==="encendido"||e?.estado==="reiniciando"}var Kv=6e4;function yo(e,o=Date.now()){if(!e)return"nunca";let r=Math.floor((o-Date.parse(e))/Kv);if(r<1)return"hace un momento";if(r<60)return`hace ${r} min`;let t=Math.floor(r/60);if(t<24)return`hace ${t} h`;let n=Math.floor(t/24);return`hace ${n} ${n===1?"día":"días"}`}function Sa(e){let o=Math.round(e/1e3);if(o<60)return`${o} s`;let r=Math.round(o/60);if(r<60)return`${r} min`;let t=Math.floor(r/60),n=r%60;return n?`${t} h ${n} min`:`${t} h`}function Ta(e,o=Date.now(),r){if(e.fase==="revisar")return"revisando GitLab";let t=Math.max(0,o-Date.parse(e.desde)),n=e.estimado_ms??r,i=[];return n!==void 0&&i.push(`la última vez tardó ${Sa(n)}`),e.carril==="pesado"&&i.push("pesado"),`construyendo${e.de_cero?" de cero":""} desde hace ${Sa(t)}${i.length?` (${i.join(", ")})`:""}`}var Vp={pedido:"pedido del panel",cambio:"cambió en GitLab",revision:"le toca revisar",programada:"reconstrucción de cero programada"};function Zp(e){return Object.hasOwn(Vp,e)?Vp[e]:e}function ec(e){let o=Math.min(e.pesados??e.paralelo,e.paralelo),r=e.ventana&&e.ventana.desde!==e.ventana.hasta?`, las pesadas solo de ${e.ventana.desde} a ${e.ventana.hasta}`:"";return`revisa cada repositorio cada ${e.intervaloMinutos} min; ${e.paralelo} a la vez, ${o} ${o===1?"pesado":"pesados"} (más de ${e.umbralPesadoMinutos??10} min); de cero cada ${e.reconstruirCadaDias} días desde las ${e.horaReconstruccion} h${r}`}function Ai(e){if(e===void 0)return"—";let o=["B","KB","MB","GB","TB"],r=e,t=0;for(;r>=1024&&t<o.length-1;)r/=1024,t+=1;return`${new Intl.NumberFormat("es",{maximumFractionDigits:t?1:0}).format(r)} ${o[t]}`}function oc(e,o=Date.now()){return e?e.estado==="ok"?{label:"Funciona",tone:"ok",detail:`GitLab respondió ${yo(e.en,o)}.`}:{label:"Falla",tone:"danger",detail:`Ningún repositorio respondió ${yo(e.en,o)}: revise la credencial o la red.`}:{label:"Sin datos",tone:"neutral",detail:"El constructor todavía no preguntó a GitLab."}}function rc(e,o){return new Set(e.filter(r=>r.proyecto===o&&r.repo!=="_contratos"&&r.grafo).map(r=>r.repo)).size>=2}function tc(e,o,r=Date.now()){let{resumen:t}=e,n=[{key:"grafos",label:"Grafos de código",value:String(t.grafos),detail:t.mas_viejo?`el más viejo, enviado ${yo(t.mas_viejo.enviado_en,r)}`:"ninguno todavía",to:"/grafos",tone:"neutral"}];return t.sin_enviar&&n.push({key:"sin_enviar",label:"Grafos sin enviar",value:String(t.sin_enviar),detail:"su constructor no los envía",to:"/salud",tone:"warn"}),t.fallidos&&n.push({key:"fallidos",label:"Construcciones fallidas",value:String(t.fallidos),detail:"vea el error de cada una",to:"/grafos",tone:"danger"}),o?.sin_latido&&n.push({key:"sin_latido",label:"Constructor sin latido",value:o.latido?yo(o.latido,r):"nunca",detail:`sin informes en más de ${o.minutos_sin_latido} min`,to:"/grafos?pestana=constructor",tone:"danger"}),o?.credenciales?.rechazadas&&n.push({key:"credenciales_rechazadas",label:"Credenciales de GitLab rechazadas",value:String(o.credenciales.rechazadas),detail:"reemplace su token en Grafos",to:"/grafos?pestana=credenciales",tone:"danger"}),o?.credenciales?.por_vencer&&n.push({key:"credenciales_por_vencer",label:"Credenciales de GitLab por vencer",value:String(o.credenciales.por_vencer),detail:"vencen en 14 días o menos",to:"/grafos?pestana=credenciales",tone:"warn"}),n}function ac(e,o=""){let r=[{key:"grafos",label:"Grafos"},{key:"constructor",label:"Constructor"},...e?[{key:"credenciales",label:"Credenciales"}]:[]];return{tabs:r,opening:r.some(t=>t.key===o)?o:"grafos"}}var Hp={rechazada:{label:"Rechazada",tone:"danger"},sin_respuesta:{label:"Sin respuesta",tone:"warn"},aceptada:{label:"Aceptada",tone:"ok"}};function nc(e){return e===void 0?{label:"Sin usar todavía",tone:"neutral"}:Object.hasOwn(Hp,e)?Hp[e]:{label:e,tone:"neutral"}}var Aa={alcance:"",usuario:"oauth2",token:"",nota:"",vence_en:""},Wv=/^https:\/\/[^\s/?#@]+\/(?:[^\s/?#]+\/?)*$/i;function ic(e,{replacing:o=!1}={}){let r={};return!o&&!Wv.test(e.alcance.trim())&&(r.alcance="La dirección de un grupo de GitLab, como https://gitlab.viamatica.com/murano1/muranov3-ia/"),/^[^\s]{1,500}$/.test(e.token.trim())||(r.token="Pegue el token, sin espacios (hasta 500 caracteres)."),e.usuario.trim()&&!/^[^\s:]{1,100}$/.test(e.usuario.trim())&&(r.usuario="Sin espacios ni dos puntos; con un token de acceso sirve oauth2."),e.vence_en&&!/^\d{4}-\d{2}-\d{2}$/.test(e.vence_en)&&(r.vence_en="Una fecha (AAAA-MM-DD)."),e.nota.trim().length>200&&(r.nota="Hasta 200 caracteres."),r}function sc(e){return{alcance:e.alcance.trim(),token:e.token.trim(),...e.usuario.trim()?{usuario:e.usuario.trim()}:{},...e.nota.trim()?{nota:e.nota.trim()}:{},...e.vence_en?{vence_en:e.vence_en}:{}}}function lc(e){return{token:e.token.trim(),usuario:e.usuario.trim()||"oauth2",nota:e.nota.trim()||null,vence_en:e.vence_en||null}}var ut={"node-ts":"Node y TypeScript","node-ts-vendor":"Node y TypeScript, con vendor propio",angular:"Angular",gateway:"Gateway",php:"PHP con Zend Framework 1 (Murano V2 y V1)",personalizado:"Personalizado: solo las exclusiones extra"},Qv=/^(?!\/)(?!.*(?:\.\.|\/\/|@\{))(?!.*[/.]$)[^\s~^:?*[\\\p{Cc}]{1,250}$/u,Gp=200;function Ri(e){return e.split(`
`).map(o=>o.trim()).filter(Boolean)}function dc(e){return e.map(o=>({repositorio:o.repositorio,configurado:o.configurado,activo:o.activo,rama:o.rama??"",rama_efectiva:o.rama_efectiva,perfil:o.perfil??o.perfil_sugerido??"node-ts",excluir:(o.excluir??[]).join(`
`)}))}function pc(e){let o={};return e.forEach((r,t)=>{let n={},i=r.rama.trim();i&&!Qv.test(i)&&(n.rama="Escriba una rama válida para git, sin espacios ni «..», como development.");let s=Ri(r.excluir);(s.length>Gp||s.some(l=>l.length>300))&&(n.excluir=`Hasta ${Gp} líneas de hasta 300 caracteres.`),Object.keys(n).length&&(o[t]=n)}),o}function Yv(e){let o=e.rama.trim(),r=Ri(e.excluir);return{activo:e.activo,...o?{rama:o}:{},perfil:e.perfil,...r.length?{excluir:r}:{}}}function cc(e,o,r){let t={};for(let n of e)(n.configurado||n.activo)&&(t[n.repositorio]=Yv(n));return{repos:t,...o?{contratos:o}:{},...r?{revision:r}:{}}}var Ra={periodica:"Cada cierto tiempo",a_pedido:"Solo cuando se pide desde el panel"};function La(e){return{modo:e?.modo??"periodica",minutos:e?.minutos!==void 0?String(e.minutos):""}}function Pa(e){let o=e.minutos.trim();if(e.modo==="periodica"&&o&&!/^\d{1,4}$/.test(o))return"Un número de minutos, de 1 a 1440, o vacío para el del constructor.";if(e.modo==="periodica"&&o&&(Number(o)<1||Number(o)>1440))return"De 1 a 1440 minutos."}function Da(e){let o=e.minutos.trim();return e.modo==="periodica"&&o?{modo:"periodica",minutos:Number(o)}:{modo:e.modo}}function uc(e){return{intervaloMinutos:String(e.intervaloMinutos),paralelo:String(e.paralelo),pesados:String(e.pesados??1),umbralPesadoMinutos:String(e.umbralPesadoMinutos??10),ventana_desde:e.ventana?.desde??"20:00",ventana_hasta:e.ventana?.hasta??"06:00",reconstruirCadaDias:String(e.reconstruirCadaDias),horaReconstruccion:String(e.horaReconstruccion)}}var Xv={intervaloMinutos:[1,1440,"Cada cuántos minutos, de 1 a 1440."],paralelo:[1,16,"Cuántos a la vez, de 1 a 16."],pesados:[1,16,"Cuántos pesados a la vez, de 1 a 16."],umbralPesadoMinutos:[1,600,"Minutos, de 1 a 600."],reconstruirCadaDias:[1,365,"Días, de 1 a 365."],horaReconstruccion:[0,23,"Una hora, de 0 a 23."]},Kp=/^(?:[01]\d|2[0-3]):[0-5]\d$/;function mc(e){let o={};for(let[r,[t,n,i]]of Object.entries(Xv)){let s=e[r].trim();(!/^\d{1,4}$/.test(s)||Number(s)<t||Number(s)>n)&&(o[r]=i)}return!o.pesados&&!o.paralelo&&Number(e.pesados)>Number(e.paralelo)&&(o.pesados="No más que los que trabajan a la vez."),Kp.test(e.ventana_desde)||(o.ventana_desde="Una hora HH:MM, como 20:00."),Kp.test(e.ventana_hasta)||(o.ventana_hasta="Una hora HH:MM, como 06:00."),o}function fc(e){return{intervaloMinutos:Number(e.intervaloMinutos),paralelo:Number(e.paralelo),pesados:Number(e.pesados),umbralPesadoMinutos:Number(e.umbralPesadoMinutos),ventana:{desde:e.ventana_desde,hasta:e.ventana_hasta},reconstruirCadaDias:Number(e.reconstruirCadaDias),horaReconstruccion:Number(e.horaReconstruccion)}}function gc(e,o){let r={};for(let t of e)!t.configurado||!t.perfil||(r[t.repositorio]={activo:t.activo,...t.rama?{rama:t.rama}:{},perfil:t.perfil,...t.excluir?.length?{excluir:t.excluir}:{}});return{repos:r,contratos:o}}function Ti(e){return Object.entries(e??{}).map(([o,r])=>`${o} = ${r}`).join(`
`)}var Wp=e=>(e??[]).join(", ");function bc(e){return{servicios:Ti(e.servicios),anclas:Ti(e.anclas),variables_repo:e.variables?.repo??"",variables_archivo:e.variables?.archivo??"",variables_patron:e.variables?.patron??"",consumidores_carpeta:e.consumidores?.carpeta??"",consumidores_extensiones:Wp(e.consumidores?.extensiones),consumidores_excluir:Wp(e.consumidores?.excluir),gateway_repo:e.gateway?.repo??"",gateway_archivo:e.gateway?.archivo??"",gateway_ruta:e.gateway?.ruta??"",gateway_entrada:e.gateway?.entrada??"",proxy_repo:e.proxy?.repo??"",proxy_archivo:e.proxy?.archivo??"",proxy_claves:Ti(e.proxy?.claves)}}var ka=/^[a-z0-9][a-z0-9._-]{0,99}$/,Jv=/^[a-z0-9][a-z0-9-]{0,99}$/,Zv=/^\/[A-Za-z0-9._~/-]{0,99}$/,eh=/^\.[a-z0-9]{1,10}$/;function Qp(e){return e.length<=300&&!e.startsWith("/")&&!/[\\:\p{Cc}]/u.test(e)&&e.split("/").every(o=>o!==""&&o!=="."&&o!=="..")}function Ea(e,o,r){let t={};for(let n of Ri(e)){let i=n.indexOf("="),s=n.slice(0,i).trim(),l=n.slice(i+1).trim();if(i<1||!o(s)||!r(l))return{problem:n};t[s]=l}return{map:t}}function Ca(e){return e.split(",").map(o=>o.trim()).filter(Boolean)}function $c(e){let o={},r=Ea(e.servicios,d=>Jv.test(d),d=>ka.test(d));"problem"in r&&(o.servicios=`«${r.problem}»: escriba servicio = repositorio, en minúsculas.`);let t=Ea(e.anclas,d=>ka.test(d),Qp);"problem"in t&&(o.anclas=`«${t.problem}»: escriba repositorio = ruta/del/archivo.ts, dentro del repositorio.`);let n=Ea(e.proxy_claves,d=>Zv.test(d),d=>ka.test(d));"problem"in n&&(o.proxy_claves=`«${n.problem}»: escriba /ruta = repositorio.`);for(let d of["variables_repo","gateway_repo","proxy_repo"])e[d].trim()&&!ka.test(e[d].trim())&&(o[d]="El nombre del repositorio, en minúsculas.");for(let d of["variables_archivo","consumidores_carpeta","gateway_archivo","gateway_entrada","proxy_archivo"])e[d].trim()&&!Qp(e[d].trim())&&(o[d]="Una ruta relativa dentro del repositorio, con «/», sin «..».");e.variables_archivo.trim()&&!e.variables_archivo.includes("<repo>")&&(o.variables_archivo="Debe incluir <repo>, como ms-<repo>.env.");let i=e.variables_patron.trim();if(i)try{"servicio"in(new RegExp(`${i}|`).exec("")?.groups??{})||(o.variables_patron="Debe tener el grupo (?<servicio>…).")}catch{o.variables_patron="Una expresión regular válida, con el grupo (?<servicio>…)."}let s=e.gateway_ruta.trim();s&&s.split("<servicio>").length!==2&&(o.gateway_ruta="Debe incluir <servicio> una vez, como /api/<servicio>/*.");let l=Ca(e.consumidores_extensiones);e.consumidores_extensiones.trim()&&(l.length>10||!l.every(d=>eh.test(d)))&&(o.consumidores_extensiones="Hasta 10 extensiones separadas por comas, como .ts, .js.");let p=Ca(e.consumidores_excluir);return(p.length>20||p.some(d=>d.length>60))&&(o.consumidores_excluir="Hasta 20 patrones separados por comas."),o}function vc(e){let o=i=>{let s=Ea(i,()=>!0,()=>!0);return"map"in s&&Object.keys(s.map).length?s.map:void 0},r=i=>{let s=Object.fromEntries(Object.entries(i).filter(([,l])=>Array.isArray(l)?l.length:l));return Object.keys(s).length?s:void 0},t=i=>i.trim()||void 0,n={servicios:o(e.servicios),variables:r({repo:t(e.variables_repo),archivo:t(e.variables_archivo),patron:t(e.variables_patron)}),consumidores:r({carpeta:t(e.consumidores_carpeta),extensiones:Ca(e.consumidores_extensiones),excluir:Ca(e.consumidores_excluir)}),anclas:o(e.anclas),gateway:r({repo:t(e.gateway_repo),archivo:t(e.gateway_archivo),ruta:t(e.gateway_ruta),entrada:t(e.gateway_entrada)}),proxy:r({repo:t(e.proxy_repo),archivo:t(e.proxy_archivo),claves:o(e.proxy_claves)})};return Object.fromEntries(Object.entries(n).filter(([,i])=>i!==void 0))}var oh={variables:"los archivos de variables",consumidores:"el código que usa las variables",gateway:"las rutas del gateway",proxy:"el proxy del front"},rh="/graphs/contracts/preview";function hc(e,o){let r={preview:void 0,failure:null,asking:!1},t,n,i=0,s=d=>{r={...r,...d},o(r)},l=d=>{let c=++i;s({asking:!0}),e(rh,d).then(u=>{c===i&&s({preview:u,failure:null,asking:!1})},u=>{c===i&&s({failure:u,asking:!1})})},p=()=>{clearTimeout(t),i++};return{ask(d,c){p(),n=d,t=setTimeout(()=>l(d),c)},retry(){n&&(p(),l(n))},stop(){p(),r.asking&&s({asking:!1})}}}function _c(e){return e.length?`Cambió de dónde se leen ${e.map(r=>oh[r]??r).join(", ")}: la vista previa usa lo que el constructor leyó antes, y el resultado nuevo llega con su próximo ciclo después de guardar.`:void 0}function yc({overview:e,builder:o,now:r}){return a`<div class="group/tiles-vivas grid gap-2.5 overflow-visible border-linea border-0 rounded-none bg-transparent shadow-none">
    ${tc(e,o,r).map(t=>a`<${De} icon=${t.key==="grafos"?"grafos":"alerta"} section=${t.key==="grafos"?"grafos":"salud"} key=${t.key} label=${t.label} value=${t.value} hint=${t.detail} tone=${t.tone} to=${t.to} />`)}
  </div>`}function xc({graphs:e,builder:o,now:r}){let t=e.error??o.error,n=e.error?"No se pudieron leer los grafos de código.":"No se pudo leer el estado del constructor de grafos.",i=()=>{e.error&&e.reload(),o.error&&o.reload()};return a`${t?a`<${L} ...${t} detail=${[n,t.detail].filter(Boolean).join(" ")} onRetry=${i} />`:null}
    ${e.data?a`<${yc} overview=${e.data} builder=${o.data} now=${r} />`:null}`}function wc(e){let o=new URLSearchParams;e.desde&&o.set("desde",e.desde),e.hasta&&o.set("hasta",e.hasta),e.proyecto&&o.set("project",e.proyecto.trim().toUpperCase());let r=o.toString();return r?`/indicators?${r}`:"/indicators"}function Ia(e){let o=new Date(e.getFullYear(),e.getMonth()-1,1);return`${o.getFullYear()}-${String(o.getMonth()+1).padStart(2,"0")}`}function mr(e,o=""){if(e==null)return"—";if(typeof e=="object")return`Sin dato (llega con ${e.spec})`;let r=Number.isInteger(e)?e:Math.round(e*10)/10;return o?`${r} ${o}`:String(r)}function kc(e){return"sin_dato"in e?mr(e):jo(e.comprobados,e.resueltos)}function jo(e,o){return o?`${e} de ${o} (${Math.round(e/o*100)} %)`:`${e} de ${o}`}function Ec(e){let o=e.util??0,r=e.incorrecta??0,t=e.desactualizada??0;return`${o} ${o===1?"útil":"útiles"}, ${r} ${r===1?"incorrecta":"incorrectas"}, ${t} ${t===1?"desactualizada":"desactualizadas"}`}function th(e){let o=e.curacion.segundos_entre_veredictos,r=mr(o,"s");return e.curacion.apurado?a`<${J} tone="danger" dot=${!0}>${r}: apurado<//>`:r}var ah=[{key:"semana",label:"Semana",nowrap:!0,render:e=>`Desde el ${he(e.semana)}`},{key:"escribieron",label:"Escribieron",render:e=>String(e.adopcion.escribieron)},{key:"leyeron",label:"Leyeron",render:e=>String(e.adopcion.leyeron)},{key:"conocimiento",label:"Conocimiento nuevo",render:e=>String(e.adopcion.entradas_conocimiento)},{key:"veredictos",label:"Veredictos",render:e=>`${e.curacion.veredictos} (${e.curacion.devueltas} devueltas)`},{key:"ritmo",label:"Entre veredictos",nowrap:!0,render:th},{key:"uso",label:"Búsquedas, lecturas y grafos",render:e=>`${e.uso.busquedas} · ${e.uso.lecturas} · ${e.uso.consultas_grafos}`},{key:"reportes",label:"Reportes",render:e=>Ec(e.uso.reportes)}],Ba=[{name:"Entradas nuevas",color:"bg-brillo"},{name:"Veredictos",color:"bg-marca"}],nh=new Intl.DateTimeFormat("es",{day:"numeric",month:"short"});function Oa(e){return{key:e.semana,label:nh.format(new Date(`${e.semana}T12:00:00`)),values:[e.adopcion.entradas_conocimiento,e.curacion.veredictos]}}function qa({weeks:e}){let o=e.flatMap(r=>Object.entries(r.curacion.por_revisor??{}).map(([t,n])=>({week:r.semana,reviewer:t,...n})));return a`<${de}
      caption="Por semana"
      columns=${ah}
      rows=${e}
      rowKey=${r=>r.semana}
      empty="No hay semanas en ese rango."
    />
    ${o.length?a`<${de}
            caption="Veredictos por revisor"
            columns=${[{key:"semana",label:"Semana",nowrap:!0,render:r=>he(r.week)},{key:"revisor",label:"Revisor",render:r=>r.reviewer},{key:"veredictos",label:"Veredictos",render:r=>String(r.veredictos)},{key:"ritmo",label:"Entre veredictos (mediana)",render:r=>mr(r.segundos_entre_veredictos,"s")}]}
            rows=${o}
            rowKey=${r=>`${r.week}:${r.reviewer}`}
            empty=""
          />`:null}`}function Sc({sessions:e}){return e.length?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="inicio-sesiones">
    <${P} level=${2} id="inicio-sesiones">Sesiones de las últimas 24 horas<//>
    <ul class="grid gap-2.5 p-0 list-none [&_li]:flex [&_li]:items-center [&_li]:gap-2.5">
      ${e.map(o=>a`<li key=${`${o.desde}-${o.usuario}-${o.direccion}`}>
          <${Wo} name=${o.usuario} size="sm" /><span><${Y} to=${`/usuarios/${o.usuario}`}>${o.usuario}<//> (${fo(o.rol)}) <span class="block text-nota text-tenue">${Z(o.desde)}, desde <code class="wrap-anywhere">${o.direccion||"dirección desconocida"}</code></span></span>
        </li>`)}
    </ul>
  </section>`:null}function Cc({notices:e,missing:o=[]}){return!e.length&&!o.length?null:a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status">
    ${e.length?a`<p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Avisos de seguridad de la última semana</p>
            <ul class="mt-0.5 text-nota">
              ${e.map(r=>a`<li key=${`${r.en}-${r.texto}`}>${r.texto}, ${Z(r.en)}</li>`)}
            </ul>`:null}
    ${o.length?a`<p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Sin segundo factor, con el panel en la red</p>
            <p class="mt-0.5 text-nota">
              ${o.map(({usuario:r,rol:t})=>`${r} (${fo(t)})`).join(", ")}: no entran al panel desde su PC hasta
              activarlo desde el propio servidor.
            </p>`:null}
  </div>`}function Tc({problems:e,warnings:o}){return a`${e.length?a`<div class="group/banner-error px-3.5 py-2.5 rounded-lg bg-error-tenue" role="alert">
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
        </div>`:null}`}function Lr(e,o){return e?o:"ok"}function Ac({report:e}){let o=e.problemas_de_carga.length;return a`<div class="group/tiles-vivas grid grid-cols-2 gap-2.5 overflow-visible border-linea border-0 rounded-none bg-transparent [grid-template-columns:repeat(auto-fill,_minmax(max(10rem,_25%),_1fr))] shadow-none @min-[40rem]:grid-cols-4 [&:has(>_:only-child)]:w-fit [&:has(>_:only-child)]:[grid-template-columns:minmax(12rem,_max-content)]">
    <${De} label="Entradas" icon="entradas" section="entradas" value=${e.entradas} />
    <${De} label="Propuestas pendientes" icon="propuestas" section="propuestas" value=${e.propuestas_pendientes} tone=${Lr(e.propuestas_pendientes,"warn")} to="/propuestas" />
    <${De}
      label="Conocimiento por verificar" icon="verificacion" section="verificacion"
      value=${e.conocimiento_por_verificar??e.pendientes_de_verificacion}
      tone=${Lr(e.conocimiento_por_verificar??e.pendientes_de_verificacion,"warn")}
      hint="Se abre y se verifica de a una entrada."
      to="/verificacion"
    />
    <${De}
      label="Catálogo por aceptar" icon="caja" section="proyectos"
      value=${e.catalogo_por_aceptar??0}
      hint="Proyectos, módulos, opciones y documentos: se aceptan por grupo."
      to="/verificacion"
    />
    <${De}
      label="Resueltos sin verificar" icon="reloj" section="documentos"
      value=${e.resueltos_sin_verificar}
      tone=${Lr(e.resueltos_sin_verificar,"warn")}
      hint=${e.resueltos_sin_verificar?"Hace más de 14 días; la cola los muestra con los demás resueltos.":void 0}
      to="/verificacion?estado=resuelto"
    />
    <${De}
      label="Resueltos sin evidencia" icon="ojo" section="salud"
      value=${e.resueltos_sin_evidencia}
      tone=${Lr(e.resueltos_sin_evidencia,"warn")}
      to=${e.resueltos_sin_evidencia?"/salud":void 0}
    />
    <${De}
      label="Ediciones sin confirmar" icon="servidor" section="servidor"
      value=${e.cambios_sin_commit}
      tone=${Lr(e.cambios_sin_commit,"warn")}
      hint=${e.cambios_sin_commit?"Se confirman solas tras el período de calma, o ya con «Sincronizar».":void 0}
    />
    <${De} label="Notas que no cargaron" icon="alerta" section="usuarios" value=${o} tone=${Lr(o,"danger")} to=${o?"/salud":void 0} />
  </div>`}function Je(e,o,r,t,n){return{key:o,label:r,help:t,kind:e,count:n.length,findings:n}}function Pi(e){return[...lh(e),Je("problem","problemas_de_carga","Notas que no se pudieron cargar","El servidor no las sirve hasta que se corrijan.",e.problemas_de_carga.map(o=>({paths:[o.path],detail:o.message,actions:[{kind:"editar",label:"Corregir el texto",ruta:o.path}]}))),Je("problem","ids_duplicados","IDs repetidos","El mismo ID está en más de un archivo: abrir o editar esa entrada por su ID falla hasta que quede uno solo.",e.ids_duplicados.map(o=>({refs:[o.id],paths:o.paths,actions:o.paths.map(r=>({kind:"reparar",label:`Conservar el ID en ${Li(r)}`,body:{tipo:"id_repetido",conserva:r,otra:o.paths.find(t=>t!==r)},confirm:`${Li(r)} conserva ${o.id} y los enlaces que ya lo nombran; la otra copia recibe un ID nuevo.`}))}))),Je("problem","enlaces_rotos","Enlaces rotos","Enlaces que no llevan a ninguna nota del vault.",e.enlaces_rotos.map(o=>({refs:[o.id],detail:o.enlaces.join(", "),actions:[{kind:"abrir",label:"Abrir la entrada",to:`/entradas/${o.id}`}]}))),Je("problem","metadatos","Notas que no cumplen las reglas","Frontmatter, ID, nombre del archivo o cuerpo fuera de las reglas del vault; incluye posibles secretos, marcadores de conflicto y notas demasiado grandes.",e.metadatos.map(o=>({refs:[o.id],detail:o.problemas.map(r=>`${r.field}: ${r.message}`).join("; "),actions:[{kind:"abrir",label:"Abrir la entrada",to:`/entradas/${o.id}`}]}))),Je("problem","adjuntos_sin_ficha","Adjuntos sin ficha","Archivos adjuntos que ninguna ficha DOC describe.",e.adjuntos_sin_ficha.map(o=>({paths:[o],actions:[{kind:"reparar",label:"Registrarlo como documento",body:{tipo:"adjunto_sin_ficha",ruta:o,accion:"registrar"}},{kind:"reparar",label:"Quitar el archivo",body:{tipo:"adjunto_sin_ficha",ruta:o,accion:"quitar"},confirm:`${Li(o)} sale del vault; queda en el historial.`}]}))),Je("problem","documentos_sin_archivo","Documentos sin archivo","Fichas DOC cuyo archivo falta en el vault.",e.documentos_sin_archivo.map(o=>({refs:[o],actions:[{kind:"subir",label:"Subir el archivo",id:o},{kind:"reparar",label:"Archivar la ficha",body:{tipo:"documento_sin_archivo",id:o,accion:"archivar"},confirm:`${o} queda archivado: deja de ofrecerse, y se puede volver a poner vigente.`}]}))),Je("problem","documentos_modificados","Documentos modificados","El archivo ya no coincide con la huella SHA-256 que se registró al subirlo.",e.documentos_modificados.map(o=>({refs:[o],actions:[{kind:"reparar",label:"Aceptarlo como versión nueva",body:{tipo:"documento_modificado",id:o,accion:"aceptar"},confirm:`El archivo como está ahora pasa a ser la versión siguiente de ${o}, si pasa el control de una subida.`},{kind:"reparar",label:"Volver al archivo registrado",body:{tipo:"documento_modificado",id:o,accion:"volver"},confirm:`El archivo de ${o} vuelve al que registró su ficha; el cambiado queda en el historial.`}]}))),Je("warning","contenido_duplicado","Contenido duplicado","Entradas con el mismo texto: puede ser una copia, o no. Es un aviso y no cuenta como problema.",e.contenido_duplicado.map(o=>({refs:o}))),Je("warning","entradas_parecidas","Entradas que se parecen","Fixes o funcionalidades de un mismo proyecto o de proyectos hermanos con la misma incidencia o commits en común, y que ninguna nombra a la otra: puede ser el mismo trabajo registrado dos veces, o no. Es un aviso y no cuenta como problema.",(e.entradas_parecidas??[]).map(o=>({refs:[o.a,o.b],detail:ih(o),actions:[{kind:"reparar",label:"Relacionarlas",body:{tipo:"entradas_parecidas",a:o.a,b:o.b,accion:"relacionar"},confirm:`${o.a} y ${o.b} se nombran en «relacionados»; las dos siguen vigentes.`},{kind:"abrir",label:`Retirar ${o.a} a favor de ${o.b}`,to:Rc(o.a,o.b)},{kind:"abrir",label:`Retirar ${o.b} a favor de ${o.a}`,to:Rc(o.b,o.a)}]}))),Je("pending","propuestas_pendientes","Propuestas pendientes","Esperan la revisión de otra persona con rol de revisor o administrador.",e.propuestas_pendientes.map(o=>({refs:[o]}))),Je("pending","resueltos_sin_evidencia","Resueltos sin evidencia","Fixes y funcionalidades declarados resueltos sin ningún commit: quien los registró debe completar repositorio, rama y commits, o reabrirlos.",e.resueltos_sin_evidencia.map(o=>({refs:[o],actions:[{kind:"asignar",label:"Asignar",id:o,para:"autor"}]}))),Je("pending","resueltos_sin_verificar","Resueltos sin verificar hace más de 14 días","Cambios resueltos que todavía esperan a QA o a un revisor, contados desde la fecha de resolución (o la última actualización, si no la tienen).",e.resueltos_sin_verificar.map(o=>({refs:[o]}))),Je("pending","cambios_estancados","Cambios estancados","Reportados o en análisis sin ninguna actualización en más de 90 días: conviene retomarlos o descartarlos con motivo. Nada cambia solo.",e.cambios_estancados.map(o=>({refs:[o],actions:[{kind:"asignar",label:"Asignar",id:o,para:"autor"}]}))),Je("pending","vencidos","Asignados vencidos","Lo asignado a una persona cuyo plazo pasó: se ve en rojo en las colas y en «Mi día», y ya se avisó a quien lo tiene y al titular del proyecto. Reasígnelo si esa persona no puede.",(e.vencidos??[]).map(o=>({refs:[o],actions:[{kind:"asignar",label:"Reasignar",id:o,para:"revision"}]}))),Je("pending","documentos_para_revisar","Documentos para revisar","Llegó el día en que su ficha pide revisarlos de nuevo: quien los mantiene al día los revisa y pone la fecha siguiente, o sube una versión nueva.",(e.documentos_para_revisar??[]).map(o=>({refs:[o],actions:[{kind:"abrir",label:"Abrir el documento",to:`/documentos/${o}`}]}))),Je("warning","grafos_desactualizados","Grafos de código sin enviar","Grafos que su constructor no envía hace más de los días configurados (graphs.staleAfterDays): puede haberse detenido. Es un aviso y no cuenta como problema.",e.grafos_desactualizados.map(o=>({detail:o}))),{key:"pendientes_de_verificacion",label:"Pendientes de verificación",help:"Entradas que un revisor todavía no marcó como verificadas.",kind:"pending",count:e.pendientes_de_verificacion,findings:[]}]}function ih(e){return[e.incidencia?.length?`${e.incidencia.length===1?"Incidencia":"Incidencias"} ${e.incidencia.join(", ")}`:"",e.commits?.length?`${e.commits.length===1?"commit":"commits"} ${e.commits.map(o=>o.slice(0,8)).join(", ")} en común`:""].filter(Boolean).join("; ")}function Rc(e,o){return`/entradas/${e}?${new URLSearchParams({retirar_a_favor_de:o})}`}function Li(e){return e.slice(e.lastIndexOf("/")+1)}var sh="el vault no admite escrituras";function lh(e){let o=e.servidor;if(!o)return[];let r=o.vault;return[Je("problem","vault_bloqueado","Vault bloqueado","Git no admite commits en el vault: nadie puede escribir hasta liberarlo. Las lecturas siguen funcionando.",r?[r.liberable?{detail:r.detalle,actions:[{kind:"reparar",label:"Liberar el vault",body:{tipo:"vault_bloqueado"},confirm:"Se aborta el merge o el rebase pendiente, o se quita el bloqueo de un git que se cortó, y se confirman las ediciones que esperaban."}]}:{detail:`${r.detalle}. No se libera desde el panel: lo resuelve el administrador del equipo en la consola.`}]:[]),Je("problem","servidor_problemas","Problemas del servidor","Sincronización, auditoría, cuentas, certificado y respaldo: lo que el servidor sabe de sí mismo.",o.problemas.filter(t=>!t.startsWith(sh)).map(t=>({detail:t}))),Je("warning","servidor_avisos","Avisos del servidor","Lo que conviene atender antes de que sea un problema.",o.avisos.map(t=>({detail:t})))]}function Lc(e){let o=e.filter(r=>r.count>0||r.findings.length>0);return{found:o,clean:e.filter(r=>!o.includes(r))}}function Ma(e){return Pi(e).filter(o=>o.kind==="problem").reduce((o,r)=>o+r.count,0)}var dh=[{key:"vault",count:(e,o)=>o?Ma(o):void 0,task:e=>`${X(e,"problema","problemas")} en el vault: notas que no cargan, IDs repetidos, enlaces rotos o archivos sin ficha`,quiet:"El vault no tiene problemas",to:"/salud",action:"Ver en Salud"},{key:"conocimiento",count:e=>e?.conocimiento_por_verificar,task:e=>`${X(e,"entrada de conocimiento espera","entradas de conocimiento esperan")} verificación`,quiet:"No hay conocimiento por verificar",to:"/verificacion",action:"Verificar"},{key:"revision",count:(e,o,r)=>r,task:e=>`${X(e,"entrada verificada vuelve","entradas verificadas vuelven")} a revisarse: pasaron 180 días`,quiet:"Nada de lo verificado vence todavía",to:"/verificacion",action:"Revisar"},{key:"catalogo",count:e=>e?.catalogo_por_aceptar,task:e=>`${X(e,"entrada del catálogo espera","entradas del catálogo esperan")} que se acepte su grupo`,quiet:"El catálogo está aceptado",to:"/verificacion",action:"Aceptar"},{key:"propuestas",count:e=>e?.propuestas_pendientes,task:e=>`${X(e,"propuesta espera","propuestas esperan")} una decisión`,quiet:"No hay propuestas pendientes",to:"/propuestas",action:"Revisar"},{key:"fuera_de_rama",count:e=>e?.resueltos_fuera_de_rama,task:e=>`${X(e,"cambio resuelto tiene","cambios resueltos tienen")} commits que no están en su rama`,quiet:"Los commits de lo resuelto están en su rama",to:"/verificacion?estado=resuelto&evidencia=no-encontrada",action:"Ver"},{key:"sin_evidencia",count:e=>e?.resueltos_sin_evidencia,task:e=>`${X(e,"cambio resuelto no tiene","cambios resueltos no tienen")} su evidencia (repositorio, rama y commits)`,quiet:"Lo resuelto tiene su evidencia",to:"/salud",action:"Ver en Salud"},{key:"sin_verificar",count:e=>e?.resueltos_sin_verificar,task:e=>`${X(e,"cambio resuelto espera","cambios resueltos esperan")} verificación hace más de 14 días`,quiet:"Ningún resuelto espera más de 14 días",to:"/verificacion?estado=resuelto&espera=14&espera_desde=resolucion",action:"Verificar"},{key:"documentos",count:e=>e?.documentos_para_revisar,task:e=>`${X(e,"documento llegó","documentos llegaron")} al día de revisarse de nuevo`,quiet:"Ningún documento espera su revisión",to:"/salud",action:"Ver en Salud"},{key:"estancados",count:e=>e?.cambios_estancados,task:e=>`${X(e,"cambio abierto lleva","cambios abiertos llevan")} más de 90 días sin actualizarse`,quiet:"Ningún cambio está estancado",to:"/salud",action:"Ver en Salud"},{key:"parecidas",count:(e,o)=>o?.entradas_parecidas?.length,task:e=>`${X(e,"par de entradas se parece","pares de entradas se parecen")}: la misma incidencia o commits en común`,quiet:"No hay entradas que se parezcan",to:"/salud",action:"Ver en Salud"},{key:"tokens",count:e=>e?.tokens_por_vencer.length,task:e=>`${X(e,"token vence","tokens vencen")} en menos de 14 días`,quiet:"Ningún token vence pronto",to:"/usuarios",action:"Ver en Usuarios"},{key:"archivos",count:e=>e?.archivos_sin_commit.length,task:e=>`${X(e,"archivo editado","archivos editados")} en el servidor sin confirmar`,quiet:"No hay ediciones sin confirmar",action:"Sincronizar"},{key:"kit",count:e=>e?.personas_sin_kit,task:e=>`${X(e,"persona con cuenta activa no tiene","personas con cuenta activa no tienen")} el kit o no usó la base en 14 días`,quiet:"Todos tienen el kit y usan la base",to:"/usuarios?sin_actividad=si",action:"Ver en Usuarios"},{key:"grafos",count:(e,o)=>o?.grafos_desactualizados.length,task:e=>`${X(e,"grafo de código no se envía","grafos de código no se envían")} hace más de los días configurados`,quiet:"Los grafos de código están al día",to:"/grafos",action:"Ver en Grafos"}];function Pc(e,o,r){let t=[],n=[];for(let i of dh){let s=i.count(e,o,r);typeof s=="number"&&(s>0?t.push({key:i.key,count:s,text:i.task(s),action:i.action,...i.to?{to:i.to}:{}}):n.push({key:i.key,text:i.quiet}))}return{tasks:t,quiet:n}}function Na(e){let o=ae(async()=>{let t=await M.post("/vault/sync",{},{timeoutMs:rt}),n=t.confirmados.length;V(n?{kind:"ok",title:"Ediciones confirmadas",detail:`${X(n,"archivo","archivos")} en el commit ${ue(t.commit)}`}:{kind:"ok",title:"No había ediciones sin confirmar"}),e()}),r=ae(async()=>{let t=await M.post("/vault/reload",{},{timeoutMs:rt}),n=t.problemas_de_carga.length;V({kind:"ok",title:"Índice recargado",detail:`${X(t.entradas,"entrada","entradas")}${n?`; ${X(n,"nota","notas")} sin cargar`:""}`}),e()});return{sync:o,reload:r}}var ph=6e4,Dc="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none",Ic="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none";function Bc(){let e=ye(),o=I("/status"),r=Ho(e?.user),t=I(r?"/health":null),n=I("/graphs"),i=I("/graphs/builder"),s=I(r?"/avisos-seguridad":null),l=I(r?"/sessions/recent":null),p=I("/verification/review?limit=1"),[d,c]=$(void 0);Q(()=>{o.data&&c(o.data)},[o.data]);let u=()=>{o.reload(),t.reload(),n.reload(),i.reload(),s.reload(),l.reload(),p.reload()};Q(()=>{let D=()=>{document.visibilityState==="visible"&&o.reload()},O=setInterval(D,ph);return document.addEventListener("visibilitychange",D),()=>{clearInterval(O),document.removeEventListener("visibilitychange",D)}},[o.reload]);let{sync:f}=Na(u),m=o.data??d,v=e?.user,{tasks:b,quiet:g}=Pc(m,t.data,p.data?.total),x=b.find(D=>D.to),h=a`${x?a`<${Y} to=${x.to??"/"} variant="primary">Empezar por lo primero<//>`:null}
    <${_} variant="secondary" busy=${t.loading} onClick=${u}>Actualizar<//>`,y=I("/indicators"),C=I("/me/dia"),E=new Date().getHours(),k=`${E<12?"Buenos días":E<19?"Buenas tardes":"Buenas noches"}, ${(v?.name??"").split(" ")[0]}`,K=b.length?`Hay ${X(b.length,"cosa","cosas")} por atender. ${x?`Lo primero: ${x.text}.`:""}`:"Todo está al día: nada espera a una persona.";return a`<${ee}
    title=${k}
    help=${Fe("/")}
    description=${K}
    cover=${a`<${Ad} />`}
    actions=${h}
  >
    ${o.error?a`<${L} ...${o.error} onRetry=${o.reload} />`:null}
    ${t.error?a`<${L} ...${t.error} onRetry=${t.reload} />`:null}
    ${m?a`<${Tc} problems=${m.problemas} warnings=${m.avisos} />`:null}
    <${Cc} notices=${s.data?.avisos??[]} missing=${s.data?.sin_segundo_factor??[]} />
    ${m?a`<${Ac} report=${m} />`:null}
    <div class="grid items-start gap-4 @min-[50rem]:[grid-template-columns:minmax(0,_1.9fr)_minmax(0,_1fr)]">
      <div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 @max-[50rem]:contents">
        ${C.data?.asignado.length?a`<${Ci} day=${C.data} links=${!0} />`:null}
        ${m?a`<${Np}
                tasks=${b}
                tokens=${m.tokens_por_vencer??[]}
                files=${m.archivos_sin_commit??[]}
                syncing=${f.busy}
                onSync=${r?f.run:void 0}
              />`:o.loading?a`<div class=${Ic}><${G} label="Cargando lo que espera" /></div>`:null}
        ${y.data?a`<section class=${Dc} aria-labelledby="inicio-semanas">
                <div class="group/actions flex flex-wrap items-center gap-2 justify-between group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${P} level=${2} id="inicio-semanas">Semana a semana<//><${Y} to="/indicadores">Ver los indicadores<//></div>
                <${ya} label="Semana a semana" series=${Ba} rows=${y.data.semanas.map(Oa)} />
              </section>`:null}
        ${t.loading&&!t.data?a`<div class=${Ic}><${G} label="Revisando la salud del vault" /></div>`:null}
        ${r?a`<${Sc} sessions=${l.data?.sesiones??[]} />`:null}
        ${m?a`<div class="@max-[50rem]:order-last"><${Bp} report=${m} toServer=${r} /></div>`:null}
      </div>
      <div class="group/dashboard-side group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 @max-[50rem]:contents">
        ${y.data?a`<section class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" data-seccion="verificacion"><${xa}
                part=${y.data.actual.confianza.verificadas}
                total=${y.data.actual.confianza.conocimiento}
                label="Conocimiento verificado"
                detail=${`${y.data.actual.confianza.verificadas.toLocaleString("es-EC")} de ${y.data.actual.confianza.conocimiento.toLocaleString("es-EC")} entradas tienen el sello de un revisor.`}
              /></section>`:null}
        <${xc} graphs=${n} builder=${i} now=${Date.now()} />
        <${wa} checks=${g} />
        ${v?a`<section class=${Dc} aria-labelledby="inicio-sesion">
                <${P} level=${2} id="inicio-sesion">Su sesión<//>
                <${$e}
                  items=${[{label:"Usuario",value:`${v.name} (${v.user})`},{label:"Rol",value:fo(v.role)},{label:"Proyectos",value:Sr(v.projects)},{label:"Su token vence",value:a`${qe(v.expires)} <${Yo} user=${v} />`}]}
                />
                <p><${Y} to=${`/usuarios/${v.user}`}>Ver o renovar su usuario<//></p>
              </section>`:null}
      </div>
    </div>
  <//>`}function ie({id:e,value:o,onInput:r,rows:t=4,maxLength:n,code:i=!1,invalid:s=!1,describedBy:l,required:p=!1,disabled:d=!1,autofocus:c=!1}){let u=Re(null);return Q(()=>{c&&u.current?.focus()},[]),a`<textarea
    id=${e}
    ref=${u}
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
  ></textarea>`}var ch=["Desarrollo","Soporte","Calidad","Infraestructura","Producto","Proyectos"];function Di(e,o){return[{value:"",label:e},...o.map(([r,t])=>({value:r,label:t}))]}function Xo(e,o=""){let r=e?.length?e:ch;return Di("Sin definir",[...o&&!r.includes(o)?[o]:[],...r].map(t=>[t,t]))}var ja=[{value:"interno",label:"Personal de la empresa"},{value:"proveedor",label:"Proveedor externo"},{value:"temporal",label:"Temporal o pasante"}],Pr=Di("Sin definir",[["alta","Alta: detiene la operación"],["media","Media: molesta, pero se sigue"],["baja","Baja: puede esperar"]]),Oc=[{value:"activo",label:"Activo"},{value:"mantenimiento",label:"En mantenimiento"},{value:"retirado",label:"Retirado"}],Fa=Di("Sin definir",[["manual","Manual"],["contrato","Contrato"],["tecnico","Documento técnico"],["acta","Acta"],["pruebas","Pruebas"]]),za=[{value:"interna",label:"Interna: todo el equipo"},{value:"restringida",label:"Confidencial: solo el proyecto"}];function fr(e,o){return[{value:"",label:o},...(e??[]).filter(r=>r.active!==!1&&!r.service).map(r=>({value:r.user,label:`${r.name} (${r.user})`}))]}function gr(e,o){return o?e.find(r=>r.value===o)?.label??String(o):"—"}function Ke({to:e,title:o,id:r,detail:t,mark:n}){let i=a`<a class="group/row-link block min-w-48 no-underline @max-[34rem]:min-w-0" href=${ze} onClick=${Ye(e)}><span class="block font-medium group-[&]/row-link:font-semibold group-[&]/row-link:text-tinta group-[:hover]/row-link:text-accion group-[:hover]/row-link:underline">${o}</span> <code class="block text-nota text-tenue">${r}</code></a>${t?a`<span class="block mt-0.5 text-nota text-suave">${t}</span>`:null}`;return n?a`<span class="flex items-center gap-2.5 [&>span:last-child]:min-w-0">${n}<span>${i}</span></span>`:i}function Ii(e){return e?e.split("/").pop()??e:"—"}var uh=[{key:"documento",label:"Documento",render:e=>a`<${Ke} mark=${a`<${Eo} type=${"documento"} />`} to=${`/documentos/${e.id}`} title=${e.titulo} id=${e.id} />`},{key:"proyecto",label:"Proyecto",nowrap:!0,render:e=>e.proyecto??"—"},{key:"archivo",label:"Archivo",render:e=>a`<span class="inline-block min-w-36 wrap-anywhere">${Ii(e.archivo)}</span>`},{key:"version",label:"Versión",nowrap:!0,render:e=>e.version_documento??"—"},{key:"tamano",label:"Tamaño",nowrap:!0,render:e=>lo(e.tamano_bytes)},{key:"fecha",label:"Fecha del documento",nowrap:!0,render:e=>he(e.fecha_documento)},{key:"actualizado",label:"Actualizado",nowrap:!0,render:e=>he(e.actualizado)}];function Ua({documents:e,empty:o="No hay documentos con esos filtros."}){return a`<${de}
    caption="Documentos"
    columns=${uh}
    rows=${e}
    rowKey=${r=>r.id}
    empty=${o}
  />`}var Bi={borrador:{label:"Borrador",tone:"neutral"},vigente:{label:"Vigente",tone:"neutral"},obsoleto:{label:"Obsoleto",tone:"neutral"},archivado:{label:"Archivado",tone:"neutral"},reportado:{label:"Reportado",tone:"danger"},"en-analisis":{label:"En análisis",tone:"warn"},resuelto:{label:"Resuelto",tone:"info"},descartado:{label:"Descartado",tone:"neutral"},propuesta:{label:"Propuesta",tone:"warn"},aceptada:{label:"Aceptada",tone:"info"},reemplazada:{label:"Reemplazada",tone:"neutral"},rechazada:{label:"Rechazada",tone:"neutral"},activo:{label:"Activo",tone:"info"},mantenimiento:{label:"En mantenimiento",tone:"warn"},retirado:{label:"Retirado",tone:"neutral"}};function Mc(e){if(!(typeof e!="string"||!e))return Bi[e]??{label:e,tone:"neutral"}}var qc=["reportado","en-analisis","resuelto"];function Nc(e){let o=typeof e.estado_cambio=="string"?e.estado_cambio:void 0,r=typeof e.estado_decision=="string"?e.estado_decision:void 0;if(o){if(o==="descartado")return[{key:"reportado",label:"Reportado",state:"done"},{key:"descartado",label:"Descartado",state:"current",tone:"neutral"}];let t=qc.indexOf(o);if(t<0)return;let n=qc.map((l,p)=>({key:l,label:Bi[l]?.label??l,state:p<t?"done":p===t?"current":"todo"})),s=o==="resuelto"?e.verificacion:void 0;return s==="verificado"?(n[2]={...n[2],key:"resuelto",label:"Resuelto",state:"done"},n.push({key:"verificado",label:"Verificado",state:"current",tone:"ok"})):s==="devuelta"?(n[2]={...n[2],key:"resuelto",label:"Resuelto",state:"done"},n.push({key:"devuelta",label:"Devuelto",state:"current",tone:"danger"})):n.push({key:"verificado",label:"Verificado",state:"todo"}),n}if(r){if(r==="propuesta")return[{key:"propuesta",label:"Propuesta",state:"current"},{key:"aceptada",label:"Aceptada",state:"todo"}];let t=Bi[r];return t?[{key:"propuesta",label:"Propuesta",state:"done"},{key:r,label:t.label,state:"current",tone:r==="aceptada"?"info":"neutral"}]:void 0}}function xo({value:e}){let o=Mc(e);return o?a`<${J} tone=${o.tone} dot>${o.label}<//>`:"—"}var mh={verificado:{tone:"ok",label:"Verificada"},pendiente:{tone:"warn",label:"Pendiente"},devuelta:{tone:"danger",label:"Devuelta"},"no-verificable":{tone:"neutral",label:"No verificable"}};function So({value:e}){let o=typeof e=="string"?mh[e]:void 0;return o?a`<${J} tone=${o.tone} dot>${o.label}<//>`:typeof e=="string"&&e?e:"—"}var fh=new Set(["estado","estado_cambio","estado_decision","estado_proyecto"]),gh=new Set(["id","titulo"]);function jc(e){let o=so(e);if(!o)return String(e);let r=nt(e);return a`<${Be} id=${o} />${r&&r!==o?a` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${r}</span>`:null}`}function me(e,o){return o==null||o===""?"—":e==="tipo"?Ge(String(o)):e==="verificacion"?a`<${So} value=${o} />`:fh.has(e)&&typeof o=="string"?a`<${xo} value=${o} />`:Ko(o)?jc(o):Array.isArray(o)?o.length?o.every(Ko)?a`<span class="flex flex-wrap gap-x-2 gap-y-1">${o.map(r=>a`<span key=${String(r)}>${jc(r)}</span>`)}</span>`:o.map(String).join(", "):"—":typeof o=="boolean"?o?"Sí":"No":e==="creado"||e==="actualizado"||e.startsWith("fecha_")?he(o):typeof o=="object"?a`<code>${JSON.stringify(o)}</code>`:String(o)}function bh(e,o){return!Array.isArray(e)||!e.length?me("commits",e):a`<span class="flex flex-wrap gap-x-2 gap-y-1">${e.map(r=>{let t=id(o,String(r)),n=a`<code>${String(r)}</code>`;return a`<span key=${String(r)}>${t?a`<a href=${t} target="_blank" rel="noopener noreferrer">${n}</a>`:n}</span>`})}</span>`}function Fc({frontmatter:e,path:o,repository:r}){let t=Object.entries(e).filter(([n])=>!gh.has(n)).map(([n,i])=>({label:Xe(n),value:n==="commits"?bh(i,r):me(n,i)}));return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
    <${$e} items=${[...t,{label:"Archivo",value:a`<code class="wrap-anywhere">${o}</code>`}]} />
  </div>`}function zc(e,o){let r=pr(e.body).find(t=>t.title===o)?.content??"";return r&&r!=="_Pendiente._"?r:""}function Uc({entry:e}){let{frontmatter:o}=e,r=zc(e,"Resumen"),t=zc(e,"Notas de versión");return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${$e}
        items=${[{label:"Archivo",value:a`<span class="wrap-anywhere">${Ii(String(o.archivo??""))}</span>`},{label:"Formato",value:me("formato",o.formato)},{label:"Versión",value:me("version",o.version)},{label:"Tamaño",value:lo(o.tamano_bytes)},{label:"Fecha del documento",value:me("fecha_documento",o.fecha_documento)},{label:"Proyecto",value:me("proyecto",o.proyecto)},{label:"Módulo",value:me("modulo",o.modulo)},{label:"Actualizado",value:a`${me("actualizado",o.actualizado)} ${me("actualizado_por",o.actualizado_por)}`},{label:"Clase",value:gr(Fa,typeof o.clase=="string"?o.clase:void 0)},{label:"Quién puede verlo",value:gr(za,String(o.confidencialidad??"interna"))},{label:"Lo mantiene al día",value:me("responsable",o.responsable)},{label:"Revisar de nuevo",value:me("revisar_el",o.revisar_el)},{label:"SHA-256",value:a`<code class="wrap-anywhere">${String(o.sha256??"—")}</code>`}]}
      />
    </div>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="documento-resumen">
      <${P} level=${2} id="documento-resumen">Resumen<//>
      ${r?a`<pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${r}</pre>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Sin resumen. Agréguelo desde la ficha.</p>`}
    </section>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="documento-versiones">
      <${P} level=${2} id="documento-versiones">Notas de versión<//>
      ${t?a`<pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${t}</pre>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Sin notas.</p>`}
    </section>`}function we(){let e=Re(null);return Q(()=>{e.current!==null&&(document.getElementById(e.current)?.focus(),e.current=null)}),o=>{e.current=o}}function Bo({id:e,label:o,file:r,onChange:t,accept:n,hint:i,error:s,disabled:l=!1}){let[p,d]=$(!1),c=v=>{v.preventDefault(),l||d(!0)},u=v=>{v.preventDefault(),d(!1);let b=v.dataTransfer?.files?.[0];if(l||!b)return;let g=document.getElementById(e);g&&(g.value=""),t(b)},f=[`${e}-chosen`,i?`${e}-hint`:"",s?`${e}-error`:""].filter(Boolean).join(" "),m=p?s?"relative flex flex-wrap items-center gap-x-4 gap-y-2 p-3 border-dashed border rounded-lg border-error bg-accion-tenue":"relative flex flex-wrap items-center gap-x-4 gap-y-2 p-3 border-dashed border rounded-lg border-accion bg-accion-tenue":s?"relative flex flex-wrap items-center gap-x-4 gap-y-2 p-3 border-dashed border rounded-lg border-error":"relative flex flex-wrap items-center gap-x-4 gap-y-2 p-3 border-dashed border rounded-lg border-control";return a`<div class="grid content-start gap-1 min-w-0" data-campo>
    <span class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]" id=${`${e}-label`}>${o}</span>
    <div class=${m} data-drop onDragEnter=${c} onDragOver=${c} onDragLeave=${()=>d(!1)} onDrop=${u}>
      <input
        id=${e}
        class="peer/drop-input absolute w-px h-px opacity-0"
        type="file"
        accept=${n}
        aria-labelledby=${`${e}-label ${e}-button`}
        aria-describedby=${f}
        aria-invalid=${s?"true":void 0}
        disabled=${l}
        onChange=${v=>t(v.currentTarget.files?.[0]??null)}
      />
      <label id=${`${e}-button`} class="inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-control/45 bg-superficie font-semibold whitespace-nowrap no-underline text-tinta transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 peer-[:focus-visible]/drop-input:outline-2 peer-[:focus-visible]/drop-input:outline-offset-2 peer-[:focus-visible]/drop-input:outline-accion group-[&]/page-header-portada:[border-color:color-mix(in_srgb,_#fff_35%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[border-color:color-mix(in_oklab,_var(--color-white)_35%,_transparent)] [&:hover:not(:disabled)]:border-control [&:hover:not(:disabled)]:bg-hundido group-[&]/page-header-portada:text-white group-[&]/page-header-portada:hover:text-white! [&:hover:not(:disabled)]:text-tinta peer-[:disabled]/drop-input:cursor-not-allowed peer-[:disabled]/drop-input:opacity-60 active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 group-[&]/page-header-portada:[background-color:color-mix(in_srgb,_#fff_12%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_12%,_transparent)] group-[&]/page-header-portada:hover:[background-color:color-mix(in_srgb,_#fff_22%,_transparent)]! group-[&]/page-header-portada:hover:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_22%,_transparent)]!" for=${e}>Elegir archivo</label>
      <p id=${`${e}-chosen`} class="wrap-anywhere">
        ${r?a`<strong>${r.name}</strong> · ${lo(r.size)}`:"Ningún archivo elegido. También puede arrastrarlo hasta aquí."}
      </p>
    </div>
    ${i?a`<p id=${`${e}-hint`} class="wrap-anywhere text-nota text-tenue">${i}</p>`:null}
    ${s?a`<p id=${`${e}-error`} class="text-nota font-medium text-error animate-cae">${s}</p>`:null}
  </div>`}function Vc({id:e,label:o,value:r,max:t,text:n}){return a`<div class="group/progress grid items-center gap-x-3 gap-y-1 [grid-template-columns:1fr_max-content]">
    <label class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]" for=${e}>${o}</label>
    <progress id=${e} class="h-1.5 w-full overflow-hidden border-0 rounded-full bg-hundido appearance-none [&::-webkit-progress-value]:rounded-full [&::-moz-progress-bar]:bg-accion [&::-webkit-progress-bar]:bg-hundido [&::-webkit-progress-value]:bg-accion" value=${r} max=${t||1}>${n}</progress>
    <span class="text-nota text-suave" aria-hidden="true">${n}</span>
  </div>`}function Jo({id:e,progress:o,failure:r}){if(o){let t=o.total?Math.round(o.sent/o.total*100):0,n=o.sent>=o.total?"Enviado; el servidor lo está guardando…":`${lo(o.sent)} de ${lo(o.total)} (${t} %)`;return a`<${Vc} id=${e} label="Enviando el archivo" value=${o.sent} max=${o.total} text=${n} />`}return r?a`<${L} ...${r.error} />
    ${r.similar.length?a`<ul class="grid gap-1 p-0 list-none" aria-label="Documentos con el mismo archivo">
            ${r.similar.map(t=>a`<li key=${t.id}><${Y} to=${`/documentos/${t.id}`}><code>${t.id}</code><//> ${t.titulo}</li>`)}
          </ul>`:null}`:null}var $h=["archivo","version","notas"];function Hc({current:e,limits:o,progress:r,failure:t,onSubmit:n,onCancel:i,onAbort:s}){let[l,p]=$({version:"",notas:""}),[d,c]=$(null),[u,f]=$({}),m=we(),v=r!==null,b=r!==null&&r.sent>=r.total,g=xi(e),x=(C,E)=>{p(k=>({...k,[C]:E})),f(k=>k[C]?{...k,[C]:void 0}:k)},h=C=>{if(C.preventDefault(),v)return;let E=up(l,d,o,e);f(E);let k=$h.find(K=>E[K]);k?m(`version-${k}`):d&&n(l,d)},y=C=>[`version-${C}-hint`,u[C]?`version-${C}-error`:""].filter(Boolean).join(" ");return a`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${h} noValidate>
    <${Bo}
      id="version-archivo"
      label="Archivo de la nueva versión"
      file=${d}
      onChange=${C=>{c(C),f(E=>({...E,archivo:void 0}))}}
      accept=${o.formatos.map(C=>`.${C}`).join(",")}
      hint="Reemplaza al archivo actual, que queda en el historial del vault."
      error=${u.archivo}
      disabled=${v}
    />
    <${w}
      id="version-version"
      label="Versión"
      hint=${g?`Ahora es la ${String(e)}. Vacía, pasa a la ${g}.`:`Ahora es «${String(e??"")}»: indique la nueva.`}
      error=${u.version}
    >
      <${q}
        id="version-version"
        value=${l.version}
        onInput=${C=>x("version",C)}
        placeholder=${g??""}
        maxLength=${20}
        autocomplete="off"
        invalid=${!!u.version}
        describedBy=${y("version")}
        disabled=${v}
      />
    <//>
    <${w} id="version-notas" label="Qué cambió (opcional)" hint="Se agrega a las notas de versión del documento." error=${u.notas}>
      <${ie}
        id="version-notas"
        value=${l.notas}
        onInput=${C=>x("notas",C)}
        rows=${3}
        maxLength=${Qo}
        invalid=${!!u.notas}
        describedBy=${y("notas")}
        disabled=${v}
      />
    <//>
    <${Jo} id="version-progreso" progress=${r} failure=${t} />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${v}>Subir la nueva versión<//>
      <${_} variant="secondary" disabled=${b} onClick=${v?s:i}>${v?"Cancelar el envío":"Cancelar"}<//>
    </div>
  </form>`}function Gc({versions:e,downloading:o,onDownload:r,onRestore:t}){return a`<${de}
    caption="Versiones del documento"
    columns=${[{key:"version",label:"Versión",nowrap:!0,render:({version:i,index:s})=>s===0?`${i.version} (vigente)`:i.version},{key:"fecha",label:"Fecha",nowrap:!0,render:({version:i})=>Z(i.fecha)},{key:"por",label:"Por",nowrap:!0,render:({version:i})=>i.por},{key:"archivo",label:"Archivo",render:({version:i})=>a`<span class="inline-block min-w-36 wrap-anywhere">${i.archivo}</span>`},{key:"tamano",label:"Tamaño",nowrap:!0,render:({version:i})=>lo(i.tamano_bytes)},{key:"nota",label:"Nota de la versión",render:({version:i})=>i.nota??"—"},{key:"commit",label:"Commit",nowrap:!0,render:({version:i})=>a`<code>${ue(i.commit)}</code>`},{key:"actions",label:"Acciones",nowrap:!0,render:({version:i,index:s})=>a`<span class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${_} variant="secondary" size="sm" busy=${o===i.commit} onClick=${()=>r(i)}>Descargar<//>
        ${t&&s>0?a`<${_} variant="secondary" size="sm" onClick=${()=>t(i)}>Volver a esta versión<//>`:null}
      </span>`}]}
    rows=${e.map((i,s)=>({version:i,index:s}))}
    rowKey=${i=>i.version.commit}
    empty="El historial no tiene versiones de este documento."
  />`}function oo(e,o){return Q(()=>{if(!e)return;let r=t=>t.preventDefault();return ho(()=>window.confirm(o)),addEventListener("beforeunload",r),()=>{ho(null),removeEventListener("beforeunload",r)}},[e,o]),()=>ho(null)}function Me({id:e,checked:o,onChange:r,label:t,describedBy:n,disabled:i=!1}){return a`<label class="inline-flex items-center gap-2 cursor-pointer [&_input]:w-3.5 [&_input]:h-3.5 [&_input]:m-0 [&_input]:accent-accion" for=${e}>
    <input
      id=${e}
      type="checkbox"
      checked=${o}
      onChange=${s=>r(s.currentTarget.checked)}
      aria-describedby=${n}
      disabled=${i}
    />
    <span>${t}</span>
  </label>`}function Dr({id:e,query:o,results:r,exclude:t=[],busy:n,invalid:i=!1,describedBy:s,placeholder:l,notFound:p,onQuery:d,onSearch:c,onPick:u}){let f=(r??[]).filter(v=>!t.includes(v.id)&&v.estado!=="obsoleto"&&v.estado!=="archivado");return a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]" onKeyDown=${v=>{v.key==="Enter"&&(v.preventDefault(),o.trim().length>=2&&c())}}>
      <${q} id=${e} type="search" value=${o} onInput=${d} placeholder=${l} autocomplete="off" invalid=${i} describedBy=${s} />
      <${_} variant="secondary" busy=${n} disabled=${o.trim().length<2} onClick=${()=>c()}>Buscar<//>
    </div>
    ${r&&!f.length?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${p??"La búsqueda no encontró entradas vigentes para elegir."}</p>`:f.length?a`<ul class="grid gap-1 p-0 list-none" aria-label="Encontradas">
              ${f.map(v=>a`<li key=${v.id}>
                  <${_} variant="secondary" size="sm" onClick=${()=>u(v.id)}>${v.id} · ${v.titulo}<//>
                </li>`)}
            </ul>`:null}
  </div>`}var co=500,br="Hay cambios sin guardar: si sale ahora, se pierden. ¿Salir de todos modos?",Kc={list:"Uno por línea.",links:"Desmarque los enlaces que quiera quitar; para agregar uno, use «Agregar un enlace»."},vh={query:"",results:void 0,busy:!1,onQuery:()=>{},onSearch:()=>{}},Zo=e=>`campo-${e}`;function Wc({fields:e,draftKey:o,entryId:r,search:t=vh,busy:n,error:i,onSubmit:s,onCancel:l}){let[p]=$(()=>Object.fromEntries(e.map(A=>[A.name,aa(A)]))),[d,c]=Te(`${o}:valores`,p),u=td(e),[f,m]=Te(`${o}:enlace`,u[0]?.name??"afecta"),[v,b]=Te(`${o}:relaciones`,[]),[g,x]=Te(`${o}:motivo`,""),[h,y]=$({}),C=we();oo(fi(e,p,d).length>0||v.length>0,br);let E=u.find(A=>A.name===f)??u[0],k=[...(Array.isArray(d[f])?d[f]:[]).map(A=>so(A)??A),...v.filter(A=>A.campo===f).map(A=>A.destino),...r?[r]:[]],K=A=>{if(!E)return;if(!E.people){b(N=>[...N,{campo:E.name,destino:A}]);return}let S=ad(A);c(N=>{let F=Array.isArray(N[E.name])?N[E.name]:[];return{...N,[E.name]:E.single?[S]:[...F,S]}})},D=(A,S)=>{c(N=>({...N,[A]:S})),y(N=>N[A]?{...N,[A]:void 0}:N)},O=A=>{if(A.preventDefault(),n)return;let S=na(e,d);g.trim().length>co&&(S.motivo=`Escriba hasta ${co} caracteres.`),y(S);let N=[...e.map(oe=>oe.name),"motivo"].find(oe=>S[oe]);if(N){C(Zo(N));return}let F=v.map(({campo:oe,destino:fe})=>({op:"add_relation",campo:oe,destino_id:fe}));s({operaciones:[...fi(e,p,d),...F],motivo:g.trim()})},T=(A,S=!1)=>[S?`${Zo(A)}-hint`:"",h[A]?`${Zo(A)}-error`:""].filter(Boolean).join(" ")||void 0,H=A=>{let S=Zo(A.name),N=d[A.name],F=!!h[A.name];if(A.kind==="boolean")return a`<${Me} key=${A.name} id=${S} checked=${N===!0} onChange=${W=>D(A.name,W)} label=${A.label} />`;if(A.kind==="links"||A.kind==="link"){let W=N,se=p[A.name],_e=A.kind==="link"?[...new Set([...W,...se])]:[...new Set([...se,...W])];return a`<fieldset key=${A.name} class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo aria-describedby=${`${S}-hint`}>
        <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">${A.label}</legend>
        ${_e.length?a`<div class="grid gap-1 pl-0">
                ${_e.map((B,ne)=>a`<${Me}
                    key=${B}
                    id=${ne?`${S}-${ne}`:S}
                    checked=${W.includes(B)}
                    onChange=${Ae=>D(A.name,A.kind==="link"?Ae?[B]:[]:_e.filter(Ee=>Ee===B?Ae:W.includes(Ee)))}
                    label=${a`<code>${so(B)??B}</code>${nt(B)?` ${nt(B)}`:""}`}
                  />`)}
              </div>`:a`<p class="wrap-anywhere text-nota text-tenue">${A.kind==="link"&&A.value==="desconocido"?"Desconocido.":"Sin enlaces."}</p>`}
        <p id=${`${S}-hint`} class="wrap-anywhere text-nota text-tenue">${Kc.links}</p>
      </fieldset>`}let oe=N,fe=W=>D(A.name,W),j;if(A.kind==="choice"){let W=(A.options??[]).map(se=>({value:se,label:se||"(sin valor)"}));j=a`<${z} id=${S} value=${oe} onChange=${fe} options=${W} invalid=${F} describedBy=${T(A.name)} />`}else A.kind==="longtext"||A.kind==="list"?j=a`<${ie}
        id=${S}
        value=${oe}
        onInput=${fe}
        rows=${A.kind==="list"?3:4}
        invalid=${F}
        describedBy=${T(A.name,A.kind==="list")}
      />`:j=a`<${q}
        id=${S}
        value=${oe}
        onInput=${fe}
        placeholder=${A.kind==="date"?"AAAA-MM-DD":void 0}
        autocomplete="off"
        invalid=${F}
        describedBy=${T(A.name)}
      />`;return a`<${w} key=${A.name} id=${S} label=${A.label} hint=${A.kind==="list"?Kc.list:void 0} error=${h[A.name]}>
      ${j}
    <//>`};return a`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${O} noValidate>
    ${i?a`<${L} ...${i} />`:null}
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Un campo vacío se quita de la nota. Renombrar la entrada, moverla a otro módulo o archivarla se hace con «Proponer un cambio»: lo aprueba otro revisor o administrador.
    </p>
    ${e.map(H)}
    <fieldset class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo>
      <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">Agregar un enlace</legend>
      <div class="group/filters grid items-start gap-3 p-3.5 [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5">
        <${w} id="enlace-campo" label="Campo">
          <${z}
            id="enlace-campo"
            value=${f}
            onChange=${A=>{m(A),t.onQuery("")}}
            options=${u.map(A=>({value:A.name,label:A.label}))}
          />
        <//>
        <${w} id=${Zo("enlace")} label=${E?.people?"Buscar a la persona":"Buscar la entrada"}>
          <${Dr}
            id=${Zo("enlace")}
            query=${t.query}
            results=${t.results}
            exclude=${k}
            busy=${t.busy}
            placeholder=${E?.people?"nombre o usuario":"título o ID"}
            notFound=${E?.people?"La búsqueda no encontró personas con ese nombre.":void 0}
            onQuery=${t.onQuery}
            onSearch=${()=>t.onSearch(E?.people?{tipo:"usuario"}:{})}
            onPick=${K}
          />
        <//>
      </div>
      ${v.length?a`<ul class="grid gap-1 p-0 list-none" aria-label="Relaciones que se agregan">
              ${v.map((A,S)=>a`<li key=${`${A.campo}:${A.destino}`}>
                  ${Xe(A.campo)}: <code>${A.destino}</code>
                  <${_} variant="ghost" size="sm" onClick=${()=>b(N=>N.filter((F,oe)=>oe!==S))}>Quitar<//>
                </li>`)}
            </ul>`:null}
    </fieldset>
    <${w} id=${Zo("motivo")} label="Motivo (opcional)" hint="Queda en el historial, con el cambio." error=${h.motivo}>
      <${q}
        id=${Zo("motivo")}
        value=${g}
        onInput=${A=>{x(A),y(S=>({...S,motivo:void 0}))}}
        maxLength=${co}
        autocomplete="off"
        invalid=${!!h.motivo}
        describedBy=${T("motivo",!0)}
      />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${n}>Guardar cambios<//>
      <${_} variant="secondary" disabled=${n} onClick=${l}>Cancelar<//>
    </div>
  </form>`}function er(){let[e,o]=$(null),[r,t]=$(null),n=Re(null),i=Re(!0);Q(()=>()=>{i.current=!1,n.current?.abort()},[]);let s=async(p,d)=>{let c=new AbortController;n.current=c,t(null),o({sent:0,total:d.size});try{return await M.upload(p,d,(u,f)=>o({sent:u,total:f}),c.signal)}catch(u){i.current&&!c.signal.aborted&&t({error:Le(u),similar:Gt(u)});return}finally{n.current=null,i.current&&o(null)}},l=e!==null&&e.sent>=e.total;return{busy:e!==null,delivered:l,progress:e,failure:r,clear:()=>t(null),abort:()=>{l||n.current?.abort()},send:s}}function go(e,o){return[{value:"",label:o},...(e??[]).map(r=>({value:r.codigo,label:`${r.codigo} · ${r.titulo}`}))]}function Va(e,o){return[{value:"",label:o},...(e??[]).map(r=>({value:r,label:Ge(r)}))]}var hh=["archivo","proyecto","titulo","resumen","version","fecha","revisar_el"];function Qc({initial:e,users:o,draftKey:r,projects:t,modules:n,limits:i,progress:s,failure:l,onProjectChange:p,onSubmit:d,onCancel:c,onAbort:u}){let[f,m]=Te(r&&`${r}:valores`,e),[v,b]=Te(r&&`${r}:titulado`,!1),[g]=$(()=>JSON.stringify(f)!==JSON.stringify(e)),[x,h]=$(null),[y,C]=$({}),E=we(),k=s!==null,K=s!==null&&s.sent>=s.total,D=(S,N)=>{m(F=>({...F,[S]:N,...S==="proyecto"?{modulo:""}:{}})),C(F=>F[S]?{...F,[S]:void 0}:F),S==="proyecto"&&p(N)},O=S=>{h(S),C(N=>({...N,archivo:void 0,titulo:void 0})),S&&!v&&m(N=>({...N,titulo:yi(S.name)}))},T=S=>{if(S.preventDefault(),k)return;let N=cp(f,x,i);C(N);let F=hh.find(oe=>N[oe]);F?E(`documento-${F}`):x&&d(f,x)},H=(S,N=!1)=>[N?`documento-${S}-hint`:"",y[S]?`documento-${S}-error`:""].filter(Boolean).join(" ")||void 0,A=[{value:"",label:f.proyecto?n?"Ninguno: es del proyecto":"Cargando los módulos…":"Elija primero el proyecto"},...(n??[]).map(S=>({value:S.id,label:`${S.codigo_modulo??S.id} · ${S.titulo}`}))];return a`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${T} noValidate>
    ${g&&!x?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">Se recuperó lo que había escrito. Vuelva a elegir el archivo: el navegador no lo conserva.</p>`:null}
    <${Bo}
      id="documento-archivo"
      label="Archivo"
      file=${x}
      onChange=${O}
      accept=${i.formatos.map(S=>`.${S}`).join(",")}
      hint=${`Se guarda tal cual. Hasta ${Math.round(i.maxBytes/(1024*1024))} MB; formatos: ${i.formatos.join(", ")}. Sin macros.`}
      error=${y.archivo}
      disabled=${k}
    />
    <div class="grid gap-4 @min-[34rem]:grid-cols-2">
    <${w} id="documento-proyecto" label="Proyecto" error=${y.proyecto}>
      <${z}
        id="documento-proyecto"
        value=${f.proyecto}
        onChange=${S=>D("proyecto",S)}
        options=${go(t,"Elija un proyecto")}
        invalid=${!!y.proyecto}
        describedBy=${H("proyecto")}
        disabled=${k}
      />
    <//>
    <${w} id="documento-modulo" label="Módulo" hint="Si el documento trata de un módulo, queda en su carpeta doc/; si no, en la del proyecto.">
      <${z}
        id="documento-modulo"
        value=${f.modulo}
        onChange=${S=>D("modulo",S)}
        options=${A}
        describedBy="documento-modulo-hint"
        disabled=${k||!f.proyecto||!n}
      />
    <//>
    </div>
    <${w} id="documento-titulo" label="Título" error=${y.titulo}>
      <${q}
        id="documento-titulo"
        value=${f.titulo}
        onInput=${S=>{b(!0),D("titulo",S)}}
        maxLength=${120}
        autocomplete="off"
        invalid=${!!y.titulo}
        describedBy=${H("titulo")}
        disabled=${k}
      />
    <//>
    <${w} id="documento-resumen" label="Resumen (opcional)" hint="Qué contiene y para qué sirve: lo leen las búsquedas." error=${y.resumen}>
      <${ie}
        id="documento-resumen"
        value=${f.resumen}
        onInput=${S=>D("resumen",S)}
        rows=${4}
        maxLength=${Qo}
        invalid=${!!y.resumen}
        describedBy=${H("resumen",!0)}
        disabled=${k}
      />
    <//>
    <div class="grid gap-4 @min-[34rem]:grid-cols-2">
      <${w} id="documento-version" label="Versión" error=${y.version}>
        <${q}
          id="documento-version"
          value=${f.version}
          onInput=${S=>D("version",S)}
          maxLength=${20}
          autocomplete="off"
          invalid=${!!y.version}
          describedBy=${H("version")}
          disabled=${k}
        />
      <//>
      <${w} id="documento-fecha" label="Fecha del documento (opcional)" error=${y.fecha}>
        <${q}
          id="documento-fecha"
          type="date"
          value=${f.fecha}
          onInput=${S=>D("fecha",S)}
          invalid=${!!y.fecha}
          describedBy=${H("fecha")}
          disabled=${k}
        />
      <//>
    </div>
    <div class="grid gap-4 @min-[34rem]:grid-cols-2">
      <${w} id="documento-clase" label="Clase">
        <${z} id="documento-clase" value=${f.clase??""} onChange=${S=>D("clase",S)} options=${Fa} disabled=${k} />
      <//>
      <${w}
        id="documento-confidencialidad"
        label="Quién puede verlo"
        hint="Todo documento nace interno. Para que lo vea solo el proyecto, proponga restringirlo desde su ficha: lo aprueba un revisor."
      >
        <${z} id="documento-confidencialidad" value="interna" onChange=${()=>{}} options=${za} describedBy="documento-confidencialidad-hint" disabled />
      <//>
      ${o?a`<${w} id="documento-responsable" label="Quién lo mantiene al día">
              <${z}
                id="documento-responsable"
                value=${f.responsable??""}
                onChange=${S=>D("responsable",S)}
                options=${fr(o,"Sin definir")}
                disabled=${k}
              />
            <//>`:null}
      <${w} id="documento-revisar_el" label="Revisar de nuevo el (opcional)" hint="Ese día aparece en Inicio y en Salud para revisarlo." error=${y.revisar_el}>
        <${q}
          id="documento-revisar_el"
          type="date"
          value=${f.revisar_el??""}
          onInput=${S=>D("revisar_el",S)}
          invalid=${!!y.revisar_el}
          describedBy=${H("revisar_el",!0)}
          disabled=${k}
        />
      <//>
    </div>
    <${Jo} id="documento-progreso" progress=${s} failure=${l} />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${k}>Registrar documento<//>
      <${_} variant="secondary" disabled=${K} onClick=${k?u:c}>${k?"Cancelar el envío":"Cancelar"}<//>
    </div>
  </form>`}var We=/^[A-Z0-9]{2,8}$/,_h=/^[A-Z0-9]{2,8}$/,yh=/^[a-z0-9]+(-[a-z0-9]+)*$/,xh=/^[a-z0-9-]+$/,Xc=/^\S{1,120}$/,Jc="La rama se escribe sin espacios, como master o development.";function Ha(e){return e.split(`
`).map(o=>o.trim()).filter(Boolean)}function Zc(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,50).replace(/-+$/g,"")||"sin-titulo"}function eu(){return{codigo:"",nombre:"",descripcion:"",slug:"",tecnologias:"",repositorios:"",rama_principal:"",familia:"",responsable:"",area:"",criticidad:"",etapa:"activo",en_uso_desde:""}}function ou(e){let o={};We.test(e.codigo.trim().toUpperCase())||(o.codigo="Use de 2 a 8 letras sin tilde o números, como ERP.");let r=e.nombre.trim();(r.length<3||r.length>113)&&(o.nombre="Escriba entre 3 y 113 caracteres.");let t=e.descripcion.trim();(t.length<10||t.length>2e3)&&(o.descripcion="Escriba entre 10 y 2000 caracteres.");let n=e.slug.trim();n&&(!yh.test(n)||n.length>60)&&(o.slug="Use minúsculas sin tilde, números y guiones, hasta 60 caracteres.");let i=e.familia.trim();i&&(!xh.test(i)||i.length>60)&&(o.familia="Use minúsculas sin tilde, números y guiones, hasta 60 caracteres.");let s=Ha(e.tecnologias);(s.length>30||s.some(d=>d.length>60))&&(o.tecnologias="Hasta 30, una por línea, de hasta 60 caracteres.");let l=Ha(e.repositorios);(l.length>30||l.some(d=>d.length>300||/\s/.test(d)))&&(o.repositorios="Hasta 30 direcciones, una por línea y sin espacios.");let p=e.rama_principal.trim();return p&&!Xc.test(p)&&(o.rama_principal=Jc),o}function ru(e){let o=e.slug.trim(),r=e.familia.trim(),t=e.rama_principal.trim();return{codigo:e.codigo.trim().toUpperCase(),nombre:e.nombre.trim(),descripcion:e.descripcion.trim(),...o?{slug:o}:{},tecnologias:Ha(e.tecnologias),repositorios:Ha(e.repositorios),...t?{rama_principal:t}:{},...r?{familia:r}:{},...Object.fromEntries(["responsable","area","criticidad","etapa","en_uso_desde"].flatMap(n=>e[n]&&!(n==="etapa"&&e[n]==="activo")?[[n,e[n]]]:[]))}}function tu(){return{codigo:"",titulo:"",descripcion:"",repositorio:"",rama_principal:""}}function au(e,o=204800,r=[]){let t={};_h.test(e.codigo.trim().toUpperCase())||(t.codigo="Use de 2 a 8 letras sin tilde o números, como CXC.");let n=e.titulo.trim();(n.length<3||n.length>120)&&(t.titulo="Escriba entre 3 y 120 caracteres."),new TextEncoder().encode(e.descripcion.trim()).length>o&&(t.descripcion=`La descripción supera los ${Math.floor(o/1024)} KB que admite una sección: acórtela.`),e.repositorio&&!r.includes(e.repositorio)&&(t.repositorio="Elija uno de los repositorios del proyecto.");let i=e.rama_principal.trim();return i&&!Xc.test(i)&&(t.rama_principal=Jc),t}function nu(e){let o=e.descripcion.trim(),r=e.rama_principal.trim();return{codigo:e.codigo.trim().toUpperCase(),titulo:e.titulo.trim(),...o?{descripcion:o}:{},...e.repositorio?{repositorio:e.repositorio}:{},...r?{rama_principal:r}:{}}}var wh=[{key:"todos",label:"Todos"},{key:"pendientes",label:"Con pendientes"},{key:"al-dia",label:"Al día"}];function Ir(e){return e.pendientes_de_verificacion??0}function iu(e){return{proyectos:e.length,modulos:e.reduce((o,r)=>o+(r.modulos??0),0),documentos:e.reduce((o,r)=>o+(r.documentos??0),0),pendientes:e.reduce((o,r)=>o+Ir(r),0)}}function su(e,o){return o==="pendientes"?Ir(e)>0:o==="al-dia"?Ir(e)===0:!0}function lu(e){return wh.map(o=>({...o,count:e.filter(r=>su(r,o.key)).length}))}function Oo(e){return e.replace(/^[a-z][a-z0-9+.-]*:\/\/[^/]+\//i,"").replace(/^[^@/\s]+@[^:/\s]+:/,"").replace(/\.git$/i,"").replace(/\/+$/,"")||e}function Ga(e){return[...new Set(e.flatMap(o=>o.familia?[o.familia]:[]))].sort()}function du(e){let[o,...r]=e.repositorios??[];return o?`${e.codigo} · ${Oo(o)}${r.length?` y ${r.length} más`:""}`:e.codigo}function Yc(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase()}function pu(e,{tab:o,text:r,familia:t="",area:n="",criticidad:i=""}){let s=Yc(r.trim());return e.filter(l=>su(l,o)&&(!t||l.familia===t)&&(!n||l.area===n)&&(!i||l.criticidad===i)&&(!s||Yc(`${l.titulo} ${l.codigo} ${l.familia??""}`).includes(s)))}var cu="documento-nuevo",mt="El archivo se está enviando: si sale ahora, el envío se cancela. ¿Salir de todos modos?",ft="El servidor ya recibió el archivo y lo está guardando: si sale ahora, no verá el resultado (revíselo después en Documentos). ¿Salir de todos modos?";function uu({params:e}){let o=We.test(e.proyecto??"")?e.proyecto??"":"",r=o&&Ve.test(e.modulo??"")?e.modulo??"":"",[t,n]=Te(`${cu}:proyecto`,o),i=I("/projects"),s=I("/config"),l=ye(),p=I(le(l?.user.role??"","admin")?"/users":null),d=I(We.test(t)?`/projects/${t}/modules`:null),c=er(),u=oo(c.busy,c.delivered?ft:mt),f=async(g,x)=>{let h=await c.send(mp(g,x.name),x);h&&(u(),V({kind:"ok",title:"Documento registrado",detail:`${h.id}, commit ${ue(h.commit)}`}),Ie(`/documentos/${h.id}`))},m=()=>{c.abort(),V({kind:"ok",title:"Envío cancelado",detail:"El documento no se registró."})},v=a`<${G} label="Preparando el formulario" />`,b=i.error??s.error;return b?v=a`<${L}
      ...${b}
      onRetry=${()=>{i.reload(),s.reload()}}
    />`:i.data&&s.data&&(v=a`<${Qc}
      initial=${pp(o,r)}
      users=${p.data}
      draftKey=${cu}
      projects=${i.data}
      modules=${t&&!d.loading?d.data:void 0}
      limits=${{formatos:s.data.formatos,maxBytes:s.data.limites.maxDocumentBytes}}
      progress=${c.progress}
      failure=${c.failure}
      onProjectChange=${n}
      onSubmit=${f}
      onCancel=${()=>Ie("/documentos")}
      onAbort=${m}
    />`),a`<${ee} title="Registrar documento">
    ${d.error?a`<${L} ...${d.error} onRetry=${d.reload} />`:null}
    ${v}
  <//>`}function mu({params:e}){let o=e.id??"",r=Ve.test(o),t=ye(),n=le(t?.user.role??"","admin"),i=I(r?`/documents/${o}`:null),[s,l]=$("view"),p=I(r&&s==="view"?`/documents/${o}/versions`:null),d=I(s==="version"?"/config":null),c=er(),u=oo(c.busy,c.delivered?ft:mt),f=we(),[m,v]=$(void 0),[b,g]=$(null),[x,h]=$(""),[y,C]=$(""),E=i.data,k=E?.frontmatter.tipo==="documento",K=j=>{c.clear(),l(j),f(eo)},D=()=>{i.reload(),p.reload()},O=ae(async j=>{v(j?.commit??"vigente");try{let W=await M.download(gp(o,j?.commit));cr(W.blob,pt(W.disposition)),W.integro||V({kind:"error",title:"El archivo no coincide con el registrado",detail:"Su huella SHA-256 ya no es la que se guardó al subirlo: se cambió fuera del panel. Revíselo en Salud."})}finally{v(void 0)}}),T=async(j,W)=>{let se=await c.send(fp(o,j,W.name),W);se&&(u(),V({kind:"ok",title:`Versión ${se.version} subida`,detail:`Commit ${ue(se.commit)}`}),i.reload(),K("view"))},H=()=>{c.abort(),V({kind:"ok",title:"Envío cancelado",detail:"El documento sigue con la versión que tenía."})},A=ae(async j=>{if(!E)return;let W=await M.post(`/entries/${o}/restore`,{commit:j.commit,expected_version:E.version,motivo:x.trim()});V({kind:"ok",title:`Volvió a la versión ${j.version}`,detail:`Con su archivo, ${j.archivo}; commit ${ue(W.commit)}.`}),D()}),S=j=>{h(""),C(""),g(j)},N=async()=>{if(!b)return;let j=x.trim();if(j.length<5||j.length>co){C(`Explique el motivo en 5 a ${co} caracteres: queda en el historial.`),f("documento-restaurar-motivo");return}await A.run(b),g(null)};if(!r)return a`<${ee} title="Documento">
      <${Pe} title="No existe ese documento.">${n?a`<${Y} to="/documentos">Volver a Documentos<//>`:null}<//>
    <//>`;let F=i.loading&&!E?a`<${G} label="Cargando el documento" />`:null;E&&!k?F=a`<${Pe} title=${`${o} no es un documento.`}><${Y} to=${`/entradas/${o}`}>Abrir la entrada<//><//>`:E&&s==="version"?F=d.error?a`<${L} ...${d.error} onRetry=${d.reload} />`:d.data?a`<${Hc}
            current=${E.frontmatter.version}
            limits=${{formatos:d.data.formatos,maxBytes:d.data.limites.maxDocumentBytes}}
            progress=${c.progress}
            failure=${c.failure}
            onSubmit=${T}
            onCancel=${()=>K("view")}
            onAbort=${H}
          />`:a`<${G} label="Preparando el formulario" />`:E&&(F=a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota"><code>${E.id}</code></p>
      <${Uc} entry=${E} />
      <section class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="documento-versiones">
        <${P} level=${2} id="documento-versiones">Versiones<//>
        ${p.error?a`<${L} ...${p.error} onRetry=${p.reload} />`:null}
        ${p.data?a`<${Gc}
                versions=${p.data.versiones}
                downloading=${O.busy?m:void 0}
                onDownload=${O.run}
                onRestore=${n?S:void 0}
              />`:p.loading?a`<${G} label="Cargando las versiones" />`:null}
      </section>`);let oe=E&&k&&s==="view"?a`<${_} busy=${O.busy&&m==="vigente"} onClick=${()=>O.run(void 0)}>Descargar<//>
          ${n?a`<${_} variant="secondary" onClick=${()=>K("version")}>Nueva versión<//>
                  <${Y} to=${`/entradas/${o}`} variant="secondary">Editar la ficha<//>`:null}`:null,fe=E?String(E.frontmatter.titulo??o):o;return a`<${ee} title=${s==="version"?`Nueva versión de ${fe}`:fe} actions=${oe}>
    ${i.error?a`<${L} ...${i.error} onRetry=${i.reload} />`:null}
    ${F}
    <${ke}
      id="documento-restaurar"
      open=${b!==null}
      title="¿Volver a esta versión?"
      description=${b?`El documento vuelve a la versión ${b.version} (${Z(b.fecha)}) con su archivo, ${b.archivo}. Es un cambio nuevo: el historial conserva todo.`:""}
      confirmLabel="Restaurar"
      busy=${A.busy}
      onConfirm=${N}
      onCancel=${()=>g(null)}
    >
      <${w} id="documento-restaurar-motivo" label="Motivo" error=${y}>
        <${ie}
          id="documento-restaurar-motivo"
          value=${x}
          onInput=${j=>{h(j),C("")}}
          rows=${3}
          maxLength=${co}
          invalid=${!!y}
          describedBy=${y?"documento-restaurar-motivo-error":void 0}
          required
        />
      <//>
    <//>
  <//>`}function Do(e,o,r,t){Q(()=>{if(e===void 0)return;let n=vp(o,r,e);n!==o&&t(n)},[e,o])}var Ka=new Map;function Co(e,o,r){let[t,n]=$(()=>{let s=Ka.has(e)?Ka.get(e):o;if(!r)return s;let l=r(s);return Ka.set(e,l),l});return[t,s=>{Ka.set(e,s),n(s)}]}var Wa=50,gu=200,fu={proyecto:"",modulo:"",q:"",orden:""},bu=["proyecto","modulo","q","orden"],kh=[{value:"",label:"Lo más reciente primero"},{value:"antiguo",label:"Lo más antiguo primero"}];function Eh(e,o){let r=new URLSearchParams({limit:String(Wa),orden:e.orden==="antiguo"?"antiguo":"reciente"});return o&&r.set("cursor",String(o)),e.proyecto&&r.set("project",e.proyecto),e.modulo&&r.set("modulo",e.modulo),e.q.trim()&&r.set("q",e.q.trim()),`/documents?${r}`}function Sh(e){let o=We.test(e.proyecto??"")?e.proyecto??"":"",r={proyecto:o,modulo:o&&Ve.test(e.modulo??"")?e.modulo??"":"",q:(e.q??"").trim().slice(0,gu),orden:e.orden==="antiguo"?"antiguo":""};return bu.some(t=>r[t])?r:void 0}function Ch(e){let o={};for(let r of bu)e[r]&&(o[r]=e[r]);return o}function $u({params:e={}}){let[o,r]=Co("documentos",{filters:fu,offset:0},b=>{let g=Sh(e);return g?{filters:g,offset:0}:b}),{filters:t}=o,[n,i]=$(t.q),s=I("/projects"),l=I(We.test(t.proyecto)?`/projects/${t.proyecto}/modules`:null),p=I(Eh(t,o.offset));Do(p.data?.total,o.offset,Wa,b=>r({filters:t,offset:b}));let d=b=>{r({filters:b,offset:0}),Wt("/documentos",Ch(b))},c=b=>{b.preventDefault(),d({...t,q:n.trim()})},u=()=>{i(""),d(fu)},f=t.proyecto&&!l.loading?l.data??[]:[],m=[{value:"",label:t.proyecto?l.loading?"Cargando los módulos…":"Todos":"Elija un proyecto"},...f.map(b=>({value:b.id,label:`${b.codigo_modulo??b.id} · ${b.titulo}`}))],v=a`<${Y} to=${Lo("/documentos/nuevo",{proyecto:t.proyecto,modulo:t.modulo})} variant="primary">Registrar documento<//>`;return a`<${ee}
    help=${Fe("/documentos")} title="Documentos" actions=${v}>
    <form class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="search" aria-label="Buscar documentos" onSubmit=${c}>
      <${w} id="documentos-q" label="Buscar" hint="Palabras del título, del nombre del archivo o del resumen.">
        <${q}
          id="documentos-q"
          type="search"
          value=${n}
          onInput=${i}
          placeholder="manual de cobranza"
          maxLength=${gu}
          autocomplete="off"
          describedBy="documentos-q-hint"
        />
      <//>
      <${w} id="documentos-proyecto" label="Proyecto">
        <${z}
          id="documentos-proyecto"
          value=${t.proyecto}
          onChange=${b=>d({...t,proyecto:b,modulo:""})}
          options=${go(s.data,"Todos")}
        />
      <//>
      <${w} id="documentos-modulo" label="Módulo">
        <${z}
          id="documentos-modulo"
          value=${t.modulo}
          onChange=${b=>d({...t,modulo:b})}
          options=${m}
          disabled=${!t.proyecto||l.loading}
        />
      <//>
      <${w} id="documentos-orden" label="Orden" wide>
        <${z} id="documentos-orden" value=${t.orden} onChange=${b=>d({...t,orden:b})} options=${kh} />
      <//>
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${_} type="submit">Buscar<//>
        <${_} variant="secondary" disabled=${!Object.values(t).some(Boolean)&&!n} onClick=${u}>Quitar los filtros<//>
      </div>
    </form>
    ${s.error?a`<${L} ...${s.error} onRetry=${s.reload} />`:null}
    ${l.error?a`<${L} ...${l.error} onRetry=${l.reload} />`:null}
    ${p.error?a`<${L} ...${p.error} onRetry=${p.reload} />`:null}
    ${p.data?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${X(p.data.total,"documento","documentos")}</p>
            <${Ua} documents=${p.data.documentos} />
            ${p.data.total>Wa?a`<${po}
                    offset=${o.offset}
                    limit=${Wa}
                    total=${p.data.total}
                    busy=${p.loading}
                    onChange=${b=>r({filters:t,offset:b})}
                  />`:null}`:p.loading?a`<${G} label="Cargando los documentos" />`:null}
  <//>`}var Th={verificada:{tone:"ok",label:"Verificada"},"sin-verificar":{tone:"warn",label:"Sin verificar"},devuelta:{tone:"danger",label:"Devuelta"},catalogo:{tone:"info",label:"Catálogo"},referencia:{tone:"neutral",label:"Referencia"}};function vu({value:e}){let o=typeof e=="string"?Th[e]:void 0;return o?a`<${J} tone=${o.tone} dot>${o.label}<//>`:typeof e=="string"&&e?e:"—"}var Ah=[{key:"entrada",label:"Entrada",render:e=>a`<${Ke} mark=${a`<${Eo} type=${e.tipo} />`} to=${`/entradas/${e.id}`} title=${e.titulo} id=${e.id} detail=${e.fragmento} />`},{key:"tipo",label:"Tipo",nowrap:!0,render:e=>Ge(e.tipo)},{key:"proyecto",label:"Proyecto",nowrap:!0,render:e=>e.proyecto??"—"},{key:"estado",label:"Estado",nowrap:!0,render:e=>a`<${xo} value=${e.estado} />`},{key:"verificacion",label:"Verificación",nowrap:!0,render:e=>a`<${So} value=${e.verificacion} />`},{key:"actualizado",label:"Actualizada",nowrap:!0,render:e=>he(e.actualizado)}],Rh={key:"confianza",label:"Confianza",nowrap:!0,render:e=>a`<${vu} value=${e.confianza} />`};function gt({entries:e,caption:o="Entradas",empty:r="No hay entradas con esos filtros.",verification:t=!0,confidence:n=!1,action:i}){let s=Ah.filter(l=>t||l.key!=="verificacion").map(l=>n&&l.key==="verificacion"?Rh:l);return i&&s.push({key:"accion",label:i.label,nowrap:!0,render:i.render}),a`<${de} caption=${o} columns=${s} rows=${e} rowKey=${l=>l.id} empty=${r} />`}var Lh="Cargando las entradas…";function Ph(e,o,r){return r?o<=e?X(e,"resultado","resultados"):`${e?`${X(e,"resultado","resultados")} con todas las palabras y`:"Ningún resultado con todas las palabras;"} ${o-e} con la mayoría de ellas`:X(e,"entrada","entradas")}function hu({data:e,loading:o,searching:r,offset:t,limit:n,onPage:i}){if(!e)return o?a`<${G} label="Cargando las entradas" />`:null;let s=e.results??e.entries??[],l=Ph(e.total,s.length,r);return a`<div class="group/results group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-busy=${o?"true":void 0}>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${o?Lh:l}</p>
    <${gt} entries=${s} confidence=${r} />
    ${e.total>n?a`<${po} offset=${t} limit=${n} total=${e.total} busy=${o} onChange=${i} />`:null}
  </div>`}var _u={value:"*",label:"Todos, también las tablas"},Br={q:"",proyecto:"",familia:"",tipo:"",excluir:"",modulo:"",estado:"",etiqueta:"",desde:"",orden:"",verificacion:"",autor:""},yu=["vigente","borrador","obsoleto","archivado","reportado","en-analisis","resuelto","descartado","propuesta","aceptada","reemplazada","rechazada"],xu=[{value:"",label:"Actualizadas primero"},{value:"creado",label:"Creadas primero"},{value:"titulo",label:"Por título"}],Qa=[{value:"fix,funcionalidad,opcion-nueva",label:"Cambios (fix, funcionalidad y opción nueva)"},{value:"fix,funcionalidad,decision,conocimiento,opcion-nueva,arquitectura",label:"Conocimiento (todos sus tipos)"},{value:"proyecto,modulo,opcion,documento",label:"Catálogo (proyecto, módulo, opción y documento)"}],wu=/^\d{4}-\d{2}-\d{2}$/,ku=Object.keys(Br);function Eu(e,o,r=[]){let t={...Br,...e},n=new URLSearchParams({limit:String(50)});o&&n.set("cursor",String(o)),t.proyecto&&n.set("project",t.proyecto),t.familia&&n.set("familia",t.familia);let i=t.tipo.split(",");t.tipo?t.tipo!=="*"&&n.set("tipo",t.excluir&&r.length?r.filter(l=>!i.includes(l)).join(","):t.tipo):n.set("excluir_tipo","tabla"),t.modulo&&n.set("modulo",t.modulo),t.estado&&n.set("estado",t.estado),t.etiqueta.trim()&&n.set("tags",t.etiqueta.trim());let s=t.q.trim();return s?(n.set("q",s),`/entries/search?${n}`):(t.verificacion&&n.set("verificacion",t.verificacion),t.autor.trim()&&n.set("autor",t.autor.trim()),wu.test(t.desde)&&n.set("actualizado_desde",t.desde),t.orden&&n.set("orden",t.orden),`/entries?${n}`)}function Su(e){let o={};for(let r of ku)e[r]&&(o[r]=e[r]);return o}function Cu(e){let o=ku.filter(r=>typeof e[r]=="string"&&e[r]!=="");if(o.length)return{...Br,...Object.fromEntries(o.map(r=>[r,e[r]]))}}function Tu(e){return e.desde&&!wu.test(e.desde)?{desde:"Escriba la fecha como AAAA-MM-DD."}:{}}function Au(e){return!!(e.modulo||e.excluir||e.familia||e.autor||e.verificacion||e.etiqueta||e.desde||e.orden)}var Dh=[{value:"",label:"Todas"},{value:"pendiente",label:"Pendientes (como la cola)"},{value:"verificado",label:"Verificadas"},{value:"devuelta",label:"Devueltas a su autor"},{value:"no-verificable",label:"No verificables"}],Ih=[{value:"",label:"Todos"},...yu.map(e=>({value:e,label:e}))];function Bh(e){return Object.values(e).some(Boolean)}var Pu="Escriba al menos 2 caracteres, o deje el campo vacío para ver la lista.";function Oh(e,o,r={}){let t=o?.trim()??"",n=Cu({...r,q:t.length>=2?t:""});return n?{filters:n,offset:0}:e}function Du({params:e={}}){let[o,r]=Co("entradas",{filters:Br,offset:0},k=>Oh(k,e.q,e)),t=(e.q?.trim()??"").length===1,[n,i]=$({q:t?e.q?.trim()??"":o.filters.q,autor:o.filters.autor,etiqueta:o.filters.etiqueta,desde:o.filters.desde}),[s,l]=$(t?{q:Pu}:{}),p=I("/projects"),d=I("/config"),{filters:c}=o,u=I(c.proyecto?`/projects/${c.proyecto}/modules`:null),f=I(Eu(c,o.offset,d.data?.tipos??[]));Do(f.data?.total,o.offset,50,k=>r({filters:c,offset:k}));let m=k=>{r({filters:k,offset:0}),Wt("/entradas",Su(k))},v=(k,K)=>{i({...n,[k]:K}),l({...s,[k]:""})},b=k=>{k.preventDefault();let K={...c,q:n.q.trim(),autor:n.autor.trim(),etiqueta:n.etiqueta.trim(),desde:n.desde.trim()},D={...Tu(K),...K.q.length===1?{q:Pu}:{}};l(D),!Object.values(D).some(Boolean)&&(m(K),f.reload())},g=()=>{i({q:"",autor:"",etiqueta:"",desde:""}),l({}),m(Br)},x=Ga(p.data??[]),h=c.q!=="",y=[{value:"",label:c.proyecto?"Todos":"Elija un proyecto"},...(u.data??[]).map(k=>({value:k.id,label:`${k.codigo_modulo??k.id} · ${k.titulo}`}))],C=a`<${Y} to="/entradas/eliminadas" variant="secondary">Eliminadas<//>
    <${Y} to=${Lo("/entradas/nueva",{proyecto:c.proyecto})} variant="primary">Nueva entrada<//>`,E=(k,K=!1)=>[s[k]?`entradas-${k}-error`:"",K?"entradas-nota":""].filter(Boolean).join(" ")||void 0;return a`<${ee}
    help=${Fe("/entradas")} title="Entradas" actions=${C}>
    <form class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="search" aria-label="Buscar entradas" onSubmit=${b}>
      <${w} id="entradas-q" label="Buscar" error=${s.q} wide>
        <${q}
          id="entradas-q"
          type="search"
          value=${n.q}
          onInput=${k=>v("q",k)}
          placeholder="cobro duplicado"
          maxLength=${500}
          autocomplete="off"
          invalid=${!!s.q}
          describedBy=${E("q",!0)}
        />
      <//>
      <${w} id="entradas-proyecto" label="Proyecto">
        <${z}
          id="entradas-proyecto"
          value=${c.proyecto}
          onChange=${k=>m({...c,proyecto:k,familia:"",modulo:""})}
          options=${go(p.data,"Todos")}
        />
      <//>
      <${w} id="entradas-tipo" label="Tipo" wide>
        <${z}
          id="entradas-tipo"
          value=${c.tipo}
          onChange=${k=>m({...c,tipo:k,excluir:k&&k!=="*"?c.excluir:""})}
          options=${[...Va(d.data?.tipos,"Todos menos las tablas del mapa"),_u,...Qa]}
        />
      <//>
      <${w} id="entradas-estado" label="Estado">
        <${z} id="entradas-estado" value=${c.estado} onChange=${k=>m({...c,estado:k})} options=${Ih} />
      <//>
      <div class="flex flex-wrap items-center gap-x-4 gap-y-3 [grid-column:1_/_-1]">
      <details class="open:basis-full [&>div]:grid [&>div]:items-start [&>div]:gap-3 [&>summary]:w-fit [&>div]:mt-3 [&>summary]:text-nota [&>summary]:font-medium [&>summary]:text-accion [&>div]:animate-cae [&>div]:[grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))]" open=${Au(c)}>
        <summary>Más filtros: módulo, familia, autor, verificación, etiqueta, fecha y orden</summary>
        <div>
          <${w} id="entradas-modulo" label="Módulo">
            <${z}
              id="entradas-modulo"
              value=${c.modulo}
              onChange=${k=>m({...c,modulo:k})}
              options=${y}
              disabled=${!c.proyecto}
            />
          <//>
          <div class="flex items-center min-h-8.5 self-end">
            <${Me}
              id="entradas-excluir"
              checked=${c.excluir==="1"}
              disabled=${!c.tipo||c.tipo==="*"}
              onChange=${k=>m({...c,excluir:k?"1":""})}
              label="Todos menos el tipo elegido"
            />
          </div>
          ${x.length?a`<${w} id="entradas-familia" label="Familia" hint="Todos los proyectos de la familia, como los forks de un mismo producto.">
                  <${z}
                    id="entradas-familia"
                    value=${c.familia??""}
                    onChange=${k=>m({...c,familia:k,proyecto:"",modulo:""})}
                    options=${[{value:"",label:"Todas"},...x.map(k=>({value:k,label:k}))]}
                    describedBy="entradas-familia-hint"
                  />
                <//>`:null}
          <${w} id="entradas-autor" label="Autor">
            <${q}
              id="entradas-autor"
              value=${h?"":n.autor}
              onInput=${k=>v("autor",k)}
              placeholder="Su usuario, como jojeda"
              maxLength=${100}
              autocomplete="off"
              describedBy="entradas-nota"
              disabled=${h}
            />
          <//>
          <${w} id="entradas-verificacion" label="Verificación">
            <${z}
              id="entradas-verificacion"
              value=${h?"":c.verificacion}
              onChange=${k=>m({...c,verificacion:k})}
              options=${Dh}
              describedBy="entradas-nota"
              disabled=${h}
            />
          <//>
          <${w} id="entradas-etiqueta" label="Etiqueta" error=${s.etiqueta}>
            <${q}
              id="entradas-etiqueta"
              value=${n.etiqueta}
              onInput=${k=>v("etiqueta",k)}
              placeholder="cobranza"
              maxLength=${60}
              autocomplete="off"
            />
          <//>
          <${w} id="entradas-desde" label="Actualizadas desde" error=${s.desde}>
            <${q}
              id="entradas-desde"
              value=${n.desde}
              onInput=${k=>v("desde",k)}
              placeholder="AAAA-MM-DD"
              maxLength=${10}
              autocomplete="off"
              invalid=${!!s.desde}
              describedBy=${E("desde",!0)}
              disabled=${h}
            />
          <//>
          <${w} id="entradas-orden" label="Orden">
            <${z}
              id="entradas-orden"
              value=${h?"":c.orden}
              onChange=${k=>m({...c,orden:k})}
              options=${xu}
              describedBy="entradas-nota"
              disabled=${h}
            />
          <//>
        </div>
      </details>
      <details class="open:basis-full text-nota text-suave [&_ol]:grid [&_ol]:gap-1 [&>summary]:w-fit [&_ol]:max-w-3xl [&_p]:mt-1.5 [&_ol]:mt-1.5 [&_ol]:pl-5 [&_ol]:list-decimal group-[:not([data-portada])]/page-header:[&>summary]:text-accion-2 group-[&]/page-header-portada:text-white group-[&]/page-header-portada:[&>summary]:text-white [&>summary]:font-medium [&>summary]:text-accion [&_p]:[max-width:72ch] [&_ol]:animate-cae">
        <summary>Cómo se ordena la lista</summary>
        <p id="entradas-nota" class="text-nota">
          Con texto, primero van las entradas que tienen todas las palabras, por relevancia y confianza: lo verificado sube; lo devuelto, el catálogo y las tablas sin descripción bajan. La búsqueda no filtra por autor, verificación ni fecha, ni cambia de orden. Sin texto, el orden es el elegido. «Pendientes» cuenta lo mismo que la cola de verificación. Los filtros se recuerdan mientras esta pestaña del navegador siga abierta.
        </p>
      </details>
      <span class="flex flex-wrap items-center gap-2 ml-auto">
        <${_} type="submit">Buscar<//>
        <${_} variant="secondary" disabled=${!Bh(c)&&!n.q&&!n.autor&&!n.etiqueta&&!n.desde} onClick=${g}>Quitar los filtros<//>
      </span>
      </div>
    </form>
    ${p.error?a`<${L} ...${p.error} onRetry=${p.reload} />`:null}
    ${d.error?a`<${L} ...${d.error} onRetry=${d.reload} />`:null}
    ${f.error?a`<${L} ...${f.error} onRetry=${f.reload} />`:null}
    <${hu}
      data=${f.data}
      loading=${f.loading}
      searching=${h}
      offset=${o.offset}
      limit=${50}
      onPage=${k=>r({filters:c,offset:k})}
    />
  <//>`}function Iu({rows:e,onRestore:o}){let r=[{key:"entrada",label:"Entrada",render:t=>a`<strong>${t.titulo}</strong><br /><code>${t.id}</code>`},{key:"tipo",label:"Tipo",nowrap:!0,render:t=>Ge(t.tipo)},{key:"eliminada",label:"Eliminada",nowrap:!0,render:t=>a`${Z(t.eliminada_en)}<br /><span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${t.eliminada_por}</span>`},{key:"motivo",label:"Motivo",render:t=>a`${t.motivo??"—"}${t.propuesta?a`<br /><${Y} to=${`/propuestas/${t.propuesta}`}>${t.propuesta}<//>`:null}`},...o?[{key:"accion",label:"Acción",nowrap:!0,render:t=>a`<${_} variant="secondary" size="sm" onClick=${()=>o(t)}>Restaurar<//>`}]:[]];return a`<${de}
    caption="Entradas eliminadas"
    columns=${r}
    rows=${e}
    rowKey=${t=>t.id}
    empty="No hay entradas eliminadas en estas páginas."
  />`}var qh=20,Oi=500;function Bu({params:e={}}){let o=ye(),r=le(o?.user.role??"","admin"),[t,n]=$(e.proyecto??""),[i,s]=$({key:"",rows:[],next:void 0}),[l,p]=$(null),[d,c]=$(""),[u,f]=$(""),m=we(),v=I("/projects"),b=`/entries/deleted?${new URLSearchParams({limit:String(qh),...t?{project:t}:{}})}`,g=I(b),x=`${b}@${g.data?.results[0]?.commit??""}`,h=i.key===x?i:{key:x,rows:[],next:g.data?.next_cursor},y=ae(async()=>{if(!h.next)return;let D=await M.get(`${b}&cursor=${h.next}`);s({key:x,rows:[...h.rows,...D.results],next:D.next_cursor})}),C=ae(async D=>{let O=await M.post(`/entries/${D.id}/restore`,{motivo:d.trim()});V({kind:"ok",title:`${D.id} restaurada`,detail:`Commit ${ue(O.commit??"")}`}),s({key:"",rows:[],next:void 0}),g.reload()}),E=D=>{c(""),f(""),p(D)},k=async()=>{if(!l)return;let D=d.trim();if(D.length<5||D.length>Oi){f(`Explique el motivo en 5 a ${Oi} caracteres: queda en el historial.`),m("eliminada-motivo");return}await C.run(l),p(null)},K=g.data?[...g.data.results,...h.rows]:[];return a`<${ee} title="Entradas eliminadas">
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Lo que se eliminó de la base, de lo más reciente a lo más antiguo, con quién lo eliminó, cuándo y el motivo de la propuesta que lo hizo. ${r?"Restaurar devuelve la entrada como estaba antes de eliminarse; un documento vuelve con su archivo.":"Restaurar lo hace el administrador."}
    </p>
    <div class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${w} id="eliminadas-proyecto" label="Proyecto">
        <${z} id="eliminadas-proyecto" value=${t} onChange=${n} options=${go(v.data,"Todos")} />
      <//>
    </div>
    ${g.error?a`<${L} ...${g.error} onRetry=${g.reload} />`:null}
    ${g.data?a`<${Iu} rows=${K} onRestore=${r?E:void 0} />`:g.loading?a`<${G} label="Cargando lo eliminado" />`:null}
    ${h.next?a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} variant="secondary" busy=${y.busy} onClick=${()=>y.run()}>Ver más<//></div>`:null}
    <${ke}
      id="restaurar-eliminada"
      open=${l!==null}
      title=${l?`¿Restaurar ${l.id}?`:""}
      description="Vuelve como estaba antes de eliminarse, en su lugar de siempre. Es un cambio nuevo: el historial conserva todo."
      confirmLabel="Restaurar"
      busy=${C.busy}
      onConfirm=${k}
      onCancel=${()=>p(null)}
    >
      <${w} id="eliminada-motivo" label="Motivo" error=${u}>
        <${ie}
          id="eliminada-motivo"
          value=${d}
          onInput=${D=>{c(D),f("")}}
          rows=${3}
          maxLength=${Oi}
          invalid=${!!u}
          describedBy=${u?"eliminada-motivo-error":void 0}
          required
        />
      <//>
    <//>
  <//>`}var Ou=5,Ya=120,qu=30,Mu={fix:"estado_cambio",funcionalidad:"estado_cambio",decision:"estado_decision"},Or={estado_cambio:["reportado","en-analisis","resuelto","descartado"],estado_decision:["propuesta","aceptada","reemplazada","rechazada"]},Mh={repositorio:"Escriba la URL del repositorio: un cambio resuelto lleva su evidencia.",rama:"Escriba la rama en la que está el commit.",commits:"Escriba al menos un commit, uno por línea; sin un commit subido, el estado real es en-analisis."},Fu=["fix","funcionalidad","opcion-nueva"],Nh={conocimiento:{subtipo:"hallazgo"}};function zu(e){return e.filter(o=>o!=="modulo")}function Xa(e){return{modulo:e==="opcion"?"required":e==="opcion-nueva"?"none":"optional",...Mu[e]?{estado:Mu[e]}:{},afecta:Fu.includes(e),opcion:e==="opcion-nueva"}}function $t(e){return ta(e,{confidencialidad:"interna",...Nh[e]??{}}).filter(o=>!di.includes(o.name))}function qi(e,o,r=""){return{proyecto:e,tipo:o,titulo:"",modulo:r,opcion:"",estado:"",afecta:Fu.includes(o)?r:"",relacionados:"",campos:Object.fromEntries($t(o).map(t=>[t.name,aa(t)])),secciones:{},allow_similar:!1,parecida:"",distinta_porque:""}}function Uu(e,o){let r=qi(e.proyecto,o);return{...e,tipo:o,estado:r.estado,campos:r.campos}}function bt(e){return e.split(`
`).map(o=>o.trim()).filter(Boolean)}function Nu(e){if(e.length>qu)return`Escriba hasta ${qu} IDs.`;let o=e.find(r=>!Ve.test(r));return o?`«${o}» no es el ID de una entrada: escriba uno por línea, como MOD-ERP-CXC.`:void 0}function Vu(e,{types:o,sections:r,maxBodyBytes:t,similar:n=[]}){let i={},s=Xa(e.tipo);We.test(e.proyecto)||(i.proyecto="Elija el proyecto."),o.includes(e.tipo)||(i.tipo="Elija el tipo de entrada.");let l=e.titulo.trim();(l.length<Ou||l.length>Ya)&&(i.titulo=`Escriba un título de ${Ou} a ${Ya} caracteres.`),s.modulo==="required"&&!e.modulo&&(i.modulo="Elija el módulo: una opción pertenece a uno.");let p=e.opcion.trim();if(s.opcion&&!(p.startsWith("OPC-")&&Ve.test(p))&&(i.opcion="Escriba el ID de la opción, como OPC-ERP-CXC-ANTICIPOS."),s.estado&&!Or[s.estado].includes(e.estado)&&(i.estado="Elija el estado."),s.estado==="estado_cambio"&&e.estado==="resuelto")for(let[m,v]of Object.entries(Mh)){let b=e.campos[m];(typeof b!="string"||!b.trim())&&(i[m]=v)}let d=e.campos.rama;typeof d=="string"&&/\s/.test(d.trim())&&(i.rama="La rama se escribe sin espacios, como master o feature/cobros.");let c=bt(e.afecta),u=Nu(c);u?i.afecta=u:s.afecta&&!c.length&&(i.afecta="Escriba al menos un módulo u opción que afecta, como MOD-ERP-CXC.");let f=Nu(bt(e.relacionados));f&&(i.relacionados=f),Object.assign(i,na($t(e.tipo),e.campos));for(let m of r){let v=e.secciones[m]??"";if(v.length>2e5||t!==void 0&&new TextEncoder().encode(v).length>t){i.secciones=`«${m}» es demasiado larga: acórtela.`;break}}return Object.assign(i,jh(e,n)),i}var ju=20;function jh(e,o){if(!e.allow_similar||!o.some(t=>t.motivos?.length))return{};let r=e.parecida??"";return r?r==="distinta"&&(e.distinta_porque??"").trim().length<ju?{distinta_porque:`Diga por qué no es la misma: ${ju} caracteres o más.`}:{}:{parecida:"Elija con cuál se relaciona, o diga que es distinta."}}function Fh(e){let o=e.parecida??"";return o==="distinta"?{distinta_porque:(e.distinta_porque??"").trim()}:Ve.test(o)?{relacionada_con:o}:!0}function Ja(e){let o={incidencia:"misma incidencia",commits:"commits en común",titulo:"título parecido"};return(e??[]).map(r=>o[r]??r).join(", ")}function zh(e,o){if(typeof o=="boolean")return o||void 0;if(e.kind==="link")return Array.isArray(o)?o[0]:void 0;if(o===void 0||Array.isArray(o))return o;if(e.kind==="list"){let r=bt(o);return r.length?r:void 0}return o.trim()||void 0}function Mi(e,o){let r=Xa(e.tipo),t={};for(let l of $t(e.tipo)){let p=zh(l,e.campos[l.name]);p!==void 0&&(t[l.name]=p)}r.opcion&&(t.opcion=e.opcion.trim());let n=Object.fromEntries(o.flatMap(l=>e.secciones[l]?.trim()?[[l,e.secciones[l]]]:[])),i=bt(e.afecta),s=bt(e.relacionados);return{project:e.proyecto,tipo:e.tipo,titulo:e.titulo.trim(),...r.modulo!=="none"&&e.modulo?{modulo:e.modulo}:{},...r.estado?{estado:e.estado}:{},...i.length?{afecta:i}:{},...s.length?{relacionados:s}:{},...Object.keys(t).length?{campos:t}:{},...Object.keys(n).length?{secciones:n}:{},...e.allow_similar?{allow_similar:Fh(e)}:{}}}function Hu(e,o,r){let{project:t,...n}=Mi(e,o);return{project:t,tipo_cambio:"crear",nueva_entrada:n,motivo:r.trim()}}function Ni(e){let[o="",r=""]=e.split(".");return o==="campos"&&r?r:o==="estado_cambio"||o==="estado_decision"?"estado":o}function Za({label:e,items:o}){return o.length?a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <p class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">${e}</p>
    <ul class="grid gap-1 p-0 list-none">
      ${o.map(r=>{let t=Ja(r.motivos);return a`<li key=${r.id}><${Be} id=${r.id} /> ${r.titulo}${t?a` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">(${t})</span>`:null}</li>`})}
    </ul>
  </div>`:null}var Uh={},Vh={query:"",results:void 0,busy:!1,onQuery:()=>{},onSearch:()=>{}},Hh={estado_cambio:"Lo que se sabe hoy: reportado (sin arreglo), en-analisis (en curso o sin probar), resuelto (con commit subido y pruebas: pide repositorio, rama y commits) o descartado. Verificada la marca una persona en la cola de verificación.",estado_decision:"Propuesta (en discusión), aceptada, reemplazada por otra o rechazada."},qr=e=>["proyecto","tipo","titulo","modulo","opcion","estado","afecta","relacionados","parecida","distinta_porque"].includes(e)?`entrada-${e}`:`entrada-campo-${e}`;function Gu({initial:e,draftKey:o,projects:r,modules:t,types:n,sectionsOf:i,maxBodyBytes:s,busy:l,error:p,fieldErrors:d=Uh,similar:c=[],search:u=Vh,onProjectChange:f,onSubmit:m,onCancel:v}){let[b,g]=Te(`${o}:valores`,e),[x,h]=Te(`${o}:seccion`,""),[y,C]=$({}),[E,k]=$(""),K=we();oo(JSON.stringify(b)!==JSON.stringify(e),br),Q(()=>{Object.keys(d).length&&C(B=>({...B,...d}))},[d]);let D=Xa(b.tipo),O=b.tipo?$t(b.tipo):[],T=i[b.tipo]??[],H=T.includes(x)?x:T[0]??"",A=B=>C(ne=>ne[B]?{...ne,[B]:void 0}:ne),S=(B,ne)=>{g(Ae=>B==="tipo"?Uu(Ae,String(ne)):{...Ae,[B]:ne}),A(B),B==="proyecto"&&(g(Ae=>({...Ae,modulo:""})),f(String(ne)))},N=(B,ne)=>{g(Ae=>({...Ae,campos:{...Ae.campos,[B]:ne}})),A(B)},F=B=>{if(B.preventDefault(),l)return;let ne=Vu(b,{types:n,sections:T,maxBodyBytes:s,similar:c});C(ne);let Ee=["parecida","distinta_porque","proyecto","tipo","titulo","modulo","opcion","estado","afecta","relacionados",...O.map(ge=>ge.name)].find(ge=>ne[ge]);Ee?K(qr(Ee)):ne.secciones?K("entrada-seccion-contenido"):m(b)},oe=(B,ne=!1)=>[ne?`${qr(B)}-hint`:"",y[B]?`${qr(B)}-error`:""].filter(Boolean).join(" ")||void 0,fe=B=>{let ne=qr(B.name),Ae=b.campos[B.name];if(B.kind==="boolean")return a`<${Me} key=${B.name} id=${ne} checked=${Ae===!0} onChange=${R=>N(B.name,R)} label=${B.label} />`;let Ee=typeof Ae=="string"?Ae:"",ge=R=>N(B.name,R),He=!!y[B.name],$o;if(B.kind==="choice"){let R=(B.options??[]).map(te=>({value:te,label:te||"(sin valor)"}));$o=a`<${z} id=${ne} value=${Ee} onChange=${ge} options=${R} invalid=${He} describedBy=${oe(B.name)} />`}else B.kind==="list"||B.kind==="longtext"?$o=a`<${ie} id=${ne} value=${Ee} onInput=${ge} rows=${3} invalid=${He} describedBy=${oe(B.name,B.kind==="list")} />`:$o=a`<${q}
        id=${ne}
        value=${Ee}
        onInput=${ge}
        placeholder=${B.kind==="date"?"AAAA-MM-DD":void 0}
        autocomplete="off"
        invalid=${He}
        describedBy=${oe(B.name)}
      />`;let vo=B.value===void 0?`${B.label} (opcional)`:B.label;return a`<${w} key=${B.name} id=${ne} label=${vo} hint=${B.kind==="list"?"Uno por línea.":void 0} error=${y[B.name]}>
      ${$o}
    <//>`},j=(B,ne,Ae)=>a`<${Dr}
    id=${qr(B)}
    query=${E===B?u.query:""}
    results=${E===B?u.results:void 0}
    exclude=${ne}
    busy=${E===B&&u.busy}
    placeholder="título o ID"
    invalid=${!!y[B]}
    describedBy=${oe(B,!0)}
    onQuery=${Ee=>{k(B),u.onQuery(Ee)}}
    onSearch=${()=>u.onSearch({...b.proyecto?{project:b.proyecto}:{},...B==="opcion"?{tipo:"opcion"}:{}})}
    onPick=${Ae}
  />`,W=(B,ne,Ae)=>{let Ee=b[B].split(`
`).map(ge=>ge.trim()).filter(Boolean);return a`<${w} id=${qr(B)} label=${Ae?ne:`${ne} (opcional)`} hint="Búsquela por su título o su ID y elíjala." error=${y[B]}>
      ${j(B,Ee,ge=>S(B,[...Ee,ge].join(`
`)))}
      ${Ee.length?a`<ul class="grid gap-1 p-0 list-none" aria-label=${ne}>
              ${Ee.map(ge=>a`<li key=${ge}>
                  <code>${ge}</code>
                  <${_} variant="ghost" size="sm" onClick=${()=>S(B,Ee.filter(He=>He!==ge).join(`
`))}>Quitar<//>
                </li>`)}
            </ul>`:null}
    <//>`},se=[{value:"",label:b.proyecto?t?D.modulo==="required"?"Elija el módulo":"Ninguno: es del proyecto":"Cargando los módulos…":"Elija primero el proyecto"},...(t??[]).map(B=>({value:B.id,label:`${B.codigo_modulo??B.id} · ${B.titulo}`}))],_e=B=>!!b.secciones[B]?.trim();return a`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${F} noValidate>
    ${p?a`<${L} ...${p} />`:null}
    <${Za} label="Entradas parecidas" items=${c} />
    ${c.length||b.allow_similar?a`<${Me}
            id="entrada-parecidas"
            checked=${b.allow_similar}
            onChange=${B=>S("allow_similar",B)}
            label="Crearla aunque haya entradas parecidas"
          />`:null}
    ${b.allow_similar&&c.length?a`<${w} id="entrada-parecida" label="Cómo se relaciona con las parecidas" error=${y.parecida}>
            <${z}
              id="entrada-parecida"
              value=${b.parecida??""}
              onChange=${B=>S("parecida",B)}
              options=${[{value:"",label:"Elija una"},...c.map(B=>({value:B.id,label:`Se relaciona con ${B.id}${B.motivos?.length?` (${Ja(B.motivos)})`:""}`})),{value:"distinta",label:"Es distinta de todas"}]}
              invalid=${!!y.parecida}
              describedBy=${oe("parecida")}
            />
          <//>`:null}
    ${b.allow_similar&&b.parecida==="distinta"?a`<${w} id="entrada-distinta_porque" label="Por qué no es la misma" hint="Queda en el historial de la entrada." error=${y.distinta_porque}>
            <${ie}
              id="entrada-distinta_porque"
              value=${b.distinta_porque??""}
              onInput=${B=>S("distinta_porque",B)}
              rows=${2}
              invalid=${!!y.distinta_porque}
              describedBy=${oe("distinta_porque",!0)}
            />
          <//>`:null}
    <${w} id="entrada-proyecto" label="Proyecto" error=${y.proyecto}>
      <${z}
        id="entrada-proyecto"
        value=${b.proyecto}
        onChange=${B=>S("proyecto",B)}
        options=${[{value:"",label:"Elija el proyecto"},...r.map(B=>({value:B.codigo,label:`${B.codigo} · ${B.titulo}`}))]}
        invalid=${!!y.proyecto}
        describedBy=${oe("proyecto")}
      />
    <//>
    <${w} id="entrada-tipo" label="Tipo" error=${y.tipo}>
      <${z}
        id="entrada-tipo"
        value=${b.tipo}
        onChange=${B=>S("tipo",B)}
        options=${[...b.tipo?[]:[{value:"",label:"Elija el tipo"}],...n.map(B=>({value:B,label:Ge(B)}))]}
        invalid=${!!y.tipo}
        describedBy=${oe("tipo")}
      />
    <//>
    <${w} id="entrada-titulo" label="Título" error=${y.titulo}>
      <${q}
        id="entrada-titulo"
        value=${b.titulo}
        onInput=${B=>S("titulo",B)}
        maxLength=${Ya}
        autocomplete="off"
        invalid=${!!y.titulo}
        describedBy=${oe("titulo")}
      />
    <//>
    ${b.tipo&&D.modulo!=="none"?a`<${w} id="entrada-modulo" label=${D.modulo==="required"?"Módulo":"Módulo (opcional)"} error=${y.modulo}>
            <${z}
              id="entrada-modulo"
              value=${b.modulo}
              onChange=${B=>S("modulo",B)}
              options=${se}
              invalid=${!!y.modulo}
              describedBy=${oe("modulo")}
            />
          <//>`:null}
    ${D.opcion?a`<${w} id="entrada-opcion" label="Opción" hint="La opción que se agrega: búsquela y elíjala; la nota toma su módulo." error=${y.opcion}>
            ${j("opcion",b.opcion?[b.opcion]:[],B=>S("opcion",B))}
            ${b.opcion?a`<p>Elegida: <code>${b.opcion}</code> <${_} variant="ghost" size="sm" onClick=${()=>S("opcion","")}>Quitar<//></p>`:null}
          <//>`:null}
    ${D.estado?a`<${w} id="entrada-estado" label="Estado" hint=${Hh[D.estado]} error=${y.estado}>
            <${z}
              id="entrada-estado"
              value=${b.estado}
              onChange=${B=>S("estado",B)}
              options=${[{value:"",label:"Elija el estado"},...Or[D.estado].map(B=>({value:B,label:B}))]}
              invalid=${!!y.estado}
              describedBy=${oe("estado",!0)}
            />
          <//>`:null}
    ${b.tipo?W("afecta","Afecta",D.afecta):null} ${b.tipo?W("relacionados","Relacionados",!1):null}
    ${O.map(fe)}
    ${T.length?a`<fieldset class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo>
            <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">Secciones</legend>
            <${w} id="entrada-seccion" label="Sección" hint="Las que quedan vacías se completan después.">
              <${z}
                id="entrada-seccion"
                value=${H}
                onChange=${h}
                options=${T.map(B=>({value:B,label:_e(B)?`${B} (con texto)`:B}))}
                describedBy="entrada-seccion-hint"
              />
            <//>
            <${w} id="entrada-seccion-contenido" label=${`Contenido de «${H}»`} hint="En Markdown." error=${y.secciones}>
              <${ie}
                key=${H}
                id="entrada-seccion-contenido"
                value=${b.secciones[H]??""}
                onInput=${B=>{g(ne=>({...ne,secciones:{...ne.secciones,[H]:B}})),A("secciones")}}
                rows=${10}
                code
                invalid=${!!y.secciones}
                describedBy=${["entrada-seccion-contenido-hint",y.secciones?"entrada-seccion-contenido-error":""].filter(Boolean).join(" ")}
              />
            <//>
          </fieldset>`:null}
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${l}>Crear la entrada<//>
      <${_} variant="secondary" disabled=${l} onClick=${v}>Cancelar<//>
    </div>
  </form>`}var Gh={crear:"Crear una entrada",eliminar:"Eliminar la entrada",archivar:"Archivar la entrada",reemplazar_cuerpo:"Reemplazar el contenido",renombrar:"Renombrar",mover:"Mover a otro módulo",cambiar_campos:"Cambiar campos",retirar:"Retirar la entrada",reactivar:"Reactivar la entrada",marcar_restringida:"Restringir o quitar la restricción",otro:"Otro cambio (de antes)"},vr=[{name:"datos_personales",label:"Datos personales"},{name:"datos_pago",label:"Datos de pago"},{name:"toca_autenticacion",label:"Toca la autenticación"},{name:"toca_multitenencia",label:"Toca la multitenencia"}],Kh=["obsoleto","archivado"];function rr(e){return Gh[String(e)]??String(e??"—")}var Wh=/````markdown\n([\s\S]*?)\n````/,Yu=/````json\n([\s\S]*?)\n````/,Ku=3,en=2e3,vt=5,or=2e3,Wu=5,on=120;function Xu(e){let o=Wh.exec(e);return o?`${(o[1]??"").trim()}
`:void 0}function Ju(e){let o=Yu.exec(e);if(o)try{let r=JSON.parse(o[1]??"");return r&&typeof r=="object"&&typeof r.tipo=="string"&&typeof r.titulo=="string"?r:void 0}catch{return}}function Fi(e,o){return so(e.solicitante)===`USR-${o}`}function Zu(e){let o=Yu.exec(e);if(o)try{let r=JSON.parse(o[1]??"");return Array.isArray(r)&&r.length>0&&r.every(n=>n?.op==="set_field"||n?.op==="add_relation")?r:void 0}catch{return}}function em(e){if(!e)return"La versión que vio la propuesta ya no está en el historial de la entrada.";let o=[...e.cuerpo?["el contenido"]:[],...e.campos.length?[`${e.campos.length===1?"el campo":"los campos"} ${e.campos.map(Xe).join(", ")}`]:[]];return o.length?`Cambió ${o.join(" y ")}.`:"Cambió el archivo de la entrada."}function om(e){return e.vigencia?.al_dia===!1}function rm(e,o){return le(o.role,"revisor")||Fi(e,o.user)}function tm(e){let o=e.trim().length;return o>=Ku&&o<=en?void 0:`Explique la decisión en ${Ku} a ${en} caracteres: queda en la propuesta.`}var Qh=4e6;function am(e,o){let r=e.replace(/\n$/,"").split(`
`),t=o.replace(/\n$/,"").split(`
`),n="@@ contenido actual → contenido propuesto @@";if(r.length*t.length>Qh)return[n,...r.map(c=>`-${c}`),...t.map(c=>`+${c}`)].join(`
`);let i=t.length+1,s=new Uint32Array((r.length+1)*i);for(let c=r.length-1;c>=0;c--)for(let u=t.length-1;u>=0;u--)s[c*i+u]=r[c]===t[u]?(s[(c+1)*i+u+1]??0)+1:Math.max(s[(c+1)*i+u]??0,s[c*i+u+1]??0);let l=[n],p=0,d=0;for(;p<r.length&&d<t.length;)r[p]===t[d]?(l.push(` ${r[p++]}`),d++):(s[(p+1)*i+d]??0)>=(s[p*i+d+1]??0)?l.push(`-${r[p++]}`):l.push(`+${t[d++]}`);for(;p<r.length;)l.push(`-${r[p++]}`);for(;d<t.length;)l.push(`+${t[d++]}`);return l.join(`
`)}var nm=["renombrar","mover","retirar","reactivar","archivar","marcar_restringida","eliminar","reemplazar_cuerpo","cambiar_campos"],Qu=["proyecto","indice","usuario","propuesta"],Yh=["indice","usuario","propuesta","documento"];function im(e,o,r=!1,t=0){let n=String(e.tipo??"");if(Qu.includes(n)&&!le(o,"admin"))return[];let i=Kh.includes(String(e.estado??""));return nm.filter(s=>s==="archivar"||s==="retirar"?!i:s==="reactivar"?i:s==="mover"?n!=="modulo"&&!Qu.includes(n):s==="reemplazar_cuerpo"?!r:s==="eliminar"?t===0:s==="cambiar_campos"?!Yh.includes(n)||le(o,"admin"):!0)}function sm(e){let o=e.confidencialidad;return o!==void 0&&o!=="interna"||vr.some(r=>e[r.name]===!0)}function lm(e,o){if(e==="proponer_renombrar")return"renombrar";if(e==="proponer_mover")return"mover";if(e==="proponer_archivar")return"archivar";if(e==="proponer_retirar")return"retirar";if(e==="proponer_reactivar")return"reactivar";if(e==="proponer_restringir")return"marcar_restringida";if(e==="proponer")return o.some(r=>r.op==="replace_section")?"reemplazar_cuerpo":"cambiar_campos"}var Xh={tipo:"",nuevo_titulo:"",destino_modulo:"",contenido_propuesto:"",operaciones:[],reemplazada_por:"",restringida:!1,cumplimiento:[],motivo:""};function Mr(e,o){return{...Xh,tipo:e,...rn(o)}}function dm(e,o){return{...Mr("retirar",e),reemplazada_por:o}}function rn(e){return{restringida:e.confidencialidad==="restringida",cumplimiento:vr.filter(o=>e[o.name]===!0).map(o=>o.name)}}function zi(e,o,r,t={}){let n={...Mr(e,t),motivo:o.motivo};for(let i of o.operaciones){if(i.op!=="set_field")continue;if(i.campo==="titulo"&&typeof i.valor=="string"&&(n.nuevo_titulo=i.valor),i.campo==="modulo"&&typeof i.valor=="string"){let l=so(i.valor)??i.valor;Ve.test(l)&&(n.destino_modulo=l)}e==="marcar_restringida"&&i.campo==="confidencialidad"&&(n.restringida=i.valor==="restringida");let s=vr.find(l=>l.name===i.campo);e==="marcar_restringida"&&s&&(n.cumplimiento=[...n.cumplimiento.filter(l=>l!==s.name),...i.valor===!0?[s.name]:[]])}return e==="reemplazar_cuerpo"&&(n.contenido_propuesto=cd(r,o.operaciones)),e==="cambiar_campos"&&(n.operaciones=o.operaciones.filter(i=>i.op==="set_field"||i.op==="add_relation")),n}function ji(e){return e==null||e===""?"(sin valor)":Array.isArray(e)?e.map(o=>so(o)??String(o)).join(", "):so(e)??String(e)}function tn(e,o){return e.flatMap(r=>r.op==="set_field"?[{field:Xe(r.campo),...o?{before:ji(o[r.campo])}:{},after:ji(r.valor)}]:r.op==="add_relation"?[{field:Xe(r.campo),...o?{before:ji(o[r.campo])}:{},after:`agregar ${r.destino_id}`}]:[])}function pm(e,o){let r={},t=e.motivo.trim();if((t.length<vt||t.length>or)&&(r.motivo=`Explique el motivo en ${vt} a ${or} caracteres: lo lee quien revisa la propuesta.`),nm.includes(e.tipo)||(r.tipo="Elija el tipo de cambio."),e.tipo==="renombrar"){let n=e.nuevo_titulo.trim();n.length<Wu||n.length>on?r.nuevo_titulo=`Escriba el título nuevo, de ${Wu} a ${on} caracteres.`:n===o.title&&(r.nuevo_titulo="Es el título actual: escriba el nuevo.")}if(e.tipo==="mover"&&(e.destino_modulo?e.destino_modulo===o.module&&(r.destino_modulo="La entrada ya está en ese módulo."):r.destino_modulo="Elija el módulo de destino."),e.tipo==="reemplazar_cuerpo"){let n=e.contenido_propuesto.trim();n?e.contenido_propuesto.length>2e5?r.contenido_propuesto=`Supera ${2e5.toLocaleString("es")} caracteres.`:n===o.body.trim()&&(r.contenido_propuesto="Es el contenido actual: cámbielo antes de proponerlo."):r.contenido_propuesto="Escriba el contenido que propone."}if(e.tipo==="cambiar_campos"&&e.operaciones.length===0&&(r.operaciones="No hay cambios de campos: hágalos con «Proponer un cambio de campos», en la entrada."),e.tipo==="retirar"&&e.reemplazada_por&&(Ve.test(e.reemplazada_por)?e.reemplazada_por===o.id&&(r.reemplazada_por="Una entrada no se reemplaza a sí misma."):r.reemplazada_por="Elija la entrada que la reemplaza, o deje el campo vacío."),e.tipo==="marcar_restringida"){let n=rn(o.frontmatter);n.restringida===e.restringida&&[...n.cumplimiento].sort().join()===[...e.cumplimiento].sort().join()&&(r.restringida="La entrada ya está así: cambie la restricción o las banderas antes de proponerlo.")}return r}function cm(e,o){return{id:o.id,tipo_cambio:e.tipo,expected_version:o.version,motivo:e.motivo.trim(),...e.tipo==="renombrar"?{nuevo_titulo:e.nuevo_titulo.trim()}:{},...e.tipo==="mover"?{destino_modulo:e.destino_modulo}:{},...e.tipo==="reemplazar_cuerpo"?{contenido_propuesto:e.contenido_propuesto}:{},...e.tipo==="cambiar_campos"?{operaciones:e.operaciones}:{},...e.tipo==="retirar"&&e.reemplazada_por?{reemplazada_por:e.reemplazada_por}:{},...e.tipo==="marcar_restringida"?{restringida:e.restringida,cumplimiento:e.cumplimiento}:{}}}function ht(e=8){let[o,r]=$(""),[t,n]=$(void 0),i=ae(async(s={})=>{let l=await M.get(`/entries/search?${new URLSearchParams({q:o.trim(),limit:String(e),...s})}`);n(l.results)});return{query:o,results:t,busy:i.busy,onQuery:s=>{r(s),n(void 0)},onSearch:s=>{o.trim().length>=2&&i.run(s)}}}var um="entrada-nueva";function Jh(e,o){if(!(e instanceof ce))return o;let r={};for(let[n,i]of Object.entries(o.fields))r[Ni(n)]??=i;let t=e.details;if(e.code==="VALIDATION_FAILED"&&Array.isArray(t?.problemas))for(let n of t.problemas)typeof n?.field=="string"&&typeof n.message=="string"&&(r[Ni(n.field)]??=n.message);return e.code==="POSSIBLE_DUPLICATE"&&o.similar.length&&(r.titulo??="Hay entradas parecidas (por el título, la incidencia o los commits): revise la lista de arriba."),e.code==="SENSITIVE_CHANGE"?{...o,fields:r,error:{...o.error,detail:"Una entrada así necesita una propuesta que apruebe otro revisor o administrador."}}:{...o,fields:r}}function mm({params:e}){let o=ht(),r=We.test(e.proyecto??"")?e.proyecto??"":"",t=r&&Ve.test(e.modulo??"")?e.modulo??"":"",[n,i]=Te(`${um}:proyecto`,r),s=I("/projects"),l=I("/config"),p=I(We.test(n)?`/projects/${n}/modules`:null),[d,c]=$(null),[u,f]=$(!1),[m,v]=$(""),[b,g]=$(""),x=we(),h=l.data?zu(l.data.tipos_creables):[],y=l.data?.secciones??{},C=h.includes(e.tipo??"")?e.tipo??"":"",E=xe(async A=>{c(A);let S=io(),N=await M.post("/entries",Mi(A,y[A.tipo]??[]));V({kind:"ok",title:"Entrada creada",detail:`${N.id}, commit ${ue(N.commit)}`}),ho(null),No(S,`/entradas/${N.id}`)},Jh),k=xe(async A=>{let S=io(),N=await M.post("/proposals",Hu(A,y[A.tipo]??[],m));V({kind:"ok",title:`Propuesta ${N.id} creada`,detail:"La entrada se crea cuando otro revisor o administrador la apruebe."}),ho(null),No(S,`/propuestas/${N.id}`)}),K=async()=>{if(!d)return;let A=m.trim().length;if(A<vt||A>or){g(`Explique el motivo en ${vt} a ${or} caracteres: lo lee quien revisa la propuesta.`),x("propuesta-motivo");return}await k.submit(d),f(!1)},D=E.failure?.suggestion==="proponer_crear"&&d!==null,O=E.failure?{...E.failure.error,...D?{action:{label:"Proponer la creación",onClick:()=>{v(""),g(""),k.clear(),f(!0)}}}:{}}:null,T=a`<${G} label="Preparando el formulario" />`,H=s.error??l.error;return H?T=a`<${L}
      ...${H}
      onRetry=${()=>{s.reload(),l.reload()}}
    />`:s.data&&l.data&&(T=a`<${Gu}
      initial=${qi(r,C,t)}
      draftKey=${um}
      projects=${s.data}
      modules=${n&&!p.loading?p.data??void 0:void 0}
      types=${h}
      sectionsOf=${y}
      maxBodyBytes=${l.data.limites.maxBodyBytes}
      busy=${E.busy}
      error=${O}
      fieldErrors=${E.failure?.fields}
      similar=${E.failure?.similar}
      search=${o}
      onProjectChange=${i}
      onSubmit=${E.submit}
      onCancel=${()=>Ie("/entradas")}
    />`),a`<${ee} title="Nueva entrada">
    ${p.error?a`<${L} ...${p.error} onRetry=${p.reload} />`:null}
    ${k.failure?a`<${L} ...${k.failure.error} />`:null}
    ${T}
    <${ke}
      id="proponer-creacion"
      open=${u}
      title="¿Proponer la creación?"
      description=${d?`La entrada «${d.titulo.trim()}» se crea cuando otro revisor o administrador apruebe la propuesta.`:""}
      confirmLabel="Proponer"
      busy=${k.busy}
      onConfirm=${K}
      onCancel=${()=>f(!1)}
    >
      <${w} id="propuesta-motivo" label="Motivo" error=${b}>
        <${ie}
          id="propuesta-motivo"
          value=${m}
          onInput=${A=>{v(A),g("")}}
          rows=${3}
          maxLength=${or}
          invalid=${!!b}
          describedBy=${b?"propuesta-motivo-error":void 0}
          required
        />
      <//>
    <//>
  <//>`}var Zh={done:{none:"peer/trail-step group/trail-step-done inline-flex items-center gap-1.5 text-nota text-tinta peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",ok:"group/trail-step-ok peer/trail-step group/trail-step-done inline-flex items-center gap-1.5 text-nota text-tinta peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",warn:"group/trail-step-warn peer/trail-step group/trail-step-done inline-flex items-center gap-1.5 text-nota text-tinta peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",danger:"group/trail-step-danger peer/trail-step group/trail-step-done inline-flex items-center gap-1.5 text-nota text-tinta peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",neutral:"group/trail-step-neutral peer/trail-step group/trail-step-done inline-flex items-center gap-1.5 text-nota text-tinta peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60"},current:{none:"peer/trail-step group/trail-step-current inline-flex items-center gap-1.5 text-nota font-semibold text-accion peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",ok:"group/trail-step-ok peer/trail-step group/trail-step-current inline-flex items-center gap-1.5 text-nota font-semibold text-ok peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",warn:"group/trail-step-warn peer/trail-step group/trail-step-current inline-flex items-center gap-1.5 text-nota font-semibold text-aviso peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",danger:"group/trail-step-danger peer/trail-step group/trail-step-current inline-flex items-center gap-1.5 text-nota font-semibold text-error peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",neutral:"group/trail-step-neutral peer/trail-step group/trail-step-current inline-flex items-center gap-1.5 text-nota font-semibold text-tinta peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60"},todo:{none:"peer/trail-step inline-flex items-center gap-1.5 text-nota text-tenue peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",ok:"group/trail-step-ok peer/trail-step inline-flex items-center gap-1.5 text-nota text-tenue peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",warn:"group/trail-step-warn peer/trail-step inline-flex items-center gap-1.5 text-nota text-tenue peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",danger:"group/trail-step-danger peer/trail-step inline-flex items-center gap-1.5 text-nota text-tenue peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",neutral:"group/trail-step-neutral peer/trail-step inline-flex items-center gap-1.5 text-nota text-tenue peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60"}};function fm({steps:e}){if(!e?.length)return null;let o={done:" (hecho)",current:" (actual)",todo:" (falta)"};return a`<ol class="flex flex-wrap items-center gap-y-1.5 p-0 list-none" aria-label="Recorrido del estado">
    ${e.map(r=>a`<li
        key=${r.key}
        class=${Zh[r.state]?.[r.tone??"none"]??"peer/trail-step inline-flex items-center gap-1.5 text-nota text-tenue peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60"}
        aria-current=${r.state==="current"?"step":void 0}
      >
        <span class="inline-flex items-center justify-center w-2.5 h-2.5 border rounded-full border-control bg-superficie group-[[aria-current=step]]/trail-step-ok:[&::after]:[content:var(--texto-visto)] group-[&]/trail-step-current:w-3 group-[&]/trail-step-current:h-3 group-[[aria-current=step]]/trail-step-ok:w-4 group-[[aria-current=step]]/trail-step-ok:h-4 group-[&]/trail-step-done:border-suave group-[&]/trail-step-current:border-accion group-[[aria-current=step]]/trail-step-warn:border-aviso group-[[aria-current=step]]/trail-step-danger:border-error group-[[aria-current=step]]/trail-step-neutral:border-suave group-[[aria-current=step]]/trail-step-ok:border-ok group-[&]/trail-step-done:bg-suave group-[&]/trail-step-current:bg-accion group-[[aria-current=step]]/trail-step-warn:bg-aviso group-[[aria-current=step]]/trail-step-danger:bg-error group-[[aria-current=step]]/trail-step-neutral:bg-suave group-[[aria-current=step]]/trail-step-ok:bg-ok group-[[aria-current=step]]/trail-step-ok:[&::after]:leading-none group-[[aria-current=step]]/trail-step-ok:[&::after]:font-[var(--font-weight-extrabold)] group-[[aria-current=step]]/trail-step-ok:[&::after]:text-[0.625rem] group-[[aria-current=step]]/trail-step-ok:[&::after]:text-superficie group-[&]/trail-step-current:ring-3 group-[&]/trail-step-current:ring-accion-tenue group-[[aria-current=step]]/trail-step-warn:[--tw-ring-color:var(--aviso-tenue)] group-[[aria-current=step]]/trail-step-danger:[--tw-ring-color:var(--error-tenue)] group-[[aria-current=step]]/trail-step-neutral:[--tw-ring-color:var(--hundido)] group-[[aria-current=step]]/trail-step-ok:[--tw-ring-color:var(--ok-tenue)] group-[[aria-current=step]]/trail-step-ok:animate-[sello_0.4s_var(--ease-suave)_both]" aria-hidden="true"></span>
        <span class="">${r.label}<span class="sr-only">${o[r.state]}</span></span>
      </li>`)}
  </ol>`}function bo({id:e,label:o,tabs:r,current:t,onChange:n,children:i}){let s=p=>`${e}-${p}`;return a`<div class="grid gap-3.5 group-[&]/listing:gap-0">
    <div class="flex gap-1 overflow-x-auto border-b border-linea [scrollbar-width:none] group-[&]/listing:px-3 group-[&]/listing:pt-1" role="tablist" aria-label=${o} onKeyDown=${p=>{let d=r.findIndex(f=>f.key===t),c={ArrowRight:d+1,ArrowLeft:d-1,Home:0,End:r.length-1}[p.key];if(c===void 0)return;p.preventDefault();let u=r[(c+r.length)%r.length];u&&(n(u.key),document.getElementById(s(u.key))?.focus())}}>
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
  </div>`}var e_={meta:"block px-3.5 whitespace-pre-wrap text-suave",hunk:"block px-3.5 bg-accion-tenue whitespace-pre-wrap text-accion-2",add:"block px-3.5 bg-ok-tenue whitespace-pre-wrap",del:"block px-3.5 bg-error-tenue whitespace-pre-wrap",same:"block px-3.5 whitespace-pre-wrap"};function o_(e){let o=!1;return e.replace(/\n$/,"").split(`
`).map(r=>{let t="same";return r.startsWith("@@")?(o=!0,t="hunk"):!o||r.startsWith("diff ")?(o=!1,t="meta"):r.startsWith("+")?t="add":r.startsWith("-")&&(t="del"),{text:r,kind:t}})}function an({title:e,diff:o,truncated:r}){return a`<figure class="grid gap-1.5 m-0">
    <figcaption class="font-semibold">${e}</figcaption>
    ${r?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">El cambio es muy grande: se muestra solo el comienzo.</p>`:null}
    ${o.trim()?a`<pre class="m-0 py-1.5 overflow-x-auto border rounded-lg border-linea bg-superficie text-nota font-mono">${o_(o).map((t,n)=>a`<span key=${n} class=${e_[t.kind]}>${t.text||" "}</span>`)}</pre>`:a`<${Pe} title="No hay diferencias en esta nota entre esas versiones." />`}
  </figure>`}var r_="_Pendiente._";function gm(e,o){let r=e.replace(/\r\n?/g,`
`).split(`
`),t=r.findIndex(d=>d.trim()!=="");t>=0&&/^#\s/.test(r[t]??"")&&(r[t]??"").replace(/^#\s+/,"").trim()===o.trim()&&r.splice(t,1);let n=[],i=[],s=!1,l=null,p=()=>{if(!l)return;let d=l.lines.join(`
`).trim();d===""||d===r_?i.push(l.name):n.push(l.heading,...l.lines),l=null};for(let d of r){/^\s*(```|~~~)/.test(d)&&(s=!s);let c=s?null:/^##\s+(.+?)\s*#*\s*$/.exec(d);c?(p(),l={heading:d,name:c[1]??"",lines:[]}):l?l.lines.push(d):n.push(d)}return p(),{text:n.join(`
`).replace(/^\n+/,""),empty:i}}var hm=/^ {0,3}(`{3,}|~{3,})(.*)$/,_m=/^ {0,3}(#{1,6})(?:[ \t]+(.*?))?(?:[ \t]+#+)?[ \t]*$/,Hi=/^ {0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/,nn=/^ {0,3}> ?(.*)$/,sn=/^( *)([-*+]|\d{1,9}[.)])(?:[ \t]+(.*)|[ \t]*)$/,t_=/^:?-+:?$/,a_=/^[ \t]*$/,n_=/^[A-Z]{2,5}-[A-Za-z0-9._-]+$/,i_=/[!-/:-@[-`{-~]/,Vi=/[\p{L}\p{N}]/u,bm=/https?:\/\/[^\s<>]+/y,$m=/<(https?:\/\/[^\s<>]+)>/y;var Qe=(e,o)=>e[o]??"",jr=e=>a_.test(e);function vm(e){let o=0;for(;e[o]===" ";)o++;return o}function Ui(e){try{let o=new URL(e.trim());return o.protocol==="http:"||o.protocol==="https:"?o.href:void 0}catch{return}}function _t(e){let o=e.trim();o.startsWith("|")&&(o=o.slice(1)),o.endsWith("|")&&!o.endsWith("\\|")&&(o=o.slice(0,-1));let r=[],t="",n=0;for(;n<o.length;){let i=o[n];if(i==="\\"&&n+1<o.length)t+=o.slice(n,n+2),n+=2;else if(i==="`"){let s=ln(o,n,"`"),l=km(o,n+s,s),p=l<0?n+s:l+s;t+=o.slice(n,p),n=p}else i==="|"?(r.push(t.trim()),t="",n++):(t+=i,n++)}return r.push(t.trim()),r}function ym(e,o){let r=Qe(e,o),t=Qe(e,o+1);if(!r.includes("|")||!t.includes("-"))return!1;let n=_t(t);return n.every(i=>t_.test(i))&&n.length===_t(r).length}function xm(e,o){let r=Qe(e,o);return hm.test(r)||_m.test(r)||Hi.test(r)||nn.test(r)||sn.test(r)||ym(e,o)}function s_(e){let o=e.startsWith(":"),r=e.endsWith(":");return o&&r?"center":r?"right":o?"left":""}function l_(e){return/^[ \t]*name:[ \t]*(.+?)[ \t]*$/m.exec(e)?.[1]??""}function d_(e,o,r){let t=sn.exec(Qe(e,o)),n=(t[1]??"").length,i=/\d/.test(t[2]??""),s=[],l=o;for(;l<e.length;){let p=sn.exec(Qe(e,l));if(!p||(p[1]??"").length!==n||/\d/.test(p[2]??"")!==i||Hi.test(Qe(e,l)))break;let d=n+(p[2]??"").length+1,c=[p[3]??""];for(l++;l<e.length;){let u=Qe(e,l);if(jr(u)){let m=l+1;for(;m<e.length&&jr(Qe(e,m));)m++;if(m<e.length&&vm(Qe(e,m))>n){for(;l<m;l++)c.push("");continue}break}let f=vm(u);if(f>n)c.push(u.slice(Math.min(f,d)));else if(!xm(e,l)&&!jr(c[c.length-1]??""))c.push(u.trim());else break;l++}s.push(Gi(c,r+1))}return{block:{kind:"list",ordered:i,start:i?Number.parseInt(t[2]??"1",10):1,items:s},next:l}}function Gi(e,o){let r=[],t=0;for(;t<e.length;){let n=Qe(e,t);if(jr(n)){t++;continue}let i=hm.exec(n),s=i?.[1]??"",l=i?.[2]??"";if(i&&!(s.startsWith("`")&&l.includes("`"))){let c=l.trim().split(/\s+/)[0]??"",u=new RegExp(`^ {0,3}${s.startsWith("`")?"`":"~"}{${s.length},}[ \\t]*$`),f=[];for(t++;t<e.length&&!u.test(Qe(e,t));)f.push(Qe(e,t++));t++;let m=f.join(`
`);r.push(c==="base"?{kind:"view",name:l_(m),text:m}:{kind:"code",language:c,text:m});continue}let p=_m.exec(n);if(p){r.push({kind:"heading",level:(p[1]??"#").length,children:Nr(p[2]??"")}),t++;continue}if(Hi.test(n)){r.push({kind:"rule"}),t++;continue}if(o<24&&nn.test(n)){let c=[];for(let u=nn.exec(Qe(e,t));t<e.length&&u;u=nn.exec(Qe(e,++t)))c.push(u[1]??"");r.push({kind:"quote",children:Gi(c,o+1)});continue}if(o<24&&sn.test(n)){let{block:c,next:u}=d_(e,t,o);r.push(c),t=u;continue}if(ym(e,t)){let c=_t(n),u=_t(Qe(e,t+1)).map(s_),f=[];for(t+=2;t<e.length&&!jr(Qe(e,t))&&Qe(e,t).includes("|");){let m=_t(Qe(e,t++));f.push(c.map((v,b)=>Nr(m[b]??"")))}r.push({kind:"table",align:u,head:c.map(m=>Nr(m)),rows:f});continue}let d=[n.trim()];for(t++;t<e.length&&!jr(Qe(e,t))&&!xm(e,t);)d.push(Qe(e,t++).trim());r.push({kind:"paragraph",children:Nr(d.join(`
`))})}return r}function wm(e){let o=e.replace(/\r\n?/g,`
`).split(`
`).map(r=>r.replace(/^\t+/,t=>"    ".repeat(t.length)));return Gi(o,0)}function ln(e,o,r){let t=o;for(;e[t]===r;)t++;return t-o}function km(e,o,r){let t=e.indexOf("`",o);for(;t>=0;){let n=ln(e,t,"`");if(n===r)return t;t=e.indexOf("`",t+n)}return-1}function p_(e,o,r){let t=e.indexOf(r,o);for(;t>=0;){let n=r[0],i=e[t-1]??" ",s=e[t+r.length]??" ",l=r.length===1&&(s===n||i===n),p=n==="_"&&Vi.test(s);if(!/\s/.test(i)&&!l&&!p&&t>o)return t;t=e.indexOf(r,t+(l?ln(e,t,n):1))}return-1}function c_(e){let o=new Map,r=[];for(let t=0;t<e.length;t++){let n=e[t];if(n==="\\")t++;else if(n==="[")r.push(t);else if(n==="]"){let i=r.pop();i!==void 0&&o.set(i,t)}}return o}function u_(e,o){if(e[o]!=="(")return;let r=o+1;for(;e[r]===" ";)r++;let t="";if(e[r]==="<"){let i=e.slice(r,r+2e3).indexOf(">");if(i<0)return;t=e.slice(r+1,r+i),r+=i+1}else{let i=0,s=r,l=Math.min(e.length,s+2e3);for(;r<l;r++){let p=e[r];if(p==="\\")r++;else{if(/\s/.test(p??""))break;if(p==="(")i++;else if(p===")"){if(i===0)break;i--}}}t=e.slice(s,r)}for(;e[r]===" ";)r++;let n=e[r];if(n==='"'||n==="'"){let i=e.slice(r+1,r+1+2e3).indexOf(n);if(i<0)return;for(r+=i+2;e[r]===" ";)r++}return e[r]===")"?{href:t,end:r+1}:void 0}function Nr(e,o=!1,r=0){if(r>24)return e?[{kind:"text",text:e}]:[];let t=[],n=new Map,i=(f,m,v)=>{let b=n.get(f);if(b!==void 0&&m>=b)return-1;let g=v();return g<0&&n.set(f,Math.min(m,b??m)),g},s,l=f=>(s??=c_(e),s.get(f)??-1),p="",d=()=>{p&&t.push({kind:"text",text:p}),p=""},c=f=>{d(),t.push(f)},u=0;for(;u<e.length;){let f=e[u],m=e[u+1]??"";if(f==="\\"&&i_.test(m)){p+=m,u+=2;continue}if(f===`
`||f==="\\"&&m===`
`){for(p=p.replace(/ +$/,""),c({kind:"break"}),u+=f===`
`?1:2;e[u]===" ";)u++;continue}if(f==="`"){let g=ln(e,u,"`"),x=i(`code${g}`,u+g,()=>km(e,u+g,g));if(x<0){p+="`".repeat(g),u+=g;continue}let h=e.slice(u+g,x).replace(/\n/g," ");h.length>1&&h.startsWith(" ")&&h.endsWith(" ")&&h.trim()&&(h=h.slice(1,-1)),c({kind:"code",text:h}),u=x+g;continue}let v=f==="!"&&m==="["&&e[u+2]==="[";if(!o&&(f==="["&&m==="["||v)){let g=u+(v?3:2),x=i("]]",g,()=>e.indexOf("]]",g)),h=x<0?"":e.slice(g,x);if(h.trim()&&!h.includes(`
`)){let y=h.indexOf("|"),C=(y<0?h:h.slice(0,y)).trim(),E=y<0?"":h.slice(y+1).trim(),k=(C.split("#")[0]??"").trim().split(/\s+/)[0]??"";c({kind:"entry",id:n_.test(k)?k:"",label:E||C}),u=x+2;continue}}let b=f==="!"&&m==="[";if(!o&&(f==="["||b)){let g=u+(b?2:1),x=l(g-1),h=x<0?void 0:u_(e,x+1);if(h){let y=e.slice(g,x),C=Ui(h.href),E=b?[{kind:"text",text:y||h.href}]:Nr(y,!0,r+1);C?c({kind:"link",href:C,children:E}):(d(),t.push(...E)),u=h.end;continue}}if(!o&&f==="<"){$m.lastIndex=u;let g=$m.exec(e),x=g?.[1]??"",h=g?Ui(x):void 0;if(g&&h){c({kind:"link",href:h,children:[{kind:"text",text:x}]}),u+=g[0].length;continue}}if(!o&&f==="h"&&!Vi.test(e[u-1]??"")){bm.lastIndex=u;let g=bm.exec(e);if(g){let x=g[0].replace(/[.,:;!?'"*_~]+$/,"");for(;x.endsWith(")")&&(x.match(/\(/g)??[]).length<(x.match(/\)/g)??[]).length;)x=x.slice(0,-1);let h=Ui(x);if(h){c({kind:"link",href:h,children:[{kind:"text",text:x}]}),u+=x.length;continue}}}if(f==="~"&&m==="~"||f==="*"||f==="_"){let g=m===f,x=g?f+f:f,h=e[u+x.length]??" ",C=!/\s/.test(h)&&!(f==="_"&&Vi.test(e[u-1]??""))&&!(!g&&h===f)?i(x,u+x.length,()=>p_(e,u+x.length,x)):-1;if(C>u+x.length){c({kind:f==="~"?"del":g?"strong":"em",children:Nr(e.slice(u+x.length,C),o,r+1)}),u=C+x.length;continue}p+=x,u+=x.length;continue}p+=f,u++}return d(),t}var Ki={text:"",blocks:[]};function m_(e){return e!==Ki.text&&(Ki={text:e,blocks:wm(e)}),Ki.blocks}function Fo(e,o){return e.map((r,t)=>{switch(r.kind){case"text":return r.text;case"code":return a`<code key=${t}>${r.text}</code>`;case"strong":return a`<strong key=${t}>${Fo(r.children,o)}</strong>`;case"em":return a`<em key=${t}>${Fo(r.children,o)}</em>`;case"del":return a`<del key=${t}>${Fo(r.children,o)}</del>`;case"break":return a`<br key=${t} />`;case"link":return a`<a key=${t} class="underline" href=${r.href} target="_blank" rel="noopener noreferrer">${Fo(r.children,o)}</a>`;case"entry":return r.id?!o.exists||o.exists.has(r.id)?a`<a key=${t} class="underline" href=${ze} onClick=${Ye(`/entradas/${r.id}`)}>${r.label}</a>`:a`<span key=${t} class="text-error underline [cursor:help] [text-decoration-style:wavy]" title=${`No hay una entrada ${r.id}`}>${r.label}<span class="sr-only"> (enlace roto)</span></span>`:r.label;default:return null}})}function f_(e,o){let r=e.filter(t=>t.kind==="paragraph").length;return e.map((t,n)=>t.kind==="paragraph"&&r===1?Fo(t.children,o):Wi(t,n,o))}var Em=e=>e?{left:"group-[&]/markdown-table:text-left",center:"group-[&]/markdown-table:text-center",right:"group-[&]/markdown-table:text-right"}[e]:void 0;function Wi(e,o,r){switch(e.kind){case"heading":{let t=`h${Math.min(6,e.level+1)}`;return a`<${t} key=${o} class="group-[&]/markdown:mt-2 group-[&]/markdown:first:mt-0 group-[&]/markdown:text-destacado group-[&]/markdown:font-semibold">${Fo(e.children,r)}<//>`}case"paragraph":return a`<p key=${o}>${Fo(e.children,r)}</p>`;case"code":return a`<pre key=${o} class="px-3.5 py-2.5 overflow-x-auto rounded-lg bg-hundido [&_code]:p-0 [&_code]:bg-transparent [&_code]:text-nota [&_code]:whitespace-pre"><code>${e.text}</code></pre>`;case"view":{let t=r.viewLink(e.name),n=e.name||"sin nombre";return a`<p key=${o} class="px-3.5 py-2.5 rounded-lg bg-accion-tenue">
        ${t?a`Vista de Obsidian «${n}»: <a class="underline" href=${ze} onClick=${Ye(t)}>ver la lista en el panel</a>`:`Vista de Obsidian «${n}», que el panel no reproduce: «Ver el texto original» muestra cómo está escrita.`}
      </p>`}case"quote":return a`<blockquote key=${o} class="grid gap-2 pl-3.5 border-l-2 border-linea text-suave [:where(&>*)]:m-0">${e.children.map((t,n)=>Wi(t,n,r))}</blockquote>`;case"list":{let t=e.items.map((n,i)=>a`<li key=${i}>${f_(n,r)}</li>`);return e.ordered?a`<ol key=${o} start=${e.start}>${t}</ol>`:a`<ul key=${o}>${t}</ul>`}case"table":return a`<div key=${o} class="group/markdown-table overflow-x-auto border rounded-lg border-linea">
        <table class="group/table w-full border-collapse [&_td]:h-11 [&_th]:px-2.5 [&_th]:first:pl-3.5 [&_th]:last:pr-3.5 [&_td]:px-2.5 [&_td]:first:pl-3.5 [&_td]:last:pr-3.5 [&_th]:py-2 [&_td]:py-1.5 [&_th]:border-b [&_th]:border-linea [&_td]:border-b [&_td]:border-linea [&_tbody_tr:last-child_td]:border-b-0 [&_th]:bg-hundido [&_tbody_tr]:hover:bg-accion-tenue/55 [&_th]:text-left [&_td]:text-left [&_th]:text-nota [&_th]:font-semibold [&_th]:whitespace-nowrap [&_th]:text-suave [&_th]:align-middle [&_td]:align-middle [&_tbody_tr]:transition-colors">
          <thead>
            <tr>${e.head.map((t,n)=>a`<th key=${n} class=${Em(e.align[n]??"")}>${Fo(t,r)}</th>`)}</tr>
          </thead>
          <tbody>
            ${e.rows.map((t,n)=>a`<tr key=${n}>${t.map((i,s)=>a`<td key=${s} class=${Em(e.align[s]??"")}>${Fo(i,r)}</td>`)}</tr>`)}
          </tbody>
        </table>
      </div>`;case"rule":return a`<hr key=${o} />`}}function hr({text:e,known:o,viewLink:r=()=>{}}){let t={exists:o?new Set(o):void 0,viewLink:r};return a`<div class="group/markdown grid gap-2.5 wrap-anywhere text-lectura [max-width:72ch] [&_ul]:grid [&_ul]:gap-1 [&_ol]:grid [&_ol]:gap-1 [&_hr]:w-full [:where(&>*)]:m-0 [&_ul]:pl-5 [&_ol]:pl-5 [&_code]:px-1 [&_ul]:list-disc [&_ol]:list-decimal [&_code]:[border-radius:0.25rem] [&_hr]:border-0 [&_hr]:border-t [&_hr]:border-linea [&_code]:bg-hundido">${m_(e).map((n,i)=>Wi(n,i,t))}</div>`}function Sm({body:e,title:o,truncated:r,raw:t,onRaw:n,known:i,viewLink:s}){let l=o===void 0?{text:e,empty:[]}:gm(e,o);return a`${r?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">La nota supera el millón de caracteres: aquí se ve el comienzo, y no se edita desde el panel.</p>`:null}
    <div class="flex justify-end"><${Me} id="entrada-original" checked=${t} onChange=${n} label="Ver el texto original" /></div>
    ${t?a`<pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${e}</pre>`:a`${hr({text:l.text,known:i,viewLink:s})}${l.empty.length?a`<p class="mt-4 pt-2.5 border-dashed border-t border-linea text-nota text-suave [max-width:72ch]">Sin completar: ${l.empty.join(", ")}.</p>`:null}`}`}function Cm({id:e,title:o,ids:r,empty:t}){return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby=${e}>
    <${P} level=${3} id=${e}>${o} (${r.length})<//>
    ${r.length?a`<ul class="grid gap-1 p-0 list-none">${r.map(n=>a`<li key=${n}><${Be} id=${n} /></li>`)}</ul>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${t}</p>`}
  </section>`}function Tm({outgoing:e,incoming:o}){return a`<div class="group/grid grid items-start gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(19rem,_100%),_1fr))]">
    <${Cm} id="enlaces-salientes" title="Enlaza a" ids=${e} empty="No enlaza a otras entradas." />
    <${Cm} id="enlaces-entrantes" title="La enlazan" ids=${o} empty="Ninguna entrada la enlaza." />
  </div>`}function Am(e){return e.length?e.join(", "):"nada"}function Rm({conflict:e,busy:o,onApply:r,onDiscard:t}){let{other:n,clashes:i}=e;return a`<section class="group/banner-warn p-4 px-3.5 py-2.5 border border-linea/70 rounded-lg bg-aviso-tenue shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="conflicto-titulo" role="alert">
    <h2 id="conflicto-titulo" class="mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0">Alguien la modificó mientras usted la editaba</h2>
    <p>Lo que usted escribió sigue en el formulario. El otro cambio tocó los campos ${Am(n.fields.map(Xe))} y las secciones ${Am(n.sections)}.</p>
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
  </section>`}function g_(e){return e===0?"ninguna":e===1?"1 entrada":`${e} entradas`}var b_=[{key:"opcion",label:"Opción",render:e=>a`<${Ke} to=${`/entradas/${e.id}`} title=${e.titulo} id=${e.id} />`},{key:"estado",label:"Estado",nowrap:!0,render:e=>a`<${xo} value=${e.estado} />`},{key:"verificacion",label:"Verificación",nowrap:!0,render:e=>a`<${So} value=${e.verificacion??void 0} />`},{key:"nombrada_por",label:"La nombran",nowrap:!0,render:e=>g_(e.nombrada_por)}];function Lm({options:e}){return a`<${de}
    caption="Opciones del módulo"
    columns=${b_}
    rows=${e}
    rowKey=${o=>o.id}
    empty="Este módulo todavía no tiene opciones."
  />`}function dn({commits:e,shown:o,onShowDiff:r,onRestore:t}){let n=[{key:"date",label:"Fecha",nowrap:!0,render:({commit:i})=>Z(i.date)},{key:"author",label:"Autor",nowrap:!0,render:({commit:i})=>i.author},{key:"operation",label:"Operación",nowrap:!0,render:({commit:i})=>i.operation?a`<code>${i.operation}</code>`:"—"},{key:"subject",label:"Descripción",render:({commit:i})=>i.subject},{key:"sha",label:"Commit",nowrap:!0,render:({commit:i})=>a`<code>${ue(i.sha)}</code>`}];return(r||t)&&n.push({key:"actions",label:"Acciones",nowrap:!0,render:({commit:i,index:s})=>a`<span class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        ${r&&s<e.length-1?a`<${_} variant=${o===i.sha?"primary":"secondary"} onClick=${()=>r(s)}>Ver cambios<//>`:null}
        ${t&&s>0?a`<${_} variant="secondary" onClick=${()=>t(i)}>Volver a esta versión<//>`:null}
      </span>`}),a`<${de}
    caption="Historial de cambios"
    columns=${n}
    rows=${e.map((i,s)=>({commit:i,index:s}))}
    rowKey=${i=>i.commit.sha}
    empty="No hay commits para esta nota."
  />`}function Pm({ids:e}){return e.length?a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
    <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">${e.length===1?"Esta entrada tiene una propuesta pendiente":`Esta entrada tiene ${e.length} propuestas pendientes`}</p>
    <p class="mt-0.5 text-nota">
      ${e.map((o,r)=>a`${r?", ":""}<${Y} key=${o} to=${`/propuestas/${o}`}>${o}<//>`)}. Al aprobarse, se aplica sobre la
      versión de ese momento.
    </p>
  </div>`:null}function pn({rows:e,caption:o}){let r=e.some(t=>t.before!==void 0);return a`<div class="relative overflow-x-auto border rounded-xl border-linea/70 [background:linear-gradient(to_right,_var(--superficie)_30%,_transparent)_left_/_2.5rem_100%_no-repeat_local,_linear-gradient(to_left,_var(--superficie)_30%,_transparent)_right_/_2.5rem_100%_no-repeat_local,_radial-gradient(farthest-side_at_0_50%,_var(--tinta),_transparent)_left_/_0.7rem_100%_no-repeat_scroll,_radial-gradient(farthest-side_at_100%_50%,_var(--tinta),_transparent)_right_/_0.7rem_100%_no-repeat_scroll,_var(--superficie)] shadow-suave group-[&]/listing:border-0 group-[&]/listing:border-t group-[&]/listing:rounded-none group-[&]/listing:border-linea supports-[color:color-mix(in_lab,_red,_red)]:[background:linear-gradient(to_right,_var(--superficie)_30%,_transparent)_left_/_2.5rem_100%_no-repeat_local,_linear-gradient(to_left,_var(--superficie)_30%,_transparent)_right_/_2.5rem_100%_no-repeat_local,_radial-gradient(farthest-side_at_0_50%,_color-mix(in_srgb,_var(--tinta)_20%,_transparent),_transparent)_left_/_0.7rem_100%_no-repeat_scroll,_radial-gradient(farthest-side_at_100%_50%,_color-mix(in_srgb,_var(--tinta)_20%,_transparent),_transparent)_right_/_0.7rem_100%_no-repeat_scroll,_var(--superficie)] group-[&]/listing:shadow-none group-[[aria-busy=true]]/results:[cursor:progress] group-[[aria-busy=true]]/results:opacity-60">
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
  </div>`}function Dm({id:e,query:o,results:r,selected:t,exclude:n,busy:i,invalid:s=!1,describedBy:l,onQuery:p,onSearch:d,onPick:c}){return a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    ${Dr({id:e,query:o,results:r,exclude:[n,t].filter(Boolean),busy:i,invalid:s,describedBy:l,notFound:"La búsqueda no encontró entradas vigentes que puedan reemplazarla.",onQuery:p,onSearch:d,onPick:c})}
    ${t?a`<p>
            La reemplaza: <${Be} id=${t} />
            <${_} variant="ghost" size="sm" onClick=${()=>c("")}>Quitar<//>
          </p>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Ninguna entrada la reemplaza todavía: búsquela por su título o su ID, o déjelo así.</p>`}
  </div>`}var $_=["tipo","nuevo_titulo","destino_modulo","contenido_propuesto","operaciones","reemplazada_por","restringida","motivo"],Ze=e=>`propuesta-${e.replaceAll("_","-")}`,v_={query:"",results:void 0,busy:!1,onQuery:()=>{},onSearch:()=>{}};function Im({kinds:e,initial:o,target:r,state:t,incoming:n,modules:i,replacement:s=v_,draftKey:l,busy:p,error:d,serverFields:c={},onSubmit:u,onCancel:f}){let[m,v]=Te(`${l}:valores`,o),b={...o,...m},[g,x]=$({}),h=we();oo(JSON.stringify(b)!==JSON.stringify(o),br);let y=(T,H)=>{v(A=>({...A,[T]:H,...T==="tipo"&&H==="reemplazar_cuerpo"&&!A.contenido_propuesto?{contenido_propuesto:r.body}:{}})),x(A=>A[T]?{...A,[T]:void 0}:A)},C=T=>{if(T.preventDefault(),p)return;let H=pm(b,r);x(H);let A=$_.find(S=>H[S]);A?h(Ze(A)):u(b)},E=T=>g[T]??c[T],k=(T,H=!1)=>[H?`${Ze(T)}-hint`:"",E(T)?`${Ze(T)}-error`:""].filter(Boolean).join(" ")||void 0,K=[{value:"",label:i?"Elija un módulo":"Cargando los módulos…"},...(i??[]).filter(T=>T.id!==r.module).map(T=>({value:T.id,label:`${T.codigo_modulo??T.id} · ${T.titulo}`}))],D=null;b.tipo==="renombrar"?D=a`<${w} id=${Ze("nuevo_titulo")} label="Nuevo título" hint="El archivo conserva su nombre; el título actual queda como alias." error=${E("nuevo_titulo")}>
      <${q}
        id=${Ze("nuevo_titulo")}
        value=${b.nuevo_titulo}
        onInput=${T=>y("nuevo_titulo",T)}
        maxLength=${on}
        autocomplete="off"
        invalid=${!!E("nuevo_titulo")}
        describedBy=${k("nuevo_titulo",!0)}
      />
    <//>`:b.tipo==="mover"?D=a`<${w} id=${Ze("destino_modulo")} label="Módulo de destino" hint="Un módulo del mismo proyecto." error=${E("destino_modulo")}>
      <${z}
        id=${Ze("destino_modulo")}
        value=${b.destino_modulo}
        onChange=${T=>y("destino_modulo",T)}
        options=${K}
        invalid=${!!E("destino_modulo")}
        describedBy=${k("destino_modulo",!0)}
      />
    <//>`:b.tipo==="archivar"?D=a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">
      Estado actual: ${me("estado",t)}. Al aprobarla queda archivada: sale de las búsquedas y las listas, y sigue en el vault y en el panel.
    </p>`:b.tipo==="eliminar"?D=a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">Al aprobarla, la entrada se borra del vault; si es un documento, también su archivo. El historial de git conserva los dos.</p>
      ${n.length?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">
                ${n.length===1?"Una entrada enlaza":`${n.length} entradas enlazan`} a esta: al eliminarla, sus enlaces quedan rotos. Archivarla la retira sin
                romperlos.
              </p>
              <p><span class="flex flex-wrap gap-x-2 gap-y-1">${n.map(T=>a`<span key=${T}><${Be} id=${T} /></span>`)}</span></p>`:null}`:b.tipo==="reemplazar_cuerpo"?D=a`<${w}
      id=${Ze("contenido_propuesto")}
      label="Contenido propuesto"
      hint="La nota entera en Markdown, con su título: al aprobarla reemplaza el contenido actual."
      error=${E("contenido_propuesto")}
    >
      <${ie}
        id=${Ze("contenido_propuesto")}
        value=${b.contenido_propuesto}
        onInput=${T=>y("contenido_propuesto",T)}
        rows=${14}
        code
        invalid=${!!E("contenido_propuesto")}
        describedBy=${k("contenido_propuesto",!0)}
      />
    <//>`:b.tipo==="cambiar_campos"?D=a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" id=${Ze("operaciones")} tabindex="-1">
      ${b.operaciones.length?a`<${pn} rows=${tn(b.operaciones,r.frontmatter)} caption="Cambios de campos propuestos" />`:null}
      ${E("operaciones")?a`<p class="text-nota font-medium text-error animate-cae" id=${`${Ze("operaciones")}-error`}>${E("operaciones")}</p>`:null}
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Al aprobarla se aplican estos cambios sobre la versión de la entrada de ese momento.</p>
    </div>`:b.tipo==="retirar"?D=a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">
        Al aprobarla, la entrada pasa a obsoleta: sale de las búsquedas y de las listas, y quien la pida por su ID lee cuál la reemplaza. Sigue en el
        vault y en el historial, y una propuesta de reactivar la devuelve.
      </p>
      <${w}
        id=${Ze("reemplazada_por")}
        label="Entrada que la reemplaza (opcional)"
        hint="Al aprobarla, esa entrada la nombra en «Reemplaza a»."
        error=${E("reemplazada_por")}
      >
        <${Dm}
          id=${Ze("reemplazada_por")}
          query=${s.query}
          results=${s.results}
          selected=${b.reemplazada_por}
          exclude=${r.id}
          busy=${s.busy}
          invalid=${!!E("reemplazada_por")}
          describedBy=${k("reemplazada_por",!0)}
          onQuery=${s.onQuery}
          onSearch=${s.onSearch}
          onPick=${T=>y("reemplazada_por",T)}
        />
      <//>`:b.tipo==="reactivar"?D=a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">
      Estado actual: ${me("estado",t)}. Al aprobarla vuelve a vigente: aparece otra vez en las búsquedas y las listas, y la entrada que la
      reemplazaba deja de nombrarla.
    </p>`:b.tipo==="marcar_restringida"&&(D=a`<fieldset class="min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" aria-describedby=${k("restringida")}>
      <legend>Confidencialidad y cumplimiento</legend>
      <${Me}
        id=${Ze("restringida")}
        checked=${b.restringida}
        onChange=${T=>y("restringida",T)}
        label="Restringida: sus lecturas quedan en la auditoría y cada cambio necesita una propuesta"
      />
      <div class="grid gap-1 pl-5">
        ${vr.map(T=>a`<${Me}
            key=${T.name}
            id=${`propuesta-cumplimiento-${T.name}`}
            checked=${b.cumplimiento.includes(T.name)}
            onChange=${H=>y("cumplimiento",H?[...b.cumplimiento,T.name]:b.cumplimiento.filter(A=>A!==T.name))}
            label=${T.label}
          />`)}
      </div>
      ${E("restringida")?a`<p class="text-nota font-medium text-error animate-cae" id=${`${Ze("restringida")}-error`}>${E("restringida")}</p>`:null}
    </fieldset>`);let O=e.filter(T=>T!=="cambiar_campos"||b.operaciones.length>0||b.tipo==="cambiar_campos");return a`<form class=${b.tipo==="reemplazar_cuerpo"?"grid gap-4 max-w-none p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]":"grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]"} onSubmit=${C} noValidate>
    ${d?a`<${L} ...${d} />`:null}
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">La entrada no cambia hasta que otro revisor o administrador apruebe la propuesta; al aprobarla, el cambio se aplica solo.</p>
    <${w} id=${Ze("tipo")} label="Tipo de cambio" error=${E("tipo")}>
      <${z}
        id=${Ze("tipo")}
        value=${b.tipo}
        onChange=${T=>y("tipo",T)}
        options=${[...b.tipo?[]:[{value:"",label:"Elija el cambio"}],...O.map(T=>({value:T,label:rr(T)}))]}
        invalid=${!!E("tipo")}
        describedBy=${k("tipo")}
      />
    <//>
    ${D}
    <${w} id=${Ze("motivo")} label="Motivo" hint="Lo lee quien revisa la propuesta, y queda en ella." error=${E("motivo")}>
      <${ie}
        id=${Ze("motivo")}
        value=${b.motivo}
        onInput=${T=>y("motivo",T)}
        rows=${3}
        maxLength=${or}
        invalid=${!!E("motivo")}
        describedBy=${k("motivo",!0)}
      />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${p}>Enviar la propuesta<//>
      <${_} variant="secondary" disabled=${p} onClick=${f}>Cancelar<//>
    </div>
  </form>`}function Bm({sections:e,draftKey:o,busy:r,error:t,onSubmit:n,onCancel:i}){let[s,l]=Te(`${o}:elegida`,e[0]?.title??""),[p,d]=Te(`${o}:textos`,Object.fromEntries(e.map(h=>[h.title,h.content]))),[c,u]=Te(`${o}:motivo`,""),[f,m]=$({}),v=we(),b=e.filter(h=>p[h.title]!==h.content);oo(b.length>0,br);let g=h=>{if(h.preventDefault(),r)return;let y=b.find(E=>(p[E.title]??"").length>2e5),C={};if(y&&(C.contenido=`«${y.title}» supera ${2e5.toLocaleString("es")} caracteres.`),c.trim().length>co&&(C.motivo=`Escriba hasta ${co} caracteres.`),m(C),y){l(y.title),v("seccion-contenido");return}if(C.motivo){v("seccion-motivo");return}n({operaciones:pd(e,p),motivo:c.trim()})},x=e.map(h=>({value:h.title,label:`${"— ".repeat(Math.max(0,h.level-2))}${h.title}${b.includes(h)?" (modificada)":""}`}));return a`<form class="grid gap-4 max-w-none p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${g} noValidate>
    ${t?a`<${L} ...${t} />`:null}
    <${w} id="seccion-nombre" label="Sección" hint="Se guardan todas las secciones modificadas.">
      <${z} id="seccion-nombre" value=${s} onChange=${l} options=${x} describedBy="seccion-nombre-hint" />
    <//>
    <div class="grid gap-3 @min-[52rem]:grid-cols-2" data-editor>
    <${w}
      id="seccion-contenido"
      label=${`Contenido de «${s}»`}
      hint="En Markdown. Las subsecciones no aparecen aquí y no cambian."
      error=${f.contenido}
    >
      <${ie}
        key=${s}
        id="seccion-contenido"
        value=${p[s]??""}
        onInput=${h=>{d(y=>({...y,[s]:h})),m(y=>({...y,contenido:void 0}))}}
        rows=${14}
        code
        invalid=${!!f.contenido}
        describedBy=${["seccion-contenido-hint",f.contenido?"seccion-contenido-error":""].filter(Boolean).join(" ")}
      />
    <//>
    <section class="grid content-start gap-2.5 max-h-128 p-3.5 overflow-y-auto border rounded-lg border-linea bg-superficie" aria-labelledby="seccion-vista-previa">
      <p class="text-nota font-semibold text-suave" id="seccion-vista-previa">Vista previa</p>
      ${hr({text:p[s]??""})}
    </section>
    </div>
    <${w} id="seccion-motivo" label="Motivo (opcional)" hint="Queda en el historial, con el cambio." error=${f.motivo}>
      <${q}
        id="seccion-motivo"
        value=${c}
        onInput=${h=>{u(h),m(y=>({...y,motivo:void 0}))}}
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
  </form>`}function Om({result:e}){return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="entrada-validacion" aria-live="polite">
    <${P} level=${2} id="entrada-validacion" focusable>Validación<//>
    ${e.valid?a`<p class="px-3 py-2 rounded-lg bg-ok-tenue font-medium text-ok">Cumple el esquema y las reglas del vault, y sus enlaces llevan a notas que existen.</p>`:a`<p class="px-3 py-2 rounded-lg bg-error-tenue font-medium text-error">${X(e.errors.length,"problema","problemas")}</p>
            <ul class="grid gap-1.5 p-0 list-none">
              ${e.errors.map((o,r)=>a`<li key=${r} class="flex flex-wrap items-baseline gap-x-2 gap-y-1 px-3 py-2 rounded-lg bg-hundido [&_code]:px-1 [&_code]:[border-radius:0.25rem] [&_code]:bg-superficie">
                  <code>${o.field}</code>
                  <span class="text-nota text-suave basis-full">${o.message}</span>
                </li>`)}
            </ul>`}
  </section>`}var h_=new Set(["actualizado","actualizado_por"]);function Qi(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").trim().toLowerCase()}function Yi(e){return new Map(pr(e.body).map(o=>[Qi(o.title),o]))}function qm(e){return e==null||e===""?"(sin valor)":Array.isArray(e)?e.map(String).join(`
`):String(e)}function __(e,o){let t=[...new Set([...Object.keys(e.frontmatter),...Object.keys(o.frontmatter)])].filter(l=>!h_.has(l)&&JSON.stringify(e.frontmatter[l])!==JSON.stringify(o.frontmatter[l])),n=Yi(e),i=Yi(o),s=[...new Set([...n.keys(),...i.keys()])].filter(l=>n.get(l)?.content!==i.get(l)?.content).map(l=>i.get(l)?.title??n.get(l)?.title??l);return{fields:t,sections:s}}function Mm(e,o,r){let t=__(e,o),n=new Set(t.sections.map(Qi)),i=Yi(o),s=[];for(let l of r)if(l.op==="replace_section"){let p=Qi(l.seccion);n.has(p)&&s.push({part:`seccion:${p}`,label:l.seccion,mine:l.contenido,theirs:i.get(p)?.content??"(sin valor)"})}else if(t.fields.includes(l.campo)&&!s.some(p=>p.part===`campo:${l.campo}`)){let p=l.op==="set_field"?qm(l.valor):`agregar ${l.destino_id}`;s.push({part:`campo:${l.campo}`,label:Xe(l.campo),mine:p,theirs:qm(o.frontmatter[l.campo])})}return{other:t,clashes:s}}var[y_,x_,w_]=Qa.map(e=>e.value),cn={verificacion:"pendiente"},k_=new Map([["Opciones",{tipo:"opcion"}],["Documentos",{tipo:"documento"}],["Cambios",{tipo:y_}],["Módulos",{tipo:"modulo"}],["Decisiones",{tipo:"decision"}],["Conocimiento por verificar",{...cn,tipo:x_}],["Catálogo por aceptar",{...cn,tipo:w_}],["Pendientes de verificación",cn],["Pendientes",cn]]);function Nm(e,o){let r=k_.get(e.trim());if(!r||!o.project)return;let t=o.type==="modulo"?{proyecto:o.project,modulo:o.id}:{proyecto:o.project};return`/entradas?${new URLSearchParams({...t,...r})}`}function un(e,o){let r=I(e?`${e}?limit=${o}`:null),t=`${e}@${r.data?.commits[0]?.sha??""}`,[n,i]=$({key:"",commits:[],next:void 0}),s=n.key===t?n:{key:t,commits:[],next:r.data?.next_cursor},l=ae(async()=>{if(!e||!s.next)return;let p=await M.get(`${e}?limit=${o}&cursor=${s.next}`);i({key:t,commits:[...s.commits,...p.commits],next:p.next_cursor})});return{data:r.data?{...r.data,commits:[...r.data.commits,...s.commits]}:r.data,loading:r.loading,error:r.error,reload:r.reload,hasMore:!!s.next,busy:l.busy,more:l.run}}var E_={util:"Útil",incorrecta:"Incorrecta",desactualizada:"Desactualizada"};function jm({reads:e,lastRead:o,reports:r=[]}){return e===void 0?null:a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="entrada-uso">
    <h2 id="entrada-uso" class="mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0">Uso</h2>
    <p>${e?`Leída ${X(e,"vez","veces")}; la última, el ${qe(o)}.`:"Nadie la leyó todavía por MCP ni por el panel."}</p>
    ${r.length?a`<ul class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            ${r.map(t=>a`<li>
                <${J} tone=${t.resultado==="util"?"ok":t.atendido?"neutral":"warn"} dot=${!0}>${E_[t.resultado]}<//>
                ${" "}${t.por}, el ${qe(t.en)}${t.nota?`: ${t.nota}`:""}
                ${t.atendido?a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota"> (atendido por ${t.atendido.por})</span>`:null}
              </li>`)}
          </ul>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Sin reportes de quienes la usaron.</p>`}
  </section>`}var S_={comprobada:{tone:"ok",label:"Commits en la rama"},"no-encontrada":{tone:"danger",label:"Commits que no están en la rama"},"sin-acceso":{tone:"warn",label:"Sin acceso al repositorio"},"sin-comprobar":{tone:"neutral",label:"Sin comprobar todavía"}};function Xi(e){if(!e)return null;let o=S_[e.estado]??{tone:"neutral",label:"Sin comprobar todavía"};return a`<${J} tone=${o.tone} dot=${!0}>${o.label}<//>`}function Fm({evidence:e,busy:o=!1,failure:r=null,onCheck:t}){return e?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="entrada-evidencia">
    <h2 id="entrada-evidencia" class="mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0">Evidencia</h2>
    <p>${Xi(e)}${e.comprobada_en?` Comprobada el ${qe(e.comprobada_en)}.`:""}</p>
    ${e.faltan?.length?a`<p>No están en la rama: ${e.faltan.map(n=>a`<code>${n}</code> `)}</p>`:null}
    ${e.motivo?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.motivo}</p>`:null}
    ${e.estado==="no-encontrada"?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Así no se verifica: devuélvala a su autor para que corrija la rama o los commits.</p>`:null}
    ${r?a`<${L} ...${r} />`:null}
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} variant="secondary" busy=${o} onClick=${t}>Comprobar ahora<//></div>
  </section>`:null}var Ji=["fix","funcionalidad","decision","conocimiento","opcion-nueva","arquitectura"],C_=["proyecto","modulo","opcion","documento"],T_=[...Ji,...C_],Zi=[7,14,30],yt=50,es=[{value:"no-encontrada",label:"Commits fuera de su rama"}],os=[{value:"",label:"La creación"},{value:"resolucion",label:"La resolución"}],mn={proyecto:"",modulo:"",autor:"",tipo:"",estado:"",espera:"",evidencia:"",espera_desde:""};function Um(e,o){let r=new URLSearchParams({clase:"conocimiento",limit:String(yt)});return o&&r.set("cursor",String(o)),e.proyecto&&r.set("project",e.proyecto),e.modulo&&r.set("modulo",e.modulo),e.autor&&r.set("autor",e.autor),e.tipo&&r.set("tipo",e.tipo),e.estado&&r.set("estado",e.estado),e.espera&&r.set("espera_min",e.espera),e.evidencia&&r.set("evidencia",e.evidencia),e.espera_desde&&r.set("espera_desde",e.espera_desde),`/verification/queue?${r}`}function Vm(e){return e?`/verification/groups?${new URLSearchParams({project:e})}`:"/verification/groups"}function Hm(e,o){return e.muestra.every(r=>o.includes(r.id))}function Gm(e,o){return{grupo:e.grupo,vistas:e.muestra.map(r=>r.id).filter(r=>o.includes(r))}}function fn(e){return[e.proyecto,e.modulo].filter(Boolean).join(" / ")||"Sin proyecto"}var rs=[{value:"verificado",label:"Verificada: qué se comprobó"},{value:"devuelta",label:"Devuelta al autor: qué está mal o qué falta"},{value:"no-verificable",label:"No verificable: por qué no se puede comprobar"}],zm=20;function Km(e,o){if(!rs.some(r=>r.value===e))return"Elija el veredicto.";if(o.trim().length<zm)return`La nota dice qué se comprobó: ${zm} caracteres o más.`}function Wm(e,o,r){return{expected_version:e.version,operaciones:[{op:"set_verdict",veredicto:o,nota:r.trim()}]}}function Qm(e,o,r=!1){return le(o,"revisor")&&T_.includes(String(e.tipo))&&(e.verificacion==="pendiente"||r)}var xt=50;function Ym(e,o){let r=new URLSearchParams({limit:String(xt)});return o&&r.set("cursor",String(o)),e&&r.set("project",e),`/verification/review?${r}`}function Xm(e){if(e.revisar_en)return e.revision_vencida?{due:!0,text:`Le toca revisarse de nuevo desde el ${he(e.revisar_en)}: si sigue vigente, verifíquela otra vez con lo que comprobó; si no, devuélvala o proponga retirarla.`}:{due:!1,text:`Se revisa de nuevo el ${he(e.revisar_en)}.`}}var A_=4;function Jm(e,o){let r=o.at(-1)?.curacion.veredictos??0,t=o.slice(0,-1).slice(-A_),n=t.length?t.reduce((s,l)=>s+l.curacion.veredictos,0)/t.length:0,i=[`${X(e,"entrada","entradas")} por verificar`,`${X(r,"veredicto","veredictos")} esta semana`];if(e>0&&n>0){let s=Math.ceil(e/n);i.push(s===1?"a este ritmo, alrededor de 1 semana":`a este ritmo, unas ${s} semanas`)}else e>0&&i.push("sin veredictos en las últimas semanas, no hay un plazo que estimar");return i.join(" · ")}function Zm({choice:e,note:o,busy:r=!1,error:t,onChoice:n,onNote:i,onSubmit:s}){let l=Km(e,o);return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="entrada-veredicto">
    <${P} level=${2} id="entrada-veredicto">Verificación<//>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Esta entrada espera el veredicto de un revisor. Diga qué comprobó: la nota queda en la entrada y en su historial.</p>
    <${w} id="veredicto-elegido" label="Veredicto">
      <${z} id="veredicto-elegido" value=${e} onChange=${n} options=${[{value:"",label:"Elija uno"},...rs]} />
    <//>
    <${w} id="veredicto-nota" label="Nota" hint="Qué comprobó, qué está mal o falta, o por qué no se puede comprobar: 20 caracteres o más." error=${t}>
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
  </section>`}function ef({editable:e,editsSections:o,proposes:r,proposesFields:t,retires:n,admin:i}){let s=e?o?"secciones":"campos":void 0,l=[];r&&l.push("proponer"),t&&l.push("proponer-campos"),e&&s!=="campos"&&l.push("campos");let p=["validar"];return i&&p.push("auditoria"),n&&p.push("retirar"),s?{main:s,beside:l,more:p}:{beside:l,more:p}}var R_=30,ts=[{key:"contenido",label:"Contenido"},{key:"ficha",label:"Ficha"},{key:"enlaces",label:"Enlaces"},{key:"historial",label:"Historial"}],L_=[...ts.slice(0,3),{key:"opciones",label:"Opciones"},...ts.slice(3)],P_={campos:"fields",secciones:"sections"};function of(e,o){return e instanceof ce?e.code==="VERSION_CONFLICT"?{...o,error:{...o.error,detail:"Alguien la modificó mientras usted la editaba. Lo que escribió sigue aquí: arriba se ve qué cambió y qué puede hacer."}}:e.code==="SENSITIVE_CHANGE"?{...o,error:{...o.error,detail:"Necesita una propuesta que apruebe otro revisor o administrador."}}:o:o}function D_(e){return e.flatMap(({key:o,value:r})=>{let t=o.split("#")[1]??o;return r&&typeof r=="object"&&!Array.isArray(r)?Object.entries(r).map(([n,i])=>`${t} · ${n}: ${Array.isArray(i)?i.join(", "):String(i)}`):[`${t}: ${String(r)}`]}).join(`
`)}function I_(e,o){let{tipo:r,usuario:t,codigo:n}=e.frontmatter;if(r==="propuesta")return{to:`/propuestas/${e.id}`,label:"Revisar la propuesta"};if(r==="documento")return{to:`/documentos/${e.id}`,label:"Abrir el documento"};if(r==="proyecto"&&typeof n=="string")return{to:`/proyectos/${n}`,label:"Abrir el proyecto"};if(o&&r==="usuario"&&typeof t=="string")return{to:`/usuarios/${t}`,label:"Abrir el usuario"}}function rf(e){return{id:e.id,version:e.version,title:String(e.frontmatter.titulo??""),module:so(e.frontmatter.modulo),body:e.body,frontmatter:e.frontmatter}}function B_(e){return e?e.due?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">${e.text}</p>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.text}</p>`:null}function tf({params:e}){let o=e.id??"",r=Ve.test(o),t=`/entries/${o}`,n=ye(),i=le(n?.user.role??"","admin"),s=I(r?t:null),[l,p]=Te(`entrada:${o}:modo`,P_[e.editar??""]??"view"),[d,c]=$("contenido"),[u,f]=$(!1),m=un(r&&d==="historial"?`${t}/history`:null,R_),[v,b]=$(null),[g,x]=$(null),[h,y]=$(null),[C,E]=$(!1),[k,K]=$(""),[D,O]=$(""),T=ae(async()=>{let re=k.trim();if(re.length<10||re.length>1e3){O("Escriba la pregunta, de 10 a 1000 caracteres.");return}let ve=await M.post(`/entries/${o}/pregunta`,{texto:re});V({kind:"ok",title:"Pregunta enviada",detail:`${ve.para} la ve en sus avisos.`}),E(!1),K("")}),[H,A]=$(""),[S,N]=$(""),[F,oe]=$(null),[fe,j]=$(null),[W,se]=$(!1),[_e,B]=$(0),[ne,Ae]=$(Mr("",{})),[Ee,ge]=Te(`entrada:${o}:campos-propuesta`,!1),He=ht(),$o=ht(),vo=we(),R=s.data,te=I(r?`/proposals?${new URLSearchParams({estado:"pendiente",entrada:o,limit:"5"})}`:null),be=R?nd(R.frontmatter):void 0,Ne=typeof R?.frontmatter.tipo=="string"?R.frontmatter.tipo:"",Ue=I(l==="propose"&&be&&We.test(be)?`/projects/${be}/modules`:null),To=R?.frontmatter.commits,nr=d==="ficha"&&Array.isArray(To)&&To.length>0&&!ci(R?.frontmatter??{},void 0)||l==="fields"&&Ne==="modulo",Tt=I(nr&&be&&We.test(be)?`/projects/${be}`:null),At=R?ci(R.frontmatter,Tt.data?.ficha.frontmatter.repositorios):void 0,yr=Tt.data?.ficha.frontmatter.repositorios,U=I(l==="fields"&&Ne==="proyecto"?"/config":null),pe=I(r&&d==="opciones"&&Ne==="modulo"&&be&&We.test(be)?`/projects/${be}/modules/${o}/options`:null),je=()=>{s.reload(),m.reload(),b(null),x(null)},ro=re=>{p(re),vo(eo)},no=()=>ro("view"),Mo=()=>{Ao.clear(),j(null),s.reload(),no()},Ao=xe(async re=>{if(R){if(oe(re),j(null),re.operaciones.length){let ve=await Cs(R,re);V(ve.sin_cambios?{kind:"ok",title:"No había cambios que guardar"}:{kind:"ok",title:"Cambios guardados",detail:`Commit ${ue(ve.commit)}`}),je()}else V({kind:"ok",title:"No había cambios que guardar"});no()}},of),Cs=async(re,ve)=>{try{return await M.patch(t,{expected_version:re.version,operaciones:ve.operaciones,...ve.motivo?{motivo:ve.motivo}:{}})}catch(uo){if(uo instanceof ce&&uo.code==="VERSION_CONFLICT"&&R){let Wr=await M.get(t);j({...Mm(R,Wr,ve.operaciones),fresh:Wr,change:ve})}throw uo}},Ts=ae(async()=>{if(!fe)return;let re=await Cs(fe.fresh,fe.change);V({kind:"ok",title:"Cambios guardados sobre la versión nueva",detail:`Commit ${ue(re.commit??"")}`}),j(null),Ao.clear(),je(),no()}),Hr=re=>{Ao.clear(),xr.clear(),ge(!1),Ae(re),ro("propose")},Rt=e.retirar_a_favor_de??"",[As,Ib]=$(!1);Q(()=>{!R||As||!Ve.test(Rt)||Rt===R.id||(Ib(!0),Hr(dm(R.frontmatter,Rt)))},[R,Rt,As]);let Rs=()=>{xr.clear(),s.reload(),no()},Ls=re=>{ge(re),ro("fields")},Bb=re=>{if(R){if(!re.operaciones.length){V({kind:"ok",title:"No había cambios que proponer"});return}Hr(zi("cambiar_campos",re,R.body,R.frontmatter))}},xr=xe(async re=>{if(!R)return;let ve=io(),uo=await M.post("/proposals",cm(re,rf(R)));V({kind:"ok",title:`Propuesta ${uo.id} creada`,detail:uo.aviso??"La aprueba o la rechaza otro revisor o administrador."}),ho(null),No(ve,`/propuestas/${uo.id}`)},of),[Sn,Ps]=$(""),[Ds,Is]=$(""),[Ob,Bs]=$(void 0),[Cn,qb]=$(null),Os=ae(async()=>{if(!R)return;Bs(void 0);try{await M.patch(t,Wm(R,Sn,Ds)),V({kind:"ok",title:{verificado:"Entrada verificada",devuelta:"Entrada devuelta a su autor","no-verificable":"Entrada marcada como no verificable"}[Sn]??"Veredicto guardado",detail:R.id})}catch(ve){throw ve instanceof ce&&ve.code==="VERSION_CONFLICT"&&s.reload(),ve instanceof ce&&(ve.code==="OWN_ENTRY"||ve.code==="EVIDENCE_NOT_FOUND")&&Bs(ve.message),ve}Ps(""),Is(""),je();let re=await M.get("/verification/queue?clase=conocimiento&limit=5").catch(()=>{});qb(re?.results?.find(ve=>ve.id!==R.id&&ve.autor!==n?.user.user)??null)}),qs=ae(async()=>{await M.post(`${t}/evidence/check`),s.reload()}),Ms=ae(async()=>{x(await M.post(`${t}/validate`)),vo("entrada-validacion")}),Ns=ae(async re=>{let ve=m.data?.commits??[],uo=ve[re],Wr=ve[re+1];if(!uo||!Wr)return;let Kb=await M.get(`${t}/history?limit=1&from=${Wr.sha}&to=${uo.sha}`);b({sha:uo.sha,title:`Cambios del commit ${ue(uo.sha)} (${Z(uo.date)}, ${uo.author})`,diff:Kb.diff??{diff:"",truncated:!1}}),vo("entrada-diff")}),js=ae(async re=>{if(!R)return;let ve=await M.post(`${t}/restore`,{commit:re.sha,expected_version:R.version,motivo:H.trim()});V({kind:"ok",title:"Versión restaurada",detail:`Quedó como en ${ue(re.sha)}; commit ${ue(ve.commit)}.`}),je()}),Mb=re=>{A(""),N(""),y(re)},Nb=async()=>{if(!h)return;let re=H.trim();if(re.length<5||re.length>co){N(`Explique el motivo en 5 a ${co} caracteres: queda en el historial.`),vo("restaurar-motivo");return}await js.run(h),y(null)};if(!r)return a`<${ee} title="Entrada">
      <${Pe} title="No existe esa entrada."><${Y} to="/entradas">Volver a Entradas<//><//>
    <//>`;let Gr=R?String(R.frontmatter.titulo??o):o,Lt=!!(R&&mi(Ne)),Fs=ui(Ne),Ro=R&&!Lt?"view":l,Tn=R&&!R.truncated?dd(R.body):[],An=R?I_(R,i):void 0,wr=R&&Lt?im(R.frontmatter,n?.user.role??"",R.truncated,R.contiene??0):[],zs=R?rf(R):void 0,Rn=Ao.failure&&F?lm(Ao.failure.suggestion,F.operaciones):void 0,Us=Rn&&wr.includes(Rn)?Rn:void 0,Vs=Ao.failure?{...Ao.failure.error,...Us&&R&&F?{action:{label:"Proponer este cambio",onClick:()=>Hr(zi(Us,F,R.body,R.frontmatter))}}:{}}:null,jb=!!(R&&wr.includes("cambiar_campos")&&sm(R.frontmatter)),Fb=(te.data?.propuestas??[]).map(re=>re.id),Kr=s.loading&&!R?a`<${G} label="Cargando la entrada" />`:null,Ln=R?Bd(`entrada:${o}@`,`entrada:${o}@${R.version}`):[],zb=Ln.length?a`<section class="group/banner-warn p-4 px-3.5 py-2.5 border border-linea/70 rounded-lg bg-aviso-tenue shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="note">
        <p>Hay cambios sin guardar escritos sobre una versión anterior de esta entrada: la entrada cambió desde entonces. Compárelos con la actual y vuelva a hacerlos si hace falta.</p>
        ${W?a`<pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${D_(Ln)}</pre>`:null}
        <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${_} variant="secondary" onClick=${()=>se(!W)}>${W?"Ocultar lo que había escrito":"Ver lo que había escrito"}<//>
          <${_}
            variant="secondary"
            onClick=${()=>{Od(Ln.map(re=>re.key)),se(!1),B(_e+1)}}
          >
            Descartarlos
          <//>
        </div>
      </section>`:null,Hs=fe&&(Ro==="fields"||Ro==="sections")?a`<${Rm} conflict=${fe} busy=${Ts.busy} onApply=${()=>Ts.run()} onDiscard=${Mo} />`:null,Pn=R?`entrada:${o}@${R.version}`:"";if(R&&Ro==="fields")Kr=a`${Hs}${Ee?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Los cambios no se guardan aquí: al continuar, forman una propuesta que aprueba otro revisor o administrador.</p>`:null}
      <${Wc}
        fields=${ta(Ne,R.frontmatter,{repositorios:Array.isArray(yr)?yr.map(String):[],areas:U.data?.areas??[]})}
        draftKey=${`${Pn}#campos${Ee?"-propuesta":""}`}
        entryId=${R.id}
        search=${$o}
        busy=${Ao.busy}
        error=${Ee?null:Vs}
        onSubmit=${Ee?Bb:Ao.submit}
        onCancel=${Mo}
      />`;else if(R&&Ro==="sections")Kr=Tn.length?a`${Hs}<${Bm}
          sections=${Tn}
          draftKey=${`${Pn}#secciones`}
          busy=${Ao.busy}
          error=${Vs}
          onSubmit=${Ao.submit}
          onCancel=${Mo}
        />`:a`<${Pe} title="Esta nota no tiene secciones que se puedan editar aquí."><${_} variant="secondary" onClick=${Mo}>Volver<//><//>`;else if(R&&zs&&Ro==="propose")Kr=wr.length?a`<${Im}
          kinds=${wr}
          initial=${ne}
          target=${zs}
          state=${R.frontmatter.estado}
          incoming=${R.links.in}
          modules=${Ue.data??void 0}
          replacement=${{...He,onSearch:()=>He.onSearch()}}
          draftKey=${`${Pn}#propuesta`}
          busy=${xr.busy}
          error=${xr.failure?.error??null}
          serverFields=${xr.failure?.fields}
          onSubmit=${xr.submit}
          onCancel=${Rs}
        />`:a`<${Pe} title="Sobre esta nota no se proponen cambios desde aquí."><${_} variant="secondary" onClick=${Rs}>Volver<//><//>`;else if(R){let re=a`<${Sm}
      body=${R.body}
      title=${Gr}
      truncated=${R.truncated}
      raw=${u}
      onRaw=${f}
      known=${[...R.links.out,R.id]}
      viewLink=${ve=>Nm(ve,{id:R.id,type:Ne,project:be})}
    />`;d==="ficha"&&(re=a`<${Fc} frontmatter=${R.frontmatter} path=${R.ruta} repository=${At} />`),d==="enlaces"&&(re=a`<${Tm} outgoing=${R.links.out} incoming=${R.links.in} />`),d==="opciones"&&(re=a`${pe.error?a`<${L} ...${pe.error} onRetry=${pe.reload} />`:null}
        ${pe.data?a`<${Lm} options=${pe.data.results} />`:pe.loading?a`<${G} label="Cargando las opciones" />`:null}`),d==="historial"&&(re=a`${m.error?a`<${L} ...${m.error} onRetry=${m.reload} />`:null}
        ${m.data?a`<${dn} commits=${m.data.commits} shown=${v?.sha} onShowDiff=${Ns.run} onRestore=${i?Mb:void 0} />
                ${m.hasMore?a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} variant="secondary" busy=${m.busy} onClick=${()=>m.more()}>Ver más<//></div>`:null}`:m.loading?a`<${G} label="Cargando el historial" />`:null}
        ${Ns.busy?a`<${G} label="Cargando los cambios" />`:null}
        ${v?a`<div id="entrada-diff" tabindex="-1"><${an} title=${v.title} diff=${v.diff.diff} truncated=${v.diff.truncated} /></div>`:null}`),Kr=a`${R.aviso?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
              ${R.aviso}${R.reemplazada_por?a` <${Y} to=${`/entradas/${R.reemplazada_por}`}>Abrir ${R.reemplazada_por}<//>`:null}
            </p>`:null}
      ${B_(Xm(R))}
      <${Pm} ids=${Fb} />
      ${g?a`<${Om} result=${g} />`:null}
      <div class="grid items-start gap-5 @min-[45rem]:[grid-template-columns:minmax(0,_1fr)_15.5rem] @min-[58rem]:[grid-template-columns:minmax(0,_1fr)_18.5rem]">
        <div class="group/detail-main grid gap-3.5 min-w-0 [&_[role=tabpanel]]:p-4 [&_[role=tabpanel]]:border [&_[role=tabpanel]]:rounded-xl [&_[role=tabpanel]]:border-linea/70 [&_[role=tabpanel]]:bg-superficie [&_[role=tabpanel]]:shadow-suave">
          <${bo} id="entrada" label="Partes de la entrada" tabs=${Ne==="modulo"?L_:ts} current=${d} onChange=${c}>${re}<//>
        </div>
        <aside class="group/detail-rail grid gap-3.5 min-w-0" aria-label="Verificación y uso">
          ${Cn?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
                  <${P} level=${3}>Siguiente por verificar<//>
                  <p>${Cn.titulo}</p>
                  <div><${Y} to=${`/entradas/${Cn.id}`} variant="primary">Abrir la siguiente<//></div>
                </section>`:null}
          ${Qm(R.frontmatter,n?.user.role??"",R.revision_vencida===!0)?a`<${Zm}
                choice=${Sn}
                note=${Ds}
                busy=${Os.busy}
                error=${Ob}
                onChoice=${Ps}
                onNote=${Is}
                onSubmit=${Os.run}
              />`:null}
          ${le(n?.user.role??"","revisor")?a`<${Fm} evidence=${R.evidencia} busy=${qs.busy} onCheck=${qs.run} />`:null}
          <${jm} reads=${R.lecturas} lastRead=${R.ultima_lectura} reports=${R.reportes} />
        </aside>
      </div>`}let Pt=ef({editable:Lt,editsSections:Lt&&Tn.length>0,proposes:wr.length>0,proposesFields:jb,retires:wr.includes("retirar"),admin:i}),Gs=(re,ve)=>R?re==="secciones"?a`<${_} key=${re} variant=${ve} onClick=${()=>ro("sections")}>Editar secciones<//>`:re==="campos"?a`<${_} key=${re} variant=${ve} onClick=${()=>Ls(!1)}>Editar campos<//>`:re==="proponer"?a`<${_} key=${re} variant=${ve} onClick=${()=>Hr(Mr("",R.frontmatter))}>Proponer un cambio<//>`:re==="proponer-campos"?a`<${_} key=${re} variant=${ve} onClick=${()=>Ls(!0)}>Proponer un cambio de campos<//>`:null:null,Ks=R?{validar:{key:"validar",label:Ms.busy?"Validando…":"Validar",onSelect:Ms.run},auditoria:{key:"auditoria",label:"Ver en la auditoría",to:va({entrada:R.id})},retirar:{key:"retirar",label:"Retirar esta entrada",danger:!0,onSelect:()=>Hr(Mr("retirar",R.frontmatter))},preguntar:{key:"preguntar",label:"Preguntar al autor",onSelect:()=>E(!0)}}:{},Dn=typeof R?.frontmatter.creado_por=="string"?/^\[\[USR-([^\]|#]+)/.exec(R.frontmatter.creado_por)?.[1]??"":"",Ub=!!(Dn&&Dn!==n?.user.user),Vb=R&&Ro==="view"?a`<${ea} id="entrada-mas" items=${[...Pt.more,...Ub?["preguntar"]:[]].flatMap(re=>Ks[re]?[Ks[re]]:[])} />
          ${An?a`<${Y} to=${An.to} variant="secondary">${An.label}<//>`:null}
          ${Pt.beside.map(re=>Gs(re,"secondary"))}
          ${Pt.main?Gs(Pt.main,"primary"):null}`:null,In=R?R.frontmatter.estado_cambio??R.frontmatter.estado_decision??R.frontmatter.estado_proyecto:void 0,Bn=R?.frontmatter.estado,Hb=R&&Ro==="view"?a`<${J}>${Ge(Ne)}<//>
          ${In?a`<${xo} value=${In} />`:null}
          ${!In||Bn&&Bn!=="vigente"?a`<${xo} value=${Bn} />`:null}
          ${R.frontmatter.verificacion?a`<${So} value=${R.frontmatter.verificacion} />`:null}`:null,Gb=R&&Ro==="view"?a`<code class="text-nota text-suave">${R.id}</code>
          <${fm} steps=${Nc(R.frontmatter)} />
          ${Fs?a`<span>No se edita aquí: ${Fs}.</span>`:null}`:null,Dt=`Editar ${Gr}`;return Ro==="view"?Dt=Gr:Ro==="propose"?Dt=`Proponer un cambio en ${Gr}`:Ro==="fields"&&Ee&&(Dt=`Proponer un cambio de campos en ${Gr}`),a`<${ee} title=${Dt} badges=${Hb} meta=${Gb} mark=${a`<${Eo} type=${Ne} size="lg" />`} actions=${Vb}>
    ${s.error?a`<${L} ...${s.error} onRetry=${s.reload} />`:null}
    ${zb}
    ${Kr}
    <${ke}
      id="restaurar"
      open=${h!==null}
      title="¿Volver a esta versión?"
      description=${h?`La nota queda como la dejó el commit ${ue(h.sha)} (${Z(h.date)}). Es un cambio nuevo: el historial conserva todo.`:""}
      confirmLabel="Restaurar"
      busy=${js.busy}
      onConfirm=${Nb}
      onCancel=${()=>y(null)}
    >
      <${w} id="restaurar-motivo" label="Motivo" error=${S}>
        <${ie}
          id="restaurar-motivo"
          value=${H}
          onInput=${re=>{A(re),N("")}}
          rows=${3}
          maxLength=${co}
          invalid=${!!S}
          describedBy=${S?"restaurar-motivo-error":void 0}
          required
        />
      <//>
    <//>
    <${ke}
      id="preguntar"
      open=${C}
      title="Preguntar al autor"
      description=${`La pregunta le llega a ${Dn} en sus avisos, en el panel y en Claude Code.`}
      confirmLabel="Enviar la pregunta"
      busy=${T.busy}
      onConfirm=${()=>T.run()}
      onCancel=${()=>E(!1)}
    >
      <${w} id="preguntar-texto" label="Pregunta" error=${D}>
        <${ie}
          id="preguntar-texto"
          value=${k}
          onInput=${re=>{K(re),O("")}}
          rows=${4}
          maxLength=${1e3}
          invalid=${!!D}
          describedBy=${D?"preguntar-texto-error":void 0}
          required
        />
      <//>
    <//>
  <//>`}var O_={construido:{label:"Construido",tone:"ok"},sin_cambios:{label:"Sin cambios",tone:"neutral"},error:{label:"Error",tone:"danger"}},q_={sondeo:"Sondeo",panel:"Panel",webhook:"Webhook"};function af({jobs:e}){return a`<${de}
    caption="Últimos trabajos del constructor"
    columns=${[{key:"inicio",label:"Inicio",nowrap:!0,render:r=>Z(r.inicio)},{key:"repositorio",label:"Repositorio",render:r=>a`<span class="block font-medium group-[&]/row-link:font-semibold group-[&]/row-link:text-tinta group-[:hover]/row-link:text-accion group-[:hover]/row-link:underline">${r.proyecto} · ${r.repo}</span>
          <span class="block text-nota text-tenue">${r.rama}${r.commit?a` · <code>${ue(r.commit)}</code>`:null}</span>`},{key:"origen",label:"Origen",nowrap:!0,render:r=>q_[r.origen]??r.origen},{key:"resultado",label:"Resultado",render:r=>{let t=O_[r.resultado]??{label:r.resultado,tone:"neutral"};return a`<${J} tone=${t.tone} dot>${t.label}<//>${r.de_cero?a`<span class="block text-nota text-tenue">de cero</span>`:null}
          ${r.error?a`<span class="block text-nota text-tenue">${r.error}</span>`:null}`}},{key:"duracion",label:"Duración",nowrap:!0,render:r=>`${(r.duracion_ms/1e3).toLocaleString("es",{maximumFractionDigits:1})} s`}]}
    rows=${e}
    rowKey=${r=>`${r.proyecto}/${r.repo}@${r.rama}:${r.inicio}`}
    empty="El constructor todavía no informó trabajos."
  />`}function nf({process:e,now:o,busy:r,onAction:t}){let n=Xp(e.estado),i=e.estado==="encendido",s=e.desde?a` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${yo(e.desde,o)} (${Z(e.desde)})</span>`:null,l=[{label:"Proceso",value:a`<${J} tone=${n.tone} dot>${n.label}<//>${i&&e.pid?a` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">proceso ${e.pid}</span>`:null}${s}`}];return e.estado==="reiniciando"&&e.proximo_intento&&l.push({label:"Próximo intento",value:a`${Z(e.proximo_intento)} <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">(intento ${e.intento??1} seguido)</span>`}),e.mensaje&&l.push({label:"Motivo",value:e.mensaje}),l.push({label:"Carpeta de espejos",value:a`<code>${e.espejos}</code>`},{label:"graphify",value:a`<code>${e.graphify.programa}</code>${e.graphify.version?a` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">versión ${e.graphify.version}</span>`:null}`}),a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <${$e} items=${l} />
    ${t?a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
            ${i||e.estado==="reiniciando"?a`<${_} variant="secondary" busy=${r==="reiniciar"} disabled=${r!==void 0} onClick=${()=>t("reiniciar")}>Reiniciar<//>
                    <${_} variant="danger" busy=${r==="detener"} disabled=${r!==void 0} onClick=${()=>t("detener")}>Detener<//>`:a`<${_} busy=${r==="encender"} disabled=${r!==void 0} onClick=${()=>t("encender")}>Encender<//>`}
          </div>`:null}
    <${P} level=${3}>Registro<//>
    ${e.registro.length?a`<pre class="max-h-80 m-0 p-3.5 wrap-anywhere overflow-y-auto border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap" tabindex="0" aria-label="Últimas líneas del constructor">${e.registro.join(`
`)}</pre>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Sin líneas todavía: aparecen cuando el constructor arranca.</p>`}
  </div>`}var sf=[{field:"intervaloMinutos",label:"Revisar cada (minutos)",hint:"Cada cuánto pregunta a GitLab por cada repositorio; un proyecto puede tener los suyos.",type:"number",min:"1",max:"1440"},{field:"paralelo",label:"Trabajos a la vez",hint:"Cuántos repositorios mira o construye al mismo tiempo.",type:"number",min:"1",max:"16"},{field:"pesados",label:"Pesados a la vez",hint:"Cuántos de esos pueden ser construcciones pesadas; el resto queda para las livianas.",type:"number",min:"1",max:"16"},{field:"umbralPesadoMinutos",label:"Pesada desde (minutos)",hint:"Una construcción es pesada si la última de su repositorio tardó más, o si nunca se hizo.",type:"number",min:"1",max:"600"},{field:"ventana_desde",label:"Ventana: desde",hint:"Las reconstrucciones de cero programadas de los pesados esperan esta franja.",type:"time"},{field:"ventana_hasta",label:"Ventana: hasta",hint:"Puede pasar la medianoche; la misma hora dos veces es cualquier hora.",type:"time"},{field:"reconstruirCadaDias",label:"De cero cada (días)",hint:"Aunque no cambie nada, cada cuántos días se construye de cero.",type:"number",min:"1",max:"365"},{field:"horaReconstruccion",label:"Desde la hora",hint:"A partir de qué hora de ese día (0 a 23).",type:"number",min:"0",max:"23"}];function lf({initial:e,busy:o,error:r,onSubmit:t}){let[n,i]=$(e),[s,l]=$({}),p=we();return a`<form class="grid gap-4 max-w-none p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${c=>{if(c.preventDefault(),o)return;let u=mc(n);l(u);let f=sf.find(({field:m})=>u[m]);f?p(`constructor-${f.field}`):t(n)}} noValidate>
    ${r?a`<${L} ...${r} />`:null}
    <div class="group/grid grid items-start gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(19rem,_100%),_1fr))]">
      ${sf.map(({field:c,label:u,hint:f,type:m,min:v,max:b})=>{let g=`constructor-${c}`;return a`<${w} key=${c} id=${g} label=${u} hint=${f} error=${s[c]}>
          <${q}
            id=${g}
            type=${m}
            min=${v}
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
  </form>`}function df({builder:e,now:o}){let r=oc(e.gitlab,o),t=e.latido?a`${yo(e.latido,o)} <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">(${Z(e.latido)})</span>`:a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">nunca informó</span>`,{constructor:n}=e,i=(e.en_curso??[]).filter(l=>l.fase==="construir"),s=e.en_espera??[];return a`<${$e}
    items=${[{label:"Último informe",value:e.sin_latido?a`<${J} tone="danger" dot>Sin latido<//> ${t}`:e.esperado?a`<${J} tone="ok" dot>Vivo<//> ${t}`:t},{label:"Construyendo",value:i.length?a`<ul class="grid gap-1 p-0 list-none">
              ${i.map(l=>a`<li key=${`${l.proyecto}/${l.repo}`}><strong>${l.proyecto}/${l.repo}</strong>: ${Ta(l,o)}</li>`)}
            </ul>`:a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">nada en este momento</span>`},{label:"En espera",value:s.length?a`<ul class="grid gap-1 p-0 list-none">
              ${s.map(l=>a`<li key=${`${l.proyecto}/${l.repo}`}>${l.proyecto}/${l.repo} <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">(${Zp(l.motivo)})</span></li>`)}
            </ul>`:a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">nada</span>`},{label:"Pedidos del panel",value:String(e.cola.length)},{label:"GitLab",value:a`<${J} tone=${r.tone} dot>${r.label}<//> <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${r.detail}</span>`},{label:"graphify",value:e.graphify??"—"},{label:"Espejos",value:Ai(e.espejos_bytes)},{label:"Disco libre",value:Ai(e.disco_libre_bytes)},{label:"Cómo trabaja",value:ec(n)},{label:"Webhook de GitLab",value:a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Sin activar: espera que TI permita a GitLab llamar al servidor (SC-2026-005).</span>`}]}
  />`}function M_({id:e,values:o,errors:r,replacing:t,suggestions:n,onChange:i}){let s=l=>`${e}-${l}-hint${r[l]?` ${e}-${l}-error`:""}`;return a`
    ${t?null:a`<${w}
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
    <${w} id=${`${e}-token`} label="Token" hint="Con read_repository. No se vuelve a mostrar." error=${r.token}>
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
    <${w} id=${`${e}-usuario`} label="Usuario" hint="El de un deploy token (gitlab+deploy-token-…), o oauth2 con un token de acceso." error=${r.usuario}>
      <${q}
        id=${`${e}-usuario`}
        value=${o.usuario}
        onInput=${l=>i({usuario:l})}
        invalid=${!!r.usuario}
        describedBy=${s("usuario")}
      />
    <//>
    <${w} id=${`${e}-vence_en`} label="Vence" hint="Opcional: avisa 14 días antes." error=${r.vence_en}>
      <${q}
        id=${`${e}-vence_en`}
        type="date"
        value=${o.vence_en}
        onInput=${l=>i({vence_en:l})}
        invalid=${!!r.vence_en}
        describedBy=${s("vence_en")}
      />
    <//>
    <${w} id=${`${e}-nota`} label="Nota" hint="Opcional: quién lo creó en GitLab, para qué." error=${r.nota}>
      <${q}
        id=${`${e}-nota`}
        value=${o.nota}
        onInput=${l=>i({nota:l})}
        invalid=${!!r.nota}
        describedBy=${s("nota")}
      />
    <//>`}function pf({id:e,initial:o,replacing:r,suggestions:t,busy:n,submitLabel:i,onSubmit:s,onCancel:l}){let[p,d]=$(o),[c,u]=$({});return a`<form class="grid gap-4 max-w-3xl @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${async m=>{if(m.preventDefault(),n)return;let v=ic(p,{replacing:r});u(v),!Object.keys(v).length&&await s(p)&&d(r?{...p,token:""}:{...Aa})}} noValidate>
    <${M_}
      id=${e}
      values=${p}
      errors=${c}
      replacing=${r}
      suggestions=${t}
      onChange=${m=>{d(v=>({...v,...m})),u({})}}
    />
    <div class="group/actions flex flex-wrap items-center gap-2 justify-end group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      ${l?a`<${_} variant="secondary" onClick=${l}>Cancelar<//>`:null}
      <${_} type="submit" busy=${n}>${i}<//>
    </div>
  </form>`}function N_(e){if(!e.vence_en)return a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">—</span>`;let o=e.dias_para_vencer??0;return o<0?a`<${J} tone="danger" dot>Vencida<//> <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.vence_en}</span>`:o<=14?a`<${J} tone="warn" dot>En ${o} días<//> <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.vence_en}</span>`:e.vence_en}function cf({view:e,busy:o,onAdd:r,onReplace:t,onRemove:n}){let[i,s]=$(null),l=e.credenciales.find(d=>d.id===i),p=[{key:"alcance",label:"Alcance",render:d=>a`<code>${d.alcance}</code>`},{key:"usuario",label:"Usuario",render:d=>d.usuario},{key:"repos",label:"Repositorios",render:d=>d.repos.length?a`<span title=${d.repos.map(Oo).join(`
`)}>${d.repos.length}</span>`:a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">ninguno</span>`},{key:"gitlab",label:"GitLab",render:d=>{let c=nc(d.gitlab?.estado);return a`<${J} tone=${c.tone} dot>${c.label}<//>${d.gitlab?a` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${Z(d.gitlab.en)}</span>`:null}`}},{key:"vence",label:"Vence",render:N_},{key:"cargada",label:"Cargada",render:d=>a`${d.cargada_por} <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${Z(d.cargada_en)}</span>`},{key:"acciones",label:"Acciones",nowrap:!0,render:d=>a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${_} size="sm" variant="secondary" onClick=${()=>s(d.id)}>Reemplazar token<//>
          <${_} size="sm" variant="danger" busy=${o===d.id} onClick=${()=>n(d)}>Quitar<//>
        </div>`}];return a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      ${e.modo==="cuenta"?"Sin credenciales cargadas, el constructor entra a GitLab con la cuenta de Windows del servidor (su git y su administrador de credenciales). Con una o más, cada repositorio usa la de su grupo y uno sin credencial no se trae.":"Cada repositorio usa la credencial de su grupo (el alcance más largo que lo contiene); uno sin credencial no se trae. Los tokens no se vuelven a mostrar."}
    </p>
    <${de}
      caption="Credenciales de GitLab"
      columns=${p}
      rows=${e.credenciales}
      rowKey=${d=>d.id}
      empty="Sin credenciales cargadas"
    />
    ${e.modo==="panel"&&e.sin_credencial.length?a`<div class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="note">
            <${J} tone="danger" dot>${e.sin_credencial.length} sin credencial<//>
            <p>Estos repositorios no se traen de GitLab hasta que una credencial los cubra: ${e.sin_credencial.map(Oo).join(", ")}.</p>
          </div>`:null}
    ${l?a`<${P} level=${3}>Reemplazar el token de ${l.alcance}<//>
            <${pf}
              key=${l.id}
              id=${`credencial-${l.id}`}
              initial=${{...Aa,alcance:l.alcance,usuario:l.usuario,nota:l.nota??"",vence_en:l.vence_en??""}}
              replacing=${!0}
              suggestions=${[]}
              busy=${o===l.id}
              submitLabel="Reemplazar"
              onSubmit=${async d=>{let c=await t(l,d);return c&&s(null),c}}
              onCancel=${()=>s(null)}
            />`:a`<${P} level=${3}>Cargar una credencial<//>
            <${pf}
              id="credencial-nueva"
              initial=${Aa}
              replacing=${!1}
              suggestions=${e.sugeridos}
              busy=${o==="nueva"}
              submitLabel="Cargar"
              onSubmit=${r}
            />`}
  </div>`}var wt=e=>`${e.proyecto}/${e.repo}@${e.rama}`;function j_(e,o){if(e.en_curso?.fase==="construir")return Ta(e.en_curso,o,e.ultima_construccion_ms);if(e.pedido)return`${e.pedido.modo==="actualizar"?"actualización pedida":"reconstrucción pedida"} por ${e.pedido.pedido_por} ${yo(e.pedido.pedido_en,o)}`;if(e.estado==="en_cola")return"espera un lugar para construcciones pesadas";if(e.estado==="fallido"&&e.ultimo_trabajo?.error)return e.ultimo_trabajo.error;if(!e.grafo)return"todavía sin grafo";if(!e.activo)return"fuera del plan del constructor"}function Fr({rows:e,now:o,showProject:r=!0,busyKey:t,onUpdate:n,onRebuild:i,onRemove:s,empty:l="Todavía no hay grafos de código."}){let p=[...r?[{key:"proyecto",label:"Proyecto",nowrap:!0,render:d=>d.proyecto}]:[],{key:"repositorio",label:"Repositorio",render:d=>a`<span class="block font-medium group-[&]/row-link:font-semibold group-[&]/row-link:text-tinta group-[:hover]/row-link:text-accion group-[:hover]/row-link:underline">${d.repo==="_contratos"?"Contratos entre repositorios":d.repo}</span>
          <span class="block text-nota text-tenue">${d.rama||"rama por omisión"}</span>`},{key:"commit",label:"Commit",nowrap:!0,render:d=>d.grafo?a`<code>${ue(d.grafo.commit)}</code>${d.grafo.fecha_commit?a`<span class="block text-nota text-tenue">${qe(d.grafo.fecha_commit)}</span>`:null}`:"—"},{key:"enviado",label:"Enviado",nowrap:!0,render:d=>d.grafo?yo(d.grafo.enviado_en,o):"—"},{key:"nodos",label:"Nodos",nowrap:!0,render:d=>d.grafo?d.grafo.nodos.toLocaleString("es"):"—"},{key:"estado",label:"Estado",render:d=>{let{label:c,tone:u}=Yp(d.estado),f=j_(d,o);return a`<${J} tone=${u} dot>${c}<//>${f?a`<span class="block text-nota text-tenue">${f}</span>`:null}`}}];return(n||i||s)&&p.push({key:"acciones",label:"Acciones",nowrap:!0,render:d=>{let c=t===wt(d),u=d.activo&&d.repo!=="_contratos",f=d.pedido!==void 0&&d.pedido.modo!=="actualizar";return a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          ${n&&u?a`<${_} size="sm" variant="secondary" busy=${c} disabled=${!!d.pedido} onClick=${()=>n(d)}>Actualizar<//>`:null}
          ${i&&u?a`<${_} size="sm" variant="ghost" disabled=${c||f} onClick=${()=>i(d)}>Reconstruir de cero<//>`:null}
          ${s&&d.grafo?a`<${_} size="sm" variant="ghost" disabled=${c} onClick=${()=>s(d)}>Borrar<//>`:null}
        </div>`}}),a`<${de} caption="Grafos de código" columns=${p} rows=${e} rowKey=${wt} empty=${l} />`}function tr(e,o,r){Q(()=>{if(!e)return;let t=setInterval(()=>{document.visibilityState==="visible"&&o()},r);return()=>clearInterval(t)},[e,o,r])}var F_={encender:e=>({title:"Constructor encendido",detail:`Corre como el proceso ${e.pid??"—"} y empieza su primer ciclo ahora; el servidor lo arranca solo cada vez que se levanta.`}),detener:()=>({title:"Constructor detenido",detail:"Los grafos dejan de renovarse hasta que lo encienda otra vez."}),reiniciar:e=>({title:"Constructor reiniciado",detail:`Corre otra vez, como el proceso ${e.pid??"—"}.`})};function uf(e){let[o,r]=$(void 0),[t,n]=$(!1),i=async p=>{r(p);try{let d=await M.post("/graphs/builder/process",{accion:p});d.estado==="fallo"?V({kind:"error",title:"El constructor no arrancó",detail:d.mensaje??""}):V({kind:"ok",...F_[p](d)}),e()}catch(d){let{title:c,detail:u,requestId:f}=Le(d);V({kind:"error",title:c,detail:u,reference:f})}finally{r(void 0),n(!1)}},s=p=>{p==="detener"?n(!0):i(p)},l=a`<${ke}
    id="detener-constructor"
    open=${t}
    title="¿Detener el constructor?"
    description="Corta lo que esté construyendo y los grafos dejan de renovarse desde GitLab hasta que lo encienda otra vez. Tampoco arranca al levantar el servidor."
    confirmLabel="Detener"
    tone="danger"
    busy=${o==="detener"}
    onConfirm=${()=>i("detener")}
    onCancel=${()=>n(!1)}
  />`;return{busy:o,act:s,dialog:l}}function mf(e){let[o,r]=$(void 0),[t,n]=$(null),i=async(c,u,f)=>{r(c);try{return await u(),V({kind:"ok",...f}),e(),!0}catch(m){let{title:v,detail:b,requestId:g}=Le(m);return V({kind:"error",title:v,detail:b,reference:g}),!1}finally{r(void 0)}},s=c=>i("nueva",()=>M.post("/graphs/credentials",sc(c)),{title:"Credencial cargada",detail:"El constructor la recibe ahora y la prueba con GitLab en su próximo minuto."}),l=(c,u)=>i(c.id,()=>M.put(`/graphs/credentials/${encodeURIComponent(c.id)}`,lc(u)),{title:"Token reemplazado",detail:`${c.alcance}: el constructor usa el nuevo desde su próxima llamada a GitLab.`}),p=async()=>{if(!t)return;let c=t;await i(c.id,()=>M.del(`/graphs/credentials/${encodeURIComponent(c.id)}`),{title:"Credencial quitada",detail:`${c.alcance}: sus repositorios no se traen hasta que otra credencial los cubra.`})&&n(null)},d=a`<${ke}
    id="quitar-credencial"
    open=${t!==null}
    title="¿Quitar esta credencial?"
    description=${t?`Se borra la credencial de ${t.alcance}. ${t.repos.length} repositorio(s) dejan de traerse de GitLab hasta que otra los cubra. El token sigue vigente en GitLab: revóquelo ahí si ya no se usa.`:""}
    confirmLabel="Quitar"
    tone="danger"
    busy=${t!==null&&o===t.id}
    onConfirm=${p}
    onCancel=${()=>n(null)}
  />`;return{busy:o,add:s,replace:l,askRemove:n,dialog:d}}function gn(e){let[o,r]=$(void 0),[t,n]=$(null),[i,s]=$(!1),l=async(m,v,b)=>{r(m);try{await M.post("/graphs/rebuild",v),V({kind:"ok",...b}),e()}catch(g){let{title:x,detail:h,requestId:y}=Le(g);V({kind:"error",title:x,detail:h,reference:y})}finally{r(void 0)}},p=m=>l(wt(m),{project:m.proyecto,repositorio:m.repo,modo:"actualizar"},{title:"Actualización pedida",detail:`${m.repo}: el constructor pregunta a GitLab en su próximo minuto y construye solo si cambió.`}),d=m=>l(wt(m),{project:m.proyecto,repositorio:m.repo,modo:"reconstruir"},{title:"Reconstrucción pedida",detail:`${m.repo} se construye de cero: el constructor lo toma en su próximo minuto.`}),c=m=>l(`proyecto:${m}`,{project:m,modo:"actualizar"},{title:"Actualización pedida",detail:`Todos los repositorios de ${m}: el constructor pregunta a GitLab en su próximo minuto.`}),u=async()=>{if(t){s(!0);try{let m=new URLSearchParams({project:t.proyecto,repositorio:t.repo,rama:t.rama});await M.del(`/graphs?${m}`),V({kind:"ok",title:"Grafo borrado",detail:`${t.repo} en ${t.rama}: el próximo envío del constructor lo trae de nuevo si sigue activo.`}),n(null),e()}catch(m){let{title:v,detail:b,requestId:g}=Le(m);V({kind:"error",title:v,detail:b,reference:g})}finally{s(!1)}}},f=a`<${ke}
    id="borrar-grafo"
    open=${t!==null}
    title="¿Borrar este grafo?"
    description=${t?`Se borra el grafo de ${t.repo} en la rama ${t.rama} del proyecto ${t.proyecto}. Los agentes dejan de consultarlo hasta que el constructor envíe otro.`:""}
    confirmLabel="Borrar"
    tone="danger"
    busy=${i}
    onConfirm=${u}
    onCancel=${()=>n(null)}
  />`;return{busyKey:o,update:p,rebuild:d,updateProject:c,askRemove:n,dialog:f}}function ff({params:e={}}){let o=ye(),r=le(o?.user.role??"","admin"),t=Ho(o?.user),{tabs:n,opening:i}=ac(t,e.pestana),[s,l]=$(i),p=I("/graphs"),d=I("/graphs/builder"),c=I("/graphs/builder/process"),u=I(t?"/graphs/credentials":null),f=Zr(()=>{p.reload(),d.reload(),c.reload(),u.reload()},[p.reload,d.reload,c.reload,u.reload]);tr(Rr(p.data,d.data)||Jp(c.data),f,15e3);let m=gn(f),v=uf(f),b=mf(f),g=xe(async h=>{await M.put("/graphs/config/constructor",fc(h)),V({kind:"ok",title:"Ajustes guardados",detail:"El constructor los toma en su próximo minuto."}),d.reload()}),x=Date.now();return a`<${ee}
    help=${Fe("/grafos")}
    title="Grafos de código"
    description="Los grafos que consultan los agentes por el MCP kb-grafos, y el constructor que los mantiene al día desde GitLab."
    actions=${a`<${_} variant="secondary" busy=${p.loading||d.loading} onClick=${f}>Actualizar<//>`}
  >
    <${bo} id="grafos" label="Partes de los grafos" tabs=${n} current=${s} onChange=${l}>
    ${s==="grafos"?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="grafos-lista">
      <${P} level=${2} id="grafos-lista">Grafos<//>
      ${p.error?a`<${L} ...${p.error} onRetry=${p.reload} />`:null}
      ${p.data?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
                Un grafo sin enviar en más de ${p.data.dias_aviso} días avisa: su constructor puede haberse detenido. Los repositorios activos sin grafo
                aparecen también.
              </p>
              <${Fr}
                rows=${p.data.grafos}
                now=${x}
                busyKey=${m.busyKey}
                onUpdate=${r?m.update:void 0}
                onRebuild=${r?m.rebuild:void 0}
                onRemove=${r?m.askRemove:void 0}
              />`:p.loading?a`<${G} label="Cargando los grafos" />`:null}
    </section>`:null}
    ${s==="constructor"?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="grafos-constructor">
      <${P} level=${2} id="grafos-constructor">Constructor<//>
      ${c.error?a`<${L} ...${c.error} onRetry=${c.reload} />`:null}
      ${c.data?a`<${nf}
              process=${c.data}
              now=${x}
              busy=${v.busy}
              onAction=${t?v.act:void 0}
            />`:c.loading?a`<${G} label="Cargando el proceso del constructor" />`:null}
      <${P} level=${3}>Su último informe<//>
      ${d.error?a`<${L} ...${d.error} onRetry=${d.reload} />`:null}
      ${d.data?a`<${df} builder=${d.data} now=${x} />
              <${P} level=${3}>Últimos trabajos<//>
              <${af} jobs=${d.data.trabajos} />`:d.loading?a`<${G} label="Cargando el estado del constructor" />`:null}
      ${t&&d.data?a`<${P} level=${3}>Cómo trabaja<//>
              <${lf}
                key=${JSON.stringify(d.data.constructor)}
                initial=${uc(d.data.constructor)}
                busy=${g.busy}
                error=${g.failure?.error??null}
                onSubmit=${g.submit}
              />`:null}
    </section>`:null}
    ${t&&s==="credenciales"?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="grafos-credenciales">
            <${P} level=${2} id="grafos-credenciales">Credenciales de GitLab<//>
            ${u.error?a`<${L} ...${u.error} onRetry=${u.reload} />`:null}
            ${u.data?a`<${cf}
                    view=${u.data}
                    busy=${b.busy}
                    onAdd=${b.add}
                    onReplace=${b.replace}
                    onRemove=${b.askRemove}
                  />`:u.loading?a`<${G} label="Cargando las credenciales" />`:null}
          </section>`:null}
    <//>
    ${r?m.dialog:null}
    ${t?v.dialog:null}
    ${t?b.dialog:null}
  <//>`}function zr({target:e,onDone:o,onCancel:r}){let t=I(e?`/queue/assignees?project=${encodeURIComponent(e.project)}&para=${e.kind}`:null),[n,i]=$(""),[s,l]=$(""),[p,d]=$(""),c=ae(async()=>{if(e){if(!n){d("Elija a quién se lo asigna.");return}if(s.trim().length<5){d("Diga por qué, en al menos 5 caracteres.");return}await M.post("/queue/assign",{ids:e.ids,a:n,motivo:s.trim()}),V({kind:"ok",title:"Reasignado",detail:`${n} lo ve en «Mi día» y en sus avisos.`}),i(""),l(""),d(""),o()}}),u=[{value:"",label:t.loading?"Cargando…":"Elija a una persona"},...(t.data??[]).map(f=>({value:f.user,label:`${f.name} (${f.user})`}))];return a`<${ke}
    id="reasignar"
    open=${e!==null}
    title=${e?`Reasignar ${e.title}`:""}
    description="Elija a quién se lo asigna y por qué: el plazo sigue siendo el mismo."
    confirmLabel="Reasignar"
    busy=${c.busy}
    onConfirm=${()=>c.run()}
    onCancel=${r}
  >
    <${w} id="reasignar-a" label="A quién" error=${p&&!n?p:void 0}>
      <${z} id="reasignar-a" value=${n} onChange=${f=>{i(f),d("")}} options=${u} />
    <//>
    <${w} id="reasignar-motivo" label="Motivo" error=${p&&n?p:void 0}>
      <${ie} id="reasignar-motivo" value=${s} onInput=${f=>{l(f),d("")}} rows=${3} maxLength=${500} required />
    <//>
  <//>`}var z_={problem:"danger",warning:"warn",pending:"warn"};function U_(e,o){return e.length?a`<span class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
    ${e.map(r=>r.kind==="abrir"?a`<${Y} key=${r.label} to=${r.to} variant="secondary">${r.label}<//>`:o?a`<${_} key=${r.label} variant="secondary" size="sm" onClick=${()=>o(r)}>${r.label}<//>`:null)}
  </span>`:null}function V_(e,o,r){return a`<li key=${o} class="flex flex-wrap items-baseline gap-x-2 gap-y-1 px-3 py-2 rounded-lg bg-hundido [&_code]:px-1 [&_code]:[border-radius:0.25rem] [&_code]:bg-superficie">
    ${(e.refs??[]).map(t=>a`<${Be} key=${t} id=${t} />`)}
    ${(e.paths??[]).map(t=>a`<code key=${t} class="wrap-anywhere">${t}</code>`)}
    ${e.detail?a`<span class="text-nota text-suave basis-full">${e.detail}</span>`:null}
    ${U_(e.actions??[],r)}
  </li>`}function gf({check:e,onAction:o}){let r=`salud-${e.key}`;return a`<section class="group/health-check grid content-start gap-1 p-4 px-3.5 py-2.5 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 [&_p]:text-nota group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" data-limpio=${e.findings.length?void 0:""} aria-labelledby=${r}>
    <header class="flex items-center justify-between gap-3">
      <${P} level=${3} id=${r}>${e.label}<//>
      <${J} tone=${e.count?z_[e.kind]:"ok"}>${e.count}<//>
    </header>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.help}</p>
    ${e.findings.length?a`<ul class="grid gap-1.5 p-0 list-none">${e.findings.map((t,n)=>V_(t,n,o))}</ul>`:null}
  </section>`}var H_=[{kind:"problem",title:"Problemas"},{kind:"warning",title:"Avisos"},{kind:"pending",title:"Trabajo pendiente"}];function bf({report:e,onAction:o}){let{found:r,clean:t}=Lc(Pi(e)),n=Ma(e);return a`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <p class=${n?"px-3 py-2 rounded-lg bg-error-tenue font-medium text-error":"px-3 py-2 rounded-lg bg-ok-tenue font-medium text-ok"}>
      ${n?X(n,"problema","problemas"):"Sin problemas"} en ${X(e.entradas,"entrada revisada","entradas revisadas")}.
      ${e.calculado_en?` Revisado el ${Z(e.calculado_en)}.`:""}
    </p>
    ${H_.map(i=>{let s=r.filter(l=>l.kind===i.kind);return s.length?a`<section key=${i.kind} class="group/stack grid gap-4 @min-[40rem]:grid-cols-2 @min-[40rem]:gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 @min-[40rem]:[&>:not([data-limpio])]:[grid-column:span_2_/_span_2]" aria-labelledby=${`salud-${i.kind}`}>
            <${P} level=${2} id=${`salud-${i.kind}`}>${i.title}<//>
            ${s.map(l=>a`<${gf} key=${l.key} check=${l} onAction=${o} />`)}
          </section>`:null})}
    <${wa} id="salud-en-orden" lead="Estas comprobaciones no encontraron nada." checks=${t.map(i=>({key:i.key,text:i.label}))} />
  </div>`}var as="/health/repairs";function G_(e){return`${as}/documents/${e}/archivo`}function K_(e){return`/health/notes?${new URLSearchParams({ruta:e})}`}function $f(){let e=I("/health"),[o,r]=$(null),[t,n]=$(null),[i,s]=$(null),l=I("/health/evolucion?semanas=8"),[p,d]=$(null),c=ae(async()=>{await M.post("/health/refresh",{},{timeoutMs:rt}),e.reload()}),u=g=>{V({kind:"ok",title:"Reparado",detail:g.commit?`${g.detalle} (commit ${ue(g.commit)}).`:`${g.detalle}.`}),e.reload()},f=ae(async g=>u(await M.post(as,g))),m=ae(async g=>{d(await M.get(K_(g)))}),v=g=>{g.kind==="reparar"?g.confirm?r(g):f.run(g.body):g.kind==="subir"?n(g.id):g.kind==="editar"?m.run(g.ruta):g.kind==="asignar"&&s({ids:[g.id],project:g.id.split("-")[1]??"",kind:g.para,title:g.id})},b=async()=>{o&&(await f.run(o.body),r(null))};return a`<${ee}
    help=${Fe("/salud")}
    title="Salud del vault"
    actions=${a`<${_} variant="secondary" busy=${c.busy||e.loading} onClick=${c.run}>Revisar de nuevo<//>`}
  >
    ${e.error?a`<${L} ...${e.error} onRetry=${e.reload} />`:null}
    ${t?a`<${Y_} id=${t} onDone=${g=>{n(null),u(g)}} onCancel=${()=>n(null)} />`:null}
    ${p?a`<${X_} note=${p} onDone=${g=>{d(null),u(g)}} onCancel=${()=>d(null)} />`:null}
    ${e.data?a`<${bf} report=${e.data} onAction=${v} />`:e.loading?a`<${G} label="Revisando el vault" />`:null}
    ${l.data?a`<${Q_} weeks=${l.data.semanas} />`:null}
    <${zr}
      target=${i}
      onDone=${()=>{s(null),e.reload()}}
      onCancel=${()=>s(null)}
    />
    <${ke}
      id="salud-reparar"
      open=${o!==null}
      title=${o?`¿${o.label}?`:""}
      description=${o?.confirm??""}
      confirmLabel=${o?.label??"Confirmar"}
      busy=${f.busy}
      onConfirm=${b}
      onCancel=${()=>r(null)}
    />
  <//>`}var W_=[{key:"semana",label:"Semana del",nowrap:!0,render:e=>he(e.desde)},{key:"estancados",label:"Estancados",numeric:!0,render:e=>(e.estancados??"—").toString()},{key:"sin_evidencia",label:"Sin evidencia",numeric:!0,render:e=>(e.sin_evidencia??"—").toString()},{key:"vencidos",label:"Vencidos",numeric:!0,render:e=>(e.vencidos??"—").toString()}];function Q_({weeks:e}){return a`<section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="salud-semanas">
    <${P} level=${2} id="salud-semanas">Cómo cerró cada semana<//>
    <${de} caption="Cómo cerró cada semana" columns=${W_} rows=${[...e].reverse()} rowKey=${o=>o.semana} empty="Todavía no hay semanas." />
  </section>`}function Y_({id:e,onDone:o,onCancel:r}){let[t,n]=$(null),i=er(),s=async()=>{if(!t)return;let l=await i.send(G_(e),t);l&&o(l)};return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="salud-subir">
    <${P} level=${2} id="salud-subir">El archivo de ${e}<//>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Se acepta solo el archivo que registró la ficha: su huella SHA-256 tiene que ser la misma. Para otro, use «Nueva versión» en el documento.</p>
    <${Bo} id="salud-archivo" label="Archivo" file=${t} onChange=${n} disabled=${i.busy} />
    <${Jo} id="salud-progreso" progress=${i.progress} failure=${i.failure} />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} busy=${i.busy} disabled=${!t} onClick=${s}>Subir el archivo<//>
      <${_} variant="secondary" onClick=${r}>Cancelar<//>
    </div>
  </section>`}function X_({note:e,onDone:o,onCancel:r}){let[t,n]=$(e.contenido),i=ae(async()=>{o(await M.post(as,{tipo:"nota_que_no_carga",ruta:e.ruta,contenido:t}))});return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="salud-nota">
    <${P} level=${2} id="salud-nota">Corregir <code>${e.ruta}</code><//>
    <p class="group/banner-error px-3.5 py-2.5 rounded-lg bg-error-tenue" role="note">No carga: ${e.error}</p>
    <${w} id="salud-contenido" label="Texto de la nota" hint="Se guarda solo si carga y cumple las reglas del vault; pide confirmar la sesión con el código del segundo factor.">
      <${ie} id="salud-contenido" value=${t} onInput=${n} rows=${18} describedBy="salud-contenido-hint" />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} busy=${i.busy} onClick=${i.run}>Guardar<//>
      <${_} variant="secondary" onClick=${r}>Cancelar<//>
    </div>
  </section>`}function bn({today:e}){let{adopcion:o,curacion:r,confianza:t,uso:n,cobertura:i}=e,s=(l,p,d)=>a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby=${l}>
      <h2 id=${l} class="mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0">${p}</h2>
      <${$e} items=${d} figures />
    </section>`;return a`<div class="group/grid grid items-start gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(19rem,_100%),_1fr))]">
    ${s("hoy-adopcion","Adopción",[{label:`Con el kit al día (${o.kit})`,value:jo(o.con_kit_al_dia,o.personas)}])}
    ${s("hoy-curacion","Curación",[{label:"Conocimiento por verificar",value:String(r.cola_conocimiento)},{label:"Catálogo por aceptar",value:String(r.cola_catalogo)},{label:"Espera (mediana)",value:mr(r.antiguedad_mediana_dias,"días")},{label:"La que más espera",value:mr(r.antiguedad_maxima_dias,"días")}])}
    ${s("hoy-confianza","Confianza",[{label:"Conocimiento verificado",value:jo(t.verificadas,t.conocimiento)},{label:"Verificadas por su propio autor",value:String(t.verificadas_por_su_autor)},{label:"Resueltos con sus commits en la rama",value:kc(t.resueltos_con_evidencia_comprobada)}])}
    ${s("hoy-uso","Uso",[{label:"Conocimiento leído alguna vez",value:jo(n.leidas_alguna_vez,n.leidas_alguna_vez+n.nunca_leidas)},{label:"Las más leídas",value:n.mas_leidas.length?a`<ol class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">${n.mas_leidas.map(l=>a`<li>${l.titulo} (${l.id}): ${l.lecturas}</li>`)}</ol>`:"Todavía nadie leyó por MCP o por el panel"}])}
    ${s("hoy-cobertura","Cobertura",[{label:"Módulos con conocimiento",value:jo(i.modulos_con_conocimiento,i.modulos)},{label:"Tablas con descripción",value:jo(i.tablas_con_descripcion.descritas,i.tablas_con_descripcion.tablas)}])}
  </div>`}function vf(){let e=ye(),[o,r]=$(""),[t,n]=$(""),[i,s]=$(""),l=I(wc({desde:o,hasta:t,proyecto:i})),d=le(e?.user.role??"lector","admin")?a`<${Y} to=${`/indicadores/informe?mes=${Ia(new Date)}`} variant="secondary">Informe del mes<//>`:null;return a`<${ee}
    help=${Fe("/indicadores")} title="Indicadores" actions=${d}>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${w} id="indicadores-desde" label="Desde"><${q} id="indicadores-desde" type="date" value=${o} onInput=${r} /><//>
      <${w} id="indicadores-hasta" label="Hasta"><${q} id="indicadores-hasta" type="date" value=${t} onInput=${n} /><//>
      <${w} id="indicadores-proyecto" label="Proyecto" hint="Vacío: todos los que usted ve">
        <${q} id="indicadores-proyecto" value=${i} onInput=${s} describedBy="indicadores-proyecto-hint" />
      <//>
    </div>
    ${l.error?a`<${L} ...${l.error} onRetry=${l.reload} />`:null}
    ${l.data?a`<div class="group/grid grid items-start gap-2.5 [grid-template-columns:repeat(auto-fit,_minmax(min(12.5rem,_100%),_1fr))]">
              ${[["Conocimiento verificado",l.data.actual.confianza.verificadas,l.data.actual.confianza.conocimiento,"verificacion"],["Personas con el kit al día",l.data.actual.adopcion.con_kit_al_dia,l.data.actual.adopcion.personas,"usuarios"],["Módulos con conocimiento",l.data.actual.cobertura.modulos_con_conocimiento,l.data.actual.cobertura.modulos,"grafos"],["Tablas con descripción",l.data.actual.cobertura.tablas_con_descripcion.descritas,l.data.actual.cobertura.tablas_con_descripcion.tablas,"servidor"]].map(([c,u,f,m])=>a`<div key=${c} class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" data-seccion=${m}><${xa} size=${78} part=${u} total=${f} label=${c} detail=${`${Number(u).toLocaleString("es-EC")} de ${Number(f).toLocaleString("es-EC")}`} /></div>`)}
            </div>
            <section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="indicadores-semanas"><h2 id="indicadores-semanas" class="mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0">Semana a semana</h2><${ya} label="Semana a semana" series=${Ba} rows=${l.data.semanas.map(Oa)} /></section>
            <${bn} today=${l.data.actual} /><${qa} weeks=${l.data.semanas} />`:l.loading?a`<${G} label="Midiendo la base" />`:null}
  <//>`}function hf({params:e}){let o=/^\d{4}-\d{2}$/.test(e.mes??"")?String(e.mes):Ia(new Date),r=I(`/indicators/report?mes=${o}`),t=a`<${_} variant="secondary" onClick=${()=>window.print()}>Imprimir o guardar en PDF<//>`;return a`<${ee} title=${`Informe de ${o}`} actions=${t}>
    ${r.error?a`<${L} ...${r.error} onRetry=${r.reload} />`:null}
    ${r.data?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Del ${r.data.desde} al ${r.data.hasta}; generado el ${Z(r.data.generado)}. Lo de «hoy» es el estado de la base al generarlo.</p>
            <${bn} today=${r.data.actual} />
            <${qa} weeks=${r.data.semanas} />`:r.loading?a`<${G} label="Armando el informe" />`:null}
  <//>`}var J_=["codigo","titulo","descripcion","repositorio","rama_principal"],Z_={};function _f({project:e,initial:o,draftKey:r,busy:t,error:n,fieldErrors:i=Z_,similar:s=[],maxBodyBytes:l,repositories:p=[],onSubmit:d,onCancel:c}){let[u,f]=Te(r,o),[m,v]=$({}),b=we();Q(()=>{Object.keys(i).length&&v(y=>({...y,...i}))},[i]);let g=(y,C)=>{f(E=>({...E,[y]:C})),v(E=>E[y]?{...E,[y]:void 0}:E)},x=y=>{if(y.preventDefault(),t)return;let C=au(u,l,p);v(C);let E=J_.find(k=>C[k]);E?b(`modulo-${E}`):d(u)},h=(y,C=!1)=>[C?`modulo-${y}-hint`:"",m[y]?`modulo-${y}-error`:""].filter(Boolean).join(" ")||void 0;return a`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${x} noValidate>
    ${n?a`<${L} ...${n} />`:null}
    <${Za} label="Entradas parecidas" items=${s} />
    <${w}
      id="modulo-codigo"
      label="Código"
      hint=${`De 2 a 8 letras o números. El ID queda MOD-${e}-${u.codigo||"CODIGO"} y no cambia después.`}
      error=${m.codigo}
    >
      <${q}
        id="modulo-codigo"
        value=${u.codigo}
        onInput=${y=>g("codigo",y.trim().toUpperCase())}
        placeholder="CXC"
        maxLength=${8}
        autocomplete="off"
        invalid=${!!m.codigo}
        describedBy=${h("codigo",!0)}
        required
        autofocus
      />
    <//>
    <${w} id="modulo-titulo" label="Título" error=${m.titulo}>
      <${q}
        id="modulo-titulo"
        value=${u.titulo}
        onInput=${y=>g("titulo",y)}
        placeholder="Cuentas por cobrar"
        maxLength=${120}
        autocomplete="off"
        invalid=${!!m.titulo}
        describedBy=${h("titulo")}
        required
      />
    <//>
    <${w} id="modulo-descripcion" label="Descripción (opcional)" hint="Qué hace el módulo. En Markdown; se puede completar después." error=${m.descripcion}>
      <${ie}
        id="modulo-descripcion"
        value=${u.descripcion}
        onInput=${y=>g("descripcion",y)}
        rows=${5}
        invalid=${!!m.descripcion}
        describedBy=${h("descripcion",!0)}
      />
    <//>
    ${p.length>1?a`<${w}
            id="modulo-repositorio"
            label="Repositorio (opcional)"
            hint="El repositorio donde vive el código del módulo. Un agente que trabaja en él encuentra este módulo."
            error=${m.repositorio}
          >
            <${z}
              id="modulo-repositorio"
              value=${u.repositorio}
              onChange=${y=>g("repositorio",y)}
              options=${[{value:"",label:"Ninguno en particular"},...p.map(y=>({value:y,label:Oo(y)}))]}
              invalid=${!!m.repositorio}
              describedBy=${h("repositorio",!0)}
            />
          <//>`:null}
    <${w}
      id="modulo-rama_principal"
      label="Rama principal (opcional)"
      hint="Donde se integra el código del módulo, como master o development; sin espacios."
      error=${m.rama_principal}
    >
      <${q}
        id="modulo-rama_principal"
        value=${u.rama_principal}
        onInput=${y=>g("rama_principal",y)}
        maxLength=${120}
        autocomplete="off"
        invalid=${!!m.rama_principal}
        describedBy=${h("rama_principal",!0)}
      />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${t}>Crear módulo<//>
      <${_} variant="secondary" disabled=${t} onClick=${c}>Cancelar<//>
    </div>
  </form>`}function ey(e){return(o,r)=>o instanceof ce&&o.code==="POSSIBLE_DUPLICATE"?o.message.includes(`MOD-${e}-`)?{...r,fields:{codigo:"Ya hay un módulo con ese código en el proyecto."}}:r.similar.length?{...r,fields:{titulo:"Hay módulos con un título muy parecido: revise la lista de arriba."}}:r:r}function yf({params:e}){let o=e.codigo??"",r=We.test(o),t=I(r?"/config":null),i=I(r?"/projects":null).data?.find(l=>l.codigo===o)?.repositorios??[],s=xe(async l=>{let p=io(),d=await M.post(`/projects/${o}/modules`,nu(l));V({kind:"ok",title:"Módulo creado",detail:`${d.id}, commit ${ue(d.commit)}`}),No(p,`/entradas/${d.id}`)},ey(o));return r?a`<${ee} title=${`Nuevo módulo de ${o}`}>
    <${_f}
      project=${o}
      initial=${tu()}
      draftKey=${`modulo-nuevo:${o}`}
      busy=${s.busy}
      error=${s.failure?.error??null}
      fieldErrors=${s.failure?.fields}
      similar=${s.failure?.similar}
      maxBodyBytes=${t.data?.limites.maxBodyBytes}
      repositories=${i}
      onSubmit=${s.submit}
      onCancel=${()=>Ie(`/proyectos/${o}`)}
    />
  <//>`:a`<${ee} title="Nuevo módulo">
      <${Pe} title="No existe ese proyecto."><${Y} to="/proyectos">Volver a Proyectos<//><//>
    <//>`}var ry=["codigo","nombre","descripcion","familia","repositorios","tecnologias","rama_principal","slug"],ty={};function ns(e,o,r){return a`<section class="group/form-parte grid gap-3.5 pt-4 border-t border-linea first-of-type:pt-0 first-of-type:border-0" aria-labelledby=${e}><${P} level=${2} id=${e}>${o}<//>${r}</section>`}function xf({initial:e,users:o,areas:r,draftKey:t,busy:n,error:i,fieldErrors:s=ty,onSubmit:l,onCancel:p}){let[d,c]=Te(t,e),[u,f]=$({}),m=we();Q(()=>{Object.keys(s).length&&f(h=>({...h,...s}))},[s]);let v=(h,y)=>{c(C=>({...C,[h]:y})),f(C=>C[h]?{...C,[h]:void 0}:C)},b=h=>{if(h.preventDefault(),n)return;let y=ou(d);f(y);let C=ry.find(E=>y[E]);C?m(`proyecto-${C}`):l(d)},g=(h,y=!1)=>[y?`proyecto-${h}-hint`:"",u[h]?`proyecto-${h}-error`:""].filter(Boolean).join(" ")||void 0,x=h=>y=>v(h,y);return a`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${b} noValidate>
    ${i?a`<${L} ...${i} />`:null}
    ${ns("proyecto-parte-que","Qué es",a`<div class="grid gap-4 @min-[34rem]:grid-cols-2">
          <${w} id="proyecto-codigo" label="Código" hint="De 2 a 8 letras o números. Empieza cada ID del proyecto: no se puede cambiar después." error=${u.codigo}>
            <${q}
              id="proyecto-codigo"
              value=${d.codigo}
              onInput=${h=>v("codigo",h.trim().toUpperCase())}
              placeholder="ERP"
              maxLength=${8}
              autocomplete="off"
              invalid=${!!u.codigo}
              describedBy=${g("codigo",!0)}
              required
              autofocus
            />
          <//>
          <${w} id="proyecto-nombre" label="Nombre" error=${u.nombre}>
            <${q}
              id="proyecto-nombre"
              value=${d.nombre}
              onInput=${x("nombre")}
              maxLength=${113}
              autocomplete="off"
              invalid=${!!u.nombre}
              describedBy=${g("nombre")}
              required
            />
          <//>
        </div>
        <${w} id="proyecto-descripcion" label="Descripción" hint="Qué es y para qué sirve, en una o dos frases." error=${u.descripcion}>
          <${ie}
            id="proyecto-descripcion"
            value=${d.descripcion}
            onInput=${x("descripcion")}
            rows=${3}
            maxLength=${2e3}
            invalid=${!!u.descripcion}
            describedBy=${g("descripcion",!0)}
            required
          />
        <//>`)}
    ${ns("proyecto-parte-quien","Quién responde",a`<div class="grid gap-4 @min-[34rem]:grid-cols-2">
        <${w} id="proyecto-responsable" label="Responsable">
          <${z} id="proyecto-responsable" value=${d.responsable} onChange=${x("responsable")} options=${fr(o,"Sin definir")} />
        <//>
        <${w} id="proyecto-area" label="Área que lo usa">
          <${z} id="proyecto-area" value=${d.area} onChange=${x("area")} options=${Xo(r,d.area)} />
        <//>
        <${w} id="proyecto-criticidad" label="Criticidad">
          <${z} id="proyecto-criticidad" value=${d.criticidad} onChange=${x("criticidad")} options=${Pr} />
        <//>
        <${w} id="proyecto-etapa" label="Etapa">
          <${z} id="proyecto-etapa" value=${d.etapa} onChange=${x("etapa")} options=${Oc} />
        <//>
        <${w} id="proyecto-en_uso_desde" label="En uso desde (opcional)">
          <${q} id="proyecto-en_uso_desde" type="date" value=${d.en_uso_desde} onInput=${x("en_uso_desde")} />
        <//>
        <${w} id="proyecto-familia" label="Familia (opcional)" hint="Agrupa proyectos emparentados, como murano." error=${u.familia}>
          <${q}
            id="proyecto-familia"
            value=${d.familia}
            onInput=${x("familia")}
            maxLength=${60}
            autocomplete="off"
            invalid=${!!u.familia}
            describedBy=${g("familia",!0)}
          />
        <//>
      </div>`)}
    ${ns("proyecto-parte-codigo","Dónde vive su código",a`<${w}
          id="proyecto-repositorios"
          label="Repositorios (opcional)"
          hint="Una dirección por línea. Un agente encuentra el proyecto por la URL de su repositorio."
          error=${u.repositorios}
        >
          <${ie}
            id="proyecto-repositorios"
            value=${d.repositorios}
            onInput=${x("repositorios")}
            rows=${2}
            code
            invalid=${!!u.repositorios}
            describedBy=${g("repositorios",!0)}
          />
        <//>
        <div class="grid gap-4 @min-[34rem]:grid-cols-2">
          <${w} id="proyecto-tecnologias" label="Tecnologías (opcional)" hint="Una por línea, como PHP 5.5." error=${u.tecnologias}>
            <${ie}
              id="proyecto-tecnologias"
              value=${d.tecnologias}
              onInput=${x("tecnologias")}
              rows=${3}
              invalid=${!!u.tecnologias}
              describedBy=${g("tecnologias",!0)}
            />
          <//>
          <div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            <${w}
              id="proyecto-rama_principal"
              label="Rama principal (opcional)"
              hint="Donde se integra el código, como master o development; sin espacios. Un módulo puede tener la suya."
              error=${u.rama_principal}
            >
              <${q}
                id="proyecto-rama_principal"
                value=${d.rama_principal}
                onInput=${x("rama_principal")}
                maxLength=${120}
                autocomplete="off"
                invalid=${!!u.rama_principal}
                describedBy=${g("rama_principal",!0)}
              />
            <//>
            <${w}
              id="proyecto-slug"
              label="Carpeta en el vault (opcional)"
              hint=${`Bajo Proyectos/. Vacía, se usa «${Zc(d.nombre||"nombre del proyecto")}».`}
              error=${u.slug}
            >
              <${q}
                id="proyecto-slug"
                value=${d.slug}
                onInput=${x("slug")}
                maxLength=${60}
                autocomplete="off"
                invalid=${!!u.slug}
                describedBy=${g("slug",!0)}
              />
            <//>
          </div>
        </div>`)}
    <div class="group/actions sticky bottom-0 flex flex-wrap items-center gap-2 -mx-4 -mb-4 px-4 py-3 border-t [border-bottom-right-radius:var(--radius-xl)] [border-bottom-left-radius:var(--radius-xl)] border-linea bg-superficie group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${n}>Crear proyecto<//>
      <${_} variant="secondary" disabled=${n} onClick=${p}>Cancelar<//>
    </div>
  </form>`}function ay(e,o){return e instanceof ce&&e.code==="POSSIBLE_DUPLICATE"?{...o,error:{...o.error,title:o.fields.slug?"La carpeta ya es de otro proyecto":"El proyecto ya existe"}}:o}function wf(){let e=I("/users"),o=I("/config"),r=xe(async t=>{let n=ru(t),i=io(),s=await M.post("/projects",n);V({kind:"ok",title:"Proyecto creado",detail:`${s.id}, commit ${ue(s.commit)}`}),No(i,`/proyectos/${n.codigo}`)},ay);return a`<${ee} title="Nuevo proyecto">
    <${xf}
      initial=${eu()}
      users=${e.data}
      areas=${o.data?.areas}
      draftKey="proyecto-nuevo"
      busy=${r.busy}
      error=${r.failure?.error??null}
      fieldErrors=${r.failure?.fields}
      onSubmit=${r.submit}
      onCancel=${()=>Ie("/proyectos")}
    />
  <//>`}var kf=[{key:"modulo",label:"Módulo",render:e=>a`<${Ke} to=${`/entradas/${e.id}`} title=${e.titulo} id=${e.id} />`},{key:"repositorio",label:"Repositorio",render:e=>e.repositorio||e.rama_principal?a`${e.repositorio?a`<code class="wrap-anywhere">${Oo(e.repositorio)}</code>`:"—"}${e.rama_principal?a` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.rama_principal}</span>`:null}`:"—"},{key:"opciones",label:"Opciones",nowrap:!0,render:e=>e.opciones},{key:"verificacion",label:"Verificación",nowrap:!0,render:e=>a`<${So} value=${e.verificacion} />`},{key:"actualizado",label:"Actualizado",nowrap:!0,render:e=>he(e.actualizado)}];function Ef({modules:e}){let o=e.some(r=>r.repositorio||r.rama_principal);return a`<${de}
    caption="Módulos"
    columns=${o?kf:kf.filter(r=>r.key!=="repositorio")}
    rows=${e}
    rowKey=${r=>r.id}
    empty="El proyecto todavía no tiene módulos."
  />`}function ny(e){return Array.isArray(e)&&e.length?a`<ul class="grid gap-1 p-0 list-none">${e.map(o=>a`<li key=${String(o)}><code class="wrap-anywhere">${String(o)}</code></li>`)}</ul>`:"—"}function Sf({overview:e}){let{frontmatter:o}=e.ficha;return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${$e}
        items=${[{label:"Ficha",value:a`<${Be} id=${e.ficha.id} />`},{label:"Descripción",value:me("descripcion",o.descripcion)},{label:"Estado",value:me("estado_proyecto",o.estado_proyecto)},{label:"Familia",value:me("familia",o.familia)},{label:"Tecnologías",value:me("tecnologias",o.tecnologias)},{label:"Repositorios",value:ny(o.repositorios)},{label:"Rama principal",value:me("rama_principal",o.rama_principal)},{label:"Responsables",value:me("responsables",o.responsables)},{label:"Revisor titular",value:me("revisor_titular",o.revisor_titular)},{label:"Revisor suplente",value:me("revisor_suplente",o.revisor_suplente)},{label:"Área que lo usa",value:me("area",o.area)},{label:"Criticidad",value:gr(Pr,typeof o.criticidad=="string"?o.criticidad:void 0)},{label:"En uso desde",value:me("en_uso_desde",o.en_uso_desde)},{label:"Por verificar",value:String(e.pendientes_de_verificacion)}]}
      />
    </div>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="proyecto-cambios">
      <${P} level=${2} id="proyecto-cambios">Cambios recientes<//>
      <${gt} entries=${e.cambios_recientes} caption="Cambios recientes" empty="Todavía no hay fixes ni funcionalidades." />
    </section>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="proyecto-decisiones">
      <${P} level=${2} id="proyecto-decisiones">Decisiones vigentes<//>
      <${gt} entries=${e.decisiones_vigentes} caption="Decisiones vigentes" empty="Todavía no hay decisiones aceptadas." />
    </section>`}var iy={origen:"de origen",destino:"de destino",proxy:"del proxy"};function $n({preview:e,loading:o,now:r}){if(!e)return o?a`<${G} label="Calculando la vista previa" />`:null;let{vista:t,ultimo:n}=e;if(!t)return a`<${Pe} title="El constructor todavía no leyó las fuentes de este proyecto.">
      La vista previa aparece después de su primer ciclo con dos o más repositorios activos.
    <//>`;let i=_c(e.fuentes_cambian),s=l=>n&&l!==void 0?`el constructor subió ${l}`:void 0;return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="contratos-vista" aria-busy=${o?"true":void 0}>
    <${P} level=${2} id="contratos-vista">Vista previa<//>
    <p>
      ${e.borrador?a`<${J} tone="warn" dot>Sin guardar<//>`:a`<${J} tone="ok" dot>Reglas guardadas<//>`}
      <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota"> Fuentes leídas por el constructor ${yo(e.fuentes_en,r)}; grafos de ${t.repos.join(", ")||"ningún repositorio"}.</span>
    </p>
    ${i?a`<p class="text-nota">${i}</p>`:null}
    <div class="grid overflow-hidden border rounded-lg border-linea bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(max(10rem,_25%),_1fr))] [&:has(>_:only-child)]:w-fit [&:has(>_:only-child)]:[grid-template-columns:minmax(12rem,_max-content)]">
      <${De} label="Llamadas entre servicios" value=${t.aristas_por_tipo.HTTP_CALL} hint=${s(n?.aristas_por_tipo.HTTP_CALL)} />
      <${De} label="Rutas del gateway" value=${t.aristas_por_tipo.GATEWAY_ROUTE} hint=${s(n?.aristas_por_tipo.GATEWAY_ROUTE)} />
      <${De} label="Proxy del front" value=${t.aristas_por_tipo.DEV_PROXY} hint=${s(n?.aristas_por_tipo.DEV_PROXY)} />
      <${De} label="Variables sin declarar" value=${t.env_gap} tone=${t.env_gap?"warn":"ok"} />
      <${De} label="Anclas que faltan" value=${t.anclas_faltantes.length} tone=${t.anclas_faltantes.length?"warn":"ok"} />
    </div>
    <${P} level=${3}>Servicios sin repositorio<//>
    ${t.ausentes.length?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Nombrados por las variables o el gateway, sin grafo en el proyecto: quedan como nodos de reemplazo.</p>
            <ul>${t.ausentes.map(l=>a`<li key=${l}><code>${l}</code></li>`)}</ul>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Ninguno.</p>`}
    <${P} level=${3}>Variables usadas sin declarar<//>
    ${t.sin_declarar.length?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">El código las usa y el archivo de variables de su repositorio no las declara: la llamada falla en ejecución.</p>
            <ul>
              ${t.sin_declarar.map(l=>a`<li key=${`${l.repo}:${l.variable}`}><code>${l.variable}</code> en ${l.repo}, <code>${l.archivo}</code> línea ${l.linea}</li>`)}
            </ul>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Ninguna.</p>`}
    <${P} level=${3}>Anclas que faltan<//>
    ${t.anclas_faltantes.length?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Archivos que el grafo de su repositorio no tiene: las aristas que los necesitan quedan fuera.</p>
            <ul>
              ${t.anclas_faltantes.map(l=>a`<li key=${`${l.repo}:${l.archivo}:${l.para}`}>
                    ${l.repo}: ${l.archivo?a`<code>${l.archivo}</code>`:"ningún archivo de rutas conocido"} (ancla ${iy[l.para]})
                  </li>`)}
            </ul>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Ninguna.</p>`}
  </section>`}var is=e=>Object.entries(e).map(([o,r])=>`${o} = ${r}`).join(`
`);function sy(e){let o="Cambiar esto cambia lo que lee el constructor: el resultado llega con su próximo ciclo después de guardar.";return[{key:"servicios",title:"Servicios y anclas",fields:[{field:"servicios",label:"Servicio y su repositorio",detected:is(e.servicios)||"cada servicio en el repositorio de su mismo nombre",hint:"Una por línea, servicio = repositorio, cuando el repositorio de un servicio no se llama como él.",lines:!0},{field:"anclas",label:"Archivo que recibe las llamadas",detected:is(e.anclas)||"el primero de src/modules/routes.ts o src/routes/index.ts que tenga su grafo",hint:"Una por línea, repositorio = ruta/del/archivo.ts.",lines:!0}]},{key:"variables",title:"Variables de las direcciones",note:o,fields:[{field:"variables_repo",label:"Repositorio de las variables",detected:e.variables.repo},{field:"variables_archivo",label:"Archivo de cada repositorio",detected:e.variables.archivo,hint:"<repo> es el repositorio que lo lee."},{field:"variables_patron",label:"Patrón de las variables",detected:e.variables.patron,hint:"Una expresión regular con el grupo (?<servicio>…)."}]},{key:"consumidores",title:"Código que usa las variables",note:o,fields:[{field:"consumidores_carpeta",label:"Carpeta",detected:e.consumidores.carpeta},{field:"consumidores_extensiones",label:"Extensiones",detected:e.consumidores.extensiones.join(", "),hint:"Separadas por comas."},{field:"consumidores_excluir",label:"Archivos que no cuentan",detected:e.consumidores.excluir.join(", "),hint:"Patrones separados por comas."}]},{key:"gateway",title:"Gateway",note:o,fields:[{field:"gateway_repo",label:"Repositorio",detected:e.gateway.repo},{field:"gateway_archivo",label:"Archivo de rutas",detected:e.gateway.archivo},{field:"gateway_ruta",label:"Ruta de un servicio",detected:e.gateway.ruta,hint:"<servicio> va donde está su nombre."},{field:"gateway_entrada",label:"Archivo de entrada",detected:e.gateway.entrada,hint:"Este se recalcula al momento: es el nodo del que salen las rutas."}]},{key:"proxy",title:"Proxy de desarrollo del front",note:o,fields:[{field:"proxy_repo",label:"Repositorio",detected:e.proxy.repo},{field:"proxy_archivo",label:"Archivo",detected:e.proxy.archivo},{field:"proxy_claves",label:"Claves y su repositorio",detected:is(e.proxy.claves),hint:"Una por línea, /ruta = repositorio. Agregar o quitar una clave lo lee el constructor; cambiar adónde va, no.",lines:!0}]}]}function Cf({values:e,detected:o,errors:r,busy:t,error:n,onChange:i,onSubmit:s}){let l=d=>{d.preventDefault(),t||s()},p=d=>{let c=`contratos-${d.field}`,u=r[d.field],f=`${c}-hint${u?` ${c}-error`:""}`,m=`${d.hint?`${d.hint} `:""}Vacío: ${d.detected} (detectado).`;return a`<${w} key=${d.field} id=${c} label=${d.label} hint=${m} error=${u}>
      ${d.lines?a`<${ie}
              id=${c}
              value=${e[d.field]}
              rows=${3}
              code
              onInput=${v=>i(d.field,v)}
              invalid=${!!u}
              describedBy=${f}
            />`:a`<${q}
              id=${c}
              value=${e[d.field]}
              placeholder=${d.detected}
              onInput=${v=>i(d.field,v)}
              invalid=${!!u}
              describedBy=${f}
            />`}
    <//>`};return a`<form class="grid gap-4 max-w-none p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${l} noValidate>
    ${n?a`<${L} ...${n} />`:null}
    ${sy(o).map(d=>a`<fieldset key=${d.key} class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo>
        <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">${d.title}</legend>
        ${d.note?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${d.note}</p>`:null}
        ${d.fields.map(p)}
      </fieldset>`)}
    <div class="group/actions flex flex-wrap items-center gap-2 justify-end group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${t}>Guardar las reglas<//>
    </div>
  </form>`}var ly=600;function Tf({code:e}){let o=I("/graphs/config"),r=o.data?.proyectos[e]?.contratos??{},t=JSON.stringify(r),[n,i]=$(null),[s,l]=$({preview:void 0,failure:null,asking:!1}),[p]=$(()=>hc(M.post,l)),{preview:d,asking:c}=s,u=s.failure===null?null:Le(s.failure);Q(()=>{o.data&&i(bc(JSON.parse(t)))},[o.data,t]);let f=n?$c(n):{},m=Object.keys(f).length===0,v=n&&m?vc(n):void 0,b=v&&JSON.stringify(v)!==t?JSON.stringify(v):void 0;Q(()=>{if(!(!n||!m))return p.ask({project:e,...b?{reglas:JSON.parse(b)}:{}},d?ly:0),p.stop},[e,b,m,n===null]);let g=xe(async()=>{!o.data||!v||(await M.put(`/graphs/config/proyectos/${e}`,gc(o.data.proyectos[e]?.repos??[],v)),V({kind:"ok",title:"Reglas guardadas",detail:"El constructor arma la capa con ellas en su próximo ciclo."}),o.reload())});return o.error?a`<${L} ...${o.error} onRetry=${o.reload} />`:!d&&u&&!c?a`<${L} ...${u} onRetry=${p.retry} />`:!n||!d?a`<${G} label="Cargando las reglas" />`:a`${u?a`<${L} ...${u} onRetry=${p.retry} />`:null}
    <${$n} preview=${d} loading=${c} now=${Date.now()} />
    <${Cf}
      values=${n}
      detected=${d.predeterminadas}
      errors=${f}
      busy=${g.busy}
      error=${g.failure?.error??null}
      onChange=${(x,h)=>i(y=>y&&{...y,[x]:h})}
      onSubmit=${()=>m?g.submit():void 0}
    />`}var dy=[{key:"tabla",label:"Tabla",render:e=>a`<${Ke} to=${`/entradas/${e.id}`} title=${e.nombre} id=${e.id} />`},{key:"clase",label:"Clase",nowrap:!0,render:e=>e.clase},{key:"prefijo",label:"Prefijo",nowrap:!0,render:e=>e.prefijo?a`<code>${e.prefijo}</code>`:"—"},{key:"columnas",label:"Columnas",nowrap:!0,render:e=>String(e.columnas)},{key:"descripcion",label:"Descripción",nowrap:!0,render:e=>e.descripcion?"Escrita":"Pendiente"},{key:"nombrada",label:"La nombran",nowrap:!0,render:e=>e.nombrada_por?X(e.nombrada_por,"entrada","entradas"):"—"}];function Af({tables:e,empty:o="Ninguna tabla con esos filtros."}){return a`<${de} caption="Tablas del mapa" columns=${dy} rows=${e} rowKey=${r=>r.id} empty=${o} />`}var Rf={q:"",prefijo:"",sinDescripcion:!1};function Lf(e,o,r){let t=new URLSearchParams({limit:String(50)});return r&&t.set("cursor",String(r)),o.q.trim()&&t.set("q",o.q.trim()),o.prefijo&&t.set("prefijo",o.prefijo),o.sinDescripcion&&t.set("sin_descripcion","true"),`/projects/${e}/database/tables?${t}`}function ss(e,{simular:o,reemplaza:r=""}){let t=new URLSearchParams;o&&t.set("simular","true"),r.trim()&&t.set("reemplazar_esquema",r.trim());let n=t.toString();return n?`/projects/${e}/database/import?${n}`:`/projects/${e}/database/import`}function Pf(e){return[{label:"Esquema",value:e.reemplaza?`${e.esquema} (reemplaza a ${e.reemplaza})`:e.esquema},{label:"Tablas y vistas del archivo",value:String(e.tablas)},{label:"Nuevas",value:String(e.nuevas.length)},{label:"Cambiadas",value:String(e.cambiadas.length)},{label:"Quedan obsoletas",value:String(e.obsoletas.length)},{label:"Sin cambios",value:String(e.sin_cambios)},{label:"Descripciones escritas a mano que se conservan",value:String(e.descripciones_conservadas)},{label:"Comentarios omitidos por parecer un secreto",value:String(e.comentarios_omitidos.length)}]}function Df({code:e,admin:o}){let r=I(`/projects/${e}/database`),[t,n]=$(Rf),[i,s]=$(""),[l,p]=$(0),d=!!r.data?.tablas,c=I(d?Lf(e,t,l):null);Do(c.data?.total,l,50,p);let u=g=>{n(g),p(0)},f=g=>{g.preventDefault(),u({...t,q:i.trim()})},m=()=>{r.reload(),c.reload()},v=r.data,b=[{value:"",label:"Todos"},...(c.data?.prefijos??[]).map(g=>({value:g.prefijo,label:`${g.prefijo} (${g.tablas})`}))];return a`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    ${r.error?a`<${L} ...${r.error} onRetry=${r.reload} />`:null}
    ${v?a`<${py} summary=${v} />`:r.loading?a`<${G} label="Cargando el mapa de la base de datos" />`:null}
    ${d?a`<form class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="search" aria-label="Buscar tablas" onSubmit=${f}>
              <${w} id="bd-q" label="Nombre">
                <${q} id="bd-q" type="search" value=${i} onInput=${s} placeholder="vts_turno" maxLength=${100} autocomplete="off" />
              <//>
              <${w} id="bd-prefijo" label="Prefijo">
                <${z} id="bd-prefijo" value=${t.prefijo} onChange=${g=>u({...t,prefijo:g})} options=${b} />
              <//>
              <${Me}
                id="bd-sin-descripcion"
                checked=${t.sinDescripcion}
                onChange=${g=>u({...t,sinDescripcion:g})}
                label="Solo las que no tienen descripción"
              />
              <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} type="submit">Buscar<//></div>
            </form>
            <p class="text-suave text-nota group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
              Primero van las tablas que alguna entrada nombra, porque describirlas ayuda a las búsquedas. La descripción y las notas se
              escriben en la página de cada tabla; sus columnas, claves y relaciones vienen de la base y se actualizan al importar.
            </p>
            ${c.error?a`<${L} ...${c.error} onRetry=${c.reload} />`:null}
            ${c.data?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${X(c.data.total,"tabla","tablas")}</p>
                    <${Af} tables=${c.data.tablas} />
                    ${c.data.total>50?a`<${po} offset=${l} limit=${50} total=${c.data.total} busy=${c.loading} onChange=${p} />`:null}`:c.loading?a`<${G} label="Cargando las tablas" />`:null}`:null}
    ${o?a`<${cy} code=${e} current=${v?.esquema??null} onImported=${m} />`:null}
  </div>`}function py({summary:e}){return e.tablas?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="bd-resumen">
    <${P} level=${2} id="bd-resumen">Mapa de la base de datos<//>
    <${$e}
      items=${[{label:"Esquema de referencia",value:a`<code>${e.esquema}</code>`},{label:"Última importación con cambios",value:he(e.generado_en??void 0)},{label:"Tablas y vistas en uso",value:String(e.tablas)},{label:"Con descripción",value:jo(e.con_descripcion,e.tablas)},{label:"Nombradas por alguna entrada",value:String(e.nombradas)}]}
    />
  </section>`:a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="bd-sin-mapa">
      <${P} level=${2} id="bd-sin-mapa">Este proyecto todavía no tiene el mapa de su base de datos<//>
      <p>
        Quien tenga acceso de solo lectura a la base de desarrollo lo extrae en su máquina con <code>kb bd extraer</code> (la contraseña va
        en la variable <code>KB_BD_PASSWORD</code>), y el administrador sube aquí el archivo que escribe. El usuario de solo lectura lo
        entrega el administrador de la base de datos.
      </p>
    </section>`}function cy({code:e,current:o,onImported:r}){let[t,n]=$(null),[i,s]=$(""),[l,p]=$(null),d=er(),c=oo(d.busy,d.delivered?ft:mt),u=()=>{p(null),d.clear()},f=async()=>{if(!t)return;let v=await d.send(ss(e,{simular:!0,reemplaza:i}),t);v&&p(v)},m=async()=>{if(!t||!l)return;let v=await d.send(ss(e,{simular:!1,reemplaza:i}),t);v&&(c(),V({kind:"ok",title:"Mapa importado",detail:v.commit?`Commit ${ue(v.commit)}.`:"No había cambios: no se hizo ningún commit."}),n(null),s(""),p(null),r())};return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="bd-importar">
    <${P} level=${2} id="bd-importar">Importar una extracción<//>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Suba el archivo JSON que escribe <code>kb bd extraer</code>. Primero se ve qué cambiaría; al importar, todo va en un solo commit, y
      la descripción y las notas que escribieron las personas se conservan.
    </p>
    <${Bo}
      id="bd-archivo"
      label="Archivo del modelo"
      file=${t}
      onChange=${v=>{n(v),u()}}
      accept=".json"
      hint="El archivo que escribe kb bd extraer."
      disabled=${d.busy}
    />
    <${w}
      id="bd-reemplaza"
      label="Esquema que reemplaza (opcional)"
      hint=${`Solo si el archivo es de una copia más nueva de la base, con otro nombre${o?`: escriba ${o}`:""}.`}
    >
      <${q}
        id="bd-reemplaza"
        value=${i}
        onInput=${v=>{s(v),u()}}
        maxLength=${64}
        autocomplete="off"
        describedBy="bd-reemplaza-hint"
      />
    <//>
    <${Jo} id="bd-progreso" progress=${d.progress} failure=${d.failure} />
    ${l?a`<${$e} items=${Pf(l)} />`:null}
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} variant=${l?"secondary":"primary"} busy=${d.busy&&!l} disabled=${!t} onClick=${f}>Ver qué cambiaría<//>
      ${l?a`<${_} busy=${d.busy} onClick=${m}>Importar<//>`:null}
    </div>
  </section>`}function If({initial:e,initialRevision:o,interval:r,profiles:t,busy:n,error:i,onSubmit:s}){let[l,p]=$(e),[d,c]=$(o),[u,f]=$({}),[m,v]=$(void 0),b=we(),g=(C,E)=>{p(k=>k.map((K,D)=>D===C?{...K,...E}:K)),f(k=>{if(!k[C])return k;let{[C]:K,...D}=k;return D})},x=C=>{if(C.preventDefault(),n)return;let E=Pa(d);if(v(E),E){b("grafo-revision-minutos");return}let k=pc(l);f(k);let K=Object.keys(k)[0];K===void 0?s({rows:l,revision:d}):b(`grafo-${K}-${k[Number(K)]?.rama?"rama":"excluir"}`)},h=Object.entries(ut).map(([C,E])=>({value:C,label:E})),y=Object.entries(Ra).map(([C,E])=>({value:C,label:E}));return a`<form class="grid gap-4 max-w-none p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${x} noValidate>
    ${i?a`<${L} ...${i} />`:null}
    <fieldset class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo>
      <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">Cuándo se revisa</legend>
      <${w}
        id="grafo-revision-modo"
        label="Revisión"
        hint="El constructor pregunta a GitLab si cambió algo y construye solo lo que cambió. Siempre puede pedirse «Actualizar» a mano."
      >
        <${z}
          id="grafo-revision-modo"
          value=${d.modo}
          options=${y}
          onChange=${C=>{c(E=>({...E,modo:C})),v(void 0)}}
          describedBy="grafo-revision-modo-hint"
        />
      <//>
      ${d.modo==="periodica"?a`<${w} id="grafo-revision-minutos" label="Cada cuántos minutos" hint=${`Vacío: los ${r} min del constructor.`} error=${m}>
              <${q}
                id="grafo-revision-minutos"
                type="number"
                min="1"
                max="1440"
                value=${d.minutos}
                placeholder=${String(r)}
                onInput=${C=>{c(E=>({...E,minutos:C})),v(void 0)}}
                invalid=${!!m}
                describedBy=${`grafo-revision-minutos-hint${m?" grafo-revision-minutos-error":""}`}
              />
            <//>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">El constructor no lo mira por su cuenta: solo cuando alguien aprieta «Actualizar» o «Reconstruir de cero».</p>`}
    </fieldset>
    ${l.map((C,E)=>{let k=`grafo-${E}`,K=t[C.perfil]??[];return a`<fieldset key=${C.repositorio} class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo>
        <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">${Oo(C.repositorio)}</legend>
        <${Me}
          id=${`${k}-activo`}
          checked=${C.activo}
          onChange=${D=>g(E,{activo:D})}
          label="Graficar este repositorio"
        />
        <${w}
          id=${`${k}-rama`}
          label="Rama"
          hint=${`Vacía: ${C.rama_efectiva??"la rama por omisión del repositorio"}.`}
          error=${u[E]?.rama}
        >
          <${q}
            id=${`${k}-rama`}
            value=${C.rama}
            placeholder=${C.rama_efectiva??""}
            onInput=${D=>g(E,{rama:D})}
            invalid=${!!u[E]?.rama}
            describedBy=${`${k}-rama-hint${u[E]?.rama?` ${k}-rama-error`:""}`}
          />
        <//>
        <${w}
          id=${`${k}-perfil`}
          label="Perfil"
          hint=${K.length?`Deja fuera: ${K.join(", ")}`:"No deja fuera nada por sí solo: valen las exclusiones extra."}
        >
          <${z}
            id=${`${k}-perfil`}
            value=${C.perfil}
            options=${h}
            onChange=${D=>g(E,{perfil:D})}
            describedBy=${`${k}-perfil-hint`}
          />
        <//>
        <${w} id=${`${k}-excluir`} label="Exclusiones extra" hint="Una por línea, como en un .graphifyignore." error=${u[E]?.excluir}>
          <${ie}
            id=${`${k}-excluir`}
            value=${C.excluir}
            rows=${3}
            code
            onInput=${D=>g(E,{excluir:D})}
            invalid=${!!u[E]?.excluir}
            describedBy=${`${k}-excluir-hint${u[E]?.excluir?` ${k}-excluir-error`:""}`}
          />
        <//>
      </fieldset>`})}
    <div class="group/actions flex flex-wrap items-center gap-2 justify-end group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${n}>Guardar<//>
    </div>
  </form>`}var Ur=[{paso:1,label:"Repositorios"},{paso:2,label:"Rama"},{paso:3,label:"Qué entra en el grafo"},{paso:4,label:"Revisar y construir"},{paso:5,label:"Contratos"},{paso:6,label:"Probar"}],uy=/^https:\/\/[^\s/?#@]+(?:\/[^\s/?#@]+)+$/i,my=/^[a-z0-9][a-z0-9._-]{0,99}$/;function zo(e){return e.trim().toLowerCase().replace(/^[a-z+]+:\/\//,"").replace(/^[^@/]+@/,"").replace(/\/+$/,"").replace(/\.git$/,"").replace(/^([^/:]+):\d+\//,"$1/").replace(":","/")}function fy(e){return zo(e).split("/").pop()??""}function qf(e){let o=!e.repos.some(r=>r.configurado);return e.repos.map(r=>({repositorio:r.repositorio,nombre:r.nombre,nuevo:!1,configurado:r.configurado,marcado:o||r.activo,rama:r.rama??r.rama_efectiva??"",perfil:r.perfil,excluir:(r.excluir??[]).join(`
`),credencial:r.credencial,...r.grafo?{grafo:r.grafo}:{}}))}function Mf(e,o){let r=o.trim();if(!uy.test(r))return{error:"Pegue la dirección https del repositorio, como https://gitlab.viamatica.com/grupo/repositorio.git"};let t=fy(r);return my.test(t)?e.some(n=>zo(n.repositorio)===zo(r))?{error:"Ese repositorio ya está en la lista."}:{rows:[...e,{repositorio:r,nombre:t,nuevo:!0,configurado:!1,marcado:!0,rama:"",perfil:"node-ts",excluir:"",credencial:null}]}:{error:`El nombre ${t} no sirve: use minúsculas, números, puntos, guiones o guiones bajos.`}}var Bf={responde:{label:"GitLab responde",tone:"ok"},sin_rama:{label:"GitLab responde; la rama no existe: elíjala en el paso 2",tone:"info"},sin_credencial:{label:"Sin credencial para su grupo",tone:"danger"},rechazada:{label:"GitLab rechazó la credencial",tone:"danger"},sin_respuesta:{label:"GitLab no responde",tone:"warn"}};function ds(e){return Object.hasOwn(Bf,e)?Bf[e]:{label:e,tone:"neutral"}}function gy(e){return e.probe?.estado==="responde"||e.probe?.estado==="sin_rama"}function Nf(e){let o=e.filter(n=>n.marcado);if(!o.length)return"Marque al menos un repositorio.";let r=o.filter(n=>!n.probe);if(r.length)return`Toque «Probar GitLab» para comprobar que el servidor llega a ${r.map(n=>n.nombre).join(", ")}.`;let t=o.find(n=>!gy(n));return t?`${t.nombre}: ${ds(t.probe?.estado??"").label}.`:void 0}function jf(e){let o=e.filter(r=>r.marcado&&!(r.ramas?.ramas.includes(r.rama)??!1));return o.length?`Elija la rama de ${o.map(r=>r.nombre).join(", ")}.`:void 0}function qo(e){return e.split(`
`).map(o=>o.trim()).filter(Boolean)}var Of=200;function Et(e){let o=qo(e);if(o.length>Of)return`Hasta ${Of} líneas.`;if(o.some(r=>r.length>300))return"Cada línea, hasta 300 caracteres.";if(o.some(r=>/[\u0000-\u001f\u007f]/.test(r)))return"Sin caracteres de control."}var Ff=1200;function St(e){return JSON.stringify([e.rama,e.perfil,qo(e.excluir)])}function zf(e){return e.find(o=>o.marcado&&o.preview&&o.pedido_de!==St(o)&&!Et(o.excluir))}function Uf(e){let o=e.find(r=>r.marcado&&Et(r.excluir));return o?`${o.nombre}: ${Et(o.excluir)}`:void 0}function _r(e){return`${new Intl.NumberFormat("es",{maximumFractionDigits:1}).format(e/1024/1024)} MB`}function Vf(e){let o=e.terceros.map(r=>`Entrarían ${r.archivos} archivos de ${r.patron}: casi siempre es código de terceros.`);return e.bytes_estimados>=e.tope_bytes*.8&&o.push(`El grafo pesaría unos ${_r(e.bytes_estimados)}, cerca del tope de ${_r(e.tope_bytes)}: sume exclusiones.`),e.entran||o.push("No entra ningún archivo de código: revise el perfil y las exclusiones."),o}function Hf(e){return`${e} ${e===1?"exclusión extra":"exclusiones extra"}`}function Gf(e,o){if(e.nuevo)return["nuevo en la ficha"];if(!o?.configurado)return e.marcado?["empieza a graficarse"]:[];if(!e.marcado)return o.activo?["deja de graficarse"]:[];let r=o.activo?[]:["vuelve a graficarse"],t=o.rama??o.rama_efectiva??"";e.rama!==t&&r.push(`rama: ${t||"la de GitLab por omisión"} → ${e.rama}`),e.perfil!==o.perfil&&r.push(`perfil: ${o.perfil} → ${e.perfil}`);let n=o.excluir??[],i=qo(e.excluir);return n.join(`
`)!==i.join(`
`)&&r.push(`exclusiones extra: ${n.length} → ${i.length}`),r.length?r:["sin cambios"]}function Kf(e,o){return e!==void 0?`La última construcción tardó ${Sa(e)}.`:`Primera construcción${o===void 0?"":`, con ${o} archivos de código`}: de unos minutos a casi una hora en un repositorio grande.`}function Wf(e){return e.some(o=>o.marcado&&!o.grafo)?"esta_noche":"ahora"}function Qf(e){return e.filter(o=>o.marcado).length>=2}function Yf(e,o,r){let t={};for(let i of e){if(!i.marcado&&!i.configurado)continue;let s=qo(i.excluir);t[i.repositorio]={activo:i.marcado,...i.rama?{rama:i.rama}:{},perfil:i.perfil,...s.length?{excluir:s}:{}}}let n=e.filter(i=>i.nuevo&&i.marcado).map(i=>i.repositorio);return{paso:4,...n.length?{nuevos:n}:{},repos:t,revision:o,construir:r}}var vn={HTTP_CALL:"Llamada HTTP",EVENT:"Evento",QUEUE:"Cola de mensajes",SHARED_DB:"Tabla compartida"};function Xf(e){let o={};return e.desde?.nodo||(o.desde="Elija el nodo de origen entre los que encuentra la búsqueda."),e.hacia?.nodo||(o.hacia="Elija el nodo de destino entre los que encuentra la búsqueda."),Object.hasOwn(vn,e.relacion)||(o.relacion="Elija la relación."),e.nota.trim().length>200&&(o.nota="Hasta 200 caracteres."),!o.desde&&!o.hacia&&e.desde?.repo===e.hacia?.repo&&e.desde?.nodo===e.hacia?.nodo&&(o.hacia="El destino es el mismo nodo que el origen."),o}function Jf(e,o){return{paso:5,contratos:{...e??{},manuales:o}}}function ps(e){let[o]=e;return o?{source:`${o.desde.repo}::${o.desde.nodo}`,target:`${o.hacia.repo}::${o.hacia.nodo}`}:void 0}var Zf="/kb:contexto <la tarea>";function eg({rows:e,loading:o,onChange:r}){let t=e.filter(s=>s.marcado),n=(s,l)=>r(e.map(p=>p.repositorio===s?{...p,rama:l}:p)),i=s=>r(e.map(l=>l.marcado&&l.ramas?.ramas.includes(s)?{...l,rama:s}:l));return a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Las ramas salen de GitLab. Viene elegida development cuando el repositorio la tiene; si no, la que GitLab usa por omisión.</p>
    ${o?a`<${G} label="Preguntando las ramas a GitLab" />`:null}
    ${t.map((s,l)=>{let p=`asistente-rama-${l}`,d=(s.ramas?.ramas??[]).map(c=>({value:c,label:c===s.ramas?.por_omision?`${c} (la de GitLab por omisión)`:c}));return a`<${w} key=${s.repositorio} id=${p} label=${s.nombre} hint=${s.ramas?`${s.ramas.ramas.length} ramas en GitLab`:"Todavía sin ramas"}>
        <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${z}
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
  </div>`}function og({rows:e,busy:o,builderOn:r,error:t,onChange:n,onPreview:i}){let s=e.filter(g=>g.marcado),[l,p]=$(s[0]?.repositorio??""),d=s.find(g=>g.repositorio===l)??s[0];if(!d)return null;let c=g=>n(e.map(x=>x.repositorio===d.repositorio?{...x,...g}:x)),u=Et(d.excluir),f=d.preview,m=f?.ignore_propio?.filter(g=>!qo(d.excluir).includes(g))??[],v=Object.entries(ut).map(([g,x])=>({value:g,label:x})),b=[{key:"ruta",label:"Carpeta",render:g=>a`<code>${g.ruta}</code>`},{key:"entran",label:"Entran",nowrap:!0,render:g=>String(g.entran)},{key:"salen",label:"Quedan afuera",nowrap:!0,render:g=>String(g.salen)},{key:"ejemplos",label:"Ejemplos",render:g=>a`${g.ejemplos.entran.map(x=>a`<span key=${x} class="block text-nota text-tenue">entra: ${x}</span>`)}
        ${g.ejemplos.salen.map(x=>a`<span key=${x} class="block text-nota text-tenue">afuera: ${x}</span>`)}`}];return a`<${bo}
    id="asistente-ignore"
    label="Repositorios marcados"
    tabs=${s.map(g=>({key:g.repositorio,label:g.nombre}))}
    current=${d.repositorio}
    onChange=${p}
  >
    <div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
      <${w}
        id="asistente-perfil"
        label="Perfil"
        hint=${f&&f.perfil_detectado!==d.perfil?`Por sus archivos, el sugerido es «${ut[f.perfil_detectado]}».`:"El perfil deja afuera lo de terceros de cada tipo de proyecto."}
      >
        <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${z}
            id="asistente-perfil"
            value=${d.perfil}
            options=${v}
            onChange=${g=>c({perfil:g})}
            describedBy="asistente-perfil-hint"
          />
          ${f&&f.perfil_detectado!==d.perfil?a`<${_} variant="ghost" size="sm" onClick=${()=>c({perfil:f.perfil_detectado})}>Usar el sugerido<//>`:null}
        </div>
      <//>
      <${w} id="asistente-excluir" label="Exclusiones extra" hint="Una por línea, como en un .graphifyignore; se suman a las del perfil." error=${u}>
        <${ie}
          id="asistente-excluir"
          value=${d.excluir}
          rows=${4}
          code
          onInput=${g=>c({excluir:g})}
          invalid=${!!u}
          describedBy=${`asistente-excluir-hint${u?" asistente-excluir-error":""}`}
        />
      <//>
      ${m.length?a`<div class="text-nota">
              <p>El repositorio trae su propio .graphifyignore, que el constructor no usa si no lo suma:</p>
              <pre class="max-h-80 overflow-y-auto"><code>${m.join(`
`)}</code></pre>
              <${_} variant="secondary" size="sm" onClick=${()=>c({excluir:[...qo(d.excluir),...m].join(`
`)})}>Sumar estas líneas<//>
            </div>`:null}
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${_} variant="secondary" busy=${o} disabled=${!r||!!u} onClick=${()=>i(d)}>Calcular la vista previa<//>
      </div>
      ${r&&f&&!u&&d.preview_de!==St(d)?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" role="status">La vista previa es de antes del último cambio: se recalcula en un momento.</p>`:null}
      ${t?a`<${L} ...${t} />`:null}
      ${f?a`<div class="grid overflow-hidden border rounded-lg border-linea bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(max(10rem,_25%),_1fr))] [&:has(>_:only-child)]:w-fit [&:has(>_:only-child)]:[grid-template-columns:minmax(12rem,_max-content)]">
                <${De} label="Archivos de código" value=${f.codigo} hint=${`de ${f.archivos} en la rama ${f.rama}`} />
                <${De} label="Entran al grafo" value=${f.entran} tone=${f.entran?"ok":"danger"} />
                <${De} label="Quedan afuera" value=${f.salen} />
                <${De}
                  label="Tamaño estimado"
                  value=${_r(f.bytes_estimados)}
                  hint=${`tope ${_r(f.tope_bytes)}`}
                  tone=${f.bytes_estimados>=f.tope_bytes*.8?"warn":"neutral"}
                />
              </div>
              ${Vf(f).map(g=>a`<p key=${g}><${J} tone="warn" dot>Atención<//> ${g}</p>`)}
              <${de} caption="Qué entra en el grafo, por carpeta" columns=${b} rows=${f.carpetas} rowKey=${g=>g.ruta} empty="La rama no tiene archivos de código." />`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">La vista previa cuenta los archivos de la rama sin construir nada: tarda unos segundos, o un par de minutos en un repositorio grande.</p>`}
    </div>
  <//>`}function rg({id:e,label:o,code:r,repos:t,value:n,error:i,onChange:s}){let[l,p]=$(n?.repo??t[0]??""),[d,c]=$(""),[u,f]=$([]),[m,v]=$(!1),[b,g]=$(void 0),x=async()=>{if(d.trim()){v(!0),g(void 0);try{let h=new URLSearchParams({project:r,repo:l,q:d.trim()}),y=await M.get(`/graphs/nodes?${h}`);f(y.nodos),y.nodos.length||g("Ningún nodo de ese grafo coincide: pruebe con otro nombre.")}catch(h){g(Le(h).detail??Le(h).title)}finally{v(!1)}}};return a`<fieldset class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo>
    <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">${o}</legend>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <label class="sr-only" for=${`${e}-repo`}>${o}: repositorio</label>
      <${z}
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
      <${_} variant="secondary" size="sm" busy=${m} disabled=${!d.trim()} onClick=${x}>Buscar<//>
    </div>
    ${n?a`<p>Elegido: <code>${n.repo}::${n.nodo}</code>${n.label?a` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">(${n.label})</span>`:null}</p>`:null}
    ${i?a`<p id=${`${e}-error`} class="text-nota font-medium text-error animate-cae">${i}</p>`:null}
    ${b?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${b}</p>`:null}
    ${u.length?a`<ul class="grid gap-1 p-0 list-none">
            ${u.map(h=>a`<li key=${h.id}>
                <${_} variant="ghost" size="sm" onClick=${()=>s({repo:l,nodo:h.id,label:h.label})}>${h.label}<//>
                <span class="block text-nota text-tenue">${h.archivo}${h.linea?`:${h.linea.replace(/^L/,"")}`:""}</span>
              </li>`)}
          </ul>`:null}
  </fieldset>`}function tg({code:e,repos:o,manuales:r,onChange:t}){let[n,i]=$(void 0),[s,l]=$(void 0),[p,d]=$("QUEUE"),[c,u]=$(""),[f,m]=$({}),[v,b]=$(0),g=()=>{let h=Xf({...n?{desde:n}:{},...s?{hacia:s}:{},relacion:p,nota:c});if(m(h),Object.keys(h).length||!n||!s)return;let y={desde:{repo:n.repo,nodo:n.nodo},hacia:{repo:s.repo,nodo:s.nodo},relacion:p,...c.trim()?{nota:c.trim()}:{}};t([...r,y]),i(void 0),l(void 0),u(""),b(C=>C+1)},x=Object.entries(vn).map(([h,y])=>({value:h,label:y}));return a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    ${r.length?a`<ul class="grid gap-1 p-0 list-none">
            ${r.map((h,y)=>a`<li key=${`${h.desde.repo}::${h.desde.nodo}->${h.hacia.repo}::${h.hacia.nodo}:${h.relacion}`}>
                <code>${h.desde.repo}::${h.desde.nodo}</code> → <code>${h.hacia.repo}::${h.hacia.nodo}</code>
                <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota"> (${vn[h.relacion]}${h.nota?`: ${h.nota}`:""})</span>
                <${_} variant="ghost" size="sm" onClick=${()=>t(r.filter((C,E)=>E!==y))}>Quitar<//>
              </li>`)}
          </ul>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Todavía no hay contratos a mano.</p>`}
    <div key=${v} class="group/grid grid items-start gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(19rem,_100%),_1fr))]">
      <${rg} id="contrato-desde" label="Desde" code=${e} repos=${o} value=${n} error=${f.desde} onChange=${i} />
      <${rg} id="contrato-hacia" label="Hacia" code=${e} repos=${o} value=${s} error=${f.hacia} onChange=${l} />
    </div>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${w} id="contrato-relacion" label="Relación" error=${f.relacion}>
        <${z} id="contrato-relacion" value=${p} options=${x} onChange=${d} />
      <//>
      <${w} id="contrato-nota" label="Nota (opcional)" error=${f.nota}>
        <${q} id="contrato-nota" value=${c} onInput=${u} maxLength=${200} placeholder="por ejemplo: cola de pedidos" />
      <//>
    </div>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} variant="secondary" onClick=${g}>Agregar el contrato<//>
    </div>
  </div>`}function ag({rows:e,busy:o,builderOn:r,onChange:t,onProbe:n}){let[i,s]=$(""),[l,p]=$(void 0),d=()=>{let u=Mf(e,i);if("error"in u){p(u.error);return}p(void 0),s(""),t(u.rows)},c=(u,f)=>t(e.map((m,v)=>v===u?{...m,marcado:f}:m));return a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Marque los repositorios que el constructor va a graficar. «Probar GitLab» comprueba, con la credencial del grupo de cada
      uno, que GitLab responde; sin eso no se puede seguir.
    </p>
    <ul class="grid gap-1 p-0 list-none">
      ${e.map((u,f)=>{let m=u.probe?ds(u.probe.estado):void 0;return a`<li key=${u.repositorio} class="grid gap-1 py-2 border-b border-linea last:border-0">
          <${Me} id=${`asistente-repo-${f}`} checked=${u.marcado} onChange=${v=>c(f,v)} label=${u.nombre} />
          <span class="block text-nota text-tenue">${u.repositorio}${u.nuevo?" · nuevo: se suma a la ficha al guardar":""}</span>
          <span class="block text-nota text-tenue">${u.credencial?`credencial de ${u.credencial}`:"sin credencial del panel que lo cubra"}</span>
          ${m?a`<span><${J} tone=${m.tone} dot>${m.label}<//>${u.probe?.estado==="sin_credencial"||u.probe?.estado==="rechazada"?a` <${Y} to="/grafos?pestana=credenciales">Cargar o reemplazar la credencial<//>`:null}</span>
                ${u.probe?.mensaje&&u.probe.estado!=="responde"?a`<span class="block text-nota text-tenue">${u.probe.mensaje}</span>`:null}`:null}
        </li>`})}
    </ul>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} variant="secondary" busy=${o} disabled=${!r||!e.some(u=>u.marcado)} onClick=${n}>Probar GitLab<//>
    </div>
    <${w} id="asistente-nuevo" label="Agregar un repositorio" hint="Su dirección https; se suma a la ficha del proyecto al guardar." error=${l}>
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${q}
          id="asistente-nuevo"
          value=${i}
          onInput=${u=>{s(u),p(void 0)}}
          placeholder="https://gitlab.viamatica.com/grupo/repositorio.git"
          invalid=${!!l}
          describedBy=${`asistente-nuevo-hint${l?" asistente-nuevo-error":""}`}
        />
        <${_} variant="secondary" disabled=${!i.trim()} onClick=${d}>Agregar<//>
      </div>
    <//>
  </div>`}function ng({current:e,reached:o,skip:r=[],onOpen:t}){return a`<ol class="flex flex-wrap gap-1.5 p-0 list-none" aria-label="Pasos del asistente">
    ${Ur.filter(n=>!r.includes(n.paso)).map(n=>{let i=n.paso===e?"actual":n.paso<=o?"hecho":"pendiente",s=`${n.paso}. ${n.label}`;return a`<li key=${n.paso} class=${i==="actual"?"px-2.5 py-1 border rounded-lg border-accion bg-accion-tenue font-semibold":i==="pendiente"?"px-2.5 py-1 border rounded-lg border-linea bg-superficie text-suave":"px-2.5 py-1 border rounded-lg border-linea bg-superficie"}>
        ${i==="hecho"?a`<${_} variant="ghost" size="sm" onClick=${()=>t(n.paso)}>${s}<//>`:a`<span aria-current=${i==="actual"?"step":void 0}>${s}</span>`}
      </li>`})}
  </ol>`}var ig=75e3,by=11*6e4;function $y(e){let{title:o,detail:r,problems:t,requestId:n}=Le(e);return{title:o,...r?{detail:r}:{},...t?.length?{problems:t}:{},...n?{requestId:n}:{}}}function sg({code:e,onClose:o,onOpenContracts:r}){let t=I(`/graphs/wizard/${e}`);return t.error?a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${L} ...${t.error} onRetry=${t.reload} />
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} variant="ghost" onClick=${o}>Cerrar el asistente<//></div>
    </section>`:t.data?a`<${vy} code=${e} view=${t.data} onClose=${o} onOpenContracts=${r} />`:a`<${G} label="Abriendo el asistente" />`}function vy({code:e,view:o,onClose:r,onOpenContracts:t}){let[n,i]=$(()=>qf(o)),[s,l]=$(()=>Math.min(Math.max(o.paso,1),6)),[p,d]=$(o.paso),[c,u]=$(void 0),[f,m]=$(null),[v,b]=$(void 0),[g,x]=$(()=>La(o.revision)),[h,y]=$(void 0),C=h??Wf(n),[E,k]=$(o.paso>=4),[K,D]=$(o.contratos?.manuales??[]),[O,T]=$(void 0),[H,A]=$(""),[S,N]=$(void 0),[F,oe]=$(()=>ps(o.contratos?.manuales??[])??{source:"",target:""}),[fe,j]=$(void 0),W=o.constructor.corre,se=n.filter(U=>U.marcado),_e=new Map(o.repos.map(U=>[U.repositorio,U])),B=Qf(n),ne=I(s>=4?"/graphs":null),Ae=ne.data?.grafos.filter(U=>U.proyecto===e)??[];tr(s===4&&E&&Rr(ne.data&&{...ne.data,grafos:Ae},void 0),ne.reload,15e3);let Ee=[...new Set(Ae.filter(U=>U.grafo&&U.repo!=="_contratos").map(U=>U.repo))],ge=async(U,pe)=>{u(U),m(null);try{await pe()}catch(je){m($y(je))}finally{u(void 0)}},He=U=>{i(U),b(void 0)},$o=()=>ge("probar",async()=>{let U=await M.post(`/graphs/wizard/${e}/repos/test`,{repositorios:se.map(je=>je.repositorio)},{timeoutMs:ig}),pe=new Map(U.resultados.map(je=>[zo(je.repositorio),je]));He(n.map(je=>pe.has(zo(je.repositorio))?{...je,probe:pe.get(zo(je.repositorio))}:je))});Q(()=>{if(s!==2||!W)return;let U=n.filter(pe=>pe.marcado&&!pe.ramas);U.length&&ge("ramas",async()=>{let pe=await Promise.all(U.map(async ro=>{let no=new URLSearchParams({repositorio:ro.repositorio});return await M.get(`/graphs/wizard/${e}/branches?${no}`,{timeoutMs:ig})})),je=new Map(pe.map(ro=>[zo(ro.repositorio),ro]));i(ro=>ro.map(no=>{let Mo=je.get(zo(no.repositorio));return Mo?{...no,ramas:Mo,rama:Mo.ramas.includes(no.rama)?no.rama:Mo.sugerida??""}:no}))})},[s]);let vo=U=>{let pe=St(U);return i(je=>je.map(ro=>ro.repositorio===U.repositorio?{...ro,pedido_de:pe}:ro)),ge(`vista:${U.repositorio}`,async()=>{let je=await M.post(`/graphs/wizard/${e}/preview`,{repositorio:U.repositorio,rama:U.rama,perfil:U.perfil,excluir:qo(U.excluir)},{timeoutMs:by});i(ro=>ro.map(no=>no.repositorio===U.repositorio?{...no,preview:je,preview_de:pe}:no))})};Q(()=>{if(s!==3||!W||c)return;let U=zf(n);if(!U)return;let pe=setTimeout(()=>{vo(U)},Ff);return()=>clearTimeout(pe)},[s,n,c]);let R=()=>ge("guardar",async()=>{await M.put(`/graphs/wizard/${e}`,Yf(n,Da(g),C)),k(!0),d(U=>Math.max(U,4)),i(U=>U.map(pe=>({...pe,nuevo:!1,configurado:pe.configurado||pe.marcado}))),V({kind:"ok",title:"Configuración guardada",detail:C==="ahora"?"El constructor empieza en su próximo minuto.":`El constructor construye de ${o.ventana.desde} a ${o.ventana.hasta}.`}),ne.reload()});Q(()=>{s===5&&ge("contratos",async()=>{T(await M.post("/graphs/contracts/preview",{project:e}))})},[s]);let te=()=>ge("guardar-contratos",async()=>{await M.put(`/graphs/wizard/${e}`,Jf(o.contratos,K)),V({kind:"ok",title:"Contratos guardados",detail:"El constructor rearma la capa en su próximo minuto."}),oe(U=>U.source.trim()||U.target.trim()?U:ps(K)??U),d(U=>Math.max(U,5)),l(6)}),be=()=>ge("consultar",async()=>{let U=await M.post("/graphs/query",{project:e,query:H.trim()});N(U.texto)}),Ne=()=>ge("camino",async()=>{let U=await M.post("/graphs/path",{project:e,source:F.source.trim(),target:F.target.trim()});j(U.texto)}),Ue=()=>ge("terminar",async()=>{await M.put(`/graphs/wizard/${e}`,{paso:6}),r()}),To=U=>U+1===5&&!B?6:U+1,nr=U=>U-1===5&&!B?4:U-1,Tt=()=>{let U=s===1?Nf(n):s===2?jf(n):s===3?Uf(n):void 0;if(b(U),U)return;let pe=To(s);d(je=>Math.max(je,pe)),l(pe)},At=U=>{b(void 0),l(U)},yr=Pa(g);return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="asistente-titulo">
    <div class="group/actions flex flex-wrap items-center gap-2 justify-between group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${P} level=${2} id="asistente-titulo">Configurar paso a paso<//>
      <${_} variant="ghost" size="sm" onClick=${r}>Cerrar el asistente<//>
    </div>
    <${ng} current=${s} reached=${p} skip=${B?[]:[5]} onOpen=${At} />
    ${W?null:a`<p class="text-nota">
            <${J} tone="warn" dot>Constructor apagado<//> El asistente le pregunta a GitLab a través del constructor: enciéndalo en <${Y} to="/grafos?pestana=constructor">Sistema → Grafos<//> para probar los repositorios, ver sus ramas y la vista previa.
          </p>`}
    ${f?a`<${L} ...${f} />`:null}

    ${s===1?a`<${ag} rows=${n} busy=${c==="probar"} builderOn=${W} onChange=${He} onProbe=${$o} />`:null}
    ${s===2?a`<${eg} rows=${n} loading=${c==="ramas"} onChange=${He} />`:null}
    ${s===3?a`<${og}
            rows=${n}
            busy=${c?.startsWith("vista:")??!1}
            builderOn=${W}
            error=${null}
            onChange=${He}
            onPreview=${vo}
          />`:null}
    ${s===4?a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            <ul class="grid gap-1 p-0 list-none" aria-label="Lo que se guarda">
              ${n.filter(U=>U.marcado||U.configurado).map(U=>{let pe=Ae.find(je=>je.repo===U.nombre)?.ultima_construccion_ms;return a`<li key=${U.repositorio}>
                    <strong>${U.nombre}</strong>
                    ${U.marcado?a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota"> · rama ${U.rama} · perfil ${U.perfil} · ${Hf(qo(U.excluir).length)}${U.preview?` · unos ${_r(U.preview.bytes_estimados)}`:""}</span>`:null}
                    <span class="block text-nota text-tenue">${Gf(U,_e.get(U.repositorio)).join(" · ")}</span>
                    ${U.marcado?a`<span class="block text-nota text-tenue">${Kf(pe,U.preview?.entran)}</span>`:null}
                  </li>`})}
            </ul>
            <div class="group/grid grid items-start gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(19rem,_100%),_1fr))]">
              <${w} id="asistente-revision" label="Cuándo se revisa" hint="Cada cierto tiempo, el constructor pregunta a GitLab y construye solo lo que cambió.">
                <${z}
                  id="asistente-revision"
                  value=${g.modo}
                  options=${Object.entries(Ra).map(([U,pe])=>({value:U,label:pe}))}
                  onChange=${U=>x(pe=>({...pe,modo:U}))}
                  describedBy="asistente-revision-hint"
                />
              <//>
              ${g.modo==="periodica"?a`<${w} id="asistente-minutos" label="Cada cuántos minutos" hint="Vacío: los del constructor." error=${yr}>
                      <${q}
                        id="asistente-minutos"
                        type="number"
                        min="1"
                        max="1440"
                        value=${g.minutos}
                        onInput=${U=>x(pe=>({...pe,minutos:U}))}
                        invalid=${!!yr}
                        describedBy="asistente-minutos-hint"
                      />
                    <//>`:null}
              <${w}
                id="asistente-construir"
                label="Cuándo construir"
                hint="Con un repositorio que todavía no tiene grafo, esta noche por omisión: la primera construcción de uno grande puede tardar casi una hora."
              >
                <${z}
                  id="asistente-construir"
                  value=${C}
                  options=${[{value:"ahora",label:"Ahora"},{value:"esta_noche",label:`Esta noche (de ${o.ventana.desde} a ${o.ventana.hasta})`}]}
                  onChange=${U=>y(U==="esta_noche"?"esta_noche":"ahora")}
                  describedBy="asistente-construir-hint"
                />
              <//>
            </div>
            <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
              <${_} busy=${c==="guardar"} disabled=${!!yr} onClick=${R}>${E?"Guardar de nuevo":"Guardar y construir"}<//>
            </div>
            ${E?a`<${P} level=${3}>Avance<//>
                    ${ne.data?a`<${Fr} rows=${Ae} now=${Date.now()} showProject=${!1} empty="Todavía no hay grafos: el constructor los trae en su próximo minuto." />`:a`<${G} label="Cargando el avance" />`}`:null}
          </div>`:null}
    ${s===5?a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
              Las reglas automáticas unen los repositorios por las variables con la URL de cada servicio, las rutas del gateway y el proxy del
              front. Esto es lo que encuentran hoy, con lo último que leyó el constructor:
            </p>
            <${$n} preview=${O} loading=${c==="contratos"} now=${Date.now()} />
            ${t?a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} variant="ghost" size="sm" onClick=${t}>Editar las reglas en la pestaña Contratos<//></div>`:null}
            <${P} level=${3}>Contratos a mano<//>
            <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Lo que las reglas no ven, como una cola, un evento o una tabla que dos repositorios usan, se declara aquí, entre nodos que existen en los grafos.</p>
            ${Ee.length?a`<${tg} code=${e} repos=${Ee} manuales=${K} onChange=${D} />`:a`<p class="text-nota">Los contratos a mano se declaran cuando los repositorios tienen su grafo: vuelva cuando termine la construcción.</p>`}
            <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
              <${_} busy=${c==="guardar-contratos"} onClick=${te}>Guardar los contratos y seguir<//>
            </div>
          </div>`:null}
    ${s===6?a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            <${w} id="asistente-consulta" label="Una pregunta al grafo" hint="Nombres de clases, funciones o archivos del proyecto, como los usaría un agente.">
              <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
                <${q} id="asistente-consulta" value=${H} onInput=${A} placeholder=${se[0]?.nombre??""} describedBy="asistente-consulta-hint" />
                <${_} variant="secondary" busy=${c==="consultar"} disabled=${H.trim().length<2} onClick=${be}>Consultar el grafo<//>
              </div>
            <//>
            ${S?a`<pre class="max-h-80 overflow-y-auto"><code>${S}</code></pre>`:null}
            ${Ee.length>=2?a`<${w} id="asistente-desde" label="Un camino entre dos repositorios" hint="Ids exactos (repositorio::nodo) o nombres; cruza por los contratos.">
                      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
                        <${q} id="asistente-desde" value=${F.source} onInput=${U=>oe(pe=>({...pe,source:U}))} placeholder="desde" describedBy="asistente-desde-hint" />
                        <label class="sr-only" for="asistente-hacia">Hacia</label>
                        <${q} id="asistente-hacia" value=${F.target} onInput=${U=>oe(pe=>({...pe,target:U}))} placeholder="hacia" />
                        <${_} variant="secondary" busy=${c==="camino"} disabled=${!F.source.trim()||!F.target.trim()} onClick=${Ne}>Buscar el camino<//>
                      </div>
                    <//>
                    ${fe?a`<pre class="max-h-80 overflow-y-auto"><code>${fe}</code></pre>`:null}`:null}
            <p>En Claude Code, dentro de un repositorio del proyecto, el contexto de una tarea ya consulta este grafo (MCP kb-grafos):</p>
            <${ao} id="asistente-comando" label="Comando" value=${Zf} />
            <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
              <${_} busy=${c==="terminar"} onClick=${Ue}>Terminar<//>
            </div>
          </div>`:null}

    ${v?a`<p class="text-nota font-medium text-error animate-cae" role="alert">${v}</p>`:null}
    <div class="group/actions flex flex-wrap items-center gap-2 justify-between group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      ${s>1?a`<${_} variant="secondary" onClick=${()=>At(nr(s))}>Atrás<//>`:a`<span></span>`}
      ${s<=3||s===4&&E?a`<${_} onClick=${Tt}>Siguiente<//>`:null}
    </div>
  </section>`}function lg({code:e,graphs:o,onOpenContracts:r}){let[t,n]=$(!1),i=I(t?null:"/graphs/config"),l=I(t?null:`/graphs/wizard/${e}`).data?.paso??1,p=l>1&&l<Ur.length?Ur.find(b=>b.paso===l):void 0,d=o.data?.grafos.filter(b=>b.proyecto===e)??[];tr(Rr(o.data&&{...o.data,grafos:d},void 0),o.reload,15e3);let c=gn(o.reload),u=i.data?.proyectos[e],f=d.some(b=>b.activo&&b.repo!=="_contratos"),m=xe(async b=>{await M.put(`/graphs/config/proyectos/${e}`,cc(b.rows,u?.contratos,Da(b.revision))),V({kind:"ok",title:"Configuración guardada",detail:"El constructor la toma en su próximo minuto."}),i.reload(),o.reload()});if(t)return a`<${sg} code=${e} onClose=${()=>{n(!1),o.reload()}} onOpenContracts=${r} />`;let v=!d.some(b=>b.grafo);return a`<section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="proyecto-grafos">
      <div class="group/actions flex flex-wrap items-center gap-2 justify-between group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${P} level=${2} id="proyecto-grafos">Grafos del proyecto<//>
        <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${_} variant=${v||p?"primary":"secondary"} onClick=${()=>n(!0)}>Configurar paso a paso<//>
          ${f?a`<${_} variant="secondary" busy=${c.busyKey===`proyecto:${e}`} onClick=${()=>c.updateProject(e)}>Actualizar el proyecto<//>`:null}
        </div>
      </div>
      ${p?a`<p class="text-nota">
              El asistente quedó en el paso ${p.paso} de ${Ur.length}, «${p.label}»: «Configurar paso a paso» sigue desde ahí.
            </p>`:null}
      ${o.error?a`<${L} ...${o.error} onRetry=${o.reload} />`:null}
      ${o.data?a`<${Fr}
              rows=${d}
              now=${Date.now()}
              showProject=${!1}
              busyKey=${c.busyKey}
              onUpdate=${c.update}
              onRebuild=${c.rebuild}
              onRemove=${c.askRemove}
              empty="El proyecto todavía no tiene grafos ni repositorios activos."
            />`:a`<${G} label="Cargando los grafos" />`}
    </section>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="proyecto-grafos-config">
      <${P} level=${2} id="proyecto-grafos-config">Qué grafica el constructor<//>
      ${i.error?a`<${L} ...${i.error} onRetry=${i.reload} />`:null}
      ${i.data?u?.repos.length?a`<${If}
                key=${JSON.stringify([u.repos,u.revision??null])}
                initial=${dc(u.repos)}
                initialRevision=${La(u.revision)}
                interval=${i.data.constructor.intervaloMinutos}
                profiles=${i.data.contenido_perfiles}
                busy=${m.busy}
                error=${m.failure?.error??null}
                onSubmit=${m.submit}
              />`:a`<${Pe} title="La ficha del proyecto no lista repositorios.">Agréguelos en la ficha para graficarlos.<//>`:i.loading?a`<${G} label="Cargando la configuración" />`:null}
    </section>
    ${c.dialog}`}var cs=[{key:"ficha",label:"Ficha"},{key:"modulos",label:"Módulos"},{key:"documentos",label:"Documentos"},{key:"basedatos",label:"Base de datos"},{key:"historial",label:"Historial"},{key:"grafos",label:"Grafos"}],us={key:"contratos",label:"Contratos"},hy=30,ms=200;function dg({params:e}){let o=e.codigo??"",r=We.test(o),t=`/projects/${o}`,[n,i]=$("ficha"),s=ye(),l=le(s?.user.role??"","admin"),p=I(r?t:null),d=I(r&&n==="modulos"?`${t}/modules`:null),c=I(r&&n==="documentos"?`/documents?project=${o}&limit=${ms}`:null),u=un(r&&n==="historial"?`${t}/history`:null,hy),f=I(r&&l?"/graphs":null),m=l?f.data&&rc(f.data.grafos,o)?[...cs,us]:cs:cs.filter(h=>h.key!=="grafos");if(!r)return a`<${ee} title="Proyecto">
      <${Pe} title="No existe ese proyecto."><${Y} to="/proyectos">Volver a Proyectos<//><//>
    <//>`;let v=(h,y,C)=>h.error?a`<${L} ...${h.error} onRetry=${h.reload} />`:h.data?C(h.data):a`<${G} label=${y} />`,b=p.data,g=null;if(b&&n==="ficha"&&(g=a`<${Sf} overview=${b} />`),n==="modulos"&&(g=a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        ${l?a`<${Y} to=${`/proyectos/${o}/modulos/nuevo`} variant="secondary">Nuevo módulo<//>`:null}
        <${Y} to=${Lo("/entradas/nueva",{proyecto:o})} variant="secondary">Nueva entrada<//>
      </div>
      ${v(d,"Cargando los módulos",h=>a`<${Ef} modules=${h} />`)}`),n==="documentos"&&(g=a`${l?a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${Y} to=${Lo("/documentos/nuevo",{proyecto:o})} variant="secondary">Registrar documento<//></div>`:null}
      ${v(c,"Cargando los documentos",h=>a`<${Ua} documents=${h.documentos} empty="El proyecto todavía no tiene documentos." />
          ${h.total>ms?a`<p class="text-suave text-nota group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
                  Se muestran ${ms} de ${h.total}: <${Y} to=${Lo("/documentos",{proyecto:o})}>vea todos los del proyecto en Documentos<//>.
                </p>`:null}`)}`),n==="basedatos"&&(g=a`<${Df} code=${o} admin=${l} />`),n==="grafos"&&l){let h=m.includes(us)?()=>i("contratos"):void 0;g=a`<${lg} code=${o} graphs=${f} onOpenContracts=${h} />`}n==="contratos"&&m.includes(us)&&(g=a`<${Tf} code=${o} />`),n==="historial"&&(g=a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Los commits que tocaron la carpeta del proyecto, del más reciente al más antiguo. Lo que cambió cada uno se ve en su entrada.</p>
      ${v(u,"Cargando el historial",h=>a`<${dn} commits=${h.commits} />
          ${u.hasMore?a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} variant="secondary" busy=${u.busy} onClick=${()=>u.more()}>Ver más<//></div>`:null}`)}`);let x=b&&l?a`<${Y} to=${`/entradas/${b.ficha.id}?editar=campos`} variant="secondary">Editar la ficha<//>`:null;return a`<${ee}
    title=${b?`${b.ficha.titulo} (${o})`:o}
    badges=${b?a`<${xo} value=${b.ficha.frontmatter.estado_proyecto} />`:null}
    mark=${b?a`<${Cr} code=${o} family=${String(b.ficha.frontmatter.familia??"")} size="lg" />`:void 0}
    actions=${x}
  >
    ${p.error?a`<${L} ...${p.error} onRetry=${p.reload} />`:null}
    ${b?a`<${bo} id="proyecto" label="Partes del proyecto" tabs=${m} current=${n} onChange=${i}>${g}<//>`:p.loading?a`<${G} label="Cargando el proyecto" />`:null}
  <//>`}function _y({project:e}){let o=Ir(e);return o?a`<${J} tone="warn" dot>${o} por verificar<//>`:a`<${J} tone="ok" dot>Al día<//>`}function yy({project:e}){let o=mo(Po,r=>r.pinned.some(t=>t.codigo===e.codigo));return a`<button type="button" class="inline-flex items-center justify-center w-7 h-7 border-0 rounded-lg bg-transparent text-tenue hover:bg-hundido hover:text-tinta aria-pressed:text-accion aria-pressed:[&_path]:fill-accion-tenue" aria-pressed=${o?"true":"false"} aria-label=${`Fijar ${e.titulo} en el menú`} title=${o?"Quitar del menú":"Fijar en el menú"} onClick=${()=>Gl(e)}><${Ce} name="fijar" /></button>`}var xy=[{key:"proyecto",label:"Proyecto",sort:e=>e.titulo,render:e=>a`<${Ke} to=${`/proyectos/${e.codigo}`} title=${e.titulo} id=${du(e)} mark=${a`<${Cr} code=${e.codigo} family=${e.familia} />`} />`},{key:"familia",label:"Familia",nowrap:!0,sort:e=>e.familia??"",render:e=>e.familia??"—"},{key:"modulos",label:"Módulos",numeric:!0,sort:e=>e.modulos??0,render:e=>e.modulos??"—"},{key:"documentos",label:"Documentos",numeric:!0,sort:e=>e.documentos??0,render:e=>e.documentos??"—"},{key:"estado",label:"Estado",nowrap:!0,sort:e=>Ir(e),render:e=>a`<${_y} project=${e} />`},{key:"actualizado",label:"Actualizado",nowrap:!0,sort:e=>e.actualizado??"",render:e=>he(e.actualizado)},{key:"fijar",label:"Fijar",nowrap:!0,render:e=>a`<${yy} project=${e} />`}];function pg({projects:e,empty:o}){return a`<${de}
    caption="Proyectos"
    columns=${xy}
    rows=${e}
    rowKey=${r=>r.codigo}
    pageSize=${25}
    start=${{key:"actualizado",down:!0}}
    empty=${o}
  />`}function wy(e,o){return e.length?o.text.trim()||o.familia?"Ningún proyecto de esta pestaña coincide con los filtros.":o.tab==="pendientes"?"Ningún proyecto tiene entradas por verificar.":"Todos los proyectos tienen entradas por verificar.":"Todavía no hay proyectos registrados."}function cg(){let e=I("/projects"),o=I("/config"),[r,t]=Co("proyectos",{tab:"todos",text:""}),n=e.data??[],i=iu(n),s=pu(n,r),l=!!(r.familia||r.text||r.area||r.criticidad);return a`<${ee}
    help=${Fe("/proyectos")}
    title="Proyectos"
    description="Los proyectos de la base de conocimiento, con sus módulos, sus documentos y las entradas que falta verificar."
    actions=${a`<${Y} to="/proyectos/nuevo" variant="primary">Nuevo proyecto<//>`}
  >
    ${e.error?a`<${L} ...${e.error} onRetry=${e.reload} />`:null}
    ${e.data?a`<div class="group/tiles-vivas grid grid-cols-2 gap-2.5 overflow-visible border-linea border-0 rounded-none bg-transparent [grid-template-columns:repeat(auto-fill,_minmax(max(10rem,_25%),_1fr))] shadow-none @min-[40rem]:grid-cols-4 [&:has(>_:only-child)]:w-fit [&:has(>_:only-child)]:[grid-template-columns:minmax(12rem,_max-content)]">
              <${De} icon="proyectos" section="proyectos" label="Proyectos" value=${i.proyectos} />
              <${De} icon="caja" section="grafos" label="Módulos" value=${i.modulos} />
              <${De} icon="documentos" section="documentos" label="Documentos" value=${i.documentos} />
              <${De} icon="verificacion" section="verificacion" label="Por verificar" value=${i.pendientes} tone=${i.pendientes?"warn":"ok"} to="/verificacion" />
            </div>
            <div class="group/listing p-0 border rounded-xl border-linea/70 bg-superficie shadow-suave [&_[role=tabpanel]]:gap-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
              <${bo}
                id="proyectos"
                label="Proyectos según su verificación"
                tabs=${lu(n)}
                current=${r.tab}
                onChange=${p=>t({...r,tab:p})}
              >
                <div class="group/listing-tools flex flex-wrap items-center gap-2 px-4 py-3">
                  <div class="flex items-center gap-2 h-8.5 w-full max-w-80 px-3 border rounded-full border-linea bg-superficie text-tenue shadow-suave transition-colors group-[&]/listing-tools:max-w-72 focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-accion hover:border-control">
                    <label class="sr-only" for="proyectos-filtro">Filtrar por nombre, código o familia</label>
                    <${Ce} name="buscar" />
                    <input
                      id="proyectos-filtro"
                      class="flex-1 min-w-0 border-0 outline-none bg-transparent text-tinta placeholder:text-tenue"
                      type="search"
                      value=${r.text}
                      onInput=${p=>t({...r,text:p.currentTarget.value})}
                      placeholder="Nombre, código o familia"
                      maxlength="120"
                      autocomplete="off"
                    />
                  </div>
                  <div>
                    <label class="sr-only" for="proyectos-familia">Todas las familias</label>
                    <${z}
                      id="proyectos-familia"
                      value=${r.familia??""}
                      onChange=${p=>t({...r,familia:p})}
                      options=${[{value:"",label:"Todas las familias"},...Ga(n).map(p=>({value:p,label:p}))]}
                    />
                  </div>
                  <div>
                    <label class="sr-only" for="proyectos-area">Todas las áreas</label>
                    <${z}
                      id="proyectos-area"
                      value=${r.area??""}
                      onChange=${p=>t({...r,area:p})}
                      options=${[{value:"",label:"Todas las áreas"},...Xo(o.data?.areas).slice(1)]}
                    />
                  </div>
                  <div>
                    <label class="sr-only" for="proyectos-criticidad">Cualquier criticidad</label>
                    <${z}
                      id="proyectos-criticidad"
                      value=${r.criticidad??""}
                      onChange=${p=>t({...r,criticidad:p})}
                      options=${[{value:"",label:"Cualquier criticidad"},...Pr.slice(1)]}
                    />
                  </div>
                  ${l?a`<${_} variant="ghost" size="sm" onClick=${()=>t({tab:r.tab,text:""})}>Quitar los filtros<//>`:null}
                </div>
                <${pg} projects=${s} empty=${wy(n,r)} />
                <p class="px-4 py-2 border-t border-linea text-nota text-suave" aria-live="polite">Mostrando ${s.length} de ${X(n.length,"proyecto","proyectos")}</p>
              <//>
            </div>`:e.loading?a`<${G} label="Cargando los proyectos" />`:null}
  <//>`}function ug({difference:e,canRefresh:o,busy:r,onRefresh:t}){return a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
    <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">El contenido de la entrada cambió desde la propuesta</p>
    <p class="mt-0.5 text-nota">
      ${em(e)} Aprobarla ahora fallaría:${" "}
      ${o?"actualícela sobre la versión actual y revise otra vez el cambio.":"pida a un revisor o a quien la hizo que la actualice."}
    </p>
    ${o?a`<div class="flex gap-2 mt-2.5"><${_} variant="secondary" busy=${r} onClick=${t}>Actualizar la propuesta<//></div>`:null}
  </div>`}var ky={pendiente:{tone:"warn",label:"Pendiente"},aprobada:{tone:"ok",label:"Aprobada"},rechazada:{tone:"neutral",label:"Rechazada"}};function hn({value:e}){let o=typeof e=="string"?ky[e]:void 0;return o?a`<${J} tone=${o.tone} dot>${o.label}<//>`:String(e??"—")}function fs(e,o){let r=pr(e.body).find(t=>t.title===o)?.content??"";return r&&r!=="_Pendiente._"?r:""}function gs(e){return a`<span class="flex flex-wrap gap-x-2 gap-y-1">${e.map(o=>a`<span key=${o}><${Be} id=${o} /></span>`)}</span>`}function Ey({proposal:e}){let o=Ju(e.body);if(!o)return a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">La propuesta no trae la entrada a crear: el servidor no podrá aplicarla.</p>`;let r=[{label:"Tipo",value:Ge(o.tipo)},{label:"Título",value:o.titulo},{label:"Origen",value:me("origen",e.frontmatter.origen_propuesto)},...o.estado?[{label:"Estado",value:me("estado",o.estado)}]:[],...o.modulo?[{label:"Módulo",value:a`<${Be} id=${o.modulo} />`}]:[],...o.afecta?.length?[{label:"Afecta a",value:gs(o.afecta)}]:[],...o.relacionados?.length?[{label:"Relacionados",value:gs(o.relacionados)}]:[],...Object.entries(o.campos??{}).map(([t,n])=>({label:Xe(t),value:me(t,n)}))];return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none"><${$e} items=${r} /></div>
    ${Object.entries(o.secciones??{}).map(([t,n])=>a`<section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" key=${t}>
        <${P} level=${3}>${t}<//>
        ${hr({text:n})}
      </section>`)}
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Al aprobarla, la entrada se crea a nombre de quien la propuso, con verificación pendiente; el ID y las fechas se asignan en ese momento.</p>`}function Sy({proposal:e,target:o}){let{frontmatter:r}=e,t=r.tipo_cambio;if(t==="crear")return a`<${Ey} proposal=${e} />`;if(t==="reemplazar_cuerpo"){if(e.truncated)return a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">
        La propuesta supera el millón de caracteres y no se muestra aquí. Su archivo en el vault es <code class="wrap-anywhere">${e.ruta}</code>.
      </p>`;let n=Xu(e.body);if(n===void 0)return a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">La propuesta no trae el bloque con el contenido propuesto: el servidor no podrá aplicarla.</p>`;let i=a`<section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0"><${P} level=${3}>Cómo queda<//>${hr({text:n})}</section>`;return o&&!o.truncated?a`<${an} title="El contenido de la entrada, del actual al propuesto" diff=${am(o.body,n)} truncated=${!1} />${i}`:i}if(t==="renombrar"||t==="mover"){let n=t==="renombrar";return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${$e}
        items=${n?[...o?[{label:"Título actual",value:String(o.frontmatter.titulo??"—")}]:[],{label:"Título nuevo",value:String(r.nuevo_titulo??"—")}]:[...o?[{label:"Módulo actual",value:me("modulo",o.frontmatter.modulo)}]:[],{label:"Módulo de destino",value:typeof r.destino_modulo=="string"?a`<${Be} id=${r.destino_modulo} />`:"—"}]}
      />
    </div>
    ${n?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">El archivo conserva su nombre, que empieza con el ID; el título anterior queda como alias.</p>`:null}`}if(t==="eliminar"){let n=o?.links.in??[];return a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">Al aprobarla, la entrada se borra del vault; si es un documento, también su archivo. El historial de git conserva los dos.</p>
      ${n.length?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">
                ${n.length===1?"Una entrada enlaza":`${n.length} entradas enlazan`} a esta: al eliminarla, sus enlaces quedan rotos. Una
                propuesta de archivar la retira sin romperlos.
              </p>
              <p>${gs(n)}</p>`:null}`}if(t==="archivar")return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
        <${$e}
          items=${[...o?[{label:"Estado actual",value:me("estado",o.frontmatter.estado)}]:[],{label:"Estado nuevo",value:"archivado"}]}
        />
      </div>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
        Al aprobarla, la entrada sale de las búsquedas y de las listas por omisión; sigue en el vault, en el panel y en el historial, y «Volver a esta
        versión» la recupera.
      </p>`;if(t==="cambiar_campos"){let n=Zu(e.body);return n?a`<${pn} rows=${tn(n,o?.frontmatter)} caption="Cambios de campos propuestos" />
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Al aprobarla se aplican sobre la versión de la entrada de ese momento, con las mismas reglas que al editarla.</p>`:a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">La propuesta no trae los cambios de campos: el servidor no podrá aplicarla.</p>`}if(t==="retirar"||t==="reactivar"){let n=t==="retirar",i=r.reemplazo;return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
        <${$e}
          items=${[...o?[{label:"Estado actual",value:me("estado",o.frontmatter.estado)}]:[],{label:"Estado nuevo",value:n?"obsoleto":"vigente"},...n?[{label:"La reemplaza",value:typeof i=="string"?a`<${Be} id=${i} />`:"Ninguna entrada"}]:[]]}
        />
      </div>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
        ${n?"Al aprobarla, la entrada sale de las búsquedas y de las listas; quien la pida por su ID lee cuál la reemplaza, y esa la nombra en «Reemplaza a».":"Al aprobarla, la entrada vuelve a las búsquedas y a las listas, y la que la reemplazaba deja de nombrarla."}
      </p>`}if(t==="marcar_restringida"){let n=r.cumplimiento_propuesto,i=s=>Array.isArray(s)&&s.length?vr.filter(l=>s.includes(l.name)).map(l=>l.label).join(", "):"Ninguna";return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${$e}
        items=${[...o?[{label:"Confidencialidad actual",value:me("confidencialidad",o.frontmatter.confidencialidad)}]:[],{label:"Confidencialidad nueva",value:me("confidencialidad",r.confidencialidad_propuesta)},...o&&Array.isArray(n)?[{label:"Banderas actuales",value:i(rn(o.frontmatter).cumplimiento)}]:[],...Array.isArray(n)?[{label:"Banderas nuevas",value:i(n)}]:[]]}
      />
    </div>`}return a`<pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${fs(e,"Cambio propuesto")||"—"}</pre>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Una propuesta de este tipo, de antes, no se aplica sola: aprobarla deja constancia de la decisión.</p>`}function mg({proposal:e,target:o}){let{frontmatter:r}=e,t=fs(e,"Resolución"),n=r.estado_propuesta==="pendiente",i=a`—`;return typeof r.entrada=="string"?i=a`<${Be} id=${r.entrada} />`:r.tipo_cambio==="crear"&&(i=a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${n?"Se crea al aprobarla":"No se creó"}</span>`),a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${$e}
        items=${[{label:"Cambio",value:rr(r.tipo_cambio)},{label:"Estado",value:a`<${hn} value=${r.estado_propuesta} />`},{label:"Entrada",value:i},{label:"Solicitante",value:me("solicitante",r.solicitante)},{label:"Creada",value:me("creado",r.creado)},...r.revisado_por?[{label:"Revisada por",value:me("revisado_por",r.revisado_por)},{label:"Fecha de la revisión",value:me("fecha_revision",r.fecha_revision)}]:[]]}
      />
    </div>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="propuesta-motivo">
      <${P} level=${2} id="propuesta-motivo">Motivo<//>
      <pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${fs(e,"Motivo")||"—"}</pre>
    </section>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="propuesta-cambio">
      <${P} level=${2} id="propuesta-cambio">Cambio propuesto<//>
      <${Sy} proposal=${e} target=${n?o:void 0} />
    </section>
    ${t?a`<section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="propuesta-resolucion">
            <${P} level=${2} id="propuesta-resolucion">Resolución<//>
            <pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${t}</pre>
          </section>`:null}`}function fg({draftKey:e,busy:o,warning:r,onDecide:t}){let[n,i]=Te(e,""),[s,l]=$(""),p=we(),d=c=>{if(o)return;let u=tm(n);l(u??""),u?p("revision-comentario"):t(c,n.trim())};return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="revision-titulo">
    <${P} level=${2} id="revision-titulo">Decisión<//>
    ${r?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">${r}</p>`:null}
    <${w} id="revision-comentario" label="Comentario" hint="Queda escrito en la propuesta, con su decisión." error=${s}>
      <${ie}
        id="revision-comentario"
        value=${n}
        onInput=${c=>{i(c),l("")}}
        rows=${3}
        maxLength=${en}
        invalid=${!!s}
        describedBy=${["revision-comentario-hint",s?"revision-comentario-error":""].filter(Boolean).join(" ")}
        required
      />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} busy=${o} onClick=${()=>d("aprobar")}>Aprobar<//>
      <${_} variant="danger" disabled=${o} onClick=${()=>d("rechazar")}>Rechazar<//>
    </div>
  </section>`}var Cy="El contenido de la entrada cambió desde la propuesta: actualícela antes de aprobarla.";function gg({params:e}){let o=e.id??"",r=Ve.test(o),t=ye(),n=I(r?`/proposals/${o}`:null),i=n.data,s=typeof i?.frontmatter.entrada=="string"?i.frontmatter.entrada:"",l=I(Ve.test(s)?`/entries/${s}`:null),[p,d]=$(null),c=ae(async(y,C)=>{let E;try{E=await M.post(`/proposals/${o}/review`,{decision:y,comentario:C})}catch(k){throw k instanceof ce&&k.code==="VERSION_CONFLICT"&&n.reload(),k}return V({kind:"ok",title:y==="aprobar"?"Propuesta aprobada":"Propuesta rechazada",detail:`Commit ${ue(E.commit)}`}),n.reload(),l.reload(),!0}),u=ae(async()=>{let y=await M.post(`/proposals/${o}/refresh`);V(y.sin_cambios?{kind:"ok",title:"La propuesta ya estaba al día"}:{kind:"ok",title:"Propuesta actualizada",detail:`Revise el cambio sobre la versión actual. Commit ${ue(y.commit)}`}),n.reload(),l.reload()}),[f,m]=$(!1),v=async()=>{if(!p)return;let y=await c.run(p.decision,p.comment);d(null),y&&m(!0)};if(Q(()=>{!f||!i||i.frontmatter.estado_propuesta==="pendiente"||(m(!1),document.getElementById(eo)?.focus())},[f,i]),!r)return a`<${ee} title="Propuesta">
      <${Pe} title="No existe esa propuesta."><${Y} to="/propuestas">Volver a Propuestas<//><//>
    <//>`;let b=n.loading&&!i?a`<${G} label="Cargando la propuesta" />`:null;if(i&&i.frontmatter.tipo!=="propuesta")b=a`<${Pe} title=${`${o} no es una propuesta.`}><${Y} to=${`/entradas/${o}`}>Abrir la entrada<//><//>`;else if(i){let y=i.frontmatter.estado_propuesta==="pendiente",C=t?Fi(i.frontmatter,t.user.user):!1,E=y&&om(i),k=E?a`<${ug}
          difference=${i.vigencia?.diferencia}
          canRefresh=${t?rm(i.frontmatter,t.user):!1}
          busy=${u.busy}
          onRefresh=${u.run}
        />`:null,K=null;y&&C?K=a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
        <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Requiere otro revisor</p>
        <p class="mt-0.5 text-nota">
          Usted hizo esta propuesta, y nadie aprueba ni rechaza las suyas. Debe revisarla otra persona con rol de revisor o de administrador, que entra a
          este panel con su propio token.
        </p>
      </div>`:y&&(K=a`<${fg}
        draftKey=${`propuesta:${o}`}
        busy=${c.busy}
        warning=${E?Cy:void 0}
        onDecide=${(T,H)=>d({decision:T,comment:H})}
      />`);let D=l.error&&y?a`<${L} ...${l.error} onRetry=${l.reload} />`:null,O=l.error&&!y?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">La entrada ya no está en el vault.</p>`:null;b=a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota"><code>${i.id}</code></p>
      ${D}${O}${k}
      <${mg} proposal=${i} target=${l.data} />
      ${K}`}let g=i?.frontmatter.tipo_cambio,x=p?.decision==="aprobar",h="La propuesta queda rechazada con su comentario; la entrada no cambia.";return x&&g==="crear"?h=`Se crea la entrada «${String(i?.frontmatter.titulo_propuesto??"")}» a nombre de quien la propuso, en el mismo commit, con su comentario.`:x&&g==="otro"?h="La propuesta queda aprobada con su comentario; una propuesta de este tipo, de antes, no cambia ninguna nota.":x&&(h=`Se aplica el cambio («${rr(g)}») sobre ${s||"la entrada"} en el mismo commit, con su comentario.`),a`<${ee} title=${i?String(i.frontmatter.titulo??o):o}>
    ${n.error?a`<${L} ...${n.error} onRetry=${n.reload} />`:null}
    ${b}
    <${ke}
      id="revisar"
      open=${p!==null}
      title=${x?"¿Aprobar la propuesta?":"¿Rechazar la propuesta?"}
      description=${h}
      confirmLabel=${x?"Aprobar":"Rechazar"}
      tone=${x?"primary":"danger"}
      busy=${c.busy}
      onConfirm=${v}
      onCancel=${()=>d(null)}
    />
  <//>`}function _n({asignado:e,venceEl:o,vencido:r=!1,onReassign:t}){return a`<span class="grid content-start gap-1 min-w-0">
    <span>${e??"Sin asignar"}</span>
    ${o?a`<${J} tone=${r?"danger":"neutral"} dot=${r}>${r?"Venció el":"Vence el"} ${he(o)}<//>`:null}
    ${t?a`<${_} variant="ghost" size="sm" onClick=${t}>Reasignar<//>`:null}
  </span>`}var Ty=[{key:"propuesta",label:"Propuesta",render:e=>a`<${Ke} mark=${a`<${Eo} type=${"propuesta"} />`} to=${`/propuestas/${e.id}`} title=${e.titulo} id=${e.id} />`},{key:"cambio",label:"Cambio",nowrap:!0,render:e=>rr(e.tipo_cambio)},{key:"entrada",label:"Entrada",nowrap:!0,render:e=>e.entrada?a`<${Be} id=${e.entrada} />`:e.titulo_propuesto?a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.titulo_propuesto}</span>`:"—"},{key:"verificacion",label:"Verificación de la entrada",nowrap:!0,render:e=>e.verificacion_entrada?a`<${So} value=${e.verificacion_entrada} />`:"—"},{key:"solicitante",label:"Solicitante",nowrap:!0,render:e=>{let o=so(e.solicitante);return o?a`<${Be} id=${o} />`:"—"}},{key:"estado",label:"Estado",nowrap:!0,render:e=>a`<${hn} value=${e.estado_propuesta} />`},{key:"espera",label:"Espera",nowrap:!0,render:e=>e.dias_en_espera===void 0?"—":X(e.dias_en_espera,"día","días")},{key:"actualizado",label:"Actualizada",nowrap:!0,render:e=>he(e.actualizado)}];function bg({proposals:e,onReassign:o}){let r={key:"asignado",label:"Asignado",render:t=>t.estado_propuesta==="pendiente"?a`<${_n} asignado=${t.asignado} venceEl=${t.vence_el} vencido=${t.vencido} onReassign=${o?()=>o(t):void 0} />`:"—"};return a`<${de}
    caption="Propuestas"
    columns=${[...Ty,r]}
    rows=${e}
    rowKey=${t=>t.id}
    empty="No hay propuestas con esos filtros."
  />`}var yn=50,Ay=[{value:"pendiente",label:"Pendientes"},{value:"aprobada",label:"Aprobadas"},{value:"rechazada",label:"Rechazadas"},{value:"",label:"Todas"}];function Ry(e,o){let r=new URLSearchParams({limit:String(yn)});return o&&r.set("cursor",String(o)),e.estado&&r.set("estado",e.estado),e.proyecto&&r.set("project",e.proyecto),`/proposals?${r}`}function $g(){let[e,o]=Co("propuestas",{filters:{estado:"pendiente",proyecto:""},offset:0}),{filters:r}=e,t=I("/projects"),n=I(Ry(r,e.offset));Do(n.data?.total,e.offset,yn,d=>o({filters:r,offset:d}));let i=d=>o({filters:d,offset:0}),[s,l]=$(null),p=d=>l({ids:[d.id],project:d.id.split("-")[1]??"",kind:"revision",title:d.id});return a`<${ee}
    help=${Fe("/propuestas")} title="Propuestas">
    <div class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="group" aria-label="Filtrar las propuestas">
      <${w} id="propuestas-estado" label="Estado">
        <${z} id="propuestas-estado" value=${r.estado} onChange=${d=>i({...r,estado:d})} options=${Ay} />
      <//>
      <${w} id="propuestas-proyecto" label="Proyecto">
        <${z}
          id="propuestas-proyecto"
          value=${r.proyecto}
          onChange=${d=>i({...r,proyecto:d})}
          options=${go(t.data,"Todos")}
        />
      <//>
    </div>
    ${t.error?a`<${L} ...${t.error} onRetry=${t.reload} />`:null}
    ${n.error?a`<${L} ...${n.error} onRetry=${n.reload} />`:null}
    ${n.data?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${X(n.data.total,"propuesta","propuestas")}</p>
            <${bg} proposals=${n.data.propuestas} onReassign=${p} />
            ${n.data.total>yn?a`<${po}
                    offset=${e.offset}
                    limit=${yn}
                    total=${n.data.total}
                    busy=${n.loading}
                    onChange=${d=>o({filters:r,offset:d})}
                  />`:null}`:n.loading?a`<${G} label="Cargando las propuestas" />`:null}
    <${zr}
      target=${s}
      onDone=${()=>{l(null),n.reload()}}
      onCancel=${()=>l(null)}
    />
  <//>`}var _g=[{applies:"caliente",title:"Se aplican al guardar",detail:"El servidor las usa apenas se guardan, sin reiniciar."},{applies:"reinicio",title:"Se aplican al reiniciar",detail:"Quedan pendientes hasta «Reiniciar». Si el servidor no arranca con ellas, su supervisor vuelve a la configuración anterior y lo arranca con esa."},{applies:"instalacion",title:"Solo en la instalación",detail:"Se muestran y no se cambian desde el panel: cambiarlas equivale a tomar el servidor o a dejar a todos afuera."}],Ly={archivo:"kb.config.json",omision:"Por omisión",entorno:"Variable de entorno"};function yg(e){return Ly[e]??e}function bs(e){return e==null?"—":Array.isArray(e)?e.length?e.join(", "):"—":typeof e=="boolean"?e?"Sí":"No":String(e)}function xg(e){return e.aplica!=="instalacion"&&e.origen!=="entorno"}function wg(e){return e.valor===null||e.valor===void 0?"":Array.isArray(e.valor)?e.valor.join(`
`):String(e.valor)}function kg(e,o){let r=o.trim();if(!r)return{error:"Escriba un valor, o use «Volver al valor por omisión»."};switch(e){case"numero":return/^\d+$/.test(r)?{value:Number(r)}:{error:"Debe ser un número entero, sin puntos ni espacios."};case"decimal":{let t=Number(r.replace(",","."));return Number.isFinite(t)?{value:t}:{error:"Debe ser un número, como 0.2."}}case"lista":return{value:r.split(/[\n,]+/).map(t=>t.trim()).filter(Boolean)};case"booleano":return/^(si|sí|true)$/i.test(r)?{value:!0}:/^(no|false)$/i.test(r)?{value:!1}:{error:"Escriba sí o no."};case"fecha":return/^\d{4}-\d{2}-\d{2}$/.test(r)?{value:r}:{error:"Una fecha AAAA-MM-DD."};default:return{value:r}}}function Eg(e,o=Date.now()){return Math.floor((Date.parse(e)-o)/864e5)}var vg=64*1024;function Sg(e){if(/PRIVATE KEY-----/.test(e))return"El archivo trae una clave privada: elija solo el certificado.";if(!e.includes("-----BEGIN CERTIFICATE-----"))return"No es un certificado en PEM: debe empezar con -----BEGIN CERTIFICATE-----.";if(e.length>vg)return`Supera ${vg/1024} KB: elija solo el certificado con su cadena.`}var Py={pedido:"Pedido",caida:"Caída",configuracion_revertida:"Configuración revertida"};function Cg(e){return Py[e]??e}var $s=[{name:"db",label:"Contraseña de la base de cuentas",hint:"La del usuario de MySQL de las cuentas (la que hoy va en KB_DB_PASSWORD). El servidor se reinicia con ella."},{name:"respaldo",label:"Clave del respaldo",hint:"De 20 caracteres o más, con la que se cifra cada respaldo (KB_RESPALDO_CLAVE). Guárdela también fuera del servidor, y la anterior mientras haya respaldos hechos con ella: sin su clave, un respaldo no se abre."}],xn=500,hg=20;function Tg(e,o){if(!e.trim())return"Escriba el valor nuevo.";if(e.length>xn)return`Supera ${xn} caracteres.`;if(o==="respaldo"&&[...e.normalize("NFC")].length<hg)return`La clave del respaldo lleva ${hg} caracteres o más.`}async function Ag(e,o={}){let r=o.intervalMs??2e3,t=o.timeoutMs??18e4,n=o.settleMs??5e3,i=o.sleep??(d=>new Promise(c=>setTimeout(c,d))),s=o.now??(()=>Date.now()),l=s(),p=!1;for(;s()-l<t;){await i(r);try{if(await e(),p||s()-l>=n)return!0}catch{p=!0}}return!1}function Dy(e,o){let r=Eg(e.vence,o),t=qe(e.vence);return r<0?`Venció el ${t}`:`${t} (${r===0?"hoy":`en ${r} día(s)`})`}function Rg({current:e,next:o,file:r,error:t,busy:n,now:i,onFile:s,onSubmit:l}){let p=c=>{c.preventDefault(),!n&&r&&l()};if(!e)return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="config-certificado">
      <${P} level=${2} id="config-certificado">Certificado TLS<//>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">El servidor no usa TLS: el certificado se configura al instalarlo (guía 1).</p>
    </section>`;let d=[{label:"Vence",value:Dy(e,i)},{label:"Emitido para",value:e.sujeto},...o?[{label:"Al reiniciar",value:`Toma el certificado nuevo, que vence el ${qe(o.vence)}`}]:[]];return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="config-certificado">
    <${P} level=${2} id="config-certificado">Certificado TLS<//>
    <${$e} items=${d} />
    <form class="group/stack grid gap-4 max-w-3xl @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${p} noValidate>
      <${Bo}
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
  </section>`}function Iy({item:e,draft:o,error:r,busy:t,withoutPassword:n,onDraft:i,onSave:s,onDefault:l,onCancel:p}){let d=`config-${e.clave.replaceAll(".","-")}`,c=b=>{b.preventDefault(),t||s()},u=[`${d}-hint`,r?`${d}-error`:""].filter(Boolean).join(" "),f=e.tipo==="lista"?`${e.ayuda} Una por línea.`:e.ayuda,m=e.tipo==="numero"?"number":e.tipo==="fecha"?"date":"text",v=e.clave==="auth.personalTokensUntil"&&n!==void 0?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
          ${n===0?"Todas las personas activas tienen contraseña: desde esa fecha entran con OAuth.":`${n} persona(s) activa(s) no tienen contraseña: desde esa fecha no entran hasta tenerla (el administrador les da una temporal o un enlace).`}
        </p>`:null;return a`<form class="group/stack grid gap-4 max-w-3xl @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${c} noValidate aria-label=${`Cambiar ${e.clave}`}>
    ${v}
    <${w} id=${d} label=${`Valor nuevo de ${e.clave}`} hint=${f} error=${r}>
      ${e.tipo==="lista"?a`<${ie} id=${d} value=${o} onInput=${i} rows=${4} code invalid=${!!r} describedBy=${u} autofocus />`:a`<${q} id=${d} type=${m} value=${o} onInput=${i} invalid=${!!r} describedBy=${u} autofocus />`}
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${t}>Guardar<//>
      ${e.origen==="archivo"?a`<${_} variant="secondary" disabled=${t} onClick=${l}>Volver al valor por omisión<//>`:null}
      <${_} variant="ghost" disabled=${t} onClick=${p}>Cancelar<//>
    </div>
  </form>`}function Lg({view:e,editing:o,draft:r,error:t,busy:n,onEdit:i,onDraft:s,onSave:l,onDefault:p,onCancel:d}){return a`${e.problema?a`<div class="group/banner-error px-3.5 py-2.5 rounded-lg bg-error-tenue" role="alert">
          <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">kb.config.json no pasa sus propias reglas</p>
          <p class="mt-0.5 text-nota">${e.problema}. Se muestran los valores con que corre el servidor; corrija el archivo en su máquina.</p>
        </div>`:null}
  ${_g.map(c=>{let u=e.claves.filter(m=>m.aplica===c.applies),f=`config-grupo-${c.applies}`;return a`<section key=${c.applies} class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby=${f}>
      <${P} level=${2} id=${f}>${c.title}<//>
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
            ${u.map(m=>a`<tr key=${m.clave}>
                  <td>
                    <code>${m.clave}</code>
                    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${m.ayuda}</p>
                  </td>
                  <td>
                    ${bs(m.valor)}
                    ${m.en_uso!==void 0?a`<p><${J} tone="warn" dot>Pendiente de reinicio<//> <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">en uso: ${bs(m.en_uso)}</span></p>`:null}
                  </td>
                  <td class="whitespace-nowrap">${yg(m.origen)}</td>
                  <td class="whitespace-nowrap">
                    ${xg(m)&&o!==m.clave?a`<${_} variant="secondary" size="sm" disabled=${n} onClick=${()=>i(m.clave)}>Cambiar<//>`:null}
                  </td>
                </tr>
                ${o===m.clave?a`<tr key=${`${m.clave}-form`}>
                        <td colspan="4">
                          <${Iy}
                            item=${m}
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
    </section>`})}`}function Pg({field:e,value:o,error:r,busy:t,disabled:n,onInput:i,onSubmit:s}){let l=`secreto-${e.name}`;return a`<form class="grid gap-4 max-w-3xl pt-4 border-t border-linea @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${d=>{d.preventDefault(),!t&&!n&&s()}} noValidate>
    <${w} id=${l} label=${e.label} hint=${e.hint} error=${r}>
      <${q}
        id=${l}
        type="password"
        value=${o}
        onInput=${i}
        maxLength=${xn}
        autocomplete="new-password"
        invalid=${!!r}
        describedBy=${[`${l}-hint`,r?`${l}-error`:""].filter(Boolean).join(" ")}
        disabled=${n}
      />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" variant="secondary" busy=${t} disabled=${n}>Reemplazar y reiniciar<//>
    </div>
  </form>`}function By(e){if(!e)return"—";if(e.problema!==void 0)return`kb-mcp ${e.kb_mcp}, sin commit que mostrar (${e.problema})`;let o=e.rama?`rama ${e.rama}`:"sin rama",r=e.sin_confirmar?`; ${e.sin_confirmar} archivo(s) sin confirmar en su carpeta`:"";return`kb-mcp ${e.kb_mcp}, commit ${ue(e.commit??"")} (${o})${r}`}function Dg({view:e}){let o=[{label:"En marcha desde",value:e.desde?Z(e.desde):"—"},{label:"Código",value:By(e.codigo)},{label:"Proceso",value:String(e.pid)},{label:"Memoria",value:`${e.memoria_mb} MB`},{label:"Supervisor",value:e.supervisado?`Sí${e.supervisor_desde?`, desde ${Z(e.supervisor_desde)}`:""}: si el servidor se cae, lo vuelve a arrancar`:"No: este servidor se lanzó a mano"}];return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none"><${$e} items=${o} /></div>
    <section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="servidor-reinicios">
      <${P} level=${2} id="servidor-reinicios">Reinicios de los últimos 7 días<//>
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
                      <td class="whitespace-nowrap">${Z(r.en)}</td>
                      <td class="whitespace-nowrap">${Cg(r.causa)}</td>
                      <td>${r.detalle??"—"}</td>
                    </tr>`)}
                </tbody>
              </table>
            </div>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.supervisado?"Ninguno.":"Sin supervisor no se anotan."}</p>`}
    </section>
    <section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="servidor-registro">
      <${P} level=${2} id="servidor-registro">Últimas líneas del registro<//>
      ${e.registro.length?a`<pre class="max-h-80 m-0 p-3.5 wrap-anywhere overflow-y-auto border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap" tabindex="0">${e.registro.join(`
`)}</pre>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.supervisado?"Todavía no hay líneas.":"Sin supervisor, el registro es la consola donde se lanzó."}</p>`}
    </section>`}function Ig({report:e,syncing:o,reloading:r,onSync:t,onReload:n,disabled:i=!1}){return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="servidor-vault">
    <${P} level=${2} id="servidor-vault">Vault<//>
    <${$e}
      items=${[{label:"Carpeta del vault",value:a`<code class="wrap-anywhere">${e.vault_dir}</code>`},{label:"Commit servido",value:a`<code class="wrap-anywhere">${e.served_commit}</code>`},...e.codigo?[{label:"Carpeta del código",value:a`<code class="wrap-anywhere">${e.codigo.carpeta}</code>`}]:[],{label:"Última revisión de ediciones",value:Z(e.ultima_sincronizacion)}]}
    />
    <div class="grid items-center gap-x-3 gap-y-2 text-nota [grid-template-columns:max-content_minmax(0,_1fr)]">
      <${_} variant="secondary" busy=${o} disabled=${i||r} onClick=${t}>Sincronizar<//>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Confirma ya las ediciones hechas en el servidor (Obsidian), sin esperar el período de calma.</p>
      <${_} variant="secondary" busy=${r} disabled=${i||o} onClick=${n}>Recargar<//>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Vuelve a leer todos los archivos del vault, como al reiniciar el servidor.</p>
    </div>
  </section>`}var Bg=5e3;function Og(e){let o=`conserva los ${e.conservar} más nuevos`;return e.hora?`Todos los días a las ${e.hora}; ${o}`:`Sin programar: el servidor no respalda solo (${o})`}function qg(e,o){let r={};e.trim()&&!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(e.trim())&&(r.hora="Una hora HH:MM, como 13:00.");let t=Number(o);return(!/^\d+$/.test(o.trim())||t<1||t>365)&&(r.conservar="Un número de 1 a 365."),r}function Mg(e,o){return{hora:e.trim()||null,conservar:Number(o)}}function vs(e){return e.resultado==="fallo"?`Falló: ${e.motivo??"sin motivo"}`:e.avisos?.length?`Correcto, con avisos: ${e.avisos.join("; ")}`:"Correcto"}function Ng(e){if(!e)return"Sin probar";if(e.resultado==="fallo")return`Falló el ${Z(e.en)}: ${e.problemas.join("; ")}`;let o=e.hallazgos?.length?`; el vault trae ${e.hallazgos.join(", ")} (como en Salud)`:"",r=e.avisos?.length?`; ${e.avisos.join("; ")}`:"";return`Correcta el ${Z(e.en)}: ${e.notas??0} notas, ${e.commits??0} commits${o}${r}`}function jg(e){return e.clave_cargada&&!e.clave_corta&&!e.en_curso}function Fg(e){return e.clave_cargada?e.clave_corta?"La clave es demasiado corta: no se respalda":"Siempre, con la clave del respaldo":"Falta la clave: no se respalda"}function zg(e){return e.tamano===void 0?"—":lo(e.tamano)}function Ug(e,o){return o.resultado==="ok"&&e.clave_cargada&&!e.en_curso}function Vg({view:e,hour:o,kept:r,errors:t,busy:n,onHour:i,onKept:s,onSchedule:l,onStart:p,onTest:d}){let c=e.respaldos[0],u=e.en_curso,f=g=>{g.preventDefault(),n.schedule||l()},m=[{label:"Último respaldo",value:c?`${Z(c.en)}: ${vs(c)}`:"Ninguno todavía"},{label:"Programación",value:Og(e.programacion)},{label:"Carpeta",value:e.destino},{label:"Cifrado",value:Fg(e)},{label:"Huella de descifrar.mjs (sha256)",value:a`<code class="wrap-anywhere">${e.descifrador_sha256}</code>`}],v="respaldo-hora",b="respaldo-conservar";return a`${e.clave_cargada?null:a`<div class="group/banner-error px-3.5 py-2.5 rounded-lg bg-error-tenue" role="alert">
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
    ${u?a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status">
            <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">${u.tipo==="respaldo"?"Respaldando":"Probando la restauración"}</p>
            <p class="mt-0.5 text-nota">Desde ${Z(u.desde)}. La página se actualiza sola.</p>
          </div>`:null}
    <div class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${$e} items=${m} />
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
        Guarde la huella junto con la clave, fuera de este servidor. Antes de usar el <code>descifrar.mjs</code> de un respaldo en otra máquina, compare
        su huella con esta: si no coincide, no lo ejecute.
      </p>
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${_} busy=${n.start||u?.tipo==="respaldo"} disabled=${!jg(e)} onClick=${p}>Respaldar ahora<//>
      </div>
    </div>
    <section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="respaldo-programacion">
      <${P} level=${2} id="respaldo-programacion">Programación<//>
      <form class="grid gap-4 max-w-3xl @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${f} noValidate>
        <${w} id=${v} label="Hora del respaldo diario" hint="La del servidor. Vacía, el servidor no respalda solo." error=${t.hora}>
          <${q}
            id=${v}
            type="time"
            value=${o}
            onInput=${i}
            invalid=${!!t.hora}
            describedBy=${[`${v}-hint`,t.hora?`${v}-error`:""].filter(Boolean).join(" ")}
          />
        <//>
        <${w} id=${b} label="Respaldos a conservar" hint="De 1 a 365; los más viejos se borran." error=${t.conservar}>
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
      <${P} level=${2} id="respaldo-lista">Respaldos<//>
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
                      <td class="whitespace-nowrap">${Z(g.en)}<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${g.origen==="programado"?"Programado":`Pedido por ${g.por}`}</p></td>
                      <td>
                        <${J} tone=${g.resultado==="ok"?"ok":"danger"} dot>${g.resultado==="ok"?"Correcto":"Falló"}<//>
                        ${g.resultado==="ok"&&!g.avisos?.length?null:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${vs(g)}</p>`}
                      </td>
                      <td class="whitespace-nowrap">${zg(g)}</td>
                      <td class="whitespace-nowrap">${g.duracion_s} s</td>
                      <td>${Ng(g.prueba)}</td>
                      <td class="whitespace-nowrap">
                        ${g.resultado==="ok"?a`<${_}
                                variant="secondary"
                                size="sm"
                                busy=${u?.tipo==="prueba"&&u.id===g.id}
                                disabled=${!Ug(e,g)||n.test}
                                onClick=${()=>d(g.id)}
                                >Probar la restauración<//
                              >`:null}
                      </td>
                    </tr>`)}
                </tbody>
              </table>
            </div>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Todavía no hay respaldos hechos por el servidor.</p>`}
    </section>`}function Hg(){let e=I("/backups"),o=e.data,[r,t]=$(null),[n,i]=$(null),[s,l]=$({});tr(!!o?.en_curso,e.reload,Bg);let p=r??o?.programacion.hora??"",d=n??String(o?.programacion.conservar??""),c=ae(async()=>{await M.post("/backups"),V({kind:"ok",title:"Respaldo en curso",detail:"Aparece en la lista cuando termina."}),e.reload()}),u=ae(async g=>{await M.post(`/backups/${encodeURIComponent(g)}/test`),V({kind:"ok",title:"Prueba de restauración en curso",detail:"El resultado aparece en la fila del respaldo."}),e.reload()}),f=xe(async()=>{await M.put("/backups/schedule",Mg(p,d)),t(null),i(null),V({kind:"ok",title:"Programación guardada",detail:"El servidor la usa desde ahora."}),e.reload()}),m=()=>{let g=qg(p,d);l(g),!g.hora&&!g.conservar&&f.submit()},v=f.failure,b={hora:s.hora??v?.fields["backup.time"],conservar:s.conservar??v?.fields["backup.keep"]??(v&&!v.fields["backup.time"]?v.error.detail:void 0)};return e.error&&!o?a`<${L} ...${e.error} onRetry=${e.reload} />`:o?a`<${Vg}
    view=${o}
    hour=${p}
    kept=${d}
    errors=${b}
    busy=${{start:c.busy,schedule:f.busy,test:u.busy}}
    onHour=${g=>{t(g),l(x=>({...x,hora:void 0}))}}
    onKept=${g=>{i(g),l(x=>({...x,conservar:void 0}))}}
    onSchedule=${m}
    onStart=${()=>{c.run()}}
    onTest=${g=>{u.run(g)}}
  />`:a`<${G} label="Cargando los respaldos" />`}var Oy=[{key:"estado",label:"Estado"},{key:"configuracion",label:"Configuración"},{key:"respaldo",label:"Respaldo"}];function Gg(){let[e,o]=$("estado"),r=I("/server"),t=I(e==="configuracion"?"/server/config":null),n=I(e==="estado"?"/status":null),i=Na(n.reload),s=r.data,[l,p]=$(null),[d,c]=$(!1),[u,f]=$({}),[m,v]=$({}),[b,g]=$(null),[x,h]=$(""),[y,C]=$(void 0),[E,k]=$(null),[K,D]=$(void 0),O=async()=>{c(!0);let te=await Ag(()=>M.get("/me"));c(!1),V(te?{kind:"ok",title:"El servidor volvió",detail:"Arrancó otra vez, con el constructor de grafos."}:{kind:"error",title:"El servidor no volvió en 3 minutos",detail:"Mire las últimas líneas del registro en esta página cuando responda, o servidor.log en la máquina."}),r.reload(),t.reload()},T=ae(async()=>{await M.post("/server/restart"),O()}),H=ae(async te=>{await M.put(`/server/secrets/${te}`,{valor:u[te]??""}),f(be=>({...be,[te]:""})),O()}),A=xe(async(te,be)=>{let Ne=await M.put("/server/config",{cambios:{[te]:be}});return g(null),V(Ne.aplicadas.length?{kind:"ok",title:"Configuración guardada",detail:`${te}: el servidor ya la usa.`}:{kind:"ok",title:"Configuración guardada",detail:`${te}: se aplica al reiniciar el servidor.`}),t.reload(),Ne}),S=xe(async te=>{let be=await M.put("/server/config/certificate",{certificado:te});return k(null),V({kind:"ok",title:"Certificado guardado",detail:`Vence el ${qe(be.vence)}; el servidor lo toma al reiniciar.`}),t.reload(),be}),N=async()=>{let te=l;p(null),te==="reiniciar"?await T.run():te&&await H.run(te)},F=te=>{let be=Tg(u[te]??"",te);v(Ne=>({...Ne,[te]:be})),be||p(te)},oe=te=>{let be=t.data?.claves.find(Ne=>Ne.clave===te);be&&(g(te),h(wg(be)),C(void 0),A.clear())},fe=()=>{let te=t.data?.claves.find(Ne=>Ne.clave===b);if(!te)return;let be=kg(te.tipo,x);C(be.error),be.error===void 0&&A.submit(te.clave,be.value)},j=()=>{C(void 0),b&&A.submit(b,null)},W=async()=>{if(!E)return;let te=await E.text(),be=Sg(te);D(be),be||await S.submit(te)},se=y??(A.failure&&b?A.failure.fields[b]??A.failure.error.detail:void 0),_e=S.failure,B=K??(_e?_e.fields.certificado??_e.error.detail:void 0),ne=!s?.supervisado,Ae=$s.find(te=>te.name===l),Ee=r.loading&&!s?a`<${G} label="Cargando el servidor" />`:null;s&&(Ee=a`${ne?a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
            <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Este servidor se lanzó a mano</p>
            <p class="mt-0.5 text-nota">
              Sin su supervisor no se reinicia ni guarda secretos desde aquí: se apaga y se lanza en la consola de la máquina. Para que arranque con la
              máquina y se reinicie desde el panel, instálelo una vez con scripts\\instalar-servidor.ps1 (guía 1).
            </p>
          </div>`:null}
      ${s.aviso?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">${s.aviso}</p>`:null}
      <${Dg} view=${s} />
      ${n.error?a`<${L} ...${n.error} onRetry=${n.reload} />`:null}
      ${n.data?a`<${Ig}
              report=${n.data}
              syncing=${i.sync.busy}
              reloading=${i.reload.busy}
              onSync=${i.sync.run}
              onReload=${i.reload.run}
              disabled=${d}
            />`:null}
      <section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="servidor-secretos">
        <${P} level=${2} id="servidor-secretos">Secretos de arranque<//>
        <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Se reemplazan, nunca se leen: el supervisor los guarda sellados para su cuenta de Windows y reinicia el servidor con ellos.</p>
        ${$s.map(te=>a`<${Pg}
            key=${te.name}
            field=${te}
            value=${u[te.name]??""}
            error=${m[te.name]}
            busy=${H.busy}
            disabled=${ne||d}
            onInput=${be=>{f(Ne=>({...Ne,[te.name]:be})),v(Ne=>({...Ne,[te.name]:void 0}))}}
            onSubmit=${()=>F(te.name)}
          />`)}
      </section>`);let ge=t.data,He=ge?.pendiente_de_reinicio??[],$o=t.loading&&!ge?a`<${G} label="Cargando la configuración" />`:null;ge&&($o=a`${He.length?a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status">
            <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">${He.length===1?"Un cambio espera un reinicio":`${He.length} cambios esperan un reinicio`}</p>
            <p class="mt-0.5 text-nota">
              ${He.join(", ")}. «Reiniciar» los aplica; si el servidor no arranca con ellos, su supervisor vuelve a la configuración anterior.
            </p>
          </div>`:null}
      <${Rg}
        current=${ge.certificado}
        next=${ge.certificado_nuevo}
        file=${E}
        error=${B}
        busy=${S.busy}
        now=${Date.now()}
        onFile=${te=>{k(te),D(void 0),S.clear()}}
        onSubmit=${()=>{W()}}
      />
      <${Lg}
        view=${ge}
        editing=${b}
        draft=${x}
        error=${se}
        busy=${A.busy}
        onEdit=${oe}
        onDraft=${te=>{h(te),C(void 0)}}
        onSave=${fe}
        onDefault=${j}
        onCancel=${()=>g(null)}
      />`);let vo=a`<${_} variant="secondary" busy=${T.busy} disabled=${ne||d} onClick=${()=>p("reiniciar")}>Reiniciar<//>
    <${_}
      variant="secondary"
      disabled=${d}
      onClick=${()=>{r.reload(),t.reload(),n.reload()}}
      >Actualizar<//
    >`,R=e==="estado"?r.error:e==="configuracion"?t.error:null;return a`<${ee}
    help=${Fe("/servidor")}
    title="Servidor"
    description="Cómo corre el servidor, sus reinicios, los secretos con que arranca, su configuración y su respaldo. Su supervisor lo arranca con la máquina y lo vuelve a arrancar si se cae."
    actions=${s?vo:null}
  >
    ${d?a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status"><p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">El servidor está reiniciando</p><p class="mt-0.5 text-nota">La página vuelve sola cuando responda.</p></div>`:null}
    ${R&&!d?a`<${L} ...${R} onRetry=${e==="estado"?r.reload:t.reload} />`:null}
    <${bo} id="servidor" label="Partes del servidor" tabs=${Oy} current=${e} onChange=${o}>
      ${e==="estado"?Ee:e==="configuracion"?$o:a`<${Hg} />`}
    <//>
    <${ke}
      id="servidor-confirmar"
      open=${l!==null}
      title=${l==="reiniciar"?"¿Reiniciar el servidor?":`¿Reemplazar «${Ae?.label??""}»?`}
      description=${l==="reiniciar"?"El servidor se detiene en orden (termina la escritura en curso) y arranca otra vez, con el constructor de grafos y la configuración guardada. Durante ese minuto nadie entra.":"El supervisor guarda el valor nuevo y reinicia el servidor con él. Si es la contraseña de la base y está mal, el servidor no podrá abrir las cuentas."}
      confirmLabel=${l==="reiniciar"?"Reiniciar":"Reemplazar y reiniciar"}
      tone="danger"
      busy=${T.busy||H.busy}
      onConfirm=${N}
      onCancel=${()=>p(null)}
    />
  <//>`}function Kg({created:e,onDone:o}){let{usuario:r,enlace:t,vence:n,token:i}=e,s=!!(t&&i);return a`<div class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
    <${P} level=${2}>${r.service?`Token de la cuenta de servicio ${r.user}`:`Acceso de ${r.name}`}<//>
    <div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="alert">
      <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">${s?"El enlace y el token se muestran una sola vez":t?"Este enlace se muestra una sola vez":"Este token se muestra una sola vez"}</p>
      <p class="mt-0.5 text-nota">
        ${r.service?"Guárdelo en los secretos del script o de la integración continua, nunca en un repositorio. El servidor no lo guarda: si se pierde, hay que renovarlo.":`Entrégueselo a ${r.name} por un canal privado. El servidor no lo guarda: si se pierde, hay que emitir otro.`}
      </p>
    </div>
    ${t?a`<${ao} id="enlace-primer-ingreso" label=${`Enlace de primer ingreso de ${r.user}`} value=${t} autofocus />
            <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
              Sirve una vez, hasta el ${Z(n)}: con él elige su contraseña. Si su rol lo exige, configura el segundo factor al entrar.
            </p>`:null}
    ${i?a`<${ao} id="token-emitido" label=${`Token de ${r.user} (vence el ${qe(r.expires)})`} value=${i} autofocus=${!t} />`:null}
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} onClick=${o}>Ya lo guardé<//>
    </div>
  </div>`}var Qg=["telefono","cargo","area","responsable","vinculo","fin_acceso"],qy=/^[+\d][\d -]{6,19}$/;function ys(e){let o=e.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase().split(/\s+/).map(r=>r.replace(/[^a-z0-9]/g,"")).filter(Boolean);return o.length<2?o[0]??"":`${o[0]?.[0]??""}${o.length>2?o.at(-2):o[1]}`}function Wg(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase()}function Yg(e,{text:o,role:r,area:t=""}){let n=Wg(o.trim());return e.filter(i=>(!r||i.role===r)&&(!t||i.datos?.area===t)&&Wg(`${i.user} ${i.name} ${i.email}`).includes(n))}var xs=/^[a-z0-9][a-z0-9._-]{0,38}[a-z0-9]$/,hs=/[\u0000-\u001f<>]/,My=/^[^\s<>@]+@[^\s<>@]+$/,Xg=/^\d{4}-\d{2}-\d{2}$/,Jg=864e5,ar=365,Ny=new Set(["servidor","administrador","desconocido","scheduler","nuevo"]),ws=["lector","contribuidor"],Zg=[{value:"enlace",label:"Un enlace para elegir su contraseña (recomendado)"},{value:"enlace_y_token",label:"El enlace y además un token personal"},{value:"token",label:"Solo un token personal"}];function Ct(e){let o={telefono:"",cargo:"",area:"",responsable:"",vinculo:"interno",fin_acceso:"",solicitud:""};if(!e)return{usuario:"",nombre:"",email:"",rol:"",todos:!1,proyectos:[],dias:"180",vence:"",...o};let r=e.projects.includes("*"),t=e.datos??{};return{usuario:e.user,nombre:e.name,email:e.email,rol:e.role,todos:r,proyectos:r?[]:[...e.projects],dias:"180",vence:at(e.expires),...o,...Object.fromEntries(Qg.flatMap(n=>t[n]?[[n,t[n]]]:[]))}}function eb(e){return{today:at(e.toISOString()),latest:at(new Date(e.getTime()+ar*Jg).toISOString())}}function ks(e){let o=Number(e);return Number.isInteger(o)&&o>=1&&o<=ar?void 0:`Indique un número entero de días, de 1 a ${ar}.`}function jy(e,{initial:o,today:r,latest:t,self:n}){if(e.vence!==o.vence){if(!Xg.test(e.vence)||Number.isNaN(Date.parse(e.vence)))return"Indique una fecha.";if(e.vence<r)return"La fecha ya pasó. Para quitarle el acceso, revoque el usuario.";if(e.vence>t)return`Elija una fecha dentro de los próximos ${ar} días.`;if(n&&e.vence<o.vence)return"No puede adelantar el vencimiento de su propio token: el panel dejaría de funcionar antes de lo previsto. Si necesita otro token, renuévelo."}}function ob(e,o){let r={};o.mode==="create"&&(xs.test(e.usuario)?Ny.has(e.usuario)&&(r.usuario=`«${e.usuario}» está reservado por el sistema: elija otro usuario.`):r.usuario="Use de 2 a 40 caracteres: minúsculas, números, punto, guion o guion bajo, con una letra o un número al principio y al final.");let t=e.nombre.trim();(t.length<3||t.length>120||hs.test(t))&&(r.nombre="Escriba entre 3 y 120 caracteres, sin < ni >."),My.test(e.email.trim())||(r.email="Escriba un correo válido, como jperez@empresa.com."),e.servicio||Object.assign(r,zy(e,o)),o.roles.includes(e.rol)?o.mode==="create"&&e.servicio&&!ws.includes(e.rol)&&(r.rol="Una cuenta de servicio llega como mucho a contribuidor: un script no revisa ni administra."):r.rol="Elija un rol.",!e.todos&&e.proyectos.length===0&&(r.proyectos="Elija al menos un proyecto o marque «Todos los proyectos».");let n=o.mode==="create"?ks(e.dias):jy(e,o);if(n)r[o.mode==="create"?"dias":"vence"]=n;else if(!r.fin_acceso&&Fy(e)){let i=Math.ceil((Date.parse(`${e.fin_acceso}T23:59:59`)-Date.parse(`${o.today}T00:00:00`))/Jg);o.mode==="create"&&Number(e.dias)>i&&(r.dias=`Su acceso termina antes: ponga ${i} días o menos.`),o.mode==="edit"&&e.vence!==o.initial.vence&&e.vence>e.fin_acceso&&(r.vence=`Trabaja hasta el ${e.fin_acceso}: elija esa fecha o una anterior.`)}return r}function Fy(e){return!e.servicio&&(e.vinculo??"interno")!=="interno"&&Xg.test(e.fin_acceso??"")}function zy(e,o){let r={},t=(e.telefono??"").trim();return t&&!qy.test(t)&&(r.telefono="Escriba solo números, espacios o guiones, como 099 555 0123."),hs.test(e.cargo??"")&&(r.cargo="Escriba hasta 80 caracteres, sin < ni >."),hs.test(e.solicitud??"")&&(r.solicitud="Escriba hasta 200 caracteres, sin < ni >."),(e.vinculo??"interno")!=="interno"&&(e.fin_acceso?e.fin_acceso!==o.initial.fin_acceso&&e.fin_acceso<o.today&&(r.fin_acceso="Esa fecha ya pasó."):r.fin_acceso="Indique hasta cuándo trabaja con la empresa: su acceso termina ese día."),r}function _s(e){if(e.servicio)return{};let o=(e.vinculo??"interno")==="interno";return Object.fromEntries(Qg.map(r=>[r,r==="fin_acceso"&&o?"":String(e[r]??(r==="vinculo"?"interno":"")).trim()]))}function rb(e){return e.todos?["*"]:e.proyectos}function tb(e){return{usuario:e.usuario,nombre:e.nombre.trim(),email:e.email.trim(),rol:e.rol,proyectos:rb(e),dias:Number(e.dias),...e.servicio?{servicio:!0}:e.entrega?{entrega:e.entrega}:{},...Uy(e),...!e.servicio&&(e.solicitud??"").trim()?{solicitud:(e.solicitud??"").trim()}:{}}}function Uy(e){let o=Object.entries(_s(e)).filter(([r,t])=>t&&!(r==="vinculo"&&t==="interno"));return o.length?{datos:Object.fromEntries(o)}:{}}function ab(e,o){let r={},t=e.nombre.trim(),n=e.email.trim(),i=rb(e);t!==o.name&&(r.nombre=t),n!==o.email&&(r.email=n),e.rol!==o.role&&(r.rol=e.rol),[...i].sort().join(",")!==[...o.projects].sort().join(",")&&(r.proyectos=i),e.vence!==at(o.expires)&&(r.vence=Zl(e.vence));let s=_s(Ct(o)),l=Object.entries(_s(e)).filter(([p,d])=>d!==s[p]);return!o.service&&l.length&&(r.datos=Object.fromEntries(l)),r}function nb({id:e,projects:o,value:r,onChange:t,invalid:n=!1,describedBy:i}){let s=new Map(o.map(p=>[p.codigo,p.titulo])),l=o.filter(p=>!r.includes(p.codigo)).map(p=>({value:p.codigo,label:`${p.codigo} · ${p.titulo}`}));return a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <${ba}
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
                <button type="button" aria-label=${`Quitar ${p}`} onClick=${()=>t(r.filter(d=>d!==p))}><${Ce} name="cerrar" size=${12} /></button>
              </li>`)}
          </ul>`:null}
  </div>`}var Vy=["nombre","usuario","email","telefono","cargo","fin_acceso","rol","proyectos","entrega","dias","vence","solicitud"],Hy={lector:"Busca y lee.",contribuidor:"Además crea y completa entradas, sube documentos de sus proyectos y propone cambios.",revisor:"Además aprueba propuestas de otros y marca entradas verificadas.",admin:"Además gestiona usuarios, proyectos y este panel."},Gy=[],Ky={};function wn({mode:e,initial:o,draftKey:r,roles:t,projects:n,users:i=Gy,areas:s,expires:l,self:p=!1,accounts:d=!1,busy:c,error:u,fieldErrors:f=Ky,onSubmit:m,onCancel:v}){let[b,g]=Te(r,o),[x,h]=$({}),y=we(),C=eb(new Date),E=l!==void 0&&Date.parse(l)<=Date.now();Q(()=>{Object.keys(f).length&&h(j=>({...j,...f}))},[f]);function k(j,W){g(_e=>({..._e,[j]:W}));let se=j==="todos"?"proyectos":j;h(_e=>_e[se]?{..._e,[se]:void 0}:_e)}function K(j){g(W=>({...W,servicio:j,dias:j?"":W.dias||"180"})),h(W=>({...W,rol:void 0,dias:void 0}))}let D=j=>{if(j.preventDefault(),c)return;let W=ob(b,{mode:e,roles:t,initial:o,self:p,...C});h(W);let se=Vy.find(_e=>W[_e]);se?y(`user-${se}`):m(b)},O=(j,W=!1)=>[W?`user-${j}-hint`:"",x[j]?`user-${j}-error`:""].filter(Boolean).join(" ")||void 0,T=j=>({id:`user-${j}`,value:String(b[j]??""),invalid:!!x[j],autocomplete:"off"}),H=e==="create"&&!!b.servicio,A=H?t.filter(j=>ws.includes(j)):t,S=j=>{let W=e==="create"&&!H&&(b.usuario===""||b.usuario===ys(b.nombre));k("nombre",j),W&&k("usuario",ys(j))},N=j=>{let W=i.find(_e=>_e.user===j);if(!W)return;let se=W.projects.includes("*");g(_e=>({..._e,rol:W.role,todos:se,proyectos:se?[]:[...W.projects]})),h(_e=>({..._e,rol:void 0,proyectos:void 0}))},F=E?`El token venció el ${Z(l)}. Para devolverle el acceso, renuévelo: se emite un token nuevo.`:`Ahora vence el ${Z(l)}. Si cambia la fecha, deja de funcionar al terminar ese día.`,oe=a`<${w}
    id="user-usuario"
    label="Usuario"
    hint=${H?"Un nombre que diga qué script es, como ci-indexador. No se puede cambiar después.":"Se propone desde el nombre; ajústelo a su usuario de red. No se puede cambiar después."}
    error=${x.usuario}
  >
    <${q} ...${T("usuario")} onInput=${j=>k("usuario",j.trim().toLowerCase())} maxLength=${40} describedBy=${O("usuario",!0)} required />
  <//>`,fe=a`<${w} id="user-telefono" label="Teléfono (opcional)" hint="Para entregarle su acceso por un canal privado." error=${x.telefono}>
      <${q} ...${T("telefono")} onInput=${j=>k("telefono",j)} placeholder="099 555 0123" maxLength=${20} describedBy=${O("telefono",!0)} />
    <//>
    <${w} id="user-cargo" label="Cargo (opcional)" error=${x.cargo}>
      <${q} ...${T("cargo")} onInput=${j=>k("cargo",j)} maxLength=${80} describedBy=${O("cargo")} />
    <//>
    <${w} id="user-area" label="Área">
      <${z} id="user-area" value=${b.area} onChange=${j=>k("area",j)} options=${Xo(s,b.area)} />
    <//>
    <${w} id="user-responsable" label="Responde por su acceso" hint="Quien confirma cada cierto tiempo que todavía lo necesita.">
      <${z}
        id="user-responsable"
        value=${b.responsable}
        onChange=${j=>k("responsable",j)}
        options=${fr(i.filter(j=>j.user!==b.usuario),"Nadie todavía")}
        describedBy="user-responsable-hint"
      />
    <//>
    <${w} id="user-vinculo" label="Vínculo">
      <${z} id="user-vinculo" value=${b.vinculo} onChange=${j=>k("vinculo",j)} options=${ja} />
    <//>
    ${b.vinculo!=="interno"?a`<${w} id="user-fin_acceso" label="Trabaja hasta" hint="Ese día su acceso termina, aunque el token dure más." error=${x.fin_acceso}>
            <${q}
              ...${T("fin_acceso")}
              type="date"
              min=${e==="create"?C.today:void 0}
              onInput=${j=>k("fin_acceso",j)}
              describedBy=${O("fin_acceso",!0)}
              required
            />
          <//>`:null}`;return a`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${D} noValidate>
    ${u?a`<${L} ...${u} />`:null}
    <section class="group/form-parte grid gap-3.5 pt-4 border-t border-linea first-of-type:pt-0 first-of-type:border-0" aria-labelledby="user-parte-persona">
      <${P} level=${2} id="user-parte-persona">${H?"La cuenta":"La persona"}<//>
      ${e==="create"&&d?a`<${Me} id="user-servicio" checked=${H} onChange=${K} label="Es una cuenta de servicio: la usa un script o la integración continua, no una persona" />`:null}
      <div class="grid gap-4 @min-[34rem]:grid-cols-2">
        <${w} id="user-nombre" label="Nombre" error=${x.nombre}>
          <${q} ...${T("nombre")} onInput=${S} maxLength=${120} describedBy=${O("nombre")} required autofocus=${e==="create"} />
        <//>
        ${e==="create"?oe:null}
        <${w} id="user-email" label="Correo" error=${x.email}>
          <${q} ...${T("email")} type="email" onInput=${j=>k("email",j)} maxLength=${200} describedBy=${O("email")} required />
        <//>
        ${H?null:fe}
      </div>
    </section>
    <section class="group/form-parte grid gap-3.5 pt-4 border-t border-linea first-of-type:pt-0 first-of-type:border-0" aria-labelledby="user-parte-acceso">
      <div class="group/actions flex flex-wrap items-center gap-2 justify-between group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${P} level=${2} id="user-parte-acceso">Qué puede hacer<//>
        ${e==="create"&&!H&&i.length?a`<div class="grid content-start gap-1 min-w-0">
                <label class="sr-only" for="user-copiar">Copiar el acceso de otra persona</label>
                <${z} id="user-copiar" value="" onChange=${N} options=${fr(i,"Copiar el acceso de…")} />
              </div>`:null}
      </div>
      <fieldset class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0">
        <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">Rol</legend>
        <div class="grid gap-2 @min-[34rem]:grid-cols-2">
          ${A.map((j,W)=>a`<label key=${j} class="grid content-start gap-x-2.5 p-3 border rounded-lg border-linea transition-colors cursor-pointer [grid-template-columns:auto_1fr] [&_input]:w-3.5 [&_input]:h-3.5 [&_input]:mt-0.5 has-[*:checked]:border-accion has-[*:focus-visible]:outline-2 has-[*:focus-visible]:outline-accion hover:bg-hundido has-[*:checked]:bg-accion-tenue [&_small]:text-nota [&_small]:text-suave has-[*:disabled]:cursor-not-allowed has-[*:disabled]:opacity-60 [&_input]:accent-accion [&_small]:[grid-column-start:2]">
              <input
                type="radio"
                name="user-rol"
                id=${W?`user-rol-${j}`:"user-rol"}
                checked=${b.rol===j}
                disabled=${p}
                onChange=${()=>k("rol",j)}
                aria-describedby=${x.rol?"user-rol-error":void 0}
              />
              <span>${fo(j)}</span>
              <small>${Hy[j]??""}</small>
            </label>`)}
        </div>
        ${p?a`<p class="wrap-anywhere text-nota text-tenue">No puede quitarse a sí mismo el rol de administrador.</p>`:null}
        ${x.rol?a`<p id="user-rol-error" class="text-nota font-medium text-error animate-cae">${x.rol}</p>`:null}
      </fieldset>
      <fieldset class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0">
        <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">Proyectos</legend>
        <${Me}
          id="user-proyectos"
          checked=${b.todos}
          onChange=${j=>k("todos",j)}
          label="Todos los proyectos, también los que se creen después"
          describedBy=${O("proyectos")}
        />
        ${b.todos?null:n.length?a`<${nb}
                  id="user-proyectos-lista"
                  projects=${n}
                  value=${b.proyectos}
                  onChange=${j=>k("proyectos",j)}
                  invalid=${!!x.proyectos}
                  describedBy=${O("proyectos")}
                />`:a`<p class="wrap-anywhere text-nota text-tenue">No hay proyectos registrados en el vault.</p>`}
        ${x.proyectos?a`<p id="user-proyectos-error" class="text-nota font-medium text-error animate-cae">${x.proyectos}</p>`:null}
      </fieldset>
    </section>
    <section class="group/form-parte grid gap-3.5 pt-4 border-t border-linea first-of-type:pt-0 first-of-type:border-0" aria-labelledby="user-parte-entrada">
      <${P} level=${2} id="user-parte-entrada">${e==="create"?"Cómo entra y hasta cuándo":"Hasta cuándo"}<//>
      <div class="grid gap-4 @min-[34rem]:grid-cols-2">
        ${e==="create"&&d&&!H?a`<${w}
                id="user-entrega"
                label="Cómo entra"
                hint="Con el enlace elige su contraseña (sirve una vez, por 24 horas); el token personal es para un Claude Code que no entra con su usuario y contraseña."
                error=${x.entrega}
              >
                <${z}
                  id="user-entrega"
                  value=${b.entrega??"enlace"}
                  onChange=${j=>k("entrega",j)}
                  options=${Zg}
                  invalid=${!!x.entrega}
                  describedBy=${O("entrega",!0)}
                />
              <//>`:null}
        ${e==="create"?a`<${w}
                id="user-dias"
                label="Días de vigencia del token"
                hint=${H?"Elíjalos a mano: un token de un script que no vence es un riesgo.":"El token vence esa cantidad de días después de hoy."}
                error=${x.dias}
              >
                <${q} ...${T("dias")} type="number" onInput=${j=>k("dias",j)} min="1" max=${String(ar)} describedBy=${O("dias",!0)} required />
              <//>`:a`<${w} id="user-vence" label="El token vence" hint=${F} error=${x.vence}>
                <${q}
                  ...${T("vence")}
                  type="date"
                  onInput=${j=>k("vence",j)}
                  min=${C.today}
                  max=${C.latest}
                  describedBy=${O("vence",!0)}
                  disabled=${E}
                  required
                />
              <//>`}
        ${H||e!=="create"?null:a`<${w} id="user-solicitud" label="Solicitud o motivo (opcional)" hint="Queda para siempre en el registro de auditoría del alta: no escriba datos personales." error=${x.solicitud}>
                <${q} ...${T("solicitud")} onInput=${j=>k("solicitud",j)} placeholder="SOL-1042" maxLength=${200} describedBy=${O("solicitud",!0)} />
              <//>`}
      </div>
    </section>
    <div class="group/actions sticky bottom-0 flex flex-wrap items-center gap-2 -mx-4 -mb-4 px-4 py-3 border-t [border-bottom-right-radius:var(--radius-xl)] [border-bottom-left-radius:var(--radius-xl)] border-linea bg-superficie group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${c}>${e==="create"?"Crear usuario":"Guardar cambios"}<//>
      <${_} variant="secondary" disabled=${c} onClick=${v}>Cancelar<//>
    </div>
  </form>`}function kn(e=!0,{people:o=!1}={}){let r=I(e?"/config":null),t=I(e?"/projects":null),n=I(e&&o?"/users":null);return{roles:r.data?.roles,areas:r.data?.areas,projects:t.data,users:n.data,error:r.error??t.error,retry:()=>{r.reload(),t.reload()}}}var Wy="Lo que se entrega al usuario nuevo se muestra una sola vez: si sale ahora, se pierde y hay que emitirlo de nuevo. ¿Salir de todos modos?";function Qy(e,o){return e instanceof ce&&e.code==="NO_PUBLIC_URL"?{...o,error:{...o.error,title:"Falta la dirección del servidor para el enlace"},fields:{entrega:"No se creó el usuario. Fije la dirección en Sistema → Servidor, o elija «Solo un token personal»."}}:e instanceof ce&&e.code==="POSSIBLE_DUPLICATE"?{...o,error:{...o.error,title:"El usuario ya existe"},fields:{usuario:"Ya hay un usuario activo con ese nombre: ábralo desde Usuarios para editarlo o renovar su token."}}:o}function ib(){let e=kn(!0,{people:!0}),o=ko(ye()),[r,t]=$(null),n=xe(async l=>{t(await M.post("/users",tb(l)))},Qy),i=oo(n.busy||r!==null,Wy);if(r)return a`<${ee} title="Usuario creado">
      <${Kg} created=${r} onDone=${()=>{i(),Ie(`/usuarios/${r.usuario.user}`)}} />
    <//>`;let s=a`<${G} label="Preparando el formulario" />`;return e.roles&&e.projects?s=a`<${wn}
      mode="create"
      initial=${{...Ct(),...o?{entrega:"enlace"}:{}}}
      accounts=${o}
      draftKey="usuario-nuevo"
      roles=${e.roles}
      projects=${e.projects}
      users=${e.users}
      areas=${e.areas}
      busy=${n.busy}
      error=${n.failure?.error??null}
      fieldErrors=${n.failure?.fields}
      onSubmit=${n.submit}
      onCancel=${()=>Ie("/usuarios")}
    />`:e.error&&(s=a`<${L} ...${e.error} onRetry=${e.retry} />`),a`<${ee} title="Nuevo usuario">${s}<//>`}var Yy={ninguno:"Sin segundo factor.",pendiente:"Segundo factor sin confirmar: todavía no cuenta.",activo:"Segundo factor activo."},Xy={ninguna:"Sin contraseña: no entra hasta recibir una temporal o un enlace para elegirla.",temporal:"Temporal: la cambia la próxima vez que entre.",propia:"Propia."};function sb({status:e,self:o=!1,busy:r=!1,onTemporary:t,onReset:n,onUnlock:i,onRemoveFactor:s}){let l=e.bloqueo;return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="cuenta-titulo">
    <${P} level=${2} id="cuenta-titulo">Contraseña del panel<//>
    <p>${Xy[e.contrasena]}</p>
    <p>${Yy[e.segundo_factor]}${e.segundo_factor==="activo"?` ${oa(e.codigos_respaldo??0)}.`:""}${e.segundo_factor!=="activo"&&e.segundo_factor_obligatorio?" Su rol lo exige: lo configura al entrar.":""}</p>
    ${e.fallos?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${X(e.fallos,"intento fallido","intentos fallidos")} desde el último ingreso.</p>`:null}
    ${l?a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status">
            <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Cuenta bloqueada desde ${l.direccion} por intentos fallidos</p>
            <p class="mt-0.5 text-nota">
              ${l.hasta?`Desde esa dirección puede volver a intentar a partir de ${Z(l.hasta)}.`:"Desde esa dirección, solo un administrador puede desbloquearla."}
              Desde otra entra igual.
            </p>
          </div>`:null}
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} variant="secondary" busy=${r} onClick=${n}>Enlace para elegir contraseña<//>
      <${_} variant="secondary" busy=${r} onClick=${t}>Dar contraseña temporal<//>
      ${l?a`<${_} variant="secondary" busy=${r} onClick=${i}>Desbloquear<//>`:null}
      ${e.segundo_factor==="ninguno"?null:o?a`<${Y} to="/cuenta">Su segundo factor, en Mi cuenta<//>`:a`<${_} variant="danger" busy=${r} onClick=${s}>Quitar segundo factor<//>`}
    </div>
  </section>`}function lb({user:e,password:o,self:r=!1,onDone:t}){return a`<div class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
    <${P} level=${2}>${r?"Su contraseña temporal":`Contraseña temporal de ${e.name}`}<//>
    <div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="alert">
      <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Esta contraseña se muestra una sola vez</p>
      <p class="mt-0.5 text-nota">
        ${r?"Su sesión se cerró: ingrese de nuevo con esta contraseña y elija una propia.":`Entréguela a ${e.name} por un canal privado. La cambia la primera vez que entre al panel; sus sesiones abiertas ya se cerraron.`}
      </p>
    </div>
    <${ao} id="contrasena-emitida" label=${r?"Su contraseña temporal":`Contraseña temporal de ${e.user}`} value=${o} autofocus />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} onClick=${t}>Ya la guardé<//>
    </div>
  </div>`}function db({reset:e,name:o,onDone:r}){let t=e.reinicia_segundo_factor?". También le quita el segundo factor: si su rol lo exige, configura uno nuevo al entrar":"",n=`Entrégueselo a ${o} por un canal privado, después de confirmar que es quien lo pide. Sirve una vez, hasta el ${Z(e.vence)}; con él elige su contraseña y sus sesiones abiertas se cierran${t}.`;return a`<div class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
    <${P} level=${2}>Enlace para ${o}<//>
    <div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="alert">
      <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Este enlace se muestra una sola vez</p>
      <p class="mt-0.5 text-nota">${n}</p>
    </div>
    <${ao} id="enlace-restablecer" label=${`Enlace de ${e.usuario}`} value=${e.enlace} autofocus />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} onClick=${r}>Ya lo guardé<//>
    </div>
  </div>`}function pb({user:e,token:o,self:r=!1,sessionFollows:t=!0,onDone:n}){let i=`${r?"Su token":`Token de ${e.user}`} (vence el ${qe(e.expires)})`;return a`<div class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
    <${P} level=${2}>${r?"Su token nuevo":`Token de ${e.name}`}<//>
    <div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="alert">
      <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Este token se muestra una sola vez</p>
      ${r?a`<p class="mt-0.5 text-nota">
              Guárdelo ahora: el anterior ya no funciona, tampoco en Claude Code.${t?" El panel sigue con el nuevo solo mientras esta pestaña esté abierta.":""}
            </p>`:a`<p class="mt-0.5 text-nota">
              Cópielo ahora y entréguelo a ${e.name} por un canal privado. El servidor no guarda el token: si se pierde, hay que renovarlo.
            </p>`}
    </div>
    <${ao} id="token-emitido" label=${i} value=${o} autofocus />
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      ${r?"Guárdelo":"La persona lo guarda"} en la variable de usuario <code>KB_TOKEN</code> de Windows, como explica la guía de instalación (Parte 2.3).
    </p>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} onClick=${n}>Ya lo guardé<//>
    </div>
  </div>`}function cb({user:e,self:o}){let r=null;e.active?e.service?r=a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Es una cuenta de servicio: la usa un script o la integración continua, entra solo con su token y no tiene contraseña ni segundo factor.</p>`:o&&(r=a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Es su propio usuario: no puede revocarlo ni quitarse el rol de administrador. Si renueva el token, el panel sigue con el nuevo.</p>`):r=a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Este usuario está revocado y su token no funciona; su ficha en el vault queda archivada y sigue como autora de lo que escribió. Para darle
      acceso otra vez, <${Y} to="/usuarios/nuevo">créelo de nuevo<//> con el mismo usuario: recibe un token nuevo y la ficha vuelve a estar vigente.
    </p>`;let t=e.datos??{},n=e.service?null:a`<div class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
        <${P} level=${2}>La persona<//>
        <${$e}
          items=${[{label:"Cargo",value:t.cargo||"—"},{label:"Área",value:t.area||"—"},{label:"Teléfono",value:t.telefono||"—"},{label:"Responde por su acceso",value:t.responsable?a`<${Y} to=${`/usuarios/${t.responsable}`}>${t.responsable}<//>`:"—"},{label:"Vínculo",value:gr(ja,t.vinculo||"interno")},...t.fin_acceso?[{label:"Trabaja hasta",value:qe(`${t.fin_acceso}T12:00:00`)}]:[]]}
        />
      </div>`;return a`<div class="group/grid grid items-start gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(19rem,_100%),_1fr))]">
      <div class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
        <${P} level=${2}>Su acceso<//>
        <${$e}
        items=${[{label:"Usuario",value:a`<code>${e.user}</code>`},{label:"Nombre",value:e.name},{label:"Correo",value:e.email},{label:"Rol",value:tt(e)},{label:"Proyectos",value:Sr(e.projects)},{label:"Creado",value:Z(e.created)},{label:"El token vence",value:a`${Z(e.expires)} <${Yo} user=${e} />`},{label:"Ficha en el vault",value:a`<${Be} id=${`USR-${e.user}`} />`}]}
      />
      </div>
      ${n}
    </div>
    ${r}`}var Jy="El token nuevo se muestra una sola vez: si sale ahora, se pierde y hay que renovarlo otra vez. ¿Salir de todos modos?",Zy="El enlace se muestra una sola vez: si sale ahora, se pierde y hay que dar otro. ¿Salir de todos modos?",ex="La contraseña temporal se muestra una sola vez: si sale ahora, se pierde y hay que dar otra. ¿Salir de todos modos?";function ub({params:e}){let o=e.user??"",r=xs.test(o),t=`/users/${o}`,n=ye(),i=n?.user.user===o,s=ko(n),l=I(r?t:null),[p,d]=$("view"),[c,u]=$(null),[f,m]=$("180"),[v,b]=$(""),[g,x]=$(null),[h,y]=$(null),[C,E]=$(null),[k,K]=$(!1),D=I(r&&s?`${t}/cuenta`:null),O=kn(p==="edit",{people:!0}),T=we(),H=ae(async Ue=>{let To=await M.post(`${t}/renew`,{dias:Ue});i&&!s&&lt({token:To.token,user:To.usuario}),x(To)}),[A,S]=$(!1),N=ae(async()=>{let Ue=await M.del(t);V({kind:"ok",title:`Se revocó a ${Ue.name}`,detail:`El token de ${Ue.user} ya no funciona.`}),S(!0),l.reload()}),F=ae(async()=>{y(await M.post(`${t}/contrasena`))}),oe=ae(async()=>{E(await M.post(`${t}/restablecer`,{segundo_factor:k}))}),fe=ae(async()=>{await M.post(`${t}/desbloquear`),V({kind:"ok",title:`Se desbloqueó a ${o}`,detail:"Puede volver a iniciar sesión."}),D.reload()}),j=ae(async()=>{await M.del(`${t}/segundo-factor`),V({kind:"ok",title:`Se quitó el segundo factor de ${o}`,detail:"Sus sesiones se cerraron; si su rol lo exige, configura uno nuevo al entrar."}),D.reload()}),W=oo(H.busy||g!==null||h!==null||C!==null,h?ex:C?Zy:Jy);Q(()=>{!A||l.data?.active!==!1||(S(!1),document.getElementById(eo)?.focus())},[A,l.data]);let se=xe(async Ue=>{if(!l.data)return;let To=ab(Ue,l.data);if(Object.keys(To).length){let nr=await M.patch(t,To);i&&lt({user:nr}),V({kind:"ok",title:"Cambios guardados",detail:`${nr.name} (${nr.user})`}),l.reload()}else V({kind:"ok",title:"No había cambios que guardar"});d("view"),T(eo)}),_e=()=>{se.clear(),d("edit")},B=()=>{se.clear(),d("view"),T(eo)},ne=()=>{m("180"),b(""),u("renew")},Ae=async()=>{let Ue=ks(f);if(Ue){b(Ue);return}await H.run(Number(f)),u(null)},Ee=async()=>{await N.run(),u(null)},ge=async()=>{await j.run(),u(null)},He=()=>{K(!1),u("reset")},$o=async()=>{await oe.run(),u(null)},vo=async()=>{await F.run(),u(null)};if(!r)return a`<${ee} title="Usuario">
      <${Pe} title="No existe ese usuario."><${Y} to="/usuarios">Volver a Usuarios<//><//>
    <//>`;if(g){let Ue=()=>{W(),x(null),l.reload(),T(eo)};return a`<${ee} title=${i?"Su token nuevo":"Token renovado"}>
      <${pb} user=${g.usuario} token=${g.token} self=${i} sessionFollows=${!s} onDone=${Ue} />
    <//>`}if(C){let Ue=()=>{W(),E(null),D.reload(),T(eo)};return a`<${ee} title="Enlace para elegir contraseña">
      <${db} reset=${C} name=${l.data?.name??o} onDone=${Ue} />
    <//>`}if(h){let Ue=()=>{W(),y(null),D.reload(),T(eo)};return a`<${ee} title="Contraseña temporal">
      <${lb} user=${h.usuario} password=${h.contrasena} self=${i} onDone=${Ue} />
    <//>`}let R=l.data,te=l.loading?a`<${G} label="Cargando el usuario" />`:null;R&&p==="edit"?(te=a`<${G} label="Preparando el formulario" />`,O.roles&&O.projects?te=a`<${wn}
        mode="edit"
        initial=${Ct(R)}
        roles=${O.roles}
        projects=${O.projects}
        users=${O.users}
        areas=${O.areas}
        expires=${R.expires}
        self=${i}
        busy=${se.busy}
        error=${se.failure?.error??null}
        fieldErrors=${se.failure?.fields}
        onSubmit=${se.submit}
        onCancel=${B}
      />`:O.error&&(te=a`<${L} ...${O.error} onRetry=${O.retry} />`)):R&&(te=a`<${cb} user=${R} self=${i} />
      ${R.active&&!R.service&&le(R.role,"revisor")?a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="ausencia-titulo">
              <${P} level=${2} id="ausencia-titulo">Ausencia<//>
              <${fa} user=${R.user} until=${R.ausente_hasta} onSaved=${l.reload} />
            </section>`:null}
      ${D.error?a`<${L} ...${D.error} onRetry=${D.reload} />`:null}
      ${R.active&&!R.service&&D.data?a`<${sb}
              status=${D.data}
              self=${i}
              busy=${F.busy||oe.busy||fe.busy||j.busy}
              onTemporary=${()=>u("temporary")}
              onReset=${He}
              onUnlock=${()=>fe.run()}
              onRemoveFactor=${()=>u("factor")}
            />`:null}`);let be=a`<${Y} variant="secondary" to=${va({usuario:o})}>Ver en la auditoría<//>`,Ne=R&&p==="view"?R.active?a`<${_} variant="secondary" onClick=${_e}>Editar<//>
            <${_} variant="secondary" onClick=${ne}>Renovar token<//>
            ${be}
            ${i?null:a`<${_} variant="danger" onClick=${()=>u("revoke")}>Revocar<//>`}`:be:null;return a`<${ee}
    title=${R?p==="edit"?`Editar a ${R.name}`:R.name:o}
    mark=${R?a`<${Wo} name=${R.name} user=${R.user} size="lg" />`:void 0}
    actions=${Ne}
  >
    ${l.error?a`<${L} ...${l.error} onRetry=${l.reload} />`:null}
    ${te}
    ${R?a`<${ke}
              id="renovar"
              open=${c==="renew"}
              title=${i?"¿Renovar su token?":`¿Renovar el token de ${R.name}?`}
              description=${`Al confirmar, el token actual deja de funcionar y se emite uno nuevo, que se muestra una sola vez.${i&&!s?" El panel sigue con el nuevo.":""}`}
              confirmLabel="Renovar token"
              busy=${H.busy}
              onConfirm=${Ae}
              onCancel=${()=>u(null)}
            >
              <${w} id="renovar-dias" label="Días de vigencia del token nuevo" error=${v}>
                <${q}
                  id="renovar-dias"
                  type="number"
                  value=${f}
                  onInput=${Ue=>{m(Ue),b("")}}
                  min="1"
                  max=${String(ar)}
                  invalid=${!!v}
                  describedBy=${v?"renovar-dias-error":void 0}
                  required
                />
              <//>
            <//>
            <${ke}
              id="revocar"
              open=${c==="revoke"}
              title=${`¿Revocar a ${R.name}?`}
              description=${`El token de ${R.name} deja de funcionar al instante. La ficha USR-${R.user} queda archivada: sigue como autora de lo que escribió.`}
              confirmLabel="Revocar"
              tone="danger"
              busy=${N.busy}
              onConfirm=${Ee}
              onCancel=${()=>u(null)}
            />
            <${ke}
              id="contrasena-temporal"
              open=${c==="temporary"}
              title=${i?"¿Darse una contraseña temporal?":`¿Dar una contraseña temporal a ${R.name}?`}
              description=${`La contraseña actual deja de valer, se cierran las sesiones abiertas${i?", también esta,":""} y la cuenta se desbloquea. La temporal se muestra una sola vez y se cambia al entrar.`}
              confirmLabel="Dar contraseña temporal"
              busy=${F.busy}
              onConfirm=${vo}
              onCancel=${()=>u(null)}
            />
            <${ke}
              id="enlace-contrasena"
              open=${c==="reset"}
              title=${`¿Dar a ${R.name} un enlace para elegir su contraseña?`}
              description="Para quien la olvidó o todavía no tiene: el enlace sirve una vez y por 24 horas, y se muestra una sola vez. Al usarlo, su contraseña cambia y sus sesiones se cierran. Uno nuevo anula los anteriores sin usar."
              confirmLabel="Dar enlace"
              busy=${oe.busy}
              onConfirm=${$o}
              onCancel=${()=>u(null)}
            >
              <${Me}
                id="enlace-segundo-factor"
                checked=${k}
                onChange=${K}
                label="También quitarle el segundo factor (perdió el teléfono y los códigos de respaldo)"
              />
            <//>
            <${ke}
              id="quitar-segundo-factor"
              open=${c==="factor"}
              title=${`¿Quitar el segundo factor de ${R.name}?`}
              description="Para cuando perdió el teléfono y sus códigos de respaldo: se borran el factor y los códigos, y se cierran sus sesiones. Si su rol lo exige, configura uno nuevo al entrar."
              confirmLabel="Quitar segundo factor"
              tone="danger"
              busy=${j.busy}
              onConfirm=${ge}
              onCancel=${()=>u(null)}
            />`:null}
  <//>`}var En={min:1024,max:65535};function mb(e,o){let r={};e.trim()||(r.nombre="Escriba un nombre que diga de quién es, por ejemplo «Claude Code de dfranco».");let t=Number(o);return(!/^\d+$/.test(o.trim())||t<En.min||t>En.max)&&(r.puerto=`Indique el puerto de vuelta que usará Claude Code, de ${En.min} a ${En.max}.`),r}function fb(e){return e==="manual"?"registrado a mano":"se registró solo"}function gb({clients:e,unavailable:o,registered:r,busy:t,failure:n,onRegister:i,onRemove:s,onDismiss:l}){let[p,d]=$(!1),[c,u]=$(""),[f,m]=$(""),[v,b]=$({}),g={...v,...n?.fields??{}},x=h=>{h.preventDefault();let y=mb(c,f);b(y),!Object.keys(y).length&&(i(c.trim(),Number(f)),d(!1),u(""),m(""))};return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="aplicaciones-titulo">
    <${P} level=${2} id="aplicaciones-titulo">Aplicaciones conectadas<//>
    ${o?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${o}</p>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Los Claude Code que piden tokens con el usuario y la contraseña de cada persona. Quitar uno corta ya todos sus tokens.</p>
            ${n?a`<${L} ...${n.error} />`:null}
            ${r?a`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
                    <p>Se registró «${r.nombre}». Dele este comando a su dueño: lo pega en una terminal de su PC.</p>
                    <${ao} id="cliente-comando" label="Comando para Claude Code" value=${r.comando} autofocus />
                    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} variant="secondary" onClick=${l}>Listo<//></div>
                  </div>`:null}
            ${e?.length?a`<ul class="grid gap-1 p-0 list-none">
                    ${e.map(h=>a`<li key=${h.client_id}>
                        ${h.nombre} · <code class="wrap-anywhere">${h.client_id}</code> · ${fb(h.origen)} el ${Z(h.registrado)} ·
                        ${h.ultimo_uso?`último uso el ${Z(h.ultimo_uso)}`:"sin uso todavía"}
                        <${_} variant="danger" size="sm" busy=${t} onClick=${()=>s(h)}>Quitar<//>
                      </li>`)}
                  </ul>`:e?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Ninguna todavía: Claude Code se registra solo la primera vez que alguien entra con su usuario.</p>`:null}
            ${p?a`<form class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" onSubmit=${x} noValidate>
                    <${w} id="cliente-nombre" label="Nombre" error=${g.nombre??""}>
                      <${q} id="cliente-nombre" value=${c} onInput=${u} maxLength=${100} invalid=${!!g.nombre} required autofocus />
                    <//>
                    <${w} id="cliente-puerto" label="Puerto de vuelta" hint="El que se le pasa a Claude Code con --callback-port." error=${g.puerto??""}>
                      <${q} id="cliente-puerto" type="number" value=${f} onInput=${m} invalid=${!!g.puerto} describedBy="cliente-puerto-hint" required />
                    <//>
                    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
                      <${_} type="submit" busy=${t}>Registrar<//>
                      <${_} variant="secondary" disabled=${t} onClick=${()=>d(!1)}>Cancelar<//>
                    </div>
                  </form>`:a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
                    <${_} variant="secondary" onClick=${()=>d(!0)}>Registrar una a mano<//>
                  </div>`}`}
  </section>`}var bb=[{key:"user",label:"Usuario",sort:e=>e.name,render:e=>a`<${Ke} to=${`/usuarios/${e.user}`} title=${e.name} id=${e.user} mark=${a`<${Wo} name=${e.name} user=${e.user} />`} />`},{key:"area",label:"Área",sort:e=>e.datos?.area??"",render:e=>a`${e.datos?.area||"—"}${e.datos?.cargo?a`<span class="block text-nota text-tenue">${e.datos.cargo}</span>`:null}`},{key:"role",label:"Rol",sort:e=>tt(e),render:e=>tt(e)},{key:"status",label:"Estado",nowrap:!0,render:e=>a`<${Yo} user=${e} />`},{key:"projects",label:"Proyectos",nowrap:!0,render:e=>e.projects.length>2?a`${e.projects.slice(0,2).join(", ")}<span class="block text-nota text-tenue">y ${e.projects.length-2} más</span>`:Sr(e.projects)},{key:"expires",label:"Vence",nowrap:!0,sort:e=>e.expires,render:e=>qe(e.expires)}];function ox(e){return[{key:"kit",label:"Kit",nowrap:!0,render:o=>Xd(o.kitUsage,e)},{key:"actividad",label:"Última actividad",nowrap:!0,sort:o=>o.kitUsage?.ultima_actividad??"",render:o=>o.kitUsage?.ultima_actividad?qe(o.kitUsage.ultima_actividad):"—"},{key:"entradas",label:"Entradas, 30 días",numeric:!0,sort:o=>o.kitUsage?.entradas_30d??0,render:o=>String(o.kitUsage?.entradas_30d??0)}]}function $b({users:e,kitVersion:o}){let r=o?[...bb,...ox(o)]:bb;return a`<${de} caption="Usuarios" columns=${r} rows=${e} rowKey=${t=>t.user} pageSize=${25} start=${{key:"user"}} empty="Ningún usuario coincide con esos filtros." />`}var rx="Claude Code entra con el usuario y la contraseña de cada persona solo con las cuentas en la base de datos y la dirección del servidor fijada en Sistema → Servidor; hasta entonces, cada uno entra con su token personal.";function vb({params:e={}}){let o=I("/users"),r=I("/config"),t=ye(),n=Ho(t?.user),i=I(n?"/kit":null),[s,l]=$(!1),[p,d]=$(e.sin_actividad==="si"),[c,u]=$(!1),[f,m]=Co("usuarios",{text:"",role:"",area:""}),v=Qd(o.data??[],i.data),b=v.filter(T=>!T.active).length,g=Yg(Yd(s?v:v.filter(T=>T.active),{idle:p,outdated:c}),f),x=i.data?.dias_sin_actividad??14,h=ko(t),y=I(h&&n?"/oauth/clients":null),[C,E]=$(null),[k,K]=$(null),D=xe(async(T,H)=>{E(await M.post("/oauth/clients",{nombre:T,puerto:H})),y.reload()}),O=ae(async()=>{k&&(await M.del(`/oauth/clients/${encodeURIComponent(k.client_id)}`),V({kind:"ok",title:`Se quitó «${k.nombre}»`,detail:"Sus tokens ya no sirven: quien la usaba vuelve a entrar desde Claude Code."}),K(null),y.reload())});return a`<${ee}
    help=${Fe("/usuarios")} title="Usuarios" actions=${a`<${Y} to="/usuarios/nuevo" variant="primary">Nuevo usuario<//>`}>
    ${o.error?a`<${L} ...${o.error} onRetry=${o.reload} />`:null}
    ${i.error?a`<${L} ...${i.error} onRetry=${i.reload} />`:null}
    ${o.data?a`<div class="group/listing p-0 border rounded-xl border-linea/70 bg-superficie shadow-suave [&_[role=tabpanel]]:gap-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
            <div class="group/listing-tools flex flex-wrap items-center gap-2 px-4 py-3">
              <div class="flex items-center gap-2 h-8.5 w-full max-w-80 px-3 border rounded-full border-linea bg-superficie text-tenue shadow-suave transition-colors group-[&]/listing-tools:max-w-72 focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-accion hover:border-control">
                <label class="sr-only" for="usuarios-filtro">Filtrar por nombre, usuario o correo</label>
                <${Ce} name="buscar" />
                <input
                  id="usuarios-filtro"
                  class="flex-1 min-w-0 border-0 outline-none bg-transparent text-tinta placeholder:text-tenue"
                  type="search"
                  autocomplete="off"
                  placeholder="Nombre, usuario o correo"
                  value=${f.text}
                  onInput=${T=>m({...f,text:T.currentTarget.value})}
                />
              </div>
              <label class="sr-only" for="usuarios-rol">Rol</label>
              <${z}
                id="usuarios-rol"
                value=${f.role}
                onChange=${T=>m({...f,role:T})}
                options=${[{value:"",label:"Todos los roles"},...Object.keys(Kt).map(T=>({value:T,label:fo(T)}))]}
              />
              <label class="sr-only" for="usuarios-area">Área</label>
              <${z}
                id="usuarios-area"
                value=${f.area??""}
                onChange=${T=>m({...f,area:T})}
                options=${[{value:"",label:"Todas las áreas"},...Xo(r.data?.areas).slice(1)]}
              />
              ${b?a`<${Me} id="ver-revocados" checked=${s} onChange=${l} label=${`Mostrar los revocados (${b})`} />`:null}
              <${Me} id="sin-actividad" checked=${p} onChange=${d} label=${`Sin actividad en ${x} días`} />
              <${Me} id="kit-desactualizado" checked=${c} onChange=${u} label="Kit desactualizado" />
            </div>
            <${$b} users=${g} kitVersion=${i.data?.version} />
            <p class="px-4 py-2 border-t border-linea text-nota text-suave" aria-live="polite">${g.length} de ${X(v.length,"usuario","usuarios")}</p>
          </div>`:o.loading?a`<${G} label="Cargando los usuarios" />`:null}
    ${y.error?a`<${L} ...${y.error} onRetry=${y.reload} />`:null}
    <${gb}
      clients=${y.data??null}
      unavailable=${h?void 0:rx}
      registered=${C}
      busy=${D.busy||O.busy}
      failure=${D.failure}
      onRegister=${(T,H)=>D.submit(T,H)}
      onRemove=${K}
      onDismiss=${()=>E(null)}
    />
    <${ke}
      id="quitar-cliente"
      open=${k!==null}
      title=${k?`¿Quitar «${k.nombre}»?`:""}
      description="Todos los tokens que obtuvo dejan de servir ahora mismo. Si Claude Code se registra solo, vuelve a aparecer la próxima vez que alguien entre con él."
      confirmLabel="Quitar"
      tone="danger"
      busy=${O.busy}
      onConfirm=${()=>O.run()}
      onCancel=${()=>K(null)}
    />
  <//>`}function tx(e,o,r){let t=`${X(e.total,"entrada","entradas")}; muestra de ${e.muestra.length}, abiertas ${o}.`;return r?t:`${t} Abra cada una antes de aceptar el grupo.`}function hb({groups:e,seen:o,opening:r,preview:t=null,accepting:n,onOpen:i,onAccept:s}){return e.length?a`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    ${e.map((l,p)=>{let d=Hm(l,o),c=l.muestra.filter(f=>o.includes(f.id)).length,u=`catalogo-grupo-${p}`;return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" key=${l.grupo} aria-labelledby=${u}>
        <${P} level=${3} id=${u}>${fn(l)} · ${l.autor||"sin autor"} · ${he(l.dia)}<//>
        <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
          ${tx(l,c,d)}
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
  </div>`:a`<${Pe} title="No hay catálogo esperando aceptación." />`}var ax=[{key:"entrada",label:"Entrada",render:e=>a`<${Ke} mark=${a`<${Eo} type=${e.tipo} />`} to=${`/entradas/${e.id}`} title=${e.titulo} id=${e.id} />`},{key:"tipo",label:"Tipo",nowrap:!0,render:e=>Ge(e.tipo)},{key:"proyecto",label:"Proyecto",nowrap:!0,render:e=>e.proyecto??"—"},{key:"verificado_por",label:"La verificó",nowrap:!0,render:e=>e.verificado_por??"—"},{key:"fecha_verificacion",label:"Verificada el",nowrap:!0,render:e=>he(e.fecha_verificacion)},{key:"revisar_en",label:"Se revisa desde",nowrap:!0,render:e=>he(e.revisar_en)}];function _b({rows:e}){return a`<${de}
    caption="Conocimiento para revisar de nuevo"
    columns=${ax}
    rows=${e}
    rowKey=${o=>o.id}
    empty="No hay conocimiento verificado que deba revisarse de nuevo."
  />`}function nx(e){if(!e?.length)return null;let o=e.map(r=>`${r.por} (${r.resultado}): ${r.nota??""}`).join(`
`);return a`<${J} tone="warn" dot=${!0}><span title=${o}>Reportada</span><//>`}function ix(e){return e?a`<${J} tone="info" dot=${!0}><${Y} to=${`/propuestas/${e}`}>Propuesta pendiente<//><//>`:null}var sx=[{key:"entrada",label:"Entrada",render:e=>a`<${Ke} mark=${a`<${Eo} type=${e.tipo} />`} to=${`/entradas/${e.id}`} title=${e.titulo} id=${e.id} /> ${nx(e.reportada)} ${Xi(e.evidencia)}
        ${ix(e.propuesta_pendiente)}`},{key:"tipo",label:"Tipo",nowrap:!0,render:e=>Ge(e.tipo)},{key:"proyecto",label:"Proyecto",nowrap:!0,render:e=>e.proyecto??"—"},{key:"modulo",label:"Módulo",nowrap:!0,render:e=>e.modulo??"—"},{key:"autor",label:"Autor",nowrap:!0,render:e=>e.autor||"—"},{key:"estado",label:"Estado",nowrap:!0,render:e=>a`<${xo} value=${e.estado} />`},{key:"espera",label:"En espera",nowrap:!0,render:e=>a`<span title=${`Desde el ${he(e.espera_desde??e.creado)}`}>${X(e.dias_en_espera,"día","días")}</span>`}];function yb({rows:e,onReassign:o}){let r={key:"asignado",label:"Asignado",render:t=>a`<${_n} asignado=${t.asignado} venceEl=${t.vence_el} vencido=${t.vencido} onReassign=${o?()=>o(t):void 0} />`};return a`<${de}
    caption="Conocimiento por verificar"
    columns=${[...sx,r]}
    rows=${e}
    rowKey=${t=>t.id}
    empty="No hay conocimiento esperando verificación con esos filtros."
  />`}var wb=[...Or.estado_cambio,...Or.estado_decision],Es={tab:"conocimiento",filters:mn,offset:0,catalogProject:""},lx=[["estado",e=>wb.includes(e)],["evidencia",e=>es.some(o=>o.value===e)],["espera",e=>Zi.some(o=>String(o)===e)],["espera_desde",e=>os.some(o=>o.value===e&&e!=="")]];function dx(e,o={}){let r=lx.filter(([t,n])=>typeof o[t]=="string"&&n(o[t]));return r.length?{...Es,filters:{...mn,...Object.fromEntries(r.map(([t])=>[t,o[t]]))}}:{...Es,...e,filters:{...mn,...e.filters}}}function xb(e){return e==="catalogo"||e==="revision"?e:"conocimiento"}function kb({params:e={}}){let[o,r]=$(null),[t,n]=Co("verificacion",Es,F=>dx(F,e)),{filters:i}=t,s=I("/projects"),l=I(t.tab==="conocimiento"?Um(i,t.offset):null),p=I(t.tab==="catalogo"?Vm(t.catalogProject):null),d=t.reviewProject??"",c=t.reviewOffset??0,u=I(t.tab==="revision"?Ym(d,c):null);Do(l.data?.total,t.offset,yt,F=>n({...t,offset:F})),Do(u.data?.total,c,xt,F=>n({...t,reviewOffset:F}));let[f,m]=$([]),[v,b]=$(null),[g,x]=$(void 0),[h,y]=$(void 0),C=F=>n({...t,filters:F,offset:0}),E=F=>oe=>C({...i,[F]:oe}),k=ae(async F=>{x(F);try{let oe=await M.get(`/entries/${F}`);b({id:oe.id,titulo:oe.titulo,tipo:oe.tipo,cuerpo:oe.body??""}),m(fe=>fe.includes(F)?fe:[...fe,F])}finally{x(void 0)}}),K=ae(async F=>{y(F.grupo);try{let oe=await M.post("/verification/groups/accept",Gm(F,f)),fe=oe.omitidas.length?`; ${X(oe.omitidas.length,"quedó afuera","quedaron afuera")}: ${oe.omitidas.map(j=>`${j.id} (${j.motivo})`).join(", ")}`:"";V({kind:"ok",title:`Grupo aceptado: ${fn(F)}`,detail:`${X(oe.verificadas,"entrada verificada","entradas verificadas")}${fe}`})}catch(oe){throw oe instanceof ce&&oe.code==="VERSION_CONFLICT"&&p.reload(),oe}finally{y(void 0)}b(null),p.reload()}),D=l.data?.por_clase??p.data?.por_clase??u.data?.por_clase,O=I("/indicators"),T=[{key:"conocimiento",label:"Conocimiento",...D?{count:D.conocimiento}:{}},{key:"catalogo",label:"Catálogo",...D?{count:D.catalogo}:{}},{key:"revision",label:"Para revisar de nuevo",...D?.revision!==void 0?{count:D.revision}:{}}],H=a`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <div class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="group" aria-label="Filtrar el conocimiento">
      <${w} id="verificacion-proyecto" label="Proyecto">
        <${z} id="verificacion-proyecto" value=${i.proyecto} onChange=${E("proyecto")} options=${go(s.data,"Todos")} />
      <//>
      <${w} id="verificacion-tipo" label="Tipo">
        <${z} id="verificacion-tipo" value=${i.tipo} onChange=${E("tipo")} options=${Va(Ji,"Todos")} />
      <//>
      <${w} id="verificacion-estado" label="Estado">
        <${z}
          id="verificacion-estado"
          value=${i.estado}
          onChange=${E("estado")}
          options=${[{value:"",label:"Todos"},...wb.map(F=>({value:F,label:F}))]}
        />
      <//>
      <details class="[grid-column:1_/_-1] [&>div]:grid [&>div]:items-start [&>div]:gap-3 [&>summary]:w-fit [&>div]:mt-3 [&>summary]:text-nota [&>summary]:font-medium [&>summary]:text-accion [&>div]:animate-cae [&>div]:[grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))]" open=${!!(i.modulo||i.autor||i.espera||i.evidencia||i.espera_desde)}>
        <summary>Más filtros: módulo, autor, espera y evidencia</summary>
        <div>
          <${w} id="verificacion-modulo" label="Módulo" hint="Su ID, como MOD-ERP-CXC.">
            <${q} id="verificacion-modulo" value=${i.modulo} onInput=${E("modulo")} />
          <//>
          <${w} id="verificacion-autor" label="Autor">
            <${q} id="verificacion-autor" value=${i.autor} onInput=${E("autor")} />
          <//>
          <${w} id="verificacion-espera" label="En espera">
            <${z}
              id="verificacion-espera"
              value=${i.espera}
              onChange=${E("espera")}
              options=${[{value:"",label:"Cualquiera"},...Zi.map(F=>({value:String(F),label:`Más de ${F} días`}))]}
            />
          <//>
          <${w} id="verificacion-espera-desde" label="Contar la espera desde">
            <${z} id="verificacion-espera-desde" value=${i.espera_desde} onChange=${E("espera_desde")} options=${os} />
          <//>
          <${w} id="verificacion-evidencia" label="Evidencia">
            <${z}
              id="verificacion-evidencia"
              value=${i.evidencia}
              onChange=${E("evidencia")}
              options=${[{value:"",label:"Cualquiera"},...es]}
            />
          <//>
        </div>
      </details>
    </div>
    ${l.error?a`<${L} ...${l.error} onRetry=${l.reload} />`:null}
    ${l.data?a`<p id="verificacion-total" class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite" tabindex="-1">
              ${X(l.data.total,"entrada espera","entradas esperan")} verificación, de la más antigua a la más nueva.
            </p>
            <${yb}
              rows=${l.data.results}
              onReassign=${F=>r({ids:[F.id],project:F.proyecto??"",kind:"revision",title:F.id})}
            />
            ${l.data.total>yt?a`<${po}
                    offset=${t.offset}
                    limit=${yt}
                    total=${l.data.total}
                    busy=${l.loading}
                    onChange=${F=>n({...t,offset:F})}
                  />`:null}`:l.loading?a`<${G} label="Cargando la cola" />`:null}
  </div>`,A=a`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <div class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="group" aria-label="Filtrar el catálogo">
      <${w} id="catalogo-proyecto" label="Proyecto">
        <${z}
          id="catalogo-proyecto"
          value=${t.catalogProject}
          onChange=${F=>n({...t,catalogProject:F})}
          options=${go(s.data,"Todos")}
        />
      <//>
    </div>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      El catálogo describe lo que existe y suele cargarse en tandas: se acepta por grupo, después de abrir la muestra que eligió el servidor.
    </p>
    ${p.error?a`<${L} ...${p.error} onRetry=${p.reload} />`:null}
    ${p.data?a`<${hb}
            groups=${p.data.grupos}
            seen=${f}
            opening=${g}
            preview=${v}
            accepting=${h}
            onOpen=${k.run}
            onAccept=${K.run}
          />`:p.loading?a`<${G} label="Cargando el catálogo" />`:null}
  </div>`,S=a`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <div class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="group" aria-label="Filtrar lo que hay que revisar de nuevo">
      <${w} id="revision-proyecto" label="Proyecto">
        <${z}
          id="revision-proyecto"
          value=${d}
          onChange=${F=>n({...t,reviewProject:F,reviewOffset:0})}
          options=${go(s.data,"Todos")}
        />
      <//>
    </div>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      El conocimiento, las decisiones y la arquitectura verificados se revisan de nuevo a los 180 días: si siguen vigentes, se verifican otra vez con lo
      que se comprobó; si no, se devuelven o se propone retirarlos.
    </p>
    ${u.error?a`<${L} ...${u.error} onRetry=${u.reload} />`:null}
    ${u.data?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${X(u.data.total,"entrada","entradas")} para revisar de nuevo, de la que venció primero a la última.</p>
            <${_b} rows=${u.data.results} />
            ${u.data.total>xt?a`<${po}
                    offset=${c}
                    limit=${xt}
                    total=${u.data.total}
                    busy=${u.loading}
                    onChange=${F=>n({...t,reviewOffset:F})}
                  />`:null}`:u.loading?a`<${G} label="Cargando lo que hay que revisar de nuevo" />`:null}
  </div>`,N={conocimiento:H,catalogo:A,revision:S};return a`<${ee}
    help=${Fe("/verificacion")}
    title="Verificación"
    description="El conocimiento se abre y se verifica de a una entrada; el catálogo se acepta por grupo, después de abrir una muestra; lo verificado se revisa de nuevo a los 180 días."
  >
    ${s.error?a`<${L} ...${s.error} onRetry=${s.reload} />`:null}
    ${D&&O.data?a`<p class="px-3 py-2 rounded-lg font-medium">${Jm(D.conocimiento,O.data.semanas)}</p>`:null}
    <${bo}
      id="verificacion"
      label="Clases de la cola"
      tabs=${T}
      current=${t.tab}
      onChange=${F=>n({...t,tab:xb(F)})}
      >${N[xb(t.tab)]}<//
    >
    <${zr}
      target=${o}
      onDone=${()=>{r(null),l.reload()}}
      onCancel=${()=>r(null)}
    />
  <//>`}var px={devuelta:{tone:"danger",label:"Devuelta"},verificada:{tone:"ok",label:"Verificada"},reportada:{tone:"warn",label:"Reportada"},propuesta_aprobada:{tone:"ok",label:"Propuesta aprobada"},propuesta_rechazada:{tone:"danger",label:"Propuesta rechazada"},propuesta_nueva:{tone:"warn",label:"Para revisar"},por_verificar:{tone:"warn",label:"Para verificar"},pregunta:{tone:"neutral",label:"Pregunta"}};function Eb({notices:e,links:o,unread:r}){return e.length?a`<ul class="grid gap-1 p-0 list-none">
    ${e.map(t=>{let n=px[t.tipo]??{tone:"neutral",label:t.tipo},i=t.propuesta&&o?`/propuestas/${t.propuesta}`:t.entrada&&o?`/entradas/${t.entrada}`:void 0;return a`<li key=${t.id}>
        <${J} tone=${n.tone} dot=${!0}>${n.label}<//>${r.has(t.id)?a` <${J} tone="warn">Nuevo<//>`:null} ${t.texto}
        <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
          ${Z(t.en)}${i?a` · <${Y} to=${i}>Abrir<//>`:null}
        </p>
      </li>`})}
  </ul>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">No tiene avisos. Aquí aparece lo que le toca: una entrada suya devuelta, una propuesta que espera su revisión, una pregunta.</p>`}function Sb(){let e=ye(),o=I("/me/avisos"),[r,t]=$(new Set),n=o.data;return Q(()=>{let i=(n?.avisos??[]).filter(s=>!s.leido_en).map(s=>s.id);i.length&&(t(s=>new Set([...s,...i])),M.post("/me/avisos/leidos",{ids:i}).catch(()=>{}))},[n]),a`<${ee} title="Avisos" description="Lo que pasó y le toca: sus entradas, sus propuestas, lo que espera su revisión y las preguntas sobre lo que escribió.">
    ${o.error?a`<${L} ...${o.error} onRetry=${o.reload} />`:null}
    ${n?a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            <${Eb} notices=${n.avisos} links=${le(e?.user.role??"","revisor")} unread=${r} />
          </section>`:o.loading?a`<${G} label="Cargando los avisos" />`:null}
  <//>`}var Ss=[{pattern:"/",label:"Inicio",icon:"inicio",page:Bc,role:"admin"},{pattern:"/mi-dia",label:"Mi día",icon:"reloj",page:Fp,role:"lector"},{pattern:"/proyectos",label:"Proyectos",group:"Gestión",icon:"proyectos",page:cg,role:"admin"},{pattern:"/proyectos/nuevo",crumb:"Nuevo proyecto",page:wf,role:"admin"},{pattern:"/proyectos/:codigo",crumb:":codigo",page:dg,role:"revisor"},{pattern:"/proyectos/:codigo/modulos/nuevo",crumb:"Nuevo módulo",page:yf,role:"admin"},{pattern:"/documentos",label:"Documentos",group:"Gestión",icon:"documentos",page:$u,role:"admin"},{pattern:"/documentos/nuevo",crumb:"Registrar documento",page:uu,role:"admin"},{pattern:"/documentos/:id",crumb:":id",page:mu,role:"revisor"},{pattern:"/entradas",label:"Entradas",group:"Gestión",icon:"entradas",page:Du,role:"revisor"},{pattern:"/entradas/nueva",crumb:"Nueva entrada",page:mm,role:"revisor"},{pattern:"/entradas/eliminadas",crumb:"Eliminadas",page:Bu,role:"revisor"},{pattern:"/entradas/:id",crumb:":id",page:tf,role:"revisor"},{pattern:"/propuestas",label:"Propuestas",group:"Revisión",icon:"propuestas",page:$g,role:"revisor"},{pattern:"/propuestas/:id",crumb:":id",page:gg,role:"revisor"},{pattern:"/verificacion",label:"Verificación",group:"Revisión",icon:"verificacion",page:kb,role:"revisor"},{pattern:"/usuarios",label:"Usuarios",group:"Sistema",icon:"usuarios",page:vb,role:"admin"},{pattern:"/usuarios/nuevo",crumb:"Nuevo usuario",page:ib,role:"admin"},{pattern:"/usuarios/:user",crumb:":user",page:ub,role:"admin"},{pattern:"/auditoria",label:"Auditoría",group:"Sistema",icon:"auditoria",page:Pp,role:"admin",server:!0},{pattern:"/salud",label:"Salud",group:"Sistema",icon:"salud",page:$f,role:"admin",server:!0},{pattern:"/grafos",label:"Grafos",group:"Sistema",icon:"grafos",page:ff,role:"revisor"},{pattern:"/indicadores",label:"Indicadores",group:"Sistema",icon:"indicadores",page:vf,role:"revisor"},{pattern:"/indicadores/informe",crumb:"Informe del mes",page:hf,role:"admin"},{pattern:"/servidor",label:"Servidor",group:"Sistema",icon:"servidor",page:Gg,role:"admin",server:!0},{pattern:"/cuenta",crumb:"Mi cuenta",page:bp,role:"lector"},{pattern:"/avisos",crumb:"Avisos",page:Sb,role:"lector"}];function Cb(e,o,r){return le(o,e.role)&&(r||!e.server)}function cx(e,o=!0){return Ss.flatMap(r=>r.label&&Cb(r,e,o)?[{path:r.pattern,label:r.label,group:r.group,icon:r.icon}]:[])}function Tb(e,o=!0){let r=[];for(let t of cx(e,o)){let n=r.at(-1);n&&n.group===t.group?n.items.push(t):r.push({group:t.group,items:[t]})}return r}var ux={"/entradas/nueva":"Nueva entrada","/documentos/nuevo":"Registrar documento","/proyectos/nuevo":"Nuevo proyecto","/usuarios/nuevo":"Nuevo usuario"};function Ab(e,o=!0){return Object.entries(ux).flatMap(([r,t])=>Vr(r,e,o)?[{path:r,label:t}]:[])}function Rb(e,o,r=!0){let t=e.split("?")[0]??e;if(t==="/"||!Vr(t,o,r))return[];let n=t.split("/").filter(Boolean),i=Vr("/",o)?[{label:"Inicio",to:"/"}]:[];n.forEach((l,p)=>{let d=`/${n.slice(0,p+1).join("/")}`,c=Ss.find(m=>Yt(m.pattern,d)),u=c?.label??c?.crumb;if(!c||!u)return;p===0&&c.group&&i.push({label:c.group});let f=u.startsWith(":")?Yt(c.pattern,d)?.[u.slice(1)]??u:u;i.push({label:f,to:d})});let s=i.at(-1);return s?[...i.slice(0,-1),{label:s.label}]:i}function ur(e){return le(e,"admin")?"/":le(e,"revisor")?"/propuestas":"/cuenta"}function Lb(e,o){if(!(!o||o.user!==void 0&&o.user!==e.user))return Vr(o.returnTo,e.role)?o.returnTo:void 0}function Vr(e,o,r=!0){for(let t of Ss){let n=Yt(t.pattern,e);if(n)return Cb(t,o,r)?{page:t.page,params:{...El(e),...n}}:void 0}}function Pb(){let e=ye();return a`<${ee} title="Página no encontrada">
    <${Pe} title="Esta dirección no corresponde a ninguna sección del panel.">
      <${Y} to=${ur(e?.user.role??"")}>Volver al inicio<//>
    <//>
  <//>`}var mx=6e4;function fx(e){return e instanceof ce&&(e.status===401||e.status===403)}function gx(e){let o=Lb(e,Se.get().signIn);return Se.set({signIn:null}),o||da(),o??ur(e.role)}function bx(){let e=Sl(),o=ye(),r=zd(),[t,n]=$(()=>!o&&hi()!==""),[i,s]=$(null),l=()=>{s(null),pa(hi()).then(()=>n(!1),S=>{if(!fx(S)){s(Le(S));return}S.status===401?Jt():ca(),n(!1)})},p=()=>{ca(),n(!1)};Q(()=>{t&&l()},[]),Q(()=>{Il(o?Ol:void 0)},[o]),Q(()=>{t||(!o&&e!=="/login"?Ie("/login",{replace:!0}):(o?.mustChange||o?.mustEnroll)&&e!=="/cuenta"?Ie("/cuenta",{replace:!0}):o&&e==="/login"&&Ie(gx(o.user),{replace:!0}))},[t,o,e]);let d=!!(o&&!o.mustChange&&!o.mustEnroll&&le(o.user.role,"admin")),c=I(d?"/status":null),u=!!(o&&!o.mustChange&&!o.mustEnroll&&!d&&le(o.user.role,"revisor")),f=I(u?"/verification/queue?clase=conocimiento&limit=1":null),m=I(u?"/proposals?estado=pendiente&limit=200":null),v=!!(o&&!o.mustChange&&!o.mustEnroll),b=I(v?"/me/avisos?no_leidos=true":null),g=()=>{v&&b.reload(),d&&c.reload(),u&&(f.reload(),m.reload())};Q(()=>{if(!v)return;let S=()=>{document.visibilityState==="visible"&&g()},N=setInterval(S,mx);return document.addEventListener("visibilitychange",S),()=>{clearInterval(N),document.removeEventListener("visibilitychange",S)}},[v,d,u,b.reload,c.reload,f.reload,m.reload]);let x=Re(e);Q(()=>{x.current!==e&&(x.current=e,g(),Zt(document,eo))},[e]);let[h,y]=$(()=>ii(dr()));Q(()=>jl(),[]);let C=S=>{si(S,{storage:dr(),root:document.documentElement,systemDark:Nl()}),y(S)},E=Re(null),k=async S=>{let N=o?.user.role??"",F=()=>(E.current??=M.get("/users").catch(()=>(E.current=null,[])),E.current),[oe,fe]=await Promise.all([M.get(fd(S)),bd(N)?F():Promise.resolve([])]);return gd(oe.results,fe,S)},K=a`<${_l} toasts=${r} onDismiss=${_i} />`;if(t&&i)return a`<main class="grid min-h-dvh [background:radial-gradient(36rem_28rem_at_46%_6%,_var(--brillo),_transparent_72%),_linear-gradient(165deg,_var(--menu-2),_var(--menu-1)_75%)] supports-[color:color-mix(in_lab,_red,_red)]:[background:radial-gradient(36rem_28rem_at_46%_6%,_color-mix(in_oklab,_var(--brillo)_30%,_transparent),_transparent_72%),_linear-gradient(165deg,_var(--menu-2),_var(--menu-1)_75%)] max-md:[grid-template-rows:auto_1fr] md:[grid-template-columns:minmax(0,_1.05fr)_minmax(0,_1fr)]">
      <div class="group/login-card grid gap-3.5 w-full max-w-78 p-0 rounded-xl border-linea/70 border-0 bg-transparent shadow-none group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
        <${L} ...${i} onRetry=${l} />
        <${_} variant="secondary" onClick=${p}>Ingresar con otro token<//>
      </div>
    </main>`;if(t)return a`<main class="group/center grid place-items-center min-h-dvh"><${G} label="Verificando la sesión" /></main>`;if(!o)return a`<${Vd} />${K}`;let D=o.user.role,O=Ho(o.user),T=Vr(e,D,O),H=T?.page??Pb,A=()=>{Qt()&&ca()};return a`<${Ld}
      groups=${Tb(D,O)}
      creates=${Ab(D,O)}
      crumbs=${Rb(e,D,O)}
      counts=${d?bi(c.data):u?xd(f.data,m.data,o.user.user):{}}
      current=${e}
      userName=${o.user.name}
      userId=${o.user.user}
      roleName=${fo(D)}
      notice=${Al(o,Date.now())}
      search=${{find:k,onGo:Ie,allPath:yd}}
      theme=${h}
      onTheme=${C}
      onSignOut=${A}
      onAccount=${()=>Ie("/cuenta")}
      unread=${e==="/avisos"?0:b.data?.no_leidos??0}
    >
      <${H} key=${e} params=${T?.params??{}} />
    <//>
    <${ql} />
    ${K}`}var Db=document.getElementById("app");Db&&(Dl(document),Ut(a`<${bx} />`,Db));
