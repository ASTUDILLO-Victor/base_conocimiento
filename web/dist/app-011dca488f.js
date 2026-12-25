var qe,ol,Yb,Uo,jn,Mt,rl,qt,tl,zn,Fn,Xb,Xr=Symbol.for("pv"),Nt={},jt=[],Jb=/^m(i|n|o|s|text|space)$/,Un=Array.isArray,Ft=jt.slice,Vo=Object.assign;function ir(e){e&&e.parentNode&&e.remove()}function Vn(e,o,r){var t,n,i,s={},l=arguments.length;for(i in o)i=="key"?t=o[i]:i=="ref"&&typeof e!="function"?n=o[i]:s[i]=o[i];return l>2&&(s.children=l>3?Ft.call(arguments,2):r),kr(e,s,t,n,null)}function Hn(e,o,r){var t,n,i,s=Vo({},e.props),l=arguments.length;for(i in o)i=="key"?t=o[i]:i=="ref"&&typeof e.type!="function"?n=o[i]:s[i]=o[i];return l>2&&(s.children=l>3?Ft.call(arguments,2):r),kr(e.type,s,t!==void 0?t:e.key,n!==void 0?n:e.ref,null)}function kr(e,o,r,t,n){var i={type:e,props:o,key:r,ref:t,__k:null,__:null,__b:0,__e:null,__c:null,constructor:Xr,__v:n||++ol,__i:-1,__u:0};return!n&&qe.vnode&&qe.vnode(i),i}function zt(e){return e.children}function Yr(e,o){this.props=e,this.context=o,this.__g=0}function sr(e,o){if(o!=null){for(var r;o<e.__k.length;o++)if((r=e.__k[o])&&r.__e)return r.__e;if(typeof e.type!="function"||e.props.__P)return null}return e.__&&sr(e.__,e.__i+1)}function Zs(e){(8&e.__g||(e.__g|=8,Uo.push(e),Mt++))&&jn==qe.debounceRendering||((jn=qe.debounceRendering)||queueMicrotask)(al)}function al(){try{for(var e,o,r,t,n,i,s,l=1;Uo.length;)if(qe.__k&&qe.__k(),Uo.length>l&&Uo.sort(rl),e=Uo.shift(),l=Uo.length,e&&8&e.__g&&(n=e.__P)&&(t=(o=e.__v).__e,i=[],s=[],(r=Vo({constructor:Xr},o)).__v=o.__v+1,qe.vnode&&qe.vnode(r),Gn(n,r,o,e.__n,n.namespaceURI,32&o.__u?[t]:null,i,t||sr(o),32&o.__u,s),r.__v=o.__v,r.__.__k[r.__i]=r,ll(i,r,s),o.__=o.__e=null,r.__e!=t))for(;(r=r.__)&&r.__c&&!r.props.__P;)r.__e=null,r.__k.some(function(d){return d&&(r.__e=d.__e)})}finally{(Mt=Uo.length)&&(jn||queueMicrotask)(al)}}function nl(e,o,r,t,n,i,s,l,d,p,c){var u,f,m,v,b,g,x,h=t.__k||jt;for(Un(o)||(o=[o]),d=Zb(r,o,h,d,g=o.length),u=0;u<g;u++)(m=r.__k[u])!=null&&(f=~m.__i&&h[m.__i]||Nt,m.__i=u,x=Gn(e,m,f,n,i,s,l,d,p,c),v=m.__e,(f.ref!=m.ref||8&f.__u)&&(f.ref&&Kn(f.ref,null,m,f),m.ref&&c.push(m.ref,m.__c||v,m)),b=b||v,!(4&m.__u)||m.__v&&d&&d==f.__e&&typeof m.type=="function"?typeof m.type=="function"&&x!==void 0?d=x:v&&(d=v.nextSibling):d=il(m,d,e,!f.__v),f.__&&(f.__=f.__e=null),m.__u&=-21);return r.__e=b,d}function Zb(e,o,r,t,n){var i,s,l,d,p,c,u,f,m,v=r.length,b=v,g=0,x=0,h=e.__k=Array(n);for(i=0;i<n;i++)(s=o[i])!=null&&typeof s!="boolean"&&typeof s!="function"?(typeof s!="object"||s.constructor===String?s=h[i]=kr(null,s):Un(s)?s=h[i]=kr(zt,{children:s}):s.constructor===Xr&&s.__b?s=h[i]=kr(s.type,s.props,s.key,s.ref,s.__v):h[i]=s,d=i+g,s.__=e,s.__b=e.__b+1,l=null,~(p=s.__i=e$(s,r,d,b))&&(b--,(l=r[p])&&(l.__u|=2)),l&&l.__v?(s.__u|=16,p==d-1?g--:p==d+1?g++:p!=d&&(p>d?g--:g++,x=1)):(~p||(n>v?g--:n<v&&g++),typeof s.type!="function"&&(s.__u|=4))):h[i]=null;if(x){for(c=[],u=[],i=0;i<n;i++)if((s=h[i])&&16&s.__u){for(g=0,f=c.length;g<f;)c[m=g+f>>1]<s.__i?g=m+1:f=m;c[g]=s.__i,u[i]=g+1}for(g=c.length;i--;)u[i]&&(u[i]==g?g--:h[i].__u|=4)}if(b)for(i=0;i<v;i++)!(l=r[i])||2&l.__u||(l.__e==t&&(t=sr(l)),Qn(l,l));return t}function il(e,o,r,t){var n,i,s,l,d;if(typeof e.type=="function"){if(e.props.__P)return o;if(n=e.__k)for(i=0;i<n.length;i++)(s=n[i])&&(s.__=e,o=il(s,o,r,!1));return o}for(o&&!o.parentNode&&(o=sr(e))&&!o.parentNode&&(o=null),l=e.__e,d=o;d&&d.nodeType==8;)d=d.nextSibling;for(l!=d&&(!t&&r.moveBefore&&l.parentNode?r.moveBefore(l,o):r.insertBefore(l,o||null)),o=l;(o=o&&o.nextSibling)&&o.nodeType==8&&!o.data.startsWith("$s"););return o}function Ut(e,o){return o=o||[],e!=null&&typeof e!="boolean"&&(Un(e)?e.some(function(r){Ut(r,o)}):o.push(e)),o}function e$(e,o,r,t){var n,i=e.key,s=e.type,l=o[r],d=l&&!(2&l.__u);if(l===null&&i==null||d&&i==l.key&&s==l.type)return r;if(t>(d?1:0)){for(n=r-1;n>=0;n--)if((l=o[n])&&!(2&l.__u)&&i==l.key&&s==l.type)return n;for(n=r+1;n<o.length;n++)if((l=o[n])&&!(2&l.__u)&&i==l.key&&s==l.type)return n}return-1}function el(e,o,r){r==null&&(r=""),o[0]=="-"?e.setProperty(o,r):e[o]=r}function Bt(e,o,r,t,n){var i,s;if(o=="style")if(typeof r=="string")e.style.cssText=r;else{if(typeof t=="string"&&(e.style.cssText=t=""),t)for(o in t)r&&o in r||el(e.style,o);if(r)for(o in r)t&&r[o]===t[o]||el(e.style,o,r[o])}else if(o[0]=="o"&&o[1]=="n")typeof r!="function"&&(r=null),(e.__e||(e.__e={}))[o]=r,r&&typeof t=="function"||(s=Fn[o]||(Fn[o]=o$(o)),(e.__a||(e.__a={}))[o]=zn,i=o!=(o=o.replace(tl,"$1")),(o=o.slice(2))[0]<"a"&&(o=o.toLowerCase()),r?e.addEventListener(o,s,i):e.removeEventListener(o,s,i));else{if(n=="http://www.w3.org/2000/svg")o=o.replace(/xlink(H|:h)/,"h").replace(/sName$/,"s");else if(o!="width"&&o!="height"&&o!="href"&&o!="list"&&o!="form"&&o!="tabIndex"&&o!="download"&&o!="rowSpan"&&o!="colSpan"&&o!="role"&&o!="popover"&&o in e)try{return void(e[o]=r??"")}catch{}if(typeof r=="function")return;r==null||r===!1&&o[4]!="-"?e.removeAttribute(o):e.setAttribute(o,o=="popover"&&r==1?"":r)}}function o$(e){return function(o){var r=this.__e;if(r){if(r=r[e],o[qt]==null)o[qt]=zn++;else if(o[qt]<this.__a[e])return;return r(qe.event?qe.event(o):o)}}}function Gn(e,o,r,t,n,i,s,l,d,p){var c,u,f,m,v,b,g,x,h,y,C,k,w,K,I,q,T,G,A=o.type;if(o.constructor!==Xr)return null;128&r.__u&&(d=32&r.__u,c=r.__c.__z)&&(o.__u|=d,u=i=[],c.nodeType==8?l=Ot(c,i):i.push(c),l=i[0]||l),(c=qe.__b)&&c(o);e:if(typeof A=="function"){f=s.length;try{if(x=o.props,h=(c=A.prototype)&&c.render,y=(c=A.contextType)&&t[c.__c],C=c?y?y.props.value:c.__:t,(m=r.__c)?(o.__c=m,2&m.__g&&(m.__g|=1)):(h?o.__c=m=new A(x,C):(o.__c=m=new Yr(x,C),m.constructor=A,m.render=t$),y&&y.sub(m),m.state||(m.state={}),m.__n=t,m.__g|=8,m.__h=[],m.__k=[]),h&&(m.__s||(m.__s=m.state),A.getDerivedStateFromProps&&(m.__s==m.state&&(m.__s=Vo({},m.__s)),Vo(m.__s,A.getDerivedStateFromProps(x,m.__s)))),v=m.props,b=m.state,m.__v=o,r.__c){if(x!==v&&h&&!A.getDerivedStateFromProps&&m.componentWillReceiveProps&&m.componentWillReceiveProps(x,C),o.__v==r.__v&&!(8&m.__g)||!(4&m.__g)&&m.shouldComponentUpdate&&m.shouldComponentUpdate(x,m.__s,C)===!1){o.__v!=r.__v&&(m.props=x,m.state=m.__s,m.__g&=-9),o.__e=r.__e,o.__k=r.__k,o.__k.some(function(S){S&&(S.__=o)}),jt.push.apply(m.__h,m.__k),m.__k=[],m.__h.length&&s.push(m),l=sr(r);break e}m.componentWillUpdate&&m.componentWillUpdate(x,m.__s,C),h&&m.componentDidUpdate&&m.__h.push(function(){m.componentDidUpdate(v,b,g)})}else h&&!A.getDerivedStateFromProps&&m.componentWillMount&&m.componentWillMount(),h&&m.componentDidMount&&m.__h.push(m.componentDidMount);m.context=C,m.props=x,m.__P=e,m.__g&=-5,k=qe.__r,w=h?1:25;do m.__g&=-9,k&&k(o),c=m.render(m.props,m.state=m.__s,m.context);while(8&m.__g&&--w);h&&(jt.push.apply(m.__h,m.__k),m.__k=[]),m.state=m.__s,m.getChildContext&&(t=Vo({},t,m.getChildContext())),h&&r.__c&&m.getSnapshotBeforeUpdate&&(g=m.getSnapshotBeforeUpdate(v,b)),K=c&&c.type===zt&&c.key==null?c.props.children:c,x.__P&&(c=l,n=(e=x.__P).namespaceURI,d=i=null,r.props&&r.props.__P!=e&&(r.__k.some(function(S){S&&Qn(S,S)}),r.__k=null),l=r.__k&&sr(r,0)),l=nl(e,K,o,r,t,n,i,s,l,d,p),x.__P&&(o.__e=null,l=c),o.__u&=-161,u&&u.some(ir),m.__h.length&&s.push(m),1&m.__g&&(m.__g&=-4)}catch(S){if(s.length=f,o.__v=null,d||i)if(S&&S.then){if(o.__u|=128|d,i){for(~(T=i.indexOf(l||void 0))||(T=i.length);(G=i[T-1])&&G.nodeType==8;)T--;for(;T<i.length;T++)if(G=i[T])if(i[T]=null,I){if(G==q)break}else{if(G.nodeType!=8)break;G.data.startsWith("$s")&&(q=Ot(I=G))}}if(!I){for(;l&&l.nodeType==8&&l.nextSibling;)l=l.nextSibling;I=l}(c=Ot(I=o.__c.__z||(o.__c.__z=I)))?(o.__e=I,l=c):o.__e=l,l=l&&l.nextSibling}else i&&i.some(ir);else o.__e=r.__e;o.__k||(o.__k=r.__k||[]),o.__k.some(function(N){N&&(N.__=o)}),S&&S.then||sl(o),(c=r.__c)&&c.__v!=o&&((o.__c=c).__v=o),qe.__e(S,o,r)}}else l=o.__e=r$(r.__e,o,r,t,n,i,s,d,p,e);return(c=qe.diffed)&&c(o),l}function Ot(e,o){if(e&&e.nodeType==8&&e.data.startsWith("$s"))for(var r=1;e=e.nextSibling;){if(e.nodeType==8){if(e.data.startsWith("$s"))r++;else if(e.data.startsWith("/$s")&&!--r)return e}o&&o.push(e)}}function sl(e){e&&(e.__c&&(e.__c.__g|=4),e.__k&&e.__k.some(sl))}function ll(e,o,r){for(var t=0;t<r.length;)Kn(r[t++],r[t++],r[t++]);qe.__c&&qe.__c(o,e),e.some(function(n){try{e=n.__h,n.__h=[],e.some(function(i){i.call(n)})}catch(i){qe.__e(i,n.__v)}})}function r$(e,o,r,t,n,i,s,l,d,p){var c,u,f,m,v,b,g,x,h=r.props||Nt,y=o.props,C=o.type;if(C=="svg"?n="http://www.w3.org/2000/svg":C=="math"?n="http://www.w3.org/1998/Math/MathML":n||(n="http://www.w3.org/1999/xhtml"),i){for(c=0;c<i.length;c++)if((v=i[c])&&(C?v.localName==C:v.nodeType==3)){e=v,i[c]=null;break}}if(!e){if(x=p.ownerDocument||document,!C)return x.createTextNode(y);e=x.createElementNS(n,C,y.is?y:p),l&&(qe.__m&&qe.__m(o,i),l=!1),i=null}if(C){if(p=C=="template"&&e.content||e,i=C=="textarea"&&y.defaultValue!=null?null:i&&Ft.call(p.childNodes),!l&&i)for(h={},c=0;c<e.attributes.length;c++)h[(v=e.attributes[c]).name]=v.value;for(c in h)v=h[c],c=="dangerouslySetInnerHTML"?f=v:c=="children"||c in y||c=="value"&&"defaultValue"in y||c=="checked"&&"defaultChecked"in y||Bt(e,c,null,v,n);for(c in y)v=y[c],c=="children"?m=v:c=="dangerouslySetInnerHTML"?u=v:c=="value"?b=v:c=="checked"?g=v:l&&typeof v!="function"||h[c]===v||Bt(e,c,v,h[c],n);u?(l||f&&(u.__html==f.__html||u.__html==e.innerHTML)||(e.innerHTML=u.__html),o.__k=[]):(f&&(e.textContent=""),(C=="foreignObject"||n=="http://www.w3.org/1998/Math/MathML"&&Jb.test(C))&&(n="http://www.w3.org/1999/xhtml"),nl(p,m,o,r,t,n,i,s,i?i[0]:r.__k&&sr(r,0),l,d),i&&i.some(ir)),l&&C!="textarea"||(c="value",C=="progress"&&b==null?e.removeAttribute(c):b==null||b===e[c]&&(C!="progress"||b)||Bt(e,c,b,h[c],n),c="checked",g!=null&&g!=e[c]&&Bt(e,c,g,h[c],n))}else h===y||l&&e.data==y||(e.data=y);return e}function Kn(e,o,r,t){try{typeof e=="function"?o?o.__x=e(o)||1:t&&(t=t.__c||t.__e)&&(o=t.__x)&&(t.__x=null,typeof o=="function"?o():e(null)):e.current=o}catch(n){qe.__e(n,r)}}function Qn(e,o,r){var t,n,i,s;if(qe.unmount&&qe.unmount(e),!(t=e.ref)||t.current&&t.current!=e.__e||Kn(t,null,o,e),t=e.__c){if(t.componentWillUnmount)try{t.componentWillUnmount()}catch(l){qe.__e(l,o)}t.__P=t.__n=null}if(t=e.__k)for(s=0;s<t.length;s++)t[s]&&Qn(t[s],o,typeof e.type!="function"||r&&!e.props.__P);r||((t=e.__c)&&(t=t.__z)&&(n=Ot(t,i=[]))&&(t==e.__e&&i.some(ir),ir(n),ir(t)),ir(e.__e)),e.__e=e.__c=e.__=null}function t$(e,o,r){return this.constructor(e,r)}function Vt(e,o){var r,t,n,i;qe.__&&qe.__(e,o),o.nodeType==9&&(o=o.documentElement),t=(r=e&&32&e.__u)?null:o.__k,o.__k=kr(zt,{children:[e]}),n=[],i=[],Gn(o,o.__k,t||Nt,Nt,o.namespaceURI,t?null:o.firstChild?Ft.call(o.childNodes):null,n,t?t.__e:o.firstChild,r,i),ll(n,o.__k,i),o.__k.props.children=null}qe={__e:function(e,o,r,t){for(var n,i,s;o=o.__;)if((n=o.__c)&&(o=n.__v)&&!(1&n.__g)){n.__g|=4;try{if((s=(i=n.constructor)&&i.getDerivedStateFromError)&&n.setState(i.getDerivedStateFromError(e)),n.componentDidCatch&&(n.componentDidCatch(e,t||{}),s=1),s&&8&n.__g)return void(n.__g|=2)}catch(l){e=l}}throw Mt=0,e}},ol=0,Yb=function(e){return e!=null&&e.constructor===Xr},Yr.prototype.setState=function(e,o){var r=this.__s;r&&r!=this.state||(r=this.__s=Vo({},this.state)),typeof e=="function"&&(e=e(Vo({},r),this.props)),e&&(Vo(r,e),this.__v&&(o&&this.__k.push(o),Zs(this)))},Yr.prototype.forceUpdate=function(e){this.__v&&(this.__g|=4,e&&this.__h.push(e),Zs(this))},Yr.prototype.render=zt,Uo=[],Mt=0,rl=function(e,o){return e.__v.__b-o.__v.__b},qt=Symbol(),tl=/(PointerCapture)$|Capture$/i,zn=0,Fn={},Xb=0;var pl=function(e,o,r,t){var n;o[0]=0;for(var i=1;i<o.length;i++){var s=o[i++],l=o[i]?(o[0]|=s?1:2,r[o[i++]]):o[++i];s===3?t[0]=l:s===4?t[1]=Object.assign(t[1]||{},l):s===5?(t[1]=t[1]||{})[o[++i]]=l:s===6?t[1][o[++i]]+=l+"":s?(n=e.apply(l,pl(e,l,r,["",null])),t.push(n),l[0]?o[0]|=2:(o[i-2]=0,o[i]=n)):t.push(l)}return t},dl=new Map;function cl(e){var o=dl.get(this);return o||(o=new Map,dl.set(this,o)),(o=pl(this,o.get(e)||(o.set(e,o=(function(r){for(var t,n,i=1,s="",l="",d=[0],p=function(f){i===1&&(f||(s=s.replace(/^\s*\n\s*|\s*\n\s*$/g,"")))?d.push(0,f,s):i===3&&(f||s)?(d.push(3,f,s),i=2):i===2&&s==="..."&&f?d.push(4,f,0):i===2&&s&&!f?d.push(5,0,!0,s):i>=5&&((s||!f&&i===5)&&(d.push(i,0,s,n),i=6),f&&(d.push(i,f,0,n),i=6)),s=""},c=0;c<r.length;c++){c&&(i===1&&p(),p(c));for(var u=0;u<r[c].length;u++)t=r[c][u],i===1?t==="<"?(p(),d=[d],i=3):s+=t:i===4?s==="--"&&t===">"?(i=1,s=""):s=t+s[0]:l?t===l?l="":s+=t:t==='"'||t==="'"?l=t:t===">"?(p(),i=1):i&&(t==="="?(i=5,n=s,s=""):t==="/"&&(i<5||r[c][u+1]===">")?(p(),i===3&&(d=d[0]),i=d,(d=d[0]).push(2,0,i),i=0):t===" "||t==="	"||t===`
`||t==="\r"?(p(),i=2):s+=t),i===3&&s==="!--"&&(i=4,d=d[0])}return p(),d})(e)),o),arguments,[])).length>1?o:o[0]}var a=cl.bind(Vn);var hl,Eo,ul,Wn=Object.is,Zr=0,_l=[],Ht=[],to=qe,ml=to.__r,fl=to.diffed,gl=to.__c,bl=to.unmount;function Xn(e){var o=hl++;to.__h&&to.__h(Eo,o,Zr||e),Zr=0;var r=Eo.__H||(Eo.__H={__:[],__h:[]});return r.__[o]||(r.__[o]={})}function $(e){return Zr=1,yl(kl,e)}function yl(e,o,r){var t,n=Xn(2);return n.t=e,n.__c||(n.__=[r?r(o):kl(void 0,o),function(i){var s=(n.__N||n.__)[0],l=n.t(s,i);Wn(s,l)||(n.__N=[l,n.__[1]],n.__c.setState({}))}],n.__c=Eo,Eo.__f||(Eo.__f=!0,Eo.shouldComponentUpdate=(t=Eo.shouldComponentUpdate,function(i,s,l){var d=this.__H;if(!d)return!0;var p=!1,c=this.props!=i;if(d.__.some(function(f){f.__N&&(p=!0,Wn(f.__[0],f.__N[0])||(c=!0))}),t){var u=t.call(this,i,s,l);return p?u||c:u}return!p||c}))),n.__}function Y(e,o){var r=Xn(3);!to.__s&&wl(r.__H,o)&&(r.__P=!0,r.__=e,r.u=o,Eo.__H.__h.push(r))}function Re(e){return Zr=5,Jn(function(){return{current:e}},[])}function Jn(e,o){var r=Xn(7);return wl(r.__H,o)&&(r.__=e(),r.__H=o),r.__}function et(e,o){return Zr=8,Jn(function(){return e},o)}function xl(e){for(var o,r=[],t=function(){try{Jr(o)}catch(n){e?to.__e(n,{__:(o=o.__P)&&o.__v}):(o.__c=function(){throw n},r.push(o))}};o=Ht.shift();)t();Ht=r}function a$(){var e;do for(xl(1);e=_l.shift();){var o=e.__H;if(e.__P&&o)try{o.__h.some(Jr),o.__h.some(Yn),o.__h=[]}catch(r){o.__h=[],to.__e(r,e.__v)}}while(Ht.length)}to.__k=xl,to.__r=function(e){ml&&ml(e);var o=e.__c,r=o.__H;r&&(Eo==o?o.__h=[]:(r.__h.some(Jr),r.__h.some(Yn)),r.__h=[],r.__.some(function(t){t.__N&&(t.__=t.__N),t.u=t.__N=void 0})),Eo=o,hl=0},to.diffed=function(e){fl&&fl(e);var o=e.__c;o&&o.__H&&(o.__H.__h.length&&vl(_l.push(o)),o.__H.__.some(function(r){r.u&&(r.__H=r.u)})),Eo=null},to.__c=function(e,o){o.some(function(r){try{r.__h.some(Jr),r.__h=r.__h.filter(function(t){return!t.__||Yn(t)})}catch(t){r.__h=[function(){throw t}]}}),gl&&gl(e,o)},to.unmount=function(e){bl&&bl(e);var o,r,t=e.__c;t&&t.__H&&(t.__H.__.some(function(n){try{if(n.__P&&n.__c){if(r===void 0){for(r=e.__;r&&(!r.__c||!r.__c.__P);)r=r.__;r=r&&r.__c}n.__P=r,vl(Ht.push(n))}else Jr(n)}catch(i){o=i}}),t.__H=void 0,o&&to.__e(o,t.__v))};var $l=typeof requestAnimationFrame=="function";function n$(e){var o=function(){clearTimeout(r),$l&&cancelAnimationFrame(t),setTimeout(e)},r=setTimeout(o,35),t=$l&&requestAnimationFrame(o)}function vl(e){e!=1&&ul==to.requestAnimationFrame||((ul=to.requestAnimationFrame)||n$)(a$)}function Jr(e){var o=e.__c;typeof o=="function"&&(e.__c=void 0,o())}function Yn(e){e.__c=e.__()}function wl(e,o){return!e||e.length!=o.length||o.some(function(r,t){return!Wn(r,e[t])})}function kl(e,o){return typeof o=="function"?o(e):o}var i$={primary:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-transparent bg-accion font-semibold whitespace-nowrap no-underline text-accion-texto transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:bg-sol group-[&]/page-header-portada:hover:bg-marfil! [&:hover:not(:disabled)]:bg-accion-2 group-[&]/page-header-portada:text-marca-tinta group-[&]/page-header-portada:hover:text-marca-tinta! [&:hover:not(:disabled)]:text-accion-texto active:[scale:0.98] disabled:cursor-not-allowed disabled:border-control/45 disabled:bg-hundido disabled:text-suave [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60",secondary:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-control/45 bg-superficie font-semibold whitespace-nowrap no-underline text-tinta transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:[border-color:color-mix(in_srgb,_#fff_35%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[border-color:color-mix(in_oklab,_var(--color-white)_35%,_transparent)] [&:hover:not(:disabled)]:border-control [&:hover:not(:disabled)]:bg-hundido group-[&]/page-header-portada:text-white group-[&]/page-header-portada:hover:text-white! [&:hover:not(:disabled)]:text-tinta active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 group-[&]/page-header-portada:[background-color:color-mix(in_srgb,_#fff_12%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_12%,_transparent)] group-[&]/page-header-portada:hover:[background-color:color-mix(in_srgb,_#fff_22%,_transparent)]! group-[&]/page-header-portada:hover:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_22%,_transparent)]!",danger:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-error/45 bg-superficie font-semibold whitespace-nowrap no-underline text-error transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 [&:hover:not(:disabled)]:border-error in-[dialog]:border-transparent [&:hover:not(:disabled)]:bg-error-tenue in-[dialog]:bg-error in-[dialog]:[&:hover:not(:disabled)]:bg-error in-[dialog]:text-accion-texto active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 in-[dialog]:[&:hover:not(:disabled)]:[--tw-brightness:brightness(92%)] in-[dialog]:[&:hover:not(:disabled)]:[filter:var(--tw-blur,)_var(--tw-brightness,)_var(--tw-contrast,)_var(--tw-grayscale,)_var(--tw-hue-rotate,)_var(--tw-invert,)_var(--tw-saturate,)_var(--tw-sepia,)_var(--tw-drop-shadow,)]",ghost:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-transparent bg-transparent font-semibold whitespace-nowrap no-underline text-accion transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/shell-user:flex-1 group-[&]/shell-user:min-h-7 group-[&]/login-card:mt-1 group-[&]/shell-user:px-2 group-[&]/table:in-[td]:px-1.5 group-[&]/shell-user:hover:bg-nav-pasa [&:hover:not(:disabled)]:bg-accion-tenue group-[&]/shell-user:text-nota group-[&]/shell-user:text-nav-texto group-[&]/shell-user:hover:text-nav-fuerte active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60"},s$={primary:"inline-flex items-center justify-center gap-1.5 min-h-7 py-1 px-2.5 border rounded-lg border-transparent bg-accion font-semibold whitespace-nowrap no-underline text-nota text-accion-texto transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:bg-sol group-[&]/page-header-portada:hover:bg-marfil! [&:hover:not(:disabled)]:bg-accion-2 group-[&]/page-header-portada:text-marca-tinta group-[&]/page-header-portada:hover:text-marca-tinta! [&:hover:not(:disabled)]:text-accion-texto active:[scale:0.98] disabled:cursor-not-allowed disabled:border-control/45 disabled:bg-hundido disabled:text-suave [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60",secondary:"inline-flex items-center justify-center gap-1.5 min-h-7 py-1 px-2.5 border rounded-lg border-control/45 bg-superficie font-semibold whitespace-nowrap no-underline text-nota text-tinta transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:[border-color:color-mix(in_srgb,_#fff_35%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[border-color:color-mix(in_oklab,_var(--color-white)_35%,_transparent)] [&:hover:not(:disabled)]:border-control [&:hover:not(:disabled)]:bg-hundido group-[&]/page-header-portada:text-white group-[&]/page-header-portada:hover:text-white! [&:hover:not(:disabled)]:text-tinta active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 group-[&]/page-header-portada:[background-color:color-mix(in_srgb,_#fff_12%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_12%,_transparent)] group-[&]/page-header-portada:hover:[background-color:color-mix(in_srgb,_#fff_22%,_transparent)]! group-[&]/page-header-portada:hover:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_22%,_transparent)]!",danger:"inline-flex items-center justify-center gap-1.5 min-h-7 py-1 px-2.5 border rounded-lg border-error/45 bg-superficie font-semibold whitespace-nowrap no-underline text-nota text-error transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 [&:hover:not(:disabled)]:border-error in-[dialog]:border-transparent [&:hover:not(:disabled)]:bg-error-tenue in-[dialog]:bg-error in-[dialog]:[&:hover:not(:disabled)]:bg-error in-[dialog]:text-accion-texto active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 in-[dialog]:[&:hover:not(:disabled)]:[--tw-brightness:brightness(92%)] in-[dialog]:[&:hover:not(:disabled)]:[filter:var(--tw-blur,)_var(--tw-brightness,)_var(--tw-contrast,)_var(--tw-grayscale,)_var(--tw-hue-rotate,)_var(--tw-invert,)_var(--tw-saturate,)_var(--tw-sepia,)_var(--tw-drop-shadow,)]",ghost:"inline-flex items-center justify-center gap-1.5 min-h-7 py-1 px-2.5 border rounded-lg border-transparent bg-transparent font-semibold whitespace-nowrap no-underline text-nota text-accion transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/shell-user:flex-1 group-[&]/shell-user:min-h-7 group-[&]/login-card:mt-1 group-[&]/shell-user:px-2 group-[&]/table:in-[td]:px-1.5 group-[&]/shell-user:hover:bg-nav-pasa [&:hover:not(:disabled)]:bg-accion-tenue group-[&]/shell-user:text-nota group-[&]/shell-user:text-nav-texto group-[&]/shell-user:hover:text-nav-fuerte active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60"};function _({children:e,type:o="button",variant:r="primary",size:t="md",disabled:n=!1,busy:i=!1,onClick:s}){let l=d=>d.preventDefault();return a`<button
    type=${o}
    class=${(t==="sm"?s$:i$)[r]}
    disabled=${n}
    aria-disabled=${i?"true":void 0}
    aria-busy=${i?"true":void 0}
    onClick=${i?l:s}
  >
    ${i?a`<span class="inline-block max-w-2xl w-3.5 h-3.5 border-2 rounded-full border-current border-r-transparent [background:none] [background-repeat:no-repeat] [background-image:none] animate-[gira_0.7s_linear_infinite] group-[&]/center:w-72" aria-hidden="true"></span>`:null}${e}
  </button>`}function U({small:e=!1,label:o="Cargando"}){return a`<span class=${e?"inline-block max-w-2xl w-3.5 h-3.5 border-2 rounded-full border-current border-r-transparent [background:none] [background-repeat:no-repeat] [background-image:none] animate-[gira_0.7s_linear_infinite] group-[&]/center:w-72":"block h-28 w-full max-w-2xl rounded-lg [background:linear-gradient(var(--linea)_0_0)_0_0_/_38%_14px,_linear-gradient(var(--linea)_0_0)_0_34px_/_100%_12px,_linear-gradient(var(--linea)_0_0)_0_60px_/_92%_12px,_linear-gradient(var(--linea)_0_0)_0_86px_/_74%_12px] animate-[brillo_1.3s_ease-in-out_infinite] [background-repeat:no-repeat] group-[&]/center:w-72"} role="status"><span class="sr-only">${o}</span></span>`}function R({title:e,detail:o,problems:r,requestId:t,onRetry:n,action:i}){return a`<div class="group/banner-error px-3.5 py-2.5 rounded-lg bg-error-tenue" role="alert">
    <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">${e}</p>
    ${o?a`<p class="mt-0.5 text-nota">${o}</p>`:null}
    ${r?.length?a`<ul class="mt-0.5 pl-5 list-disc text-nota">${r.map(s=>a`<li key=${s}>${s}</li>`)}</ul>`:null}
    ${t?a`<p class="mt-0.5 text-nota">Referencia: <code>${t}</code></p>`:null}
    ${n||i?a`<div class="flex gap-2 mt-2.5">
            ${i?a`<${_} variant="secondary" onClick=${i.onClick}>${i.label}<//>`:null}
            ${n?a`<${_} variant="secondary" onClick=${n}>Reintentar<//>`:null}
          </div>`:null}
  </div>`}function El({toasts:e,onDismiss:o}){return a`<div class="fixed right-4 bottom-13 z-50 grid gap-2 [width:min(21rem,_calc(100vw_-_2rem))] print:hidden!" aria-live="polite">
    ${e.map(r=>a`<div key=${r.id} class=${r.kind==="error","flex items-start gap-2.5 px-3.5 py-2.5 border rounded-lg border-linea bg-superficie shadow-alta animate-entra [&::before]:[content:var(--texto-visto)] [&::before]:grid [&::before]:place-items-center [&::before]:w-5 [&::before]:h-5 [&::before]:rounded-full [&::before]:bg-ok-tenue [&::before]:text-nota [&::before]:font-bold [&::before]:text-ok [&::before]:shrink-0"} role=${r.kind==="error"?"alert":"status"}>
        <div class="flex-1 min-w-0">
          <p class="font-semibold">${r.title}</p>
          ${r.detail?a`<p class="wrap-anywhere text-nota text-suave">${r.detail}</p>`:null}
          ${r.reference?a`<p class="wrap-anywhere text-nota text-suave">Referencia: <code>${r.reference}</code></p>`:null}
        </div>
        <button type="button" class="border-0 bg-transparent text-lg leading-4 text-tenue hover:text-tinta" aria-label="Cerrar aviso" onClick=${()=>o(r.id)}>×</button>
      </div>`)}
  </div>`}var Zn={INVALID_ARGUMENT:"Los datos no son válidos",NOT_FOUND:"No existe",FORBIDDEN:"Operación no permitida",AMBIGUOUS_ID:"El ID está repetido en dos archivos",VERSION_CONFLICT:"La entrada cambió desde que se abrió",POSSIBLE_DUPLICATE:"Ya existe algo muy parecido",WRONG_PROJECT:"El repositorio es de otro proyecto",VALIDATION_FAILED:"No cumple las reglas del vault",SECRET_DETECTED:"El contenido parece incluir un secreto",SENSITIVE_CHANGE:"El cambio necesita una propuesta",TOO_LARGE:"Supera el tamaño permitido",WRITE_FAILED:"No se pudo guardar el cambio",VAULT_NOT_INITIALIZED:"El vault no está inicializado",RATE_LIMITED:"Demasiadas solicitudes; espere un minuto",INVALID_CREDENTIALS:"Usuario o contraseña incorrectos",ACCOUNT_LOCKED:"Demasiados intentos fallidos",PASSWORD_CHANGE_REQUIRED:"Cambie la contraseña temporal para seguir",TOTP_REQUIRED:"Falta el código de verificación",SECOND_FACTOR_REQUIRED:"Configure el segundo factor para seguir",SECOND_FACTOR_ON_SERVER:"Active el segundo factor desde el propio servidor",CONFIRMATION_REQUIRED:"Confirme con el código de su segundo factor para seguir",INCOMPLETE_SAMPLE:"Abra todas las entradas de la muestra antes de aceptar el grupo",OWN_ENTRY:"Quien la escribió o la editó por última vez no la verifica",NO_PUBLIC_URL:"Falta la dirección del servidor",TOO_MANY_REPORTS:"Demasiados reportes en una hora",EVIDENCE_NOT_FOUND:"Sus commits no están en la rama: devuélvala a su autor",LOCKS_OUT_SESSION:"Con ese cambio usted quedaría afuera del panel",NO_BACKUP_KEY:"Falta la clave del respaldo",BACKUP_RUNNING:"Ya hay un respaldo o una prueba en curso",LAST_ADMIN:"Es el último administrador de todos los proyectos",NOT_EMPTY:"Todavía tiene contenido: archívelo",BUSY:"El servidor está ocupado; intente de nuevo en unos segundos",DATABASE_UNAVAILABLE:"La base de cuentas no está disponible",NOT_CONFIGURED:"Falta configurarlo en el servidor",GRAPH_SHRUNK:"El grafo nuevo tiene muchos menos nodos que el actual",BUILDER_OFF:"El constructor está apagado",BUILDER_ERROR:"El constructor no pudo responder",UNAUTHORIZED:"La sesión no es válida o venció",NETWORK:"No se pudo conectar con el servidor",ABORTED:"Se canceló el envío",INTERNAL:"Error interno del servidor"},ce=class extends Error{constructor(o,r,t,n,i,s){super(t),this.status=o,this.code=r,this.details=n,this.requestId=i,this.suggestion=s}};function Gt(e,o){let t=(e instanceof ce?e.details:void 0)?.[o];return Array.isArray(t)?t:[]}function l$(e){return typeof e=="string"?e:typeof e?.field=="string"&&typeof e.message=="string"?`${e.field}: ${e.message}`:void 0}function d$(e){return e.code==="INVALID_CREDENTIALS"&&e.details?.factor==="totp"}function Le(e){if(e instanceof ce){let o=d$(e)?"Código de verificación incorrecto":Zn[e.code]??Zn.INTERNAL,r=[...Gt(e,"problemas"),...Gt(e,"hallazgos"),...Gt(e,"motivos")].map(l$).filter(t=>t!==void 0);return{title:o,...e.message&&e.message!==o?{detail:e.message}:{},...e.requestId?{requestId:e.requestId}:{},...r.length?{problems:r}:{}}}return{title:Zn.INTERNAL,detail:e instanceof Error?e.message:String(e)}}function Kt(e){let o=e instanceof ce?e.details:void 0;return(Array.isArray(o?.similar)?o.similar:[]).filter(t=>typeof t?.id=="string").map(t=>({id:String(t.id),titulo:String(t.titulo??""),...typeof t.proyecto=="string"?{proyecto:t.proyecto}:{},...typeof t.estado=="string"?{estado:t.estado}:{},...Array.isArray(t.motivos)?{motivos:t.motivos.filter(n=>typeof n=="string")}:{}}))}function Sl(e){let o={};for(let r of Gt(e,"problemas"))typeof r?.campo=="string"&&typeof r.mensaje=="string"&&!o[r.campo]&&(o[r.campo]=r.mensaje);return o}var Qt={lector:0,contribuidor:1,revisor:2,admin:3};function le(e,o){let r=Qt[e];return r!==void 0&&r>=Qt[o]}function Ho(e){return!!(e&&le(e.role,"admin")&&e.projects?.includes("*"))}var ti="/login",lr=ti,Io=0,ei=null,oi=new Set;function ot(){return typeof history>"u"?void 0:history}function ri(){return typeof location>"u"?"":`${location.pathname}${location.search}`}function Cl(e){let o=e?.kb;return typeof o=="string"&&o.startsWith("/")?o:void 0}function Tl(e){let o=e?.step;return Number.isInteger(o)?o:void 0}function ai(){ot()?.replaceState({kb:lr,step:Io},"",ri())}function p$(){let e=ot()?.state;lr=Cl(e)??ti,Io=Tl(e)??0,ai()}p$();function lo(){return lr}function Al(e){lr=e;for(let o of oi)o(e)}function Ie(e,o={}){e!==lr&&Yt()&&(o.replace?ot()?.replaceState({kb:e,step:Io},"",ri()):ot()?.pushState({kb:e,step:++Io},"",ri()),Al(e))}function No(e,o){lo()===e&&Ie(o)}var Ve="./";function Ye(e){return o=>{o.defaultPrevented||o.button!==0||o.metaKey||o.ctrlKey||o.shiftKey||o.altKey||(o.preventDefault(),Ie(e))}}function Lo(e,o){let r=new URLSearchParams;for(let[n,i]of Object.entries(o))i&&r.set(n,i);let t=r.toString();return t?`${e}?${t}`:e}function Wt(e,o){lr=Lo(e,o),ai()}function Rl(e){let o=e.indexOf("?");return o<0?{}:Object.fromEntries(new URLSearchParams(e.slice(o+1)))}function yo(e){ei=e}function Yt(){return ei===null||ei()}function c$(e){let o=r=>{let t=Cl(r.state)??ti,n=Tl(r.state);if(t===lr){Io=n??Io;return}if(!Yt()){n!==void 0&&n!==Io?ot()?.go(Io-n):ai();return}Io=n??Io,Al(t)};return oi.add(e),addEventListener("popstate",o),()=>{oi.delete(e),removeEventListener("popstate",o)}}function Ll(){let[e,o]=$(lo);return Y(()=>c$(o),[]),e}function Xt(e,o){let r=e.split("/").filter(Boolean),t=o.split("?")[0]?.split("/").filter(Boolean)??[];if(r.length!==t.length)return;let n={};for(let[i,s]of r.entries()){let l=t[i]??"";if(s.startsWith(":"))n[s.slice(1)]=l;else if(s!==l)return}return n}function Jt(e){let o=e,r=new Set;return{get:()=>o,set(t){o={...o,...typeof t=="function"?t(o):t};for(let n of r)n()},subscribe(t){return r.add(t),()=>{r.delete(t)}}}}function go(e,o){let[,r]=$(0);return Y(()=>e.subscribe(()=>r(t=>t+1)),[e]),o(e.get())}var Se=Jt({session:null,signIn:null,toasts:[],confirmation:null}),Go="kb.panel.token";var u$=14,m$=864e5;function Zt(){let e=Se.get().session?.user.user;try{sessionStorage.removeItem(Go)}catch{}yo(null),Se.set({session:null,signIn:{reason:"expired",returnTo:lo(),user:e}}),Ie("/login",{replace:!0})}var f$="kbp_";function So(e){return!!e?.token.startsWith(f$)}function Pl(){let e=Se.get().session;e&&!e.mustChange&&Se.set({session:{...e,mustChange:!0}}),Ie("/cuenta",{replace:!0})}function Dl(){let e=Se.get().session;e&&!e.mustEnroll&&Se.set({session:{...e,mustEnroll:!0}}),Ie("/cuenta",{replace:!0})}function g$(e,o){if(!e)return;let r=Math.floor((Date.parse(e)-o)/m$);if(!(r>u$))return`Su token vence ${r<=0?"hoy":`en ${r} día(s)`}`}function Il(e,o){if(!e||So(e))return;let r=g$(e.user.expires,o);if(r)return le(e.user.role,"admin")?{text:`${r}.`,action:{to:`/usuarios/${e.user.user}`,label:"Renovar el token"}}:{text:`${r}: pida al administrador que lo renueve.`}}var ni="/api/admin";function ii(e){return`Bearer ${e??Se.get().session?.token??""}`}var b$=new Set(["INVALID_CREDENTIALS","TOTP_REQUIRED"]),Ol=Date.now();function Ml(e){let o=()=>{Ol=Date.now()};e.addEventListener("pointerdown",o,!0),e.addEventListener("keydown",o,!0)}function si(e=Date.now()){return Math.max(0,Math.floor((e-Ol)/1e3))}var rt;function Nl(e){rt=e}function jl(e){return xo("POST","/me/confirmar",{json:{codigo:e.trim()}})}function li(e,o,r,t){if(e===401&&!b$.has(r?.error?.code))throw t&&Zt(),new ce(401,"UNAUTHORIZED","El token no es válido, venció o fue revocado");if(e===403&&r?.error?.code==="PASSWORD_CHANGE_REQUIRED"&&t&&Pl(),e===403&&r?.error?.code==="SECOND_FACTOR_REQUIRED"&&t&&Dl(),e===431)throw new ce(431,"TOO_LARGE","La dirección de la solicitud es demasiado larga: acorte los textos que la acompañan");if(e<200||e>299||!r?.ok){let n=r?.error??{};throw new ce(e,n.code??"INTERNAL",n.message??o,n.details,n.request_id,n.sugerencia)}return r.data}async function xo(e,o,r={}){try{return await Bl(e,o,r)}catch(t){if(!(t instanceof ce&&t.code==="CONFIRMATION_REQUIRED"&&!r.anonymous&&!r.token)||!rt||!await rt())throw t;return Bl(e,o,r)}}var $$=3e4,tt=5*6e4;async function Bl(e,o,r){let t=r.anonymous?{}:{authorization:ii(r.token),"x-kb-inactivo":String(si())};r.json!==void 0&&(t["content-type"]="application/json");let n=r.timeoutMs??$$,i;try{i=await fetch(`${ni}${o}`,{method:e,headers:t,body:r.json===void 0?void 0:JSON.stringify(r.json),signal:AbortSignal.timeout(n)})}catch(l){throw l instanceof DOMException&&l.name==="TimeoutError"?new ce(0,"TIMEOUT",`El servidor no respondió en ${Math.round(n/1e3)} s: se dejó de esperar. Vuelva a intentarlo; si sigue, avise al administrador.`):new ce(0,"NETWORK",l instanceof Error?l.message:String(l))}let s=await i.json().catch(()=>{});return li(i.status,i.statusText,s,!r.token&&!r.anonymous)}async function v$(e,o,r,t){try{return await ql(e,o,r,t)}catch(n){if(!(n instanceof ce&&n.code==="CONFIRMATION_REQUIRED")||!rt||!await rt())throw n;return ql(e,o,r,t)}}function ql(e,o,r,t){return new Promise((n,i)=>{let s=new XMLHttpRequest;s.open("POST",`${ni}${e}`),s.setRequestHeader("authorization",ii()),s.setRequestHeader("x-kb-inactivo",String(si())),s.setRequestHeader("content-type","application/octet-stream"),s.upload.onprogress=l=>{l.lengthComputable&&r(l.loaded,l.total)},s.onload=()=>{let l;try{l=JSON.parse(s.responseText)}catch{l=void 0}try{n(li(s.status,s.statusText,l,!0))}catch(d){i(d)}},s.onerror=()=>i(new ce(0,"NETWORK","Se cortó la conexión mientras se enviaba el archivo")),s.onabort=()=>i(new ce(0,"ABORTED","Se canceló el envío del archivo")),t?.addEventListener("abort",()=>s.abort()),s.send(o)})}async function h$(e){let o;try{o=await fetch(`${ni}${e}`,{headers:{authorization:ii(),"x-kb-inactivo":String(si())}})}catch(r){throw new ce(0,"NETWORK",r instanceof Error?r.message:String(r))}return o.ok||li(o.status,o.statusText,await o.json().catch(()=>{}),!0),{blob:await o.blob(),disposition:o.headers.get("content-disposition")??"",integro:o.headers.get("x-kb-integro")!=="false"}}var M={get:(e,o={})=>xo("GET",e,o),post:(e,o,r={})=>xo("POST",e,{json:o??{},...r}),patch:(e,o)=>xo("PATCH",e,{json:o}),put:(e,o)=>xo("PUT",e,{json:o}),del:e=>xo("DELETE",e),upload:v$,download:h$};function O({id:e,value:o,onInput:r,type:t="text",autocomplete:n,placeholder:i,min:s,max:l,maxLength:d,invalid:p=!1,describedBy:c,required:u=!1,disabled:f=!1,autofocus:m=!1}){let v=Re(null);return Y(()=>{m&&v.current?.focus()},[]),a`<input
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
    maxlength=${d}
    aria-invalid=${p?"true":void 0}
    aria-describedby=${c}
    required=${u}
    disabled=${f}
    spellcheck=${!1}
  />`}var _$={1:"mt-0 mb-3 text-grande font-titulo [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0 group-[&]/page-header-portada:leading-9 group-[&]/page-header-portada:text-[1.75rem]",2:"mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0",3:"mt-0 mb-3 text-cuerpo font-semibold [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0"};function P({level:e=1,id:o,focusable:r=!1,children:t}){return a`<${`h${e}`} id=${o} class=${_$[e]} tabindex=${r?"-1":void 0}>${t}<//>`}function ke({id:e,open:o,title:r,description:t,confirmLabel:n,tone:i="primary",busy:s=!1,onConfirm:l,onCancel:d,children:p}){let c=Re(null);Y(()=>{let m=c.current;m&&(o&&!m.open&&m.showModal(),!o&&m.open&&m.close())},[o]);let u=m=>{m.preventDefault(),s||d()},f=m=>{m.preventDefault(),s||l()};return a`<dialog id=${e} ref=${c} class="max-w-md p-5 border rounded-xl border-linea bg-superficie text-tinta shadow-alta [width:calc(100%_-_2rem)] [&:modal]:m-auto backdrop:bg-velo open:animate-cae backdrop:animate-[aparece_0.18s_var(--ease-suave)_both]" aria-labelledby=${`${e}-title`} aria-describedby=${`${e}-description`} onCancel=${u}>
    <form class="group/dialog-body grid gap-3.5 group-[&]/palette:gap-0" onSubmit=${f} noValidate>
      <${P} level=${2} id=${`${e}-title`}>${r}<//>
      <p id=${`${e}-description`}>${t}</p>
      ${p}
      <div class="group/actions flex flex-wrap items-center gap-2 justify-end group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${_} variant="secondary" disabled=${s} onClick=${d}>Cancelar<//>
        <${_} type="submit" variant=${i} busy=${s}>${n}<//>
      </div>
    </form>
  </dialog>`}function y$(e,o,r){let t=[...(r.describedBy??"").split(" "),o.hint?`${e}-hint`:"",o.error?`${e}-error`:""].filter(Boolean);return{invalid:!!(r.invalid||o.error),describedBy:[...new Set(t)].join(" ")||void 0}}function E({id:e,label:o,hint:r,error:t,wide:n=!1,children:i}){let s=Ut(i).map(l=>typeof l=="object"&&typeof l.type=="function"&&l.props.id===e?Hn(l,y$(e,{hint:r,error:t},l.props)):l);return a`<div class=${n?"grid content-start gap-1 min-w-0 @min-[28rem]:group-[&]/filters:[grid-column:span_2_/_span_2]":"grid content-start gap-1 min-w-0"} data-campo>
    <label class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]" for=${e}>${o}</label>
    ${s}
    ${r?a`<p id=${`${e}-hint`} class="wrap-anywhere text-nota text-tenue">${r}</p>`:null}
    ${t?a`<p id=${`${e}-error`} class="text-nota font-medium text-error animate-cae">${t}</p>`:null}
  </div>`}function Fl(){return new Promise(e=>Se.set({confirmation:{resolve:e}}))}function zl(){let e=go(Se,p=>p.confirmation),[o,r]=$(""),[t,n]=$(void 0),[i,s]=$(!1),l=p=>{e?.resolve(p),Se.set({confirmation:null}),r(""),n(void 0)};return a`<${ke}
    id="confirmar-sesion"
    open=${e!==null}
    title="Confirme que es usted"
    description="Esta operación es de alto riesgo: escriba el código de su segundo factor. La confirmación vale 5 minutos."
    confirmLabel="Confirmar"
    busy=${i}
    onConfirm=${async()=>{if(!o.trim()){n("Escriba el código.");return}s(!0);try{await jl(o),l(!0)}catch(p){let{title:c,detail:u}=Le(p);n(u?`${c}: ${u}`:c)}finally{s(!1)}}}
    onCancel=${()=>l(!1)}
  >
    <${E}
      id="confirmar-codigo"
      label="Código de verificación"
      hint="Los 6 números de su aplicación de autenticación, o uno de sus códigos de respaldo."
      error=${t}
    >
      <${O} id="confirmar-codigo" value=${o} onInput=${r} autocomplete="one-time-code" maxLength=${12} describedBy="confirmar-codigo-hint" required autofocus />
    <//>
  <//>`}function ea(e,o){let r=e.getElementById(o);return r?(r.focus(),!0):!1}var di="kb-tema",Ul=[{value:"sistema",label:"Del sistema"},{value:"claro",label:"Claro"},{value:"oscuro",label:"Oscuro"}];function pi(e){try{let o=e?.getItem(di);return o==="claro"||o==="oscuro"?o:"sistema"}catch{return"sistema"}}function x$(e,o){return e==="claro"||e==="oscuro"?e:o?"oscuro":"claro"}function ci(e,{storage:o,root:r,systemDark:t}){try{e==="sistema"?o?.removeItem(di):o?.setItem(di,e)}catch{}let n=x$(e,t);return r.setAttribute("data-tema",n),n}function dr(){try{return window.localStorage}catch{return}}function Vl(){return typeof window.matchMedia=="function"&&window.matchMedia("(prefers-color-scheme: dark)").matches}function Hl(){if(typeof window.matchMedia!="function")return()=>{};let e=window.matchMedia("(prefers-color-scheme: dark)"),o=()=>{let r=dr();pi(r)==="sistema"&&ci("sistema",{storage:r,root:document.documentElement,systemDark:e.matches})};return e.addEventListener("change",o),()=>e.removeEventListener("change",o)}var Kl="kb-fijados",Ql="kb-plegado",Wl=12;function Gl(e){try{return JSON.parse(dr()?.getItem(e)??"null")}catch{return null}}function Yl(e,o){try{dr()?.setItem(e,JSON.stringify(o))}catch{}}function w$(e){return Array.isArray(e)?e.filter(o=>typeof o?.codigo=="string"&&typeof o.titulo=="string").map(({codigo:o,titulo:r,familia:t})=>({codigo:o,titulo:r,...typeof t=="string"&&t?{familia:t}:{}})).slice(0,Wl):[]}var Po=Jt({pinned:w$(Gl(Kl)),folded:Gl(Ql)===!0});function Xl({codigo:e,titulo:o,familia:r}){let t=Po.get().pinned,n=t.some(i=>i.codigo===e)?t.filter(i=>i.codigo!==e):[{codigo:e,titulo:o,...r?{familia:r}:{}},...t].slice(0,Wl);Yl(Kl,n),Po.set({pinned:n})}function Jl(){let e=!Po.get().folded;Yl(Ql,e),Po.set({folded:e})}var k$={inicio:()=>a`<path d="M5.5 4h4A1.5 1.5 0 0 1 11 5.5v4A1.5 1.5 0 0 1 9.5 11h-4A1.5 1.5 0 0 1 4 9.5v-4A1.5 1.5 0 0 1 5.5 4z" /><path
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
    ${k$[e]()}
  </svg>`}var E$={text:"underline",primary:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-transparent bg-accion font-semibold whitespace-nowrap no-underline text-accion-texto transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:bg-sol group-[&]/page-header-portada:hover:bg-marfil! [&:hover:not(:disabled)]:bg-accion-2 group-[&]/page-header-portada:text-marca-tinta group-[&]/page-header-portada:hover:text-marca-tinta! [&:hover:not(:disabled)]:text-accion-texto active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60",secondary:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-control/45 bg-superficie font-semibold whitespace-nowrap no-underline text-tinta transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:[border-color:color-mix(in_srgb,_#fff_35%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[border-color:color-mix(in_oklab,_var(--color-white)_35%,_transparent)] [&:hover:not(:disabled)]:border-control [&:hover:not(:disabled)]:bg-hundido group-[&]/page-header-portada:text-white group-[&]/page-header-portada:hover:text-white! [&:hover:not(:disabled)]:text-tinta active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 group-[&]/page-header-portada:[background-color:color-mix(in_srgb,_#fff_12%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_12%,_transparent)] group-[&]/page-header-portada:hover:[background-color:color-mix(in_srgb,_#fff_22%,_transparent)]! group-[&]/page-header-portada:hover:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_22%,_transparent)]!",ghost:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-transparent bg-transparent font-semibold whitespace-nowrap no-underline text-accion transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/shell-user:flex-1 group-[&]/shell-user:min-h-7 group-[&]/login-card:mt-1 group-[&]/shell-user:px-2 group-[&]/table:in-[td]:px-1.5 group-[&]/shell-user:hover:bg-nav-pasa [&:hover:not(:disabled)]:bg-accion-tenue group-[&]/shell-user:text-nota group-[&]/shell-user:text-nav-texto group-[&]/shell-user:hover:text-nav-fuerte active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60",danger:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-error/45 bg-superficie font-semibold whitespace-nowrap no-underline text-error transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 [&:hover:not(:disabled)]:border-error in-[dialog]:border-transparent [&:hover:not(:disabled)]:bg-error-tenue in-[dialog]:bg-error in-[dialog]:[&:hover:not(:disabled)]:bg-error in-[dialog]:text-accion-texto active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 in-[dialog]:[&:hover:not(:disabled)]:[--tw-brightness:brightness(92%)] in-[dialog]:[&:hover:not(:disabled)]:[filter:var(--tw-blur,)_var(--tw-brightness,)_var(--tw-contrast,)_var(--tw-grayscale,)_var(--tw-hue-rotate,)_var(--tw-invert,)_var(--tw-saturate,)_var(--tw-sepia,)_var(--tw-drop-shadow,)]"};function W({to:e,variant:o="text",children:r}){return a`<a class=${E$[o]} href=${Ve} onClick=${Ye(e)}>${r}</a>`}function Zl(e,o,r){if(e==="Escape")return{kind:"close",refocus:!0};if(e==="Tab")return{kind:"close",refocus:!1};if(!(r<1)){if(e==="ArrowDown")return{kind:"move",index:(o+1+r)%r};if(e==="ArrowUp")return{kind:"move",index:(o-1+r)%r};if(e==="Home")return{kind:"move",index:0};if(e==="End")return{kind:"move",index:r-1}}}var S$=264;function oa({items:e,label:o="Más acciones",id:r,icon:t="mas"}){let[n,i]=$(!1),[s,l]=$(!1),d=Re(null),p=Re(null),c=()=>[...p.current?.querySelectorAll('[role="menuitem"]')??[]];Y(()=>{if(!n)return;c()[0]?.focus();let v=b=>{let g=b.target;!p.current?.contains(g)&&!d.current?.contains(g)&&i(!1)};return document.addEventListener("mousedown",v),()=>document.removeEventListener("mousedown",v)},[n]);let u=v=>{i(!1),v&&d.current?.focus()},f=v=>{let b=c(),g=Zl(v.key,b.indexOf(document.activeElement),b.length);if(g){if(g.kind==="move"){v.preventDefault(),b[g.index]?.focus();return}g.refocus&&v.preventDefault(),u(g.refocus)}},m=v=>{u(!0),v.onSelect?.()};return e.length?a`<div class="relative inline-flex">
    <button
      type="button"
      class="inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-control/45 bg-superficie font-semibold whitespace-nowrap no-underline text-tinta transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:[border-color:color-mix(in_srgb,_#fff_35%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[border-color:color-mix(in_oklab,_var(--color-white)_35%,_transparent)] [&:hover:not(:disabled)]:border-control [&:hover:not(:disabled)]:bg-hundido group-[&]/page-header-portada:text-white group-[&]/page-header-portada:hover:text-white! [&:hover:not(:disabled)]:text-tinta active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 group-[&]/page-header-portada:[background-color:color-mix(in_srgb,_#fff_12%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_12%,_transparent)] group-[&]/page-header-portada:hover:[background-color:color-mix(in_srgb,_#fff_22%,_transparent)]! group-[&]/page-header-portada:hover:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_22%,_transparent)]!"
      aria-label=${o}
      aria-haspopup="menu"
      aria-expanded=${n?"true":"false"}
      aria-controls=${r}
      ref=${d}
      onClick=${()=>{l((d.current?.getBoundingClientRect().right??Number.POSITIVE_INFINITY)<S$),i(!n)}}
    >
      <${Ce} name=${t} />
      <span class=${t==="crear"?"max-[40rem]:hidden":void 0}>${o}</span>
    </button>
    <ul
      class=${s?"absolute [top:calc(100%_+_4px)] z-30 right-auto left-0 grid gap-px min-w-56 p-1 list-none border rounded-lg border-linea bg-superficie shadow-alta [&[hidden]]:hidden [&:not([hidden])]:animate-cae":"absolute [top:calc(100%_+_4px)] right-0 z-30 grid gap-px min-w-56 p-1 list-none border rounded-lg border-linea bg-superficie shadow-alta [&[hidden]]:hidden [&:not([hidden])]:animate-cae"}
      role="menu" id=${r} aria-label=${o} hidden=${!n} ref=${p} onKeyDown=${f}>
      ${e.map(v=>a`<li key=${v.key} role="none">
          ${v.to?a`<a
                  role="menuitem"
                  class=${v.danger?"block w-full px-2.5 py-1.5 border-0 rounded-lg bg-transparent text-start no-underline text-error focus-visible:-outline-offset-2 hover:bg-hundido focus-visible:bg-hundido hover:text-error":"block w-full px-2.5 py-1.5 border-0 rounded-lg bg-transparent text-start text-tinta no-underline focus-visible:-outline-offset-2 hover:bg-hundido focus-visible:bg-hundido hover:text-tinta"}
                  href=${Ve}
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
  </div>`:null}function ed({value:e,onChange:o}){return a`<div class="inline-flex gap-px p-0.5 rounded-lg bg-hundido shrink-0" role="group" aria-label="Tema">
    ${Ul.map(r=>a`<button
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
  </div>`}var rd=new Intl.DateTimeFormat("es",{dateStyle:"medium"}),C$=new Intl.DateTimeFormat("es",{dateStyle:"medium",timeStyle:"short"}),T$=new Intl.DateTimeFormat("es",{dateStyle:"short",timeStyle:"medium"}),A$=new Intl.DateTimeFormat("es",{month:"long",year:"numeric"}),R$={lector:"Lector",contribuidor:"Contribuidor",revisor:"Revisor",admin:"Administrador"};function Oe(e){return e?rd.format(new Date(e)):"—"}function ee(e){return e?C$.format(new Date(e)):"—"}function fe(e){let o=typeof e=="string"?/^(\d{4})-(\d{2})-(\d{2})$/.exec(e):null;return o?rd.format(new Date(Number(o[1]),Number(o[2])-1,Number(o[3]))):typeof e=="string"&&e?e:"—"}function Er(e){return e?T$.format(new Date(e)):"—"}function ui(e){let[o,r]=e.split("-").map(Number);return o&&r?A$.format(new Date(o,r-1,1)):e}function X(e,o,r){return`${e} ${e===1?o:r}`}function ra(e){return`Le ${e===1?"queda":"quedan"} ${X(e,"código de respaldo","códigos de respaldo")}`}function ue(e){return e?e.slice(0,7):"—"}function td(e){if(!e)return"—";if(!e.commit)return`kb-mcp ${e.kb_mcp}, sin commit que mostrar${e.problema?` (${e.problema})`:""}`;let o=e.sin_confirmar?`; ${X(e.sin_confirmar,"archivo sin confirmar","archivos sin confirmar")}: lo que corre no es exactamente ese commit`:"";return`kb-mcp ${e.kb_mcp}, commit ${ue(e.commit)} (${e.rama?`rama ${e.rama}`:"sin rama"})${o}`}function bo(e){return R$[e]??e}function at(e){return e.service?`${bo(e.role)} · cuenta de servicio`:bo(e.role)}function Sr(e){return e.includes("*")?"Todos":e.join(", ")}function od(e){return String(e).padStart(2,"0")}function nt(e){let o=new Date(e);return`${o.getFullYear()}-${od(o.getMonth()+1)}-${od(o.getDate())}`}function ad(e){return new Date(`${e}T23:59:59`).toISOString()}var Ue=/^[A-Z]{3}-[A-Za-z0-9][A-Za-z0-9._-]{1,86}$/;var L$={proyecto:"Proyecto",indice:"Índice",modulo:"Módulo",opcion:"Opción",arquitectura:"Arquitectura",decision:"Decisión",conocimiento:"Conocimiento",fix:"Fix",funcionalidad:"Funcionalidad","opcion-nueva":"Opción nueva",documento:"Documento",usuario:"Usuario",propuesta:"Propuesta",tabla:"Tabla de la base de datos"};function ze(e){return L$[e]??e}var sd={estado:["borrador","vigente","obsoleto","archivado"],verificacion:["pendiente","verificado","devuelta","no-verificable"],confidencialidad:["interna","restringida"],estado_proyecto:["activo","mantenimiento","retirado"],criticidad:["alta","media","baja"],clase:["manual","contrato","tecnico","acta","pruebas"],estado_decision:["propuesta","aceptada","reemplazada","rechazada"],subtipo:["patron","convencion","hallazgo","configuracion","guia","referencia"],estado_cambio:["reportado","en-analisis","resuelto","descartado"],severidad:["critica","alta","media","baja"]},P$={titulo:"Título",tipo:"Tipo",proyecto:"Proyecto",modulo:"Módulo",estado:"Estado",origen:"Origen",verificacion:"Verificación",verificado_por:"Verificado por",fecha_verificacion:"Fecha de verificación",confidencialidad:"Confidencialidad",creado:"Creado",creado_por:"Creado por",actualizado:"Actualizado",actualizado_por:"Actualizado por",aliases:"Alias",tags:"Etiquetas",fuentes:"Fuentes",afecta:"Afecta a",relacionados:"Relacionados",reemplaza:"Reemplaza a",reemplazada_por:"Reemplazada por",tablas:"Tablas de la base de datos",codigo:"Código",codigo_modulo:"Código del módulo",descripcion:"Descripción",familia:"Familia",tecnologias:"Tecnologías",repositorios:"Repositorios",estado_proyecto:"Estado del proyecto",responsables:"Responsables",responsable:"Responsable",rutas_codigo:"Rutas del código",artefactos:"Artefactos",dependencias:"Dependencias",integraciones:"Integraciones",roles:"Roles",estado_decision:"Estado de la decisión",ambito:"Ámbito",decisores:"Decisores",subtipo:"Subtipo",estado_cambio:"Estado del cambio",severidad:"Severidad",incidencia:"Incidencia",commits:"Commits",commits_en_rama:"Commits en la rama",repositorio:"Repositorio",rama:"Rama",fecha_resolucion:"Fecha de resolución",referencias:"Referencias",opcion:"Opción",fecha_creacion:"Fecha de creación",archivo:"Archivo",formato:"Formato",version:"Versión",sha256:"SHA-256",tamano_bytes:"Tamaño",fecha_documento:"Fecha del documento",area:"Área que lo usa",criticidad:"Criticidad",en_uso_desde:"En uso desde",clase:"Clase",revisar_el:"Revisar de nuevo el",revisor_titular:"Revisor titular",revisor_suplente:"Revisor suplente"};function Xe(e){let o=P$[e];if(o)return o;let r=e.replaceAll("_"," ");return r.charAt(0).toUpperCase()+r.slice(1)}var D$=new Set(["id","tipo","proyecto","origen","creado","creado_por","actualizado","actualizado_por","verificado_por","fecha_verificacion","aliases","titulo","titulo_generado","reemplazada_por"]),I$={documento:["archivo","formato","version","sha256","tamano_bytes"],modulo:["codigo_modulo"],proyecto:["codigo"],tabla:["nombre","esquema","clase","motor","prefijo","comentario","columnas","claves_primarias","claves_foraneas","generado_en"]},B$={usuario:"se edita desde Usuarios",propuesta:"se resuelve al revisarla",indice:"la genera el servidor con el proyecto"},nd=["repositorio","rama","commits","commits_en_rama","fecha_resolucion"],q$={fix:["severidad","incidencia","responsable",...nd],funcionalidad:["referencias","responsable",...nd],decision:["ambito","decisores"],proyecto:["familia","rama_principal","responsables","area","criticidad","en_uso_desde","revisor_titular","revisor_suplente"],modulo:["rutas_codigo","repositorio","rama_principal","responsables"],opcion:["artefactos","dependencias","integraciones","roles","responsables"],"opcion-nueva":["roles","responsable"],documento:["fecha_documento","clase","responsable","revisar_el"]},mi=["responsables","decisores","responsable","revisor_titular","revisor_suplente"],O$={descripcion:"longtext",tags:"list",fuentes:"list",tecnologias:"list",repositorios:"list",rutas_codigo:"list",artefactos:"list",dependencias:"list",integraciones:"list",roles:"list",commits:"list",referencias:"list",afecta:"links",relacionados:"links",reemplaza:"links",tablas:"links",responsables:"links",decisores:"links",incidencia:"text",responsable:"link",revisor_titular:"link",revisor_suplente:"link",rama_principal:"text",repositorio:"text",rama:"text",commits_en_rama:"boolean",ambito:"text",familia:"text",area:"text",en_uso_desde:"date",revisar_el:"date"},M$=["afecta","relacionados","reemplaza","tablas"];function ld(e){let o=e.filter(r=>mi.includes(r.name)&&(r.kind==="links"||r.kind==="link"));return[...M$.map(r=>({name:r,label:Xe(r),people:!1,single:!1})),...o.map(r=>({name:r.name,label:Xe(r.name),people:!0,single:r.kind==="link"}))]}function dd(e){return`[[${e}]]`}var fi=/^\[\[([^[\]|#]+)(?:#[^[\]|]*)?(?:\|([^[\]]*))?\]\]$/,N$=/^\d{4}-\d{2}-\d{2}$/;function Ko(e){return typeof e=="string"&&fi.test(e.trim())}function po(e){return typeof e!="string"?void 0:fi.exec(e.trim())?.[1]?.trim()?.split("/").pop()?.split(" ")[0]||void 0}function it(e){return typeof e=="string"&&fi.exec(e.trim())?.[2]?.trim()||void 0}function pd(e){let o=po(e.proyecto);return o?.startsWith("PRY-")?o.slice(4):void 0}var j$=/^[0-9a-f]{7,40}$/i,F$=/^(https?):\/\/(?:[^@/\s]+@)?([^/\s]+)\/(\S+?)(?:\.git)?\/*$/i,z$=/^ssh:\/\/(?:[^@/\s]+@)?([^/:\s]+)(?::\d+)?\/(\S+?)(?:\.git)?\/*$/i,U$=/^(?:[^@/\s]+@)?([^/:\s]+):(?!\/)(\S+?)(?:\.git)?\/*$/;function cd(e,o){if(typeof e!="string"||!j$.test(o))return;let r=e.trim(),t=F$.exec(r),n=t?void 0:z$.exec(r)??U$.exec(r),[i,s,l]=t?[t[1]?.toLowerCase(),t[2],t[3]]:["https",n?.[1],n?.[2]];return s&&l?`${i}://${s}/${l}/-/commit/${o.toLowerCase()}`:void 0}function gi(e,o){let r=e.repositorio;return typeof r=="string"&&r.trim()?r:Array.isArray(o)&&o.length===1&&typeof o[0]=="string"?o[0]:void 0}function bi(e){return B$[e]}function $i(e){return bi(e)===void 0}function V$(e,o){return D$.has(o)||o.startsWith("engram_")||(I$[e]??[]).includes(o)}function H$(e,o){let r=o===void 0||typeof o=="string";if(e in sd)return r?"choice":void 0;if(e.startsWith("fecha_"))return r?"date":void 0;let t=O$[e];if(t==="links")return o===void 0||Array.isArray(o)&&o.every(Ko)?"links":void 0;if(t==="link")return o===void 0||Ko(o)||o==="desconocido"?"link":void 0;if(t==="list")return o===void 0||Array.isArray(o)&&o.every(n=>typeof n=="string")?"list":void 0;if(t==="boolean")return o===void 0||typeof o=="boolean"?"boolean":void 0;if(t)return r?t:void 0;if(typeof o=="boolean")return"boolean";if(typeof o=="number")return"number";if(Array.isArray(o))return o.length&&o.every(Ko)?"links":o.every(n=>typeof n=="string")?"list":void 0;if(typeof o=="string")return Ko(o)?void 0:o.length>120?"longtext":"text"}function aa(e,o,r={}){if(!$i(e))return[];let t=[...new Set([...Object.keys(o),...q$[e]??[],"tags"])],n=e==="modulo"?r.repositorios??[]:[],i=e==="proyecto"?r.areas??[]:[];return t.flatMap(s=>{if(V$(e,s))return[];let l=o[s];if(s==="area"&&i.length&&(l===void 0||typeof l=="string")){let c=typeof l=="string"&&!i.includes(l)?[l]:[];return[{name:s,label:Xe(s),kind:"choice",value:l,options:["",...c,...i]}]}if(s==="repositorio"&&n.length&&(l===void 0||typeof l=="string")){let c=typeof l=="string"&&!n.includes(l)?[l]:[];return[{name:s,label:Xe(s),kind:"choice",value:l,options:["",...c,...n]}]}let d=H$(s,l);if(!d)return[];let p={name:s,label:Xe(s),kind:d,value:l};if(d==="choice"){let c=sd[s],u=typeof l=="string"&&!c.includes(l)?[l]:[];p.options=[...l===void 0?[""]:[],...u,...c]}return[p]})}function na({kind:e,value:o}){return e==="boolean"?o===!0:e==="links"?Array.isArray(o)?o.map(String):[]:e==="link"?Ko(o)?[String(o)]:[]:e==="list"?Array.isArray(o)?o.join(`
`):"":o==null?"":String(o)}function ud(e){return e.split(`
`).map(o=>o.trim()).filter(Boolean)}function ia(e,o){let r={};for(let{name:t,kind:n}of e){let i=o[t];if(typeof i!="string")continue;let s=i.trim();if(n==="number"&&s&&!Number.isFinite(Number(s)))r[t]="Escriba un número.";else if(n==="date"&&s&&!N$.test(s))r[t]="Escriba la fecha como AAAA-MM-DD.";else if(n==="list"){let l=ud(i);l.length>50?r[t]="Escriba hasta 50 elementos, uno por línea.":l.some(d=>d.length>500)&&(r[t]="Cada elemento tiene hasta 500 caracteres.")}else s.length>2e3&&(r[t]="Escriba hasta 2000 caracteres.")}return r}function id(e,o){if(typeof o=="boolean")return o;if(e==="link")return Array.isArray(o)?o[0]??null:null;if(Array.isArray(o))return o;if(e==="list")return ud(o);let r=o.trim();return r?e==="number"?Number(r):r:null}function vi(e,o,r){return e.flatMap(({name:t,kind:n})=>{let i=r[t],s=o[t];if(i===void 0||s===void 0)return[];let l=id(n,i);return JSON.stringify(l)===JSON.stringify(id(n,s))?[]:[{op:"set_field",campo:t,valor:l}]})}var G$=/^(#{1,6})\s+(.+?)\s*#*\s*$/,K$=/^(`{3,}|~{3,})/;function md(e){let o=[],r;return e.forEach((t,n)=>{let i=K$.exec(t.trim())?.[1];if(i){r?i[0]===r[0]&&i.length>=r.length&&(r=void 0):r=i;return}if(r)return;let s=G$.exec(t);s&&o.push({title:s[2]??"",level:s[1]?.length??1,line:n})}),o}function ta(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").trim().toLowerCase()}function pr(e){let o=e.split(`
`),r=md(o);return r.map((t,n)=>({title:t.title,level:t.level,content:o.slice(t.line+1,r[n+1]?.line??o.length).join(`
`).trim()}))}function fd(e){let o=pr(e).filter(r=>r.level>=2);return o.filter(r=>{let t=ta(r.title);return o.filter(i=>ta(i.title)===t).sort((i,s)=>i.level-s.level)[0]===r})}function gd(e,o){return e.filter(r=>o[r.title]!==void 0&&o[r.title]!==r.content).reverse().map(r=>({op:"replace_section",seccion:r.title,contenido:o[r.title]??""}))}function Q$(e,o){let r=md(e),t=ta(o),n=r.filter(d=>d.level>1&&ta(d.title)===t).sort((d,p)=>d.level-p.level)[0];if(!n)return;let i=r.filter(d=>d.line>n.line),s=i.find(d=>d.level<=n.level)?.line??e.length,l=i.find(d=>d.line<s)?.line??s;return{line:n.line,own:l}}function W$(e,o,r){let t=e.split(`
`),n=Q$(t,o),i=r.trim();return n?(t.splice(n.line+1,n.own-n.line-1,...i?["",i,""]:[""]),`${t.join(`
`).trim()}
`):`${[e.trim(),`## ${o.trim()}`,i].filter(Boolean).join(`

`)}
`}function bd(e,o){return o.reduce((r,t)=>t.op==="replace_section"?W$(r,t.seccion,t.contenido):r,e)}var Y$=8,X$=5,hi=2;function vd(e){return!!(e.ctrlKey||e.metaKey)&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()==="k"}function st(e){return e.trim().length>=hi}function hd(e){return`/entries/search?${new URLSearchParams({q:e.trim(),limit:String(Y$)})}`}function J$(e){return e.tipo==="proyecto"?`/proyectos/${e.proyecto??e.id.replace(/^PRY-/,"")}`:e.tipo==="documento"?`/documentos/${e.id}`:e.tipo==="propuesta"?`/propuestas/${e.id}`:`/entradas/${e.id}`}function $d(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase()}function Z$(e,o){let r=$d(o).split(/\s+/).filter(Boolean);return r.length?e.filter(t=>r.every(n=>$d(`${t.user} ${t.name}`).includes(n))).sort((t,n)=>+(n.active!==!1)-+(t.active!==!1)||t.user.localeCompare(n.user)).slice(0,X$).map(t=>({kind:"usuario",id:t.user,title:t.name||t.user,detail:`Usuario · ${t.user}`,path:`/usuarios/${t.user}`})):[]}function _d(e,o,r){return[...e.map(t=>({kind:"entrada",id:t.id,title:t.titulo,detail:[ze(t.tipo),t.proyecto,t.id].filter(Boolean).join(" · "),path:J$(t)})),...Z$(o,r)]}function yd(e){return le(e,"admin")}function ev(e,o,r){return r?e<0?o===1?0:r-1:(e+o+r)%r:-1}function xd(e,{active:o,results:r,text:t,allPath:n}){if(e==="ArrowDown"||e==="ArrowUp")return{kind:"move",index:ev(o,e==="ArrowDown"?1:-1,r.length)};if(e==="Escape")return{kind:"close"};if(e!=="Enter")return{kind:"none"};let i=r[o];return i?{kind:"go",path:i.path}:st(t)?{kind:"go",path:n(t)}:{kind:"none"}}var ov=250,rv=[];function wd(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase()}function kd({find:e,onGo:o,allPath:r,shortcuts:t=rv}){let n=Re(null),i=Re(null),s=Re(null),l=Re(!1),[d,p]=$(!1),[c,u]=$(""),[f,m]=$([]),[v,b]=$(0),g=go(Po,S=>S.pinned),h=[...[...c.trim()?[]:g.slice(0,4).map(S=>({group:"Fijados",label:S.titulo,path:`/proyectos/${S.codigo}`,detail:S.codigo})),...t.filter(S=>wd(S.label).includes(wd(c.trim())))].map(S=>({kind:"atajo",id:S.path,title:S.label,detail:S.detail??"",path:S.path,group:S.group})),...f.map(S=>({...S,group:S.kind==="usuario"?"Personas":"En la base"}))],[y,C]=$(!1),[k,w]=$(void 0);Y(()=>{let S=N=>{vd(N)&&(N.preventDefault(),p(!0))};return document.addEventListener("keydown",S),()=>document.removeEventListener("keydown",S)},[]),Y(()=>{let S=n.current;S&&(d&&!S.open&&(S.showModal(),i.current?.select()),!d&&S.open&&(S.close(),l.current&&s.current?.focus()),l.current=!1)},[d]),Y(()=>{if(!d||!st(c)){m([]),b(0),C(!1);return}let S=!1;C(!0);let N=setTimeout(async()=>{try{let F=await e(c);if(S)return;m(F),b(0),w(void 0)}catch(F){S||w(Le(F).title)}finally{S||C(!1)}},ov);return()=>{S=!0,clearTimeout(N)}},[c,d]),Y(()=>{d&&document.getElementById(`kb-buscar-${v}`)?.scrollIntoView({block:"nearest"})},[v,d]);let K=()=>{l.current=!0,p(!1)},I=S=>{p(!1),u(""),o(S)},q=S=>{let N=xd(S.key,{active:v,results:h,text:c,allPath:r});N.kind!=="none"&&(S.preventDefault(),N.kind==="move"?b(N.index):N.kind==="go"?I(N.path):K())},T=S=>{S.preventDefault(),K()},G=S=>{S.target===n.current&&K()},A=st(c)?y?"Buscando…":k||(f.length?`${X(f.length,"resultado","resultados")}: las flechas eligen uno y Enter lo abre.`:`Nada coincide con «${c.trim()}». Pruebe con otras palabras, o con los filtros de Entradas.`):`Escriba al menos ${hi} letras para buscar en la base, o elija a dónde ir.`;return a`<button ref=${s} type="button" class="flex items-center gap-2 h-8.5 w-full px-3 border rounded-full border-linea bg-superficie text-tenue text-start shadow-suave transition-colors max-[40rem]:justify-center max-[40rem]:px-0 focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-accion hover:border-control hover:bg-hundido" aria-haspopup="dialog" onClick=${()=>p(!0)}>
      <${Ce} name="buscar" />
      <span class="flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap max-[40rem]:hidden">Buscar o ir a…</span>
      <kbd class="px-1.5 border [border-radius:0.25rem] border-linea bg-hundido text-nota font-sans whitespace-nowrap text-suave max-[40rem]:hidden">Ctrl K</kbd>
    </button>
    <dialog ref=${n} class="group/palette max-w-xl p-0 overflow-hidden border rounded-xl border-linea bg-superficie text-tinta shadow-alta [width:calc(100%_-_2rem)] [&:modal]:m-auto backdrop:bg-velo open:animate-cae backdrop:animate-[aparece_0.18s_var(--ease-suave)_both]" aria-labelledby="kb-buscar-titulo" onCancel=${T} onClick=${G}>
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
            onKeyDown=${q}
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
              <a class="grid px-2.5 py-1.5 rounded-lg text-tinta no-underline group-[&]/palette-result-active:bg-accion-tenue hover:text-tinta" href=${Ve} tabindex="-1" onClick=${F=>{F.preventDefault(),I(S.path)}} onMouseEnter=${()=>b(N)}>
                <span class="wrap-anywhere font-medium">${S.title}</span>
                ${S.detail?a`<span class="wrap-anywhere text-nota text-suave">${S.detail}</span>`:null}
              </a>
            </li>`)}
        </ul>
        <div class="group/actions flex flex-wrap items-center gap-2 justify-end group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${_} variant="ghost" onClick=${K}>Cerrar<//>
          <${_} variant="secondary" disabled=${!st(c)} onClick=${()=>I(r(c))}>Ver todos en Entradas<//>
        </div>
      </div>
    </dialog>`}var tv=[{path:"/propuestas",field:"propuestas_pendientes",one:"pendiente",many:"pendientes"},{path:"/verificacion",field:"conocimiento_por_verificar",one:"por verificar",many:"por verificar"}];function Ed(e,o=""){return(e.trim()||o.trim()).split(/\s+/).filter(Boolean).slice(0,2).map(t=>t[0]??"").join("").toUpperCase()}function _i(e){let o={};if(!e)return o;for(let{path:t,field:n,one:i,many:s}of tv){let l=e[n];typeof l=="number"&&l>0&&(o[t]={value:l,text:`${l} ${l===1?i:s}`})}let r=e.catalogo_por_aceptar;if(typeof r=="number"&&r>0){let t=o["/verificacion"],n=`${r} de catálogo por aceptar`;o["/verificacion"]=t?{...t,second:r,text:`${t.text}; ${n}`}:{value:0,second:r,text:n}}return o}function Sd(e){return Lo("/entradas",{q:e.trim()})}function av(e){return/\[\[USR-([^|\]]+)/.exec(String(e??""))?.[1]}function Cd(e,o,r){let t=o?o.propuestas.filter(n=>av(n.solicitante)===r).length:0;return _i({...e?.por_clase?.conocimiento!==void 0?{conocimiento_por_verificar:e.por_clase.conocimiento}:{},...e?.por_clase?.catalogo!==void 0?{catalogo_por_aceptar:e.por_clase.catalogo}:{},...o?{propuestas_pendientes:o.total-t}:{}})}var nv=["[--tono:255]","[--tono:25]","[--tono:300]","[--tono:165]","[--tono:75]","[--tono:350]","[--tono:215]","[--tono:130]"];function Td(e){let o=2166136261;for(let r of e)o=Math.imul(o^r.charCodeAt(0),16777619)>>>0;return nv[(o>>>5)%8]??"[--tono:255]"}var iv={sm:"inline-grid place-items-center w-6.5 h-6.5 rounded-full [background:oklch(0.935_0.022_var(--tono))] font-semibold text-[0.625rem] shrink-0 [color:oklch(0.4_0.075_var(--tono))] in-[[data-tema=oscuro]]:[background:oklch(0.34_0.042_var(--tono))] in-[[data-tema=oscuro]]:[color:oklch(0.91_0.035_var(--tono))]",md:"inline-grid place-items-center w-8 h-8 rounded-full [background:oklch(0.935_0.022_var(--tono))] text-nota font-semibold shrink-0 [color:oklch(0.4_0.075_var(--tono))] in-[[data-tema=oscuro]]:[background:oklch(0.34_0.042_var(--tono))] in-[[data-tema=oscuro]]:[color:oklch(0.91_0.035_var(--tono))]",lg:"inline-grid place-items-center w-12 h-12 rounded-full [background:oklch(0.935_0.022_var(--tono))] font-semibold text-destacado shrink-0 [color:oklch(0.4_0.075_var(--tono))] in-[[data-tema=oscuro]]:[background:oklch(0.34_0.042_var(--tono))] in-[[data-tema=oscuro]]:[color:oklch(0.91_0.035_var(--tono))]"},Ad={sm:"inline-grid place-items-center w-6.5 h-6.5 rounded-lg [background:oklch(0.935_0.022_var(--tono))] font-semibold text-[0.625rem] shrink-0 [color:oklch(0.4_0.075_var(--tono))] in-[[data-tema=oscuro]]:[background:oklch(0.34_0.042_var(--tono))] in-[[data-tema=oscuro]]:[color:oklch(0.91_0.035_var(--tono))]",md:"inline-grid place-items-center w-8 h-8 rounded-lg [background:oklch(0.935_0.022_var(--tono))] text-nota font-semibold shrink-0 [color:oklch(0.4_0.075_var(--tono))] in-[[data-tema=oscuro]]:[background:oklch(0.34_0.042_var(--tono))] in-[[data-tema=oscuro]]:[color:oklch(0.91_0.035_var(--tono))]",lg:"inline-grid place-items-center w-12 h-12 rounded-xl [background:oklch(0.935_0.022_var(--tono))] font-semibold text-destacado shrink-0 [color:oklch(0.4_0.075_var(--tono))] in-[[data-tema=oscuro]]:[background:oklch(0.34_0.042_var(--tono))] in-[[data-tema=oscuro]]:[color:oklch(0.91_0.035_var(--tono))]"};function Qo({name:e,user:o="",size:r="md"}){return a`<span class=${`${iv[r]} ${Td(o||e)}`} aria-hidden="true">${Ed(e,o)}</span>`}function Cr({code:e,family:o="",size:r="md"}){return a`<span class=${`${Ad[r]} ${Td(o||e)}`} aria-hidden="true">${e.slice(0,2)}</span>`}var sv={fix:["arreglo","[--tono:25]"],funcionalidad:["brillo","[--tono:250]"],decision:["decision","[--tono:300]"],conocimiento:["idea","[--tono:80]"],documento:["documentos","[--tono:40]"],modulo:["caja","[--tono:200]"],opcion:["opcion","[--tono:220]"],"opcion-nueva":["brillo","[--tono:190]"],arquitectura:["capas","[--tono:275]"],proyecto:["proyectos","[--tono:255]"],tabla:["tabla","[--tono:230]"],usuario:["usuarios","[--tono:345]"],propuesta:["propuestas","[--tono:65]"],indice:["entradas","[--tono:270]"]};function Co({type:e,size:o="md"}){let[r,t]=sv[e]??["entradas","[--tono:270]"];return a`<span class=${`${Ad[o]} ${t}`} aria-hidden="true"><${Ce} name=${r} size=${o==="lg"?22:15} /></span>`}function sa({size:e=26}){return a`<svg width=${e} height=${e} viewBox="0 0 34 34" aria-hidden="true" class="shrink-0 group-[[aria-current=page]]/shell-link:text-sol group-[&]/shell-link:opacity-80 group-[[aria-current=page]]/shell-link:opacity-100">
    <path d="M3 9a3 3 0 0 1 3-3h7l3 4h12a3 3 0 0 1 3 3v13a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z" fill="var(--sol)" />
    <path d="M11 19.5l4.5 4.5 8-8.5" fill="none" stroke="#5a3d00" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
  </svg>`}function Rd(){return a` <span class="hidden px-1.5 border rounded-full border-marca/60 bg-marca-tenue leading-4 font-medium text-[0.6875rem] text-aviso in-[:root[data-mejoras=si]]:inline-block">Nuevo</span>`}function Ld({idPrefix:e,groups:o,counts:r={},isCurrent:t,userName:n,userId:i,roleName:s,onSignOut:l,onAccount:d,onClose:p,folded:c=!1,onFold:u,pinned:f=[]}){return a`<div class="group/side flex flex-col gap-3 min-h-full px-2.5 pt-3 pb-2.5 text-nav-texto [&_:focus-visible]:outline-sol" data-plegado=${c?"":void 0}>
    <div class="flex items-center justify-between gap-2 px-1.5 group-[[data-plegado]]/side:flex-col group-[[data-plegado]]/side:px-0">
      <p class="flex items-center gap-2.5 min-w-0">
        <${sa} />
        <span class="group-[[data-plegado]]/side:hidden"><span class="block leading-4.5 font-titulo text-[0.9375rem] text-nav-fuerte">Base de conocimiento</span><span class="block text-nota leading-4 text-nav-texto">Administración</span></span>
      </p>
      ${p?a`<button type="button" class="inline-flex items-center justify-center w-8 h-8 border-0 rounded-lg bg-transparent text-nav-texto hover:bg-nav-pasa hover:text-nav-fuerte" aria-label="Cerrar el menú" onClick=${p}>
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
                  href=${Ve}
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
              <p class="mb-1 px-2.5 text-nota font-medium text-sol group-[[data-plegado]]/side:h-px group-[[data-plegado]]/side:mx-2 group-[[data-plegado]]/side:mb-1 group-[[data-plegado]]/side:p-0 group-[[data-plegado]]/side:overflow-hidden group-[[data-plegado]]/side:text-transparent group-[[data-plegado]]/side:[background-color:rgb(255_255_255_/_16%)]" id=${`${e}-fijados`}>Proyectos fijados<${Rd} /></p>
              <ul aria-labelledby=${`${e}-fijados`}>
                ${f.slice(0,6).map(m=>a`<li key=${m.codigo}><a class="group/shell-link relative flex items-center gap-2.5 min-h-8 px-2.5 py-1 rounded-lg text-nav-texto no-underline transition-colors duration-200 group-[[data-plegado]]/side:justify-center group-[[data-plegado]]/side:min-h-9 group-[[data-plegado]]/side:px-0 hover:bg-nav-pasa hover:text-nav-fuerte [&[aria-current=page]]:font-semibold [&[aria-current=page]]:text-nav-fuerte [&[aria-current=page]]:[background-color:var(--nav-activo)]" href=${Ve} onClick=${Ye(`/proyectos/${m.codigo}`)} title=${m.titulo}><${Cr} code=${m.codigo} family=${m.familia} size="sm" /><span class="flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap group-[[data-plegado]]/side:hidden">${m.titulo}</span></a></li>`)}
              </ul>
            </div>`:null}
    </nav>
    <div class="group/shell-user flex flex-wrap items-center gap-x-2 gap-y-1 px-1.5 pt-2.5 border-t [border-color:rgb(255_255_255_/_16%)] group-[[data-plegado]]/side:justify-center group-[[data-plegado]]/side:px-0">
      <${Qo} name=${n} user=${i} />
      <span class="grid flex-1 min-w-0 group-[[data-plegado]]/side:hidden">
        <span class="overflow-hidden text-cuerpo font-semibold text-ellipsis whitespace-nowrap text-nav-fuerte">${n}</span>
        <span class="overflow-hidden text-nota text-ellipsis whitespace-nowrap text-nav-texto">${s}, ${i}</span>
      </span>
      <span class="flex gap-1 w-full group-[[data-plegado]]/side:hidden">${d?a`<${_} variant="ghost" onClick=${d}>Mi cuenta<//>`:null}
      <${_} variant="ghost" onClick=${l}>Salir<//></span>
    </div>
  </div>`}var lv="Panel de administración";function la(e){Y(()=>{document.title=`${e} · ${lv}`},[e])}var dv=[64,81,98,115,132,149,166,183,200,217,234,251,268];function Pd(){return a`<g fill="none" stroke="currentColor" stroke-width=".8">${dv.map(e=>a`<circle key=${e} cx="262" cy="196" r=${e} />`)}</g>`}function Dd(){return a`<svg viewBox="0 0 380 170" aria-hidden="true">${Pd()}</svg>`}function Id(){return a`<svg class="group/escena right-0 bottom-0 h-full w-auto overflow-visible absolute! [max-width:48%] max-sm:hidden" viewBox="0 0 380 170" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
    <g class="text-sol opacity-26">${Pd()}</g>
    <g class="[--d:0s] group-[&]/escena:animate-[sube-hoja_0.7s_var(--d,_0s)_var(--ease-suave)_both]"><g transform="rotate(-9 200 170)"><rect x="142" y="42" width="106" height="150" rx="3" fill="color-mix(in oklab, var(--brillo) 62%, var(--menu-2))" /><path d="M156 62h44M156 74h70" stroke="#fff" stroke-opacity=".28" stroke-width="2.5" stroke-linecap="round" /></g></g>
    <g class="[--d:.1s] group-[&]/escena:animate-[sube-hoja_0.7s_var(--d,_0s)_var(--ease-suave)_both]"><g transform="rotate(8 300 180)"><rect x="240" y="38" width="106" height="150" rx="3" fill="var(--sol)" /><path d="M306 58h26M288 70h44" stroke="var(--marca-tinta)" stroke-opacity=".3" stroke-width="2.5" stroke-linecap="round" /></g></g>
    <g class="[--d:.2s] group-[&]/escena:animate-[sube-hoja_0.7s_var(--d,_0s)_var(--ease-suave)_both]"><rect x="186" y="24" width="116" height="160" rx="3" fill="var(--marfil)" /><path d="M202 46h52" stroke="var(--menu-2)" stroke-width="4" stroke-linecap="round" /><path d="M202 58h84" stroke="var(--marca)" stroke-width="1" /><path d="M202 72h84M202 82h76M202 92h84M202 102h58" stroke="var(--menu-2)" stroke-opacity=".2" stroke-width="2.5" stroke-linecap="round" /><path d="M202 156v-14M213 156v-24M224 156v-19M235 156v-32" stroke="var(--brillo)" stroke-width="5" /><path d="M200 157h42" stroke="var(--menu-2)" stroke-opacity=".35" /></g>
    <g class="[transform-box:fill-box] [transform-origin:center] animate-[sello_0.5s_0.7s_var(--ease-suave)_both]"><path d="M270 138l-7 30 10-5 7 8 5-30zM290 138l8 30-10-5-7 8-5-30z" fill="color-mix(in oklab, var(--marca) 82%, black)" /><path d="M302.5 124Q306.6 128.7 301.1 131.7Q303.4 137.5 297.2 138.5Q297.4 144.7 291.2 143.5Q289.2 149.4 283.9 146.2Q280 151 276.1 146.2Q270.8 149.4 268.8 143.5Q262.6 144.7 262.8 138.5Q256.6 137.5 258.9 131.7Q253.4 128.7 257.5 124Q253.4 119.3 258.9 116.3Q256.6 110.5 262.8 109.5Q262.6 103.3 268.8 104.5Q270.8 98.6 276.1 101.8Q280 97 283.9 101.8Q289.2 98.6 291.2 104.5Q297.4 103.3 297.2 109.5Q303.4 110.5 301.1 116.3Q306.6 119.3 302.5 124z" fill="var(--marca)" /><circle cx="280" cy="124" r="17.5" fill="none" stroke="var(--marfil)" stroke-opacity=".75" /><path d="M272 124.5l5.5 5.5 10.5-11.5" fill="none" stroke="var(--marfil)" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" /></g>
  </svg>`}function Bd(){return a`<svg width="92" height="70" viewBox="0 0 120 90" aria-hidden="true"><path d="M14 26a8 8 0 0 1 8-8h22l9 10h38a8 8 0 0 1 8 8v34a8 8 0 0 1-8 8H22a8 8 0 0 1-8-8z" fill="var(--compa)" /><rect x="28" y="30" width="58" height="40" rx="6" fill="var(--superficie)" stroke="var(--linea)" /><path d="M9 48a7 7 0 0 1 7-6h81a7 7 0 0 1 7 8l-4 21a8 8 0 0 1-8 7H21a8 8 0 0 1-8-7z" fill="color-mix(in oklab, var(--s1) 22%, var(--superficie))" /><circle cx="86" cy="52" r="15" fill="var(--superficie)" stroke="var(--accion)" stroke-width="5" /><path d="M97 63l11 11" stroke="var(--accion)" stroke-width="7" stroke-linecap="round" /></svg>`}var eo="pagina-titulo",pv=new Set(["proyectos","documentos","entradas","propuestas","verificacion","usuarios","auditoria","salud","grafos","indicadores","servidor"]);function J({title:e,description:o,badges:r,meta:t,help:n,actions:i,mark:s,cover:l,children:d}){la(e);let p=lo().split("?")[0]?.split("/")[1]??"",c=pv.has(p)?p:p==="cuenta"?"usuarios":"inicio";return a`<section class="max-w-6xl mx-auto [container-type:inline-size] animate-[aparece_0.18s_var(--ease-suave)_both]">
    <header class=${l?"group/page-header group/page-header-portada relative flex flex-wrap items-center gap-x-3.5 gap-y-3 min-h-38 mb-4 px-6 py-5 [overflow:clip] rounded-xl border-linea/70 border-0 [background:radial-gradient(26rem_16rem_at_84%_0,_var(--brillo),_transparent_74%),_linear-gradient(100deg,_var(--menu-1),_var(--menu-2))] text-white [box-shadow:var(--sombra)] [:where(&>*)]:relative supports-[color:color-mix(in_lab,_red,_red)]:[background:radial-gradient(26rem_16rem_at_84%_0,_color-mix(in_oklab,_var(--brillo)_34%,_transparent),_transparent_74%),_linear-gradient(100deg,_var(--menu-1),_var(--menu-2))]":"group/page-header relative flex flex-wrap items-center gap-x-3.5 gap-y-3 mb-4 px-4.5 py-3.5 [overflow:clip] border rounded-xl border-linea/70 [background:linear-gradient(100deg,_var(--accion-tenue),_var(--superficie)_46%,_var(--compa))] [:where(&>*)]:relative"} data-portada=${l?"":void 0}>
      ${l?null:a`<span class="top-0 right-0 h-full w-88 overflow-hidden text-marca pointer-events-none absolute! [max-width:60%] opacity-55 [mask-image:linear-gradient(to_left,_black_25%,_transparent)] [&_svg]:absolute [&_svg]:right-0 [&_svg]:bottom-0 [&_svg]:h-42.5 [&_svg]:w-95 [&_svg]:max-w-none" aria-hidden="true"><${Dd} /></span>`}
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
    <div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">${d}</div>
  </section>`}function cv(e){e.preventDefault(),ea(document,eo)}function qd({groups:e,crumbs:o=[],counts:r={},creates:t=[],current:n,userName:i,userId:s,roleName:l,notice:d,search:p,theme:c,onTheme:u,onSignOut:f,onAccount:m,unread:v=0,children:b}){let g=n.split("?")[0]??n,x=q=>q==="/"?g==="/":g===q||g.startsWith(`${q}/`),h=Re(null),y=Re(null),C=()=>{h.current?.open&&h.current.close()};Y(C,[n]);let k=go(Po,q=>q.folded),w=go(Po,q=>q.pinned),K=(q,T)=>a`<${Ld}
      idPrefix=${q}
      groups=${e}
      counts=${r}
      isCurrent=${x}
      userName=${i}
      userId=${s}
      roleName=${l}
      onSignOut=${f}
      onAccount=${m}
      onClose=${T}
      folded=${k&&!T}
      onFold=${Jl}
      pinned=${w}
    />`,I=[...e.flatMap(q=>q.items.map(T=>({group:"Ir a",label:T.label,path:T.path}))),...t.map(q=>({group:"Crear",...q}))];return a`<div class="grid min-h-dvh [grid-template:'side_topbar'_3.25rem_'side_notice'_auto_'side_main'_1fr_/_14.25rem_minmax(0,_1fr)] print:block [&[data-menu=plegado]]:[grid-template-columns:4.5rem_minmax(0,_1fr)] max-[59.99rem]:[grid-template:'topbar'_3.25rem_'notice'_auto_'main'_1fr_/_minmax(0,_1fr)] max-[59.99rem]:[&[data-menu=plegado]]:[grid-template:'topbar'_3.25rem_'notice'_auto_'main'_1fr_/_minmax(0,_1fr)]" data-menu=${k?"plegado":void 0}>
    <a href=${Ve} class="fixed top-3 left-3 z-50 px-3 py-2 rounded-lg bg-superficie font-semibold text-accion shadow-alta -translate-y-24 focus:translate-y-0 print:hidden" onClick=${cv}>Saltar al contenido</a>
    <aside class="sticky top-2.5 m-2.5 mr-0 overflow-y-auto rounded-xl [background:linear-gradient(175deg,_var(--menu-2),_var(--menu-1)_70%)] shadow-alta [height:calc(100dvh_-_1.25rem)] [grid-area:side] max-[59.99rem]:hidden print:hidden!">${K("nav",void 0)}</aside>
    <dialog
      class="h-dvh max-w-none m-0 p-0 overflow-y-auto border-0 [border-top-right-radius:var(--radius-xl)] [border-bottom-right-radius:var(--radius-xl)] [background:linear-gradient(170deg,_var(--menu-2),_var(--menu-1)_62%)] [max-height:none] [width:min(16rem,_86vw)] backdrop:bg-velo open:animate-[cajon_0.22s_var(--ease-suave)_both]"
      id="kb-menu"
      aria-label="Menú"
      ref=${h}
      onClick=${q=>{q.target===q.currentTarget&&C()}}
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
                ${o.map((q,T)=>a`<li key=${`${T}-${q.label}`}>
                    ${T===o.length-1?a`<span aria-current="page">${q.label}</span>`:q.to?a`<a href=${Ve} onClick=${Ye(q.to)}>${q.label}</a>`:a`<span>${q.label}</span>`}
                  </li>`)}
              </ol>
            </nav>`:a`<span class="flex-1 min-w-0 max-[59.99rem]:[&_li:not(:last-child)]:hidden max-[59.99rem]:[&_li::before]:hidden max-[79.99rem]:[&_li:not(:nth-last-child(-n+2))]:hidden max-[79.99rem]:[&_li:nth-last-child(2)::before]:hidden [&_ol]:flex [&_ol]:items-center [&_ol]:gap-1.5 [&_li]:inline-flex [&_li]:items-center [&_li]:gap-1.5 [&_li]:last:[flex-shrink:1] [&_li+li::before]:[content:var(--texto-barra)] [&_li]:last:min-w-0 [&_ol]:p-0 [&_ol]:list-none [&_ol]:overflow-hidden [&_[aria-current=page]]:overflow-hidden [&_ol]:text-nota [&_ol]:whitespace-nowrap [&_li]:text-tenue [&_li+li::before]:text-linea [&_a]:text-suave [&_a]:no-underline [&_a]:hover:text-accion [&_a]:hover:underline [&_[aria-current=page]]:font-semibold [&_[aria-current=page]]:text-ellipsis [&_[aria-current=page]]:whitespace-nowrap [&_[aria-current=page]]:text-tinta [&_li]:shrink-0"></span>`}
      <div class="flex [flex-shrink:1] w-full max-w-68 min-w-9 ml-auto max-[40rem]:justify-center max-[40rem]:w-9 max-[40rem]:px-0" role="search" aria-label="Buscar en la base">
        <${kd} find=${p.find} onGo=${p.onGo} allPath=${p.allPath} shortcuts=${I} />
      </div>
      <${oa} id="menu-crear" label="Crear" icon="crear" items=${t.map(q=>({key:q.path,label:q.label,to:q.path}))} />
      <a
        href=${Ve}
        onClick=${Ye("/avisos")}
        class="relative inline-flex items-center justify-center h-7.5 w-7.5 border border-transparent rounded-md bg-transparent text-tenue transition-colors hover:text-tinta shrink-0"
        aria-label=${v?`Avisos: ${v} sin leer`:"Avisos"}
        aria-current=${n==="/avisos"?"page":void 0}
      >
        <${Ce} name="campana" size=${18} />
        ${v?a`<span key=${v} class="absolute -top-0.5 right-0 min-w-4 px-1 rounded-full bg-marca leading-4 text-[0.6875rem] font-semibold tabular-nums text-center text-marca-tinta animate-salta" aria-hidden="true">${v>99?"99+":v}</span>`:null}
      </a>
      <${ed} value=${c} onChange=${u} />
    </header>
    ${d?a`<div class="group/banner-warn py-2.5 px-5 border-t-0 border-x-0 rounded-none bg-aviso-tenue [grid-area:notice] max-[59.99rem]:px-4" role="status">
            <p>${d.text}${d.action?a` <${W} to=${d.action.to}>${d.action.label}<//>`:null}</p>
          </div>`:null}
    <main class="min-w-0 px-5 pt-1.5 pb-10 [grid-area:main] max-[59.99rem]:px-4 max-[40rem]:px-3" data-seccion=${g.split("/")[1]||"inicio"}>
      ${b}
    </main>
  </div>`}function D(e){let[o,r]=$({data:void 0,error:null,loading:e!==null}),[t,n]=$(0);Y(()=>{if(e===null){r(l=>l.loading?{...l,loading:!1}:l);return}let s=!0;return r(l=>({...l,error:null,loading:!0})),M.get(e).then(l=>{s&&r({data:l,error:null,loading:!1})},l=>{s&&r({data:void 0,error:Le(l),loading:!1})}),()=>{s=!1}},[e,t]);let i=et(()=>n(s=>s+1),[]);return{...o,reload:i}}var Tr=new Map,Od="kb-borrador:";function da(e){let o=Se.get().session?.user.user;return o?`${Od}${o}|${e}`:void 0}function Md(e){let o=da(e);if(o)try{let r=sessionStorage.getItem(o);return r===null?void 0:{value:JSON.parse(r)}}catch{return}}function uv(e,o){let r=da(e);if(r)try{sessionStorage.setItem(r,JSON.stringify(o))}catch{}}function yi(e){let o=da(e);if(o)try{sessionStorage.removeItem(o)}catch{}}function Nd(e){try{return Object.keys(sessionStorage).filter(o=>o.startsWith(e))}catch{return[]}}function mv(e,o){if(Tr.has(e))return Tr.get(e);let r=Md(e);return r?r.value:o}function fv(e,o,r){Tr.set(e,o),r!==void 0&&JSON.stringify(o)===JSON.stringify(r)?yi(e):uv(e,o)}function gv(e){Se.get().session&&(Tr.delete(e),yi(e))}function pa(){Tr.clear();for(let e of Nd(Od))try{sessionStorage.removeItem(e)}catch{}}function jd(e,o){let r=da(e);if(!r)return[];let t=r.slice(0,r.length-e.length);return Nd(r).map(n=>n.slice(t.length)).filter(n=>!n.startsWith(o)).flatMap(n=>{let i=Md(n);return i?[{key:n,value:i.value}]:[]})}function Fd(e){for(let o of e)Tr.delete(o),yi(o)}function Te(e,o){let[r,t]=$(()=>e?mv(e,o):o);return Y(()=>{e&&fv(e,r,o)},[e,r]),Y(()=>()=>{e&&gv(e)},[e]),[r,t]}function lt(e){try{e(sessionStorage)}catch{}}async function ca(e){let o=await xo("GET","/me",{token:e});return lt(r=>r.setItem(Go,e)),Se.set({session:{token:e,user:o}}),o}async function zd(){try{return(await xo("GET","/session",{anonymous:!0}))?.modo==="contrasena"?"contrasena":"token"}catch{return"token"}}async function Ud(e,o,r){let n=await xo("POST","/session",{anonymous:!0,json:r?{usuario:e,contrasena:o,codigo:r}:{usuario:e,contrasena:o}});return lt(i=>i.setItem(Go,n.token)),Se.set({session:xi(n)}),n.usuario}function xi(e){return{token:e.token,user:e.usuario,mustChange:e.debe_cambiar,mustEnroll:e.configurar_segundo_factor}}async function Vd(e,o){let r=await xo("PUT","/me/contrasena",{json:{actual:e,nueva:o}});dt(xi(r))}async function Hd(e){let o=await xo("POST","/me/segundo-factor/confirmar",{json:{codigo:e}});return dt(xi(o)),o.codigos_respaldo}function dt(e){let o=Se.get().session;if(!o)return;let r={...o,...e};e.token&&lt(t=>t.setItem(Go,r.token)),Se.set({session:r})}function ua(){let e=Se.get().session;So(e)&&xo("DELETE","/session",{token:e?.token}).catch(()=>{}),lt(o=>o.removeItem(Go)),Se.set({session:null,signIn:null}),pa(),yo(null),Ie("/login")}function wi(){let e="";return lt(o=>{e=o.getItem(Go)??""}),e}function ye(){return go(Se,e=>e.session)}function Gd(){return go(Se,e=>e.signIn)}var bv=6e3,$v=1;function V(e){let o=$v++;Se.set(r=>({toasts:[...r.toasts,{...e,id:o}]})),e.kind!=="error"&&setTimeout(()=>ki(o),bv)}function ki(e){Se.set(o=>({toasts:o.toasts.filter(r=>r.id!==e)}))}function Kd(){return go(Se,e=>e.toasts)}function Qd(){return a`<svg class="w-full max-w-md mx-auto max-md:h-36" viewBox="0 0 600 500" aria-hidden="true">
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
  </svg>`}function Wd(){la("Ingresar");let e=Gd(),[o,r]=$(null),[t,n]=$(e?.user??""),[i,s]=$(""),[l,d]=$(""),[p,c]=$(""),[u,f]=$(!1),[m,v]=$(!1),[b,g]=$(null);Y(()=>{zd().then(r)},[]);let x=o==="contrasena",h=x?t.trim()!==""&&i!==""&&(!u||p.trim()!==""):l.trim()!=="",y=async k=>{if(k.preventDefault(),!(m||!h)){v(!0),g(null);try{let w=x?await Ud(t.trim(),i,u?p.trim():void 0):await ca(l.trim());V({kind:"ok",title:`Sesión iniciada como ${w.name}`})}catch(w){if(v(!1),w instanceof ce&&w.code==="TOTP_REQUIRED"){f(!0);return}g(Le(w)),c(""),u||s("")}}},C=x?a`<${E} id="usuario" label="Usuario">
          <${O} id="usuario" value=${t} onInput=${n} autocomplete="username" required autofocus=${t===""} />
        <//>
        <${E} id="contrasena" label="Contraseña">
          <${O} id="contrasena" type="password" value=${i} onInput=${s} autocomplete="current-password" required autofocus=${t!==""} />
        <//>
        ${u?a`<${E}
                id="codigo"
                label="Código de verificación"
                hint="Los 6 números de su aplicación de autenticación, o uno de sus códigos de respaldo."
              >
                <${O} id="codigo" value=${p} onInput=${c} autocomplete="one-time-code" maxLength=${12} describedBy="codigo-hint" required autofocus />
              <//>`:null}`:a`<${E} id="token" label="Token de administrador o de revisor" hint="Pegue el token que recibió al crear su usuario. Se guarda solo en esta pestaña.">
        <${O} id="token" type="password" value=${l} onInput=${d} autocomplete="off" describedBy="token-hint" required autofocus />
      <//>`;return a`<main class="grid min-h-dvh [background:radial-gradient(36rem_28rem_at_46%_6%,_var(--brillo),_transparent_72%),_linear-gradient(165deg,_var(--menu-2),_var(--menu-1)_75%)] supports-[color:color-mix(in_lab,_red,_red)]:[background:radial-gradient(36rem_28rem_at_46%_6%,_color-mix(in_oklab,_var(--brillo)_30%,_transparent),_transparent_72%),_linear-gradient(165deg,_var(--menu-2),_var(--menu-1)_75%)] max-md:[grid-template-rows:auto_1fr] md:[grid-template-columns:minmax(0,_1.05fr)_minmax(0,_1fr)]">
    <div class="flex flex-col justify-between gap-6 px-8 pt-10 overflow-hidden text-white max-md:px-5 max-md:pt-6">
      <div class="grid gap-1">
        <p class="flex items-center gap-2.5 text-destacado font-titulo"><${sa} />Base de conocimiento</p>
        <p class="mt-5 leading-10 font-titulo text-[2rem] [max-width:18ch] [text-wrap:balance] max-md:hidden">Lo que el equipo sabe, revisado y a mano</p>
        <p class="text-white [max-width:38ch] max-md:hidden">Proyectos, decisiones y correcciones en un solo lugar, con el sello de quien las comprobó.</p>
      </div>
      <${Qd} />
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
      ${b?a`<${R} ...${b} />`:null}
      ${o===null?a`<${U} label="Preparando el ingreso" />`:C}
      <${_} type="submit" busy=${m} disabled=${o===null||!h}>Ingresar<//>
    </form>
    </div>
  </main>`}function Pe({title:e,children:o}){return a`<div class="px-5 py-6 border-dashed border rounded-xl border-control/40 bg-superficie text-center text-suave [&>svg]:mx-auto [&>svg]:mb-2 group-[&]/listing:border-0 group-[&]/listing:border-t group-[&]/listing:rounded-none group-[&]/listing:border-linea group-[&]/listing:shadow-none group-[[aria-busy=true]]/results:[cursor:progress] group-[[aria-busy=true]]/results:opacity-60"><${Bd} />
    <p class="font-semibold text-tinta">${e}</p>
    ${o?a`<div class="mt-1.5">${o}</div>`:null}
  </div>`}var vv={idle:"",copied:"Copiado al portapapeles.",manual:"El navegador no permitió copiar: el texto quedó seleccionado; cópielo con Ctrl+C."};function ao({id:e,label:o,value:r,autofocus:t=!1}){let n=Re(null),[i,s]=$("idle");Y(()=>{t&&n.current?.focus()},[]);let l=async()=>{try{await navigator.clipboard.writeText(r),s("copied")}catch{n.current?.select(),s("manual")}};return a`<div class="grid content-start gap-1 min-w-0" data-campo>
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
        onFocus=${d=>d.currentTarget.select()}
      />
      <${_} variant="secondary" onClick=${l}>${i==="copied"?"Copiado":"Copiar"}<//>
    </div>
    <p id=${`${e}-status`} class="wrap-anywhere text-nota text-tenue" aria-live="polite">${vv[i]}</p>
  </div>`}function Yd({codes:e,onDone:o}){return a`<div class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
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
  </div>`}var Xd=/^\d{1,3}(\.\d{1,3}){3}$/;function Jd(e,o){if(!e||!Xd.test(o))return;let r;try{r=new URL(e).hostname}catch{return}return Xd.test(r)?void 0:`${o} ${r}`}function Zd(e){return["Extraiga el archivo en C:\\ con «Extraer todo»: queda la carpeta C:\\kb-kit.","Haga doble clic en C:\\kb-kit\\instalar.cmd y siga lo que pide.",e==="oauth"?"Cierre y vuelva a abrir Claude Code; escriba /mcp, elija kb y entre con su usuario y su contraseña.":"Cierre y vuelva a abrir Claude Code: el instalador le pide su token de la base, que le entrega el administrador."]}function ep(e,o){let r=new Map((o?.usuarios??[]).map(t=>[t.usuario,t]));return e.map(t=>{let n=r.get(t.user);return n?{...t,kitUsage:n}:{...t}})}function op(e,o){return e.filter(r=>(!o.idle||!!r.kitUsage?.sin_actividad)&&(!o.outdated||!!r.kitUsage?.desactualizado))}function rp(e,o){return!e||e.servicio?"—":e.kit?e.desactualizado?`${e.kit} (hay ${o})`:e.kit:"sin kit"}function tp({info:e,hostsLine:o,busy:r=!1,failure:t=null,onDownload:n}){let i=!!e?.servidor;return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="kit-titulo">
    <h2 id="kit-titulo" class="mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0">Instalar en mi PC</h2>
    <p>
      El kit conecta Claude Code con la base: las skills /kb:contexto, /kb:cerrar y /kb:doc, y la conexión con el servidor.
      ${e?a` Versión ${e.version}.`:null}
    </p>
    ${t?a`<${R} ...${t} />`:null}
    ${e&&!i?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Todavía no se puede descargar: falta la dirección del servidor en su configuración. Avísele al administrador.</p>`:null}
    ${e&&i?a`<ol class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            ${Zd(e.modo).map(s=>a`<li>${s}</li>`)}
          </ol>`:null}
    ${o?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
            Su PC todavía no encuentra el servidor por su nombre. Antes de instalar, agregue esta línea al archivo
            C:\\Windows\\System32\\drivers\\etc\\hosts (como administrador): <code>${o}</code>
          </p>`:null}
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} busy=${r} disabled=${!i} onClick=${n}>${e?`Descargar ${e.archivo}`:"Descargar el kit"}<//>
    </div>
  </section>`}var hv={neutral:"inline-flex items-center gap-1.5 min-h-5 px-2 rounded-full bg-hundido text-nota font-medium whitespace-nowrap text-suave",info:"inline-flex items-center gap-1.5 min-h-5 px-2 rounded-full bg-accion-tenue text-nota font-medium whitespace-nowrap text-accion-2",ok:"inline-flex items-center gap-1.5 min-h-5 px-2 rounded-full bg-ok-tenue text-nota font-medium whitespace-nowrap text-ok",warn:"inline-flex items-center gap-1.5 min-h-5 px-2 rounded-full bg-aviso-tenue text-nota font-medium whitespace-nowrap text-aviso",danger:"inline-flex items-center gap-1.5 min-h-5 px-2 rounded-full bg-error-tenue text-nota font-medium whitespace-nowrap text-error",brand:"inline-flex items-center gap-1.5 min-h-5 px-2 rounded-full bg-accion text-nota font-medium whitespace-nowrap text-accion-texto"};function Z({tone:e="neutral",dot:o=!1,children:r}){return a`<span class=${hv[e]}>${o?a`<span class="w-1.5 h-1.5 rounded-full bg-current shrink-0" aria-hidden="true"></span>`:null}${r}</span>`}function ap({sessions:e,tokenExpires:o,busy:r,failure:t,onCloseOthers:n}){let i=e.filter(s=>!s.actual).length;return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="sesiones-titulo">
    <${P} level=${2} id="sesiones-titulo">Sesiones abiertas<//>
    ${t?a`<${R} ...${t.error} />`:null}
    <ul class="grid gap-1 p-0 list-none">
      ${e.map(s=>a`<li key=${`${s.abierta}-${s.direccion}`}>
          ${s.actual?a`<${Z} tone="info">Esta sesión<//> `:null}desde${" "}
          <code class="wrap-anywhere">${s.direccion||"dirección desconocida"}</code> · abierta el ${ee(s.abierta)} · vence el${" "}
          ${ee(s.vence)}
        </li>`)}
    </ul>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Cerrar las demás no cierra Claude Code: su ingreso no es una sesión del panel. Cambiar la contraseña cierra todo.
      ${o?` Su token personal vence el ${Oe(o)}.`:""}
    </p>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} variant="secondary" busy=${r} disabled=${i===0} onClick=${n}>
        ${i===0?"No hay otras sesiones":`Cerrar las demás (${i})`}
      <//>
    </div>
  </section>`}var _v={pendiente:{tone:"warn",label:"Pendiente"},aprobada:{tone:"ok",label:"Aprobada"},rechazada:{tone:"danger",label:"Rechazada"}};function ma({returned:e,proposals:o,total:r}){return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="devueltas-titulo">
      <${P} level=${2} id="devueltas-titulo">Devueltas a usted<//>
      ${e.length?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Un revisor las devolvió: corríjalas desde Claude Code y vuelven a la cola de verificación.</p>
              <ul class="grid gap-1 p-0 list-none">
                ${e.map(t=>a`<li key=${t.id}>
                    <code class="wrap-anywhere">${t.id}</code> · ${t.titulo}
                    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Devuelta por ${t.devuelta_por||"un revisor"}${t.fecha?` el ${Oe(t.fecha)}`:""}: ${t.motivo}</p>
                  </li>`)}
              </ul>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Nada devuelto.</p>`}
    </section>
    <section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="propuestas-titulo">
      <${P} level=${2} id="propuestas-titulo">Mis propuestas<//>
      ${o.length?a`<ul class="grid gap-1 p-0 list-none">
                ${o.map(t=>{let n=_v[t.estado_propuesta]??{tone:"neutral",label:t.estado_propuesta};return a`<li key=${t.id}>
                    <${Z} tone=${n.tone} dot=${!0}>${n.label}<//> <code class="wrap-anywhere">${t.id}</code> · ${t.titulo}
                    ${t.resolucion?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${t.fecha_revision?`${Oe(t.fecha_revision)}: `:""}${t.resolucion}</p>`:null}
                  </li>`})}
              </ul>
              ${r>o.length?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Se muestran las ${o.length} más recientes de ${r}.</p>`:null}`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Todavía no propuso cambios.</p>`}
    </section>`}var pt={codigos:{label:"Nuevos códigos de respaldo",submit:"Generar códigos nuevos",note:"Los anteriores dejan de servir y los nuevos se muestran una sola vez."},quitar:{label:"Quitar el segundo factor",submit:"Quitar el segundo factor",note:"Para cambiar de teléfono: quítelo y configure uno nuevo en esta misma página."}};function np({left:e,required:o,busy:r,failure:t,onSubmit:n}){let[i,s]=$(null),[l,d]=$(""),[p,c]=$(""),u=t?.fields??{},f=v=>{s(v),d(""),c("")},m=v=>{v.preventDefault(),i&&l&&p.trim()&&n(i,l,p.trim())};return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="segundo-factor-titulo">
    <${P} level=${2} id="segundo-factor-titulo">Verificación en dos pasos<//>
    <p>Activa: el ingreso pide el código de su aplicación. ${ra(e)} sin usar.</p>
    ${i?a`<form class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" onSubmit=${m}>
            <${P} level=${3}>${pt[i].label}<//>
            <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
              ${pt[i].note}${i==="quitar"&&o?" Su rol lo exige: el próximo ingreso le pide uno nuevo.":""}
            </p>
            ${t?a`<${R} ...${t.error} />`:null}
            <${E} id="factor-contrasena" label="Su contraseña" error=${u.contrasena??""}>
              <${O}
                id="factor-contrasena"
                type="password"
                value=${l}
                onInput=${d}
                autocomplete="current-password"
                invalid=${!!u.contrasena}
                required
                autofocus
              />
            <//>
            <${E} id="factor-codigo" label="Código de la aplicación o uno de respaldo" error=${u.codigo??""}>
              <${O} id="factor-codigo" value=${p} onInput=${c} autocomplete="one-time-code" invalid=${!!u.codigo} required />
            <//>
            <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
              <${_} type="submit" variant=${i==="quitar"?"danger":"primary"} busy=${r} disabled=${!l||!p.trim()}>
                ${pt[i].submit}
              <//>
              <${_} variant="secondary" disabled=${r} onClick=${()=>f(null)}>Cancelar<//>
            </div>
          </form>`:a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
            <${_} variant="secondary" onClick=${()=>f("codigos")}>${pt.codigos.label}<//>
            <${_} variant="danger" onClick=${()=>f("quitar")}>${pt.quitar.label}<//>
          </div>`}
  </section>`}function ip({side:e,path:o,label:r}){return a`<svg class="block h-auto w-44 max-w-full rounded-lg" viewBox=${`0 0 ${e} ${e}`} role="img" aria-label=${r} shape-rendering="crispEdges">
    <rect width=${e} height=${e} fill="#ffffff" />
    <path d=${o} fill="#000000" />
  </svg>`}function sp({required:e,setup:o,busy:r,failure:t,onStart:n,onConfirm:i}){let[s,l]=$(""),d=p=>{p.preventDefault(),s.trim()&&i(s.trim())};return o?a`<form class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" onSubmit=${d} aria-labelledby="segundo-factor-titulo">
    <${P} level=${2} id="segundo-factor-titulo">Verificación en dos pasos<//>
    <ol class="grid gap-1.5 pl-5 list-decimal">
      <li>Instale en su teléfono Google Authenticator o Microsoft Authenticator.</li>
      <li>En la aplicación, toque «+» y escanee este código QR.</li>
      <li>Escriba el código de 6 números que muestra la aplicación.</li>
    </ol>
    <${ip} side=${o.qr.lado} path=${o.qr.trazo} label=${`Código QR para agregar ${o.emisor} (${o.cuenta}) a la aplicación`} />
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Si no puede escanearlo, elija «Ingresar una clave de configuración» (o «Introducir clave»): como nombre,${" "}
      <strong>${o.emisor} (${o.cuenta})</strong>; como clave, la de abajo; tipo «Basada en el tiempo».
    </p>
    <${ao} id="clave-segundo-factor" label="Clave de configuración" value=${o.clave} autofocus />
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Desde el teléfono, este enlace abre la aplicación con la cuenta ya cargada: <a href=${o.enlace}>agregar a la aplicación</a>.</p>
    ${t?a`<${R} ...${t.error} />`:null}
    <${E} id="codigo-segundo-factor" label="Código de la aplicación" error=${t?.fields.codigo??""}>
      <${O}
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
      ${t?a`<${R} ...${t.error} />`:null}
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${_} busy=${r} onClick=${n}>Configurar el segundo factor<//>
      </div>
    </section>`}var yv=new Set(["docm","dotm","xlsm","xltm","xlam","pptm","potm","ppsm","sldm"]),lp=/^\d{4}-\d{2}-\d{2}$/,dp=new Intl.NumberFormat("es",{maximumFractionDigits:1}),Wo=2e3,fa=20,pp=200,xv=8e3;function cp(e){return new URLSearchParams({text:e.trim()}).toString().length-5<=xv}var up="Tiene demasiados símbolos o tildes para enviarlo con el archivo: acórtelo, o complételo después en la ficha.";function mp(e){let o=e.lastIndexOf(".");return o>0?e.slice(o+1).toLowerCase():""}function Ei(e){let o=e.split(/[\\/]/).pop()??e,r=mp(o);return(r?o.slice(0,-(r.length+1)):o).replace(/[_]+/g," ").replace(/\s+/g," ").trim()}function co(e){return typeof e!="number"||!Number.isFinite(e)?"—":e<1024?`${e} B`:e<1024*1024?`${dp.format(e/1024)} KB`:`${dp.format(e/(1024*1024))} MB`}function fp(e,{formatos:o,maxBytes:r}){let t=mp(e.name);if(e.name.length>pp)return`El nombre del archivo tiene más de ${pp} caracteres: acórtelo antes de subirlo.`;if(yv.has(t))return`.${t} es un formato con macros: no se acepta.`;if(!o.includes(t))return`No se aceptan archivos .${t||"(sin extensión)"}. Se aceptan: ${o.join(", ")}.`;if(e.size===0)return"El archivo está vacío.";if(e.size>r)return`Pesa ${co(e.size)} y el máximo es ${co(r)}.`}function gp(e="",o=""){return{proyecto:e,modulo:o,titulo:"",resumen:"",version:"1",fecha:"",clase:"",responsable:"",revisar_el:""}}function bp(e,o,r){let t={},n=o?fp(o,r):"Elija el archivo.";n&&(t.archivo=n),e.proyecto||(t.proyecto="Elija el proyecto.");let i=e.titulo.trim()||(o?Ei(o.name):"");return o&&(i.length<3||i.length>120)&&(t.titulo="Escriba un título de 3 a 120 caracteres."),e.resumen.trim().length>Wo?t.resumen=`Escriba hasta ${Wo} caracteres.`:cp(e.resumen)||(t.resumen=up),e.version.trim().length>fa&&(t.version=`Escriba hasta ${fa} caracteres.`),e.fecha&&!lp.test(e.fecha)&&(t.fecha="Indique una fecha."),e.revisar_el&&!lp.test(e.revisar_el)&&(t.revisar_el="Indique una fecha."),t}function Si(e){return typeof e=="string"&&/^\d+$/.test(e)?String(Number(e)+1):void 0}function $p(e,o,r,t){let n={},i=o?fp(o,r):"Elija el archivo de la nueva versión.";i&&(n.archivo=i);let s=e.version.trim();return!s&&Si(t)===void 0?n.version=`La versión actual es «${String(t)}»: indique la nueva.`:s&&s===String(t)?n.version=`La versión ${s} ya es la actual.`:s.length>fa&&(n.version=`Escriba hasta ${fa} caracteres.`),e.notas.trim().length>Wo?n.notas=`Escriba hasta ${Wo} caracteres.`:cp(e.notas)||(n.notas=up),n}function Ci(e){let o=new URLSearchParams;for(let[r,t]of Object.entries(e))t.trim()&&o.set(r,t.trim());return o.toString()}function vp(e,o){return`/documents?${Ci({project:e.proyecto,fileName:o,modulo:e.modulo,titulo:e.titulo,resumen:e.resumen,version:e.version,fecha_documento:e.fecha,clase:e.clase??"",responsable:e.responsable??"",revisar_el:e.revisar_el??""})}`}function hp(e,o,r){return`/documents/${e}/versions?${Ci({fileName:r,version:o.version,notas:o.notas})}`}function _p(e,o){return o?`/documents/${e}/archivo?${Ci({commit:o})}`:`/documents/${e}/archivo`}function ct(e){let o=/filename\*=UTF-8''([^;]+)/i.exec(e)?.[1];if(!o)return"documento";try{return decodeURIComponent(o)}catch{return"documento"}}function cr(e,o){let r=URL.createObjectURL(e),t=document.createElement("a");t.href=r,t.download=o,document.body.append(t),t.click(),t.remove(),setTimeout(()=>URL.revokeObjectURL(r),0)}function xe(e,o=(r,t)=>t){let[r,t]=$(!1),[n,i]=$(null);return{busy:r,failure:n,clear:()=>i(null),submit:async(...l)=>{t(!0),i(null);try{return await e(...l)}catch(d){let p=d instanceof ce?d.suggestion:void 0;i(o(d,{error:Le(d),fields:Sl(d),similar:Kt(d),...p?{suggestion:p}:{}}));return}finally{t(!1)}}}}function ae(e){let[o,r]=$(!1);return{busy:o,run:async(...n)=>{r(!0);try{return await e(...n)}catch(i){let{title:s,detail:l,requestId:d}=Le(i);V({kind:"error",title:s,detail:l,reference:d});return}finally{r(!1)}}}}function ga({user:e,until:o,onSaved:r}){let[t,n]=$(o??""),i=ae(async s=>{await M.put(`/users/${encodeURIComponent(e)}/ausencia`,s?{hasta:s}:{}),V({kind:"ok",title:s?`Ausente hasta el ${fe(s)}`:"De vuelta",detail:s?"Lo nuevo de sus proyectos va al suplente.":"Lo nuevo vuelve a llegarle."}),r()});return a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <${E} id="ausencia-hasta" label="Ausente hasta (incluido)" hint="Mientras tanto, lo nuevo de sus proyectos lo recibe el revisor suplente.">
      <${O} id="ausencia-hasta" type="date" value=${t} onInput=${n} describedBy="ausencia-hasta-hint" />
    <//>
    <span class="group/actions flex flex-wrap items-center gap-2">
      <${_} variant="secondary" size="sm" busy=${i.busy} disabled=${!t} onClick=${()=>i.run(t)}>Marcar la ausencia<//>
      ${o?a`<${_} variant="ghost" size="sm" disabled=${i.busy} onClick=${()=>i.run(void 0)}>Terminar la ausencia<//>`:null}
    </span>
  </div>`}function yp(){let e=ye(),[o,r]=$(""),[t,n]=$(""),[i,s]=$(""),[l,d]=$(""),[p,c]=$(null),[u,f]=$(null),m=!!e?.mustEnroll,v=!!e?.mustChange||m,b=So(e)&&!v,g=D(b?"/me/cuenta":null),x=D(b?"/me/sessions":null),h=D(b?"/me/propuestas":null),y=D(b?"/me/devueltas":null),C=b&&le(e?.user.role??"","revisor"),k=D(C?"/me":null),w=xe(async()=>{let{cerradas:Q}=await M.post("/me/sessions/close-others");V({kind:"ok",title:Q===1?"Se cerró la otra sesión":`Se cerraron ${Q} sesiones`,detail:"Esta sigue abierta."}),x.reload()}),K=xe(async(Q,se,_e)=>{if(Q==="codigos"){let B=await M.post("/me/segundo-factor/codigos",{contrasena:se,codigo:_e});f(B.codigos_respaldo);return}await M.post("/me/segundo-factor/quitar",{contrasena:se,codigo:_e}),V({kind:"ok",title:"Se quitó su segundo factor",detail:"Puede configurar uno nuevo ahora mismo, en esta página."}),g.reload()}),I=D(e&&!v?"/me/kit/info":null),q=xe(async()=>{let Q=await M.download("/me/kit");cr(Q.blob,I.data?.archivo??"kb-kit.zip")}),T=a`<${tp}
    info=${I.data??null}
    hostsLine=${Jd(I.data?.servidor??null,location.hostname)}
    busy=${q.busy}
    failure=${q.failure?.error??I.error??null}
    onDownload=${()=>q.submit()}
  />`,G=xe(async()=>{c(await M.post("/me/segundo-factor"))}),A=xe(async Q=>{f(await Hd(Q)),c(null),V({kind:"ok",title:"Segundo factor configurado",detail:"Desde ahora, el ingreso pide el código de la aplicación."})}),S=xe(async()=>{await Vd(o,t),V({kind:"ok",title:"Contraseña cambiada",detail:"Las demás sesiones abiertas con su usuario se cerraron."});let Q=e?.user;Q&&Ie(ur(Q.role))});if(!So(e))return a`<${J} title="Mi cuenta">
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Este servidor entra al panel con el token de cada persona: las contraseñas se usan cuando las cuentas viven en la base de datos.</p>
      ${T}
    <//>`;let N=async Q=>{if(Q.preventDefault(),t!==i){d("No coincide con la contraseña nueva.");return}d(""),await S.submit()},F=S.failure?.fields??{};if(u)return a`<${J} title="Mi cuenta"><${Yd} codes=${u} onDone=${()=>{f(null),g.reload();let se=e?.user;m&&se&&Ie(ur(se.role))}} /><//>`;let oe=g.data,ge=m||oe&&oe.segundo_factor!=="activo"?a`<${sp}
          required=${m||!!oe?.segundo_factor_obligatorio}
          setup=${p}
          busy=${G.busy||A.busy}
          failure=${A.failure??G.failure}
          onStart=${()=>G.submit()}
          onConfirm=${Q=>A.submit(Q)}
        />`:oe?a`<${np}
            left=${oe.codigos_respaldo??0}
            required=${oe.segundo_factor_obligatorio}
            busy=${K.busy}
            failure=${K.failure}
            onSubmit=${(Q,se,_e)=>K.submit(Q,se,_e)}
          />`:null,j=b?a`${x.data?a`<${ap}
              sessions=${x.data.sesiones}
              tokenExpires=${e?.user.expires}
              busy=${w.busy}
              failure=${w.failure}
              onCloseOthers=${()=>w.submit()}
            />`:null}
      ${h.data&&y.data?a`<${ma} returned=${y.data.devueltas} proposals=${h.data.propuestas} total=${h.data.total} />`:null}
      ${k.data?a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="ausencia-titulo">
              <${P} level=${2} id="ausencia-titulo">Ausencia<//>
              <${ga} user=${k.data.user} until=${k.data.ausente_hasta} onSaved=${k.reload} />
            </section>`:null}
      ${[g,x,h,y].map(Q=>Q.error?a`<${R} ...${Q.error} onRetry=${Q.reload} />`:null)}`:null;return m?a`<${J} title="Mi cuenta">${ge}<//>`:a`<${J} title="Mi cuenta">
    ${e?.mustChange?a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status">
            <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Su contraseña es temporal</p>
            <p class="mt-0.5 text-nota">Elija una contraseña propia para seguir usando el panel.</p>
          </div>`:null}
    <form class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" onSubmit=${N}>
      <input type="text" name="usuario" autocomplete="username" value=${e?.user.user??""} readOnly=${!0} hidden=${!0} />
      ${S.failure?a`<${R} ...${S.failure.error} />`:null}
      <${E} id="actual" label=${e?.mustChange?"Contraseña temporal":"Contraseña actual"} error=${F.actual??""}>
        <${O} id="actual" type="password" value=${o} onInput=${r} autocomplete="current-password" invalid=${!!F.actual} required autofocus />
      <//>
      <${E}
        id="nueva"
        label="Contraseña nueva"
        hint="Al menos 12 caracteres, sin el nombre de usuario. Una frase de varias palabras es más fácil de recordar y más segura."
        error=${F.nueva??""}
      >
        <${O}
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
      <${E} id="repetida" label="Repita la contraseña nueva" error=${l}>
        <${O} id="repetida" type="password" value=${i} onInput=${s} autocomplete="new-password" invalid=${!!l} required />
      <//>
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${_} type="submit" busy=${S.busy} disabled=${o===""||t===""||i===""}>Cambiar la contraseña<//>
      </div>
    </form>
    ${ge}
    ${j}
    ${e?.mustChange?null:T}
  <//>`}var ba=40;function xp(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase()}function wv(e,o){let r=xp(o).split(/\s+/).filter(Boolean);return r.length?e.filter(t=>r.every(n=>xp(t.label).includes(n))):e}function $a({id:e,value:o,onChange:r,options:t,invalid:n=!1,describedBy:i,disabled:s=!1,placeholder:l="Escriba para buscar"}){let[d,p]=$(!1),[c,u]=$(""),[f,m]=$(0),v=Re(null),b=t.find(k=>k.value===o),g=wv(t,c),x=g.slice(0,ba);Y(()=>{if(!d)return;let k=w=>{v.current?.contains(w.target)||p(!1)};return document.addEventListener("mousedown",k),()=>document.removeEventListener("mousedown",k)},[d]),Y(()=>{d&&document.getElementById(`${e}-op-${f}`)?.scrollIntoView({block:"nearest"})},[f,d]);let h=()=>{s||d||(u(""),m(Math.max(0,t.slice(0,ba).findIndex(k=>k.value===o))),p(!0))},y=k=>{p(!1),k!==o&&r(k)},C=k=>{if(k.key==="ArrowDown"||k.key==="ArrowUp"){if(k.preventDefault(),!d){h();return}m((f+(k.key==="ArrowDown"?1:-1)+x.length)%Math.max(1,x.length))}else if(k.key==="Enter"&&d){k.preventDefault();let w=x[f];w&&y(w.value)}else k.key==="Escape"&&d?(k.preventDefault(),k.stopPropagation(),p(!1)):k.key==="Tab"&&p(!1)};return a`<div class="relative" ref=${v}>
    <input
      id=${e}
      class="min-h-8.5 w-full px-2.5 py-1 pr-7 border rounded-lg border-control bg-superficie text-tinta transition-colors appearance-none [background-image:linear-gradient(45deg,_transparent_50%,_var(--tenue)_50%),_linear-gradient(-45deg,_transparent_50%,_var(--tenue)_50%)] [background-size:5px_5px] [background-position:right_15px_top_50%,_right_10px_top_50%] [background-repeat:no-repeat] group-[&]/listing-tools:w-auto group-[&]/listing-tools:max-w-56 hover:border-tenue aria-invalid:border-error disabled:bg-hundido placeholder:text-tenue disabled:cursor-not-allowed disabled:opacity-70"
      role="combobox"
      aria-expanded=${d?"true":"false"}
      aria-controls=${`${e}-lista`}
      aria-autocomplete="list"
      aria-activedescendant=${d&&x.length?`${e}-op-${f}`:void 0}
      aria-invalid=${n?"true":void 0}
      aria-describedby=${i}
      disabled=${s}
      autocomplete="off"
      spellcheck=${!1}
      value=${d?c:b?.label??""}
      placeholder=${d?b?.label??l:l}
      onFocus=${h}
      onClick=${h}
      onInput=${k=>{p(!0),u(k.currentTarget.value),m(0)}}
      onKeyDown=${C}
    />
    ${d?a`<ul id=${`${e}-lista`} class="absolute [inset-inline:0px] [top:calc(100%_+_4px)] z-30 max-h-64 min-w-60 p-1 list-none overflow-y-auto border rounded-lg border-linea bg-superficie shadow-alta animate-cae" role="listbox">
            ${x.map((k,w)=>a`<li
                key=${k.value}
                id=${`${e}-op-${w}`}
                class="px-2.5 py-1.5 rounded-lg cursor-pointer aria-selected:bg-accion-tenue"
                role="option"
                aria-selected=${w===f?"true":"false"}
                onMouseEnter=${()=>m(w)}
                onMouseDown=${K=>K.preventDefault()}
                onClick=${()=>y(k.value)}
              >
                ${k.label}
              </li>`)}
            ${g.length>ba?a`<li class="px-2.5 py-1.5 text-nota text-tenue" role="presentation">y ${g.length-ba} más: escriba para acotar</li>`:null}
            ${x.length?null:a`<li class="px-2.5 py-1.5 text-nota text-tenue" role="presentation">Nada coincide</li>`}
          </ul>`:null}
  </div>`}var kv=13;function z({id:e,value:o,onChange:r,options:t,invalid:n=!1,describedBy:i,disabled:s=!1}){return t.length>=kv?a`<${$a} id=${e} value=${o} onChange=${r} options=${t} invalid=${n} describedBy=${i} disabled=${s} />`:a`<select
    id=${e}
    class="min-h-8.5 w-full px-2.5 py-1 pr-7 border rounded-lg border-control bg-superficie text-tinta transition-colors appearance-none [background-image:linear-gradient(45deg,_transparent_50%,_var(--tenue)_50%),_linear-gradient(-45deg,_transparent_50%,_var(--tenue)_50%)] [background-size:5px_5px] [background-position:right_15px_top_50%,_right_10px_top_50%] [background-repeat:no-repeat] group-[&]/listing-tools:w-auto group-[&]/listing-tools:max-w-56 hover:border-tenue aria-invalid:border-error disabled:bg-hundido placeholder:text-tenue disabled:cursor-not-allowed disabled:opacity-70"
    value=${o}
    onChange=${l=>r(l.currentTarget.value)}
    aria-invalid=${n?"true":void 0}
    aria-describedby=${i}
    disabled=${s}
  >
    ${t.map(l=>a`<option key=${l.value} value=${l.value}>${l.label}</option>`)}
  </select>`}function Ev(e,o,r){return{from:r===0?0:e+1,to:Math.min(e+o,r),...e>0?{previous:Math.max(0,e-o)}:{},...e+o<r?{next:e+o}:{}}}function wp(e,o,r){return e<r?e:r===0?0:Math.floor((r-1)/o)*o}function uo({offset:e,limit:o,total:r,busy:t=!1,onChange:n}){let{from:i,to:s,previous:l,next:d}=Ev(e,o,r),p=Math.max(0,Math.ceil(r/o)-1),c=Math.floor(e/o),u=[...new Set([0,c-1,c,c+1,p])].filter(f=>f>=0&&f<=p);return a`<nav class="flex flex-wrap items-center gap-1" aria-label="Páginas" aria-busy=${t?"true":void 0}>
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
    <${_} variant="secondary" size="sm" disabled=${d===void 0} onClick=${()=>n(d??e)}>Siguiente<//>
  </nav>`}function De({label:e,value:o,hint:r,tone:t="neutral",to:n,icon:i,section:s}){let l=a`${i?a`<span class="grid place-items-center self-start w-9 h-9 rounded-lg bg-accion-tenue text-accion shrink-0 group-[:first-child]/attention-task:bg-s1 group-[:first-child]/attention-task:text-marfil group-[&]/tiles-vivas:[grid-row:span_3_/_span_3]" aria-hidden="true"><${Ce} name=${i} size=${18} /></span>`:null}<span class="pr-4 text-nota text-suave">${e}</span>
    <span class="text-grande font-bold tabular-nums group-[&]/tile-zero:font-medium group-[&]/tile-zero:text-tenue group-[&]/tiles-vivas:leading-7.5 group-[&]/tiles-vivas:font-normal group-[&]/tiles-vivas:tracking-[var(--tracking-tight)] group-[&]/tiles-vivas:text-[1.5rem]">${typeof o=="number"?o.toLocaleString("es-EC"):o}</span>
    ${r?a`<span class="text-nota text-tenue group-[&]/tiles-vivas:[display:-webkit-box] group-[&]/tiles-vivas:overflow-hidden group-[&]/tiles-vivas:[-webkit-box-orient:vertical] group-[&]/tiles-vivas:[-webkit-line-clamp:2]">${r}</span>`:null}`,c=o===0?t==="warn"?"group/tile-zero relative grid content-start gap-0.5 px-4 py-3 text-tinta no-underline [box-shadow:1px_0_0_var(--linea),_0_1px_0_var(--linea)] [&::after]:absolute [&::after]:top-4 [&::after]:right-4 [&::after]:[content:var(--texto-vacio)] group-[&]/tiles-vivas:gap-x-3 group-[&]/tiles-vivas:gap-y-0 [&::after]:w-2 [&::after]:h-2 group-[&]/tiles-vivas:px-3.5 group-[&]/tiles-vivas:py-3 [&::after]:rounded-full group-[&]/tiles-vivas:border group-[&]/tiles-vivas:rounded-xl group-[&]/tiles-vivas:border-linea/70 group-[&]/tiles-vivas:[a&]:hover:border-marca [&::after]:bg-marca [a&]:hover:bg-hundido group-[&]/tiles-vivas:bg-superficie group-[&]/tiles-vivas:[a&]:hover:bg-superficie [a&]:hover:text-tinta [a&]:transition-colors group-[&]/tiles-vivas:shadow-suave group-[&]/tiles-vivas:[grid-template-columns:auto_minmax(0,_1fr)] group-[&]/tiles-vivas:[a&]:transition-colors":t==="danger"?"group/tile-zero relative grid content-start gap-0.5 px-4 py-3 text-tinta no-underline [box-shadow:1px_0_0_var(--linea),_0_1px_0_var(--linea)] [&::after]:absolute [&::after]:top-4 [&::after]:right-4 [&::after]:[content:var(--texto-vacio)] group-[&]/tiles-vivas:gap-x-3 group-[&]/tiles-vivas:gap-y-0 [&::after]:w-2 [&::after]:h-2 group-[&]/tiles-vivas:px-3.5 group-[&]/tiles-vivas:py-3 [&::after]:rounded-full group-[&]/tiles-vivas:border group-[&]/tiles-vivas:rounded-xl group-[&]/tiles-vivas:border-linea/70 group-[&]/tiles-vivas:[a&]:hover:border-marca [&::after]:bg-error [a&]:hover:bg-hundido group-[&]/tiles-vivas:bg-superficie group-[&]/tiles-vivas:[a&]:hover:bg-superficie [a&]:hover:text-tinta [a&]:transition-colors group-[&]/tiles-vivas:shadow-suave group-[&]/tiles-vivas:[grid-template-columns:auto_minmax(0,_1fr)] group-[&]/tiles-vivas:[a&]:transition-colors":"group/tile-zero relative grid content-start gap-0.5 px-4 py-3 text-tinta no-underline [box-shadow:1px_0_0_var(--linea),_0_1px_0_var(--linea)] group-[&]/tiles-vivas:gap-x-3 group-[&]/tiles-vivas:gap-y-0 group-[&]/tiles-vivas:px-3.5 group-[&]/tiles-vivas:py-3 group-[&]/tiles-vivas:border group-[&]/tiles-vivas:rounded-xl group-[&]/tiles-vivas:border-linea/70 group-[&]/tiles-vivas:[a&]:hover:border-marca [a&]:hover:bg-hundido group-[&]/tiles-vivas:bg-superficie group-[&]/tiles-vivas:[a&]:hover:bg-superficie [a&]:hover:text-tinta [a&]:transition-colors group-[&]/tiles-vivas:shadow-suave group-[&]/tiles-vivas:[grid-template-columns:auto_minmax(0,_1fr)] group-[&]/tiles-vivas:[a&]:transition-colors":t==="warn"?"relative grid content-start gap-0.5 px-4 py-3 text-tinta no-underline [box-shadow:1px_0_0_var(--linea),_0_1px_0_var(--linea)] [&::after]:absolute [&::after]:top-4 [&::after]:right-4 [&::after]:[content:var(--texto-vacio)] group-[&]/tiles-vivas:gap-x-3 group-[&]/tiles-vivas:gap-y-0 [&::after]:w-2 [&::after]:h-2 group-[&]/tiles-vivas:px-3.5 group-[&]/tiles-vivas:py-3 [&::after]:rounded-full group-[&]/tiles-vivas:border group-[&]/tiles-vivas:rounded-xl group-[&]/tiles-vivas:border-linea/70 group-[&]/tiles-vivas:[a&]:hover:border-marca [&::after]:bg-marca [a&]:hover:bg-hundido group-[&]/tiles-vivas:bg-superficie group-[&]/tiles-vivas:[a&]:hover:bg-superficie [a&]:hover:text-tinta [a&]:transition-colors group-[&]/tiles-vivas:shadow-suave group-[&]/tiles-vivas:[grid-template-columns:auto_minmax(0,_1fr)] group-[&]/tiles-vivas:[a&]:transition-colors":t==="danger"?"relative grid content-start gap-0.5 px-4 py-3 text-tinta no-underline [box-shadow:1px_0_0_var(--linea),_0_1px_0_var(--linea)] [&::after]:absolute [&::after]:top-4 [&::after]:right-4 [&::after]:[content:var(--texto-vacio)] group-[&]/tiles-vivas:gap-x-3 group-[&]/tiles-vivas:gap-y-0 [&::after]:w-2 [&::after]:h-2 group-[&]/tiles-vivas:px-3.5 group-[&]/tiles-vivas:py-3 [&::after]:rounded-full group-[&]/tiles-vivas:border group-[&]/tiles-vivas:rounded-xl group-[&]/tiles-vivas:border-linea/70 group-[&]/tiles-vivas:[a&]:hover:border-marca [&::after]:bg-error [a&]:hover:bg-hundido group-[&]/tiles-vivas:bg-superficie group-[&]/tiles-vivas:[a&]:hover:bg-superficie [a&]:hover:text-tinta [a&]:transition-colors group-[&]/tiles-vivas:shadow-suave group-[&]/tiles-vivas:[grid-template-columns:auto_minmax(0,_1fr)] group-[&]/tiles-vivas:[a&]:transition-colors":"relative grid content-start gap-0.5 px-4 py-3 text-tinta no-underline [box-shadow:1px_0_0_var(--linea),_0_1px_0_var(--linea)] group-[&]/tiles-vivas:gap-x-3 group-[&]/tiles-vivas:gap-y-0 group-[&]/tiles-vivas:px-3.5 group-[&]/tiles-vivas:py-3 group-[&]/tiles-vivas:border group-[&]/tiles-vivas:rounded-xl group-[&]/tiles-vivas:border-linea/70 group-[&]/tiles-vivas:[a&]:hover:border-marca [a&]:hover:bg-hundido group-[&]/tiles-vivas:bg-superficie group-[&]/tiles-vivas:[a&]:hover:bg-superficie [a&]:hover:text-tinta [a&]:transition-colors group-[&]/tiles-vivas:shadow-suave group-[&]/tiles-vivas:[grid-template-columns:auto_minmax(0,_1fr)] group-[&]/tiles-vivas:[a&]:transition-colors";return n?a`<a class=${c} data-seccion=${s} href=${Ve} onClick=${Ye(n)}>${l}</a>`:a`<div class=${c} data-seccion=${s}>${l}</div>`}function kp(e){let o=e.saltadas??[];return o.length?`; ${X(o.length,"línea ilegible","líneas ilegibles")} (${o.join(", ")})`:""}function Ep(e){return`; ${e.con_clave_desde?`con clave desde ${e.con_clave_desde}`:"todavía sin clave"}; ${X(e.anclas??0,"ancla diaria","anclas diarias")}`}function Sv(e){return/^(\d{4}-\d{2})\.jsonl:/.exec(e??"")?.[1]}function Cv(e){return e.ok?a`<${De}
      label="Cadena de auditoría"
      value="Íntegra"
      tone=${e.saltadas?.length?"warn":"ok"}
      hint=${`${X(e.records,"registro verificado","registros verificados")}${Ep(e)}${kp(e)}`}
    />`:a`<${De}
    label="Cadena de auditoría"
    value="Rota"
    tone="danger"
    hint=${`Se rompe en ${e.brokenAt}${e.motivo?` (${e.motivo})`:""}, después de ${X(e.records,"registro íntegro","registros íntegros")}${Ep(e)}${kp(e)}`}
  />`}function Sp({result:e,error:o,checking:r,onVerify:t,onExportBroken:n,exporting:i=!1}){let s=a`<${U} label="Verificando la cadena" />`;e?s=Cv(e):o&&(s=a`<${R} ...${o} />`);let l=e&&!e.ok?Sv(e.brokenAt):void 0;return a`<section class="grid items-start gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template:'text'_'state'_/_1fr] group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[44rem]:[grid-template:'state_text'_/_minmax(11rem,_14rem)_1fr]" aria-labelledby="auditoria-cadena">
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
  </section>`}var va={user:"",tool:"",result:"",client:"",request_id:"",entrada:"",direccion:"",desde:"",hasta:""},Tv=[["usuario","user"],["entrada","entrada"],["direccion","direccion"],["desde","desde"],["hasta","hasta"]],Av=/^\d{4}-\d{2}-\d{2}$/,Rv=/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;function Ar(e,o){return o?e?.find(r=>r.nombre===o)?.etiqueta??o:"—"}function Ti(e){return[{value:"",label:"Todos"},...(e??[]).map(o=>({value:o.nombre,label:o.etiqueta}))]}function Cp(e){let o={...va,request_id:Ai(e.referencia??"")??""};for(let[r,t]of Tv)e[r]&&(o[t]=e[r]);return o}function ha(e){return`/auditoria?${new URLSearchParams(Object.entries(e).filter(([,r])=>r))}`}function ut(e){return[e.request_id,e.entrada,e.desde,e.hasta].some(o=>o.trim()!=="")}function Ai(e){return e.trim()?Rv.exec(e)?.[0].toLowerCase():""}function _a(e){return Object.values(e).some(o=>o!=="")}function Tp(e,o,r={}){let t=new URLSearchParams;ut(o)||t.set("month",e);for(let[n,i]of Object.entries(r))t.set(n,i);for(let[n,i]of Object.entries(o)){let s=i.trim();!s||(n==="desde"||n==="hasta")&&!Av.test(s)||t.set(n,s)}return t}function Ap(e,o,r){return`/audit/events?${Tp(e,o,{limit:String(50),...r?{cursor:String(r)}:{}})}`}function Ri(e,o,r="jsonl"){return`/audit/export?${Tp(e,o,r==="csv"?{formato:"csv"}:{})}`}function Rp(e){let[o,r]=e.split("-").map(Number);if(!o||!r)return;let t=new Date(Date.UTC(o,r-1,1)),n=new Date(Date.UTC(o,r,1));return t.getTimezoneOffset()===0&&n.getTimezoneOffset()===0?void 0:{from:t.toISOString(),to:n.toISOString()}}function Be({id:e}){return a`<a class="whitespace-nowrap" href=${Ve} onClick=${Ye(`/entradas/${e}`)}><code>${e}</code></a>`}var Lv="[grid-template-columns:minmax(6.5rem,_max-content)_minmax(0,_1fr)]",Pv="[grid-template-columns:minmax(6.5rem,_1fr)_auto]";function ve({items:e,figures:o=!1}){return a`<dl class=${`grid gap-x-5 gap-y-1.5 m-0 ${o?Pv:Lv} [&_dd]:m-0 [&_dd]:wrap-anywhere [&_dt]:text-suave group-[&]/dashboard-side:text-nota [&_dd:has(>_ol)]:[grid-column:1_/_-1] group-[&]/grid:[&:has(>_dd_>_ol)]:[grid-template-columns:minmax(0,_1fr)_max-content]`}>
    ${e.map((r,t)=>[a`<dt key=${`${t}:label`}>${r.label}</dt>`,a`<dd key=${`${t}:value`}>${r.value}</dd>`])}
  </dl>`}var Dv=new Set(["servidor","desconocido",""]),Lp=e=>e==null||e===""?"—":String(e);function Pp({record:e,catalog:o,onClose:r}){let t=[{label:"Fecha y hora",value:Er(e.ts)},{label:"Usuario",value:Dv.has(e.user)?Lp(e.user):a`<${W} to=${`/usuarios/${encodeURIComponent(e.user)}`}>${e.user}<//> (${Lp(e.role)})`},{label:"Operación",value:a`${Ar(o?.operaciones,e.tool)} <code>${e.tool}</code>`},{label:"Resultado",value:e.result==="ok"?a`<${Z} tone="ok">Correcto<//>`:a`<${Z} tone="danger">Error<//> ${e.code?a`<code>${e.code}</code>`:null}`},{label:"Canal",value:Ar(o?.canales,e.client)},{label:"Dirección de origen",value:e.address?a`<code>${e.address}</code>`:"sin dirección (consola, servidor o registro anterior)"},{label:"Entradas",value:e.ids.length?a`<span class="flex flex-wrap gap-x-2 gap-y-1">${e.ids.map(n=>a`<${Be} key=${n} id=${n} />`)}</span>`:"—"},{label:"Commit del vault",value:e.commit?a`<code>${e.commit}</code>`:"—"},{label:"Versión que servía",value:e.served?a`<code>${e.served}</code>`:"—"},{label:"Referencia",value:e.request_id?a`<code>${e.request_id}</code>`:"—"},...e.confirmada?[{label:"Sesión",value:"confirmada con el segundo factor"}]:[],...e.veredicto?[{label:"Veredicto",value:e.veredicto}]:[],...e.counts?[{label:"Cantidades",value:Object.entries(e.counts).map(([n,i])=>`${n}: ${i}`).join(", ")}]:[],...e.cambios?[{label:"Cambios",value:a`<ul>
              ${e.cambios.map(n=>a`<li key=${n.clave}><code>${n.clave}</code>: ${JSON.stringify(n.antes)} → ${JSON.stringify(n.despues)}</li>`)}
            </ul>`}]:[],{label:"Huella",value:a`<code>${e.hash}</code> ${e.v===2?"(con clave)":"(SHA-256, sin clave)"}`},{label:"Huella anterior",value:a`<code>${e.prev}</code>`}];return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="auditoria-detalle">
    <${P} level=${3} id="auditoria-detalle">Registro del ${Er(e.ts)}<//>
    <${ve} items=${t} />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} variant="secondary" onClick=${r}>Cerrar<//></div>
  </section>`}function Iv(e,o){return(r,t)=>{let[n,i]=[e(r),e(t)],s=typeof n=="string"?n.localeCompare(String(i),"es",{numeric:!0}):n-Number(i);return o?-s:s}}function Dp(e){return[e.nowrap?"whitespace-nowrap":"",e.numeric?"[&&]:group-[&]/table:tabular-nums [&&]:group-[&]/table:text-end @max-[34rem]:group-[&]/table-fichas:text-start":""].filter(Boolean).join(" ")||void 0}function Ip({caption:e,columns:o,rows:r,rowKey:t,empty:n,order:i={key:""},onOrder:s}){if(!r.length)return a`<${Pe} title=${n} />`;let l=c=>!!(c.sort&&s),d=c=>l(c)?a`<button type="button" class="inline-flex items-center gap-1 -mx-1 px-1 py-0.5 border-0 [border-radius:0.25rem] bg-transparent font-semibold text-inherit hover:text-tinta in-[th[aria-sort=ascending]]:text-tinta in-[th[aria-sort=descending]]:text-tinta [&_svg]:transition-[transform,_opacity] [&_svg]:opacity-0 [&:hover_svg]:opacity-50 in-[th[aria-sort=ascending]]:[&_svg]:[rotate:180deg] in-[th[aria-sort=ascending]]:[&_svg]:opacity-100 in-[th[aria-sort=descending]]:[&_svg]:opacity-100" onClick=${()=>s?.({key:c.key,down:i.key===c.key&&!i.down})}>${c.label}<${Ce} name="abajo" size=${12} /></button>`:c.label,p=c=>l(c)?i.key===c.key?i.down?"descending":"ascending":"none":void 0;return a`<div class="relative overflow-x-auto border rounded-xl border-linea/70 [background:linear-gradient(to_right,_var(--superficie)_30%,_transparent)_left_/_2.5rem_100%_no-repeat_local,_linear-gradient(to_left,_var(--superficie)_30%,_transparent)_right_/_2.5rem_100%_no-repeat_local,_radial-gradient(farthest-side_at_0_50%,_var(--tinta),_transparent)_left_/_0.7rem_100%_no-repeat_scroll,_radial-gradient(farthest-side_at_100%_50%,_var(--tinta),_transparent)_right_/_0.7rem_100%_no-repeat_scroll,_var(--superficie)] shadow-suave group-[&]/listing:border-0 group-[&]/listing:border-t group-[&]/listing:rounded-none group-[&]/listing:border-linea supports-[color:color-mix(in_lab,_red,_red)]:[background:linear-gradient(to_right,_var(--superficie)_30%,_transparent)_left_/_2.5rem_100%_no-repeat_local,_linear-gradient(to_left,_var(--superficie)_30%,_transparent)_right_/_2.5rem_100%_no-repeat_local,_radial-gradient(farthest-side_at_0_50%,_color-mix(in_srgb,_var(--tinta)_20%,_transparent),_transparent)_left_/_0.7rem_100%_no-repeat_scroll,_radial-gradient(farthest-side_at_100%_50%,_color-mix(in_srgb,_var(--tinta)_20%,_transparent),_transparent)_right_/_0.7rem_100%_no-repeat_scroll,_var(--superficie)] group-[&]/listing:shadow-none group-[[aria-busy=true]]/results:[cursor:progress] group-[[aria-busy=true]]/results:opacity-60" role="region" aria-label=${e} tabindex="0">
    <table class="group/table-fichas group/table w-full border-collapse @max-[34rem]:[&_thead]:hidden @max-[34rem]:block @max-[34rem]:[&_tbody]:block @max-[34rem]:[&_tr]:grid @max-[34rem]:[&_tr]:gap-1 @max-[34rem]:[&_td]:flex @max-[34rem]:[&_td]:items-baseline @max-[34rem]:[&_td]:gap-2 @max-[34rem]:[&_td:not(:first-child)::before]:[content:attr(data-rotulo)] @max-[34rem]:[&_td]:h-auto @max-[34rem]:[&_td:not(:first-child)::before]:w-28 [&_td]:h-11 @max-[34rem]:[&_tr]:px-3 @max-[34rem]:[&_tr]:py-2.5 @max-[34rem]:[&_td]:p-0 [&_th]:px-2.5 [&_th]:first:pl-3.5 [&_th]:last:pr-3.5 [&_td]:px-2.5 [&_td]:first:pl-3.5 [&_td]:last:pr-3.5 [&_th]:py-2 [&_td]:py-1.5 @max-[34rem]:[&_tr]:border-b @max-[34rem]:[&_tr]:border-linea @max-[34rem]:[&_tr]:last:border-0 @max-[34rem]:[&_td]:border-0 [&_th]:border-b [&_th]:border-linea [&_td]:border-b [&_td]:border-linea [&_tbody_tr:last-child_td]:border-b-0 [&_th]:bg-hundido [&_tbody_tr]:hover:bg-accion-tenue/55 @max-[34rem]:[&_td]:whitespace-normal @max-[34rem]:[&_td:not(:first-child)::before]:text-nota @max-[34rem]:[&_td:not(:first-child)::before]:text-tenue [&_th]:text-left [&_td]:text-left [&_th]:text-nota [&_th]:font-semibold [&_th]:whitespace-nowrap [&_th]:text-suave @max-[34rem]:[&_td:not(:first-child)::before]:shrink-0 [&_th]:align-middle [&_td]:align-middle [&_tbody_tr]:transition-colors">
      <caption class="sr-only">${e}</caption>
      <thead>
        <tr>
          ${o.map(c=>a`<th key=${c.key} scope="col" class=${Dp(c)} aria-sort=${p(c)}>${d(c)}</th>`)}
        </tr>
      </thead>
      <tbody>
        ${r.map(c=>a`<tr key=${t(c)}>
            ${o.map(u=>a`<td key=${u.key} class=${Dp(u)} data-rotulo=${u.label}>${u.render(c)}</td>`)}
          </tr>`)}
      </tbody>
    </table>
  </div>`}function Bv({rows:e,pageSize:o,start:r,...t}){let[n,i]=$(r??{key:""}),[s,l]=$(0);Y(()=>l(0),[e.length,n.key,n.down]);let d=t.columns.find(f=>f.key===n.key)?.sort,p=d?[...e].sort(Iv(d,!!n.down)):e,c=s<e.length?s:0,u=o?p.slice(c,c+o):p;return a`<${Ip} ...${t} rows=${u} order=${n} onOrder=${i} />
    ${o&&e.length>o?a`<div class="px-4 py-2 border-t border-linea text-nota text-suave"><${uo} offset=${c} limit=${o} total=${e.length} onChange=${l} /></div>`:null}`}function de(e){return e.pageSize||e.columns.some(o=>o.sort)?a`<${Bv} ...${e} />`:Ip(e)}function qv(e,o){return[{key:"ts",label:"Fecha y hora",nowrap:!0,render:r=>Er(r.ts)},{key:"user",label:"Usuario",nowrap:!0,render:r=>r.user},{key:"tool",label:"Operación",render:r=>a`<span title=${r.tool}>${Ar(e?.operaciones,r.tool)}</span>`},{key:"ids",label:"Entradas",render:r=>r.ids.length?a`<span class="flex flex-wrap gap-x-2 gap-y-1">${r.ids.map(t=>a`<${Be} key=${t} id=${t} />`)}</span>`:"—"},{key:"result",label:"Resultado",nowrap:!0,render:r=>r.result==="ok"?a`<${Z} tone="ok">Correcto<//>`:a`<${Z} tone="danger">Error<//> ${r.code?a`<code>${r.code}</code>`:null}`},{key:"address",label:"Dirección",nowrap:!0,render:r=>r.address?a`<code>${r.address}</code>`:"—"},{key:"client",label:"Canal",nowrap:!0,render:r=>Ar(e?.canales,r.client)},{key:"request",label:"Referencia",render:r=>r.request_id?a`<code class="inline-block min-w-36 wrap-anywhere">${r.request_id}</code>`:"—"},{key:"open",label:"Registro",nowrap:!0,render:r=>a`<${_} variant="secondary" onClick=${()=>o(r)}>Ver<span class="sr-only"> el registro de ${Er(r.ts)}</span><//>`}]}function Bp({records:e,catalog:o,onOpen:r}){return a`<${de}
    caption="Registros de auditoría"
    columns=${qv(o,r)}
    rows=${e}
    rowKey=${t=>t.hash}
    empty="No hay registros con esos filtros."
  />`}var Ov={"/":["Empiece por «Requiere su atención»: cada fila dice qué espera y su botón lleva a la página donde se resuelve.","«Todo en orden» junta las comprobaciones que están en cero: ahí no hay nada que hacer.","Si editó notas en el servidor con Obsidian, «Sincronizar» las confirma sin esperar el período de calma.","El estado se renueva solo cada minuto; «Actualizar» lo pide de nuevo junto con el informe de salud.","Al pie, una línea dice desde cuándo corre el servidor y con qué código; su vault y su mantenimiento están en Sistema → Servidor."],"/proyectos":["Use las pestañas para ver todos los proyectos, los que tienen entradas por verificar o los que están al día.","Abra un proyecto para ver sus módulos, sus repositorios, su base de datos, sus grafos y sus contratos.","«Nuevo proyecto» registra un sistema que todavía no está en la base, con su código y sus repositorios."],"/documentos":["Filtre por proyecto y módulo, o busque por el título del documento.","Abra un documento para leer su resumen, ver sus versiones y descargar el archivo.","«Registrar documento» sube un archivo nuevo; una versión nueva se sube desde la página del documento."],"/entradas":["Escriba en el buscador para ordenar por relevancia, o filtre por proyecto, tipo y estado; «Más filtros» tiene el módulo, la familia, la verificación, la etiqueta, la fecha y el orden.","Abra una entrada para leerla, editar sus campos o sus secciones, o proponer un cambio sensible.","«Nueva entrada» registra un fix, una funcionalidad, una decisión o un conocimiento; «Eliminadas» muestra la papelera."],"/propuestas":["Abra una propuesta para ver qué cambia en la entrada: lo que se quita y lo que se agrega.","«Aprobar» aplica el cambio sobre la versión actual de la entrada; «Rechazar» lo descarta con un comentario.","Nadie decide su propia propuesta: la revisa otra persona con rol de revisor o de administrador."],"/verificacion":["En «Conocimiento», abra cada entrada y compárela con el código, el commit o el documento; el veredicto se da en su página, con una nota de lo que comprobó.","En «Catálogo», abra la muestra de cada grupo y, si está bien, acepte el grupo entero.","En «Para revisar de nuevo», confirme que lo verificado hace 180 días sigue vigente, o devuélvalo a su autor.","Quien escribió una entrada o la editó por última vez no la verifica: puede devolverla, y la verifica otro revisor."],"/usuarios":["El lector consulta; el contribuidor registra y propone; el revisor verifica y aprueba; el administrador gestiona todo.","Abra un usuario para cambiar su rol o sus proyectos, renovar su token o revocarlo.","«Nuevo usuario» entrega un enlace para que la persona elija su contraseña; lo que se entrega se muestra una sola vez."],"/auditoria":["Arriba está la integridad del registro: si la cadena está rota, dice dónde y permite exportar el tramo afectado.","Elija el mes y filtre por fechas, usuario, operación, canal, entrada o dirección de origen; «Ver» abre un registro completo.","«Referencia» busca en todos los meses el código que muestra un aviso de error; «Exportar» baja lo filtrado en JSONL o en CSV."],"/salud":["Arriba, el resumen del informe y la fecha en que se hizo; debajo, solo las comprobaciones que encontraron algo, y al final, en «Todo en orden», las que están en cero.","Cada hallazgo trae su acción ahí mismo: corregir una nota, conservar un ID, registrar un adjunto, relacionar dos entradas que se parecen o liberar el vault.","«Revisar de nuevo» rehace el informe al momento; si no, se rehace solo cuando cambia el vault."],"/grafos":["En «Grafos», cada repositorio activo muestra su grafo de código, con la rama, el commit y los días que tiene.","«Constructor» dice si el proceso que arma los grafos está encendido, su último informe y sus trabajos.","En «Credenciales» se cargan las credenciales de GitLab; un repositorio nuevo se agrega desde su proyecto, con «Configurar paso a paso»."],"/mi-dia":["Arriba, lo asignado a usted: primero lo vencido, en rojo, y después por su plazo.","Cada elemento dice qué le pide (revisar, verificar, retomar o completar la evidencia) y quién se lo asignó.","Debajo, lo que un revisor le devolvió y sus propuestas que todavía esperan."],"/consulta":["Escriba lo que busca (un síntoma, una opción, una tabla) y elija «Buscar»; filtre por proyecto o por tipo si hace falta.","Cada resultado dice su confianza: «Verificada» la comprobó una persona; «Sin verificar» es una hipótesis.","Abra una entrada para leerla; abajo, «Qué cambió desde que se verificó» y si le sirvió, estaba mal o ya no vale."],"/indicadores":["Arriba, cómo está la base hoy: las colas y su espera, lo verificado, lo leído y quién tiene el kit al día.","Debajo, semana por semana: quién escribe y quién lee, los veredictos y su ritmo, y lo que reportan quienes consultan.","Filtre por proyecto o por fechas; el administrador arma desde aquí el «Informe del mes»."],"/servidor":["«Estado» dice cómo corre el servidor y permite reiniciarlo, confirmar ya las ediciones del vault («Sincronizar»), volver a leerlo («Recargar») y cambiar los secretos con que arranca.","«Configuración» cambia las claves del servidor; las que se aplican al reiniciar lo dicen al guardarlas.","«Respaldo» programa la copia diaria, la hace al momento y prueba que se pueda restaurar."]};function Me(e){return Ov[e]}var Mv=[{value:"",label:"Todos"},{value:"ok",label:"Correctos"},{value:"error",label:"Con error"}],Nv="Pegue la referencia como aparece en la tabla o en el aviso del error: 36 caracteres con guiones.",jv="«Desde» es posterior a «Hasta».";function Op({params:e}){let o=D("/audit/months"),r=D("/audit/verify"),t=D("/audit/operations"),[n,i]=$(""),[s,l]=$(()=>Cp(e)),[d,p]=$(s),[c,u]=$(""),[f,m]=$(""),[v,b]=$(0),[g,x]=$(null),h=n||o.data?.[0]||"",y=D(h?Ap(h,d,v):null),C=ae(async q=>{let T=await M.download(Ri(h,d,q));cr(T.blob,ct(T.disposition))}),k=ae(async q=>{let T=await M.download(Ri(q,va));cr(T.blob,ct(T.disposition))}),w=q=>{let T=Ai(q.request_id),G=q.desde!==""&&q.hasta!==""&&q.desde>q.hasta;if(u(T===void 0?Nv:""),m(G?jv:""),T===void 0||G)return l(q),!1;let A={...q,request_id:T,entrada:q.entrada.trim().toUpperCase(),direccion:q.direccion.trim()};return l(A),p(A),b(0),x(null),!0},K=q=>{q.preventDefault(),w(s)&&y.reload()},I=o.loading?a`<${U} label="Cargando los meses" />`:null;if(o.data&&!o.data.length)I=a`<${Pe} title="Todavía no hay registros de auditoría." />`;else if(o.data){let q=ut(d),T=q?void 0:Rp(h),G=y.data?.meses??[],A=y.data?.total??0,S=_a(d)?X(A,"registro","registros"):"el mes";I=a`<form class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="search" aria-label="Filtrar los registros" onSubmit=${K}>
        <${E} id="auditoria-mes" label="Mes" hint=${ut(s)?"Con referencia, entrada o fechas se busca en todos los meses.":void 0}>
          <${z}
            id="auditoria-mes"
            value=${h}
            onChange=${N=>{i(N),b(0),x(null)}}
            options=${o.data.map(N=>({value:N,label:ui(N)}))}
            disabled=${ut(s)}
          />
        <//>
        <${E} id="auditoria-desde" label="Desde">
          <${O} id="auditoria-desde" type="date" value=${s.desde} onInput=${N=>w({...s,desde:N})} />
        <//>
        <${E} id="auditoria-hasta" label="Hasta" error=${f}>
          <${O}
            id="auditoria-hasta"
            type="date"
            value=${s.hasta}
            onInput=${N=>w({...s,hasta:N})}
            invalid=${f!==""}
            describedBy=${f?"auditoria-hasta-error":void 0}
          />
        <//>
        <${E} id="auditoria-operacion" label="Operación">
          <${z}
            id="auditoria-operacion"
            value=${s.tool}
            onChange=${N=>w({...s,tool:N})}
            options=${Ti(t.data?.operaciones)}
          />
        <//>
        <${E} id="auditoria-canal" label="Canal">
          <${z}
            id="auditoria-canal"
            value=${s.client}
            onChange=${N=>w({...s,client:N})}
            options=${Ti(t.data?.canales)}
          />
        <//>
        <${E} id="auditoria-resultado" label="Resultado">
          <${z} id="auditoria-resultado" value=${s.result} onChange=${N=>w({...s,result:N})} options=${Mv} />
        <//>
        <${E} id="auditoria-usuario" label="Usuario">
          <${O}
            id="auditoria-usuario"
            value=${s.user}
            onInput=${N=>l({...s,user:N.toLowerCase()})}
            placeholder="jperez"
            maxLength=${40}
            describedBy="auditoria-nota"
            autocomplete="off"
          />
        <//>
        <${E} id="auditoria-entrada" label="Entrada" hint="Su ID, o USR- y el usuario.">
          <${O}
            id="auditoria-entrada"
            value=${s.entrada}
            onInput=${N=>l({...s,entrada:N})}
            placeholder="FIX-MV3-20261124-ABCD"
            maxLength=${80}
            describedBy="auditoria-entrada-hint auditoria-nota"
            autocomplete="off"
          />
        <//>
        <${E} id="auditoria-direccion" label="Dirección de origen">
          <${O}
            id="auditoria-direccion"
            value=${s.direccion}
            onInput=${N=>l({...s,direccion:N})}
            placeholder="10.0.0.25"
            maxLength=${45}
            describedBy="auditoria-nota"
            autocomplete="off"
          />
        <//>
        <${E} id="auditoria-referencia" label="Referencia" hint="Se busca en todos los meses." error=${c} wide>
          <${O}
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
          <${_} variant="secondary" disabled=${!_a(d)&&!_a(s)} onClick=${()=>w(va)}>Quitar los filtros<//>
        </div>
      </form>
      <p id="auditoria-nota" class="text-suave text-nota group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
        El usuario, la entrada, la dirección y la referencia se buscan por su valor exacto, como aparecen en el registro. La dirección se guarda en cada pedido
        desde el panel, la API y el MCP; los registros anteriores la tienen solo en los ingresos y los tokens rechazados.
        ${T?` Este mes va del ${ee(T.from)} al ${ee(T.to)}, hora local: la auditoría cuenta los meses en UTC.`:""}
        ${q&&G.length?` Se encontraron registros en ${G.map(ui).join(", ")}.`:""}
      </p>
      ${y.error?a`<${R} ...${y.error} onRetry=${y.reload} />`:null}
      ${y.data&&A>0?a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
              <${_} variant="secondary" busy=${C.busy} onClick=${()=>C.run("jsonl")}>Exportar ${S} (JSONL)<//>
              <${_} variant="secondary" busy=${C.busy} onClick=${()=>C.run("csv")}>Exportar ${S} (CSV)<//>
            </div>`:null}
      ${g?a`<${Pp} record=${g} catalog=${t.data??void 0} onClose=${()=>x(null)} />`:null}
      ${y.data?a`<${Bp} records=${y.data.registros} catalog=${t.data??void 0} onOpen=${x} />
              ${A>50?a`<${uo} offset=${v} limit=${50} total=${A} busy=${y.loading} onChange=${b} />`:null}`:y.loading?a`<${U} label="Cargando los registros" />`:null}`}return a`<${J}
    help=${Me("/auditoria")} title="Auditoría">
    <${Sp}
      result=${r.data}
      error=${r.error}
      checking=${r.loading}
      onVerify=${r.reload}
      onExportBroken=${k.run}
      exporting=${k.busy}
    />
    <section class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="auditoria-registros">
      <${P} level=${2} id="auditoria-registros">Registros<//>
      ${o.error?a`<${R} ...${o.error} onRetry=${o.reload} />`:null}
      ${t.error?a`<${R} ...${t.error} onRetry=${t.reload} />`:null}
      ${I}
    </section>
  <//>`}var Mp=["[--orden:0]","[--orden:1]","[--orden:2]","[--orden:3]","[--orden:4]","[--orden:5]","[--orden:6]","[--orden:7]","[--orden:8]","[--orden:9]","[--orden:10]","[--orden:11]","[--orden:12]","[--orden:13]","[--orden:14]","[--orden:15]"],Fv=["h-[0%]","h-[1%]","h-[2%]","h-[3%]","h-[4%]","h-[5%]","h-[6%]","h-[7%]","h-[8%]","h-[9%]","h-[10%]","h-[11%]","h-[12%]","h-[13%]","h-[14%]","h-[15%]","h-[16%]","h-[17%]","h-[18%]","h-[19%]","h-[20%]","h-[21%]","h-[22%]","h-[23%]","h-[24%]","h-[25%]","h-[26%]","h-[27%]","h-[28%]","h-[29%]","h-[30%]","h-[31%]","h-[32%]","h-[33%]","h-[34%]","h-[35%]","h-[36%]","h-[37%]","h-[38%]","h-[39%]","h-[40%]","h-[41%]","h-[42%]","h-[43%]","h-[44%]","h-[45%]","h-[46%]","h-[47%]","h-[48%]","h-[49%]","h-[50%]","h-[51%]","h-[52%]","h-[53%]","h-[54%]","h-[55%]","h-[56%]","h-[57%]","h-[58%]","h-[59%]","h-[60%]","h-[61%]","h-[62%]","h-[63%]","h-[64%]","h-[65%]","h-[66%]","h-[67%]","h-[68%]","h-[69%]","h-[70%]","h-[71%]","h-[72%]","h-[73%]","h-[74%]","h-[75%]","h-[76%]","h-[77%]","h-[78%]","h-[79%]","h-[80%]","h-[81%]","h-[82%]","h-[83%]","h-[84%]","h-[85%]","h-[86%]","h-[87%]","h-[88%]","h-[89%]","h-[90%]","h-[91%]","h-[92%]","h-[93%]","h-[94%]","h-[95%]","h-[96%]","h-[97%]","h-[98%]","h-[99%]","h-[100%]"];function ya(e){return Mp[Math.min(Math.max(0,e),Mp.length-1)]??"[--orden:0]"}function Np(e){return Fv[Math.min(Math.max(0,Math.round(e)),100)]??"h-[0%]"}function xa({label:e,series:o,rows:r}){let t=Math.max(1,...r.flatMap(i=>i.values)),n=r.map(i=>`${i.label}, ${i.values.map((s,l)=>`${s} ${o[l]?.name.toLowerCase()}`).join(" y ")}`).join("; ");return a`<div class="grid items-end gap-2 h-36 pt-4 [grid-auto-columns:minmax(0,_1fr)] [grid-auto-flow:column]" role="img" aria-label=${`${e}: ${n}`}>
      ${r.map((i,s)=>a`<div key=${i.key} class=${`grid gap-1.5 h-full text-center [grid-template-rows:1fr_auto] ${ya(s)}`}>
          <div class="flex items-end justify-center gap-1 border-b border-linea">
            ${i.values.map((l,d)=>a`<span key=${d} class=${`relative w-full max-w-4.5 [border-top-left-radius:var(--radius-xs)] [border-top-right-radius:var(--radius-xs)] [transform-origin:bottom] animate-[crece_0.6s_calc(var(--orden)_*_45ms)_var(--ease-suave)_both] [&_b]:absolute [&_b]:[inset-inline:0px] [&_b]:-top-4 [&_b]:font-semibold [&_b]:text-[0.6875rem] [&_b]:text-suave ${Np(Math.max(3,l/t*100))} ${o[d]?.color??"bg-tenue"}`}><b>${l}</b></span>`)}
          </div>
          <span class="text-[0.6875rem] text-tenue">${i.label}</span>
        </div>`)}
    </div>
    <p class="flex flex-wrap gap-4 text-nota text-suave [&_span]:inline-flex [&_span]:items-center [&_span]:gap-1.5 [&_i]:w-2.5 [&_i]:h-2.5 [&_i]:rounded-full">${o.map(i=>a`<span key=${i.name}><i class=${i.color}></i>${i.name}</span>`)}</p>`}function wa({part:e,total:o,label:r,detail:t,color:n="var(--accion)",size:i=96}){let s=o?Math.round(e/o*100):0;return a`<div class="flex items-center gap-3.5 [&_p]:mt-0.5 [&_p]:text-nota [&_svg]:shrink-0">
    <svg width=${i} height=${i} viewBox="0 0 100 100" role="img" aria-label=${`${r}: ${s} %`}>
      <circle cx="50" cy="50" r="41" fill="none" stroke="var(--accion-tenue)" stroke-width="8" />
      <circle class="animate-[dibuja_1s_0.1s_var(--ease-suave)_both]" cx="50" cy="50" r="41" fill="none" stroke=${n} stroke-width="8" stroke-linecap="round" pathLength="100" stroke-dasharray=${`${s} 100`} transform="rotate(-90 50 50)" />
      <text x="50" y="57.5" text-anchor="middle" font-size="21" font-weight="500" fill="var(--tinta)">${s}%</text>
    </svg>
    <div><b>${r}</b>${t?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${t}</p>`:null}</div>
  </div>`}function jp({report:e,toServer:o}){let r=td(e.codigo);return a`<p class="text-nota text-suave">
    Servidor en marcha desde el ${ee(e.iniciado)}${r==="—"?"":`, con ${r}`}.
    ${o?a`<${W} to="/servidor">Ver el servidor<//>`:null}
  </p>`}var zv=14,Uv=864e5,Vv={activo:{tone:"ok",label:"Activo"},"por-vencer":{tone:"warn",label:"Vence pronto"},vencido:{tone:"danger",label:"Vencido"},revocado:{tone:"neutral",label:"Revocado"}};function Hv(e,o){if(!e.active)return"revocado";let r=Date.parse(e.expires)-o;return r<=0?"vencido":r<=zv*Uv?"por-vencer":"activo"}function Yo({user:e,now:o=Date.now()}){let{tone:r,label:t}=Vv[Hv(e,o)];return a`<${Z} tone=${r} dot>${t}<//>`}function Fp({tokens:e}){return a`<ul class="grid gap-1 p-0 list-none">
    ${e.map(o=>a`<li key=${o.user}>
        <${W} to=${`/usuarios/${o.user}`}>${o.user}<//> · ${o.name} · vence el ${ee(o.expires)} <${Yo} user=${{active:!0,expires:o.expires}} />
      </li>`)}
  </ul>`}function zp({files:e}){return a`<ul class="grid gap-1 p-0 list-none">
    ${e.map(o=>a`<li key=${o}><code class="wrap-anywhere">${o}</code></li>`)}
  </ul>`}function Gv(e){let o=`${e.count} `;return e.text.startsWith(o)?{count:String(e.count),rest:e.text.slice(o.length)}:{rest:e.text}}var Up={vault:["salud","salud"],conocimiento:["verificacion","verificacion"],revision:["reloj","verificacion"],catalogo:["caja","proyectos"],propuestas:["propuestas","propuestas"],fuera_de_rama:["grafos","grafos"],sin_evidencia:["ojo","salud"],sin_verificar:["reloj","verificacion"],estancados:["reloj","documentos"],documentos:["documentos","documentos"],parecidas:["gemelas","entradas"],tokens:["llave","usuarios"],archivos:["servidor","servidor"],kit:["usuarios","usuarios"],grafos:["grafos","grafos"]};function Kv(e){let{count:o,rest:r}=Gv(e);return o?a`<span class="flex-none text-destacado font-bold tabular-nums text-end [min-width:2ch] group-[:first-child]/attention-task:text-grande">${o}</span> <span>${r}</span>`:r}function Vp({tasks:e,tokens:o,files:r,syncing:t,onSync:n}){return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="inicio-atencion">
    <${P} level=${2} id="inicio-atencion">Requiere su atención<//>
    ${e.length?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${X(e.length,"tarea espera","tareas esperan")}: empiece por la de arriba.</p>
            <ol class="grid p-0 list-none">
              ${e.map((i,s)=>a`<li key=${i.key} class=${`group/attention-task py-1.5 border-t border-linea animate-[llega_0.35s_calc(var(--orden,_0)_*_40ms)_var(--ease-suave)_both] first:mb-1 first:px-3 first:py-3 [&:not(:first-child)]:px-3 first:border-0 first:rounded-lg [&:nth-child(2)]:border-0 first:[background:linear-gradient(100deg,_var(--accion-tenue),_var(--superficie)_60%,_var(--compa))] ${ya(s)}`} data-seccion=${Up[i.key]?.[1]??"salud"}>
                  <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                    <span class="grid place-items-center self-start w-9 h-9 rounded-lg bg-accion-tenue text-accion shrink-0 group-[:first-child]/attention-task:bg-s1 group-[:first-child]/attention-task:text-marfil group-[&]/tiles-vivas:[grid-row:span_3_/_span_3]" aria-hidden="true"><${Ce} name=${Up[i.key]?.[0]??"salud"} size=${17} /></span>
                    <span class="flex [flex:1_1_14rem] items-baseline gap-3 min-w-0 group-[:first-child]/attention-task:font-semibold">${Kv(i)}</span>
                    ${i.to?a`<${W} to=${i.to} variant=${s?"secondary":"primary"}>${i.action}<//>`:n?a`<${_} variant="secondary" busy=${t} onClick=${n}>${i.action}<//>`:null}
                  </div>
                  ${i.key==="tokens"&&o.length?a`<details class="mt-1.5 text-nota [&>summary]:w-fit [&>summary]:text-accion"><summary>Ver cuáles</summary><${Fp} tokens=${o} /></details>`:null}
                  ${i.key==="archivos"&&r.length?a`<details class="mt-1.5 text-nota [&>summary]:w-fit [&>summary]:text-accion"><summary>Ver cuáles</summary><${zp} files=${r} /></details>`:null}
                </li>`)}
            </ol>`:a`<p class="px-3 py-2 rounded-lg bg-ok-tenue font-medium text-ok">Nada espera a una persona.</p>`}
  </section>`}function ka({checks:e,id:o="inicio-en-orden",lead:r="Estas comprobaciones no necesitan nada."}){return e.length?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby=${o}>
    <${P} level=${2} id=${o}>Todo en orden<//>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${r}</p>
    <ul class="grid gap-1 p-0 list-none [grid-template-columns:repeat(auto-fill,_minmax(min(14rem,_100%),_1fr))] group-[&]/dashboard-side:grid-cols-1 group-[&]/dashboard-side:text-nota">
      ${e.map(t=>a`<li key=${t.key} class="relative pl-5 text-suave [&::before]:absolute [&::before]:left-0.5 [&::before]:[content:var(--texto-visto)] [&::before]:font-bold [&::before]:text-ok">${t.text}</li>`)}
    </ul>
  </section>`:null}var Qv={propuesta:"Revisar la propuesta",verificacion:"Verificar",estancado:"Retomarlo o descartarlo",sin_evidencia:"Completar su evidencia"};function Hp({items:e,links:o}){return e.length?a`<ul class="grid gap-1 p-0 list-none">
    ${e.map(r=>{let t=r.tipo==="propuesta"?`/propuestas/${r.id}`:`/entradas/${r.id}`;return a`<li key=${r.id}>
        <${Z} tone=${r.vencido?"danger":"neutral"} dot=${r.vencido}>${r.vencido?"Venció el":"Vence el"} ${fe(r.vence_el)}<//>
        ${o?a`<${W} to=${t}>${r.id}<//>`:a`<code class="wrap-anywhere">${r.id}</code>`} · ${r.titulo}
        <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${Qv[r.tipo]}${r.motivo?`. ${r.asignado_por}: ${r.motivo}`:""}</p>
      </li>`})}
  </ul>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Nada asignado a usted.</p>`}function Li({day:e,links:o}){return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="mi-dia-asignado">
    <${P} level=${2} id="mi-dia-asignado">Asignado a usted<//>
    <${Hp} items=${e.asignado} links=${o} />
  </section>`}function Gp(){let e=ye(),o=D("/me/dia"),r=le(e?.user.role??"","revisor");return a`<${J} help=${Me("/mi-dia")} title="Mi día" description="Lo que le toca hoy: lo asignado a usted, lo que le devolvieron y sus propuestas que esperan.">
    ${o.error?a`<${R} ...${o.error} onRetry=${o.reload} />`:null}
    ${o.data?a`<${Li} day=${o.data} links=${r} />
            <${ma} returned=${o.data.devueltas} proposals=${o.data.propuestas} total=${o.data.propuestas.length} />`:o.loading?a`<${U} label="Cargando su día" />`:null}
  <//>`}var Kp={fallido:{label:"Falló",tone:"danger"},sin_enviar:{label:"Sin enviar",tone:"warn"},construyendo:{label:"Construyendo",tone:"info"},en_cola:{label:"En cola",tone:"info"},construido:{label:"Al día",tone:"ok"}};function oc(e){return Object.hasOwn(Kp,e)?Kp[e]:{label:e,tone:"neutral"}}function Rr(e,o){let r=e?.grafos.some(n=>n.estado==="en_cola"||n.estado==="construyendo")??!1,t=o?.en_curso?.some(n=>n.fase==="construir")??!1;return r||t||(o?.cola.length??0)>0}var Qp={encendido:{label:"Encendido",tone:"ok"},reiniciando:{label:"Reiniciándose",tone:"warn"},fallo:{label:"No arrancó",tone:"danger"},detenido:{label:"Detenido",tone:"neutral"}};function rc(e){return Object.hasOwn(Qp,e)?Qp[e]:{label:e,tone:"neutral"}}function tc(e){return e?.estado==="encendido"||e?.estado==="reiniciando"}var Wv=6e4;function wo(e,o=Date.now()){if(!e)return"nunca";let r=Math.floor((o-Date.parse(e))/Wv);if(r<1)return"hace un momento";if(r<60)return`hace ${r} min`;let t=Math.floor(r/60);if(t<24)return`hace ${t} h`;let n=Math.floor(t/24);return`hace ${n} ${n===1?"día":"días"}`}function Ca(e){let o=Math.round(e/1e3);if(o<60)return`${o} s`;let r=Math.round(o/60);if(r<60)return`${r} min`;let t=Math.floor(r/60),n=r%60;return n?`${t} h ${n} min`:`${t} h`}function Aa(e,o=Date.now(),r){if(e.fase==="revisar")return"revisando GitLab";let t=Math.max(0,o-Date.parse(e.desde)),n=e.estimado_ms??r,i=[];return n!==void 0&&i.push(`la última vez tardó ${Ca(n)}`),e.carril==="pesado"&&i.push("pesado"),`construyendo${e.de_cero?" de cero":""} desde hace ${Ca(t)}${i.length?` (${i.join(", ")})`:""}`}var Wp={pedido:"pedido del panel",cambio:"cambió en GitLab",revision:"le toca revisar",programada:"reconstrucción de cero programada"};function ac(e){return Object.hasOwn(Wp,e)?Wp[e]:e}function nc(e){let o=Math.min(e.pesados??e.paralelo,e.paralelo),r=e.ventana&&e.ventana.desde!==e.ventana.hasta?`, las pesadas solo de ${e.ventana.desde} a ${e.ventana.hasta}`:"";return`revisa cada repositorio cada ${e.intervaloMinutos} min; ${e.paralelo} a la vez, ${o} ${o===1?"pesado":"pesados"} (más de ${e.umbralPesadoMinutos??10} min); de cero cada ${e.reconstruirCadaDias} días desde las ${e.horaReconstruccion} h${r}`}function Di(e){if(e===void 0)return"—";let o=["B","KB","MB","GB","TB"],r=e,t=0;for(;r>=1024&&t<o.length-1;)r/=1024,t+=1;return`${new Intl.NumberFormat("es",{maximumFractionDigits:t?1:0}).format(r)} ${o[t]}`}function ic(e,o=Date.now()){return e?e.estado==="ok"?{label:"Funciona",tone:"ok",detail:`GitLab respondió ${wo(e.en,o)}.`}:{label:"Falla",tone:"danger",detail:`Ningún repositorio respondió ${wo(e.en,o)}: revise la credencial o la red.`}:{label:"Sin datos",tone:"neutral",detail:"El constructor todavía no preguntó a GitLab."}}function sc(e,o){return new Set(e.filter(r=>r.proyecto===o&&r.repo!=="_contratos"&&r.grafo).map(r=>r.repo)).size>=2}function lc(e,o,r=Date.now()){let{resumen:t}=e,n=[{key:"grafos",label:"Grafos de código",value:String(t.grafos),detail:t.mas_viejo?`el más viejo, enviado ${wo(t.mas_viejo.enviado_en,r)}`:"ninguno todavía",to:"/grafos",tone:"neutral"}];return t.sin_enviar&&n.push({key:"sin_enviar",label:"Grafos sin enviar",value:String(t.sin_enviar),detail:"su constructor no los envía",to:"/salud",tone:"warn"}),t.fallidos&&n.push({key:"fallidos",label:"Construcciones fallidas",value:String(t.fallidos),detail:"vea el error de cada una",to:"/grafos",tone:"danger"}),o?.sin_latido&&n.push({key:"sin_latido",label:"Constructor sin latido",value:o.latido?wo(o.latido,r):"nunca",detail:`sin informes en más de ${o.minutos_sin_latido} min`,to:"/grafos?pestana=constructor",tone:"danger"}),o?.credenciales?.rechazadas&&n.push({key:"credenciales_rechazadas",label:"Credenciales de GitLab rechazadas",value:String(o.credenciales.rechazadas),detail:"reemplace su token en Grafos",to:"/grafos?pestana=credenciales",tone:"danger"}),o?.credenciales?.por_vencer&&n.push({key:"credenciales_por_vencer",label:"Credenciales de GitLab por vencer",value:String(o.credenciales.por_vencer),detail:"vencen en 14 días o menos",to:"/grafos?pestana=credenciales",tone:"warn"}),n}function dc(e,o=""){let r=[{key:"grafos",label:"Grafos"},{key:"constructor",label:"Constructor"},...e?[{key:"credenciales",label:"Credenciales"}]:[]];return{tabs:r,opening:r.some(t=>t.key===o)?o:"grafos"}}var Yp={rechazada:{label:"Rechazada",tone:"danger"},sin_respuesta:{label:"Sin respuesta",tone:"warn"},aceptada:{label:"Aceptada",tone:"ok"}};function pc(e){return e===void 0?{label:"Sin usar todavía",tone:"neutral"}:Object.hasOwn(Yp,e)?Yp[e]:{label:e,tone:"neutral"}}var Ra={alcance:"",usuario:"oauth2",token:"",nota:"",vence_en:""},Yv=/^https:\/\/[^\s/?#@]+\/(?:[^\s/?#]+\/?)*$/i;function cc(e,{replacing:o=!1}={}){let r={};return!o&&!Yv.test(e.alcance.trim())&&(r.alcance="La dirección de un grupo de GitLab, como https://gitlab.viamatica.com/murano1/muranov3-ia/"),/^[^\s]{1,500}$/.test(e.token.trim())||(r.token="Pegue el token, sin espacios (hasta 500 caracteres)."),e.usuario.trim()&&!/^[^\s:]{1,100}$/.test(e.usuario.trim())&&(r.usuario="Sin espacios ni dos puntos; con un token de acceso sirve oauth2."),e.vence_en&&!/^\d{4}-\d{2}-\d{2}$/.test(e.vence_en)&&(r.vence_en="Una fecha (AAAA-MM-DD)."),e.nota.trim().length>200&&(r.nota="Hasta 200 caracteres."),r}function uc(e){return{alcance:e.alcance.trim(),token:e.token.trim(),...e.usuario.trim()?{usuario:e.usuario.trim()}:{},...e.nota.trim()?{nota:e.nota.trim()}:{},...e.vence_en?{vence_en:e.vence_en}:{}}}function mc(e){return{token:e.token.trim(),usuario:e.usuario.trim()||"oauth2",nota:e.nota.trim()||null,vence_en:e.vence_en||null}}var mt={"node-ts":"Node y TypeScript","node-ts-vendor":"Node y TypeScript, con vendor propio",angular:"Angular",gateway:"Gateway",php:"PHP con Zend Framework 1 (Murano V2 y V1)",personalizado:"Personalizado: solo las exclusiones extra"},Xv=/^(?!\/)(?!.*(?:\.\.|\/\/|@\{))(?!.*[/.]$)[^\s~^:?*[\\\p{Cc}]{1,250}$/u,Xp=200;function Ii(e){return e.split(`
`).map(o=>o.trim()).filter(Boolean)}function fc(e){return e.map(o=>({repositorio:o.repositorio,configurado:o.configurado,activo:o.activo,rama:o.rama??"",rama_efectiva:o.rama_efectiva,perfil:o.perfil??o.perfil_sugerido??"node-ts",excluir:(o.excluir??[]).join(`
`)}))}function gc(e){let o={};return e.forEach((r,t)=>{let n={},i=r.rama.trim();i&&!Xv.test(i)&&(n.rama="Escriba una rama válida para git, sin espacios ni «..», como development.");let s=Ii(r.excluir);(s.length>Xp||s.some(l=>l.length>300))&&(n.excluir=`Hasta ${Xp} líneas de hasta 300 caracteres.`),Object.keys(n).length&&(o[t]=n)}),o}function Jv(e){let o=e.rama.trim(),r=Ii(e.excluir);return{activo:e.activo,...o?{rama:o}:{},perfil:e.perfil,...r.length?{excluir:r}:{}}}function bc(e,o,r){let t={};for(let n of e)(n.configurado||n.activo)&&(t[n.repositorio]=Jv(n));return{repos:t,...o?{contratos:o}:{},...r?{revision:r}:{}}}var La={periodica:"Cada cierto tiempo",a_pedido:"Solo cuando se pide desde el panel"};function Pa(e){return{modo:e?.modo??"periodica",minutos:e?.minutos!==void 0?String(e.minutos):""}}function Da(e){let o=e.minutos.trim();if(e.modo==="periodica"&&o&&!/^\d{1,4}$/.test(o))return"Un número de minutos, de 1 a 1440, o vacío para el del constructor.";if(e.modo==="periodica"&&o&&(Number(o)<1||Number(o)>1440))return"De 1 a 1440 minutos."}function Ia(e){let o=e.minutos.trim();return e.modo==="periodica"&&o?{modo:"periodica",minutos:Number(o)}:{modo:e.modo}}function $c(e){return{intervaloMinutos:String(e.intervaloMinutos),paralelo:String(e.paralelo),pesados:String(e.pesados??1),umbralPesadoMinutos:String(e.umbralPesadoMinutos??10),ventana_desde:e.ventana?.desde??"20:00",ventana_hasta:e.ventana?.hasta??"06:00",reconstruirCadaDias:String(e.reconstruirCadaDias),horaReconstruccion:String(e.horaReconstruccion)}}var Zv={intervaloMinutos:[1,1440,"Cada cuántos minutos, de 1 a 1440."],paralelo:[1,16,"Cuántos a la vez, de 1 a 16."],pesados:[1,16,"Cuántos pesados a la vez, de 1 a 16."],umbralPesadoMinutos:[1,600,"Minutos, de 1 a 600."],reconstruirCadaDias:[1,365,"Días, de 1 a 365."],horaReconstruccion:[0,23,"Una hora, de 0 a 23."]},Jp=/^(?:[01]\d|2[0-3]):[0-5]\d$/;function vc(e){let o={};for(let[r,[t,n,i]]of Object.entries(Zv)){let s=e[r].trim();(!/^\d{1,4}$/.test(s)||Number(s)<t||Number(s)>n)&&(o[r]=i)}return!o.pesados&&!o.paralelo&&Number(e.pesados)>Number(e.paralelo)&&(o.pesados="No más que los que trabajan a la vez."),Jp.test(e.ventana_desde)||(o.ventana_desde="Una hora HH:MM, como 20:00."),Jp.test(e.ventana_hasta)||(o.ventana_hasta="Una hora HH:MM, como 06:00."),o}function hc(e){return{intervaloMinutos:Number(e.intervaloMinutos),paralelo:Number(e.paralelo),pesados:Number(e.pesados),umbralPesadoMinutos:Number(e.umbralPesadoMinutos),ventana:{desde:e.ventana_desde,hasta:e.ventana_hasta},reconstruirCadaDias:Number(e.reconstruirCadaDias),horaReconstruccion:Number(e.horaReconstruccion)}}function _c(e,o){let r={};for(let t of e)!t.configurado||!t.perfil||(r[t.repositorio]={activo:t.activo,...t.rama?{rama:t.rama}:{},perfil:t.perfil,...t.excluir?.length?{excluir:t.excluir}:{}});return{repos:r,contratos:o}}function Pi(e){return Object.entries(e??{}).map(([o,r])=>`${o} = ${r}`).join(`
`)}var Zp=e=>(e??[]).join(", ");function yc(e){return{servicios:Pi(e.servicios),anclas:Pi(e.anclas),variables_repo:e.variables?.repo??"",variables_archivo:e.variables?.archivo??"",variables_patron:e.variables?.patron??"",consumidores_carpeta:e.consumidores?.carpeta??"",consumidores_extensiones:Zp(e.consumidores?.extensiones),consumidores_excluir:Zp(e.consumidores?.excluir),gateway_repo:e.gateway?.repo??"",gateway_archivo:e.gateway?.archivo??"",gateway_ruta:e.gateway?.ruta??"",gateway_entrada:e.gateway?.entrada??"",proxy_repo:e.proxy?.repo??"",proxy_archivo:e.proxy?.archivo??"",proxy_claves:Pi(e.proxy?.claves)}}var Ea=/^[a-z0-9][a-z0-9._-]{0,99}$/,eh=/^[a-z0-9][a-z0-9-]{0,99}$/,oh=/^\/[A-Za-z0-9._~/-]{0,99}$/,rh=/^\.[a-z0-9]{1,10}$/;function ec(e){return e.length<=300&&!e.startsWith("/")&&!/[\\:\p{Cc}]/u.test(e)&&e.split("/").every(o=>o!==""&&o!=="."&&o!=="..")}function Sa(e,o,r){let t={};for(let n of Ii(e)){let i=n.indexOf("="),s=n.slice(0,i).trim(),l=n.slice(i+1).trim();if(i<1||!o(s)||!r(l))return{problem:n};t[s]=l}return{map:t}}function Ta(e){return e.split(",").map(o=>o.trim()).filter(Boolean)}function xc(e){let o={},r=Sa(e.servicios,p=>eh.test(p),p=>Ea.test(p));"problem"in r&&(o.servicios=`«${r.problem}»: escriba servicio = repositorio, en minúsculas.`);let t=Sa(e.anclas,p=>Ea.test(p),ec);"problem"in t&&(o.anclas=`«${t.problem}»: escriba repositorio = ruta/del/archivo.ts, dentro del repositorio.`);let n=Sa(e.proxy_claves,p=>oh.test(p),p=>Ea.test(p));"problem"in n&&(o.proxy_claves=`«${n.problem}»: escriba /ruta = repositorio.`);for(let p of["variables_repo","gateway_repo","proxy_repo"])e[p].trim()&&!Ea.test(e[p].trim())&&(o[p]="El nombre del repositorio, en minúsculas.");for(let p of["variables_archivo","consumidores_carpeta","gateway_archivo","gateway_entrada","proxy_archivo"])e[p].trim()&&!ec(e[p].trim())&&(o[p]="Una ruta relativa dentro del repositorio, con «/», sin «..».");e.variables_archivo.trim()&&!e.variables_archivo.includes("<repo>")&&(o.variables_archivo="Debe incluir <repo>, como ms-<repo>.env.");let i=e.variables_patron.trim();if(i)try{"servicio"in(new RegExp(`${i}|`).exec("")?.groups??{})||(o.variables_patron="Debe tener el grupo (?<servicio>…).")}catch{o.variables_patron="Una expresión regular válida, con el grupo (?<servicio>…)."}let s=e.gateway_ruta.trim();s&&s.split("<servicio>").length!==2&&(o.gateway_ruta="Debe incluir <servicio> una vez, como /api/<servicio>/*.");let l=Ta(e.consumidores_extensiones);e.consumidores_extensiones.trim()&&(l.length>10||!l.every(p=>rh.test(p)))&&(o.consumidores_extensiones="Hasta 10 extensiones separadas por comas, como .ts, .js.");let d=Ta(e.consumidores_excluir);return(d.length>20||d.some(p=>p.length>60))&&(o.consumidores_excluir="Hasta 20 patrones separados por comas."),o}function wc(e){let o=i=>{let s=Sa(i,()=>!0,()=>!0);return"map"in s&&Object.keys(s.map).length?s.map:void 0},r=i=>{let s=Object.fromEntries(Object.entries(i).filter(([,l])=>Array.isArray(l)?l.length:l));return Object.keys(s).length?s:void 0},t=i=>i.trim()||void 0,n={servicios:o(e.servicios),variables:r({repo:t(e.variables_repo),archivo:t(e.variables_archivo),patron:t(e.variables_patron)}),consumidores:r({carpeta:t(e.consumidores_carpeta),extensiones:Ta(e.consumidores_extensiones),excluir:Ta(e.consumidores_excluir)}),anclas:o(e.anclas),gateway:r({repo:t(e.gateway_repo),archivo:t(e.gateway_archivo),ruta:t(e.gateway_ruta),entrada:t(e.gateway_entrada)}),proxy:r({repo:t(e.proxy_repo),archivo:t(e.proxy_archivo),claves:o(e.proxy_claves)})};return Object.fromEntries(Object.entries(n).filter(([,i])=>i!==void 0))}var th={variables:"los archivos de variables",consumidores:"el código que usa las variables",gateway:"las rutas del gateway",proxy:"el proxy del front"},ah="/graphs/contracts/preview";function kc(e,o){let r={preview:void 0,failure:null,asking:!1},t,n,i=0,s=p=>{r={...r,...p},o(r)},l=p=>{let c=++i;s({asking:!0}),e(ah,p).then(u=>{c===i&&s({preview:u,failure:null,asking:!1})},u=>{c===i&&s({failure:u,asking:!1})})},d=()=>{clearTimeout(t),i++};return{ask(p,c){d(),n=p,t=setTimeout(()=>l(p),c)},retry(){n&&(d(),l(n))},stop(){d(),r.asking&&s({asking:!1})}}}function Ec(e){return e.length?`Cambió de dónde se leen ${e.map(r=>th[r]??r).join(", ")}: la vista previa usa lo que el constructor leyó antes, y el resultado nuevo llega con su próximo ciclo después de guardar.`:void 0}function Sc({overview:e,builder:o,now:r}){return a`<div class="group/tiles-vivas grid gap-2.5 overflow-visible border-linea border-0 rounded-none bg-transparent shadow-none">
    ${lc(e,o,r).map(t=>a`<${De} icon=${t.key==="grafos"?"grafos":"alerta"} section=${t.key==="grafos"?"grafos":"salud"} key=${t.key} label=${t.label} value=${t.value} hint=${t.detail} tone=${t.tone} to=${t.to} />`)}
  </div>`}function Cc({graphs:e,builder:o,now:r}){let t=e.error??o.error,n=e.error?"No se pudieron leer los grafos de código.":"No se pudo leer el estado del constructor de grafos.",i=()=>{e.error&&e.reload(),o.error&&o.reload()};return a`${t?a`<${R} ...${t} detail=${[n,t.detail].filter(Boolean).join(" ")} onRetry=${i} />`:null}
    ${e.data?a`<${Sc} overview=${e.data} builder=${o.data} now=${r} />`:null}`}function Tc(e){let o=new URLSearchParams;e.desde&&o.set("desde",e.desde),e.hasta&&o.set("hasta",e.hasta),e.proyecto&&o.set("project",e.proyecto.trim().toUpperCase());let r=o.toString();return r?`/indicators?${r}`:"/indicators"}function Ba(e){let o=new Date(e.getFullYear(),e.getMonth()-1,1);return`${o.getFullYear()}-${String(o.getMonth()+1).padStart(2,"0")}`}function mr(e,o=""){if(e==null)return"—";if(typeof e=="object")return`Sin dato (llega con ${e.spec})`;let r=Number.isInteger(e)?e:Math.round(e*10)/10;return o?`${r} ${o}`:String(r)}function Ac(e){return"sin_dato"in e?mr(e):jo(e.comprobados,e.resueltos)}function jo(e,o){return o?`${e} de ${o} (${Math.round(e/o*100)} %)`:`${e} de ${o}`}function Rc(e){let o=e.util??0,r=e.incorrecta??0,t=e.desactualizada??0;return`${o} ${o===1?"útil":"útiles"}, ${r} ${r===1?"incorrecta":"incorrectas"}, ${t} ${t===1?"desactualizada":"desactualizadas"}`}function nh(e){let o=e.curacion.segundos_entre_veredictos,r=mr(o,"s");return e.curacion.apurado?a`<${Z} tone="danger" dot=${!0}>${r}: apurado<//>`:r}var ih=[{key:"semana",label:"Semana",nowrap:!0,render:e=>`Desde el ${fe(e.semana)}`},{key:"escribieron",label:"Escribieron",render:e=>String(e.adopcion.escribieron)},{key:"leyeron",label:"Leyeron",render:e=>String(e.adopcion.leyeron)},{key:"conocimiento",label:"Conocimiento nuevo",render:e=>String(e.adopcion.entradas_conocimiento)},{key:"veredictos",label:"Veredictos",render:e=>`${e.curacion.veredictos} (${e.curacion.devueltas} devueltas)`},{key:"ritmo",label:"Entre veredictos",nowrap:!0,render:nh},{key:"uso",label:"Búsquedas, lecturas y grafos",render:e=>`${e.uso.busquedas} · ${e.uso.lecturas} · ${e.uso.consultas_grafos}`},{key:"reportes",label:"Reportes",render:e=>Rc(e.uso.reportes)}],qa=[{name:"Entradas nuevas",color:"bg-brillo"},{name:"Veredictos",color:"bg-marca"}],sh=new Intl.DateTimeFormat("es",{day:"numeric",month:"short"});function Oa(e){return{key:e.semana,label:sh.format(new Date(`${e.semana}T12:00:00`)),values:[e.adopcion.entradas_conocimiento,e.curacion.veredictos]}}function Ma({weeks:e}){let o=e.flatMap(r=>Object.entries(r.curacion.por_revisor??{}).map(([t,n])=>({week:r.semana,reviewer:t,...n})));return a`<${de}
      caption="Por semana"
      columns=${ih}
      rows=${e}
      rowKey=${r=>r.semana}
      empty="No hay semanas en ese rango."
    />
    ${o.length?a`<${de}
            caption="Veredictos por revisor"
            columns=${[{key:"semana",label:"Semana",nowrap:!0,render:r=>fe(r.week)},{key:"revisor",label:"Revisor",render:r=>r.reviewer},{key:"veredictos",label:"Veredictos",render:r=>String(r.veredictos)},{key:"ritmo",label:"Entre veredictos (mediana)",render:r=>mr(r.segundos_entre_veredictos,"s")}]}
            rows=${o}
            rowKey=${r=>`${r.week}:${r.reviewer}`}
            empty=""
          />`:null}`}function Lc({sessions:e}){return e.length?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="inicio-sesiones">
    <${P} level=${2} id="inicio-sesiones">Sesiones de las últimas 24 horas<//>
    <ul class="grid gap-2.5 p-0 list-none [&_li]:flex [&_li]:items-center [&_li]:gap-2.5">
      ${e.map(o=>a`<li key=${`${o.desde}-${o.usuario}-${o.direccion}`}>
          <${Qo} name=${o.usuario} size="sm" /><span><${W} to=${`/usuarios/${o.usuario}`}>${o.usuario}<//> (${bo(o.rol)}) <span class="block text-nota text-tenue">${ee(o.desde)}, desde <code class="wrap-anywhere">${o.direccion||"dirección desconocida"}</code></span></span>
        </li>`)}
    </ul>
  </section>`:null}function Pc({notices:e,missing:o=[]}){return!e.length&&!o.length?null:a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status">
    ${e.length?a`<p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Avisos de seguridad de la última semana</p>
            <ul class="mt-0.5 text-nota">
              ${e.map(r=>a`<li key=${`${r.en}-${r.texto}`}>${r.texto}, ${ee(r.en)}</li>`)}
            </ul>`:null}
    ${o.length?a`<p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Sin segundo factor, con el panel en la red</p>
            <p class="mt-0.5 text-nota">
              ${o.map(({usuario:r,rol:t})=>`${r} (${bo(t)})`).join(", ")}: no entran al panel desde su PC hasta
              activarlo desde el propio servidor.
            </p>`:null}
  </div>`}function Dc({problems:e,warnings:o}){return a`${e.length?a`<div class="group/banner-error px-3.5 py-2.5 rounded-lg bg-error-tenue" role="alert">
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
        </div>`:null}`}function Lr(e,o){return e?o:"ok"}function Ic({report:e}){let o=e.problemas_de_carga.length;return a`<div class="group/tiles-vivas grid grid-cols-2 gap-2.5 overflow-visible border-linea border-0 rounded-none bg-transparent [grid-template-columns:repeat(auto-fill,_minmax(max(10rem,_25%),_1fr))] shadow-none @min-[40rem]:grid-cols-4 [&:has(>_:only-child)]:w-fit [&:has(>_:only-child)]:[grid-template-columns:minmax(12rem,_max-content)]">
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
  </div>`}function Je(e,o,r,t,n){return{key:o,label:r,help:t,kind:e,count:n.length,findings:n}}function qi(e){return[...ph(e),Je("problem","problemas_de_carga","Notas que no se pudieron cargar","El servidor no las sirve hasta que se corrijan.",e.problemas_de_carga.map(o=>({paths:[o.path],detail:o.message,actions:[{kind:"editar",label:"Corregir el texto",ruta:o.path}]}))),Je("problem","ids_duplicados","IDs repetidos","El mismo ID está en más de un archivo: abrir o editar esa entrada por su ID falla hasta que quede uno solo.",e.ids_duplicados.map(o=>({refs:[o.id],paths:o.paths,actions:o.paths.map(r=>({kind:"reparar",label:`Conservar el ID en ${Bi(r)}`,body:{tipo:"id_repetido",conserva:r,otra:o.paths.find(t=>t!==r)},confirm:`${Bi(r)} conserva ${o.id} y los enlaces que ya lo nombran; la otra copia recibe un ID nuevo.`}))}))),Je("problem","enlaces_rotos","Enlaces rotos","Enlaces que no llevan a ninguna nota del vault.",e.enlaces_rotos.map(o=>({refs:[o.id],detail:o.enlaces.join(", "),actions:[{kind:"abrir",label:"Abrir la entrada",to:`/entradas/${o.id}`}]}))),Je("problem","metadatos","Notas que no cumplen las reglas","Frontmatter, ID, nombre del archivo o cuerpo fuera de las reglas del vault; incluye posibles secretos, marcadores de conflicto y notas demasiado grandes.",e.metadatos.map(o=>({refs:[o.id],detail:o.problemas.map(r=>`${r.field}: ${r.message}`).join("; "),actions:[{kind:"abrir",label:"Abrir la entrada",to:`/entradas/${o.id}`}]}))),Je("problem","adjuntos_sin_ficha","Adjuntos sin ficha","Archivos adjuntos que ninguna ficha DOC describe.",e.adjuntos_sin_ficha.map(o=>({paths:[o],actions:[{kind:"reparar",label:"Registrarlo como documento",body:{tipo:"adjunto_sin_ficha",ruta:o,accion:"registrar"}},{kind:"reparar",label:"Quitar el archivo",body:{tipo:"adjunto_sin_ficha",ruta:o,accion:"quitar"},confirm:`${Bi(o)} sale del vault; queda en el historial.`}]}))),Je("problem","documentos_sin_archivo","Documentos sin archivo","Fichas DOC cuyo archivo falta en el vault.",e.documentos_sin_archivo.map(o=>({refs:[o],actions:[{kind:"subir",label:"Subir el archivo",id:o},{kind:"reparar",label:"Archivar la ficha",body:{tipo:"documento_sin_archivo",id:o,accion:"archivar"},confirm:`${o} queda archivado: deja de ofrecerse, y se puede volver a poner vigente.`}]}))),Je("problem","documentos_modificados","Documentos modificados","El archivo ya no coincide con la huella SHA-256 que se registró al subirlo.",e.documentos_modificados.map(o=>({refs:[o],actions:[{kind:"reparar",label:"Aceptarlo como versión nueva",body:{tipo:"documento_modificado",id:o,accion:"aceptar"},confirm:`El archivo como está ahora pasa a ser la versión siguiente de ${o}, si pasa el control de una subida.`},{kind:"reparar",label:"Volver al archivo registrado",body:{tipo:"documento_modificado",id:o,accion:"volver"},confirm:`El archivo de ${o} vuelve al que registró su ficha; el cambiado queda en el historial.`}]}))),Je("warning","contenido_duplicado","Contenido duplicado","Entradas con el mismo texto: puede ser una copia, o no. Es un aviso y no cuenta como problema.",e.contenido_duplicado.map(o=>({refs:o}))),Je("warning","entradas_parecidas","Entradas que se parecen","Fixes o funcionalidades de un mismo proyecto o de proyectos hermanos con la misma incidencia o commits en común, y que ninguna nombra a la otra: puede ser el mismo trabajo registrado dos veces, o no. Es un aviso y no cuenta como problema.",(e.entradas_parecidas??[]).map(o=>({refs:[o.a,o.b],detail:lh(o),actions:[{kind:"reparar",label:"Relacionarlas",body:{tipo:"entradas_parecidas",a:o.a,b:o.b,accion:"relacionar"},confirm:`${o.a} y ${o.b} se nombran en «relacionados»; las dos siguen vigentes.`},{kind:"abrir",label:`Retirar ${o.a} a favor de ${o.b}`,to:Bc(o.a,o.b)},{kind:"abrir",label:`Retirar ${o.b} a favor de ${o.a}`,to:Bc(o.b,o.a)}]}))),Je("pending","propuestas_pendientes","Propuestas pendientes","Esperan la revisión de otra persona con rol de revisor o administrador.",e.propuestas_pendientes.map(o=>({refs:[o]}))),Je("pending","resueltos_sin_evidencia","Resueltos sin evidencia","Fixes y funcionalidades declarados resueltos sin ningún commit: quien los registró debe completar repositorio, rama y commits, o reabrirlos.",e.resueltos_sin_evidencia.map(o=>({refs:[o],actions:[{kind:"asignar",label:"Asignar",id:o,para:"autor"}]}))),Je("pending","resueltos_sin_verificar","Resueltos sin verificar hace más de 14 días","Cambios resueltos que todavía esperan a QA o a un revisor, contados desde la fecha de resolución (o la última actualización, si no la tienen).",e.resueltos_sin_verificar.map(o=>({refs:[o]}))),Je("pending","cambios_estancados","Cambios estancados","Reportados o en análisis sin ninguna actualización en más de 90 días: conviene retomarlos o descartarlos con motivo. Nada cambia solo.",e.cambios_estancados.map(o=>({refs:[o],actions:[{kind:"asignar",label:"Asignar",id:o,para:"autor"}]}))),Je("pending","vencidos","Asignados vencidos","Lo asignado a una persona cuyo plazo pasó: se ve en rojo en las colas y en «Mi día», y ya se avisó a quien lo tiene y al titular del proyecto. Reasígnelo si esa persona no puede.",(e.vencidos??[]).map(o=>({refs:[o],actions:[{kind:"asignar",label:"Reasignar",id:o,para:"revision"}]}))),Je("pending","documentos_para_revisar","Documentos para revisar","Llegó el día en que su ficha pide revisarlos de nuevo: quien los mantiene al día los revisa y pone la fecha siguiente, o sube una versión nueva.",(e.documentos_para_revisar??[]).map(o=>({refs:[o],actions:[{kind:"abrir",label:"Abrir el documento",to:`/documentos/${o}`}]}))),Je("warning","grafos_desactualizados","Grafos de código sin enviar","Grafos que su constructor no envía hace más de los días configurados (graphs.staleAfterDays): puede haberse detenido. Es un aviso y no cuenta como problema.",e.grafos_desactualizados.map(o=>({detail:o}))),{key:"pendientes_de_verificacion",label:"Pendientes de verificación",help:"Entradas que un revisor todavía no marcó como verificadas.",kind:"pending",count:e.pendientes_de_verificacion,findings:[]}]}function lh(e){return[e.incidencia?.length?`${e.incidencia.length===1?"Incidencia":"Incidencias"} ${e.incidencia.join(", ")}`:"",e.commits?.length?`${e.commits.length===1?"commit":"commits"} ${e.commits.map(o=>o.slice(0,8)).join(", ")} en común`:""].filter(Boolean).join("; ")}function Bc(e,o){return`/entradas/${e}?${new URLSearchParams({retirar_a_favor_de:o})}`}function Bi(e){return e.slice(e.lastIndexOf("/")+1)}var dh="el vault no admite escrituras";function ph(e){let o=e.servidor;if(!o)return[];let r=o.vault;return[Je("problem","vault_bloqueado","Vault bloqueado","Git no admite commits en el vault: nadie puede escribir hasta liberarlo. Las lecturas siguen funcionando.",r?[r.liberable?{detail:r.detalle,actions:[{kind:"reparar",label:"Liberar el vault",body:{tipo:"vault_bloqueado"},confirm:"Se aborta el merge o el rebase pendiente, o se quita el bloqueo de un git que se cortó, y se confirman las ediciones que esperaban."}]}:{detail:`${r.detalle}. No se libera desde el panel: lo resuelve el administrador del equipo en la consola.`}]:[]),Je("problem","servidor_problemas","Problemas del servidor","Sincronización, auditoría, cuentas, certificado y respaldo: lo que el servidor sabe de sí mismo.",o.problemas.filter(t=>!t.startsWith(dh)).map(t=>({detail:t}))),Je("warning","servidor_avisos","Avisos del servidor","Lo que conviene atender antes de que sea un problema.",o.avisos.map(t=>({detail:t})))]}function qc(e){let o=e.filter(r=>r.count>0||r.findings.length>0);return{found:o,clean:e.filter(r=>!o.includes(r))}}function Na(e){return qi(e).filter(o=>o.kind==="problem").reduce((o,r)=>o+r.count,0)}var ch=[{key:"vault",count:(e,o)=>o?Na(o):void 0,task:e=>`${X(e,"problema","problemas")} en el vault: notas que no cargan, IDs repetidos, enlaces rotos o archivos sin ficha`,quiet:"El vault no tiene problemas",to:"/salud",action:"Ver en Salud"},{key:"conocimiento",count:e=>e?.conocimiento_por_verificar,task:e=>`${X(e,"entrada de conocimiento espera","entradas de conocimiento esperan")} verificación`,quiet:"No hay conocimiento por verificar",to:"/verificacion",action:"Verificar"},{key:"revision",count:(e,o,r)=>r,task:e=>`${X(e,"entrada verificada vuelve","entradas verificadas vuelven")} a revisarse: pasaron 180 días`,quiet:"Nada de lo verificado vence todavía",to:"/verificacion",action:"Revisar"},{key:"catalogo",count:e=>e?.catalogo_por_aceptar,task:e=>`${X(e,"entrada del catálogo espera","entradas del catálogo esperan")} que se acepte su grupo`,quiet:"El catálogo está aceptado",to:"/verificacion",action:"Aceptar"},{key:"propuestas",count:e=>e?.propuestas_pendientes,task:e=>`${X(e,"propuesta espera","propuestas esperan")} una decisión`,quiet:"No hay propuestas pendientes",to:"/propuestas",action:"Revisar"},{key:"fuera_de_rama",count:e=>e?.resueltos_fuera_de_rama,task:e=>`${X(e,"cambio resuelto tiene","cambios resueltos tienen")} commits que no están en su rama`,quiet:"Los commits de lo resuelto están en su rama",to:"/verificacion?estado=resuelto&evidencia=no-encontrada",action:"Ver"},{key:"sin_evidencia",count:e=>e?.resueltos_sin_evidencia,task:e=>`${X(e,"cambio resuelto no tiene","cambios resueltos no tienen")} su evidencia (repositorio, rama y commits)`,quiet:"Lo resuelto tiene su evidencia",to:"/salud",action:"Ver en Salud"},{key:"sin_verificar",count:e=>e?.resueltos_sin_verificar,task:e=>`${X(e,"cambio resuelto espera","cambios resueltos esperan")} verificación hace más de 14 días`,quiet:"Ningún resuelto espera más de 14 días",to:"/verificacion?estado=resuelto&espera=14&espera_desde=resolucion",action:"Verificar"},{key:"documentos",count:e=>e?.documentos_para_revisar,task:e=>`${X(e,"documento llegó","documentos llegaron")} al día de revisarse de nuevo`,quiet:"Ningún documento espera su revisión",to:"/salud",action:"Ver en Salud"},{key:"estancados",count:e=>e?.cambios_estancados,task:e=>`${X(e,"cambio abierto lleva","cambios abiertos llevan")} más de 90 días sin actualizarse`,quiet:"Ningún cambio está estancado",to:"/salud",action:"Ver en Salud"},{key:"parecidas",count:(e,o)=>o?.entradas_parecidas?.length,task:e=>`${X(e,"par de entradas se parece","pares de entradas se parecen")}: la misma incidencia o commits en común`,quiet:"No hay entradas que se parezcan",to:"/salud",action:"Ver en Salud"},{key:"tokens",count:e=>e?.tokens_por_vencer.length,task:e=>`${X(e,"token vence","tokens vencen")} en menos de 14 días`,quiet:"Ningún token vence pronto",to:"/usuarios",action:"Ver en Usuarios"},{key:"archivos",count:e=>e?.archivos_sin_commit.length,task:e=>`${X(e,"archivo editado","archivos editados")} en el servidor sin confirmar`,quiet:"No hay ediciones sin confirmar",action:"Sincronizar"},{key:"kit",count:e=>e?.personas_sin_kit,task:e=>`${X(e,"persona con cuenta activa no tiene","personas con cuenta activa no tienen")} el kit o no usó la base en 14 días`,quiet:"Todos tienen el kit y usan la base",to:"/usuarios?sin_actividad=si",action:"Ver en Usuarios"},{key:"grafos",count:(e,o)=>o?.grafos_desactualizados.length,task:e=>`${X(e,"grafo de código no se envía","grafos de código no se envían")} hace más de los días configurados`,quiet:"Los grafos de código están al día",to:"/grafos",action:"Ver en Grafos"}];function Oc(e,o,r){let t=[],n=[];for(let i of ch){let s=i.count(e,o,r);typeof s=="number"&&(s>0?t.push({key:i.key,count:s,text:i.task(s),action:i.action,...i.to?{to:i.to}:{}}):n.push({key:i.key,text:i.quiet}))}return{tasks:t,quiet:n}}function ja(e){let o=ae(async()=>{let t=await M.post("/vault/sync",{},{timeoutMs:tt}),n=t.confirmados.length;V(n?{kind:"ok",title:"Ediciones confirmadas",detail:`${X(n,"archivo","archivos")} en el commit ${ue(t.commit)}`}:{kind:"ok",title:"No había ediciones sin confirmar"}),e()}),r=ae(async()=>{let t=await M.post("/vault/reload",{},{timeoutMs:tt}),n=t.problemas_de_carga.length;V({kind:"ok",title:"Índice recargado",detail:`${X(t.entradas,"entrada","entradas")}${n?`; ${X(n,"nota","notas")} sin cargar`:""}`}),e()});return{sync:o,reload:r}}var uh=6e4,Mc="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none",Nc="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none";function jc(){let e=ye(),o=D("/status"),r=Ho(e?.user),t=D(r?"/health":null),n=D("/graphs"),i=D("/graphs/builder"),s=D(r?"/avisos-seguridad":null),l=D(r?"/sessions/recent":null),d=D("/verification/review?limit=1"),[p,c]=$(void 0);Y(()=>{o.data&&c(o.data)},[o.data]);let u=()=>{o.reload(),t.reload(),n.reload(),i.reload(),s.reload(),l.reload(),d.reload()};Y(()=>{let I=()=>{document.visibilityState==="visible"&&o.reload()},q=setInterval(I,uh);return document.addEventListener("visibilitychange",I),()=>{clearInterval(q),document.removeEventListener("visibilitychange",I)}},[o.reload]);let{sync:f}=ja(u),m=o.data??p,v=e?.user,{tasks:b,quiet:g}=Oc(m,t.data,d.data?.total),x=b.find(I=>I.to),h=a`${x?a`<${W} to=${x.to??"/"} variant="primary">Empezar por lo primero<//>`:null}
    <${_} variant="secondary" busy=${t.loading} onClick=${u}>Actualizar<//>`,y=D("/indicators"),C=D("/me/dia"),k=new Date().getHours(),w=`${k<12?"Buenos días":k<19?"Buenas tardes":"Buenas noches"}, ${(v?.name??"").split(" ")[0]}`,K=b.length?`Hay ${X(b.length,"cosa","cosas")} por atender. ${x?`Lo primero: ${x.text}.`:""}`:"Todo está al día: nada espera a una persona.";return a`<${J}
    title=${w}
    help=${Me("/")}
    description=${K}
    cover=${a`<${Id} />`}
    actions=${h}
  >
    ${o.error?a`<${R} ...${o.error} onRetry=${o.reload} />`:null}
    ${t.error?a`<${R} ...${t.error} onRetry=${t.reload} />`:null}
    ${m?a`<${Dc} problems=${m.problemas} warnings=${m.avisos} />`:null}
    <${Pc} notices=${s.data?.avisos??[]} missing=${s.data?.sin_segundo_factor??[]} />
    ${m?a`<${Ic} report=${m} />`:null}
    <div class="grid items-start gap-4 @min-[50rem]:[grid-template-columns:minmax(0,_1.9fr)_minmax(0,_1fr)]">
      <div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 @max-[50rem]:contents">
        ${C.data?.asignado.length?a`<${Li} day=${C.data} links=${!0} />`:null}
        ${m?a`<${Vp}
                tasks=${b}
                tokens=${m.tokens_por_vencer??[]}
                files=${m.archivos_sin_commit??[]}
                syncing=${f.busy}
                onSync=${r?f.run:void 0}
              />`:o.loading?a`<div class=${Nc}><${U} label="Cargando lo que espera" /></div>`:null}
        ${y.data?a`<section class=${Mc} aria-labelledby="inicio-semanas">
                <div class="group/actions flex flex-wrap items-center gap-2 justify-between group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${P} level=${2} id="inicio-semanas">Semana a semana<//><${W} to="/indicadores">Ver los indicadores<//></div>
                <${xa} label="Semana a semana" series=${qa} rows=${y.data.semanas.map(Oa)} />
              </section>`:null}
        ${t.loading&&!t.data?a`<div class=${Nc}><${U} label="Revisando la salud del vault" /></div>`:null}
        ${r?a`<${Lc} sessions=${l.data?.sesiones??[]} />`:null}
        ${m?a`<div class="@max-[50rem]:order-last"><${jp} report=${m} toServer=${r} /></div>`:null}
      </div>
      <div class="group/dashboard-side group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 @max-[50rem]:contents">
        ${y.data?a`<section class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" data-seccion="verificacion"><${wa}
                part=${y.data.actual.confianza.verificadas}
                total=${y.data.actual.confianza.conocimiento}
                label="Conocimiento verificado"
                detail=${`${y.data.actual.confianza.verificadas.toLocaleString("es-EC")} de ${y.data.actual.confianza.conocimiento.toLocaleString("es-EC")} entradas tienen el sello de un revisor.`}
              /></section>`:null}
        <${Cc} graphs=${n} builder=${i} now=${Date.now()} />
        <${ka} checks=${g} />
        ${v?a`<section class=${Mc} aria-labelledby="inicio-sesion">
                <${P} level=${2} id="inicio-sesion">Su sesión<//>
                <${ve}
                  items=${[{label:"Usuario",value:`${v.name} (${v.user})`},{label:"Rol",value:bo(v.role)},{label:"Proyectos",value:Sr(v.projects)},{label:"Su token vence",value:a`${Oe(v.expires)} <${Yo} user=${v} />`}]}
                />
                <p><${W} to=${`/usuarios/${v.user}`}>Ver o renovar su usuario<//></p>
              </section>`:null}
      </div>
    </div>
  <//>`}function ie({id:e,value:o,onInput:r,rows:t=4,maxLength:n,code:i=!1,invalid:s=!1,describedBy:l,required:d=!1,disabled:p=!1,autofocus:c=!1}){let u=Re(null);return Y(()=>{c&&u.current?.focus()},[]),a`<textarea
    id=${e}
    ref=${u}
    class=${i?"w-full min-h-17 px-2.5 py-2 border rounded-lg border-control bg-superficie text-tinta text-nota font-mono transition-colors resize-y group-[&]/listing-tools:w-auto group-[&]/listing-tools:max-w-56 hover:border-tenue aria-invalid:border-error disabled:bg-hundido placeholder:text-tenue disabled:cursor-not-allowed disabled:opacity-70":"w-full min-h-17 px-2.5 py-2 border rounded-lg border-control bg-superficie text-tinta transition-colors resize-y group-[&]/listing-tools:w-auto group-[&]/listing-tools:max-w-56 hover:border-tenue aria-invalid:border-error disabled:bg-hundido placeholder:text-tenue disabled:cursor-not-allowed disabled:opacity-70"}
    value=${o}
    onInput=${f=>r(f.currentTarget.value)}
    rows=${t}
    maxlength=${n}
    aria-invalid=${s?"true":void 0}
    aria-describedby=${l}
    required=${d}
    disabled=${p}
    spellcheck=${!i}
  ></textarea>`}var mh=["Desarrollo","Soporte","Calidad","Infraestructura","Producto","Proyectos"];function Oi(e,o){return[{value:"",label:e},...o.map(([r,t])=>({value:r,label:t}))]}function Xo(e,o=""){let r=e?.length?e:mh;return Oi("Sin definir",[...o&&!r.includes(o)?[o]:[],...r].map(t=>[t,t]))}var Fa=[{value:"interno",label:"Personal de la empresa"},{value:"proveedor",label:"Proveedor externo"},{value:"temporal",label:"Temporal o pasante"}],Pr=Oi("Sin definir",[["alta","Alta: detiene la operación"],["media","Media: molesta, pero se sigue"],["baja","Baja: puede esperar"]]),Fc=[{value:"activo",label:"Activo"},{value:"mantenimiento",label:"En mantenimiento"},{value:"retirado",label:"Retirado"}],za=Oi("Sin definir",[["manual","Manual"],["contrato","Contrato"],["tecnico","Documento técnico"],["acta","Acta"],["pruebas","Pruebas"]]),Ua=[{value:"interna",label:"Interna: todo el equipo"},{value:"restringida",label:"Confidencial: solo el proyecto"}];function fr(e,o){return[{value:"",label:o},...(e??[]).filter(r=>r.active!==!1&&!r.service).map(r=>({value:r.user,label:`${r.name} (${r.user})`}))]}function gr(e,o){return o?e.find(r=>r.value===o)?.label??String(o):"—"}function Ke({to:e,title:o,id:r,detail:t,mark:n}){let i=a`<a class="group/row-link block min-w-48 no-underline @max-[34rem]:min-w-0" href=${Ve} onClick=${Ye(e)}><span class="block font-medium group-[&]/row-link:font-semibold group-[&]/row-link:text-tinta group-[:hover]/row-link:text-accion group-[:hover]/row-link:underline">${o}</span> <code class="block text-nota text-tenue">${r}</code></a>${t?a`<span class="block mt-0.5 text-nota text-suave">${t}</span>`:null}`;return n?a`<span class="flex items-center gap-2.5 [&>span:last-child]:min-w-0">${n}<span>${i}</span></span>`:i}function Mi(e){return e?e.split("/").pop()??e:"—"}var fh=[{key:"documento",label:"Documento",render:e=>a`<${Ke} mark=${a`<${Co} type=${"documento"} />`} to=${`/documentos/${e.id}`} title=${e.titulo} id=${e.id} />`},{key:"proyecto",label:"Proyecto",nowrap:!0,render:e=>e.proyecto??"—"},{key:"archivo",label:"Archivo",render:e=>a`<span class="inline-block min-w-36 wrap-anywhere">${Mi(e.archivo)}</span>`},{key:"version",label:"Versión",nowrap:!0,render:e=>e.version_documento??"—"},{key:"tamano",label:"Tamaño",nowrap:!0,render:e=>co(e.tamano_bytes)},{key:"fecha",label:"Fecha del documento",nowrap:!0,render:e=>fe(e.fecha_documento)},{key:"actualizado",label:"Actualizado",nowrap:!0,render:e=>fe(e.actualizado)}];function Va({documents:e,empty:o="No hay documentos con esos filtros."}){return a`<${de}
    caption="Documentos"
    columns=${fh}
    rows=${e}
    rowKey=${r=>r.id}
    empty=${o}
  />`}var Ni={borrador:{label:"Borrador",tone:"neutral"},vigente:{label:"Vigente",tone:"neutral"},obsoleto:{label:"Obsoleto",tone:"neutral"},archivado:{label:"Archivado",tone:"neutral"},reportado:{label:"Reportado",tone:"danger"},"en-analisis":{label:"En análisis",tone:"warn"},resuelto:{label:"Resuelto",tone:"info"},descartado:{label:"Descartado",tone:"neutral"},propuesta:{label:"Propuesta",tone:"warn"},aceptada:{label:"Aceptada",tone:"info"},reemplazada:{label:"Reemplazada",tone:"neutral"},rechazada:{label:"Rechazada",tone:"neutral"},activo:{label:"Activo",tone:"info"},mantenimiento:{label:"En mantenimiento",tone:"warn"},retirado:{label:"Retirado",tone:"neutral"}};function Uc(e){if(!(typeof e!="string"||!e))return Ni[e]??{label:e,tone:"neutral"}}var zc=["reportado","en-analisis","resuelto"];function Vc(e){let o=typeof e.estado_cambio=="string"?e.estado_cambio:void 0,r=typeof e.estado_decision=="string"?e.estado_decision:void 0;if(o){if(o==="descartado")return[{key:"reportado",label:"Reportado",state:"done"},{key:"descartado",label:"Descartado",state:"current",tone:"neutral"}];let t=zc.indexOf(o);if(t<0)return;let n=zc.map((l,d)=>({key:l,label:Ni[l]?.label??l,state:d<t?"done":d===t?"current":"todo"})),s=o==="resuelto"?e.verificacion:void 0;return s==="verificado"?(n[2]={...n[2],key:"resuelto",label:"Resuelto",state:"done"},n.push({key:"verificado",label:"Verificado",state:"current",tone:"ok"})):s==="devuelta"?(n[2]={...n[2],key:"resuelto",label:"Resuelto",state:"done"},n.push({key:"devuelta",label:"Devuelto",state:"current",tone:"danger"})):n.push({key:"verificado",label:"Verificado",state:"todo"}),n}if(r){if(r==="propuesta")return[{key:"propuesta",label:"Propuesta",state:"current"},{key:"aceptada",label:"Aceptada",state:"todo"}];let t=Ni[r];return t?[{key:"propuesta",label:"Propuesta",state:"done"},{key:r,label:t.label,state:"current",tone:r==="aceptada"?"info":"neutral"}]:void 0}}function ko({value:e}){let o=Uc(e);return o?a`<${Z} tone=${o.tone} dot>${o.label}<//>`:"—"}var gh={verificado:{tone:"ok",label:"Verificada"},pendiente:{tone:"warn",label:"Pendiente"},devuelta:{tone:"danger",label:"Devuelta"},"no-verificable":{tone:"neutral",label:"No verificable"}};function $o({value:e}){let o=typeof e=="string"?gh[e]:void 0;return o?a`<${Z} tone=${o.tone} dot>${o.label}<//>`:typeof e=="string"&&e?e:"—"}var bh=new Set(["estado","estado_cambio","estado_decision","estado_proyecto"]),$h=new Set(["id","titulo"]);function Hc(e){let o=po(e);if(!o)return String(e);let r=it(e);return a`<${Be} id=${o} />${r&&r!==o?a` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${r}</span>`:null}`}function me(e,o){return o==null||o===""?"—":e==="tipo"?ze(String(o)):e==="verificacion"?a`<${$o} value=${o} />`:bh.has(e)&&typeof o=="string"?a`<${ko} value=${o} />`:Ko(o)?Hc(o):Array.isArray(o)?o.length?o.every(Ko)?a`<span class="flex flex-wrap gap-x-2 gap-y-1">${o.map(r=>a`<span key=${String(r)}>${Hc(r)}</span>`)}</span>`:o.map(String).join(", "):"—":typeof o=="boolean"?o?"Sí":"No":e==="creado"||e==="actualizado"||e.startsWith("fecha_")?fe(o):typeof o=="object"?a`<code>${JSON.stringify(o)}</code>`:String(o)}function vh(e,o){return!Array.isArray(e)||!e.length?me("commits",e):a`<span class="flex flex-wrap gap-x-2 gap-y-1">${e.map(r=>{let t=cd(o,String(r)),n=a`<code>${String(r)}</code>`;return a`<span key=${String(r)}>${t?a`<a href=${t} target="_blank" rel="noopener noreferrer">${n}</a>`:n}</span>`})}</span>`}function Ha({frontmatter:e,path:o,repository:r}){let t=Object.entries(e).filter(([n])=>!$h.has(n)).map(([n,i])=>({label:Xe(n),value:n==="commits"?vh(i,r):me(n,i)}));return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
    <${ve} items=${[...t,{label:"Archivo",value:a`<code class="wrap-anywhere">${o}</code>`}]} />
  </div>`}function Gc(e,o){let r=pr(e.body).find(t=>t.title===o)?.content??"";return r&&r!=="_Pendiente._"?r:""}function Kc({entry:e}){let{frontmatter:o}=e,r=Gc(e,"Resumen"),t=Gc(e,"Notas de versión");return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${ve}
        items=${[{label:"Archivo",value:a`<span class="wrap-anywhere">${Mi(String(o.archivo??""))}</span>`},{label:"Formato",value:me("formato",o.formato)},{label:"Versión",value:me("version",o.version)},{label:"Tamaño",value:co(o.tamano_bytes)},{label:"Fecha del documento",value:me("fecha_documento",o.fecha_documento)},{label:"Proyecto",value:me("proyecto",o.proyecto)},{label:"Módulo",value:me("modulo",o.modulo)},{label:"Actualizado",value:a`${me("actualizado",o.actualizado)} ${me("actualizado_por",o.actualizado_por)}`},{label:"Clase",value:gr(za,typeof o.clase=="string"?o.clase:void 0)},{label:"Quién puede verlo",value:gr(Ua,String(o.confidencialidad??"interna"))},{label:"Lo mantiene al día",value:me("responsable",o.responsable)},{label:"Revisar de nuevo",value:me("revisar_el",o.revisar_el)},{label:"SHA-256",value:a`<code class="wrap-anywhere">${String(o.sha256??"—")}</code>`}]}
      />
    </div>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="documento-resumen">
      <${P} level=${2} id="documento-resumen">Resumen<//>
      ${r?a`<pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${r}</pre>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Sin resumen. Agréguelo desde la ficha.</p>`}
    </section>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="documento-versiones">
      <${P} level=${2} id="documento-versiones">Notas de versión<//>
      ${t?a`<pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${t}</pre>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Sin notas.</p>`}
    </section>`}function we(){let e=Re(null);return Y(()=>{e.current!==null&&(document.getElementById(e.current)?.focus(),e.current=null)}),o=>{e.current=o}}function Bo({id:e,label:o,file:r,onChange:t,accept:n,hint:i,error:s,disabled:l=!1}){let[d,p]=$(!1),c=v=>{v.preventDefault(),l||p(!0)},u=v=>{v.preventDefault(),p(!1);let b=v.dataTransfer?.files?.[0];if(l||!b)return;let g=document.getElementById(e);g&&(g.value=""),t(b)},f=[`${e}-chosen`,i?`${e}-hint`:"",s?`${e}-error`:""].filter(Boolean).join(" "),m=d?s?"relative flex flex-wrap items-center gap-x-4 gap-y-2 p-3 border-dashed border rounded-lg border-error bg-accion-tenue":"relative flex flex-wrap items-center gap-x-4 gap-y-2 p-3 border-dashed border rounded-lg border-accion bg-accion-tenue":s?"relative flex flex-wrap items-center gap-x-4 gap-y-2 p-3 border-dashed border rounded-lg border-error":"relative flex flex-wrap items-center gap-x-4 gap-y-2 p-3 border-dashed border rounded-lg border-control";return a`<div class="grid content-start gap-1 min-w-0" data-campo>
    <span class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]" id=${`${e}-label`}>${o}</span>
    <div class=${m} data-drop onDragEnter=${c} onDragOver=${c} onDragLeave=${()=>p(!1)} onDrop=${u}>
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
        ${r?a`<strong>${r.name}</strong> · ${co(r.size)}`:"Ningún archivo elegido. También puede arrastrarlo hasta aquí."}
      </p>
    </div>
    ${i?a`<p id=${`${e}-hint`} class="wrap-anywhere text-nota text-tenue">${i}</p>`:null}
    ${s?a`<p id=${`${e}-error`} class="text-nota font-medium text-error animate-cae">${s}</p>`:null}
  </div>`}function Qc({id:e,label:o,value:r,max:t,text:n}){return a`<div class="group/progress grid items-center gap-x-3 gap-y-1 [grid-template-columns:1fr_max-content]">
    <label class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]" for=${e}>${o}</label>
    <progress id=${e} class="h-1.5 w-full overflow-hidden border-0 rounded-full bg-hundido appearance-none [&::-webkit-progress-value]:rounded-full [&::-moz-progress-bar]:bg-accion [&::-webkit-progress-bar]:bg-hundido [&::-webkit-progress-value]:bg-accion" value=${r} max=${t||1}>${n}</progress>
    <span class="text-nota text-suave" aria-hidden="true">${n}</span>
  </div>`}function Jo({id:e,progress:o,failure:r}){if(o){let t=o.total?Math.round(o.sent/o.total*100):0,n=o.sent>=o.total?"Enviado; el servidor lo está guardando…":`${co(o.sent)} de ${co(o.total)} (${t} %)`;return a`<${Qc} id=${e} label="Enviando el archivo" value=${o.sent} max=${o.total} text=${n} />`}return r?a`<${R} ...${r.error} />
    ${r.similar.length?a`<ul class="grid gap-1 p-0 list-none" aria-label="Documentos con el mismo archivo">
            ${r.similar.map(t=>a`<li key=${t.id}><${W} to=${`/documentos/${t.id}`}><code>${t.id}</code><//> ${t.titulo}</li>`)}
          </ul>`:null}`:null}var hh=["archivo","version","notas"];function Wc({current:e,limits:o,progress:r,failure:t,onSubmit:n,onCancel:i,onAbort:s}){let[l,d]=$({version:"",notas:""}),[p,c]=$(null),[u,f]=$({}),m=we(),v=r!==null,b=r!==null&&r.sent>=r.total,g=Si(e),x=(C,k)=>{d(w=>({...w,[C]:k})),f(w=>w[C]?{...w,[C]:void 0}:w)},h=C=>{if(C.preventDefault(),v)return;let k=$p(l,p,o,e);f(k);let w=hh.find(K=>k[K]);w?m(`version-${w}`):p&&n(l,p)},y=C=>[`version-${C}-hint`,u[C]?`version-${C}-error`:""].filter(Boolean).join(" ");return a`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${h} noValidate>
    <${Bo}
      id="version-archivo"
      label="Archivo de la nueva versión"
      file=${p}
      onChange=${C=>{c(C),f(k=>({...k,archivo:void 0}))}}
      accept=${o.formatos.map(C=>`.${C}`).join(",")}
      hint="Reemplaza al archivo actual, que queda en el historial del vault."
      error=${u.archivo}
      disabled=${v}
    />
    <${E}
      id="version-version"
      label="Versión"
      hint=${g?`Ahora es la ${String(e)}. Vacía, pasa a la ${g}.`:`Ahora es «${String(e??"")}»: indique la nueva.`}
      error=${u.version}
    >
      <${O}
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
    <${E} id="version-notas" label="Qué cambió (opcional)" hint="Se agrega a las notas de versión del documento." error=${u.notas}>
      <${ie}
        id="version-notas"
        value=${l.notas}
        onInput=${C=>x("notas",C)}
        rows=${3}
        maxLength=${Wo}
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
  </form>`}function Yc({versions:e,downloading:o,onDownload:r,onRestore:t}){return a`<${de}
    caption="Versiones del documento"
    columns=${[{key:"version",label:"Versión",nowrap:!0,render:({version:i,index:s})=>s===0?`${i.version} (vigente)`:i.version},{key:"fecha",label:"Fecha",nowrap:!0,render:({version:i})=>ee(i.fecha)},{key:"por",label:"Por",nowrap:!0,render:({version:i})=>i.por},{key:"archivo",label:"Archivo",render:({version:i})=>a`<span class="inline-block min-w-36 wrap-anywhere">${i.archivo}</span>`},{key:"tamano",label:"Tamaño",nowrap:!0,render:({version:i})=>co(i.tamano_bytes)},{key:"nota",label:"Nota de la versión",render:({version:i})=>i.nota??"—"},{key:"commit",label:"Commit",nowrap:!0,render:({version:i})=>a`<code>${ue(i.commit)}</code>`},{key:"actions",label:"Acciones",nowrap:!0,render:({version:i,index:s})=>a`<span class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${_} variant="secondary" size="sm" busy=${o===i.commit} onClick=${()=>r(i)}>Descargar<//>
        ${t&&s>0?a`<${_} variant="secondary" size="sm" onClick=${()=>t(i)}>Volver a esta versión<//>`:null}
      </span>`}]}
    rows=${e.map((i,s)=>({version:i,index:s}))}
    rowKey=${i=>i.version.commit}
    empty="El historial no tiene versiones de este documento."
  />`}function oo(e,o){return Y(()=>{if(!e)return;let r=t=>t.preventDefault();return yo(()=>window.confirm(o)),addEventListener("beforeunload",r),()=>{yo(null),removeEventListener("beforeunload",r)}},[e,o]),()=>yo(null)}function Ne({id:e,checked:o,onChange:r,label:t,describedBy:n,disabled:i=!1}){return a`<label class="inline-flex items-center gap-2 cursor-pointer [&_input]:w-3.5 [&_input]:h-3.5 [&_input]:m-0 [&_input]:accent-accion" for=${e}>
    <input
      id=${e}
      type="checkbox"
      checked=${o}
      onChange=${s=>r(s.currentTarget.checked)}
      aria-describedby=${n}
      disabled=${i}
    />
    <span>${t}</span>
  </label>`}function Dr({id:e,query:o,results:r,exclude:t=[],busy:n,invalid:i=!1,describedBy:s,placeholder:l,notFound:d,onQuery:p,onSearch:c,onPick:u}){let f=(r??[]).filter(v=>!t.includes(v.id)&&v.estado!=="obsoleto"&&v.estado!=="archivado");return a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]" onKeyDown=${v=>{v.key==="Enter"&&(v.preventDefault(),o.trim().length>=2&&c())}}>
      <${O} id=${e} type="search" value=${o} onInput=${p} placeholder=${l} autocomplete="off" invalid=${i} describedBy=${s} />
      <${_} variant="secondary" busy=${n} disabled=${o.trim().length<2} onClick=${()=>c()}>Buscar<//>
    </div>
    ${r&&!f.length?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${d??"La búsqueda no encontró entradas vigentes para elegir."}</p>`:f.length?a`<ul class="grid gap-1 p-0 list-none" aria-label="Encontradas">
              ${f.map(v=>a`<li key=${v.id}>
                  <${_} variant="secondary" size="sm" onClick=${()=>u(v.id)}>${v.id} · ${v.titulo}<//>
                </li>`)}
            </ul>`:null}
  </div>`}var mo=500,br="Hay cambios sin guardar: si sale ahora, se pierden. ¿Salir de todos modos?",Xc={list:"Uno por línea.",links:"Desmarque los enlaces que quiera quitar; para agregar uno, use «Agregar un enlace»."},_h={query:"",results:void 0,busy:!1,onQuery:()=>{},onSearch:()=>{}},Zo=e=>`campo-${e}`;function Jc({fields:e,draftKey:o,entryId:r,search:t=_h,busy:n,error:i,onSubmit:s,onCancel:l}){let[d]=$(()=>Object.fromEntries(e.map(A=>[A.name,na(A)]))),[p,c]=Te(`${o}:valores`,d),u=ld(e),[f,m]=Te(`${o}:enlace`,u[0]?.name??"afecta"),[v,b]=Te(`${o}:relaciones`,[]),[g,x]=Te(`${o}:motivo`,""),[h,y]=$({}),C=we();oo(vi(e,d,p).length>0||v.length>0,br);let k=u.find(A=>A.name===f)??u[0],w=[...(Array.isArray(p[f])?p[f]:[]).map(A=>po(A)??A),...v.filter(A=>A.campo===f).map(A=>A.destino),...r?[r]:[]],K=A=>{if(!k)return;if(!k.people){b(N=>[...N,{campo:k.name,destino:A}]);return}let S=dd(A);c(N=>{let F=Array.isArray(N[k.name])?N[k.name]:[];return{...N,[k.name]:k.single?[S]:[...F,S]}})},I=(A,S)=>{c(N=>({...N,[A]:S})),y(N=>N[A]?{...N,[A]:void 0}:N)},q=A=>{if(A.preventDefault(),n)return;let S=ia(e,p);g.trim().length>mo&&(S.motivo=`Escriba hasta ${mo} caracteres.`),y(S);let N=[...e.map(oe=>oe.name),"motivo"].find(oe=>S[oe]);if(N){C(Zo(N));return}let F=v.map(({campo:oe,destino:ge})=>({op:"add_relation",campo:oe,destino_id:ge}));s({operaciones:[...vi(e,d,p),...F],motivo:g.trim()})},T=(A,S=!1)=>[S?`${Zo(A)}-hint`:"",h[A]?`${Zo(A)}-error`:""].filter(Boolean).join(" ")||void 0,G=A=>{let S=Zo(A.name),N=p[A.name],F=!!h[A.name];if(A.kind==="boolean")return a`<${Ne} key=${A.name} id=${S} checked=${N===!0} onChange=${Q=>I(A.name,Q)} label=${A.label} />`;if(A.kind==="links"||A.kind==="link"){let Q=N,se=d[A.name],_e=A.kind==="link"?[...new Set([...Q,...se])]:[...new Set([...se,...Q])];return a`<fieldset key=${A.name} class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo aria-describedby=${`${S}-hint`}>
        <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">${A.label}</legend>
        ${_e.length?a`<div class="grid gap-1 pl-0">
                ${_e.map((B,ne)=>a`<${Ne}
                    key=${B}
                    id=${ne?`${S}-${ne}`:S}
                    checked=${Q.includes(B)}
                    onChange=${Ae=>I(A.name,A.kind==="link"?Ae?[B]:[]:_e.filter(Ee=>Ee===B?Ae:Q.includes(Ee)))}
                    label=${a`<code>${po(B)??B}</code>${it(B)?` ${it(B)}`:""}`}
                  />`)}
              </div>`:a`<p class="wrap-anywhere text-nota text-tenue">${A.kind==="link"&&A.value==="desconocido"?"Desconocido.":"Sin enlaces."}</p>`}
        <p id=${`${S}-hint`} class="wrap-anywhere text-nota text-tenue">${Xc.links}</p>
      </fieldset>`}let oe=N,ge=Q=>I(A.name,Q),j;if(A.kind==="choice"){let Q=(A.options??[]).map(se=>({value:se,label:se||"(sin valor)"}));j=a`<${z} id=${S} value=${oe} onChange=${ge} options=${Q} invalid=${F} describedBy=${T(A.name)} />`}else A.kind==="longtext"||A.kind==="list"?j=a`<${ie}
        id=${S}
        value=${oe}
        onInput=${ge}
        rows=${A.kind==="list"?3:4}
        invalid=${F}
        describedBy=${T(A.name,A.kind==="list")}
      />`:j=a`<${O}
        id=${S}
        value=${oe}
        onInput=${ge}
        placeholder=${A.kind==="date"?"AAAA-MM-DD":void 0}
        autocomplete="off"
        invalid=${F}
        describedBy=${T(A.name)}
      />`;return a`<${E} key=${A.name} id=${S} label=${A.label} hint=${A.kind==="list"?Xc.list:void 0} error=${h[A.name]}>
      ${j}
    <//>`};return a`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${q} noValidate>
    ${i?a`<${R} ...${i} />`:null}
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Un campo vacío se quita de la nota. Renombrar la entrada, moverla a otro módulo o archivarla se hace con «Proponer un cambio»: lo aprueba otro revisor o administrador.
    </p>
    ${e.map(G)}
    <fieldset class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo>
      <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">Agregar un enlace</legend>
      <div class="group/filters grid items-start gap-3 p-3.5 [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5">
        <${E} id="enlace-campo" label="Campo">
          <${z}
            id="enlace-campo"
            value=${f}
            onChange=${A=>{m(A),t.onQuery("")}}
            options=${u.map(A=>({value:A.name,label:A.label}))}
          />
        <//>
        <${E} id=${Zo("enlace")} label=${k?.people?"Buscar a la persona":"Buscar la entrada"}>
          <${Dr}
            id=${Zo("enlace")}
            query=${t.query}
            results=${t.results}
            exclude=${w}
            busy=${t.busy}
            placeholder=${k?.people?"nombre o usuario":"título o ID"}
            notFound=${k?.people?"La búsqueda no encontró personas con ese nombre.":void 0}
            onQuery=${t.onQuery}
            onSearch=${()=>t.onSearch(k?.people?{tipo:"usuario"}:{})}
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
    <${E} id=${Zo("motivo")} label="Motivo (opcional)" hint="Queda en el historial, con el cambio." error=${h.motivo}>
      <${O}
        id=${Zo("motivo")}
        value=${g}
        onInput=${A=>{x(A),y(S=>({...S,motivo:void 0}))}}
        maxLength=${mo}
        autocomplete="off"
        invalid=${!!h.motivo}
        describedBy=${T("motivo",!0)}
      />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${n}>Guardar cambios<//>
      <${_} variant="secondary" disabled=${n} onClick=${l}>Cancelar<//>
    </div>
  </form>`}function er(){let[e,o]=$(null),[r,t]=$(null),n=Re(null),i=Re(!0);Y(()=>()=>{i.current=!1,n.current?.abort()},[]);let s=async(d,p)=>{let c=new AbortController;n.current=c,t(null),o({sent:0,total:p.size});try{return await M.upload(d,p,(u,f)=>o({sent:u,total:f}),c.signal)}catch(u){i.current&&!c.signal.aborted&&t({error:Le(u),similar:Kt(u)});return}finally{n.current=null,i.current&&o(null)}},l=e!==null&&e.sent>=e.total;return{busy:e!==null,delivered:l,progress:e,failure:r,clear:()=>t(null),abort:()=>{l||n.current?.abort()},send:s}}function io(e,o){return[{value:"",label:o},...(e??[]).map(r=>({value:r.codigo,label:`${r.codigo} · ${r.titulo}`}))]}function Ga(e,o){return[{value:"",label:o},...(e??[]).map(r=>({value:r,label:ze(r)}))]}var yh=["archivo","proyecto","titulo","resumen","version","fecha","revisar_el"];function Zc({initial:e,users:o,draftKey:r,projects:t,modules:n,limits:i,progress:s,failure:l,onProjectChange:d,onSubmit:p,onCancel:c,onAbort:u}){let[f,m]=Te(r&&`${r}:valores`,e),[v,b]=Te(r&&`${r}:titulado`,!1),[g]=$(()=>JSON.stringify(f)!==JSON.stringify(e)),[x,h]=$(null),[y,C]=$({}),k=we(),w=s!==null,K=s!==null&&s.sent>=s.total,I=(S,N)=>{m(F=>({...F,[S]:N,...S==="proyecto"?{modulo:""}:{}})),C(F=>F[S]?{...F,[S]:void 0}:F),S==="proyecto"&&d(N)},q=S=>{h(S),C(N=>({...N,archivo:void 0,titulo:void 0})),S&&!v&&m(N=>({...N,titulo:Ei(S.name)}))},T=S=>{if(S.preventDefault(),w)return;let N=bp(f,x,i);C(N);let F=yh.find(oe=>N[oe]);F?k(`documento-${F}`):x&&p(f,x)},G=(S,N=!1)=>[N?`documento-${S}-hint`:"",y[S]?`documento-${S}-error`:""].filter(Boolean).join(" ")||void 0,A=[{value:"",label:f.proyecto?n?"Ninguno: es del proyecto":"Cargando los módulos…":"Elija primero el proyecto"},...(n??[]).map(S=>({value:S.id,label:`${S.codigo_modulo??S.id} · ${S.titulo}`}))];return a`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${T} noValidate>
    ${g&&!x?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">Se recuperó lo que había escrito. Vuelva a elegir el archivo: el navegador no lo conserva.</p>`:null}
    <${Bo}
      id="documento-archivo"
      label="Archivo"
      file=${x}
      onChange=${q}
      accept=${i.formatos.map(S=>`.${S}`).join(",")}
      hint=${`Se guarda tal cual. Hasta ${Math.round(i.maxBytes/(1024*1024))} MB; formatos: ${i.formatos.join(", ")}. Sin macros.`}
      error=${y.archivo}
      disabled=${w}
    />
    <div class="grid gap-4 @min-[34rem]:grid-cols-2">
    <${E} id="documento-proyecto" label="Proyecto" error=${y.proyecto}>
      <${z}
        id="documento-proyecto"
        value=${f.proyecto}
        onChange=${S=>I("proyecto",S)}
        options=${io(t,"Elija un proyecto")}
        invalid=${!!y.proyecto}
        describedBy=${G("proyecto")}
        disabled=${w}
      />
    <//>
    <${E} id="documento-modulo" label="Módulo" hint="Si el documento trata de un módulo, queda en su carpeta doc/; si no, en la del proyecto.">
      <${z}
        id="documento-modulo"
        value=${f.modulo}
        onChange=${S=>I("modulo",S)}
        options=${A}
        describedBy="documento-modulo-hint"
        disabled=${w||!f.proyecto||!n}
      />
    <//>
    </div>
    <${E} id="documento-titulo" label="Título" error=${y.titulo}>
      <${O}
        id="documento-titulo"
        value=${f.titulo}
        onInput=${S=>{b(!0),I("titulo",S)}}
        maxLength=${120}
        autocomplete="off"
        invalid=${!!y.titulo}
        describedBy=${G("titulo")}
        disabled=${w}
      />
    <//>
    <${E} id="documento-resumen" label="Resumen (opcional)" hint="Qué contiene y para qué sirve: lo leen las búsquedas." error=${y.resumen}>
      <${ie}
        id="documento-resumen"
        value=${f.resumen}
        onInput=${S=>I("resumen",S)}
        rows=${4}
        maxLength=${Wo}
        invalid=${!!y.resumen}
        describedBy=${G("resumen",!0)}
        disabled=${w}
      />
    <//>
    <div class="grid gap-4 @min-[34rem]:grid-cols-2">
      <${E} id="documento-version" label="Versión" error=${y.version}>
        <${O}
          id="documento-version"
          value=${f.version}
          onInput=${S=>I("version",S)}
          maxLength=${20}
          autocomplete="off"
          invalid=${!!y.version}
          describedBy=${G("version")}
          disabled=${w}
        />
      <//>
      <${E} id="documento-fecha" label="Fecha del documento (opcional)" error=${y.fecha}>
        <${O}
          id="documento-fecha"
          type="date"
          value=${f.fecha}
          onInput=${S=>I("fecha",S)}
          invalid=${!!y.fecha}
          describedBy=${G("fecha")}
          disabled=${w}
        />
      <//>
    </div>
    <div class="grid gap-4 @min-[34rem]:grid-cols-2">
      <${E} id="documento-clase" label="Clase">
        <${z} id="documento-clase" value=${f.clase??""} onChange=${S=>I("clase",S)} options=${za} disabled=${w} />
      <//>
      <${E}
        id="documento-confidencialidad"
        label="Quién puede verlo"
        hint="Todo documento nace interno. Para que lo vea solo el proyecto, proponga restringirlo desde su ficha: lo aprueba un revisor."
      >
        <${z} id="documento-confidencialidad" value="interna" onChange=${()=>{}} options=${Ua} describedBy="documento-confidencialidad-hint" disabled />
      <//>
      ${o?a`<${E} id="documento-responsable" label="Quién lo mantiene al día">
              <${z}
                id="documento-responsable"
                value=${f.responsable??""}
                onChange=${S=>I("responsable",S)}
                options=${fr(o,"Sin definir")}
                disabled=${w}
              />
            <//>`:null}
      <${E} id="documento-revisar_el" label="Revisar de nuevo el (opcional)" hint="Ese día aparece en Inicio y en Salud para revisarlo." error=${y.revisar_el}>
        <${O}
          id="documento-revisar_el"
          type="date"
          value=${f.revisar_el??""}
          onInput=${S=>I("revisar_el",S)}
          invalid=${!!y.revisar_el}
          describedBy=${G("revisar_el",!0)}
          disabled=${w}
        />
      <//>
    </div>
    <${Jo} id="documento-progreso" progress=${s} failure=${l} />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${w}>Registrar documento<//>
      <${_} variant="secondary" disabled=${K} onClick=${w?u:c}>${w?"Cancelar el envío":"Cancelar"}<//>
    </div>
  </form>`}var Qe=/^[A-Z0-9]{2,8}$/,xh=/^[A-Z0-9]{2,8}$/,wh=/^[a-z0-9]+(-[a-z0-9]+)*$/,kh=/^[a-z0-9-]+$/,ou=/^\S{1,120}$/,ru="La rama se escribe sin espacios, como master o development.";function Ka(e){return e.split(`
`).map(o=>o.trim()).filter(Boolean)}function tu(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,50).replace(/-+$/g,"")||"sin-titulo"}function au(){return{codigo:"",nombre:"",descripcion:"",slug:"",tecnologias:"",repositorios:"",rama_principal:"",familia:"",responsable:"",area:"",criticidad:"",etapa:"activo",en_uso_desde:""}}function nu(e){let o={};Qe.test(e.codigo.trim().toUpperCase())||(o.codigo="Use de 2 a 8 letras sin tilde o números, como ERP.");let r=e.nombre.trim();(r.length<3||r.length>113)&&(o.nombre="Escriba entre 3 y 113 caracteres.");let t=e.descripcion.trim();(t.length<10||t.length>2e3)&&(o.descripcion="Escriba entre 10 y 2000 caracteres.");let n=e.slug.trim();n&&(!wh.test(n)||n.length>60)&&(o.slug="Use minúsculas sin tilde, números y guiones, hasta 60 caracteres.");let i=e.familia.trim();i&&(!kh.test(i)||i.length>60)&&(o.familia="Use minúsculas sin tilde, números y guiones, hasta 60 caracteres.");let s=Ka(e.tecnologias);(s.length>30||s.some(p=>p.length>60))&&(o.tecnologias="Hasta 30, una por línea, de hasta 60 caracteres.");let l=Ka(e.repositorios);(l.length>30||l.some(p=>p.length>300||/\s/.test(p)))&&(o.repositorios="Hasta 30 direcciones, una por línea y sin espacios.");let d=e.rama_principal.trim();return d&&!ou.test(d)&&(o.rama_principal=ru),o}function iu(e){let o=e.slug.trim(),r=e.familia.trim(),t=e.rama_principal.trim();return{codigo:e.codigo.trim().toUpperCase(),nombre:e.nombre.trim(),descripcion:e.descripcion.trim(),...o?{slug:o}:{},tecnologias:Ka(e.tecnologias),repositorios:Ka(e.repositorios),...t?{rama_principal:t}:{},...r?{familia:r}:{},...Object.fromEntries(["responsable","area","criticidad","etapa","en_uso_desde"].flatMap(n=>e[n]&&!(n==="etapa"&&e[n]==="activo")?[[n,e[n]]]:[]))}}function su(){return{codigo:"",titulo:"",descripcion:"",repositorio:"",rama_principal:""}}function lu(e,o=204800,r=[]){let t={};xh.test(e.codigo.trim().toUpperCase())||(t.codigo="Use de 2 a 8 letras sin tilde o números, como CXC.");let n=e.titulo.trim();(n.length<3||n.length>120)&&(t.titulo="Escriba entre 3 y 120 caracteres."),new TextEncoder().encode(e.descripcion.trim()).length>o&&(t.descripcion=`La descripción supera los ${Math.floor(o/1024)} KB que admite una sección: acórtela.`),e.repositorio&&!r.includes(e.repositorio)&&(t.repositorio="Elija uno de los repositorios del proyecto.");let i=e.rama_principal.trim();return i&&!ou.test(i)&&(t.rama_principal=ru),t}function du(e){let o=e.descripcion.trim(),r=e.rama_principal.trim();return{codigo:e.codigo.trim().toUpperCase(),titulo:e.titulo.trim(),...o?{descripcion:o}:{},...e.repositorio?{repositorio:e.repositorio}:{},...r?{rama_principal:r}:{}}}var Eh=[{key:"todos",label:"Todos"},{key:"pendientes",label:"Con pendientes"},{key:"al-dia",label:"Al día"}];function Ir(e){return e.pendientes_de_verificacion??0}function pu(e){return{proyectos:e.length,modulos:e.reduce((o,r)=>o+(r.modulos??0),0),documentos:e.reduce((o,r)=>o+(r.documentos??0),0),pendientes:e.reduce((o,r)=>o+Ir(r),0)}}function cu(e,o){return o==="pendientes"?Ir(e)>0:o==="al-dia"?Ir(e)===0:!0}function uu(e){return Eh.map(o=>({...o,count:e.filter(r=>cu(r,o.key)).length}))}function qo(e){return e.replace(/^[a-z][a-z0-9+.-]*:\/\/[^/]+\//i,"").replace(/^[^@/\s]+@[^:/\s]+:/,"").replace(/\.git$/i,"").replace(/\/+$/,"")||e}function Qa(e){return[...new Set(e.flatMap(o=>o.familia?[o.familia]:[]))].sort()}function mu(e){let[o,...r]=e.repositorios??[];return o?`${e.codigo} · ${qo(o)}${r.length?` y ${r.length} más`:""}`:e.codigo}function eu(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase()}function fu(e,{tab:o,text:r,familia:t="",area:n="",criticidad:i=""}){let s=eu(r.trim());return e.filter(l=>cu(l,o)&&(!t||l.familia===t)&&(!n||l.area===n)&&(!i||l.criticidad===i)&&(!s||eu(`${l.titulo} ${l.codigo} ${l.familia??""}`).includes(s)))}var gu="documento-nuevo",ft="El archivo se está enviando: si sale ahora, el envío se cancela. ¿Salir de todos modos?",gt="El servidor ya recibió el archivo y lo está guardando: si sale ahora, no verá el resultado (revíselo después en Documentos). ¿Salir de todos modos?";function bu({params:e}){let o=Qe.test(e.proyecto??"")?e.proyecto??"":"",r=o&&Ue.test(e.modulo??"")?e.modulo??"":"",[t,n]=Te(`${gu}:proyecto`,o),i=D("/projects"),s=D("/config"),l=ye(),d=D(le(l?.user.role??"","admin")?"/users":null),p=D(Qe.test(t)?`/projects/${t}/modules`:null),c=er(),u=oo(c.busy,c.delivered?gt:ft),f=async(g,x)=>{let h=await c.send(vp(g,x.name),x);h&&(u(),V({kind:"ok",title:"Documento registrado",detail:`${h.id}, commit ${ue(h.commit)}`}),Ie(`/documentos/${h.id}`))},m=()=>{c.abort(),V({kind:"ok",title:"Envío cancelado",detail:"El documento no se registró."})},v=a`<${U} label="Preparando el formulario" />`,b=i.error??s.error;return b?v=a`<${R}
      ...${b}
      onRetry=${()=>{i.reload(),s.reload()}}
    />`:i.data&&s.data&&(v=a`<${Zc}
      initial=${gp(o,r)}
      users=${d.data}
      draftKey=${gu}
      projects=${i.data}
      modules=${t&&!p.loading?p.data:void 0}
      limits=${{formatos:s.data.formatos,maxBytes:s.data.limites.maxDocumentBytes}}
      progress=${c.progress}
      failure=${c.failure}
      onProjectChange=${n}
      onSubmit=${f}
      onCancel=${()=>Ie("/documentos")}
      onAbort=${m}
    />`),a`<${J} title="Registrar documento">
    ${p.error?a`<${R} ...${p.error} onRetry=${p.reload} />`:null}
    ${v}
  <//>`}function $u({params:e}){let o=e.id??"",r=Ue.test(o),t=ye(),n=le(t?.user.role??"","admin"),i=D(r?`/documents/${o}`:null),[s,l]=$("view"),d=D(r&&s==="view"?`/documents/${o}/versions`:null),p=D(s==="version"?"/config":null),c=er(),u=oo(c.busy,c.delivered?gt:ft),f=we(),[m,v]=$(void 0),[b,g]=$(null),[x,h]=$(""),[y,C]=$(""),k=i.data,w=k?.frontmatter.tipo==="documento",K=j=>{c.clear(),l(j),f(eo)},I=()=>{i.reload(),d.reload()},q=ae(async j=>{v(j?.commit??"vigente");try{let Q=await M.download(_p(o,j?.commit));cr(Q.blob,ct(Q.disposition)),Q.integro||V({kind:"error",title:"El archivo no coincide con el registrado",detail:"Su huella SHA-256 ya no es la que se guardó al subirlo: se cambió fuera del panel. Revíselo en Salud."})}finally{v(void 0)}}),T=async(j,Q)=>{let se=await c.send(hp(o,j,Q.name),Q);se&&(u(),V({kind:"ok",title:`Versión ${se.version} subida`,detail:`Commit ${ue(se.commit)}`}),i.reload(),K("view"))},G=()=>{c.abort(),V({kind:"ok",title:"Envío cancelado",detail:"El documento sigue con la versión que tenía."})},A=ae(async j=>{if(!k)return;let Q=await M.post(`/entries/${o}/restore`,{commit:j.commit,expected_version:k.version,motivo:x.trim()});V({kind:"ok",title:`Volvió a la versión ${j.version}`,detail:`Con su archivo, ${j.archivo}; commit ${ue(Q.commit)}.`}),I()}),S=j=>{h(""),C(""),g(j)},N=async()=>{if(!b)return;let j=x.trim();if(j.length<5||j.length>mo){C(`Explique el motivo en 5 a ${mo} caracteres: queda en el historial.`),f("documento-restaurar-motivo");return}await A.run(b),g(null)};if(!r)return a`<${J} title="Documento">
      <${Pe} title="No existe ese documento.">${n?a`<${W} to="/documentos">Volver a Documentos<//>`:null}<//>
    <//>`;let F=i.loading&&!k?a`<${U} label="Cargando el documento" />`:null;k&&!w?F=a`<${Pe} title=${`${o} no es un documento.`}><${W} to=${`/entradas/${o}`}>Abrir la entrada<//><//>`:k&&s==="version"?F=p.error?a`<${R} ...${p.error} onRetry=${p.reload} />`:p.data?a`<${Wc}
            current=${k.frontmatter.version}
            limits=${{formatos:p.data.formatos,maxBytes:p.data.limites.maxDocumentBytes}}
            progress=${c.progress}
            failure=${c.failure}
            onSubmit=${T}
            onCancel=${()=>K("view")}
            onAbort=${G}
          />`:a`<${U} label="Preparando el formulario" />`:k&&(F=a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota"><code>${k.id}</code></p>
      <${Kc} entry=${k} />
      <section class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="documento-versiones">
        <${P} level=${2} id="documento-versiones">Versiones<//>
        ${d.error?a`<${R} ...${d.error} onRetry=${d.reload} />`:null}
        ${d.data?a`<${Yc}
                versions=${d.data.versiones}
                downloading=${q.busy?m:void 0}
                onDownload=${q.run}
                onRestore=${n?S:void 0}
              />`:d.loading?a`<${U} label="Cargando las versiones" />`:null}
      </section>`);let oe=k&&w&&s==="view"?a`<${_} busy=${q.busy&&m==="vigente"} onClick=${()=>q.run(void 0)}>Descargar<//>
          ${n?a`<${_} variant="secondary" onClick=${()=>K("version")}>Nueva versión<//>
                  <${W} to=${`/entradas/${o}`} variant="secondary">Editar la ficha<//>`:null}`:null,ge=k?String(k.frontmatter.titulo??o):o;return a`<${J} title=${s==="version"?`Nueva versión de ${ge}`:ge} actions=${oe}>
    ${i.error?a`<${R} ...${i.error} onRetry=${i.reload} />`:null}
    ${F}
    <${ke}
      id="documento-restaurar"
      open=${b!==null}
      title="¿Volver a esta versión?"
      description=${b?`El documento vuelve a la versión ${b.version} (${ee(b.fecha)}) con su archivo, ${b.archivo}. Es un cambio nuevo: el historial conserva todo.`:""}
      confirmLabel="Restaurar"
      busy=${A.busy}
      onConfirm=${N}
      onCancel=${()=>g(null)}
    >
      <${E} id="documento-restaurar-motivo" label="Motivo" error=${y}>
        <${ie}
          id="documento-restaurar-motivo"
          value=${x}
          onInput=${j=>{h(j),C("")}}
          rows=${3}
          maxLength=${mo}
          invalid=${!!y}
          describedBy=${y?"documento-restaurar-motivo-error":void 0}
          required
        />
      <//>
    <//>
  <//>`}function Do(e,o,r,t){Y(()=>{if(e===void 0)return;let n=wp(o,r,e);n!==o&&t(n)},[e,o])}var Wa=new Map;function vo(e,o,r){let[t,n]=$(()=>{let s=Wa.has(e)?Wa.get(e):o;if(!r)return s;let l=r(s);return Wa.set(e,l),l});return[t,s=>{Wa.set(e,s),n(s)}]}var Ya=50,hu=200,vu={proyecto:"",modulo:"",q:"",orden:""},_u=["proyecto","modulo","q","orden"],Sh=[{value:"",label:"Lo más reciente primero"},{value:"antiguo",label:"Lo más antiguo primero"}];function Ch(e,o){let r=new URLSearchParams({limit:String(Ya),orden:e.orden==="antiguo"?"antiguo":"reciente"});return o&&r.set("cursor",String(o)),e.proyecto&&r.set("project",e.proyecto),e.modulo&&r.set("modulo",e.modulo),e.q.trim()&&r.set("q",e.q.trim()),`/documents?${r}`}function Th(e){let o=Qe.test(e.proyecto??"")?e.proyecto??"":"",r={proyecto:o,modulo:o&&Ue.test(e.modulo??"")?e.modulo??"":"",q:(e.q??"").trim().slice(0,hu),orden:e.orden==="antiguo"?"antiguo":""};return _u.some(t=>r[t])?r:void 0}function Ah(e){let o={};for(let r of _u)e[r]&&(o[r]=e[r]);return o}function yu({params:e={}}){let[o,r]=vo("documentos",{filters:vu,offset:0},b=>{let g=Th(e);return g?{filters:g,offset:0}:b}),{filters:t}=o,[n,i]=$(t.q),s=D("/projects"),l=D(Qe.test(t.proyecto)?`/projects/${t.proyecto}/modules`:null),d=D(Ch(t,o.offset));Do(d.data?.total,o.offset,Ya,b=>r({filters:t,offset:b}));let p=b=>{r({filters:b,offset:0}),Wt("/documentos",Ah(b))},c=b=>{b.preventDefault(),p({...t,q:n.trim()})},u=()=>{i(""),p(vu)},f=t.proyecto&&!l.loading?l.data??[]:[],m=[{value:"",label:t.proyecto?l.loading?"Cargando los módulos…":"Todos":"Elija un proyecto"},...f.map(b=>({value:b.id,label:`${b.codigo_modulo??b.id} · ${b.titulo}`}))],v=a`<${W} to=${Lo("/documentos/nuevo",{proyecto:t.proyecto,modulo:t.modulo})} variant="primary">Registrar documento<//>`;return a`<${J}
    help=${Me("/documentos")} title="Documentos" actions=${v}>
    <form class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="search" aria-label="Buscar documentos" onSubmit=${c}>
      <${E} id="documentos-q" label="Buscar" hint="Palabras del título, del nombre del archivo o del resumen.">
        <${O}
          id="documentos-q"
          type="search"
          value=${n}
          onInput=${i}
          placeholder="manual de cobranza"
          maxLength=${hu}
          autocomplete="off"
          describedBy="documentos-q-hint"
        />
      <//>
      <${E} id="documentos-proyecto" label="Proyecto">
        <${z}
          id="documentos-proyecto"
          value=${t.proyecto}
          onChange=${b=>p({...t,proyecto:b,modulo:""})}
          options=${io(s.data,"Todos")}
        />
      <//>
      <${E} id="documentos-modulo" label="Módulo">
        <${z}
          id="documentos-modulo"
          value=${t.modulo}
          onChange=${b=>p({...t,modulo:b})}
          options=${m}
          disabled=${!t.proyecto||l.loading}
        />
      <//>
      <${E} id="documentos-orden" label="Orden" wide>
        <${z} id="documentos-orden" value=${t.orden} onChange=${b=>p({...t,orden:b})} options=${Sh} />
      <//>
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${_} type="submit">Buscar<//>
        <${_} variant="secondary" disabled=${!Object.values(t).some(Boolean)&&!n} onClick=${u}>Quitar los filtros<//>
      </div>
    </form>
    ${s.error?a`<${R} ...${s.error} onRetry=${s.reload} />`:null}
    ${l.error?a`<${R} ...${l.error} onRetry=${l.reload} />`:null}
    ${d.error?a`<${R} ...${d.error} onRetry=${d.reload} />`:null}
    ${d.data?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${X(d.data.total,"documento","documentos")}</p>
            <${Va} documents=${d.data.documentos} />
            ${d.data.total>Ya?a`<${uo}
                    offset=${o.offset}
                    limit=${Ya}
                    total=${d.data.total}
                    busy=${d.loading}
                    onChange=${b=>r({filters:t,offset:b})}
                  />`:null}`:d.loading?a`<${U} label="Cargando los documentos" />`:null}
  <//>`}var Rh={verificada:{tone:"ok",label:"Verificada"},"sin-verificar":{tone:"warn",label:"Sin verificar"},devuelta:{tone:"danger",label:"Devuelta"},catalogo:{tone:"info",label:"Catálogo"},referencia:{tone:"neutral",label:"Referencia"}};function Xa({value:e}){let o=typeof e=="string"?Rh[e]:void 0;return o?a`<${Z} tone=${o.tone} dot>${o.label}<//>`:typeof e=="string"&&e?e:"—"}var Lh=[{key:"entrada",label:"Entrada",render:e=>a`<${Ke} mark=${a`<${Co} type=${e.tipo} />`} to=${`/entradas/${e.id}`} title=${e.titulo} id=${e.id} detail=${e.fragmento} />`},{key:"tipo",label:"Tipo",nowrap:!0,render:e=>ze(e.tipo)},{key:"proyecto",label:"Proyecto",nowrap:!0,render:e=>e.proyecto??"—"},{key:"estado",label:"Estado",nowrap:!0,render:e=>a`<${ko} value=${e.estado} />`},{key:"verificacion",label:"Verificación",nowrap:!0,render:e=>a`<${$o} value=${e.verificacion} />`},{key:"actualizado",label:"Actualizada",nowrap:!0,render:e=>fe(e.actualizado)}],Ph={key:"confianza",label:"Confianza",nowrap:!0,render:e=>a`<${Xa} value=${e.confianza} />`};function bt({entries:e,caption:o="Entradas",empty:r="No hay entradas con esos filtros.",verification:t=!0,confidence:n=!1,action:i}){let s=Lh.filter(l=>t||l.key!=="verificacion").map(l=>n&&l.key==="verificacion"?Ph:l);return i&&s.push({key:"accion",label:i.label,nowrap:!0,render:i.render}),a`<${de} caption=${o} columns=${s} rows=${e} rowKey=${l=>l.id} empty=${r} />`}var Dh="Cargando las entradas…";function Ih(e,o,r){return r?o<=e?X(e,"resultado","resultados"):`${e?`${X(e,"resultado","resultados")} con todas las palabras y`:"Ningún resultado con todas las palabras;"} ${o-e} con la mayoría de ellas`:X(e,"entrada","entradas")}function xu({data:e,loading:o,searching:r,offset:t,limit:n,onPage:i}){if(!e)return o?a`<${U} label="Cargando las entradas" />`:null;let s=e.results??e.entries??[],l=Ih(e.total,s.length,r);return a`<div class="group/results group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-busy=${o?"true":void 0}>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${o?Dh:l}</p>
    <${bt} entries=${s} confidence=${r} />
    ${e.total>n?a`<${uo} offset=${t} limit=${n} total=${e.total} busy=${o} onChange=${i} />`:null}
  </div>`}var wu={value:"*",label:"Todos, también las tablas"},Br={q:"",proyecto:"",familia:"",tipo:"",excluir:"",modulo:"",estado:"",etiqueta:"",desde:"",orden:"",verificacion:"",autor:""},ku=["vigente","borrador","obsoleto","archivado","reportado","en-analisis","resuelto","descartado","propuesta","aceptada","reemplazada","rechazada"],Eu=[{value:"",label:"Actualizadas primero"},{value:"creado",label:"Creadas primero"},{value:"titulo",label:"Por título"}],Ja=[{value:"fix,funcionalidad,opcion-nueva",label:"Cambios (fix, funcionalidad y opción nueva)"},{value:"fix,funcionalidad,decision,conocimiento,opcion-nueva,arquitectura",label:"Conocimiento (todos sus tipos)"},{value:"proyecto,modulo,opcion,documento",label:"Catálogo (proyecto, módulo, opción y documento)"}],Su=/^\d{4}-\d{2}-\d{2}$/,Cu=Object.keys(Br);function Tu(e,o,r=[]){let t={...Br,...e},n=new URLSearchParams({limit:String(50)});o&&n.set("cursor",String(o)),t.proyecto&&n.set("project",t.proyecto),t.familia&&n.set("familia",t.familia);let i=t.tipo.split(",");t.tipo?t.tipo!=="*"&&n.set("tipo",t.excluir&&r.length?r.filter(l=>!i.includes(l)).join(","):t.tipo):n.set("excluir_tipo","tabla"),t.modulo&&n.set("modulo",t.modulo),t.estado&&n.set("estado",t.estado),t.etiqueta.trim()&&n.set("tags",t.etiqueta.trim());let s=t.q.trim();return s?(n.set("q",s),`/entries/search?${n}`):(t.verificacion&&n.set("verificacion",t.verificacion),t.autor.trim()&&n.set("autor",t.autor.trim()),Su.test(t.desde)&&n.set("actualizado_desde",t.desde),t.orden&&n.set("orden",t.orden),`/entries?${n}`)}function Au(e){let o={};for(let r of Cu)e[r]&&(o[r]=e[r]);return o}function Ru(e){let o=Cu.filter(r=>typeof e[r]=="string"&&e[r]!=="");if(o.length)return{...Br,...Object.fromEntries(o.map(r=>[r,e[r]]))}}function Lu(e){return e.desde&&!Su.test(e.desde)?{desde:"Escriba la fecha como AAAA-MM-DD."}:{}}function Pu(e){return!!(e.modulo||e.excluir||e.familia||e.autor||e.verificacion||e.etiqueta||e.desde||e.orden)}var Bh=[{value:"",label:"Todas"},{value:"pendiente",label:"Pendientes (como la cola)"},{value:"verificado",label:"Verificadas"},{value:"devuelta",label:"Devueltas a su autor"},{value:"no-verificable",label:"No verificables"}],qh=[{value:"",label:"Todos"},...ku.map(e=>({value:e,label:e}))];function Oh(e){return Object.values(e).some(Boolean)}var Bu="Escriba al menos 2 caracteres, o deje el campo vacío para ver la lista.";function Mh(e,o,r={}){let t=o?.trim()??"",n=Ru({...r,q:t.length>=2?t:""});return n?{filters:n,offset:0}:e}function qu({params:e={}}){let[o,r]=vo("entradas",{filters:Br,offset:0},w=>Mh(w,e.q,e)),t=(e.q?.trim()??"").length===1,[n,i]=$({q:t?e.q?.trim()??"":o.filters.q,autor:o.filters.autor,etiqueta:o.filters.etiqueta,desde:o.filters.desde}),[s,l]=$(t?{q:Bu}:{}),d=D("/projects"),p=D("/config"),{filters:c}=o,u=D(c.proyecto?`/projects/${c.proyecto}/modules`:null),f=D(Tu(c,o.offset,p.data?.tipos??[]));Do(f.data?.total,o.offset,50,w=>r({filters:c,offset:w}));let m=w=>{r({filters:w,offset:0}),Wt("/entradas",Au(w))},v=(w,K)=>{i({...n,[w]:K}),l({...s,[w]:""})},b=w=>{w.preventDefault();let K={...c,q:n.q.trim(),autor:n.autor.trim(),etiqueta:n.etiqueta.trim(),desde:n.desde.trim()},I={...Lu(K),...K.q.length===1?{q:Bu}:{}};l(I),!Object.values(I).some(Boolean)&&(m(K),f.reload())},g=()=>{i({q:"",autor:"",etiqueta:"",desde:""}),l({}),m(Br)},x=Qa(d.data??[]),h=c.q!=="",y=[{value:"",label:c.proyecto?"Todos":"Elija un proyecto"},...(u.data??[]).map(w=>({value:w.id,label:`${w.codigo_modulo??w.id} · ${w.titulo}`}))],C=a`<${W} to="/entradas/eliminadas" variant="secondary">Eliminadas<//>
    <${W} to=${Lo("/entradas/nueva",{proyecto:c.proyecto})} variant="primary">Nueva entrada<//>`,k=(w,K=!1)=>[s[w]?`entradas-${w}-error`:"",K?"entradas-nota":""].filter(Boolean).join(" ")||void 0;return a`<${J}
    help=${Me("/entradas")} title="Entradas" actions=${C}>
    <form class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="search" aria-label="Buscar entradas" onSubmit=${b}>
      <${E} id="entradas-q" label="Buscar" error=${s.q} wide>
        <${O}
          id="entradas-q"
          type="search"
          value=${n.q}
          onInput=${w=>v("q",w)}
          placeholder="cobro duplicado"
          maxLength=${500}
          autocomplete="off"
          invalid=${!!s.q}
          describedBy=${k("q",!0)}
        />
      <//>
      <${E} id="entradas-proyecto" label="Proyecto">
        <${z}
          id="entradas-proyecto"
          value=${c.proyecto}
          onChange=${w=>m({...c,proyecto:w,familia:"",modulo:""})}
          options=${io(d.data,"Todos")}
        />
      <//>
      <${E} id="entradas-tipo" label="Tipo" wide>
        <${z}
          id="entradas-tipo"
          value=${c.tipo}
          onChange=${w=>m({...c,tipo:w,excluir:w&&w!=="*"?c.excluir:""})}
          options=${[...Ga(p.data?.tipos,"Todos menos las tablas del mapa"),wu,...Ja]}
        />
      <//>
      <${E} id="entradas-estado" label="Estado">
        <${z} id="entradas-estado" value=${c.estado} onChange=${w=>m({...c,estado:w})} options=${qh} />
      <//>
      <div class="flex flex-wrap items-center gap-x-4 gap-y-3 [grid-column:1_/_-1]">
      <details class="open:basis-full [&>div]:grid [&>div]:items-start [&>div]:gap-3 [&>summary]:w-fit [&>div]:mt-3 [&>summary]:text-nota [&>summary]:font-medium [&>summary]:text-accion [&>div]:animate-cae [&>div]:[grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))]" open=${Pu(c)}>
        <summary>Más filtros: módulo, familia, autor, verificación, etiqueta, fecha y orden</summary>
        <div>
          <${E} id="entradas-modulo" label="Módulo">
            <${z}
              id="entradas-modulo"
              value=${c.modulo}
              onChange=${w=>m({...c,modulo:w})}
              options=${y}
              disabled=${!c.proyecto}
            />
          <//>
          <div class="flex items-center min-h-8.5 self-end">
            <${Ne}
              id="entradas-excluir"
              checked=${c.excluir==="1"}
              disabled=${!c.tipo||c.tipo==="*"}
              onChange=${w=>m({...c,excluir:w?"1":""})}
              label="Todos menos el tipo elegido"
            />
          </div>
          ${x.length?a`<${E} id="entradas-familia" label="Familia" hint="Todos los proyectos de la familia, como los forks de un mismo producto.">
                  <${z}
                    id="entradas-familia"
                    value=${c.familia??""}
                    onChange=${w=>m({...c,familia:w,proyecto:"",modulo:""})}
                    options=${[{value:"",label:"Todas"},...x.map(w=>({value:w,label:w}))]}
                    describedBy="entradas-familia-hint"
                  />
                <//>`:null}
          <${E} id="entradas-autor" label="Autor">
            <${O}
              id="entradas-autor"
              value=${h?"":n.autor}
              onInput=${w=>v("autor",w)}
              placeholder="Su usuario, como jojeda"
              maxLength=${100}
              autocomplete="off"
              describedBy="entradas-nota"
              disabled=${h}
            />
          <//>
          <${E} id="entradas-verificacion" label="Verificación">
            <${z}
              id="entradas-verificacion"
              value=${h?"":c.verificacion}
              onChange=${w=>m({...c,verificacion:w})}
              options=${Bh}
              describedBy="entradas-nota"
              disabled=${h}
            />
          <//>
          <${E} id="entradas-etiqueta" label="Etiqueta" error=${s.etiqueta}>
            <${O}
              id="entradas-etiqueta"
              value=${n.etiqueta}
              onInput=${w=>v("etiqueta",w)}
              placeholder="cobranza"
              maxLength=${60}
              autocomplete="off"
            />
          <//>
          <${E} id="entradas-desde" label="Actualizadas desde" error=${s.desde}>
            <${O}
              id="entradas-desde"
              value=${n.desde}
              onInput=${w=>v("desde",w)}
              placeholder="AAAA-MM-DD"
              maxLength=${10}
              autocomplete="off"
              invalid=${!!s.desde}
              describedBy=${k("desde",!0)}
              disabled=${h}
            />
          <//>
          <${E} id="entradas-orden" label="Orden">
            <${z}
              id="entradas-orden"
              value=${h?"":c.orden}
              onChange=${w=>m({...c,orden:w})}
              options=${Eu}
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
        <${_} variant="secondary" disabled=${!Oh(c)&&!n.q&&!n.autor&&!n.etiqueta&&!n.desde} onClick=${g}>Quitar los filtros<//>
      </span>
      </div>
    </form>
    ${d.error?a`<${R} ...${d.error} onRetry=${d.reload} />`:null}
    ${p.error?a`<${R} ...${p.error} onRetry=${p.reload} />`:null}
    ${f.error?a`<${R} ...${f.error} onRetry=${f.reload} />`:null}
    <${xu}
      data=${f.data}
      loading=${f.loading}
      searching=${h}
      offset=${o.offset}
      limit=${50}
      onPage=${w=>r({filters:c,offset:w})}
    />
  <//>`}function Ou({rows:e,onRestore:o}){let r=[{key:"entrada",label:"Entrada",render:t=>a`<strong>${t.titulo}</strong><br /><code>${t.id}</code>`},{key:"tipo",label:"Tipo",nowrap:!0,render:t=>ze(t.tipo)},{key:"eliminada",label:"Eliminada",nowrap:!0,render:t=>a`${ee(t.eliminada_en)}<br /><span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${t.eliminada_por}</span>`},{key:"motivo",label:"Motivo",render:t=>a`${t.motivo??"—"}${t.propuesta?a`<br /><${W} to=${`/propuestas/${t.propuesta}`}>${t.propuesta}<//>`:null}`},...o?[{key:"accion",label:"Acción",nowrap:!0,render:t=>a`<${_} variant="secondary" size="sm" onClick=${()=>o(t)}>Restaurar<//>`}]:[]];return a`<${de}
    caption="Entradas eliminadas"
    columns=${r}
    rows=${e}
    rowKey=${t=>t.id}
    empty="No hay entradas eliminadas en estas páginas."
  />`}var Nh=20,ji=500;function Mu({params:e={}}){let o=ye(),r=le(o?.user.role??"","admin"),[t,n]=$(e.proyecto??""),[i,s]=$({key:"",rows:[],next:void 0}),[l,d]=$(null),[p,c]=$(""),[u,f]=$(""),m=we(),v=D("/projects"),b=`/entries/deleted?${new URLSearchParams({limit:String(Nh),...t?{project:t}:{}})}`,g=D(b),x=`${b}@${g.data?.results[0]?.commit??""}`,h=i.key===x?i:{key:x,rows:[],next:g.data?.next_cursor},y=ae(async()=>{if(!h.next)return;let I=await M.get(`${b}&cursor=${h.next}`);s({key:x,rows:[...h.rows,...I.results],next:I.next_cursor})}),C=ae(async I=>{let q=await M.post(`/entries/${I.id}/restore`,{motivo:p.trim()});V({kind:"ok",title:`${I.id} restaurada`,detail:`Commit ${ue(q.commit??"")}`}),s({key:"",rows:[],next:void 0}),g.reload()}),k=I=>{c(""),f(""),d(I)},w=async()=>{if(!l)return;let I=p.trim();if(I.length<5||I.length>ji){f(`Explique el motivo en 5 a ${ji} caracteres: queda en el historial.`),m("eliminada-motivo");return}await C.run(l),d(null)},K=g.data?[...g.data.results,...h.rows]:[];return a`<${J} title="Entradas eliminadas">
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Lo que se eliminó de la base, de lo más reciente a lo más antiguo, con quién lo eliminó, cuándo y el motivo de la propuesta que lo hizo. ${r?"Restaurar devuelve la entrada como estaba antes de eliminarse; un documento vuelve con su archivo.":"Restaurar lo hace el administrador."}
    </p>
    <div class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${E} id="eliminadas-proyecto" label="Proyecto">
        <${z} id="eliminadas-proyecto" value=${t} onChange=${n} options=${io(v.data,"Todos")} />
      <//>
    </div>
    ${g.error?a`<${R} ...${g.error} onRetry=${g.reload} />`:null}
    ${g.data?a`<${Ou} rows=${K} onRestore=${r?k:void 0} />`:g.loading?a`<${U} label="Cargando lo eliminado" />`:null}
    ${h.next?a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} variant="secondary" busy=${y.busy} onClick=${()=>y.run()}>Ver más<//></div>`:null}
    <${ke}
      id="restaurar-eliminada"
      open=${l!==null}
      title=${l?`¿Restaurar ${l.id}?`:""}
      description="Vuelve como estaba antes de eliminarse, en su lugar de siempre. Es un cambio nuevo: el historial conserva todo."
      confirmLabel="Restaurar"
      busy=${C.busy}
      onConfirm=${w}
      onCancel=${()=>d(null)}
    >
      <${E} id="eliminada-motivo" label="Motivo" error=${u}>
        <${ie}
          id="eliminada-motivo"
          value=${p}
          onInput=${I=>{c(I),f("")}}
          rows=${3}
          maxLength=${ji}
          invalid=${!!u}
          describedBy=${u?"eliminada-motivo-error":void 0}
          required
        />
      <//>
    <//>
  <//>`}var Nu=5,Za=120,ju=30,Fu={fix:"estado_cambio",funcionalidad:"estado_cambio",decision:"estado_decision"},qr={estado_cambio:["reportado","en-analisis","resuelto","descartado"],estado_decision:["propuesta","aceptada","reemplazada","rechazada"]},jh={repositorio:"Escriba la URL del repositorio: un cambio resuelto lleva su evidencia.",rama:"Escriba la rama en la que está el commit.",commits:"Escriba al menos un commit, uno por línea; sin un commit subido, el estado real es en-analisis."},Vu=["fix","funcionalidad","opcion-nueva"],Fh={conocimiento:{subtipo:"hallazgo"}};function Hu(e){return e.filter(o=>o!=="modulo")}function en(e){return{modulo:e==="opcion"?"required":e==="opcion-nueva"?"none":"optional",...Fu[e]?{estado:Fu[e]}:{},afecta:Vu.includes(e),opcion:e==="opcion-nueva"}}function vt(e){return aa(e,{confidencialidad:"interna",...Fh[e]??{}}).filter(o=>!mi.includes(o.name))}function Fi(e,o,r=""){return{proyecto:e,tipo:o,titulo:"",modulo:r,opcion:"",estado:"",afecta:Vu.includes(o)?r:"",relacionados:"",campos:Object.fromEntries(vt(o).map(t=>[t.name,na(t)])),secciones:{},allow_similar:!1,parecida:"",distinta_porque:""}}function Gu(e,o){let r=Fi(e.proyecto,o);return{...e,tipo:o,estado:r.estado,campos:r.campos}}function $t(e){return e.split(`
`).map(o=>o.trim()).filter(Boolean)}function zu(e){if(e.length>ju)return`Escriba hasta ${ju} IDs.`;let o=e.find(r=>!Ue.test(r));return o?`«${o}» no es el ID de una entrada: escriba uno por línea, como MOD-ERP-CXC.`:void 0}function Ku(e,{types:o,sections:r,maxBodyBytes:t,similar:n=[]}){let i={},s=en(e.tipo);Qe.test(e.proyecto)||(i.proyecto="Elija el proyecto."),o.includes(e.tipo)||(i.tipo="Elija el tipo de entrada.");let l=e.titulo.trim();(l.length<Nu||l.length>Za)&&(i.titulo=`Escriba un título de ${Nu} a ${Za} caracteres.`),s.modulo==="required"&&!e.modulo&&(i.modulo="Elija el módulo: una opción pertenece a uno.");let d=e.opcion.trim();if(s.opcion&&!(d.startsWith("OPC-")&&Ue.test(d))&&(i.opcion="Escriba el ID de la opción, como OPC-ERP-CXC-ANTICIPOS."),s.estado&&!qr[s.estado].includes(e.estado)&&(i.estado="Elija el estado."),s.estado==="estado_cambio"&&e.estado==="resuelto")for(let[m,v]of Object.entries(jh)){let b=e.campos[m];(typeof b!="string"||!b.trim())&&(i[m]=v)}let p=e.campos.rama;typeof p=="string"&&/\s/.test(p.trim())&&(i.rama="La rama se escribe sin espacios, como master o feature/cobros.");let c=$t(e.afecta),u=zu(c);u?i.afecta=u:s.afecta&&!c.length&&(i.afecta="Escriba al menos un módulo u opción que afecta, como MOD-ERP-CXC.");let f=zu($t(e.relacionados));f&&(i.relacionados=f),Object.assign(i,ia(vt(e.tipo),e.campos));for(let m of r){let v=e.secciones[m]??"";if(v.length>2e5||t!==void 0&&new TextEncoder().encode(v).length>t){i.secciones=`«${m}» es demasiado larga: acórtela.`;break}}return Object.assign(i,zh(e,n)),i}var Uu=20;function zh(e,o){if(!e.allow_similar||!o.some(t=>t.motivos?.length))return{};let r=e.parecida??"";return r?r==="distinta"&&(e.distinta_porque??"").trim().length<Uu?{distinta_porque:`Diga por qué no es la misma: ${Uu} caracteres o más.`}:{}:{parecida:"Elija con cuál se relaciona, o diga que es distinta."}}function Uh(e){let o=e.parecida??"";return o==="distinta"?{distinta_porque:(e.distinta_porque??"").trim()}:Ue.test(o)?{relacionada_con:o}:!0}function on(e){let o={incidencia:"misma incidencia",commits:"commits en común",titulo:"título parecido"};return(e??[]).map(r=>o[r]??r).join(", ")}function Vh(e,o){if(typeof o=="boolean")return o||void 0;if(e.kind==="link")return Array.isArray(o)?o[0]:void 0;if(o===void 0||Array.isArray(o))return o;if(e.kind==="list"){let r=$t(o);return r.length?r:void 0}return o.trim()||void 0}function zi(e,o){let r=en(e.tipo),t={};for(let l of vt(e.tipo)){let d=Vh(l,e.campos[l.name]);d!==void 0&&(t[l.name]=d)}r.opcion&&(t.opcion=e.opcion.trim());let n=Object.fromEntries(o.flatMap(l=>e.secciones[l]?.trim()?[[l,e.secciones[l]]]:[])),i=$t(e.afecta),s=$t(e.relacionados);return{project:e.proyecto,tipo:e.tipo,titulo:e.titulo.trim(),...r.modulo!=="none"&&e.modulo?{modulo:e.modulo}:{},...r.estado?{estado:e.estado}:{},...i.length?{afecta:i}:{},...s.length?{relacionados:s}:{},...Object.keys(t).length?{campos:t}:{},...Object.keys(n).length?{secciones:n}:{},...e.allow_similar?{allow_similar:Uh(e)}:{}}}function Qu(e,o,r){let{project:t,...n}=zi(e,o);return{project:t,tipo_cambio:"crear",nueva_entrada:n,motivo:r.trim()}}function Ui(e){let[o="",r=""]=e.split(".");return o==="campos"&&r?r:o==="estado_cambio"||o==="estado_decision"?"estado":o}function rn({label:e,items:o}){return o.length?a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <p class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">${e}</p>
    <ul class="grid gap-1 p-0 list-none">
      ${o.map(r=>{let t=on(r.motivos);return a`<li key=${r.id}><${Be} id=${r.id} /> ${r.titulo}${t?a` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">(${t})</span>`:null}</li>`})}
    </ul>
  </div>`:null}var Hh={},Gh={query:"",results:void 0,busy:!1,onQuery:()=>{},onSearch:()=>{}},Kh={estado_cambio:"Lo que se sabe hoy: reportado (sin arreglo), en-analisis (en curso o sin probar), resuelto (con commit subido y pruebas: pide repositorio, rama y commits) o descartado. Verificada la marca una persona en la cola de verificación.",estado_decision:"Propuesta (en discusión), aceptada, reemplazada por otra o rechazada."},Or=e=>["proyecto","tipo","titulo","modulo","opcion","estado","afecta","relacionados","parecida","distinta_porque"].includes(e)?`entrada-${e}`:`entrada-campo-${e}`;function Wu({initial:e,draftKey:o,projects:r,modules:t,types:n,sectionsOf:i,maxBodyBytes:s,busy:l,error:d,fieldErrors:p=Hh,similar:c=[],search:u=Gh,onProjectChange:f,onSubmit:m,onCancel:v}){let[b,g]=Te(`${o}:valores`,e),[x,h]=Te(`${o}:seccion`,""),[y,C]=$({}),[k,w]=$(""),K=we();oo(JSON.stringify(b)!==JSON.stringify(e),br),Y(()=>{Object.keys(p).length&&C(B=>({...B,...p}))},[p]);let I=en(b.tipo),q=b.tipo?vt(b.tipo):[],T=i[b.tipo]??[],G=T.includes(x)?x:T[0]??"",A=B=>C(ne=>ne[B]?{...ne,[B]:void 0}:ne),S=(B,ne)=>{g(Ae=>B==="tipo"?Gu(Ae,String(ne)):{...Ae,[B]:ne}),A(B),B==="proyecto"&&(g(Ae=>({...Ae,modulo:""})),f(String(ne)))},N=(B,ne)=>{g(Ae=>({...Ae,campos:{...Ae.campos,[B]:ne}})),A(B)},F=B=>{if(B.preventDefault(),l)return;let ne=Ku(b,{types:n,sections:T,maxBodyBytes:s,similar:c});C(ne);let Ee=["parecida","distinta_porque","proyecto","tipo","titulo","modulo","opcion","estado","afecta","relacionados",...q.map(be=>be.name)].find(be=>ne[be]);Ee?K(Or(Ee)):ne.secciones?K("entrada-seccion-contenido"):m(b)},oe=(B,ne=!1)=>[ne?`${Or(B)}-hint`:"",y[B]?`${Or(B)}-error`:""].filter(Boolean).join(" ")||void 0,ge=B=>{let ne=Or(B.name),Ae=b.campos[B.name];if(B.kind==="boolean")return a`<${Ne} key=${B.name} id=${ne} checked=${Ae===!0} onChange=${L=>N(B.name,L)} label=${B.label} />`;let Ee=typeof Ae=="string"?Ae:"",be=L=>N(B.name,L),Ge=!!y[B.name],ho;if(B.kind==="choice"){let L=(B.options??[]).map(te=>({value:te,label:te||"(sin valor)"}));ho=a`<${z} id=${ne} value=${Ee} onChange=${be} options=${L} invalid=${Ge} describedBy=${oe(B.name)} />`}else B.kind==="list"||B.kind==="longtext"?ho=a`<${ie} id=${ne} value=${Ee} onInput=${be} rows=${3} invalid=${Ge} describedBy=${oe(B.name,B.kind==="list")} />`:ho=a`<${O}
        id=${ne}
        value=${Ee}
        onInput=${be}
        placeholder=${B.kind==="date"?"AAAA-MM-DD":void 0}
        autocomplete="off"
        invalid=${Ge}
        describedBy=${oe(B.name)}
      />`;let _o=B.value===void 0?`${B.label} (opcional)`:B.label;return a`<${E} key=${B.name} id=${ne} label=${_o} hint=${B.kind==="list"?"Uno por línea.":void 0} error=${y[B.name]}>
      ${ho}
    <//>`},j=(B,ne,Ae)=>a`<${Dr}
    id=${Or(B)}
    query=${k===B?u.query:""}
    results=${k===B?u.results:void 0}
    exclude=${ne}
    busy=${k===B&&u.busy}
    placeholder="título o ID"
    invalid=${!!y[B]}
    describedBy=${oe(B,!0)}
    onQuery=${Ee=>{w(B),u.onQuery(Ee)}}
    onSearch=${()=>u.onSearch({...b.proyecto?{project:b.proyecto}:{},...B==="opcion"?{tipo:"opcion"}:{}})}
    onPick=${Ae}
  />`,Q=(B,ne,Ae)=>{let Ee=b[B].split(`
`).map(be=>be.trim()).filter(Boolean);return a`<${E} id=${Or(B)} label=${Ae?ne:`${ne} (opcional)`} hint="Búsquela por su título o su ID y elíjala." error=${y[B]}>
      ${j(B,Ee,be=>S(B,[...Ee,be].join(`
`)))}
      ${Ee.length?a`<ul class="grid gap-1 p-0 list-none" aria-label=${ne}>
              ${Ee.map(be=>a`<li key=${be}>
                  <code>${be}</code>
                  <${_} variant="ghost" size="sm" onClick=${()=>S(B,Ee.filter(Ge=>Ge!==be).join(`
`))}>Quitar<//>
                </li>`)}
            </ul>`:null}
    <//>`},se=[{value:"",label:b.proyecto?t?I.modulo==="required"?"Elija el módulo":"Ninguno: es del proyecto":"Cargando los módulos…":"Elija primero el proyecto"},...(t??[]).map(B=>({value:B.id,label:`${B.codigo_modulo??B.id} · ${B.titulo}`}))],_e=B=>!!b.secciones[B]?.trim();return a`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${F} noValidate>
    ${d?a`<${R} ...${d} />`:null}
    <${rn} label="Entradas parecidas" items=${c} />
    ${c.length||b.allow_similar?a`<${Ne}
            id="entrada-parecidas"
            checked=${b.allow_similar}
            onChange=${B=>S("allow_similar",B)}
            label="Crearla aunque haya entradas parecidas"
          />`:null}
    ${b.allow_similar&&c.length?a`<${E} id="entrada-parecida" label="Cómo se relaciona con las parecidas" error=${y.parecida}>
            <${z}
              id="entrada-parecida"
              value=${b.parecida??""}
              onChange=${B=>S("parecida",B)}
              options=${[{value:"",label:"Elija una"},...c.map(B=>({value:B.id,label:`Se relaciona con ${B.id}${B.motivos?.length?` (${on(B.motivos)})`:""}`})),{value:"distinta",label:"Es distinta de todas"}]}
              invalid=${!!y.parecida}
              describedBy=${oe("parecida")}
            />
          <//>`:null}
    ${b.allow_similar&&b.parecida==="distinta"?a`<${E} id="entrada-distinta_porque" label="Por qué no es la misma" hint="Queda en el historial de la entrada." error=${y.distinta_porque}>
            <${ie}
              id="entrada-distinta_porque"
              value=${b.distinta_porque??""}
              onInput=${B=>S("distinta_porque",B)}
              rows=${2}
              invalid=${!!y.distinta_porque}
              describedBy=${oe("distinta_porque",!0)}
            />
          <//>`:null}
    <${E} id="entrada-proyecto" label="Proyecto" error=${y.proyecto}>
      <${z}
        id="entrada-proyecto"
        value=${b.proyecto}
        onChange=${B=>S("proyecto",B)}
        options=${[{value:"",label:"Elija el proyecto"},...r.map(B=>({value:B.codigo,label:`${B.codigo} · ${B.titulo}`}))]}
        invalid=${!!y.proyecto}
        describedBy=${oe("proyecto")}
      />
    <//>
    <${E} id="entrada-tipo" label="Tipo" error=${y.tipo}>
      <${z}
        id="entrada-tipo"
        value=${b.tipo}
        onChange=${B=>S("tipo",B)}
        options=${[...b.tipo?[]:[{value:"",label:"Elija el tipo"}],...n.map(B=>({value:B,label:ze(B)}))]}
        invalid=${!!y.tipo}
        describedBy=${oe("tipo")}
      />
    <//>
    <${E} id="entrada-titulo" label="Título" error=${y.titulo}>
      <${O}
        id="entrada-titulo"
        value=${b.titulo}
        onInput=${B=>S("titulo",B)}
        maxLength=${Za}
        autocomplete="off"
        invalid=${!!y.titulo}
        describedBy=${oe("titulo")}
      />
    <//>
    ${b.tipo&&I.modulo!=="none"?a`<${E} id="entrada-modulo" label=${I.modulo==="required"?"Módulo":"Módulo (opcional)"} error=${y.modulo}>
            <${z}
              id="entrada-modulo"
              value=${b.modulo}
              onChange=${B=>S("modulo",B)}
              options=${se}
              invalid=${!!y.modulo}
              describedBy=${oe("modulo")}
            />
          <//>`:null}
    ${I.opcion?a`<${E} id="entrada-opcion" label="Opción" hint="La opción que se agrega: búsquela y elíjala; la nota toma su módulo." error=${y.opcion}>
            ${j("opcion",b.opcion?[b.opcion]:[],B=>S("opcion",B))}
            ${b.opcion?a`<p>Elegida: <code>${b.opcion}</code> <${_} variant="ghost" size="sm" onClick=${()=>S("opcion","")}>Quitar<//></p>`:null}
          <//>`:null}
    ${I.estado?a`<${E} id="entrada-estado" label="Estado" hint=${Kh[I.estado]} error=${y.estado}>
            <${z}
              id="entrada-estado"
              value=${b.estado}
              onChange=${B=>S("estado",B)}
              options=${[{value:"",label:"Elija el estado"},...qr[I.estado].map(B=>({value:B,label:B}))]}
              invalid=${!!y.estado}
              describedBy=${oe("estado",!0)}
            />
          <//>`:null}
    ${b.tipo?Q("afecta","Afecta",I.afecta):null} ${b.tipo?Q("relacionados","Relacionados",!1):null}
    ${q.map(ge)}
    ${T.length?a`<fieldset class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo>
            <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">Secciones</legend>
            <${E} id="entrada-seccion" label="Sección" hint="Las que quedan vacías se completan después.">
              <${z}
                id="entrada-seccion"
                value=${G}
                onChange=${h}
                options=${T.map(B=>({value:B,label:_e(B)?`${B} (con texto)`:B}))}
                describedBy="entrada-seccion-hint"
              />
            <//>
            <${E} id="entrada-seccion-contenido" label=${`Contenido de «${G}»`} hint="En Markdown." error=${y.secciones}>
              <${ie}
                key=${G}
                id="entrada-seccion-contenido"
                value=${b.secciones[G]??""}
                onInput=${B=>{g(ne=>({...ne,secciones:{...ne.secciones,[G]:B}})),A("secciones")}}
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
  </form>`}var Qh={crear:"Crear una entrada",eliminar:"Eliminar la entrada",archivar:"Archivar la entrada",reemplazar_cuerpo:"Reemplazar el contenido",renombrar:"Renombrar",mover:"Mover a otro módulo",cambiar_campos:"Cambiar campos",retirar:"Retirar la entrada",reactivar:"Reactivar la entrada",marcar_restringida:"Restringir o quitar la restricción",otro:"Otro cambio (de antes)"},vr=[{name:"datos_personales",label:"Datos personales"},{name:"datos_pago",label:"Datos de pago"},{name:"toca_autenticacion",label:"Toca la autenticación"},{name:"toca_multitenencia",label:"Toca la multitenencia"}],Wh=["obsoleto","archivado"];function rr(e){return Qh[String(e)]??String(e??"—")}var Yh=/````markdown\n([\s\S]*?)\n````/,Zu=/````json\n([\s\S]*?)\n````/,Yu=3,tn=2e3,ht=5,or=2e3,Xu=5,an=120;function em(e){let o=Yh.exec(e);return o?`${(o[1]??"").trim()}
`:void 0}function om(e){let o=Zu.exec(e);if(o)try{let r=JSON.parse(o[1]??"");return r&&typeof r=="object"&&typeof r.tipo=="string"&&typeof r.titulo=="string"?r:void 0}catch{return}}function Hi(e,o){return po(e.solicitante)===`USR-${o}`}function rm(e){let o=Zu.exec(e);if(o)try{let r=JSON.parse(o[1]??"");return Array.isArray(r)&&r.length>0&&r.every(n=>n?.op==="set_field"||n?.op==="add_relation")?r:void 0}catch{return}}function tm(e){if(!e)return"La versión que vio la propuesta ya no está en el historial de la entrada.";let o=[...e.cuerpo?["el contenido"]:[],...e.campos.length?[`${e.campos.length===1?"el campo":"los campos"} ${e.campos.map(Xe).join(", ")}`]:[]];return o.length?`Cambió ${o.join(" y ")}.`:"Cambió el archivo de la entrada."}function am(e){return e.vigencia?.al_dia===!1}function nm(e,o){return le(o.role,"revisor")||Hi(e,o.user)}function im(e){let o=e.trim().length;return o>=Yu&&o<=tn?void 0:`Explique la decisión en ${Yu} a ${tn} caracteres: queda en la propuesta.`}var Xh=4e6;function sm(e,o){let r=e.replace(/\n$/,"").split(`
`),t=o.replace(/\n$/,"").split(`
`),n="@@ contenido actual → contenido propuesto @@";if(r.length*t.length>Xh)return[n,...r.map(c=>`-${c}`),...t.map(c=>`+${c}`)].join(`
`);let i=t.length+1,s=new Uint32Array((r.length+1)*i);for(let c=r.length-1;c>=0;c--)for(let u=t.length-1;u>=0;u--)s[c*i+u]=r[c]===t[u]?(s[(c+1)*i+u+1]??0)+1:Math.max(s[(c+1)*i+u]??0,s[c*i+u+1]??0);let l=[n],d=0,p=0;for(;d<r.length&&p<t.length;)r[d]===t[p]?(l.push(` ${r[d++]}`),p++):(s[(d+1)*i+p]??0)>=(s[d*i+p+1]??0)?l.push(`-${r[d++]}`):l.push(`+${t[p++]}`);for(;d<r.length;)l.push(`-${r[d++]}`);for(;p<t.length;)l.push(`+${t[p++]}`);return l.join(`
`)}var lm=["renombrar","mover","retirar","reactivar","archivar","marcar_restringida","eliminar","reemplazar_cuerpo","cambiar_campos"],Ju=["proyecto","indice","usuario","propuesta"],Jh=["indice","usuario","propuesta","documento"];function dm(e,o,r=!1,t=0){let n=String(e.tipo??"");if(Ju.includes(n)&&!le(o,"admin"))return[];let i=Wh.includes(String(e.estado??""));return lm.filter(s=>s==="archivar"||s==="retirar"?!i:s==="reactivar"?i:s==="mover"?n!=="modulo"&&!Ju.includes(n):s==="reemplazar_cuerpo"?!r:s==="eliminar"?t===0:s==="cambiar_campos"?!Jh.includes(n)||le(o,"admin"):!0)}function pm(e){let o=e.confidencialidad;return o!==void 0&&o!=="interna"||vr.some(r=>e[r.name]===!0)}function cm(e,o){if(e==="proponer_renombrar")return"renombrar";if(e==="proponer_mover")return"mover";if(e==="proponer_archivar")return"archivar";if(e==="proponer_retirar")return"retirar";if(e==="proponer_reactivar")return"reactivar";if(e==="proponer_restringir")return"marcar_restringida";if(e==="proponer")return o.some(r=>r.op==="replace_section")?"reemplazar_cuerpo":"cambiar_campos"}var Zh={tipo:"",nuevo_titulo:"",destino_modulo:"",contenido_propuesto:"",operaciones:[],reemplazada_por:"",restringida:!1,cumplimiento:[],motivo:""};function Mr(e,o){return{...Zh,tipo:e,...nn(o)}}function um(e,o){return{...Mr("retirar",e),reemplazada_por:o}}function nn(e){return{restringida:e.confidencialidad==="restringida",cumplimiento:vr.filter(o=>e[o.name]===!0).map(o=>o.name)}}function Gi(e,o,r,t={}){let n={...Mr(e,t),motivo:o.motivo};for(let i of o.operaciones){if(i.op!=="set_field")continue;if(i.campo==="titulo"&&typeof i.valor=="string"&&(n.nuevo_titulo=i.valor),i.campo==="modulo"&&typeof i.valor=="string"){let l=po(i.valor)??i.valor;Ue.test(l)&&(n.destino_modulo=l)}e==="marcar_restringida"&&i.campo==="confidencialidad"&&(n.restringida=i.valor==="restringida");let s=vr.find(l=>l.name===i.campo);e==="marcar_restringida"&&s&&(n.cumplimiento=[...n.cumplimiento.filter(l=>l!==s.name),...i.valor===!0?[s.name]:[]])}return e==="reemplazar_cuerpo"&&(n.contenido_propuesto=bd(r,o.operaciones)),e==="cambiar_campos"&&(n.operaciones=o.operaciones.filter(i=>i.op==="set_field"||i.op==="add_relation")),n}function Vi(e){return e==null||e===""?"(sin valor)":Array.isArray(e)?e.map(o=>po(o)??String(o)).join(", "):po(e)??String(e)}function sn(e,o){return e.flatMap(r=>r.op==="set_field"?[{field:Xe(r.campo),...o?{before:Vi(o[r.campo])}:{},after:Vi(r.valor)}]:r.op==="add_relation"?[{field:Xe(r.campo),...o?{before:Vi(o[r.campo])}:{},after:`agregar ${r.destino_id}`}]:[])}function mm(e,o){let r={},t=e.motivo.trim();if((t.length<ht||t.length>or)&&(r.motivo=`Explique el motivo en ${ht} a ${or} caracteres: lo lee quien revisa la propuesta.`),lm.includes(e.tipo)||(r.tipo="Elija el tipo de cambio."),e.tipo==="renombrar"){let n=e.nuevo_titulo.trim();n.length<Xu||n.length>an?r.nuevo_titulo=`Escriba el título nuevo, de ${Xu} a ${an} caracteres.`:n===o.title&&(r.nuevo_titulo="Es el título actual: escriba el nuevo.")}if(e.tipo==="mover"&&(e.destino_modulo?e.destino_modulo===o.module&&(r.destino_modulo="La entrada ya está en ese módulo."):r.destino_modulo="Elija el módulo de destino."),e.tipo==="reemplazar_cuerpo"){let n=e.contenido_propuesto.trim();n?e.contenido_propuesto.length>2e5?r.contenido_propuesto=`Supera ${2e5.toLocaleString("es")} caracteres.`:n===o.body.trim()&&(r.contenido_propuesto="Es el contenido actual: cámbielo antes de proponerlo."):r.contenido_propuesto="Escriba el contenido que propone."}if(e.tipo==="cambiar_campos"&&e.operaciones.length===0&&(r.operaciones="No hay cambios de campos: hágalos con «Proponer un cambio de campos», en la entrada."),e.tipo==="retirar"&&e.reemplazada_por&&(Ue.test(e.reemplazada_por)?e.reemplazada_por===o.id&&(r.reemplazada_por="Una entrada no se reemplaza a sí misma."):r.reemplazada_por="Elija la entrada que la reemplaza, o deje el campo vacío."),e.tipo==="marcar_restringida"){let n=nn(o.frontmatter);n.restringida===e.restringida&&[...n.cumplimiento].sort().join()===[...e.cumplimiento].sort().join()&&(r.restringida="La entrada ya está así: cambie la restricción o las banderas antes de proponerlo.")}return r}function fm(e,o){return{id:o.id,tipo_cambio:e.tipo,expected_version:o.version,motivo:e.motivo.trim(),...e.tipo==="renombrar"?{nuevo_titulo:e.nuevo_titulo.trim()}:{},...e.tipo==="mover"?{destino_modulo:e.destino_modulo}:{},...e.tipo==="reemplazar_cuerpo"?{contenido_propuesto:e.contenido_propuesto}:{},...e.tipo==="cambiar_campos"?{operaciones:e.operaciones}:{},...e.tipo==="retirar"&&e.reemplazada_por?{reemplazada_por:e.reemplazada_por}:{},...e.tipo==="marcar_restringida"?{restringida:e.restringida,cumplimiento:e.cumplimiento}:{}}}function _t(e=8){let[o,r]=$(""),[t,n]=$(void 0),i=ae(async(s={})=>{let l=await M.get(`/entries/search?${new URLSearchParams({q:o.trim(),limit:String(e),...s})}`);n(l.results)});return{query:o,results:t,busy:i.busy,onQuery:s=>{r(s),n(void 0)},onSearch:s=>{o.trim().length>=2&&i.run(s)}}}var gm="entrada-nueva";function e_(e,o){if(!(e instanceof ce))return o;let r={};for(let[n,i]of Object.entries(o.fields))r[Ui(n)]??=i;let t=e.details;if(e.code==="VALIDATION_FAILED"&&Array.isArray(t?.problemas))for(let n of t.problemas)typeof n?.field=="string"&&typeof n.message=="string"&&(r[Ui(n.field)]??=n.message);return e.code==="POSSIBLE_DUPLICATE"&&o.similar.length&&(r.titulo??="Hay entradas parecidas (por el título, la incidencia o los commits): revise la lista de arriba."),e.code==="SENSITIVE_CHANGE"?{...o,fields:r,error:{...o.error,detail:"Una entrada así necesita una propuesta que apruebe otro revisor o administrador."}}:{...o,fields:r}}function bm({params:e}){let o=_t(),r=Qe.test(e.proyecto??"")?e.proyecto??"":"",t=r&&Ue.test(e.modulo??"")?e.modulo??"":"",[n,i]=Te(`${gm}:proyecto`,r),s=D("/projects"),l=D("/config"),d=D(Qe.test(n)?`/projects/${n}/modules`:null),[p,c]=$(null),[u,f]=$(!1),[m,v]=$(""),[b,g]=$(""),x=we(),h=l.data?Hu(l.data.tipos_creables):[],y=l.data?.secciones??{},C=h.includes(e.tipo??"")?e.tipo??"":"",k=xe(async A=>{c(A);let S=lo(),N=await M.post("/entries",zi(A,y[A.tipo]??[]));V({kind:"ok",title:"Entrada creada",detail:`${N.id}, commit ${ue(N.commit)}`}),yo(null),No(S,`/entradas/${N.id}`)},e_),w=xe(async A=>{let S=lo(),N=await M.post("/proposals",Qu(A,y[A.tipo]??[],m));V({kind:"ok",title:`Propuesta ${N.id} creada`,detail:"La entrada se crea cuando otro revisor o administrador la apruebe."}),yo(null),No(S,`/propuestas/${N.id}`)}),K=async()=>{if(!p)return;let A=m.trim().length;if(A<ht||A>or){g(`Explique el motivo en ${ht} a ${or} caracteres: lo lee quien revisa la propuesta.`),x("propuesta-motivo");return}await w.submit(p),f(!1)},I=k.failure?.suggestion==="proponer_crear"&&p!==null,q=k.failure?{...k.failure.error,...I?{action:{label:"Proponer la creación",onClick:()=>{v(""),g(""),w.clear(),f(!0)}}}:{}}:null,T=a`<${U} label="Preparando el formulario" />`,G=s.error??l.error;return G?T=a`<${R}
      ...${G}
      onRetry=${()=>{s.reload(),l.reload()}}
    />`:s.data&&l.data&&(T=a`<${Wu}
      initial=${Fi(r,C,t)}
      draftKey=${gm}
      projects=${s.data}
      modules=${n&&!d.loading?d.data??void 0:void 0}
      types=${h}
      sectionsOf=${y}
      maxBodyBytes=${l.data.limites.maxBodyBytes}
      busy=${k.busy}
      error=${q}
      fieldErrors=${k.failure?.fields}
      similar=${k.failure?.similar}
      search=${o}
      onProjectChange=${i}
      onSubmit=${k.submit}
      onCancel=${()=>Ie("/entradas")}
    />`),a`<${J} title="Nueva entrada">
    ${d.error?a`<${R} ...${d.error} onRetry=${d.reload} />`:null}
    ${w.failure?a`<${R} ...${w.failure.error} />`:null}
    ${T}
    <${ke}
      id="proponer-creacion"
      open=${u}
      title="¿Proponer la creación?"
      description=${p?`La entrada «${p.titulo.trim()}» se crea cuando otro revisor o administrador apruebe la propuesta.`:""}
      confirmLabel="Proponer"
      busy=${w.busy}
      onConfirm=${K}
      onCancel=${()=>f(!1)}
    >
      <${E} id="propuesta-motivo" label="Motivo" error=${b}>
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
  <//>`}var o_={done:{none:"peer/trail-step group/trail-step-done inline-flex items-center gap-1.5 text-nota text-tinta peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",ok:"group/trail-step-ok peer/trail-step group/trail-step-done inline-flex items-center gap-1.5 text-nota text-tinta peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",warn:"group/trail-step-warn peer/trail-step group/trail-step-done inline-flex items-center gap-1.5 text-nota text-tinta peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",danger:"group/trail-step-danger peer/trail-step group/trail-step-done inline-flex items-center gap-1.5 text-nota text-tinta peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",neutral:"group/trail-step-neutral peer/trail-step group/trail-step-done inline-flex items-center gap-1.5 text-nota text-tinta peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60"},current:{none:"peer/trail-step group/trail-step-current inline-flex items-center gap-1.5 text-nota font-semibold text-accion peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",ok:"group/trail-step-ok peer/trail-step group/trail-step-current inline-flex items-center gap-1.5 text-nota font-semibold text-ok peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",warn:"group/trail-step-warn peer/trail-step group/trail-step-current inline-flex items-center gap-1.5 text-nota font-semibold text-aviso peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",danger:"group/trail-step-danger peer/trail-step group/trail-step-current inline-flex items-center gap-1.5 text-nota font-semibold text-error peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",neutral:"group/trail-step-neutral peer/trail-step group/trail-step-current inline-flex items-center gap-1.5 text-nota font-semibold text-tinta peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60"},todo:{none:"peer/trail-step inline-flex items-center gap-1.5 text-nota text-tenue peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",ok:"group/trail-step-ok peer/trail-step inline-flex items-center gap-1.5 text-nota text-tenue peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",warn:"group/trail-step-warn peer/trail-step inline-flex items-center gap-1.5 text-nota text-tenue peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",danger:"group/trail-step-danger peer/trail-step inline-flex items-center gap-1.5 text-nota text-tenue peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",neutral:"group/trail-step-neutral peer/trail-step inline-flex items-center gap-1.5 text-nota text-tenue peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60"}};function $m({steps:e}){if(!e?.length)return null;let o={done:" (hecho)",current:" (actual)",todo:" (falta)"};return a`<ol class="flex flex-wrap items-center gap-y-1.5 p-0 list-none" aria-label="Recorrido del estado">
    ${e.map(r=>a`<li
        key=${r.key}
        class=${o_[r.state]?.[r.tone??"none"]??"peer/trail-step inline-flex items-center gap-1.5 text-nota text-tenue peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60"}
        aria-current=${r.state==="current"?"step":void 0}
      >
        <span class="inline-flex items-center justify-center w-2.5 h-2.5 border rounded-full border-control bg-superficie group-[[aria-current=step]]/trail-step-ok:[&::after]:[content:var(--texto-visto)] group-[&]/trail-step-current:w-3 group-[&]/trail-step-current:h-3 group-[[aria-current=step]]/trail-step-ok:w-4 group-[[aria-current=step]]/trail-step-ok:h-4 group-[&]/trail-step-done:border-suave group-[&]/trail-step-current:border-accion group-[[aria-current=step]]/trail-step-warn:border-aviso group-[[aria-current=step]]/trail-step-danger:border-error group-[[aria-current=step]]/trail-step-neutral:border-suave group-[[aria-current=step]]/trail-step-ok:border-ok group-[&]/trail-step-done:bg-suave group-[&]/trail-step-current:bg-accion group-[[aria-current=step]]/trail-step-warn:bg-aviso group-[[aria-current=step]]/trail-step-danger:bg-error group-[[aria-current=step]]/trail-step-neutral:bg-suave group-[[aria-current=step]]/trail-step-ok:bg-ok group-[[aria-current=step]]/trail-step-ok:[&::after]:leading-none group-[[aria-current=step]]/trail-step-ok:[&::after]:font-[var(--font-weight-extrabold)] group-[[aria-current=step]]/trail-step-ok:[&::after]:text-[0.625rem] group-[[aria-current=step]]/trail-step-ok:[&::after]:text-superficie group-[&]/trail-step-current:ring-3 group-[&]/trail-step-current:ring-accion-tenue group-[[aria-current=step]]/trail-step-warn:[--tw-ring-color:var(--aviso-tenue)] group-[[aria-current=step]]/trail-step-danger:[--tw-ring-color:var(--error-tenue)] group-[[aria-current=step]]/trail-step-neutral:[--tw-ring-color:var(--hundido)] group-[[aria-current=step]]/trail-step-ok:[--tw-ring-color:var(--ok-tenue)] group-[[aria-current=step]]/trail-step-ok:animate-[sello_0.4s_var(--ease-suave)_both]" aria-hidden="true"></span>
        <span class="">${r.label}<span class="sr-only">${o[r.state]}</span></span>
      </li>`)}
  </ol>`}function so({id:e,label:o,tabs:r,current:t,onChange:n,children:i}){let s=d=>`${e}-${d}`;return a`<div class="grid gap-3.5 group-[&]/listing:gap-0">
    <div class="flex gap-1 overflow-x-auto border-b border-linea [scrollbar-width:none] group-[&]/listing:px-3 group-[&]/listing:pt-1" role="tablist" aria-label=${o} onKeyDown=${d=>{let p=r.findIndex(f=>f.key===t),c={ArrowRight:p+1,ArrowLeft:p-1,Home:0,End:r.length-1}[d.key];if(c===void 0)return;d.preventDefault();let u=r[(c+r.length)%r.length];u&&(n(u.key),document.getElementById(s(u.key))?.focus())}}>
      ${r.map(d=>a`<button
          key=${d.key}
          type="button"
          role="tab"
          id=${s(d.key)}
          class="group/tab inline-flex items-center gap-1.5 min-h-8.5 px-2.5 border-0 border-b-2 border-transparent bg-transparent font-medium whitespace-nowrap text-suave transition-colors [margin-bottom:-1px] aria-selected:border-accion focus-visible:-outline-offset-2 hover:text-tinta aria-selected:font-semibold aria-selected:text-accion"
          aria-selected=${d.key===t?"true":"false"}
          aria-controls=${`${e}-panel`}
          tabindex=${d.key===t?"0":"-1"}
          onClick=${()=>n(d.key)}
        >
          ${d.label}${d.count===void 0?null:a` <span class="px-1.5 rounded-full bg-superficie text-nota font-normal tabular-nums text-suave group-[[aria-selected=true]]/tab:bg-accion-tenue group-[[aria-selected=true]]/tab:text-accion-2">${d.count}</span>`}
        </button>`)}
    </div>
    <div id=${`${e}-panel`} class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 animate-[aparece_0.18s_var(--ease-suave)_both]" role="tabpanel" aria-labelledby=${s(t)} tabindex="0">${i}</div>
  </div>`}var r_={meta:"block px-3.5 whitespace-pre-wrap text-suave",hunk:"block px-3.5 bg-accion-tenue whitespace-pre-wrap text-accion-2",add:"block px-3.5 bg-ok-tenue whitespace-pre-wrap",del:"block px-3.5 bg-error-tenue whitespace-pre-wrap",same:"block px-3.5 whitespace-pre-wrap"};function t_(e){let o=!1;return e.replace(/\n$/,"").split(`
`).map(r=>{let t="same";return r.startsWith("@@")?(o=!0,t="hunk"):!o||r.startsWith("diff ")?(o=!1,t="meta"):r.startsWith("+")?t="add":r.startsWith("-")&&(t="del"),{text:r,kind:t}})}function Nr({title:e,diff:o,truncated:r}){return a`<figure class="grid gap-1.5 m-0">
    <figcaption class="font-semibold">${e}</figcaption>
    ${r?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">El cambio es muy grande: se muestra solo el comienzo.</p>`:null}
    ${o.trim()?a`<pre class="m-0 py-1.5 overflow-x-auto border rounded-lg border-linea bg-superficie text-nota font-mono">${t_(o).map((t,n)=>a`<span key=${n} class=${r_[t.kind]}>${t.text||" "}</span>`)}</pre>`:a`<${Pe} title="No hay diferencias en esta nota entre esas versiones." />`}
  </figure>`}var a_="_Pendiente._";function vm(e,o){let r=e.replace(/\r\n?/g,`
`).split(`
`),t=r.findIndex(p=>p.trim()!=="");t>=0&&/^#\s/.test(r[t]??"")&&(r[t]??"").replace(/^#\s+/,"").trim()===o.trim()&&r.splice(t,1);let n=[],i=[],s=!1,l=null,d=()=>{if(!l)return;let p=l.lines.join(`
`).trim();p===""||p===a_?i.push(l.name):n.push(l.heading,...l.lines),l=null};for(let p of r){/^\s*(```|~~~)/.test(p)&&(s=!s);let c=s?null:/^##\s+(.+?)\s*#*\s*$/.exec(p);c?(d(),l={heading:p,name:c[1]??"",lines:[]}):l?l.lines.push(p):n.push(p)}return d(),{text:n.join(`
`).replace(/^\n+/,""),empty:i}}var xm=/^ {0,3}(`{3,}|~{3,})(.*)$/,wm=/^ {0,3}(#{1,6})(?:[ \t]+(.*?))?(?:[ \t]+#+)?[ \t]*$/,Wi=/^ {0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/,ln=/^ {0,3}> ?(.*)$/,dn=/^( *)([-*+]|\d{1,9}[.)])(?:[ \t]+(.*)|[ \t]*)$/,n_=/^:?-+:?$/,i_=/^[ \t]*$/,s_=/^[A-Z]{2,5}-[A-Za-z0-9._-]+$/,l_=/[!-/:-@[-`{-~]/,Qi=/[\p{L}\p{N}]/u,hm=/https?:\/\/[^\s<>]+/y,_m=/<(https?:\/\/[^\s<>]+)>/y;var We=(e,o)=>e[o]??"",Fr=e=>i_.test(e);function ym(e){let o=0;for(;e[o]===" ";)o++;return o}function Ki(e){try{let o=new URL(e.trim());return o.protocol==="http:"||o.protocol==="https:"?o.href:void 0}catch{return}}function yt(e){let o=e.trim();o.startsWith("|")&&(o=o.slice(1)),o.endsWith("|")&&!o.endsWith("\\|")&&(o=o.slice(0,-1));let r=[],t="",n=0;for(;n<o.length;){let i=o[n];if(i==="\\"&&n+1<o.length)t+=o.slice(n,n+2),n+=2;else if(i==="`"){let s=pn(o,n,"`"),l=Cm(o,n+s,s),d=l<0?n+s:l+s;t+=o.slice(n,d),n=d}else i==="|"?(r.push(t.trim()),t="",n++):(t+=i,n++)}return r.push(t.trim()),r}function km(e,o){let r=We(e,o),t=We(e,o+1);if(!r.includes("|")||!t.includes("-"))return!1;let n=yt(t);return n.every(i=>n_.test(i))&&n.length===yt(r).length}function Em(e,o){let r=We(e,o);return xm.test(r)||wm.test(r)||Wi.test(r)||ln.test(r)||dn.test(r)||km(e,o)}function d_(e){let o=e.startsWith(":"),r=e.endsWith(":");return o&&r?"center":r?"right":o?"left":""}function p_(e){return/^[ \t]*name:[ \t]*(.+?)[ \t]*$/m.exec(e)?.[1]??""}function c_(e,o,r){let t=dn.exec(We(e,o)),n=(t[1]??"").length,i=/\d/.test(t[2]??""),s=[],l=o;for(;l<e.length;){let d=dn.exec(We(e,l));if(!d||(d[1]??"").length!==n||/\d/.test(d[2]??"")!==i||Wi.test(We(e,l)))break;let p=n+(d[2]??"").length+1,c=[d[3]??""];for(l++;l<e.length;){let u=We(e,l);if(Fr(u)){let m=l+1;for(;m<e.length&&Fr(We(e,m));)m++;if(m<e.length&&ym(We(e,m))>n){for(;l<m;l++)c.push("");continue}break}let f=ym(u);if(f>n)c.push(u.slice(Math.min(f,p)));else if(!Em(e,l)&&!Fr(c[c.length-1]??""))c.push(u.trim());else break;l++}s.push(Yi(c,r+1))}return{block:{kind:"list",ordered:i,start:i?Number.parseInt(t[2]??"1",10):1,items:s},next:l}}function Yi(e,o){let r=[],t=0;for(;t<e.length;){let n=We(e,t);if(Fr(n)){t++;continue}let i=xm.exec(n),s=i?.[1]??"",l=i?.[2]??"";if(i&&!(s.startsWith("`")&&l.includes("`"))){let c=l.trim().split(/\s+/)[0]??"",u=new RegExp(`^ {0,3}${s.startsWith("`")?"`":"~"}{${s.length},}[ \\t]*$`),f=[];for(t++;t<e.length&&!u.test(We(e,t));)f.push(We(e,t++));t++;let m=f.join(`
`);r.push(c==="base"?{kind:"view",name:p_(m),text:m}:{kind:"code",language:c,text:m});continue}let d=wm.exec(n);if(d){r.push({kind:"heading",level:(d[1]??"#").length,children:jr(d[2]??"")}),t++;continue}if(Wi.test(n)){r.push({kind:"rule"}),t++;continue}if(o<24&&ln.test(n)){let c=[];for(let u=ln.exec(We(e,t));t<e.length&&u;u=ln.exec(We(e,++t)))c.push(u[1]??"");r.push({kind:"quote",children:Yi(c,o+1)});continue}if(o<24&&dn.test(n)){let{block:c,next:u}=c_(e,t,o);r.push(c),t=u;continue}if(km(e,t)){let c=yt(n),u=yt(We(e,t+1)).map(d_),f=[];for(t+=2;t<e.length&&!Fr(We(e,t))&&We(e,t).includes("|");){let m=yt(We(e,t++));f.push(c.map((v,b)=>jr(m[b]??"")))}r.push({kind:"table",align:u,head:c.map(m=>jr(m)),rows:f});continue}let p=[n.trim()];for(t++;t<e.length&&!Fr(We(e,t))&&!Em(e,t);)p.push(We(e,t++).trim());r.push({kind:"paragraph",children:jr(p.join(`
`))})}return r}function Sm(e){let o=e.replace(/\r\n?/g,`
`).split(`
`).map(r=>r.replace(/^\t+/,t=>"    ".repeat(t.length)));return Yi(o,0)}function pn(e,o,r){let t=o;for(;e[t]===r;)t++;return t-o}function Cm(e,o,r){let t=e.indexOf("`",o);for(;t>=0;){let n=pn(e,t,"`");if(n===r)return t;t=e.indexOf("`",t+n)}return-1}function u_(e,o,r){let t=e.indexOf(r,o);for(;t>=0;){let n=r[0],i=e[t-1]??" ",s=e[t+r.length]??" ",l=r.length===1&&(s===n||i===n),d=n==="_"&&Qi.test(s);if(!/\s/.test(i)&&!l&&!d&&t>o)return t;t=e.indexOf(r,t+(l?pn(e,t,n):1))}return-1}function m_(e){let o=new Map,r=[];for(let t=0;t<e.length;t++){let n=e[t];if(n==="\\")t++;else if(n==="[")r.push(t);else if(n==="]"){let i=r.pop();i!==void 0&&o.set(i,t)}}return o}function f_(e,o){if(e[o]!=="(")return;let r=o+1;for(;e[r]===" ";)r++;let t="";if(e[r]==="<"){let i=e.slice(r,r+2e3).indexOf(">");if(i<0)return;t=e.slice(r+1,r+i),r+=i+1}else{let i=0,s=r,l=Math.min(e.length,s+2e3);for(;r<l;r++){let d=e[r];if(d==="\\")r++;else{if(/\s/.test(d??""))break;if(d==="(")i++;else if(d===")"){if(i===0)break;i--}}}t=e.slice(s,r)}for(;e[r]===" ";)r++;let n=e[r];if(n==='"'||n==="'"){let i=e.slice(r+1,r+1+2e3).indexOf(n);if(i<0)return;for(r+=i+2;e[r]===" ";)r++}return e[r]===")"?{href:t,end:r+1}:void 0}function jr(e,o=!1,r=0){if(r>24)return e?[{kind:"text",text:e}]:[];let t=[],n=new Map,i=(f,m,v)=>{let b=n.get(f);if(b!==void 0&&m>=b)return-1;let g=v();return g<0&&n.set(f,Math.min(m,b??m)),g},s,l=f=>(s??=m_(e),s.get(f)??-1),d="",p=()=>{d&&t.push({kind:"text",text:d}),d=""},c=f=>{p(),t.push(f)},u=0;for(;u<e.length;){let f=e[u],m=e[u+1]??"";if(f==="\\"&&l_.test(m)){d+=m,u+=2;continue}if(f===`
`||f==="\\"&&m===`
`){for(d=d.replace(/ +$/,""),c({kind:"break"}),u+=f===`
`?1:2;e[u]===" ";)u++;continue}if(f==="`"){let g=pn(e,u,"`"),x=i(`code${g}`,u+g,()=>Cm(e,u+g,g));if(x<0){d+="`".repeat(g),u+=g;continue}let h=e.slice(u+g,x).replace(/\n/g," ");h.length>1&&h.startsWith(" ")&&h.endsWith(" ")&&h.trim()&&(h=h.slice(1,-1)),c({kind:"code",text:h}),u=x+g;continue}let v=f==="!"&&m==="["&&e[u+2]==="[";if(!o&&(f==="["&&m==="["||v)){let g=u+(v?3:2),x=i("]]",g,()=>e.indexOf("]]",g)),h=x<0?"":e.slice(g,x);if(h.trim()&&!h.includes(`
`)){let y=h.indexOf("|"),C=(y<0?h:h.slice(0,y)).trim(),k=y<0?"":h.slice(y+1).trim(),w=(C.split("#")[0]??"").trim().split(/\s+/)[0]??"";c({kind:"entry",id:s_.test(w)?w:"",label:k||C}),u=x+2;continue}}let b=f==="!"&&m==="[";if(!o&&(f==="["||b)){let g=u+(b?2:1),x=l(g-1),h=x<0?void 0:f_(e,x+1);if(h){let y=e.slice(g,x),C=Ki(h.href),k=b?[{kind:"text",text:y||h.href}]:jr(y,!0,r+1);C?c({kind:"link",href:C,children:k}):(p(),t.push(...k)),u=h.end;continue}}if(!o&&f==="<"){_m.lastIndex=u;let g=_m.exec(e),x=g?.[1]??"",h=g?Ki(x):void 0;if(g&&h){c({kind:"link",href:h,children:[{kind:"text",text:x}]}),u+=g[0].length;continue}}if(!o&&f==="h"&&!Qi.test(e[u-1]??"")){hm.lastIndex=u;let g=hm.exec(e);if(g){let x=g[0].replace(/[.,:;!?'"*_~]+$/,"");for(;x.endsWith(")")&&(x.match(/\(/g)??[]).length<(x.match(/\)/g)??[]).length;)x=x.slice(0,-1);let h=Ki(x);if(h){c({kind:"link",href:h,children:[{kind:"text",text:x}]}),u+=x.length;continue}}}if(f==="~"&&m==="~"||f==="*"||f==="_"){let g=m===f,x=g?f+f:f,h=e[u+x.length]??" ",C=!/\s/.test(h)&&!(f==="_"&&Qi.test(e[u-1]??""))&&!(!g&&h===f)?i(x,u+x.length,()=>u_(e,u+x.length,x)):-1;if(C>u+x.length){c({kind:f==="~"?"del":g?"strong":"em",children:jr(e.slice(u+x.length,C),o,r+1)}),u=C+x.length;continue}d+=x,u+=x.length;continue}d+=f,u++}return p(),t}var Xi={text:"",blocks:[]};function g_(e){return e!==Xi.text&&(Xi={text:e,blocks:Sm(e)}),Xi.blocks}function Fo(e,o){return e.map((r,t)=>{switch(r.kind){case"text":return r.text;case"code":return a`<code key=${t}>${r.text}</code>`;case"strong":return a`<strong key=${t}>${Fo(r.children,o)}</strong>`;case"em":return a`<em key=${t}>${Fo(r.children,o)}</em>`;case"del":return a`<del key=${t}>${Fo(r.children,o)}</del>`;case"break":return a`<br key=${t} />`;case"link":return a`<a key=${t} class="underline" href=${r.href} target="_blank" rel="noopener noreferrer">${Fo(r.children,o)}</a>`;case"entry":return r.id?!o.exists||o.exists.has(r.id)?a`<a key=${t} class="underline" href=${Ve} onClick=${Ye(`/entradas/${r.id}`)}>${r.label}</a>`:a`<span key=${t} class="text-error underline [cursor:help] [text-decoration-style:wavy]" title=${`No hay una entrada ${r.id}`}>${r.label}<span class="sr-only"> (enlace roto)</span></span>`:r.label;default:return null}})}function b_(e,o){let r=e.filter(t=>t.kind==="paragraph").length;return e.map((t,n)=>t.kind==="paragraph"&&r===1?Fo(t.children,o):Ji(t,n,o))}var Tm=e=>e?{left:"group-[&]/markdown-table:text-left",center:"group-[&]/markdown-table:text-center",right:"group-[&]/markdown-table:text-right"}[e]:void 0;function Ji(e,o,r){switch(e.kind){case"heading":{let t=`h${Math.min(6,e.level+1)}`;return a`<${t} key=${o} class="group-[&]/markdown:mt-2 group-[&]/markdown:first:mt-0 group-[&]/markdown:text-destacado group-[&]/markdown:font-semibold">${Fo(e.children,r)}<//>`}case"paragraph":return a`<p key=${o}>${Fo(e.children,r)}</p>`;case"code":return a`<pre key=${o} class="px-3.5 py-2.5 overflow-x-auto rounded-lg bg-hundido [&_code]:p-0 [&_code]:bg-transparent [&_code]:text-nota [&_code]:whitespace-pre"><code>${e.text}</code></pre>`;case"view":{let t=r.viewLink(e.name),n=e.name||"sin nombre";return a`<p key=${o} class="px-3.5 py-2.5 rounded-lg bg-accion-tenue">
        ${t?a`Vista de Obsidian «${n}»: <a class="underline" href=${Ve} onClick=${Ye(t)}>ver la lista en el panel</a>`:`Vista de Obsidian «${n}», que el panel no reproduce: «Ver el texto original» muestra cómo está escrita.`}
      </p>`}case"quote":return a`<blockquote key=${o} class="grid gap-2 pl-3.5 border-l-2 border-linea text-suave [:where(&>*)]:m-0">${e.children.map((t,n)=>Ji(t,n,r))}</blockquote>`;case"list":{let t=e.items.map((n,i)=>a`<li key=${i}>${b_(n,r)}</li>`);return e.ordered?a`<ol key=${o} start=${e.start}>${t}</ol>`:a`<ul key=${o}>${t}</ul>`}case"table":return a`<div key=${o} class="group/markdown-table overflow-x-auto border rounded-lg border-linea">
        <table class="group/table w-full border-collapse [&_td]:h-11 [&_th]:px-2.5 [&_th]:first:pl-3.5 [&_th]:last:pr-3.5 [&_td]:px-2.5 [&_td]:first:pl-3.5 [&_td]:last:pr-3.5 [&_th]:py-2 [&_td]:py-1.5 [&_th]:border-b [&_th]:border-linea [&_td]:border-b [&_td]:border-linea [&_tbody_tr:last-child_td]:border-b-0 [&_th]:bg-hundido [&_tbody_tr]:hover:bg-accion-tenue/55 [&_th]:text-left [&_td]:text-left [&_th]:text-nota [&_th]:font-semibold [&_th]:whitespace-nowrap [&_th]:text-suave [&_th]:align-middle [&_td]:align-middle [&_tbody_tr]:transition-colors">
          <thead>
            <tr>${e.head.map((t,n)=>a`<th key=${n} class=${Tm(e.align[n]??"")}>${Fo(t,r)}</th>`)}</tr>
          </thead>
          <tbody>
            ${e.rows.map((t,n)=>a`<tr key=${n}>${t.map((i,s)=>a`<td key=${s} class=${Tm(e.align[s]??"")}>${Fo(i,r)}</td>`)}</tr>`)}
          </tbody>
        </table>
      </div>`;case"rule":return a`<hr key=${o} />`}}function hr({text:e,known:o,viewLink:r=()=>{}}){let t={exists:o?new Set(o):void 0,viewLink:r};return a`<div class="group/markdown grid gap-2.5 wrap-anywhere text-lectura [max-width:72ch] [&_ul]:grid [&_ul]:gap-1 [&_ol]:grid [&_ol]:gap-1 [&_hr]:w-full [:where(&>*)]:m-0 [&_ul]:pl-5 [&_ol]:pl-5 [&_code]:px-1 [&_ul]:list-disc [&_ol]:list-decimal [&_code]:[border-radius:0.25rem] [&_hr]:border-0 [&_hr]:border-t [&_hr]:border-linea [&_code]:bg-hundido">${g_(e).map((n,i)=>Ji(n,i,t))}</div>`}function cn({body:e,title:o,truncated:r,raw:t,onRaw:n,known:i,viewLink:s}){let l=o===void 0?{text:e,empty:[]}:vm(e,o);return a`${r?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">La nota supera el millón de caracteres: aquí se ve el comienzo, y no se edita desde el panel.</p>`:null}
    <div class="flex justify-end"><${Ne} id="entrada-original" checked=${t} onChange=${n} label="Ver el texto original" /></div>
    ${t?a`<pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${e}</pre>`:a`${hr({text:l.text,known:i,viewLink:s})}${l.empty.length?a`<p class="mt-4 pt-2.5 border-dashed border-t border-linea text-nota text-suave [max-width:72ch]">Sin completar: ${l.empty.join(", ")}.</p>`:null}`}`}function Am({id:e,title:o,ids:r,empty:t}){return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby=${e}>
    <${P} level=${3} id=${e}>${o} (${r.length})<//>
    ${r.length?a`<ul class="grid gap-1 p-0 list-none">${r.map(n=>a`<li key=${n}><${Be} id=${n} /></li>`)}</ul>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${t}</p>`}
  </section>`}function un({outgoing:e,incoming:o}){return a`<div class="group/grid grid items-start gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(19rem,_100%),_1fr))]">
    <${Am} id="enlaces-salientes" title="Enlaza a" ids=${e} empty="No enlaza a otras entradas." />
    <${Am} id="enlaces-entrantes" title="La enlazan" ids=${o} empty="Ninguna entrada la enlaza." />
  </div>`}function Rm(e){return e.length?e.join(", "):"nada"}function Lm({conflict:e,busy:o,onApply:r,onDiscard:t}){let{other:n,clashes:i}=e;return a`<section class="group/banner-warn p-4 px-3.5 py-2.5 border border-linea/70 rounded-lg bg-aviso-tenue shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="conflicto-titulo" role="alert">
    <h2 id="conflicto-titulo" class="mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0">Alguien la modificó mientras usted la editaba</h2>
    <p>Lo que usted escribió sigue en el formulario. El otro cambio tocó los campos ${Rm(n.fields.map(Xe))} y las secciones ${Rm(n.sections)}.</p>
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
  </section>`}function $_(e){return e===0?"ninguna":e===1?"1 entrada":`${e} entradas`}var v_=[{key:"opcion",label:"Opción",render:e=>a`<${Ke} to=${`/entradas/${e.id}`} title=${e.titulo} id=${e.id} />`},{key:"estado",label:"Estado",nowrap:!0,render:e=>a`<${ko} value=${e.estado} />`},{key:"verificacion",label:"Verificación",nowrap:!0,render:e=>a`<${$o} value=${e.verificacion??void 0} />`},{key:"nombrada_por",label:"La nombran",nowrap:!0,render:e=>$_(e.nombrada_por)}];function Pm({options:e}){return a`<${de}
    caption="Opciones del módulo"
    columns=${v_}
    rows=${e}
    rowKey=${o=>o.id}
    empty="Este módulo todavía no tiene opciones."
  />`}function mn({commits:e,shown:o,onShowDiff:r,onRestore:t}){let n=[{key:"date",label:"Fecha",nowrap:!0,render:({commit:i})=>ee(i.date)},{key:"author",label:"Autor",nowrap:!0,render:({commit:i})=>i.author},{key:"operation",label:"Operación",nowrap:!0,render:({commit:i})=>i.operation?a`<code>${i.operation}</code>`:"—"},{key:"subject",label:"Descripción",render:({commit:i})=>i.subject},{key:"sha",label:"Commit",nowrap:!0,render:({commit:i})=>a`<code>${ue(i.sha)}</code>`}];return(r||t)&&n.push({key:"actions",label:"Acciones",nowrap:!0,render:({commit:i,index:s})=>a`<span class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        ${r&&s<e.length-1?a`<${_} variant=${o===i.sha?"primary":"secondary"} onClick=${()=>r(s)}>Ver cambios<//>`:null}
        ${t&&s>0?a`<${_} variant="secondary" onClick=${()=>t(i)}>Volver a esta versión<//>`:null}
      </span>`}),a`<${de}
    caption="Historial de cambios"
    columns=${n}
    rows=${e.map((i,s)=>({commit:i,index:s}))}
    rowKey=${i=>i.commit.sha}
    empty="No hay commits para esta nota."
  />`}function Dm({ids:e}){return e.length?a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
    <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">${e.length===1?"Esta entrada tiene una propuesta pendiente":`Esta entrada tiene ${e.length} propuestas pendientes`}</p>
    <p class="mt-0.5 text-nota">
      ${e.map((o,r)=>a`${r?", ":""}<${W} key=${o} to=${`/propuestas/${o}`}>${o}<//>`)}. Al aprobarse, se aplica sobre la
      versión de ese momento.
    </p>
  </div>`:null}function fn({rows:e,caption:o}){let r=e.some(t=>t.before!==void 0);return a`<div class="relative overflow-x-auto border rounded-xl border-linea/70 [background:linear-gradient(to_right,_var(--superficie)_30%,_transparent)_left_/_2.5rem_100%_no-repeat_local,_linear-gradient(to_left,_var(--superficie)_30%,_transparent)_right_/_2.5rem_100%_no-repeat_local,_radial-gradient(farthest-side_at_0_50%,_var(--tinta),_transparent)_left_/_0.7rem_100%_no-repeat_scroll,_radial-gradient(farthest-side_at_100%_50%,_var(--tinta),_transparent)_right_/_0.7rem_100%_no-repeat_scroll,_var(--superficie)] shadow-suave group-[&]/listing:border-0 group-[&]/listing:border-t group-[&]/listing:rounded-none group-[&]/listing:border-linea supports-[color:color-mix(in_lab,_red,_red)]:[background:linear-gradient(to_right,_var(--superficie)_30%,_transparent)_left_/_2.5rem_100%_no-repeat_local,_linear-gradient(to_left,_var(--superficie)_30%,_transparent)_right_/_2.5rem_100%_no-repeat_local,_radial-gradient(farthest-side_at_0_50%,_color-mix(in_srgb,_var(--tinta)_20%,_transparent),_transparent)_left_/_0.7rem_100%_no-repeat_scroll,_radial-gradient(farthest-side_at_100%_50%,_color-mix(in_srgb,_var(--tinta)_20%,_transparent),_transparent)_right_/_0.7rem_100%_no-repeat_scroll,_var(--superficie)] group-[&]/listing:shadow-none group-[[aria-busy=true]]/results:[cursor:progress] group-[[aria-busy=true]]/results:opacity-60">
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
  </div>`}function Im({id:e,query:o,results:r,selected:t,exclude:n,busy:i,invalid:s=!1,describedBy:l,onQuery:d,onSearch:p,onPick:c}){return a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    ${Dr({id:e,query:o,results:r,exclude:[n,t].filter(Boolean),busy:i,invalid:s,describedBy:l,notFound:"La búsqueda no encontró entradas vigentes que puedan reemplazarla.",onQuery:d,onSearch:p,onPick:c})}
    ${t?a`<p>
            La reemplaza: <${Be} id=${t} />
            <${_} variant="ghost" size="sm" onClick=${()=>c("")}>Quitar<//>
          </p>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Ninguna entrada la reemplaza todavía: búsquela por su título o su ID, o déjelo así.</p>`}
  </div>`}var h_=["tipo","nuevo_titulo","destino_modulo","contenido_propuesto","operaciones","reemplazada_por","restringida","motivo"],Ze=e=>`propuesta-${e.replaceAll("_","-")}`,__={query:"",results:void 0,busy:!1,onQuery:()=>{},onSearch:()=>{}};function Bm({kinds:e,initial:o,target:r,state:t,incoming:n,modules:i,replacement:s=__,draftKey:l,busy:d,error:p,serverFields:c={},onSubmit:u,onCancel:f}){let[m,v]=Te(`${l}:valores`,o),b={...o,...m},[g,x]=$({}),h=we();oo(JSON.stringify(b)!==JSON.stringify(o),br);let y=(T,G)=>{v(A=>({...A,[T]:G,...T==="tipo"&&G==="reemplazar_cuerpo"&&!A.contenido_propuesto?{contenido_propuesto:r.body}:{}})),x(A=>A[T]?{...A,[T]:void 0}:A)},C=T=>{if(T.preventDefault(),d)return;let G=mm(b,r);x(G);let A=h_.find(S=>G[S]);A?h(Ze(A)):u(b)},k=T=>g[T]??c[T],w=(T,G=!1)=>[G?`${Ze(T)}-hint`:"",k(T)?`${Ze(T)}-error`:""].filter(Boolean).join(" ")||void 0,K=[{value:"",label:i?"Elija un módulo":"Cargando los módulos…"},...(i??[]).filter(T=>T.id!==r.module).map(T=>({value:T.id,label:`${T.codigo_modulo??T.id} · ${T.titulo}`}))],I=null;b.tipo==="renombrar"?I=a`<${E} id=${Ze("nuevo_titulo")} label="Nuevo título" hint="El archivo conserva su nombre; el título actual queda como alias." error=${k("nuevo_titulo")}>
      <${O}
        id=${Ze("nuevo_titulo")}
        value=${b.nuevo_titulo}
        onInput=${T=>y("nuevo_titulo",T)}
        maxLength=${an}
        autocomplete="off"
        invalid=${!!k("nuevo_titulo")}
        describedBy=${w("nuevo_titulo",!0)}
      />
    <//>`:b.tipo==="mover"?I=a`<${E} id=${Ze("destino_modulo")} label="Módulo de destino" hint="Un módulo del mismo proyecto." error=${k("destino_modulo")}>
      <${z}
        id=${Ze("destino_modulo")}
        value=${b.destino_modulo}
        onChange=${T=>y("destino_modulo",T)}
        options=${K}
        invalid=${!!k("destino_modulo")}
        describedBy=${w("destino_modulo",!0)}
      />
    <//>`:b.tipo==="archivar"?I=a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">
      Estado actual: ${me("estado",t)}. Al aprobarla queda archivada: sale de las búsquedas y las listas, y sigue en el vault y en el panel.
    </p>`:b.tipo==="eliminar"?I=a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">Al aprobarla, la entrada se borra del vault; si es un documento, también su archivo. El historial de git conserva los dos.</p>
      ${n.length?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">
                ${n.length===1?"Una entrada enlaza":`${n.length} entradas enlazan`} a esta: al eliminarla, sus enlaces quedan rotos. Archivarla la retira sin
                romperlos.
              </p>
              <p><span class="flex flex-wrap gap-x-2 gap-y-1">${n.map(T=>a`<span key=${T}><${Be} id=${T} /></span>`)}</span></p>`:null}`:b.tipo==="reemplazar_cuerpo"?I=a`<${E}
      id=${Ze("contenido_propuesto")}
      label="Contenido propuesto"
      hint="La nota entera en Markdown, con su título: al aprobarla reemplaza el contenido actual."
      error=${k("contenido_propuesto")}
    >
      <${ie}
        id=${Ze("contenido_propuesto")}
        value=${b.contenido_propuesto}
        onInput=${T=>y("contenido_propuesto",T)}
        rows=${14}
        code
        invalid=${!!k("contenido_propuesto")}
        describedBy=${w("contenido_propuesto",!0)}
      />
    <//>`:b.tipo==="cambiar_campos"?I=a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" id=${Ze("operaciones")} tabindex="-1">
      ${b.operaciones.length?a`<${fn} rows=${sn(b.operaciones,r.frontmatter)} caption="Cambios de campos propuestos" />`:null}
      ${k("operaciones")?a`<p class="text-nota font-medium text-error animate-cae" id=${`${Ze("operaciones")}-error`}>${k("operaciones")}</p>`:null}
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Al aprobarla se aplican estos cambios sobre la versión de la entrada de ese momento.</p>
    </div>`:b.tipo==="retirar"?I=a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">
        Al aprobarla, la entrada pasa a obsoleta: sale de las búsquedas y de las listas, y quien la pida por su ID lee cuál la reemplaza. Sigue en el
        vault y en el historial, y una propuesta de reactivar la devuelve.
      </p>
      <${E}
        id=${Ze("reemplazada_por")}
        label="Entrada que la reemplaza (opcional)"
        hint="Al aprobarla, esa entrada la nombra en «Reemplaza a»."
        error=${k("reemplazada_por")}
      >
        <${Im}
          id=${Ze("reemplazada_por")}
          query=${s.query}
          results=${s.results}
          selected=${b.reemplazada_por}
          exclude=${r.id}
          busy=${s.busy}
          invalid=${!!k("reemplazada_por")}
          describedBy=${w("reemplazada_por",!0)}
          onQuery=${s.onQuery}
          onSearch=${s.onSearch}
          onPick=${T=>y("reemplazada_por",T)}
        />
      <//>`:b.tipo==="reactivar"?I=a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">
      Estado actual: ${me("estado",t)}. Al aprobarla vuelve a vigente: aparece otra vez en las búsquedas y las listas, y la entrada que la
      reemplazaba deja de nombrarla.
    </p>`:b.tipo==="marcar_restringida"&&(I=a`<fieldset class="min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" aria-describedby=${w("restringida")}>
      <legend>Confidencialidad y cumplimiento</legend>
      <${Ne}
        id=${Ze("restringida")}
        checked=${b.restringida}
        onChange=${T=>y("restringida",T)}
        label="Restringida: sus lecturas quedan en la auditoría y cada cambio necesita una propuesta"
      />
      <div class="grid gap-1 pl-5">
        ${vr.map(T=>a`<${Ne}
            key=${T.name}
            id=${`propuesta-cumplimiento-${T.name}`}
            checked=${b.cumplimiento.includes(T.name)}
            onChange=${G=>y("cumplimiento",G?[...b.cumplimiento,T.name]:b.cumplimiento.filter(A=>A!==T.name))}
            label=${T.label}
          />`)}
      </div>
      ${k("restringida")?a`<p class="text-nota font-medium text-error animate-cae" id=${`${Ze("restringida")}-error`}>${k("restringida")}</p>`:null}
    </fieldset>`);let q=e.filter(T=>T!=="cambiar_campos"||b.operaciones.length>0||b.tipo==="cambiar_campos");return a`<form class=${b.tipo==="reemplazar_cuerpo"?"grid gap-4 max-w-none p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]":"grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]"} onSubmit=${C} noValidate>
    ${p?a`<${R} ...${p} />`:null}
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">La entrada no cambia hasta que otro revisor o administrador apruebe la propuesta; al aprobarla, el cambio se aplica solo.</p>
    <${E} id=${Ze("tipo")} label="Tipo de cambio" error=${k("tipo")}>
      <${z}
        id=${Ze("tipo")}
        value=${b.tipo}
        onChange=${T=>y("tipo",T)}
        options=${[...b.tipo?[]:[{value:"",label:"Elija el cambio"}],...q.map(T=>({value:T,label:rr(T)}))]}
        invalid=${!!k("tipo")}
        describedBy=${w("tipo")}
      />
    <//>
    ${I}
    <${E} id=${Ze("motivo")} label="Motivo" hint="Lo lee quien revisa la propuesta, y queda en ella." error=${k("motivo")}>
      <${ie}
        id=${Ze("motivo")}
        value=${b.motivo}
        onInput=${T=>y("motivo",T)}
        rows=${3}
        maxLength=${or}
        invalid=${!!k("motivo")}
        describedBy=${w("motivo",!0)}
      />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${d}>Enviar la propuesta<//>
      <${_} variant="secondary" disabled=${d} onClick=${f}>Cancelar<//>
    </div>
  </form>`}function qm({sections:e,draftKey:o,busy:r,error:t,onSubmit:n,onCancel:i}){let[s,l]=Te(`${o}:elegida`,e[0]?.title??""),[d,p]=Te(`${o}:textos`,Object.fromEntries(e.map(h=>[h.title,h.content]))),[c,u]=Te(`${o}:motivo`,""),[f,m]=$({}),v=we(),b=e.filter(h=>d[h.title]!==h.content);oo(b.length>0,br);let g=h=>{if(h.preventDefault(),r)return;let y=b.find(k=>(d[k.title]??"").length>2e5),C={};if(y&&(C.contenido=`«${y.title}» supera ${2e5.toLocaleString("es")} caracteres.`),c.trim().length>mo&&(C.motivo=`Escriba hasta ${mo} caracteres.`),m(C),y){l(y.title),v("seccion-contenido");return}if(C.motivo){v("seccion-motivo");return}n({operaciones:gd(e,d),motivo:c.trim()})},x=e.map(h=>({value:h.title,label:`${"— ".repeat(Math.max(0,h.level-2))}${h.title}${b.includes(h)?" (modificada)":""}`}));return a`<form class="grid gap-4 max-w-none p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${g} noValidate>
    ${t?a`<${R} ...${t} />`:null}
    <${E} id="seccion-nombre" label="Sección" hint="Se guardan todas las secciones modificadas.">
      <${z} id="seccion-nombre" value=${s} onChange=${l} options=${x} describedBy="seccion-nombre-hint" />
    <//>
    <div class="grid gap-3 @min-[52rem]:grid-cols-2" data-editor>
    <${E}
      id="seccion-contenido"
      label=${`Contenido de «${s}»`}
      hint="En Markdown. Las subsecciones no aparecen aquí y no cambian."
      error=${f.contenido}
    >
      <${ie}
        key=${s}
        id="seccion-contenido"
        value=${d[s]??""}
        onInput=${h=>{p(y=>({...y,[s]:h})),m(y=>({...y,contenido:void 0}))}}
        rows=${14}
        code
        invalid=${!!f.contenido}
        describedBy=${["seccion-contenido-hint",f.contenido?"seccion-contenido-error":""].filter(Boolean).join(" ")}
      />
    <//>
    <section class="grid content-start gap-2.5 max-h-128 p-3.5 overflow-y-auto border rounded-lg border-linea bg-superficie" aria-labelledby="seccion-vista-previa">
      <p class="text-nota font-semibold text-suave" id="seccion-vista-previa">Vista previa</p>
      ${hr({text:d[s]??""})}
    </section>
    </div>
    <${E} id="seccion-motivo" label="Motivo (opcional)" hint="Queda en el historial, con el cambio." error=${f.motivo}>
      <${O}
        id="seccion-motivo"
        value=${c}
        onInput=${h=>{u(h),m(y=>({...y,motivo:void 0}))}}
        maxLength=${mo}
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
  </section>`}var y_=new Set(["actualizado","actualizado_por"]);function Zi(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").trim().toLowerCase()}function es(e){return new Map(pr(e.body).map(o=>[Zi(o.title),o]))}function Mm(e){return e==null||e===""?"(sin valor)":Array.isArray(e)?e.map(String).join(`
`):String(e)}function x_(e,o){let t=[...new Set([...Object.keys(e.frontmatter),...Object.keys(o.frontmatter)])].filter(l=>!y_.has(l)&&JSON.stringify(e.frontmatter[l])!==JSON.stringify(o.frontmatter[l])),n=es(e),i=es(o),s=[...new Set([...n.keys(),...i.keys()])].filter(l=>n.get(l)?.content!==i.get(l)?.content).map(l=>i.get(l)?.title??n.get(l)?.title??l);return{fields:t,sections:s}}function Nm(e,o,r){let t=x_(e,o),n=new Set(t.sections.map(Zi)),i=es(o),s=[];for(let l of r)if(l.op==="replace_section"){let d=Zi(l.seccion);n.has(d)&&s.push({part:`seccion:${d}`,label:l.seccion,mine:l.contenido,theirs:i.get(d)?.content??"(sin valor)"})}else if(t.fields.includes(l.campo)&&!s.some(d=>d.part===`campo:${l.campo}`)){let d=l.op==="set_field"?Mm(l.valor):`agregar ${l.destino_id}`;s.push({part:`campo:${l.campo}`,label:Xe(l.campo),mine:d,theirs:Mm(o.frontmatter[l.campo])})}return{other:t,clashes:s}}var[w_,k_,E_]=Ja.map(e=>e.value),gn={verificacion:"pendiente"},S_=new Map([["Opciones",{tipo:"opcion"}],["Documentos",{tipo:"documento"}],["Cambios",{tipo:w_}],["Módulos",{tipo:"modulo"}],["Decisiones",{tipo:"decision"}],["Conocimiento por verificar",{...gn,tipo:k_}],["Catálogo por aceptar",{...gn,tipo:E_}],["Pendientes de verificación",gn],["Pendientes",gn]]);function jm(e,o){let r=S_.get(e.trim());if(!r||!o.project)return;let t=o.type==="modulo"?{proyecto:o.project,modulo:o.id}:{proyecto:o.project};return`/entradas?${new URLSearchParams({...t,...r})}`}function bn(e,o){let r=D(e?`${e}?limit=${o}`:null),t=`${e}@${r.data?.commits[0]?.sha??""}`,[n,i]=$({key:"",commits:[],next:void 0}),s=n.key===t?n:{key:t,commits:[],next:r.data?.next_cursor},l=ae(async()=>{if(!e||!s.next)return;let d=await M.get(`${e}?limit=${o}&cursor=${s.next}`);i({key:t,commits:[...s.commits,...d.commits],next:d.next_cursor})});return{data:r.data?{...r.data,commits:[...r.data.commits,...s.commits]}:r.data,loading:r.loading,error:r.error,reload:r.reload,hasMore:!!s.next,busy:l.busy,more:l.run}}var C_={util:"Útil",incorrecta:"Incorrecta",desactualizada:"Desactualizada"};function Fm({reads:e,lastRead:o,reports:r=[]}){return e===void 0?null:a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="entrada-uso">
    <h2 id="entrada-uso" class="mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0">Uso</h2>
    <p>${e?`Leída ${X(e,"vez","veces")}; la última, el ${Oe(o)}.`:"Nadie la leyó todavía por MCP ni por el panel."}</p>
    ${r.length?a`<ul class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            ${r.map(t=>a`<li>
                <${Z} tone=${t.resultado==="util"?"ok":t.atendido?"neutral":"warn"} dot=${!0}>${C_[t.resultado]}<//>
                ${" "}${t.por}, el ${Oe(t.en)}${t.nota?`: ${t.nota}`:""}
                ${t.atendido?a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota"> (atendido por ${t.atendido.por})</span>`:null}
              </li>`)}
          </ul>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Sin reportes de quienes la usaron.</p>`}
  </section>`}var T_={comprobada:{tone:"ok",label:"Commits en la rama"},"no-encontrada":{tone:"danger",label:"Commits que no están en la rama"},"sin-acceso":{tone:"warn",label:"Sin acceso al repositorio"},"sin-comprobar":{tone:"neutral",label:"Sin comprobar todavía"}};function os(e){if(!e)return null;let o=T_[e.estado]??{tone:"neutral",label:"Sin comprobar todavía"};return a`<${Z} tone=${o.tone} dot=${!0}>${o.label}<//>`}function zm({evidence:e,busy:o=!1,failure:r=null,onCheck:t}){return e?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="entrada-evidencia">
    <h2 id="entrada-evidencia" class="mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0">Evidencia</h2>
    <p>${os(e)}${e.comprobada_en?` Comprobada el ${Oe(e.comprobada_en)}.`:""}</p>
    ${e.faltan?.length?a`<p>No están en la rama: ${e.faltan.map(n=>a`<code>${n}</code> `)}</p>`:null}
    ${e.motivo?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.motivo}</p>`:null}
    ${e.estado==="no-encontrada"?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Así no se verifica: devuélvala a su autor para que corrija la rama o los commits.</p>`:null}
    ${r?a`<${R} ...${r} />`:null}
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} variant="secondary" busy=${o} onClick=${t}>Comprobar ahora<//></div>
  </section>`:null}var rs=["fix","funcionalidad","decision","conocimiento","opcion-nueva","arquitectura"],A_=["proyecto","modulo","opcion","documento"],R_=[...rs,...A_],ts=[7,14,30],xt=50,as=[{value:"no-encontrada",label:"Commits fuera de su rama"}],ns=[{value:"",label:"La creación"},{value:"resolucion",label:"La resolución"}],$n={proyecto:"",modulo:"",autor:"",tipo:"",estado:"",espera:"",evidencia:"",espera_desde:""};function Vm(e,o){let r=new URLSearchParams({clase:"conocimiento",limit:String(xt)});return o&&r.set("cursor",String(o)),e.proyecto&&r.set("project",e.proyecto),e.modulo&&r.set("modulo",e.modulo),e.autor&&r.set("autor",e.autor),e.tipo&&r.set("tipo",e.tipo),e.estado&&r.set("estado",e.estado),e.espera&&r.set("espera_min",e.espera),e.evidencia&&r.set("evidencia",e.evidencia),e.espera_desde&&r.set("espera_desde",e.espera_desde),`/verification/queue?${r}`}function Hm(e){return e?`/verification/groups?${new URLSearchParams({project:e})}`:"/verification/groups"}function Gm(e,o){return e.muestra.every(r=>o.includes(r.id))}function Km(e,o){return{grupo:e.grupo,vistas:e.muestra.map(r=>r.id).filter(r=>o.includes(r))}}function vn(e){return[e.proyecto,e.modulo].filter(Boolean).join(" / ")||"Sin proyecto"}var is=[{value:"verificado",label:"Verificada: qué se comprobó"},{value:"devuelta",label:"Devuelta al autor: qué está mal o qué falta"},{value:"no-verificable",label:"No verificable: por qué no se puede comprobar"}],Um=20;function Qm(e,o){if(!is.some(r=>r.value===e))return"Elija el veredicto.";if(o.trim().length<Um)return`La nota dice qué se comprobó: ${Um} caracteres o más.`}function Wm(e,o,r){return{expected_version:e.version,operaciones:[{op:"set_verdict",veredicto:o,nota:r.trim()}]}}function Ym(e,o,r=!1){return le(o,"revisor")&&R_.includes(String(e.tipo))&&(e.verificacion==="pendiente"||r)}var wt=50;function Xm(e,o){let r=new URLSearchParams({limit:String(wt)});return o&&r.set("cursor",String(o)),e&&r.set("project",e),`/verification/review?${r}`}function Jm(e){if(e.revisar_en)return e.revision_vencida?{due:!0,text:`Le toca revisarse de nuevo desde el ${fe(e.revisar_en)}: si sigue vigente, verifíquela otra vez con lo que comprobó; si no, devuélvala o proponga retirarla.`}:{due:!1,text:`Se revisa de nuevo el ${fe(e.revisar_en)}.`}}var L_=4;function Zm(e,o){let r=o.at(-1)?.curacion.veredictos??0,t=o.slice(0,-1).slice(-L_),n=t.length?t.reduce((s,l)=>s+l.curacion.veredictos,0)/t.length:0,i=[`${X(e,"entrada","entradas")} por verificar`,`${X(r,"veredicto","veredictos")} esta semana`];if(e>0&&n>0){let s=Math.ceil(e/n);i.push(s===1?"a este ritmo, alrededor de 1 semana":`a este ritmo, unas ${s} semanas`)}else e>0&&i.push("sin veredictos en las últimas semanas, no hay un plazo que estimar");return i.join(" · ")}function ef({choice:e,note:o,busy:r=!1,error:t,onChoice:n,onNote:i,onSubmit:s}){let l=Qm(e,o);return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="entrada-veredicto">
    <${P} level=${2} id="entrada-veredicto">Verificación<//>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Esta entrada espera el veredicto de un revisor. Diga qué comprobó: la nota queda en la entrada y en su historial.</p>
    <${E} id="veredicto-elegido" label="Veredicto">
      <${z} id="veredicto-elegido" value=${e} onChange=${n} options=${[{value:"",label:"Elija uno"},...is]} />
    <//>
    <${E} id="veredicto-nota" label="Nota" hint="Qué comprobó, qué está mal o falta, o por qué no se puede comprobar: 20 caracteres o más." error=${t}>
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
  </section>`}function of({editable:e,editsSections:o,proposes:r,proposesFields:t,retires:n,admin:i}){let s=e?o?"secciones":"campos":void 0,l=[];r&&l.push("proponer"),t&&l.push("proponer-campos"),e&&s!=="campos"&&l.push("campos");let d=["validar"];return i&&d.push("auditoria"),n&&d.push("retirar"),s?{main:s,beside:l,more:d}:{beside:l,more:d}}var P_=30,ss=[{key:"contenido",label:"Contenido"},{key:"ficha",label:"Ficha"},{key:"enlaces",label:"Enlaces"},{key:"historial",label:"Historial"}],D_=[...ss.slice(0,3),{key:"opciones",label:"Opciones"},...ss.slice(3)],I_={campos:"fields",secciones:"sections"};function rf(e,o){return e instanceof ce?e.code==="VERSION_CONFLICT"?{...o,error:{...o.error,detail:"Alguien la modificó mientras usted la editaba. Lo que escribió sigue aquí: arriba se ve qué cambió y qué puede hacer."}}:e.code==="SENSITIVE_CHANGE"?{...o,error:{...o.error,detail:"Necesita una propuesta que apruebe otro revisor o administrador."}}:o:o}function B_(e){return e.flatMap(({key:o,value:r})=>{let t=o.split("#")[1]??o;return r&&typeof r=="object"&&!Array.isArray(r)?Object.entries(r).map(([n,i])=>`${t} · ${n}: ${Array.isArray(i)?i.join(", "):String(i)}`):[`${t}: ${String(r)}`]}).join(`
`)}function q_(e,o){let{tipo:r,usuario:t,codigo:n}=e.frontmatter;if(r==="propuesta")return{to:`/propuestas/${e.id}`,label:"Revisar la propuesta"};if(r==="documento")return{to:`/documentos/${e.id}`,label:"Abrir el documento"};if(r==="proyecto"&&typeof n=="string")return{to:`/proyectos/${n}`,label:"Abrir el proyecto"};if(o&&r==="usuario"&&typeof t=="string")return{to:`/usuarios/${t}`,label:"Abrir el usuario"}}function tf(e){return{id:e.id,version:e.version,title:String(e.frontmatter.titulo??""),module:po(e.frontmatter.modulo),body:e.body,frontmatter:e.frontmatter}}function O_(e){return e?e.due?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">${e.text}</p>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.text}</p>`:null}function af({params:e}){let o=e.id??"",r=Ue.test(o),t=`/entries/${o}`,n=ye(),i=le(n?.user.role??"","admin"),s=D(r?t:null),[l,d]=Te(`entrada:${o}:modo`,I_[e.editar??""]??"view"),[p,c]=$("contenido"),[u,f]=$(!1),m=bn(r&&p==="historial"?`${t}/history`:null,P_),[v,b]=$(null),[g,x]=$(null),[h,y]=$(null),[C,k]=$(!1),[w,K]=$(""),[I,q]=$(""),T=ae(async()=>{let re=w.trim();if(re.length<10||re.length>1e3){q("Escriba la pregunta, de 10 a 1000 caracteres.");return}let he=await M.post(`/entries/${o}/pregunta`,{texto:re});V({kind:"ok",title:"Pregunta enviada",detail:`${he.para} la ve en sus avisos.`}),k(!1),K("")}),[G,A]=$(""),[S,N]=$(""),[F,oe]=$(null),[ge,j]=$(null),[Q,se]=$(!1),[_e,B]=$(0),[ne,Ae]=$(Mr("",{})),[Ee,be]=Te(`entrada:${o}:campos-propuesta`,!1),Ge=_t(),ho=_t(),_o=we(),L=s.data,te=D(r?`/proposals?${new URLSearchParams({estado:"pendiente",entrada:o,limit:"5"})}`:null),$e=L?pd(L.frontmatter):void 0,je=typeof L?.frontmatter.tipo=="string"?L.frontmatter.tipo:"",He=D(l==="propose"&&$e&&Qe.test($e)?`/projects/${$e}/modules`:null),To=L?.frontmatter.commits,nr=p==="ficha"&&Array.isArray(To)&&To.length>0&&!gi(L?.frontmatter??{},void 0)||l==="fields"&&je==="modulo",At=D(nr&&$e&&Qe.test($e)?`/projects/${$e}`:null),Rt=L?gi(L.frontmatter,At.data?.ficha.frontmatter.repositorios):void 0,yr=At.data?.ficha.frontmatter.repositorios,H=D(l==="fields"&&je==="proyecto"?"/config":null),pe=D(r&&p==="opciones"&&je==="modulo"&&$e&&Qe.test($e)?`/projects/${$e}/modules/${o}/options`:null),Fe=()=>{s.reload(),m.reload(),b(null),x(null)},ro=re=>{d(re),_o(eo)},no=()=>ro("view"),Mo=()=>{Ao.clear(),j(null),s.reload(),no()},Ao=xe(async re=>{if(L){if(oe(re),j(null),re.operaciones.length){let he=await Ps(L,re);V(he.sin_cambios?{kind:"ok",title:"No había cambios que guardar"}:{kind:"ok",title:"Cambios guardados",detail:`Commit ${ue(he.commit)}`}),Fe()}else V({kind:"ok",title:"No había cambios que guardar"});no()}},rf),Ps=async(re,he)=>{try{return await M.patch(t,{expected_version:re.version,operaciones:he.operaciones,...he.motivo?{motivo:he.motivo}:{}})}catch(fo){if(fo instanceof ce&&fo.code==="VERSION_CONFLICT"&&L){let Wr=await M.get(t);j({...Nm(L,Wr,he.operaciones),fresh:Wr,change:he})}throw fo}},Ds=ae(async()=>{if(!ge)return;let re=await Ps(ge.fresh,ge.change);V({kind:"ok",title:"Cambios guardados sobre la versión nueva",detail:`Commit ${ue(re.commit??"")}`}),j(null),Ao.clear(),Fe(),no()}),Gr=re=>{Ao.clear(),xr.clear(),be(!1),Ae(re),ro("propose")},Lt=e.retirar_a_favor_de??"",[Is,qb]=$(!1);Y(()=>{!L||Is||!Ue.test(Lt)||Lt===L.id||(qb(!0),Gr(um(L.frontmatter,Lt)))},[L,Lt,Is]);let Bs=()=>{xr.clear(),s.reload(),no()},qs=re=>{be(re),ro("fields")},Ob=re=>{if(L){if(!re.operaciones.length){V({kind:"ok",title:"No había cambios que proponer"});return}Gr(Gi("cambiar_campos",re,L.body,L.frontmatter))}},xr=xe(async re=>{if(!L)return;let he=lo(),fo=await M.post("/proposals",fm(re,tf(L)));V({kind:"ok",title:`Propuesta ${fo.id} creada`,detail:fo.aviso??"La aprueba o la rechaza otro revisor o administrador."}),yo(null),No(he,`/propuestas/${fo.id}`)},rf),[Rn,Os]=$(""),[Ms,Ns]=$(""),[Mb,js]=$(void 0),[Ln,Nb]=$(null),Fs=ae(async()=>{if(!L)return;js(void 0);try{await M.patch(t,Wm(L,Rn,Ms)),V({kind:"ok",title:{verificado:"Entrada verificada",devuelta:"Entrada devuelta a su autor","no-verificable":"Entrada marcada como no verificable"}[Rn]??"Veredicto guardado",detail:L.id})}catch(he){throw he instanceof ce&&he.code==="VERSION_CONFLICT"&&s.reload(),he instanceof ce&&(he.code==="OWN_ENTRY"||he.code==="EVIDENCE_NOT_FOUND")&&js(he.message),he}Os(""),Ns(""),Fe();let re=await M.get("/verification/queue?clase=conocimiento&limit=5").catch(()=>{});Nb(re?.results?.find(he=>he.id!==L.id&&he.autor!==n?.user.user)??null)}),zs=ae(async()=>{await M.post(`${t}/evidence/check`),s.reload()}),Us=ae(async()=>{x(await M.post(`${t}/validate`)),_o("entrada-validacion")}),Vs=ae(async re=>{let he=m.data?.commits??[],fo=he[re],Wr=he[re+1];if(!fo||!Wr)return;let Wb=await M.get(`${t}/history?limit=1&from=${Wr.sha}&to=${fo.sha}`);b({sha:fo.sha,title:`Cambios del commit ${ue(fo.sha)} (${ee(fo.date)}, ${fo.author})`,diff:Wb.diff??{diff:"",truncated:!1}}),_o("entrada-diff")}),Hs=ae(async re=>{if(!L)return;let he=await M.post(`${t}/restore`,{commit:re.sha,expected_version:L.version,motivo:G.trim()});V({kind:"ok",title:"Versión restaurada",detail:`Quedó como en ${ue(re.sha)}; commit ${ue(he.commit)}.`}),Fe()}),jb=re=>{A(""),N(""),y(re)},Fb=async()=>{if(!h)return;let re=G.trim();if(re.length<5||re.length>mo){N(`Explique el motivo en 5 a ${mo} caracteres: queda en el historial.`),_o("restaurar-motivo");return}await Hs.run(h),y(null)};if(!r)return a`<${J} title="Entrada">
      <${Pe} title="No existe esa entrada."><${W} to="/entradas">Volver a Entradas<//><//>
    <//>`;let Kr=L?String(L.frontmatter.titulo??o):o,Pt=!!(L&&$i(je)),Gs=bi(je),Ro=L&&!Pt?"view":l,Pn=L&&!L.truncated?fd(L.body):[],Dn=L?q_(L,i):void 0,wr=L&&Pt?dm(L.frontmatter,n?.user.role??"",L.truncated,L.contiene??0):[],Ks=L?tf(L):void 0,In=Ao.failure&&F?cm(Ao.failure.suggestion,F.operaciones):void 0,Qs=In&&wr.includes(In)?In:void 0,Ws=Ao.failure?{...Ao.failure.error,...Qs&&L&&F?{action:{label:"Proponer este cambio",onClick:()=>Gr(Gi(Qs,F,L.body,L.frontmatter))}}:{}}:null,zb=!!(L&&wr.includes("cambiar_campos")&&pm(L.frontmatter)),Ub=(te.data?.propuestas??[]).map(re=>re.id),Qr=s.loading&&!L?a`<${U} label="Cargando la entrada" />`:null,Bn=L?jd(`entrada:${o}@`,`entrada:${o}@${L.version}`):[],Vb=Bn.length?a`<section class="group/banner-warn p-4 px-3.5 py-2.5 border border-linea/70 rounded-lg bg-aviso-tenue shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="note">
        <p>Hay cambios sin guardar escritos sobre una versión anterior de esta entrada: la entrada cambió desde entonces. Compárelos con la actual y vuelva a hacerlos si hace falta.</p>
        ${Q?a`<pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${B_(Bn)}</pre>`:null}
        <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${_} variant="secondary" onClick=${()=>se(!Q)}>${Q?"Ocultar lo que había escrito":"Ver lo que había escrito"}<//>
          <${_}
            variant="secondary"
            onClick=${()=>{Fd(Bn.map(re=>re.key)),se(!1),B(_e+1)}}
          >
            Descartarlos
          <//>
        </div>
      </section>`:null,Ys=ge&&(Ro==="fields"||Ro==="sections")?a`<${Lm} conflict=${ge} busy=${Ds.busy} onApply=${()=>Ds.run()} onDiscard=${Mo} />`:null,qn=L?`entrada:${o}@${L.version}`:"";if(L&&Ro==="fields")Qr=a`${Ys}${Ee?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Los cambios no se guardan aquí: al continuar, forman una propuesta que aprueba otro revisor o administrador.</p>`:null}
      <${Jc}
        fields=${aa(je,L.frontmatter,{repositorios:Array.isArray(yr)?yr.map(String):[],areas:H.data?.areas??[]})}
        draftKey=${`${qn}#campos${Ee?"-propuesta":""}`}
        entryId=${L.id}
        search=${ho}
        busy=${Ao.busy}
        error=${Ee?null:Ws}
        onSubmit=${Ee?Ob:Ao.submit}
        onCancel=${Mo}
      />`;else if(L&&Ro==="sections")Qr=Pn.length?a`${Ys}<${qm}
          sections=${Pn}
          draftKey=${`${qn}#secciones`}
          busy=${Ao.busy}
          error=${Ws}
          onSubmit=${Ao.submit}
          onCancel=${Mo}
        />`:a`<${Pe} title="Esta nota no tiene secciones que se puedan editar aquí."><${_} variant="secondary" onClick=${Mo}>Volver<//><//>`;else if(L&&Ks&&Ro==="propose")Qr=wr.length?a`<${Bm}
          kinds=${wr}
          initial=${ne}
          target=${Ks}
          state=${L.frontmatter.estado}
          incoming=${L.links.in}
          modules=${He.data??void 0}
          replacement=${{...Ge,onSearch:()=>Ge.onSearch()}}
          draftKey=${`${qn}#propuesta`}
          busy=${xr.busy}
          error=${xr.failure?.error??null}
          serverFields=${xr.failure?.fields}
          onSubmit=${xr.submit}
          onCancel=${Bs}
        />`:a`<${Pe} title="Sobre esta nota no se proponen cambios desde aquí."><${_} variant="secondary" onClick=${Bs}>Volver<//><//>`;else if(L){let re=a`<${cn}
      body=${L.body}
      title=${Kr}
      truncated=${L.truncated}
      raw=${u}
      onRaw=${f}
      known=${[...L.links.out,L.id]}
      viewLink=${he=>jm(he,{id:L.id,type:je,project:$e})}
    />`;p==="ficha"&&(re=a`<${Ha} frontmatter=${L.frontmatter} path=${L.ruta} repository=${Rt} />`),p==="enlaces"&&(re=a`<${un} outgoing=${L.links.out} incoming=${L.links.in} />`),p==="opciones"&&(re=a`${pe.error?a`<${R} ...${pe.error} onRetry=${pe.reload} />`:null}
        ${pe.data?a`<${Pm} options=${pe.data.results} />`:pe.loading?a`<${U} label="Cargando las opciones" />`:null}`),p==="historial"&&(re=a`${m.error?a`<${R} ...${m.error} onRetry=${m.reload} />`:null}
        ${m.data?a`<${mn} commits=${m.data.commits} shown=${v?.sha} onShowDiff=${Vs.run} onRestore=${i?jb:void 0} />
                ${m.hasMore?a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} variant="secondary" busy=${m.busy} onClick=${()=>m.more()}>Ver más<//></div>`:null}`:m.loading?a`<${U} label="Cargando el historial" />`:null}
        ${Vs.busy?a`<${U} label="Cargando los cambios" />`:null}
        ${v?a`<div id="entrada-diff" tabindex="-1"><${Nr} title=${v.title} diff=${v.diff.diff} truncated=${v.diff.truncated} /></div>`:null}`),Qr=a`${L.aviso?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
              ${L.aviso}${L.reemplazada_por?a` <${W} to=${`/entradas/${L.reemplazada_por}`}>Abrir ${L.reemplazada_por}<//>`:null}
            </p>`:null}
      ${O_(Jm(L))}
      <${Dm} ids=${Ub} />
      ${g?a`<${Om} result=${g} />`:null}
      <div class="grid items-start gap-5 @min-[45rem]:[grid-template-columns:minmax(0,_1fr)_15.5rem] @min-[58rem]:[grid-template-columns:minmax(0,_1fr)_18.5rem]">
        <div class="group/detail-main grid gap-3.5 min-w-0 [&_[role=tabpanel]]:p-4 [&_[role=tabpanel]]:border [&_[role=tabpanel]]:rounded-xl [&_[role=tabpanel]]:border-linea/70 [&_[role=tabpanel]]:bg-superficie [&_[role=tabpanel]]:shadow-suave">
          <${so} id="entrada" label="Partes de la entrada" tabs=${je==="modulo"?D_:ss} current=${p} onChange=${c}>${re}<//>
        </div>
        <aside class="group/detail-rail grid gap-3.5 min-w-0" aria-label="Verificación y uso">
          ${Ln?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
                  <${P} level=${3}>Siguiente por verificar<//>
                  <p>${Ln.titulo}</p>
                  <div><${W} to=${`/entradas/${Ln.id}`} variant="primary">Abrir la siguiente<//></div>
                </section>`:null}
          ${Ym(L.frontmatter,n?.user.role??"",L.revision_vencida===!0)?a`<${ef}
                choice=${Rn}
                note=${Ms}
                busy=${Fs.busy}
                error=${Mb}
                onChoice=${Os}
                onNote=${Ns}
                onSubmit=${Fs.run}
              />`:null}
          ${le(n?.user.role??"","revisor")?a`<${zm} evidence=${L.evidencia} busy=${zs.busy} onCheck=${zs.run} />`:null}
          <${Fm} reads=${L.lecturas} lastRead=${L.ultima_lectura} reports=${L.reportes} />
        </aside>
      </div>`}let Dt=of({editable:Pt,editsSections:Pt&&Pn.length>0,proposes:wr.length>0,proposesFields:zb,retires:wr.includes("retirar"),admin:i}),Xs=(re,he)=>L?re==="secciones"?a`<${_} key=${re} variant=${he} onClick=${()=>ro("sections")}>Editar secciones<//>`:re==="campos"?a`<${_} key=${re} variant=${he} onClick=${()=>qs(!1)}>Editar campos<//>`:re==="proponer"?a`<${_} key=${re} variant=${he} onClick=${()=>Gr(Mr("",L.frontmatter))}>Proponer un cambio<//>`:re==="proponer-campos"?a`<${_} key=${re} variant=${he} onClick=${()=>qs(!0)}>Proponer un cambio de campos<//>`:null:null,Js=L?{validar:{key:"validar",label:Us.busy?"Validando…":"Validar",onSelect:Us.run},auditoria:{key:"auditoria",label:"Ver en la auditoría",to:ha({entrada:L.id})},retirar:{key:"retirar",label:"Retirar esta entrada",danger:!0,onSelect:()=>Gr(Mr("retirar",L.frontmatter))},preguntar:{key:"preguntar",label:"Preguntar al autor",onSelect:()=>k(!0)}}:{},On=typeof L?.frontmatter.creado_por=="string"?/^\[\[USR-([^\]|#]+)/.exec(L.frontmatter.creado_por)?.[1]??"":"",Hb=!!(On&&On!==n?.user.user),Gb=L&&Ro==="view"?a`<${oa} id="entrada-mas" items=${[...Dt.more,...Hb?["preguntar"]:[]].flatMap(re=>Js[re]?[Js[re]]:[])} />
          ${Dn?a`<${W} to=${Dn.to} variant="secondary">${Dn.label}<//>`:null}
          ${Dt.beside.map(re=>Xs(re,"secondary"))}
          ${Dt.main?Xs(Dt.main,"primary"):null}`:null,Mn=L?L.frontmatter.estado_cambio??L.frontmatter.estado_decision??L.frontmatter.estado_proyecto:void 0,Nn=L?.frontmatter.estado,Kb=L&&Ro==="view"?a`<${Z}>${ze(je)}<//>
          ${Mn?a`<${ko} value=${Mn} />`:null}
          ${!Mn||Nn&&Nn!=="vigente"?a`<${ko} value=${Nn} />`:null}
          ${L.frontmatter.verificacion?a`<${$o} value=${L.frontmatter.verificacion} />`:null}`:null,Qb=L&&Ro==="view"?a`<code class="text-nota text-suave">${L.id}</code>
          <${$m} steps=${Vc(L.frontmatter)} />
          ${Gs?a`<span>No se edita aquí: ${Gs}.</span>`:null}`:null,It=`Editar ${Kr}`;return Ro==="view"?It=Kr:Ro==="propose"?It=`Proponer un cambio en ${Kr}`:Ro==="fields"&&Ee&&(It=`Proponer un cambio de campos en ${Kr}`),a`<${J} title=${It} badges=${Kb} meta=${Qb} mark=${a`<${Co} type=${je} size="lg" />`} actions=${Gb}>
    ${s.error?a`<${R} ...${s.error} onRetry=${s.reload} />`:null}
    ${Vb}
    ${Qr}
    <${ke}
      id="restaurar"
      open=${h!==null}
      title="¿Volver a esta versión?"
      description=${h?`La nota queda como la dejó el commit ${ue(h.sha)} (${ee(h.date)}). Es un cambio nuevo: el historial conserva todo.`:""}
      confirmLabel="Restaurar"
      busy=${Hs.busy}
      onConfirm=${Fb}
      onCancel=${()=>y(null)}
    >
      <${E} id="restaurar-motivo" label="Motivo" error=${S}>
        <${ie}
          id="restaurar-motivo"
          value=${G}
          onInput=${re=>{A(re),N("")}}
          rows=${3}
          maxLength=${mo}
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
      description=${`La pregunta le llega a ${On} en sus avisos, en el panel y en Claude Code.`}
      confirmLabel="Enviar la pregunta"
      busy=${T.busy}
      onConfirm=${()=>T.run()}
      onCancel=${()=>k(!1)}
    >
      <${E} id="preguntar-texto" label="Pregunta" error=${I}>
        <${ie}
          id="preguntar-texto"
          value=${w}
          onInput=${re=>{K(re),q("")}}
          rows=${4}
          maxLength=${1e3}
          invalid=${!!I}
          describedBy=${I?"preguntar-texto-error":void 0}
          required
        />
      <//>
    <//>
  <//>`}var M_={construido:{label:"Construido",tone:"ok"},sin_cambios:{label:"Sin cambios",tone:"neutral"},error:{label:"Error",tone:"danger"}},N_={sondeo:"Sondeo",panel:"Panel",webhook:"Webhook"};function nf({jobs:e}){return a`<${de}
    caption="Últimos trabajos del constructor"
    columns=${[{key:"inicio",label:"Inicio",nowrap:!0,render:r=>ee(r.inicio)},{key:"repositorio",label:"Repositorio",render:r=>a`<span class="block font-medium group-[&]/row-link:font-semibold group-[&]/row-link:text-tinta group-[:hover]/row-link:text-accion group-[:hover]/row-link:underline">${r.proyecto} · ${r.repo}</span>
          <span class="block text-nota text-tenue">${r.rama}${r.commit?a` · <code>${ue(r.commit)}</code>`:null}</span>`},{key:"origen",label:"Origen",nowrap:!0,render:r=>N_[r.origen]??r.origen},{key:"resultado",label:"Resultado",render:r=>{let t=M_[r.resultado]??{label:r.resultado,tone:"neutral"};return a`<${Z} tone=${t.tone} dot>${t.label}<//>${r.de_cero?a`<span class="block text-nota text-tenue">de cero</span>`:null}
          ${r.error?a`<span class="block text-nota text-tenue">${r.error}</span>`:null}`}},{key:"duracion",label:"Duración",nowrap:!0,render:r=>`${(r.duracion_ms/1e3).toLocaleString("es",{maximumFractionDigits:1})} s`}]}
    rows=${e}
    rowKey=${r=>`${r.proyecto}/${r.repo}@${r.rama}:${r.inicio}`}
    empty="El constructor todavía no informó trabajos."
  />`}function sf({process:e,now:o,busy:r,onAction:t}){let n=rc(e.estado),i=e.estado==="encendido",s=e.desde?a` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${wo(e.desde,o)} (${ee(e.desde)})</span>`:null,l=[{label:"Proceso",value:a`<${Z} tone=${n.tone} dot>${n.label}<//>${i&&e.pid?a` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">proceso ${e.pid}</span>`:null}${s}`}];return e.estado==="reiniciando"&&e.proximo_intento&&l.push({label:"Próximo intento",value:a`${ee(e.proximo_intento)} <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">(intento ${e.intento??1} seguido)</span>`}),e.mensaje&&l.push({label:"Motivo",value:e.mensaje}),l.push({label:"Carpeta de espejos",value:a`<code>${e.espejos}</code>`},{label:"graphify",value:a`<code>${e.graphify.programa}</code>${e.graphify.version?a` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">versión ${e.graphify.version}</span>`:null}`}),a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <${ve} items=${l} />
    ${t?a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
            ${i||e.estado==="reiniciando"?a`<${_} variant="secondary" busy=${r==="reiniciar"} disabled=${r!==void 0} onClick=${()=>t("reiniciar")}>Reiniciar<//>
                    <${_} variant="danger" busy=${r==="detener"} disabled=${r!==void 0} onClick=${()=>t("detener")}>Detener<//>`:a`<${_} busy=${r==="encender"} disabled=${r!==void 0} onClick=${()=>t("encender")}>Encender<//>`}
          </div>`:null}
    <${P} level=${3}>Registro<//>
    ${e.registro.length?a`<pre class="max-h-80 m-0 p-3.5 wrap-anywhere overflow-y-auto border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap" tabindex="0" aria-label="Últimas líneas del constructor">${e.registro.join(`
`)}</pre>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Sin líneas todavía: aparecen cuando el constructor arranca.</p>`}
  </div>`}var lf=[{field:"intervaloMinutos",label:"Revisar cada (minutos)",hint:"Cada cuánto pregunta a GitLab por cada repositorio; un proyecto puede tener los suyos.",type:"number",min:"1",max:"1440"},{field:"paralelo",label:"Trabajos a la vez",hint:"Cuántos repositorios mira o construye al mismo tiempo.",type:"number",min:"1",max:"16"},{field:"pesados",label:"Pesados a la vez",hint:"Cuántos de esos pueden ser construcciones pesadas; el resto queda para las livianas.",type:"number",min:"1",max:"16"},{field:"umbralPesadoMinutos",label:"Pesada desde (minutos)",hint:"Una construcción es pesada si la última de su repositorio tardó más, o si nunca se hizo.",type:"number",min:"1",max:"600"},{field:"ventana_desde",label:"Ventana: desde",hint:"Las reconstrucciones de cero programadas de los pesados esperan esta franja.",type:"time"},{field:"ventana_hasta",label:"Ventana: hasta",hint:"Puede pasar la medianoche; la misma hora dos veces es cualquier hora.",type:"time"},{field:"reconstruirCadaDias",label:"De cero cada (días)",hint:"Aunque no cambie nada, cada cuántos días se construye de cero.",type:"number",min:"1",max:"365"},{field:"horaReconstruccion",label:"Desde la hora",hint:"A partir de qué hora de ese día (0 a 23).",type:"number",min:"0",max:"23"}];function df({initial:e,busy:o,error:r,onSubmit:t}){let[n,i]=$(e),[s,l]=$({}),d=we();return a`<form class="grid gap-4 max-w-none p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${c=>{if(c.preventDefault(),o)return;let u=vc(n);l(u);let f=lf.find(({field:m})=>u[m]);f?d(`constructor-${f.field}`):t(n)}} noValidate>
    ${r?a`<${R} ...${r} />`:null}
    <div class="group/grid grid items-start gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(19rem,_100%),_1fr))]">
      ${lf.map(({field:c,label:u,hint:f,type:m,min:v,max:b})=>{let g=`constructor-${c}`;return a`<${E} key=${c} id=${g} label=${u} hint=${f} error=${s[c]}>
          <${O}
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
  </form>`}function pf({builder:e,now:o}){let r=ic(e.gitlab,o),t=e.latido?a`${wo(e.latido,o)} <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">(${ee(e.latido)})</span>`:a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">nunca informó</span>`,{constructor:n}=e,i=(e.en_curso??[]).filter(l=>l.fase==="construir"),s=e.en_espera??[];return a`<${ve}
    items=${[{label:"Último informe",value:e.sin_latido?a`<${Z} tone="danger" dot>Sin latido<//> ${t}`:e.esperado?a`<${Z} tone="ok" dot>Vivo<//> ${t}`:t},{label:"Construyendo",value:i.length?a`<ul class="grid gap-1 p-0 list-none">
              ${i.map(l=>a`<li key=${`${l.proyecto}/${l.repo}`}><strong>${l.proyecto}/${l.repo}</strong>: ${Aa(l,o)}</li>`)}
            </ul>`:a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">nada en este momento</span>`},{label:"En espera",value:s.length?a`<ul class="grid gap-1 p-0 list-none">
              ${s.map(l=>a`<li key=${`${l.proyecto}/${l.repo}`}>${l.proyecto}/${l.repo} <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">(${ac(l.motivo)})</span></li>`)}
            </ul>`:a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">nada</span>`},{label:"Pedidos del panel",value:String(e.cola.length)},{label:"GitLab",value:a`<${Z} tone=${r.tone} dot>${r.label}<//> <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${r.detail}</span>`},{label:"graphify",value:e.graphify??"—"},{label:"Espejos",value:Di(e.espejos_bytes)},{label:"Disco libre",value:Di(e.disco_libre_bytes)},{label:"Cómo trabaja",value:nc(n)},{label:"Webhook de GitLab",value:a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Sin activar: espera que TI permita a GitLab llamar al servidor (SC-2026-005).</span>`}]}
  />`}function j_({id:e,values:o,errors:r,replacing:t,suggestions:n,onChange:i}){let s=l=>`${e}-${l}-hint${r[l]?` ${e}-${l}-error`:""}`;return a`
    ${t?null:a`<${E}
            id=${`${e}-alcance`}
            label="Alcance (grupo de GitLab)"
            hint=${n.length?`Sin credencial todavía: ${n.join(" · ")}`:"Por ejemplo, https://gitlab.viamatica.com/murano1/muranov3-ia/"}
            error=${r.alcance}
            wide
          >
            <${O}
              id=${`${e}-alcance`}
              value=${o.alcance}
              placeholder=${n[0]??"https://gitlab.viamatica.com/murano1/muranov3-ia/"}
              onInput=${l=>i({alcance:l})}
              invalid=${!!r.alcance}
              describedBy=${s("alcance")}
            />
          <//>`}
    <${E} id=${`${e}-token`} label="Token" hint="Con read_repository. No se vuelve a mostrar." error=${r.token}>
      <${O}
        id=${`${e}-token`}
        type="password"
        autocomplete="new-password"
        value=${o.token}
        onInput=${l=>i({token:l})}
        invalid=${!!r.token}
        describedBy=${s("token")}
      />
    <//>
    <${E} id=${`${e}-usuario`} label="Usuario" hint="El de un deploy token (gitlab+deploy-token-…), o oauth2 con un token de acceso." error=${r.usuario}>
      <${O}
        id=${`${e}-usuario`}
        value=${o.usuario}
        onInput=${l=>i({usuario:l})}
        invalid=${!!r.usuario}
        describedBy=${s("usuario")}
      />
    <//>
    <${E} id=${`${e}-vence_en`} label="Vence" hint="Opcional: avisa 14 días antes." error=${r.vence_en}>
      <${O}
        id=${`${e}-vence_en`}
        type="date"
        value=${o.vence_en}
        onInput=${l=>i({vence_en:l})}
        invalid=${!!r.vence_en}
        describedBy=${s("vence_en")}
      />
    <//>
    <${E} id=${`${e}-nota`} label="Nota" hint="Opcional: quién lo creó en GitLab, para qué." error=${r.nota}>
      <${O}
        id=${`${e}-nota`}
        value=${o.nota}
        onInput=${l=>i({nota:l})}
        invalid=${!!r.nota}
        describedBy=${s("nota")}
      />
    <//>`}function cf({id:e,initial:o,replacing:r,suggestions:t,busy:n,submitLabel:i,onSubmit:s,onCancel:l}){let[d,p]=$(o),[c,u]=$({});return a`<form class="grid gap-4 max-w-3xl @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${async m=>{if(m.preventDefault(),n)return;let v=cc(d,{replacing:r});u(v),!Object.keys(v).length&&await s(d)&&p(r?{...d,token:""}:{...Ra})}} noValidate>
    <${j_}
      id=${e}
      values=${d}
      errors=${c}
      replacing=${r}
      suggestions=${t}
      onChange=${m=>{p(v=>({...v,...m})),u({})}}
    />
    <div class="group/actions flex flex-wrap items-center gap-2 justify-end group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      ${l?a`<${_} variant="secondary" onClick=${l}>Cancelar<//>`:null}
      <${_} type="submit" busy=${n}>${i}<//>
    </div>
  </form>`}function F_(e){if(!e.vence_en)return a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">—</span>`;let o=e.dias_para_vencer??0;return o<0?a`<${Z} tone="danger" dot>Vencida<//> <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.vence_en}</span>`:o<=14?a`<${Z} tone="warn" dot>En ${o} días<//> <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.vence_en}</span>`:e.vence_en}function uf({view:e,busy:o,onAdd:r,onReplace:t,onRemove:n}){let[i,s]=$(null),l=e.credenciales.find(p=>p.id===i),d=[{key:"alcance",label:"Alcance",render:p=>a`<code>${p.alcance}</code>`},{key:"usuario",label:"Usuario",render:p=>p.usuario},{key:"repos",label:"Repositorios",render:p=>p.repos.length?a`<span title=${p.repos.map(qo).join(`
`)}>${p.repos.length}</span>`:a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">ninguno</span>`},{key:"gitlab",label:"GitLab",render:p=>{let c=pc(p.gitlab?.estado);return a`<${Z} tone=${c.tone} dot>${c.label}<//>${p.gitlab?a` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${ee(p.gitlab.en)}</span>`:null}`}},{key:"vence",label:"Vence",render:F_},{key:"cargada",label:"Cargada",render:p=>a`${p.cargada_por} <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${ee(p.cargada_en)}</span>`},{key:"acciones",label:"Acciones",nowrap:!0,render:p=>a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${_} size="sm" variant="secondary" onClick=${()=>s(p.id)}>Reemplazar token<//>
          <${_} size="sm" variant="danger" busy=${o===p.id} onClick=${()=>n(p)}>Quitar<//>
        </div>`}];return a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      ${e.modo==="cuenta"?"Sin credenciales cargadas, el constructor entra a GitLab con la cuenta de Windows del servidor (su git y su administrador de credenciales). Con una o más, cada repositorio usa la de su grupo y uno sin credencial no se trae.":"Cada repositorio usa la credencial de su grupo (el alcance más largo que lo contiene); uno sin credencial no se trae. Los tokens no se vuelven a mostrar."}
    </p>
    <${de}
      caption="Credenciales de GitLab"
      columns=${d}
      rows=${e.credenciales}
      rowKey=${p=>p.id}
      empty="Sin credenciales cargadas"
    />
    ${e.modo==="panel"&&e.sin_credencial.length?a`<div class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="note">
            <${Z} tone="danger" dot>${e.sin_credencial.length} sin credencial<//>
            <p>Estos repositorios no se traen de GitLab hasta que una credencial los cubra: ${e.sin_credencial.map(qo).join(", ")}.</p>
          </div>`:null}
    ${l?a`<${P} level=${3}>Reemplazar el token de ${l.alcance}<//>
            <${cf}
              key=${l.id}
              id=${`credencial-${l.id}`}
              initial=${{...Ra,alcance:l.alcance,usuario:l.usuario,nota:l.nota??"",vence_en:l.vence_en??""}}
              replacing=${!0}
              suggestions=${[]}
              busy=${o===l.id}
              submitLabel="Reemplazar"
              onSubmit=${async p=>{let c=await t(l,p);return c&&s(null),c}}
              onCancel=${()=>s(null)}
            />`:a`<${P} level=${3}>Cargar una credencial<//>
            <${cf}
              id="credencial-nueva"
              initial=${Ra}
              replacing=${!1}
              suggestions=${e.sugeridos}
              busy=${o==="nueva"}
              submitLabel="Cargar"
              onSubmit=${r}
            />`}
  </div>`}var kt=e=>`${e.proyecto}/${e.repo}@${e.rama}`;function z_(e,o){if(e.en_curso?.fase==="construir")return Aa(e.en_curso,o,e.ultima_construccion_ms);if(e.pedido)return`${e.pedido.modo==="actualizar"?"actualización pedida":"reconstrucción pedida"} por ${e.pedido.pedido_por} ${wo(e.pedido.pedido_en,o)}`;if(e.estado==="en_cola")return"espera un lugar para construcciones pesadas";if(e.estado==="fallido"&&e.ultimo_trabajo?.error)return e.ultimo_trabajo.error;if(!e.grafo)return"todavía sin grafo";if(!e.activo)return"fuera del plan del constructor"}function zr({rows:e,now:o,showProject:r=!0,busyKey:t,onUpdate:n,onRebuild:i,onRemove:s,empty:l="Todavía no hay grafos de código."}){let d=[...r?[{key:"proyecto",label:"Proyecto",nowrap:!0,render:p=>p.proyecto}]:[],{key:"repositorio",label:"Repositorio",render:p=>a`<span class="block font-medium group-[&]/row-link:font-semibold group-[&]/row-link:text-tinta group-[:hover]/row-link:text-accion group-[:hover]/row-link:underline">${p.repo==="_contratos"?"Contratos entre repositorios":p.repo}</span>
          <span class="block text-nota text-tenue">${p.rama||"rama por omisión"}</span>`},{key:"commit",label:"Commit",nowrap:!0,render:p=>p.grafo?a`<code>${ue(p.grafo.commit)}</code>${p.grafo.fecha_commit?a`<span class="block text-nota text-tenue">${Oe(p.grafo.fecha_commit)}</span>`:null}`:"—"},{key:"enviado",label:"Enviado",nowrap:!0,render:p=>p.grafo?wo(p.grafo.enviado_en,o):"—"},{key:"nodos",label:"Nodos",nowrap:!0,render:p=>p.grafo?p.grafo.nodos.toLocaleString("es"):"—"},{key:"estado",label:"Estado",render:p=>{let{label:c,tone:u}=oc(p.estado),f=z_(p,o);return a`<${Z} tone=${u} dot>${c}<//>${f?a`<span class="block text-nota text-tenue">${f}</span>`:null}`}}];return(n||i||s)&&d.push({key:"acciones",label:"Acciones",nowrap:!0,render:p=>{let c=t===kt(p),u=p.activo&&p.repo!=="_contratos",f=p.pedido!==void 0&&p.pedido.modo!=="actualizar";return a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          ${n&&u?a`<${_} size="sm" variant="secondary" busy=${c} disabled=${!!p.pedido} onClick=${()=>n(p)}>Actualizar<//>`:null}
          ${i&&u?a`<${_} size="sm" variant="ghost" disabled=${c||f} onClick=${()=>i(p)}>Reconstruir de cero<//>`:null}
          ${s&&p.grafo?a`<${_} size="sm" variant="ghost" disabled=${c} onClick=${()=>s(p)}>Borrar<//>`:null}
        </div>`}}),a`<${de} caption="Grafos de código" columns=${d} rows=${e} rowKey=${kt} empty=${l} />`}function tr(e,o,r){Y(()=>{if(!e)return;let t=setInterval(()=>{document.visibilityState==="visible"&&o()},r);return()=>clearInterval(t)},[e,o,r])}var U_={encender:e=>({title:"Constructor encendido",detail:`Corre como el proceso ${e.pid??"—"} y empieza su primer ciclo ahora; el servidor lo arranca solo cada vez que se levanta.`}),detener:()=>({title:"Constructor detenido",detail:"Los grafos dejan de renovarse hasta que lo encienda otra vez."}),reiniciar:e=>({title:"Constructor reiniciado",detail:`Corre otra vez, como el proceso ${e.pid??"—"}.`})};function mf(e){let[o,r]=$(void 0),[t,n]=$(!1),i=async d=>{r(d);try{let p=await M.post("/graphs/builder/process",{accion:d});p.estado==="fallo"?V({kind:"error",title:"El constructor no arrancó",detail:p.mensaje??""}):V({kind:"ok",...U_[d](p)}),e()}catch(p){let{title:c,detail:u,requestId:f}=Le(p);V({kind:"error",title:c,detail:u,reference:f})}finally{r(void 0),n(!1)}},s=d=>{d==="detener"?n(!0):i(d)},l=a`<${ke}
    id="detener-constructor"
    open=${t}
    title="¿Detener el constructor?"
    description="Corta lo que esté construyendo y los grafos dejan de renovarse desde GitLab hasta que lo encienda otra vez. Tampoco arranca al levantar el servidor."
    confirmLabel="Detener"
    tone="danger"
    busy=${o==="detener"}
    onConfirm=${()=>i("detener")}
    onCancel=${()=>n(!1)}
  />`;return{busy:o,act:s,dialog:l}}function ff(e){let[o,r]=$(void 0),[t,n]=$(null),i=async(c,u,f)=>{r(c);try{return await u(),V({kind:"ok",...f}),e(),!0}catch(m){let{title:v,detail:b,requestId:g}=Le(m);return V({kind:"error",title:v,detail:b,reference:g}),!1}finally{r(void 0)}},s=c=>i("nueva",()=>M.post("/graphs/credentials",uc(c)),{title:"Credencial cargada",detail:"El constructor la recibe ahora y la prueba con GitLab en su próximo minuto."}),l=(c,u)=>i(c.id,()=>M.put(`/graphs/credentials/${encodeURIComponent(c.id)}`,mc(u)),{title:"Token reemplazado",detail:`${c.alcance}: el constructor usa el nuevo desde su próxima llamada a GitLab.`}),d=async()=>{if(!t)return;let c=t;await i(c.id,()=>M.del(`/graphs/credentials/${encodeURIComponent(c.id)}`),{title:"Credencial quitada",detail:`${c.alcance}: sus repositorios no se traen hasta que otra credencial los cubra.`})&&n(null)},p=a`<${ke}
    id="quitar-credencial"
    open=${t!==null}
    title="¿Quitar esta credencial?"
    description=${t?`Se borra la credencial de ${t.alcance}. ${t.repos.length} repositorio(s) dejan de traerse de GitLab hasta que otra los cubra. El token sigue vigente en GitLab: revóquelo ahí si ya no se usa.`:""}
    confirmLabel="Quitar"
    tone="danger"
    busy=${t!==null&&o===t.id}
    onConfirm=${d}
    onCancel=${()=>n(null)}
  />`;return{busy:o,add:s,replace:l,askRemove:n,dialog:p}}function hn(e){let[o,r]=$(void 0),[t,n]=$(null),[i,s]=$(!1),l=async(m,v,b)=>{r(m);try{await M.post("/graphs/rebuild",v),V({kind:"ok",...b}),e()}catch(g){let{title:x,detail:h,requestId:y}=Le(g);V({kind:"error",title:x,detail:h,reference:y})}finally{r(void 0)}},d=m=>l(kt(m),{project:m.proyecto,repositorio:m.repo,modo:"actualizar"},{title:"Actualización pedida",detail:`${m.repo}: el constructor pregunta a GitLab en su próximo minuto y construye solo si cambió.`}),p=m=>l(kt(m),{project:m.proyecto,repositorio:m.repo,modo:"reconstruir"},{title:"Reconstrucción pedida",detail:`${m.repo} se construye de cero: el constructor lo toma en su próximo minuto.`}),c=m=>l(`proyecto:${m}`,{project:m,modo:"actualizar"},{title:"Actualización pedida",detail:`Todos los repositorios de ${m}: el constructor pregunta a GitLab en su próximo minuto.`}),u=async()=>{if(t){s(!0);try{let m=new URLSearchParams({project:t.proyecto,repositorio:t.repo,rama:t.rama});await M.del(`/graphs?${m}`),V({kind:"ok",title:"Grafo borrado",detail:`${t.repo} en ${t.rama}: el próximo envío del constructor lo trae de nuevo si sigue activo.`}),n(null),e()}catch(m){let{title:v,detail:b,requestId:g}=Le(m);V({kind:"error",title:v,detail:b,reference:g})}finally{s(!1)}}},f=a`<${ke}
    id="borrar-grafo"
    open=${t!==null}
    title="¿Borrar este grafo?"
    description=${t?`Se borra el grafo de ${t.repo} en la rama ${t.rama} del proyecto ${t.proyecto}. Los agentes dejan de consultarlo hasta que el constructor envíe otro.`:""}
    confirmLabel="Borrar"
    tone="danger"
    busy=${i}
    onConfirm=${u}
    onCancel=${()=>n(null)}
  />`;return{busyKey:o,update:d,rebuild:p,updateProject:c,askRemove:n,dialog:f}}function gf({params:e={}}){let o=ye(),r=le(o?.user.role??"","admin"),t=Ho(o?.user),{tabs:n,opening:i}=dc(t,e.pestana),[s,l]=$(i),d=D("/graphs"),p=D("/graphs/builder"),c=D("/graphs/builder/process"),u=D(t?"/graphs/credentials":null),f=et(()=>{d.reload(),p.reload(),c.reload(),u.reload()},[d.reload,p.reload,c.reload,u.reload]);tr(Rr(d.data,p.data)||tc(c.data),f,15e3);let m=hn(f),v=mf(f),b=ff(f),g=xe(async h=>{await M.put("/graphs/config/constructor",hc(h)),V({kind:"ok",title:"Ajustes guardados",detail:"El constructor los toma en su próximo minuto."}),p.reload()}),x=Date.now();return a`<${J}
    help=${Me("/grafos")}
    title="Grafos de código"
    description="Los grafos que consultan los agentes por el MCP kb-grafos, y el constructor que los mantiene al día desde GitLab."
    actions=${a`<${_} variant="secondary" busy=${d.loading||p.loading} onClick=${f}>Actualizar<//>`}
  >
    <${so} id="grafos" label="Partes de los grafos" tabs=${n} current=${s} onChange=${l}>
    ${s==="grafos"?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="grafos-lista">
      <${P} level=${2} id="grafos-lista">Grafos<//>
      ${d.error?a`<${R} ...${d.error} onRetry=${d.reload} />`:null}
      ${d.data?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
                Un grafo sin enviar en más de ${d.data.dias_aviso} días avisa: su constructor puede haberse detenido. Los repositorios activos sin grafo
                aparecen también.
              </p>
              <${zr}
                rows=${d.data.grafos}
                now=${x}
                busyKey=${m.busyKey}
                onUpdate=${r?m.update:void 0}
                onRebuild=${r?m.rebuild:void 0}
                onRemove=${r?m.askRemove:void 0}
              />`:d.loading?a`<${U} label="Cargando los grafos" />`:null}
    </section>`:null}
    ${s==="constructor"?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="grafos-constructor">
      <${P} level=${2} id="grafos-constructor">Constructor<//>
      ${c.error?a`<${R} ...${c.error} onRetry=${c.reload} />`:null}
      ${c.data?a`<${sf}
              process=${c.data}
              now=${x}
              busy=${v.busy}
              onAction=${t?v.act:void 0}
            />`:c.loading?a`<${U} label="Cargando el proceso del constructor" />`:null}
      <${P} level=${3}>Su último informe<//>
      ${p.error?a`<${R} ...${p.error} onRetry=${p.reload} />`:null}
      ${p.data?a`<${pf} builder=${p.data} now=${x} />
              <${P} level=${3}>Últimos trabajos<//>
              <${nf} jobs=${p.data.trabajos} />`:p.loading?a`<${U} label="Cargando el estado del constructor" />`:null}
      ${t&&p.data?a`<${P} level=${3}>Cómo trabaja<//>
              <${df}
                key=${JSON.stringify(p.data.constructor)}
                initial=${$c(p.data.constructor)}
                busy=${g.busy}
                error=${g.failure?.error??null}
                onSubmit=${g.submit}
              />`:null}
    </section>`:null}
    ${t&&s==="credenciales"?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="grafos-credenciales">
            <${P} level=${2} id="grafos-credenciales">Credenciales de GitLab<//>
            ${u.error?a`<${R} ...${u.error} onRetry=${u.reload} />`:null}
            ${u.data?a`<${uf}
                    view=${u.data}
                    busy=${b.busy}
                    onAdd=${b.add}
                    onReplace=${b.replace}
                    onRemove=${b.askRemove}
                  />`:u.loading?a`<${U} label="Cargando las credenciales" />`:null}
          </section>`:null}
    <//>
    ${r?m.dialog:null}
    ${t?v.dialog:null}
    ${t?b.dialog:null}
  <//>`}function Ur({target:e,onDone:o,onCancel:r}){let t=D(e?`/queue/assignees?project=${encodeURIComponent(e.project)}&para=${e.kind}`:null),[n,i]=$(""),[s,l]=$(""),[d,p]=$(""),c=ae(async()=>{if(e){if(!n){p("Elija a quién se lo asigna.");return}if(s.trim().length<5){p("Diga por qué, en al menos 5 caracteres.");return}await M.post("/queue/assign",{ids:e.ids,a:n,motivo:s.trim()}),V({kind:"ok",title:"Reasignado",detail:`${n} lo ve en «Mi día» y en sus avisos.`}),i(""),l(""),p(""),o()}}),u=[{value:"",label:t.loading?"Cargando…":"Elija a una persona"},...(t.data??[]).map(f=>({value:f.user,label:`${f.name} (${f.user})`}))];return a`<${ke}
    id="reasignar"
    open=${e!==null}
    title=${e?`Reasignar ${e.title}`:""}
    description="Elija a quién se lo asigna y por qué: el plazo sigue siendo el mismo."
    confirmLabel="Reasignar"
    busy=${c.busy}
    onConfirm=${()=>c.run()}
    onCancel=${r}
  >
    <${E} id="reasignar-a" label="A quién" error=${d&&!n?d:void 0}>
      <${z} id="reasignar-a" value=${n} onChange=${f=>{i(f),p("")}} options=${u} />
    <//>
    <${E} id="reasignar-motivo" label="Motivo" error=${d&&n?d:void 0}>
      <${ie} id="reasignar-motivo" value=${s} onInput=${f=>{l(f),p("")}} rows=${3} maxLength=${500} required />
    <//>
  <//>`}var V_={problem:"danger",warning:"warn",pending:"warn"};function H_(e,o){return e.length?a`<span class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
    ${e.map(r=>r.kind==="abrir"?a`<${W} key=${r.label} to=${r.to} variant="secondary">${r.label}<//>`:o?a`<${_} key=${r.label} variant="secondary" size="sm" onClick=${()=>o(r)}>${r.label}<//>`:null)}
  </span>`:null}function G_(e,o,r){return a`<li key=${o} class="flex flex-wrap items-baseline gap-x-2 gap-y-1 px-3 py-2 rounded-lg bg-hundido [&_code]:px-1 [&_code]:[border-radius:0.25rem] [&_code]:bg-superficie">
    ${(e.refs??[]).map(t=>a`<${Be} key=${t} id=${t} />`)}
    ${(e.paths??[]).map(t=>a`<code key=${t} class="wrap-anywhere">${t}</code>`)}
    ${e.detail?a`<span class="text-nota text-suave basis-full">${e.detail}</span>`:null}
    ${H_(e.actions??[],r)}
  </li>`}function bf({check:e,onAction:o}){let r=`salud-${e.key}`;return a`<section class="group/health-check grid content-start gap-1 p-4 px-3.5 py-2.5 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 [&_p]:text-nota group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" data-limpio=${e.findings.length?void 0:""} aria-labelledby=${r}>
    <header class="flex items-center justify-between gap-3">
      <${P} level=${3} id=${r}>${e.label}<//>
      <${Z} tone=${e.count?V_[e.kind]:"ok"}>${e.count}<//>
    </header>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.help}</p>
    ${e.findings.length?a`<ul class="grid gap-1.5 p-0 list-none">${e.findings.map((t,n)=>G_(t,n,o))}</ul>`:null}
  </section>`}var K_=[{kind:"problem",title:"Problemas"},{kind:"warning",title:"Avisos"},{kind:"pending",title:"Trabajo pendiente"}];function $f({report:e,onAction:o}){let{found:r,clean:t}=qc(qi(e)),n=Na(e);return a`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <p class=${n?"px-3 py-2 rounded-lg bg-error-tenue font-medium text-error":"px-3 py-2 rounded-lg bg-ok-tenue font-medium text-ok"}>
      ${n?X(n,"problema","problemas"):"Sin problemas"} en ${X(e.entradas,"entrada revisada","entradas revisadas")}.
      ${e.calculado_en?` Revisado el ${ee(e.calculado_en)}.`:""}
    </p>
    ${K_.map(i=>{let s=r.filter(l=>l.kind===i.kind);return s.length?a`<section key=${i.kind} class="group/stack grid gap-4 @min-[40rem]:grid-cols-2 @min-[40rem]:gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 @min-[40rem]:[&>:not([data-limpio])]:[grid-column:span_2_/_span_2]" aria-labelledby=${`salud-${i.kind}`}>
            <${P} level=${2} id=${`salud-${i.kind}`}>${i.title}<//>
            ${s.map(l=>a`<${bf} key=${l.key} check=${l} onAction=${o} />`)}
          </section>`:null})}
    <${ka} id="salud-en-orden" lead="Estas comprobaciones no encontraron nada." checks=${t.map(i=>({key:i.key,text:i.label}))} />
  </div>`}var ls="/health/repairs";function Q_(e){return`${ls}/documents/${e}/archivo`}function W_(e){return`/health/notes?${new URLSearchParams({ruta:e})}`}function vf(){let e=D("/health"),[o,r]=$(null),[t,n]=$(null),[i,s]=$(null),l=D("/health/evolucion?semanas=8"),[d,p]=$(null),c=ae(async()=>{await M.post("/health/refresh",{},{timeoutMs:tt}),e.reload()}),u=g=>{V({kind:"ok",title:"Reparado",detail:g.commit?`${g.detalle} (commit ${ue(g.commit)}).`:`${g.detalle}.`}),e.reload()},f=ae(async g=>u(await M.post(ls,g))),m=ae(async g=>{p(await M.get(W_(g)))}),v=g=>{g.kind==="reparar"?g.confirm?r(g):f.run(g.body):g.kind==="subir"?n(g.id):g.kind==="editar"?m.run(g.ruta):g.kind==="asignar"&&s({ids:[g.id],project:g.id.split("-")[1]??"",kind:g.para,title:g.id})},b=async()=>{o&&(await f.run(o.body),r(null))};return a`<${J}
    help=${Me("/salud")}
    title="Salud del vault"
    actions=${a`<${_} variant="secondary" busy=${c.busy||e.loading} onClick=${c.run}>Revisar de nuevo<//>`}
  >
    ${e.error?a`<${R} ...${e.error} onRetry=${e.reload} />`:null}
    ${t?a`<${J_} id=${t} onDone=${g=>{n(null),u(g)}} onCancel=${()=>n(null)} />`:null}
    ${d?a`<${Z_} note=${d} onDone=${g=>{p(null),u(g)}} onCancel=${()=>p(null)} />`:null}
    ${e.data?a`<${$f} report=${e.data} onAction=${v} />`:e.loading?a`<${U} label="Revisando el vault" />`:null}
    ${l.data?a`<${X_} weeks=${l.data.semanas} />`:null}
    <${Ur}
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
  <//>`}var Y_=[{key:"semana",label:"Semana del",nowrap:!0,render:e=>fe(e.desde)},{key:"estancados",label:"Estancados",numeric:!0,render:e=>(e.estancados??"—").toString()},{key:"sin_evidencia",label:"Sin evidencia",numeric:!0,render:e=>(e.sin_evidencia??"—").toString()},{key:"vencidos",label:"Vencidos",numeric:!0,render:e=>(e.vencidos??"—").toString()}];function X_({weeks:e}){return a`<section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="salud-semanas">
    <${P} level=${2} id="salud-semanas">Cómo cerró cada semana<//>
    <${de} caption="Cómo cerró cada semana" columns=${Y_} rows=${[...e].reverse()} rowKey=${o=>o.semana} empty="Todavía no hay semanas." />
  </section>`}function J_({id:e,onDone:o,onCancel:r}){let[t,n]=$(null),i=er(),s=async()=>{if(!t)return;let l=await i.send(Q_(e),t);l&&o(l)};return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="salud-subir">
    <${P} level=${2} id="salud-subir">El archivo de ${e}<//>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Se acepta solo el archivo que registró la ficha: su huella SHA-256 tiene que ser la misma. Para otro, use «Nueva versión» en el documento.</p>
    <${Bo} id="salud-archivo" label="Archivo" file=${t} onChange=${n} disabled=${i.busy} />
    <${Jo} id="salud-progreso" progress=${i.progress} failure=${i.failure} />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} busy=${i.busy} disabled=${!t} onClick=${s}>Subir el archivo<//>
      <${_} variant="secondary" onClick=${r}>Cancelar<//>
    </div>
  </section>`}function Z_({note:e,onDone:o,onCancel:r}){let[t,n]=$(e.contenido),i=ae(async()=>{o(await M.post(ls,{tipo:"nota_que_no_carga",ruta:e.ruta,contenido:t}))});return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="salud-nota">
    <${P} level=${2} id="salud-nota">Corregir <code>${e.ruta}</code><//>
    <p class="group/banner-error px-3.5 py-2.5 rounded-lg bg-error-tenue" role="note">No carga: ${e.error}</p>
    <${E} id="salud-contenido" label="Texto de la nota" hint="Se guarda solo si carga y cumple las reglas del vault; pide confirmar la sesión con el código del segundo factor.">
      <${ie} id="salud-contenido" value=${t} onInput=${n} rows=${18} describedBy="salud-contenido-hint" />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} busy=${i.busy} onClick=${i.run}>Guardar<//>
      <${_} variant="secondary" onClick=${r}>Cancelar<//>
    </div>
  </section>`}function _n({today:e}){let{adopcion:o,curacion:r,confianza:t,uso:n,cobertura:i}=e,s=(l,d,p)=>a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby=${l}>
      <h2 id=${l} class="mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0">${d}</h2>
      <${ve} items=${p} figures />
    </section>`;return a`<div class="group/grid grid items-start gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(19rem,_100%),_1fr))]">
    ${s("hoy-adopcion","Adopción",[{label:`Con el kit al día (${o.kit})`,value:jo(o.con_kit_al_dia,o.personas)}])}
    ${s("hoy-curacion","Curación",[{label:"Conocimiento por verificar",value:String(r.cola_conocimiento)},{label:"Catálogo por aceptar",value:String(r.cola_catalogo)},{label:"Espera (mediana)",value:mr(r.antiguedad_mediana_dias,"días")},{label:"La que más espera",value:mr(r.antiguedad_maxima_dias,"días")}])}
    ${s("hoy-confianza","Confianza",[{label:"Conocimiento verificado",value:jo(t.verificadas,t.conocimiento)},{label:"Verificadas por su propio autor",value:String(t.verificadas_por_su_autor)},{label:"Resueltos con sus commits en la rama",value:Ac(t.resueltos_con_evidencia_comprobada)}])}
    ${s("hoy-uso","Uso",[{label:"Conocimiento leído alguna vez",value:jo(n.leidas_alguna_vez,n.leidas_alguna_vez+n.nunca_leidas)},{label:"Las más leídas",value:n.mas_leidas.length?a`<ol class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">${n.mas_leidas.map(l=>a`<li>${l.titulo} (${l.id}): ${l.lecturas}</li>`)}</ol>`:"Todavía nadie leyó por MCP o por el panel"}])}
    ${s("hoy-cobertura","Cobertura",[{label:"Módulos con conocimiento",value:jo(i.modulos_con_conocimiento,i.modulos)},{label:"Tablas con descripción",value:jo(i.tablas_con_descripcion.descritas,i.tablas_con_descripcion.tablas)}])}
  </div>`}function hf(){let e=ye(),[o,r]=$(""),[t,n]=$(""),[i,s]=$(""),l=D(Tc({desde:o,hasta:t,proyecto:i})),p=le(e?.user.role??"lector","admin")?a`<${W} to=${`/indicadores/informe?mes=${Ba(new Date)}`} variant="secondary">Informe del mes<//>`:null;return a`<${J}
    help=${Me("/indicadores")} title="Indicadores" actions=${p}>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${E} id="indicadores-desde" label="Desde"><${O} id="indicadores-desde" type="date" value=${o} onInput=${r} /><//>
      <${E} id="indicadores-hasta" label="Hasta"><${O} id="indicadores-hasta" type="date" value=${t} onInput=${n} /><//>
      <${E} id="indicadores-proyecto" label="Proyecto" hint="Vacío: todos los que usted ve">
        <${O} id="indicadores-proyecto" value=${i} onInput=${s} describedBy="indicadores-proyecto-hint" />
      <//>
    </div>
    ${l.error?a`<${R} ...${l.error} onRetry=${l.reload} />`:null}
    ${l.data?a`<div class="group/grid grid items-start gap-2.5 [grid-template-columns:repeat(auto-fit,_minmax(min(12.5rem,_100%),_1fr))]">
              ${[["Conocimiento verificado",l.data.actual.confianza.verificadas,l.data.actual.confianza.conocimiento,"verificacion"],["Personas con el kit al día",l.data.actual.adopcion.con_kit_al_dia,l.data.actual.adopcion.personas,"usuarios"],["Módulos con conocimiento",l.data.actual.cobertura.modulos_con_conocimiento,l.data.actual.cobertura.modulos,"grafos"],["Tablas con descripción",l.data.actual.cobertura.tablas_con_descripcion.descritas,l.data.actual.cobertura.tablas_con_descripcion.tablas,"servidor"]].map(([c,u,f,m])=>a`<div key=${c} class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" data-seccion=${m}><${wa} size=${78} part=${u} total=${f} label=${c} detail=${`${Number(u).toLocaleString("es-EC")} de ${Number(f).toLocaleString("es-EC")}`} /></div>`)}
            </div>
            <section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="indicadores-semanas"><h2 id="indicadores-semanas" class="mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0">Semana a semana</h2><${xa} label="Semana a semana" series=${qa} rows=${l.data.semanas.map(Oa)} /></section>
            <${_n} today=${l.data.actual} /><${Ma} weeks=${l.data.semanas} />`:l.loading?a`<${U} label="Midiendo la base" />`:null}
  <//>`}function _f({params:e}){let o=/^\d{4}-\d{2}$/.test(e.mes??"")?String(e.mes):Ba(new Date),r=D(`/indicators/report?mes=${o}`),t=a`<${_} variant="secondary" onClick=${()=>window.print()}>Imprimir o guardar en PDF<//>`;return a`<${J} title=${`Informe de ${o}`} actions=${t}>
    ${r.error?a`<${R} ...${r.error} onRetry=${r.reload} />`:null}
    ${r.data?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Del ${r.data.desde} al ${r.data.hasta}; generado el ${ee(r.data.generado)}. Lo de «hoy» es el estado de la base al generarlo.</p>
            <${_n} today=${r.data.actual} />
            <${Ma} weeks=${r.data.semanas} />`:r.loading?a`<${U} label="Armando el informe" />`:null}
  <//>`}var ey=["codigo","titulo","descripcion","repositorio","rama_principal"],oy={};function yf({project:e,initial:o,draftKey:r,busy:t,error:n,fieldErrors:i=oy,similar:s=[],maxBodyBytes:l,repositories:d=[],onSubmit:p,onCancel:c}){let[u,f]=Te(r,o),[m,v]=$({}),b=we();Y(()=>{Object.keys(i).length&&v(y=>({...y,...i}))},[i]);let g=(y,C)=>{f(k=>({...k,[y]:C})),v(k=>k[y]?{...k,[y]:void 0}:k)},x=y=>{if(y.preventDefault(),t)return;let C=lu(u,l,d);v(C);let k=ey.find(w=>C[w]);k?b(`modulo-${k}`):p(u)},h=(y,C=!1)=>[C?`modulo-${y}-hint`:"",m[y]?`modulo-${y}-error`:""].filter(Boolean).join(" ")||void 0;return a`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${x} noValidate>
    ${n?a`<${R} ...${n} />`:null}
    <${rn} label="Entradas parecidas" items=${s} />
    <${E}
      id="modulo-codigo"
      label="Código"
      hint=${`De 2 a 8 letras o números. El ID queda MOD-${e}-${u.codigo||"CODIGO"} y no cambia después.`}
      error=${m.codigo}
    >
      <${O}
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
    <${E} id="modulo-titulo" label="Título" error=${m.titulo}>
      <${O}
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
    <${E} id="modulo-descripcion" label="Descripción (opcional)" hint="Qué hace el módulo. En Markdown; se puede completar después." error=${m.descripcion}>
      <${ie}
        id="modulo-descripcion"
        value=${u.descripcion}
        onInput=${y=>g("descripcion",y)}
        rows=${5}
        invalid=${!!m.descripcion}
        describedBy=${h("descripcion",!0)}
      />
    <//>
    ${d.length>1?a`<${E}
            id="modulo-repositorio"
            label="Repositorio (opcional)"
            hint="El repositorio donde vive el código del módulo. Un agente que trabaja en él encuentra este módulo."
            error=${m.repositorio}
          >
            <${z}
              id="modulo-repositorio"
              value=${u.repositorio}
              onChange=${y=>g("repositorio",y)}
              options=${[{value:"",label:"Ninguno en particular"},...d.map(y=>({value:y,label:qo(y)}))]}
              invalid=${!!m.repositorio}
              describedBy=${h("repositorio",!0)}
            />
          <//>`:null}
    <${E}
      id="modulo-rama_principal"
      label="Rama principal (opcional)"
      hint="Donde se integra el código del módulo, como master o development; sin espacios."
      error=${m.rama_principal}
    >
      <${O}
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
  </form>`}function ry(e){return(o,r)=>o instanceof ce&&o.code==="POSSIBLE_DUPLICATE"?o.message.includes(`MOD-${e}-`)?{...r,fields:{codigo:"Ya hay un módulo con ese código en el proyecto."}}:r.similar.length?{...r,fields:{titulo:"Hay módulos con un título muy parecido: revise la lista de arriba."}}:r:r}function xf({params:e}){let o=e.codigo??"",r=Qe.test(o),t=D(r?"/config":null),i=D(r?"/projects":null).data?.find(l=>l.codigo===o)?.repositorios??[],s=xe(async l=>{let d=lo(),p=await M.post(`/projects/${o}/modules`,du(l));V({kind:"ok",title:"Módulo creado",detail:`${p.id}, commit ${ue(p.commit)}`}),No(d,`/entradas/${p.id}`)},ry(o));return r?a`<${J} title=${`Nuevo módulo de ${o}`}>
    <${yf}
      project=${o}
      initial=${su()}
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
  <//>`:a`<${J} title="Nuevo módulo">
      <${Pe} title="No existe ese proyecto."><${W} to="/proyectos">Volver a Proyectos<//><//>
    <//>`}var ay=["codigo","nombre","descripcion","familia","repositorios","tecnologias","rama_principal","slug"],ny={};function ds(e,o,r){return a`<section class="group/form-parte grid gap-3.5 pt-4 border-t border-linea first-of-type:pt-0 first-of-type:border-0" aria-labelledby=${e}><${P} level=${2} id=${e}>${o}<//>${r}</section>`}function wf({initial:e,users:o,areas:r,draftKey:t,busy:n,error:i,fieldErrors:s=ny,onSubmit:l,onCancel:d}){let[p,c]=Te(t,e),[u,f]=$({}),m=we();Y(()=>{Object.keys(s).length&&f(h=>({...h,...s}))},[s]);let v=(h,y)=>{c(C=>({...C,[h]:y})),f(C=>C[h]?{...C,[h]:void 0}:C)},b=h=>{if(h.preventDefault(),n)return;let y=nu(p);f(y);let C=ay.find(k=>y[k]);C?m(`proyecto-${C}`):l(p)},g=(h,y=!1)=>[y?`proyecto-${h}-hint`:"",u[h]?`proyecto-${h}-error`:""].filter(Boolean).join(" ")||void 0,x=h=>y=>v(h,y);return a`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${b} noValidate>
    ${i?a`<${R} ...${i} />`:null}
    ${ds("proyecto-parte-que","Qué es",a`<div class="grid gap-4 @min-[34rem]:grid-cols-2">
          <${E} id="proyecto-codigo" label="Código" hint="De 2 a 8 letras o números. Empieza cada ID del proyecto: no se puede cambiar después." error=${u.codigo}>
            <${O}
              id="proyecto-codigo"
              value=${p.codigo}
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
          <${E} id="proyecto-nombre" label="Nombre" error=${u.nombre}>
            <${O}
              id="proyecto-nombre"
              value=${p.nombre}
              onInput=${x("nombre")}
              maxLength=${113}
              autocomplete="off"
              invalid=${!!u.nombre}
              describedBy=${g("nombre")}
              required
            />
          <//>
        </div>
        <${E} id="proyecto-descripcion" label="Descripción" hint="Qué es y para qué sirve, en una o dos frases." error=${u.descripcion}>
          <${ie}
            id="proyecto-descripcion"
            value=${p.descripcion}
            onInput=${x("descripcion")}
            rows=${3}
            maxLength=${2e3}
            invalid=${!!u.descripcion}
            describedBy=${g("descripcion",!0)}
            required
          />
        <//>`)}
    ${ds("proyecto-parte-quien","Quién responde",a`<div class="grid gap-4 @min-[34rem]:grid-cols-2">
        <${E} id="proyecto-responsable" label="Responsable">
          <${z} id="proyecto-responsable" value=${p.responsable} onChange=${x("responsable")} options=${fr(o,"Sin definir")} />
        <//>
        <${E} id="proyecto-area" label="Área que lo usa">
          <${z} id="proyecto-area" value=${p.area} onChange=${x("area")} options=${Xo(r,p.area)} />
        <//>
        <${E} id="proyecto-criticidad" label="Criticidad">
          <${z} id="proyecto-criticidad" value=${p.criticidad} onChange=${x("criticidad")} options=${Pr} />
        <//>
        <${E} id="proyecto-etapa" label="Etapa">
          <${z} id="proyecto-etapa" value=${p.etapa} onChange=${x("etapa")} options=${Fc} />
        <//>
        <${E} id="proyecto-en_uso_desde" label="En uso desde (opcional)">
          <${O} id="proyecto-en_uso_desde" type="date" value=${p.en_uso_desde} onInput=${x("en_uso_desde")} />
        <//>
        <${E} id="proyecto-familia" label="Familia (opcional)" hint="Agrupa proyectos emparentados, como murano." error=${u.familia}>
          <${O}
            id="proyecto-familia"
            value=${p.familia}
            onInput=${x("familia")}
            maxLength=${60}
            autocomplete="off"
            invalid=${!!u.familia}
            describedBy=${g("familia",!0)}
          />
        <//>
      </div>`)}
    ${ds("proyecto-parte-codigo","Dónde vive su código",a`<${E}
          id="proyecto-repositorios"
          label="Repositorios (opcional)"
          hint="Una dirección por línea. Un agente encuentra el proyecto por la URL de su repositorio."
          error=${u.repositorios}
        >
          <${ie}
            id="proyecto-repositorios"
            value=${p.repositorios}
            onInput=${x("repositorios")}
            rows=${2}
            code
            invalid=${!!u.repositorios}
            describedBy=${g("repositorios",!0)}
          />
        <//>
        <div class="grid gap-4 @min-[34rem]:grid-cols-2">
          <${E} id="proyecto-tecnologias" label="Tecnologías (opcional)" hint="Una por línea, como PHP 5.5." error=${u.tecnologias}>
            <${ie}
              id="proyecto-tecnologias"
              value=${p.tecnologias}
              onInput=${x("tecnologias")}
              rows=${3}
              invalid=${!!u.tecnologias}
              describedBy=${g("tecnologias",!0)}
            />
          <//>
          <div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            <${E}
              id="proyecto-rama_principal"
              label="Rama principal (opcional)"
              hint="Donde se integra el código, como master o development; sin espacios. Un módulo puede tener la suya."
              error=${u.rama_principal}
            >
              <${O}
                id="proyecto-rama_principal"
                value=${p.rama_principal}
                onInput=${x("rama_principal")}
                maxLength=${120}
                autocomplete="off"
                invalid=${!!u.rama_principal}
                describedBy=${g("rama_principal",!0)}
              />
            <//>
            <${E}
              id="proyecto-slug"
              label="Carpeta en el vault (opcional)"
              hint=${`Bajo Proyectos/. Vacía, se usa «${tu(p.nombre||"nombre del proyecto")}».`}
              error=${u.slug}
            >
              <${O}
                id="proyecto-slug"
                value=${p.slug}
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
      <${_} variant="secondary" disabled=${n} onClick=${d}>Cancelar<//>
    </div>
  </form>`}function iy(e,o){return e instanceof ce&&e.code==="POSSIBLE_DUPLICATE"?{...o,error:{...o.error,title:o.fields.slug?"La carpeta ya es de otro proyecto":"El proyecto ya existe"}}:o}function kf(){let e=D("/users"),o=D("/config"),r=xe(async t=>{let n=iu(t),i=lo(),s=await M.post("/projects",n);V({kind:"ok",title:"Proyecto creado",detail:`${s.id}, commit ${ue(s.commit)}`}),No(i,`/proyectos/${n.codigo}`)},iy);return a`<${J} title="Nuevo proyecto">
    <${wf}
      initial=${au()}
      users=${e.data}
      areas=${o.data?.areas}
      draftKey="proyecto-nuevo"
      busy=${r.busy}
      error=${r.failure?.error??null}
      fieldErrors=${r.failure?.fields}
      onSubmit=${r.submit}
      onCancel=${()=>Ie("/proyectos")}
    />
  <//>`}var Ef=[{key:"modulo",label:"Módulo",render:e=>a`<${Ke} to=${`/entradas/${e.id}`} title=${e.titulo} id=${e.id} />`},{key:"repositorio",label:"Repositorio",render:e=>e.repositorio||e.rama_principal?a`${e.repositorio?a`<code class="wrap-anywhere">${qo(e.repositorio)}</code>`:"—"}${e.rama_principal?a` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.rama_principal}</span>`:null}`:"—"},{key:"opciones",label:"Opciones",nowrap:!0,render:e=>e.opciones},{key:"verificacion",label:"Verificación",nowrap:!0,render:e=>a`<${$o} value=${e.verificacion} />`},{key:"actualizado",label:"Actualizado",nowrap:!0,render:e=>fe(e.actualizado)}];function Sf({modules:e}){let o=e.some(r=>r.repositorio||r.rama_principal);return a`<${de}
    caption="Módulos"
    columns=${o?Ef:Ef.filter(r=>r.key!=="repositorio")}
    rows=${e}
    rowKey=${r=>r.id}
    empty="El proyecto todavía no tiene módulos."
  />`}function sy(e){return Array.isArray(e)&&e.length?a`<ul class="grid gap-1 p-0 list-none">${e.map(o=>a`<li key=${String(o)}><code class="wrap-anywhere">${String(o)}</code></li>`)}</ul>`:"—"}function Cf({overview:e}){let{frontmatter:o}=e.ficha;return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${ve}
        items=${[{label:"Ficha",value:a`<${Be} id=${e.ficha.id} />`},{label:"Descripción",value:me("descripcion",o.descripcion)},{label:"Estado",value:me("estado_proyecto",o.estado_proyecto)},{label:"Familia",value:me("familia",o.familia)},{label:"Tecnologías",value:me("tecnologias",o.tecnologias)},{label:"Repositorios",value:sy(o.repositorios)},{label:"Rama principal",value:me("rama_principal",o.rama_principal)},{label:"Responsables",value:me("responsables",o.responsables)},{label:"Revisor titular",value:me("revisor_titular",o.revisor_titular)},{label:"Revisor suplente",value:me("revisor_suplente",o.revisor_suplente)},{label:"Área que lo usa",value:me("area",o.area)},{label:"Criticidad",value:gr(Pr,typeof o.criticidad=="string"?o.criticidad:void 0)},{label:"En uso desde",value:me("en_uso_desde",o.en_uso_desde)},{label:"Por verificar",value:String(e.pendientes_de_verificacion)}]}
      />
    </div>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="proyecto-cambios">
      <${P} level=${2} id="proyecto-cambios">Cambios recientes<//>
      <${bt} entries=${e.cambios_recientes} caption="Cambios recientes" empty="Todavía no hay fixes ni funcionalidades." />
    </section>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="proyecto-decisiones">
      <${P} level=${2} id="proyecto-decisiones">Decisiones vigentes<//>
      <${bt} entries=${e.decisiones_vigentes} caption="Decisiones vigentes" empty="Todavía no hay decisiones aceptadas." />
    </section>`}var ly={origen:"de origen",destino:"de destino",proxy:"del proxy"};function yn({preview:e,loading:o,now:r}){if(!e)return o?a`<${U} label="Calculando la vista previa" />`:null;let{vista:t,ultimo:n}=e;if(!t)return a`<${Pe} title="El constructor todavía no leyó las fuentes de este proyecto.">
      La vista previa aparece después de su primer ciclo con dos o más repositorios activos.
    <//>`;let i=Ec(e.fuentes_cambian),s=l=>n&&l!==void 0?`el constructor subió ${l}`:void 0;return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="contratos-vista" aria-busy=${o?"true":void 0}>
    <${P} level=${2} id="contratos-vista">Vista previa<//>
    <p>
      ${e.borrador?a`<${Z} tone="warn" dot>Sin guardar<//>`:a`<${Z} tone="ok" dot>Reglas guardadas<//>`}
      <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota"> Fuentes leídas por el constructor ${wo(e.fuentes_en,r)}; grafos de ${t.repos.join(", ")||"ningún repositorio"}.</span>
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
                    ${l.repo}: ${l.archivo?a`<code>${l.archivo}</code>`:"ningún archivo de rutas conocido"} (ancla ${ly[l.para]})
                  </li>`)}
            </ul>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Ninguna.</p>`}
  </section>`}var ps=e=>Object.entries(e).map(([o,r])=>`${o} = ${r}`).join(`
`);function dy(e){let o="Cambiar esto cambia lo que lee el constructor: el resultado llega con su próximo ciclo después de guardar.";return[{key:"servicios",title:"Servicios y anclas",fields:[{field:"servicios",label:"Servicio y su repositorio",detected:ps(e.servicios)||"cada servicio en el repositorio de su mismo nombre",hint:"Una por línea, servicio = repositorio, cuando el repositorio de un servicio no se llama como él.",lines:!0},{field:"anclas",label:"Archivo que recibe las llamadas",detected:ps(e.anclas)||"el primero de src/modules/routes.ts o src/routes/index.ts que tenga su grafo",hint:"Una por línea, repositorio = ruta/del/archivo.ts.",lines:!0}]},{key:"variables",title:"Variables de las direcciones",note:o,fields:[{field:"variables_repo",label:"Repositorio de las variables",detected:e.variables.repo},{field:"variables_archivo",label:"Archivo de cada repositorio",detected:e.variables.archivo,hint:"<repo> es el repositorio que lo lee."},{field:"variables_patron",label:"Patrón de las variables",detected:e.variables.patron,hint:"Una expresión regular con el grupo (?<servicio>…)."}]},{key:"consumidores",title:"Código que usa las variables",note:o,fields:[{field:"consumidores_carpeta",label:"Carpeta",detected:e.consumidores.carpeta},{field:"consumidores_extensiones",label:"Extensiones",detected:e.consumidores.extensiones.join(", "),hint:"Separadas por comas."},{field:"consumidores_excluir",label:"Archivos que no cuentan",detected:e.consumidores.excluir.join(", "),hint:"Patrones separados por comas."}]},{key:"gateway",title:"Gateway",note:o,fields:[{field:"gateway_repo",label:"Repositorio",detected:e.gateway.repo},{field:"gateway_archivo",label:"Archivo de rutas",detected:e.gateway.archivo},{field:"gateway_ruta",label:"Ruta de un servicio",detected:e.gateway.ruta,hint:"<servicio> va donde está su nombre."},{field:"gateway_entrada",label:"Archivo de entrada",detected:e.gateway.entrada,hint:"Este se recalcula al momento: es el nodo del que salen las rutas."}]},{key:"proxy",title:"Proxy de desarrollo del front",note:o,fields:[{field:"proxy_repo",label:"Repositorio",detected:e.proxy.repo},{field:"proxy_archivo",label:"Archivo",detected:e.proxy.archivo},{field:"proxy_claves",label:"Claves y su repositorio",detected:ps(e.proxy.claves),hint:"Una por línea, /ruta = repositorio. Agregar o quitar una clave lo lee el constructor; cambiar adónde va, no.",lines:!0}]}]}function Tf({values:e,detected:o,errors:r,busy:t,error:n,onChange:i,onSubmit:s}){let l=p=>{p.preventDefault(),t||s()},d=p=>{let c=`contratos-${p.field}`,u=r[p.field],f=`${c}-hint${u?` ${c}-error`:""}`,m=`${p.hint?`${p.hint} `:""}Vacío: ${p.detected} (detectado).`;return a`<${E} key=${p.field} id=${c} label=${p.label} hint=${m} error=${u}>
      ${p.lines?a`<${ie}
              id=${c}
              value=${e[p.field]}
              rows=${3}
              code
              onInput=${v=>i(p.field,v)}
              invalid=${!!u}
              describedBy=${f}
            />`:a`<${O}
              id=${c}
              value=${e[p.field]}
              placeholder=${p.detected}
              onInput=${v=>i(p.field,v)}
              invalid=${!!u}
              describedBy=${f}
            />`}
    <//>`};return a`<form class="grid gap-4 max-w-none p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${l} noValidate>
    ${n?a`<${R} ...${n} />`:null}
    ${dy(o).map(p=>a`<fieldset key=${p.key} class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo>
        <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">${p.title}</legend>
        ${p.note?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${p.note}</p>`:null}
        ${p.fields.map(d)}
      </fieldset>`)}
    <div class="group/actions flex flex-wrap items-center gap-2 justify-end group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${t}>Guardar las reglas<//>
    </div>
  </form>`}var py=600;function Af({code:e}){let o=D("/graphs/config"),r=o.data?.proyectos[e]?.contratos??{},t=JSON.stringify(r),[n,i]=$(null),[s,l]=$({preview:void 0,failure:null,asking:!1}),[d]=$(()=>kc(M.post,l)),{preview:p,asking:c}=s,u=s.failure===null?null:Le(s.failure);Y(()=>{o.data&&i(yc(JSON.parse(t)))},[o.data,t]);let f=n?xc(n):{},m=Object.keys(f).length===0,v=n&&m?wc(n):void 0,b=v&&JSON.stringify(v)!==t?JSON.stringify(v):void 0;Y(()=>{if(!(!n||!m))return d.ask({project:e,...b?{reglas:JSON.parse(b)}:{}},p?py:0),d.stop},[e,b,m,n===null]);let g=xe(async()=>{!o.data||!v||(await M.put(`/graphs/config/proyectos/${e}`,_c(o.data.proyectos[e]?.repos??[],v)),V({kind:"ok",title:"Reglas guardadas",detail:"El constructor arma la capa con ellas en su próximo ciclo."}),o.reload())});return o.error?a`<${R} ...${o.error} onRetry=${o.reload} />`:!p&&u&&!c?a`<${R} ...${u} onRetry=${d.retry} />`:!n||!p?a`<${U} label="Cargando las reglas" />`:a`${u?a`<${R} ...${u} onRetry=${d.retry} />`:null}
    <${yn} preview=${p} loading=${c} now=${Date.now()} />
    <${Tf}
      values=${n}
      detected=${p.predeterminadas}
      errors=${f}
      busy=${g.busy}
      error=${g.failure?.error??null}
      onChange=${(x,h)=>i(y=>y&&{...y,[x]:h})}
      onSubmit=${()=>m?g.submit():void 0}
    />`}var cy=[{key:"tabla",label:"Tabla",render:e=>a`<${Ke} to=${`/entradas/${e.id}`} title=${e.nombre} id=${e.id} />`},{key:"clase",label:"Clase",nowrap:!0,render:e=>e.clase},{key:"prefijo",label:"Prefijo",nowrap:!0,render:e=>e.prefijo?a`<code>${e.prefijo}</code>`:"—"},{key:"columnas",label:"Columnas",nowrap:!0,render:e=>String(e.columnas)},{key:"descripcion",label:"Descripción",nowrap:!0,render:e=>e.descripcion?"Escrita":"Pendiente"},{key:"nombrada",label:"La nombran",nowrap:!0,render:e=>e.nombrada_por?X(e.nombrada_por,"entrada","entradas"):"—"}];function Rf({tables:e,empty:o="Ninguna tabla con esos filtros."}){return a`<${de} caption="Tablas del mapa" columns=${cy} rows=${e} rowKey=${r=>r.id} empty=${o} />`}var Lf={q:"",prefijo:"",sinDescripcion:!1};function Pf(e,o,r){let t=new URLSearchParams({limit:String(50)});return r&&t.set("cursor",String(r)),o.q.trim()&&t.set("q",o.q.trim()),o.prefijo&&t.set("prefijo",o.prefijo),o.sinDescripcion&&t.set("sin_descripcion","true"),`/projects/${e}/database/tables?${t}`}function cs(e,{simular:o,reemplaza:r=""}){let t=new URLSearchParams;o&&t.set("simular","true"),r.trim()&&t.set("reemplazar_esquema",r.trim());let n=t.toString();return n?`/projects/${e}/database/import?${n}`:`/projects/${e}/database/import`}function Df(e){return[{label:"Esquema",value:e.reemplaza?`${e.esquema} (reemplaza a ${e.reemplaza})`:e.esquema},{label:"Tablas y vistas del archivo",value:String(e.tablas)},{label:"Nuevas",value:String(e.nuevas.length)},{label:"Cambiadas",value:String(e.cambiadas.length)},{label:"Quedan obsoletas",value:String(e.obsoletas.length)},{label:"Sin cambios",value:String(e.sin_cambios)},{label:"Descripciones escritas a mano que se conservan",value:String(e.descripciones_conservadas)},{label:"Comentarios omitidos por parecer un secreto",value:String(e.comentarios_omitidos.length)}]}function If({code:e,admin:o}){let r=D(`/projects/${e}/database`),[t,n]=$(Lf),[i,s]=$(""),[l,d]=$(0),p=!!r.data?.tablas,c=D(p?Pf(e,t,l):null);Do(c.data?.total,l,50,d);let u=g=>{n(g),d(0)},f=g=>{g.preventDefault(),u({...t,q:i.trim()})},m=()=>{r.reload(),c.reload()},v=r.data,b=[{value:"",label:"Todos"},...(c.data?.prefijos??[]).map(g=>({value:g.prefijo,label:`${g.prefijo} (${g.tablas})`}))];return a`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    ${r.error?a`<${R} ...${r.error} onRetry=${r.reload} />`:null}
    ${v?a`<${uy} summary=${v} />`:r.loading?a`<${U} label="Cargando el mapa de la base de datos" />`:null}
    ${p?a`<form class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="search" aria-label="Buscar tablas" onSubmit=${f}>
              <${E} id="bd-q" label="Nombre">
                <${O} id="bd-q" type="search" value=${i} onInput=${s} placeholder="vts_turno" maxLength=${100} autocomplete="off" />
              <//>
              <${E} id="bd-prefijo" label="Prefijo">
                <${z} id="bd-prefijo" value=${t.prefijo} onChange=${g=>u({...t,prefijo:g})} options=${b} />
              <//>
              <${Ne}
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
            ${c.error?a`<${R} ...${c.error} onRetry=${c.reload} />`:null}
            ${c.data?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${X(c.data.total,"tabla","tablas")}</p>
                    <${Rf} tables=${c.data.tablas} />
                    ${c.data.total>50?a`<${uo} offset=${l} limit=${50} total=${c.data.total} busy=${c.loading} onChange=${d} />`:null}`:c.loading?a`<${U} label="Cargando las tablas" />`:null}`:null}
    ${o?a`<${my} code=${e} current=${v?.esquema??null} onImported=${m} />`:null}
  </div>`}function uy({summary:e}){return e.tablas?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="bd-resumen">
    <${P} level=${2} id="bd-resumen">Mapa de la base de datos<//>
    <${ve}
      items=${[{label:"Esquema de referencia",value:a`<code>${e.esquema}</code>`},{label:"Última importación con cambios",value:fe(e.generado_en??void 0)},{label:"Tablas y vistas en uso",value:String(e.tablas)},{label:"Con descripción",value:jo(e.con_descripcion,e.tablas)},{label:"Nombradas por alguna entrada",value:String(e.nombradas)}]}
    />
  </section>`:a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="bd-sin-mapa">
      <${P} level=${2} id="bd-sin-mapa">Este proyecto todavía no tiene el mapa de su base de datos<//>
      <p>
        Quien tenga acceso de solo lectura a la base de desarrollo lo extrae en su máquina con <code>kb bd extraer</code> (la contraseña va
        en la variable <code>KB_BD_PASSWORD</code>), y el administrador sube aquí el archivo que escribe. El usuario de solo lectura lo
        entrega el administrador de la base de datos.
      </p>
    </section>`}function my({code:e,current:o,onImported:r}){let[t,n]=$(null),[i,s]=$(""),[l,d]=$(null),p=er(),c=oo(p.busy,p.delivered?gt:ft),u=()=>{d(null),p.clear()},f=async()=>{if(!t)return;let v=await p.send(cs(e,{simular:!0,reemplaza:i}),t);v&&d(v)},m=async()=>{if(!t||!l)return;let v=await p.send(cs(e,{simular:!1,reemplaza:i}),t);v&&(c(),V({kind:"ok",title:"Mapa importado",detail:v.commit?`Commit ${ue(v.commit)}.`:"No había cambios: no se hizo ningún commit."}),n(null),s(""),d(null),r())};return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="bd-importar">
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
      disabled=${p.busy}
    />
    <${E}
      id="bd-reemplaza"
      label="Esquema que reemplaza (opcional)"
      hint=${`Solo si el archivo es de una copia más nueva de la base, con otro nombre${o?`: escriba ${o}`:""}.`}
    >
      <${O}
        id="bd-reemplaza"
        value=${i}
        onInput=${v=>{s(v),u()}}
        maxLength=${64}
        autocomplete="off"
        describedBy="bd-reemplaza-hint"
      />
    <//>
    <${Jo} id="bd-progreso" progress=${p.progress} failure=${p.failure} />
    ${l?a`<${ve} items=${Df(l)} />`:null}
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} variant=${l?"secondary":"primary"} busy=${p.busy&&!l} disabled=${!t} onClick=${f}>Ver qué cambiaría<//>
      ${l?a`<${_} busy=${p.busy} onClick=${m}>Importar<//>`:null}
    </div>
  </section>`}function Bf({initial:e,initialRevision:o,interval:r,profiles:t,busy:n,error:i,onSubmit:s}){let[l,d]=$(e),[p,c]=$(o),[u,f]=$({}),[m,v]=$(void 0),b=we(),g=(C,k)=>{d(w=>w.map((K,I)=>I===C?{...K,...k}:K)),f(w=>{if(!w[C])return w;let{[C]:K,...I}=w;return I})},x=C=>{if(C.preventDefault(),n)return;let k=Da(p);if(v(k),k){b("grafo-revision-minutos");return}let w=gc(l);f(w);let K=Object.keys(w)[0];K===void 0?s({rows:l,revision:p}):b(`grafo-${K}-${w[Number(K)]?.rama?"rama":"excluir"}`)},h=Object.entries(mt).map(([C,k])=>({value:C,label:k})),y=Object.entries(La).map(([C,k])=>({value:C,label:k}));return a`<form class="grid gap-4 max-w-none p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${x} noValidate>
    ${i?a`<${R} ...${i} />`:null}
    <fieldset class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo>
      <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">Cuándo se revisa</legend>
      <${E}
        id="grafo-revision-modo"
        label="Revisión"
        hint="El constructor pregunta a GitLab si cambió algo y construye solo lo que cambió. Siempre puede pedirse «Actualizar» a mano."
      >
        <${z}
          id="grafo-revision-modo"
          value=${p.modo}
          options=${y}
          onChange=${C=>{c(k=>({...k,modo:C})),v(void 0)}}
          describedBy="grafo-revision-modo-hint"
        />
      <//>
      ${p.modo==="periodica"?a`<${E} id="grafo-revision-minutos" label="Cada cuántos minutos" hint=${`Vacío: los ${r} min del constructor.`} error=${m}>
              <${O}
                id="grafo-revision-minutos"
                type="number"
                min="1"
                max="1440"
                value=${p.minutos}
                placeholder=${String(r)}
                onInput=${C=>{c(k=>({...k,minutos:C})),v(void 0)}}
                invalid=${!!m}
                describedBy=${`grafo-revision-minutos-hint${m?" grafo-revision-minutos-error":""}`}
              />
            <//>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">El constructor no lo mira por su cuenta: solo cuando alguien aprieta «Actualizar» o «Reconstruir de cero».</p>`}
    </fieldset>
    ${l.map((C,k)=>{let w=`grafo-${k}`,K=t[C.perfil]??[];return a`<fieldset key=${C.repositorio} class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo>
        <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">${qo(C.repositorio)}</legend>
        <${Ne}
          id=${`${w}-activo`}
          checked=${C.activo}
          onChange=${I=>g(k,{activo:I})}
          label="Graficar este repositorio"
        />
        <${E}
          id=${`${w}-rama`}
          label="Rama"
          hint=${`Vacía: ${C.rama_efectiva??"la rama por omisión del repositorio"}.`}
          error=${u[k]?.rama}
        >
          <${O}
            id=${`${w}-rama`}
            value=${C.rama}
            placeholder=${C.rama_efectiva??""}
            onInput=${I=>g(k,{rama:I})}
            invalid=${!!u[k]?.rama}
            describedBy=${`${w}-rama-hint${u[k]?.rama?` ${w}-rama-error`:""}`}
          />
        <//>
        <${E}
          id=${`${w}-perfil`}
          label="Perfil"
          hint=${K.length?`Deja fuera: ${K.join(", ")}`:"No deja fuera nada por sí solo: valen las exclusiones extra."}
        >
          <${z}
            id=${`${w}-perfil`}
            value=${C.perfil}
            options=${h}
            onChange=${I=>g(k,{perfil:I})}
            describedBy=${`${w}-perfil-hint`}
          />
        <//>
        <${E} id=${`${w}-excluir`} label="Exclusiones extra" hint="Una por línea, como en un .graphifyignore." error=${u[k]?.excluir}>
          <${ie}
            id=${`${w}-excluir`}
            value=${C.excluir}
            rows=${3}
            code
            onInput=${I=>g(k,{excluir:I})}
            invalid=${!!u[k]?.excluir}
            describedBy=${`${w}-excluir-hint${u[k]?.excluir?` ${w}-excluir-error`:""}`}
          />
        <//>
      </fieldset>`})}
    <div class="group/actions flex flex-wrap items-center gap-2 justify-end group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${n}>Guardar<//>
    </div>
  </form>`}var Vr=[{paso:1,label:"Repositorios"},{paso:2,label:"Rama"},{paso:3,label:"Qué entra en el grafo"},{paso:4,label:"Revisar y construir"},{paso:5,label:"Contratos"},{paso:6,label:"Probar"}],fy=/^https:\/\/[^\s/?#@]+(?:\/[^\s/?#@]+)+$/i,gy=/^[a-z0-9][a-z0-9._-]{0,99}$/;function zo(e){return e.trim().toLowerCase().replace(/^[a-z+]+:\/\//,"").replace(/^[^@/]+@/,"").replace(/\/+$/,"").replace(/\.git$/,"").replace(/^([^/:]+):\d+\//,"$1/").replace(":","/")}function by(e){return zo(e).split("/").pop()??""}function Mf(e){let o=!e.repos.some(r=>r.configurado);return e.repos.map(r=>({repositorio:r.repositorio,nombre:r.nombre,nuevo:!1,configurado:r.configurado,marcado:o||r.activo,rama:r.rama??r.rama_efectiva??"",perfil:r.perfil,excluir:(r.excluir??[]).join(`
`),credencial:r.credencial,...r.grafo?{grafo:r.grafo}:{}}))}function Nf(e,o){let r=o.trim();if(!fy.test(r))return{error:"Pegue la dirección https del repositorio, como https://gitlab.viamatica.com/grupo/repositorio.git"};let t=by(r);return gy.test(t)?e.some(n=>zo(n.repositorio)===zo(r))?{error:"Ese repositorio ya está en la lista."}:{rows:[...e,{repositorio:r,nombre:t,nuevo:!0,configurado:!1,marcado:!0,rama:"",perfil:"node-ts",excluir:"",credencial:null}]}:{error:`El nombre ${t} no sirve: use minúsculas, números, puntos, guiones o guiones bajos.`}}var qf={responde:{label:"GitLab responde",tone:"ok"},sin_rama:{label:"GitLab responde; la rama no existe: elíjala en el paso 2",tone:"info"},sin_credencial:{label:"Sin credencial para su grupo",tone:"danger"},rechazada:{label:"GitLab rechazó la credencial",tone:"danger"},sin_respuesta:{label:"GitLab no responde",tone:"warn"}};function ms(e){return Object.hasOwn(qf,e)?qf[e]:{label:e,tone:"neutral"}}function $y(e){return e.probe?.estado==="responde"||e.probe?.estado==="sin_rama"}function jf(e){let o=e.filter(n=>n.marcado);if(!o.length)return"Marque al menos un repositorio.";let r=o.filter(n=>!n.probe);if(r.length)return`Toque «Probar GitLab» para comprobar que el servidor llega a ${r.map(n=>n.nombre).join(", ")}.`;let t=o.find(n=>!$y(n));return t?`${t.nombre}: ${ms(t.probe?.estado??"").label}.`:void 0}function Ff(e){let o=e.filter(r=>r.marcado&&!(r.ramas?.ramas.includes(r.rama)??!1));return o.length?`Elija la rama de ${o.map(r=>r.nombre).join(", ")}.`:void 0}function Oo(e){return e.split(`
`).map(o=>o.trim()).filter(Boolean)}var Of=200;function St(e){let o=Oo(e);if(o.length>Of)return`Hasta ${Of} líneas.`;if(o.some(r=>r.length>300))return"Cada línea, hasta 300 caracteres.";if(o.some(r=>/[\u0000-\u001f\u007f]/.test(r)))return"Sin caracteres de control."}var zf=1200;function Ct(e){return JSON.stringify([e.rama,e.perfil,Oo(e.excluir)])}function Uf(e){return e.find(o=>o.marcado&&o.preview&&o.pedido_de!==Ct(o)&&!St(o.excluir))}function Vf(e){let o=e.find(r=>r.marcado&&St(r.excluir));return o?`${o.nombre}: ${St(o.excluir)}`:void 0}function _r(e){return`${new Intl.NumberFormat("es",{maximumFractionDigits:1}).format(e/1024/1024)} MB`}function Hf(e){let o=e.terceros.map(r=>`Entrarían ${r.archivos} archivos de ${r.patron}: casi siempre es código de terceros.`);return e.bytes_estimados>=e.tope_bytes*.8&&o.push(`El grafo pesaría unos ${_r(e.bytes_estimados)}, cerca del tope de ${_r(e.tope_bytes)}: sume exclusiones.`),e.entran||o.push("No entra ningún archivo de código: revise el perfil y las exclusiones."),o}function Gf(e){return`${e} ${e===1?"exclusión extra":"exclusiones extra"}`}function Kf(e,o){if(e.nuevo)return["nuevo en la ficha"];if(!o?.configurado)return e.marcado?["empieza a graficarse"]:[];if(!e.marcado)return o.activo?["deja de graficarse"]:[];let r=o.activo?[]:["vuelve a graficarse"],t=o.rama??o.rama_efectiva??"";e.rama!==t&&r.push(`rama: ${t||"la de GitLab por omisión"} → ${e.rama}`),e.perfil!==o.perfil&&r.push(`perfil: ${o.perfil} → ${e.perfil}`);let n=o.excluir??[],i=Oo(e.excluir);return n.join(`
`)!==i.join(`
`)&&r.push(`exclusiones extra: ${n.length} → ${i.length}`),r.length?r:["sin cambios"]}function Qf(e,o){return e!==void 0?`La última construcción tardó ${Ca(e)}.`:`Primera construcción${o===void 0?"":`, con ${o} archivos de código`}: de unos minutos a casi una hora en un repositorio grande.`}function Wf(e){return e.some(o=>o.marcado&&!o.grafo)?"esta_noche":"ahora"}function Yf(e){return e.filter(o=>o.marcado).length>=2}function Xf(e,o,r){let t={};for(let i of e){if(!i.marcado&&!i.configurado)continue;let s=Oo(i.excluir);t[i.repositorio]={activo:i.marcado,...i.rama?{rama:i.rama}:{},perfil:i.perfil,...s.length?{excluir:s}:{}}}let n=e.filter(i=>i.nuevo&&i.marcado).map(i=>i.repositorio);return{paso:4,...n.length?{nuevos:n}:{},repos:t,revision:o,construir:r}}var xn={HTTP_CALL:"Llamada HTTP",EVENT:"Evento",QUEUE:"Cola de mensajes",SHARED_DB:"Tabla compartida"};function Jf(e){let o={};return e.desde?.nodo||(o.desde="Elija el nodo de origen entre los que encuentra la búsqueda."),e.hacia?.nodo||(o.hacia="Elija el nodo de destino entre los que encuentra la búsqueda."),Object.hasOwn(xn,e.relacion)||(o.relacion="Elija la relación."),e.nota.trim().length>200&&(o.nota="Hasta 200 caracteres."),!o.desde&&!o.hacia&&e.desde?.repo===e.hacia?.repo&&e.desde?.nodo===e.hacia?.nodo&&(o.hacia="El destino es el mismo nodo que el origen."),o}function Zf(e,o){return{paso:5,contratos:{...e??{},manuales:o}}}function fs(e){let[o]=e;return o?{source:`${o.desde.repo}::${o.desde.nodo}`,target:`${o.hacia.repo}::${o.hacia.nodo}`}:void 0}var eg="/kb:contexto <la tarea>";function og({rows:e,loading:o,onChange:r}){let t=e.filter(s=>s.marcado),n=(s,l)=>r(e.map(d=>d.repositorio===s?{...d,rama:l}:d)),i=s=>r(e.map(l=>l.marcado&&l.ramas?.ramas.includes(s)?{...l,rama:s}:l));return a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Las ramas salen de GitLab. Viene elegida development cuando el repositorio la tiene; si no, la que GitLab usa por omisión.</p>
    ${o?a`<${U} label="Preguntando las ramas a GitLab" />`:null}
    ${t.map((s,l)=>{let d=`asistente-rama-${l}`,p=(s.ramas?.ramas??[]).map(c=>({value:c,label:c===s.ramas?.por_omision?`${c} (la de GitLab por omisión)`:c}));return a`<${E} key=${s.repositorio} id=${d} label=${s.nombre} hint=${s.ramas?`${s.ramas.ramas.length} ramas en GitLab`:"Todavía sin ramas"}>
        <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${z}
            id=${d}
            value=${s.rama}
            options=${s.ramas?.ramas.includes(s.rama)?p:[{value:"",label:"Elija una rama"},...p]}
            onChange=${c=>n(s.repositorio,c)}
            disabled=${!s.ramas}
            describedBy=${`${d}-hint`}
          />
          ${t.length>1&&s.rama?a`<${_} variant="ghost" size="sm" onClick=${()=>i(s.rama)}>Usar ${s.rama} en todos los que la tengan<//>`:null}
        </div>
      <//>`})}
  </div>`}function rg({rows:e,busy:o,builderOn:r,error:t,onChange:n,onPreview:i}){let s=e.filter(g=>g.marcado),[l,d]=$(s[0]?.repositorio??""),p=s.find(g=>g.repositorio===l)??s[0];if(!p)return null;let c=g=>n(e.map(x=>x.repositorio===p.repositorio?{...x,...g}:x)),u=St(p.excluir),f=p.preview,m=f?.ignore_propio?.filter(g=>!Oo(p.excluir).includes(g))??[],v=Object.entries(mt).map(([g,x])=>({value:g,label:x})),b=[{key:"ruta",label:"Carpeta",render:g=>a`<code>${g.ruta}</code>`},{key:"entran",label:"Entran",nowrap:!0,render:g=>String(g.entran)},{key:"salen",label:"Quedan afuera",nowrap:!0,render:g=>String(g.salen)},{key:"ejemplos",label:"Ejemplos",render:g=>a`${g.ejemplos.entran.map(x=>a`<span key=${x} class="block text-nota text-tenue">entra: ${x}</span>`)}
        ${g.ejemplos.salen.map(x=>a`<span key=${x} class="block text-nota text-tenue">afuera: ${x}</span>`)}`}];return a`<${so}
    id="asistente-ignore"
    label="Repositorios marcados"
    tabs=${s.map(g=>({key:g.repositorio,label:g.nombre}))}
    current=${p.repositorio}
    onChange=${d}
  >
    <div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
      <${E}
        id="asistente-perfil"
        label="Perfil"
        hint=${f&&f.perfil_detectado!==p.perfil?`Por sus archivos, el sugerido es «${mt[f.perfil_detectado]}».`:"El perfil deja afuera lo de terceros de cada tipo de proyecto."}
      >
        <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${z}
            id="asistente-perfil"
            value=${p.perfil}
            options=${v}
            onChange=${g=>c({perfil:g})}
            describedBy="asistente-perfil-hint"
          />
          ${f&&f.perfil_detectado!==p.perfil?a`<${_} variant="ghost" size="sm" onClick=${()=>c({perfil:f.perfil_detectado})}>Usar el sugerido<//>`:null}
        </div>
      <//>
      <${E} id="asistente-excluir" label="Exclusiones extra" hint="Una por línea, como en un .graphifyignore; se suman a las del perfil." error=${u}>
        <${ie}
          id="asistente-excluir"
          value=${p.excluir}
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
              <${_} variant="secondary" size="sm" onClick=${()=>c({excluir:[...Oo(p.excluir),...m].join(`
`)})}>Sumar estas líneas<//>
            </div>`:null}
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${_} variant="secondary" busy=${o} disabled=${!r||!!u} onClick=${()=>i(p)}>Calcular la vista previa<//>
      </div>
      ${r&&f&&!u&&p.preview_de!==Ct(p)?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" role="status">La vista previa es de antes del último cambio: se recalcula en un momento.</p>`:null}
      ${t?a`<${R} ...${t} />`:null}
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
              ${Hf(f).map(g=>a`<p key=${g}><${Z} tone="warn" dot>Atención<//> ${g}</p>`)}
              <${de} caption="Qué entra en el grafo, por carpeta" columns=${b} rows=${f.carpetas} rowKey=${g=>g.ruta} empty="La rama no tiene archivos de código." />`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">La vista previa cuenta los archivos de la rama sin construir nada: tarda unos segundos, o un par de minutos en un repositorio grande.</p>`}
    </div>
  <//>`}function tg({id:e,label:o,code:r,repos:t,value:n,error:i,onChange:s}){let[l,d]=$(n?.repo??t[0]??""),[p,c]=$(""),[u,f]=$([]),[m,v]=$(!1),[b,g]=$(void 0),x=async()=>{if(p.trim()){v(!0),g(void 0);try{let h=new URLSearchParams({project:r,repo:l,q:p.trim()}),y=await M.get(`/graphs/nodes?${h}`);f(y.nodos),y.nodos.length||g("Ningún nodo de ese grafo coincide: pruebe con otro nombre.")}catch(h){g(Le(h).detail??Le(h).title)}finally{v(!1)}}};return a`<fieldset class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo>
    <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">${o}</legend>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <label class="sr-only" for=${`${e}-repo`}>${o}: repositorio</label>
      <${z}
        id=${`${e}-repo`}
        value=${l}
        options=${t.map(h=>({value:h,label:h}))}
        onChange=${h=>{d(h),f([]),s(void 0)}}
      />
      <label class="sr-only" for=${`${e}-buscar`}>${o}: nombre del nodo</label>
      <${O}
        id=${`${e}-buscar`}
        value=${p}
        onInput=${c}
        placeholder="Nombre de una clase, función o archivo"
        invalid=${!!i}
        describedBy=${i?`${e}-error`:void 0}
      />
      <${_} variant="secondary" size="sm" busy=${m} disabled=${!p.trim()} onClick=${x}>Buscar<//>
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
  </fieldset>`}function ag({code:e,repos:o,manuales:r,onChange:t}){let[n,i]=$(void 0),[s,l]=$(void 0),[d,p]=$("QUEUE"),[c,u]=$(""),[f,m]=$({}),[v,b]=$(0),g=()=>{let h=Jf({...n?{desde:n}:{},...s?{hacia:s}:{},relacion:d,nota:c});if(m(h),Object.keys(h).length||!n||!s)return;let y={desde:{repo:n.repo,nodo:n.nodo},hacia:{repo:s.repo,nodo:s.nodo},relacion:d,...c.trim()?{nota:c.trim()}:{}};t([...r,y]),i(void 0),l(void 0),u(""),b(C=>C+1)},x=Object.entries(xn).map(([h,y])=>({value:h,label:y}));return a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    ${r.length?a`<ul class="grid gap-1 p-0 list-none">
            ${r.map((h,y)=>a`<li key=${`${h.desde.repo}::${h.desde.nodo}->${h.hacia.repo}::${h.hacia.nodo}:${h.relacion}`}>
                <code>${h.desde.repo}::${h.desde.nodo}</code> → <code>${h.hacia.repo}::${h.hacia.nodo}</code>
                <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota"> (${xn[h.relacion]}${h.nota?`: ${h.nota}`:""})</span>
                <${_} variant="ghost" size="sm" onClick=${()=>t(r.filter((C,k)=>k!==y))}>Quitar<//>
              </li>`)}
          </ul>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Todavía no hay contratos a mano.</p>`}
    <div key=${v} class="group/grid grid items-start gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(19rem,_100%),_1fr))]">
      <${tg} id="contrato-desde" label="Desde" code=${e} repos=${o} value=${n} error=${f.desde} onChange=${i} />
      <${tg} id="contrato-hacia" label="Hacia" code=${e} repos=${o} value=${s} error=${f.hacia} onChange=${l} />
    </div>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${E} id="contrato-relacion" label="Relación" error=${f.relacion}>
        <${z} id="contrato-relacion" value=${d} options=${x} onChange=${p} />
      <//>
      <${E} id="contrato-nota" label="Nota (opcional)" error=${f.nota}>
        <${O} id="contrato-nota" value=${c} onInput=${u} maxLength=${200} placeholder="por ejemplo: cola de pedidos" />
      <//>
    </div>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} variant="secondary" onClick=${g}>Agregar el contrato<//>
    </div>
  </div>`}function ng({rows:e,busy:o,builderOn:r,onChange:t,onProbe:n}){let[i,s]=$(""),[l,d]=$(void 0),p=()=>{let u=Nf(e,i);if("error"in u){d(u.error);return}d(void 0),s(""),t(u.rows)},c=(u,f)=>t(e.map((m,v)=>v===u?{...m,marcado:f}:m));return a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Marque los repositorios que el constructor va a graficar. «Probar GitLab» comprueba, con la credencial del grupo de cada
      uno, que GitLab responde; sin eso no se puede seguir.
    </p>
    <ul class="grid gap-1 p-0 list-none">
      ${e.map((u,f)=>{let m=u.probe?ms(u.probe.estado):void 0;return a`<li key=${u.repositorio} class="grid gap-1 py-2 border-b border-linea last:border-0">
          <${Ne} id=${`asistente-repo-${f}`} checked=${u.marcado} onChange=${v=>c(f,v)} label=${u.nombre} />
          <span class="block text-nota text-tenue">${u.repositorio}${u.nuevo?" · nuevo: se suma a la ficha al guardar":""}</span>
          <span class="block text-nota text-tenue">${u.credencial?`credencial de ${u.credencial}`:"sin credencial del panel que lo cubra"}</span>
          ${m?a`<span><${Z} tone=${m.tone} dot>${m.label}<//>${u.probe?.estado==="sin_credencial"||u.probe?.estado==="rechazada"?a` <${W} to="/grafos?pestana=credenciales">Cargar o reemplazar la credencial<//>`:null}</span>
                ${u.probe?.mensaje&&u.probe.estado!=="responde"?a`<span class="block text-nota text-tenue">${u.probe.mensaje}</span>`:null}`:null}
        </li>`})}
    </ul>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} variant="secondary" busy=${o} disabled=${!r||!e.some(u=>u.marcado)} onClick=${n}>Probar GitLab<//>
    </div>
    <${E} id="asistente-nuevo" label="Agregar un repositorio" hint="Su dirección https; se suma a la ficha del proyecto al guardar." error=${l}>
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${O}
          id="asistente-nuevo"
          value=${i}
          onInput=${u=>{s(u),d(void 0)}}
          placeholder="https://gitlab.viamatica.com/grupo/repositorio.git"
          invalid=${!!l}
          describedBy=${`asistente-nuevo-hint${l?" asistente-nuevo-error":""}`}
        />
        <${_} variant="secondary" disabled=${!i.trim()} onClick=${p}>Agregar<//>
      </div>
    <//>
  </div>`}function ig({current:e,reached:o,skip:r=[],onOpen:t}){return a`<ol class="flex flex-wrap gap-1.5 p-0 list-none" aria-label="Pasos del asistente">
    ${Vr.filter(n=>!r.includes(n.paso)).map(n=>{let i=n.paso===e?"actual":n.paso<=o?"hecho":"pendiente",s=`${n.paso}. ${n.label}`;return a`<li key=${n.paso} class=${i==="actual"?"px-2.5 py-1 border rounded-lg border-accion bg-accion-tenue font-semibold":i==="pendiente"?"px-2.5 py-1 border rounded-lg border-linea bg-superficie text-suave":"px-2.5 py-1 border rounded-lg border-linea bg-superficie"}>
        ${i==="hecho"?a`<${_} variant="ghost" size="sm" onClick=${()=>t(n.paso)}>${s}<//>`:a`<span aria-current=${i==="actual"?"step":void 0}>${s}</span>`}
      </li>`})}
  </ol>`}var sg=75e3,vy=11*6e4;function hy(e){let{title:o,detail:r,problems:t,requestId:n}=Le(e);return{title:o,...r?{detail:r}:{},...t?.length?{problems:t}:{},...n?{requestId:n}:{}}}function lg({code:e,onClose:o,onOpenContracts:r}){let t=D(`/graphs/wizard/${e}`);return t.error?a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${R} ...${t.error} onRetry=${t.reload} />
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} variant="ghost" onClick=${o}>Cerrar el asistente<//></div>
    </section>`:t.data?a`<${_y} code=${e} view=${t.data} onClose=${o} onOpenContracts=${r} />`:a`<${U} label="Abriendo el asistente" />`}function _y({code:e,view:o,onClose:r,onOpenContracts:t}){let[n,i]=$(()=>Mf(o)),[s,l]=$(()=>Math.min(Math.max(o.paso,1),6)),[d,p]=$(o.paso),[c,u]=$(void 0),[f,m]=$(null),[v,b]=$(void 0),[g,x]=$(()=>Pa(o.revision)),[h,y]=$(void 0),C=h??Wf(n),[k,w]=$(o.paso>=4),[K,I]=$(o.contratos?.manuales??[]),[q,T]=$(void 0),[G,A]=$(""),[S,N]=$(void 0),[F,oe]=$(()=>fs(o.contratos?.manuales??[])??{source:"",target:""}),[ge,j]=$(void 0),Q=o.constructor.corre,se=n.filter(H=>H.marcado),_e=new Map(o.repos.map(H=>[H.repositorio,H])),B=Yf(n),ne=D(s>=4?"/graphs":null),Ae=ne.data?.grafos.filter(H=>H.proyecto===e)??[];tr(s===4&&k&&Rr(ne.data&&{...ne.data,grafos:Ae},void 0),ne.reload,15e3);let Ee=[...new Set(Ae.filter(H=>H.grafo&&H.repo!=="_contratos").map(H=>H.repo))],be=async(H,pe)=>{u(H),m(null);try{await pe()}catch(Fe){m(hy(Fe))}finally{u(void 0)}},Ge=H=>{i(H),b(void 0)},ho=()=>be("probar",async()=>{let H=await M.post(`/graphs/wizard/${e}/repos/test`,{repositorios:se.map(Fe=>Fe.repositorio)},{timeoutMs:sg}),pe=new Map(H.resultados.map(Fe=>[zo(Fe.repositorio),Fe]));Ge(n.map(Fe=>pe.has(zo(Fe.repositorio))?{...Fe,probe:pe.get(zo(Fe.repositorio))}:Fe))});Y(()=>{if(s!==2||!Q)return;let H=n.filter(pe=>pe.marcado&&!pe.ramas);H.length&&be("ramas",async()=>{let pe=await Promise.all(H.map(async ro=>{let no=new URLSearchParams({repositorio:ro.repositorio});return await M.get(`/graphs/wizard/${e}/branches?${no}`,{timeoutMs:sg})})),Fe=new Map(pe.map(ro=>[zo(ro.repositorio),ro]));i(ro=>ro.map(no=>{let Mo=Fe.get(zo(no.repositorio));return Mo?{...no,ramas:Mo,rama:Mo.ramas.includes(no.rama)?no.rama:Mo.sugerida??""}:no}))})},[s]);let _o=H=>{let pe=Ct(H);return i(Fe=>Fe.map(ro=>ro.repositorio===H.repositorio?{...ro,pedido_de:pe}:ro)),be(`vista:${H.repositorio}`,async()=>{let Fe=await M.post(`/graphs/wizard/${e}/preview`,{repositorio:H.repositorio,rama:H.rama,perfil:H.perfil,excluir:Oo(H.excluir)},{timeoutMs:vy});i(ro=>ro.map(no=>no.repositorio===H.repositorio?{...no,preview:Fe,preview_de:pe}:no))})};Y(()=>{if(s!==3||!Q||c)return;let H=Uf(n);if(!H)return;let pe=setTimeout(()=>{_o(H)},zf);return()=>clearTimeout(pe)},[s,n,c]);let L=()=>be("guardar",async()=>{await M.put(`/graphs/wizard/${e}`,Xf(n,Ia(g),C)),w(!0),p(H=>Math.max(H,4)),i(H=>H.map(pe=>({...pe,nuevo:!1,configurado:pe.configurado||pe.marcado}))),V({kind:"ok",title:"Configuración guardada",detail:C==="ahora"?"El constructor empieza en su próximo minuto.":`El constructor construye de ${o.ventana.desde} a ${o.ventana.hasta}.`}),ne.reload()});Y(()=>{s===5&&be("contratos",async()=>{T(await M.post("/graphs/contracts/preview",{project:e}))})},[s]);let te=()=>be("guardar-contratos",async()=>{await M.put(`/graphs/wizard/${e}`,Zf(o.contratos,K)),V({kind:"ok",title:"Contratos guardados",detail:"El constructor rearma la capa en su próximo minuto."}),oe(H=>H.source.trim()||H.target.trim()?H:fs(K)??H),p(H=>Math.max(H,5)),l(6)}),$e=()=>be("consultar",async()=>{let H=await M.post("/graphs/query",{project:e,query:G.trim()});N(H.texto)}),je=()=>be("camino",async()=>{let H=await M.post("/graphs/path",{project:e,source:F.source.trim(),target:F.target.trim()});j(H.texto)}),He=()=>be("terminar",async()=>{await M.put(`/graphs/wizard/${e}`,{paso:6}),r()}),To=H=>H+1===5&&!B?6:H+1,nr=H=>H-1===5&&!B?4:H-1,At=()=>{let H=s===1?jf(n):s===2?Ff(n):s===3?Vf(n):void 0;if(b(H),H)return;let pe=To(s);p(Fe=>Math.max(Fe,pe)),l(pe)},Rt=H=>{b(void 0),l(H)},yr=Da(g);return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="asistente-titulo">
    <div class="group/actions flex flex-wrap items-center gap-2 justify-between group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${P} level=${2} id="asistente-titulo">Configurar paso a paso<//>
      <${_} variant="ghost" size="sm" onClick=${r}>Cerrar el asistente<//>
    </div>
    <${ig} current=${s} reached=${d} skip=${B?[]:[5]} onOpen=${Rt} />
    ${Q?null:a`<p class="text-nota">
            <${Z} tone="warn" dot>Constructor apagado<//> El asistente le pregunta a GitLab a través del constructor: enciéndalo en <${W} to="/grafos?pestana=constructor">Sistema → Grafos<//> para probar los repositorios, ver sus ramas y la vista previa.
          </p>`}
    ${f?a`<${R} ...${f} />`:null}

    ${s===1?a`<${ng} rows=${n} busy=${c==="probar"} builderOn=${Q} onChange=${Ge} onProbe=${ho} />`:null}
    ${s===2?a`<${og} rows=${n} loading=${c==="ramas"} onChange=${Ge} />`:null}
    ${s===3?a`<${rg}
            rows=${n}
            busy=${c?.startsWith("vista:")??!1}
            builderOn=${Q}
            error=${null}
            onChange=${Ge}
            onPreview=${_o}
          />`:null}
    ${s===4?a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            <ul class="grid gap-1 p-0 list-none" aria-label="Lo que se guarda">
              ${n.filter(H=>H.marcado||H.configurado).map(H=>{let pe=Ae.find(Fe=>Fe.repo===H.nombre)?.ultima_construccion_ms;return a`<li key=${H.repositorio}>
                    <strong>${H.nombre}</strong>
                    ${H.marcado?a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota"> · rama ${H.rama} · perfil ${H.perfil} · ${Gf(Oo(H.excluir).length)}${H.preview?` · unos ${_r(H.preview.bytes_estimados)}`:""}</span>`:null}
                    <span class="block text-nota text-tenue">${Kf(H,_e.get(H.repositorio)).join(" · ")}</span>
                    ${H.marcado?a`<span class="block text-nota text-tenue">${Qf(pe,H.preview?.entran)}</span>`:null}
                  </li>`})}
            </ul>
            <div class="group/grid grid items-start gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(19rem,_100%),_1fr))]">
              <${E} id="asistente-revision" label="Cuándo se revisa" hint="Cada cierto tiempo, el constructor pregunta a GitLab y construye solo lo que cambió.">
                <${z}
                  id="asistente-revision"
                  value=${g.modo}
                  options=${Object.entries(La).map(([H,pe])=>({value:H,label:pe}))}
                  onChange=${H=>x(pe=>({...pe,modo:H}))}
                  describedBy="asistente-revision-hint"
                />
              <//>
              ${g.modo==="periodica"?a`<${E} id="asistente-minutos" label="Cada cuántos minutos" hint="Vacío: los del constructor." error=${yr}>
                      <${O}
                        id="asistente-minutos"
                        type="number"
                        min="1"
                        max="1440"
                        value=${g.minutos}
                        onInput=${H=>x(pe=>({...pe,minutos:H}))}
                        invalid=${!!yr}
                        describedBy="asistente-minutos-hint"
                      />
                    <//>`:null}
              <${E}
                id="asistente-construir"
                label="Cuándo construir"
                hint="Con un repositorio que todavía no tiene grafo, esta noche por omisión: la primera construcción de uno grande puede tardar casi una hora."
              >
                <${z}
                  id="asistente-construir"
                  value=${C}
                  options=${[{value:"ahora",label:"Ahora"},{value:"esta_noche",label:`Esta noche (de ${o.ventana.desde} a ${o.ventana.hasta})`}]}
                  onChange=${H=>y(H==="esta_noche"?"esta_noche":"ahora")}
                  describedBy="asistente-construir-hint"
                />
              <//>
            </div>
            <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
              <${_} busy=${c==="guardar"} disabled=${!!yr} onClick=${L}>${k?"Guardar de nuevo":"Guardar y construir"}<//>
            </div>
            ${k?a`<${P} level=${3}>Avance<//>
                    ${ne.data?a`<${zr} rows=${Ae} now=${Date.now()} showProject=${!1} empty="Todavía no hay grafos: el constructor los trae en su próximo minuto." />`:a`<${U} label="Cargando el avance" />`}`:null}
          </div>`:null}
    ${s===5?a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
              Las reglas automáticas unen los repositorios por las variables con la URL de cada servicio, las rutas del gateway y el proxy del
              front. Esto es lo que encuentran hoy, con lo último que leyó el constructor:
            </p>
            <${yn} preview=${q} loading=${c==="contratos"} now=${Date.now()} />
            ${t?a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} variant="ghost" size="sm" onClick=${t}>Editar las reglas en la pestaña Contratos<//></div>`:null}
            <${P} level=${3}>Contratos a mano<//>
            <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Lo que las reglas no ven, como una cola, un evento o una tabla que dos repositorios usan, se declara aquí, entre nodos que existen en los grafos.</p>
            ${Ee.length?a`<${ag} code=${e} repos=${Ee} manuales=${K} onChange=${I} />`:a`<p class="text-nota">Los contratos a mano se declaran cuando los repositorios tienen su grafo: vuelva cuando termine la construcción.</p>`}
            <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
              <${_} busy=${c==="guardar-contratos"} onClick=${te}>Guardar los contratos y seguir<//>
            </div>
          </div>`:null}
    ${s===6?a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            <${E} id="asistente-consulta" label="Una pregunta al grafo" hint="Nombres de clases, funciones o archivos del proyecto, como los usaría un agente.">
              <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
                <${O} id="asistente-consulta" value=${G} onInput=${A} placeholder=${se[0]?.nombre??""} describedBy="asistente-consulta-hint" />
                <${_} variant="secondary" busy=${c==="consultar"} disabled=${G.trim().length<2} onClick=${$e}>Consultar el grafo<//>
              </div>
            <//>
            ${S?a`<pre class="max-h-80 overflow-y-auto"><code>${S}</code></pre>`:null}
            ${Ee.length>=2?a`<${E} id="asistente-desde" label="Un camino entre dos repositorios" hint="Ids exactos (repositorio::nodo) o nombres; cruza por los contratos.">
                      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
                        <${O} id="asistente-desde" value=${F.source} onInput=${H=>oe(pe=>({...pe,source:H}))} placeholder="desde" describedBy="asistente-desde-hint" />
                        <label class="sr-only" for="asistente-hacia">Hacia</label>
                        <${O} id="asistente-hacia" value=${F.target} onInput=${H=>oe(pe=>({...pe,target:H}))} placeholder="hacia" />
                        <${_} variant="secondary" busy=${c==="camino"} disabled=${!F.source.trim()||!F.target.trim()} onClick=${je}>Buscar el camino<//>
                      </div>
                    <//>
                    ${ge?a`<pre class="max-h-80 overflow-y-auto"><code>${ge}</code></pre>`:null}`:null}
            <p>En Claude Code, dentro de un repositorio del proyecto, el contexto de una tarea ya consulta este grafo (MCP kb-grafos):</p>
            <${ao} id="asistente-comando" label="Comando" value=${eg} />
            <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
              <${_} busy=${c==="terminar"} onClick=${He}>Terminar<//>
            </div>
          </div>`:null}

    ${v?a`<p class="text-nota font-medium text-error animate-cae" role="alert">${v}</p>`:null}
    <div class="group/actions flex flex-wrap items-center gap-2 justify-between group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      ${s>1?a`<${_} variant="secondary" onClick=${()=>Rt(nr(s))}>Atrás<//>`:a`<span></span>`}
      ${s<=3||s===4&&k?a`<${_} onClick=${At}>Siguiente<//>`:null}
    </div>
  </section>`}function dg({code:e,graphs:o,onOpenContracts:r}){let[t,n]=$(!1),i=D(t?null:"/graphs/config"),l=D(t?null:`/graphs/wizard/${e}`).data?.paso??1,d=l>1&&l<Vr.length?Vr.find(b=>b.paso===l):void 0,p=o.data?.grafos.filter(b=>b.proyecto===e)??[];tr(Rr(o.data&&{...o.data,grafos:p},void 0),o.reload,15e3);let c=hn(o.reload),u=i.data?.proyectos[e],f=p.some(b=>b.activo&&b.repo!=="_contratos"),m=xe(async b=>{await M.put(`/graphs/config/proyectos/${e}`,bc(b.rows,u?.contratos,Ia(b.revision))),V({kind:"ok",title:"Configuración guardada",detail:"El constructor la toma en su próximo minuto."}),i.reload(),o.reload()});if(t)return a`<${lg} code=${e} onClose=${()=>{n(!1),o.reload()}} onOpenContracts=${r} />`;let v=!p.some(b=>b.grafo);return a`<section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="proyecto-grafos">
      <div class="group/actions flex flex-wrap items-center gap-2 justify-between group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${P} level=${2} id="proyecto-grafos">Grafos del proyecto<//>
        <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${_} variant=${v||d?"primary":"secondary"} onClick=${()=>n(!0)}>Configurar paso a paso<//>
          ${f?a`<${_} variant="secondary" busy=${c.busyKey===`proyecto:${e}`} onClick=${()=>c.updateProject(e)}>Actualizar el proyecto<//>`:null}
        </div>
      </div>
      ${d?a`<p class="text-nota">
              El asistente quedó en el paso ${d.paso} de ${Vr.length}, «${d.label}»: «Configurar paso a paso» sigue desde ahí.
            </p>`:null}
      ${o.error?a`<${R} ...${o.error} onRetry=${o.reload} />`:null}
      ${o.data?a`<${zr}
              rows=${p}
              now=${Date.now()}
              showProject=${!1}
              busyKey=${c.busyKey}
              onUpdate=${c.update}
              onRebuild=${c.rebuild}
              onRemove=${c.askRemove}
              empty="El proyecto todavía no tiene grafos ni repositorios activos."
            />`:a`<${U} label="Cargando los grafos" />`}
    </section>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="proyecto-grafos-config">
      <${P} level=${2} id="proyecto-grafos-config">Qué grafica el constructor<//>
      ${i.error?a`<${R} ...${i.error} onRetry=${i.reload} />`:null}
      ${i.data?u?.repos.length?a`<${Bf}
                key=${JSON.stringify([u.repos,u.revision??null])}
                initial=${fc(u.repos)}
                initialRevision=${Pa(u.revision)}
                interval=${i.data.constructor.intervaloMinutos}
                profiles=${i.data.contenido_perfiles}
                busy=${m.busy}
                error=${m.failure?.error??null}
                onSubmit=${m.submit}
              />`:a`<${Pe} title="La ficha del proyecto no lista repositorios.">Agréguelos en la ficha para graficarlos.<//>`:i.loading?a`<${U} label="Cargando la configuración" />`:null}
    </section>
    ${c.dialog}`}var gs=[{key:"ficha",label:"Ficha"},{key:"modulos",label:"Módulos"},{key:"documentos",label:"Documentos"},{key:"basedatos",label:"Base de datos"},{key:"historial",label:"Historial"},{key:"grafos",label:"Grafos"}],bs={key:"contratos",label:"Contratos"},yy=30,$s=200;function pg({params:e}){let o=e.codigo??"",r=Qe.test(o),t=`/projects/${o}`,[n,i]=$("ficha"),s=ye(),l=le(s?.user.role??"","admin"),d=D(r?t:null),p=D(r&&n==="modulos"?`${t}/modules`:null),c=D(r&&n==="documentos"?`/documents?project=${o}&limit=${$s}`:null),u=bn(r&&n==="historial"?`${t}/history`:null,yy),f=D(r&&l?"/graphs":null),m=l?f.data&&sc(f.data.grafos,o)?[...gs,bs]:gs:gs.filter(h=>h.key!=="grafos");if(!r)return a`<${J} title="Proyecto">
      <${Pe} title="No existe ese proyecto."><${W} to="/proyectos">Volver a Proyectos<//><//>
    <//>`;let v=(h,y,C)=>h.error?a`<${R} ...${h.error} onRetry=${h.reload} />`:h.data?C(h.data):a`<${U} label=${y} />`,b=d.data,g=null;if(b&&n==="ficha"&&(g=a`<${Cf} overview=${b} />`),n==="modulos"&&(g=a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        ${l?a`<${W} to=${`/proyectos/${o}/modulos/nuevo`} variant="secondary">Nuevo módulo<//>`:null}
        <${W} to=${Lo("/entradas/nueva",{proyecto:o})} variant="secondary">Nueva entrada<//>
      </div>
      ${v(p,"Cargando los módulos",h=>a`<${Sf} modules=${h} />`)}`),n==="documentos"&&(g=a`${l?a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${W} to=${Lo("/documentos/nuevo",{proyecto:o})} variant="secondary">Registrar documento<//></div>`:null}
      ${v(c,"Cargando los documentos",h=>a`<${Va} documents=${h.documentos} empty="El proyecto todavía no tiene documentos." />
          ${h.total>$s?a`<p class="text-suave text-nota group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
                  Se muestran ${$s} de ${h.total}: <${W} to=${Lo("/documentos",{proyecto:o})}>vea todos los del proyecto en Documentos<//>.
                </p>`:null}`)}`),n==="basedatos"&&(g=a`<${If} code=${o} admin=${l} />`),n==="grafos"&&l){let h=m.includes(bs)?()=>i("contratos"):void 0;g=a`<${dg} code=${o} graphs=${f} onOpenContracts=${h} />`}n==="contratos"&&m.includes(bs)&&(g=a`<${Af} code=${o} />`),n==="historial"&&(g=a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Los commits que tocaron la carpeta del proyecto, del más reciente al más antiguo. Lo que cambió cada uno se ve en su entrada.</p>
      ${v(u,"Cargando el historial",h=>a`<${mn} commits=${h.commits} />
          ${u.hasMore?a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} variant="secondary" busy=${u.busy} onClick=${()=>u.more()}>Ver más<//></div>`:null}`)}`);let x=b&&l?a`<${W} to=${`/entradas/${b.ficha.id}?editar=campos`} variant="secondary">Editar la ficha<//>`:null;return a`<${J}
    title=${b?`${b.ficha.titulo} (${o})`:o}
    badges=${b?a`<${ko} value=${b.ficha.frontmatter.estado_proyecto} />`:null}
    mark=${b?a`<${Cr} code=${o} family=${String(b.ficha.frontmatter.familia??"")} size="lg" />`:void 0}
    actions=${x}
  >
    ${d.error?a`<${R} ...${d.error} onRetry=${d.reload} />`:null}
    ${b?a`<${so} id="proyecto" label="Partes del proyecto" tabs=${m} current=${n} onChange=${i}>${g}<//>`:d.loading?a`<${U} label="Cargando el proyecto" />`:null}
  <//>`}function xy({project:e}){let o=Ir(e);return o?a`<${Z} tone="warn" dot>${o} por verificar<//>`:a`<${Z} tone="ok" dot>Al día<//>`}function wy({project:e}){let o=go(Po,r=>r.pinned.some(t=>t.codigo===e.codigo));return a`<button type="button" class="inline-flex items-center justify-center w-7 h-7 border-0 rounded-lg bg-transparent text-tenue hover:bg-hundido hover:text-tinta aria-pressed:text-accion aria-pressed:[&_path]:fill-accion-tenue" aria-pressed=${o?"true":"false"} aria-label=${`Fijar ${e.titulo} en el menú`} title=${o?"Quitar del menú":"Fijar en el menú"} onClick=${()=>Xl(e)}><${Ce} name="fijar" /></button>`}var ky=[{key:"proyecto",label:"Proyecto",sort:e=>e.titulo,render:e=>a`<${Ke} to=${`/proyectos/${e.codigo}`} title=${e.titulo} id=${mu(e)} mark=${a`<${Cr} code=${e.codigo} family=${e.familia} />`} />`},{key:"familia",label:"Familia",nowrap:!0,sort:e=>e.familia??"",render:e=>e.familia??"—"},{key:"modulos",label:"Módulos",numeric:!0,sort:e=>e.modulos??0,render:e=>e.modulos??"—"},{key:"documentos",label:"Documentos",numeric:!0,sort:e=>e.documentos??0,render:e=>e.documentos??"—"},{key:"estado",label:"Estado",nowrap:!0,sort:e=>Ir(e),render:e=>a`<${xy} project=${e} />`},{key:"actualizado",label:"Actualizado",nowrap:!0,sort:e=>e.actualizado??"",render:e=>fe(e.actualizado)},{key:"fijar",label:"Fijar",nowrap:!0,render:e=>a`<${wy} project=${e} />`}];function cg({projects:e,empty:o}){return a`<${de}
    caption="Proyectos"
    columns=${ky}
    rows=${e}
    rowKey=${r=>r.codigo}
    pageSize=${25}
    start=${{key:"actualizado",down:!0}}
    empty=${o}
  />`}function Ey(e,o){return e.length?o.text.trim()||o.familia?"Ningún proyecto de esta pestaña coincide con los filtros.":o.tab==="pendientes"?"Ningún proyecto tiene entradas por verificar.":"Todos los proyectos tienen entradas por verificar.":"Todavía no hay proyectos registrados."}function ug(){let e=D("/projects"),o=D("/config"),[r,t]=vo("proyectos",{tab:"todos",text:""}),n=e.data??[],i=pu(n),s=fu(n,r),l=!!(r.familia||r.text||r.area||r.criticidad);return a`<${J}
    help=${Me("/proyectos")}
    title="Proyectos"
    description="Los proyectos de la base de conocimiento, con sus módulos, sus documentos y las entradas que falta verificar."
    actions=${a`<${W} to="/proyectos/nuevo" variant="primary">Nuevo proyecto<//>`}
  >
    ${e.error?a`<${R} ...${e.error} onRetry=${e.reload} />`:null}
    ${e.data?a`<div class="group/tiles-vivas grid grid-cols-2 gap-2.5 overflow-visible border-linea border-0 rounded-none bg-transparent [grid-template-columns:repeat(auto-fill,_minmax(max(10rem,_25%),_1fr))] shadow-none @min-[40rem]:grid-cols-4 [&:has(>_:only-child)]:w-fit [&:has(>_:only-child)]:[grid-template-columns:minmax(12rem,_max-content)]">
              <${De} icon="proyectos" section="proyectos" label="Proyectos" value=${i.proyectos} />
              <${De} icon="caja" section="grafos" label="Módulos" value=${i.modulos} />
              <${De} icon="documentos" section="documentos" label="Documentos" value=${i.documentos} />
              <${De} icon="verificacion" section="verificacion" label="Por verificar" value=${i.pendientes} tone=${i.pendientes?"warn":"ok"} to="/verificacion" />
            </div>
            <div class="group/listing p-0 border rounded-xl border-linea/70 bg-superficie shadow-suave [&_[role=tabpanel]]:gap-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
              <${so}
                id="proyectos"
                label="Proyectos según su verificación"
                tabs=${uu(n)}
                current=${r.tab}
                onChange=${d=>t({...r,tab:d})}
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
                      onInput=${d=>t({...r,text:d.currentTarget.value})}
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
                      onChange=${d=>t({...r,familia:d})}
                      options=${[{value:"",label:"Todas las familias"},...Qa(n).map(d=>({value:d,label:d}))]}
                    />
                  </div>
                  <div>
                    <label class="sr-only" for="proyectos-area">Todas las áreas</label>
                    <${z}
                      id="proyectos-area"
                      value=${r.area??""}
                      onChange=${d=>t({...r,area:d})}
                      options=${[{value:"",label:"Todas las áreas"},...Xo(o.data?.areas).slice(1)]}
                    />
                  </div>
                  <div>
                    <label class="sr-only" for="proyectos-criticidad">Cualquier criticidad</label>
                    <${z}
                      id="proyectos-criticidad"
                      value=${r.criticidad??""}
                      onChange=${d=>t({...r,criticidad:d})}
                      options=${[{value:"",label:"Cualquier criticidad"},...Pr.slice(1)]}
                    />
                  </div>
                  ${l?a`<${_} variant="ghost" size="sm" onClick=${()=>t({tab:r.tab,text:""})}>Quitar los filtros<//>`:null}
                </div>
                <${cg} projects=${s} empty=${Ey(n,r)} />
                <p class="px-4 py-2 border-t border-linea text-nota text-suave" aria-live="polite">Mostrando ${s.length} de ${X(n.length,"proyecto","proyectos")}</p>
              <//>
            </div>`:e.loading?a`<${U} label="Cargando los proyectos" />`:null}
  <//>`}function mg({difference:e,canRefresh:o,busy:r,onRefresh:t}){return a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
    <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">El contenido de la entrada cambió desde la propuesta</p>
    <p class="mt-0.5 text-nota">
      ${tm(e)} Aprobarla ahora fallaría:${" "}
      ${o?"actualícela sobre la versión actual y revise otra vez el cambio.":"pida a un revisor o a quien la hizo que la actualice."}
    </p>
    ${o?a`<div class="flex gap-2 mt-2.5"><${_} variant="secondary" busy=${r} onClick=${t}>Actualizar la propuesta<//></div>`:null}
  </div>`}var Sy={pendiente:{tone:"warn",label:"Pendiente"},aprobada:{tone:"ok",label:"Aprobada"},rechazada:{tone:"neutral",label:"Rechazada"}};function wn({value:e}){let o=typeof e=="string"?Sy[e]:void 0;return o?a`<${Z} tone=${o.tone} dot>${o.label}<//>`:String(e??"—")}function vs(e,o){let r=pr(e.body).find(t=>t.title===o)?.content??"";return r&&r!=="_Pendiente._"?r:""}function hs(e){return a`<span class="flex flex-wrap gap-x-2 gap-y-1">${e.map(o=>a`<span key=${o}><${Be} id=${o} /></span>`)}</span>`}function Cy({proposal:e}){let o=om(e.body);if(!o)return a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">La propuesta no trae la entrada a crear: el servidor no podrá aplicarla.</p>`;let r=[{label:"Tipo",value:ze(o.tipo)},{label:"Título",value:o.titulo},{label:"Origen",value:me("origen",e.frontmatter.origen_propuesto)},...o.estado?[{label:"Estado",value:me("estado",o.estado)}]:[],...o.modulo?[{label:"Módulo",value:a`<${Be} id=${o.modulo} />`}]:[],...o.afecta?.length?[{label:"Afecta a",value:hs(o.afecta)}]:[],...o.relacionados?.length?[{label:"Relacionados",value:hs(o.relacionados)}]:[],...Object.entries(o.campos??{}).map(([t,n])=>({label:Xe(t),value:me(t,n)}))];return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none"><${ve} items=${r} /></div>
    ${Object.entries(o.secciones??{}).map(([t,n])=>a`<section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" key=${t}>
        <${P} level=${3}>${t}<//>
        ${hr({text:n})}
      </section>`)}
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Al aprobarla, la entrada se crea a nombre de quien la propuso, con verificación pendiente; el ID y las fechas se asignan en ese momento.</p>`}function Ty({proposal:e,target:o}){let{frontmatter:r}=e,t=r.tipo_cambio;if(t==="crear")return a`<${Cy} proposal=${e} />`;if(t==="reemplazar_cuerpo"){if(e.truncated)return a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">
        La propuesta supera el millón de caracteres y no se muestra aquí. Su archivo en el vault es <code class="wrap-anywhere">${e.ruta}</code>.
      </p>`;let n=em(e.body);if(n===void 0)return a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">La propuesta no trae el bloque con el contenido propuesto: el servidor no podrá aplicarla.</p>`;let i=a`<section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0"><${P} level=${3}>Cómo queda<//>${hr({text:n})}</section>`;return o&&!o.truncated?a`<${Nr} title="El contenido de la entrada, del actual al propuesto" diff=${sm(o.body,n)} truncated=${!1} />${i}`:i}if(t==="renombrar"||t==="mover"){let n=t==="renombrar";return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${ve}
        items=${n?[...o?[{label:"Título actual",value:String(o.frontmatter.titulo??"—")}]:[],{label:"Título nuevo",value:String(r.nuevo_titulo??"—")}]:[...o?[{label:"Módulo actual",value:me("modulo",o.frontmatter.modulo)}]:[],{label:"Módulo de destino",value:typeof r.destino_modulo=="string"?a`<${Be} id=${r.destino_modulo} />`:"—"}]}
      />
    </div>
    ${n?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">El archivo conserva su nombre, que empieza con el ID; el título anterior queda como alias.</p>`:null}`}if(t==="eliminar"){let n=o?.links.in??[];return a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">Al aprobarla, la entrada se borra del vault; si es un documento, también su archivo. El historial de git conserva los dos.</p>
      ${n.length?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">
                ${n.length===1?"Una entrada enlaza":`${n.length} entradas enlazan`} a esta: al eliminarla, sus enlaces quedan rotos. Una
                propuesta de archivar la retira sin romperlos.
              </p>
              <p>${hs(n)}</p>`:null}`}if(t==="archivar")return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
        <${ve}
          items=${[...o?[{label:"Estado actual",value:me("estado",o.frontmatter.estado)}]:[],{label:"Estado nuevo",value:"archivado"}]}
        />
      </div>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
        Al aprobarla, la entrada sale de las búsquedas y de las listas por omisión; sigue en el vault, en el panel y en el historial, y «Volver a esta
        versión» la recupera.
      </p>`;if(t==="cambiar_campos"){let n=rm(e.body);return n?a`<${fn} rows=${sn(n,o?.frontmatter)} caption="Cambios de campos propuestos" />
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Al aprobarla se aplican sobre la versión de la entrada de ese momento, con las mismas reglas que al editarla.</p>`:a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">La propuesta no trae los cambios de campos: el servidor no podrá aplicarla.</p>`}if(t==="retirar"||t==="reactivar"){let n=t==="retirar",i=r.reemplazo;return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
        <${ve}
          items=${[...o?[{label:"Estado actual",value:me("estado",o.frontmatter.estado)}]:[],{label:"Estado nuevo",value:n?"obsoleto":"vigente"},...n?[{label:"La reemplaza",value:typeof i=="string"?a`<${Be} id=${i} />`:"Ninguna entrada"}]:[]]}
        />
      </div>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
        ${n?"Al aprobarla, la entrada sale de las búsquedas y de las listas; quien la pida por su ID lee cuál la reemplaza, y esa la nombra en «Reemplaza a».":"Al aprobarla, la entrada vuelve a las búsquedas y a las listas, y la que la reemplazaba deja de nombrarla."}
      </p>`}if(t==="marcar_restringida"){let n=r.cumplimiento_propuesto,i=s=>Array.isArray(s)&&s.length?vr.filter(l=>s.includes(l.name)).map(l=>l.label).join(", "):"Ninguna";return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${ve}
        items=${[...o?[{label:"Confidencialidad actual",value:me("confidencialidad",o.frontmatter.confidencialidad)}]:[],{label:"Confidencialidad nueva",value:me("confidencialidad",r.confidencialidad_propuesta)},...o&&Array.isArray(n)?[{label:"Banderas actuales",value:i(nn(o.frontmatter).cumplimiento)}]:[],...Array.isArray(n)?[{label:"Banderas nuevas",value:i(n)}]:[]]}
      />
    </div>`}return a`<pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${vs(e,"Cambio propuesto")||"—"}</pre>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Una propuesta de este tipo, de antes, no se aplica sola: aprobarla deja constancia de la decisión.</p>`}function fg({proposal:e,target:o}){let{frontmatter:r}=e,t=vs(e,"Resolución"),n=r.estado_propuesta==="pendiente",i=a`—`;return typeof r.entrada=="string"?i=a`<${Be} id=${r.entrada} />`:r.tipo_cambio==="crear"&&(i=a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${n?"Se crea al aprobarla":"No se creó"}</span>`),a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${ve}
        items=${[{label:"Cambio",value:rr(r.tipo_cambio)},{label:"Estado",value:a`<${wn} value=${r.estado_propuesta} />`},{label:"Entrada",value:i},{label:"Solicitante",value:me("solicitante",r.solicitante)},{label:"Creada",value:me("creado",r.creado)},...r.revisado_por?[{label:"Revisada por",value:me("revisado_por",r.revisado_por)},{label:"Fecha de la revisión",value:me("fecha_revision",r.fecha_revision)}]:[]]}
      />
    </div>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="propuesta-motivo">
      <${P} level=${2} id="propuesta-motivo">Motivo<//>
      <pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${vs(e,"Motivo")||"—"}</pre>
    </section>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="propuesta-cambio">
      <${P} level=${2} id="propuesta-cambio">Cambio propuesto<//>
      <${Ty} proposal=${e} target=${n?o:void 0} />
    </section>
    ${t?a`<section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="propuesta-resolucion">
            <${P} level=${2} id="propuesta-resolucion">Resolución<//>
            <pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${t}</pre>
          </section>`:null}`}function gg({draftKey:e,busy:o,warning:r,onDecide:t}){let[n,i]=Te(e,""),[s,l]=$(""),d=we(),p=c=>{if(o)return;let u=im(n);l(u??""),u?d("revision-comentario"):t(c,n.trim())};return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="revision-titulo">
    <${P} level=${2} id="revision-titulo">Decisión<//>
    ${r?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">${r}</p>`:null}
    <${E} id="revision-comentario" label="Comentario" hint="Queda escrito en la propuesta, con su decisión." error=${s}>
      <${ie}
        id="revision-comentario"
        value=${n}
        onInput=${c=>{i(c),l("")}}
        rows=${3}
        maxLength=${tn}
        invalid=${!!s}
        describedBy=${["revision-comentario-hint",s?"revision-comentario-error":""].filter(Boolean).join(" ")}
        required
      />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} busy=${o} onClick=${()=>p("aprobar")}>Aprobar<//>
      <${_} variant="danger" disabled=${o} onClick=${()=>p("rechazar")}>Rechazar<//>
    </div>
  </section>`}var Ay="El contenido de la entrada cambió desde la propuesta: actualícela antes de aprobarla.";function bg({params:e}){let o=e.id??"",r=Ue.test(o),t=ye(),n=D(r?`/proposals/${o}`:null),i=n.data,s=typeof i?.frontmatter.entrada=="string"?i.frontmatter.entrada:"",l=D(Ue.test(s)?`/entries/${s}`:null),[d,p]=$(null),c=ae(async(y,C)=>{let k;try{k=await M.post(`/proposals/${o}/review`,{decision:y,comentario:C})}catch(w){throw w instanceof ce&&w.code==="VERSION_CONFLICT"&&n.reload(),w}return V({kind:"ok",title:y==="aprobar"?"Propuesta aprobada":"Propuesta rechazada",detail:`Commit ${ue(k.commit)}`}),n.reload(),l.reload(),!0}),u=ae(async()=>{let y=await M.post(`/proposals/${o}/refresh`);V(y.sin_cambios?{kind:"ok",title:"La propuesta ya estaba al día"}:{kind:"ok",title:"Propuesta actualizada",detail:`Revise el cambio sobre la versión actual. Commit ${ue(y.commit)}`}),n.reload(),l.reload()}),[f,m]=$(!1),v=async()=>{if(!d)return;let y=await c.run(d.decision,d.comment);p(null),y&&m(!0)};if(Y(()=>{!f||!i||i.frontmatter.estado_propuesta==="pendiente"||(m(!1),document.getElementById(eo)?.focus())},[f,i]),!r)return a`<${J} title="Propuesta">
      <${Pe} title="No existe esa propuesta."><${W} to="/propuestas">Volver a Propuestas<//><//>
    <//>`;let b=n.loading&&!i?a`<${U} label="Cargando la propuesta" />`:null;if(i&&i.frontmatter.tipo!=="propuesta")b=a`<${Pe} title=${`${o} no es una propuesta.`}><${W} to=${`/entradas/${o}`}>Abrir la entrada<//><//>`;else if(i){let y=i.frontmatter.estado_propuesta==="pendiente",C=t?Hi(i.frontmatter,t.user.user):!1,k=y&&am(i),w=k?a`<${mg}
          difference=${i.vigencia?.diferencia}
          canRefresh=${t?nm(i.frontmatter,t.user):!1}
          busy=${u.busy}
          onRefresh=${u.run}
        />`:null,K=null;y&&C?K=a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
        <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Requiere otro revisor</p>
        <p class="mt-0.5 text-nota">
          Usted hizo esta propuesta, y nadie aprueba ni rechaza las suyas. Debe revisarla otra persona con rol de revisor o de administrador, que entra a
          este panel con su propio token.
        </p>
      </div>`:y&&(K=a`<${gg}
        draftKey=${`propuesta:${o}`}
        busy=${c.busy}
        warning=${k?Ay:void 0}
        onDecide=${(T,G)=>p({decision:T,comment:G})}
      />`);let I=l.error&&y?a`<${R} ...${l.error} onRetry=${l.reload} />`:null,q=l.error&&!y?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">La entrada ya no está en el vault.</p>`:null;b=a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota"><code>${i.id}</code></p>
      ${I}${q}${w}
      <${fg} proposal=${i} target=${l.data} />
      ${K}`}let g=i?.frontmatter.tipo_cambio,x=d?.decision==="aprobar",h="La propuesta queda rechazada con su comentario; la entrada no cambia.";return x&&g==="crear"?h=`Se crea la entrada «${String(i?.frontmatter.titulo_propuesto??"")}» a nombre de quien la propuso, en el mismo commit, con su comentario.`:x&&g==="otro"?h="La propuesta queda aprobada con su comentario; una propuesta de este tipo, de antes, no cambia ninguna nota.":x&&(h=`Se aplica el cambio («${rr(g)}») sobre ${s||"la entrada"} en el mismo commit, con su comentario.`),a`<${J} title=${i?String(i.frontmatter.titulo??o):o}>
    ${n.error?a`<${R} ...${n.error} onRetry=${n.reload} />`:null}
    ${b}
    <${ke}
      id="revisar"
      open=${d!==null}
      title=${x?"¿Aprobar la propuesta?":"¿Rechazar la propuesta?"}
      description=${h}
      confirmLabel=${x?"Aprobar":"Rechazar"}
      tone=${x?"primary":"danger"}
      busy=${c.busy}
      onConfirm=${v}
      onCancel=${()=>p(null)}
    />
  <//>`}function kn({asignado:e,venceEl:o,vencido:r=!1,onReassign:t}){return a`<span class="grid content-start gap-1 min-w-0">
    <span>${e??"Sin asignar"}</span>
    ${o?a`<${Z} tone=${r?"danger":"neutral"} dot=${r}>${r?"Venció el":"Vence el"} ${fe(o)}<//>`:null}
    ${t?a`<${_} variant="ghost" size="sm" onClick=${t}>Reasignar<//>`:null}
  </span>`}var Ry=[{key:"propuesta",label:"Propuesta",render:e=>a`<${Ke} mark=${a`<${Co} type=${"propuesta"} />`} to=${`/propuestas/${e.id}`} title=${e.titulo} id=${e.id} />`},{key:"cambio",label:"Cambio",nowrap:!0,render:e=>rr(e.tipo_cambio)},{key:"entrada",label:"Entrada",nowrap:!0,render:e=>e.entrada?a`<${Be} id=${e.entrada} />`:e.titulo_propuesto?a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.titulo_propuesto}</span>`:"—"},{key:"verificacion",label:"Verificación de la entrada",nowrap:!0,render:e=>e.verificacion_entrada?a`<${$o} value=${e.verificacion_entrada} />`:"—"},{key:"solicitante",label:"Solicitante",nowrap:!0,render:e=>{let o=po(e.solicitante);return o?a`<${Be} id=${o} />`:"—"}},{key:"estado",label:"Estado",nowrap:!0,render:e=>a`<${wn} value=${e.estado_propuesta} />`},{key:"espera",label:"Espera",nowrap:!0,render:e=>e.dias_en_espera===void 0?"—":X(e.dias_en_espera,"día","días")},{key:"actualizado",label:"Actualizada",nowrap:!0,render:e=>fe(e.actualizado)}];function $g({proposals:e,onReassign:o}){let r={key:"asignado",label:"Asignado",render:t=>t.estado_propuesta==="pendiente"?a`<${kn} asignado=${t.asignado} venceEl=${t.vence_el} vencido=${t.vencido} onReassign=${o?()=>o(t):void 0} />`:"—"};return a`<${de}
    caption="Propuestas"
    columns=${[...Ry,r]}
    rows=${e}
    rowKey=${t=>t.id}
    empty="No hay propuestas con esos filtros."
  />`}var En=50,Ly=[{value:"pendiente",label:"Pendientes"},{value:"aprobada",label:"Aprobadas"},{value:"rechazada",label:"Rechazadas"},{value:"",label:"Todas"}];function Py(e,o){let r=new URLSearchParams({limit:String(En)});return o&&r.set("cursor",String(o)),e.estado&&r.set("estado",e.estado),e.proyecto&&r.set("project",e.proyecto),`/proposals?${r}`}function vg(){let[e,o]=vo("propuestas",{filters:{estado:"pendiente",proyecto:""},offset:0}),{filters:r}=e,t=D("/projects"),n=D(Py(r,e.offset));Do(n.data?.total,e.offset,En,p=>o({filters:r,offset:p}));let i=p=>o({filters:p,offset:0}),[s,l]=$(null),d=p=>l({ids:[p.id],project:p.id.split("-")[1]??"",kind:"revision",title:p.id});return a`<${J}
    help=${Me("/propuestas")} title="Propuestas">
    <div class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="group" aria-label="Filtrar las propuestas">
      <${E} id="propuestas-estado" label="Estado">
        <${z} id="propuestas-estado" value=${r.estado} onChange=${p=>i({...r,estado:p})} options=${Ly} />
      <//>
      <${E} id="propuestas-proyecto" label="Proyecto">
        <${z}
          id="propuestas-proyecto"
          value=${r.proyecto}
          onChange=${p=>i({...r,proyecto:p})}
          options=${io(t.data,"Todos")}
        />
      <//>
    </div>
    ${t.error?a`<${R} ...${t.error} onRetry=${t.reload} />`:null}
    ${n.error?a`<${R} ...${n.error} onRetry=${n.reload} />`:null}
    ${n.data?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${X(n.data.total,"propuesta","propuestas")}</p>
            <${$g} proposals=${n.data.propuestas} onReassign=${d} />
            ${n.data.total>En?a`<${uo}
                    offset=${e.offset}
                    limit=${En}
                    total=${n.data.total}
                    busy=${n.loading}
                    onChange=${p=>o({filters:r,offset:p})}
                  />`:null}`:n.loading?a`<${U} label="Cargando las propuestas" />`:null}
    <${Ur}
      target=${s}
      onDone=${()=>{l(null),n.reload()}}
      onCancel=${()=>l(null)}
    />
  <//>`}var yg=[{applies:"caliente",title:"Se aplican al guardar",detail:"El servidor las usa apenas se guardan, sin reiniciar."},{applies:"reinicio",title:"Se aplican al reiniciar",detail:"Quedan pendientes hasta «Reiniciar». Si el servidor no arranca con ellas, su supervisor vuelve a la configuración anterior y lo arranca con esa."},{applies:"instalacion",title:"Solo en la instalación",detail:"Se muestran y no se cambian desde el panel: cambiarlas equivale a tomar el servidor o a dejar a todos afuera."}],Dy={archivo:"kb.config.json",omision:"Por omisión",entorno:"Variable de entorno"};function xg(e){return Dy[e]??e}function _s(e){return e==null?"—":Array.isArray(e)?e.length?e.join(", "):"—":typeof e=="boolean"?e?"Sí":"No":String(e)}function wg(e){return e.aplica!=="instalacion"&&e.origen!=="entorno"}function kg(e){return e.valor===null||e.valor===void 0?"":Array.isArray(e.valor)?e.valor.join(`
`):String(e.valor)}function Eg(e,o){let r=o.trim();if(!r)return{error:"Escriba un valor, o use «Volver al valor por omisión»."};switch(e){case"numero":return/^\d+$/.test(r)?{value:Number(r)}:{error:"Debe ser un número entero, sin puntos ni espacios."};case"decimal":{let t=Number(r.replace(",","."));return Number.isFinite(t)?{value:t}:{error:"Debe ser un número, como 0.2."}}case"lista":return{value:r.split(/[\n,]+/).map(t=>t.trim()).filter(Boolean)};case"booleano":return/^(si|sí|true)$/i.test(r)?{value:!0}:/^(no|false)$/i.test(r)?{value:!1}:{error:"Escriba sí o no."};case"fecha":return/^\d{4}-\d{2}-\d{2}$/.test(r)?{value:r}:{error:"Una fecha AAAA-MM-DD."};default:return{value:r}}}function Sg(e,o=Date.now()){return Math.floor((Date.parse(e)-o)/864e5)}var hg=64*1024;function Cg(e){if(/PRIVATE KEY-----/.test(e))return"El archivo trae una clave privada: elija solo el certificado.";if(!e.includes("-----BEGIN CERTIFICATE-----"))return"No es un certificado en PEM: debe empezar con -----BEGIN CERTIFICATE-----.";if(e.length>hg)return`Supera ${hg/1024} KB: elija solo el certificado con su cadena.`}var Iy={pedido:"Pedido",caida:"Caída",configuracion_revertida:"Configuración revertida"};function Tg(e){return Iy[e]??e}var ys=[{name:"db",label:"Contraseña de la base de cuentas",hint:"La del usuario de MySQL de las cuentas (la que hoy va en KB_DB_PASSWORD). El servidor se reinicia con ella."},{name:"respaldo",label:"Clave del respaldo",hint:"De 20 caracteres o más, con la que se cifra cada respaldo (KB_RESPALDO_CLAVE). Guárdela también fuera del servidor, y la anterior mientras haya respaldos hechos con ella: sin su clave, un respaldo no se abre."}],Sn=500,_g=20;function Ag(e,o){if(!e.trim())return"Escriba el valor nuevo.";if(e.length>Sn)return`Supera ${Sn} caracteres.`;if(o==="respaldo"&&[...e.normalize("NFC")].length<_g)return`La clave del respaldo lleva ${_g} caracteres o más.`}async function Rg(e,o={}){let r=o.intervalMs??2e3,t=o.timeoutMs??18e4,n=o.settleMs??5e3,i=o.sleep??(p=>new Promise(c=>setTimeout(c,p))),s=o.now??(()=>Date.now()),l=s(),d=!1;for(;s()-l<t;){await i(r);try{if(await e(),d||s()-l>=n)return!0}catch{d=!0}}return!1}function By(e,o){let r=Sg(e.vence,o),t=Oe(e.vence);return r<0?`Venció el ${t}`:`${t} (${r===0?"hoy":`en ${r} día(s)`})`}function Lg({current:e,next:o,file:r,error:t,busy:n,now:i,onFile:s,onSubmit:l}){let d=c=>{c.preventDefault(),!n&&r&&l()};if(!e)return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="config-certificado">
      <${P} level=${2} id="config-certificado">Certificado TLS<//>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">El servidor no usa TLS: el certificado se configura al instalarlo (guía 1).</p>
    </section>`;let p=[{label:"Vence",value:By(e,i)},{label:"Emitido para",value:e.sujeto},...o?[{label:"Al reiniciar",value:`Toma el certificado nuevo, que vence el ${Oe(o.vence)}`}]:[]];return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="config-certificado">
    <${P} level=${2} id="config-certificado">Certificado TLS<//>
    <${ve} items=${p} />
    <form class="group/stack grid gap-4 max-w-3xl @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${d} noValidate>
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
  </section>`}function qy({item:e,draft:o,error:r,busy:t,withoutPassword:n,onDraft:i,onSave:s,onDefault:l,onCancel:d}){let p=`config-${e.clave.replaceAll(".","-")}`,c=b=>{b.preventDefault(),t||s()},u=[`${p}-hint`,r?`${p}-error`:""].filter(Boolean).join(" "),f=e.tipo==="lista"?`${e.ayuda} Una por línea.`:e.ayuda,m=e.tipo==="numero"?"number":e.tipo==="fecha"?"date":"text",v=e.clave==="auth.personalTokensUntil"&&n!==void 0?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
          ${n===0?"Todas las personas activas tienen contraseña: desde esa fecha entran con OAuth.":`${n} persona(s) activa(s) no tienen contraseña: desde esa fecha no entran hasta tenerla (el administrador les da una temporal o un enlace).`}
        </p>`:null;return a`<form class="group/stack grid gap-4 max-w-3xl @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${c} noValidate aria-label=${`Cambiar ${e.clave}`}>
    ${v}
    <${E} id=${p} label=${`Valor nuevo de ${e.clave}`} hint=${f} error=${r}>
      ${e.tipo==="lista"?a`<${ie} id=${p} value=${o} onInput=${i} rows=${4} code invalid=${!!r} describedBy=${u} autofocus />`:a`<${O} id=${p} type=${m} value=${o} onInput=${i} invalid=${!!r} describedBy=${u} autofocus />`}
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${t}>Guardar<//>
      ${e.origen==="archivo"?a`<${_} variant="secondary" disabled=${t} onClick=${l}>Volver al valor por omisión<//>`:null}
      <${_} variant="ghost" disabled=${t} onClick=${d}>Cancelar<//>
    </div>
  </form>`}function Pg({view:e,editing:o,draft:r,error:t,busy:n,onEdit:i,onDraft:s,onSave:l,onDefault:d,onCancel:p}){return a`${e.problema?a`<div class="group/banner-error px-3.5 py-2.5 rounded-lg bg-error-tenue" role="alert">
          <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">kb.config.json no pasa sus propias reglas</p>
          <p class="mt-0.5 text-nota">${e.problema}. Se muestran los valores con que corre el servidor; corrija el archivo en su máquina.</p>
        </div>`:null}
  ${yg.map(c=>{let u=e.claves.filter(m=>m.aplica===c.applies),f=`config-grupo-${c.applies}`;return a`<section key=${c.applies} class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby=${f}>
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
                    ${_s(m.valor)}
                    ${m.en_uso!==void 0?a`<p><${Z} tone="warn" dot>Pendiente de reinicio<//> <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">en uso: ${_s(m.en_uso)}</span></p>`:null}
                  </td>
                  <td class="whitespace-nowrap">${xg(m.origen)}</td>
                  <td class="whitespace-nowrap">
                    ${wg(m)&&o!==m.clave?a`<${_} variant="secondary" size="sm" disabled=${n} onClick=${()=>i(m.clave)}>Cambiar<//>`:null}
                  </td>
                </tr>
                ${o===m.clave?a`<tr key=${`${m.clave}-form`}>
                        <td colspan="4">
                          <${qy}
                            item=${m}
                            draft=${r}
                            error=${t}
                            busy=${n}
                            withoutPassword=${e.sin_contrasena}
                            onDraft=${s}
                            onSave=${l}
                            onDefault=${d}
                            onCancel=${p}
                          />
                        </td>
                      </tr>`:null}`)}
          </tbody>
        </table>
      </div>
    </section>`})}`}function Dg({field:e,value:o,error:r,busy:t,disabled:n,onInput:i,onSubmit:s}){let l=`secreto-${e.name}`;return a`<form class="grid gap-4 max-w-3xl pt-4 border-t border-linea @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${p=>{p.preventDefault(),!t&&!n&&s()}} noValidate>
    <${E} id=${l} label=${e.label} hint=${e.hint} error=${r}>
      <${O}
        id=${l}
        type="password"
        value=${o}
        onInput=${i}
        maxLength=${Sn}
        autocomplete="new-password"
        invalid=${!!r}
        describedBy=${[`${l}-hint`,r?`${l}-error`:""].filter(Boolean).join(" ")}
        disabled=${n}
      />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" variant="secondary" busy=${t} disabled=${n}>Reemplazar y reiniciar<//>
    </div>
  </form>`}function Oy(e){if(!e)return"—";if(e.problema!==void 0)return`kb-mcp ${e.kb_mcp}, sin commit que mostrar (${e.problema})`;let o=e.rama?`rama ${e.rama}`:"sin rama",r=e.sin_confirmar?`; ${e.sin_confirmar} archivo(s) sin confirmar en su carpeta`:"";return`kb-mcp ${e.kb_mcp}, commit ${ue(e.commit??"")} (${o})${r}`}function Ig({view:e}){let o=[{label:"En marcha desde",value:e.desde?ee(e.desde):"—"},{label:"Código",value:Oy(e.codigo)},{label:"Proceso",value:String(e.pid)},{label:"Memoria",value:`${e.memoria_mb} MB`},{label:"Supervisor",value:e.supervisado?`Sí${e.supervisor_desde?`, desde ${ee(e.supervisor_desde)}`:""}: si el servidor se cae, lo vuelve a arrancar`:"No: este servidor se lanzó a mano"}];return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none"><${ve} items=${o} /></div>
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
                      <td class="whitespace-nowrap">${ee(r.en)}</td>
                      <td class="whitespace-nowrap">${Tg(r.causa)}</td>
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
    </section>`}function Bg({report:e,syncing:o,reloading:r,onSync:t,onReload:n,disabled:i=!1}){return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="servidor-vault">
    <${P} level=${2} id="servidor-vault">Vault<//>
    <${ve}
      items=${[{label:"Carpeta del vault",value:a`<code class="wrap-anywhere">${e.vault_dir}</code>`},{label:"Commit servido",value:a`<code class="wrap-anywhere">${e.served_commit}</code>`},...e.codigo?[{label:"Carpeta del código",value:a`<code class="wrap-anywhere">${e.codigo.carpeta}</code>`}]:[],{label:"Última revisión de ediciones",value:ee(e.ultima_sincronizacion)}]}
    />
    <div class="grid items-center gap-x-3 gap-y-2 text-nota [grid-template-columns:max-content_minmax(0,_1fr)]">
      <${_} variant="secondary" busy=${o} disabled=${i||r} onClick=${t}>Sincronizar<//>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Confirma ya las ediciones hechas en el servidor (Obsidian), sin esperar el período de calma.</p>
      <${_} variant="secondary" busy=${r} disabled=${i||o} onClick=${n}>Recargar<//>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Vuelve a leer todos los archivos del vault, como al reiniciar el servidor.</p>
    </div>
  </section>`}var qg=5e3;function Og(e){let o=`conserva los ${e.conservar} más nuevos`;return e.hora?`Todos los días a las ${e.hora}; ${o}`:`Sin programar: el servidor no respalda solo (${o})`}function Mg(e,o){let r={};e.trim()&&!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(e.trim())&&(r.hora="Una hora HH:MM, como 13:00.");let t=Number(o);return(!/^\d+$/.test(o.trim())||t<1||t>365)&&(r.conservar="Un número de 1 a 365."),r}function Ng(e,o){return{hora:e.trim()||null,conservar:Number(o)}}function xs(e){return e.resultado==="fallo"?`Falló: ${e.motivo??"sin motivo"}`:e.avisos?.length?`Correcto, con avisos: ${e.avisos.join("; ")}`:"Correcto"}function jg(e){if(!e)return"Sin probar";if(e.resultado==="fallo")return`Falló el ${ee(e.en)}: ${e.problemas.join("; ")}`;let o=e.hallazgos?.length?`; el vault trae ${e.hallazgos.join(", ")} (como en Salud)`:"",r=e.avisos?.length?`; ${e.avisos.join("; ")}`:"";return`Correcta el ${ee(e.en)}: ${e.notas??0} notas, ${e.commits??0} commits${o}${r}`}function Fg(e){return e.clave_cargada&&!e.clave_corta&&!e.en_curso}function zg(e){return e.clave_cargada?e.clave_corta?"La clave es demasiado corta: no se respalda":"Siempre, con la clave del respaldo":"Falta la clave: no se respalda"}function Ug(e){return e.tamano===void 0?"—":co(e.tamano)}function Vg(e,o){return o.resultado==="ok"&&e.clave_cargada&&!e.en_curso}function Hg({view:e,hour:o,kept:r,errors:t,busy:n,onHour:i,onKept:s,onSchedule:l,onStart:d,onTest:p}){let c=e.respaldos[0],u=e.en_curso,f=g=>{g.preventDefault(),n.schedule||l()},m=[{label:"Último respaldo",value:c?`${ee(c.en)}: ${xs(c)}`:"Ninguno todavía"},{label:"Programación",value:Og(e.programacion)},{label:"Carpeta",value:e.destino},{label:"Cifrado",value:zg(e)},{label:"Huella de descifrar.mjs (sha256)",value:a`<code class="wrap-anywhere">${e.descifrador_sha256}</code>`}],v="respaldo-hora",b="respaldo-conservar";return a`${e.clave_cargada?null:a`<div class="group/banner-error px-3.5 py-2.5 rounded-lg bg-error-tenue" role="alert">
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
            <p class="mt-0.5 text-nota">Desde ${ee(u.desde)}. La página se actualiza sola.</p>
          </div>`:null}
    <div class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${ve} items=${m} />
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
        Guarde la huella junto con la clave, fuera de este servidor. Antes de usar el <code>descifrar.mjs</code> de un respaldo en otra máquina, compare
        su huella con esta: si no coincide, no lo ejecute.
      </p>
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${_} busy=${n.start||u?.tipo==="respaldo"} disabled=${!Fg(e)} onClick=${d}>Respaldar ahora<//>
      </div>
    </div>
    <section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="respaldo-programacion">
      <${P} level=${2} id="respaldo-programacion">Programación<//>
      <form class="grid gap-4 max-w-3xl @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${f} noValidate>
        <${E} id=${v} label="Hora del respaldo diario" hint="La del servidor. Vacía, el servidor no respalda solo." error=${t.hora}>
          <${O}
            id=${v}
            type="time"
            value=${o}
            onInput=${i}
            invalid=${!!t.hora}
            describedBy=${[`${v}-hint`,t.hora?`${v}-error`:""].filter(Boolean).join(" ")}
          />
        <//>
        <${E} id=${b} label="Respaldos a conservar" hint="De 1 a 365; los más viejos se borran." error=${t.conservar}>
          <${O}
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
                      <td class="whitespace-nowrap">${ee(g.en)}<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${g.origen==="programado"?"Programado":`Pedido por ${g.por}`}</p></td>
                      <td>
                        <${Z} tone=${g.resultado==="ok"?"ok":"danger"} dot>${g.resultado==="ok"?"Correcto":"Falló"}<//>
                        ${g.resultado==="ok"&&!g.avisos?.length?null:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${xs(g)}</p>`}
                      </td>
                      <td class="whitespace-nowrap">${Ug(g)}</td>
                      <td class="whitespace-nowrap">${g.duracion_s} s</td>
                      <td>${jg(g.prueba)}</td>
                      <td class="whitespace-nowrap">
                        ${g.resultado==="ok"?a`<${_}
                                variant="secondary"
                                size="sm"
                                busy=${u?.tipo==="prueba"&&u.id===g.id}
                                disabled=${!Vg(e,g)||n.test}
                                onClick=${()=>p(g.id)}
                                >Probar la restauración<//
                              >`:null}
                      </td>
                    </tr>`)}
                </tbody>
              </table>
            </div>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Todavía no hay respaldos hechos por el servidor.</p>`}
    </section>`}function Gg(){let e=D("/backups"),o=e.data,[r,t]=$(null),[n,i]=$(null),[s,l]=$({});tr(!!o?.en_curso,e.reload,qg);let d=r??o?.programacion.hora??"",p=n??String(o?.programacion.conservar??""),c=ae(async()=>{await M.post("/backups"),V({kind:"ok",title:"Respaldo en curso",detail:"Aparece en la lista cuando termina."}),e.reload()}),u=ae(async g=>{await M.post(`/backups/${encodeURIComponent(g)}/test`),V({kind:"ok",title:"Prueba de restauración en curso",detail:"El resultado aparece en la fila del respaldo."}),e.reload()}),f=xe(async()=>{await M.put("/backups/schedule",Ng(d,p)),t(null),i(null),V({kind:"ok",title:"Programación guardada",detail:"El servidor la usa desde ahora."}),e.reload()}),m=()=>{let g=Mg(d,p);l(g),!g.hora&&!g.conservar&&f.submit()},v=f.failure,b={hora:s.hora??v?.fields["backup.time"],conservar:s.conservar??v?.fields["backup.keep"]??(v&&!v.fields["backup.time"]?v.error.detail:void 0)};return e.error&&!o?a`<${R} ...${e.error} onRetry=${e.reload} />`:o?a`<${Hg}
    view=${o}
    hour=${d}
    kept=${p}
    errors=${b}
    busy=${{start:c.busy,schedule:f.busy,test:u.busy}}
    onHour=${g=>{t(g),l(x=>({...x,hora:void 0}))}}
    onKept=${g=>{i(g),l(x=>({...x,conservar:void 0}))}}
    onSchedule=${m}
    onStart=${()=>{c.run()}}
    onTest=${g=>{u.run(g)}}
  />`:a`<${U} label="Cargando los respaldos" />`}var My=[{key:"estado",label:"Estado"},{key:"configuracion",label:"Configuración"},{key:"respaldo",label:"Respaldo"}];function Kg(){let[e,o]=$("estado"),r=D("/server"),t=D(e==="configuracion"?"/server/config":null),n=D(e==="estado"?"/status":null),i=ja(n.reload),s=r.data,[l,d]=$(null),[p,c]=$(!1),[u,f]=$({}),[m,v]=$({}),[b,g]=$(null),[x,h]=$(""),[y,C]=$(void 0),[k,w]=$(null),[K,I]=$(void 0),q=async()=>{c(!0);let te=await Rg(()=>M.get("/me"));c(!1),V(te?{kind:"ok",title:"El servidor volvió",detail:"Arrancó otra vez, con el constructor de grafos."}:{kind:"error",title:"El servidor no volvió en 3 minutos",detail:"Mire las últimas líneas del registro en esta página cuando responda, o servidor.log en la máquina."}),r.reload(),t.reload()},T=ae(async()=>{await M.post("/server/restart"),q()}),G=ae(async te=>{await M.put(`/server/secrets/${te}`,{valor:u[te]??""}),f($e=>({...$e,[te]:""})),q()}),A=xe(async(te,$e)=>{let je=await M.put("/server/config",{cambios:{[te]:$e}});return g(null),V(je.aplicadas.length?{kind:"ok",title:"Configuración guardada",detail:`${te}: el servidor ya la usa.`}:{kind:"ok",title:"Configuración guardada",detail:`${te}: se aplica al reiniciar el servidor.`}),t.reload(),je}),S=xe(async te=>{let $e=await M.put("/server/config/certificate",{certificado:te});return w(null),V({kind:"ok",title:"Certificado guardado",detail:`Vence el ${Oe($e.vence)}; el servidor lo toma al reiniciar.`}),t.reload(),$e}),N=async()=>{let te=l;d(null),te==="reiniciar"?await T.run():te&&await G.run(te)},F=te=>{let $e=Ag(u[te]??"",te);v(je=>({...je,[te]:$e})),$e||d(te)},oe=te=>{let $e=t.data?.claves.find(je=>je.clave===te);$e&&(g(te),h(kg($e)),C(void 0),A.clear())},ge=()=>{let te=t.data?.claves.find(je=>je.clave===b);if(!te)return;let $e=Eg(te.tipo,x);C($e.error),$e.error===void 0&&A.submit(te.clave,$e.value)},j=()=>{C(void 0),b&&A.submit(b,null)},Q=async()=>{if(!k)return;let te=await k.text(),$e=Cg(te);I($e),$e||await S.submit(te)},se=y??(A.failure&&b?A.failure.fields[b]??A.failure.error.detail:void 0),_e=S.failure,B=K??(_e?_e.fields.certificado??_e.error.detail:void 0),ne=!s?.supervisado,Ae=ys.find(te=>te.name===l),Ee=r.loading&&!s?a`<${U} label="Cargando el servidor" />`:null;s&&(Ee=a`${ne?a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
            <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Este servidor se lanzó a mano</p>
            <p class="mt-0.5 text-nota">
              Sin su supervisor no se reinicia ni guarda secretos desde aquí: se apaga y se lanza en la consola de la máquina. Para que arranque con la
              máquina y se reinicie desde el panel, instálelo una vez con scripts\\instalar-servidor.ps1 (guía 1).
            </p>
          </div>`:null}
      ${s.aviso?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">${s.aviso}</p>`:null}
      <${Ig} view=${s} />
      ${n.error?a`<${R} ...${n.error} onRetry=${n.reload} />`:null}
      ${n.data?a`<${Bg}
              report=${n.data}
              syncing=${i.sync.busy}
              reloading=${i.reload.busy}
              onSync=${i.sync.run}
              onReload=${i.reload.run}
              disabled=${p}
            />`:null}
      <section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="servidor-secretos">
        <${P} level=${2} id="servidor-secretos">Secretos de arranque<//>
        <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Se reemplazan, nunca se leen: el supervisor los guarda sellados para su cuenta de Windows y reinicia el servidor con ellos.</p>
        ${ys.map(te=>a`<${Dg}
            key=${te.name}
            field=${te}
            value=${u[te.name]??""}
            error=${m[te.name]}
            busy=${G.busy}
            disabled=${ne||p}
            onInput=${$e=>{f(je=>({...je,[te.name]:$e})),v(je=>({...je,[te.name]:void 0}))}}
            onSubmit=${()=>F(te.name)}
          />`)}
      </section>`);let be=t.data,Ge=be?.pendiente_de_reinicio??[],ho=t.loading&&!be?a`<${U} label="Cargando la configuración" />`:null;be&&(ho=a`${Ge.length?a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status">
            <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">${Ge.length===1?"Un cambio espera un reinicio":`${Ge.length} cambios esperan un reinicio`}</p>
            <p class="mt-0.5 text-nota">
              ${Ge.join(", ")}. «Reiniciar» los aplica; si el servidor no arranca con ellos, su supervisor vuelve a la configuración anterior.
            </p>
          </div>`:null}
      <${Lg}
        current=${be.certificado}
        next=${be.certificado_nuevo}
        file=${k}
        error=${B}
        busy=${S.busy}
        now=${Date.now()}
        onFile=${te=>{w(te),I(void 0),S.clear()}}
        onSubmit=${()=>{Q()}}
      />
      <${Pg}
        view=${be}
        editing=${b}
        draft=${x}
        error=${se}
        busy=${A.busy}
        onEdit=${oe}
        onDraft=${te=>{h(te),C(void 0)}}
        onSave=${ge}
        onDefault=${j}
        onCancel=${()=>g(null)}
      />`);let _o=a`<${_} variant="secondary" busy=${T.busy} disabled=${ne||p} onClick=${()=>d("reiniciar")}>Reiniciar<//>
    <${_}
      variant="secondary"
      disabled=${p}
      onClick=${()=>{r.reload(),t.reload(),n.reload()}}
      >Actualizar<//
    >`,L=e==="estado"?r.error:e==="configuracion"?t.error:null;return a`<${J}
    help=${Me("/servidor")}
    title="Servidor"
    description="Cómo corre el servidor, sus reinicios, los secretos con que arranca, su configuración y su respaldo. Su supervisor lo arranca con la máquina y lo vuelve a arrancar si se cae."
    actions=${s?_o:null}
  >
    ${p?a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status"><p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">El servidor está reiniciando</p><p class="mt-0.5 text-nota">La página vuelve sola cuando responda.</p></div>`:null}
    ${L&&!p?a`<${R} ...${L} onRetry=${e==="estado"?r.reload:t.reload} />`:null}
    <${so} id="servidor" label="Partes del servidor" tabs=${My} current=${e} onChange=${o}>
      ${e==="estado"?Ee:e==="configuracion"?ho:a`<${Gg} />`}
    <//>
    <${ke}
      id="servidor-confirmar"
      open=${l!==null}
      title=${l==="reiniciar"?"¿Reiniciar el servidor?":`¿Reemplazar «${Ae?.label??""}»?`}
      description=${l==="reiniciar"?"El servidor se detiene en orden (termina la escritura en curso) y arranca otra vez, con el constructor de grafos y la configuración guardada. Durante ese minuto nadie entra.":"El supervisor guarda el valor nuevo y reinicia el servidor con él. Si es la contraseña de la base y está mal, el servidor no podrá abrir las cuentas."}
      confirmLabel=${l==="reiniciar"?"Reiniciar":"Reemplazar y reiniciar"}
      tone="danger"
      busy=${T.busy||G.busy}
      onConfirm=${N}
      onCancel=${()=>d(null)}
    />
  <//>`}function Qg({created:e,onDone:o}){let{usuario:r,enlace:t,vence:n,token:i}=e,s=!!(t&&i);return a`<div class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
    <${P} level=${2}>${r.service?`Token de la cuenta de servicio ${r.user}`:`Acceso de ${r.name}`}<//>
    <div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="alert">
      <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">${s?"El enlace y el token se muestran una sola vez":t?"Este enlace se muestra una sola vez":"Este token se muestra una sola vez"}</p>
      <p class="mt-0.5 text-nota">
        ${r.service?"Guárdelo en los secretos del script o de la integración continua, nunca en un repositorio. El servidor no lo guarda: si se pierde, hay que renovarlo.":`Entrégueselo a ${r.name} por un canal privado. El servidor no lo guarda: si se pierde, hay que emitir otro.`}
      </p>
    </div>
    ${t?a`<${ao} id="enlace-primer-ingreso" label=${`Enlace de primer ingreso de ${r.user}`} value=${t} autofocus />
            <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
              Sirve una vez, hasta el ${ee(n)}: con él elige su contraseña. Si su rol lo exige, configura el segundo factor al entrar.
            </p>`:null}
    ${i?a`<${ao} id="token-emitido" label=${`Token de ${r.user} (vence el ${Oe(r.expires)})`} value=${i} autofocus=${!t} />`:null}
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} onClick=${o}>Ya lo guardé<//>
    </div>
  </div>`}var Yg=["telefono","cargo","area","responsable","vinculo","fin_acceso"],Ny=/^[+\d][\d -]{6,19}$/;function Es(e){let o=e.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase().split(/\s+/).map(r=>r.replace(/[^a-z0-9]/g,"")).filter(Boolean);return o.length<2?o[0]??"":`${o[0]?.[0]??""}${o.length>2?o.at(-2):o[1]}`}function Wg(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase()}function Xg(e,{text:o,role:r,area:t=""}){let n=Wg(o.trim());return e.filter(i=>(!r||i.role===r)&&(!t||i.datos?.area===t)&&Wg(`${i.user} ${i.name} ${i.email}`).includes(n))}var Ss=/^[a-z0-9][a-z0-9._-]{0,38}[a-z0-9]$/,ws=/[\u0000-\u001f<>]/,jy=/^[^\s<>@]+@[^\s<>@]+$/,Jg=/^\d{4}-\d{2}-\d{2}$/,Zg=864e5,ar=365,Fy=new Set(["servidor","administrador","desconocido","scheduler","nuevo"]),Cs=["lector","contribuidor"],eb=[{value:"enlace",label:"Un enlace para elegir su contraseña (recomendado)"},{value:"enlace_y_token",label:"El enlace y además un token personal"},{value:"token",label:"Solo un token personal"}];function Tt(e){let o={telefono:"",cargo:"",area:"",responsable:"",vinculo:"interno",fin_acceso:"",solicitud:""};if(!e)return{usuario:"",nombre:"",email:"",rol:"",todos:!1,proyectos:[],dias:"180",vence:"",...o};let r=e.projects.includes("*"),t=e.datos??{};return{usuario:e.user,nombre:e.name,email:e.email,rol:e.role,todos:r,proyectos:r?[]:[...e.projects],dias:"180",vence:nt(e.expires),...o,...Object.fromEntries(Yg.flatMap(n=>t[n]?[[n,t[n]]]:[]))}}function ob(e){return{today:nt(e.toISOString()),latest:nt(new Date(e.getTime()+ar*Zg).toISOString())}}function Ts(e){let o=Number(e);return Number.isInteger(o)&&o>=1&&o<=ar?void 0:`Indique un número entero de días, de 1 a ${ar}.`}function zy(e,{initial:o,today:r,latest:t,self:n}){if(e.vence!==o.vence){if(!Jg.test(e.vence)||Number.isNaN(Date.parse(e.vence)))return"Indique una fecha.";if(e.vence<r)return"La fecha ya pasó. Para quitarle el acceso, revoque el usuario.";if(e.vence>t)return`Elija una fecha dentro de los próximos ${ar} días.`;if(n&&e.vence<o.vence)return"No puede adelantar el vencimiento de su propio token: el panel dejaría de funcionar antes de lo previsto. Si necesita otro token, renuévelo."}}function rb(e,o){let r={};o.mode==="create"&&(Ss.test(e.usuario)?Fy.has(e.usuario)&&(r.usuario=`«${e.usuario}» está reservado por el sistema: elija otro usuario.`):r.usuario="Use de 2 a 40 caracteres: minúsculas, números, punto, guion o guion bajo, con una letra o un número al principio y al final.");let t=e.nombre.trim();(t.length<3||t.length>120||ws.test(t))&&(r.nombre="Escriba entre 3 y 120 caracteres, sin < ni >."),jy.test(e.email.trim())||(r.email="Escriba un correo válido, como jperez@empresa.com."),e.servicio||Object.assign(r,Vy(e,o)),o.roles.includes(e.rol)?o.mode==="create"&&e.servicio&&!Cs.includes(e.rol)&&(r.rol="Una cuenta de servicio llega como mucho a contribuidor: un script no revisa ni administra."):r.rol="Elija un rol.",!e.todos&&e.proyectos.length===0&&(r.proyectos="Elija al menos un proyecto o marque «Todos los proyectos».");let n=o.mode==="create"?Ts(e.dias):zy(e,o);if(n)r[o.mode==="create"?"dias":"vence"]=n;else if(!r.fin_acceso&&Uy(e)){let i=Math.ceil((Date.parse(`${e.fin_acceso}T23:59:59`)-Date.parse(`${o.today}T00:00:00`))/Zg);o.mode==="create"&&Number(e.dias)>i&&(r.dias=`Su acceso termina antes: ponga ${i} días o menos.`),o.mode==="edit"&&e.vence!==o.initial.vence&&e.vence>e.fin_acceso&&(r.vence=`Trabaja hasta el ${e.fin_acceso}: elija esa fecha o una anterior.`)}return r}function Uy(e){return!e.servicio&&(e.vinculo??"interno")!=="interno"&&Jg.test(e.fin_acceso??"")}function Vy(e,o){let r={},t=(e.telefono??"").trim();return t&&!Ny.test(t)&&(r.telefono="Escriba solo números, espacios o guiones, como 099 555 0123."),ws.test(e.cargo??"")&&(r.cargo="Escriba hasta 80 caracteres, sin < ni >."),ws.test(e.solicitud??"")&&(r.solicitud="Escriba hasta 200 caracteres, sin < ni >."),(e.vinculo??"interno")!=="interno"&&(e.fin_acceso?e.fin_acceso!==o.initial.fin_acceso&&e.fin_acceso<o.today&&(r.fin_acceso="Esa fecha ya pasó."):r.fin_acceso="Indique hasta cuándo trabaja con la empresa: su acceso termina ese día."),r}function ks(e){if(e.servicio)return{};let o=(e.vinculo??"interno")==="interno";return Object.fromEntries(Yg.map(r=>[r,r==="fin_acceso"&&o?"":String(e[r]??(r==="vinculo"?"interno":"")).trim()]))}function tb(e){return e.todos?["*"]:e.proyectos}function ab(e){return{usuario:e.usuario,nombre:e.nombre.trim(),email:e.email.trim(),rol:e.rol,proyectos:tb(e),dias:Number(e.dias),...e.servicio?{servicio:!0}:e.entrega?{entrega:e.entrega}:{},...Hy(e),...!e.servicio&&(e.solicitud??"").trim()?{solicitud:(e.solicitud??"").trim()}:{}}}function Hy(e){let o=Object.entries(ks(e)).filter(([r,t])=>t&&!(r==="vinculo"&&t==="interno"));return o.length?{datos:Object.fromEntries(o)}:{}}function nb(e,o){let r={},t=e.nombre.trim(),n=e.email.trim(),i=tb(e);t!==o.name&&(r.nombre=t),n!==o.email&&(r.email=n),e.rol!==o.role&&(r.rol=e.rol),[...i].sort().join(",")!==[...o.projects].sort().join(",")&&(r.proyectos=i),e.vence!==nt(o.expires)&&(r.vence=ad(e.vence));let s=ks(Tt(o)),l=Object.entries(ks(e)).filter(([d,p])=>p!==s[d]);return!o.service&&l.length&&(r.datos=Object.fromEntries(l)),r}function ib({id:e,projects:o,value:r,onChange:t,invalid:n=!1,describedBy:i}){let s=new Map(o.map(d=>[d.codigo,d.titulo])),l=o.filter(d=>!r.includes(d.codigo)).map(d=>({value:d.codigo,label:`${d.codigo} · ${d.titulo}`}));return a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <${$a}
      id=${e}
      value=""
      options=${l}
      onChange=${d=>t([...r,d])}
      placeholder="Agregar un proyecto por nombre o código"
      invalid=${n}
      describedBy=${i}
    />
    ${r.length?a`<ul class="flex flex-wrap gap-1.5 p-0 list-none [&_li]:inline-flex [&_li]:items-center [&_li]:gap-1 [&_button]:inline-flex [&_button]:items-center [&_button]:justify-center [&_button]:w-5 [&_button]:h-5 [&_li]:py-0.5 [&_li]:pr-1 [&_li]:pl-2.5 [&_li]:rounded-full [&_button]:border-0 [&_button]:rounded-full [&_li]:bg-accion-tenue [&_button]:bg-transparent [&_button]:hover:bg-superficie [&_li]:text-nota [&_li]:text-accion-2 [&_button]:text-inherit" aria-label="Proyectos elegidos">
            ${r.map(d=>a`<li key=${d}>
                ${d}${s.has(d)?` · ${s.get(d)}`:""}
                <button type="button" aria-label=${`Quitar ${d}`} onClick=${()=>t(r.filter(p=>p!==d))}><${Ce} name="cerrar" size=${12} /></button>
              </li>`)}
          </ul>`:null}
  </div>`}var Gy=["nombre","usuario","email","telefono","cargo","fin_acceso","rol","proyectos","entrega","dias","vence","solicitud"],Ky={lector:"Busca y lee.",contribuidor:"Además crea y completa entradas, sube documentos de sus proyectos y propone cambios.",revisor:"Además aprueba propuestas de otros y marca entradas verificadas.",admin:"Además gestiona usuarios, proyectos y este panel."},Qy=[],Wy={};function Cn({mode:e,initial:o,draftKey:r,roles:t,projects:n,users:i=Qy,areas:s,expires:l,self:d=!1,accounts:p=!1,busy:c,error:u,fieldErrors:f=Wy,onSubmit:m,onCancel:v}){let[b,g]=Te(r,o),[x,h]=$({}),y=we(),C=ob(new Date),k=l!==void 0&&Date.parse(l)<=Date.now();Y(()=>{Object.keys(f).length&&h(j=>({...j,...f}))},[f]);function w(j,Q){g(_e=>({..._e,[j]:Q}));let se=j==="todos"?"proyectos":j;h(_e=>_e[se]?{..._e,[se]:void 0}:_e)}function K(j){g(Q=>({...Q,servicio:j,dias:j?"":Q.dias||"180"})),h(Q=>({...Q,rol:void 0,dias:void 0}))}let I=j=>{if(j.preventDefault(),c)return;let Q=rb(b,{mode:e,roles:t,initial:o,self:d,...C});h(Q);let se=Gy.find(_e=>Q[_e]);se?y(`user-${se}`):m(b)},q=(j,Q=!1)=>[Q?`user-${j}-hint`:"",x[j]?`user-${j}-error`:""].filter(Boolean).join(" ")||void 0,T=j=>({id:`user-${j}`,value:String(b[j]??""),invalid:!!x[j],autocomplete:"off"}),G=e==="create"&&!!b.servicio,A=G?t.filter(j=>Cs.includes(j)):t,S=j=>{let Q=e==="create"&&!G&&(b.usuario===""||b.usuario===Es(b.nombre));w("nombre",j),Q&&w("usuario",Es(j))},N=j=>{let Q=i.find(_e=>_e.user===j);if(!Q)return;let se=Q.projects.includes("*");g(_e=>({..._e,rol:Q.role,todos:se,proyectos:se?[]:[...Q.projects]})),h(_e=>({..._e,rol:void 0,proyectos:void 0}))},F=k?`El token venció el ${ee(l)}. Para devolverle el acceso, renuévelo: se emite un token nuevo.`:`Ahora vence el ${ee(l)}. Si cambia la fecha, deja de funcionar al terminar ese día.`,oe=a`<${E}
    id="user-usuario"
    label="Usuario"
    hint=${G?"Un nombre que diga qué script es, como ci-indexador. No se puede cambiar después.":"Se propone desde el nombre; ajústelo a su usuario de red. No se puede cambiar después."}
    error=${x.usuario}
  >
    <${O} ...${T("usuario")} onInput=${j=>w("usuario",j.trim().toLowerCase())} maxLength=${40} describedBy=${q("usuario",!0)} required />
  <//>`,ge=a`<${E} id="user-telefono" label="Teléfono (opcional)" hint="Para entregarle su acceso por un canal privado." error=${x.telefono}>
      <${O} ...${T("telefono")} onInput=${j=>w("telefono",j)} placeholder="099 555 0123" maxLength=${20} describedBy=${q("telefono",!0)} />
    <//>
    <${E} id="user-cargo" label="Cargo (opcional)" error=${x.cargo}>
      <${O} ...${T("cargo")} onInput=${j=>w("cargo",j)} maxLength=${80} describedBy=${q("cargo")} />
    <//>
    <${E} id="user-area" label="Área">
      <${z} id="user-area" value=${b.area} onChange=${j=>w("area",j)} options=${Xo(s,b.area)} />
    <//>
    <${E} id="user-responsable" label="Responde por su acceso" hint="Quien confirma cada cierto tiempo que todavía lo necesita.">
      <${z}
        id="user-responsable"
        value=${b.responsable}
        onChange=${j=>w("responsable",j)}
        options=${fr(i.filter(j=>j.user!==b.usuario),"Nadie todavía")}
        describedBy="user-responsable-hint"
      />
    <//>
    <${E} id="user-vinculo" label="Vínculo">
      <${z} id="user-vinculo" value=${b.vinculo} onChange=${j=>w("vinculo",j)} options=${Fa} />
    <//>
    ${b.vinculo!=="interno"?a`<${E} id="user-fin_acceso" label="Trabaja hasta" hint="Ese día su acceso termina, aunque el token dure más." error=${x.fin_acceso}>
            <${O}
              ...${T("fin_acceso")}
              type="date"
              min=${e==="create"?C.today:void 0}
              onInput=${j=>w("fin_acceso",j)}
              describedBy=${q("fin_acceso",!0)}
              required
            />
          <//>`:null}`;return a`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${I} noValidate>
    ${u?a`<${R} ...${u} />`:null}
    <section class="group/form-parte grid gap-3.5 pt-4 border-t border-linea first-of-type:pt-0 first-of-type:border-0" aria-labelledby="user-parte-persona">
      <${P} level=${2} id="user-parte-persona">${G?"La cuenta":"La persona"}<//>
      ${e==="create"&&p?a`<${Ne} id="user-servicio" checked=${G} onChange=${K} label="Es una cuenta de servicio: la usa un script o la integración continua, no una persona" />`:null}
      <div class="grid gap-4 @min-[34rem]:grid-cols-2">
        <${E} id="user-nombre" label="Nombre" error=${x.nombre}>
          <${O} ...${T("nombre")} onInput=${S} maxLength=${120} describedBy=${q("nombre")} required autofocus=${e==="create"} />
        <//>
        ${e==="create"?oe:null}
        <${E} id="user-email" label="Correo" error=${x.email}>
          <${O} ...${T("email")} type="email" onInput=${j=>w("email",j)} maxLength=${200} describedBy=${q("email")} required />
        <//>
        ${G?null:ge}
      </div>
    </section>
    <section class="group/form-parte grid gap-3.5 pt-4 border-t border-linea first-of-type:pt-0 first-of-type:border-0" aria-labelledby="user-parte-acceso">
      <div class="group/actions flex flex-wrap items-center gap-2 justify-between group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${P} level=${2} id="user-parte-acceso">Qué puede hacer<//>
        ${e==="create"&&!G&&i.length?a`<div class="grid content-start gap-1 min-w-0">
                <label class="sr-only" for="user-copiar">Copiar el acceso de otra persona</label>
                <${z} id="user-copiar" value="" onChange=${N} options=${fr(i,"Copiar el acceso de…")} />
              </div>`:null}
      </div>
      <fieldset class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0">
        <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">Rol</legend>
        <div class="grid gap-2 @min-[34rem]:grid-cols-2">
          ${A.map((j,Q)=>a`<label key=${j} class="grid content-start gap-x-2.5 p-3 border rounded-lg border-linea transition-colors cursor-pointer [grid-template-columns:auto_1fr] [&_input]:w-3.5 [&_input]:h-3.5 [&_input]:mt-0.5 has-[*:checked]:border-accion has-[*:focus-visible]:outline-2 has-[*:focus-visible]:outline-accion hover:bg-hundido has-[*:checked]:bg-accion-tenue [&_small]:text-nota [&_small]:text-suave has-[*:disabled]:cursor-not-allowed has-[*:disabled]:opacity-60 [&_input]:accent-accion [&_small]:[grid-column-start:2]">
              <input
                type="radio"
                name="user-rol"
                id=${Q?`user-rol-${j}`:"user-rol"}
                checked=${b.rol===j}
                disabled=${d}
                onChange=${()=>w("rol",j)}
                aria-describedby=${x.rol?"user-rol-error":void 0}
              />
              <span>${bo(j)}</span>
              <small>${Ky[j]??""}</small>
            </label>`)}
        </div>
        ${d?a`<p class="wrap-anywhere text-nota text-tenue">No puede quitarse a sí mismo el rol de administrador.</p>`:null}
        ${x.rol?a`<p id="user-rol-error" class="text-nota font-medium text-error animate-cae">${x.rol}</p>`:null}
      </fieldset>
      <fieldset class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0">
        <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">Proyectos</legend>
        <${Ne}
          id="user-proyectos"
          checked=${b.todos}
          onChange=${j=>w("todos",j)}
          label="Todos los proyectos, también los que se creen después"
          describedBy=${q("proyectos")}
        />
        ${b.todos?null:n.length?a`<${ib}
                  id="user-proyectos-lista"
                  projects=${n}
                  value=${b.proyectos}
                  onChange=${j=>w("proyectos",j)}
                  invalid=${!!x.proyectos}
                  describedBy=${q("proyectos")}
                />`:a`<p class="wrap-anywhere text-nota text-tenue">No hay proyectos registrados en el vault.</p>`}
        ${x.proyectos?a`<p id="user-proyectos-error" class="text-nota font-medium text-error animate-cae">${x.proyectos}</p>`:null}
      </fieldset>
    </section>
    <section class="group/form-parte grid gap-3.5 pt-4 border-t border-linea first-of-type:pt-0 first-of-type:border-0" aria-labelledby="user-parte-entrada">
      <${P} level=${2} id="user-parte-entrada">${e==="create"?"Cómo entra y hasta cuándo":"Hasta cuándo"}<//>
      <div class="grid gap-4 @min-[34rem]:grid-cols-2">
        ${e==="create"&&p&&!G?a`<${E}
                id="user-entrega"
                label="Cómo entra"
                hint="Con el enlace elige su contraseña (sirve una vez, por 24 horas); el token personal es para un Claude Code que no entra con su usuario y contraseña."
                error=${x.entrega}
              >
                <${z}
                  id="user-entrega"
                  value=${b.entrega??"enlace"}
                  onChange=${j=>w("entrega",j)}
                  options=${eb}
                  invalid=${!!x.entrega}
                  describedBy=${q("entrega",!0)}
                />
              <//>`:null}
        ${e==="create"?a`<${E}
                id="user-dias"
                label="Días de vigencia del token"
                hint=${G?"Elíjalos a mano: un token de un script que no vence es un riesgo.":"El token vence esa cantidad de días después de hoy."}
                error=${x.dias}
              >
                <${O} ...${T("dias")} type="number" onInput=${j=>w("dias",j)} min="1" max=${String(ar)} describedBy=${q("dias",!0)} required />
              <//>`:a`<${E} id="user-vence" label="El token vence" hint=${F} error=${x.vence}>
                <${O}
                  ...${T("vence")}
                  type="date"
                  onInput=${j=>w("vence",j)}
                  min=${C.today}
                  max=${C.latest}
                  describedBy=${q("vence",!0)}
                  disabled=${k}
                  required
                />
              <//>`}
        ${G||e!=="create"?null:a`<${E} id="user-solicitud" label="Solicitud o motivo (opcional)" hint="Queda para siempre en el registro de auditoría del alta: no escriba datos personales." error=${x.solicitud}>
                <${O} ...${T("solicitud")} onInput=${j=>w("solicitud",j)} placeholder="SOL-1042" maxLength=${200} describedBy=${q("solicitud",!0)} />
              <//>`}
      </div>
    </section>
    <div class="group/actions sticky bottom-0 flex flex-wrap items-center gap-2 -mx-4 -mb-4 px-4 py-3 border-t [border-bottom-right-radius:var(--radius-xl)] [border-bottom-left-radius:var(--radius-xl)] border-linea bg-superficie group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${c}>${e==="create"?"Crear usuario":"Guardar cambios"}<//>
      <${_} variant="secondary" disabled=${c} onClick=${v}>Cancelar<//>
    </div>
  </form>`}function Tn(e=!0,{people:o=!1}={}){let r=D(e?"/config":null),t=D(e?"/projects":null),n=D(e&&o?"/users":null);return{roles:r.data?.roles,areas:r.data?.areas,projects:t.data,users:n.data,error:r.error??t.error,retry:()=>{r.reload(),t.reload()}}}var Yy="Lo que se entrega al usuario nuevo se muestra una sola vez: si sale ahora, se pierde y hay que emitirlo de nuevo. ¿Salir de todos modos?";function Xy(e,o){return e instanceof ce&&e.code==="NO_PUBLIC_URL"?{...o,error:{...o.error,title:"Falta la dirección del servidor para el enlace"},fields:{entrega:"No se creó el usuario. Fije la dirección en Sistema → Servidor, o elija «Solo un token personal»."}}:e instanceof ce&&e.code==="POSSIBLE_DUPLICATE"?{...o,error:{...o.error,title:"El usuario ya existe"},fields:{usuario:"Ya hay un usuario activo con ese nombre: ábralo desde Usuarios para editarlo o renovar su token."}}:o}function sb(){let e=Tn(!0,{people:!0}),o=So(ye()),[r,t]=$(null),n=xe(async l=>{t(await M.post("/users",ab(l)))},Xy),i=oo(n.busy||r!==null,Yy);if(r)return a`<${J} title="Usuario creado">
      <${Qg} created=${r} onDone=${()=>{i(),Ie(`/usuarios/${r.usuario.user}`)}} />
    <//>`;let s=a`<${U} label="Preparando el formulario" />`;return e.roles&&e.projects?s=a`<${Cn}
      mode="create"
      initial=${{...Tt(),...o?{entrega:"enlace"}:{}}}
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
    />`:e.error&&(s=a`<${R} ...${e.error} onRetry=${e.retry} />`),a`<${J} title="Nuevo usuario">${s}<//>`}var Jy={ninguno:"Sin segundo factor.",pendiente:"Segundo factor sin confirmar: todavía no cuenta.",activo:"Segundo factor activo."},Zy={ninguna:"Sin contraseña: no entra hasta recibir una temporal o un enlace para elegirla.",temporal:"Temporal: la cambia la próxima vez que entre.",propia:"Propia."};function lb({status:e,self:o=!1,busy:r=!1,onTemporary:t,onReset:n,onUnlock:i,onRemoveFactor:s}){let l=e.bloqueo;return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="cuenta-titulo">
    <${P} level=${2} id="cuenta-titulo">Contraseña del panel<//>
    <p>${Zy[e.contrasena]}</p>
    <p>${Jy[e.segundo_factor]}${e.segundo_factor==="activo"?` ${ra(e.codigos_respaldo??0)}.`:""}${e.segundo_factor!=="activo"&&e.segundo_factor_obligatorio?" Su rol lo exige: lo configura al entrar.":""}</p>
    ${e.fallos?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${X(e.fallos,"intento fallido","intentos fallidos")} desde el último ingreso.</p>`:null}
    ${l?a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status">
            <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Cuenta bloqueada desde ${l.direccion} por intentos fallidos</p>
            <p class="mt-0.5 text-nota">
              ${l.hasta?`Desde esa dirección puede volver a intentar a partir de ${ee(l.hasta)}.`:"Desde esa dirección, solo un administrador puede desbloquearla."}
              Desde otra entra igual.
            </p>
          </div>`:null}
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} variant="secondary" busy=${r} onClick=${n}>Enlace para elegir contraseña<//>
      <${_} variant="secondary" busy=${r} onClick=${t}>Dar contraseña temporal<//>
      ${l?a`<${_} variant="secondary" busy=${r} onClick=${i}>Desbloquear<//>`:null}
      ${e.segundo_factor==="ninguno"?null:o?a`<${W} to="/cuenta">Su segundo factor, en Mi cuenta<//>`:a`<${_} variant="danger" busy=${r} onClick=${s}>Quitar segundo factor<//>`}
    </div>
  </section>`}function db({user:e,password:o,self:r=!1,onDone:t}){return a`<div class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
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
  </div>`}function pb({reset:e,name:o,onDone:r}){let t=e.reinicia_segundo_factor?". También le quita el segundo factor: si su rol lo exige, configura uno nuevo al entrar":"",n=`Entrégueselo a ${o} por un canal privado, después de confirmar que es quien lo pide. Sirve una vez, hasta el ${ee(e.vence)}; con él elige su contraseña y sus sesiones abiertas se cierran${t}.`;return a`<div class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
    <${P} level=${2}>Enlace para ${o}<//>
    <div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="alert">
      <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Este enlace se muestra una sola vez</p>
      <p class="mt-0.5 text-nota">${n}</p>
    </div>
    <${ao} id="enlace-restablecer" label=${`Enlace de ${e.usuario}`} value=${e.enlace} autofocus />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} onClick=${r}>Ya lo guardé<//>
    </div>
  </div>`}function cb({user:e,token:o,self:r=!1,sessionFollows:t=!0,onDone:n}){let i=`${r?"Su token":`Token de ${e.user}`} (vence el ${Oe(e.expires)})`;return a`<div class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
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
  </div>`}function ub({user:e,self:o}){let r=null;e.active?e.service?r=a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Es una cuenta de servicio: la usa un script o la integración continua, entra solo con su token y no tiene contraseña ni segundo factor.</p>`:o&&(r=a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Es su propio usuario: no puede revocarlo ni quitarse el rol de administrador. Si renueva el token, el panel sigue con el nuevo.</p>`):r=a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Este usuario está revocado y su token no funciona; su ficha en el vault queda archivada y sigue como autora de lo que escribió. Para darle
      acceso otra vez, <${W} to="/usuarios/nuevo">créelo de nuevo<//> con el mismo usuario: recibe un token nuevo y la ficha vuelve a estar vigente.
    </p>`;let t=e.datos??{},n=e.service?null:a`<div class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
        <${P} level=${2}>La persona<//>
        <${ve}
          items=${[{label:"Cargo",value:t.cargo||"—"},{label:"Área",value:t.area||"—"},{label:"Teléfono",value:t.telefono||"—"},{label:"Responde por su acceso",value:t.responsable?a`<${W} to=${`/usuarios/${t.responsable}`}>${t.responsable}<//>`:"—"},{label:"Vínculo",value:gr(Fa,t.vinculo||"interno")},...t.fin_acceso?[{label:"Trabaja hasta",value:Oe(`${t.fin_acceso}T12:00:00`)}]:[]]}
        />
      </div>`;return a`<div class="group/grid grid items-start gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(19rem,_100%),_1fr))]">
      <div class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
        <${P} level=${2}>Su acceso<//>
        <${ve}
        items=${[{label:"Usuario",value:a`<code>${e.user}</code>`},{label:"Nombre",value:e.name},{label:"Correo",value:e.email},{label:"Rol",value:at(e)},{label:"Proyectos",value:Sr(e.projects)},{label:"Creado",value:ee(e.created)},{label:"El token vence",value:a`${ee(e.expires)} <${Yo} user=${e} />`},{label:"Ficha en el vault",value:a`<${Be} id=${`USR-${e.user}`} />`}]}
      />
      </div>
      ${n}
    </div>
    ${r}`}var ex="El token nuevo se muestra una sola vez: si sale ahora, se pierde y hay que renovarlo otra vez. ¿Salir de todos modos?",ox="El enlace se muestra una sola vez: si sale ahora, se pierde y hay que dar otro. ¿Salir de todos modos?",rx="La contraseña temporal se muestra una sola vez: si sale ahora, se pierde y hay que dar otra. ¿Salir de todos modos?";function mb({params:e}){let o=e.user??"",r=Ss.test(o),t=`/users/${o}`,n=ye(),i=n?.user.user===o,s=So(n),l=D(r?t:null),[d,p]=$("view"),[c,u]=$(null),[f,m]=$("180"),[v,b]=$(""),[g,x]=$(null),[h,y]=$(null),[C,k]=$(null),[w,K]=$(!1),I=D(r&&s?`${t}/cuenta`:null),q=Tn(d==="edit",{people:!0}),T=we(),G=ae(async He=>{let To=await M.post(`${t}/renew`,{dias:He});i&&!s&&dt({token:To.token,user:To.usuario}),x(To)}),[A,S]=$(!1),N=ae(async()=>{let He=await M.del(t);V({kind:"ok",title:`Se revocó a ${He.name}`,detail:`El token de ${He.user} ya no funciona.`}),S(!0),l.reload()}),F=ae(async()=>{y(await M.post(`${t}/contrasena`))}),oe=ae(async()=>{k(await M.post(`${t}/restablecer`,{segundo_factor:w}))}),ge=ae(async()=>{await M.post(`${t}/desbloquear`),V({kind:"ok",title:`Se desbloqueó a ${o}`,detail:"Puede volver a iniciar sesión."}),I.reload()}),j=ae(async()=>{await M.del(`${t}/segundo-factor`),V({kind:"ok",title:`Se quitó el segundo factor de ${o}`,detail:"Sus sesiones se cerraron; si su rol lo exige, configura uno nuevo al entrar."}),I.reload()}),Q=oo(G.busy||g!==null||h!==null||C!==null,h?rx:C?ox:ex);Y(()=>{!A||l.data?.active!==!1||(S(!1),document.getElementById(eo)?.focus())},[A,l.data]);let se=xe(async He=>{if(!l.data)return;let To=nb(He,l.data);if(Object.keys(To).length){let nr=await M.patch(t,To);i&&dt({user:nr}),V({kind:"ok",title:"Cambios guardados",detail:`${nr.name} (${nr.user})`}),l.reload()}else V({kind:"ok",title:"No había cambios que guardar"});p("view"),T(eo)}),_e=()=>{se.clear(),p("edit")},B=()=>{se.clear(),p("view"),T(eo)},ne=()=>{m("180"),b(""),u("renew")},Ae=async()=>{let He=Ts(f);if(He){b(He);return}await G.run(Number(f)),u(null)},Ee=async()=>{await N.run(),u(null)},be=async()=>{await j.run(),u(null)},Ge=()=>{K(!1),u("reset")},ho=async()=>{await oe.run(),u(null)},_o=async()=>{await F.run(),u(null)};if(!r)return a`<${J} title="Usuario">
      <${Pe} title="No existe ese usuario."><${W} to="/usuarios">Volver a Usuarios<//><//>
    <//>`;if(g){let He=()=>{Q(),x(null),l.reload(),T(eo)};return a`<${J} title=${i?"Su token nuevo":"Token renovado"}>
      <${cb} user=${g.usuario} token=${g.token} self=${i} sessionFollows=${!s} onDone=${He} />
    <//>`}if(C){let He=()=>{Q(),k(null),I.reload(),T(eo)};return a`<${J} title="Enlace para elegir contraseña">
      <${pb} reset=${C} name=${l.data?.name??o} onDone=${He} />
    <//>`}if(h){let He=()=>{Q(),y(null),I.reload(),T(eo)};return a`<${J} title="Contraseña temporal">
      <${db} user=${h.usuario} password=${h.contrasena} self=${i} onDone=${He} />
    <//>`}let L=l.data,te=l.loading?a`<${U} label="Cargando el usuario" />`:null;L&&d==="edit"?(te=a`<${U} label="Preparando el formulario" />`,q.roles&&q.projects?te=a`<${Cn}
        mode="edit"
        initial=${Tt(L)}
        roles=${q.roles}
        projects=${q.projects}
        users=${q.users}
        areas=${q.areas}
        expires=${L.expires}
        self=${i}
        busy=${se.busy}
        error=${se.failure?.error??null}
        fieldErrors=${se.failure?.fields}
        onSubmit=${se.submit}
        onCancel=${B}
      />`:q.error&&(te=a`<${R} ...${q.error} onRetry=${q.retry} />`)):L&&(te=a`<${ub} user=${L} self=${i} />
      ${L.active&&!L.service&&le(L.role,"revisor")?a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="ausencia-titulo">
              <${P} level=${2} id="ausencia-titulo">Ausencia<//>
              <${ga} user=${L.user} until=${L.ausente_hasta} onSaved=${l.reload} />
            </section>`:null}
      ${I.error?a`<${R} ...${I.error} onRetry=${I.reload} />`:null}
      ${L.active&&!L.service&&I.data?a`<${lb}
              status=${I.data}
              self=${i}
              busy=${F.busy||oe.busy||ge.busy||j.busy}
              onTemporary=${()=>u("temporary")}
              onReset=${Ge}
              onUnlock=${()=>ge.run()}
              onRemoveFactor=${()=>u("factor")}
            />`:null}`);let $e=a`<${W} variant="secondary" to=${ha({usuario:o})}>Ver en la auditoría<//>`,je=L&&d==="view"?L.active?a`<${_} variant="secondary" onClick=${_e}>Editar<//>
            <${_} variant="secondary" onClick=${ne}>Renovar token<//>
            ${$e}
            ${i?null:a`<${_} variant="danger" onClick=${()=>u("revoke")}>Revocar<//>`}`:$e:null;return a`<${J}
    title=${L?d==="edit"?`Editar a ${L.name}`:L.name:o}
    mark=${L?a`<${Qo} name=${L.name} user=${L.user} size="lg" />`:void 0}
    actions=${je}
  >
    ${l.error?a`<${R} ...${l.error} onRetry=${l.reload} />`:null}
    ${te}
    ${L?a`<${ke}
              id="renovar"
              open=${c==="renew"}
              title=${i?"¿Renovar su token?":`¿Renovar el token de ${L.name}?`}
              description=${`Al confirmar, el token actual deja de funcionar y se emite uno nuevo, que se muestra una sola vez.${i&&!s?" El panel sigue con el nuevo.":""}`}
              confirmLabel="Renovar token"
              busy=${G.busy}
              onConfirm=${Ae}
              onCancel=${()=>u(null)}
            >
              <${E} id="renovar-dias" label="Días de vigencia del token nuevo" error=${v}>
                <${O}
                  id="renovar-dias"
                  type="number"
                  value=${f}
                  onInput=${He=>{m(He),b("")}}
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
              title=${`¿Revocar a ${L.name}?`}
              description=${`El token de ${L.name} deja de funcionar al instante. La ficha USR-${L.user} queda archivada: sigue como autora de lo que escribió.`}
              confirmLabel="Revocar"
              tone="danger"
              busy=${N.busy}
              onConfirm=${Ee}
              onCancel=${()=>u(null)}
            />
            <${ke}
              id="contrasena-temporal"
              open=${c==="temporary"}
              title=${i?"¿Darse una contraseña temporal?":`¿Dar una contraseña temporal a ${L.name}?`}
              description=${`La contraseña actual deja de valer, se cierran las sesiones abiertas${i?", también esta,":""} y la cuenta se desbloquea. La temporal se muestra una sola vez y se cambia al entrar.`}
              confirmLabel="Dar contraseña temporal"
              busy=${F.busy}
              onConfirm=${_o}
              onCancel=${()=>u(null)}
            />
            <${ke}
              id="enlace-contrasena"
              open=${c==="reset"}
              title=${`¿Dar a ${L.name} un enlace para elegir su contraseña?`}
              description="Para quien la olvidó o todavía no tiene: el enlace sirve una vez y por 24 horas, y se muestra una sola vez. Al usarlo, su contraseña cambia y sus sesiones se cierran. Uno nuevo anula los anteriores sin usar."
              confirmLabel="Dar enlace"
              busy=${oe.busy}
              onConfirm=${ho}
              onCancel=${()=>u(null)}
            >
              <${Ne}
                id="enlace-segundo-factor"
                checked=${w}
                onChange=${K}
                label="También quitarle el segundo factor (perdió el teléfono y los códigos de respaldo)"
              />
            <//>
            <${ke}
              id="quitar-segundo-factor"
              open=${c==="factor"}
              title=${`¿Quitar el segundo factor de ${L.name}?`}
              description="Para cuando perdió el teléfono y sus códigos de respaldo: se borran el factor y los códigos, y se cierran sus sesiones. Si su rol lo exige, configura uno nuevo al entrar."
              confirmLabel="Quitar segundo factor"
              tone="danger"
              busy=${j.busy}
              onConfirm=${be}
              onCancel=${()=>u(null)}
            />`:null}
  <//>`}var An={min:1024,max:65535};function fb(e,o){let r={};e.trim()||(r.nombre="Escriba un nombre que diga de quién es, por ejemplo «Claude Code de dfranco».");let t=Number(o);return(!/^\d+$/.test(o.trim())||t<An.min||t>An.max)&&(r.puerto=`Indique el puerto de vuelta que usará Claude Code, de ${An.min} a ${An.max}.`),r}function gb(e){return e==="manual"?"registrado a mano":"se registró solo"}function bb({clients:e,unavailable:o,registered:r,busy:t,failure:n,onRegister:i,onRemove:s,onDismiss:l}){let[d,p]=$(!1),[c,u]=$(""),[f,m]=$(""),[v,b]=$({}),g={...v,...n?.fields??{}},x=h=>{h.preventDefault();let y=fb(c,f);b(y),!Object.keys(y).length&&(i(c.trim(),Number(f)),p(!1),u(""),m(""))};return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="aplicaciones-titulo">
    <${P} level=${2} id="aplicaciones-titulo">Aplicaciones conectadas<//>
    ${o?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${o}</p>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Los Claude Code que piden tokens con el usuario y la contraseña de cada persona. Quitar uno corta ya todos sus tokens.</p>
            ${n?a`<${R} ...${n.error} />`:null}
            ${r?a`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
                    <p>Se registró «${r.nombre}». Dele este comando a su dueño: lo pega en una terminal de su PC.</p>
                    <${ao} id="cliente-comando" label="Comando para Claude Code" value=${r.comando} autofocus />
                    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} variant="secondary" onClick=${l}>Listo<//></div>
                  </div>`:null}
            ${e?.length?a`<ul class="grid gap-1 p-0 list-none">
                    ${e.map(h=>a`<li key=${h.client_id}>
                        ${h.nombre} · <code class="wrap-anywhere">${h.client_id}</code> · ${gb(h.origen)} el ${ee(h.registrado)} ·
                        ${h.ultimo_uso?`último uso el ${ee(h.ultimo_uso)}`:"sin uso todavía"}
                        <${_} variant="danger" size="sm" busy=${t} onClick=${()=>s(h)}>Quitar<//>
                      </li>`)}
                  </ul>`:e?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Ninguna todavía: Claude Code se registra solo la primera vez que alguien entra con su usuario.</p>`:null}
            ${d?a`<form class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" onSubmit=${x} noValidate>
                    <${E} id="cliente-nombre" label="Nombre" error=${g.nombre??""}>
                      <${O} id="cliente-nombre" value=${c} onInput=${u} maxLength=${100} invalid=${!!g.nombre} required autofocus />
                    <//>
                    <${E} id="cliente-puerto" label="Puerto de vuelta" hint="El que se le pasa a Claude Code con --callback-port." error=${g.puerto??""}>
                      <${O} id="cliente-puerto" type="number" value=${f} onInput=${m} invalid=${!!g.puerto} describedBy="cliente-puerto-hint" required />
                    <//>
                    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
                      <${_} type="submit" busy=${t}>Registrar<//>
                      <${_} variant="secondary" disabled=${t} onClick=${()=>p(!1)}>Cancelar<//>
                    </div>
                  </form>`:a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
                    <${_} variant="secondary" onClick=${()=>p(!0)}>Registrar una a mano<//>
                  </div>`}`}
  </section>`}var $b=[{key:"user",label:"Usuario",sort:e=>e.name,render:e=>a`<${Ke} to=${`/usuarios/${e.user}`} title=${e.name} id=${e.user} mark=${a`<${Qo} name=${e.name} user=${e.user} />`} />`},{key:"area",label:"Área",sort:e=>e.datos?.area??"",render:e=>a`${e.datos?.area||"—"}${e.datos?.cargo?a`<span class="block text-nota text-tenue">${e.datos.cargo}</span>`:null}`},{key:"role",label:"Rol",sort:e=>at(e),render:e=>at(e)},{key:"status",label:"Estado",nowrap:!0,render:e=>a`<${Yo} user=${e} />`},{key:"projects",label:"Proyectos",nowrap:!0,render:e=>e.projects.length>2?a`${e.projects.slice(0,2).join(", ")}<span class="block text-nota text-tenue">y ${e.projects.length-2} más</span>`:Sr(e.projects)},{key:"expires",label:"Vence",nowrap:!0,sort:e=>e.expires,render:e=>Oe(e.expires)}];function tx(e){return[{key:"kit",label:"Kit",nowrap:!0,render:o=>rp(o.kitUsage,e)},{key:"actividad",label:"Última actividad",nowrap:!0,sort:o=>o.kitUsage?.ultima_actividad??"",render:o=>o.kitUsage?.ultima_actividad?Oe(o.kitUsage.ultima_actividad):"—"},{key:"entradas",label:"Entradas, 30 días",numeric:!0,sort:o=>o.kitUsage?.entradas_30d??0,render:o=>String(o.kitUsage?.entradas_30d??0)}]}function vb({users:e,kitVersion:o}){let r=o?[...$b,...tx(o)]:$b;return a`<${de} caption="Usuarios" columns=${r} rows=${e} rowKey=${t=>t.user} pageSize=${25} start=${{key:"user"}} empty="Ningún usuario coincide con esos filtros." />`}var ax="Claude Code entra con el usuario y la contraseña de cada persona solo con las cuentas en la base de datos y la dirección del servidor fijada en Sistema → Servidor; hasta entonces, cada uno entra con su token personal.";function hb({params:e={}}){let o=D("/users"),r=D("/config"),t=ye(),n=Ho(t?.user),i=D(n?"/kit":null),[s,l]=$(!1),[d,p]=$(e.sin_actividad==="si"),[c,u]=$(!1),[f,m]=vo("usuarios",{text:"",role:"",area:""}),v=ep(o.data??[],i.data),b=v.filter(T=>!T.active).length,g=Xg(op(s?v:v.filter(T=>T.active),{idle:d,outdated:c}),f),x=i.data?.dias_sin_actividad??14,h=So(t),y=D(h&&n?"/oauth/clients":null),[C,k]=$(null),[w,K]=$(null),I=xe(async(T,G)=>{k(await M.post("/oauth/clients",{nombre:T,puerto:G})),y.reload()}),q=ae(async()=>{w&&(await M.del(`/oauth/clients/${encodeURIComponent(w.client_id)}`),V({kind:"ok",title:`Se quitó «${w.nombre}»`,detail:"Sus tokens ya no sirven: quien la usaba vuelve a entrar desde Claude Code."}),K(null),y.reload())});return a`<${J}
    help=${Me("/usuarios")} title="Usuarios" actions=${a`<${W} to="/usuarios/nuevo" variant="primary">Nuevo usuario<//>`}>
    ${o.error?a`<${R} ...${o.error} onRetry=${o.reload} />`:null}
    ${i.error?a`<${R} ...${i.error} onRetry=${i.reload} />`:null}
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
                options=${[{value:"",label:"Todos los roles"},...Object.keys(Qt).map(T=>({value:T,label:bo(T)}))]}
              />
              <label class="sr-only" for="usuarios-area">Área</label>
              <${z}
                id="usuarios-area"
                value=${f.area??""}
                onChange=${T=>m({...f,area:T})}
                options=${[{value:"",label:"Todas las áreas"},...Xo(r.data?.areas).slice(1)]}
              />
              ${b?a`<${Ne} id="ver-revocados" checked=${s} onChange=${l} label=${`Mostrar los revocados (${b})`} />`:null}
              <${Ne} id="sin-actividad" checked=${d} onChange=${p} label=${`Sin actividad en ${x} días`} />
              <${Ne} id="kit-desactualizado" checked=${c} onChange=${u} label="Kit desactualizado" />
            </div>
            <${vb} users=${g} kitVersion=${i.data?.version} />
            <p class="px-4 py-2 border-t border-linea text-nota text-suave" aria-live="polite">${g.length} de ${X(v.length,"usuario","usuarios")}</p>
          </div>`:o.loading?a`<${U} label="Cargando los usuarios" />`:null}
    ${y.error?a`<${R} ...${y.error} onRetry=${y.reload} />`:null}
    <${bb}
      clients=${y.data??null}
      unavailable=${h?void 0:ax}
      registered=${C}
      busy=${I.busy||q.busy}
      failure=${I.failure}
      onRegister=${(T,G)=>I.submit(T,G)}
      onRemove=${K}
      onDismiss=${()=>k(null)}
    />
    <${ke}
      id="quitar-cliente"
      open=${w!==null}
      title=${w?`¿Quitar «${w.nombre}»?`:""}
      description="Todos los tokens que obtuvo dejan de servir ahora mismo. Si Claude Code se registra solo, vuelve a aparecer la próxima vez que alguien entre con él."
      confirmLabel="Quitar"
      tone="danger"
      busy=${q.busy}
      onConfirm=${()=>q.run()}
      onCancel=${()=>K(null)}
    />
  <//>`}function nx(e,o,r){let t=`${X(e.total,"entrada","entradas")}; muestra de ${e.muestra.length}, abiertas ${o}.`;return r?t:`${t} Abra cada una antes de aceptar el grupo.`}function _b({groups:e,seen:o,opening:r,preview:t=null,accepting:n,onOpen:i,onAccept:s}){return e.length?a`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    ${e.map((l,d)=>{let p=Gm(l,o),c=l.muestra.filter(f=>o.includes(f.id)).length,u=`catalogo-grupo-${d}`;return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" key=${l.grupo} aria-labelledby=${u}>
        <${P} level=${3} id=${u}>${vn(l)} · ${l.autor||"sin autor"} · ${fe(l.dia)}<//>
        <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
          ${nx(l,c,p)}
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
          <${_} busy=${n===l.grupo} disabled=${!p} onClick=${()=>s(l)}>Aceptar el grupo<//>
        </div>
      </section>`})}
  </div>`:a`<${Pe} title="No hay catálogo esperando aceptación." />`}var ix=[{key:"entrada",label:"Entrada",render:e=>a`<${Ke} mark=${a`<${Co} type=${e.tipo} />`} to=${`/entradas/${e.id}`} title=${e.titulo} id=${e.id} />`},{key:"tipo",label:"Tipo",nowrap:!0,render:e=>ze(e.tipo)},{key:"proyecto",label:"Proyecto",nowrap:!0,render:e=>e.proyecto??"—"},{key:"verificado_por",label:"La verificó",nowrap:!0,render:e=>e.verificado_por??"—"},{key:"fecha_verificacion",label:"Verificada el",nowrap:!0,render:e=>fe(e.fecha_verificacion)},{key:"revisar_en",label:"Se revisa desde",nowrap:!0,render:e=>fe(e.revisar_en)}];function yb({rows:e}){return a`<${de}
    caption="Conocimiento para revisar de nuevo"
    columns=${ix}
    rows=${e}
    rowKey=${o=>o.id}
    empty="No hay conocimiento verificado que deba revisarse de nuevo."
  />`}function sx(e){if(!e?.length)return null;let o=e.map(r=>`${r.por} (${r.resultado}): ${r.nota??""}`).join(`
`);return a`<${Z} tone="warn" dot=${!0}><span title=${o}>Reportada</span><//>`}function lx(e){return e?a`<${Z} tone="info" dot=${!0}><${W} to=${`/propuestas/${e}`}>Propuesta pendiente<//><//>`:null}var dx=[{key:"entrada",label:"Entrada",render:e=>a`<${Ke} mark=${a`<${Co} type=${e.tipo} />`} to=${`/entradas/${e.id}`} title=${e.titulo} id=${e.id} /> ${sx(e.reportada)} ${os(e.evidencia)}
        ${lx(e.propuesta_pendiente)}`},{key:"tipo",label:"Tipo",nowrap:!0,render:e=>ze(e.tipo)},{key:"proyecto",label:"Proyecto",nowrap:!0,render:e=>e.proyecto??"—"},{key:"modulo",label:"Módulo",nowrap:!0,render:e=>e.modulo??"—"},{key:"autor",label:"Autor",nowrap:!0,render:e=>e.autor||"—"},{key:"estado",label:"Estado",nowrap:!0,render:e=>a`<${ko} value=${e.estado} />`},{key:"espera",label:"En espera",nowrap:!0,render:e=>a`<span title=${`Desde el ${fe(e.espera_desde??e.creado)}`}>${X(e.dias_en_espera,"día","días")}</span>`}];function xb({rows:e,onReassign:o}){let r={key:"asignado",label:"Asignado",render:t=>a`<${kn} asignado=${t.asignado} venceEl=${t.vence_el} vencido=${t.vencido} onReassign=${o?()=>o(t):void 0} />`};return a`<${de}
    caption="Conocimiento por verificar"
    columns=${[...dx,r]}
    rows=${e}
    rowKey=${t=>t.id}
    empty="No hay conocimiento esperando verificación con esos filtros."
  />`}var kb=[...qr.estado_cambio,...qr.estado_decision],As={tab:"conocimiento",filters:$n,offset:0,catalogProject:""},px=[["estado",e=>kb.includes(e)],["evidencia",e=>as.some(o=>o.value===e)],["espera",e=>ts.some(o=>String(o)===e)],["espera_desde",e=>ns.some(o=>o.value===e&&e!=="")]];function cx(e,o={}){let r=px.filter(([t,n])=>typeof o[t]=="string"&&n(o[t]));return r.length?{...As,filters:{...$n,...Object.fromEntries(r.map(([t])=>[t,o[t]]))}}:{...As,...e,filters:{...$n,...e.filters}}}function wb(e){return e==="catalogo"||e==="revision"?e:"conocimiento"}function Eb({params:e={}}){let[o,r]=$(null),[t,n]=vo("verificacion",As,F=>cx(F,e)),{filters:i}=t,s=D("/projects"),l=D(t.tab==="conocimiento"?Vm(i,t.offset):null),d=D(t.tab==="catalogo"?Hm(t.catalogProject):null),p=t.reviewProject??"",c=t.reviewOffset??0,u=D(t.tab==="revision"?Xm(p,c):null);Do(l.data?.total,t.offset,xt,F=>n({...t,offset:F})),Do(u.data?.total,c,wt,F=>n({...t,reviewOffset:F}));let[f,m]=$([]),[v,b]=$(null),[g,x]=$(void 0),[h,y]=$(void 0),C=F=>n({...t,filters:F,offset:0}),k=F=>oe=>C({...i,[F]:oe}),w=ae(async F=>{x(F);try{let oe=await M.get(`/entries/${F}`);b({id:oe.id,titulo:oe.titulo,tipo:oe.tipo,cuerpo:oe.body??""}),m(ge=>ge.includes(F)?ge:[...ge,F])}finally{x(void 0)}}),K=ae(async F=>{y(F.grupo);try{let oe=await M.post("/verification/groups/accept",Km(F,f)),ge=oe.omitidas.length?`; ${X(oe.omitidas.length,"quedó afuera","quedaron afuera")}: ${oe.omitidas.map(j=>`${j.id} (${j.motivo})`).join(", ")}`:"";V({kind:"ok",title:`Grupo aceptado: ${vn(F)}`,detail:`${X(oe.verificadas,"entrada verificada","entradas verificadas")}${ge}`})}catch(oe){throw oe instanceof ce&&oe.code==="VERSION_CONFLICT"&&d.reload(),oe}finally{y(void 0)}b(null),d.reload()}),I=l.data?.por_clase??d.data?.por_clase??u.data?.por_clase,q=D("/indicators"),T=[{key:"conocimiento",label:"Conocimiento",...I?{count:I.conocimiento}:{}},{key:"catalogo",label:"Catálogo",...I?{count:I.catalogo}:{}},{key:"revision",label:"Para revisar de nuevo",...I?.revision!==void 0?{count:I.revision}:{}}],G=a`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <div class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="group" aria-label="Filtrar el conocimiento">
      <${E} id="verificacion-proyecto" label="Proyecto">
        <${z} id="verificacion-proyecto" value=${i.proyecto} onChange=${k("proyecto")} options=${io(s.data,"Todos")} />
      <//>
      <${E} id="verificacion-tipo" label="Tipo">
        <${z} id="verificacion-tipo" value=${i.tipo} onChange=${k("tipo")} options=${Ga(rs,"Todos")} />
      <//>
      <${E} id="verificacion-estado" label="Estado">
        <${z}
          id="verificacion-estado"
          value=${i.estado}
          onChange=${k("estado")}
          options=${[{value:"",label:"Todos"},...kb.map(F=>({value:F,label:F}))]}
        />
      <//>
      <details class="[grid-column:1_/_-1] [&>div]:grid [&>div]:items-start [&>div]:gap-3 [&>summary]:w-fit [&>div]:mt-3 [&>summary]:text-nota [&>summary]:font-medium [&>summary]:text-accion [&>div]:animate-cae [&>div]:[grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))]" open=${!!(i.modulo||i.autor||i.espera||i.evidencia||i.espera_desde)}>
        <summary>Más filtros: módulo, autor, espera y evidencia</summary>
        <div>
          <${E} id="verificacion-modulo" label="Módulo" hint="Su ID, como MOD-ERP-CXC.">
            <${O} id="verificacion-modulo" value=${i.modulo} onInput=${k("modulo")} />
          <//>
          <${E} id="verificacion-autor" label="Autor">
            <${O} id="verificacion-autor" value=${i.autor} onInput=${k("autor")} />
          <//>
          <${E} id="verificacion-espera" label="En espera">
            <${z}
              id="verificacion-espera"
              value=${i.espera}
              onChange=${k("espera")}
              options=${[{value:"",label:"Cualquiera"},...ts.map(F=>({value:String(F),label:`Más de ${F} días`}))]}
            />
          <//>
          <${E} id="verificacion-espera-desde" label="Contar la espera desde">
            <${z} id="verificacion-espera-desde" value=${i.espera_desde} onChange=${k("espera_desde")} options=${ns} />
          <//>
          <${E} id="verificacion-evidencia" label="Evidencia">
            <${z}
              id="verificacion-evidencia"
              value=${i.evidencia}
              onChange=${k("evidencia")}
              options=${[{value:"",label:"Cualquiera"},...as]}
            />
          <//>
        </div>
      </details>
    </div>
    ${l.error?a`<${R} ...${l.error} onRetry=${l.reload} />`:null}
    ${l.data?a`<p id="verificacion-total" class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite" tabindex="-1">
              ${X(l.data.total,"entrada espera","entradas esperan")} verificación, de la más antigua a la más nueva.
            </p>
            <${xb}
              rows=${l.data.results}
              onReassign=${F=>r({ids:[F.id],project:F.proyecto??"",kind:"revision",title:F.id})}
            />
            ${l.data.total>xt?a`<${uo}
                    offset=${t.offset}
                    limit=${xt}
                    total=${l.data.total}
                    busy=${l.loading}
                    onChange=${F=>n({...t,offset:F})}
                  />`:null}`:l.loading?a`<${U} label="Cargando la cola" />`:null}
  </div>`,A=a`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <div class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="group" aria-label="Filtrar el catálogo">
      <${E} id="catalogo-proyecto" label="Proyecto">
        <${z}
          id="catalogo-proyecto"
          value=${t.catalogProject}
          onChange=${F=>n({...t,catalogProject:F})}
          options=${io(s.data,"Todos")}
        />
      <//>
    </div>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      El catálogo describe lo que existe y suele cargarse en tandas: se acepta por grupo, después de abrir la muestra que eligió el servidor.
    </p>
    ${d.error?a`<${R} ...${d.error} onRetry=${d.reload} />`:null}
    ${d.data?a`<${_b}
            groups=${d.data.grupos}
            seen=${f}
            opening=${g}
            preview=${v}
            accepting=${h}
            onOpen=${w.run}
            onAccept=${K.run}
          />`:d.loading?a`<${U} label="Cargando el catálogo" />`:null}
  </div>`,S=a`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <div class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="group" aria-label="Filtrar lo que hay que revisar de nuevo">
      <${E} id="revision-proyecto" label="Proyecto">
        <${z}
          id="revision-proyecto"
          value=${p}
          onChange=${F=>n({...t,reviewProject:F,reviewOffset:0})}
          options=${io(s.data,"Todos")}
        />
      <//>
    </div>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      El conocimiento, las decisiones y la arquitectura verificados se revisan de nuevo a los 180 días: si siguen vigentes, se verifican otra vez con lo
      que se comprobó; si no, se devuelven o se propone retirarlos.
    </p>
    ${u.error?a`<${R} ...${u.error} onRetry=${u.reload} />`:null}
    ${u.data?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${X(u.data.total,"entrada","entradas")} para revisar de nuevo, de la que venció primero a la última.</p>
            <${yb} rows=${u.data.results} />
            ${u.data.total>wt?a`<${uo}
                    offset=${c}
                    limit=${wt}
                    total=${u.data.total}
                    busy=${u.loading}
                    onChange=${F=>n({...t,reviewOffset:F})}
                  />`:null}`:u.loading?a`<${U} label="Cargando lo que hay que revisar de nuevo" />`:null}
  </div>`,N={conocimiento:G,catalogo:A,revision:S};return a`<${J}
    help=${Me("/verificacion")}
    title="Verificación"
    description="El conocimiento se abre y se verifica de a una entrada; el catálogo se acepta por grupo, después de abrir una muestra; lo verificado se revisa de nuevo a los 180 días."
  >
    ${s.error?a`<${R} ...${s.error} onRetry=${s.reload} />`:null}
    ${I&&q.data?a`<p class="px-3 py-2 rounded-lg font-medium">${Zm(I.conocimiento,q.data.semanas)}</p>`:null}
    <${so}
      id="verificacion"
      label="Clases de la cola"
      tabs=${T}
      current=${t.tab}
      onChange=${F=>n({...t,tab:wb(F)})}
      >${N[wb(t.tab)]}<//
    >
    <${Ur}
      target=${o}
      onDone=${()=>{r(null),l.reload()}}
      onCancel=${()=>r(null)}
    />
  <//>`}var ux={devuelta:{tone:"danger",label:"Devuelta"},verificada:{tone:"ok",label:"Verificada"},reportada:{tone:"warn",label:"Reportada"},propuesta_aprobada:{tone:"ok",label:"Propuesta aprobada"},propuesta_rechazada:{tone:"danger",label:"Propuesta rechazada"},propuesta_nueva:{tone:"warn",label:"Para revisar"},por_verificar:{tone:"warn",label:"Para verificar"},pregunta:{tone:"neutral",label:"Pregunta"}};function Sb({notices:e,links:o,unread:r}){return e.length?a`<ul class="grid gap-1 p-0 list-none">
    ${e.map(t=>{let n=ux[t.tipo]??{tone:"neutral",label:t.tipo},i=t.propuesta&&o?`/propuestas/${t.propuesta}`:t.entrada&&o?`/entradas/${t.entrada}`:void 0;return a`<li key=${t.id}>
        <${Z} tone=${n.tone} dot=${!0}>${n.label}<//>${r.has(t.id)?a` <${Z} tone="warn">Nuevo<//>`:null} ${t.texto}
        <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
          ${ee(t.en)}${i?a` · <${W} to=${i}>Abrir<//>`:null}
        </p>
      </li>`})}
  </ul>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">No tiene avisos. Aquí aparece lo que le toca: una entrada suya devuelta, una propuesta que espera su revisión, una pregunta.</p>`}function Cb(){let e=ye(),o=D("/me/avisos"),[r,t]=$(new Set),n=o.data;return Y(()=>{let i=(n?.avisos??[]).filter(s=>!s.leido_en).map(s=>s.id);i.length&&(t(s=>new Set([...s,...i])),M.post("/me/avisos/leidos",{ids:i}).catch(()=>{}))},[n]),a`<${J} title="Avisos" description="Lo que pasó y le toca: sus entradas, sus propuestas, lo que espera su revisión y las preguntas sobre lo que escribió.">
    ${o.error?a`<${R} ...${o.error} onRetry=${o.reload} />`:null}
    ${n?a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            <${Sb} notices=${n.avisos} links=${le(e?.user.role??"","revisor")} unread=${r} />
          </section>`:o.loading?a`<${U} label="Cargando los avisos" />`:null}
  <//>`}var mx=[{value:"util",label:"Me sirvió"},{value:"incorrecta",label:"Está mal"},{value:"desactualizada",label:"Ya no vale"}];function Rs({params:e}){let o=e.id??"",r=Ue.test(o),t=D(r?`/entries/${o}`:null),[n,i]=$("contenido"),[s,l]=$(!1),d=D(r&&s?`/entries/${o}/verificada`:null),[p,c]=$(""),[u,f]=$(""),[m,v]=$(""),b=ae(async k=>{if(k!=="util"&&u.trim().length<20){v("Diga qué está mal o qué cambió, en al menos 20 caracteres.");return}await M.post(`/entries/${o}/report`,k==="util"?{resultado:k}:{resultado:k,nota:u.trim()}),V({kind:"ok",title:"Gracias",detail:k==="util"?"Quedó anotado que le sirvió.":"Un revisor la vuelve a mirar."}),c(""),f("")}),g=t.data,x=g?String(g.frontmatter.titulo??g.id):o,h=g?.frontmatter.fecha_verificacion,y=t.loading?a`<${U} label="Cargando la entrada" />`:null;if(g){let k=a`<${cn} body=${g.body} title=${x} truncated=${g.truncated} raw=${!1} onRaw=${()=>{}} known=${[...g.links.out,g.id]} viewLink=${()=>{}} />`;n==="ficha"&&(k=a`<${Ha} frontmatter=${g.frontmatter} path=${g.ruta} />`),n==="enlaces"&&(k=a`<${un} outgoing=${g.links.out} incoming=${g.links.in} />`),y=a`<${so}
        id="consulta-entrada"
        label="Partes de la entrada"
        tabs=${[{key:"contenido",label:"Contenido"},{key:"ficha",label:"Ficha"},{key:"enlaces",label:"Enlaces"}]}
        current=${n}
        onChange=${i}
        >${k}<//
      >
      <section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="consulta-verificada">
        <${P} level=${2} id="consulta-verificada">Desde que se verificó<//>
        <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
          ${typeof h=="string"?`Una persona la verificó el ${fe(h)}.`:"Ninguna persona la verificó todavía: tómela como una hipótesis."}
        </p>
        ${s?d.data?d.data.verificada?d.data.sin_cambios?a`<p>No cambió nada desde que ${d.data.verificado_por??"una persona"} la verificó.</p>`:a`<${Nr} title=${`Lo que cambió desde la versión que verificó ${d.data.verificado_por??"una persona"}`} diff=${d.data.diff?.diff??""} truncated=${!!d.data.diff?.truncated} />`:a`<p>No hay una versión verificada con la cual comparar.</p>`:d.error?a`<${R} ...${d.error} onRetry=${d.reload} />`:a`<${U} label="Comparando" />`:a`<span><${_} variant="secondary" size="sm" onClick=${()=>l(!0)}>Qué cambió desde que se verificó<//></span>`}
      </section>
      <section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="consulta-sirvio">
        <${P} level=${2} id="consulta-sirvio">¿Le sirvió?<//>
        <span class="group/actions flex flex-wrap items-center gap-2">
          ${mx.map(w=>a`<${_}
              key=${w.value}
              variant=${p===w.value?"primary":"secondary"}
              size="sm"
              busy=${b.busy&&p===w.value}
              onClick=${()=>{c(w.value),v(""),w.value==="util"&&b.run("util")}}
              >${w.label}<//
            >`)}
        </span>
        ${p&&p!=="util"?a`<${E} id="consulta-nota" label=${p==="incorrecta"?"Qué está mal":"Qué cambió"} error=${m}>
                <${ie} id="consulta-nota" value=${u} onInput=${w=>{f(w),v("")}} rows=${3} maxLength=${1e3} invalid=${!!m} describedBy=${m?"consulta-nota-error":void 0} required />
              <//>
              <span><${_} size="sm" busy=${b.busy} onClick=${()=>b.run(p)}>Enviar<//></span>`:null}
      </section>`}let C=g?a`<${Z}>${ze(String(g.frontmatter.tipo??""))}<//>
        ${g.frontmatter.verificacion?a`<${$o} value=${g.frontmatter.verificacion} />`:null}`:null;return a`<${J} title=${x} badges=${C} meta=${g?a`<code class="text-nota text-suave">${g.id}</code>`:null} actions=${a`<${W} to="/consulta" variant="secondary">Volver a la consulta<//>`}>
    ${t.error?a`<${R} ...${t.error} onRetry=${t.reload} />`:null}
    ${y}
  <//>`}var fx=[{value:"",label:"Todos los tipos"},...["conocimiento","fix","funcionalidad","decision","arquitectura","modulo","opcion","documento"].map(e=>({value:e,label:ze(e)}))];function Tb(){let e=D("/projects"),[o,r]=vo("consulta",{text:"",project:"",type:""}),[t,n]=$(o.text),i=o.text.trim().length>=2?`/entries/search?${new URLSearchParams({q:o.text.trim(),limit:"30",...o.project?{project:o.project}:{},...o.type?{tipo:o.type}:{}})}`:null,s=D(i),l=d=>{d.preventDefault(),r({...o,text:t})};return a`<${J} help=${Me("/consulta")} title="Consulta" description="Busque en la base: cada resultado dice si una persona lo comprobó.">
    <form class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>button]:min-h-8.5" role="search" onSubmit=${l}>
      <${E} id="consulta-texto" label="Buscar">
        <${O} id="consulta-texto" type="search" value=${t} onInput=${n} placeholder="Un síntoma, una opción, una tabla" maxLength=${200} autocomplete="off" />
      <//>
      <${E} id="consulta-proyecto" label="Proyecto">
        <${z} id="consulta-proyecto" value=${o.project} onChange=${d=>r({...o,project:d})} options=${io(e.data,"Todos")} />
      <//>
      <${E} id="consulta-tipo" label="Tipo">
        <${z} id="consulta-tipo" value=${o.type} onChange=${d=>r({...o,type:d})} options=${fx} />
      <//>
      <${_} type="submit">Buscar<//>
    </form>
    ${s.error?a`<${R} ...${s.error} onRetry=${s.reload} />`:null}
    ${i?s.data?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${X(s.data.total,"resultado","resultados")}</p>
              <ul class="grid gap-1 p-0 list-none">
                ${s.data.results.map(d=>a`<li key=${d.id} class="flex flex-wrap items-baseline gap-x-2 gap-y-1 px-3 py-2 rounded-lg bg-hundido">
                    <${Xa} value=${d.confianza} />
                    <${W} to=${`/consulta/${d.id}`}>${d.titulo}<//>
                    <span class="text-nota text-suave">${ze(d.tipo)}${d.proyecto?` · ${d.proyecto}`:""} · <code>${d.id}</code></span>
                  </li>`)}
              </ul>`:s.loading?a`<${U} label="Buscando" />`:null:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Escriba al menos dos letras y elija «Buscar».</p>`}
  <//>`}var Ls=[{pattern:"/",label:"Inicio",icon:"inicio",page:jc,role:"admin"},{pattern:"/mi-dia",label:"Mi día",icon:"reloj",page:Gp,role:"lector"},{pattern:"/consulta",label:"Consulta",icon:"buscar",page:Tb,role:"lector"},{pattern:"/consulta/:id",crumb:":id",page:Rs,role:"lector"},{pattern:"/proyectos",label:"Proyectos",group:"Gestión",icon:"proyectos",page:ug,role:"admin"},{pattern:"/proyectos/nuevo",crumb:"Nuevo proyecto",page:kf,role:"admin"},{pattern:"/proyectos/:codigo",crumb:":codigo",page:pg,role:"revisor"},{pattern:"/proyectos/:codigo/modulos/nuevo",crumb:"Nuevo módulo",page:xf,role:"admin"},{pattern:"/documentos",label:"Documentos",group:"Gestión",icon:"documentos",page:yu,role:"admin"},{pattern:"/documentos/nuevo",crumb:"Registrar documento",page:bu,role:"admin"},{pattern:"/documentos/:id",crumb:":id",page:$u,role:"revisor"},{pattern:"/entradas",label:"Entradas",group:"Gestión",icon:"entradas",page:qu,role:"revisor"},{pattern:"/entradas/nueva",crumb:"Nueva entrada",page:bm,role:"revisor"},{pattern:"/entradas/eliminadas",crumb:"Eliminadas",page:Mu,role:"revisor"},{pattern:"/entradas/:id",crumb:":id",page:af,role:"revisor"},{pattern:"/propuestas",label:"Propuestas",group:"Revisión",icon:"propuestas",page:vg,role:"revisor"},{pattern:"/propuestas/:id",crumb:":id",page:bg,role:"revisor"},{pattern:"/verificacion",label:"Verificación",group:"Revisión",icon:"verificacion",page:Eb,role:"revisor"},{pattern:"/usuarios",label:"Usuarios",group:"Sistema",icon:"usuarios",page:hb,role:"admin"},{pattern:"/usuarios/nuevo",crumb:"Nuevo usuario",page:sb,role:"admin"},{pattern:"/usuarios/:user",crumb:":user",page:mb,role:"admin"},{pattern:"/auditoria",label:"Auditoría",group:"Sistema",icon:"auditoria",page:Op,role:"admin",server:!0},{pattern:"/salud",label:"Salud",group:"Sistema",icon:"salud",page:vf,role:"admin",server:!0},{pattern:"/grafos",label:"Grafos",group:"Sistema",icon:"grafos",page:gf,role:"revisor"},{pattern:"/indicadores",label:"Indicadores",group:"Sistema",icon:"indicadores",page:hf,role:"revisor"},{pattern:"/indicadores/informe",crumb:"Informe del mes",page:_f,role:"admin"},{pattern:"/servidor",label:"Servidor",group:"Sistema",icon:"servidor",page:Kg,role:"admin",server:!0},{pattern:"/cuenta",crumb:"Mi cuenta",page:yp,role:"lector"},{pattern:"/avisos",crumb:"Avisos",page:Cb,role:"lector"}];function Ab(e,o,r){return le(o,e.role)&&(r||!e.server)}function gx(e,o=!0){return Ls.flatMap(r=>r.label&&Ab(r,e,o)?[{path:r.pattern,label:r.label,group:r.group,icon:r.icon}]:[])}function Rb(e,o=!0){let r=[];for(let t of gx(e,o)){let n=r.at(-1);n&&n.group===t.group?n.items.push(t):r.push({group:t.group,items:[t]})}return r}var bx={"/entradas/nueva":"Nueva entrada","/documentos/nuevo":"Registrar documento","/proyectos/nuevo":"Nuevo proyecto","/usuarios/nuevo":"Nuevo usuario"};function Lb(e,o=!0){return Object.entries(bx).flatMap(([r,t])=>Hr(r,e,o)?[{path:r,label:t}]:[])}function Pb(e,o,r=!0){let t=e.split("?")[0]??e;if(t==="/"||!Hr(t,o,r))return[];let n=t.split("/").filter(Boolean),i=Hr("/",o)?[{label:"Inicio",to:"/"}]:[];n.forEach((l,d)=>{let p=`/${n.slice(0,d+1).join("/")}`,c=Ls.find(m=>Xt(m.pattern,p)),u=c?.label??c?.crumb;if(!c||!u)return;d===0&&c.group&&i.push({label:c.group});let f=u.startsWith(":")?Xt(c.pattern,p)?.[u.slice(1)]??u:u;i.push({label:f,to:p})});let s=i.at(-1);return s?[...i.slice(0,-1),{label:s.label}]:i}function ur(e){return le(e,"admin")?"/":le(e,"revisor")?"/propuestas":"/cuenta"}function Db(e,o){if(!(!o||o.user!==void 0&&o.user!==e.user))return Hr(o.returnTo,e.role)?o.returnTo:void 0}function $x(e){try{return decodeURIComponent(e)}catch{return e}}function Hr(e,o,r=!0){let t=/^\/entradas\/(?!nueva$|eliminadas$)([^/?]+)$/.exec(e.split("?")[0]??e);if(t&&!le(o,"revisor"))return{page:Rs,params:{id:$x(t[1]??"")}};for(let n of Ls){let i=Xt(n.pattern,e);if(i)return Ab(n,o,r)?{page:n.page,params:{...Rl(e),...i}}:void 0}}function Ib(){let e=ye();return a`<${J} title="Página no encontrada">
    <${Pe} title="Esta dirección no corresponde a ninguna sección del panel.">
      <${W} to=${ur(e?.user.role??"")}>Volver al inicio<//>
    <//>
  <//>`}var vx=6e4;function hx(e){return e instanceof ce&&(e.status===401||e.status===403)}function _x(e){let o=Db(e,Se.get().signIn);return Se.set({signIn:null}),o||pa(),o??ur(e.role)}function yx(){let e=Ll(),o=ye(),r=Kd(),[t,n]=$(()=>!o&&wi()!==""),[i,s]=$(null),l=()=>{s(null),ca(wi()).then(()=>n(!1),S=>{if(!hx(S)){s(Le(S));return}S.status===401?Zt():ua(),n(!1)})},d=()=>{ua(),n(!1)};Y(()=>{t&&l()},[]),Y(()=>{Nl(o?Fl:void 0)},[o]),Y(()=>{t||(!o&&e!=="/login"?Ie("/login",{replace:!0}):(o?.mustChange||o?.mustEnroll)&&e!=="/cuenta"?Ie("/cuenta",{replace:!0}):o&&e==="/login"&&Ie(_x(o.user),{replace:!0}))},[t,o,e]);let p=!!(o&&!o.mustChange&&!o.mustEnroll&&le(o.user.role,"admin")),c=D(p?"/status":null),u=!!(o&&!o.mustChange&&!o.mustEnroll&&!p&&le(o.user.role,"revisor")),f=D(u?"/verification/queue?clase=conocimiento&limit=1":null),m=D(u?"/proposals?estado=pendiente&limit=200":null),v=!!(o&&!o.mustChange&&!o.mustEnroll),b=D(v?"/me/avisos?no_leidos=true":null),g=()=>{v&&b.reload(),p&&c.reload(),u&&(f.reload(),m.reload())};Y(()=>{if(!v)return;let S=()=>{document.visibilityState==="visible"&&g()},N=setInterval(S,vx);return document.addEventListener("visibilitychange",S),()=>{clearInterval(N),document.removeEventListener("visibilitychange",S)}},[v,p,u,b.reload,c.reload,f.reload,m.reload]);let x=Re(e);Y(()=>{x.current!==e&&(x.current=e,g(),ea(document,eo))},[e]);let[h,y]=$(()=>pi(dr()));Y(()=>Hl(),[]);let C=S=>{ci(S,{storage:dr(),root:document.documentElement,systemDark:Vl()}),y(S)},k=Re(null),w=async S=>{let N=o?.user.role??"",F=()=>(k.current??=M.get("/users").catch(()=>(k.current=null,[])),k.current),[oe,ge]=await Promise.all([M.get(hd(S)),yd(N)?F():Promise.resolve([])]);return _d(oe.results,ge,S)},K=a`<${El} toasts=${r} onDismiss=${ki} />`;if(t&&i)return a`<main class="grid min-h-dvh [background:radial-gradient(36rem_28rem_at_46%_6%,_var(--brillo),_transparent_72%),_linear-gradient(165deg,_var(--menu-2),_var(--menu-1)_75%)] supports-[color:color-mix(in_lab,_red,_red)]:[background:radial-gradient(36rem_28rem_at_46%_6%,_color-mix(in_oklab,_var(--brillo)_30%,_transparent),_transparent_72%),_linear-gradient(165deg,_var(--menu-2),_var(--menu-1)_75%)] max-md:[grid-template-rows:auto_1fr] md:[grid-template-columns:minmax(0,_1.05fr)_minmax(0,_1fr)]">
      <div class="group/login-card grid gap-3.5 w-full max-w-78 p-0 rounded-xl border-linea/70 border-0 bg-transparent shadow-none group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
        <${R} ...${i} onRetry=${l} />
        <${_} variant="secondary" onClick=${d}>Ingresar con otro token<//>
      </div>
    </main>`;if(t)return a`<main class="group/center grid place-items-center min-h-dvh"><${U} label="Verificando la sesión" /></main>`;if(!o)return a`<${Wd} />${K}`;let I=o.user.role,q=Ho(o.user),T=Hr(e,I,q),G=T?.page??Ib,A=()=>{Yt()&&ua()};return a`<${qd}
      groups=${Rb(I,q)}
      creates=${Lb(I,q)}
      crumbs=${Pb(e,I,q)}
      counts=${p?_i(c.data):u?Cd(f.data,m.data,o.user.user):{}}
      current=${e}
      userName=${o.user.name}
      userId=${o.user.user}
      roleName=${bo(I)}
      notice=${Il(o,Date.now())}
      search=${{find:w,onGo:Ie,allPath:Sd}}
      theme=${h}
      onTheme=${C}
      onSignOut=${A}
      onAccount=${()=>Ie("/cuenta")}
      unread=${e==="/avisos"?0:b.data?.no_leidos??0}
    >
      <${G} key=${e} params=${T?.params??{}} />
    <//>
    <${zl} />
    ${K}`}var Bb=document.getElementById("app");Bb&&(Ml(document),Vt(a`<${yx} />`,Bb));
