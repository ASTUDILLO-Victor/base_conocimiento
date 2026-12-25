var Me,fl,Cb,Ho,Kn,Mt,gl,Ot,$l,Wn,Qn,Ab,Zr=Symbol.for("pv"),jt={},Ft=[],Rb=/^m(i|n|o|s|text|space)$/,Yn=Array.isArray,zt=Ft.slice,Go=Object.assign;function sr(e){e&&e.parentNode&&e.remove()}function Xn(e,o,r){var t,n,i,s={},l=arguments.length;for(i in o)i=="key"?t=o[i]:i=="ref"&&typeof e!="function"?n=o[i]:s[i]=o[i];return l>2&&(s.children=l>3?zt.call(arguments,2):r),Sr(e,s,t,n,null)}function Jn(e,o,r){var t,n,i,s=Go({},e.props),l=arguments.length;for(i in o)i=="key"?t=o[i]:i=="ref"&&typeof e.type!="function"?n=o[i]:s[i]=o[i];return l>2&&(s.children=l>3?zt.call(arguments,2):r),Sr(e.type,s,t!==void 0?t:e.key,n!==void 0?n:e.ref,null)}function Sr(e,o,r,t,n){var i={type:e,props:o,key:r,ref:t,__k:null,__:null,__b:0,__e:null,__c:null,constructor:Zr,__v:n||++fl,__i:-1,__u:0};return!n&&Me.vnode&&Me.vnode(i),i}function Ut(e){return e.children}function Jr(e,o){this.props=e,this.context=o,this.__g=0}function lr(e,o){if(o!=null){for(var r;o<e.__k.length;o++)if((r=e.__k[o])&&r.__e)return r.__e;if(typeof e.type!="function"||e.props.__P)return null}return e.__&&lr(e.__,e.__i+1)}function ul(e){(8&e.__g||(e.__g|=8,Ho.push(e),Mt++))&&Kn==Me.debounceRendering||((Kn=Me.debounceRendering)||queueMicrotask)(bl)}function bl(){try{for(var e,o,r,t,n,i,s,l=1;Ho.length;)if(Me.__k&&Me.__k(),Ho.length>l&&Ho.sort(gl),e=Ho.shift(),l=Ho.length,e&&8&e.__g&&(n=e.__P)&&(t=(o=e.__v).__e,i=[],s=[],(r=Go({constructor:Zr},o)).__v=o.__v+1,Me.vnode&&Me.vnode(r),Zn(n,r,o,e.__n,n.namespaceURI,32&o.__u?[t]:null,i,t||lr(o),32&o.__u,s),r.__v=o.__v,r.__.__k[r.__i]=r,yl(i,r,s),o.__=o.__e=null,r.__e!=t))for(;(r=r.__)&&r.__c&&!r.props.__P;)r.__e=null,r.__k.some(function(c){return c&&(r.__e=c.__e)})}finally{(Mt=Ho.length)&&(Kn||queueMicrotask)(bl)}}function vl(e,o,r,t,n,i,s,l,c,p,d){var m,g,u,f,h,$,w,v=t.__k||Ft;for(Yn(o)||(o=[o]),c=Tb(r,o,v,c,$=o.length),m=0;m<$;m++)(u=r.__k[m])!=null&&(g=~u.__i&&v[u.__i]||jt,u.__i=m,w=Zn(e,u,g,n,i,s,l,c,p,d),f=u.__e,(g.ref!=u.ref||8&g.__u)&&(g.ref&&ei(g.ref,null,u,g),u.ref&&d.push(u.ref,u.__c||f,u)),h=h||f,!(4&u.__u)||u.__v&&c&&c==g.__e&&typeof u.type=="function"?typeof u.type=="function"&&w!==void 0?c=w:f&&(c=f.nextSibling):c=hl(u,c,e,!g.__v),g.__&&(g.__=g.__e=null),u.__u&=-21);return r.__e=h,c}function Tb(e,o,r,t,n){var i,s,l,c,p,d,m,g,u,f=r.length,h=f,$=0,w=0,v=e.__k=Array(n);for(i=0;i<n;i++)(s=o[i])!=null&&typeof s!="boolean"&&typeof s!="function"?(typeof s!="object"||s.constructor===String?s=v[i]=Sr(null,s):Yn(s)?s=v[i]=Sr(Ut,{children:s}):s.constructor===Zr&&s.__b?s=v[i]=Sr(s.type,s.props,s.key,s.ref,s.__v):v[i]=s,c=i+$,s.__=e,s.__b=e.__b+1,l=null,~(p=s.__i=Lb(s,r,c,h))&&(h--,(l=r[p])&&(l.__u|=2)),l&&l.__v?(s.__u|=16,p==c-1?$--:p==c+1?$++:p!=c&&(p>c?$--:$++,w=1)):(~p||(n>f?$--:n<f&&$++),typeof s.type!="function"&&(s.__u|=4))):v[i]=null;if(w){for(d=[],m=[],i=0;i<n;i++)if((s=v[i])&&16&s.__u){for($=0,g=d.length;$<g;)d[u=$+g>>1]<s.__i?$=u+1:g=u;d[$]=s.__i,m[i]=$+1}for($=d.length;i--;)m[i]&&(m[i]==$?$--:v[i].__u|=4)}if(h)for(i=0;i<f;i++)!(l=r[i])||2&l.__u||(l.__e==t&&(t=lr(l)),oi(l,l));return t}function hl(e,o,r,t){var n,i,s,l,c;if(typeof e.type=="function"){if(e.props.__P)return o;if(n=e.__k)for(i=0;i<n.length;i++)(s=n[i])&&(s.__=e,o=hl(s,o,r,!1));return o}for(o&&!o.parentNode&&(o=lr(e))&&!o.parentNode&&(o=null),l=e.__e,c=o;c&&c.nodeType==8;)c=c.nextSibling;for(l!=c&&(!t&&r.moveBefore&&l.parentNode?r.moveBefore(l,o):r.insertBefore(l,o||null)),o=l;(o=o&&o.nextSibling)&&o.nodeType==8&&!o.data.startsWith("$s"););return o}function Vt(e,o){return o=o||[],e!=null&&typeof e!="boolean"&&(Yn(e)?e.some(function(r){Vt(r,o)}):o.push(e)),o}function Lb(e,o,r,t){var n,i=e.key,s=e.type,l=o[r],c=l&&!(2&l.__u);if(l===null&&i==null||c&&i==l.key&&s==l.type)return r;if(t>(c?1:0)){for(n=r-1;n>=0;n--)if((l=o[n])&&!(2&l.__u)&&i==l.key&&s==l.type)return n;for(n=r+1;n<o.length;n++)if((l=o[n])&&!(2&l.__u)&&i==l.key&&s==l.type)return n}return-1}function ml(e,o,r){r==null&&(r=""),o[0]=="-"?e.setProperty(o,r):e[o]=r}function Bt(e,o,r,t,n){var i,s;if(o=="style")if(typeof r=="string")e.style.cssText=r;else{if(typeof t=="string"&&(e.style.cssText=t=""),t)for(o in t)r&&o in r||ml(e.style,o);if(r)for(o in r)t&&r[o]===t[o]||ml(e.style,o,r[o])}else if(o[0]=="o"&&o[1]=="n")typeof r!="function"&&(r=null),(e.__e||(e.__e={}))[o]=r,r&&typeof t=="function"||(s=Qn[o]||(Qn[o]=Pb(o)),(e.__a||(e.__a={}))[o]=Wn,i=o!=(o=o.replace($l,"$1")),(o=o.slice(2))[0]<"a"&&(o=o.toLowerCase()),r?e.addEventListener(o,s,i):e.removeEventListener(o,s,i));else{if(n=="http://www.w3.org/2000/svg")o=o.replace(/xlink(H|:h)/,"h").replace(/sName$/,"s");else if(o!="width"&&o!="height"&&o!="href"&&o!="list"&&o!="form"&&o!="tabIndex"&&o!="download"&&o!="rowSpan"&&o!="colSpan"&&o!="role"&&o!="popover"&&o in e)try{return void(e[o]=r??"")}catch{}if(typeof r=="function")return;r==null||r===!1&&o[4]!="-"?e.removeAttribute(o):e.setAttribute(o,o=="popover"&&r==1?"":r)}}function Pb(e){return function(o){var r=this.__e;if(r){if(r=r[e],o[Ot]==null)o[Ot]=Wn++;else if(o[Ot]<this.__a[e])return;return r(Me.event?Me.event(o):o)}}}function Zn(e,o,r,t,n,i,s,l,c,p){var d,m,g,u,f,h,$,w,v,k,C,y,E,B,M,O,L,Q,S=o.type;if(o.constructor!==Zr)return null;128&r.__u&&(c=32&r.__u,d=r.__c.__z)&&(o.__u|=c,m=i=[],d.nodeType==8?l=Nt(d,i):i.push(d),l=i[0]||l),(d=Me.__b)&&d(o);e:if(typeof S=="function"){g=s.length;try{if(w=o.props,v=(d=S.prototype)&&d.render,k=(d=S.contextType)&&t[d.__c],C=d?k?k.props.value:d.__:t,(u=r.__c)?(o.__c=u,2&u.__g&&(u.__g|=1)):(v?o.__c=u=new S(w,C):(o.__c=u=new Jr(w,C),u.constructor=S,u.render=Ib),k&&k.sub(u),u.state||(u.state={}),u.__n=t,u.__g|=8,u.__h=[],u.__k=[]),v&&(u.__s||(u.__s=u.state),S.getDerivedStateFromProps&&(u.__s==u.state&&(u.__s=Go({},u.__s)),Go(u.__s,S.getDerivedStateFromProps(w,u.__s)))),f=u.props,h=u.state,u.__v=o,r.__c){if(w!==f&&v&&!S.getDerivedStateFromProps&&u.componentWillReceiveProps&&u.componentWillReceiveProps(w,C),o.__v==r.__v&&!(8&u.__g)||!(4&u.__g)&&u.shouldComponentUpdate&&u.shouldComponentUpdate(w,u.__s,C)===!1){o.__v!=r.__v&&(u.props=w,u.state=u.__s,u.__g&=-9),o.__e=r.__e,o.__k=r.__k,o.__k.some(function(A){A&&(A.__=o)}),Ft.push.apply(u.__h,u.__k),u.__k=[],u.__h.length&&s.push(u),l=lr(r);break e}u.componentWillUpdate&&u.componentWillUpdate(w,u.__s,C),v&&u.componentDidUpdate&&u.__h.push(function(){u.componentDidUpdate(f,h,$)})}else v&&!S.getDerivedStateFromProps&&u.componentWillMount&&u.componentWillMount(),v&&u.componentDidMount&&u.__h.push(u.componentDidMount);u.context=C,u.props=w,u.__P=e,u.__g&=-5,y=Me.__r,E=v?1:25;do u.__g&=-9,y&&y(o),d=u.render(u.props,u.state=u.__s,u.context);while(8&u.__g&&--E);v&&(Ft.push.apply(u.__h,u.__k),u.__k=[]),u.state=u.__s,u.getChildContext&&(t=Go({},t,u.getChildContext())),v&&r.__c&&u.getSnapshotBeforeUpdate&&($=u.getSnapshotBeforeUpdate(f,h)),B=d&&d.type===Ut&&d.key==null?d.props.children:d,w.__P&&(d=l,n=(e=w.__P).namespaceURI,c=i=null,r.props&&r.props.__P!=e&&(r.__k.some(function(A){A&&oi(A,A)}),r.__k=null),l=r.__k&&lr(r,0)),l=vl(e,B,o,r,t,n,i,s,l,c,p),w.__P&&(o.__e=null,l=d),o.__u&=-161,m&&m.some(sr),u.__h.length&&s.push(u),1&u.__g&&(u.__g&=-4)}catch(A){if(s.length=g,o.__v=null,c||i)if(A&&A.then){if(o.__u|=128|c,i){for(~(L=i.indexOf(l||void 0))||(L=i.length);(Q=i[L-1])&&Q.nodeType==8;)L--;for(;L<i.length;L++)if(Q=i[L])if(i[L]=null,M){if(Q==O)break}else{if(Q.nodeType!=8)break;Q.data.startsWith("$s")&&(O=Nt(M=Q))}}if(!M){for(;l&&l.nodeType==8&&l.nextSibling;)l=l.nextSibling;M=l}(d=Nt(M=o.__c.__z||(o.__c.__z=M)))?(o.__e=M,l=d):o.__e=l,l=l&&l.nextSibling}else i&&i.some(sr);else o.__e=r.__e;o.__k||(o.__k=r.__k||[]),o.__k.some(function(P){P&&(P.__=o)}),A&&A.then||_l(o),(d=r.__c)&&d.__v!=o&&((o.__c=d).__v=o),Me.__e(A,o,r)}}else l=o.__e=Db(r.__e,o,r,t,n,i,s,c,p,e);return(d=Me.diffed)&&d(o),l}function Nt(e,o){if(e&&e.nodeType==8&&e.data.startsWith("$s"))for(var r=1;e=e.nextSibling;){if(e.nodeType==8){if(e.data.startsWith("$s"))r++;else if(e.data.startsWith("/$s")&&!--r)return e}o&&o.push(e)}}function _l(e){e&&(e.__c&&(e.__c.__g|=4),e.__k&&e.__k.some(_l))}function yl(e,o,r){for(var t=0;t<r.length;)ei(r[t++],r[t++],r[t++]);Me.__c&&Me.__c(o,e),e.some(function(n){try{e=n.__h,n.__h=[],e.some(function(i){i.call(n)})}catch(i){Me.__e(i,n.__v)}})}function Db(e,o,r,t,n,i,s,l,c,p){var d,m,g,u,f,h,$,w,v=r.props||jt,k=o.props,C=o.type;if(C=="svg"?n="http://www.w3.org/2000/svg":C=="math"?n="http://www.w3.org/1998/Math/MathML":n||(n="http://www.w3.org/1999/xhtml"),i){for(d=0;d<i.length;d++)if((f=i[d])&&(C?f.localName==C:f.nodeType==3)){e=f,i[d]=null;break}}if(!e){if(w=p.ownerDocument||document,!C)return w.createTextNode(k);e=w.createElementNS(n,C,k.is?k:p),l&&(Me.__m&&Me.__m(o,i),l=!1),i=null}if(C){if(p=C=="template"&&e.content||e,i=C=="textarea"&&k.defaultValue!=null?null:i&&zt.call(p.childNodes),!l&&i)for(v={},d=0;d<e.attributes.length;d++)v[(f=e.attributes[d]).name]=f.value;for(d in v)f=v[d],d=="dangerouslySetInnerHTML"?g=f:d=="children"||d in k||d=="value"&&"defaultValue"in k||d=="checked"&&"defaultChecked"in k||Bt(e,d,null,f,n);for(d in k)f=k[d],d=="children"?u=f:d=="dangerouslySetInnerHTML"?m=f:d=="value"?h=f:d=="checked"?$=f:l&&typeof f!="function"||v[d]===f||Bt(e,d,f,v[d],n);m?(l||g&&(m.__html==g.__html||m.__html==e.innerHTML)||(e.innerHTML=m.__html),o.__k=[]):(g&&(e.textContent=""),(C=="foreignObject"||n=="http://www.w3.org/1998/Math/MathML"&&Rb.test(C))&&(n="http://www.w3.org/1999/xhtml"),vl(p,u,o,r,t,n,i,s,i?i[0]:r.__k&&lr(r,0),l,c),i&&i.some(sr)),l&&C!="textarea"||(d="value",C=="progress"&&h==null?e.removeAttribute(d):h==null||h===e[d]&&(C!="progress"||h)||Bt(e,d,h,v[d],n),d="checked",$!=null&&$!=e[d]&&Bt(e,d,$,v[d],n))}else v===k||l&&e.data==k||(e.data=k);return e}function ei(e,o,r,t){try{typeof e=="function"?o?o.__x=e(o)||1:t&&(t=t.__c||t.__e)&&(o=t.__x)&&(t.__x=null,typeof o=="function"?o():e(null)):e.current=o}catch(n){Me.__e(n,r)}}function oi(e,o,r){var t,n,i,s;if(Me.unmount&&Me.unmount(e),!(t=e.ref)||t.current&&t.current!=e.__e||ei(t,null,o,e),t=e.__c){if(t.componentWillUnmount)try{t.componentWillUnmount()}catch(l){Me.__e(l,o)}t.__P=t.__n=null}if(t=e.__k)for(s=0;s<t.length;s++)t[s]&&oi(t[s],o,typeof e.type!="function"||r&&!e.props.__P);r||((t=e.__c)&&(t=t.__z)&&(n=Nt(t,i=[]))&&(t==e.__e&&i.some(sr),sr(n),sr(t)),sr(e.__e)),e.__e=e.__c=e.__=null}function Ib(e,o,r){return this.constructor(e,r)}function Ht(e,o){var r,t,n,i;Me.__&&Me.__(e,o),o.nodeType==9&&(o=o.documentElement),t=(r=e&&32&e.__u)?null:o.__k,o.__k=Sr(Ut,{children:[e]}),n=[],i=[],Zn(o,o.__k,t||jt,jt,o.namespaceURI,t?null:o.firstChild?zt.call(o.childNodes):null,n,t?t.__e:o.firstChild,r,i),yl(n,o.__k,i),o.__k.props.children=null}Me={__e:function(e,o,r,t){for(var n,i,s;o=o.__;)if((n=o.__c)&&(o=n.__v)&&!(1&n.__g)){n.__g|=4;try{if((s=(i=n.constructor)&&i.getDerivedStateFromError)&&n.setState(i.getDerivedStateFromError(e)),n.componentDidCatch&&(n.componentDidCatch(e,t||{}),s=1),s&&8&n.__g)return void(n.__g|=2)}catch(l){e=l}}throw Mt=0,e}},fl=0,Cb=function(e){return e!=null&&e.constructor===Zr},Jr.prototype.setState=function(e,o){var r=this.__s;r&&r!=this.state||(r=this.__s=Go({},this.state)),typeof e=="function"&&(e=e(Go({},r),this.props)),e&&(Go(r,e),this.__v&&(o&&this.__k.push(o),ul(this)))},Jr.prototype.forceUpdate=function(e){this.__v&&(this.__g|=4,e&&this.__h.push(e),ul(this))},Jr.prototype.render=Ut,Ho=[],Mt=0,gl=function(e,o){return e.__v.__b-o.__v.__b},Ot=Symbol(),$l=/(PointerCapture)$|Capture$/i,Wn=0,Qn={},Ab=0;var wl=function(e,o,r,t){var n;o[0]=0;for(var i=1;i<o.length;i++){var s=o[i++],l=o[i]?(o[0]|=s?1:2,r[o[i++]]):o[++i];s===3?t[0]=l:s===4?t[1]=Object.assign(t[1]||{},l):s===5?(t[1]=t[1]||{})[o[++i]]=l:s===6?t[1][o[++i]]+=l+"":s?(n=e.apply(l,wl(e,l,r,["",null])),t.push(n),l[0]?o[0]|=2:(o[i-2]=0,o[i]=n)):t.push(l)}return t},xl=new Map;function kl(e){var o=xl.get(this);return o||(o=new Map,xl.set(this,o)),(o=wl(this,o.get(e)||(o.set(e,o=(function(r){for(var t,n,i=1,s="",l="",c=[0],p=function(g){i===1&&(g||(s=s.replace(/^\s*\n\s*|\s*\n\s*$/g,"")))?c.push(0,g,s):i===3&&(g||s)?(c.push(3,g,s),i=2):i===2&&s==="..."&&g?c.push(4,g,0):i===2&&s&&!g?c.push(5,0,!0,s):i>=5&&((s||!g&&i===5)&&(c.push(i,0,s,n),i=6),g&&(c.push(i,g,0,n),i=6)),s=""},d=0;d<r.length;d++){d&&(i===1&&p(),p(d));for(var m=0;m<r[d].length;m++)t=r[d][m],i===1?t==="<"?(p(),c=[c],i=3):s+=t:i===4?s==="--"&&t===">"?(i=1,s=""):s=t+s[0]:l?t===l?l="":s+=t:t==='"'||t==="'"?l=t:t===">"?(p(),i=1):i&&(t==="="?(i=5,n=s,s=""):t==="/"&&(i<5||r[d][m+1]===">")?(p(),i===3&&(c=c[0]),i=c,(c=c[0]).push(2,0,i),i=0):t===" "||t==="	"||t===`
`||t==="\r"?(p(),i=2):s+=t),i===3&&s==="!--"&&(i=4,c=c[0])}return p(),c})(e)),o),arguments,[])).length>1?o:o[0]}var a=kl.bind(Xn);var Pl,So,El,ri=Object.is,ot=0,Dl=[],Gt=[],lo=Me,Sl=lo.__r,Cl=lo.diffed,Al=lo.__c,Rl=lo.unmount;function ai(e){var o=Pl++;lo.__h&&lo.__h(So,o,ot||e),ot=0;var r=So.__H||(So.__H={__:[],__h:[]});return r.__[o]||(r.__[o]={})}function b(e){return ot=1,Il(Ol,e)}function Il(e,o,r){var t,n=ai(2);return n.t=e,n.__c||(n.__=[r?r(o):Ol(void 0,o),function(i){var s=(n.__N||n.__)[0],l=n.t(s,i);ri(s,l)||(n.__N=[l,n.__[1]],n.__c.setState({}))}],n.__c=So,So.__f||(So.__f=!0,So.shouldComponentUpdate=(t=So.shouldComponentUpdate,function(i,s,l){var c=this.__H;if(!c)return!0;var p=!1,d=this.props!=i;if(c.__.some(function(g){g.__N&&(p=!0,ri(g.__[0],g.__N[0])||(d=!0))}),t){var m=t.call(this,i,s,l);return p?m||d:m}return!p||d}))),n.__}function G(e,o){var r=ai(3);!lo.__s&&Bl(r.__H,o)&&(r.__P=!0,r.__=e,r.u=o,So.__H.__h.push(r))}function Pe(e){return ot=5,ni(function(){return{current:e}},[])}function ni(e,o){var r=ai(7);return Bl(r.__H,o)&&(r.__=e(),r.__H=o),r.__}function rt(e,o){return ot=8,ni(function(){return e},o)}function ql(e){for(var o,r=[],t=function(){try{et(o)}catch(n){e?lo.__e(n,{__:(o=o.__P)&&o.__v}):(o.__c=function(){throw n},r.push(o))}};o=Gt.shift();)t();Gt=r}function qb(){var e;do for(ql(1);e=Dl.shift();){var o=e.__H;if(e.__P&&o)try{o.__h.some(et),o.__h.some(ti),o.__h=[]}catch(r){o.__h=[],lo.__e(r,e.__v)}}while(Gt.length)}lo.__k=ql,lo.__r=function(e){Sl&&Sl(e);var o=e.__c,r=o.__H;r&&(So==o?o.__h=[]:(r.__h.some(et),r.__h.some(ti)),r.__h=[],r.__.some(function(t){t.__N&&(t.__=t.__N),t.u=t.__N=void 0})),So=o,Pl=0},lo.diffed=function(e){Cl&&Cl(e);var o=e.__c;o&&o.__H&&(o.__H.__h.length&&Ll(Dl.push(o)),o.__H.__.some(function(r){r.u&&(r.__H=r.u)})),So=null},lo.__c=function(e,o){o.some(function(r){try{r.__h.some(et),r.__h=r.__h.filter(function(t){return!t.__||ti(t)})}catch(t){r.__h=[function(){throw t}]}}),Al&&Al(e,o)},lo.unmount=function(e){Rl&&Rl(e);var o,r,t=e.__c;t&&t.__H&&(t.__H.__.some(function(n){try{if(n.__P&&n.__c){if(r===void 0){for(r=e.__;r&&(!r.__c||!r.__c.__P);)r=r.__;r=r&&r.__c}n.__P=r,Ll(Gt.push(n))}else et(n)}catch(i){o=i}}),t.__H=void 0,o&&lo.__e(o,t.__v))};var Tl=typeof requestAnimationFrame=="function";function Bb(e){var o=function(){clearTimeout(r),Tl&&cancelAnimationFrame(t),setTimeout(e)},r=setTimeout(o,35),t=Tl&&requestAnimationFrame(o)}function Ll(e){e!=1&&El==lo.requestAnimationFrame||((El=lo.requestAnimationFrame)||Bb)(qb)}function et(e){var o=e.__c;typeof o=="function"&&(e.__c=void 0,o())}function ti(e){e.__c=e.__()}function Bl(e,o){return!e||e.length!=o.length||o.some(function(r,t){return!ri(r,e[t])})}function Ol(e,o){return typeof o=="function"?o(e):o}var Ob={primary:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-transparent bg-accion font-semibold whitespace-nowrap no-underline text-accion-texto transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:bg-sol group-[&]/page-header-portada:hover:bg-marfil! [&:hover:not(:disabled)]:bg-accion-2 group-[&]/page-header-portada:text-marca-tinta group-[&]/page-header-portada:hover:text-marca-tinta! [&:hover:not(:disabled)]:text-accion-texto active:[scale:0.98] disabled:cursor-not-allowed disabled:border-control/45 disabled:bg-hundido disabled:text-suave [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60",secondary:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-control/45 bg-superficie font-semibold whitespace-nowrap no-underline text-tinta transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:[border-color:color-mix(in_srgb,_#fff_35%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[border-color:color-mix(in_oklab,_var(--color-white)_35%,_transparent)] [&:hover:not(:disabled)]:border-control [&:hover:not(:disabled)]:bg-hundido group-[&]/page-header-portada:text-white group-[&]/page-header-portada:hover:text-white! [&:hover:not(:disabled)]:text-tinta active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 group-[&]/page-header-portada:[background-color:color-mix(in_srgb,_#fff_12%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_12%,_transparent)] group-[&]/page-header-portada:hover:[background-color:color-mix(in_srgb,_#fff_22%,_transparent)]! group-[&]/page-header-portada:hover:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_22%,_transparent)]!",danger:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-error/45 bg-superficie font-semibold whitespace-nowrap no-underline text-error transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 [&:hover:not(:disabled)]:border-error in-[dialog]:border-transparent [&:hover:not(:disabled)]:bg-error-tenue in-[dialog]:bg-error in-[dialog]:[&:hover:not(:disabled)]:bg-error in-[dialog]:text-accion-texto active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 in-[dialog]:[&:hover:not(:disabled)]:[--tw-brightness:brightness(92%)] in-[dialog]:[&:hover:not(:disabled)]:[filter:var(--tw-blur,)_var(--tw-brightness,)_var(--tw-contrast,)_var(--tw-grayscale,)_var(--tw-hue-rotate,)_var(--tw-invert,)_var(--tw-saturate,)_var(--tw-sepia,)_var(--tw-drop-shadow,)]",ghost:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-transparent bg-transparent font-semibold whitespace-nowrap no-underline text-accion transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/shell-user:flex-1 group-[&]/shell-user:min-h-7 group-[&]/login-card:mt-1 group-[&]/shell-user:px-2 group-[&]/table:in-[td]:px-1.5 group-[&]/shell-user:hover:bg-nav-pasa [&:hover:not(:disabled)]:bg-accion-tenue group-[&]/shell-user:text-nota group-[&]/shell-user:text-nav-texto group-[&]/shell-user:hover:text-nav-fuerte active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60"},Nb={primary:"inline-flex items-center justify-center gap-1.5 min-h-7 py-1 px-2.5 border rounded-lg border-transparent bg-accion font-semibold whitespace-nowrap no-underline text-nota text-accion-texto transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:bg-sol group-[&]/page-header-portada:hover:bg-marfil! [&:hover:not(:disabled)]:bg-accion-2 group-[&]/page-header-portada:text-marca-tinta group-[&]/page-header-portada:hover:text-marca-tinta! [&:hover:not(:disabled)]:text-accion-texto active:[scale:0.98] disabled:cursor-not-allowed disabled:border-control/45 disabled:bg-hundido disabled:text-suave [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60",secondary:"inline-flex items-center justify-center gap-1.5 min-h-7 py-1 px-2.5 border rounded-lg border-control/45 bg-superficie font-semibold whitespace-nowrap no-underline text-nota text-tinta transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:[border-color:color-mix(in_srgb,_#fff_35%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[border-color:color-mix(in_oklab,_var(--color-white)_35%,_transparent)] [&:hover:not(:disabled)]:border-control [&:hover:not(:disabled)]:bg-hundido group-[&]/page-header-portada:text-white group-[&]/page-header-portada:hover:text-white! [&:hover:not(:disabled)]:text-tinta active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 group-[&]/page-header-portada:[background-color:color-mix(in_srgb,_#fff_12%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_12%,_transparent)] group-[&]/page-header-portada:hover:[background-color:color-mix(in_srgb,_#fff_22%,_transparent)]! group-[&]/page-header-portada:hover:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_22%,_transparent)]!",danger:"inline-flex items-center justify-center gap-1.5 min-h-7 py-1 px-2.5 border rounded-lg border-error/45 bg-superficie font-semibold whitespace-nowrap no-underline text-nota text-error transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 [&:hover:not(:disabled)]:border-error in-[dialog]:border-transparent [&:hover:not(:disabled)]:bg-error-tenue in-[dialog]:bg-error in-[dialog]:[&:hover:not(:disabled)]:bg-error in-[dialog]:text-accion-texto active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 in-[dialog]:[&:hover:not(:disabled)]:[--tw-brightness:brightness(92%)] in-[dialog]:[&:hover:not(:disabled)]:[filter:var(--tw-blur,)_var(--tw-brightness,)_var(--tw-contrast,)_var(--tw-grayscale,)_var(--tw-hue-rotate,)_var(--tw-invert,)_var(--tw-saturate,)_var(--tw-sepia,)_var(--tw-drop-shadow,)]",ghost:"inline-flex items-center justify-center gap-1.5 min-h-7 py-1 px-2.5 border rounded-lg border-transparent bg-transparent font-semibold whitespace-nowrap no-underline text-nota text-accion transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/shell-user:flex-1 group-[&]/shell-user:min-h-7 group-[&]/login-card:mt-1 group-[&]/shell-user:px-2 group-[&]/table:in-[td]:px-1.5 group-[&]/shell-user:hover:bg-nav-pasa [&:hover:not(:disabled)]:bg-accion-tenue group-[&]/shell-user:text-nota group-[&]/shell-user:text-nav-texto group-[&]/shell-user:hover:text-nav-fuerte active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60"};function _({children:e,type:o="button",variant:r="primary",size:t="md",disabled:n=!1,busy:i=!1,onClick:s}){let l=c=>c.preventDefault();return a`<button
    type=${o}
    class=${(t==="sm"?Nb:Ob)[r]}
    disabled=${n}
    aria-disabled=${i?"true":void 0}
    aria-busy=${i?"true":void 0}
    onClick=${i?l:s}
  >
    ${i?a`<span class="inline-block max-w-2xl w-3.5 h-3.5 border-2 rounded-full border-current border-r-transparent [background:none] [background-repeat:no-repeat] [background-image:none] animate-[gira_0.7s_linear_infinite] group-[&]/center:w-72" aria-hidden="true"></span>`:null}${e}
  </button>`}function F({small:e=!1,label:o="Cargando"}){return a`<span class=${e?"inline-block max-w-2xl w-3.5 h-3.5 border-2 rounded-full border-current border-r-transparent [background:none] [background-repeat:no-repeat] [background-image:none] animate-[gira_0.7s_linear_infinite] group-[&]/center:w-72":"block h-28 w-full max-w-2xl rounded-lg [background:linear-gradient(var(--linea)_0_0)_0_0_/_38%_14px,_linear-gradient(var(--linea)_0_0)_0_34px_/_100%_12px,_linear-gradient(var(--linea)_0_0)_0_60px_/_92%_12px,_linear-gradient(var(--linea)_0_0)_0_86px_/_74%_12px] animate-[brillo_1.3s_ease-in-out_infinite] [background-repeat:no-repeat] group-[&]/center:w-72"} role="status"><span class="sr-only">${o}</span></span>`}function R({title:e,detail:o,problems:r,requestId:t,onRetry:n,action:i}){return a`<div class="group/banner-error px-3.5 py-2.5 rounded-lg bg-error-tenue" role="alert">
    <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">${e}</p>
    ${o?a`<p class="mt-0.5 text-nota">${o}</p>`:null}
    ${r?.length?a`<ul class="mt-0.5 pl-5 list-disc text-nota">${r.map(s=>a`<li key=${s}>${s}</li>`)}</ul>`:null}
    ${t?a`<p class="mt-0.5 text-nota">Referencia: <code>${t}</code></p>`:null}
    ${n||i?a`<div class="flex gap-2 mt-2.5">
            ${i?a`<${_} variant="secondary" onClick=${i.onClick}>${i.label}<//>`:null}
            ${n?a`<${_} variant="secondary" onClick=${n}>Reintentar<//>`:null}
          </div>`:null}
  </div>`}function Nl({toasts:e,onDismiss:o}){return a`<div class="fixed right-4 bottom-13 z-50 grid gap-2 [width:min(21rem,_calc(100vw_-_2rem))] print:hidden!" aria-live="polite">
    ${e.map(r=>a`<div key=${r.id} class=${r.kind==="error","flex items-start gap-2.5 px-3.5 py-2.5 border rounded-lg border-linea bg-superficie shadow-alta animate-entra [&::before]:[content:var(--texto-visto)] [&::before]:grid [&::before]:place-items-center [&::before]:w-5 [&::before]:h-5 [&::before]:rounded-full [&::before]:bg-ok-tenue [&::before]:text-nota [&::before]:font-bold [&::before]:text-ok [&::before]:shrink-0"} role=${r.kind==="error"?"alert":"status"}>
        <div class="flex-1 min-w-0">
          <p class="font-semibold">${r.title}</p>
          ${r.detail?a`<p class="wrap-anywhere text-nota text-suave">${r.detail}</p>`:null}
          ${r.reference?a`<p class="wrap-anywhere text-nota text-suave">Referencia: <code>${r.reference}</code></p>`:null}
        </div>
        <button type="button" class="border-0 bg-transparent text-lg leading-4 text-tenue hover:text-tinta" aria-label="Cerrar aviso" onClick=${()=>o(r.id)}>×</button>
      </div>`)}
  </div>`}var ii={INVALID_ARGUMENT:"Los datos no son válidos",NOT_FOUND:"No existe",FORBIDDEN:"Operación no permitida",AMBIGUOUS_ID:"El ID está repetido en dos archivos",VERSION_CONFLICT:"La entrada cambió desde que se abrió",POSSIBLE_DUPLICATE:"Ya existe algo muy parecido",WRONG_PROJECT:"El repositorio es de otro proyecto",VALIDATION_FAILED:"No cumple las reglas del vault",SECRET_DETECTED:"El contenido parece incluir un secreto",SENSITIVE_CHANGE:"El cambio necesita una propuesta",TOO_LARGE:"Supera el tamaño permitido",WRITE_FAILED:"No se pudo guardar el cambio",VAULT_NOT_INITIALIZED:"El vault no está inicializado",RATE_LIMITED:"Demasiadas solicitudes; espere un minuto",INVALID_CREDENTIALS:"Usuario o contraseña incorrectos",ACCOUNT_LOCKED:"Demasiados intentos fallidos",PASSWORD_CHANGE_REQUIRED:"Cambie la contraseña temporal para seguir",TOTP_REQUIRED:"Falta el código de verificación",SECOND_FACTOR_REQUIRED:"Configure el segundo factor para seguir",SECOND_FACTOR_ON_SERVER:"Active el segundo factor desde el propio servidor",CONFIRMATION_REQUIRED:"Confirme con el código de su segundo factor para seguir",INCOMPLETE_SAMPLE:"Abra todas las entradas de la muestra antes de aceptar el grupo",OWN_ENTRY:"Quien la escribió o la editó por última vez no la verifica",NO_PUBLIC_URL:"Falta la dirección del servidor",TOO_MANY_REPORTS:"Demasiados reportes en una hora",EVIDENCE_NOT_FOUND:"Sus commits no están en la rama: devuélvala a su autor",LOCKS_OUT_SESSION:"Con ese cambio usted quedaría afuera del panel",NO_BACKUP_KEY:"Falta la clave del respaldo",BACKUP_RUNNING:"Ya hay un respaldo o una prueba en curso",LAST_ADMIN:"Es el último administrador de todos los proyectos",NOT_EMPTY:"Todavía tiene contenido: archívelo",BUSY:"El servidor está ocupado; intente de nuevo en unos segundos",DATABASE_UNAVAILABLE:"La base de cuentas no está disponible",NOT_CONFIGURED:"Falta configurarlo en el servidor",GRAPH_SHRUNK:"El grafo nuevo tiene muchos menos nodos que el actual",BUILDER_OFF:"El constructor está apagado",BUILDER_ERROR:"El constructor no pudo responder",UNAUTHORIZED:"La sesión no es válida o venció",NETWORK:"No se pudo conectar con el servidor",ABORTED:"Se canceló el envío",INTERNAL:"Error interno del servidor"},me=class extends Error{constructor(o,r,t,n,i,s){super(t),this.status=o,this.code=r,this.details=n,this.requestId=i,this.suggestion=s}};function Kt(e,o){let t=(e instanceof me?e.details:void 0)?.[o];return Array.isArray(t)?t:[]}function Mb(e){return typeof e=="string"?e:typeof e?.field=="string"&&typeof e.message=="string"?`${e.field}: ${e.message}`:void 0}function jb(e){return e.code==="INVALID_CREDENTIALS"&&e.details?.factor==="totp"}function De(e){if(e instanceof me){let o=jb(e)?"Código de verificación incorrecto":ii[e.code]??ii.INTERNAL,r=[...Kt(e,"problemas"),...Kt(e,"hallazgos"),...Kt(e,"motivos")].map(Mb).filter(t=>t!==void 0);return{title:o,...e.message&&e.message!==o?{detail:e.message}:{},...e.requestId?{requestId:e.requestId}:{},...r.length?{problems:r}:{}}}return{title:ii.INTERNAL,detail:e instanceof Error?e.message:String(e)}}function Qt(e){let o=e instanceof me?e.details:void 0;return(Array.isArray(o?.similar)?o.similar:[]).filter(t=>typeof t?.id=="string").map(t=>({id:String(t.id),titulo:String(t.titulo??""),...typeof t.proyecto=="string"?{proyecto:t.proyecto}:{},...typeof t.estado=="string"?{estado:t.estado}:{},...Array.isArray(t.motivos)?{motivos:t.motivos.filter(n=>typeof n=="string")}:{}}))}function Ml(e){let o={};for(let r of Kt(e,"problemas"))typeof r?.campo=="string"&&typeof r.mensaje=="string"&&!o[r.campo]&&(o[r.campo]=r.mensaje);return o}var Wt={lector:0,contribuidor:1,revisor:2,admin:3};function ce(e,o){let r=Wt[e];return r!==void 0&&r>=Wt[o]}function Ko(e){return!!(e&&ce(e.role,"admin")&&e.projects?.includes("*"))}var pi="/login",dr=pi,Bo=0,si=null,li=new Set;function tt(){return typeof history>"u"?void 0:history}function di(){return typeof location>"u"?"":`${location.pathname}${location.search}`}function jl(e){let o=e?.kb;return typeof o=="string"&&o.startsWith("/")?o:void 0}function Fl(e){let o=e?.step;return Number.isInteger(o)?o:void 0}function ci(){tt()?.replaceState({kb:dr,step:Bo},"",di())}function Fb(){let e=tt()?.state;dr=jl(e)??pi,Bo=Fl(e)??0,ci()}Fb();function go(){return dr}function zl(e){dr=e;for(let o of li)o(e)}function Be(e,o={}){e!==dr&&Xt()&&(o.replace?tt()?.replaceState({kb:e,step:Bo},"",di()):tt()?.pushState({kb:e,step:++Bo},"",di()),zl(e))}function Fo(e,o){go()===e&&Be(o)}var Ve="./";function Je(e){return o=>{o.defaultPrevented||o.button!==0||o.metaKey||o.ctrlKey||o.shiftKey||o.altKey||(o.preventDefault(),Be(e))}}function Do(e,o){let r=new URLSearchParams;for(let[n,i]of Object.entries(o))i&&r.set(n,i);let t=r.toString();return t?`${e}?${t}`:e}function Yt(e,o){dr=Do(e,o),ci()}function Ul(e){let o=e.indexOf("?");return o<0?{}:Object.fromEntries(new URLSearchParams(e.slice(o+1)))}function yo(e){si=e}function Xt(){return si===null||si()}function zb(e){let o=r=>{let t=jl(r.state)??pi,n=Fl(r.state);if(t===dr){Bo=n??Bo;return}if(!Xt()){n!==void 0&&n!==Bo?tt()?.go(Bo-n):ci();return}Bo=n??Bo,zl(t)};return li.add(e),addEventListener("popstate",o),()=>{li.delete(e),removeEventListener("popstate",o)}}function Vl(){let[e,o]=b(go);return G(()=>zb(o),[]),e}function Jt(e,o){let r=e.split("/").filter(Boolean),t=o.split("?")[0]?.split("/").filter(Boolean)??[];if(r.length!==t.length)return;let n={};for(let[i,s]of r.entries()){let l=t[i]??"";if(s.startsWith(":"))n[s.slice(1)]=l;else if(s!==l)return}return n}function Zt(e){let o=e,r=new Set;return{get:()=>o,set(t){o={...o,...typeof t=="function"?t(o):t};for(let n of r)n()},subscribe(t){return r.add(t),()=>{r.delete(t)}}}}function ho(e,o){let[,r]=b(0);return G(()=>e.subscribe(()=>r(t=>t+1)),[e]),o(e.get())}var Ce=Zt({session:null,signIn:null,toasts:[],confirmation:null}),Qo="kb.panel.token";var Ub=14,Vb=864e5;function ea(){let e=Ce.get().session?.user.user;try{sessionStorage.removeItem(Qo)}catch{}yo(null),Ce.set({session:null,signIn:{reason:"expired",returnTo:go(),user:e}}),Be("/login",{replace:!0})}var Hb="kbp_";function Co(e){return!!e?.token.startsWith(Hb)}function Hl(){let e=Ce.get().session;e&&!e.mustChange&&Ce.set({session:{...e,mustChange:!0}}),Be("/cuenta",{replace:!0})}function Gl(){let e=Ce.get().session;e&&!e.mustEnroll&&Ce.set({session:{...e,mustEnroll:!0}}),Be("/cuenta",{replace:!0})}function Gb(e,o){if(!e)return;let r=Math.floor((Date.parse(e)-o)/Vb);if(!(r>Ub))return`Su token vence ${r<=0?"hoy":`en ${r} día(s)`}`}function Kl(e,o){if(!e||Co(e))return;let r=Gb(e.user.expires,o);if(r)return ce(e.user.role,"admin")?{text:`${r}.`,action:{to:`/usuarios/${e.user.user}`,label:"Renovar el token"}}:{text:`${r}: pida al administrador que lo renueve.`}}var ui="/api/admin";function mi(e){return`Bearer ${e??Ce.get().session?.token??""}`}var Kb=new Set(["INVALID_CREDENTIALS","TOTP_REQUIRED"]),Yl=Date.now();function Xl(e){let o=()=>{Yl=Date.now()};e.addEventListener("pointerdown",o,!0),e.addEventListener("keydown",o,!0)}function fi(e=Date.now()){return Math.max(0,Math.floor((e-Yl)/1e3))}var at;function Jl(e){at=e}function Zl(e){return xo("POST","/me/confirmar",{json:{codigo:e.trim()}})}function gi(e,o,r,t){if(e===401&&!Kb.has(r?.error?.code))throw t&&ea(),new me(401,"UNAUTHORIZED","El token no es válido, venció o fue revocado");if(e===403&&r?.error?.code==="PASSWORD_CHANGE_REQUIRED"&&t&&Hl(),e===403&&r?.error?.code==="SECOND_FACTOR_REQUIRED"&&t&&Gl(),e===431)throw new me(431,"TOO_LARGE","La dirección de la solicitud es demasiado larga: acorte los textos que la acompañan");if(e<200||e>299||!r?.ok){let n=r?.error??{};throw new me(e,n.code??"INTERNAL",n.message??o,n.details,n.request_id,n.sugerencia)}return r.data}async function xo(e,o,r={}){try{return await Ql(e,o,r)}catch(t){if(!(t instanceof me&&t.code==="CONFIRMATION_REQUIRED"&&!r.anonymous&&!r.token)||!at||!await at())throw t;return Ql(e,o,r)}}var Qb=3e4,Cr=5*6e4;async function Ql(e,o,r){let t=r.anonymous?{}:{authorization:mi(r.token),"x-kb-inactivo":String(fi())};r.json!==void 0&&(t["content-type"]="application/json");let n=r.timeoutMs??Qb,i;try{i=await fetch(`${ui}${o}`,{method:e,headers:t,body:r.json===void 0?void 0:JSON.stringify(r.json),signal:AbortSignal.timeout(n)})}catch(l){throw l instanceof DOMException&&l.name==="TimeoutError"?new me(0,"TIMEOUT",`El servidor no respondió en ${Math.round(n/1e3)} s: se dejó de esperar. Vuelva a intentarlo; si sigue, avise al administrador.`):new me(0,"NETWORK",l instanceof Error?l.message:String(l))}let s=await i.json().catch(()=>{});return gi(i.status,i.statusText,s,!r.token&&!r.anonymous)}async function Wb(e,o,r,t){try{return await Wl(e,o,r,t)}catch(n){if(!(n instanceof me&&n.code==="CONFIRMATION_REQUIRED")||!at||!await at())throw n;return Wl(e,o,r,t)}}function Wl(e,o,r,t){return new Promise((n,i)=>{let s=new XMLHttpRequest;s.open("POST",`${ui}${e}`),s.setRequestHeader("authorization",mi()),s.setRequestHeader("x-kb-inactivo",String(fi())),s.setRequestHeader("content-type","application/octet-stream"),s.upload.onprogress=l=>{l.lengthComputable&&r(l.loaded,l.total)},s.onload=()=>{let l;try{l=JSON.parse(s.responseText)}catch{l=void 0}try{n(gi(s.status,s.statusText,l,!0))}catch(c){i(c)}},s.onerror=()=>i(new me(0,"NETWORK","Se cortó la conexión mientras se enviaba el archivo")),s.onabort=()=>i(new me(0,"ABORTED","Se canceló el envío del archivo")),t?.addEventListener("abort",()=>s.abort()),s.send(o)})}async function Yb(e){let o;try{o=await fetch(`${ui}${e}`,{headers:{authorization:mi(),"x-kb-inactivo":String(fi())}})}catch(r){throw new me(0,"NETWORK",r instanceof Error?r.message:String(r))}return o.ok||gi(o.status,o.statusText,await o.json().catch(()=>{}),!0),{blob:await o.blob(),disposition:o.headers.get("content-disposition")??"",integro:o.headers.get("x-kb-integro")!=="false"}}var I={get:(e,o={})=>xo("GET",e,o),post:(e,o,r={})=>xo("POST",e,{json:o??{},...r}),patch:(e,o)=>xo("PATCH",e,{json:o}),put:(e,o)=>xo("PUT",e,{json:o}),del:e=>xo("DELETE",e),upload:Wb,download:Yb};function q({id:e,value:o,onInput:r,type:t="text",autocomplete:n,placeholder:i,min:s,max:l,maxLength:c,invalid:p=!1,describedBy:d,required:m=!1,disabled:g=!1,autofocus:u=!1}){let f=Pe(null);return G(()=>{u&&f.current?.focus()},[]),a`<input
    id=${e}
    ref=${f}
    class="min-h-8.5 w-full px-2.5 py-1 border rounded-lg border-control bg-superficie text-tinta transition-colors group-[&]/listing-tools:w-auto group-[&]/listing-tools:max-w-56 hover:border-tenue aria-invalid:border-error disabled:bg-hundido placeholder:text-tenue disabled:cursor-not-allowed disabled:opacity-70"
    type=${t}
    value=${o}
    onInput=${h=>r(h.currentTarget.value)}
    autocomplete=${n}
    placeholder=${i}
    min=${s}
    max=${l}
    maxlength=${c}
    aria-invalid=${p?"true":void 0}
    aria-describedby=${d}
    required=${m}
    disabled=${g}
    spellcheck=${!1}
  />`}var Xb={1:"mt-0 mb-3 text-grande font-titulo [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0 group-[&]/page-header-portada:leading-9 group-[&]/page-header-portada:text-[1.75rem]",2:"mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0",3:"mt-0 mb-3 text-cuerpo font-semibold [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0"};function D({level:e=1,id:o,focusable:r=!1,children:t}){return a`<${`h${e}`} id=${o} class=${Xb[e]} tabindex=${r?"-1":void 0}>${t}<//>`}function ge({id:e,open:o,title:r,description:t,confirmLabel:n,tone:i="primary",busy:s=!1,onConfirm:l,onCancel:c,children:p}){let d=Pe(null);G(()=>{let u=d.current;u&&(o&&!u.open&&u.showModal(),!o&&u.open&&u.close())},[o]);let m=u=>{u.preventDefault(),s||c()},g=u=>{u.preventDefault(),s||l()};return a`<dialog id=${e} ref=${d} class="max-w-md p-5 border rounded-xl border-linea bg-superficie text-tinta shadow-alta [width:calc(100%_-_2rem)] [&:modal]:m-auto backdrop:bg-velo open:animate-cae backdrop:animate-[aparece_0.18s_var(--ease-suave)_both]" aria-labelledby=${`${e}-title`} aria-describedby=${`${e}-description`} onCancel=${m}>
    <form class="group/dialog-body grid gap-3.5 group-[&]/palette:gap-0" onSubmit=${g} noValidate>
      <${D} level=${2} id=${`${e}-title`}>${r}<//>
      <p id=${`${e}-description`}>${t}</p>
      ${p}
      <div class="group/actions flex flex-wrap items-center gap-2 justify-end group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${_} variant="secondary" disabled=${s} onClick=${c}>Cancelar<//>
        <${_} type="submit" variant=${i} busy=${s}>${n}<//>
      </div>
    </form>
  </dialog>`}function Jb(e,o,r){let t=[...(r.describedBy??"").split(" "),o.hint?`${e}-hint`:"",o.error?`${e}-error`:""].filter(Boolean);return{invalid:!!(r.invalid||o.error),describedBy:[...new Set(t)].join(" ")||void 0}}function x({id:e,label:o,hint:r,error:t,wide:n=!1,children:i}){let s=Vt(i).map(l=>typeof l=="object"&&typeof l.type=="function"&&l.props.id===e?Jn(l,Jb(e,{hint:r,error:t},l.props)):l);return a`<div class=${n?"grid content-start gap-1 min-w-0 @min-[28rem]:group-[&]/filters:[grid-column:span_2_/_span_2]":"grid content-start gap-1 min-w-0"} data-campo>
    <label class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]" for=${e}>${o}</label>
    ${s}
    ${r?a`<p id=${`${e}-hint`} class="wrap-anywhere text-nota text-tenue">${r}</p>`:null}
    ${t?a`<p id=${`${e}-error`} class="text-nota font-medium text-error animate-cae">${t}</p>`:null}
  </div>`}function ed(){return new Promise(e=>Ce.set({confirmation:{resolve:e}}))}function od(){let e=ho(Ce,p=>p.confirmation),[o,r]=b(""),[t,n]=b(void 0),[i,s]=b(!1),l=p=>{e?.resolve(p),Ce.set({confirmation:null}),r(""),n(void 0)};return a`<${ge}
    id="confirmar-sesion"
    open=${e!==null}
    title="Confirme que es usted"
    description="Esta operación es de alto riesgo: escriba el código de su segundo factor. La confirmación vale 5 minutos."
    confirmLabel="Confirmar"
    busy=${i}
    onConfirm=${async()=>{if(!o.trim()){n("Escriba el código.");return}s(!0);try{await Zl(o),l(!0)}catch(p){let{title:d,detail:m}=De(p);n(m?`${d}: ${m}`:d)}finally{s(!1)}}}
    onCancel=${()=>l(!1)}
  >
    <${x}
      id="confirmar-codigo"
      label="Código de verificación"
      hint="Los 6 números de su aplicación de autenticación, o uno de sus códigos de respaldo."
      error=${t}
    >
      <${q} id="confirmar-codigo" value=${o} onInput=${r} autocomplete="one-time-code" maxLength=${12} describedBy="confirmar-codigo-hint" required autofocus />
    <//>
  <//>`}function oa(e,o){let r=e.getElementById(o);return r?(r.focus(),!0):!1}var $i="kb-tema",rd=[{value:"sistema",label:"Del sistema"},{value:"claro",label:"Claro"},{value:"oscuro",label:"Oscuro"}];function bi(e){try{let o=e?.getItem($i);return o==="claro"||o==="oscuro"?o:"sistema"}catch{return"sistema"}}function Zb(e,o){return e==="claro"||e==="oscuro"?e:o?"oscuro":"claro"}function vi(e,{storage:o,root:r,systemDark:t}){try{e==="sistema"?o?.removeItem($i):o?.setItem($i,e)}catch{}let n=Zb(e,t);return r.setAttribute("data-tema",n),n}function pr(){try{return window.localStorage}catch{return}}function td(){return typeof window.matchMedia=="function"&&window.matchMedia("(prefers-color-scheme: dark)").matches}function ad(){if(typeof window.matchMedia!="function")return()=>{};let e=window.matchMedia("(prefers-color-scheme: dark)"),o=()=>{let r=pr();bi(r)==="sistema"&&vi("sistema",{storage:r,root:document.documentElement,systemDark:e.matches})};return e.addEventListener("change",o),()=>e.removeEventListener("change",o)}var id="kb-fijados",sd="kb-plegado",ld=12;function nd(e){try{return JSON.parse(pr()?.getItem(e)??"null")}catch{return null}}function dd(e,o){try{pr()?.setItem(e,JSON.stringify(o))}catch{}}function ev(e){return Array.isArray(e)?e.filter(o=>typeof o?.codigo=="string"&&typeof o.titulo=="string").map(({codigo:o,titulo:r,familia:t})=>({codigo:o,titulo:r,...typeof t=="string"&&t?{familia:t}:{}})).slice(0,ld):[]}var Io=Zt({pinned:ev(nd(id)),folded:nd(sd)===!0});function pd({codigo:e,titulo:o,familia:r}){let t=Io.get().pinned,n=t.some(i=>i.codigo===e)?t.filter(i=>i.codigo!==e):[{codigo:e,titulo:o,...r?{familia:r}:{}},...t].slice(0,ld);dd(id,n),Io.set({pinned:n})}function cd(){let e=!Io.get().folded;dd(sd,e),Io.set({folded:e})}var ov={inicio:()=>a`<path d="M5.5 4h4A1.5 1.5 0 0 1 11 5.5v4A1.5 1.5 0 0 1 9.5 11h-4A1.5 1.5 0 0 1 4 9.5v-4A1.5 1.5 0 0 1 5.5 4z" /><path
      d="M14.5 4h4A1.5 1.5 0 0 1 20 5.5v4a1.5 1.5 0 0 1-1.5 1.5h-4A1.5 1.5 0 0 1 13 9.5v-4A1.5 1.5 0 0 1 14.5 4zM5.5 13h4a1.5 1.5 0 0 1 1.5 1.5v4A1.5 1.5 0 0 1 9.5 20h-4A1.5 1.5 0 0 1 4 18.5v-4A1.5 1.5 0 0 1 5.5 13zM14.5 13h4a1.5 1.5 0 0 1 1.5 1.5v4a1.5 1.5 0 0 1-1.5 1.5h-4a1.5 1.5 0 0 1-1.5-1.5v-4a1.5 1.5 0 0 1 1.5-1.5z"
    />`,proyectos:()=>a`<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H9l2 2h7.5A2.5 2.5 0 0 1 21 9.5v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z" />`,documentos:()=>a`<path d="M14 3H7.5A2.5 2.5 0 0 0 5 5.5v13A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V8z" /><path d="M14 3v5h5M9 13h6M9 17h4" />`,entradas:()=>a`<path d="M9 6h11M9 12h11M9 18h11" /><circle cx="4.5" cy="6" r="1" /><circle cx="4.5" cy="12" r="1" /><circle cx="4.5" cy="18" r="1" />`,propuestas:()=>a`<path d="M4 7h13M13 3l4 4-4 4M20 17H7M11 13l-4 4 4 4" />`,verificacion:()=>a`<circle cx="12" cy="12" r="9" /><path d="M8 12.5l2.7 2.7L16 9.8" />`,usuarios:()=>a`<circle cx="9" cy="8" r="3.5" /><path d="M3 20a6 6 0 0 1 12 0M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.5a6 6 0 0 1 3 5.5" />`,auditoria:()=>a`<rect x="8.5" y="3" width="7" height="4" rx="1" /><path d="M8.5 5H6.5A2.5 2.5 0 0 0 4 7.5v11A2.5 2.5 0 0 0 6.5 21h11a2.5 2.5 0 0 0 2.5-2.5v-11A2.5 2.5 0 0 0 17.5 5h-2M8 12h8M8 16h5" />`,salud:()=>a`<path d="M3 12h4l2.5-6 5 12 2.5-6h4" />`,grafos:()=>a`<circle cx="6" cy="6" r="2.5" /><circle cx="18" cy="8" r="2.5" /><circle cx="10" cy="18" r="2.5" /><path d="M8.5 6.4l7 1.2M7 8.3l2 7.3M16.4 10l-4.6 6" />`,buscar:()=>a`<circle cx="11" cy="11" r="7" /><path d="M20 20l-3.8-3.8" />`,indicadores:()=>a`<path d="M4 20h16M7 16v-5M12 16V6M17 16v-8" />`,abajo:()=>a`<path d="M6 9.5l6 6 6-6" />`,crear:()=>a`<path d="M12 5v14M5 12h14" />`,fijar:()=>a`<path d="M9 3.5h6l-1 6 3.5 3.5v1.5h-11V13L10 9.5zM12 14.5v6" />`,plegar:()=>a`<rect x="3.5" y="4.5" width="17" height="15" rx="2.5" /><path d="M9.5 4.5v15M16 9.5L13.5 12l2.5 2.5" />`,desplegar:()=>a`<rect x="3.5" y="4.5" width="17" height="15" rx="2.5" /><path d="M9.5 4.5v15M13.5 9.5L16 12l-2.5 2.5" />`,arreglo:()=>a`<path d="M14.5 6.5a4 4 0 0 0-5.2 5.2L4 17v3h3l5.3-5.3a4 4 0 0 0 5.2-5.2l-2.7 2.7-2.6-.4-.4-2.6z" />`,brillo:()=>a`<path d="M12 3.5l2 6.5 6.5 2-6.5 2-2 6.5-2-6.5-6.5-2 6.5-2z" />`,decision:()=>a`<path d="M12 20v-7M12 13L6 7M12 13l6-6M6 11V7h4M14 7h4v4" />`,idea:()=>a`<path d="M9 17h6M10 20h4M12 3.5a5.8 5.8 0 0 1 3.3 10.5c-.6.5-.8 1-.8 1.7V16h-5v-.3c0-.7-.2-1.2-.8-1.7A5.8 5.8 0 0 1 12 3.5z" />`,caja:()=>a`<path d="M12 3.5l7.5 4v9l-7.5 4-7.5-4v-9zM4.5 7.5l7.5 4 7.5-4M12 11.5v9" />`,opcion:()=>a`<rect x="3.5" y="7" width="17" height="10" rx="5" /><circle cx="15.5" cy="12" r="2.2" />`,capas:()=>a`<path d="M12 3.5l8.5 4.5-8.5 4.5L3.5 8zM3.5 12l8.5 4.5 8.5-4.5M3.5 16l8.5 4.5 8.5-4.5" />`,tabla:()=>a`<rect x="3.5" y="4.5" width="17" height="15" rx="2" /><path d="M3.5 10h17M3.5 14.8h17M10 10v9.5" />`,reloj:()=>a`<circle cx="12" cy="12" r="8.5" /><path d="M12 7v5.2l3.5 2" />`,llave:()=>a`<circle cx="8" cy="15.5" r="4" /><path d="M11 12.5l8.5-8.5M16 7.5l3 3" />`,alerta:()=>a`<path d="M12 4l9 15.5H3zM12 10v4.5M12 17h.01" />`,gemelas:()=>a`<rect x="4" y="4" width="11" height="13" rx="2" /><path d="M9 20h9a2 2 0 0 0 2-2V8" />`,ojo:()=>a`<path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="2.8" />`,campana:()=>a`<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />`,menu:()=>a`<path d="M4 7h16M4 12h16M4 17h16" />`,cerrar:()=>a`<path d="M6 6l12 12M18 6L6 18" />`,mas:()=>a`<circle cx="5.5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="18.5" cy="12" r="1" />`,sistema:()=>a`<rect x="3" y="4.5" width="18" height="12" rx="2" /><path d="M9 20h6M12 16.5V20" />`,claro:()=>a`<circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4" />`,oscuro:()=>a`<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />`,servidor:()=>a`<rect x="4" y="4" width="16" height="7" rx="1.5" /><rect x="4" y="13" width="16" height="7" rx="1.5" /><path d="M8 7.5h.01M8 16.5h.01M12 7.5h4M12 16.5h4" />`};function Ae({name:e,size:o=16}){return a`<svg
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
    ${ov[e]()}
  </svg>`}var rv={text:"underline",primary:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-transparent bg-accion font-semibold whitespace-nowrap no-underline text-accion-texto transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:bg-sol group-[&]/page-header-portada:hover:bg-marfil! [&:hover:not(:disabled)]:bg-accion-2 group-[&]/page-header-portada:text-marca-tinta group-[&]/page-header-portada:hover:text-marca-tinta! [&:hover:not(:disabled)]:text-accion-texto active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60",secondary:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-control/45 bg-superficie font-semibold whitespace-nowrap no-underline text-tinta transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:[border-color:color-mix(in_srgb,_#fff_35%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[border-color:color-mix(in_oklab,_var(--color-white)_35%,_transparent)] [&:hover:not(:disabled)]:border-control [&:hover:not(:disabled)]:bg-hundido group-[&]/page-header-portada:text-white group-[&]/page-header-portada:hover:text-white! [&:hover:not(:disabled)]:text-tinta active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 group-[&]/page-header-portada:[background-color:color-mix(in_srgb,_#fff_12%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_12%,_transparent)] group-[&]/page-header-portada:hover:[background-color:color-mix(in_srgb,_#fff_22%,_transparent)]! group-[&]/page-header-portada:hover:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_22%,_transparent)]!",ghost:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-transparent bg-transparent font-semibold whitespace-nowrap no-underline text-accion transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/shell-user:flex-1 group-[&]/shell-user:min-h-7 group-[&]/login-card:mt-1 group-[&]/shell-user:px-2 group-[&]/table:in-[td]:px-1.5 group-[&]/shell-user:hover:bg-nav-pasa [&:hover:not(:disabled)]:bg-accion-tenue group-[&]/shell-user:text-nota group-[&]/shell-user:text-nav-texto group-[&]/shell-user:hover:text-nav-fuerte active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60",danger:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-error/45 bg-superficie font-semibold whitespace-nowrap no-underline text-error transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 [&:hover:not(:disabled)]:border-error in-[dialog]:border-transparent [&:hover:not(:disabled)]:bg-error-tenue in-[dialog]:bg-error in-[dialog]:[&:hover:not(:disabled)]:bg-error in-[dialog]:text-accion-texto active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 in-[dialog]:[&:hover:not(:disabled)]:[--tw-brightness:brightness(92%)] in-[dialog]:[&:hover:not(:disabled)]:[filter:var(--tw-blur,)_var(--tw-brightness,)_var(--tw-contrast,)_var(--tw-grayscale,)_var(--tw-hue-rotate,)_var(--tw-invert,)_var(--tw-saturate,)_var(--tw-sepia,)_var(--tw-drop-shadow,)]"};function K({to:e,variant:o="text",children:r}){return a`<a class=${rv[o]} href=${Ve} onClick=${Je(e)}>${r}</a>`}function ud(e,o,r){if(e==="Escape")return{kind:"close",refocus:!0};if(e==="Tab")return{kind:"close",refocus:!1};if(!(r<1)){if(e==="ArrowDown")return{kind:"move",index:(o+1+r)%r};if(e==="ArrowUp")return{kind:"move",index:(o-1+r)%r};if(e==="Home")return{kind:"move",index:0};if(e==="End")return{kind:"move",index:r-1}}}var tv=264;function ra({items:e,label:o="Más acciones",id:r,icon:t="mas"}){let[n,i]=b(!1),[s,l]=b(!1),c=Pe(null),p=Pe(null),d=()=>[...p.current?.querySelectorAll('[role="menuitem"]')??[]];G(()=>{if(!n)return;d()[0]?.focus();let f=h=>{let $=h.target;!p.current?.contains($)&&!c.current?.contains($)&&i(!1)};return document.addEventListener("mousedown",f),()=>document.removeEventListener("mousedown",f)},[n]);let m=f=>{i(!1),f&&c.current?.focus()},g=f=>{let h=d(),$=ud(f.key,h.indexOf(document.activeElement),h.length);if($){if($.kind==="move"){f.preventDefault(),h[$.index]?.focus();return}$.refocus&&f.preventDefault(),m($.refocus)}},u=f=>{m(!0),f.onSelect?.()};return e.length?a`<div class="relative inline-flex">
    <button
      type="button"
      class="inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-control/45 bg-superficie font-semibold whitespace-nowrap no-underline text-tinta transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:[border-color:color-mix(in_srgb,_#fff_35%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[border-color:color-mix(in_oklab,_var(--color-white)_35%,_transparent)] [&:hover:not(:disabled)]:border-control [&:hover:not(:disabled)]:bg-hundido group-[&]/page-header-portada:text-white group-[&]/page-header-portada:hover:text-white! [&:hover:not(:disabled)]:text-tinta active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 group-[&]/page-header-portada:[background-color:color-mix(in_srgb,_#fff_12%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_12%,_transparent)] group-[&]/page-header-portada:hover:[background-color:color-mix(in_srgb,_#fff_22%,_transparent)]! group-[&]/page-header-portada:hover:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_22%,_transparent)]!"
      aria-label=${o}
      aria-haspopup="menu"
      aria-expanded=${n?"true":"false"}
      aria-controls=${r}
      ref=${c}
      onClick=${()=>{l((c.current?.getBoundingClientRect().right??Number.POSITIVE_INFINITY)<tv),i(!n)}}
    >
      <${Ae} name=${t} />
      <span class=${t==="crear"?"max-[40rem]:hidden":void 0}>${o}</span>
    </button>
    <ul
      class=${s?"absolute [top:calc(100%_+_4px)] z-30 right-auto left-0 grid gap-px min-w-56 p-1 list-none border rounded-lg border-linea bg-superficie shadow-alta [&[hidden]]:hidden [&:not([hidden])]:animate-cae":"absolute [top:calc(100%_+_4px)] right-0 z-30 grid gap-px min-w-56 p-1 list-none border rounded-lg border-linea bg-superficie shadow-alta [&[hidden]]:hidden [&:not([hidden])]:animate-cae"}
      role="menu" id=${r} aria-label=${o} hidden=${!n} ref=${p} onKeyDown=${g}>
      ${e.map(f=>a`<li key=${f.key} role="none">
          ${f.to?a`<a
                  role="menuitem"
                  class=${f.danger?"block w-full px-2.5 py-1.5 border-0 rounded-lg bg-transparent text-start no-underline text-error focus-visible:-outline-offset-2 hover:bg-hundido focus-visible:bg-hundido hover:text-error":"block w-full px-2.5 py-1.5 border-0 rounded-lg bg-transparent text-start text-tinta no-underline focus-visible:-outline-offset-2 hover:bg-hundido focus-visible:bg-hundido hover:text-tinta"}
                  href=${Ve}
                  tabindex="-1"
                  onClick=${h=>{m(!1),Je(f.to??"/")(h)}}
                  >${f.label}</a
                >`:a`<button
                  type="button"
                  role="menuitem"
                  class=${f.danger?"block w-full px-2.5 py-1.5 border-0 rounded-lg bg-transparent text-start no-underline text-error focus-visible:-outline-offset-2 hover:bg-hundido focus-visible:bg-hundido hover:text-error":"block w-full px-2.5 py-1.5 border-0 rounded-lg bg-transparent text-start text-tinta no-underline focus-visible:-outline-offset-2 hover:bg-hundido focus-visible:bg-hundido hover:text-tinta"}
                  tabindex="-1"
                  onClick=${()=>u(f)}
                >
                  ${f.label}
                </button>`}
        </li>`)}
    </ul>
  </div>`:null}function md({value:e,onChange:o}){return a`<div class="inline-flex gap-px p-0.5 rounded-lg bg-hundido shrink-0" role="group" aria-label="Tema">
    ${rd.map(r=>a`<button
        key=${r.value}
        type="button"
        class="inline-flex items-center justify-center h-7.5 w-7.5 border border-transparent rounded-md bg-transparent text-tenue transition-colors aria-pressed:border-control aria-pressed:bg-superficie hover:text-tinta aria-pressed:text-tinta aria-pressed:shadow-suave"
        aria-pressed=${e===r.value?"true":"false"}
        aria-label=${r.label}
        title=${r.label}
        onClick=${()=>o(r.value)}
      >
        <${Ae} name=${r.value} size=${16} />
      </button>`)}
  </div>`}var gd=new Intl.DateTimeFormat("es",{dateStyle:"medium"}),av=new Intl.DateTimeFormat("es",{dateStyle:"medium",timeStyle:"short"}),nv=new Intl.DateTimeFormat("es",{dateStyle:"short",timeStyle:"medium"}),iv=new Intl.DateTimeFormat("es",{month:"long",year:"numeric"}),sv={lector:"Lector",contribuidor:"Contribuidor",revisor:"Revisor",admin:"Administrador"};function ye(e){return e?gd.format(new Date(e)):"—"}function Z(e){return e?av.format(new Date(e)):"—"}function se(e){let o=typeof e=="string"?/^(\d{4})-(\d{2})-(\d{2})$/.exec(e):null;return o?gd.format(new Date(Number(o[1]),Number(o[2])-1,Number(o[3]))):typeof e=="string"&&e?e:"—"}function Ar(e){return e?nv.format(new Date(e)):"—"}function hi(e){let[o,r]=e.split("-").map(Number);return o&&r?iv.format(new Date(o,r-1,1)):e}function Y(e,o,r){return`${e} ${e===1?o:r}`}function ta(e){return`Le ${e===1?"queda":"quedan"} ${Y(e,"código de respaldo","códigos de respaldo")}`}function $e(e){return e?e.slice(0,7):"—"}function $d(e){if(!e)return"—";if(!e.commit)return`kb-mcp ${e.kb_mcp}, sin commit que mostrar${e.problema?` (${e.problema})`:""}`;let o=e.sin_confirmar?`; ${Y(e.sin_confirmar,"archivo sin confirmar","archivos sin confirmar")}: lo que corre no es exactamente ese commit`:"";return`kb-mcp ${e.kb_mcp}, commit ${$e(e.commit)} (${e.rama?`rama ${e.rama}`:"sin rama"})${o}`}function to(e){return sv[e]??e}function nt(e){return e.service?`${to(e.role)} · cuenta de servicio`:to(e.role)}function Rr(e){return e.includes("*")?"Todos":e.join(", ")}function fd(e){return String(e).padStart(2,"0")}function it(e){let o=new Date(e);return`${o.getFullYear()}-${fd(o.getMonth()+1)}-${fd(o.getDate())}`}function bd(e){return new Date(`${e}T23:59:59`).toISOString()}var Ue=/^[A-Z]{3}-[A-Za-z0-9][A-Za-z0-9._-]{1,86}$/;var lv={proyecto:"Proyecto",indice:"Índice",modulo:"Módulo",opcion:"Opción",arquitectura:"Arquitectura",decision:"Decisión",conocimiento:"Conocimiento",fix:"Fix",funcionalidad:"Funcionalidad","opcion-nueva":"Opción nueva",documento:"Documento",usuario:"Usuario",propuesta:"Propuesta",tabla:"Tabla de la base de datos"};function Fe(e){return lv[e]??e}var _d={estado:["borrador","vigente","obsoleto","archivado"],verificacion:["pendiente","verificado","devuelta","no-verificable"],confidencialidad:["interna","restringida"],estado_proyecto:["activo","mantenimiento","retirado"],criticidad:["alta","media","baja"],clase:["manual","contrato","tecnico","acta","pruebas"],estado_decision:["propuesta","aceptada","reemplazada","rechazada"],subtipo:["patron","convencion","hallazgo","configuracion","guia","referencia"],estado_cambio:["reportado","en-analisis","resuelto","descartado"],severidad:["critica","alta","media","baja"]},dv={titulo:"Título",tipo:"Tipo",proyecto:"Proyecto",modulo:"Módulo",estado:"Estado",origen:"Origen",verificacion:"Verificación",verificado_por:"Verificado por",fecha_verificacion:"Fecha de verificación",confidencialidad:"Confidencialidad",creado:"Creado",creado_por:"Creado por",actualizado:"Actualizado",actualizado_por:"Actualizado por",aliases:"Alias",tags:"Etiquetas",fuentes:"Fuentes",afecta:"Afecta a",relacionados:"Relacionados",reemplaza:"Reemplaza a",reemplazada_por:"Reemplazada por",tablas:"Tablas de la base de datos",codigo:"Código",codigo_modulo:"Código del módulo",descripcion:"Descripción",familia:"Familia",tecnologias:"Tecnologías",repositorios:"Repositorios",estado_proyecto:"Estado del proyecto",responsables:"Responsables",responsable:"Responsable",rutas_codigo:"Rutas del código",artefactos:"Artefactos",dependencias:"Dependencias",integraciones:"Integraciones",roles:"Roles",estado_decision:"Estado de la decisión",ambito:"Ámbito",decisores:"Decisores",subtipo:"Subtipo",estado_cambio:"Estado del cambio",severidad:"Severidad",incidencia:"Incidencia",commits:"Commits",commits_en_rama:"Commits en la rama",repositorio:"Repositorio",rama:"Rama",fecha_resolucion:"Fecha de resolución",referencias:"Referencias",opcion:"Opción",fecha_creacion:"Fecha de creación",archivo:"Archivo",formato:"Formato",version:"Versión",sha256:"SHA-256",tamano_bytes:"Tamaño",fecha_documento:"Fecha del documento",area:"Área que lo usa",criticidad:"Criticidad",en_uso_desde:"En uso desde",clase:"Clase",revisar_el:"Revisar de nuevo el",revisor_titular:"Revisor titular",revisor_suplente:"Revisor suplente"};function Ze(e){let o=dv[e];if(o)return o;let r=e.replaceAll("_"," ");return r.charAt(0).toUpperCase()+r.slice(1)}var pv=new Set(["id","tipo","proyecto","origen","creado","creado_por","actualizado","actualizado_por","verificado_por","fecha_verificacion","aliases","titulo","titulo_generado","reemplazada_por"]),cv={documento:["archivo","formato","version","sha256","tamano_bytes"],modulo:["codigo_modulo"],proyecto:["codigo"],tabla:["nombre","esquema","clase","motor","prefijo","comentario","columnas","claves_primarias","claves_foraneas","generado_en"]},uv={usuario:"se edita desde Usuarios",propuesta:"se resuelve al revisarla",indice:"la genera el servidor con el proyecto"},vd=["repositorio","rama","commits","commits_en_rama","fecha_resolucion"],mv={fix:["severidad","incidencia","responsable",...vd],funcionalidad:["referencias","responsable",...vd],decision:["ambito","decisores"],proyecto:["familia","rama_principal","responsables","area","criticidad","en_uso_desde","revisor_titular","revisor_suplente"],modulo:["rutas_codigo","repositorio","rama_principal","responsables"],opcion:["artefactos","dependencias","integraciones","roles","responsables"],"opcion-nueva":["roles","responsable"],documento:["fecha_documento","clase","responsable","revisar_el"]},_i=["responsables","decisores","responsable","revisor_titular","revisor_suplente"],fv={descripcion:"longtext",tags:"list",fuentes:"list",tecnologias:"list",repositorios:"list",rutas_codigo:"list",artefactos:"list",dependencias:"list",integraciones:"list",roles:"list",commits:"list",referencias:"list",afecta:"links",relacionados:"links",reemplaza:"links",tablas:"links",responsables:"links",decisores:"links",incidencia:"text",responsable:"link",revisor_titular:"link",revisor_suplente:"link",rama_principal:"text",repositorio:"text",rama:"text",commits_en_rama:"boolean",ambito:"text",familia:"text",area:"text",en_uso_desde:"date",revisar_el:"date"},gv=["afecta","relacionados","reemplaza","tablas"];function yd(e){let o=e.filter(r=>_i.includes(r.name)&&(r.kind==="links"||r.kind==="link"));return[...gv.map(r=>({name:r,label:Ze(r),people:!1,single:!1})),...o.map(r=>({name:r.name,label:Ze(r.name),people:!0,single:r.kind==="link"}))]}function xd(e){return`[[${e}]]`}var yi=/^\[\[([^[\]|#]+)(?:#[^[\]|]*)?(?:\|([^[\]]*))?\]\]$/,$v=/^\d{4}-\d{2}-\d{2}$/;function Wo(e){return typeof e=="string"&&yi.test(e.trim())}function $o(e){return typeof e!="string"?void 0:yi.exec(e.trim())?.[1]?.trim()?.split("/").pop()?.split(" ")[0]||void 0}function st(e){return typeof e=="string"&&yi.exec(e.trim())?.[2]?.trim()||void 0}function wd(e){let o=$o(e.proyecto);return o?.startsWith("PRY-")?o.slice(4):void 0}var bv=/^[0-9a-f]{7,40}$/i,vv=/^(https?):\/\/(?:[^@/\s]+@)?([^/\s]+)\/(\S+?)(?:\.git)?\/*$/i,hv=/^ssh:\/\/(?:[^@/\s]+@)?([^/:\s]+)(?::\d+)?\/(\S+?)(?:\.git)?\/*$/i,_v=/^(?:[^@/\s]+@)?([^/:\s]+):(?!\/)(\S+?)(?:\.git)?\/*$/;function kd(e,o){if(typeof e!="string"||!bv.test(o))return;let r=e.trim(),t=vv.exec(r),n=t?void 0:hv.exec(r)??_v.exec(r),[i,s,l]=t?[t[1]?.toLowerCase(),t[2],t[3]]:["https",n?.[1],n?.[2]];return s&&l?`${i}://${s}/${l}/-/commit/${o.toLowerCase()}`:void 0}function xi(e,o){let r=e.repositorio;return typeof r=="string"&&r.trim()?r:Array.isArray(o)&&o.length===1&&typeof o[0]=="string"?o[0]:void 0}function wi(e){return uv[e]}function ki(e){return wi(e)===void 0}function yv(e,o){return pv.has(o)||o.startsWith("engram_")||(cv[e]??[]).includes(o)}function xv(e,o){let r=o===void 0||typeof o=="string";if(e in _d)return r?"choice":void 0;if(e.startsWith("fecha_"))return r?"date":void 0;let t=fv[e];if(t==="links")return o===void 0||Array.isArray(o)&&o.every(Wo)?"links":void 0;if(t==="link")return o===void 0||Wo(o)||o==="desconocido"?"link":void 0;if(t==="list")return o===void 0||Array.isArray(o)&&o.every(n=>typeof n=="string")?"list":void 0;if(t==="boolean")return o===void 0||typeof o=="boolean"?"boolean":void 0;if(t)return r?t:void 0;if(typeof o=="boolean")return"boolean";if(typeof o=="number")return"number";if(Array.isArray(o))return o.length&&o.every(Wo)?"links":o.every(n=>typeof n=="string")?"list":void 0;if(typeof o=="string")return Wo(o)?void 0:o.length>120?"longtext":"text"}function na(e,o,r={}){if(!ki(e))return[];let t=[...new Set([...Object.keys(o),...mv[e]??[],"tags"])],n=e==="modulo"?r.repositorios??[]:[],i=e==="proyecto"?r.areas??[]:[];return t.flatMap(s=>{if(yv(e,s))return[];let l=o[s];if(s==="area"&&i.length&&(l===void 0||typeof l=="string")){let d=typeof l=="string"&&!i.includes(l)?[l]:[];return[{name:s,label:Ze(s),kind:"choice",value:l,options:["",...d,...i]}]}if(s==="repositorio"&&n.length&&(l===void 0||typeof l=="string")){let d=typeof l=="string"&&!n.includes(l)?[l]:[];return[{name:s,label:Ze(s),kind:"choice",value:l,options:["",...d,...n]}]}let c=xv(s,l);if(!c)return[];let p={name:s,label:Ze(s),kind:c,value:l};if(c==="choice"){let d=_d[s],m=typeof l=="string"&&!d.includes(l)?[l]:[];p.options=[...l===void 0?[""]:[],...m,...d]}return[p]})}function ia({kind:e,value:o}){return e==="boolean"?o===!0:e==="links"?Array.isArray(o)?o.map(String):[]:e==="link"?Wo(o)?[String(o)]:[]:e==="list"?Array.isArray(o)?o.join(`
`):"":o==null?"":String(o)}function Ed(e){return e.split(`
`).map(o=>o.trim()).filter(Boolean)}function sa(e,o){let r={};for(let{name:t,kind:n}of e){let i=o[t];if(typeof i!="string")continue;let s=i.trim();if(n==="number"&&s&&!Number.isFinite(Number(s)))r[t]="Escriba un número.";else if(n==="date"&&s&&!$v.test(s))r[t]="Escriba la fecha como AAAA-MM-DD.";else if(n==="list"){let l=Ed(i);l.length>50?r[t]="Escriba hasta 50 elementos, uno por línea.":l.some(c=>c.length>500)&&(r[t]="Cada elemento tiene hasta 500 caracteres.")}else s.length>2e3&&(r[t]="Escriba hasta 2000 caracteres.")}return r}function hd(e,o){if(typeof o=="boolean")return o;if(e==="link")return Array.isArray(o)?o[0]??null:null;if(Array.isArray(o))return o;if(e==="list")return Ed(o);let r=o.trim();return r?e==="number"?Number(r):r:null}function Ei(e,o,r){return e.flatMap(({name:t,kind:n})=>{let i=r[t],s=o[t];if(i===void 0||s===void 0)return[];let l=hd(n,i);return JSON.stringify(l)===JSON.stringify(hd(n,s))?[]:[{op:"set_field",campo:t,valor:l}]})}var wv=/^(#{1,6})\s+(.+?)\s*#*\s*$/,kv=/^(`{3,}|~{3,})/;function Sd(e){let o=[],r;return e.forEach((t,n)=>{let i=kv.exec(t.trim())?.[1];if(i){r?i[0]===r[0]&&i.length>=r.length&&(r=void 0):r=i;return}if(r)return;let s=wv.exec(t);s&&o.push({title:s[2]??"",level:s[1]?.length??1,line:n})}),o}function aa(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").trim().toLowerCase()}function cr(e){let o=e.split(`
`),r=Sd(o);return r.map((t,n)=>({title:t.title,level:t.level,content:o.slice(t.line+1,r[n+1]?.line??o.length).join(`
`).trim()}))}function Cd(e){let o=cr(e).filter(r=>r.level>=2);return o.filter(r=>{let t=aa(r.title);return o.filter(i=>aa(i.title)===t).sort((i,s)=>i.level-s.level)[0]===r})}function Ad(e,o){return e.filter(r=>o[r.title]!==void 0&&o[r.title]!==r.content).reverse().map(r=>({op:"replace_section",seccion:r.title,contenido:o[r.title]??""}))}function Ev(e,o){let r=Sd(e),t=aa(o),n=r.filter(c=>c.level>1&&aa(c.title)===t).sort((c,p)=>c.level-p.level)[0];if(!n)return;let i=r.filter(c=>c.line>n.line),s=i.find(c=>c.level<=n.level)?.line??e.length,l=i.find(c=>c.line<s)?.line??s;return{line:n.line,own:l}}function Sv(e,o,r){let t=e.split(`
`),n=Ev(t,o),i=r.trim();return n?(t.splice(n.line+1,n.own-n.line-1,...i?["",i,""]:[""]),`${t.join(`
`).trim()}
`):`${[e.trim(),`## ${o.trim()}`,i].filter(Boolean).join(`

`)}
`}function Rd(e,o){return o.reduce((r,t)=>t.op==="replace_section"?Sv(r,t.seccion,t.contenido):r,e)}var Cv=8,Av=5,Si=2;function Ld(e){return!!(e.ctrlKey||e.metaKey)&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()==="k"}function lt(e){return e.trim().length>=Si}function Pd(e){return`/entries/search?${new URLSearchParams({q:e.trim(),limit:String(Cv)})}`}function Rv(e){return e.tipo==="proyecto"?`/proyectos/${e.proyecto??e.id.replace(/^PRY-/,"")}`:e.tipo==="documento"?`/documentos/${e.id}`:e.tipo==="propuesta"?`/propuestas/${e.id}`:`/entradas/${e.id}`}function Td(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase()}function Tv(e,o){let r=Td(o).split(/\s+/).filter(Boolean);return r.length?e.filter(t=>r.every(n=>Td(`${t.user} ${t.name}`).includes(n))).sort((t,n)=>+(n.active!==!1)-+(t.active!==!1)||t.user.localeCompare(n.user)).slice(0,Av).map(t=>({kind:"usuario",id:t.user,title:t.name||t.user,detail:`Usuario · ${t.user}`,path:`/usuarios/${t.user}`})):[]}function Dd(e,o,r){return[...e.map(t=>({kind:"entrada",id:t.id,title:t.titulo,detail:[Fe(t.tipo),t.proyecto,t.id].filter(Boolean).join(" · "),path:Rv(t)})),...Tv(o,r)]}function Id(e){return ce(e,"admin")}function Lv(e,o,r){return r?e<0?o===1?0:r-1:(e+o+r)%r:-1}function qd(e,{active:o,results:r,text:t,allPath:n}){if(e==="ArrowDown"||e==="ArrowUp")return{kind:"move",index:Lv(o,e==="ArrowDown"?1:-1,r.length)};if(e==="Escape")return{kind:"close"};if(e!=="Enter")return{kind:"none"};let i=r[o];return i?{kind:"go",path:i.path}:lt(t)?{kind:"go",path:n(t)}:{kind:"none"}}var Pv=250,Dv=[];function Bd(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase()}function Od({find:e,onGo:o,allPath:r,shortcuts:t=Dv}){let n=Pe(null),i=Pe(null),s=Pe(null),l=Pe(!1),[c,p]=b(!1),[d,m]=b(""),[g,u]=b([]),[f,h]=b(0),$=ho(Io,A=>A.pinned),v=[...[...d.trim()?[]:$.slice(0,4).map(A=>({group:"Fijados",label:A.titulo,path:`/proyectos/${A.codigo}`,detail:A.codigo})),...t.filter(A=>Bd(A.label).includes(Bd(d.trim())))].map(A=>({kind:"atajo",id:A.path,title:A.label,detail:A.detail??"",path:A.path,group:A.group})),...g.map(A=>({...A,group:A.kind==="usuario"?"Personas":"En la base"}))],[k,C]=b(!1),[y,E]=b(void 0);G(()=>{let A=P=>{Ld(P)&&(P.preventDefault(),p(!0))};return document.addEventListener("keydown",A),()=>document.removeEventListener("keydown",A)},[]),G(()=>{let A=n.current;A&&(c&&!A.open&&(A.showModal(),i.current?.select()),!c&&A.open&&(A.close(),l.current&&s.current?.focus()),l.current=!1)},[c]),G(()=>{if(!c||!lt(d)){u([]),h(0),C(!1);return}let A=!1;C(!0);let P=setTimeout(async()=>{try{let X=await e(d);if(A)return;u(X),h(0),E(void 0)}catch(X){A||E(De(X).title)}finally{A||C(!1)}},Pv);return()=>{A=!0,clearTimeout(P)}},[d,c]),G(()=>{c&&document.getElementById(`kb-buscar-${f}`)?.scrollIntoView({block:"nearest"})},[f,c]);let B=()=>{l.current=!0,p(!1)},M=A=>{p(!1),m(""),o(A)},O=A=>{let P=qd(A.key,{active:f,results:v,text:d,allPath:r});P.kind!=="none"&&(A.preventDefault(),P.kind==="move"?h(P.index):P.kind==="go"?M(P.path):B())},L=A=>{A.preventDefault(),B()},Q=A=>{A.target===n.current&&B()},S=lt(d)?k?"Buscando…":y||(g.length?`${Y(g.length,"resultado","resultados")}: las flechas eligen uno y Enter lo abre.`:`Nada coincide con «${d.trim()}». Pruebe con otras palabras, o con los filtros de Entradas.`):`Escriba al menos ${Si} letras para buscar en la base, o elija a dónde ir.`;return a`<button ref=${s} type="button" class="flex items-center gap-2 h-8.5 w-full px-3 border rounded-full border-linea bg-superficie text-tenue text-start shadow-suave transition-colors max-[40rem]:justify-center max-[40rem]:px-0 focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-accion hover:border-control hover:bg-hundido" aria-haspopup="dialog" onClick=${()=>p(!0)}>
      <${Ae} name="buscar" />
      <span class="flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap max-[40rem]:hidden">Buscar o ir a…</span>
      <kbd class="px-1.5 border [border-radius:0.25rem] border-linea bg-hundido text-nota font-sans whitespace-nowrap text-suave max-[40rem]:hidden">Ctrl K</kbd>
    </button>
    <dialog ref=${n} class="group/palette max-w-xl p-0 overflow-hidden border rounded-xl border-linea bg-superficie text-tinta shadow-alta [width:calc(100%_-_2rem)] [&:modal]:m-auto backdrop:bg-velo open:animate-cae backdrop:animate-[aparece_0.18s_var(--ease-suave)_both]" aria-labelledby="kb-buscar-titulo" onCancel=${L} onClick=${Q}>
      <div class="group/dialog-body grid gap-3.5 group-[&]/palette:gap-0">
        <h2 id="kb-buscar-titulo" class="sr-only">Buscar en la base</h2>
        <div class="flex items-center gap-2 w-full h-11 max-w-none px-4 border-0 border-b rounded-none border-linea bg-superficie text-tenue text-lectura shadow-suave transition-colors group-[&]/listing-tools:max-w-72 focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-accion hover:border-control focus-within:outline-none focus-within:border-accion">
          <${Ae} name="buscar" />
          <label class="sr-only" for="kb-buscar">Entradas, proyectos, módulos, documentos o usuarios</label>
          <input
            ref=${i}
            id="kb-buscar"
            class="flex-1 min-w-0 border-0 outline-none bg-transparent text-tinta placeholder:text-tenue"
            type="search"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded=${v.length>0?"true":"false"}
            aria-controls="kb-buscar-resultados"
            aria-activedescendant=${f>=0?`kb-buscar-${f}`:void 0}
            aria-describedby="kb-buscar-estado"
            value=${d}
            onInput=${A=>m(A.currentTarget.value)}
            onKeyDown=${O}
            placeholder="Entradas, proyectos, módulos, documentos…"
            maxlength="500"
            autocomplete="off"
          />
        </div>
        <p id="kb-buscar-estado" class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${S}</p>
        <ul id="kb-buscar-resultados" class="grid px-2 pb-2 list-none overflow-y-auto [max-height:50vh] empty:hidden" role="listbox" aria-label="Resultados">
          ${v.map((A,P)=>a`${A.group!==v[P-1]?.group?a`<li class="px-2 pt-2 pb-1 text-nota text-tenue" role="presentation" key=${`g-${A.group}`}>${A.group}</li>`:null}<li
              key=${`${A.kind}-${A.id}`}
              id=${`kb-buscar-${P}`}
              role="option"
              aria-selected=${P===f?"true":"false"}
              class=${P===f?"group/palette-result-active":""}
            >
              <a class="grid px-2.5 py-1.5 rounded-lg text-tinta no-underline group-[&]/palette-result-active:bg-accion-tenue hover:text-tinta" href=${Ve} tabindex="-1" onClick=${X=>{X.preventDefault(),M(A.path)}} onMouseEnter=${()=>h(P)}>
                <span class="wrap-anywhere font-medium">${A.title}</span>
                ${A.detail?a`<span class="wrap-anywhere text-nota text-suave">${A.detail}</span>`:null}
              </a>
            </li>`)}
        </ul>
        <div class="group/actions flex flex-wrap items-center gap-2 justify-end group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${_} variant="ghost" onClick=${B}>Cerrar<//>
          <${_} variant="secondary" disabled=${!lt(d)} onClick=${()=>M(r(d))}>Ver todos en Entradas<//>
        </div>
      </div>
    </dialog>`}var Iv=[{path:"/propuestas",field:"propuestas_pendientes",one:"pendiente",many:"pendientes"},{path:"/verificacion",field:"conocimiento_por_verificar",one:"por verificar",many:"por verificar"}];function Nd(e,o=""){return(e.trim()||o.trim()).split(/\s+/).filter(Boolean).slice(0,2).map(t=>t[0]??"").join("").toUpperCase()}function Ci(e){let o={};if(!e)return o;for(let{path:t,field:n,one:i,many:s}of Iv){let l=e[n];typeof l=="number"&&l>0&&(o[t]={value:l,text:`${l} ${l===1?i:s}`})}let r=e.catalogo_por_aceptar;if(typeof r=="number"&&r>0){let t=o["/verificacion"],n=`${r} de catálogo por aceptar`;o["/verificacion"]=t?{...t,second:r,text:`${t.text}; ${n}`}:{value:0,second:r,text:n}}return o}function Md(e){return Do("/entradas",{q:e.trim()})}function qv(e){return/\[\[USR-([^|\]]+)/.exec(String(e??""))?.[1]}function jd(e,o,r){let t=o?o.propuestas.filter(n=>qv(n.solicitante)===r).length:0;return Ci({...e?.por_clase?.conocimiento!==void 0?{conocimiento_por_verificar:e.por_clase.conocimiento}:{},...e?.por_clase?.catalogo!==void 0?{catalogo_por_aceptar:e.por_clase.catalogo}:{},...o?{propuestas_pendientes:o.total-t}:{}})}var Bv=["[--tono:255]","[--tono:25]","[--tono:300]","[--tono:165]","[--tono:75]","[--tono:350]","[--tono:215]","[--tono:130]"];function Fd(e){let o=2166136261;for(let r of e)o=Math.imul(o^r.charCodeAt(0),16777619)>>>0;return Bv[(o>>>5)%8]??"[--tono:255]"}var Ov={sm:"inline-grid place-items-center w-6.5 h-6.5 rounded-full [background:oklch(0.935_0.022_var(--tono))] font-semibold text-[0.625rem] shrink-0 [color:oklch(0.4_0.075_var(--tono))] in-[[data-tema=oscuro]]:[background:oklch(0.34_0.042_var(--tono))] in-[[data-tema=oscuro]]:[color:oklch(0.91_0.035_var(--tono))]",md:"inline-grid place-items-center w-8 h-8 rounded-full [background:oklch(0.935_0.022_var(--tono))] text-nota font-semibold shrink-0 [color:oklch(0.4_0.075_var(--tono))] in-[[data-tema=oscuro]]:[background:oklch(0.34_0.042_var(--tono))] in-[[data-tema=oscuro]]:[color:oklch(0.91_0.035_var(--tono))]",lg:"inline-grid place-items-center w-12 h-12 rounded-full [background:oklch(0.935_0.022_var(--tono))] font-semibold text-destacado shrink-0 [color:oklch(0.4_0.075_var(--tono))] in-[[data-tema=oscuro]]:[background:oklch(0.34_0.042_var(--tono))] in-[[data-tema=oscuro]]:[color:oklch(0.91_0.035_var(--tono))]"},zd={sm:"inline-grid place-items-center w-6.5 h-6.5 rounded-lg [background:oklch(0.935_0.022_var(--tono))] font-semibold text-[0.625rem] shrink-0 [color:oklch(0.4_0.075_var(--tono))] in-[[data-tema=oscuro]]:[background:oklch(0.34_0.042_var(--tono))] in-[[data-tema=oscuro]]:[color:oklch(0.91_0.035_var(--tono))]",md:"inline-grid place-items-center w-8 h-8 rounded-lg [background:oklch(0.935_0.022_var(--tono))] text-nota font-semibold shrink-0 [color:oklch(0.4_0.075_var(--tono))] in-[[data-tema=oscuro]]:[background:oklch(0.34_0.042_var(--tono))] in-[[data-tema=oscuro]]:[color:oklch(0.91_0.035_var(--tono))]",lg:"inline-grid place-items-center w-12 h-12 rounded-xl [background:oklch(0.935_0.022_var(--tono))] font-semibold text-destacado shrink-0 [color:oklch(0.4_0.075_var(--tono))] in-[[data-tema=oscuro]]:[background:oklch(0.34_0.042_var(--tono))] in-[[data-tema=oscuro]]:[color:oklch(0.91_0.035_var(--tono))]"};function Yo({name:e,user:o="",size:r="md"}){return a`<span class=${`${Ov[r]} ${Fd(o||e)}`} aria-hidden="true">${Nd(e,o)}</span>`}function Tr({code:e,family:o="",size:r="md"}){return a`<span class=${`${zd[r]} ${Fd(o||e)}`} aria-hidden="true">${e.slice(0,2)}</span>`}var Nv={fix:["arreglo","[--tono:25]"],funcionalidad:["brillo","[--tono:250]"],decision:["decision","[--tono:300]"],conocimiento:["idea","[--tono:80]"],documento:["documentos","[--tono:40]"],modulo:["caja","[--tono:200]"],opcion:["opcion","[--tono:220]"],"opcion-nueva":["brillo","[--tono:190]"],arquitectura:["capas","[--tono:275]"],proyecto:["proyectos","[--tono:255]"],tabla:["tabla","[--tono:230]"],usuario:["usuarios","[--tono:345]"],propuesta:["propuestas","[--tono:65]"],indice:["entradas","[--tono:270]"]};function Ao({type:e,size:o="md"}){let[r,t]=Nv[e]??["entradas","[--tono:270]"];return a`<span class=${`${zd[o]} ${t}`} aria-hidden="true"><${Ae} name=${r} size=${o==="lg"?22:15} /></span>`}function la({size:e=26}){return a`<svg width=${e} height=${e} viewBox="0 0 34 34" aria-hidden="true" class="shrink-0 group-[[aria-current=page]]/shell-link:text-sol group-[&]/shell-link:opacity-80 group-[[aria-current=page]]/shell-link:opacity-100">
    <path d="M3 9a3 3 0 0 1 3-3h7l3 4h12a3 3 0 0 1 3 3v13a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z" fill="var(--sol)" />
    <path d="M11 19.5l4.5 4.5 8-8.5" fill="none" stroke="#5a3d00" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
  </svg>`}function Ud(){return a` <span class="hidden px-1.5 border rounded-full border-marca/60 bg-marca-tenue leading-4 font-medium text-[0.6875rem] text-aviso in-[:root[data-mejoras=si]]:inline-block">Nuevo</span>`}function Vd({idPrefix:e,groups:o,counts:r={},isCurrent:t,userName:n,userId:i,roleName:s,onSignOut:l,onAccount:c,onClose:p,folded:d=!1,onFold:m,pinned:g=[]}){return a`<div class="group/side flex flex-col gap-3 min-h-full px-2.5 pt-3 pb-2.5 text-nav-texto [&_:focus-visible]:outline-sol" data-plegado=${d?"":void 0}>
    <div class="flex items-center justify-between gap-2 px-1.5 group-[[data-plegado]]/side:flex-col group-[[data-plegado]]/side:px-0">
      <p class="flex items-center gap-2.5 min-w-0">
        <${la} />
        <span class="group-[[data-plegado]]/side:hidden"><span class="block leading-4.5 font-titulo text-[0.9375rem] text-nav-fuerte">Base de conocimiento</span><span class="block text-nota leading-4 text-nav-texto">Administración</span></span>
      </p>
      ${p?a`<button type="button" class="inline-flex items-center justify-center w-8 h-8 border-0 rounded-lg bg-transparent text-nav-texto hover:bg-nav-pasa hover:text-nav-fuerte" aria-label="Cerrar el menú" onClick=${p}>
              <${Ae} name="cerrar" size=${20} />
            </button>`:a`<button type="button" class="inline-flex items-center justify-center w-8 h-8 border-0 rounded-lg bg-transparent text-nav-texto max-[59.99rem]:hidden hover:bg-nav-pasa hover:text-nav-fuerte" aria-label=${d?"Mostrar los nombres del menú":"Plegar el menú"} title=${d?"Mostrar los nombres":"Plegar"} onClick=${m}><${Ae} name=${d?"desplegar":"plegar"} /></button>`}
    </div>
    <nav class="grid flex-1 content-start gap-3 [grid-template-columns:minmax(0,_1fr)] [&_ul]:grid [&_ul]:gap-0.5 [&_ul]:p-0 [&_ul]:list-none [&_ul]:[grid-template-columns:minmax(0,_1fr)]" aria-label="Secciones">
      ${o.map((u,f)=>a`<div class="" key=${u.group??`grupo-${f}`}>
          ${u.group?a`<p class="mb-1 px-2.5 text-nota font-medium text-sol group-[[data-plegado]]/side:h-px group-[[data-plegado]]/side:mx-2 group-[[data-plegado]]/side:mb-1 group-[[data-plegado]]/side:p-0 group-[[data-plegado]]/side:overflow-hidden group-[[data-plegado]]/side:text-transparent group-[[data-plegado]]/side:[background-color:rgb(255_255_255_/_16%)]" id=${`${e}-grupo-${f}`}>${u.group}</p>`:null}
          <ul aria-labelledby=${u.group?`${e}-grupo-${f}`:void 0}>
            ${u.items.map(h=>{let $=r[h.path];return a`<li key=${h.path}>
                <a
                  class="group/shell-link relative flex items-center gap-2.5 min-h-8 px-2.5 py-1 rounded-lg text-nav-texto no-underline transition-colors duration-200 group-[[data-plegado]]/side:justify-center group-[[data-plegado]]/side:min-h-9 group-[[data-plegado]]/side:px-0 hover:bg-nav-pasa hover:text-nav-fuerte [&[aria-current=page]]:font-semibold [&[aria-current=page]]:text-nav-fuerte [&[aria-current=page]]:[background-color:var(--nav-activo)]"
                  data-seccion=${h.path.slice(1)||"inicio"}
                  href=${Ve}
                  title=${d?h.label:void 0}
                  onClick=${Je(h.path)}
                  aria-current=${t(h.path)?"page":void 0}
                  aria-label=${$?`${h.label}, ${$.text}`:void 0}
                >
                  ${h.icon?a`<${Ae} name=${h.icon} />`:null}
                  <span class="flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap group-[[data-plegado]]/side:hidden">${h.label}</span>
                  ${$&&$.value>0?a`<span key=${$.value} class="min-w-5 px-1.5 rounded-full bg-marca text-nota font-semibold tabular-nums text-center text-marca-tinta animate-salta group-[[data-plegado]]/side:absolute group-[[data-plegado]]/side:-top-0.5 group-[[data-plegado]]/side:right-0 group-[[data-plegado]]/side:min-w-4 group-[[data-plegado]]/side:px-1 group-[[data-plegado]]/side:leading-4 group-[[data-plegado]]/side:text-[0.6875rem]" aria-hidden="true">${$.value}</span>`:null}
                  ${$?.second?a`<span class="min-w-5 px-1.5 rounded-full border border-current/30 bg-transparent text-nota tabular-nums text-center font-normal text-inherit animate-salta group-[[data-plegado]]/side:absolute group-[[data-plegado]]/side:-top-0.5 group-[[data-plegado]]/side:right-0 group-[[data-plegado]]/side:hidden group-[[data-plegado]]/side:min-w-4 group-[[data-plegado]]/side:px-1 group-[[data-plegado]]/side:leading-4 group-[[data-plegado]]/side:text-[0.6875rem]" aria-hidden="true">${$.second}</span>`:null}
                </a>
              </li>`})}
          </ul>
        </div>`)}
      ${g.length&&o.length?a`<div class="group-[[data-plegado]]/side:hidden">
              <p class="mb-1 px-2.5 text-nota font-medium text-sol group-[[data-plegado]]/side:h-px group-[[data-plegado]]/side:mx-2 group-[[data-plegado]]/side:mb-1 group-[[data-plegado]]/side:p-0 group-[[data-plegado]]/side:overflow-hidden group-[[data-plegado]]/side:text-transparent group-[[data-plegado]]/side:[background-color:rgb(255_255_255_/_16%)]" id=${`${e}-fijados`}>Proyectos fijados<${Ud} /></p>
              <ul aria-labelledby=${`${e}-fijados`}>
                ${g.slice(0,6).map(u=>a`<li key=${u.codigo}><a class="group/shell-link relative flex items-center gap-2.5 min-h-8 px-2.5 py-1 rounded-lg text-nav-texto no-underline transition-colors duration-200 group-[[data-plegado]]/side:justify-center group-[[data-plegado]]/side:min-h-9 group-[[data-plegado]]/side:px-0 hover:bg-nav-pasa hover:text-nav-fuerte [&[aria-current=page]]:font-semibold [&[aria-current=page]]:text-nav-fuerte [&[aria-current=page]]:[background-color:var(--nav-activo)]" href=${Ve} onClick=${Je(`/proyectos/${u.codigo}`)} title=${u.titulo}><${Tr} code=${u.codigo} family=${u.familia} size="sm" /><span class="flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap group-[[data-plegado]]/side:hidden">${u.titulo}</span></a></li>`)}
              </ul>
            </div>`:null}
    </nav>
    <div class="group/shell-user flex flex-wrap items-center gap-x-2 gap-y-1 px-1.5 pt-2.5 border-t [border-color:rgb(255_255_255_/_16%)] group-[[data-plegado]]/side:justify-center group-[[data-plegado]]/side:px-0">
      <${Yo} name=${n} user=${i} />
      <span class="grid flex-1 min-w-0 group-[[data-plegado]]/side:hidden">
        <span class="overflow-hidden text-cuerpo font-semibold text-ellipsis whitespace-nowrap text-nav-fuerte">${n}</span>
        <span class="overflow-hidden text-nota text-ellipsis whitespace-nowrap text-nav-texto">${s}, ${i}</span>
      </span>
      <span class="flex gap-1 w-full group-[[data-plegado]]/side:hidden">${c?a`<${_} variant="ghost" onClick=${c}>Mi cuenta<//>`:null}
      <${_} variant="ghost" onClick=${l}>Salir<//></span>
    </div>
  </div>`}var Mv="Panel de administración";function da(e){G(()=>{document.title=`${e} · ${Mv}`},[e])}var jv=[64,81,98,115,132,149,166,183,200,217,234,251,268];function Hd(){return a`<g fill="none" stroke="currentColor" stroke-width=".8">${jv.map(e=>a`<circle key=${e} cx="262" cy="196" r=${e} />`)}</g>`}function Gd(){return a`<svg viewBox="0 0 380 170" aria-hidden="true">${Hd()}</svg>`}function Kd(){return a`<svg class="group/escena right-0 bottom-0 h-full w-auto overflow-visible absolute! [max-width:48%] max-sm:hidden" viewBox="0 0 380 170" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
    <g class="text-sol opacity-26">${Hd()}</g>
    <g class="[--d:0s] group-[&]/escena:animate-[sube-hoja_0.7s_var(--d,_0s)_var(--ease-suave)_both]"><g transform="rotate(-9 200 170)"><rect x="142" y="42" width="106" height="150" rx="3" fill="color-mix(in oklab, var(--brillo) 62%, var(--menu-2))" /><path d="M156 62h44M156 74h70" stroke="#fff" stroke-opacity=".28" stroke-width="2.5" stroke-linecap="round" /></g></g>
    <g class="[--d:.1s] group-[&]/escena:animate-[sube-hoja_0.7s_var(--d,_0s)_var(--ease-suave)_both]"><g transform="rotate(8 300 180)"><rect x="240" y="38" width="106" height="150" rx="3" fill="var(--sol)" /><path d="M306 58h26M288 70h44" stroke="var(--marca-tinta)" stroke-opacity=".3" stroke-width="2.5" stroke-linecap="round" /></g></g>
    <g class="[--d:.2s] group-[&]/escena:animate-[sube-hoja_0.7s_var(--d,_0s)_var(--ease-suave)_both]"><rect x="186" y="24" width="116" height="160" rx="3" fill="var(--marfil)" /><path d="M202 46h52" stroke="var(--menu-2)" stroke-width="4" stroke-linecap="round" /><path d="M202 58h84" stroke="var(--marca)" stroke-width="1" /><path d="M202 72h84M202 82h76M202 92h84M202 102h58" stroke="var(--menu-2)" stroke-opacity=".2" stroke-width="2.5" stroke-linecap="round" /><path d="M202 156v-14M213 156v-24M224 156v-19M235 156v-32" stroke="var(--brillo)" stroke-width="5" /><path d="M200 157h42" stroke="var(--menu-2)" stroke-opacity=".35" /></g>
    <g class="[transform-box:fill-box] [transform-origin:center] animate-[sello_0.5s_0.7s_var(--ease-suave)_both]"><path d="M270 138l-7 30 10-5 7 8 5-30zM290 138l8 30-10-5-7 8-5-30z" fill="color-mix(in oklab, var(--marca) 82%, black)" /><path d="M302.5 124Q306.6 128.7 301.1 131.7Q303.4 137.5 297.2 138.5Q297.4 144.7 291.2 143.5Q289.2 149.4 283.9 146.2Q280 151 276.1 146.2Q270.8 149.4 268.8 143.5Q262.6 144.7 262.8 138.5Q256.6 137.5 258.9 131.7Q253.4 128.7 257.5 124Q253.4 119.3 258.9 116.3Q256.6 110.5 262.8 109.5Q262.6 103.3 268.8 104.5Q270.8 98.6 276.1 101.8Q280 97 283.9 101.8Q289.2 98.6 291.2 104.5Q297.4 103.3 297.2 109.5Q303.4 110.5 301.1 116.3Q306.6 119.3 302.5 124z" fill="var(--marca)" /><circle cx="280" cy="124" r="17.5" fill="none" stroke="var(--marfil)" stroke-opacity=".75" /><path d="M272 124.5l5.5 5.5 10.5-11.5" fill="none" stroke="var(--marfil)" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" /></g>
  </svg>`}function Qd(){return a`<svg width="92" height="70" viewBox="0 0 120 90" aria-hidden="true"><path d="M14 26a8 8 0 0 1 8-8h22l9 10h38a8 8 0 0 1 8 8v34a8 8 0 0 1-8 8H22a8 8 0 0 1-8-8z" fill="var(--compa)" /><rect x="28" y="30" width="58" height="40" rx="6" fill="var(--superficie)" stroke="var(--linea)" /><path d="M9 48a7 7 0 0 1 7-6h81a7 7 0 0 1 7 8l-4 21a8 8 0 0 1-8 7H21a8 8 0 0 1-8-7z" fill="color-mix(in oklab, var(--s1) 22%, var(--superficie))" /><circle cx="86" cy="52" r="15" fill="var(--superficie)" stroke="var(--accion)" stroke-width="5" /><path d="M97 63l11 11" stroke="var(--accion)" stroke-width="7" stroke-linecap="round" /></svg>`}var ao="pagina-titulo",Fv=new Set(["proyectos","documentos","entradas","propuestas","verificacion","usuarios","auditoria","salud","grafos","indicadores","servidor"]);function J({title:e,description:o,badges:r,meta:t,help:n,actions:i,mark:s,cover:l,children:c}){da(e);let p=go().split("?")[0]?.split("/")[1]??"",d=Fv.has(p)?p:p==="cuenta"?"usuarios":"inicio";return a`<section class="max-w-6xl mx-auto [container-type:inline-size] animate-[aparece_0.18s_var(--ease-suave)_both]">
    <header class=${l?"group/page-header group/page-header-portada relative flex flex-wrap items-center gap-x-3.5 gap-y-3 min-h-38 mb-4 px-6 py-5 [overflow:clip] rounded-xl border-linea/70 border-0 [background:radial-gradient(26rem_16rem_at_84%_0,_var(--brillo),_transparent_74%),_linear-gradient(100deg,_var(--menu-1),_var(--menu-2))] text-white [box-shadow:var(--sombra)] [:where(&>*)]:relative supports-[color:color-mix(in_lab,_red,_red)]:[background:radial-gradient(26rem_16rem_at_84%_0,_color-mix(in_oklab,_var(--brillo)_34%,_transparent),_transparent_74%),_linear-gradient(100deg,_var(--menu-1),_var(--menu-2))]":"group/page-header relative flex flex-wrap items-center gap-x-3.5 gap-y-3 mb-4 px-4.5 py-3.5 [overflow:clip] border rounded-xl border-linea/70 [background:linear-gradient(100deg,_var(--accion-tenue),_var(--superficie)_46%,_var(--compa))] [:where(&>*)]:relative"} data-portada=${l?"":void 0}>
      ${l?null:a`<span class="top-0 right-0 h-full w-88 overflow-hidden text-marca pointer-events-none absolute! [max-width:60%] opacity-55 [mask-image:linear-gradient(to_left,_black_25%,_transparent)] [&_svg]:absolute [&_svg]:right-0 [&_svg]:bottom-0 [&_svg]:h-42.5 [&_svg]:w-95 [&_svg]:max-w-none" aria-hidden="true"><${Gd} /></span>`}
      ${l?null:s??a`<span class="grid place-items-center self-start w-10.5 h-10.5 rounded-lg bg-s1 text-marfil shrink-0" aria-hidden="true"><${Ae} name=${d} size=${22} /></span>`}
      <div class="grid [flex:1_1_12rem] gap-0.5 min-w-0 sm:[flex:1_1_18rem] [&&]:group-[&]/page-header-portada:[flex:0_1_100%] [&&]:group-[&]/page-header-portada:sm:[padding-right:46%]">
        <div class="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
          <${D} id=${ao} focusable>${e}<//>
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
    <div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">${c}</div>
  </section>`}function zv(e){e.preventDefault(),oa(document,ao)}function Wd({groups:e,crumbs:o=[],counts:r={},creates:t=[],current:n,userName:i,userId:s,roleName:l,notice:c,search:p,theme:d,onTheme:m,onSignOut:g,onAccount:u,unread:f=0,children:h}){let $=n.split("?")[0]??n,w=O=>O==="/"?$==="/":$===O||$.startsWith(`${O}/`),v=Pe(null),k=Pe(null),C=()=>{v.current?.open&&v.current.close()};G(C,[n]);let y=ho(Io,O=>O.folded),E=ho(Io,O=>O.pinned),B=(O,L)=>a`<${Vd}
      idPrefix=${O}
      groups=${e}
      counts=${r}
      isCurrent=${w}
      userName=${i}
      userId=${s}
      roleName=${l}
      onSignOut=${g}
      onAccount=${u}
      onClose=${L}
      folded=${y&&!L}
      onFold=${cd}
      pinned=${E}
    />`,M=[...e.flatMap(O=>O.items.map(L=>({group:"Ir a",label:L.label,path:L.path}))),...t.map(O=>({group:"Crear",...O}))];return a`<div class="grid min-h-dvh [grid-template:'side_topbar'_3.25rem_'side_notice'_auto_'side_main'_1fr_/_14.25rem_minmax(0,_1fr)] print:block [&[data-menu=plegado]]:[grid-template-columns:4.5rem_minmax(0,_1fr)] max-[59.99rem]:[grid-template:'topbar'_3.25rem_'notice'_auto_'main'_1fr_/_minmax(0,_1fr)] max-[59.99rem]:[&[data-menu=plegado]]:[grid-template:'topbar'_3.25rem_'notice'_auto_'main'_1fr_/_minmax(0,_1fr)]" data-menu=${y?"plegado":void 0}>
    <a href=${Ve} class="fixed top-3 left-3 z-50 px-3 py-2 rounded-lg bg-superficie font-semibold text-accion shadow-alta -translate-y-24 focus:translate-y-0 print:hidden" onClick=${zv}>Saltar al contenido</a>
    <aside class="sticky top-2.5 m-2.5 mr-0 overflow-y-auto rounded-xl [background:linear-gradient(175deg,_var(--menu-2),_var(--menu-1)_70%)] shadow-alta [height:calc(100dvh_-_1.25rem)] [grid-area:side] max-[59.99rem]:hidden print:hidden!">${B("nav",void 0)}</aside>
    <dialog
      class="h-dvh max-w-none m-0 p-0 overflow-y-auto border-0 [border-top-right-radius:var(--radius-xl)] [border-bottom-right-radius:var(--radius-xl)] [background:linear-gradient(170deg,_var(--menu-2),_var(--menu-1)_62%)] [max-height:none] [width:min(16rem,_86vw)] backdrop:bg-velo open:animate-[cajon_0.22s_var(--ease-suave)_both]"
      id="kb-menu"
      aria-label="Menú"
      ref=${v}
      onClick=${O=>{O.target===O.currentTarget&&C()}}
      onClose=${()=>k.current?.focus()}
    >
      ${B("menu",C)}
    </dialog>
    <header class="sticky top-0 z-20 flex items-center gap-2 px-5 bg-fondo/75 backdrop-blur-md [grid-area:topbar] max-[40rem]:gap-1.5 max-[59.99rem]:px-4 max-[40rem]:px-3 print:hidden!">
      <button
        type="button"
        class="hidden items-center gap-2 min-h-8.5 px-2.5 border rounded-lg border-linea bg-transparent font-semibold shrink-0 max-[59.99rem]:inline-flex max-[40rem]:justify-center max-[40rem]:w-9 max-[40rem]:px-0 hover:bg-hundido"
        aria-label="Menú"
        aria-haspopup="dialog"
        aria-controls="kb-menu"
        ref=${k}
        onClick=${()=>v.current?.showModal()}
      >
        <${Ae} name="menu" size=${20} />
        <span class="max-[40rem]:hidden">Menú</span>
      </button>
      ${o.length?a`<nav class="flex-1 min-w-0 max-[59.99rem]:[&_li:not(:last-child)]:hidden max-[59.99rem]:[&_li::before]:hidden max-[79.99rem]:[&_li:not(:nth-last-child(-n+2))]:hidden max-[79.99rem]:[&_li:nth-last-child(2)::before]:hidden [&_ol]:flex [&_ol]:items-center [&_ol]:gap-1.5 [&_li]:inline-flex [&_li]:items-center [&_li]:gap-1.5 [&_li]:last:[flex-shrink:1] [&_li+li::before]:[content:var(--texto-barra)] [&_li]:last:min-w-0 [&_ol]:p-0 [&_ol]:list-none [&_ol]:overflow-hidden [&_[aria-current=page]]:overflow-hidden [&_ol]:text-nota [&_ol]:whitespace-nowrap [&_li]:text-tenue [&_li+li::before]:text-linea [&_a]:text-suave [&_a]:no-underline [&_a]:hover:text-accion [&_a]:hover:underline [&_[aria-current=page]]:font-semibold [&_[aria-current=page]]:text-ellipsis [&_[aria-current=page]]:whitespace-nowrap [&_[aria-current=page]]:text-tinta [&_li]:shrink-0" aria-label="Migas">
              <ol>
                ${o.map((O,L)=>a`<li key=${`${L}-${O.label}`}>
                    ${L===o.length-1?a`<span aria-current="page">${O.label}</span>`:O.to?a`<a href=${Ve} onClick=${Je(O.to)}>${O.label}</a>`:a`<span>${O.label}</span>`}
                  </li>`)}
              </ol>
            </nav>`:a`<span class="flex-1 min-w-0 max-[59.99rem]:[&_li:not(:last-child)]:hidden max-[59.99rem]:[&_li::before]:hidden max-[79.99rem]:[&_li:not(:nth-last-child(-n+2))]:hidden max-[79.99rem]:[&_li:nth-last-child(2)::before]:hidden [&_ol]:flex [&_ol]:items-center [&_ol]:gap-1.5 [&_li]:inline-flex [&_li]:items-center [&_li]:gap-1.5 [&_li]:last:[flex-shrink:1] [&_li+li::before]:[content:var(--texto-barra)] [&_li]:last:min-w-0 [&_ol]:p-0 [&_ol]:list-none [&_ol]:overflow-hidden [&_[aria-current=page]]:overflow-hidden [&_ol]:text-nota [&_ol]:whitespace-nowrap [&_li]:text-tenue [&_li+li::before]:text-linea [&_a]:text-suave [&_a]:no-underline [&_a]:hover:text-accion [&_a]:hover:underline [&_[aria-current=page]]:font-semibold [&_[aria-current=page]]:text-ellipsis [&_[aria-current=page]]:whitespace-nowrap [&_[aria-current=page]]:text-tinta [&_li]:shrink-0"></span>`}
      <div class="flex [flex-shrink:1] w-full max-w-68 min-w-9 ml-auto max-[40rem]:justify-center max-[40rem]:w-9 max-[40rem]:px-0" role="search" aria-label="Buscar en la base">
        <${Od} find=${p.find} onGo=${p.onGo} allPath=${p.allPath} shortcuts=${M} />
      </div>
      <${ra} id="menu-crear" label="Crear" icon="crear" items=${t.map(O=>({key:O.path,label:O.label,to:O.path}))} />
      <a
        href=${Ve}
        onClick=${Je("/avisos")}
        class="relative inline-flex items-center justify-center h-7.5 w-7.5 border border-transparent rounded-md bg-transparent text-tenue transition-colors hover:text-tinta shrink-0"
        aria-label=${f?`Avisos: ${f} sin leer`:"Avisos"}
        aria-current=${n==="/avisos"?"page":void 0}
      >
        <${Ae} name="campana" size=${18} />
        ${f?a`<span key=${f} class="absolute -top-0.5 right-0 min-w-4 px-1 rounded-full bg-marca leading-4 text-[0.6875rem] font-semibold tabular-nums text-center text-marca-tinta animate-salta" aria-hidden="true">${f>99?"99+":f}</span>`:null}
      </a>
      <${md} value=${d} onChange=${m} />
    </header>
    ${c?a`<div class="group/banner-warn py-2.5 px-5 border-t-0 border-x-0 rounded-none bg-aviso-tenue [grid-area:notice] max-[59.99rem]:px-4" role="status">
            <p>${c.text}${c.action?a` <${K} to=${c.action.to}>${c.action.label}<//>`:null}</p>
          </div>`:null}
    <main class="min-w-0 px-5 pt-1.5 pb-10 [grid-area:main] max-[59.99rem]:px-4 max-[40rem]:px-3" data-seccion=${$.split("/")[1]||"inicio"}>
      ${h}
    </main>
  </div>`}function T(e){let[o,r]=b({data:void 0,error:null,loading:e!==null}),[t,n]=b(0);G(()=>{if(e===null){r(l=>l.loading?{...l,loading:!1}:l);return}let s=!0;return r(l=>({...l,error:null,loading:!0})),I.get(e).then(l=>{s&&r({data:l,error:null,loading:!1})},l=>{s&&r({data:void 0,error:De(l),loading:!1})}),()=>{s=!1}},[e,t]);let i=rt(()=>n(s=>s+1),[]);return{...o,reload:i}}var Lr=new Map,Yd="kb-borrador:";function pa(e){let o=Ce.get().session?.user.user;return o?`${Yd}${o}|${e}`:void 0}function Xd(e){let o=pa(e);if(o)try{let r=sessionStorage.getItem(o);return r===null?void 0:{value:JSON.parse(r)}}catch{return}}function Uv(e,o){let r=pa(e);if(r)try{sessionStorage.setItem(r,JSON.stringify(o))}catch{}}function Ai(e){let o=pa(e);if(o)try{sessionStorage.removeItem(o)}catch{}}function Jd(e){try{return Object.keys(sessionStorage).filter(o=>o.startsWith(e))}catch{return[]}}function Vv(e,o){if(Lr.has(e))return Lr.get(e);let r=Xd(e);return r?r.value:o}function Hv(e,o,r){Lr.set(e,o),r!==void 0&&JSON.stringify(o)===JSON.stringify(r)?Ai(e):Uv(e,o)}function Gv(e){Ce.get().session&&(Lr.delete(e),Ai(e))}function ca(){Lr.clear();for(let e of Jd(Yd))try{sessionStorage.removeItem(e)}catch{}}function Zd(e,o){let r=pa(e);if(!r)return[];let t=r.slice(0,r.length-e.length);return Jd(r).map(n=>n.slice(t.length)).filter(n=>!n.startsWith(o)).flatMap(n=>{let i=Xd(n);return i?[{key:n,value:i.value}]:[]})}function ep(e){for(let o of e)Lr.delete(o),Ai(o)}function Re(e,o){let[r,t]=b(()=>e?Vv(e,o):o);return G(()=>{e&&Hv(e,r,o)},[e,r]),G(()=>()=>{e&&Gv(e)},[e]),[r,t]}function dt(e){try{e(sessionStorage)}catch{}}async function ua(e){let o=await xo("GET","/me",{token:e});return dt(r=>r.setItem(Qo,e)),Ce.set({session:{token:e,user:o}}),o}async function op(){try{return(await xo("GET","/session",{anonymous:!0}))?.modo==="contrasena"?"contrasena":"token"}catch{return"token"}}async function rp(e,o,r){let n=await xo("POST","/session",{anonymous:!0,json:r?{usuario:e,contrasena:o,codigo:r}:{usuario:e,contrasena:o}});return dt(i=>i.setItem(Qo,n.token)),Ce.set({session:Ri(n)}),n.usuario}function Ri(e){return{token:e.token,user:e.usuario,mustChange:e.debe_cambiar,mustEnroll:e.configurar_segundo_factor}}async function tp(e,o){let r=await xo("PUT","/me/contrasena",{json:{actual:e,nueva:o}});pt(Ri(r))}async function ap(e){let o=await xo("POST","/me/segundo-factor/confirmar",{json:{codigo:e}});return pt(Ri(o)),o.codigos_respaldo}function pt(e){let o=Ce.get().session;if(!o)return;let r={...o,...e};e.token&&dt(t=>t.setItem(Qo,r.token)),Ce.set({session:r})}function ma(){let e=Ce.get().session;Co(e)&&xo("DELETE","/session",{token:e?.token}).catch(()=>{}),dt(o=>o.removeItem(Qo)),Ce.set({session:null,signIn:null}),ca(),yo(null),Be("/login")}function Ti(){let e="";return dt(o=>{e=o.getItem(Qo)??""}),e}function xe(){return ho(Ce,e=>e.session)}function np(){return ho(Ce,e=>e.signIn)}var Kv=6e3,Qv=1;function U(e){let o=Qv++;Ce.set(r=>({toasts:[...r.toasts,{...e,id:o}]})),e.kind!=="error"&&setTimeout(()=>Li(o),Kv)}function Li(e){Ce.set(o=>({toasts:o.toasts.filter(r=>r.id!==e)}))}function ip(){return ho(Ce,e=>e.toasts)}function sp(){return a`<svg class="w-full max-w-md mx-auto max-md:h-36" viewBox="0 0 600 500" aria-hidden="true">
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
  </svg>`}function lp(){da("Ingresar");let e=np(),[o,r]=b(null),[t,n]=b(e?.user??""),[i,s]=b(""),[l,c]=b(""),[p,d]=b(""),[m,g]=b(!1),[u,f]=b(!1),[h,$]=b(null);G(()=>{op().then(r)},[]);let w=o==="contrasena",v=w?t.trim()!==""&&i!==""&&(!m||p.trim()!==""):l.trim()!=="",k=async y=>{if(y.preventDefault(),!(u||!v)){f(!0),$(null);try{let E=w?await rp(t.trim(),i,m?p.trim():void 0):await ua(l.trim());U({kind:"ok",title:`Sesión iniciada como ${E.name}`})}catch(E){if(f(!1),E instanceof me&&E.code==="TOTP_REQUIRED"){g(!0);return}$(De(E)),d(""),m||s("")}}},C=w?a`<${x} id="usuario" label="Usuario">
          <${q} id="usuario" value=${t} onInput=${n} autocomplete="username" required autofocus=${t===""} />
        <//>
        <${x} id="contrasena" label="Contraseña">
          <${q} id="contrasena" type="password" value=${i} onInput=${s} autocomplete="current-password" required autofocus=${t!==""} />
        <//>
        ${m?a`<${x}
                id="codigo"
                label="Código de verificación"
                hint="Los 6 números de su aplicación de autenticación, o uno de sus códigos de respaldo."
              >
                <${q} id="codigo" value=${p} onInput=${d} autocomplete="one-time-code" maxLength=${12} describedBy="codigo-hint" required autofocus />
              <//>`:null}`:a`<${x} id="token" label="Token de administrador o de revisor" hint="Pegue el token que recibió al crear su usuario. Se guarda solo en esta pestaña.">
        <${q} id="token" type="password" value=${l} onInput=${c} autocomplete="off" describedBy="token-hint" required autofocus />
      <//>`;return a`<main class="grid min-h-dvh [background:radial-gradient(36rem_28rem_at_46%_6%,_var(--brillo),_transparent_72%),_linear-gradient(165deg,_var(--menu-2),_var(--menu-1)_75%)] supports-[color:color-mix(in_lab,_red,_red)]:[background:radial-gradient(36rem_28rem_at_46%_6%,_color-mix(in_oklab,_var(--brillo)_30%,_transparent),_transparent_72%),_linear-gradient(165deg,_var(--menu-2),_var(--menu-1)_75%)] max-md:[grid-template-rows:auto_1fr] md:[grid-template-columns:minmax(0,_1.05fr)_minmax(0,_1fr)]">
    <div class="flex flex-col justify-between gap-6 px-8 pt-10 overflow-hidden text-white max-md:px-5 max-md:pt-6">
      <div class="grid gap-1">
        <p class="flex items-center gap-2.5 text-destacado font-titulo"><${la} />Base de conocimiento</p>
        <p class="mt-5 leading-10 font-titulo text-[2rem] [max-width:18ch] [text-wrap:balance] max-md:hidden">Lo que el equipo sabe, revisado y a mano</p>
        <p class="text-white [max-width:38ch] max-md:hidden">Proyectos, decisiones y correcciones en un solo lugar, con el sello de quien las comprobó.</p>
      </div>
      <${sp} />
    </div>
    <div class="grid place-items-center p-6 bg-superficie [background-image:radial-gradient(26rem_20rem_at_100%_0,_var(--velo-1),_transparent_70%),_radial-gradient(24rem_20rem_at_0_100%,_var(--velo-2),_transparent_70%)] max-md:[place-items:start] max-md:justify-items-center md:my-2.5 md:mr-2.5 max-md:[border-top-left-radius:var(--radius-2xl)] max-md:[border-top-right-radius:var(--radius-2xl)] md:rounded-2xl">
    <form class="group/login-card grid gap-3.5 w-full max-w-78 p-0 rounded-xl border-linea/70 border-0 bg-transparent shadow-none group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" onSubmit=${k}>
      <div>
        <${D}>${m?"Confirme que es usted":"Panel de administración"}<//>
        <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${m?"Su cuenta pide un segundo paso.":"Ingrese con su usuario de la base."}</p>
      </div>
      ${e?.reason==="expired"&&!h?a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status">
              <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">La sesión terminó</p>
              <p class="mt-0.5 text-nota">
                ${w?"La sesión venció o se cerró.":"El token venció, fue renovado o fue revocado."} Ingrese de nuevo para volver a donde
                estaba, con lo que había escrito.
              </p>
            </div>`:null}
      ${h?a`<${R} ...${h} />`:null}
      ${o===null?a`<${F} label="Preparando el ingreso" />`:C}
      <${_} type="submit" busy=${u} disabled=${o===null||!v}>Ingresar<//>
    </form>
    </div>
  </main>`}function Ie({title:e,children:o}){return a`<div class="px-5 py-6 border-dashed border rounded-xl border-control/40 bg-superficie text-center text-suave [&>svg]:mx-auto [&>svg]:mb-2 group-[&]/listing:border-0 group-[&]/listing:border-t group-[&]/listing:rounded-none group-[&]/listing:border-linea group-[&]/listing:shadow-none group-[[aria-busy=true]]/results:[cursor:progress] group-[[aria-busy=true]]/results:opacity-60"><${Qd} />
    <p class="font-semibold text-tinta">${e}</p>
    ${o?a`<div class="mt-1.5">${o}</div>`:null}
  </div>`}var Wv={idle:"",copied:"Copiado al portapapeles.",manual:"El navegador no permitió copiar: el texto quedó seleccionado; cópielo con Ctrl+C."};function po({id:e,label:o,value:r,autofocus:t=!1}){let n=Pe(null),[i,s]=b("idle");G(()=>{t&&n.current?.focus()},[]);let l=async()=>{try{await navigator.clipboard.writeText(r),s("copied")}catch{n.current?.select(),s("manual")}};return a`<div class="grid content-start gap-1 min-w-0" data-campo>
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
        onFocus=${c=>c.currentTarget.select()}
      />
      <${_} variant="secondary" onClick=${l}>${i==="copied"?"Copiado":"Copiar"}<//>
    </div>
    <p id=${`${e}-status`} class="wrap-anywhere text-nota text-tenue" aria-live="polite">${Wv[i]}</p>
  </div>`}function dp({codes:e,onDone:o}){return a`<div class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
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
    <${po} id="codigos-respaldo" label="Los diez códigos, para copiarlos" value=${e.join(" ")} />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} onClick=${o}>Ya los guardé<//>
    </div>
  </div>`}var pp=/^\d{1,3}(\.\d{1,3}){3}$/;function cp(e,o){if(!e||!pp.test(o))return;let r;try{r=new URL(e).hostname}catch{return}return pp.test(r)?void 0:`${o} ${r}`}function up(e){return["Extraiga el archivo en C:\\ con «Extraer todo»: queda la carpeta C:\\kb-kit.","Haga doble clic en C:\\kb-kit\\instalar.cmd y siga lo que pide.",e==="oauth"?"Cierre y vuelva a abrir Claude Code; escriba /mcp, elija kb y entre con su usuario y su contraseña.":"Cierre y vuelva a abrir Claude Code: el instalador le pide su token de la base, que le entrega el administrador."]}function mp(e,o){let r=new Map((o?.usuarios??[]).map(t=>[t.usuario,t]));return e.map(t=>{let n=r.get(t.user);return n?{...t,kitUsage:n}:{...t}})}function fp(e,o){return e.filter(r=>(!o.idle||!!r.kitUsage?.sin_actividad)&&(!o.outdated||!!r.kitUsage?.desactualizado))}function gp(e,o){return!e||e.servicio?"—":e.kit?e.desactualizado?`${e.kit} (hay ${o})`:e.kit:"sin kit"}function $p({info:e,hostsLine:o,busy:r=!1,failure:t=null,onDownload:n}){let i=!!e?.servidor;return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="kit-titulo">
    <h2 id="kit-titulo" class="mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0">Instalar en mi PC</h2>
    <p>
      El kit conecta Claude Code con la base: las skills /kb:contexto, /kb:cerrar y /kb:doc, y la conexión con el servidor.
      ${e?a` Versión ${e.version}.`:null}
    </p>
    ${t?a`<${R} ...${t} />`:null}
    ${e&&!i?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Todavía no se puede descargar: falta la dirección del servidor en su configuración. Avísele al administrador.</p>`:null}
    ${e&&i?a`<ol class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            ${up(e.modo).map(s=>a`<li>${s}</li>`)}
          </ol>`:null}
    ${o?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
            Su PC todavía no encuentra el servidor por su nombre. Antes de instalar, agregue esta línea al archivo
            C:\\Windows\\System32\\drivers\\etc\\hosts (como administrador): <code>${o}</code>
          </p>`:null}
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} busy=${r} disabled=${!i} onClick=${n}>${e?`Descargar ${e.archivo}`:"Descargar el kit"}<//>
    </div>
  </section>`}var Yv={neutral:"inline-flex items-center gap-1.5 min-h-5 px-2 rounded-full bg-hundido text-nota font-medium whitespace-nowrap text-suave",info:"inline-flex items-center gap-1.5 min-h-5 px-2 rounded-full bg-accion-tenue text-nota font-medium whitespace-nowrap text-accion-2",ok:"inline-flex items-center gap-1.5 min-h-5 px-2 rounded-full bg-ok-tenue text-nota font-medium whitespace-nowrap text-ok",warn:"inline-flex items-center gap-1.5 min-h-5 px-2 rounded-full bg-aviso-tenue text-nota font-medium whitespace-nowrap text-aviso",danger:"inline-flex items-center gap-1.5 min-h-5 px-2 rounded-full bg-error-tenue text-nota font-medium whitespace-nowrap text-error",brand:"inline-flex items-center gap-1.5 min-h-5 px-2 rounded-full bg-accion text-nota font-medium whitespace-nowrap text-accion-texto"};function W({tone:e="neutral",dot:o=!1,children:r}){return a`<span class=${Yv[e]}>${o?a`<span class="w-1.5 h-1.5 rounded-full bg-current shrink-0" aria-hidden="true"></span>`:null}${r}</span>`}function bp({sessions:e,tokenExpires:o,busy:r,failure:t,onCloseOthers:n}){let i=e.filter(s=>!s.actual).length;return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="sesiones-titulo">
    <${D} level=${2} id="sesiones-titulo">Sesiones abiertas<//>
    ${t?a`<${R} ...${t.error} />`:null}
    <ul class="grid gap-1 p-0 list-none">
      ${e.map(s=>a`<li key=${`${s.abierta}-${s.direccion}`}>
          ${s.actual?a`<${W} tone="info">Esta sesión<//> `:null}desde${" "}
          <code class="wrap-anywhere">${s.direccion||"dirección desconocida"}</code> · abierta el ${Z(s.abierta)} · vence el${" "}
          ${Z(s.vence)}
        </li>`)}
    </ul>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Cerrar las demás no cierra Claude Code: su ingreso no es una sesión del panel. Cambiar la contraseña cierra todo.
      ${o?` Su token personal vence el ${ye(o)}.`:""}
    </p>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} variant="secondary" busy=${r} disabled=${i===0} onClick=${n}>
        ${i===0?"No hay otras sesiones":`Cerrar las demás (${i})`}
      <//>
    </div>
  </section>`}var Xv={pendiente:{tone:"warn",label:"Pendiente"},aprobada:{tone:"ok",label:"Aprobada"},rechazada:{tone:"danger",label:"Rechazada"}};function fa({returned:e,proposals:o,total:r}){return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="devueltas-titulo">
      <${D} level=${2} id="devueltas-titulo">Devueltas a usted<//>
      ${e.length?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Un revisor las devolvió: corríjalas desde Claude Code y vuelven a la cola de verificación.</p>
              <ul class="grid gap-1 p-0 list-none">
                ${e.map(t=>a`<li key=${t.id}>
                    <code class="wrap-anywhere">${t.id}</code> · ${t.titulo}
                    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Devuelta por ${t.devuelta_por||"un revisor"}${t.fecha?` el ${ye(t.fecha)}`:""}: ${t.motivo}</p>
                  </li>`)}
              </ul>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Nada devuelto.</p>`}
    </section>
    <section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="propuestas-titulo">
      <${D} level=${2} id="propuestas-titulo">Mis propuestas<//>
      ${o.length?a`<ul class="grid gap-1 p-0 list-none">
                ${o.map(t=>{let n=Xv[t.estado_propuesta]??{tone:"neutral",label:t.estado_propuesta};return a`<li key=${t.id}>
                    <${W} tone=${n.tone} dot=${!0}>${n.label}<//> <code class="wrap-anywhere">${t.id}</code> · ${t.titulo}
                    ${t.resolucion?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${t.fecha_revision?`${ye(t.fecha_revision)}: `:""}${t.resolucion}</p>`:null}
                  </li>`})}
              </ul>
              ${r>o.length?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Se muestran las ${o.length} más recientes de ${r}.</p>`:null}`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Todavía no propuso cambios.</p>`}
    </section>`}var ct={codigos:{label:"Nuevos códigos de respaldo",submit:"Generar códigos nuevos",note:"Los anteriores dejan de servir y los nuevos se muestran una sola vez."},quitar:{label:"Quitar el segundo factor",submit:"Quitar el segundo factor",note:"Para cambiar de teléfono: quítelo y configure uno nuevo en esta misma página."}};function vp({left:e,required:o,busy:r,failure:t,onSubmit:n}){let[i,s]=b(null),[l,c]=b(""),[p,d]=b(""),m=t?.fields??{},g=f=>{s(f),c(""),d("")},u=f=>{f.preventDefault(),i&&l&&p.trim()&&n(i,l,p.trim())};return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="segundo-factor-titulo">
    <${D} level=${2} id="segundo-factor-titulo">Verificación en dos pasos<//>
    <p>Activa: el ingreso pide el código de su aplicación. ${ta(e)} sin usar.</p>
    ${i?a`<form class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" onSubmit=${u}>
            <${D} level=${3}>${ct[i].label}<//>
            <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
              ${ct[i].note}${i==="quitar"&&o?" Su rol lo exige: el próximo ingreso le pide uno nuevo.":""}
            </p>
            ${t?a`<${R} ...${t.error} />`:null}
            <${x} id="factor-contrasena" label="Su contraseña" error=${m.contrasena??""}>
              <${q}
                id="factor-contrasena"
                type="password"
                value=${l}
                onInput=${c}
                autocomplete="current-password"
                invalid=${!!m.contrasena}
                required
                autofocus
              />
            <//>
            <${x} id="factor-codigo" label="Código de la aplicación o uno de respaldo" error=${m.codigo??""}>
              <${q} id="factor-codigo" value=${p} onInput=${d} autocomplete="one-time-code" invalid=${!!m.codigo} required />
            <//>
            <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
              <${_} type="submit" variant=${i==="quitar"?"danger":"primary"} busy=${r} disabled=${!l||!p.trim()}>
                ${ct[i].submit}
              <//>
              <${_} variant="secondary" disabled=${r} onClick=${()=>g(null)}>Cancelar<//>
            </div>
          </form>`:a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
            <${_} variant="secondary" onClick=${()=>g("codigos")}>${ct.codigos.label}<//>
            <${_} variant="danger" onClick=${()=>g("quitar")}>${ct.quitar.label}<//>
          </div>`}
  </section>`}function hp({side:e,path:o,label:r}){return a`<svg class="block h-auto w-44 max-w-full rounded-lg" viewBox=${`0 0 ${e} ${e}`} role="img" aria-label=${r} shape-rendering="crispEdges">
    <rect width=${e} height=${e} fill="#ffffff" />
    <path d=${o} fill="#000000" />
  </svg>`}function _p({required:e,setup:o,busy:r,failure:t,onStart:n,onConfirm:i}){let[s,l]=b(""),c=p=>{p.preventDefault(),s.trim()&&i(s.trim())};return o?a`<form class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" onSubmit=${c} aria-labelledby="segundo-factor-titulo">
    <${D} level=${2} id="segundo-factor-titulo">Verificación en dos pasos<//>
    <ol class="grid gap-1.5 pl-5 list-decimal">
      <li>Instale en su teléfono Google Authenticator o Microsoft Authenticator.</li>
      <li>En la aplicación, toque «+» y escanee este código QR.</li>
      <li>Escriba el código de 6 números que muestra la aplicación.</li>
    </ol>
    <${hp} side=${o.qr.lado} path=${o.qr.trazo} label=${`Código QR para agregar ${o.emisor} (${o.cuenta}) a la aplicación`} />
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Si no puede escanearlo, elija «Ingresar una clave de configuración» (o «Introducir clave»): como nombre,${" "}
      <strong>${o.emisor} (${o.cuenta})</strong>; como clave, la de abajo; tipo «Basada en el tiempo».
    </p>
    <${po} id="clave-segundo-factor" label="Clave de configuración" value=${o.clave} autofocus />
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Desde el teléfono, este enlace abre la aplicación con la cuenta ya cargada: <a href=${o.enlace}>agregar a la aplicación</a>.</p>
    ${t?a`<${R} ...${t.error} />`:null}
    <${x} id="codigo-segundo-factor" label="Código de la aplicación" error=${t?.fields.codigo??""}>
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
      ${t?a`<${R} ...${t.error} />`:null}
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${_} busy=${r} onClick=${n}>Configurar el segundo factor<//>
      </div>
    </section>`}var Jv=new Set(["docm","dotm","xlsm","xltm","xlam","pptm","potm","ppsm","sldm"]),yp=/^\d{4}-\d{2}-\d{2}$/,xp=new Intl.NumberFormat("es",{maximumFractionDigits:1}),Xo=2e3,ga=20,wp=200,Zv=8e3;function kp(e){return new URLSearchParams({text:e.trim()}).toString().length-5<=Zv}var Ep="Tiene demasiados símbolos o tildes para enviarlo con el archivo: acórtelo, o complételo después en la ficha.";function Sp(e){let o=e.lastIndexOf(".");return o>0?e.slice(o+1).toLowerCase():""}function Pi(e){let o=e.split(/[\\/]/).pop()??e,r=Sp(o);return(r?o.slice(0,-(r.length+1)):o).replace(/[_]+/g," ").replace(/\s+/g," ").trim()}function bo(e){return typeof e!="number"||!Number.isFinite(e)?"—":e<1024?`${e} B`:e<1024*1024?`${xp.format(e/1024)} KB`:`${xp.format(e/(1024*1024))} MB`}function Cp(e,{formatos:o,maxBytes:r}){let t=Sp(e.name);if(e.name.length>wp)return`El nombre del archivo tiene más de ${wp} caracteres: acórtelo antes de subirlo.`;if(Jv.has(t))return`.${t} es un formato con macros: no se acepta.`;if(!o.includes(t))return`No se aceptan archivos .${t||"(sin extensión)"}. Se aceptan: ${o.join(", ")}.`;if(e.size===0)return"El archivo está vacío.";if(e.size>r)return`Pesa ${bo(e.size)} y el máximo es ${bo(r)}.`}function Ap(e="",o=""){return{proyecto:e,modulo:o,titulo:"",resumen:"",version:"1",fecha:"",clase:"",responsable:"",revisar_el:""}}function Rp(e,o,r){let t={},n=o?Cp(o,r):"Elija el archivo.";n&&(t.archivo=n),e.proyecto||(t.proyecto="Elija el proyecto.");let i=e.titulo.trim()||(o?Pi(o.name):"");return o&&(i.length<3||i.length>120)&&(t.titulo="Escriba un título de 3 a 120 caracteres."),e.resumen.trim().length>Xo?t.resumen=`Escriba hasta ${Xo} caracteres.`:kp(e.resumen)||(t.resumen=Ep),e.version.trim().length>ga&&(t.version=`Escriba hasta ${ga} caracteres.`),e.fecha&&!yp.test(e.fecha)&&(t.fecha="Indique una fecha."),e.revisar_el&&!yp.test(e.revisar_el)&&(t.revisar_el="Indique una fecha."),t}function Di(e){return typeof e=="string"&&/^\d+$/.test(e)?String(Number(e)+1):void 0}function Tp(e,o,r,t){let n={},i=o?Cp(o,r):"Elija el archivo de la nueva versión.";i&&(n.archivo=i);let s=e.version.trim();return!s&&Di(t)===void 0?n.version=`La versión actual es «${String(t)}»: indique la nueva.`:s&&s===String(t)?n.version=`La versión ${s} ya es la actual.`:s.length>ga&&(n.version=`Escriba hasta ${ga} caracteres.`),e.notas.trim().length>Xo?n.notas=`Escriba hasta ${Xo} caracteres.`:kp(e.notas)||(n.notas=Ep),n}function Ii(e){let o=new URLSearchParams;for(let[r,t]of Object.entries(e))t.trim()&&o.set(r,t.trim());return o.toString()}function Lp(e,o){return`/documents?${Ii({project:e.proyecto,fileName:o,modulo:e.modulo,titulo:e.titulo,resumen:e.resumen,version:e.version,fecha_documento:e.fecha,clase:e.clase??"",responsable:e.responsable??"",revisar_el:e.revisar_el??""})}`}function Pp(e,o,r){return`/documents/${e}/versions?${Ii({fileName:r,version:o.version,notas:o.notas})}`}function Dp(e,o){return o?`/documents/${e}/archivo?${Ii({commit:o})}`:`/documents/${e}/archivo`}function ut(e){let o=/filename\*=UTF-8''([^;]+)/i.exec(e)?.[1];if(!o)return"documento";try{return decodeURIComponent(o)}catch{return"documento"}}function ur(e,o){let r=URL.createObjectURL(e),t=document.createElement("a");t.href=r,t.download=o,document.body.append(t),t.click(),t.remove(),setTimeout(()=>URL.revokeObjectURL(r),0)}function we(e,o=(r,t)=>t){let[r,t]=b(!1),[n,i]=b(null);return{busy:r,failure:n,clear:()=>i(null),submit:async(...l)=>{t(!0),i(null);try{return await e(...l)}catch(c){let p=c instanceof me?c.suggestion:void 0;i(o(c,{error:De(c),fields:Ml(c),similar:Qt(c),...p?{suggestion:p}:{}}));return}finally{t(!1)}}}}function re(e){let[o,r]=b(!1);return{busy:o,run:async(...n)=>{r(!0);try{return await e(...n)}catch(i){let{title:s,detail:l,requestId:c}=De(i);U({kind:"error",title:s,detail:l,reference:c});return}finally{r(!1)}}}}function $a({user:e,until:o,onSaved:r}){let[t,n]=b(o??""),i=re(async s=>{await I.put(`/users/${encodeURIComponent(e)}/ausencia`,s?{hasta:s}:{}),U({kind:"ok",title:s?`Ausente hasta el ${se(s)}`:"De vuelta",detail:s?"Lo nuevo de sus proyectos va al suplente.":"Lo nuevo vuelve a llegarle."}),r()});return a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <${x} id="ausencia-hasta" label="Ausente hasta (incluido)" hint="Mientras tanto, lo nuevo de sus proyectos lo recibe el revisor suplente.">
      <${q} id="ausencia-hasta" type="date" value=${t} onInput=${n} describedBy="ausencia-hasta-hint" />
    <//>
    <span class="group/actions flex flex-wrap items-center gap-2">
      <${_} variant="secondary" size="sm" busy=${i.busy} disabled=${!t} onClick=${()=>i.run(t)}>Marcar la ausencia<//>
      ${o?a`<${_} variant="ghost" size="sm" disabled=${i.busy} onClick=${()=>i.run(void 0)}>Terminar la ausencia<//>`:null}
    </span>
  </div>`}function Ip(){let e=xe(),[o,r]=b(""),[t,n]=b(""),[i,s]=b(""),[l,c]=b(""),[p,d]=b(null),[m,g]=b(null),u=!!e?.mustEnroll,f=!!e?.mustChange||u,h=Co(e)&&!f,$=T(h?"/me/cuenta":null),w=T(h?"/me/sessions":null),v=T(h?"/me/propuestas":null),k=T(h?"/me/devueltas":null),C=h&&ce(e?.user.role??"","revisor"),y=T(C?"/me":null),E=we(async()=>{let{cerradas:ee}=await I.post("/me/sessions/close-others");U({kind:"ok",title:ee===1?"Se cerró la otra sesión":`Se cerraron ${ee} sesiones`,detail:"Esta sigue abierta."}),w.reload()}),B=we(async(ee,le,N)=>{if(ee==="codigos"){let ne=await I.post("/me/segundo-factor/codigos",{contrasena:le,codigo:N});g(ne.codigos_respaldo);return}await I.post("/me/segundo-factor/quitar",{contrasena:le,codigo:N}),U({kind:"ok",title:"Se quitó su segundo factor",detail:"Puede configurar uno nuevo ahora mismo, en esta página."}),$.reload()}),M=T(e&&!f?"/me/kit/info":null),O=we(async()=>{let ee=await I.download("/me/kit");ur(ee.blob,M.data?.archivo??"kb-kit.zip")}),L=a`<${$p}
    info=${M.data??null}
    hostsLine=${cp(M.data?.servidor??null,location.hostname)}
    busy=${O.busy}
    failure=${O.failure?.error??M.error??null}
    onDownload=${()=>O.submit()}
  />`,Q=we(async()=>{d(await I.post("/me/segundo-factor"))}),S=we(async ee=>{g(await ap(ee)),d(null),U({kind:"ok",title:"Segundo factor configurado",detail:"Desde ahora, el ingreso pide el código de la aplicación."})}),A=we(async()=>{await tp(o,t),U({kind:"ok",title:"Contraseña cambiada",detail:"Las demás sesiones abiertas con su usuario se cerraron."});let ee=e?.user;ee&&Be(mr(ee.role))});if(!Co(e))return a`<${J} title="Mi cuenta">
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Este servidor entra al panel con el token de cada persona: las contraseñas se usan cuando las cuentas viven en la base de datos.</p>
      ${L}
    <//>`;let P=async ee=>{if(ee.preventDefault(),t!==i){c("No coincide con la contraseña nueva.");return}c(""),await A.submit()},X=A.failure?.fields??{};if(m)return a`<${J} title="Mi cuenta"><${dp} codes=${m} onDone=${()=>{g(null),$.reload();let le=e?.user;u&&le&&Be(mr(le.role))}} /><//>`;let pe=$.data,z=u||pe&&pe.segundo_factor!=="activo"?a`<${_p}
          required=${u||!!pe?.segundo_factor_obligatorio}
          setup=${p}
          busy=${Q.busy||S.busy}
          failure=${S.failure??Q.failure}
          onStart=${()=>Q.submit()}
          onConfirm=${ee=>S.submit(ee)}
        />`:pe?a`<${vp}
            left=${pe.codigos_respaldo??0}
            required=${pe.segundo_factor_obligatorio}
            busy=${B.busy}
            failure=${B.failure}
            onSubmit=${(ee,le,N)=>B.submit(ee,le,N)}
          />`:null,ae=h?a`${w.data?a`<${bp}
              sessions=${w.data.sesiones}
              tokenExpires=${e?.user.expires}
              busy=${E.busy}
              failure=${E.failure}
              onCloseOthers=${()=>E.submit()}
            />`:null}
      ${v.data&&k.data?a`<${fa} returned=${k.data.devueltas} proposals=${v.data.propuestas} total=${v.data.total} />`:null}
      ${y.data?a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="ausencia-titulo">
              <${D} level=${2} id="ausencia-titulo">Ausencia<//>
              <${$a} user=${y.data.user} until=${y.data.ausente_hasta} onSaved=${y.reload} />
            </section>`:null}
      ${[$,w,v,k].map(ee=>ee.error?a`<${R} ...${ee.error} onRetry=${ee.reload} />`:null)}`:null;return u?a`<${J} title="Mi cuenta">${z}<//>`:a`<${J} title="Mi cuenta">
    ${e?.mustChange?a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status">
            <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Su contraseña es temporal</p>
            <p class="mt-0.5 text-nota">Elija una contraseña propia para seguir usando el panel.</p>
          </div>`:null}
    <form class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" onSubmit=${P}>
      <input type="text" name="usuario" autocomplete="username" value=${e?.user.user??""} readOnly=${!0} hidden=${!0} />
      ${A.failure?a`<${R} ...${A.failure.error} />`:null}
      <${x} id="actual" label=${e?.mustChange?"Contraseña temporal":"Contraseña actual"} error=${X.actual??""}>
        <${q} id="actual" type="password" value=${o} onInput=${r} autocomplete="current-password" invalid=${!!X.actual} required autofocus />
      <//>
      <${x}
        id="nueva"
        label="Contraseña nueva"
        hint="Al menos 12 caracteres, sin el nombre de usuario. Una frase de varias palabras es más fácil de recordar y más segura."
        error=${X.nueva??""}
      >
        <${q}
          id="nueva"
          type="password"
          value=${t}
          onInput=${n}
          autocomplete="new-password"
          invalid=${!!X.nueva}
          describedBy="nueva-hint"
          required
        />
      <//>
      <${x} id="repetida" label="Repita la contraseña nueva" error=${l}>
        <${q} id="repetida" type="password" value=${i} onInput=${s} autocomplete="new-password" invalid=${!!l} required />
      <//>
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${_} type="submit" busy=${A.busy} disabled=${o===""||t===""||i===""}>Cambiar la contraseña<//>
      </div>
    </form>
    ${z}
    ${ae}
    ${e?.mustChange?null:L}
  <//>`}var ba=40;function qp(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase()}function eh(e,o){let r=qp(o).split(/\s+/).filter(Boolean);return r.length?e.filter(t=>r.every(n=>qp(t.label).includes(n))):e}function va({id:e,value:o,onChange:r,options:t,invalid:n=!1,describedBy:i,disabled:s=!1,placeholder:l="Escriba para buscar",onText:c}){let[p,d]=b(!1),[m,g]=b(""),[u,f]=b(0),h=Pe(null),$=t.find(E=>E.value===o),w=eh(t,m),v=w.slice(0,ba);G(()=>{if(!p)return;let E=B=>{h.current?.contains(B.target)||d(!1)};return document.addEventListener("mousedown",E),()=>document.removeEventListener("mousedown",E)},[p]),G(()=>{p&&document.getElementById(`${e}-op-${u}`)?.scrollIntoView({block:"nearest"})},[u,p]);let k=()=>{s||p||(g(""),f(Math.max(0,t.slice(0,ba).findIndex(E=>E.value===o))),d(!0))},C=E=>{d(!1),E!==o&&r(E)},y=E=>{if(E.key==="ArrowDown"||E.key==="ArrowUp"){if(E.preventDefault(),!p){k();return}f((u+(E.key==="ArrowDown"?1:-1)+v.length)%Math.max(1,v.length))}else if(E.key==="Enter"&&p){E.preventDefault();let B=v[u];B&&C(B.value)}else E.key==="Escape"&&p?(E.preventDefault(),E.stopPropagation(),d(!1)):E.key==="Tab"&&d(!1)};return a`<div class="relative" ref=${h}>
    <input
      id=${e}
      class="min-h-8.5 w-full px-2.5 py-1 pr-7 border rounded-lg border-control bg-superficie text-tinta transition-colors appearance-none [background-image:linear-gradient(45deg,_transparent_50%,_var(--tenue)_50%),_linear-gradient(-45deg,_transparent_50%,_var(--tenue)_50%)] [background-size:5px_5px] [background-position:right_15px_top_50%,_right_10px_top_50%] [background-repeat:no-repeat] group-[&]/listing-tools:w-auto group-[&]/listing-tools:max-w-56 hover:border-tenue aria-invalid:border-error disabled:bg-hundido placeholder:text-tenue disabled:cursor-not-allowed disabled:opacity-70"
      role="combobox"
      aria-expanded=${p?"true":"false"}
      aria-controls=${`${e}-lista`}
      aria-autocomplete="list"
      aria-activedescendant=${p&&v.length?`${e}-op-${u}`:void 0}
      aria-invalid=${n?"true":void 0}
      aria-describedby=${i}
      disabled=${s}
      autocomplete="off"
      spellcheck=${!1}
      value=${p?m:$?.label??""}
      placeholder=${p?$?.label??l:l}
      onFocus=${k}
      onClick=${k}
      onInput=${E=>{d(!0),g(E.currentTarget.value),c?.(E.currentTarget.value),f(0)}}
      onKeyDown=${y}
    />
    ${p?a`<ul id=${`${e}-lista`} class="absolute [inset-inline:0px] [top:calc(100%_+_4px)] z-30 max-h-64 min-w-60 p-1 list-none overflow-y-auto border rounded-lg border-linea bg-superficie shadow-alta animate-cae" role="listbox">
            ${v.map((E,B)=>a`<li
                key=${E.value}
                id=${`${e}-op-${B}`}
                class="px-2.5 py-1.5 rounded-lg cursor-pointer aria-selected:bg-accion-tenue"
                role="option"
                aria-selected=${B===u?"true":"false"}
                onMouseEnter=${()=>f(B)}
                onMouseDown=${M=>M.preventDefault()}
                onClick=${()=>C(E.value)}
              >
                ${E.label}
              </li>`)}
            ${w.length>ba?a`<li class="px-2.5 py-1.5 text-nota text-tenue" role="presentation">y ${w.length-ba} más: escriba para acotar</li>`:null}
            ${v.length?null:a`<li class="px-2.5 py-1.5 text-nota text-tenue" role="presentation">Nada coincide</li>`}
          </ul>`:null}
  </div>`}var oh=13;function V({id:e,value:o,onChange:r,options:t,invalid:n=!1,describedBy:i,disabled:s=!1}){return t.length>=oh?a`<${va} id=${e} value=${o} onChange=${r} options=${t} invalid=${n} describedBy=${i} disabled=${s} />`:a`<select
    id=${e}
    class="min-h-8.5 w-full px-2.5 py-1 pr-7 border rounded-lg border-control bg-superficie text-tinta transition-colors appearance-none [background-image:linear-gradient(45deg,_transparent_50%,_var(--tenue)_50%),_linear-gradient(-45deg,_transparent_50%,_var(--tenue)_50%)] [background-size:5px_5px] [background-position:right_15px_top_50%,_right_10px_top_50%] [background-repeat:no-repeat] group-[&]/listing-tools:w-auto group-[&]/listing-tools:max-w-56 hover:border-tenue aria-invalid:border-error disabled:bg-hundido placeholder:text-tenue disabled:cursor-not-allowed disabled:opacity-70"
    value=${o}
    onChange=${l=>r(l.currentTarget.value)}
    aria-invalid=${n?"true":void 0}
    aria-describedby=${i}
    disabled=${s}
  >
    ${t.map(l=>a`<option key=${l.value} value=${l.value}>${l.label}</option>`)}
  </select>`}function rh(e,o,r){return{from:r===0?0:e+1,to:Math.min(e+o,r),...e>0?{previous:Math.max(0,e-o)}:{},...e+o<r?{next:e+o}:{}}}function Bp(e,o,r){return e<r?e:r===0?0:Math.floor((r-1)/o)*o}function co({offset:e,limit:o,total:r,busy:t=!1,onChange:n}){let{from:i,to:s,previous:l,next:c}=rh(e,o,r),p=Math.max(0,Math.ceil(r/o)-1),d=Math.floor(e/o),m=[...new Set([0,d-1,d,d+1,p])].filter(g=>g>=0&&g<=p);return a`<nav class="flex flex-wrap items-center gap-1" aria-label="Páginas" aria-busy=${t?"true":void 0}>
    <p class="mr-auto text-nota tabular-nums text-suave">${i} a ${s} de ${r.toLocaleString("es-EC")}</p>
    <${_} variant="secondary" size="sm" disabled=${l===void 0} onClick=${()=>n(l??0)}>Anterior<//>
    ${m.map((g,u)=>a`${u&&g-(m[u-1]??0)>1?a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-hidden="true">…</span>`:null}<button
          key=${g}
          type="button"
          class="min-h-7.5 min-w-7.5 px-1.5 border-0 rounded-lg bg-transparent text-nota tabular-nums hover:bg-hundido aria-[current=page]:bg-accion-tenue aria-[current=page]:font-semibold aria-[current=page]:text-accion-2"
          aria-label=${`Página ${g+1}`}
          aria-current=${g===d?"page":void 0}
          onClick=${()=>n(g*o)}
        >
          ${g+1}
        </button>`)}
    <${_} variant="secondary" size="sm" disabled=${c===void 0} onClick=${()=>n(c??e)}>Siguiente<//>
  </nav>`}function qe({label:e,value:o,hint:r,tone:t="neutral",to:n,icon:i,section:s}){let l=a`${i?a`<span class="grid place-items-center self-start w-9 h-9 rounded-lg bg-accion-tenue text-accion shrink-0 group-[:first-child]/attention-task:bg-s1 group-[:first-child]/attention-task:text-marfil group-[&]/tiles-vivas:[grid-row:span_3_/_span_3]" aria-hidden="true"><${Ae} name=${i} size=${18} /></span>`:null}<span class="pr-4 text-nota text-suave">${e}</span>
    <span class="text-grande font-bold tabular-nums group-[&]/tile-zero:font-medium group-[&]/tile-zero:text-tenue group-[&]/tiles-vivas:leading-7.5 group-[&]/tiles-vivas:font-normal group-[&]/tiles-vivas:tracking-[var(--tracking-tight)] group-[&]/tiles-vivas:text-[1.5rem]">${typeof o=="number"?o.toLocaleString("es-EC"):o}</span>
    ${r?a`<span class="text-nota text-tenue group-[&]/tiles-vivas:[display:-webkit-box] group-[&]/tiles-vivas:overflow-hidden group-[&]/tiles-vivas:[-webkit-box-orient:vertical] group-[&]/tiles-vivas:[-webkit-line-clamp:2]">${r}</span>`:null}`,d=o===0?t==="warn"?"group/tile-zero relative grid content-start gap-0.5 px-4 py-3 text-tinta no-underline [box-shadow:1px_0_0_var(--linea),_0_1px_0_var(--linea)] [&::after]:absolute [&::after]:top-4 [&::after]:right-4 [&::after]:[content:var(--texto-vacio)] group-[&]/tiles-vivas:gap-x-3 group-[&]/tiles-vivas:gap-y-0 [&::after]:w-2 [&::after]:h-2 group-[&]/tiles-vivas:px-3.5 group-[&]/tiles-vivas:py-3 [&::after]:rounded-full group-[&]/tiles-vivas:border group-[&]/tiles-vivas:rounded-xl group-[&]/tiles-vivas:border-linea/70 group-[&]/tiles-vivas:[a&]:hover:border-marca [&::after]:bg-marca [a&]:hover:bg-hundido group-[&]/tiles-vivas:bg-superficie group-[&]/tiles-vivas:[a&]:hover:bg-superficie [a&]:hover:text-tinta [a&]:transition-colors group-[&]/tiles-vivas:shadow-suave group-[&]/tiles-vivas:[grid-template-columns:auto_minmax(0,_1fr)] group-[&]/tiles-vivas:[a&]:transition-colors":t==="danger"?"group/tile-zero relative grid content-start gap-0.5 px-4 py-3 text-tinta no-underline [box-shadow:1px_0_0_var(--linea),_0_1px_0_var(--linea)] [&::after]:absolute [&::after]:top-4 [&::after]:right-4 [&::after]:[content:var(--texto-vacio)] group-[&]/tiles-vivas:gap-x-3 group-[&]/tiles-vivas:gap-y-0 [&::after]:w-2 [&::after]:h-2 group-[&]/tiles-vivas:px-3.5 group-[&]/tiles-vivas:py-3 [&::after]:rounded-full group-[&]/tiles-vivas:border group-[&]/tiles-vivas:rounded-xl group-[&]/tiles-vivas:border-linea/70 group-[&]/tiles-vivas:[a&]:hover:border-marca [&::after]:bg-error [a&]:hover:bg-hundido group-[&]/tiles-vivas:bg-superficie group-[&]/tiles-vivas:[a&]:hover:bg-superficie [a&]:hover:text-tinta [a&]:transition-colors group-[&]/tiles-vivas:shadow-suave group-[&]/tiles-vivas:[grid-template-columns:auto_minmax(0,_1fr)] group-[&]/tiles-vivas:[a&]:transition-colors":"group/tile-zero relative grid content-start gap-0.5 px-4 py-3 text-tinta no-underline [box-shadow:1px_0_0_var(--linea),_0_1px_0_var(--linea)] group-[&]/tiles-vivas:gap-x-3 group-[&]/tiles-vivas:gap-y-0 group-[&]/tiles-vivas:px-3.5 group-[&]/tiles-vivas:py-3 group-[&]/tiles-vivas:border group-[&]/tiles-vivas:rounded-xl group-[&]/tiles-vivas:border-linea/70 group-[&]/tiles-vivas:[a&]:hover:border-marca [a&]:hover:bg-hundido group-[&]/tiles-vivas:bg-superficie group-[&]/tiles-vivas:[a&]:hover:bg-superficie [a&]:hover:text-tinta [a&]:transition-colors group-[&]/tiles-vivas:shadow-suave group-[&]/tiles-vivas:[grid-template-columns:auto_minmax(0,_1fr)] group-[&]/tiles-vivas:[a&]:transition-colors":t==="warn"?"relative grid content-start gap-0.5 px-4 py-3 text-tinta no-underline [box-shadow:1px_0_0_var(--linea),_0_1px_0_var(--linea)] [&::after]:absolute [&::after]:top-4 [&::after]:right-4 [&::after]:[content:var(--texto-vacio)] group-[&]/tiles-vivas:gap-x-3 group-[&]/tiles-vivas:gap-y-0 [&::after]:w-2 [&::after]:h-2 group-[&]/tiles-vivas:px-3.5 group-[&]/tiles-vivas:py-3 [&::after]:rounded-full group-[&]/tiles-vivas:border group-[&]/tiles-vivas:rounded-xl group-[&]/tiles-vivas:border-linea/70 group-[&]/tiles-vivas:[a&]:hover:border-marca [&::after]:bg-marca [a&]:hover:bg-hundido group-[&]/tiles-vivas:bg-superficie group-[&]/tiles-vivas:[a&]:hover:bg-superficie [a&]:hover:text-tinta [a&]:transition-colors group-[&]/tiles-vivas:shadow-suave group-[&]/tiles-vivas:[grid-template-columns:auto_minmax(0,_1fr)] group-[&]/tiles-vivas:[a&]:transition-colors":t==="danger"?"relative grid content-start gap-0.5 px-4 py-3 text-tinta no-underline [box-shadow:1px_0_0_var(--linea),_0_1px_0_var(--linea)] [&::after]:absolute [&::after]:top-4 [&::after]:right-4 [&::after]:[content:var(--texto-vacio)] group-[&]/tiles-vivas:gap-x-3 group-[&]/tiles-vivas:gap-y-0 [&::after]:w-2 [&::after]:h-2 group-[&]/tiles-vivas:px-3.5 group-[&]/tiles-vivas:py-3 [&::after]:rounded-full group-[&]/tiles-vivas:border group-[&]/tiles-vivas:rounded-xl group-[&]/tiles-vivas:border-linea/70 group-[&]/tiles-vivas:[a&]:hover:border-marca [&::after]:bg-error [a&]:hover:bg-hundido group-[&]/tiles-vivas:bg-superficie group-[&]/tiles-vivas:[a&]:hover:bg-superficie [a&]:hover:text-tinta [a&]:transition-colors group-[&]/tiles-vivas:shadow-suave group-[&]/tiles-vivas:[grid-template-columns:auto_minmax(0,_1fr)] group-[&]/tiles-vivas:[a&]:transition-colors":"relative grid content-start gap-0.5 px-4 py-3 text-tinta no-underline [box-shadow:1px_0_0_var(--linea),_0_1px_0_var(--linea)] group-[&]/tiles-vivas:gap-x-3 group-[&]/tiles-vivas:gap-y-0 group-[&]/tiles-vivas:px-3.5 group-[&]/tiles-vivas:py-3 group-[&]/tiles-vivas:border group-[&]/tiles-vivas:rounded-xl group-[&]/tiles-vivas:border-linea/70 group-[&]/tiles-vivas:[a&]:hover:border-marca [a&]:hover:bg-hundido group-[&]/tiles-vivas:bg-superficie group-[&]/tiles-vivas:[a&]:hover:bg-superficie [a&]:hover:text-tinta [a&]:transition-colors group-[&]/tiles-vivas:shadow-suave group-[&]/tiles-vivas:[grid-template-columns:auto_minmax(0,_1fr)] group-[&]/tiles-vivas:[a&]:transition-colors";return n?a`<a class=${d} data-seccion=${s} href=${Ve} onClick=${Je(n)}>${l}</a>`:a`<div class=${d} data-seccion=${s}>${l}</div>`}function Op(e){let o=e.saltadas??[];return o.length?`; ${Y(o.length,"línea ilegible","líneas ilegibles")} (${o.join(", ")})`:""}function Np(e){return`; ${e.con_clave_desde?`con clave desde ${e.con_clave_desde}`:"todavía sin clave"}; ${Y(e.anclas??0,"ancla diaria","anclas diarias")}`}function th(e){return/^(\d{4}-\d{2})\.jsonl:/.exec(e??"")?.[1]}function ah(e){return e.ok?a`<${qe}
      label="Cadena de auditoría"
      value="Íntegra"
      tone=${e.saltadas?.length?"warn":"ok"}
      hint=${`${Y(e.records,"registro verificado","registros verificados")}${Np(e)}${Op(e)}`}
    />`:a`<${qe}
    label="Cadena de auditoría"
    value="Rota"
    tone="danger"
    hint=${`Se rompe en ${e.brokenAt}${e.motivo?` (${e.motivo})`:""}, después de ${Y(e.records,"registro íntegro","registros íntegros")}${Np(e)}${Op(e)}`}
  />`}function Mp({result:e,error:o,checking:r,onVerify:t,onExportBroken:n,exporting:i=!1}){let s=a`<${F} label="Verificando la cadena" />`;e?s=ah(e):o&&(s=a`<${R} ...${o} />`);let l=e&&!e.ok?th(e.brokenAt):void 0;return a`<section class="grid items-start gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template:'text'_'state'_/_1fr] group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[44rem]:[grid-template:'state_text'_/_minmax(11rem,_14rem)_1fr]" aria-labelledby="auditoria-cadena">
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
  </section>`}var ha={user:"",tool:"",result:"",client:"",request_id:"",entrada:"",direccion:"",desde:"",hasta:""},nh=[["usuario","user"],["entrada","entrada"],["direccion","direccion"],["desde","desde"],["hasta","hasta"]],ih=/^\d{4}-\d{2}-\d{2}$/,sh=/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;function Pr(e,o){return o?e?.find(r=>r.nombre===o)?.etiqueta??o:"—"}function qi(e){return[{value:"",label:"Todos"},...(e??[]).map(o=>({value:o.nombre,label:o.etiqueta}))]}function jp(e){let o={...ha,request_id:Bi(e.referencia??"")??""};for(let[r,t]of nh)e[r]&&(o[t]=e[r]);return o}function _a(e){return`/auditoria?${new URLSearchParams(Object.entries(e).filter(([,r])=>r))}`}function mt(e){return[e.request_id,e.entrada,e.desde,e.hasta].some(o=>o.trim()!=="")}function Bi(e){return e.trim()?sh.exec(e)?.[0].toLowerCase():""}function ya(e){return Object.values(e).some(o=>o!=="")}function Fp(e,o,r={}){let t=new URLSearchParams;mt(o)||t.set("month",e);for(let[n,i]of Object.entries(r))t.set(n,i);for(let[n,i]of Object.entries(o)){let s=i.trim();!s||(n==="desde"||n==="hasta")&&!ih.test(s)||t.set(n,s)}return t}function zp(e,o,r){return`/audit/events?${Fp(e,o,{limit:String(50),...r?{cursor:String(r)}:{}})}`}function Oi(e,o,r="jsonl"){return`/audit/export?${Fp(e,o,r==="csv"?{formato:"csv"}:{})}`}function Up(e){let[o,r]=e.split("-").map(Number);if(!o||!r)return;let t=new Date(Date.UTC(o,r-1,1)),n=new Date(Date.UTC(o,r,1));return t.getTimezoneOffset()===0&&n.getTimezoneOffset()===0?void 0:{from:t.toISOString(),to:n.toISOString()}}function Oe({id:e}){return a`<a class="whitespace-nowrap" href=${Ve} onClick=${Je(`/entradas/${e}`)}><code>${e}</code></a>`}var lh="[grid-template-columns:minmax(6.5rem,_max-content)_minmax(0,_1fr)]",dh="[grid-template-columns:minmax(6.5rem,_1fr)_auto]";function _e({items:e,figures:o=!1}){return a`<dl class=${`grid gap-x-5 gap-y-1.5 m-0 ${o?dh:lh} [&_dd]:m-0 [&_dd]:wrap-anywhere [&_dt]:text-suave group-[&]/dashboard-side:text-nota [&_dd:has(>_ol)]:[grid-column:1_/_-1] group-[&]/grid:[&:has(>_dd_>_ol)]:[grid-template-columns:minmax(0,_1fr)_max-content]`}>
    ${e.map((r,t)=>[a`<dt key=${`${t}:label`}>${r.label}</dt>`,a`<dd key=${`${t}:value`}>${r.value}</dd>`])}
  </dl>`}var ph=new Set(["servidor","desconocido",""]),Vp=e=>e==null||e===""?"—":String(e);function Hp({record:e,catalog:o,onClose:r}){let t=[{label:"Fecha y hora",value:Ar(e.ts)},{label:"Usuario",value:ph.has(e.user)?Vp(e.user):a`<${K} to=${`/usuarios/${encodeURIComponent(e.user)}`}>${e.user}<//> (${Vp(e.role)})`},{label:"Operación",value:a`${Pr(o?.operaciones,e.tool)} <code>${e.tool}</code>`},{label:"Resultado",value:e.result==="ok"?a`<${W} tone="ok">Correcto<//>`:a`<${W} tone="danger">Error<//> ${e.code?a`<code>${e.code}</code>`:null}`},{label:"Canal",value:Pr(o?.canales,e.client)},{label:"Dirección de origen",value:e.address?a`<code>${e.address}</code>`:"sin dirección (consola, servidor o registro anterior)"},{label:"Entradas",value:e.ids.length?a`<span class="flex flex-wrap gap-x-2 gap-y-1">${e.ids.map(n=>a`<${Oe} key=${n} id=${n} />`)}</span>`:"—"},{label:"Commit del vault",value:e.commit?a`<code>${e.commit}</code>`:"—"},{label:"Versión que servía",value:e.served?a`<code>${e.served}</code>`:"—"},{label:"Referencia",value:e.request_id?a`<code>${e.request_id}</code>`:"—"},...e.confirmada?[{label:"Sesión",value:"confirmada con el segundo factor"}]:[],...e.veredicto?[{label:"Veredicto",value:e.veredicto}]:[],...e.counts?[{label:"Cantidades",value:Object.entries(e.counts).map(([n,i])=>`${n}: ${i}`).join(", ")}]:[],...e.cambios?[{label:"Cambios",value:a`<ul>
              ${e.cambios.map(n=>a`<li key=${n.clave}><code>${n.clave}</code>: ${JSON.stringify(n.antes)} → ${JSON.stringify(n.despues)}</li>`)}
            </ul>`}]:[],{label:"Huella",value:a`<code>${e.hash}</code> ${e.v===2?"(con clave)":"(SHA-256, sin clave)"}`},{label:"Huella anterior",value:a`<code>${e.prev}</code>`}];return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="auditoria-detalle">
    <${D} level=${3} id="auditoria-detalle">Registro del ${Ar(e.ts)}<//>
    <${_e} items=${t} />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} variant="secondary" onClick=${r}>Cerrar<//></div>
  </section>`}function ch(e,o){return(r,t)=>{let[n,i]=[e(r),e(t)],s=typeof n=="string"?n.localeCompare(String(i),"es",{numeric:!0}):n-Number(i);return o?-s:s}}function Gp(e){return[e.nowrap?"whitespace-nowrap":"",e.numeric?"[&&]:group-[&]/table:tabular-nums [&&]:group-[&]/table:text-end @max-[34rem]:group-[&]/table-fichas:text-start":""].filter(Boolean).join(" ")||void 0}function Kp({caption:e,columns:o,rows:r,rowKey:t,empty:n,order:i={key:""},onOrder:s}){if(!r.length)return a`<${Ie} title=${n} />`;let l=d=>!!(d.sort&&s),c=d=>l(d)?a`<button type="button" class="inline-flex items-center gap-1 -mx-1 px-1 py-0.5 border-0 [border-radius:0.25rem] bg-transparent font-semibold text-inherit hover:text-tinta in-[th[aria-sort=ascending]]:text-tinta in-[th[aria-sort=descending]]:text-tinta [&_svg]:transition-[transform,_opacity] [&_svg]:opacity-0 [&:hover_svg]:opacity-50 in-[th[aria-sort=ascending]]:[&_svg]:[rotate:180deg] in-[th[aria-sort=ascending]]:[&_svg]:opacity-100 in-[th[aria-sort=descending]]:[&_svg]:opacity-100" onClick=${()=>s?.({key:d.key,down:i.key===d.key&&!i.down})}>${d.label}<${Ae} name="abajo" size=${12} /></button>`:d.label,p=d=>l(d)?i.key===d.key?i.down?"descending":"ascending":"none":void 0;return a`<div class="relative overflow-x-auto border rounded-xl border-linea/70 [background:linear-gradient(to_right,_var(--superficie)_30%,_transparent)_left_/_2.5rem_100%_no-repeat_local,_linear-gradient(to_left,_var(--superficie)_30%,_transparent)_right_/_2.5rem_100%_no-repeat_local,_radial-gradient(farthest-side_at_0_50%,_var(--tinta),_transparent)_left_/_0.7rem_100%_no-repeat_scroll,_radial-gradient(farthest-side_at_100%_50%,_var(--tinta),_transparent)_right_/_0.7rem_100%_no-repeat_scroll,_var(--superficie)] shadow-suave group-[&]/listing:border-0 group-[&]/listing:border-t group-[&]/listing:rounded-none group-[&]/listing:border-linea supports-[color:color-mix(in_lab,_red,_red)]:[background:linear-gradient(to_right,_var(--superficie)_30%,_transparent)_left_/_2.5rem_100%_no-repeat_local,_linear-gradient(to_left,_var(--superficie)_30%,_transparent)_right_/_2.5rem_100%_no-repeat_local,_radial-gradient(farthest-side_at_0_50%,_color-mix(in_srgb,_var(--tinta)_20%,_transparent),_transparent)_left_/_0.7rem_100%_no-repeat_scroll,_radial-gradient(farthest-side_at_100%_50%,_color-mix(in_srgb,_var(--tinta)_20%,_transparent),_transparent)_right_/_0.7rem_100%_no-repeat_scroll,_var(--superficie)] group-[&]/listing:shadow-none group-[[aria-busy=true]]/results:[cursor:progress] group-[[aria-busy=true]]/results:opacity-60" role="region" aria-label=${e} tabindex="0">
    <table class="group/table-fichas group/table w-full border-collapse @max-[34rem]:[&_thead]:hidden @max-[34rem]:block @max-[34rem]:[&_tbody]:block @max-[34rem]:[&_tr]:grid @max-[34rem]:[&_tr]:gap-1 @max-[34rem]:[&_td]:flex @max-[34rem]:[&_td]:items-baseline @max-[34rem]:[&_td]:gap-2 @max-[34rem]:[&_td:not(:first-child)::before]:[content:attr(data-rotulo)] @max-[34rem]:[&_td]:h-auto @max-[34rem]:[&_td:not(:first-child)::before]:w-28 [&_td]:h-11 @max-[34rem]:[&_tr]:px-3 @max-[34rem]:[&_tr]:py-2.5 @max-[34rem]:[&_td]:p-0 [&_th]:px-2.5 [&_th]:first:pl-3.5 [&_th]:last:pr-3.5 [&_td]:px-2.5 [&_td]:first:pl-3.5 [&_td]:last:pr-3.5 [&_th]:py-2 [&_td]:py-1.5 @max-[34rem]:[&_tr]:border-b @max-[34rem]:[&_tr]:border-linea @max-[34rem]:[&_tr]:last:border-0 @max-[34rem]:[&_td]:border-0 [&_th]:border-b [&_th]:border-linea [&_td]:border-b [&_td]:border-linea [&_tbody_tr:last-child_td]:border-b-0 [&_th]:bg-hundido [&_tbody_tr]:hover:bg-accion-tenue/55 @max-[34rem]:[&_td]:whitespace-normal @max-[34rem]:[&_td:not(:first-child)::before]:text-nota @max-[34rem]:[&_td:not(:first-child)::before]:text-tenue [&_th]:text-left [&_td]:text-left [&_th]:text-nota [&_th]:font-semibold [&_th]:whitespace-nowrap [&_th]:text-suave @max-[34rem]:[&_td:not(:first-child)::before]:shrink-0 [&_th]:align-middle [&_td]:align-middle [&_tbody_tr]:transition-colors">
      <caption class="sr-only">${e}</caption>
      <thead>
        <tr>
          ${o.map(d=>a`<th key=${d.key} scope="col" class=${Gp(d)} aria-sort=${p(d)}>${c(d)}</th>`)}
        </tr>
      </thead>
      <tbody>
        ${r.map(d=>a`<tr key=${t(d)}>
            ${o.map(m=>a`<td key=${m.key} class=${Gp(m)} data-rotulo=${m.label}>${m.render(d)}</td>`)}
          </tr>`)}
      </tbody>
    </table>
  </div>`}function uh({rows:e,pageSize:o,start:r,...t}){let[n,i]=b(r??{key:""}),[s,l]=b(0);G(()=>l(0),[e.length,n.key,n.down]);let c=t.columns.find(g=>g.key===n.key)?.sort,p=c?[...e].sort(ch(c,!!n.down)):e,d=s<e.length?s:0,m=o?p.slice(d,d+o):p;return a`<${Kp} ...${t} rows=${m} order=${n} onOrder=${i} />
    ${o&&e.length>o?a`<div class="px-4 py-2 border-t border-linea text-nota text-suave"><${co} offset=${d} limit=${o} total=${e.length} onChange=${l} /></div>`:null}`}function de(e){return e.pageSize||e.columns.some(o=>o.sort)?a`<${uh} ...${e} />`:Kp(e)}function mh(e,o){return[{key:"ts",label:"Fecha y hora",nowrap:!0,render:r=>Ar(r.ts)},{key:"user",label:"Usuario",nowrap:!0,render:r=>r.user},{key:"tool",label:"Operación",render:r=>a`<span title=${r.tool}>${Pr(e?.operaciones,r.tool)}</span>`},{key:"ids",label:"Entradas",render:r=>r.ids.length?a`<span class="flex flex-wrap gap-x-2 gap-y-1">${r.ids.map(t=>a`<${Oe} key=${t} id=${t} />`)}</span>`:"—"},{key:"result",label:"Resultado",nowrap:!0,render:r=>r.result==="ok"?a`<${W} tone="ok">Correcto<//>`:a`<${W} tone="danger">Error<//> ${r.code?a`<code>${r.code}</code>`:null}`},{key:"address",label:"Dirección",nowrap:!0,render:r=>r.address?a`<code>${r.address}</code>`:"—"},{key:"client",label:"Canal",nowrap:!0,render:r=>Pr(e?.canales,r.client)},{key:"request",label:"Referencia",render:r=>r.request_id?a`<code class="inline-block min-w-36 wrap-anywhere">${r.request_id}</code>`:"—"},{key:"open",label:"Registro",nowrap:!0,render:r=>a`<${_} variant="secondary" onClick=${()=>o(r)}>Ver<span class="sr-only"> el registro de ${Ar(r.ts)}</span><//>`}]}function Qp({records:e,catalog:o,onOpen:r}){return a`<${de}
    caption="Registros de auditoría"
    columns=${mh(o,r)}
    rows=${e}
    rowKey=${t=>t.hash}
    empty="No hay registros con esos filtros."
  />`}var fh={"/":["Empiece por «Requiere su atención»: cada fila dice qué espera y su botón lleva a la página donde se resuelve.","«Todo en orden» junta las comprobaciones que están en cero: ahí no hay nada que hacer.","Si editó notas en el servidor con Obsidian, «Sincronizar» las confirma sin esperar el período de calma.","El estado se renueva solo cada minuto; «Actualizar» lo pide de nuevo junto con el informe de salud.","Al pie, una línea dice desde cuándo corre el servidor y con qué código; su vault y su mantenimiento están en Sistema → Servidor."],"/proyectos":["Use las pestañas para ver todos los proyectos, los que tienen entradas por verificar o los que están al día.","Abra un proyecto para ver sus módulos, sus repositorios, su base de datos, sus grafos y sus contratos.","«Nuevo proyecto» registra un sistema que todavía no está en la base, con su código y sus repositorios."],"/documentos":["Filtre por proyecto y módulo, o busque por el título del documento.","Abra un documento para leer su resumen, ver sus versiones y descargar el archivo.","«Registrar documento» sube un archivo nuevo; una versión nueva se sube desde la página del documento."],"/entradas":["Escriba en el buscador para ordenar por relevancia, o filtre por proyecto, tipo y estado; «Más filtros» tiene el módulo, la familia, la verificación, la etiqueta, la fecha y el orden.","Abra una entrada para leerla, editar sus campos o sus secciones, o proponer un cambio sensible.","«Nueva entrada» registra un fix, una funcionalidad, una decisión o un conocimiento; «Eliminadas» muestra la papelera."],"/propuestas":["Abra una propuesta para ver qué cambia en la entrada: lo que se quita y lo que se agrega.","«Aprobar» aplica el cambio sobre la versión actual de la entrada; «Rechazar» lo descarta con un comentario.","Nadie decide su propia propuesta: la revisa otra persona con rol de revisor o de administrador."],"/verificacion":["En «Conocimiento», arriba va lo más leído, lo reportado y lo más grave; debajo de cada entrada dice por qué. «Más antiguas primero» deja el orden por fecha.","Abra cada entrada y compárela con el código, el commit o el documento. Para verificarla, responda la lista de control de su tipo; un «No» la devuelve al autor.","En «Catálogo», abra la muestra de cada grupo y, si está bien, acepte el grupo entero.","En «Para revisar de nuevo», confirme que lo verificado sigue vigente (a los 90, 180 o 365 días según la criticidad del proyecto), o devuélvalo a su autor.","Quien escribió una entrada o la editó por última vez no la verifica: puede devolverla, y la verifica otro revisor."],"/usuarios":["El lector consulta; el contribuidor registra y propone; el revisor verifica y aprueba; el administrador gestiona todo.","Abra un usuario para cambiar su rol o sus proyectos, renovar su token o revocarlo.","«Nuevo usuario» entrega un enlace para que la persona elija su contraseña; lo que se entrega se muestra una sola vez."],"/auditoria":["Arriba está la integridad del registro: si la cadena está rota, dice dónde y permite exportar el tramo afectado.","Elija el mes y filtre por fechas, usuario, operación, canal, entrada o dirección de origen; «Ver» abre un registro completo.","«Referencia» busca en todos los meses el código que muestra un aviso de error; «Exportar» baja lo filtrado en JSONL o en CSV."],"/salud":["Arriba, el resumen del informe y la fecha en que se hizo; debajo, solo las comprobaciones que encontraron algo, y al final, en «Todo en orden», las que están en cero.","Cada hallazgo trae su acción ahí mismo: corregir una nota o un campo, elegir el destino de un enlace roto, conservar un ID, registrar un adjunto, relacionar dos entradas, devolver un cambio a su autor, respaldar o liberar el vault.","Cada comprobación muestra hasta 50 hallazgos; «Ver más» trae los siguientes.","«Revisar de nuevo» rehace el informe al momento; si no, se rehace solo cuando cambia el vault."],"/grafos":["En «Grafos», cada repositorio activo muestra su grafo de código, con la rama, el commit y los días que tiene.","«Constructor» dice si el proceso que arma los grafos está encendido, su último informe y sus trabajos.","En «Credenciales» se cargan las credenciales de GitLab; un repositorio nuevo se agrega desde su proyecto, con «Configurar paso a paso»."],"/vencimientos":["Una sola lista, por fecha, de lo que vence en los próximos días y de lo ya vencido: tokens, el certificado, las credenciales de GitLab, las revisiones del conocimiento, los documentos para revisar, el fin de acceso de las personas y la próxima prueba del respaldo.","Lo vencido va arriba; cada fila dice cuántos días faltan y lleva a donde se resuelve.","Se filtra por clase y por proyecto. El servidor prueba solo la restauración del respaldo el día del mes de backup.testDay."],"/seguimiento":["Una fila por persona con lo que tiene abierto en el ciclo: lo que espera a QA y desde cuándo, lo devuelto, lo verificado que no llegó a la rama principal y lo resuelto sin sus commits en la rama.","Una persona frenada tiene algo devuelto, sin evidencia o sin integrar, o más cambios esperando a QA que el tope; su agente no toma trabajo nuevo hasta cerrarlo.","Cada número abre su lista; el tope y los días para integrar se cambian en Sistema → Servidor → Configuración."],"/mi-dia":["Arriba, lo asignado a usted: primero lo vencido, en rojo, y después por su plazo.","Cada elemento dice qué le pide (revisar, verificar, retomar o completar la evidencia) y quién se lo asignó.","Debajo, lo que un revisor le devolvió y sus propuestas que todavía esperan."],"/consulta":["Escriba lo que busca (un síntoma, una opción, una tabla) y elija «Buscar»; filtre por proyecto o por tipo si hace falta.","Cada resultado dice su confianza: «Verificada» la comprobó una persona; «Sin verificar» es una hipótesis.","Abra una entrada para leerla; abajo, «Qué cambió desde que se verificó» y si le sirvió, estaba mal o ya no vale."],"/indicadores":["Arriba, cómo está la base hoy: las colas y su espera, lo verificado, lo leído y quién tiene el kit al día.","Debajo, semana por semana: quién escribe y quién lee, los veredictos y su ritmo, y lo que reportan quienes consultan.","Filtre por proyecto o por fechas; el administrador arma desde aquí el «Informe del mes»."],"/servidor":["«Estado» dice cómo corre el servidor y permite reiniciarlo, confirmar ya las ediciones del vault («Sincronizar»), volver a leerlo («Recargar») y cambiar los secretos con que arranca.","«Configuración» cambia las claves del servidor; las que se aplican al reiniciar lo dicen al guardarlas.","«Respaldo» programa la copia diaria, la hace al momento y prueba que se pueda restaurar."]};function Te(e){return fh[e]}var gh=[{value:"",label:"Todos"},{value:"ok",label:"Correctos"},{value:"error",label:"Con error"}],$h="Pegue la referencia como aparece en la tabla o en el aviso del error: 36 caracteres con guiones.",bh="«Desde» es posterior a «Hasta».";function Yp({params:e}){let o=T("/audit/months"),r=T("/audit/verify"),t=T("/audit/operations"),[n,i]=b(""),[s,l]=b(()=>jp(e)),[c,p]=b(s),[d,m]=b(""),[g,u]=b(""),[f,h]=b(0),[$,w]=b(null),v=n||o.data?.[0]||"",k=T(v?zp(v,c,f):null),C=re(async O=>{let L=await I.download(Oi(v,c,O));ur(L.blob,ut(L.disposition))}),y=re(async O=>{let L=await I.download(Oi(O,ha));ur(L.blob,ut(L.disposition))}),E=O=>{let L=Bi(O.request_id),Q=O.desde!==""&&O.hasta!==""&&O.desde>O.hasta;if(m(L===void 0?$h:""),u(Q?bh:""),L===void 0||Q)return l(O),!1;let S={...O,request_id:L,entrada:O.entrada.trim().toUpperCase(),direccion:O.direccion.trim()};return l(S),p(S),h(0),w(null),!0},B=O=>{O.preventDefault(),E(s)&&k.reload()},M=o.loading?a`<${F} label="Cargando los meses" />`:null;if(o.data&&!o.data.length)M=a`<${Ie} title="Todavía no hay registros de auditoría." />`;else if(o.data){let O=mt(c),L=O?void 0:Up(v),Q=k.data?.meses??[],S=k.data?.total??0,A=ya(c)?Y(S,"registro","registros"):"el mes";M=a`<form class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="search" aria-label="Filtrar los registros" onSubmit=${B}>
        <${x} id="auditoria-mes" label="Mes" hint=${mt(s)?"Con referencia, entrada o fechas se busca en todos los meses.":void 0}>
          <${V}
            id="auditoria-mes"
            value=${v}
            onChange=${P=>{i(P),h(0),w(null)}}
            options=${o.data.map(P=>({value:P,label:hi(P)}))}
            disabled=${mt(s)}
          />
        <//>
        <${x} id="auditoria-desde" label="Desde">
          <${q} id="auditoria-desde" type="date" value=${s.desde} onInput=${P=>E({...s,desde:P})} />
        <//>
        <${x} id="auditoria-hasta" label="Hasta" error=${g}>
          <${q}
            id="auditoria-hasta"
            type="date"
            value=${s.hasta}
            onInput=${P=>E({...s,hasta:P})}
            invalid=${g!==""}
            describedBy=${g?"auditoria-hasta-error":void 0}
          />
        <//>
        <${x} id="auditoria-operacion" label="Operación">
          <${V}
            id="auditoria-operacion"
            value=${s.tool}
            onChange=${P=>E({...s,tool:P})}
            options=${qi(t.data?.operaciones)}
          />
        <//>
        <${x} id="auditoria-canal" label="Canal">
          <${V}
            id="auditoria-canal"
            value=${s.client}
            onChange=${P=>E({...s,client:P})}
            options=${qi(t.data?.canales)}
          />
        <//>
        <${x} id="auditoria-resultado" label="Resultado">
          <${V} id="auditoria-resultado" value=${s.result} onChange=${P=>E({...s,result:P})} options=${gh} />
        <//>
        <${x} id="auditoria-usuario" label="Usuario">
          <${q}
            id="auditoria-usuario"
            value=${s.user}
            onInput=${P=>l({...s,user:P.toLowerCase()})}
            placeholder="jperez"
            maxLength=${40}
            describedBy="auditoria-nota"
            autocomplete="off"
          />
        <//>
        <${x} id="auditoria-entrada" label="Entrada" hint="Su ID, o USR- y el usuario.">
          <${q}
            id="auditoria-entrada"
            value=${s.entrada}
            onInput=${P=>l({...s,entrada:P})}
            placeholder="FIX-MV3-20261124-ABCD"
            maxLength=${80}
            describedBy="auditoria-entrada-hint auditoria-nota"
            autocomplete="off"
          />
        <//>
        <${x} id="auditoria-direccion" label="Dirección de origen">
          <${q}
            id="auditoria-direccion"
            value=${s.direccion}
            onInput=${P=>l({...s,direccion:P})}
            placeholder="10.0.0.25"
            maxLength=${45}
            describedBy="auditoria-nota"
            autocomplete="off"
          />
        <//>
        <${x} id="auditoria-referencia" label="Referencia" hint="Se busca en todos los meses." error=${d} wide>
          <${q}
            id="auditoria-referencia"
            value=${s.request_id}
            onInput=${P=>l({...s,request_id:P})}
            maxLength=${120}
            invalid=${d!==""}
            describedBy=${d?"auditoria-referencia-hint auditoria-referencia-error":"auditoria-referencia-hint"}
            autocomplete="off"
          />
        <//>
        <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${_} type="submit">Filtrar<//>
          <${_} variant="secondary" disabled=${!ya(c)&&!ya(s)} onClick=${()=>E(ha)}>Quitar los filtros<//>
        </div>
      </form>
      <p id="auditoria-nota" class="text-suave text-nota group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
        El usuario, la entrada, la dirección y la referencia se buscan por su valor exacto, como aparecen en el registro. La dirección se guarda en cada pedido
        desde el panel, la API y el MCP; los registros anteriores la tienen solo en los ingresos y los tokens rechazados.
        ${L?` Este mes va del ${Z(L.from)} al ${Z(L.to)}, hora local: la auditoría cuenta los meses en UTC.`:""}
        ${O&&Q.length?` Se encontraron registros en ${Q.map(hi).join(", ")}.`:""}
      </p>
      ${k.error?a`<${R} ...${k.error} onRetry=${k.reload} />`:null}
      ${k.data&&S>0?a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
              <${_} variant="secondary" busy=${C.busy} onClick=${()=>C.run("jsonl")}>Exportar ${A} (JSONL)<//>
              <${_} variant="secondary" busy=${C.busy} onClick=${()=>C.run("csv")}>Exportar ${A} (CSV)<//>
            </div>`:null}
      ${$?a`<${Hp} record=${$} catalog=${t.data??void 0} onClose=${()=>w(null)} />`:null}
      ${k.data?a`<${Qp} records=${k.data.registros} catalog=${t.data??void 0} onOpen=${w} />
              ${S>50?a`<${co} offset=${f} limit=${50} total=${S} busy=${k.loading} onChange=${h} />`:null}`:k.loading?a`<${F} label="Cargando los registros" />`:null}`}return a`<${J}
    help=${Te("/auditoria")} title="Auditoría">
    <${Mp}
      result=${r.data}
      error=${r.error}
      checking=${r.loading}
      onVerify=${r.reload}
      onExportBroken=${y.run}
      exporting=${y.busy}
    />
    <section class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="auditoria-registros">
      <${D} level=${2} id="auditoria-registros">Registros<//>
      ${o.error?a`<${R} ...${o.error} onRetry=${o.reload} />`:null}
      ${t.error?a`<${R} ...${t.error} onRetry=${t.reload} />`:null}
      ${M}
    </section>
  <//>`}var Xp=["[--orden:0]","[--orden:1]","[--orden:2]","[--orden:3]","[--orden:4]","[--orden:5]","[--orden:6]","[--orden:7]","[--orden:8]","[--orden:9]","[--orden:10]","[--orden:11]","[--orden:12]","[--orden:13]","[--orden:14]","[--orden:15]"],vh=["h-[0%]","h-[1%]","h-[2%]","h-[3%]","h-[4%]","h-[5%]","h-[6%]","h-[7%]","h-[8%]","h-[9%]","h-[10%]","h-[11%]","h-[12%]","h-[13%]","h-[14%]","h-[15%]","h-[16%]","h-[17%]","h-[18%]","h-[19%]","h-[20%]","h-[21%]","h-[22%]","h-[23%]","h-[24%]","h-[25%]","h-[26%]","h-[27%]","h-[28%]","h-[29%]","h-[30%]","h-[31%]","h-[32%]","h-[33%]","h-[34%]","h-[35%]","h-[36%]","h-[37%]","h-[38%]","h-[39%]","h-[40%]","h-[41%]","h-[42%]","h-[43%]","h-[44%]","h-[45%]","h-[46%]","h-[47%]","h-[48%]","h-[49%]","h-[50%]","h-[51%]","h-[52%]","h-[53%]","h-[54%]","h-[55%]","h-[56%]","h-[57%]","h-[58%]","h-[59%]","h-[60%]","h-[61%]","h-[62%]","h-[63%]","h-[64%]","h-[65%]","h-[66%]","h-[67%]","h-[68%]","h-[69%]","h-[70%]","h-[71%]","h-[72%]","h-[73%]","h-[74%]","h-[75%]","h-[76%]","h-[77%]","h-[78%]","h-[79%]","h-[80%]","h-[81%]","h-[82%]","h-[83%]","h-[84%]","h-[85%]","h-[86%]","h-[87%]","h-[88%]","h-[89%]","h-[90%]","h-[91%]","h-[92%]","h-[93%]","h-[94%]","h-[95%]","h-[96%]","h-[97%]","h-[98%]","h-[99%]","h-[100%]"];function xa(e){return Xp[Math.min(Math.max(0,e),Xp.length-1)]??"[--orden:0]"}function Jp(e){return vh[Math.min(Math.max(0,Math.round(e)),100)]??"h-[0%]"}function wa({label:e,series:o,rows:r}){let t=Math.max(1,...r.flatMap(i=>i.values)),n=r.map(i=>`${i.label}, ${i.values.map((s,l)=>`${s} ${o[l]?.name.toLowerCase()}`).join(" y ")}`).join("; ");return a`<div class="grid items-end gap-2 h-36 pt-4 [grid-auto-columns:minmax(0,_1fr)] [grid-auto-flow:column]" role="img" aria-label=${`${e}: ${n}`}>
      ${r.map((i,s)=>a`<div key=${i.key} class=${`grid gap-1.5 h-full text-center [grid-template-rows:1fr_auto] ${xa(s)}`}>
          <div class="flex items-end justify-center gap-1 border-b border-linea">
            ${i.values.map((l,c)=>a`<span key=${c} class=${`relative w-full max-w-4.5 [border-top-left-radius:var(--radius-xs)] [border-top-right-radius:var(--radius-xs)] [transform-origin:bottom] animate-[crece_0.6s_calc(var(--orden)_*_45ms)_var(--ease-suave)_both] [&_b]:absolute [&_b]:[inset-inline:0px] [&_b]:-top-4 [&_b]:font-semibold [&_b]:text-[0.6875rem] [&_b]:text-suave ${Jp(Math.max(3,l/t*100))} ${o[c]?.color??"bg-tenue"}`}><b>${l}</b></span>`)}
          </div>
          <span class="text-[0.6875rem] text-tenue">${i.label}</span>
        </div>`)}
    </div>
    <p class="flex flex-wrap gap-4 text-nota text-suave [&_span]:inline-flex [&_span]:items-center [&_span]:gap-1.5 [&_i]:w-2.5 [&_i]:h-2.5 [&_i]:rounded-full">${o.map(i=>a`<span key=${i.name}><i class=${i.color}></i>${i.name}</span>`)}</p>`}function ka({part:e,total:o,label:r,detail:t,color:n="var(--accion)",size:i=96}){let s=o?Math.round(e/o*100):0;return a`<div class="flex items-center gap-3.5 [&_p]:mt-0.5 [&_p]:text-nota [&_svg]:shrink-0">
    <svg width=${i} height=${i} viewBox="0 0 100 100" role="img" aria-label=${`${r}: ${s} %`}>
      <circle cx="50" cy="50" r="41" fill="none" stroke="var(--accion-tenue)" stroke-width="8" />
      <circle class="animate-[dibuja_1s_0.1s_var(--ease-suave)_both]" cx="50" cy="50" r="41" fill="none" stroke=${n} stroke-width="8" stroke-linecap="round" pathLength="100" stroke-dasharray=${`${s} 100`} transform="rotate(-90 50 50)" />
      <text x="50" y="57.5" text-anchor="middle" font-size="21" font-weight="500" fill="var(--tinta)">${s}%</text>
    </svg>
    <div><b>${r}</b>${t?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${t}</p>`:null}</div>
  </div>`}function Zp({report:e,toServer:o}){let r=$d(e.codigo);return a`<p class="text-nota text-suave">
    Servidor en marcha desde el ${Z(e.iniciado)}${r==="—"?"":`, con ${r}`}.
    ${o?a`<${K} to="/servidor">Ver el servidor<//>`:null}
  </p>`}var hh=14,_h=864e5,yh={activo:{tone:"ok",label:"Activo"},"por-vencer":{tone:"warn",label:"Vence pronto"},vencido:{tone:"danger",label:"Vencido"},revocado:{tone:"neutral",label:"Revocado"}};function xh(e,o){if(!e.active)return"revocado";let r=Date.parse(e.expires)-o;return r<=0?"vencido":r<=hh*_h?"por-vencer":"activo"}function Jo({user:e,now:o=Date.now()}){let{tone:r,label:t}=yh[xh(e,o)];return a`<${W} tone=${r} dot>${t}<//>`}function ec({tokens:e}){return a`<ul class="grid gap-1 p-0 list-none">
    ${e.map(o=>a`<li key=${o.user}>
        <${K} to=${`/usuarios/${o.user}`}>${o.user}<//> · ${o.name} · vence el ${Z(o.expires)} <${Jo} user=${{active:!0,expires:o.expires}} />
      </li>`)}
  </ul>`}function oc({files:e}){return a`<ul class="grid gap-1 p-0 list-none">
    ${e.map(o=>a`<li key=${o}><code class="wrap-anywhere">${o}</code></li>`)}
  </ul>`}function wh(e){let o=`${e.count} `;return e.text.startsWith(o)?{count:String(e.count),rest:e.text.slice(o.length)}:{rest:e.text}}var rc={vault:["salud","salud"],conocimiento:["verificacion","verificacion"],revision:["reloj","verificacion"],catalogo:["caja","proyectos"],propuestas:["propuestas","propuestas"],fuera_de_rama:["grafos","grafos"],sin_evidencia:["ojo","salud"],sin_verificar:["reloj","verificacion"],estancados:["reloj","documentos"],documentos:["documentos","documentos"],parecidas:["gemelas","entradas"],tokens:["llave","usuarios"],archivos:["servidor","servidor"],kit:["usuarios","usuarios"],grafos:["grafos","grafos"]};function kh(e){let{count:o,rest:r}=wh(e);return o?a`<span class="flex-none text-destacado font-bold tabular-nums text-end [min-width:2ch] group-[:first-child]/attention-task:text-grande">${o}</span> <span>${r}</span>`:r}function tc({tasks:e,tokens:o,files:r,syncing:t,onSync:n}){return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="inicio-atencion">
    <${D} level=${2} id="inicio-atencion">Requiere su atención<//>
    ${e.length?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${Y(e.length,"tarea espera","tareas esperan")}: empiece por la de arriba.</p>
            <ol class="grid p-0 list-none">
              ${e.map((i,s)=>a`<li key=${i.key} class=${`group/attention-task py-1.5 border-t border-linea animate-[llega_0.35s_calc(var(--orden,_0)_*_40ms)_var(--ease-suave)_both] first:mb-1 first:px-3 first:py-3 [&:not(:first-child)]:px-3 first:border-0 first:rounded-lg [&:nth-child(2)]:border-0 first:[background:linear-gradient(100deg,_var(--accion-tenue),_var(--superficie)_60%,_var(--compa))] ${xa(s)}`} data-seccion=${rc[i.key]?.[1]??"salud"}>
                  <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                    <span class="grid place-items-center self-start w-9 h-9 rounded-lg bg-accion-tenue text-accion shrink-0 group-[:first-child]/attention-task:bg-s1 group-[:first-child]/attention-task:text-marfil group-[&]/tiles-vivas:[grid-row:span_3_/_span_3]" aria-hidden="true"><${Ae} name=${rc[i.key]?.[0]??"salud"} size=${17} /></span>
                    <span class="flex [flex:1_1_14rem] items-baseline gap-3 min-w-0 group-[:first-child]/attention-task:font-semibold">${kh(i)}</span>
                    ${i.to?a`<${K} to=${i.to} variant=${s?"secondary":"primary"}>${i.action}<//>`:n?a`<${_} variant="secondary" busy=${t} onClick=${n}>${i.action}<//>`:null}
                  </div>
                  ${i.key==="tokens"&&o.length?a`<details class="mt-1.5 text-nota [&>summary]:w-fit [&>summary]:text-accion"><summary>Ver cuáles</summary><${ec} tokens=${o} /></details>`:null}
                  ${i.key==="archivos"&&r.length?a`<details class="mt-1.5 text-nota [&>summary]:w-fit [&>summary]:text-accion"><summary>Ver cuáles</summary><${oc} files=${r} /></details>`:null}
                </li>`)}
            </ol>`:a`<p class="px-3 py-2 rounded-lg bg-ok-tenue font-medium text-ok">Nada espera a una persona.</p>`}
  </section>`}function Ea({checks:e,id:o="inicio-en-orden",lead:r="Estas comprobaciones no necesitan nada."}){return e.length?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby=${o}>
    <${D} level=${2} id=${o}>Todo en orden<//>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${r}</p>
    <ul class="grid gap-1 p-0 list-none [grid-template-columns:repeat(auto-fill,_minmax(min(14rem,_100%),_1fr))] group-[&]/dashboard-side:grid-cols-1 group-[&]/dashboard-side:text-nota">
      ${e.map(t=>a`<li key=${t.key} class="relative pl-5 text-suave [&::before]:absolute [&::before]:left-0.5 [&::before]:[content:var(--texto-visto)] [&::before]:font-bold [&::before]:text-ok">${t.text}</li>`)}
    </ul>
  </section>`:null}var Eh={propuesta:"Revisar la propuesta",verificacion:"Verificar",estancado:"Retomarlo o descartarlo",sin_evidencia:"Completar su evidencia"};function ac({items:e,links:o}){return e.length?a`<ul class="grid gap-1 p-0 list-none">
    ${e.map(r=>{let t=r.tipo==="propuesta"?`/propuestas/${r.id}`:`/entradas/${r.id}`;return a`<li key=${r.id}>
        <${W} tone=${r.vencido?"danger":"neutral"} dot=${r.vencido}>${r.vencido?"Venció el":"Vence el"} ${se(r.vence_el)}<//>
        ${o?a`<${K} to=${t}>${r.id}<//>`:a`<code class="wrap-anywhere">${r.id}</code>`} · ${r.titulo}
        <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${Eh[r.tipo]}${r.motivo?`. ${r.asignado_por}: ${r.motivo}`:""}</p>
      </li>`})}
  </ul>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Nada asignado a usted.</p>`}function Sh(e){return e.dias_vencida?`venció el ${se(e.vence_el)}, hace ${e.dias_vencida===1?"1 día":`${e.dias_vencida} días`}`:`vence el ${se(e.vence_el)}`}function Sa({reviews:e,empty:o,onKeep:r,busy:t=!1}){return e.length?a`<ul class="grid gap-1.5 p-0 m-0 list-none">
    ${e.map(n=>a`<li key=${n.user} class="flex flex-wrap items-baseline gap-x-2 gap-y-1 px-3 py-2 rounded-lg bg-hundido">
        <${K} to=${`/usuarios/${n.user}`}>${n.name}<//>
        <span class="text-nota text-suave">${n.user} · ${to(n.role)} · ${n.projects.includes("*")?"todos los proyectos":n.projects.join(", ")||"sin proyectos"}</span>
        <span class="text-nota ${n.dias_vencida>14?"text-error font-medium":"text-suave"} basis-full">La revisión ${Sh(n)}.</span>
        ${r?a`<${_} variant="secondary" size="sm" busy=${t} onClick=${()=>r(n)}>Sigue igual<//>`:null}
      </li>`)}
  </ul>`:a`<p class="px-4 py-3 text-suave">${o}</p>`}function Ni({day:e,links:o}){return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="mi-dia-asignado">
    <${D} level=${2} id="mi-dia-asignado">Asignado a usted<//>
    <${ac} items=${e.asignado} links=${o} />
  </section>`}function nc(){let e=xe(),o=T("/me/dia"),r=re(async n=>{await I.post(`/users/${n.user}/revision`,{decision:"sigue",rol:n.role,proyectos:n.projects}),U({kind:"ok",title:"Acceso confirmado",detail:`${n.name} sigue con el mismo rol y los mismos proyectos.`}),o.reload()}),t=ce(e?.user.role??"","revisor");return a`<${J} help=${Te("/mi-dia")} title="Mi día" description="Lo que le toca hoy: lo asignado a usted, lo que le devolvieron y sus propuestas que esperan.">
    ${o.error?a`<${R} ...${o.error} onRetry=${o.reload} />`:null}
    ${o.data?a`<${Ni} day=${o.data} links=${t} />
            <${fa} returned=${o.data.devueltas} proposals=${o.data.propuestas} total=${o.data.propuestas.length} />
            ${o.data.accesos_por_revisar?.length?a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave" aria-labelledby="mi-dia-accesos">
                    <${D} level=${2} id="mi-dia-accesos">Accesos por revisar<//>
                    <${Sa} reviews=${o.data.accesos_por_revisar} empty="No hay accesos por revisar." onKeep=${n=>r.run(n)} busy=${r.busy} />
                  </section>`:null}`:o.loading?a`<${F} label="Cargando su día" />`:null}
  <//>`}var ic={fallido:{label:"Falló",tone:"danger"},sin_enviar:{label:"Sin enviar",tone:"warn"},construyendo:{label:"Construyendo",tone:"info"},en_cola:{label:"En cola",tone:"info"},construido:{label:"Al día",tone:"ok"}};function fc(e){return Object.hasOwn(ic,e)?ic[e]:{label:e,tone:"neutral"}}function Dr(e,o){let r=e?.grafos.some(n=>n.estado==="en_cola"||n.estado==="construyendo")??!1,t=o?.en_curso?.some(n=>n.fase==="construir")??!1;return r||t||(o?.cola.length??0)>0}var sc={encendido:{label:"Encendido",tone:"ok"},reiniciando:{label:"Reiniciándose",tone:"warn"},fallo:{label:"No arrancó",tone:"danger"},detenido:{label:"Detenido",tone:"neutral"}};function gc(e){return Object.hasOwn(sc,e)?sc[e]:{label:e,tone:"neutral"}}function $c(e){return e?.estado==="encendido"||e?.estado==="reiniciando"}var Ch=6e4;function wo(e,o=Date.now()){if(!e)return"nunca";let r=Math.floor((o-Date.parse(e))/Ch);if(r<1)return"hace un momento";if(r<60)return`hace ${r} min`;let t=Math.floor(r/60);if(t<24)return`hace ${t} h`;let n=Math.floor(t/24);return`hace ${n} ${n===1?"día":"días"}`}function Ra(e){let o=Math.round(e/1e3);if(o<60)return`${o} s`;let r=Math.round(o/60);if(r<60)return`${r} min`;let t=Math.floor(r/60),n=r%60;return n?`${t} h ${n} min`:`${t} h`}function La(e,o=Date.now(),r){if(e.fase==="revisar")return"revisando GitLab";let t=Math.max(0,o-Date.parse(e.desde)),n=e.estimado_ms??r,i=[];return n!==void 0&&i.push(`la última vez tardó ${Ra(n)}`),e.carril==="pesado"&&i.push("pesado"),`construyendo${e.de_cero?" de cero":""} desde hace ${Ra(t)}${i.length?` (${i.join(", ")})`:""}`}var lc={pedido:"pedido del panel",cambio:"cambió en GitLab",revision:"le toca revisar",programada:"reconstrucción de cero programada"};function bc(e){return Object.hasOwn(lc,e)?lc[e]:e}function vc(e){let o=Math.min(e.pesados??e.paralelo,e.paralelo),r=e.ventana&&e.ventana.desde!==e.ventana.hasta?`, las pesadas solo de ${e.ventana.desde} a ${e.ventana.hasta}`:"";return`revisa cada repositorio cada ${e.intervaloMinutos} min; ${e.paralelo} a la vez, ${o} ${o===1?"pesado":"pesados"} (más de ${e.umbralPesadoMinutos??10} min); de cero cada ${e.reconstruirCadaDias} días desde las ${e.horaReconstruccion} h${r}`}function ji(e){if(e===void 0)return"—";let o=["B","KB","MB","GB","TB"],r=e,t=0;for(;r>=1024&&t<o.length-1;)r/=1024,t+=1;return`${new Intl.NumberFormat("es",{maximumFractionDigits:t?1:0}).format(r)} ${o[t]}`}function hc(e,o=Date.now()){return e?e.estado==="ok"?{label:"Funciona",tone:"ok",detail:`GitLab respondió ${wo(e.en,o)}.`}:{label:"Falla",tone:"danger",detail:`Ningún repositorio respondió ${wo(e.en,o)}: revise la credencial o la red.`}:{label:"Sin datos",tone:"neutral",detail:"El constructor todavía no preguntó a GitLab."}}function _c(e,o){return new Set(e.filter(r=>r.proyecto===o&&r.repo!=="_contratos"&&r.grafo).map(r=>r.repo)).size>=2}function yc(e,o,r=Date.now()){let{resumen:t}=e,n=[{key:"grafos",label:"Grafos de código",value:String(t.grafos),detail:t.mas_viejo?`el más viejo, enviado ${wo(t.mas_viejo.enviado_en,r)}`:"ninguno todavía",to:"/grafos",tone:"neutral"}];return t.sin_enviar&&n.push({key:"sin_enviar",label:"Grafos sin enviar",value:String(t.sin_enviar),detail:"su constructor no los envía",to:"/salud",tone:"warn"}),t.fallidos&&n.push({key:"fallidos",label:"Construcciones fallidas",value:String(t.fallidos),detail:"vea el error de cada una",to:"/grafos",tone:"danger"}),o?.sin_latido&&n.push({key:"sin_latido",label:"Constructor sin latido",value:o.latido?wo(o.latido,r):"nunca",detail:`sin informes en más de ${o.minutos_sin_latido} min`,to:"/grafos?pestana=constructor",tone:"danger"}),o?.credenciales?.rechazadas&&n.push({key:"credenciales_rechazadas",label:"Credenciales de GitLab rechazadas",value:String(o.credenciales.rechazadas),detail:"reemplace su token en Grafos",to:"/grafos?pestana=credenciales",tone:"danger"}),o?.credenciales?.por_vencer&&n.push({key:"credenciales_por_vencer",label:"Credenciales de GitLab por vencer",value:String(o.credenciales.por_vencer),detail:"vencen en 14 días o menos",to:"/grafos?pestana=credenciales",tone:"warn"}),n}function xc(e,o=""){let r=[{key:"grafos",label:"Grafos"},{key:"constructor",label:"Constructor"},...e?[{key:"credenciales",label:"Credenciales"}]:[]];return{tabs:r,opening:r.some(t=>t.key===o)?o:"grafos"}}var dc={rechazada:{label:"Rechazada",tone:"danger"},sin_respuesta:{label:"Sin respuesta",tone:"warn"},aceptada:{label:"Aceptada",tone:"ok"}};function wc(e){return e===void 0?{label:"Sin usar todavía",tone:"neutral"}:Object.hasOwn(dc,e)?dc[e]:{label:e,tone:"neutral"}}var Pa={alcance:"",usuario:"oauth2",token:"",nota:"",vence_en:""},Ah=/^https:\/\/[^\s/?#@]+\/(?:[^\s/?#]+\/?)*$/i;function kc(e,{replacing:o=!1}={}){let r={};return!o&&!Ah.test(e.alcance.trim())&&(r.alcance="La dirección de un grupo de GitLab, como https://gitlab.viamatica.com/murano1/muranov3-ia/"),/^[^\s]{1,500}$/.test(e.token.trim())||(r.token="Pegue el token, sin espacios (hasta 500 caracteres)."),e.usuario.trim()&&!/^[^\s:]{1,100}$/.test(e.usuario.trim())&&(r.usuario="Sin espacios ni dos puntos; con un token de acceso sirve oauth2."),e.vence_en&&!/^\d{4}-\d{2}-\d{2}$/.test(e.vence_en)&&(r.vence_en="Una fecha (AAAA-MM-DD)."),e.nota.trim().length>200&&(r.nota="Hasta 200 caracteres."),r}function Ec(e){return{alcance:e.alcance.trim(),token:e.token.trim(),...e.usuario.trim()?{usuario:e.usuario.trim()}:{},...e.nota.trim()?{nota:e.nota.trim()}:{},...e.vence_en?{vence_en:e.vence_en}:{}}}function Sc(e){return{token:e.token.trim(),usuario:e.usuario.trim()||"oauth2",nota:e.nota.trim()||null,vence_en:e.vence_en||null}}var ft={"node-ts":"Node y TypeScript","node-ts-vendor":"Node y TypeScript, con vendor propio",angular:"Angular",gateway:"Gateway",php:"PHP con Zend Framework 1 (Murano V2 y V1)",personalizado:"Personalizado: solo las exclusiones extra"},Rh=/^(?!\/)(?!.*(?:\.\.|\/\/|@\{))(?!.*[/.]$)[^\s~^:?*[\\\p{Cc}]{1,250}$/u,pc=200;function Fi(e){return e.split(`
`).map(o=>o.trim()).filter(Boolean)}function Cc(e){return e.map(o=>({repositorio:o.repositorio,configurado:o.configurado,activo:o.activo,rama:o.rama??"",rama_efectiva:o.rama_efectiva,perfil:o.perfil??o.perfil_sugerido??"node-ts",excluir:(o.excluir??[]).join(`
`)}))}function Ac(e){let o={};return e.forEach((r,t)=>{let n={},i=r.rama.trim();i&&!Rh.test(i)&&(n.rama="Escriba una rama válida para git, sin espacios ni «..», como development.");let s=Fi(r.excluir);(s.length>pc||s.some(l=>l.length>300))&&(n.excluir=`Hasta ${pc} líneas de hasta 300 caracteres.`),Object.keys(n).length&&(o[t]=n)}),o}function Th(e){let o=e.rama.trim(),r=Fi(e.excluir);return{activo:e.activo,...o?{rama:o}:{},perfil:e.perfil,...r.length?{excluir:r}:{}}}function Rc(e,o,r){let t={};for(let n of e)(n.configurado||n.activo)&&(t[n.repositorio]=Th(n));return{repos:t,...o?{contratos:o}:{},...r?{revision:r}:{}}}var Da={periodica:"Cada cierto tiempo",a_pedido:"Solo cuando se pide desde el panel"};function Ia(e){return{modo:e?.modo??"periodica",minutos:e?.minutos!==void 0?String(e.minutos):""}}function qa(e){let o=e.minutos.trim();if(e.modo==="periodica"&&o&&!/^\d{1,4}$/.test(o))return"Un número de minutos, de 1 a 1440, o vacío para el del constructor.";if(e.modo==="periodica"&&o&&(Number(o)<1||Number(o)>1440))return"De 1 a 1440 minutos."}function Ba(e){let o=e.minutos.trim();return e.modo==="periodica"&&o?{modo:"periodica",minutos:Number(o)}:{modo:e.modo}}function Tc(e){return{intervaloMinutos:String(e.intervaloMinutos),paralelo:String(e.paralelo),pesados:String(e.pesados??1),umbralPesadoMinutos:String(e.umbralPesadoMinutos??10),ventana_desde:e.ventana?.desde??"20:00",ventana_hasta:e.ventana?.hasta??"06:00",reconstruirCadaDias:String(e.reconstruirCadaDias),horaReconstruccion:String(e.horaReconstruccion)}}var Lh={intervaloMinutos:[1,1440,"Cada cuántos minutos, de 1 a 1440."],paralelo:[1,16,"Cuántos a la vez, de 1 a 16."],pesados:[1,16,"Cuántos pesados a la vez, de 1 a 16."],umbralPesadoMinutos:[1,600,"Minutos, de 1 a 600."],reconstruirCadaDias:[1,365,"Días, de 1 a 365."],horaReconstruccion:[0,23,"Una hora, de 0 a 23."]},cc=/^(?:[01]\d|2[0-3]):[0-5]\d$/;function Lc(e){let o={};for(let[r,[t,n,i]]of Object.entries(Lh)){let s=e[r].trim();(!/^\d{1,4}$/.test(s)||Number(s)<t||Number(s)>n)&&(o[r]=i)}return!o.pesados&&!o.paralelo&&Number(e.pesados)>Number(e.paralelo)&&(o.pesados="No más que los que trabajan a la vez."),cc.test(e.ventana_desde)||(o.ventana_desde="Una hora HH:MM, como 20:00."),cc.test(e.ventana_hasta)||(o.ventana_hasta="Una hora HH:MM, como 06:00."),o}function Pc(e){return{intervaloMinutos:Number(e.intervaloMinutos),paralelo:Number(e.paralelo),pesados:Number(e.pesados),umbralPesadoMinutos:Number(e.umbralPesadoMinutos),ventana:{desde:e.ventana_desde,hasta:e.ventana_hasta},reconstruirCadaDias:Number(e.reconstruirCadaDias),horaReconstruccion:Number(e.horaReconstruccion)}}function Dc(e,o){let r={};for(let t of e)!t.configurado||!t.perfil||(r[t.repositorio]={activo:t.activo,...t.rama?{rama:t.rama}:{},perfil:t.perfil,...t.excluir?.length?{excluir:t.excluir}:{}});return{repos:r,contratos:o}}function Mi(e){return Object.entries(e??{}).map(([o,r])=>`${o} = ${r}`).join(`
`)}var uc=e=>(e??[]).join(", ");function Ic(e){return{servicios:Mi(e.servicios),anclas:Mi(e.anclas),variables_repo:e.variables?.repo??"",variables_archivo:e.variables?.archivo??"",variables_patron:e.variables?.patron??"",consumidores_carpeta:e.consumidores?.carpeta??"",consumidores_extensiones:uc(e.consumidores?.extensiones),consumidores_excluir:uc(e.consumidores?.excluir),gateway_repo:e.gateway?.repo??"",gateway_archivo:e.gateway?.archivo??"",gateway_ruta:e.gateway?.ruta??"",gateway_entrada:e.gateway?.entrada??"",proxy_repo:e.proxy?.repo??"",proxy_archivo:e.proxy?.archivo??"",proxy_claves:Mi(e.proxy?.claves)}}var Ca=/^[a-z0-9][a-z0-9._-]{0,99}$/,Ph=/^[a-z0-9][a-z0-9-]{0,99}$/,Dh=/^\/[A-Za-z0-9._~/-]{0,99}$/,Ih=/^\.[a-z0-9]{1,10}$/;function mc(e){return e.length<=300&&!e.startsWith("/")&&!/[\\:\p{Cc}]/u.test(e)&&e.split("/").every(o=>o!==""&&o!=="."&&o!=="..")}function Aa(e,o,r){let t={};for(let n of Fi(e)){let i=n.indexOf("="),s=n.slice(0,i).trim(),l=n.slice(i+1).trim();if(i<1||!o(s)||!r(l))return{problem:n};t[s]=l}return{map:t}}function Ta(e){return e.split(",").map(o=>o.trim()).filter(Boolean)}function qc(e){let o={},r=Aa(e.servicios,p=>Ph.test(p),p=>Ca.test(p));"problem"in r&&(o.servicios=`«${r.problem}»: escriba servicio = repositorio, en minúsculas.`);let t=Aa(e.anclas,p=>Ca.test(p),mc);"problem"in t&&(o.anclas=`«${t.problem}»: escriba repositorio = ruta/del/archivo.ts, dentro del repositorio.`);let n=Aa(e.proxy_claves,p=>Dh.test(p),p=>Ca.test(p));"problem"in n&&(o.proxy_claves=`«${n.problem}»: escriba /ruta = repositorio.`);for(let p of["variables_repo","gateway_repo","proxy_repo"])e[p].trim()&&!Ca.test(e[p].trim())&&(o[p]="El nombre del repositorio, en minúsculas.");for(let p of["variables_archivo","consumidores_carpeta","gateway_archivo","gateway_entrada","proxy_archivo"])e[p].trim()&&!mc(e[p].trim())&&(o[p]="Una ruta relativa dentro del repositorio, con «/», sin «..».");e.variables_archivo.trim()&&!e.variables_archivo.includes("<repo>")&&(o.variables_archivo="Debe incluir <repo>, como ms-<repo>.env.");let i=e.variables_patron.trim();if(i)try{"servicio"in(new RegExp(`${i}|`).exec("")?.groups??{})||(o.variables_patron="Debe tener el grupo (?<servicio>…).")}catch{o.variables_patron="Una expresión regular válida, con el grupo (?<servicio>…)."}let s=e.gateway_ruta.trim();s&&s.split("<servicio>").length!==2&&(o.gateway_ruta="Debe incluir <servicio> una vez, como /api/<servicio>/*.");let l=Ta(e.consumidores_extensiones);e.consumidores_extensiones.trim()&&(l.length>10||!l.every(p=>Ih.test(p)))&&(o.consumidores_extensiones="Hasta 10 extensiones separadas por comas, como .ts, .js.");let c=Ta(e.consumidores_excluir);return(c.length>20||c.some(p=>p.length>60))&&(o.consumidores_excluir="Hasta 20 patrones separados por comas."),o}function Bc(e){let o=i=>{let s=Aa(i,()=>!0,()=>!0);return"map"in s&&Object.keys(s.map).length?s.map:void 0},r=i=>{let s=Object.fromEntries(Object.entries(i).filter(([,l])=>Array.isArray(l)?l.length:l));return Object.keys(s).length?s:void 0},t=i=>i.trim()||void 0,n={servicios:o(e.servicios),variables:r({repo:t(e.variables_repo),archivo:t(e.variables_archivo),patron:t(e.variables_patron)}),consumidores:r({carpeta:t(e.consumidores_carpeta),extensiones:Ta(e.consumidores_extensiones),excluir:Ta(e.consumidores_excluir)}),anclas:o(e.anclas),gateway:r({repo:t(e.gateway_repo),archivo:t(e.gateway_archivo),ruta:t(e.gateway_ruta),entrada:t(e.gateway_entrada)}),proxy:r({repo:t(e.proxy_repo),archivo:t(e.proxy_archivo),claves:o(e.proxy_claves)})};return Object.fromEntries(Object.entries(n).filter(([,i])=>i!==void 0))}var qh={variables:"los archivos de variables",consumidores:"el código que usa las variables",gateway:"las rutas del gateway",proxy:"el proxy del front"},Bh="/graphs/contracts/preview";function Oc(e,o){let r={preview:void 0,failure:null,asking:!1},t,n,i=0,s=p=>{r={...r,...p},o(r)},l=p=>{let d=++i;s({asking:!0}),e(Bh,p).then(m=>{d===i&&s({preview:m,failure:null,asking:!1})},m=>{d===i&&s({failure:m,asking:!1})})},c=()=>{clearTimeout(t),i++};return{ask(p,d){c(),n=p,t=setTimeout(()=>l(p),d)},retry(){n&&(c(),l(n))},stop(){c(),r.asking&&s({asking:!1})}}}function Nc(e){return e.length?`Cambió de dónde se leen ${e.map(r=>qh[r]??r).join(", ")}: la vista previa usa lo que el constructor leyó antes, y el resultado nuevo llega con su próximo ciclo después de guardar.`:void 0}function Mc({overview:e,builder:o,now:r}){return a`<div class="group/tiles-vivas grid gap-2.5 overflow-visible border-linea border-0 rounded-none bg-transparent shadow-none">
    ${yc(e,o,r).map(t=>a`<${qe} icon=${t.key==="grafos"?"grafos":"alerta"} section=${t.key==="grafos"?"grafos":"salud"} key=${t.key} label=${t.label} value=${t.value} hint=${t.detail} tone=${t.tone} to=${t.to} />`)}
  </div>`}function jc({graphs:e,builder:o,now:r}){let t=e.error??o.error,n=e.error?"No se pudieron leer los grafos de código.":"No se pudo leer el estado del constructor de grafos.",i=()=>{e.error&&e.reload(),o.error&&o.reload()};return a`${t?a`<${R} ...${t} detail=${[n,t.detail].filter(Boolean).join(" ")} onRetry=${i} />`:null}
    ${e.data?a`<${Mc} overview=${e.data} builder=${o.data} now=${r} />`:null}`}function Fc(e){let o=new URLSearchParams;e.desde&&o.set("desde",e.desde),e.hasta&&o.set("hasta",e.hasta),e.proyecto&&o.set("project",e.proyecto.trim().toUpperCase());let r=o.toString();return r?`/indicators?${r}`:"/indicators"}function Oa(e){let o=new Date(e.getFullYear(),e.getMonth()-1,1);return`${o.getFullYear()}-${String(o.getMonth()+1).padStart(2,"0")}`}function fr(e,o=""){if(e==null)return"—";if(typeof e=="object")return`Sin dato (llega con ${e.spec})`;let r=Number.isInteger(e)?e:Math.round(e*10)/10;return o?`${r} ${o}`:String(r)}function zc(e){return"sin_dato"in e?fr(e):zo(e.comprobados,e.resueltos)}function zo(e,o){return o?`${e} de ${o} (${Math.round(e/o*100)} %)`:`${e} de ${o}`}function Uc(e){let o=e.util??0,r=e.incorrecta??0,t=e.desactualizada??0;return`${o} ${o===1?"útil":"útiles"}, ${r} ${r===1?"incorrecta":"incorrectas"}, ${t} ${t===1?"desactualizada":"desactualizadas"}`}function Oh(e){let o=e.curacion.segundos_entre_veredictos,r=fr(o,"s");return e.curacion.apurado?a`<${W} tone="danger" dot=${!0}>${r}: apurado<//>`:r}var Nh=[{key:"semana",label:"Semana",nowrap:!0,render:e=>`Desde el ${se(e.semana)}`},{key:"escribieron",label:"Escribieron",render:e=>String(e.adopcion.escribieron)},{key:"leyeron",label:"Leyeron",render:e=>String(e.adopcion.leyeron)},{key:"conocimiento",label:"Conocimiento nuevo",render:e=>String(e.adopcion.entradas_conocimiento)},{key:"veredictos",label:"Veredictos",render:e=>`${e.curacion.veredictos} (${e.curacion.devueltas} devueltas)`},{key:"ritmo",label:"Entre veredictos",nowrap:!0,render:Oh},{key:"uso",label:"Búsquedas, lecturas y grafos",render:e=>`${e.uso.busquedas} · ${e.uso.lecturas} · ${e.uso.consultas_grafos}`},{key:"reportes",label:"Reportes",render:e=>Uc(e.uso.reportes)}],Na=[{name:"Entradas nuevas",color:"bg-brillo"},{name:"Veredictos",color:"bg-marca"}],Mh=new Intl.DateTimeFormat("es",{day:"numeric",month:"short"});function Ma(e){return{key:e.semana,label:Mh.format(new Date(`${e.semana}T12:00:00`)),values:[e.adopcion.entradas_conocimiento,e.curacion.veredictos]}}function ja({weeks:e}){let o=e.flatMap(r=>Object.entries(r.curacion.por_revisor??{}).map(([t,n])=>({week:r.semana,reviewer:t,...n})));return a`<${de}
      caption="Por semana"
      columns=${Nh}
      rows=${e}
      rowKey=${r=>r.semana}
      empty="No hay semanas en ese rango."
    />
    ${o.length?a`<${de}
            caption="Veredictos por revisor"
            columns=${[{key:"semana",label:"Semana",nowrap:!0,render:r=>se(r.week)},{key:"revisor",label:"Revisor",render:r=>r.reviewer},{key:"veredictos",label:"Veredictos",render:r=>String(r.veredictos)},{key:"ritmo",label:"Entre veredictos (mediana)",render:r=>fr(r.segundos_entre_veredictos,"s")}]}
            rows=${o}
            rowKey=${r=>`${r.week}:${r.reviewer}`}
            empty=""
          />`:null}`}function Vc({sessions:e}){return e.length?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="inicio-sesiones">
    <${D} level=${2} id="inicio-sesiones">Sesiones de las últimas 24 horas<//>
    <ul class="grid gap-2.5 p-0 list-none [&_li]:flex [&_li]:items-center [&_li]:gap-2.5">
      ${e.map(o=>a`<li key=${`${o.desde}-${o.usuario}-${o.direccion}`}>
          <${Yo} name=${o.usuario} size="sm" /><span><${K} to=${`/usuarios/${o.usuario}`}>${o.usuario}<//> (${to(o.rol)}) <span class="block text-nota text-tenue">${Z(o.desde)}, desde <code class="wrap-anywhere">${o.direccion||"dirección desconocida"}</code></span></span>
        </li>`)}
    </ul>
  </section>`:null}function Hc({notices:e,missing:o=[]}){return!e.length&&!o.length?null:a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status">
    ${e.length?a`<p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Avisos de seguridad de la última semana</p>
            <ul class="mt-0.5 text-nota">
              ${e.map(r=>a`<li key=${`${r.en}-${r.texto}`}>${r.texto}, ${Z(r.en)}</li>`)}
            </ul>`:null}
    ${o.length?a`<p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Sin segundo factor, con el panel en la red</p>
            <p class="mt-0.5 text-nota">
              ${o.map(({usuario:r,rol:t})=>`${r} (${to(t)})`).join(", ")}: no entran al panel desde su PC hasta
              activarlo desde el propio servidor.
            </p>`:null}
  </div>`}function Gc({problems:e,warnings:o}){return a`${e.length?a`<div class="group/banner-error px-3.5 py-2.5 rounded-lg bg-error-tenue" role="alert">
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
        </div>`:null}`}function Ir(e,o){return e?o:"ok"}function Kc({report:e}){let o=e.problemas_de_carga.length;return a`<div class="group/tiles-vivas grid grid-cols-2 gap-2.5 overflow-visible border-linea border-0 rounded-none bg-transparent [grid-template-columns:repeat(auto-fill,_minmax(max(10rem,_25%),_1fr))] shadow-none @min-[40rem]:grid-cols-4 [&:has(>_:only-child)]:w-fit [&:has(>_:only-child)]:[grid-template-columns:minmax(12rem,_max-content)]">
    <${qe} label="Entradas" icon="entradas" section="entradas" value=${e.entradas} />
    <${qe} label="Propuestas pendientes" icon="propuestas" section="propuestas" value=${e.propuestas_pendientes} tone=${Ir(e.propuestas_pendientes,"warn")} to="/propuestas" />
    <${qe}
      label="Conocimiento por verificar" icon="verificacion" section="verificacion"
      value=${e.conocimiento_por_verificar??e.pendientes_de_verificacion}
      tone=${Ir(e.conocimiento_por_verificar??e.pendientes_de_verificacion,"warn")}
      hint="Se abre y se verifica de a una entrada."
      to="/verificacion"
    />
    <${qe}
      label="Catálogo por aceptar" icon="caja" section="proyectos"
      value=${e.catalogo_por_aceptar??0}
      hint="Proyectos, módulos, opciones y documentos: se aceptan por grupo."
      to="/verificacion"
    />
    <${qe}
      label="Resueltos sin verificar" icon="reloj" section="documentos"
      value=${e.resueltos_sin_verificar}
      tone=${Ir(e.resueltos_sin_verificar,"warn")}
      hint=${e.resueltos_sin_verificar?"Hace más de 14 días; la cola los muestra con los demás resueltos.":void 0}
      to="/verificacion?estado=resuelto"
    />
    <${qe}
      label="Resueltos sin evidencia" icon="ojo" section="salud"
      value=${e.resueltos_sin_evidencia}
      tone=${Ir(e.resueltos_sin_evidencia,"warn")}
      to=${e.resueltos_sin_evidencia?"/salud":void 0}
    />
    <${qe}
      label="Ediciones sin confirmar" icon="servidor" section="servidor"
      value=${e.cambios_sin_commit}
      tone=${Ir(e.cambios_sin_commit,"warn")}
      hint=${e.cambios_sin_commit?"Se confirman solas tras el período de calma, o ya con «Sincronizar».":void 0}
    />
    <${qe} label="Notas que no cargaron" icon="alerta" section="usuarios" value=${o} tone=${Ir(o,"danger")} to=${o?"/salud":void 0} />
  </div>`}function Qe(e,o,r,t,n){return{key:o,label:r,help:t,kind:e,count:n.length,findings:n}}function Ui(e){return[...Qh(e),Qe("problem","problemas_de_carga","Notas que no se pudieron cargar","El servidor no las sirve hasta que se corrijan.",e.problemas_de_carga.map(o=>({paths:[o.path],detail:o.message,actions:[{kind:"editar",label:"Corregir el texto",ruta:o.path}]}))),Qe("problem","ids_duplicados","IDs repetidos","El mismo ID está en más de un archivo: abrir o editar esa entrada por su ID falla hasta que quede uno solo.",e.ids_duplicados.map(o=>({refs:[o.id],paths:o.paths,actions:o.paths.map(r=>({kind:"reparar",label:`Conservar el ID en ${zi(r)}`,body:{tipo:"id_repetido",conserva:r,otra:o.paths.find(t=>t!==r)},confirm:`${zi(r)} conserva ${o.id} y los enlaces que ya lo nombran; la otra copia recibe un ID nuevo.`}))}))),Qe("problem","enlaces_rotos","Enlaces rotos","Enlaces que no llevan a ninguna nota del vault: elija a qué entrada llevan, o quítelos y quede su texto. La nota se corrige sin abrirla.",e.enlaces_rotos.flatMap(o=>o.enlaces.map(r=>({refs:[o.id],detail:`[[${r}]]`,actions:[{kind:"enlace",label:"Elegir el destino",id:o.id,enlace:r},{kind:"reparar",label:"Quitar el enlace",body:{tipo:"enlace_roto",id:o.id,enlace:r,accion:"quitar"},confirm:`El enlace [[${r}]] sale de ${o.id} y queda su texto.`}]})))),Qe("problem","metadatos","Notas que no cumplen las reglas","Frontmatter, ID, nombre del archivo o cuerpo fuera de las reglas del vault; incluye posibles secretos, marcadores de conflicto y notas demasiado grandes. Un campo se corrige solo; el texto, en su editor.",e.metadatos.map(o=>({refs:[o.id],detail:o.problemas.map(r=>`${r.field}: ${r.message}`).join("; "),actions:Uh(o)}))),Qe("problem","adjuntos_sin_ficha","Adjuntos sin ficha","Archivos adjuntos que ninguna ficha DOC describe.",e.adjuntos_sin_ficha.map(o=>({paths:[o],actions:[{kind:"reparar",label:"Registrarlo como documento",body:{tipo:"adjunto_sin_ficha",ruta:o,accion:"registrar"}},{kind:"reparar",label:"Quitar el archivo",body:{tipo:"adjunto_sin_ficha",ruta:o,accion:"quitar"},confirm:`${zi(o)} sale del vault; queda en el historial.`}]}))),Qe("problem","documentos_sin_archivo","Documentos sin archivo","Fichas DOC cuyo archivo falta en el vault.",e.documentos_sin_archivo.map(o=>({refs:[o],actions:[{kind:"subir",label:"Subir el archivo",id:o},{kind:"reparar",label:"Archivar la ficha",body:{tipo:"documento_sin_archivo",id:o,accion:"archivar"},confirm:`${o} queda archivado: deja de ofrecerse, y se puede volver a poner vigente.`}]}))),Qe("problem","documentos_modificados","Documentos modificados","El archivo ya no coincide con la huella SHA-256 que se registró al subirlo.",e.documentos_modificados.map(o=>({refs:[o],actions:[{kind:"reparar",label:"Aceptarlo como versión nueva",body:{tipo:"documento_modificado",id:o,accion:"aceptar"},confirm:`El archivo como está ahora pasa a ser la versión siguiente de ${o}, si pasa el control de una subida.`},{kind:"reparar",label:"Volver al archivo registrado",body:{tipo:"documento_modificado",id:o,accion:"volver"},confirm:`El archivo de ${o} vuelve al que registró su ficha; el cambiado queda en el historial.`}]}))),Qe("warning","contenido_duplicado","Contenido duplicado","Entradas con el mismo texto: puede ser una copia, o no. Es un aviso y no cuenta como problema.",e.contenido_duplicado.map(o=>({refs:o,actions:Qc(o[0]??"",o[1]??"","tienen el mismo texto")}))),Qe("warning","entradas_parecidas","Entradas que se parecen","Fixes o funcionalidades de un mismo proyecto o de proyectos hermanos con la misma incidencia o commits en común, y que ninguna nombra a la otra: puede ser el mismo trabajo registrado dos veces, o no. Es un aviso y no cuenta como problema.",(e.entradas_parecidas??[]).map(o=>({refs:[o.a,o.b],detail:Gh(o),actions:Qc(o.a,o.b,"se parecen")}))),Qe("pending","propuestas_pendientes","Propuestas pendientes","Esperan la revisión de otra persona con rol de revisor o administrador.",e.propuestas_pendientes.map(o=>({refs:[o],actions:[{kind:"abrir",label:"Revisar",to:`/propuestas/${o}`}]}))),Qe("pending","resueltos_sin_evidencia","Resueltos sin evidencia","Fixes y funcionalidades declarados resueltos sin ningún commit: quien los registró debe completar repositorio, rama y commits, o reabrirlos.",e.resueltos_sin_evidencia.map(o=>({refs:[o],actions:[{kind:"devolver",label:"Devolver al autor",id:o,motivo:jh},{kind:"evidencia",label:"Completar la evidencia",id:o},{kind:"asignar",label:"Asignar",id:o,para:"autor"}]}))),Qe("pending","resueltos_sin_verificar","Resueltos sin verificar hace más de 14 días","Cambios resueltos que todavía esperan a QA o a un revisor, contados desde la fecha de resolución (o la última actualización, si no la tienen).",e.resueltos_sin_verificar.map(o=>({refs:[o],actions:[{kind:"abrir",label:"Verificar",to:Vh(o)}]}))),Qe("pending","cambios_estancados","Cambios estancados","Reportados o en análisis sin ninguna actualización en más de 90 días: conviene retomarlos o descartarlos con motivo. Nada cambia solo.",e.cambios_estancados.map(o=>({refs:[o],actions:[{kind:"devolver",label:"Pedir una actualización",id:o,motivo:Fh},{kind:"descartar",label:"Descartar",id:o},{kind:"asignar",label:"Asignar",id:o,para:"autor"}]}))),Qe("pending","vencidos","Asignados vencidos","Lo asignado a una persona cuyo plazo pasó: se ve en rojo en las colas y en «Mi día», y ya se avisó a quien lo tiene y al titular del proyecto. Reasígnelo si esa persona no puede.",(e.vencidos??[]).map(o=>({refs:[o],actions:[{kind:"asignar",label:"Reasignar",id:o,para:"revision"}]}))),Qe("pending","documentos_para_revisar","Documentos para revisar","Llegó el día en que su ficha pide revisarlos de nuevo: quien los mantiene al día los revisa y pone la fecha siguiente, o sube una versión nueva.",(e.documentos_para_revisar??[]).map(o=>({refs:[o],actions:[{kind:"abrir",label:"Abrir el documento",to:`/documentos/${o}`}]}))),Qe("problem","accesos_sin_revisar","Accesos sin revisar","Cuentas activas cuya revisión del acceso venció hace más de 14 días (SC-2026-055): quien responde por su acceso, o un administrador de sus proyectos, confirma que siguen igual, las cambia o las revoca.",(e.accesos_sin_revisar??[]).map(o=>({detail:o,actions:[{kind:"abrir",label:"Revisar el acceso",to:`/usuarios/${encodeURIComponent(o)}`}]}))),Qe("warning","grafos_desactualizados","Grafos de código sin enviar","Grafos que su constructor no envía hace más de los días configurados (graphs.staleAfterDays): puede haberse detenido. Es un aviso y no cuenta como problema.",e.grafos_desactualizados.map(o=>({detail:o,actions:Hh(o)}))),{key:"pendientes_de_verificacion",label:"Pendientes de verificación",help:"Entradas que un revisor todavía no marcó como verificadas.",kind:"pending",count:e.pendientes_de_verificacion,findings:e.pendientes_de_verificacion?[{detail:`${e.pendientes_de_verificacion} ${e.pendientes_de_verificacion===1?"entrada espera":"entradas esperan"} un veredicto.`,actions:[{kind:"abrir",label:"Ir a la cola",to:"/verificacion"}]}]:[]}]}var jh="Está resuelto sin evidencia: complete el repositorio, la rama y los commits que lo contienen, o vuelva a abrirlo.",Fh="Lleva más de 90 días sin cambios: actualícelo con lo que se sabe hoy, o descártelo con su motivo.",zh=new Set(["id","tipo","cuerpo","contenido","(raíz)"]);function Uh(e){let o=new Map,r=!1;for(let n of e.problemas){let i=n.field.split(".")[0]??n.field;if(zh.has(i)){r=!0;continue}let s=/opciones: (.+)$/.exec(n.message)?.[1]?.split(", ");o.set(i,s??o.get(i))}let t=[...o].map(([n,i])=>({kind:"campo",label:`Corregir ${n}`,id:e.id,campo:n,...i?{opciones:i}:{}}));return r&&t.push(e.ruta?{kind:"editar",label:"Corregir el texto",ruta:e.ruta}:{kind:"abrir",label:"Abrir la entrada",to:`/entradas/${e.id}`}),t}function Qc(e,o,r){return[{kind:"reparar",label:"Relacionarlas",body:{tipo:r==="se parecen"?"entradas_parecidas":"contenido_duplicado",a:e,b:o,accion:"relacionar"},confirm:`${e} y ${o} se nombran en «relacionados»; las dos siguen vigentes.`},{kind:"abrir",label:`Retirar ${e} a favor de ${o}`,to:Wc(e,o)},{kind:"abrir",label:`Retirar ${o} a favor de ${e}`,to:Wc(o,e)}]}function Vh(e){return`/entradas/${e}?${new URLSearchParams({veredicto:"1"})}`}function Hh(e){let o=/^([A-Z0-9]{2,8})\/([^@]+)@/.exec(e);return o?[{kind:"pedir",label:"Reconstruir ahora",path:"/graphs/rebuild",body:{project:o[1],repositorio:o[2]},done:`El constructor reconstruye ${o[2]} en su próximo ciclo.`}]:[]}function Gh(e){return[e.incidencia?.length?`${e.incidencia.length===1?"Incidencia":"Incidencias"} ${e.incidencia.join(", ")}`:"",e.commits?.length?`${e.commits.length===1?"commit":"commits"} ${e.commits.map(o=>o.slice(0,8)).join(", ")} en común`:""].filter(Boolean).join("; ")}function Wc(e,o){return`/entradas/${e}?${new URLSearchParams({retirar_a_favor_de:o})}`}function zi(e){return e.slice(e.lastIndexOf("/")+1)}var Kh="el vault no admite escrituras";function Yc(e){return typeof e=="string"?{codigo:e.startsWith(Kh)?"vault_bloqueado":"",texto:e}:e}function Xc(e){if(!e)return[];if(e.startsWith("usuario:")){let r=e.slice(8);return[{kind:"abrir",label:`Ver a ${r}`,to:`/usuarios/${encodeURIComponent(r)}`}]}let o={sincronizar:{kind:"pedir",label:"Sincronizar ahora",path:"/vault/sync",body:{},done:"Las ediciones manuales quedaron confirmadas."},respaldar:{kind:"pedir",label:"Respaldar ahora",path:"/backups",body:{},done:"El respaldo está en curso; aparece en Sistema → Servidor → Respaldo cuando termina.",confirm:"El servidor hace un respaldo cifrado ahora, como el diario."},respaldo:{kind:"abrir",label:"Ir al respaldo",to:"/servidor?pestana=respaldo"},certificado:{kind:"abrir",label:"Cambiar el certificado",to:"/servidor?pestana=configuracion"},clave_respaldo:{kind:"abrir",label:"Ir a la clave del respaldo",to:"/servidor?pestana=estado"},auditoria:{kind:"abrir",label:"Comprobar la auditoría",to:"/auditoria"},usuarios:{kind:"abrir",label:"Ver los usuarios",to:"/usuarios"}};return o[e]?[o[e]]:[]}function Qh(e){let o=e.servidor;if(!o)return[];let r=o.vault;return[Qe("problem","vault_bloqueado","Vault bloqueado","Git no admite commits en el vault: nadie puede escribir hasta liberarlo. Las lecturas siguen funcionando.",r?[r.liberable?{detail:r.detalle,actions:[{kind:"reparar",label:"Liberar el vault",body:{tipo:"vault_bloqueado"},confirm:"Se aborta el merge o el rebase pendiente, o se quita el bloqueo de un git que se cortó, y se confirman las ediciones que esperaban."}]}:{detail:`${r.detalle}. No se libera desde el panel: lo resuelve el administrador del equipo en la consola.`}]:[]),Qe("problem","servidor_problemas","Problemas del servidor","Sincronización, auditoría, cuentas, certificado y respaldo: lo que el servidor sabe de sí mismo.",o.problemas.map(Yc).filter(t=>t.codigo!=="vault_bloqueado").map(t=>({detail:t.texto,actions:Xc(t.accion)}))),Qe("warning","servidor_avisos","Avisos del servidor","Lo que conviene atender antes de que sea un problema.",o.avisos.map(Yc).map(t=>({detail:t.texto,actions:Xc(t.accion)})))]}function Jc(e){let o=e.filter(r=>r.count>0||r.findings.length>0);return{found:o,clean:e.filter(r=>!o.includes(r))}}function Fa(e){return Ui(e).filter(o=>o.kind==="problem").reduce((o,r)=>o+r.count,0)}var Wh=[{key:"vault",count:(e,o)=>o?Fa(o):void 0,task:e=>`${Y(e,"problema","problemas")} en el vault: notas que no cargan, IDs repetidos, enlaces rotos o archivos sin ficha`,quiet:"El vault no tiene problemas",to:"/salud",action:"Ver en Salud"},{key:"conocimiento",count:e=>e?.conocimiento_por_verificar,task:e=>`${Y(e,"entrada de conocimiento espera","entradas de conocimiento esperan")} verificación`,quiet:"No hay conocimiento por verificar",to:"/verificacion",action:"Verificar"},{key:"revision",count:(e,o,r)=>r,task:e=>`${Y(e,"entrada verificada vuelve","entradas verificadas vuelven")} a revisarse: pasaron 180 días`,quiet:"Nada de lo verificado vence todavía",to:"/verificacion",action:"Revisar"},{key:"catalogo",count:e=>e?.catalogo_por_aceptar,task:e=>`${Y(e,"entrada del catálogo espera","entradas del catálogo esperan")} que se acepte su grupo`,quiet:"El catálogo está aceptado",to:"/verificacion",action:"Aceptar"},{key:"propuestas",count:e=>e?.propuestas_pendientes,task:e=>`${Y(e,"propuesta espera","propuestas esperan")} una decisión`,quiet:"No hay propuestas pendientes",to:"/propuestas",action:"Revisar"},{key:"fuera_de_rama",count:e=>e?.resueltos_fuera_de_rama,task:e=>`${Y(e,"cambio resuelto tiene","cambios resueltos tienen")} commits que no están en su rama`,quiet:"Los commits de lo resuelto están en su rama",to:"/verificacion?estado=resuelto&evidencia=no-encontrada",action:"Ver"},{key:"frenadas",count:e=>e?.personas_frenadas,task:e=>`${Y(e,"persona está frenada","personas están frenadas")} en el ciclo: algo devuelto, sin evidencia o sin integrar, o más cambios esperando a QA que el tope`,quiet:"Nadie está frenado en el ciclo",to:"/seguimiento",action:"Ver en Seguimiento"},{key:"sin_integrar",count:e=>e?.sin_integrar,task:e=>`${Y(e,"cambio verificado no llegó","cambios verificados no llegaron")} a la rama principal`,quiet:"Lo verificado está en la rama principal",to:"/seguimiento",action:"Ver en Seguimiento"},{key:"sin_evidencia",count:e=>e?.resueltos_sin_evidencia,task:e=>`${Y(e,"cambio resuelto no tiene","cambios resueltos no tienen")} su evidencia (repositorio, rama y commits)`,quiet:"Lo resuelto tiene su evidencia",to:"/salud",action:"Ver en Salud"},{key:"sin_verificar",count:e=>e?.resueltos_sin_verificar,task:e=>`${Y(e,"cambio resuelto espera","cambios resueltos esperan")} verificación hace más de 14 días`,quiet:"Ningún resuelto espera más de 14 días",to:"/verificacion?estado=resuelto&espera=14&espera_desde=resolucion",action:"Verificar"},{key:"documentos",count:e=>e?.documentos_para_revisar,task:e=>`${Y(e,"documento llegó","documentos llegaron")} al día de revisarse de nuevo`,quiet:"Ningún documento espera su revisión",to:"/salud",action:"Ver en Salud"},{key:"estancados",count:e=>e?.cambios_estancados,task:e=>`${Y(e,"cambio abierto lleva","cambios abiertos llevan")} más de 90 días sin actualizarse`,quiet:"Ningún cambio está estancado",to:"/salud",action:"Ver en Salud"},{key:"parecidas",count:(e,o)=>o?.entradas_parecidas?.length,task:e=>`${Y(e,"par de entradas se parece","pares de entradas se parecen")}: la misma incidencia o commits en común`,quiet:"No hay entradas que se parezcan",to:"/salud",action:"Ver en Salud"},{key:"vencimientos",count:e=>e?.vencen_este_mes,task:e=>`${Y(e,"cosa vence","cosas vencen")} en los próximos 30 días o ya venció: tokens, certificado, credenciales, revisiones o la prueba del respaldo`,quiet:"Nada vence en los próximos 30 días",to:"/vencimientos",action:"Ver el calendario"},{key:"accesos",count:e=>e?.accesos_por_revisar,task:e=>`${Y(e,"acceso espera","accesos esperan")} su revisión: confirmar que el rol y los proyectos siguen siendo los que corresponden`,quiet:"Los accesos están revisados",to:"/usuarios?por_revisar=si",action:"Revisar"},{key:"tokens",count:e=>e?.tokens_por_vencer.length,task:e=>`${Y(e,"token vence","tokens vencen")} en menos de 14 días`,quiet:"Ningún token vence pronto",to:"/usuarios",action:"Ver en Usuarios"},{key:"archivos",count:e=>e?.archivos_sin_commit.length,task:e=>`${Y(e,"archivo editado","archivos editados")} en el servidor sin confirmar`,quiet:"No hay ediciones sin confirmar",action:"Sincronizar"},{key:"kit",count:e=>e?.personas_sin_kit,task:e=>`${Y(e,"persona con cuenta activa no tiene","personas con cuenta activa no tienen")} el kit o no usó la base en 14 días`,quiet:"Todos tienen el kit y usan la base",to:"/usuarios?sin_actividad=si",action:"Ver en Usuarios"},{key:"grafos",count:(e,o)=>o?.grafos_desactualizados.length,task:e=>`${Y(e,"grafo de código no se envía","grafos de código no se envían")} hace más de los días configurados`,quiet:"Los grafos de código están al día",to:"/grafos",action:"Ver en Grafos"}];function Zc(e,o,r){let t=[],n=[];for(let i of Wh){let s=i.count(e,o,r);typeof s=="number"&&(s>0?t.push({key:i.key,count:s,text:i.task(s),action:i.action,...i.to?{to:i.to}:{}}):n.push({key:i.key,text:i.quiet}))}return{tasks:t,quiet:n}}function za(e){let o=re(async()=>{let t=await I.post("/vault/sync",{},{timeoutMs:Cr}),n=t.confirmados.length;U(n?{kind:"ok",title:"Ediciones confirmadas",detail:`${Y(n,"archivo","archivos")} en el commit ${$e(t.commit)}`}:{kind:"ok",title:"No había ediciones sin confirmar"}),e()}),r=re(async()=>{let t=await I.post("/vault/reload",{},{timeoutMs:Cr}),n=t.problemas_de_carga.length;U({kind:"ok",title:"Índice recargado",detail:`${Y(t.entradas,"entrada","entradas")}${n?`; ${Y(n,"nota","notas")} sin cargar`:""}`}),e()});return{sync:o,reload:r}}var Yh=6e4,eu="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none",ou="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none";function ru(){let e=xe(),o=T("/status"),r=Ko(e?.user),t=T(r?"/health":null),n=T("/graphs"),i=T("/graphs/builder"),s=T(r?"/avisos-seguridad":null),l=T(r?"/sessions/recent":null),c=T("/verification/review?limit=1"),[p,d]=b(void 0);G(()=>{o.data&&d(o.data)},[o.data]);let m=()=>{o.reload(),t.reload(),n.reload(),i.reload(),s.reload(),l.reload(),c.reload()};G(()=>{let M=()=>{document.visibilityState==="visible"&&o.reload()},O=setInterval(M,Yh);return document.addEventListener("visibilitychange",M),()=>{clearInterval(O),document.removeEventListener("visibilitychange",M)}},[o.reload]);let{sync:g}=za(m),u=o.data??p,f=e?.user,{tasks:h,quiet:$}=Zc(u,t.data,c.data?.total),w=h.find(M=>M.to),v=a`${w?a`<${K} to=${w.to??"/"} variant="primary">Empezar por lo primero<//>`:null}
    <${_} variant="secondary" busy=${t.loading} onClick=${m}>Actualizar<//>`,k=T("/indicators"),C=T("/me/dia"),y=new Date().getHours(),E=`${y<12?"Buenos días":y<19?"Buenas tardes":"Buenas noches"}, ${(f?.name??"").split(" ")[0]}`,B=h.length?`Hay ${Y(h.length,"cosa","cosas")} por atender. ${w?`Lo primero: ${w.text}.`:""}`:"Todo está al día: nada espera a una persona.";return a`<${J}
    title=${E}
    help=${Te("/")}
    description=${B}
    cover=${a`<${Kd} />`}
    actions=${v}
  >
    ${o.error?a`<${R} ...${o.error} onRetry=${o.reload} />`:null}
    ${t.error?a`<${R} ...${t.error} onRetry=${t.reload} />`:null}
    ${u?a`<${Gc} problems=${u.problemas} warnings=${u.avisos} />`:null}
    <${Hc} notices=${s.data?.avisos??[]} missing=${s.data?.sin_segundo_factor??[]} />
    ${u?a`<${Kc} report=${u} />`:null}
    <div class="grid items-start gap-4 @min-[50rem]:[grid-template-columns:minmax(0,_1.9fr)_minmax(0,_1fr)]">
      <div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 @max-[50rem]:contents">
        ${C.data?.asignado.length?a`<${Ni} day=${C.data} links=${!0} />`:null}
        ${u?a`<${tc}
                tasks=${h}
                tokens=${u.tokens_por_vencer??[]}
                files=${u.archivos_sin_commit??[]}
                syncing=${g.busy}
                onSync=${r?g.run:void 0}
              />`:o.loading?a`<div class=${ou}><${F} label="Cargando lo que espera" /></div>`:null}
        ${k.data?a`<section class=${eu} aria-labelledby="inicio-semanas">
                <div class="group/actions flex flex-wrap items-center gap-2 justify-between group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${D} level=${2} id="inicio-semanas">Semana a semana<//><${K} to="/indicadores">Ver los indicadores<//></div>
                <${wa} label="Semana a semana" series=${Na} rows=${k.data.semanas.map(Ma)} />
              </section>`:null}
        ${t.loading&&!t.data?a`<div class=${ou}><${F} label="Revisando la salud del vault" /></div>`:null}
        ${r?a`<${Vc} sessions=${l.data?.sesiones??[]} />`:null}
        ${u?a`<div class="@max-[50rem]:order-last"><${Zp} report=${u} toServer=${r} /></div>`:null}
      </div>
      <div class="group/dashboard-side group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 @max-[50rem]:contents">
        ${k.data?a`<section class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" data-seccion="verificacion"><${ka}
                part=${k.data.actual.confianza.verificadas}
                total=${k.data.actual.confianza.conocimiento}
                label="Conocimiento verificado"
                detail=${`${k.data.actual.confianza.verificadas.toLocaleString("es-EC")} de ${k.data.actual.confianza.conocimiento.toLocaleString("es-EC")} entradas tienen el sello de un revisor.`}
              /></section>`:null}
        <${jc} graphs=${n} builder=${i} now=${Date.now()} />
        <${Ea} checks=${$} />
        ${f?a`<section class=${eu} aria-labelledby="inicio-sesion">
                <${D} level=${2} id="inicio-sesion">Su sesión<//>
                <${_e}
                  items=${[{label:"Usuario",value:`${f.name} (${f.user})`},{label:"Rol",value:to(f.role)},{label:"Proyectos",value:Rr(f.projects)},{label:"Su token vence",value:a`${ye(f.expires)} <${Jo} user=${f} />`}]}
                />
                <p><${K} to=${`/usuarios/${f.user}`}>Ver o renovar su usuario<//></p>
              </section>`:null}
      </div>
    </div>
  <//>`}function ie({id:e,value:o,onInput:r,rows:t=4,maxLength:n,code:i=!1,invalid:s=!1,describedBy:l,required:c=!1,disabled:p=!1,autofocus:d=!1}){let m=Pe(null);return G(()=>{d&&m.current?.focus()},[]),a`<textarea
    id=${e}
    ref=${m}
    class=${i?"w-full min-h-17 px-2.5 py-2 border rounded-lg border-control bg-superficie text-tinta text-nota font-mono transition-colors resize-y group-[&]/listing-tools:w-auto group-[&]/listing-tools:max-w-56 hover:border-tenue aria-invalid:border-error disabled:bg-hundido placeholder:text-tenue disabled:cursor-not-allowed disabled:opacity-70":"w-full min-h-17 px-2.5 py-2 border rounded-lg border-control bg-superficie text-tinta transition-colors resize-y group-[&]/listing-tools:w-auto group-[&]/listing-tools:max-w-56 hover:border-tenue aria-invalid:border-error disabled:bg-hundido placeholder:text-tenue disabled:cursor-not-allowed disabled:opacity-70"}
    value=${o}
    onInput=${g=>r(g.currentTarget.value)}
    rows=${t}
    maxlength=${n}
    aria-invalid=${s?"true":void 0}
    aria-describedby=${l}
    required=${c}
    disabled=${p}
    spellcheck=${!i}
  ></textarea>`}var Xh=["Desarrollo","Soporte","Calidad","Infraestructura","Producto","Proyectos"];function Vi(e,o){return[{value:"",label:e},...o.map(([r,t])=>({value:r,label:t}))]}function Zo(e,o=""){let r=e?.length?e:Xh;return Vi("Sin definir",[...o&&!r.includes(o)?[o]:[],...r].map(t=>[t,t]))}var Ua=[{value:"interno",label:"Personal de la empresa"},{value:"proveedor",label:"Proveedor externo"},{value:"temporal",label:"Temporal o pasante"}],qr=Vi("Sin definir",[["alta","Alta: detiene la operación"],["media","Media: molesta, pero se sigue"],["baja","Baja: puede esperar"]]),tu=[{value:"activo",label:"Activo"},{value:"mantenimiento",label:"En mantenimiento"},{value:"retirado",label:"Retirado"}],Va=Vi("Sin definir",[["manual","Manual"],["contrato","Contrato"],["tecnico","Documento técnico"],["acta","Acta"],["pruebas","Pruebas"]]),Ha=[{value:"interna",label:"Interna: todo el equipo"},{value:"restringida",label:"Confidencial: solo el proyecto"}];function gr(e,o){return[{value:"",label:o},...(e??[]).filter(r=>r.active!==!1&&!r.service).map(r=>({value:r.user,label:`${r.name} (${r.user})`}))]}function $r(e,o){return o?e.find(r=>r.value===o)?.label??String(o):"—"}function We({to:e,title:o,id:r,detail:t,mark:n}){let i=a`<a class="group/row-link block min-w-48 no-underline @max-[34rem]:min-w-0" href=${Ve} onClick=${Je(e)}><span class="block font-medium group-[&]/row-link:font-semibold group-[&]/row-link:text-tinta group-[:hover]/row-link:text-accion group-[:hover]/row-link:underline">${o}</span> <code class="block text-nota text-tenue">${r}</code></a>${t?a`<span class="block mt-0.5 text-nota text-suave">${t}</span>`:null}`;return n?a`<span class="flex items-center gap-2.5 [&>span:last-child]:min-w-0">${n}<span>${i}</span></span>`:i}function Hi(e){return e?e.split("/").pop()??e:"—"}var Jh=[{key:"documento",label:"Documento",render:e=>a`<${We} mark=${a`<${Ao} type=${"documento"} />`} to=${`/documentos/${e.id}`} title=${e.titulo} id=${e.id} />`},{key:"proyecto",label:"Proyecto",nowrap:!0,render:e=>e.proyecto??"—"},{key:"archivo",label:"Archivo",render:e=>a`<span class="inline-block min-w-36 wrap-anywhere">${Hi(e.archivo)}</span>`},{key:"version",label:"Versión",nowrap:!0,render:e=>e.version_documento??"—"},{key:"tamano",label:"Tamaño",nowrap:!0,render:e=>bo(e.tamano_bytes)},{key:"fecha",label:"Fecha del documento",nowrap:!0,render:e=>se(e.fecha_documento)},{key:"actualizado",label:"Actualizado",nowrap:!0,render:e=>se(e.actualizado)}];function Ga({documents:e,empty:o="No hay documentos con esos filtros."}){return a`<${de}
    caption="Documentos"
    columns=${Jh}
    rows=${e}
    rowKey=${r=>r.id}
    empty=${o}
  />`}var Gi={borrador:{label:"Borrador",tone:"neutral"},vigente:{label:"Vigente",tone:"neutral"},obsoleto:{label:"Obsoleto",tone:"neutral"},archivado:{label:"Archivado",tone:"neutral"},reportado:{label:"Reportado",tone:"danger"},"en-analisis":{label:"En análisis",tone:"warn"},resuelto:{label:"Resuelto",tone:"info"},descartado:{label:"Descartado",tone:"neutral"},propuesta:{label:"Propuesta",tone:"warn"},aceptada:{label:"Aceptada",tone:"info"},reemplazada:{label:"Reemplazada",tone:"neutral"},rechazada:{label:"Rechazada",tone:"neutral"},activo:{label:"Activo",tone:"info"},mantenimiento:{label:"En mantenimiento",tone:"warn"},retirado:{label:"Retirado",tone:"neutral"}};function nu(e){if(!(typeof e!="string"||!e))return Gi[e]??{label:e,tone:"neutral"}}var au=["reportado","en-analisis","resuelto"];function iu(e){let o=typeof e.estado_cambio=="string"?e.estado_cambio:void 0,r=typeof e.estado_decision=="string"?e.estado_decision:void 0;if(o){if(o==="descartado")return[{key:"reportado",label:"Reportado",state:"done"},{key:"descartado",label:"Descartado",state:"current",tone:"neutral"}];let t=au.indexOf(o);if(t<0)return;let n=au.map((l,c)=>({key:l,label:Gi[l]?.label??l,state:c<t?"done":c===t?"current":"todo"})),s=o==="resuelto"?e.verificacion:void 0;return s==="verificado"?(n[2]={...n[2],key:"resuelto",label:"Resuelto",state:"done"},n.push({key:"verificado",label:"Verificado",state:"current",tone:"ok"})):s==="devuelta"?(n[2]={...n[2],key:"resuelto",label:"Resuelto",state:"done"},n.push({key:"devuelta",label:"Devuelto",state:"current",tone:"danger"})):n.push({key:"verificado",label:"Verificado",state:"todo"}),n}if(r){if(r==="propuesta")return[{key:"propuesta",label:"Propuesta",state:"current"},{key:"aceptada",label:"Aceptada",state:"todo"}];let t=Gi[r];return t?[{key:"propuesta",label:"Propuesta",state:"done"},{key:r,label:t.label,state:"current",tone:r==="aceptada"?"info":"neutral"}]:void 0}}function ko({value:e}){let o=nu(e);return o?a`<${W} tone=${o.tone} dot>${o.label}<//>`:"—"}var Zh={verificado:{tone:"ok",label:"Verificada"},pendiente:{tone:"warn",label:"Pendiente"},devuelta:{tone:"danger",label:"Devuelta"},"no-verificable":{tone:"neutral",label:"No verificable"}};function _o({value:e}){let o=typeof e=="string"?Zh[e]:void 0;return o?a`<${W} tone=${o.tone} dot>${o.label}<//>`:typeof e=="string"&&e?e:"—"}var e_=new Set(["estado","estado_cambio","estado_decision","estado_proyecto"]),o_=new Set(["id","titulo"]);function su(e){let o=$o(e);if(!o)return String(e);let r=st(e);return a`<${Oe} id=${o} />${r&&r!==o?a` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${r}</span>`:null}`}function be(e,o){return o==null||o===""?"—":e==="tipo"?Fe(String(o)):e==="verificacion"?a`<${_o} value=${o} />`:e_.has(e)&&typeof o=="string"?a`<${ko} value=${o} />`:Wo(o)?su(o):Array.isArray(o)?o.length?o.every(Wo)?a`<span class="flex flex-wrap gap-x-2 gap-y-1">${o.map(r=>a`<span key=${String(r)}>${su(r)}</span>`)}</span>`:o.map(String).join(", "):"—":typeof o=="boolean"?o?"Sí":"No":e==="creado"||e==="actualizado"||e.startsWith("fecha_")?se(o):typeof o=="object"?a`<code>${JSON.stringify(o)}</code>`:String(o)}function r_(e,o){return!Array.isArray(e)||!e.length?be("commits",e):a`<span class="flex flex-wrap gap-x-2 gap-y-1">${e.map(r=>{let t=kd(o,String(r)),n=a`<code>${String(r)}</code>`;return a`<span key=${String(r)}>${t?a`<a href=${t} target="_blank" rel="noopener noreferrer">${n}</a>`:n}</span>`})}</span>`}function Ka({frontmatter:e,path:o,repository:r}){let t=Object.entries(e).filter(([n])=>!o_.has(n)).map(([n,i])=>({label:Ze(n),value:n==="commits"?r_(i,r):be(n,i)}));return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
    <${_e} items=${[...t,{label:"Archivo",value:a`<code class="wrap-anywhere">${o}</code>`}]} />
  </div>`}function lu(e,o){let r=cr(e.body).find(t=>t.title===o)?.content??"";return r&&r!=="_Pendiente._"?r:""}function du({entry:e}){let{frontmatter:o}=e,r=lu(e,"Resumen"),t=lu(e,"Notas de versión");return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${_e}
        items=${[{label:"Archivo",value:a`<span class="wrap-anywhere">${Hi(String(o.archivo??""))}</span>`},{label:"Formato",value:be("formato",o.formato)},{label:"Versión",value:be("version",o.version)},{label:"Tamaño",value:bo(o.tamano_bytes)},{label:"Fecha del documento",value:be("fecha_documento",o.fecha_documento)},{label:"Proyecto",value:be("proyecto",o.proyecto)},{label:"Módulo",value:be("modulo",o.modulo)},{label:"Actualizado",value:a`${be("actualizado",o.actualizado)} ${be("actualizado_por",o.actualizado_por)}`},{label:"Clase",value:$r(Va,typeof o.clase=="string"?o.clase:void 0)},{label:"Quién puede verlo",value:$r(Ha,String(o.confidencialidad??"interna"))},{label:"Lo mantiene al día",value:be("responsable",o.responsable)},{label:"Revisar de nuevo",value:be("revisar_el",o.revisar_el)},{label:"SHA-256",value:a`<code class="wrap-anywhere">${String(o.sha256??"—")}</code>`}]}
      />
    </div>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="documento-resumen">
      <${D} level=${2} id="documento-resumen">Resumen<//>
      ${r?a`<pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${r}</pre>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Sin resumen. Agréguelo desde la ficha.</p>`}
    </section>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="documento-versiones">
      <${D} level=${2} id="documento-versiones">Notas de versión<//>
      ${t?a`<pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${t}</pre>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Sin notas.</p>`}
    </section>`}function ke(){let e=Pe(null);return G(()=>{e.current!==null&&(document.getElementById(e.current)?.focus(),e.current=null)}),o=>{e.current=o}}function Oo({id:e,label:o,file:r,onChange:t,accept:n,hint:i,error:s,disabled:l=!1}){let[c,p]=b(!1),d=f=>{f.preventDefault(),l||p(!0)},m=f=>{f.preventDefault(),p(!1);let h=f.dataTransfer?.files?.[0];if(l||!h)return;let $=document.getElementById(e);$&&($.value=""),t(h)},g=[`${e}-chosen`,i?`${e}-hint`:"",s?`${e}-error`:""].filter(Boolean).join(" "),u=c?s?"relative flex flex-wrap items-center gap-x-4 gap-y-2 p-3 border-dashed border rounded-lg border-error bg-accion-tenue":"relative flex flex-wrap items-center gap-x-4 gap-y-2 p-3 border-dashed border rounded-lg border-accion bg-accion-tenue":s?"relative flex flex-wrap items-center gap-x-4 gap-y-2 p-3 border-dashed border rounded-lg border-error":"relative flex flex-wrap items-center gap-x-4 gap-y-2 p-3 border-dashed border rounded-lg border-control";return a`<div class="grid content-start gap-1 min-w-0" data-campo>
    <span class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]" id=${`${e}-label`}>${o}</span>
    <div class=${u} data-drop onDragEnter=${d} onDragOver=${d} onDragLeave=${()=>p(!1)} onDrop=${m}>
      <input
        id=${e}
        class="peer/drop-input absolute w-px h-px opacity-0"
        type="file"
        accept=${n}
        aria-labelledby=${`${e}-label ${e}-button`}
        aria-describedby=${g}
        aria-invalid=${s?"true":void 0}
        disabled=${l}
        onChange=${f=>t(f.currentTarget.files?.[0]??null)}
      />
      <label id=${`${e}-button`} class="inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-control/45 bg-superficie font-semibold whitespace-nowrap no-underline text-tinta transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 peer-[:focus-visible]/drop-input:outline-2 peer-[:focus-visible]/drop-input:outline-offset-2 peer-[:focus-visible]/drop-input:outline-accion group-[&]/page-header-portada:[border-color:color-mix(in_srgb,_#fff_35%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[border-color:color-mix(in_oklab,_var(--color-white)_35%,_transparent)] [&:hover:not(:disabled)]:border-control [&:hover:not(:disabled)]:bg-hundido group-[&]/page-header-portada:text-white group-[&]/page-header-portada:hover:text-white! [&:hover:not(:disabled)]:text-tinta peer-[:disabled]/drop-input:cursor-not-allowed peer-[:disabled]/drop-input:opacity-60 active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 group-[&]/page-header-portada:[background-color:color-mix(in_srgb,_#fff_12%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_12%,_transparent)] group-[&]/page-header-portada:hover:[background-color:color-mix(in_srgb,_#fff_22%,_transparent)]! group-[&]/page-header-portada:hover:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_22%,_transparent)]!" for=${e}>Elegir archivo</label>
      <p id=${`${e}-chosen`} class="wrap-anywhere">
        ${r?a`<strong>${r.name}</strong> · ${bo(r.size)}`:"Ningún archivo elegido. También puede arrastrarlo hasta aquí."}
      </p>
    </div>
    ${i?a`<p id=${`${e}-hint`} class="wrap-anywhere text-nota text-tenue">${i}</p>`:null}
    ${s?a`<p id=${`${e}-error`} class="text-nota font-medium text-error animate-cae">${s}</p>`:null}
  </div>`}function pu({id:e,label:o,value:r,max:t,text:n}){return a`<div class="group/progress grid items-center gap-x-3 gap-y-1 [grid-template-columns:1fr_max-content]">
    <label class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]" for=${e}>${o}</label>
    <progress id=${e} class="h-1.5 w-full overflow-hidden border-0 rounded-full bg-hundido appearance-none [&::-webkit-progress-value]:rounded-full [&::-moz-progress-bar]:bg-accion [&::-webkit-progress-bar]:bg-hundido [&::-webkit-progress-value]:bg-accion" value=${r} max=${t||1}>${n}</progress>
    <span class="text-nota text-suave" aria-hidden="true">${n}</span>
  </div>`}function er({id:e,progress:o,failure:r}){if(o){let t=o.total?Math.round(o.sent/o.total*100):0,n=o.sent>=o.total?"Enviado; el servidor lo está guardando…":`${bo(o.sent)} de ${bo(o.total)} (${t} %)`;return a`<${pu} id=${e} label="Enviando el archivo" value=${o.sent} max=${o.total} text=${n} />`}return r?a`<${R} ...${r.error} />
    ${r.similar.length?a`<ul class="grid gap-1 p-0 list-none" aria-label="Documentos con el mismo archivo">
            ${r.similar.map(t=>a`<li key=${t.id}><${K} to=${`/documentos/${t.id}`}><code>${t.id}</code><//> ${t.titulo}</li>`)}
          </ul>`:null}`:null}var t_=["archivo","version","notas"];function cu({current:e,limits:o,progress:r,failure:t,onSubmit:n,onCancel:i,onAbort:s}){let[l,c]=b({version:"",notas:""}),[p,d]=b(null),[m,g]=b({}),u=ke(),f=r!==null,h=r!==null&&r.sent>=r.total,$=Di(e),w=(C,y)=>{c(E=>({...E,[C]:y})),g(E=>E[C]?{...E,[C]:void 0}:E)},v=C=>{if(C.preventDefault(),f)return;let y=Tp(l,p,o,e);g(y);let E=t_.find(B=>y[B]);E?u(`version-${E}`):p&&n(l,p)},k=C=>[`version-${C}-hint`,m[C]?`version-${C}-error`:""].filter(Boolean).join(" ");return a`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${v} noValidate>
    <${Oo}
      id="version-archivo"
      label="Archivo de la nueva versión"
      file=${p}
      onChange=${C=>{d(C),g(y=>({...y,archivo:void 0}))}}
      accept=${o.formatos.map(C=>`.${C}`).join(",")}
      hint="Reemplaza al archivo actual, que queda en el historial del vault."
      error=${m.archivo}
      disabled=${f}
    />
    <${x}
      id="version-version"
      label="Versión"
      hint=${$?`Ahora es la ${String(e)}. Vacía, pasa a la ${$}.`:`Ahora es «${String(e??"")}»: indique la nueva.`}
      error=${m.version}
    >
      <${q}
        id="version-version"
        value=${l.version}
        onInput=${C=>w("version",C)}
        placeholder=${$??""}
        maxLength=${20}
        autocomplete="off"
        invalid=${!!m.version}
        describedBy=${k("version")}
        disabled=${f}
      />
    <//>
    <${x} id="version-notas" label="Qué cambió (opcional)" hint="Se agrega a las notas de versión del documento." error=${m.notas}>
      <${ie}
        id="version-notas"
        value=${l.notas}
        onInput=${C=>w("notas",C)}
        rows=${3}
        maxLength=${Xo}
        invalid=${!!m.notas}
        describedBy=${k("notas")}
        disabled=${f}
      />
    <//>
    <${er} id="version-progreso" progress=${r} failure=${t} />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${f}>Subir la nueva versión<//>
      <${_} variant="secondary" disabled=${h} onClick=${f?s:i}>${f?"Cancelar el envío":"Cancelar"}<//>
    </div>
  </form>`}function uu({versions:e,downloading:o,onDownload:r,onRestore:t}){return a`<${de}
    caption="Versiones del documento"
    columns=${[{key:"version",label:"Versión",nowrap:!0,render:({version:i,index:s})=>s===0?`${i.version} (vigente)`:i.version},{key:"fecha",label:"Fecha",nowrap:!0,render:({version:i})=>Z(i.fecha)},{key:"por",label:"Por",nowrap:!0,render:({version:i})=>i.por},{key:"archivo",label:"Archivo",render:({version:i})=>a`<span class="inline-block min-w-36 wrap-anywhere">${i.archivo}</span>`},{key:"tamano",label:"Tamaño",nowrap:!0,render:({version:i})=>bo(i.tamano_bytes)},{key:"nota",label:"Nota de la versión",render:({version:i})=>i.nota??"—"},{key:"commit",label:"Commit",nowrap:!0,render:({version:i})=>a`<code>${$e(i.commit)}</code>`},{key:"actions",label:"Acciones",nowrap:!0,render:({version:i,index:s})=>a`<span class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${_} variant="secondary" size="sm" busy=${o===i.commit} onClick=${()=>r(i)}>Descargar<//>
        ${t&&s>0?a`<${_} variant="secondary" size="sm" onClick=${()=>t(i)}>Volver a esta versión<//>`:null}
      </span>`}]}
    rows=${e.map((i,s)=>({version:i,index:s}))}
    rowKey=${i=>i.version.commit}
    empty="El historial no tiene versiones de este documento."
  />`}function no(e,o){return G(()=>{if(!e)return;let r=t=>t.preventDefault();return yo(()=>window.confirm(o)),addEventListener("beforeunload",r),()=>{yo(null),removeEventListener("beforeunload",r)}},[e,o]),()=>yo(null)}function Ne({id:e,checked:o,onChange:r,label:t,describedBy:n,disabled:i=!1}){return a`<label class="inline-flex items-center gap-2 cursor-pointer [&_input]:w-3.5 [&_input]:h-3.5 [&_input]:m-0 [&_input]:accent-accion" for=${e}>
    <input
      id=${e}
      type="checkbox"
      checked=${o}
      onChange=${s=>r(s.currentTarget.checked)}
      aria-describedby=${n}
      disabled=${i}
    />
    <span>${t}</span>
  </label>`}function Br({id:e,query:o,results:r,exclude:t=[],busy:n,invalid:i=!1,describedBy:s,placeholder:l,notFound:c,onQuery:p,onSearch:d,onPick:m}){let g=(r??[]).filter(f=>!t.includes(f.id)&&f.estado!=="obsoleto"&&f.estado!=="archivado");return a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]" onKeyDown=${f=>{f.key==="Enter"&&(f.preventDefault(),o.trim().length>=2&&d())}}>
      <${q} id=${e} type="search" value=${o} onInput=${p} placeholder=${l} autocomplete="off" invalid=${i} describedBy=${s} />
      <${_} variant="secondary" busy=${n} disabled=${o.trim().length<2} onClick=${()=>d()}>Buscar<//>
    </div>
    ${r&&!g.length?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${c??"La búsqueda no encontró entradas vigentes para elegir."}</p>`:g.length?a`<ul class="grid gap-1 p-0 list-none" aria-label="Encontradas">
              ${g.map(f=>a`<li key=${f.id}>
                  <${_} variant="secondary" size="sm" onClick=${()=>m(f.id)}>${f.id} · ${f.titulo}<//>
                </li>`)}
            </ul>`:null}
  </div>`}var vo=500,br="Hay cambios sin guardar: si sale ahora, se pierden. ¿Salir de todos modos?",mu={list:"Uno por línea.",links:"Desmarque los enlaces que quiera quitar; para agregar uno, use «Agregar un enlace»."},a_={query:"",results:void 0,busy:!1,onQuery:()=>{},onSearch:()=>{}},or=e=>`campo-${e}`;function fu({fields:e,draftKey:o,entryId:r,search:t=a_,busy:n,error:i,onSubmit:s,onCancel:l}){let[c]=b(()=>Object.fromEntries(e.map(S=>[S.name,ia(S)]))),[p,d]=Re(`${o}:valores`,c),m=yd(e),[g,u]=Re(`${o}:enlace`,m[0]?.name??"afecta"),[f,h]=Re(`${o}:relaciones`,[]),[$,w]=Re(`${o}:motivo`,""),[v,k]=b({}),C=ke();no(Ei(e,c,p).length>0||f.length>0,br);let y=m.find(S=>S.name===g)??m[0],E=[...(Array.isArray(p[g])?p[g]:[]).map(S=>$o(S)??S),...f.filter(S=>S.campo===g).map(S=>S.destino),...r?[r]:[]],B=S=>{if(!y)return;if(!y.people){h(P=>[...P,{campo:y.name,destino:S}]);return}let A=xd(S);d(P=>{let X=Array.isArray(P[y.name])?P[y.name]:[];return{...P,[y.name]:y.single?[A]:[...X,A]}})},M=(S,A)=>{d(P=>({...P,[S]:A})),k(P=>P[S]?{...P,[S]:void 0}:P)},O=S=>{if(S.preventDefault(),n)return;let A=sa(e,p);$.trim().length>vo&&(A.motivo=`Escriba hasta ${vo} caracteres.`),k(A);let P=[...e.map(pe=>pe.name),"motivo"].find(pe=>A[pe]);if(P){C(or(P));return}let X=f.map(({campo:pe,destino:z})=>({op:"add_relation",campo:pe,destino_id:z}));s({operaciones:[...Ei(e,c,p),...X],motivo:$.trim()})},L=(S,A=!1)=>[A?`${or(S)}-hint`:"",v[S]?`${or(S)}-error`:""].filter(Boolean).join(" ")||void 0,Q=S=>{let A=or(S.name),P=p[S.name],X=!!v[S.name];if(S.kind==="boolean")return a`<${Ne} key=${S.name} id=${A} checked=${P===!0} onChange=${ee=>M(S.name,ee)} label=${S.label} />`;if(S.kind==="links"||S.kind==="link"){let ee=P,le=c[S.name],N=S.kind==="link"?[...new Set([...ee,...le])]:[...new Set([...le,...ee])];return a`<fieldset key=${S.name} class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo aria-describedby=${`${A}-hint`}>
        <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">${S.label}</legend>
        ${N.length?a`<div class="grid gap-1 pl-0">
                ${N.map((ne,Ee)=>a`<${Ne}
                    key=${ne}
                    id=${Ee?`${A}-${Ee}`:A}
                    checked=${ee.includes(ne)}
                    onChange=${Le=>M(S.name,S.kind==="link"?Le?[ne]:[]:N.filter(Se=>Se===ne?Le:ee.includes(Se)))}
                    label=${a`<code>${$o(ne)??ne}</code>${st(ne)?` ${st(ne)}`:""}`}
                  />`)}
              </div>`:a`<p class="wrap-anywhere text-nota text-tenue">${S.kind==="link"&&S.value==="desconocido"?"Desconocido.":"Sin enlaces."}</p>`}
        <p id=${`${A}-hint`} class="wrap-anywhere text-nota text-tenue">${mu.links}</p>
      </fieldset>`}let pe=P,z=ee=>M(S.name,ee),ae;if(S.kind==="choice"){let ee=(S.options??[]).map(le=>({value:le,label:le||"(sin valor)"}));ae=a`<${V} id=${A} value=${pe} onChange=${z} options=${ee} invalid=${X} describedBy=${L(S.name)} />`}else S.kind==="longtext"||S.kind==="list"?ae=a`<${ie}
        id=${A}
        value=${pe}
        onInput=${z}
        rows=${S.kind==="list"?3:4}
        invalid=${X}
        describedBy=${L(S.name,S.kind==="list")}
      />`:ae=a`<${q}
        id=${A}
        value=${pe}
        onInput=${z}
        placeholder=${S.kind==="date"?"AAAA-MM-DD":void 0}
        autocomplete="off"
        invalid=${X}
        describedBy=${L(S.name)}
      />`;return a`<${x} key=${S.name} id=${A} label=${S.label} hint=${S.kind==="list"?mu.list:void 0} error=${v[S.name]}>
      ${ae}
    <//>`};return a`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${O} noValidate>
    ${i?a`<${R} ...${i} />`:null}
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Un campo vacío se quita de la nota. Renombrar la entrada, moverla a otro módulo o archivarla se hace con «Proponer un cambio»: lo aprueba otro revisor o administrador.
    </p>
    ${e.map(Q)}
    <fieldset class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo>
      <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">Agregar un enlace</legend>
      <div class="group/filters grid items-start gap-3 p-3.5 [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5">
        <${x} id="enlace-campo" label="Campo">
          <${V}
            id="enlace-campo"
            value=${g}
            onChange=${S=>{u(S),t.onQuery("")}}
            options=${m.map(S=>({value:S.name,label:S.label}))}
          />
        <//>
        <${x} id=${or("enlace")} label=${y?.people?"Buscar a la persona":"Buscar la entrada"}>
          <${Br}
            id=${or("enlace")}
            query=${t.query}
            results=${t.results}
            exclude=${E}
            busy=${t.busy}
            placeholder=${y?.people?"nombre o usuario":"título o ID"}
            notFound=${y?.people?"La búsqueda no encontró personas con ese nombre.":void 0}
            onQuery=${t.onQuery}
            onSearch=${()=>t.onSearch(y?.people?{tipo:"usuario"}:{})}
            onPick=${B}
          />
        <//>
      </div>
      ${f.length?a`<ul class="grid gap-1 p-0 list-none" aria-label="Relaciones que se agregan">
              ${f.map((S,A)=>a`<li key=${`${S.campo}:${S.destino}`}>
                  ${Ze(S.campo)}: <code>${S.destino}</code>
                  <${_} variant="ghost" size="sm" onClick=${()=>h(P=>P.filter((X,pe)=>pe!==A))}>Quitar<//>
                </li>`)}
            </ul>`:null}
    </fieldset>
    <${x} id=${or("motivo")} label="Motivo (opcional)" hint="Queda en el historial, con el cambio." error=${v.motivo}>
      <${q}
        id=${or("motivo")}
        value=${$}
        onInput=${S=>{w(S),k(A=>({...A,motivo:void 0}))}}
        maxLength=${vo}
        autocomplete="off"
        invalid=${!!v.motivo}
        describedBy=${L("motivo",!0)}
      />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${n}>Guardar cambios<//>
      <${_} variant="secondary" disabled=${n} onClick=${l}>Cancelar<//>
    </div>
  </form>`}function rr(){let[e,o]=b(null),[r,t]=b(null),n=Pe(null),i=Pe(!0);G(()=>()=>{i.current=!1,n.current?.abort()},[]);let s=async(c,p)=>{let d=new AbortController;n.current=d,t(null),o({sent:0,total:p.size});try{return await I.upload(c,p,(m,g)=>o({sent:m,total:g}),d.signal)}catch(m){i.current&&!d.signal.aborted&&t({error:De(m),similar:Qt(m)});return}finally{n.current=null,i.current&&o(null)}},l=e!==null&&e.sent>=e.total;return{busy:e!==null,delivered:l,progress:e,failure:r,clear:()=>t(null),abort:()=>{l||n.current?.abort()},send:s}}function gu(e,o){let r=new Set(e.map(t=>t.codigo));return[...new Set(o.filter(t=>t&&t!=="*"&&!r.has(t)))].slice(0,50)}function $u(e,o){let r=new Set(e.map(t=>t.codigo));return[...o.filter(t=>!r.has(t.codigo)),...e]}var n_=250,Ki=20;function Qa(e,o){let[r,t]=b(e.trim());G(()=>{let p=setTimeout(()=>t(e.trim()),n_);return()=>clearTimeout(p)},[e]);let n=r.length>=2?`&q=${encodeURIComponent(r)}`:"",i=T(`/projects/opciones?limit=${Ki}${n}`),s=i.data?.opciones??[],l=gu(s,o),c=T(l.length?`/projects/opciones?codigo=${encodeURIComponent(l.join(","))}`:null);return{options:$u(s,c.data?.opciones??[]),total:i.data?.total??0,loading:i.loading,error:i.error}}function He({id:e,value:o,onChange:r,first:t,invalid:n=!1,describedBy:i,disabled:s=!1}){let[l,c]=b(""),{options:p,total:d}=Qa(l,o?[o]:[]),m=d>Ki||l.trim().length>=2,g=a`<${V}
    id=${e}
    value=${o}
    onChange=${r}
    options=${[{value:"",label:t},...p.map(u=>({value:u.codigo,label:`${u.codigo} · ${u.nombre}`}))]}
    invalid=${n}
    describedBy=${i}
    disabled=${s}
  />`;return m?a`<span class="grid content-start gap-1 min-w-0">
    <label class="sr-only" for=${`${e}-buscar`}>Buscar un proyecto por código o nombre</label>
    <${q} id=${`${e}-buscar`} type="search" value=${l} onInput=${c} placeholder="Buscar un proyecto" maxLength=${120} autocomplete="off" disabled=${s} />
    ${g}
  </span>`:g}var i_=["archivo","proyecto","titulo","resumen","version","fecha","revisar_el"];function bu({initial:e,users:o,draftKey:r,modules:t,limits:n,progress:i,failure:s,onProjectChange:l,onSubmit:c,onCancel:p,onAbort:d}){let[m,g]=Re(r&&`${r}:valores`,e),[u,f]=Re(r&&`${r}:titulado`,!1),[h]=b(()=>JSON.stringify(m)!==JSON.stringify(e)),[$,w]=b(null),[v,k]=b({}),C=ke(),y=i!==null,E=i!==null&&i.sent>=i.total,B=(S,A)=>{g(P=>({...P,[S]:A,...S==="proyecto"?{modulo:""}:{}})),k(P=>P[S]?{...P,[S]:void 0}:P),S==="proyecto"&&l(A)},M=S=>{w(S),k(A=>({...A,archivo:void 0,titulo:void 0})),S&&!u&&g(A=>({...A,titulo:Pi(S.name)}))},O=S=>{if(S.preventDefault(),y)return;let A=Rp(m,$,n);k(A);let P=i_.find(X=>A[X]);P?C(`documento-${P}`):$&&c(m,$)},L=(S,A=!1)=>[A?`documento-${S}-hint`:"",v[S]?`documento-${S}-error`:""].filter(Boolean).join(" ")||void 0,Q=[{value:"",label:m.proyecto?t?"Ninguno: es del proyecto":"Cargando los módulos…":"Elija primero el proyecto"},...(t??[]).map(S=>({value:S.id,label:`${S.codigo_modulo??S.id} · ${S.titulo}`}))];return a`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${O} noValidate>
    ${h&&!$?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">Se recuperó lo que había escrito. Vuelva a elegir el archivo: el navegador no lo conserva.</p>`:null}
    <${Oo}
      id="documento-archivo"
      label="Archivo"
      file=${$}
      onChange=${M}
      accept=${n.formatos.map(S=>`.${S}`).join(",")}
      hint=${`Se guarda tal cual. Hasta ${Math.round(n.maxBytes/(1024*1024))} MB; formatos: ${n.formatos.join(", ")}. Sin macros.`}
      error=${v.archivo}
      disabled=${y}
    />
    <div class="grid gap-4 @min-[34rem]:grid-cols-2">
    <${x} id="documento-proyecto" label="Proyecto" error=${v.proyecto}>
      <${He}
        id="documento-proyecto"
        value=${m.proyecto}
        onChange=${S=>B("proyecto",S)}
        first="Elija un proyecto"
        invalid=${!!v.proyecto}
        describedBy=${L("proyecto")}
        disabled=${y}
      />
    <//>
    <${x} id="documento-modulo" label="Módulo" hint="Si el documento trata de un módulo, queda en su carpeta doc/; si no, en la del proyecto.">
      <${V}
        id="documento-modulo"
        value=${m.modulo}
        onChange=${S=>B("modulo",S)}
        options=${Q}
        describedBy="documento-modulo-hint"
        disabled=${y||!m.proyecto||!t}
      />
    <//>
    </div>
    <${x} id="documento-titulo" label="Título" error=${v.titulo}>
      <${q}
        id="documento-titulo"
        value=${m.titulo}
        onInput=${S=>{f(!0),B("titulo",S)}}
        maxLength=${120}
        autocomplete="off"
        invalid=${!!v.titulo}
        describedBy=${L("titulo")}
        disabled=${y}
      />
    <//>
    <${x} id="documento-resumen" label="Resumen (opcional)" hint="Qué contiene y para qué sirve: lo leen las búsquedas." error=${v.resumen}>
      <${ie}
        id="documento-resumen"
        value=${m.resumen}
        onInput=${S=>B("resumen",S)}
        rows=${4}
        maxLength=${Xo}
        invalid=${!!v.resumen}
        describedBy=${L("resumen",!0)}
        disabled=${y}
      />
    <//>
    <div class="grid gap-4 @min-[34rem]:grid-cols-2">
      <${x} id="documento-version" label="Versión" error=${v.version}>
        <${q}
          id="documento-version"
          value=${m.version}
          onInput=${S=>B("version",S)}
          maxLength=${20}
          autocomplete="off"
          invalid=${!!v.version}
          describedBy=${L("version")}
          disabled=${y}
        />
      <//>
      <${x} id="documento-fecha" label="Fecha del documento (opcional)" error=${v.fecha}>
        <${q}
          id="documento-fecha"
          type="date"
          value=${m.fecha}
          onInput=${S=>B("fecha",S)}
          invalid=${!!v.fecha}
          describedBy=${L("fecha")}
          disabled=${y}
        />
      <//>
    </div>
    <div class="grid gap-4 @min-[34rem]:grid-cols-2">
      <${x} id="documento-clase" label="Clase">
        <${V} id="documento-clase" value=${m.clase??""} onChange=${S=>B("clase",S)} options=${Va} disabled=${y} />
      <//>
      <${x}
        id="documento-confidencialidad"
        label="Quién puede verlo"
        hint="Todo documento nace interno. Para que lo vea solo el proyecto, proponga restringirlo desde su ficha: lo aprueba un revisor."
      >
        <${V} id="documento-confidencialidad" value="interna" onChange=${()=>{}} options=${Ha} describedBy="documento-confidencialidad-hint" disabled />
      <//>
      ${o?a`<${x} id="documento-responsable" label="Quién lo mantiene al día">
              <${V}
                id="documento-responsable"
                value=${m.responsable??""}
                onChange=${S=>B("responsable",S)}
                options=${gr(o,"Sin definir")}
                disabled=${y}
              />
            <//>`:null}
      <${x} id="documento-revisar_el" label="Revisar de nuevo el (opcional)" hint="Ese día aparece en Inicio y en Salud para revisarlo." error=${v.revisar_el}>
        <${q}
          id="documento-revisar_el"
          type="date"
          value=${m.revisar_el??""}
          onInput=${S=>B("revisar_el",S)}
          invalid=${!!v.revisar_el}
          describedBy=${L("revisar_el",!0)}
          disabled=${y}
        />
      <//>
    </div>
    <${er} id="documento-progreso" progress=${i} failure=${s} />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${y}>Registrar documento<//>
      <${_} variant="secondary" disabled=${E} onClick=${y?d:p}>${y?"Cancelar el envío":"Cancelar"}<//>
    </div>
  </form>`}var Ye=/^[A-Z0-9]{2,8}$/,s_=/^[A-Z0-9]{2,8}$/,l_=/^[a-z0-9]+(-[a-z0-9]+)*$/,d_=/^[a-z0-9-]+$/,vu=/^\S{1,120}$/,hu="La rama se escribe sin espacios, como master o development.";function Wa(e){return e.split(`
`).map(o=>o.trim()).filter(Boolean)}function _u(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,50).replace(/-+$/g,"")||"sin-titulo"}function yu(){return{codigo:"",nombre:"",descripcion:"",slug:"",tecnologias:"",repositorios:"",rama_principal:"",familia:"",responsable:"",area:"",criticidad:"",etapa:"activo",en_uso_desde:""}}function xu(e){let o={};Ye.test(e.codigo.trim().toUpperCase())||(o.codigo="Use de 2 a 8 letras sin tilde o números, como ERP.");let r=e.nombre.trim();(r.length<3||r.length>113)&&(o.nombre="Escriba entre 3 y 113 caracteres.");let t=e.descripcion.trim();(t.length<10||t.length>2e3)&&(o.descripcion="Escriba entre 10 y 2000 caracteres.");let n=e.slug.trim();n&&(!l_.test(n)||n.length>60)&&(o.slug="Use minúsculas sin tilde, números y guiones, hasta 60 caracteres.");let i=e.familia.trim();i&&(!d_.test(i)||i.length>60)&&(o.familia="Use minúsculas sin tilde, números y guiones, hasta 60 caracteres.");let s=Wa(e.tecnologias);(s.length>30||s.some(p=>p.length>60))&&(o.tecnologias="Hasta 30, una por línea, de hasta 60 caracteres.");let l=Wa(e.repositorios);(l.length>30||l.some(p=>p.length>300||/\s/.test(p)))&&(o.repositorios="Hasta 30 direcciones, una por línea y sin espacios.");let c=e.rama_principal.trim();return c&&!vu.test(c)&&(o.rama_principal=hu),o}function wu(e){let o=e.slug.trim(),r=e.familia.trim(),t=e.rama_principal.trim();return{codigo:e.codigo.trim().toUpperCase(),nombre:e.nombre.trim(),descripcion:e.descripcion.trim(),...o?{slug:o}:{},tecnologias:Wa(e.tecnologias),repositorios:Wa(e.repositorios),...t?{rama_principal:t}:{},...r?{familia:r}:{},...Object.fromEntries(["responsable","area","criticidad","etapa","en_uso_desde"].flatMap(n=>e[n]&&!(n==="etapa"&&e[n]==="activo")?[[n,e[n]]]:[]))}}function ku(){return{codigo:"",titulo:"",descripcion:"",repositorio:"",rama_principal:""}}function Eu(e,o=204800,r=[]){let t={};s_.test(e.codigo.trim().toUpperCase())||(t.codigo="Use de 2 a 8 letras sin tilde o números, como CXC.");let n=e.titulo.trim();(n.length<3||n.length>120)&&(t.titulo="Escriba entre 3 y 120 caracteres."),new TextEncoder().encode(e.descripcion.trim()).length>o&&(t.descripcion=`La descripción supera los ${Math.floor(o/1024)} KB que admite una sección: acórtela.`),e.repositorio&&!r.includes(e.repositorio)&&(t.repositorio="Elija uno de los repositorios del proyecto.");let i=e.rama_principal.trim();return i&&!vu.test(i)&&(t.rama_principal=hu),t}function Su(e){let o=e.descripcion.trim(),r=e.rama_principal.trim();return{codigo:e.codigo.trim().toUpperCase(),titulo:e.titulo.trim(),...o?{descripcion:o}:{},...e.repositorio?{repositorio:e.repositorio}:{},...r?{rama_principal:r}:{}}}var Cu=[{key:"todos",label:"Todos"},{key:"pendientes",label:"Con pendientes"},{key:"al-dia",label:"Al día"}];function Qi(e){return e.pendientes_de_verificacion??0}function No(e){return e.replace(/^[a-z][a-z0-9+.-]*:\/\/[^/]+\//i,"").replace(/^[^@/\s]+@[^:/\s]+:/,"").replace(/\.git$/i,"").replace(/\/+$/,"")||e}function Au(e){let[o,...r]=e.repositorios??[];return o?`${e.codigo} · ${No(o)}${r.length?` y ${r.length} más`:""}`:e.codigo}var Ru="documento-nuevo",gt="El archivo se está enviando: si sale ahora, el envío se cancela. ¿Salir de todos modos?",$t="El servidor ya recibió el archivo y lo está guardando: si sale ahora, no verá el resultado (revíselo después en Documentos). ¿Salir de todos modos?";function Tu({params:e}){let o=Ye.test(e.proyecto??"")?e.proyecto??"":"",r=o&&Ue.test(e.modulo??"")?e.modulo??"":"",[t,n]=Re(`${Ru}:proyecto`,o),i=T("/config"),s=xe(),l=T(ce(s?.user.role??"","admin")?"/users":null),c=T(Ye.test(t)?`/projects/${t}/modules`:null),p=rr(),d=no(p.busy,p.delivered?$t:gt),m=async(h,$)=>{let w=await p.send(Lp(h,$.name),$);w&&(d(),U({kind:"ok",title:"Documento registrado",detail:`${w.id}, commit ${$e(w.commit)}`}),Be(`/documentos/${w.id}`))},g=()=>{p.abort(),U({kind:"ok",title:"Envío cancelado",detail:"El documento no se registró."})},u=a`<${F} label="Preparando el formulario" />`,f=i.error;return f?u=a`<${R} ...${f} onRetry=${()=>i.reload()} />`:i.data&&(u=a`<${bu}
      initial=${Ap(o,r)}
      users=${l.data}
      draftKey=${Ru}
      modules=${t&&!c.loading?c.data:void 0}
      limits=${{formatos:i.data.formatos,maxBytes:i.data.limites.maxDocumentBytes}}
      progress=${p.progress}
      failure=${p.failure}
      onProjectChange=${n}
      onSubmit=${m}
      onCancel=${()=>Be("/documentos")}
      onAbort=${g}
    />`),a`<${J} title="Registrar documento">
    ${c.error?a`<${R} ...${c.error} onRetry=${c.reload} />`:null}
    ${u}
  <//>`}function Lu({params:e}){let o=e.id??"",r=Ue.test(o),t=xe(),n=ce(t?.user.role??"","admin"),i=T(r?`/documents/${o}`:null),[s,l]=b("view"),c=T(r&&s==="view"?`/documents/${o}/versions`:null),p=T(s==="version"?"/config":null),d=rr(),m=no(d.busy,d.delivered?$t:gt),g=ke(),[u,f]=b(void 0),[h,$]=b(null),[w,v]=b(""),[k,C]=b(""),y=i.data,E=y?.frontmatter.tipo==="documento",B=ae=>{d.clear(),l(ae),g(ao)},M=()=>{i.reload(),c.reload()},O=re(async ae=>{f(ae?.commit??"vigente");try{let ee=await I.download(Dp(o,ae?.commit));ur(ee.blob,ut(ee.disposition)),ee.integro||U({kind:"error",title:"El archivo no coincide con el registrado",detail:"Su huella SHA-256 ya no es la que se guardó al subirlo: se cambió fuera del panel. Revíselo en Salud."})}finally{f(void 0)}}),L=async(ae,ee)=>{let le=await d.send(Pp(o,ae,ee.name),ee);le&&(m(),U({kind:"ok",title:`Versión ${le.version} subida`,detail:`Commit ${$e(le.commit)}`}),i.reload(),B("view"))},Q=()=>{d.abort(),U({kind:"ok",title:"Envío cancelado",detail:"El documento sigue con la versión que tenía."})},S=re(async ae=>{if(!y)return;let ee=await I.post(`/entries/${o}/restore`,{commit:ae.commit,expected_version:y.version,motivo:w.trim()});U({kind:"ok",title:`Volvió a la versión ${ae.version}`,detail:`Con su archivo, ${ae.archivo}; commit ${$e(ee.commit)}.`}),M()}),A=ae=>{v(""),C(""),$(ae)},P=async()=>{if(!h)return;let ae=w.trim();if(ae.length<5||ae.length>vo){C(`Explique el motivo en 5 a ${vo} caracteres: queda en el historial.`),g("documento-restaurar-motivo");return}await S.run(h),$(null)};if(!r)return a`<${J} title="Documento">
      <${Ie} title="No existe ese documento.">${n?a`<${K} to="/documentos">Volver a Documentos<//>`:null}<//>
    <//>`;let X=i.loading&&!y?a`<${F} label="Cargando el documento" />`:null;y&&!E?X=a`<${Ie} title=${`${o} no es un documento.`}><${K} to=${`/entradas/${o}`}>Abrir la entrada<//><//>`:y&&s==="version"?X=p.error?a`<${R} ...${p.error} onRetry=${p.reload} />`:p.data?a`<${cu}
            current=${y.frontmatter.version}
            limits=${{formatos:p.data.formatos,maxBytes:p.data.limites.maxDocumentBytes}}
            progress=${d.progress}
            failure=${d.failure}
            onSubmit=${L}
            onCancel=${()=>B("view")}
            onAbort=${Q}
          />`:a`<${F} label="Preparando el formulario" />`:y&&(X=a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota"><code>${y.id}</code></p>
      <${du} entry=${y} />
      <section class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="documento-versiones">
        <${D} level=${2} id="documento-versiones">Versiones<//>
        ${c.error?a`<${R} ...${c.error} onRetry=${c.reload} />`:null}
        ${c.data?a`<${uu}
                versions=${c.data.versiones}
                downloading=${O.busy?u:void 0}
                onDownload=${O.run}
                onRestore=${n?A:void 0}
              />`:c.loading?a`<${F} label="Cargando las versiones" />`:null}
      </section>`);let pe=y&&E&&s==="view"?a`<${_} busy=${O.busy&&u==="vigente"} onClick=${()=>O.run(void 0)}>Descargar<//>
          ${n?a`<${_} variant="secondary" onClick=${()=>B("version")}>Nueva versión<//>
                  <${K} to=${`/entradas/${o}`} variant="secondary">Editar la ficha<//>`:null}`:null,z=y?String(y.frontmatter.titulo??o):o;return a`<${J} title=${s==="version"?`Nueva versión de ${z}`:z} actions=${pe}>
    ${i.error?a`<${R} ...${i.error} onRetry=${i.reload} />`:null}
    ${X}
    <${ge}
      id="documento-restaurar"
      open=${h!==null}
      title="¿Volver a esta versión?"
      description=${h?`El documento vuelve a la versión ${h.version} (${Z(h.fecha)}) con su archivo, ${h.archivo}. Es un cambio nuevo: el historial conserva todo.`:""}
      confirmLabel="Restaurar"
      busy=${S.busy}
      onConfirm=${P}
      onCancel=${()=>$(null)}
    >
      <${x} id="documento-restaurar-motivo" label="Motivo" error=${k}>
        <${ie}
          id="documento-restaurar-motivo"
          value=${w}
          onInput=${ae=>{v(ae),C("")}}
          rows=${3}
          maxLength=${vo}
          invalid=${!!k}
          describedBy=${k?"documento-restaurar-motivo-error":void 0}
          required
        />
      <//>
    <//>
  <//>`}function qo(e,o,r,t){G(()=>{if(e===void 0)return;let n=Bp(o,r,e);n!==o&&t(n)},[e,o])}var Ya=new Map;function io(e,o,r){let[t,n]=b(()=>{let s=Ya.has(e)?Ya.get(e):o;if(!r)return s;let l=r(s);return Ya.set(e,l),l});return[t,s=>{Ya.set(e,s),n(s)}]}var Xa=50,Du=200,Pu={proyecto:"",modulo:"",q:"",orden:""},Iu=["proyecto","modulo","q","orden"],p_=[{value:"",label:"Lo más reciente primero"},{value:"antiguo",label:"Lo más antiguo primero"}];function c_(e,o){let r=new URLSearchParams({limit:String(Xa),orden:e.orden==="antiguo"?"antiguo":"reciente"});return o&&r.set("cursor",String(o)),e.proyecto&&r.set("project",e.proyecto),e.modulo&&r.set("modulo",e.modulo),e.q.trim()&&r.set("q",e.q.trim()),`/documents?${r}`}function u_(e){let o=Ye.test(e.proyecto??"")?e.proyecto??"":"",r={proyecto:o,modulo:o&&Ue.test(e.modulo??"")?e.modulo??"":"",q:(e.q??"").trim().slice(0,Du),orden:e.orden==="antiguo"?"antiguo":""};return Iu.some(t=>r[t])?r:void 0}function m_(e){let o={};for(let r of Iu)e[r]&&(o[r]=e[r]);return o}function qu({params:e={}}){let[o,r]=io("documentos",{filters:Pu,offset:0},f=>{let h=u_(e);return h?{filters:h,offset:0}:f}),{filters:t}=o,[n,i]=b(t.q),s=T(Ye.test(t.proyecto)?`/projects/${t.proyecto}/modules`:null),l=T(c_(t,o.offset));qo(l.data?.total,o.offset,Xa,f=>r({filters:t,offset:f}));let c=f=>{r({filters:f,offset:0}),Yt("/documentos",m_(f))},p=f=>{f.preventDefault(),c({...t,q:n.trim()})},d=()=>{i(""),c(Pu)},m=t.proyecto&&!s.loading?s.data??[]:[],g=[{value:"",label:t.proyecto?s.loading?"Cargando los módulos…":"Todos":"Elija un proyecto"},...m.map(f=>({value:f.id,label:`${f.codigo_modulo??f.id} · ${f.titulo}`}))],u=a`<${K} to=${Do("/documentos/nuevo",{proyecto:t.proyecto,modulo:t.modulo})} variant="primary">Registrar documento<//>`;return a`<${J}
    help=${Te("/documentos")} title="Documentos" actions=${u}>
    <form class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="search" aria-label="Buscar documentos" onSubmit=${p}>
      <${x} id="documentos-q" label="Buscar" hint="Palabras del título, del nombre del archivo o del resumen.">
        <${q}
          id="documentos-q"
          type="search"
          value=${n}
          onInput=${i}
          placeholder="manual de cobranza"
          maxLength=${Du}
          autocomplete="off"
          describedBy="documentos-q-hint"
        />
      <//>
      <${x} id="documentos-proyecto" label="Proyecto">
        <${He}
          id="documentos-proyecto"
          value=${t.proyecto}
          onChange=${f=>c({...t,proyecto:f,modulo:""})}
          first="Todos"
        />
      <//>
      <${x} id="documentos-modulo" label="Módulo">
        <${V}
          id="documentos-modulo"
          value=${t.modulo}
          onChange=${f=>c({...t,modulo:f})}
          options=${g}
          disabled=${!t.proyecto||s.loading}
        />
      <//>
      <${x} id="documentos-orden" label="Orden" wide>
        <${V} id="documentos-orden" value=${t.orden} onChange=${f=>c({...t,orden:f})} options=${p_} />
      <//>
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${_} type="submit">Buscar<//>
        <${_} variant="secondary" disabled=${!Object.values(t).some(Boolean)&&!n} onClick=${d}>Quitar los filtros<//>
      </div>
    </form>
    ${s.error?a`<${R} ...${s.error} onRetry=${s.reload} />`:null}
    ${l.error?a`<${R} ...${l.error} onRetry=${l.reload} />`:null}
    ${l.data?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${Y(l.data.total,"documento","documentos")}</p>
            <${Ga} documents=${l.data.documentos} />
            ${l.data.total>Xa?a`<${co}
                    offset=${o.offset}
                    limit=${Xa}
                    total=${l.data.total}
                    busy=${l.loading}
                    onChange=${f=>r({filters:t,offset:f})}
                  />`:null}`:l.loading?a`<${F} label="Cargando los documentos" />`:null}
  <//>`}var f_={verificada:{tone:"ok",label:"Verificada"},"sin-verificar":{tone:"warn",label:"Sin verificar"},devuelta:{tone:"danger",label:"Devuelta"},catalogo:{tone:"info",label:"Catálogo"},referencia:{tone:"neutral",label:"Referencia"}};function Ja({value:e}){let o=typeof e=="string"?f_[e]:void 0;return o?a`<${W} tone=${o.tone} dot>${o.label}<//>`:typeof e=="string"&&e?e:"—"}var g_=[{key:"entrada",label:"Entrada",render:e=>a`<${We} mark=${a`<${Ao} type=${e.tipo} />`} to=${`/entradas/${e.id}`} title=${e.titulo} id=${e.id} detail=${e.fragmento} />`},{key:"tipo",label:"Tipo",nowrap:!0,render:e=>Fe(e.tipo)},{key:"proyecto",label:"Proyecto",nowrap:!0,render:e=>e.proyecto??"—"},{key:"estado",label:"Estado",nowrap:!0,render:e=>a`<${ko} value=${e.estado} />`},{key:"verificacion",label:"Verificación",nowrap:!0,render:e=>a`<${_o} value=${e.verificacion} />`},{key:"actualizado",label:"Actualizada",nowrap:!0,render:e=>se(e.actualizado)}],$_={key:"confianza",label:"Confianza",nowrap:!0,render:e=>a`<${Ja} value=${e.confianza} />`};function bt({entries:e,caption:o="Entradas",empty:r="No hay entradas con esos filtros.",verification:t=!0,confidence:n=!1,action:i}){let s=g_.filter(l=>t||l.key!=="verificacion").map(l=>n&&l.key==="verificacion"?$_:l);return i&&s.push({key:"accion",label:i.label,nowrap:!0,render:i.render}),a`<${de} caption=${o} columns=${s} rows=${e} rowKey=${l=>l.id} empty=${r} />`}var b_="Cargando las entradas…";function v_(e,o,r){return r?o<=e?Y(e,"resultado","resultados"):`${e?`${Y(e,"resultado","resultados")} con todas las palabras y`:"Ningún resultado con todas las palabras;"} ${o-e} con la mayoría de ellas`:Y(e,"entrada","entradas")}function Bu({data:e,loading:o,searching:r,offset:t,limit:n,onPage:i}){if(!e)return o?a`<${F} label="Cargando las entradas" />`:null;let s=e.results??e.entries??[],l=v_(e.total,s.length,r);return a`<div class="group/results group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-busy=${o?"true":void 0}>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${o?b_:l}</p>
    <${bt} entries=${s} confidence=${r} />
    ${e.total>n?a`<${co} offset=${t} limit=${n} total=${e.total} busy=${o} onChange=${i} />`:null}
  </div>`}var Ou={value:"*",label:"Todos, también las tablas"},Or={q:"",proyecto:"",familia:"",tipo:"",excluir:"",modulo:"",estado:"",etiqueta:"",desde:"",orden:"",verificacion:"",autor:""},Nu=["vigente","borrador","obsoleto","archivado","reportado","en-analisis","resuelto","descartado","propuesta","aceptada","reemplazada","rechazada"],Mu=[{value:"",label:"Actualizadas primero"},{value:"creado",label:"Creadas primero"},{value:"titulo",label:"Por título"}],Za=[{value:"fix,funcionalidad,opcion-nueva",label:"Cambios (fix, funcionalidad y opción nueva)"},{value:"fix,funcionalidad,decision,conocimiento,opcion-nueva,arquitectura",label:"Conocimiento (todos sus tipos)"},{value:"proyecto,modulo,opcion,documento",label:"Catálogo (proyecto, módulo, opción y documento)"}],ju=/^\d{4}-\d{2}-\d{2}$/,Fu=Object.keys(Or);function zu(e,o,r=[]){let t={...Or,...e},n=new URLSearchParams({limit:String(50)});o&&n.set("cursor",String(o)),t.proyecto&&n.set("project",t.proyecto),t.familia&&n.set("familia",t.familia);let i=t.tipo.split(",");t.tipo?t.tipo!=="*"&&n.set("tipo",t.excluir&&r.length?r.filter(l=>!i.includes(l)).join(","):t.tipo):n.set("excluir_tipo","tabla"),t.modulo&&n.set("modulo",t.modulo),t.estado&&n.set("estado",t.estado),t.etiqueta.trim()&&n.set("tags",t.etiqueta.trim()),t.verificacion&&n.set("verificacion",t.verificacion),t.autor.trim()&&n.set("autor",t.autor.trim()),ju.test(t.desde)&&n.set("actualizado_desde",t.desde);let s=t.q.trim();return s?(n.set("q",s),`/entries/search?${n}`):(t.orden&&n.set("orden",t.orden),`/entries?${n}`)}function Uu(e){let o={};for(let r of Fu)e[r]&&(o[r]=e[r]);return o}function Vu(e){let o=Fu.filter(r=>typeof e[r]=="string"&&e[r]!=="");if(o.length)return{...Or,...Object.fromEntries(o.map(r=>[r,e[r]]))}}function Hu(e){return e.desde&&!ju.test(e.desde)?{desde:"Escriba la fecha como AAAA-MM-DD."}:{}}function Gu(e){return!!(e.modulo||e.excluir||e.familia||e.autor||e.verificacion||e.etiqueta||e.desde||e.orden)}function en(e,o){return[{value:"",label:o},...(e??[]).map(r=>({value:r,label:Fe(r)}))]}var h_=[{value:"",label:"Todas"},{value:"pendiente",label:"Pendientes (como la cola)"},{value:"verificado",label:"Verificadas"},{value:"devuelta",label:"Devueltas a su autor"},{value:"no-verificable",label:"No verificables"}],__=[{value:"",label:"Todos"},...Nu.map(e=>({value:e,label:e}))];function y_(e){return Object.values(e).some(Boolean)}var Wu="Escriba al menos 2 caracteres, o deje el campo vacío para ver la lista.";function x_(e,o,r={}){let t=o?.trim()??"",n=Vu({...r,q:t.length>=2?t:""});return n?{filters:n,offset:0}:e}function Yu({params:e={}}){let[o,r]=io("entradas",{filters:Or,offset:0},E=>x_(E,e.q,e)),t=(e.q?.trim()??"").length===1,[n,i]=b({q:t?e.q?.trim()??"":o.filters.q,autor:o.filters.autor,etiqueta:o.filters.etiqueta,desde:o.filters.desde}),[s,l]=b(t?{q:Wu}:{}),c=T("/projects?limit=1"),p=T("/config"),{filters:d}=o,m=T(d.proyecto?`/projects/${d.proyecto}/modules`:null),g=T(zu(d,o.offset,p.data?.tipos??[]));qo(g.data?.total,o.offset,50,E=>r({filters:d,offset:E}));let u=E=>{r({filters:E,offset:0}),Yt("/entradas",Uu(E))},f=(E,B)=>{i({...n,[E]:B}),l({...s,[E]:""})},h=E=>{E.preventDefault();let B={...d,q:n.q.trim(),autor:n.autor.trim(),etiqueta:n.etiqueta.trim(),desde:n.desde.trim()},M={...Hu(B),...B.q.length===1?{q:Wu}:{}};l(M),!Object.values(M).some(Boolean)&&(u(B),g.reload())},$=()=>{i({q:"",autor:"",etiqueta:"",desde:""}),l({}),u(Or)},w=c.data?.familias??[],v=d.q!=="",k=[{value:"",label:d.proyecto?"Todos":"Elija un proyecto"},...(m.data??[]).map(E=>({value:E.id,label:`${E.codigo_modulo??E.id} · ${E.titulo}`}))],C=a`<${K} to="/entradas/eliminadas" variant="secondary">Eliminadas<//>
    <${K} to=${Do("/entradas/nueva",{proyecto:d.proyecto})} variant="primary">Nueva entrada<//>`,y=(E,B=!1)=>[s[E]?`entradas-${E}-error`:"",B?"entradas-nota":""].filter(Boolean).join(" ")||void 0;return a`<${J}
    help=${Te("/entradas")} title="Entradas" actions=${C}>
    <form class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="search" aria-label="Buscar entradas" onSubmit=${h}>
      <${x} id="entradas-q" label="Buscar" error=${s.q} wide>
        <${q}
          id="entradas-q"
          type="search"
          value=${n.q}
          onInput=${E=>f("q",E)}
          placeholder="cobro duplicado"
          maxLength=${500}
          autocomplete="off"
          invalid=${!!s.q}
          describedBy=${y("q",!0)}
        />
      <//>
      <${x} id="entradas-proyecto" label="Proyecto">
        <${He}
          id="entradas-proyecto"
          value=${d.proyecto}
          onChange=${E=>u({...d,proyecto:E,familia:"",modulo:""})}
          first="Todos"
        />
      <//>
      <${x} id="entradas-tipo" label="Tipo" wide>
        <${V}
          id="entradas-tipo"
          value=${d.tipo}
          onChange=${E=>u({...d,tipo:E,excluir:E&&E!=="*"?d.excluir:""})}
          options=${[...en(p.data?.tipos,"Todos menos las tablas del mapa"),Ou,...Za]}
        />
      <//>
      <${x} id="entradas-estado" label="Estado">
        <${V} id="entradas-estado" value=${d.estado} onChange=${E=>u({...d,estado:E})} options=${__} />
      <//>
      <div class="flex flex-wrap items-center gap-x-4 gap-y-3 [grid-column:1_/_-1]">
      <details class="open:basis-full [&>div]:grid [&>div]:items-start [&>div]:gap-3 [&>summary]:w-fit [&>div]:mt-3 [&>summary]:text-nota [&>summary]:font-medium [&>summary]:text-accion [&>div]:animate-cae [&>div]:[grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))]" open=${Gu(d)}>
        <summary>Más filtros: módulo, familia, autor, verificación, etiqueta, fecha y orden</summary>
        <div>
          <${x} id="entradas-modulo" label="Módulo">
            <${V}
              id="entradas-modulo"
              value=${d.modulo}
              onChange=${E=>u({...d,modulo:E})}
              options=${k}
              disabled=${!d.proyecto}
            />
          <//>
          <div class="flex items-center min-h-8.5 self-end">
            <${Ne}
              id="entradas-excluir"
              checked=${d.excluir==="1"}
              disabled=${!d.tipo||d.tipo==="*"}
              onChange=${E=>u({...d,excluir:E?"1":""})}
              label="Todos menos el tipo elegido"
            />
          </div>
          ${w.length?a`<${x} id="entradas-familia" label="Familia" hint="Todos los proyectos de la familia, como los forks de un mismo producto.">
                  <${V}
                    id="entradas-familia"
                    value=${d.familia??""}
                    onChange=${E=>u({...d,familia:E,proyecto:"",modulo:""})}
                    options=${[{value:"",label:"Todas"},...w.map(E=>({value:E,label:E}))]}
                    describedBy="entradas-familia-hint"
                  />
                <//>`:null}
          <${x} id="entradas-autor" label="Autor">
            <${q}
              id="entradas-autor"
              value=${n.autor}
              onInput=${E=>f("autor",E)}
              placeholder="Su usuario, como jojeda"
              maxLength=${100}
              autocomplete="off"
              describedBy="entradas-nota"
            />
          <//>
          <${x} id="entradas-verificacion" label="Verificación">
            <${V}
              id="entradas-verificacion"
              value=${d.verificacion}
              onChange=${E=>u({...d,verificacion:E})}
              options=${h_}
              describedBy="entradas-nota"
            />
          <//>
          <${x} id="entradas-etiqueta" label="Etiqueta" error=${s.etiqueta}>
            <${q}
              id="entradas-etiqueta"
              value=${n.etiqueta}
              onInput=${E=>f("etiqueta",E)}
              placeholder="cobranza"
              maxLength=${60}
              autocomplete="off"
            />
          <//>
          <${x} id="entradas-desde" label="Actualizadas desde" error=${s.desde}>
            <${q}
              id="entradas-desde"
              value=${n.desde}
              onInput=${E=>f("desde",E)}
              placeholder="AAAA-MM-DD"
              maxLength=${10}
              autocomplete="off"
              invalid=${!!s.desde}
              describedBy=${y("desde",!0)}
            />
          <//>
          <${x} id="entradas-orden" label="Orden">
            <${V}
              id="entradas-orden"
              value=${v?"":d.orden}
              onChange=${E=>u({...d,orden:E})}
              options=${Mu}
              describedBy="entradas-nota"
              disabled=${v}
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
        <${_} variant="secondary" disabled=${!y_(d)&&!n.q&&!n.autor&&!n.etiqueta&&!n.desde} onClick=${$}>Quitar los filtros<//>
      </span>
      </div>
    </form>
    ${c.error?a`<${R} ...${c.error} onRetry=${c.reload} />`:null}
    ${p.error?a`<${R} ...${p.error} onRetry=${p.reload} />`:null}
    ${g.error?a`<${R} ...${g.error} onRetry=${g.reload} />`:null}
    <${Bu}
      data=${g.data}
      loading=${g.loading}
      searching=${v}
      offset=${o.offset}
      limit=${50}
      onPage=${E=>r({filters:d,offset:E})}
    />
  <//>`}function Xu({rows:e,onRestore:o}){let r=[{key:"entrada",label:"Entrada",render:t=>a`<strong>${t.titulo}</strong><br /><code>${t.id}</code>`},{key:"tipo",label:"Tipo",nowrap:!0,render:t=>Fe(t.tipo)},{key:"eliminada",label:"Eliminada",nowrap:!0,render:t=>a`${Z(t.eliminada_en)}<br /><span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${t.eliminada_por}</span>`},{key:"motivo",label:"Motivo",render:t=>a`${t.motivo??"—"}${t.propuesta?a`<br /><${K} to=${`/propuestas/${t.propuesta}`}>${t.propuesta}<//>`:null}`},...o?[{key:"accion",label:"Acción",nowrap:!0,render:t=>a`<${_} variant="secondary" size="sm" onClick=${()=>o(t)}>Restaurar<//>`}]:[]];return a`<${de}
    caption="Entradas eliminadas"
    columns=${r}
    rows=${e}
    rowKey=${t=>t.id}
    empty="No hay entradas eliminadas en estas páginas."
  />`}var w_=20,Wi=500;function Ju({params:e={}}){let o=xe(),r=ce(o?.user.role??"","admin"),[t,n]=b(e.proyecto??""),[i,s]=b({key:"",rows:[],next:void 0}),[l,c]=b(null),[p,d]=b(""),[m,g]=b(""),u=ke(),f=`/entries/deleted?${new URLSearchParams({limit:String(w_),...t?{project:t}:{}})}`,h=T(f),$=`${f}@${h.data?.results[0]?.commit??""}`,w=i.key===$?i:{key:$,rows:[],next:h.data?.next_cursor},v=re(async()=>{if(!w.next)return;let B=await I.get(`${f}&cursor=${w.next}`);s({key:$,rows:[...w.rows,...B.results],next:B.next_cursor})}),k=re(async B=>{let M=await I.post(`/entries/${B.id}/restore`,{motivo:p.trim()});U({kind:"ok",title:`${B.id} restaurada`,detail:`Commit ${$e(M.commit??"")}`}),s({key:"",rows:[],next:void 0}),h.reload()}),C=B=>{d(""),g(""),c(B)},y=async()=>{if(!l)return;let B=p.trim();if(B.length<5||B.length>Wi){g(`Explique el motivo en 5 a ${Wi} caracteres: queda en el historial.`),u("eliminada-motivo");return}await k.run(l),c(null)},E=h.data?[...h.data.results,...w.rows]:[];return a`<${J} title="Entradas eliminadas">
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Lo que se eliminó de la base, de lo más reciente a lo más antiguo, con quién lo eliminó, cuándo y el motivo de la propuesta que lo hizo. ${r?"Restaurar devuelve la entrada como estaba antes de eliminarse; un documento vuelve con su archivo.":"Restaurar lo hace el administrador."}
    </p>
    <div class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${x} id="eliminadas-proyecto" label="Proyecto">
        <${He} id="eliminadas-proyecto" value=${t} onChange=${n} first="Todos" />
      <//>
    </div>
    ${h.error?a`<${R} ...${h.error} onRetry=${h.reload} />`:null}
    ${h.data?a`<${Xu} rows=${E} onRestore=${r?C:void 0} />`:h.loading?a`<${F} label="Cargando lo eliminado" />`:null}
    ${w.next?a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} variant="secondary" busy=${v.busy} onClick=${()=>v.run()}>Ver más<//></div>`:null}
    <${ge}
      id="restaurar-eliminada"
      open=${l!==null}
      title=${l?`¿Restaurar ${l.id}?`:""}
      description="Vuelve como estaba antes de eliminarse, en su lugar de siempre. Es un cambio nuevo: el historial conserva todo."
      confirmLabel="Restaurar"
      busy=${k.busy}
      onConfirm=${y}
      onCancel=${()=>c(null)}
    >
      <${x} id="eliminada-motivo" label="Motivo" error=${m}>
        <${ie}
          id="eliminada-motivo"
          value=${p}
          onInput=${B=>{d(B),g("")}}
          rows=${3}
          maxLength=${Wi}
          invalid=${!!m}
          describedBy=${m?"eliminada-motivo-error":void 0}
          required
        />
      <//>
    <//>
  <//>`}var Zu=5,on=120,em=30,om={fix:"estado_cambio",funcionalidad:"estado_cambio",decision:"estado_decision"},Nr={estado_cambio:["reportado","en-analisis","resuelto","descartado"],estado_decision:["propuesta","aceptada","reemplazada","rechazada"]},k_={repositorio:"Escriba la URL del repositorio: un cambio resuelto lleva su evidencia.",rama:"Escriba la rama en la que está el commit.",commits:"Escriba al menos un commit, uno por línea; sin un commit subido, el estado real es en-analisis."},am=["fix","funcionalidad","opcion-nueva"],E_={conocimiento:{subtipo:"hallazgo"}};function nm(e){return e.filter(o=>o!=="modulo")}function rn(e){return{modulo:e==="opcion"?"required":e==="opcion-nueva"?"none":"optional",...om[e]?{estado:om[e]}:{},afecta:am.includes(e),opcion:e==="opcion-nueva"}}function ht(e){return na(e,{confidencialidad:"interna",...E_[e]??{}}).filter(o=>!_i.includes(o.name))}function Yi(e,o,r=""){return{proyecto:e,tipo:o,titulo:"",modulo:r,opcion:"",estado:"",afecta:am.includes(o)?r:"",relacionados:"",campos:Object.fromEntries(ht(o).map(t=>[t.name,ia(t)])),secciones:{},allow_similar:!1,parecida:"",distinta_porque:""}}function im(e,o){let r=Yi(e.proyecto,o);return{...e,tipo:o,estado:r.estado,campos:r.campos}}function vt(e){return e.split(`
`).map(o=>o.trim()).filter(Boolean)}function rm(e){if(e.length>em)return`Escriba hasta ${em} IDs.`;let o=e.find(r=>!Ue.test(r));return o?`«${o}» no es el ID de una entrada: escriba uno por línea, como MOD-ERP-CXC.`:void 0}function sm(e,{types:o,sections:r,maxBodyBytes:t,similar:n=[]}){let i={},s=rn(e.tipo);Ye.test(e.proyecto)||(i.proyecto="Elija el proyecto."),o.includes(e.tipo)||(i.tipo="Elija el tipo de entrada.");let l=e.titulo.trim();(l.length<Zu||l.length>on)&&(i.titulo=`Escriba un título de ${Zu} a ${on} caracteres.`),s.modulo==="required"&&!e.modulo&&(i.modulo="Elija el módulo: una opción pertenece a uno.");let c=e.opcion.trim();if(s.opcion&&!(c.startsWith("OPC-")&&Ue.test(c))&&(i.opcion="Escriba el ID de la opción, como OPC-ERP-CXC-ANTICIPOS."),s.estado&&!Nr[s.estado].includes(e.estado)&&(i.estado="Elija el estado."),s.estado==="estado_cambio"&&e.estado==="resuelto")for(let[u,f]of Object.entries(k_)){let h=e.campos[u];(typeof h!="string"||!h.trim())&&(i[u]=f)}let p=e.campos.rama;typeof p=="string"&&/\s/.test(p.trim())&&(i.rama="La rama se escribe sin espacios, como master o feature/cobros.");let d=vt(e.afecta),m=rm(d);m?i.afecta=m:s.afecta&&!d.length&&(i.afecta="Escriba al menos un módulo u opción que afecta, como MOD-ERP-CXC.");let g=rm(vt(e.relacionados));g&&(i.relacionados=g),Object.assign(i,sa(ht(e.tipo),e.campos));for(let u of r){let f=e.secciones[u]??"";if(f.length>2e5||t!==void 0&&new TextEncoder().encode(f).length>t){i.secciones=`«${u}» es demasiado larga: acórtela.`;break}}return Object.assign(i,S_(e,n)),i}var tm=20;function S_(e,o){if(!e.allow_similar||!o.some(t=>t.motivos?.length))return{};let r=e.parecida??"";return r?r==="distinta"&&(e.distinta_porque??"").trim().length<tm?{distinta_porque:`Diga por qué no es la misma: ${tm} caracteres o más.`}:{}:{parecida:"Elija con cuál se relaciona, o diga que es distinta."}}function C_(e){let o=e.parecida??"";return o==="distinta"?{distinta_porque:(e.distinta_porque??"").trim()}:Ue.test(o)?{relacionada_con:o}:!0}function tn(e){let o={incidencia:"misma incidencia",commits:"commits en común",titulo:"título parecido"};return(e??[]).map(r=>o[r]??r).join(", ")}function A_(e,o){if(typeof o=="boolean")return o||void 0;if(e.kind==="link")return Array.isArray(o)?o[0]:void 0;if(o===void 0||Array.isArray(o))return o;if(e.kind==="list"){let r=vt(o);return r.length?r:void 0}return o.trim()||void 0}function Xi(e,o){let r=rn(e.tipo),t={};for(let l of ht(e.tipo)){let c=A_(l,e.campos[l.name]);c!==void 0&&(t[l.name]=c)}r.opcion&&(t.opcion=e.opcion.trim());let n=Object.fromEntries(o.flatMap(l=>e.secciones[l]?.trim()?[[l,e.secciones[l]]]:[])),i=vt(e.afecta),s=vt(e.relacionados);return{project:e.proyecto,tipo:e.tipo,titulo:e.titulo.trim(),...r.modulo!=="none"&&e.modulo?{modulo:e.modulo}:{},...r.estado?{estado:e.estado}:{},...i.length?{afecta:i}:{},...s.length?{relacionados:s}:{},...Object.keys(t).length?{campos:t}:{},...Object.keys(n).length?{secciones:n}:{},...e.allow_similar?{allow_similar:C_(e)}:{}}}function lm(e,o,r){let{project:t,...n}=Xi(e,o);return{project:t,tipo_cambio:"crear",nueva_entrada:n,motivo:r.trim()}}function Ji(e){let[o="",r=""]=e.split(".");return o==="campos"&&r?r:o==="estado_cambio"||o==="estado_decision"?"estado":o}function an({label:e,items:o}){return o.length?a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <p class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">${e}</p>
    <ul class="grid gap-1 p-0 list-none">
      ${o.map(r=>{let t=tn(r.motivos);return a`<li key=${r.id}><${Oe} id=${r.id} /> ${r.titulo}${t?a` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">(${t})</span>`:null}</li>`})}
    </ul>
  </div>`:null}var R_={},T_={query:"",results:void 0,busy:!1,onQuery:()=>{},onSearch:()=>{}},L_={estado_cambio:"Lo que se sabe hoy: reportado (sin arreglo), en-analisis (en curso o sin probar), resuelto (con commit subido y pruebas: pide repositorio, rama y commits) o descartado. Verificada la marca una persona en la cola de verificación.",estado_decision:"Propuesta (en discusión), aceptada, reemplazada por otra o rechazada."},Mr=e=>["proyecto","tipo","titulo","modulo","opcion","estado","afecta","relacionados","parecida","distinta_porque"].includes(e)?`entrada-${e}`:`entrada-campo-${e}`;function dm({initial:e,draftKey:o,modules:r,types:t,sectionsOf:n,maxBodyBytes:i,busy:s,error:l,fieldErrors:c=R_,similar:p=[],search:d=T_,onProjectChange:m,onSubmit:g,onCancel:u}){let[f,h]=Re(`${o}:valores`,e),[$,w]=Re(`${o}:seccion`,""),[v,k]=b({}),[C,y]=b(""),E=ke();no(JSON.stringify(f)!==JSON.stringify(e),br),G(()=>{Object.keys(c).length&&k(N=>({...N,...c}))},[c]);let B=rn(f.tipo),M=f.tipo?ht(f.tipo):[],O=n[f.tipo]??[],L=O.includes($)?$:O[0]??"",Q=N=>k(ne=>ne[N]?{...ne,[N]:void 0}:ne),S=(N,ne)=>{h(Ee=>N==="tipo"?im(Ee,String(ne)):{...Ee,[N]:ne}),Q(N),N==="proyecto"&&(h(Ee=>({...Ee,modulo:""})),m(String(ne)))},A=(N,ne)=>{h(Ee=>({...Ee,campos:{...Ee.campos,[N]:ne}})),Q(N)},P=N=>{if(N.preventDefault(),s)return;let ne=sm(f,{types:t,sections:O,maxBodyBytes:i,similar:p});k(ne);let Le=["parecida","distinta_porque","proyecto","tipo","titulo","modulo","opcion","estado","afecta","relacionados",...M.map(Se=>Se.name)].find(Se=>ne[Se]);Le?E(Mr(Le)):ne.secciones?E("entrada-seccion-contenido"):g(f)},X=(N,ne=!1)=>[ne?`${Mr(N)}-hint`:"",v[N]?`${Mr(N)}-error`:""].filter(Boolean).join(" ")||void 0,pe=N=>{let ne=Mr(N.name),Ee=f.campos[N.name];if(N.kind==="boolean")return a`<${Ne} key=${N.name} id=${ne} checked=${Ee===!0} onChange=${oo=>A(N.name,oo)} label=${N.label} />`;let Le=typeof Ee=="string"?Ee:"",Se=oo=>A(N.name,oo),ze=!!v[N.name],Ge;if(N.kind==="choice"){let oo=(N.options??[]).map(j=>({value:j,label:j||"(sin valor)"}));Ge=a`<${V} id=${ne} value=${Le} onChange=${Se} options=${oo} invalid=${ze} describedBy=${X(N.name)} />`}else N.kind==="list"||N.kind==="longtext"?Ge=a`<${ie} id=${ne} value=${Le} onInput=${Se} rows=${3} invalid=${ze} describedBy=${X(N.name,N.kind==="list")} />`:Ge=a`<${q}
        id=${ne}
        value=${Le}
        onInput=${Se}
        placeholder=${N.kind==="date"?"AAAA-MM-DD":void 0}
        autocomplete="off"
        invalid=${ze}
        describedBy=${X(N.name)}
      />`;let Eo=N.value===void 0?`${N.label} (opcional)`:N.label;return a`<${x} key=${N.name} id=${ne} label=${Eo} hint=${N.kind==="list"?"Uno por línea.":void 0} error=${v[N.name]}>
      ${Ge}
    <//>`},z=(N,ne,Ee)=>a`<${Br}
    id=${Mr(N)}
    query=${C===N?d.query:""}
    results=${C===N?d.results:void 0}
    exclude=${ne}
    busy=${C===N&&d.busy}
    placeholder="título o ID"
    invalid=${!!v[N]}
    describedBy=${X(N,!0)}
    onQuery=${Le=>{y(N),d.onQuery(Le)}}
    onSearch=${()=>d.onSearch({...f.proyecto?{project:f.proyecto}:{},...N==="opcion"?{tipo:"opcion"}:{}})}
    onPick=${Ee}
  />`,ae=(N,ne,Ee)=>{let Le=f[N].split(`
`).map(Se=>Se.trim()).filter(Boolean);return a`<${x} id=${Mr(N)} label=${Ee?ne:`${ne} (opcional)`} hint="Búsquela por su título o su ID y elíjala." error=${v[N]}>
      ${z(N,Le,Se=>S(N,[...Le,Se].join(`
`)))}
      ${Le.length?a`<ul class="grid gap-1 p-0 list-none" aria-label=${ne}>
              ${Le.map(Se=>a`<li key=${Se}>
                  <code>${Se}</code>
                  <${_} variant="ghost" size="sm" onClick=${()=>S(N,Le.filter(ze=>ze!==Se).join(`
`))}>Quitar<//>
                </li>`)}
            </ul>`:null}
    <//>`},ee=[{value:"",label:f.proyecto?r?B.modulo==="required"?"Elija el módulo":"Ninguno: es del proyecto":"Cargando los módulos…":"Elija primero el proyecto"},...(r??[]).map(N=>({value:N.id,label:`${N.codigo_modulo??N.id} · ${N.titulo}`}))],le=N=>!!f.secciones[N]?.trim();return a`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${P} noValidate>
    ${l?a`<${R} ...${l} />`:null}
    <${an} label="Entradas parecidas" items=${p} />
    ${p.length||f.allow_similar?a`<${Ne}
            id="entrada-parecidas"
            checked=${f.allow_similar}
            onChange=${N=>S("allow_similar",N)}
            label="Crearla aunque haya entradas parecidas"
          />`:null}
    ${f.allow_similar&&p.length?a`<${x} id="entrada-parecida" label="Cómo se relaciona con las parecidas" error=${v.parecida}>
            <${V}
              id="entrada-parecida"
              value=${f.parecida??""}
              onChange=${N=>S("parecida",N)}
              options=${[{value:"",label:"Elija una"},...p.map(N=>({value:N.id,label:`Se relaciona con ${N.id}${N.motivos?.length?` (${tn(N.motivos)})`:""}`})),{value:"distinta",label:"Es distinta de todas"}]}
              invalid=${!!v.parecida}
              describedBy=${X("parecida")}
            />
          <//>`:null}
    ${f.allow_similar&&f.parecida==="distinta"?a`<${x} id="entrada-distinta_porque" label="Por qué no es la misma" hint="Queda en el historial de la entrada." error=${v.distinta_porque}>
            <${ie}
              id="entrada-distinta_porque"
              value=${f.distinta_porque??""}
              onInput=${N=>S("distinta_porque",N)}
              rows=${2}
              invalid=${!!v.distinta_porque}
              describedBy=${X("distinta_porque",!0)}
            />
          <//>`:null}
    <${x} id="entrada-proyecto" label="Proyecto" error=${v.proyecto}>
      <${He}
        id="entrada-proyecto"
        value=${f.proyecto}
        onChange=${N=>S("proyecto",N)}
        first="Elija el proyecto"
        invalid=${!!v.proyecto}
        describedBy=${X("proyecto")}
      />
    <//>
    <${x} id="entrada-tipo" label="Tipo" error=${v.tipo}>
      <${V}
        id="entrada-tipo"
        value=${f.tipo}
        onChange=${N=>S("tipo",N)}
        options=${[...f.tipo?[]:[{value:"",label:"Elija el tipo"}],...t.map(N=>({value:N,label:Fe(N)}))]}
        invalid=${!!v.tipo}
        describedBy=${X("tipo")}
      />
    <//>
    <${x} id="entrada-titulo" label="Título" error=${v.titulo}>
      <${q}
        id="entrada-titulo"
        value=${f.titulo}
        onInput=${N=>S("titulo",N)}
        maxLength=${on}
        autocomplete="off"
        invalid=${!!v.titulo}
        describedBy=${X("titulo")}
      />
    <//>
    ${f.tipo&&B.modulo!=="none"?a`<${x} id="entrada-modulo" label=${B.modulo==="required"?"Módulo":"Módulo (opcional)"} error=${v.modulo}>
            <${V}
              id="entrada-modulo"
              value=${f.modulo}
              onChange=${N=>S("modulo",N)}
              options=${ee}
              invalid=${!!v.modulo}
              describedBy=${X("modulo")}
            />
          <//>`:null}
    ${B.opcion?a`<${x} id="entrada-opcion" label="Opción" hint="La opción que se agrega: búsquela y elíjala; la nota toma su módulo." error=${v.opcion}>
            ${z("opcion",f.opcion?[f.opcion]:[],N=>S("opcion",N))}
            ${f.opcion?a`<p>Elegida: <code>${f.opcion}</code> <${_} variant="ghost" size="sm" onClick=${()=>S("opcion","")}>Quitar<//></p>`:null}
          <//>`:null}
    ${B.estado?a`<${x} id="entrada-estado" label="Estado" hint=${L_[B.estado]} error=${v.estado}>
            <${V}
              id="entrada-estado"
              value=${f.estado}
              onChange=${N=>S("estado",N)}
              options=${[{value:"",label:"Elija el estado"},...Nr[B.estado].map(N=>({value:N,label:N}))]}
              invalid=${!!v.estado}
              describedBy=${X("estado",!0)}
            />
          <//>`:null}
    ${f.tipo?ae("afecta","Afecta",B.afecta):null} ${f.tipo?ae("relacionados","Relacionados",!1):null}
    ${M.map(pe)}
    ${O.length?a`<fieldset class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo>
            <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">Secciones</legend>
            <${x} id="entrada-seccion" label="Sección" hint="Las que quedan vacías se completan después.">
              <${V}
                id="entrada-seccion"
                value=${L}
                onChange=${w}
                options=${O.map(N=>({value:N,label:le(N)?`${N} (con texto)`:N}))}
                describedBy="entrada-seccion-hint"
              />
            <//>
            <${x} id="entrada-seccion-contenido" label=${`Contenido de «${L}»`} hint="En Markdown." error=${v.secciones}>
              <${ie}
                key=${L}
                id="entrada-seccion-contenido"
                value=${f.secciones[L]??""}
                onInput=${N=>{h(ne=>({...ne,secciones:{...ne.secciones,[L]:N}})),Q("secciones")}}
                rows=${10}
                code
                invalid=${!!v.secciones}
                describedBy=${["entrada-seccion-contenido-hint",v.secciones?"entrada-seccion-contenido-error":""].filter(Boolean).join(" ")}
              />
            <//>
          </fieldset>`:null}
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${s}>Crear la entrada<//>
      <${_} variant="secondary" disabled=${s} onClick=${u}>Cancelar<//>
    </div>
  </form>`}function yt(e){return!e.delicada||e.estado_propuesta!=="pendiente"?void 0:(Array.isArray(e.aprobaciones)?e.aprobaciones.length:e.aprobaciones??0)>=1?"Falta una aprobación":"Necesita dos aprobaciones"}function mm(e,o){return(e??[]).some(r=>r.por===o)}var P_={crear:"Crear una entrada",eliminar:"Eliminar la entrada",archivar:"Archivar la entrada",reemplazar_cuerpo:"Reemplazar el contenido",renombrar:"Renombrar",mover:"Mover a otro módulo",cambiar_campos:"Cambiar campos",retirar:"Retirar la entrada",reactivar:"Reactivar la entrada",marcar_restringida:"Restringir o quitar la restricción",otro:"Otro cambio (de antes)"},hr=[{name:"datos_personales",label:"Datos personales"},{name:"datos_pago",label:"Datos de pago"},{name:"toca_autenticacion",label:"Toca la autenticación"},{name:"toca_multitenencia",label:"Toca la multitenencia"}],D_=["obsoleto","archivado"];function ar(e){return P_[String(e)]??String(e??"—")}var I_=/````markdown\n([\s\S]*?)\n````/,fm=/````json\n([\s\S]*?)\n````/,pm=3,nn=2e3,_t=5,tr=2e3,cm=5,sn=120;function gm(e){let o=I_.exec(e);return o?`${(o[1]??"").trim()}
`:void 0}function $m(e){let o=fm.exec(e);if(o)try{let r=JSON.parse(o[1]??"");return r&&typeof r=="object"&&typeof r.tipo=="string"&&typeof r.titulo=="string"?r:void 0}catch{return}}function es(e,o){return $o(e.solicitante)===`USR-${o}`}function bm(e){let o=fm.exec(e);if(o)try{let r=JSON.parse(o[1]??"");return Array.isArray(r)&&r.length>0&&r.every(n=>n?.op==="set_field"||n?.op==="add_relation")?r:void 0}catch{return}}function vm(e){if(!e)return"La versión que vio la propuesta ya no está en el historial de la entrada.";let o=[...e.cuerpo?["el contenido"]:[],...e.campos.length?[`${e.campos.length===1?"el campo":"los campos"} ${e.campos.map(Ze).join(", ")}`]:[]];return o.length?`Cambió ${o.join(" y ")}.`:"Cambió el archivo de la entrada."}function hm(e){return e.vigencia?.al_dia===!1}function _m(e,o){return ce(o.role,"revisor")||es(e,o.user)}function ym(e){let o=e.trim().length;return o>=pm&&o<=nn?void 0:`Explique la decisión en ${pm} a ${nn} caracteres: queda en la propuesta.`}var q_=4e6;function xm(e,o){let r=e.replace(/\n$/,"").split(`
`),t=o.replace(/\n$/,"").split(`
`),n="@@ contenido actual → contenido propuesto @@";if(r.length*t.length>q_)return[n,...r.map(d=>`-${d}`),...t.map(d=>`+${d}`)].join(`
`);let i=t.length+1,s=new Uint32Array((r.length+1)*i);for(let d=r.length-1;d>=0;d--)for(let m=t.length-1;m>=0;m--)s[d*i+m]=r[d]===t[m]?(s[(d+1)*i+m+1]??0)+1:Math.max(s[(d+1)*i+m]??0,s[d*i+m+1]??0);let l=[n],c=0,p=0;for(;c<r.length&&p<t.length;)r[c]===t[p]?(l.push(` ${r[c++]}`),p++):(s[(c+1)*i+p]??0)>=(s[c*i+p+1]??0)?l.push(`-${r[c++]}`):l.push(`+${t[p++]}`);for(;c<r.length;)l.push(`-${r[c++]}`);for(;p<t.length;)l.push(`+${t[p++]}`);return l.join(`
`)}var wm=["renombrar","mover","retirar","reactivar","archivar","marcar_restringida","eliminar","reemplazar_cuerpo","cambiar_campos"],um=["proyecto","indice","usuario","propuesta"],B_=["indice","usuario","propuesta","documento"];function km(e,o,r=!1,t=0){let n=String(e.tipo??"");if(um.includes(n)&&!ce(o,"admin"))return[];let i=D_.includes(String(e.estado??""));return wm.filter(s=>s==="archivar"||s==="retirar"?!i:s==="reactivar"?i:s==="mover"?n!=="modulo"&&!um.includes(n):s==="reemplazar_cuerpo"?!r:s==="eliminar"?t===0:s==="cambiar_campos"?!B_.includes(n)||ce(o,"admin"):!0)}function Em(e){let o=e.confidencialidad;return o!==void 0&&o!=="interna"||hr.some(r=>e[r.name]===!0)}function Sm(e,o){if(e==="proponer_renombrar")return"renombrar";if(e==="proponer_mover")return"mover";if(e==="proponer_archivar")return"archivar";if(e==="proponer_retirar")return"retirar";if(e==="proponer_reactivar")return"reactivar";if(e==="proponer_restringir")return"marcar_restringida";if(e==="proponer")return o.some(r=>r.op==="replace_section")?"reemplazar_cuerpo":"cambiar_campos"}var O_={tipo:"",nuevo_titulo:"",destino_modulo:"",contenido_propuesto:"",operaciones:[],reemplazada_por:"",restringida:!1,cumplimiento:[],motivo:""};function jr(e,o){return{...O_,tipo:e,...ln(o)}}function Cm(e,o){return{...jr("retirar",e),reemplazada_por:o}}function ln(e){return{restringida:e.confidencialidad==="restringida",cumplimiento:hr.filter(o=>e[o.name]===!0).map(o=>o.name)}}function os(e,o,r,t={}){let n={...jr(e,t),motivo:o.motivo};for(let i of o.operaciones){if(i.op!=="set_field")continue;if(i.campo==="titulo"&&typeof i.valor=="string"&&(n.nuevo_titulo=i.valor),i.campo==="modulo"&&typeof i.valor=="string"){let l=$o(i.valor)??i.valor;Ue.test(l)&&(n.destino_modulo=l)}e==="marcar_restringida"&&i.campo==="confidencialidad"&&(n.restringida=i.valor==="restringida");let s=hr.find(l=>l.name===i.campo);e==="marcar_restringida"&&s&&(n.cumplimiento=[...n.cumplimiento.filter(l=>l!==s.name),...i.valor===!0?[s.name]:[]])}return e==="reemplazar_cuerpo"&&(n.contenido_propuesto=Rd(r,o.operaciones)),e==="cambiar_campos"&&(n.operaciones=o.operaciones.filter(i=>i.op==="set_field"||i.op==="add_relation")),n}function Zi(e){return e==null||e===""?"(sin valor)":Array.isArray(e)?e.map(o=>$o(o)??String(o)).join(", "):$o(e)??String(e)}function dn(e,o){return e.flatMap(r=>r.op==="set_field"?[{field:Ze(r.campo),...o?{before:Zi(o[r.campo])}:{},after:Zi(r.valor)}]:r.op==="add_relation"?[{field:Ze(r.campo),...o?{before:Zi(o[r.campo])}:{},after:`agregar ${r.destino_id}`}]:[])}function Am(e,o){let r={},t=e.motivo.trim();if((t.length<_t||t.length>tr)&&(r.motivo=`Explique el motivo en ${_t} a ${tr} caracteres: lo lee quien revisa la propuesta.`),wm.includes(e.tipo)||(r.tipo="Elija el tipo de cambio."),e.tipo==="renombrar"){let n=e.nuevo_titulo.trim();n.length<cm||n.length>sn?r.nuevo_titulo=`Escriba el título nuevo, de ${cm} a ${sn} caracteres.`:n===o.title&&(r.nuevo_titulo="Es el título actual: escriba el nuevo.")}if(e.tipo==="mover"&&(e.destino_modulo?e.destino_modulo===o.module&&(r.destino_modulo="La entrada ya está en ese módulo."):r.destino_modulo="Elija el módulo de destino."),e.tipo==="reemplazar_cuerpo"){let n=e.contenido_propuesto.trim();n?e.contenido_propuesto.length>2e5?r.contenido_propuesto=`Supera ${2e5.toLocaleString("es")} caracteres.`:n===o.body.trim()&&(r.contenido_propuesto="Es el contenido actual: cámbielo antes de proponerlo."):r.contenido_propuesto="Escriba el contenido que propone."}if(e.tipo==="cambiar_campos"&&e.operaciones.length===0&&(r.operaciones="No hay cambios de campos: hágalos con «Proponer un cambio de campos», en la entrada."),e.tipo==="retirar"&&e.reemplazada_por&&(Ue.test(e.reemplazada_por)?e.reemplazada_por===o.id&&(r.reemplazada_por="Una entrada no se reemplaza a sí misma."):r.reemplazada_por="Elija la entrada que la reemplaza, o deje el campo vacío."),e.tipo==="marcar_restringida"){let n=ln(o.frontmatter);n.restringida===e.restringida&&[...n.cumplimiento].sort().join()===[...e.cumplimiento].sort().join()&&(r.restringida="La entrada ya está así: cambie la restricción o las banderas antes de proponerlo.")}return r}function Rm(e,o){return{id:o.id,tipo_cambio:e.tipo,expected_version:o.version,motivo:e.motivo.trim(),...e.tipo==="renombrar"?{nuevo_titulo:e.nuevo_titulo.trim()}:{},...e.tipo==="mover"?{destino_modulo:e.destino_modulo}:{},...e.tipo==="reemplazar_cuerpo"?{contenido_propuesto:e.contenido_propuesto}:{},...e.tipo==="cambiar_campos"?{operaciones:e.operaciones}:{},...e.tipo==="retirar"&&e.reemplazada_por?{reemplazada_por:e.reemplazada_por}:{},...e.tipo==="marcar_restringida"?{restringida:e.restringida,cumplimiento:e.cumplimiento}:{}}}function xt(e=8){let[o,r]=b(""),[t,n]=b(void 0),i=re(async(s={})=>{let l=await I.get(`/entries/search?${new URLSearchParams({q:o.trim(),limit:String(e),...s})}`);n(l.results)});return{query:o,results:t,busy:i.busy,onQuery:s=>{r(s),n(void 0)},onSearch:s=>{o.trim().length>=2&&i.run(s)}}}var Tm="entrada-nueva";function N_(e,o){if(!(e instanceof me))return o;let r={};for(let[n,i]of Object.entries(o.fields))r[Ji(n)]??=i;let t=e.details;if(e.code==="VALIDATION_FAILED"&&Array.isArray(t?.problemas))for(let n of t.problemas)typeof n?.field=="string"&&typeof n.message=="string"&&(r[Ji(n.field)]??=n.message);return e.code==="POSSIBLE_DUPLICATE"&&o.similar.length&&(r.titulo??="Hay entradas parecidas (por el título, la incidencia o los commits): revise la lista de arriba."),e.code==="SENSITIVE_CHANGE"?{...o,fields:r,error:{...o.error,detail:"Una entrada así necesita una propuesta que apruebe otro revisor o administrador."}}:{...o,fields:r}}function Lm({params:e}){let o=xt(),r=Ye.test(e.proyecto??"")?e.proyecto??"":"",t=r&&Ue.test(e.modulo??"")?e.modulo??"":"",[n,i]=Re(`${Tm}:proyecto`,r),s=T("/config"),l=T(Ye.test(n)?`/projects/${n}/modules`:null),[c,p]=b(null),[d,m]=b(!1),[g,u]=b(""),[f,h]=b(""),$=ke(),w=s.data?nm(s.data.tipos_creables):[],v=s.data?.secciones??{},k=w.includes(e.tipo??"")?e.tipo??"":"",C=we(async Q=>{p(Q);let S=go(),A=await I.post("/entries",Xi(Q,v[Q.tipo]??[]));U({kind:"ok",title:"Entrada creada",detail:`${A.id}, commit ${$e(A.commit)}`}),yo(null),Fo(S,`/entradas/${A.id}`)},N_),y=we(async Q=>{let S=go(),A=await I.post("/proposals",lm(Q,v[Q.tipo]??[],g));U({kind:"ok",title:`Propuesta ${A.id} creada`,detail:"La entrada se crea cuando otro revisor o administrador la apruebe."}),yo(null),Fo(S,`/propuestas/${A.id}`)}),E=async()=>{if(!c)return;let Q=g.trim().length;if(Q<_t||Q>tr){h(`Explique el motivo en ${_t} a ${tr} caracteres: lo lee quien revisa la propuesta.`),$("propuesta-motivo");return}await y.submit(c),m(!1)},B=C.failure?.suggestion==="proponer_crear"&&c!==null,M=C.failure?{...C.failure.error,...B?{action:{label:"Proponer la creación",onClick:()=>{u(""),h(""),y.clear(),m(!0)}}}:{}}:null,O=a`<${F} label="Preparando el formulario" />`,L=s.error;return L?O=a`<${R} ...${L} onRetry=${()=>s.reload()} />`:s.data&&(O=a`<${dm}
      initial=${Yi(r,k,t)}
      draftKey=${Tm}
      modules=${n&&!l.loading?l.data??void 0:void 0}
      types=${w}
      sectionsOf=${v}
      maxBodyBytes=${s.data.limites.maxBodyBytes}
      busy=${C.busy}
      error=${M}
      fieldErrors=${C.failure?.fields}
      similar=${C.failure?.similar}
      search=${o}
      onProjectChange=${i}
      onSubmit=${C.submit}
      onCancel=${()=>Be("/entradas")}
    />`),a`<${J} title="Nueva entrada">
    ${l.error?a`<${R} ...${l.error} onRetry=${l.reload} />`:null}
    ${y.failure?a`<${R} ...${y.failure.error} />`:null}
    ${O}
    <${ge}
      id="proponer-creacion"
      open=${d}
      title="¿Proponer la creación?"
      description=${c?`La entrada «${c.titulo.trim()}» se crea cuando otro revisor o administrador apruebe la propuesta.`:""}
      confirmLabel="Proponer"
      busy=${y.busy}
      onConfirm=${E}
      onCancel=${()=>m(!1)}
    >
      <${x} id="propuesta-motivo" label="Motivo" error=${f}>
        <${ie}
          id="propuesta-motivo"
          value=${g}
          onInput=${Q=>{u(Q),h("")}}
          rows=${3}
          maxLength=${tr}
          invalid=${!!f}
          describedBy=${f?"propuesta-motivo-error":void 0}
          required
        />
      <//>
    <//>
  <//>`}var M_={done:{none:"peer/trail-step group/trail-step-done inline-flex items-center gap-1.5 text-nota text-tinta peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",ok:"group/trail-step-ok peer/trail-step group/trail-step-done inline-flex items-center gap-1.5 text-nota text-tinta peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",warn:"group/trail-step-warn peer/trail-step group/trail-step-done inline-flex items-center gap-1.5 text-nota text-tinta peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",danger:"group/trail-step-danger peer/trail-step group/trail-step-done inline-flex items-center gap-1.5 text-nota text-tinta peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",neutral:"group/trail-step-neutral peer/trail-step group/trail-step-done inline-flex items-center gap-1.5 text-nota text-tinta peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60"},current:{none:"peer/trail-step group/trail-step-current inline-flex items-center gap-1.5 text-nota font-semibold text-accion peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",ok:"group/trail-step-ok peer/trail-step group/trail-step-current inline-flex items-center gap-1.5 text-nota font-semibold text-ok peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",warn:"group/trail-step-warn peer/trail-step group/trail-step-current inline-flex items-center gap-1.5 text-nota font-semibold text-aviso peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",danger:"group/trail-step-danger peer/trail-step group/trail-step-current inline-flex items-center gap-1.5 text-nota font-semibold text-error peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",neutral:"group/trail-step-neutral peer/trail-step group/trail-step-current inline-flex items-center gap-1.5 text-nota font-semibold text-tinta peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60"},todo:{none:"peer/trail-step inline-flex items-center gap-1.5 text-nota text-tenue peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",ok:"group/trail-step-ok peer/trail-step inline-flex items-center gap-1.5 text-nota text-tenue peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",warn:"group/trail-step-warn peer/trail-step inline-flex items-center gap-1.5 text-nota text-tenue peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",danger:"group/trail-step-danger peer/trail-step inline-flex items-center gap-1.5 text-nota text-tenue peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",neutral:"group/trail-step-neutral peer/trail-step inline-flex items-center gap-1.5 text-nota text-tenue peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60"}};function Pm({steps:e}){if(!e?.length)return null;let o={done:" (hecho)",current:" (actual)",todo:" (falta)"};return a`<ol class="flex flex-wrap items-center gap-y-1.5 p-0 list-none" aria-label="Recorrido del estado">
    ${e.map(r=>a`<li
        key=${r.key}
        class=${M_[r.state]?.[r.tone??"none"]??"peer/trail-step inline-flex items-center gap-1.5 text-nota text-tenue peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60"}
        aria-current=${r.state==="current"?"step":void 0}
      >
        <span class="inline-flex items-center justify-center w-2.5 h-2.5 border rounded-full border-control bg-superficie group-[[aria-current=step]]/trail-step-ok:[&::after]:[content:var(--texto-visto)] group-[&]/trail-step-current:w-3 group-[&]/trail-step-current:h-3 group-[[aria-current=step]]/trail-step-ok:w-4 group-[[aria-current=step]]/trail-step-ok:h-4 group-[&]/trail-step-done:border-suave group-[&]/trail-step-current:border-accion group-[[aria-current=step]]/trail-step-warn:border-aviso group-[[aria-current=step]]/trail-step-danger:border-error group-[[aria-current=step]]/trail-step-neutral:border-suave group-[[aria-current=step]]/trail-step-ok:border-ok group-[&]/trail-step-done:bg-suave group-[&]/trail-step-current:bg-accion group-[[aria-current=step]]/trail-step-warn:bg-aviso group-[[aria-current=step]]/trail-step-danger:bg-error group-[[aria-current=step]]/trail-step-neutral:bg-suave group-[[aria-current=step]]/trail-step-ok:bg-ok group-[[aria-current=step]]/trail-step-ok:[&::after]:leading-none group-[[aria-current=step]]/trail-step-ok:[&::after]:font-[var(--font-weight-extrabold)] group-[[aria-current=step]]/trail-step-ok:[&::after]:text-[0.625rem] group-[[aria-current=step]]/trail-step-ok:[&::after]:text-superficie group-[&]/trail-step-current:ring-3 group-[&]/trail-step-current:ring-accion-tenue group-[[aria-current=step]]/trail-step-warn:[--tw-ring-color:var(--aviso-tenue)] group-[[aria-current=step]]/trail-step-danger:[--tw-ring-color:var(--error-tenue)] group-[[aria-current=step]]/trail-step-neutral:[--tw-ring-color:var(--hundido)] group-[[aria-current=step]]/trail-step-ok:[--tw-ring-color:var(--ok-tenue)] group-[[aria-current=step]]/trail-step-ok:animate-[sello_0.4s_var(--ease-suave)_both]" aria-hidden="true"></span>
        <span class="">${r.label}<span class="sr-only">${o[r.state]}</span></span>
      </li>`)}
  </ol>`}function fo({id:e,label:o,tabs:r,current:t,onChange:n,children:i}){let s=c=>`${e}-${c}`;return a`<div class="grid gap-3.5 group-[&]/listing:gap-0">
    <div class="flex gap-1 overflow-x-auto border-b border-linea [scrollbar-width:none] group-[&]/listing:px-3 group-[&]/listing:pt-1" role="tablist" aria-label=${o} onKeyDown=${c=>{let p=r.findIndex(g=>g.key===t),d={ArrowRight:p+1,ArrowLeft:p-1,Home:0,End:r.length-1}[c.key];if(d===void 0)return;c.preventDefault();let m=r[(d+r.length)%r.length];m&&(n(m.key),document.getElementById(s(m.key))?.focus())}}>
      ${r.map(c=>a`<button
          key=${c.key}
          type="button"
          role="tab"
          id=${s(c.key)}
          class="group/tab inline-flex items-center gap-1.5 min-h-8.5 px-2.5 border-0 border-b-2 border-transparent bg-transparent font-medium whitespace-nowrap text-suave transition-colors [margin-bottom:-1px] aria-selected:border-accion focus-visible:-outline-offset-2 hover:text-tinta aria-selected:font-semibold aria-selected:text-accion"
          aria-selected=${c.key===t?"true":"false"}
          aria-controls=${`${e}-panel`}
          tabindex=${c.key===t?"0":"-1"}
          onClick=${()=>n(c.key)}
        >
          ${c.label}${c.count===void 0?null:a` <span class="px-1.5 rounded-full bg-superficie text-nota font-normal tabular-nums text-suave group-[[aria-selected=true]]/tab:bg-accion-tenue group-[[aria-selected=true]]/tab:text-accion-2">${c.count}</span>`}
        </button>`)}
    </div>
    <div id=${`${e}-panel`} class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 animate-[aparece_0.18s_var(--ease-suave)_both]" role="tabpanel" aria-labelledby=${s(t)} tabindex="0">${i}</div>
  </div>`}var j_={meta:"block px-3.5 whitespace-pre-wrap text-suave",hunk:"block px-3.5 bg-accion-tenue whitespace-pre-wrap text-accion-2",add:"block px-3.5 bg-ok-tenue whitespace-pre-wrap",del:"block px-3.5 bg-error-tenue whitespace-pre-wrap",same:"block px-3.5 whitespace-pre-wrap"};function F_(e){let o=!1;return e.replace(/\n$/,"").split(`
`).map(r=>{let t="same";return r.startsWith("@@")?(o=!0,t="hunk"):!o||r.startsWith("diff ")?(o=!1,t="meta"):r.startsWith("+")?t="add":r.startsWith("-")&&(t="del"),{text:r,kind:t}})}function Fr({title:e,diff:o,truncated:r}){return a`<figure class="grid gap-1.5 m-0">
    <figcaption class="font-semibold">${e}</figcaption>
    ${r?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">El cambio es muy grande: se muestra solo el comienzo.</p>`:null}
    ${o.trim()?a`<pre class="m-0 py-1.5 overflow-x-auto border rounded-lg border-linea bg-superficie text-nota font-mono">${F_(o).map((t,n)=>a`<span key=${n} class=${j_[t.kind]}>${t.text||" "}</span>`)}</pre>`:a`<${Ie} title="No hay diferencias en esta nota entre esas versiones." />`}
  </figure>`}var z_="_Pendiente._";function Dm(e,o){let r=e.replace(/\r\n?/g,`
`).split(`
`),t=r.findIndex(p=>p.trim()!=="");t>=0&&/^#\s/.test(r[t]??"")&&(r[t]??"").replace(/^#\s+/,"").trim()===o.trim()&&r.splice(t,1);let n=[],i=[],s=!1,l=null,c=()=>{if(!l)return;let p=l.lines.join(`
`).trim();p===""||p===z_?i.push(l.name):n.push(l.heading,...l.lines),l=null};for(let p of r){/^\s*(```|~~~)/.test(p)&&(s=!s);let d=s?null:/^##\s+(.+?)\s*#*\s*$/.exec(p);d?(c(),l={heading:p,name:d[1]??"",lines:[]}):l?l.lines.push(p):n.push(p)}return c(),{text:n.join(`
`).replace(/^\n+/,""),empty:i}}var Om=/^ {0,3}(`{3,}|~{3,})(.*)$/,Nm=/^ {0,3}(#{1,6})(?:[ \t]+(.*?))?(?:[ \t]+#+)?[ \t]*$/,as=/^ {0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/,pn=/^ {0,3}> ?(.*)$/,cn=/^( *)([-*+]|\d{1,9}[.)])(?:[ \t]+(.*)|[ \t]*)$/,U_=/^:?-+:?$/,V_=/^[ \t]*$/,H_=/^[A-Z]{2,5}-[A-Za-z0-9._-]+$/,G_=/[!-/:-@[-`{-~]/,ts=/[\p{L}\p{N}]/u,Im=/https?:\/\/[^\s<>]+/y,qm=/<(https?:\/\/[^\s<>]+)>/y;var Xe=(e,o)=>e[o]??"",Ur=e=>V_.test(e);function Bm(e){let o=0;for(;e[o]===" ";)o++;return o}function rs(e){try{let o=new URL(e.trim());return o.protocol==="http:"||o.protocol==="https:"?o.href:void 0}catch{return}}function wt(e){let o=e.trim();o.startsWith("|")&&(o=o.slice(1)),o.endsWith("|")&&!o.endsWith("\\|")&&(o=o.slice(0,-1));let r=[],t="",n=0;for(;n<o.length;){let i=o[n];if(i==="\\"&&n+1<o.length)t+=o.slice(n,n+2),n+=2;else if(i==="`"){let s=un(o,n,"`"),l=zm(o,n+s,s),c=l<0?n+s:l+s;t+=o.slice(n,c),n=c}else i==="|"?(r.push(t.trim()),t="",n++):(t+=i,n++)}return r.push(t.trim()),r}function Mm(e,o){let r=Xe(e,o),t=Xe(e,o+1);if(!r.includes("|")||!t.includes("-"))return!1;let n=wt(t);return n.every(i=>U_.test(i))&&n.length===wt(r).length}function jm(e,o){let r=Xe(e,o);return Om.test(r)||Nm.test(r)||as.test(r)||pn.test(r)||cn.test(r)||Mm(e,o)}function K_(e){let o=e.startsWith(":"),r=e.endsWith(":");return o&&r?"center":r?"right":o?"left":""}function Q_(e){return/^[ \t]*name:[ \t]*(.+?)[ \t]*$/m.exec(e)?.[1]??""}function W_(e,o,r){let t=cn.exec(Xe(e,o)),n=(t[1]??"").length,i=/\d/.test(t[2]??""),s=[],l=o;for(;l<e.length;){let c=cn.exec(Xe(e,l));if(!c||(c[1]??"").length!==n||/\d/.test(c[2]??"")!==i||as.test(Xe(e,l)))break;let p=n+(c[2]??"").length+1,d=[c[3]??""];for(l++;l<e.length;){let m=Xe(e,l);if(Ur(m)){let u=l+1;for(;u<e.length&&Ur(Xe(e,u));)u++;if(u<e.length&&Bm(Xe(e,u))>n){for(;l<u;l++)d.push("");continue}break}let g=Bm(m);if(g>n)d.push(m.slice(Math.min(g,p)));else if(!jm(e,l)&&!Ur(d[d.length-1]??""))d.push(m.trim());else break;l++}s.push(ns(d,r+1))}return{block:{kind:"list",ordered:i,start:i?Number.parseInt(t[2]??"1",10):1,items:s},next:l}}function ns(e,o){let r=[],t=0;for(;t<e.length;){let n=Xe(e,t);if(Ur(n)){t++;continue}let i=Om.exec(n),s=i?.[1]??"",l=i?.[2]??"";if(i&&!(s.startsWith("`")&&l.includes("`"))){let d=l.trim().split(/\s+/)[0]??"",m=new RegExp(`^ {0,3}${s.startsWith("`")?"`":"~"}{${s.length},}[ \\t]*$`),g=[];for(t++;t<e.length&&!m.test(Xe(e,t));)g.push(Xe(e,t++));t++;let u=g.join(`
`);r.push(d==="base"?{kind:"view",name:Q_(u),text:u}:{kind:"code",language:d,text:u});continue}let c=Nm.exec(n);if(c){r.push({kind:"heading",level:(c[1]??"#").length,children:zr(c[2]??"")}),t++;continue}if(as.test(n)){r.push({kind:"rule"}),t++;continue}if(o<24&&pn.test(n)){let d=[];for(let m=pn.exec(Xe(e,t));t<e.length&&m;m=pn.exec(Xe(e,++t)))d.push(m[1]??"");r.push({kind:"quote",children:ns(d,o+1)});continue}if(o<24&&cn.test(n)){let{block:d,next:m}=W_(e,t,o);r.push(d),t=m;continue}if(Mm(e,t)){let d=wt(n),m=wt(Xe(e,t+1)).map(K_),g=[];for(t+=2;t<e.length&&!Ur(Xe(e,t))&&Xe(e,t).includes("|");){let u=wt(Xe(e,t++));g.push(d.map((f,h)=>zr(u[h]??"")))}r.push({kind:"table",align:m,head:d.map(u=>zr(u)),rows:g});continue}let p=[n.trim()];for(t++;t<e.length&&!Ur(Xe(e,t))&&!jm(e,t);)p.push(Xe(e,t++).trim());r.push({kind:"paragraph",children:zr(p.join(`
`))})}return r}function Fm(e){let o=e.replace(/\r\n?/g,`
`).split(`
`).map(r=>r.replace(/^\t+/,t=>"    ".repeat(t.length)));return ns(o,0)}function un(e,o,r){let t=o;for(;e[t]===r;)t++;return t-o}function zm(e,o,r){let t=e.indexOf("`",o);for(;t>=0;){let n=un(e,t,"`");if(n===r)return t;t=e.indexOf("`",t+n)}return-1}function Y_(e,o,r){let t=e.indexOf(r,o);for(;t>=0;){let n=r[0],i=e[t-1]??" ",s=e[t+r.length]??" ",l=r.length===1&&(s===n||i===n),c=n==="_"&&ts.test(s);if(!/\s/.test(i)&&!l&&!c&&t>o)return t;t=e.indexOf(r,t+(l?un(e,t,n):1))}return-1}function X_(e){let o=new Map,r=[];for(let t=0;t<e.length;t++){let n=e[t];if(n==="\\")t++;else if(n==="[")r.push(t);else if(n==="]"){let i=r.pop();i!==void 0&&o.set(i,t)}}return o}function J_(e,o){if(e[o]!=="(")return;let r=o+1;for(;e[r]===" ";)r++;let t="";if(e[r]==="<"){let i=e.slice(r,r+2e3).indexOf(">");if(i<0)return;t=e.slice(r+1,r+i),r+=i+1}else{let i=0,s=r,l=Math.min(e.length,s+2e3);for(;r<l;r++){let c=e[r];if(c==="\\")r++;else{if(/\s/.test(c??""))break;if(c==="(")i++;else if(c===")"){if(i===0)break;i--}}}t=e.slice(s,r)}for(;e[r]===" ";)r++;let n=e[r];if(n==='"'||n==="'"){let i=e.slice(r+1,r+1+2e3).indexOf(n);if(i<0)return;for(r+=i+2;e[r]===" ";)r++}return e[r]===")"?{href:t,end:r+1}:void 0}function zr(e,o=!1,r=0){if(r>24)return e?[{kind:"text",text:e}]:[];let t=[],n=new Map,i=(g,u,f)=>{let h=n.get(g);if(h!==void 0&&u>=h)return-1;let $=f();return $<0&&n.set(g,Math.min(u,h??u)),$},s,l=g=>(s??=X_(e),s.get(g)??-1),c="",p=()=>{c&&t.push({kind:"text",text:c}),c=""},d=g=>{p(),t.push(g)},m=0;for(;m<e.length;){let g=e[m],u=e[m+1]??"";if(g==="\\"&&G_.test(u)){c+=u,m+=2;continue}if(g===`
`||g==="\\"&&u===`
`){for(c=c.replace(/ +$/,""),d({kind:"break"}),m+=g===`
`?1:2;e[m]===" ";)m++;continue}if(g==="`"){let $=un(e,m,"`"),w=i(`code${$}`,m+$,()=>zm(e,m+$,$));if(w<0){c+="`".repeat($),m+=$;continue}let v=e.slice(m+$,w).replace(/\n/g," ");v.length>1&&v.startsWith(" ")&&v.endsWith(" ")&&v.trim()&&(v=v.slice(1,-1)),d({kind:"code",text:v}),m=w+$;continue}let f=g==="!"&&u==="["&&e[m+2]==="[";if(!o&&(g==="["&&u==="["||f)){let $=m+(f?3:2),w=i("]]",$,()=>e.indexOf("]]",$)),v=w<0?"":e.slice($,w);if(v.trim()&&!v.includes(`
`)){let k=v.indexOf("|"),C=(k<0?v:v.slice(0,k)).trim(),y=k<0?"":v.slice(k+1).trim(),E=(C.split("#")[0]??"").trim().split(/\s+/)[0]??"";d({kind:"entry",id:H_.test(E)?E:"",label:y||C}),m=w+2;continue}}let h=g==="!"&&u==="[";if(!o&&(g==="["||h)){let $=m+(h?2:1),w=l($-1),v=w<0?void 0:J_(e,w+1);if(v){let k=e.slice($,w),C=rs(v.href),y=h?[{kind:"text",text:k||v.href}]:zr(k,!0,r+1);C?d({kind:"link",href:C,children:y}):(p(),t.push(...y)),m=v.end;continue}}if(!o&&g==="<"){qm.lastIndex=m;let $=qm.exec(e),w=$?.[1]??"",v=$?rs(w):void 0;if($&&v){d({kind:"link",href:v,children:[{kind:"text",text:w}]}),m+=$[0].length;continue}}if(!o&&g==="h"&&!ts.test(e[m-1]??"")){Im.lastIndex=m;let $=Im.exec(e);if($){let w=$[0].replace(/[.,:;!?'"*_~]+$/,"");for(;w.endsWith(")")&&(w.match(/\(/g)??[]).length<(w.match(/\)/g)??[]).length;)w=w.slice(0,-1);let v=rs(w);if(v){d({kind:"link",href:v,children:[{kind:"text",text:w}]}),m+=w.length;continue}}}if(g==="~"&&u==="~"||g==="*"||g==="_"){let $=u===g,w=$?g+g:g,v=e[m+w.length]??" ",C=!/\s/.test(v)&&!(g==="_"&&ts.test(e[m-1]??""))&&!(!$&&v===g)?i(w,m+w.length,()=>Y_(e,m+w.length,w)):-1;if(C>m+w.length){d({kind:g==="~"?"del":$?"strong":"em",children:zr(e.slice(m+w.length,C),o,r+1)}),m=C+w.length;continue}c+=w,m+=w.length;continue}c+=g,m++}return p(),t}var is={text:"",blocks:[]};function Z_(e){return e!==is.text&&(is={text:e,blocks:Fm(e)}),is.blocks}function Uo(e,o){return e.map((r,t)=>{switch(r.kind){case"text":return r.text;case"code":return a`<code key=${t}>${r.text}</code>`;case"strong":return a`<strong key=${t}>${Uo(r.children,o)}</strong>`;case"em":return a`<em key=${t}>${Uo(r.children,o)}</em>`;case"del":return a`<del key=${t}>${Uo(r.children,o)}</del>`;case"break":return a`<br key=${t} />`;case"link":return a`<a key=${t} class="underline" href=${r.href} target="_blank" rel="noopener noreferrer">${Uo(r.children,o)}</a>`;case"entry":return r.id?!o.exists||o.exists.has(r.id)?a`<a key=${t} class="underline" href=${Ve} onClick=${Je(`/entradas/${r.id}`)}>${r.label}</a>`:a`<span key=${t} class="text-error underline [cursor:help] [text-decoration-style:wavy]" title=${`No hay una entrada ${r.id}`}>${r.label}<span class="sr-only"> (enlace roto)</span></span>`:r.label;default:return null}})}function ey(e,o){let r=e.filter(t=>t.kind==="paragraph").length;return e.map((t,n)=>t.kind==="paragraph"&&r===1?Uo(t.children,o):ss(t,n,o))}var Um=e=>e?{left:"group-[&]/markdown-table:text-left",center:"group-[&]/markdown-table:text-center",right:"group-[&]/markdown-table:text-right"}[e]:void 0;function ss(e,o,r){switch(e.kind){case"heading":{let t=`h${Math.min(6,e.level+1)}`;return a`<${t} key=${o} class="group-[&]/markdown:mt-2 group-[&]/markdown:first:mt-0 group-[&]/markdown:text-destacado group-[&]/markdown:font-semibold">${Uo(e.children,r)}<//>`}case"paragraph":return a`<p key=${o}>${Uo(e.children,r)}</p>`;case"code":return a`<pre key=${o} class="px-3.5 py-2.5 overflow-x-auto rounded-lg bg-hundido [&_code]:p-0 [&_code]:bg-transparent [&_code]:text-nota [&_code]:whitespace-pre"><code>${e.text}</code></pre>`;case"view":{let t=r.viewLink(e.name),n=e.name||"sin nombre";return a`<p key=${o} class="px-3.5 py-2.5 rounded-lg bg-accion-tenue">
        ${t?a`Vista de Obsidian «${n}»: <a class="underline" href=${Ve} onClick=${Je(t)}>ver la lista en el panel</a>`:`Vista de Obsidian «${n}», que el panel no reproduce: «Ver el texto original» muestra cómo está escrita.`}
      </p>`}case"quote":return a`<blockquote key=${o} class="grid gap-2 pl-3.5 border-l-2 border-linea text-suave [:where(&>*)]:m-0">${e.children.map((t,n)=>ss(t,n,r))}</blockquote>`;case"list":{let t=e.items.map((n,i)=>a`<li key=${i}>${ey(n,r)}</li>`);return e.ordered?a`<ol key=${o} start=${e.start}>${t}</ol>`:a`<ul key=${o}>${t}</ul>`}case"table":return a`<div key=${o} class="group/markdown-table overflow-x-auto border rounded-lg border-linea">
        <table class="group/table w-full border-collapse [&_td]:h-11 [&_th]:px-2.5 [&_th]:first:pl-3.5 [&_th]:last:pr-3.5 [&_td]:px-2.5 [&_td]:first:pl-3.5 [&_td]:last:pr-3.5 [&_th]:py-2 [&_td]:py-1.5 [&_th]:border-b [&_th]:border-linea [&_td]:border-b [&_td]:border-linea [&_tbody_tr:last-child_td]:border-b-0 [&_th]:bg-hundido [&_tbody_tr]:hover:bg-accion-tenue/55 [&_th]:text-left [&_td]:text-left [&_th]:text-nota [&_th]:font-semibold [&_th]:whitespace-nowrap [&_th]:text-suave [&_th]:align-middle [&_td]:align-middle [&_tbody_tr]:transition-colors">
          <thead>
            <tr>${e.head.map((t,n)=>a`<th key=${n} class=${Um(e.align[n]??"")}>${Uo(t,r)}</th>`)}</tr>
          </thead>
          <tbody>
            ${e.rows.map((t,n)=>a`<tr key=${n}>${t.map((i,s)=>a`<td key=${s} class=${Um(e.align[s]??"")}>${Uo(i,r)}</td>`)}</tr>`)}
          </tbody>
        </table>
      </div>`;case"rule":return a`<hr key=${o} />`}}function _r({text:e,known:o,viewLink:r=()=>{}}){let t={exists:o?new Set(o):void 0,viewLink:r};return a`<div class="group/markdown grid gap-2.5 wrap-anywhere text-lectura [max-width:72ch] [&_ul]:grid [&_ul]:gap-1 [&_ol]:grid [&_ol]:gap-1 [&_hr]:w-full [:where(&>*)]:m-0 [&_ul]:pl-5 [&_ol]:pl-5 [&_code]:px-1 [&_ul]:list-disc [&_ol]:list-decimal [&_code]:[border-radius:0.25rem] [&_hr]:border-0 [&_hr]:border-t [&_hr]:border-linea [&_code]:bg-hundido">${Z_(e).map((n,i)=>ss(n,i,t))}</div>`}function mn({body:e,title:o,truncated:r,raw:t,onRaw:n,known:i,viewLink:s}){let l=o===void 0?{text:e,empty:[]}:Dm(e,o);return a`${r?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">La nota supera el millón de caracteres: aquí se ve el comienzo, y no se edita desde el panel.</p>`:null}
    <div class="flex justify-end"><${Ne} id="entrada-original" checked=${t} onChange=${n} label="Ver el texto original" /></div>
    ${t?a`<pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${e}</pre>`:a`${_r({text:l.text,known:i,viewLink:s})}${l.empty.length?a`<p class="mt-4 pt-2.5 border-dashed border-t border-linea text-nota text-suave [max-width:72ch]">Sin completar: ${l.empty.join(", ")}.</p>`:null}`}`}function Vm({id:e,title:o,ids:r,empty:t}){return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby=${e}>
    <${D} level=${3} id=${e}>${o} (${r.length})<//>
    ${r.length?a`<ul class="grid gap-1 p-0 list-none">${r.map(n=>a`<li key=${n}><${Oe} id=${n} /></li>`)}</ul>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${t}</p>`}
  </section>`}function fn({outgoing:e,incoming:o}){return a`<div class="group/grid grid items-start gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(19rem,_100%),_1fr))]">
    <${Vm} id="enlaces-salientes" title="Enlaza a" ids=${e} empty="No enlaza a otras entradas." />
    <${Vm} id="enlaces-entrantes" title="La enlazan" ids=${o} empty="Ninguna entrada la enlaza." />
  </div>`}function Hm(e){return e.length?e.join(", "):"nada"}function Gm({conflict:e,busy:o,onApply:r,onDiscard:t}){let{other:n,clashes:i}=e;return a`<section class="group/banner-warn p-4 px-3.5 py-2.5 border border-linea/70 rounded-lg bg-aviso-tenue shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="conflicto-titulo" role="alert">
    <h2 id="conflicto-titulo" class="mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0">Alguien la modificó mientras usted la editaba</h2>
    <p>Lo que usted escribió sigue en el formulario. El otro cambio tocó los campos ${Hm(n.fields.map(Ze))} y las secciones ${Hm(n.sections)}.</p>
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
  </section>`}function oy(e){return e===0?"ninguna":e===1?"1 entrada":`${e} entradas`}var ry=[{key:"opcion",label:"Opción",render:e=>a`<${We} to=${`/entradas/${e.id}`} title=${e.titulo} id=${e.id} />`},{key:"estado",label:"Estado",nowrap:!0,render:e=>a`<${ko} value=${e.estado} />`},{key:"verificacion",label:"Verificación",nowrap:!0,render:e=>a`<${_o} value=${e.verificacion??void 0} />`},{key:"nombrada_por",label:"La nombran",nowrap:!0,render:e=>oy(e.nombrada_por)}];function Km({options:e}){return a`<${de}
    caption="Opciones del módulo"
    columns=${ry}
    rows=${e}
    rowKey=${o=>o.id}
    empty="Este módulo todavía no tiene opciones."
  />`}function gn({commits:e,shown:o,onShowDiff:r,onRestore:t}){let n=[{key:"date",label:"Fecha",nowrap:!0,render:({commit:i})=>Z(i.date)},{key:"author",label:"Autor",nowrap:!0,render:({commit:i})=>i.author},{key:"operation",label:"Operación",nowrap:!0,render:({commit:i})=>i.operation?a`<code>${i.operation}</code>`:"—"},{key:"subject",label:"Descripción",render:({commit:i})=>i.subject},{key:"sha",label:"Commit",nowrap:!0,render:({commit:i})=>a`<code>${$e(i.sha)}</code>`}];return(r||t)&&n.push({key:"actions",label:"Acciones",nowrap:!0,render:({commit:i,index:s})=>a`<span class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        ${r&&s<e.length-1?a`<${_} variant=${o===i.sha?"primary":"secondary"} onClick=${()=>r(s)}>Ver cambios<//>`:null}
        ${t&&s>0?a`<${_} variant="secondary" onClick=${()=>t(i)}>Volver a esta versión<//>`:null}
      </span>`}),a`<${de}
    caption="Historial de cambios"
    columns=${n}
    rows=${e.map((i,s)=>({commit:i,index:s}))}
    rowKey=${i=>i.commit.sha}
    empty="No hay commits para esta nota."
  />`}function Qm({ids:e}){return e.length?a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
    <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">${e.length===1?"Esta entrada tiene una propuesta pendiente":`Esta entrada tiene ${e.length} propuestas pendientes`}</p>
    <p class="mt-0.5 text-nota">
      ${e.map((o,r)=>a`${r?", ":""}<${K} key=${o} to=${`/propuestas/${o}`}>${o}<//>`)}. Al aprobarse, se aplica sobre la
      versión de ese momento.
    </p>
  </div>`:null}function $n({rows:e,caption:o}){let r=e.some(t=>t.before!==void 0);return a`<div class="relative overflow-x-auto border rounded-xl border-linea/70 [background:linear-gradient(to_right,_var(--superficie)_30%,_transparent)_left_/_2.5rem_100%_no-repeat_local,_linear-gradient(to_left,_var(--superficie)_30%,_transparent)_right_/_2.5rem_100%_no-repeat_local,_radial-gradient(farthest-side_at_0_50%,_var(--tinta),_transparent)_left_/_0.7rem_100%_no-repeat_scroll,_radial-gradient(farthest-side_at_100%_50%,_var(--tinta),_transparent)_right_/_0.7rem_100%_no-repeat_scroll,_var(--superficie)] shadow-suave group-[&]/listing:border-0 group-[&]/listing:border-t group-[&]/listing:rounded-none group-[&]/listing:border-linea supports-[color:color-mix(in_lab,_red,_red)]:[background:linear-gradient(to_right,_var(--superficie)_30%,_transparent)_left_/_2.5rem_100%_no-repeat_local,_linear-gradient(to_left,_var(--superficie)_30%,_transparent)_right_/_2.5rem_100%_no-repeat_local,_radial-gradient(farthest-side_at_0_50%,_color-mix(in_srgb,_var(--tinta)_20%,_transparent),_transparent)_left_/_0.7rem_100%_no-repeat_scroll,_radial-gradient(farthest-side_at_100%_50%,_color-mix(in_srgb,_var(--tinta)_20%,_transparent),_transparent)_right_/_0.7rem_100%_no-repeat_scroll,_var(--superficie)] group-[&]/listing:shadow-none group-[[aria-busy=true]]/results:[cursor:progress] group-[[aria-busy=true]]/results:opacity-60">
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
  </div>`}function Wm({id:e,query:o,results:r,selected:t,exclude:n,busy:i,invalid:s=!1,describedBy:l,onQuery:c,onSearch:p,onPick:d}){return a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    ${Br({id:e,query:o,results:r,exclude:[n,t].filter(Boolean),busy:i,invalid:s,describedBy:l,notFound:"La búsqueda no encontró entradas vigentes que puedan reemplazarla.",onQuery:c,onSearch:p,onPick:d})}
    ${t?a`<p>
            La reemplaza: <${Oe} id=${t} />
            <${_} variant="ghost" size="sm" onClick=${()=>d("")}>Quitar<//>
          </p>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Ninguna entrada la reemplaza todavía: búsquela por su título o su ID, o déjelo así.</p>`}
  </div>`}var ty=["tipo","nuevo_titulo","destino_modulo","contenido_propuesto","operaciones","reemplazada_por","restringida","motivo"],eo=e=>`propuesta-${e.replaceAll("_","-")}`,ay={query:"",results:void 0,busy:!1,onQuery:()=>{},onSearch:()=>{}};function Ym({kinds:e,initial:o,target:r,state:t,incoming:n,modules:i,replacement:s=ay,draftKey:l,busy:c,error:p,serverFields:d={},onSubmit:m,onCancel:g}){let[u,f]=Re(`${l}:valores`,o),h={...o,...u},[$,w]=b({}),v=ke();no(JSON.stringify(h)!==JSON.stringify(o),br);let k=(L,Q)=>{f(S=>({...S,[L]:Q,...L==="tipo"&&Q==="reemplazar_cuerpo"&&!S.contenido_propuesto?{contenido_propuesto:r.body}:{}})),w(S=>S[L]?{...S,[L]:void 0}:S)},C=L=>{if(L.preventDefault(),c)return;let Q=Am(h,r);w(Q);let S=ty.find(A=>Q[A]);S?v(eo(S)):m(h)},y=L=>$[L]??d[L],E=(L,Q=!1)=>[Q?`${eo(L)}-hint`:"",y(L)?`${eo(L)}-error`:""].filter(Boolean).join(" ")||void 0,B=[{value:"",label:i?"Elija un módulo":"Cargando los módulos…"},...(i??[]).filter(L=>L.id!==r.module).map(L=>({value:L.id,label:`${L.codigo_modulo??L.id} · ${L.titulo}`}))],M=null;h.tipo==="renombrar"?M=a`<${x} id=${eo("nuevo_titulo")} label="Nuevo título" hint="El archivo conserva su nombre; el título actual queda como alias." error=${y("nuevo_titulo")}>
      <${q}
        id=${eo("nuevo_titulo")}
        value=${h.nuevo_titulo}
        onInput=${L=>k("nuevo_titulo",L)}
        maxLength=${sn}
        autocomplete="off"
        invalid=${!!y("nuevo_titulo")}
        describedBy=${E("nuevo_titulo",!0)}
      />
    <//>`:h.tipo==="mover"?M=a`<${x} id=${eo("destino_modulo")} label="Módulo de destino" hint="Un módulo del mismo proyecto." error=${y("destino_modulo")}>
      <${V}
        id=${eo("destino_modulo")}
        value=${h.destino_modulo}
        onChange=${L=>k("destino_modulo",L)}
        options=${B}
        invalid=${!!y("destino_modulo")}
        describedBy=${E("destino_modulo",!0)}
      />
    <//>`:h.tipo==="archivar"?M=a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">
      Estado actual: ${be("estado",t)}. Al aprobarla queda archivada: sale de las búsquedas y las listas, y sigue en el vault y en el panel.
    </p>`:h.tipo==="eliminar"?M=a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">Al aprobarla, la entrada se borra del vault; si es un documento, también su archivo. El historial de git conserva los dos.</p>
      ${n.length?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">
                ${n.length===1?"Una entrada enlaza":`${n.length} entradas enlazan`} a esta: al eliminarla, sus enlaces quedan rotos. Archivarla la retira sin
                romperlos.
              </p>
              <p><span class="flex flex-wrap gap-x-2 gap-y-1">${n.map(L=>a`<span key=${L}><${Oe} id=${L} /></span>`)}</span></p>`:null}`:h.tipo==="reemplazar_cuerpo"?M=a`<${x}
      id=${eo("contenido_propuesto")}
      label="Contenido propuesto"
      hint="La nota entera en Markdown, con su título: al aprobarla reemplaza el contenido actual."
      error=${y("contenido_propuesto")}
    >
      <${ie}
        id=${eo("contenido_propuesto")}
        value=${h.contenido_propuesto}
        onInput=${L=>k("contenido_propuesto",L)}
        rows=${14}
        code
        invalid=${!!y("contenido_propuesto")}
        describedBy=${E("contenido_propuesto",!0)}
      />
    <//>`:h.tipo==="cambiar_campos"?M=a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" id=${eo("operaciones")} tabindex="-1">
      ${h.operaciones.length?a`<${$n} rows=${dn(h.operaciones,r.frontmatter)} caption="Cambios de campos propuestos" />`:null}
      ${y("operaciones")?a`<p class="text-nota font-medium text-error animate-cae" id=${`${eo("operaciones")}-error`}>${y("operaciones")}</p>`:null}
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Al aprobarla se aplican estos cambios sobre la versión de la entrada de ese momento.</p>
    </div>`:h.tipo==="retirar"?M=a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">
        Al aprobarla, la entrada pasa a obsoleta: sale de las búsquedas y de las listas, y quien la pida por su ID lee cuál la reemplaza. Sigue en el
        vault y en el historial, y una propuesta de reactivar la devuelve.
      </p>
      <${x}
        id=${eo("reemplazada_por")}
        label="Entrada que la reemplaza (opcional)"
        hint="Al aprobarla, esa entrada la nombra en «Reemplaza a»."
        error=${y("reemplazada_por")}
      >
        <${Wm}
          id=${eo("reemplazada_por")}
          query=${s.query}
          results=${s.results}
          selected=${h.reemplazada_por}
          exclude=${r.id}
          busy=${s.busy}
          invalid=${!!y("reemplazada_por")}
          describedBy=${E("reemplazada_por",!0)}
          onQuery=${s.onQuery}
          onSearch=${s.onSearch}
          onPick=${L=>k("reemplazada_por",L)}
        />
      <//>`:h.tipo==="reactivar"?M=a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">
      Estado actual: ${be("estado",t)}. Al aprobarla vuelve a vigente: aparece otra vez en las búsquedas y las listas, y la entrada que la
      reemplazaba deja de nombrarla.
    </p>`:h.tipo==="marcar_restringida"&&(M=a`<fieldset class="min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" aria-describedby=${E("restringida")}>
      <legend>Confidencialidad y cumplimiento</legend>
      <${Ne}
        id=${eo("restringida")}
        checked=${h.restringida}
        onChange=${L=>k("restringida",L)}
        label="Restringida: sus lecturas quedan en la auditoría y cada cambio necesita una propuesta"
      />
      <div class="grid gap-1 pl-5">
        ${hr.map(L=>a`<${Ne}
            key=${L.name}
            id=${`propuesta-cumplimiento-${L.name}`}
            checked=${h.cumplimiento.includes(L.name)}
            onChange=${Q=>k("cumplimiento",Q?[...h.cumplimiento,L.name]:h.cumplimiento.filter(S=>S!==L.name))}
            label=${L.label}
          />`)}
      </div>
      ${y("restringida")?a`<p class="text-nota font-medium text-error animate-cae" id=${`${eo("restringida")}-error`}>${y("restringida")}</p>`:null}
    </fieldset>`);let O=e.filter(L=>L!=="cambiar_campos"||h.operaciones.length>0||h.tipo==="cambiar_campos");return a`<form class=${h.tipo==="reemplazar_cuerpo"?"grid gap-4 max-w-none p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]":"grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]"} onSubmit=${C} noValidate>
    ${p?a`<${R} ...${p} />`:null}
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">La entrada no cambia hasta que otro revisor o administrador apruebe la propuesta; al aprobarla, el cambio se aplica solo.</p>
    <${x} id=${eo("tipo")} label="Tipo de cambio" error=${y("tipo")}>
      <${V}
        id=${eo("tipo")}
        value=${h.tipo}
        onChange=${L=>k("tipo",L)}
        options=${[...h.tipo?[]:[{value:"",label:"Elija el cambio"}],...O.map(L=>({value:L,label:ar(L)}))]}
        invalid=${!!y("tipo")}
        describedBy=${E("tipo")}
      />
    <//>
    ${M}
    <${x} id=${eo("motivo")} label="Motivo" hint="Lo lee quien revisa la propuesta, y queda en ella." error=${y("motivo")}>
      <${ie}
        id=${eo("motivo")}
        value=${h.motivo}
        onInput=${L=>k("motivo",L)}
        rows=${3}
        maxLength=${tr}
        invalid=${!!y("motivo")}
        describedBy=${E("motivo",!0)}
      />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${c}>Enviar la propuesta<//>
      <${_} variant="secondary" disabled=${c} onClick=${g}>Cancelar<//>
    </div>
  </form>`}function Xm({sections:e,draftKey:o,busy:r,error:t,onSubmit:n,onCancel:i}){let[s,l]=Re(`${o}:elegida`,e[0]?.title??""),[c,p]=Re(`${o}:textos`,Object.fromEntries(e.map(v=>[v.title,v.content]))),[d,m]=Re(`${o}:motivo`,""),[g,u]=b({}),f=ke(),h=e.filter(v=>c[v.title]!==v.content);no(h.length>0,br);let $=v=>{if(v.preventDefault(),r)return;let k=h.find(y=>(c[y.title]??"").length>2e5),C={};if(k&&(C.contenido=`«${k.title}» supera ${2e5.toLocaleString("es")} caracteres.`),d.trim().length>vo&&(C.motivo=`Escriba hasta ${vo} caracteres.`),u(C),k){l(k.title),f("seccion-contenido");return}if(C.motivo){f("seccion-motivo");return}n({operaciones:Ad(e,c),motivo:d.trim()})},w=e.map(v=>({value:v.title,label:`${"— ".repeat(Math.max(0,v.level-2))}${v.title}${h.includes(v)?" (modificada)":""}`}));return a`<form class="grid gap-4 max-w-none p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${$} noValidate>
    ${t?a`<${R} ...${t} />`:null}
    <${x} id="seccion-nombre" label="Sección" hint="Se guardan todas las secciones modificadas.">
      <${V} id="seccion-nombre" value=${s} onChange=${l} options=${w} describedBy="seccion-nombre-hint" />
    <//>
    <div class="grid gap-3 @min-[52rem]:grid-cols-2" data-editor>
    <${x}
      id="seccion-contenido"
      label=${`Contenido de «${s}»`}
      hint="En Markdown. Las subsecciones no aparecen aquí y no cambian."
      error=${g.contenido}
    >
      <${ie}
        key=${s}
        id="seccion-contenido"
        value=${c[s]??""}
        onInput=${v=>{p(k=>({...k,[s]:v})),u(k=>({...k,contenido:void 0}))}}
        rows=${14}
        code
        invalid=${!!g.contenido}
        describedBy=${["seccion-contenido-hint",g.contenido?"seccion-contenido-error":""].filter(Boolean).join(" ")}
      />
    <//>
    <section class="grid content-start gap-2.5 max-h-128 p-3.5 overflow-y-auto border rounded-lg border-linea bg-superficie" aria-labelledby="seccion-vista-previa">
      <p class="text-nota font-semibold text-suave" id="seccion-vista-previa">Vista previa</p>
      ${_r({text:c[s]??""})}
    </section>
    </div>
    <${x} id="seccion-motivo" label="Motivo (opcional)" hint="Queda en el historial, con el cambio." error=${g.motivo}>
      <${q}
        id="seccion-motivo"
        value=${d}
        onInput=${v=>{m(v),u(k=>({...k,motivo:void 0}))}}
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
  </form>`}function Jm({result:e}){return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="entrada-validacion" aria-live="polite">
    <${D} level=${2} id="entrada-validacion" focusable>Validación<//>
    ${e.valid?a`<p class="px-3 py-2 rounded-lg bg-ok-tenue font-medium text-ok">Cumple el esquema y las reglas del vault, y sus enlaces llevan a notas que existen.</p>`:a`<p class="px-3 py-2 rounded-lg bg-error-tenue font-medium text-error">${Y(e.errors.length,"problema","problemas")}</p>
            <ul class="grid gap-1.5 p-0 list-none">
              ${e.errors.map((o,r)=>a`<li key=${r} class="flex flex-wrap items-baseline gap-x-2 gap-y-1 px-3 py-2 rounded-lg bg-hundido [&_code]:px-1 [&_code]:[border-radius:0.25rem] [&_code]:bg-superficie">
                  <code>${o.field}</code>
                  <span class="text-nota text-suave basis-full">${o.message}</span>
                </li>`)}
            </ul>`}
  </section>`}var ny=new Set(["actualizado","actualizado_por"]);function ls(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").trim().toLowerCase()}function ds(e){return new Map(cr(e.body).map(o=>[ls(o.title),o]))}function Zm(e){return e==null||e===""?"(sin valor)":Array.isArray(e)?e.map(String).join(`
`):String(e)}function iy(e,o){let t=[...new Set([...Object.keys(e.frontmatter),...Object.keys(o.frontmatter)])].filter(l=>!ny.has(l)&&JSON.stringify(e.frontmatter[l])!==JSON.stringify(o.frontmatter[l])),n=ds(e),i=ds(o),s=[...new Set([...n.keys(),...i.keys()])].filter(l=>n.get(l)?.content!==i.get(l)?.content).map(l=>i.get(l)?.title??n.get(l)?.title??l);return{fields:t,sections:s}}function ef(e,o,r){let t=iy(e,o),n=new Set(t.sections.map(ls)),i=ds(o),s=[];for(let l of r)if(l.op==="replace_section"){let c=ls(l.seccion);n.has(c)&&s.push({part:`seccion:${c}`,label:l.seccion,mine:l.contenido,theirs:i.get(c)?.content??"(sin valor)"})}else if(t.fields.includes(l.campo)&&!s.some(c=>c.part===`campo:${l.campo}`)){let c=l.op==="set_field"?Zm(l.valor):`agregar ${l.destino_id}`;s.push({part:`campo:${l.campo}`,label:Ze(l.campo),mine:c,theirs:Zm(o.frontmatter[l.campo])})}return{other:t,clashes:s}}var[sy,ly,dy]=Za.map(e=>e.value),bn={verificacion:"pendiente"},py=new Map([["Opciones",{tipo:"opcion"}],["Documentos",{tipo:"documento"}],["Cambios",{tipo:sy}],["Módulos",{tipo:"modulo"}],["Decisiones",{tipo:"decision"}],["Conocimiento por verificar",{...bn,tipo:ly}],["Catálogo por aceptar",{...bn,tipo:dy}],["Pendientes de verificación",bn],["Pendientes",bn]]);function of(e,o){let r=py.get(e.trim());if(!r||!o.project)return;let t=o.type==="modulo"?{proyecto:o.project,modulo:o.id}:{proyecto:o.project};return`/entradas?${new URLSearchParams({...t,...r})}`}function vn(e,o){let r=T(e?`${e}?limit=${o}`:null),t=`${e}@${r.data?.commits[0]?.sha??""}`,[n,i]=b({key:"",commits:[],next:void 0}),s=n.key===t?n:{key:t,commits:[],next:r.data?.next_cursor},l=re(async()=>{if(!e||!s.next)return;let c=await I.get(`${e}?limit=${o}&cursor=${s.next}`);i({key:t,commits:[...s.commits,...c.commits],next:c.next_cursor})});return{data:r.data?{...r.data,commits:[...r.data.commits,...s.commits]}:r.data,loading:r.loading,error:r.error,reload:r.reload,hasMore:!!s.next,busy:l.busy,more:l.run}}var cy={util:"Útil",incorrecta:"Incorrecta",desactualizada:"Desactualizada"};function rf({reads:e,lastRead:o,reports:r=[]}){return e===void 0?null:a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="entrada-uso">
    <h2 id="entrada-uso" class="mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0">Uso</h2>
    <p>${e?`Leída ${Y(e,"vez","veces")}; la última, el ${ye(o)}.`:"Nadie la leyó todavía por MCP ni por el panel."}</p>
    ${r.length?a`<ul class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            ${r.map(t=>a`<li>
                <${W} tone=${t.resultado==="util"?"ok":t.atendido?"neutral":"warn"} dot=${!0}>${cy[t.resultado]}<//>
                ${" "}${t.por}, el ${ye(t.en)}${t.nota?`: ${t.nota}`:""}
                ${t.atendido?a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota"> (atendido por ${t.atendido.por})</span>`:null}
              </li>`)}
          </ul>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Sin reportes de quienes la usaron.</p>`}
  </section>`}var uy={registrada:"Registro",estado:"Estado",commits:"Commits",evidencia:"Evidencia",veredicto:"Veredicto",correccion:"Corrección",decision:"Decisión",integracion:"Integración"};function my(e,o){return a`<li key=${o} class="grid gap-0.5 pl-4 border-l-2 border-linea">
    <span class="text-nota text-suave">${ye(e.en)} · ${uy[e.tipo]??e.tipo}${e.quien?` · ${e.quien}`:""}</span>
    <span>${e.detalle}${e.commit?a` <code class="text-nota">${e.commit.slice(0,8)}</code>`:null}</span>
    ${e.nota?a`<span class="text-nota text-suave wrap-anywhere">${e.nota}</span>`:null}
  </li>`}function tf({id:e}){let o=T(`/entries/${encodeURIComponent(e)}/timeline`);return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0" aria-labelledby="entrada-trazabilidad">
    <h2 id="entrada-trazabilidad" class="m-0 leading-6 font-titulo text-[1.0625rem]">Trazabilidad</h2>
    ${o.error?a`<${R} ...${o.error} onRetry=${o.reload} />`:null}
    ${o.data?o.data.eventos.length?a`<ol class="grid gap-3 p-0 list-none">${o.data.eventos.map(my)}</ol>`:a`<p class="text-suave">Todavía no hay nada que contar.</p>`:o.loading?a`<${F} label="Leyendo su historia" />`:null}
  </section>`}var fy={comprobada:{tone:"ok",label:"Commits en la rama"},"no-encontrada":{tone:"danger",label:"Commits que no están en la rama"},"sin-acceso":{tone:"warn",label:"Sin acceso al repositorio"},"sin-comprobar":{tone:"neutral",label:"Sin comprobar todavía"}};function ps(e){if(!e)return null;let o=fy[e.estado]??{tone:"neutral",label:"Sin comprobar todavía"};return a`<${W} tone=${o.tone} dot=${!0}>${o.label}<//>`}function af({evidence:e,busy:o=!1,failure:r=null,onCheck:t}){return e?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="entrada-evidencia">
    <h2 id="entrada-evidencia" class="mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0">Evidencia</h2>
    <p>${ps(e)}${e.comprobada_en?` Comprobada el ${ye(e.comprobada_en)}.`:""}</p>
    ${e.faltan?.length?a`<p>No están en la rama: ${e.faltan.map(n=>a`<code>${n}</code> `)}</p>`:null}
    ${e.motivo?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.motivo}</p>`:null}
    ${e.estado==="no-encontrada"?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Así no se verifica: devuélvala a su autor para que corrija la rama o los commits.</p>`:null}
    ${r?a`<${R} ...${r} />`:null}
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} variant="secondary" busy=${o} onClick=${t}>Comprobar ahora<//></div>
  </section>`:null}var gy={integrada:{tone:"ok",label:"En la rama principal"},pendiente:{tone:"warn",label:"Todavía no está en la rama principal"},"sin-rama-principal":{tone:"warn",label:"La ficha no dice su rama principal"},"sin-acceso":{tone:"warn",label:"Sin acceso al repositorio"},"sin-comprobar":{tone:"neutral",label:"Sin comprobar todavía"}};function $y(e){if(!e)return null;let o=gy[e.estado]??{tone:"neutral",label:"Sin comprobar todavía"};return a`<${W} tone=${o.tone} dot=${!0}>${o.label}<//>`}function nf({integration:e,busy:o=!1,onCheck:r}){return e?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-rail:p-3.5" aria-labelledby="entrada-integracion">
    <h2 id="entrada-integracion" class="m-0 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance]">Integración</h2>
    <p>${$y(e)}${e.comprobada_en?` Comprobada el ${ye(e.comprobada_en)}.`:""}</p>
    ${e.faltan?.length?a`<p>Faltan en la rama principal: ${e.faltan.map(t=>a`<code>${t}</code> `)}</p>`:null}
    ${e.equivalentes?.length?a`<p class="text-suave">Llegaron como otro commit: ${e.equivalentes.map(t=>a`<code>${t.commit.slice(0,8)}</code> como <code>${t.en.slice(0,8)}</code> `)}</p>`:null}
    ${e.motivo?a`<p class="text-suave">${e.motivo}</p>`:null}
    <div class="group/actions flex flex-wrap items-center gap-2"><${_} variant="secondary" busy=${o} onClick=${r}>Comprobar ahora<//></div>
  </section>`:null}var cs=["fix","funcionalidad","decision","conocimiento","opcion-nueva","arquitectura"],by=["proyecto","modulo","opcion","documento"],vy=[...cs,...by],us=[7,14,30],kt=50,ms=[{value:"no-encontrada",label:"Commits fuera de su rama"}],fs=[{value:"",label:"La creación"},{value:"resolucion",label:"La resolución"}],hn={proyecto:"",modulo:"",autor:"",tipo:"",estado:"",espera:"",evidencia:"",espera_desde:"",orden:""},lf=[{value:"",label:"Por prioridad"},{value:"antiguedad",label:"Más antiguas primero"}];function gs(e){return e.motivo?.length?e.motivo.join(" · "):""}function df(e,o){let r=new URLSearchParams({clase:"conocimiento",limit:String(kt)});return o&&r.set("cursor",String(o)),e.proyecto&&r.set("project",e.proyecto),e.modulo&&r.set("modulo",e.modulo),e.autor&&r.set("autor",e.autor),e.tipo&&r.set("tipo",e.tipo),e.estado&&r.set("estado",e.estado),e.espera&&r.set("espera_min",e.espera),e.evidencia&&r.set("evidencia",e.evidencia),e.espera_desde&&r.set("espera_desde",e.espera_desde),e.orden&&r.set("orden",e.orden),`/verification/queue?${r}`}function pf(e){return e?`/verification/groups?${new URLSearchParams({project:e})}`:"/verification/groups"}function cf(e,o){return e.muestra.every(r=>o.includes(r.id))}function uf(e,o){return{grupo:e.grupo,vistas:e.muestra.map(r=>r.id).filter(r=>o.includes(r))}}function _n(e){return[e.proyecto,e.modulo].filter(Boolean).join(" / ")||"Sin proyecto"}var $s=[{value:"verificado",label:"Verificada: qué se comprobó"},{value:"devuelta",label:"Devuelta al autor: qué está mal o qué falta"},{value:"no-verificable",label:"No verificable: por qué no se puede comprobar"}],sf=20,mf=[{value:"si",label:"Sí"},{value:"no",label:"No"},{value:"no_aplica",label:"No aplica"}];function hy(e,o){if(e.some(r=>!o[r]))return"Responda cada punto de la lista de control.";if(e.some(r=>o[r]==="no"))return"Un punto tiene «No»: así no se verifica. Devuélvala diciendo qué falta."}function ff(e,o,r=[],t={}){if(!$s.some(n=>n.value===e))return"Elija el veredicto.";if(o.trim().length<sf)return`La nota dice qué se comprobó: ${sf} caracteres o más.`;if(e==="verificado")return hy(r,t)}function gf(e,o,r,t=[],n={}){let i=t.filter(s=>n[s]).map(s=>({punto:s,respuesta:n[s]}));return{expected_version:e.version,operaciones:[{op:"set_verdict",veredicto:o,nota:r.trim(),...i.length?{control:i}:{}}]}}function $f(e,o,r=!1){return ce(o,"revisor")&&vy.includes(String(e.tipo))&&(e.verificacion==="pendiente"||r)}var Et=50;function bf(e,o){let r=new URLSearchParams({limit:String(Et)});return o&&r.set("cursor",String(o)),e&&r.set("project",e),`/verification/review?${r}`}function vf(e){if(e.revisar_en)return e.revision_vencida?{due:!0,text:`Le toca revisarse de nuevo desde el ${se(e.revisar_en)}: si sigue vigente, verifíquela otra vez con lo que comprobó; si no, devuélvala o proponga retirarla.`}:{due:!1,text:`Se revisa de nuevo el ${se(e.revisar_en)}.`}}var _y=4;function hf(e,o){let r=o.at(-1)?.curacion.veredictos??0,t=o.slice(0,-1).slice(-_y),n=t.length?t.reduce((s,l)=>s+l.curacion.veredictos,0)/t.length:0,i=[`${Y(e,"entrada","entradas")} por verificar`,`${Y(r,"veredicto","veredictos")} esta semana`];if(e>0&&n>0){let s=Math.ceil(e/n);i.push(s===1?"a este ritmo, alrededor de 1 semana":`a este ritmo, unas ${s} semanas`)}else e>0&&i.push("sin veredictos en las últimas semanas, no hay un plazo que estimar");return i.join(" · ")}function _f({choice:e,note:o,checklist:r=[],answers:t={},onAnswer:n=()=>{},busy:i=!1,error:s,onChoice:l,onNote:c,onSubmit:p}){let d=ff(e,o,r,t),m=e==="verificado"&&r.length>0,g=m&&r.some(u=>t[u]==="no");return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="entrada-veredicto">
    <${D} level=${2} id="entrada-veredicto">Verificación<//>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Esta entrada espera el veredicto de un revisor. Diga qué comprobó: la nota queda en la entrada y en su historial.</p>
    <${x} id="veredicto-elegido" label="Veredicto">
      <${V} id="veredicto-elegido" value=${e} onChange=${l} options=${[{value:"",label:"Elija uno"},...$s]} />
    <//>
    ${m?a`<fieldset class="grid gap-2.5 border rounded-lg border-linea/70 p-3">
            <legend class="px-1 text-nota font-medium">Lista de control</legend>
            ${r.map((u,f)=>a`<${x} id=${`veredicto-control-${f}`} label=${u}>
                <${V}
                  id=${`veredicto-control-${f}`}
                  value=${t[u]??""}
                  onChange=${h=>n(u,h)}
                  options=${[{value:"",label:"Elija"},...mf]}
                />
              <//>`)}
            ${g?a`<p class="text-nota text-error">Un punto tiene «No»: así no se verifica.</p>
                    <div><${_} variant="secondary" onClick=${()=>l("devuelta")}>Devolverla al autor<//></div>`:null}
          </fieldset>`:null}
    <${x} id="veredicto-nota" label="Nota" hint="Qué comprobó, qué está mal o falta, o por qué no se puede comprobar: 20 caracteres o más." error=${s}>
      <${ie}
        id="veredicto-nota"
        value=${o}
        onInput=${c}
        rows=${3}
        maxLength=${2e3}
        invalid=${!!s}
        describedBy=${s?"veredicto-nota-hint veredicto-nota-error":"veredicto-nota-hint"}
      />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} busy=${i} disabled=${d!==void 0} onClick=${p}>Dar el veredicto<//>
    </div>
  </section>`}function yf({editable:e,editsSections:o,proposes:r,proposesFields:t,retires:n,admin:i}){let s=e?o?"secciones":"campos":void 0,l=[];r&&l.push("proponer"),t&&l.push("proponer-campos"),e&&s!=="campos"&&l.push("campos");let c=["validar"];return i&&c.push("auditoria"),n&&c.push("retirar"),s?{main:s,beside:l,more:c}:{beside:l,more:c}}var yy=30,bs=[{key:"contenido",label:"Contenido"},{key:"ficha",label:"Ficha"},{key:"enlaces",label:"Enlaces"},{key:"historial",label:"Historial"}],xy=[...bs.slice(0,3),{key:"opciones",label:"Opciones"},...bs.slice(3)],wy={campos:"fields",secciones:"sections"};function xf(e,o){return e instanceof me?e.code==="VERSION_CONFLICT"?{...o,error:{...o.error,detail:"Alguien la modificó mientras usted la editaba. Lo que escribió sigue aquí: arriba se ve qué cambió y qué puede hacer."}}:e.code==="SENSITIVE_CHANGE"?{...o,error:{...o.error,detail:"Necesita una propuesta que apruebe otro revisor o administrador."}}:o:o}function ky(e){return e.flatMap(({key:o,value:r})=>{let t=o.split("#")[1]??o;return r&&typeof r=="object"&&!Array.isArray(r)?Object.entries(r).map(([n,i])=>`${t} · ${n}: ${Array.isArray(i)?i.join(", "):String(i)}`):[`${t}: ${String(r)}`]}).join(`
`)}function Ey(e,o){let{tipo:r,usuario:t,codigo:n}=e.frontmatter;if(r==="propuesta")return{to:`/propuestas/${e.id}`,label:"Revisar la propuesta"};if(r==="documento")return{to:`/documentos/${e.id}`,label:"Abrir el documento"};if(r==="proyecto"&&typeof n=="string")return{to:`/proyectos/${n}`,label:"Abrir el proyecto"};if(o&&r==="usuario"&&typeof t=="string")return{to:`/usuarios/${t}`,label:"Abrir el usuario"}}function wf(e){return{id:e.id,version:e.version,title:String(e.frontmatter.titulo??""),module:$o(e.frontmatter.modulo),body:e.body,frontmatter:e.frontmatter}}function Sy(e){return e?e.due?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">${e.text}</p>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.text}</p>`:null}function kf({params:e}){let o=e.id??"",r=Ue.test(o),t=`/entries/${o}`,n=xe(),i=ce(n?.user.role??"","admin"),s=T(r?t:null),[l,c]=Re(`entrada:${o}:modo`,wy[e.editar??""]??"view"),[p,d]=b("contenido"),[m,g]=b(!1),u=vn(r&&p==="historial"?`${t}/history`:null,yy),[f,h]=b(null),[$,w]=b(null),[v,k]=b(null),[C,y]=b(!1),[E,B]=b(""),[M,O]=b(""),L=re(async()=>{let oe=E.trim();if(oe.length<10||oe.length>1e3){O("Escriba la pregunta, de 10 a 1000 caracteres.");return}let ue=await I.post(`/entries/${o}/pregunta`,{texto:oe});U({kind:"ok",title:"Pregunta enviada",detail:`${ue.para} la ve en sus avisos.`}),y(!1),B("")}),[Q,S]=b(""),[A,P]=b(""),[X,pe]=b(null),[z,ae]=b(null),[ee,le]=b(!1),[N,ne]=b(0),[Ee,Le]=b(jr("",{})),[Se,ze]=Re(`entrada:${o}:campos-propuesta`,!1),Ge=xt(),Eo=xt(),oo=ke(),j=s.data,ve=T(r?`/proposals?${new URLSearchParams({estado:"pendiente",entrada:o,limit:"5"})}`:null),te=j?wd(j.frontmatter):void 0,he=typeof j?.frontmatter.tipo=="string"?j.frontmatter.tipo:"",ro=T(l==="propose"&&te&&Ye.test(te)?`/projects/${te}/modules`:null),Ke=j?.frontmatter.commits,Ro=p==="ficha"&&Array.isArray(Ke)&&Ke.length>0&&!xi(j?.frontmatter??{},void 0)||l==="fields"&&he==="modulo",To=T(Ro&&te&&Ye.test(te)?`/projects/${te}`:null),xr=j?xi(j.frontmatter,To.data?.ficha.frontmatter.repositorios):void 0,wr=To.data?.ficha.frontmatter.repositorios,H=T(l==="fields"&&he==="proyecto"?"/config":null),fe=T(r&&p==="opciones"&&he==="modulo"&&te&&Ye.test(te)?`/projects/${te}/modules/${o}/options`:null),je=()=>{s.reload(),u.reload(),h(null),w(null)},so=oe=>{c(oe),oo(ao)},uo=()=>so("view"),jo=()=>{Lo.clear(),ae(null),s.reload(),uo()},Lo=we(async oe=>{if(j){if(pe(oe),ae(null),oe.operaciones.length){let ue=await Us(j,oe);U(ue.sin_cambios?{kind:"ok",title:"No había cambios que guardar"}:{kind:"ok",title:"Cambios guardados",detail:`Commit ${$e(ue.commit)}`}),je()}else U({kind:"ok",title:"No había cambios que guardar"});uo()}},xf),Us=async(oe,ue)=>{try{return await I.patch(t,{expected_version:oe.version,operaciones:ue.operaciones,...ue.motivo?{motivo:ue.motivo}:{}})}catch(mo){if(mo instanceof me&&mo.code==="VERSION_CONFLICT"&&j){let Xr=await I.get(t);ae({...ef(j,Xr,ue.operaciones),fresh:Xr,change:ue})}throw mo}},Vs=re(async()=>{if(!z)return;let oe=await Us(z.fresh,z.change);U({kind:"ok",title:"Cambios guardados sobre la versión nueva",detail:`Commit ${$e(oe.commit??"")}`}),ae(null),Lo.clear(),je(),uo()}),Qr=oe=>{Lo.clear(),kr.clear(),ze(!1),Le(oe),so("propose")},Pt=e.retirar_a_favor_de??"",[Hs,mb]=b(!1);G(()=>{!j||Hs||!Ue.test(Pt)||Pt===j.id||(mb(!0),Qr(Cm(j.frontmatter,Pt)))},[j,Pt,Hs]);let Gs=e.veredicto==="1";G(()=>{if(!j||!Gs)return;let oe=document.getElementById("veredicto-elegido");oe?.scrollIntoView({block:"center"}),oe?.focus()},[j,Gs]);let Ks=()=>{kr.clear(),s.reload(),uo()},Qs=oe=>{ze(oe),so("fields")},fb=oe=>{if(j){if(!oe.operaciones.length){U({kind:"ok",title:"No había cambios que proponer"});return}Qr(os("cambiar_campos",oe,j.body,j.frontmatter))}},kr=we(async oe=>{if(!j)return;let ue=go(),mo=await I.post("/proposals",Rm(oe,wf(j)));U({kind:"ok",title:`Propuesta ${mo.id} creada`,detail:mo.aviso??"La aprueba o la rechaza otro revisor o administrador."}),yo(null),Fo(ue,`/propuestas/${mo.id}`)},xf),[qn,Ws]=b(""),[Ys,Xs]=b(""),[Bn,Js]=b({}),[gb,On]=b(void 0),[Nn,$b]=b(null),Zs=re(async()=>{if(!j)return;On(void 0);try{await I.patch(t,gf(j,qn,Ys,j.lista_control??[],Bn)),U({kind:"ok",title:{verificado:"Entrada verificada",devuelta:"Entrada devuelta a su autor","no-verificable":"Entrada marcada como no verificable"}[qn]??"Veredicto guardado",detail:j.id})}catch(ue){throw ue instanceof me&&ue.code==="VERSION_CONFLICT"&&s.reload(),ue instanceof me&&(ue.code==="OWN_ENTRY"||ue.code==="EVIDENCE_NOT_FOUND")&&On(ue.message),ue instanceof me&&ue.code==="INVALID_ARGUMENT"&&On(ue.message),ue}Ws(""),Xs(""),Js({}),je();let oe=await I.get("/verification/queue?clase=conocimiento&limit=5").catch(()=>{});$b(oe?.results?.find(ue=>ue.id!==j.id&&ue.autor!==n?.user.user)??null)}),el=re(async()=>{await I.post(`${t}/evidence/check`),s.reload()}),ol=re(async()=>{await I.post(`${t}/integration/check`),s.reload()}),rl=re(async()=>{w(await I.post(`${t}/validate`)),oo("entrada-validacion")}),tl=re(async oe=>{let ue=u.data?.commits??[],mo=ue[oe],Xr=ue[oe+1];if(!mo||!Xr)return;let Sb=await I.get(`${t}/history?limit=1&from=${Xr.sha}&to=${mo.sha}`);h({sha:mo.sha,title:`Cambios del commit ${$e(mo.sha)} (${Z(mo.date)}, ${mo.author})`,diff:Sb.diff??{diff:"",truncated:!1}}),oo("entrada-diff")}),al=re(async oe=>{if(!j)return;let ue=await I.post(`${t}/restore`,{commit:oe.sha,expected_version:j.version,motivo:Q.trim()});U({kind:"ok",title:"Versión restaurada",detail:`Quedó como en ${$e(oe.sha)}; commit ${$e(ue.commit)}.`}),je()}),bb=oe=>{S(""),P(""),k(oe)},vb=async()=>{if(!v)return;let oe=Q.trim();if(oe.length<5||oe.length>vo){P(`Explique el motivo en 5 a ${vo} caracteres: queda en el historial.`),oo("restaurar-motivo");return}await al.run(v),k(null)};if(!r)return a`<${J} title="Entrada">
      <${Ie} title="No existe esa entrada."><${K} to="/entradas">Volver a Entradas<//><//>
    <//>`;let Wr=j?String(j.frontmatter.titulo??o):o,Dt=!!(j&&ki(he)),nl=wi(he),Po=j&&!Dt?"view":l,Mn=j&&!j.truncated?Cd(j.body):[],jn=j?Ey(j,i):void 0,Er=j&&Dt?km(j.frontmatter,n?.user.role??"",j.truncated,j.contiene??0):[],il=j?wf(j):void 0,Fn=Lo.failure&&X?Sm(Lo.failure.suggestion,X.operaciones):void 0,sl=Fn&&Er.includes(Fn)?Fn:void 0,ll=Lo.failure?{...Lo.failure.error,...sl&&j&&X?{action:{label:"Proponer este cambio",onClick:()=>Qr(os(sl,X,j.body,j.frontmatter))}}:{}}:null,hb=!!(j&&Er.includes("cambiar_campos")&&Em(j.frontmatter)),_b=(ve.data?.propuestas??[]).map(oe=>oe.id),Yr=s.loading&&!j?a`<${F} label="Cargando la entrada" />`:null,zn=j?Zd(`entrada:${o}@`,`entrada:${o}@${j.version}`):[],yb=zn.length?a`<section class="group/banner-warn p-4 px-3.5 py-2.5 border border-linea/70 rounded-lg bg-aviso-tenue shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="note">
        <p>Hay cambios sin guardar escritos sobre una versión anterior de esta entrada: la entrada cambió desde entonces. Compárelos con la actual y vuelva a hacerlos si hace falta.</p>
        ${ee?a`<pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${ky(zn)}</pre>`:null}
        <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${_} variant="secondary" onClick=${()=>le(!ee)}>${ee?"Ocultar lo que había escrito":"Ver lo que había escrito"}<//>
          <${_}
            variant="secondary"
            onClick=${()=>{ep(zn.map(oe=>oe.key)),le(!1),ne(N+1)}}
          >
            Descartarlos
          <//>
        </div>
      </section>`:null,dl=z&&(Po==="fields"||Po==="sections")?a`<${Gm} conflict=${z} busy=${Vs.busy} onApply=${()=>Vs.run()} onDiscard=${jo} />`:null,Un=j?`entrada:${o}@${j.version}`:"";if(j&&Po==="fields")Yr=a`${dl}${Se?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Los cambios no se guardan aquí: al continuar, forman una propuesta que aprueba otro revisor o administrador.</p>`:null}
      <${fu}
        fields=${na(he,j.frontmatter,{repositorios:Array.isArray(wr)?wr.map(String):[],areas:H.data?.areas??[]})}
        draftKey=${`${Un}#campos${Se?"-propuesta":""}`}
        entryId=${j.id}
        search=${Eo}
        busy=${Lo.busy}
        error=${Se?null:ll}
        onSubmit=${Se?fb:Lo.submit}
        onCancel=${jo}
      />`;else if(j&&Po==="sections")Yr=Mn.length?a`${dl}<${Xm}
          sections=${Mn}
          draftKey=${`${Un}#secciones`}
          busy=${Lo.busy}
          error=${ll}
          onSubmit=${Lo.submit}
          onCancel=${jo}
        />`:a`<${Ie} title="Esta nota no tiene secciones que se puedan editar aquí."><${_} variant="secondary" onClick=${jo}>Volver<//><//>`;else if(j&&il&&Po==="propose")Yr=Er.length?a`<${Ym}
          kinds=${Er}
          initial=${Ee}
          target=${il}
          state=${j.frontmatter.estado}
          incoming=${j.links.in}
          modules=${ro.data??void 0}
          replacement=${{...Ge,onSearch:()=>Ge.onSearch()}}
          draftKey=${`${Un}#propuesta`}
          busy=${kr.busy}
          error=${kr.failure?.error??null}
          serverFields=${kr.failure?.fields}
          onSubmit=${kr.submit}
          onCancel=${Ks}
        />`:a`<${Ie} title="Sobre esta nota no se proponen cambios desde aquí."><${_} variant="secondary" onClick=${Ks}>Volver<//><//>`;else if(j){let oe=a`<${mn}
      body=${j.body}
      title=${Wr}
      truncated=${j.truncated}
      raw=${m}
      onRaw=${g}
      known=${[...j.links.out,j.id]}
      viewLink=${ue=>of(ue,{id:j.id,type:he,project:te})}
    />`;p==="ficha"&&(oe=a`<${Ka} frontmatter=${j.frontmatter} path=${j.ruta} repository=${xr} />`),p==="enlaces"&&(oe=a`<${fn} outgoing=${j.links.out} incoming=${j.links.in} />`),p==="opciones"&&(oe=a`${fe.error?a`<${R} ...${fe.error} onRetry=${fe.reload} />`:null}
        ${fe.data?a`<${Km} options=${fe.data.results} />`:fe.loading?a`<${F} label="Cargando las opciones" />`:null}`),p==="historial"&&(oe=a`${u.error?a`<${R} ...${u.error} onRetry=${u.reload} />`:null}
        ${u.data?a`<${gn} commits=${u.data.commits} shown=${f?.sha} onShowDiff=${tl.run} onRestore=${i?bb:void 0} />
                ${u.hasMore?a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} variant="secondary" busy=${u.busy} onClick=${()=>u.more()}>Ver más<//></div>`:null}`:u.loading?a`<${F} label="Cargando el historial" />`:null}
        ${tl.busy?a`<${F} label="Cargando los cambios" />`:null}
        ${f?a`<div id="entrada-diff" tabindex="-1"><${Fr} title=${f.title} diff=${f.diff.diff} truncated=${f.diff.truncated} /></div>`:null}`),Yr=a`${j.aviso?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
              ${j.aviso}${j.reemplazada_por?a` <${K} to=${`/entradas/${j.reemplazada_por}`}>Abrir ${j.reemplazada_por}<//>`:null}
            </p>`:null}
      ${Sy(vf(j))}
      <${Qm} ids=${_b} />
      ${$?a`<${Jm} result=${$} />`:null}
      <div class="grid items-start gap-5 @min-[45rem]:[grid-template-columns:minmax(0,_1fr)_15.5rem] @min-[58rem]:[grid-template-columns:minmax(0,_1fr)_18.5rem]">
        <div class="group/detail-main grid gap-3.5 min-w-0 [&_[role=tabpanel]]:p-4 [&_[role=tabpanel]]:border [&_[role=tabpanel]]:rounded-xl [&_[role=tabpanel]]:border-linea/70 [&_[role=tabpanel]]:bg-superficie [&_[role=tabpanel]]:shadow-suave">
          <${fo} id="entrada" label="Partes de la entrada" tabs=${he==="modulo"?xy:bs} current=${p} onChange=${d}>${oe}<//>
        </div>
        <aside class="group/detail-rail grid gap-3.5 min-w-0" aria-label="Verificación y uso">
          ${Nn?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
                  <${D} level=${3}>Siguiente por verificar<//>
                  <p>${Nn.titulo}</p>
                  <div><${K} to=${`/entradas/${Nn.id}`} variant="primary">Abrir la siguiente<//></div>
                </section>`:null}
          ${$f(j.frontmatter,n?.user.role??"",j.revision_vencida===!0)?a`<${_f}
                choice=${qn}
                note=${Ys}
                checklist=${j.lista_control??[]}
                answers=${Bn}
                onAnswer=${(ue,mo)=>Js({...Bn,[ue]:mo})}
                busy=${Zs.busy}
                error=${gb}
                onChoice=${Ws}
                onNote=${Xs}
                onSubmit=${Zs.run}
              />`:null}
          ${ce(n?.user.role??"","revisor")?a`<${af} evidence=${j.evidencia} busy=${el.busy} onCheck=${el.run} />
                  <${nf} integration=${j.integracion} busy=${ol.busy} onCheck=${ol.run} />
                  <${tf} id=${j.id} />`:null}
          <${rf} reads=${j.lecturas} lastRead=${j.ultima_lectura} reports=${j.reportes} />
        </aside>
      </div>`}let It=yf({editable:Dt,editsSections:Dt&&Mn.length>0,proposes:Er.length>0,proposesFields:hb,retires:Er.includes("retirar"),admin:i}),pl=(oe,ue)=>j?oe==="secciones"?a`<${_} key=${oe} variant=${ue} onClick=${()=>so("sections")}>Editar secciones<//>`:oe==="campos"?a`<${_} key=${oe} variant=${ue} onClick=${()=>Qs(!1)}>Editar campos<//>`:oe==="proponer"?a`<${_} key=${oe} variant=${ue} onClick=${()=>Qr(jr("",j.frontmatter))}>Proponer un cambio<//>`:oe==="proponer-campos"?a`<${_} key=${oe} variant=${ue} onClick=${()=>Qs(!0)}>Proponer un cambio de campos<//>`:null:null,cl=j?{validar:{key:"validar",label:rl.busy?"Validando…":"Validar",onSelect:rl.run},auditoria:{key:"auditoria",label:"Ver en la auditoría",to:_a({entrada:j.id})},retirar:{key:"retirar",label:"Retirar esta entrada",danger:!0,onSelect:()=>Qr(jr("retirar",j.frontmatter))},preguntar:{key:"preguntar",label:"Preguntar al autor",onSelect:()=>y(!0)}}:{},Vn=typeof j?.frontmatter.creado_por=="string"?/^\[\[USR-([^\]|#]+)/.exec(j.frontmatter.creado_por)?.[1]??"":"",xb=!!(Vn&&Vn!==n?.user.user),wb=j&&Po==="view"?a`<${ra} id="entrada-mas" items=${[...It.more,...xb?["preguntar"]:[]].flatMap(oe=>cl[oe]?[cl[oe]]:[])} />
          ${jn?a`<${K} to=${jn.to} variant="secondary">${jn.label}<//>`:null}
          ${It.beside.map(oe=>pl(oe,"secondary"))}
          ${It.main?pl(It.main,"primary"):null}`:null,Hn=j?j.frontmatter.estado_cambio??j.frontmatter.estado_decision??j.frontmatter.estado_proyecto:void 0,Gn=j?.frontmatter.estado,kb=j&&Po==="view"?a`<${W}>${Fe(he)}<//>
          ${Hn?a`<${ko} value=${Hn} />`:null}
          ${!Hn||Gn&&Gn!=="vigente"?a`<${ko} value=${Gn} />`:null}
          ${j.frontmatter.verificacion?a`<${_o} value=${j.frontmatter.verificacion} />`:null}`:null,Eb=j&&Po==="view"?a`<code class="text-nota text-suave">${j.id}</code>
          <${Pm} steps=${iu(j.frontmatter)} />
          ${nl?a`<span>No se edita aquí: ${nl}.</span>`:null}`:null,qt=`Editar ${Wr}`;return Po==="view"?qt=Wr:Po==="propose"?qt=`Proponer un cambio en ${Wr}`:Po==="fields"&&Se&&(qt=`Proponer un cambio de campos en ${Wr}`),a`<${J} title=${qt} badges=${kb} meta=${Eb} mark=${a`<${Ao} type=${he} size="lg" />`} actions=${wb}>
    ${s.error?a`<${R} ...${s.error} onRetry=${s.reload} />`:null}
    ${yb}
    ${Yr}
    <${ge}
      id="restaurar"
      open=${v!==null}
      title="¿Volver a esta versión?"
      description=${v?`La nota queda como la dejó el commit ${$e(v.sha)} (${Z(v.date)}). Es un cambio nuevo: el historial conserva todo.`:""}
      confirmLabel="Restaurar"
      busy=${al.busy}
      onConfirm=${vb}
      onCancel=${()=>k(null)}
    >
      <${x} id="restaurar-motivo" label="Motivo" error=${A}>
        <${ie}
          id="restaurar-motivo"
          value=${Q}
          onInput=${oe=>{S(oe),P("")}}
          rows=${3}
          maxLength=${vo}
          invalid=${!!A}
          describedBy=${A?"restaurar-motivo-error":void 0}
          required
        />
      <//>
    <//>
    <${ge}
      id="preguntar"
      open=${C}
      title="Preguntar al autor"
      description=${`La pregunta le llega a ${Vn} en sus avisos, en el panel y en Claude Code.`}
      confirmLabel="Enviar la pregunta"
      busy=${L.busy}
      onConfirm=${()=>L.run()}
      onCancel=${()=>y(!1)}
    >
      <${x} id="preguntar-texto" label="Pregunta" error=${M}>
        <${ie}
          id="preguntar-texto"
          value=${E}
          onInput=${oe=>{B(oe),O("")}}
          rows=${4}
          maxLength=${1e3}
          invalid=${!!M}
          describedBy=${M?"preguntar-texto-error":void 0}
          required
        />
      <//>
    <//>
  <//>`}var Cy={construido:{label:"Construido",tone:"ok"},sin_cambios:{label:"Sin cambios",tone:"neutral"},error:{label:"Error",tone:"danger"}},Ay={sondeo:"Sondeo",panel:"Panel",webhook:"Webhook"};function Ef({jobs:e}){return a`<${de}
    caption="Últimos trabajos del constructor"
    columns=${[{key:"inicio",label:"Inicio",nowrap:!0,render:r=>Z(r.inicio)},{key:"repositorio",label:"Repositorio",render:r=>a`<span class="block font-medium group-[&]/row-link:font-semibold group-[&]/row-link:text-tinta group-[:hover]/row-link:text-accion group-[:hover]/row-link:underline">${r.proyecto} · ${r.repo}</span>
          <span class="block text-nota text-tenue">${r.rama}${r.commit?a` · <code>${$e(r.commit)}</code>`:null}</span>`},{key:"origen",label:"Origen",nowrap:!0,render:r=>Ay[r.origen]??r.origen},{key:"resultado",label:"Resultado",render:r=>{let t=Cy[r.resultado]??{label:r.resultado,tone:"neutral"};return a`<${W} tone=${t.tone} dot>${t.label}<//>${r.de_cero?a`<span class="block text-nota text-tenue">de cero</span>`:null}
          ${r.error?a`<span class="block text-nota text-tenue">${r.error}</span>`:null}`}},{key:"duracion",label:"Duración",nowrap:!0,render:r=>`${(r.duracion_ms/1e3).toLocaleString("es",{maximumFractionDigits:1})} s`}]}
    rows=${e}
    rowKey=${r=>`${r.proyecto}/${r.repo}@${r.rama}:${r.inicio}`}
    empty="El constructor todavía no informó trabajos."
  />`}function Sf({process:e,now:o,busy:r,onAction:t}){let n=gc(e.estado),i=e.estado==="encendido",s=e.desde?a` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${wo(e.desde,o)} (${Z(e.desde)})</span>`:null,l=[{label:"Proceso",value:a`<${W} tone=${n.tone} dot>${n.label}<//>${i&&e.pid?a` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">proceso ${e.pid}</span>`:null}${s}`}];return e.estado==="reiniciando"&&e.proximo_intento&&l.push({label:"Próximo intento",value:a`${Z(e.proximo_intento)} <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">(intento ${e.intento??1} seguido)</span>`}),e.mensaje&&l.push({label:"Motivo",value:e.mensaje}),l.push({label:"Carpeta de espejos",value:a`<code>${e.espejos}</code>`},{label:"graphify",value:a`<code>${e.graphify.programa}</code>${e.graphify.version?a` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">versión ${e.graphify.version}</span>`:null}`}),a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <${_e} items=${l} />
    ${t?a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
            ${i||e.estado==="reiniciando"?a`<${_} variant="secondary" busy=${r==="reiniciar"} disabled=${r!==void 0} onClick=${()=>t("reiniciar")}>Reiniciar<//>
                    <${_} variant="danger" busy=${r==="detener"} disabled=${r!==void 0} onClick=${()=>t("detener")}>Detener<//>`:a`<${_} busy=${r==="encender"} disabled=${r!==void 0} onClick=${()=>t("encender")}>Encender<//>`}
          </div>`:null}
    <${D} level=${3}>Registro<//>
    ${e.registro.length?a`<pre class="max-h-80 m-0 p-3.5 wrap-anywhere overflow-y-auto border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap" tabindex="0" aria-label="Últimas líneas del constructor">${e.registro.join(`
`)}</pre>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Sin líneas todavía: aparecen cuando el constructor arranca.</p>`}
  </div>`}var Cf=[{field:"intervaloMinutos",label:"Revisar cada (minutos)",hint:"Cada cuánto pregunta a GitLab por cada repositorio; un proyecto puede tener los suyos.",type:"number",min:"1",max:"1440"},{field:"paralelo",label:"Trabajos a la vez",hint:"Cuántos repositorios mira o construye al mismo tiempo.",type:"number",min:"1",max:"16"},{field:"pesados",label:"Pesados a la vez",hint:"Cuántos de esos pueden ser construcciones pesadas; el resto queda para las livianas.",type:"number",min:"1",max:"16"},{field:"umbralPesadoMinutos",label:"Pesada desde (minutos)",hint:"Una construcción es pesada si la última de su repositorio tardó más, o si nunca se hizo.",type:"number",min:"1",max:"600"},{field:"ventana_desde",label:"Ventana: desde",hint:"Las reconstrucciones de cero programadas de los pesados esperan esta franja.",type:"time"},{field:"ventana_hasta",label:"Ventana: hasta",hint:"Puede pasar la medianoche; la misma hora dos veces es cualquier hora.",type:"time"},{field:"reconstruirCadaDias",label:"De cero cada (días)",hint:"Aunque no cambie nada, cada cuántos días se construye de cero.",type:"number",min:"1",max:"365"},{field:"horaReconstruccion",label:"Desde la hora",hint:"A partir de qué hora de ese día (0 a 23).",type:"number",min:"0",max:"23"}];function Af({initial:e,busy:o,error:r,onSubmit:t}){let[n,i]=b(e),[s,l]=b({}),c=ke();return a`<form class="grid gap-4 max-w-none p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${d=>{if(d.preventDefault(),o)return;let m=Lc(n);l(m);let g=Cf.find(({field:u})=>m[u]);g?c(`constructor-${g.field}`):t(n)}} noValidate>
    ${r?a`<${R} ...${r} />`:null}
    <div class="group/grid grid items-start gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(19rem,_100%),_1fr))]">
      ${Cf.map(({field:d,label:m,hint:g,type:u,min:f,max:h})=>{let $=`constructor-${d}`;return a`<${x} key=${d} id=${$} label=${m} hint=${g} error=${s[d]}>
          <${q}
            id=${$}
            type=${u}
            min=${f}
            max=${h}
            value=${n[d]}
            onInput=${w=>{i(v=>({...v,[d]:w})),l(v=>({...v,[d]:void 0}))}}
            invalid=${!!s[d]}
            describedBy=${`${$}-hint${s[d]?` ${$}-error`:""}`}
          />
        <//>`})}
    </div>
    <div class="group/actions flex flex-wrap items-center gap-2 justify-end group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${o}>Guardar<//>
    </div>
  </form>`}function Rf({builder:e,now:o}){let r=hc(e.gitlab,o),t=e.latido?a`${wo(e.latido,o)} <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">(${Z(e.latido)})</span>`:a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">nunca informó</span>`,{constructor:n}=e,i=(e.en_curso??[]).filter(l=>l.fase==="construir"),s=e.en_espera??[];return a`<${_e}
    items=${[{label:"Último informe",value:e.sin_latido?a`<${W} tone="danger" dot>Sin latido<//> ${t}`:e.esperado?a`<${W} tone="ok" dot>Vivo<//> ${t}`:t},{label:"Construyendo",value:i.length?a`<ul class="grid gap-1 p-0 list-none">
              ${i.map(l=>a`<li key=${`${l.proyecto}/${l.repo}`}><strong>${l.proyecto}/${l.repo}</strong>: ${La(l,o)}</li>`)}
            </ul>`:a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">nada en este momento</span>`},{label:"En espera",value:s.length?a`<ul class="grid gap-1 p-0 list-none">
              ${s.map(l=>a`<li key=${`${l.proyecto}/${l.repo}`}>${l.proyecto}/${l.repo} <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">(${bc(l.motivo)})</span></li>`)}
            </ul>`:a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">nada</span>`},{label:"Pedidos del panel",value:String(e.cola.length)},{label:"GitLab",value:a`<${W} tone=${r.tone} dot>${r.label}<//> <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${r.detail}</span>`},{label:"graphify",value:e.graphify??"—"},{label:"Espejos",value:ji(e.espejos_bytes)},{label:"Disco libre",value:ji(e.disco_libre_bytes)},{label:"Cómo trabaja",value:vc(n)},{label:"Webhook de GitLab",value:a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Sin activar: espera que TI permita a GitLab llamar al servidor (SC-2026-005).</span>`}]}
  />`}function Ry({id:e,values:o,errors:r,replacing:t,suggestions:n,onChange:i}){let s=l=>`${e}-${l}-hint${r[l]?` ${e}-${l}-error`:""}`;return a`
    ${t?null:a`<${x}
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
    <${x} id=${`${e}-token`} label="Token" hint="Con read_repository. No se vuelve a mostrar." error=${r.token}>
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
    <${x} id=${`${e}-usuario`} label="Usuario" hint="El de un deploy token (gitlab+deploy-token-…), o oauth2 con un token de acceso." error=${r.usuario}>
      <${q}
        id=${`${e}-usuario`}
        value=${o.usuario}
        onInput=${l=>i({usuario:l})}
        invalid=${!!r.usuario}
        describedBy=${s("usuario")}
      />
    <//>
    <${x} id=${`${e}-vence_en`} label="Vence" hint="Opcional: avisa 14 días antes." error=${r.vence_en}>
      <${q}
        id=${`${e}-vence_en`}
        type="date"
        value=${o.vence_en}
        onInput=${l=>i({vence_en:l})}
        invalid=${!!r.vence_en}
        describedBy=${s("vence_en")}
      />
    <//>
    <${x} id=${`${e}-nota`} label="Nota" hint="Opcional: quién lo creó en GitLab, para qué." error=${r.nota}>
      <${q}
        id=${`${e}-nota`}
        value=${o.nota}
        onInput=${l=>i({nota:l})}
        invalid=${!!r.nota}
        describedBy=${s("nota")}
      />
    <//>`}function Tf({id:e,initial:o,replacing:r,suggestions:t,busy:n,submitLabel:i,onSubmit:s,onCancel:l}){let[c,p]=b(o),[d,m]=b({});return a`<form class="grid gap-4 max-w-3xl @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${async u=>{if(u.preventDefault(),n)return;let f=kc(c,{replacing:r});m(f),!Object.keys(f).length&&await s(c)&&p(r?{...c,token:""}:{...Pa})}} noValidate>
    <${Ry}
      id=${e}
      values=${c}
      errors=${d}
      replacing=${r}
      suggestions=${t}
      onChange=${u=>{p(f=>({...f,...u})),m({})}}
    />
    <div class="group/actions flex flex-wrap items-center gap-2 justify-end group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      ${l?a`<${_} variant="secondary" onClick=${l}>Cancelar<//>`:null}
      <${_} type="submit" busy=${n}>${i}<//>
    </div>
  </form>`}function Ty(e){if(!e.vence_en)return a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">—</span>`;let o=e.dias_para_vencer??0;return o<0?a`<${W} tone="danger" dot>Vencida<//> <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.vence_en}</span>`:o<=14?a`<${W} tone="warn" dot>En ${o} días<//> <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.vence_en}</span>`:e.vence_en}function Lf({view:e,busy:o,onAdd:r,onReplace:t,onRemove:n}){let[i,s]=b(null),l=e.credenciales.find(p=>p.id===i),c=[{key:"alcance",label:"Alcance",render:p=>a`<code>${p.alcance}</code>`},{key:"usuario",label:"Usuario",render:p=>p.usuario},{key:"repos",label:"Repositorios",render:p=>p.repos.length?a`<span title=${p.repos.map(No).join(`
`)}>${p.repos.length}</span>`:a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">ninguno</span>`},{key:"gitlab",label:"GitLab",render:p=>{let d=wc(p.gitlab?.estado);return a`<${W} tone=${d.tone} dot>${d.label}<//>${p.gitlab?a` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${Z(p.gitlab.en)}</span>`:null}`}},{key:"vence",label:"Vence",render:Ty},{key:"cargada",label:"Cargada",render:p=>a`${p.cargada_por} <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${Z(p.cargada_en)}</span>`},{key:"acciones",label:"Acciones",nowrap:!0,render:p=>a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${_} size="sm" variant="secondary" onClick=${()=>s(p.id)}>Reemplazar token<//>
          <${_} size="sm" variant="danger" busy=${o===p.id} onClick=${()=>n(p)}>Quitar<//>
        </div>`}];return a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      ${e.modo==="cuenta"?"Sin credenciales cargadas, el constructor entra a GitLab con la cuenta de Windows del servidor (su git y su administrador de credenciales). Con una o más, cada repositorio usa la de su grupo y uno sin credencial no se trae.":"Cada repositorio usa la credencial de su grupo (el alcance más largo que lo contiene); uno sin credencial no se trae. Los tokens no se vuelven a mostrar."}
    </p>
    <${de}
      caption="Credenciales de GitLab"
      columns=${c}
      rows=${e.credenciales}
      rowKey=${p=>p.id}
      empty="Sin credenciales cargadas"
    />
    ${e.modo==="panel"&&e.sin_credencial.length?a`<div class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="note">
            <${W} tone="danger" dot>${e.sin_credencial.length} sin credencial<//>
            <p>Estos repositorios no se traen de GitLab hasta que una credencial los cubra: ${e.sin_credencial.map(No).join(", ")}.</p>
          </div>`:null}
    ${l?a`<${D} level=${3}>Reemplazar el token de ${l.alcance}<//>
            <${Tf}
              key=${l.id}
              id=${`credencial-${l.id}`}
              initial=${{...Pa,alcance:l.alcance,usuario:l.usuario,nota:l.nota??"",vence_en:l.vence_en??""}}
              replacing=${!0}
              suggestions=${[]}
              busy=${o===l.id}
              submitLabel="Reemplazar"
              onSubmit=${async p=>{let d=await t(l,p);return d&&s(null),d}}
              onCancel=${()=>s(null)}
            />`:a`<${D} level=${3}>Cargar una credencial<//>
            <${Tf}
              id="credencial-nueva"
              initial=${Pa}
              replacing=${!1}
              suggestions=${e.sugeridos}
              busy=${o==="nueva"}
              submitLabel="Cargar"
              onSubmit=${r}
            />`}
  </div>`}var St=e=>`${e.proyecto}/${e.repo}@${e.rama}`;function Ly(e,o){if(e.en_curso?.fase==="construir")return La(e.en_curso,o,e.ultima_construccion_ms);if(e.pedido)return`${e.pedido.modo==="actualizar"?"actualización pedida":"reconstrucción pedida"} por ${e.pedido.pedido_por} ${wo(e.pedido.pedido_en,o)}`;if(e.estado==="en_cola")return"espera un lugar para construcciones pesadas";if(e.estado==="fallido"&&e.ultimo_trabajo?.error)return e.ultimo_trabajo.error;if(!e.grafo)return"todavía sin grafo";if(!e.activo)return"fuera del plan del constructor"}function Vr({rows:e,now:o,showProject:r=!0,busyKey:t,onUpdate:n,onRebuild:i,onRemove:s,empty:l="Todavía no hay grafos de código."}){let c=[...r?[{key:"proyecto",label:"Proyecto",nowrap:!0,render:p=>p.proyecto}]:[],{key:"repositorio",label:"Repositorio",render:p=>a`<span class="block font-medium group-[&]/row-link:font-semibold group-[&]/row-link:text-tinta group-[:hover]/row-link:text-accion group-[:hover]/row-link:underline">${p.repo==="_contratos"?"Contratos entre repositorios":p.repo}</span>
          <span class="block text-nota text-tenue">${p.rama||"rama por omisión"}</span>`},{key:"commit",label:"Commit",nowrap:!0,render:p=>p.grafo?a`<code>${$e(p.grafo.commit)}</code>${p.grafo.fecha_commit?a`<span class="block text-nota text-tenue">${ye(p.grafo.fecha_commit)}</span>`:null}`:"—"},{key:"enviado",label:"Enviado",nowrap:!0,render:p=>p.grafo?wo(p.grafo.enviado_en,o):"—"},{key:"nodos",label:"Nodos",nowrap:!0,render:p=>p.grafo?p.grafo.nodos.toLocaleString("es"):"—"},{key:"estado",label:"Estado",render:p=>{let{label:d,tone:m}=fc(p.estado),g=Ly(p,o);return a`<${W} tone=${m} dot>${d}<//>${g?a`<span class="block text-nota text-tenue">${g}</span>`:null}`}}];return(n||i||s)&&c.push({key:"acciones",label:"Acciones",nowrap:!0,render:p=>{let d=t===St(p),m=p.activo&&p.repo!=="_contratos",g=p.pedido!==void 0&&p.pedido.modo!=="actualizar";return a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          ${n&&m?a`<${_} size="sm" variant="secondary" busy=${d} disabled=${!!p.pedido} onClick=${()=>n(p)}>Actualizar<//>`:null}
          ${i&&m?a`<${_} size="sm" variant="ghost" disabled=${d||g} onClick=${()=>i(p)}>Reconstruir de cero<//>`:null}
          ${s&&p.grafo?a`<${_} size="sm" variant="ghost" disabled=${d} onClick=${()=>s(p)}>Borrar<//>`:null}
        </div>`}}),a`<${de} caption="Grafos de código" columns=${c} rows=${e} rowKey=${St} empty=${l} />`}function nr(e,o,r){G(()=>{if(!e)return;let t=setInterval(()=>{document.visibilityState==="visible"&&o()},r);return()=>clearInterval(t)},[e,o,r])}var Py={encender:e=>({title:"Constructor encendido",detail:`Corre como el proceso ${e.pid??"—"} y empieza su primer ciclo ahora; el servidor lo arranca solo cada vez que se levanta.`}),detener:()=>({title:"Constructor detenido",detail:"Los grafos dejan de renovarse hasta que lo encienda otra vez."}),reiniciar:e=>({title:"Constructor reiniciado",detail:`Corre otra vez, como el proceso ${e.pid??"—"}.`})};function Pf(e){let[o,r]=b(void 0),[t,n]=b(!1),i=async c=>{r(c);try{let p=await I.post("/graphs/builder/process",{accion:c});p.estado==="fallo"?U({kind:"error",title:"El constructor no arrancó",detail:p.mensaje??""}):U({kind:"ok",...Py[c](p)}),e()}catch(p){let{title:d,detail:m,requestId:g}=De(p);U({kind:"error",title:d,detail:m,reference:g})}finally{r(void 0),n(!1)}},s=c=>{c==="detener"?n(!0):i(c)},l=a`<${ge}
    id="detener-constructor"
    open=${t}
    title="¿Detener el constructor?"
    description="Corta lo que esté construyendo y los grafos dejan de renovarse desde GitLab hasta que lo encienda otra vez. Tampoco arranca al levantar el servidor."
    confirmLabel="Detener"
    tone="danger"
    busy=${o==="detener"}
    onConfirm=${()=>i("detener")}
    onCancel=${()=>n(!1)}
  />`;return{busy:o,act:s,dialog:l}}function Df(e){let[o,r]=b(void 0),[t,n]=b(null),i=async(d,m,g)=>{r(d);try{return await m(),U({kind:"ok",...g}),e(),!0}catch(u){let{title:f,detail:h,requestId:$}=De(u);return U({kind:"error",title:f,detail:h,reference:$}),!1}finally{r(void 0)}},s=d=>i("nueva",()=>I.post("/graphs/credentials",Ec(d)),{title:"Credencial cargada",detail:"El constructor la recibe ahora y la prueba con GitLab en su próximo minuto."}),l=(d,m)=>i(d.id,()=>I.put(`/graphs/credentials/${encodeURIComponent(d.id)}`,Sc(m)),{title:"Token reemplazado",detail:`${d.alcance}: el constructor usa el nuevo desde su próxima llamada a GitLab.`}),c=async()=>{if(!t)return;let d=t;await i(d.id,()=>I.del(`/graphs/credentials/${encodeURIComponent(d.id)}`),{title:"Credencial quitada",detail:`${d.alcance}: sus repositorios no se traen hasta que otra credencial los cubra.`})&&n(null)},p=a`<${ge}
    id="quitar-credencial"
    open=${t!==null}
    title="¿Quitar esta credencial?"
    description=${t?`Se borra la credencial de ${t.alcance}. ${t.repos.length} repositorio(s) dejan de traerse de GitLab hasta que otra los cubra. El token sigue vigente en GitLab: revóquelo ahí si ya no se usa.`:""}
    confirmLabel="Quitar"
    tone="danger"
    busy=${t!==null&&o===t.id}
    onConfirm=${c}
    onCancel=${()=>n(null)}
  />`;return{busy:o,add:s,replace:l,askRemove:n,dialog:p}}function yn(e){let[o,r]=b(void 0),[t,n]=b(null),[i,s]=b(!1),l=async(u,f,h)=>{r(u);try{await I.post("/graphs/rebuild",f),U({kind:"ok",...h}),e()}catch($){let{title:w,detail:v,requestId:k}=De($);U({kind:"error",title:w,detail:v,reference:k})}finally{r(void 0)}},c=u=>l(St(u),{project:u.proyecto,repositorio:u.repo,modo:"actualizar"},{title:"Actualización pedida",detail:`${u.repo}: el constructor pregunta a GitLab en su próximo minuto y construye solo si cambió.`}),p=u=>l(St(u),{project:u.proyecto,repositorio:u.repo,modo:"reconstruir"},{title:"Reconstrucción pedida",detail:`${u.repo} se construye de cero: el constructor lo toma en su próximo minuto.`}),d=u=>l(`proyecto:${u}`,{project:u,modo:"actualizar"},{title:"Actualización pedida",detail:`Todos los repositorios de ${u}: el constructor pregunta a GitLab en su próximo minuto.`}),m=async()=>{if(t){s(!0);try{let u=new URLSearchParams({project:t.proyecto,repositorio:t.repo,rama:t.rama});await I.del(`/graphs?${u}`),U({kind:"ok",title:"Grafo borrado",detail:`${t.repo} en ${t.rama}: el próximo envío del constructor lo trae de nuevo si sigue activo.`}),n(null),e()}catch(u){let{title:f,detail:h,requestId:$}=De(u);U({kind:"error",title:f,detail:h,reference:$})}finally{s(!1)}}},g=a`<${ge}
    id="borrar-grafo"
    open=${t!==null}
    title="¿Borrar este grafo?"
    description=${t?`Se borra el grafo de ${t.repo} en la rama ${t.rama} del proyecto ${t.proyecto}. Los agentes dejan de consultarlo hasta que el constructor envíe otro.`:""}
    confirmLabel="Borrar"
    tone="danger"
    busy=${i}
    onConfirm=${m}
    onCancel=${()=>n(null)}
  />`;return{busyKey:o,update:c,rebuild:p,updateProject:d,askRemove:n,dialog:g}}function If({params:e={}}){let o=xe(),r=ce(o?.user.role??"","admin"),t=Ko(o?.user),{tabs:n,opening:i}=xc(t,e.pestana),[s,l]=b(i),c=T("/graphs"),p=T("/graphs/builder"),d=T("/graphs/builder/process"),m=T(t?"/graphs/credentials":null),g=rt(()=>{c.reload(),p.reload(),d.reload(),m.reload()},[c.reload,p.reload,d.reload,m.reload]);nr(Dr(c.data,p.data)||$c(d.data),g,15e3);let u=yn(g),f=Pf(g),h=Df(g),$=we(async v=>{await I.put("/graphs/config/constructor",Pc(v)),U({kind:"ok",title:"Ajustes guardados",detail:"El constructor los toma en su próximo minuto."}),p.reload()}),w=Date.now();return a`<${J}
    help=${Te("/grafos")}
    title="Grafos de código"
    description="Los grafos que consultan los agentes por el MCP kb-grafos, y el constructor que los mantiene al día desde GitLab."
    actions=${a`<${_} variant="secondary" busy=${c.loading||p.loading} onClick=${g}>Actualizar<//>`}
  >
    <${fo} id="grafos" label="Partes de los grafos" tabs=${n} current=${s} onChange=${l}>
    ${s==="grafos"?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="grafos-lista">
      <${D} level=${2} id="grafos-lista">Grafos<//>
      ${c.error?a`<${R} ...${c.error} onRetry=${c.reload} />`:null}
      ${c.data?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
                Un grafo sin enviar en más de ${c.data.dias_aviso} días avisa: su constructor puede haberse detenido. Los repositorios activos sin grafo
                aparecen también.
              </p>
              <${Vr}
                rows=${c.data.grafos}
                now=${w}
                busyKey=${u.busyKey}
                onUpdate=${r?u.update:void 0}
                onRebuild=${r?u.rebuild:void 0}
                onRemove=${r?u.askRemove:void 0}
              />`:c.loading?a`<${F} label="Cargando los grafos" />`:null}
    </section>`:null}
    ${s==="constructor"?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="grafos-constructor">
      <${D} level=${2} id="grafos-constructor">Constructor<//>
      ${d.error?a`<${R} ...${d.error} onRetry=${d.reload} />`:null}
      ${d.data?a`<${Sf}
              process=${d.data}
              now=${w}
              busy=${f.busy}
              onAction=${t?f.act:void 0}
            />`:d.loading?a`<${F} label="Cargando el proceso del constructor" />`:null}
      <${D} level=${3}>Su último informe<//>
      ${p.error?a`<${R} ...${p.error} onRetry=${p.reload} />`:null}
      ${p.data?a`<${Rf} builder=${p.data} now=${w} />
              <${D} level=${3}>Últimos trabajos<//>
              <${Ef} jobs=${p.data.trabajos} />`:p.loading?a`<${F} label="Cargando el estado del constructor" />`:null}
      ${t&&p.data?a`<${D} level=${3}>Cómo trabaja<//>
              <${Af}
                key=${JSON.stringify(p.data.constructor)}
                initial=${Tc(p.data.constructor)}
                busy=${$.busy}
                error=${$.failure?.error??null}
                onSubmit=${$.submit}
              />`:null}
    </section>`:null}
    ${t&&s==="credenciales"?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="grafos-credenciales">
            <${D} level=${2} id="grafos-credenciales">Credenciales de GitLab<//>
            ${m.error?a`<${R} ...${m.error} onRetry=${m.reload} />`:null}
            ${m.data?a`<${Lf}
                    view=${m.data}
                    busy=${h.busy}
                    onAdd=${h.add}
                    onReplace=${h.replace}
                    onRemove=${h.askRemove}
                  />`:m.loading?a`<${F} label="Cargando las credenciales" />`:null}
          </section>`:null}
    <//>
    ${r?u.dialog:null}
    ${t?f.dialog:null}
    ${t?h.dialog:null}
  <//>`}function Hr({target:e,onDone:o,onCancel:r}){let t=T(e?`/queue/assignees?project=${encodeURIComponent(e.project)}&para=${e.kind}`:null),[n,i]=b(""),[s,l]=b(""),[c,p]=b(""),d=re(async()=>{if(e){if(!n){p("Elija a quién se lo asigna.");return}if(s.trim().length<5){p("Diga por qué, en al menos 5 caracteres.");return}await I.post("/queue/assign",{ids:e.ids,a:n,motivo:s.trim()}),U({kind:"ok",title:"Reasignado",detail:`${n} lo ve en «Mi día» y en sus avisos.`}),i(""),l(""),p(""),o()}}),m=[{value:"",label:t.loading?"Cargando…":"Elija a una persona"},...(t.data??[]).map(g=>({value:g.user,label:`${g.name} (${g.user})`}))];return a`<${ge}
    id="reasignar"
    open=${e!==null}
    title=${e?`Reasignar ${e.title}`:""}
    description="Elija a quién se lo asigna y por qué: el plazo sigue siendo el mismo."
    confirmLabel="Reasignar"
    busy=${d.busy}
    onConfirm=${()=>d.run()}
    onCancel=${r}
  >
    <${x} id="reasignar-a" label="A quién" error=${c&&!n?c:void 0}>
      <${V} id="reasignar-a" value=${n} onChange=${g=>{i(g),p("")}} options=${m} />
    <//>
    <${x} id="reasignar-motivo" label="Motivo" error=${c&&n?c:void 0}>
      <${ie} id="reasignar-motivo" value=${s} onInput=${g=>{l(g),p("")}} rows=${3} maxLength=${500} required />
    <//>
  <//>`}var qf="/health/repairs",Dy=/^[A-Z]{3}-[A-Za-z0-9][A-Za-z0-9._-]{1,86}$/,Bf=20;function Of(e){return e.split(`
`).map(o=>o.trim()).filter(Boolean)}function xn(e){return Array.isArray(e)?e.map(String).join(`
`):e==null?"":String(e)}function Iy(e,o,r){if(e.kind==="enlace"){let i=(o.choice||o.text).trim();return Dy.test(i)?{method:"post",path:qf,body:{tipo:"enlace_roto",id:e.id,enlace:e.enlace,accion:"reemplazar",destino:i}}:{problem:"Elija una entrada sugerida, o escriba el ID de otra."}}if(e.kind==="campo"){let s=Array.isArray(r?.frontmatter[e.campo])?Of(o.text):o.text.trim()||null;return{method:"post",path:qf,body:{tipo:"campo_invalido",id:e.id,campo:e.campo,valor:s}}}if(!r)return{problem:"Espere a que cargue la entrada."};let t={expected_version:r.version};if(e.kind==="evidencia"){let i=Of(o.commits);return!o.repository.trim()||!o.branch.trim()||!i.length?{problem:"Indique el repositorio, la rama y al menos un commit."}:{method:"patch",path:`/entries/${e.id}`,body:{...t,operaciones:[{op:"set_field",campo:"repositorio",valor:o.repository.trim()},{op:"set_field",campo:"rama",valor:o.branch.trim()},{op:"set_field",campo:"commits",valor:i}],motivo:"Evidencia completada desde Salud"}}}let n=o.text.trim();return e.kind==="devolver"?n.length<Bf?{problem:`Diga qué falta, en al menos ${Bf} caracteres.`}:{method:"patch",path:`/entries/${e.id}`,body:{...t,operaciones:[{op:"set_verdict",veredicto:"devuelta",nota:n}]}}:n.length<5?{problem:"Diga por qué se descarta, en al menos 5 caracteres."}:{method:"patch",path:`/entries/${e.id}`,body:{...t,operaciones:[{op:"set_field",campo:"estado_cambio",valor:"descartado"}],motivo:n}}}function qy(e){switch(e.kind){case"enlace":return{title:`El enlace [[${e.enlace}]] de ${e.id}`,description:"Elija a qué entrada lleva: la nota se corrige sin abrirla, en un commit a su nombre.",confirm:"Apuntar el enlace"};case"campo":return{title:`${e.campo} de ${e.id}`,description:"Corrija solo este campo: se guarda si la nota cumple entonces las reglas de cualquier escritura. Vacío, el campo se quita.",confirm:"Guardar el campo"};case"evidencia":return{title:`La evidencia de ${e.id}`,description:"El repositorio, la rama y los commits que contienen el cambio. Queda a su nombre en el historial.",confirm:"Guardar la evidencia"};case"devolver":return{title:`Devolver ${e.id} a su autor`,description:"Sale de la cola hasta que su autor la actualice; el motivo le llega en sus avisos.",confirm:"Devolver"};default:return{title:`Descartar ${e.id}`,description:"El cambio queda descartado con su motivo, que va al historial.",confirm:"Descartar"}}}function Nf({fix:e,onDone:o,onCancel:r}){let t=e!==null&&e.kind!=="enlace",n=T(t&&e?`/entries/${e.id}`:null),i=T(e?.kind==="enlace"?`/health/links?${new URLSearchParams({id:e.id,enlace:e.enlace})}`:null),[s,l]=b({text:"",choice:"",repository:"",branch:"",commits:""}),[c,p]=b("");G(()=>{let f=n.data?.frontmatter??{};p(""),l({text:e?.kind==="devolver"?e.motivo:e?.kind==="campo"?xn(f[e.campo]):"",choice:"",repository:xn(f.repositorio),branch:xn(f.rama),commits:xn(f.commits)})},[e,n.data]);let d=f=>h=>{l({...s,[f]:h}),p("")},m=re(async()=>{if(!e)return;let f=Iy(e,s,n.data);if("problem"in f){p(f.problem);return}let h=f.method==="post"?await I.post(f.path,f.body):await I.patch(f.path,f.body);o(h?.detalle??`${e.id} actualizada`)});if(!e)return a`<${ge} id="salud-arreglo" open=${!1} title="" description="" confirmLabel="" onConfirm=${()=>{}} onCancel=${r} />`;let g=qy(e),u=c||void 0;return a`<${ge}
    id="salud-arreglo"
    open=${!0}
    title=${g.title}
    description=${g.description}
    confirmLabel=${g.confirm}
    tone=${e.kind==="descartar"?"danger":"primary"}
    busy=${m.busy}
    onConfirm=${()=>m.run()}
    onCancel=${r}
  >
    ${e.kind==="enlace"?By(i,s,d,u):null}
    ${e.kind==="campo"?Oy(e,n.data,s,d,u):null}
    ${e.kind==="evidencia"?a`<${x} id="salud-repositorio" label="Repositorio" hint="Su dirección https, la de GitLab.">
              <${q} id="salud-repositorio" value=${s.repository} onInput=${d("repository")} maxLength=${300} autocomplete="off" />
            <//>
            <${x} id="salud-rama" label="Rama">
              <${q} id="salud-rama" value=${s.branch} onInput=${d("branch")} maxLength=${120} autocomplete="off" />
            <//>
            <${x} id="salud-commits" label="Commits" hint="Uno por línea, de 7 a 40 caracteres." error=${u}>
              <${ie} id="salud-commits" value=${s.commits} onInput=${d("commits")} rows=${3} maxLength=${2e3} invalid=${!!u} />
            <//>`:null}
    ${e.kind==="devolver"||e.kind==="descartar"?a`<${x} id="salud-motivo" label="Motivo" error=${u}>
            <${ie} id="salud-motivo" value=${s.text} onInput=${d("text")} rows=${3} maxLength=${2e3} invalid=${!!u} required />
          <//>`:null}
  <//>`}function By(e,o,r,t){let n=[{value:"",label:e.loading?"Buscando…":e.data?.sugerencias.length?"Elija una entrada":"El servidor no sugiere ninguna"},...(e.data?.sugerencias??[]).map(i=>({value:i.id,label:`${i.id} · ${i.titulo}`}))];return a`<${x} id="salud-destino" label="Entradas sugeridas">
      <${V} id="salud-destino" value=${o.choice} onChange=${r("choice")} options=${n} />
    <//>
    <${x} id="salud-otro-destino" label="U otra entrada, por su ID" error=${t}>
      <${q} id="salud-otro-destino" value=${o.text} onInput=${r("text")} maxLength=${90} autocomplete="off" invalid=${!!t} disabled=${!!o.choice} />
    <//>`}function Oy(e,o,r,t,n){let i="salud-campo";return e.opciones?.length?a`<${x} id=${i} label=${e.campo} error=${n}>
      <${V} id=${i} value=${r.text} onChange=${t("text")} options=${[{value:"",label:"Elija uno"},...e.opciones.map(s=>({value:s,label:s}))]} />
    <//>`:Array.isArray(o?.frontmatter[e.campo])?a`<${x} id=${i} label=${e.campo} hint="Uno por línea." error=${n}>
      <${ie} id=${i} value=${r.text} onInput=${t("text")} rows=${4} maxLength=${2e3} invalid=${!!n} />
    <//>`:a`<${x} id=${i} label=${e.campo} error=${n}>
    <${q} id=${i} value=${r.text} onInput=${t("text")} maxLength=${2e3} autocomplete="off" invalid=${!!n} />
  <//>`}var Ny={problem:"danger",warning:"warn",pending:"warn"};function My(e,o){return e.length?a`<span class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
    ${e.map(r=>r.kind==="abrir"?a`<${K} key=${r.label} to=${r.to} variant="secondary">${r.label}<//>`:o?a`<${_} key=${r.label} variant="secondary" size="sm" onClick=${()=>o(r)}>${r.label}<//>`:null)}
  </span>`:null}function Mf(e,o,r){return a`<li key=${o} class="flex flex-wrap items-baseline gap-x-2 gap-y-1 px-3 py-2 rounded-lg bg-hundido [&_code]:px-1 [&_code]:[border-radius:0.25rem] [&_code]:bg-superficie">
    ${(e.refs??[]).map(t=>a`<${Oe} key=${t} id=${t} />`)}
    ${(e.paths??[]).map(t=>a`<code key=${t} class="wrap-anywhere">${t}</code>`)}
    ${e.detail?a`<span class="text-nota text-suave basis-full">${e.detail}</span>`:null}
    ${My(e.actions??[],r)}
  </li>`}var At=50;function jy({findings:e,onAction:o}){let[r,t]=b(0),n=e.length-r;return a`${e.slice(0,r).map((i,s)=>Mf(i,At+s,o))}
    ${n>0?a`<li class="list-none"><${_} variant="ghost" size="sm" onClick=${()=>t(r+At)}>Ver más (${n})<//></li>`:null}`}function jf({check:e,onAction:o}){let r=`salud-${e.key}`;return a`<section class="group/health-check grid content-start gap-1 p-4 px-3.5 py-2.5 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 [&_p]:text-nota group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" data-limpio=${e.findings.length?void 0:""} aria-labelledby=${r}>
    <header class="flex items-center justify-between gap-3">
      <${D} level=${3} id=${r}>${e.label}<//>
      <${W} tone=${e.count?Ny[e.kind]:"ok"}>${e.count}<//>
    </header>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.help}</p>
    ${e.findings.length?a`<ul class="grid gap-1.5 p-0 list-none">
            ${e.findings.slice(0,At).map((t,n)=>Mf(t,n,o))}
            ${e.findings.length>At?a`<${jy} findings=${e.findings.slice(At)} onAction=${o} />`:null}
          </ul>`:null}
  </section>`}var Fy=[{kind:"problem",title:"Problemas"},{kind:"warning",title:"Avisos"},{kind:"pending",title:"Trabajo pendiente"}];function Ff({report:e,onAction:o}){let{found:r,clean:t}=Jc(Ui(e)),n=Fa(e);return a`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <p class=${n?"px-3 py-2 rounded-lg bg-error-tenue font-medium text-error":"px-3 py-2 rounded-lg bg-ok-tenue font-medium text-ok"}>
      ${n?Y(n,"problema","problemas"):"Sin problemas"} en ${Y(e.entradas,"entrada revisada","entradas revisadas")}.
      ${e.calculado_en?` Revisado el ${Z(e.calculado_en)}.`:""}
    </p>
    ${Fy.map(i=>{let s=r.filter(l=>l.kind===i.kind);return s.length?a`<section key=${i.kind} class="group/stack grid gap-4 @min-[40rem]:grid-cols-2 @min-[40rem]:gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 @min-[40rem]:[&>:not([data-limpio])]:[grid-column:span_2_/_span_2]" aria-labelledby=${`salud-${i.kind}`}>
            <${D} level=${2} id=${`salud-${i.kind}`}>${i.title}<//>
            ${s.map(l=>a`<${jf} key=${l.key} check=${l} onAction=${o} />`)}
          </section>`:null})}
    <${Ea} id="salud-en-orden" lead="Estas comprobaciones no encontraron nada." checks=${t.map(i=>({key:i.key,text:i.label}))} />
  </div>`}var vs="/health/repairs";function zy(e){return`${vs}/documents/${e}/archivo`}function Uy(e){return`/health/notes?${new URLSearchParams({ruta:e})}`}function zf(){let e=T("/health"),[o,r]=b(null),[t,n]=b(null),[i,s]=b(null),l=T("/health/evolucion?semanas=8"),[c,p]=b(null),[d,m]=b(null),[g,u]=b(null),f=re(async()=>{await I.post("/health/refresh",{},{timeoutMs:Cr}),e.reload()}),h=y=>{U({kind:"ok",title:"Reparado",detail:y.commit?`${y.detalle} (commit ${$e(y.commit)}).`:`${y.detalle}.`}),e.reload()},$=re(async y=>h(await I.post(vs,y))),w=re(async y=>{await I.post(y.path,y.body,{timeoutMs:Cr}),U({kind:"ok",title:y.label,detail:y.done}),u(null),e.reload()}),v=re(async y=>{p(await I.get(Uy(y)))}),k=y=>{y.kind==="reparar"?y.confirm?r(y):$.run(y.body):y.kind==="subir"?n(y.id):y.kind==="editar"?v.run(y.ruta):y.kind==="asignar"?s({ids:[y.id],project:y.id.split("-")[1]??"",kind:y.para,title:y.id}):y.kind==="pedir"?y.confirm?u(y):w.run(y):y.kind!=="abrir"&&m(y)},C=async()=>{o&&(await $.run(o.body),r(null))};return a`<${J}
    help=${Te("/salud")}
    title="Salud del vault"
    actions=${a`<${_} variant="secondary" busy=${f.busy||e.loading} onClick=${f.run}>Revisar de nuevo<//>`}
  >
    ${e.error?a`<${R} ...${e.error} onRetry=${e.reload} />`:null}
    ${t?a`<${Gy} id=${t} onDone=${y=>{n(null),h(y)}} onCancel=${()=>n(null)} />`:null}
    ${c?a`<${Ky} note=${c} onDone=${y=>{p(null),h(y)}} onCancel=${()=>p(null)} />`:null}
    ${e.data?a`<${Ff} report=${e.data} onAction=${k} />`:e.loading?a`<${F} label="Revisando el vault" />`:null}
    ${l.data?a`<${Hy} weeks=${l.data.semanas} />`:null}
    <${Nf}
      fix=${d}
      onDone=${y=>{m(null),U({kind:"ok",title:"Resuelto",detail:y}),e.reload()}}
      onCancel=${()=>m(null)}
    />
    <${ge}
      id="salud-pedir"
      open=${g!==null}
      title=${g?`¿${g.label}?`:""}
      description=${g?.confirm??""}
      confirmLabel=${g?.label??"Confirmar"}
      busy=${w.busy}
      onConfirm=${()=>g&&w.run(g)}
      onCancel=${()=>u(null)}
    />
    <${Hr}
      target=${i}
      onDone=${()=>{s(null),e.reload()}}
      onCancel=${()=>s(null)}
    />
    <${ge}
      id="salud-reparar"
      open=${o!==null}
      title=${o?`¿${o.label}?`:""}
      description=${o?.confirm??""}
      confirmLabel=${o?.label??"Confirmar"}
      busy=${$.busy}
      onConfirm=${C}
      onCancel=${()=>r(null)}
    />
  <//>`}var Vy=[{key:"semana",label:"Semana del",nowrap:!0,render:e=>se(e.desde)},{key:"estancados",label:"Estancados",numeric:!0,render:e=>(e.estancados??"—").toString()},{key:"sin_evidencia",label:"Sin evidencia",numeric:!0,render:e=>(e.sin_evidencia??"—").toString()},{key:"vencidos",label:"Vencidos",numeric:!0,render:e=>(e.vencidos??"—").toString()}];function Hy({weeks:e}){return a`<section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="salud-semanas">
    <${D} level=${2} id="salud-semanas">Cómo cerró cada semana<//>
    <${de} caption="Cómo cerró cada semana" columns=${Vy} rows=${[...e].reverse()} rowKey=${o=>o.semana} empty="Todavía no hay semanas." />
  </section>`}function Gy({id:e,onDone:o,onCancel:r}){let[t,n]=b(null),i=rr(),s=async()=>{if(!t)return;let l=await i.send(zy(e),t);l&&o(l)};return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="salud-subir">
    <${D} level=${2} id="salud-subir">El archivo de ${e}<//>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Se acepta solo el archivo que registró la ficha: su huella SHA-256 tiene que ser la misma. Para otro, use «Nueva versión» en el documento.</p>
    <${Oo} id="salud-archivo" label="Archivo" file=${t} onChange=${n} disabled=${i.busy} />
    <${er} id="salud-progreso" progress=${i.progress} failure=${i.failure} />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} busy=${i.busy} disabled=${!t} onClick=${s}>Subir el archivo<//>
      <${_} variant="secondary" onClick=${r}>Cancelar<//>
    </div>
  </section>`}function Ky({note:e,onDone:o,onCancel:r}){let[t,n]=b(e.contenido),i=re(async()=>{o(await I.post(vs,{tipo:"nota_que_no_carga",ruta:e.ruta,contenido:t}))});return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="salud-nota">
    <${D} level=${2} id="salud-nota">Corregir <code>${e.ruta}</code><//>
    <p class="group/banner-error px-3.5 py-2.5 rounded-lg bg-error-tenue" role="note">No carga: ${e.error}</p>
    <${x} id="salud-contenido" label="Texto de la nota" hint="Se guarda solo si carga y cumple las reglas del vault; pide confirmar la sesión con el código del segundo factor.">
      <${ie} id="salud-contenido" value=${t} onInput=${n} rows=${18} describedBy="salud-contenido-hint" />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} busy=${i.busy} onClick=${i.run}>Guardar<//>
      <${_} variant="secondary" onClick=${r}>Cancelar<//>
    </div>
  </section>`}function wn({today:e}){let{adopcion:o,curacion:r,confianza:t,uso:n,cobertura:i}=e,s=(l,c,p)=>a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby=${l}>
      <h2 id=${l} class="mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0">${c}</h2>
      <${_e} items=${p} figures />
    </section>`;return a`<div class="group/grid grid items-start gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(19rem,_100%),_1fr))]">
    ${s("hoy-adopcion","Adopción",[{label:`Con el kit al día (${o.kit})`,value:zo(o.con_kit_al_dia,o.personas)}])}
    ${s("hoy-curacion","Curación",[{label:"Conocimiento por verificar",value:String(r.cola_conocimiento)},{label:"Catálogo por aceptar",value:String(r.cola_catalogo)},{label:"Espera (mediana)",value:fr(r.antiguedad_mediana_dias,"días")},{label:"La que más espera",value:fr(r.antiguedad_maxima_dias,"días")}])}
    ${s("hoy-confianza","Confianza",[{label:"Conocimiento verificado",value:zo(t.verificadas,t.conocimiento)},{label:"Verificadas por su propio autor",value:String(t.verificadas_por_su_autor)},{label:"Resueltos con sus commits en la rama",value:zc(t.resueltos_con_evidencia_comprobada)}])}
    ${s("hoy-uso","Uso",[{label:"Conocimiento leído alguna vez",value:zo(n.leidas_alguna_vez,n.leidas_alguna_vez+n.nunca_leidas)},{label:"Las más leídas",value:n.mas_leidas.length?a`<ol class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">${n.mas_leidas.map(l=>a`<li>${l.titulo} (${l.id}): ${l.lecturas}</li>`)}</ol>`:"Todavía nadie leyó por MCP o por el panel"}])}
    ${s("hoy-cobertura","Cobertura",[{label:"Módulos con conocimiento",value:zo(i.modulos_con_conocimiento,i.modulos)},{label:"Tablas con descripción",value:zo(i.tablas_con_descripcion.descritas,i.tablas_con_descripcion.tablas)}])}
  </div>`}function Uf(){let e=xe(),[o,r]=b(""),[t,n]=b(""),[i,s]=b(""),l=T(Fc({desde:o,hasta:t,proyecto:i})),p=ce(e?.user.role??"lector","admin")?a`<${K} to=${`/indicadores/informe?mes=${Oa(new Date)}`} variant="secondary">Informe del mes<//>`:null;return a`<${J}
    help=${Te("/indicadores")} title="Indicadores" actions=${p}>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${x} id="indicadores-desde" label="Desde"><${q} id="indicadores-desde" type="date" value=${o} onInput=${r} /><//>
      <${x} id="indicadores-hasta" label="Hasta"><${q} id="indicadores-hasta" type="date" value=${t} onInput=${n} /><//>
      <${x} id="indicadores-proyecto" label="Proyecto" hint="Vacío: todos los que usted ve">
        <${q} id="indicadores-proyecto" value=${i} onInput=${s} describedBy="indicadores-proyecto-hint" />
      <//>
    </div>
    ${l.error?a`<${R} ...${l.error} onRetry=${l.reload} />`:null}
    ${l.data?a`<div class="group/grid grid items-start gap-2.5 [grid-template-columns:repeat(auto-fit,_minmax(min(12.5rem,_100%),_1fr))]">
              ${[["Conocimiento verificado",l.data.actual.confianza.verificadas,l.data.actual.confianza.conocimiento,"verificacion"],["Personas con el kit al día",l.data.actual.adopcion.con_kit_al_dia,l.data.actual.adopcion.personas,"usuarios"],["Módulos con conocimiento",l.data.actual.cobertura.modulos_con_conocimiento,l.data.actual.cobertura.modulos,"grafos"],["Tablas con descripción",l.data.actual.cobertura.tablas_con_descripcion.descritas,l.data.actual.cobertura.tablas_con_descripcion.tablas,"servidor"]].map(([d,m,g,u])=>a`<div key=${d} class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" data-seccion=${u}><${ka} size=${78} part=${m} total=${g} label=${d} detail=${`${Number(m).toLocaleString("es-EC")} de ${Number(g).toLocaleString("es-EC")}`} /></div>`)}
            </div>
            <section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="indicadores-semanas"><h2 id="indicadores-semanas" class="mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0">Semana a semana</h2><${wa} label="Semana a semana" series=${Na} rows=${l.data.semanas.map(Ma)} /></section>
            <${wn} today=${l.data.actual} /><${ja} weeks=${l.data.semanas} />`:l.loading?a`<${F} label="Midiendo la base" />`:null}
  <//>`}function Vf({params:e}){let o=/^\d{4}-\d{2}$/.test(e.mes??"")?String(e.mes):Oa(new Date),r=T(`/indicators/report?mes=${o}`),t=a`<${_} variant="secondary" onClick=${()=>window.print()}>Imprimir o guardar en PDF<//>`;return a`<${J} title=${`Informe de ${o}`} actions=${t}>
    ${r.error?a`<${R} ...${r.error} onRetry=${r.reload} />`:null}
    ${r.data?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Del ${r.data.desde} al ${r.data.hasta}; generado el ${Z(r.data.generado)}. Lo de «hoy» es el estado de la base al generarlo.</p>
            <${wn} today=${r.data.actual} />
            <${ja} weeks=${r.data.semanas} />`:r.loading?a`<${F} label="Armando el informe" />`:null}
  <//>`}var Qy=["codigo","titulo","descripcion","repositorio","rama_principal"],Wy={};function Hf({project:e,initial:o,draftKey:r,busy:t,error:n,fieldErrors:i=Wy,similar:s=[],maxBodyBytes:l,repositories:c=[],onSubmit:p,onCancel:d}){let[m,g]=Re(r,o),[u,f]=b({}),h=ke();G(()=>{Object.keys(i).length&&f(k=>({...k,...i}))},[i]);let $=(k,C)=>{g(y=>({...y,[k]:C})),f(y=>y[k]?{...y,[k]:void 0}:y)},w=k=>{if(k.preventDefault(),t)return;let C=Eu(m,l,c);f(C);let y=Qy.find(E=>C[E]);y?h(`modulo-${y}`):p(m)},v=(k,C=!1)=>[C?`modulo-${k}-hint`:"",u[k]?`modulo-${k}-error`:""].filter(Boolean).join(" ")||void 0;return a`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${w} noValidate>
    ${n?a`<${R} ...${n} />`:null}
    <${an} label="Entradas parecidas" items=${s} />
    <${x}
      id="modulo-codigo"
      label="Código"
      hint=${`De 2 a 8 letras o números. El ID queda MOD-${e}-${m.codigo||"CODIGO"} y no cambia después.`}
      error=${u.codigo}
    >
      <${q}
        id="modulo-codigo"
        value=${m.codigo}
        onInput=${k=>$("codigo",k.trim().toUpperCase())}
        placeholder="CXC"
        maxLength=${8}
        autocomplete="off"
        invalid=${!!u.codigo}
        describedBy=${v("codigo",!0)}
        required
        autofocus
      />
    <//>
    <${x} id="modulo-titulo" label="Título" error=${u.titulo}>
      <${q}
        id="modulo-titulo"
        value=${m.titulo}
        onInput=${k=>$("titulo",k)}
        placeholder="Cuentas por cobrar"
        maxLength=${120}
        autocomplete="off"
        invalid=${!!u.titulo}
        describedBy=${v("titulo")}
        required
      />
    <//>
    <${x} id="modulo-descripcion" label="Descripción (opcional)" hint="Qué hace el módulo. En Markdown; se puede completar después." error=${u.descripcion}>
      <${ie}
        id="modulo-descripcion"
        value=${m.descripcion}
        onInput=${k=>$("descripcion",k)}
        rows=${5}
        invalid=${!!u.descripcion}
        describedBy=${v("descripcion",!0)}
      />
    <//>
    ${c.length>1?a`<${x}
            id="modulo-repositorio"
            label="Repositorio (opcional)"
            hint="El repositorio donde vive el código del módulo. Un agente que trabaja en él encuentra este módulo."
            error=${u.repositorio}
          >
            <${V}
              id="modulo-repositorio"
              value=${m.repositorio}
              onChange=${k=>$("repositorio",k)}
              options=${[{value:"",label:"Ninguno en particular"},...c.map(k=>({value:k,label:No(k)}))]}
              invalid=${!!u.repositorio}
              describedBy=${v("repositorio",!0)}
            />
          <//>`:null}
    <${x}
      id="modulo-rama_principal"
      label="Rama principal (opcional)"
      hint="Donde se integra el código del módulo, como master o development; sin espacios."
      error=${u.rama_principal}
    >
      <${q}
        id="modulo-rama_principal"
        value=${m.rama_principal}
        onInput=${k=>$("rama_principal",k)}
        maxLength=${120}
        autocomplete="off"
        invalid=${!!u.rama_principal}
        describedBy=${v("rama_principal",!0)}
      />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${t}>Crear módulo<//>
      <${_} variant="secondary" disabled=${t} onClick=${d}>Cancelar<//>
    </div>
  </form>`}function Yy(e){return(o,r)=>o instanceof me&&o.code==="POSSIBLE_DUPLICATE"?o.message.includes(`MOD-${e}-`)?{...r,fields:{codigo:"Ya hay un módulo con ese código en el proyecto."}}:r.similar.length?{...r,fields:{titulo:"Hay módulos con un título muy parecido: revise la lista de arriba."}}:r:r}function Gf({params:e}){let o=e.codigo??"",r=Ye.test(o),t=T(r?"/config":null),i=T(r?`/projects/${o}`:null).data?.ficha.frontmatter.repositorios,s=Array.isArray(i)?i.map(String):[],l=we(async c=>{let p=go(),d=await I.post(`/projects/${o}/modules`,Su(c));U({kind:"ok",title:"Módulo creado",detail:`${d.id}, commit ${$e(d.commit)}`}),Fo(p,`/entradas/${d.id}`)},Yy(o));return r?a`<${J} title=${`Nuevo módulo de ${o}`}>
    <${Hf}
      project=${o}
      initial=${ku()}
      draftKey=${`modulo-nuevo:${o}`}
      busy=${l.busy}
      error=${l.failure?.error??null}
      fieldErrors=${l.failure?.fields}
      similar=${l.failure?.similar}
      maxBodyBytes=${t.data?.limites.maxBodyBytes}
      repositories=${s}
      onSubmit=${l.submit}
      onCancel=${()=>Be(`/proyectos/${o}`)}
    />
  <//>`:a`<${J} title="Nuevo módulo">
      <${Ie} title="No existe ese proyecto."><${K} to="/proyectos">Volver a Proyectos<//><//>
    <//>`}var Jy=["codigo","nombre","descripcion","familia","repositorios","tecnologias","rama_principal","slug"],Zy={};function hs(e,o,r){return a`<section class="group/form-parte grid gap-3.5 pt-4 border-t border-linea first-of-type:pt-0 first-of-type:border-0" aria-labelledby=${e}><${D} level=${2} id=${e}>${o}<//>${r}</section>`}function Kf({initial:e,users:o,areas:r,draftKey:t,busy:n,error:i,fieldErrors:s=Zy,onSubmit:l,onCancel:c}){let[p,d]=Re(t,e),[m,g]=b({}),u=ke();G(()=>{Object.keys(s).length&&g(v=>({...v,...s}))},[s]);let f=(v,k)=>{d(C=>({...C,[v]:k})),g(C=>C[v]?{...C,[v]:void 0}:C)},h=v=>{if(v.preventDefault(),n)return;let k=xu(p);g(k);let C=Jy.find(y=>k[y]);C?u(`proyecto-${C}`):l(p)},$=(v,k=!1)=>[k?`proyecto-${v}-hint`:"",m[v]?`proyecto-${v}-error`:""].filter(Boolean).join(" ")||void 0,w=v=>k=>f(v,k);return a`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${h} noValidate>
    ${i?a`<${R} ...${i} />`:null}
    ${hs("proyecto-parte-que","Qué es",a`<div class="grid gap-4 @min-[34rem]:grid-cols-2">
          <${x} id="proyecto-codigo" label="Código" hint="De 2 a 8 letras o números. Empieza cada ID del proyecto: no se puede cambiar después." error=${m.codigo}>
            <${q}
              id="proyecto-codigo"
              value=${p.codigo}
              onInput=${v=>f("codigo",v.trim().toUpperCase())}
              placeholder="ERP"
              maxLength=${8}
              autocomplete="off"
              invalid=${!!m.codigo}
              describedBy=${$("codigo",!0)}
              required
              autofocus
            />
          <//>
          <${x} id="proyecto-nombre" label="Nombre" error=${m.nombre}>
            <${q}
              id="proyecto-nombre"
              value=${p.nombre}
              onInput=${w("nombre")}
              maxLength=${113}
              autocomplete="off"
              invalid=${!!m.nombre}
              describedBy=${$("nombre")}
              required
            />
          <//>
        </div>
        <${x} id="proyecto-descripcion" label="Descripción" hint="Qué es y para qué sirve, en una o dos frases." error=${m.descripcion}>
          <${ie}
            id="proyecto-descripcion"
            value=${p.descripcion}
            onInput=${w("descripcion")}
            rows=${3}
            maxLength=${2e3}
            invalid=${!!m.descripcion}
            describedBy=${$("descripcion",!0)}
            required
          />
        <//>`)}
    ${hs("proyecto-parte-quien","Quién responde",a`<div class="grid gap-4 @min-[34rem]:grid-cols-2">
        <${x} id="proyecto-responsable" label="Responsable">
          <${V} id="proyecto-responsable" value=${p.responsable} onChange=${w("responsable")} options=${gr(o,"Sin definir")} />
        <//>
        <${x} id="proyecto-area" label="Área que lo usa">
          <${V} id="proyecto-area" value=${p.area} onChange=${w("area")} options=${Zo(r,p.area)} />
        <//>
        <${x} id="proyecto-criticidad" label="Criticidad">
          <${V} id="proyecto-criticidad" value=${p.criticidad} onChange=${w("criticidad")} options=${qr} />
        <//>
        <${x} id="proyecto-etapa" label="Etapa">
          <${V} id="proyecto-etapa" value=${p.etapa} onChange=${w("etapa")} options=${tu} />
        <//>
        <${x} id="proyecto-en_uso_desde" label="En uso desde (opcional)">
          <${q} id="proyecto-en_uso_desde" type="date" value=${p.en_uso_desde} onInput=${w("en_uso_desde")} />
        <//>
        <${x} id="proyecto-familia" label="Familia (opcional)" hint="Agrupa proyectos emparentados, como murano." error=${m.familia}>
          <${q}
            id="proyecto-familia"
            value=${p.familia}
            onInput=${w("familia")}
            maxLength=${60}
            autocomplete="off"
            invalid=${!!m.familia}
            describedBy=${$("familia",!0)}
          />
        <//>
      </div>`)}
    ${hs("proyecto-parte-codigo","Dónde vive su código",a`<${x}
          id="proyecto-repositorios"
          label="Repositorios (opcional)"
          hint="Una dirección por línea. Un agente encuentra el proyecto por la URL de su repositorio."
          error=${m.repositorios}
        >
          <${ie}
            id="proyecto-repositorios"
            value=${p.repositorios}
            onInput=${w("repositorios")}
            rows=${2}
            code
            invalid=${!!m.repositorios}
            describedBy=${$("repositorios",!0)}
          />
        <//>
        <div class="grid gap-4 @min-[34rem]:grid-cols-2">
          <${x} id="proyecto-tecnologias" label="Tecnologías (opcional)" hint="Una por línea, como PHP 5.5." error=${m.tecnologias}>
            <${ie}
              id="proyecto-tecnologias"
              value=${p.tecnologias}
              onInput=${w("tecnologias")}
              rows=${3}
              invalid=${!!m.tecnologias}
              describedBy=${$("tecnologias",!0)}
            />
          <//>
          <div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            <${x}
              id="proyecto-rama_principal"
              label="Rama principal (opcional)"
              hint="Donde se integra el código, como master o development; sin espacios. Un módulo puede tener la suya."
              error=${m.rama_principal}
            >
              <${q}
                id="proyecto-rama_principal"
                value=${p.rama_principal}
                onInput=${w("rama_principal")}
                maxLength=${120}
                autocomplete="off"
                invalid=${!!m.rama_principal}
                describedBy=${$("rama_principal",!0)}
              />
            <//>
            <${x}
              id="proyecto-slug"
              label="Carpeta en el vault (opcional)"
              hint=${`Bajo Proyectos/. Vacía, se usa «${_u(p.nombre||"nombre del proyecto")}».`}
              error=${m.slug}
            >
              <${q}
                id="proyecto-slug"
                value=${p.slug}
                onInput=${w("slug")}
                maxLength=${60}
                autocomplete="off"
                invalid=${!!m.slug}
                describedBy=${$("slug",!0)}
              />
            <//>
          </div>
        </div>`)}
    <div class="group/actions sticky bottom-0 flex flex-wrap items-center gap-2 -mx-4 -mb-4 px-4 py-3 border-t [border-bottom-right-radius:var(--radius-xl)] [border-bottom-left-radius:var(--radius-xl)] border-linea bg-superficie group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${n}>Crear proyecto<//>
      <${_} variant="secondary" disabled=${n} onClick=${c}>Cancelar<//>
    </div>
  </form>`}function ex(e,o){return e instanceof me&&e.code==="POSSIBLE_DUPLICATE"?{...o,error:{...o.error,title:o.fields.slug?"La carpeta ya es de otro proyecto":"El proyecto ya existe"}}:o}function Qf(){let e=T("/users"),o=T("/config"),r=we(async t=>{let n=wu(t),i=go(),s=await I.post("/projects",n);U({kind:"ok",title:"Proyecto creado",detail:`${s.id}, commit ${$e(s.commit)}`}),Fo(i,`/proyectos/${n.codigo}`)},ex);return a`<${J} title="Nuevo proyecto">
    <${Kf}
      initial=${yu()}
      users=${e.data}
      areas=${o.data?.areas}
      draftKey="proyecto-nuevo"
      busy=${r.busy}
      error=${r.failure?.error??null}
      fieldErrors=${r.failure?.fields}
      onSubmit=${r.submit}
      onCancel=${()=>Be("/proyectos")}
    />
  <//>`}var Wf=[{key:"modulo",label:"Módulo",render:e=>a`<${We} to=${`/entradas/${e.id}`} title=${e.titulo} id=${e.id} />`},{key:"repositorio",label:"Repositorio",render:e=>e.repositorio||e.rama_principal?a`${e.repositorio?a`<code class="wrap-anywhere">${No(e.repositorio)}</code>`:"—"}${e.rama_principal?a` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.rama_principal}</span>`:null}`:"—"},{key:"opciones",label:"Opciones",nowrap:!0,render:e=>e.opciones},{key:"verificacion",label:"Verificación",nowrap:!0,render:e=>a`<${_o} value=${e.verificacion} />`},{key:"actualizado",label:"Actualizado",nowrap:!0,render:e=>se(e.actualizado)}];function Yf({modules:e}){let o=e.some(r=>r.repositorio||r.rama_principal);return a`<${de}
    caption="Módulos"
    columns=${o?Wf:Wf.filter(r=>r.key!=="repositorio")}
    rows=${e}
    rowKey=${r=>r.id}
    empty="El proyecto todavía no tiene módulos."
  />`}function ox(e){return Array.isArray(e)&&e.length?a`<ul class="grid gap-1 p-0 list-none">${e.map(o=>a`<li key=${String(o)}><code class="wrap-anywhere">${String(o)}</code></li>`)}</ul>`:"—"}function Xf({overview:e}){let{frontmatter:o}=e.ficha;return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${_e}
        items=${[{label:"Ficha",value:a`<${Oe} id=${e.ficha.id} />`},{label:"Descripción",value:be("descripcion",o.descripcion)},{label:"Estado",value:be("estado_proyecto",o.estado_proyecto)},{label:"Familia",value:be("familia",o.familia)},{label:"Tecnologías",value:be("tecnologias",o.tecnologias)},{label:"Repositorios",value:ox(o.repositorios)},{label:"Rama principal",value:be("rama_principal",o.rama_principal)},{label:"Responsables",value:be("responsables",o.responsables)},{label:"Revisor titular",value:be("revisor_titular",o.revisor_titular)},{label:"Revisor suplente",value:be("revisor_suplente",o.revisor_suplente)},{label:"Área que lo usa",value:be("area",o.area)},{label:"Criticidad",value:$r(qr,typeof o.criticidad=="string"?o.criticidad:void 0)},{label:"En uso desde",value:be("en_uso_desde",o.en_uso_desde)},{label:"Por verificar",value:String(e.pendientes_de_verificacion)}]}
      />
    </div>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="proyecto-cambios">
      <${D} level=${2} id="proyecto-cambios">Cambios recientes<//>
      <${bt} entries=${e.cambios_recientes} caption="Cambios recientes" empty="Todavía no hay fixes ni funcionalidades." />
    </section>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="proyecto-decisiones">
      <${D} level=${2} id="proyecto-decisiones">Decisiones vigentes<//>
      <${bt} entries=${e.decisiones_vigentes} caption="Decisiones vigentes" empty="Todavía no hay decisiones aceptadas." />
    </section>`}var rx={origen:"de origen",destino:"de destino",proxy:"del proxy"};function kn({preview:e,loading:o,now:r}){if(!e)return o?a`<${F} label="Calculando la vista previa" />`:null;let{vista:t,ultimo:n}=e;if(!t)return a`<${Ie} title="El constructor todavía no leyó las fuentes de este proyecto.">
      La vista previa aparece después de su primer ciclo con dos o más repositorios activos.
    <//>`;let i=Nc(e.fuentes_cambian),s=l=>n&&l!==void 0?`el constructor subió ${l}`:void 0;return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="contratos-vista" aria-busy=${o?"true":void 0}>
    <${D} level=${2} id="contratos-vista">Vista previa<//>
    <p>
      ${e.borrador?a`<${W} tone="warn" dot>Sin guardar<//>`:a`<${W} tone="ok" dot>Reglas guardadas<//>`}
      <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota"> Fuentes leídas por el constructor ${wo(e.fuentes_en,r)}; grafos de ${t.repos.join(", ")||"ningún repositorio"}.</span>
    </p>
    ${i?a`<p class="text-nota">${i}</p>`:null}
    <div class="grid overflow-hidden border rounded-lg border-linea bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(max(10rem,_25%),_1fr))] [&:has(>_:only-child)]:w-fit [&:has(>_:only-child)]:[grid-template-columns:minmax(12rem,_max-content)]">
      <${qe} label="Llamadas entre servicios" value=${t.aristas_por_tipo.HTTP_CALL} hint=${s(n?.aristas_por_tipo.HTTP_CALL)} />
      <${qe} label="Rutas del gateway" value=${t.aristas_por_tipo.GATEWAY_ROUTE} hint=${s(n?.aristas_por_tipo.GATEWAY_ROUTE)} />
      <${qe} label="Proxy del front" value=${t.aristas_por_tipo.DEV_PROXY} hint=${s(n?.aristas_por_tipo.DEV_PROXY)} />
      <${qe} label="Variables sin declarar" value=${t.env_gap} tone=${t.env_gap?"warn":"ok"} />
      <${qe} label="Anclas que faltan" value=${t.anclas_faltantes.length} tone=${t.anclas_faltantes.length?"warn":"ok"} />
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
                    ${l.repo}: ${l.archivo?a`<code>${l.archivo}</code>`:"ningún archivo de rutas conocido"} (ancla ${rx[l.para]})
                  </li>`)}
            </ul>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Ninguna.</p>`}
  </section>`}var _s=e=>Object.entries(e).map(([o,r])=>`${o} = ${r}`).join(`
`);function tx(e){let o="Cambiar esto cambia lo que lee el constructor: el resultado llega con su próximo ciclo después de guardar.";return[{key:"servicios",title:"Servicios y anclas",fields:[{field:"servicios",label:"Servicio y su repositorio",detected:_s(e.servicios)||"cada servicio en el repositorio de su mismo nombre",hint:"Una por línea, servicio = repositorio, cuando el repositorio de un servicio no se llama como él.",lines:!0},{field:"anclas",label:"Archivo que recibe las llamadas",detected:_s(e.anclas)||"el primero de src/modules/routes.ts o src/routes/index.ts que tenga su grafo",hint:"Una por línea, repositorio = ruta/del/archivo.ts.",lines:!0}]},{key:"variables",title:"Variables de las direcciones",note:o,fields:[{field:"variables_repo",label:"Repositorio de las variables",detected:e.variables.repo},{field:"variables_archivo",label:"Archivo de cada repositorio",detected:e.variables.archivo,hint:"<repo> es el repositorio que lo lee."},{field:"variables_patron",label:"Patrón de las variables",detected:e.variables.patron,hint:"Una expresión regular con el grupo (?<servicio>…)."}]},{key:"consumidores",title:"Código que usa las variables",note:o,fields:[{field:"consumidores_carpeta",label:"Carpeta",detected:e.consumidores.carpeta},{field:"consumidores_extensiones",label:"Extensiones",detected:e.consumidores.extensiones.join(", "),hint:"Separadas por comas."},{field:"consumidores_excluir",label:"Archivos que no cuentan",detected:e.consumidores.excluir.join(", "),hint:"Patrones separados por comas."}]},{key:"gateway",title:"Gateway",note:o,fields:[{field:"gateway_repo",label:"Repositorio",detected:e.gateway.repo},{field:"gateway_archivo",label:"Archivo de rutas",detected:e.gateway.archivo},{field:"gateway_ruta",label:"Ruta de un servicio",detected:e.gateway.ruta,hint:"<servicio> va donde está su nombre."},{field:"gateway_entrada",label:"Archivo de entrada",detected:e.gateway.entrada,hint:"Este se recalcula al momento: es el nodo del que salen las rutas."}]},{key:"proxy",title:"Proxy de desarrollo del front",note:o,fields:[{field:"proxy_repo",label:"Repositorio",detected:e.proxy.repo},{field:"proxy_archivo",label:"Archivo",detected:e.proxy.archivo},{field:"proxy_claves",label:"Claves y su repositorio",detected:_s(e.proxy.claves),hint:"Una por línea, /ruta = repositorio. Agregar o quitar una clave lo lee el constructor; cambiar adónde va, no.",lines:!0}]}]}function Jf({values:e,detected:o,errors:r,busy:t,error:n,onChange:i,onSubmit:s}){let l=p=>{p.preventDefault(),t||s()},c=p=>{let d=`contratos-${p.field}`,m=r[p.field],g=`${d}-hint${m?` ${d}-error`:""}`,u=`${p.hint?`${p.hint} `:""}Vacío: ${p.detected} (detectado).`;return a`<${x} key=${p.field} id=${d} label=${p.label} hint=${u} error=${m}>
      ${p.lines?a`<${ie}
              id=${d}
              value=${e[p.field]}
              rows=${3}
              code
              onInput=${f=>i(p.field,f)}
              invalid=${!!m}
              describedBy=${g}
            />`:a`<${q}
              id=${d}
              value=${e[p.field]}
              placeholder=${p.detected}
              onInput=${f=>i(p.field,f)}
              invalid=${!!m}
              describedBy=${g}
            />`}
    <//>`};return a`<form class="grid gap-4 max-w-none p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${l} noValidate>
    ${n?a`<${R} ...${n} />`:null}
    ${tx(o).map(p=>a`<fieldset key=${p.key} class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo>
        <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">${p.title}</legend>
        ${p.note?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${p.note}</p>`:null}
        ${p.fields.map(c)}
      </fieldset>`)}
    <div class="group/actions flex flex-wrap items-center gap-2 justify-end group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${t}>Guardar las reglas<//>
    </div>
  </form>`}var ax=600;function Zf({code:e}){let o=T("/graphs/config"),r=o.data?.proyectos[e]?.contratos??{},t=JSON.stringify(r),[n,i]=b(null),[s,l]=b({preview:void 0,failure:null,asking:!1}),[c]=b(()=>Oc(I.post,l)),{preview:p,asking:d}=s,m=s.failure===null?null:De(s.failure);G(()=>{o.data&&i(Ic(JSON.parse(t)))},[o.data,t]);let g=n?qc(n):{},u=Object.keys(g).length===0,f=n&&u?Bc(n):void 0,h=f&&JSON.stringify(f)!==t?JSON.stringify(f):void 0;G(()=>{if(!(!n||!u))return c.ask({project:e,...h?{reglas:JSON.parse(h)}:{}},p?ax:0),c.stop},[e,h,u,n===null]);let $=we(async()=>{!o.data||!f||(await I.put(`/graphs/config/proyectos/${e}`,Dc(o.data.proyectos[e]?.repos??[],f)),U({kind:"ok",title:"Reglas guardadas",detail:"El constructor arma la capa con ellas en su próximo ciclo."}),o.reload())});return o.error?a`<${R} ...${o.error} onRetry=${o.reload} />`:!p&&m&&!d?a`<${R} ...${m} onRetry=${c.retry} />`:!n||!p?a`<${F} label="Cargando las reglas" />`:a`${m?a`<${R} ...${m} onRetry=${c.retry} />`:null}
    <${kn} preview=${p} loading=${d} now=${Date.now()} />
    <${Jf}
      values=${n}
      detected=${p.predeterminadas}
      errors=${g}
      busy=${$.busy}
      error=${$.failure?.error??null}
      onChange=${(w,v)=>i(k=>k&&{...k,[w]:v})}
      onSubmit=${()=>u?$.submit():void 0}
    />`}var nx=[{key:"tabla",label:"Tabla",render:e=>a`<${We} to=${`/entradas/${e.id}`} title=${e.nombre} id=${e.id} />`},{key:"clase",label:"Clase",nowrap:!0,render:e=>e.clase},{key:"prefijo",label:"Prefijo",nowrap:!0,render:e=>e.prefijo?a`<code>${e.prefijo}</code>`:"—"},{key:"columnas",label:"Columnas",nowrap:!0,render:e=>String(e.columnas)},{key:"descripcion",label:"Descripción",nowrap:!0,render:e=>e.descripcion?"Escrita":"Pendiente"},{key:"nombrada",label:"La nombran",nowrap:!0,render:e=>e.nombrada_por?Y(e.nombrada_por,"entrada","entradas"):"—"}];function eg({tables:e,empty:o="Ninguna tabla con esos filtros."}){return a`<${de} caption="Tablas del mapa" columns=${nx} rows=${e} rowKey=${r=>r.id} empty=${o} />`}var og={q:"",prefijo:"",sinDescripcion:!1};function rg(e,o,r){let t=new URLSearchParams({limit:String(50)});return r&&t.set("cursor",String(r)),o.q.trim()&&t.set("q",o.q.trim()),o.prefijo&&t.set("prefijo",o.prefijo),o.sinDescripcion&&t.set("sin_descripcion","true"),`/projects/${e}/database/tables?${t}`}function ys(e,{simular:o,reemplaza:r=""}){let t=new URLSearchParams;o&&t.set("simular","true"),r.trim()&&t.set("reemplazar_esquema",r.trim());let n=t.toString();return n?`/projects/${e}/database/import?${n}`:`/projects/${e}/database/import`}function tg(e){return[{label:"Esquema",value:e.reemplaza?`${e.esquema} (reemplaza a ${e.reemplaza})`:e.esquema},{label:"Tablas y vistas del archivo",value:String(e.tablas)},{label:"Nuevas",value:String(e.nuevas.length)},{label:"Cambiadas",value:String(e.cambiadas.length)},{label:"Quedan obsoletas",value:String(e.obsoletas.length)},{label:"Sin cambios",value:String(e.sin_cambios)},{label:"Descripciones escritas a mano que se conservan",value:String(e.descripciones_conservadas)},{label:"Comentarios omitidos por parecer un secreto",value:String(e.comentarios_omitidos.length)}]}function ag({code:e,admin:o}){let r=T(`/projects/${e}/database`),[t,n]=b(og),[i,s]=b(""),[l,c]=b(0),p=!!r.data?.tablas,d=T(p?rg(e,t,l):null);qo(d.data?.total,l,50,c);let m=$=>{n($),c(0)},g=$=>{$.preventDefault(),m({...t,q:i.trim()})},u=()=>{r.reload(),d.reload()},f=r.data,h=[{value:"",label:"Todos"},...(d.data?.prefijos??[]).map($=>({value:$.prefijo,label:`${$.prefijo} (${$.tablas})`}))];return a`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    ${r.error?a`<${R} ...${r.error} onRetry=${r.reload} />`:null}
    ${f?a`<${ix} summary=${f} />`:r.loading?a`<${F} label="Cargando el mapa de la base de datos" />`:null}
    ${p?a`<form class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="search" aria-label="Buscar tablas" onSubmit=${g}>
              <${x} id="bd-q" label="Nombre">
                <${q} id="bd-q" type="search" value=${i} onInput=${s} placeholder="vts_turno" maxLength=${100} autocomplete="off" />
              <//>
              <${x} id="bd-prefijo" label="Prefijo">
                <${V} id="bd-prefijo" value=${t.prefijo} onChange=${$=>m({...t,prefijo:$})} options=${h} />
              <//>
              <${Ne}
                id="bd-sin-descripcion"
                checked=${t.sinDescripcion}
                onChange=${$=>m({...t,sinDescripcion:$})}
                label="Solo las que no tienen descripción"
              />
              <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} type="submit">Buscar<//></div>
            </form>
            <p class="text-suave text-nota group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
              Primero van las tablas que alguna entrada nombra, porque describirlas ayuda a las búsquedas. La descripción y las notas se
              escriben en la página de cada tabla; sus columnas, claves y relaciones vienen de la base y se actualizan al importar.
            </p>
            ${d.error?a`<${R} ...${d.error} onRetry=${d.reload} />`:null}
            ${d.data?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${Y(d.data.total,"tabla","tablas")}</p>
                    <${eg} tables=${d.data.tablas} />
                    ${d.data.total>50?a`<${co} offset=${l} limit=${50} total=${d.data.total} busy=${d.loading} onChange=${c} />`:null}`:d.loading?a`<${F} label="Cargando las tablas" />`:null}`:null}
    ${o?a`<${sx} code=${e} current=${f?.esquema??null} onImported=${u} />`:null}
  </div>`}function ix({summary:e}){return e.tablas?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="bd-resumen">
    <${D} level=${2} id="bd-resumen">Mapa de la base de datos<//>
    <${_e}
      items=${[{label:"Esquema de referencia",value:a`<code>${e.esquema}</code>`},{label:"Última importación con cambios",value:se(e.generado_en??void 0)},{label:"Tablas y vistas en uso",value:String(e.tablas)},{label:"Con descripción",value:zo(e.con_descripcion,e.tablas)},{label:"Nombradas por alguna entrada",value:String(e.nombradas)}]}
    />
  </section>`:a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="bd-sin-mapa">
      <${D} level=${2} id="bd-sin-mapa">Este proyecto todavía no tiene el mapa de su base de datos<//>
      <p>
        Quien tenga acceso de solo lectura a la base de desarrollo lo extrae en su máquina con <code>kb bd extraer</code> (la contraseña va
        en la variable <code>KB_BD_PASSWORD</code>), y el administrador sube aquí el archivo que escribe. El usuario de solo lectura lo
        entrega el administrador de la base de datos.
      </p>
    </section>`}function sx({code:e,current:o,onImported:r}){let[t,n]=b(null),[i,s]=b(""),[l,c]=b(null),p=rr(),d=no(p.busy,p.delivered?$t:gt),m=()=>{c(null),p.clear()},g=async()=>{if(!t)return;let f=await p.send(ys(e,{simular:!0,reemplaza:i}),t);f&&c(f)},u=async()=>{if(!t||!l)return;let f=await p.send(ys(e,{simular:!1,reemplaza:i}),t);f&&(d(),U({kind:"ok",title:"Mapa importado",detail:f.commit?`Commit ${$e(f.commit)}.`:"No había cambios: no se hizo ningún commit."}),n(null),s(""),c(null),r())};return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="bd-importar">
    <${D} level=${2} id="bd-importar">Importar una extracción<//>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Suba el archivo JSON que escribe <code>kb bd extraer</code>. Primero se ve qué cambiaría; al importar, todo va en un solo commit, y
      la descripción y las notas que escribieron las personas se conservan.
    </p>
    <${Oo}
      id="bd-archivo"
      label="Archivo del modelo"
      file=${t}
      onChange=${f=>{n(f),m()}}
      accept=".json"
      hint="El archivo que escribe kb bd extraer."
      disabled=${p.busy}
    />
    <${x}
      id="bd-reemplaza"
      label="Esquema que reemplaza (opcional)"
      hint=${`Solo si el archivo es de una copia más nueva de la base, con otro nombre${o?`: escriba ${o}`:""}.`}
    >
      <${q}
        id="bd-reemplaza"
        value=${i}
        onInput=${f=>{s(f),m()}}
        maxLength=${64}
        autocomplete="off"
        describedBy="bd-reemplaza-hint"
      />
    <//>
    <${er} id="bd-progreso" progress=${p.progress} failure=${p.failure} />
    ${l?a`<${_e} items=${tg(l)} />`:null}
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} variant=${l?"secondary":"primary"} busy=${p.busy&&!l} disabled=${!t} onClick=${g}>Ver qué cambiaría<//>
      ${l?a`<${_} busy=${p.busy} onClick=${u}>Importar<//>`:null}
    </div>
  </section>`}function ng({initial:e,initialRevision:o,interval:r,profiles:t,busy:n,error:i,onSubmit:s}){let[l,c]=b(e),[p,d]=b(o),[m,g]=b({}),[u,f]=b(void 0),h=ke(),$=(C,y)=>{c(E=>E.map((B,M)=>M===C?{...B,...y}:B)),g(E=>{if(!E[C])return E;let{[C]:B,...M}=E;return M})},w=C=>{if(C.preventDefault(),n)return;let y=qa(p);if(f(y),y){h("grafo-revision-minutos");return}let E=Ac(l);g(E);let B=Object.keys(E)[0];B===void 0?s({rows:l,revision:p}):h(`grafo-${B}-${E[Number(B)]?.rama?"rama":"excluir"}`)},v=Object.entries(ft).map(([C,y])=>({value:C,label:y})),k=Object.entries(Da).map(([C,y])=>({value:C,label:y}));return a`<form class="grid gap-4 max-w-none p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${w} noValidate>
    ${i?a`<${R} ...${i} />`:null}
    <fieldset class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo>
      <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">Cuándo se revisa</legend>
      <${x}
        id="grafo-revision-modo"
        label="Revisión"
        hint="El constructor pregunta a GitLab si cambió algo y construye solo lo que cambió. Siempre puede pedirse «Actualizar» a mano."
      >
        <${V}
          id="grafo-revision-modo"
          value=${p.modo}
          options=${k}
          onChange=${C=>{d(y=>({...y,modo:C})),f(void 0)}}
          describedBy="grafo-revision-modo-hint"
        />
      <//>
      ${p.modo==="periodica"?a`<${x} id="grafo-revision-minutos" label="Cada cuántos minutos" hint=${`Vacío: los ${r} min del constructor.`} error=${u}>
              <${q}
                id="grafo-revision-minutos"
                type="number"
                min="1"
                max="1440"
                value=${p.minutos}
                placeholder=${String(r)}
                onInput=${C=>{d(y=>({...y,minutos:C})),f(void 0)}}
                invalid=${!!u}
                describedBy=${`grafo-revision-minutos-hint${u?" grafo-revision-minutos-error":""}`}
              />
            <//>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">El constructor no lo mira por su cuenta: solo cuando alguien aprieta «Actualizar» o «Reconstruir de cero».</p>`}
    </fieldset>
    ${l.map((C,y)=>{let E=`grafo-${y}`,B=t[C.perfil]??[];return a`<fieldset key=${C.repositorio} class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo>
        <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">${No(C.repositorio)}</legend>
        <${Ne}
          id=${`${E}-activo`}
          checked=${C.activo}
          onChange=${M=>$(y,{activo:M})}
          label="Graficar este repositorio"
        />
        <${x}
          id=${`${E}-rama`}
          label="Rama"
          hint=${`Vacía: ${C.rama_efectiva??"la rama por omisión del repositorio"}.`}
          error=${m[y]?.rama}
        >
          <${q}
            id=${`${E}-rama`}
            value=${C.rama}
            placeholder=${C.rama_efectiva??""}
            onInput=${M=>$(y,{rama:M})}
            invalid=${!!m[y]?.rama}
            describedBy=${`${E}-rama-hint${m[y]?.rama?` ${E}-rama-error`:""}`}
          />
        <//>
        <${x}
          id=${`${E}-perfil`}
          label="Perfil"
          hint=${B.length?`Deja fuera: ${B.join(", ")}`:"No deja fuera nada por sí solo: valen las exclusiones extra."}
        >
          <${V}
            id=${`${E}-perfil`}
            value=${C.perfil}
            options=${v}
            onChange=${M=>$(y,{perfil:M})}
            describedBy=${`${E}-perfil-hint`}
          />
        <//>
        <${x} id=${`${E}-excluir`} label="Exclusiones extra" hint="Una por línea, como en un .graphifyignore." error=${m[y]?.excluir}>
          <${ie}
            id=${`${E}-excluir`}
            value=${C.excluir}
            rows=${3}
            code
            onInput=${M=>$(y,{excluir:M})}
            invalid=${!!m[y]?.excluir}
            describedBy=${`${E}-excluir-hint${m[y]?.excluir?` ${E}-excluir-error`:""}`}
          />
        <//>
      </fieldset>`})}
    <div class="group/actions flex flex-wrap items-center gap-2 justify-end group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${n}>Guardar<//>
    </div>
  </form>`}var Gr=[{paso:1,label:"Repositorios"},{paso:2,label:"Rama"},{paso:3,label:"Qué entra en el grafo"},{paso:4,label:"Revisar y construir"},{paso:5,label:"Contratos"},{paso:6,label:"Probar"}],lx=/^https:\/\/[^\s/?#@]+(?:\/[^\s/?#@]+)+$/i,dx=/^[a-z0-9][a-z0-9._-]{0,99}$/;function Vo(e){return e.trim().toLowerCase().replace(/^[a-z+]+:\/\//,"").replace(/^[^@/]+@/,"").replace(/\/+$/,"").replace(/\.git$/,"").replace(/^([^/:]+):\d+\//,"$1/").replace(":","/")}function px(e){return Vo(e).split("/").pop()??""}function lg(e){let o=!e.repos.some(r=>r.configurado);return e.repos.map(r=>({repositorio:r.repositorio,nombre:r.nombre,nuevo:!1,configurado:r.configurado,marcado:o||r.activo,rama:r.rama??r.rama_efectiva??"",perfil:r.perfil,excluir:(r.excluir??[]).join(`
`),credencial:r.credencial,...r.grafo?{grafo:r.grafo}:{}}))}function dg(e,o){let r=o.trim();if(!lx.test(r))return{error:"Pegue la dirección https del repositorio, como https://gitlab.viamatica.com/grupo/repositorio.git"};let t=px(r);return dx.test(t)?e.some(n=>Vo(n.repositorio)===Vo(r))?{error:"Ese repositorio ya está en la lista."}:{rows:[...e,{repositorio:r,nombre:t,nuevo:!0,configurado:!1,marcado:!0,rama:"",perfil:"node-ts",excluir:"",credencial:null}]}:{error:`El nombre ${t} no sirve: use minúsculas, números, puntos, guiones o guiones bajos.`}}var ig={responde:{label:"GitLab responde",tone:"ok"},sin_rama:{label:"GitLab responde; la rama no existe: elíjala en el paso 2",tone:"info"},sin_credencial:{label:"Sin credencial para su grupo",tone:"danger"},rechazada:{label:"GitLab rechazó la credencial",tone:"danger"},sin_respuesta:{label:"GitLab no responde",tone:"warn"}};function ws(e){return Object.hasOwn(ig,e)?ig[e]:{label:e,tone:"neutral"}}function cx(e){return e.probe?.estado==="responde"||e.probe?.estado==="sin_rama"}function pg(e){let o=e.filter(n=>n.marcado);if(!o.length)return"Marque al menos un repositorio.";let r=o.filter(n=>!n.probe);if(r.length)return`Toque «Probar GitLab» para comprobar que el servidor llega a ${r.map(n=>n.nombre).join(", ")}.`;let t=o.find(n=>!cx(n));return t?`${t.nombre}: ${ws(t.probe?.estado??"").label}.`:void 0}function cg(e){let o=e.filter(r=>r.marcado&&!(r.ramas?.ramas.includes(r.rama)??!1));return o.length?`Elija la rama de ${o.map(r=>r.nombre).join(", ")}.`:void 0}function Mo(e){return e.split(`
`).map(o=>o.trim()).filter(Boolean)}var sg=200;function Rt(e){let o=Mo(e);if(o.length>sg)return`Hasta ${sg} líneas.`;if(o.some(r=>r.length>300))return"Cada línea, hasta 300 caracteres.";if(o.some(r=>/[\u0000-\u001f\u007f]/.test(r)))return"Sin caracteres de control."}var ug=1200;function Tt(e){return JSON.stringify([e.rama,e.perfil,Mo(e.excluir)])}function mg(e){return e.find(o=>o.marcado&&o.preview&&o.pedido_de!==Tt(o)&&!Rt(o.excluir))}function fg(e){let o=e.find(r=>r.marcado&&Rt(r.excluir));return o?`${o.nombre}: ${Rt(o.excluir)}`:void 0}function yr(e){return`${new Intl.NumberFormat("es",{maximumFractionDigits:1}).format(e/1024/1024)} MB`}function gg(e){let o=e.terceros.map(r=>`Entrarían ${r.archivos} archivos de ${r.patron}: casi siempre es código de terceros.`);return e.bytes_estimados>=e.tope_bytes*.8&&o.push(`El grafo pesaría unos ${yr(e.bytes_estimados)}, cerca del tope de ${yr(e.tope_bytes)}: sume exclusiones.`),e.entran||o.push("No entra ningún archivo de código: revise el perfil y las exclusiones."),o}function $g(e){return`${e} ${e===1?"exclusión extra":"exclusiones extra"}`}function bg(e,o){if(e.nuevo)return["nuevo en la ficha"];if(!o?.configurado)return e.marcado?["empieza a graficarse"]:[];if(!e.marcado)return o.activo?["deja de graficarse"]:[];let r=o.activo?[]:["vuelve a graficarse"],t=o.rama??o.rama_efectiva??"";e.rama!==t&&r.push(`rama: ${t||"la de GitLab por omisión"} → ${e.rama}`),e.perfil!==o.perfil&&r.push(`perfil: ${o.perfil} → ${e.perfil}`);let n=o.excluir??[],i=Mo(e.excluir);return n.join(`
`)!==i.join(`
`)&&r.push(`exclusiones extra: ${n.length} → ${i.length}`),r.length?r:["sin cambios"]}function vg(e,o){return e!==void 0?`La última construcción tardó ${Ra(e)}.`:`Primera construcción${o===void 0?"":`, con ${o} archivos de código`}: de unos minutos a casi una hora en un repositorio grande.`}function hg(e){return e.some(o=>o.marcado&&!o.grafo)?"esta_noche":"ahora"}function _g(e){return e.filter(o=>o.marcado).length>=2}function yg(e,o,r){let t={};for(let i of e){if(!i.marcado&&!i.configurado)continue;let s=Mo(i.excluir);t[i.repositorio]={activo:i.marcado,...i.rama?{rama:i.rama}:{},perfil:i.perfil,...s.length?{excluir:s}:{}}}let n=e.filter(i=>i.nuevo&&i.marcado).map(i=>i.repositorio);return{paso:4,...n.length?{nuevos:n}:{},repos:t,revision:o,construir:r}}var En={HTTP_CALL:"Llamada HTTP",EVENT:"Evento",QUEUE:"Cola de mensajes",SHARED_DB:"Tabla compartida"};function xg(e){let o={};return e.desde?.nodo||(o.desde="Elija el nodo de origen entre los que encuentra la búsqueda."),e.hacia?.nodo||(o.hacia="Elija el nodo de destino entre los que encuentra la búsqueda."),Object.hasOwn(En,e.relacion)||(o.relacion="Elija la relación."),e.nota.trim().length>200&&(o.nota="Hasta 200 caracteres."),!o.desde&&!o.hacia&&e.desde?.repo===e.hacia?.repo&&e.desde?.nodo===e.hacia?.nodo&&(o.hacia="El destino es el mismo nodo que el origen."),o}function wg(e,o){return{paso:5,contratos:{...e??{},manuales:o}}}function ks(e){let[o]=e;return o?{source:`${o.desde.repo}::${o.desde.nodo}`,target:`${o.hacia.repo}::${o.hacia.nodo}`}:void 0}var kg="/kb:contexto <la tarea>";function Eg({rows:e,loading:o,onChange:r}){let t=e.filter(s=>s.marcado),n=(s,l)=>r(e.map(c=>c.repositorio===s?{...c,rama:l}:c)),i=s=>r(e.map(l=>l.marcado&&l.ramas?.ramas.includes(s)?{...l,rama:s}:l));return a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Las ramas salen de GitLab. Viene elegida development cuando el repositorio la tiene; si no, la que GitLab usa por omisión.</p>
    ${o?a`<${F} label="Preguntando las ramas a GitLab" />`:null}
    ${t.map((s,l)=>{let c=`asistente-rama-${l}`,p=(s.ramas?.ramas??[]).map(d=>({value:d,label:d===s.ramas?.por_omision?`${d} (la de GitLab por omisión)`:d}));return a`<${x} key=${s.repositorio} id=${c} label=${s.nombre} hint=${s.ramas?`${s.ramas.ramas.length} ramas en GitLab`:"Todavía sin ramas"}>
        <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${V}
            id=${c}
            value=${s.rama}
            options=${s.ramas?.ramas.includes(s.rama)?p:[{value:"",label:"Elija una rama"},...p]}
            onChange=${d=>n(s.repositorio,d)}
            disabled=${!s.ramas}
            describedBy=${`${c}-hint`}
          />
          ${t.length>1&&s.rama?a`<${_} variant="ghost" size="sm" onClick=${()=>i(s.rama)}>Usar ${s.rama} en todos los que la tengan<//>`:null}
        </div>
      <//>`})}
  </div>`}function Sg({rows:e,busy:o,builderOn:r,error:t,onChange:n,onPreview:i}){let s=e.filter($=>$.marcado),[l,c]=b(s[0]?.repositorio??""),p=s.find($=>$.repositorio===l)??s[0];if(!p)return null;let d=$=>n(e.map(w=>w.repositorio===p.repositorio?{...w,...$}:w)),m=Rt(p.excluir),g=p.preview,u=g?.ignore_propio?.filter($=>!Mo(p.excluir).includes($))??[],f=Object.entries(ft).map(([$,w])=>({value:$,label:w})),h=[{key:"ruta",label:"Carpeta",render:$=>a`<code>${$.ruta}</code>`},{key:"entran",label:"Entran",nowrap:!0,render:$=>String($.entran)},{key:"salen",label:"Quedan afuera",nowrap:!0,render:$=>String($.salen)},{key:"ejemplos",label:"Ejemplos",render:$=>a`${$.ejemplos.entran.map(w=>a`<span key=${w} class="block text-nota text-tenue">entra: ${w}</span>`)}
        ${$.ejemplos.salen.map(w=>a`<span key=${w} class="block text-nota text-tenue">afuera: ${w}</span>`)}`}];return a`<${fo}
    id="asistente-ignore"
    label="Repositorios marcados"
    tabs=${s.map($=>({key:$.repositorio,label:$.nombre}))}
    current=${p.repositorio}
    onChange=${c}
  >
    <div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
      <${x}
        id="asistente-perfil"
        label="Perfil"
        hint=${g&&g.perfil_detectado!==p.perfil?`Por sus archivos, el sugerido es «${ft[g.perfil_detectado]}».`:"El perfil deja afuera lo de terceros de cada tipo de proyecto."}
      >
        <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${V}
            id="asistente-perfil"
            value=${p.perfil}
            options=${f}
            onChange=${$=>d({perfil:$})}
            describedBy="asistente-perfil-hint"
          />
          ${g&&g.perfil_detectado!==p.perfil?a`<${_} variant="ghost" size="sm" onClick=${()=>d({perfil:g.perfil_detectado})}>Usar el sugerido<//>`:null}
        </div>
      <//>
      <${x} id="asistente-excluir" label="Exclusiones extra" hint="Una por línea, como en un .graphifyignore; se suman a las del perfil." error=${m}>
        <${ie}
          id="asistente-excluir"
          value=${p.excluir}
          rows=${4}
          code
          onInput=${$=>d({excluir:$})}
          invalid=${!!m}
          describedBy=${`asistente-excluir-hint${m?" asistente-excluir-error":""}`}
        />
      <//>
      ${u.length?a`<div class="text-nota">
              <p>El repositorio trae su propio .graphifyignore, que el constructor no usa si no lo suma:</p>
              <pre class="max-h-80 overflow-y-auto"><code>${u.join(`
`)}</code></pre>
              <${_} variant="secondary" size="sm" onClick=${()=>d({excluir:[...Mo(p.excluir),...u].join(`
`)})}>Sumar estas líneas<//>
            </div>`:null}
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${_} variant="secondary" busy=${o} disabled=${!r||!!m} onClick=${()=>i(p)}>Calcular la vista previa<//>
      </div>
      ${r&&g&&!m&&p.preview_de!==Tt(p)?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" role="status">La vista previa es de antes del último cambio: se recalcula en un momento.</p>`:null}
      ${t?a`<${R} ...${t} />`:null}
      ${g?a`<div class="grid overflow-hidden border rounded-lg border-linea bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(max(10rem,_25%),_1fr))] [&:has(>_:only-child)]:w-fit [&:has(>_:only-child)]:[grid-template-columns:minmax(12rem,_max-content)]">
                <${qe} label="Archivos de código" value=${g.codigo} hint=${`de ${g.archivos} en la rama ${g.rama}`} />
                <${qe} label="Entran al grafo" value=${g.entran} tone=${g.entran?"ok":"danger"} />
                <${qe} label="Quedan afuera" value=${g.salen} />
                <${qe}
                  label="Tamaño estimado"
                  value=${yr(g.bytes_estimados)}
                  hint=${`tope ${yr(g.tope_bytes)}`}
                  tone=${g.bytes_estimados>=g.tope_bytes*.8?"warn":"neutral"}
                />
              </div>
              ${gg(g).map($=>a`<p key=${$}><${W} tone="warn" dot>Atención<//> ${$}</p>`)}
              <${de} caption="Qué entra en el grafo, por carpeta" columns=${h} rows=${g.carpetas} rowKey=${$=>$.ruta} empty="La rama no tiene archivos de código." />`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">La vista previa cuenta los archivos de la rama sin construir nada: tarda unos segundos, o un par de minutos en un repositorio grande.</p>`}
    </div>
  <//>`}function Cg({id:e,label:o,code:r,repos:t,value:n,error:i,onChange:s}){let[l,c]=b(n?.repo??t[0]??""),[p,d]=b(""),[m,g]=b([]),[u,f]=b(!1),[h,$]=b(void 0),w=async()=>{if(p.trim()){f(!0),$(void 0);try{let v=new URLSearchParams({project:r,repo:l,q:p.trim()}),k=await I.get(`/graphs/nodes?${v}`);g(k.nodos),k.nodos.length||$("Ningún nodo de ese grafo coincide: pruebe con otro nombre.")}catch(v){$(De(v).detail??De(v).title)}finally{f(!1)}}};return a`<fieldset class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo>
    <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">${o}</legend>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <label class="sr-only" for=${`${e}-repo`}>${o}: repositorio</label>
      <${V}
        id=${`${e}-repo`}
        value=${l}
        options=${t.map(v=>({value:v,label:v}))}
        onChange=${v=>{c(v),g([]),s(void 0)}}
      />
      <label class="sr-only" for=${`${e}-buscar`}>${o}: nombre del nodo</label>
      <${q}
        id=${`${e}-buscar`}
        value=${p}
        onInput=${d}
        placeholder="Nombre de una clase, función o archivo"
        invalid=${!!i}
        describedBy=${i?`${e}-error`:void 0}
      />
      <${_} variant="secondary" size="sm" busy=${u} disabled=${!p.trim()} onClick=${w}>Buscar<//>
    </div>
    ${n?a`<p>Elegido: <code>${n.repo}::${n.nodo}</code>${n.label?a` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">(${n.label})</span>`:null}</p>`:null}
    ${i?a`<p id=${`${e}-error`} class="text-nota font-medium text-error animate-cae">${i}</p>`:null}
    ${h?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${h}</p>`:null}
    ${m.length?a`<ul class="grid gap-1 p-0 list-none">
            ${m.map(v=>a`<li key=${v.id}>
                <${_} variant="ghost" size="sm" onClick=${()=>s({repo:l,nodo:v.id,label:v.label})}>${v.label}<//>
                <span class="block text-nota text-tenue">${v.archivo}${v.linea?`:${v.linea.replace(/^L/,"")}`:""}</span>
              </li>`)}
          </ul>`:null}
  </fieldset>`}function Ag({code:e,repos:o,manuales:r,onChange:t}){let[n,i]=b(void 0),[s,l]=b(void 0),[c,p]=b("QUEUE"),[d,m]=b(""),[g,u]=b({}),[f,h]=b(0),$=()=>{let v=xg({...n?{desde:n}:{},...s?{hacia:s}:{},relacion:c,nota:d});if(u(v),Object.keys(v).length||!n||!s)return;let k={desde:{repo:n.repo,nodo:n.nodo},hacia:{repo:s.repo,nodo:s.nodo},relacion:c,...d.trim()?{nota:d.trim()}:{}};t([...r,k]),i(void 0),l(void 0),m(""),h(C=>C+1)},w=Object.entries(En).map(([v,k])=>({value:v,label:k}));return a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    ${r.length?a`<ul class="grid gap-1 p-0 list-none">
            ${r.map((v,k)=>a`<li key=${`${v.desde.repo}::${v.desde.nodo}->${v.hacia.repo}::${v.hacia.nodo}:${v.relacion}`}>
                <code>${v.desde.repo}::${v.desde.nodo}</code> → <code>${v.hacia.repo}::${v.hacia.nodo}</code>
                <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota"> (${En[v.relacion]}${v.nota?`: ${v.nota}`:""})</span>
                <${_} variant="ghost" size="sm" onClick=${()=>t(r.filter((C,y)=>y!==k))}>Quitar<//>
              </li>`)}
          </ul>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Todavía no hay contratos a mano.</p>`}
    <div key=${f} class="group/grid grid items-start gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(19rem,_100%),_1fr))]">
      <${Cg} id="contrato-desde" label="Desde" code=${e} repos=${o} value=${n} error=${g.desde} onChange=${i} />
      <${Cg} id="contrato-hacia" label="Hacia" code=${e} repos=${o} value=${s} error=${g.hacia} onChange=${l} />
    </div>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${x} id="contrato-relacion" label="Relación" error=${g.relacion}>
        <${V} id="contrato-relacion" value=${c} options=${w} onChange=${p} />
      <//>
      <${x} id="contrato-nota" label="Nota (opcional)" error=${g.nota}>
        <${q} id="contrato-nota" value=${d} onInput=${m} maxLength=${200} placeholder="por ejemplo: cola de pedidos" />
      <//>
    </div>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} variant="secondary" onClick=${$}>Agregar el contrato<//>
    </div>
  </div>`}function Rg({rows:e,busy:o,builderOn:r,onChange:t,onProbe:n}){let[i,s]=b(""),[l,c]=b(void 0),p=()=>{let m=dg(e,i);if("error"in m){c(m.error);return}c(void 0),s(""),t(m.rows)},d=(m,g)=>t(e.map((u,f)=>f===m?{...u,marcado:g}:u));return a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Marque los repositorios que el constructor va a graficar. «Probar GitLab» comprueba, con la credencial del grupo de cada
      uno, que GitLab responde; sin eso no se puede seguir.
    </p>
    <ul class="grid gap-1 p-0 list-none">
      ${e.map((m,g)=>{let u=m.probe?ws(m.probe.estado):void 0;return a`<li key=${m.repositorio} class="grid gap-1 py-2 border-b border-linea last:border-0">
          <${Ne} id=${`asistente-repo-${g}`} checked=${m.marcado} onChange=${f=>d(g,f)} label=${m.nombre} />
          <span class="block text-nota text-tenue">${m.repositorio}${m.nuevo?" · nuevo: se suma a la ficha al guardar":""}</span>
          <span class="block text-nota text-tenue">${m.credencial?`credencial de ${m.credencial}`:"sin credencial del panel que lo cubra"}</span>
          ${u?a`<span><${W} tone=${u.tone} dot>${u.label}<//>${m.probe?.estado==="sin_credencial"||m.probe?.estado==="rechazada"?a` <${K} to="/grafos?pestana=credenciales">Cargar o reemplazar la credencial<//>`:null}</span>
                ${m.probe?.mensaje&&m.probe.estado!=="responde"?a`<span class="block text-nota text-tenue">${m.probe.mensaje}</span>`:null}`:null}
        </li>`})}
    </ul>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} variant="secondary" busy=${o} disabled=${!r||!e.some(m=>m.marcado)} onClick=${n}>Probar GitLab<//>
    </div>
    <${x} id="asistente-nuevo" label="Agregar un repositorio" hint="Su dirección https; se suma a la ficha del proyecto al guardar." error=${l}>
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${q}
          id="asistente-nuevo"
          value=${i}
          onInput=${m=>{s(m),c(void 0)}}
          placeholder="https://gitlab.viamatica.com/grupo/repositorio.git"
          invalid=${!!l}
          describedBy=${`asistente-nuevo-hint${l?" asistente-nuevo-error":""}`}
        />
        <${_} variant="secondary" disabled=${!i.trim()} onClick=${p}>Agregar<//>
      </div>
    <//>
  </div>`}function Tg({current:e,reached:o,skip:r=[],onOpen:t}){return a`<ol class="flex flex-wrap gap-1.5 p-0 list-none" aria-label="Pasos del asistente">
    ${Gr.filter(n=>!r.includes(n.paso)).map(n=>{let i=n.paso===e?"actual":n.paso<=o?"hecho":"pendiente",s=`${n.paso}. ${n.label}`;return a`<li key=${n.paso} class=${i==="actual"?"px-2.5 py-1 border rounded-lg border-accion bg-accion-tenue font-semibold":i==="pendiente"?"px-2.5 py-1 border rounded-lg border-linea bg-superficie text-suave":"px-2.5 py-1 border rounded-lg border-linea bg-superficie"}>
        ${i==="hecho"?a`<${_} variant="ghost" size="sm" onClick=${()=>t(n.paso)}>${s}<//>`:a`<span aria-current=${i==="actual"?"step":void 0}>${s}</span>`}
      </li>`})}
  </ol>`}var Lg=75e3,ux=11*6e4;function mx(e){let{title:o,detail:r,problems:t,requestId:n}=De(e);return{title:o,...r?{detail:r}:{},...t?.length?{problems:t}:{},...n?{requestId:n}:{}}}function Pg({code:e,onClose:o,onOpenContracts:r}){let t=T(`/graphs/wizard/${e}`);return t.error?a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${R} ...${t.error} onRetry=${t.reload} />
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} variant="ghost" onClick=${o}>Cerrar el asistente<//></div>
    </section>`:t.data?a`<${fx} code=${e} view=${t.data} onClose=${o} onOpenContracts=${r} />`:a`<${F} label="Abriendo el asistente" />`}function fx({code:e,view:o,onClose:r,onOpenContracts:t}){let[n,i]=b(()=>lg(o)),[s,l]=b(()=>Math.min(Math.max(o.paso,1),6)),[c,p]=b(o.paso),[d,m]=b(void 0),[g,u]=b(null),[f,h]=b(void 0),[$,w]=b(()=>Ia(o.revision)),[v,k]=b(void 0),C=v??hg(n),[y,E]=b(o.paso>=4),[B,M]=b(o.contratos?.manuales??[]),[O,L]=b(void 0),[Q,S]=b(""),[A,P]=b(void 0),[X,pe]=b(()=>ks(o.contratos?.manuales??[])??{source:"",target:""}),[z,ae]=b(void 0),ee=o.constructor.corre,le=n.filter(H=>H.marcado),N=new Map(o.repos.map(H=>[H.repositorio,H])),ne=_g(n),Ee=T(s>=4?"/graphs":null),Le=Ee.data?.grafos.filter(H=>H.proyecto===e)??[];nr(s===4&&y&&Dr(Ee.data&&{...Ee.data,grafos:Le},void 0),Ee.reload,15e3);let Se=[...new Set(Le.filter(H=>H.grafo&&H.repo!=="_contratos").map(H=>H.repo))],ze=async(H,fe)=>{m(H),u(null);try{await fe()}catch(je){u(mx(je))}finally{m(void 0)}},Ge=H=>{i(H),h(void 0)},Eo=()=>ze("probar",async()=>{let H=await I.post(`/graphs/wizard/${e}/repos/test`,{repositorios:le.map(je=>je.repositorio)},{timeoutMs:Lg}),fe=new Map(H.resultados.map(je=>[Vo(je.repositorio),je]));Ge(n.map(je=>fe.has(Vo(je.repositorio))?{...je,probe:fe.get(Vo(je.repositorio))}:je))});G(()=>{if(s!==2||!ee)return;let H=n.filter(fe=>fe.marcado&&!fe.ramas);H.length&&ze("ramas",async()=>{let fe=await Promise.all(H.map(async so=>{let uo=new URLSearchParams({repositorio:so.repositorio});return await I.get(`/graphs/wizard/${e}/branches?${uo}`,{timeoutMs:Lg})})),je=new Map(fe.map(so=>[Vo(so.repositorio),so]));i(so=>so.map(uo=>{let jo=je.get(Vo(uo.repositorio));return jo?{...uo,ramas:jo,rama:jo.ramas.includes(uo.rama)?uo.rama:jo.sugerida??""}:uo}))})},[s]);let oo=H=>{let fe=Tt(H);return i(je=>je.map(so=>so.repositorio===H.repositorio?{...so,pedido_de:fe}:so)),ze(`vista:${H.repositorio}`,async()=>{let je=await I.post(`/graphs/wizard/${e}/preview`,{repositorio:H.repositorio,rama:H.rama,perfil:H.perfil,excluir:Mo(H.excluir)},{timeoutMs:ux});i(so=>so.map(uo=>uo.repositorio===H.repositorio?{...uo,preview:je,preview_de:fe}:uo))})};G(()=>{if(s!==3||!ee||d)return;let H=mg(n);if(!H)return;let fe=setTimeout(()=>{oo(H)},ug);return()=>clearTimeout(fe)},[s,n,d]);let j=()=>ze("guardar",async()=>{await I.put(`/graphs/wizard/${e}`,yg(n,Ba($),C)),E(!0),p(H=>Math.max(H,4)),i(H=>H.map(fe=>({...fe,nuevo:!1,configurado:fe.configurado||fe.marcado}))),U({kind:"ok",title:"Configuración guardada",detail:C==="ahora"?"El constructor empieza en su próximo minuto.":`El constructor construye de ${o.ventana.desde} a ${o.ventana.hasta}.`}),Ee.reload()});G(()=>{s===5&&ze("contratos",async()=>{L(await I.post("/graphs/contracts/preview",{project:e}))})},[s]);let ve=()=>ze("guardar-contratos",async()=>{await I.put(`/graphs/wizard/${e}`,wg(o.contratos,B)),U({kind:"ok",title:"Contratos guardados",detail:"El constructor rearma la capa en su próximo minuto."}),pe(H=>H.source.trim()||H.target.trim()?H:ks(B)??H),p(H=>Math.max(H,5)),l(6)}),te=()=>ze("consultar",async()=>{let H=await I.post("/graphs/query",{project:e,query:Q.trim()});P(H.texto)}),he=()=>ze("camino",async()=>{let H=await I.post("/graphs/path",{project:e,source:X.source.trim(),target:X.target.trim()});ae(H.texto)}),ro=()=>ze("terminar",async()=>{await I.put(`/graphs/wizard/${e}`,{paso:6}),r()}),Ke=H=>H+1===5&&!ne?6:H+1,Ro=H=>H-1===5&&!ne?4:H-1,To=()=>{let H=s===1?pg(n):s===2?cg(n):s===3?fg(n):void 0;if(h(H),H)return;let fe=Ke(s);p(je=>Math.max(je,fe)),l(fe)},xr=H=>{h(void 0),l(H)},wr=qa($);return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="asistente-titulo">
    <div class="group/actions flex flex-wrap items-center gap-2 justify-between group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${D} level=${2} id="asistente-titulo">Configurar paso a paso<//>
      <${_} variant="ghost" size="sm" onClick=${r}>Cerrar el asistente<//>
    </div>
    <${Tg} current=${s} reached=${c} skip=${ne?[]:[5]} onOpen=${xr} />
    ${ee?null:a`<p class="text-nota">
            <${W} tone="warn" dot>Constructor apagado<//> El asistente le pregunta a GitLab a través del constructor: enciéndalo en <${K} to="/grafos?pestana=constructor">Sistema → Grafos<//> para probar los repositorios, ver sus ramas y la vista previa.
          </p>`}
    ${g?a`<${R} ...${g} />`:null}

    ${s===1?a`<${Rg} rows=${n} busy=${d==="probar"} builderOn=${ee} onChange=${Ge} onProbe=${Eo} />`:null}
    ${s===2?a`<${Eg} rows=${n} loading=${d==="ramas"} onChange=${Ge} />`:null}
    ${s===3?a`<${Sg}
            rows=${n}
            busy=${d?.startsWith("vista:")??!1}
            builderOn=${ee}
            error=${null}
            onChange=${Ge}
            onPreview=${oo}
          />`:null}
    ${s===4?a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            <ul class="grid gap-1 p-0 list-none" aria-label="Lo que se guarda">
              ${n.filter(H=>H.marcado||H.configurado).map(H=>{let fe=Le.find(je=>je.repo===H.nombre)?.ultima_construccion_ms;return a`<li key=${H.repositorio}>
                    <strong>${H.nombre}</strong>
                    ${H.marcado?a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota"> · rama ${H.rama} · perfil ${H.perfil} · ${$g(Mo(H.excluir).length)}${H.preview?` · unos ${yr(H.preview.bytes_estimados)}`:""}</span>`:null}
                    <span class="block text-nota text-tenue">${bg(H,N.get(H.repositorio)).join(" · ")}</span>
                    ${H.marcado?a`<span class="block text-nota text-tenue">${vg(fe,H.preview?.entran)}</span>`:null}
                  </li>`})}
            </ul>
            <div class="group/grid grid items-start gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(19rem,_100%),_1fr))]">
              <${x} id="asistente-revision" label="Cuándo se revisa" hint="Cada cierto tiempo, el constructor pregunta a GitLab y construye solo lo que cambió.">
                <${V}
                  id="asistente-revision"
                  value=${$.modo}
                  options=${Object.entries(Da).map(([H,fe])=>({value:H,label:fe}))}
                  onChange=${H=>w(fe=>({...fe,modo:H}))}
                  describedBy="asistente-revision-hint"
                />
              <//>
              ${$.modo==="periodica"?a`<${x} id="asistente-minutos" label="Cada cuántos minutos" hint="Vacío: los del constructor." error=${wr}>
                      <${q}
                        id="asistente-minutos"
                        type="number"
                        min="1"
                        max="1440"
                        value=${$.minutos}
                        onInput=${H=>w(fe=>({...fe,minutos:H}))}
                        invalid=${!!wr}
                        describedBy="asistente-minutos-hint"
                      />
                    <//>`:null}
              <${x}
                id="asistente-construir"
                label="Cuándo construir"
                hint="Con un repositorio que todavía no tiene grafo, esta noche por omisión: la primera construcción de uno grande puede tardar casi una hora."
              >
                <${V}
                  id="asistente-construir"
                  value=${C}
                  options=${[{value:"ahora",label:"Ahora"},{value:"esta_noche",label:`Esta noche (de ${o.ventana.desde} a ${o.ventana.hasta})`}]}
                  onChange=${H=>k(H==="esta_noche"?"esta_noche":"ahora")}
                  describedBy="asistente-construir-hint"
                />
              <//>
            </div>
            <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
              <${_} busy=${d==="guardar"} disabled=${!!wr} onClick=${j}>${y?"Guardar de nuevo":"Guardar y construir"}<//>
            </div>
            ${y?a`<${D} level=${3}>Avance<//>
                    ${Ee.data?a`<${Vr} rows=${Le} now=${Date.now()} showProject=${!1} empty="Todavía no hay grafos: el constructor los trae en su próximo minuto." />`:a`<${F} label="Cargando el avance" />`}`:null}
          </div>`:null}
    ${s===5?a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
              Las reglas automáticas unen los repositorios por las variables con la URL de cada servicio, las rutas del gateway y el proxy del
              front. Esto es lo que encuentran hoy, con lo último que leyó el constructor:
            </p>
            <${kn} preview=${O} loading=${d==="contratos"} now=${Date.now()} />
            ${t?a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} variant="ghost" size="sm" onClick=${t}>Editar las reglas en la pestaña Contratos<//></div>`:null}
            <${D} level=${3}>Contratos a mano<//>
            <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Lo que las reglas no ven, como una cola, un evento o una tabla que dos repositorios usan, se declara aquí, entre nodos que existen en los grafos.</p>
            ${Se.length?a`<${Ag} code=${e} repos=${Se} manuales=${B} onChange=${M} />`:a`<p class="text-nota">Los contratos a mano se declaran cuando los repositorios tienen su grafo: vuelva cuando termine la construcción.</p>`}
            <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
              <${_} busy=${d==="guardar-contratos"} onClick=${ve}>Guardar los contratos y seguir<//>
            </div>
          </div>`:null}
    ${s===6?a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            <${x} id="asistente-consulta" label="Una pregunta al grafo" hint="Nombres de clases, funciones o archivos del proyecto, como los usaría un agente.">
              <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
                <${q} id="asistente-consulta" value=${Q} onInput=${S} placeholder=${le[0]?.nombre??""} describedBy="asistente-consulta-hint" />
                <${_} variant="secondary" busy=${d==="consultar"} disabled=${Q.trim().length<2} onClick=${te}>Consultar el grafo<//>
              </div>
            <//>
            ${A?a`<pre class="max-h-80 overflow-y-auto"><code>${A}</code></pre>`:null}
            ${Se.length>=2?a`<${x} id="asistente-desde" label="Un camino entre dos repositorios" hint="Ids exactos (repositorio::nodo) o nombres; cruza por los contratos.">
                      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
                        <${q} id="asistente-desde" value=${X.source} onInput=${H=>pe(fe=>({...fe,source:H}))} placeholder="desde" describedBy="asistente-desde-hint" />
                        <label class="sr-only" for="asistente-hacia">Hacia</label>
                        <${q} id="asistente-hacia" value=${X.target} onInput=${H=>pe(fe=>({...fe,target:H}))} placeholder="hacia" />
                        <${_} variant="secondary" busy=${d==="camino"} disabled=${!X.source.trim()||!X.target.trim()} onClick=${he}>Buscar el camino<//>
                      </div>
                    <//>
                    ${z?a`<pre class="max-h-80 overflow-y-auto"><code>${z}</code></pre>`:null}`:null}
            <p>En Claude Code, dentro de un repositorio del proyecto, el contexto de una tarea ya consulta este grafo (MCP kb-grafos):</p>
            <${po} id="asistente-comando" label="Comando" value=${kg} />
            <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
              <${_} busy=${d==="terminar"} onClick=${ro}>Terminar<//>
            </div>
          </div>`:null}

    ${f?a`<p class="text-nota font-medium text-error animate-cae" role="alert">${f}</p>`:null}
    <div class="group/actions flex flex-wrap items-center gap-2 justify-between group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      ${s>1?a`<${_} variant="secondary" onClick=${()=>xr(Ro(s))}>Atrás<//>`:a`<span></span>`}
      ${s<=3||s===4&&y?a`<${_} onClick=${To}>Siguiente<//>`:null}
    </div>
  </section>`}function Dg({code:e,graphs:o,onOpenContracts:r}){let[t,n]=b(!1),i=T(t?null:"/graphs/config"),l=T(t?null:`/graphs/wizard/${e}`).data?.paso??1,c=l>1&&l<Gr.length?Gr.find(h=>h.paso===l):void 0,p=o.data?.grafos.filter(h=>h.proyecto===e)??[];nr(Dr(o.data&&{...o.data,grafos:p},void 0),o.reload,15e3);let d=yn(o.reload),m=i.data?.proyectos[e],g=p.some(h=>h.activo&&h.repo!=="_contratos"),u=we(async h=>{await I.put(`/graphs/config/proyectos/${e}`,Rc(h.rows,m?.contratos,Ba(h.revision))),U({kind:"ok",title:"Configuración guardada",detail:"El constructor la toma en su próximo minuto."}),i.reload(),o.reload()});if(t)return a`<${Pg} code=${e} onClose=${()=>{n(!1),o.reload()}} onOpenContracts=${r} />`;let f=!p.some(h=>h.grafo);return a`<section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="proyecto-grafos">
      <div class="group/actions flex flex-wrap items-center gap-2 justify-between group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${D} level=${2} id="proyecto-grafos">Grafos del proyecto<//>
        <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${_} variant=${f||c?"primary":"secondary"} onClick=${()=>n(!0)}>Configurar paso a paso<//>
          ${g?a`<${_} variant="secondary" busy=${d.busyKey===`proyecto:${e}`} onClick=${()=>d.updateProject(e)}>Actualizar el proyecto<//>`:null}
        </div>
      </div>
      ${c?a`<p class="text-nota">
              El asistente quedó en el paso ${c.paso} de ${Gr.length}, «${c.label}»: «Configurar paso a paso» sigue desde ahí.
            </p>`:null}
      ${o.error?a`<${R} ...${o.error} onRetry=${o.reload} />`:null}
      ${o.data?a`<${Vr}
              rows=${p}
              now=${Date.now()}
              showProject=${!1}
              busyKey=${d.busyKey}
              onUpdate=${d.update}
              onRebuild=${d.rebuild}
              onRemove=${d.askRemove}
              empty="El proyecto todavía no tiene grafos ni repositorios activos."
            />`:a`<${F} label="Cargando los grafos" />`}
    </section>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="proyecto-grafos-config">
      <${D} level=${2} id="proyecto-grafos-config">Qué grafica el constructor<//>
      ${i.error?a`<${R} ...${i.error} onRetry=${i.reload} />`:null}
      ${i.data?m?.repos.length?a`<${ng}
                key=${JSON.stringify([m.repos,m.revision??null])}
                initial=${Cc(m.repos)}
                initialRevision=${Ia(m.revision)}
                interval=${i.data.constructor.intervaloMinutos}
                profiles=${i.data.contenido_perfiles}
                busy=${u.busy}
                error=${u.failure?.error??null}
                onSubmit=${u.submit}
              />`:a`<${Ie} title="La ficha del proyecto no lista repositorios.">Agréguelos en la ficha para graficarlos.<//>`:i.loading?a`<${F} label="Cargando la configuración" />`:null}
    </section>
    ${d.dialog}`}var Es=[{key:"ficha",label:"Ficha"},{key:"modulos",label:"Módulos"},{key:"documentos",label:"Documentos"},{key:"basedatos",label:"Base de datos"},{key:"historial",label:"Historial"},{key:"grafos",label:"Grafos"}],Ss={key:"contratos",label:"Contratos"},gx=30,Cs=200;function Ig({params:e}){let o=e.codigo??"",r=Ye.test(o),t=`/projects/${o}`,[n,i]=b("ficha"),s=xe(),l=ce(s?.user.role??"","admin"),c=T(r?t:null),p=T(r&&n==="modulos"?`${t}/modules`:null),d=T(r&&n==="documentos"?`/documents?project=${o}&limit=${Cs}`:null),m=vn(r&&n==="historial"?`${t}/history`:null,gx),g=T(r&&l?"/graphs":null),u=l?g.data&&_c(g.data.grafos,o)?[...Es,Ss]:Es:Es.filter(v=>v.key!=="grafos");if(!r)return a`<${J} title="Proyecto">
      <${Ie} title="No existe ese proyecto."><${K} to="/proyectos">Volver a Proyectos<//><//>
    <//>`;let f=(v,k,C)=>v.error?a`<${R} ...${v.error} onRetry=${v.reload} />`:v.data?C(v.data):a`<${F} label=${k} />`,h=c.data,$=null;if(h&&n==="ficha"&&($=a`<${Xf} overview=${h} />`),n==="modulos"&&($=a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        ${l?a`<${K} to=${`/proyectos/${o}/modulos/nuevo`} variant="secondary">Nuevo módulo<//>`:null}
        <${K} to=${Do("/entradas/nueva",{proyecto:o})} variant="secondary">Nueva entrada<//>
      </div>
      ${f(p,"Cargando los módulos",v=>a`<${Yf} modules=${v} />`)}`),n==="documentos"&&($=a`${l?a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${K} to=${Do("/documentos/nuevo",{proyecto:o})} variant="secondary">Registrar documento<//></div>`:null}
      ${f(d,"Cargando los documentos",v=>a`<${Ga} documents=${v.documentos} empty="El proyecto todavía no tiene documentos." />
          ${v.total>Cs?a`<p class="text-suave text-nota group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
                  Se muestran ${Cs} de ${v.total}: <${K} to=${Do("/documentos",{proyecto:o})}>vea todos los del proyecto en Documentos<//>.
                </p>`:null}`)}`),n==="basedatos"&&($=a`<${ag} code=${o} admin=${l} />`),n==="grafos"&&l){let v=u.includes(Ss)?()=>i("contratos"):void 0;$=a`<${Dg} code=${o} graphs=${g} onOpenContracts=${v} />`}n==="contratos"&&u.includes(Ss)&&($=a`<${Zf} code=${o} />`),n==="historial"&&($=a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Los commits que tocaron la carpeta del proyecto, del más reciente al más antiguo. Lo que cambió cada uno se ve en su entrada.</p>
      ${f(m,"Cargando el historial",v=>a`<${gn} commits=${v.commits} />
          ${m.hasMore?a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} variant="secondary" busy=${m.busy} onClick=${()=>m.more()}>Ver más<//></div>`:null}`)}`);let w=h&&l?a`<${K} to=${`/entradas/${h.ficha.id}?editar=campos`} variant="secondary">Editar la ficha<//>`:null;return a`<${J}
    title=${h?`${h.ficha.titulo} (${o})`:o}
    badges=${h?a`<${ko} value=${h.ficha.frontmatter.estado_proyecto} />`:null}
    mark=${h?a`<${Tr} code=${o} family=${String(h.ficha.frontmatter.familia??"")} size="lg" />`:void 0}
    actions=${w}
  >
    ${c.error?a`<${R} ...${c.error} onRetry=${c.reload} />`:null}
    ${h?a`<${fo} id="proyecto" label="Partes del proyecto" tabs=${u} current=${n} onChange=${i}>${$}<//>`:c.loading?a`<${F} label="Cargando el proyecto" />`:null}
  <//>`}function $x({project:e}){let o=Qi(e);return o?a`<${W} tone="warn" dot>${o} por verificar<//>`:a`<${W} tone="ok" dot>Al día<//>`}function bx({project:e}){let o=ho(Io,r=>r.pinned.some(t=>t.codigo===e.codigo));return a`<button type="button" class="inline-flex items-center justify-center w-7 h-7 border-0 rounded-lg bg-transparent text-tenue hover:bg-hundido hover:text-tinta aria-pressed:text-accion aria-pressed:[&_path]:fill-accion-tenue" aria-pressed=${o?"true":"false"} aria-label=${`Fijar ${e.titulo} en el menú`} title=${o?"Quitar del menú":"Fijar en el menú"} onClick=${()=>pd(e)}><${Ae} name="fijar" /></button>`}var vx=[{key:"proyecto",label:"Proyecto",sort:e=>e.titulo,render:e=>a`<${We} to=${`/proyectos/${e.codigo}`} title=${e.titulo} id=${Au(e)} mark=${a`<${Tr} code=${e.codigo} family=${e.familia} />`} />`},{key:"familia",label:"Familia",nowrap:!0,sort:e=>e.familia??"",render:e=>e.familia??"—"},{key:"modulos",label:"Módulos",numeric:!0,sort:e=>e.modulos??0,render:e=>e.modulos??"—"},{key:"documentos",label:"Documentos",numeric:!0,sort:e=>e.documentos??0,render:e=>e.documentos??"—"},{key:"estado",label:"Estado",nowrap:!0,sort:e=>Qi(e),render:e=>a`<${$x} project=${e} />`},{key:"actualizado",label:"Actualizado",nowrap:!0,sort:e=>e.actualizado??"",render:e=>se(e.actualizado)},{key:"fijar",label:"Fijar",nowrap:!0,render:e=>a`<${bx} project=${e} />`}];function qg({projects:e,empty:o}){return a`<${de}
    caption="Proyectos"
    columns=${vx}
    rows=${e}
    rowKey=${r=>r.codigo}
    pageSize=${25}
    start=${{key:"actualizado",down:!0}}
    empty=${o}
  />`}var As=50;function hx(e,o){let r=new URLSearchParams({limit:String(As)});o&&r.set("cursor",String(o)),e.tab!=="todos"&&r.set("tab",e.tab),e.text.trim().length>=1&&r.set("q",e.text.trim());for(let t of["familia","area","criticidad"])e[t]&&r.set(t,e[t]??"");return`/projects?${r}`}function _x(e,o){return e?o.text.trim()||o.familia?"Ningún proyecto de esta pestaña coincide con los filtros.":o.tab==="pendientes"?"Ningún proyecto tiene entradas por verificar.":"Todos los proyectos tienen entradas por verificar.":"Todavía no hay proyectos registrados."}function Bg(){let[e,o]=io("proyectos",{tab:"todos",text:""}),[r,t]=b(0);G(()=>t(0),[e.tab,e.text,e.familia,e.area,e.criticidad]);let n=T(hx(e,r)),i=T("/config"),s=n.data,l=s?.totales??{proyectos:0,modulos:0,documentos:0,pendientes:0},c=s?.proyectos??[],p=!!(e.familia||e.text||e.area||e.criticidad);return a`<${J}
    help=${Te("/proyectos")}
    title="Proyectos"
    description="Los proyectos de la base de conocimiento, con sus módulos, sus documentos y las entradas que falta verificar."
    actions=${a`<${K} to="/proyectos/nuevo" variant="primary">Nuevo proyecto<//>`}
  >
    ${n.error?a`<${R} ...${n.error} onRetry=${n.reload} />`:null}
    ${n.data?a`<div class="group/tiles-vivas grid grid-cols-2 gap-2.5 overflow-visible border-linea border-0 rounded-none bg-transparent [grid-template-columns:repeat(auto-fill,_minmax(max(10rem,_25%),_1fr))] shadow-none @min-[40rem]:grid-cols-4 [&:has(>_:only-child)]:w-fit [&:has(>_:only-child)]:[grid-template-columns:minmax(12rem,_max-content)]">
              <${qe} icon="proyectos" section="proyectos" label="Proyectos" value=${l.proyectos} />
              <${qe} icon="caja" section="grafos" label="Módulos" value=${l.modulos} />
              <${qe} icon="documentos" section="documentos" label="Documentos" value=${l.documentos} />
              <${qe} icon="verificacion" section="verificacion" label="Por verificar" value=${l.pendientes} tone=${l.pendientes?"warn":"ok"} to="/verificacion" />
            </div>
            <div class="group/listing p-0 border rounded-xl border-linea/70 bg-superficie shadow-suave [&_[role=tabpanel]]:gap-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
              <${fo}
                id="proyectos"
                label="Proyectos según su verificación"
                tabs=${Cu.map(d=>({...d,count:s?.pestanas[d.key]??0}))}
                current=${e.tab}
                onChange=${d=>o({...e,tab:d})}
              >
                <div class="group/listing-tools flex flex-wrap items-center gap-2 px-4 py-3">
                  <div class="flex items-center gap-2 h-8.5 w-full max-w-80 px-3 border rounded-full border-linea bg-superficie text-tenue shadow-suave transition-colors group-[&]/listing-tools:max-w-72 focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-accion hover:border-control">
                    <label class="sr-only" for="proyectos-filtro">Filtrar por nombre, código o familia</label>
                    <${Ae} name="buscar" />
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
                    <${V}
                      id="proyectos-familia"
                      value=${e.familia??""}
                      onChange=${d=>o({...e,familia:d})}
                      options=${[{value:"",label:"Todas las familias"},...(s?.familias??[]).map(d=>({value:d,label:d}))]}
                    />
                  </div>
                  <div>
                    <label class="sr-only" for="proyectos-area">Todas las áreas</label>
                    <${V}
                      id="proyectos-area"
                      value=${e.area??""}
                      onChange=${d=>o({...e,area:d})}
                      options=${[{value:"",label:"Todas las áreas"},...Zo(i.data?.areas).slice(1)]}
                    />
                  </div>
                  <div>
                    <label class="sr-only" for="proyectos-criticidad">Cualquier criticidad</label>
                    <${V}
                      id="proyectos-criticidad"
                      value=${e.criticidad??""}
                      onChange=${d=>o({...e,criticidad:d})}
                      options=${[{value:"",label:"Cualquier criticidad"},...qr.slice(1)]}
                    />
                  </div>
                  ${p?a`<${_} variant="ghost" size="sm" onClick=${()=>o({tab:e.tab,text:""})}>Quitar los filtros<//>`:null}
                </div>
                <${qg} projects=${c} empty=${_x(l.proyectos,e)} />
                <p class="px-4 py-2 border-t border-linea text-nota text-suave" aria-live="polite">Mostrando ${c.length} de ${Y(s?.total??0,"proyecto","proyectos")}</p>
                ${(s?.total??0)>As?a`<${co} offset=${r} limit=${As} total=${s?.total??0} busy=${n.loading} onChange=${t} />`:null}
              <//>
            </div>`:n.loading?a`<${F} label="Cargando los proyectos" />`:null}
  <//>`}function Og({difference:e,canRefresh:o,busy:r,onRefresh:t}){return a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
    <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">El contenido de la entrada cambió desde la propuesta</p>
    <p class="mt-0.5 text-nota">
      ${vm(e)} Aprobarla ahora fallaría:${" "}
      ${o?"actualícela sobre la versión actual y revise otra vez el cambio.":"pida a un revisor o a quien la hizo que la actualice."}
    </p>
    ${o?a`<div class="flex gap-2 mt-2.5"><${_} variant="secondary" busy=${r} onClick=${t}>Actualizar la propuesta<//></div>`:null}
  </div>`}var yx={pendiente:{tone:"warn",label:"Pendiente"},aprobada:{tone:"ok",label:"Aprobada"},rechazada:{tone:"neutral",label:"Rechazada"}};function Sn({value:e}){let o=typeof e=="string"?yx[e]:void 0;return o?a`<${W} tone=${o.tone} dot>${o.label}<//>`:String(e??"—")}function Rs(e,o){let r=cr(e.body).find(t=>t.title===o)?.content??"";return r&&r!=="_Pendiente._"?r:""}function Ts(e){return a`<span class="flex flex-wrap gap-x-2 gap-y-1">${e.map(o=>a`<span key=${o}><${Oe} id=${o} /></span>`)}</span>`}function xx({proposal:e}){let o=$m(e.body);if(!o)return a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">La propuesta no trae la entrada a crear: el servidor no podrá aplicarla.</p>`;let r=[{label:"Tipo",value:Fe(o.tipo)},{label:"Título",value:o.titulo},{label:"Origen",value:be("origen",e.frontmatter.origen_propuesto)},...o.estado?[{label:"Estado",value:be("estado",o.estado)}]:[],...o.modulo?[{label:"Módulo",value:a`<${Oe} id=${o.modulo} />`}]:[],...o.afecta?.length?[{label:"Afecta a",value:Ts(o.afecta)}]:[],...o.relacionados?.length?[{label:"Relacionados",value:Ts(o.relacionados)}]:[],...Object.entries(o.campos??{}).map(([t,n])=>({label:Ze(t),value:be(t,n)}))];return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none"><${_e} items=${r} /></div>
    ${Object.entries(o.secciones??{}).map(([t,n])=>a`<section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" key=${t}>
        <${D} level=${3}>${t}<//>
        ${_r({text:n})}
      </section>`)}
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Al aprobarla, la entrada se crea a nombre de quien la propuso, con verificación pendiente; el ID y las fechas se asignan en ese momento.</p>`}function wx({proposal:e,target:o}){let{frontmatter:r}=e,t=r.tipo_cambio;if(t==="crear")return a`<${xx} proposal=${e} />`;if(t==="reemplazar_cuerpo"){if(e.truncated)return a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">
        La propuesta supera el millón de caracteres y no se muestra aquí. Su archivo en el vault es <code class="wrap-anywhere">${e.ruta}</code>.
      </p>`;let n=gm(e.body);if(n===void 0)return a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">La propuesta no trae el bloque con el contenido propuesto: el servidor no podrá aplicarla.</p>`;let i=a`<section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0"><${D} level=${3}>Cómo queda<//>${_r({text:n})}</section>`;return o&&!o.truncated?a`<${Fr} title="El contenido de la entrada, del actual al propuesto" diff=${xm(o.body,n)} truncated=${!1} />${i}`:i}if(t==="renombrar"||t==="mover"){let n=t==="renombrar";return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${_e}
        items=${n?[...o?[{label:"Título actual",value:String(o.frontmatter.titulo??"—")}]:[],{label:"Título nuevo",value:String(r.nuevo_titulo??"—")}]:[...o?[{label:"Módulo actual",value:be("modulo",o.frontmatter.modulo)}]:[],{label:"Módulo de destino",value:typeof r.destino_modulo=="string"?a`<${Oe} id=${r.destino_modulo} />`:"—"}]}
      />
    </div>
    ${n?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">El archivo conserva su nombre, que empieza con el ID; el título anterior queda como alias.</p>`:null}`}if(t==="eliminar"){let n=o?.links.in??[];return a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">Al aprobarla, la entrada se borra del vault; si es un documento, también su archivo. El historial de git conserva los dos.</p>
      ${n.length?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">
                ${n.length===1?"Una entrada enlaza":`${n.length} entradas enlazan`} a esta: al eliminarla, sus enlaces quedan rotos. Una
                propuesta de archivar la retira sin romperlos.
              </p>
              <p>${Ts(n)}</p>`:null}`}if(t==="archivar")return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
        <${_e}
          items=${[...o?[{label:"Estado actual",value:be("estado",o.frontmatter.estado)}]:[],{label:"Estado nuevo",value:"archivado"}]}
        />
      </div>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
        Al aprobarla, la entrada sale de las búsquedas y de las listas por omisión; sigue en el vault, en el panel y en el historial, y «Volver a esta
        versión» la recupera.
      </p>`;if(t==="cambiar_campos"){let n=bm(e.body);return n?a`<${$n} rows=${dn(n,o?.frontmatter)} caption="Cambios de campos propuestos" />
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Al aprobarla se aplican sobre la versión de la entrada de ese momento, con las mismas reglas que al editarla.</p>`:a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">La propuesta no trae los cambios de campos: el servidor no podrá aplicarla.</p>`}if(t==="retirar"||t==="reactivar"){let n=t==="retirar",i=r.reemplazo;return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
        <${_e}
          items=${[...o?[{label:"Estado actual",value:be("estado",o.frontmatter.estado)}]:[],{label:"Estado nuevo",value:n?"obsoleto":"vigente"},...n?[{label:"La reemplaza",value:typeof i=="string"?a`<${Oe} id=${i} />`:"Ninguna entrada"}]:[]]}
        />
      </div>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
        ${n?"Al aprobarla, la entrada sale de las búsquedas y de las listas; quien la pida por su ID lee cuál la reemplaza, y esa la nombra en «Reemplaza a».":"Al aprobarla, la entrada vuelve a las búsquedas y a las listas, y la que la reemplazaba deja de nombrarla."}
      </p>`}if(t==="marcar_restringida"){let n=r.cumplimiento_propuesto,i=s=>Array.isArray(s)&&s.length?hr.filter(l=>s.includes(l.name)).map(l=>l.label).join(", "):"Ninguna";return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${_e}
        items=${[...o?[{label:"Confidencialidad actual",value:be("confidencialidad",o.frontmatter.confidencialidad)}]:[],{label:"Confidencialidad nueva",value:be("confidencialidad",r.confidencialidad_propuesta)},...o&&Array.isArray(n)?[{label:"Banderas actuales",value:i(ln(o.frontmatter).cumplimiento)}]:[],...Array.isArray(n)?[{label:"Banderas nuevas",value:i(n)}]:[]]}
      />
    </div>`}return a`<pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${Rs(e,"Cambio propuesto")||"—"}</pre>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Una propuesta de este tipo, de antes, no se aplica sola: aprobarla deja constancia de la decisión.</p>`}function Ng({proposal:e,target:o}){let{frontmatter:r}=e,t=Rs(e,"Resolución"),n=r.estado_propuesta==="pendiente",i=a`—`;return typeof r.entrada=="string"?i=a`<${Oe} id=${r.entrada} />`:r.tipo_cambio==="crear"&&(i=a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${n?"Se crea al aprobarla":"No se creó"}</span>`),a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${_e}
        items=${[{label:"Cambio",value:ar(r.tipo_cambio)},{label:"Estado",value:a`<${Sn} value=${r.estado_propuesta} />`},{label:"Entrada",value:i},{label:"Solicitante",value:be("solicitante",r.solicitante)},{label:"Creada",value:be("creado",r.creado)},...r.revisado_por?[{label:"Revisada por",value:be("revisado_por",r.revisado_por)},{label:"Fecha de la revisión",value:be("fecha_revision",r.fecha_revision)}]:[]]}
      />
    </div>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="propuesta-motivo">
      <${D} level=${2} id="propuesta-motivo">Motivo<//>
      <pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${Rs(e,"Motivo")||"—"}</pre>
    </section>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="propuesta-cambio">
      <${D} level=${2} id="propuesta-cambio">Cambio propuesto<//>
      <${wx} proposal=${e} target=${n?o:void 0} />
    </section>
    ${t?a`<section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="propuesta-resolucion">
            <${D} level=${2} id="propuesta-resolucion">Resolución<//>
            <pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${t}</pre>
          </section>`:null}`}function Mg({draftKey:e,busy:o,warning:r,onDecide:t}){let[n,i]=Re(e,""),[s,l]=b(""),c=ke(),p=d=>{if(o)return;let m=ym(n);l(m??""),m?c("revision-comentario"):t(d,n.trim())};return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="revision-titulo">
    <${D} level=${2} id="revision-titulo">Decisión<//>
    ${r?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">${r}</p>`:null}
    <${x} id="revision-comentario" label="Comentario" hint="Queda escrito en la propuesta, con su decisión." error=${s}>
      <${ie}
        id="revision-comentario"
        value=${n}
        onInput=${d=>{i(d),l("")}}
        rows=${3}
        maxLength=${nn}
        invalid=${!!s}
        describedBy=${["revision-comentario-hint",s?"revision-comentario-error":""].filter(Boolean).join(" ")}
        required
      />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} busy=${o} onClick=${()=>p("aprobar")}>Aprobar<//>
      <${_} variant="danger" disabled=${o} onClick=${()=>p("rechazar")}>Rechazar<//>
    </div>
  </section>`}var kx="El contenido de la entrada cambió desde la propuesta: actualícela antes de aprobarla.";function jg({params:e}){let o=e.id??"",r=Ue.test(o),t=xe(),n=T(r?`/proposals/${o}`:null),i=n.data,s=typeof i?.frontmatter.entrada=="string"?i.frontmatter.entrada:"",l=T(Ue.test(s)?`/entries/${s}`:null),[c,p]=b(null),d=re(async(k,C)=>{let y;try{y=await I.post(`/proposals/${o}/review`,{decision:k,comentario:C})}catch(E){throw E instanceof me&&E.code==="VERSION_CONFLICT"&&n.reload(),E}return U(y.falta?{kind:"ok",title:"Aprobada 1 de 2",detail:"Es un cambio delicado: se aplica con la aprobación de otra persona."}:{kind:"ok",title:k==="aprobar"?"Propuesta aprobada":"Propuesta rechazada",detail:`Commit ${$e(y.commit)}`}),n.reload(),l.reload(),!0}),m=re(async()=>{let k=await I.post(`/proposals/${o}/refresh`);U(k.sin_cambios?{kind:"ok",title:"La propuesta ya estaba al día"}:{kind:"ok",title:"Propuesta actualizada",detail:`Revise el cambio sobre la versión actual. Commit ${$e(k.commit)}`}),n.reload(),l.reload()}),[g,u]=b(!1),f=async()=>{if(!c)return;let k=await d.run(c.decision,c.comment);p(null),k&&u(!0)};if(G(()=>{!g||!i||i.frontmatter.estado_propuesta==="pendiente"||(u(!1),document.getElementById(ao)?.focus())},[g,i]),!r)return a`<${J} title="Propuesta">
      <${Ie} title="No existe esa propuesta."><${K} to="/propuestas">Volver a Propuestas<//><//>
    <//>`;let h=n.loading&&!i?a`<${F} label="Cargando la propuesta" />`:null;if(i&&i.frontmatter.tipo!=="propuesta")h=a`<${Ie} title=${`${o} no es una propuesta.`}><${K} to=${`/entradas/${o}`}>Abrir la entrada<//><//>`;else if(i){let k=i.frontmatter.estado_propuesta==="pendiente",C=t?es(i.frontmatter,t.user.user):!1,y=k&&hm(i),E=y?a`<${Og}
          difference=${i.vigencia?.diferencia}
          canRefresh=${t?_m(i.frontmatter,t.user):!1}
          busy=${m.busy}
          onRefresh=${m.run}
        />`:null,B=i.aprobaciones,M=yt({delicada:i.delicada===!0,aprobaciones:B,estado_propuesta:i.frontmatter.estado_propuesta}),O=t?mm(B,t.user.user):!1,L=M?a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
          <p class="font-semibold text-aviso">${M}</p>
          <p class="mt-0.5 text-nota">
            Es un cambio delicado: se aplica con dos aprobaciones de dos personas, y la segunda pide su sesión confirmada con el segundo factor.
            ${B?.length?` Aprobó ${B.map(P=>`${P.por} el ${P.fecha}`).join(", ")}; la segunda la da otro revisor del proyecto que no hizo la propuesta ni la aprobó.`:""}
          </p>
        </div>`:null,Q=null;k&&O?Q=a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
        <p class="font-semibold text-aviso">Ya la aprobó</p>
        <p class="mt-0.5 text-nota">Usted dio la primera aprobación: la segunda la da otra persona. Puede rechazarla si cambió de opinión.</p>
      </div>`:k&&C?Q=a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
        <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Requiere otro revisor</p>
        <p class="mt-0.5 text-nota">
          Usted hizo esta propuesta, y nadie aprueba ni rechaza las suyas. Debe revisarla otra persona con rol de revisor o de administrador, que entra a
          este panel con su propio token.
        </p>
      </div>`:k&&(Q=a`<${Mg}
        draftKey=${`propuesta:${o}`}
        busy=${d.busy}
        warning=${y?kx:void 0}
        onDecide=${(P,X)=>p({decision:P,comment:X})}
      />`);let S=l.error&&k?a`<${R} ...${l.error} onRetry=${l.reload} />`:null,A=l.error&&!k?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">La entrada ya no está en el vault.</p>`:null;h=a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota"><code>${i.id}</code></p>
      ${S}${A}${E}
      <${Ng} proposal=${i} target=${l.data} />
      ${L}${Q}`}let $=i?.frontmatter.tipo_cambio,w=c?.decision==="aprobar",v="La propuesta queda rechazada con su comentario; la entrada no cambia.";return w&&$==="crear"?v=`Se crea la entrada «${String(i?.frontmatter.titulo_propuesto??"")}» a nombre de quien la propuso, en el mismo commit, con su comentario.`:w&&$==="otro"?v="La propuesta queda aprobada con su comentario; una propuesta de este tipo, de antes, no cambia ninguna nota.":w&&(v=`Se aplica el cambio («${ar($)}») sobre ${s||"la entrada"} en el mismo commit, con su comentario.`),a`<${J} title=${i?String(i.frontmatter.titulo??o):o}>
    ${n.error?a`<${R} ...${n.error} onRetry=${n.reload} />`:null}
    ${h}
    <${ge}
      id="revisar"
      open=${c!==null}
      title=${w?"¿Aprobar la propuesta?":"¿Rechazar la propuesta?"}
      description=${v}
      confirmLabel=${w?"Aprobar":"Rechazar"}
      tone=${w?"primary":"danger"}
      busy=${d.busy}
      onConfirm=${f}
      onCancel=${()=>p(null)}
    />
  <//>`}function Cn({asignado:e,venceEl:o,vencido:r=!1,onReassign:t}){return a`<span class="grid content-start gap-1 min-w-0">
    <span>${e??"Sin asignar"}</span>
    ${o?a`<${W} tone=${r?"danger":"neutral"} dot=${r}>${r?"Venció el":"Vence el"} ${se(o)}<//>`:null}
    ${t?a`<${_} variant="ghost" size="sm" onClick=${t}>Reasignar<//>`:null}
  </span>`}var Ex=[{key:"propuesta",label:"Propuesta",render:e=>a`<${We} mark=${a`<${Ao} type=${"propuesta"} />`} to=${`/propuestas/${e.id}`} title=${e.titulo} id=${e.id} />`},{key:"cambio",label:"Cambio",nowrap:!0,render:e=>ar(e.tipo_cambio)},{key:"entrada",label:"Entrada",nowrap:!0,render:e=>e.entrada?a`<${Oe} id=${e.entrada} />`:e.titulo_propuesto?a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.titulo_propuesto}</span>`:"—"},{key:"verificacion",label:"Verificación de la entrada",nowrap:!0,render:e=>e.verificacion_entrada?a`<${_o} value=${e.verificacion_entrada} />`:"—"},{key:"solicitante",label:"Solicitante",nowrap:!0,render:e=>{let o=$o(e.solicitante);return o?a`<${Oe} id=${o} />`:"—"}},{key:"estado",label:"Estado",nowrap:!0,render:e=>a`<${Sn} value=${e.estado_propuesta} />${yt(e)?a`<span class="block text-nota text-aviso">${yt(e)}</span>`:null}`},{key:"espera",label:"Espera",nowrap:!0,render:e=>e.dias_en_espera===void 0?"—":Y(e.dias_en_espera,"día","días")},{key:"actualizado",label:"Actualizada",nowrap:!0,render:e=>se(e.actualizado)}];function Fg({proposals:e,onReassign:o}){let r={key:"asignado",label:"Asignado",render:t=>t.estado_propuesta==="pendiente"?a`<${Cn} asignado=${t.asignado} venceEl=${t.vence_el} vencido=${t.vencido} onReassign=${o?()=>o(t):void 0} />`:"—"};return a`<${de}
    caption="Propuestas"
    columns=${[...Ex,r]}
    rows=${e}
    rowKey=${t=>t.id}
    empty="No hay propuestas con esos filtros."
  />`}var An=50,Sx=[{value:"pendiente",label:"Pendientes"},{value:"aprobada",label:"Aprobadas"},{value:"rechazada",label:"Rechazadas"},{value:"",label:"Todas"}];function Cx(e,o){let r=new URLSearchParams({limit:String(An)});return o&&r.set("cursor",String(o)),e.estado&&r.set("estado",e.estado),e.proyecto&&r.set("project",e.proyecto),`/proposals?${r}`}function zg(){let[e,o]=io("propuestas",{filters:{estado:"pendiente",proyecto:""},offset:0}),{filters:r}=e,t=T(Cx(r,e.offset));qo(t.data?.total,e.offset,An,c=>o({filters:r,offset:c}));let n=c=>o({filters:c,offset:0}),[i,s]=b(null),l=c=>s({ids:[c.id],project:c.id.split("-")[1]??"",kind:"revision",title:c.id});return a`<${J}
    help=${Te("/propuestas")} title="Propuestas">
    <div class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="group" aria-label="Filtrar las propuestas">
      <${x} id="propuestas-estado" label="Estado">
        <${V} id="propuestas-estado" value=${r.estado} onChange=${c=>n({...r,estado:c})} options=${Sx} />
      <//>
      <${x} id="propuestas-proyecto" label="Proyecto">
        <${He}
          id="propuestas-proyecto"
          value=${r.proyecto}
          onChange=${c=>n({...r,proyecto:c})}
          first="Todos"
        />
      <//>
    </div>
    ${t.error?a`<${R} ...${t.error} onRetry=${t.reload} />`:null}
    ${t.data?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${Y(t.data.total,"propuesta","propuestas")}</p>
            <${Fg} proposals=${t.data.propuestas} onReassign=${l} />
            ${t.data.total>An?a`<${co}
                    offset=${e.offset}
                    limit=${An}
                    total=${t.data.total}
                    busy=${t.loading}
                    onChange=${c=>o({filters:r,offset:c})}
                  />`:null}`:t.loading?a`<${F} label="Cargando las propuestas" />`:null}
    <${Hr}
      target=${i}
      onDone=${()=>{s(null),t.reload()}}
      onCancel=${()=>s(null)}
    />
  <//>`}var Hg=[{applies:"caliente",title:"Se aplican al guardar",detail:"El servidor las usa apenas se guardan, sin reiniciar."},{applies:"reinicio",title:"Se aplican al reiniciar",detail:"Quedan pendientes hasta «Reiniciar». Si el servidor no arranca con ellas, su supervisor vuelve a la configuración anterior y lo arranca con esa."},{applies:"instalacion",title:"Solo en la instalación",detail:"Se muestran y no se cambian desde el panel: cambiarlas equivale a tomar el servidor o a dejar a todos afuera."}],Ax={archivo:"kb.config.json",omision:"Por omisión",entorno:"Variable de entorno"};function Gg(e){return Ax[e]??e}function Ls(e){return e==null?"—":Array.isArray(e)?e.length?e.join(", "):"—":typeof e=="boolean"?e?"Sí":"No":String(e)}function Kg(e){return e.aplica!=="instalacion"&&e.origen!=="entorno"}function Qg(e){return e.valor===null||e.valor===void 0?"":Array.isArray(e.valor)?e.valor.join(`
`):String(e.valor)}function Wg(e,o){let r=o.trim();if(!r)return{error:"Escriba un valor, o use «Volver al valor por omisión»."};switch(e){case"numero":return/^\d+$/.test(r)?{value:Number(r)}:{error:"Debe ser un número entero, sin puntos ni espacios."};case"decimal":{let t=Number(r.replace(",","."));return Number.isFinite(t)?{value:t}:{error:"Debe ser un número, como 0.2."}}case"lista":return{value:r.split(/[\n,]+/).map(t=>t.trim()).filter(Boolean)};case"booleano":return/^(si|sí|true)$/i.test(r)?{value:!0}:/^(no|false)$/i.test(r)?{value:!1}:{error:"Escriba sí o no."};case"fecha":return/^\d{4}-\d{2}-\d{2}$/.test(r)?{value:r}:{error:"Una fecha AAAA-MM-DD."};default:return{value:r}}}function Yg(e,o=Date.now()){return Math.floor((Date.parse(e)-o)/864e5)}var Ug=64*1024;function Xg(e){if(/PRIVATE KEY-----/.test(e))return"El archivo trae una clave privada: elija solo el certificado.";if(!e.includes("-----BEGIN CERTIFICATE-----"))return"No es un certificado en PEM: debe empezar con -----BEGIN CERTIFICATE-----.";if(e.length>Ug)return`Supera ${Ug/1024} KB: elija solo el certificado con su cadena.`}var Rx={pedido:"Pedido",caida:"Caída",configuracion_revertida:"Configuración revertida"};function Jg(e){return Rx[e]??e}var Ps=[{name:"db",label:"Contraseña de la base de cuentas",hint:"La del usuario de MySQL de las cuentas (la que hoy va en KB_DB_PASSWORD). El servidor se reinicia con ella."},{name:"respaldo",label:"Clave del respaldo",hint:"De 20 caracteres o más, con la que se cifra cada respaldo (KB_RESPALDO_CLAVE). Guárdela también fuera del servidor, y la anterior mientras haya respaldos hechos con ella: sin su clave, un respaldo no se abre."}],Rn=500,Vg=20;function Zg(e,o){if(!e.trim())return"Escriba el valor nuevo.";if(e.length>Rn)return`Supera ${Rn} caracteres.`;if(o==="respaldo"&&[...e.normalize("NFC")].length<Vg)return`La clave del respaldo lleva ${Vg} caracteres o más.`}async function e$(e,o={}){let r=o.intervalMs??2e3,t=o.timeoutMs??18e4,n=o.settleMs??5e3,i=o.sleep??(p=>new Promise(d=>setTimeout(d,p))),s=o.now??(()=>Date.now()),l=s(),c=!1;for(;s()-l<t;){await i(r);try{if(await e(),c||s()-l>=n)return!0}catch{c=!0}}return!1}function Tx(e,o){let r=Yg(e.vence,o),t=ye(e.vence);return r<0?`Venció el ${t}`:`${t} (${r===0?"hoy":`en ${r} día(s)`})`}function o$({current:e,next:o,file:r,error:t,busy:n,now:i,onFile:s,onSubmit:l}){let c=d=>{d.preventDefault(),!n&&r&&l()};if(!e)return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="config-certificado">
      <${D} level=${2} id="config-certificado">Certificado TLS<//>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">El servidor no usa TLS: el certificado se configura al instalarlo (guía 1).</p>
    </section>`;let p=[{label:"Vence",value:Tx(e,i)},{label:"Emitido para",value:e.sujeto},...o?[{label:"Al reiniciar",value:`Toma el certificado nuevo, que vence el ${ye(o.vence)}`}]:[]];return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="config-certificado">
    <${D} level=${2} id="config-certificado">Certificado TLS<//>
    <${_e} items=${p} />
    <form class="group/stack grid gap-4 max-w-3xl @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${c} noValidate>
      <${Oo}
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
  </section>`}function Lx({item:e,draft:o,error:r,busy:t,withoutPassword:n,onDraft:i,onSave:s,onDefault:l,onCancel:c}){let p=`config-${e.clave.replaceAll(".","-")}`,d=h=>{h.preventDefault(),t||s()},m=[`${p}-hint`,r?`${p}-error`:""].filter(Boolean).join(" "),g=e.tipo==="lista"?`${e.ayuda} Una por línea.`:e.ayuda,u=e.tipo==="numero"?"number":e.tipo==="fecha"?"date":"text",f=e.clave==="auth.personalTokensUntil"&&n!==void 0?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
          ${n===0?"Todas las personas activas tienen contraseña: desde esa fecha entran con OAuth.":`${n} persona(s) activa(s) no tienen contraseña: desde esa fecha no entran hasta tenerla (el administrador les da una temporal o un enlace).`}
        </p>`:null;return a`<form class="group/stack grid gap-4 max-w-3xl @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${d} noValidate aria-label=${`Cambiar ${e.clave}`}>
    ${f}
    <${x} id=${p} label=${`Valor nuevo de ${e.clave}`} hint=${g} error=${r}>
      ${e.tipo==="lista"?a`<${ie} id=${p} value=${o} onInput=${i} rows=${4} code invalid=${!!r} describedBy=${m} autofocus />`:a`<${q} id=${p} type=${u} value=${o} onInput=${i} invalid=${!!r} describedBy=${m} autofocus />`}
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${t}>Guardar<//>
      ${e.origen==="archivo"?a`<${_} variant="secondary" disabled=${t} onClick=${l}>Volver al valor por omisión<//>`:null}
      <${_} variant="ghost" disabled=${t} onClick=${c}>Cancelar<//>
    </div>
  </form>`}function r$({view:e,editing:o,draft:r,error:t,busy:n,onEdit:i,onDraft:s,onSave:l,onDefault:c,onCancel:p}){return a`${e.problema?a`<div class="group/banner-error px-3.5 py-2.5 rounded-lg bg-error-tenue" role="alert">
          <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">kb.config.json no pasa sus propias reglas</p>
          <p class="mt-0.5 text-nota">${e.problema}. Se muestran los valores con que corre el servidor; corrija el archivo en su máquina.</p>
        </div>`:null}
  ${Hg.map(d=>{let m=e.claves.filter(u=>u.aplica===d.applies),g=`config-grupo-${d.applies}`;return a`<section key=${d.applies} class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby=${g}>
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
            ${m.map(u=>a`<tr key=${u.clave}>
                  <td>
                    <code>${u.clave}</code>
                    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${u.ayuda}</p>
                  </td>
                  <td>
                    ${Ls(u.valor)}
                    ${u.en_uso!==void 0?a`<p><${W} tone="warn" dot>Pendiente de reinicio<//> <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">en uso: ${Ls(u.en_uso)}</span></p>`:null}
                  </td>
                  <td class="whitespace-nowrap">${Gg(u.origen)}</td>
                  <td class="whitespace-nowrap">
                    ${Kg(u)&&o!==u.clave?a`<${_} variant="secondary" size="sm" disabled=${n} onClick=${()=>i(u.clave)}>Cambiar<//>`:null}
                  </td>
                </tr>
                ${o===u.clave?a`<tr key=${`${u.clave}-form`}>
                        <td colspan="4">
                          <${Lx}
                            item=${u}
                            draft=${r}
                            error=${t}
                            busy=${n}
                            withoutPassword=${e.sin_contrasena}
                            onDraft=${s}
                            onSave=${l}
                            onDefault=${c}
                            onCancel=${p}
                          />
                        </td>
                      </tr>`:null}`)}
          </tbody>
        </table>
      </div>
    </section>`})}`}function t$({field:e,value:o,error:r,busy:t,disabled:n,onInput:i,onSubmit:s}){let l=`secreto-${e.name}`;return a`<form class="grid gap-4 max-w-3xl pt-4 border-t border-linea @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${p=>{p.preventDefault(),!t&&!n&&s()}} noValidate>
    <${x} id=${l} label=${e.label} hint=${e.hint} error=${r}>
      <${q}
        id=${l}
        type="password"
        value=${o}
        onInput=${i}
        maxLength=${Rn}
        autocomplete="new-password"
        invalid=${!!r}
        describedBy=${[`${l}-hint`,r?`${l}-error`:""].filter(Boolean).join(" ")}
        disabled=${n}
      />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" variant="secondary" busy=${t} disabled=${n}>Reemplazar y reiniciar<//>
    </div>
  </form>`}function Px(e){if(!e)return"—";if(e.problema!==void 0)return`kb-mcp ${e.kb_mcp}, sin commit que mostrar (${e.problema})`;let o=e.rama?`rama ${e.rama}`:"sin rama",r=e.sin_confirmar?`; ${e.sin_confirmar} archivo(s) sin confirmar en su carpeta`:"";return`kb-mcp ${e.kb_mcp}, commit ${$e(e.commit??"")} (${o})${r}`}function a$({view:e}){let o=[{label:"En marcha desde",value:e.desde?Z(e.desde):"—"},{label:"Código",value:Px(e.codigo)},{label:"Proceso",value:String(e.pid)},{label:"Memoria",value:`${e.memoria_mb} MB`},{label:"Supervisor",value:e.supervisado?`Sí${e.supervisor_desde?`, desde ${Z(e.supervisor_desde)}`:""}: si el servidor se cae, lo vuelve a arrancar`:"No: este servidor se lanzó a mano"}];return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none"><${_e} items=${o} /></div>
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
                      <td class="whitespace-nowrap">${Z(r.en)}</td>
                      <td class="whitespace-nowrap">${Jg(r.causa)}</td>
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
    </section>`}function n$({report:e,syncing:o,reloading:r,onSync:t,onReload:n,disabled:i=!1}){return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="servidor-vault">
    <${D} level=${2} id="servidor-vault">Vault<//>
    <${_e}
      items=${[{label:"Carpeta del vault",value:a`<code class="wrap-anywhere">${e.vault_dir}</code>`},{label:"Commit servido",value:a`<code class="wrap-anywhere">${e.served_commit}</code>`},...e.codigo?[{label:"Carpeta del código",value:a`<code class="wrap-anywhere">${e.codigo.carpeta}</code>`}]:[],{label:"Última revisión de ediciones",value:Z(e.ultima_sincronizacion)}]}
    />
    <div class="grid items-center gap-x-3 gap-y-2 text-nota [grid-template-columns:max-content_minmax(0,_1fr)]">
      <${_} variant="secondary" busy=${o} disabled=${i||r} onClick=${t}>Sincronizar<//>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Confirma ya las ediciones hechas en el servidor (Obsidian), sin esperar el período de calma.</p>
      <${_} variant="secondary" busy=${r} disabled=${i||o} onClick=${n}>Recargar<//>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Vuelve a leer todos los archivos del vault, como al reiniciar el servidor.</p>
    </div>
  </section>`}var i$=5e3;function s$(e){let o=`conserva los ${e.conservar} más nuevos`;return e.hora?`Todos los días a las ${e.hora}; ${o}`:`Sin programar: el servidor no respalda solo (${o})`}function l$(e,o){let r={};e.trim()&&!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(e.trim())&&(r.hora="Una hora HH:MM, como 13:00.");let t=Number(o);return(!/^\d+$/.test(o.trim())||t<1||t>365)&&(r.conservar="Un número de 1 a 365."),r}function d$(e,o){return{hora:e.trim()||null,conservar:Number(o)}}function Ds(e){return e.resultado==="fallo"?`Falló: ${e.motivo??"sin motivo"}`:e.avisos?.length?`Correcto, con avisos: ${e.avisos.join("; ")}`:"Correcto"}function p$(e){if(!e)return"Sin probar";if(e.resultado==="fallo")return`Falló el ${Z(e.en)}: ${e.problemas.join("; ")}`;let o=e.hallazgos?.length?`; el vault trae ${e.hallazgos.join(", ")} (como en Salud)`:"",r=e.avisos?.length?`; ${e.avisos.join("; ")}`:"";return`Correcta el ${Z(e.en)}: ${e.notas??0} notas, ${e.commits??0} commits${o}${r}`}function c$(e){return e.clave_cargada&&!e.clave_corta&&!e.en_curso}function u$(e){return e.clave_cargada?e.clave_corta?"La clave es demasiado corta: no se respalda":"Siempre, con la clave del respaldo":"Falta la clave: no se respalda"}function m$(e){return e.tamano===void 0?"—":bo(e.tamano)}function f$(e,o){return o.resultado==="ok"&&e.clave_cargada&&!e.en_curso}function g$({view:e,hour:o,kept:r,errors:t,busy:n,onHour:i,onKept:s,onSchedule:l,onStart:c,onTest:p}){let d=e.respaldos[0],m=e.en_curso,g=$=>{$.preventDefault(),n.schedule||l()},u=[{label:"Último respaldo",value:d?`${Z(d.en)}: ${Ds(d)}`:"Ninguno todavía"},{label:"Programación",value:s$(e.programacion)},{label:"Carpeta",value:e.destino},{label:"Cifrado",value:u$(e)},{label:"Huella de descifrar.mjs (sha256)",value:a`<code class="wrap-anywhere">${e.descifrador_sha256}</code>`}],f="respaldo-hora",h="respaldo-conservar";return a`${e.clave_cargada?null:a`<div class="group/banner-error px-3.5 py-2.5 rounded-lg bg-error-tenue" role="alert">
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
            <p class="mt-0.5 text-nota">Desde ${Z(m.desde)}. La página se actualiza sola.</p>
          </div>`:null}
    <div class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${_e} items=${u} />
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
        Guarde la huella junto con la clave, fuera de este servidor. Antes de usar el <code>descifrar.mjs</code> de un respaldo en otra máquina, compare
        su huella con esta: si no coincide, no lo ejecute.
      </p>
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${_} busy=${n.start||m?.tipo==="respaldo"} disabled=${!c$(e)} onClick=${c}>Respaldar ahora<//>
      </div>
    </div>
    <section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="respaldo-programacion">
      <${D} level=${2} id="respaldo-programacion">Programación<//>
      <form class="grid gap-4 max-w-3xl @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${g} noValidate>
        <${x} id=${f} label="Hora del respaldo diario" hint="La del servidor. Vacía, el servidor no respalda solo." error=${t.hora}>
          <${q}
            id=${f}
            type="time"
            value=${o}
            onInput=${i}
            invalid=${!!t.hora}
            describedBy=${[`${f}-hint`,t.hora?`${f}-error`:""].filter(Boolean).join(" ")}
          />
        <//>
        <${x} id=${h} label="Respaldos a conservar" hint="De 1 a 365; los más viejos se borran." error=${t.conservar}>
          <${q}
            id=${h}
            type="number"
            min="1"
            max="365"
            value=${r}
            onInput=${s}
            invalid=${!!t.conservar}
            describedBy=${[`${h}-hint`,t.conservar?`${h}-error`:""].filter(Boolean).join(" ")}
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
                  ${e.respaldos.map($=>a`<tr key=${$.id}>
                      <td class="whitespace-nowrap">${Z($.en)}<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${$.origen==="programado"?"Programado":`Pedido por ${$.por}`}</p></td>
                      <td>
                        <${W} tone=${$.resultado==="ok"?"ok":"danger"} dot>${$.resultado==="ok"?"Correcto":"Falló"}<//>
                        ${$.resultado==="ok"&&!$.avisos?.length?null:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${Ds($)}</p>`}
                      </td>
                      <td class="whitespace-nowrap">${m$($)}</td>
                      <td class="whitespace-nowrap">${$.duracion_s} s</td>
                      <td>${p$($.prueba)}</td>
                      <td class="whitespace-nowrap">
                        ${$.resultado==="ok"?a`<${_}
                                variant="secondary"
                                size="sm"
                                busy=${m?.tipo==="prueba"&&m.id===$.id}
                                disabled=${!f$(e,$)||n.test}
                                onClick=${()=>p($.id)}
                                >Probar la restauración<//
                              >`:null}
                      </td>
                    </tr>`)}
                </tbody>
              </table>
            </div>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Todavía no hay respaldos hechos por el servidor.</p>`}
    </section>`}function $$(){let e=T("/backups"),o=e.data,[r,t]=b(null),[n,i]=b(null),[s,l]=b({});nr(!!o?.en_curso,e.reload,i$);let c=r??o?.programacion.hora??"",p=n??String(o?.programacion.conservar??""),d=re(async()=>{await I.post("/backups"),U({kind:"ok",title:"Respaldo en curso",detail:"Aparece en la lista cuando termina."}),e.reload()}),m=re(async $=>{await I.post(`/backups/${encodeURIComponent($)}/test`),U({kind:"ok",title:"Prueba de restauración en curso",detail:"El resultado aparece en la fila del respaldo."}),e.reload()}),g=we(async()=>{await I.put("/backups/schedule",d$(c,p)),t(null),i(null),U({kind:"ok",title:"Programación guardada",detail:"El servidor la usa desde ahora."}),e.reload()}),u=()=>{let $=l$(c,p);l($),!$.hora&&!$.conservar&&g.submit()},f=g.failure,h={hora:s.hora??f?.fields["backup.time"],conservar:s.conservar??f?.fields["backup.keep"]??(f&&!f.fields["backup.time"]?f.error.detail:void 0)};return e.error&&!o?a`<${R} ...${e.error} onRetry=${e.reload} />`:o?a`<${g$}
    view=${o}
    hour=${c}
    kept=${p}
    errors=${h}
    busy=${{start:d.busy,schedule:g.busy,test:m.busy}}
    onHour=${$=>{t($),l(w=>({...w,hora:void 0}))}}
    onKept=${$=>{i($),l(w=>({...w,conservar:void 0}))}}
    onSchedule=${u}
    onStart=${()=>{d.run()}}
    onTest=${$=>{m.run($)}}
  />`:a`<${F} label="Cargando los respaldos" />`}var b$=[{key:"estado",label:"Estado"},{key:"configuracion",label:"Configuración"},{key:"respaldo",label:"Respaldo"}];function v$({params:e={}}){let[o,r]=b(b$.some(te=>te.key===e.pestana)?e.pestana??"estado":"estado"),t=T("/server"),n=T(o==="configuracion"?"/server/config":null),i=T(o==="estado"?"/status":null),s=za(i.reload),l=t.data,[c,p]=b(null),[d,m]=b(!1),[g,u]=b({}),[f,h]=b({}),[$,w]=b(null),[v,k]=b(""),[C,y]=b(void 0),[E,B]=b(null),[M,O]=b(void 0),L=async()=>{m(!0);let te=await e$(()=>I.get("/me"));m(!1),U(te?{kind:"ok",title:"El servidor volvió",detail:"Arrancó otra vez, con el constructor de grafos."}:{kind:"error",title:"El servidor no volvió en 3 minutos",detail:"Mire las últimas líneas del registro en esta página cuando responda, o servidor.log en la máquina."}),t.reload(),n.reload()},Q=re(async()=>{await I.post("/server/restart"),L()}),S=re(async te=>{await I.put(`/server/secrets/${te}`,{valor:g[te]??""}),u(he=>({...he,[te]:""})),L()}),A=we(async(te,he)=>{let ro=await I.put("/server/config",{cambios:{[te]:he}});return w(null),U(ro.aplicadas.length?{kind:"ok",title:"Configuración guardada",detail:`${te}: el servidor ya la usa.`}:{kind:"ok",title:"Configuración guardada",detail:`${te}: se aplica al reiniciar el servidor.`}),n.reload(),ro}),P=we(async te=>{let he=await I.put("/server/config/certificate",{certificado:te});return B(null),U({kind:"ok",title:"Certificado guardado",detail:`Vence el ${ye(he.vence)}; el servidor lo toma al reiniciar.`}),n.reload(),he}),X=async()=>{let te=c;p(null),te==="reiniciar"?await Q.run():te&&await S.run(te)},pe=te=>{let he=Zg(g[te]??"",te);h(ro=>({...ro,[te]:he})),he||p(te)},z=te=>{let he=n.data?.claves.find(ro=>ro.clave===te);he&&(w(te),k(Qg(he)),y(void 0),A.clear())},ae=()=>{let te=n.data?.claves.find(ro=>ro.clave===$);if(!te)return;let he=Wg(te.tipo,v);y(he.error),he.error===void 0&&A.submit(te.clave,he.value)},ee=()=>{y(void 0),$&&A.submit($,null)},le=async()=>{if(!E)return;let te=await E.text(),he=Xg(te);O(he),he||await P.submit(te)},N=C??(A.failure&&$?A.failure.fields[$]??A.failure.error.detail:void 0),ne=P.failure,Ee=M??(ne?ne.fields.certificado??ne.error.detail:void 0),Le=!l?.supervisado,Se=Ps.find(te=>te.name===c),ze=t.loading&&!l?a`<${F} label="Cargando el servidor" />`:null;l&&(ze=a`${Le?a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
            <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Este servidor se lanzó a mano</p>
            <p class="mt-0.5 text-nota">
              Sin su supervisor no se reinicia ni guarda secretos desde aquí: se apaga y se lanza en la consola de la máquina. Para que arranque con la
              máquina y se reinicie desde el panel, instálelo una vez con scripts\\instalar-servidor.ps1 (guía 1).
            </p>
          </div>`:null}
      ${l.aviso?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">${l.aviso}</p>`:null}
      <${a$} view=${l} />
      ${i.error?a`<${R} ...${i.error} onRetry=${i.reload} />`:null}
      ${i.data?a`<${n$}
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
        ${Ps.map(te=>a`<${t$}
            key=${te.name}
            field=${te}
            value=${g[te.name]??""}
            error=${f[te.name]}
            busy=${S.busy}
            disabled=${Le||d}
            onInput=${he=>{u(ro=>({...ro,[te.name]:he})),h(ro=>({...ro,[te.name]:void 0}))}}
            onSubmit=${()=>pe(te.name)}
          />`)}
      </section>`);let Ge=n.data,Eo=Ge?.pendiente_de_reinicio??[],oo=n.loading&&!Ge?a`<${F} label="Cargando la configuración" />`:null;Ge&&(oo=a`${Eo.length?a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status">
            <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">${Eo.length===1?"Un cambio espera un reinicio":`${Eo.length} cambios esperan un reinicio`}</p>
            <p class="mt-0.5 text-nota">
              ${Eo.join(", ")}. «Reiniciar» los aplica; si el servidor no arranca con ellos, su supervisor vuelve a la configuración anterior.
            </p>
          </div>`:null}
      <${o$}
        current=${Ge.certificado}
        next=${Ge.certificado_nuevo}
        file=${E}
        error=${Ee}
        busy=${P.busy}
        now=${Date.now()}
        onFile=${te=>{B(te),O(void 0),P.clear()}}
        onSubmit=${()=>{le()}}
      />
      <${r$}
        view=${Ge}
        editing=${$}
        draft=${v}
        error=${N}
        busy=${A.busy}
        onEdit=${z}
        onDraft=${te=>{k(te),y(void 0)}}
        onSave=${ae}
        onDefault=${ee}
        onCancel=${()=>w(null)}
      />`);let j=a`<${_} variant="secondary" busy=${Q.busy} disabled=${Le||d} onClick=${()=>p("reiniciar")}>Reiniciar<//>
    <${_}
      variant="secondary"
      disabled=${d}
      onClick=${()=>{t.reload(),n.reload(),i.reload()}}
      >Actualizar<//
    >`,ve=o==="estado"?t.error:o==="configuracion"?n.error:null;return a`<${J}
    help=${Te("/servidor")}
    title="Servidor"
    description="Cómo corre el servidor, sus reinicios, los secretos con que arranca, su configuración y su respaldo. Su supervisor lo arranca con la máquina y lo vuelve a arrancar si se cae."
    actions=${l?j:null}
  >
    ${d?a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status"><p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">El servidor está reiniciando</p><p class="mt-0.5 text-nota">La página vuelve sola cuando responda.</p></div>`:null}
    ${ve&&!d?a`<${R} ...${ve} onRetry=${o==="estado"?t.reload:n.reload} />`:null}
    <${fo} id="servidor" label="Partes del servidor" tabs=${b$} current=${o} onChange=${r}>
      ${o==="estado"?ze:o==="configuracion"?oo:a`<${$$} />`}
    <//>
    <${ge}
      id="servidor-confirmar"
      open=${c!==null}
      title=${c==="reiniciar"?"¿Reiniciar el servidor?":`¿Reemplazar «${Se?.label??""}»?`}
      description=${c==="reiniciar"?"El servidor se detiene en orden (termina la escritura en curso) y arranca otra vez, con el constructor de grafos y la configuración guardada. Durante ese minuto nadie entra.":"El supervisor guarda el valor nuevo y reinicia el servidor con él. Si es la contraseña de la base y está mal, el servidor no podrá abrir las cuentas."}
      confirmLabel=${c==="reiniciar"?"Reiniciar":"Reemplazar y reiniciar"}
      tone="danger"
      busy=${Q.busy||S.busy}
      onConfirm=${X}
      onCancel=${()=>p(null)}
    />
  <//>`}function h$({created:e,onDone:o}){let{usuario:r,enlace:t,vence:n,token:i}=e,s=!!(t&&i);return a`<div class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
    <${D} level=${2}>${r.service?`Token de la cuenta de servicio ${r.user}`:`Acceso de ${r.name}`}<//>
    <div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="alert">
      <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">${s?"El enlace y el token se muestran una sola vez":t?"Este enlace se muestra una sola vez":"Este token se muestra una sola vez"}</p>
      <p class="mt-0.5 text-nota">
        ${r.service?"Guárdelo en los secretos del script o de la integración continua, nunca en un repositorio. El servidor no lo guarda: si se pierde, hay que renovarlo.":`Entrégueselo a ${r.name} por un canal privado. El servidor no lo guarda: si se pierde, hay que emitir otro.`}
      </p>
    </div>
    ${t?a`<${po} id="enlace-primer-ingreso" label=${`Enlace de primer ingreso de ${r.user}`} value=${t} autofocus />
            <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
              Sirve una vez, hasta el ${Z(n)}: con él elige su contraseña. Si su rol lo exige, configura el segundo factor al entrar.
            </p>`:null}
    ${i?a`<${po} id="token-emitido" label=${`Token de ${r.user} (vence el ${ye(r.expires)})`} value=${i} autofocus=${!t} />`:null}
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} onClick=${o}>Ya lo guardé<//>
    </div>
  </div>`}var y$=["telefono","cargo","area","responsable","vinculo","fin_acceso"],Dx=/^[+\d][\d -]{6,19}$/;function Bs(e){let o=e.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase().split(/\s+/).map(r=>r.replace(/[^a-z0-9]/g,"")).filter(Boolean);return o.length<2?o[0]??"":`${o[0]?.[0]??""}${o.length>2?o.at(-2):o[1]}`}function _$(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase()}function x$(e,{text:o,role:r,area:t=""}){let n=_$(o.trim());return e.filter(i=>(!r||i.role===r)&&(!t||i.datos?.area===t)&&_$(`${i.user} ${i.name} ${i.email}`).includes(n))}var Os=/^[a-z0-9][a-z0-9._-]{0,38}[a-z0-9]$/,Is=/[\u0000-\u001f<>]/,Ix=/^[^\s<>@]+@[^\s<>@]+$/,w$=/^\d{4}-\d{2}-\d{2}$/,k$=864e5,ir=365,qx=new Set(["servidor","administrador","desconocido","scheduler","nuevo"]),Ns=["lector","contribuidor"],E$=[{value:"enlace",label:"Un enlace para elegir su contraseña (recomendado)"},{value:"enlace_y_token",label:"El enlace y además un token personal"},{value:"token",label:"Solo un token personal"}];function Lt(e){let o={telefono:"",cargo:"",area:"",responsable:"",vinculo:"interno",fin_acceso:"",solicitud:""};if(!e)return{usuario:"",nombre:"",email:"",rol:"",todos:!1,proyectos:[],dias:"180",vence:"",...o};let r=e.projects.includes("*"),t=e.datos??{};return{usuario:e.user,nombre:e.name,email:e.email,rol:e.role,todos:r,proyectos:r?[]:[...e.projects],dias:"180",vence:it(e.expires),...o,...Object.fromEntries(y$.flatMap(n=>t[n]?[[n,t[n]]]:[]))}}function S$(e){return{today:it(e.toISOString()),latest:it(new Date(e.getTime()+ir*k$).toISOString())}}function Ms(e){let o=Number(e);return Number.isInteger(o)&&o>=1&&o<=ir?void 0:`Indique un número entero de días, de 1 a ${ir}.`}function Bx(e,{initial:o,today:r,latest:t,self:n}){if(e.vence!==o.vence){if(!w$.test(e.vence)||Number.isNaN(Date.parse(e.vence)))return"Indique una fecha.";if(e.vence<r)return"La fecha ya pasó. Para quitarle el acceso, revoque el usuario.";if(e.vence>t)return`Elija una fecha dentro de los próximos ${ir} días.`;if(n&&e.vence<o.vence)return"No puede adelantar el vencimiento de su propio token: el panel dejaría de funcionar antes de lo previsto. Si necesita otro token, renuévelo."}}function C$(e,o){let r={};o.mode==="create"&&(Os.test(e.usuario)?qx.has(e.usuario)&&(r.usuario=`«${e.usuario}» está reservado por el sistema: elija otro usuario.`):r.usuario="Use de 2 a 40 caracteres: minúsculas, números, punto, guion o guion bajo, con una letra o un número al principio y al final.");let t=e.nombre.trim();(t.length<3||t.length>120||Is.test(t))&&(r.nombre="Escriba entre 3 y 120 caracteres, sin < ni >."),Ix.test(e.email.trim())||(r.email="Escriba un correo válido, como jperez@empresa.com."),e.servicio||Object.assign(r,Nx(e,o)),o.roles.includes(e.rol)?o.mode==="create"&&e.servicio&&!Ns.includes(e.rol)&&(r.rol="Una cuenta de servicio llega como mucho a contribuidor: un script no revisa ni administra."):r.rol="Elija un rol.",!e.todos&&e.proyectos.length===0&&(r.proyectos="Elija al menos un proyecto o marque «Todos los proyectos».");let n=o.mode==="create"?Ms(e.dias):Bx(e,o);if(n)r[o.mode==="create"?"dias":"vence"]=n;else if(!r.fin_acceso&&Ox(e)){let i=Math.ceil((Date.parse(`${e.fin_acceso}T23:59:59`)-Date.parse(`${o.today}T00:00:00`))/k$);o.mode==="create"&&Number(e.dias)>i&&(r.dias=`Su acceso termina antes: ponga ${i} días o menos.`),o.mode==="edit"&&e.vence!==o.initial.vence&&e.vence>e.fin_acceso&&(r.vence=`Trabaja hasta el ${e.fin_acceso}: elija esa fecha o una anterior.`)}return r}function Ox(e){return!e.servicio&&(e.vinculo??"interno")!=="interno"&&w$.test(e.fin_acceso??"")}function Nx(e,o){let r={},t=(e.telefono??"").trim();return t&&!Dx.test(t)&&(r.telefono="Escriba solo números, espacios o guiones, como 099 555 0123."),Is.test(e.cargo??"")&&(r.cargo="Escriba hasta 80 caracteres, sin < ni >."),Is.test(e.solicitud??"")&&(r.solicitud="Escriba hasta 200 caracteres, sin < ni >."),(e.vinculo??"interno")!=="interno"&&(e.fin_acceso?e.fin_acceso!==o.initial.fin_acceso&&e.fin_acceso<o.today&&(r.fin_acceso="Esa fecha ya pasó."):r.fin_acceso="Indique hasta cuándo trabaja con la empresa: su acceso termina ese día."),r}function qs(e){if(e.servicio)return{};let o=(e.vinculo??"interno")==="interno";return Object.fromEntries(y$.map(r=>[r,r==="fin_acceso"&&o?"":String(e[r]??(r==="vinculo"?"interno":"")).trim()]))}function A$(e){return e.todos?["*"]:e.proyectos}function R$(e){return{usuario:e.usuario,nombre:e.nombre.trim(),email:e.email.trim(),rol:e.rol,proyectos:A$(e),dias:Number(e.dias),...e.servicio?{servicio:!0}:e.entrega?{entrega:e.entrega}:{},...Mx(e),...!e.servicio&&(e.solicitud??"").trim()?{solicitud:(e.solicitud??"").trim()}:{}}}function Mx(e){let o=Object.entries(qs(e)).filter(([r,t])=>t&&!(r==="vinculo"&&t==="interno"));return o.length?{datos:Object.fromEntries(o)}:{}}function T$(e,o){let r={},t=e.nombre.trim(),n=e.email.trim(),i=A$(e);t!==o.name&&(r.nombre=t),n!==o.email&&(r.email=n),e.rol!==o.role&&(r.rol=e.rol),[...i].sort().join(",")!==[...o.projects].sort().join(",")&&(r.proyectos=i),e.vence!==it(o.expires)&&(r.vence=bd(e.vence));let s=qs(Lt(o)),l=Object.entries(qs(e)).filter(([c,p])=>p!==s[c]);return!o.service&&l.length&&(r.datos=Object.fromEntries(l)),r}function Tn({id:e,value:o,onChange:r,invalid:t=!1,describedBy:n}){let[i,s]=b(""),{options:l}=Qa(i,o),c=new Map(l.map(d=>[d.codigo,d.nombre])),p=l.filter(d=>!o.includes(d.codigo)).map(d=>({value:d.codigo,label:`${d.codigo} · ${d.nombre}`}));return a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <${va}
      id=${e}
      value=""
      options=${p}
      onChange=${d=>r([...o,d])}
      onText=${s}
      placeholder="Agregar un proyecto por nombre o código"
      invalid=${t}
      describedBy=${n}
    />
    ${o.length?a`<ul class="flex flex-wrap gap-1.5 p-0 list-none [&_li]:inline-flex [&_li]:items-center [&_li]:gap-1 [&_button]:inline-flex [&_button]:items-center [&_button]:justify-center [&_button]:w-5 [&_button]:h-5 [&_li]:py-0.5 [&_li]:pr-1 [&_li]:pl-2.5 [&_li]:rounded-full [&_button]:border-0 [&_button]:rounded-full [&_li]:bg-accion-tenue [&_button]:bg-transparent [&_button]:hover:bg-superficie [&_li]:text-nota [&_li]:text-accion-2 [&_button]:text-inherit" aria-label="Proyectos elegidos">
            ${o.map(d=>a`<li key=${d}>
                ${d}${c.has(d)?` · ${c.get(d)}`:""}
                <button type="button" aria-label=${`Quitar ${d}`} onClick=${()=>r(o.filter(m=>m!==d))}><${Ae} name="cerrar" size=${12} /></button>
              </li>`)}
          </ul>`:null}
  </div>`}var jx=["nombre","usuario","email","telefono","cargo","fin_acceso","rol","proyectos","entrega","dias","vence","solicitud"],Fx={lector:"Busca y lee.",contribuidor:"Además crea y completa entradas, sube documentos de sus proyectos y propone cambios.",revisor:"Además aprueba propuestas de otros y marca entradas verificadas.",admin:"Además gestiona usuarios, proyectos y este panel."},zx=[],Ux={};function Ln({mode:e,initial:o,draftKey:r,roles:t,users:n=zx,areas:i,expires:s,self:l=!1,accounts:c=!1,busy:p,error:d,fieldErrors:m=Ux,onSubmit:g,onCancel:u}){let[f,h]=Re(r,o),[$,w]=b({}),v=ke(),k=S$(new Date),C=s!==void 0&&Date.parse(s)<=Date.now();G(()=>{Object.keys(m).length&&w(z=>({...z,...m}))},[m]);function y(z,ae){h(le=>({...le,[z]:ae}));let ee=z==="todos"?"proyectos":z;w(le=>le[ee]?{...le,[ee]:void 0}:le)}function E(z){h(ae=>({...ae,servicio:z,dias:z?"":ae.dias||"180"})),w(ae=>({...ae,rol:void 0,dias:void 0}))}let B=z=>{if(z.preventDefault(),p)return;let ae=C$(f,{mode:e,roles:t,initial:o,self:l,...k});w(ae);let ee=jx.find(le=>ae[le]);ee?v(`user-${ee}`):g(f)},M=(z,ae=!1)=>[ae?`user-${z}-hint`:"",$[z]?`user-${z}-error`:""].filter(Boolean).join(" ")||void 0,O=z=>({id:`user-${z}`,value:String(f[z]??""),invalid:!!$[z],autocomplete:"off"}),L=e==="create"&&!!f.servicio,Q=L?t.filter(z=>Ns.includes(z)):t,S=z=>{let ae=e==="create"&&!L&&(f.usuario===""||f.usuario===Bs(f.nombre));y("nombre",z),ae&&y("usuario",Bs(z))},A=z=>{let ae=n.find(le=>le.user===z);if(!ae)return;let ee=ae.projects.includes("*");h(le=>({...le,rol:ae.role,todos:ee,proyectos:ee?[]:[...ae.projects]})),w(le=>({...le,rol:void 0,proyectos:void 0}))},P=C?`El token venció el ${Z(s)}. Para devolverle el acceso, renuévelo: se emite un token nuevo.`:`Ahora vence el ${Z(s)}. Si cambia la fecha, deja de funcionar al terminar ese día.`,X=a`<${x}
    id="user-usuario"
    label="Usuario"
    hint=${L?"Un nombre que diga qué script es, como ci-indexador. No se puede cambiar después.":"Se propone desde el nombre; ajústelo a su usuario de red. No se puede cambiar después."}
    error=${$.usuario}
  >
    <${q} ...${O("usuario")} onInput=${z=>y("usuario",z.trim().toLowerCase())} maxLength=${40} describedBy=${M("usuario",!0)} required />
  <//>`,pe=a`<${x} id="user-telefono" label="Teléfono (opcional)" hint="Para entregarle su acceso por un canal privado." error=${$.telefono}>
      <${q} ...${O("telefono")} onInput=${z=>y("telefono",z)} placeholder="099 555 0123" maxLength=${20} describedBy=${M("telefono",!0)} />
    <//>
    <${x} id="user-cargo" label="Cargo (opcional)" error=${$.cargo}>
      <${q} ...${O("cargo")} onInput=${z=>y("cargo",z)} maxLength=${80} describedBy=${M("cargo")} />
    <//>
    <${x} id="user-area" label="Área">
      <${V} id="user-area" value=${f.area} onChange=${z=>y("area",z)} options=${Zo(i,f.area)} />
    <//>
    <${x} id="user-responsable" label="Responde por su acceso" hint="Quien confirma cada cierto tiempo que todavía lo necesita.">
      <${V}
        id="user-responsable"
        value=${f.responsable}
        onChange=${z=>y("responsable",z)}
        options=${gr(n.filter(z=>z.user!==f.usuario),"Nadie todavía")}
        describedBy="user-responsable-hint"
      />
    <//>
    <${x} id="user-vinculo" label="Vínculo">
      <${V} id="user-vinculo" value=${f.vinculo} onChange=${z=>y("vinculo",z)} options=${Ua} />
    <//>
    ${f.vinculo!=="interno"?a`<${x} id="user-fin_acceso" label="Trabaja hasta" hint="Ese día su acceso termina, aunque el token dure más." error=${$.fin_acceso}>
            <${q}
              ...${O("fin_acceso")}
              type="date"
              min=${e==="create"?k.today:void 0}
              onInput=${z=>y("fin_acceso",z)}
              describedBy=${M("fin_acceso",!0)}
              required
            />
          <//>`:null}`;return a`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${B} noValidate>
    ${d?a`<${R} ...${d} />`:null}
    <section class="group/form-parte grid gap-3.5 pt-4 border-t border-linea first-of-type:pt-0 first-of-type:border-0" aria-labelledby="user-parte-persona">
      <${D} level=${2} id="user-parte-persona">${L?"La cuenta":"La persona"}<//>
      ${e==="create"&&c?a`<${Ne} id="user-servicio" checked=${L} onChange=${E} label="Es una cuenta de servicio: la usa un script o la integración continua, no una persona" />`:null}
      <div class="grid gap-4 @min-[34rem]:grid-cols-2">
        <${x} id="user-nombre" label="Nombre" error=${$.nombre}>
          <${q} ...${O("nombre")} onInput=${S} maxLength=${120} describedBy=${M("nombre")} required autofocus=${e==="create"} />
        <//>
        ${e==="create"?X:null}
        <${x} id="user-email" label="Correo" error=${$.email}>
          <${q} ...${O("email")} type="email" onInput=${z=>y("email",z)} maxLength=${200} describedBy=${M("email")} required />
        <//>
        ${L?null:pe}
      </div>
    </section>
    <section class="group/form-parte grid gap-3.5 pt-4 border-t border-linea first-of-type:pt-0 first-of-type:border-0" aria-labelledby="user-parte-acceso">
      <div class="group/actions flex flex-wrap items-center gap-2 justify-between group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${D} level=${2} id="user-parte-acceso">Qué puede hacer<//>
        ${e==="create"&&!L&&n.length?a`<div class="grid content-start gap-1 min-w-0">
                <label class="sr-only" for="user-copiar">Copiar el acceso de otra persona</label>
                <${V} id="user-copiar" value="" onChange=${A} options=${gr(n,"Copiar el acceso de…")} />
              </div>`:null}
      </div>
      <fieldset class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0">
        <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">Rol</legend>
        <div class="grid gap-2 @min-[34rem]:grid-cols-2">
          ${Q.map((z,ae)=>a`<label key=${z} class="grid content-start gap-x-2.5 p-3 border rounded-lg border-linea transition-colors cursor-pointer [grid-template-columns:auto_1fr] [&_input]:w-3.5 [&_input]:h-3.5 [&_input]:mt-0.5 has-[*:checked]:border-accion has-[*:focus-visible]:outline-2 has-[*:focus-visible]:outline-accion hover:bg-hundido has-[*:checked]:bg-accion-tenue [&_small]:text-nota [&_small]:text-suave has-[*:disabled]:cursor-not-allowed has-[*:disabled]:opacity-60 [&_input]:accent-accion [&_small]:[grid-column-start:2]">
              <input
                type="radio"
                name="user-rol"
                id=${ae?`user-rol-${z}`:"user-rol"}
                checked=${f.rol===z}
                disabled=${l}
                onChange=${()=>y("rol",z)}
                aria-describedby=${$.rol?"user-rol-error":void 0}
              />
              <span>${to(z)}</span>
              <small>${Fx[z]??""}</small>
            </label>`)}
        </div>
        ${l?a`<p class="wrap-anywhere text-nota text-tenue">No puede quitarse a sí mismo el rol de administrador.</p>`:null}
        ${$.rol?a`<p id="user-rol-error" class="text-nota font-medium text-error animate-cae">${$.rol}</p>`:null}
      </fieldset>
      <fieldset class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0">
        <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">Proyectos</legend>
        <${Ne}
          id="user-proyectos"
          checked=${f.todos}
          onChange=${z=>y("todos",z)}
          label="Todos los proyectos, también los que se creen después"
          describedBy=${M("proyectos")}
        />
        ${f.todos?null:a`<${Tn}
                id="user-proyectos-lista"
                value=${f.proyectos}
                onChange=${z=>y("proyectos",z)}
                invalid=${!!$.proyectos}
                describedBy=${M("proyectos")}
              />`}
        ${$.proyectos?a`<p id="user-proyectos-error" class="text-nota font-medium text-error animate-cae">${$.proyectos}</p>`:null}
      </fieldset>
    </section>
    <section class="group/form-parte grid gap-3.5 pt-4 border-t border-linea first-of-type:pt-0 first-of-type:border-0" aria-labelledby="user-parte-entrada">
      <${D} level=${2} id="user-parte-entrada">${e==="create"?"Cómo entra y hasta cuándo":"Hasta cuándo"}<//>
      <div class="grid gap-4 @min-[34rem]:grid-cols-2">
        ${e==="create"&&c&&!L?a`<${x}
                id="user-entrega"
                label="Cómo entra"
                hint="Con el enlace elige su contraseña (sirve una vez, por 24 horas); el token personal es para un Claude Code que no entra con su usuario y contraseña."
                error=${$.entrega}
              >
                <${V}
                  id="user-entrega"
                  value=${f.entrega??"enlace"}
                  onChange=${z=>y("entrega",z)}
                  options=${E$}
                  invalid=${!!$.entrega}
                  describedBy=${M("entrega",!0)}
                />
              <//>`:null}
        ${e==="create"?a`<${x}
                id="user-dias"
                label="Días de vigencia del token"
                hint=${L?"Elíjalos a mano: un token de un script que no vence es un riesgo.":"El token vence esa cantidad de días después de hoy."}
                error=${$.dias}
              >
                <${q} ...${O("dias")} type="number" onInput=${z=>y("dias",z)} min="1" max=${String(ir)} describedBy=${M("dias",!0)} required />
              <//>`:a`<${x} id="user-vence" label="El token vence" hint=${P} error=${$.vence}>
                <${q}
                  ...${O("vence")}
                  type="date"
                  onInput=${z=>y("vence",z)}
                  min=${k.today}
                  max=${k.latest}
                  describedBy=${M("vence",!0)}
                  disabled=${C}
                  required
                />
              <//>`}
        ${L||e!=="create"?null:a`<${x} id="user-solicitud" label="Solicitud o motivo (opcional)" hint="Queda para siempre en el registro de auditoría del alta: no escriba datos personales." error=${$.solicitud}>
                <${q} ...${O("solicitud")} onInput=${z=>y("solicitud",z)} placeholder="SOL-1042" maxLength=${200} describedBy=${M("solicitud",!0)} />
              <//>`}
      </div>
    </section>
    <div class="group/actions sticky bottom-0 flex flex-wrap items-center gap-2 -mx-4 -mb-4 px-4 py-3 border-t [border-bottom-right-radius:var(--radius-xl)] [border-bottom-left-radius:var(--radius-xl)] border-linea bg-superficie group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} type="submit" busy=${p}>${e==="create"?"Crear usuario":"Guardar cambios"}<//>
      <${_} variant="secondary" disabled=${p} onClick=${u}>Cancelar<//>
    </div>
  </form>`}function Pn(e=!0,{people:o=!1}={}){let r=T(e?"/config":null),t=T(e&&o?"/users":null);return{roles:r.data?.roles,areas:r.data?.areas,users:t.data,error:r.error,retry:()=>{r.reload()}}}var Vx="Lo que se entrega al usuario nuevo se muestra una sola vez: si sale ahora, se pierde y hay que emitirlo de nuevo. ¿Salir de todos modos?";function Hx(e,o){return e instanceof me&&e.code==="NO_PUBLIC_URL"?{...o,error:{...o.error,title:"Falta la dirección del servidor para el enlace"},fields:{entrega:"No se creó el usuario. Fije la dirección en Sistema → Servidor, o elija «Solo un token personal»."}}:e instanceof me&&e.code==="POSSIBLE_DUPLICATE"?{...o,error:{...o.error,title:"El usuario ya existe"},fields:{usuario:"Ya hay un usuario activo con ese nombre: ábralo desde Usuarios para editarlo o renovar su token."}}:o}function L$(){let e=Pn(!0,{people:!0}),o=Co(xe()),[r,t]=b(null),n=we(async l=>{t(await I.post("/users",R$(l)))},Hx),i=no(n.busy||r!==null,Vx);if(r)return a`<${J} title="Usuario creado">
      <${h$} created=${r} onDone=${()=>{i(),Be(`/usuarios/${r.usuario.user}`)}} />
    <//>`;let s=a`<${F} label="Preparando el formulario" />`;return e.roles?s=a`<${Ln}
      mode="create"
      initial=${{...Lt(),...o?{entrega:"enlace"}:{}}}
      accounts=${o}
      draftKey="usuario-nuevo"
      roles=${e.roles}
      users=${e.users}
      areas=${e.areas}
      busy=${n.busy}
      error=${n.failure?.error??null}
      fieldErrors=${n.failure?.fields}
      onSubmit=${n.submit}
      onCancel=${()=>Be("/usuarios")}
    />`:e.error&&(s=a`<${R} ...${e.error} onRetry=${e.retry} />`),a`<${J} title="Nuevo usuario">${s}<//>`}function Gx(e){let o=e.revisado_en?`Revisado el ${ye(e.revisado_en)} por ${e.revisado_por??"—"}.`:"Nunca se revisó.",r=e.vencida?`La revisión venció el ${se(e.vence_el)}${e.dias_vencida?`, hace ${e.dias_vencida===1?"1 día":`${e.dias_vencida} días`}`:""}.`:`La próxima revisión vence el ${se(e.vence_el)}.`;return`${o} ${r}`}function P$({user:e,review:o,roles:r,onRevoke:t,onDone:n}){let[i,s]=b(!1),[l,c]=b(e.role),[p,d]=b(e.projects.filter(u=>u!=="*")),m=re(async()=>{await I.post(`/users/${e.user}/revision`,{decision:"sigue",rol:e.role,proyectos:e.projects}),U({kind:"ok",title:"Acceso confirmado",detail:`${e.name} sigue con el mismo rol y los mismos proyectos.`}),n()}),g=re(async()=>{await I.post(`/users/${e.user}/revision`,{decision:"cambiar",rol:l,...e.projects.includes("*")&&!p.length?{}:{proyectos:p}}),U({kind:"ok",title:"Acceso cambiado",detail:`${e.name} quedó con su rol y sus proyectos nuevos.`}),s(!1),n()});return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave" aria-labelledby="usuario-revision">
    <h2 id="usuario-revision" class="m-0 leading-6 font-titulo text-[1.0625rem]">Revisión del acceso</h2>
    <p>${o.vencida?a`<${W} tone="warn" dot=${!0}>Por revisar<//> `:null}${Gx(o)}</p>
    <p class="text-suave text-nota">Confirme que el rol y los proyectos siguen siendo los que corresponden.</p>
    <div class="group/actions flex flex-wrap items-center gap-2">
      <${_} variant="secondary" busy=${m.busy} onClick=${()=>m.run()}>Sigue igual<//>
      <${_} variant="secondary" onClick=${()=>s(!0)}>Cambiar el rol o los proyectos<//>
      <${_} variant="danger" onClick=${t}>Revocar<//>
    </div>
    <${ge}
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
        <${V} id="revision-rol" value=${l} onChange=${c} options=${r} />
      <//>
      <${x} id="revision-proyectos" label="Proyectos" hint=${e.projects.includes("*")?"Hoy tiene todos; elegir algunos los acota.":void 0}>
        <${Tn} id="revision-proyectos" value=${p} onChange=${d} />
      <//>
    <//>
  </section>`}var D$=[{key:"cambios",label:"Fix y funcionalidades abiertos"},{key:"proyectos_y_modulos",label:"Proyectos y módulos"},{key:"asignaciones",label:"Asignaciones de las colas"}],I$="__nadie__";function Kx(e,o){let r={};for(let{key:t,label:n}of D$){if(!e[t].length)continue;let i=o[t]??"";if(!i)return{problem:`Elija a quién pasan «${n}», o «Dejar sin responsable».`};r[t]=i===I$?null:i}return{destinos:r}}function q$({user:e,viaReview:o=!1,onDone:r,onCancel:t}){let n=T(e?`/users/${e.user}/a-cargo`:null),i=T(e?"/users":null),[s,l]=b({}),[c,p]=b("");G(()=>{l({}),p("")},[e?.user]);let d=re(async()=>{if(!e||!n.data)return;let u=Kx(n.data,s);if("problem"in u){p(u.problem);return}let f=o?await I.post(`/users/${e.user}/revision`,{decision:"revocar",destinos:u.destinos}):await I.post(`/users/${e.user}/revoke`,{destinos:u.destinos});r(f)}),m=[{value:"",label:"Elija a quién pasa"},...(i.data??[]).filter(u=>u.active&&!u.service&&u.user!==e?.user).map(u=>({value:u.user,label:`${u.name} (${u.user})`})),{value:I$,label:"Dejar sin responsable"}],g=D$.filter(({key:u})=>n.data?.[u].length);return a`<${ge}
    id="revocar"
    open=${e!==null}
    title=${e?`¿Revocar a ${e.name}?`:""}
    description=${e?`El token de ${e.name} deja de funcionar al instante. La ficha USR-${e.user} queda archivada: sigue como autora de lo que escribió, y sus propuestas siguen esperando su revisión.`:""}
    confirmLabel="Revocar"
    tone="danger"
    busy=${d.busy}
    onConfirm=${()=>d.run()}
    onCancel=${t}
  >
    ${n.loading?a`<p class="text-suave">Buscando lo que tiene a cargo…</p>`:null}
    ${n.data&&!g.length?a`<p class="text-suave">No tiene nada a cargo.</p>`:null}
    ${n.data?.fuera_de_su_alcance?a`<p class="text-nota font-medium text-error" role="note">Tiene a cargo ${n.data.fuera_de_su_alcance} cosa(s) de proyectos que usted no administra: la revoca un administrador de todos los proyectos.</p>`:null}
    ${g.map(({key:u,label:f})=>a`<${x} key=${u} id=${`revocar-${u}`} label=${`${f} (${n.data?.[u].length??0})`} hint=${(n.data?.[u]??[]).slice(0,5).map(h=>h.id).join(", ")}>
        <${V}
          id=${`revocar-${u}`}
          value=${s[u]??""}
          onChange=${h=>{l({...s,[u]:h}),p("")}}
          options=${m}
        />
      <//>`)}
    ${c?a`<p class="text-nota font-medium text-error" role="alert">${c}</p>`:null}
  <//>`}var Qx={ninguno:"Sin segundo factor.",pendiente:"Segundo factor sin confirmar: todavía no cuenta.",activo:"Segundo factor activo."},Wx={ninguna:"Sin contraseña: no entra hasta recibir una temporal o un enlace para elegirla.",temporal:"Temporal: la cambia la próxima vez que entre.",propia:"Propia."};function B$({status:e,self:o=!1,busy:r=!1,onTemporary:t,onReset:n,onUnlock:i,onRemoveFactor:s}){let l=e.bloqueo;return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="cuenta-titulo">
    <${D} level=${2} id="cuenta-titulo">Contraseña del panel<//>
    <p>${Wx[e.contrasena]}</p>
    <p>${Qx[e.segundo_factor]}${e.segundo_factor==="activo"?` ${ta(e.codigos_respaldo??0)}.`:""}${e.segundo_factor!=="activo"&&e.segundo_factor_obligatorio?" Su rol lo exige: lo configura al entrar.":""}</p>
    ${e.fallos?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${Y(e.fallos,"intento fallido","intentos fallidos")} desde el último ingreso.</p>`:null}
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
      ${e.segundo_factor==="ninguno"?null:o?a`<${K} to="/cuenta">Su segundo factor, en Mi cuenta<//>`:a`<${_} variant="danger" busy=${r} onClick=${s}>Quitar segundo factor<//>`}
    </div>
  </section>`}function O$({user:e,password:o,self:r=!1,onDone:t}){return a`<div class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
    <${D} level=${2}>${r?"Su contraseña temporal":`Contraseña temporal de ${e.name}`}<//>
    <div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="alert">
      <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Esta contraseña se muestra una sola vez</p>
      <p class="mt-0.5 text-nota">
        ${r?"Su sesión se cerró: ingrese de nuevo con esta contraseña y elija una propia.":`Entréguela a ${e.name} por un canal privado. La cambia la primera vez que entre al panel; sus sesiones abiertas ya se cerraron.`}
      </p>
    </div>
    <${po} id="contrasena-emitida" label=${r?"Su contraseña temporal":`Contraseña temporal de ${e.user}`} value=${o} autofocus />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} onClick=${t}>Ya la guardé<//>
    </div>
  </div>`}function N$({reset:e,name:o,onDone:r}){let t=e.reinicia_segundo_factor?". También le quita el segundo factor: si su rol lo exige, configura uno nuevo al entrar":"",n=`Entrégueselo a ${o} por un canal privado, después de confirmar que es quien lo pide. Sirve una vez, hasta el ${Z(e.vence)}; con él elige su contraseña y sus sesiones abiertas se cierran${t}.`;return a`<div class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
    <${D} level=${2}>Enlace para ${o}<//>
    <div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="alert">
      <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Este enlace se muestra una sola vez</p>
      <p class="mt-0.5 text-nota">${n}</p>
    </div>
    <${po} id="enlace-restablecer" label=${`Enlace de ${e.usuario}`} value=${e.enlace} autofocus />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${_} onClick=${r}>Ya lo guardé<//>
    </div>
  </div>`}function M$({user:e,token:o,self:r=!1,sessionFollows:t=!0,onDone:n}){let i=`${r?"Su token":`Token de ${e.user}`} (vence el ${ye(e.expires)})`;return a`<div class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
    <${D} level=${2}>${r?"Su token nuevo":`Token de ${e.name}`}<//>
    <div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="alert">
      <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Este token se muestra una sola vez</p>
      ${r?a`<p class="mt-0.5 text-nota">
              Guárdelo ahora: el anterior ya no funciona, tampoco en Claude Code.${t?" El panel sigue con el nuevo solo mientras esta pestaña esté abierta.":""}
            </p>`:a`<p class="mt-0.5 text-nota">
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
  </div>`}function j$({user:e,self:o}){let r=null;e.active?e.service?r=a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Es una cuenta de servicio: la usa un script o la integración continua, entra solo con su token y no tiene contraseña ni segundo factor.</p>`:o&&(r=a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Es su propio usuario: no puede revocarlo ni quitarse el rol de administrador. Si renueva el token, el panel sigue con el nuevo.</p>`):r=a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Este usuario está revocado y su token no funciona; su ficha en el vault queda archivada y sigue como autora de lo que escribió. Para darle
      acceso otra vez, <${K} to="/usuarios/nuevo">créelo de nuevo<//> con el mismo usuario: recibe un token nuevo y la ficha vuelve a estar vigente.
    </p>`;let t=e.datos??{},n=e.service?null:a`<div class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
        <${D} level=${2}>La persona<//>
        <${_e}
          items=${[{label:"Cargo",value:t.cargo||"—"},{label:"Área",value:t.area||"—"},{label:"Teléfono",value:t.telefono||"—"},{label:"Responde por su acceso",value:t.responsable?a`<${K} to=${`/usuarios/${t.responsable}`}>${t.responsable}<//>`:"—"},{label:"Vínculo",value:$r(Ua,t.vinculo||"interno")},...t.fin_acceso?[{label:"Trabaja hasta",value:ye(`${t.fin_acceso}T12:00:00`)}]:[]]}
        />
      </div>`;return a`<div class="group/grid grid items-start gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(19rem,_100%),_1fr))]">
      <div class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
        <${D} level=${2}>Su acceso<//>
        <${_e}
        items=${[{label:"Usuario",value:a`<code>${e.user}</code>`},{label:"Nombre",value:e.name},{label:"Correo",value:e.email},{label:"Rol",value:nt(e)},{label:"Proyectos",value:Rr(e.projects)},{label:"Creado",value:Z(e.created)},{label:"El token vence",value:a`${Z(e.expires)} <${Jo} user=${e} />`},{label:"Ficha en el vault",value:a`<${Oe} id=${`USR-${e.user}`} />`}]}
      />
      </div>
      ${n}
    </div>
    ${r}`}var Yx="El token nuevo se muestra una sola vez: si sale ahora, se pierde y hay que renovarlo otra vez. ¿Salir de todos modos?",Xx="El enlace se muestra una sola vez: si sale ahora, se pierde y hay que dar otro. ¿Salir de todos modos?",Jx="La contraseña temporal se muestra una sola vez: si sale ahora, se pierde y hay que dar otra. ¿Salir de todos modos?",Zx=["lector","contribuidor","revisor","admin"].map(e=>({value:e,label:to(e)}));function F$({params:e}){let o=e.user??"",r=Os.test(o),t=`/users/${o}`,n=xe(),i=n?.user.user===o,s=Co(n),l=T(r?t:null),[c,p]=b("view"),[d,m]=b(null),[g,u]=b("180"),[f,h]=b(""),[$,w]=b(null),[v,k]=b(null),[C,y]=b(null),[E,B]=b(!1),M=T(r&&s?`${t}/cuenta`:null),O=Pn(c==="edit",{people:!0}),L=ke(),Q=re(async Ke=>{let Ro=await I.post(`${t}/renew`,{dias:Ke});i&&!s&&pt({token:Ro.token,user:Ro.usuario}),w(Ro)}),[S,A]=b(!1),[P,X]=b(!1),pe=Ke=>{let To=Ke?.sin_reasignar??[];U({kind:"ok",title:`Se revocó a ${l.data?.name??o}`,detail:To.length?`El token de ${o} ya no funciona. No se pudieron reasignar ${To.map(xr=>xr.id).join(", ")}: corríjalos a mano (Salud los muestra).`:`El token de ${o} ya no funciona; lo que tenía a cargo pasó a quien se eligió.`}),m(null),A(!0),l.reload()},z=re(async()=>{k(await I.post(`${t}/contrasena`))}),ae=re(async()=>{y(await I.post(`${t}/restablecer`,{segundo_factor:E}))}),ee=re(async()=>{await I.post(`${t}/desbloquear`),U({kind:"ok",title:`Se desbloqueó a ${o}`,detail:"Puede volver a iniciar sesión."}),M.reload()}),le=re(async()=>{await I.del(`${t}/segundo-factor`),U({kind:"ok",title:`Se quitó el segundo factor de ${o}`,detail:"Sus sesiones se cerraron; si su rol lo exige, configura uno nuevo al entrar."}),M.reload()}),N=no(Q.busy||$!==null||v!==null||C!==null,v?Jx:C?Xx:Yx);G(()=>{!S||l.data?.active!==!1||(A(!1),document.getElementById(ao)?.focus())},[S,l.data]);let ne=we(async Ke=>{if(!l.data)return;let Ro=T$(Ke,l.data);if(Object.keys(Ro).length){let To=await I.patch(t,Ro);i&&pt({user:To}),U({kind:"ok",title:"Cambios guardados",detail:`${To.name} (${To.user})`}),l.reload()}else U({kind:"ok",title:"No había cambios que guardar"});p("view"),L(ao)}),Ee=()=>{ne.clear(),p("edit")},Le=()=>{ne.clear(),p("view"),L(ao)},Se=()=>{u("180"),h(""),m("renew")},ze=async()=>{let Ke=Ms(g);if(Ke){h(Ke);return}await Q.run(Number(g)),m(null)},Ge=async()=>{await le.run(),m(null)},Eo=()=>{B(!1),m("reset")},oo=async()=>{await ae.run(),m(null)},j=async()=>{await z.run(),m(null)};if(!r)return a`<${J} title="Usuario">
      <${Ie} title="No existe ese usuario."><${K} to="/usuarios">Volver a Usuarios<//><//>
    <//>`;if($){let Ke=()=>{N(),w(null),l.reload(),L(ao)};return a`<${J} title=${i?"Su token nuevo":"Token renovado"}>
      <${M$} user=${$.usuario} token=${$.token} self=${i} sessionFollows=${!s} onDone=${Ke} />
    <//>`}if(C){let Ke=()=>{N(),y(null),M.reload(),L(ao)};return a`<${J} title="Enlace para elegir contraseña">
      <${N$} reset=${C} name=${l.data?.name??o} onDone=${Ke} />
    <//>`}if(v){let Ke=()=>{N(),k(null),M.reload(),L(ao)};return a`<${J} title="Contraseña temporal">
      <${O$} user=${v.usuario} password=${v.contrasena} self=${i} onDone=${Ke} />
    <//>`}let ve=l.data,te=l.loading?a`<${F} label="Cargando el usuario" />`:null;ve&&c==="edit"?(te=a`<${F} label="Preparando el formulario" />`,O.roles?te=a`<${Ln}
        mode="edit"
        initial=${Lt(ve)}
        roles=${O.roles}
        users=${O.users}
        areas=${O.areas}
        expires=${ve.expires}
        self=${i}
        busy=${ne.busy}
        error=${ne.failure?.error??null}
        fieldErrors=${ne.failure?.fields}
        onSubmit=${ne.submit}
        onCancel=${Le}
      />`:O.error&&(te=a`<${R} ...${O.error} onRetry=${O.retry} />`)):ve&&(te=a`<${j$} user=${ve} self=${i} />
      ${ve.active&&!i&&ve.revision?a`<${P$}
              user=${ve}
              review=${ve.revision}
              roles=${Zx}
              onRevoke=${()=>{X(!0),m("revoke")}}
              onDone=${l.reload}
            />`:null}
      ${ve.active&&!ve.service&&ce(ve.role,"revisor")?a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="ausencia-titulo">
              <${D} level=${2} id="ausencia-titulo">Ausencia<//>
              <${$a} user=${ve.user} until=${ve.ausente_hasta} onSaved=${l.reload} />
            </section>`:null}
      ${M.error?a`<${R} ...${M.error} onRetry=${M.reload} />`:null}
      ${ve.active&&!ve.service&&M.data?a`<${B$}
              status=${M.data}
              self=${i}
              busy=${z.busy||ae.busy||ee.busy||le.busy}
              onTemporary=${()=>m("temporary")}
              onReset=${Eo}
              onUnlock=${()=>ee.run()}
              onRemoveFactor=${()=>m("factor")}
            />`:null}`);let he=a`<${K} variant="secondary" to=${_a({usuario:o})}>Ver en la auditoría<//>`,ro=ve&&c==="view"?ve.active?a`<${_} variant="secondary" onClick=${Ee}>Editar<//>
            <${_} variant="secondary" onClick=${Se}>Renovar token<//>
            ${he}
            ${i?null:a`<${_}
                    variant="danger"
                    onClick=${()=>{X(!1),m("revoke")}}
                    >Revocar<//
                  >`}`:he:null;return a`<${J}
    title=${ve?c==="edit"?`Editar a ${ve.name}`:ve.name:o}
    mark=${ve?a`<${Yo} name=${ve.name} user=${ve.user} size="lg" />`:void 0}
    actions=${ro}
  >
    ${l.error?a`<${R} ...${l.error} onRetry=${l.reload} />`:null}
    ${te}
    ${ve?a`<${ge}
              id="renovar"
              open=${d==="renew"}
              title=${i?"¿Renovar su token?":`¿Renovar el token de ${ve.name}?`}
              description=${`Al confirmar, el token actual deja de funcionar y se emite uno nuevo, que se muestra una sola vez.${i&&!s?" El panel sigue con el nuevo.":""}`}
              confirmLabel="Renovar token"
              busy=${Q.busy}
              onConfirm=${ze}
              onCancel=${()=>m(null)}
            >
              <${x} id="renovar-dias" label="Días de vigencia del token nuevo" error=${f}>
                <${q}
                  id="renovar-dias"
                  type="number"
                  value=${g}
                  onInput=${Ke=>{u(Ke),h("")}}
                  min="1"
                  max=${String(ir)}
                  invalid=${!!f}
                  describedBy=${f?"renovar-dias-error":void 0}
                  required
                />
              <//>
            <//>
            <${q$}
              user=${d==="revoke"?ve:null}
              viaReview=${P}
              onDone=${pe}
              onCancel=${()=>m(null)}
            />
            <${ge}
              id="contrasena-temporal"
              open=${d==="temporary"}
              title=${i?"¿Darse una contraseña temporal?":`¿Dar una contraseña temporal a ${ve.name}?`}
              description=${`La contraseña actual deja de valer, se cierran las sesiones abiertas${i?", también esta,":""} y la cuenta se desbloquea. La temporal se muestra una sola vez y se cambia al entrar.`}
              confirmLabel="Dar contraseña temporal"
              busy=${z.busy}
              onConfirm=${j}
              onCancel=${()=>m(null)}
            />
            <${ge}
              id="enlace-contrasena"
              open=${d==="reset"}
              title=${`¿Dar a ${ve.name} un enlace para elegir su contraseña?`}
              description="Para quien la olvidó o todavía no tiene: el enlace sirve una vez y por 24 horas, y se muestra una sola vez. Al usarlo, su contraseña cambia y sus sesiones se cierran. Uno nuevo anula los anteriores sin usar."
              confirmLabel="Dar enlace"
              busy=${ae.busy}
              onConfirm=${oo}
              onCancel=${()=>m(null)}
            >
              <${Ne}
                id="enlace-segundo-factor"
                checked=${E}
                onChange=${B}
                label="También quitarle el segundo factor (perdió el teléfono y los códigos de respaldo)"
              />
            <//>
            <${ge}
              id="quitar-segundo-factor"
              open=${d==="factor"}
              title=${`¿Quitar el segundo factor de ${ve.name}?`}
              description="Para cuando perdió el teléfono y sus códigos de respaldo: se borran el factor y los códigos, y se cierran sus sesiones. Si su rol lo exige, configura uno nuevo al entrar."
              confirmLabel="Quitar segundo factor"
              tone="danger"
              busy=${le.busy}
              onConfirm=${Ge}
              onCancel=${()=>m(null)}
            />`:null}
  <//>`}var Dn={min:1024,max:65535};function z$(e,o){let r={};e.trim()||(r.nombre="Escriba un nombre que diga de quién es, por ejemplo «Claude Code de dfranco».");let t=Number(o);return(!/^\d+$/.test(o.trim())||t<Dn.min||t>Dn.max)&&(r.puerto=`Indique el puerto de vuelta que usará Claude Code, de ${Dn.min} a ${Dn.max}.`),r}function U$(e){return e==="manual"?"registrado a mano":"se registró solo"}function V$({clients:e,unavailable:o,registered:r,busy:t,failure:n,onRegister:i,onRemove:s,onDismiss:l}){let[c,p]=b(!1),[d,m]=b(""),[g,u]=b(""),[f,h]=b({}),$={...f,...n?.fields??{}},w=v=>{v.preventDefault();let k=z$(d,g);h(k),!Object.keys(k).length&&(i(d.trim(),Number(g)),p(!1),m(""),u(""))};return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="aplicaciones-titulo">
    <${D} level=${2} id="aplicaciones-titulo">Aplicaciones conectadas<//>
    ${o?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${o}</p>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Los Claude Code que piden tokens con el usuario y la contraseña de cada persona. Quitar uno corta ya todos sus tokens.</p>
            ${n?a`<${R} ...${n.error} />`:null}
            ${r?a`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
                    <p>Se registró «${r.nombre}». Dele este comando a su dueño: lo pega en una terminal de su PC.</p>
                    <${po} id="cliente-comando" label="Comando para Claude Code" value=${r.comando} autofocus />
                    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${_} variant="secondary" onClick=${l}>Listo<//></div>
                  </div>`:null}
            ${e?.length?a`<ul class="grid gap-1 p-0 list-none">
                    ${e.map(v=>a`<li key=${v.client_id}>
                        ${v.nombre} · <code class="wrap-anywhere">${v.client_id}</code> · ${U$(v.origen)} el ${Z(v.registrado)} ·
                        ${v.ultimo_uso?`último uso el ${Z(v.ultimo_uso)}`:"sin uso todavía"}
                        <${_} variant="danger" size="sm" busy=${t} onClick=${()=>s(v)}>Quitar<//>
                      </li>`)}
                  </ul>`:e?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Ninguna todavía: Claude Code se registra solo la primera vez que alguien entra con su usuario.</p>`:null}
            ${c?a`<form class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" onSubmit=${w} noValidate>
                    <${x} id="cliente-nombre" label="Nombre" error=${$.nombre??""}>
                      <${q} id="cliente-nombre" value=${d} onInput=${m} maxLength=${100} invalid=${!!$.nombre} required autofocus />
                    <//>
                    <${x} id="cliente-puerto" label="Puerto de vuelta" hint="El que se le pasa a Claude Code con --callback-port." error=${$.puerto??""}>
                      <${q} id="cliente-puerto" type="number" value=${g} onInput=${u} invalid=${!!$.puerto} describedBy="cliente-puerto-hint" required />
                    <//>
                    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
                      <${_} type="submit" busy=${t}>Registrar<//>
                      <${_} variant="secondary" disabled=${t} onClick=${()=>p(!1)}>Cancelar<//>
                    </div>
                  </form>`:a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
                    <${_} variant="secondary" onClick=${()=>p(!0)}>Registrar una a mano<//>
                  </div>`}`}
  </section>`}var H$=[{key:"user",label:"Usuario",sort:e=>e.name,render:e=>a`<${We} to=${`/usuarios/${e.user}`} title=${e.name} id=${e.user} mark=${a`<${Yo} name=${e.name} user=${e.user} />`} />`},{key:"area",label:"Área",sort:e=>e.datos?.area??"",render:e=>a`${e.datos?.area||"—"}${e.datos?.cargo?a`<span class="block text-nota text-tenue">${e.datos.cargo}</span>`:null}`},{key:"role",label:"Rol",sort:e=>nt(e),render:e=>nt(e)},{key:"status",label:"Estado",nowrap:!0,render:e=>a`<${Jo} user=${e} />`},{key:"projects",label:"Proyectos",nowrap:!0,render:e=>e.projects.length>2?a`${e.projects.slice(0,2).join(", ")}<span class="block text-nota text-tenue">y ${e.projects.length-2} más</span>`:Rr(e.projects)},{key:"expires",label:"Vence",nowrap:!0,sort:e=>e.expires,render:e=>ye(e.expires)}];function e0(e){return[{key:"kit",label:"Kit",nowrap:!0,render:o=>gp(o.kitUsage,e)},{key:"actividad",label:"Última actividad",nowrap:!0,sort:o=>o.kitUsage?.ultima_actividad??"",render:o=>o.kitUsage?.ultima_actividad?ye(o.kitUsage.ultima_actividad):"—"},{key:"entradas",label:"Entradas, 30 días",numeric:!0,sort:o=>o.kitUsage?.entradas_30d??0,render:o=>String(o.kitUsage?.entradas_30d??0)}]}function G$({users:e,kitVersion:o}){let r=o?[...H$,...e0(o)]:H$;return a`<${de} caption="Usuarios" columns=${r} rows=${e} rowKey=${t=>t.user} pageSize=${25} start=${{key:"user"}} empty="Ningún usuario coincide con esos filtros." />`}var o0="Claude Code entra con el usuario y la contraseña de cada persona solo con las cuentas en la base de datos y la dirección del servidor fijada en Sistema → Servidor; hasta entonces, cada uno entra con su token personal.";function K$({params:e={}}){let o=T("/users"),r=T("/config"),t=xe(),n=Ko(t?.user),i=T(n?"/kit":null),[s,l]=b(!1),[c,p]=b(e.sin_actividad==="si"),[d,m]=b(!1),[g,u]=b(e.por_revisar==="si"),f=T(g?"/users?por_revisar=true":null),[h,$]=io("usuarios",{text:"",role:"",area:""}),w=mp(o.data??[],i.data),v=w.filter(A=>!A.active).length,k=x$(fp(s?w:w.filter(A=>A.active),{idle:c,outdated:d}),h),C=i.data?.dias_sin_actividad??14,y=Co(t),E=T(y&&n?"/oauth/clients":null),[B,M]=b(null),[O,L]=b(null),Q=we(async(A,P)=>{M(await I.post("/oauth/clients",{nombre:A,puerto:P})),E.reload()}),S=re(async()=>{O&&(await I.del(`/oauth/clients/${encodeURIComponent(O.client_id)}`),U({kind:"ok",title:`Se quitó «${O.nombre}»`,detail:"Sus tokens ya no sirven: quien la usaba vuelve a entrar desde Claude Code."}),L(null),E.reload())});return a`<${J}
    help=${Te("/usuarios")} title="Usuarios" actions=${a`<${K} to="/usuarios/nuevo" variant="primary">Nuevo usuario<//>`}>
    ${o.error?a`<${R} ...${o.error} onRetry=${o.reload} />`:null}
    ${i.error?a`<${R} ...${i.error} onRetry=${i.reload} />`:null}
    ${o.data?a`<div class="group/listing p-0 border rounded-xl border-linea/70 bg-superficie shadow-suave [&_[role=tabpanel]]:gap-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
            <div class="group/listing-tools flex flex-wrap items-center gap-2 px-4 py-3">
              <div class="flex items-center gap-2 h-8.5 w-full max-w-80 px-3 border rounded-full border-linea bg-superficie text-tenue shadow-suave transition-colors group-[&]/listing-tools:max-w-72 focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-accion hover:border-control">
                <label class="sr-only" for="usuarios-filtro">Filtrar por nombre, usuario o correo</label>
                <${Ae} name="buscar" />
                <input
                  id="usuarios-filtro"
                  class="flex-1 min-w-0 border-0 outline-none bg-transparent text-tinta placeholder:text-tenue"
                  type="search"
                  autocomplete="off"
                  placeholder="Nombre, usuario o correo"
                  value=${h.text}
                  onInput=${A=>$({...h,text:A.currentTarget.value})}
                />
              </div>
              <label class="sr-only" for="usuarios-rol">Rol</label>
              <${V}
                id="usuarios-rol"
                value=${h.role}
                onChange=${A=>$({...h,role:A})}
                options=${[{value:"",label:"Todos los roles"},...Object.keys(Wt).map(A=>({value:A,label:to(A)}))]}
              />
              <label class="sr-only" for="usuarios-area">Área</label>
              <${V}
                id="usuarios-area"
                value=${h.area??""}
                onChange=${A=>$({...h,area:A})}
                options=${[{value:"",label:"Todas las áreas"},...Zo(r.data?.areas).slice(1)]}
              />
              ${v?a`<${Ne} id="ver-revocados" checked=${s} onChange=${l} label=${`Mostrar los revocados (${v})`} />`:null}
              <${Ne} id="sin-actividad" checked=${c} onChange=${p} label=${`Sin actividad en ${C} días`} />
              <${Ne} id="kit-desactualizado" checked=${d} onChange=${m} label="Kit desactualizado" />
              <${Ne} id="por-revisar" checked=${g} onChange=${u} label="Accesos por revisar" />
            </div>
            ${g?a`${f.error?a`<${R} ...${f.error} onRetry=${f.reload} />`:null}
                    <div class="px-4 pb-3">
                      ${f.data?a`<${Sa} reviews=${f.data} empty="No hay accesos por revisar." />`:a`<${F} label="Buscando los accesos por revisar" />`}
                    </div>`:a`<${G$} users=${k} kitVersion=${i.data?.version} />`}
            <p class="px-4 py-2 border-t border-linea text-nota text-suave" aria-live="polite">${k.length} de ${Y(w.length,"usuario","usuarios")}</p>
          </div>`:o.loading?a`<${F} label="Cargando los usuarios" />`:null}
    ${E.error?a`<${R} ...${E.error} onRetry=${E.reload} />`:null}
    <${V$}
      clients=${E.data??null}
      unavailable=${y?void 0:o0}
      registered=${B}
      busy=${Q.busy||S.busy}
      failure=${Q.failure}
      onRegister=${(A,P)=>Q.submit(A,P)}
      onRemove=${L}
      onDismiss=${()=>M(null)}
    />
    <${ge}
      id="quitar-cliente"
      open=${O!==null}
      title=${O?`¿Quitar «${O.nombre}»?`:""}
      description="Todos los tokens que obtuvo dejan de servir ahora mismo. Si Claude Code se registra solo, vuelve a aparecer la próxima vez que alguien entre con él."
      confirmLabel="Quitar"
      tone="danger"
      busy=${S.busy}
      onConfirm=${()=>S.run()}
      onCancel=${()=>L(null)}
    />
  <//>`}var Q$={token:"Token",certificado:"Certificado",credencial_git:"Credencial de GitLab",revision:"Revisión del conocimiento",documento:"Documento para revisar",fin_acceso:"Fin de acceso",prueba_respaldo:"Prueba del respaldo"};function r0(e){return e<0?e===-1?"venció ayer":`venció hace ${-e} días`:e===0?"vence hoy":e===1?"mañana":`en ${e} días`}function t0(e){return e.dias<0?"danger":e.avisa?"warn":"neutral"}function a0(e){let o=new URLSearchParams({dias:"90"});return e.clase&&o.set("clase",e.clase),e.proyecto&&o.set("proyecto",e.proyecto),`/expiries?${o}`}var n0=[{key:"vence",label:"Vence",nowrap:!0,sort:e=>e.vence,render:e=>se(e.vence)},{key:"dias",label:"Cuándo",nowrap:!0,sort:e=>e.dias,render:e=>a`<${W} tone=${t0(e)} dot=${!0}>${r0(e.dias)}<//>`},{key:"clase",label:"Qué",render:e=>Q$[e.clase]??e.clase},{key:"nombre",label:"Nombre",render:e=>a`<span class="wrap-anywhere">${e.nombre}</span>${e.proyecto?a`<span class="block text-nota text-suave">${e.proyecto}</span>`:null}`},{key:"enlace",label:"",render:e=>a`<${K} to=${e.enlace} variant="secondary">Ver<//>`}];function W$(){let[e,o]=io("vencimientos",{clase:"",proyecto:""}),r=T(a0(e));return a`<${J}
    help=${Te("/vencimientos")}
    title="Vencimientos"
    description="Lo que vence en los próximos 90 días y lo ya vencido, en una sola lista."
  >
    <div class="flex flex-wrap items-end gap-3">
      <${x} id="vencimientos-clase" label="Qué">
        <${V}
          id="vencimientos-clase"
          value=${e.clase}
          onChange=${t=>o({...e,clase:t})}
          options=${[{value:"",label:"Todo"},...Object.entries(Q$).map(([t,n])=>({value:t,label:n}))]}
        />
      <//>
      <${x} id="vencimientos-proyecto" label="Proyecto">
        <${He} id="vencimientos-proyecto" value=${e.proyecto} onChange=${t=>o({...e,proyecto:t})} first="Todos" />
      <//>
    </div>
    ${r.error?a`<${R} ...${r.error} onRetry=${r.reload} />`:null}
    ${r.data?a`<${de}
            caption="Lo que vence"
            columns=${n0}
            rows=${r.data.vencimientos}
            rowKey=${t=>`${t.clase}:${t.id}`}
            empty="Nada vence en los próximos 90 días."
          />`:r.loading?a`<${F} label="Cargando los vencimientos" />`:null}
  <//>`}function i0(e){return e?`/work?${new URLSearchParams({proyecto:e})}`:"/work"}function In(e,o){return e.length?a`<details class="group/work">
    <summary class="cursor-pointer font-medium" aria-label=${`${e.length} ${o}`}>${e.length}</summary>
    <ul class="grid gap-1 p-0 mt-1 list-none">
      ${e.map(r=>a`<li key=${r.id} class="text-nota">
          <${K} to=${`/entradas/${r.id}`}>${r.id}<//> · ${r.titulo} · ${r.dias===1?"1 día":`${r.dias} días`}
          ${r.detalle?a`<span class="block text-suave wrap-anywhere">${r.detalle}</span>`:null}
        </li>`)}
    </ul>
  </details>`:a`<span class="text-suave">0</span>`}function s0(e){let o=Math.max(...e.map(r=>r.dias));return e.length?` (el más antiguo, ${o===1?"1 día":`${o} días`})`:""}var l0=[{key:"usuario",label:"Persona",render:e=>a`<span class="font-medium">${e.nombre??e.usuario}</span><span class="block text-nota text-suave">${e.usuario}</span>`},{key:"estado",label:"Estado",nowrap:!0,sort:e=>Number(e.frenado),render:e=>e.frenado?a`<${W} tone="danger" dot=${!0}>Frenada<//><span class="block text-nota text-suave">${e.motivos.join(" ")}</span>`:a`<${W} tone="ok" dot=${!0}>Puede seguir<//>`},{key:"esperando_qa",label:"Esperan a QA",sort:e=>e.esperando_qa.length,render:e=>a`${In(e.esperando_qa,"esperan a QA")}<span class="text-nota text-suave">${s0(e.esperando_qa)}</span>`},{key:"devueltas",label:"Devueltas",sort:e=>e.devueltas.length,render:e=>In(e.devueltas,"devueltas")},{key:"sin_integrar",label:"Sin integrar",sort:e=>e.sin_integrar.length,render:e=>In(e.sin_integrar,"sin integrar")},{key:"sin_evidencia",label:"Sin evidencia",sort:e=>e.sin_evidencia.length,render:e=>In(e.sin_evidencia,"sin evidencia")}];function Y$(){let[e,o]=io("seguimiento",{project:""}),r=T(i0(e.project)),t=r.data?.personas??[],n=t.filter(i=>i.frenado).length;return a`<${J}
    help=${Te("/seguimiento")}
    title="Seguimiento"
    description="Lo que cada persona tiene abierto en el ciclo: lo que espera a QA, lo devuelto y lo verificado que no llegó a la rama principal."
  >
    <div class="flex flex-wrap items-end gap-3">
      <${x} id="seguimiento-proyecto" label="Proyecto">
        <${He} id="seguimiento-proyecto" value=${e.project} onChange=${i=>o({project:i})} first="Todos" />
      <//>
      ${r.data?a`<p class="text-nota text-suave" aria-live="polite">${n===1?"1 persona frenada":`${n} personas frenadas`}; el tope de cambios esperando a QA es ${r.data.tope}.</p>`:null}
    </div>
    ${r.error?a`<${R} ...${r.error} onRetry=${r.reload} />`:null}
    ${r.data?a`<${de}
            caption="Lo que cada persona tiene abierto"
            columns=${l0}
            rows=${t}
            rowKey=${i=>i.usuario}
            empty="Nadie tiene nada abierto en el ciclo."
          />`:r.loading?a`<${F} label="Cargando el seguimiento" />`:null}
  <//>`}function d0(e,o,r){let t=`${Y(e.total,"entrada","entradas")}; muestra de ${e.muestra.length}, abiertas ${o}.`;return r?t:`${t} Abra cada una antes de aceptar el grupo.`}function X$({groups:e,seen:o,opening:r,preview:t=null,accepting:n,onOpen:i,onAccept:s}){return e.length?a`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    ${e.map((l,c)=>{let p=cf(l,o),d=l.muestra.filter(g=>o.includes(g.id)).length,m=`catalogo-grupo-${c}`;return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" key=${l.grupo} aria-labelledby=${m}>
        <${D} level=${3} id=${m}>${_n(l)} · ${l.autor||"sin autor"} · ${se(l.dia)}<//>
        <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
          ${d0(l,d,p)}
        </p>
        <ul class="grid gap-1 p-0 list-none">
          ${l.muestra.map(g=>a`<li key=${g.id}>
              <${_} variant="ghost" size="sm" busy=${r===g.id} onClick=${()=>i(g.id)}>
                ${o.includes(g.id)?"Abierta":"Abrir"}
              <//>
              ${g.titulo} <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${g.id}</span>
              ${t?.id===g.id?a`<pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap" tabindex="0" aria-label=${`Contenido de ${g.id}`}>${t.cuerpo}</pre>`:null}
            </li>`)}
        </ul>
        <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${_} busy=${n===l.grupo} disabled=${!p} onClick=${()=>s(l)}>Aceptar el grupo<//>
        </div>
      </section>`})}
  </div>`:a`<${Ie} title="No hay catálogo esperando aceptación." />`}var p0=[{key:"entrada",label:"Entrada",render:e=>a`<${We} mark=${a`<${Ao} type=${e.tipo} />`} to=${`/entradas/${e.id}`} title=${e.titulo} id=${e.id} />`},{key:"tipo",label:"Tipo",nowrap:!0,render:e=>Fe(e.tipo)},{key:"proyecto",label:"Proyecto",nowrap:!0,render:e=>e.proyecto??"—"},{key:"verificado_por",label:"La verificó",nowrap:!0,render:e=>e.verificado_por??"—"},{key:"fecha_verificacion",label:"Verificada el",nowrap:!0,render:e=>se(e.fecha_verificacion)},{key:"revisar_en",label:"Se revisa desde",nowrap:!0,render:e=>se(e.revisar_en)}];function J$({rows:e}){return a`<${de}
    caption="Conocimiento para revisar de nuevo"
    columns=${p0}
    rows=${e}
    rowKey=${o=>o.id}
    empty="No hay conocimiento verificado que deba revisarse de nuevo."
  />`}function c0(e){if(!e?.length)return null;let o=e.map(r=>`${r.por} (${r.resultado}): ${r.nota??""}`).join(`
`);return a`<${W} tone="warn" dot=${!0}><span title=${o}>Reportada</span><//>`}function u0(e){return e?a`<${W} tone="info" dot=${!0}><${K} to=${`/propuestas/${e}`}>Propuesta pendiente<//><//>`:null}var m0=[{key:"entrada",label:"Entrada",render:e=>a`<${We} mark=${a`<${Ao} type=${e.tipo} />`} to=${`/entradas/${e.id}`} title=${e.titulo} id=${e.id} /> ${c0(e.reportada)} ${ps(e.evidencia)}
        ${u0(e.propuesta_pendiente)}
        ${gs(e)?a`<span class="block text-nota text-suave" title="Por qué está arriba">${gs(e)}</span>`:null}`},{key:"tipo",label:"Tipo",nowrap:!0,render:e=>Fe(e.tipo)},{key:"proyecto",label:"Proyecto",nowrap:!0,render:e=>e.proyecto??"—"},{key:"modulo",label:"Módulo",nowrap:!0,render:e=>e.modulo??"—"},{key:"autor",label:"Autor",nowrap:!0,render:e=>e.autor||"—"},{key:"estado",label:"Estado",nowrap:!0,render:e=>a`<${ko} value=${e.estado} />`},{key:"espera",label:"En espera",nowrap:!0,render:e=>a`<span title=${`Desde el ${se(e.espera_desde??e.creado)}`}>${Y(e.dias_en_espera,"día","días")}</span>`}];function Z$({rows:e,onReassign:o}){let r={key:"asignado",label:"Asignado",render:t=>a`<${Cn} asignado=${t.asignado} venceEl=${t.vence_el} vencido=${t.vencido} onReassign=${o?()=>o(t):void 0} />`};return a`<${de}
    caption="Conocimiento por verificar"
    columns=${[...m0,r]}
    rows=${e}
    rowKey=${t=>t.id}
    empty="No hay conocimiento esperando verificación con esos filtros."
  />`}var ob=[...Nr.estado_cambio,...Nr.estado_decision],js={tab:"conocimiento",filters:hn,offset:0,catalogProject:""},f0=[["estado",e=>ob.includes(e)],["evidencia",e=>ms.some(o=>o.value===e)],["espera",e=>us.some(o=>String(o)===e)],["espera_desde",e=>fs.some(o=>o.value===e&&e!=="")],["orden",e=>e==="antiguedad"]];function g0(e,o={}){let r=f0.filter(([t,n])=>typeof o[t]=="string"&&n(o[t]));return r.length?{...js,filters:{...hn,...Object.fromEntries(r.map(([t])=>[t,o[t]]))}}:{...js,...e,filters:{...hn,...e.filters}}}function eb(e){return e==="catalogo"||e==="revision"?e:"conocimiento"}function rb({params:e={}}){let[o,r]=b(null),[t,n]=io("verificacion",js,P=>g0(P,e)),{filters:i}=t,s=T(t.tab==="conocimiento"?df(i,t.offset):null),l=T(t.tab==="catalogo"?pf(t.catalogProject):null),c=t.reviewProject??"",p=t.reviewOffset??0,d=T(t.tab==="revision"?bf(c,p):null);qo(s.data?.total,t.offset,kt,P=>n({...t,offset:P})),qo(d.data?.total,p,Et,P=>n({...t,reviewOffset:P}));let[m,g]=b([]),[u,f]=b(null),[h,$]=b(void 0),[w,v]=b(void 0),k=P=>n({...t,filters:P,offset:0}),C=P=>X=>k({...i,[P]:X}),y=re(async P=>{$(P);try{let X=await I.get(`/entries/${P}`);f({id:X.id,titulo:X.titulo,tipo:X.tipo,cuerpo:X.body??""}),g(pe=>pe.includes(P)?pe:[...pe,P])}finally{$(void 0)}}),E=re(async P=>{v(P.grupo);try{let X=await I.post("/verification/groups/accept",uf(P,m)),pe=X.omitidas.length?`; ${Y(X.omitidas.length,"quedó afuera","quedaron afuera")}: ${X.omitidas.map(z=>`${z.id} (${z.motivo})`).join(", ")}`:"";U({kind:"ok",title:`Grupo aceptado: ${_n(P)}`,detail:`${Y(X.verificadas,"entrada verificada","entradas verificadas")}${pe}`})}catch(X){throw X instanceof me&&X.code==="VERSION_CONFLICT"&&l.reload(),X}finally{v(void 0)}f(null),l.reload()}),B=s.data?.por_clase??l.data?.por_clase??d.data?.por_clase,M=T("/indicators"),O=[{key:"conocimiento",label:"Conocimiento",...B?{count:B.conocimiento}:{}},{key:"catalogo",label:"Catálogo",...B?{count:B.catalogo}:{}},{key:"revision",label:"Para revisar de nuevo",...B?.revision!==void 0?{count:B.revision}:{}}],L=a`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <div class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="group" aria-label="Filtrar el conocimiento">
      <${x} id="verificacion-proyecto" label="Proyecto">
        <${He} id="verificacion-proyecto" value=${i.proyecto} onChange=${C("proyecto")} first="Todos" />
      <//>
      <${x} id="verificacion-tipo" label="Tipo">
        <${V} id="verificacion-tipo" value=${i.tipo} onChange=${C("tipo")} options=${en(cs,"Todos")} />
      <//>
      <${x} id="verificacion-orden" label="Orden">
        <${V} id="verificacion-orden" value=${i.orden} onChange=${C("orden")} options=${lf} />
      <//>
      <${x} id="verificacion-estado" label="Estado">
        <${V}
          id="verificacion-estado"
          value=${i.estado}
          onChange=${C("estado")}
          options=${[{value:"",label:"Todos"},...ob.map(P=>({value:P,label:P}))]}
        />
      <//>
      <details class="[grid-column:1_/_-1] [&>div]:grid [&>div]:items-start [&>div]:gap-3 [&>summary]:w-fit [&>div]:mt-3 [&>summary]:text-nota [&>summary]:font-medium [&>summary]:text-accion [&>div]:animate-cae [&>div]:[grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))]" open=${!!(i.modulo||i.autor||i.espera||i.evidencia||i.espera_desde)}>
        <summary>Más filtros: módulo, autor, espera y evidencia</summary>
        <div>
          <${x} id="verificacion-modulo" label="Módulo" hint="Su ID, como MOD-ERP-CXC.">
            <${q} id="verificacion-modulo" value=${i.modulo} onInput=${C("modulo")} />
          <//>
          <${x} id="verificacion-autor" label="Autor">
            <${q} id="verificacion-autor" value=${i.autor} onInput=${C("autor")} />
          <//>
          <${x} id="verificacion-espera" label="En espera">
            <${V}
              id="verificacion-espera"
              value=${i.espera}
              onChange=${C("espera")}
              options=${[{value:"",label:"Cualquiera"},...us.map(P=>({value:String(P),label:`Más de ${P} días`}))]}
            />
          <//>
          <${x} id="verificacion-espera-desde" label="Contar la espera desde">
            <${V} id="verificacion-espera-desde" value=${i.espera_desde} onChange=${C("espera_desde")} options=${fs} />
          <//>
          <${x} id="verificacion-evidencia" label="Evidencia">
            <${V}
              id="verificacion-evidencia"
              value=${i.evidencia}
              onChange=${C("evidencia")}
              options=${[{value:"",label:"Cualquiera"},...ms]}
            />
          <//>
        </div>
      </details>
    </div>
    ${s.error?a`<${R} ...${s.error} onRetry=${s.reload} />`:null}
    ${s.data?a`<p id="verificacion-total" class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite" tabindex="-1">
              ${Y(s.data.total,"entrada espera","entradas esperan")} verificación${i.orden==="antiguedad"?", de la más antigua a la más nueva.":": arriba lo más leído, lo reportado y lo más grave; debajo de cada entrada, por qué."}
            </p>
            <${Z$}
              rows=${s.data.results}
              onReassign=${P=>r({ids:[P.id],project:P.proyecto??"",kind:"revision",title:P.id})}
            />
            ${s.data.total>kt?a`<${co}
                    offset=${t.offset}
                    limit=${kt}
                    total=${s.data.total}
                    busy=${s.loading}
                    onChange=${P=>n({...t,offset:P})}
                  />`:null}`:s.loading?a`<${F} label="Cargando la cola" />`:null}
  </div>`,Q=a`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <div class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="group" aria-label="Filtrar el catálogo">
      <${x} id="catalogo-proyecto" label="Proyecto">
        <${He}
          id="catalogo-proyecto"
          value=${t.catalogProject}
          onChange=${P=>n({...t,catalogProject:P})}
          first="Todos"
        />
      <//>
    </div>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      El catálogo describe lo que existe y suele cargarse en tandas: se acepta por grupo, después de abrir la muestra que eligió el servidor.
    </p>
    ${l.error?a`<${R} ...${l.error} onRetry=${l.reload} />`:null}
    ${l.data?a`<${X$}
            groups=${l.data.grupos}
            seen=${m}
            opening=${h}
            preview=${u}
            accepting=${w}
            onOpen=${y.run}
            onAccept=${E.run}
          />`:l.loading?a`<${F} label="Cargando el catálogo" />`:null}
  </div>`,S=a`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <div class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="group" aria-label="Filtrar lo que hay que revisar de nuevo">
      <${x} id="revision-proyecto" label="Proyecto">
        <${He}
          id="revision-proyecto"
          value=${c}
          onChange=${P=>n({...t,reviewProject:P,reviewOffset:0})}
          first="Todos"
        />
      <//>
    </div>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      El conocimiento, las decisiones y la arquitectura verificados se revisan de nuevo a los 180 días: si siguen vigentes, se verifican otra vez con lo
      que se comprobó; si no, se devuelven o se propone retirarlos.
    </p>
    ${d.error?a`<${R} ...${d.error} onRetry=${d.reload} />`:null}
    ${d.data?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${Y(d.data.total,"entrada","entradas")} para revisar de nuevo, de la que venció primero a la última.</p>
            <${J$} rows=${d.data.results} />
            ${d.data.total>Et?a`<${co}
                    offset=${p}
                    limit=${Et}
                    total=${d.data.total}
                    busy=${d.loading}
                    onChange=${P=>n({...t,reviewOffset:P})}
                  />`:null}`:d.loading?a`<${F} label="Cargando lo que hay que revisar de nuevo" />`:null}
  </div>`,A={conocimiento:L,catalogo:Q,revision:S};return a`<${J}
    help=${Te("/verificacion")}
    title="Verificación"
    description="El conocimiento se abre y se verifica de a una entrada; el catálogo se acepta por grupo, después de abrir una muestra; lo verificado se revisa de nuevo a los 180 días."
  >
    ${B&&M.data?a`<p class="px-3 py-2 rounded-lg font-medium">${hf(B.conocimiento,M.data.semanas)}</p>`:null}
    <${fo}
      id="verificacion"
      label="Clases de la cola"
      tabs=${O}
      current=${t.tab}
      onChange=${P=>n({...t,tab:eb(P)})}
      >${A[eb(t.tab)]}<//
    >
    <${Hr}
      target=${o}
      onDone=${()=>{r(null),s.reload()}}
      onCancel=${()=>r(null)}
    />
  <//>`}var $0={devuelta:{tone:"danger",label:"Devuelta"},verificada:{tone:"ok",label:"Verificada"},reportada:{tone:"warn",label:"Reportada"},propuesta_aprobada:{tone:"ok",label:"Propuesta aprobada"},propuesta_rechazada:{tone:"danger",label:"Propuesta rechazada"},propuesta_nueva:{tone:"warn",label:"Para revisar"},por_verificar:{tone:"warn",label:"Para verificar"},pregunta:{tone:"neutral",label:"Pregunta"}};function tb({notices:e,links:o,unread:r}){return e.length?a`<ul class="grid gap-1 p-0 list-none">
    ${e.map(t=>{let n=$0[t.tipo]??{tone:"neutral",label:t.tipo},i=t.propuesta&&o?`/propuestas/${t.propuesta}`:t.entrada&&o?`/entradas/${t.entrada}`:void 0;return a`<li key=${t.id}>
        <${W} tone=${n.tone} dot=${!0}>${n.label}<//>${r.has(t.id)?a` <${W} tone="warn">Nuevo<//>`:null} ${t.texto}
        <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
          ${Z(t.en)}${i?a` · <${K} to=${i}>Abrir<//>`:null}
        </p>
      </li>`})}
  </ul>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">No tiene avisos. Aquí aparece lo que le toca: una entrada suya devuelta, una propuesta que espera su revisión, una pregunta.</p>`}function ab(){let e=xe(),o=T("/me/avisos"),[r,t]=b(new Set),n=o.data;return G(()=>{let i=(n?.avisos??[]).filter(s=>!s.leido_en).map(s=>s.id);i.length&&(t(s=>new Set([...s,...i])),I.post("/me/avisos/leidos",{ids:i}).catch(()=>{}))},[n]),a`<${J} title="Avisos" description="Lo que pasó y le toca: sus entradas, sus propuestas, lo que espera su revisión y las preguntas sobre lo que escribió.">
    ${o.error?a`<${R} ...${o.error} onRetry=${o.reload} />`:null}
    ${n?a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            <${tb} notices=${n.avisos} links=${ce(e?.user.role??"","revisor")} unread=${r} />
          </section>`:o.loading?a`<${F} label="Cargando los avisos" />`:null}
  <//>`}var b0=[{value:"util",label:"Me sirvió"},{value:"incorrecta",label:"Está mal"},{value:"desactualizada",label:"Ya no vale"}];function Fs({params:e}){let o=e.id??"",r=Ue.test(o),t=T(r?`/entries/${o}`:null),[n,i]=b("contenido"),[s,l]=b(!1),c=T(r&&s?`/entries/${o}/verificada`:null),[p,d]=b(""),[m,g]=b(""),[u,f]=b(""),h=re(async y=>{if(y!=="util"&&m.trim().length<20){f("Diga qué está mal o qué cambió, en al menos 20 caracteres.");return}await I.post(`/entries/${o}/report`,y==="util"?{resultado:y}:{resultado:y,nota:m.trim()}),U({kind:"ok",title:"Gracias",detail:y==="util"?"Quedó anotado que le sirvió.":"Un revisor la vuelve a mirar."}),d(""),g("")}),$=t.data,w=$?String($.frontmatter.titulo??$.id):o,v=$?.frontmatter.fecha_verificacion,k=t.loading?a`<${F} label="Cargando la entrada" />`:null;if($){let y=a`<${mn} body=${$.body} title=${w} truncated=${$.truncated} raw=${!1} onRaw=${()=>{}} known=${[...$.links.out,$.id]} viewLink=${()=>{}} />`;n==="ficha"&&(y=a`<${Ka} frontmatter=${$.frontmatter} path=${$.ruta} />`),n==="enlaces"&&(y=a`<${fn} outgoing=${$.links.out} incoming=${$.links.in} />`),k=a`<${fo}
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
          ${typeof v=="string"?`Una persona la verificó el ${se(v)}.`:"Ninguna persona la verificó todavía: tómela como una hipótesis."}
        </p>
        ${s?c.data?c.data.verificada?c.data.sin_cambios?a`<p>No cambió nada desde que ${c.data.verificado_por??"una persona"} la verificó.</p>`:a`<${Fr} title=${`Lo que cambió desde la versión que verificó ${c.data.verificado_por??"una persona"}`} diff=${c.data.diff?.diff??""} truncated=${!!c.data.diff?.truncated} />`:a`<p>No hay una versión verificada con la cual comparar.</p>`:c.error?a`<${R} ...${c.error} onRetry=${c.reload} />`:a`<${F} label="Comparando" />`:a`<span><${_} variant="secondary" size="sm" onClick=${()=>l(!0)}>Qué cambió desde que se verificó<//></span>`}
      </section>
      <section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="consulta-sirvio">
        <${D} level=${2} id="consulta-sirvio">¿Le sirvió?<//>
        <span class="group/actions flex flex-wrap items-center gap-2">
          ${b0.map(E=>a`<${_}
              key=${E.value}
              variant=${p===E.value?"primary":"secondary"}
              size="sm"
              busy=${h.busy&&p===E.value}
              onClick=${()=>{d(E.value),f(""),E.value==="util"&&h.run("util")}}
              >${E.label}<//
            >`)}
        </span>
        ${p&&p!=="util"?a`<${x} id="consulta-nota" label=${p==="incorrecta"?"Qué está mal":"Qué cambió"} error=${u}>
                <${ie} id="consulta-nota" value=${m} onInput=${E=>{g(E),f("")}} rows=${3} maxLength=${1e3} invalid=${!!u} describedBy=${u?"consulta-nota-error":void 0} required />
              <//>
              <span><${_} size="sm" busy=${h.busy} onClick=${()=>h.run(p)}>Enviar<//></span>`:null}
      </section>`}let C=$?a`<${W}>${Fe(String($.frontmatter.tipo??""))}<//>
        ${$.frontmatter.verificacion?a`<${_o} value=${$.frontmatter.verificacion} />`:null}`:null;return a`<${J} title=${w} badges=${C} meta=${$?a`<code class="text-nota text-suave">${$.id}</code>`:null} actions=${a`<${K} to="/consulta" variant="secondary">Volver a la consulta<//>`}>
    ${t.error?a`<${R} ...${t.error} onRetry=${t.reload} />`:null}
    ${k}
  <//>`}var v0=[{value:"",label:"Todos los tipos"},...["conocimiento","fix","funcionalidad","decision","arquitectura","modulo","opcion","documento"].map(e=>({value:e,label:Fe(e)}))];function nb(){let[e,o]=io("consulta",{text:"",project:"",type:""}),[r,t]=b(e.text),n=e.text.trim().length>=2?`/entries/search?${new URLSearchParams({q:e.text.trim(),limit:"30",...e.project?{project:e.project}:{},...e.type?{tipo:e.type}:{}})}`:null,i=T(n),s=l=>{l.preventDefault(),o({...e,text:r})};return a`<${J} help=${Te("/consulta")} title="Consulta" description="Busque en la base: cada resultado dice si una persona lo comprobó.">
    <form class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>button]:min-h-8.5" role="search" onSubmit=${s}>
      <${x} id="consulta-texto" label="Buscar">
        <${q} id="consulta-texto" type="search" value=${r} onInput=${t} placeholder="Un síntoma, una opción, una tabla" maxLength=${200} autocomplete="off" />
      <//>
      <${x} id="consulta-proyecto" label="Proyecto">
        <${He} id="consulta-proyecto" value=${e.project} onChange=${l=>o({...e,project:l})} first="Todos" />
      <//>
      <${x} id="consulta-tipo" label="Tipo">
        <${V} id="consulta-tipo" value=${e.type} onChange=${l=>o({...e,type:l})} options=${v0} />
      <//>
      <${_} type="submit">Buscar<//>
    </form>
    ${i.error?a`<${R} ...${i.error} onRetry=${i.reload} />`:null}
    ${n?i.data?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${Y(i.data.total,"resultado","resultados")}</p>
              <ul class="grid gap-1 p-0 list-none">
                ${i.data.results.map(l=>a`<li key=${l.id} class="flex flex-wrap items-baseline gap-x-2 gap-y-1 px-3 py-2 rounded-lg bg-hundido">
                    <${Ja} value=${l.confianza} />
                    <${K} to=${`/consulta/${l.id}`}>${l.titulo}<//>
                    <span class="text-nota text-suave">${Fe(l.tipo)}${l.proyecto?` · ${l.proyecto}`:""} · <code>${l.id}</code></span>
                  </li>`)}
              </ul>`:i.loading?a`<${F} label="Buscando" />`:null:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Escriba al menos dos letras y elija «Buscar».</p>`}
  <//>`}var zs=[{pattern:"/",label:"Inicio",icon:"inicio",page:ru,role:"admin"},{pattern:"/mi-dia",label:"Mi día",icon:"reloj",page:nc,role:"lector"},{pattern:"/consulta",label:"Consulta",icon:"buscar",page:nb,role:"lector"},{pattern:"/consulta/:id",crumb:":id",page:Fs,role:"lector"},{pattern:"/proyectos",label:"Proyectos",group:"Gestión",icon:"proyectos",page:Bg,role:"admin"},{pattern:"/proyectos/nuevo",crumb:"Nuevo proyecto",page:Qf,role:"admin"},{pattern:"/proyectos/:codigo",crumb:":codigo",page:Ig,role:"revisor"},{pattern:"/proyectos/:codigo/modulos/nuevo",crumb:"Nuevo módulo",page:Gf,role:"admin"},{pattern:"/documentos",label:"Documentos",group:"Gestión",icon:"documentos",page:qu,role:"admin"},{pattern:"/documentos/nuevo",crumb:"Registrar documento",page:Tu,role:"admin"},{pattern:"/documentos/:id",crumb:":id",page:Lu,role:"revisor"},{pattern:"/entradas",label:"Entradas",group:"Gestión",icon:"entradas",page:Yu,role:"revisor"},{pattern:"/entradas/nueva",crumb:"Nueva entrada",page:Lm,role:"revisor"},{pattern:"/entradas/eliminadas",crumb:"Eliminadas",page:Ju,role:"revisor"},{pattern:"/entradas/:id",crumb:":id",page:kf,role:"revisor"},{pattern:"/propuestas",label:"Propuestas",group:"Revisión",icon:"propuestas",page:zg,role:"revisor"},{pattern:"/propuestas/:id",crumb:":id",page:jg,role:"revisor"},{pattern:"/verificacion",label:"Verificación",group:"Revisión",icon:"verificacion",page:rb,role:"revisor"},{pattern:"/seguimiento",label:"Seguimiento",group:"Revisión",icon:"usuarios",page:Y$,role:"revisor"},{pattern:"/usuarios",label:"Usuarios",group:"Sistema",icon:"usuarios",page:K$,role:"admin"},{pattern:"/usuarios/nuevo",crumb:"Nuevo usuario",page:L$,role:"admin"},{pattern:"/usuarios/:user",crumb:":user",page:F$,role:"admin"},{pattern:"/auditoria",label:"Auditoría",group:"Sistema",icon:"auditoria",page:Yp,role:"admin",server:!0},{pattern:"/salud",label:"Salud",group:"Sistema",icon:"salud",page:zf,role:"admin",server:!0},{pattern:"/grafos",label:"Grafos",group:"Sistema",icon:"grafos",page:If,role:"revisor"},{pattern:"/indicadores",label:"Indicadores",group:"Sistema",icon:"indicadores",page:Uf,role:"revisor"},{pattern:"/indicadores/informe",crumb:"Informe del mes",page:Vf,role:"admin"},{pattern:"/servidor",label:"Servidor",group:"Sistema",icon:"servidor",page:v$,role:"admin",server:!0},{pattern:"/vencimientos",label:"Vencimientos",group:"Sistema",icon:"reloj",page:W$,role:"admin",server:!0},{pattern:"/cuenta",crumb:"Mi cuenta",page:Ip,role:"lector"},{pattern:"/avisos",crumb:"Avisos",page:ab,role:"lector"}];function ib(e,o,r){return ce(o,e.role)&&(r||!e.server)}function h0(e,o=!0){return zs.flatMap(r=>r.label&&ib(r,e,o)?[{path:r.pattern,label:r.label,group:r.group,icon:r.icon}]:[])}function sb(e,o=!0){let r=[];for(let t of h0(e,o)){let n=r.at(-1);n&&n.group===t.group?n.items.push(t):r.push({group:t.group,items:[t]})}return r}var _0={"/entradas/nueva":"Nueva entrada","/documentos/nuevo":"Registrar documento","/proyectos/nuevo":"Nuevo proyecto","/usuarios/nuevo":"Nuevo usuario"};function lb(e,o=!0){return Object.entries(_0).flatMap(([r,t])=>Kr(r,e,o)?[{path:r,label:t}]:[])}function db(e,o,r=!0){let t=e.split("?")[0]??e;if(t==="/"||!Kr(t,o,r))return[];let n=t.split("/").filter(Boolean),i=Kr("/",o)?[{label:"Inicio",to:"/"}]:[];n.forEach((l,c)=>{let p=`/${n.slice(0,c+1).join("/")}`,d=zs.find(u=>Jt(u.pattern,p)),m=d?.label??d?.crumb;if(!d||!m)return;c===0&&d.group&&i.push({label:d.group});let g=m.startsWith(":")?Jt(d.pattern,p)?.[m.slice(1)]??m:m;i.push({label:g,to:p})});let s=i.at(-1);return s?[...i.slice(0,-1),{label:s.label}]:i}function mr(e){return ce(e,"admin")?"/":ce(e,"revisor")?"/propuestas":"/cuenta"}function pb(e,o){if(!(!o||o.user!==void 0&&o.user!==e.user))return Kr(o.returnTo,e.role)?o.returnTo:void 0}function y0(e){try{return decodeURIComponent(e)}catch{return e}}function Kr(e,o,r=!0){let t=/^\/entradas\/(?!nueva$|eliminadas$)([^/?]+)$/.exec(e.split("?")[0]??e);if(t&&!ce(o,"revisor"))return{page:Fs,params:{id:y0(t[1]??"")}};for(let n of zs){let i=Jt(n.pattern,e);if(i)return ib(n,o,r)?{page:n.page,params:{...Ul(e),...i}}:void 0}}function cb(){let e=xe();return a`<${J} title="Página no encontrada">
    <${Ie} title="Esta dirección no corresponde a ninguna sección del panel.">
      <${K} to=${mr(e?.user.role??"")}>Volver al inicio<//>
    <//>
  <//>`}var x0=6e4;function w0(e){return e instanceof me&&(e.status===401||e.status===403)}function k0(e){let o=pb(e,Ce.get().signIn);return Ce.set({signIn:null}),o||ca(),o??mr(e.role)}function E0(){let e=Vl(),o=xe(),r=ip(),[t,n]=b(()=>!o&&Ti()!==""),[i,s]=b(null),l=()=>{s(null),ua(Ti()).then(()=>n(!1),A=>{if(!w0(A)){s(De(A));return}A.status===401?ea():ma(),n(!1)})},c=()=>{ma(),n(!1)};G(()=>{t&&l()},[]),G(()=>{Jl(o?ed:void 0)},[o]),G(()=>{t||(!o&&e!=="/login"?Be("/login",{replace:!0}):(o?.mustChange||o?.mustEnroll)&&e!=="/cuenta"?Be("/cuenta",{replace:!0}):o&&e==="/login"&&Be(k0(o.user),{replace:!0}))},[t,o,e]);let p=!!(o&&!o.mustChange&&!o.mustEnroll&&ce(o.user.role,"admin")),d=T(p?"/status":null),m=!!(o&&!o.mustChange&&!o.mustEnroll&&!p&&ce(o.user.role,"revisor")),g=T(m?"/verification/queue?clase=conocimiento&limit=1":null),u=T(m?"/proposals?estado=pendiente&limit=200":null),f=!!(o&&!o.mustChange&&!o.mustEnroll),h=T(f?"/me/avisos?no_leidos=true":null),$=()=>{f&&h.reload(),p&&d.reload(),m&&(g.reload(),u.reload())};G(()=>{if(!f)return;let A=()=>{document.visibilityState==="visible"&&$()},P=setInterval(A,x0);return document.addEventListener("visibilitychange",A),()=>{clearInterval(P),document.removeEventListener("visibilitychange",A)}},[f,p,m,h.reload,d.reload,g.reload,u.reload]);let w=Pe(e);G(()=>{w.current!==e&&(w.current=e,$(),oa(document,ao))},[e]);let[v,k]=b(()=>bi(pr()));G(()=>ad(),[]);let C=A=>{vi(A,{storage:pr(),root:document.documentElement,systemDark:td()}),k(A)},y=Pe(null),E=async A=>{let P=o?.user.role??"",X=()=>(y.current??=I.get("/users").catch(()=>(y.current=null,[])),y.current),[pe,z]=await Promise.all([I.get(Pd(A)),Id(P)?X():Promise.resolve([])]);return Dd(pe.results,z,A)},B=a`<${Nl} toasts=${r} onDismiss=${Li} />`;if(t&&i)return a`<main class="grid min-h-dvh [background:radial-gradient(36rem_28rem_at_46%_6%,_var(--brillo),_transparent_72%),_linear-gradient(165deg,_var(--menu-2),_var(--menu-1)_75%)] supports-[color:color-mix(in_lab,_red,_red)]:[background:radial-gradient(36rem_28rem_at_46%_6%,_color-mix(in_oklab,_var(--brillo)_30%,_transparent),_transparent_72%),_linear-gradient(165deg,_var(--menu-2),_var(--menu-1)_75%)] max-md:[grid-template-rows:auto_1fr] md:[grid-template-columns:minmax(0,_1.05fr)_minmax(0,_1fr)]">
      <div class="group/login-card grid gap-3.5 w-full max-w-78 p-0 rounded-xl border-linea/70 border-0 bg-transparent shadow-none group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
        <${R} ...${i} onRetry=${l} />
        <${_} variant="secondary" onClick=${c}>Ingresar con otro token<//>
      </div>
    </main>`;if(t)return a`<main class="group/center grid place-items-center min-h-dvh"><${F} label="Verificando la sesión" /></main>`;if(!o)return a`<${lp} />${B}`;let M=o.user.role,O=Ko(o.user),L=Kr(e,M,O),Q=L?.page??cb,S=()=>{Xt()&&ma()};return a`<${Wd}
      groups=${sb(M,O)}
      creates=${lb(M,O)}
      crumbs=${db(e,M,O)}
      counts=${p?Ci(d.data):m?jd(g.data,u.data,o.user.user):{}}
      current=${e}
      userName=${o.user.name}
      userId=${o.user.user}
      roleName=${to(M)}
      notice=${Kl(o,Date.now())}
      search=${{find:E,onGo:Be,allPath:Md}}
      theme=${v}
      onTheme=${C}
      onSignOut=${S}
      onAccount=${()=>Be("/cuenta")}
      unread=${e==="/avisos"?0:h.data?.no_leidos??0}
    >
      <${Q} key=${e} params=${L?.params??{}} />
    <//>
    <${od} />
    ${B}`}var ub=document.getElementById("app");ub&&(Xl(document),Ht(a`<${E0} />`,ub));
