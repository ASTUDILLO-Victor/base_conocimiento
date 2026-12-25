var Be,Hs,zb,Uo,Pn,Ot,Gs,It,Ks,In,Dn,Ub,Wr=Symbol.for("pv"),qt={},Nt=[],Vb=/^m(i|n|o|s|text|space)$/,Bn=Array.isArray,Mt=Nt.slice,Vo=Object.assign;function ir(e){e&&e.parentNode&&e.remove()}function On(e,o,r){var t,n,i,s={},l=arguments.length;for(i in o)i=="key"?t=o[i]:i=="ref"&&typeof e!="function"?n=o[i]:s[i]=o[i];return l>2&&(s.children=l>3?Mt.call(arguments,2):r),kr(e,s,t,n,null)}function qn(e,o,r){var t,n,i,s=Vo({},e.props),l=arguments.length;for(i in o)i=="key"?t=o[i]:i=="ref"&&typeof e.type!="function"?n=o[i]:s[i]=o[i];return l>2&&(s.children=l>3?Mt.call(arguments,2):r),kr(e.type,s,t!==void 0?t:e.key,n!==void 0?n:e.ref,null)}function kr(e,o,r,t,n){var i={type:e,props:o,key:r,ref:t,__k:null,__:null,__b:0,__e:null,__c:null,constructor:Wr,__v:n||++Hs,__i:-1,__u:0};return!n&&Be.vnode&&Be.vnode(i),i}function jt(e){return e.children}function Qr(e,o){this.props=e,this.context=o,this.__g=0}function sr(e,o){if(o!=null){for(var r;o<e.__k.length;o++)if((r=e.__k[o])&&r.__e)return r.__e;if(typeof e.type!="function"||e.props.__P)return null}return e.__&&sr(e.__,e.__i+1)}function Us(e){(8&e.__g||(e.__g|=8,Uo.push(e),Ot++))&&Pn==Be.debounceRendering||((Pn=Be.debounceRendering)||queueMicrotask)(Qs)}function Qs(){try{for(var e,o,r,t,n,i,s,l=1;Uo.length;)if(Be.__k&&Be.__k(),Uo.length>l&&Uo.sort(Gs),e=Uo.shift(),l=Uo.length,e&&8&e.__g&&(n=e.__P)&&(t=(o=e.__v).__e,i=[],s=[],(r=Vo({constructor:Wr},o)).__v=o.__v+1,Be.vnode&&Be.vnode(r),Nn(n,r,o,e.__n,n.namespaceURI,32&o.__u?[t]:null,i,t||sr(o),32&o.__u,s),r.__v=o.__v,r.__.__k[r.__i]=r,Js(i,r,s),o.__=o.__e=null,r.__e!=t))for(;(r=r.__)&&r.__c&&!r.props.__P;)r.__e=null,r.__k.some(function(p){return p&&(r.__e=p.__e)})}finally{(Ot=Uo.length)&&(Pn||queueMicrotask)(Qs)}}function Ws(e,o,r,t,n,i,s,l,p,d,c){var m,f,u,$,g,b,w,h=t.__k||Nt;for(Bn(o)||(o=[o]),p=Hb(r,o,h,p,b=o.length),m=0;m<b;m++)(u=r.__k[m])!=null&&(f=~u.__i&&h[u.__i]||qt,u.__i=m,w=Nn(e,u,f,n,i,s,l,p,d,c),$=u.__e,(f.ref!=u.ref||8&f.__u)&&(f.ref&&Mn(f.ref,null,u,f),u.ref&&c.push(u.ref,u.__c||$,u)),g=g||$,!(4&u.__u)||u.__v&&p&&p==f.__e&&typeof u.type=="function"?typeof u.type=="function"&&w!==void 0?p=w:$&&(p=$.nextSibling):p=Ys(u,p,e,!f.__v),f.__&&(f.__=f.__e=null),u.__u&=-21);return r.__e=g,p}function Hb(e,o,r,t,n){var i,s,l,p,d,c,m,f,u,$=r.length,g=$,b=0,w=0,h=e.__k=Array(n);for(i=0;i<n;i++)(s=o[i])!=null&&typeof s!="boolean"&&typeof s!="function"?(typeof s!="object"||s.constructor===String?s=h[i]=kr(null,s):Bn(s)?s=h[i]=kr(jt,{children:s}):s.constructor===Wr&&s.__b?s=h[i]=kr(s.type,s.props,s.key,s.ref,s.__v):h[i]=s,p=i+b,s.__=e,s.__b=e.__b+1,l=null,~(d=s.__i=Gb(s,r,p,g))&&(g--,(l=r[d])&&(l.__u|=2)),l&&l.__v?(s.__u|=16,d==p-1?b--:d==p+1?b++:d!=p&&(d>p?b--:b++,w=1)):(~d||(n>$?b--:n<$&&b++),typeof s.type!="function"&&(s.__u|=4))):h[i]=null;if(w){for(c=[],m=[],i=0;i<n;i++)if((s=h[i])&&16&s.__u){for(b=0,f=c.length;b<f;)c[u=b+f>>1]<s.__i?b=u+1:f=u;c[b]=s.__i,m[i]=b+1}for(b=c.length;i--;)m[i]&&(m[i]==b?b--:h[i].__u|=4)}if(g)for(i=0;i<$;i++)!(l=r[i])||2&l.__u||(l.__e==t&&(t=sr(l)),jn(l,l));return t}function Ys(e,o,r,t){var n,i,s,l,p;if(typeof e.type=="function"){if(e.props.__P)return o;if(n=e.__k)for(i=0;i<n.length;i++)(s=n[i])&&(s.__=e,o=Ys(s,o,r,!1));return o}for(o&&!o.parentNode&&(o=sr(e))&&!o.parentNode&&(o=null),l=e.__e,p=o;p&&p.nodeType==8;)p=p.nextSibling;for(l!=p&&(!t&&r.moveBefore&&l.parentNode?r.moveBefore(l,o):r.insertBefore(l,o||null)),o=l;(o=o&&o.nextSibling)&&o.nodeType==8&&!o.data.startsWith("$s"););return o}function Ft(e,o){return o=o||[],e!=null&&typeof e!="boolean"&&(Bn(e)?e.some(function(r){Ft(r,o)}):o.push(e)),o}function Gb(e,o,r,t){var n,i=e.key,s=e.type,l=o[r],p=l&&!(2&l.__u);if(l===null&&i==null||p&&i==l.key&&s==l.type)return r;if(t>(p?1:0)){for(n=r-1;n>=0;n--)if((l=o[n])&&!(2&l.__u)&&i==l.key&&s==l.type)return n;for(n=r+1;n<o.length;n++)if((l=o[n])&&!(2&l.__u)&&i==l.key&&s==l.type)return n}return-1}function Vs(e,o,r){r==null&&(r=""),o[0]=="-"?e.setProperty(o,r):e[o]=r}function Dt(e,o,r,t,n){var i,s;if(o=="style")if(typeof r=="string")e.style.cssText=r;else{if(typeof t=="string"&&(e.style.cssText=t=""),t)for(o in t)r&&o in r||Vs(e.style,o);if(r)for(o in r)t&&r[o]===t[o]||Vs(e.style,o,r[o])}else if(o[0]=="o"&&o[1]=="n")typeof r!="function"&&(r=null),(e.__e||(e.__e={}))[o]=r,r&&typeof t=="function"||(s=Dn[o]||(Dn[o]=Kb(o)),(e.__a||(e.__a={}))[o]=In,i=o!=(o=o.replace(Ks,"$1")),(o=o.slice(2))[0]<"a"&&(o=o.toLowerCase()),r?e.addEventListener(o,s,i):e.removeEventListener(o,s,i));else{if(n=="http://www.w3.org/2000/svg")o=o.replace(/xlink(H|:h)/,"h").replace(/sName$/,"s");else if(o!="width"&&o!="height"&&o!="href"&&o!="list"&&o!="form"&&o!="tabIndex"&&o!="download"&&o!="rowSpan"&&o!="colSpan"&&o!="role"&&o!="popover"&&o in e)try{return void(e[o]=r??"")}catch{}if(typeof r=="function")return;r==null||r===!1&&o[4]!="-"?e.removeAttribute(o):e.setAttribute(o,o=="popover"&&r==1?"":r)}}function Kb(e){return function(o){var r=this.__e;if(r){if(r=r[e],o[It]==null)o[It]=In++;else if(o[It]<this.__a[e])return;return r(Be.event?Be.event(o):o)}}}function Nn(e,o,r,t,n,i,s,l,p,d){var c,m,f,u,$,g,b,w,h,y,C,S,k,F,O,q,T,V,R=o.type;if(o.constructor!==Wr)return null;128&r.__u&&(p=32&r.__u,c=r.__c.__z)&&(o.__u|=p,m=i=[],c.nodeType==8?l=Bt(c,i):i.push(c),l=i[0]||l),(c=Be.__b)&&c(o);e:if(typeof R=="function"){f=s.length;try{if(w=o.props,h=(c=R.prototype)&&c.render,y=(c=R.contextType)&&t[c.__c],C=c?y?y.props.value:c.__:t,(u=r.__c)?(o.__c=u,2&u.__g&&(u.__g|=1)):(h?o.__c=u=new R(w,C):(o.__c=u=new Qr(w,C),u.constructor=R,u.render=Wb),y&&y.sub(u),u.state||(u.state={}),u.__n=t,u.__g|=8,u.__h=[],u.__k=[]),h&&(u.__s||(u.__s=u.state),R.getDerivedStateFromProps&&(u.__s==u.state&&(u.__s=Vo({},u.__s)),Vo(u.__s,R.getDerivedStateFromProps(w,u.__s)))),$=u.props,g=u.state,u.__v=o,r.__c){if(w!==$&&h&&!R.getDerivedStateFromProps&&u.componentWillReceiveProps&&u.componentWillReceiveProps(w,C),o.__v==r.__v&&!(8&u.__g)||!(4&u.__g)&&u.shouldComponentUpdate&&u.shouldComponentUpdate(w,u.__s,C)===!1){o.__v!=r.__v&&(u.props=w,u.state=u.__s,u.__g&=-9),o.__e=r.__e,o.__k=r.__k,o.__k.some(function(x){x&&(x.__=o)}),Nt.push.apply(u.__h,u.__k),u.__k=[],u.__h.length&&s.push(u),l=sr(r);break e}u.componentWillUpdate&&u.componentWillUpdate(w,u.__s,C),h&&u.componentDidUpdate&&u.__h.push(function(){u.componentDidUpdate($,g,b)})}else h&&!R.getDerivedStateFromProps&&u.componentWillMount&&u.componentWillMount(),h&&u.componentDidMount&&u.__h.push(u.componentDidMount);u.context=C,u.props=w,u.__P=e,u.__g&=-5,S=Be.__r,k=h?1:25;do u.__g&=-9,S&&S(o),c=u.render(u.props,u.state=u.__s,u.context);while(8&u.__g&&--k);h&&(Nt.push.apply(u.__h,u.__k),u.__k=[]),u.state=u.__s,u.getChildContext&&(t=Vo({},t,u.getChildContext())),h&&r.__c&&u.getSnapshotBeforeUpdate&&(b=u.getSnapshotBeforeUpdate($,g)),F=c&&c.type===jt&&c.key==null?c.props.children:c,w.__P&&(c=l,n=(e=w.__P).namespaceURI,p=i=null,r.props&&r.props.__P!=e&&(r.__k.some(function(x){x&&jn(x,x)}),r.__k=null),l=r.__k&&sr(r,0)),l=Ws(e,F,o,r,t,n,i,s,l,p,d),w.__P&&(o.__e=null,l=c),o.__u&=-161,m&&m.some(ir),u.__h.length&&s.push(u),1&u.__g&&(u.__g&=-4)}catch(x){if(s.length=f,o.__v=null,p||i)if(x&&x.then){if(o.__u|=128|p,i){for(~(T=i.indexOf(l||void 0))||(T=i.length);(V=i[T-1])&&V.nodeType==8;)T--;for(;T<i.length;T++)if(V=i[T])if(i[T]=null,O){if(V==q)break}else{if(V.nodeType!=8)break;V.data.startsWith("$s")&&(q=Bt(O=V))}}if(!O){for(;l&&l.nodeType==8&&l.nextSibling;)l=l.nextSibling;O=l}(c=Bt(O=o.__c.__z||(o.__c.__z=O)))?(o.__e=O,l=c):o.__e=l,l=l&&l.nextSibling}else i&&i.some(ir);else o.__e=r.__e;o.__k||(o.__k=r.__k||[]),o.__k.some(function(D){D&&(D.__=o)}),x&&x.then||Xs(o),(c=r.__c)&&c.__v!=o&&((o.__c=c).__v=o),Be.__e(x,o,r)}}else l=o.__e=Qb(r.__e,o,r,t,n,i,s,p,d,e);return(c=Be.diffed)&&c(o),l}function Bt(e,o){if(e&&e.nodeType==8&&e.data.startsWith("$s"))for(var r=1;e=e.nextSibling;){if(e.nodeType==8){if(e.data.startsWith("$s"))r++;else if(e.data.startsWith("/$s")&&!--r)return e}o&&o.push(e)}}function Xs(e){e&&(e.__c&&(e.__c.__g|=4),e.__k&&e.__k.some(Xs))}function Js(e,o,r){for(var t=0;t<r.length;)Mn(r[t++],r[t++],r[t++]);Be.__c&&Be.__c(o,e),e.some(function(n){try{e=n.__h,n.__h=[],e.some(function(i){i.call(n)})}catch(i){Be.__e(i,n.__v)}})}function Qb(e,o,r,t,n,i,s,l,p,d){var c,m,f,u,$,g,b,w,h=r.props||qt,y=o.props,C=o.type;if(C=="svg"?n="http://www.w3.org/2000/svg":C=="math"?n="http://www.w3.org/1998/Math/MathML":n||(n="http://www.w3.org/1999/xhtml"),i){for(c=0;c<i.length;c++)if(($=i[c])&&(C?$.localName==C:$.nodeType==3)){e=$,i[c]=null;break}}if(!e){if(w=d.ownerDocument||document,!C)return w.createTextNode(y);e=w.createElementNS(n,C,y.is?y:d),l&&(Be.__m&&Be.__m(o,i),l=!1),i=null}if(C){if(d=C=="template"&&e.content||e,i=C=="textarea"&&y.defaultValue!=null?null:i&&Mt.call(d.childNodes),!l&&i)for(h={},c=0;c<e.attributes.length;c++)h[($=e.attributes[c]).name]=$.value;for(c in h)$=h[c],c=="dangerouslySetInnerHTML"?f=$:c=="children"||c in y||c=="value"&&"defaultValue"in y||c=="checked"&&"defaultChecked"in y||Dt(e,c,null,$,n);for(c in y)$=y[c],c=="children"?u=$:c=="dangerouslySetInnerHTML"?m=$:c=="value"?g=$:c=="checked"?b=$:l&&typeof $!="function"||h[c]===$||Dt(e,c,$,h[c],n);m?(l||f&&(m.__html==f.__html||m.__html==e.innerHTML)||(e.innerHTML=m.__html),o.__k=[]):(f&&(e.textContent=""),(C=="foreignObject"||n=="http://www.w3.org/1998/Math/MathML"&&Vb.test(C))&&(n="http://www.w3.org/1999/xhtml"),Ws(d,u,o,r,t,n,i,s,i?i[0]:r.__k&&sr(r,0),l,p),i&&i.some(ir)),l&&C!="textarea"||(c="value",C=="progress"&&g==null?e.removeAttribute(c):g==null||g===e[c]&&(C!="progress"||g)||Dt(e,c,g,h[c],n),c="checked",b!=null&&b!=e[c]&&Dt(e,c,b,h[c],n))}else h===y||l&&e.data==y||(e.data=y);return e}function Mn(e,o,r,t){try{typeof e=="function"?o?o.__x=e(o)||1:t&&(t=t.__c||t.__e)&&(o=t.__x)&&(t.__x=null,typeof o=="function"?o():e(null)):e.current=o}catch(n){Be.__e(n,r)}}function jn(e,o,r){var t,n,i,s;if(Be.unmount&&Be.unmount(e),!(t=e.ref)||t.current&&t.current!=e.__e||Mn(t,null,o,e),t=e.__c){if(t.componentWillUnmount)try{t.componentWillUnmount()}catch(l){Be.__e(l,o)}t.__P=t.__n=null}if(t=e.__k)for(s=0;s<t.length;s++)t[s]&&jn(t[s],o,typeof e.type!="function"||r&&!e.props.__P);r||((t=e.__c)&&(t=t.__z)&&(n=Bt(t,i=[]))&&(t==e.__e&&i.some(ir),ir(n),ir(t)),ir(e.__e)),e.__e=e.__c=e.__=null}function Wb(e,o,r){return this.constructor(e,r)}function zt(e,o){var r,t,n,i;Be.__&&Be.__(e,o),o.nodeType==9&&(o=o.documentElement),t=(r=e&&32&e.__u)?null:o.__k,o.__k=kr(jt,{children:[e]}),n=[],i=[],Nn(o,o.__k,t||qt,qt,o.namespaceURI,t?null:o.firstChild?Mt.call(o.childNodes):null,n,t?t.__e:o.firstChild,r,i),Js(n,o.__k,i),o.__k.props.children=null}Be={__e:function(e,o,r,t){for(var n,i,s;o=o.__;)if((n=o.__c)&&(o=n.__v)&&!(1&n.__g)){n.__g|=4;try{if((s=(i=n.constructor)&&i.getDerivedStateFromError)&&n.setState(i.getDerivedStateFromError(e)),n.componentDidCatch&&(n.componentDidCatch(e,t||{}),s=1),s&&8&n.__g)return void(n.__g|=2)}catch(l){e=l}}throw Ot=0,e}},Hs=0,zb=function(e){return e!=null&&e.constructor===Wr},Qr.prototype.setState=function(e,o){var r=this.__s;r&&r!=this.state||(r=this.__s=Vo({},this.state)),typeof e=="function"&&(e=e(Vo({},r),this.props)),e&&(Vo(r,e),this.__v&&(o&&this.__k.push(o),Us(this)))},Qr.prototype.forceUpdate=function(e){this.__v&&(this.__g|=4,e&&this.__h.push(e),Us(this))},Qr.prototype.render=jt,Uo=[],Ot=0,Gs=function(e,o){return e.__v.__b-o.__v.__b},It=Symbol(),Ks=/(PointerCapture)$|Capture$/i,In=0,Dn={},Ub=0;var el=function(e,o,r,t){var n;o[0]=0;for(var i=1;i<o.length;i++){var s=o[i++],l=o[i]?(o[0]|=s?1:2,r[o[i++]]):o[++i];s===3?t[0]=l:s===4?t[1]=Object.assign(t[1]||{},l):s===5?(t[1]=t[1]||{})[o[++i]]=l:s===6?t[1][o[++i]]+=l+"":s?(n=e.apply(l,el(e,l,r,["",null])),t.push(n),l[0]?o[0]|=2:(o[i-2]=0,o[i]=n)):t.push(l)}return t},Zs=new Map;function ol(e){var o=Zs.get(this);return o||(o=new Map,Zs.set(this,o)),(o=el(this,o.get(e)||(o.set(e,o=(function(r){for(var t,n,i=1,s="",l="",p=[0],d=function(f){i===1&&(f||(s=s.replace(/^\s*\n\s*|\s*\n\s*$/g,"")))?p.push(0,f,s):i===3&&(f||s)?(p.push(3,f,s),i=2):i===2&&s==="..."&&f?p.push(4,f,0):i===2&&s&&!f?p.push(5,0,!0,s):i>=5&&((s||!f&&i===5)&&(p.push(i,0,s,n),i=6),f&&(p.push(i,f,0,n),i=6)),s=""},c=0;c<r.length;c++){c&&(i===1&&d(),d(c));for(var m=0;m<r[c].length;m++)t=r[c][m],i===1?t==="<"?(d(),p=[p],i=3):s+=t:i===4?s==="--"&&t===">"?(i=1,s=""):s=t+s[0]:l?t===l?l="":s+=t:t==='"'||t==="'"?l=t:t===">"?(d(),i=1):i&&(t==="="?(i=5,n=s,s=""):t==="/"&&(i<5||r[c][m+1]===">")?(d(),i===3&&(p=p[0]),i=p,(p=p[0]).push(2,0,i),i=0):t===" "||t==="	"||t===`
`||t==="\r"?(d(),i=2):s+=t),i===3&&s==="!--"&&(i=4,p=p[0])}return d(),p})(e)),o),arguments,[])).length>1?o:o[0]}var a=ol.bind(On);var dl,wo,rl,Fn=Object.is,Xr=0,pl=[],Ut=[],to=Be,tl=to.__r,al=to.diffed,nl=to.__c,il=to.unmount;function Un(e){var o=dl++;to.__h&&to.__h(wo,o,Xr||e),Xr=0;var r=wo.__H||(wo.__H={__:[],__h:[]});return r.__[o]||(r.__[o]={})}function v(e){return Xr=1,cl(fl,e)}function cl(e,o,r){var t,n=Un(2);return n.t=e,n.__c||(n.__=[r?r(o):fl(void 0,o),function(i){var s=(n.__N||n.__)[0],l=n.t(s,i);Fn(s,l)||(n.__N=[l,n.__[1]],n.__c.setState({}))}],n.__c=wo,wo.__f||(wo.__f=!0,wo.shouldComponentUpdate=(t=wo.shouldComponentUpdate,function(i,s,l){var p=this.__H;if(!p)return!0;var d=!1,c=this.props!=i;if(p.__.some(function(f){f.__N&&(d=!0,Fn(f.__[0],f.__N[0])||(c=!0))}),t){var m=t.call(this,i,s,l);return d?m||c:m}return!d||c}))),n.__}function K(e,o){var r=Un(3);!to.__s&&ml(r.__H,o)&&(r.__P=!0,r.__=e,r.u=o,wo.__H.__h.push(r))}function Te(e){return Xr=5,Vn(function(){return{current:e}},[])}function Vn(e,o){var r=Un(7);return ml(r.__H,o)&&(r.__=e(),r.__H=o),r.__}function Jr(e,o){return Xr=8,Vn(function(){return e},o)}function ul(e){for(var o,r=[],t=function(){try{Yr(o)}catch(n){e?to.__e(n,{__:(o=o.__P)&&o.__v}):(o.__c=function(){throw n},r.push(o))}};o=Ut.shift();)t();Ut=r}function Yb(){var e;do for(ul(1);e=pl.shift();){var o=e.__H;if(e.__P&&o)try{o.__h.some(Yr),o.__h.some(zn),o.__h=[]}catch(r){o.__h=[],to.__e(r,e.__v)}}while(Ut.length)}to.__k=ul,to.__r=function(e){tl&&tl(e);var o=e.__c,r=o.__H;r&&(wo==o?o.__h=[]:(r.__h.some(Yr),r.__h.some(zn)),r.__h=[],r.__.some(function(t){t.__N&&(t.__=t.__N),t.u=t.__N=void 0})),wo=o,dl=0},to.diffed=function(e){al&&al(e);var o=e.__c;o&&o.__H&&(o.__H.__h.length&&ll(pl.push(o)),o.__H.__.some(function(r){r.u&&(r.__H=r.u)})),wo=null},to.__c=function(e,o){o.some(function(r){try{r.__h.some(Yr),r.__h=r.__h.filter(function(t){return!t.__||zn(t)})}catch(t){r.__h=[function(){throw t}]}}),nl&&nl(e,o)},to.unmount=function(e){il&&il(e);var o,r,t=e.__c;t&&t.__H&&(t.__H.__.some(function(n){try{if(n.__P&&n.__c){if(r===void 0){for(r=e.__;r&&(!r.__c||!r.__c.__P);)r=r.__;r=r&&r.__c}n.__P=r,ll(Ut.push(n))}else Yr(n)}catch(i){o=i}}),t.__H=void 0,o&&to.__e(o,t.__v))};var sl=typeof requestAnimationFrame=="function";function Xb(e){var o=function(){clearTimeout(r),sl&&cancelAnimationFrame(t),setTimeout(e)},r=setTimeout(o,35),t=sl&&requestAnimationFrame(o)}function ll(e){e!=1&&rl==to.requestAnimationFrame||((rl=to.requestAnimationFrame)||Xb)(Yb)}function Yr(e){var o=e.__c;typeof o=="function"&&(e.__c=void 0,o())}function zn(e){e.__c=e.__()}function ml(e,o){return!e||e.length!=o.length||o.some(function(r,t){return!Fn(r,e[t])})}function fl(e,o){return typeof o=="function"?o(e):o}var Jb={primary:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-transparent bg-accion font-semibold whitespace-nowrap no-underline text-accion-texto transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:bg-sol group-[&]/page-header-portada:hover:bg-marfil! [&:hover:not(:disabled)]:bg-accion-2 group-[&]/page-header-portada:text-marca-tinta group-[&]/page-header-portada:hover:text-marca-tinta! [&:hover:not(:disabled)]:text-accion-texto active:[scale:0.98] disabled:cursor-not-allowed disabled:border-control/45 disabled:bg-hundido disabled:text-suave [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60",secondary:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-control/45 bg-superficie font-semibold whitespace-nowrap no-underline text-tinta transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:[border-color:color-mix(in_srgb,_#fff_35%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[border-color:color-mix(in_oklab,_var(--color-white)_35%,_transparent)] [&:hover:not(:disabled)]:border-control [&:hover:not(:disabled)]:bg-hundido group-[&]/page-header-portada:text-white group-[&]/page-header-portada:hover:text-white! [&:hover:not(:disabled)]:text-tinta active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 group-[&]/page-header-portada:[background-color:color-mix(in_srgb,_#fff_12%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_12%,_transparent)] group-[&]/page-header-portada:hover:[background-color:color-mix(in_srgb,_#fff_22%,_transparent)]! group-[&]/page-header-portada:hover:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_22%,_transparent)]!",danger:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-error/45 bg-superficie font-semibold whitespace-nowrap no-underline text-error transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 [&:hover:not(:disabled)]:border-error in-[dialog]:border-transparent [&:hover:not(:disabled)]:bg-error-tenue in-[dialog]:bg-error in-[dialog]:[&:hover:not(:disabled)]:bg-error in-[dialog]:text-accion-texto active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 in-[dialog]:[&:hover:not(:disabled)]:[--tw-brightness:brightness(92%)] in-[dialog]:[&:hover:not(:disabled)]:[filter:var(--tw-blur,)_var(--tw-brightness,)_var(--tw-contrast,)_var(--tw-grayscale,)_var(--tw-hue-rotate,)_var(--tw-invert,)_var(--tw-saturate,)_var(--tw-sepia,)_var(--tw-drop-shadow,)]",ghost:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-transparent bg-transparent font-semibold whitespace-nowrap no-underline text-accion transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/shell-user:flex-1 group-[&]/shell-user:min-h-7 group-[&]/login-card:mt-1 group-[&]/shell-user:px-2 group-[&]/table:in-[td]:px-1.5 group-[&]/shell-user:hover:bg-nav-pasa [&:hover:not(:disabled)]:bg-accion-tenue group-[&]/shell-user:text-nota group-[&]/shell-user:text-nav-texto group-[&]/shell-user:hover:text-nav-fuerte active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60"},Zb={primary:"inline-flex items-center justify-center gap-1.5 min-h-7 py-1 px-2.5 border rounded-lg border-transparent bg-accion font-semibold whitespace-nowrap no-underline text-nota text-accion-texto transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:bg-sol group-[&]/page-header-portada:hover:bg-marfil! [&:hover:not(:disabled)]:bg-accion-2 group-[&]/page-header-portada:text-marca-tinta group-[&]/page-header-portada:hover:text-marca-tinta! [&:hover:not(:disabled)]:text-accion-texto active:[scale:0.98] disabled:cursor-not-allowed disabled:border-control/45 disabled:bg-hundido disabled:text-suave [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60",secondary:"inline-flex items-center justify-center gap-1.5 min-h-7 py-1 px-2.5 border rounded-lg border-control/45 bg-superficie font-semibold whitespace-nowrap no-underline text-nota text-tinta transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:[border-color:color-mix(in_srgb,_#fff_35%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[border-color:color-mix(in_oklab,_var(--color-white)_35%,_transparent)] [&:hover:not(:disabled)]:border-control [&:hover:not(:disabled)]:bg-hundido group-[&]/page-header-portada:text-white group-[&]/page-header-portada:hover:text-white! [&:hover:not(:disabled)]:text-tinta active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 group-[&]/page-header-portada:[background-color:color-mix(in_srgb,_#fff_12%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_12%,_transparent)] group-[&]/page-header-portada:hover:[background-color:color-mix(in_srgb,_#fff_22%,_transparent)]! group-[&]/page-header-portada:hover:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_22%,_transparent)]!",danger:"inline-flex items-center justify-center gap-1.5 min-h-7 py-1 px-2.5 border rounded-lg border-error/45 bg-superficie font-semibold whitespace-nowrap no-underline text-nota text-error transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 [&:hover:not(:disabled)]:border-error in-[dialog]:border-transparent [&:hover:not(:disabled)]:bg-error-tenue in-[dialog]:bg-error in-[dialog]:[&:hover:not(:disabled)]:bg-error in-[dialog]:text-accion-texto active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 in-[dialog]:[&:hover:not(:disabled)]:[--tw-brightness:brightness(92%)] in-[dialog]:[&:hover:not(:disabled)]:[filter:var(--tw-blur,)_var(--tw-brightness,)_var(--tw-contrast,)_var(--tw-grayscale,)_var(--tw-hue-rotate,)_var(--tw-invert,)_var(--tw-saturate,)_var(--tw-sepia,)_var(--tw-drop-shadow,)]",ghost:"inline-flex items-center justify-center gap-1.5 min-h-7 py-1 px-2.5 border rounded-lg border-transparent bg-transparent font-semibold whitespace-nowrap no-underline text-nota text-accion transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/shell-user:flex-1 group-[&]/shell-user:min-h-7 group-[&]/login-card:mt-1 group-[&]/shell-user:px-2 group-[&]/table:in-[td]:px-1.5 group-[&]/shell-user:hover:bg-nav-pasa [&:hover:not(:disabled)]:bg-accion-tenue group-[&]/shell-user:text-nota group-[&]/shell-user:text-nav-texto group-[&]/shell-user:hover:text-nav-fuerte active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60"};function _({children:e,type:o="button",variant:r="primary",size:t="md",disabled:n=!1,busy:i=!1,onClick:s}){let l=p=>p.preventDefault();return a`<button
    type=${o}
    class=${(t==="sm"?Zb:Jb)[r]}
    disabled=${n}
    aria-disabled=${i?"true":void 0}
    aria-busy=${i?"true":void 0}
    onClick=${i?l:s}
  >
    ${i?a`<span class="inline-block max-w-2xl w-3.5 h-3.5 border-2 rounded-full border-current border-r-transparent [background:none] [background-repeat:no-repeat] [background-image:none] animate-[gira_0.7s_linear_infinite] group-[&]/center:w-72" aria-hidden="true"></span>`:null}${e}
  </button>`}function H({small:e=!1,label:o="Cargando"}){return a`<span class=${e?"inline-block max-w-2xl w-3.5 h-3.5 border-2 rounded-full border-current border-r-transparent [background:none] [background-repeat:no-repeat] [background-image:none] animate-[gira_0.7s_linear_infinite] group-[&]/center:w-72":"block h-28 w-full max-w-2xl rounded-lg [background:linear-gradient(var(--linea)_0_0)_0_0_/_38%_14px,_linear-gradient(var(--linea)_0_0)_0_34px_/_100%_12px,_linear-gradient(var(--linea)_0_0)_0_60px_/_92%_12px,_linear-gradient(var(--linea)_0_0)_0_86px_/_74%_12px] animate-[brillo_1.3s_ease-in-out_infinite] [background-repeat:no-repeat] group-[&]/center:w-72"} role="status"><span class="sr-only">${o}</span></span>`}function A({title:e,detail:o,problems:r,requestId:t,onRetry:n,action:i}){return a`<div class="group/banner-error px-3.5 py-2.5 rounded-lg bg-error-tenue" role="alert">
    <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">${e}</p>
    ${o?a`<p class="mt-0.5 text-nota">${o}</p>`:null}
    ${r?.length?a`<ul class="mt-0.5 pl-5 list-disc text-nota">${r.map(s=>a`<li key=${s}>${s}</li>`)}</ul>`:null}
    ${t?a`<p class="mt-0.5 text-nota">Referencia: <code>${t}</code></p>`:null}
    ${n||i?a`<div class="flex gap-2 mt-2.5">
            ${i?a`<${_} variant="secondary" onClick=${i.onClick}>${i.label}<//>`:null}
            ${n?a`<${_} variant="secondary" onClick=${n}>Reintentar<//>`:null}
          </div>`:null}
  </div>`}function gl({toasts:e,onDismiss:o}){return a`<div class="fixed right-4 bottom-13 z-50 grid gap-2 [width:min(21rem,_calc(100vw_-_2rem))] print:hidden!" aria-live="polite">
    ${e.map(r=>a`<div key=${r.id} class=${r.kind==="error","flex items-start gap-2.5 px-3.5 py-2.5 border rounded-lg border-linea bg-superficie shadow-alta animate-entra [&::before]:[content:var(--texto-visto)] [&::before]:grid [&::before]:place-items-center [&::before]:w-5 [&::before]:h-5 [&::before]:rounded-full [&::before]:bg-ok-tenue [&::before]:text-nota [&::before]:font-bold [&::before]:text-ok [&::before]:shrink-0"} role=${r.kind==="error"?"alert":"status"}>
        <div class="flex-1 min-w-0">
          <p class="font-semibold">${r.title}</p>
          ${r.detail?a`<p class="wrap-anywhere text-nota text-suave">${r.detail}</p>`:null}
          ${r.reference?a`<p class="wrap-anywhere text-nota text-suave">Referencia: <code>${r.reference}</code></p>`:null}
        </div>
        <button type="button" class="border-0 bg-transparent text-lg leading-4 text-tenue hover:text-tinta" aria-label="Cerrar aviso" onClick=${()=>o(r.id)}>×</button>
      </div>`)}
  </div>`}var Hn={INVALID_ARGUMENT:"Los datos no son válidos",NOT_FOUND:"No existe",FORBIDDEN:"Operación no permitida",AMBIGUOUS_ID:"El ID está repetido en dos archivos",VERSION_CONFLICT:"La entrada cambió desde que se abrió",POSSIBLE_DUPLICATE:"Ya existe algo muy parecido",WRONG_PROJECT:"El repositorio es de otro proyecto",VALIDATION_FAILED:"No cumple las reglas del vault",SECRET_DETECTED:"El contenido parece incluir un secreto",SENSITIVE_CHANGE:"El cambio necesita una propuesta",TOO_LARGE:"Supera el tamaño permitido",WRITE_FAILED:"No se pudo guardar el cambio",VAULT_NOT_INITIALIZED:"El vault no está inicializado",RATE_LIMITED:"Demasiadas solicitudes; espere un minuto",INVALID_CREDENTIALS:"Usuario o contraseña incorrectos",ACCOUNT_LOCKED:"Demasiados intentos fallidos",PASSWORD_CHANGE_REQUIRED:"Cambie la contraseña temporal para seguir",TOTP_REQUIRED:"Falta el código de verificación",SECOND_FACTOR_REQUIRED:"Configure el segundo factor para seguir",SECOND_FACTOR_ON_SERVER:"Active el segundo factor desde el propio servidor",CONFIRMATION_REQUIRED:"Confirme con el código de su segundo factor para seguir",INCOMPLETE_SAMPLE:"Abra todas las entradas de la muestra antes de aceptar el grupo",OWN_ENTRY:"Quien la escribió o la editó por última vez no la verifica",NO_PUBLIC_URL:"Falta la dirección del servidor",TOO_MANY_REPORTS:"Demasiados reportes en una hora",EVIDENCE_NOT_FOUND:"Sus commits no están en la rama: devuélvala a su autor",LOCKS_OUT_SESSION:"Con ese cambio usted quedaría afuera del panel",NO_BACKUP_KEY:"Falta la clave del respaldo",BACKUP_RUNNING:"Ya hay un respaldo o una prueba en curso",LAST_ADMIN:"Es el último administrador de todos los proyectos",NOT_EMPTY:"Todavía tiene contenido: archívelo",BUSY:"El servidor está ocupado; intente de nuevo en unos segundos",DATABASE_UNAVAILABLE:"La base de cuentas no está disponible",NOT_CONFIGURED:"Falta configurarlo en el servidor",GRAPH_SHRUNK:"El grafo nuevo tiene muchos menos nodos que el actual",BUILDER_OFF:"El constructor está apagado",BUILDER_ERROR:"El constructor no pudo responder",UNAUTHORIZED:"La sesión no es válida o venció",NETWORK:"No se pudo conectar con el servidor",ABORTED:"Se canceló el envío",INTERNAL:"Error interno del servidor"},de=class extends Error{constructor(o,r,t,n,i,s){super(t),this.status=o,this.code=r,this.details=n,this.requestId=i,this.suggestion=s}};function Vt(e,o){let t=(e instanceof de?e.details:void 0)?.[o];return Array.isArray(t)?t:[]}function e$(e){return typeof e=="string"?e:typeof e?.field=="string"&&typeof e.message=="string"?`${e.field}: ${e.message}`:void 0}function o$(e){return e.code==="INVALID_CREDENTIALS"&&e.details?.factor==="totp"}function Re(e){if(e instanceof de){let o=o$(e)?"Código de verificación incorrecto":Hn[e.code]??Hn.INTERNAL,r=[...Vt(e,"problemas"),...Vt(e,"hallazgos"),...Vt(e,"motivos")].map(e$).filter(t=>t!==void 0);return{title:o,...e.message&&e.message!==o?{detail:e.message}:{},...e.requestId?{requestId:e.requestId}:{},...r.length?{problems:r}:{}}}return{title:Hn.INTERNAL,detail:e instanceof Error?e.message:String(e)}}function Ht(e){let o=e instanceof de?e.details:void 0;return(Array.isArray(o?.similar)?o.similar:[]).filter(t=>typeof t?.id=="string").map(t=>({id:String(t.id),titulo:String(t.titulo??""),...typeof t.proyecto=="string"?{proyecto:t.proyecto}:{},...typeof t.estado=="string"?{estado:t.estado}:{},...Array.isArray(t.motivos)?{motivos:t.motivos.filter(n=>typeof n=="string")}:{}}))}function bl(e){let o={};for(let r of Vt(e,"problemas"))typeof r?.campo=="string"&&typeof r.mensaje=="string"&&!o[r.campo]&&(o[r.campo]=r.mensaje);return o}var Gt={lector:0,contribuidor:1,revisor:2,admin:3};function ve(e,o){let r=Gt[e];return r!==void 0&&r>=Gt[o]}function Ho(e){return!!(e&&ve(e.role,"admin")&&e.projects?.includes("*"))}var Wn="/login",lr=Wn,Io=0,Gn=null,Kn=new Set;function Zr(){return typeof history>"u"?void 0:history}function Qn(){return typeof location>"u"?"":`${location.pathname}${location.search}`}function $l(e){let o=e?.kb;return typeof o=="string"&&o.startsWith("/")?o:void 0}function vl(e){let o=e?.step;return Number.isInteger(o)?o:void 0}function Yn(){Zr()?.replaceState({kb:lr,step:Io},"",Qn())}function r$(){let e=Zr()?.state;lr=$l(e)??Wn,Io=vl(e)??0,Yn()}r$();function io(){return lr}function hl(e){lr=e;for(let o of Kn)o(e)}function De(e,o={}){e!==lr&&Qt()&&(o.replace?Zr()?.replaceState({kb:e,step:Io},"",Qn()):Zr()?.pushState({kb:e,step:++Io},"",Qn()),hl(e))}function Mo(e,o){io()===e&&De(o)}var ze="./";function Ye(e){return o=>{o.defaultPrevented||o.button!==0||o.metaKey||o.ctrlKey||o.shiftKey||o.altKey||(o.preventDefault(),De(e))}}function Lo(e,o){let r=new URLSearchParams;for(let[n,i]of Object.entries(o))i&&r.set(n,i);let t=r.toString();return t?`${e}?${t}`:e}function Kt(e,o){lr=Lo(e,o),Yn()}function _l(e){let o=e.indexOf("?");return o<0?{}:Object.fromEntries(new URLSearchParams(e.slice(o+1)))}function ho(e){Gn=e}function Qt(){return Gn===null||Gn()}function t$(e){let o=r=>{let t=$l(r.state)??Wn,n=vl(r.state);if(t===lr){Io=n??Io;return}if(!Qt()){n!==void 0&&n!==Io?Zr()?.go(Io-n):Yn();return}Io=n??Io,hl(t)};return Kn.add(e),addEventListener("popstate",o),()=>{Kn.delete(e),removeEventListener("popstate",o)}}function yl(){let[e,o]=v(io);return K(()=>t$(o),[]),e}function Wt(e,o){let r=e.split("/").filter(Boolean),t=o.split("?")[0]?.split("/").filter(Boolean)??[];if(r.length!==t.length)return;let n={};for(let[i,s]of r.entries()){let l=t[i]??"";if(s.startsWith(":"))n[s.slice(1)]=l;else if(s!==l)return}return n}function Yt(e){let o=e,r=new Set;return{get:()=>o,set(t){o={...o,...typeof t=="function"?t(o):t};for(let n of r)n()},subscribe(t){return r.add(t),()=>{r.delete(t)}}}}function mo(e,o){let[,r]=v(0);return K(()=>e.subscribe(()=>r(t=>t+1)),[e]),o(e.get())}var xe=Yt({session:null,signIn:null,toasts:[],confirmation:null}),Go="kb.panel.token";var a$=14,n$=864e5;function Xt(){let e=xe.get().session?.user.user;try{sessionStorage.removeItem(Go)}catch{}ho(null),xe.set({session:null,signIn:{reason:"expired",returnTo:io(),user:e}}),De("/login",{replace:!0})}var i$="kbp_";function ko(e){return!!e?.token.startsWith(i$)}function xl(){let e=xe.get().session;e&&!e.mustChange&&xe.set({session:{...e,mustChange:!0}}),De("/cuenta",{replace:!0})}function wl(){let e=xe.get().session;e&&!e.mustEnroll&&xe.set({session:{...e,mustEnroll:!0}}),De("/cuenta",{replace:!0})}function s$(e,o){if(!e)return;let r=Math.floor((Date.parse(e)-o)/n$);if(!(r>a$))return`Su token vence ${r<=0?"hoy":`en ${r} día(s)`}`}function kl(e,o){if(!e||ko(e))return;let r=s$(e.user.expires,o);if(r)return ve(e.user.role,"admin")?{text:`${r}.`,action:{to:`/usuarios/${e.user.user}`,label:"Renovar el token"}}:{text:`${r}: pida al administrador que lo renueve.`}}var Xn="/api/admin";function Jn(e){return`Bearer ${e??xe.get().session?.token??""}`}var l$=new Set(["INVALID_CREDENTIALS","TOTP_REQUIRED"]),Cl=Date.now();function Tl(e){let o=()=>{Cl=Date.now()};e.addEventListener("pointerdown",o,!0),e.addEventListener("keydown",o,!0)}function Zn(e=Date.now()){return Math.max(0,Math.floor((e-Cl)/1e3))}var et;function Rl(e){et=e}function Al(e){return _o("POST","/me/confirmar",{json:{codigo:e.trim()}})}function ei(e,o,r,t){if(e===401&&!l$.has(r?.error?.code))throw t&&Xt(),new de(401,"UNAUTHORIZED","El token no es válido, venció o fue revocado");if(e===403&&r?.error?.code==="PASSWORD_CHANGE_REQUIRED"&&t&&xl(),e===403&&r?.error?.code==="SECOND_FACTOR_REQUIRED"&&t&&wl(),e===431)throw new de(431,"TOO_LARGE","La dirección de la solicitud es demasiado larga: acorte los textos que la acompañan");if(e<200||e>299||!r?.ok){let n=r?.error??{};throw new de(e,n.code??"INTERNAL",n.message??o,n.details,n.request_id,n.sugerencia)}return r.data}async function _o(e,o,r={}){try{return await El(e,o,r)}catch(t){if(!(t instanceof de&&t.code==="CONFIRMATION_REQUIRED"&&!r.anonymous&&!r.token)||!et||!await et())throw t;return El(e,o,r)}}var d$=3e4,ot=5*6e4;async function El(e,o,r){let t=r.anonymous?{}:{authorization:Jn(r.token),"x-kb-inactivo":String(Zn())};r.json!==void 0&&(t["content-type"]="application/json");let n=r.timeoutMs??d$,i;try{i=await fetch(`${Xn}${o}`,{method:e,headers:t,body:r.json===void 0?void 0:JSON.stringify(r.json),signal:AbortSignal.timeout(n)})}catch(l){throw l instanceof DOMException&&l.name==="TimeoutError"?new de(0,"TIMEOUT",`El servidor no respondió en ${Math.round(n/1e3)} s: se dejó de esperar. Vuelva a intentarlo; si sigue, avise al administrador.`):new de(0,"NETWORK",l instanceof Error?l.message:String(l))}let s=await i.json().catch(()=>{});return ei(i.status,i.statusText,s,!r.token&&!r.anonymous)}async function p$(e,o,r,t){try{return await Sl(e,o,r,t)}catch(n){if(!(n instanceof de&&n.code==="CONFIRMATION_REQUIRED")||!et||!await et())throw n;return Sl(e,o,r,t)}}function Sl(e,o,r,t){return new Promise((n,i)=>{let s=new XMLHttpRequest;s.open("POST",`${Xn}${e}`),s.setRequestHeader("authorization",Jn()),s.setRequestHeader("x-kb-inactivo",String(Zn())),s.setRequestHeader("content-type","application/octet-stream"),s.upload.onprogress=l=>{l.lengthComputable&&r(l.loaded,l.total)},s.onload=()=>{let l;try{l=JSON.parse(s.responseText)}catch{l=void 0}try{n(ei(s.status,s.statusText,l,!0))}catch(p){i(p)}},s.onerror=()=>i(new de(0,"NETWORK","Se cortó la conexión mientras se enviaba el archivo")),s.onabort=()=>i(new de(0,"ABORTED","Se canceló el envío del archivo")),t?.addEventListener("abort",()=>s.abort()),s.send(o)})}async function c$(e){let o;try{o=await fetch(`${Xn}${e}`,{headers:{authorization:Jn(),"x-kb-inactivo":String(Zn())}})}catch(r){throw new de(0,"NETWORK",r instanceof Error?r.message:String(r))}return o.ok||ei(o.status,o.statusText,await o.json().catch(()=>{}),!0),{blob:await o.blob(),disposition:o.headers.get("content-disposition")??"",integro:o.headers.get("x-kb-integro")!=="false"}}var M={get:(e,o={})=>_o("GET",e,o),post:(e,o,r={})=>_o("POST",e,{json:o??{},...r}),patch:(e,o)=>_o("PATCH",e,{json:o}),put:(e,o)=>_o("PUT",e,{json:o}),del:e=>_o("DELETE",e),upload:p$,download:c$};function N({id:e,value:o,onInput:r,type:t="text",autocomplete:n,placeholder:i,min:s,max:l,maxLength:p,invalid:d=!1,describedBy:c,required:m=!1,disabled:f=!1,autofocus:u=!1}){let $=Te(null);return K(()=>{u&&$.current?.focus()},[]),a`<input
    id=${e}
    ref=${$}
    class="min-h-8.5 w-full px-2.5 py-1 border rounded-lg border-control bg-superficie text-tinta transition-colors group-[&]/listing-tools:w-auto group-[&]/listing-tools:max-w-56 hover:border-tenue aria-invalid:border-error disabled:bg-hundido placeholder:text-tenue disabled:cursor-not-allowed disabled:opacity-70"
    type=${t}
    value=${o}
    onInput=${g=>r(g.currentTarget.value)}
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
  />`}var u$={1:"mt-0 mb-3 text-grande font-titulo [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0 group-[&]/page-header-portada:leading-9 group-[&]/page-header-portada:text-[1.75rem]",2:"mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0",3:"mt-0 mb-3 text-cuerpo font-semibold [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0"};function P({level:e=1,id:o,focusable:r=!1,children:t}){return a`<${`h${e}`} id=${o} class=${u$[e]} tabindex=${r?"-1":void 0}>${t}<//>`}function Se({id:e,open:o,title:r,description:t,confirmLabel:n,tone:i="primary",busy:s=!1,onConfirm:l,onCancel:p,children:d}){let c=Te(null);K(()=>{let u=c.current;u&&(o&&!u.open&&u.showModal(),!o&&u.open&&u.close())},[o]);let m=u=>{u.preventDefault(),s||p()},f=u=>{u.preventDefault(),s||l()};return a`<dialog id=${e} ref=${c} class="max-w-md p-5 border rounded-xl border-linea bg-superficie text-tinta shadow-alta [width:calc(100%_-_2rem)] [&:modal]:m-auto backdrop:bg-velo open:animate-cae backdrop:animate-[aparece_0.18s_var(--ease-suave)_both]" aria-labelledby=${`${e}-title`} aria-describedby=${`${e}-description`} onCancel=${m}>
    <form class="group/dialog-body grid gap-3.5 group-[&]/palette:gap-0" onSubmit=${f} noValidate>
      <${P} level=${2} id=${`${e}-title`}>${r}<//>
      <p id=${`${e}-description`}>${t}</p>
      ${d}
      <div class="group/actions flex flex-wrap items-center gap-2 justify-end group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${_} variant="secondary" disabled=${s} onClick=${p}>Cancelar<//>
        <${_} type="submit" variant=${i} busy=${s}>${n}<//>
      </div>
    </form>
  </dialog>`}function m$(e,o,r){let t=[...(r.describedBy??"").split(" "),o.hint?`${e}-hint`:"",o.error?`${e}-error`:""].filter(Boolean);return{invalid:!!(r.invalid||o.error),describedBy:[...new Set(t)].join(" ")||void 0}}function E({id:e,label:o,hint:r,error:t,wide:n=!1,children:i}){let s=Ft(i).map(l=>typeof l=="object"&&typeof l.type=="function"&&l.props.id===e?qn(l,m$(e,{hint:r,error:t},l.props)):l);return a`<div class=${n?"grid content-start gap-1 min-w-0 @min-[28rem]:group-[&]/filters:[grid-column:span_2_/_span_2]":"grid content-start gap-1 min-w-0"} data-campo>
    <label class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]" for=${e}>${o}</label>
    ${s}
    ${r?a`<p id=${`${e}-hint`} class="wrap-anywhere text-nota text-tenue">${r}</p>`:null}
    ${t?a`<p id=${`${e}-error`} class="text-nota font-medium text-error animate-cae">${t}</p>`:null}
  </div>`}function Ll(){return new Promise(e=>xe.set({confirmation:{resolve:e}}))}function Pl(){let e=mo(xe,d=>d.confirmation),[o,r]=v(""),[t,n]=v(void 0),[i,s]=v(!1),l=d=>{e?.resolve(d),xe.set({confirmation:null}),r(""),n(void 0)};return a`<${Se}
    id="confirmar-sesion"
    open=${e!==null}
    title="Confirme que es usted"
    description="Esta operación es de alto riesgo: escriba el código de su segundo factor. La confirmación vale 5 minutos."
    confirmLabel="Confirmar"
    busy=${i}
    onConfirm=${async()=>{if(!o.trim()){n("Escriba el código.");return}s(!0);try{await Al(o),l(!0)}catch(d){let{title:c,detail:m}=Re(d);n(m?`${c}: ${m}`:c)}finally{s(!1)}}}
    onCancel=${()=>l(!1)}
  >
    <${E}
      id="confirmar-codigo"
      label="Código de verificación"
      hint="Los 6 números de su aplicación de autenticación, o uno de sus códigos de respaldo."
      error=${t}
    >
      <${N} id="confirmar-codigo" value=${o} onInput=${r} autocomplete="one-time-code" maxLength=${12} describedBy="confirmar-codigo-hint" required autofocus />
    <//>
  <//>`}function Jt(e,o){let r=e.getElementById(o);return r?(r.focus(),!0):!1}var oi="kb-tema",Dl=[{value:"sistema",label:"Del sistema"},{value:"claro",label:"Claro"},{value:"oscuro",label:"Oscuro"}];function ri(e){try{let o=e?.getItem(oi);return o==="claro"||o==="oscuro"?o:"sistema"}catch{return"sistema"}}function f$(e,o){return e==="claro"||e==="oscuro"?e:o?"oscuro":"claro"}function ti(e,{storage:o,root:r,systemDark:t}){try{e==="sistema"?o?.removeItem(oi):o?.setItem(oi,e)}catch{}let n=f$(e,t);return r.setAttribute("data-tema",n),n}function dr(){try{return window.localStorage}catch{return}}function Il(){return typeof window.matchMedia=="function"&&window.matchMedia("(prefers-color-scheme: dark)").matches}function Bl(){if(typeof window.matchMedia!="function")return()=>{};let e=window.matchMedia("(prefers-color-scheme: dark)"),o=()=>{let r=dr();ri(r)==="sistema"&&ti("sistema",{storage:r,root:document.documentElement,systemDark:e.matches})};return e.addEventListener("change",o),()=>e.removeEventListener("change",o)}var ql="kb-fijados",Nl="kb-plegado",Ml=12;function Ol(e){try{return JSON.parse(dr()?.getItem(e)??"null")}catch{return null}}function jl(e,o){try{dr()?.setItem(e,JSON.stringify(o))}catch{}}function g$(e){return Array.isArray(e)?e.filter(o=>typeof o?.codigo=="string"&&typeof o.titulo=="string").map(({codigo:o,titulo:r,familia:t})=>({codigo:o,titulo:r,...typeof t=="string"&&t?{familia:t}:{}})).slice(0,Ml):[]}var Po=Yt({pinned:g$(Ol(ql)),folded:Ol(Nl)===!0});function Fl({codigo:e,titulo:o,familia:r}){let t=Po.get().pinned,n=t.some(i=>i.codigo===e)?t.filter(i=>i.codigo!==e):[{codigo:e,titulo:o,...r?{familia:r}:{}},...t].slice(0,Ml);jl(ql,n),Po.set({pinned:n})}function zl(){let e=!Po.get().folded;jl(Nl,e),Po.set({folded:e})}var b$={inicio:()=>a`<path d="M5.5 4h4A1.5 1.5 0 0 1 11 5.5v4A1.5 1.5 0 0 1 9.5 11h-4A1.5 1.5 0 0 1 4 9.5v-4A1.5 1.5 0 0 1 5.5 4z" /><path
      d="M14.5 4h4A1.5 1.5 0 0 1 20 5.5v4a1.5 1.5 0 0 1-1.5 1.5h-4A1.5 1.5 0 0 1 13 9.5v-4A1.5 1.5 0 0 1 14.5 4zM5.5 13h4a1.5 1.5 0 0 1 1.5 1.5v4A1.5 1.5 0 0 1 9.5 20h-4A1.5 1.5 0 0 1 4 18.5v-4A1.5 1.5 0 0 1 5.5 13zM14.5 13h4a1.5 1.5 0 0 1 1.5 1.5v4a1.5 1.5 0 0 1-1.5 1.5h-4a1.5 1.5 0 0 1-1.5-1.5v-4a1.5 1.5 0 0 1 1.5-1.5z"
    />`,proyectos:()=>a`<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H9l2 2h7.5A2.5 2.5 0 0 1 21 9.5v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z" />`,documentos:()=>a`<path d="M14 3H7.5A2.5 2.5 0 0 0 5 5.5v13A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V8z" /><path d="M14 3v5h5M9 13h6M9 17h4" />`,entradas:()=>a`<path d="M9 6h11M9 12h11M9 18h11" /><circle cx="4.5" cy="6" r="1" /><circle cx="4.5" cy="12" r="1" /><circle cx="4.5" cy="18" r="1" />`,propuestas:()=>a`<path d="M4 7h13M13 3l4 4-4 4M20 17H7M11 13l-4 4 4 4" />`,verificacion:()=>a`<circle cx="12" cy="12" r="9" /><path d="M8 12.5l2.7 2.7L16 9.8" />`,usuarios:()=>a`<circle cx="9" cy="8" r="3.5" /><path d="M3 20a6 6 0 0 1 12 0M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.5a6 6 0 0 1 3 5.5" />`,auditoria:()=>a`<rect x="8.5" y="3" width="7" height="4" rx="1" /><path d="M8.5 5H6.5A2.5 2.5 0 0 0 4 7.5v11A2.5 2.5 0 0 0 6.5 21h11a2.5 2.5 0 0 0 2.5-2.5v-11A2.5 2.5 0 0 0 17.5 5h-2M8 12h8M8 16h5" />`,salud:()=>a`<path d="M3 12h4l2.5-6 5 12 2.5-6h4" />`,grafos:()=>a`<circle cx="6" cy="6" r="2.5" /><circle cx="18" cy="8" r="2.5" /><circle cx="10" cy="18" r="2.5" /><path d="M8.5 6.4l7 1.2M7 8.3l2 7.3M16.4 10l-4.6 6" />`,buscar:()=>a`<circle cx="11" cy="11" r="7" /><path d="M20 20l-3.8-3.8" />`,indicadores:()=>a`<path d="M4 20h16M7 16v-5M12 16V6M17 16v-8" />`,abajo:()=>a`<path d="M6 9.5l6 6 6-6" />`,crear:()=>a`<path d="M12 5v14M5 12h14" />`,fijar:()=>a`<path d="M9 3.5h6l-1 6 3.5 3.5v1.5h-11V13L10 9.5zM12 14.5v6" />`,plegar:()=>a`<rect x="3.5" y="4.5" width="17" height="15" rx="2.5" /><path d="M9.5 4.5v15M16 9.5L13.5 12l2.5 2.5" />`,desplegar:()=>a`<rect x="3.5" y="4.5" width="17" height="15" rx="2.5" /><path d="M9.5 4.5v15M13.5 9.5L16 12l-2.5 2.5" />`,arreglo:()=>a`<path d="M14.5 6.5a4 4 0 0 0-5.2 5.2L4 17v3h3l5.3-5.3a4 4 0 0 0 5.2-5.2l-2.7 2.7-2.6-.4-.4-2.6z" />`,brillo:()=>a`<path d="M12 3.5l2 6.5 6.5 2-6.5 2-2 6.5-2-6.5-6.5-2 6.5-2z" />`,decision:()=>a`<path d="M12 20v-7M12 13L6 7M12 13l6-6M6 11V7h4M14 7h4v4" />`,idea:()=>a`<path d="M9 17h6M10 20h4M12 3.5a5.8 5.8 0 0 1 3.3 10.5c-.6.5-.8 1-.8 1.7V16h-5v-.3c0-.7-.2-1.2-.8-1.7A5.8 5.8 0 0 1 12 3.5z" />`,caja:()=>a`<path d="M12 3.5l7.5 4v9l-7.5 4-7.5-4v-9zM4.5 7.5l7.5 4 7.5-4M12 11.5v9" />`,opcion:()=>a`<rect x="3.5" y="7" width="17" height="10" rx="5" /><circle cx="15.5" cy="12" r="2.2" />`,capas:()=>a`<path d="M12 3.5l8.5 4.5-8.5 4.5L3.5 8zM3.5 12l8.5 4.5 8.5-4.5M3.5 16l8.5 4.5 8.5-4.5" />`,tabla:()=>a`<rect x="3.5" y="4.5" width="17" height="15" rx="2" /><path d="M3.5 10h17M3.5 14.8h17M10 10v9.5" />`,reloj:()=>a`<circle cx="12" cy="12" r="8.5" /><path d="M12 7v5.2l3.5 2" />`,llave:()=>a`<circle cx="8" cy="15.5" r="4" /><path d="M11 12.5l8.5-8.5M16 7.5l3 3" />`,alerta:()=>a`<path d="M12 4l9 15.5H3zM12 10v4.5M12 17h.01" />`,gemelas:()=>a`<rect x="4" y="4" width="11" height="13" rx="2" /><path d="M9 20h9a2 2 0 0 0 2-2V8" />`,ojo:()=>a`<path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="2.8" />`,campana:()=>a`<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />`,menu:()=>a`<path d="M4 7h16M4 12h16M4 17h16" />`,cerrar:()=>a`<path d="M6 6l12 12M18 6L6 18" />`,mas:()=>a`<circle cx="5.5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="18.5" cy="12" r="1" />`,sistema:()=>a`<rect x="3" y="4.5" width="18" height="12" rx="2" /><path d="M9 20h6M12 16.5V20" />`,claro:()=>a`<circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4" />`,oscuro:()=>a`<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />`,servidor:()=>a`<rect x="4" y="4" width="16" height="7" rx="1.5" /><rect x="4" y="13" width="16" height="7" rx="1.5" /><path d="M8 7.5h.01M8 16.5h.01M12 7.5h4M12 16.5h4" />`};function we({name:e,size:o=16}){return a`<svg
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
    ${b$[e]()}
  </svg>`}var $$={text:"underline",primary:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-transparent bg-accion font-semibold whitespace-nowrap no-underline text-accion-texto transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:bg-sol group-[&]/page-header-portada:hover:bg-marfil! [&:hover:not(:disabled)]:bg-accion-2 group-[&]/page-header-portada:text-marca-tinta group-[&]/page-header-portada:hover:text-marca-tinta! [&:hover:not(:disabled)]:text-accion-texto active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60",secondary:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-control/45 bg-superficie font-semibold whitespace-nowrap no-underline text-tinta transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:[border-color:color-mix(in_srgb,_#fff_35%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[border-color:color-mix(in_oklab,_var(--color-white)_35%,_transparent)] [&:hover:not(:disabled)]:border-control [&:hover:not(:disabled)]:bg-hundido group-[&]/page-header-portada:text-white group-[&]/page-header-portada:hover:text-white! [&:hover:not(:disabled)]:text-tinta active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 group-[&]/page-header-portada:[background-color:color-mix(in_srgb,_#fff_12%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_12%,_transparent)] group-[&]/page-header-portada:hover:[background-color:color-mix(in_srgb,_#fff_22%,_transparent)]! group-[&]/page-header-portada:hover:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_22%,_transparent)]!",ghost:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-transparent bg-transparent font-semibold whitespace-nowrap no-underline text-accion transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/shell-user:flex-1 group-[&]/shell-user:min-h-7 group-[&]/login-card:mt-1 group-[&]/shell-user:px-2 group-[&]/table:in-[td]:px-1.5 group-[&]/shell-user:hover:bg-nav-pasa [&:hover:not(:disabled)]:bg-accion-tenue group-[&]/shell-user:text-nota group-[&]/shell-user:text-nav-texto group-[&]/shell-user:hover:text-nav-fuerte active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60",danger:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-error/45 bg-superficie font-semibold whitespace-nowrap no-underline text-error transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 [&:hover:not(:disabled)]:border-error in-[dialog]:border-transparent [&:hover:not(:disabled)]:bg-error-tenue in-[dialog]:bg-error in-[dialog]:[&:hover:not(:disabled)]:bg-error in-[dialog]:text-accion-texto active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 in-[dialog]:[&:hover:not(:disabled)]:[--tw-brightness:brightness(92%)] in-[dialog]:[&:hover:not(:disabled)]:[filter:var(--tw-blur,)_var(--tw-brightness,)_var(--tw-contrast,)_var(--tw-grayscale,)_var(--tw-hue-rotate,)_var(--tw-invert,)_var(--tw-saturate,)_var(--tw-sepia,)_var(--tw-drop-shadow,)]"};function Q({to:e,variant:o="text",children:r}){return a`<a class=${$$[o]} href=${ze} onClick=${Ye(e)}>${r}</a>`}function Ul(e,o,r){if(e==="Escape")return{kind:"close",refocus:!0};if(e==="Tab")return{kind:"close",refocus:!1};if(!(r<1)){if(e==="ArrowDown")return{kind:"move",index:(o+1+r)%r};if(e==="ArrowUp")return{kind:"move",index:(o-1+r)%r};if(e==="Home")return{kind:"move",index:0};if(e==="End")return{kind:"move",index:r-1}}}var v$=264;function Zt({items:e,label:o="Más acciones",id:r,icon:t="mas"}){let[n,i]=v(!1),[s,l]=v(!1),p=Te(null),d=Te(null),c=()=>[...d.current?.querySelectorAll('[role="menuitem"]')??[]];K(()=>{if(!n)return;c()[0]?.focus();let $=g=>{let b=g.target;!d.current?.contains(b)&&!p.current?.contains(b)&&i(!1)};return document.addEventListener("mousedown",$),()=>document.removeEventListener("mousedown",$)},[n]);let m=$=>{i(!1),$&&p.current?.focus()},f=$=>{let g=c(),b=Ul($.key,g.indexOf(document.activeElement),g.length);if(b){if(b.kind==="move"){$.preventDefault(),g[b.index]?.focus();return}b.refocus&&$.preventDefault(),m(b.refocus)}},u=$=>{m(!0),$.onSelect?.()};return e.length?a`<div class="relative inline-flex">
    <button
      type="button"
      class="inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-control/45 bg-superficie font-semibold whitespace-nowrap no-underline text-tinta transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:[border-color:color-mix(in_srgb,_#fff_35%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[border-color:color-mix(in_oklab,_var(--color-white)_35%,_transparent)] [&:hover:not(:disabled)]:border-control [&:hover:not(:disabled)]:bg-hundido group-[&]/page-header-portada:text-white group-[&]/page-header-portada:hover:text-white! [&:hover:not(:disabled)]:text-tinta active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 group-[&]/page-header-portada:[background-color:color-mix(in_srgb,_#fff_12%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_12%,_transparent)] group-[&]/page-header-portada:hover:[background-color:color-mix(in_srgb,_#fff_22%,_transparent)]! group-[&]/page-header-portada:hover:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_22%,_transparent)]!"
      aria-label=${o}
      aria-haspopup="menu"
      aria-expanded=${n?"true":"false"}
      aria-controls=${r}
      ref=${p}
      onClick=${()=>{l((p.current?.getBoundingClientRect().right??Number.POSITIVE_INFINITY)<v$),i(!n)}}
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
                  href=${ze}
                  tabindex="-1"
                  onClick=${g=>{m(!1),Ye($.to??"/")(g)}}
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
  </div>`:null}function Vl({value:e,onChange:o}){return a`<div class="inline-flex gap-px p-0.5 rounded-lg bg-hundido shrink-0" role="group" aria-label="Tema">
    ${Dl.map(r=>a`<button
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
  </div>`}var Gl=new Intl.DateTimeFormat("es",{dateStyle:"medium"}),h$=new Intl.DateTimeFormat("es",{dateStyle:"medium",timeStyle:"short"}),_$=new Intl.DateTimeFormat("es",{dateStyle:"short",timeStyle:"medium"}),y$=new Intl.DateTimeFormat("es",{month:"long",year:"numeric"}),x$={lector:"Lector",contribuidor:"Contribuidor",revisor:"Revisor",admin:"Administrador"};function Oe(e){return e?Gl.format(new Date(e)):"—"}function Y(e){return e?h$.format(new Date(e)):"—"}function qe(e){let o=typeof e=="string"?/^(\d{4})-(\d{2})-(\d{2})$/.exec(e):null;return o?Gl.format(new Date(Number(o[1]),Number(o[2])-1,Number(o[3]))):typeof e=="string"&&e?e:"—"}function Er(e){return e?_$.format(new Date(e)):"—"}function ai(e){let[o,r]=e.split("-").map(Number);return o&&r?y$.format(new Date(o,r-1,1)):e}function W(e,o,r){return`${e} ${e===1?o:r}`}function ea(e){return`Le ${e===1?"queda":"quedan"} ${W(e,"código de respaldo","códigos de respaldo")}`}function pe(e){return e?e.slice(0,7):"—"}function Kl(e){if(!e)return"—";if(!e.commit)return`kb-mcp ${e.kb_mcp}, sin commit que mostrar${e.problema?` (${e.problema})`:""}`;let o=e.sin_confirmar?`; ${W(e.sin_confirmar,"archivo sin confirmar","archivos sin confirmar")}: lo que corre no es exactamente ese commit`:"";return`kb-mcp ${e.kb_mcp}, commit ${pe(e.commit)} (${e.rama?`rama ${e.rama}`:"sin rama"})${o}`}function fo(e){return x$[e]??e}function rt(e){return e.service?`${fo(e.role)} · cuenta de servicio`:fo(e.role)}function Sr(e){return e.includes("*")?"Todos":e.join(", ")}function Hl(e){return String(e).padStart(2,"0")}function tt(e){let o=new Date(e);return`${o.getFullYear()}-${Hl(o.getMonth()+1)}-${Hl(o.getDate())}`}function Ql(e){return new Date(`${e}T23:59:59`).toISOString()}var Ve=/^[A-Z]{3}-[A-Za-z0-9][A-Za-z0-9._-]{1,86}$/;var w$={proyecto:"Proyecto",indice:"Índice",modulo:"Módulo",opcion:"Opción",arquitectura:"Arquitectura",decision:"Decisión",conocimiento:"Conocimiento",fix:"Fix",funcionalidad:"Funcionalidad","opcion-nueva":"Opción nueva",documento:"Documento",usuario:"Usuario",propuesta:"Propuesta",tabla:"Tabla de la base de datos"};function Ge(e){return w$[e]??e}var Xl={estado:["borrador","vigente","obsoleto","archivado"],verificacion:["pendiente","verificado","devuelta","no-verificable"],confidencialidad:["interna","restringida"],estado_proyecto:["activo","mantenimiento","retirado"],criticidad:["alta","media","baja"],clase:["manual","contrato","tecnico","acta","pruebas"],estado_decision:["propuesta","aceptada","reemplazada","rechazada"],subtipo:["patron","convencion","hallazgo","configuracion","guia","referencia"],estado_cambio:["reportado","en-analisis","resuelto","descartado"],severidad:["critica","alta","media","baja"]},k$={titulo:"Título",tipo:"Tipo",proyecto:"Proyecto",modulo:"Módulo",estado:"Estado",origen:"Origen",verificacion:"Verificación",verificado_por:"Verificado por",fecha_verificacion:"Fecha de verificación",confidencialidad:"Confidencialidad",creado:"Creado",creado_por:"Creado por",actualizado:"Actualizado",actualizado_por:"Actualizado por",aliases:"Alias",tags:"Etiquetas",fuentes:"Fuentes",afecta:"Afecta a",relacionados:"Relacionados",reemplaza:"Reemplaza a",reemplazada_por:"Reemplazada por",tablas:"Tablas de la base de datos",codigo:"Código",codigo_modulo:"Código del módulo",descripcion:"Descripción",familia:"Familia",tecnologias:"Tecnologías",repositorios:"Repositorios",estado_proyecto:"Estado del proyecto",responsables:"Responsables",responsable:"Responsable",rutas_codigo:"Rutas del código",artefactos:"Artefactos",dependencias:"Dependencias",integraciones:"Integraciones",roles:"Roles",estado_decision:"Estado de la decisión",ambito:"Ámbito",decisores:"Decisores",subtipo:"Subtipo",estado_cambio:"Estado del cambio",severidad:"Severidad",incidencia:"Incidencia",commits:"Commits",commits_en_rama:"Commits en la rama",repositorio:"Repositorio",rama:"Rama",fecha_resolucion:"Fecha de resolución",referencias:"Referencias",opcion:"Opción",fecha_creacion:"Fecha de creación",archivo:"Archivo",formato:"Formato",version:"Versión",sha256:"SHA-256",tamano_bytes:"Tamaño",fecha_documento:"Fecha del documento",area:"Área que lo usa",criticidad:"Criticidad",en_uso_desde:"En uso desde",clase:"Clase",revisar_el:"Revisar de nuevo el"};function Xe(e){let o=k$[e];if(o)return o;let r=e.replaceAll("_"," ");return r.charAt(0).toUpperCase()+r.slice(1)}var E$=new Set(["id","tipo","proyecto","origen","creado","creado_por","actualizado","actualizado_por","verificado_por","fecha_verificacion","aliases","titulo","titulo_generado","reemplazada_por"]),S$={documento:["archivo","formato","version","sha256","tamano_bytes"],modulo:["codigo_modulo"],proyecto:["codigo"],tabla:["nombre","esquema","clase","motor","prefijo","comentario","columnas","claves_primarias","claves_foraneas","generado_en"]},C$={usuario:"se edita desde Usuarios",propuesta:"se resuelve al revisarla",indice:"la genera el servidor con el proyecto"},Wl=["repositorio","rama","commits","commits_en_rama","fecha_resolucion"],T$={fix:["severidad","incidencia","responsable",...Wl],funcionalidad:["referencias","responsable",...Wl],decision:["ambito","decisores"],proyecto:["familia","rama_principal","responsables","area","criticidad","en_uso_desde"],modulo:["rutas_codigo","repositorio","rama_principal","responsables"],opcion:["artefactos","dependencias","integraciones","roles","responsables"],"opcion-nueva":["roles","responsable"],documento:["fecha_documento","clase","responsable","revisar_el"]},ni=["responsables","decisores","responsable"],R$={descripcion:"longtext",tags:"list",fuentes:"list",tecnologias:"list",repositorios:"list",rutas_codigo:"list",artefactos:"list",dependencias:"list",integraciones:"list",roles:"list",commits:"list",referencias:"list",afecta:"links",relacionados:"links",reemplaza:"links",tablas:"links",responsables:"links",decisores:"links",incidencia:"text",responsable:"link",rama_principal:"text",repositorio:"text",rama:"text",commits_en_rama:"boolean",ambito:"text",familia:"text",area:"text",en_uso_desde:"date",revisar_el:"date"},A$=["afecta","relacionados","reemplaza","tablas"];function Jl(e){let o=e.filter(r=>ni.includes(r.name)&&(r.kind==="links"||r.kind==="link"));return[...A$.map(r=>({name:r,label:Xe(r),people:!1,single:!1})),...o.map(r=>({name:r.name,label:Xe(r.name),people:!0,single:r.kind==="link"}))]}function Zl(e){return`[[${e}]]`}var ii=/^\[\[([^[\]|#]+)(?:#[^[\]|]*)?(?:\|([^[\]]*))?\]\]$/,L$=/^\d{4}-\d{2}-\d{2}$/;function Ko(e){return typeof e=="string"&&ii.test(e.trim())}function so(e){return typeof e!="string"?void 0:ii.exec(e.trim())?.[1]?.trim()?.split("/").pop()?.split(" ")[0]||void 0}function at(e){return typeof e=="string"&&ii.exec(e.trim())?.[2]?.trim()||void 0}function ed(e){let o=so(e.proyecto);return o?.startsWith("PRY-")?o.slice(4):void 0}var P$=/^[0-9a-f]{7,40}$/i,D$=/^(https?):\/\/(?:[^@/\s]+@)?([^/\s]+)\/(\S+?)(?:\.git)?\/*$/i,I$=/^ssh:\/\/(?:[^@/\s]+@)?([^/:\s]+)(?::\d+)?\/(\S+?)(?:\.git)?\/*$/i,B$=/^(?:[^@/\s]+@)?([^/:\s]+):(?!\/)(\S+?)(?:\.git)?\/*$/;function od(e,o){if(typeof e!="string"||!P$.test(o))return;let r=e.trim(),t=D$.exec(r),n=t?void 0:I$.exec(r)??B$.exec(r),[i,s,l]=t?[t[1]?.toLowerCase(),t[2],t[3]]:["https",n?.[1],n?.[2]];return s&&l?`${i}://${s}/${l}/-/commit/${o.toLowerCase()}`:void 0}function si(e,o){let r=e.repositorio;return typeof r=="string"&&r.trim()?r:Array.isArray(o)&&o.length===1&&typeof o[0]=="string"?o[0]:void 0}function li(e){return C$[e]}function di(e){return li(e)===void 0}function O$(e,o){return E$.has(o)||o.startsWith("engram_")||(S$[e]??[]).includes(o)}function q$(e,o){let r=o===void 0||typeof o=="string";if(e in Xl)return r?"choice":void 0;if(e.startsWith("fecha_"))return r?"date":void 0;let t=R$[e];if(t==="links")return o===void 0||Array.isArray(o)&&o.every(Ko)?"links":void 0;if(t==="link")return o===void 0||Ko(o)||o==="desconocido"?"link":void 0;if(t==="list")return o===void 0||Array.isArray(o)&&o.every(n=>typeof n=="string")?"list":void 0;if(t==="boolean")return o===void 0||typeof o=="boolean"?"boolean":void 0;if(t)return r?t:void 0;if(typeof o=="boolean")return"boolean";if(typeof o=="number")return"number";if(Array.isArray(o))return o.length&&o.every(Ko)?"links":o.every(n=>typeof n=="string")?"list":void 0;if(typeof o=="string")return Ko(o)?void 0:o.length>120?"longtext":"text"}function ra(e,o,r={}){if(!di(e))return[];let t=[...new Set([...Object.keys(o),...T$[e]??[],"tags"])],n=e==="modulo"?r.repositorios??[]:[],i=e==="proyecto"?r.areas??[]:[];return t.flatMap(s=>{if(O$(e,s))return[];let l=o[s];if(s==="area"&&i.length&&(l===void 0||typeof l=="string")){let c=typeof l=="string"&&!i.includes(l)?[l]:[];return[{name:s,label:Xe(s),kind:"choice",value:l,options:["",...c,...i]}]}if(s==="repositorio"&&n.length&&(l===void 0||typeof l=="string")){let c=typeof l=="string"&&!n.includes(l)?[l]:[];return[{name:s,label:Xe(s),kind:"choice",value:l,options:["",...c,...n]}]}let p=q$(s,l);if(!p)return[];let d={name:s,label:Xe(s),kind:p,value:l};if(p==="choice"){let c=Xl[s],m=typeof l=="string"&&!c.includes(l)?[l]:[];d.options=[...l===void 0?[""]:[],...m,...c]}return[d]})}function ta({kind:e,value:o}){return e==="boolean"?o===!0:e==="links"?Array.isArray(o)?o.map(String):[]:e==="link"?Ko(o)?[String(o)]:[]:e==="list"?Array.isArray(o)?o.join(`
`):"":o==null?"":String(o)}function rd(e){return e.split(`
`).map(o=>o.trim()).filter(Boolean)}function aa(e,o){let r={};for(let{name:t,kind:n}of e){let i=o[t];if(typeof i!="string")continue;let s=i.trim();if(n==="number"&&s&&!Number.isFinite(Number(s)))r[t]="Escriba un número.";else if(n==="date"&&s&&!L$.test(s))r[t]="Escriba la fecha como AAAA-MM-DD.";else if(n==="list"){let l=rd(i);l.length>50?r[t]="Escriba hasta 50 elementos, uno por línea.":l.some(p=>p.length>500)&&(r[t]="Cada elemento tiene hasta 500 caracteres.")}else s.length>2e3&&(r[t]="Escriba hasta 2000 caracteres.")}return r}function Yl(e,o){if(typeof o=="boolean")return o;if(e==="link")return Array.isArray(o)?o[0]??null:null;if(Array.isArray(o))return o;if(e==="list")return rd(o);let r=o.trim();return r?e==="number"?Number(r):r:null}function pi(e,o,r){return e.flatMap(({name:t,kind:n})=>{let i=r[t],s=o[t];if(i===void 0||s===void 0)return[];let l=Yl(n,i);return JSON.stringify(l)===JSON.stringify(Yl(n,s))?[]:[{op:"set_field",campo:t,valor:l}]})}var N$=/^(#{1,6})\s+(.+?)\s*#*\s*$/,M$=/^(`{3,}|~{3,})/;function td(e){let o=[],r;return e.forEach((t,n)=>{let i=M$.exec(t.trim())?.[1];if(i){r?i[0]===r[0]&&i.length>=r.length&&(r=void 0):r=i;return}if(r)return;let s=N$.exec(t);s&&o.push({title:s[2]??"",level:s[1]?.length??1,line:n})}),o}function oa(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").trim().toLowerCase()}function pr(e){let o=e.split(`
`),r=td(o);return r.map((t,n)=>({title:t.title,level:t.level,content:o.slice(t.line+1,r[n+1]?.line??o.length).join(`
`).trim()}))}function ad(e){let o=pr(e).filter(r=>r.level>=2);return o.filter(r=>{let t=oa(r.title);return o.filter(i=>oa(i.title)===t).sort((i,s)=>i.level-s.level)[0]===r})}function nd(e,o){return e.filter(r=>o[r.title]!==void 0&&o[r.title]!==r.content).reverse().map(r=>({op:"replace_section",seccion:r.title,contenido:o[r.title]??""}))}function j$(e,o){let r=td(e),t=oa(o),n=r.filter(p=>p.level>1&&oa(p.title)===t).sort((p,d)=>p.level-d.level)[0];if(!n)return;let i=r.filter(p=>p.line>n.line),s=i.find(p=>p.level<=n.level)?.line??e.length,l=i.find(p=>p.line<s)?.line??s;return{line:n.line,own:l}}function F$(e,o,r){let t=e.split(`
`),n=j$(t,o),i=r.trim();return n?(t.splice(n.line+1,n.own-n.line-1,...i?["",i,""]:[""]),`${t.join(`
`).trim()}
`):`${[e.trim(),`## ${o.trim()}`,i].filter(Boolean).join(`

`)}
`}function id(e,o){return o.reduce((r,t)=>t.op==="replace_section"?F$(r,t.seccion,t.contenido):r,e)}var z$=8,U$=5,ci=2;function ld(e){return!!(e.ctrlKey||e.metaKey)&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()==="k"}function nt(e){return e.trim().length>=ci}function dd(e){return`/entries/search?${new URLSearchParams({q:e.trim(),limit:String(z$)})}`}function V$(e){return e.tipo==="proyecto"?`/proyectos/${e.proyecto??e.id.replace(/^PRY-/,"")}`:e.tipo==="documento"?`/documentos/${e.id}`:e.tipo==="propuesta"?`/propuestas/${e.id}`:`/entradas/${e.id}`}function sd(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase()}function H$(e,o){let r=sd(o).split(/\s+/).filter(Boolean);return r.length?e.filter(t=>r.every(n=>sd(`${t.user} ${t.name}`).includes(n))).sort((t,n)=>+(n.active!==!1)-+(t.active!==!1)||t.user.localeCompare(n.user)).slice(0,U$).map(t=>({kind:"usuario",id:t.user,title:t.name||t.user,detail:`Usuario · ${t.user}`,path:`/usuarios/${t.user}`})):[]}function pd(e,o,r){return[...e.map(t=>({kind:"entrada",id:t.id,title:t.titulo,detail:[Ge(t.tipo),t.proyecto,t.id].filter(Boolean).join(" · "),path:V$(t)})),...H$(o,r)]}function cd(e){return ve(e,"admin")}function G$(e,o,r){return r?e<0?o===1?0:r-1:(e+o+r)%r:-1}function ud(e,{active:o,results:r,text:t,allPath:n}){if(e==="ArrowDown"||e==="ArrowUp")return{kind:"move",index:G$(o,e==="ArrowDown"?1:-1,r.length)};if(e==="Escape")return{kind:"close"};if(e!=="Enter")return{kind:"none"};let i=r[o];return i?{kind:"go",path:i.path}:nt(t)?{kind:"go",path:n(t)}:{kind:"none"}}var K$=250,Q$=[];function md(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase()}function fd({find:e,onGo:o,allPath:r,shortcuts:t=Q$}){let n=Te(null),i=Te(null),s=Te(null),l=Te(!1),[p,d]=v(!1),[c,m]=v(""),[f,u]=v([]),[$,g]=v(0),b=mo(Po,x=>x.pinned),h=[...[...c.trim()?[]:b.slice(0,4).map(x=>({group:"Fijados",label:x.titulo,path:`/proyectos/${x.codigo}`,detail:x.codigo})),...t.filter(x=>md(x.label).includes(md(c.trim())))].map(x=>({kind:"atajo",id:x.path,title:x.label,detail:x.detail??"",path:x.path,group:x.group})),...f.map(x=>({...x,group:x.kind==="usuario"?"Personas":"En la base"}))],[y,C]=v(!1),[S,k]=v(void 0);K(()=>{let x=D=>{ld(D)&&(D.preventDefault(),d(!0))};return document.addEventListener("keydown",x),()=>document.removeEventListener("keydown",x)},[]),K(()=>{let x=n.current;x&&(p&&!x.open&&(x.showModal(),i.current?.select()),!p&&x.open&&(x.close(),l.current&&s.current?.focus()),l.current=!1)},[p]),K(()=>{if(!p||!nt(c)){u([]),g(0),C(!1);return}let x=!1;C(!0);let D=setTimeout(async()=>{try{let oe=await e(c);if(x)return;u(oe),g(0),k(void 0)}catch(oe){x||k(Re(oe).title)}finally{x||C(!1)}},K$);return()=>{x=!0,clearTimeout(D)}},[c,p]),K(()=>{p&&document.getElementById(`kb-buscar-${$}`)?.scrollIntoView({block:"nearest"})},[$,p]);let F=()=>{l.current=!0,d(!1)},O=x=>{d(!1),m(""),o(x)},q=x=>{let D=ud(x.key,{active:$,results:h,text:c,allPath:r});D.kind!=="none"&&(x.preventDefault(),D.kind==="move"?g(D.index):D.kind==="go"?O(D.path):F())},T=x=>{x.preventDefault(),F()},V=x=>{x.target===n.current&&F()},R=nt(c)?y?"Buscando…":S||(f.length?`${W(f.length,"resultado","resultados")}: las flechas eligen uno y Enter lo abre.`:`Nada coincide con «${c.trim()}». Pruebe con otras palabras, o con los filtros de Entradas.`):`Escriba al menos ${ci} letras para buscar en la base, o elija a dónde ir.`;return a`<button ref=${s} type="button" class="flex items-center gap-2 h-8.5 w-full px-3 border rounded-full border-linea bg-superficie text-tenue text-start shadow-suave transition-colors max-[40rem]:justify-center max-[40rem]:px-0 focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-accion hover:border-control hover:bg-hundido" aria-haspopup="dialog" onClick=${()=>d(!0)}>
      <${we} name="buscar" />
      <span class="flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap max-[40rem]:hidden">Buscar o ir a…</span>
      <kbd class="px-1.5 border [border-radius:0.25rem] border-linea bg-hundido text-nota font-sans whitespace-nowrap text-suave max-[40rem]:hidden">Ctrl K</kbd>
    </button>
    <dialog ref=${n} class="group/palette max-w-xl p-0 overflow-hidden border rounded-xl border-linea bg-superficie text-tinta shadow-alta [width:calc(100%_-_2rem)] [&:modal]:m-auto backdrop:bg-velo open:animate-cae backdrop:animate-[aparece_0.18s_var(--ease-suave)_both]" aria-labelledby="kb-buscar-titulo" onCancel=${T} onClick=${V}>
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
            onInput=${x=>m(x.currentTarget.value)}
            onKeyDown=${q}
            placeholder="Entradas, proyectos, módulos, documentos…"
            maxlength="500"
            autocomplete="off"
          />
        </div>
        <p id="kb-buscar-estado" class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${R}</p>
        <ul id="kb-buscar-resultados" class="grid px-2 pb-2 list-none overflow-y-auto [max-height:50vh] empty:hidden" role="listbox" aria-label="Resultados">
          ${h.map((x,D)=>a`${x.group!==h[D-1]?.group?a`<li class="px-2 pt-2 pb-1 text-nota text-tenue" role="presentation" key=${`g-${x.group}`}>${x.group}</li>`:null}<li
              key=${`${x.kind}-${x.id}`}
              id=${`kb-buscar-${D}`}
              role="option"
              aria-selected=${D===$?"true":"false"}
              class=${D===$?"group/palette-result-active":""}
            >
              <a class="grid px-2.5 py-1.5 rounded-lg text-tinta no-underline group-[&]/palette-result-active:bg-accion-tenue hover:text-tinta" href=${ze} tabindex="-1" onClick=${oe=>{oe.preventDefault(),O(x.path)}} onMouseEnter=${()=>g(D)}>
                <span class="wrap-anywhere font-medium">${x.title}</span>
                ${x.detail?a`<span class="wrap-anywhere text-nota text-suave">${x.detail}</span>`:null}
              </a>
            </li>`)}
        </ul>
        <div class="group/actions flex flex-wrap items-center gap-2 justify-end group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${_} variant="ghost" onClick=${F}>Cerrar<//>
          <${_} variant="secondary" disabled=${!nt(c)} onClick=${()=>O(r(c))}>Ver todos en Entradas<//>
        </div>
      </div>
    </dialog>`}var W$=[{path:"/propuestas",field:"propuestas_pendientes",one:"pendiente",many:"pendientes"},{path:"/verificacion",field:"conocimiento_por_verificar",one:"por verificar",many:"por verificar"}];function gd(e,o=""){return(e.trim()||o.trim()).split(/\s+/).filter(Boolean).slice(0,2).map(t=>t[0]??"").join("").toUpperCase()}function ui(e){let o={};if(!e)return o;for(let{path:t,field:n,one:i,many:s}of W$){let l=e[n];typeof l=="number"&&l>0&&(o[t]={value:l,text:`${l} ${l===1?i:s}`})}let r=e.catalogo_por_aceptar;if(typeof r=="number"&&r>0){let t=o["/verificacion"],n=`${r} de catálogo por aceptar`;o["/verificacion"]=t?{...t,second:r,text:`${t.text}; ${n}`}:{value:0,second:r,text:n}}return o}function bd(e){return Lo("/entradas",{q:e.trim()})}function Y$(e){return/\[\[USR-([^|\]]+)/.exec(String(e??""))?.[1]}function $d(e,o,r){let t=o?o.propuestas.filter(n=>Y$(n.solicitante)===r).length:0;return ui({...e?.por_clase?.conocimiento!==void 0?{conocimiento_por_verificar:e.por_clase.conocimiento}:{},...e?.por_clase?.catalogo!==void 0?{catalogo_por_aceptar:e.por_clase.catalogo}:{},...o?{propuestas_pendientes:o.total-t}:{}})}var X$=["[--tono:255]","[--tono:25]","[--tono:300]","[--tono:165]","[--tono:75]","[--tono:350]","[--tono:215]","[--tono:130]"];function vd(e){let o=2166136261;for(let r of e)o=Math.imul(o^r.charCodeAt(0),16777619)>>>0;return X$[(o>>>5)%8]??"[--tono:255]"}var J$={sm:"inline-grid place-items-center w-6.5 h-6.5 rounded-full [background:oklch(0.935_0.022_var(--tono))] font-semibold text-[0.625rem] shrink-0 [color:oklch(0.4_0.075_var(--tono))] in-[[data-tema=oscuro]]:[background:oklch(0.34_0.042_var(--tono))] in-[[data-tema=oscuro]]:[color:oklch(0.91_0.035_var(--tono))]",md:"inline-grid place-items-center w-8 h-8 rounded-full [background:oklch(0.935_0.022_var(--tono))] text-nota font-semibold shrink-0 [color:oklch(0.4_0.075_var(--tono))] in-[[data-tema=oscuro]]:[background:oklch(0.34_0.042_var(--tono))] in-[[data-tema=oscuro]]:[color:oklch(0.91_0.035_var(--tono))]",lg:"inline-grid place-items-center w-12 h-12 rounded-full [background:oklch(0.935_0.022_var(--tono))] font-semibold text-destacado shrink-0 [color:oklch(0.4_0.075_var(--tono))] in-[[data-tema=oscuro]]:[background:oklch(0.34_0.042_var(--tono))] in-[[data-tema=oscuro]]:[color:oklch(0.91_0.035_var(--tono))]"},hd={sm:"inline-grid place-items-center w-6.5 h-6.5 rounded-lg [background:oklch(0.935_0.022_var(--tono))] font-semibold text-[0.625rem] shrink-0 [color:oklch(0.4_0.075_var(--tono))] in-[[data-tema=oscuro]]:[background:oklch(0.34_0.042_var(--tono))] in-[[data-tema=oscuro]]:[color:oklch(0.91_0.035_var(--tono))]",md:"inline-grid place-items-center w-8 h-8 rounded-lg [background:oklch(0.935_0.022_var(--tono))] text-nota font-semibold shrink-0 [color:oklch(0.4_0.075_var(--tono))] in-[[data-tema=oscuro]]:[background:oklch(0.34_0.042_var(--tono))] in-[[data-tema=oscuro]]:[color:oklch(0.91_0.035_var(--tono))]",lg:"inline-grid place-items-center w-12 h-12 rounded-xl [background:oklch(0.935_0.022_var(--tono))] font-semibold text-destacado shrink-0 [color:oklch(0.4_0.075_var(--tono))] in-[[data-tema=oscuro]]:[background:oklch(0.34_0.042_var(--tono))] in-[[data-tema=oscuro]]:[color:oklch(0.91_0.035_var(--tono))]"};function Qo({name:e,user:o="",size:r="md"}){return a`<span class=${`${J$[r]} ${vd(o||e)}`} aria-hidden="true">${gd(e,o)}</span>`}function Cr({code:e,family:o="",size:r="md"}){return a`<span class=${`${hd[r]} ${vd(o||e)}`} aria-hidden="true">${e.slice(0,2)}</span>`}var Z$={fix:["arreglo","[--tono:25]"],funcionalidad:["brillo","[--tono:250]"],decision:["decision","[--tono:300]"],conocimiento:["idea","[--tono:80]"],documento:["documentos","[--tono:40]"],modulo:["caja","[--tono:200]"],opcion:["opcion","[--tono:220]"],"opcion-nueva":["brillo","[--tono:190]"],arquitectura:["capas","[--tono:275]"],proyecto:["proyectos","[--tono:255]"],tabla:["tabla","[--tono:230]"],usuario:["usuarios","[--tono:345]"],propuesta:["propuestas","[--tono:65]"],indice:["entradas","[--tono:270]"]};function Eo({type:e,size:o="md"}){let[r,t]=Z$[e]??["entradas","[--tono:270]"];return a`<span class=${`${hd[o]} ${t}`} aria-hidden="true"><${we} name=${r} size=${o==="lg"?22:15} /></span>`}function na({size:e=26}){return a`<svg width=${e} height=${e} viewBox="0 0 34 34" aria-hidden="true" class="shrink-0 group-[[aria-current=page]]/shell-link:text-sol group-[&]/shell-link:opacity-80 group-[[aria-current=page]]/shell-link:opacity-100">
    <path d="M3 9a3 3 0 0 1 3-3h7l3 4h12a3 3 0 0 1 3 3v13a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z" fill="var(--sol)" />
    <path d="M11 19.5l4.5 4.5 8-8.5" fill="none" stroke="#5a3d00" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
  </svg>`}function _d(){return a` <span class="hidden px-1.5 border rounded-full border-marca/60 bg-marca-tenue leading-4 font-medium text-[0.6875rem] text-aviso in-[:root[data-mejoras=si]]:inline-block">Nuevo</span>`}function yd({idPrefix:e,groups:o,counts:r={},isCurrent:t,userName:n,userId:i,roleName:s,onSignOut:l,onAccount:p,onClose:d,folded:c=!1,onFold:m,pinned:f=[]}){return a`<div class="group/side flex flex-col gap-3 min-h-full px-2.5 pt-3 pb-2.5 text-nav-texto [&_:focus-visible]:outline-sol" data-plegado=${c?"":void 0}>
    <div class="flex items-center justify-between gap-2 px-1.5 group-[[data-plegado]]/side:flex-col group-[[data-plegado]]/side:px-0">
      <p class="flex items-center gap-2.5 min-w-0">
        <${na} />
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
            ${u.items.map(g=>{let b=r[g.path];return a`<li key=${g.path}>
                <a
                  class="group/shell-link relative flex items-center gap-2.5 min-h-8 px-2.5 py-1 rounded-lg text-nav-texto no-underline transition-colors duration-200 group-[[data-plegado]]/side:justify-center group-[[data-plegado]]/side:min-h-9 group-[[data-plegado]]/side:px-0 hover:bg-nav-pasa hover:text-nav-fuerte [&[aria-current=page]]:font-semibold [&[aria-current=page]]:text-nav-fuerte [&[aria-current=page]]:[background-color:var(--nav-activo)]"
                  data-seccion=${g.path.slice(1)||"inicio"}
                  href=${ze}
                  title=${c?g.label:void 0}
                  onClick=${Ye(g.path)}
                  aria-current=${t(g.path)?"page":void 0}
                  aria-label=${b?`${g.label}, ${b.text}`:void 0}
                >
                  ${g.icon?a`<${we} name=${g.icon} />`:null}
                  <span class="flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap group-[[data-plegado]]/side:hidden">${g.label}</span>
                  ${b&&b.value>0?a`<span key=${b.value} class="min-w-5 px-1.5 rounded-full bg-marca text-nota font-semibold tabular-nums text-center text-marca-tinta animate-salta group-[[data-plegado]]/side:absolute group-[[data-plegado]]/side:-top-0.5 group-[[data-plegado]]/side:right-0 group-[[data-plegado]]/side:min-w-4 group-[[data-plegado]]/side:px-1 group-[[data-plegado]]/side:leading-4 group-[[data-plegado]]/side:text-[0.6875rem]" aria-hidden="true">${b.value}</span>`:null}
                  ${b?.second?a`<span class="min-w-5 px-1.5 rounded-full border border-current/30 bg-transparent text-nota tabular-nums text-center font-normal text-inherit animate-salta group-[[data-plegado]]/side:absolute group-[[data-plegado]]/side:-top-0.5 group-[[data-plegado]]/side:right-0 group-[[data-plegado]]/side:hidden group-[[data-plegado]]/side:min-w-4 group-[[data-plegado]]/side:px-1 group-[[data-plegado]]/side:leading-4 group-[[data-plegado]]/side:text-[0.6875rem]" aria-hidden="true">${b.second}</span>`:null}
                </a>
              </li>`})}
          </ul>
        </div>`)}
      ${f.length&&o.length?a`<div class="group-[[data-plegado]]/side:hidden">
              <p class="mb-1 px-2.5 text-nota font-medium text-sol group-[[data-plegado]]/side:h-px group-[[data-plegado]]/side:mx-2 group-[[data-plegado]]/side:mb-1 group-[[data-plegado]]/side:p-0 group-[[data-plegado]]/side:overflow-hidden group-[[data-plegado]]/side:text-transparent group-[[data-plegado]]/side:[background-color:rgb(255_255_255_/_16%)]" id=${`${e}-fijados`}>Proyectos fijados<${_d} /></p>
              <ul aria-labelledby=${`${e}-fijados`}>
                ${f.slice(0,6).map(u=>a`<li key=${u.codigo}><a class="group/shell-link relative flex items-center gap-2.5 min-h-8 px-2.5 py-1 rounded-lg text-nav-texto no-underline transition-colors duration-200 group-[[data-plegado]]/side:justify-center group-[[data-plegado]]/side:min-h-9 group-[[data-plegado]]/side:px-0 hover:bg-nav-pasa hover:text-nav-fuerte [&[aria-current=page]]:font-semibold [&[aria-current=page]]:text-nav-fuerte [&[aria-current=page]]:[background-color:var(--nav-activo)]" href=${ze} onClick=${Ye(`/proyectos/${u.codigo}`)} title=${u.titulo}><${Cr} code=${u.codigo} family=${u.familia} size="sm" /><span class="flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap group-[[data-plegado]]/side:hidden">${u.titulo}</span></a></li>`)}
              </ul>
            </div>`:null}
    </nav>
    <div class="group/shell-user flex flex-wrap items-center gap-x-2 gap-y-1 px-1.5 pt-2.5 border-t [border-color:rgb(255_255_255_/_16%)] group-[[data-plegado]]/side:justify-center group-[[data-plegado]]/side:px-0">
      <${Qo} name=${n} user=${i} />
      <span class="grid flex-1 min-w-0 group-[[data-plegado]]/side:hidden">
        <span class="overflow-hidden text-cuerpo font-semibold text-ellipsis whitespace-nowrap text-nav-fuerte">${n}</span>
        <span class="overflow-hidden text-nota text-ellipsis whitespace-nowrap text-nav-texto">${s}, ${i}</span>
      </span>
      <span class="flex gap-1 w-full group-[[data-plegado]]/side:hidden">${p?a`<${_} variant="ghost" onClick=${p}>Mi cuenta<//>`:null}
      <${_} variant="ghost" onClick=${l}>Salir<//></span>
    </div>
  </div>`}var ev="Panel de administración";function ia(e){K(()=>{document.title=`${e} · ${ev}`},[e])}var ov=[64,81,98,115,132,149,166,183,200,217,234,251,268];function xd(){return a`<g fill="none" stroke="currentColor" stroke-width=".8">${ov.map(e=>a`<circle key=${e} cx="262" cy="196" r=${e} />`)}</g>`}function wd(){return a`<svg viewBox="0 0 380 170" aria-hidden="true">${xd()}</svg>`}function kd(){return a`<svg class="group/escena right-0 bottom-0 h-full w-auto overflow-visible absolute! [max-width:48%] max-sm:hidden" viewBox="0 0 380 170" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
    <g class="text-sol opacity-26">${xd()}</g>
    <g class="[--d:0s] group-[&]/escena:animate-[sube-hoja_0.7s_var(--d,_0s)_var(--ease-suave)_both]"><g transform="rotate(-9 200 170)"><rect x="142" y="42" width="106" height="150" rx="3" fill="color-mix(in oklab, var(--brillo) 62%, var(--menu-2))" /><path d="M156 62h44M156 74h70" stroke="#fff" stroke-opacity=".28" stroke-width="2.5" stroke-linecap="round" /></g></g>
    <g class="[--d:.1s] group-[&]/escena:animate-[sube-hoja_0.7s_var(--d,_0s)_var(--ease-suave)_both]"><g transform="rotate(8 300 180)"><rect x="240" y="38" width="106" height="150" rx="3" fill="var(--sol)" /><path d="M306 58h26M288 70h44" stroke="var(--marca-tinta)" stroke-opacity=".3" stroke-width="2.5" stroke-linecap="round" /></g></g>
    <g class="[--d:.2s] group-[&]/escena:animate-[sube-hoja_0.7s_var(--d,_0s)_var(--ease-suave)_both]"><rect x="186" y="24" width="116" height="160" rx="3" fill="var(--marfil)" /><path d="M202 46h52" stroke="var(--menu-2)" stroke-width="4" stroke-linecap="round" /><path d="M202 58h84" stroke="var(--marca)" stroke-width="1" /><path d="M202 72h84M202 82h76M202 92h84M202 102h58" stroke="var(--menu-2)" stroke-opacity=".2" stroke-width="2.5" stroke-linecap="round" /><path d="M202 156v-14M213 156v-24M224 156v-19M235 156v-32" stroke="var(--brillo)" stroke-width="5" /><path d="M200 157h42" stroke="var(--menu-2)" stroke-opacity=".35" /></g>
    <g class="[transform-box:fill-box] [transform-origin:center] animate-[sello_0.5s_0.7s_var(--ease-suave)_both]"><path d="M270 138l-7 30 10-5 7 8 5-30zM290 138l8 30-10-5-7 8-5-30z" fill="color-mix(in oklab, var(--marca) 82%, black)" /><path d="M302.5 124Q306.6 128.7 301.1 131.7Q303.4 137.5 297.2 138.5Q297.4 144.7 291.2 143.5Q289.2 149.4 283.9 146.2Q280 151 276.1 146.2Q270.8 149.4 268.8 143.5Q262.6 144.7 262.8 138.5Q256.6 137.5 258.9 131.7Q253.4 128.7 257.5 124Q253.4 119.3 258.9 116.3Q256.6 110.5 262.8 109.5Q262.6 103.3 268.8 104.5Q270.8 98.6 276.1 101.8Q280 97 283.9 101.8Q289.2 98.6 291.2 104.5Q297.4 103.3 297.2 109.5Q303.4 110.5 301.1 116.3Q306.6 119.3 302.5 124z" fill="var(--marca)" /><circle cx="280" cy="124" r="17.5" fill="none" stroke="var(--marfil)" stroke-opacity=".75" /><path d="M272 124.5l5.5 5.5 10.5-11.5" fill="none" stroke="var(--marfil)" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" /></g>
  </svg>`}function Ed(){return a`<svg width="92" height="70" viewBox="0 0 120 90" aria-hidden="true"><path d="M14 26a8 8 0 0 1 8-8h22l9 10h38a8 8 0 0 1 8 8v34a8 8 0 0 1-8 8H22a8 8 0 0 1-8-8z" fill="var(--compa)" /><rect x="28" y="30" width="58" height="40" rx="6" fill="var(--superficie)" stroke="var(--linea)" /><path d="M9 48a7 7 0 0 1 7-6h81a7 7 0 0 1 7 8l-4 21a8 8 0 0 1-8 7H21a8 8 0 0 1-8-7z" fill="color-mix(in oklab, var(--s1) 22%, var(--superficie))" /><circle cx="86" cy="52" r="15" fill="var(--superficie)" stroke="var(--accion)" stroke-width="5" /><path d="M97 63l11 11" stroke="var(--accion)" stroke-width="7" stroke-linecap="round" /></svg>`}var Ze="pagina-titulo",rv=new Set(["proyectos","documentos","entradas","propuestas","verificacion","usuarios","auditoria","salud","grafos","indicadores","servidor"]);function X({title:e,description:o,badges:r,meta:t,help:n,actions:i,mark:s,cover:l,children:p}){ia(e);let d=io().split("?")[0]?.split("/")[1]??"",c=rv.has(d)?d:d==="cuenta"?"usuarios":"inicio";return a`<section class="max-w-6xl mx-auto [container-type:inline-size] animate-[aparece_0.18s_var(--ease-suave)_both]">
    <header class=${l?"group/page-header group/page-header-portada relative flex flex-wrap items-center gap-x-3.5 gap-y-3 min-h-38 mb-4 px-6 py-5 [overflow:clip] rounded-xl border-linea/70 border-0 [background:radial-gradient(26rem_16rem_at_84%_0,_var(--brillo),_transparent_74%),_linear-gradient(100deg,_var(--menu-1),_var(--menu-2))] text-white [box-shadow:var(--sombra)] [:where(&>*)]:relative supports-[color:color-mix(in_lab,_red,_red)]:[background:radial-gradient(26rem_16rem_at_84%_0,_color-mix(in_oklab,_var(--brillo)_34%,_transparent),_transparent_74%),_linear-gradient(100deg,_var(--menu-1),_var(--menu-2))]":"group/page-header relative flex flex-wrap items-center gap-x-3.5 gap-y-3 mb-4 px-4.5 py-3.5 [overflow:clip] border rounded-xl border-linea/70 [background:linear-gradient(100deg,_var(--accion-tenue),_var(--superficie)_46%,_var(--compa))] [:where(&>*)]:relative"} data-portada=${l?"":void 0}>
      ${l?null:a`<span class="top-0 right-0 h-full w-88 overflow-hidden text-marca pointer-events-none absolute! [max-width:60%] opacity-55 [mask-image:linear-gradient(to_left,_black_25%,_transparent)] [&_svg]:absolute [&_svg]:right-0 [&_svg]:bottom-0 [&_svg]:h-42.5 [&_svg]:w-95 [&_svg]:max-w-none" aria-hidden="true"><${wd} /></span>`}
      ${l?null:s??a`<span class="grid place-items-center self-start w-10.5 h-10.5 rounded-lg bg-s1 text-marfil shrink-0" aria-hidden="true"><${we} name=${c} size=${22} /></span>`}
      <div class="grid [flex:1_1_12rem] gap-0.5 min-w-0 sm:[flex:1_1_18rem] [&&]:group-[&]/page-header-portada:[flex:0_1_100%] [&&]:group-[&]/page-header-portada:sm:[padding-right:46%]">
        <div class="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
          <${P} id=${Ze} focusable>${e}<//>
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
  </section>`}function tv(e){e.preventDefault(),Jt(document,Ze)}function Sd({groups:e,crumbs:o=[],counts:r={},creates:t=[],current:n,userName:i,userId:s,roleName:l,notice:p,search:d,theme:c,onTheme:m,onSignOut:f,onAccount:u,unread:$=0,children:g}){let b=n.split("?")[0]??n,w=q=>q==="/"?b==="/":b===q||b.startsWith(`${q}/`),h=Te(null),y=Te(null),C=()=>{h.current?.open&&h.current.close()};K(C,[n]);let S=mo(Po,q=>q.folded),k=mo(Po,q=>q.pinned),F=(q,T)=>a`<${yd}
      idPrefix=${q}
      groups=${e}
      counts=${r}
      isCurrent=${w}
      userName=${i}
      userId=${s}
      roleName=${l}
      onSignOut=${f}
      onAccount=${u}
      onClose=${T}
      folded=${S&&!T}
      onFold=${zl}
      pinned=${k}
    />`,O=[...e.flatMap(q=>q.items.map(T=>({group:"Ir a",label:T.label,path:T.path}))),...t.map(q=>({group:"Crear",...q}))];return a`<div class="grid min-h-dvh [grid-template:'side_topbar'_3.25rem_'side_notice'_auto_'side_main'_1fr_/_14.25rem_minmax(0,_1fr)] print:block [&[data-menu=plegado]]:[grid-template-columns:4.5rem_minmax(0,_1fr)] max-[59.99rem]:[grid-template:'topbar'_3.25rem_'notice'_auto_'main'_1fr_/_minmax(0,_1fr)] max-[59.99rem]:[&[data-menu=plegado]]:[grid-template:'topbar'_3.25rem_'notice'_auto_'main'_1fr_/_minmax(0,_1fr)]" data-menu=${S?"plegado":void 0}>
    <a href=${ze} class="fixed top-3 left-3 z-50 px-3 py-2 rounded-lg bg-superficie font-semibold text-accion shadow-alta -translate-y-24 focus:translate-y-0 print:hidden" onClick=${tv}>Saltar al contenido</a>
    <aside class="sticky top-2.5 m-2.5 mr-0 overflow-y-auto rounded-xl [background:linear-gradient(175deg,_var(--menu-2),_var(--menu-1)_70%)] shadow-alta [height:calc(100dvh_-_1.25rem)] [grid-area:side] max-[59.99rem]:hidden print:hidden!">${F("nav",void 0)}</aside>
    <dialog
      class="h-dvh max-w-none m-0 p-0 overflow-y-auto border-0 [border-top-right-radius:var(--radius-xl)] [border-bottom-right-radius:var(--radius-xl)] [background:linear-gradient(170deg,_var(--menu-2),_var(--menu-1)_62%)] [max-height:none] [width:min(16rem,_86vw)] backdrop:bg-velo open:animate-[cajon_0.22s_var(--ease-suave)_both]"
      id="kb-menu"
      aria-label="Menú"
      ref=${h}
      onClick=${q=>{q.target===q.currentTarget&&C()}}
      onClose=${()=>y.current?.focus()}
    >
      ${F("menu",C)}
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
        <${we} name="menu" size=${20} />
        <span class="max-[40rem]:hidden">Menú</span>
      </button>
      ${o.length?a`<nav class="flex-1 min-w-0 max-[59.99rem]:[&_li:not(:last-child)]:hidden max-[59.99rem]:[&_li::before]:hidden max-[79.99rem]:[&_li:not(:nth-last-child(-n+2))]:hidden max-[79.99rem]:[&_li:nth-last-child(2)::before]:hidden [&_ol]:flex [&_ol]:items-center [&_ol]:gap-1.5 [&_li]:inline-flex [&_li]:items-center [&_li]:gap-1.5 [&_li]:last:[flex-shrink:1] [&_li+li::before]:[content:var(--texto-barra)] [&_li]:last:min-w-0 [&_ol]:p-0 [&_ol]:list-none [&_ol]:overflow-hidden [&_[aria-current=page]]:overflow-hidden [&_ol]:text-nota [&_ol]:whitespace-nowrap [&_li]:text-tenue [&_li+li::before]:text-linea [&_a]:text-suave [&_a]:no-underline [&_a]:hover:text-accion [&_a]:hover:underline [&_[aria-current=page]]:font-semibold [&_[aria-current=page]]:text-ellipsis [&_[aria-current=page]]:whitespace-nowrap [&_[aria-current=page]]:text-tinta [&_li]:shrink-0" aria-label="Migas">
              <ol>
                ${o.map((q,T)=>a`<li key=${`${T}-${q.label}`}>
                    ${T===o.length-1?a`<span aria-current="page">${q.label}</span>`:q.to?a`<a href=${ze} onClick=${Ye(q.to)}>${q.label}</a>`:a`<span>${q.label}</span>`}
                  </li>`)}
              </ol>
            </nav>`:a`<span class="flex-1 min-w-0 max-[59.99rem]:[&_li:not(:last-child)]:hidden max-[59.99rem]:[&_li::before]:hidden max-[79.99rem]:[&_li:not(:nth-last-child(-n+2))]:hidden max-[79.99rem]:[&_li:nth-last-child(2)::before]:hidden [&_ol]:flex [&_ol]:items-center [&_ol]:gap-1.5 [&_li]:inline-flex [&_li]:items-center [&_li]:gap-1.5 [&_li]:last:[flex-shrink:1] [&_li+li::before]:[content:var(--texto-barra)] [&_li]:last:min-w-0 [&_ol]:p-0 [&_ol]:list-none [&_ol]:overflow-hidden [&_[aria-current=page]]:overflow-hidden [&_ol]:text-nota [&_ol]:whitespace-nowrap [&_li]:text-tenue [&_li+li::before]:text-linea [&_a]:text-suave [&_a]:no-underline [&_a]:hover:text-accion [&_a]:hover:underline [&_[aria-current=page]]:font-semibold [&_[aria-current=page]]:text-ellipsis [&_[aria-current=page]]:whitespace-nowrap [&_[aria-current=page]]:text-tinta [&_li]:shrink-0"></span>`}
      <div class="flex [flex-shrink:1] w-full max-w-68 min-w-9 ml-auto max-[40rem]:justify-center max-[40rem]:w-9 max-[40rem]:px-0" role="search" aria-label="Buscar en la base">
        <${fd} find=${d.find} onGo=${d.onGo} allPath=${d.allPath} shortcuts=${O} />
      </div>
      <${Zt} id="menu-crear" label="Crear" icon="crear" items=${t.map(q=>({key:q.path,label:q.label,to:q.path}))} />
      <a
        href=${ze}
        onClick=${Ye("/avisos")}
        class="relative inline-flex items-center justify-center h-7.5 w-7.5 border border-transparent rounded-md bg-transparent text-tenue transition-colors hover:text-tinta shrink-0"
        aria-label=${$?`Avisos: ${$} sin leer`:"Avisos"}
        aria-current=${n==="/avisos"?"page":void 0}
      >
        <${we} name="campana" size=${18} />
        ${$?a`<span key=${$} class="absolute -top-0.5 right-0 min-w-4 px-1 rounded-full bg-marca leading-4 text-[0.6875rem] font-semibold tabular-nums text-center text-marca-tinta animate-salta" aria-hidden="true">${$>99?"99+":$}</span>`:null}
      </a>
      <${Vl} value=${c} onChange=${m} />
    </header>
    ${p?a`<div class="group/banner-warn py-2.5 px-5 border-t-0 border-x-0 rounded-none bg-aviso-tenue [grid-area:notice] max-[59.99rem]:px-4" role="status">
            <p>${p.text}${p.action?a` <${Q} to=${p.action.to}>${p.action.label}<//>`:null}</p>
          </div>`:null}
    <main class="min-w-0 px-5 pt-1.5 pb-10 [grid-area:main] max-[59.99rem]:px-4 max-[40rem]:px-3" data-seccion=${b.split("/")[1]||"inicio"}>
      ${g}
    </main>
  </div>`}function I(e){let[o,r]=v({data:void 0,error:null,loading:e!==null}),[t,n]=v(0);K(()=>{if(e===null){r(l=>l.loading?{...l,loading:!1}:l);return}let s=!0;return r(l=>({...l,error:null,loading:!0})),M.get(e).then(l=>{s&&r({data:l,error:null,loading:!1})},l=>{s&&r({data:void 0,error:Re(l),loading:!1})}),()=>{s=!1}},[e,t]);let i=Jr(()=>n(s=>s+1),[]);return{...o,reload:i}}var Tr=new Map,Cd="kb-borrador:";function sa(e){let o=xe.get().session?.user.user;return o?`${Cd}${o}|${e}`:void 0}function Td(e){let o=sa(e);if(o)try{let r=sessionStorage.getItem(o);return r===null?void 0:{value:JSON.parse(r)}}catch{return}}function av(e,o){let r=sa(e);if(r)try{sessionStorage.setItem(r,JSON.stringify(o))}catch{}}function mi(e){let o=sa(e);if(o)try{sessionStorage.removeItem(o)}catch{}}function Rd(e){try{return Object.keys(sessionStorage).filter(o=>o.startsWith(e))}catch{return[]}}function nv(e,o){if(Tr.has(e))return Tr.get(e);let r=Td(e);return r?r.value:o}function iv(e,o,r){Tr.set(e,o),r!==void 0&&JSON.stringify(o)===JSON.stringify(r)?mi(e):av(e,o)}function sv(e){xe.get().session&&(Tr.delete(e),mi(e))}function la(){Tr.clear();for(let e of Rd(Cd))try{sessionStorage.removeItem(e)}catch{}}function Ad(e,o){let r=sa(e);if(!r)return[];let t=r.slice(0,r.length-e.length);return Rd(r).map(n=>n.slice(t.length)).filter(n=>!n.startsWith(o)).flatMap(n=>{let i=Td(n);return i?[{key:n,value:i.value}]:[]})}function Ld(e){for(let o of e)Tr.delete(o),mi(o)}function ke(e,o){let[r,t]=v(()=>e?nv(e,o):o);return K(()=>{e&&iv(e,r,o)},[e,r]),K(()=>()=>{e&&sv(e)},[e]),[r,t]}function it(e){try{e(sessionStorage)}catch{}}async function da(e){let o=await _o("GET","/me",{token:e});return it(r=>r.setItem(Go,e)),xe.set({session:{token:e,user:o}}),o}async function Pd(){try{return(await _o("GET","/session",{anonymous:!0}))?.modo==="contrasena"?"contrasena":"token"}catch{return"token"}}async function Dd(e,o,r){let n=await _o("POST","/session",{anonymous:!0,json:r?{usuario:e,contrasena:o,codigo:r}:{usuario:e,contrasena:o}});return it(i=>i.setItem(Go,n.token)),xe.set({session:fi(n)}),n.usuario}function fi(e){return{token:e.token,user:e.usuario,mustChange:e.debe_cambiar,mustEnroll:e.configurar_segundo_factor}}async function Id(e,o){let r=await _o("PUT","/me/contrasena",{json:{actual:e,nueva:o}});st(fi(r))}async function Bd(e){let o=await _o("POST","/me/segundo-factor/confirmar",{json:{codigo:e}});return st(fi(o)),o.codigos_respaldo}function st(e){let o=xe.get().session;if(!o)return;let r={...o,...e};e.token&&it(t=>t.setItem(Go,r.token)),xe.set({session:r})}function pa(){let e=xe.get().session;ko(e)&&_o("DELETE","/session",{token:e?.token}).catch(()=>{}),it(o=>o.removeItem(Go)),xe.set({session:null,signIn:null}),la(),ho(null),De("/login")}function gi(){let e="";return it(o=>{e=o.getItem(Go)??""}),e}function Ee(){return mo(xe,e=>e.session)}function Od(){return mo(xe,e=>e.signIn)}var lv=6e3,dv=1;function G(e){let o=dv++;xe.set(r=>({toasts:[...r.toasts,{...e,id:o}]})),e.kind!=="error"&&setTimeout(()=>bi(o),lv)}function bi(e){xe.set(o=>({toasts:o.toasts.filter(r=>r.id!==e)}))}function qd(){return mo(xe,e=>e.toasts)}function Nd(){return a`<svg class="w-full max-w-md mx-auto max-md:h-36" viewBox="0 0 600 500" aria-hidden="true">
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
  </svg>`}function Md(){ia("Ingresar");let e=Od(),[o,r]=v(null),[t,n]=v(e?.user??""),[i,s]=v(""),[l,p]=v(""),[d,c]=v(""),[m,f]=v(!1),[u,$]=v(!1),[g,b]=v(null);K(()=>{Pd().then(r)},[]);let w=o==="contrasena",h=w?t.trim()!==""&&i!==""&&(!m||d.trim()!==""):l.trim()!=="",y=async S=>{if(S.preventDefault(),!(u||!h)){$(!0),b(null);try{let k=w?await Dd(t.trim(),i,m?d.trim():void 0):await da(l.trim());G({kind:"ok",title:`Sesión iniciada como ${k.name}`})}catch(k){if($(!1),k instanceof de&&k.code==="TOTP_REQUIRED"){f(!0);return}b(Re(k)),c(""),m||s("")}}},C=w?a`<${E} id="usuario" label="Usuario">
          <${N} id="usuario" value=${t} onInput=${n} autocomplete="username" required autofocus=${t===""} />
        <//>
        <${E} id="contrasena" label="Contraseña">
          <${N} id="contrasena" type="password" value=${i} onInput=${s} autocomplete="current-password" required autofocus=${t!==""} />
        <//>
        ${m?a`<${E}
                id="codigo"
                label="Código de verificación"
                hint="Los 6 números de su aplicación de autenticación, o uno de sus códigos de respaldo."
              >
                <${N} id="codigo" value=${d} onInput=${c} autocomplete="one-time-code" maxLength=${12} describedBy="codigo-hint" required autofocus />
              <//>`:null}`:a`<${E} id="token" label="Token de administrador o de revisor" hint="Pegue el token que recibió al crear su usuario. Se guarda solo en esta pestaña.">
        <${N} id="token" type="password" value=${l} onInput=${p} autocomplete="off" describedBy="token-hint" required autofocus />
      <//>`;return a`<main class="grid min-h-dvh [background:radial-gradient(36rem_28rem_at_46%_6%,_var(--brillo),_transparent_72%),_linear-gradient(165deg,_var(--menu-2),_var(--menu-1)_75%)] supports-[color:color-mix(in_lab,_red,_red)]:[background:radial-gradient(36rem_28rem_at_46%_6%,_color-mix(in_oklab,_var(--brillo)_30%,_transparent),_transparent_72%),_linear-gradient(165deg,_var(--menu-2),_var(--menu-1)_75%)] max-md:[grid-template-rows:auto_1fr] md:[grid-template-columns:minmax(0,_1.05fr)_minmax(0,_1fr)]">
    <div class="flex flex-col justify-between gap-6 px-8 pt-10 overflow-hidden text-white max-md:px-5 max-md:pt-6">
      <div class="grid gap-1">
        <p class="flex items-center gap-2.5 text-destacado font-titulo"><${na} />Base de conocimiento</p>
        <p class="mt-5 leading-10 font-titulo text-[2rem] [max-width:18ch] [text-wrap:balance] max-md:hidden">Lo que el equipo sabe, revisado y a mano</p>
        <p class="text-white [max-width:38ch] max-md:hidden">Proyectos, decisiones y correcciones en un solo lugar, con el sello de quien las comprobó.</p>
      </div>
      <${Nd} />
    </div>
    <div class="grid place-items-center p-6 bg-superficie [background-image:radial-gradient(26rem_20rem_at_100%_0,_var(--velo-1),_transparent_70%),_radial-gradient(24rem_20rem_at_0_100%,_var(--velo-2),_transparent_70%)] max-md:[place-items:start] max-md:justify-items-center md:my-2.5 md:mr-2.5 max-md:[border-top-left-radius:var(--radius-2xl)] max-md:[border-top-right-radius:var(--radius-2xl)] md:rounded-2xl">
    <form class="group/login-card grid gap-3.5 w-full max-w-78 p-0 rounded-xl border-linea/70 border-0 bg-transparent shadow-none group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" onSubmit=${y}>
      <div>
        <${P}>${m?"Confirme que es usted":"Panel de administración"}<//>
        <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${m?"Su cuenta pide un segundo paso.":"Ingrese con su usuario de la base."}</p>
      </div>
      ${e?.reason==="expired"&&!g?a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status">
              <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">La sesión terminó</p>
              <p class="mt-0.5 text-nota">
                ${w?"La sesión venció o se cerró.":"El token venció, fue renovado o fue revocado."} Ingrese de nuevo para volver a donde
                estaba, con lo que había escrito.
              </p>
            </div>`:null}
      ${g?a`<${A} ...${g} />`:null}
      ${o===null?a`<${H} label="Preparando el ingreso" />`:C}
      <${_} type="submit" busy=${u} disabled=${o===null||!h}>Ingresar<//>
    </form>
    </div>
  </main>`}function Ae({title:e,children:o}){return a`<div class="px-5 py-6 border-dashed border rounded-xl border-control/40 bg-superficie text-center text-suave [&>svg]:mx-auto [&>svg]:mb-2 group-[&]/listing:border-0 group-[&]/listing:border-t group-[&]/listing:rounded-none group-[&]/listing:border-linea group-[&]/listing:shadow-none group-[[aria-busy=true]]/results:[cursor:progress] group-[[aria-busy=true]]/results:opacity-60"><${Ed} />
    <p class="font-semibold text-tinta">${e}</p>
    ${o?a`<div class="mt-1.5">${o}</div>`:null}
  </div>`}var pv={idle:"",copied:"Copiado al portapapeles.",manual:"El navegador no permitió copiar: el texto quedó seleccionado; cópielo con Ctrl+C."};function ao({id:e,label:o,value:r,autofocus:t=!1}){let n=Te(null),[i,s]=v("idle");K(()=>{t&&n.current?.focus()},[]);let l=async()=>{try{await navigator.clipboard.writeText(r),s("copied")}catch{n.current?.select(),s("manual")}};return a`<div class="grid content-start gap-1 min-w-0" data-campo>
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
    <p id=${`${e}-status`} class="wrap-anywhere text-nota text-tenue" aria-live="polite">${pv[i]}</p>
  </div>`}function jd({codes:e,onDone:o}){return a`<div class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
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
  </div>`}var Fd=/^\d{1,3}(\.\d{1,3}){3}$/;function zd(e,o){if(!e||!Fd.test(o))return;let r;try{r=new URL(e).hostname}catch{return}return Fd.test(r)?void 0:`${o} ${r}`}function Ud(e){return["Extraiga el archivo en C:\\ con «Extraer todo»: queda la carpeta C:\\kb-kit.","Haga doble clic en C:\\kb-kit\\instalar.cmd y siga lo que pide.",e==="oauth"?"Cierre y vuelva a abrir Claude Code; escriba /mcp, elija kb y entre con su usuario y su contraseña.":"Cierre y vuelva a abrir Claude Code: el instalador le pide su token de la base, que le entrega el administrador."]}function Vd(e,o){let r=new Map((o?.usuarios??[]).map(t=>[t.usuario,t]));return e.map(t=>{let n=r.get(t.user);return n?{...t,kitUsage:n}:{...t}})}function Hd(e,o){return e.filter(r=>(!o.idle||!!r.kitUsage?.sin_actividad)&&(!o.outdated||!!r.kitUsage?.desactualizado))}function Gd(e,o){return!e||e.servicio?"—":e.kit?e.desactualizado?`${e.kit} (hay ${o})`:e.kit:"sin kit"}function Kd({info:e,hostsLine:o,busy:r=!1,failure:t=null,onDownload:n}){let i=!!e?.servidor;return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="kit-titulo">
    <h2 id="kit-titulo" class="mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0">Instalar en mi PC</h2>
    <p>
      El kit conecta Claude Code con la base: las skills /kb:contexto, /kb:cerrar y /kb:doc, y la conexión con el servidor.
      ${e?a` Versión ${e.version}.`:null}
    </p>
    ${t?a`<${A} ...${t} />`:null}
    ${e&&!i?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Todavía no se puede descargar: falta la dirección del servidor en su configuración. Avísele al administrador.</p>`:null}
    ${e&&i?a`<ol class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            ${Ud(e.modo).map(s=>a`<li>${s}</li>`)}
          </ol>`:null}
    ${o?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
            Su PC todavía no encuentra el servidor por su nombre. Antes de instalar, agregue esta línea al archivo
            C:\\Windows\\System32\\drivers\\etc\\hosts (como administrador): <code>${o}</code>
          </p>`:null}
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} busy=${r} disabled=${!i} onClick=${n}>${e?`Descargar ${e.archivo}`:"Descargar el kit"}<//>
    </div>
  </section>`}var cv={neutral:"inline-flex items-center gap-1.5 min-h-5 px-2 rounded-full bg-hundido text-nota font-medium whitespace-nowrap text-suave",info:"inline-flex items-center gap-1.5 min-h-5 px-2 rounded-full bg-accion-tenue text-nota font-medium whitespace-nowrap text-accion-2",ok:"inline-flex items-center gap-1.5 min-h-5 px-2 rounded-full bg-ok-tenue text-nota font-medium whitespace-nowrap text-ok",warn:"inline-flex items-center gap-1.5 min-h-5 px-2 rounded-full bg-aviso-tenue text-nota font-medium whitespace-nowrap text-aviso",danger:"inline-flex items-center gap-1.5 min-h-5 px-2 rounded-full bg-error-tenue text-nota font-medium whitespace-nowrap text-error",brand:"inline-flex items-center gap-1.5 min-h-5 px-2 rounded-full bg-accion text-nota font-medium whitespace-nowrap text-accion-texto"};function J({tone:e="neutral",dot:o=!1,children:r}){return a`<span class=${cv[e]}>${o?a`<span class="w-1.5 h-1.5 rounded-full bg-current shrink-0" aria-hidden="true"></span>`:null}${r}</span>`}function Qd({sessions:e,tokenExpires:o,busy:r,failure:t,onCloseOthers:n}){let i=e.filter(s=>!s.actual).length;return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="sesiones-titulo">
    <${P} level=${2} id="sesiones-titulo">Sesiones abiertas<//>
    ${t?a`<${A} ...${t.error} />`:null}
    <ul class="grid gap-1 p-0 list-none">
      ${e.map(s=>a`<li key=${`${s.abierta}-${s.direccion}`}>
          ${s.actual?a`<${J} tone="info">Esta sesión<//> `:null}desde${" "}
          <code class="wrap-anywhere">${s.direccion||"dirección desconocida"}</code> · abierta el ${Y(s.abierta)} · vence el${" "}
          ${Y(s.vence)}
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
  </section>`}var uv={pendiente:{tone:"warn",label:"Pendiente"},aprobada:{tone:"ok",label:"Aprobada"},rechazada:{tone:"danger",label:"Rechazada"}};function Wd({returned:e,proposals:o,total:r}){return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="devueltas-titulo">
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
                ${o.map(t=>{let n=uv[t.estado_propuesta]??{tone:"neutral",label:t.estado_propuesta};return a`<li key=${t.id}>
                    <${J} tone=${n.tone} dot=${!0}>${n.label}<//> <code class="wrap-anywhere">${t.id}</code> · ${t.titulo}
                    ${t.resolucion?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${t.fecha_revision?`${Oe(t.fecha_revision)}: `:""}${t.resolucion}</p>`:null}
                  </li>`})}
              </ul>
              ${r>o.length?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Se muestran las ${o.length} más recientes de ${r}.</p>`:null}`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Todavía no propuso cambios.</p>`}
    </section>`}var lt={codigos:{label:"Nuevos códigos de respaldo",submit:"Generar códigos nuevos",note:"Los anteriores dejan de servir y los nuevos se muestran una sola vez."},quitar:{label:"Quitar el segundo factor",submit:"Quitar el segundo factor",note:"Para cambiar de teléfono: quítelo y configure uno nuevo en esta misma página."}};function Yd({left:e,required:o,busy:r,failure:t,onSubmit:n}){let[i,s]=v(null),[l,p]=v(""),[d,c]=v(""),m=t?.fields??{},f=$=>{s($),p(""),c("")},u=$=>{$.preventDefault(),i&&l&&d.trim()&&n(i,l,d.trim())};return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="segundo-factor-titulo">
    <${P} level=${2} id="segundo-factor-titulo">Verificación en dos pasos<//>
    <p>Activa: el ingreso pide el código de su aplicación. ${ea(e)} sin usar.</p>
    ${i?a`<form class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" onSubmit=${u}>
            <${P} level=${3}>${lt[i].label}<//>
            <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
              ${lt[i].note}${i==="quitar"&&o?" Su rol lo exige: el próximo ingreso le pide uno nuevo.":""}
            </p>
            ${t?a`<${A} ...${t.error} />`:null}
            <${E} id="factor-contrasena" label="Su contraseña" error=${m.contrasena??""}>
              <${N}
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
            <${E} id="factor-codigo" label="Código de la aplicación o uno de respaldo" error=${m.codigo??""}>
              <${N} id="factor-codigo" value=${d} onInput=${c} autocomplete="one-time-code" invalid=${!!m.codigo} required />
            <//>
            <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
              <${_} type="submit" variant=${i==="quitar"?"danger":"primary"} busy=${r} disabled=${!l||!d.trim()}>
                ${lt[i].submit}
              <//>
              <${_} variant="secondary" disabled=${r} onClick=${()=>f(null)}>Cancelar<//>
            </div>
          </form>`:a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
            <${_} variant="secondary" onClick=${()=>f("codigos")}>${lt.codigos.label}<//>
            <${_} variant="danger" onClick=${()=>f("quitar")}>${lt.quitar.label}<//>
          </div>`}
  </section>`}function Xd({side:e,path:o,label:r}){return a`<svg class="block h-auto w-44 max-w-full rounded-lg" viewBox=${`0 0 ${e} ${e}`} role="img" aria-label=${r} shape-rendering="crispEdges">
    <rect width=${e} height=${e} fill="#ffffff" />
    <path d=${o} fill="#000000" />
  </svg>`}function Jd({required:e,setup:o,busy:r,failure:t,onStart:n,onConfirm:i}){let[s,l]=v(""),p=d=>{d.preventDefault(),s.trim()&&i(s.trim())};return o?a`<form class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" onSubmit=${p} aria-labelledby="segundo-factor-titulo">
    <${P} level=${2} id="segundo-factor-titulo">Verificación en dos pasos<//>
    <ol class="grid gap-1.5 pl-5 list-decimal">
      <li>Instale en su teléfono Google Authenticator o Microsoft Authenticator.</li>
      <li>En la aplicación, toque «+» y escanee este código QR.</li>
      <li>Escriba el código de 6 números que muestra la aplicación.</li>
    </ol>
    <${Xd} side=${o.qr.lado} path=${o.qr.trazo} label=${`Código QR para agregar ${o.emisor} (${o.cuenta}) a la aplicación`} />
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Si no puede escanearlo, elija «Ingresar una clave de configuración» (o «Introducir clave»): como nombre,${" "}
      <strong>${o.emisor} (${o.cuenta})</strong>; como clave, la de abajo; tipo «Basada en el tiempo».
    </p>
    <${ao} id="clave-segundo-factor" label="Clave de configuración" value=${o.clave} autofocus />
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Desde el teléfono, este enlace abre la aplicación con la cuenta ya cargada: <a href=${o.enlace}>agregar a la aplicación</a>.</p>
    ${t?a`<${A} ...${t.error} />`:null}
    <${E} id="codigo-segundo-factor" label="Código de la aplicación" error=${t?.fields.codigo??""}>
      <${N}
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
      ${t?a`<${A} ...${t.error} />`:null}
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${_} busy=${r} onClick=${n}>Configurar el segundo factor<//>
      </div>
    </section>`}var mv=new Set(["docm","dotm","xlsm","xltm","xlam","pptm","potm","ppsm","sldm"]),Zd=/^\d{4}-\d{2}-\d{2}$/,ep=new Intl.NumberFormat("es",{maximumFractionDigits:1}),Wo=2e3,ca=20,op=200,fv=8e3;function rp(e){return new URLSearchParams({text:e.trim()}).toString().length-5<=fv}var tp="Tiene demasiados símbolos o tildes para enviarlo con el archivo: acórtelo, o complételo después en la ficha.";function ap(e){let o=e.lastIndexOf(".");return o>0?e.slice(o+1).toLowerCase():""}function $i(e){let o=e.split(/[\\/]/).pop()??e,r=ap(o);return(r?o.slice(0,-(r.length+1)):o).replace(/[_]+/g," ").replace(/\s+/g," ").trim()}function lo(e){return typeof e!="number"||!Number.isFinite(e)?"—":e<1024?`${e} B`:e<1024*1024?`${ep.format(e/1024)} KB`:`${ep.format(e/(1024*1024))} MB`}function np(e,{formatos:o,maxBytes:r}){let t=ap(e.name);if(e.name.length>op)return`El nombre del archivo tiene más de ${op} caracteres: acórtelo antes de subirlo.`;if(mv.has(t))return`.${t} es un formato con macros: no se acepta.`;if(!o.includes(t))return`No se aceptan archivos .${t||"(sin extensión)"}. Se aceptan: ${o.join(", ")}.`;if(e.size===0)return"El archivo está vacío.";if(e.size>r)return`Pesa ${lo(e.size)} y el máximo es ${lo(r)}.`}function ip(e="",o=""){return{proyecto:e,modulo:o,titulo:"",resumen:"",version:"1",fecha:"",clase:"",responsable:"",revisar_el:""}}function sp(e,o,r){let t={},n=o?np(o,r):"Elija el archivo.";n&&(t.archivo=n),e.proyecto||(t.proyecto="Elija el proyecto.");let i=e.titulo.trim()||(o?$i(o.name):"");return o&&(i.length<3||i.length>120)&&(t.titulo="Escriba un título de 3 a 120 caracteres."),e.resumen.trim().length>Wo?t.resumen=`Escriba hasta ${Wo} caracteres.`:rp(e.resumen)||(t.resumen=tp),e.version.trim().length>ca&&(t.version=`Escriba hasta ${ca} caracteres.`),e.fecha&&!Zd.test(e.fecha)&&(t.fecha="Indique una fecha."),e.revisar_el&&!Zd.test(e.revisar_el)&&(t.revisar_el="Indique una fecha."),t}function vi(e){return typeof e=="string"&&/^\d+$/.test(e)?String(Number(e)+1):void 0}function lp(e,o,r,t){let n={},i=o?np(o,r):"Elija el archivo de la nueva versión.";i&&(n.archivo=i);let s=e.version.trim();return!s&&vi(t)===void 0?n.version=`La versión actual es «${String(t)}»: indique la nueva.`:s&&s===String(t)?n.version=`La versión ${s} ya es la actual.`:s.length>ca&&(n.version=`Escriba hasta ${ca} caracteres.`),e.notas.trim().length>Wo?n.notas=`Escriba hasta ${Wo} caracteres.`:rp(e.notas)||(n.notas=tp),n}function hi(e){let o=new URLSearchParams;for(let[r,t]of Object.entries(e))t.trim()&&o.set(r,t.trim());return o.toString()}function dp(e,o){return`/documents?${hi({project:e.proyecto,fileName:o,modulo:e.modulo,titulo:e.titulo,resumen:e.resumen,version:e.version,fecha_documento:e.fecha,clase:e.clase??"",responsable:e.responsable??"",revisar_el:e.revisar_el??""})}`}function pp(e,o,r){return`/documents/${e}/versions?${hi({fileName:r,version:o.version,notas:o.notas})}`}function cp(e,o){return o?`/documents/${e}/archivo?${hi({commit:o})}`:`/documents/${e}/archivo`}function dt(e){let o=/filename\*=UTF-8''([^;]+)/i.exec(e)?.[1];if(!o)return"documento";try{return decodeURIComponent(o)}catch{return"documento"}}function cr(e,o){let r=URL.createObjectURL(e),t=document.createElement("a");t.href=r,t.download=o,document.body.append(t),t.click(),t.remove(),setTimeout(()=>URL.revokeObjectURL(r),0)}function he(e,o=(r,t)=>t){let[r,t]=v(!1),[n,i]=v(null);return{busy:r,failure:n,clear:()=>i(null),submit:async(...l)=>{t(!0),i(null);try{return await e(...l)}catch(p){let d=p instanceof de?p.suggestion:void 0;i(o(p,{error:Re(p),fields:bl(p),similar:Ht(p),...d?{suggestion:d}:{}}));return}finally{t(!1)}}}}function up(){let e=Ee(),[o,r]=v(""),[t,n]=v(""),[i,s]=v(""),[l,p]=v(""),[d,c]=v(null),[m,f]=v(null),u=!!e?.mustEnroll,$=!!e?.mustChange||u,g=ko(e)&&!$,b=I(g?"/me/cuenta":null),w=I(g?"/me/sessions":null),h=I(g?"/me/propuestas":null),y=I(g?"/me/devueltas":null),C=he(async()=>{let{cerradas:te}=await M.post("/me/sessions/close-others");G({kind:"ok",title:te===1?"Se cerró la otra sesión":`Se cerraron ${te} sesiones`,detail:"Esta sigue abierta."}),w.reload()}),S=he(async(te,j,Z)=>{if(te==="codigos"){let ue=await M.post("/me/segundo-factor/codigos",{contrasena:j,codigo:Z});f(ue.codigos_respaldo);return}await M.post("/me/segundo-factor/quitar",{contrasena:j,codigo:Z}),G({kind:"ok",title:"Se quitó su segundo factor",detail:"Puede configurar uno nuevo ahora mismo, en esta página."}),b.reload()}),k=I(e&&!$?"/me/kit/info":null),F=he(async()=>{let te=await M.download("/me/kit");cr(te.blob,k.data?.archivo??"kb-kit.zip")}),O=a`<${Kd}
    info=${k.data??null}
    hostsLine=${zd(k.data?.servidor??null,location.hostname)}
    busy=${F.busy}
    failure=${F.failure?.error??k.error??null}
    onDownload=${()=>F.submit()}
  />`,q=he(async()=>{c(await M.post("/me/segundo-factor"))}),T=he(async te=>{f(await Bd(te)),c(null),G({kind:"ok",title:"Segundo factor configurado",detail:"Desde ahora, el ingreso pide el código de la aplicación."})}),V=he(async()=>{await Id(o,t),G({kind:"ok",title:"Contraseña cambiada",detail:"Las demás sesiones abiertas con su usuario se cerraron."});let te=e?.user;te&&De(ur(te.role))});if(!ko(e))return a`<${X} title="Mi cuenta">
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Este servidor entra al panel con el token de cada persona: las contraseñas se usan cuando las cuentas viven en la base de datos.</p>
      ${O}
    <//>`;let R=async te=>{if(te.preventDefault(),t!==i){p("No coincide con la contraseña nueva.");return}p(""),await V.submit()},x=V.failure?.fields??{};if(m)return a`<${X} title="Mi cuenta"><${jd} codes=${m} onDone=${()=>{f(null),b.reload();let j=e?.user;u&&j&&De(ur(j.role))}} /><//>`;let D=b.data,oe=u||D&&D.segundo_factor!=="activo"?a`<${Jd}
          required=${u||!!D?.segundo_factor_obligatorio}
          setup=${d}
          busy=${q.busy||T.busy}
          failure=${T.failure??q.failure}
          onStart=${()=>q.submit()}
          onConfirm=${te=>T.submit(te)}
        />`:D?a`<${Yd}
            left=${D.codigos_respaldo??0}
            required=${D.segundo_factor_obligatorio}
            busy=${S.busy}
            failure=${S.failure}
            onSubmit=${(te,j,Z)=>S.submit(te,j,Z)}
          />`:null,ne=g?a`${w.data?a`<${Qd}
              sessions=${w.data.sesiones}
              tokenExpires=${e?.user.expires}
              busy=${C.busy}
              failure=${C.failure}
              onCloseOthers=${()=>C.submit()}
            />`:null}
      ${h.data&&y.data?a`<${Wd} returned=${y.data.devueltas} proposals=${h.data.propuestas} total=${h.data.total} />`:null}
      ${[b,w,h,y].map(te=>te.error?a`<${A} ...${te.error} onRetry=${te.reload} />`:null)}`:null;return u?a`<${X} title="Mi cuenta">${oe}<//>`:a`<${X} title="Mi cuenta">
    ${e?.mustChange?a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status">
            <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Su contraseña es temporal</p>
            <p class="mt-0.5 text-nota">Elija una contraseña propia para seguir usando el panel.</p>
          </div>`:null}
    <form class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" onSubmit=${R}>
      <input type="text" name="usuario" autocomplete="username" value=${e?.user.user??""} readOnly=${!0} hidden=${!0} />
      ${V.failure?a`<${A} ...${V.failure.error} />`:null}
      <${E} id="actual" label=${e?.mustChange?"Contraseña temporal":"Contraseña actual"} error=${x.actual??""}>
        <${N} id="actual" type="password" value=${o} onInput=${r} autocomplete="current-password" invalid=${!!x.actual} required autofocus />
      <//>
      <${E}
        id="nueva"
        label="Contraseña nueva"
        hint="Al menos 12 caracteres, sin el nombre de usuario. Una frase de varias palabras es más fácil de recordar y más segura."
        error=${x.nueva??""}
      >
        <${N}
          id="nueva"
          type="password"
          value=${t}
          onInput=${n}
          autocomplete="new-password"
          invalid=${!!x.nueva}
          describedBy="nueva-hint"
          required
        />
      <//>
      <${E} id="repetida" label="Repita la contraseña nueva" error=${l}>
        <${N} id="repetida" type="password" value=${i} onInput=${s} autocomplete="new-password" invalid=${!!l} required />
      <//>
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${_} type="submit" busy=${V.busy} disabled=${o===""||t===""||i===""}>Cambiar la contraseña<//>
      </div>
    </form>
    ${oe}
    ${ne}
    ${e?.mustChange?null:O}
  <//>`}var ua=40;function mp(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase()}function gv(e,o){let r=mp(o).split(/\s+/).filter(Boolean);return r.length?e.filter(t=>r.every(n=>mp(t.label).includes(n))):e}function ma({id:e,value:o,onChange:r,options:t,invalid:n=!1,describedBy:i,disabled:s=!1,placeholder:l="Escriba para buscar"}){let[p,d]=v(!1),[c,m]=v(""),[f,u]=v(0),$=Te(null),g=t.find(S=>S.value===o),b=gv(t,c),w=b.slice(0,ua);K(()=>{if(!p)return;let S=k=>{$.current?.contains(k.target)||d(!1)};return document.addEventListener("mousedown",S),()=>document.removeEventListener("mousedown",S)},[p]),K(()=>{p&&document.getElementById(`${e}-op-${f}`)?.scrollIntoView({block:"nearest"})},[f,p]);let h=()=>{s||p||(m(""),u(Math.max(0,t.slice(0,ua).findIndex(S=>S.value===o))),d(!0))},y=S=>{d(!1),S!==o&&r(S)},C=S=>{if(S.key==="ArrowDown"||S.key==="ArrowUp"){if(S.preventDefault(),!p){h();return}u((f+(S.key==="ArrowDown"?1:-1)+w.length)%Math.max(1,w.length))}else if(S.key==="Enter"&&p){S.preventDefault();let k=w[f];k&&y(k.value)}else S.key==="Escape"&&p?(S.preventDefault(),S.stopPropagation(),d(!1)):S.key==="Tab"&&d(!1)};return a`<div class="relative" ref=${$}>
    <input
      id=${e}
      class="min-h-8.5 w-full px-2.5 py-1 pr-7 border rounded-lg border-control bg-superficie text-tinta transition-colors appearance-none [background-image:linear-gradient(45deg,_transparent_50%,_var(--tenue)_50%),_linear-gradient(-45deg,_transparent_50%,_var(--tenue)_50%)] [background-size:5px_5px] [background-position:right_15px_top_50%,_right_10px_top_50%] [background-repeat:no-repeat] group-[&]/listing-tools:w-auto group-[&]/listing-tools:max-w-56 hover:border-tenue aria-invalid:border-error disabled:bg-hundido placeholder:text-tenue disabled:cursor-not-allowed disabled:opacity-70"
      role="combobox"
      aria-expanded=${p?"true":"false"}
      aria-controls=${`${e}-lista`}
      aria-autocomplete="list"
      aria-activedescendant=${p&&w.length?`${e}-op-${f}`:void 0}
      aria-invalid=${n?"true":void 0}
      aria-describedby=${i}
      disabled=${s}
      autocomplete="off"
      spellcheck=${!1}
      value=${p?c:g?.label??""}
      placeholder=${p?g?.label??l:l}
      onFocus=${h}
      onClick=${h}
      onInput=${S=>{d(!0),m(S.currentTarget.value),u(0)}}
      onKeyDown=${C}
    />
    ${p?a`<ul id=${`${e}-lista`} class="absolute [inset-inline:0px] [top:calc(100%_+_4px)] z-30 max-h-64 min-w-60 p-1 list-none overflow-y-auto border rounded-lg border-linea bg-superficie shadow-alta animate-cae" role="listbox">
            ${w.map((S,k)=>a`<li
                key=${S.value}
                id=${`${e}-op-${k}`}
                class="px-2.5 py-1.5 rounded-lg cursor-pointer aria-selected:bg-accion-tenue"
                role="option"
                aria-selected=${k===f?"true":"false"}
                onMouseEnter=${()=>u(k)}
                onMouseDown=${F=>F.preventDefault()}
                onClick=${()=>y(S.value)}
              >
                ${S.label}
              </li>`)}
            ${b.length>ua?a`<li class="px-2.5 py-1.5 text-nota text-tenue" role="presentation">y ${b.length-ua} más: escriba para acotar</li>`:null}
            ${w.length?null:a`<li class="px-2.5 py-1.5 text-nota text-tenue" role="presentation">Nada coincide</li>`}
          </ul>`:null}
  </div>`}var bv=13;function z({id:e,value:o,onChange:r,options:t,invalid:n=!1,describedBy:i,disabled:s=!1}){return t.length>=bv?a`<${ma} id=${e} value=${o} onChange=${r} options=${t} invalid=${n} describedBy=${i} disabled=${s} />`:a`<select
    id=${e}
    class="min-h-8.5 w-full px-2.5 py-1 pr-7 border rounded-lg border-control bg-superficie text-tinta transition-colors appearance-none [background-image:linear-gradient(45deg,_transparent_50%,_var(--tenue)_50%),_linear-gradient(-45deg,_transparent_50%,_var(--tenue)_50%)] [background-size:5px_5px] [background-position:right_15px_top_50%,_right_10px_top_50%] [background-repeat:no-repeat] group-[&]/listing-tools:w-auto group-[&]/listing-tools:max-w-56 hover:border-tenue aria-invalid:border-error disabled:bg-hundido placeholder:text-tenue disabled:cursor-not-allowed disabled:opacity-70"
    value=${o}
    onChange=${l=>r(l.currentTarget.value)}
    aria-invalid=${n?"true":void 0}
    aria-describedby=${i}
    disabled=${s}
  >
    ${t.map(l=>a`<option key=${l.value} value=${l.value}>${l.label}</option>`)}
  </select>`}function $v(e,o,r){return{from:r===0?0:e+1,to:Math.min(e+o,r),...e>0?{previous:Math.max(0,e-o)}:{},...e+o<r?{next:e+o}:{}}}function fp(e,o,r){return e<r?e:r===0?0:Math.floor((r-1)/o)*o}function po({offset:e,limit:o,total:r,busy:t=!1,onChange:n}){let{from:i,to:s,previous:l,next:p}=$v(e,o,r),d=Math.max(0,Math.ceil(r/o)-1),c=Math.floor(e/o),m=[...new Set([0,c-1,c,c+1,d])].filter(f=>f>=0&&f<=d);return a`<nav class="flex flex-wrap items-center gap-1" aria-label="Páginas" aria-busy=${t?"true":void 0}>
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
  </nav>`}function Le({label:e,value:o,hint:r,tone:t="neutral",to:n,icon:i,section:s}){let l=a`${i?a`<span class="grid place-items-center self-start w-9 h-9 rounded-lg bg-accion-tenue text-accion shrink-0 group-[:first-child]/attention-task:bg-s1 group-[:first-child]/attention-task:text-marfil group-[&]/tiles-vivas:[grid-row:span_3_/_span_3]" aria-hidden="true"><${we} name=${i} size=${18} /></span>`:null}<span class="pr-4 text-nota text-suave">${e}</span>
    <span class="text-grande font-bold tabular-nums group-[&]/tile-zero:font-medium group-[&]/tile-zero:text-tenue group-[&]/tiles-vivas:leading-7.5 group-[&]/tiles-vivas:font-normal group-[&]/tiles-vivas:tracking-[var(--tracking-tight)] group-[&]/tiles-vivas:text-[1.5rem]">${typeof o=="number"?o.toLocaleString("es-EC"):o}</span>
    ${r?a`<span class="text-nota text-tenue group-[&]/tiles-vivas:[display:-webkit-box] group-[&]/tiles-vivas:overflow-hidden group-[&]/tiles-vivas:[-webkit-box-orient:vertical] group-[&]/tiles-vivas:[-webkit-line-clamp:2]">${r}</span>`:null}`,c=o===0?t==="warn"?"group/tile-zero relative grid content-start gap-0.5 px-4 py-3 text-tinta no-underline [box-shadow:1px_0_0_var(--linea),_0_1px_0_var(--linea)] [&::after]:absolute [&::after]:top-4 [&::after]:right-4 [&::after]:[content:var(--texto-vacio)] group-[&]/tiles-vivas:gap-x-3 group-[&]/tiles-vivas:gap-y-0 [&::after]:w-2 [&::after]:h-2 group-[&]/tiles-vivas:px-3.5 group-[&]/tiles-vivas:py-3 [&::after]:rounded-full group-[&]/tiles-vivas:border group-[&]/tiles-vivas:rounded-xl group-[&]/tiles-vivas:border-linea/70 group-[&]/tiles-vivas:[a&]:hover:border-marca [&::after]:bg-marca [a&]:hover:bg-hundido group-[&]/tiles-vivas:bg-superficie group-[&]/tiles-vivas:[a&]:hover:bg-superficie [a&]:hover:text-tinta [a&]:transition-colors group-[&]/tiles-vivas:shadow-suave group-[&]/tiles-vivas:[grid-template-columns:auto_minmax(0,_1fr)] group-[&]/tiles-vivas:[a&]:transition-colors":t==="danger"?"group/tile-zero relative grid content-start gap-0.5 px-4 py-3 text-tinta no-underline [box-shadow:1px_0_0_var(--linea),_0_1px_0_var(--linea)] [&::after]:absolute [&::after]:top-4 [&::after]:right-4 [&::after]:[content:var(--texto-vacio)] group-[&]/tiles-vivas:gap-x-3 group-[&]/tiles-vivas:gap-y-0 [&::after]:w-2 [&::after]:h-2 group-[&]/tiles-vivas:px-3.5 group-[&]/tiles-vivas:py-3 [&::after]:rounded-full group-[&]/tiles-vivas:border group-[&]/tiles-vivas:rounded-xl group-[&]/tiles-vivas:border-linea/70 group-[&]/tiles-vivas:[a&]:hover:border-marca [&::after]:bg-error [a&]:hover:bg-hundido group-[&]/tiles-vivas:bg-superficie group-[&]/tiles-vivas:[a&]:hover:bg-superficie [a&]:hover:text-tinta [a&]:transition-colors group-[&]/tiles-vivas:shadow-suave group-[&]/tiles-vivas:[grid-template-columns:auto_minmax(0,_1fr)] group-[&]/tiles-vivas:[a&]:transition-colors":"group/tile-zero relative grid content-start gap-0.5 px-4 py-3 text-tinta no-underline [box-shadow:1px_0_0_var(--linea),_0_1px_0_var(--linea)] group-[&]/tiles-vivas:gap-x-3 group-[&]/tiles-vivas:gap-y-0 group-[&]/tiles-vivas:px-3.5 group-[&]/tiles-vivas:py-3 group-[&]/tiles-vivas:border group-[&]/tiles-vivas:rounded-xl group-[&]/tiles-vivas:border-linea/70 group-[&]/tiles-vivas:[a&]:hover:border-marca [a&]:hover:bg-hundido group-[&]/tiles-vivas:bg-superficie group-[&]/tiles-vivas:[a&]:hover:bg-superficie [a&]:hover:text-tinta [a&]:transition-colors group-[&]/tiles-vivas:shadow-suave group-[&]/tiles-vivas:[grid-template-columns:auto_minmax(0,_1fr)] group-[&]/tiles-vivas:[a&]:transition-colors":t==="warn"?"relative grid content-start gap-0.5 px-4 py-3 text-tinta no-underline [box-shadow:1px_0_0_var(--linea),_0_1px_0_var(--linea)] [&::after]:absolute [&::after]:top-4 [&::after]:right-4 [&::after]:[content:var(--texto-vacio)] group-[&]/tiles-vivas:gap-x-3 group-[&]/tiles-vivas:gap-y-0 [&::after]:w-2 [&::after]:h-2 group-[&]/tiles-vivas:px-3.5 group-[&]/tiles-vivas:py-3 [&::after]:rounded-full group-[&]/tiles-vivas:border group-[&]/tiles-vivas:rounded-xl group-[&]/tiles-vivas:border-linea/70 group-[&]/tiles-vivas:[a&]:hover:border-marca [&::after]:bg-marca [a&]:hover:bg-hundido group-[&]/tiles-vivas:bg-superficie group-[&]/tiles-vivas:[a&]:hover:bg-superficie [a&]:hover:text-tinta [a&]:transition-colors group-[&]/tiles-vivas:shadow-suave group-[&]/tiles-vivas:[grid-template-columns:auto_minmax(0,_1fr)] group-[&]/tiles-vivas:[a&]:transition-colors":t==="danger"?"relative grid content-start gap-0.5 px-4 py-3 text-tinta no-underline [box-shadow:1px_0_0_var(--linea),_0_1px_0_var(--linea)] [&::after]:absolute [&::after]:top-4 [&::after]:right-4 [&::after]:[content:var(--texto-vacio)] group-[&]/tiles-vivas:gap-x-3 group-[&]/tiles-vivas:gap-y-0 [&::after]:w-2 [&::after]:h-2 group-[&]/tiles-vivas:px-3.5 group-[&]/tiles-vivas:py-3 [&::after]:rounded-full group-[&]/tiles-vivas:border group-[&]/tiles-vivas:rounded-xl group-[&]/tiles-vivas:border-linea/70 group-[&]/tiles-vivas:[a&]:hover:border-marca [&::after]:bg-error [a&]:hover:bg-hundido group-[&]/tiles-vivas:bg-superficie group-[&]/tiles-vivas:[a&]:hover:bg-superficie [a&]:hover:text-tinta [a&]:transition-colors group-[&]/tiles-vivas:shadow-suave group-[&]/tiles-vivas:[grid-template-columns:auto_minmax(0,_1fr)] group-[&]/tiles-vivas:[a&]:transition-colors":"relative grid content-start gap-0.5 px-4 py-3 text-tinta no-underline [box-shadow:1px_0_0_var(--linea),_0_1px_0_var(--linea)] group-[&]/tiles-vivas:gap-x-3 group-[&]/tiles-vivas:gap-y-0 group-[&]/tiles-vivas:px-3.5 group-[&]/tiles-vivas:py-3 group-[&]/tiles-vivas:border group-[&]/tiles-vivas:rounded-xl group-[&]/tiles-vivas:border-linea/70 group-[&]/tiles-vivas:[a&]:hover:border-marca [a&]:hover:bg-hundido group-[&]/tiles-vivas:bg-superficie group-[&]/tiles-vivas:[a&]:hover:bg-superficie [a&]:hover:text-tinta [a&]:transition-colors group-[&]/tiles-vivas:shadow-suave group-[&]/tiles-vivas:[grid-template-columns:auto_minmax(0,_1fr)] group-[&]/tiles-vivas:[a&]:transition-colors";return n?a`<a class=${c} data-seccion=${s} href=${ze} onClick=${Ye(n)}>${l}</a>`:a`<div class=${c} data-seccion=${s}>${l}</div>`}function gp(e){let o=e.saltadas??[];return o.length?`; ${W(o.length,"línea ilegible","líneas ilegibles")} (${o.join(", ")})`:""}function bp(e){return`; ${e.con_clave_desde?`con clave desde ${e.con_clave_desde}`:"todavía sin clave"}; ${W(e.anclas??0,"ancla diaria","anclas diarias")}`}function vv(e){return/^(\d{4}-\d{2})\.jsonl:/.exec(e??"")?.[1]}function hv(e){return e.ok?a`<${Le}
      label="Cadena de auditoría"
      value="Íntegra"
      tone=${e.saltadas?.length?"warn":"ok"}
      hint=${`${W(e.records,"registro verificado","registros verificados")}${bp(e)}${gp(e)}`}
    />`:a`<${Le}
    label="Cadena de auditoría"
    value="Rota"
    tone="danger"
    hint=${`Se rompe en ${e.brokenAt}${e.motivo?` (${e.motivo})`:""}, después de ${W(e.records,"registro íntegro","registros íntegros")}${bp(e)}${gp(e)}`}
  />`}function $p({result:e,error:o,checking:r,onVerify:t,onExportBroken:n,exporting:i=!1}){let s=a`<${H} label="Verificando la cadena" />`;e?s=hv(e):o&&(s=a`<${A} ...${o} />`);let l=e&&!e.ok?vv(e.brokenAt):void 0;return a`<section class="grid items-start gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template:'text'_'state'_/_1fr] group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[44rem]:[grid-template:'state_text'_/_minmax(11rem,_14rem)_1fr]" aria-labelledby="auditoria-cadena">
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
  </section>`}var fa={user:"",tool:"",result:"",client:"",request_id:"",entrada:"",direccion:"",desde:"",hasta:""},_v=[["usuario","user"],["entrada","entrada"],["direccion","direccion"],["desde","desde"],["hasta","hasta"]],yv=/^\d{4}-\d{2}-\d{2}$/,xv=/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;function Rr(e,o){return o?e?.find(r=>r.nombre===o)?.etiqueta??o:"—"}function _i(e){return[{value:"",label:"Todos"},...(e??[]).map(o=>({value:o.nombre,label:o.etiqueta}))]}function vp(e){let o={...fa,request_id:yi(e.referencia??"")??""};for(let[r,t]of _v)e[r]&&(o[t]=e[r]);return o}function ga(e){return`/auditoria?${new URLSearchParams(Object.entries(e).filter(([,r])=>r))}`}function pt(e){return[e.request_id,e.entrada,e.desde,e.hasta].some(o=>o.trim()!=="")}function yi(e){return e.trim()?xv.exec(e)?.[0].toLowerCase():""}function ba(e){return Object.values(e).some(o=>o!=="")}function hp(e,o,r={}){let t=new URLSearchParams;pt(o)||t.set("month",e);for(let[n,i]of Object.entries(r))t.set(n,i);for(let[n,i]of Object.entries(o)){let s=i.trim();!s||(n==="desde"||n==="hasta")&&!yv.test(s)||t.set(n,s)}return t}function _p(e,o,r){return`/audit/events?${hp(e,o,{limit:String(50),...r?{cursor:String(r)}:{}})}`}function xi(e,o,r="jsonl"){return`/audit/export?${hp(e,o,r==="csv"?{formato:"csv"}:{})}`}function yp(e){let[o,r]=e.split("-").map(Number);if(!o||!r)return;let t=new Date(Date.UTC(o,r-1,1)),n=new Date(Date.UTC(o,r,1));return t.getTimezoneOffset()===0&&n.getTimezoneOffset()===0?void 0:{from:t.toISOString(),to:n.toISOString()}}function Ie({id:e}){return a`<a class="whitespace-nowrap" href=${ze} onClick=${Ye(`/entradas/${e}`)}><code>${e}</code></a>`}var wv="[grid-template-columns:minmax(6.5rem,_max-content)_minmax(0,_1fr)]",kv="[grid-template-columns:minmax(6.5rem,_1fr)_auto]";function ge({items:e,figures:o=!1}){return a`<dl class=${`grid gap-x-5 gap-y-1.5 m-0 ${o?kv:wv} [&_dd]:m-0 [&_dd]:wrap-anywhere [&_dt]:text-suave group-[&]/dashboard-side:text-nota [&_dd:has(>_ol)]:[grid-column:1_/_-1] group-[&]/grid:[&:has(>_dd_>_ol)]:[grid-template-columns:minmax(0,_1fr)_max-content]`}>
    ${e.map((r,t)=>[a`<dt key=${`${t}:label`}>${r.label}</dt>`,a`<dd key=${`${t}:value`}>${r.value}</dd>`])}
  </dl>`}var Ev=new Set(["servidor","desconocido",""]),xp=e=>e==null||e===""?"—":String(e);function wp({record:e,catalog:o,onClose:r}){let t=[{label:"Fecha y hora",value:Er(e.ts)},{label:"Usuario",value:Ev.has(e.user)?xp(e.user):a`<${Q} to=${`/usuarios/${encodeURIComponent(e.user)}`}>${e.user}<//> (${xp(e.role)})`},{label:"Operación",value:a`${Rr(o?.operaciones,e.tool)} <code>${e.tool}</code>`},{label:"Resultado",value:e.result==="ok"?a`<${J} tone="ok">Correcto<//>`:a`<${J} tone="danger">Error<//> ${e.code?a`<code>${e.code}</code>`:null}`},{label:"Canal",value:Rr(o?.canales,e.client)},{label:"Dirección de origen",value:e.address?a`<code>${e.address}</code>`:"sin dirección (consola, servidor o registro anterior)"},{label:"Entradas",value:e.ids.length?a`<span class="flex flex-wrap gap-x-2 gap-y-1">${e.ids.map(n=>a`<${Ie} key=${n} id=${n} />`)}</span>`:"—"},{label:"Commit del vault",value:e.commit?a`<code>${e.commit}</code>`:"—"},{label:"Versión que servía",value:e.served?a`<code>${e.served}</code>`:"—"},{label:"Referencia",value:e.request_id?a`<code>${e.request_id}</code>`:"—"},...e.confirmada?[{label:"Sesión",value:"confirmada con el segundo factor"}]:[],...e.veredicto?[{label:"Veredicto",value:e.veredicto}]:[],...e.counts?[{label:"Cantidades",value:Object.entries(e.counts).map(([n,i])=>`${n}: ${i}`).join(", ")}]:[],...e.cambios?[{label:"Cambios",value:a`<ul>
              ${e.cambios.map(n=>a`<li key=${n.clave}><code>${n.clave}</code>: ${JSON.stringify(n.antes)} → ${JSON.stringify(n.despues)}</li>`)}
            </ul>`}]:[],{label:"Huella",value:a`<code>${e.hash}</code> ${e.v===2?"(con clave)":"(SHA-256, sin clave)"}`},{label:"Huella anterior",value:a`<code>${e.prev}</code>`}];return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="auditoria-detalle">
    <${P} level=${3} id="auditoria-detalle">Registro del ${Er(e.ts)}<//>
    <${ge} items=${t} />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} variant="secondary" onClick=${r}>Cerrar<//></div>
  </section>`}function Sv(e,o){return(r,t)=>{let[n,i]=[e(r),e(t)],s=typeof n=="string"?n.localeCompare(String(i),"es",{numeric:!0}):n-Number(i);return o?-s:s}}function kp(e){return[e.nowrap?"whitespace-nowrap":"",e.numeric?"[&&]:group-[&]/table:tabular-nums [&&]:group-[&]/table:text-end @max-[34rem]:group-[&]/table-fichas:text-start":""].filter(Boolean).join(" ")||void 0}function Ep({caption:e,columns:o,rows:r,rowKey:t,empty:n,order:i={key:""},onOrder:s}){if(!r.length)return a`<${Ae} title=${n} />`;let l=c=>!!(c.sort&&s),p=c=>l(c)?a`<button type="button" class="inline-flex items-center gap-1 -mx-1 px-1 py-0.5 border-0 [border-radius:0.25rem] bg-transparent font-semibold text-inherit hover:text-tinta in-[th[aria-sort=ascending]]:text-tinta in-[th[aria-sort=descending]]:text-tinta [&_svg]:transition-[transform,_opacity] [&_svg]:opacity-0 [&:hover_svg]:opacity-50 in-[th[aria-sort=ascending]]:[&_svg]:[rotate:180deg] in-[th[aria-sort=ascending]]:[&_svg]:opacity-100 in-[th[aria-sort=descending]]:[&_svg]:opacity-100" onClick=${()=>s?.({key:c.key,down:i.key===c.key&&!i.down})}>${c.label}<${we} name="abajo" size=${12} /></button>`:c.label,d=c=>l(c)?i.key===c.key?i.down?"descending":"ascending":"none":void 0;return a`<div class="relative overflow-x-auto border rounded-xl border-linea/70 [background:linear-gradient(to_right,_var(--superficie)_30%,_transparent)_left_/_2.5rem_100%_no-repeat_local,_linear-gradient(to_left,_var(--superficie)_30%,_transparent)_right_/_2.5rem_100%_no-repeat_local,_radial-gradient(farthest-side_at_0_50%,_var(--tinta),_transparent)_left_/_0.7rem_100%_no-repeat_scroll,_radial-gradient(farthest-side_at_100%_50%,_var(--tinta),_transparent)_right_/_0.7rem_100%_no-repeat_scroll,_var(--superficie)] shadow-suave group-[&]/listing:border-0 group-[&]/listing:border-t group-[&]/listing:rounded-none group-[&]/listing:border-linea supports-[color:color-mix(in_lab,_red,_red)]:[background:linear-gradient(to_right,_var(--superficie)_30%,_transparent)_left_/_2.5rem_100%_no-repeat_local,_linear-gradient(to_left,_var(--superficie)_30%,_transparent)_right_/_2.5rem_100%_no-repeat_local,_radial-gradient(farthest-side_at_0_50%,_color-mix(in_srgb,_var(--tinta)_20%,_transparent),_transparent)_left_/_0.7rem_100%_no-repeat_scroll,_radial-gradient(farthest-side_at_100%_50%,_color-mix(in_srgb,_var(--tinta)_20%,_transparent),_transparent)_right_/_0.7rem_100%_no-repeat_scroll,_var(--superficie)] group-[&]/listing:shadow-none group-[[aria-busy=true]]/results:[cursor:progress] group-[[aria-busy=true]]/results:opacity-60" role="region" aria-label=${e} tabindex="0">
    <table class="group/table-fichas group/table w-full border-collapse @max-[34rem]:[&_thead]:hidden @max-[34rem]:block @max-[34rem]:[&_tbody]:block @max-[34rem]:[&_tr]:grid @max-[34rem]:[&_tr]:gap-1 @max-[34rem]:[&_td]:flex @max-[34rem]:[&_td]:items-baseline @max-[34rem]:[&_td]:gap-2 @max-[34rem]:[&_td:not(:first-child)::before]:[content:attr(data-rotulo)] @max-[34rem]:[&_td]:h-auto @max-[34rem]:[&_td:not(:first-child)::before]:w-28 [&_td]:h-11 @max-[34rem]:[&_tr]:px-3 @max-[34rem]:[&_tr]:py-2.5 @max-[34rem]:[&_td]:p-0 [&_th]:px-2.5 [&_th]:first:pl-3.5 [&_th]:last:pr-3.5 [&_td]:px-2.5 [&_td]:first:pl-3.5 [&_td]:last:pr-3.5 [&_th]:py-2 [&_td]:py-1.5 @max-[34rem]:[&_tr]:border-b @max-[34rem]:[&_tr]:border-linea @max-[34rem]:[&_tr]:last:border-0 @max-[34rem]:[&_td]:border-0 [&_th]:border-b [&_th]:border-linea [&_td]:border-b [&_td]:border-linea [&_tbody_tr:last-child_td]:border-b-0 [&_th]:bg-hundido [&_tbody_tr]:hover:bg-accion-tenue/55 @max-[34rem]:[&_td]:whitespace-normal @max-[34rem]:[&_td:not(:first-child)::before]:text-nota @max-[34rem]:[&_td:not(:first-child)::before]:text-tenue [&_th]:text-left [&_td]:text-left [&_th]:text-nota [&_th]:font-semibold [&_th]:whitespace-nowrap [&_th]:text-suave @max-[34rem]:[&_td:not(:first-child)::before]:shrink-0 [&_th]:align-middle [&_td]:align-middle [&_tbody_tr]:transition-colors">
      <caption class="sr-only">${e}</caption>
      <thead>
        <tr>
          ${o.map(c=>a`<th key=${c.key} scope="col" class=${kp(c)} aria-sort=${d(c)}>${p(c)}</th>`)}
        </tr>
      </thead>
      <tbody>
        ${r.map(c=>a`<tr key=${t(c)}>
            ${o.map(m=>a`<td key=${m.key} class=${kp(m)} data-rotulo=${m.label}>${m.render(c)}</td>`)}
          </tr>`)}
      </tbody>
    </table>
  </div>`}function Cv({rows:e,pageSize:o,start:r,...t}){let[n,i]=v(r??{key:""}),[s,l]=v(0);K(()=>l(0),[e.length,n.key,n.down]);let p=t.columns.find(f=>f.key===n.key)?.sort,d=p?[...e].sort(Sv(p,!!n.down)):e,c=s<e.length?s:0,m=o?d.slice(c,c+o):d;return a`<${Ep} ...${t} rows=${m} order=${n} onOrder=${i} />
    ${o&&e.length>o?a`<div class="px-4 py-2 border-t border-linea text-nota text-suave"><${po} offset=${c} limit=${o} total=${e.length} onChange=${l} /></div>`:null}`}function ce(e){return e.pageSize||e.columns.some(o=>o.sort)?a`<${Cv} ...${e} />`:Ep(e)}function Tv(e,o){return[{key:"ts",label:"Fecha y hora",nowrap:!0,render:r=>Er(r.ts)},{key:"user",label:"Usuario",nowrap:!0,render:r=>r.user},{key:"tool",label:"Operación",render:r=>a`<span title=${r.tool}>${Rr(e?.operaciones,r.tool)}</span>`},{key:"ids",label:"Entradas",render:r=>r.ids.length?a`<span class="flex flex-wrap gap-x-2 gap-y-1">${r.ids.map(t=>a`<${Ie} key=${t} id=${t} />`)}</span>`:"—"},{key:"result",label:"Resultado",nowrap:!0,render:r=>r.result==="ok"?a`<${J} tone="ok">Correcto<//>`:a`<${J} tone="danger">Error<//> ${r.code?a`<code>${r.code}</code>`:null}`},{key:"address",label:"Dirección",nowrap:!0,render:r=>r.address?a`<code>${r.address}</code>`:"—"},{key:"client",label:"Canal",nowrap:!0,render:r=>Rr(e?.canales,r.client)},{key:"request",label:"Referencia",render:r=>r.request_id?a`<code class="inline-block min-w-36 wrap-anywhere">${r.request_id}</code>`:"—"},{key:"open",label:"Registro",nowrap:!0,render:r=>a`<${_} variant="secondary" onClick=${()=>o(r)}>Ver<span class="sr-only"> el registro de ${Er(r.ts)}</span><//>`}]}function Sp({records:e,catalog:o,onOpen:r}){return a`<${ce}
    caption="Registros de auditoría"
    columns=${Tv(o,r)}
    rows=${e}
    rowKey=${t=>t.hash}
    empty="No hay registros con esos filtros."
  />`}function ae(e){let[o,r]=v(!1);return{busy:o,run:async(...n)=>{r(!0);try{return await e(...n)}catch(i){let{title:s,detail:l,requestId:p}=Re(i);G({kind:"error",title:s,detail:l,reference:p});return}finally{r(!1)}}}}var Rv={"/":["Empiece por «Requiere su atención»: cada fila dice qué espera y su botón lleva a la página donde se resuelve.","«Todo en orden» junta las comprobaciones que están en cero: ahí no hay nada que hacer.","Si editó notas en el servidor con Obsidian, «Sincronizar» las confirma sin esperar el período de calma.","El estado se renueva solo cada minuto; «Actualizar» lo pide de nuevo junto con el informe de salud.","Al pie, una línea dice desde cuándo corre el servidor y con qué código; su vault y su mantenimiento están en Sistema → Servidor."],"/proyectos":["Use las pestañas para ver todos los proyectos, los que tienen entradas por verificar o los que están al día.","Abra un proyecto para ver sus módulos, sus repositorios, su base de datos, sus grafos y sus contratos.","«Nuevo proyecto» registra un sistema que todavía no está en la base, con su código y sus repositorios."],"/documentos":["Filtre por proyecto y módulo, o busque por el título del documento.","Abra un documento para leer su resumen, ver sus versiones y descargar el archivo.","«Registrar documento» sube un archivo nuevo; una versión nueva se sube desde la página del documento."],"/entradas":["Escriba en el buscador para ordenar por relevancia, o filtre por proyecto, tipo y estado; «Más filtros» tiene el módulo, la familia, la verificación, la etiqueta, la fecha y el orden.","Abra una entrada para leerla, editar sus campos o sus secciones, o proponer un cambio sensible.","«Nueva entrada» registra un fix, una funcionalidad, una decisión o un conocimiento; «Eliminadas» muestra la papelera."],"/propuestas":["Abra una propuesta para ver qué cambia en la entrada: lo que se quita y lo que se agrega.","«Aprobar» aplica el cambio sobre la versión actual de la entrada; «Rechazar» lo descarta con un comentario.","Nadie decide su propia propuesta: la revisa otra persona con rol de revisor o de administrador."],"/verificacion":["En «Conocimiento», abra cada entrada y compárela con el código, el commit o el documento; el veredicto se da en su página, con una nota de lo que comprobó.","En «Catálogo», abra la muestra de cada grupo y, si está bien, acepte el grupo entero.","En «Para revisar de nuevo», confirme que lo verificado hace 180 días sigue vigente, o devuélvalo a su autor.","Quien escribió una entrada o la editó por última vez no la verifica: puede devolverla, y la verifica otro revisor."],"/usuarios":["El lector consulta; el contribuidor registra y propone; el revisor verifica y aprueba; el administrador gestiona todo.","Abra un usuario para cambiar su rol o sus proyectos, renovar su token o revocarlo.","«Nuevo usuario» entrega un enlace para que la persona elija su contraseña; lo que se entrega se muestra una sola vez."],"/auditoria":["Arriba está la integridad del registro: si la cadena está rota, dice dónde y permite exportar el tramo afectado.","Elija el mes y filtre por fechas, usuario, operación, canal, entrada o dirección de origen; «Ver» abre un registro completo.","«Referencia» busca en todos los meses el código que muestra un aviso de error; «Exportar» baja lo filtrado en JSONL o en CSV."],"/salud":["Arriba, el resumen del informe y la fecha en que se hizo; debajo, solo las comprobaciones que encontraron algo, y al final, en «Todo en orden», las que están en cero.","Cada hallazgo trae su acción ahí mismo: corregir una nota, conservar un ID, registrar un adjunto, relacionar dos entradas que se parecen o liberar el vault.","«Revisar de nuevo» rehace el informe al momento; si no, se rehace solo cuando cambia el vault."],"/grafos":["En «Grafos», cada repositorio activo muestra su grafo de código, con la rama, el commit y los días que tiene.","«Constructor» dice si el proceso que arma los grafos está encendido, su último informe y sus trabajos.","En «Credenciales» se cargan las credenciales de GitLab; un repositorio nuevo se agrega desde su proyecto, con «Configurar paso a paso»."],"/indicadores":["Arriba, cómo está la base hoy: las colas y su espera, lo verificado, lo leído y quién tiene el kit al día.","Debajo, semana por semana: quién escribe y quién lee, los veredictos y su ritmo, y lo que reportan quienes consultan.","Filtre por proyecto o por fechas; el administrador arma desde aquí el «Informe del mes»."],"/servidor":["«Estado» dice cómo corre el servidor y permite reiniciarlo, confirmar ya las ediciones del vault («Sincronizar»), volver a leerlo («Recargar») y cambiar los secretos con que arranca.","«Configuración» cambia las claves del servidor; las que se aplican al reiniciar lo dicen al guardarlas.","«Respaldo» programa la copia diaria, la hace al momento y prueba que se pueda restaurar."]};function Fe(e){return Rv[e]}var Av=[{value:"",label:"Todos"},{value:"ok",label:"Correctos"},{value:"error",label:"Con error"}],Lv="Pegue la referencia como aparece en la tabla o en el aviso del error: 36 caracteres con guiones.",Pv="«Desde» es posterior a «Hasta».";function Tp({params:e}){let o=I("/audit/months"),r=I("/audit/verify"),t=I("/audit/operations"),[n,i]=v(""),[s,l]=v(()=>vp(e)),[p,d]=v(s),[c,m]=v(""),[f,u]=v(""),[$,g]=v(0),[b,w]=v(null),h=n||o.data?.[0]||"",y=I(h?_p(h,p,$):null),C=ae(async q=>{let T=await M.download(xi(h,p,q));cr(T.blob,dt(T.disposition))}),S=ae(async q=>{let T=await M.download(xi(q,fa));cr(T.blob,dt(T.disposition))}),k=q=>{let T=yi(q.request_id),V=q.desde!==""&&q.hasta!==""&&q.desde>q.hasta;if(m(T===void 0?Lv:""),u(V?Pv:""),T===void 0||V)return l(q),!1;let R={...q,request_id:T,entrada:q.entrada.trim().toUpperCase(),direccion:q.direccion.trim()};return l(R),d(R),g(0),w(null),!0},F=q=>{q.preventDefault(),k(s)&&y.reload()},O=o.loading?a`<${H} label="Cargando los meses" />`:null;if(o.data&&!o.data.length)O=a`<${Ae} title="Todavía no hay registros de auditoría." />`;else if(o.data){let q=pt(p),T=q?void 0:yp(h),V=y.data?.meses??[],R=y.data?.total??0,x=ba(p)?W(R,"registro","registros"):"el mes";O=a`<form class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="search" aria-label="Filtrar los registros" onSubmit=${F}>
        <${E} id="auditoria-mes" label="Mes" hint=${pt(s)?"Con referencia, entrada o fechas se busca en todos los meses.":void 0}>
          <${z}
            id="auditoria-mes"
            value=${h}
            onChange=${D=>{i(D),g(0),w(null)}}
            options=${o.data.map(D=>({value:D,label:ai(D)}))}
            disabled=${pt(s)}
          />
        <//>
        <${E} id="auditoria-desde" label="Desde">
          <${N} id="auditoria-desde" type="date" value=${s.desde} onInput=${D=>k({...s,desde:D})} />
        <//>
        <${E} id="auditoria-hasta" label="Hasta" error=${f}>
          <${N}
            id="auditoria-hasta"
            type="date"
            value=${s.hasta}
            onInput=${D=>k({...s,hasta:D})}
            invalid=${f!==""}
            describedBy=${f?"auditoria-hasta-error":void 0}
          />
        <//>
        <${E} id="auditoria-operacion" label="Operación">
          <${z}
            id="auditoria-operacion"
            value=${s.tool}
            onChange=${D=>k({...s,tool:D})}
            options=${_i(t.data?.operaciones)}
          />
        <//>
        <${E} id="auditoria-canal" label="Canal">
          <${z}
            id="auditoria-canal"
            value=${s.client}
            onChange=${D=>k({...s,client:D})}
            options=${_i(t.data?.canales)}
          />
        <//>
        <${E} id="auditoria-resultado" label="Resultado">
          <${z} id="auditoria-resultado" value=${s.result} onChange=${D=>k({...s,result:D})} options=${Av} />
        <//>
        <${E} id="auditoria-usuario" label="Usuario">
          <${N}
            id="auditoria-usuario"
            value=${s.user}
            onInput=${D=>l({...s,user:D.toLowerCase()})}
            placeholder="jperez"
            maxLength=${40}
            describedBy="auditoria-nota"
            autocomplete="off"
          />
        <//>
        <${E} id="auditoria-entrada" label="Entrada" hint="Su ID, o USR- y el usuario.">
          <${N}
            id="auditoria-entrada"
            value=${s.entrada}
            onInput=${D=>l({...s,entrada:D})}
            placeholder="FIX-MV3-20261124-ABCD"
            maxLength=${80}
            describedBy="auditoria-entrada-hint auditoria-nota"
            autocomplete="off"
          />
        <//>
        <${E} id="auditoria-direccion" label="Dirección de origen">
          <${N}
            id="auditoria-direccion"
            value=${s.direccion}
            onInput=${D=>l({...s,direccion:D})}
            placeholder="10.0.0.25"
            maxLength=${45}
            describedBy="auditoria-nota"
            autocomplete="off"
          />
        <//>
        <${E} id="auditoria-referencia" label="Referencia" hint="Se busca en todos los meses." error=${c} wide>
          <${N}
            id="auditoria-referencia"
            value=${s.request_id}
            onInput=${D=>l({...s,request_id:D})}
            maxLength=${120}
            invalid=${c!==""}
            describedBy=${c?"auditoria-referencia-hint auditoria-referencia-error":"auditoria-referencia-hint"}
            autocomplete="off"
          />
        <//>
        <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${_} type="submit">Filtrar<//>
          <${_} variant="secondary" disabled=${!ba(p)&&!ba(s)} onClick=${()=>k(fa)}>Quitar los filtros<//>
        </div>
      </form>
      <p id="auditoria-nota" class="text-suave text-nota group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
        El usuario, la entrada, la dirección y la referencia se buscan por su valor exacto, como aparecen en el registro. La dirección se guarda en cada pedido
        desde el panel, la API y el MCP; los registros anteriores la tienen solo en los ingresos y los tokens rechazados.
        ${T?` Este mes va del ${Y(T.from)} al ${Y(T.to)}, hora local: la auditoría cuenta los meses en UTC.`:""}
        ${q&&V.length?` Se encontraron registros en ${V.map(ai).join(", ")}.`:""}
      </p>
      ${y.error?a`<${A} ...${y.error} onRetry=${y.reload} />`:null}
      ${y.data&&R>0?a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
              <${_} variant="secondary" busy=${C.busy} onClick=${()=>C.run("jsonl")}>Exportar ${x} (JSONL)<//>
              <${_} variant="secondary" busy=${C.busy} onClick=${()=>C.run("csv")}>Exportar ${x} (CSV)<//>
            </div>`:null}
      ${b?a`<${wp} record=${b} catalog=${t.data??void 0} onClose=${()=>w(null)} />`:null}
      ${y.data?a`<${Sp} records=${y.data.registros} catalog=${t.data??void 0} onOpen=${w} />
              ${R>50?a`<${po} offset=${$} limit=${50} total=${R} busy=${y.loading} onChange=${g} />`:null}`:y.loading?a`<${H} label="Cargando los registros" />`:null}`}return a`<${X}
    help=${Fe("/auditoria")} title="Auditoría">
    <${$p}
      result=${r.data}
      error=${r.error}
      checking=${r.loading}
      onVerify=${r.reload}
      onExportBroken=${S.run}
      exporting=${S.busy}
    />
    <section class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="auditoria-registros">
      <${P} level=${2} id="auditoria-registros">Registros<//>
      ${o.error?a`<${A} ...${o.error} onRetry=${o.reload} />`:null}
      ${t.error?a`<${A} ...${t.error} onRetry=${t.reload} />`:null}
      ${O}
    </section>
  <//>`}var Rp=["[--orden:0]","[--orden:1]","[--orden:2]","[--orden:3]","[--orden:4]","[--orden:5]","[--orden:6]","[--orden:7]","[--orden:8]","[--orden:9]","[--orden:10]","[--orden:11]","[--orden:12]","[--orden:13]","[--orden:14]","[--orden:15]"],Dv=["h-[0%]","h-[1%]","h-[2%]","h-[3%]","h-[4%]","h-[5%]","h-[6%]","h-[7%]","h-[8%]","h-[9%]","h-[10%]","h-[11%]","h-[12%]","h-[13%]","h-[14%]","h-[15%]","h-[16%]","h-[17%]","h-[18%]","h-[19%]","h-[20%]","h-[21%]","h-[22%]","h-[23%]","h-[24%]","h-[25%]","h-[26%]","h-[27%]","h-[28%]","h-[29%]","h-[30%]","h-[31%]","h-[32%]","h-[33%]","h-[34%]","h-[35%]","h-[36%]","h-[37%]","h-[38%]","h-[39%]","h-[40%]","h-[41%]","h-[42%]","h-[43%]","h-[44%]","h-[45%]","h-[46%]","h-[47%]","h-[48%]","h-[49%]","h-[50%]","h-[51%]","h-[52%]","h-[53%]","h-[54%]","h-[55%]","h-[56%]","h-[57%]","h-[58%]","h-[59%]","h-[60%]","h-[61%]","h-[62%]","h-[63%]","h-[64%]","h-[65%]","h-[66%]","h-[67%]","h-[68%]","h-[69%]","h-[70%]","h-[71%]","h-[72%]","h-[73%]","h-[74%]","h-[75%]","h-[76%]","h-[77%]","h-[78%]","h-[79%]","h-[80%]","h-[81%]","h-[82%]","h-[83%]","h-[84%]","h-[85%]","h-[86%]","h-[87%]","h-[88%]","h-[89%]","h-[90%]","h-[91%]","h-[92%]","h-[93%]","h-[94%]","h-[95%]","h-[96%]","h-[97%]","h-[98%]","h-[99%]","h-[100%]"];function $a(e){return Rp[Math.min(Math.max(0,e),Rp.length-1)]??"[--orden:0]"}function Ap(e){return Dv[Math.min(Math.max(0,Math.round(e)),100)]??"h-[0%]"}function va({label:e,series:o,rows:r}){let t=Math.max(1,...r.flatMap(i=>i.values)),n=r.map(i=>`${i.label}, ${i.values.map((s,l)=>`${s} ${o[l]?.name.toLowerCase()}`).join(" y ")}`).join("; ");return a`<div class="grid items-end gap-2 h-36 pt-4 [grid-auto-columns:minmax(0,_1fr)] [grid-auto-flow:column]" role="img" aria-label=${`${e}: ${n}`}>
      ${r.map((i,s)=>a`<div key=${i.key} class=${`grid gap-1.5 h-full text-center [grid-template-rows:1fr_auto] ${$a(s)}`}>
          <div class="flex items-end justify-center gap-1 border-b border-linea">
            ${i.values.map((l,p)=>a`<span key=${p} class=${`relative w-full max-w-4.5 [border-top-left-radius:var(--radius-xs)] [border-top-right-radius:var(--radius-xs)] [transform-origin:bottom] animate-[crece_0.6s_calc(var(--orden)_*_45ms)_var(--ease-suave)_both] [&_b]:absolute [&_b]:[inset-inline:0px] [&_b]:-top-4 [&_b]:font-semibold [&_b]:text-[0.6875rem] [&_b]:text-suave ${Ap(Math.max(3,l/t*100))} ${o[p]?.color??"bg-tenue"}`}><b>${l}</b></span>`)}
          </div>
          <span class="text-[0.6875rem] text-tenue">${i.label}</span>
        </div>`)}
    </div>
    <p class="flex flex-wrap gap-4 text-nota text-suave [&_span]:inline-flex [&_span]:items-center [&_span]:gap-1.5 [&_i]:w-2.5 [&_i]:h-2.5 [&_i]:rounded-full">${o.map(i=>a`<span key=${i.name}><i class=${i.color}></i>${i.name}</span>`)}</p>`}function ha({part:e,total:o,label:r,detail:t,color:n="var(--accion)",size:i=96}){let s=o?Math.round(e/o*100):0;return a`<div class="flex items-center gap-3.5 [&_p]:mt-0.5 [&_p]:text-nota [&_svg]:shrink-0">
    <svg width=${i} height=${i} viewBox="0 0 100 100" role="img" aria-label=${`${r}: ${s} %`}>
      <circle cx="50" cy="50" r="41" fill="none" stroke="var(--accion-tenue)" stroke-width="8" />
      <circle class="animate-[dibuja_1s_0.1s_var(--ease-suave)_both]" cx="50" cy="50" r="41" fill="none" stroke=${n} stroke-width="8" stroke-linecap="round" pathLength="100" stroke-dasharray=${`${s} 100`} transform="rotate(-90 50 50)" />
      <text x="50" y="57.5" text-anchor="middle" font-size="21" font-weight="500" fill="var(--tinta)">${s}%</text>
    </svg>
    <div><b>${r}</b>${t?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${t}</p>`:null}</div>
  </div>`}function Lp({report:e,toServer:o}){let r=Kl(e.codigo);return a`<p class="text-nota text-suave">
    Servidor en marcha desde el ${Y(e.iniciado)}${r==="—"?"":`, con ${r}`}.
    ${o?a`<${Q} to="/servidor">Ver el servidor<//>`:null}
  </p>`}var Iv=14,Bv=864e5,Ov={activo:{tone:"ok",label:"Activo"},"por-vencer":{tone:"warn",label:"Vence pronto"},vencido:{tone:"danger",label:"Vencido"},revocado:{tone:"neutral",label:"Revocado"}};function qv(e,o){if(!e.active)return"revocado";let r=Date.parse(e.expires)-o;return r<=0?"vencido":r<=Iv*Bv?"por-vencer":"activo"}function Yo({user:e,now:o=Date.now()}){let{tone:r,label:t}=Ov[qv(e,o)];return a`<${J} tone=${r} dot>${t}<//>`}function Pp({tokens:e}){return a`<ul class="grid gap-1 p-0 list-none">
    ${e.map(o=>a`<li key=${o.user}>
        <${Q} to=${`/usuarios/${o.user}`}>${o.user}<//> · ${o.name} · vence el ${Y(o.expires)} <${Yo} user=${{active:!0,expires:o.expires}} />
      </li>`)}
  </ul>`}function Dp({files:e}){return a`<ul class="grid gap-1 p-0 list-none">
    ${e.map(o=>a`<li key=${o}><code class="wrap-anywhere">${o}</code></li>`)}
  </ul>`}function Nv(e){let o=`${e.count} `;return e.text.startsWith(o)?{count:String(e.count),rest:e.text.slice(o.length)}:{rest:e.text}}var Ip={vault:["salud","salud"],conocimiento:["verificacion","verificacion"],revision:["reloj","verificacion"],catalogo:["caja","proyectos"],propuestas:["propuestas","propuestas"],fuera_de_rama:["grafos","grafos"],sin_evidencia:["ojo","salud"],sin_verificar:["reloj","verificacion"],estancados:["reloj","documentos"],documentos:["documentos","documentos"],parecidas:["gemelas","entradas"],tokens:["llave","usuarios"],archivos:["servidor","servidor"],kit:["usuarios","usuarios"],grafos:["grafos","grafos"]};function Mv(e){let{count:o,rest:r}=Nv(e);return o?a`<span class="flex-none text-destacado font-bold tabular-nums text-end [min-width:2ch] group-[:first-child]/attention-task:text-grande">${o}</span> <span>${r}</span>`:r}function Bp({tasks:e,tokens:o,files:r,syncing:t,onSync:n}){return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="inicio-atencion">
    <${P} level=${2} id="inicio-atencion">Requiere su atención<//>
    ${e.length?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${W(e.length,"tarea espera","tareas esperan")}: empiece por la de arriba.</p>
            <ol class="grid p-0 list-none">
              ${e.map((i,s)=>a`<li key=${i.key} class=${`group/attention-task py-1.5 border-t border-linea animate-[llega_0.35s_calc(var(--orden,_0)_*_40ms)_var(--ease-suave)_both] first:mb-1 first:px-3 first:py-3 [&:not(:first-child)]:px-3 first:border-0 first:rounded-lg [&:nth-child(2)]:border-0 first:[background:linear-gradient(100deg,_var(--accion-tenue),_var(--superficie)_60%,_var(--compa))] ${$a(s)}`} data-seccion=${Ip[i.key]?.[1]??"salud"}>
                  <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                    <span class="grid place-items-center self-start w-9 h-9 rounded-lg bg-accion-tenue text-accion shrink-0 group-[:first-child]/attention-task:bg-s1 group-[:first-child]/attention-task:text-marfil group-[&]/tiles-vivas:[grid-row:span_3_/_span_3]" aria-hidden="true"><${we} name=${Ip[i.key]?.[0]??"salud"} size=${17} /></span>
                    <span class="flex [flex:1_1_14rem] items-baseline gap-3 min-w-0 group-[:first-child]/attention-task:font-semibold">${Mv(i)}</span>
                    ${i.to?a`<${Q} to=${i.to} variant=${s?"secondary":"primary"}>${i.action}<//>`:n?a`<${_} variant="secondary" busy=${t} onClick=${n}>${i.action}<//>`:null}
                  </div>
                  ${i.key==="tokens"&&o.length?a`<details class="mt-1.5 text-nota [&>summary]:w-fit [&>summary]:text-accion"><summary>Ver cuáles</summary><${Pp} tokens=${o} /></details>`:null}
                  ${i.key==="archivos"&&r.length?a`<details class="mt-1.5 text-nota [&>summary]:w-fit [&>summary]:text-accion"><summary>Ver cuáles</summary><${Dp} files=${r} /></details>`:null}
                </li>`)}
            </ol>`:a`<p class="px-3 py-2 rounded-lg bg-ok-tenue font-medium text-ok">Nada espera a una persona.</p>`}
  </section>`}function _a({checks:e,id:o="inicio-en-orden",lead:r="Estas comprobaciones no necesitan nada."}){return e.length?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby=${o}>
    <${P} level=${2} id=${o}>Todo en orden<//>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${r}</p>
    <ul class="grid gap-1 p-0 list-none [grid-template-columns:repeat(auto-fill,_minmax(min(14rem,_100%),_1fr))] group-[&]/dashboard-side:grid-cols-1 group-[&]/dashboard-side:text-nota">
      ${e.map(t=>a`<li key=${t.key} class="relative pl-5 text-suave [&::before]:absolute [&::before]:left-0.5 [&::before]:[content:var(--texto-visto)] [&::before]:font-bold [&::before]:text-ok">${t.text}</li>`)}
    </ul>
  </section>`:null}var Op={fallido:{label:"Falló",tone:"danger"},sin_enviar:{label:"Sin enviar",tone:"warn"},construyendo:{label:"Construyendo",tone:"info"},en_cola:{label:"En cola",tone:"info"},construido:{label:"Al día",tone:"ok"}};function Vp(e){return Object.hasOwn(Op,e)?Op[e]:{label:e,tone:"neutral"}}function Ar(e,o){let r=e?.grafos.some(n=>n.estado==="en_cola"||n.estado==="construyendo")??!1,t=o?.en_curso?.some(n=>n.fase==="construir")??!1;return r||t||(o?.cola.length??0)>0}var qp={encendido:{label:"Encendido",tone:"ok"},reiniciando:{label:"Reiniciándose",tone:"warn"},fallo:{label:"No arrancó",tone:"danger"},detenido:{label:"Detenido",tone:"neutral"}};function Hp(e){return Object.hasOwn(qp,e)?qp[e]:{label:e,tone:"neutral"}}function Gp(e){return e?.estado==="encendido"||e?.estado==="reiniciando"}var jv=6e4;function yo(e,o=Date.now()){if(!e)return"nunca";let r=Math.floor((o-Date.parse(e))/jv);if(r<1)return"hace un momento";if(r<60)return`hace ${r} min`;let t=Math.floor(r/60);if(t<24)return`hace ${t} h`;let n=Math.floor(t/24);return`hace ${n} ${n===1?"día":"días"}`}function wa(e){let o=Math.round(e/1e3);if(o<60)return`${o} s`;let r=Math.round(o/60);if(r<60)return`${r} min`;let t=Math.floor(r/60),n=r%60;return n?`${t} h ${n} min`:`${t} h`}function Ea(e,o=Date.now(),r){if(e.fase==="revisar")return"revisando GitLab";let t=Math.max(0,o-Date.parse(e.desde)),n=e.estimado_ms??r,i=[];return n!==void 0&&i.push(`la última vez tardó ${wa(n)}`),e.carril==="pesado"&&i.push("pesado"),`construyendo${e.de_cero?" de cero":""} desde hace ${wa(t)}${i.length?` (${i.join(", ")})`:""}`}var Np={pedido:"pedido del panel",cambio:"cambió en GitLab",revision:"le toca revisar",programada:"reconstrucción de cero programada"};function Kp(e){return Object.hasOwn(Np,e)?Np[e]:e}function Qp(e){let o=Math.min(e.pesados??e.paralelo,e.paralelo),r=e.ventana&&e.ventana.desde!==e.ventana.hasta?`, las pesadas solo de ${e.ventana.desde} a ${e.ventana.hasta}`:"";return`revisa cada repositorio cada ${e.intervaloMinutos} min; ${e.paralelo} a la vez, ${o} ${o===1?"pesado":"pesados"} (más de ${e.umbralPesadoMinutos??10} min); de cero cada ${e.reconstruirCadaDias} días desde las ${e.horaReconstruccion} h${r}`}function ki(e){if(e===void 0)return"—";let o=["B","KB","MB","GB","TB"],r=e,t=0;for(;r>=1024&&t<o.length-1;)r/=1024,t+=1;return`${new Intl.NumberFormat("es",{maximumFractionDigits:t?1:0}).format(r)} ${o[t]}`}function Wp(e,o=Date.now()){return e?e.estado==="ok"?{label:"Funciona",tone:"ok",detail:`GitLab respondió ${yo(e.en,o)}.`}:{label:"Falla",tone:"danger",detail:`Ningún repositorio respondió ${yo(e.en,o)}: revise la credencial o la red.`}:{label:"Sin datos",tone:"neutral",detail:"El constructor todavía no preguntó a GitLab."}}function Yp(e,o){return new Set(e.filter(r=>r.proyecto===o&&r.repo!=="_contratos"&&r.grafo).map(r=>r.repo)).size>=2}function Xp(e,o,r=Date.now()){let{resumen:t}=e,n=[{key:"grafos",label:"Grafos de código",value:String(t.grafos),detail:t.mas_viejo?`el más viejo, enviado ${yo(t.mas_viejo.enviado_en,r)}`:"ninguno todavía",to:"/grafos",tone:"neutral"}];return t.sin_enviar&&n.push({key:"sin_enviar",label:"Grafos sin enviar",value:String(t.sin_enviar),detail:"su constructor no los envía",to:"/salud",tone:"warn"}),t.fallidos&&n.push({key:"fallidos",label:"Construcciones fallidas",value:String(t.fallidos),detail:"vea el error de cada una",to:"/grafos",tone:"danger"}),o?.sin_latido&&n.push({key:"sin_latido",label:"Constructor sin latido",value:o.latido?yo(o.latido,r):"nunca",detail:`sin informes en más de ${o.minutos_sin_latido} min`,to:"/grafos?pestana=constructor",tone:"danger"}),o?.credenciales?.rechazadas&&n.push({key:"credenciales_rechazadas",label:"Credenciales de GitLab rechazadas",value:String(o.credenciales.rechazadas),detail:"reemplace su token en Grafos",to:"/grafos?pestana=credenciales",tone:"danger"}),o?.credenciales?.por_vencer&&n.push({key:"credenciales_por_vencer",label:"Credenciales de GitLab por vencer",value:String(o.credenciales.por_vencer),detail:"vencen en 14 días o menos",to:"/grafos?pestana=credenciales",tone:"warn"}),n}function Jp(e,o=""){let r=[{key:"grafos",label:"Grafos"},{key:"constructor",label:"Constructor"},...e?[{key:"credenciales",label:"Credenciales"}]:[]];return{tabs:r,opening:r.some(t=>t.key===o)?o:"grafos"}}var Mp={rechazada:{label:"Rechazada",tone:"danger"},sin_respuesta:{label:"Sin respuesta",tone:"warn"},aceptada:{label:"Aceptada",tone:"ok"}};function Zp(e){return e===void 0?{label:"Sin usar todavía",tone:"neutral"}:Object.hasOwn(Mp,e)?Mp[e]:{label:e,tone:"neutral"}}var Sa={alcance:"",usuario:"oauth2",token:"",nota:"",vence_en:""},Fv=/^https:\/\/[^\s/?#@]+\/(?:[^\s/?#]+\/?)*$/i;function ec(e,{replacing:o=!1}={}){let r={};return!o&&!Fv.test(e.alcance.trim())&&(r.alcance="La dirección de un grupo de GitLab, como https://gitlab.viamatica.com/murano1/muranov3-ia/"),/^[^\s]{1,500}$/.test(e.token.trim())||(r.token="Pegue el token, sin espacios (hasta 500 caracteres)."),e.usuario.trim()&&!/^[^\s:]{1,100}$/.test(e.usuario.trim())&&(r.usuario="Sin espacios ni dos puntos; con un token de acceso sirve oauth2."),e.vence_en&&!/^\d{4}-\d{2}-\d{2}$/.test(e.vence_en)&&(r.vence_en="Una fecha (AAAA-MM-DD)."),e.nota.trim().length>200&&(r.nota="Hasta 200 caracteres."),r}function oc(e){return{alcance:e.alcance.trim(),token:e.token.trim(),...e.usuario.trim()?{usuario:e.usuario.trim()}:{},...e.nota.trim()?{nota:e.nota.trim()}:{},...e.vence_en?{vence_en:e.vence_en}:{}}}function rc(e){return{token:e.token.trim(),usuario:e.usuario.trim()||"oauth2",nota:e.nota.trim()||null,vence_en:e.vence_en||null}}var ct={"node-ts":"Node y TypeScript","node-ts-vendor":"Node y TypeScript, con vendor propio",angular:"Angular",gateway:"Gateway",php:"PHP con Zend Framework 1 (Murano V2 y V1)",personalizado:"Personalizado: solo las exclusiones extra"},zv=/^(?!\/)(?!.*(?:\.\.|\/\/|@\{))(?!.*[/.]$)[^\s~^:?*[\\\p{Cc}]{1,250}$/u,jp=200;function Ei(e){return e.split(`
`).map(o=>o.trim()).filter(Boolean)}function tc(e){return e.map(o=>({repositorio:o.repositorio,configurado:o.configurado,activo:o.activo,rama:o.rama??"",rama_efectiva:o.rama_efectiva,perfil:o.perfil??o.perfil_sugerido??"node-ts",excluir:(o.excluir??[]).join(`
`)}))}function ac(e){let o={};return e.forEach((r,t)=>{let n={},i=r.rama.trim();i&&!zv.test(i)&&(n.rama="Escriba una rama válida para git, sin espacios ni «..», como development.");let s=Ei(r.excluir);(s.length>jp||s.some(l=>l.length>300))&&(n.excluir=`Hasta ${jp} líneas de hasta 300 caracteres.`),Object.keys(n).length&&(o[t]=n)}),o}function Uv(e){let o=e.rama.trim(),r=Ei(e.excluir);return{activo:e.activo,...o?{rama:o}:{},perfil:e.perfil,...r.length?{excluir:r}:{}}}function nc(e,o,r){let t={};for(let n of e)(n.configurado||n.activo)&&(t[n.repositorio]=Uv(n));return{repos:t,...o?{contratos:o}:{},...r?{revision:r}:{}}}var Ca={periodica:"Cada cierto tiempo",a_pedido:"Solo cuando se pide desde el panel"};function Ta(e){return{modo:e?.modo??"periodica",minutos:e?.minutos!==void 0?String(e.minutos):""}}function Ra(e){let o=e.minutos.trim();if(e.modo==="periodica"&&o&&!/^\d{1,4}$/.test(o))return"Un número de minutos, de 1 a 1440, o vacío para el del constructor.";if(e.modo==="periodica"&&o&&(Number(o)<1||Number(o)>1440))return"De 1 a 1440 minutos."}function Aa(e){let o=e.minutos.trim();return e.modo==="periodica"&&o?{modo:"periodica",minutos:Number(o)}:{modo:e.modo}}function ic(e){return{intervaloMinutos:String(e.intervaloMinutos),paralelo:String(e.paralelo),pesados:String(e.pesados??1),umbralPesadoMinutos:String(e.umbralPesadoMinutos??10),ventana_desde:e.ventana?.desde??"20:00",ventana_hasta:e.ventana?.hasta??"06:00",reconstruirCadaDias:String(e.reconstruirCadaDias),horaReconstruccion:String(e.horaReconstruccion)}}var Vv={intervaloMinutos:[1,1440,"Cada cuántos minutos, de 1 a 1440."],paralelo:[1,16,"Cuántos a la vez, de 1 a 16."],pesados:[1,16,"Cuántos pesados a la vez, de 1 a 16."],umbralPesadoMinutos:[1,600,"Minutos, de 1 a 600."],reconstruirCadaDias:[1,365,"Días, de 1 a 365."],horaReconstruccion:[0,23,"Una hora, de 0 a 23."]},Fp=/^(?:[01]\d|2[0-3]):[0-5]\d$/;function sc(e){let o={};for(let[r,[t,n,i]]of Object.entries(Vv)){let s=e[r].trim();(!/^\d{1,4}$/.test(s)||Number(s)<t||Number(s)>n)&&(o[r]=i)}return!o.pesados&&!o.paralelo&&Number(e.pesados)>Number(e.paralelo)&&(o.pesados="No más que los que trabajan a la vez."),Fp.test(e.ventana_desde)||(o.ventana_desde="Una hora HH:MM, como 20:00."),Fp.test(e.ventana_hasta)||(o.ventana_hasta="Una hora HH:MM, como 06:00."),o}function lc(e){return{intervaloMinutos:Number(e.intervaloMinutos),paralelo:Number(e.paralelo),pesados:Number(e.pesados),umbralPesadoMinutos:Number(e.umbralPesadoMinutos),ventana:{desde:e.ventana_desde,hasta:e.ventana_hasta},reconstruirCadaDias:Number(e.reconstruirCadaDias),horaReconstruccion:Number(e.horaReconstruccion)}}function dc(e,o){let r={};for(let t of e)!t.configurado||!t.perfil||(r[t.repositorio]={activo:t.activo,...t.rama?{rama:t.rama}:{},perfil:t.perfil,...t.excluir?.length?{excluir:t.excluir}:{}});return{repos:r,contratos:o}}function wi(e){return Object.entries(e??{}).map(([o,r])=>`${o} = ${r}`).join(`
`)}var zp=e=>(e??[]).join(", ");function pc(e){return{servicios:wi(e.servicios),anclas:wi(e.anclas),variables_repo:e.variables?.repo??"",variables_archivo:e.variables?.archivo??"",variables_patron:e.variables?.patron??"",consumidores_carpeta:e.consumidores?.carpeta??"",consumidores_extensiones:zp(e.consumidores?.extensiones),consumidores_excluir:zp(e.consumidores?.excluir),gateway_repo:e.gateway?.repo??"",gateway_archivo:e.gateway?.archivo??"",gateway_ruta:e.gateway?.ruta??"",gateway_entrada:e.gateway?.entrada??"",proxy_repo:e.proxy?.repo??"",proxy_archivo:e.proxy?.archivo??"",proxy_claves:wi(e.proxy?.claves)}}var ya=/^[a-z0-9][a-z0-9._-]{0,99}$/,Hv=/^[a-z0-9][a-z0-9-]{0,99}$/,Gv=/^\/[A-Za-z0-9._~/-]{0,99}$/,Kv=/^\.[a-z0-9]{1,10}$/;function Up(e){return e.length<=300&&!e.startsWith("/")&&!/[\\:\p{Cc}]/u.test(e)&&e.split("/").every(o=>o!==""&&o!=="."&&o!=="..")}function xa(e,o,r){let t={};for(let n of Ei(e)){let i=n.indexOf("="),s=n.slice(0,i).trim(),l=n.slice(i+1).trim();if(i<1||!o(s)||!r(l))return{problem:n};t[s]=l}return{map:t}}function ka(e){return e.split(",").map(o=>o.trim()).filter(Boolean)}function cc(e){let o={},r=xa(e.servicios,d=>Hv.test(d),d=>ya.test(d));"problem"in r&&(o.servicios=`«${r.problem}»: escriba servicio = repositorio, en minúsculas.`);let t=xa(e.anclas,d=>ya.test(d),Up);"problem"in t&&(o.anclas=`«${t.problem}»: escriba repositorio = ruta/del/archivo.ts, dentro del repositorio.`);let n=xa(e.proxy_claves,d=>Gv.test(d),d=>ya.test(d));"problem"in n&&(o.proxy_claves=`«${n.problem}»: escriba /ruta = repositorio.`);for(let d of["variables_repo","gateway_repo","proxy_repo"])e[d].trim()&&!ya.test(e[d].trim())&&(o[d]="El nombre del repositorio, en minúsculas.");for(let d of["variables_archivo","consumidores_carpeta","gateway_archivo","gateway_entrada","proxy_archivo"])e[d].trim()&&!Up(e[d].trim())&&(o[d]="Una ruta relativa dentro del repositorio, con «/», sin «..».");e.variables_archivo.trim()&&!e.variables_archivo.includes("<repo>")&&(o.variables_archivo="Debe incluir <repo>, como ms-<repo>.env.");let i=e.variables_patron.trim();if(i)try{"servicio"in(new RegExp(`${i}|`).exec("")?.groups??{})||(o.variables_patron="Debe tener el grupo (?<servicio>…).")}catch{o.variables_patron="Una expresión regular válida, con el grupo (?<servicio>…)."}let s=e.gateway_ruta.trim();s&&s.split("<servicio>").length!==2&&(o.gateway_ruta="Debe incluir <servicio> una vez, como /api/<servicio>/*.");let l=ka(e.consumidores_extensiones);e.consumidores_extensiones.trim()&&(l.length>10||!l.every(d=>Kv.test(d)))&&(o.consumidores_extensiones="Hasta 10 extensiones separadas por comas, como .ts, .js.");let p=ka(e.consumidores_excluir);return(p.length>20||p.some(d=>d.length>60))&&(o.consumidores_excluir="Hasta 20 patrones separados por comas."),o}function uc(e){let o=i=>{let s=xa(i,()=>!0,()=>!0);return"map"in s&&Object.keys(s.map).length?s.map:void 0},r=i=>{let s=Object.fromEntries(Object.entries(i).filter(([,l])=>Array.isArray(l)?l.length:l));return Object.keys(s).length?s:void 0},t=i=>i.trim()||void 0,n={servicios:o(e.servicios),variables:r({repo:t(e.variables_repo),archivo:t(e.variables_archivo),patron:t(e.variables_patron)}),consumidores:r({carpeta:t(e.consumidores_carpeta),extensiones:ka(e.consumidores_extensiones),excluir:ka(e.consumidores_excluir)}),anclas:o(e.anclas),gateway:r({repo:t(e.gateway_repo),archivo:t(e.gateway_archivo),ruta:t(e.gateway_ruta),entrada:t(e.gateway_entrada)}),proxy:r({repo:t(e.proxy_repo),archivo:t(e.proxy_archivo),claves:o(e.proxy_claves)})};return Object.fromEntries(Object.entries(n).filter(([,i])=>i!==void 0))}var Qv={variables:"los archivos de variables",consumidores:"el código que usa las variables",gateway:"las rutas del gateway",proxy:"el proxy del front"},Wv="/graphs/contracts/preview";function mc(e,o){let r={preview:void 0,failure:null,asking:!1},t,n,i=0,s=d=>{r={...r,...d},o(r)},l=d=>{let c=++i;s({asking:!0}),e(Wv,d).then(m=>{c===i&&s({preview:m,failure:null,asking:!1})},m=>{c===i&&s({failure:m,asking:!1})})},p=()=>{clearTimeout(t),i++};return{ask(d,c){p(),n=d,t=setTimeout(()=>l(d),c)},retry(){n&&(p(),l(n))},stop(){p(),r.asking&&s({asking:!1})}}}function fc(e){return e.length?`Cambió de dónde se leen ${e.map(r=>Qv[r]??r).join(", ")}: la vista previa usa lo que el constructor leyó antes, y el resultado nuevo llega con su próximo ciclo después de guardar.`:void 0}function gc({overview:e,builder:o,now:r}){return a`<div class="group/tiles-vivas grid gap-2.5 overflow-visible border-linea border-0 rounded-none bg-transparent shadow-none">
    ${Xp(e,o,r).map(t=>a`<${Le} icon=${t.key==="grafos"?"grafos":"alerta"} section=${t.key==="grafos"?"grafos":"salud"} key=${t.key} label=${t.label} value=${t.value} hint=${t.detail} tone=${t.tone} to=${t.to} />`)}
  </div>`}function bc({graphs:e,builder:o,now:r}){let t=e.error??o.error,n=e.error?"No se pudieron leer los grafos de código.":"No se pudo leer el estado del constructor de grafos.",i=()=>{e.error&&e.reload(),o.error&&o.reload()};return a`${t?a`<${A} ...${t} detail=${[n,t.detail].filter(Boolean).join(" ")} onRetry=${i} />`:null}
    ${e.data?a`<${gc} overview=${e.data} builder=${o.data} now=${r} />`:null}`}function $c(e){let o=new URLSearchParams;e.desde&&o.set("desde",e.desde),e.hasta&&o.set("hasta",e.hasta),e.proyecto&&o.set("project",e.proyecto.trim().toUpperCase());let r=o.toString();return r?`/indicators?${r}`:"/indicators"}function La(e){let o=new Date(e.getFullYear(),e.getMonth()-1,1);return`${o.getFullYear()}-${String(o.getMonth()+1).padStart(2,"0")}`}function mr(e,o=""){if(e==null)return"—";if(typeof e=="object")return`Sin dato (llega con ${e.spec})`;let r=Number.isInteger(e)?e:Math.round(e*10)/10;return o?`${r} ${o}`:String(r)}function vc(e){return"sin_dato"in e?mr(e):jo(e.comprobados,e.resueltos)}function jo(e,o){return o?`${e} de ${o} (${Math.round(e/o*100)} %)`:`${e} de ${o}`}function hc(e){let o=e.util??0,r=e.incorrecta??0,t=e.desactualizada??0;return`${o} ${o===1?"útil":"útiles"}, ${r} ${r===1?"incorrecta":"incorrectas"}, ${t} ${t===1?"desactualizada":"desactualizadas"}`}function Yv(e){let o=e.curacion.segundos_entre_veredictos,r=mr(o,"s");return e.curacion.apurado?a`<${J} tone="danger" dot=${!0}>${r}: apurado<//>`:r}var Xv=[{key:"semana",label:"Semana",nowrap:!0,render:e=>`Desde el ${qe(e.semana)}`},{key:"escribieron",label:"Escribieron",render:e=>String(e.adopcion.escribieron)},{key:"leyeron",label:"Leyeron",render:e=>String(e.adopcion.leyeron)},{key:"conocimiento",label:"Conocimiento nuevo",render:e=>String(e.adopcion.entradas_conocimiento)},{key:"veredictos",label:"Veredictos",render:e=>`${e.curacion.veredictos} (${e.curacion.devueltas} devueltas)`},{key:"ritmo",label:"Entre veredictos",nowrap:!0,render:Yv},{key:"uso",label:"Búsquedas, lecturas y grafos",render:e=>`${e.uso.busquedas} · ${e.uso.lecturas} · ${e.uso.consultas_grafos}`},{key:"reportes",label:"Reportes",render:e=>hc(e.uso.reportes)}],Pa=[{name:"Entradas nuevas",color:"bg-brillo"},{name:"Veredictos",color:"bg-marca"}],Jv=new Intl.DateTimeFormat("es",{day:"numeric",month:"short"});function Da(e){return{key:e.semana,label:Jv.format(new Date(`${e.semana}T12:00:00`)),values:[e.adopcion.entradas_conocimiento,e.curacion.veredictos]}}function Ia({weeks:e}){let o=e.flatMap(r=>Object.entries(r.curacion.por_revisor??{}).map(([t,n])=>({week:r.semana,reviewer:t,...n})));return a`<${ce}
      caption="Por semana"
      columns=${Xv}
      rows=${e}
      rowKey=${r=>r.semana}
      empty="No hay semanas en ese rango."
    />
    ${o.length?a`<${ce}
            caption="Veredictos por revisor"
            columns=${[{key:"semana",label:"Semana",nowrap:!0,render:r=>qe(r.week)},{key:"revisor",label:"Revisor",render:r=>r.reviewer},{key:"veredictos",label:"Veredictos",render:r=>String(r.veredictos)},{key:"ritmo",label:"Entre veredictos (mediana)",render:r=>mr(r.segundos_entre_veredictos,"s")}]}
            rows=${o}
            rowKey=${r=>`${r.week}:${r.reviewer}`}
            empty=""
          />`:null}`}function _c({sessions:e}){return e.length?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="inicio-sesiones">
    <${P} level=${2} id="inicio-sesiones">Sesiones de las últimas 24 horas<//>
    <ul class="grid gap-2.5 p-0 list-none [&_li]:flex [&_li]:items-center [&_li]:gap-2.5">
      ${e.map(o=>a`<li key=${`${o.desde}-${o.usuario}-${o.direccion}`}>
          <${Qo} name=${o.usuario} size="sm" /><span><${Q} to=${`/usuarios/${o.usuario}`}>${o.usuario}<//> (${fo(o.rol)}) <span class="block text-nota text-tenue">${Y(o.desde)}, desde <code class="wrap-anywhere">${o.direccion||"dirección desconocida"}</code></span></span>
        </li>`)}
    </ul>
  </section>`:null}function yc({notices:e,missing:o=[]}){return!e.length&&!o.length?null:a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status">
    ${e.length?a`<p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Avisos de seguridad de la última semana</p>
            <ul class="mt-0.5 text-nota">
              ${e.map(r=>a`<li key=${`${r.en}-${r.texto}`}>${r.texto}, ${Y(r.en)}</li>`)}
            </ul>`:null}
    ${o.length?a`<p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Sin segundo factor, con el panel en la red</p>
            <p class="mt-0.5 text-nota">
              ${o.map(({usuario:r,rol:t})=>`${r} (${fo(t)})`).join(", ")}: no entran al panel desde su PC hasta
              activarlo desde el propio servidor.
            </p>`:null}
  </div>`}function xc({problems:e,warnings:o}){return a`${e.length?a`<div class="group/banner-error px-3.5 py-2.5 rounded-lg bg-error-tenue" role="alert">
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
        </div>`:null}`}function Lr(e,o){return e?o:"ok"}function wc({report:e}){let o=e.problemas_de_carga.length;return a`<div class="group/tiles-vivas grid grid-cols-2 gap-2.5 overflow-visible border-linea border-0 rounded-none bg-transparent [grid-template-columns:repeat(auto-fill,_minmax(max(10rem,_25%),_1fr))] shadow-none @min-[40rem]:grid-cols-4 [&:has(>_:only-child)]:w-fit [&:has(>_:only-child)]:[grid-template-columns:minmax(12rem,_max-content)]">
    <${Le} label="Entradas" icon="entradas" section="entradas" value=${e.entradas} />
    <${Le} label="Propuestas pendientes" icon="propuestas" section="propuestas" value=${e.propuestas_pendientes} tone=${Lr(e.propuestas_pendientes,"warn")} to="/propuestas" />
    <${Le}
      label="Conocimiento por verificar" icon="verificacion" section="verificacion"
      value=${e.conocimiento_por_verificar??e.pendientes_de_verificacion}
      tone=${Lr(e.conocimiento_por_verificar??e.pendientes_de_verificacion,"warn")}
      hint="Se abre y se verifica de a una entrada."
      to="/verificacion"
    />
    <${Le}
      label="Catálogo por aceptar" icon="caja" section="proyectos"
      value=${e.catalogo_por_aceptar??0}
      hint="Proyectos, módulos, opciones y documentos: se aceptan por grupo."
      to="/verificacion"
    />
    <${Le}
      label="Resueltos sin verificar" icon="reloj" section="documentos"
      value=${e.resueltos_sin_verificar}
      tone=${Lr(e.resueltos_sin_verificar,"warn")}
      hint=${e.resueltos_sin_verificar?"Hace más de 14 días; la cola los muestra con los demás resueltos.":void 0}
      to="/verificacion?estado=resuelto"
    />
    <${Le}
      label="Resueltos sin evidencia" icon="ojo" section="salud"
      value=${e.resueltos_sin_evidencia}
      tone=${Lr(e.resueltos_sin_evidencia,"warn")}
      to=${e.resueltos_sin_evidencia?"/salud":void 0}
    />
    <${Le}
      label="Ediciones sin confirmar" icon="servidor" section="servidor"
      value=${e.cambios_sin_commit}
      tone=${Lr(e.cambios_sin_commit,"warn")}
      hint=${e.cambios_sin_commit?"Se confirman solas tras el período de calma, o ya con «Sincronizar».":void 0}
    />
    <${Le} label="Notas que no cargaron" icon="alerta" section="usuarios" value=${o} tone=${Lr(o,"danger")} to=${o?"/salud":void 0} />
  </div>`}function eo(e,o,r,t,n){return{key:o,label:r,help:t,kind:e,count:n.length,findings:n}}function Ci(e){return[...oh(e),eo("problem","problemas_de_carga","Notas que no se pudieron cargar","El servidor no las sirve hasta que se corrijan.",e.problemas_de_carga.map(o=>({paths:[o.path],detail:o.message,actions:[{kind:"editar",label:"Corregir el texto",ruta:o.path}]}))),eo("problem","ids_duplicados","IDs repetidos","El mismo ID está en más de un archivo: abrir o editar esa entrada por su ID falla hasta que quede uno solo.",e.ids_duplicados.map(o=>({refs:[o.id],paths:o.paths,actions:o.paths.map(r=>({kind:"reparar",label:`Conservar el ID en ${Si(r)}`,body:{tipo:"id_repetido",conserva:r,otra:o.paths.find(t=>t!==r)},confirm:`${Si(r)} conserva ${o.id} y los enlaces que ya lo nombran; la otra copia recibe un ID nuevo.`}))}))),eo("problem","enlaces_rotos","Enlaces rotos","Enlaces que no llevan a ninguna nota del vault.",e.enlaces_rotos.map(o=>({refs:[o.id],detail:o.enlaces.join(", "),actions:[{kind:"abrir",label:"Abrir la entrada",to:`/entradas/${o.id}`}]}))),eo("problem","metadatos","Notas que no cumplen las reglas","Frontmatter, ID, nombre del archivo o cuerpo fuera de las reglas del vault; incluye posibles secretos, marcadores de conflicto y notas demasiado grandes.",e.metadatos.map(o=>({refs:[o.id],detail:o.problemas.map(r=>`${r.field}: ${r.message}`).join("; "),actions:[{kind:"abrir",label:"Abrir la entrada",to:`/entradas/${o.id}`}]}))),eo("problem","adjuntos_sin_ficha","Adjuntos sin ficha","Archivos adjuntos que ninguna ficha DOC describe.",e.adjuntos_sin_ficha.map(o=>({paths:[o],actions:[{kind:"reparar",label:"Registrarlo como documento",body:{tipo:"adjunto_sin_ficha",ruta:o,accion:"registrar"}},{kind:"reparar",label:"Quitar el archivo",body:{tipo:"adjunto_sin_ficha",ruta:o,accion:"quitar"},confirm:`${Si(o)} sale del vault; queda en el historial.`}]}))),eo("problem","documentos_sin_archivo","Documentos sin archivo","Fichas DOC cuyo archivo falta en el vault.",e.documentos_sin_archivo.map(o=>({refs:[o],actions:[{kind:"subir",label:"Subir el archivo",id:o},{kind:"reparar",label:"Archivar la ficha",body:{tipo:"documento_sin_archivo",id:o,accion:"archivar"},confirm:`${o} queda archivado: deja de ofrecerse, y se puede volver a poner vigente.`}]}))),eo("problem","documentos_modificados","Documentos modificados","El archivo ya no coincide con la huella SHA-256 que se registró al subirlo.",e.documentos_modificados.map(o=>({refs:[o],actions:[{kind:"reparar",label:"Aceptarlo como versión nueva",body:{tipo:"documento_modificado",id:o,accion:"aceptar"},confirm:`El archivo como está ahora pasa a ser la versión siguiente de ${o}, si pasa el control de una subida.`},{kind:"reparar",label:"Volver al archivo registrado",body:{tipo:"documento_modificado",id:o,accion:"volver"},confirm:`El archivo de ${o} vuelve al que registró su ficha; el cambiado queda en el historial.`}]}))),eo("warning","contenido_duplicado","Contenido duplicado","Entradas con el mismo texto: puede ser una copia, o no. Es un aviso y no cuenta como problema.",e.contenido_duplicado.map(o=>({refs:o}))),eo("warning","entradas_parecidas","Entradas que se parecen","Fixes o funcionalidades de un mismo proyecto o de proyectos hermanos con la misma incidencia o commits en común, y que ninguna nombra a la otra: puede ser el mismo trabajo registrado dos veces, o no. Es un aviso y no cuenta como problema.",(e.entradas_parecidas??[]).map(o=>({refs:[o.a,o.b],detail:Zv(o),actions:[{kind:"reparar",label:"Relacionarlas",body:{tipo:"entradas_parecidas",a:o.a,b:o.b,accion:"relacionar"},confirm:`${o.a} y ${o.b} se nombran en «relacionados»; las dos siguen vigentes.`},{kind:"abrir",label:`Retirar ${o.a} a favor de ${o.b}`,to:kc(o.a,o.b)},{kind:"abrir",label:`Retirar ${o.b} a favor de ${o.a}`,to:kc(o.b,o.a)}]}))),eo("pending","propuestas_pendientes","Propuestas pendientes","Esperan la revisión de otra persona con rol de revisor o administrador.",e.propuestas_pendientes.map(o=>({refs:[o]}))),eo("pending","resueltos_sin_evidencia","Resueltos sin evidencia","Fixes y funcionalidades declarados resueltos sin ningún commit: quien los registró debe completar repositorio, rama y commits, o reabrirlos.",e.resueltos_sin_evidencia.map(o=>({refs:[o]}))),eo("pending","resueltos_sin_verificar","Resueltos sin verificar hace más de 14 días","Cambios resueltos que todavía esperan a QA o a un revisor, contados desde la fecha de resolución (o la última actualización, si no la tienen).",e.resueltos_sin_verificar.map(o=>({refs:[o]}))),eo("pending","cambios_estancados","Cambios estancados","Reportados o en análisis sin ninguna actualización en más de 90 días: conviene retomarlos o descartarlos con motivo. Nada cambia solo.",e.cambios_estancados.map(o=>({refs:[o]}))),eo("pending","documentos_para_revisar","Documentos para revisar","Llegó el día en que su ficha pide revisarlos de nuevo: quien los mantiene al día los revisa y pone la fecha siguiente, o sube una versión nueva.",(e.documentos_para_revisar??[]).map(o=>({refs:[o],actions:[{kind:"abrir",label:"Abrir el documento",to:`/documentos/${o}`}]}))),eo("warning","grafos_desactualizados","Grafos de código sin enviar","Grafos que su constructor no envía hace más de los días configurados (graphs.staleAfterDays): puede haberse detenido. Es un aviso y no cuenta como problema.",e.grafos_desactualizados.map(o=>({detail:o}))),{key:"pendientes_de_verificacion",label:"Pendientes de verificación",help:"Entradas que un revisor todavía no marcó como verificadas.",kind:"pending",count:e.pendientes_de_verificacion,findings:[]}]}function Zv(e){return[e.incidencia?.length?`${e.incidencia.length===1?"Incidencia":"Incidencias"} ${e.incidencia.join(", ")}`:"",e.commits?.length?`${e.commits.length===1?"commit":"commits"} ${e.commits.map(o=>o.slice(0,8)).join(", ")} en común`:""].filter(Boolean).join("; ")}function kc(e,o){return`/entradas/${e}?${new URLSearchParams({retirar_a_favor_de:o})}`}function Si(e){return e.slice(e.lastIndexOf("/")+1)}var eh="el vault no admite escrituras";function oh(e){let o=e.servidor;if(!o)return[];let r=o.vault;return[eo("problem","vault_bloqueado","Vault bloqueado","Git no admite commits en el vault: nadie puede escribir hasta liberarlo. Las lecturas siguen funcionando.",r?[r.liberable?{detail:r.detalle,actions:[{kind:"reparar",label:"Liberar el vault",body:{tipo:"vault_bloqueado"},confirm:"Se aborta el merge o el rebase pendiente, o se quita el bloqueo de un git que se cortó, y se confirman las ediciones que esperaban."}]}:{detail:`${r.detalle}. No se libera desde el panel: lo resuelve el administrador del equipo en la consola.`}]:[]),eo("problem","servidor_problemas","Problemas del servidor","Sincronización, auditoría, cuentas, certificado y respaldo: lo que el servidor sabe de sí mismo.",o.problemas.filter(t=>!t.startsWith(eh)).map(t=>({detail:t}))),eo("warning","servidor_avisos","Avisos del servidor","Lo que conviene atender antes de que sea un problema.",o.avisos.map(t=>({detail:t})))]}function Ec(e){let o=e.filter(r=>r.count>0||r.findings.length>0);return{found:o,clean:e.filter(r=>!o.includes(r))}}function Ba(e){return Ci(e).filter(o=>o.kind==="problem").reduce((o,r)=>o+r.count,0)}var rh=[{key:"vault",count:(e,o)=>o?Ba(o):void 0,task:e=>`${W(e,"problema","problemas")} en el vault: notas que no cargan, IDs repetidos, enlaces rotos o archivos sin ficha`,quiet:"El vault no tiene problemas",to:"/salud",action:"Ver en Salud"},{key:"conocimiento",count:e=>e?.conocimiento_por_verificar,task:e=>`${W(e,"entrada de conocimiento espera","entradas de conocimiento esperan")} verificación`,quiet:"No hay conocimiento por verificar",to:"/verificacion",action:"Verificar"},{key:"revision",count:(e,o,r)=>r,task:e=>`${W(e,"entrada verificada vuelve","entradas verificadas vuelven")} a revisarse: pasaron 180 días`,quiet:"Nada de lo verificado vence todavía",to:"/verificacion",action:"Revisar"},{key:"catalogo",count:e=>e?.catalogo_por_aceptar,task:e=>`${W(e,"entrada del catálogo espera","entradas del catálogo esperan")} que se acepte su grupo`,quiet:"El catálogo está aceptado",to:"/verificacion",action:"Aceptar"},{key:"propuestas",count:e=>e?.propuestas_pendientes,task:e=>`${W(e,"propuesta espera","propuestas esperan")} una decisión`,quiet:"No hay propuestas pendientes",to:"/propuestas",action:"Revisar"},{key:"fuera_de_rama",count:e=>e?.resueltos_fuera_de_rama,task:e=>`${W(e,"cambio resuelto tiene","cambios resueltos tienen")} commits que no están en su rama`,quiet:"Los commits de lo resuelto están en su rama",to:"/verificacion?estado=resuelto&evidencia=no-encontrada",action:"Ver"},{key:"sin_evidencia",count:e=>e?.resueltos_sin_evidencia,task:e=>`${W(e,"cambio resuelto no tiene","cambios resueltos no tienen")} su evidencia (repositorio, rama y commits)`,quiet:"Lo resuelto tiene su evidencia",to:"/salud",action:"Ver en Salud"},{key:"sin_verificar",count:e=>e?.resueltos_sin_verificar,task:e=>`${W(e,"cambio resuelto espera","cambios resueltos esperan")} verificación hace más de 14 días`,quiet:"Ningún resuelto espera más de 14 días",to:"/verificacion?estado=resuelto&espera=14&espera_desde=resolucion",action:"Verificar"},{key:"documentos",count:e=>e?.documentos_para_revisar,task:e=>`${W(e,"documento llegó","documentos llegaron")} al día de revisarse de nuevo`,quiet:"Ningún documento espera su revisión",to:"/salud",action:"Ver en Salud"},{key:"estancados",count:e=>e?.cambios_estancados,task:e=>`${W(e,"cambio abierto lleva","cambios abiertos llevan")} más de 90 días sin actualizarse`,quiet:"Ningún cambio está estancado",to:"/salud",action:"Ver en Salud"},{key:"parecidas",count:(e,o)=>o?.entradas_parecidas?.length,task:e=>`${W(e,"par de entradas se parece","pares de entradas se parecen")}: la misma incidencia o commits en común`,quiet:"No hay entradas que se parezcan",to:"/salud",action:"Ver en Salud"},{key:"tokens",count:e=>e?.tokens_por_vencer.length,task:e=>`${W(e,"token vence","tokens vencen")} en menos de 14 días`,quiet:"Ningún token vence pronto",to:"/usuarios",action:"Ver en Usuarios"},{key:"archivos",count:e=>e?.archivos_sin_commit.length,task:e=>`${W(e,"archivo editado","archivos editados")} en el servidor sin confirmar`,quiet:"No hay ediciones sin confirmar",action:"Sincronizar"},{key:"kit",count:e=>e?.personas_sin_kit,task:e=>`${W(e,"persona con cuenta activa no tiene","personas con cuenta activa no tienen")} el kit o no usó la base en 14 días`,quiet:"Todos tienen el kit y usan la base",to:"/usuarios?sin_actividad=si",action:"Ver en Usuarios"},{key:"grafos",count:(e,o)=>o?.grafos_desactualizados.length,task:e=>`${W(e,"grafo de código no se envía","grafos de código no se envían")} hace más de los días configurados`,quiet:"Los grafos de código están al día",to:"/grafos",action:"Ver en Grafos"}];function Sc(e,o,r){let t=[],n=[];for(let i of rh){let s=i.count(e,o,r);typeof s=="number"&&(s>0?t.push({key:i.key,count:s,text:i.task(s),action:i.action,...i.to?{to:i.to}:{}}):n.push({key:i.key,text:i.quiet}))}return{tasks:t,quiet:n}}function Oa(e){let o=ae(async()=>{let t=await M.post("/vault/sync",{},{timeoutMs:ot}),n=t.confirmados.length;G(n?{kind:"ok",title:"Ediciones confirmadas",detail:`${W(n,"archivo","archivos")} en el commit ${pe(t.commit)}`}:{kind:"ok",title:"No había ediciones sin confirmar"}),e()}),r=ae(async()=>{let t=await M.post("/vault/reload",{},{timeoutMs:ot}),n=t.problemas_de_carga.length;G({kind:"ok",title:"Índice recargado",detail:`${W(t.entradas,"entrada","entradas")}${n?`; ${W(n,"nota","notas")} sin cargar`:""}`}),e()});return{sync:o,reload:r}}var th=6e4,Cc="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none",Tc="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none";function Rc(){let e=Ee(),o=I("/status"),r=Ho(e?.user),t=I(r?"/health":null),n=I("/graphs"),i=I("/graphs/builder"),s=I(r?"/avisos-seguridad":null),l=I(r?"/sessions/recent":null),p=I("/verification/review?limit=1"),[d,c]=v(void 0);K(()=>{o.data&&c(o.data)},[o.data]);let m=()=>{o.reload(),t.reload(),n.reload(),i.reload(),s.reload(),l.reload(),p.reload()};K(()=>{let F=()=>{document.visibilityState==="visible"&&o.reload()},O=setInterval(F,th);return document.addEventListener("visibilitychange",F),()=>{clearInterval(O),document.removeEventListener("visibilitychange",F)}},[o.reload]);let{sync:f}=Oa(m),u=o.data??d,$=e?.user,{tasks:g,quiet:b}=Sc(u,t.data,p.data?.total),w=g.find(F=>F.to),h=a`${w?a`<${Q} to=${w.to??"/"} variant="primary">Empezar por lo primero<//>`:null}
    <${_} variant="secondary" busy=${t.loading} onClick=${m}>Actualizar<//>`,y=I("/indicators"),C=new Date().getHours(),S=`${C<12?"Buenos días":C<19?"Buenas tardes":"Buenas noches"}, ${($?.name??"").split(" ")[0]}`,k=g.length?`Hay ${W(g.length,"cosa","cosas")} por atender. ${w?`Lo primero: ${w.text}.`:""}`:"Todo está al día: nada espera a una persona.";return a`<${X}
    title=${S}
    help=${Fe("/")}
    description=${k}
    cover=${a`<${kd} />`}
    actions=${h}
  >
    ${o.error?a`<${A} ...${o.error} onRetry=${o.reload} />`:null}
    ${t.error?a`<${A} ...${t.error} onRetry=${t.reload} />`:null}
    ${u?a`<${xc} problems=${u.problemas} warnings=${u.avisos} />`:null}
    <${yc} notices=${s.data?.avisos??[]} missing=${s.data?.sin_segundo_factor??[]} />
    ${u?a`<${wc} report=${u} />`:null}
    <div class="grid items-start gap-4 @min-[50rem]:[grid-template-columns:minmax(0,_1.9fr)_minmax(0,_1fr)]">
      <div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 @max-[50rem]:contents">
        ${u?a`<${Bp}
                tasks=${g}
                tokens=${u.tokens_por_vencer??[]}
                files=${u.archivos_sin_commit??[]}
                syncing=${f.busy}
                onSync=${r?f.run:void 0}
              />`:o.loading?a`<div class=${Tc}><${H} label="Cargando lo que espera" /></div>`:null}
        ${y.data?a`<section class=${Cc} aria-labelledby="inicio-semanas">
                <div class="group/actions flex flex-wrap items-center gap-2 justify-between group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${P} level=${2} id="inicio-semanas">Semana a semana<//><${Q} to="/indicadores">Ver los indicadores<//></div>
                <${va} label="Semana a semana" series=${Pa} rows=${y.data.semanas.map(Da)} />
              </section>`:null}
        ${t.loading&&!t.data?a`<div class=${Tc}><${H} label="Revisando la salud del vault" /></div>`:null}
        ${r?a`<${_c} sessions=${l.data?.sesiones??[]} />`:null}
        ${u?a`<div class="@max-[50rem]:order-last"><${Lp} report=${u} toServer=${r} /></div>`:null}
      </div>
      <div class="group/dashboard-side group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 @max-[50rem]:contents">
        ${y.data?a`<section class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" data-seccion="verificacion"><${ha}
                part=${y.data.actual.confianza.verificadas}
                total=${y.data.actual.confianza.conocimiento}
                label="Conocimiento verificado"
                detail=${`${y.data.actual.confianza.verificadas.toLocaleString("es-EC")} de ${y.data.actual.confianza.conocimiento.toLocaleString("es-EC")} entradas tienen el sello de un revisor.`}
              /></section>`:null}
        <${bc} graphs=${n} builder=${i} now=${Date.now()} />
        <${_a} checks=${b} />
        ${$?a`<section class=${Cc} aria-labelledby="inicio-sesion">
                <${P} level=${2} id="inicio-sesion">Su sesión<//>
                <${ge}
                  items=${[{label:"Usuario",value:`${$.name} (${$.user})`},{label:"Rol",value:fo($.role)},{label:"Proyectos",value:Sr($.projects)},{label:"Su token vence",value:a`${Oe($.expires)} <${Yo} user=${$} />`}]}
                />
                <p><${Q} to=${`/usuarios/${$.user}`}>Ver o renovar su usuario<//></p>
              </section>`:null}
      </div>
    </div>
  <//>`}function se({id:e,value:o,onInput:r,rows:t=4,maxLength:n,code:i=!1,invalid:s=!1,describedBy:l,required:p=!1,disabled:d=!1,autofocus:c=!1}){let m=Te(null);return K(()=>{c&&m.current?.focus()},[]),a`<textarea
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
  ></textarea>`}var ah=["Desarrollo","Soporte","Calidad","Infraestructura","Producto","Proyectos"];function Ti(e,o){return[{value:"",label:e},...o.map(([r,t])=>({value:r,label:t}))]}function Xo(e,o=""){let r=e?.length?e:ah;return Ti("Sin definir",[...o&&!r.includes(o)?[o]:[],...r].map(t=>[t,t]))}var qa=[{value:"interno",label:"Personal de la empresa"},{value:"proveedor",label:"Proveedor externo"},{value:"temporal",label:"Temporal o pasante"}],Pr=Ti("Sin definir",[["alta","Alta: detiene la operación"],["media","Media: molesta, pero se sigue"],["baja","Baja: puede esperar"]]),Ac=[{value:"activo",label:"Activo"},{value:"mantenimiento",label:"En mantenimiento"},{value:"retirado",label:"Retirado"}],Na=Ti("Sin definir",[["manual","Manual"],["contrato","Contrato"],["tecnico","Documento técnico"],["acta","Acta"],["pruebas","Pruebas"]]),Ma=[{value:"interna",label:"Interna: todo el equipo"},{value:"restringida",label:"Confidencial: solo el proyecto"}];function fr(e,o){return[{value:"",label:o},...(e??[]).filter(r=>r.active!==!1&&!r.service).map(r=>({value:r.user,label:`${r.name} (${r.user})`}))]}function gr(e,o){return o?e.find(r=>r.value===o)?.label??String(o):"—"}function Ke({to:e,title:o,id:r,detail:t,mark:n}){let i=a`<a class="group/row-link block min-w-48 no-underline @max-[34rem]:min-w-0" href=${ze} onClick=${Ye(e)}><span class="block font-medium group-[&]/row-link:font-semibold group-[&]/row-link:text-tinta group-[:hover]/row-link:text-accion group-[:hover]/row-link:underline">${o}</span> <code class="block text-nota text-tenue">${r}</code></a>${t?a`<span class="block mt-0.5 text-nota text-suave">${t}</span>`:null}`;return n?a`<span class="flex items-center gap-2.5 [&>span:last-child]:min-w-0">${n}<span>${i}</span></span>`:i}function Ri(e){return e?e.split("/").pop()??e:"—"}var nh=[{key:"documento",label:"Documento",render:e=>a`<${Ke} mark=${a`<${Eo} type=${"documento"} />`} to=${`/documentos/${e.id}`} title=${e.titulo} id=${e.id} />`},{key:"proyecto",label:"Proyecto",nowrap:!0,render:e=>e.proyecto??"—"},{key:"archivo",label:"Archivo",render:e=>a`<span class="inline-block min-w-36 wrap-anywhere">${Ri(e.archivo)}</span>`},{key:"version",label:"Versión",nowrap:!0,render:e=>e.version_documento??"—"},{key:"tamano",label:"Tamaño",nowrap:!0,render:e=>lo(e.tamano_bytes)},{key:"fecha",label:"Fecha del documento",nowrap:!0,render:e=>qe(e.fecha_documento)},{key:"actualizado",label:"Actualizado",nowrap:!0,render:e=>qe(e.actualizado)}];function ja({documents:e,empty:o="No hay documentos con esos filtros."}){return a`<${ce}
    caption="Documentos"
    columns=${nh}
    rows=${e}
    rowKey=${r=>r.id}
    empty=${o}
  />`}var Ai={borrador:{label:"Borrador",tone:"neutral"},vigente:{label:"Vigente",tone:"neutral"},obsoleto:{label:"Obsoleto",tone:"neutral"},archivado:{label:"Archivado",tone:"neutral"},reportado:{label:"Reportado",tone:"danger"},"en-analisis":{label:"En análisis",tone:"warn"},resuelto:{label:"Resuelto",tone:"info"},descartado:{label:"Descartado",tone:"neutral"},propuesta:{label:"Propuesta",tone:"warn"},aceptada:{label:"Aceptada",tone:"info"},reemplazada:{label:"Reemplazada",tone:"neutral"},rechazada:{label:"Rechazada",tone:"neutral"},activo:{label:"Activo",tone:"info"},mantenimiento:{label:"En mantenimiento",tone:"warn"},retirado:{label:"Retirado",tone:"neutral"}};function Pc(e){if(!(typeof e!="string"||!e))return Ai[e]??{label:e,tone:"neutral"}}var Lc=["reportado","en-analisis","resuelto"];function Dc(e){let o=typeof e.estado_cambio=="string"?e.estado_cambio:void 0,r=typeof e.estado_decision=="string"?e.estado_decision:void 0;if(o){if(o==="descartado")return[{key:"reportado",label:"Reportado",state:"done"},{key:"descartado",label:"Descartado",state:"current",tone:"neutral"}];let t=Lc.indexOf(o);if(t<0)return;let n=Lc.map((l,p)=>({key:l,label:Ai[l]?.label??l,state:p<t?"done":p===t?"current":"todo"})),s=o==="resuelto"?e.verificacion:void 0;return s==="verificado"?(n[2]={...n[2],key:"resuelto",label:"Resuelto",state:"done"},n.push({key:"verificado",label:"Verificado",state:"current",tone:"ok"})):s==="devuelta"?(n[2]={...n[2],key:"resuelto",label:"Resuelto",state:"done"},n.push({key:"devuelta",label:"Devuelto",state:"current",tone:"danger"})):n.push({key:"verificado",label:"Verificado",state:"todo"}),n}if(r){if(r==="propuesta")return[{key:"propuesta",label:"Propuesta",state:"current"},{key:"aceptada",label:"Aceptada",state:"todo"}];let t=Ai[r];return t?[{key:"propuesta",label:"Propuesta",state:"done"},{key:r,label:t.label,state:"current",tone:r==="aceptada"?"info":"neutral"}]:void 0}}function xo({value:e}){let o=Pc(e);return o?a`<${J} tone=${o.tone} dot>${o.label}<//>`:"—"}var ih={verificado:{tone:"ok",label:"Verificada"},pendiente:{tone:"warn",label:"Pendiente"},devuelta:{tone:"danger",label:"Devuelta"},"no-verificable":{tone:"neutral",label:"No verificable"}};function So({value:e}){let o=typeof e=="string"?ih[e]:void 0;return o?a`<${J} tone=${o.tone} dot>${o.label}<//>`:typeof e=="string"&&e?e:"—"}var sh=new Set(["estado","estado_cambio","estado_decision","estado_proyecto"]),lh=new Set(["id","titulo"]);function Ic(e){let o=so(e);if(!o)return String(e);let r=at(e);return a`<${Ie} id=${o} />${r&&r!==o?a` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${r}</span>`:null}`}function be(e,o){return o==null||o===""?"—":e==="tipo"?Ge(String(o)):e==="verificacion"?a`<${So} value=${o} />`:sh.has(e)&&typeof o=="string"?a`<${xo} value=${o} />`:Ko(o)?Ic(o):Array.isArray(o)?o.length?o.every(Ko)?a`<span class="flex flex-wrap gap-x-2 gap-y-1">${o.map(r=>a`<span key=${String(r)}>${Ic(r)}</span>`)}</span>`:o.map(String).join(", "):"—":typeof o=="boolean"?o?"Sí":"No":e==="creado"||e==="actualizado"||e.startsWith("fecha_")?qe(o):typeof o=="object"?a`<code>${JSON.stringify(o)}</code>`:String(o)}function dh(e,o){return!Array.isArray(e)||!e.length?be("commits",e):a`<span class="flex flex-wrap gap-x-2 gap-y-1">${e.map(r=>{let t=od(o,String(r)),n=a`<code>${String(r)}</code>`;return a`<span key=${String(r)}>${t?a`<a href=${t} target="_blank" rel="noopener noreferrer">${n}</a>`:n}</span>`})}</span>`}function Bc({frontmatter:e,path:o,repository:r}){let t=Object.entries(e).filter(([n])=>!lh.has(n)).map(([n,i])=>({label:Xe(n),value:n==="commits"?dh(i,r):be(n,i)}));return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
    <${ge} items=${[...t,{label:"Archivo",value:a`<code class="wrap-anywhere">${o}</code>`}]} />
  </div>`}function Oc(e,o){let r=pr(e.body).find(t=>t.title===o)?.content??"";return r&&r!=="_Pendiente._"?r:""}function qc({entry:e}){let{frontmatter:o}=e,r=Oc(e,"Resumen"),t=Oc(e,"Notas de versión");return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${ge}
        items=${[{label:"Archivo",value:a`<span class="wrap-anywhere">${Ri(String(o.archivo??""))}</span>`},{label:"Formato",value:be("formato",o.formato)},{label:"Versión",value:be("version",o.version)},{label:"Tamaño",value:lo(o.tamano_bytes)},{label:"Fecha del documento",value:be("fecha_documento",o.fecha_documento)},{label:"Proyecto",value:be("proyecto",o.proyecto)},{label:"Módulo",value:be("modulo",o.modulo)},{label:"Actualizado",value:a`${be("actualizado",o.actualizado)} ${be("actualizado_por",o.actualizado_por)}`},{label:"Clase",value:gr(Na,typeof o.clase=="string"?o.clase:void 0)},{label:"Quién puede verlo",value:gr(Ma,String(o.confidencialidad??"interna"))},{label:"Lo mantiene al día",value:be("responsable",o.responsable)},{label:"Revisar de nuevo",value:be("revisar_el",o.revisar_el)},{label:"SHA-256",value:a`<code class="wrap-anywhere">${String(o.sha256??"—")}</code>`}]}
      />
    </div>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="documento-resumen">
      <${P} level=${2} id="documento-resumen">Resumen<//>
      ${r?a`<pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${r}</pre>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Sin resumen. Agréguelo desde la ficha.</p>`}
    </section>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="documento-versiones">
      <${P} level=${2} id="documento-versiones">Notas de versión<//>
      ${t?a`<pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${t}</pre>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Sin notas.</p>`}
    </section>`}function _e(){let e=Te(null);return K(()=>{e.current!==null&&(document.getElementById(e.current)?.focus(),e.current=null)}),o=>{e.current=o}}function Bo({id:e,label:o,file:r,onChange:t,accept:n,hint:i,error:s,disabled:l=!1}){let[p,d]=v(!1),c=$=>{$.preventDefault(),l||d(!0)},m=$=>{$.preventDefault(),d(!1);let g=$.dataTransfer?.files?.[0];if(l||!g)return;let b=document.getElementById(e);b&&(b.value=""),t(g)},f=[`${e}-chosen`,i?`${e}-hint`:"",s?`${e}-error`:""].filter(Boolean).join(" "),u=p?s?"relative flex flex-wrap items-center gap-x-4 gap-y-2 p-3 border-dashed border rounded-lg border-error bg-accion-tenue":"relative flex flex-wrap items-center gap-x-4 gap-y-2 p-3 border-dashed border rounded-lg border-accion bg-accion-tenue":s?"relative flex flex-wrap items-center gap-x-4 gap-y-2 p-3 border-dashed border rounded-lg border-error":"relative flex flex-wrap items-center gap-x-4 gap-y-2 p-3 border-dashed border rounded-lg border-control";return a`<div class="grid content-start gap-1 min-w-0" data-campo>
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
  </div>`}function Nc({id:e,label:o,value:r,max:t,text:n}){return a`<div class="group/progress grid items-center gap-x-3 gap-y-1 [grid-template-columns:1fr_max-content]">
    <label class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]" for=${e}>${o}</label>
    <progress id=${e} class="h-1.5 w-full overflow-hidden border-0 rounded-full bg-hundido appearance-none [&::-webkit-progress-value]:rounded-full [&::-moz-progress-bar]:bg-accion [&::-webkit-progress-bar]:bg-hundido [&::-webkit-progress-value]:bg-accion" value=${r} max=${t||1}>${n}</progress>
    <span class="text-nota text-suave" aria-hidden="true">${n}</span>
  </div>`}function Jo({id:e,progress:o,failure:r}){if(o){let t=o.total?Math.round(o.sent/o.total*100):0,n=o.sent>=o.total?"Enviado; el servidor lo está guardando…":`${lo(o.sent)} de ${lo(o.total)} (${t} %)`;return a`<${Nc} id=${e} label="Enviando el archivo" value=${o.sent} max=${o.total} text=${n} />`}return r?a`<${A} ...${r.error} />
    ${r.similar.length?a`<ul class="grid gap-1 p-0 list-none" aria-label="Documentos con el mismo archivo">
            ${r.similar.map(t=>a`<li key=${t.id}><${Q} to=${`/documentos/${t.id}`}><code>${t.id}</code><//> ${t.titulo}</li>`)}
          </ul>`:null}`:null}var ph=["archivo","version","notas"];function Mc({current:e,limits:o,progress:r,failure:t,onSubmit:n,onCancel:i,onAbort:s}){let[l,p]=v({version:"",notas:""}),[d,c]=v(null),[m,f]=v({}),u=_e(),$=r!==null,g=r!==null&&r.sent>=r.total,b=vi(e),w=(C,S)=>{p(k=>({...k,[C]:S})),f(k=>k[C]?{...k,[C]:void 0}:k)},h=C=>{if(C.preventDefault(),$)return;let S=lp(l,d,o,e);f(S);let k=ph.find(F=>S[F]);k?u(`version-${k}`):d&&n(l,d)},y=C=>[`version-${C}-hint`,m[C]?`version-${C}-error`:""].filter(Boolean).join(" ");return a`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${h} noValidate>
    <${Bo}
      id="version-archivo"
      label="Archivo de la nueva versión"
      file=${d}
      onChange=${C=>{c(C),f(S=>({...S,archivo:void 0}))}}
      accept=${o.formatos.map(C=>`.${C}`).join(",")}
      hint="Reemplaza al archivo actual, que queda en el historial del vault."
      error=${m.archivo}
      disabled=${$}
    />
    <${E}
      id="version-version"
      label="Versión"
      hint=${b?`Ahora es la ${String(e)}. Vacía, pasa a la ${b}.`:`Ahora es «${String(e??"")}»: indique la nueva.`}
      error=${m.version}
    >
      <${N}
        id="version-version"
        value=${l.version}
        onInput=${C=>w("version",C)}
        placeholder=${b??""}
        maxLength=${20}
        autocomplete="off"
        invalid=${!!m.version}
        describedBy=${y("version")}
        disabled=${$}
      />
    <//>
    <${E} id="version-notas" label="Qué cambió (opcional)" hint="Se agrega a las notas de versión del documento." error=${m.notas}>
      <${se}
        id="version-notas"
        value=${l.notas}
        onInput=${C=>w("notas",C)}
        rows=${3}
        maxLength=${Wo}
        invalid=${!!m.notas}
        describedBy=${y("notas")}
        disabled=${$}
      />
    <//>
    <${Jo} id="version-progreso" progress=${r} failure=${t} />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${$}>Subir la nueva versión<//>
      <${_} variant="secondary" disabled=${g} onClick=${$?s:i}>${$?"Cancelar el envío":"Cancelar"}<//>
    </div>
  </form>`}function jc({versions:e,downloading:o,onDownload:r,onRestore:t}){return a`<${ce}
    caption="Versiones del documento"
    columns=${[{key:"version",label:"Versión",nowrap:!0,render:({version:i,index:s})=>s===0?`${i.version} (vigente)`:i.version},{key:"fecha",label:"Fecha",nowrap:!0,render:({version:i})=>Y(i.fecha)},{key:"por",label:"Por",nowrap:!0,render:({version:i})=>i.por},{key:"archivo",label:"Archivo",render:({version:i})=>a`<span class="inline-block min-w-36 wrap-anywhere">${i.archivo}</span>`},{key:"tamano",label:"Tamaño",nowrap:!0,render:({version:i})=>lo(i.tamano_bytes)},{key:"nota",label:"Nota de la versión",render:({version:i})=>i.nota??"—"},{key:"commit",label:"Commit",nowrap:!0,render:({version:i})=>a`<code>${pe(i.commit)}</code>`},{key:"actions",label:"Acciones",nowrap:!0,render:({version:i,index:s})=>a`<span class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${_} variant="secondary" size="sm" busy=${o===i.commit} onClick=${()=>r(i)}>Descargar<//>
        ${t&&s>0?a`<${_} variant="secondary" size="sm" onClick=${()=>t(i)}>Volver a esta versión<//>`:null}
      </span>`}]}
    rows=${e.map((i,s)=>({version:i,index:s}))}
    rowKey=${i=>i.version.commit}
    empty="El historial no tiene versiones de este documento."
  />`}function oo(e,o){return K(()=>{if(!e)return;let r=t=>t.preventDefault();return ho(()=>window.confirm(o)),addEventListener("beforeunload",r),()=>{ho(null),removeEventListener("beforeunload",r)}},[e,o]),()=>ho(null)}function Ne({id:e,checked:o,onChange:r,label:t,describedBy:n,disabled:i=!1}){return a`<label class="inline-flex items-center gap-2 cursor-pointer [&_input]:w-3.5 [&_input]:h-3.5 [&_input]:m-0 [&_input]:accent-accion" for=${e}>
    <input
      id=${e}
      type="checkbox"
      checked=${o}
      onChange=${s=>r(s.currentTarget.checked)}
      aria-describedby=${n}
      disabled=${i}
    />
    <span>${t}</span>
  </label>`}function Dr({id:e,query:o,results:r,exclude:t=[],busy:n,invalid:i=!1,describedBy:s,placeholder:l,notFound:p,onQuery:d,onSearch:c,onPick:m}){let f=(r??[]).filter($=>!t.includes($.id)&&$.estado!=="obsoleto"&&$.estado!=="archivado");return a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]" onKeyDown=${$=>{$.key==="Enter"&&($.preventDefault(),o.trim().length>=2&&c())}}>
      <${N} id=${e} type="search" value=${o} onInput=${d} placeholder=${l} autocomplete="off" invalid=${i} describedBy=${s} />
      <${_} variant="secondary" busy=${n} disabled=${o.trim().length<2} onClick=${()=>c()}>Buscar<//>
    </div>
    ${r&&!f.length?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${p??"La búsqueda no encontró entradas vigentes para elegir."}</p>`:f.length?a`<ul class="grid gap-1 p-0 list-none" aria-label="Encontradas">
              ${f.map($=>a`<li key=${$.id}>
                  <${_} variant="secondary" size="sm" onClick=${()=>m($.id)}>${$.id} · ${$.titulo}<//>
                </li>`)}
            </ul>`:null}
  </div>`}var co=500,br="Hay cambios sin guardar: si sale ahora, se pierden. ¿Salir de todos modos?",Fc={list:"Uno por línea.",links:"Desmarque los enlaces que quiera quitar; para agregar uno, use «Agregar un enlace»."},ch={query:"",results:void 0,busy:!1,onQuery:()=>{},onSearch:()=>{}},Zo=e=>`campo-${e}`;function zc({fields:e,draftKey:o,entryId:r,search:t=ch,busy:n,error:i,onSubmit:s,onCancel:l}){let[p]=v(()=>Object.fromEntries(e.map(R=>[R.name,ta(R)]))),[d,c]=ke(`${o}:valores`,p),m=Jl(e),[f,u]=ke(`${o}:enlace`,m[0]?.name??"afecta"),[$,g]=ke(`${o}:relaciones`,[]),[b,w]=ke(`${o}:motivo`,""),[h,y]=v({}),C=_e();oo(pi(e,p,d).length>0||$.length>0,br);let S=m.find(R=>R.name===f)??m[0],k=[...(Array.isArray(d[f])?d[f]:[]).map(R=>so(R)??R),...$.filter(R=>R.campo===f).map(R=>R.destino),...r?[r]:[]],F=R=>{if(!S)return;if(!S.people){g(D=>[...D,{campo:S.name,destino:R}]);return}let x=Zl(R);c(D=>{let oe=Array.isArray(D[S.name])?D[S.name]:[];return{...D,[S.name]:S.single?[x]:[...oe,x]}})},O=(R,x)=>{c(D=>({...D,[R]:x})),y(D=>D[R]?{...D,[R]:void 0}:D)},q=R=>{if(R.preventDefault(),n)return;let x=aa(e,d);b.trim().length>co&&(x.motivo=`Escriba hasta ${co} caracteres.`),y(x);let D=[...e.map(ne=>ne.name),"motivo"].find(ne=>x[ne]);if(D){C(Zo(D));return}let oe=$.map(({campo:ne,destino:te})=>({op:"add_relation",campo:ne,destino_id:te}));s({operaciones:[...pi(e,p,d),...oe],motivo:b.trim()})},T=(R,x=!1)=>[x?`${Zo(R)}-hint`:"",h[R]?`${Zo(R)}-error`:""].filter(Boolean).join(" ")||void 0,V=R=>{let x=Zo(R.name),D=d[R.name],oe=!!h[R.name];if(R.kind==="boolean")return a`<${Ne} key=${R.name} id=${x} checked=${D===!0} onChange=${Z=>O(R.name,Z)} label=${R.label} />`;if(R.kind==="links"||R.kind==="link"){let Z=D,ue=p[R.name],Pe=R.kind==="link"?[...new Set([...Z,...ue])]:[...new Set([...ue,...Z])];return a`<fieldset key=${R.name} class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo aria-describedby=${`${x}-hint`}>
        <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">${R.label}</legend>
        ${Pe.length?a`<div class="grid gap-1 pl-0">
                ${Pe.map((B,ie)=>a`<${Ne}
                    key=${B}
                    id=${ie?`${x}-${ie}`:x}
                    checked=${Z.includes(B)}
                    onChange=${Ce=>O(R.name,R.kind==="link"?Ce?[B]:[]:Pe.filter(ye=>ye===B?Ce:Z.includes(ye)))}
                    label=${a`<code>${so(B)??B}</code>${at(B)?` ${at(B)}`:""}`}
                  />`)}
              </div>`:a`<p class="wrap-anywhere text-nota text-tenue">${R.kind==="link"&&R.value==="desconocido"?"Desconocido.":"Sin enlaces."}</p>`}
        <p id=${`${x}-hint`} class="wrap-anywhere text-nota text-tenue">${Fc.links}</p>
      </fieldset>`}let ne=D,te=Z=>O(R.name,Z),j;if(R.kind==="choice"){let Z=(R.options??[]).map(ue=>({value:ue,label:ue||"(sin valor)"}));j=a`<${z} id=${x} value=${ne} onChange=${te} options=${Z} invalid=${oe} describedBy=${T(R.name)} />`}else R.kind==="longtext"||R.kind==="list"?j=a`<${se}
        id=${x}
        value=${ne}
        onInput=${te}
        rows=${R.kind==="list"?3:4}
        invalid=${oe}
        describedBy=${T(R.name,R.kind==="list")}
      />`:j=a`<${N}
        id=${x}
        value=${ne}
        onInput=${te}
        placeholder=${R.kind==="date"?"AAAA-MM-DD":void 0}
        autocomplete="off"
        invalid=${oe}
        describedBy=${T(R.name)}
      />`;return a`<${E} key=${R.name} id=${x} label=${R.label} hint=${R.kind==="list"?Fc.list:void 0} error=${h[R.name]}>
      ${j}
    <//>`};return a`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${q} noValidate>
    ${i?a`<${A} ...${i} />`:null}
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Un campo vacío se quita de la nota. Renombrar la entrada, moverla a otro módulo o archivarla se hace con «Proponer un cambio»: lo aprueba otro revisor o administrador.
    </p>
    ${e.map(V)}
    <fieldset class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo>
      <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">Agregar un enlace</legend>
      <div class="group/filters grid items-start gap-3 p-3.5 [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5">
        <${E} id="enlace-campo" label="Campo">
          <${z}
            id="enlace-campo"
            value=${f}
            onChange=${R=>{u(R),t.onQuery("")}}
            options=${m.map(R=>({value:R.name,label:R.label}))}
          />
        <//>
        <${E} id=${Zo("enlace")} label=${S?.people?"Buscar a la persona":"Buscar la entrada"}>
          <${Dr}
            id=${Zo("enlace")}
            query=${t.query}
            results=${t.results}
            exclude=${k}
            busy=${t.busy}
            placeholder=${S?.people?"nombre o usuario":"título o ID"}
            notFound=${S?.people?"La búsqueda no encontró personas con ese nombre.":void 0}
            onQuery=${t.onQuery}
            onSearch=${()=>t.onSearch(S?.people?{tipo:"usuario"}:{})}
            onPick=${F}
          />
        <//>
      </div>
      ${$.length?a`<ul class="grid gap-1 p-0 list-none" aria-label="Relaciones que se agregan">
              ${$.map((R,x)=>a`<li key=${`${R.campo}:${R.destino}`}>
                  ${Xe(R.campo)}: <code>${R.destino}</code>
                  <${_} variant="ghost" size="sm" onClick=${()=>g(D=>D.filter((oe,ne)=>ne!==x))}>Quitar<//>
                </li>`)}
            </ul>`:null}
    </fieldset>
    <${E} id=${Zo("motivo")} label="Motivo (opcional)" hint="Queda en el historial, con el cambio." error=${h.motivo}>
      <${N}
        id=${Zo("motivo")}
        value=${b}
        onInput=${R=>{w(R),y(x=>({...x,motivo:void 0}))}}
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
  </form>`}function er(){let[e,o]=v(null),[r,t]=v(null),n=Te(null),i=Te(!0);K(()=>()=>{i.current=!1,n.current?.abort()},[]);let s=async(p,d)=>{let c=new AbortController;n.current=c,t(null),o({sent:0,total:d.size});try{return await M.upload(p,d,(m,f)=>o({sent:m,total:f}),c.signal)}catch(m){i.current&&!c.signal.aborted&&t({error:Re(m),similar:Ht(m)});return}finally{n.current=null,i.current&&o(null)}},l=e!==null&&e.sent>=e.total;return{busy:e!==null,delivered:l,progress:e,failure:r,clear:()=>t(null),abort:()=>{l||n.current?.abort()},send:s}}function go(e,o){return[{value:"",label:o},...(e??[]).map(r=>({value:r.codigo,label:`${r.codigo} · ${r.titulo}`}))]}function Fa(e,o){return[{value:"",label:o},...(e??[]).map(r=>({value:r,label:Ge(r)}))]}var uh=["archivo","proyecto","titulo","resumen","version","fecha","revisar_el"];function Uc({initial:e,users:o,draftKey:r,projects:t,modules:n,limits:i,progress:s,failure:l,onProjectChange:p,onSubmit:d,onCancel:c,onAbort:m}){let[f,u]=ke(r&&`${r}:valores`,e),[$,g]=ke(r&&`${r}:titulado`,!1),[b]=v(()=>JSON.stringify(f)!==JSON.stringify(e)),[w,h]=v(null),[y,C]=v({}),S=_e(),k=s!==null,F=s!==null&&s.sent>=s.total,O=(x,D)=>{u(oe=>({...oe,[x]:D,...x==="proyecto"?{modulo:""}:{}})),C(oe=>oe[x]?{...oe,[x]:void 0}:oe),x==="proyecto"&&p(D)},q=x=>{h(x),C(D=>({...D,archivo:void 0,titulo:void 0})),x&&!$&&u(D=>({...D,titulo:$i(x.name)}))},T=x=>{if(x.preventDefault(),k)return;let D=sp(f,w,i);C(D);let oe=uh.find(ne=>D[ne]);oe?S(`documento-${oe}`):w&&d(f,w)},V=(x,D=!1)=>[D?`documento-${x}-hint`:"",y[x]?`documento-${x}-error`:""].filter(Boolean).join(" ")||void 0,R=[{value:"",label:f.proyecto?n?"Ninguno: es del proyecto":"Cargando los módulos…":"Elija primero el proyecto"},...(n??[]).map(x=>({value:x.id,label:`${x.codigo_modulo??x.id} · ${x.titulo}`}))];return a`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${T} noValidate>
    ${b&&!w?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">Se recuperó lo que había escrito. Vuelva a elegir el archivo: el navegador no lo conserva.</p>`:null}
    <${Bo}
      id="documento-archivo"
      label="Archivo"
      file=${w}
      onChange=${q}
      accept=${i.formatos.map(x=>`.${x}`).join(",")}
      hint=${`Se guarda tal cual. Hasta ${Math.round(i.maxBytes/(1024*1024))} MB; formatos: ${i.formatos.join(", ")}. Sin macros.`}
      error=${y.archivo}
      disabled=${k}
    />
    <div class="grid gap-4 @min-[34rem]:grid-cols-2">
    <${E} id="documento-proyecto" label="Proyecto" error=${y.proyecto}>
      <${z}
        id="documento-proyecto"
        value=${f.proyecto}
        onChange=${x=>O("proyecto",x)}
        options=${go(t,"Elija un proyecto")}
        invalid=${!!y.proyecto}
        describedBy=${V("proyecto")}
        disabled=${k}
      />
    <//>
    <${E} id="documento-modulo" label="Módulo" hint="Si el documento trata de un módulo, queda en su carpeta doc/; si no, en la del proyecto.">
      <${z}
        id="documento-modulo"
        value=${f.modulo}
        onChange=${x=>O("modulo",x)}
        options=${R}
        describedBy="documento-modulo-hint"
        disabled=${k||!f.proyecto||!n}
      />
    <//>
    </div>
    <${E} id="documento-titulo" label="Título" error=${y.titulo}>
      <${N}
        id="documento-titulo"
        value=${f.titulo}
        onInput=${x=>{g(!0),O("titulo",x)}}
        maxLength=${120}
        autocomplete="off"
        invalid=${!!y.titulo}
        describedBy=${V("titulo")}
        disabled=${k}
      />
    <//>
    <${E} id="documento-resumen" label="Resumen (opcional)" hint="Qué contiene y para qué sirve: lo leen las búsquedas." error=${y.resumen}>
      <${se}
        id="documento-resumen"
        value=${f.resumen}
        onInput=${x=>O("resumen",x)}
        rows=${4}
        maxLength=${Wo}
        invalid=${!!y.resumen}
        describedBy=${V("resumen",!0)}
        disabled=${k}
      />
    <//>
    <div class="grid gap-4 @min-[34rem]:grid-cols-2">
      <${E} id="documento-version" label="Versión" error=${y.version}>
        <${N}
          id="documento-version"
          value=${f.version}
          onInput=${x=>O("version",x)}
          maxLength=${20}
          autocomplete="off"
          invalid=${!!y.version}
          describedBy=${V("version")}
          disabled=${k}
        />
      <//>
      <${E} id="documento-fecha" label="Fecha del documento (opcional)" error=${y.fecha}>
        <${N}
          id="documento-fecha"
          type="date"
          value=${f.fecha}
          onInput=${x=>O("fecha",x)}
          invalid=${!!y.fecha}
          describedBy=${V("fecha")}
          disabled=${k}
        />
      <//>
    </div>
    <div class="grid gap-4 @min-[34rem]:grid-cols-2">
      <${E} id="documento-clase" label="Clase">
        <${z} id="documento-clase" value=${f.clase??""} onChange=${x=>O("clase",x)} options=${Na} disabled=${k} />
      <//>
      <${E}
        id="documento-confidencialidad"
        label="Quién puede verlo"
        hint="Todo documento nace interno. Para que lo vea solo el proyecto, proponga restringirlo desde su ficha: lo aprueba un revisor."
      >
        <${z} id="documento-confidencialidad" value="interna" onChange=${()=>{}} options=${Ma} describedBy="documento-confidencialidad-hint" disabled />
      <//>
      ${o?a`<${E} id="documento-responsable" label="Quién lo mantiene al día">
              <${z}
                id="documento-responsable"
                value=${f.responsable??""}
                onChange=${x=>O("responsable",x)}
                options=${fr(o,"Sin definir")}
                disabled=${k}
              />
            <//>`:null}
      <${E} id="documento-revisar_el" label="Revisar de nuevo el (opcional)" hint="Ese día aparece en Inicio y en Salud para revisarlo." error=${y.revisar_el}>
        <${N}
          id="documento-revisar_el"
          type="date"
          value=${f.revisar_el??""}
          onInput=${x=>O("revisar_el",x)}
          invalid=${!!y.revisar_el}
          describedBy=${V("revisar_el",!0)}
          disabled=${k}
        />
      <//>
    </div>
    <${Jo} id="documento-progreso" progress=${s} failure=${l} />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${k}>Registrar documento<//>
      <${_} variant="secondary" disabled=${F} onClick=${k?m:c}>${k?"Cancelar el envío":"Cancelar"}<//>
    </div>
  </form>`}var Qe=/^[A-Z0-9]{2,8}$/,mh=/^[A-Z0-9]{2,8}$/,fh=/^[a-z0-9]+(-[a-z0-9]+)*$/,gh=/^[a-z0-9-]+$/,Hc=/^\S{1,120}$/,Gc="La rama se escribe sin espacios, como master o development.";function za(e){return e.split(`
`).map(o=>o.trim()).filter(Boolean)}function Kc(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,50).replace(/-+$/g,"")||"sin-titulo"}function Qc(){return{codigo:"",nombre:"",descripcion:"",slug:"",tecnologias:"",repositorios:"",rama_principal:"",familia:"",responsable:"",area:"",criticidad:"",etapa:"activo",en_uso_desde:""}}function Wc(e){let o={};Qe.test(e.codigo.trim().toUpperCase())||(o.codigo="Use de 2 a 8 letras sin tilde o números, como ERP.");let r=e.nombre.trim();(r.length<3||r.length>113)&&(o.nombre="Escriba entre 3 y 113 caracteres.");let t=e.descripcion.trim();(t.length<10||t.length>2e3)&&(o.descripcion="Escriba entre 10 y 2000 caracteres.");let n=e.slug.trim();n&&(!fh.test(n)||n.length>60)&&(o.slug="Use minúsculas sin tilde, números y guiones, hasta 60 caracteres.");let i=e.familia.trim();i&&(!gh.test(i)||i.length>60)&&(o.familia="Use minúsculas sin tilde, números y guiones, hasta 60 caracteres.");let s=za(e.tecnologias);(s.length>30||s.some(d=>d.length>60))&&(o.tecnologias="Hasta 30, una por línea, de hasta 60 caracteres.");let l=za(e.repositorios);(l.length>30||l.some(d=>d.length>300||/\s/.test(d)))&&(o.repositorios="Hasta 30 direcciones, una por línea y sin espacios.");let p=e.rama_principal.trim();return p&&!Hc.test(p)&&(o.rama_principal=Gc),o}function Yc(e){let o=e.slug.trim(),r=e.familia.trim(),t=e.rama_principal.trim();return{codigo:e.codigo.trim().toUpperCase(),nombre:e.nombre.trim(),descripcion:e.descripcion.trim(),...o?{slug:o}:{},tecnologias:za(e.tecnologias),repositorios:za(e.repositorios),...t?{rama_principal:t}:{},...r?{familia:r}:{},...Object.fromEntries(["responsable","area","criticidad","etapa","en_uso_desde"].flatMap(n=>e[n]&&!(n==="etapa"&&e[n]==="activo")?[[n,e[n]]]:[]))}}function Xc(){return{codigo:"",titulo:"",descripcion:"",repositorio:"",rama_principal:""}}function Jc(e,o=204800,r=[]){let t={};mh.test(e.codigo.trim().toUpperCase())||(t.codigo="Use de 2 a 8 letras sin tilde o números, como CXC.");let n=e.titulo.trim();(n.length<3||n.length>120)&&(t.titulo="Escriba entre 3 y 120 caracteres."),new TextEncoder().encode(e.descripcion.trim()).length>o&&(t.descripcion=`La descripción supera los ${Math.floor(o/1024)} KB que admite una sección: acórtela.`),e.repositorio&&!r.includes(e.repositorio)&&(t.repositorio="Elija uno de los repositorios del proyecto.");let i=e.rama_principal.trim();return i&&!Hc.test(i)&&(t.rama_principal=Gc),t}function Zc(e){let o=e.descripcion.trim(),r=e.rama_principal.trim();return{codigo:e.codigo.trim().toUpperCase(),titulo:e.titulo.trim(),...o?{descripcion:o}:{},...e.repositorio?{repositorio:e.repositorio}:{},...r?{rama_principal:r}:{}}}var bh=[{key:"todos",label:"Todos"},{key:"pendientes",label:"Con pendientes"},{key:"al-dia",label:"Al día"}];function Ir(e){return e.pendientes_de_verificacion??0}function eu(e){return{proyectos:e.length,modulos:e.reduce((o,r)=>o+(r.modulos??0),0),documentos:e.reduce((o,r)=>o+(r.documentos??0),0),pendientes:e.reduce((o,r)=>o+Ir(r),0)}}function ou(e,o){return o==="pendientes"?Ir(e)>0:o==="al-dia"?Ir(e)===0:!0}function ru(e){return bh.map(o=>({...o,count:e.filter(r=>ou(r,o.key)).length}))}function Oo(e){return e.replace(/^[a-z][a-z0-9+.-]*:\/\/[^/]+\//i,"").replace(/^[^@/\s]+@[^:/\s]+:/,"").replace(/\.git$/i,"").replace(/\/+$/,"")||e}function Ua(e){return[...new Set(e.flatMap(o=>o.familia?[o.familia]:[]))].sort()}function tu(e){let[o,...r]=e.repositorios??[];return o?`${e.codigo} · ${Oo(o)}${r.length?` y ${r.length} más`:""}`:e.codigo}function Vc(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase()}function au(e,{tab:o,text:r,familia:t="",area:n="",criticidad:i=""}){let s=Vc(r.trim());return e.filter(l=>ou(l,o)&&(!t||l.familia===t)&&(!n||l.area===n)&&(!i||l.criticidad===i)&&(!s||Vc(`${l.titulo} ${l.codigo} ${l.familia??""}`).includes(s)))}var nu="documento-nuevo",ut="El archivo se está enviando: si sale ahora, el envío se cancela. ¿Salir de todos modos?",mt="El servidor ya recibió el archivo y lo está guardando: si sale ahora, no verá el resultado (revíselo después en Documentos). ¿Salir de todos modos?";function iu({params:e}){let o=Qe.test(e.proyecto??"")?e.proyecto??"":"",r=o&&Ve.test(e.modulo??"")?e.modulo??"":"",[t,n]=ke(`${nu}:proyecto`,o),i=I("/projects"),s=I("/config"),l=Ee(),p=I(ve(l?.user.role??"","admin")?"/users":null),d=I(Qe.test(t)?`/projects/${t}/modules`:null),c=er(),m=oo(c.busy,c.delivered?mt:ut),f=async(b,w)=>{let h=await c.send(dp(b,w.name),w);h&&(m(),G({kind:"ok",title:"Documento registrado",detail:`${h.id}, commit ${pe(h.commit)}`}),De(`/documentos/${h.id}`))},u=()=>{c.abort(),G({kind:"ok",title:"Envío cancelado",detail:"El documento no se registró."})},$=a`<${H} label="Preparando el formulario" />`,g=i.error??s.error;return g?$=a`<${A}
      ...${g}
      onRetry=${()=>{i.reload(),s.reload()}}
    />`:i.data&&s.data&&($=a`<${Uc}
      initial=${ip(o,r)}
      users=${p.data}
      draftKey=${nu}
      projects=${i.data}
      modules=${t&&!d.loading?d.data:void 0}
      limits=${{formatos:s.data.formatos,maxBytes:s.data.limites.maxDocumentBytes}}
      progress=${c.progress}
      failure=${c.failure}
      onProjectChange=${n}
      onSubmit=${f}
      onCancel=${()=>De("/documentos")}
      onAbort=${u}
    />`),a`<${X} title="Registrar documento">
    ${d.error?a`<${A} ...${d.error} onRetry=${d.reload} />`:null}
    ${$}
  <//>`}function su({params:e}){let o=e.id??"",r=Ve.test(o),t=Ee(),n=ve(t?.user.role??"","admin"),i=I(r?`/documents/${o}`:null),[s,l]=v("view"),p=I(r&&s==="view"?`/documents/${o}/versions`:null),d=I(s==="version"?"/config":null),c=er(),m=oo(c.busy,c.delivered?mt:ut),f=_e(),[u,$]=v(void 0),[g,b]=v(null),[w,h]=v(""),[y,C]=v(""),S=i.data,k=S?.frontmatter.tipo==="documento",F=j=>{c.clear(),l(j),f(Ze)},O=()=>{i.reload(),p.reload()},q=ae(async j=>{$(j?.commit??"vigente");try{let Z=await M.download(cp(o,j?.commit));cr(Z.blob,dt(Z.disposition)),Z.integro||G({kind:"error",title:"El archivo no coincide con el registrado",detail:"Su huella SHA-256 ya no es la que se guardó al subirlo: se cambió fuera del panel. Revíselo en Salud."})}finally{$(void 0)}}),T=async(j,Z)=>{let ue=await c.send(pp(o,j,Z.name),Z);ue&&(m(),G({kind:"ok",title:`Versión ${ue.version} subida`,detail:`Commit ${pe(ue.commit)}`}),i.reload(),F("view"))},V=()=>{c.abort(),G({kind:"ok",title:"Envío cancelado",detail:"El documento sigue con la versión que tenía."})},R=ae(async j=>{if(!S)return;let Z=await M.post(`/entries/${o}/restore`,{commit:j.commit,expected_version:S.version,motivo:w.trim()});G({kind:"ok",title:`Volvió a la versión ${j.version}`,detail:`Con su archivo, ${j.archivo}; commit ${pe(Z.commit)}.`}),O()}),x=j=>{h(""),C(""),b(j)},D=async()=>{if(!g)return;let j=w.trim();if(j.length<5||j.length>co){C(`Explique el motivo en 5 a ${co} caracteres: queda en el historial.`),f("documento-restaurar-motivo");return}await R.run(g),b(null)};if(!r)return a`<${X} title="Documento">
      <${Ae} title="No existe ese documento.">${n?a`<${Q} to="/documentos">Volver a Documentos<//>`:null}<//>
    <//>`;let oe=i.loading&&!S?a`<${H} label="Cargando el documento" />`:null;S&&!k?oe=a`<${Ae} title=${`${o} no es un documento.`}><${Q} to=${`/entradas/${o}`}>Abrir la entrada<//><//>`:S&&s==="version"?oe=d.error?a`<${A} ...${d.error} onRetry=${d.reload} />`:d.data?a`<${Mc}
            current=${S.frontmatter.version}
            limits=${{formatos:d.data.formatos,maxBytes:d.data.limites.maxDocumentBytes}}
            progress=${c.progress}
            failure=${c.failure}
            onSubmit=${T}
            onCancel=${()=>F("view")}
            onAbort=${V}
          />`:a`<${H} label="Preparando el formulario" />`:S&&(oe=a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota"><code>${S.id}</code></p>
      <${qc} entry=${S} />
      <section class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="documento-versiones">
        <${P} level=${2} id="documento-versiones">Versiones<//>
        ${p.error?a`<${A} ...${p.error} onRetry=${p.reload} />`:null}
        ${p.data?a`<${jc}
                versions=${p.data.versiones}
                downloading=${q.busy?u:void 0}
                onDownload=${q.run}
                onRestore=${n?x:void 0}
              />`:p.loading?a`<${H} label="Cargando las versiones" />`:null}
      </section>`);let ne=S&&k&&s==="view"?a`<${_} busy=${q.busy&&u==="vigente"} onClick=${()=>q.run(void 0)}>Descargar<//>
          ${n?a`<${_} variant="secondary" onClick=${()=>F("version")}>Nueva versión<//>
                  <${Q} to=${`/entradas/${o}`} variant="secondary">Editar la ficha<//>`:null}`:null,te=S?String(S.frontmatter.titulo??o):o;return a`<${X} title=${s==="version"?`Nueva versión de ${te}`:te} actions=${ne}>
    ${i.error?a`<${A} ...${i.error} onRetry=${i.reload} />`:null}
    ${oe}
    <${Se}
      id="documento-restaurar"
      open=${g!==null}
      title="¿Volver a esta versión?"
      description=${g?`El documento vuelve a la versión ${g.version} (${Y(g.fecha)}) con su archivo, ${g.archivo}. Es un cambio nuevo: el historial conserva todo.`:""}
      confirmLabel="Restaurar"
      busy=${R.busy}
      onConfirm=${D}
      onCancel=${()=>b(null)}
    >
      <${E} id="documento-restaurar-motivo" label="Motivo" error=${y}>
        <${se}
          id="documento-restaurar-motivo"
          value=${w}
          onInput=${j=>{h(j),C("")}}
          rows=${3}
          maxLength=${co}
          invalid=${!!y}
          describedBy=${y?"documento-restaurar-motivo-error":void 0}
          required
        />
      <//>
    <//>
  <//>`}function Do(e,o,r,t){K(()=>{if(e===void 0)return;let n=fp(o,r,e);n!==o&&t(n)},[e,o])}var Va=new Map;function Co(e,o,r){let[t,n]=v(()=>{let s=Va.has(e)?Va.get(e):o;if(!r)return s;let l=r(s);return Va.set(e,l),l});return[t,s=>{Va.set(e,s),n(s)}]}var Ha=50,du=200,lu={proyecto:"",modulo:"",q:"",orden:""},pu=["proyecto","modulo","q","orden"],$h=[{value:"",label:"Lo más reciente primero"},{value:"antiguo",label:"Lo más antiguo primero"}];function vh(e,o){let r=new URLSearchParams({limit:String(Ha),orden:e.orden==="antiguo"?"antiguo":"reciente"});return o&&r.set("cursor",String(o)),e.proyecto&&r.set("project",e.proyecto),e.modulo&&r.set("modulo",e.modulo),e.q.trim()&&r.set("q",e.q.trim()),`/documents?${r}`}function hh(e){let o=Qe.test(e.proyecto??"")?e.proyecto??"":"",r={proyecto:o,modulo:o&&Ve.test(e.modulo??"")?e.modulo??"":"",q:(e.q??"").trim().slice(0,du),orden:e.orden==="antiguo"?"antiguo":""};return pu.some(t=>r[t])?r:void 0}function _h(e){let o={};for(let r of pu)e[r]&&(o[r]=e[r]);return o}function cu({params:e={}}){let[o,r]=Co("documentos",{filters:lu,offset:0},g=>{let b=hh(e);return b?{filters:b,offset:0}:g}),{filters:t}=o,[n,i]=v(t.q),s=I("/projects"),l=I(Qe.test(t.proyecto)?`/projects/${t.proyecto}/modules`:null),p=I(vh(t,o.offset));Do(p.data?.total,o.offset,Ha,g=>r({filters:t,offset:g}));let d=g=>{r({filters:g,offset:0}),Kt("/documentos",_h(g))},c=g=>{g.preventDefault(),d({...t,q:n.trim()})},m=()=>{i(""),d(lu)},f=t.proyecto&&!l.loading?l.data??[]:[],u=[{value:"",label:t.proyecto?l.loading?"Cargando los módulos…":"Todos":"Elija un proyecto"},...f.map(g=>({value:g.id,label:`${g.codigo_modulo??g.id} · ${g.titulo}`}))],$=a`<${Q} to=${Lo("/documentos/nuevo",{proyecto:t.proyecto,modulo:t.modulo})} variant="primary">Registrar documento<//>`;return a`<${X}
    help=${Fe("/documentos")} title="Documentos" actions=${$}>
    <form class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="search" aria-label="Buscar documentos" onSubmit=${c}>
      <${E} id="documentos-q" label="Buscar" hint="Palabras del título, del nombre del archivo o del resumen.">
        <${N}
          id="documentos-q"
          type="search"
          value=${n}
          onInput=${i}
          placeholder="manual de cobranza"
          maxLength=${du}
          autocomplete="off"
          describedBy="documentos-q-hint"
        />
      <//>
      <${E} id="documentos-proyecto" label="Proyecto">
        <${z}
          id="documentos-proyecto"
          value=${t.proyecto}
          onChange=${g=>d({...t,proyecto:g,modulo:""})}
          options=${go(s.data,"Todos")}
        />
      <//>
      <${E} id="documentos-modulo" label="Módulo">
        <${z}
          id="documentos-modulo"
          value=${t.modulo}
          onChange=${g=>d({...t,modulo:g})}
          options=${u}
          disabled=${!t.proyecto||l.loading}
        />
      <//>
      <${E} id="documentos-orden" label="Orden" wide>
        <${z} id="documentos-orden" value=${t.orden} onChange=${g=>d({...t,orden:g})} options=${$h} />
      <//>
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${_} type="submit">Buscar<//>
        <${_} variant="secondary" disabled=${!Object.values(t).some(Boolean)&&!n} onClick=${m}>Quitar los filtros<//>
      </div>
    </form>
    ${s.error?a`<${A} ...${s.error} onRetry=${s.reload} />`:null}
    ${l.error?a`<${A} ...${l.error} onRetry=${l.reload} />`:null}
    ${p.error?a`<${A} ...${p.error} onRetry=${p.reload} />`:null}
    ${p.data?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${W(p.data.total,"documento","documentos")}</p>
            <${ja} documents=${p.data.documentos} />
            ${p.data.total>Ha?a`<${po}
                    offset=${o.offset}
                    limit=${Ha}
                    total=${p.data.total}
                    busy=${p.loading}
                    onChange=${g=>r({filters:t,offset:g})}
                  />`:null}`:p.loading?a`<${H} label="Cargando los documentos" />`:null}
  <//>`}var yh={verificada:{tone:"ok",label:"Verificada"},"sin-verificar":{tone:"warn",label:"Sin verificar"},devuelta:{tone:"danger",label:"Devuelta"},catalogo:{tone:"info",label:"Catálogo"},referencia:{tone:"neutral",label:"Referencia"}};function uu({value:e}){let o=typeof e=="string"?yh[e]:void 0;return o?a`<${J} tone=${o.tone} dot>${o.label}<//>`:typeof e=="string"&&e?e:"—"}var xh=[{key:"entrada",label:"Entrada",render:e=>a`<${Ke} mark=${a`<${Eo} type=${e.tipo} />`} to=${`/entradas/${e.id}`} title=${e.titulo} id=${e.id} detail=${e.fragmento} />`},{key:"tipo",label:"Tipo",nowrap:!0,render:e=>Ge(e.tipo)},{key:"proyecto",label:"Proyecto",nowrap:!0,render:e=>e.proyecto??"—"},{key:"estado",label:"Estado",nowrap:!0,render:e=>a`<${xo} value=${e.estado} />`},{key:"verificacion",label:"Verificación",nowrap:!0,render:e=>a`<${So} value=${e.verificacion} />`},{key:"actualizado",label:"Actualizada",nowrap:!0,render:e=>qe(e.actualizado)}],wh={key:"confianza",label:"Confianza",nowrap:!0,render:e=>a`<${uu} value=${e.confianza} />`};function ft({entries:e,caption:o="Entradas",empty:r="No hay entradas con esos filtros.",verification:t=!0,confidence:n=!1,action:i}){let s=xh.filter(l=>t||l.key!=="verificacion").map(l=>n&&l.key==="verificacion"?wh:l);return i&&s.push({key:"accion",label:i.label,nowrap:!0,render:i.render}),a`<${ce} caption=${o} columns=${s} rows=${e} rowKey=${l=>l.id} empty=${r} />`}var kh="Cargando las entradas…";function Eh(e,o,r){return r?o<=e?W(e,"resultado","resultados"):`${e?`${W(e,"resultado","resultados")} con todas las palabras y`:"Ningún resultado con todas las palabras;"} ${o-e} con la mayoría de ellas`:W(e,"entrada","entradas")}function mu({data:e,loading:o,searching:r,offset:t,limit:n,onPage:i}){if(!e)return o?a`<${H} label="Cargando las entradas" />`:null;let s=e.results??e.entries??[],l=Eh(e.total,s.length,r);return a`<div class="group/results group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-busy=${o?"true":void 0}>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${o?kh:l}</p>
    <${ft} entries=${s} confidence=${r} />
    ${e.total>n?a`<${po} offset=${t} limit=${n} total=${e.total} busy=${o} onChange=${i} />`:null}
  </div>`}var fu={value:"*",label:"Todos, también las tablas"},Br={q:"",proyecto:"",familia:"",tipo:"",excluir:"",modulo:"",estado:"",etiqueta:"",desde:"",orden:"",verificacion:"",autor:""},gu=["vigente","borrador","obsoleto","archivado","reportado","en-analisis","resuelto","descartado","propuesta","aceptada","reemplazada","rechazada"],bu=[{value:"",label:"Actualizadas primero"},{value:"creado",label:"Creadas primero"},{value:"titulo",label:"Por título"}],Ga=[{value:"fix,funcionalidad,opcion-nueva",label:"Cambios (fix, funcionalidad y opción nueva)"},{value:"fix,funcionalidad,decision,conocimiento,opcion-nueva,arquitectura",label:"Conocimiento (todos sus tipos)"},{value:"proyecto,modulo,opcion,documento",label:"Catálogo (proyecto, módulo, opción y documento)"}],$u=/^\d{4}-\d{2}-\d{2}$/,vu=Object.keys(Br);function hu(e,o,r=[]){let t={...Br,...e},n=new URLSearchParams({limit:String(50)});o&&n.set("cursor",String(o)),t.proyecto&&n.set("project",t.proyecto),t.familia&&n.set("familia",t.familia);let i=t.tipo.split(",");t.tipo?t.tipo!=="*"&&n.set("tipo",t.excluir&&r.length?r.filter(l=>!i.includes(l)).join(","):t.tipo):n.set("excluir_tipo","tabla"),t.modulo&&n.set("modulo",t.modulo),t.estado&&n.set("estado",t.estado),t.etiqueta.trim()&&n.set("tags",t.etiqueta.trim());let s=t.q.trim();return s?(n.set("q",s),`/entries/search?${n}`):(t.verificacion&&n.set("verificacion",t.verificacion),t.autor.trim()&&n.set("autor",t.autor.trim()),$u.test(t.desde)&&n.set("actualizado_desde",t.desde),t.orden&&n.set("orden",t.orden),`/entries?${n}`)}function _u(e){let o={};for(let r of vu)e[r]&&(o[r]=e[r]);return o}function yu(e){let o=vu.filter(r=>typeof e[r]=="string"&&e[r]!=="");if(o.length)return{...Br,...Object.fromEntries(o.map(r=>[r,e[r]]))}}function xu(e){return e.desde&&!$u.test(e.desde)?{desde:"Escriba la fecha como AAAA-MM-DD."}:{}}function wu(e){return!!(e.modulo||e.excluir||e.familia||e.autor||e.verificacion||e.etiqueta||e.desde||e.orden)}var Sh=[{value:"",label:"Todas"},{value:"pendiente",label:"Pendientes (como la cola)"},{value:"verificado",label:"Verificadas"},{value:"devuelta",label:"Devueltas a su autor"},{value:"no-verificable",label:"No verificables"}],Ch=[{value:"",label:"Todos"},...gu.map(e=>({value:e,label:e}))];function Th(e){return Object.values(e).some(Boolean)}var Su="Escriba al menos 2 caracteres, o deje el campo vacío para ver la lista.";function Rh(e,o,r={}){let t=o?.trim()??"",n=yu({...r,q:t.length>=2?t:""});return n?{filters:n,offset:0}:e}function Cu({params:e={}}){let[o,r]=Co("entradas",{filters:Br,offset:0},k=>Rh(k,e.q,e)),t=(e.q?.trim()??"").length===1,[n,i]=v({q:t?e.q?.trim()??"":o.filters.q,autor:o.filters.autor,etiqueta:o.filters.etiqueta,desde:o.filters.desde}),[s,l]=v(t?{q:Su}:{}),p=I("/projects"),d=I("/config"),{filters:c}=o,m=I(c.proyecto?`/projects/${c.proyecto}/modules`:null),f=I(hu(c,o.offset,d.data?.tipos??[]));Do(f.data?.total,o.offset,50,k=>r({filters:c,offset:k}));let u=k=>{r({filters:k,offset:0}),Kt("/entradas",_u(k))},$=(k,F)=>{i({...n,[k]:F}),l({...s,[k]:""})},g=k=>{k.preventDefault();let F={...c,q:n.q.trim(),autor:n.autor.trim(),etiqueta:n.etiqueta.trim(),desde:n.desde.trim()},O={...xu(F),...F.q.length===1?{q:Su}:{}};l(O),!Object.values(O).some(Boolean)&&(u(F),f.reload())},b=()=>{i({q:"",autor:"",etiqueta:"",desde:""}),l({}),u(Br)},w=Ua(p.data??[]),h=c.q!=="",y=[{value:"",label:c.proyecto?"Todos":"Elija un proyecto"},...(m.data??[]).map(k=>({value:k.id,label:`${k.codigo_modulo??k.id} · ${k.titulo}`}))],C=a`<${Q} to="/entradas/eliminadas" variant="secondary">Eliminadas<//>
    <${Q} to=${Lo("/entradas/nueva",{proyecto:c.proyecto})} variant="primary">Nueva entrada<//>`,S=(k,F=!1)=>[s[k]?`entradas-${k}-error`:"",F?"entradas-nota":""].filter(Boolean).join(" ")||void 0;return a`<${X}
    help=${Fe("/entradas")} title="Entradas" actions=${C}>
    <form class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="search" aria-label="Buscar entradas" onSubmit=${g}>
      <${E} id="entradas-q" label="Buscar" error=${s.q} wide>
        <${N}
          id="entradas-q"
          type="search"
          value=${n.q}
          onInput=${k=>$("q",k)}
          placeholder="cobro duplicado"
          maxLength=${500}
          autocomplete="off"
          invalid=${!!s.q}
          describedBy=${S("q",!0)}
        />
      <//>
      <${E} id="entradas-proyecto" label="Proyecto">
        <${z}
          id="entradas-proyecto"
          value=${c.proyecto}
          onChange=${k=>u({...c,proyecto:k,familia:"",modulo:""})}
          options=${go(p.data,"Todos")}
        />
      <//>
      <${E} id="entradas-tipo" label="Tipo" wide>
        <${z}
          id="entradas-tipo"
          value=${c.tipo}
          onChange=${k=>u({...c,tipo:k,excluir:k&&k!=="*"?c.excluir:""})}
          options=${[...Fa(d.data?.tipos,"Todos menos las tablas del mapa"),fu,...Ga]}
        />
      <//>
      <${E} id="entradas-estado" label="Estado">
        <${z} id="entradas-estado" value=${c.estado} onChange=${k=>u({...c,estado:k})} options=${Ch} />
      <//>
      <div class="flex flex-wrap items-center gap-x-4 gap-y-3 [grid-column:1_/_-1]">
      <details class="open:basis-full [&>div]:grid [&>div]:items-start [&>div]:gap-3 [&>summary]:w-fit [&>div]:mt-3 [&>summary]:text-nota [&>summary]:font-medium [&>summary]:text-accion [&>div]:animate-cae [&>div]:[grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))]" open=${wu(c)}>
        <summary>Más filtros: módulo, familia, autor, verificación, etiqueta, fecha y orden</summary>
        <div>
          <${E} id="entradas-modulo" label="Módulo">
            <${z}
              id="entradas-modulo"
              value=${c.modulo}
              onChange=${k=>u({...c,modulo:k})}
              options=${y}
              disabled=${!c.proyecto}
            />
          <//>
          <div class="flex items-center min-h-8.5 self-end">
            <${Ne}
              id="entradas-excluir"
              checked=${c.excluir==="1"}
              disabled=${!c.tipo||c.tipo==="*"}
              onChange=${k=>u({...c,excluir:k?"1":""})}
              label="Todos menos el tipo elegido"
            />
          </div>
          ${w.length?a`<${E} id="entradas-familia" label="Familia" hint="Todos los proyectos de la familia, como los forks de un mismo producto.">
                  <${z}
                    id="entradas-familia"
                    value=${c.familia??""}
                    onChange=${k=>u({...c,familia:k,proyecto:"",modulo:""})}
                    options=${[{value:"",label:"Todas"},...w.map(k=>({value:k,label:k}))]}
                    describedBy="entradas-familia-hint"
                  />
                <//>`:null}
          <${E} id="entradas-autor" label="Autor">
            <${N}
              id="entradas-autor"
              value=${h?"":n.autor}
              onInput=${k=>$("autor",k)}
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
              onChange=${k=>u({...c,verificacion:k})}
              options=${Sh}
              describedBy="entradas-nota"
              disabled=${h}
            />
          <//>
          <${E} id="entradas-etiqueta" label="Etiqueta" error=${s.etiqueta}>
            <${N}
              id="entradas-etiqueta"
              value=${n.etiqueta}
              onInput=${k=>$("etiqueta",k)}
              placeholder="cobranza"
              maxLength=${60}
              autocomplete="off"
            />
          <//>
          <${E} id="entradas-desde" label="Actualizadas desde" error=${s.desde}>
            <${N}
              id="entradas-desde"
              value=${n.desde}
              onInput=${k=>$("desde",k)}
              placeholder="AAAA-MM-DD"
              maxLength=${10}
              autocomplete="off"
              invalid=${!!s.desde}
              describedBy=${S("desde",!0)}
              disabled=${h}
            />
          <//>
          <${E} id="entradas-orden" label="Orden">
            <${z}
              id="entradas-orden"
              value=${h?"":c.orden}
              onChange=${k=>u({...c,orden:k})}
              options=${bu}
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
        <${_} variant="secondary" disabled=${!Th(c)&&!n.q&&!n.autor&&!n.etiqueta&&!n.desde} onClick=${b}>Quitar los filtros<//>
      </span>
      </div>
    </form>
    ${p.error?a`<${A} ...${p.error} onRetry=${p.reload} />`:null}
    ${d.error?a`<${A} ...${d.error} onRetry=${d.reload} />`:null}
    ${f.error?a`<${A} ...${f.error} onRetry=${f.reload} />`:null}
    <${mu}
      data=${f.data}
      loading=${f.loading}
      searching=${h}
      offset=${o.offset}
      limit=${50}
      onPage=${k=>r({filters:c,offset:k})}
    />
  <//>`}function Tu({rows:e,onRestore:o}){let r=[{key:"entrada",label:"Entrada",render:t=>a`<strong>${t.titulo}</strong><br /><code>${t.id}</code>`},{key:"tipo",label:"Tipo",nowrap:!0,render:t=>Ge(t.tipo)},{key:"eliminada",label:"Eliminada",nowrap:!0,render:t=>a`${Y(t.eliminada_en)}<br /><span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${t.eliminada_por}</span>`},{key:"motivo",label:"Motivo",render:t=>a`${t.motivo??"—"}${t.propuesta?a`<br /><${Q} to=${`/propuestas/${t.propuesta}`}>${t.propuesta}<//>`:null}`},...o?[{key:"accion",label:"Acción",nowrap:!0,render:t=>a`<${_} variant="secondary" size="sm" onClick=${()=>o(t)}>Restaurar<//>`}]:[]];return a`<${ce}
    caption="Entradas eliminadas"
    columns=${r}
    rows=${e}
    rowKey=${t=>t.id}
    empty="No hay entradas eliminadas en estas páginas."
  />`}var Ah=20,Li=500;function Ru({params:e={}}){let o=Ee(),r=ve(o?.user.role??"","admin"),[t,n]=v(e.proyecto??""),[i,s]=v({key:"",rows:[],next:void 0}),[l,p]=v(null),[d,c]=v(""),[m,f]=v(""),u=_e(),$=I("/projects"),g=`/entries/deleted?${new URLSearchParams({limit:String(Ah),...t?{project:t}:{}})}`,b=I(g),w=`${g}@${b.data?.results[0]?.commit??""}`,h=i.key===w?i:{key:w,rows:[],next:b.data?.next_cursor},y=ae(async()=>{if(!h.next)return;let O=await M.get(`${g}&cursor=${h.next}`);s({key:w,rows:[...h.rows,...O.results],next:O.next_cursor})}),C=ae(async O=>{let q=await M.post(`/entries/${O.id}/restore`,{motivo:d.trim()});G({kind:"ok",title:`${O.id} restaurada`,detail:`Commit ${pe(q.commit??"")}`}),s({key:"",rows:[],next:void 0}),b.reload()}),S=O=>{c(""),f(""),p(O)},k=async()=>{if(!l)return;let O=d.trim();if(O.length<5||O.length>Li){f(`Explique el motivo en 5 a ${Li} caracteres: queda en el historial.`),u("eliminada-motivo");return}await C.run(l),p(null)},F=b.data?[...b.data.results,...h.rows]:[];return a`<${X} title="Entradas eliminadas">
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Lo que se eliminó de la base, de lo más reciente a lo más antiguo, con quién lo eliminó, cuándo y el motivo de la propuesta que lo hizo. ${r?"Restaurar devuelve la entrada como estaba antes de eliminarse; un documento vuelve con su archivo.":"Restaurar lo hace el administrador."}
    </p>
    <div class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${E} id="eliminadas-proyecto" label="Proyecto">
        <${z} id="eliminadas-proyecto" value=${t} onChange=${n} options=${go($.data,"Todos")} />
      <//>
    </div>
    ${b.error?a`<${A} ...${b.error} onRetry=${b.reload} />`:null}
    ${b.data?a`<${Tu} rows=${F} onRestore=${r?S:void 0} />`:b.loading?a`<${H} label="Cargando lo eliminado" />`:null}
    ${h.next?a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} variant="secondary" busy=${y.busy} onClick=${()=>y.run()}>Ver más<//></div>`:null}
    <${Se}
      id="restaurar-eliminada"
      open=${l!==null}
      title=${l?`¿Restaurar ${l.id}?`:""}
      description="Vuelve como estaba antes de eliminarse, en su lugar de siempre. Es un cambio nuevo: el historial conserva todo."
      confirmLabel="Restaurar"
      busy=${C.busy}
      onConfirm=${k}
      onCancel=${()=>p(null)}
    >
      <${E} id="eliminada-motivo" label="Motivo" error=${m}>
        <${se}
          id="eliminada-motivo"
          value=${d}
          onInput=${O=>{c(O),f("")}}
          rows=${3}
          maxLength=${Li}
          invalid=${!!m}
          describedBy=${m?"eliminada-motivo-error":void 0}
          required
        />
      <//>
    <//>
  <//>`}var Au=5,Ka=120,Lu=30,Pu={fix:"estado_cambio",funcionalidad:"estado_cambio",decision:"estado_decision"},Or={estado_cambio:["reportado","en-analisis","resuelto","descartado"],estado_decision:["propuesta","aceptada","reemplazada","rechazada"]},Lh={repositorio:"Escriba la URL del repositorio: un cambio resuelto lleva su evidencia.",rama:"Escriba la rama en la que está el commit.",commits:"Escriba al menos un commit, uno por línea; sin un commit subido, el estado real es en-analisis."},Bu=["fix","funcionalidad","opcion-nueva"],Ph={conocimiento:{subtipo:"hallazgo"}};function Ou(e){return e.filter(o=>o!=="modulo")}function Qa(e){return{modulo:e==="opcion"?"required":e==="opcion-nueva"?"none":"optional",...Pu[e]?{estado:Pu[e]}:{},afecta:Bu.includes(e),opcion:e==="opcion-nueva"}}function bt(e){return ra(e,{confidencialidad:"interna",...Ph[e]??{}}).filter(o=>!ni.includes(o.name))}function Pi(e,o,r=""){return{proyecto:e,tipo:o,titulo:"",modulo:r,opcion:"",estado:"",afecta:Bu.includes(o)?r:"",relacionados:"",campos:Object.fromEntries(bt(o).map(t=>[t.name,ta(t)])),secciones:{},allow_similar:!1,parecida:"",distinta_porque:""}}function qu(e,o){let r=Pi(e.proyecto,o);return{...e,tipo:o,estado:r.estado,campos:r.campos}}function gt(e){return e.split(`
`).map(o=>o.trim()).filter(Boolean)}function Du(e){if(e.length>Lu)return`Escriba hasta ${Lu} IDs.`;let o=e.find(r=>!Ve.test(r));return o?`«${o}» no es el ID de una entrada: escriba uno por línea, como MOD-ERP-CXC.`:void 0}function Nu(e,{types:o,sections:r,maxBodyBytes:t,similar:n=[]}){let i={},s=Qa(e.tipo);Qe.test(e.proyecto)||(i.proyecto="Elija el proyecto."),o.includes(e.tipo)||(i.tipo="Elija el tipo de entrada.");let l=e.titulo.trim();(l.length<Au||l.length>Ka)&&(i.titulo=`Escriba un título de ${Au} a ${Ka} caracteres.`),s.modulo==="required"&&!e.modulo&&(i.modulo="Elija el módulo: una opción pertenece a uno.");let p=e.opcion.trim();if(s.opcion&&!(p.startsWith("OPC-")&&Ve.test(p))&&(i.opcion="Escriba el ID de la opción, como OPC-ERP-CXC-ANTICIPOS."),s.estado&&!Or[s.estado].includes(e.estado)&&(i.estado="Elija el estado."),s.estado==="estado_cambio"&&e.estado==="resuelto")for(let[u,$]of Object.entries(Lh)){let g=e.campos[u];(typeof g!="string"||!g.trim())&&(i[u]=$)}let d=e.campos.rama;typeof d=="string"&&/\s/.test(d.trim())&&(i.rama="La rama se escribe sin espacios, como master o feature/cobros.");let c=gt(e.afecta),m=Du(c);m?i.afecta=m:s.afecta&&!c.length&&(i.afecta="Escriba al menos un módulo u opción que afecta, como MOD-ERP-CXC.");let f=Du(gt(e.relacionados));f&&(i.relacionados=f),Object.assign(i,aa(bt(e.tipo),e.campos));for(let u of r){let $=e.secciones[u]??"";if($.length>2e5||t!==void 0&&new TextEncoder().encode($).length>t){i.secciones=`«${u}» es demasiado larga: acórtela.`;break}}return Object.assign(i,Dh(e,n)),i}var Iu=20;function Dh(e,o){if(!e.allow_similar||!o.some(t=>t.motivos?.length))return{};let r=e.parecida??"";return r?r==="distinta"&&(e.distinta_porque??"").trim().length<Iu?{distinta_porque:`Diga por qué no es la misma: ${Iu} caracteres o más.`}:{}:{parecida:"Elija con cuál se relaciona, o diga que es distinta."}}function Ih(e){let o=e.parecida??"";return o==="distinta"?{distinta_porque:(e.distinta_porque??"").trim()}:Ve.test(o)?{relacionada_con:o}:!0}function Wa(e){let o={incidencia:"misma incidencia",commits:"commits en común",titulo:"título parecido"};return(e??[]).map(r=>o[r]??r).join(", ")}function Bh(e,o){if(typeof o=="boolean")return o||void 0;if(e.kind==="link")return Array.isArray(o)?o[0]:void 0;if(o===void 0||Array.isArray(o))return o;if(e.kind==="list"){let r=gt(o);return r.length?r:void 0}return o.trim()||void 0}function Di(e,o){let r=Qa(e.tipo),t={};for(let l of bt(e.tipo)){let p=Bh(l,e.campos[l.name]);p!==void 0&&(t[l.name]=p)}r.opcion&&(t.opcion=e.opcion.trim());let n=Object.fromEntries(o.flatMap(l=>e.secciones[l]?.trim()?[[l,e.secciones[l]]]:[])),i=gt(e.afecta),s=gt(e.relacionados);return{project:e.proyecto,tipo:e.tipo,titulo:e.titulo.trim(),...r.modulo!=="none"&&e.modulo?{modulo:e.modulo}:{},...r.estado?{estado:e.estado}:{},...i.length?{afecta:i}:{},...s.length?{relacionados:s}:{},...Object.keys(t).length?{campos:t}:{},...Object.keys(n).length?{secciones:n}:{},...e.allow_similar?{allow_similar:Ih(e)}:{}}}function Mu(e,o,r){let{project:t,...n}=Di(e,o);return{project:t,tipo_cambio:"crear",nueva_entrada:n,motivo:r.trim()}}function Ii(e){let[o="",r=""]=e.split(".");return o==="campos"&&r?r:o==="estado_cambio"||o==="estado_decision"?"estado":o}function Ya({label:e,items:o}){return o.length?a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <p class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">${e}</p>
    <ul class="grid gap-1 p-0 list-none">
      ${o.map(r=>{let t=Wa(r.motivos);return a`<li key=${r.id}><${Ie} id=${r.id} /> ${r.titulo}${t?a` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">(${t})</span>`:null}</li>`})}
    </ul>
  </div>`:null}var Oh={},qh={query:"",results:void 0,busy:!1,onQuery:()=>{},onSearch:()=>{}},Nh={estado_cambio:"Lo que se sabe hoy: reportado (sin arreglo), en-analisis (en curso o sin probar), resuelto (con commit subido y pruebas: pide repositorio, rama y commits) o descartado. Verificada la marca una persona en la cola de verificación.",estado_decision:"Propuesta (en discusión), aceptada, reemplazada por otra o rechazada."},qr=e=>["proyecto","tipo","titulo","modulo","opcion","estado","afecta","relacionados","parecida","distinta_porque"].includes(e)?`entrada-${e}`:`entrada-campo-${e}`;function ju({initial:e,draftKey:o,projects:r,modules:t,types:n,sectionsOf:i,maxBodyBytes:s,busy:l,error:p,fieldErrors:d=Oh,similar:c=[],search:m=qh,onProjectChange:f,onSubmit:u,onCancel:$}){let[g,b]=ke(`${o}:valores`,e),[w,h]=ke(`${o}:seccion`,""),[y,C]=v({}),[S,k]=v(""),F=_e();oo(JSON.stringify(g)!==JSON.stringify(e),br),K(()=>{Object.keys(d).length&&C(B=>({...B,...d}))},[d]);let O=Qa(g.tipo),q=g.tipo?bt(g.tipo):[],T=i[g.tipo]??[],V=T.includes(w)?w:T[0]??"",R=B=>C(ie=>ie[B]?{...ie,[B]:void 0}:ie),x=(B,ie)=>{b(Ce=>B==="tipo"?qu(Ce,String(ie)):{...Ce,[B]:ie}),R(B),B==="proyecto"&&(b(Ce=>({...Ce,modulo:""})),f(String(ie)))},D=(B,ie)=>{b(Ce=>({...Ce,campos:{...Ce.campos,[B]:ie}})),R(B)},oe=B=>{if(B.preventDefault(),l)return;let ie=Nu(g,{types:n,sections:T,maxBodyBytes:s,similar:c});C(ie);let ye=["parecida","distinta_porque","proyecto","tipo","titulo","modulo","opcion","estado","afecta","relacionados",...q.map(me=>me.name)].find(me=>ie[me]);ye?F(qr(ye)):ie.secciones?F("entrada-seccion-contenido"):u(g)},ne=(B,ie=!1)=>[ie?`${qr(B)}-hint`:"",y[B]?`${qr(B)}-error`:""].filter(Boolean).join(" ")||void 0,te=B=>{let ie=qr(B.name),Ce=g.campos[B.name];if(B.kind==="boolean")return a`<${Ne} key=${B.name} id=${ie} checked=${Ce===!0} onChange=${L=>D(B.name,L)} label=${B.label} />`;let ye=typeof Ce=="string"?Ce:"",me=L=>D(B.name,L),He=!!y[B.name],$o;if(B.kind==="choice"){let L=(B.options??[]).map(re=>({value:re,label:re||"(sin valor)"}));$o=a`<${z} id=${ie} value=${ye} onChange=${me} options=${L} invalid=${He} describedBy=${ne(B.name)} />`}else B.kind==="list"||B.kind==="longtext"?$o=a`<${se} id=${ie} value=${ye} onInput=${me} rows=${3} invalid=${He} describedBy=${ne(B.name,B.kind==="list")} />`:$o=a`<${N}
        id=${ie}
        value=${ye}
        onInput=${me}
        placeholder=${B.kind==="date"?"AAAA-MM-DD":void 0}
        autocomplete="off"
        invalid=${He}
        describedBy=${ne(B.name)}
      />`;let vo=B.value===void 0?`${B.label} (opcional)`:B.label;return a`<${E} key=${B.name} id=${ie} label=${vo} hint=${B.kind==="list"?"Uno por línea.":void 0} error=${y[B.name]}>
      ${$o}
    <//>`},j=(B,ie,Ce)=>a`<${Dr}
    id=${qr(B)}
    query=${S===B?m.query:""}
    results=${S===B?m.results:void 0}
    exclude=${ie}
    busy=${S===B&&m.busy}
    placeholder="título o ID"
    invalid=${!!y[B]}
    describedBy=${ne(B,!0)}
    onQuery=${ye=>{k(B),m.onQuery(ye)}}
    onSearch=${()=>m.onSearch({...g.proyecto?{project:g.proyecto}:{},...B==="opcion"?{tipo:"opcion"}:{}})}
    onPick=${Ce}
  />`,Z=(B,ie,Ce)=>{let ye=g[B].split(`
`).map(me=>me.trim()).filter(Boolean);return a`<${E} id=${qr(B)} label=${Ce?ie:`${ie} (opcional)`} hint="Búsquela por su título o su ID y elíjala." error=${y[B]}>
      ${j(B,ye,me=>x(B,[...ye,me].join(`
`)))}
      ${ye.length?a`<ul class="grid gap-1 p-0 list-none" aria-label=${ie}>
              ${ye.map(me=>a`<li key=${me}>
                  <code>${me}</code>
                  <${_} variant="ghost" size="sm" onClick=${()=>x(B,ye.filter(He=>He!==me).join(`
`))}>Quitar<//>
                </li>`)}
            </ul>`:null}
    <//>`},ue=[{value:"",label:g.proyecto?t?O.modulo==="required"?"Elija el módulo":"Ninguno: es del proyecto":"Cargando los módulos…":"Elija primero el proyecto"},...(t??[]).map(B=>({value:B.id,label:`${B.codigo_modulo??B.id} · ${B.titulo}`}))],Pe=B=>!!g.secciones[B]?.trim();return a`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${oe} noValidate>
    ${p?a`<${A} ...${p} />`:null}
    <${Ya} label="Entradas parecidas" items=${c} />
    ${c.length||g.allow_similar?a`<${Ne}
            id="entrada-parecidas"
            checked=${g.allow_similar}
            onChange=${B=>x("allow_similar",B)}
            label="Crearla aunque haya entradas parecidas"
          />`:null}
    ${g.allow_similar&&c.length?a`<${E} id="entrada-parecida" label="Cómo se relaciona con las parecidas" error=${y.parecida}>
            <${z}
              id="entrada-parecida"
              value=${g.parecida??""}
              onChange=${B=>x("parecida",B)}
              options=${[{value:"",label:"Elija una"},...c.map(B=>({value:B.id,label:`Se relaciona con ${B.id}${B.motivos?.length?` (${Wa(B.motivos)})`:""}`})),{value:"distinta",label:"Es distinta de todas"}]}
              invalid=${!!y.parecida}
              describedBy=${ne("parecida")}
            />
          <//>`:null}
    ${g.allow_similar&&g.parecida==="distinta"?a`<${E} id="entrada-distinta_porque" label="Por qué no es la misma" hint="Queda en el historial de la entrada." error=${y.distinta_porque}>
            <${se}
              id="entrada-distinta_porque"
              value=${g.distinta_porque??""}
              onInput=${B=>x("distinta_porque",B)}
              rows=${2}
              invalid=${!!y.distinta_porque}
              describedBy=${ne("distinta_porque",!0)}
            />
          <//>`:null}
    <${E} id="entrada-proyecto" label="Proyecto" error=${y.proyecto}>
      <${z}
        id="entrada-proyecto"
        value=${g.proyecto}
        onChange=${B=>x("proyecto",B)}
        options=${[{value:"",label:"Elija el proyecto"},...r.map(B=>({value:B.codigo,label:`${B.codigo} · ${B.titulo}`}))]}
        invalid=${!!y.proyecto}
        describedBy=${ne("proyecto")}
      />
    <//>
    <${E} id="entrada-tipo" label="Tipo" error=${y.tipo}>
      <${z}
        id="entrada-tipo"
        value=${g.tipo}
        onChange=${B=>x("tipo",B)}
        options=${[...g.tipo?[]:[{value:"",label:"Elija el tipo"}],...n.map(B=>({value:B,label:Ge(B)}))]}
        invalid=${!!y.tipo}
        describedBy=${ne("tipo")}
      />
    <//>
    <${E} id="entrada-titulo" label="Título" error=${y.titulo}>
      <${N}
        id="entrada-titulo"
        value=${g.titulo}
        onInput=${B=>x("titulo",B)}
        maxLength=${Ka}
        autocomplete="off"
        invalid=${!!y.titulo}
        describedBy=${ne("titulo")}
      />
    <//>
    ${g.tipo&&O.modulo!=="none"?a`<${E} id="entrada-modulo" label=${O.modulo==="required"?"Módulo":"Módulo (opcional)"} error=${y.modulo}>
            <${z}
              id="entrada-modulo"
              value=${g.modulo}
              onChange=${B=>x("modulo",B)}
              options=${ue}
              invalid=${!!y.modulo}
              describedBy=${ne("modulo")}
            />
          <//>`:null}
    ${O.opcion?a`<${E} id="entrada-opcion" label="Opción" hint="La opción que se agrega: búsquela y elíjala; la nota toma su módulo." error=${y.opcion}>
            ${j("opcion",g.opcion?[g.opcion]:[],B=>x("opcion",B))}
            ${g.opcion?a`<p>Elegida: <code>${g.opcion}</code> <${_} variant="ghost" size="sm" onClick=${()=>x("opcion","")}>Quitar<//></p>`:null}
          <//>`:null}
    ${O.estado?a`<${E} id="entrada-estado" label="Estado" hint=${Nh[O.estado]} error=${y.estado}>
            <${z}
              id="entrada-estado"
              value=${g.estado}
              onChange=${B=>x("estado",B)}
              options=${[{value:"",label:"Elija el estado"},...Or[O.estado].map(B=>({value:B,label:B}))]}
              invalid=${!!y.estado}
              describedBy=${ne("estado",!0)}
            />
          <//>`:null}
    ${g.tipo?Z("afecta","Afecta",O.afecta):null} ${g.tipo?Z("relacionados","Relacionados",!1):null}
    ${q.map(te)}
    ${T.length?a`<fieldset class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo>
            <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">Secciones</legend>
            <${E} id="entrada-seccion" label="Sección" hint="Las que quedan vacías se completan después.">
              <${z}
                id="entrada-seccion"
                value=${V}
                onChange=${h}
                options=${T.map(B=>({value:B,label:Pe(B)?`${B} (con texto)`:B}))}
                describedBy="entrada-seccion-hint"
              />
            <//>
            <${E} id="entrada-seccion-contenido" label=${`Contenido de «${V}»`} hint="En Markdown." error=${y.secciones}>
              <${se}
                key=${V}
                id="entrada-seccion-contenido"
                value=${g.secciones[V]??""}
                onInput=${B=>{b(ie=>({...ie,secciones:{...ie.secciones,[V]:B}})),R("secciones")}}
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
  </form>`}var Mh={crear:"Crear una entrada",eliminar:"Eliminar la entrada",archivar:"Archivar la entrada",reemplazar_cuerpo:"Reemplazar el contenido",renombrar:"Renombrar",mover:"Mover a otro módulo",cambiar_campos:"Cambiar campos",retirar:"Retirar la entrada",reactivar:"Reactivar la entrada",marcar_restringida:"Restringir o quitar la restricción",otro:"Otro cambio (de antes)"},vr=[{name:"datos_personales",label:"Datos personales"},{name:"datos_pago",label:"Datos de pago"},{name:"toca_autenticacion",label:"Toca la autenticación"},{name:"toca_multitenencia",label:"Toca la multitenencia"}],jh=["obsoleto","archivado"];function rr(e){return Mh[String(e)]??String(e??"—")}var Fh=/````markdown\n([\s\S]*?)\n````/,Vu=/````json\n([\s\S]*?)\n````/,Fu=3,Xa=2e3,$t=5,or=2e3,zu=5,Ja=120;function Hu(e){let o=Fh.exec(e);return o?`${(o[1]??"").trim()}
`:void 0}function Gu(e){let o=Vu.exec(e);if(o)try{let r=JSON.parse(o[1]??"");return r&&typeof r=="object"&&typeof r.tipo=="string"&&typeof r.titulo=="string"?r:void 0}catch{return}}function Oi(e,o){return so(e.solicitante)===`USR-${o}`}function Ku(e){let o=Vu.exec(e);if(o)try{let r=JSON.parse(o[1]??"");return Array.isArray(r)&&r.length>0&&r.every(n=>n?.op==="set_field"||n?.op==="add_relation")?r:void 0}catch{return}}function Qu(e){if(!e)return"La versión que vio la propuesta ya no está en el historial de la entrada.";let o=[...e.cuerpo?["el contenido"]:[],...e.campos.length?[`${e.campos.length===1?"el campo":"los campos"} ${e.campos.map(Xe).join(", ")}`]:[]];return o.length?`Cambió ${o.join(" y ")}.`:"Cambió el archivo de la entrada."}function Wu(e){return e.vigencia?.al_dia===!1}function Yu(e,o){return ve(o.role,"revisor")||Oi(e,o.user)}function Xu(e){let o=e.trim().length;return o>=Fu&&o<=Xa?void 0:`Explique la decisión en ${Fu} a ${Xa} caracteres: queda en la propuesta.`}var zh=4e6;function Ju(e,o){let r=e.replace(/\n$/,"").split(`
`),t=o.replace(/\n$/,"").split(`
`),n="@@ contenido actual → contenido propuesto @@";if(r.length*t.length>zh)return[n,...r.map(c=>`-${c}`),...t.map(c=>`+${c}`)].join(`
`);let i=t.length+1,s=new Uint32Array((r.length+1)*i);for(let c=r.length-1;c>=0;c--)for(let m=t.length-1;m>=0;m--)s[c*i+m]=r[c]===t[m]?(s[(c+1)*i+m+1]??0)+1:Math.max(s[(c+1)*i+m]??0,s[c*i+m+1]??0);let l=[n],p=0,d=0;for(;p<r.length&&d<t.length;)r[p]===t[d]?(l.push(` ${r[p++]}`),d++):(s[(p+1)*i+d]??0)>=(s[p*i+d+1]??0)?l.push(`-${r[p++]}`):l.push(`+${t[d++]}`);for(;p<r.length;)l.push(`-${r[p++]}`);for(;d<t.length;)l.push(`+${t[d++]}`);return l.join(`
`)}var Zu=["renombrar","mover","retirar","reactivar","archivar","marcar_restringida","eliminar","reemplazar_cuerpo","cambiar_campos"],Uu=["proyecto","indice","usuario","propuesta"],Uh=["indice","usuario","propuesta","documento"];function em(e,o,r=!1,t=0){let n=String(e.tipo??"");if(Uu.includes(n)&&!ve(o,"admin"))return[];let i=jh.includes(String(e.estado??""));return Zu.filter(s=>s==="archivar"||s==="retirar"?!i:s==="reactivar"?i:s==="mover"?n!=="modulo"&&!Uu.includes(n):s==="reemplazar_cuerpo"?!r:s==="eliminar"?t===0:s==="cambiar_campos"?!Uh.includes(n)||ve(o,"admin"):!0)}function om(e){let o=e.confidencialidad;return o!==void 0&&o!=="interna"||vr.some(r=>e[r.name]===!0)}function rm(e,o){if(e==="proponer_renombrar")return"renombrar";if(e==="proponer_mover")return"mover";if(e==="proponer_archivar")return"archivar";if(e==="proponer_retirar")return"retirar";if(e==="proponer_reactivar")return"reactivar";if(e==="proponer_restringir")return"marcar_restringida";if(e==="proponer")return o.some(r=>r.op==="replace_section")?"reemplazar_cuerpo":"cambiar_campos"}var Vh={tipo:"",nuevo_titulo:"",destino_modulo:"",contenido_propuesto:"",operaciones:[],reemplazada_por:"",restringida:!1,cumplimiento:[],motivo:""};function Nr(e,o){return{...Vh,tipo:e,...Za(o)}}function tm(e,o){return{...Nr("retirar",e),reemplazada_por:o}}function Za(e){return{restringida:e.confidencialidad==="restringida",cumplimiento:vr.filter(o=>e[o.name]===!0).map(o=>o.name)}}function qi(e,o,r,t={}){let n={...Nr(e,t),motivo:o.motivo};for(let i of o.operaciones){if(i.op!=="set_field")continue;if(i.campo==="titulo"&&typeof i.valor=="string"&&(n.nuevo_titulo=i.valor),i.campo==="modulo"&&typeof i.valor=="string"){let l=so(i.valor)??i.valor;Ve.test(l)&&(n.destino_modulo=l)}e==="marcar_restringida"&&i.campo==="confidencialidad"&&(n.restringida=i.valor==="restringida");let s=vr.find(l=>l.name===i.campo);e==="marcar_restringida"&&s&&(n.cumplimiento=[...n.cumplimiento.filter(l=>l!==s.name),...i.valor===!0?[s.name]:[]])}return e==="reemplazar_cuerpo"&&(n.contenido_propuesto=id(r,o.operaciones)),e==="cambiar_campos"&&(n.operaciones=o.operaciones.filter(i=>i.op==="set_field"||i.op==="add_relation")),n}function Bi(e){return e==null||e===""?"(sin valor)":Array.isArray(e)?e.map(o=>so(o)??String(o)).join(", "):so(e)??String(e)}function en(e,o){return e.flatMap(r=>r.op==="set_field"?[{field:Xe(r.campo),...o?{before:Bi(o[r.campo])}:{},after:Bi(r.valor)}]:r.op==="add_relation"?[{field:Xe(r.campo),...o?{before:Bi(o[r.campo])}:{},after:`agregar ${r.destino_id}`}]:[])}function am(e,o){let r={},t=e.motivo.trim();if((t.length<$t||t.length>or)&&(r.motivo=`Explique el motivo en ${$t} a ${or} caracteres: lo lee quien revisa la propuesta.`),Zu.includes(e.tipo)||(r.tipo="Elija el tipo de cambio."),e.tipo==="renombrar"){let n=e.nuevo_titulo.trim();n.length<zu||n.length>Ja?r.nuevo_titulo=`Escriba el título nuevo, de ${zu} a ${Ja} caracteres.`:n===o.title&&(r.nuevo_titulo="Es el título actual: escriba el nuevo.")}if(e.tipo==="mover"&&(e.destino_modulo?e.destino_modulo===o.module&&(r.destino_modulo="La entrada ya está en ese módulo."):r.destino_modulo="Elija el módulo de destino."),e.tipo==="reemplazar_cuerpo"){let n=e.contenido_propuesto.trim();n?e.contenido_propuesto.length>2e5?r.contenido_propuesto=`Supera ${2e5.toLocaleString("es")} caracteres.`:n===o.body.trim()&&(r.contenido_propuesto="Es el contenido actual: cámbielo antes de proponerlo."):r.contenido_propuesto="Escriba el contenido que propone."}if(e.tipo==="cambiar_campos"&&e.operaciones.length===0&&(r.operaciones="No hay cambios de campos: hágalos con «Proponer un cambio de campos», en la entrada."),e.tipo==="retirar"&&e.reemplazada_por&&(Ve.test(e.reemplazada_por)?e.reemplazada_por===o.id&&(r.reemplazada_por="Una entrada no se reemplaza a sí misma."):r.reemplazada_por="Elija la entrada que la reemplaza, o deje el campo vacío."),e.tipo==="marcar_restringida"){let n=Za(o.frontmatter);n.restringida===e.restringida&&[...n.cumplimiento].sort().join()===[...e.cumplimiento].sort().join()&&(r.restringida="La entrada ya está así: cambie la restricción o las banderas antes de proponerlo.")}return r}function nm(e,o){return{id:o.id,tipo_cambio:e.tipo,expected_version:o.version,motivo:e.motivo.trim(),...e.tipo==="renombrar"?{nuevo_titulo:e.nuevo_titulo.trim()}:{},...e.tipo==="mover"?{destino_modulo:e.destino_modulo}:{},...e.tipo==="reemplazar_cuerpo"?{contenido_propuesto:e.contenido_propuesto}:{},...e.tipo==="cambiar_campos"?{operaciones:e.operaciones}:{},...e.tipo==="retirar"&&e.reemplazada_por?{reemplazada_por:e.reemplazada_por}:{},...e.tipo==="marcar_restringida"?{restringida:e.restringida,cumplimiento:e.cumplimiento}:{}}}function vt(e=8){let[o,r]=v(""),[t,n]=v(void 0),i=ae(async(s={})=>{let l=await M.get(`/entries/search?${new URLSearchParams({q:o.trim(),limit:String(e),...s})}`);n(l.results)});return{query:o,results:t,busy:i.busy,onQuery:s=>{r(s),n(void 0)},onSearch:s=>{o.trim().length>=2&&i.run(s)}}}var im="entrada-nueva";function Hh(e,o){if(!(e instanceof de))return o;let r={};for(let[n,i]of Object.entries(o.fields))r[Ii(n)]??=i;let t=e.details;if(e.code==="VALIDATION_FAILED"&&Array.isArray(t?.problemas))for(let n of t.problemas)typeof n?.field=="string"&&typeof n.message=="string"&&(r[Ii(n.field)]??=n.message);return e.code==="POSSIBLE_DUPLICATE"&&o.similar.length&&(r.titulo??="Hay entradas parecidas (por el título, la incidencia o los commits): revise la lista de arriba."),e.code==="SENSITIVE_CHANGE"?{...o,fields:r,error:{...o.error,detail:"Una entrada así necesita una propuesta que apruebe otro revisor o administrador."}}:{...o,fields:r}}function sm({params:e}){let o=vt(),r=Qe.test(e.proyecto??"")?e.proyecto??"":"",t=r&&Ve.test(e.modulo??"")?e.modulo??"":"",[n,i]=ke(`${im}:proyecto`,r),s=I("/projects"),l=I("/config"),p=I(Qe.test(n)?`/projects/${n}/modules`:null),[d,c]=v(null),[m,f]=v(!1),[u,$]=v(""),[g,b]=v(""),w=_e(),h=l.data?Ou(l.data.tipos_creables):[],y=l.data?.secciones??{},C=h.includes(e.tipo??"")?e.tipo??"":"",S=he(async R=>{c(R);let x=io(),D=await M.post("/entries",Di(R,y[R.tipo]??[]));G({kind:"ok",title:"Entrada creada",detail:`${D.id}, commit ${pe(D.commit)}`}),ho(null),Mo(x,`/entradas/${D.id}`)},Hh),k=he(async R=>{let x=io(),D=await M.post("/proposals",Mu(R,y[R.tipo]??[],u));G({kind:"ok",title:`Propuesta ${D.id} creada`,detail:"La entrada se crea cuando otro revisor o administrador la apruebe."}),ho(null),Mo(x,`/propuestas/${D.id}`)}),F=async()=>{if(!d)return;let R=u.trim().length;if(R<$t||R>or){b(`Explique el motivo en ${$t} a ${or} caracteres: lo lee quien revisa la propuesta.`),w("propuesta-motivo");return}await k.submit(d),f(!1)},O=S.failure?.suggestion==="proponer_crear"&&d!==null,q=S.failure?{...S.failure.error,...O?{action:{label:"Proponer la creación",onClick:()=>{$(""),b(""),k.clear(),f(!0)}}}:{}}:null,T=a`<${H} label="Preparando el formulario" />`,V=s.error??l.error;return V?T=a`<${A}
      ...${V}
      onRetry=${()=>{s.reload(),l.reload()}}
    />`:s.data&&l.data&&(T=a`<${ju}
      initial=${Pi(r,C,t)}
      draftKey=${im}
      projects=${s.data}
      modules=${n&&!p.loading?p.data??void 0:void 0}
      types=${h}
      sectionsOf=${y}
      maxBodyBytes=${l.data.limites.maxBodyBytes}
      busy=${S.busy}
      error=${q}
      fieldErrors=${S.failure?.fields}
      similar=${S.failure?.similar}
      search=${o}
      onProjectChange=${i}
      onSubmit=${S.submit}
      onCancel=${()=>De("/entradas")}
    />`),a`<${X} title="Nueva entrada">
    ${p.error?a`<${A} ...${p.error} onRetry=${p.reload} />`:null}
    ${k.failure?a`<${A} ...${k.failure.error} />`:null}
    ${T}
    <${Se}
      id="proponer-creacion"
      open=${m}
      title="¿Proponer la creación?"
      description=${d?`La entrada «${d.titulo.trim()}» se crea cuando otro revisor o administrador apruebe la propuesta.`:""}
      confirmLabel="Proponer"
      busy=${k.busy}
      onConfirm=${F}
      onCancel=${()=>f(!1)}
    >
      <${E} id="propuesta-motivo" label="Motivo" error=${g}>
        <${se}
          id="propuesta-motivo"
          value=${u}
          onInput=${R=>{$(R),b("")}}
          rows=${3}
          maxLength=${or}
          invalid=${!!g}
          describedBy=${g?"propuesta-motivo-error":void 0}
          required
        />
      <//>
    <//>
  <//>`}var Gh={done:{none:"peer/trail-step group/trail-step-done inline-flex items-center gap-1.5 text-nota text-tinta peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",ok:"group/trail-step-ok peer/trail-step group/trail-step-done inline-flex items-center gap-1.5 text-nota text-tinta peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",warn:"group/trail-step-warn peer/trail-step group/trail-step-done inline-flex items-center gap-1.5 text-nota text-tinta peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",danger:"group/trail-step-danger peer/trail-step group/trail-step-done inline-flex items-center gap-1.5 text-nota text-tinta peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",neutral:"group/trail-step-neutral peer/trail-step group/trail-step-done inline-flex items-center gap-1.5 text-nota text-tinta peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60"},current:{none:"peer/trail-step group/trail-step-current inline-flex items-center gap-1.5 text-nota font-semibold text-accion peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",ok:"group/trail-step-ok peer/trail-step group/trail-step-current inline-flex items-center gap-1.5 text-nota font-semibold text-ok peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",warn:"group/trail-step-warn peer/trail-step group/trail-step-current inline-flex items-center gap-1.5 text-nota font-semibold text-aviso peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",danger:"group/trail-step-danger peer/trail-step group/trail-step-current inline-flex items-center gap-1.5 text-nota font-semibold text-error peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",neutral:"group/trail-step-neutral peer/trail-step group/trail-step-current inline-flex items-center gap-1.5 text-nota font-semibold text-tinta peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60"},todo:{none:"peer/trail-step inline-flex items-center gap-1.5 text-nota text-tenue peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",ok:"group/trail-step-ok peer/trail-step inline-flex items-center gap-1.5 text-nota text-tenue peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",warn:"group/trail-step-warn peer/trail-step inline-flex items-center gap-1.5 text-nota text-tenue peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",danger:"group/trail-step-danger peer/trail-step inline-flex items-center gap-1.5 text-nota text-tenue peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",neutral:"group/trail-step-neutral peer/trail-step inline-flex items-center gap-1.5 text-nota text-tenue peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60"}};function lm({steps:e}){if(!e?.length)return null;let o={done:" (hecho)",current:" (actual)",todo:" (falta)"};return a`<ol class="flex flex-wrap items-center gap-y-1.5 p-0 list-none" aria-label="Recorrido del estado">
    ${e.map(r=>a`<li
        key=${r.key}
        class=${Gh[r.state]?.[r.tone??"none"]??"peer/trail-step inline-flex items-center gap-1.5 text-nota text-tenue peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60"}
        aria-current=${r.state==="current"?"step":void 0}
      >
        <span class="inline-flex items-center justify-center w-2.5 h-2.5 border rounded-full border-control bg-superficie group-[[aria-current=step]]/trail-step-ok:[&::after]:[content:var(--texto-visto)] group-[&]/trail-step-current:w-3 group-[&]/trail-step-current:h-3 group-[[aria-current=step]]/trail-step-ok:w-4 group-[[aria-current=step]]/trail-step-ok:h-4 group-[&]/trail-step-done:border-suave group-[&]/trail-step-current:border-accion group-[[aria-current=step]]/trail-step-warn:border-aviso group-[[aria-current=step]]/trail-step-danger:border-error group-[[aria-current=step]]/trail-step-neutral:border-suave group-[[aria-current=step]]/trail-step-ok:border-ok group-[&]/trail-step-done:bg-suave group-[&]/trail-step-current:bg-accion group-[[aria-current=step]]/trail-step-warn:bg-aviso group-[[aria-current=step]]/trail-step-danger:bg-error group-[[aria-current=step]]/trail-step-neutral:bg-suave group-[[aria-current=step]]/trail-step-ok:bg-ok group-[[aria-current=step]]/trail-step-ok:[&::after]:leading-none group-[[aria-current=step]]/trail-step-ok:[&::after]:font-[var(--font-weight-extrabold)] group-[[aria-current=step]]/trail-step-ok:[&::after]:text-[0.625rem] group-[[aria-current=step]]/trail-step-ok:[&::after]:text-superficie group-[&]/trail-step-current:ring-3 group-[&]/trail-step-current:ring-accion-tenue group-[[aria-current=step]]/trail-step-warn:[--tw-ring-color:var(--aviso-tenue)] group-[[aria-current=step]]/trail-step-danger:[--tw-ring-color:var(--error-tenue)] group-[[aria-current=step]]/trail-step-neutral:[--tw-ring-color:var(--hundido)] group-[[aria-current=step]]/trail-step-ok:[--tw-ring-color:var(--ok-tenue)] group-[[aria-current=step]]/trail-step-ok:animate-[sello_0.4s_var(--ease-suave)_both]" aria-hidden="true"></span>
        <span class="">${r.label}<span class="sr-only">${o[r.state]}</span></span>
      </li>`)}
  </ol>`}function bo({id:e,label:o,tabs:r,current:t,onChange:n,children:i}){let s=p=>`${e}-${p}`;return a`<div class="grid gap-3.5 group-[&]/listing:gap-0">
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
  </div>`}var Kh={meta:"block px-3.5 whitespace-pre-wrap text-suave",hunk:"block px-3.5 bg-accion-tenue whitespace-pre-wrap text-accion-2",add:"block px-3.5 bg-ok-tenue whitespace-pre-wrap",del:"block px-3.5 bg-error-tenue whitespace-pre-wrap",same:"block px-3.5 whitespace-pre-wrap"};function Qh(e){let o=!1;return e.replace(/\n$/,"").split(`
`).map(r=>{let t="same";return r.startsWith("@@")?(o=!0,t="hunk"):!o||r.startsWith("diff ")?(o=!1,t="meta"):r.startsWith("+")?t="add":r.startsWith("-")&&(t="del"),{text:r,kind:t}})}function on({title:e,diff:o,truncated:r}){return a`<figure class="grid gap-1.5 m-0">
    <figcaption class="font-semibold">${e}</figcaption>
    ${r?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">El cambio es muy grande: se muestra solo el comienzo.</p>`:null}
    ${o.trim()?a`<pre class="m-0 py-1.5 overflow-x-auto border rounded-lg border-linea bg-superficie text-nota font-mono">${Qh(o).map((t,n)=>a`<span key=${n} class=${Kh[t.kind]}>${t.text||" "}</span>`)}</pre>`:a`<${Ae} title="No hay diferencias en esta nota entre esas versiones." />`}
  </figure>`}var Wh="_Pendiente._";function dm(e,o){let r=e.replace(/\r\n?/g,`
`).split(`
`),t=r.findIndex(d=>d.trim()!=="");t>=0&&/^#\s/.test(r[t]??"")&&(r[t]??"").replace(/^#\s+/,"").trim()===o.trim()&&r.splice(t,1);let n=[],i=[],s=!1,l=null,p=()=>{if(!l)return;let d=l.lines.join(`
`).trim();d===""||d===Wh?i.push(l.name):n.push(l.heading,...l.lines),l=null};for(let d of r){/^\s*(```|~~~)/.test(d)&&(s=!s);let c=s?null:/^##\s+(.+?)\s*#*\s*$/.exec(d);c?(p(),l={heading:d,name:c[1]??"",lines:[]}):l?l.lines.push(d):n.push(d)}return p(),{text:n.join(`
`).replace(/^\n+/,""),empty:i}}var mm=/^ {0,3}(`{3,}|~{3,})(.*)$/,fm=/^ {0,3}(#{1,6})(?:[ \t]+(.*?))?(?:[ \t]+#+)?[ \t]*$/,ji=/^ {0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/,rn=/^ {0,3}> ?(.*)$/,tn=/^( *)([-*+]|\d{1,9}[.)])(?:[ \t]+(.*)|[ \t]*)$/,Yh=/^:?-+:?$/,Xh=/^[ \t]*$/,Jh=/^[A-Z]{2,5}-[A-Za-z0-9._-]+$/,Zh=/[!-/:-@[-`{-~]/,Mi=/[\p{L}\p{N}]/u,pm=/https?:\/\/[^\s<>]+/y,cm=/<(https?:\/\/[^\s<>]+)>/y;var We=(e,o)=>e[o]??"",jr=e=>Xh.test(e);function um(e){let o=0;for(;e[o]===" ";)o++;return o}function Ni(e){try{let o=new URL(e.trim());return o.protocol==="http:"||o.protocol==="https:"?o.href:void 0}catch{return}}function ht(e){let o=e.trim();o.startsWith("|")&&(o=o.slice(1)),o.endsWith("|")&&!o.endsWith("\\|")&&(o=o.slice(0,-1));let r=[],t="",n=0;for(;n<o.length;){let i=o[n];if(i==="\\"&&n+1<o.length)t+=o.slice(n,n+2),n+=2;else if(i==="`"){let s=an(o,n,"`"),l=vm(o,n+s,s),p=l<0?n+s:l+s;t+=o.slice(n,p),n=p}else i==="|"?(r.push(t.trim()),t="",n++):(t+=i,n++)}return r.push(t.trim()),r}function gm(e,o){let r=We(e,o),t=We(e,o+1);if(!r.includes("|")||!t.includes("-"))return!1;let n=ht(t);return n.every(i=>Yh.test(i))&&n.length===ht(r).length}function bm(e,o){let r=We(e,o);return mm.test(r)||fm.test(r)||ji.test(r)||rn.test(r)||tn.test(r)||gm(e,o)}function e_(e){let o=e.startsWith(":"),r=e.endsWith(":");return o&&r?"center":r?"right":o?"left":""}function o_(e){return/^[ \t]*name:[ \t]*(.+?)[ \t]*$/m.exec(e)?.[1]??""}function r_(e,o,r){let t=tn.exec(We(e,o)),n=(t[1]??"").length,i=/\d/.test(t[2]??""),s=[],l=o;for(;l<e.length;){let p=tn.exec(We(e,l));if(!p||(p[1]??"").length!==n||/\d/.test(p[2]??"")!==i||ji.test(We(e,l)))break;let d=n+(p[2]??"").length+1,c=[p[3]??""];for(l++;l<e.length;){let m=We(e,l);if(jr(m)){let u=l+1;for(;u<e.length&&jr(We(e,u));)u++;if(u<e.length&&um(We(e,u))>n){for(;l<u;l++)c.push("");continue}break}let f=um(m);if(f>n)c.push(m.slice(Math.min(f,d)));else if(!bm(e,l)&&!jr(c[c.length-1]??""))c.push(m.trim());else break;l++}s.push(Fi(c,r+1))}return{block:{kind:"list",ordered:i,start:i?Number.parseInt(t[2]??"1",10):1,items:s},next:l}}function Fi(e,o){let r=[],t=0;for(;t<e.length;){let n=We(e,t);if(jr(n)){t++;continue}let i=mm.exec(n),s=i?.[1]??"",l=i?.[2]??"";if(i&&!(s.startsWith("`")&&l.includes("`"))){let c=l.trim().split(/\s+/)[0]??"",m=new RegExp(`^ {0,3}${s.startsWith("`")?"`":"~"}{${s.length},}[ \\t]*$`),f=[];for(t++;t<e.length&&!m.test(We(e,t));)f.push(We(e,t++));t++;let u=f.join(`
`);r.push(c==="base"?{kind:"view",name:o_(u),text:u}:{kind:"code",language:c,text:u});continue}let p=fm.exec(n);if(p){r.push({kind:"heading",level:(p[1]??"#").length,children:Mr(p[2]??"")}),t++;continue}if(ji.test(n)){r.push({kind:"rule"}),t++;continue}if(o<24&&rn.test(n)){let c=[];for(let m=rn.exec(We(e,t));t<e.length&&m;m=rn.exec(We(e,++t)))c.push(m[1]??"");r.push({kind:"quote",children:Fi(c,o+1)});continue}if(o<24&&tn.test(n)){let{block:c,next:m}=r_(e,t,o);r.push(c),t=m;continue}if(gm(e,t)){let c=ht(n),m=ht(We(e,t+1)).map(e_),f=[];for(t+=2;t<e.length&&!jr(We(e,t))&&We(e,t).includes("|");){let u=ht(We(e,t++));f.push(c.map(($,g)=>Mr(u[g]??"")))}r.push({kind:"table",align:m,head:c.map(u=>Mr(u)),rows:f});continue}let d=[n.trim()];for(t++;t<e.length&&!jr(We(e,t))&&!bm(e,t);)d.push(We(e,t++).trim());r.push({kind:"paragraph",children:Mr(d.join(`
`))})}return r}function $m(e){let o=e.replace(/\r\n?/g,`
`).split(`
`).map(r=>r.replace(/^\t+/,t=>"    ".repeat(t.length)));return Fi(o,0)}function an(e,o,r){let t=o;for(;e[t]===r;)t++;return t-o}function vm(e,o,r){let t=e.indexOf("`",o);for(;t>=0;){let n=an(e,t,"`");if(n===r)return t;t=e.indexOf("`",t+n)}return-1}function t_(e,o,r){let t=e.indexOf(r,o);for(;t>=0;){let n=r[0],i=e[t-1]??" ",s=e[t+r.length]??" ",l=r.length===1&&(s===n||i===n),p=n==="_"&&Mi.test(s);if(!/\s/.test(i)&&!l&&!p&&t>o)return t;t=e.indexOf(r,t+(l?an(e,t,n):1))}return-1}function a_(e){let o=new Map,r=[];for(let t=0;t<e.length;t++){let n=e[t];if(n==="\\")t++;else if(n==="[")r.push(t);else if(n==="]"){let i=r.pop();i!==void 0&&o.set(i,t)}}return o}function n_(e,o){if(e[o]!=="(")return;let r=o+1;for(;e[r]===" ";)r++;let t="";if(e[r]==="<"){let i=e.slice(r,r+2e3).indexOf(">");if(i<0)return;t=e.slice(r+1,r+i),r+=i+1}else{let i=0,s=r,l=Math.min(e.length,s+2e3);for(;r<l;r++){let p=e[r];if(p==="\\")r++;else{if(/\s/.test(p??""))break;if(p==="(")i++;else if(p===")"){if(i===0)break;i--}}}t=e.slice(s,r)}for(;e[r]===" ";)r++;let n=e[r];if(n==='"'||n==="'"){let i=e.slice(r+1,r+1+2e3).indexOf(n);if(i<0)return;for(r+=i+2;e[r]===" ";)r++}return e[r]===")"?{href:t,end:r+1}:void 0}function Mr(e,o=!1,r=0){if(r>24)return e?[{kind:"text",text:e}]:[];let t=[],n=new Map,i=(f,u,$)=>{let g=n.get(f);if(g!==void 0&&u>=g)return-1;let b=$();return b<0&&n.set(f,Math.min(u,g??u)),b},s,l=f=>(s??=a_(e),s.get(f)??-1),p="",d=()=>{p&&t.push({kind:"text",text:p}),p=""},c=f=>{d(),t.push(f)},m=0;for(;m<e.length;){let f=e[m],u=e[m+1]??"";if(f==="\\"&&Zh.test(u)){p+=u,m+=2;continue}if(f===`
`||f==="\\"&&u===`
`){for(p=p.replace(/ +$/,""),c({kind:"break"}),m+=f===`
`?1:2;e[m]===" ";)m++;continue}if(f==="`"){let b=an(e,m,"`"),w=i(`code${b}`,m+b,()=>vm(e,m+b,b));if(w<0){p+="`".repeat(b),m+=b;continue}let h=e.slice(m+b,w).replace(/\n/g," ");h.length>1&&h.startsWith(" ")&&h.endsWith(" ")&&h.trim()&&(h=h.slice(1,-1)),c({kind:"code",text:h}),m=w+b;continue}let $=f==="!"&&u==="["&&e[m+2]==="[";if(!o&&(f==="["&&u==="["||$)){let b=m+($?3:2),w=i("]]",b,()=>e.indexOf("]]",b)),h=w<0?"":e.slice(b,w);if(h.trim()&&!h.includes(`
`)){let y=h.indexOf("|"),C=(y<0?h:h.slice(0,y)).trim(),S=y<0?"":h.slice(y+1).trim(),k=(C.split("#")[0]??"").trim().split(/\s+/)[0]??"";c({kind:"entry",id:Jh.test(k)?k:"",label:S||C}),m=w+2;continue}}let g=f==="!"&&u==="[";if(!o&&(f==="["||g)){let b=m+(g?2:1),w=l(b-1),h=w<0?void 0:n_(e,w+1);if(h){let y=e.slice(b,w),C=Ni(h.href),S=g?[{kind:"text",text:y||h.href}]:Mr(y,!0,r+1);C?c({kind:"link",href:C,children:S}):(d(),t.push(...S)),m=h.end;continue}}if(!o&&f==="<"){cm.lastIndex=m;let b=cm.exec(e),w=b?.[1]??"",h=b?Ni(w):void 0;if(b&&h){c({kind:"link",href:h,children:[{kind:"text",text:w}]}),m+=b[0].length;continue}}if(!o&&f==="h"&&!Mi.test(e[m-1]??"")){pm.lastIndex=m;let b=pm.exec(e);if(b){let w=b[0].replace(/[.,:;!?'"*_~]+$/,"");for(;w.endsWith(")")&&(w.match(/\(/g)??[]).length<(w.match(/\)/g)??[]).length;)w=w.slice(0,-1);let h=Ni(w);if(h){c({kind:"link",href:h,children:[{kind:"text",text:w}]}),m+=w.length;continue}}}if(f==="~"&&u==="~"||f==="*"||f==="_"){let b=u===f,w=b?f+f:f,h=e[m+w.length]??" ",C=!/\s/.test(h)&&!(f==="_"&&Mi.test(e[m-1]??""))&&!(!b&&h===f)?i(w,m+w.length,()=>t_(e,m+w.length,w)):-1;if(C>m+w.length){c({kind:f==="~"?"del":b?"strong":"em",children:Mr(e.slice(m+w.length,C),o,r+1)}),m=C+w.length;continue}p+=w,m+=w.length;continue}p+=f,m++}return d(),t}var zi={text:"",blocks:[]};function i_(e){return e!==zi.text&&(zi={text:e,blocks:$m(e)}),zi.blocks}function Fo(e,o){return e.map((r,t)=>{switch(r.kind){case"text":return r.text;case"code":return a`<code key=${t}>${r.text}</code>`;case"strong":return a`<strong key=${t}>${Fo(r.children,o)}</strong>`;case"em":return a`<em key=${t}>${Fo(r.children,o)}</em>`;case"del":return a`<del key=${t}>${Fo(r.children,o)}</del>`;case"break":return a`<br key=${t} />`;case"link":return a`<a key=${t} class="underline" href=${r.href} target="_blank" rel="noopener noreferrer">${Fo(r.children,o)}</a>`;case"entry":return r.id?!o.exists||o.exists.has(r.id)?a`<a key=${t} class="underline" href=${ze} onClick=${Ye(`/entradas/${r.id}`)}>${r.label}</a>`:a`<span key=${t} class="text-error underline [cursor:help] [text-decoration-style:wavy]" title=${`No hay una entrada ${r.id}`}>${r.label}<span class="sr-only"> (enlace roto)</span></span>`:r.label;default:return null}})}function s_(e,o){let r=e.filter(t=>t.kind==="paragraph").length;return e.map((t,n)=>t.kind==="paragraph"&&r===1?Fo(t.children,o):Ui(t,n,o))}var hm=e=>e?{left:"group-[&]/markdown-table:text-left",center:"group-[&]/markdown-table:text-center",right:"group-[&]/markdown-table:text-right"}[e]:void 0;function Ui(e,o,r){switch(e.kind){case"heading":{let t=`h${Math.min(6,e.level+1)}`;return a`<${t} key=${o} class="group-[&]/markdown:mt-2 group-[&]/markdown:first:mt-0 group-[&]/markdown:text-destacado group-[&]/markdown:font-semibold">${Fo(e.children,r)}<//>`}case"paragraph":return a`<p key=${o}>${Fo(e.children,r)}</p>`;case"code":return a`<pre key=${o} class="px-3.5 py-2.5 overflow-x-auto rounded-lg bg-hundido [&_code]:p-0 [&_code]:bg-transparent [&_code]:text-nota [&_code]:whitespace-pre"><code>${e.text}</code></pre>`;case"view":{let t=r.viewLink(e.name),n=e.name||"sin nombre";return a`<p key=${o} class="px-3.5 py-2.5 rounded-lg bg-accion-tenue">
        ${t?a`Vista de Obsidian «${n}»: <a class="underline" href=${ze} onClick=${Ye(t)}>ver la lista en el panel</a>`:`Vista de Obsidian «${n}», que el panel no reproduce: «Ver el texto original» muestra cómo está escrita.`}
      </p>`}case"quote":return a`<blockquote key=${o} class="grid gap-2 pl-3.5 border-l-2 border-linea text-suave [:where(&>*)]:m-0">${e.children.map((t,n)=>Ui(t,n,r))}</blockquote>`;case"list":{let t=e.items.map((n,i)=>a`<li key=${i}>${s_(n,r)}</li>`);return e.ordered?a`<ol key=${o} start=${e.start}>${t}</ol>`:a`<ul key=${o}>${t}</ul>`}case"table":return a`<div key=${o} class="group/markdown-table overflow-x-auto border rounded-lg border-linea">
        <table class="group/table w-full border-collapse [&_td]:h-11 [&_th]:px-2.5 [&_th]:first:pl-3.5 [&_th]:last:pr-3.5 [&_td]:px-2.5 [&_td]:first:pl-3.5 [&_td]:last:pr-3.5 [&_th]:py-2 [&_td]:py-1.5 [&_th]:border-b [&_th]:border-linea [&_td]:border-b [&_td]:border-linea [&_tbody_tr:last-child_td]:border-b-0 [&_th]:bg-hundido [&_tbody_tr]:hover:bg-accion-tenue/55 [&_th]:text-left [&_td]:text-left [&_th]:text-nota [&_th]:font-semibold [&_th]:whitespace-nowrap [&_th]:text-suave [&_th]:align-middle [&_td]:align-middle [&_tbody_tr]:transition-colors">
          <thead>
            <tr>${e.head.map((t,n)=>a`<th key=${n} class=${hm(e.align[n]??"")}>${Fo(t,r)}</th>`)}</tr>
          </thead>
          <tbody>
            ${e.rows.map((t,n)=>a`<tr key=${n}>${t.map((i,s)=>a`<td key=${s} class=${hm(e.align[s]??"")}>${Fo(i,r)}</td>`)}</tr>`)}
          </tbody>
        </table>
      </div>`;case"rule":return a`<hr key=${o} />`}}function hr({text:e,known:o,viewLink:r=()=>{}}){let t={exists:o?new Set(o):void 0,viewLink:r};return a`<div class="group/markdown grid gap-2.5 wrap-anywhere text-lectura [max-width:72ch] [&_ul]:grid [&_ul]:gap-1 [&_ol]:grid [&_ol]:gap-1 [&_hr]:w-full [:where(&>*)]:m-0 [&_ul]:pl-5 [&_ol]:pl-5 [&_code]:px-1 [&_ul]:list-disc [&_ol]:list-decimal [&_code]:[border-radius:0.25rem] [&_hr]:border-0 [&_hr]:border-t [&_hr]:border-linea [&_code]:bg-hundido">${i_(e).map((n,i)=>Ui(n,i,t))}</div>`}function _m({body:e,title:o,truncated:r,raw:t,onRaw:n,known:i,viewLink:s}){let l=o===void 0?{text:e,empty:[]}:dm(e,o);return a`${r?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">La nota supera el millón de caracteres: aquí se ve el comienzo, y no se edita desde el panel.</p>`:null}
    <div class="flex justify-end"><${Ne} id="entrada-original" checked=${t} onChange=${n} label="Ver el texto original" /></div>
    ${t?a`<pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${e}</pre>`:a`${hr({text:l.text,known:i,viewLink:s})}${l.empty.length?a`<p class="mt-4 pt-2.5 border-dashed border-t border-linea text-nota text-suave [max-width:72ch]">Sin completar: ${l.empty.join(", ")}.</p>`:null}`}`}function ym({id:e,title:o,ids:r,empty:t}){return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby=${e}>
    <${P} level=${3} id=${e}>${o} (${r.length})<//>
    ${r.length?a`<ul class="grid gap-1 p-0 list-none">${r.map(n=>a`<li key=${n}><${Ie} id=${n} /></li>`)}</ul>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${t}</p>`}
  </section>`}function xm({outgoing:e,incoming:o}){return a`<div class="group/grid grid items-start gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(19rem,_100%),_1fr))]">
    <${ym} id="enlaces-salientes" title="Enlaza a" ids=${e} empty="No enlaza a otras entradas." />
    <${ym} id="enlaces-entrantes" title="La enlazan" ids=${o} empty="Ninguna entrada la enlaza." />
  </div>`}function wm(e){return e.length?e.join(", "):"nada"}function km({conflict:e,busy:o,onApply:r,onDiscard:t}){let{other:n,clashes:i}=e;return a`<section class="group/banner-warn p-4 px-3.5 py-2.5 border border-linea/70 rounded-lg bg-aviso-tenue shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="conflicto-titulo" role="alert">
    <h2 id="conflicto-titulo" class="mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0">Alguien la modificó mientras usted la editaba</h2>
    <p>Lo que usted escribió sigue en el formulario. El otro cambio tocó los campos ${wm(n.fields.map(Xe))} y las secciones ${wm(n.sections)}.</p>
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
  </section>`}function l_(e){return e===0?"ninguna":e===1?"1 entrada":`${e} entradas`}var d_=[{key:"opcion",label:"Opción",render:e=>a`<${Ke} to=${`/entradas/${e.id}`} title=${e.titulo} id=${e.id} />`},{key:"estado",label:"Estado",nowrap:!0,render:e=>a`<${xo} value=${e.estado} />`},{key:"verificacion",label:"Verificación",nowrap:!0,render:e=>a`<${So} value=${e.verificacion??void 0} />`},{key:"nombrada_por",label:"La nombran",nowrap:!0,render:e=>l_(e.nombrada_por)}];function Em({options:e}){return a`<${ce}
    caption="Opciones del módulo"
    columns=${d_}
    rows=${e}
    rowKey=${o=>o.id}
    empty="Este módulo todavía no tiene opciones."
  />`}function nn({commits:e,shown:o,onShowDiff:r,onRestore:t}){let n=[{key:"date",label:"Fecha",nowrap:!0,render:({commit:i})=>Y(i.date)},{key:"author",label:"Autor",nowrap:!0,render:({commit:i})=>i.author},{key:"operation",label:"Operación",nowrap:!0,render:({commit:i})=>i.operation?a`<code>${i.operation}</code>`:"—"},{key:"subject",label:"Descripción",render:({commit:i})=>i.subject},{key:"sha",label:"Commit",nowrap:!0,render:({commit:i})=>a`<code>${pe(i.sha)}</code>`}];return(r||t)&&n.push({key:"actions",label:"Acciones",nowrap:!0,render:({commit:i,index:s})=>a`<span class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        ${r&&s<e.length-1?a`<${_} variant=${o===i.sha?"primary":"secondary"} onClick=${()=>r(s)}>Ver cambios<//>`:null}
        ${t&&s>0?a`<${_} variant="secondary" onClick=${()=>t(i)}>Volver a esta versión<//>`:null}
      </span>`}),a`<${ce}
    caption="Historial de cambios"
    columns=${n}
    rows=${e.map((i,s)=>({commit:i,index:s}))}
    rowKey=${i=>i.commit.sha}
    empty="No hay commits para esta nota."
  />`}function Sm({ids:e}){return e.length?a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
    <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">${e.length===1?"Esta entrada tiene una propuesta pendiente":`Esta entrada tiene ${e.length} propuestas pendientes`}</p>
    <p class="mt-0.5 text-nota">
      ${e.map((o,r)=>a`${r?", ":""}<${Q} key=${o} to=${`/propuestas/${o}`}>${o}<//>`)}. Al aprobarse, se aplica sobre la
      versión de ese momento.
    </p>
  </div>`:null}function sn({rows:e,caption:o}){let r=e.some(t=>t.before!==void 0);return a`<div class="relative overflow-x-auto border rounded-xl border-linea/70 [background:linear-gradient(to_right,_var(--superficie)_30%,_transparent)_left_/_2.5rem_100%_no-repeat_local,_linear-gradient(to_left,_var(--superficie)_30%,_transparent)_right_/_2.5rem_100%_no-repeat_local,_radial-gradient(farthest-side_at_0_50%,_var(--tinta),_transparent)_left_/_0.7rem_100%_no-repeat_scroll,_radial-gradient(farthest-side_at_100%_50%,_var(--tinta),_transparent)_right_/_0.7rem_100%_no-repeat_scroll,_var(--superficie)] shadow-suave group-[&]/listing:border-0 group-[&]/listing:border-t group-[&]/listing:rounded-none group-[&]/listing:border-linea supports-[color:color-mix(in_lab,_red,_red)]:[background:linear-gradient(to_right,_var(--superficie)_30%,_transparent)_left_/_2.5rem_100%_no-repeat_local,_linear-gradient(to_left,_var(--superficie)_30%,_transparent)_right_/_2.5rem_100%_no-repeat_local,_radial-gradient(farthest-side_at_0_50%,_color-mix(in_srgb,_var(--tinta)_20%,_transparent),_transparent)_left_/_0.7rem_100%_no-repeat_scroll,_radial-gradient(farthest-side_at_100%_50%,_color-mix(in_srgb,_var(--tinta)_20%,_transparent),_transparent)_right_/_0.7rem_100%_no-repeat_scroll,_var(--superficie)] group-[&]/listing:shadow-none group-[[aria-busy=true]]/results:[cursor:progress] group-[[aria-busy=true]]/results:opacity-60">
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
  </div>`}function Cm({id:e,query:o,results:r,selected:t,exclude:n,busy:i,invalid:s=!1,describedBy:l,onQuery:p,onSearch:d,onPick:c}){return a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    ${Dr({id:e,query:o,results:r,exclude:[n,t].filter(Boolean),busy:i,invalid:s,describedBy:l,notFound:"La búsqueda no encontró entradas vigentes que puedan reemplazarla.",onQuery:p,onSearch:d,onPick:c})}
    ${t?a`<p>
            La reemplaza: <${Ie} id=${t} />
            <${_} variant="ghost" size="sm" onClick=${()=>c("")}>Quitar<//>
          </p>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Ninguna entrada la reemplaza todavía: búsquela por su título o su ID, o déjelo así.</p>`}
  </div>`}var p_=["tipo","nuevo_titulo","destino_modulo","contenido_propuesto","operaciones","reemplazada_por","restringida","motivo"],Je=e=>`propuesta-${e.replaceAll("_","-")}`,c_={query:"",results:void 0,busy:!1,onQuery:()=>{},onSearch:()=>{}};function Tm({kinds:e,initial:o,target:r,state:t,incoming:n,modules:i,replacement:s=c_,draftKey:l,busy:p,error:d,serverFields:c={},onSubmit:m,onCancel:f}){let[u,$]=ke(`${l}:valores`,o),g={...o,...u},[b,w]=v({}),h=_e();oo(JSON.stringify(g)!==JSON.stringify(o),br);let y=(T,V)=>{$(R=>({...R,[T]:V,...T==="tipo"&&V==="reemplazar_cuerpo"&&!R.contenido_propuesto?{contenido_propuesto:r.body}:{}})),w(R=>R[T]?{...R,[T]:void 0}:R)},C=T=>{if(T.preventDefault(),p)return;let V=am(g,r);w(V);let R=p_.find(x=>V[x]);R?h(Je(R)):m(g)},S=T=>b[T]??c[T],k=(T,V=!1)=>[V?`${Je(T)}-hint`:"",S(T)?`${Je(T)}-error`:""].filter(Boolean).join(" ")||void 0,F=[{value:"",label:i?"Elija un módulo":"Cargando los módulos…"},...(i??[]).filter(T=>T.id!==r.module).map(T=>({value:T.id,label:`${T.codigo_modulo??T.id} · ${T.titulo}`}))],O=null;g.tipo==="renombrar"?O=a`<${E} id=${Je("nuevo_titulo")} label="Nuevo título" hint="El archivo conserva su nombre; el título actual queda como alias." error=${S("nuevo_titulo")}>
      <${N}
        id=${Je("nuevo_titulo")}
        value=${g.nuevo_titulo}
        onInput=${T=>y("nuevo_titulo",T)}
        maxLength=${Ja}
        autocomplete="off"
        invalid=${!!S("nuevo_titulo")}
        describedBy=${k("nuevo_titulo",!0)}
      />
    <//>`:g.tipo==="mover"?O=a`<${E} id=${Je("destino_modulo")} label="Módulo de destino" hint="Un módulo del mismo proyecto." error=${S("destino_modulo")}>
      <${z}
        id=${Je("destino_modulo")}
        value=${g.destino_modulo}
        onChange=${T=>y("destino_modulo",T)}
        options=${F}
        invalid=${!!S("destino_modulo")}
        describedBy=${k("destino_modulo",!0)}
      />
    <//>`:g.tipo==="archivar"?O=a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">
      Estado actual: ${be("estado",t)}. Al aprobarla queda archivada: sale de las búsquedas y las listas, y sigue en el vault y en el panel.
    </p>`:g.tipo==="eliminar"?O=a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">Al aprobarla, la entrada se borra del vault; si es un documento, también su archivo. El historial de git conserva los dos.</p>
      ${n.length?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">
                ${n.length===1?"Una entrada enlaza":`${n.length} entradas enlazan`} a esta: al eliminarla, sus enlaces quedan rotos. Archivarla la retira sin
                romperlos.
              </p>
              <p><span class="flex flex-wrap gap-x-2 gap-y-1">${n.map(T=>a`<span key=${T}><${Ie} id=${T} /></span>`)}</span></p>`:null}`:g.tipo==="reemplazar_cuerpo"?O=a`<${E}
      id=${Je("contenido_propuesto")}
      label="Contenido propuesto"
      hint="La nota entera en Markdown, con su título: al aprobarla reemplaza el contenido actual."
      error=${S("contenido_propuesto")}
    >
      <${se}
        id=${Je("contenido_propuesto")}
        value=${g.contenido_propuesto}
        onInput=${T=>y("contenido_propuesto",T)}
        rows=${14}
        code
        invalid=${!!S("contenido_propuesto")}
        describedBy=${k("contenido_propuesto",!0)}
      />
    <//>`:g.tipo==="cambiar_campos"?O=a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" id=${Je("operaciones")} tabindex="-1">
      ${g.operaciones.length?a`<${sn} rows=${en(g.operaciones,r.frontmatter)} caption="Cambios de campos propuestos" />`:null}
      ${S("operaciones")?a`<p class="text-nota font-medium text-error animate-cae" id=${`${Je("operaciones")}-error`}>${S("operaciones")}</p>`:null}
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Al aprobarla se aplican estos cambios sobre la versión de la entrada de ese momento.</p>
    </div>`:g.tipo==="retirar"?O=a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">
        Al aprobarla, la entrada pasa a obsoleta: sale de las búsquedas y de las listas, y quien la pida por su ID lee cuál la reemplaza. Sigue en el
        vault y en el historial, y una propuesta de reactivar la devuelve.
      </p>
      <${E}
        id=${Je("reemplazada_por")}
        label="Entrada que la reemplaza (opcional)"
        hint="Al aprobarla, esa entrada la nombra en «Reemplaza a»."
        error=${S("reemplazada_por")}
      >
        <${Cm}
          id=${Je("reemplazada_por")}
          query=${s.query}
          results=${s.results}
          selected=${g.reemplazada_por}
          exclude=${r.id}
          busy=${s.busy}
          invalid=${!!S("reemplazada_por")}
          describedBy=${k("reemplazada_por",!0)}
          onQuery=${s.onQuery}
          onSearch=${s.onSearch}
          onPick=${T=>y("reemplazada_por",T)}
        />
      <//>`:g.tipo==="reactivar"?O=a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">
      Estado actual: ${be("estado",t)}. Al aprobarla vuelve a vigente: aparece otra vez en las búsquedas y las listas, y la entrada que la
      reemplazaba deja de nombrarla.
    </p>`:g.tipo==="marcar_restringida"&&(O=a`<fieldset class="min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" aria-describedby=${k("restringida")}>
      <legend>Confidencialidad y cumplimiento</legend>
      <${Ne}
        id=${Je("restringida")}
        checked=${g.restringida}
        onChange=${T=>y("restringida",T)}
        label="Restringida: sus lecturas quedan en la auditoría y cada cambio necesita una propuesta"
      />
      <div class="grid gap-1 pl-5">
        ${vr.map(T=>a`<${Ne}
            key=${T.name}
            id=${`propuesta-cumplimiento-${T.name}`}
            checked=${g.cumplimiento.includes(T.name)}
            onChange=${V=>y("cumplimiento",V?[...g.cumplimiento,T.name]:g.cumplimiento.filter(R=>R!==T.name))}
            label=${T.label}
          />`)}
      </div>
      ${S("restringida")?a`<p class="text-nota font-medium text-error animate-cae" id=${`${Je("restringida")}-error`}>${S("restringida")}</p>`:null}
    </fieldset>`);let q=e.filter(T=>T!=="cambiar_campos"||g.operaciones.length>0||g.tipo==="cambiar_campos");return a`<form class=${g.tipo==="reemplazar_cuerpo"?"grid gap-4 max-w-none p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]":"grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]"} onSubmit=${C} noValidate>
    ${d?a`<${A} ...${d} />`:null}
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">La entrada no cambia hasta que otro revisor o administrador apruebe la propuesta; al aprobarla, el cambio se aplica solo.</p>
    <${E} id=${Je("tipo")} label="Tipo de cambio" error=${S("tipo")}>
      <${z}
        id=${Je("tipo")}
        value=${g.tipo}
        onChange=${T=>y("tipo",T)}
        options=${[...g.tipo?[]:[{value:"",label:"Elija el cambio"}],...q.map(T=>({value:T,label:rr(T)}))]}
        invalid=${!!S("tipo")}
        describedBy=${k("tipo")}
      />
    <//>
    ${O}
    <${E} id=${Je("motivo")} label="Motivo" hint="Lo lee quien revisa la propuesta, y queda en ella." error=${S("motivo")}>
      <${se}
        id=${Je("motivo")}
        value=${g.motivo}
        onInput=${T=>y("motivo",T)}
        rows=${3}
        maxLength=${or}
        invalid=${!!S("motivo")}
        describedBy=${k("motivo",!0)}
      />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${p}>Enviar la propuesta<//>
      <${_} variant="secondary" disabled=${p} onClick=${f}>Cancelar<//>
    </div>
  </form>`}function Rm({sections:e,draftKey:o,busy:r,error:t,onSubmit:n,onCancel:i}){let[s,l]=ke(`${o}:elegida`,e[0]?.title??""),[p,d]=ke(`${o}:textos`,Object.fromEntries(e.map(h=>[h.title,h.content]))),[c,m]=ke(`${o}:motivo`,""),[f,u]=v({}),$=_e(),g=e.filter(h=>p[h.title]!==h.content);oo(g.length>0,br);let b=h=>{if(h.preventDefault(),r)return;let y=g.find(S=>(p[S.title]??"").length>2e5),C={};if(y&&(C.contenido=`«${y.title}» supera ${2e5.toLocaleString("es")} caracteres.`),c.trim().length>co&&(C.motivo=`Escriba hasta ${co} caracteres.`),u(C),y){l(y.title),$("seccion-contenido");return}if(C.motivo){$("seccion-motivo");return}n({operaciones:nd(e,p),motivo:c.trim()})},w=e.map(h=>({value:h.title,label:`${"— ".repeat(Math.max(0,h.level-2))}${h.title}${g.includes(h)?" (modificada)":""}`}));return a`<form class="grid gap-4 max-w-none p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${b} noValidate>
    ${t?a`<${A} ...${t} />`:null}
    <${E} id="seccion-nombre" label="Sección" hint="Se guardan todas las secciones modificadas.">
      <${z} id="seccion-nombre" value=${s} onChange=${l} options=${w} describedBy="seccion-nombre-hint" />
    <//>
    <div class="grid gap-3 @min-[52rem]:grid-cols-2" data-editor>
    <${E}
      id="seccion-contenido"
      label=${`Contenido de «${s}»`}
      hint="En Markdown. Las subsecciones no aparecen aquí y no cambian."
      error=${f.contenido}
    >
      <${se}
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
      ${hr({text:p[s]??""})}
    </section>
    </div>
    <${E} id="seccion-motivo" label="Motivo (opcional)" hint="Queda en el historial, con el cambio." error=${f.motivo}>
      <${N}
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
  </form>`}function Am({result:e}){return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="entrada-validacion" aria-live="polite">
    <${P} level=${2} id="entrada-validacion" focusable>Validación<//>
    ${e.valid?a`<p class="px-3 py-2 rounded-lg bg-ok-tenue font-medium text-ok">Cumple el esquema y las reglas del vault, y sus enlaces llevan a notas que existen.</p>`:a`<p class="px-3 py-2 rounded-lg bg-error-tenue font-medium text-error">${W(e.errors.length,"problema","problemas")}</p>
            <ul class="grid gap-1.5 p-0 list-none">
              ${e.errors.map((o,r)=>a`<li key=${r} class="flex flex-wrap items-baseline gap-x-2 gap-y-1 px-3 py-2 rounded-lg bg-hundido [&_code]:px-1 [&_code]:[border-radius:0.25rem] [&_code]:bg-superficie">
                  <code>${o.field}</code>
                  <span class="text-nota text-suave basis-full">${o.message}</span>
                </li>`)}
            </ul>`}
  </section>`}var u_=new Set(["actualizado","actualizado_por"]);function Vi(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").trim().toLowerCase()}function Hi(e){return new Map(pr(e.body).map(o=>[Vi(o.title),o]))}function Lm(e){return e==null||e===""?"(sin valor)":Array.isArray(e)?e.map(String).join(`
`):String(e)}function m_(e,o){let t=[...new Set([...Object.keys(e.frontmatter),...Object.keys(o.frontmatter)])].filter(l=>!u_.has(l)&&JSON.stringify(e.frontmatter[l])!==JSON.stringify(o.frontmatter[l])),n=Hi(e),i=Hi(o),s=[...new Set([...n.keys(),...i.keys()])].filter(l=>n.get(l)?.content!==i.get(l)?.content).map(l=>i.get(l)?.title??n.get(l)?.title??l);return{fields:t,sections:s}}function Pm(e,o,r){let t=m_(e,o),n=new Set(t.sections.map(Vi)),i=Hi(o),s=[];for(let l of r)if(l.op==="replace_section"){let p=Vi(l.seccion);n.has(p)&&s.push({part:`seccion:${p}`,label:l.seccion,mine:l.contenido,theirs:i.get(p)?.content??"(sin valor)"})}else if(t.fields.includes(l.campo)&&!s.some(p=>p.part===`campo:${l.campo}`)){let p=l.op==="set_field"?Lm(l.valor):`agregar ${l.destino_id}`;s.push({part:`campo:${l.campo}`,label:Xe(l.campo),mine:p,theirs:Lm(o.frontmatter[l.campo])})}return{other:t,clashes:s}}var[f_,g_,b_]=Ga.map(e=>e.value),ln={verificacion:"pendiente"},$_=new Map([["Opciones",{tipo:"opcion"}],["Documentos",{tipo:"documento"}],["Cambios",{tipo:f_}],["Módulos",{tipo:"modulo"}],["Decisiones",{tipo:"decision"}],["Conocimiento por verificar",{...ln,tipo:g_}],["Catálogo por aceptar",{...ln,tipo:b_}],["Pendientes de verificación",ln],["Pendientes",ln]]);function Dm(e,o){let r=$_.get(e.trim());if(!r||!o.project)return;let t=o.type==="modulo"?{proyecto:o.project,modulo:o.id}:{proyecto:o.project};return`/entradas?${new URLSearchParams({...t,...r})}`}function dn(e,o){let r=I(e?`${e}?limit=${o}`:null),t=`${e}@${r.data?.commits[0]?.sha??""}`,[n,i]=v({key:"",commits:[],next:void 0}),s=n.key===t?n:{key:t,commits:[],next:r.data?.next_cursor},l=ae(async()=>{if(!e||!s.next)return;let p=await M.get(`${e}?limit=${o}&cursor=${s.next}`);i({key:t,commits:[...s.commits,...p.commits],next:p.next_cursor})});return{data:r.data?{...r.data,commits:[...r.data.commits,...s.commits]}:r.data,loading:r.loading,error:r.error,reload:r.reload,hasMore:!!s.next,busy:l.busy,more:l.run}}var v_={util:"Útil",incorrecta:"Incorrecta",desactualizada:"Desactualizada"};function Im({reads:e,lastRead:o,reports:r=[]}){return e===void 0?null:a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="entrada-uso">
    <h2 id="entrada-uso" class="mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0">Uso</h2>
    <p>${e?`Leída ${W(e,"vez","veces")}; la última, el ${Oe(o)}.`:"Nadie la leyó todavía por MCP ni por el panel."}</p>
    ${r.length?a`<ul class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            ${r.map(t=>a`<li>
                <${J} tone=${t.resultado==="util"?"ok":t.atendido?"neutral":"warn"} dot=${!0}>${v_[t.resultado]}<//>
                ${" "}${t.por}, el ${Oe(t.en)}${t.nota?`: ${t.nota}`:""}
                ${t.atendido?a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota"> (atendido por ${t.atendido.por})</span>`:null}
              </li>`)}
          </ul>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Sin reportes de quienes la usaron.</p>`}
  </section>`}var h_={comprobada:{tone:"ok",label:"Commits en la rama"},"no-encontrada":{tone:"danger",label:"Commits que no están en la rama"},"sin-acceso":{tone:"warn",label:"Sin acceso al repositorio"},"sin-comprobar":{tone:"neutral",label:"Sin comprobar todavía"}};function Gi(e){if(!e)return null;let o=h_[e.estado]??{tone:"neutral",label:"Sin comprobar todavía"};return a`<${J} tone=${o.tone} dot=${!0}>${o.label}<//>`}function Bm({evidence:e,busy:o=!1,failure:r=null,onCheck:t}){return e?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="entrada-evidencia">
    <h2 id="entrada-evidencia" class="mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0">Evidencia</h2>
    <p>${Gi(e)}${e.comprobada_en?` Comprobada el ${Oe(e.comprobada_en)}.`:""}</p>
    ${e.faltan?.length?a`<p>No están en la rama: ${e.faltan.map(n=>a`<code>${n}</code> `)}</p>`:null}
    ${e.motivo?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.motivo}</p>`:null}
    ${e.estado==="no-encontrada"?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Así no se verifica: devuélvala a su autor para que corrija la rama o los commits.</p>`:null}
    ${r?a`<${A} ...${r} />`:null}
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} variant="secondary" busy=${o} onClick=${t}>Comprobar ahora<//></div>
  </section>`:null}var Ki=["fix","funcionalidad","decision","conocimiento","opcion-nueva","arquitectura"],__=["proyecto","modulo","opcion","documento"],y_=[...Ki,...__],Qi=[7,14,30],_t=50,Wi=[{value:"no-encontrada",label:"Commits fuera de su rama"}],Yi=[{value:"",label:"La creación"},{value:"resolucion",label:"La resolución"}],pn={proyecto:"",modulo:"",autor:"",tipo:"",estado:"",espera:"",evidencia:"",espera_desde:""};function qm(e,o){let r=new URLSearchParams({clase:"conocimiento",limit:String(_t)});return o&&r.set("cursor",String(o)),e.proyecto&&r.set("project",e.proyecto),e.modulo&&r.set("modulo",e.modulo),e.autor&&r.set("autor",e.autor),e.tipo&&r.set("tipo",e.tipo),e.estado&&r.set("estado",e.estado),e.espera&&r.set("espera_min",e.espera),e.evidencia&&r.set("evidencia",e.evidencia),e.espera_desde&&r.set("espera_desde",e.espera_desde),`/verification/queue?${r}`}function Nm(e){return e?`/verification/groups?${new URLSearchParams({project:e})}`:"/verification/groups"}function Mm(e,o){return e.muestra.every(r=>o.includes(r.id))}function jm(e,o){return{grupo:e.grupo,vistas:e.muestra.map(r=>r.id).filter(r=>o.includes(r))}}function cn(e){return[e.proyecto,e.modulo].filter(Boolean).join(" / ")||"Sin proyecto"}var Xi=[{value:"verificado",label:"Verificada: qué se comprobó"},{value:"devuelta",label:"Devuelta al autor: qué está mal o qué falta"},{value:"no-verificable",label:"No verificable: por qué no se puede comprobar"}],Om=20;function Fm(e,o){if(!Xi.some(r=>r.value===e))return"Elija el veredicto.";if(o.trim().length<Om)return`La nota dice qué se comprobó: ${Om} caracteres o más.`}function zm(e,o,r){return{expected_version:e.version,operaciones:[{op:"set_verdict",veredicto:o,nota:r.trim()}]}}function Um(e,o,r=!1){return ve(o,"revisor")&&y_.includes(String(e.tipo))&&(e.verificacion==="pendiente"||r)}var yt=50;function Vm(e,o){let r=new URLSearchParams({limit:String(yt)});return o&&r.set("cursor",String(o)),e&&r.set("project",e),`/verification/review?${r}`}function Hm(e){if(e.revisar_en)return e.revision_vencida?{due:!0,text:`Le toca revisarse de nuevo desde el ${qe(e.revisar_en)}: si sigue vigente, verifíquela otra vez con lo que comprobó; si no, devuélvala o proponga retirarla.`}:{due:!1,text:`Se revisa de nuevo el ${qe(e.revisar_en)}.`}}var x_=4;function Gm(e,o){let r=o.at(-1)?.curacion.veredictos??0,t=o.slice(0,-1).slice(-x_),n=t.length?t.reduce((s,l)=>s+l.curacion.veredictos,0)/t.length:0,i=[`${W(e,"entrada","entradas")} por verificar`,`${W(r,"veredicto","veredictos")} esta semana`];if(e>0&&n>0){let s=Math.ceil(e/n);i.push(s===1?"a este ritmo, alrededor de 1 semana":`a este ritmo, unas ${s} semanas`)}else e>0&&i.push("sin veredictos en las últimas semanas, no hay un plazo que estimar");return i.join(" · ")}function Km({choice:e,note:o,busy:r=!1,error:t,onChoice:n,onNote:i,onSubmit:s}){let l=Fm(e,o);return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="entrada-veredicto">
    <${P} level=${2} id="entrada-veredicto">Verificación<//>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Esta entrada espera el veredicto de un revisor. Diga qué comprobó: la nota queda en la entrada y en su historial.</p>
    <${E} id="veredicto-elegido" label="Veredicto">
      <${z} id="veredicto-elegido" value=${e} onChange=${n} options=${[{value:"",label:"Elija uno"},...Xi]} />
    <//>
    <${E} id="veredicto-nota" label="Nota" hint="Qué comprobó, qué está mal o falta, o por qué no se puede comprobar: 20 caracteres o más." error=${t}>
      <${se}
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
  </section>`}function Qm({editable:e,editsSections:o,proposes:r,proposesFields:t,retires:n,admin:i}){let s=e?o?"secciones":"campos":void 0,l=[];r&&l.push("proponer"),t&&l.push("proponer-campos"),e&&s!=="campos"&&l.push("campos");let p=["validar"];return i&&p.push("auditoria"),n&&p.push("retirar"),s?{main:s,beside:l,more:p}:{beside:l,more:p}}var w_=30,Ji=[{key:"contenido",label:"Contenido"},{key:"ficha",label:"Ficha"},{key:"enlaces",label:"Enlaces"},{key:"historial",label:"Historial"}],k_=[...Ji.slice(0,3),{key:"opciones",label:"Opciones"},...Ji.slice(3)],E_={campos:"fields",secciones:"sections"};function Wm(e,o){return e instanceof de?e.code==="VERSION_CONFLICT"?{...o,error:{...o.error,detail:"Alguien la modificó mientras usted la editaba. Lo que escribió sigue aquí: arriba se ve qué cambió y qué puede hacer."}}:e.code==="SENSITIVE_CHANGE"?{...o,error:{...o.error,detail:"Necesita una propuesta que apruebe otro revisor o administrador."}}:o:o}function S_(e){return e.flatMap(({key:o,value:r})=>{let t=o.split("#")[1]??o;return r&&typeof r=="object"&&!Array.isArray(r)?Object.entries(r).map(([n,i])=>`${t} · ${n}: ${Array.isArray(i)?i.join(", "):String(i)}`):[`${t}: ${String(r)}`]}).join(`
`)}function C_(e,o){let{tipo:r,usuario:t,codigo:n}=e.frontmatter;if(r==="propuesta")return{to:`/propuestas/${e.id}`,label:"Revisar la propuesta"};if(r==="documento")return{to:`/documentos/${e.id}`,label:"Abrir el documento"};if(r==="proyecto"&&typeof n=="string")return{to:`/proyectos/${n}`,label:"Abrir el proyecto"};if(o&&r==="usuario"&&typeof t=="string")return{to:`/usuarios/${t}`,label:"Abrir el usuario"}}function Ym(e){return{id:e.id,version:e.version,title:String(e.frontmatter.titulo??""),module:so(e.frontmatter.modulo),body:e.body,frontmatter:e.frontmatter}}function T_(e){return e?e.due?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">${e.text}</p>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.text}</p>`:null}function Xm({params:e}){let o=e.id??"",r=Ve.test(o),t=`/entries/${o}`,n=Ee(),i=ve(n?.user.role??"","admin"),s=I(r?t:null),[l,p]=ke(`entrada:${o}:modo`,E_[e.editar??""]??"view"),[d,c]=v("contenido"),[m,f]=v(!1),u=dn(r&&d==="historial"?`${t}/history`:null,w_),[$,g]=v(null),[b,w]=v(null),[h,y]=v(null),[C,S]=v(!1),[k,F]=v(""),[O,q]=v(""),T=ae(async()=>{let ee=k.trim();if(ee.length<10||ee.length>1e3){q("Escriba la pregunta, de 10 a 1000 caracteres.");return}let $e=await M.post(`/entries/${o}/pregunta`,{texto:ee});G({kind:"ok",title:"Pregunta enviada",detail:`${$e.para} la ve en sus avisos.`}),S(!1),F("")}),[V,R]=v(""),[x,D]=v(""),[oe,ne]=v(null),[te,j]=v(null),[Z,ue]=v(!1),[Pe,B]=v(0),[ie,Ce]=v(Nr("",{})),[ye,me]=ke(`entrada:${o}:campos-propuesta`,!1),He=vt(),$o=vt(),vo=_e(),L=s.data,re=I(r?`/proposals?${new URLSearchParams({estado:"pendiente",entrada:o,limit:"5"})}`:null),fe=L?ed(L.frontmatter):void 0,Me=typeof L?.frontmatter.tipo=="string"?L.frontmatter.tipo:"",Ue=I(l==="propose"&&fe&&Qe.test(fe)?`/projects/${fe}/modules`:null),To=L?.frontmatter.commits,nr=d==="ficha"&&Array.isArray(To)&&To.length>0&&!si(L?.frontmatter??{},void 0)||l==="fields"&&Me==="modulo",Ct=I(nr&&fe&&Qe.test(fe)?`/projects/${fe}`:null),Tt=L?si(L.frontmatter,Ct.data?.ficha.frontmatter.repositorios):void 0,yr=Ct.data?.ficha.frontmatter.repositorios,U=I(l==="fields"&&Me==="proyecto"?"/config":null),le=I(r&&d==="opciones"&&Me==="modulo"&&fe&&Qe.test(fe)?`/projects/${fe}/modules/${o}/options`:null),je=()=>{s.reload(),u.reload(),g(null),w(null)},ro=ee=>{p(ee),vo(Ze)},no=()=>ro("view"),No=()=>{Ro.clear(),j(null),s.reload(),no()},Ro=he(async ee=>{if(L){if(ne(ee),j(null),ee.operaciones.length){let $e=await xs(L,ee);G($e.sin_cambios?{kind:"ok",title:"No había cambios que guardar"}:{kind:"ok",title:"Cambios guardados",detail:`Commit ${pe($e.commit)}`}),je()}else G({kind:"ok",title:"No había cambios que guardar"});no()}},Wm),xs=async(ee,$e)=>{try{return await M.patch(t,{expected_version:ee.version,operaciones:$e.operaciones,...$e.motivo?{motivo:$e.motivo}:{}})}catch(uo){if(uo instanceof de&&uo.code==="VERSION_CONFLICT"&&L){let Kr=await M.get(t);j({...Pm(L,Kr,$e.operaciones),fresh:Kr,change:$e})}throw uo}},ws=ae(async()=>{if(!te)return;let ee=await xs(te.fresh,te.change);G({kind:"ok",title:"Cambios guardados sobre la versión nueva",detail:`Commit ${pe(ee.commit??"")}`}),j(null),Ro.clear(),je(),no()}),Vr=ee=>{Ro.clear(),xr.clear(),me(!1),Ce(ee),ro("propose")},Rt=e.retirar_a_favor_de??"",[ks,Tb]=v(!1);K(()=>{!L||ks||!Ve.test(Rt)||Rt===L.id||(Tb(!0),Vr(tm(L.frontmatter,Rt)))},[L,Rt,ks]);let Es=()=>{xr.clear(),s.reload(),no()},Ss=ee=>{me(ee),ro("fields")},Rb=ee=>{if(L){if(!ee.operaciones.length){G({kind:"ok",title:"No había cambios que proponer"});return}Vr(qi("cambiar_campos",ee,L.body,L.frontmatter))}},xr=he(async ee=>{if(!L)return;let $e=io(),uo=await M.post("/proposals",nm(ee,Ym(L)));G({kind:"ok",title:`Propuesta ${uo.id} creada`,detail:uo.aviso??"La aprueba o la rechaza otro revisor o administrador."}),ho(null),Mo($e,`/propuestas/${uo.id}`)},Wm),[xn,Cs]=v(""),[Ts,Rs]=v(""),[Ab,As]=v(void 0),[wn,Lb]=v(null),Ls=ae(async()=>{if(!L)return;As(void 0);try{await M.patch(t,zm(L,xn,Ts)),G({kind:"ok",title:{verificado:"Entrada verificada",devuelta:"Entrada devuelta a su autor","no-verificable":"Entrada marcada como no verificable"}[xn]??"Veredicto guardado",detail:L.id})}catch($e){throw $e instanceof de&&$e.code==="VERSION_CONFLICT"&&s.reload(),$e instanceof de&&($e.code==="OWN_ENTRY"||$e.code==="EVIDENCE_NOT_FOUND")&&As($e.message),$e}Cs(""),Rs(""),je();let ee=await M.get("/verification/queue?clase=conocimiento&limit=5").catch(()=>{});Lb(ee?.results?.find($e=>$e.id!==L.id&&$e.autor!==n?.user.user)??null)}),Ps=ae(async()=>{await M.post(`${t}/evidence/check`),s.reload()}),Ds=ae(async()=>{w(await M.post(`${t}/validate`)),vo("entrada-validacion")}),Is=ae(async ee=>{let $e=u.data?.commits??[],uo=$e[ee],Kr=$e[ee+1];if(!uo||!Kr)return;let Fb=await M.get(`${t}/history?limit=1&from=${Kr.sha}&to=${uo.sha}`);g({sha:uo.sha,title:`Cambios del commit ${pe(uo.sha)} (${Y(uo.date)}, ${uo.author})`,diff:Fb.diff??{diff:"",truncated:!1}}),vo("entrada-diff")}),Bs=ae(async ee=>{if(!L)return;let $e=await M.post(`${t}/restore`,{commit:ee.sha,expected_version:L.version,motivo:V.trim()});G({kind:"ok",title:"Versión restaurada",detail:`Quedó como en ${pe(ee.sha)}; commit ${pe($e.commit)}.`}),je()}),Pb=ee=>{R(""),D(""),y(ee)},Db=async()=>{if(!h)return;let ee=V.trim();if(ee.length<5||ee.length>co){D(`Explique el motivo en 5 a ${co} caracteres: queda en el historial.`),vo("restaurar-motivo");return}await Bs.run(h),y(null)};if(!r)return a`<${X} title="Entrada">
      <${Ae} title="No existe esa entrada."><${Q} to="/entradas">Volver a Entradas<//><//>
    <//>`;let Hr=L?String(L.frontmatter.titulo??o):o,At=!!(L&&di(Me)),Os=li(Me),Ao=L&&!At?"view":l,kn=L&&!L.truncated?ad(L.body):[],En=L?C_(L,i):void 0,wr=L&&At?em(L.frontmatter,n?.user.role??"",L.truncated,L.contiene??0):[],qs=L?Ym(L):void 0,Sn=Ro.failure&&oe?rm(Ro.failure.suggestion,oe.operaciones):void 0,Ns=Sn&&wr.includes(Sn)?Sn:void 0,Ms=Ro.failure?{...Ro.failure.error,...Ns&&L&&oe?{action:{label:"Proponer este cambio",onClick:()=>Vr(qi(Ns,oe,L.body,L.frontmatter))}}:{}}:null,Ib=!!(L&&wr.includes("cambiar_campos")&&om(L.frontmatter)),Bb=(re.data?.propuestas??[]).map(ee=>ee.id),Gr=s.loading&&!L?a`<${H} label="Cargando la entrada" />`:null,Cn=L?Ad(`entrada:${o}@`,`entrada:${o}@${L.version}`):[],Ob=Cn.length?a`<section class="group/banner-warn p-4 px-3.5 py-2.5 border border-linea/70 rounded-lg bg-aviso-tenue shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="note">
        <p>Hay cambios sin guardar escritos sobre una versión anterior de esta entrada: la entrada cambió desde entonces. Compárelos con la actual y vuelva a hacerlos si hace falta.</p>
        ${Z?a`<pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${S_(Cn)}</pre>`:null}
        <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${_} variant="secondary" onClick=${()=>ue(!Z)}>${Z?"Ocultar lo que había escrito":"Ver lo que había escrito"}<//>
          <${_}
            variant="secondary"
            onClick=${()=>{Ld(Cn.map(ee=>ee.key)),ue(!1),B(Pe+1)}}
          >
            Descartarlos
          <//>
        </div>
      </section>`:null,js=te&&(Ao==="fields"||Ao==="sections")?a`<${km} conflict=${te} busy=${ws.busy} onApply=${()=>ws.run()} onDiscard=${No} />`:null,Tn=L?`entrada:${o}@${L.version}`:"";if(L&&Ao==="fields")Gr=a`${js}${ye?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Los cambios no se guardan aquí: al continuar, forman una propuesta que aprueba otro revisor o administrador.</p>`:null}
      <${zc}
        fields=${ra(Me,L.frontmatter,{repositorios:Array.isArray(yr)?yr.map(String):[],areas:U.data?.areas??[]})}
        draftKey=${`${Tn}#campos${ye?"-propuesta":""}`}
        entryId=${L.id}
        search=${$o}
        busy=${Ro.busy}
        error=${ye?null:Ms}
        onSubmit=${ye?Rb:Ro.submit}
        onCancel=${No}
      />`;else if(L&&Ao==="sections")Gr=kn.length?a`${js}<${Rm}
          sections=${kn}
          draftKey=${`${Tn}#secciones`}
          busy=${Ro.busy}
          error=${Ms}
          onSubmit=${Ro.submit}
          onCancel=${No}
        />`:a`<${Ae} title="Esta nota no tiene secciones que se puedan editar aquí."><${_} variant="secondary" onClick=${No}>Volver<//><//>`;else if(L&&qs&&Ao==="propose")Gr=wr.length?a`<${Tm}
          kinds=${wr}
          initial=${ie}
          target=${qs}
          state=${L.frontmatter.estado}
          incoming=${L.links.in}
          modules=${Ue.data??void 0}
          replacement=${{...He,onSearch:()=>He.onSearch()}}
          draftKey=${`${Tn}#propuesta`}
          busy=${xr.busy}
          error=${xr.failure?.error??null}
          serverFields=${xr.failure?.fields}
          onSubmit=${xr.submit}
          onCancel=${Es}
        />`:a`<${Ae} title="Sobre esta nota no se proponen cambios desde aquí."><${_} variant="secondary" onClick=${Es}>Volver<//><//>`;else if(L){let ee=a`<${_m}
      body=${L.body}
      title=${Hr}
      truncated=${L.truncated}
      raw=${m}
      onRaw=${f}
      known=${[...L.links.out,L.id]}
      viewLink=${$e=>Dm($e,{id:L.id,type:Me,project:fe})}
    />`;d==="ficha"&&(ee=a`<${Bc} frontmatter=${L.frontmatter} path=${L.ruta} repository=${Tt} />`),d==="enlaces"&&(ee=a`<${xm} outgoing=${L.links.out} incoming=${L.links.in} />`),d==="opciones"&&(ee=a`${le.error?a`<${A} ...${le.error} onRetry=${le.reload} />`:null}
        ${le.data?a`<${Em} options=${le.data.results} />`:le.loading?a`<${H} label="Cargando las opciones" />`:null}`),d==="historial"&&(ee=a`${u.error?a`<${A} ...${u.error} onRetry=${u.reload} />`:null}
        ${u.data?a`<${nn} commits=${u.data.commits} shown=${$?.sha} onShowDiff=${Is.run} onRestore=${i?Pb:void 0} />
                ${u.hasMore?a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} variant="secondary" busy=${u.busy} onClick=${()=>u.more()}>Ver más<//></div>`:null}`:u.loading?a`<${H} label="Cargando el historial" />`:null}
        ${Is.busy?a`<${H} label="Cargando los cambios" />`:null}
        ${$?a`<div id="entrada-diff" tabindex="-1"><${on} title=${$.title} diff=${$.diff.diff} truncated=${$.diff.truncated} /></div>`:null}`),Gr=a`${L.aviso?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
              ${L.aviso}${L.reemplazada_por?a` <${Q} to=${`/entradas/${L.reemplazada_por}`}>Abrir ${L.reemplazada_por}<//>`:null}
            </p>`:null}
      ${T_(Hm(L))}
      <${Sm} ids=${Bb} />
      ${b?a`<${Am} result=${b} />`:null}
      <div class="grid items-start gap-5 @min-[45rem]:[grid-template-columns:minmax(0,_1fr)_15.5rem] @min-[58rem]:[grid-template-columns:minmax(0,_1fr)_18.5rem]">
        <div class="group/detail-main grid gap-3.5 min-w-0 [&_[role=tabpanel]]:p-4 [&_[role=tabpanel]]:border [&_[role=tabpanel]]:rounded-xl [&_[role=tabpanel]]:border-linea/70 [&_[role=tabpanel]]:bg-superficie [&_[role=tabpanel]]:shadow-suave">
          <${bo} id="entrada" label="Partes de la entrada" tabs=${Me==="modulo"?k_:Ji} current=${d} onChange=${c}>${ee}<//>
        </div>
        <aside class="group/detail-rail grid gap-3.5 min-w-0" aria-label="Verificación y uso">
          ${wn?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
                  <${P} level=${3}>Siguiente por verificar<//>
                  <p>${wn.titulo}</p>
                  <div><${Q} to=${`/entradas/${wn.id}`} variant="primary">Abrir la siguiente<//></div>
                </section>`:null}
          ${Um(L.frontmatter,n?.user.role??"",L.revision_vencida===!0)?a`<${Km}
                choice=${xn}
                note=${Ts}
                busy=${Ls.busy}
                error=${Ab}
                onChoice=${Cs}
                onNote=${Rs}
                onSubmit=${Ls.run}
              />`:null}
          ${ve(n?.user.role??"","revisor")?a`<${Bm} evidence=${L.evidencia} busy=${Ps.busy} onCheck=${Ps.run} />`:null}
          <${Im} reads=${L.lecturas} lastRead=${L.ultima_lectura} reports=${L.reportes} />
        </aside>
      </div>`}let Lt=Qm({editable:At,editsSections:At&&kn.length>0,proposes:wr.length>0,proposesFields:Ib,retires:wr.includes("retirar"),admin:i}),Fs=(ee,$e)=>L?ee==="secciones"?a`<${_} key=${ee} variant=${$e} onClick=${()=>ro("sections")}>Editar secciones<//>`:ee==="campos"?a`<${_} key=${ee} variant=${$e} onClick=${()=>Ss(!1)}>Editar campos<//>`:ee==="proponer"?a`<${_} key=${ee} variant=${$e} onClick=${()=>Vr(Nr("",L.frontmatter))}>Proponer un cambio<//>`:ee==="proponer-campos"?a`<${_} key=${ee} variant=${$e} onClick=${()=>Ss(!0)}>Proponer un cambio de campos<//>`:null:null,zs=L?{validar:{key:"validar",label:Ds.busy?"Validando…":"Validar",onSelect:Ds.run},auditoria:{key:"auditoria",label:"Ver en la auditoría",to:ga({entrada:L.id})},retirar:{key:"retirar",label:"Retirar esta entrada",danger:!0,onSelect:()=>Vr(Nr("retirar",L.frontmatter))},preguntar:{key:"preguntar",label:"Preguntar al autor",onSelect:()=>S(!0)}}:{},Rn=typeof L?.frontmatter.creado_por=="string"?/^\[\[USR-([^\]|#]+)/.exec(L.frontmatter.creado_por)?.[1]??"":"",qb=!!(Rn&&Rn!==n?.user.user),Nb=L&&Ao==="view"?a`<${Zt} id="entrada-mas" items=${[...Lt.more,...qb?["preguntar"]:[]].flatMap(ee=>zs[ee]?[zs[ee]]:[])} />
          ${En?a`<${Q} to=${En.to} variant="secondary">${En.label}<//>`:null}
          ${Lt.beside.map(ee=>Fs(ee,"secondary"))}
          ${Lt.main?Fs(Lt.main,"primary"):null}`:null,An=L?L.frontmatter.estado_cambio??L.frontmatter.estado_decision??L.frontmatter.estado_proyecto:void 0,Ln=L?.frontmatter.estado,Mb=L&&Ao==="view"?a`<${J}>${Ge(Me)}<//>
          ${An?a`<${xo} value=${An} />`:null}
          ${!An||Ln&&Ln!=="vigente"?a`<${xo} value=${Ln} />`:null}
          ${L.frontmatter.verificacion?a`<${So} value=${L.frontmatter.verificacion} />`:null}`:null,jb=L&&Ao==="view"?a`<code class="text-nota text-suave">${L.id}</code>
          <${lm} steps=${Dc(L.frontmatter)} />
          ${Os?a`<span>No se edita aquí: ${Os}.</span>`:null}`:null,Pt=`Editar ${Hr}`;return Ao==="view"?Pt=Hr:Ao==="propose"?Pt=`Proponer un cambio en ${Hr}`:Ao==="fields"&&ye&&(Pt=`Proponer un cambio de campos en ${Hr}`),a`<${X} title=${Pt} badges=${Mb} meta=${jb} mark=${a`<${Eo} type=${Me} size="lg" />`} actions=${Nb}>
    ${s.error?a`<${A} ...${s.error} onRetry=${s.reload} />`:null}
    ${Ob}
    ${Gr}
    <${Se}
      id="restaurar"
      open=${h!==null}
      title="¿Volver a esta versión?"
      description=${h?`La nota queda como la dejó el commit ${pe(h.sha)} (${Y(h.date)}). Es un cambio nuevo: el historial conserva todo.`:""}
      confirmLabel="Restaurar"
      busy=${Bs.busy}
      onConfirm=${Db}
      onCancel=${()=>y(null)}
    >
      <${E} id="restaurar-motivo" label="Motivo" error=${x}>
        <${se}
          id="restaurar-motivo"
          value=${V}
          onInput=${ee=>{R(ee),D("")}}
          rows=${3}
          maxLength=${co}
          invalid=${!!x}
          describedBy=${x?"restaurar-motivo-error":void 0}
          required
        />
      <//>
    <//>
    <${Se}
      id="preguntar"
      open=${C}
      title="Preguntar al autor"
      description=${`La pregunta le llega a ${Rn} en sus avisos, en el panel y en Claude Code.`}
      confirmLabel="Enviar la pregunta"
      busy=${T.busy}
      onConfirm=${()=>T.run()}
      onCancel=${()=>S(!1)}
    >
      <${E} id="preguntar-texto" label="Pregunta" error=${O}>
        <${se}
          id="preguntar-texto"
          value=${k}
          onInput=${ee=>{F(ee),q("")}}
          rows=${4}
          maxLength=${1e3}
          invalid=${!!O}
          describedBy=${O?"preguntar-texto-error":void 0}
          required
        />
      <//>
    <//>
  <//>`}var R_={construido:{label:"Construido",tone:"ok"},sin_cambios:{label:"Sin cambios",tone:"neutral"},error:{label:"Error",tone:"danger"}},A_={sondeo:"Sondeo",panel:"Panel",webhook:"Webhook"};function Jm({jobs:e}){return a`<${ce}
    caption="Últimos trabajos del constructor"
    columns=${[{key:"inicio",label:"Inicio",nowrap:!0,render:r=>Y(r.inicio)},{key:"repositorio",label:"Repositorio",render:r=>a`<span class="block font-medium group-[&]/row-link:font-semibold group-[&]/row-link:text-tinta group-[:hover]/row-link:text-accion group-[:hover]/row-link:underline">${r.proyecto} · ${r.repo}</span>
          <span class="block text-nota text-tenue">${r.rama}${r.commit?a` · <code>${pe(r.commit)}</code>`:null}</span>`},{key:"origen",label:"Origen",nowrap:!0,render:r=>A_[r.origen]??r.origen},{key:"resultado",label:"Resultado",render:r=>{let t=R_[r.resultado]??{label:r.resultado,tone:"neutral"};return a`<${J} tone=${t.tone} dot>${t.label}<//>${r.de_cero?a`<span class="block text-nota text-tenue">de cero</span>`:null}
          ${r.error?a`<span class="block text-nota text-tenue">${r.error}</span>`:null}`}},{key:"duracion",label:"Duración",nowrap:!0,render:r=>`${(r.duracion_ms/1e3).toLocaleString("es",{maximumFractionDigits:1})} s`}]}
    rows=${e}
    rowKey=${r=>`${r.proyecto}/${r.repo}@${r.rama}:${r.inicio}`}
    empty="El constructor todavía no informó trabajos."
  />`}function Zm({process:e,now:o,busy:r,onAction:t}){let n=Hp(e.estado),i=e.estado==="encendido",s=e.desde?a` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${yo(e.desde,o)} (${Y(e.desde)})</span>`:null,l=[{label:"Proceso",value:a`<${J} tone=${n.tone} dot>${n.label}<//>${i&&e.pid?a` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">proceso ${e.pid}</span>`:null}${s}`}];return e.estado==="reiniciando"&&e.proximo_intento&&l.push({label:"Próximo intento",value:a`${Y(e.proximo_intento)} <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">(intento ${e.intento??1} seguido)</span>`}),e.mensaje&&l.push({label:"Motivo",value:e.mensaje}),l.push({label:"Carpeta de espejos",value:a`<code>${e.espejos}</code>`},{label:"graphify",value:a`<code>${e.graphify.programa}</code>${e.graphify.version?a` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">versión ${e.graphify.version}</span>`:null}`}),a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <${ge} items=${l} />
    ${t?a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
            ${i||e.estado==="reiniciando"?a`<${_} variant="secondary" busy=${r==="reiniciar"} disabled=${r!==void 0} onClick=${()=>t("reiniciar")}>Reiniciar<//>
                    <${_} variant="danger" busy=${r==="detener"} disabled=${r!==void 0} onClick=${()=>t("detener")}>Detener<//>`:a`<${_} busy=${r==="encender"} disabled=${r!==void 0} onClick=${()=>t("encender")}>Encender<//>`}
          </div>`:null}
    <${P} level=${3}>Registro<//>
    ${e.registro.length?a`<pre class="max-h-80 m-0 p-3.5 wrap-anywhere overflow-y-auto border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap" tabindex="0" aria-label="Últimas líneas del constructor">${e.registro.join(`
`)}</pre>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Sin líneas todavía: aparecen cuando el constructor arranca.</p>`}
  </div>`}var ef=[{field:"intervaloMinutos",label:"Revisar cada (minutos)",hint:"Cada cuánto pregunta a GitLab por cada repositorio; un proyecto puede tener los suyos.",type:"number",min:"1",max:"1440"},{field:"paralelo",label:"Trabajos a la vez",hint:"Cuántos repositorios mira o construye al mismo tiempo.",type:"number",min:"1",max:"16"},{field:"pesados",label:"Pesados a la vez",hint:"Cuántos de esos pueden ser construcciones pesadas; el resto queda para las livianas.",type:"number",min:"1",max:"16"},{field:"umbralPesadoMinutos",label:"Pesada desde (minutos)",hint:"Una construcción es pesada si la última de su repositorio tardó más, o si nunca se hizo.",type:"number",min:"1",max:"600"},{field:"ventana_desde",label:"Ventana: desde",hint:"Las reconstrucciones de cero programadas de los pesados esperan esta franja.",type:"time"},{field:"ventana_hasta",label:"Ventana: hasta",hint:"Puede pasar la medianoche; la misma hora dos veces es cualquier hora.",type:"time"},{field:"reconstruirCadaDias",label:"De cero cada (días)",hint:"Aunque no cambie nada, cada cuántos días se construye de cero.",type:"number",min:"1",max:"365"},{field:"horaReconstruccion",label:"Desde la hora",hint:"A partir de qué hora de ese día (0 a 23).",type:"number",min:"0",max:"23"}];function of({initial:e,busy:o,error:r,onSubmit:t}){let[n,i]=v(e),[s,l]=v({}),p=_e();return a`<form class="grid gap-4 max-w-none p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${c=>{if(c.preventDefault(),o)return;let m=sc(n);l(m);let f=ef.find(({field:u})=>m[u]);f?p(`constructor-${f.field}`):t(n)}} noValidate>
    ${r?a`<${A} ...${r} />`:null}
    <div class="group/grid grid items-start gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(19rem,_100%),_1fr))]">
      ${ef.map(({field:c,label:m,hint:f,type:u,min:$,max:g})=>{let b=`constructor-${c}`;return a`<${E} key=${c} id=${b} label=${m} hint=${f} error=${s[c]}>
          <${N}
            id=${b}
            type=${u}
            min=${$}
            max=${g}
            value=${n[c]}
            onInput=${w=>{i(h=>({...h,[c]:w})),l(h=>({...h,[c]:void 0}))}}
            invalid=${!!s[c]}
            describedBy=${`${b}-hint${s[c]?` ${b}-error`:""}`}
          />
        <//>`})}
    </div>
    <div class="group/actions flex flex-wrap items-center gap-2 justify-end group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${o}>Guardar<//>
    </div>
  </form>`}function rf({builder:e,now:o}){let r=Wp(e.gitlab,o),t=e.latido?a`${yo(e.latido,o)} <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">(${Y(e.latido)})</span>`:a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">nunca informó</span>`,{constructor:n}=e,i=(e.en_curso??[]).filter(l=>l.fase==="construir"),s=e.en_espera??[];return a`<${ge}
    items=${[{label:"Último informe",value:e.sin_latido?a`<${J} tone="danger" dot>Sin latido<//> ${t}`:e.esperado?a`<${J} tone="ok" dot>Vivo<//> ${t}`:t},{label:"Construyendo",value:i.length?a`<ul class="grid gap-1 p-0 list-none">
              ${i.map(l=>a`<li key=${`${l.proyecto}/${l.repo}`}><strong>${l.proyecto}/${l.repo}</strong>: ${Ea(l,o)}</li>`)}
            </ul>`:a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">nada en este momento</span>`},{label:"En espera",value:s.length?a`<ul class="grid gap-1 p-0 list-none">
              ${s.map(l=>a`<li key=${`${l.proyecto}/${l.repo}`}>${l.proyecto}/${l.repo} <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">(${Kp(l.motivo)})</span></li>`)}
            </ul>`:a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">nada</span>`},{label:"Pedidos del panel",value:String(e.cola.length)},{label:"GitLab",value:a`<${J} tone=${r.tone} dot>${r.label}<//> <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${r.detail}</span>`},{label:"graphify",value:e.graphify??"—"},{label:"Espejos",value:ki(e.espejos_bytes)},{label:"Disco libre",value:ki(e.disco_libre_bytes)},{label:"Cómo trabaja",value:Qp(n)},{label:"Webhook de GitLab",value:a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Sin activar: espera que TI permita a GitLab llamar al servidor (SC-2026-005).</span>`}]}
  />`}function L_({id:e,values:o,errors:r,replacing:t,suggestions:n,onChange:i}){let s=l=>`${e}-${l}-hint${r[l]?` ${e}-${l}-error`:""}`;return a`
    ${t?null:a`<${E}
            id=${`${e}-alcance`}
            label="Alcance (grupo de GitLab)"
            hint=${n.length?`Sin credencial todavía: ${n.join(" · ")}`:"Por ejemplo, https://gitlab.viamatica.com/murano1/muranov3-ia/"}
            error=${r.alcance}
            wide
          >
            <${N}
              id=${`${e}-alcance`}
              value=${o.alcance}
              placeholder=${n[0]??"https://gitlab.viamatica.com/murano1/muranov3-ia/"}
              onInput=${l=>i({alcance:l})}
              invalid=${!!r.alcance}
              describedBy=${s("alcance")}
            />
          <//>`}
    <${E} id=${`${e}-token`} label="Token" hint="Con read_repository. No se vuelve a mostrar." error=${r.token}>
      <${N}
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
      <${N}
        id=${`${e}-usuario`}
        value=${o.usuario}
        onInput=${l=>i({usuario:l})}
        invalid=${!!r.usuario}
        describedBy=${s("usuario")}
      />
    <//>
    <${E} id=${`${e}-vence_en`} label="Vence" hint="Opcional: avisa 14 días antes." error=${r.vence_en}>
      <${N}
        id=${`${e}-vence_en`}
        type="date"
        value=${o.vence_en}
        onInput=${l=>i({vence_en:l})}
        invalid=${!!r.vence_en}
        describedBy=${s("vence_en")}
      />
    <//>
    <${E} id=${`${e}-nota`} label="Nota" hint="Opcional: quién lo creó en GitLab, para qué." error=${r.nota}>
      <${N}
        id=${`${e}-nota`}
        value=${o.nota}
        onInput=${l=>i({nota:l})}
        invalid=${!!r.nota}
        describedBy=${s("nota")}
      />
    <//>`}function tf({id:e,initial:o,replacing:r,suggestions:t,busy:n,submitLabel:i,onSubmit:s,onCancel:l}){let[p,d]=v(o),[c,m]=v({});return a`<form class="grid gap-4 max-w-3xl @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${async u=>{if(u.preventDefault(),n)return;let $=ec(p,{replacing:r});m($),!Object.keys($).length&&await s(p)&&d(r?{...p,token:""}:{...Sa})}} noValidate>
    <${L_}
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
  </form>`}function P_(e){if(!e.vence_en)return a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">—</span>`;let o=e.dias_para_vencer??0;return o<0?a`<${J} tone="danger" dot>Vencida<//> <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.vence_en}</span>`:o<=14?a`<${J} tone="warn" dot>En ${o} días<//> <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.vence_en}</span>`:e.vence_en}function af({view:e,busy:o,onAdd:r,onReplace:t,onRemove:n}){let[i,s]=v(null),l=e.credenciales.find(d=>d.id===i),p=[{key:"alcance",label:"Alcance",render:d=>a`<code>${d.alcance}</code>`},{key:"usuario",label:"Usuario",render:d=>d.usuario},{key:"repos",label:"Repositorios",render:d=>d.repos.length?a`<span title=${d.repos.map(Oo).join(`
`)}>${d.repos.length}</span>`:a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">ninguno</span>`},{key:"gitlab",label:"GitLab",render:d=>{let c=Zp(d.gitlab?.estado);return a`<${J} tone=${c.tone} dot>${c.label}<//>${d.gitlab?a` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${Y(d.gitlab.en)}</span>`:null}`}},{key:"vence",label:"Vence",render:P_},{key:"cargada",label:"Cargada",render:d=>a`${d.cargada_por} <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${Y(d.cargada_en)}</span>`},{key:"acciones",label:"Acciones",nowrap:!0,render:d=>a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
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
            <${J} tone="danger" dot>${e.sin_credencial.length} sin credencial<//>
            <p>Estos repositorios no se traen de GitLab hasta que una credencial los cubra: ${e.sin_credencial.map(Oo).join(", ")}.</p>
          </div>`:null}
    ${l?a`<${P} level=${3}>Reemplazar el token de ${l.alcance}<//>
            <${tf}
              key=${l.id}
              id=${`credencial-${l.id}`}
              initial=${{...Sa,alcance:l.alcance,usuario:l.usuario,nota:l.nota??"",vence_en:l.vence_en??""}}
              replacing=${!0}
              suggestions=${[]}
              busy=${o===l.id}
              submitLabel="Reemplazar"
              onSubmit=${async d=>{let c=await t(l,d);return c&&s(null),c}}
              onCancel=${()=>s(null)}
            />`:a`<${P} level=${3}>Cargar una credencial<//>
            <${tf}
              id="credencial-nueva"
              initial=${Sa}
              replacing=${!1}
              suggestions=${e.sugeridos}
              busy=${o==="nueva"}
              submitLabel="Cargar"
              onSubmit=${r}
            />`}
  </div>`}var xt=e=>`${e.proyecto}/${e.repo}@${e.rama}`;function D_(e,o){if(e.en_curso?.fase==="construir")return Ea(e.en_curso,o,e.ultima_construccion_ms);if(e.pedido)return`${e.pedido.modo==="actualizar"?"actualización pedida":"reconstrucción pedida"} por ${e.pedido.pedido_por} ${yo(e.pedido.pedido_en,o)}`;if(e.estado==="en_cola")return"espera un lugar para construcciones pesadas";if(e.estado==="fallido"&&e.ultimo_trabajo?.error)return e.ultimo_trabajo.error;if(!e.grafo)return"todavía sin grafo";if(!e.activo)return"fuera del plan del constructor"}function Fr({rows:e,now:o,showProject:r=!0,busyKey:t,onUpdate:n,onRebuild:i,onRemove:s,empty:l="Todavía no hay grafos de código."}){let p=[...r?[{key:"proyecto",label:"Proyecto",nowrap:!0,render:d=>d.proyecto}]:[],{key:"repositorio",label:"Repositorio",render:d=>a`<span class="block font-medium group-[&]/row-link:font-semibold group-[&]/row-link:text-tinta group-[:hover]/row-link:text-accion group-[:hover]/row-link:underline">${d.repo==="_contratos"?"Contratos entre repositorios":d.repo}</span>
          <span class="block text-nota text-tenue">${d.rama||"rama por omisión"}</span>`},{key:"commit",label:"Commit",nowrap:!0,render:d=>d.grafo?a`<code>${pe(d.grafo.commit)}</code>${d.grafo.fecha_commit?a`<span class="block text-nota text-tenue">${Oe(d.grafo.fecha_commit)}</span>`:null}`:"—"},{key:"enviado",label:"Enviado",nowrap:!0,render:d=>d.grafo?yo(d.grafo.enviado_en,o):"—"},{key:"nodos",label:"Nodos",nowrap:!0,render:d=>d.grafo?d.grafo.nodos.toLocaleString("es"):"—"},{key:"estado",label:"Estado",render:d=>{let{label:c,tone:m}=Vp(d.estado),f=D_(d,o);return a`<${J} tone=${m} dot>${c}<//>${f?a`<span class="block text-nota text-tenue">${f}</span>`:null}`}}];return(n||i||s)&&p.push({key:"acciones",label:"Acciones",nowrap:!0,render:d=>{let c=t===xt(d),m=d.activo&&d.repo!=="_contratos",f=d.pedido!==void 0&&d.pedido.modo!=="actualizar";return a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          ${n&&m?a`<${_} size="sm" variant="secondary" busy=${c} disabled=${!!d.pedido} onClick=${()=>n(d)}>Actualizar<//>`:null}
          ${i&&m?a`<${_} size="sm" variant="ghost" disabled=${c||f} onClick=${()=>i(d)}>Reconstruir de cero<//>`:null}
          ${s&&d.grafo?a`<${_} size="sm" variant="ghost" disabled=${c} onClick=${()=>s(d)}>Borrar<//>`:null}
        </div>`}}),a`<${ce} caption="Grafos de código" columns=${p} rows=${e} rowKey=${xt} empty=${l} />`}function tr(e,o,r){K(()=>{if(!e)return;let t=setInterval(()=>{document.visibilityState==="visible"&&o()},r);return()=>clearInterval(t)},[e,o,r])}var I_={encender:e=>({title:"Constructor encendido",detail:`Corre como el proceso ${e.pid??"—"} y empieza su primer ciclo ahora; el servidor lo arranca solo cada vez que se levanta.`}),detener:()=>({title:"Constructor detenido",detail:"Los grafos dejan de renovarse hasta que lo encienda otra vez."}),reiniciar:e=>({title:"Constructor reiniciado",detail:`Corre otra vez, como el proceso ${e.pid??"—"}.`})};function nf(e){let[o,r]=v(void 0),[t,n]=v(!1),i=async p=>{r(p);try{let d=await M.post("/graphs/builder/process",{accion:p});d.estado==="fallo"?G({kind:"error",title:"El constructor no arrancó",detail:d.mensaje??""}):G({kind:"ok",...I_[p](d)}),e()}catch(d){let{title:c,detail:m,requestId:f}=Re(d);G({kind:"error",title:c,detail:m,reference:f})}finally{r(void 0),n(!1)}},s=p=>{p==="detener"?n(!0):i(p)},l=a`<${Se}
    id="detener-constructor"
    open=${t}
    title="¿Detener el constructor?"
    description="Corta lo que esté construyendo y los grafos dejan de renovarse desde GitLab hasta que lo encienda otra vez. Tampoco arranca al levantar el servidor."
    confirmLabel="Detener"
    tone="danger"
    busy=${o==="detener"}
    onConfirm=${()=>i("detener")}
    onCancel=${()=>n(!1)}
  />`;return{busy:o,act:s,dialog:l}}function sf(e){let[o,r]=v(void 0),[t,n]=v(null),i=async(c,m,f)=>{r(c);try{return await m(),G({kind:"ok",...f}),e(),!0}catch(u){let{title:$,detail:g,requestId:b}=Re(u);return G({kind:"error",title:$,detail:g,reference:b}),!1}finally{r(void 0)}},s=c=>i("nueva",()=>M.post("/graphs/credentials",oc(c)),{title:"Credencial cargada",detail:"El constructor la recibe ahora y la prueba con GitLab en su próximo minuto."}),l=(c,m)=>i(c.id,()=>M.put(`/graphs/credentials/${encodeURIComponent(c.id)}`,rc(m)),{title:"Token reemplazado",detail:`${c.alcance}: el constructor usa el nuevo desde su próxima llamada a GitLab.`}),p=async()=>{if(!t)return;let c=t;await i(c.id,()=>M.del(`/graphs/credentials/${encodeURIComponent(c.id)}`),{title:"Credencial quitada",detail:`${c.alcance}: sus repositorios no se traen hasta que otra credencial los cubra.`})&&n(null)},d=a`<${Se}
    id="quitar-credencial"
    open=${t!==null}
    title="¿Quitar esta credencial?"
    description=${t?`Se borra la credencial de ${t.alcance}. ${t.repos.length} repositorio(s) dejan de traerse de GitLab hasta que otra los cubra. El token sigue vigente en GitLab: revóquelo ahí si ya no se usa.`:""}
    confirmLabel="Quitar"
    tone="danger"
    busy=${t!==null&&o===t.id}
    onConfirm=${p}
    onCancel=${()=>n(null)}
  />`;return{busy:o,add:s,replace:l,askRemove:n,dialog:d}}function un(e){let[o,r]=v(void 0),[t,n]=v(null),[i,s]=v(!1),l=async(u,$,g)=>{r(u);try{await M.post("/graphs/rebuild",$),G({kind:"ok",...g}),e()}catch(b){let{title:w,detail:h,requestId:y}=Re(b);G({kind:"error",title:w,detail:h,reference:y})}finally{r(void 0)}},p=u=>l(xt(u),{project:u.proyecto,repositorio:u.repo,modo:"actualizar"},{title:"Actualización pedida",detail:`${u.repo}: el constructor pregunta a GitLab en su próximo minuto y construye solo si cambió.`}),d=u=>l(xt(u),{project:u.proyecto,repositorio:u.repo,modo:"reconstruir"},{title:"Reconstrucción pedida",detail:`${u.repo} se construye de cero: el constructor lo toma en su próximo minuto.`}),c=u=>l(`proyecto:${u}`,{project:u,modo:"actualizar"},{title:"Actualización pedida",detail:`Todos los repositorios de ${u}: el constructor pregunta a GitLab en su próximo minuto.`}),m=async()=>{if(t){s(!0);try{let u=new URLSearchParams({project:t.proyecto,repositorio:t.repo,rama:t.rama});await M.del(`/graphs?${u}`),G({kind:"ok",title:"Grafo borrado",detail:`${t.repo} en ${t.rama}: el próximo envío del constructor lo trae de nuevo si sigue activo.`}),n(null),e()}catch(u){let{title:$,detail:g,requestId:b}=Re(u);G({kind:"error",title:$,detail:g,reference:b})}finally{s(!1)}}},f=a`<${Se}
    id="borrar-grafo"
    open=${t!==null}
    title="¿Borrar este grafo?"
    description=${t?`Se borra el grafo de ${t.repo} en la rama ${t.rama} del proyecto ${t.proyecto}. Los agentes dejan de consultarlo hasta que el constructor envíe otro.`:""}
    confirmLabel="Borrar"
    tone="danger"
    busy=${i}
    onConfirm=${m}
    onCancel=${()=>n(null)}
  />`;return{busyKey:o,update:p,rebuild:d,updateProject:c,askRemove:n,dialog:f}}function lf({params:e={}}){let o=Ee(),r=ve(o?.user.role??"","admin"),t=Ho(o?.user),{tabs:n,opening:i}=Jp(t,e.pestana),[s,l]=v(i),p=I("/graphs"),d=I("/graphs/builder"),c=I("/graphs/builder/process"),m=I(t?"/graphs/credentials":null),f=Jr(()=>{p.reload(),d.reload(),c.reload(),m.reload()},[p.reload,d.reload,c.reload,m.reload]);tr(Ar(p.data,d.data)||Gp(c.data),f,15e3);let u=un(f),$=nf(f),g=sf(f),b=he(async h=>{await M.put("/graphs/config/constructor",lc(h)),G({kind:"ok",title:"Ajustes guardados",detail:"El constructor los toma en su próximo minuto."}),d.reload()}),w=Date.now();return a`<${X}
    help=${Fe("/grafos")}
    title="Grafos de código"
    description="Los grafos que consultan los agentes por el MCP kb-grafos, y el constructor que los mantiene al día desde GitLab."
    actions=${a`<${_} variant="secondary" busy=${p.loading||d.loading} onClick=${f}>Actualizar<//>`}
  >
    <${bo} id="grafos" label="Partes de los grafos" tabs=${n} current=${s} onChange=${l}>
    ${s==="grafos"?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="grafos-lista">
      <${P} level=${2} id="grafos-lista">Grafos<//>
      ${p.error?a`<${A} ...${p.error} onRetry=${p.reload} />`:null}
      ${p.data?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
                Un grafo sin enviar en más de ${p.data.dias_aviso} días avisa: su constructor puede haberse detenido. Los repositorios activos sin grafo
                aparecen también.
              </p>
              <${Fr}
                rows=${p.data.grafos}
                now=${w}
                busyKey=${u.busyKey}
                onUpdate=${r?u.update:void 0}
                onRebuild=${r?u.rebuild:void 0}
                onRemove=${r?u.askRemove:void 0}
              />`:p.loading?a`<${H} label="Cargando los grafos" />`:null}
    </section>`:null}
    ${s==="constructor"?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="grafos-constructor">
      <${P} level=${2} id="grafos-constructor">Constructor<//>
      ${c.error?a`<${A} ...${c.error} onRetry=${c.reload} />`:null}
      ${c.data?a`<${Zm}
              process=${c.data}
              now=${w}
              busy=${$.busy}
              onAction=${t?$.act:void 0}
            />`:c.loading?a`<${H} label="Cargando el proceso del constructor" />`:null}
      <${P} level=${3}>Su último informe<//>
      ${d.error?a`<${A} ...${d.error} onRetry=${d.reload} />`:null}
      ${d.data?a`<${rf} builder=${d.data} now=${w} />
              <${P} level=${3}>Últimos trabajos<//>
              <${Jm} jobs=${d.data.trabajos} />`:d.loading?a`<${H} label="Cargando el estado del constructor" />`:null}
      ${t&&d.data?a`<${P} level=${3}>Cómo trabaja<//>
              <${of}
                key=${JSON.stringify(d.data.constructor)}
                initial=${ic(d.data.constructor)}
                busy=${b.busy}
                error=${b.failure?.error??null}
                onSubmit=${b.submit}
              />`:null}
    </section>`:null}
    ${t&&s==="credenciales"?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="grafos-credenciales">
            <${P} level=${2} id="grafos-credenciales">Credenciales de GitLab<//>
            ${m.error?a`<${A} ...${m.error} onRetry=${m.reload} />`:null}
            ${m.data?a`<${af}
                    view=${m.data}
                    busy=${g.busy}
                    onAdd=${g.add}
                    onReplace=${g.replace}
                    onRemove=${g.askRemove}
                  />`:m.loading?a`<${H} label="Cargando las credenciales" />`:null}
          </section>`:null}
    <//>
    ${r?u.dialog:null}
    ${t?$.dialog:null}
    ${t?g.dialog:null}
  <//>`}var B_={problem:"danger",warning:"warn",pending:"warn"};function O_(e,o){return e.length?a`<span class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
    ${e.map(r=>r.kind==="abrir"?a`<${Q} key=${r.label} to=${r.to} variant="secondary">${r.label}<//>`:o?a`<${_} key=${r.label} variant="secondary" size="sm" onClick=${()=>o(r)}>${r.label}<//>`:null)}
  </span>`:null}function q_(e,o,r){return a`<li key=${o} class="flex flex-wrap items-baseline gap-x-2 gap-y-1 px-3 py-2 rounded-lg bg-hundido [&_code]:px-1 [&_code]:[border-radius:0.25rem] [&_code]:bg-superficie">
    ${(e.refs??[]).map(t=>a`<${Ie} key=${t} id=${t} />`)}
    ${(e.paths??[]).map(t=>a`<code key=${t} class="wrap-anywhere">${t}</code>`)}
    ${e.detail?a`<span class="text-nota text-suave basis-full">${e.detail}</span>`:null}
    ${O_(e.actions??[],r)}
  </li>`}function df({check:e,onAction:o}){let r=`salud-${e.key}`;return a`<section class="group/health-check grid content-start gap-1 p-4 px-3.5 py-2.5 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 [&_p]:text-nota group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" data-limpio=${e.findings.length?void 0:""} aria-labelledby=${r}>
    <header class="flex items-center justify-between gap-3">
      <${P} level=${3} id=${r}>${e.label}<//>
      <${J} tone=${e.count?B_[e.kind]:"ok"}>${e.count}<//>
    </header>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.help}</p>
    ${e.findings.length?a`<ul class="grid gap-1.5 p-0 list-none">${e.findings.map((t,n)=>q_(t,n,o))}</ul>`:null}
  </section>`}var N_=[{kind:"problem",title:"Problemas"},{kind:"warning",title:"Avisos"},{kind:"pending",title:"Trabajo pendiente"}];function pf({report:e,onAction:o}){let{found:r,clean:t}=Ec(Ci(e)),n=Ba(e);return a`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <p class=${n?"px-3 py-2 rounded-lg bg-error-tenue font-medium text-error":"px-3 py-2 rounded-lg bg-ok-tenue font-medium text-ok"}>
      ${n?W(n,"problema","problemas"):"Sin problemas"} en ${W(e.entradas,"entrada revisada","entradas revisadas")}.
      ${e.calculado_en?` Revisado el ${Y(e.calculado_en)}.`:""}
    </p>
    ${N_.map(i=>{let s=r.filter(l=>l.kind===i.kind);return s.length?a`<section key=${i.kind} class="group/stack grid gap-4 @min-[40rem]:grid-cols-2 @min-[40rem]:gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 @min-[40rem]:[&>:not([data-limpio])]:[grid-column:span_2_/_span_2]" aria-labelledby=${`salud-${i.kind}`}>
            <${P} level=${2} id=${`salud-${i.kind}`}>${i.title}<//>
            ${s.map(l=>a`<${df} key=${l.key} check=${l} onAction=${o} />`)}
          </section>`:null})}
    <${_a} id="salud-en-orden" lead="Estas comprobaciones no encontraron nada." checks=${t.map(i=>({key:i.key,text:i.label}))} />
  </div>`}var Zi="/health/repairs";function M_(e){return`${Zi}/documents/${e}/archivo`}function j_(e){return`/health/notes?${new URLSearchParams({ruta:e})}`}function cf(){let e=I("/health"),[o,r]=v(null),[t,n]=v(null),[i,s]=v(null),l=ae(async()=>{await M.post("/health/refresh",{},{timeoutMs:ot}),e.reload()}),p=u=>{G({kind:"ok",title:"Reparado",detail:u.commit?`${u.detalle} (commit ${pe(u.commit)}).`:`${u.detalle}.`}),e.reload()},d=ae(async u=>p(await M.post(Zi,u))),c=ae(async u=>{s(await M.get(j_(u)))}),m=u=>{u.kind==="reparar"?u.confirm?r(u):d.run(u.body):u.kind==="subir"?n(u.id):u.kind==="editar"&&c.run(u.ruta)},f=async()=>{o&&(await d.run(o.body),r(null))};return a`<${X}
    help=${Fe("/salud")}
    title="Salud del vault"
    actions=${a`<${_} variant="secondary" busy=${l.busy||e.loading} onClick=${l.run}>Revisar de nuevo<//>`}
  >
    ${e.error?a`<${A} ...${e.error} onRetry=${e.reload} />`:null}
    ${t?a`<${F_} id=${t} onDone=${u=>{n(null),p(u)}} onCancel=${()=>n(null)} />`:null}
    ${i?a`<${z_} note=${i} onDone=${u=>{s(null),p(u)}} onCancel=${()=>s(null)} />`:null}
    ${e.data?a`<${pf} report=${e.data} onAction=${m} />`:e.loading?a`<${H} label="Revisando el vault" />`:null}
    <${Se}
      id="salud-reparar"
      open=${o!==null}
      title=${o?`¿${o.label}?`:""}
      description=${o?.confirm??""}
      confirmLabel=${o?.label??"Confirmar"}
      busy=${d.busy}
      onConfirm=${f}
      onCancel=${()=>r(null)}
    />
  <//>`}function F_({id:e,onDone:o,onCancel:r}){let[t,n]=v(null),i=er(),s=async()=>{if(!t)return;let l=await i.send(M_(e),t);l&&o(l)};return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="salud-subir">
    <${P} level=${2} id="salud-subir">El archivo de ${e}<//>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Se acepta solo el archivo que registró la ficha: su huella SHA-256 tiene que ser la misma. Para otro, use «Nueva versión» en el documento.</p>
    <${Bo} id="salud-archivo" label="Archivo" file=${t} onChange=${n} disabled=${i.busy} />
    <${Jo} id="salud-progreso" progress=${i.progress} failure=${i.failure} />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} busy=${i.busy} disabled=${!t} onClick=${s}>Subir el archivo<//>
      <${_} variant="secondary" onClick=${r}>Cancelar<//>
    </div>
  </section>`}function z_({note:e,onDone:o,onCancel:r}){let[t,n]=v(e.contenido),i=ae(async()=>{o(await M.post(Zi,{tipo:"nota_que_no_carga",ruta:e.ruta,contenido:t}))});return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="salud-nota">
    <${P} level=${2} id="salud-nota">Corregir <code>${e.ruta}</code><//>
    <p class="group/banner-error px-3.5 py-2.5 rounded-lg bg-error-tenue" role="note">No carga: ${e.error}</p>
    <${E} id="salud-contenido" label="Texto de la nota" hint="Se guarda solo si carga y cumple las reglas del vault; pide confirmar la sesión con el código del segundo factor.">
      <${se} id="salud-contenido" value=${t} onInput=${n} rows=${18} describedBy="salud-contenido-hint" />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} busy=${i.busy} onClick=${i.run}>Guardar<//>
      <${_} variant="secondary" onClick=${r}>Cancelar<//>
    </div>
  </section>`}function mn({today:e}){let{adopcion:o,curacion:r,confianza:t,uso:n,cobertura:i}=e,s=(l,p,d)=>a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby=${l}>
      <h2 id=${l} class="mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0">${p}</h2>
      <${ge} items=${d} figures />
    </section>`;return a`<div class="group/grid grid items-start gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(19rem,_100%),_1fr))]">
    ${s("hoy-adopcion","Adopción",[{label:`Con el kit al día (${o.kit})`,value:jo(o.con_kit_al_dia,o.personas)}])}
    ${s("hoy-curacion","Curación",[{label:"Conocimiento por verificar",value:String(r.cola_conocimiento)},{label:"Catálogo por aceptar",value:String(r.cola_catalogo)},{label:"Espera (mediana)",value:mr(r.antiguedad_mediana_dias,"días")},{label:"La que más espera",value:mr(r.antiguedad_maxima_dias,"días")}])}
    ${s("hoy-confianza","Confianza",[{label:"Conocimiento verificado",value:jo(t.verificadas,t.conocimiento)},{label:"Verificadas por su propio autor",value:String(t.verificadas_por_su_autor)},{label:"Resueltos con sus commits en la rama",value:vc(t.resueltos_con_evidencia_comprobada)}])}
    ${s("hoy-uso","Uso",[{label:"Conocimiento leído alguna vez",value:jo(n.leidas_alguna_vez,n.leidas_alguna_vez+n.nunca_leidas)},{label:"Las más leídas",value:n.mas_leidas.length?a`<ol class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">${n.mas_leidas.map(l=>a`<li>${l.titulo} (${l.id}): ${l.lecturas}</li>`)}</ol>`:"Todavía nadie leyó por MCP o por el panel"}])}
    ${s("hoy-cobertura","Cobertura",[{label:"Módulos con conocimiento",value:jo(i.modulos_con_conocimiento,i.modulos)},{label:"Tablas con descripción",value:jo(i.tablas_con_descripcion.descritas,i.tablas_con_descripcion.tablas)}])}
  </div>`}function uf(){let e=Ee(),[o,r]=v(""),[t,n]=v(""),[i,s]=v(""),l=I($c({desde:o,hasta:t,proyecto:i})),d=ve(e?.user.role??"lector","admin")?a`<${Q} to=${`/indicadores/informe?mes=${La(new Date)}`} variant="secondary">Informe del mes<//>`:null;return a`<${X}
    help=${Fe("/indicadores")} title="Indicadores" actions=${d}>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${E} id="indicadores-desde" label="Desde"><${N} id="indicadores-desde" type="date" value=${o} onInput=${r} /><//>
      <${E} id="indicadores-hasta" label="Hasta"><${N} id="indicadores-hasta" type="date" value=${t} onInput=${n} /><//>
      <${E} id="indicadores-proyecto" label="Proyecto" hint="Vacío: todos los que usted ve">
        <${N} id="indicadores-proyecto" value=${i} onInput=${s} describedBy="indicadores-proyecto-hint" />
      <//>
    </div>
    ${l.error?a`<${A} ...${l.error} onRetry=${l.reload} />`:null}
    ${l.data?a`<div class="group/grid grid items-start gap-2.5 [grid-template-columns:repeat(auto-fit,_minmax(min(12.5rem,_100%),_1fr))]">
              ${[["Conocimiento verificado",l.data.actual.confianza.verificadas,l.data.actual.confianza.conocimiento,"verificacion"],["Personas con el kit al día",l.data.actual.adopcion.con_kit_al_dia,l.data.actual.adopcion.personas,"usuarios"],["Módulos con conocimiento",l.data.actual.cobertura.modulos_con_conocimiento,l.data.actual.cobertura.modulos,"grafos"],["Tablas con descripción",l.data.actual.cobertura.tablas_con_descripcion.descritas,l.data.actual.cobertura.tablas_con_descripcion.tablas,"servidor"]].map(([c,m,f,u])=>a`<div key=${c} class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" data-seccion=${u}><${ha} size=${78} part=${m} total=${f} label=${c} detail=${`${Number(m).toLocaleString("es-EC")} de ${Number(f).toLocaleString("es-EC")}`} /></div>`)}
            </div>
            <section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="indicadores-semanas"><h2 id="indicadores-semanas" class="mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0">Semana a semana</h2><${va} label="Semana a semana" series=${Pa} rows=${l.data.semanas.map(Da)} /></section>
            <${mn} today=${l.data.actual} /><${Ia} weeks=${l.data.semanas} />`:l.loading?a`<${H} label="Midiendo la base" />`:null}
  <//>`}function mf({params:e}){let o=/^\d{4}-\d{2}$/.test(e.mes??"")?String(e.mes):La(new Date),r=I(`/indicators/report?mes=${o}`),t=a`<${_} variant="secondary" onClick=${()=>window.print()}>Imprimir o guardar en PDF<//>`;return a`<${X} title=${`Informe de ${o}`} actions=${t}>
    ${r.error?a`<${A} ...${r.error} onRetry=${r.reload} />`:null}
    ${r.data?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Del ${r.data.desde} al ${r.data.hasta}; generado el ${Y(r.data.generado)}. Lo de «hoy» es el estado de la base al generarlo.</p>
            <${mn} today=${r.data.actual} />
            <${Ia} weeks=${r.data.semanas} />`:r.loading?a`<${H} label="Armando el informe" />`:null}
  <//>`}var U_=["codigo","titulo","descripcion","repositorio","rama_principal"],V_={};function ff({project:e,initial:o,draftKey:r,busy:t,error:n,fieldErrors:i=V_,similar:s=[],maxBodyBytes:l,repositories:p=[],onSubmit:d,onCancel:c}){let[m,f]=ke(r,o),[u,$]=v({}),g=_e();K(()=>{Object.keys(i).length&&$(y=>({...y,...i}))},[i]);let b=(y,C)=>{f(S=>({...S,[y]:C})),$(S=>S[y]?{...S,[y]:void 0}:S)},w=y=>{if(y.preventDefault(),t)return;let C=Jc(m,l,p);$(C);let S=U_.find(k=>C[k]);S?g(`modulo-${S}`):d(m)},h=(y,C=!1)=>[C?`modulo-${y}-hint`:"",u[y]?`modulo-${y}-error`:""].filter(Boolean).join(" ")||void 0;return a`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${w} noValidate>
    ${n?a`<${A} ...${n} />`:null}
    <${Ya} label="Entradas parecidas" items=${s} />
    <${E}
      id="modulo-codigo"
      label="Código"
      hint=${`De 2 a 8 letras o números. El ID queda MOD-${e}-${m.codigo||"CODIGO"} y no cambia después.`}
      error=${u.codigo}
    >
      <${N}
        id="modulo-codigo"
        value=${m.codigo}
        onInput=${y=>b("codigo",y.trim().toUpperCase())}
        placeholder="CXC"
        maxLength=${8}
        autocomplete="off"
        invalid=${!!u.codigo}
        describedBy=${h("codigo",!0)}
        required
        autofocus
      />
    <//>
    <${E} id="modulo-titulo" label="Título" error=${u.titulo}>
      <${N}
        id="modulo-titulo"
        value=${m.titulo}
        onInput=${y=>b("titulo",y)}
        placeholder="Cuentas por cobrar"
        maxLength=${120}
        autocomplete="off"
        invalid=${!!u.titulo}
        describedBy=${h("titulo")}
        required
      />
    <//>
    <${E} id="modulo-descripcion" label="Descripción (opcional)" hint="Qué hace el módulo. En Markdown; se puede completar después." error=${u.descripcion}>
      <${se}
        id="modulo-descripcion"
        value=${m.descripcion}
        onInput=${y=>b("descripcion",y)}
        rows=${5}
        invalid=${!!u.descripcion}
        describedBy=${h("descripcion",!0)}
      />
    <//>
    ${p.length>1?a`<${E}
            id="modulo-repositorio"
            label="Repositorio (opcional)"
            hint="El repositorio donde vive el código del módulo. Un agente que trabaja en él encuentra este módulo."
            error=${u.repositorio}
          >
            <${z}
              id="modulo-repositorio"
              value=${m.repositorio}
              onChange=${y=>b("repositorio",y)}
              options=${[{value:"",label:"Ninguno en particular"},...p.map(y=>({value:y,label:Oo(y)}))]}
              invalid=${!!u.repositorio}
              describedBy=${h("repositorio",!0)}
            />
          <//>`:null}
    <${E}
      id="modulo-rama_principal"
      label="Rama principal (opcional)"
      hint="Donde se integra el código del módulo, como master o development; sin espacios."
      error=${u.rama_principal}
    >
      <${N}
        id="modulo-rama_principal"
        value=${m.rama_principal}
        onInput=${y=>b("rama_principal",y)}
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
  </form>`}function H_(e){return(o,r)=>o instanceof de&&o.code==="POSSIBLE_DUPLICATE"?o.message.includes(`MOD-${e}-`)?{...r,fields:{codigo:"Ya hay un módulo con ese código en el proyecto."}}:r.similar.length?{...r,fields:{titulo:"Hay módulos con un título muy parecido: revise la lista de arriba."}}:r:r}function gf({params:e}){let o=e.codigo??"",r=Qe.test(o),t=I(r?"/config":null),i=I(r?"/projects":null).data?.find(l=>l.codigo===o)?.repositorios??[],s=he(async l=>{let p=io(),d=await M.post(`/projects/${o}/modules`,Zc(l));G({kind:"ok",title:"Módulo creado",detail:`${d.id}, commit ${pe(d.commit)}`}),Mo(p,`/entradas/${d.id}`)},H_(o));return r?a`<${X} title=${`Nuevo módulo de ${o}`}>
    <${ff}
      project=${o}
      initial=${Xc()}
      draftKey=${`modulo-nuevo:${o}`}
      busy=${s.busy}
      error=${s.failure?.error??null}
      fieldErrors=${s.failure?.fields}
      similar=${s.failure?.similar}
      maxBodyBytes=${t.data?.limites.maxBodyBytes}
      repositories=${i}
      onSubmit=${s.submit}
      onCancel=${()=>De(`/proyectos/${o}`)}
    />
  <//>`:a`<${X} title="Nuevo módulo">
      <${Ae} title="No existe ese proyecto."><${Q} to="/proyectos">Volver a Proyectos<//><//>
    <//>`}var K_=["codigo","nombre","descripcion","familia","repositorios","tecnologias","rama_principal","slug"],Q_={};function es(e,o,r){return a`<section class="group/form-parte grid gap-3.5 pt-4 border-t border-linea first-of-type:pt-0 first-of-type:border-0" aria-labelledby=${e}><${P} level=${2} id=${e}>${o}<//>${r}</section>`}function bf({initial:e,users:o,areas:r,draftKey:t,busy:n,error:i,fieldErrors:s=Q_,onSubmit:l,onCancel:p}){let[d,c]=ke(t,e),[m,f]=v({}),u=_e();K(()=>{Object.keys(s).length&&f(h=>({...h,...s}))},[s]);let $=(h,y)=>{c(C=>({...C,[h]:y})),f(C=>C[h]?{...C,[h]:void 0}:C)},g=h=>{if(h.preventDefault(),n)return;let y=Wc(d);f(y);let C=K_.find(S=>y[S]);C?u(`proyecto-${C}`):l(d)},b=(h,y=!1)=>[y?`proyecto-${h}-hint`:"",m[h]?`proyecto-${h}-error`:""].filter(Boolean).join(" ")||void 0,w=h=>y=>$(h,y);return a`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${g} noValidate>
    ${i?a`<${A} ...${i} />`:null}
    ${es("proyecto-parte-que","Qué es",a`<div class="grid gap-4 @min-[34rem]:grid-cols-2">
          <${E} id="proyecto-codigo" label="Código" hint="De 2 a 8 letras o números. Empieza cada ID del proyecto: no se puede cambiar después." error=${m.codigo}>
            <${N}
              id="proyecto-codigo"
              value=${d.codigo}
              onInput=${h=>$("codigo",h.trim().toUpperCase())}
              placeholder="ERP"
              maxLength=${8}
              autocomplete="off"
              invalid=${!!m.codigo}
              describedBy=${b("codigo",!0)}
              required
              autofocus
            />
          <//>
          <${E} id="proyecto-nombre" label="Nombre" error=${m.nombre}>
            <${N}
              id="proyecto-nombre"
              value=${d.nombre}
              onInput=${w("nombre")}
              maxLength=${113}
              autocomplete="off"
              invalid=${!!m.nombre}
              describedBy=${b("nombre")}
              required
            />
          <//>
        </div>
        <${E} id="proyecto-descripcion" label="Descripción" hint="Qué es y para qué sirve, en una o dos frases." error=${m.descripcion}>
          <${se}
            id="proyecto-descripcion"
            value=${d.descripcion}
            onInput=${w("descripcion")}
            rows=${3}
            maxLength=${2e3}
            invalid=${!!m.descripcion}
            describedBy=${b("descripcion",!0)}
            required
          />
        <//>`)}
    ${es("proyecto-parte-quien","Quién responde",a`<div class="grid gap-4 @min-[34rem]:grid-cols-2">
        <${E} id="proyecto-responsable" label="Responsable">
          <${z} id="proyecto-responsable" value=${d.responsable} onChange=${w("responsable")} options=${fr(o,"Sin definir")} />
        <//>
        <${E} id="proyecto-area" label="Área que lo usa">
          <${z} id="proyecto-area" value=${d.area} onChange=${w("area")} options=${Xo(r,d.area)} />
        <//>
        <${E} id="proyecto-criticidad" label="Criticidad">
          <${z} id="proyecto-criticidad" value=${d.criticidad} onChange=${w("criticidad")} options=${Pr} />
        <//>
        <${E} id="proyecto-etapa" label="Etapa">
          <${z} id="proyecto-etapa" value=${d.etapa} onChange=${w("etapa")} options=${Ac} />
        <//>
        <${E} id="proyecto-en_uso_desde" label="En uso desde (opcional)">
          <${N} id="proyecto-en_uso_desde" type="date" value=${d.en_uso_desde} onInput=${w("en_uso_desde")} />
        <//>
        <${E} id="proyecto-familia" label="Familia (opcional)" hint="Agrupa proyectos emparentados, como murano." error=${m.familia}>
          <${N}
            id="proyecto-familia"
            value=${d.familia}
            onInput=${w("familia")}
            maxLength=${60}
            autocomplete="off"
            invalid=${!!m.familia}
            describedBy=${b("familia",!0)}
          />
        <//>
      </div>`)}
    ${es("proyecto-parte-codigo","Dónde vive su código",a`<${E}
          id="proyecto-repositorios"
          label="Repositorios (opcional)"
          hint="Una dirección por línea. Un agente encuentra el proyecto por la URL de su repositorio."
          error=${m.repositorios}
        >
          <${se}
            id="proyecto-repositorios"
            value=${d.repositorios}
            onInput=${w("repositorios")}
            rows=${2}
            code
            invalid=${!!m.repositorios}
            describedBy=${b("repositorios",!0)}
          />
        <//>
        <div class="grid gap-4 @min-[34rem]:grid-cols-2">
          <${E} id="proyecto-tecnologias" label="Tecnologías (opcional)" hint="Una por línea, como PHP 5.5." error=${m.tecnologias}>
            <${se}
              id="proyecto-tecnologias"
              value=${d.tecnologias}
              onInput=${w("tecnologias")}
              rows=${3}
              invalid=${!!m.tecnologias}
              describedBy=${b("tecnologias",!0)}
            />
          <//>
          <div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            <${E}
              id="proyecto-rama_principal"
              label="Rama principal (opcional)"
              hint="Donde se integra el código, como master o development; sin espacios. Un módulo puede tener la suya."
              error=${m.rama_principal}
            >
              <${N}
                id="proyecto-rama_principal"
                value=${d.rama_principal}
                onInput=${w("rama_principal")}
                maxLength=${120}
                autocomplete="off"
                invalid=${!!m.rama_principal}
                describedBy=${b("rama_principal",!0)}
              />
            <//>
            <${E}
              id="proyecto-slug"
              label="Carpeta en el vault (opcional)"
              hint=${`Bajo Proyectos/. Vacía, se usa «${Kc(d.nombre||"nombre del proyecto")}».`}
              error=${m.slug}
            >
              <${N}
                id="proyecto-slug"
                value=${d.slug}
                onInput=${w("slug")}
                maxLength=${60}
                autocomplete="off"
                invalid=${!!m.slug}
                describedBy=${b("slug",!0)}
              />
            <//>
          </div>
        </div>`)}
    <div class="group/actions sticky bottom-0 flex flex-wrap items-center gap-2 -mx-4 -mb-4 px-4 py-3 border-t [border-bottom-right-radius:var(--radius-xl)] [border-bottom-left-radius:var(--radius-xl)] border-linea bg-superficie group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${n}>Crear proyecto<//>
      <${_} variant="secondary" disabled=${n} onClick=${p}>Cancelar<//>
    </div>
  </form>`}function W_(e,o){return e instanceof de&&e.code==="POSSIBLE_DUPLICATE"?{...o,error:{...o.error,title:o.fields.slug?"La carpeta ya es de otro proyecto":"El proyecto ya existe"}}:o}function $f(){let e=I("/users"),o=I("/config"),r=he(async t=>{let n=Yc(t),i=io(),s=await M.post("/projects",n);G({kind:"ok",title:"Proyecto creado",detail:`${s.id}, commit ${pe(s.commit)}`}),Mo(i,`/proyectos/${n.codigo}`)},W_);return a`<${X} title="Nuevo proyecto">
    <${bf}
      initial=${Qc()}
      users=${e.data}
      areas=${o.data?.areas}
      draftKey="proyecto-nuevo"
      busy=${r.busy}
      error=${r.failure?.error??null}
      fieldErrors=${r.failure?.fields}
      onSubmit=${r.submit}
      onCancel=${()=>De("/proyectos")}
    />
  <//>`}var vf=[{key:"modulo",label:"Módulo",render:e=>a`<${Ke} to=${`/entradas/${e.id}`} title=${e.titulo} id=${e.id} />`},{key:"repositorio",label:"Repositorio",render:e=>e.repositorio||e.rama_principal?a`${e.repositorio?a`<code class="wrap-anywhere">${Oo(e.repositorio)}</code>`:"—"}${e.rama_principal?a` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.rama_principal}</span>`:null}`:"—"},{key:"opciones",label:"Opciones",nowrap:!0,render:e=>e.opciones},{key:"verificacion",label:"Verificación",nowrap:!0,render:e=>a`<${So} value=${e.verificacion} />`},{key:"actualizado",label:"Actualizado",nowrap:!0,render:e=>qe(e.actualizado)}];function hf({modules:e}){let o=e.some(r=>r.repositorio||r.rama_principal);return a`<${ce}
    caption="Módulos"
    columns=${o?vf:vf.filter(r=>r.key!=="repositorio")}
    rows=${e}
    rowKey=${r=>r.id}
    empty="El proyecto todavía no tiene módulos."
  />`}function Y_(e){return Array.isArray(e)&&e.length?a`<ul class="grid gap-1 p-0 list-none">${e.map(o=>a`<li key=${String(o)}><code class="wrap-anywhere">${String(o)}</code></li>`)}</ul>`:"—"}function _f({overview:e}){let{frontmatter:o}=e.ficha;return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${ge}
        items=${[{label:"Ficha",value:a`<${Ie} id=${e.ficha.id} />`},{label:"Descripción",value:be("descripcion",o.descripcion)},{label:"Estado",value:be("estado_proyecto",o.estado_proyecto)},{label:"Familia",value:be("familia",o.familia)},{label:"Tecnologías",value:be("tecnologias",o.tecnologias)},{label:"Repositorios",value:Y_(o.repositorios)},{label:"Rama principal",value:be("rama_principal",o.rama_principal)},{label:"Responsables",value:be("responsables",o.responsables)},{label:"Área que lo usa",value:be("area",o.area)},{label:"Criticidad",value:gr(Pr,typeof o.criticidad=="string"?o.criticidad:void 0)},{label:"En uso desde",value:be("en_uso_desde",o.en_uso_desde)},{label:"Por verificar",value:String(e.pendientes_de_verificacion)}]}
      />
    </div>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="proyecto-cambios">
      <${P} level=${2} id="proyecto-cambios">Cambios recientes<//>
      <${ft} entries=${e.cambios_recientes} caption="Cambios recientes" empty="Todavía no hay fixes ni funcionalidades." />
    </section>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="proyecto-decisiones">
      <${P} level=${2} id="proyecto-decisiones">Decisiones vigentes<//>
      <${ft} entries=${e.decisiones_vigentes} caption="Decisiones vigentes" empty="Todavía no hay decisiones aceptadas." />
    </section>`}var X_={origen:"de origen",destino:"de destino",proxy:"del proxy"};function fn({preview:e,loading:o,now:r}){if(!e)return o?a`<${H} label="Calculando la vista previa" />`:null;let{vista:t,ultimo:n}=e;if(!t)return a`<${Ae} title="El constructor todavía no leyó las fuentes de este proyecto.">
      La vista previa aparece después de su primer ciclo con dos o más repositorios activos.
    <//>`;let i=fc(e.fuentes_cambian),s=l=>n&&l!==void 0?`el constructor subió ${l}`:void 0;return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="contratos-vista" aria-busy=${o?"true":void 0}>
    <${P} level=${2} id="contratos-vista">Vista previa<//>
    <p>
      ${e.borrador?a`<${J} tone="warn" dot>Sin guardar<//>`:a`<${J} tone="ok" dot>Reglas guardadas<//>`}
      <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota"> Fuentes leídas por el constructor ${yo(e.fuentes_en,r)}; grafos de ${t.repos.join(", ")||"ningún repositorio"}.</span>
    </p>
    ${i?a`<p class="text-nota">${i}</p>`:null}
    <div class="grid overflow-hidden border rounded-lg border-linea bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(max(10rem,_25%),_1fr))] [&:has(>_:only-child)]:w-fit [&:has(>_:only-child)]:[grid-template-columns:minmax(12rem,_max-content)]">
      <${Le} label="Llamadas entre servicios" value=${t.aristas_por_tipo.HTTP_CALL} hint=${s(n?.aristas_por_tipo.HTTP_CALL)} />
      <${Le} label="Rutas del gateway" value=${t.aristas_por_tipo.GATEWAY_ROUTE} hint=${s(n?.aristas_por_tipo.GATEWAY_ROUTE)} />
      <${Le} label="Proxy del front" value=${t.aristas_por_tipo.DEV_PROXY} hint=${s(n?.aristas_por_tipo.DEV_PROXY)} />
      <${Le} label="Variables sin declarar" value=${t.env_gap} tone=${t.env_gap?"warn":"ok"} />
      <${Le} label="Anclas que faltan" value=${t.anclas_faltantes.length} tone=${t.anclas_faltantes.length?"warn":"ok"} />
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
                    ${l.repo}: ${l.archivo?a`<code>${l.archivo}</code>`:"ningún archivo de rutas conocido"} (ancla ${X_[l.para]})
                  </li>`)}
            </ul>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Ninguna.</p>`}
  </section>`}var os=e=>Object.entries(e).map(([o,r])=>`${o} = ${r}`).join(`
`);function J_(e){let o="Cambiar esto cambia lo que lee el constructor: el resultado llega con su próximo ciclo después de guardar.";return[{key:"servicios",title:"Servicios y anclas",fields:[{field:"servicios",label:"Servicio y su repositorio",detected:os(e.servicios)||"cada servicio en el repositorio de su mismo nombre",hint:"Una por línea, servicio = repositorio, cuando el repositorio de un servicio no se llama como él.",lines:!0},{field:"anclas",label:"Archivo que recibe las llamadas",detected:os(e.anclas)||"el primero de src/modules/routes.ts o src/routes/index.ts que tenga su grafo",hint:"Una por línea, repositorio = ruta/del/archivo.ts.",lines:!0}]},{key:"variables",title:"Variables de las direcciones",note:o,fields:[{field:"variables_repo",label:"Repositorio de las variables",detected:e.variables.repo},{field:"variables_archivo",label:"Archivo de cada repositorio",detected:e.variables.archivo,hint:"<repo> es el repositorio que lo lee."},{field:"variables_patron",label:"Patrón de las variables",detected:e.variables.patron,hint:"Una expresión regular con el grupo (?<servicio>…)."}]},{key:"consumidores",title:"Código que usa las variables",note:o,fields:[{field:"consumidores_carpeta",label:"Carpeta",detected:e.consumidores.carpeta},{field:"consumidores_extensiones",label:"Extensiones",detected:e.consumidores.extensiones.join(", "),hint:"Separadas por comas."},{field:"consumidores_excluir",label:"Archivos que no cuentan",detected:e.consumidores.excluir.join(", "),hint:"Patrones separados por comas."}]},{key:"gateway",title:"Gateway",note:o,fields:[{field:"gateway_repo",label:"Repositorio",detected:e.gateway.repo},{field:"gateway_archivo",label:"Archivo de rutas",detected:e.gateway.archivo},{field:"gateway_ruta",label:"Ruta de un servicio",detected:e.gateway.ruta,hint:"<servicio> va donde está su nombre."},{field:"gateway_entrada",label:"Archivo de entrada",detected:e.gateway.entrada,hint:"Este se recalcula al momento: es el nodo del que salen las rutas."}]},{key:"proxy",title:"Proxy de desarrollo del front",note:o,fields:[{field:"proxy_repo",label:"Repositorio",detected:e.proxy.repo},{field:"proxy_archivo",label:"Archivo",detected:e.proxy.archivo},{field:"proxy_claves",label:"Claves y su repositorio",detected:os(e.proxy.claves),hint:"Una por línea, /ruta = repositorio. Agregar o quitar una clave lo lee el constructor; cambiar adónde va, no.",lines:!0}]}]}function yf({values:e,detected:o,errors:r,busy:t,error:n,onChange:i,onSubmit:s}){let l=d=>{d.preventDefault(),t||s()},p=d=>{let c=`contratos-${d.field}`,m=r[d.field],f=`${c}-hint${m?` ${c}-error`:""}`,u=`${d.hint?`${d.hint} `:""}Vacío: ${d.detected} (detectado).`;return a`<${E} key=${d.field} id=${c} label=${d.label} hint=${u} error=${m}>
      ${d.lines?a`<${se}
              id=${c}
              value=${e[d.field]}
              rows=${3}
              code
              onInput=${$=>i(d.field,$)}
              invalid=${!!m}
              describedBy=${f}
            />`:a`<${N}
              id=${c}
              value=${e[d.field]}
              placeholder=${d.detected}
              onInput=${$=>i(d.field,$)}
              invalid=${!!m}
              describedBy=${f}
            />`}
    <//>`};return a`<form class="grid gap-4 max-w-none p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${l} noValidate>
    ${n?a`<${A} ...${n} />`:null}
    ${J_(o).map(d=>a`<fieldset key=${d.key} class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo>
        <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">${d.title}</legend>
        ${d.note?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${d.note}</p>`:null}
        ${d.fields.map(p)}
      </fieldset>`)}
    <div class="group/actions flex flex-wrap items-center gap-2 justify-end group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${t}>Guardar las reglas<//>
    </div>
  </form>`}var Z_=600;function xf({code:e}){let o=I("/graphs/config"),r=o.data?.proyectos[e]?.contratos??{},t=JSON.stringify(r),[n,i]=v(null),[s,l]=v({preview:void 0,failure:null,asking:!1}),[p]=v(()=>mc(M.post,l)),{preview:d,asking:c}=s,m=s.failure===null?null:Re(s.failure);K(()=>{o.data&&i(pc(JSON.parse(t)))},[o.data,t]);let f=n?cc(n):{},u=Object.keys(f).length===0,$=n&&u?uc(n):void 0,g=$&&JSON.stringify($)!==t?JSON.stringify($):void 0;K(()=>{if(!(!n||!u))return p.ask({project:e,...g?{reglas:JSON.parse(g)}:{}},d?Z_:0),p.stop},[e,g,u,n===null]);let b=he(async()=>{!o.data||!$||(await M.put(`/graphs/config/proyectos/${e}`,dc(o.data.proyectos[e]?.repos??[],$)),G({kind:"ok",title:"Reglas guardadas",detail:"El constructor arma la capa con ellas en su próximo ciclo."}),o.reload())});return o.error?a`<${A} ...${o.error} onRetry=${o.reload} />`:!d&&m&&!c?a`<${A} ...${m} onRetry=${p.retry} />`:!n||!d?a`<${H} label="Cargando las reglas" />`:a`${m?a`<${A} ...${m} onRetry=${p.retry} />`:null}
    <${fn} preview=${d} loading=${c} now=${Date.now()} />
    <${yf}
      values=${n}
      detected=${d.predeterminadas}
      errors=${f}
      busy=${b.busy}
      error=${b.failure?.error??null}
      onChange=${(w,h)=>i(y=>y&&{...y,[w]:h})}
      onSubmit=${()=>u?b.submit():void 0}
    />`}var ey=[{key:"tabla",label:"Tabla",render:e=>a`<${Ke} to=${`/entradas/${e.id}`} title=${e.nombre} id=${e.id} />`},{key:"clase",label:"Clase",nowrap:!0,render:e=>e.clase},{key:"prefijo",label:"Prefijo",nowrap:!0,render:e=>e.prefijo?a`<code>${e.prefijo}</code>`:"—"},{key:"columnas",label:"Columnas",nowrap:!0,render:e=>String(e.columnas)},{key:"descripcion",label:"Descripción",nowrap:!0,render:e=>e.descripcion?"Escrita":"Pendiente"},{key:"nombrada",label:"La nombran",nowrap:!0,render:e=>e.nombrada_por?W(e.nombrada_por,"entrada","entradas"):"—"}];function wf({tables:e,empty:o="Ninguna tabla con esos filtros."}){return a`<${ce} caption="Tablas del mapa" columns=${ey} rows=${e} rowKey=${r=>r.id} empty=${o} />`}var kf={q:"",prefijo:"",sinDescripcion:!1};function Ef(e,o,r){let t=new URLSearchParams({limit:String(50)});return r&&t.set("cursor",String(r)),o.q.trim()&&t.set("q",o.q.trim()),o.prefijo&&t.set("prefijo",o.prefijo),o.sinDescripcion&&t.set("sin_descripcion","true"),`/projects/${e}/database/tables?${t}`}function rs(e,{simular:o,reemplaza:r=""}){let t=new URLSearchParams;o&&t.set("simular","true"),r.trim()&&t.set("reemplazar_esquema",r.trim());let n=t.toString();return n?`/projects/${e}/database/import?${n}`:`/projects/${e}/database/import`}function Sf(e){return[{label:"Esquema",value:e.reemplaza?`${e.esquema} (reemplaza a ${e.reemplaza})`:e.esquema},{label:"Tablas y vistas del archivo",value:String(e.tablas)},{label:"Nuevas",value:String(e.nuevas.length)},{label:"Cambiadas",value:String(e.cambiadas.length)},{label:"Quedan obsoletas",value:String(e.obsoletas.length)},{label:"Sin cambios",value:String(e.sin_cambios)},{label:"Descripciones escritas a mano que se conservan",value:String(e.descripciones_conservadas)},{label:"Comentarios omitidos por parecer un secreto",value:String(e.comentarios_omitidos.length)}]}function Cf({code:e,admin:o}){let r=I(`/projects/${e}/database`),[t,n]=v(kf),[i,s]=v(""),[l,p]=v(0),d=!!r.data?.tablas,c=I(d?Ef(e,t,l):null);Do(c.data?.total,l,50,p);let m=b=>{n(b),p(0)},f=b=>{b.preventDefault(),m({...t,q:i.trim()})},u=()=>{r.reload(),c.reload()},$=r.data,g=[{value:"",label:"Todos"},...(c.data?.prefijos??[]).map(b=>({value:b.prefijo,label:`${b.prefijo} (${b.tablas})`}))];return a`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    ${r.error?a`<${A} ...${r.error} onRetry=${r.reload} />`:null}
    ${$?a`<${oy} summary=${$} />`:r.loading?a`<${H} label="Cargando el mapa de la base de datos" />`:null}
    ${d?a`<form class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="search" aria-label="Buscar tablas" onSubmit=${f}>
              <${E} id="bd-q" label="Nombre">
                <${N} id="bd-q" type="search" value=${i} onInput=${s} placeholder="vts_turno" maxLength=${100} autocomplete="off" />
              <//>
              <${E} id="bd-prefijo" label="Prefijo">
                <${z} id="bd-prefijo" value=${t.prefijo} onChange=${b=>m({...t,prefijo:b})} options=${g} />
              <//>
              <${Ne}
                id="bd-sin-descripcion"
                checked=${t.sinDescripcion}
                onChange=${b=>m({...t,sinDescripcion:b})}
                label="Solo las que no tienen descripción"
              />
              <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} type="submit">Buscar<//></div>
            </form>
            <p class="text-suave text-nota group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
              Primero van las tablas que alguna entrada nombra, porque describirlas ayuda a las búsquedas. La descripción y las notas se
              escriben en la página de cada tabla; sus columnas, claves y relaciones vienen de la base y se actualizan al importar.
            </p>
            ${c.error?a`<${A} ...${c.error} onRetry=${c.reload} />`:null}
            ${c.data?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${W(c.data.total,"tabla","tablas")}</p>
                    <${wf} tables=${c.data.tablas} />
                    ${c.data.total>50?a`<${po} offset=${l} limit=${50} total=${c.data.total} busy=${c.loading} onChange=${p} />`:null}`:c.loading?a`<${H} label="Cargando las tablas" />`:null}`:null}
    ${o?a`<${ry} code=${e} current=${$?.esquema??null} onImported=${u} />`:null}
  </div>`}function oy({summary:e}){return e.tablas?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="bd-resumen">
    <${P} level=${2} id="bd-resumen">Mapa de la base de datos<//>
    <${ge}
      items=${[{label:"Esquema de referencia",value:a`<code>${e.esquema}</code>`},{label:"Última importación con cambios",value:qe(e.generado_en??void 0)},{label:"Tablas y vistas en uso",value:String(e.tablas)},{label:"Con descripción",value:jo(e.con_descripcion,e.tablas)},{label:"Nombradas por alguna entrada",value:String(e.nombradas)}]}
    />
  </section>`:a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="bd-sin-mapa">
      <${P} level=${2} id="bd-sin-mapa">Este proyecto todavía no tiene el mapa de su base de datos<//>
      <p>
        Quien tenga acceso de solo lectura a la base de desarrollo lo extrae en su máquina con <code>kb bd extraer</code> (la contraseña va
        en la variable <code>KB_BD_PASSWORD</code>), y el administrador sube aquí el archivo que escribe. El usuario de solo lectura lo
        entrega el administrador de la base de datos.
      </p>
    </section>`}function ry({code:e,current:o,onImported:r}){let[t,n]=v(null),[i,s]=v(""),[l,p]=v(null),d=er(),c=oo(d.busy,d.delivered?mt:ut),m=()=>{p(null),d.clear()},f=async()=>{if(!t)return;let $=await d.send(rs(e,{simular:!0,reemplaza:i}),t);$&&p($)},u=async()=>{if(!t||!l)return;let $=await d.send(rs(e,{simular:!1,reemplaza:i}),t);$&&(c(),G({kind:"ok",title:"Mapa importado",detail:$.commit?`Commit ${pe($.commit)}.`:"No había cambios: no se hizo ningún commit."}),n(null),s(""),p(null),r())};return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="bd-importar">
    <${P} level=${2} id="bd-importar">Importar una extracción<//>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Suba el archivo JSON que escribe <code>kb bd extraer</code>. Primero se ve qué cambiaría; al importar, todo va en un solo commit, y
      la descripción y las notas que escribieron las personas se conservan.
    </p>
    <${Bo}
      id="bd-archivo"
      label="Archivo del modelo"
      file=${t}
      onChange=${$=>{n($),m()}}
      accept=".json"
      hint="El archivo que escribe kb bd extraer."
      disabled=${d.busy}
    />
    <${E}
      id="bd-reemplaza"
      label="Esquema que reemplaza (opcional)"
      hint=${`Solo si el archivo es de una copia más nueva de la base, con otro nombre${o?`: escriba ${o}`:""}.`}
    >
      <${N}
        id="bd-reemplaza"
        value=${i}
        onInput=${$=>{s($),m()}}
        maxLength=${64}
        autocomplete="off"
        describedBy="bd-reemplaza-hint"
      />
    <//>
    <${Jo} id="bd-progreso" progress=${d.progress} failure=${d.failure} />
    ${l?a`<${ge} items=${Sf(l)} />`:null}
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} variant=${l?"secondary":"primary"} busy=${d.busy&&!l} disabled=${!t} onClick=${f}>Ver qué cambiaría<//>
      ${l?a`<${_} busy=${d.busy} onClick=${u}>Importar<//>`:null}
    </div>
  </section>`}function Tf({initial:e,initialRevision:o,interval:r,profiles:t,busy:n,error:i,onSubmit:s}){let[l,p]=v(e),[d,c]=v(o),[m,f]=v({}),[u,$]=v(void 0),g=_e(),b=(C,S)=>{p(k=>k.map((F,O)=>O===C?{...F,...S}:F)),f(k=>{if(!k[C])return k;let{[C]:F,...O}=k;return O})},w=C=>{if(C.preventDefault(),n)return;let S=Ra(d);if($(S),S){g("grafo-revision-minutos");return}let k=ac(l);f(k);let F=Object.keys(k)[0];F===void 0?s({rows:l,revision:d}):g(`grafo-${F}-${k[Number(F)]?.rama?"rama":"excluir"}`)},h=Object.entries(ct).map(([C,S])=>({value:C,label:S})),y=Object.entries(Ca).map(([C,S])=>({value:C,label:S}));return a`<form class="grid gap-4 max-w-none p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${w} noValidate>
    ${i?a`<${A} ...${i} />`:null}
    <fieldset class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo>
      <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">Cuándo se revisa</legend>
      <${E}
        id="grafo-revision-modo"
        label="Revisión"
        hint="El constructor pregunta a GitLab si cambió algo y construye solo lo que cambió. Siempre puede pedirse «Actualizar» a mano."
      >
        <${z}
          id="grafo-revision-modo"
          value=${d.modo}
          options=${y}
          onChange=${C=>{c(S=>({...S,modo:C})),$(void 0)}}
          describedBy="grafo-revision-modo-hint"
        />
      <//>
      ${d.modo==="periodica"?a`<${E} id="grafo-revision-minutos" label="Cada cuántos minutos" hint=${`Vacío: los ${r} min del constructor.`} error=${u}>
              <${N}
                id="grafo-revision-minutos"
                type="number"
                min="1"
                max="1440"
                value=${d.minutos}
                placeholder=${String(r)}
                onInput=${C=>{c(S=>({...S,minutos:C})),$(void 0)}}
                invalid=${!!u}
                describedBy=${`grafo-revision-minutos-hint${u?" grafo-revision-minutos-error":""}`}
              />
            <//>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">El constructor no lo mira por su cuenta: solo cuando alguien aprieta «Actualizar» o «Reconstruir de cero».</p>`}
    </fieldset>
    ${l.map((C,S)=>{let k=`grafo-${S}`,F=t[C.perfil]??[];return a`<fieldset key=${C.repositorio} class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo>
        <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">${Oo(C.repositorio)}</legend>
        <${Ne}
          id=${`${k}-activo`}
          checked=${C.activo}
          onChange=${O=>b(S,{activo:O})}
          label="Graficar este repositorio"
        />
        <${E}
          id=${`${k}-rama`}
          label="Rama"
          hint=${`Vacía: ${C.rama_efectiva??"la rama por omisión del repositorio"}.`}
          error=${m[S]?.rama}
        >
          <${N}
            id=${`${k}-rama`}
            value=${C.rama}
            placeholder=${C.rama_efectiva??""}
            onInput=${O=>b(S,{rama:O})}
            invalid=${!!m[S]?.rama}
            describedBy=${`${k}-rama-hint${m[S]?.rama?` ${k}-rama-error`:""}`}
          />
        <//>
        <${E}
          id=${`${k}-perfil`}
          label="Perfil"
          hint=${F.length?`Deja fuera: ${F.join(", ")}`:"No deja fuera nada por sí solo: valen las exclusiones extra."}
        >
          <${z}
            id=${`${k}-perfil`}
            value=${C.perfil}
            options=${h}
            onChange=${O=>b(S,{perfil:O})}
            describedBy=${`${k}-perfil-hint`}
          />
        <//>
        <${E} id=${`${k}-excluir`} label="Exclusiones extra" hint="Una por línea, como en un .graphifyignore." error=${m[S]?.excluir}>
          <${se}
            id=${`${k}-excluir`}
            value=${C.excluir}
            rows=${3}
            code
            onInput=${O=>b(S,{excluir:O})}
            invalid=${!!m[S]?.excluir}
            describedBy=${`${k}-excluir-hint${m[S]?.excluir?` ${k}-excluir-error`:""}`}
          />
        <//>
      </fieldset>`})}
    <div class="group/actions flex flex-wrap items-center gap-2 justify-end group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${n}>Guardar<//>
    </div>
  </form>`}var zr=[{paso:1,label:"Repositorios"},{paso:2,label:"Rama"},{paso:3,label:"Qué entra en el grafo"},{paso:4,label:"Revisar y construir"},{paso:5,label:"Contratos"},{paso:6,label:"Probar"}],ty=/^https:\/\/[^\s/?#@]+(?:\/[^\s/?#@]+)+$/i,ay=/^[a-z0-9][a-z0-9._-]{0,99}$/;function zo(e){return e.trim().toLowerCase().replace(/^[a-z+]+:\/\//,"").replace(/^[^@/]+@/,"").replace(/\/+$/,"").replace(/\.git$/,"").replace(/^([^/:]+):\d+\//,"$1/").replace(":","/")}function ny(e){return zo(e).split("/").pop()??""}function Lf(e){let o=!e.repos.some(r=>r.configurado);return e.repos.map(r=>({repositorio:r.repositorio,nombre:r.nombre,nuevo:!1,configurado:r.configurado,marcado:o||r.activo,rama:r.rama??r.rama_efectiva??"",perfil:r.perfil,excluir:(r.excluir??[]).join(`
`),credencial:r.credencial,...r.grafo?{grafo:r.grafo}:{}}))}function Pf(e,o){let r=o.trim();if(!ty.test(r))return{error:"Pegue la dirección https del repositorio, como https://gitlab.viamatica.com/grupo/repositorio.git"};let t=ny(r);return ay.test(t)?e.some(n=>zo(n.repositorio)===zo(r))?{error:"Ese repositorio ya está en la lista."}:{rows:[...e,{repositorio:r,nombre:t,nuevo:!0,configurado:!1,marcado:!0,rama:"",perfil:"node-ts",excluir:"",credencial:null}]}:{error:`El nombre ${t} no sirve: use minúsculas, números, puntos, guiones o guiones bajos.`}}var Rf={responde:{label:"GitLab responde",tone:"ok"},sin_rama:{label:"GitLab responde; la rama no existe: elíjala en el paso 2",tone:"info"},sin_credencial:{label:"Sin credencial para su grupo",tone:"danger"},rechazada:{label:"GitLab rechazó la credencial",tone:"danger"},sin_respuesta:{label:"GitLab no responde",tone:"warn"}};function as(e){return Object.hasOwn(Rf,e)?Rf[e]:{label:e,tone:"neutral"}}function iy(e){return e.probe?.estado==="responde"||e.probe?.estado==="sin_rama"}function Df(e){let o=e.filter(n=>n.marcado);if(!o.length)return"Marque al menos un repositorio.";let r=o.filter(n=>!n.probe);if(r.length)return`Toque «Probar GitLab» para comprobar que el servidor llega a ${r.map(n=>n.nombre).join(", ")}.`;let t=o.find(n=>!iy(n));return t?`${t.nombre}: ${as(t.probe?.estado??"").label}.`:void 0}function If(e){let o=e.filter(r=>r.marcado&&!(r.ramas?.ramas.includes(r.rama)??!1));return o.length?`Elija la rama de ${o.map(r=>r.nombre).join(", ")}.`:void 0}function qo(e){return e.split(`
`).map(o=>o.trim()).filter(Boolean)}var Af=200;function kt(e){let o=qo(e);if(o.length>Af)return`Hasta ${Af} líneas.`;if(o.some(r=>r.length>300))return"Cada línea, hasta 300 caracteres.";if(o.some(r=>/[\u0000-\u001f\u007f]/.test(r)))return"Sin caracteres de control."}var Bf=1200;function Et(e){return JSON.stringify([e.rama,e.perfil,qo(e.excluir)])}function Of(e){return e.find(o=>o.marcado&&o.preview&&o.pedido_de!==Et(o)&&!kt(o.excluir))}function qf(e){let o=e.find(r=>r.marcado&&kt(r.excluir));return o?`${o.nombre}: ${kt(o.excluir)}`:void 0}function _r(e){return`${new Intl.NumberFormat("es",{maximumFractionDigits:1}).format(e/1024/1024)} MB`}function Nf(e){let o=e.terceros.map(r=>`Entrarían ${r.archivos} archivos de ${r.patron}: casi siempre es código de terceros.`);return e.bytes_estimados>=e.tope_bytes*.8&&o.push(`El grafo pesaría unos ${_r(e.bytes_estimados)}, cerca del tope de ${_r(e.tope_bytes)}: sume exclusiones.`),e.entran||o.push("No entra ningún archivo de código: revise el perfil y las exclusiones."),o}function Mf(e){return`${e} ${e===1?"exclusión extra":"exclusiones extra"}`}function jf(e,o){if(e.nuevo)return["nuevo en la ficha"];if(!o?.configurado)return e.marcado?["empieza a graficarse"]:[];if(!e.marcado)return o.activo?["deja de graficarse"]:[];let r=o.activo?[]:["vuelve a graficarse"],t=o.rama??o.rama_efectiva??"";e.rama!==t&&r.push(`rama: ${t||"la de GitLab por omisión"} → ${e.rama}`),e.perfil!==o.perfil&&r.push(`perfil: ${o.perfil} → ${e.perfil}`);let n=o.excluir??[],i=qo(e.excluir);return n.join(`
`)!==i.join(`
`)&&r.push(`exclusiones extra: ${n.length} → ${i.length}`),r.length?r:["sin cambios"]}function Ff(e,o){return e!==void 0?`La última construcción tardó ${wa(e)}.`:`Primera construcción${o===void 0?"":`, con ${o} archivos de código`}: de unos minutos a casi una hora en un repositorio grande.`}function zf(e){return e.some(o=>o.marcado&&!o.grafo)?"esta_noche":"ahora"}function Uf(e){return e.filter(o=>o.marcado).length>=2}function Vf(e,o,r){let t={};for(let i of e){if(!i.marcado&&!i.configurado)continue;let s=qo(i.excluir);t[i.repositorio]={activo:i.marcado,...i.rama?{rama:i.rama}:{},perfil:i.perfil,...s.length?{excluir:s}:{}}}let n=e.filter(i=>i.nuevo&&i.marcado).map(i=>i.repositorio);return{paso:4,...n.length?{nuevos:n}:{},repos:t,revision:o,construir:r}}var gn={HTTP_CALL:"Llamada HTTP",EVENT:"Evento",QUEUE:"Cola de mensajes",SHARED_DB:"Tabla compartida"};function Hf(e){let o={};return e.desde?.nodo||(o.desde="Elija el nodo de origen entre los que encuentra la búsqueda."),e.hacia?.nodo||(o.hacia="Elija el nodo de destino entre los que encuentra la búsqueda."),Object.hasOwn(gn,e.relacion)||(o.relacion="Elija la relación."),e.nota.trim().length>200&&(o.nota="Hasta 200 caracteres."),!o.desde&&!o.hacia&&e.desde?.repo===e.hacia?.repo&&e.desde?.nodo===e.hacia?.nodo&&(o.hacia="El destino es el mismo nodo que el origen."),o}function Gf(e,o){return{paso:5,contratos:{...e??{},manuales:o}}}function ns(e){let[o]=e;return o?{source:`${o.desde.repo}::${o.desde.nodo}`,target:`${o.hacia.repo}::${o.hacia.nodo}`}:void 0}var Kf="/kb:contexto <la tarea>";function Qf({rows:e,loading:o,onChange:r}){let t=e.filter(s=>s.marcado),n=(s,l)=>r(e.map(p=>p.repositorio===s?{...p,rama:l}:p)),i=s=>r(e.map(l=>l.marcado&&l.ramas?.ramas.includes(s)?{...l,rama:s}:l));return a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Las ramas salen de GitLab. Viene elegida development cuando el repositorio la tiene; si no, la que GitLab usa por omisión.</p>
    ${o?a`<${H} label="Preguntando las ramas a GitLab" />`:null}
    ${t.map((s,l)=>{let p=`asistente-rama-${l}`,d=(s.ramas?.ramas??[]).map(c=>({value:c,label:c===s.ramas?.por_omision?`${c} (la de GitLab por omisión)`:c}));return a`<${E} key=${s.repositorio} id=${p} label=${s.nombre} hint=${s.ramas?`${s.ramas.ramas.length} ramas en GitLab`:"Todavía sin ramas"}>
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
  </div>`}function Wf({rows:e,busy:o,builderOn:r,error:t,onChange:n,onPreview:i}){let s=e.filter(b=>b.marcado),[l,p]=v(s[0]?.repositorio??""),d=s.find(b=>b.repositorio===l)??s[0];if(!d)return null;let c=b=>n(e.map(w=>w.repositorio===d.repositorio?{...w,...b}:w)),m=kt(d.excluir),f=d.preview,u=f?.ignore_propio?.filter(b=>!qo(d.excluir).includes(b))??[],$=Object.entries(ct).map(([b,w])=>({value:b,label:w})),g=[{key:"ruta",label:"Carpeta",render:b=>a`<code>${b.ruta}</code>`},{key:"entran",label:"Entran",nowrap:!0,render:b=>String(b.entran)},{key:"salen",label:"Quedan afuera",nowrap:!0,render:b=>String(b.salen)},{key:"ejemplos",label:"Ejemplos",render:b=>a`${b.ejemplos.entran.map(w=>a`<span key=${w} class="block text-nota text-tenue">entra: ${w}</span>`)}
        ${b.ejemplos.salen.map(w=>a`<span key=${w} class="block text-nota text-tenue">afuera: ${w}</span>`)}`}];return a`<${bo}
    id="asistente-ignore"
    label="Repositorios marcados"
    tabs=${s.map(b=>({key:b.repositorio,label:b.nombre}))}
    current=${d.repositorio}
    onChange=${p}
  >
    <div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
      <${E}
        id="asistente-perfil"
        label="Perfil"
        hint=${f&&f.perfil_detectado!==d.perfil?`Por sus archivos, el sugerido es «${ct[f.perfil_detectado]}».`:"El perfil deja afuera lo de terceros de cada tipo de proyecto."}
      >
        <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${z}
            id="asistente-perfil"
            value=${d.perfil}
            options=${$}
            onChange=${b=>c({perfil:b})}
            describedBy="asistente-perfil-hint"
          />
          ${f&&f.perfil_detectado!==d.perfil?a`<${_} variant="ghost" size="sm" onClick=${()=>c({perfil:f.perfil_detectado})}>Usar el sugerido<//>`:null}
        </div>
      <//>
      <${E} id="asistente-excluir" label="Exclusiones extra" hint="Una por línea, como en un .graphifyignore; se suman a las del perfil." error=${m}>
        <${se}
          id="asistente-excluir"
          value=${d.excluir}
          rows=${4}
          code
          onInput=${b=>c({excluir:b})}
          invalid=${!!m}
          describedBy=${`asistente-excluir-hint${m?" asistente-excluir-error":""}`}
        />
      <//>
      ${u.length?a`<div class="text-nota">
              <p>El repositorio trae su propio .graphifyignore, que el constructor no usa si no lo suma:</p>
              <pre class="max-h-80 overflow-y-auto"><code>${u.join(`
`)}</code></pre>
              <${_} variant="secondary" size="sm" onClick=${()=>c({excluir:[...qo(d.excluir),...u].join(`
`)})}>Sumar estas líneas<//>
            </div>`:null}
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${_} variant="secondary" busy=${o} disabled=${!r||!!m} onClick=${()=>i(d)}>Calcular la vista previa<//>
      </div>
      ${r&&f&&!m&&d.preview_de!==Et(d)?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" role="status">La vista previa es de antes del último cambio: se recalcula en un momento.</p>`:null}
      ${t?a`<${A} ...${t} />`:null}
      ${f?a`<div class="grid overflow-hidden border rounded-lg border-linea bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(max(10rem,_25%),_1fr))] [&:has(>_:only-child)]:w-fit [&:has(>_:only-child)]:[grid-template-columns:minmax(12rem,_max-content)]">
                <${Le} label="Archivos de código" value=${f.codigo} hint=${`de ${f.archivos} en la rama ${f.rama}`} />
                <${Le} label="Entran al grafo" value=${f.entran} tone=${f.entran?"ok":"danger"} />
                <${Le} label="Quedan afuera" value=${f.salen} />
                <${Le}
                  label="Tamaño estimado"
                  value=${_r(f.bytes_estimados)}
                  hint=${`tope ${_r(f.tope_bytes)}`}
                  tone=${f.bytes_estimados>=f.tope_bytes*.8?"warn":"neutral"}
                />
              </div>
              ${Nf(f).map(b=>a`<p key=${b}><${J} tone="warn" dot>Atención<//> ${b}</p>`)}
              <${ce} caption="Qué entra en el grafo, por carpeta" columns=${g} rows=${f.carpetas} rowKey=${b=>b.ruta} empty="La rama no tiene archivos de código." />`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">La vista previa cuenta los archivos de la rama sin construir nada: tarda unos segundos, o un par de minutos en un repositorio grande.</p>`}
    </div>
  <//>`}function Yf({id:e,label:o,code:r,repos:t,value:n,error:i,onChange:s}){let[l,p]=v(n?.repo??t[0]??""),[d,c]=v(""),[m,f]=v([]),[u,$]=v(!1),[g,b]=v(void 0),w=async()=>{if(d.trim()){$(!0),b(void 0);try{let h=new URLSearchParams({project:r,repo:l,q:d.trim()}),y=await M.get(`/graphs/nodes?${h}`);f(y.nodos),y.nodos.length||b("Ningún nodo de ese grafo coincide: pruebe con otro nombre.")}catch(h){b(Re(h).detail??Re(h).title)}finally{$(!1)}}};return a`<fieldset class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo>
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
      <${N}
        id=${`${e}-buscar`}
        value=${d}
        onInput=${c}
        placeholder="Nombre de una clase, función o archivo"
        invalid=${!!i}
        describedBy=${i?`${e}-error`:void 0}
      />
      <${_} variant="secondary" size="sm" busy=${u} disabled=${!d.trim()} onClick=${w}>Buscar<//>
    </div>
    ${n?a`<p>Elegido: <code>${n.repo}::${n.nodo}</code>${n.label?a` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">(${n.label})</span>`:null}</p>`:null}
    ${i?a`<p id=${`${e}-error`} class="text-nota font-medium text-error animate-cae">${i}</p>`:null}
    ${g?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${g}</p>`:null}
    ${m.length?a`<ul class="grid gap-1 p-0 list-none">
            ${m.map(h=>a`<li key=${h.id}>
                <${_} variant="ghost" size="sm" onClick=${()=>s({repo:l,nodo:h.id,label:h.label})}>${h.label}<//>
                <span class="block text-nota text-tenue">${h.archivo}${h.linea?`:${h.linea.replace(/^L/,"")}`:""}</span>
              </li>`)}
          </ul>`:null}
  </fieldset>`}function Xf({code:e,repos:o,manuales:r,onChange:t}){let[n,i]=v(void 0),[s,l]=v(void 0),[p,d]=v("QUEUE"),[c,m]=v(""),[f,u]=v({}),[$,g]=v(0),b=()=>{let h=Hf({...n?{desde:n}:{},...s?{hacia:s}:{},relacion:p,nota:c});if(u(h),Object.keys(h).length||!n||!s)return;let y={desde:{repo:n.repo,nodo:n.nodo},hacia:{repo:s.repo,nodo:s.nodo},relacion:p,...c.trim()?{nota:c.trim()}:{}};t([...r,y]),i(void 0),l(void 0),m(""),g(C=>C+1)},w=Object.entries(gn).map(([h,y])=>({value:h,label:y}));return a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    ${r.length?a`<ul class="grid gap-1 p-0 list-none">
            ${r.map((h,y)=>a`<li key=${`${h.desde.repo}::${h.desde.nodo}->${h.hacia.repo}::${h.hacia.nodo}:${h.relacion}`}>
                <code>${h.desde.repo}::${h.desde.nodo}</code> → <code>${h.hacia.repo}::${h.hacia.nodo}</code>
                <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota"> (${gn[h.relacion]}${h.nota?`: ${h.nota}`:""})</span>
                <${_} variant="ghost" size="sm" onClick=${()=>t(r.filter((C,S)=>S!==y))}>Quitar<//>
              </li>`)}
          </ul>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Todavía no hay contratos a mano.</p>`}
    <div key=${$} class="group/grid grid items-start gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(19rem,_100%),_1fr))]">
      <${Yf} id="contrato-desde" label="Desde" code=${e} repos=${o} value=${n} error=${f.desde} onChange=${i} />
      <${Yf} id="contrato-hacia" label="Hacia" code=${e} repos=${o} value=${s} error=${f.hacia} onChange=${l} />
    </div>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${E} id="contrato-relacion" label="Relación" error=${f.relacion}>
        <${z} id="contrato-relacion" value=${p} options=${w} onChange=${d} />
      <//>
      <${E} id="contrato-nota" label="Nota (opcional)" error=${f.nota}>
        <${N} id="contrato-nota" value=${c} onInput=${m} maxLength=${200} placeholder="por ejemplo: cola de pedidos" />
      <//>
    </div>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} variant="secondary" onClick=${b}>Agregar el contrato<//>
    </div>
  </div>`}function Jf({rows:e,busy:o,builderOn:r,onChange:t,onProbe:n}){let[i,s]=v(""),[l,p]=v(void 0),d=()=>{let m=Pf(e,i);if("error"in m){p(m.error);return}p(void 0),s(""),t(m.rows)},c=(m,f)=>t(e.map((u,$)=>$===m?{...u,marcado:f}:u));return a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Marque los repositorios que el constructor va a graficar. «Probar GitLab» comprueba, con la credencial del grupo de cada
      uno, que GitLab responde; sin eso no se puede seguir.
    </p>
    <ul class="grid gap-1 p-0 list-none">
      ${e.map((m,f)=>{let u=m.probe?as(m.probe.estado):void 0;return a`<li key=${m.repositorio} class="grid gap-1 py-2 border-b border-linea last:border-0">
          <${Ne} id=${`asistente-repo-${f}`} checked=${m.marcado} onChange=${$=>c(f,$)} label=${m.nombre} />
          <span class="block text-nota text-tenue">${m.repositorio}${m.nuevo?" · nuevo: se suma a la ficha al guardar":""}</span>
          <span class="block text-nota text-tenue">${m.credencial?`credencial de ${m.credencial}`:"sin credencial del panel que lo cubra"}</span>
          ${u?a`<span><${J} tone=${u.tone} dot>${u.label}<//>${m.probe?.estado==="sin_credencial"||m.probe?.estado==="rechazada"?a` <${Q} to="/grafos?pestana=credenciales">Cargar o reemplazar la credencial<//>`:null}</span>
                ${m.probe?.mensaje&&m.probe.estado!=="responde"?a`<span class="block text-nota text-tenue">${m.probe.mensaje}</span>`:null}`:null}
        </li>`})}
    </ul>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} variant="secondary" busy=${o} disabled=${!r||!e.some(m=>m.marcado)} onClick=${n}>Probar GitLab<//>
    </div>
    <${E} id="asistente-nuevo" label="Agregar un repositorio" hint="Su dirección https; se suma a la ficha del proyecto al guardar." error=${l}>
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${N}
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
  </div>`}function Zf({current:e,reached:o,skip:r=[],onOpen:t}){return a`<ol class="flex flex-wrap gap-1.5 p-0 list-none" aria-label="Pasos del asistente">
    ${zr.filter(n=>!r.includes(n.paso)).map(n=>{let i=n.paso===e?"actual":n.paso<=o?"hecho":"pendiente",s=`${n.paso}. ${n.label}`;return a`<li key=${n.paso} class=${i==="actual"?"px-2.5 py-1 border rounded-lg border-accion bg-accion-tenue font-semibold":i==="pendiente"?"px-2.5 py-1 border rounded-lg border-linea bg-superficie text-suave":"px-2.5 py-1 border rounded-lg border-linea bg-superficie"}>
        ${i==="hecho"?a`<${_} variant="ghost" size="sm" onClick=${()=>t(n.paso)}>${s}<//>`:a`<span aria-current=${i==="actual"?"step":void 0}>${s}</span>`}
      </li>`})}
  </ol>`}var eg=75e3,sy=11*6e4;function ly(e){let{title:o,detail:r,problems:t,requestId:n}=Re(e);return{title:o,...r?{detail:r}:{},...t?.length?{problems:t}:{},...n?{requestId:n}:{}}}function og({code:e,onClose:o,onOpenContracts:r}){let t=I(`/graphs/wizard/${e}`);return t.error?a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${A} ...${t.error} onRetry=${t.reload} />
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} variant="ghost" onClick=${o}>Cerrar el asistente<//></div>
    </section>`:t.data?a`<${dy} code=${e} view=${t.data} onClose=${o} onOpenContracts=${r} />`:a`<${H} label="Abriendo el asistente" />`}function dy({code:e,view:o,onClose:r,onOpenContracts:t}){let[n,i]=v(()=>Lf(o)),[s,l]=v(()=>Math.min(Math.max(o.paso,1),6)),[p,d]=v(o.paso),[c,m]=v(void 0),[f,u]=v(null),[$,g]=v(void 0),[b,w]=v(()=>Ta(o.revision)),[h,y]=v(void 0),C=h??zf(n),[S,k]=v(o.paso>=4),[F,O]=v(o.contratos?.manuales??[]),[q,T]=v(void 0),[V,R]=v(""),[x,D]=v(void 0),[oe,ne]=v(()=>ns(o.contratos?.manuales??[])??{source:"",target:""}),[te,j]=v(void 0),Z=o.constructor.corre,ue=n.filter(U=>U.marcado),Pe=new Map(o.repos.map(U=>[U.repositorio,U])),B=Uf(n),ie=I(s>=4?"/graphs":null),Ce=ie.data?.grafos.filter(U=>U.proyecto===e)??[];tr(s===4&&S&&Ar(ie.data&&{...ie.data,grafos:Ce},void 0),ie.reload,15e3);let ye=[...new Set(Ce.filter(U=>U.grafo&&U.repo!=="_contratos").map(U=>U.repo))],me=async(U,le)=>{m(U),u(null);try{await le()}catch(je){u(ly(je))}finally{m(void 0)}},He=U=>{i(U),g(void 0)},$o=()=>me("probar",async()=>{let U=await M.post(`/graphs/wizard/${e}/repos/test`,{repositorios:ue.map(je=>je.repositorio)},{timeoutMs:eg}),le=new Map(U.resultados.map(je=>[zo(je.repositorio),je]));He(n.map(je=>le.has(zo(je.repositorio))?{...je,probe:le.get(zo(je.repositorio))}:je))});K(()=>{if(s!==2||!Z)return;let U=n.filter(le=>le.marcado&&!le.ramas);U.length&&me("ramas",async()=>{let le=await Promise.all(U.map(async ro=>{let no=new URLSearchParams({repositorio:ro.repositorio});return await M.get(`/graphs/wizard/${e}/branches?${no}`,{timeoutMs:eg})})),je=new Map(le.map(ro=>[zo(ro.repositorio),ro]));i(ro=>ro.map(no=>{let No=je.get(zo(no.repositorio));return No?{...no,ramas:No,rama:No.ramas.includes(no.rama)?no.rama:No.sugerida??""}:no}))})},[s]);let vo=U=>{let le=Et(U);return i(je=>je.map(ro=>ro.repositorio===U.repositorio?{...ro,pedido_de:le}:ro)),me(`vista:${U.repositorio}`,async()=>{let je=await M.post(`/graphs/wizard/${e}/preview`,{repositorio:U.repositorio,rama:U.rama,perfil:U.perfil,excluir:qo(U.excluir)},{timeoutMs:sy});i(ro=>ro.map(no=>no.repositorio===U.repositorio?{...no,preview:je,preview_de:le}:no))})};K(()=>{if(s!==3||!Z||c)return;let U=Of(n);if(!U)return;let le=setTimeout(()=>{vo(U)},Bf);return()=>clearTimeout(le)},[s,n,c]);let L=()=>me("guardar",async()=>{await M.put(`/graphs/wizard/${e}`,Vf(n,Aa(b),C)),k(!0),d(U=>Math.max(U,4)),i(U=>U.map(le=>({...le,nuevo:!1,configurado:le.configurado||le.marcado}))),G({kind:"ok",title:"Configuración guardada",detail:C==="ahora"?"El constructor empieza en su próximo minuto.":`El constructor construye de ${o.ventana.desde} a ${o.ventana.hasta}.`}),ie.reload()});K(()=>{s===5&&me("contratos",async()=>{T(await M.post("/graphs/contracts/preview",{project:e}))})},[s]);let re=()=>me("guardar-contratos",async()=>{await M.put(`/graphs/wizard/${e}`,Gf(o.contratos,F)),G({kind:"ok",title:"Contratos guardados",detail:"El constructor rearma la capa en su próximo minuto."}),ne(U=>U.source.trim()||U.target.trim()?U:ns(F)??U),d(U=>Math.max(U,5)),l(6)}),fe=()=>me("consultar",async()=>{let U=await M.post("/graphs/query",{project:e,query:V.trim()});D(U.texto)}),Me=()=>me("camino",async()=>{let U=await M.post("/graphs/path",{project:e,source:oe.source.trim(),target:oe.target.trim()});j(U.texto)}),Ue=()=>me("terminar",async()=>{await M.put(`/graphs/wizard/${e}`,{paso:6}),r()}),To=U=>U+1===5&&!B?6:U+1,nr=U=>U-1===5&&!B?4:U-1,Ct=()=>{let U=s===1?Df(n):s===2?If(n):s===3?qf(n):void 0;if(g(U),U)return;let le=To(s);d(je=>Math.max(je,le)),l(le)},Tt=U=>{g(void 0),l(U)},yr=Ra(b);return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="asistente-titulo">
    <div class="group/actions flex flex-wrap items-center gap-2 justify-between group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${P} level=${2} id="asistente-titulo">Configurar paso a paso<//>
      <${_} variant="ghost" size="sm" onClick=${r}>Cerrar el asistente<//>
    </div>
    <${Zf} current=${s} reached=${p} skip=${B?[]:[5]} onOpen=${Tt} />
    ${Z?null:a`<p class="text-nota">
            <${J} tone="warn" dot>Constructor apagado<//> El asistente le pregunta a GitLab a través del constructor: enciéndalo en <${Q} to="/grafos?pestana=constructor">Sistema → Grafos<//> para probar los repositorios, ver sus ramas y la vista previa.
          </p>`}
    ${f?a`<${A} ...${f} />`:null}

    ${s===1?a`<${Jf} rows=${n} busy=${c==="probar"} builderOn=${Z} onChange=${He} onProbe=${$o} />`:null}
    ${s===2?a`<${Qf} rows=${n} loading=${c==="ramas"} onChange=${He} />`:null}
    ${s===3?a`<${Wf}
            rows=${n}
            busy=${c?.startsWith("vista:")??!1}
            builderOn=${Z}
            error=${null}
            onChange=${He}
            onPreview=${vo}
          />`:null}
    ${s===4?a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            <ul class="grid gap-1 p-0 list-none" aria-label="Lo que se guarda">
              ${n.filter(U=>U.marcado||U.configurado).map(U=>{let le=Ce.find(je=>je.repo===U.nombre)?.ultima_construccion_ms;return a`<li key=${U.repositorio}>
                    <strong>${U.nombre}</strong>
                    ${U.marcado?a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota"> · rama ${U.rama} · perfil ${U.perfil} · ${Mf(qo(U.excluir).length)}${U.preview?` · unos ${_r(U.preview.bytes_estimados)}`:""}</span>`:null}
                    <span class="block text-nota text-tenue">${jf(U,Pe.get(U.repositorio)).join(" · ")}</span>
                    ${U.marcado?a`<span class="block text-nota text-tenue">${Ff(le,U.preview?.entran)}</span>`:null}
                  </li>`})}
            </ul>
            <div class="group/grid grid items-start gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(19rem,_100%),_1fr))]">
              <${E} id="asistente-revision" label="Cuándo se revisa" hint="Cada cierto tiempo, el constructor pregunta a GitLab y construye solo lo que cambió.">
                <${z}
                  id="asistente-revision"
                  value=${b.modo}
                  options=${Object.entries(Ca).map(([U,le])=>({value:U,label:le}))}
                  onChange=${U=>w(le=>({...le,modo:U}))}
                  describedBy="asistente-revision-hint"
                />
              <//>
              ${b.modo==="periodica"?a`<${E} id="asistente-minutos" label="Cada cuántos minutos" hint="Vacío: los del constructor." error=${yr}>
                      <${N}
                        id="asistente-minutos"
                        type="number"
                        min="1"
                        max="1440"
                        value=${b.minutos}
                        onInput=${U=>w(le=>({...le,minutos:U}))}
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
                  onChange=${U=>y(U==="esta_noche"?"esta_noche":"ahora")}
                  describedBy="asistente-construir-hint"
                />
              <//>
            </div>
            <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
              <${_} busy=${c==="guardar"} disabled=${!!yr} onClick=${L}>${S?"Guardar de nuevo":"Guardar y construir"}<//>
            </div>
            ${S?a`<${P} level=${3}>Avance<//>
                    ${ie.data?a`<${Fr} rows=${Ce} now=${Date.now()} showProject=${!1} empty="Todavía no hay grafos: el constructor los trae en su próximo minuto." />`:a`<${H} label="Cargando el avance" />`}`:null}
          </div>`:null}
    ${s===5?a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
              Las reglas automáticas unen los repositorios por las variables con la URL de cada servicio, las rutas del gateway y el proxy del
              front. Esto es lo que encuentran hoy, con lo último que leyó el constructor:
            </p>
            <${fn} preview=${q} loading=${c==="contratos"} now=${Date.now()} />
            ${t?a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} variant="ghost" size="sm" onClick=${t}>Editar las reglas en la pestaña Contratos<//></div>`:null}
            <${P} level=${3}>Contratos a mano<//>
            <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Lo que las reglas no ven, como una cola, un evento o una tabla que dos repositorios usan, se declara aquí, entre nodos que existen en los grafos.</p>
            ${ye.length?a`<${Xf} code=${e} repos=${ye} manuales=${F} onChange=${O} />`:a`<p class="text-nota">Los contratos a mano se declaran cuando los repositorios tienen su grafo: vuelva cuando termine la construcción.</p>`}
            <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
              <${_} busy=${c==="guardar-contratos"} onClick=${re}>Guardar los contratos y seguir<//>
            </div>
          </div>`:null}
    ${s===6?a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            <${E} id="asistente-consulta" label="Una pregunta al grafo" hint="Nombres de clases, funciones o archivos del proyecto, como los usaría un agente.">
              <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
                <${N} id="asistente-consulta" value=${V} onInput=${R} placeholder=${ue[0]?.nombre??""} describedBy="asistente-consulta-hint" />
                <${_} variant="secondary" busy=${c==="consultar"} disabled=${V.trim().length<2} onClick=${fe}>Consultar el grafo<//>
              </div>
            <//>
            ${x?a`<pre class="max-h-80 overflow-y-auto"><code>${x}</code></pre>`:null}
            ${ye.length>=2?a`<${E} id="asistente-desde" label="Un camino entre dos repositorios" hint="Ids exactos (repositorio::nodo) o nombres; cruza por los contratos.">
                      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
                        <${N} id="asistente-desde" value=${oe.source} onInput=${U=>ne(le=>({...le,source:U}))} placeholder="desde" describedBy="asistente-desde-hint" />
                        <label class="sr-only" for="asistente-hacia">Hacia</label>
                        <${N} id="asistente-hacia" value=${oe.target} onInput=${U=>ne(le=>({...le,target:U}))} placeholder="hacia" />
                        <${_} variant="secondary" busy=${c==="camino"} disabled=${!oe.source.trim()||!oe.target.trim()} onClick=${Me}>Buscar el camino<//>
                      </div>
                    <//>
                    ${te?a`<pre class="max-h-80 overflow-y-auto"><code>${te}</code></pre>`:null}`:null}
            <p>En Claude Code, dentro de un repositorio del proyecto, el contexto de una tarea ya consulta este grafo (MCP kb-grafos):</p>
            <${ao} id="asistente-comando" label="Comando" value=${Kf} />
            <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
              <${_} busy=${c==="terminar"} onClick=${Ue}>Terminar<//>
            </div>
          </div>`:null}

    ${$?a`<p class="text-nota font-medium text-error animate-cae" role="alert">${$}</p>`:null}
    <div class="group/actions flex flex-wrap items-center gap-2 justify-between group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      ${s>1?a`<${_} variant="secondary" onClick=${()=>Tt(nr(s))}>Atrás<//>`:a`<span></span>`}
      ${s<=3||s===4&&S?a`<${_} onClick=${Ct}>Siguiente<//>`:null}
    </div>
  </section>`}function rg({code:e,graphs:o,onOpenContracts:r}){let[t,n]=v(!1),i=I(t?null:"/graphs/config"),l=I(t?null:`/graphs/wizard/${e}`).data?.paso??1,p=l>1&&l<zr.length?zr.find(g=>g.paso===l):void 0,d=o.data?.grafos.filter(g=>g.proyecto===e)??[];tr(Ar(o.data&&{...o.data,grafos:d},void 0),o.reload,15e3);let c=un(o.reload),m=i.data?.proyectos[e],f=d.some(g=>g.activo&&g.repo!=="_contratos"),u=he(async g=>{await M.put(`/graphs/config/proyectos/${e}`,nc(g.rows,m?.contratos,Aa(g.revision))),G({kind:"ok",title:"Configuración guardada",detail:"El constructor la toma en su próximo minuto."}),i.reload(),o.reload()});if(t)return a`<${og} code=${e} onClose=${()=>{n(!1),o.reload()}} onOpenContracts=${r} />`;let $=!d.some(g=>g.grafo);return a`<section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="proyecto-grafos">
      <div class="group/actions flex flex-wrap items-center gap-2 justify-between group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${P} level=${2} id="proyecto-grafos">Grafos del proyecto<//>
        <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${_} variant=${$||p?"primary":"secondary"} onClick=${()=>n(!0)}>Configurar paso a paso<//>
          ${f?a`<${_} variant="secondary" busy=${c.busyKey===`proyecto:${e}`} onClick=${()=>c.updateProject(e)}>Actualizar el proyecto<//>`:null}
        </div>
      </div>
      ${p?a`<p class="text-nota">
              El asistente quedó en el paso ${p.paso} de ${zr.length}, «${p.label}»: «Configurar paso a paso» sigue desde ahí.
            </p>`:null}
      ${o.error?a`<${A} ...${o.error} onRetry=${o.reload} />`:null}
      ${o.data?a`<${Fr}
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
      <${P} level=${2} id="proyecto-grafos-config">Qué grafica el constructor<//>
      ${i.error?a`<${A} ...${i.error} onRetry=${i.reload} />`:null}
      ${i.data?m?.repos.length?a`<${Tf}
                key=${JSON.stringify([m.repos,m.revision??null])}
                initial=${tc(m.repos)}
                initialRevision=${Ta(m.revision)}
                interval=${i.data.constructor.intervaloMinutos}
                profiles=${i.data.contenido_perfiles}
                busy=${u.busy}
                error=${u.failure?.error??null}
                onSubmit=${u.submit}
              />`:a`<${Ae} title="La ficha del proyecto no lista repositorios.">Agréguelos en la ficha para graficarlos.<//>`:i.loading?a`<${H} label="Cargando la configuración" />`:null}
    </section>
    ${c.dialog}`}var is=[{key:"ficha",label:"Ficha"},{key:"modulos",label:"Módulos"},{key:"documentos",label:"Documentos"},{key:"basedatos",label:"Base de datos"},{key:"historial",label:"Historial"},{key:"grafos",label:"Grafos"}],ss={key:"contratos",label:"Contratos"},py=30,ls=200;function tg({params:e}){let o=e.codigo??"",r=Qe.test(o),t=`/projects/${o}`,[n,i]=v("ficha"),s=Ee(),l=ve(s?.user.role??"","admin"),p=I(r?t:null),d=I(r&&n==="modulos"?`${t}/modules`:null),c=I(r&&n==="documentos"?`/documents?project=${o}&limit=${ls}`:null),m=dn(r&&n==="historial"?`${t}/history`:null,py),f=I(r&&l?"/graphs":null),u=l?f.data&&Yp(f.data.grafos,o)?[...is,ss]:is:is.filter(h=>h.key!=="grafos");if(!r)return a`<${X} title="Proyecto">
      <${Ae} title="No existe ese proyecto."><${Q} to="/proyectos">Volver a Proyectos<//><//>
    <//>`;let $=(h,y,C)=>h.error?a`<${A} ...${h.error} onRetry=${h.reload} />`:h.data?C(h.data):a`<${H} label=${y} />`,g=p.data,b=null;if(g&&n==="ficha"&&(b=a`<${_f} overview=${g} />`),n==="modulos"&&(b=a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        ${l?a`<${Q} to=${`/proyectos/${o}/modulos/nuevo`} variant="secondary">Nuevo módulo<//>`:null}
        <${Q} to=${Lo("/entradas/nueva",{proyecto:o})} variant="secondary">Nueva entrada<//>
      </div>
      ${$(d,"Cargando los módulos",h=>a`<${hf} modules=${h} />`)}`),n==="documentos"&&(b=a`${l?a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${Q} to=${Lo("/documentos/nuevo",{proyecto:o})} variant="secondary">Registrar documento<//></div>`:null}
      ${$(c,"Cargando los documentos",h=>a`<${ja} documents=${h.documentos} empty="El proyecto todavía no tiene documentos." />
          ${h.total>ls?a`<p class="text-suave text-nota group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
                  Se muestran ${ls} de ${h.total}: <${Q} to=${Lo("/documentos",{proyecto:o})}>vea todos los del proyecto en Documentos<//>.
                </p>`:null}`)}`),n==="basedatos"&&(b=a`<${Cf} code=${o} admin=${l} />`),n==="grafos"&&l){let h=u.includes(ss)?()=>i("contratos"):void 0;b=a`<${rg} code=${o} graphs=${f} onOpenContracts=${h} />`}n==="contratos"&&u.includes(ss)&&(b=a`<${xf} code=${o} />`),n==="historial"&&(b=a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Los commits que tocaron la carpeta del proyecto, del más reciente al más antiguo. Lo que cambió cada uno se ve en su entrada.</p>
      ${$(m,"Cargando el historial",h=>a`<${nn} commits=${h.commits} />
          ${m.hasMore?a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} variant="secondary" busy=${m.busy} onClick=${()=>m.more()}>Ver más<//></div>`:null}`)}`);let w=g&&l?a`<${Q} to=${`/entradas/${g.ficha.id}?editar=campos`} variant="secondary">Editar la ficha<//>`:null;return a`<${X}
    title=${g?`${g.ficha.titulo} (${o})`:o}
    badges=${g?a`<${xo} value=${g.ficha.frontmatter.estado_proyecto} />`:null}
    mark=${g?a`<${Cr} code=${o} family=${String(g.ficha.frontmatter.familia??"")} size="lg" />`:void 0}
    actions=${w}
  >
    ${p.error?a`<${A} ...${p.error} onRetry=${p.reload} />`:null}
    ${g?a`<${bo} id="proyecto" label="Partes del proyecto" tabs=${u} current=${n} onChange=${i}>${b}<//>`:p.loading?a`<${H} label="Cargando el proyecto" />`:null}
  <//>`}function cy({project:e}){let o=Ir(e);return o?a`<${J} tone="warn" dot>${o} por verificar<//>`:a`<${J} tone="ok" dot>Al día<//>`}function uy({project:e}){let o=mo(Po,r=>r.pinned.some(t=>t.codigo===e.codigo));return a`<button type="button" class="inline-flex items-center justify-center w-7 h-7 border-0 rounded-lg bg-transparent text-tenue hover:bg-hundido hover:text-tinta aria-pressed:text-accion aria-pressed:[&_path]:fill-accion-tenue" aria-pressed=${o?"true":"false"} aria-label=${`Fijar ${e.titulo} en el menú`} title=${o?"Quitar del menú":"Fijar en el menú"} onClick=${()=>Fl(e)}><${we} name="fijar" /></button>`}var my=[{key:"proyecto",label:"Proyecto",sort:e=>e.titulo,render:e=>a`<${Ke} to=${`/proyectos/${e.codigo}`} title=${e.titulo} id=${tu(e)} mark=${a`<${Cr} code=${e.codigo} family=${e.familia} />`} />`},{key:"familia",label:"Familia",nowrap:!0,sort:e=>e.familia??"",render:e=>e.familia??"—"},{key:"modulos",label:"Módulos",numeric:!0,sort:e=>e.modulos??0,render:e=>e.modulos??"—"},{key:"documentos",label:"Documentos",numeric:!0,sort:e=>e.documentos??0,render:e=>e.documentos??"—"},{key:"estado",label:"Estado",nowrap:!0,sort:e=>Ir(e),render:e=>a`<${cy} project=${e} />`},{key:"actualizado",label:"Actualizado",nowrap:!0,sort:e=>e.actualizado??"",render:e=>qe(e.actualizado)},{key:"fijar",label:"Fijar",nowrap:!0,render:e=>a`<${uy} project=${e} />`}];function ag({projects:e,empty:o}){return a`<${ce}
    caption="Proyectos"
    columns=${my}
    rows=${e}
    rowKey=${r=>r.codigo}
    pageSize=${25}
    start=${{key:"actualizado",down:!0}}
    empty=${o}
  />`}function fy(e,o){return e.length?o.text.trim()||o.familia?"Ningún proyecto de esta pestaña coincide con los filtros.":o.tab==="pendientes"?"Ningún proyecto tiene entradas por verificar.":"Todos los proyectos tienen entradas por verificar.":"Todavía no hay proyectos registrados."}function ng(){let e=I("/projects"),o=I("/config"),[r,t]=Co("proyectos",{tab:"todos",text:""}),n=e.data??[],i=eu(n),s=au(n,r),l=!!(r.familia||r.text||r.area||r.criticidad);return a`<${X}
    help=${Fe("/proyectos")}
    title="Proyectos"
    description="Los proyectos de la base de conocimiento, con sus módulos, sus documentos y las entradas que falta verificar."
    actions=${a`<${Q} to="/proyectos/nuevo" variant="primary">Nuevo proyecto<//>`}
  >
    ${e.error?a`<${A} ...${e.error} onRetry=${e.reload} />`:null}
    ${e.data?a`<div class="group/tiles-vivas grid grid-cols-2 gap-2.5 overflow-visible border-linea border-0 rounded-none bg-transparent [grid-template-columns:repeat(auto-fill,_minmax(max(10rem,_25%),_1fr))] shadow-none @min-[40rem]:grid-cols-4 [&:has(>_:only-child)]:w-fit [&:has(>_:only-child)]:[grid-template-columns:minmax(12rem,_max-content)]">
              <${Le} icon="proyectos" section="proyectos" label="Proyectos" value=${i.proyectos} />
              <${Le} icon="caja" section="grafos" label="Módulos" value=${i.modulos} />
              <${Le} icon="documentos" section="documentos" label="Documentos" value=${i.documentos} />
              <${Le} icon="verificacion" section="verificacion" label="Por verificar" value=${i.pendientes} tone=${i.pendientes?"warn":"ok"} to="/verificacion" />
            </div>
            <div class="group/listing p-0 border rounded-xl border-linea/70 bg-superficie shadow-suave [&_[role=tabpanel]]:gap-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
              <${bo}
                id="proyectos"
                label="Proyectos según su verificación"
                tabs=${ru(n)}
                current=${r.tab}
                onChange=${p=>t({...r,tab:p})}
              >
                <div class="group/listing-tools flex flex-wrap items-center gap-2 px-4 py-3">
                  <div class="flex items-center gap-2 h-8.5 w-full max-w-80 px-3 border rounded-full border-linea bg-superficie text-tenue shadow-suave transition-colors group-[&]/listing-tools:max-w-72 focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-accion hover:border-control">
                    <label class="sr-only" for="proyectos-filtro">Filtrar por nombre, código o familia</label>
                    <${we} name="buscar" />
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
                      options=${[{value:"",label:"Todas las familias"},...Ua(n).map(p=>({value:p,label:p}))]}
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
                <${ag} projects=${s} empty=${fy(n,r)} />
                <p class="px-4 py-2 border-t border-linea text-nota text-suave" aria-live="polite">Mostrando ${s.length} de ${W(n.length,"proyecto","proyectos")}</p>
              <//>
            </div>`:e.loading?a`<${H} label="Cargando los proyectos" />`:null}
  <//>`}function ig({difference:e,canRefresh:o,busy:r,onRefresh:t}){return a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
    <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">El contenido de la entrada cambió desde la propuesta</p>
    <p class="mt-0.5 text-nota">
      ${Qu(e)} Aprobarla ahora fallaría:${" "}
      ${o?"actualícela sobre la versión actual y revise otra vez el cambio.":"pida a un revisor o a quien la hizo que la actualice."}
    </p>
    ${o?a`<div class="flex gap-2 mt-2.5"><${_} variant="secondary" busy=${r} onClick=${t}>Actualizar la propuesta<//></div>`:null}
  </div>`}var gy={pendiente:{tone:"warn",label:"Pendiente"},aprobada:{tone:"ok",label:"Aprobada"},rechazada:{tone:"neutral",label:"Rechazada"}};function bn({value:e}){let o=typeof e=="string"?gy[e]:void 0;return o?a`<${J} tone=${o.tone} dot>${o.label}<//>`:String(e??"—")}function ds(e,o){let r=pr(e.body).find(t=>t.title===o)?.content??"";return r&&r!=="_Pendiente._"?r:""}function ps(e){return a`<span class="flex flex-wrap gap-x-2 gap-y-1">${e.map(o=>a`<span key=${o}><${Ie} id=${o} /></span>`)}</span>`}function by({proposal:e}){let o=Gu(e.body);if(!o)return a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">La propuesta no trae la entrada a crear: el servidor no podrá aplicarla.</p>`;let r=[{label:"Tipo",value:Ge(o.tipo)},{label:"Título",value:o.titulo},{label:"Origen",value:be("origen",e.frontmatter.origen_propuesto)},...o.estado?[{label:"Estado",value:be("estado",o.estado)}]:[],...o.modulo?[{label:"Módulo",value:a`<${Ie} id=${o.modulo} />`}]:[],...o.afecta?.length?[{label:"Afecta a",value:ps(o.afecta)}]:[],...o.relacionados?.length?[{label:"Relacionados",value:ps(o.relacionados)}]:[],...Object.entries(o.campos??{}).map(([t,n])=>({label:Xe(t),value:be(t,n)}))];return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none"><${ge} items=${r} /></div>
    ${Object.entries(o.secciones??{}).map(([t,n])=>a`<section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" key=${t}>
        <${P} level=${3}>${t}<//>
        ${hr({text:n})}
      </section>`)}
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Al aprobarla, la entrada se crea a nombre de quien la propuso, con verificación pendiente; el ID y las fechas se asignan en ese momento.</p>`}function $y({proposal:e,target:o}){let{frontmatter:r}=e,t=r.tipo_cambio;if(t==="crear")return a`<${by} proposal=${e} />`;if(t==="reemplazar_cuerpo"){if(e.truncated)return a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">
        La propuesta supera el millón de caracteres y no se muestra aquí. Su archivo en el vault es <code class="wrap-anywhere">${e.ruta}</code>.
      </p>`;let n=Hu(e.body);if(n===void 0)return a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">La propuesta no trae el bloque con el contenido propuesto: el servidor no podrá aplicarla.</p>`;let i=a`<section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0"><${P} level=${3}>Cómo queda<//>${hr({text:n})}</section>`;return o&&!o.truncated?a`<${on} title="El contenido de la entrada, del actual al propuesto" diff=${Ju(o.body,n)} truncated=${!1} />${i}`:i}if(t==="renombrar"||t==="mover"){let n=t==="renombrar";return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${ge}
        items=${n?[...o?[{label:"Título actual",value:String(o.frontmatter.titulo??"—")}]:[],{label:"Título nuevo",value:String(r.nuevo_titulo??"—")}]:[...o?[{label:"Módulo actual",value:be("modulo",o.frontmatter.modulo)}]:[],{label:"Módulo de destino",value:typeof r.destino_modulo=="string"?a`<${Ie} id=${r.destino_modulo} />`:"—"}]}
      />
    </div>
    ${n?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">El archivo conserva su nombre, que empieza con el ID; el título anterior queda como alias.</p>`:null}`}if(t==="eliminar"){let n=o?.links.in??[];return a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">Al aprobarla, la entrada se borra del vault; si es un documento, también su archivo. El historial de git conserva los dos.</p>
      ${n.length?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">
                ${n.length===1?"Una entrada enlaza":`${n.length} entradas enlazan`} a esta: al eliminarla, sus enlaces quedan rotos. Una
                propuesta de archivar la retira sin romperlos.
              </p>
              <p>${ps(n)}</p>`:null}`}if(t==="archivar")return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
        <${ge}
          items=${[...o?[{label:"Estado actual",value:be("estado",o.frontmatter.estado)}]:[],{label:"Estado nuevo",value:"archivado"}]}
        />
      </div>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
        Al aprobarla, la entrada sale de las búsquedas y de las listas por omisión; sigue en el vault, en el panel y en el historial, y «Volver a esta
        versión» la recupera.
      </p>`;if(t==="cambiar_campos"){let n=Ku(e.body);return n?a`<${sn} rows=${en(n,o?.frontmatter)} caption="Cambios de campos propuestos" />
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Al aprobarla se aplican sobre la versión de la entrada de ese momento, con las mismas reglas que al editarla.</p>`:a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">La propuesta no trae los cambios de campos: el servidor no podrá aplicarla.</p>`}if(t==="retirar"||t==="reactivar"){let n=t==="retirar",i=r.reemplazo;return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
        <${ge}
          items=${[...o?[{label:"Estado actual",value:be("estado",o.frontmatter.estado)}]:[],{label:"Estado nuevo",value:n?"obsoleto":"vigente"},...n?[{label:"La reemplaza",value:typeof i=="string"?a`<${Ie} id=${i} />`:"Ninguna entrada"}]:[]]}
        />
      </div>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
        ${n?"Al aprobarla, la entrada sale de las búsquedas y de las listas; quien la pida por su ID lee cuál la reemplaza, y esa la nombra en «Reemplaza a».":"Al aprobarla, la entrada vuelve a las búsquedas y a las listas, y la que la reemplazaba deja de nombrarla."}
      </p>`}if(t==="marcar_restringida"){let n=r.cumplimiento_propuesto,i=s=>Array.isArray(s)&&s.length?vr.filter(l=>s.includes(l.name)).map(l=>l.label).join(", "):"Ninguna";return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${ge}
        items=${[...o?[{label:"Confidencialidad actual",value:be("confidencialidad",o.frontmatter.confidencialidad)}]:[],{label:"Confidencialidad nueva",value:be("confidencialidad",r.confidencialidad_propuesta)},...o&&Array.isArray(n)?[{label:"Banderas actuales",value:i(Za(o.frontmatter).cumplimiento)}]:[],...Array.isArray(n)?[{label:"Banderas nuevas",value:i(n)}]:[]]}
      />
    </div>`}return a`<pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${ds(e,"Cambio propuesto")||"—"}</pre>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Una propuesta de este tipo, de antes, no se aplica sola: aprobarla deja constancia de la decisión.</p>`}function sg({proposal:e,target:o}){let{frontmatter:r}=e,t=ds(e,"Resolución"),n=r.estado_propuesta==="pendiente",i=a`—`;return typeof r.entrada=="string"?i=a`<${Ie} id=${r.entrada} />`:r.tipo_cambio==="crear"&&(i=a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${n?"Se crea al aprobarla":"No se creó"}</span>`),a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${ge}
        items=${[{label:"Cambio",value:rr(r.tipo_cambio)},{label:"Estado",value:a`<${bn} value=${r.estado_propuesta} />`},{label:"Entrada",value:i},{label:"Solicitante",value:be("solicitante",r.solicitante)},{label:"Creada",value:be("creado",r.creado)},...r.revisado_por?[{label:"Revisada por",value:be("revisado_por",r.revisado_por)},{label:"Fecha de la revisión",value:be("fecha_revision",r.fecha_revision)}]:[]]}
      />
    </div>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="propuesta-motivo">
      <${P} level=${2} id="propuesta-motivo">Motivo<//>
      <pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${ds(e,"Motivo")||"—"}</pre>
    </section>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="propuesta-cambio">
      <${P} level=${2} id="propuesta-cambio">Cambio propuesto<//>
      <${$y} proposal=${e} target=${n?o:void 0} />
    </section>
    ${t?a`<section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="propuesta-resolucion">
            <${P} level=${2} id="propuesta-resolucion">Resolución<//>
            <pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${t}</pre>
          </section>`:null}`}function lg({draftKey:e,busy:o,warning:r,onDecide:t}){let[n,i]=ke(e,""),[s,l]=v(""),p=_e(),d=c=>{if(o)return;let m=Xu(n);l(m??""),m?p("revision-comentario"):t(c,n.trim())};return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="revision-titulo">
    <${P} level=${2} id="revision-titulo">Decisión<//>
    ${r?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">${r}</p>`:null}
    <${E} id="revision-comentario" label="Comentario" hint="Queda escrito en la propuesta, con su decisión." error=${s}>
      <${se}
        id="revision-comentario"
        value=${n}
        onInput=${c=>{i(c),l("")}}
        rows=${3}
        maxLength=${Xa}
        invalid=${!!s}
        describedBy=${["revision-comentario-hint",s?"revision-comentario-error":""].filter(Boolean).join(" ")}
        required
      />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} busy=${o} onClick=${()=>d("aprobar")}>Aprobar<//>
      <${_} variant="danger" disabled=${o} onClick=${()=>d("rechazar")}>Rechazar<//>
    </div>
  </section>`}var vy="El contenido de la entrada cambió desde la propuesta: actualícela antes de aprobarla.";function dg({params:e}){let o=e.id??"",r=Ve.test(o),t=Ee(),n=I(r?`/proposals/${o}`:null),i=n.data,s=typeof i?.frontmatter.entrada=="string"?i.frontmatter.entrada:"",l=I(Ve.test(s)?`/entries/${s}`:null),[p,d]=v(null),c=ae(async(y,C)=>{let S;try{S=await M.post(`/proposals/${o}/review`,{decision:y,comentario:C})}catch(k){throw k instanceof de&&k.code==="VERSION_CONFLICT"&&n.reload(),k}return G({kind:"ok",title:y==="aprobar"?"Propuesta aprobada":"Propuesta rechazada",detail:`Commit ${pe(S.commit)}`}),n.reload(),l.reload(),!0}),m=ae(async()=>{let y=await M.post(`/proposals/${o}/refresh`);G(y.sin_cambios?{kind:"ok",title:"La propuesta ya estaba al día"}:{kind:"ok",title:"Propuesta actualizada",detail:`Revise el cambio sobre la versión actual. Commit ${pe(y.commit)}`}),n.reload(),l.reload()}),[f,u]=v(!1),$=async()=>{if(!p)return;let y=await c.run(p.decision,p.comment);d(null),y&&u(!0)};if(K(()=>{!f||!i||i.frontmatter.estado_propuesta==="pendiente"||(u(!1),document.getElementById(Ze)?.focus())},[f,i]),!r)return a`<${X} title="Propuesta">
      <${Ae} title="No existe esa propuesta."><${Q} to="/propuestas">Volver a Propuestas<//><//>
    <//>`;let g=n.loading&&!i?a`<${H} label="Cargando la propuesta" />`:null;if(i&&i.frontmatter.tipo!=="propuesta")g=a`<${Ae} title=${`${o} no es una propuesta.`}><${Q} to=${`/entradas/${o}`}>Abrir la entrada<//><//>`;else if(i){let y=i.frontmatter.estado_propuesta==="pendiente",C=t?Oi(i.frontmatter,t.user.user):!1,S=y&&Wu(i),k=S?a`<${ig}
          difference=${i.vigencia?.diferencia}
          canRefresh=${t?Yu(i.frontmatter,t.user):!1}
          busy=${m.busy}
          onRefresh=${m.run}
        />`:null,F=null;y&&C?F=a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
        <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Requiere otro revisor</p>
        <p class="mt-0.5 text-nota">
          Usted hizo esta propuesta, y nadie aprueba ni rechaza las suyas. Debe revisarla otra persona con rol de revisor o de administrador, que entra a
          este panel con su propio token.
        </p>
      </div>`:y&&(F=a`<${lg}
        draftKey=${`propuesta:${o}`}
        busy=${c.busy}
        warning=${S?vy:void 0}
        onDecide=${(T,V)=>d({decision:T,comment:V})}
      />`);let O=l.error&&y?a`<${A} ...${l.error} onRetry=${l.reload} />`:null,q=l.error&&!y?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">La entrada ya no está en el vault.</p>`:null;g=a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota"><code>${i.id}</code></p>
      ${O}${q}${k}
      <${sg} proposal=${i} target=${l.data} />
      ${F}`}let b=i?.frontmatter.tipo_cambio,w=p?.decision==="aprobar",h="La propuesta queda rechazada con su comentario; la entrada no cambia.";return w&&b==="crear"?h=`Se crea la entrada «${String(i?.frontmatter.titulo_propuesto??"")}» a nombre de quien la propuso, en el mismo commit, con su comentario.`:w&&b==="otro"?h="La propuesta queda aprobada con su comentario; una propuesta de este tipo, de antes, no cambia ninguna nota.":w&&(h=`Se aplica el cambio («${rr(b)}») sobre ${s||"la entrada"} en el mismo commit, con su comentario.`),a`<${X} title=${i?String(i.frontmatter.titulo??o):o}>
    ${n.error?a`<${A} ...${n.error} onRetry=${n.reload} />`:null}
    ${g}
    <${Se}
      id="revisar"
      open=${p!==null}
      title=${w?"¿Aprobar la propuesta?":"¿Rechazar la propuesta?"}
      description=${h}
      confirmLabel=${w?"Aprobar":"Rechazar"}
      tone=${w?"primary":"danger"}
      busy=${c.busy}
      onConfirm=${$}
      onCancel=${()=>d(null)}
    />
  <//>`}var hy=[{key:"propuesta",label:"Propuesta",render:e=>a`<${Ke} mark=${a`<${Eo} type=${"propuesta"} />`} to=${`/propuestas/${e.id}`} title=${e.titulo} id=${e.id} />`},{key:"cambio",label:"Cambio",nowrap:!0,render:e=>rr(e.tipo_cambio)},{key:"entrada",label:"Entrada",nowrap:!0,render:e=>e.entrada?a`<${Ie} id=${e.entrada} />`:e.titulo_propuesto?a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.titulo_propuesto}</span>`:"—"},{key:"verificacion",label:"Verificación de la entrada",nowrap:!0,render:e=>e.verificacion_entrada?a`<${So} value=${e.verificacion_entrada} />`:"—"},{key:"solicitante",label:"Solicitante",nowrap:!0,render:e=>{let o=so(e.solicitante);return o?a`<${Ie} id=${o} />`:"—"}},{key:"estado",label:"Estado",nowrap:!0,render:e=>a`<${bn} value=${e.estado_propuesta} />`},{key:"espera",label:"Espera",nowrap:!0,render:e=>e.dias_en_espera===void 0?"—":W(e.dias_en_espera,"día","días")},{key:"actualizado",label:"Actualizada",nowrap:!0,render:e=>qe(e.actualizado)}];function pg({proposals:e}){return a`<${ce}
    caption="Propuestas"
    columns=${hy}
    rows=${e}
    rowKey=${o=>o.id}
    empty="No hay propuestas con esos filtros."
  />`}var $n=50,_y=[{value:"pendiente",label:"Pendientes"},{value:"aprobada",label:"Aprobadas"},{value:"rechazada",label:"Rechazadas"},{value:"",label:"Todas"}];function yy(e,o){let r=new URLSearchParams({limit:String($n)});return o&&r.set("cursor",String(o)),e.estado&&r.set("estado",e.estado),e.proyecto&&r.set("project",e.proyecto),`/proposals?${r}`}function cg(){let[e,o]=Co("propuestas",{filters:{estado:"pendiente",proyecto:""},offset:0}),{filters:r}=e,t=I("/projects"),n=I(yy(r,e.offset));Do(n.data?.total,e.offset,$n,s=>o({filters:r,offset:s}));let i=s=>o({filters:s,offset:0});return a`<${X}
    help=${Fe("/propuestas")} title="Propuestas">
    <div class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="group" aria-label="Filtrar las propuestas">
      <${E} id="propuestas-estado" label="Estado">
        <${z} id="propuestas-estado" value=${r.estado} onChange=${s=>i({...r,estado:s})} options=${_y} />
      <//>
      <${E} id="propuestas-proyecto" label="Proyecto">
        <${z}
          id="propuestas-proyecto"
          value=${r.proyecto}
          onChange=${s=>i({...r,proyecto:s})}
          options=${go(t.data,"Todos")}
        />
      <//>
    </div>
    ${t.error?a`<${A} ...${t.error} onRetry=${t.reload} />`:null}
    ${n.error?a`<${A} ...${n.error} onRetry=${n.reload} />`:null}
    ${n.data?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${W(n.data.total,"propuesta","propuestas")}</p>
            <${pg} proposals=${n.data.propuestas} />
            ${n.data.total>$n?a`<${po}
                    offset=${e.offset}
                    limit=${$n}
                    total=${n.data.total}
                    busy=${n.loading}
                    onChange=${s=>o({filters:r,offset:s})}
                  />`:null}`:n.loading?a`<${H} label="Cargando las propuestas" />`:null}
  <//>`}var fg=[{applies:"caliente",title:"Se aplican al guardar",detail:"El servidor las usa apenas se guardan, sin reiniciar."},{applies:"reinicio",title:"Se aplican al reiniciar",detail:"Quedan pendientes hasta «Reiniciar». Si el servidor no arranca con ellas, su supervisor vuelve a la configuración anterior y lo arranca con esa."},{applies:"instalacion",title:"Solo en la instalación",detail:"Se muestran y no se cambian desde el panel: cambiarlas equivale a tomar el servidor o a dejar a todos afuera."}],xy={archivo:"kb.config.json",omision:"Por omisión",entorno:"Variable de entorno"};function gg(e){return xy[e]??e}function cs(e){return e==null?"—":Array.isArray(e)?e.length?e.join(", "):"—":typeof e=="boolean"?e?"Sí":"No":String(e)}function bg(e){return e.aplica!=="instalacion"&&e.origen!=="entorno"}function $g(e){return e.valor===null||e.valor===void 0?"":Array.isArray(e.valor)?e.valor.join(`
`):String(e.valor)}function vg(e,o){let r=o.trim();if(!r)return{error:"Escriba un valor, o use «Volver al valor por omisión»."};switch(e){case"numero":return/^\d+$/.test(r)?{value:Number(r)}:{error:"Debe ser un número entero, sin puntos ni espacios."};case"decimal":{let t=Number(r.replace(",","."));return Number.isFinite(t)?{value:t}:{error:"Debe ser un número, como 0.2."}}case"lista":return{value:r.split(/[\n,]+/).map(t=>t.trim()).filter(Boolean)};case"booleano":return/^(si|sí|true)$/i.test(r)?{value:!0}:/^(no|false)$/i.test(r)?{value:!1}:{error:"Escriba sí o no."};case"fecha":return/^\d{4}-\d{2}-\d{2}$/.test(r)?{value:r}:{error:"Una fecha AAAA-MM-DD."};default:return{value:r}}}function hg(e,o=Date.now()){return Math.floor((Date.parse(e)-o)/864e5)}var ug=64*1024;function _g(e){if(/PRIVATE KEY-----/.test(e))return"El archivo trae una clave privada: elija solo el certificado.";if(!e.includes("-----BEGIN CERTIFICATE-----"))return"No es un certificado en PEM: debe empezar con -----BEGIN CERTIFICATE-----.";if(e.length>ug)return`Supera ${ug/1024} KB: elija solo el certificado con su cadena.`}var wy={pedido:"Pedido",caida:"Caída",configuracion_revertida:"Configuración revertida"};function yg(e){return wy[e]??e}var us=[{name:"db",label:"Contraseña de la base de cuentas",hint:"La del usuario de MySQL de las cuentas (la que hoy va en KB_DB_PASSWORD). El servidor se reinicia con ella."},{name:"respaldo",label:"Clave del respaldo",hint:"De 20 caracteres o más, con la que se cifra cada respaldo (KB_RESPALDO_CLAVE). Guárdela también fuera del servidor, y la anterior mientras haya respaldos hechos con ella: sin su clave, un respaldo no se abre."}],vn=500,mg=20;function xg(e,o){if(!e.trim())return"Escriba el valor nuevo.";if(e.length>vn)return`Supera ${vn} caracteres.`;if(o==="respaldo"&&[...e.normalize("NFC")].length<mg)return`La clave del respaldo lleva ${mg} caracteres o más.`}async function wg(e,o={}){let r=o.intervalMs??2e3,t=o.timeoutMs??18e4,n=o.settleMs??5e3,i=o.sleep??(d=>new Promise(c=>setTimeout(c,d))),s=o.now??(()=>Date.now()),l=s(),p=!1;for(;s()-l<t;){await i(r);try{if(await e(),p||s()-l>=n)return!0}catch{p=!0}}return!1}function ky(e,o){let r=hg(e.vence,o),t=Oe(e.vence);return r<0?`Venció el ${t}`:`${t} (${r===0?"hoy":`en ${r} día(s)`})`}function kg({current:e,next:o,file:r,error:t,busy:n,now:i,onFile:s,onSubmit:l}){let p=c=>{c.preventDefault(),!n&&r&&l()};if(!e)return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="config-certificado">
      <${P} level=${2} id="config-certificado">Certificado TLS<//>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">El servidor no usa TLS: el certificado se configura al instalarlo (guía 1).</p>
    </section>`;let d=[{label:"Vence",value:ky(e,i)},{label:"Emitido para",value:e.sujeto},...o?[{label:"Al reiniciar",value:`Toma el certificado nuevo, que vence el ${Oe(o.vence)}`}]:[]];return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="config-certificado">
    <${P} level=${2} id="config-certificado">Certificado TLS<//>
    <${ge} items=${d} />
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
  </section>`}function Ey({item:e,draft:o,error:r,busy:t,withoutPassword:n,onDraft:i,onSave:s,onDefault:l,onCancel:p}){let d=`config-${e.clave.replaceAll(".","-")}`,c=g=>{g.preventDefault(),t||s()},m=[`${d}-hint`,r?`${d}-error`:""].filter(Boolean).join(" "),f=e.tipo==="lista"?`${e.ayuda} Una por línea.`:e.ayuda,u=e.tipo==="numero"?"number":e.tipo==="fecha"?"date":"text",$=e.clave==="auth.personalTokensUntil"&&n!==void 0?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
          ${n===0?"Todas las personas activas tienen contraseña: desde esa fecha entran con OAuth.":`${n} persona(s) activa(s) no tienen contraseña: desde esa fecha no entran hasta tenerla (el administrador les da una temporal o un enlace).`}
        </p>`:null;return a`<form class="group/stack grid gap-4 max-w-3xl @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${c} noValidate aria-label=${`Cambiar ${e.clave}`}>
    ${$}
    <${E} id=${d} label=${`Valor nuevo de ${e.clave}`} hint=${f} error=${r}>
      ${e.tipo==="lista"?a`<${se} id=${d} value=${o} onInput=${i} rows=${4} code invalid=${!!r} describedBy=${m} autofocus />`:a`<${N} id=${d} type=${u} value=${o} onInput=${i} invalid=${!!r} describedBy=${m} autofocus />`}
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${t}>Guardar<//>
      ${e.origen==="archivo"?a`<${_} variant="secondary" disabled=${t} onClick=${l}>Volver al valor por omisión<//>`:null}
      <${_} variant="ghost" disabled=${t} onClick=${p}>Cancelar<//>
    </div>
  </form>`}function Eg({view:e,editing:o,draft:r,error:t,busy:n,onEdit:i,onDraft:s,onSave:l,onDefault:p,onCancel:d}){return a`${e.problema?a`<div class="group/banner-error px-3.5 py-2.5 rounded-lg bg-error-tenue" role="alert">
          <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">kb.config.json no pasa sus propias reglas</p>
          <p class="mt-0.5 text-nota">${e.problema}. Se muestran los valores con que corre el servidor; corrija el archivo en su máquina.</p>
        </div>`:null}
  ${fg.map(c=>{let m=e.claves.filter(u=>u.aplica===c.applies),f=`config-grupo-${c.applies}`;return a`<section key=${c.applies} class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby=${f}>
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
            ${m.map(u=>a`<tr key=${u.clave}>
                  <td>
                    <code>${u.clave}</code>
                    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${u.ayuda}</p>
                  </td>
                  <td>
                    ${cs(u.valor)}
                    ${u.en_uso!==void 0?a`<p><${J} tone="warn" dot>Pendiente de reinicio<//> <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">en uso: ${cs(u.en_uso)}</span></p>`:null}
                  </td>
                  <td class="whitespace-nowrap">${gg(u.origen)}</td>
                  <td class="whitespace-nowrap">
                    ${bg(u)&&o!==u.clave?a`<${_} variant="secondary" size="sm" disabled=${n} onClick=${()=>i(u.clave)}>Cambiar<//>`:null}
                  </td>
                </tr>
                ${o===u.clave?a`<tr key=${`${u.clave}-form`}>
                        <td colspan="4">
                          <${Ey}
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
    </section>`})}`}function Sg({field:e,value:o,error:r,busy:t,disabled:n,onInput:i,onSubmit:s}){let l=`secreto-${e.name}`;return a`<form class="grid gap-4 max-w-3xl pt-4 border-t border-linea @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${d=>{d.preventDefault(),!t&&!n&&s()}} noValidate>
    <${E} id=${l} label=${e.label} hint=${e.hint} error=${r}>
      <${N}
        id=${l}
        type="password"
        value=${o}
        onInput=${i}
        maxLength=${vn}
        autocomplete="new-password"
        invalid=${!!r}
        describedBy=${[`${l}-hint`,r?`${l}-error`:""].filter(Boolean).join(" ")}
        disabled=${n}
      />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" variant="secondary" busy=${t} disabled=${n}>Reemplazar y reiniciar<//>
    </div>
  </form>`}function Sy(e){if(!e)return"—";if(e.problema!==void 0)return`kb-mcp ${e.kb_mcp}, sin commit que mostrar (${e.problema})`;let o=e.rama?`rama ${e.rama}`:"sin rama",r=e.sin_confirmar?`; ${e.sin_confirmar} archivo(s) sin confirmar en su carpeta`:"";return`kb-mcp ${e.kb_mcp}, commit ${pe(e.commit??"")} (${o})${r}`}function Cg({view:e}){let o=[{label:"En marcha desde",value:e.desde?Y(e.desde):"—"},{label:"Código",value:Sy(e.codigo)},{label:"Proceso",value:String(e.pid)},{label:"Memoria",value:`${e.memoria_mb} MB`},{label:"Supervisor",value:e.supervisado?`Sí${e.supervisor_desde?`, desde ${Y(e.supervisor_desde)}`:""}: si el servidor se cae, lo vuelve a arrancar`:"No: este servidor se lanzó a mano"}];return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none"><${ge} items=${o} /></div>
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
                      <td class="whitespace-nowrap">${Y(r.en)}</td>
                      <td class="whitespace-nowrap">${yg(r.causa)}</td>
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
    </section>`}function Tg({report:e,syncing:o,reloading:r,onSync:t,onReload:n,disabled:i=!1}){return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="servidor-vault">
    <${P} level=${2} id="servidor-vault">Vault<//>
    <${ge}
      items=${[{label:"Carpeta del vault",value:a`<code class="wrap-anywhere">${e.vault_dir}</code>`},{label:"Commit servido",value:a`<code class="wrap-anywhere">${e.served_commit}</code>`},...e.codigo?[{label:"Carpeta del código",value:a`<code class="wrap-anywhere">${e.codigo.carpeta}</code>`}]:[],{label:"Última revisión de ediciones",value:Y(e.ultima_sincronizacion)}]}
    />
    <div class="grid items-center gap-x-3 gap-y-2 text-nota [grid-template-columns:max-content_minmax(0,_1fr)]">
      <${_} variant="secondary" busy=${o} disabled=${i||r} onClick=${t}>Sincronizar<//>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Confirma ya las ediciones hechas en el servidor (Obsidian), sin esperar el período de calma.</p>
      <${_} variant="secondary" busy=${r} disabled=${i||o} onClick=${n}>Recargar<//>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Vuelve a leer todos los archivos del vault, como al reiniciar el servidor.</p>
    </div>
  </section>`}var Rg=5e3;function Ag(e){let o=`conserva los ${e.conservar} más nuevos`;return e.hora?`Todos los días a las ${e.hora}; ${o}`:`Sin programar: el servidor no respalda solo (${o})`}function Lg(e,o){let r={};e.trim()&&!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(e.trim())&&(r.hora="Una hora HH:MM, como 13:00.");let t=Number(o);return(!/^\d+$/.test(o.trim())||t<1||t>365)&&(r.conservar="Un número de 1 a 365."),r}function Pg(e,o){return{hora:e.trim()||null,conservar:Number(o)}}function ms(e){return e.resultado==="fallo"?`Falló: ${e.motivo??"sin motivo"}`:e.avisos?.length?`Correcto, con avisos: ${e.avisos.join("; ")}`:"Correcto"}function Dg(e){if(!e)return"Sin probar";if(e.resultado==="fallo")return`Falló el ${Y(e.en)}: ${e.problemas.join("; ")}`;let o=e.hallazgos?.length?`; el vault trae ${e.hallazgos.join(", ")} (como en Salud)`:"",r=e.avisos?.length?`; ${e.avisos.join("; ")}`:"";return`Correcta el ${Y(e.en)}: ${e.notas??0} notas, ${e.commits??0} commits${o}${r}`}function Ig(e){return e.clave_cargada&&!e.clave_corta&&!e.en_curso}function Bg(e){return e.clave_cargada?e.clave_corta?"La clave es demasiado corta: no se respalda":"Siempre, con la clave del respaldo":"Falta la clave: no se respalda"}function Og(e){return e.tamano===void 0?"—":lo(e.tamano)}function qg(e,o){return o.resultado==="ok"&&e.clave_cargada&&!e.en_curso}function Ng({view:e,hour:o,kept:r,errors:t,busy:n,onHour:i,onKept:s,onSchedule:l,onStart:p,onTest:d}){let c=e.respaldos[0],m=e.en_curso,f=b=>{b.preventDefault(),n.schedule||l()},u=[{label:"Último respaldo",value:c?`${Y(c.en)}: ${ms(c)}`:"Ninguno todavía"},{label:"Programación",value:Ag(e.programacion)},{label:"Carpeta",value:e.destino},{label:"Cifrado",value:Bg(e)},{label:"Huella de descifrar.mjs (sha256)",value:a`<code class="wrap-anywhere">${e.descifrador_sha256}</code>`}],$="respaldo-hora",g="respaldo-conservar";return a`${e.clave_cargada?null:a`<div class="group/banner-error px-3.5 py-2.5 rounded-lg bg-error-tenue" role="alert">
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
      <${ge} items=${u} />
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
        Guarde la huella junto con la clave, fuera de este servidor. Antes de usar el <code>descifrar.mjs</code> de un respaldo en otra máquina, compare
        su huella con esta: si no coincide, no lo ejecute.
      </p>
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${_} busy=${n.start||m?.tipo==="respaldo"} disabled=${!Ig(e)} onClick=${p}>Respaldar ahora<//>
      </div>
    </div>
    <section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="respaldo-programacion">
      <${P} level=${2} id="respaldo-programacion">Programación<//>
      <form class="grid gap-4 max-w-3xl @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${f} noValidate>
        <${E} id=${$} label="Hora del respaldo diario" hint="La del servidor. Vacía, el servidor no respalda solo." error=${t.hora}>
          <${N}
            id=${$}
            type="time"
            value=${o}
            onInput=${i}
            invalid=${!!t.hora}
            describedBy=${[`${$}-hint`,t.hora?`${$}-error`:""].filter(Boolean).join(" ")}
          />
        <//>
        <${E} id=${g} label="Respaldos a conservar" hint="De 1 a 365; los más viejos se borran." error=${t.conservar}>
          <${N}
            id=${g}
            type="number"
            min="1"
            max="365"
            value=${r}
            onInput=${s}
            invalid=${!!t.conservar}
            describedBy=${[`${g}-hint`,t.conservar?`${g}-error`:""].filter(Boolean).join(" ")}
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
                  ${e.respaldos.map(b=>a`<tr key=${b.id}>
                      <td class="whitespace-nowrap">${Y(b.en)}<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${b.origen==="programado"?"Programado":`Pedido por ${b.por}`}</p></td>
                      <td>
                        <${J} tone=${b.resultado==="ok"?"ok":"danger"} dot>${b.resultado==="ok"?"Correcto":"Falló"}<//>
                        ${b.resultado==="ok"&&!b.avisos?.length?null:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${ms(b)}</p>`}
                      </td>
                      <td class="whitespace-nowrap">${Og(b)}</td>
                      <td class="whitespace-nowrap">${b.duracion_s} s</td>
                      <td>${Dg(b.prueba)}</td>
                      <td class="whitespace-nowrap">
                        ${b.resultado==="ok"?a`<${_}
                                variant="secondary"
                                size="sm"
                                busy=${m?.tipo==="prueba"&&m.id===b.id}
                                disabled=${!qg(e,b)||n.test}
                                onClick=${()=>d(b.id)}
                                >Probar la restauración<//
                              >`:null}
                      </td>
                    </tr>`)}
                </tbody>
              </table>
            </div>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Todavía no hay respaldos hechos por el servidor.</p>`}
    </section>`}function Mg(){let e=I("/backups"),o=e.data,[r,t]=v(null),[n,i]=v(null),[s,l]=v({});tr(!!o?.en_curso,e.reload,Rg);let p=r??o?.programacion.hora??"",d=n??String(o?.programacion.conservar??""),c=ae(async()=>{await M.post("/backups"),G({kind:"ok",title:"Respaldo en curso",detail:"Aparece en la lista cuando termina."}),e.reload()}),m=ae(async b=>{await M.post(`/backups/${encodeURIComponent(b)}/test`),G({kind:"ok",title:"Prueba de restauración en curso",detail:"El resultado aparece en la fila del respaldo."}),e.reload()}),f=he(async()=>{await M.put("/backups/schedule",Pg(p,d)),t(null),i(null),G({kind:"ok",title:"Programación guardada",detail:"El servidor la usa desde ahora."}),e.reload()}),u=()=>{let b=Lg(p,d);l(b),!b.hora&&!b.conservar&&f.submit()},$=f.failure,g={hora:s.hora??$?.fields["backup.time"],conservar:s.conservar??$?.fields["backup.keep"]??($&&!$.fields["backup.time"]?$.error.detail:void 0)};return e.error&&!o?a`<${A} ...${e.error} onRetry=${e.reload} />`:o?a`<${Ng}
    view=${o}
    hour=${p}
    kept=${d}
    errors=${g}
    busy=${{start:c.busy,schedule:f.busy,test:m.busy}}
    onHour=${b=>{t(b),l(w=>({...w,hora:void 0}))}}
    onKept=${b=>{i(b),l(w=>({...w,conservar:void 0}))}}
    onSchedule=${u}
    onStart=${()=>{c.run()}}
    onTest=${b=>{m.run(b)}}
  />`:a`<${H} label="Cargando los respaldos" />`}var Cy=[{key:"estado",label:"Estado"},{key:"configuracion",label:"Configuración"},{key:"respaldo",label:"Respaldo"}];function jg(){let[e,o]=v("estado"),r=I("/server"),t=I(e==="configuracion"?"/server/config":null),n=I(e==="estado"?"/status":null),i=Oa(n.reload),s=r.data,[l,p]=v(null),[d,c]=v(!1),[m,f]=v({}),[u,$]=v({}),[g,b]=v(null),[w,h]=v(""),[y,C]=v(void 0),[S,k]=v(null),[F,O]=v(void 0),q=async()=>{c(!0);let re=await wg(()=>M.get("/me"));c(!1),G(re?{kind:"ok",title:"El servidor volvió",detail:"Arrancó otra vez, con el constructor de grafos."}:{kind:"error",title:"El servidor no volvió en 3 minutos",detail:"Mire las últimas líneas del registro en esta página cuando responda, o servidor.log en la máquina."}),r.reload(),t.reload()},T=ae(async()=>{await M.post("/server/restart"),q()}),V=ae(async re=>{await M.put(`/server/secrets/${re}`,{valor:m[re]??""}),f(fe=>({...fe,[re]:""})),q()}),R=he(async(re,fe)=>{let Me=await M.put("/server/config",{cambios:{[re]:fe}});return b(null),G(Me.aplicadas.length?{kind:"ok",title:"Configuración guardada",detail:`${re}: el servidor ya la usa.`}:{kind:"ok",title:"Configuración guardada",detail:`${re}: se aplica al reiniciar el servidor.`}),t.reload(),Me}),x=he(async re=>{let fe=await M.put("/server/config/certificate",{certificado:re});return k(null),G({kind:"ok",title:"Certificado guardado",detail:`Vence el ${Oe(fe.vence)}; el servidor lo toma al reiniciar.`}),t.reload(),fe}),D=async()=>{let re=l;p(null),re==="reiniciar"?await T.run():re&&await V.run(re)},oe=re=>{let fe=xg(m[re]??"",re);$(Me=>({...Me,[re]:fe})),fe||p(re)},ne=re=>{let fe=t.data?.claves.find(Me=>Me.clave===re);fe&&(b(re),h($g(fe)),C(void 0),R.clear())},te=()=>{let re=t.data?.claves.find(Me=>Me.clave===g);if(!re)return;let fe=vg(re.tipo,w);C(fe.error),fe.error===void 0&&R.submit(re.clave,fe.value)},j=()=>{C(void 0),g&&R.submit(g,null)},Z=async()=>{if(!S)return;let re=await S.text(),fe=_g(re);O(fe),fe||await x.submit(re)},ue=y??(R.failure&&g?R.failure.fields[g]??R.failure.error.detail:void 0),Pe=x.failure,B=F??(Pe?Pe.fields.certificado??Pe.error.detail:void 0),ie=!s?.supervisado,Ce=us.find(re=>re.name===l),ye=r.loading&&!s?a`<${H} label="Cargando el servidor" />`:null;s&&(ye=a`${ie?a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
            <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Este servidor se lanzó a mano</p>
            <p class="mt-0.5 text-nota">
              Sin su supervisor no se reinicia ni guarda secretos desde aquí: se apaga y se lanza en la consola de la máquina. Para que arranque con la
              máquina y se reinicie desde el panel, instálelo una vez con scripts\\instalar-servidor.ps1 (guía 1).
            </p>
          </div>`:null}
      ${s.aviso?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">${s.aviso}</p>`:null}
      <${Cg} view=${s} />
      ${n.error?a`<${A} ...${n.error} onRetry=${n.reload} />`:null}
      ${n.data?a`<${Tg}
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
        ${us.map(re=>a`<${Sg}
            key=${re.name}
            field=${re}
            value=${m[re.name]??""}
            error=${u[re.name]}
            busy=${V.busy}
            disabled=${ie||d}
            onInput=${fe=>{f(Me=>({...Me,[re.name]:fe})),$(Me=>({...Me,[re.name]:void 0}))}}
            onSubmit=${()=>oe(re.name)}
          />`)}
      </section>`);let me=t.data,He=me?.pendiente_de_reinicio??[],$o=t.loading&&!me?a`<${H} label="Cargando la configuración" />`:null;me&&($o=a`${He.length?a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status">
            <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">${He.length===1?"Un cambio espera un reinicio":`${He.length} cambios esperan un reinicio`}</p>
            <p class="mt-0.5 text-nota">
              ${He.join(", ")}. «Reiniciar» los aplica; si el servidor no arranca con ellos, su supervisor vuelve a la configuración anterior.
            </p>
          </div>`:null}
      <${kg}
        current=${me.certificado}
        next=${me.certificado_nuevo}
        file=${S}
        error=${B}
        busy=${x.busy}
        now=${Date.now()}
        onFile=${re=>{k(re),O(void 0),x.clear()}}
        onSubmit=${()=>{Z()}}
      />
      <${Eg}
        view=${me}
        editing=${g}
        draft=${w}
        error=${ue}
        busy=${R.busy}
        onEdit=${ne}
        onDraft=${re=>{h(re),C(void 0)}}
        onSave=${te}
        onDefault=${j}
        onCancel=${()=>b(null)}
      />`);let vo=a`<${_} variant="secondary" busy=${T.busy} disabled=${ie||d} onClick=${()=>p("reiniciar")}>Reiniciar<//>
    <${_}
      variant="secondary"
      disabled=${d}
      onClick=${()=>{r.reload(),t.reload(),n.reload()}}
      >Actualizar<//
    >`,L=e==="estado"?r.error:e==="configuracion"?t.error:null;return a`<${X}
    help=${Fe("/servidor")}
    title="Servidor"
    description="Cómo corre el servidor, sus reinicios, los secretos con que arranca, su configuración y su respaldo. Su supervisor lo arranca con la máquina y lo vuelve a arrancar si se cae."
    actions=${s?vo:null}
  >
    ${d?a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status"><p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">El servidor está reiniciando</p><p class="mt-0.5 text-nota">La página vuelve sola cuando responda.</p></div>`:null}
    ${L&&!d?a`<${A} ...${L} onRetry=${e==="estado"?r.reload:t.reload} />`:null}
    <${bo} id="servidor" label="Partes del servidor" tabs=${Cy} current=${e} onChange=${o}>
      ${e==="estado"?ye:e==="configuracion"?$o:a`<${Mg} />`}
    <//>
    <${Se}
      id="servidor-confirmar"
      open=${l!==null}
      title=${l==="reiniciar"?"¿Reiniciar el servidor?":`¿Reemplazar «${Ce?.label??""}»?`}
      description=${l==="reiniciar"?"El servidor se detiene en orden (termina la escritura en curso) y arranca otra vez, con el constructor de grafos y la configuración guardada. Durante ese minuto nadie entra.":"El supervisor guarda el valor nuevo y reinicia el servidor con él. Si es la contraseña de la base y está mal, el servidor no podrá abrir las cuentas."}
      confirmLabel=${l==="reiniciar"?"Reiniciar":"Reemplazar y reiniciar"}
      tone="danger"
      busy=${T.busy||V.busy}
      onConfirm=${D}
      onCancel=${()=>p(null)}
    />
  <//>`}function Fg({created:e,onDone:o}){let{usuario:r,enlace:t,vence:n,token:i}=e,s=!!(t&&i);return a`<div class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
    <${P} level=${2}>${r.service?`Token de la cuenta de servicio ${r.user}`:`Acceso de ${r.name}`}<//>
    <div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="alert">
      <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">${s?"El enlace y el token se muestran una sola vez":t?"Este enlace se muestra una sola vez":"Este token se muestra una sola vez"}</p>
      <p class="mt-0.5 text-nota">
        ${r.service?"Guárdelo en los secretos del script o de la integración continua, nunca en un repositorio. El servidor no lo guarda: si se pierde, hay que renovarlo.":`Entrégueselo a ${r.name} por un canal privado. El servidor no lo guarda: si se pierde, hay que emitir otro.`}
      </p>
    </div>
    ${t?a`<${ao} id="enlace-primer-ingreso" label=${`Enlace de primer ingreso de ${r.user}`} value=${t} autofocus />
            <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
              Sirve una vez, hasta el ${Y(n)}: con él elige su contraseña. Si su rol lo exige, configura el segundo factor al entrar.
            </p>`:null}
    ${i?a`<${ao} id="token-emitido" label=${`Token de ${r.user} (vence el ${Oe(r.expires)})`} value=${i} autofocus=${!t} />`:null}
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} onClick=${o}>Ya lo guardé<//>
    </div>
  </div>`}var Ug=["telefono","cargo","area","responsable","vinculo","fin_acceso"],Ty=/^[+\d][\d -]{6,19}$/;function bs(e){let o=e.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase().split(/\s+/).map(r=>r.replace(/[^a-z0-9]/g,"")).filter(Boolean);return o.length<2?o[0]??"":`${o[0]?.[0]??""}${o.length>2?o.at(-2):o[1]}`}function zg(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase()}function Vg(e,{text:o,role:r,area:t=""}){let n=zg(o.trim());return e.filter(i=>(!r||i.role===r)&&(!t||i.datos?.area===t)&&zg(`${i.user} ${i.name} ${i.email}`).includes(n))}var $s=/^[a-z0-9][a-z0-9._-]{0,38}[a-z0-9]$/,fs=/[\u0000-\u001f<>]/,Ry=/^[^\s<>@]+@[^\s<>@]+$/,Hg=/^\d{4}-\d{2}-\d{2}$/,Gg=864e5,ar=365,Ay=new Set(["servidor","administrador","desconocido","scheduler","nuevo"]),vs=["lector","contribuidor"],Kg=[{value:"enlace",label:"Un enlace para elegir su contraseña (recomendado)"},{value:"enlace_y_token",label:"El enlace y además un token personal"},{value:"token",label:"Solo un token personal"}];function St(e){let o={telefono:"",cargo:"",area:"",responsable:"",vinculo:"interno",fin_acceso:"",solicitud:""};if(!e)return{usuario:"",nombre:"",email:"",rol:"",todos:!1,proyectos:[],dias:"180",vence:"",...o};let r=e.projects.includes("*"),t=e.datos??{};return{usuario:e.user,nombre:e.name,email:e.email,rol:e.role,todos:r,proyectos:r?[]:[...e.projects],dias:"180",vence:tt(e.expires),...o,...Object.fromEntries(Ug.flatMap(n=>t[n]?[[n,t[n]]]:[]))}}function Qg(e){return{today:tt(e.toISOString()),latest:tt(new Date(e.getTime()+ar*Gg).toISOString())}}function hs(e){let o=Number(e);return Number.isInteger(o)&&o>=1&&o<=ar?void 0:`Indique un número entero de días, de 1 a ${ar}.`}function Ly(e,{initial:o,today:r,latest:t,self:n}){if(e.vence!==o.vence){if(!Hg.test(e.vence)||Number.isNaN(Date.parse(e.vence)))return"Indique una fecha.";if(e.vence<r)return"La fecha ya pasó. Para quitarle el acceso, revoque el usuario.";if(e.vence>t)return`Elija una fecha dentro de los próximos ${ar} días.`;if(n&&e.vence<o.vence)return"No puede adelantar el vencimiento de su propio token: el panel dejaría de funcionar antes de lo previsto. Si necesita otro token, renuévelo."}}function Wg(e,o){let r={};o.mode==="create"&&($s.test(e.usuario)?Ay.has(e.usuario)&&(r.usuario=`«${e.usuario}» está reservado por el sistema: elija otro usuario.`):r.usuario="Use de 2 a 40 caracteres: minúsculas, números, punto, guion o guion bajo, con una letra o un número al principio y al final.");let t=e.nombre.trim();(t.length<3||t.length>120||fs.test(t))&&(r.nombre="Escriba entre 3 y 120 caracteres, sin < ni >."),Ry.test(e.email.trim())||(r.email="Escriba un correo válido, como jperez@empresa.com."),e.servicio||Object.assign(r,Dy(e,o)),o.roles.includes(e.rol)?o.mode==="create"&&e.servicio&&!vs.includes(e.rol)&&(r.rol="Una cuenta de servicio llega como mucho a contribuidor: un script no revisa ni administra."):r.rol="Elija un rol.",!e.todos&&e.proyectos.length===0&&(r.proyectos="Elija al menos un proyecto o marque «Todos los proyectos».");let n=o.mode==="create"?hs(e.dias):Ly(e,o);if(n)r[o.mode==="create"?"dias":"vence"]=n;else if(!r.fin_acceso&&Py(e)){let i=Math.ceil((Date.parse(`${e.fin_acceso}T23:59:59`)-Date.parse(`${o.today}T00:00:00`))/Gg);o.mode==="create"&&Number(e.dias)>i&&(r.dias=`Su acceso termina antes: ponga ${i} días o menos.`),o.mode==="edit"&&e.vence!==o.initial.vence&&e.vence>e.fin_acceso&&(r.vence=`Trabaja hasta el ${e.fin_acceso}: elija esa fecha o una anterior.`)}return r}function Py(e){return!e.servicio&&(e.vinculo??"interno")!=="interno"&&Hg.test(e.fin_acceso??"")}function Dy(e,o){let r={},t=(e.telefono??"").trim();return t&&!Ty.test(t)&&(r.telefono="Escriba solo números, espacios o guiones, como 099 555 0123."),fs.test(e.cargo??"")&&(r.cargo="Escriba hasta 80 caracteres, sin < ni >."),fs.test(e.solicitud??"")&&(r.solicitud="Escriba hasta 200 caracteres, sin < ni >."),(e.vinculo??"interno")!=="interno"&&(e.fin_acceso?e.fin_acceso!==o.initial.fin_acceso&&e.fin_acceso<o.today&&(r.fin_acceso="Esa fecha ya pasó."):r.fin_acceso="Indique hasta cuándo trabaja con la empresa: su acceso termina ese día."),r}function gs(e){if(e.servicio)return{};let o=(e.vinculo??"interno")==="interno";return Object.fromEntries(Ug.map(r=>[r,r==="fin_acceso"&&o?"":String(e[r]??(r==="vinculo"?"interno":"")).trim()]))}function Yg(e){return e.todos?["*"]:e.proyectos}function Xg(e){return{usuario:e.usuario,nombre:e.nombre.trim(),email:e.email.trim(),rol:e.rol,proyectos:Yg(e),dias:Number(e.dias),...e.servicio?{servicio:!0}:e.entrega?{entrega:e.entrega}:{},...Iy(e),...!e.servicio&&(e.solicitud??"").trim()?{solicitud:(e.solicitud??"").trim()}:{}}}function Iy(e){let o=Object.entries(gs(e)).filter(([r,t])=>t&&!(r==="vinculo"&&t==="interno"));return o.length?{datos:Object.fromEntries(o)}:{}}function Jg(e,o){let r={},t=e.nombre.trim(),n=e.email.trim(),i=Yg(e);t!==o.name&&(r.nombre=t),n!==o.email&&(r.email=n),e.rol!==o.role&&(r.rol=e.rol),[...i].sort().join(",")!==[...o.projects].sort().join(",")&&(r.proyectos=i),e.vence!==tt(o.expires)&&(r.vence=Ql(e.vence));let s=gs(St(o)),l=Object.entries(gs(e)).filter(([p,d])=>d!==s[p]);return!o.service&&l.length&&(r.datos=Object.fromEntries(l)),r}function Zg({id:e,projects:o,value:r,onChange:t,invalid:n=!1,describedBy:i}){let s=new Map(o.map(p=>[p.codigo,p.titulo])),l=o.filter(p=>!r.includes(p.codigo)).map(p=>({value:p.codigo,label:`${p.codigo} · ${p.titulo}`}));return a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <${ma}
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
  </div>`}var By=["nombre","usuario","email","telefono","cargo","fin_acceso","rol","proyectos","entrega","dias","vence","solicitud"],Oy={lector:"Busca y lee.",contribuidor:"Además crea y completa entradas, sube documentos de sus proyectos y propone cambios.",revisor:"Además aprueba propuestas de otros y marca entradas verificadas.",admin:"Además gestiona usuarios, proyectos y este panel."},qy=[],Ny={};function hn({mode:e,initial:o,draftKey:r,roles:t,projects:n,users:i=qy,areas:s,expires:l,self:p=!1,accounts:d=!1,busy:c,error:m,fieldErrors:f=Ny,onSubmit:u,onCancel:$}){let[g,b]=ke(r,o),[w,h]=v({}),y=_e(),C=Qg(new Date),S=l!==void 0&&Date.parse(l)<=Date.now();K(()=>{Object.keys(f).length&&h(j=>({...j,...f}))},[f]);function k(j,Z){b(Pe=>({...Pe,[j]:Z}));let ue=j==="todos"?"proyectos":j;h(Pe=>Pe[ue]?{...Pe,[ue]:void 0}:Pe)}function F(j){b(Z=>({...Z,servicio:j,dias:j?"":Z.dias||"180"})),h(Z=>({...Z,rol:void 0,dias:void 0}))}let O=j=>{if(j.preventDefault(),c)return;let Z=Wg(g,{mode:e,roles:t,initial:o,self:p,...C});h(Z);let ue=By.find(Pe=>Z[Pe]);ue?y(`user-${ue}`):u(g)},q=(j,Z=!1)=>[Z?`user-${j}-hint`:"",w[j]?`user-${j}-error`:""].filter(Boolean).join(" ")||void 0,T=j=>({id:`user-${j}`,value:String(g[j]??""),invalid:!!w[j],autocomplete:"off"}),V=e==="create"&&!!g.servicio,R=V?t.filter(j=>vs.includes(j)):t,x=j=>{let Z=e==="create"&&!V&&(g.usuario===""||g.usuario===bs(g.nombre));k("nombre",j),Z&&k("usuario",bs(j))},D=j=>{let Z=i.find(Pe=>Pe.user===j);if(!Z)return;let ue=Z.projects.includes("*");b(Pe=>({...Pe,rol:Z.role,todos:ue,proyectos:ue?[]:[...Z.projects]})),h(Pe=>({...Pe,rol:void 0,proyectos:void 0}))},oe=S?`El token venció el ${Y(l)}. Para devolverle el acceso, renuévelo: se emite un token nuevo.`:`Ahora vence el ${Y(l)}. Si cambia la fecha, deja de funcionar al terminar ese día.`,ne=a`<${E}
    id="user-usuario"
    label="Usuario"
    hint=${V?"Un nombre que diga qué script es, como ci-indexador. No se puede cambiar después.":"Se propone desde el nombre; ajústelo a su usuario de red. No se puede cambiar después."}
    error=${w.usuario}
  >
    <${N} ...${T("usuario")} onInput=${j=>k("usuario",j.trim().toLowerCase())} maxLength=${40} describedBy=${q("usuario",!0)} required />
  <//>`,te=a`<${E} id="user-telefono" label="Teléfono (opcional)" hint="Para entregarle su acceso por un canal privado." error=${w.telefono}>
      <${N} ...${T("telefono")} onInput=${j=>k("telefono",j)} placeholder="099 555 0123" maxLength=${20} describedBy=${q("telefono",!0)} />
    <//>
    <${E} id="user-cargo" label="Cargo (opcional)" error=${w.cargo}>
      <${N} ...${T("cargo")} onInput=${j=>k("cargo",j)} maxLength=${80} describedBy=${q("cargo")} />
    <//>
    <${E} id="user-area" label="Área">
      <${z} id="user-area" value=${g.area} onChange=${j=>k("area",j)} options=${Xo(s,g.area)} />
    <//>
    <${E} id="user-responsable" label="Responde por su acceso" hint="Quien confirma cada cierto tiempo que todavía lo necesita.">
      <${z}
        id="user-responsable"
        value=${g.responsable}
        onChange=${j=>k("responsable",j)}
        options=${fr(i.filter(j=>j.user!==g.usuario),"Nadie todavía")}
        describedBy="user-responsable-hint"
      />
    <//>
    <${E} id="user-vinculo" label="Vínculo">
      <${z} id="user-vinculo" value=${g.vinculo} onChange=${j=>k("vinculo",j)} options=${qa} />
    <//>
    ${g.vinculo!=="interno"?a`<${E} id="user-fin_acceso" label="Trabaja hasta" hint="Ese día su acceso termina, aunque el token dure más." error=${w.fin_acceso}>
            <${N}
              ...${T("fin_acceso")}
              type="date"
              min=${e==="create"?C.today:void 0}
              onInput=${j=>k("fin_acceso",j)}
              describedBy=${q("fin_acceso",!0)}
              required
            />
          <//>`:null}`;return a`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${O} noValidate>
    ${m?a`<${A} ...${m} />`:null}
    <section class="group/form-parte grid gap-3.5 pt-4 border-t border-linea first-of-type:pt-0 first-of-type:border-0" aria-labelledby="user-parte-persona">
      <${P} level=${2} id="user-parte-persona">${V?"La cuenta":"La persona"}<//>
      ${e==="create"&&d?a`<${Ne} id="user-servicio" checked=${V} onChange=${F} label="Es una cuenta de servicio: la usa un script o la integración continua, no una persona" />`:null}
      <div class="grid gap-4 @min-[34rem]:grid-cols-2">
        <${E} id="user-nombre" label="Nombre" error=${w.nombre}>
          <${N} ...${T("nombre")} onInput=${x} maxLength=${120} describedBy=${q("nombre")} required autofocus=${e==="create"} />
        <//>
        ${e==="create"?ne:null}
        <${E} id="user-email" label="Correo" error=${w.email}>
          <${N} ...${T("email")} type="email" onInput=${j=>k("email",j)} maxLength=${200} describedBy=${q("email")} required />
        <//>
        ${V?null:te}
      </div>
    </section>
    <section class="group/form-parte grid gap-3.5 pt-4 border-t border-linea first-of-type:pt-0 first-of-type:border-0" aria-labelledby="user-parte-acceso">
      <div class="group/actions flex flex-wrap items-center gap-2 justify-between group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${P} level=${2} id="user-parte-acceso">Qué puede hacer<//>
        ${e==="create"&&!V&&i.length?a`<div class="grid content-start gap-1 min-w-0">
                <label class="sr-only" for="user-copiar">Copiar el acceso de otra persona</label>
                <${z} id="user-copiar" value="" onChange=${D} options=${fr(i,"Copiar el acceso de…")} />
              </div>`:null}
      </div>
      <fieldset class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0">
        <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">Rol</legend>
        <div class="grid gap-2 @min-[34rem]:grid-cols-2">
          ${R.map((j,Z)=>a`<label key=${j} class="grid content-start gap-x-2.5 p-3 border rounded-lg border-linea transition-colors cursor-pointer [grid-template-columns:auto_1fr] [&_input]:w-3.5 [&_input]:h-3.5 [&_input]:mt-0.5 has-[*:checked]:border-accion has-[*:focus-visible]:outline-2 has-[*:focus-visible]:outline-accion hover:bg-hundido has-[*:checked]:bg-accion-tenue [&_small]:text-nota [&_small]:text-suave has-[*:disabled]:cursor-not-allowed has-[*:disabled]:opacity-60 [&_input]:accent-accion [&_small]:[grid-column-start:2]">
              <input
                type="radio"
                name="user-rol"
                id=${Z?`user-rol-${j}`:"user-rol"}
                checked=${g.rol===j}
                disabled=${p}
                onChange=${()=>k("rol",j)}
                aria-describedby=${w.rol?"user-rol-error":void 0}
              />
              <span>${fo(j)}</span>
              <small>${Oy[j]??""}</small>
            </label>`)}
        </div>
        ${p?a`<p class="wrap-anywhere text-nota text-tenue">No puede quitarse a sí mismo el rol de administrador.</p>`:null}
        ${w.rol?a`<p id="user-rol-error" class="text-nota font-medium text-error animate-cae">${w.rol}</p>`:null}
      </fieldset>
      <fieldset class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0">
        <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">Proyectos</legend>
        <${Ne}
          id="user-proyectos"
          checked=${g.todos}
          onChange=${j=>k("todos",j)}
          label="Todos los proyectos, también los que se creen después"
          describedBy=${q("proyectos")}
        />
        ${g.todos?null:n.length?a`<${Zg}
                  id="user-proyectos-lista"
                  projects=${n}
                  value=${g.proyectos}
                  onChange=${j=>k("proyectos",j)}
                  invalid=${!!w.proyectos}
                  describedBy=${q("proyectos")}
                />`:a`<p class="wrap-anywhere text-nota text-tenue">No hay proyectos registrados en el vault.</p>`}
        ${w.proyectos?a`<p id="user-proyectos-error" class="text-nota font-medium text-error animate-cae">${w.proyectos}</p>`:null}
      </fieldset>
    </section>
    <section class="group/form-parte grid gap-3.5 pt-4 border-t border-linea first-of-type:pt-0 first-of-type:border-0" aria-labelledby="user-parte-entrada">
      <${P} level=${2} id="user-parte-entrada">${e==="create"?"Cómo entra y hasta cuándo":"Hasta cuándo"}<//>
      <div class="grid gap-4 @min-[34rem]:grid-cols-2">
        ${e==="create"&&d&&!V?a`<${E}
                id="user-entrega"
                label="Cómo entra"
                hint="Con el enlace elige su contraseña (sirve una vez, por 24 horas); el token personal es para un Claude Code que no entra con su usuario y contraseña."
                error=${w.entrega}
              >
                <${z}
                  id="user-entrega"
                  value=${g.entrega??"enlace"}
                  onChange=${j=>k("entrega",j)}
                  options=${Kg}
                  invalid=${!!w.entrega}
                  describedBy=${q("entrega",!0)}
                />
              <//>`:null}
        ${e==="create"?a`<${E}
                id="user-dias"
                label="Días de vigencia del token"
                hint=${V?"Elíjalos a mano: un token de un script que no vence es un riesgo.":"El token vence esa cantidad de días después de hoy."}
                error=${w.dias}
              >
                <${N} ...${T("dias")} type="number" onInput=${j=>k("dias",j)} min="1" max=${String(ar)} describedBy=${q("dias",!0)} required />
              <//>`:a`<${E} id="user-vence" label="El token vence" hint=${oe} error=${w.vence}>
                <${N}
                  ...${T("vence")}
                  type="date"
                  onInput=${j=>k("vence",j)}
                  min=${C.today}
                  max=${C.latest}
                  describedBy=${q("vence",!0)}
                  disabled=${S}
                  required
                />
              <//>`}
        ${V||e!=="create"?null:a`<${E} id="user-solicitud" label="Solicitud o motivo (opcional)" hint="Queda para siempre en el registro de auditoría del alta: no escriba datos personales." error=${w.solicitud}>
                <${N} ...${T("solicitud")} onInput=${j=>k("solicitud",j)} placeholder="SOL-1042" maxLength=${200} describedBy=${q("solicitud",!0)} />
              <//>`}
      </div>
    </section>
    <div class="group/actions sticky bottom-0 flex flex-wrap items-center gap-2 -mx-4 -mb-4 px-4 py-3 border-t [border-bottom-right-radius:var(--radius-xl)] [border-bottom-left-radius:var(--radius-xl)] border-linea bg-superficie group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${c}>${e==="create"?"Crear usuario":"Guardar cambios"}<//>
      <${_} variant="secondary" disabled=${c} onClick=${$}>Cancelar<//>
    </div>
  </form>`}function _n(e=!0,{people:o=!1}={}){let r=I(e?"/config":null),t=I(e?"/projects":null),n=I(e&&o?"/users":null);return{roles:r.data?.roles,areas:r.data?.areas,projects:t.data,users:n.data,error:r.error??t.error,retry:()=>{r.reload(),t.reload()}}}var My="Lo que se entrega al usuario nuevo se muestra una sola vez: si sale ahora, se pierde y hay que emitirlo de nuevo. ¿Salir de todos modos?";function jy(e,o){return e instanceof de&&e.code==="NO_PUBLIC_URL"?{...o,error:{...o.error,title:"Falta la dirección del servidor para el enlace"},fields:{entrega:"No se creó el usuario. Fije la dirección en Sistema → Servidor, o elija «Solo un token personal»."}}:e instanceof de&&e.code==="POSSIBLE_DUPLICATE"?{...o,error:{...o.error,title:"El usuario ya existe"},fields:{usuario:"Ya hay un usuario activo con ese nombre: ábralo desde Usuarios para editarlo o renovar su token."}}:o}function eb(){let e=_n(!0,{people:!0}),o=ko(Ee()),[r,t]=v(null),n=he(async l=>{t(await M.post("/users",Xg(l)))},jy),i=oo(n.busy||r!==null,My);if(r)return a`<${X} title="Usuario creado">
      <${Fg} created=${r} onDone=${()=>{i(),De(`/usuarios/${r.usuario.user}`)}} />
    <//>`;let s=a`<${H} label="Preparando el formulario" />`;return e.roles&&e.projects?s=a`<${hn}
      mode="create"
      initial=${{...St(),...o?{entrega:"enlace"}:{}}}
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
      onCancel=${()=>De("/usuarios")}
    />`:e.error&&(s=a`<${A} ...${e.error} onRetry=${e.retry} />`),a`<${X} title="Nuevo usuario">${s}<//>`}var Fy={ninguno:"Sin segundo factor.",pendiente:"Segundo factor sin confirmar: todavía no cuenta.",activo:"Segundo factor activo."},zy={ninguna:"Sin contraseña: no entra hasta recibir una temporal o un enlace para elegirla.",temporal:"Temporal: la cambia la próxima vez que entre.",propia:"Propia."};function ob({status:e,self:o=!1,busy:r=!1,onTemporary:t,onReset:n,onUnlock:i,onRemoveFactor:s}){let l=e.bloqueo;return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="cuenta-titulo">
    <${P} level=${2} id="cuenta-titulo">Contraseña del panel<//>
    <p>${zy[e.contrasena]}</p>
    <p>${Fy[e.segundo_factor]}${e.segundo_factor==="activo"?` ${ea(e.codigos_respaldo??0)}.`:""}${e.segundo_factor!=="activo"&&e.segundo_factor_obligatorio?" Su rol lo exige: lo configura al entrar.":""}</p>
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
  </section>`}function rb({user:e,password:o,self:r=!1,onDone:t}){return a`<div class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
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
  </div>`}function tb({reset:e,name:o,onDone:r}){let t=e.reinicia_segundo_factor?". También le quita el segundo factor: si su rol lo exige, configura uno nuevo al entrar":"",n=`Entrégueselo a ${o} por un canal privado, después de confirmar que es quien lo pide. Sirve una vez, hasta el ${Y(e.vence)}; con él elige su contraseña y sus sesiones abiertas se cierran${t}.`;return a`<div class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
    <${P} level=${2}>Enlace para ${o}<//>
    <div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="alert">
      <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Este enlace se muestra una sola vez</p>
      <p class="mt-0.5 text-nota">${n}</p>
    </div>
    <${ao} id="enlace-restablecer" label=${`Enlace de ${e.usuario}`} value=${e.enlace} autofocus />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} onClick=${r}>Ya lo guardé<//>
    </div>
  </div>`}function ab({user:e,token:o,self:r=!1,sessionFollows:t=!0,onDone:n}){let i=`${r?"Su token":`Token de ${e.user}`} (vence el ${Oe(e.expires)})`;return a`<div class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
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
  </div>`}function nb({user:e,self:o}){let r=null;e.active?e.service?r=a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Es una cuenta de servicio: la usa un script o la integración continua, entra solo con su token y no tiene contraseña ni segundo factor.</p>`:o&&(r=a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Es su propio usuario: no puede revocarlo ni quitarse el rol de administrador. Si renueva el token, el panel sigue con el nuevo.</p>`):r=a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Este usuario está revocado y su token no funciona; su ficha en el vault queda archivada y sigue como autora de lo que escribió. Para darle
      acceso otra vez, <${Q} to="/usuarios/nuevo">créelo de nuevo<//> con el mismo usuario: recibe un token nuevo y la ficha vuelve a estar vigente.
    </p>`;let t=e.datos??{},n=e.service?null:a`<div class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
        <${P} level=${2}>La persona<//>
        <${ge}
          items=${[{label:"Cargo",value:t.cargo||"—"},{label:"Área",value:t.area||"—"},{label:"Teléfono",value:t.telefono||"—"},{label:"Responde por su acceso",value:t.responsable?a`<${Q} to=${`/usuarios/${t.responsable}`}>${t.responsable}<//>`:"—"},{label:"Vínculo",value:gr(qa,t.vinculo||"interno")},...t.fin_acceso?[{label:"Trabaja hasta",value:Oe(`${t.fin_acceso}T12:00:00`)}]:[]]}
        />
      </div>`;return a`<div class="group/grid grid items-start gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(19rem,_100%),_1fr))]">
      <div class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
        <${P} level=${2}>Su acceso<//>
        <${ge}
        items=${[{label:"Usuario",value:a`<code>${e.user}</code>`},{label:"Nombre",value:e.name},{label:"Correo",value:e.email},{label:"Rol",value:rt(e)},{label:"Proyectos",value:Sr(e.projects)},{label:"Creado",value:Y(e.created)},{label:"El token vence",value:a`${Y(e.expires)} <${Yo} user=${e} />`},{label:"Ficha en el vault",value:a`<${Ie} id=${`USR-${e.user}`} />`}]}
      />
      </div>
      ${n}
    </div>
    ${r}`}var Uy="El token nuevo se muestra una sola vez: si sale ahora, se pierde y hay que renovarlo otra vez. ¿Salir de todos modos?",Vy="El enlace se muestra una sola vez: si sale ahora, se pierde y hay que dar otro. ¿Salir de todos modos?",Hy="La contraseña temporal se muestra una sola vez: si sale ahora, se pierde y hay que dar otra. ¿Salir de todos modos?";function ib({params:e}){let o=e.user??"",r=$s.test(o),t=`/users/${o}`,n=Ee(),i=n?.user.user===o,s=ko(n),l=I(r?t:null),[p,d]=v("view"),[c,m]=v(null),[f,u]=v("180"),[$,g]=v(""),[b,w]=v(null),[h,y]=v(null),[C,S]=v(null),[k,F]=v(!1),O=I(r&&s?`${t}/cuenta`:null),q=_n(p==="edit",{people:!0}),T=_e(),V=ae(async Ue=>{let To=await M.post(`${t}/renew`,{dias:Ue});i&&!s&&st({token:To.token,user:To.usuario}),w(To)}),[R,x]=v(!1),D=ae(async()=>{let Ue=await M.del(t);G({kind:"ok",title:`Se revocó a ${Ue.name}`,detail:`El token de ${Ue.user} ya no funciona.`}),x(!0),l.reload()}),oe=ae(async()=>{y(await M.post(`${t}/contrasena`))}),ne=ae(async()=>{S(await M.post(`${t}/restablecer`,{segundo_factor:k}))}),te=ae(async()=>{await M.post(`${t}/desbloquear`),G({kind:"ok",title:`Se desbloqueó a ${o}`,detail:"Puede volver a iniciar sesión."}),O.reload()}),j=ae(async()=>{await M.del(`${t}/segundo-factor`),G({kind:"ok",title:`Se quitó el segundo factor de ${o}`,detail:"Sus sesiones se cerraron; si su rol lo exige, configura uno nuevo al entrar."}),O.reload()}),Z=oo(V.busy||b!==null||h!==null||C!==null,h?Hy:C?Vy:Uy);K(()=>{!R||l.data?.active!==!1||(x(!1),document.getElementById(Ze)?.focus())},[R,l.data]);let ue=he(async Ue=>{if(!l.data)return;let To=Jg(Ue,l.data);if(Object.keys(To).length){let nr=await M.patch(t,To);i&&st({user:nr}),G({kind:"ok",title:"Cambios guardados",detail:`${nr.name} (${nr.user})`}),l.reload()}else G({kind:"ok",title:"No había cambios que guardar"});d("view"),T(Ze)}),Pe=()=>{ue.clear(),d("edit")},B=()=>{ue.clear(),d("view"),T(Ze)},ie=()=>{u("180"),g(""),m("renew")},Ce=async()=>{let Ue=hs(f);if(Ue){g(Ue);return}await V.run(Number(f)),m(null)},ye=async()=>{await D.run(),m(null)},me=async()=>{await j.run(),m(null)},He=()=>{F(!1),m("reset")},$o=async()=>{await ne.run(),m(null)},vo=async()=>{await oe.run(),m(null)};if(!r)return a`<${X} title="Usuario">
      <${Ae} title="No existe ese usuario."><${Q} to="/usuarios">Volver a Usuarios<//><//>
    <//>`;if(b){let Ue=()=>{Z(),w(null),l.reload(),T(Ze)};return a`<${X} title=${i?"Su token nuevo":"Token renovado"}>
      <${ab} user=${b.usuario} token=${b.token} self=${i} sessionFollows=${!s} onDone=${Ue} />
    <//>`}if(C){let Ue=()=>{Z(),S(null),O.reload(),T(Ze)};return a`<${X} title="Enlace para elegir contraseña">
      <${tb} reset=${C} name=${l.data?.name??o} onDone=${Ue} />
    <//>`}if(h){let Ue=()=>{Z(),y(null),O.reload(),T(Ze)};return a`<${X} title="Contraseña temporal">
      <${rb} user=${h.usuario} password=${h.contrasena} self=${i} onDone=${Ue} />
    <//>`}let L=l.data,re=l.loading?a`<${H} label="Cargando el usuario" />`:null;L&&p==="edit"?(re=a`<${H} label="Preparando el formulario" />`,q.roles&&q.projects?re=a`<${hn}
        mode="edit"
        initial=${St(L)}
        roles=${q.roles}
        projects=${q.projects}
        users=${q.users}
        areas=${q.areas}
        expires=${L.expires}
        self=${i}
        busy=${ue.busy}
        error=${ue.failure?.error??null}
        fieldErrors=${ue.failure?.fields}
        onSubmit=${ue.submit}
        onCancel=${B}
      />`:q.error&&(re=a`<${A} ...${q.error} onRetry=${q.retry} />`)):L&&(re=a`<${nb} user=${L} self=${i} />
      ${O.error?a`<${A} ...${O.error} onRetry=${O.reload} />`:null}
      ${L.active&&!L.service&&O.data?a`<${ob}
              status=${O.data}
              self=${i}
              busy=${oe.busy||ne.busy||te.busy||j.busy}
              onTemporary=${()=>m("temporary")}
              onReset=${He}
              onUnlock=${()=>te.run()}
              onRemoveFactor=${()=>m("factor")}
            />`:null}`);let fe=a`<${Q} variant="secondary" to=${ga({usuario:o})}>Ver en la auditoría<//>`,Me=L&&p==="view"?L.active?a`<${_} variant="secondary" onClick=${Pe}>Editar<//>
            <${_} variant="secondary" onClick=${ie}>Renovar token<//>
            ${fe}
            ${i?null:a`<${_} variant="danger" onClick=${()=>m("revoke")}>Revocar<//>`}`:fe:null;return a`<${X}
    title=${L?p==="edit"?`Editar a ${L.name}`:L.name:o}
    mark=${L?a`<${Qo} name=${L.name} user=${L.user} size="lg" />`:void 0}
    actions=${Me}
  >
    ${l.error?a`<${A} ...${l.error} onRetry=${l.reload} />`:null}
    ${re}
    ${L?a`<${Se}
              id="renovar"
              open=${c==="renew"}
              title=${i?"¿Renovar su token?":`¿Renovar el token de ${L.name}?`}
              description=${`Al confirmar, el token actual deja de funcionar y se emite uno nuevo, que se muestra una sola vez.${i&&!s?" El panel sigue con el nuevo.":""}`}
              confirmLabel="Renovar token"
              busy=${V.busy}
              onConfirm=${Ce}
              onCancel=${()=>m(null)}
            >
              <${E} id="renovar-dias" label="Días de vigencia del token nuevo" error=${$}>
                <${N}
                  id="renovar-dias"
                  type="number"
                  value=${f}
                  onInput=${Ue=>{u(Ue),g("")}}
                  min="1"
                  max=${String(ar)}
                  invalid=${!!$}
                  describedBy=${$?"renovar-dias-error":void 0}
                  required
                />
              <//>
            <//>
            <${Se}
              id="revocar"
              open=${c==="revoke"}
              title=${`¿Revocar a ${L.name}?`}
              description=${`El token de ${L.name} deja de funcionar al instante. La ficha USR-${L.user} queda archivada: sigue como autora de lo que escribió.`}
              confirmLabel="Revocar"
              tone="danger"
              busy=${D.busy}
              onConfirm=${ye}
              onCancel=${()=>m(null)}
            />
            <${Se}
              id="contrasena-temporal"
              open=${c==="temporary"}
              title=${i?"¿Darse una contraseña temporal?":`¿Dar una contraseña temporal a ${L.name}?`}
              description=${`La contraseña actual deja de valer, se cierran las sesiones abiertas${i?", también esta,":""} y la cuenta se desbloquea. La temporal se muestra una sola vez y se cambia al entrar.`}
              confirmLabel="Dar contraseña temporal"
              busy=${oe.busy}
              onConfirm=${vo}
              onCancel=${()=>m(null)}
            />
            <${Se}
              id="enlace-contrasena"
              open=${c==="reset"}
              title=${`¿Dar a ${L.name} un enlace para elegir su contraseña?`}
              description="Para quien la olvidó o todavía no tiene: el enlace sirve una vez y por 24 horas, y se muestra una sola vez. Al usarlo, su contraseña cambia y sus sesiones se cierran. Uno nuevo anula los anteriores sin usar."
              confirmLabel="Dar enlace"
              busy=${ne.busy}
              onConfirm=${$o}
              onCancel=${()=>m(null)}
            >
              <${Ne}
                id="enlace-segundo-factor"
                checked=${k}
                onChange=${F}
                label="También quitarle el segundo factor (perdió el teléfono y los códigos de respaldo)"
              />
            <//>
            <${Se}
              id="quitar-segundo-factor"
              open=${c==="factor"}
              title=${`¿Quitar el segundo factor de ${L.name}?`}
              description="Para cuando perdió el teléfono y sus códigos de respaldo: se borran el factor y los códigos, y se cierran sus sesiones. Si su rol lo exige, configura uno nuevo al entrar."
              confirmLabel="Quitar segundo factor"
              tone="danger"
              busy=${j.busy}
              onConfirm=${me}
              onCancel=${()=>m(null)}
            />`:null}
  <//>`}var yn={min:1024,max:65535};function sb(e,o){let r={};e.trim()||(r.nombre="Escriba un nombre que diga de quién es, por ejemplo «Claude Code de dfranco».");let t=Number(o);return(!/^\d+$/.test(o.trim())||t<yn.min||t>yn.max)&&(r.puerto=`Indique el puerto de vuelta que usará Claude Code, de ${yn.min} a ${yn.max}.`),r}function lb(e){return e==="manual"?"registrado a mano":"se registró solo"}function db({clients:e,unavailable:o,registered:r,busy:t,failure:n,onRegister:i,onRemove:s,onDismiss:l}){let[p,d]=v(!1),[c,m]=v(""),[f,u]=v(""),[$,g]=v({}),b={...$,...n?.fields??{}},w=h=>{h.preventDefault();let y=sb(c,f);g(y),!Object.keys(y).length&&(i(c.trim(),Number(f)),d(!1),m(""),u(""))};return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="aplicaciones-titulo">
    <${P} level=${2} id="aplicaciones-titulo">Aplicaciones conectadas<//>
    ${o?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${o}</p>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Los Claude Code que piden tokens con el usuario y la contraseña de cada persona. Quitar uno corta ya todos sus tokens.</p>
            ${n?a`<${A} ...${n.error} />`:null}
            ${r?a`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
                    <p>Se registró «${r.nombre}». Dele este comando a su dueño: lo pega en una terminal de su PC.</p>
                    <${ao} id="cliente-comando" label="Comando para Claude Code" value=${r.comando} autofocus />
                    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} variant="secondary" onClick=${l}>Listo<//></div>
                  </div>`:null}
            ${e?.length?a`<ul class="grid gap-1 p-0 list-none">
                    ${e.map(h=>a`<li key=${h.client_id}>
                        ${h.nombre} · <code class="wrap-anywhere">${h.client_id}</code> · ${lb(h.origen)} el ${Y(h.registrado)} ·
                        ${h.ultimo_uso?`último uso el ${Y(h.ultimo_uso)}`:"sin uso todavía"}
                        <${_} variant="danger" size="sm" busy=${t} onClick=${()=>s(h)}>Quitar<//>
                      </li>`)}
                  </ul>`:e?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Ninguna todavía: Claude Code se registra solo la primera vez que alguien entra con su usuario.</p>`:null}
            ${p?a`<form class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" onSubmit=${w} noValidate>
                    <${E} id="cliente-nombre" label="Nombre" error=${b.nombre??""}>
                      <${N} id="cliente-nombre" value=${c} onInput=${m} maxLength=${100} invalid=${!!b.nombre} required autofocus />
                    <//>
                    <${E} id="cliente-puerto" label="Puerto de vuelta" hint="El que se le pasa a Claude Code con --callback-port." error=${b.puerto??""}>
                      <${N} id="cliente-puerto" type="number" value=${f} onInput=${u} invalid=${!!b.puerto} describedBy="cliente-puerto-hint" required />
                    <//>
                    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
                      <${_} type="submit" busy=${t}>Registrar<//>
                      <${_} variant="secondary" disabled=${t} onClick=${()=>d(!1)}>Cancelar<//>
                    </div>
                  </form>`:a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
                    <${_} variant="secondary" onClick=${()=>d(!0)}>Registrar una a mano<//>
                  </div>`}`}
  </section>`}var pb=[{key:"user",label:"Usuario",sort:e=>e.name,render:e=>a`<${Ke} to=${`/usuarios/${e.user}`} title=${e.name} id=${e.user} mark=${a`<${Qo} name=${e.name} user=${e.user} />`} />`},{key:"area",label:"Área",sort:e=>e.datos?.area??"",render:e=>a`${e.datos?.area||"—"}${e.datos?.cargo?a`<span class="block text-nota text-tenue">${e.datos.cargo}</span>`:null}`},{key:"role",label:"Rol",sort:e=>rt(e),render:e=>rt(e)},{key:"status",label:"Estado",nowrap:!0,render:e=>a`<${Yo} user=${e} />`},{key:"projects",label:"Proyectos",nowrap:!0,render:e=>e.projects.length>2?a`${e.projects.slice(0,2).join(", ")}<span class="block text-nota text-tenue">y ${e.projects.length-2} más</span>`:Sr(e.projects)},{key:"expires",label:"Vence",nowrap:!0,sort:e=>e.expires,render:e=>Oe(e.expires)}];function Gy(e){return[{key:"kit",label:"Kit",nowrap:!0,render:o=>Gd(o.kitUsage,e)},{key:"actividad",label:"Última actividad",nowrap:!0,sort:o=>o.kitUsage?.ultima_actividad??"",render:o=>o.kitUsage?.ultima_actividad?Oe(o.kitUsage.ultima_actividad):"—"},{key:"entradas",label:"Entradas, 30 días",numeric:!0,sort:o=>o.kitUsage?.entradas_30d??0,render:o=>String(o.kitUsage?.entradas_30d??0)}]}function cb({users:e,kitVersion:o}){let r=o?[...pb,...Gy(o)]:pb;return a`<${ce} caption="Usuarios" columns=${r} rows=${e} rowKey=${t=>t.user} pageSize=${25} start=${{key:"user"}} empty="Ningún usuario coincide con esos filtros." />`}var Ky="Claude Code entra con el usuario y la contraseña de cada persona solo con las cuentas en la base de datos y la dirección del servidor fijada en Sistema → Servidor; hasta entonces, cada uno entra con su token personal.";function ub({params:e={}}){let o=I("/users"),r=I("/config"),t=Ee(),n=Ho(t?.user),i=I(n?"/kit":null),[s,l]=v(!1),[p,d]=v(e.sin_actividad==="si"),[c,m]=v(!1),[f,u]=Co("usuarios",{text:"",role:"",area:""}),$=Vd(o.data??[],i.data),g=$.filter(T=>!T.active).length,b=Vg(Hd(s?$:$.filter(T=>T.active),{idle:p,outdated:c}),f),w=i.data?.dias_sin_actividad??14,h=ko(t),y=I(h&&n?"/oauth/clients":null),[C,S]=v(null),[k,F]=v(null),O=he(async(T,V)=>{S(await M.post("/oauth/clients",{nombre:T,puerto:V})),y.reload()}),q=ae(async()=>{k&&(await M.del(`/oauth/clients/${encodeURIComponent(k.client_id)}`),G({kind:"ok",title:`Se quitó «${k.nombre}»`,detail:"Sus tokens ya no sirven: quien la usaba vuelve a entrar desde Claude Code."}),F(null),y.reload())});return a`<${X}
    help=${Fe("/usuarios")} title="Usuarios" actions=${a`<${Q} to="/usuarios/nuevo" variant="primary">Nuevo usuario<//>`}>
    ${o.error?a`<${A} ...${o.error} onRetry=${o.reload} />`:null}
    ${i.error?a`<${A} ...${i.error} onRetry=${i.reload} />`:null}
    ${o.data?a`<div class="group/listing p-0 border rounded-xl border-linea/70 bg-superficie shadow-suave [&_[role=tabpanel]]:gap-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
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
                  value=${f.text}
                  onInput=${T=>u({...f,text:T.currentTarget.value})}
                />
              </div>
              <label class="sr-only" for="usuarios-rol">Rol</label>
              <${z}
                id="usuarios-rol"
                value=${f.role}
                onChange=${T=>u({...f,role:T})}
                options=${[{value:"",label:"Todos los roles"},...Object.keys(Gt).map(T=>({value:T,label:fo(T)}))]}
              />
              <label class="sr-only" for="usuarios-area">Área</label>
              <${z}
                id="usuarios-area"
                value=${f.area??""}
                onChange=${T=>u({...f,area:T})}
                options=${[{value:"",label:"Todas las áreas"},...Xo(r.data?.areas).slice(1)]}
              />
              ${g?a`<${Ne} id="ver-revocados" checked=${s} onChange=${l} label=${`Mostrar los revocados (${g})`} />`:null}
              <${Ne} id="sin-actividad" checked=${p} onChange=${d} label=${`Sin actividad en ${w} días`} />
              <${Ne} id="kit-desactualizado" checked=${c} onChange=${m} label="Kit desactualizado" />
            </div>
            <${cb} users=${b} kitVersion=${i.data?.version} />
            <p class="px-4 py-2 border-t border-linea text-nota text-suave" aria-live="polite">${b.length} de ${W($.length,"usuario","usuarios")}</p>
          </div>`:o.loading?a`<${H} label="Cargando los usuarios" />`:null}
    ${y.error?a`<${A} ...${y.error} onRetry=${y.reload} />`:null}
    <${db}
      clients=${y.data??null}
      unavailable=${h?void 0:Ky}
      registered=${C}
      busy=${O.busy||q.busy}
      failure=${O.failure}
      onRegister=${(T,V)=>O.submit(T,V)}
      onRemove=${F}
      onDismiss=${()=>S(null)}
    />
    <${Se}
      id="quitar-cliente"
      open=${k!==null}
      title=${k?`¿Quitar «${k.nombre}»?`:""}
      description="Todos los tokens que obtuvo dejan de servir ahora mismo. Si Claude Code se registra solo, vuelve a aparecer la próxima vez que alguien entre con él."
      confirmLabel="Quitar"
      tone="danger"
      busy=${q.busy}
      onConfirm=${()=>q.run()}
      onCancel=${()=>F(null)}
    />
  <//>`}function Qy(e,o,r){let t=`${W(e.total,"entrada","entradas")}; muestra de ${e.muestra.length}, abiertas ${o}.`;return r?t:`${t} Abra cada una antes de aceptar el grupo.`}function mb({groups:e,seen:o,opening:r,preview:t=null,accepting:n,onOpen:i,onAccept:s}){return e.length?a`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    ${e.map((l,p)=>{let d=Mm(l,o),c=l.muestra.filter(f=>o.includes(f.id)).length,m=`catalogo-grupo-${p}`;return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" key=${l.grupo} aria-labelledby=${m}>
        <${P} level=${3} id=${m}>${cn(l)} · ${l.autor||"sin autor"} · ${qe(l.dia)}<//>
        <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
          ${Qy(l,c,d)}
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
  </div>`:a`<${Ae} title="No hay catálogo esperando aceptación." />`}var Wy=[{key:"entrada",label:"Entrada",render:e=>a`<${Ke} mark=${a`<${Eo} type=${e.tipo} />`} to=${`/entradas/${e.id}`} title=${e.titulo} id=${e.id} />`},{key:"tipo",label:"Tipo",nowrap:!0,render:e=>Ge(e.tipo)},{key:"proyecto",label:"Proyecto",nowrap:!0,render:e=>e.proyecto??"—"},{key:"verificado_por",label:"La verificó",nowrap:!0,render:e=>e.verificado_por??"—"},{key:"fecha_verificacion",label:"Verificada el",nowrap:!0,render:e=>qe(e.fecha_verificacion)},{key:"revisar_en",label:"Se revisa desde",nowrap:!0,render:e=>qe(e.revisar_en)}];function fb({rows:e}){return a`<${ce}
    caption="Conocimiento para revisar de nuevo"
    columns=${Wy}
    rows=${e}
    rowKey=${o=>o.id}
    empty="No hay conocimiento verificado que deba revisarse de nuevo."
  />`}function Yy(e){if(!e?.length)return null;let o=e.map(r=>`${r.por} (${r.resultado}): ${r.nota??""}`).join(`
`);return a`<${J} tone="warn" dot=${!0}><span title=${o}>Reportada</span><//>`}function Xy(e){return e?a`<${J} tone="info" dot=${!0}><${Q} to=${`/propuestas/${e}`}>Propuesta pendiente<//><//>`:null}var Jy=[{key:"entrada",label:"Entrada",render:e=>a`<${Ke} mark=${a`<${Eo} type=${e.tipo} />`} to=${`/entradas/${e.id}`} title=${e.titulo} id=${e.id} /> ${Yy(e.reportada)} ${Gi(e.evidencia)}
        ${Xy(e.propuesta_pendiente)}`},{key:"tipo",label:"Tipo",nowrap:!0,render:e=>Ge(e.tipo)},{key:"proyecto",label:"Proyecto",nowrap:!0,render:e=>e.proyecto??"—"},{key:"modulo",label:"Módulo",nowrap:!0,render:e=>e.modulo??"—"},{key:"autor",label:"Autor",nowrap:!0,render:e=>e.autor||"—"},{key:"estado",label:"Estado",nowrap:!0,render:e=>a`<${xo} value=${e.estado} />`},{key:"espera",label:"En espera",nowrap:!0,render:e=>a`<span title=${`Desde el ${qe(e.espera_desde??e.creado)}`}>${W(e.dias_en_espera,"día","días")}</span>`}];function gb({rows:e}){return a`<${ce}
    caption="Conocimiento por verificar"
    columns=${Jy}
    rows=${e}
    rowKey=${o=>o.id}
    empty="No hay conocimiento esperando verificación con esos filtros."
  />`}var $b=[...Or.estado_cambio,...Or.estado_decision],_s={tab:"conocimiento",filters:pn,offset:0,catalogProject:""},Zy=[["estado",e=>$b.includes(e)],["evidencia",e=>Wi.some(o=>o.value===e)],["espera",e=>Qi.some(o=>String(o)===e)],["espera_desde",e=>Yi.some(o=>o.value===e&&e!=="")]];function ex(e,o={}){let r=Zy.filter(([t,n])=>typeof o[t]=="string"&&n(o[t]));return r.length?{..._s,filters:{...pn,...Object.fromEntries(r.map(([t])=>[t,o[t]]))}}:{..._s,...e,filters:{...pn,...e.filters}}}function bb(e){return e==="catalogo"||e==="revision"?e:"conocimiento"}function vb({params:e={}}){let[o,r]=Co("verificacion",_s,x=>ex(x,e)),{filters:t}=o,n=I("/projects"),i=I(o.tab==="conocimiento"?qm(t,o.offset):null),s=I(o.tab==="catalogo"?Nm(o.catalogProject):null),l=o.reviewProject??"",p=o.reviewOffset??0,d=I(o.tab==="revision"?Vm(l,p):null);Do(i.data?.total,o.offset,_t,x=>r({...o,offset:x})),Do(d.data?.total,p,yt,x=>r({...o,reviewOffset:x}));let[c,m]=v([]),[f,u]=v(null),[$,g]=v(void 0),[b,w]=v(void 0),h=x=>r({...o,filters:x,offset:0}),y=x=>D=>h({...t,[x]:D}),C=ae(async x=>{g(x);try{let D=await M.get(`/entries/${x}`);u({id:D.id,titulo:D.titulo,tipo:D.tipo,cuerpo:D.body??""}),m(oe=>oe.includes(x)?oe:[...oe,x])}finally{g(void 0)}}),S=ae(async x=>{w(x.grupo);try{let D=await M.post("/verification/groups/accept",jm(x,c)),oe=D.omitidas.length?`; ${W(D.omitidas.length,"quedó afuera","quedaron afuera")}: ${D.omitidas.map(ne=>`${ne.id} (${ne.motivo})`).join(", ")}`:"";G({kind:"ok",title:`Grupo aceptado: ${cn(x)}`,detail:`${W(D.verificadas,"entrada verificada","entradas verificadas")}${oe}`})}catch(D){throw D instanceof de&&D.code==="VERSION_CONFLICT"&&s.reload(),D}finally{w(void 0)}u(null),s.reload()}),k=i.data?.por_clase??s.data?.por_clase??d.data?.por_clase,F=I("/indicators"),O=[{key:"conocimiento",label:"Conocimiento",...k?{count:k.conocimiento}:{}},{key:"catalogo",label:"Catálogo",...k?{count:k.catalogo}:{}},{key:"revision",label:"Para revisar de nuevo",...k?.revision!==void 0?{count:k.revision}:{}}],q=a`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <div class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="group" aria-label="Filtrar el conocimiento">
      <${E} id="verificacion-proyecto" label="Proyecto">
        <${z} id="verificacion-proyecto" value=${t.proyecto} onChange=${y("proyecto")} options=${go(n.data,"Todos")} />
      <//>
      <${E} id="verificacion-tipo" label="Tipo">
        <${z} id="verificacion-tipo" value=${t.tipo} onChange=${y("tipo")} options=${Fa(Ki,"Todos")} />
      <//>
      <${E} id="verificacion-estado" label="Estado">
        <${z}
          id="verificacion-estado"
          value=${t.estado}
          onChange=${y("estado")}
          options=${[{value:"",label:"Todos"},...$b.map(x=>({value:x,label:x}))]}
        />
      <//>
      <details class="[grid-column:1_/_-1] [&>div]:grid [&>div]:items-start [&>div]:gap-3 [&>summary]:w-fit [&>div]:mt-3 [&>summary]:text-nota [&>summary]:font-medium [&>summary]:text-accion [&>div]:animate-cae [&>div]:[grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))]" open=${!!(t.modulo||t.autor||t.espera||t.evidencia||t.espera_desde)}>
        <summary>Más filtros: módulo, autor, espera y evidencia</summary>
        <div>
          <${E} id="verificacion-modulo" label="Módulo" hint="Su ID, como MOD-ERP-CXC.">
            <${N} id="verificacion-modulo" value=${t.modulo} onInput=${y("modulo")} />
          <//>
          <${E} id="verificacion-autor" label="Autor">
            <${N} id="verificacion-autor" value=${t.autor} onInput=${y("autor")} />
          <//>
          <${E} id="verificacion-espera" label="En espera">
            <${z}
              id="verificacion-espera"
              value=${t.espera}
              onChange=${y("espera")}
              options=${[{value:"",label:"Cualquiera"},...Qi.map(x=>({value:String(x),label:`Más de ${x} días`}))]}
            />
          <//>
          <${E} id="verificacion-espera-desde" label="Contar la espera desde">
            <${z} id="verificacion-espera-desde" value=${t.espera_desde} onChange=${y("espera_desde")} options=${Yi} />
          <//>
          <${E} id="verificacion-evidencia" label="Evidencia">
            <${z}
              id="verificacion-evidencia"
              value=${t.evidencia}
              onChange=${y("evidencia")}
              options=${[{value:"",label:"Cualquiera"},...Wi]}
            />
          <//>
        </div>
      </details>
    </div>
    ${i.error?a`<${A} ...${i.error} onRetry=${i.reload} />`:null}
    ${i.data?a`<p id="verificacion-total" class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite" tabindex="-1">
              ${W(i.data.total,"entrada espera","entradas esperan")} verificación, de la más antigua a la más nueva.
            </p>
            <${gb} rows=${i.data.results} />
            ${i.data.total>_t?a`<${po}
                    offset=${o.offset}
                    limit=${_t}
                    total=${i.data.total}
                    busy=${i.loading}
                    onChange=${x=>r({...o,offset:x})}
                  />`:null}`:i.loading?a`<${H} label="Cargando la cola" />`:null}
  </div>`,T=a`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <div class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="group" aria-label="Filtrar el catálogo">
      <${E} id="catalogo-proyecto" label="Proyecto">
        <${z}
          id="catalogo-proyecto"
          value=${o.catalogProject}
          onChange=${x=>r({...o,catalogProject:x})}
          options=${go(n.data,"Todos")}
        />
      <//>
    </div>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      El catálogo describe lo que existe y suele cargarse en tandas: se acepta por grupo, después de abrir la muestra que eligió el servidor.
    </p>
    ${s.error?a`<${A} ...${s.error} onRetry=${s.reload} />`:null}
    ${s.data?a`<${mb}
            groups=${s.data.grupos}
            seen=${c}
            opening=${$}
            preview=${f}
            accepting=${b}
            onOpen=${C.run}
            onAccept=${S.run}
          />`:s.loading?a`<${H} label="Cargando el catálogo" />`:null}
  </div>`,V=a`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <div class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="group" aria-label="Filtrar lo que hay que revisar de nuevo">
      <${E} id="revision-proyecto" label="Proyecto">
        <${z}
          id="revision-proyecto"
          value=${l}
          onChange=${x=>r({...o,reviewProject:x,reviewOffset:0})}
          options=${go(n.data,"Todos")}
        />
      <//>
    </div>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      El conocimiento, las decisiones y la arquitectura verificados se revisan de nuevo a los 180 días: si siguen vigentes, se verifican otra vez con lo
      que se comprobó; si no, se devuelven o se propone retirarlos.
    </p>
    ${d.error?a`<${A} ...${d.error} onRetry=${d.reload} />`:null}
    ${d.data?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${W(d.data.total,"entrada","entradas")} para revisar de nuevo, de la que venció primero a la última.</p>
            <${fb} rows=${d.data.results} />
            ${d.data.total>yt?a`<${po}
                    offset=${p}
                    limit=${yt}
                    total=${d.data.total}
                    busy=${d.loading}
                    onChange=${x=>r({...o,reviewOffset:x})}
                  />`:null}`:d.loading?a`<${H} label="Cargando lo que hay que revisar de nuevo" />`:null}
  </div>`,R={conocimiento:q,catalogo:T,revision:V};return a`<${X}
    help=${Fe("/verificacion")}
    title="Verificación"
    description="El conocimiento se abre y se verifica de a una entrada; el catálogo se acepta por grupo, después de abrir una muestra; lo verificado se revisa de nuevo a los 180 días."
  >
    ${n.error?a`<${A} ...${n.error} onRetry=${n.reload} />`:null}
    ${k&&F.data?a`<p class="px-3 py-2 rounded-lg font-medium">${Gm(k.conocimiento,F.data.semanas)}</p>`:null}
    <${bo}
      id="verificacion"
      label="Clases de la cola"
      tabs=${O}
      current=${o.tab}
      onChange=${x=>r({...o,tab:bb(x)})}
      >${R[bb(o.tab)]}<//
    >
  <//>`}var ox={devuelta:{tone:"danger",label:"Devuelta"},verificada:{tone:"ok",label:"Verificada"},reportada:{tone:"warn",label:"Reportada"},propuesta_aprobada:{tone:"ok",label:"Propuesta aprobada"},propuesta_rechazada:{tone:"danger",label:"Propuesta rechazada"},propuesta_nueva:{tone:"warn",label:"Para revisar"},por_verificar:{tone:"warn",label:"Para verificar"},pregunta:{tone:"neutral",label:"Pregunta"}};function hb({notices:e,links:o,unread:r}){return e.length?a`<ul class="grid gap-1 p-0 list-none">
    ${e.map(t=>{let n=ox[t.tipo]??{tone:"neutral",label:t.tipo},i=t.propuesta&&o?`/propuestas/${t.propuesta}`:t.entrada&&o?`/entradas/${t.entrada}`:void 0;return a`<li key=${t.id}>
        <${J} tone=${n.tone} dot=${!0}>${n.label}<//>${r.has(t.id)?a` <${J} tone="warn">Nuevo<//>`:null} ${t.texto}
        <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
          ${Y(t.en)}${i?a` · <${Q} to=${i}>Abrir<//>`:null}
        </p>
      </li>`})}
  </ul>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">No tiene avisos. Aquí aparece lo que le toca: una entrada suya devuelta, una propuesta que espera su revisión, una pregunta.</p>`}function _b(){let e=Ee(),o=I("/me/avisos"),[r,t]=v(new Set),n=o.data;return K(()=>{let i=(n?.avisos??[]).filter(s=>!s.leido_en).map(s=>s.id);i.length&&(t(s=>new Set([...s,...i])),M.post("/me/avisos/leidos",{ids:i}).catch(()=>{}))},[n]),a`<${X} title="Avisos" description="Lo que pasó y le toca: sus entradas, sus propuestas, lo que espera su revisión y las preguntas sobre lo que escribió.">
    ${o.error?a`<${A} ...${o.error} onRetry=${o.reload} />`:null}
    ${n?a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            <${hb} notices=${n.avisos} links=${ve(e?.user.role??"","revisor")} unread=${r} />
          </section>`:o.loading?a`<${H} label="Cargando los avisos" />`:null}
  <//>`}var ys=[{pattern:"/",label:"Inicio",icon:"inicio",page:Rc,role:"admin"},{pattern:"/proyectos",label:"Proyectos",group:"Gestión",icon:"proyectos",page:ng,role:"admin"},{pattern:"/proyectos/nuevo",crumb:"Nuevo proyecto",page:$f,role:"admin"},{pattern:"/proyectos/:codigo",crumb:":codigo",page:tg,role:"revisor"},{pattern:"/proyectos/:codigo/modulos/nuevo",crumb:"Nuevo módulo",page:gf,role:"admin"},{pattern:"/documentos",label:"Documentos",group:"Gestión",icon:"documentos",page:cu,role:"admin"},{pattern:"/documentos/nuevo",crumb:"Registrar documento",page:iu,role:"admin"},{pattern:"/documentos/:id",crumb:":id",page:su,role:"revisor"},{pattern:"/entradas",label:"Entradas",group:"Gestión",icon:"entradas",page:Cu,role:"revisor"},{pattern:"/entradas/nueva",crumb:"Nueva entrada",page:sm,role:"revisor"},{pattern:"/entradas/eliminadas",crumb:"Eliminadas",page:Ru,role:"revisor"},{pattern:"/entradas/:id",crumb:":id",page:Xm,role:"revisor"},{pattern:"/propuestas",label:"Propuestas",group:"Revisión",icon:"propuestas",page:cg,role:"revisor"},{pattern:"/propuestas/:id",crumb:":id",page:dg,role:"revisor"},{pattern:"/verificacion",label:"Verificación",group:"Revisión",icon:"verificacion",page:vb,role:"revisor"},{pattern:"/usuarios",label:"Usuarios",group:"Sistema",icon:"usuarios",page:ub,role:"admin"},{pattern:"/usuarios/nuevo",crumb:"Nuevo usuario",page:eb,role:"admin"},{pattern:"/usuarios/:user",crumb:":user",page:ib,role:"admin"},{pattern:"/auditoria",label:"Auditoría",group:"Sistema",icon:"auditoria",page:Tp,role:"admin",server:!0},{pattern:"/salud",label:"Salud",group:"Sistema",icon:"salud",page:cf,role:"admin",server:!0},{pattern:"/grafos",label:"Grafos",group:"Sistema",icon:"grafos",page:lf,role:"revisor"},{pattern:"/indicadores",label:"Indicadores",group:"Sistema",icon:"indicadores",page:uf,role:"revisor"},{pattern:"/indicadores/informe",crumb:"Informe del mes",page:mf,role:"admin"},{pattern:"/servidor",label:"Servidor",group:"Sistema",icon:"servidor",page:jg,role:"admin",server:!0},{pattern:"/cuenta",crumb:"Mi cuenta",page:up,role:"lector"},{pattern:"/avisos",crumb:"Avisos",page:_b,role:"lector"}];function yb(e,o,r){return ve(o,e.role)&&(r||!e.server)}function rx(e,o=!0){return ys.flatMap(r=>r.label&&yb(r,e,o)?[{path:r.pattern,label:r.label,group:r.group,icon:r.icon}]:[])}function xb(e,o=!0){let r=[];for(let t of rx(e,o)){let n=r.at(-1);n&&n.group===t.group?n.items.push(t):r.push({group:t.group,items:[t]})}return r}var tx={"/entradas/nueva":"Nueva entrada","/documentos/nuevo":"Registrar documento","/proyectos/nuevo":"Nuevo proyecto","/usuarios/nuevo":"Nuevo usuario"};function wb(e,o=!0){return Object.entries(tx).flatMap(([r,t])=>Ur(r,e,o)?[{path:r,label:t}]:[])}function kb(e,o,r=!0){let t=e.split("?")[0]??e;if(t==="/"||!Ur(t,o,r))return[];let n=t.split("/").filter(Boolean),i=Ur("/",o)?[{label:"Inicio",to:"/"}]:[];n.forEach((l,p)=>{let d=`/${n.slice(0,p+1).join("/")}`,c=ys.find(u=>Wt(u.pattern,d)),m=c?.label??c?.crumb;if(!c||!m)return;p===0&&c.group&&i.push({label:c.group});let f=m.startsWith(":")?Wt(c.pattern,d)?.[m.slice(1)]??m:m;i.push({label:f,to:d})});let s=i.at(-1);return s?[...i.slice(0,-1),{label:s.label}]:i}function ur(e){return ve(e,"admin")?"/":ve(e,"revisor")?"/propuestas":"/cuenta"}function Eb(e,o){if(!(!o||o.user!==void 0&&o.user!==e.user))return Ur(o.returnTo,e.role)?o.returnTo:void 0}function Ur(e,o,r=!0){for(let t of ys){let n=Wt(t.pattern,e);if(n)return yb(t,o,r)?{page:t.page,params:{..._l(e),...n}}:void 0}}function Sb(){let e=Ee();return a`<${X} title="Página no encontrada">
    <${Ae} title="Esta dirección no corresponde a ninguna sección del panel.">
      <${Q} to=${ur(e?.user.role??"")}>Volver al inicio<//>
    <//>
  <//>`}var ax=6e4;function nx(e){return e instanceof de&&(e.status===401||e.status===403)}function ix(e){let o=Eb(e,xe.get().signIn);return xe.set({signIn:null}),o||la(),o??ur(e.role)}function sx(){let e=yl(),o=Ee(),r=qd(),[t,n]=v(()=>!o&&gi()!==""),[i,s]=v(null),l=()=>{s(null),da(gi()).then(()=>n(!1),x=>{if(!nx(x)){s(Re(x));return}x.status===401?Xt():pa(),n(!1)})},p=()=>{pa(),n(!1)};K(()=>{t&&l()},[]),K(()=>{Rl(o?Ll:void 0)},[o]),K(()=>{t||(!o&&e!=="/login"?De("/login",{replace:!0}):(o?.mustChange||o?.mustEnroll)&&e!=="/cuenta"?De("/cuenta",{replace:!0}):o&&e==="/login"&&De(ix(o.user),{replace:!0}))},[t,o,e]);let d=!!(o&&!o.mustChange&&!o.mustEnroll&&ve(o.user.role,"admin")),c=I(d?"/status":null),m=!!(o&&!o.mustChange&&!o.mustEnroll&&!d&&ve(o.user.role,"revisor")),f=I(m?"/verification/queue?clase=conocimiento&limit=1":null),u=I(m?"/proposals?estado=pendiente&limit=200":null),$=!!(o&&!o.mustChange&&!o.mustEnroll),g=I($?"/me/avisos?no_leidos=true":null),b=()=>{$&&g.reload(),d&&c.reload(),m&&(f.reload(),u.reload())};K(()=>{if(!$)return;let x=()=>{document.visibilityState==="visible"&&b()},D=setInterval(x,ax);return document.addEventListener("visibilitychange",x),()=>{clearInterval(D),document.removeEventListener("visibilitychange",x)}},[$,d,m,g.reload,c.reload,f.reload,u.reload]);let w=Te(e);K(()=>{w.current!==e&&(w.current=e,b(),Jt(document,Ze))},[e]);let[h,y]=v(()=>ri(dr()));K(()=>Bl(),[]);let C=x=>{ti(x,{storage:dr(),root:document.documentElement,systemDark:Il()}),y(x)},S=Te(null),k=async x=>{let D=o?.user.role??"",oe=()=>(S.current??=M.get("/users").catch(()=>(S.current=null,[])),S.current),[ne,te]=await Promise.all([M.get(dd(x)),cd(D)?oe():Promise.resolve([])]);return pd(ne.results,te,x)},F=a`<${gl} toasts=${r} onDismiss=${bi} />`;if(t&&i)return a`<main class="grid min-h-dvh [background:radial-gradient(36rem_28rem_at_46%_6%,_var(--brillo),_transparent_72%),_linear-gradient(165deg,_var(--menu-2),_var(--menu-1)_75%)] supports-[color:color-mix(in_lab,_red,_red)]:[background:radial-gradient(36rem_28rem_at_46%_6%,_color-mix(in_oklab,_var(--brillo)_30%,_transparent),_transparent_72%),_linear-gradient(165deg,_var(--menu-2),_var(--menu-1)_75%)] max-md:[grid-template-rows:auto_1fr] md:[grid-template-columns:minmax(0,_1.05fr)_minmax(0,_1fr)]">
      <div class="group/login-card grid gap-3.5 w-full max-w-78 p-0 rounded-xl border-linea/70 border-0 bg-transparent shadow-none group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
        <${A} ...${i} onRetry=${l} />
        <${_} variant="secondary" onClick=${p}>Ingresar con otro token<//>
      </div>
    </main>`;if(t)return a`<main class="group/center grid place-items-center min-h-dvh"><${H} label="Verificando la sesión" /></main>`;if(!o)return a`<${Md} />${F}`;let O=o.user.role,q=Ho(o.user),T=Ur(e,O,q),V=T?.page??Sb,R=()=>{Qt()&&pa()};return a`<${Sd}
      groups=${xb(O,q)}
      creates=${wb(O,q)}
      crumbs=${kb(e,O,q)}
      counts=${d?ui(c.data):m?$d(f.data,u.data,o.user.user):{}}
      current=${e}
      userName=${o.user.name}
      userId=${o.user.user}
      roleName=${fo(O)}
      notice=${kl(o,Date.now())}
      search=${{find:k,onGo:De,allPath:bd}}
      theme=${h}
      onTheme=${C}
      onSignOut=${R}
      onAccount=${()=>De("/cuenta")}
      unread=${e==="/avisos"?0:g.data?.no_leidos??0}
    >
      <${V} key=${e} params=${T?.params??{}} />
    <//>
    <${Pl} />
    ${F}`}var Cb=document.getElementById("app");Cb&&(Tl(document),zt(a`<${sx} />`,Cb));
