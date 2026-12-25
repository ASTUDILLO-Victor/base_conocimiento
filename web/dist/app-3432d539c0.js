var Be,Ms,Lb,Uo,Tn,Dt,Ns,Lt,js,An,Rn,Pb,Wr=Symbol.for("pv"),It={},Bt=[],Db=/^m(i|n|o|s|text|space)$/,Ln=Array.isArray,Ot=Bt.slice,Vo=Object.assign;function ir(e){e&&e.parentNode&&e.remove()}function Pn(e,o,r){var t,n,i,s={},l=arguments.length;for(i in o)i=="key"?t=o[i]:i=="ref"&&typeof e!="function"?n=o[i]:s[i]=o[i];return l>2&&(s.children=l>3?Ot.call(arguments,2):r),Er(e,s,t,n,null)}function Dn(e,o,r){var t,n,i,s=Vo({},e.props),l=arguments.length;for(i in o)i=="key"?t=o[i]:i=="ref"&&typeof e.type!="function"?n=o[i]:s[i]=o[i];return l>2&&(s.children=l>3?Ot.call(arguments,2):r),Er(e.type,s,t!==void 0?t:e.key,n!==void 0?n:e.ref,null)}function Er(e,o,r,t,n){var i={type:e,props:o,key:r,ref:t,__k:null,__:null,__b:0,__e:null,__c:null,constructor:Wr,__v:n||++Ms,__i:-1,__u:0};return!n&&Be.vnode&&Be.vnode(i),i}function qt(e){return e.children}function Qr(e,o){this.props=e,this.context=o,this.__g=0}function sr(e,o){if(o!=null){for(var r;o<e.__k.length;o++)if((r=e.__k[o])&&r.__e)return r.__e;if(typeof e.type!="function"||e.props.__P)return null}return e.__&&sr(e.__,e.__i+1)}function Os(e){(8&e.__g||(e.__g|=8,Uo.push(e),Dt++))&&Tn==Be.debounceRendering||((Tn=Be.debounceRendering)||queueMicrotask)(Fs)}function Fs(){try{for(var e,o,r,t,n,i,s,l=1;Uo.length;)if(Be.__k&&Be.__k(),Uo.length>l&&Uo.sort(Ns),e=Uo.shift(),l=Uo.length,e&&8&e.__g&&(n=e.__P)&&(t=(o=e.__v).__e,i=[],s=[],(r=Vo({constructor:Wr},o)).__v=o.__v+1,Be.vnode&&Be.vnode(r),In(n,r,o,e.__n,n.namespaceURI,32&o.__u?[t]:null,i,t||sr(o),32&o.__u,s),r.__v=o.__v,r.__.__k[r.__i]=r,Hs(i,r,s),o.__=o.__e=null,r.__e!=t))for(;(r=r.__)&&r.__c&&!r.props.__P;)r.__e=null,r.__k.some(function(p){return p&&(r.__e=p.__e)})}finally{(Dt=Uo.length)&&(Tn||queueMicrotask)(Fs)}}function zs(e,o,r,t,n,i,s,l,p,d,c){var m,f,u,$,g,b,x,v=t.__k||Bt;for(Ln(o)||(o=[o]),p=Ib(r,o,v,p,b=o.length),m=0;m<b;m++)(u=r.__k[m])!=null&&(f=~u.__i&&v[u.__i]||It,u.__i=m,x=In(e,u,f,n,i,s,l,p,d,c),$=u.__e,(f.ref!=u.ref||8&f.__u)&&(f.ref&&Bn(f.ref,null,u,f),u.ref&&c.push(u.ref,u.__c||$,u)),g=g||$,!(4&u.__u)||u.__v&&p&&p==f.__e&&typeof u.type=="function"?typeof u.type=="function"&&x!==void 0?p=x:$&&(p=$.nextSibling):p=Us(u,p,e,!f.__v),f.__&&(f.__=f.__e=null),u.__u&=-21);return r.__e=g,p}function Ib(e,o,r,t,n){var i,s,l,p,d,c,m,f,u,$=r.length,g=$,b=0,x=0,v=e.__k=Array(n);for(i=0;i<n;i++)(s=o[i])!=null&&typeof s!="boolean"&&typeof s!="function"?(typeof s!="object"||s.constructor===String?s=v[i]=Er(null,s):Ln(s)?s=v[i]=Er(qt,{children:s}):s.constructor===Wr&&s.__b?s=v[i]=Er(s.type,s.props,s.key,s.ref,s.__v):v[i]=s,p=i+b,s.__=e,s.__b=e.__b+1,l=null,~(d=s.__i=Bb(s,r,p,g))&&(g--,(l=r[d])&&(l.__u|=2)),l&&l.__v?(s.__u|=16,d==p-1?b--:d==p+1?b++:d!=p&&(d>p?b--:b++,x=1)):(~d||(n>$?b--:n<$&&b++),typeof s.type!="function"&&(s.__u|=4))):v[i]=null;if(x){for(c=[],m=[],i=0;i<n;i++)if((s=v[i])&&16&s.__u){for(b=0,f=c.length;b<f;)c[u=b+f>>1]<s.__i?b=u+1:f=u;c[b]=s.__i,m[i]=b+1}for(b=c.length;i--;)m[i]&&(m[i]==b?b--:v[i].__u|=4)}if(g)for(i=0;i<$;i++)!(l=r[i])||2&l.__u||(l.__e==t&&(t=sr(l)),On(l,l));return t}function Us(e,o,r,t){var n,i,s,l,p;if(typeof e.type=="function"){if(e.props.__P)return o;if(n=e.__k)for(i=0;i<n.length;i++)(s=n[i])&&(s.__=e,o=Us(s,o,r,!1));return o}for(o&&!o.parentNode&&(o=sr(e))&&!o.parentNode&&(o=null),l=e.__e,p=o;p&&p.nodeType==8;)p=p.nextSibling;for(l!=p&&(!t&&r.moveBefore&&l.parentNode?r.moveBefore(l,o):r.insertBefore(l,o||null)),o=l;(o=o&&o.nextSibling)&&o.nodeType==8&&!o.data.startsWith("$s"););return o}function Mt(e,o){return o=o||[],e!=null&&typeof e!="boolean"&&(Ln(e)?e.some(function(r){Mt(r,o)}):o.push(e)),o}function Bb(e,o,r,t){var n,i=e.key,s=e.type,l=o[r],p=l&&!(2&l.__u);if(l===null&&i==null||p&&i==l.key&&s==l.type)return r;if(t>(p?1:0)){for(n=r-1;n>=0;n--)if((l=o[n])&&!(2&l.__u)&&i==l.key&&s==l.type)return n;for(n=r+1;n<o.length;n++)if((l=o[n])&&!(2&l.__u)&&i==l.key&&s==l.type)return n}return-1}function qs(e,o,r){r==null&&(r=""),o[0]=="-"?e.setProperty(o,r):e[o]=r}function At(e,o,r,t,n){var i,s;if(o=="style")if(typeof r=="string")e.style.cssText=r;else{if(typeof t=="string"&&(e.style.cssText=t=""),t)for(o in t)r&&o in r||qs(e.style,o);if(r)for(o in r)t&&r[o]===t[o]||qs(e.style,o,r[o])}else if(o[0]=="o"&&o[1]=="n")typeof r!="function"&&(r=null),(e.__e||(e.__e={}))[o]=r,r&&typeof t=="function"||(s=Rn[o]||(Rn[o]=Ob(o)),(e.__a||(e.__a={}))[o]=An,i=o!=(o=o.replace(js,"$1")),(o=o.slice(2))[0]<"a"&&(o=o.toLowerCase()),r?e.addEventListener(o,s,i):e.removeEventListener(o,s,i));else{if(n=="http://www.w3.org/2000/svg")o=o.replace(/xlink(H|:h)/,"h").replace(/sName$/,"s");else if(o!="width"&&o!="height"&&o!="href"&&o!="list"&&o!="form"&&o!="tabIndex"&&o!="download"&&o!="rowSpan"&&o!="colSpan"&&o!="role"&&o!="popover"&&o in e)try{return void(e[o]=r??"")}catch{}if(typeof r=="function")return;r==null||r===!1&&o[4]!="-"?e.removeAttribute(o):e.setAttribute(o,o=="popover"&&r==1?"":r)}}function Ob(e){return function(o){var r=this.__e;if(r){if(r=r[e],o[Lt]==null)o[Lt]=An++;else if(o[Lt]<this.__a[e])return;return r(Be.event?Be.event(o):o)}}}function In(e,o,r,t,n,i,s,l,p,d){var c,m,f,u,$,g,b,x,v,_,C,S,w,z,A,F,R,j,T=o.type;if(o.constructor!==Wr)return null;128&r.__u&&(p=32&r.__u,c=r.__c.__z)&&(o.__u|=p,m=i=[],c.nodeType==8?l=Pt(c,i):i.push(c),l=i[0]||l),(c=Be.__b)&&c(o);e:if(typeof T=="function"){f=s.length;try{if(x=o.props,v=(c=T.prototype)&&c.render,_=(c=T.contextType)&&t[c.__c],C=c?_?_.props.value:c.__:t,(u=r.__c)?(o.__c=u,2&u.__g&&(u.__g|=1)):(v?o.__c=u=new T(x,C):(o.__c=u=new Qr(x,C),u.constructor=T,u.render=Mb),_&&_.sub(u),u.state||(u.state={}),u.__n=t,u.__g|=8,u.__h=[],u.__k=[]),v&&(u.__s||(u.__s=u.state),T.getDerivedStateFromProps&&(u.__s==u.state&&(u.__s=Vo({},u.__s)),Vo(u.__s,T.getDerivedStateFromProps(x,u.__s)))),$=u.props,g=u.state,u.__v=o,r.__c){if(x!==$&&v&&!T.getDerivedStateFromProps&&u.componentWillReceiveProps&&u.componentWillReceiveProps(x,C),o.__v==r.__v&&!(8&u.__g)||!(4&u.__g)&&u.shouldComponentUpdate&&u.shouldComponentUpdate(x,u.__s,C)===!1){o.__v!=r.__v&&(u.props=x,u.state=u.__s,u.__g&=-9),o.__e=r.__e,o.__k=r.__k,o.__k.some(function(k){k&&(k.__=o)}),Bt.push.apply(u.__h,u.__k),u.__k=[],u.__h.length&&s.push(u),l=sr(r);break e}u.componentWillUpdate&&u.componentWillUpdate(x,u.__s,C),v&&u.componentDidUpdate&&u.__h.push(function(){u.componentDidUpdate($,g,b)})}else v&&!T.getDerivedStateFromProps&&u.componentWillMount&&u.componentWillMount(),v&&u.componentDidMount&&u.__h.push(u.componentDidMount);u.context=C,u.props=x,u.__P=e,u.__g&=-5,S=Be.__r,w=v?1:25;do u.__g&=-9,S&&S(o),c=u.render(u.props,u.state=u.__s,u.context);while(8&u.__g&&--w);v&&(Bt.push.apply(u.__h,u.__k),u.__k=[]),u.state=u.__s,u.getChildContext&&(t=Vo({},t,u.getChildContext())),v&&r.__c&&u.getSnapshotBeforeUpdate&&(b=u.getSnapshotBeforeUpdate($,g)),z=c&&c.type===qt&&c.key==null?c.props.children:c,x.__P&&(c=l,n=(e=x.__P).namespaceURI,p=i=null,r.props&&r.props.__P!=e&&(r.__k.some(function(k){k&&On(k,k)}),r.__k=null),l=r.__k&&sr(r,0)),l=zs(e,z,o,r,t,n,i,s,l,p,d),x.__P&&(o.__e=null,l=c),o.__u&=-161,m&&m.some(ir),u.__h.length&&s.push(u),1&u.__g&&(u.__g&=-4)}catch(k){if(s.length=f,o.__v=null,p||i)if(k&&k.then){if(o.__u|=128|p,i){for(~(R=i.indexOf(l||void 0))||(R=i.length);(j=i[R-1])&&j.nodeType==8;)R--;for(;R<i.length;R++)if(j=i[R])if(i[R]=null,A){if(j==F)break}else{if(j.nodeType!=8)break;j.data.startsWith("$s")&&(F=Pt(A=j))}}if(!A){for(;l&&l.nodeType==8&&l.nextSibling;)l=l.nextSibling;A=l}(c=Pt(A=o.__c.__z||(o.__c.__z=A)))?(o.__e=A,l=c):o.__e=l,l=l&&l.nextSibling}else i&&i.some(ir);else o.__e=r.__e;o.__k||(o.__k=r.__k||[]),o.__k.some(function(O){O&&(O.__=o)}),k&&k.then||Vs(o),(c=r.__c)&&c.__v!=o&&((o.__c=c).__v=o),Be.__e(k,o,r)}}else l=o.__e=qb(r.__e,o,r,t,n,i,s,p,d,e);return(c=Be.diffed)&&c(o),l}function Pt(e,o){if(e&&e.nodeType==8&&e.data.startsWith("$s"))for(var r=1;e=e.nextSibling;){if(e.nodeType==8){if(e.data.startsWith("$s"))r++;else if(e.data.startsWith("/$s")&&!--r)return e}o&&o.push(e)}}function Vs(e){e&&(e.__c&&(e.__c.__g|=4),e.__k&&e.__k.some(Vs))}function Hs(e,o,r){for(var t=0;t<r.length;)Bn(r[t++],r[t++],r[t++]);Be.__c&&Be.__c(o,e),e.some(function(n){try{e=n.__h,n.__h=[],e.some(function(i){i.call(n)})}catch(i){Be.__e(i,n.__v)}})}function qb(e,o,r,t,n,i,s,l,p,d){var c,m,f,u,$,g,b,x,v=r.props||It,_=o.props,C=o.type;if(C=="svg"?n="http://www.w3.org/2000/svg":C=="math"?n="http://www.w3.org/1998/Math/MathML":n||(n="http://www.w3.org/1999/xhtml"),i){for(c=0;c<i.length;c++)if(($=i[c])&&(C?$.localName==C:$.nodeType==3)){e=$,i[c]=null;break}}if(!e){if(x=d.ownerDocument||document,!C)return x.createTextNode(_);e=x.createElementNS(n,C,_.is?_:d),l&&(Be.__m&&Be.__m(o,i),l=!1),i=null}if(C){if(d=C=="template"&&e.content||e,i=C=="textarea"&&_.defaultValue!=null?null:i&&Ot.call(d.childNodes),!l&&i)for(v={},c=0;c<e.attributes.length;c++)v[($=e.attributes[c]).name]=$.value;for(c in v)$=v[c],c=="dangerouslySetInnerHTML"?f=$:c=="children"||c in _||c=="value"&&"defaultValue"in _||c=="checked"&&"defaultChecked"in _||At(e,c,null,$,n);for(c in _)$=_[c],c=="children"?u=$:c=="dangerouslySetInnerHTML"?m=$:c=="value"?g=$:c=="checked"?b=$:l&&typeof $!="function"||v[c]===$||At(e,c,$,v[c],n);m?(l||f&&(m.__html==f.__html||m.__html==e.innerHTML)||(e.innerHTML=m.__html),o.__k=[]):(f&&(e.textContent=""),(C=="foreignObject"||n=="http://www.w3.org/1998/Math/MathML"&&Db.test(C))&&(n="http://www.w3.org/1999/xhtml"),zs(d,u,o,r,t,n,i,s,i?i[0]:r.__k&&sr(r,0),l,p),i&&i.some(ir)),l&&C!="textarea"||(c="value",C=="progress"&&g==null?e.removeAttribute(c):g==null||g===e[c]&&(C!="progress"||g)||At(e,c,g,v[c],n),c="checked",b!=null&&b!=e[c]&&At(e,c,b,v[c],n))}else v===_||l&&e.data==_||(e.data=_);return e}function Bn(e,o,r,t){try{typeof e=="function"?o?o.__x=e(o)||1:t&&(t=t.__c||t.__e)&&(o=t.__x)&&(t.__x=null,typeof o=="function"?o():e(null)):e.current=o}catch(n){Be.__e(n,r)}}function On(e,o,r){var t,n,i,s;if(Be.unmount&&Be.unmount(e),!(t=e.ref)||t.current&&t.current!=e.__e||Bn(t,null,o,e),t=e.__c){if(t.componentWillUnmount)try{t.componentWillUnmount()}catch(l){Be.__e(l,o)}t.__P=t.__n=null}if(t=e.__k)for(s=0;s<t.length;s++)t[s]&&On(t[s],o,typeof e.type!="function"||r&&!e.props.__P);r||((t=e.__c)&&(t=t.__z)&&(n=Pt(t,i=[]))&&(t==e.__e&&i.some(ir),ir(n),ir(t)),ir(e.__e)),e.__e=e.__c=e.__=null}function Mb(e,o,r){return this.constructor(e,r)}function Nt(e,o){var r,t,n,i;Be.__&&Be.__(e,o),o.nodeType==9&&(o=o.documentElement),t=(r=e&&32&e.__u)?null:o.__k,o.__k=Er(qt,{children:[e]}),n=[],i=[],In(o,o.__k,t||It,It,o.namespaceURI,t?null:o.firstChild?Ot.call(o.childNodes):null,n,t?t.__e:o.firstChild,r,i),Hs(n,o.__k,i),o.__k.props.children=null}Be={__e:function(e,o,r,t){for(var n,i,s;o=o.__;)if((n=o.__c)&&(o=n.__v)&&!(1&n.__g)){n.__g|=4;try{if((s=(i=n.constructor)&&i.getDerivedStateFromError)&&n.setState(i.getDerivedStateFromError(e)),n.componentDidCatch&&(n.componentDidCatch(e,t||{}),s=1),s&&8&n.__g)return void(n.__g|=2)}catch(l){e=l}}throw Dt=0,e}},Ms=0,Lb=function(e){return e!=null&&e.constructor===Wr},Qr.prototype.setState=function(e,o){var r=this.__s;r&&r!=this.state||(r=this.__s=Vo({},this.state)),typeof e=="function"&&(e=e(Vo({},r),this.props)),e&&(Vo(r,e),this.__v&&(o&&this.__k.push(o),Os(this)))},Qr.prototype.forceUpdate=function(e){this.__v&&(this.__g|=4,e&&this.__h.push(e),Os(this))},Qr.prototype.render=qt,Uo=[],Dt=0,Ns=function(e,o){return e.__v.__b-o.__v.__b},Lt=Symbol(),js=/(PointerCapture)$|Capture$/i,An=0,Rn={},Pb=0;var Ks=function(e,o,r,t){var n;o[0]=0;for(var i=1;i<o.length;i++){var s=o[i++],l=o[i]?(o[0]|=s?1:2,r[o[i++]]):o[++i];s===3?t[0]=l:s===4?t[1]=Object.assign(t[1]||{},l):s===5?(t[1]=t[1]||{})[o[++i]]=l:s===6?t[1][o[++i]]+=l+"":s?(n=e.apply(l,Ks(e,l,r,["",null])),t.push(n),l[0]?o[0]|=2:(o[i-2]=0,o[i]=n)):t.push(l)}return t},Gs=new Map;function Qs(e){var o=Gs.get(this);return o||(o=new Map,Gs.set(this,o)),(o=Ks(this,o.get(e)||(o.set(e,o=(function(r){for(var t,n,i=1,s="",l="",p=[0],d=function(f){i===1&&(f||(s=s.replace(/^\s*\n\s*|\s*\n\s*$/g,"")))?p.push(0,f,s):i===3&&(f||s)?(p.push(3,f,s),i=2):i===2&&s==="..."&&f?p.push(4,f,0):i===2&&s&&!f?p.push(5,0,!0,s):i>=5&&((s||!f&&i===5)&&(p.push(i,0,s,n),i=6),f&&(p.push(i,f,0,n),i=6)),s=""},c=0;c<r.length;c++){c&&(i===1&&d(),d(c));for(var m=0;m<r[c].length;m++)t=r[c][m],i===1?t==="<"?(d(),p=[p],i=3):s+=t:i===4?s==="--"&&t===">"?(i=1,s=""):s=t+s[0]:l?t===l?l="":s+=t:t==='"'||t==="'"?l=t:t===">"?(d(),i=1):i&&(t==="="?(i=5,n=s,s=""):t==="/"&&(i<5||r[c][m+1]===">")?(d(),i===3&&(p=p[0]),i=p,(p=p[0]).push(2,0,i),i=0):t===" "||t==="	"||t===`
`||t==="\r"?(d(),i=2):s+=t),i===3&&s==="!--"&&(i=4,p=p[0])}return d(),p})(e)),o),arguments,[])).length>1?o:o[0]}var a=Qs.bind(Pn);var rl,ko,Ws,qn=Object.is,Xr=0,tl=[],jt=[],to=Be,Ys=to.__r,Xs=to.diffed,Js=to.__c,Zs=to.unmount;function Nn(e){var o=rl++;to.__h&&to.__h(ko,o,Xr||e),Xr=0;var r=ko.__H||(ko.__H={__:[],__h:[]});return r.__[o]||(r.__[o]={})}function h(e){return Xr=1,al(sl,e)}function al(e,o,r){var t,n=Nn(2);return n.t=e,n.__c||(n.__=[r?r(o):sl(void 0,o),function(i){var s=(n.__N||n.__)[0],l=n.t(s,i);qn(s,l)||(n.__N=[l,n.__[1]],n.__c.setState({}))}],n.__c=ko,ko.__f||(ko.__f=!0,ko.shouldComponentUpdate=(t=ko.shouldComponentUpdate,function(i,s,l){var p=this.__H;if(!p)return!0;var d=!1,c=this.props!=i;if(p.__.some(function(f){f.__N&&(d=!0,qn(f.__[0],f.__N[0])||(c=!0))}),t){var m=t.call(this,i,s,l);return d?m||c:m}return!d||c}))),n.__}function K(e,o){var r=Nn(3);!to.__s&&il(r.__H,o)&&(r.__P=!0,r.__=e,r.u=o,ko.__H.__h.push(r))}function Ee(e){return Xr=5,jn(function(){return{current:e}},[])}function jn(e,o){var r=Nn(7);return il(r.__H,o)&&(r.__=e(),r.__H=o),r.__}function Jr(e,o){return Xr=8,jn(function(){return e},o)}function nl(e){for(var o,r=[],t=function(){try{Yr(o)}catch(n){e?to.__e(n,{__:(o=o.__P)&&o.__v}):(o.__c=function(){throw n},r.push(o))}};o=jt.shift();)t();jt=r}function Nb(){var e;do for(nl(1);e=tl.shift();){var o=e.__H;if(e.__P&&o)try{o.__h.some(Yr),o.__h.some(Mn),o.__h=[]}catch(r){o.__h=[],to.__e(r,e.__v)}}while(jt.length)}to.__k=nl,to.__r=function(e){Ys&&Ys(e);var o=e.__c,r=o.__H;r&&(ko==o?o.__h=[]:(r.__h.some(Yr),r.__h.some(Mn)),r.__h=[],r.__.some(function(t){t.__N&&(t.__=t.__N),t.u=t.__N=void 0})),ko=o,rl=0},to.diffed=function(e){Xs&&Xs(e);var o=e.__c;o&&o.__H&&(o.__H.__h.length&&ol(tl.push(o)),o.__H.__.some(function(r){r.u&&(r.__H=r.u)})),ko=null},to.__c=function(e,o){o.some(function(r){try{r.__h.some(Yr),r.__h=r.__h.filter(function(t){return!t.__||Mn(t)})}catch(t){r.__h=[function(){throw t}]}}),Js&&Js(e,o)},to.unmount=function(e){Zs&&Zs(e);var o,r,t=e.__c;t&&t.__H&&(t.__H.__.some(function(n){try{if(n.__P&&n.__c){if(r===void 0){for(r=e.__;r&&(!r.__c||!r.__c.__P);)r=r.__;r=r&&r.__c}n.__P=r,ol(jt.push(n))}else Yr(n)}catch(i){o=i}}),t.__H=void 0,o&&to.__e(o,t.__v))};var el=typeof requestAnimationFrame=="function";function jb(e){var o=function(){clearTimeout(r),el&&cancelAnimationFrame(t),setTimeout(e)},r=setTimeout(o,35),t=el&&requestAnimationFrame(o)}function ol(e){e!=1&&Ws==to.requestAnimationFrame||((Ws=to.requestAnimationFrame)||jb)(Nb)}function Yr(e){var o=e.__c;typeof o=="function"&&(e.__c=void 0,o())}function Mn(e){e.__c=e.__()}function il(e,o){return!e||e.length!=o.length||o.some(function(r,t){return!qn(r,e[t])})}function sl(e,o){return typeof o=="function"?o(e):o}var Fb={primary:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-transparent bg-accion font-semibold whitespace-nowrap no-underline text-accion-texto transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:bg-sol group-[&]/page-header-portada:hover:bg-marfil! [&:hover:not(:disabled)]:bg-accion-2 group-[&]/page-header-portada:text-marca-tinta group-[&]/page-header-portada:hover:text-marca-tinta! [&:hover:not(:disabled)]:text-accion-texto active:[scale:0.98] disabled:cursor-not-allowed disabled:border-control/45 disabled:bg-hundido disabled:text-suave [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60",secondary:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-control/45 bg-superficie font-semibold whitespace-nowrap no-underline text-tinta transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:[border-color:color-mix(in_srgb,_#fff_35%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[border-color:color-mix(in_oklab,_var(--color-white)_35%,_transparent)] [&:hover:not(:disabled)]:border-control [&:hover:not(:disabled)]:bg-hundido group-[&]/page-header-portada:text-white group-[&]/page-header-portada:hover:text-white! [&:hover:not(:disabled)]:text-tinta active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 group-[&]/page-header-portada:[background-color:color-mix(in_srgb,_#fff_12%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_12%,_transparent)] group-[&]/page-header-portada:hover:[background-color:color-mix(in_srgb,_#fff_22%,_transparent)]! group-[&]/page-header-portada:hover:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_22%,_transparent)]!",danger:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-error/45 bg-superficie font-semibold whitespace-nowrap no-underline text-error transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 [&:hover:not(:disabled)]:border-error in-[dialog]:border-transparent [&:hover:not(:disabled)]:bg-error-tenue in-[dialog]:bg-error in-[dialog]:[&:hover:not(:disabled)]:bg-error in-[dialog]:text-accion-texto active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 in-[dialog]:[&:hover:not(:disabled)]:[--tw-brightness:brightness(92%)] in-[dialog]:[&:hover:not(:disabled)]:[filter:var(--tw-blur,)_var(--tw-brightness,)_var(--tw-contrast,)_var(--tw-grayscale,)_var(--tw-hue-rotate,)_var(--tw-invert,)_var(--tw-saturate,)_var(--tw-sepia,)_var(--tw-drop-shadow,)]",ghost:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-transparent bg-transparent font-semibold whitespace-nowrap no-underline text-accion transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/shell-user:flex-1 group-[&]/shell-user:min-h-7 group-[&]/login-card:mt-1 group-[&]/shell-user:px-2 group-[&]/table:in-[td]:px-1.5 group-[&]/shell-user:hover:bg-nav-pasa [&:hover:not(:disabled)]:bg-accion-tenue group-[&]/shell-user:text-nota group-[&]/shell-user:text-nav-texto group-[&]/shell-user:hover:text-nav-fuerte active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60"},zb={primary:"inline-flex items-center justify-center gap-1.5 min-h-7 py-1 px-2.5 border rounded-lg border-transparent bg-accion font-semibold whitespace-nowrap no-underline text-nota text-accion-texto transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:bg-sol group-[&]/page-header-portada:hover:bg-marfil! [&:hover:not(:disabled)]:bg-accion-2 group-[&]/page-header-portada:text-marca-tinta group-[&]/page-header-portada:hover:text-marca-tinta! [&:hover:not(:disabled)]:text-accion-texto active:[scale:0.98] disabled:cursor-not-allowed disabled:border-control/45 disabled:bg-hundido disabled:text-suave [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60",secondary:"inline-flex items-center justify-center gap-1.5 min-h-7 py-1 px-2.5 border rounded-lg border-control/45 bg-superficie font-semibold whitespace-nowrap no-underline text-nota text-tinta transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:[border-color:color-mix(in_srgb,_#fff_35%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[border-color:color-mix(in_oklab,_var(--color-white)_35%,_transparent)] [&:hover:not(:disabled)]:border-control [&:hover:not(:disabled)]:bg-hundido group-[&]/page-header-portada:text-white group-[&]/page-header-portada:hover:text-white! [&:hover:not(:disabled)]:text-tinta active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 group-[&]/page-header-portada:[background-color:color-mix(in_srgb,_#fff_12%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_12%,_transparent)] group-[&]/page-header-portada:hover:[background-color:color-mix(in_srgb,_#fff_22%,_transparent)]! group-[&]/page-header-portada:hover:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_22%,_transparent)]!",danger:"inline-flex items-center justify-center gap-1.5 min-h-7 py-1 px-2.5 border rounded-lg border-error/45 bg-superficie font-semibold whitespace-nowrap no-underline text-nota text-error transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 [&:hover:not(:disabled)]:border-error in-[dialog]:border-transparent [&:hover:not(:disabled)]:bg-error-tenue in-[dialog]:bg-error in-[dialog]:[&:hover:not(:disabled)]:bg-error in-[dialog]:text-accion-texto active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 in-[dialog]:[&:hover:not(:disabled)]:[--tw-brightness:brightness(92%)] in-[dialog]:[&:hover:not(:disabled)]:[filter:var(--tw-blur,)_var(--tw-brightness,)_var(--tw-contrast,)_var(--tw-grayscale,)_var(--tw-hue-rotate,)_var(--tw-invert,)_var(--tw-saturate,)_var(--tw-sepia,)_var(--tw-drop-shadow,)]",ghost:"inline-flex items-center justify-center gap-1.5 min-h-7 py-1 px-2.5 border rounded-lg border-transparent bg-transparent font-semibold whitespace-nowrap no-underline text-nota text-accion transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/shell-user:flex-1 group-[&]/shell-user:min-h-7 group-[&]/login-card:mt-1 group-[&]/shell-user:px-2 group-[&]/table:in-[td]:px-1.5 group-[&]/shell-user:hover:bg-nav-pasa [&:hover:not(:disabled)]:bg-accion-tenue group-[&]/shell-user:text-nota group-[&]/shell-user:text-nav-texto group-[&]/shell-user:hover:text-nav-fuerte active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60"};function y({children:e,type:o="button",variant:r="primary",size:t="md",disabled:n=!1,busy:i=!1,onClick:s}){let l=p=>p.preventDefault();return a`<button
    type=${o}
    class=${(t==="sm"?zb:Fb)[r]}
    disabled=${n}
    aria-disabled=${i?"true":void 0}
    aria-busy=${i?"true":void 0}
    onClick=${i?l:s}
  >
    ${i?a`<span class="inline-block max-w-2xl w-3.5 h-3.5 border-2 rounded-full border-current border-r-transparent [background:none] [background-repeat:no-repeat] [background-image:none] animate-[gira_0.7s_linear_infinite] group-[&]/center:w-72" aria-hidden="true"></span>`:null}${e}
  </button>`}function G({small:e=!1,label:o="Cargando"}){return a`<span class=${e?"inline-block max-w-2xl w-3.5 h-3.5 border-2 rounded-full border-current border-r-transparent [background:none] [background-repeat:no-repeat] [background-image:none] animate-[gira_0.7s_linear_infinite] group-[&]/center:w-72":"block h-28 w-full max-w-2xl rounded-lg [background:linear-gradient(var(--linea)_0_0)_0_0_/_38%_14px,_linear-gradient(var(--linea)_0_0)_0_34px_/_100%_12px,_linear-gradient(var(--linea)_0_0)_0_60px_/_92%_12px,_linear-gradient(var(--linea)_0_0)_0_86px_/_74%_12px] animate-[brillo_1.3s_ease-in-out_infinite] [background-repeat:no-repeat] group-[&]/center:w-72"} role="status"><span class="sr-only">${o}</span></span>`}function P({title:e,detail:o,problems:r,requestId:t,onRetry:n,action:i}){return a`<div class="group/banner-error px-3.5 py-2.5 rounded-lg bg-error-tenue" role="alert">
    <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">${e}</p>
    ${o?a`<p class="mt-0.5 text-nota">${o}</p>`:null}
    ${r?.length?a`<ul class="mt-0.5 pl-5 list-disc text-nota">${r.map(s=>a`<li key=${s}>${s}</li>`)}</ul>`:null}
    ${t?a`<p class="mt-0.5 text-nota">Referencia: <code>${t}</code></p>`:null}
    ${n||i?a`<div class="flex gap-2 mt-2.5">
            ${i?a`<${y} variant="secondary" onClick=${i.onClick}>${i.label}<//>`:null}
            ${n?a`<${y} variant="secondary" onClick=${n}>Reintentar<//>`:null}
          </div>`:null}
  </div>`}function ll({toasts:e,onDismiss:o}){return a`<div class="fixed right-4 bottom-13 z-50 grid gap-2 [width:min(21rem,_calc(100vw_-_2rem))] print:hidden!" aria-live="polite">
    ${e.map(r=>a`<div key=${r.id} class=${r.kind==="error","flex items-start gap-2.5 px-3.5 py-2.5 border rounded-lg border-linea bg-superficie shadow-alta animate-entra [&::before]:[content:var(--texto-visto)] [&::before]:grid [&::before]:place-items-center [&::before]:w-5 [&::before]:h-5 [&::before]:rounded-full [&::before]:bg-ok-tenue [&::before]:text-nota [&::before]:font-bold [&::before]:text-ok [&::before]:shrink-0"} role=${r.kind==="error"?"alert":"status"}>
        <div class="flex-1 min-w-0">
          <p class="font-semibold">${r.title}</p>
          ${r.detail?a`<p class="wrap-anywhere text-nota text-suave">${r.detail}</p>`:null}
          ${r.reference?a`<p class="wrap-anywhere text-nota text-suave">Referencia: <code>${r.reference}</code></p>`:null}
        </div>
        <button type="button" class="border-0 bg-transparent text-lg leading-4 text-tenue hover:text-tinta" aria-label="Cerrar aviso" onClick=${()=>o(r.id)}>×</button>
      </div>`)}
  </div>`}var Fn={INVALID_ARGUMENT:"Los datos no son válidos",NOT_FOUND:"No existe",FORBIDDEN:"Operación no permitida",AMBIGUOUS_ID:"El ID está repetido en dos archivos",VERSION_CONFLICT:"La entrada cambió desde que se abrió",POSSIBLE_DUPLICATE:"Ya existe algo muy parecido",WRONG_PROJECT:"El repositorio es de otro proyecto",VALIDATION_FAILED:"No cumple las reglas del vault",SECRET_DETECTED:"El contenido parece incluir un secreto",SENSITIVE_CHANGE:"El cambio necesita una propuesta",TOO_LARGE:"Supera el tamaño permitido",WRITE_FAILED:"No se pudo guardar el cambio",VAULT_NOT_INITIALIZED:"El vault no está inicializado",RATE_LIMITED:"Demasiadas solicitudes; espere un minuto",INVALID_CREDENTIALS:"Usuario o contraseña incorrectos",ACCOUNT_LOCKED:"Demasiados intentos fallidos",PASSWORD_CHANGE_REQUIRED:"Cambie la contraseña temporal para seguir",TOTP_REQUIRED:"Falta el código de verificación",SECOND_FACTOR_REQUIRED:"Configure el segundo factor para seguir",SECOND_FACTOR_ON_SERVER:"Active el segundo factor desde el propio servidor",CONFIRMATION_REQUIRED:"Confirme con el código de su segundo factor para seguir",INCOMPLETE_SAMPLE:"Abra todas las entradas de la muestra antes de aceptar el grupo",OWN_ENTRY:"Quien la escribió o la editó por última vez no la verifica",NO_PUBLIC_URL:"Falta la dirección del servidor",TOO_MANY_REPORTS:"Demasiados reportes en una hora",EVIDENCE_NOT_FOUND:"Sus commits no están en la rama: devuélvala a su autor",LOCKS_OUT_SESSION:"Con ese cambio usted quedaría afuera del panel",NO_BACKUP_KEY:"Falta la clave del respaldo",BACKUP_RUNNING:"Ya hay un respaldo o una prueba en curso",LAST_ADMIN:"Es el último administrador de todos los proyectos",NOT_EMPTY:"Todavía tiene contenido: archívelo",BUSY:"El servidor está ocupado; intente de nuevo en unos segundos",DATABASE_UNAVAILABLE:"La base de cuentas no está disponible",NOT_CONFIGURED:"Falta configurarlo en el servidor",GRAPH_SHRUNK:"El grafo nuevo tiene muchos menos nodos que el actual",BUILDER_OFF:"El constructor está apagado",BUILDER_ERROR:"El constructor no pudo responder",UNAUTHORIZED:"La sesión no es válida o venció",NETWORK:"No se pudo conectar con el servidor",ABORTED:"Se canceló el envío",INTERNAL:"Error interno del servidor"},le=class extends Error{constructor(o,r,t,n,i,s){super(t),this.status=o,this.code=r,this.details=n,this.requestId=i,this.suggestion=s}};function Ft(e,o){let t=(e instanceof le?e.details:void 0)?.[o];return Array.isArray(t)?t:[]}function Ub(e){return typeof e=="string"?e:typeof e?.field=="string"&&typeof e.message=="string"?`${e.field}: ${e.message}`:void 0}function Vb(e){return e.code==="INVALID_CREDENTIALS"&&e.details?.factor==="totp"}function Se(e){if(e instanceof le){let o=Vb(e)?"Código de verificación incorrecto":Fn[e.code]??Fn.INTERNAL,r=[...Ft(e,"problemas"),...Ft(e,"hallazgos"),...Ft(e,"motivos")].map(Ub).filter(t=>t!==void 0);return{title:o,...e.message&&e.message!==o?{detail:e.message}:{},...e.requestId?{requestId:e.requestId}:{},...r.length?{problems:r}:{}}}return{title:Fn.INTERNAL,detail:e instanceof Error?e.message:String(e)}}function zt(e){let o=e instanceof le?e.details:void 0;return(Array.isArray(o?.similar)?o.similar:[]).filter(t=>typeof t?.id=="string").map(t=>({id:String(t.id),titulo:String(t.titulo??""),...typeof t.proyecto=="string"?{proyecto:t.proyecto}:{},...typeof t.estado=="string"?{estado:t.estado}:{},...Array.isArray(t.motivos)?{motivos:t.motivos.filter(n=>typeof n=="string")}:{}}))}function dl(e){let o={};for(let r of Ft(e,"problemas"))typeof r?.campo=="string"&&typeof r.mensaje=="string"&&!o[r.campo]&&(o[r.campo]=r.mensaje);return o}var Ut={lector:0,contribuidor:1,revisor:2,admin:3};function _e(e,o){let r=Ut[e];return r!==void 0&&r>=Ut[o]}function Ho(e){return!!(e&&_e(e.role,"admin")&&e.projects?.includes("*"))}var Hn="/login",lr=Hn,Bo=0,zn=null,Un=new Set;function Zr(){return typeof history>"u"?void 0:history}function Vn(){return typeof location>"u"?"":`${location.pathname}${location.search}`}function pl(e){let o=e?.kb;return typeof o=="string"&&o.startsWith("/")?o:void 0}function cl(e){let o=e?.step;return Number.isInteger(o)?o:void 0}function Gn(){Zr()?.replaceState({kb:lr,step:Bo},"",Vn())}function Hb(){let e=Zr()?.state;lr=pl(e)??Hn,Bo=cl(e)??0,Gn()}Hb();function io(){return lr}function ul(e){lr=e;for(let o of Un)o(e)}function De(e,o={}){e!==lr&&Ht()&&(o.replace?Zr()?.replaceState({kb:e,step:Bo},"",Vn()):Zr()?.pushState({kb:e,step:++Bo},"",Vn()),ul(e))}function No(e,o){io()===e&&De(o)}var ze="./";function Je(e){return o=>{o.defaultPrevented||o.button!==0||o.metaKey||o.ctrlKey||o.shiftKey||o.altKey||(o.preventDefault(),De(e))}}function Ao(e,o){let r=new URLSearchParams;for(let[n,i]of Object.entries(o))i&&r.set(n,i);let t=r.toString();return t?`${e}?${t}`:e}function Vt(e,o){lr=Ao(e,o),Gn()}function ml(e){let o=e.indexOf("?");return o<0?{}:Object.fromEntries(new URLSearchParams(e.slice(o+1)))}function _o(e){zn=e}function Ht(){return zn===null||zn()}function Gb(e){let o=r=>{let t=pl(r.state)??Hn,n=cl(r.state);if(t===lr){Bo=n??Bo;return}if(!Ht()){n!==void 0&&n!==Bo?Zr()?.go(Bo-n):Gn();return}Bo=n??Bo,ul(t)};return Un.add(e),addEventListener("popstate",o),()=>{Un.delete(e),removeEventListener("popstate",o)}}function fl(){let[e,o]=h(io);return K(()=>Gb(o),[]),e}function Gt(e,o){let r=e.split("/").filter(Boolean),t=o.split("?")[0]?.split("/").filter(Boolean)??[];if(r.length!==t.length)return;let n={};for(let[i,s]of r.entries()){let l=t[i]??"";if(s.startsWith(":"))n[s.slice(1)]=l;else if(s!==l)return}return n}function Kt(e){let o=e,r=new Set;return{get:()=>o,set(t){o={...o,...typeof t=="function"?t(o):t};for(let n of r)n()},subscribe(t){return r.add(t),()=>{r.delete(t)}}}}function go(e,o){let[,r]=h(0);return K(()=>e.subscribe(()=>r(t=>t+1)),[e]),o(e.get())}var ye=Kt({session:null,signIn:null,toasts:[],confirmation:null}),Go="kb.panel.token";var Kb=14,Qb=864e5;function Qt(){let e=ye.get().session?.user.user;try{sessionStorage.removeItem(Go)}catch{}_o(null),ye.set({session:null,signIn:{reason:"expired",returnTo:io(),user:e}}),De("/login",{replace:!0})}var Wb="kbp_";function Eo(e){return!!e?.token.startsWith(Wb)}function gl(){let e=ye.get().session;e&&!e.mustChange&&ye.set({session:{...e,mustChange:!0}}),De("/cuenta",{replace:!0})}function bl(){let e=ye.get().session;e&&!e.mustEnroll&&ye.set({session:{...e,mustEnroll:!0}}),De("/cuenta",{replace:!0})}function Yb(e,o){if(!e)return;let r=Math.floor((Date.parse(e)-o)/Qb);if(!(r>Kb))return`Su token vence ${r<=0?"hoy":`en ${r} día(s)`}`}function $l(e,o){if(!e||Eo(e))return;let r=Yb(e.user.expires,o);if(r)return _e(e.user.role,"admin")?{text:`${r}.`,action:{to:`/usuarios/${e.user.user}`,label:"Renovar el token"}}:{text:`${r}: pida al administrador que lo renueve.`}}var Kn="/api/admin";function Qn(e){return`Bearer ${e??ye.get().session?.token??""}`}var Xb=new Set(["INVALID_CREDENTIALS","TOTP_REQUIRED"]),_l=Date.now();function yl(e){let o=()=>{_l=Date.now()};e.addEventListener("pointerdown",o,!0),e.addEventListener("keydown",o,!0)}function Wn(e=Date.now()){return Math.max(0,Math.floor((e-_l)/1e3))}var et;function xl(e){et=e}function wl(e){return yo("POST","/me/confirmar",{json:{codigo:e.trim()}})}function Yn(e,o,r,t){if(e===401&&!Xb.has(r?.error?.code))throw t&&Qt(),new le(401,"UNAUTHORIZED","El token no es válido, venció o fue revocado");if(e===403&&r?.error?.code==="PASSWORD_CHANGE_REQUIRED"&&t&&gl(),e===403&&r?.error?.code==="SECOND_FACTOR_REQUIRED"&&t&&bl(),e===431)throw new le(431,"TOO_LARGE","La dirección de la solicitud es demasiado larga: acorte los textos que la acompañan");if(e<200||e>299||!r?.ok){let n=r?.error??{};throw new le(e,n.code??"INTERNAL",n.message??o,n.details,n.request_id,n.sugerencia)}return r.data}async function yo(e,o,r={}){try{return await vl(e,o,r)}catch(t){if(!(t instanceof le&&t.code==="CONFIRMATION_REQUIRED"&&!r.anonymous&&!r.token)||!et||!await et())throw t;return vl(e,o,r)}}var Jb=3e4,ot=5*6e4;async function vl(e,o,r){let t=r.anonymous?{}:{authorization:Qn(r.token),"x-kb-inactivo":String(Wn())};r.json!==void 0&&(t["content-type"]="application/json");let n=r.timeoutMs??Jb,i;try{i=await fetch(`${Kn}${o}`,{method:e,headers:t,body:r.json===void 0?void 0:JSON.stringify(r.json),signal:AbortSignal.timeout(n)})}catch(l){throw l instanceof DOMException&&l.name==="TimeoutError"?new le(0,"TIMEOUT",`El servidor no respondió en ${Math.round(n/1e3)} s: se dejó de esperar. Vuelva a intentarlo; si sigue, avise al administrador.`):new le(0,"NETWORK",l instanceof Error?l.message:String(l))}let s=await i.json().catch(()=>{});return Yn(i.status,i.statusText,s,!r.token&&!r.anonymous)}async function Zb(e,o,r,t){try{return await hl(e,o,r,t)}catch(n){if(!(n instanceof le&&n.code==="CONFIRMATION_REQUIRED")||!et||!await et())throw n;return hl(e,o,r,t)}}function hl(e,o,r,t){return new Promise((n,i)=>{let s=new XMLHttpRequest;s.open("POST",`${Kn}${e}`),s.setRequestHeader("authorization",Qn()),s.setRequestHeader("x-kb-inactivo",String(Wn())),s.setRequestHeader("content-type","application/octet-stream"),s.upload.onprogress=l=>{l.lengthComputable&&r(l.loaded,l.total)},s.onload=()=>{let l;try{l=JSON.parse(s.responseText)}catch{l=void 0}try{n(Yn(s.status,s.statusText,l,!0))}catch(p){i(p)}},s.onerror=()=>i(new le(0,"NETWORK","Se cortó la conexión mientras se enviaba el archivo")),s.onabort=()=>i(new le(0,"ABORTED","Se canceló el envío del archivo")),t?.addEventListener("abort",()=>s.abort()),s.send(o)})}async function e$(e){let o;try{o=await fetch(`${Kn}${e}`,{headers:{authorization:Qn(),"x-kb-inactivo":String(Wn())}})}catch(r){throw new le(0,"NETWORK",r instanceof Error?r.message:String(r))}return o.ok||Yn(o.status,o.statusText,await o.json().catch(()=>{}),!0),{blob:await o.blob(),disposition:o.headers.get("content-disposition")??"",integro:o.headers.get("x-kb-integro")!=="false"}}var N={get:(e,o={})=>yo("GET",e,o),post:(e,o,r={})=>yo("POST",e,{json:o??{},...r}),patch:(e,o)=>yo("PATCH",e,{json:o}),put:(e,o)=>yo("PUT",e,{json:o}),del:e=>yo("DELETE",e),upload:Zb,download:e$};function q({id:e,value:o,onInput:r,type:t="text",autocomplete:n,placeholder:i,min:s,max:l,maxLength:p,invalid:d=!1,describedBy:c,required:m=!1,disabled:f=!1,autofocus:u=!1}){let $=Ee(null);return K(()=>{u&&$.current?.focus()},[]),a`<input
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
  />`}var o$={1:"mt-0 mb-3 text-grande font-titulo [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0 group-[&]/page-header-portada:leading-9 group-[&]/page-header-portada:text-[1.75rem]",2:"mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0",3:"mt-0 mb-3 text-cuerpo font-semibold [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0"};function D({level:e=1,id:o,focusable:r=!1,children:t}){return a`<${`h${e}`} id=${o} class=${o$[e]} tabindex=${r?"-1":void 0}>${t}<//>`}function Ce({id:e,open:o,title:r,description:t,confirmLabel:n,tone:i="primary",busy:s=!1,onConfirm:l,onCancel:p,children:d}){let c=Ee(null);K(()=>{let u=c.current;u&&(o&&!u.open&&u.showModal(),!o&&u.open&&u.close())},[o]);let m=u=>{u.preventDefault(),s||p()},f=u=>{u.preventDefault(),s||l()};return a`<dialog id=${e} ref=${c} class="max-w-md p-5 border rounded-xl border-linea bg-superficie text-tinta shadow-alta [width:calc(100%_-_2rem)] [&:modal]:m-auto backdrop:bg-velo open:animate-cae backdrop:animate-[aparece_0.18s_var(--ease-suave)_both]" aria-labelledby=${`${e}-title`} aria-describedby=${`${e}-description`} onCancel=${m}>
    <form class="group/dialog-body grid gap-3.5 group-[&]/palette:gap-0" onSubmit=${f} noValidate>
      <${D} level=${2} id=${`${e}-title`}>${r}<//>
      <p id=${`${e}-description`}>${t}</p>
      ${d}
      <div class="group/actions flex flex-wrap items-center gap-2 justify-end group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${y} variant="secondary" disabled=${s} onClick=${p}>Cancelar<//>
        <${y} type="submit" variant=${i} busy=${s}>${n}<//>
      </div>
    </form>
  </dialog>`}function r$(e,o,r){let t=[...(r.describedBy??"").split(" "),o.hint?`${e}-hint`:"",o.error?`${e}-error`:""].filter(Boolean);return{invalid:!!(r.invalid||o.error),describedBy:[...new Set(t)].join(" ")||void 0}}function E({id:e,label:o,hint:r,error:t,wide:n=!1,children:i}){let s=Mt(i).map(l=>typeof l=="object"&&typeof l.type=="function"&&l.props.id===e?Dn(l,r$(e,{hint:r,error:t},l.props)):l);return a`<div class=${n?"grid content-start gap-1 min-w-0 @min-[28rem]:group-[&]/filters:[grid-column:span_2_/_span_2]":"grid content-start gap-1 min-w-0"} data-campo>
    <label class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]" for=${e}>${o}</label>
    ${s}
    ${r?a`<p id=${`${e}-hint`} class="wrap-anywhere text-nota text-tenue">${r}</p>`:null}
    ${t?a`<p id=${`${e}-error`} class="text-nota font-medium text-error animate-cae">${t}</p>`:null}
  </div>`}function kl(){return new Promise(e=>ye.set({confirmation:{resolve:e}}))}function El(){let e=go(ye,d=>d.confirmation),[o,r]=h(""),[t,n]=h(void 0),[i,s]=h(!1),l=d=>{e?.resolve(d),ye.set({confirmation:null}),r(""),n(void 0)};return a`<${Ce}
    id="confirmar-sesion"
    open=${e!==null}
    title="Confirme que es usted"
    description="Esta operación es de alto riesgo: escriba el código de su segundo factor. La confirmación vale 5 minutos."
    confirmLabel="Confirmar"
    busy=${i}
    onConfirm=${async()=>{if(!o.trim()){n("Escriba el código.");return}s(!0);try{await wl(o),l(!0)}catch(d){let{title:c,detail:m}=Se(d);n(m?`${c}: ${m}`:c)}finally{s(!1)}}}
    onCancel=${()=>l(!1)}
  >
    <${E}
      id="confirmar-codigo"
      label="Código de verificación"
      hint="Los 6 números de su aplicación de autenticación, o uno de sus códigos de respaldo."
      error=${t}
    >
      <${q} id="confirmar-codigo" value=${o} onInput=${r} autocomplete="one-time-code" maxLength=${12} describedBy="confirmar-codigo-hint" required autofocus />
    <//>
  <//>`}function Wt(e,o){let r=e.getElementById(o);return r?(r.focus(),!0):!1}var Xn="kb-tema",Sl=[{value:"sistema",label:"Del sistema"},{value:"claro",label:"Claro"},{value:"oscuro",label:"Oscuro"}];function Jn(e){try{let o=e?.getItem(Xn);return o==="claro"||o==="oscuro"?o:"sistema"}catch{return"sistema"}}function t$(e,o){return e==="claro"||e==="oscuro"?e:o?"oscuro":"claro"}function Zn(e,{storage:o,root:r,systemDark:t}){try{e==="sistema"?o?.removeItem(Xn):o?.setItem(Xn,e)}catch{}let n=t$(e,t);return r.setAttribute("data-tema",n),n}function dr(){try{return window.localStorage}catch{return}}function Cl(){return typeof window.matchMedia=="function"&&window.matchMedia("(prefers-color-scheme: dark)").matches}function Tl(){if(typeof window.matchMedia!="function")return()=>{};let e=window.matchMedia("(prefers-color-scheme: dark)"),o=()=>{let r=dr();Jn(r)==="sistema"&&Zn("sistema",{storage:r,root:document.documentElement,systemDark:e.matches})};return e.addEventListener("change",o),()=>e.removeEventListener("change",o)}var Al="kb-fijados",Ll="kb-plegado",Pl=12;function Rl(e){try{return JSON.parse(dr()?.getItem(e)??"null")}catch{return null}}function Dl(e,o){try{dr()?.setItem(e,JSON.stringify(o))}catch{}}function a$(e){return Array.isArray(e)?e.filter(o=>typeof o?.codigo=="string"&&typeof o.titulo=="string").map(({codigo:o,titulo:r,familia:t})=>({codigo:o,titulo:r,...typeof t=="string"&&t?{familia:t}:{}})).slice(0,Pl):[]}var Lo=Kt({pinned:a$(Rl(Al)),folded:Rl(Ll)===!0});function Il({codigo:e,titulo:o,familia:r}){let t=Lo.get().pinned,n=t.some(i=>i.codigo===e)?t.filter(i=>i.codigo!==e):[{codigo:e,titulo:o,...r?{familia:r}:{}},...t].slice(0,Pl);Dl(Al,n),Lo.set({pinned:n})}function Bl(){let e=!Lo.get().folded;Dl(Ll,e),Lo.set({folded:e})}var n$={inicio:()=>a`<path d="M5.5 4h4A1.5 1.5 0 0 1 11 5.5v4A1.5 1.5 0 0 1 9.5 11h-4A1.5 1.5 0 0 1 4 9.5v-4A1.5 1.5 0 0 1 5.5 4z" /><path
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
    ${n$[e]()}
  </svg>`}var i$={text:"underline",primary:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-transparent bg-accion font-semibold whitespace-nowrap no-underline text-accion-texto transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:bg-sol group-[&]/page-header-portada:hover:bg-marfil! [&:hover:not(:disabled)]:bg-accion-2 group-[&]/page-header-portada:text-marca-tinta group-[&]/page-header-portada:hover:text-marca-tinta! [&:hover:not(:disabled)]:text-accion-texto active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60",secondary:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-control/45 bg-superficie font-semibold whitespace-nowrap no-underline text-tinta transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:[border-color:color-mix(in_srgb,_#fff_35%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[border-color:color-mix(in_oklab,_var(--color-white)_35%,_transparent)] [&:hover:not(:disabled)]:border-control [&:hover:not(:disabled)]:bg-hundido group-[&]/page-header-portada:text-white group-[&]/page-header-portada:hover:text-white! [&:hover:not(:disabled)]:text-tinta active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 group-[&]/page-header-portada:[background-color:color-mix(in_srgb,_#fff_12%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_12%,_transparent)] group-[&]/page-header-portada:hover:[background-color:color-mix(in_srgb,_#fff_22%,_transparent)]! group-[&]/page-header-portada:hover:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_22%,_transparent)]!",ghost:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-transparent bg-transparent font-semibold whitespace-nowrap no-underline text-accion transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/shell-user:flex-1 group-[&]/shell-user:min-h-7 group-[&]/login-card:mt-1 group-[&]/shell-user:px-2 group-[&]/table:in-[td]:px-1.5 group-[&]/shell-user:hover:bg-nav-pasa [&:hover:not(:disabled)]:bg-accion-tenue group-[&]/shell-user:text-nota group-[&]/shell-user:text-nav-texto group-[&]/shell-user:hover:text-nav-fuerte active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60",danger:"inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-error/45 bg-superficie font-semibold whitespace-nowrap no-underline text-error transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 [&:hover:not(:disabled)]:border-error in-[dialog]:border-transparent [&:hover:not(:disabled)]:bg-error-tenue in-[dialog]:bg-error in-[dialog]:[&:hover:not(:disabled)]:bg-error in-[dialog]:text-accion-texto active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 in-[dialog]:[&:hover:not(:disabled)]:[--tw-brightness:brightness(92%)] in-[dialog]:[&:hover:not(:disabled)]:[filter:var(--tw-blur,)_var(--tw-brightness,)_var(--tw-contrast,)_var(--tw-grayscale,)_var(--tw-hue-rotate,)_var(--tw-invert,)_var(--tw-saturate,)_var(--tw-sepia,)_var(--tw-drop-shadow,)]"};function W({to:e,variant:o="text",children:r}){return a`<a class=${i$[o]} href=${ze} onClick=${Je(e)}>${r}</a>`}function Ol(e,o,r){if(e==="Escape")return{kind:"close",refocus:!0};if(e==="Tab")return{kind:"close",refocus:!1};if(!(r<1)){if(e==="ArrowDown")return{kind:"move",index:(o+1+r)%r};if(e==="ArrowUp")return{kind:"move",index:(o-1+r)%r};if(e==="Home")return{kind:"move",index:0};if(e==="End")return{kind:"move",index:r-1}}}var s$=264;function Yt({items:e,label:o="Más acciones",id:r,icon:t="mas"}){let[n,i]=h(!1),[s,l]=h(!1),p=Ee(null),d=Ee(null),c=()=>[...d.current?.querySelectorAll('[role="menuitem"]')??[]];K(()=>{if(!n)return;c()[0]?.focus();let $=g=>{let b=g.target;!d.current?.contains(b)&&!p.current?.contains(b)&&i(!1)};return document.addEventListener("mousedown",$),()=>document.removeEventListener("mousedown",$)},[n]);let m=$=>{i(!1),$&&p.current?.focus()},f=$=>{let g=c(),b=Ol($.key,g.indexOf(document.activeElement),g.length);if(b){if(b.kind==="move"){$.preventDefault(),g[b.index]?.focus();return}b.refocus&&$.preventDefault(),m(b.refocus)}},u=$=>{m(!0),$.onSelect?.()};return e.length?a`<div class="relative inline-flex">
    <button
      type="button"
      class="inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-control/45 bg-superficie font-semibold whitespace-nowrap no-underline text-tinta transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:[border-color:color-mix(in_srgb,_#fff_35%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[border-color:color-mix(in_oklab,_var(--color-white)_35%,_transparent)] [&:hover:not(:disabled)]:border-control [&:hover:not(:disabled)]:bg-hundido group-[&]/page-header-portada:text-white group-[&]/page-header-portada:hover:text-white! [&:hover:not(:disabled)]:text-tinta active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 group-[&]/page-header-portada:[background-color:color-mix(in_srgb,_#fff_12%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_12%,_transparent)] group-[&]/page-header-portada:hover:[background-color:color-mix(in_srgb,_#fff_22%,_transparent)]! group-[&]/page-header-portada:hover:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_22%,_transparent)]!"
      aria-label=${o}
      aria-haspopup="menu"
      aria-expanded=${n?"true":"false"}
      aria-controls=${r}
      ref=${p}
      onClick=${()=>{l((p.current?.getBoundingClientRect().right??Number.POSITIVE_INFINITY)<s$),i(!n)}}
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
                  onClick=${g=>{m(!1),Je($.to??"/")(g)}}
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
  </div>`:null}function ql({value:e,onChange:o}){return a`<div class="inline-flex gap-px p-0.5 rounded-lg bg-hundido shrink-0" role="group" aria-label="Tema">
    ${Sl.map(r=>a`<button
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
  </div>`}var Nl=new Intl.DateTimeFormat("es",{dateStyle:"medium"}),l$=new Intl.DateTimeFormat("es",{dateStyle:"medium",timeStyle:"short"}),d$=new Intl.DateTimeFormat("es",{dateStyle:"short",timeStyle:"medium"}),p$=new Intl.DateTimeFormat("es",{month:"long",year:"numeric"}),c$={lector:"Lector",contribuidor:"Contribuidor",revisor:"Revisor",admin:"Administrador"};function Oe(e){return e?Nl.format(new Date(e)):"—"}function Y(e){return e?l$.format(new Date(e)):"—"}function qe(e){let o=typeof e=="string"?/^(\d{4})-(\d{2})-(\d{2})$/.exec(e):null;return o?Nl.format(new Date(Number(o[1]),Number(o[2])-1,Number(o[3]))):typeof e=="string"&&e?e:"—"}function Sr(e){return e?d$.format(new Date(e)):"—"}function ei(e){let[o,r]=e.split("-").map(Number);return o&&r?p$.format(new Date(o,r-1,1)):e}function Q(e,o,r){return`${e} ${e===1?o:r}`}function Xt(e){return`Le ${e===1?"queda":"quedan"} ${Q(e,"código de respaldo","códigos de respaldo")}`}function de(e){return e?e.slice(0,7):"—"}function jl(e){if(!e)return"—";if(!e.commit)return`kb-mcp ${e.kb_mcp}, sin commit que mostrar${e.problema?` (${e.problema})`:""}`;let o=e.sin_confirmar?`; ${Q(e.sin_confirmar,"archivo sin confirmar","archivos sin confirmar")}: lo que corre no es exactamente ese commit`:"";return`kb-mcp ${e.kb_mcp}, commit ${de(e.commit)} (${e.rama?`rama ${e.rama}`:"sin rama"})${o}`}function bo(e){return c$[e]??e}function rt(e){return e.service?`${bo(e.role)} · cuenta de servicio`:bo(e.role)}function Cr(e){return e.includes("*")?"Todos":e.join(", ")}function Ml(e){return String(e).padStart(2,"0")}function tt(e){let o=new Date(e);return`${o.getFullYear()}-${Ml(o.getMonth()+1)}-${Ml(o.getDate())}`}function Fl(e){return new Date(`${e}T23:59:59`).toISOString()}var Ue=/^[A-Z]{3}-[A-Za-z0-9][A-Za-z0-9._-]{1,86}$/;var u$={proyecto:"Proyecto",indice:"Índice",modulo:"Módulo",opcion:"Opción",arquitectura:"Arquitectura",decision:"Decisión",conocimiento:"Conocimiento",fix:"Fix",funcionalidad:"Funcionalidad","opcion-nueva":"Opción nueva",documento:"Documento",usuario:"Usuario",propuesta:"Propuesta",tabla:"Tabla de la base de datos"};function Ve(e){return u$[e]??e}var Vl={estado:["borrador","vigente","obsoleto","archivado"],verificacion:["pendiente","verificado","devuelta","no-verificable"],confidencialidad:["interna","restringida"],estado_proyecto:["activo","mantenimiento","retirado"],criticidad:["alta","media","baja"],clase:["manual","contrato","tecnico","acta","pruebas"],estado_decision:["propuesta","aceptada","reemplazada","rechazada"],subtipo:["patron","convencion","hallazgo","configuracion","guia","referencia"],estado_cambio:["reportado","en-analisis","resuelto","descartado"],severidad:["critica","alta","media","baja"]},m$={titulo:"Título",tipo:"Tipo",proyecto:"Proyecto",modulo:"Módulo",estado:"Estado",origen:"Origen",verificacion:"Verificación",verificado_por:"Verificado por",fecha_verificacion:"Fecha de verificación",confidencialidad:"Confidencialidad",creado:"Creado",creado_por:"Creado por",actualizado:"Actualizado",actualizado_por:"Actualizado por",aliases:"Alias",tags:"Etiquetas",fuentes:"Fuentes",afecta:"Afecta a",relacionados:"Relacionados",reemplaza:"Reemplaza a",reemplazada_por:"Reemplazada por",tablas:"Tablas de la base de datos",codigo:"Código",codigo_modulo:"Código del módulo",descripcion:"Descripción",familia:"Familia",tecnologias:"Tecnologías",repositorios:"Repositorios",estado_proyecto:"Estado del proyecto",responsables:"Responsables",responsable:"Responsable",rutas_codigo:"Rutas del código",artefactos:"Artefactos",dependencias:"Dependencias",integraciones:"Integraciones",roles:"Roles",estado_decision:"Estado de la decisión",ambito:"Ámbito",decisores:"Decisores",subtipo:"Subtipo",estado_cambio:"Estado del cambio",severidad:"Severidad",incidencia:"Incidencia",commits:"Commits",commits_en_rama:"Commits en la rama",repositorio:"Repositorio",rama:"Rama",fecha_resolucion:"Fecha de resolución",referencias:"Referencias",opcion:"Opción",fecha_creacion:"Fecha de creación",archivo:"Archivo",formato:"Formato",version:"Versión",sha256:"SHA-256",tamano_bytes:"Tamaño",fecha_documento:"Fecha del documento",area:"Área que lo usa",criticidad:"Criticidad",en_uso_desde:"En uso desde",clase:"Clase",revisar_el:"Revisar de nuevo el"};function We(e){let o=m$[e];if(o)return o;let r=e.replaceAll("_"," ");return r.charAt(0).toUpperCase()+r.slice(1)}var f$=new Set(["id","tipo","proyecto","origen","creado","creado_por","actualizado","actualizado_por","verificado_por","fecha_verificacion","aliases","titulo","titulo_generado","reemplazada_por"]),g$={documento:["archivo","formato","version","sha256","tamano_bytes"],modulo:["codigo_modulo"],proyecto:["codigo"],tabla:["nombre","esquema","clase","motor","prefijo","comentario","columnas","claves_primarias","claves_foraneas","generado_en"]},b$={usuario:"se edita desde Usuarios",propuesta:"se resuelve al revisarla",indice:"la genera el servidor con el proyecto"},zl=["repositorio","rama","commits","commits_en_rama","fecha_resolucion"],$$={fix:["severidad","incidencia","responsable",...zl],funcionalidad:["referencias","responsable",...zl],decision:["ambito","decisores"],proyecto:["familia","rama_principal","responsables","area","criticidad","en_uso_desde"],modulo:["rutas_codigo","repositorio","rama_principal","responsables"],opcion:["artefactos","dependencias","integraciones","roles","responsables"],"opcion-nueva":["roles","responsable"],documento:["fecha_documento","clase","responsable","revisar_el"]},oi=["responsables","decisores","responsable"],v$={descripcion:"longtext",tags:"list",fuentes:"list",tecnologias:"list",repositorios:"list",rutas_codigo:"list",artefactos:"list",dependencias:"list",integraciones:"list",roles:"list",commits:"list",referencias:"list",afecta:"links",relacionados:"links",reemplaza:"links",tablas:"links",responsables:"links",decisores:"links",incidencia:"text",responsable:"link",rama_principal:"text",repositorio:"text",rama:"text",commits_en_rama:"boolean",ambito:"text",familia:"text",area:"text",en_uso_desde:"date",revisar_el:"date"},h$=["afecta","relacionados","reemplaza","tablas"];function Hl(e){let o=e.filter(r=>oi.includes(r.name)&&(r.kind==="links"||r.kind==="link"));return[...h$.map(r=>({name:r,label:We(r),people:!1,single:!1})),...o.map(r=>({name:r.name,label:We(r.name),people:!0,single:r.kind==="link"}))]}function Gl(e){return`[[${e}]]`}var ri=/^\[\[([^[\]|#]+)(?:#[^[\]|]*)?(?:\|([^[\]]*))?\]\]$/,_$=/^\d{4}-\d{2}-\d{2}$/;function Ko(e){return typeof e=="string"&&ri.test(e.trim())}function so(e){return typeof e!="string"?void 0:ri.exec(e.trim())?.[1]?.trim()?.split("/").pop()?.split(" ")[0]||void 0}function at(e){return typeof e=="string"&&ri.exec(e.trim())?.[2]?.trim()||void 0}function Kl(e){let o=so(e.proyecto);return o?.startsWith("PRY-")?o.slice(4):void 0}var y$=/^[0-9a-f]{7,40}$/i,x$=/^(https?):\/\/(?:[^@/\s]+@)?([^/\s]+)\/(\S+?)(?:\.git)?\/*$/i,w$=/^ssh:\/\/(?:[^@/\s]+@)?([^/:\s]+)(?::\d+)?\/(\S+?)(?:\.git)?\/*$/i,k$=/^(?:[^@/\s]+@)?([^/:\s]+):(?!\/)(\S+?)(?:\.git)?\/*$/;function Ql(e,o){if(typeof e!="string"||!y$.test(o))return;let r=e.trim(),t=x$.exec(r),n=t?void 0:w$.exec(r)??k$.exec(r),[i,s,l]=t?[t[1]?.toLowerCase(),t[2],t[3]]:["https",n?.[1],n?.[2]];return s&&l?`${i}://${s}/${l}/-/commit/${o.toLowerCase()}`:void 0}function ti(e,o){let r=e.repositorio;return typeof r=="string"&&r.trim()?r:Array.isArray(o)&&o.length===1&&typeof o[0]=="string"?o[0]:void 0}function ai(e){return b$[e]}function ni(e){return ai(e)===void 0}function E$(e,o){return f$.has(o)||o.startsWith("engram_")||(g$[e]??[]).includes(o)}function S$(e,o){let r=o===void 0||typeof o=="string";if(e in Vl)return r?"choice":void 0;if(e.startsWith("fecha_"))return r?"date":void 0;let t=v$[e];if(t==="links")return o===void 0||Array.isArray(o)&&o.every(Ko)?"links":void 0;if(t==="link")return o===void 0||Ko(o)||o==="desconocido"?"link":void 0;if(t==="list")return o===void 0||Array.isArray(o)&&o.every(n=>typeof n=="string")?"list":void 0;if(t==="boolean")return o===void 0||typeof o=="boolean"?"boolean":void 0;if(t)return r?t:void 0;if(typeof o=="boolean")return"boolean";if(typeof o=="number")return"number";if(Array.isArray(o))return o.length&&o.every(Ko)?"links":o.every(n=>typeof n=="string")?"list":void 0;if(typeof o=="string")return Ko(o)?void 0:o.length>120?"longtext":"text"}function Zt(e,o,r={}){if(!ni(e))return[];let t=[...new Set([...Object.keys(o),...$$[e]??[],"tags"])],n=e==="modulo"?r.repositorios??[]:[],i=e==="proyecto"?r.areas??[]:[];return t.flatMap(s=>{if(E$(e,s))return[];let l=o[s];if(s==="area"&&i.length&&(l===void 0||typeof l=="string")){let c=typeof l=="string"&&!i.includes(l)?[l]:[];return[{name:s,label:We(s),kind:"choice",value:l,options:["",...c,...i]}]}if(s==="repositorio"&&n.length&&(l===void 0||typeof l=="string")){let c=typeof l=="string"&&!n.includes(l)?[l]:[];return[{name:s,label:We(s),kind:"choice",value:l,options:["",...c,...n]}]}let p=S$(s,l);if(!p)return[];let d={name:s,label:We(s),kind:p,value:l};if(p==="choice"){let c=Vl[s],m=typeof l=="string"&&!c.includes(l)?[l]:[];d.options=[...l===void 0?[""]:[],...m,...c]}return[d]})}function ea({kind:e,value:o}){return e==="boolean"?o===!0:e==="links"?Array.isArray(o)?o.map(String):[]:e==="link"?Ko(o)?[String(o)]:[]:e==="list"?Array.isArray(o)?o.join(`
`):"":o==null?"":String(o)}function Wl(e){return e.split(`
`).map(o=>o.trim()).filter(Boolean)}function oa(e,o){let r={};for(let{name:t,kind:n}of e){let i=o[t];if(typeof i!="string")continue;let s=i.trim();if(n==="number"&&s&&!Number.isFinite(Number(s)))r[t]="Escriba un número.";else if(n==="date"&&s&&!_$.test(s))r[t]="Escriba la fecha como AAAA-MM-DD.";else if(n==="list"){let l=Wl(i);l.length>50?r[t]="Escriba hasta 50 elementos, uno por línea.":l.some(p=>p.length>500)&&(r[t]="Cada elemento tiene hasta 500 caracteres.")}else s.length>2e3&&(r[t]="Escriba hasta 2000 caracteres.")}return r}function Ul(e,o){if(typeof o=="boolean")return o;if(e==="link")return Array.isArray(o)?o[0]??null:null;if(Array.isArray(o))return o;if(e==="list")return Wl(o);let r=o.trim();return r?e==="number"?Number(r):r:null}function ii(e,o,r){return e.flatMap(({name:t,kind:n})=>{let i=r[t],s=o[t];if(i===void 0||s===void 0)return[];let l=Ul(n,i);return JSON.stringify(l)===JSON.stringify(Ul(n,s))?[]:[{op:"set_field",campo:t,valor:l}]})}var C$=/^(#{1,6})\s+(.+?)\s*#*\s*$/,T$=/^(`{3,}|~{3,})/;function Yl(e){let o=[],r;return e.forEach((t,n)=>{let i=T$.exec(t.trim())?.[1];if(i){r?i[0]===r[0]&&i.length>=r.length&&(r=void 0):r=i;return}if(r)return;let s=C$.exec(t);s&&o.push({title:s[2]??"",level:s[1]?.length??1,line:n})}),o}function Jt(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").trim().toLowerCase()}function pr(e){let o=e.split(`
`),r=Yl(o);return r.map((t,n)=>({title:t.title,level:t.level,content:o.slice(t.line+1,r[n+1]?.line??o.length).join(`
`).trim()}))}function Xl(e){let o=pr(e).filter(r=>r.level>=2);return o.filter(r=>{let t=Jt(r.title);return o.filter(i=>Jt(i.title)===t).sort((i,s)=>i.level-s.level)[0]===r})}function Jl(e,o){return e.filter(r=>o[r.title]!==void 0&&o[r.title]!==r.content).reverse().map(r=>({op:"replace_section",seccion:r.title,contenido:o[r.title]??""}))}function R$(e,o){let r=Yl(e),t=Jt(o),n=r.filter(p=>p.level>1&&Jt(p.title)===t).sort((p,d)=>p.level-d.level)[0];if(!n)return;let i=r.filter(p=>p.line>n.line),s=i.find(p=>p.level<=n.level)?.line??e.length,l=i.find(p=>p.line<s)?.line??s;return{line:n.line,own:l}}function A$(e,o,r){let t=e.split(`
`),n=R$(t,o),i=r.trim();return n?(t.splice(n.line+1,n.own-n.line-1,...i?["",i,""]:[""]),`${t.join(`
`).trim()}
`):`${[e.trim(),`## ${o.trim()}`,i].filter(Boolean).join(`

`)}
`}function Zl(e,o){return o.reduce((r,t)=>t.op==="replace_section"?A$(r,t.seccion,t.contenido):r,e)}var L$=8,P$=5,si=2;function od(e){return!!(e.ctrlKey||e.metaKey)&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()==="k"}function nt(e){return e.trim().length>=si}function rd(e){return`/entries/search?${new URLSearchParams({q:e.trim(),limit:String(L$)})}`}function D$(e){return e.tipo==="proyecto"?`/proyectos/${e.proyecto??e.id.replace(/^PRY-/,"")}`:e.tipo==="documento"?`/documentos/${e.id}`:e.tipo==="propuesta"?`/propuestas/${e.id}`:`/entradas/${e.id}`}function ed(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase()}function I$(e,o){let r=ed(o).split(/\s+/).filter(Boolean);return r.length?e.filter(t=>r.every(n=>ed(`${t.user} ${t.name}`).includes(n))).sort((t,n)=>+(n.active!==!1)-+(t.active!==!1)||t.user.localeCompare(n.user)).slice(0,P$).map(t=>({kind:"usuario",id:t.user,title:t.name||t.user,detail:`Usuario · ${t.user}`,path:`/usuarios/${t.user}`})):[]}function td(e,o,r){return[...e.map(t=>({kind:"entrada",id:t.id,title:t.titulo,detail:[Ve(t.tipo),t.proyecto,t.id].filter(Boolean).join(" · "),path:D$(t)})),...I$(o,r)]}function ad(e){return _e(e,"admin")}function B$(e,o,r){return r?e<0?o===1?0:r-1:(e+o+r)%r:-1}function nd(e,{active:o,results:r,text:t,allPath:n}){if(e==="ArrowDown"||e==="ArrowUp")return{kind:"move",index:B$(o,e==="ArrowDown"?1:-1,r.length)};if(e==="Escape")return{kind:"close"};if(e!=="Enter")return{kind:"none"};let i=r[o];return i?{kind:"go",path:i.path}:nt(t)?{kind:"go",path:n(t)}:{kind:"none"}}var O$=250,q$=[];function id(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase()}function sd({find:e,onGo:o,allPath:r,shortcuts:t=q$}){let n=Ee(null),i=Ee(null),s=Ee(null),l=Ee(!1),[p,d]=h(!1),[c,m]=h(""),[f,u]=h([]),[$,g]=h(0),b=go(Lo,k=>k.pinned),v=[...[...c.trim()?[]:b.slice(0,4).map(k=>({group:"Fijados",label:k.titulo,path:`/proyectos/${k.codigo}`,detail:k.codigo})),...t.filter(k=>id(k.label).includes(id(c.trim())))].map(k=>({kind:"atajo",id:k.path,title:k.label,detail:k.detail??"",path:k.path,group:k.group})),...f.map(k=>({...k,group:k.kind==="usuario"?"Personas":"En la base"}))],[_,C]=h(!1),[S,w]=h(void 0);K(()=>{let k=O=>{od(O)&&(O.preventDefault(),d(!0))};return document.addEventListener("keydown",k),()=>document.removeEventListener("keydown",k)},[]),K(()=>{let k=n.current;k&&(p&&!k.open&&(k.showModal(),i.current?.select()),!p&&k.open&&(k.close(),l.current&&s.current?.focus()),l.current=!1)},[p]),K(()=>{if(!p||!nt(c)){u([]),g(0),C(!1);return}let k=!1;C(!0);let O=setTimeout(async()=>{try{let ee=await e(c);if(k)return;u(ee),g(0),w(void 0)}catch(ee){k||w(Se(ee).title)}finally{k||C(!1)}},O$);return()=>{k=!0,clearTimeout(O)}},[c,p]),K(()=>{p&&document.getElementById(`kb-buscar-${$}`)?.scrollIntoView({block:"nearest"})},[$,p]);let z=()=>{l.current=!0,d(!1)},A=k=>{d(!1),m(""),o(k)},F=k=>{let O=nd(k.key,{active:$,results:v,text:c,allPath:r});O.kind!=="none"&&(k.preventDefault(),O.kind==="move"?g(O.index):O.kind==="go"?A(O.path):z())},R=k=>{k.preventDefault(),z()},j=k=>{k.target===n.current&&z()},T=nt(c)?_?"Buscando…":S||(f.length?`${Q(f.length,"resultado","resultados")}: las flechas eligen uno y Enter lo abre.`:`Nada coincide con «${c.trim()}». Pruebe con otras palabras, o con los filtros de Entradas.`):`Escriba al menos ${si} letras para buscar en la base, o elija a dónde ir.`;return a`<button ref=${s} type="button" class="flex items-center gap-2 h-8.5 w-full px-3 border rounded-full border-linea bg-superficie text-tenue text-start shadow-suave transition-colors max-[40rem]:justify-center max-[40rem]:px-0 focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-accion hover:border-control hover:bg-hundido" aria-haspopup="dialog" onClick=${()=>d(!0)}>
      <${we} name="buscar" />
      <span class="flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap max-[40rem]:hidden">Buscar o ir a…</span>
      <kbd class="px-1.5 border [border-radius:0.25rem] border-linea bg-hundido text-nota font-sans whitespace-nowrap text-suave max-[40rem]:hidden">Ctrl K</kbd>
    </button>
    <dialog ref=${n} class="group/palette max-w-xl p-0 overflow-hidden border rounded-xl border-linea bg-superficie text-tinta shadow-alta [width:calc(100%_-_2rem)] [&:modal]:m-auto backdrop:bg-velo open:animate-cae backdrop:animate-[aparece_0.18s_var(--ease-suave)_both]" aria-labelledby="kb-buscar-titulo" onCancel=${R} onClick=${j}>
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
            aria-expanded=${v.length>0?"true":"false"}
            aria-controls="kb-buscar-resultados"
            aria-activedescendant=${$>=0?`kb-buscar-${$}`:void 0}
            aria-describedby="kb-buscar-estado"
            value=${c}
            onInput=${k=>m(k.currentTarget.value)}
            onKeyDown=${F}
            placeholder="Entradas, proyectos, módulos, documentos…"
            maxlength="500"
            autocomplete="off"
          />
        </div>
        <p id="kb-buscar-estado" class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${T}</p>
        <ul id="kb-buscar-resultados" class="grid px-2 pb-2 list-none overflow-y-auto [max-height:50vh] empty:hidden" role="listbox" aria-label="Resultados">
          ${v.map((k,O)=>a`${k.group!==v[O-1]?.group?a`<li class="px-2 pt-2 pb-1 text-nota text-tenue" role="presentation" key=${`g-${k.group}`}>${k.group}</li>`:null}<li
              key=${`${k.kind}-${k.id}`}
              id=${`kb-buscar-${O}`}
              role="option"
              aria-selected=${O===$?"true":"false"}
              class=${O===$?"group/palette-result-active":""}
            >
              <a class="grid px-2.5 py-1.5 rounded-lg text-tinta no-underline group-[&]/palette-result-active:bg-accion-tenue hover:text-tinta" href=${ze} tabindex="-1" onClick=${ee=>{ee.preventDefault(),A(k.path)}} onMouseEnter=${()=>g(O)}>
                <span class="wrap-anywhere font-medium">${k.title}</span>
                ${k.detail?a`<span class="wrap-anywhere text-nota text-suave">${k.detail}</span>`:null}
              </a>
            </li>`)}
        </ul>
        <div class="group/actions flex flex-wrap items-center gap-2 justify-end group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${y} variant="ghost" onClick=${z}>Cerrar<//>
          <${y} variant="secondary" disabled=${!nt(c)} onClick=${()=>A(r(c))}>Ver todos en Entradas<//>
        </div>
      </div>
    </dialog>`}var M$=[{path:"/propuestas",field:"propuestas_pendientes",one:"pendiente",many:"pendientes"},{path:"/verificacion",field:"conocimiento_por_verificar",one:"por verificar",many:"por verificar"}];function ld(e,o=""){return(e.trim()||o.trim()).split(/\s+/).filter(Boolean).slice(0,2).map(t=>t[0]??"").join("").toUpperCase()}function li(e){let o={};if(!e)return o;for(let{path:t,field:n,one:i,many:s}of M$){let l=e[n];typeof l=="number"&&l>0&&(o[t]={value:l,text:`${l} ${l===1?i:s}`})}let r=e.catalogo_por_aceptar;if(typeof r=="number"&&r>0){let t=o["/verificacion"],n=`${r} de catálogo por aceptar`;o["/verificacion"]=t?{...t,second:r,text:`${t.text}; ${n}`}:{value:0,second:r,text:n}}return o}function dd(e){return Ao("/entradas",{q:e.trim()})}function N$(e){return/\[\[USR-([^|\]]+)/.exec(String(e??""))?.[1]}function pd(e,o,r){let t=o?o.propuestas.filter(n=>N$(n.solicitante)===r).length:0;return li({...e?.por_clase?.conocimiento!==void 0?{conocimiento_por_verificar:e.por_clase.conocimiento}:{},...e?.por_clase?.catalogo!==void 0?{catalogo_por_aceptar:e.por_clase.catalogo}:{},...o?{propuestas_pendientes:o.total-t}:{}})}var j$=["[--tono:255]","[--tono:25]","[--tono:300]","[--tono:165]","[--tono:75]","[--tono:350]","[--tono:215]","[--tono:130]"];function cd(e){let o=2166136261;for(let r of e)o=Math.imul(o^r.charCodeAt(0),16777619)>>>0;return j$[(o>>>5)%8]??"[--tono:255]"}var F$={sm:"inline-grid place-items-center w-6.5 h-6.5 rounded-full [background:oklch(0.935_0.022_var(--tono))] font-semibold text-[0.625rem] shrink-0 [color:oklch(0.4_0.075_var(--tono))] in-[[data-tema=oscuro]]:[background:oklch(0.34_0.042_var(--tono))] in-[[data-tema=oscuro]]:[color:oklch(0.91_0.035_var(--tono))]",md:"inline-grid place-items-center w-8 h-8 rounded-full [background:oklch(0.935_0.022_var(--tono))] text-nota font-semibold shrink-0 [color:oklch(0.4_0.075_var(--tono))] in-[[data-tema=oscuro]]:[background:oklch(0.34_0.042_var(--tono))] in-[[data-tema=oscuro]]:[color:oklch(0.91_0.035_var(--tono))]",lg:"inline-grid place-items-center w-12 h-12 rounded-full [background:oklch(0.935_0.022_var(--tono))] font-semibold text-destacado shrink-0 [color:oklch(0.4_0.075_var(--tono))] in-[[data-tema=oscuro]]:[background:oklch(0.34_0.042_var(--tono))] in-[[data-tema=oscuro]]:[color:oklch(0.91_0.035_var(--tono))]"},ud={sm:"inline-grid place-items-center w-6.5 h-6.5 rounded-lg [background:oklch(0.935_0.022_var(--tono))] font-semibold text-[0.625rem] shrink-0 [color:oklch(0.4_0.075_var(--tono))] in-[[data-tema=oscuro]]:[background:oklch(0.34_0.042_var(--tono))] in-[[data-tema=oscuro]]:[color:oklch(0.91_0.035_var(--tono))]",md:"inline-grid place-items-center w-8 h-8 rounded-lg [background:oklch(0.935_0.022_var(--tono))] text-nota font-semibold shrink-0 [color:oklch(0.4_0.075_var(--tono))] in-[[data-tema=oscuro]]:[background:oklch(0.34_0.042_var(--tono))] in-[[data-tema=oscuro]]:[color:oklch(0.91_0.035_var(--tono))]",lg:"inline-grid place-items-center w-12 h-12 rounded-xl [background:oklch(0.935_0.022_var(--tono))] font-semibold text-destacado shrink-0 [color:oklch(0.4_0.075_var(--tono))] in-[[data-tema=oscuro]]:[background:oklch(0.34_0.042_var(--tono))] in-[[data-tema=oscuro]]:[color:oklch(0.91_0.035_var(--tono))]"};function Qo({name:e,user:o="",size:r="md"}){return a`<span class=${`${F$[r]} ${cd(o||e)}`} aria-hidden="true">${ld(e,o)}</span>`}function Tr({code:e,family:o="",size:r="md"}){return a`<span class=${`${ud[r]} ${cd(o||e)}`} aria-hidden="true">${e.slice(0,2)}</span>`}var z$={fix:["arreglo","[--tono:25]"],funcionalidad:["brillo","[--tono:250]"],decision:["decision","[--tono:300]"],conocimiento:["idea","[--tono:80]"],documento:["documentos","[--tono:40]"],modulo:["caja","[--tono:200]"],opcion:["opcion","[--tono:220]"],"opcion-nueva":["brillo","[--tono:190]"],arquitectura:["capas","[--tono:275]"],proyecto:["proyectos","[--tono:255]"],tabla:["tabla","[--tono:230]"],usuario:["usuarios","[--tono:345]"],propuesta:["propuestas","[--tono:65]"],indice:["entradas","[--tono:270]"]};function So({type:e,size:o="md"}){let[r,t]=z$[e]??["entradas","[--tono:270]"];return a`<span class=${`${ud[o]} ${t}`} aria-hidden="true"><${we} name=${r} size=${o==="lg"?22:15} /></span>`}function ra({size:e=26}){return a`<svg width=${e} height=${e} viewBox="0 0 34 34" aria-hidden="true" class="shrink-0 group-[[aria-current=page]]/shell-link:text-sol group-[&]/shell-link:opacity-80 group-[[aria-current=page]]/shell-link:opacity-100">
    <path d="M3 9a3 3 0 0 1 3-3h7l3 4h12a3 3 0 0 1 3 3v13a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z" fill="var(--sol)" />
    <path d="M11 19.5l4.5 4.5 8-8.5" fill="none" stroke="#5a3d00" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
  </svg>`}function md(){return a` <span class="hidden px-1.5 border rounded-full border-marca/60 bg-marca-tenue leading-4 font-medium text-[0.6875rem] text-aviso in-[:root[data-mejoras=si]]:inline-block">Nuevo</span>`}function fd({idPrefix:e,groups:o,counts:r={},isCurrent:t,userName:n,userId:i,roleName:s,onSignOut:l,onAccount:p,onClose:d,folded:c=!1,onFold:m,pinned:f=[]}){return a`<div class="group/side flex flex-col gap-3 min-h-full px-2.5 pt-3 pb-2.5 text-nav-texto [&_:focus-visible]:outline-sol" data-plegado=${c?"":void 0}>
    <div class="flex items-center justify-between gap-2 px-1.5 group-[[data-plegado]]/side:flex-col group-[[data-plegado]]/side:px-0">
      <p class="flex items-center gap-2.5 min-w-0">
        <${ra} />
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
                  onClick=${Je(g.path)}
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
              <p class="mb-1 px-2.5 text-nota font-medium text-sol group-[[data-plegado]]/side:h-px group-[[data-plegado]]/side:mx-2 group-[[data-plegado]]/side:mb-1 group-[[data-plegado]]/side:p-0 group-[[data-plegado]]/side:overflow-hidden group-[[data-plegado]]/side:text-transparent group-[[data-plegado]]/side:[background-color:rgb(255_255_255_/_16%)]" id=${`${e}-fijados`}>Proyectos fijados<${md} /></p>
              <ul aria-labelledby=${`${e}-fijados`}>
                ${f.slice(0,6).map(u=>a`<li key=${u.codigo}><a class="group/shell-link relative flex items-center gap-2.5 min-h-8 px-2.5 py-1 rounded-lg text-nav-texto no-underline transition-colors duration-200 group-[[data-plegado]]/side:justify-center group-[[data-plegado]]/side:min-h-9 group-[[data-plegado]]/side:px-0 hover:bg-nav-pasa hover:text-nav-fuerte [&[aria-current=page]]:font-semibold [&[aria-current=page]]:text-nav-fuerte [&[aria-current=page]]:[background-color:var(--nav-activo)]" href=${ze} onClick=${Je(`/proyectos/${u.codigo}`)} title=${u.titulo}><${Tr} code=${u.codigo} family=${u.familia} size="sm" /><span class="flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap group-[[data-plegado]]/side:hidden">${u.titulo}</span></a></li>`)}
              </ul>
            </div>`:null}
    </nav>
    <div class="group/shell-user flex flex-wrap items-center gap-x-2 gap-y-1 px-1.5 pt-2.5 border-t [border-color:rgb(255_255_255_/_16%)] group-[[data-plegado]]/side:justify-center group-[[data-plegado]]/side:px-0">
      <${Qo} name=${n} user=${i} />
      <span class="grid flex-1 min-w-0 group-[[data-plegado]]/side:hidden">
        <span class="overflow-hidden text-cuerpo font-semibold text-ellipsis whitespace-nowrap text-nav-fuerte">${n}</span>
        <span class="overflow-hidden text-nota text-ellipsis whitespace-nowrap text-nav-texto">${s}, ${i}</span>
      </span>
      <span class="flex gap-1 w-full group-[[data-plegado]]/side:hidden">${p?a`<${y} variant="ghost" onClick=${p}>Mi cuenta<//>`:null}
      <${y} variant="ghost" onClick=${l}>Salir<//></span>
    </div>
  </div>`}var U$="Panel de administración";function ta(e){K(()=>{document.title=`${e} · ${U$}`},[e])}var V$=[64,81,98,115,132,149,166,183,200,217,234,251,268];function gd(){return a`<g fill="none" stroke="currentColor" stroke-width=".8">${V$.map(e=>a`<circle key=${e} cx="262" cy="196" r=${e} />`)}</g>`}function bd(){return a`<svg viewBox="0 0 380 170" aria-hidden="true">${gd()}</svg>`}function $d(){return a`<svg class="group/escena right-0 bottom-0 h-full w-auto overflow-visible absolute! [max-width:48%] max-sm:hidden" viewBox="0 0 380 170" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
    <g class="text-sol opacity-26">${gd()}</g>
    <g class="[--d:0s] group-[&]/escena:animate-[sube-hoja_0.7s_var(--d,_0s)_var(--ease-suave)_both]"><g transform="rotate(-9 200 170)"><rect x="142" y="42" width="106" height="150" rx="3" fill="color-mix(in oklab, var(--brillo) 62%, var(--menu-2))" /><path d="M156 62h44M156 74h70" stroke="#fff" stroke-opacity=".28" stroke-width="2.5" stroke-linecap="round" /></g></g>
    <g class="[--d:.1s] group-[&]/escena:animate-[sube-hoja_0.7s_var(--d,_0s)_var(--ease-suave)_both]"><g transform="rotate(8 300 180)"><rect x="240" y="38" width="106" height="150" rx="3" fill="var(--sol)" /><path d="M306 58h26M288 70h44" stroke="var(--marca-tinta)" stroke-opacity=".3" stroke-width="2.5" stroke-linecap="round" /></g></g>
    <g class="[--d:.2s] group-[&]/escena:animate-[sube-hoja_0.7s_var(--d,_0s)_var(--ease-suave)_both]"><rect x="186" y="24" width="116" height="160" rx="3" fill="var(--marfil)" /><path d="M202 46h52" stroke="var(--menu-2)" stroke-width="4" stroke-linecap="round" /><path d="M202 58h84" stroke="var(--marca)" stroke-width="1" /><path d="M202 72h84M202 82h76M202 92h84M202 102h58" stroke="var(--menu-2)" stroke-opacity=".2" stroke-width="2.5" stroke-linecap="round" /><path d="M202 156v-14M213 156v-24M224 156v-19M235 156v-32" stroke="var(--brillo)" stroke-width="5" /><path d="M200 157h42" stroke="var(--menu-2)" stroke-opacity=".35" /></g>
    <g class="[transform-box:fill-box] [transform-origin:center] animate-[sello_0.5s_0.7s_var(--ease-suave)_both]"><path d="M270 138l-7 30 10-5 7 8 5-30zM290 138l8 30-10-5-7 8-5-30z" fill="color-mix(in oklab, var(--marca) 82%, black)" /><path d="M302.5 124Q306.6 128.7 301.1 131.7Q303.4 137.5 297.2 138.5Q297.4 144.7 291.2 143.5Q289.2 149.4 283.9 146.2Q280 151 276.1 146.2Q270.8 149.4 268.8 143.5Q262.6 144.7 262.8 138.5Q256.6 137.5 258.9 131.7Q253.4 128.7 257.5 124Q253.4 119.3 258.9 116.3Q256.6 110.5 262.8 109.5Q262.6 103.3 268.8 104.5Q270.8 98.6 276.1 101.8Q280 97 283.9 101.8Q289.2 98.6 291.2 104.5Q297.4 103.3 297.2 109.5Q303.4 110.5 301.1 116.3Q306.6 119.3 302.5 124z" fill="var(--marca)" /><circle cx="280" cy="124" r="17.5" fill="none" stroke="var(--marfil)" stroke-opacity=".75" /><path d="M272 124.5l5.5 5.5 10.5-11.5" fill="none" stroke="var(--marfil)" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" /></g>
  </svg>`}function vd(){return a`<svg width="92" height="70" viewBox="0 0 120 90" aria-hidden="true"><path d="M14 26a8 8 0 0 1 8-8h22l9 10h38a8 8 0 0 1 8 8v34a8 8 0 0 1-8 8H22a8 8 0 0 1-8-8z" fill="var(--compa)" /><rect x="28" y="30" width="58" height="40" rx="6" fill="var(--superficie)" stroke="var(--linea)" /><path d="M9 48a7 7 0 0 1 7-6h81a7 7 0 0 1 7 8l-4 21a8 8 0 0 1-8 7H21a8 8 0 0 1-8-7z" fill="color-mix(in oklab, var(--s1) 22%, var(--superficie))" /><circle cx="86" cy="52" r="15" fill="var(--superficie)" stroke="var(--accion)" stroke-width="5" /><path d="M97 63l11 11" stroke="var(--accion)" stroke-width="7" stroke-linecap="round" /></svg>`}var Ze="pagina-titulo",H$=new Set(["proyectos","documentos","entradas","propuestas","verificacion","usuarios","auditoria","salud","grafos","indicadores","servidor"]);function X({title:e,description:o,badges:r,meta:t,help:n,actions:i,mark:s,cover:l,children:p}){ta(e);let d=io().split("?")[0]?.split("/")[1]??"",c=H$.has(d)?d:d==="cuenta"?"usuarios":"inicio";return a`<section class="max-w-6xl mx-auto [container-type:inline-size] animate-[aparece_0.18s_var(--ease-suave)_both]">
    <header class=${l?"group/page-header group/page-header-portada relative flex flex-wrap items-center gap-x-3.5 gap-y-3 min-h-38 mb-4 px-6 py-5 [overflow:clip] rounded-xl border-linea/70 border-0 [background:radial-gradient(26rem_16rem_at_84%_0,_var(--brillo),_transparent_74%),_linear-gradient(100deg,_var(--menu-1),_var(--menu-2))] text-white [box-shadow:var(--sombra)] [:where(&>*)]:relative supports-[color:color-mix(in_lab,_red,_red)]:[background:radial-gradient(26rem_16rem_at_84%_0,_color-mix(in_oklab,_var(--brillo)_34%,_transparent),_transparent_74%),_linear-gradient(100deg,_var(--menu-1),_var(--menu-2))]":"group/page-header relative flex flex-wrap items-center gap-x-3.5 gap-y-3 mb-4 px-4.5 py-3.5 [overflow:clip] border rounded-xl border-linea/70 [background:linear-gradient(100deg,_var(--accion-tenue),_var(--superficie)_46%,_var(--compa))] [:where(&>*)]:relative"} data-portada=${l?"":void 0}>
      ${l?null:a`<span class="top-0 right-0 h-full w-88 overflow-hidden text-marca pointer-events-none absolute! [max-width:60%] opacity-55 [mask-image:linear-gradient(to_left,_black_25%,_transparent)] [&_svg]:absolute [&_svg]:right-0 [&_svg]:bottom-0 [&_svg]:h-42.5 [&_svg]:w-95 [&_svg]:max-w-none" aria-hidden="true"><${bd} /></span>`}
      ${l?null:s??a`<span class="grid place-items-center self-start w-10.5 h-10.5 rounded-lg bg-s1 text-marfil shrink-0" aria-hidden="true"><${we} name=${c} size=${22} /></span>`}
      <div class="grid [flex:1_1_12rem] gap-0.5 min-w-0 sm:[flex:1_1_18rem] [&&]:group-[&]/page-header-portada:[flex:0_1_100%] [&&]:group-[&]/page-header-portada:sm:[padding-right:46%]">
        <div class="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
          <${D} id=${Ze} focusable>${e}<//>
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
  </section>`}function G$(e){e.preventDefault(),Wt(document,Ze)}function hd({groups:e,crumbs:o=[],counts:r={},creates:t=[],current:n,userName:i,userId:s,roleName:l,notice:p,search:d,theme:c,onTheme:m,onSignOut:f,onAccount:u,children:$}){let g=n.split("?")[0]??n,b=A=>A==="/"?g==="/":g===A||g.startsWith(`${A}/`),x=Ee(null),v=Ee(null),_=()=>{x.current?.open&&x.current.close()};K(_,[n]);let C=go(Lo,A=>A.folded),S=go(Lo,A=>A.pinned),w=(A,F)=>a`<${fd}
      idPrefix=${A}
      groups=${e}
      counts=${r}
      isCurrent=${b}
      userName=${i}
      userId=${s}
      roleName=${l}
      onSignOut=${f}
      onAccount=${u}
      onClose=${F}
      folded=${C&&!F}
      onFold=${Bl}
      pinned=${S}
    />`,z=[...e.flatMap(A=>A.items.map(F=>({group:"Ir a",label:F.label,path:F.path}))),...t.map(A=>({group:"Crear",...A}))];return a`<div class="grid min-h-dvh [grid-template:'side_topbar'_3.25rem_'side_notice'_auto_'side_main'_1fr_/_14.25rem_minmax(0,_1fr)] print:block [&[data-menu=plegado]]:[grid-template-columns:4.5rem_minmax(0,_1fr)] max-[59.99rem]:[grid-template:'topbar'_3.25rem_'notice'_auto_'main'_1fr_/_minmax(0,_1fr)] max-[59.99rem]:[&[data-menu=plegado]]:[grid-template:'topbar'_3.25rem_'notice'_auto_'main'_1fr_/_minmax(0,_1fr)]" data-menu=${C?"plegado":void 0}>
    <a href=${ze} class="fixed top-3 left-3 z-50 px-3 py-2 rounded-lg bg-superficie font-semibold text-accion shadow-alta -translate-y-24 focus:translate-y-0 print:hidden" onClick=${G$}>Saltar al contenido</a>
    <aside class="sticky top-2.5 m-2.5 mr-0 overflow-y-auto rounded-xl [background:linear-gradient(175deg,_var(--menu-2),_var(--menu-1)_70%)] shadow-alta [height:calc(100dvh_-_1.25rem)] [grid-area:side] max-[59.99rem]:hidden print:hidden!">${w("nav",void 0)}</aside>
    <dialog
      class="h-dvh max-w-none m-0 p-0 overflow-y-auto border-0 [border-top-right-radius:var(--radius-xl)] [border-bottom-right-radius:var(--radius-xl)] [background:linear-gradient(170deg,_var(--menu-2),_var(--menu-1)_62%)] [max-height:none] [width:min(16rem,_86vw)] backdrop:bg-velo open:animate-[cajon_0.22s_var(--ease-suave)_both]"
      id="kb-menu"
      aria-label="Menú"
      ref=${x}
      onClick=${A=>{A.target===A.currentTarget&&_()}}
      onClose=${()=>v.current?.focus()}
    >
      ${w("menu",_)}
    </dialog>
    <header class="sticky top-0 z-20 flex items-center gap-2 px-5 bg-fondo/75 backdrop-blur-md [grid-area:topbar] max-[40rem]:gap-1.5 max-[59.99rem]:px-4 max-[40rem]:px-3 print:hidden!">
      <button
        type="button"
        class="hidden items-center gap-2 min-h-8.5 px-2.5 border rounded-lg border-linea bg-transparent font-semibold shrink-0 max-[59.99rem]:inline-flex max-[40rem]:justify-center max-[40rem]:w-9 max-[40rem]:px-0 hover:bg-hundido"
        aria-label="Menú"
        aria-haspopup="dialog"
        aria-controls="kb-menu"
        ref=${v}
        onClick=${()=>x.current?.showModal()}
      >
        <${we} name="menu" size=${20} />
        <span class="max-[40rem]:hidden">Menú</span>
      </button>
      ${o.length?a`<nav class="flex-1 min-w-0 max-[59.99rem]:[&_li:not(:last-child)]:hidden max-[59.99rem]:[&_li::before]:hidden max-[79.99rem]:[&_li:not(:nth-last-child(-n+2))]:hidden max-[79.99rem]:[&_li:nth-last-child(2)::before]:hidden [&_ol]:flex [&_ol]:items-center [&_ol]:gap-1.5 [&_li]:inline-flex [&_li]:items-center [&_li]:gap-1.5 [&_li]:last:[flex-shrink:1] [&_li+li::before]:[content:var(--texto-barra)] [&_li]:last:min-w-0 [&_ol]:p-0 [&_ol]:list-none [&_ol]:overflow-hidden [&_[aria-current=page]]:overflow-hidden [&_ol]:text-nota [&_ol]:whitespace-nowrap [&_li]:text-tenue [&_li+li::before]:text-linea [&_a]:text-suave [&_a]:no-underline [&_a]:hover:text-accion [&_a]:hover:underline [&_[aria-current=page]]:font-semibold [&_[aria-current=page]]:text-ellipsis [&_[aria-current=page]]:whitespace-nowrap [&_[aria-current=page]]:text-tinta [&_li]:shrink-0" aria-label="Migas">
              <ol>
                ${o.map((A,F)=>a`<li key=${`${F}-${A.label}`}>
                    ${F===o.length-1?a`<span aria-current="page">${A.label}</span>`:A.to?a`<a href=${ze} onClick=${Je(A.to)}>${A.label}</a>`:a`<span>${A.label}</span>`}
                  </li>`)}
              </ol>
            </nav>`:a`<span class="flex-1 min-w-0 max-[59.99rem]:[&_li:not(:last-child)]:hidden max-[59.99rem]:[&_li::before]:hidden max-[79.99rem]:[&_li:not(:nth-last-child(-n+2))]:hidden max-[79.99rem]:[&_li:nth-last-child(2)::before]:hidden [&_ol]:flex [&_ol]:items-center [&_ol]:gap-1.5 [&_li]:inline-flex [&_li]:items-center [&_li]:gap-1.5 [&_li]:last:[flex-shrink:1] [&_li+li::before]:[content:var(--texto-barra)] [&_li]:last:min-w-0 [&_ol]:p-0 [&_ol]:list-none [&_ol]:overflow-hidden [&_[aria-current=page]]:overflow-hidden [&_ol]:text-nota [&_ol]:whitespace-nowrap [&_li]:text-tenue [&_li+li::before]:text-linea [&_a]:text-suave [&_a]:no-underline [&_a]:hover:text-accion [&_a]:hover:underline [&_[aria-current=page]]:font-semibold [&_[aria-current=page]]:text-ellipsis [&_[aria-current=page]]:whitespace-nowrap [&_[aria-current=page]]:text-tinta [&_li]:shrink-0"></span>`}
      <div class="flex [flex-shrink:1] w-full max-w-68 min-w-9 ml-auto max-[40rem]:justify-center max-[40rem]:w-9 max-[40rem]:px-0" role="search" aria-label="Buscar en la base">
        <${sd} find=${d.find} onGo=${d.onGo} allPath=${d.allPath} shortcuts=${z} />
      </div>
      <${Yt} id="menu-crear" label="Crear" icon="crear" items=${t.map(A=>({key:A.path,label:A.label,to:A.path}))} />
      <${ql} value=${c} onChange=${m} />
    </header>
    ${p?a`<div class="group/banner-warn py-2.5 px-5 border-t-0 border-x-0 rounded-none bg-aviso-tenue [grid-area:notice] max-[59.99rem]:px-4" role="status">
            <p>${p.text}${p.action?a` <${W} to=${p.action.to}>${p.action.label}<//>`:null}</p>
          </div>`:null}
    <main class="min-w-0 px-5 pt-1.5 pb-10 [grid-area:main] max-[59.99rem]:px-4 max-[40rem]:px-3" data-seccion=${g.split("/")[1]||"inicio"}>
      ${$}
    </main>
  </div>`}function B(e){let[o,r]=h({data:void 0,error:null,loading:e!==null}),[t,n]=h(0);K(()=>{if(e===null){r(l=>l.loading?{...l,loading:!1}:l);return}let s=!0;return r(l=>({...l,error:null,loading:!0})),N.get(e).then(l=>{s&&r({data:l,error:null,loading:!1})},l=>{s&&r({data:void 0,error:Se(l),loading:!1})}),()=>{s=!1}},[e,t]);let i=Jr(()=>n(s=>s+1),[]);return{...o,reload:i}}var Rr=new Map,_d="kb-borrador:";function aa(e){let o=ye.get().session?.user.user;return o?`${_d}${o}|${e}`:void 0}function yd(e){let o=aa(e);if(o)try{let r=sessionStorage.getItem(o);return r===null?void 0:{value:JSON.parse(r)}}catch{return}}function K$(e,o){let r=aa(e);if(r)try{sessionStorage.setItem(r,JSON.stringify(o))}catch{}}function di(e){let o=aa(e);if(o)try{sessionStorage.removeItem(o)}catch{}}function xd(e){try{return Object.keys(sessionStorage).filter(o=>o.startsWith(e))}catch{return[]}}function Q$(e,o){if(Rr.has(e))return Rr.get(e);let r=yd(e);return r?r.value:o}function W$(e,o,r){Rr.set(e,o),r!==void 0&&JSON.stringify(o)===JSON.stringify(r)?di(e):K$(e,o)}function Y$(e){ye.get().session&&(Rr.delete(e),di(e))}function na(){Rr.clear();for(let e of xd(_d))try{sessionStorage.removeItem(e)}catch{}}function wd(e,o){let r=aa(e);if(!r)return[];let t=r.slice(0,r.length-e.length);return xd(r).map(n=>n.slice(t.length)).filter(n=>!n.startsWith(o)).flatMap(n=>{let i=yd(n);return i?[{key:n,value:i.value}]:[]})}function kd(e){for(let o of e)Rr.delete(o),di(o)}function xe(e,o){let[r,t]=h(()=>e?Q$(e,o):o);return K(()=>{e&&W$(e,r,o)},[e,r]),K(()=>()=>{e&&Y$(e)},[e]),[r,t]}function it(e){try{e(sessionStorage)}catch{}}async function ia(e){let o=await yo("GET","/me",{token:e});return it(r=>r.setItem(Go,e)),ye.set({session:{token:e,user:o}}),o}async function Ed(){try{return(await yo("GET","/session",{anonymous:!0}))?.modo==="contrasena"?"contrasena":"token"}catch{return"token"}}async function Sd(e,o,r){let n=await yo("POST","/session",{anonymous:!0,json:r?{usuario:e,contrasena:o,codigo:r}:{usuario:e,contrasena:o}});return it(i=>i.setItem(Go,n.token)),ye.set({session:pi(n)}),n.usuario}function pi(e){return{token:e.token,user:e.usuario,mustChange:e.debe_cambiar,mustEnroll:e.configurar_segundo_factor}}async function Cd(e,o){let r=await yo("PUT","/me/contrasena",{json:{actual:e,nueva:o}});st(pi(r))}async function Td(e){let o=await yo("POST","/me/segundo-factor/confirmar",{json:{codigo:e}});return st(pi(o)),o.codigos_respaldo}function st(e){let o=ye.get().session;if(!o)return;let r={...o,...e};e.token&&it(t=>t.setItem(Go,r.token)),ye.set({session:r})}function sa(){let e=ye.get().session;Eo(e)&&yo("DELETE","/session",{token:e?.token}).catch(()=>{}),it(o=>o.removeItem(Go)),ye.set({session:null,signIn:null}),na(),_o(null),De("/login")}function ci(){let e="";return it(o=>{e=o.getItem(Go)??""}),e}function Te(){return go(ye,e=>e.session)}function Rd(){return go(ye,e=>e.signIn)}var X$=6e3,J$=1;function H(e){let o=J$++;ye.set(r=>({toasts:[...r.toasts,{...e,id:o}]})),e.kind!=="error"&&setTimeout(()=>ui(o),X$)}function ui(e){ye.set(o=>({toasts:o.toasts.filter(r=>r.id!==e)}))}function Ad(){return go(ye,e=>e.toasts)}function Ld(){return a`<svg class="w-full max-w-md mx-auto max-md:h-36" viewBox="0 0 600 500" aria-hidden="true">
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
  </svg>`}function Pd(){ta("Ingresar");let e=Rd(),[o,r]=h(null),[t,n]=h(e?.user??""),[i,s]=h(""),[l,p]=h(""),[d,c]=h(""),[m,f]=h(!1),[u,$]=h(!1),[g,b]=h(null);K(()=>{Ed().then(r)},[]);let x=o==="contrasena",v=x?t.trim()!==""&&i!==""&&(!m||d.trim()!==""):l.trim()!=="",_=async S=>{if(S.preventDefault(),!(u||!v)){$(!0),b(null);try{let w=x?await Sd(t.trim(),i,m?d.trim():void 0):await ia(l.trim());H({kind:"ok",title:`Sesión iniciada como ${w.name}`})}catch(w){if($(!1),w instanceof le&&w.code==="TOTP_REQUIRED"){f(!0);return}b(Se(w)),c(""),m||s("")}}},C=x?a`<${E} id="usuario" label="Usuario">
          <${q} id="usuario" value=${t} onInput=${n} autocomplete="username" required autofocus=${t===""} />
        <//>
        <${E} id="contrasena" label="Contraseña">
          <${q} id="contrasena" type="password" value=${i} onInput=${s} autocomplete="current-password" required autofocus=${t!==""} />
        <//>
        ${m?a`<${E}
                id="codigo"
                label="Código de verificación"
                hint="Los 6 números de su aplicación de autenticación, o uno de sus códigos de respaldo."
              >
                <${q} id="codigo" value=${d} onInput=${c} autocomplete="one-time-code" maxLength=${12} describedBy="codigo-hint" required autofocus />
              <//>`:null}`:a`<${E} id="token" label="Token de administrador o de revisor" hint="Pegue el token que recibió al crear su usuario. Se guarda solo en esta pestaña.">
        <${q} id="token" type="password" value=${l} onInput=${p} autocomplete="off" describedBy="token-hint" required autofocus />
      <//>`;return a`<main class="grid min-h-dvh [background:radial-gradient(36rem_28rem_at_46%_6%,_var(--brillo),_transparent_72%),_linear-gradient(165deg,_var(--menu-2),_var(--menu-1)_75%)] supports-[color:color-mix(in_lab,_red,_red)]:[background:radial-gradient(36rem_28rem_at_46%_6%,_color-mix(in_oklab,_var(--brillo)_30%,_transparent),_transparent_72%),_linear-gradient(165deg,_var(--menu-2),_var(--menu-1)_75%)] max-md:[grid-template-rows:auto_1fr] md:[grid-template-columns:minmax(0,_1.05fr)_minmax(0,_1fr)]">
    <div class="flex flex-col justify-between gap-6 px-8 pt-10 overflow-hidden text-white max-md:px-5 max-md:pt-6">
      <div class="grid gap-1">
        <p class="flex items-center gap-2.5 text-destacado font-titulo"><${ra} />Base de conocimiento</p>
        <p class="mt-5 leading-10 font-titulo text-[2rem] [max-width:18ch] [text-wrap:balance] max-md:hidden">Lo que el equipo sabe, revisado y a mano</p>
        <p class="text-white [max-width:38ch] max-md:hidden">Proyectos, decisiones y correcciones en un solo lugar, con el sello de quien las comprobó.</p>
      </div>
      <${Ld} />
    </div>
    <div class="grid place-items-center p-6 bg-superficie [background-image:radial-gradient(26rem_20rem_at_100%_0,_var(--velo-1),_transparent_70%),_radial-gradient(24rem_20rem_at_0_100%,_var(--velo-2),_transparent_70%)] max-md:[place-items:start] max-md:justify-items-center md:my-2.5 md:mr-2.5 max-md:[border-top-left-radius:var(--radius-2xl)] max-md:[border-top-right-radius:var(--radius-2xl)] md:rounded-2xl">
    <form class="group/login-card grid gap-3.5 w-full max-w-78 p-0 rounded-xl border-linea/70 border-0 bg-transparent shadow-none group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" onSubmit=${_}>
      <div>
        <${D}>${m?"Confirme que es usted":"Panel de administración"}<//>
        <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${m?"Su cuenta pide un segundo paso.":"Ingrese con su usuario de la base."}</p>
      </div>
      ${e?.reason==="expired"&&!g?a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status">
              <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">La sesión terminó</p>
              <p class="mt-0.5 text-nota">
                ${x?"La sesión venció o se cerró.":"El token venció, fue renovado o fue revocado."} Ingrese de nuevo para volver a donde
                estaba, con lo que había escrito.
              </p>
            </div>`:null}
      ${g?a`<${P} ...${g} />`:null}
      ${o===null?a`<${G} label="Preparando el ingreso" />`:C}
      <${y} type="submit" busy=${u} disabled=${o===null||!v}>Ingresar<//>
    </form>
    </div>
  </main>`}function Re({title:e,children:o}){return a`<div class="px-5 py-6 border-dashed border rounded-xl border-control/40 bg-superficie text-center text-suave [&>svg]:mx-auto [&>svg]:mb-2 group-[&]/listing:border-0 group-[&]/listing:border-t group-[&]/listing:rounded-none group-[&]/listing:border-linea group-[&]/listing:shadow-none group-[[aria-busy=true]]/results:[cursor:progress] group-[[aria-busy=true]]/results:opacity-60"><${vd} />
    <p class="font-semibold text-tinta">${e}</p>
    ${o?a`<div class="mt-1.5">${o}</div>`:null}
  </div>`}var Z$={idle:"",copied:"Copiado al portapapeles.",manual:"El navegador no permitió copiar: el texto quedó seleccionado; cópielo con Ctrl+C."};function ao({id:e,label:o,value:r,autofocus:t=!1}){let n=Ee(null),[i,s]=h("idle");K(()=>{t&&n.current?.focus()},[]);let l=async()=>{try{await navigator.clipboard.writeText(r),s("copied")}catch{n.current?.select(),s("manual")}};return a`<div class="grid content-start gap-1 min-w-0" data-campo>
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
      <${y} variant="secondary" onClick=${l}>${i==="copied"?"Copiado":"Copiar"}<//>
    </div>
    <p id=${`${e}-status`} class="wrap-anywhere text-nota text-tenue" aria-live="polite">${Z$[i]}</p>
  </div>`}function Dd({codes:e,onDone:o}){return a`<div class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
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
    <${ao} id="codigos-respaldo" label="Los diez códigos, para copiarlos" value=${e.join(" ")} />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${y} onClick=${o}>Ya los guardé<//>
    </div>
  </div>`}var Id=/^\d{1,3}(\.\d{1,3}){3}$/;function Bd(e,o){if(!e||!Id.test(o))return;let r;try{r=new URL(e).hostname}catch{return}return Id.test(r)?void 0:`${o} ${r}`}function Od(e){return["Extraiga el archivo en C:\\ con «Extraer todo»: queda la carpeta C:\\kb-kit.","Haga doble clic en C:\\kb-kit\\instalar.cmd y siga lo que pide.",e==="oauth"?"Cierre y vuelva a abrir Claude Code; escriba /mcp, elija kb y entre con su usuario y su contraseña.":"Cierre y vuelva a abrir Claude Code: el instalador le pide su token de la base, que le entrega el administrador."]}function qd(e,o){let r=new Map((o?.usuarios??[]).map(t=>[t.usuario,t]));return e.map(t=>{let n=r.get(t.user);return n?{...t,kitUsage:n}:{...t}})}function Md(e,o){return e.filter(r=>(!o.idle||!!r.kitUsage?.sin_actividad)&&(!o.outdated||!!r.kitUsage?.desactualizado))}function Nd(e,o){return!e||e.servicio?"—":e.kit?e.desactualizado?`${e.kit} (hay ${o})`:e.kit:"sin kit"}function jd({info:e,hostsLine:o,busy:r=!1,failure:t=null,onDownload:n}){let i=!!e?.servidor;return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="kit-titulo">
    <h2 id="kit-titulo" class="mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0">Instalar en mi PC</h2>
    <p>
      El kit conecta Claude Code con la base: las skills /kb:contexto, /kb:cerrar y /kb:doc, y la conexión con el servidor.
      ${e?a` Versión ${e.version}.`:null}
    </p>
    ${t?a`<${P} ...${t} />`:null}
    ${e&&!i?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Todavía no se puede descargar: falta la dirección del servidor en su configuración. Avísele al administrador.</p>`:null}
    ${e&&i?a`<ol class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            ${Od(e.modo).map(s=>a`<li>${s}</li>`)}
          </ol>`:null}
    ${o?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
            Su PC todavía no encuentra el servidor por su nombre. Antes de instalar, agregue esta línea al archivo
            C:\\Windows\\System32\\drivers\\etc\\hosts (como administrador): <code>${o}</code>
          </p>`:null}
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${y} busy=${r} disabled=${!i} onClick=${n}>${e?`Descargar ${e.archivo}`:"Descargar el kit"}<//>
    </div>
  </section>`}var ev={neutral:"inline-flex items-center gap-1.5 min-h-5 px-2 rounded-full bg-hundido text-nota font-medium whitespace-nowrap text-suave",info:"inline-flex items-center gap-1.5 min-h-5 px-2 rounded-full bg-accion-tenue text-nota font-medium whitespace-nowrap text-accion-2",ok:"inline-flex items-center gap-1.5 min-h-5 px-2 rounded-full bg-ok-tenue text-nota font-medium whitespace-nowrap text-ok",warn:"inline-flex items-center gap-1.5 min-h-5 px-2 rounded-full bg-aviso-tenue text-nota font-medium whitespace-nowrap text-aviso",danger:"inline-flex items-center gap-1.5 min-h-5 px-2 rounded-full bg-error-tenue text-nota font-medium whitespace-nowrap text-error",brand:"inline-flex items-center gap-1.5 min-h-5 px-2 rounded-full bg-accion text-nota font-medium whitespace-nowrap text-accion-texto"};function J({tone:e="neutral",dot:o=!1,children:r}){return a`<span class=${ev[e]}>${o?a`<span class="w-1.5 h-1.5 rounded-full bg-current shrink-0" aria-hidden="true"></span>`:null}${r}</span>`}function Fd({sessions:e,tokenExpires:o,busy:r,failure:t,onCloseOthers:n}){let i=e.filter(s=>!s.actual).length;return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="sesiones-titulo">
    <${D} level=${2} id="sesiones-titulo">Sesiones abiertas<//>
    ${t?a`<${P} ...${t.error} />`:null}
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
      <${y} variant="secondary" busy=${r} disabled=${i===0} onClick=${n}>
        ${i===0?"No hay otras sesiones":`Cerrar las demás (${i})`}
      <//>
    </div>
  </section>`}var ov={pendiente:{tone:"warn",label:"Pendiente"},aprobada:{tone:"ok",label:"Aprobada"},rechazada:{tone:"danger",label:"Rechazada"}};function zd({returned:e,proposals:o,total:r}){return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="devueltas-titulo">
      <${D} level=${2} id="devueltas-titulo">Devueltas a usted<//>
      ${e.length?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Un revisor las devolvió: corríjalas desde Claude Code y vuelven a la cola de verificación.</p>
              <ul class="grid gap-1 p-0 list-none">
                ${e.map(t=>a`<li key=${t.id}>
                    <code class="wrap-anywhere">${t.id}</code> · ${t.titulo}
                    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Devuelta por ${t.devuelta_por||"un revisor"}${t.fecha?` el ${Oe(t.fecha)}`:""}: ${t.motivo}</p>
                  </li>`)}
              </ul>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Nada devuelto.</p>`}
    </section>
    <section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="propuestas-titulo">
      <${D} level=${2} id="propuestas-titulo">Mis propuestas<//>
      ${o.length?a`<ul class="grid gap-1 p-0 list-none">
                ${o.map(t=>{let n=ov[t.estado_propuesta]??{tone:"neutral",label:t.estado_propuesta};return a`<li key=${t.id}>
                    <${J} tone=${n.tone} dot=${!0}>${n.label}<//> <code class="wrap-anywhere">${t.id}</code> · ${t.titulo}
                    ${t.resolucion?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${t.fecha_revision?`${Oe(t.fecha_revision)}: `:""}${t.resolucion}</p>`:null}
                  </li>`})}
              </ul>
              ${r>o.length?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Se muestran las ${o.length} más recientes de ${r}.</p>`:null}`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Todavía no propuso cambios.</p>`}
    </section>`}var lt={codigos:{label:"Nuevos códigos de respaldo",submit:"Generar códigos nuevos",note:"Los anteriores dejan de servir y los nuevos se muestran una sola vez."},quitar:{label:"Quitar el segundo factor",submit:"Quitar el segundo factor",note:"Para cambiar de teléfono: quítelo y configure uno nuevo en esta misma página."}};function Ud({left:e,required:o,busy:r,failure:t,onSubmit:n}){let[i,s]=h(null),[l,p]=h(""),[d,c]=h(""),m=t?.fields??{},f=$=>{s($),p(""),c("")},u=$=>{$.preventDefault(),i&&l&&d.trim()&&n(i,l,d.trim())};return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="segundo-factor-titulo">
    <${D} level=${2} id="segundo-factor-titulo">Verificación en dos pasos<//>
    <p>Activa: el ingreso pide el código de su aplicación. ${Xt(e)} sin usar.</p>
    ${i?a`<form class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" onSubmit=${u}>
            <${D} level=${3}>${lt[i].label}<//>
            <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
              ${lt[i].note}${i==="quitar"&&o?" Su rol lo exige: el próximo ingreso le pide uno nuevo.":""}
            </p>
            ${t?a`<${P} ...${t.error} />`:null}
            <${E} id="factor-contrasena" label="Su contraseña" error=${m.contrasena??""}>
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
            <${E} id="factor-codigo" label="Código de la aplicación o uno de respaldo" error=${m.codigo??""}>
              <${q} id="factor-codigo" value=${d} onInput=${c} autocomplete="one-time-code" invalid=${!!m.codigo} required />
            <//>
            <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
              <${y} type="submit" variant=${i==="quitar"?"danger":"primary"} busy=${r} disabled=${!l||!d.trim()}>
                ${lt[i].submit}
              <//>
              <${y} variant="secondary" disabled=${r} onClick=${()=>f(null)}>Cancelar<//>
            </div>
          </form>`:a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
            <${y} variant="secondary" onClick=${()=>f("codigos")}>${lt.codigos.label}<//>
            <${y} variant="danger" onClick=${()=>f("quitar")}>${lt.quitar.label}<//>
          </div>`}
  </section>`}function Vd({side:e,path:o,label:r}){return a`<svg class="block h-auto w-44 max-w-full rounded-lg" viewBox=${`0 0 ${e} ${e}`} role="img" aria-label=${r} shape-rendering="crispEdges">
    <rect width=${e} height=${e} fill="#ffffff" />
    <path d=${o} fill="#000000" />
  </svg>`}function Hd({required:e,setup:o,busy:r,failure:t,onStart:n,onConfirm:i}){let[s,l]=h(""),p=d=>{d.preventDefault(),s.trim()&&i(s.trim())};return o?a`<form class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" onSubmit=${p} aria-labelledby="segundo-factor-titulo">
    <${D} level=${2} id="segundo-factor-titulo">Verificación en dos pasos<//>
    <ol class="grid gap-1.5 pl-5 list-decimal">
      <li>Instale en su teléfono Google Authenticator o Microsoft Authenticator.</li>
      <li>En la aplicación, toque «+» y escanee este código QR.</li>
      <li>Escriba el código de 6 números que muestra la aplicación.</li>
    </ol>
    <${Vd} side=${o.qr.lado} path=${o.qr.trazo} label=${`Código QR para agregar ${o.emisor} (${o.cuenta}) a la aplicación`} />
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Si no puede escanearlo, elija «Ingresar una clave de configuración» (o «Introducir clave»): como nombre,${" "}
      <strong>${o.emisor} (${o.cuenta})</strong>; como clave, la de abajo; tipo «Basada en el tiempo».
    </p>
    <${ao} id="clave-segundo-factor" label="Clave de configuración" value=${o.clave} autofocus />
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Desde el teléfono, este enlace abre la aplicación con la cuenta ya cargada: <a href=${o.enlace}>agregar a la aplicación</a>.</p>
    ${t?a`<${P} ...${t.error} />`:null}
    <${E} id="codigo-segundo-factor" label="Código de la aplicación" error=${t?.fields.codigo??""}>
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
      <${y} type="submit" busy=${r} disabled=${s.trim()===""}>Confirmar<//>
      <${y} variant="secondary" disabled=${r} onClick=${n}>Generar otra clave<//>
    </div>
  </form>`:a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="segundo-factor-titulo">
      <${D} level=${2} id="segundo-factor-titulo">Verificación en dos pasos<//>
      <p>
        ${e?"Su rol verifica y aprueba: para seguir usando el panel necesita un segundo factor, el código de una aplicación de autenticación en su teléfono.":"Además de la contraseña, el ingreso puede pedir el código de una aplicación de autenticación en su teléfono."}
      </p>
      ${t?a`<${P} ...${t.error} />`:null}
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${y} busy=${r} onClick=${n}>Configurar el segundo factor<//>
      </div>
    </section>`}var rv=new Set(["docm","dotm","xlsm","xltm","xlam","pptm","potm","ppsm","sldm"]),Gd=/^\d{4}-\d{2}-\d{2}$/,Kd=new Intl.NumberFormat("es",{maximumFractionDigits:1}),Wo=2e3,la=20,Qd=200,tv=8e3;function Wd(e){return new URLSearchParams({text:e.trim()}).toString().length-5<=tv}var Yd="Tiene demasiados símbolos o tildes para enviarlo con el archivo: acórtelo, o complételo después en la ficha.";function Xd(e){let o=e.lastIndexOf(".");return o>0?e.slice(o+1).toLowerCase():""}function mi(e){let o=e.split(/[\\/]/).pop()??e,r=Xd(o);return(r?o.slice(0,-(r.length+1)):o).replace(/[_]+/g," ").replace(/\s+/g," ").trim()}function lo(e){return typeof e!="number"||!Number.isFinite(e)?"—":e<1024?`${e} B`:e<1024*1024?`${Kd.format(e/1024)} KB`:`${Kd.format(e/(1024*1024))} MB`}function Jd(e,{formatos:o,maxBytes:r}){let t=Xd(e.name);if(e.name.length>Qd)return`El nombre del archivo tiene más de ${Qd} caracteres: acórtelo antes de subirlo.`;if(rv.has(t))return`.${t} es un formato con macros: no se acepta.`;if(!o.includes(t))return`No se aceptan archivos .${t||"(sin extensión)"}. Se aceptan: ${o.join(", ")}.`;if(e.size===0)return"El archivo está vacío.";if(e.size>r)return`Pesa ${lo(e.size)} y el máximo es ${lo(r)}.`}function Zd(e="",o=""){return{proyecto:e,modulo:o,titulo:"",resumen:"",version:"1",fecha:"",clase:"",responsable:"",revisar_el:""}}function ep(e,o,r){let t={},n=o?Jd(o,r):"Elija el archivo.";n&&(t.archivo=n),e.proyecto||(t.proyecto="Elija el proyecto.");let i=e.titulo.trim()||(o?mi(o.name):"");return o&&(i.length<3||i.length>120)&&(t.titulo="Escriba un título de 3 a 120 caracteres."),e.resumen.trim().length>Wo?t.resumen=`Escriba hasta ${Wo} caracteres.`:Wd(e.resumen)||(t.resumen=Yd),e.version.trim().length>la&&(t.version=`Escriba hasta ${la} caracteres.`),e.fecha&&!Gd.test(e.fecha)&&(t.fecha="Indique una fecha."),e.revisar_el&&!Gd.test(e.revisar_el)&&(t.revisar_el="Indique una fecha."),t}function fi(e){return typeof e=="string"&&/^\d+$/.test(e)?String(Number(e)+1):void 0}function op(e,o,r,t){let n={},i=o?Jd(o,r):"Elija el archivo de la nueva versión.";i&&(n.archivo=i);let s=e.version.trim();return!s&&fi(t)===void 0?n.version=`La versión actual es «${String(t)}»: indique la nueva.`:s&&s===String(t)?n.version=`La versión ${s} ya es la actual.`:s.length>la&&(n.version=`Escriba hasta ${la} caracteres.`),e.notas.trim().length>Wo?n.notas=`Escriba hasta ${Wo} caracteres.`:Wd(e.notas)||(n.notas=Yd),n}function gi(e){let o=new URLSearchParams;for(let[r,t]of Object.entries(e))t.trim()&&o.set(r,t.trim());return o.toString()}function rp(e,o){return`/documents?${gi({project:e.proyecto,fileName:o,modulo:e.modulo,titulo:e.titulo,resumen:e.resumen,version:e.version,fecha_documento:e.fecha,clase:e.clase??"",responsable:e.responsable??"",revisar_el:e.revisar_el??""})}`}function tp(e,o,r){return`/documents/${e}/versions?${gi({fileName:r,version:o.version,notas:o.notas})}`}function ap(e,o){return o?`/documents/${e}/archivo?${gi({commit:o})}`:`/documents/${e}/archivo`}function dt(e){let o=/filename\*=UTF-8''([^;]+)/i.exec(e)?.[1];if(!o)return"documento";try{return decodeURIComponent(o)}catch{return"documento"}}function cr(e,o){let r=URL.createObjectURL(e),t=document.createElement("a");t.href=r,t.download=o,document.body.append(t),t.click(),t.remove(),setTimeout(()=>URL.revokeObjectURL(r),0)}function ve(e,o=(r,t)=>t){let[r,t]=h(!1),[n,i]=h(null);return{busy:r,failure:n,clear:()=>i(null),submit:async(...l)=>{t(!0),i(null);try{return await e(...l)}catch(p){let d=p instanceof le?p.suggestion:void 0;i(o(p,{error:Se(p),fields:dl(p),similar:zt(p),...d?{suggestion:d}:{}}));return}finally{t(!1)}}}}function np(){let e=Te(),[o,r]=h(""),[t,n]=h(""),[i,s]=h(""),[l,p]=h(""),[d,c]=h(null),[m,f]=h(null),u=!!e?.mustEnroll,$=!!e?.mustChange||u,g=Eo(e)&&!$,b=B(g?"/me/cuenta":null),x=B(g?"/me/sessions":null),v=B(g?"/me/propuestas":null),_=B(g?"/me/devueltas":null),C=ve(async()=>{let{cerradas:ne}=await N.post("/me/sessions/close-others");H({kind:"ok",title:ne===1?"Se cerró la otra sesión":`Se cerraron ${ne} sesiones`,detail:"Esta sigue abierta."}),x.reload()}),S=ve(async(ne,M,Z)=>{if(ne==="codigos"){let ce=await N.post("/me/segundo-factor/codigos",{contrasena:M,codigo:Z});f(ce.codigos_respaldo);return}await N.post("/me/segundo-factor/quitar",{contrasena:M,codigo:Z}),H({kind:"ok",title:"Se quitó su segundo factor",detail:"Puede configurar uno nuevo ahora mismo, en esta página."}),b.reload()}),w=B(e&&!$?"/me/kit/info":null),z=ve(async()=>{let ne=await N.download("/me/kit");cr(ne.blob,w.data?.archivo??"kb-kit.zip")}),A=a`<${jd}
    info=${w.data??null}
    hostsLine=${Bd(w.data?.servidor??null,location.hostname)}
    busy=${z.busy}
    failure=${z.failure?.error??w.error??null}
    onDownload=${()=>z.submit()}
  />`,F=ve(async()=>{c(await N.post("/me/segundo-factor"))}),R=ve(async ne=>{f(await Td(ne)),c(null),H({kind:"ok",title:"Segundo factor configurado",detail:"Desde ahora, el ingreso pide el código de la aplicación."})}),j=ve(async()=>{await Cd(o,t),H({kind:"ok",title:"Contraseña cambiada",detail:"Las demás sesiones abiertas con su usuario se cerraron."});let ne=e?.user;ne&&De(ur(ne.role))});if(!Eo(e))return a`<${X} title="Mi cuenta">
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Este servidor entra al panel con el token de cada persona: las contraseñas se usan cuando las cuentas viven en la base de datos.</p>
      ${A}
    <//>`;let T=async ne=>{if(ne.preventDefault(),t!==i){p("No coincide con la contraseña nueva.");return}p(""),await j.submit()},k=j.failure?.fields??{};if(m)return a`<${X} title="Mi cuenta"><${Dd} codes=${m} onDone=${()=>{f(null),b.reload();let M=e?.user;u&&M&&De(ur(M.role))}} /><//>`;let O=b.data,ee=u||O&&O.segundo_factor!=="activo"?a`<${Hd}
          required=${u||!!O?.segundo_factor_obligatorio}
          setup=${d}
          busy=${F.busy||R.busy}
          failure=${R.failure??F.failure}
          onStart=${()=>F.submit()}
          onConfirm=${ne=>R.submit(ne)}
        />`:O?a`<${Ud}
            left=${O.codigos_respaldo??0}
            required=${O.segundo_factor_obligatorio}
            busy=${S.busy}
            failure=${S.failure}
            onSubmit=${(ne,M,Z)=>S.submit(ne,M,Z)}
          />`:null,ae=g?a`${x.data?a`<${Fd}
              sessions=${x.data.sesiones}
              tokenExpires=${e?.user.expires}
              busy=${C.busy}
              failure=${C.failure}
              onCloseOthers=${()=>C.submit()}
            />`:null}
      ${v.data&&_.data?a`<${zd} returned=${_.data.devueltas} proposals=${v.data.propuestas} total=${v.data.total} />`:null}
      ${[b,x,v,_].map(ne=>ne.error?a`<${P} ...${ne.error} onRetry=${ne.reload} />`:null)}`:null;return u?a`<${X} title="Mi cuenta">${ee}<//>`:a`<${X} title="Mi cuenta">
    ${e?.mustChange?a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status">
            <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Su contraseña es temporal</p>
            <p class="mt-0.5 text-nota">Elija una contraseña propia para seguir usando el panel.</p>
          </div>`:null}
    <form class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" onSubmit=${T}>
      <input type="text" name="usuario" autocomplete="username" value=${e?.user.user??""} readOnly=${!0} hidden=${!0} />
      ${j.failure?a`<${P} ...${j.failure.error} />`:null}
      <${E} id="actual" label=${e?.mustChange?"Contraseña temporal":"Contraseña actual"} error=${k.actual??""}>
        <${q} id="actual" type="password" value=${o} onInput=${r} autocomplete="current-password" invalid=${!!k.actual} required autofocus />
      <//>
      <${E}
        id="nueva"
        label="Contraseña nueva"
        hint="Al menos 12 caracteres, sin el nombre de usuario. Una frase de varias palabras es más fácil de recordar y más segura."
        error=${k.nueva??""}
      >
        <${q}
          id="nueva"
          type="password"
          value=${t}
          onInput=${n}
          autocomplete="new-password"
          invalid=${!!k.nueva}
          describedBy="nueva-hint"
          required
        />
      <//>
      <${E} id="repetida" label="Repita la contraseña nueva" error=${l}>
        <${q} id="repetida" type="password" value=${i} onInput=${s} autocomplete="new-password" invalid=${!!l} required />
      <//>
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${y} type="submit" busy=${j.busy} disabled=${o===""||t===""||i===""}>Cambiar la contraseña<//>
      </div>
    </form>
    ${ee}
    ${ae}
    ${e?.mustChange?null:A}
  <//>`}var da=40;function ip(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase()}function av(e,o){let r=ip(o).split(/\s+/).filter(Boolean);return r.length?e.filter(t=>r.every(n=>ip(t.label).includes(n))):e}function pa({id:e,value:o,onChange:r,options:t,invalid:n=!1,describedBy:i,disabled:s=!1,placeholder:l="Escriba para buscar"}){let[p,d]=h(!1),[c,m]=h(""),[f,u]=h(0),$=Ee(null),g=t.find(S=>S.value===o),b=av(t,c),x=b.slice(0,da);K(()=>{if(!p)return;let S=w=>{$.current?.contains(w.target)||d(!1)};return document.addEventListener("mousedown",S),()=>document.removeEventListener("mousedown",S)},[p]),K(()=>{p&&document.getElementById(`${e}-op-${f}`)?.scrollIntoView({block:"nearest"})},[f,p]);let v=()=>{s||p||(m(""),u(Math.max(0,t.slice(0,da).findIndex(S=>S.value===o))),d(!0))},_=S=>{d(!1),S!==o&&r(S)},C=S=>{if(S.key==="ArrowDown"||S.key==="ArrowUp"){if(S.preventDefault(),!p){v();return}u((f+(S.key==="ArrowDown"?1:-1)+x.length)%Math.max(1,x.length))}else if(S.key==="Enter"&&p){S.preventDefault();let w=x[f];w&&_(w.value)}else S.key==="Escape"&&p?(S.preventDefault(),S.stopPropagation(),d(!1)):S.key==="Tab"&&d(!1)};return a`<div class="relative" ref=${$}>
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
      value=${p?c:g?.label??""}
      placeholder=${p?g?.label??l:l}
      onFocus=${v}
      onClick=${v}
      onInput=${S=>{d(!0),m(S.currentTarget.value),u(0)}}
      onKeyDown=${C}
    />
    ${p?a`<ul id=${`${e}-lista`} class="absolute [inset-inline:0px] [top:calc(100%_+_4px)] z-30 max-h-64 min-w-60 p-1 list-none overflow-y-auto border rounded-lg border-linea bg-superficie shadow-alta animate-cae" role="listbox">
            ${x.map((S,w)=>a`<li
                key=${S.value}
                id=${`${e}-op-${w}`}
                class="px-2.5 py-1.5 rounded-lg cursor-pointer aria-selected:bg-accion-tenue"
                role="option"
                aria-selected=${w===f?"true":"false"}
                onMouseEnter=${()=>u(w)}
                onMouseDown=${z=>z.preventDefault()}
                onClick=${()=>_(S.value)}
              >
                ${S.label}
              </li>`)}
            ${b.length>da?a`<li class="px-2.5 py-1.5 text-nota text-tenue" role="presentation">y ${b.length-da} más: escriba para acotar</li>`:null}
            ${x.length?null:a`<li class="px-2.5 py-1.5 text-nota text-tenue" role="presentation">Nada coincide</li>`}
          </ul>`:null}
  </div>`}var nv=13;function V({id:e,value:o,onChange:r,options:t,invalid:n=!1,describedBy:i,disabled:s=!1}){return t.length>=nv?a`<${pa} id=${e} value=${o} onChange=${r} options=${t} invalid=${n} describedBy=${i} disabled=${s} />`:a`<select
    id=${e}
    class="min-h-8.5 w-full px-2.5 py-1 pr-7 border rounded-lg border-control bg-superficie text-tinta transition-colors appearance-none [background-image:linear-gradient(45deg,_transparent_50%,_var(--tenue)_50%),_linear-gradient(-45deg,_transparent_50%,_var(--tenue)_50%)] [background-size:5px_5px] [background-position:right_15px_top_50%,_right_10px_top_50%] [background-repeat:no-repeat] group-[&]/listing-tools:w-auto group-[&]/listing-tools:max-w-56 hover:border-tenue aria-invalid:border-error disabled:bg-hundido placeholder:text-tenue disabled:cursor-not-allowed disabled:opacity-70"
    value=${o}
    onChange=${l=>r(l.currentTarget.value)}
    aria-invalid=${n?"true":void 0}
    aria-describedby=${i}
    disabled=${s}
  >
    ${t.map(l=>a`<option key=${l.value} value=${l.value}>${l.label}</option>`)}
  </select>`}function iv(e,o,r){return{from:r===0?0:e+1,to:Math.min(e+o,r),...e>0?{previous:Math.max(0,e-o)}:{},...e+o<r?{next:e+o}:{}}}function sp(e,o,r){return e<r?e:r===0?0:Math.floor((r-1)/o)*o}function po({offset:e,limit:o,total:r,busy:t=!1,onChange:n}){let{from:i,to:s,previous:l,next:p}=iv(e,o,r),d=Math.max(0,Math.ceil(r/o)-1),c=Math.floor(e/o),m=[...new Set([0,c-1,c,c+1,d])].filter(f=>f>=0&&f<=d);return a`<nav class="flex flex-wrap items-center gap-1" aria-label="Páginas" aria-busy=${t?"true":void 0}>
    <p class="mr-auto text-nota tabular-nums text-suave">${i} a ${s} de ${r.toLocaleString("es-EC")}</p>
    <${y} variant="secondary" size="sm" disabled=${l===void 0} onClick=${()=>n(l??0)}>Anterior<//>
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
    <${y} variant="secondary" size="sm" disabled=${p===void 0} onClick=${()=>n(p??e)}>Siguiente<//>
  </nav>`}function Ae({label:e,value:o,hint:r,tone:t="neutral",to:n,icon:i,section:s}){let l=a`${i?a`<span class="grid place-items-center self-start w-9 h-9 rounded-lg bg-accion-tenue text-accion shrink-0 group-[:first-child]/attention-task:bg-s1 group-[:first-child]/attention-task:text-marfil group-[&]/tiles-vivas:[grid-row:span_3_/_span_3]" aria-hidden="true"><${we} name=${i} size=${18} /></span>`:null}<span class="pr-4 text-nota text-suave">${e}</span>
    <span class="text-grande font-bold tabular-nums group-[&]/tile-zero:font-medium group-[&]/tile-zero:text-tenue group-[&]/tiles-vivas:leading-7.5 group-[&]/tiles-vivas:font-normal group-[&]/tiles-vivas:tracking-[var(--tracking-tight)] group-[&]/tiles-vivas:text-[1.5rem]">${typeof o=="number"?o.toLocaleString("es-EC"):o}</span>
    ${r?a`<span class="text-nota text-tenue group-[&]/tiles-vivas:[display:-webkit-box] group-[&]/tiles-vivas:overflow-hidden group-[&]/tiles-vivas:[-webkit-box-orient:vertical] group-[&]/tiles-vivas:[-webkit-line-clamp:2]">${r}</span>`:null}`,c=o===0?t==="warn"?"group/tile-zero relative grid content-start gap-0.5 px-4 py-3 text-tinta no-underline [box-shadow:1px_0_0_var(--linea),_0_1px_0_var(--linea)] [&::after]:absolute [&::after]:top-4 [&::after]:right-4 [&::after]:[content:var(--texto-vacio)] group-[&]/tiles-vivas:gap-x-3 group-[&]/tiles-vivas:gap-y-0 [&::after]:w-2 [&::after]:h-2 group-[&]/tiles-vivas:px-3.5 group-[&]/tiles-vivas:py-3 [&::after]:rounded-full group-[&]/tiles-vivas:border group-[&]/tiles-vivas:rounded-xl group-[&]/tiles-vivas:border-linea/70 group-[&]/tiles-vivas:[a&]:hover:border-marca [&::after]:bg-marca [a&]:hover:bg-hundido group-[&]/tiles-vivas:bg-superficie group-[&]/tiles-vivas:[a&]:hover:bg-superficie [a&]:hover:text-tinta [a&]:transition-colors group-[&]/tiles-vivas:shadow-suave group-[&]/tiles-vivas:[grid-template-columns:auto_minmax(0,_1fr)] group-[&]/tiles-vivas:[a&]:transition-colors":t==="danger"?"group/tile-zero relative grid content-start gap-0.5 px-4 py-3 text-tinta no-underline [box-shadow:1px_0_0_var(--linea),_0_1px_0_var(--linea)] [&::after]:absolute [&::after]:top-4 [&::after]:right-4 [&::after]:[content:var(--texto-vacio)] group-[&]/tiles-vivas:gap-x-3 group-[&]/tiles-vivas:gap-y-0 [&::after]:w-2 [&::after]:h-2 group-[&]/tiles-vivas:px-3.5 group-[&]/tiles-vivas:py-3 [&::after]:rounded-full group-[&]/tiles-vivas:border group-[&]/tiles-vivas:rounded-xl group-[&]/tiles-vivas:border-linea/70 group-[&]/tiles-vivas:[a&]:hover:border-marca [&::after]:bg-error [a&]:hover:bg-hundido group-[&]/tiles-vivas:bg-superficie group-[&]/tiles-vivas:[a&]:hover:bg-superficie [a&]:hover:text-tinta [a&]:transition-colors group-[&]/tiles-vivas:shadow-suave group-[&]/tiles-vivas:[grid-template-columns:auto_minmax(0,_1fr)] group-[&]/tiles-vivas:[a&]:transition-colors":"group/tile-zero relative grid content-start gap-0.5 px-4 py-3 text-tinta no-underline [box-shadow:1px_0_0_var(--linea),_0_1px_0_var(--linea)] group-[&]/tiles-vivas:gap-x-3 group-[&]/tiles-vivas:gap-y-0 group-[&]/tiles-vivas:px-3.5 group-[&]/tiles-vivas:py-3 group-[&]/tiles-vivas:border group-[&]/tiles-vivas:rounded-xl group-[&]/tiles-vivas:border-linea/70 group-[&]/tiles-vivas:[a&]:hover:border-marca [a&]:hover:bg-hundido group-[&]/tiles-vivas:bg-superficie group-[&]/tiles-vivas:[a&]:hover:bg-superficie [a&]:hover:text-tinta [a&]:transition-colors group-[&]/tiles-vivas:shadow-suave group-[&]/tiles-vivas:[grid-template-columns:auto_minmax(0,_1fr)] group-[&]/tiles-vivas:[a&]:transition-colors":t==="warn"?"relative grid content-start gap-0.5 px-4 py-3 text-tinta no-underline [box-shadow:1px_0_0_var(--linea),_0_1px_0_var(--linea)] [&::after]:absolute [&::after]:top-4 [&::after]:right-4 [&::after]:[content:var(--texto-vacio)] group-[&]/tiles-vivas:gap-x-3 group-[&]/tiles-vivas:gap-y-0 [&::after]:w-2 [&::after]:h-2 group-[&]/tiles-vivas:px-3.5 group-[&]/tiles-vivas:py-3 [&::after]:rounded-full group-[&]/tiles-vivas:border group-[&]/tiles-vivas:rounded-xl group-[&]/tiles-vivas:border-linea/70 group-[&]/tiles-vivas:[a&]:hover:border-marca [&::after]:bg-marca [a&]:hover:bg-hundido group-[&]/tiles-vivas:bg-superficie group-[&]/tiles-vivas:[a&]:hover:bg-superficie [a&]:hover:text-tinta [a&]:transition-colors group-[&]/tiles-vivas:shadow-suave group-[&]/tiles-vivas:[grid-template-columns:auto_minmax(0,_1fr)] group-[&]/tiles-vivas:[a&]:transition-colors":t==="danger"?"relative grid content-start gap-0.5 px-4 py-3 text-tinta no-underline [box-shadow:1px_0_0_var(--linea),_0_1px_0_var(--linea)] [&::after]:absolute [&::after]:top-4 [&::after]:right-4 [&::after]:[content:var(--texto-vacio)] group-[&]/tiles-vivas:gap-x-3 group-[&]/tiles-vivas:gap-y-0 [&::after]:w-2 [&::after]:h-2 group-[&]/tiles-vivas:px-3.5 group-[&]/tiles-vivas:py-3 [&::after]:rounded-full group-[&]/tiles-vivas:border group-[&]/tiles-vivas:rounded-xl group-[&]/tiles-vivas:border-linea/70 group-[&]/tiles-vivas:[a&]:hover:border-marca [&::after]:bg-error [a&]:hover:bg-hundido group-[&]/tiles-vivas:bg-superficie group-[&]/tiles-vivas:[a&]:hover:bg-superficie [a&]:hover:text-tinta [a&]:transition-colors group-[&]/tiles-vivas:shadow-suave group-[&]/tiles-vivas:[grid-template-columns:auto_minmax(0,_1fr)] group-[&]/tiles-vivas:[a&]:transition-colors":"relative grid content-start gap-0.5 px-4 py-3 text-tinta no-underline [box-shadow:1px_0_0_var(--linea),_0_1px_0_var(--linea)] group-[&]/tiles-vivas:gap-x-3 group-[&]/tiles-vivas:gap-y-0 group-[&]/tiles-vivas:px-3.5 group-[&]/tiles-vivas:py-3 group-[&]/tiles-vivas:border group-[&]/tiles-vivas:rounded-xl group-[&]/tiles-vivas:border-linea/70 group-[&]/tiles-vivas:[a&]:hover:border-marca [a&]:hover:bg-hundido group-[&]/tiles-vivas:bg-superficie group-[&]/tiles-vivas:[a&]:hover:bg-superficie [a&]:hover:text-tinta [a&]:transition-colors group-[&]/tiles-vivas:shadow-suave group-[&]/tiles-vivas:[grid-template-columns:auto_minmax(0,_1fr)] group-[&]/tiles-vivas:[a&]:transition-colors";return n?a`<a class=${c} data-seccion=${s} href=${ze} onClick=${Je(n)}>${l}</a>`:a`<div class=${c} data-seccion=${s}>${l}</div>`}function lp(e){let o=e.saltadas??[];return o.length?`; ${Q(o.length,"línea ilegible","líneas ilegibles")} (${o.join(", ")})`:""}function dp(e){return`; ${e.con_clave_desde?`con clave desde ${e.con_clave_desde}`:"todavía sin clave"}; ${Q(e.anclas??0,"ancla diaria","anclas diarias")}`}function sv(e){return/^(\d{4}-\d{2})\.jsonl:/.exec(e??"")?.[1]}function lv(e){return e.ok?a`<${Ae}
      label="Cadena de auditoría"
      value="Íntegra"
      tone=${e.saltadas?.length?"warn":"ok"}
      hint=${`${Q(e.records,"registro verificado","registros verificados")}${dp(e)}${lp(e)}`}
    />`:a`<${Ae}
    label="Cadena de auditoría"
    value="Rota"
    tone="danger"
    hint=${`Se rompe en ${e.brokenAt}${e.motivo?` (${e.motivo})`:""}, después de ${Q(e.records,"registro íntegro","registros íntegros")}${dp(e)}${lp(e)}`}
  />`}function pp({result:e,error:o,checking:r,onVerify:t,onExportBroken:n,exporting:i=!1}){let s=a`<${G} label="Verificando la cadena" />`;e?s=lv(e):o&&(s=a`<${P} ...${o} />`);let l=e&&!e.ok?sv(e.brokenAt):void 0;return a`<section class="grid items-start gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template:'text'_'state'_/_1fr] group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[44rem]:[grid-template:'state_text'_/_minmax(11rem,_14rem)_1fr]" aria-labelledby="auditoria-cadena">
    <div class="group/stack grid gap-2.5 text-nota [grid-area:text] [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
      <${D} level=${2} id="auditoria-cadena">Integridad<//>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
        Cada registro guarda la huella del anterior, firmada con una clave del servidor, y una vez por día se anota la última en un ancla que viaja en el respaldo:
        si alguien edita o borra una línea, o corta el final, la cadena se rompe en ese punto. Es la misma comprobación que <code>kb auditoria verificar</code>.
      </p>
      ${l&&n?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">La cadena rota no se repara: se conserva tal como está. Exporte el mes donde se rompe para investigarlo.</p>`:null}
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${y} variant="secondary" busy=${r} onClick=${t}>Verificar de nuevo<//>
        ${l&&n?a`<${y} variant="secondary" busy=${i} onClick=${()=>n(l)}>Exportar el tramo afectado<//>`:null}
      </div>
    </div>
    <div class="[grid-area:state]">${s}</div>
  </section>`}var ca={user:"",tool:"",result:"",client:"",request_id:"",entrada:"",direccion:"",desde:"",hasta:""},dv=[["usuario","user"],["entrada","entrada"],["direccion","direccion"],["desde","desde"],["hasta","hasta"]],pv=/^\d{4}-\d{2}-\d{2}$/,cv=/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;function Ar(e,o){return o?e?.find(r=>r.nombre===o)?.etiqueta??o:"—"}function bi(e){return[{value:"",label:"Todos"},...(e??[]).map(o=>({value:o.nombre,label:o.etiqueta}))]}function cp(e){let o={...ca,request_id:$i(e.referencia??"")??""};for(let[r,t]of dv)e[r]&&(o[t]=e[r]);return o}function ua(e){return`/auditoria?${new URLSearchParams(Object.entries(e).filter(([,r])=>r))}`}function pt(e){return[e.request_id,e.entrada,e.desde,e.hasta].some(o=>o.trim()!=="")}function $i(e){return e.trim()?cv.exec(e)?.[0].toLowerCase():""}function ma(e){return Object.values(e).some(o=>o!=="")}function up(e,o,r={}){let t=new URLSearchParams;pt(o)||t.set("month",e);for(let[n,i]of Object.entries(r))t.set(n,i);for(let[n,i]of Object.entries(o)){let s=i.trim();!s||(n==="desde"||n==="hasta")&&!pv.test(s)||t.set(n,s)}return t}function mp(e,o,r){return`/audit/events?${up(e,o,{limit:String(50),...r?{cursor:String(r)}:{}})}`}function vi(e,o,r="jsonl"){return`/audit/export?${up(e,o,r==="csv"?{formato:"csv"}:{})}`}function fp(e){let[o,r]=e.split("-").map(Number);if(!o||!r)return;let t=new Date(Date.UTC(o,r-1,1)),n=new Date(Date.UTC(o,r,1));return t.getTimezoneOffset()===0&&n.getTimezoneOffset()===0?void 0:{from:t.toISOString(),to:n.toISOString()}}function Ie({id:e}){return a`<a class="whitespace-nowrap" href=${ze} onClick=${Je(`/entradas/${e}`)}><code>${e}</code></a>`}var uv="[grid-template-columns:minmax(6.5rem,_max-content)_minmax(0,_1fr)]",mv="[grid-template-columns:minmax(6.5rem,_1fr)_auto]";function fe({items:e,figures:o=!1}){return a`<dl class=${`grid gap-x-5 gap-y-1.5 m-0 ${o?mv:uv} [&_dd]:m-0 [&_dd]:wrap-anywhere [&_dt]:text-suave group-[&]/dashboard-side:text-nota [&_dd:has(>_ol)]:[grid-column:1_/_-1] group-[&]/grid:[&:has(>_dd_>_ol)]:[grid-template-columns:minmax(0,_1fr)_max-content]`}>
    ${e.map((r,t)=>[a`<dt key=${`${t}:label`}>${r.label}</dt>`,a`<dd key=${`${t}:value`}>${r.value}</dd>`])}
  </dl>`}var fv=new Set(["servidor","desconocido",""]),gp=e=>e==null||e===""?"—":String(e);function bp({record:e,catalog:o,onClose:r}){let t=[{label:"Fecha y hora",value:Sr(e.ts)},{label:"Usuario",value:fv.has(e.user)?gp(e.user):a`<${W} to=${`/usuarios/${encodeURIComponent(e.user)}`}>${e.user}<//> (${gp(e.role)})`},{label:"Operación",value:a`${Ar(o?.operaciones,e.tool)} <code>${e.tool}</code>`},{label:"Resultado",value:e.result==="ok"?a`<${J} tone="ok">Correcto<//>`:a`<${J} tone="danger">Error<//> ${e.code?a`<code>${e.code}</code>`:null}`},{label:"Canal",value:Ar(o?.canales,e.client)},{label:"Dirección de origen",value:e.address?a`<code>${e.address}</code>`:"sin dirección (consola, servidor o registro anterior)"},{label:"Entradas",value:e.ids.length?a`<span class="flex flex-wrap gap-x-2 gap-y-1">${e.ids.map(n=>a`<${Ie} key=${n} id=${n} />`)}</span>`:"—"},{label:"Commit del vault",value:e.commit?a`<code>${e.commit}</code>`:"—"},{label:"Versión que servía",value:e.served?a`<code>${e.served}</code>`:"—"},{label:"Referencia",value:e.request_id?a`<code>${e.request_id}</code>`:"—"},...e.confirmada?[{label:"Sesión",value:"confirmada con el segundo factor"}]:[],...e.veredicto?[{label:"Veredicto",value:e.veredicto}]:[],...e.counts?[{label:"Cantidades",value:Object.entries(e.counts).map(([n,i])=>`${n}: ${i}`).join(", ")}]:[],...e.cambios?[{label:"Cambios",value:a`<ul>
              ${e.cambios.map(n=>a`<li key=${n.clave}><code>${n.clave}</code>: ${JSON.stringify(n.antes)} → ${JSON.stringify(n.despues)}</li>`)}
            </ul>`}]:[],{label:"Huella",value:a`<code>${e.hash}</code> ${e.v===2?"(con clave)":"(SHA-256, sin clave)"}`},{label:"Huella anterior",value:a`<code>${e.prev}</code>`}];return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="auditoria-detalle">
    <${D} level=${3} id="auditoria-detalle">Registro del ${Sr(e.ts)}<//>
    <${fe} items=${t} />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${y} variant="secondary" onClick=${r}>Cerrar<//></div>
  </section>`}function gv(e,o){return(r,t)=>{let[n,i]=[e(r),e(t)],s=typeof n=="string"?n.localeCompare(String(i),"es",{numeric:!0}):n-Number(i);return o?-s:s}}function $p(e){return[e.nowrap?"whitespace-nowrap":"",e.numeric?"[&&]:group-[&]/table:tabular-nums [&&]:group-[&]/table:text-end @max-[34rem]:group-[&]/table-fichas:text-start":""].filter(Boolean).join(" ")||void 0}function vp({caption:e,columns:o,rows:r,rowKey:t,empty:n,order:i={key:""},onOrder:s}){if(!r.length)return a`<${Re} title=${n} />`;let l=c=>!!(c.sort&&s),p=c=>l(c)?a`<button type="button" class="inline-flex items-center gap-1 -mx-1 px-1 py-0.5 border-0 [border-radius:0.25rem] bg-transparent font-semibold text-inherit hover:text-tinta in-[th[aria-sort=ascending]]:text-tinta in-[th[aria-sort=descending]]:text-tinta [&_svg]:transition-[transform,_opacity] [&_svg]:opacity-0 [&:hover_svg]:opacity-50 in-[th[aria-sort=ascending]]:[&_svg]:[rotate:180deg] in-[th[aria-sort=ascending]]:[&_svg]:opacity-100 in-[th[aria-sort=descending]]:[&_svg]:opacity-100" onClick=${()=>s?.({key:c.key,down:i.key===c.key&&!i.down})}>${c.label}<${we} name="abajo" size=${12} /></button>`:c.label,d=c=>l(c)?i.key===c.key?i.down?"descending":"ascending":"none":void 0;return a`<div class="relative overflow-x-auto border rounded-xl border-linea/70 [background:linear-gradient(to_right,_var(--superficie)_30%,_transparent)_left_/_2.5rem_100%_no-repeat_local,_linear-gradient(to_left,_var(--superficie)_30%,_transparent)_right_/_2.5rem_100%_no-repeat_local,_radial-gradient(farthest-side_at_0_50%,_var(--tinta),_transparent)_left_/_0.7rem_100%_no-repeat_scroll,_radial-gradient(farthest-side_at_100%_50%,_var(--tinta),_transparent)_right_/_0.7rem_100%_no-repeat_scroll,_var(--superficie)] shadow-suave group-[&]/listing:border-0 group-[&]/listing:border-t group-[&]/listing:rounded-none group-[&]/listing:border-linea supports-[color:color-mix(in_lab,_red,_red)]:[background:linear-gradient(to_right,_var(--superficie)_30%,_transparent)_left_/_2.5rem_100%_no-repeat_local,_linear-gradient(to_left,_var(--superficie)_30%,_transparent)_right_/_2.5rem_100%_no-repeat_local,_radial-gradient(farthest-side_at_0_50%,_color-mix(in_srgb,_var(--tinta)_20%,_transparent),_transparent)_left_/_0.7rem_100%_no-repeat_scroll,_radial-gradient(farthest-side_at_100%_50%,_color-mix(in_srgb,_var(--tinta)_20%,_transparent),_transparent)_right_/_0.7rem_100%_no-repeat_scroll,_var(--superficie)] group-[&]/listing:shadow-none group-[[aria-busy=true]]/results:[cursor:progress] group-[[aria-busy=true]]/results:opacity-60" role="region" aria-label=${e} tabindex="0">
    <table class="group/table-fichas group/table w-full border-collapse @max-[34rem]:[&_thead]:hidden @max-[34rem]:block @max-[34rem]:[&_tbody]:block @max-[34rem]:[&_tr]:grid @max-[34rem]:[&_tr]:gap-1 @max-[34rem]:[&_td]:flex @max-[34rem]:[&_td]:items-baseline @max-[34rem]:[&_td]:gap-2 @max-[34rem]:[&_td:not(:first-child)::before]:[content:attr(data-rotulo)] @max-[34rem]:[&_td]:h-auto @max-[34rem]:[&_td:not(:first-child)::before]:w-28 [&_td]:h-11 @max-[34rem]:[&_tr]:px-3 @max-[34rem]:[&_tr]:py-2.5 @max-[34rem]:[&_td]:p-0 [&_th]:px-2.5 [&_th]:first:pl-3.5 [&_th]:last:pr-3.5 [&_td]:px-2.5 [&_td]:first:pl-3.5 [&_td]:last:pr-3.5 [&_th]:py-2 [&_td]:py-1.5 @max-[34rem]:[&_tr]:border-b @max-[34rem]:[&_tr]:border-linea @max-[34rem]:[&_tr]:last:border-0 @max-[34rem]:[&_td]:border-0 [&_th]:border-b [&_th]:border-linea [&_td]:border-b [&_td]:border-linea [&_tbody_tr:last-child_td]:border-b-0 [&_th]:bg-hundido [&_tbody_tr]:hover:bg-accion-tenue/55 @max-[34rem]:[&_td]:whitespace-normal @max-[34rem]:[&_td:not(:first-child)::before]:text-nota @max-[34rem]:[&_td:not(:first-child)::before]:text-tenue [&_th]:text-left [&_td]:text-left [&_th]:text-nota [&_th]:font-semibold [&_th]:whitespace-nowrap [&_th]:text-suave @max-[34rem]:[&_td:not(:first-child)::before]:shrink-0 [&_th]:align-middle [&_td]:align-middle [&_tbody_tr]:transition-colors">
      <caption class="sr-only">${e}</caption>
      <thead>
        <tr>
          ${o.map(c=>a`<th key=${c.key} scope="col" class=${$p(c)} aria-sort=${d(c)}>${p(c)}</th>`)}
        </tr>
      </thead>
      <tbody>
        ${r.map(c=>a`<tr key=${t(c)}>
            ${o.map(m=>a`<td key=${m.key} class=${$p(m)} data-rotulo=${m.label}>${m.render(c)}</td>`)}
          </tr>`)}
      </tbody>
    </table>
  </div>`}function bv({rows:e,pageSize:o,start:r,...t}){let[n,i]=h(r??{key:""}),[s,l]=h(0);K(()=>l(0),[e.length,n.key,n.down]);let p=t.columns.find(f=>f.key===n.key)?.sort,d=p?[...e].sort(gv(p,!!n.down)):e,c=s<e.length?s:0,m=o?d.slice(c,c+o):d;return a`<${vp} ...${t} rows=${m} order=${n} onOrder=${i} />
    ${o&&e.length>o?a`<div class="px-4 py-2 border-t border-linea text-nota text-suave"><${po} offset=${c} limit=${o} total=${e.length} onChange=${l} /></div>`:null}`}function pe(e){return e.pageSize||e.columns.some(o=>o.sort)?a`<${bv} ...${e} />`:vp(e)}function $v(e,o){return[{key:"ts",label:"Fecha y hora",nowrap:!0,render:r=>Sr(r.ts)},{key:"user",label:"Usuario",nowrap:!0,render:r=>r.user},{key:"tool",label:"Operación",render:r=>a`<span title=${r.tool}>${Ar(e?.operaciones,r.tool)}</span>`},{key:"ids",label:"Entradas",render:r=>r.ids.length?a`<span class="flex flex-wrap gap-x-2 gap-y-1">${r.ids.map(t=>a`<${Ie} key=${t} id=${t} />`)}</span>`:"—"},{key:"result",label:"Resultado",nowrap:!0,render:r=>r.result==="ok"?a`<${J} tone="ok">Correcto<//>`:a`<${J} tone="danger">Error<//> ${r.code?a`<code>${r.code}</code>`:null}`},{key:"address",label:"Dirección",nowrap:!0,render:r=>r.address?a`<code>${r.address}</code>`:"—"},{key:"client",label:"Canal",nowrap:!0,render:r=>Ar(e?.canales,r.client)},{key:"request",label:"Referencia",render:r=>r.request_id?a`<code class="inline-block min-w-36 wrap-anywhere">${r.request_id}</code>`:"—"},{key:"open",label:"Registro",nowrap:!0,render:r=>a`<${y} variant="secondary" onClick=${()=>o(r)}>Ver<span class="sr-only"> el registro de ${Sr(r.ts)}</span><//>`}]}function hp({records:e,catalog:o,onOpen:r}){return a`<${pe}
    caption="Registros de auditoría"
    columns=${$v(o,r)}
    rows=${e}
    rowKey=${t=>t.hash}
    empty="No hay registros con esos filtros."
  />`}function te(e){let[o,r]=h(!1);return{busy:o,run:async(...n)=>{r(!0);try{return await e(...n)}catch(i){let{title:s,detail:l,requestId:p}=Se(i);H({kind:"error",title:s,detail:l,reference:p});return}finally{r(!1)}}}}var vv={"/":["Empiece por «Requiere su atención»: cada fila dice qué espera y su botón lleva a la página donde se resuelve.","«Todo en orden» junta las comprobaciones que están en cero: ahí no hay nada que hacer.","Si editó notas en el servidor con Obsidian, «Sincronizar» las confirma sin esperar el período de calma.","El estado se renueva solo cada minuto; «Actualizar» lo pide de nuevo junto con el informe de salud.","Al pie, una línea dice desde cuándo corre el servidor y con qué código; su vault y su mantenimiento están en Sistema → Servidor."],"/proyectos":["Use las pestañas para ver todos los proyectos, los que tienen entradas por verificar o los que están al día.","Abra un proyecto para ver sus módulos, sus repositorios, su base de datos, sus grafos y sus contratos.","«Nuevo proyecto» registra un sistema que todavía no está en la base, con su código y sus repositorios."],"/documentos":["Filtre por proyecto y módulo, o busque por el título del documento.","Abra un documento para leer su resumen, ver sus versiones y descargar el archivo.","«Registrar documento» sube un archivo nuevo; una versión nueva se sube desde la página del documento."],"/entradas":["Escriba en el buscador para ordenar por relevancia, o filtre por proyecto, tipo y estado; «Más filtros» tiene el módulo, la familia, la verificación, la etiqueta, la fecha y el orden.","Abra una entrada para leerla, editar sus campos o sus secciones, o proponer un cambio sensible.","«Nueva entrada» registra un fix, una funcionalidad, una decisión o un conocimiento; «Eliminadas» muestra la papelera."],"/propuestas":["Abra una propuesta para ver qué cambia en la entrada: lo que se quita y lo que se agrega.","«Aprobar» aplica el cambio sobre la versión actual de la entrada; «Rechazar» lo descarta con un comentario.","Nadie decide su propia propuesta: la revisa otra persona con rol de revisor o de administrador."],"/verificacion":["En «Conocimiento», abra cada entrada y compárela con el código, el commit o el documento; el veredicto se da en su página, con una nota de lo que comprobó.","En «Catálogo», abra la muestra de cada grupo y, si está bien, acepte el grupo entero.","En «Para revisar de nuevo», confirme que lo verificado hace 180 días sigue vigente, o devuélvalo a su autor.","Quien escribió una entrada o la editó por última vez no la verifica: puede devolverla, y la verifica otro revisor."],"/usuarios":["El lector consulta; el contribuidor registra y propone; el revisor verifica y aprueba; el administrador gestiona todo.","Abra un usuario para cambiar su rol o sus proyectos, renovar su token o revocarlo.","«Nuevo usuario» entrega un enlace para que la persona elija su contraseña; lo que se entrega se muestra una sola vez."],"/auditoria":["Arriba está la integridad del registro: si la cadena está rota, dice dónde y permite exportar el tramo afectado.","Elija el mes y filtre por fechas, usuario, operación, canal, entrada o dirección de origen; «Ver» abre un registro completo.","«Referencia» busca en todos los meses el código que muestra un aviso de error; «Exportar» baja lo filtrado en JSONL o en CSV."],"/salud":["Arriba, el resumen del informe y la fecha en que se hizo; debajo, solo las comprobaciones que encontraron algo, y al final, en «Todo en orden», las que están en cero.","Cada hallazgo trae su acción ahí mismo: corregir una nota, conservar un ID, registrar un adjunto, relacionar dos entradas que se parecen o liberar el vault.","«Revisar de nuevo» rehace el informe al momento; si no, se rehace solo cuando cambia el vault."],"/grafos":["En «Grafos», cada repositorio activo muestra su grafo de código, con la rama, el commit y los días que tiene.","«Constructor» dice si el proceso que arma los grafos está encendido, su último informe y sus trabajos.","En «Credenciales» se cargan las credenciales de GitLab; un repositorio nuevo se agrega desde su proyecto, con «Configurar paso a paso»."],"/indicadores":["Arriba, cómo está la base hoy: las colas y su espera, lo verificado, lo leído y quién tiene el kit al día.","Debajo, semana por semana: quién escribe y quién lee, los veredictos y su ritmo, y lo que reportan quienes consultan.","Filtre por proyecto o por fechas; el administrador arma desde aquí el «Informe del mes»."],"/servidor":["«Estado» dice cómo corre el servidor y permite reiniciarlo, confirmar ya las ediciones del vault («Sincronizar»), volver a leerlo («Recargar») y cambiar los secretos con que arranca.","«Configuración» cambia las claves del servidor; las que se aplican al reiniciar lo dicen al guardarlas.","«Respaldo» programa la copia diaria, la hace al momento y prueba que se pueda restaurar."]};function Fe(e){return vv[e]}var hv=[{value:"",label:"Todos"},{value:"ok",label:"Correctos"},{value:"error",label:"Con error"}],_v="Pegue la referencia como aparece en la tabla o en el aviso del error: 36 caracteres con guiones.",yv="«Desde» es posterior a «Hasta».";function yp({params:e}){let o=B("/audit/months"),r=B("/audit/verify"),t=B("/audit/operations"),[n,i]=h(""),[s,l]=h(()=>cp(e)),[p,d]=h(s),[c,m]=h(""),[f,u]=h(""),[$,g]=h(0),[b,x]=h(null),v=n||o.data?.[0]||"",_=B(v?mp(v,p,$):null),C=te(async F=>{let R=await N.download(vi(v,p,F));cr(R.blob,dt(R.disposition))}),S=te(async F=>{let R=await N.download(vi(F,ca));cr(R.blob,dt(R.disposition))}),w=F=>{let R=$i(F.request_id),j=F.desde!==""&&F.hasta!==""&&F.desde>F.hasta;if(m(R===void 0?_v:""),u(j?yv:""),R===void 0||j)return l(F),!1;let T={...F,request_id:R,entrada:F.entrada.trim().toUpperCase(),direccion:F.direccion.trim()};return l(T),d(T),g(0),x(null),!0},z=F=>{F.preventDefault(),w(s)&&_.reload()},A=o.loading?a`<${G} label="Cargando los meses" />`:null;if(o.data&&!o.data.length)A=a`<${Re} title="Todavía no hay registros de auditoría." />`;else if(o.data){let F=pt(p),R=F?void 0:fp(v),j=_.data?.meses??[],T=_.data?.total??0,k=ma(p)?Q(T,"registro","registros"):"el mes";A=a`<form class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="search" aria-label="Filtrar los registros" onSubmit=${z}>
        <${E} id="auditoria-mes" label="Mes" hint=${pt(s)?"Con referencia, entrada o fechas se busca en todos los meses.":void 0}>
          <${V}
            id="auditoria-mes"
            value=${v}
            onChange=${O=>{i(O),g(0),x(null)}}
            options=${o.data.map(O=>({value:O,label:ei(O)}))}
            disabled=${pt(s)}
          />
        <//>
        <${E} id="auditoria-desde" label="Desde">
          <${q} id="auditoria-desde" type="date" value=${s.desde} onInput=${O=>w({...s,desde:O})} />
        <//>
        <${E} id="auditoria-hasta" label="Hasta" error=${f}>
          <${q}
            id="auditoria-hasta"
            type="date"
            value=${s.hasta}
            onInput=${O=>w({...s,hasta:O})}
            invalid=${f!==""}
            describedBy=${f?"auditoria-hasta-error":void 0}
          />
        <//>
        <${E} id="auditoria-operacion" label="Operación">
          <${V}
            id="auditoria-operacion"
            value=${s.tool}
            onChange=${O=>w({...s,tool:O})}
            options=${bi(t.data?.operaciones)}
          />
        <//>
        <${E} id="auditoria-canal" label="Canal">
          <${V}
            id="auditoria-canal"
            value=${s.client}
            onChange=${O=>w({...s,client:O})}
            options=${bi(t.data?.canales)}
          />
        <//>
        <${E} id="auditoria-resultado" label="Resultado">
          <${V} id="auditoria-resultado" value=${s.result} onChange=${O=>w({...s,result:O})} options=${hv} />
        <//>
        <${E} id="auditoria-usuario" label="Usuario">
          <${q}
            id="auditoria-usuario"
            value=${s.user}
            onInput=${O=>l({...s,user:O.toLowerCase()})}
            placeholder="jperez"
            maxLength=${40}
            describedBy="auditoria-nota"
            autocomplete="off"
          />
        <//>
        <${E} id="auditoria-entrada" label="Entrada" hint="Su ID, o USR- y el usuario.">
          <${q}
            id="auditoria-entrada"
            value=${s.entrada}
            onInput=${O=>l({...s,entrada:O})}
            placeholder="FIX-MV3-20261124-ABCD"
            maxLength=${80}
            describedBy="auditoria-entrada-hint auditoria-nota"
            autocomplete="off"
          />
        <//>
        <${E} id="auditoria-direccion" label="Dirección de origen">
          <${q}
            id="auditoria-direccion"
            value=${s.direccion}
            onInput=${O=>l({...s,direccion:O})}
            placeholder="10.0.0.25"
            maxLength=${45}
            describedBy="auditoria-nota"
            autocomplete="off"
          />
        <//>
        <${E} id="auditoria-referencia" label="Referencia" hint="Se busca en todos los meses." error=${c} wide>
          <${q}
            id="auditoria-referencia"
            value=${s.request_id}
            onInput=${O=>l({...s,request_id:O})}
            maxLength=${120}
            invalid=${c!==""}
            describedBy=${c?"auditoria-referencia-hint auditoria-referencia-error":"auditoria-referencia-hint"}
            autocomplete="off"
          />
        <//>
        <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${y} type="submit">Filtrar<//>
          <${y} variant="secondary" disabled=${!ma(p)&&!ma(s)} onClick=${()=>w(ca)}>Quitar los filtros<//>
        </div>
      </form>
      <p id="auditoria-nota" class="text-suave text-nota group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
        El usuario, la entrada, la dirección y la referencia se buscan por su valor exacto, como aparecen en el registro. La dirección se guarda en cada pedido
        desde el panel, la API y el MCP; los registros anteriores la tienen solo en los ingresos y los tokens rechazados.
        ${R?` Este mes va del ${Y(R.from)} al ${Y(R.to)}, hora local: la auditoría cuenta los meses en UTC.`:""}
        ${F&&j.length?` Se encontraron registros en ${j.map(ei).join(", ")}.`:""}
      </p>
      ${_.error?a`<${P} ...${_.error} onRetry=${_.reload} />`:null}
      ${_.data&&T>0?a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
              <${y} variant="secondary" busy=${C.busy} onClick=${()=>C.run("jsonl")}>Exportar ${k} (JSONL)<//>
              <${y} variant="secondary" busy=${C.busy} onClick=${()=>C.run("csv")}>Exportar ${k} (CSV)<//>
            </div>`:null}
      ${b?a`<${bp} record=${b} catalog=${t.data??void 0} onClose=${()=>x(null)} />`:null}
      ${_.data?a`<${hp} records=${_.data.registros} catalog=${t.data??void 0} onOpen=${x} />
              ${T>50?a`<${po} offset=${$} limit=${50} total=${T} busy=${_.loading} onChange=${g} />`:null}`:_.loading?a`<${G} label="Cargando los registros" />`:null}`}return a`<${X}
    help=${Fe("/auditoria")} title="Auditoría">
    <${pp}
      result=${r.data}
      error=${r.error}
      checking=${r.loading}
      onVerify=${r.reload}
      onExportBroken=${S.run}
      exporting=${S.busy}
    />
    <section class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="auditoria-registros">
      <${D} level=${2} id="auditoria-registros">Registros<//>
      ${o.error?a`<${P} ...${o.error} onRetry=${o.reload} />`:null}
      ${t.error?a`<${P} ...${t.error} onRetry=${t.reload} />`:null}
      ${A}
    </section>
  <//>`}var xp=["[--orden:0]","[--orden:1]","[--orden:2]","[--orden:3]","[--orden:4]","[--orden:5]","[--orden:6]","[--orden:7]","[--orden:8]","[--orden:9]","[--orden:10]","[--orden:11]","[--orden:12]","[--orden:13]","[--orden:14]","[--orden:15]"],xv=["h-[0%]","h-[1%]","h-[2%]","h-[3%]","h-[4%]","h-[5%]","h-[6%]","h-[7%]","h-[8%]","h-[9%]","h-[10%]","h-[11%]","h-[12%]","h-[13%]","h-[14%]","h-[15%]","h-[16%]","h-[17%]","h-[18%]","h-[19%]","h-[20%]","h-[21%]","h-[22%]","h-[23%]","h-[24%]","h-[25%]","h-[26%]","h-[27%]","h-[28%]","h-[29%]","h-[30%]","h-[31%]","h-[32%]","h-[33%]","h-[34%]","h-[35%]","h-[36%]","h-[37%]","h-[38%]","h-[39%]","h-[40%]","h-[41%]","h-[42%]","h-[43%]","h-[44%]","h-[45%]","h-[46%]","h-[47%]","h-[48%]","h-[49%]","h-[50%]","h-[51%]","h-[52%]","h-[53%]","h-[54%]","h-[55%]","h-[56%]","h-[57%]","h-[58%]","h-[59%]","h-[60%]","h-[61%]","h-[62%]","h-[63%]","h-[64%]","h-[65%]","h-[66%]","h-[67%]","h-[68%]","h-[69%]","h-[70%]","h-[71%]","h-[72%]","h-[73%]","h-[74%]","h-[75%]","h-[76%]","h-[77%]","h-[78%]","h-[79%]","h-[80%]","h-[81%]","h-[82%]","h-[83%]","h-[84%]","h-[85%]","h-[86%]","h-[87%]","h-[88%]","h-[89%]","h-[90%]","h-[91%]","h-[92%]","h-[93%]","h-[94%]","h-[95%]","h-[96%]","h-[97%]","h-[98%]","h-[99%]","h-[100%]"];function fa(e){return xp[Math.min(Math.max(0,e),xp.length-1)]??"[--orden:0]"}function wp(e){return xv[Math.min(Math.max(0,Math.round(e)),100)]??"h-[0%]"}function ga({label:e,series:o,rows:r}){let t=Math.max(1,...r.flatMap(i=>i.values)),n=r.map(i=>`${i.label}, ${i.values.map((s,l)=>`${s} ${o[l]?.name.toLowerCase()}`).join(" y ")}`).join("; ");return a`<div class="grid items-end gap-2 h-36 pt-4 [grid-auto-columns:minmax(0,_1fr)] [grid-auto-flow:column]" role="img" aria-label=${`${e}: ${n}`}>
      ${r.map((i,s)=>a`<div key=${i.key} class=${`grid gap-1.5 h-full text-center [grid-template-rows:1fr_auto] ${fa(s)}`}>
          <div class="flex items-end justify-center gap-1 border-b border-linea">
            ${i.values.map((l,p)=>a`<span key=${p} class=${`relative w-full max-w-4.5 [border-top-left-radius:var(--radius-xs)] [border-top-right-radius:var(--radius-xs)] [transform-origin:bottom] animate-[crece_0.6s_calc(var(--orden)_*_45ms)_var(--ease-suave)_both] [&_b]:absolute [&_b]:[inset-inline:0px] [&_b]:-top-4 [&_b]:font-semibold [&_b]:text-[0.6875rem] [&_b]:text-suave ${wp(Math.max(3,l/t*100))} ${o[p]?.color??"bg-tenue"}`}><b>${l}</b></span>`)}
          </div>
          <span class="text-[0.6875rem] text-tenue">${i.label}</span>
        </div>`)}
    </div>
    <p class="flex flex-wrap gap-4 text-nota text-suave [&_span]:inline-flex [&_span]:items-center [&_span]:gap-1.5 [&_i]:w-2.5 [&_i]:h-2.5 [&_i]:rounded-full">${o.map(i=>a`<span key=${i.name}><i class=${i.color}></i>${i.name}</span>`)}</p>`}function ba({part:e,total:o,label:r,detail:t,color:n="var(--accion)",size:i=96}){let s=o?Math.round(e/o*100):0;return a`<div class="flex items-center gap-3.5 [&_p]:mt-0.5 [&_p]:text-nota [&_svg]:shrink-0">
    <svg width=${i} height=${i} viewBox="0 0 100 100" role="img" aria-label=${`${r}: ${s} %`}>
      <circle cx="50" cy="50" r="41" fill="none" stroke="var(--accion-tenue)" stroke-width="8" />
      <circle class="animate-[dibuja_1s_0.1s_var(--ease-suave)_both]" cx="50" cy="50" r="41" fill="none" stroke=${n} stroke-width="8" stroke-linecap="round" pathLength="100" stroke-dasharray=${`${s} 100`} transform="rotate(-90 50 50)" />
      <text x="50" y="57.5" text-anchor="middle" font-size="21" font-weight="500" fill="var(--tinta)">${s}%</text>
    </svg>
    <div><b>${r}</b>${t?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${t}</p>`:null}</div>
  </div>`}function kp({report:e,toServer:o}){let r=jl(e.codigo);return a`<p class="text-nota text-suave">
    Servidor en marcha desde el ${Y(e.iniciado)}${r==="—"?"":`, con ${r}`}.
    ${o?a`<${W} to="/servidor">Ver el servidor<//>`:null}
  </p>`}var wv=14,kv=864e5,Ev={activo:{tone:"ok",label:"Activo"},"por-vencer":{tone:"warn",label:"Vence pronto"},vencido:{tone:"danger",label:"Vencido"},revocado:{tone:"neutral",label:"Revocado"}};function Sv(e,o){if(!e.active)return"revocado";let r=Date.parse(e.expires)-o;return r<=0?"vencido":r<=wv*kv?"por-vencer":"activo"}function Yo({user:e,now:o=Date.now()}){let{tone:r,label:t}=Ev[Sv(e,o)];return a`<${J} tone=${r} dot>${t}<//>`}function Ep({tokens:e}){return a`<ul class="grid gap-1 p-0 list-none">
    ${e.map(o=>a`<li key=${o.user}>
        <${W} to=${`/usuarios/${o.user}`}>${o.user}<//> · ${o.name} · vence el ${Y(o.expires)} <${Yo} user=${{active:!0,expires:o.expires}} />
      </li>`)}
  </ul>`}function Sp({files:e}){return a`<ul class="grid gap-1 p-0 list-none">
    ${e.map(o=>a`<li key=${o}><code class="wrap-anywhere">${o}</code></li>`)}
  </ul>`}function Cv(e){let o=`${e.count} `;return e.text.startsWith(o)?{count:String(e.count),rest:e.text.slice(o.length)}:{rest:e.text}}var Cp={vault:["salud","salud"],conocimiento:["verificacion","verificacion"],revision:["reloj","verificacion"],catalogo:["caja","proyectos"],propuestas:["propuestas","propuestas"],fuera_de_rama:["grafos","grafos"],sin_evidencia:["ojo","salud"],sin_verificar:["reloj","verificacion"],estancados:["reloj","documentos"],documentos:["documentos","documentos"],parecidas:["gemelas","entradas"],tokens:["llave","usuarios"],archivos:["servidor","servidor"],kit:["usuarios","usuarios"],grafos:["grafos","grafos"]};function Tv(e){let{count:o,rest:r}=Cv(e);return o?a`<span class="flex-none text-destacado font-bold tabular-nums text-end [min-width:2ch] group-[:first-child]/attention-task:text-grande">${o}</span> <span>${r}</span>`:r}function Tp({tasks:e,tokens:o,files:r,syncing:t,onSync:n}){return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="inicio-atencion">
    <${D} level=${2} id="inicio-atencion">Requiere su atención<//>
    ${e.length?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${Q(e.length,"tarea espera","tareas esperan")}: empiece por la de arriba.</p>
            <ol class="grid p-0 list-none">
              ${e.map((i,s)=>a`<li key=${i.key} class=${`group/attention-task py-1.5 border-t border-linea animate-[llega_0.35s_calc(var(--orden,_0)_*_40ms)_var(--ease-suave)_both] first:mb-1 first:px-3 first:py-3 [&:not(:first-child)]:px-3 first:border-0 first:rounded-lg [&:nth-child(2)]:border-0 first:[background:linear-gradient(100deg,_var(--accion-tenue),_var(--superficie)_60%,_var(--compa))] ${fa(s)}`} data-seccion=${Cp[i.key]?.[1]??"salud"}>
                  <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                    <span class="grid place-items-center self-start w-9 h-9 rounded-lg bg-accion-tenue text-accion shrink-0 group-[:first-child]/attention-task:bg-s1 group-[:first-child]/attention-task:text-marfil group-[&]/tiles-vivas:[grid-row:span_3_/_span_3]" aria-hidden="true"><${we} name=${Cp[i.key]?.[0]??"salud"} size=${17} /></span>
                    <span class="flex [flex:1_1_14rem] items-baseline gap-3 min-w-0 group-[:first-child]/attention-task:font-semibold">${Tv(i)}</span>
                    ${i.to?a`<${W} to=${i.to} variant=${s?"secondary":"primary"}>${i.action}<//>`:n?a`<${y} variant="secondary" busy=${t} onClick=${n}>${i.action}<//>`:null}
                  </div>
                  ${i.key==="tokens"&&o.length?a`<details class="mt-1.5 text-nota [&>summary]:w-fit [&>summary]:text-accion"><summary>Ver cuáles</summary><${Ep} tokens=${o} /></details>`:null}
                  ${i.key==="archivos"&&r.length?a`<details class="mt-1.5 text-nota [&>summary]:w-fit [&>summary]:text-accion"><summary>Ver cuáles</summary><${Sp} files=${r} /></details>`:null}
                </li>`)}
            </ol>`:a`<p class="px-3 py-2 rounded-lg bg-ok-tenue font-medium text-ok">Nada espera a una persona.</p>`}
  </section>`}function $a({checks:e,id:o="inicio-en-orden",lead:r="Estas comprobaciones no necesitan nada."}){return e.length?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby=${o}>
    <${D} level=${2} id=${o}>Todo en orden<//>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${r}</p>
    <ul class="grid gap-1 p-0 list-none [grid-template-columns:repeat(auto-fill,_minmax(min(14rem,_100%),_1fr))] group-[&]/dashboard-side:grid-cols-1 group-[&]/dashboard-side:text-nota">
      ${e.map(t=>a`<li key=${t.key} class="relative pl-5 text-suave [&::before]:absolute [&::before]:left-0.5 [&::before]:[content:var(--texto-visto)] [&::before]:font-bold [&::before]:text-ok">${t.text}</li>`)}
    </ul>
  </section>`:null}var Rp={fallido:{label:"Falló",tone:"danger"},sin_enviar:{label:"Sin enviar",tone:"warn"},construyendo:{label:"Construyendo",tone:"info"},en_cola:{label:"En cola",tone:"info"},construido:{label:"Al día",tone:"ok"}};function qp(e){return Object.hasOwn(Rp,e)?Rp[e]:{label:e,tone:"neutral"}}function Lr(e,o){let r=e?.grafos.some(n=>n.estado==="en_cola"||n.estado==="construyendo")??!1,t=o?.en_curso?.some(n=>n.fase==="construir")??!1;return r||t||(o?.cola.length??0)>0}var Ap={encendido:{label:"Encendido",tone:"ok"},reiniciando:{label:"Reiniciándose",tone:"warn"},fallo:{label:"No arrancó",tone:"danger"},detenido:{label:"Detenido",tone:"neutral"}};function Mp(e){return Object.hasOwn(Ap,e)?Ap[e]:{label:e,tone:"neutral"}}function Np(e){return e?.estado==="encendido"||e?.estado==="reiniciando"}var Rv=6e4;function xo(e,o=Date.now()){if(!e)return"nunca";let r=Math.floor((o-Date.parse(e))/Rv);if(r<1)return"hace un momento";if(r<60)return`hace ${r} min`;let t=Math.floor(r/60);if(t<24)return`hace ${t} h`;let n=Math.floor(t/24);return`hace ${n} ${n===1?"día":"días"}`}function _a(e){let o=Math.round(e/1e3);if(o<60)return`${o} s`;let r=Math.round(o/60);if(r<60)return`${r} min`;let t=Math.floor(r/60),n=r%60;return n?`${t} h ${n} min`:`${t} h`}function xa(e,o=Date.now(),r){if(e.fase==="revisar")return"revisando GitLab";let t=Math.max(0,o-Date.parse(e.desde)),n=e.estimado_ms??r,i=[];return n!==void 0&&i.push(`la última vez tardó ${_a(n)}`),e.carril==="pesado"&&i.push("pesado"),`construyendo${e.de_cero?" de cero":""} desde hace ${_a(t)}${i.length?` (${i.join(", ")})`:""}`}var Lp={pedido:"pedido del panel",cambio:"cambió en GitLab",revision:"le toca revisar",programada:"reconstrucción de cero programada"};function jp(e){return Object.hasOwn(Lp,e)?Lp[e]:e}function Fp(e){let o=Math.min(e.pesados??e.paralelo,e.paralelo),r=e.ventana&&e.ventana.desde!==e.ventana.hasta?`, las pesadas solo de ${e.ventana.desde} a ${e.ventana.hasta}`:"";return`revisa cada repositorio cada ${e.intervaloMinutos} min; ${e.paralelo} a la vez, ${o} ${o===1?"pesado":"pesados"} (más de ${e.umbralPesadoMinutos??10} min); de cero cada ${e.reconstruirCadaDias} días desde las ${e.horaReconstruccion} h${r}`}function _i(e){if(e===void 0)return"—";let o=["B","KB","MB","GB","TB"],r=e,t=0;for(;r>=1024&&t<o.length-1;)r/=1024,t+=1;return`${new Intl.NumberFormat("es",{maximumFractionDigits:t?1:0}).format(r)} ${o[t]}`}function zp(e,o=Date.now()){return e?e.estado==="ok"?{label:"Funciona",tone:"ok",detail:`GitLab respondió ${xo(e.en,o)}.`}:{label:"Falla",tone:"danger",detail:`Ningún repositorio respondió ${xo(e.en,o)}: revise la credencial o la red.`}:{label:"Sin datos",tone:"neutral",detail:"El constructor todavía no preguntó a GitLab."}}function Up(e,o){return new Set(e.filter(r=>r.proyecto===o&&r.repo!=="_contratos"&&r.grafo).map(r=>r.repo)).size>=2}function Vp(e,o,r=Date.now()){let{resumen:t}=e,n=[{key:"grafos",label:"Grafos de código",value:String(t.grafos),detail:t.mas_viejo?`el más viejo, enviado ${xo(t.mas_viejo.enviado_en,r)}`:"ninguno todavía",to:"/grafos",tone:"neutral"}];return t.sin_enviar&&n.push({key:"sin_enviar",label:"Grafos sin enviar",value:String(t.sin_enviar),detail:"su constructor no los envía",to:"/salud",tone:"warn"}),t.fallidos&&n.push({key:"fallidos",label:"Construcciones fallidas",value:String(t.fallidos),detail:"vea el error de cada una",to:"/grafos",tone:"danger"}),o?.sin_latido&&n.push({key:"sin_latido",label:"Constructor sin latido",value:o.latido?xo(o.latido,r):"nunca",detail:`sin informes en más de ${o.minutos_sin_latido} min`,to:"/grafos?pestana=constructor",tone:"danger"}),o?.credenciales?.rechazadas&&n.push({key:"credenciales_rechazadas",label:"Credenciales de GitLab rechazadas",value:String(o.credenciales.rechazadas),detail:"reemplace su token en Grafos",to:"/grafos?pestana=credenciales",tone:"danger"}),o?.credenciales?.por_vencer&&n.push({key:"credenciales_por_vencer",label:"Credenciales de GitLab por vencer",value:String(o.credenciales.por_vencer),detail:"vencen en 14 días o menos",to:"/grafos?pestana=credenciales",tone:"warn"}),n}function Hp(e,o=""){let r=[{key:"grafos",label:"Grafos"},{key:"constructor",label:"Constructor"},...e?[{key:"credenciales",label:"Credenciales"}]:[]];return{tabs:r,opening:r.some(t=>t.key===o)?o:"grafos"}}var Pp={rechazada:{label:"Rechazada",tone:"danger"},sin_respuesta:{label:"Sin respuesta",tone:"warn"},aceptada:{label:"Aceptada",tone:"ok"}};function Gp(e){return e===void 0?{label:"Sin usar todavía",tone:"neutral"}:Object.hasOwn(Pp,e)?Pp[e]:{label:e,tone:"neutral"}}var wa={alcance:"",usuario:"oauth2",token:"",nota:"",vence_en:""},Av=/^https:\/\/[^\s/?#@]+\/(?:[^\s/?#]+\/?)*$/i;function Kp(e,{replacing:o=!1}={}){let r={};return!o&&!Av.test(e.alcance.trim())&&(r.alcance="La dirección de un grupo de GitLab, como https://gitlab.viamatica.com/murano1/muranov3-ia/"),/^[^\s]{1,500}$/.test(e.token.trim())||(r.token="Pegue el token, sin espacios (hasta 500 caracteres)."),e.usuario.trim()&&!/^[^\s:]{1,100}$/.test(e.usuario.trim())&&(r.usuario="Sin espacios ni dos puntos; con un token de acceso sirve oauth2."),e.vence_en&&!/^\d{4}-\d{2}-\d{2}$/.test(e.vence_en)&&(r.vence_en="Una fecha (AAAA-MM-DD)."),e.nota.trim().length>200&&(r.nota="Hasta 200 caracteres."),r}function Qp(e){return{alcance:e.alcance.trim(),token:e.token.trim(),...e.usuario.trim()?{usuario:e.usuario.trim()}:{},...e.nota.trim()?{nota:e.nota.trim()}:{},...e.vence_en?{vence_en:e.vence_en}:{}}}function Wp(e){return{token:e.token.trim(),usuario:e.usuario.trim()||"oauth2",nota:e.nota.trim()||null,vence_en:e.vence_en||null}}var ct={"node-ts":"Node y TypeScript","node-ts-vendor":"Node y TypeScript, con vendor propio",angular:"Angular",gateway:"Gateway",php:"PHP con Zend Framework 1 (Murano V2 y V1)",personalizado:"Personalizado: solo las exclusiones extra"},Lv=/^(?!\/)(?!.*(?:\.\.|\/\/|@\{))(?!.*[/.]$)[^\s~^:?*[\\\p{Cc}]{1,250}$/u,Dp=200;function yi(e){return e.split(`
`).map(o=>o.trim()).filter(Boolean)}function Yp(e){return e.map(o=>({repositorio:o.repositorio,configurado:o.configurado,activo:o.activo,rama:o.rama??"",rama_efectiva:o.rama_efectiva,perfil:o.perfil??o.perfil_sugerido??"node-ts",excluir:(o.excluir??[]).join(`
`)}))}function Xp(e){let o={};return e.forEach((r,t)=>{let n={},i=r.rama.trim();i&&!Lv.test(i)&&(n.rama="Escriba una rama válida para git, sin espacios ni «..», como development.");let s=yi(r.excluir);(s.length>Dp||s.some(l=>l.length>300))&&(n.excluir=`Hasta ${Dp} líneas de hasta 300 caracteres.`),Object.keys(n).length&&(o[t]=n)}),o}function Pv(e){let o=e.rama.trim(),r=yi(e.excluir);return{activo:e.activo,...o?{rama:o}:{},perfil:e.perfil,...r.length?{excluir:r}:{}}}function Jp(e,o,r){let t={};for(let n of e)(n.configurado||n.activo)&&(t[n.repositorio]=Pv(n));return{repos:t,...o?{contratos:o}:{},...r?{revision:r}:{}}}var ka={periodica:"Cada cierto tiempo",a_pedido:"Solo cuando se pide desde el panel"};function Ea(e){return{modo:e?.modo??"periodica",minutos:e?.minutos!==void 0?String(e.minutos):""}}function Sa(e){let o=e.minutos.trim();if(e.modo==="periodica"&&o&&!/^\d{1,4}$/.test(o))return"Un número de minutos, de 1 a 1440, o vacío para el del constructor.";if(e.modo==="periodica"&&o&&(Number(o)<1||Number(o)>1440))return"De 1 a 1440 minutos."}function Ca(e){let o=e.minutos.trim();return e.modo==="periodica"&&o?{modo:"periodica",minutos:Number(o)}:{modo:e.modo}}function Zp(e){return{intervaloMinutos:String(e.intervaloMinutos),paralelo:String(e.paralelo),pesados:String(e.pesados??1),umbralPesadoMinutos:String(e.umbralPesadoMinutos??10),ventana_desde:e.ventana?.desde??"20:00",ventana_hasta:e.ventana?.hasta??"06:00",reconstruirCadaDias:String(e.reconstruirCadaDias),horaReconstruccion:String(e.horaReconstruccion)}}var Dv={intervaloMinutos:[1,1440,"Cada cuántos minutos, de 1 a 1440."],paralelo:[1,16,"Cuántos a la vez, de 1 a 16."],pesados:[1,16,"Cuántos pesados a la vez, de 1 a 16."],umbralPesadoMinutos:[1,600,"Minutos, de 1 a 600."],reconstruirCadaDias:[1,365,"Días, de 1 a 365."],horaReconstruccion:[0,23,"Una hora, de 0 a 23."]},Ip=/^(?:[01]\d|2[0-3]):[0-5]\d$/;function ec(e){let o={};for(let[r,[t,n,i]]of Object.entries(Dv)){let s=e[r].trim();(!/^\d{1,4}$/.test(s)||Number(s)<t||Number(s)>n)&&(o[r]=i)}return!o.pesados&&!o.paralelo&&Number(e.pesados)>Number(e.paralelo)&&(o.pesados="No más que los que trabajan a la vez."),Ip.test(e.ventana_desde)||(o.ventana_desde="Una hora HH:MM, como 20:00."),Ip.test(e.ventana_hasta)||(o.ventana_hasta="Una hora HH:MM, como 06:00."),o}function oc(e){return{intervaloMinutos:Number(e.intervaloMinutos),paralelo:Number(e.paralelo),pesados:Number(e.pesados),umbralPesadoMinutos:Number(e.umbralPesadoMinutos),ventana:{desde:e.ventana_desde,hasta:e.ventana_hasta},reconstruirCadaDias:Number(e.reconstruirCadaDias),horaReconstruccion:Number(e.horaReconstruccion)}}function rc(e,o){let r={};for(let t of e)!t.configurado||!t.perfil||(r[t.repositorio]={activo:t.activo,...t.rama?{rama:t.rama}:{},perfil:t.perfil,...t.excluir?.length?{excluir:t.excluir}:{}});return{repos:r,contratos:o}}function hi(e){return Object.entries(e??{}).map(([o,r])=>`${o} = ${r}`).join(`
`)}var Bp=e=>(e??[]).join(", ");function tc(e){return{servicios:hi(e.servicios),anclas:hi(e.anclas),variables_repo:e.variables?.repo??"",variables_archivo:e.variables?.archivo??"",variables_patron:e.variables?.patron??"",consumidores_carpeta:e.consumidores?.carpeta??"",consumidores_extensiones:Bp(e.consumidores?.extensiones),consumidores_excluir:Bp(e.consumidores?.excluir),gateway_repo:e.gateway?.repo??"",gateway_archivo:e.gateway?.archivo??"",gateway_ruta:e.gateway?.ruta??"",gateway_entrada:e.gateway?.entrada??"",proxy_repo:e.proxy?.repo??"",proxy_archivo:e.proxy?.archivo??"",proxy_claves:hi(e.proxy?.claves)}}var va=/^[a-z0-9][a-z0-9._-]{0,99}$/,Iv=/^[a-z0-9][a-z0-9-]{0,99}$/,Bv=/^\/[A-Za-z0-9._~/-]{0,99}$/,Ov=/^\.[a-z0-9]{1,10}$/;function Op(e){return e.length<=300&&!e.startsWith("/")&&!/[\\:\p{Cc}]/u.test(e)&&e.split("/").every(o=>o!==""&&o!=="."&&o!=="..")}function ha(e,o,r){let t={};for(let n of yi(e)){let i=n.indexOf("="),s=n.slice(0,i).trim(),l=n.slice(i+1).trim();if(i<1||!o(s)||!r(l))return{problem:n};t[s]=l}return{map:t}}function ya(e){return e.split(",").map(o=>o.trim()).filter(Boolean)}function ac(e){let o={},r=ha(e.servicios,d=>Iv.test(d),d=>va.test(d));"problem"in r&&(o.servicios=`«${r.problem}»: escriba servicio = repositorio, en minúsculas.`);let t=ha(e.anclas,d=>va.test(d),Op);"problem"in t&&(o.anclas=`«${t.problem}»: escriba repositorio = ruta/del/archivo.ts, dentro del repositorio.`);let n=ha(e.proxy_claves,d=>Bv.test(d),d=>va.test(d));"problem"in n&&(o.proxy_claves=`«${n.problem}»: escriba /ruta = repositorio.`);for(let d of["variables_repo","gateway_repo","proxy_repo"])e[d].trim()&&!va.test(e[d].trim())&&(o[d]="El nombre del repositorio, en minúsculas.");for(let d of["variables_archivo","consumidores_carpeta","gateway_archivo","gateway_entrada","proxy_archivo"])e[d].trim()&&!Op(e[d].trim())&&(o[d]="Una ruta relativa dentro del repositorio, con «/», sin «..».");e.variables_archivo.trim()&&!e.variables_archivo.includes("<repo>")&&(o.variables_archivo="Debe incluir <repo>, como ms-<repo>.env.");let i=e.variables_patron.trim();if(i)try{"servicio"in(new RegExp(`${i}|`).exec("")?.groups??{})||(o.variables_patron="Debe tener el grupo (?<servicio>…).")}catch{o.variables_patron="Una expresión regular válida, con el grupo (?<servicio>…)."}let s=e.gateway_ruta.trim();s&&s.split("<servicio>").length!==2&&(o.gateway_ruta="Debe incluir <servicio> una vez, como /api/<servicio>/*.");let l=ya(e.consumidores_extensiones);e.consumidores_extensiones.trim()&&(l.length>10||!l.every(d=>Ov.test(d)))&&(o.consumidores_extensiones="Hasta 10 extensiones separadas por comas, como .ts, .js.");let p=ya(e.consumidores_excluir);return(p.length>20||p.some(d=>d.length>60))&&(o.consumidores_excluir="Hasta 20 patrones separados por comas."),o}function nc(e){let o=i=>{let s=ha(i,()=>!0,()=>!0);return"map"in s&&Object.keys(s.map).length?s.map:void 0},r=i=>{let s=Object.fromEntries(Object.entries(i).filter(([,l])=>Array.isArray(l)?l.length:l));return Object.keys(s).length?s:void 0},t=i=>i.trim()||void 0,n={servicios:o(e.servicios),variables:r({repo:t(e.variables_repo),archivo:t(e.variables_archivo),patron:t(e.variables_patron)}),consumidores:r({carpeta:t(e.consumidores_carpeta),extensiones:ya(e.consumidores_extensiones),excluir:ya(e.consumidores_excluir)}),anclas:o(e.anclas),gateway:r({repo:t(e.gateway_repo),archivo:t(e.gateway_archivo),ruta:t(e.gateway_ruta),entrada:t(e.gateway_entrada)}),proxy:r({repo:t(e.proxy_repo),archivo:t(e.proxy_archivo),claves:o(e.proxy_claves)})};return Object.fromEntries(Object.entries(n).filter(([,i])=>i!==void 0))}var qv={variables:"los archivos de variables",consumidores:"el código que usa las variables",gateway:"las rutas del gateway",proxy:"el proxy del front"},Mv="/graphs/contracts/preview";function ic(e,o){let r={preview:void 0,failure:null,asking:!1},t,n,i=0,s=d=>{r={...r,...d},o(r)},l=d=>{let c=++i;s({asking:!0}),e(Mv,d).then(m=>{c===i&&s({preview:m,failure:null,asking:!1})},m=>{c===i&&s({failure:m,asking:!1})})},p=()=>{clearTimeout(t),i++};return{ask(d,c){p(),n=d,t=setTimeout(()=>l(d),c)},retry(){n&&(p(),l(n))},stop(){p(),r.asking&&s({asking:!1})}}}function sc(e){return e.length?`Cambió de dónde se leen ${e.map(r=>qv[r]??r).join(", ")}: la vista previa usa lo que el constructor leyó antes, y el resultado nuevo llega con su próximo ciclo después de guardar.`:void 0}function lc({overview:e,builder:o,now:r}){return a`<div class="group/tiles-vivas grid gap-2.5 overflow-visible border-linea border-0 rounded-none bg-transparent shadow-none">
    ${Vp(e,o,r).map(t=>a`<${Ae} icon=${t.key==="grafos"?"grafos":"alerta"} section=${t.key==="grafos"?"grafos":"salud"} key=${t.key} label=${t.label} value=${t.value} hint=${t.detail} tone=${t.tone} to=${t.to} />`)}
  </div>`}function dc({graphs:e,builder:o,now:r}){let t=e.error??o.error,n=e.error?"No se pudieron leer los grafos de código.":"No se pudo leer el estado del constructor de grafos.",i=()=>{e.error&&e.reload(),o.error&&o.reload()};return a`${t?a`<${P} ...${t} detail=${[n,t.detail].filter(Boolean).join(" ")} onRetry=${i} />`:null}
    ${e.data?a`<${lc} overview=${e.data} builder=${o.data} now=${r} />`:null}`}function pc(e){let o=new URLSearchParams;e.desde&&o.set("desde",e.desde),e.hasta&&o.set("hasta",e.hasta),e.proyecto&&o.set("project",e.proyecto.trim().toUpperCase());let r=o.toString();return r?`/indicators?${r}`:"/indicators"}function Ta(e){let o=new Date(e.getFullYear(),e.getMonth()-1,1);return`${o.getFullYear()}-${String(o.getMonth()+1).padStart(2,"0")}`}function mr(e,o=""){if(e==null)return"—";if(typeof e=="object")return`Sin dato (llega con ${e.spec})`;let r=Number.isInteger(e)?e:Math.round(e*10)/10;return o?`${r} ${o}`:String(r)}function cc(e){return"sin_dato"in e?mr(e):jo(e.comprobados,e.resueltos)}function jo(e,o){return o?`${e} de ${o} (${Math.round(e/o*100)} %)`:`${e} de ${o}`}function uc(e){let o=e.util??0,r=e.incorrecta??0,t=e.desactualizada??0;return`${o} ${o===1?"útil":"útiles"}, ${r} ${r===1?"incorrecta":"incorrectas"}, ${t} ${t===1?"desactualizada":"desactualizadas"}`}function Nv(e){let o=e.curacion.segundos_entre_veredictos,r=mr(o,"s");return e.curacion.apurado?a`<${J} tone="danger" dot=${!0}>${r}: apurado<//>`:r}var jv=[{key:"semana",label:"Semana",nowrap:!0,render:e=>`Desde el ${qe(e.semana)}`},{key:"escribieron",label:"Escribieron",render:e=>String(e.adopcion.escribieron)},{key:"leyeron",label:"Leyeron",render:e=>String(e.adopcion.leyeron)},{key:"conocimiento",label:"Conocimiento nuevo",render:e=>String(e.adopcion.entradas_conocimiento)},{key:"veredictos",label:"Veredictos",render:e=>`${e.curacion.veredictos} (${e.curacion.devueltas} devueltas)`},{key:"ritmo",label:"Entre veredictos",nowrap:!0,render:Nv},{key:"uso",label:"Búsquedas, lecturas y grafos",render:e=>`${e.uso.busquedas} · ${e.uso.lecturas} · ${e.uso.consultas_grafos}`},{key:"reportes",label:"Reportes",render:e=>uc(e.uso.reportes)}],Ra=[{name:"Entradas nuevas",color:"bg-brillo"},{name:"Veredictos",color:"bg-marca"}],Fv=new Intl.DateTimeFormat("es",{day:"numeric",month:"short"});function Aa(e){return{key:e.semana,label:Fv.format(new Date(`${e.semana}T12:00:00`)),values:[e.adopcion.entradas_conocimiento,e.curacion.veredictos]}}function La({weeks:e}){let o=e.flatMap(r=>Object.entries(r.curacion.por_revisor??{}).map(([t,n])=>({week:r.semana,reviewer:t,...n})));return a`<${pe}
      caption="Por semana"
      columns=${jv}
      rows=${e}
      rowKey=${r=>r.semana}
      empty="No hay semanas en ese rango."
    />
    ${o.length?a`<${pe}
            caption="Veredictos por revisor"
            columns=${[{key:"semana",label:"Semana",nowrap:!0,render:r=>qe(r.week)},{key:"revisor",label:"Revisor",render:r=>r.reviewer},{key:"veredictos",label:"Veredictos",render:r=>String(r.veredictos)},{key:"ritmo",label:"Entre veredictos (mediana)",render:r=>mr(r.segundos_entre_veredictos,"s")}]}
            rows=${o}
            rowKey=${r=>`${r.week}:${r.reviewer}`}
            empty=""
          />`:null}`}function mc({sessions:e}){return e.length?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="inicio-sesiones">
    <${D} level=${2} id="inicio-sesiones">Sesiones de las últimas 24 horas<//>
    <ul class="grid gap-2.5 p-0 list-none [&_li]:flex [&_li]:items-center [&_li]:gap-2.5">
      ${e.map(o=>a`<li key=${`${o.desde}-${o.usuario}-${o.direccion}`}>
          <${Qo} name=${o.usuario} size="sm" /><span><${W} to=${`/usuarios/${o.usuario}`}>${o.usuario}<//> (${bo(o.rol)}) <span class="block text-nota text-tenue">${Y(o.desde)}, desde <code class="wrap-anywhere">${o.direccion||"dirección desconocida"}</code></span></span>
        </li>`)}
    </ul>
  </section>`:null}function fc({notices:e,missing:o=[]}){return!e.length&&!o.length?null:a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status">
    ${e.length?a`<p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Avisos de seguridad de la última semana</p>
            <ul class="mt-0.5 text-nota">
              ${e.map(r=>a`<li key=${`${r.en}-${r.texto}`}>${r.texto}, ${Y(r.en)}</li>`)}
            </ul>`:null}
    ${o.length?a`<p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Sin segundo factor, con el panel en la red</p>
            <p class="mt-0.5 text-nota">
              ${o.map(({usuario:r,rol:t})=>`${r} (${bo(t)})`).join(", ")}: no entran al panel desde su PC hasta
              activarlo desde el propio servidor.
            </p>`:null}
  </div>`}function gc({problems:e,warnings:o}){return a`${e.length?a`<div class="group/banner-error px-3.5 py-2.5 rounded-lg bg-error-tenue" role="alert">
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
        </div>`:null}`}function Pr(e,o){return e?o:"ok"}function bc({report:e}){let o=e.problemas_de_carga.length;return a`<div class="group/tiles-vivas grid grid-cols-2 gap-2.5 overflow-visible border-linea border-0 rounded-none bg-transparent [grid-template-columns:repeat(auto-fill,_minmax(max(10rem,_25%),_1fr))] shadow-none @min-[40rem]:grid-cols-4 [&:has(>_:only-child)]:w-fit [&:has(>_:only-child)]:[grid-template-columns:minmax(12rem,_max-content)]">
    <${Ae} label="Entradas" icon="entradas" section="entradas" value=${e.entradas} />
    <${Ae} label="Propuestas pendientes" icon="propuestas" section="propuestas" value=${e.propuestas_pendientes} tone=${Pr(e.propuestas_pendientes,"warn")} to="/propuestas" />
    <${Ae}
      label="Conocimiento por verificar" icon="verificacion" section="verificacion"
      value=${e.conocimiento_por_verificar??e.pendientes_de_verificacion}
      tone=${Pr(e.conocimiento_por_verificar??e.pendientes_de_verificacion,"warn")}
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
      tone=${Pr(e.resueltos_sin_verificar,"warn")}
      hint=${e.resueltos_sin_verificar?"Hace más de 14 días; la cola los muestra con los demás resueltos.":void 0}
      to="/verificacion?estado=resuelto"
    />
    <${Ae}
      label="Resueltos sin evidencia" icon="ojo" section="salud"
      value=${e.resueltos_sin_evidencia}
      tone=${Pr(e.resueltos_sin_evidencia,"warn")}
      to=${e.resueltos_sin_evidencia?"/salud":void 0}
    />
    <${Ae}
      label="Ediciones sin confirmar" icon="servidor" section="servidor"
      value=${e.cambios_sin_commit}
      tone=${Pr(e.cambios_sin_commit,"warn")}
      hint=${e.cambios_sin_commit?"Se confirman solas tras el período de calma, o ya con «Sincronizar».":void 0}
    />
    <${Ae} label="Notas que no cargaron" icon="alerta" section="usuarios" value=${o} tone=${Pr(o,"danger")} to=${o?"/salud":void 0} />
  </div>`}function eo(e,o,r,t,n){return{key:o,label:r,help:t,kind:e,count:n.length,findings:n}}function wi(e){return[...Vv(e),eo("problem","problemas_de_carga","Notas que no se pudieron cargar","El servidor no las sirve hasta que se corrijan.",e.problemas_de_carga.map(o=>({paths:[o.path],detail:o.message,actions:[{kind:"editar",label:"Corregir el texto",ruta:o.path}]}))),eo("problem","ids_duplicados","IDs repetidos","El mismo ID está en más de un archivo: abrir o editar esa entrada por su ID falla hasta que quede uno solo.",e.ids_duplicados.map(o=>({refs:[o.id],paths:o.paths,actions:o.paths.map(r=>({kind:"reparar",label:`Conservar el ID en ${xi(r)}`,body:{tipo:"id_repetido",conserva:r,otra:o.paths.find(t=>t!==r)},confirm:`${xi(r)} conserva ${o.id} y los enlaces que ya lo nombran; la otra copia recibe un ID nuevo.`}))}))),eo("problem","enlaces_rotos","Enlaces rotos","Enlaces que no llevan a ninguna nota del vault.",e.enlaces_rotos.map(o=>({refs:[o.id],detail:o.enlaces.join(", "),actions:[{kind:"abrir",label:"Abrir la entrada",to:`/entradas/${o.id}`}]}))),eo("problem","metadatos","Notas que no cumplen las reglas","Frontmatter, ID, nombre del archivo o cuerpo fuera de las reglas del vault; incluye posibles secretos, marcadores de conflicto y notas demasiado grandes.",e.metadatos.map(o=>({refs:[o.id],detail:o.problemas.map(r=>`${r.field}: ${r.message}`).join("; "),actions:[{kind:"abrir",label:"Abrir la entrada",to:`/entradas/${o.id}`}]}))),eo("problem","adjuntos_sin_ficha","Adjuntos sin ficha","Archivos adjuntos que ninguna ficha DOC describe.",e.adjuntos_sin_ficha.map(o=>({paths:[o],actions:[{kind:"reparar",label:"Registrarlo como documento",body:{tipo:"adjunto_sin_ficha",ruta:o,accion:"registrar"}},{kind:"reparar",label:"Quitar el archivo",body:{tipo:"adjunto_sin_ficha",ruta:o,accion:"quitar"},confirm:`${xi(o)} sale del vault; queda en el historial.`}]}))),eo("problem","documentos_sin_archivo","Documentos sin archivo","Fichas DOC cuyo archivo falta en el vault.",e.documentos_sin_archivo.map(o=>({refs:[o],actions:[{kind:"subir",label:"Subir el archivo",id:o},{kind:"reparar",label:"Archivar la ficha",body:{tipo:"documento_sin_archivo",id:o,accion:"archivar"},confirm:`${o} queda archivado: deja de ofrecerse, y se puede volver a poner vigente.`}]}))),eo("problem","documentos_modificados","Documentos modificados","El archivo ya no coincide con la huella SHA-256 que se registró al subirlo.",e.documentos_modificados.map(o=>({refs:[o],actions:[{kind:"reparar",label:"Aceptarlo como versión nueva",body:{tipo:"documento_modificado",id:o,accion:"aceptar"},confirm:`El archivo como está ahora pasa a ser la versión siguiente de ${o}, si pasa el control de una subida.`},{kind:"reparar",label:"Volver al archivo registrado",body:{tipo:"documento_modificado",id:o,accion:"volver"},confirm:`El archivo de ${o} vuelve al que registró su ficha; el cambiado queda en el historial.`}]}))),eo("warning","contenido_duplicado","Contenido duplicado","Entradas con el mismo texto: puede ser una copia, o no. Es un aviso y no cuenta como problema.",e.contenido_duplicado.map(o=>({refs:o}))),eo("warning","entradas_parecidas","Entradas que se parecen","Fixes o funcionalidades de un mismo proyecto o de proyectos hermanos con la misma incidencia o commits en común, y que ninguna nombra a la otra: puede ser el mismo trabajo registrado dos veces, o no. Es un aviso y no cuenta como problema.",(e.entradas_parecidas??[]).map(o=>({refs:[o.a,o.b],detail:zv(o),actions:[{kind:"reparar",label:"Relacionarlas",body:{tipo:"entradas_parecidas",a:o.a,b:o.b,accion:"relacionar"},confirm:`${o.a} y ${o.b} se nombran en «relacionados»; las dos siguen vigentes.`},{kind:"abrir",label:`Retirar ${o.a} a favor de ${o.b}`,to:$c(o.a,o.b)},{kind:"abrir",label:`Retirar ${o.b} a favor de ${o.a}`,to:$c(o.b,o.a)}]}))),eo("pending","propuestas_pendientes","Propuestas pendientes","Esperan la revisión de otra persona con rol de revisor o administrador.",e.propuestas_pendientes.map(o=>({refs:[o]}))),eo("pending","resueltos_sin_evidencia","Resueltos sin evidencia","Fixes y funcionalidades declarados resueltos sin ningún commit: quien los registró debe completar repositorio, rama y commits, o reabrirlos.",e.resueltos_sin_evidencia.map(o=>({refs:[o]}))),eo("pending","resueltos_sin_verificar","Resueltos sin verificar hace más de 14 días","Cambios resueltos que todavía esperan a QA o a un revisor, contados desde la fecha de resolución (o la última actualización, si no la tienen).",e.resueltos_sin_verificar.map(o=>({refs:[o]}))),eo("pending","cambios_estancados","Cambios estancados","Reportados o en análisis sin ninguna actualización en más de 90 días: conviene retomarlos o descartarlos con motivo. Nada cambia solo.",e.cambios_estancados.map(o=>({refs:[o]}))),eo("pending","documentos_para_revisar","Documentos para revisar","Llegó el día en que su ficha pide revisarlos de nuevo: quien los mantiene al día los revisa y pone la fecha siguiente, o sube una versión nueva.",(e.documentos_para_revisar??[]).map(o=>({refs:[o],actions:[{kind:"abrir",label:"Abrir el documento",to:`/documentos/${o}`}]}))),eo("warning","grafos_desactualizados","Grafos de código sin enviar","Grafos que su constructor no envía hace más de los días configurados (graphs.staleAfterDays): puede haberse detenido. Es un aviso y no cuenta como problema.",e.grafos_desactualizados.map(o=>({detail:o}))),{key:"pendientes_de_verificacion",label:"Pendientes de verificación",help:"Entradas que un revisor todavía no marcó como verificadas.",kind:"pending",count:e.pendientes_de_verificacion,findings:[]}]}function zv(e){return[e.incidencia?.length?`${e.incidencia.length===1?"Incidencia":"Incidencias"} ${e.incidencia.join(", ")}`:"",e.commits?.length?`${e.commits.length===1?"commit":"commits"} ${e.commits.map(o=>o.slice(0,8)).join(", ")} en común`:""].filter(Boolean).join("; ")}function $c(e,o){return`/entradas/${e}?${new URLSearchParams({retirar_a_favor_de:o})}`}function xi(e){return e.slice(e.lastIndexOf("/")+1)}var Uv="el vault no admite escrituras";function Vv(e){let o=e.servidor;if(!o)return[];let r=o.vault;return[eo("problem","vault_bloqueado","Vault bloqueado","Git no admite commits en el vault: nadie puede escribir hasta liberarlo. Las lecturas siguen funcionando.",r?[r.liberable?{detail:r.detalle,actions:[{kind:"reparar",label:"Liberar el vault",body:{tipo:"vault_bloqueado"},confirm:"Se aborta el merge o el rebase pendiente, o se quita el bloqueo de un git que se cortó, y se confirman las ediciones que esperaban."}]}:{detail:`${r.detalle}. No se libera desde el panel: lo resuelve el administrador del equipo en la consola.`}]:[]),eo("problem","servidor_problemas","Problemas del servidor","Sincronización, auditoría, cuentas, certificado y respaldo: lo que el servidor sabe de sí mismo.",o.problemas.filter(t=>!t.startsWith(Uv)).map(t=>({detail:t}))),eo("warning","servidor_avisos","Avisos del servidor","Lo que conviene atender antes de que sea un problema.",o.avisos.map(t=>({detail:t})))]}function vc(e){let o=e.filter(r=>r.count>0||r.findings.length>0);return{found:o,clean:e.filter(r=>!o.includes(r))}}function Pa(e){return wi(e).filter(o=>o.kind==="problem").reduce((o,r)=>o+r.count,0)}var Hv=[{key:"vault",count:(e,o)=>o?Pa(o):void 0,task:e=>`${Q(e,"problema","problemas")} en el vault: notas que no cargan, IDs repetidos, enlaces rotos o archivos sin ficha`,quiet:"El vault no tiene problemas",to:"/salud",action:"Ver en Salud"},{key:"conocimiento",count:e=>e?.conocimiento_por_verificar,task:e=>`${Q(e,"entrada de conocimiento espera","entradas de conocimiento esperan")} verificación`,quiet:"No hay conocimiento por verificar",to:"/verificacion",action:"Verificar"},{key:"revision",count:(e,o,r)=>r,task:e=>`${Q(e,"entrada verificada vuelve","entradas verificadas vuelven")} a revisarse: pasaron 180 días`,quiet:"Nada de lo verificado vence todavía",to:"/verificacion",action:"Revisar"},{key:"catalogo",count:e=>e?.catalogo_por_aceptar,task:e=>`${Q(e,"entrada del catálogo espera","entradas del catálogo esperan")} que se acepte su grupo`,quiet:"El catálogo está aceptado",to:"/verificacion",action:"Aceptar"},{key:"propuestas",count:e=>e?.propuestas_pendientes,task:e=>`${Q(e,"propuesta espera","propuestas esperan")} una decisión`,quiet:"No hay propuestas pendientes",to:"/propuestas",action:"Revisar"},{key:"fuera_de_rama",count:e=>e?.resueltos_fuera_de_rama,task:e=>`${Q(e,"cambio resuelto tiene","cambios resueltos tienen")} commits que no están en su rama`,quiet:"Los commits de lo resuelto están en su rama",to:"/verificacion?estado=resuelto&evidencia=no-encontrada",action:"Ver"},{key:"sin_evidencia",count:e=>e?.resueltos_sin_evidencia,task:e=>`${Q(e,"cambio resuelto no tiene","cambios resueltos no tienen")} su evidencia (repositorio, rama y commits)`,quiet:"Lo resuelto tiene su evidencia",to:"/salud",action:"Ver en Salud"},{key:"sin_verificar",count:e=>e?.resueltos_sin_verificar,task:e=>`${Q(e,"cambio resuelto espera","cambios resueltos esperan")} verificación hace más de 14 días`,quiet:"Ningún resuelto espera más de 14 días",to:"/verificacion?estado=resuelto&espera=14&espera_desde=resolucion",action:"Verificar"},{key:"documentos",count:e=>e?.documentos_para_revisar,task:e=>`${Q(e,"documento llegó","documentos llegaron")} al día de revisarse de nuevo`,quiet:"Ningún documento espera su revisión",to:"/salud",action:"Ver en Salud"},{key:"estancados",count:e=>e?.cambios_estancados,task:e=>`${Q(e,"cambio abierto lleva","cambios abiertos llevan")} más de 90 días sin actualizarse`,quiet:"Ningún cambio está estancado",to:"/salud",action:"Ver en Salud"},{key:"parecidas",count:(e,o)=>o?.entradas_parecidas?.length,task:e=>`${Q(e,"par de entradas se parece","pares de entradas se parecen")}: la misma incidencia o commits en común`,quiet:"No hay entradas que se parezcan",to:"/salud",action:"Ver en Salud"},{key:"tokens",count:e=>e?.tokens_por_vencer.length,task:e=>`${Q(e,"token vence","tokens vencen")} en menos de 14 días`,quiet:"Ningún token vence pronto",to:"/usuarios",action:"Ver en Usuarios"},{key:"archivos",count:e=>e?.archivos_sin_commit.length,task:e=>`${Q(e,"archivo editado","archivos editados")} en el servidor sin confirmar`,quiet:"No hay ediciones sin confirmar",action:"Sincronizar"},{key:"kit",count:e=>e?.personas_sin_kit,task:e=>`${Q(e,"persona con cuenta activa no tiene","personas con cuenta activa no tienen")} el kit o no usó la base en 14 días`,quiet:"Todos tienen el kit y usan la base",to:"/usuarios?sin_actividad=si",action:"Ver en Usuarios"},{key:"grafos",count:(e,o)=>o?.grafos_desactualizados.length,task:e=>`${Q(e,"grafo de código no se envía","grafos de código no se envían")} hace más de los días configurados`,quiet:"Los grafos de código están al día",to:"/grafos",action:"Ver en Grafos"}];function hc(e,o,r){let t=[],n=[];for(let i of Hv){let s=i.count(e,o,r);typeof s=="number"&&(s>0?t.push({key:i.key,count:s,text:i.task(s),action:i.action,...i.to?{to:i.to}:{}}):n.push({key:i.key,text:i.quiet}))}return{tasks:t,quiet:n}}function Da(e){let o=te(async()=>{let t=await N.post("/vault/sync",{},{timeoutMs:ot}),n=t.confirmados.length;H(n?{kind:"ok",title:"Ediciones confirmadas",detail:`${Q(n,"archivo","archivos")} en el commit ${de(t.commit)}`}:{kind:"ok",title:"No había ediciones sin confirmar"}),e()}),r=te(async()=>{let t=await N.post("/vault/reload",{},{timeoutMs:ot}),n=t.problemas_de_carga.length;H({kind:"ok",title:"Índice recargado",detail:`${Q(t.entradas,"entrada","entradas")}${n?`; ${Q(n,"nota","notas")} sin cargar`:""}`}),e()});return{sync:o,reload:r}}var Gv=6e4,_c="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none",yc="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none";function xc(){let e=Te(),o=B("/status"),r=Ho(e?.user),t=B(r?"/health":null),n=B("/graphs"),i=B("/graphs/builder"),s=B(r?"/avisos-seguridad":null),l=B(r?"/sessions/recent":null),p=B("/verification/review?limit=1"),[d,c]=h(void 0);K(()=>{o.data&&c(o.data)},[o.data]);let m=()=>{o.reload(),t.reload(),n.reload(),i.reload(),s.reload(),l.reload(),p.reload()};K(()=>{let z=()=>{document.visibilityState==="visible"&&o.reload()},A=setInterval(z,Gv);return document.addEventListener("visibilitychange",z),()=>{clearInterval(A),document.removeEventListener("visibilitychange",z)}},[o.reload]);let{sync:f}=Da(m),u=o.data??d,$=e?.user,{tasks:g,quiet:b}=hc(u,t.data,p.data?.total),x=g.find(z=>z.to),v=a`${x?a`<${W} to=${x.to??"/"} variant="primary">Empezar por lo primero<//>`:null}
    <${y} variant="secondary" busy=${t.loading} onClick=${m}>Actualizar<//>`,_=B("/indicators"),C=new Date().getHours(),S=`${C<12?"Buenos días":C<19?"Buenas tardes":"Buenas noches"}, ${($?.name??"").split(" ")[0]}`,w=g.length?`Hay ${Q(g.length,"cosa","cosas")} por atender. ${x?`Lo primero: ${x.text}.`:""}`:"Todo está al día: nada espera a una persona.";return a`<${X}
    title=${S}
    help=${Fe("/")}
    description=${w}
    cover=${a`<${$d} />`}
    actions=${v}
  >
    ${o.error?a`<${P} ...${o.error} onRetry=${o.reload} />`:null}
    ${t.error?a`<${P} ...${t.error} onRetry=${t.reload} />`:null}
    ${u?a`<${gc} problems=${u.problemas} warnings=${u.avisos} />`:null}
    <${fc} notices=${s.data?.avisos??[]} missing=${s.data?.sin_segundo_factor??[]} />
    ${u?a`<${bc} report=${u} />`:null}
    <div class="grid items-start gap-4 @min-[50rem]:[grid-template-columns:minmax(0,_1.9fr)_minmax(0,_1fr)]">
      <div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 @max-[50rem]:contents">
        ${u?a`<${Tp}
                tasks=${g}
                tokens=${u.tokens_por_vencer??[]}
                files=${u.archivos_sin_commit??[]}
                syncing=${f.busy}
                onSync=${r?f.run:void 0}
              />`:o.loading?a`<div class=${yc}><${G} label="Cargando lo que espera" /></div>`:null}
        ${_.data?a`<section class=${_c} aria-labelledby="inicio-semanas">
                <div class="group/actions flex flex-wrap items-center gap-2 justify-between group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${D} level=${2} id="inicio-semanas">Semana a semana<//><${W} to="/indicadores">Ver los indicadores<//></div>
                <${ga} label="Semana a semana" series=${Ra} rows=${_.data.semanas.map(Aa)} />
              </section>`:null}
        ${t.loading&&!t.data?a`<div class=${yc}><${G} label="Revisando la salud del vault" /></div>`:null}
        ${r?a`<${mc} sessions=${l.data?.sesiones??[]} />`:null}
        ${u?a`<div class="@max-[50rem]:order-last"><${kp} report=${u} toServer=${r} /></div>`:null}
      </div>
      <div class="group/dashboard-side group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 @max-[50rem]:contents">
        ${_.data?a`<section class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" data-seccion="verificacion"><${ba}
                part=${_.data.actual.confianza.verificadas}
                total=${_.data.actual.confianza.conocimiento}
                label="Conocimiento verificado"
                detail=${`${_.data.actual.confianza.verificadas.toLocaleString("es-EC")} de ${_.data.actual.confianza.conocimiento.toLocaleString("es-EC")} entradas tienen el sello de un revisor.`}
              /></section>`:null}
        <${dc} graphs=${n} builder=${i} now=${Date.now()} />
        <${$a} checks=${b} />
        ${$?a`<section class=${_c} aria-labelledby="inicio-sesion">
                <${D} level=${2} id="inicio-sesion">Su sesión<//>
                <${fe}
                  items=${[{label:"Usuario",value:`${$.name} (${$.user})`},{label:"Rol",value:bo($.role)},{label:"Proyectos",value:Cr($.projects)},{label:"Su token vence",value:a`${Oe($.expires)} <${Yo} user=${$} />`}]}
                />
                <p><${W} to=${`/usuarios/${$.user}`}>Ver o renovar su usuario<//></p>
              </section>`:null}
      </div>
    </div>
  <//>`}function se({id:e,value:o,onInput:r,rows:t=4,maxLength:n,code:i=!1,invalid:s=!1,describedBy:l,required:p=!1,disabled:d=!1,autofocus:c=!1}){let m=Ee(null);return K(()=>{c&&m.current?.focus()},[]),a`<textarea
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
  ></textarea>`}var Kv=["Desarrollo","Soporte","Calidad","Infraestructura","Producto","Proyectos"];function ki(e,o){return[{value:"",label:e},...o.map(([r,t])=>({value:r,label:t}))]}function Xo(e,o=""){let r=e?.length?e:Kv;return ki("Sin definir",[...o&&!r.includes(o)?[o]:[],...r].map(t=>[t,t]))}var Ia=[{value:"interno",label:"Personal de la empresa"},{value:"proveedor",label:"Proveedor externo"},{value:"temporal",label:"Temporal o pasante"}],Dr=ki("Sin definir",[["alta","Alta: detiene la operación"],["media","Media: molesta, pero se sigue"],["baja","Baja: puede esperar"]]),wc=[{value:"activo",label:"Activo"},{value:"mantenimiento",label:"En mantenimiento"},{value:"retirado",label:"Retirado"}],Ba=ki("Sin definir",[["manual","Manual"],["contrato","Contrato"],["tecnico","Documento técnico"],["acta","Acta"],["pruebas","Pruebas"]]),Oa=[{value:"interna",label:"Interna: todo el equipo"},{value:"restringida",label:"Confidencial: solo el proyecto"}];function fr(e,o){return[{value:"",label:o},...(e??[]).filter(r=>r.active!==!1&&!r.service).map(r=>({value:r.user,label:`${r.name} (${r.user})`}))]}function gr(e,o){return o?e.find(r=>r.value===o)?.label??String(o):"—"}function He({to:e,title:o,id:r,detail:t,mark:n}){let i=a`<a class="group/row-link block min-w-48 no-underline @max-[34rem]:min-w-0" href=${ze} onClick=${Je(e)}><span class="block font-medium group-[&]/row-link:font-semibold group-[&]/row-link:text-tinta group-[:hover]/row-link:text-accion group-[:hover]/row-link:underline">${o}</span> <code class="block text-nota text-tenue">${r}</code></a>${t?a`<span class="block mt-0.5 text-nota text-suave">${t}</span>`:null}`;return n?a`<span class="flex items-center gap-2.5 [&>span:last-child]:min-w-0">${n}<span>${i}</span></span>`:i}function Ei(e){return e?e.split("/").pop()??e:"—"}var Qv=[{key:"documento",label:"Documento",render:e=>a`<${He} mark=${a`<${So} type=${"documento"} />`} to=${`/documentos/${e.id}`} title=${e.titulo} id=${e.id} />`},{key:"proyecto",label:"Proyecto",nowrap:!0,render:e=>e.proyecto??"—"},{key:"archivo",label:"Archivo",render:e=>a`<span class="inline-block min-w-36 wrap-anywhere">${Ei(e.archivo)}</span>`},{key:"version",label:"Versión",nowrap:!0,render:e=>e.version_documento??"—"},{key:"tamano",label:"Tamaño",nowrap:!0,render:e=>lo(e.tamano_bytes)},{key:"fecha",label:"Fecha del documento",nowrap:!0,render:e=>qe(e.fecha_documento)},{key:"actualizado",label:"Actualizado",nowrap:!0,render:e=>qe(e.actualizado)}];function qa({documents:e,empty:o="No hay documentos con esos filtros."}){return a`<${pe}
    caption="Documentos"
    columns=${Qv}
    rows=${e}
    rowKey=${r=>r.id}
    empty=${o}
  />`}var Si={borrador:{label:"Borrador",tone:"neutral"},vigente:{label:"Vigente",tone:"neutral"},obsoleto:{label:"Obsoleto",tone:"neutral"},archivado:{label:"Archivado",tone:"neutral"},reportado:{label:"Reportado",tone:"danger"},"en-analisis":{label:"En análisis",tone:"warn"},resuelto:{label:"Resuelto",tone:"info"},descartado:{label:"Descartado",tone:"neutral"},propuesta:{label:"Propuesta",tone:"warn"},aceptada:{label:"Aceptada",tone:"info"},reemplazada:{label:"Reemplazada",tone:"neutral"},rechazada:{label:"Rechazada",tone:"neutral"},activo:{label:"Activo",tone:"info"},mantenimiento:{label:"En mantenimiento",tone:"warn"},retirado:{label:"Retirado",tone:"neutral"}};function Ec(e){if(!(typeof e!="string"||!e))return Si[e]??{label:e,tone:"neutral"}}var kc=["reportado","en-analisis","resuelto"];function Sc(e){let o=typeof e.estado_cambio=="string"?e.estado_cambio:void 0,r=typeof e.estado_decision=="string"?e.estado_decision:void 0;if(o){if(o==="descartado")return[{key:"reportado",label:"Reportado",state:"done"},{key:"descartado",label:"Descartado",state:"current",tone:"neutral"}];let t=kc.indexOf(o);if(t<0)return;let n=kc.map((l,p)=>({key:l,label:Si[l]?.label??l,state:p<t?"done":p===t?"current":"todo"})),s=o==="resuelto"?e.verificacion:void 0;return s==="verificado"?(n[2]={...n[2],key:"resuelto",label:"Resuelto",state:"done"},n.push({key:"verificado",label:"Verificado",state:"current",tone:"ok"})):s==="devuelta"?(n[2]={...n[2],key:"resuelto",label:"Resuelto",state:"done"},n.push({key:"devuelta",label:"Devuelto",state:"current",tone:"danger"})):n.push({key:"verificado",label:"Verificado",state:"todo"}),n}if(r){if(r==="propuesta")return[{key:"propuesta",label:"Propuesta",state:"current"},{key:"aceptada",label:"Aceptada",state:"todo"}];let t=Si[r];return t?[{key:"propuesta",label:"Propuesta",state:"done"},{key:r,label:t.label,state:"current",tone:r==="aceptada"?"info":"neutral"}]:void 0}}function wo({value:e}){let o=Ec(e);return o?a`<${J} tone=${o.tone} dot>${o.label}<//>`:"—"}var Wv={verificado:{tone:"ok",label:"Verificada"},pendiente:{tone:"warn",label:"Pendiente"},devuelta:{tone:"danger",label:"Devuelta"},"no-verificable":{tone:"neutral",label:"No verificable"}};function Co({value:e}){let o=typeof e=="string"?Wv[e]:void 0;return o?a`<${J} tone=${o.tone} dot>${o.label}<//>`:typeof e=="string"&&e?e:"—"}var Yv=new Set(["estado","estado_cambio","estado_decision","estado_proyecto"]),Xv=new Set(["id","titulo"]);function Cc(e){let o=so(e);if(!o)return String(e);let r=at(e);return a`<${Ie} id=${o} />${r&&r!==o?a` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${r}</span>`:null}`}function ge(e,o){return o==null||o===""?"—":e==="tipo"?Ve(String(o)):e==="verificacion"?a`<${Co} value=${o} />`:Yv.has(e)&&typeof o=="string"?a`<${wo} value=${o} />`:Ko(o)?Cc(o):Array.isArray(o)?o.length?o.every(Ko)?a`<span class="flex flex-wrap gap-x-2 gap-y-1">${o.map(r=>a`<span key=${String(r)}>${Cc(r)}</span>`)}</span>`:o.map(String).join(", "):"—":typeof o=="boolean"?o?"Sí":"No":e==="creado"||e==="actualizado"||e.startsWith("fecha_")?qe(o):typeof o=="object"?a`<code>${JSON.stringify(o)}</code>`:String(o)}function Jv(e,o){return!Array.isArray(e)||!e.length?ge("commits",e):a`<span class="flex flex-wrap gap-x-2 gap-y-1">${e.map(r=>{let t=Ql(o,String(r)),n=a`<code>${String(r)}</code>`;return a`<span key=${String(r)}>${t?a`<a href=${t} target="_blank" rel="noopener noreferrer">${n}</a>`:n}</span>`})}</span>`}function Tc({frontmatter:e,path:o,repository:r}){let t=Object.entries(e).filter(([n])=>!Xv.has(n)).map(([n,i])=>({label:We(n),value:n==="commits"?Jv(i,r):ge(n,i)}));return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
    <${fe} items=${[...t,{label:"Archivo",value:a`<code class="wrap-anywhere">${o}</code>`}]} />
  </div>`}function Rc(e,o){let r=pr(e.body).find(t=>t.title===o)?.content??"";return r&&r!=="_Pendiente._"?r:""}function Ac({entry:e}){let{frontmatter:o}=e,r=Rc(e,"Resumen"),t=Rc(e,"Notas de versión");return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${fe}
        items=${[{label:"Archivo",value:a`<span class="wrap-anywhere">${Ei(String(o.archivo??""))}</span>`},{label:"Formato",value:ge("formato",o.formato)},{label:"Versión",value:ge("version",o.version)},{label:"Tamaño",value:lo(o.tamano_bytes)},{label:"Fecha del documento",value:ge("fecha_documento",o.fecha_documento)},{label:"Proyecto",value:ge("proyecto",o.proyecto)},{label:"Módulo",value:ge("modulo",o.modulo)},{label:"Actualizado",value:a`${ge("actualizado",o.actualizado)} ${ge("actualizado_por",o.actualizado_por)}`},{label:"Clase",value:gr(Ba,typeof o.clase=="string"?o.clase:void 0)},{label:"Quién puede verlo",value:gr(Oa,String(o.confidencialidad??"interna"))},{label:"Lo mantiene al día",value:ge("responsable",o.responsable)},{label:"Revisar de nuevo",value:ge("revisar_el",o.revisar_el)},{label:"SHA-256",value:a`<code class="wrap-anywhere">${String(o.sha256??"—")}</code>`}]}
      />
    </div>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="documento-resumen">
      <${D} level=${2} id="documento-resumen">Resumen<//>
      ${r?a`<pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${r}</pre>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Sin resumen. Agréguelo desde la ficha.</p>`}
    </section>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="documento-versiones">
      <${D} level=${2} id="documento-versiones">Notas de versión<//>
      ${t?a`<pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${t}</pre>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Sin notas.</p>`}
    </section>`}function he(){let e=Ee(null);return K(()=>{e.current!==null&&(document.getElementById(e.current)?.focus(),e.current=null)}),o=>{e.current=o}}function Oo({id:e,label:o,file:r,onChange:t,accept:n,hint:i,error:s,disabled:l=!1}){let[p,d]=h(!1),c=$=>{$.preventDefault(),l||d(!0)},m=$=>{$.preventDefault(),d(!1);let g=$.dataTransfer?.files?.[0];if(l||!g)return;let b=document.getElementById(e);b&&(b.value=""),t(g)},f=[`${e}-chosen`,i?`${e}-hint`:"",s?`${e}-error`:""].filter(Boolean).join(" "),u=p?s?"relative flex flex-wrap items-center gap-x-4 gap-y-2 p-3 border-dashed border rounded-lg border-error bg-accion-tenue":"relative flex flex-wrap items-center gap-x-4 gap-y-2 p-3 border-dashed border rounded-lg border-accion bg-accion-tenue":s?"relative flex flex-wrap items-center gap-x-4 gap-y-2 p-3 border-dashed border rounded-lg border-error":"relative flex flex-wrap items-center gap-x-4 gap-y-2 p-3 border-dashed border rounded-lg border-control";return a`<div class="grid content-start gap-1 min-w-0" data-campo>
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
  </div>`}function Lc({id:e,label:o,value:r,max:t,text:n}){return a`<div class="group/progress grid items-center gap-x-3 gap-y-1 [grid-template-columns:1fr_max-content]">
    <label class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]" for=${e}>${o}</label>
    <progress id=${e} class="h-1.5 w-full overflow-hidden border-0 rounded-full bg-hundido appearance-none [&::-webkit-progress-value]:rounded-full [&::-moz-progress-bar]:bg-accion [&::-webkit-progress-bar]:bg-hundido [&::-webkit-progress-value]:bg-accion" value=${r} max=${t||1}>${n}</progress>
    <span class="text-nota text-suave" aria-hidden="true">${n}</span>
  </div>`}function Jo({id:e,progress:o,failure:r}){if(o){let t=o.total?Math.round(o.sent/o.total*100):0,n=o.sent>=o.total?"Enviado; el servidor lo está guardando…":`${lo(o.sent)} de ${lo(o.total)} (${t} %)`;return a`<${Lc} id=${e} label="Enviando el archivo" value=${o.sent} max=${o.total} text=${n} />`}return r?a`<${P} ...${r.error} />
    ${r.similar.length?a`<ul class="grid gap-1 p-0 list-none" aria-label="Documentos con el mismo archivo">
            ${r.similar.map(t=>a`<li key=${t.id}><${W} to=${`/documentos/${t.id}`}><code>${t.id}</code><//> ${t.titulo}</li>`)}
          </ul>`:null}`:null}var Zv=["archivo","version","notas"];function Pc({current:e,limits:o,progress:r,failure:t,onSubmit:n,onCancel:i,onAbort:s}){let[l,p]=h({version:"",notas:""}),[d,c]=h(null),[m,f]=h({}),u=he(),$=r!==null,g=r!==null&&r.sent>=r.total,b=fi(e),x=(C,S)=>{p(w=>({...w,[C]:S})),f(w=>w[C]?{...w,[C]:void 0}:w)},v=C=>{if(C.preventDefault(),$)return;let S=op(l,d,o,e);f(S);let w=Zv.find(z=>S[z]);w?u(`version-${w}`):d&&n(l,d)},_=C=>[`version-${C}-hint`,m[C]?`version-${C}-error`:""].filter(Boolean).join(" ");return a`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${v} noValidate>
    <${Oo}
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
      <${q}
        id="version-version"
        value=${l.version}
        onInput=${C=>x("version",C)}
        placeholder=${b??""}
        maxLength=${20}
        autocomplete="off"
        invalid=${!!m.version}
        describedBy=${_("version")}
        disabled=${$}
      />
    <//>
    <${E} id="version-notas" label="Qué cambió (opcional)" hint="Se agrega a las notas de versión del documento." error=${m.notas}>
      <${se}
        id="version-notas"
        value=${l.notas}
        onInput=${C=>x("notas",C)}
        rows=${3}
        maxLength=${Wo}
        invalid=${!!m.notas}
        describedBy=${_("notas")}
        disabled=${$}
      />
    <//>
    <${Jo} id="version-progreso" progress=${r} failure=${t} />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${y} type="submit" busy=${$}>Subir la nueva versión<//>
      <${y} variant="secondary" disabled=${g} onClick=${$?s:i}>${$?"Cancelar el envío":"Cancelar"}<//>
    </div>
  </form>`}function Dc({versions:e,downloading:o,onDownload:r,onRestore:t}){return a`<${pe}
    caption="Versiones del documento"
    columns=${[{key:"version",label:"Versión",nowrap:!0,render:({version:i,index:s})=>s===0?`${i.version} (vigente)`:i.version},{key:"fecha",label:"Fecha",nowrap:!0,render:({version:i})=>Y(i.fecha)},{key:"por",label:"Por",nowrap:!0,render:({version:i})=>i.por},{key:"archivo",label:"Archivo",render:({version:i})=>a`<span class="inline-block min-w-36 wrap-anywhere">${i.archivo}</span>`},{key:"tamano",label:"Tamaño",nowrap:!0,render:({version:i})=>lo(i.tamano_bytes)},{key:"nota",label:"Nota de la versión",render:({version:i})=>i.nota??"—"},{key:"commit",label:"Commit",nowrap:!0,render:({version:i})=>a`<code>${de(i.commit)}</code>`},{key:"actions",label:"Acciones",nowrap:!0,render:({version:i,index:s})=>a`<span class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${y} variant="secondary" size="sm" busy=${o===i.commit} onClick=${()=>r(i)}>Descargar<//>
        ${t&&s>0?a`<${y} variant="secondary" size="sm" onClick=${()=>t(i)}>Volver a esta versión<//>`:null}
      </span>`}]}
    rows=${e.map((i,s)=>({version:i,index:s}))}
    rowKey=${i=>i.version.commit}
    empty="El historial no tiene versiones de este documento."
  />`}function oo(e,o){return K(()=>{if(!e)return;let r=t=>t.preventDefault();return _o(()=>window.confirm(o)),addEventListener("beforeunload",r),()=>{_o(null),removeEventListener("beforeunload",r)}},[e,o]),()=>_o(null)}function Me({id:e,checked:o,onChange:r,label:t,describedBy:n,disabled:i=!1}){return a`<label class="inline-flex items-center gap-2 cursor-pointer [&_input]:w-3.5 [&_input]:h-3.5 [&_input]:m-0 [&_input]:accent-accion" for=${e}>
    <input
      id=${e}
      type="checkbox"
      checked=${o}
      onChange=${s=>r(s.currentTarget.checked)}
      aria-describedby=${n}
      disabled=${i}
    />
    <span>${t}</span>
  </label>`}function Ir({id:e,query:o,results:r,exclude:t=[],busy:n,invalid:i=!1,describedBy:s,placeholder:l,notFound:p,onQuery:d,onSearch:c,onPick:m}){let f=(r??[]).filter($=>!t.includes($.id)&&$.estado!=="obsoleto"&&$.estado!=="archivado");return a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]" onKeyDown=${$=>{$.key==="Enter"&&($.preventDefault(),o.trim().length>=2&&c())}}>
      <${q} id=${e} type="search" value=${o} onInput=${d} placeholder=${l} autocomplete="off" invalid=${i} describedBy=${s} />
      <${y} variant="secondary" busy=${n} disabled=${o.trim().length<2} onClick=${()=>c()}>Buscar<//>
    </div>
    ${r&&!f.length?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${p??"La búsqueda no encontró entradas vigentes para elegir."}</p>`:f.length?a`<ul class="grid gap-1 p-0 list-none" aria-label="Encontradas">
              ${f.map($=>a`<li key=${$.id}>
                  <${y} variant="secondary" size="sm" onClick=${()=>m($.id)}>${$.id} · ${$.titulo}<//>
                </li>`)}
            </ul>`:null}
  </div>`}var co=500,br="Hay cambios sin guardar: si sale ahora, se pierden. ¿Salir de todos modos?",Ic={list:"Uno por línea.",links:"Desmarque los enlaces que quiera quitar; para agregar uno, use «Agregar un enlace»."},eh={query:"",results:void 0,busy:!1,onQuery:()=>{},onSearch:()=>{}},Zo=e=>`campo-${e}`;function Bc({fields:e,draftKey:o,entryId:r,search:t=eh,busy:n,error:i,onSubmit:s,onCancel:l}){let[p]=h(()=>Object.fromEntries(e.map(T=>[T.name,ea(T)]))),[d,c]=xe(`${o}:valores`,p),m=Hl(e),[f,u]=xe(`${o}:enlace`,m[0]?.name??"afecta"),[$,g]=xe(`${o}:relaciones`,[]),[b,x]=xe(`${o}:motivo`,""),[v,_]=h({}),C=he();oo(ii(e,p,d).length>0||$.length>0,br);let S=m.find(T=>T.name===f)??m[0],w=[...(Array.isArray(d[f])?d[f]:[]).map(T=>so(T)??T),...$.filter(T=>T.campo===f).map(T=>T.destino),...r?[r]:[]],z=T=>{if(!S)return;if(!S.people){g(O=>[...O,{campo:S.name,destino:T}]);return}let k=Gl(T);c(O=>{let ee=Array.isArray(O[S.name])?O[S.name]:[];return{...O,[S.name]:S.single?[k]:[...ee,k]}})},A=(T,k)=>{c(O=>({...O,[T]:k})),_(O=>O[T]?{...O,[T]:void 0}:O)},F=T=>{if(T.preventDefault(),n)return;let k=oa(e,d);b.trim().length>co&&(k.motivo=`Escriba hasta ${co} caracteres.`),_(k);let O=[...e.map(ae=>ae.name),"motivo"].find(ae=>k[ae]);if(O){C(Zo(O));return}let ee=$.map(({campo:ae,destino:ne})=>({op:"add_relation",campo:ae,destino_id:ne}));s({operaciones:[...ii(e,p,d),...ee],motivo:b.trim()})},R=(T,k=!1)=>[k?`${Zo(T)}-hint`:"",v[T]?`${Zo(T)}-error`:""].filter(Boolean).join(" ")||void 0,j=T=>{let k=Zo(T.name),O=d[T.name],ee=!!v[T.name];if(T.kind==="boolean")return a`<${Me} key=${T.name} id=${k} checked=${O===!0} onChange=${Z=>A(T.name,Z)} label=${T.label} />`;if(T.kind==="links"||T.kind==="link"){let Z=O,ce=p[T.name],Le=T.kind==="link"?[...new Set([...Z,...ce])]:[...new Set([...ce,...Z])];return a`<fieldset key=${T.name} class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo aria-describedby=${`${k}-hint`}>
        <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">${T.label}</legend>
        ${Le.length?a`<div class="grid gap-1 pl-0">
                ${Le.map((I,L)=>a`<${Me}
                    key=${I}
                    id=${L?`${k}-${L}`:k}
                    checked=${Z.includes(I)}
                    onChange=${ke=>A(T.name,T.kind==="link"?ke?[I]:[]:Le.filter(ue=>ue===I?ke:Z.includes(ue)))}
                    label=${a`<code>${so(I)??I}</code>${at(I)?` ${at(I)}`:""}`}
                  />`)}
              </div>`:a`<p class="wrap-anywhere text-nota text-tenue">${T.kind==="link"&&T.value==="desconocido"?"Desconocido.":"Sin enlaces."}</p>`}
        <p id=${`${k}-hint`} class="wrap-anywhere text-nota text-tenue">${Ic.links}</p>
      </fieldset>`}let ae=O,ne=Z=>A(T.name,Z),M;if(T.kind==="choice"){let Z=(T.options??[]).map(ce=>({value:ce,label:ce||"(sin valor)"}));M=a`<${V} id=${k} value=${ae} onChange=${ne} options=${Z} invalid=${ee} describedBy=${R(T.name)} />`}else T.kind==="longtext"||T.kind==="list"?M=a`<${se}
        id=${k}
        value=${ae}
        onInput=${ne}
        rows=${T.kind==="list"?3:4}
        invalid=${ee}
        describedBy=${R(T.name,T.kind==="list")}
      />`:M=a`<${q}
        id=${k}
        value=${ae}
        onInput=${ne}
        placeholder=${T.kind==="date"?"AAAA-MM-DD":void 0}
        autocomplete="off"
        invalid=${ee}
        describedBy=${R(T.name)}
      />`;return a`<${E} key=${T.name} id=${k} label=${T.label} hint=${T.kind==="list"?Ic.list:void 0} error=${v[T.name]}>
      ${M}
    <//>`};return a`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${F} noValidate>
    ${i?a`<${P} ...${i} />`:null}
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Un campo vacío se quita de la nota. Renombrar la entrada, moverla a otro módulo o archivarla se hace con «Proponer un cambio»: lo aprueba otro revisor o administrador.
    </p>
    ${e.map(j)}
    <fieldset class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo>
      <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">Agregar un enlace</legend>
      <div class="group/filters grid items-start gap-3 p-3.5 [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5">
        <${E} id="enlace-campo" label="Campo">
          <${V}
            id="enlace-campo"
            value=${f}
            onChange=${T=>{u(T),t.onQuery("")}}
            options=${m.map(T=>({value:T.name,label:T.label}))}
          />
        <//>
        <${E} id=${Zo("enlace")} label=${S?.people?"Buscar a la persona":"Buscar la entrada"}>
          <${Ir}
            id=${Zo("enlace")}
            query=${t.query}
            results=${t.results}
            exclude=${w}
            busy=${t.busy}
            placeholder=${S?.people?"nombre o usuario":"título o ID"}
            notFound=${S?.people?"La búsqueda no encontró personas con ese nombre.":void 0}
            onQuery=${t.onQuery}
            onSearch=${()=>t.onSearch(S?.people?{tipo:"usuario"}:{})}
            onPick=${z}
          />
        <//>
      </div>
      ${$.length?a`<ul class="grid gap-1 p-0 list-none" aria-label="Relaciones que se agregan">
              ${$.map((T,k)=>a`<li key=${`${T.campo}:${T.destino}`}>
                  ${We(T.campo)}: <code>${T.destino}</code>
                  <${y} variant="ghost" size="sm" onClick=${()=>g(O=>O.filter((ee,ae)=>ae!==k))}>Quitar<//>
                </li>`)}
            </ul>`:null}
    </fieldset>
    <${E} id=${Zo("motivo")} label="Motivo (opcional)" hint="Queda en el historial, con el cambio." error=${v.motivo}>
      <${q}
        id=${Zo("motivo")}
        value=${b}
        onInput=${T=>{x(T),_(k=>({...k,motivo:void 0}))}}
        maxLength=${co}
        autocomplete="off"
        invalid=${!!v.motivo}
        describedBy=${R("motivo",!0)}
      />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${y} type="submit" busy=${n}>Guardar cambios<//>
      <${y} variant="secondary" disabled=${n} onClick=${l}>Cancelar<//>
    </div>
  </form>`}function er(){let[e,o]=h(null),[r,t]=h(null),n=Ee(null),i=Ee(!0);K(()=>()=>{i.current=!1,n.current?.abort()},[]);let s=async(p,d)=>{let c=new AbortController;n.current=c,t(null),o({sent:0,total:d.size});try{return await N.upload(p,d,(m,f)=>o({sent:m,total:f}),c.signal)}catch(m){i.current&&!c.signal.aborted&&t({error:Se(m),similar:zt(m)});return}finally{n.current=null,i.current&&o(null)}},l=e!==null&&e.sent>=e.total;return{busy:e!==null,delivered:l,progress:e,failure:r,clear:()=>t(null),abort:()=>{l||n.current?.abort()},send:s}}function $o(e,o){return[{value:"",label:o},...(e??[]).map(r=>({value:r.codigo,label:`${r.codigo} · ${r.titulo}`}))]}function Ma(e,o){return[{value:"",label:o},...(e??[]).map(r=>({value:r,label:Ve(r)}))]}var oh=["archivo","proyecto","titulo","resumen","version","fecha","revisar_el"];function Oc({initial:e,users:o,draftKey:r,projects:t,modules:n,limits:i,progress:s,failure:l,onProjectChange:p,onSubmit:d,onCancel:c,onAbort:m}){let[f,u]=xe(r&&`${r}:valores`,e),[$,g]=xe(r&&`${r}:titulado`,!1),[b]=h(()=>JSON.stringify(f)!==JSON.stringify(e)),[x,v]=h(null),[_,C]=h({}),S=he(),w=s!==null,z=s!==null&&s.sent>=s.total,A=(k,O)=>{u(ee=>({...ee,[k]:O,...k==="proyecto"?{modulo:""}:{}})),C(ee=>ee[k]?{...ee,[k]:void 0}:ee),k==="proyecto"&&p(O)},F=k=>{v(k),C(O=>({...O,archivo:void 0,titulo:void 0})),k&&!$&&u(O=>({...O,titulo:mi(k.name)}))},R=k=>{if(k.preventDefault(),w)return;let O=ep(f,x,i);C(O);let ee=oh.find(ae=>O[ae]);ee?S(`documento-${ee}`):x&&d(f,x)},j=(k,O=!1)=>[O?`documento-${k}-hint`:"",_[k]?`documento-${k}-error`:""].filter(Boolean).join(" ")||void 0,T=[{value:"",label:f.proyecto?n?"Ninguno: es del proyecto":"Cargando los módulos…":"Elija primero el proyecto"},...(n??[]).map(k=>({value:k.id,label:`${k.codigo_modulo??k.id} · ${k.titulo}`}))];return a`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${R} noValidate>
    ${b&&!x?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">Se recuperó lo que había escrito. Vuelva a elegir el archivo: el navegador no lo conserva.</p>`:null}
    <${Oo}
      id="documento-archivo"
      label="Archivo"
      file=${x}
      onChange=${F}
      accept=${i.formatos.map(k=>`.${k}`).join(",")}
      hint=${`Se guarda tal cual. Hasta ${Math.round(i.maxBytes/(1024*1024))} MB; formatos: ${i.formatos.join(", ")}. Sin macros.`}
      error=${_.archivo}
      disabled=${w}
    />
    <div class="grid gap-4 @min-[34rem]:grid-cols-2">
    <${E} id="documento-proyecto" label="Proyecto" error=${_.proyecto}>
      <${V}
        id="documento-proyecto"
        value=${f.proyecto}
        onChange=${k=>A("proyecto",k)}
        options=${$o(t,"Elija un proyecto")}
        invalid=${!!_.proyecto}
        describedBy=${j("proyecto")}
        disabled=${w}
      />
    <//>
    <${E} id="documento-modulo" label="Módulo" hint="Si el documento trata de un módulo, queda en su carpeta doc/; si no, en la del proyecto.">
      <${V}
        id="documento-modulo"
        value=${f.modulo}
        onChange=${k=>A("modulo",k)}
        options=${T}
        describedBy="documento-modulo-hint"
        disabled=${w||!f.proyecto||!n}
      />
    <//>
    </div>
    <${E} id="documento-titulo" label="Título" error=${_.titulo}>
      <${q}
        id="documento-titulo"
        value=${f.titulo}
        onInput=${k=>{g(!0),A("titulo",k)}}
        maxLength=${120}
        autocomplete="off"
        invalid=${!!_.titulo}
        describedBy=${j("titulo")}
        disabled=${w}
      />
    <//>
    <${E} id="documento-resumen" label="Resumen (opcional)" hint="Qué contiene y para qué sirve: lo leen las búsquedas." error=${_.resumen}>
      <${se}
        id="documento-resumen"
        value=${f.resumen}
        onInput=${k=>A("resumen",k)}
        rows=${4}
        maxLength=${Wo}
        invalid=${!!_.resumen}
        describedBy=${j("resumen",!0)}
        disabled=${w}
      />
    <//>
    <div class="grid gap-4 @min-[34rem]:grid-cols-2">
      <${E} id="documento-version" label="Versión" error=${_.version}>
        <${q}
          id="documento-version"
          value=${f.version}
          onInput=${k=>A("version",k)}
          maxLength=${20}
          autocomplete="off"
          invalid=${!!_.version}
          describedBy=${j("version")}
          disabled=${w}
        />
      <//>
      <${E} id="documento-fecha" label="Fecha del documento (opcional)" error=${_.fecha}>
        <${q}
          id="documento-fecha"
          type="date"
          value=${f.fecha}
          onInput=${k=>A("fecha",k)}
          invalid=${!!_.fecha}
          describedBy=${j("fecha")}
          disabled=${w}
        />
      <//>
    </div>
    <div class="grid gap-4 @min-[34rem]:grid-cols-2">
      <${E} id="documento-clase" label="Clase">
        <${V} id="documento-clase" value=${f.clase??""} onChange=${k=>A("clase",k)} options=${Ba} disabled=${w} />
      <//>
      <${E}
        id="documento-confidencialidad"
        label="Quién puede verlo"
        hint="Todo documento nace interno. Para que lo vea solo el proyecto, proponga restringirlo desde su ficha: lo aprueba un revisor."
      >
        <${V} id="documento-confidencialidad" value="interna" onChange=${()=>{}} options=${Oa} describedBy="documento-confidencialidad-hint" disabled />
      <//>
      ${o?a`<${E} id="documento-responsable" label="Quién lo mantiene al día">
              <${V}
                id="documento-responsable"
                value=${f.responsable??""}
                onChange=${k=>A("responsable",k)}
                options=${fr(o,"Sin definir")}
                disabled=${w}
              />
            <//>`:null}
      <${E} id="documento-revisar_el" label="Revisar de nuevo el (opcional)" hint="Ese día aparece en Inicio y en Salud para revisarlo." error=${_.revisar_el}>
        <${q}
          id="documento-revisar_el"
          type="date"
          value=${f.revisar_el??""}
          onInput=${k=>A("revisar_el",k)}
          invalid=${!!_.revisar_el}
          describedBy=${j("revisar_el",!0)}
          disabled=${w}
        />
      <//>
    </div>
    <${Jo} id="documento-progreso" progress=${s} failure=${l} />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${y} type="submit" busy=${w}>Registrar documento<//>
      <${y} variant="secondary" disabled=${z} onClick=${w?m:c}>${w?"Cancelar el envío":"Cancelar"}<//>
    </div>
  </form>`}var Ge=/^[A-Z0-9]{2,8}$/,rh=/^[A-Z0-9]{2,8}$/,th=/^[a-z0-9]+(-[a-z0-9]+)*$/,ah=/^[a-z0-9-]+$/,Mc=/^\S{1,120}$/,Nc="La rama se escribe sin espacios, como master o development.";function Na(e){return e.split(`
`).map(o=>o.trim()).filter(Boolean)}function jc(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,50).replace(/-+$/g,"")||"sin-titulo"}function Fc(){return{codigo:"",nombre:"",descripcion:"",slug:"",tecnologias:"",repositorios:"",rama_principal:"",familia:"",responsable:"",area:"",criticidad:"",etapa:"activo",en_uso_desde:""}}function zc(e){let o={};Ge.test(e.codigo.trim().toUpperCase())||(o.codigo="Use de 2 a 8 letras sin tilde o números, como ERP.");let r=e.nombre.trim();(r.length<3||r.length>113)&&(o.nombre="Escriba entre 3 y 113 caracteres.");let t=e.descripcion.trim();(t.length<10||t.length>2e3)&&(o.descripcion="Escriba entre 10 y 2000 caracteres.");let n=e.slug.trim();n&&(!th.test(n)||n.length>60)&&(o.slug="Use minúsculas sin tilde, números y guiones, hasta 60 caracteres.");let i=e.familia.trim();i&&(!ah.test(i)||i.length>60)&&(o.familia="Use minúsculas sin tilde, números y guiones, hasta 60 caracteres.");let s=Na(e.tecnologias);(s.length>30||s.some(d=>d.length>60))&&(o.tecnologias="Hasta 30, una por línea, de hasta 60 caracteres.");let l=Na(e.repositorios);(l.length>30||l.some(d=>d.length>300||/\s/.test(d)))&&(o.repositorios="Hasta 30 direcciones, una por línea y sin espacios.");let p=e.rama_principal.trim();return p&&!Mc.test(p)&&(o.rama_principal=Nc),o}function Uc(e){let o=e.slug.trim(),r=e.familia.trim(),t=e.rama_principal.trim();return{codigo:e.codigo.trim().toUpperCase(),nombre:e.nombre.trim(),descripcion:e.descripcion.trim(),...o?{slug:o}:{},tecnologias:Na(e.tecnologias),repositorios:Na(e.repositorios),...t?{rama_principal:t}:{},...r?{familia:r}:{},...Object.fromEntries(["responsable","area","criticidad","etapa","en_uso_desde"].flatMap(n=>e[n]&&!(n==="etapa"&&e[n]==="activo")?[[n,e[n]]]:[]))}}function Vc(){return{codigo:"",titulo:"",descripcion:"",repositorio:"",rama_principal:""}}function Hc(e,o=204800,r=[]){let t={};rh.test(e.codigo.trim().toUpperCase())||(t.codigo="Use de 2 a 8 letras sin tilde o números, como CXC.");let n=e.titulo.trim();(n.length<3||n.length>120)&&(t.titulo="Escriba entre 3 y 120 caracteres."),new TextEncoder().encode(e.descripcion.trim()).length>o&&(t.descripcion=`La descripción supera los ${Math.floor(o/1024)} KB que admite una sección: acórtela.`),e.repositorio&&!r.includes(e.repositorio)&&(t.repositorio="Elija uno de los repositorios del proyecto.");let i=e.rama_principal.trim();return i&&!Mc.test(i)&&(t.rama_principal=Nc),t}function Gc(e){let o=e.descripcion.trim(),r=e.rama_principal.trim();return{codigo:e.codigo.trim().toUpperCase(),titulo:e.titulo.trim(),...o?{descripcion:o}:{},...e.repositorio?{repositorio:e.repositorio}:{},...r?{rama_principal:r}:{}}}var nh=[{key:"todos",label:"Todos"},{key:"pendientes",label:"Con pendientes"},{key:"al-dia",label:"Al día"}];function Br(e){return e.pendientes_de_verificacion??0}function Kc(e){return{proyectos:e.length,modulos:e.reduce((o,r)=>o+(r.modulos??0),0),documentos:e.reduce((o,r)=>o+(r.documentos??0),0),pendientes:e.reduce((o,r)=>o+Br(r),0)}}function Qc(e,o){return o==="pendientes"?Br(e)>0:o==="al-dia"?Br(e)===0:!0}function Wc(e){return nh.map(o=>({...o,count:e.filter(r=>Qc(r,o.key)).length}))}function qo(e){return e.replace(/^[a-z][a-z0-9+.-]*:\/\/[^/]+\//i,"").replace(/^[^@/\s]+@[^:/\s]+:/,"").replace(/\.git$/i,"").replace(/\/+$/,"")||e}function ja(e){return[...new Set(e.flatMap(o=>o.familia?[o.familia]:[]))].sort()}function Yc(e){let[o,...r]=e.repositorios??[];return o?`${e.codigo} · ${qo(o)}${r.length?` y ${r.length} más`:""}`:e.codigo}function qc(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase()}function Xc(e,{tab:o,text:r,familia:t="",area:n="",criticidad:i=""}){let s=qc(r.trim());return e.filter(l=>Qc(l,o)&&(!t||l.familia===t)&&(!n||l.area===n)&&(!i||l.criticidad===i)&&(!s||qc(`${l.titulo} ${l.codigo} ${l.familia??""}`).includes(s)))}var Jc="documento-nuevo",ut="El archivo se está enviando: si sale ahora, el envío se cancela. ¿Salir de todos modos?",mt="El servidor ya recibió el archivo y lo está guardando: si sale ahora, no verá el resultado (revíselo después en Documentos). ¿Salir de todos modos?";function Zc({params:e}){let o=Ge.test(e.proyecto??"")?e.proyecto??"":"",r=o&&Ue.test(e.modulo??"")?e.modulo??"":"",[t,n]=xe(`${Jc}:proyecto`,o),i=B("/projects"),s=B("/config"),l=Te(),p=B(_e(l?.user.role??"","admin")?"/users":null),d=B(Ge.test(t)?`/projects/${t}/modules`:null),c=er(),m=oo(c.busy,c.delivered?mt:ut),f=async(b,x)=>{let v=await c.send(rp(b,x.name),x);v&&(m(),H({kind:"ok",title:"Documento registrado",detail:`${v.id}, commit ${de(v.commit)}`}),De(`/documentos/${v.id}`))},u=()=>{c.abort(),H({kind:"ok",title:"Envío cancelado",detail:"El documento no se registró."})},$=a`<${G} label="Preparando el formulario" />`,g=i.error??s.error;return g?$=a`<${P}
      ...${g}
      onRetry=${()=>{i.reload(),s.reload()}}
    />`:i.data&&s.data&&($=a`<${Oc}
      initial=${Zd(o,r)}
      users=${p.data}
      draftKey=${Jc}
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
    ${d.error?a`<${P} ...${d.error} onRetry=${d.reload} />`:null}
    ${$}
  <//>`}function eu({params:e}){let o=e.id??"",r=Ue.test(o),t=Te(),n=_e(t?.user.role??"","admin"),i=B(r?`/documents/${o}`:null),[s,l]=h("view"),p=B(r&&s==="view"?`/documents/${o}/versions`:null),d=B(s==="version"?"/config":null),c=er(),m=oo(c.busy,c.delivered?mt:ut),f=he(),[u,$]=h(void 0),[g,b]=h(null),[x,v]=h(""),[_,C]=h(""),S=i.data,w=S?.frontmatter.tipo==="documento",z=M=>{c.clear(),l(M),f(Ze)},A=()=>{i.reload(),p.reload()},F=te(async M=>{$(M?.commit??"vigente");try{let Z=await N.download(ap(o,M?.commit));cr(Z.blob,dt(Z.disposition)),Z.integro||H({kind:"error",title:"El archivo no coincide con el registrado",detail:"Su huella SHA-256 ya no es la que se guardó al subirlo: se cambió fuera del panel. Revíselo en Salud."})}finally{$(void 0)}}),R=async(M,Z)=>{let ce=await c.send(tp(o,M,Z.name),Z);ce&&(m(),H({kind:"ok",title:`Versión ${ce.version} subida`,detail:`Commit ${de(ce.commit)}`}),i.reload(),z("view"))},j=()=>{c.abort(),H({kind:"ok",title:"Envío cancelado",detail:"El documento sigue con la versión que tenía."})},T=te(async M=>{if(!S)return;let Z=await N.post(`/entries/${o}/restore`,{commit:M.commit,expected_version:S.version,motivo:x.trim()});H({kind:"ok",title:`Volvió a la versión ${M.version}`,detail:`Con su archivo, ${M.archivo}; commit ${de(Z.commit)}.`}),A()}),k=M=>{v(""),C(""),b(M)},O=async()=>{if(!g)return;let M=x.trim();if(M.length<5||M.length>co){C(`Explique el motivo en 5 a ${co} caracteres: queda en el historial.`),f("documento-restaurar-motivo");return}await T.run(g),b(null)};if(!r)return a`<${X} title="Documento">
      <${Re} title="No existe ese documento.">${n?a`<${W} to="/documentos">Volver a Documentos<//>`:null}<//>
    <//>`;let ee=i.loading&&!S?a`<${G} label="Cargando el documento" />`:null;S&&!w?ee=a`<${Re} title=${`${o} no es un documento.`}><${W} to=${`/entradas/${o}`}>Abrir la entrada<//><//>`:S&&s==="version"?ee=d.error?a`<${P} ...${d.error} onRetry=${d.reload} />`:d.data?a`<${Pc}
            current=${S.frontmatter.version}
            limits=${{formatos:d.data.formatos,maxBytes:d.data.limites.maxDocumentBytes}}
            progress=${c.progress}
            failure=${c.failure}
            onSubmit=${R}
            onCancel=${()=>z("view")}
            onAbort=${j}
          />`:a`<${G} label="Preparando el formulario" />`:S&&(ee=a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota"><code>${S.id}</code></p>
      <${Ac} entry=${S} />
      <section class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="documento-versiones">
        <${D} level=${2} id="documento-versiones">Versiones<//>
        ${p.error?a`<${P} ...${p.error} onRetry=${p.reload} />`:null}
        ${p.data?a`<${Dc}
                versions=${p.data.versiones}
                downloading=${F.busy?u:void 0}
                onDownload=${F.run}
                onRestore=${n?k:void 0}
              />`:p.loading?a`<${G} label="Cargando las versiones" />`:null}
      </section>`);let ae=S&&w&&s==="view"?a`<${y} busy=${F.busy&&u==="vigente"} onClick=${()=>F.run(void 0)}>Descargar<//>
          ${n?a`<${y} variant="secondary" onClick=${()=>z("version")}>Nueva versión<//>
                  <${W} to=${`/entradas/${o}`} variant="secondary">Editar la ficha<//>`:null}`:null,ne=S?String(S.frontmatter.titulo??o):o;return a`<${X} title=${s==="version"?`Nueva versión de ${ne}`:ne} actions=${ae}>
    ${i.error?a`<${P} ...${i.error} onRetry=${i.reload} />`:null}
    ${ee}
    <${Ce}
      id="documento-restaurar"
      open=${g!==null}
      title="¿Volver a esta versión?"
      description=${g?`El documento vuelve a la versión ${g.version} (${Y(g.fecha)}) con su archivo, ${g.archivo}. Es un cambio nuevo: el historial conserva todo.`:""}
      confirmLabel="Restaurar"
      busy=${T.busy}
      onConfirm=${O}
      onCancel=${()=>b(null)}
    >
      <${E} id="documento-restaurar-motivo" label="Motivo" error=${_}>
        <${se}
          id="documento-restaurar-motivo"
          value=${x}
          onInput=${M=>{v(M),C("")}}
          rows=${3}
          maxLength=${co}
          invalid=${!!_}
          describedBy=${_?"documento-restaurar-motivo-error":void 0}
          required
        />
      <//>
    <//>
  <//>`}function Po(e,o,r,t){K(()=>{if(e===void 0)return;let n=sp(o,r,e);n!==o&&t(n)},[e,o])}var Fa=new Map;function To(e,o,r){let[t,n]=h(()=>{let s=Fa.has(e)?Fa.get(e):o;if(!r)return s;let l=r(s);return Fa.set(e,l),l});return[t,s=>{Fa.set(e,s),n(s)}]}var za=50,ru=200,ou={proyecto:"",modulo:"",q:"",orden:""},tu=["proyecto","modulo","q","orden"],ih=[{value:"",label:"Lo más reciente primero"},{value:"antiguo",label:"Lo más antiguo primero"}];function sh(e,o){let r=new URLSearchParams({limit:String(za),orden:e.orden==="antiguo"?"antiguo":"reciente"});return o&&r.set("cursor",String(o)),e.proyecto&&r.set("project",e.proyecto),e.modulo&&r.set("modulo",e.modulo),e.q.trim()&&r.set("q",e.q.trim()),`/documents?${r}`}function lh(e){let o=Ge.test(e.proyecto??"")?e.proyecto??"":"",r={proyecto:o,modulo:o&&Ue.test(e.modulo??"")?e.modulo??"":"",q:(e.q??"").trim().slice(0,ru),orden:e.orden==="antiguo"?"antiguo":""};return tu.some(t=>r[t])?r:void 0}function dh(e){let o={};for(let r of tu)e[r]&&(o[r]=e[r]);return o}function au({params:e={}}){let[o,r]=To("documentos",{filters:ou,offset:0},g=>{let b=lh(e);return b?{filters:b,offset:0}:g}),{filters:t}=o,[n,i]=h(t.q),s=B("/projects"),l=B(Ge.test(t.proyecto)?`/projects/${t.proyecto}/modules`:null),p=B(sh(t,o.offset));Po(p.data?.total,o.offset,za,g=>r({filters:t,offset:g}));let d=g=>{r({filters:g,offset:0}),Vt("/documentos",dh(g))},c=g=>{g.preventDefault(),d({...t,q:n.trim()})},m=()=>{i(""),d(ou)},f=t.proyecto&&!l.loading?l.data??[]:[],u=[{value:"",label:t.proyecto?l.loading?"Cargando los módulos…":"Todos":"Elija un proyecto"},...f.map(g=>({value:g.id,label:`${g.codigo_modulo??g.id} · ${g.titulo}`}))],$=a`<${W} to=${Ao("/documentos/nuevo",{proyecto:t.proyecto,modulo:t.modulo})} variant="primary">Registrar documento<//>`;return a`<${X}
    help=${Fe("/documentos")} title="Documentos" actions=${$}>
    <form class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="search" aria-label="Buscar documentos" onSubmit=${c}>
      <${E} id="documentos-q" label="Buscar" hint="Palabras del título, del nombre del archivo o del resumen.">
        <${q}
          id="documentos-q"
          type="search"
          value=${n}
          onInput=${i}
          placeholder="manual de cobranza"
          maxLength=${ru}
          autocomplete="off"
          describedBy="documentos-q-hint"
        />
      <//>
      <${E} id="documentos-proyecto" label="Proyecto">
        <${V}
          id="documentos-proyecto"
          value=${t.proyecto}
          onChange=${g=>d({...t,proyecto:g,modulo:""})}
          options=${$o(s.data,"Todos")}
        />
      <//>
      <${E} id="documentos-modulo" label="Módulo">
        <${V}
          id="documentos-modulo"
          value=${t.modulo}
          onChange=${g=>d({...t,modulo:g})}
          options=${u}
          disabled=${!t.proyecto||l.loading}
        />
      <//>
      <${E} id="documentos-orden" label="Orden" wide>
        <${V} id="documentos-orden" value=${t.orden} onChange=${g=>d({...t,orden:g})} options=${ih} />
      <//>
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${y} type="submit">Buscar<//>
        <${y} variant="secondary" disabled=${!Object.values(t).some(Boolean)&&!n} onClick=${m}>Quitar los filtros<//>
      </div>
    </form>
    ${s.error?a`<${P} ...${s.error} onRetry=${s.reload} />`:null}
    ${l.error?a`<${P} ...${l.error} onRetry=${l.reload} />`:null}
    ${p.error?a`<${P} ...${p.error} onRetry=${p.reload} />`:null}
    ${p.data?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${Q(p.data.total,"documento","documentos")}</p>
            <${qa} documents=${p.data.documentos} />
            ${p.data.total>za?a`<${po}
                    offset=${o.offset}
                    limit=${za}
                    total=${p.data.total}
                    busy=${p.loading}
                    onChange=${g=>r({filters:t,offset:g})}
                  />`:null}`:p.loading?a`<${G} label="Cargando los documentos" />`:null}
  <//>`}var ph={verificada:{tone:"ok",label:"Verificada"},"sin-verificar":{tone:"warn",label:"Sin verificar"},devuelta:{tone:"danger",label:"Devuelta"},catalogo:{tone:"info",label:"Catálogo"},referencia:{tone:"neutral",label:"Referencia"}};function nu({value:e}){let o=typeof e=="string"?ph[e]:void 0;return o?a`<${J} tone=${o.tone} dot>${o.label}<//>`:typeof e=="string"&&e?e:"—"}var ch=[{key:"entrada",label:"Entrada",render:e=>a`<${He} mark=${a`<${So} type=${e.tipo} />`} to=${`/entradas/${e.id}`} title=${e.titulo} id=${e.id} detail=${e.fragmento} />`},{key:"tipo",label:"Tipo",nowrap:!0,render:e=>Ve(e.tipo)},{key:"proyecto",label:"Proyecto",nowrap:!0,render:e=>e.proyecto??"—"},{key:"estado",label:"Estado",nowrap:!0,render:e=>a`<${wo} value=${e.estado} />`},{key:"verificacion",label:"Verificación",nowrap:!0,render:e=>a`<${Co} value=${e.verificacion} />`},{key:"actualizado",label:"Actualizada",nowrap:!0,render:e=>qe(e.actualizado)}],uh={key:"confianza",label:"Confianza",nowrap:!0,render:e=>a`<${nu} value=${e.confianza} />`};function ft({entries:e,caption:o="Entradas",empty:r="No hay entradas con esos filtros.",verification:t=!0,confidence:n=!1,action:i}){let s=ch.filter(l=>t||l.key!=="verificacion").map(l=>n&&l.key==="verificacion"?uh:l);return i&&s.push({key:"accion",label:i.label,nowrap:!0,render:i.render}),a`<${pe} caption=${o} columns=${s} rows=${e} rowKey=${l=>l.id} empty=${r} />`}var mh="Cargando las entradas…";function fh(e,o,r){return r?o<=e?Q(e,"resultado","resultados"):`${e?`${Q(e,"resultado","resultados")} con todas las palabras y`:"Ningún resultado con todas las palabras;"} ${o-e} con la mayoría de ellas`:Q(e,"entrada","entradas")}function iu({data:e,loading:o,searching:r,offset:t,limit:n,onPage:i}){if(!e)return o?a`<${G} label="Cargando las entradas" />`:null;let s=e.results??e.entries??[],l=fh(e.total,s.length,r);return a`<div class="group/results group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-busy=${o?"true":void 0}>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${o?mh:l}</p>
    <${ft} entries=${s} confidence=${r} />
    ${e.total>n?a`<${po} offset=${t} limit=${n} total=${e.total} busy=${o} onChange=${i} />`:null}
  </div>`}var su={value:"*",label:"Todos, también las tablas"},Or={q:"",proyecto:"",familia:"",tipo:"",excluir:"",modulo:"",estado:"",etiqueta:"",desde:"",orden:"",verificacion:"",autor:""},lu=["vigente","borrador","obsoleto","archivado","reportado","en-analisis","resuelto","descartado","propuesta","aceptada","reemplazada","rechazada"],du=[{value:"",label:"Actualizadas primero"},{value:"creado",label:"Creadas primero"},{value:"titulo",label:"Por título"}],Ua=[{value:"fix,funcionalidad,opcion-nueva",label:"Cambios (fix, funcionalidad y opción nueva)"},{value:"fix,funcionalidad,decision,conocimiento,opcion-nueva,arquitectura",label:"Conocimiento (todos sus tipos)"},{value:"proyecto,modulo,opcion,documento",label:"Catálogo (proyecto, módulo, opción y documento)"}],pu=/^\d{4}-\d{2}-\d{2}$/,cu=Object.keys(Or);function uu(e,o,r=[]){let t={...Or,...e},n=new URLSearchParams({limit:String(50)});o&&n.set("cursor",String(o)),t.proyecto&&n.set("project",t.proyecto),t.familia&&n.set("familia",t.familia);let i=t.tipo.split(",");t.tipo?t.tipo!=="*"&&n.set("tipo",t.excluir&&r.length?r.filter(l=>!i.includes(l)).join(","):t.tipo):n.set("excluir_tipo","tabla"),t.modulo&&n.set("modulo",t.modulo),t.estado&&n.set("estado",t.estado),t.etiqueta.trim()&&n.set("tags",t.etiqueta.trim());let s=t.q.trim();return s?(n.set("q",s),`/entries/search?${n}`):(t.verificacion&&n.set("verificacion",t.verificacion),t.autor.trim()&&n.set("autor",t.autor.trim()),pu.test(t.desde)&&n.set("actualizado_desde",t.desde),t.orden&&n.set("orden",t.orden),`/entries?${n}`)}function mu(e){let o={};for(let r of cu)e[r]&&(o[r]=e[r]);return o}function fu(e){let o=cu.filter(r=>typeof e[r]=="string"&&e[r]!=="");if(o.length)return{...Or,...Object.fromEntries(o.map(r=>[r,e[r]]))}}function gu(e){return e.desde&&!pu.test(e.desde)?{desde:"Escriba la fecha como AAAA-MM-DD."}:{}}function bu(e){return!!(e.modulo||e.excluir||e.familia||e.autor||e.verificacion||e.etiqueta||e.desde||e.orden)}var gh=[{value:"",label:"Todas"},{value:"pendiente",label:"Pendientes (como la cola)"},{value:"verificado",label:"Verificadas"},{value:"devuelta",label:"Devueltas a su autor"},{value:"no-verificable",label:"No verificables"}],bh=[{value:"",label:"Todos"},...lu.map(e=>({value:e,label:e}))];function $h(e){return Object.values(e).some(Boolean)}var hu="Escriba al menos 2 caracteres, o deje el campo vacío para ver la lista.";function vh(e,o,r={}){let t=o?.trim()??"",n=fu({...r,q:t.length>=2?t:""});return n?{filters:n,offset:0}:e}function _u({params:e={}}){let[o,r]=To("entradas",{filters:Or,offset:0},w=>vh(w,e.q,e)),t=(e.q?.trim()??"").length===1,[n,i]=h({q:t?e.q?.trim()??"":o.filters.q,autor:o.filters.autor,etiqueta:o.filters.etiqueta,desde:o.filters.desde}),[s,l]=h(t?{q:hu}:{}),p=B("/projects"),d=B("/config"),{filters:c}=o,m=B(c.proyecto?`/projects/${c.proyecto}/modules`:null),f=B(uu(c,o.offset,d.data?.tipos??[]));Po(f.data?.total,o.offset,50,w=>r({filters:c,offset:w}));let u=w=>{r({filters:w,offset:0}),Vt("/entradas",mu(w))},$=(w,z)=>{i({...n,[w]:z}),l({...s,[w]:""})},g=w=>{w.preventDefault();let z={...c,q:n.q.trim(),autor:n.autor.trim(),etiqueta:n.etiqueta.trim(),desde:n.desde.trim()},A={...gu(z),...z.q.length===1?{q:hu}:{}};l(A),!Object.values(A).some(Boolean)&&(u(z),f.reload())},b=()=>{i({q:"",autor:"",etiqueta:"",desde:""}),l({}),u(Or)},x=ja(p.data??[]),v=c.q!=="",_=[{value:"",label:c.proyecto?"Todos":"Elija un proyecto"},...(m.data??[]).map(w=>({value:w.id,label:`${w.codigo_modulo??w.id} · ${w.titulo}`}))],C=a`<${W} to="/entradas/eliminadas" variant="secondary">Eliminadas<//>
    <${W} to=${Ao("/entradas/nueva",{proyecto:c.proyecto})} variant="primary">Nueva entrada<//>`,S=(w,z=!1)=>[s[w]?`entradas-${w}-error`:"",z?"entradas-nota":""].filter(Boolean).join(" ")||void 0;return a`<${X}
    help=${Fe("/entradas")} title="Entradas" actions=${C}>
    <form class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="search" aria-label="Buscar entradas" onSubmit=${g}>
      <${E} id="entradas-q" label="Buscar" error=${s.q} wide>
        <${q}
          id="entradas-q"
          type="search"
          value=${n.q}
          onInput=${w=>$("q",w)}
          placeholder="cobro duplicado"
          maxLength=${500}
          autocomplete="off"
          invalid=${!!s.q}
          describedBy=${S("q",!0)}
        />
      <//>
      <${E} id="entradas-proyecto" label="Proyecto">
        <${V}
          id="entradas-proyecto"
          value=${c.proyecto}
          onChange=${w=>u({...c,proyecto:w,familia:"",modulo:""})}
          options=${$o(p.data,"Todos")}
        />
      <//>
      <${E} id="entradas-tipo" label="Tipo" wide>
        <${V}
          id="entradas-tipo"
          value=${c.tipo}
          onChange=${w=>u({...c,tipo:w,excluir:w&&w!=="*"?c.excluir:""})}
          options=${[...Ma(d.data?.tipos,"Todos menos las tablas del mapa"),su,...Ua]}
        />
      <//>
      <${E} id="entradas-estado" label="Estado">
        <${V} id="entradas-estado" value=${c.estado} onChange=${w=>u({...c,estado:w})} options=${bh} />
      <//>
      <div class="flex flex-wrap items-center gap-x-4 gap-y-3 [grid-column:1_/_-1]">
      <details class="open:basis-full [&>div]:grid [&>div]:items-start [&>div]:gap-3 [&>summary]:w-fit [&>div]:mt-3 [&>summary]:text-nota [&>summary]:font-medium [&>summary]:text-accion [&>div]:animate-cae [&>div]:[grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))]" open=${bu(c)}>
        <summary>Más filtros: módulo, familia, autor, verificación, etiqueta, fecha y orden</summary>
        <div>
          <${E} id="entradas-modulo" label="Módulo">
            <${V}
              id="entradas-modulo"
              value=${c.modulo}
              onChange=${w=>u({...c,modulo:w})}
              options=${_}
              disabled=${!c.proyecto}
            />
          <//>
          <div class="flex items-center min-h-8.5 self-end">
            <${Me}
              id="entradas-excluir"
              checked=${c.excluir==="1"}
              disabled=${!c.tipo||c.tipo==="*"}
              onChange=${w=>u({...c,excluir:w?"1":""})}
              label="Todos menos el tipo elegido"
            />
          </div>
          ${x.length?a`<${E} id="entradas-familia" label="Familia" hint="Todos los proyectos de la familia, como los forks de un mismo producto.">
                  <${V}
                    id="entradas-familia"
                    value=${c.familia??""}
                    onChange=${w=>u({...c,familia:w,proyecto:"",modulo:""})}
                    options=${[{value:"",label:"Todas"},...x.map(w=>({value:w,label:w}))]}
                    describedBy="entradas-familia-hint"
                  />
                <//>`:null}
          <${E} id="entradas-autor" label="Autor">
            <${q}
              id="entradas-autor"
              value=${v?"":n.autor}
              onInput=${w=>$("autor",w)}
              placeholder="Su usuario, como jojeda"
              maxLength=${100}
              autocomplete="off"
              describedBy="entradas-nota"
              disabled=${v}
            />
          <//>
          <${E} id="entradas-verificacion" label="Verificación">
            <${V}
              id="entradas-verificacion"
              value=${v?"":c.verificacion}
              onChange=${w=>u({...c,verificacion:w})}
              options=${gh}
              describedBy="entradas-nota"
              disabled=${v}
            />
          <//>
          <${E} id="entradas-etiqueta" label="Etiqueta" error=${s.etiqueta}>
            <${q}
              id="entradas-etiqueta"
              value=${n.etiqueta}
              onInput=${w=>$("etiqueta",w)}
              placeholder="cobranza"
              maxLength=${60}
              autocomplete="off"
            />
          <//>
          <${E} id="entradas-desde" label="Actualizadas desde" error=${s.desde}>
            <${q}
              id="entradas-desde"
              value=${n.desde}
              onInput=${w=>$("desde",w)}
              placeholder="AAAA-MM-DD"
              maxLength=${10}
              autocomplete="off"
              invalid=${!!s.desde}
              describedBy=${S("desde",!0)}
              disabled=${v}
            />
          <//>
          <${E} id="entradas-orden" label="Orden">
            <${V}
              id="entradas-orden"
              value=${v?"":c.orden}
              onChange=${w=>u({...c,orden:w})}
              options=${du}
              describedBy="entradas-nota"
              disabled=${v}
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
        <${y} type="submit">Buscar<//>
        <${y} variant="secondary" disabled=${!$h(c)&&!n.q&&!n.autor&&!n.etiqueta&&!n.desde} onClick=${b}>Quitar los filtros<//>
      </span>
      </div>
    </form>
    ${p.error?a`<${P} ...${p.error} onRetry=${p.reload} />`:null}
    ${d.error?a`<${P} ...${d.error} onRetry=${d.reload} />`:null}
    ${f.error?a`<${P} ...${f.error} onRetry=${f.reload} />`:null}
    <${iu}
      data=${f.data}
      loading=${f.loading}
      searching=${v}
      offset=${o.offset}
      limit=${50}
      onPage=${w=>r({filters:c,offset:w})}
    />
  <//>`}function yu({rows:e,onRestore:o}){let r=[{key:"entrada",label:"Entrada",render:t=>a`<strong>${t.titulo}</strong><br /><code>${t.id}</code>`},{key:"tipo",label:"Tipo",nowrap:!0,render:t=>Ve(t.tipo)},{key:"eliminada",label:"Eliminada",nowrap:!0,render:t=>a`${Y(t.eliminada_en)}<br /><span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${t.eliminada_por}</span>`},{key:"motivo",label:"Motivo",render:t=>a`${t.motivo??"—"}${t.propuesta?a`<br /><${W} to=${`/propuestas/${t.propuesta}`}>${t.propuesta}<//>`:null}`},...o?[{key:"accion",label:"Acción",nowrap:!0,render:t=>a`<${y} variant="secondary" size="sm" onClick=${()=>o(t)}>Restaurar<//>`}]:[]];return a`<${pe}
    caption="Entradas eliminadas"
    columns=${r}
    rows=${e}
    rowKey=${t=>t.id}
    empty="No hay entradas eliminadas en estas páginas."
  />`}var hh=20,Ci=500;function xu({params:e={}}){let o=Te(),r=_e(o?.user.role??"","admin"),[t,n]=h(e.proyecto??""),[i,s]=h({key:"",rows:[],next:void 0}),[l,p]=h(null),[d,c]=h(""),[m,f]=h(""),u=he(),$=B("/projects"),g=`/entries/deleted?${new URLSearchParams({limit:String(hh),...t?{project:t}:{}})}`,b=B(g),x=`${g}@${b.data?.results[0]?.commit??""}`,v=i.key===x?i:{key:x,rows:[],next:b.data?.next_cursor},_=te(async()=>{if(!v.next)return;let A=await N.get(`${g}&cursor=${v.next}`);s({key:x,rows:[...v.rows,...A.results],next:A.next_cursor})}),C=te(async A=>{let F=await N.post(`/entries/${A.id}/restore`,{motivo:d.trim()});H({kind:"ok",title:`${A.id} restaurada`,detail:`Commit ${de(F.commit??"")}`}),s({key:"",rows:[],next:void 0}),b.reload()}),S=A=>{c(""),f(""),p(A)},w=async()=>{if(!l)return;let A=d.trim();if(A.length<5||A.length>Ci){f(`Explique el motivo en 5 a ${Ci} caracteres: queda en el historial.`),u("eliminada-motivo");return}await C.run(l),p(null)},z=b.data?[...b.data.results,...v.rows]:[];return a`<${X} title="Entradas eliminadas">
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Lo que se eliminó de la base, de lo más reciente a lo más antiguo, con quién lo eliminó, cuándo y el motivo de la propuesta que lo hizo. ${r?"Restaurar devuelve la entrada como estaba antes de eliminarse; un documento vuelve con su archivo.":"Restaurar lo hace el administrador."}
    </p>
    <div class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${E} id="eliminadas-proyecto" label="Proyecto">
        <${V} id="eliminadas-proyecto" value=${t} onChange=${n} options=${$o($.data,"Todos")} />
      <//>
    </div>
    ${b.error?a`<${P} ...${b.error} onRetry=${b.reload} />`:null}
    ${b.data?a`<${yu} rows=${z} onRestore=${r?S:void 0} />`:b.loading?a`<${G} label="Cargando lo eliminado" />`:null}
    ${v.next?a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${y} variant="secondary" busy=${_.busy} onClick=${()=>_.run()}>Ver más<//></div>`:null}
    <${Ce}
      id="restaurar-eliminada"
      open=${l!==null}
      title=${l?`¿Restaurar ${l.id}?`:""}
      description="Vuelve como estaba antes de eliminarse, en su lugar de siempre. Es un cambio nuevo: el historial conserva todo."
      confirmLabel="Restaurar"
      busy=${C.busy}
      onConfirm=${w}
      onCancel=${()=>p(null)}
    >
      <${E} id="eliminada-motivo" label="Motivo" error=${m}>
        <${se}
          id="eliminada-motivo"
          value=${d}
          onInput=${A=>{c(A),f("")}}
          rows=${3}
          maxLength=${Ci}
          invalid=${!!m}
          describedBy=${m?"eliminada-motivo-error":void 0}
          required
        />
      <//>
    <//>
  <//>`}var wu=5,Va=120,ku=30,Eu={fix:"estado_cambio",funcionalidad:"estado_cambio",decision:"estado_decision"},qr={estado_cambio:["reportado","en-analisis","resuelto","descartado"],estado_decision:["propuesta","aceptada","reemplazada","rechazada"]},_h={repositorio:"Escriba la URL del repositorio: un cambio resuelto lleva su evidencia.",rama:"Escriba la rama en la que está el commit.",commits:"Escriba al menos un commit, uno por línea; sin un commit subido, el estado real es en-analisis."},Tu=["fix","funcionalidad","opcion-nueva"],yh={conocimiento:{subtipo:"hallazgo"}};function Ru(e){return e.filter(o=>o!=="modulo")}function Ha(e){return{modulo:e==="opcion"?"required":e==="opcion-nueva"?"none":"optional",...Eu[e]?{estado:Eu[e]}:{},afecta:Tu.includes(e),opcion:e==="opcion-nueva"}}function bt(e){return Zt(e,{confidencialidad:"interna",...yh[e]??{}}).filter(o=>!oi.includes(o.name))}function Ti(e,o,r=""){return{proyecto:e,tipo:o,titulo:"",modulo:r,opcion:"",estado:"",afecta:Tu.includes(o)?r:"",relacionados:"",campos:Object.fromEntries(bt(o).map(t=>[t.name,ea(t)])),secciones:{},allow_similar:!1,parecida:"",distinta_porque:""}}function Au(e,o){let r=Ti(e.proyecto,o);return{...e,tipo:o,estado:r.estado,campos:r.campos}}function gt(e){return e.split(`
`).map(o=>o.trim()).filter(Boolean)}function Su(e){if(e.length>ku)return`Escriba hasta ${ku} IDs.`;let o=e.find(r=>!Ue.test(r));return o?`«${o}» no es el ID de una entrada: escriba uno por línea, como MOD-ERP-CXC.`:void 0}function Lu(e,{types:o,sections:r,maxBodyBytes:t,similar:n=[]}){let i={},s=Ha(e.tipo);Ge.test(e.proyecto)||(i.proyecto="Elija el proyecto."),o.includes(e.tipo)||(i.tipo="Elija el tipo de entrada.");let l=e.titulo.trim();(l.length<wu||l.length>Va)&&(i.titulo=`Escriba un título de ${wu} a ${Va} caracteres.`),s.modulo==="required"&&!e.modulo&&(i.modulo="Elija el módulo: una opción pertenece a uno.");let p=e.opcion.trim();if(s.opcion&&!(p.startsWith("OPC-")&&Ue.test(p))&&(i.opcion="Escriba el ID de la opción, como OPC-ERP-CXC-ANTICIPOS."),s.estado&&!qr[s.estado].includes(e.estado)&&(i.estado="Elija el estado."),s.estado==="estado_cambio"&&e.estado==="resuelto")for(let[u,$]of Object.entries(_h)){let g=e.campos[u];(typeof g!="string"||!g.trim())&&(i[u]=$)}let d=e.campos.rama;typeof d=="string"&&/\s/.test(d.trim())&&(i.rama="La rama se escribe sin espacios, como master o feature/cobros.");let c=gt(e.afecta),m=Su(c);m?i.afecta=m:s.afecta&&!c.length&&(i.afecta="Escriba al menos un módulo u opción que afecta, como MOD-ERP-CXC.");let f=Su(gt(e.relacionados));f&&(i.relacionados=f),Object.assign(i,oa(bt(e.tipo),e.campos));for(let u of r){let $=e.secciones[u]??"";if($.length>2e5||t!==void 0&&new TextEncoder().encode($).length>t){i.secciones=`«${u}» es demasiado larga: acórtela.`;break}}return Object.assign(i,xh(e,n)),i}var Cu=20;function xh(e,o){if(!e.allow_similar||!o.some(t=>t.motivos?.length))return{};let r=e.parecida??"";return r?r==="distinta"&&(e.distinta_porque??"").trim().length<Cu?{distinta_porque:`Diga por qué no es la misma: ${Cu} caracteres o más.`}:{}:{parecida:"Elija con cuál se relaciona, o diga que es distinta."}}function wh(e){let o=e.parecida??"";return o==="distinta"?{distinta_porque:(e.distinta_porque??"").trim()}:Ue.test(o)?{relacionada_con:o}:!0}function Ga(e){let o={incidencia:"misma incidencia",commits:"commits en común",titulo:"título parecido"};return(e??[]).map(r=>o[r]??r).join(", ")}function kh(e,o){if(typeof o=="boolean")return o||void 0;if(e.kind==="link")return Array.isArray(o)?o[0]:void 0;if(o===void 0||Array.isArray(o))return o;if(e.kind==="list"){let r=gt(o);return r.length?r:void 0}return o.trim()||void 0}function Ri(e,o){let r=Ha(e.tipo),t={};for(let l of bt(e.tipo)){let p=kh(l,e.campos[l.name]);p!==void 0&&(t[l.name]=p)}r.opcion&&(t.opcion=e.opcion.trim());let n=Object.fromEntries(o.flatMap(l=>e.secciones[l]?.trim()?[[l,e.secciones[l]]]:[])),i=gt(e.afecta),s=gt(e.relacionados);return{project:e.proyecto,tipo:e.tipo,titulo:e.titulo.trim(),...r.modulo!=="none"&&e.modulo?{modulo:e.modulo}:{},...r.estado?{estado:e.estado}:{},...i.length?{afecta:i}:{},...s.length?{relacionados:s}:{},...Object.keys(t).length?{campos:t}:{},...Object.keys(n).length?{secciones:n}:{},...e.allow_similar?{allow_similar:wh(e)}:{}}}function Pu(e,o,r){let{project:t,...n}=Ri(e,o);return{project:t,tipo_cambio:"crear",nueva_entrada:n,motivo:r.trim()}}function Ai(e){let[o="",r=""]=e.split(".");return o==="campos"&&r?r:o==="estado_cambio"||o==="estado_decision"?"estado":o}function Ka({label:e,items:o}){return o.length?a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <p class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">${e}</p>
    <ul class="grid gap-1 p-0 list-none">
      ${o.map(r=>{let t=Ga(r.motivos);return a`<li key=${r.id}><${Ie} id=${r.id} /> ${r.titulo}${t?a` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">(${t})</span>`:null}</li>`})}
    </ul>
  </div>`:null}var Eh={},Sh={query:"",results:void 0,busy:!1,onQuery:()=>{},onSearch:()=>{}},Ch={estado_cambio:"Lo que se sabe hoy: reportado (sin arreglo), en-analisis (en curso o sin probar), resuelto (con commit subido y pruebas: pide repositorio, rama y commits) o descartado. Verificada la marca una persona en la cola de verificación.",estado_decision:"Propuesta (en discusión), aceptada, reemplazada por otra o rechazada."},Mr=e=>["proyecto","tipo","titulo","modulo","opcion","estado","afecta","relacionados","parecida","distinta_porque"].includes(e)?`entrada-${e}`:`entrada-campo-${e}`;function Du({initial:e,draftKey:o,projects:r,modules:t,types:n,sectionsOf:i,maxBodyBytes:s,busy:l,error:p,fieldErrors:d=Eh,similar:c=[],search:m=Sh,onProjectChange:f,onSubmit:u,onCancel:$}){let[g,b]=xe(`${o}:valores`,e),[x,v]=xe(`${o}:seccion`,""),[_,C]=h({}),[S,w]=h(""),z=he();oo(JSON.stringify(g)!==JSON.stringify(e),br),K(()=>{Object.keys(d).length&&C(I=>({...I,...d}))},[d]);let A=Ha(g.tipo),F=g.tipo?bt(g.tipo):[],R=i[g.tipo]??[],j=R.includes(x)?x:R[0]??"",T=I=>C(L=>L[I]?{...L,[I]:void 0}:L),k=(I,L)=>{b(ke=>I==="tipo"?Au(ke,String(L)):{...ke,[I]:L}),T(I),I==="proyecto"&&(b(ke=>({...ke,modulo:""})),f(String(L)))},O=(I,L)=>{b(ke=>({...ke,campos:{...ke.campos,[I]:L}})),T(I)},ee=I=>{if(I.preventDefault(),l)return;let L=Lu(g,{types:n,sections:R,maxBodyBytes:s,similar:c});C(L);let ue=["parecida","distinta_porque","proyecto","tipo","titulo","modulo","opcion","estado","afecta","relacionados",...F.map(ie=>ie.name)].find(ie=>L[ie]);ue?z(Mr(ue)):L.secciones?z("entrada-seccion-contenido"):u(g)},ae=(I,L=!1)=>[L?`${Mr(I)}-hint`:"",_[I]?`${Mr(I)}-error`:""].filter(Boolean).join(" ")||void 0,ne=I=>{let L=Mr(I.name),ke=g.campos[I.name];if(I.kind==="boolean")return a`<${Me} key=${I.name} id=${L} checked=${ke===!0} onChange=${me=>O(I.name,me)} label=${I.label} />`;let ue=typeof ke=="string"?ke:"",ie=me=>O(I.name,me),Qe=!!_[I.name],uo;if(I.kind==="choice"){let me=(I.options??[]).map(oe=>({value:oe,label:oe||"(sin valor)"}));uo=a`<${V} id=${L} value=${ue} onChange=${ie} options=${me} invalid=${Qe} describedBy=${ae(I.name)} />`}else I.kind==="list"||I.kind==="longtext"?uo=a`<${se} id=${L} value=${ue} onInput=${ie} rows=${3} invalid=${Qe} describedBy=${ae(I.name,I.kind==="list")} />`:uo=a`<${q}
        id=${L}
        value=${ue}
        onInput=${ie}
        placeholder=${I.kind==="date"?"AAAA-MM-DD":void 0}
        autocomplete="off"
        invalid=${Qe}
        describedBy=${ae(I.name)}
      />`;let Do=I.value===void 0?`${I.label} (opcional)`:I.label;return a`<${E} key=${I.name} id=${L} label=${Do} hint=${I.kind==="list"?"Uno por línea.":void 0} error=${_[I.name]}>
      ${uo}
    <//>`},M=(I,L,ke)=>a`<${Ir}
    id=${Mr(I)}
    query=${S===I?m.query:""}
    results=${S===I?m.results:void 0}
    exclude=${L}
    busy=${S===I&&m.busy}
    placeholder="título o ID"
    invalid=${!!_[I]}
    describedBy=${ae(I,!0)}
    onQuery=${ue=>{w(I),m.onQuery(ue)}}
    onSearch=${()=>m.onSearch({...g.proyecto?{project:g.proyecto}:{},...I==="opcion"?{tipo:"opcion"}:{}})}
    onPick=${ke}
  />`,Z=(I,L,ke)=>{let ue=g[I].split(`
`).map(ie=>ie.trim()).filter(Boolean);return a`<${E} id=${Mr(I)} label=${ke?L:`${L} (opcional)`} hint="Búsquela por su título o su ID y elíjala." error=${_[I]}>
      ${M(I,ue,ie=>k(I,[...ue,ie].join(`
`)))}
      ${ue.length?a`<ul class="grid gap-1 p-0 list-none" aria-label=${L}>
              ${ue.map(ie=>a`<li key=${ie}>
                  <code>${ie}</code>
                  <${y} variant="ghost" size="sm" onClick=${()=>k(I,ue.filter(Qe=>Qe!==ie).join(`
`))}>Quitar<//>
                </li>`)}
            </ul>`:null}
    <//>`},ce=[{value:"",label:g.proyecto?t?A.modulo==="required"?"Elija el módulo":"Ninguno: es del proyecto":"Cargando los módulos…":"Elija primero el proyecto"},...(t??[]).map(I=>({value:I.id,label:`${I.codigo_modulo??I.id} · ${I.titulo}`}))],Le=I=>!!g.secciones[I]?.trim();return a`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${ee} noValidate>
    ${p?a`<${P} ...${p} />`:null}
    <${Ka} label="Entradas parecidas" items=${c} />
    ${c.length||g.allow_similar?a`<${Me}
            id="entrada-parecidas"
            checked=${g.allow_similar}
            onChange=${I=>k("allow_similar",I)}
            label="Crearla aunque haya entradas parecidas"
          />`:null}
    ${g.allow_similar&&c.length?a`<${E} id="entrada-parecida" label="Cómo se relaciona con las parecidas" error=${_.parecida}>
            <${V}
              id="entrada-parecida"
              value=${g.parecida??""}
              onChange=${I=>k("parecida",I)}
              options=${[{value:"",label:"Elija una"},...c.map(I=>({value:I.id,label:`Se relaciona con ${I.id}${I.motivos?.length?` (${Ga(I.motivos)})`:""}`})),{value:"distinta",label:"Es distinta de todas"}]}
              invalid=${!!_.parecida}
              describedBy=${ae("parecida")}
            />
          <//>`:null}
    ${g.allow_similar&&g.parecida==="distinta"?a`<${E} id="entrada-distinta_porque" label="Por qué no es la misma" hint="Queda en el historial de la entrada." error=${_.distinta_porque}>
            <${se}
              id="entrada-distinta_porque"
              value=${g.distinta_porque??""}
              onInput=${I=>k("distinta_porque",I)}
              rows=${2}
              invalid=${!!_.distinta_porque}
              describedBy=${ae("distinta_porque",!0)}
            />
          <//>`:null}
    <${E} id="entrada-proyecto" label="Proyecto" error=${_.proyecto}>
      <${V}
        id="entrada-proyecto"
        value=${g.proyecto}
        onChange=${I=>k("proyecto",I)}
        options=${[{value:"",label:"Elija el proyecto"},...r.map(I=>({value:I.codigo,label:`${I.codigo} · ${I.titulo}`}))]}
        invalid=${!!_.proyecto}
        describedBy=${ae("proyecto")}
      />
    <//>
    <${E} id="entrada-tipo" label="Tipo" error=${_.tipo}>
      <${V}
        id="entrada-tipo"
        value=${g.tipo}
        onChange=${I=>k("tipo",I)}
        options=${[...g.tipo?[]:[{value:"",label:"Elija el tipo"}],...n.map(I=>({value:I,label:Ve(I)}))]}
        invalid=${!!_.tipo}
        describedBy=${ae("tipo")}
      />
    <//>
    <${E} id="entrada-titulo" label="Título" error=${_.titulo}>
      <${q}
        id="entrada-titulo"
        value=${g.titulo}
        onInput=${I=>k("titulo",I)}
        maxLength=${Va}
        autocomplete="off"
        invalid=${!!_.titulo}
        describedBy=${ae("titulo")}
      />
    <//>
    ${g.tipo&&A.modulo!=="none"?a`<${E} id="entrada-modulo" label=${A.modulo==="required"?"Módulo":"Módulo (opcional)"} error=${_.modulo}>
            <${V}
              id="entrada-modulo"
              value=${g.modulo}
              onChange=${I=>k("modulo",I)}
              options=${ce}
              invalid=${!!_.modulo}
              describedBy=${ae("modulo")}
            />
          <//>`:null}
    ${A.opcion?a`<${E} id="entrada-opcion" label="Opción" hint="La opción que se agrega: búsquela y elíjala; la nota toma su módulo." error=${_.opcion}>
            ${M("opcion",g.opcion?[g.opcion]:[],I=>k("opcion",I))}
            ${g.opcion?a`<p>Elegida: <code>${g.opcion}</code> <${y} variant="ghost" size="sm" onClick=${()=>k("opcion","")}>Quitar<//></p>`:null}
          <//>`:null}
    ${A.estado?a`<${E} id="entrada-estado" label="Estado" hint=${Ch[A.estado]} error=${_.estado}>
            <${V}
              id="entrada-estado"
              value=${g.estado}
              onChange=${I=>k("estado",I)}
              options=${[{value:"",label:"Elija el estado"},...qr[A.estado].map(I=>({value:I,label:I}))]}
              invalid=${!!_.estado}
              describedBy=${ae("estado",!0)}
            />
          <//>`:null}
    ${g.tipo?Z("afecta","Afecta",A.afecta):null} ${g.tipo?Z("relacionados","Relacionados",!1):null}
    ${F.map(ne)}
    ${R.length?a`<fieldset class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo>
            <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">Secciones</legend>
            <${E} id="entrada-seccion" label="Sección" hint="Las que quedan vacías se completan después.">
              <${V}
                id="entrada-seccion"
                value=${j}
                onChange=${v}
                options=${R.map(I=>({value:I,label:Le(I)?`${I} (con texto)`:I}))}
                describedBy="entrada-seccion-hint"
              />
            <//>
            <${E} id="entrada-seccion-contenido" label=${`Contenido de «${j}»`} hint="En Markdown." error=${_.secciones}>
              <${se}
                key=${j}
                id="entrada-seccion-contenido"
                value=${g.secciones[j]??""}
                onInput=${I=>{b(L=>({...L,secciones:{...L.secciones,[j]:I}})),T("secciones")}}
                rows=${10}
                code
                invalid=${!!_.secciones}
                describedBy=${["entrada-seccion-contenido-hint",_.secciones?"entrada-seccion-contenido-error":""].filter(Boolean).join(" ")}
              />
            <//>
          </fieldset>`:null}
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${y} type="submit" busy=${l}>Crear la entrada<//>
      <${y} variant="secondary" disabled=${l} onClick=${$}>Cancelar<//>
    </div>
  </form>`}var Th={crear:"Crear una entrada",eliminar:"Eliminar la entrada",archivar:"Archivar la entrada",reemplazar_cuerpo:"Reemplazar el contenido",renombrar:"Renombrar",mover:"Mover a otro módulo",cambiar_campos:"Cambiar campos",retirar:"Retirar la entrada",reactivar:"Reactivar la entrada",marcar_restringida:"Restringir o quitar la restricción",otro:"Otro cambio (de antes)"},vr=[{name:"datos_personales",label:"Datos personales"},{name:"datos_pago",label:"Datos de pago"},{name:"toca_autenticacion",label:"Toca la autenticación"},{name:"toca_multitenencia",label:"Toca la multitenencia"}],Rh=["obsoleto","archivado"];function rr(e){return Th[String(e)]??String(e??"—")}var Ah=/````markdown\n([\s\S]*?)\n````/,qu=/````json\n([\s\S]*?)\n````/,Iu=3,Qa=2e3,$t=5,or=2e3,Bu=5,Wa=120;function Mu(e){let o=Ah.exec(e);return o?`${(o[1]??"").trim()}
`:void 0}function Nu(e){let o=qu.exec(e);if(o)try{let r=JSON.parse(o[1]??"");return r&&typeof r=="object"&&typeof r.tipo=="string"&&typeof r.titulo=="string"?r:void 0}catch{return}}function Pi(e,o){return so(e.solicitante)===`USR-${o}`}function ju(e){let o=qu.exec(e);if(o)try{let r=JSON.parse(o[1]??"");return Array.isArray(r)&&r.length>0&&r.every(n=>n?.op==="set_field"||n?.op==="add_relation")?r:void 0}catch{return}}function Fu(e){if(!e)return"La versión que vio la propuesta ya no está en el historial de la entrada.";let o=[...e.cuerpo?["el contenido"]:[],...e.campos.length?[`${e.campos.length===1?"el campo":"los campos"} ${e.campos.map(We).join(", ")}`]:[]];return o.length?`Cambió ${o.join(" y ")}.`:"Cambió el archivo de la entrada."}function zu(e){return e.vigencia?.al_dia===!1}function Uu(e,o){return _e(o.role,"revisor")||Pi(e,o.user)}function Vu(e){let o=e.trim().length;return o>=Iu&&o<=Qa?void 0:`Explique la decisión en ${Iu} a ${Qa} caracteres: queda en la propuesta.`}var Lh=4e6;function Hu(e,o){let r=e.replace(/\n$/,"").split(`
`),t=o.replace(/\n$/,"").split(`
`),n="@@ contenido actual → contenido propuesto @@";if(r.length*t.length>Lh)return[n,...r.map(c=>`-${c}`),...t.map(c=>`+${c}`)].join(`
`);let i=t.length+1,s=new Uint32Array((r.length+1)*i);for(let c=r.length-1;c>=0;c--)for(let m=t.length-1;m>=0;m--)s[c*i+m]=r[c]===t[m]?(s[(c+1)*i+m+1]??0)+1:Math.max(s[(c+1)*i+m]??0,s[c*i+m+1]??0);let l=[n],p=0,d=0;for(;p<r.length&&d<t.length;)r[p]===t[d]?(l.push(` ${r[p++]}`),d++):(s[(p+1)*i+d]??0)>=(s[p*i+d+1]??0)?l.push(`-${r[p++]}`):l.push(`+${t[d++]}`);for(;p<r.length;)l.push(`-${r[p++]}`);for(;d<t.length;)l.push(`+${t[d++]}`);return l.join(`
`)}var Gu=["renombrar","mover","retirar","reactivar","archivar","marcar_restringida","eliminar","reemplazar_cuerpo","cambiar_campos"],Ou=["proyecto","indice","usuario","propuesta"],Ph=["indice","usuario","propuesta","documento"];function Ku(e,o,r=!1,t=0){let n=String(e.tipo??"");if(Ou.includes(n)&&!_e(o,"admin"))return[];let i=Rh.includes(String(e.estado??""));return Gu.filter(s=>s==="archivar"||s==="retirar"?!i:s==="reactivar"?i:s==="mover"?n!=="modulo"&&!Ou.includes(n):s==="reemplazar_cuerpo"?!r:s==="eliminar"?t===0:s==="cambiar_campos"?!Ph.includes(n)||_e(o,"admin"):!0)}function Qu(e){let o=e.confidencialidad;return o!==void 0&&o!=="interna"||vr.some(r=>e[r.name]===!0)}function Wu(e,o){if(e==="proponer_renombrar")return"renombrar";if(e==="proponer_mover")return"mover";if(e==="proponer_archivar")return"archivar";if(e==="proponer_retirar")return"retirar";if(e==="proponer_reactivar")return"reactivar";if(e==="proponer_restringir")return"marcar_restringida";if(e==="proponer")return o.some(r=>r.op==="replace_section")?"reemplazar_cuerpo":"cambiar_campos"}var Dh={tipo:"",nuevo_titulo:"",destino_modulo:"",contenido_propuesto:"",operaciones:[],reemplazada_por:"",restringida:!1,cumplimiento:[],motivo:""};function Nr(e,o){return{...Dh,tipo:e,...Ya(o)}}function Yu(e,o){return{...Nr("retirar",e),reemplazada_por:o}}function Ya(e){return{restringida:e.confidencialidad==="restringida",cumplimiento:vr.filter(o=>e[o.name]===!0).map(o=>o.name)}}function Di(e,o,r,t={}){let n={...Nr(e,t),motivo:o.motivo};for(let i of o.operaciones){if(i.op!=="set_field")continue;if(i.campo==="titulo"&&typeof i.valor=="string"&&(n.nuevo_titulo=i.valor),i.campo==="modulo"&&typeof i.valor=="string"){let l=so(i.valor)??i.valor;Ue.test(l)&&(n.destino_modulo=l)}e==="marcar_restringida"&&i.campo==="confidencialidad"&&(n.restringida=i.valor==="restringida");let s=vr.find(l=>l.name===i.campo);e==="marcar_restringida"&&s&&(n.cumplimiento=[...n.cumplimiento.filter(l=>l!==s.name),...i.valor===!0?[s.name]:[]])}return e==="reemplazar_cuerpo"&&(n.contenido_propuesto=Zl(r,o.operaciones)),e==="cambiar_campos"&&(n.operaciones=o.operaciones.filter(i=>i.op==="set_field"||i.op==="add_relation")),n}function Li(e){return e==null||e===""?"(sin valor)":Array.isArray(e)?e.map(o=>so(o)??String(o)).join(", "):so(e)??String(e)}function Xa(e,o){return e.flatMap(r=>r.op==="set_field"?[{field:We(r.campo),...o?{before:Li(o[r.campo])}:{},after:Li(r.valor)}]:r.op==="add_relation"?[{field:We(r.campo),...o?{before:Li(o[r.campo])}:{},after:`agregar ${r.destino_id}`}]:[])}function Xu(e,o){let r={},t=e.motivo.trim();if((t.length<$t||t.length>or)&&(r.motivo=`Explique el motivo en ${$t} a ${or} caracteres: lo lee quien revisa la propuesta.`),Gu.includes(e.tipo)||(r.tipo="Elija el tipo de cambio."),e.tipo==="renombrar"){let n=e.nuevo_titulo.trim();n.length<Bu||n.length>Wa?r.nuevo_titulo=`Escriba el título nuevo, de ${Bu} a ${Wa} caracteres.`:n===o.title&&(r.nuevo_titulo="Es el título actual: escriba el nuevo.")}if(e.tipo==="mover"&&(e.destino_modulo?e.destino_modulo===o.module&&(r.destino_modulo="La entrada ya está en ese módulo."):r.destino_modulo="Elija el módulo de destino."),e.tipo==="reemplazar_cuerpo"){let n=e.contenido_propuesto.trim();n?e.contenido_propuesto.length>2e5?r.contenido_propuesto=`Supera ${2e5.toLocaleString("es")} caracteres.`:n===o.body.trim()&&(r.contenido_propuesto="Es el contenido actual: cámbielo antes de proponerlo."):r.contenido_propuesto="Escriba el contenido que propone."}if(e.tipo==="cambiar_campos"&&e.operaciones.length===0&&(r.operaciones="No hay cambios de campos: hágalos con «Proponer un cambio de campos», en la entrada."),e.tipo==="retirar"&&e.reemplazada_por&&(Ue.test(e.reemplazada_por)?e.reemplazada_por===o.id&&(r.reemplazada_por="Una entrada no se reemplaza a sí misma."):r.reemplazada_por="Elija la entrada que la reemplaza, o deje el campo vacío."),e.tipo==="marcar_restringida"){let n=Ya(o.frontmatter);n.restringida===e.restringida&&[...n.cumplimiento].sort().join()===[...e.cumplimiento].sort().join()&&(r.restringida="La entrada ya está así: cambie la restricción o las banderas antes de proponerlo.")}return r}function Ju(e,o){return{id:o.id,tipo_cambio:e.tipo,expected_version:o.version,motivo:e.motivo.trim(),...e.tipo==="renombrar"?{nuevo_titulo:e.nuevo_titulo.trim()}:{},...e.tipo==="mover"?{destino_modulo:e.destino_modulo}:{},...e.tipo==="reemplazar_cuerpo"?{contenido_propuesto:e.contenido_propuesto}:{},...e.tipo==="cambiar_campos"?{operaciones:e.operaciones}:{},...e.tipo==="retirar"&&e.reemplazada_por?{reemplazada_por:e.reemplazada_por}:{},...e.tipo==="marcar_restringida"?{restringida:e.restringida,cumplimiento:e.cumplimiento}:{}}}function vt(e=8){let[o,r]=h(""),[t,n]=h(void 0),i=te(async(s={})=>{let l=await N.get(`/entries/search?${new URLSearchParams({q:o.trim(),limit:String(e),...s})}`);n(l.results)});return{query:o,results:t,busy:i.busy,onQuery:s=>{r(s),n(void 0)},onSearch:s=>{o.trim().length>=2&&i.run(s)}}}var Zu="entrada-nueva";function Ih(e,o){if(!(e instanceof le))return o;let r={};for(let[n,i]of Object.entries(o.fields))r[Ai(n)]??=i;let t=e.details;if(e.code==="VALIDATION_FAILED"&&Array.isArray(t?.problemas))for(let n of t.problemas)typeof n?.field=="string"&&typeof n.message=="string"&&(r[Ai(n.field)]??=n.message);return e.code==="POSSIBLE_DUPLICATE"&&o.similar.length&&(r.titulo??="Hay entradas parecidas (por el título, la incidencia o los commits): revise la lista de arriba."),e.code==="SENSITIVE_CHANGE"?{...o,fields:r,error:{...o.error,detail:"Una entrada así necesita una propuesta que apruebe otro revisor o administrador."}}:{...o,fields:r}}function em({params:e}){let o=vt(),r=Ge.test(e.proyecto??"")?e.proyecto??"":"",t=r&&Ue.test(e.modulo??"")?e.modulo??"":"",[n,i]=xe(`${Zu}:proyecto`,r),s=B("/projects"),l=B("/config"),p=B(Ge.test(n)?`/projects/${n}/modules`:null),[d,c]=h(null),[m,f]=h(!1),[u,$]=h(""),[g,b]=h(""),x=he(),v=l.data?Ru(l.data.tipos_creables):[],_=l.data?.secciones??{},C=v.includes(e.tipo??"")?e.tipo??"":"",S=ve(async T=>{c(T);let k=io(),O=await N.post("/entries",Ri(T,_[T.tipo]??[]));H({kind:"ok",title:"Entrada creada",detail:`${O.id}, commit ${de(O.commit)}`}),_o(null),No(k,`/entradas/${O.id}`)},Ih),w=ve(async T=>{let k=io(),O=await N.post("/proposals",Pu(T,_[T.tipo]??[],u));H({kind:"ok",title:`Propuesta ${O.id} creada`,detail:"La entrada se crea cuando otro revisor o administrador la apruebe."}),_o(null),No(k,`/propuestas/${O.id}`)}),z=async()=>{if(!d)return;let T=u.trim().length;if(T<$t||T>or){b(`Explique el motivo en ${$t} a ${or} caracteres: lo lee quien revisa la propuesta.`),x("propuesta-motivo");return}await w.submit(d),f(!1)},A=S.failure?.suggestion==="proponer_crear"&&d!==null,F=S.failure?{...S.failure.error,...A?{action:{label:"Proponer la creación",onClick:()=>{$(""),b(""),w.clear(),f(!0)}}}:{}}:null,R=a`<${G} label="Preparando el formulario" />`,j=s.error??l.error;return j?R=a`<${P}
      ...${j}
      onRetry=${()=>{s.reload(),l.reload()}}
    />`:s.data&&l.data&&(R=a`<${Du}
      initial=${Ti(r,C,t)}
      draftKey=${Zu}
      projects=${s.data}
      modules=${n&&!p.loading?p.data??void 0:void 0}
      types=${v}
      sectionsOf=${_}
      maxBodyBytes=${l.data.limites.maxBodyBytes}
      busy=${S.busy}
      error=${F}
      fieldErrors=${S.failure?.fields}
      similar=${S.failure?.similar}
      search=${o}
      onProjectChange=${i}
      onSubmit=${S.submit}
      onCancel=${()=>De("/entradas")}
    />`),a`<${X} title="Nueva entrada">
    ${p.error?a`<${P} ...${p.error} onRetry=${p.reload} />`:null}
    ${w.failure?a`<${P} ...${w.failure.error} />`:null}
    ${R}
    <${Ce}
      id="proponer-creacion"
      open=${m}
      title="¿Proponer la creación?"
      description=${d?`La entrada «${d.titulo.trim()}» se crea cuando otro revisor o administrador apruebe la propuesta.`:""}
      confirmLabel="Proponer"
      busy=${w.busy}
      onConfirm=${z}
      onCancel=${()=>f(!1)}
    >
      <${E} id="propuesta-motivo" label="Motivo" error=${g}>
        <${se}
          id="propuesta-motivo"
          value=${u}
          onInput=${T=>{$(T),b("")}}
          rows=${3}
          maxLength=${or}
          invalid=${!!g}
          describedBy=${g?"propuesta-motivo-error":void 0}
          required
        />
      <//>
    <//>
  <//>`}var Bh={done:{none:"peer/trail-step group/trail-step-done inline-flex items-center gap-1.5 text-nota text-tinta peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",ok:"group/trail-step-ok peer/trail-step group/trail-step-done inline-flex items-center gap-1.5 text-nota text-tinta peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",warn:"group/trail-step-warn peer/trail-step group/trail-step-done inline-flex items-center gap-1.5 text-nota text-tinta peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",danger:"group/trail-step-danger peer/trail-step group/trail-step-done inline-flex items-center gap-1.5 text-nota text-tinta peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",neutral:"group/trail-step-neutral peer/trail-step group/trail-step-done inline-flex items-center gap-1.5 text-nota text-tinta peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60"},current:{none:"peer/trail-step group/trail-step-current inline-flex items-center gap-1.5 text-nota font-semibold text-accion peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",ok:"group/trail-step-ok peer/trail-step group/trail-step-current inline-flex items-center gap-1.5 text-nota font-semibold text-ok peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",warn:"group/trail-step-warn peer/trail-step group/trail-step-current inline-flex items-center gap-1.5 text-nota font-semibold text-aviso peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",danger:"group/trail-step-danger peer/trail-step group/trail-step-current inline-flex items-center gap-1.5 text-nota font-semibold text-error peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",neutral:"group/trail-step-neutral peer/trail-step group/trail-step-current inline-flex items-center gap-1.5 text-nota font-semibold text-tinta peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60"},todo:{none:"peer/trail-step inline-flex items-center gap-1.5 text-nota text-tenue peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",ok:"group/trail-step-ok peer/trail-step inline-flex items-center gap-1.5 text-nota text-tenue peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",warn:"group/trail-step-warn peer/trail-step inline-flex items-center gap-1.5 text-nota text-tenue peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",danger:"group/trail-step-danger peer/trail-step inline-flex items-center gap-1.5 text-nota text-tenue peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60",neutral:"group/trail-step-neutral peer/trail-step inline-flex items-center gap-1.5 text-nota text-tenue peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60"}};function om({steps:e}){if(!e?.length)return null;let o={done:" (hecho)",current:" (actual)",todo:" (falta)"};return a`<ol class="flex flex-wrap items-center gap-y-1.5 p-0 list-none" aria-label="Recorrido del estado">
    ${e.map(r=>a`<li
        key=${r.key}
        class=${Bh[r.state]?.[r.tone??"none"]??"peer/trail-step inline-flex items-center gap-1.5 text-nota text-tenue peer-[&]/trail-step:[&::before]:[content:var(--texto-vacio)] peer-[&]/trail-step:[&::before]:h-px peer-[&]/trail-step:[&::before]:w-5 peer-[&]/trail-step:[&::before]:mr-2 peer-[&]/trail-step:[&::before]:ml-2 peer-[&]/trail-step:[&::before]:bg-control/60"}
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
  </div>`}var Oh={meta:"block px-3.5 whitespace-pre-wrap text-suave",hunk:"block px-3.5 bg-accion-tenue whitespace-pre-wrap text-accion-2",add:"block px-3.5 bg-ok-tenue whitespace-pre-wrap",del:"block px-3.5 bg-error-tenue whitespace-pre-wrap",same:"block px-3.5 whitespace-pre-wrap"};function qh(e){let o=!1;return e.replace(/\n$/,"").split(`
`).map(r=>{let t="same";return r.startsWith("@@")?(o=!0,t="hunk"):!o||r.startsWith("diff ")?(o=!1,t="meta"):r.startsWith("+")?t="add":r.startsWith("-")&&(t="del"),{text:r,kind:t}})}function Ja({title:e,diff:o,truncated:r}){return a`<figure class="grid gap-1.5 m-0">
    <figcaption class="font-semibold">${e}</figcaption>
    ${r?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">El cambio es muy grande: se muestra solo el comienzo.</p>`:null}
    ${o.trim()?a`<pre class="m-0 py-1.5 overflow-x-auto border rounded-lg border-linea bg-superficie text-nota font-mono">${qh(o).map((t,n)=>a`<span key=${n} class=${Oh[t.kind]}>${t.text||" "}</span>`)}</pre>`:a`<${Re} title="No hay diferencias en esta nota entre esas versiones." />`}
  </figure>`}var Mh="_Pendiente._";function rm(e,o){let r=e.replace(/\r\n?/g,`
`).split(`
`),t=r.findIndex(d=>d.trim()!=="");t>=0&&/^#\s/.test(r[t]??"")&&(r[t]??"").replace(/^#\s+/,"").trim()===o.trim()&&r.splice(t,1);let n=[],i=[],s=!1,l=null,p=()=>{if(!l)return;let d=l.lines.join(`
`).trim();d===""||d===Mh?i.push(l.name):n.push(l.heading,...l.lines),l=null};for(let d of r){/^\s*(```|~~~)/.test(d)&&(s=!s);let c=s?null:/^##\s+(.+?)\s*#*\s*$/.exec(d);c?(p(),l={heading:d,name:c[1]??"",lines:[]}):l?l.lines.push(d):n.push(d)}return p(),{text:n.join(`
`).replace(/^\n+/,""),empty:i}}var im=/^ {0,3}(`{3,}|~{3,})(.*)$/,sm=/^ {0,3}(#{1,6})(?:[ \t]+(.*?))?(?:[ \t]+#+)?[ \t]*$/,Oi=/^ {0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/,Za=/^ {0,3}> ?(.*)$/,en=/^( *)([-*+]|\d{1,9}[.)])(?:[ \t]+(.*)|[ \t]*)$/,Nh=/^:?-+:?$/,jh=/^[ \t]*$/,Fh=/^[A-Z]{2,5}-[A-Za-z0-9._-]+$/,zh=/[!-/:-@[-`{-~]/,Bi=/[\p{L}\p{N}]/u,tm=/https?:\/\/[^\s<>]+/y,am=/<(https?:\/\/[^\s<>]+)>/y;var Ke=(e,o)=>e[o]??"",Fr=e=>jh.test(e);function nm(e){let o=0;for(;e[o]===" ";)o++;return o}function Ii(e){try{let o=new URL(e.trim());return o.protocol==="http:"||o.protocol==="https:"?o.href:void 0}catch{return}}function ht(e){let o=e.trim();o.startsWith("|")&&(o=o.slice(1)),o.endsWith("|")&&!o.endsWith("\\|")&&(o=o.slice(0,-1));let r=[],t="",n=0;for(;n<o.length;){let i=o[n];if(i==="\\"&&n+1<o.length)t+=o.slice(n,n+2),n+=2;else if(i==="`"){let s=on(o,n,"`"),l=cm(o,n+s,s),p=l<0?n+s:l+s;t+=o.slice(n,p),n=p}else i==="|"?(r.push(t.trim()),t="",n++):(t+=i,n++)}return r.push(t.trim()),r}function lm(e,o){let r=Ke(e,o),t=Ke(e,o+1);if(!r.includes("|")||!t.includes("-"))return!1;let n=ht(t);return n.every(i=>Nh.test(i))&&n.length===ht(r).length}function dm(e,o){let r=Ke(e,o);return im.test(r)||sm.test(r)||Oi.test(r)||Za.test(r)||en.test(r)||lm(e,o)}function Uh(e){let o=e.startsWith(":"),r=e.endsWith(":");return o&&r?"center":r?"right":o?"left":""}function Vh(e){return/^[ \t]*name:[ \t]*(.+?)[ \t]*$/m.exec(e)?.[1]??""}function Hh(e,o,r){let t=en.exec(Ke(e,o)),n=(t[1]??"").length,i=/\d/.test(t[2]??""),s=[],l=o;for(;l<e.length;){let p=en.exec(Ke(e,l));if(!p||(p[1]??"").length!==n||/\d/.test(p[2]??"")!==i||Oi.test(Ke(e,l)))break;let d=n+(p[2]??"").length+1,c=[p[3]??""];for(l++;l<e.length;){let m=Ke(e,l);if(Fr(m)){let u=l+1;for(;u<e.length&&Fr(Ke(e,u));)u++;if(u<e.length&&nm(Ke(e,u))>n){for(;l<u;l++)c.push("");continue}break}let f=nm(m);if(f>n)c.push(m.slice(Math.min(f,d)));else if(!dm(e,l)&&!Fr(c[c.length-1]??""))c.push(m.trim());else break;l++}s.push(qi(c,r+1))}return{block:{kind:"list",ordered:i,start:i?Number.parseInt(t[2]??"1",10):1,items:s},next:l}}function qi(e,o){let r=[],t=0;for(;t<e.length;){let n=Ke(e,t);if(Fr(n)){t++;continue}let i=im.exec(n),s=i?.[1]??"",l=i?.[2]??"";if(i&&!(s.startsWith("`")&&l.includes("`"))){let c=l.trim().split(/\s+/)[0]??"",m=new RegExp(`^ {0,3}${s.startsWith("`")?"`":"~"}{${s.length},}[ \\t]*$`),f=[];for(t++;t<e.length&&!m.test(Ke(e,t));)f.push(Ke(e,t++));t++;let u=f.join(`
`);r.push(c==="base"?{kind:"view",name:Vh(u),text:u}:{kind:"code",language:c,text:u});continue}let p=sm.exec(n);if(p){r.push({kind:"heading",level:(p[1]??"#").length,children:jr(p[2]??"")}),t++;continue}if(Oi.test(n)){r.push({kind:"rule"}),t++;continue}if(o<24&&Za.test(n)){let c=[];for(let m=Za.exec(Ke(e,t));t<e.length&&m;m=Za.exec(Ke(e,++t)))c.push(m[1]??"");r.push({kind:"quote",children:qi(c,o+1)});continue}if(o<24&&en.test(n)){let{block:c,next:m}=Hh(e,t,o);r.push(c),t=m;continue}if(lm(e,t)){let c=ht(n),m=ht(Ke(e,t+1)).map(Uh),f=[];for(t+=2;t<e.length&&!Fr(Ke(e,t))&&Ke(e,t).includes("|");){let u=ht(Ke(e,t++));f.push(c.map(($,g)=>jr(u[g]??"")))}r.push({kind:"table",align:m,head:c.map(u=>jr(u)),rows:f});continue}let d=[n.trim()];for(t++;t<e.length&&!Fr(Ke(e,t))&&!dm(e,t);)d.push(Ke(e,t++).trim());r.push({kind:"paragraph",children:jr(d.join(`
`))})}return r}function pm(e){let o=e.replace(/\r\n?/g,`
`).split(`
`).map(r=>r.replace(/^\t+/,t=>"    ".repeat(t.length)));return qi(o,0)}function on(e,o,r){let t=o;for(;e[t]===r;)t++;return t-o}function cm(e,o,r){let t=e.indexOf("`",o);for(;t>=0;){let n=on(e,t,"`");if(n===r)return t;t=e.indexOf("`",t+n)}return-1}function Gh(e,o,r){let t=e.indexOf(r,o);for(;t>=0;){let n=r[0],i=e[t-1]??" ",s=e[t+r.length]??" ",l=r.length===1&&(s===n||i===n),p=n==="_"&&Bi.test(s);if(!/\s/.test(i)&&!l&&!p&&t>o)return t;t=e.indexOf(r,t+(l?on(e,t,n):1))}return-1}function Kh(e){let o=new Map,r=[];for(let t=0;t<e.length;t++){let n=e[t];if(n==="\\")t++;else if(n==="[")r.push(t);else if(n==="]"){let i=r.pop();i!==void 0&&o.set(i,t)}}return o}function Qh(e,o){if(e[o]!=="(")return;let r=o+1;for(;e[r]===" ";)r++;let t="";if(e[r]==="<"){let i=e.slice(r,r+2e3).indexOf(">");if(i<0)return;t=e.slice(r+1,r+i),r+=i+1}else{let i=0,s=r,l=Math.min(e.length,s+2e3);for(;r<l;r++){let p=e[r];if(p==="\\")r++;else{if(/\s/.test(p??""))break;if(p==="(")i++;else if(p===")"){if(i===0)break;i--}}}t=e.slice(s,r)}for(;e[r]===" ";)r++;let n=e[r];if(n==='"'||n==="'"){let i=e.slice(r+1,r+1+2e3).indexOf(n);if(i<0)return;for(r+=i+2;e[r]===" ";)r++}return e[r]===")"?{href:t,end:r+1}:void 0}function jr(e,o=!1,r=0){if(r>24)return e?[{kind:"text",text:e}]:[];let t=[],n=new Map,i=(f,u,$)=>{let g=n.get(f);if(g!==void 0&&u>=g)return-1;let b=$();return b<0&&n.set(f,Math.min(u,g??u)),b},s,l=f=>(s??=Kh(e),s.get(f)??-1),p="",d=()=>{p&&t.push({kind:"text",text:p}),p=""},c=f=>{d(),t.push(f)},m=0;for(;m<e.length;){let f=e[m],u=e[m+1]??"";if(f==="\\"&&zh.test(u)){p+=u,m+=2;continue}if(f===`
`||f==="\\"&&u===`
`){for(p=p.replace(/ +$/,""),c({kind:"break"}),m+=f===`
`?1:2;e[m]===" ";)m++;continue}if(f==="`"){let b=on(e,m,"`"),x=i(`code${b}`,m+b,()=>cm(e,m+b,b));if(x<0){p+="`".repeat(b),m+=b;continue}let v=e.slice(m+b,x).replace(/\n/g," ");v.length>1&&v.startsWith(" ")&&v.endsWith(" ")&&v.trim()&&(v=v.slice(1,-1)),c({kind:"code",text:v}),m=x+b;continue}let $=f==="!"&&u==="["&&e[m+2]==="[";if(!o&&(f==="["&&u==="["||$)){let b=m+($?3:2),x=i("]]",b,()=>e.indexOf("]]",b)),v=x<0?"":e.slice(b,x);if(v.trim()&&!v.includes(`
`)){let _=v.indexOf("|"),C=(_<0?v:v.slice(0,_)).trim(),S=_<0?"":v.slice(_+1).trim(),w=(C.split("#")[0]??"").trim().split(/\s+/)[0]??"";c({kind:"entry",id:Fh.test(w)?w:"",label:S||C}),m=x+2;continue}}let g=f==="!"&&u==="[";if(!o&&(f==="["||g)){let b=m+(g?2:1),x=l(b-1),v=x<0?void 0:Qh(e,x+1);if(v){let _=e.slice(b,x),C=Ii(v.href),S=g?[{kind:"text",text:_||v.href}]:jr(_,!0,r+1);C?c({kind:"link",href:C,children:S}):(d(),t.push(...S)),m=v.end;continue}}if(!o&&f==="<"){am.lastIndex=m;let b=am.exec(e),x=b?.[1]??"",v=b?Ii(x):void 0;if(b&&v){c({kind:"link",href:v,children:[{kind:"text",text:x}]}),m+=b[0].length;continue}}if(!o&&f==="h"&&!Bi.test(e[m-1]??"")){tm.lastIndex=m;let b=tm.exec(e);if(b){let x=b[0].replace(/[.,:;!?'"*_~]+$/,"");for(;x.endsWith(")")&&(x.match(/\(/g)??[]).length<(x.match(/\)/g)??[]).length;)x=x.slice(0,-1);let v=Ii(x);if(v){c({kind:"link",href:v,children:[{kind:"text",text:x}]}),m+=x.length;continue}}}if(f==="~"&&u==="~"||f==="*"||f==="_"){let b=u===f,x=b?f+f:f,v=e[m+x.length]??" ",C=!/\s/.test(v)&&!(f==="_"&&Bi.test(e[m-1]??""))&&!(!b&&v===f)?i(x,m+x.length,()=>Gh(e,m+x.length,x)):-1;if(C>m+x.length){c({kind:f==="~"?"del":b?"strong":"em",children:jr(e.slice(m+x.length,C),o,r+1)}),m=C+x.length;continue}p+=x,m+=x.length;continue}p+=f,m++}return d(),t}var Mi={text:"",blocks:[]};function Wh(e){return e!==Mi.text&&(Mi={text:e,blocks:pm(e)}),Mi.blocks}function Fo(e,o){return e.map((r,t)=>{switch(r.kind){case"text":return r.text;case"code":return a`<code key=${t}>${r.text}</code>`;case"strong":return a`<strong key=${t}>${Fo(r.children,o)}</strong>`;case"em":return a`<em key=${t}>${Fo(r.children,o)}</em>`;case"del":return a`<del key=${t}>${Fo(r.children,o)}</del>`;case"break":return a`<br key=${t} />`;case"link":return a`<a key=${t} class="underline" href=${r.href} target="_blank" rel="noopener noreferrer">${Fo(r.children,o)}</a>`;case"entry":return r.id?!o.exists||o.exists.has(r.id)?a`<a key=${t} class="underline" href=${ze} onClick=${Je(`/entradas/${r.id}`)}>${r.label}</a>`:a`<span key=${t} class="text-error underline [cursor:help] [text-decoration-style:wavy]" title=${`No hay una entrada ${r.id}`}>${r.label}<span class="sr-only"> (enlace roto)</span></span>`:r.label;default:return null}})}function Yh(e,o){let r=e.filter(t=>t.kind==="paragraph").length;return e.map((t,n)=>t.kind==="paragraph"&&r===1?Fo(t.children,o):Ni(t,n,o))}var um=e=>e?{left:"group-[&]/markdown-table:text-left",center:"group-[&]/markdown-table:text-center",right:"group-[&]/markdown-table:text-right"}[e]:void 0;function Ni(e,o,r){switch(e.kind){case"heading":{let t=`h${Math.min(6,e.level+1)}`;return a`<${t} key=${o} class="group-[&]/markdown:mt-2 group-[&]/markdown:first:mt-0 group-[&]/markdown:text-destacado group-[&]/markdown:font-semibold">${Fo(e.children,r)}<//>`}case"paragraph":return a`<p key=${o}>${Fo(e.children,r)}</p>`;case"code":return a`<pre key=${o} class="px-3.5 py-2.5 overflow-x-auto rounded-lg bg-hundido [&_code]:p-0 [&_code]:bg-transparent [&_code]:text-nota [&_code]:whitespace-pre"><code>${e.text}</code></pre>`;case"view":{let t=r.viewLink(e.name),n=e.name||"sin nombre";return a`<p key=${o} class="px-3.5 py-2.5 rounded-lg bg-accion-tenue">
        ${t?a`Vista de Obsidian «${n}»: <a class="underline" href=${ze} onClick=${Je(t)}>ver la lista en el panel</a>`:`Vista de Obsidian «${n}», que el panel no reproduce: «Ver el texto original» muestra cómo está escrita.`}
      </p>`}case"quote":return a`<blockquote key=${o} class="grid gap-2 pl-3.5 border-l-2 border-linea text-suave [:where(&>*)]:m-0">${e.children.map((t,n)=>Ni(t,n,r))}</blockquote>`;case"list":{let t=e.items.map((n,i)=>a`<li key=${i}>${Yh(n,r)}</li>`);return e.ordered?a`<ol key=${o} start=${e.start}>${t}</ol>`:a`<ul key=${o}>${t}</ul>`}case"table":return a`<div key=${o} class="group/markdown-table overflow-x-auto border rounded-lg border-linea">
        <table class="group/table w-full border-collapse [&_td]:h-11 [&_th]:px-2.5 [&_th]:first:pl-3.5 [&_th]:last:pr-3.5 [&_td]:px-2.5 [&_td]:first:pl-3.5 [&_td]:last:pr-3.5 [&_th]:py-2 [&_td]:py-1.5 [&_th]:border-b [&_th]:border-linea [&_td]:border-b [&_td]:border-linea [&_tbody_tr:last-child_td]:border-b-0 [&_th]:bg-hundido [&_tbody_tr]:hover:bg-accion-tenue/55 [&_th]:text-left [&_td]:text-left [&_th]:text-nota [&_th]:font-semibold [&_th]:whitespace-nowrap [&_th]:text-suave [&_th]:align-middle [&_td]:align-middle [&_tbody_tr]:transition-colors">
          <thead>
            <tr>${e.head.map((t,n)=>a`<th key=${n} class=${um(e.align[n]??"")}>${Fo(t,r)}</th>`)}</tr>
          </thead>
          <tbody>
            ${e.rows.map((t,n)=>a`<tr key=${n}>${t.map((i,s)=>a`<td key=${s} class=${um(e.align[s]??"")}>${Fo(i,r)}</td>`)}</tr>`)}
          </tbody>
        </table>
      </div>`;case"rule":return a`<hr key=${o} />`}}function hr({text:e,known:o,viewLink:r=()=>{}}){let t={exists:o?new Set(o):void 0,viewLink:r};return a`<div class="group/markdown grid gap-2.5 wrap-anywhere text-lectura [max-width:72ch] [&_ul]:grid [&_ul]:gap-1 [&_ol]:grid [&_ol]:gap-1 [&_hr]:w-full [:where(&>*)]:m-0 [&_ul]:pl-5 [&_ol]:pl-5 [&_code]:px-1 [&_ul]:list-disc [&_ol]:list-decimal [&_code]:[border-radius:0.25rem] [&_hr]:border-0 [&_hr]:border-t [&_hr]:border-linea [&_code]:bg-hundido">${Wh(e).map((n,i)=>Ni(n,i,t))}</div>`}function mm({body:e,title:o,truncated:r,raw:t,onRaw:n,known:i,viewLink:s}){let l=o===void 0?{text:e,empty:[]}:rm(e,o);return a`${r?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">La nota supera el millón de caracteres: aquí se ve el comienzo, y no se edita desde el panel.</p>`:null}
    <div class="flex justify-end"><${Me} id="entrada-original" checked=${t} onChange=${n} label="Ver el texto original" /></div>
    ${t?a`<pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${e}</pre>`:a`${hr({text:l.text,known:i,viewLink:s})}${l.empty.length?a`<p class="mt-4 pt-2.5 border-dashed border-t border-linea text-nota text-suave [max-width:72ch]">Sin completar: ${l.empty.join(", ")}.</p>`:null}`}`}function fm({id:e,title:o,ids:r,empty:t}){return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby=${e}>
    <${D} level=${3} id=${e}>${o} (${r.length})<//>
    ${r.length?a`<ul class="grid gap-1 p-0 list-none">${r.map(n=>a`<li key=${n}><${Ie} id=${n} /></li>`)}</ul>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${t}</p>`}
  </section>`}function gm({outgoing:e,incoming:o}){return a`<div class="group/grid grid items-start gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(19rem,_100%),_1fr))]">
    <${fm} id="enlaces-salientes" title="Enlaza a" ids=${e} empty="No enlaza a otras entradas." />
    <${fm} id="enlaces-entrantes" title="La enlazan" ids=${o} empty="Ninguna entrada la enlaza." />
  </div>`}function bm(e){return e.length?e.join(", "):"nada"}function $m({conflict:e,busy:o,onApply:r,onDiscard:t}){let{other:n,clashes:i}=e;return a`<section class="group/banner-warn p-4 px-3.5 py-2.5 border border-linea/70 rounded-lg bg-aviso-tenue shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="conflicto-titulo" role="alert">
    <h2 id="conflicto-titulo" class="mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0">Alguien la modificó mientras usted la editaba</h2>
    <p>Lo que usted escribió sigue en el formulario. El otro cambio tocó los campos ${bm(n.fields.map(We))} y las secciones ${bm(n.sections)}.</p>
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
      <${y} busy=${o} onClick=${r}>${i.length?"Aplicar lo mío de todos modos":"Aplicar lo mío sobre la versión nueva"}<//>
      <${y} variant="secondary" disabled=${o} onClick=${t}>Descartar lo mío y ver la versión nueva<//>
    </div>
  </section>`}function Xh(e){return e===0?"ninguna":e===1?"1 entrada":`${e} entradas`}var Jh=[{key:"opcion",label:"Opción",render:e=>a`<${He} to=${`/entradas/${e.id}`} title=${e.titulo} id=${e.id} />`},{key:"estado",label:"Estado",nowrap:!0,render:e=>a`<${wo} value=${e.estado} />`},{key:"verificacion",label:"Verificación",nowrap:!0,render:e=>a`<${Co} value=${e.verificacion??void 0} />`},{key:"nombrada_por",label:"La nombran",nowrap:!0,render:e=>Xh(e.nombrada_por)}];function vm({options:e}){return a`<${pe}
    caption="Opciones del módulo"
    columns=${Jh}
    rows=${e}
    rowKey=${o=>o.id}
    empty="Este módulo todavía no tiene opciones."
  />`}function rn({commits:e,shown:o,onShowDiff:r,onRestore:t}){let n=[{key:"date",label:"Fecha",nowrap:!0,render:({commit:i})=>Y(i.date)},{key:"author",label:"Autor",nowrap:!0,render:({commit:i})=>i.author},{key:"operation",label:"Operación",nowrap:!0,render:({commit:i})=>i.operation?a`<code>${i.operation}</code>`:"—"},{key:"subject",label:"Descripción",render:({commit:i})=>i.subject},{key:"sha",label:"Commit",nowrap:!0,render:({commit:i})=>a`<code>${de(i.sha)}</code>`}];return(r||t)&&n.push({key:"actions",label:"Acciones",nowrap:!0,render:({commit:i,index:s})=>a`<span class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        ${r&&s<e.length-1?a`<${y} variant=${o===i.sha?"primary":"secondary"} onClick=${()=>r(s)}>Ver cambios<//>`:null}
        ${t&&s>0?a`<${y} variant="secondary" onClick=${()=>t(i)}>Volver a esta versión<//>`:null}
      </span>`}),a`<${pe}
    caption="Historial de cambios"
    columns=${n}
    rows=${e.map((i,s)=>({commit:i,index:s}))}
    rowKey=${i=>i.commit.sha}
    empty="No hay commits para esta nota."
  />`}function hm({ids:e}){return e.length?a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
    <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">${e.length===1?"Esta entrada tiene una propuesta pendiente":`Esta entrada tiene ${e.length} propuestas pendientes`}</p>
    <p class="mt-0.5 text-nota">
      ${e.map((o,r)=>a`${r?", ":""}<${W} key=${o} to=${`/propuestas/${o}`}>${o}<//>`)}. Al aprobarse, se aplica sobre la
      versión de ese momento.
    </p>
  </div>`:null}function tn({rows:e,caption:o}){let r=e.some(t=>t.before!==void 0);return a`<div class="relative overflow-x-auto border rounded-xl border-linea/70 [background:linear-gradient(to_right,_var(--superficie)_30%,_transparent)_left_/_2.5rem_100%_no-repeat_local,_linear-gradient(to_left,_var(--superficie)_30%,_transparent)_right_/_2.5rem_100%_no-repeat_local,_radial-gradient(farthest-side_at_0_50%,_var(--tinta),_transparent)_left_/_0.7rem_100%_no-repeat_scroll,_radial-gradient(farthest-side_at_100%_50%,_var(--tinta),_transparent)_right_/_0.7rem_100%_no-repeat_scroll,_var(--superficie)] shadow-suave group-[&]/listing:border-0 group-[&]/listing:border-t group-[&]/listing:rounded-none group-[&]/listing:border-linea supports-[color:color-mix(in_lab,_red,_red)]:[background:linear-gradient(to_right,_var(--superficie)_30%,_transparent)_left_/_2.5rem_100%_no-repeat_local,_linear-gradient(to_left,_var(--superficie)_30%,_transparent)_right_/_2.5rem_100%_no-repeat_local,_radial-gradient(farthest-side_at_0_50%,_color-mix(in_srgb,_var(--tinta)_20%,_transparent),_transparent)_left_/_0.7rem_100%_no-repeat_scroll,_radial-gradient(farthest-side_at_100%_50%,_color-mix(in_srgb,_var(--tinta)_20%,_transparent),_transparent)_right_/_0.7rem_100%_no-repeat_scroll,_var(--superficie)] group-[&]/listing:shadow-none group-[[aria-busy=true]]/results:[cursor:progress] group-[[aria-busy=true]]/results:opacity-60">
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
  </div>`}function _m({id:e,query:o,results:r,selected:t,exclude:n,busy:i,invalid:s=!1,describedBy:l,onQuery:p,onSearch:d,onPick:c}){return a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    ${Ir({id:e,query:o,results:r,exclude:[n,t].filter(Boolean),busy:i,invalid:s,describedBy:l,notFound:"La búsqueda no encontró entradas vigentes que puedan reemplazarla.",onQuery:p,onSearch:d,onPick:c})}
    ${t?a`<p>
            La reemplaza: <${Ie} id=${t} />
            <${y} variant="ghost" size="sm" onClick=${()=>c("")}>Quitar<//>
          </p>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Ninguna entrada la reemplaza todavía: búsquela por su título o su ID, o déjelo así.</p>`}
  </div>`}var Zh=["tipo","nuevo_titulo","destino_modulo","contenido_propuesto","operaciones","reemplazada_por","restringida","motivo"],Ye=e=>`propuesta-${e.replaceAll("_","-")}`,e_={query:"",results:void 0,busy:!1,onQuery:()=>{},onSearch:()=>{}};function ym({kinds:e,initial:o,target:r,state:t,incoming:n,modules:i,replacement:s=e_,draftKey:l,busy:p,error:d,serverFields:c={},onSubmit:m,onCancel:f}){let[u,$]=xe(`${l}:valores`,o),g={...o,...u},[b,x]=h({}),v=he();oo(JSON.stringify(g)!==JSON.stringify(o),br);let _=(R,j)=>{$(T=>({...T,[R]:j,...R==="tipo"&&j==="reemplazar_cuerpo"&&!T.contenido_propuesto?{contenido_propuesto:r.body}:{}})),x(T=>T[R]?{...T,[R]:void 0}:T)},C=R=>{if(R.preventDefault(),p)return;let j=Xu(g,r);x(j);let T=Zh.find(k=>j[k]);T?v(Ye(T)):m(g)},S=R=>b[R]??c[R],w=(R,j=!1)=>[j?`${Ye(R)}-hint`:"",S(R)?`${Ye(R)}-error`:""].filter(Boolean).join(" ")||void 0,z=[{value:"",label:i?"Elija un módulo":"Cargando los módulos…"},...(i??[]).filter(R=>R.id!==r.module).map(R=>({value:R.id,label:`${R.codigo_modulo??R.id} · ${R.titulo}`}))],A=null;g.tipo==="renombrar"?A=a`<${E} id=${Ye("nuevo_titulo")} label="Nuevo título" hint="El archivo conserva su nombre; el título actual queda como alias." error=${S("nuevo_titulo")}>
      <${q}
        id=${Ye("nuevo_titulo")}
        value=${g.nuevo_titulo}
        onInput=${R=>_("nuevo_titulo",R)}
        maxLength=${Wa}
        autocomplete="off"
        invalid=${!!S("nuevo_titulo")}
        describedBy=${w("nuevo_titulo",!0)}
      />
    <//>`:g.tipo==="mover"?A=a`<${E} id=${Ye("destino_modulo")} label="Módulo de destino" hint="Un módulo del mismo proyecto." error=${S("destino_modulo")}>
      <${V}
        id=${Ye("destino_modulo")}
        value=${g.destino_modulo}
        onChange=${R=>_("destino_modulo",R)}
        options=${z}
        invalid=${!!S("destino_modulo")}
        describedBy=${w("destino_modulo",!0)}
      />
    <//>`:g.tipo==="archivar"?A=a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">
      Estado actual: ${ge("estado",t)}. Al aprobarla queda archivada: sale de las búsquedas y las listas, y sigue en el vault y en el panel.
    </p>`:g.tipo==="eliminar"?A=a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">Al aprobarla, la entrada se borra del vault; si es un documento, también su archivo. El historial de git conserva los dos.</p>
      ${n.length?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">
                ${n.length===1?"Una entrada enlaza":`${n.length} entradas enlazan`} a esta: al eliminarla, sus enlaces quedan rotos. Archivarla la retira sin
                romperlos.
              </p>
              <p><span class="flex flex-wrap gap-x-2 gap-y-1">${n.map(R=>a`<span key=${R}><${Ie} id=${R} /></span>`)}</span></p>`:null}`:g.tipo==="reemplazar_cuerpo"?A=a`<${E}
      id=${Ye("contenido_propuesto")}
      label="Contenido propuesto"
      hint="La nota entera en Markdown, con su título: al aprobarla reemplaza el contenido actual."
      error=${S("contenido_propuesto")}
    >
      <${se}
        id=${Ye("contenido_propuesto")}
        value=${g.contenido_propuesto}
        onInput=${R=>_("contenido_propuesto",R)}
        rows=${14}
        code
        invalid=${!!S("contenido_propuesto")}
        describedBy=${w("contenido_propuesto",!0)}
      />
    <//>`:g.tipo==="cambiar_campos"?A=a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" id=${Ye("operaciones")} tabindex="-1">
      ${g.operaciones.length?a`<${tn} rows=${Xa(g.operaciones,r.frontmatter)} caption="Cambios de campos propuestos" />`:null}
      ${S("operaciones")?a`<p class="text-nota font-medium text-error animate-cae" id=${`${Ye("operaciones")}-error`}>${S("operaciones")}</p>`:null}
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Al aprobarla se aplican estos cambios sobre la versión de la entrada de ese momento.</p>
    </div>`:g.tipo==="retirar"?A=a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">
        Al aprobarla, la entrada pasa a obsoleta: sale de las búsquedas y de las listas, y quien la pida por su ID lee cuál la reemplaza. Sigue en el
        vault y en el historial, y una propuesta de reactivar la devuelve.
      </p>
      <${E}
        id=${Ye("reemplazada_por")}
        label="Entrada que la reemplaza (opcional)"
        hint="Al aprobarla, esa entrada la nombra en «Reemplaza a»."
        error=${S("reemplazada_por")}
      >
        <${_m}
          id=${Ye("reemplazada_por")}
          query=${s.query}
          results=${s.results}
          selected=${g.reemplazada_por}
          exclude=${r.id}
          busy=${s.busy}
          invalid=${!!S("reemplazada_por")}
          describedBy=${w("reemplazada_por",!0)}
          onQuery=${s.onQuery}
          onSearch=${s.onSearch}
          onPick=${R=>_("reemplazada_por",R)}
        />
      <//>`:g.tipo==="reactivar"?A=a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">
      Estado actual: ${ge("estado",t)}. Al aprobarla vuelve a vigente: aparece otra vez en las búsquedas y las listas, y la entrada que la
      reemplazaba deja de nombrarla.
    </p>`:g.tipo==="marcar_restringida"&&(A=a`<fieldset class="min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" aria-describedby=${w("restringida")}>
      <legend>Confidencialidad y cumplimiento</legend>
      <${Me}
        id=${Ye("restringida")}
        checked=${g.restringida}
        onChange=${R=>_("restringida",R)}
        label="Restringida: sus lecturas quedan en la auditoría y cada cambio necesita una propuesta"
      />
      <div class="grid gap-1 pl-5">
        ${vr.map(R=>a`<${Me}
            key=${R.name}
            id=${`propuesta-cumplimiento-${R.name}`}
            checked=${g.cumplimiento.includes(R.name)}
            onChange=${j=>_("cumplimiento",j?[...g.cumplimiento,R.name]:g.cumplimiento.filter(T=>T!==R.name))}
            label=${R.label}
          />`)}
      </div>
      ${S("restringida")?a`<p class="text-nota font-medium text-error animate-cae" id=${`${Ye("restringida")}-error`}>${S("restringida")}</p>`:null}
    </fieldset>`);let F=e.filter(R=>R!=="cambiar_campos"||g.operaciones.length>0||g.tipo==="cambiar_campos");return a`<form class=${g.tipo==="reemplazar_cuerpo"?"grid gap-4 max-w-none p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]":"grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]"} onSubmit=${C} noValidate>
    ${d?a`<${P} ...${d} />`:null}
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">La entrada no cambia hasta que otro revisor o administrador apruebe la propuesta; al aprobarla, el cambio se aplica solo.</p>
    <${E} id=${Ye("tipo")} label="Tipo de cambio" error=${S("tipo")}>
      <${V}
        id=${Ye("tipo")}
        value=${g.tipo}
        onChange=${R=>_("tipo",R)}
        options=${[...g.tipo?[]:[{value:"",label:"Elija el cambio"}],...F.map(R=>({value:R,label:rr(R)}))]}
        invalid=${!!S("tipo")}
        describedBy=${w("tipo")}
      />
    <//>
    ${A}
    <${E} id=${Ye("motivo")} label="Motivo" hint="Lo lee quien revisa la propuesta, y queda en ella." error=${S("motivo")}>
      <${se}
        id=${Ye("motivo")}
        value=${g.motivo}
        onInput=${R=>_("motivo",R)}
        rows=${3}
        maxLength=${or}
        invalid=${!!S("motivo")}
        describedBy=${w("motivo",!0)}
      />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${y} type="submit" busy=${p}>Enviar la propuesta<//>
      <${y} variant="secondary" disabled=${p} onClick=${f}>Cancelar<//>
    </div>
  </form>`}function xm({sections:e,draftKey:o,busy:r,error:t,onSubmit:n,onCancel:i}){let[s,l]=xe(`${o}:elegida`,e[0]?.title??""),[p,d]=xe(`${o}:textos`,Object.fromEntries(e.map(v=>[v.title,v.content]))),[c,m]=xe(`${o}:motivo`,""),[f,u]=h({}),$=he(),g=e.filter(v=>p[v.title]!==v.content);oo(g.length>0,br);let b=v=>{if(v.preventDefault(),r)return;let _=g.find(S=>(p[S.title]??"").length>2e5),C={};if(_&&(C.contenido=`«${_.title}» supera ${2e5.toLocaleString("es")} caracteres.`),c.trim().length>co&&(C.motivo=`Escriba hasta ${co} caracteres.`),u(C),_){l(_.title),$("seccion-contenido");return}if(C.motivo){$("seccion-motivo");return}n({operaciones:Jl(e,p),motivo:c.trim()})},x=e.map(v=>({value:v.title,label:`${"— ".repeat(Math.max(0,v.level-2))}${v.title}${g.includes(v)?" (modificada)":""}`}));return a`<form class="grid gap-4 max-w-none p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${b} noValidate>
    ${t?a`<${P} ...${t} />`:null}
    <${E} id="seccion-nombre" label="Sección" hint="Se guardan todas las secciones modificadas.">
      <${V} id="seccion-nombre" value=${s} onChange=${l} options=${x} describedBy="seccion-nombre-hint" />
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
        onInput=${v=>{d(_=>({..._,[s]:v})),u(_=>({..._,contenido:void 0}))}}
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
      <${q}
        id="seccion-motivo"
        value=${c}
        onInput=${v=>{m(v),u(_=>({..._,motivo:void 0}))}}
        maxLength=${co}
        autocomplete="off"
        invalid=${!!f.motivo}
        describedBy=${["seccion-motivo-hint",f.motivo?"seccion-motivo-error":""].filter(Boolean).join(" ")}
      />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${y} type="submit" busy=${r}>Guardar cambios<//>
      <${y} variant="secondary" disabled=${r} onClick=${i}>Cancelar<//>
    </div>
  </form>`}function wm({result:e}){return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="entrada-validacion" aria-live="polite">
    <${D} level=${2} id="entrada-validacion" focusable>Validación<//>
    ${e.valid?a`<p class="px-3 py-2 rounded-lg bg-ok-tenue font-medium text-ok">Cumple el esquema y las reglas del vault, y sus enlaces llevan a notas que existen.</p>`:a`<p class="px-3 py-2 rounded-lg bg-error-tenue font-medium text-error">${Q(e.errors.length,"problema","problemas")}</p>
            <ul class="grid gap-1.5 p-0 list-none">
              ${e.errors.map((o,r)=>a`<li key=${r} class="flex flex-wrap items-baseline gap-x-2 gap-y-1 px-3 py-2 rounded-lg bg-hundido [&_code]:px-1 [&_code]:[border-radius:0.25rem] [&_code]:bg-superficie">
                  <code>${o.field}</code>
                  <span class="text-nota text-suave basis-full">${o.message}</span>
                </li>`)}
            </ul>`}
  </section>`}var o_=new Set(["actualizado","actualizado_por"]);function ji(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").trim().toLowerCase()}function Fi(e){return new Map(pr(e.body).map(o=>[ji(o.title),o]))}function km(e){return e==null||e===""?"(sin valor)":Array.isArray(e)?e.map(String).join(`
`):String(e)}function r_(e,o){let t=[...new Set([...Object.keys(e.frontmatter),...Object.keys(o.frontmatter)])].filter(l=>!o_.has(l)&&JSON.stringify(e.frontmatter[l])!==JSON.stringify(o.frontmatter[l])),n=Fi(e),i=Fi(o),s=[...new Set([...n.keys(),...i.keys()])].filter(l=>n.get(l)?.content!==i.get(l)?.content).map(l=>i.get(l)?.title??n.get(l)?.title??l);return{fields:t,sections:s}}function Em(e,o,r){let t=r_(e,o),n=new Set(t.sections.map(ji)),i=Fi(o),s=[];for(let l of r)if(l.op==="replace_section"){let p=ji(l.seccion);n.has(p)&&s.push({part:`seccion:${p}`,label:l.seccion,mine:l.contenido,theirs:i.get(p)?.content??"(sin valor)"})}else if(t.fields.includes(l.campo)&&!s.some(p=>p.part===`campo:${l.campo}`)){let p=l.op==="set_field"?km(l.valor):`agregar ${l.destino_id}`;s.push({part:`campo:${l.campo}`,label:We(l.campo),mine:p,theirs:km(o.frontmatter[l.campo])})}return{other:t,clashes:s}}var[t_,a_,n_]=Ua.map(e=>e.value),an={verificacion:"pendiente"},i_=new Map([["Opciones",{tipo:"opcion"}],["Documentos",{tipo:"documento"}],["Cambios",{tipo:t_}],["Módulos",{tipo:"modulo"}],["Decisiones",{tipo:"decision"}],["Conocimiento por verificar",{...an,tipo:a_}],["Catálogo por aceptar",{...an,tipo:n_}],["Pendientes de verificación",an],["Pendientes",an]]);function Sm(e,o){let r=i_.get(e.trim());if(!r||!o.project)return;let t=o.type==="modulo"?{proyecto:o.project,modulo:o.id}:{proyecto:o.project};return`/entradas?${new URLSearchParams({...t,...r})}`}function nn(e,o){let r=B(e?`${e}?limit=${o}`:null),t=`${e}@${r.data?.commits[0]?.sha??""}`,[n,i]=h({key:"",commits:[],next:void 0}),s=n.key===t?n:{key:t,commits:[],next:r.data?.next_cursor},l=te(async()=>{if(!e||!s.next)return;let p=await N.get(`${e}?limit=${o}&cursor=${s.next}`);i({key:t,commits:[...s.commits,...p.commits],next:p.next_cursor})});return{data:r.data?{...r.data,commits:[...r.data.commits,...s.commits]}:r.data,loading:r.loading,error:r.error,reload:r.reload,hasMore:!!s.next,busy:l.busy,more:l.run}}var s_={util:"Útil",incorrecta:"Incorrecta",desactualizada:"Desactualizada"};function Cm({reads:e,lastRead:o,reports:r=[]}){return e===void 0?null:a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="entrada-uso">
    <h2 id="entrada-uso" class="mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0">Uso</h2>
    <p>${e?`Leída ${Q(e,"vez","veces")}; la última, el ${Oe(o)}.`:"Nadie la leyó todavía por MCP ni por el panel."}</p>
    ${r.length?a`<ul class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            ${r.map(t=>a`<li>
                <${J} tone=${t.resultado==="util"?"ok":t.atendido?"neutral":"warn"} dot=${!0}>${s_[t.resultado]}<//>
                ${" "}${t.por}, el ${Oe(t.en)}${t.nota?`: ${t.nota}`:""}
                ${t.atendido?a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota"> (atendido por ${t.atendido.por})</span>`:null}
              </li>`)}
          </ul>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Sin reportes de quienes la usaron.</p>`}
  </section>`}var l_={comprobada:{tone:"ok",label:"Commits en la rama"},"no-encontrada":{tone:"danger",label:"Commits que no están en la rama"},"sin-acceso":{tone:"warn",label:"Sin acceso al repositorio"},"sin-comprobar":{tone:"neutral",label:"Sin comprobar todavía"}};function zi(e){if(!e)return null;let o=l_[e.estado]??{tone:"neutral",label:"Sin comprobar todavía"};return a`<${J} tone=${o.tone} dot=${!0}>${o.label}<//>`}function Tm({evidence:e,busy:o=!1,failure:r=null,onCheck:t}){return e?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="entrada-evidencia">
    <h2 id="entrada-evidencia" class="mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0">Evidencia</h2>
    <p>${zi(e)}${e.comprobada_en?` Comprobada el ${Oe(e.comprobada_en)}.`:""}</p>
    ${e.faltan?.length?a`<p>No están en la rama: ${e.faltan.map(n=>a`<code>${n}</code> `)}</p>`:null}
    ${e.motivo?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.motivo}</p>`:null}
    ${e.estado==="no-encontrada"?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Así no se verifica: devuélvala a su autor para que corrija la rama o los commits.</p>`:null}
    ${r?a`<${P} ...${r} />`:null}
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${y} variant="secondary" busy=${o} onClick=${t}>Comprobar ahora<//></div>
  </section>`:null}var Ui=["fix","funcionalidad","decision","conocimiento","opcion-nueva","arquitectura"],d_=["proyecto","modulo","opcion","documento"],p_=[...Ui,...d_],Vi=[7,14,30],_t=50,Hi=[{value:"no-encontrada",label:"Commits fuera de su rama"}],Gi=[{value:"",label:"La creación"},{value:"resolucion",label:"La resolución"}],sn={proyecto:"",modulo:"",autor:"",tipo:"",estado:"",espera:"",evidencia:"",espera_desde:""};function Am(e,o){let r=new URLSearchParams({clase:"conocimiento",limit:String(_t)});return o&&r.set("cursor",String(o)),e.proyecto&&r.set("project",e.proyecto),e.modulo&&r.set("modulo",e.modulo),e.autor&&r.set("autor",e.autor),e.tipo&&r.set("tipo",e.tipo),e.estado&&r.set("estado",e.estado),e.espera&&r.set("espera_min",e.espera),e.evidencia&&r.set("evidencia",e.evidencia),e.espera_desde&&r.set("espera_desde",e.espera_desde),`/verification/queue?${r}`}function Lm(e){return e?`/verification/groups?${new URLSearchParams({project:e})}`:"/verification/groups"}function Pm(e,o){return e.muestra.every(r=>o.includes(r.id))}function Dm(e,o){return{grupo:e.grupo,vistas:e.muestra.map(r=>r.id).filter(r=>o.includes(r))}}function ln(e){return[e.proyecto,e.modulo].filter(Boolean).join(" / ")||"Sin proyecto"}var Ki=[{value:"verificado",label:"Verificada: qué se comprobó"},{value:"devuelta",label:"Devuelta al autor: qué está mal o qué falta"},{value:"no-verificable",label:"No verificable: por qué no se puede comprobar"}],Rm=20;function Im(e,o){if(!Ki.some(r=>r.value===e))return"Elija el veredicto.";if(o.trim().length<Rm)return`La nota dice qué se comprobó: ${Rm} caracteres o más.`}function Bm(e,o,r){return{expected_version:e.version,operaciones:[{op:"set_verdict",veredicto:o,nota:r.trim()}]}}function Om(e,o,r=!1){return _e(o,"revisor")&&p_.includes(String(e.tipo))&&(e.verificacion==="pendiente"||r)}var yt=50;function qm(e,o){let r=new URLSearchParams({limit:String(yt)});return o&&r.set("cursor",String(o)),e&&r.set("project",e),`/verification/review?${r}`}function Mm(e){if(e.revisar_en)return e.revision_vencida?{due:!0,text:`Le toca revisarse de nuevo desde el ${qe(e.revisar_en)}: si sigue vigente, verifíquela otra vez con lo que comprobó; si no, devuélvala o proponga retirarla.`}:{due:!1,text:`Se revisa de nuevo el ${qe(e.revisar_en)}.`}}var c_=4;function Nm(e,o){let r=o.at(-1)?.curacion.veredictos??0,t=o.slice(0,-1).slice(-c_),n=t.length?t.reduce((s,l)=>s+l.curacion.veredictos,0)/t.length:0,i=[`${Q(e,"entrada","entradas")} por verificar`,`${Q(r,"veredicto","veredictos")} esta semana`];if(e>0&&n>0){let s=Math.ceil(e/n);i.push(s===1?"a este ritmo, alrededor de 1 semana":`a este ritmo, unas ${s} semanas`)}else e>0&&i.push("sin veredictos en las últimas semanas, no hay un plazo que estimar");return i.join(" · ")}function jm({choice:e,note:o,busy:r=!1,error:t,onChoice:n,onNote:i,onSubmit:s}){let l=Im(e,o);return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="entrada-veredicto">
    <${D} level=${2} id="entrada-veredicto">Verificación<//>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Esta entrada espera el veredicto de un revisor. Diga qué comprobó: la nota queda en la entrada y en su historial.</p>
    <${E} id="veredicto-elegido" label="Veredicto">
      <${V} id="veredicto-elegido" value=${e} onChange=${n} options=${[{value:"",label:"Elija uno"},...Ki]} />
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
      <${y} busy=${r} disabled=${l!==void 0} onClick=${s}>Dar el veredicto<//>
    </div>
  </section>`}function Fm({editable:e,editsSections:o,proposes:r,proposesFields:t,retires:n,admin:i}){let s=e?o?"secciones":"campos":void 0,l=[];r&&l.push("proponer"),t&&l.push("proponer-campos"),e&&s!=="campos"&&l.push("campos");let p=["validar"];return i&&p.push("auditoria"),n&&p.push("retirar"),s?{main:s,beside:l,more:p}:{beside:l,more:p}}var u_=30,Qi=[{key:"contenido",label:"Contenido"},{key:"ficha",label:"Ficha"},{key:"enlaces",label:"Enlaces"},{key:"historial",label:"Historial"}],m_=[...Qi.slice(0,3),{key:"opciones",label:"Opciones"},...Qi.slice(3)],f_={campos:"fields",secciones:"sections"};function zm(e,o){return e instanceof le?e.code==="VERSION_CONFLICT"?{...o,error:{...o.error,detail:"Alguien la modificó mientras usted la editaba. Lo que escribió sigue aquí: arriba se ve qué cambió y qué puede hacer."}}:e.code==="SENSITIVE_CHANGE"?{...o,error:{...o.error,detail:"Necesita una propuesta que apruebe otro revisor o administrador."}}:o:o}function g_(e){return e.flatMap(({key:o,value:r})=>{let t=o.split("#")[1]??o;return r&&typeof r=="object"&&!Array.isArray(r)?Object.entries(r).map(([n,i])=>`${t} · ${n}: ${Array.isArray(i)?i.join(", "):String(i)}`):[`${t}: ${String(r)}`]}).join(`
`)}function b_(e,o){let{tipo:r,usuario:t,codigo:n}=e.frontmatter;if(r==="propuesta")return{to:`/propuestas/${e.id}`,label:"Revisar la propuesta"};if(r==="documento")return{to:`/documentos/${e.id}`,label:"Abrir el documento"};if(r==="proyecto"&&typeof n=="string")return{to:`/proyectos/${n}`,label:"Abrir el proyecto"};if(o&&r==="usuario"&&typeof t=="string")return{to:`/usuarios/${t}`,label:"Abrir el usuario"}}function Um(e){return{id:e.id,version:e.version,title:String(e.frontmatter.titulo??""),module:so(e.frontmatter.modulo),body:e.body,frontmatter:e.frontmatter}}function $_(e){return e?e.due?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">${e.text}</p>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.text}</p>`:null}function Vm({params:e}){let o=e.id??"",r=Ue.test(o),t=`/entries/${o}`,n=Te(),i=_e(n?.user.role??"","admin"),s=B(r?t:null),[l,p]=xe(`entrada:${o}:modo`,f_[e.editar??""]??"view"),[d,c]=h("contenido"),[m,f]=h(!1),u=nn(r&&d==="historial"?`${t}/history`:null,u_),[$,g]=h(null),[b,x]=h(null),[v,_]=h(null),[C,S]=h(""),[w,z]=h(""),[A,F]=h(null),[R,j]=h(null),[T,k]=h(!1),[O,ee]=h(0),[ae,ne]=h(Nr("",{})),[M,Z]=xe(`entrada:${o}:campos-propuesta`,!1),ce=vt(),Le=vt(),I=he(),L=s.data,ke=B(r?`/proposals?${new URLSearchParams({estado:"pendiente",entrada:o,limit:"5"})}`:null),ue=L?Kl(L.frontmatter):void 0,ie=typeof L?.frontmatter.tipo=="string"?L.frontmatter.tipo:"",Qe=B(l==="propose"&&ue&&Ge.test(ue)?`/projects/${ue}/modules`:null),uo=L?.frontmatter.commits,Do=d==="ficha"&&Array.isArray(uo)&&uo.length>0&&!ti(L?.frontmatter??{},void 0)||l==="fields"&&ie==="modulo",me=B(Do&&ue&&Ge.test(ue)?`/projects/${ue}`:null),oe=L?ti(L.frontmatter,me.data?.ficha.frontmatter.repositorios):void 0,Pe=me.data?.ficha.frontmatter.repositorios,Xe=B(l==="fields"&&ie==="proyecto"?"/config":null),je=B(r&&d==="opciones"&&ie==="modulo"&&ue&&Ge.test(ue)?`/projects/${ue}/modules/${o}/options`:null),ho=()=>{s.reload(),u.reload(),g(null),x(null)},Io=re=>{p(re),I(Ze)},yr=()=>Io("view"),nr=()=>{no.clear(),j(null),s.reload(),yr()},no=ve(async re=>{if(L){if(F(re),j(null),re.operaciones.length){let $e=await U(L,re);H($e.sin_cambios?{kind:"ok",title:"No había cambios que guardar"}:{kind:"ok",title:"Cambios guardados",detail:`Commit ${de($e.commit)}`}),ho()}else H({kind:"ok",title:"No había cambios que guardar"});yr()}},zm),U=async(re,$e)=>{try{return await N.patch(t,{expected_version:re.version,operaciones:$e.operaciones,...$e.motivo?{motivo:$e.motivo}:{}})}catch(fo){if(fo instanceof le&&fo.code==="VERSION_CONFLICT"&&L){let Kr=await N.get(t);j({...Em(L,Kr,$e.operaciones),fresh:Kr,change:$e})}throw fo}},be=te(async()=>{if(!R)return;let re=await U(R.fresh,R.change);H({kind:"ok",title:"Cambios guardados sobre la versión nueva",detail:`Commit ${de(re.commit??"")}`}),j(null),no.clear(),ho(),yr()}),Ne=re=>{no.clear(),wr.clear(),Z(!1),ne(re),Io("propose")},ro=e.retirar_a_favor_de??"",[mo,xr]=h(!1);K(()=>{!L||mo||!Ue.test(ro)||ro===L.id||(xr(!0),Ne(Yu(L.frontmatter,ro)))},[L,ro,mo]);let vs=()=>{wr.clear(),s.reload(),yr()},hs=re=>{Z(re),Io("fields")},hb=re=>{if(L){if(!re.operaciones.length){H({kind:"ok",title:"No había cambios que proponer"});return}Ne(Di("cambiar_campos",re,L.body,L.frontmatter))}},wr=ve(async re=>{if(!L)return;let $e=io(),fo=await N.post("/proposals",Ju(re,Um(L)));H({kind:"ok",title:`Propuesta ${fo.id} creada`,detail:fo.aviso??"La aprueba o la rechaza otro revisor o administrador."}),_o(null),No($e,`/propuestas/${fo.id}`)},zm),[hn,_s]=h(""),[ys,xs]=h(""),[_b,ws]=h(void 0),[_n,yb]=h(null),ks=te(async()=>{if(!L)return;ws(void 0);try{await N.patch(t,Bm(L,hn,ys)),H({kind:"ok",title:{verificado:"Entrada verificada",devuelta:"Entrada devuelta a su autor","no-verificable":"Entrada marcada como no verificable"}[hn]??"Veredicto guardado",detail:L.id})}catch($e){throw $e instanceof le&&$e.code==="VERSION_CONFLICT"&&s.reload(),$e instanceof le&&($e.code==="OWN_ENTRY"||$e.code==="EVIDENCE_NOT_FOUND")&&ws($e.message),$e}_s(""),xs(""),ho();let re=await N.get("/verification/queue?clase=conocimiento&limit=5").catch(()=>{});yb(re?.results?.find($e=>$e.id!==L.id&&$e.autor!==n?.user.user)??null)}),Es=te(async()=>{await N.post(`${t}/evidence/check`),s.reload()}),Ss=te(async()=>{x(await N.post(`${t}/validate`)),I("entrada-validacion")}),Cs=te(async re=>{let $e=u.data?.commits??[],fo=$e[re],Kr=$e[re+1];if(!fo||!Kr)return;let Ab=await N.get(`${t}/history?limit=1&from=${Kr.sha}&to=${fo.sha}`);g({sha:fo.sha,title:`Cambios del commit ${de(fo.sha)} (${Y(fo.date)}, ${fo.author})`,diff:Ab.diff??{diff:"",truncated:!1}}),I("entrada-diff")}),Ts=te(async re=>{if(!L)return;let $e=await N.post(`${t}/restore`,{commit:re.sha,expected_version:L.version,motivo:C.trim()});H({kind:"ok",title:"Versión restaurada",detail:`Quedó como en ${de(re.sha)}; commit ${de($e.commit)}.`}),ho()}),xb=re=>{S(""),z(""),_(re)},wb=async()=>{if(!v)return;let re=C.trim();if(re.length<5||re.length>co){z(`Explique el motivo en 5 a ${co} caracteres: queda en el historial.`),I("restaurar-motivo");return}await Ts.run(v),_(null)};if(!r)return a`<${X} title="Entrada">
      <${Re} title="No existe esa entrada."><${W} to="/entradas">Volver a Entradas<//><//>
    <//>`;let Hr=L?String(L.frontmatter.titulo??o):o,Ct=!!(L&&ni(ie)),Rs=ai(ie),Ro=L&&!Ct?"view":l,yn=L&&!L.truncated?Xl(L.body):[],xn=L?b_(L,i):void 0,kr=L&&Ct?Ku(L.frontmatter,n?.user.role??"",L.truncated,L.contiene??0):[],As=L?Um(L):void 0,wn=no.failure&&A?Wu(no.failure.suggestion,A.operaciones):void 0,Ls=wn&&kr.includes(wn)?wn:void 0,Ps=no.failure?{...no.failure.error,...Ls&&L&&A?{action:{label:"Proponer este cambio",onClick:()=>Ne(Di(Ls,A,L.body,L.frontmatter))}}:{}}:null,kb=!!(L&&kr.includes("cambiar_campos")&&Qu(L.frontmatter)),Eb=(ke.data?.propuestas??[]).map(re=>re.id),Gr=s.loading&&!L?a`<${G} label="Cargando la entrada" />`:null,kn=L?wd(`entrada:${o}@`,`entrada:${o}@${L.version}`):[],Sb=kn.length?a`<section class="group/banner-warn p-4 px-3.5 py-2.5 border border-linea/70 rounded-lg bg-aviso-tenue shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="note">
        <p>Hay cambios sin guardar escritos sobre una versión anterior de esta entrada: la entrada cambió desde entonces. Compárelos con la actual y vuelva a hacerlos si hace falta.</p>
        ${T?a`<pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${g_(kn)}</pre>`:null}
        <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${y} variant="secondary" onClick=${()=>k(!T)}>${T?"Ocultar lo que había escrito":"Ver lo que había escrito"}<//>
          <${y}
            variant="secondary"
            onClick=${()=>{kd(kn.map(re=>re.key)),k(!1),ee(O+1)}}
          >
            Descartarlos
          <//>
        </div>
      </section>`:null,Ds=R&&(Ro==="fields"||Ro==="sections")?a`<${$m} conflict=${R} busy=${be.busy} onApply=${()=>be.run()} onDiscard=${nr} />`:null,En=L?`entrada:${o}@${L.version}`:"";if(L&&Ro==="fields")Gr=a`${Ds}${M?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Los cambios no se guardan aquí: al continuar, forman una propuesta que aprueba otro revisor o administrador.</p>`:null}
      <${Bc}
        fields=${Zt(ie,L.frontmatter,{repositorios:Array.isArray(Pe)?Pe.map(String):[],areas:Xe.data?.areas??[]})}
        draftKey=${`${En}#campos${M?"-propuesta":""}`}
        entryId=${L.id}
        search=${Le}
        busy=${no.busy}
        error=${M?null:Ps}
        onSubmit=${M?hb:no.submit}
        onCancel=${nr}
      />`;else if(L&&Ro==="sections")Gr=yn.length?a`${Ds}<${xm}
          sections=${yn}
          draftKey=${`${En}#secciones`}
          busy=${no.busy}
          error=${Ps}
          onSubmit=${no.submit}
          onCancel=${nr}
        />`:a`<${Re} title="Esta nota no tiene secciones que se puedan editar aquí."><${y} variant="secondary" onClick=${nr}>Volver<//><//>`;else if(L&&As&&Ro==="propose")Gr=kr.length?a`<${ym}
          kinds=${kr}
          initial=${ae}
          target=${As}
          state=${L.frontmatter.estado}
          incoming=${L.links.in}
          modules=${Qe.data??void 0}
          replacement=${{...ce,onSearch:()=>ce.onSearch()}}
          draftKey=${`${En}#propuesta`}
          busy=${wr.busy}
          error=${wr.failure?.error??null}
          serverFields=${wr.failure?.fields}
          onSubmit=${wr.submit}
          onCancel=${vs}
        />`:a`<${Re} title="Sobre esta nota no se proponen cambios desde aquí."><${y} variant="secondary" onClick=${vs}>Volver<//><//>`;else if(L){let re=a`<${mm}
      body=${L.body}
      title=${Hr}
      truncated=${L.truncated}
      raw=${m}
      onRaw=${f}
      known=${[...L.links.out,L.id]}
      viewLink=${$e=>Sm($e,{id:L.id,type:ie,project:ue})}
    />`;d==="ficha"&&(re=a`<${Tc} frontmatter=${L.frontmatter} path=${L.ruta} repository=${oe} />`),d==="enlaces"&&(re=a`<${gm} outgoing=${L.links.out} incoming=${L.links.in} />`),d==="opciones"&&(re=a`${je.error?a`<${P} ...${je.error} onRetry=${je.reload} />`:null}
        ${je.data?a`<${vm} options=${je.data.results} />`:je.loading?a`<${G} label="Cargando las opciones" />`:null}`),d==="historial"&&(re=a`${u.error?a`<${P} ...${u.error} onRetry=${u.reload} />`:null}
        ${u.data?a`<${rn} commits=${u.data.commits} shown=${$?.sha} onShowDiff=${Cs.run} onRestore=${i?xb:void 0} />
                ${u.hasMore?a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${y} variant="secondary" busy=${u.busy} onClick=${()=>u.more()}>Ver más<//></div>`:null}`:u.loading?a`<${G} label="Cargando el historial" />`:null}
        ${Cs.busy?a`<${G} label="Cargando los cambios" />`:null}
        ${$?a`<div id="entrada-diff" tabindex="-1"><${Ja} title=${$.title} diff=${$.diff.diff} truncated=${$.diff.truncated} /></div>`:null}`),Gr=a`${L.aviso?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
              ${L.aviso}${L.reemplazada_por?a` <${W} to=${`/entradas/${L.reemplazada_por}`}>Abrir ${L.reemplazada_por}<//>`:null}
            </p>`:null}
      ${$_(Mm(L))}
      <${hm} ids=${Eb} />
      ${b?a`<${wm} result=${b} />`:null}
      <div class="grid items-start gap-5 @min-[45rem]:[grid-template-columns:minmax(0,_1fr)_15.5rem] @min-[58rem]:[grid-template-columns:minmax(0,_1fr)_18.5rem]">
        <div class="group/detail-main grid gap-3.5 min-w-0 [&_[role=tabpanel]]:p-4 [&_[role=tabpanel]]:border [&_[role=tabpanel]]:rounded-xl [&_[role=tabpanel]]:border-linea/70 [&_[role=tabpanel]]:bg-superficie [&_[role=tabpanel]]:shadow-suave">
          <${vo} id="entrada" label="Partes de la entrada" tabs=${ie==="modulo"?m_:Qi} current=${d} onChange=${c}>${re}<//>
        </div>
        <aside class="group/detail-rail grid gap-3.5 min-w-0" aria-label="Verificación y uso">
          ${_n?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
                  <${D} level=${3}>Siguiente por verificar<//>
                  <p>${_n.titulo}</p>
                  <div><${W} to=${`/entradas/${_n.id}`} variant="primary">Abrir la siguiente<//></div>
                </section>`:null}
          ${Om(L.frontmatter,n?.user.role??"",L.revision_vencida===!0)?a`<${jm}
                choice=${hn}
                note=${ys}
                busy=${ks.busy}
                error=${_b}
                onChoice=${_s}
                onNote=${xs}
                onSubmit=${ks.run}
              />`:null}
          ${_e(n?.user.role??"","revisor")?a`<${Tm} evidence=${L.evidencia} busy=${Es.busy} onCheck=${Es.run} />`:null}
          <${Cm} reads=${L.lecturas} lastRead=${L.ultima_lectura} reports=${L.reportes} />
        </aside>
      </div>`}let Tt=Fm({editable:Ct,editsSections:Ct&&yn.length>0,proposes:kr.length>0,proposesFields:kb,retires:kr.includes("retirar"),admin:i}),Is=(re,$e)=>L?re==="secciones"?a`<${y} key=${re} variant=${$e} onClick=${()=>Io("sections")}>Editar secciones<//>`:re==="campos"?a`<${y} key=${re} variant=${$e} onClick=${()=>hs(!1)}>Editar campos<//>`:re==="proponer"?a`<${y} key=${re} variant=${$e} onClick=${()=>Ne(Nr("",L.frontmatter))}>Proponer un cambio<//>`:re==="proponer-campos"?a`<${y} key=${re} variant=${$e} onClick=${()=>hs(!0)}>Proponer un cambio de campos<//>`:null:null,Bs=L?{validar:{key:"validar",label:Ss.busy?"Validando…":"Validar",onSelect:Ss.run},auditoria:{key:"auditoria",label:"Ver en la auditoría",to:ua({entrada:L.id})},retirar:{key:"retirar",label:"Retirar esta entrada",danger:!0,onSelect:()=>Ne(Nr("retirar",L.frontmatter))}}:{},Cb=L&&Ro==="view"?a`<${Yt} id="entrada-mas" items=${Tt.more.flatMap(re=>Bs[re]?[Bs[re]]:[])} />
          ${xn?a`<${W} to=${xn.to} variant="secondary">${xn.label}<//>`:null}
          ${Tt.beside.map(re=>Is(re,"secondary"))}
          ${Tt.main?Is(Tt.main,"primary"):null}`:null,Sn=L?L.frontmatter.estado_cambio??L.frontmatter.estado_decision??L.frontmatter.estado_proyecto:void 0,Cn=L?.frontmatter.estado,Tb=L&&Ro==="view"?a`<${J}>${Ve(ie)}<//>
          ${Sn?a`<${wo} value=${Sn} />`:null}
          ${!Sn||Cn&&Cn!=="vigente"?a`<${wo} value=${Cn} />`:null}
          ${L.frontmatter.verificacion?a`<${Co} value=${L.frontmatter.verificacion} />`:null}`:null,Rb=L&&Ro==="view"?a`<code class="text-nota text-suave">${L.id}</code>
          <${om} steps=${Sc(L.frontmatter)} />
          ${Rs?a`<span>No se edita aquí: ${Rs}.</span>`:null}`:null,Rt=`Editar ${Hr}`;return Ro==="view"?Rt=Hr:Ro==="propose"?Rt=`Proponer un cambio en ${Hr}`:Ro==="fields"&&M&&(Rt=`Proponer un cambio de campos en ${Hr}`),a`<${X} title=${Rt} badges=${Tb} meta=${Rb} mark=${a`<${So} type=${ie} size="lg" />`} actions=${Cb}>
    ${s.error?a`<${P} ...${s.error} onRetry=${s.reload} />`:null}
    ${Sb}
    ${Gr}
    <${Ce}
      id="restaurar"
      open=${v!==null}
      title="¿Volver a esta versión?"
      description=${v?`La nota queda como la dejó el commit ${de(v.sha)} (${Y(v.date)}). Es un cambio nuevo: el historial conserva todo.`:""}
      confirmLabel="Restaurar"
      busy=${Ts.busy}
      onConfirm=${wb}
      onCancel=${()=>_(null)}
    >
      <${E} id="restaurar-motivo" label="Motivo" error=${w}>
        <${se}
          id="restaurar-motivo"
          value=${C}
          onInput=${re=>{S(re),z("")}}
          rows=${3}
          maxLength=${co}
          invalid=${!!w}
          describedBy=${w?"restaurar-motivo-error":void 0}
          required
        />
      <//>
    <//>
  <//>`}var v_={construido:{label:"Construido",tone:"ok"},sin_cambios:{label:"Sin cambios",tone:"neutral"},error:{label:"Error",tone:"danger"}},h_={sondeo:"Sondeo",panel:"Panel",webhook:"Webhook"};function Hm({jobs:e}){return a`<${pe}
    caption="Últimos trabajos del constructor"
    columns=${[{key:"inicio",label:"Inicio",nowrap:!0,render:r=>Y(r.inicio)},{key:"repositorio",label:"Repositorio",render:r=>a`<span class="block font-medium group-[&]/row-link:font-semibold group-[&]/row-link:text-tinta group-[:hover]/row-link:text-accion group-[:hover]/row-link:underline">${r.proyecto} · ${r.repo}</span>
          <span class="block text-nota text-tenue">${r.rama}${r.commit?a` · <code>${de(r.commit)}</code>`:null}</span>`},{key:"origen",label:"Origen",nowrap:!0,render:r=>h_[r.origen]??r.origen},{key:"resultado",label:"Resultado",render:r=>{let t=v_[r.resultado]??{label:r.resultado,tone:"neutral"};return a`<${J} tone=${t.tone} dot>${t.label}<//>${r.de_cero?a`<span class="block text-nota text-tenue">de cero</span>`:null}
          ${r.error?a`<span class="block text-nota text-tenue">${r.error}</span>`:null}`}},{key:"duracion",label:"Duración",nowrap:!0,render:r=>`${(r.duracion_ms/1e3).toLocaleString("es",{maximumFractionDigits:1})} s`}]}
    rows=${e}
    rowKey=${r=>`${r.proyecto}/${r.repo}@${r.rama}:${r.inicio}`}
    empty="El constructor todavía no informó trabajos."
  />`}function Gm({process:e,now:o,busy:r,onAction:t}){let n=Mp(e.estado),i=e.estado==="encendido",s=e.desde?a` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${xo(e.desde,o)} (${Y(e.desde)})</span>`:null,l=[{label:"Proceso",value:a`<${J} tone=${n.tone} dot>${n.label}<//>${i&&e.pid?a` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">proceso ${e.pid}</span>`:null}${s}`}];return e.estado==="reiniciando"&&e.proximo_intento&&l.push({label:"Próximo intento",value:a`${Y(e.proximo_intento)} <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">(intento ${e.intento??1} seguido)</span>`}),e.mensaje&&l.push({label:"Motivo",value:e.mensaje}),l.push({label:"Carpeta de espejos",value:a`<code>${e.espejos}</code>`},{label:"graphify",value:a`<code>${e.graphify.programa}</code>${e.graphify.version?a` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">versión ${e.graphify.version}</span>`:null}`}),a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <${fe} items=${l} />
    ${t?a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
            ${i||e.estado==="reiniciando"?a`<${y} variant="secondary" busy=${r==="reiniciar"} disabled=${r!==void 0} onClick=${()=>t("reiniciar")}>Reiniciar<//>
                    <${y} variant="danger" busy=${r==="detener"} disabled=${r!==void 0} onClick=${()=>t("detener")}>Detener<//>`:a`<${y} busy=${r==="encender"} disabled=${r!==void 0} onClick=${()=>t("encender")}>Encender<//>`}
          </div>`:null}
    <${D} level=${3}>Registro<//>
    ${e.registro.length?a`<pre class="max-h-80 m-0 p-3.5 wrap-anywhere overflow-y-auto border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap" tabindex="0" aria-label="Últimas líneas del constructor">${e.registro.join(`
`)}</pre>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Sin líneas todavía: aparecen cuando el constructor arranca.</p>`}
  </div>`}var Km=[{field:"intervaloMinutos",label:"Revisar cada (minutos)",hint:"Cada cuánto pregunta a GitLab por cada repositorio; un proyecto puede tener los suyos.",type:"number",min:"1",max:"1440"},{field:"paralelo",label:"Trabajos a la vez",hint:"Cuántos repositorios mira o construye al mismo tiempo.",type:"number",min:"1",max:"16"},{field:"pesados",label:"Pesados a la vez",hint:"Cuántos de esos pueden ser construcciones pesadas; el resto queda para las livianas.",type:"number",min:"1",max:"16"},{field:"umbralPesadoMinutos",label:"Pesada desde (minutos)",hint:"Una construcción es pesada si la última de su repositorio tardó más, o si nunca se hizo.",type:"number",min:"1",max:"600"},{field:"ventana_desde",label:"Ventana: desde",hint:"Las reconstrucciones de cero programadas de los pesados esperan esta franja.",type:"time"},{field:"ventana_hasta",label:"Ventana: hasta",hint:"Puede pasar la medianoche; la misma hora dos veces es cualquier hora.",type:"time"},{field:"reconstruirCadaDias",label:"De cero cada (días)",hint:"Aunque no cambie nada, cada cuántos días se construye de cero.",type:"number",min:"1",max:"365"},{field:"horaReconstruccion",label:"Desde la hora",hint:"A partir de qué hora de ese día (0 a 23).",type:"number",min:"0",max:"23"}];function Qm({initial:e,busy:o,error:r,onSubmit:t}){let[n,i]=h(e),[s,l]=h({}),p=he();return a`<form class="grid gap-4 max-w-none p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${c=>{if(c.preventDefault(),o)return;let m=ec(n);l(m);let f=Km.find(({field:u})=>m[u]);f?p(`constructor-${f.field}`):t(n)}} noValidate>
    ${r?a`<${P} ...${r} />`:null}
    <div class="group/grid grid items-start gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(19rem,_100%),_1fr))]">
      ${Km.map(({field:c,label:m,hint:f,type:u,min:$,max:g})=>{let b=`constructor-${c}`;return a`<${E} key=${c} id=${b} label=${m} hint=${f} error=${s[c]}>
          <${q}
            id=${b}
            type=${u}
            min=${$}
            max=${g}
            value=${n[c]}
            onInput=${x=>{i(v=>({...v,[c]:x})),l(v=>({...v,[c]:void 0}))}}
            invalid=${!!s[c]}
            describedBy=${`${b}-hint${s[c]?` ${b}-error`:""}`}
          />
        <//>`})}
    </div>
    <div class="group/actions flex flex-wrap items-center gap-2 justify-end group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${y} type="submit" busy=${o}>Guardar<//>
    </div>
  </form>`}function Wm({builder:e,now:o}){let r=zp(e.gitlab,o),t=e.latido?a`${xo(e.latido,o)} <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">(${Y(e.latido)})</span>`:a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">nunca informó</span>`,{constructor:n}=e,i=(e.en_curso??[]).filter(l=>l.fase==="construir"),s=e.en_espera??[];return a`<${fe}
    items=${[{label:"Último informe",value:e.sin_latido?a`<${J} tone="danger" dot>Sin latido<//> ${t}`:e.esperado?a`<${J} tone="ok" dot>Vivo<//> ${t}`:t},{label:"Construyendo",value:i.length?a`<ul class="grid gap-1 p-0 list-none">
              ${i.map(l=>a`<li key=${`${l.proyecto}/${l.repo}`}><strong>${l.proyecto}/${l.repo}</strong>: ${xa(l,o)}</li>`)}
            </ul>`:a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">nada en este momento</span>`},{label:"En espera",value:s.length?a`<ul class="grid gap-1 p-0 list-none">
              ${s.map(l=>a`<li key=${`${l.proyecto}/${l.repo}`}>${l.proyecto}/${l.repo} <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">(${jp(l.motivo)})</span></li>`)}
            </ul>`:a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">nada</span>`},{label:"Pedidos del panel",value:String(e.cola.length)},{label:"GitLab",value:a`<${J} tone=${r.tone} dot>${r.label}<//> <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${r.detail}</span>`},{label:"graphify",value:e.graphify??"—"},{label:"Espejos",value:_i(e.espejos_bytes)},{label:"Disco libre",value:_i(e.disco_libre_bytes)},{label:"Cómo trabaja",value:Fp(n)},{label:"Webhook de GitLab",value:a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Sin activar: espera que TI permita a GitLab llamar al servidor (SC-2026-005).</span>`}]}
  />`}function __({id:e,values:o,errors:r,replacing:t,suggestions:n,onChange:i}){let s=l=>`${e}-${l}-hint${r[l]?` ${e}-${l}-error`:""}`;return a`
    ${t?null:a`<${E}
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
    <${E} id=${`${e}-token`} label="Token" hint="Con read_repository. No se vuelve a mostrar." error=${r.token}>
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
    <${E} id=${`${e}-usuario`} label="Usuario" hint="El de un deploy token (gitlab+deploy-token-…), o oauth2 con un token de acceso." error=${r.usuario}>
      <${q}
        id=${`${e}-usuario`}
        value=${o.usuario}
        onInput=${l=>i({usuario:l})}
        invalid=${!!r.usuario}
        describedBy=${s("usuario")}
      />
    <//>
    <${E} id=${`${e}-vence_en`} label="Vence" hint="Opcional: avisa 14 días antes." error=${r.vence_en}>
      <${q}
        id=${`${e}-vence_en`}
        type="date"
        value=${o.vence_en}
        onInput=${l=>i({vence_en:l})}
        invalid=${!!r.vence_en}
        describedBy=${s("vence_en")}
      />
    <//>
    <${E} id=${`${e}-nota`} label="Nota" hint="Opcional: quién lo creó en GitLab, para qué." error=${r.nota}>
      <${q}
        id=${`${e}-nota`}
        value=${o.nota}
        onInput=${l=>i({nota:l})}
        invalid=${!!r.nota}
        describedBy=${s("nota")}
      />
    <//>`}function Ym({id:e,initial:o,replacing:r,suggestions:t,busy:n,submitLabel:i,onSubmit:s,onCancel:l}){let[p,d]=h(o),[c,m]=h({});return a`<form class="grid gap-4 max-w-3xl @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${async u=>{if(u.preventDefault(),n)return;let $=Kp(p,{replacing:r});m($),!Object.keys($).length&&await s(p)&&d(r?{...p,token:""}:{...wa})}} noValidate>
    <${__}
      id=${e}
      values=${p}
      errors=${c}
      replacing=${r}
      suggestions=${t}
      onChange=${u=>{d($=>({...$,...u})),m({})}}
    />
    <div class="group/actions flex flex-wrap items-center gap-2 justify-end group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      ${l?a`<${y} variant="secondary" onClick=${l}>Cancelar<//>`:null}
      <${y} type="submit" busy=${n}>${i}<//>
    </div>
  </form>`}function y_(e){if(!e.vence_en)return a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">—</span>`;let o=e.dias_para_vencer??0;return o<0?a`<${J} tone="danger" dot>Vencida<//> <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.vence_en}</span>`:o<=14?a`<${J} tone="warn" dot>En ${o} días<//> <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.vence_en}</span>`:e.vence_en}function Xm({view:e,busy:o,onAdd:r,onReplace:t,onRemove:n}){let[i,s]=h(null),l=e.credenciales.find(d=>d.id===i),p=[{key:"alcance",label:"Alcance",render:d=>a`<code>${d.alcance}</code>`},{key:"usuario",label:"Usuario",render:d=>d.usuario},{key:"repos",label:"Repositorios",render:d=>d.repos.length?a`<span title=${d.repos.map(qo).join(`
`)}>${d.repos.length}</span>`:a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">ninguno</span>`},{key:"gitlab",label:"GitLab",render:d=>{let c=Gp(d.gitlab?.estado);return a`<${J} tone=${c.tone} dot>${c.label}<//>${d.gitlab?a` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${Y(d.gitlab.en)}</span>`:null}`}},{key:"vence",label:"Vence",render:y_},{key:"cargada",label:"Cargada",render:d=>a`${d.cargada_por} <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${Y(d.cargada_en)}</span>`},{key:"acciones",label:"Acciones",nowrap:!0,render:d=>a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${y} size="sm" variant="secondary" onClick=${()=>s(d.id)}>Reemplazar token<//>
          <${y} size="sm" variant="danger" busy=${o===d.id} onClick=${()=>n(d)}>Quitar<//>
        </div>`}];return a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      ${e.modo==="cuenta"?"Sin credenciales cargadas, el constructor entra a GitLab con la cuenta de Windows del servidor (su git y su administrador de credenciales). Con una o más, cada repositorio usa la de su grupo y uno sin credencial no se trae.":"Cada repositorio usa la credencial de su grupo (el alcance más largo que lo contiene); uno sin credencial no se trae. Los tokens no se vuelven a mostrar."}
    </p>
    <${pe}
      caption="Credenciales de GitLab"
      columns=${p}
      rows=${e.credenciales}
      rowKey=${d=>d.id}
      empty="Sin credenciales cargadas"
    />
    ${e.modo==="panel"&&e.sin_credencial.length?a`<div class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="note">
            <${J} tone="danger" dot>${e.sin_credencial.length} sin credencial<//>
            <p>Estos repositorios no se traen de GitLab hasta que una credencial los cubra: ${e.sin_credencial.map(qo).join(", ")}.</p>
          </div>`:null}
    ${l?a`<${D} level=${3}>Reemplazar el token de ${l.alcance}<//>
            <${Ym}
              key=${l.id}
              id=${`credencial-${l.id}`}
              initial=${{...wa,alcance:l.alcance,usuario:l.usuario,nota:l.nota??"",vence_en:l.vence_en??""}}
              replacing=${!0}
              suggestions=${[]}
              busy=${o===l.id}
              submitLabel="Reemplazar"
              onSubmit=${async d=>{let c=await t(l,d);return c&&s(null),c}}
              onCancel=${()=>s(null)}
            />`:a`<${D} level=${3}>Cargar una credencial<//>
            <${Ym}
              id="credencial-nueva"
              initial=${wa}
              replacing=${!1}
              suggestions=${e.sugeridos}
              busy=${o==="nueva"}
              submitLabel="Cargar"
              onSubmit=${r}
            />`}
  </div>`}var xt=e=>`${e.proyecto}/${e.repo}@${e.rama}`;function x_(e,o){if(e.en_curso?.fase==="construir")return xa(e.en_curso,o,e.ultima_construccion_ms);if(e.pedido)return`${e.pedido.modo==="actualizar"?"actualización pedida":"reconstrucción pedida"} por ${e.pedido.pedido_por} ${xo(e.pedido.pedido_en,o)}`;if(e.estado==="en_cola")return"espera un lugar para construcciones pesadas";if(e.estado==="fallido"&&e.ultimo_trabajo?.error)return e.ultimo_trabajo.error;if(!e.grafo)return"todavía sin grafo";if(!e.activo)return"fuera del plan del constructor"}function zr({rows:e,now:o,showProject:r=!0,busyKey:t,onUpdate:n,onRebuild:i,onRemove:s,empty:l="Todavía no hay grafos de código."}){let p=[...r?[{key:"proyecto",label:"Proyecto",nowrap:!0,render:d=>d.proyecto}]:[],{key:"repositorio",label:"Repositorio",render:d=>a`<span class="block font-medium group-[&]/row-link:font-semibold group-[&]/row-link:text-tinta group-[:hover]/row-link:text-accion group-[:hover]/row-link:underline">${d.repo==="_contratos"?"Contratos entre repositorios":d.repo}</span>
          <span class="block text-nota text-tenue">${d.rama||"rama por omisión"}</span>`},{key:"commit",label:"Commit",nowrap:!0,render:d=>d.grafo?a`<code>${de(d.grafo.commit)}</code>${d.grafo.fecha_commit?a`<span class="block text-nota text-tenue">${Oe(d.grafo.fecha_commit)}</span>`:null}`:"—"},{key:"enviado",label:"Enviado",nowrap:!0,render:d=>d.grafo?xo(d.grafo.enviado_en,o):"—"},{key:"nodos",label:"Nodos",nowrap:!0,render:d=>d.grafo?d.grafo.nodos.toLocaleString("es"):"—"},{key:"estado",label:"Estado",render:d=>{let{label:c,tone:m}=qp(d.estado),f=x_(d,o);return a`<${J} tone=${m} dot>${c}<//>${f?a`<span class="block text-nota text-tenue">${f}</span>`:null}`}}];return(n||i||s)&&p.push({key:"acciones",label:"Acciones",nowrap:!0,render:d=>{let c=t===xt(d),m=d.activo&&d.repo!=="_contratos",f=d.pedido!==void 0&&d.pedido.modo!=="actualizar";return a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          ${n&&m?a`<${y} size="sm" variant="secondary" busy=${c} disabled=${!!d.pedido} onClick=${()=>n(d)}>Actualizar<//>`:null}
          ${i&&m?a`<${y} size="sm" variant="ghost" disabled=${c||f} onClick=${()=>i(d)}>Reconstruir de cero<//>`:null}
          ${s&&d.grafo?a`<${y} size="sm" variant="ghost" disabled=${c} onClick=${()=>s(d)}>Borrar<//>`:null}
        </div>`}}),a`<${pe} caption="Grafos de código" columns=${p} rows=${e} rowKey=${xt} empty=${l} />`}function tr(e,o,r){K(()=>{if(!e)return;let t=setInterval(()=>{document.visibilityState==="visible"&&o()},r);return()=>clearInterval(t)},[e,o,r])}var w_={encender:e=>({title:"Constructor encendido",detail:`Corre como el proceso ${e.pid??"—"} y empieza su primer ciclo ahora; el servidor lo arranca solo cada vez que se levanta.`}),detener:()=>({title:"Constructor detenido",detail:"Los grafos dejan de renovarse hasta que lo encienda otra vez."}),reiniciar:e=>({title:"Constructor reiniciado",detail:`Corre otra vez, como el proceso ${e.pid??"—"}.`})};function Jm(e){let[o,r]=h(void 0),[t,n]=h(!1),i=async p=>{r(p);try{let d=await N.post("/graphs/builder/process",{accion:p});d.estado==="fallo"?H({kind:"error",title:"El constructor no arrancó",detail:d.mensaje??""}):H({kind:"ok",...w_[p](d)}),e()}catch(d){let{title:c,detail:m,requestId:f}=Se(d);H({kind:"error",title:c,detail:m,reference:f})}finally{r(void 0),n(!1)}},s=p=>{p==="detener"?n(!0):i(p)},l=a`<${Ce}
    id="detener-constructor"
    open=${t}
    title="¿Detener el constructor?"
    description="Corta lo que esté construyendo y los grafos dejan de renovarse desde GitLab hasta que lo encienda otra vez. Tampoco arranca al levantar el servidor."
    confirmLabel="Detener"
    tone="danger"
    busy=${o==="detener"}
    onConfirm=${()=>i("detener")}
    onCancel=${()=>n(!1)}
  />`;return{busy:o,act:s,dialog:l}}function Zm(e){let[o,r]=h(void 0),[t,n]=h(null),i=async(c,m,f)=>{r(c);try{return await m(),H({kind:"ok",...f}),e(),!0}catch(u){let{title:$,detail:g,requestId:b}=Se(u);return H({kind:"error",title:$,detail:g,reference:b}),!1}finally{r(void 0)}},s=c=>i("nueva",()=>N.post("/graphs/credentials",Qp(c)),{title:"Credencial cargada",detail:"El constructor la recibe ahora y la prueba con GitLab en su próximo minuto."}),l=(c,m)=>i(c.id,()=>N.put(`/graphs/credentials/${encodeURIComponent(c.id)}`,Wp(m)),{title:"Token reemplazado",detail:`${c.alcance}: el constructor usa el nuevo desde su próxima llamada a GitLab.`}),p=async()=>{if(!t)return;let c=t;await i(c.id,()=>N.del(`/graphs/credentials/${encodeURIComponent(c.id)}`),{title:"Credencial quitada",detail:`${c.alcance}: sus repositorios no se traen hasta que otra credencial los cubra.`})&&n(null)},d=a`<${Ce}
    id="quitar-credencial"
    open=${t!==null}
    title="¿Quitar esta credencial?"
    description=${t?`Se borra la credencial de ${t.alcance}. ${t.repos.length} repositorio(s) dejan de traerse de GitLab hasta que otra los cubra. El token sigue vigente en GitLab: revóquelo ahí si ya no se usa.`:""}
    confirmLabel="Quitar"
    tone="danger"
    busy=${t!==null&&o===t.id}
    onConfirm=${p}
    onCancel=${()=>n(null)}
  />`;return{busy:o,add:s,replace:l,askRemove:n,dialog:d}}function dn(e){let[o,r]=h(void 0),[t,n]=h(null),[i,s]=h(!1),l=async(u,$,g)=>{r(u);try{await N.post("/graphs/rebuild",$),H({kind:"ok",...g}),e()}catch(b){let{title:x,detail:v,requestId:_}=Se(b);H({kind:"error",title:x,detail:v,reference:_})}finally{r(void 0)}},p=u=>l(xt(u),{project:u.proyecto,repositorio:u.repo,modo:"actualizar"},{title:"Actualización pedida",detail:`${u.repo}: el constructor pregunta a GitLab en su próximo minuto y construye solo si cambió.`}),d=u=>l(xt(u),{project:u.proyecto,repositorio:u.repo,modo:"reconstruir"},{title:"Reconstrucción pedida",detail:`${u.repo} se construye de cero: el constructor lo toma en su próximo minuto.`}),c=u=>l(`proyecto:${u}`,{project:u,modo:"actualizar"},{title:"Actualización pedida",detail:`Todos los repositorios de ${u}: el constructor pregunta a GitLab en su próximo minuto.`}),m=async()=>{if(t){s(!0);try{let u=new URLSearchParams({project:t.proyecto,repositorio:t.repo,rama:t.rama});await N.del(`/graphs?${u}`),H({kind:"ok",title:"Grafo borrado",detail:`${t.repo} en ${t.rama}: el próximo envío del constructor lo trae de nuevo si sigue activo.`}),n(null),e()}catch(u){let{title:$,detail:g,requestId:b}=Se(u);H({kind:"error",title:$,detail:g,reference:b})}finally{s(!1)}}},f=a`<${Ce}
    id="borrar-grafo"
    open=${t!==null}
    title="¿Borrar este grafo?"
    description=${t?`Se borra el grafo de ${t.repo} en la rama ${t.rama} del proyecto ${t.proyecto}. Los agentes dejan de consultarlo hasta que el constructor envíe otro.`:""}
    confirmLabel="Borrar"
    tone="danger"
    busy=${i}
    onConfirm=${m}
    onCancel=${()=>n(null)}
  />`;return{busyKey:o,update:p,rebuild:d,updateProject:c,askRemove:n,dialog:f}}function ef({params:e={}}){let o=Te(),r=_e(o?.user.role??"","admin"),t=Ho(o?.user),{tabs:n,opening:i}=Hp(t,e.pestana),[s,l]=h(i),p=B("/graphs"),d=B("/graphs/builder"),c=B("/graphs/builder/process"),m=B(t?"/graphs/credentials":null),f=Jr(()=>{p.reload(),d.reload(),c.reload(),m.reload()},[p.reload,d.reload,c.reload,m.reload]);tr(Lr(p.data,d.data)||Np(c.data),f,15e3);let u=dn(f),$=Jm(f),g=Zm(f),b=ve(async v=>{await N.put("/graphs/config/constructor",oc(v)),H({kind:"ok",title:"Ajustes guardados",detail:"El constructor los toma en su próximo minuto."}),d.reload()}),x=Date.now();return a`<${X}
    help=${Fe("/grafos")}
    title="Grafos de código"
    description="Los grafos que consultan los agentes por el MCP kb-grafos, y el constructor que los mantiene al día desde GitLab."
    actions=${a`<${y} variant="secondary" busy=${p.loading||d.loading} onClick=${f}>Actualizar<//>`}
  >
    <${vo} id="grafos" label="Partes de los grafos" tabs=${n} current=${s} onChange=${l}>
    ${s==="grafos"?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="grafos-lista">
      <${D} level=${2} id="grafos-lista">Grafos<//>
      ${p.error?a`<${P} ...${p.error} onRetry=${p.reload} />`:null}
      ${p.data?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
                Un grafo sin enviar en más de ${p.data.dias_aviso} días avisa: su constructor puede haberse detenido. Los repositorios activos sin grafo
                aparecen también.
              </p>
              <${zr}
                rows=${p.data.grafos}
                now=${x}
                busyKey=${u.busyKey}
                onUpdate=${r?u.update:void 0}
                onRebuild=${r?u.rebuild:void 0}
                onRemove=${r?u.askRemove:void 0}
              />`:p.loading?a`<${G} label="Cargando los grafos" />`:null}
    </section>`:null}
    ${s==="constructor"?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="grafos-constructor">
      <${D} level=${2} id="grafos-constructor">Constructor<//>
      ${c.error?a`<${P} ...${c.error} onRetry=${c.reload} />`:null}
      ${c.data?a`<${Gm}
              process=${c.data}
              now=${x}
              busy=${$.busy}
              onAction=${t?$.act:void 0}
            />`:c.loading?a`<${G} label="Cargando el proceso del constructor" />`:null}
      <${D} level=${3}>Su último informe<//>
      ${d.error?a`<${P} ...${d.error} onRetry=${d.reload} />`:null}
      ${d.data?a`<${Wm} builder=${d.data} now=${x} />
              <${D} level=${3}>Últimos trabajos<//>
              <${Hm} jobs=${d.data.trabajos} />`:d.loading?a`<${G} label="Cargando el estado del constructor" />`:null}
      ${t&&d.data?a`<${D} level=${3}>Cómo trabaja<//>
              <${Qm}
                key=${JSON.stringify(d.data.constructor)}
                initial=${Zp(d.data.constructor)}
                busy=${b.busy}
                error=${b.failure?.error??null}
                onSubmit=${b.submit}
              />`:null}
    </section>`:null}
    ${t&&s==="credenciales"?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="grafos-credenciales">
            <${D} level=${2} id="grafos-credenciales">Credenciales de GitLab<//>
            ${m.error?a`<${P} ...${m.error} onRetry=${m.reload} />`:null}
            ${m.data?a`<${Xm}
                    view=${m.data}
                    busy=${g.busy}
                    onAdd=${g.add}
                    onReplace=${g.replace}
                    onRemove=${g.askRemove}
                  />`:m.loading?a`<${G} label="Cargando las credenciales" />`:null}
          </section>`:null}
    <//>
    ${r?u.dialog:null}
    ${t?$.dialog:null}
    ${t?g.dialog:null}
  <//>`}var k_={problem:"danger",warning:"warn",pending:"warn"};function E_(e,o){return e.length?a`<span class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
    ${e.map(r=>r.kind==="abrir"?a`<${W} key=${r.label} to=${r.to} variant="secondary">${r.label}<//>`:o?a`<${y} key=${r.label} variant="secondary" size="sm" onClick=${()=>o(r)}>${r.label}<//>`:null)}
  </span>`:null}function S_(e,o,r){return a`<li key=${o} class="flex flex-wrap items-baseline gap-x-2 gap-y-1 px-3 py-2 rounded-lg bg-hundido [&_code]:px-1 [&_code]:[border-radius:0.25rem] [&_code]:bg-superficie">
    ${(e.refs??[]).map(t=>a`<${Ie} key=${t} id=${t} />`)}
    ${(e.paths??[]).map(t=>a`<code key=${t} class="wrap-anywhere">${t}</code>`)}
    ${e.detail?a`<span class="text-nota text-suave basis-full">${e.detail}</span>`:null}
    ${E_(e.actions??[],r)}
  </li>`}function of({check:e,onAction:o}){let r=`salud-${e.key}`;return a`<section class="group/health-check grid content-start gap-1 p-4 px-3.5 py-2.5 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 [&_p]:text-nota group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" data-limpio=${e.findings.length?void 0:""} aria-labelledby=${r}>
    <header class="flex items-center justify-between gap-3">
      <${D} level=${3} id=${r}>${e.label}<//>
      <${J} tone=${e.count?k_[e.kind]:"ok"}>${e.count}<//>
    </header>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.help}</p>
    ${e.findings.length?a`<ul class="grid gap-1.5 p-0 list-none">${e.findings.map((t,n)=>S_(t,n,o))}</ul>`:null}
  </section>`}var C_=[{kind:"problem",title:"Problemas"},{kind:"warning",title:"Avisos"},{kind:"pending",title:"Trabajo pendiente"}];function rf({report:e,onAction:o}){let{found:r,clean:t}=vc(wi(e)),n=Pa(e);return a`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <p class=${n?"px-3 py-2 rounded-lg bg-error-tenue font-medium text-error":"px-3 py-2 rounded-lg bg-ok-tenue font-medium text-ok"}>
      ${n?Q(n,"problema","problemas"):"Sin problemas"} en ${Q(e.entradas,"entrada revisada","entradas revisadas")}.
      ${e.calculado_en?` Revisado el ${Y(e.calculado_en)}.`:""}
    </p>
    ${C_.map(i=>{let s=r.filter(l=>l.kind===i.kind);return s.length?a`<section key=${i.kind} class="group/stack grid gap-4 @min-[40rem]:grid-cols-2 @min-[40rem]:gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 @min-[40rem]:[&>:not([data-limpio])]:[grid-column:span_2_/_span_2]" aria-labelledby=${`salud-${i.kind}`}>
            <${D} level=${2} id=${`salud-${i.kind}`}>${i.title}<//>
            ${s.map(l=>a`<${of} key=${l.key} check=${l} onAction=${o} />`)}
          </section>`:null})}
    <${$a} id="salud-en-orden" lead="Estas comprobaciones no encontraron nada." checks=${t.map(i=>({key:i.key,text:i.label}))} />
  </div>`}var Wi="/health/repairs";function T_(e){return`${Wi}/documents/${e}/archivo`}function R_(e){return`/health/notes?${new URLSearchParams({ruta:e})}`}function tf(){let e=B("/health"),[o,r]=h(null),[t,n]=h(null),[i,s]=h(null),l=te(async()=>{await N.post("/health/refresh",{},{timeoutMs:ot}),e.reload()}),p=u=>{H({kind:"ok",title:"Reparado",detail:u.commit?`${u.detalle} (commit ${de(u.commit)}).`:`${u.detalle}.`}),e.reload()},d=te(async u=>p(await N.post(Wi,u))),c=te(async u=>{s(await N.get(R_(u)))}),m=u=>{u.kind==="reparar"?u.confirm?r(u):d.run(u.body):u.kind==="subir"?n(u.id):u.kind==="editar"&&c.run(u.ruta)},f=async()=>{o&&(await d.run(o.body),r(null))};return a`<${X}
    help=${Fe("/salud")}
    title="Salud del vault"
    actions=${a`<${y} variant="secondary" busy=${l.busy||e.loading} onClick=${l.run}>Revisar de nuevo<//>`}
  >
    ${e.error?a`<${P} ...${e.error} onRetry=${e.reload} />`:null}
    ${t?a`<${A_} id=${t} onDone=${u=>{n(null),p(u)}} onCancel=${()=>n(null)} />`:null}
    ${i?a`<${L_} note=${i} onDone=${u=>{s(null),p(u)}} onCancel=${()=>s(null)} />`:null}
    ${e.data?a`<${rf} report=${e.data} onAction=${m} />`:e.loading?a`<${G} label="Revisando el vault" />`:null}
    <${Ce}
      id="salud-reparar"
      open=${o!==null}
      title=${o?`¿${o.label}?`:""}
      description=${o?.confirm??""}
      confirmLabel=${o?.label??"Confirmar"}
      busy=${d.busy}
      onConfirm=${f}
      onCancel=${()=>r(null)}
    />
  <//>`}function A_({id:e,onDone:o,onCancel:r}){let[t,n]=h(null),i=er(),s=async()=>{if(!t)return;let l=await i.send(T_(e),t);l&&o(l)};return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="salud-subir">
    <${D} level=${2} id="salud-subir">El archivo de ${e}<//>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Se acepta solo el archivo que registró la ficha: su huella SHA-256 tiene que ser la misma. Para otro, use «Nueva versión» en el documento.</p>
    <${Oo} id="salud-archivo" label="Archivo" file=${t} onChange=${n} disabled=${i.busy} />
    <${Jo} id="salud-progreso" progress=${i.progress} failure=${i.failure} />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${y} busy=${i.busy} disabled=${!t} onClick=${s}>Subir el archivo<//>
      <${y} variant="secondary" onClick=${r}>Cancelar<//>
    </div>
  </section>`}function L_({note:e,onDone:o,onCancel:r}){let[t,n]=h(e.contenido),i=te(async()=>{o(await N.post(Wi,{tipo:"nota_que_no_carga",ruta:e.ruta,contenido:t}))});return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="salud-nota">
    <${D} level=${2} id="salud-nota">Corregir <code>${e.ruta}</code><//>
    <p class="group/banner-error px-3.5 py-2.5 rounded-lg bg-error-tenue" role="note">No carga: ${e.error}</p>
    <${E} id="salud-contenido" label="Texto de la nota" hint="Se guarda solo si carga y cumple las reglas del vault; pide confirmar la sesión con el código del segundo factor.">
      <${se} id="salud-contenido" value=${t} onInput=${n} rows=${18} describedBy="salud-contenido-hint" />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${y} busy=${i.busy} onClick=${i.run}>Guardar<//>
      <${y} variant="secondary" onClick=${r}>Cancelar<//>
    </div>
  </section>`}function pn({today:e}){let{adopcion:o,curacion:r,confianza:t,uso:n,cobertura:i}=e,s=(l,p,d)=>a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby=${l}>
      <h2 id=${l} class="mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0">${p}</h2>
      <${fe} items=${d} figures />
    </section>`;return a`<div class="group/grid grid items-start gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(19rem,_100%),_1fr))]">
    ${s("hoy-adopcion","Adopción",[{label:`Con el kit al día (${o.kit})`,value:jo(o.con_kit_al_dia,o.personas)}])}
    ${s("hoy-curacion","Curación",[{label:"Conocimiento por verificar",value:String(r.cola_conocimiento)},{label:"Catálogo por aceptar",value:String(r.cola_catalogo)},{label:"Espera (mediana)",value:mr(r.antiguedad_mediana_dias,"días")},{label:"La que más espera",value:mr(r.antiguedad_maxima_dias,"días")}])}
    ${s("hoy-confianza","Confianza",[{label:"Conocimiento verificado",value:jo(t.verificadas,t.conocimiento)},{label:"Verificadas por su propio autor",value:String(t.verificadas_por_su_autor)},{label:"Resueltos con sus commits en la rama",value:cc(t.resueltos_con_evidencia_comprobada)}])}
    ${s("hoy-uso","Uso",[{label:"Conocimiento leído alguna vez",value:jo(n.leidas_alguna_vez,n.leidas_alguna_vez+n.nunca_leidas)},{label:"Las más leídas",value:n.mas_leidas.length?a`<ol class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">${n.mas_leidas.map(l=>a`<li>${l.titulo} (${l.id}): ${l.lecturas}</li>`)}</ol>`:"Todavía nadie leyó por MCP o por el panel"}])}
    ${s("hoy-cobertura","Cobertura",[{label:"Módulos con conocimiento",value:jo(i.modulos_con_conocimiento,i.modulos)},{label:"Tablas con descripción",value:jo(i.tablas_con_descripcion.descritas,i.tablas_con_descripcion.tablas)}])}
  </div>`}function af(){let e=Te(),[o,r]=h(""),[t,n]=h(""),[i,s]=h(""),l=B(pc({desde:o,hasta:t,proyecto:i})),d=_e(e?.user.role??"lector","admin")?a`<${W} to=${`/indicadores/informe?mes=${Ta(new Date)}`} variant="secondary">Informe del mes<//>`:null;return a`<${X}
    help=${Fe("/indicadores")} title="Indicadores" actions=${d}>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${E} id="indicadores-desde" label="Desde"><${q} id="indicadores-desde" type="date" value=${o} onInput=${r} /><//>
      <${E} id="indicadores-hasta" label="Hasta"><${q} id="indicadores-hasta" type="date" value=${t} onInput=${n} /><//>
      <${E} id="indicadores-proyecto" label="Proyecto" hint="Vacío: todos los que usted ve">
        <${q} id="indicadores-proyecto" value=${i} onInput=${s} describedBy="indicadores-proyecto-hint" />
      <//>
    </div>
    ${l.error?a`<${P} ...${l.error} onRetry=${l.reload} />`:null}
    ${l.data?a`<div class="group/grid grid items-start gap-2.5 [grid-template-columns:repeat(auto-fit,_minmax(min(12.5rem,_100%),_1fr))]">
              ${[["Conocimiento verificado",l.data.actual.confianza.verificadas,l.data.actual.confianza.conocimiento,"verificacion"],["Personas con el kit al día",l.data.actual.adopcion.con_kit_al_dia,l.data.actual.adopcion.personas,"usuarios"],["Módulos con conocimiento",l.data.actual.cobertura.modulos_con_conocimiento,l.data.actual.cobertura.modulos,"grafos"],["Tablas con descripción",l.data.actual.cobertura.tablas_con_descripcion.descritas,l.data.actual.cobertura.tablas_con_descripcion.tablas,"servidor"]].map(([c,m,f,u])=>a`<div key=${c} class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" data-seccion=${u}><${ba} size=${78} part=${m} total=${f} label=${c} detail=${`${Number(m).toLocaleString("es-EC")} de ${Number(f).toLocaleString("es-EC")}`} /></div>`)}
            </div>
            <section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="indicadores-semanas"><h2 id="indicadores-semanas" class="mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0">Semana a semana</h2><${ga} label="Semana a semana" series=${Ra} rows=${l.data.semanas.map(Aa)} /></section>
            <${pn} today=${l.data.actual} /><${La} weeks=${l.data.semanas} />`:l.loading?a`<${G} label="Midiendo la base" />`:null}
  <//>`}function nf({params:e}){let o=/^\d{4}-\d{2}$/.test(e.mes??"")?String(e.mes):Ta(new Date),r=B(`/indicators/report?mes=${o}`),t=a`<${y} variant="secondary" onClick=${()=>window.print()}>Imprimir o guardar en PDF<//>`;return a`<${X} title=${`Informe de ${o}`} actions=${t}>
    ${r.error?a`<${P} ...${r.error} onRetry=${r.reload} />`:null}
    ${r.data?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Del ${r.data.desde} al ${r.data.hasta}; generado el ${Y(r.data.generado)}. Lo de «hoy» es el estado de la base al generarlo.</p>
            <${pn} today=${r.data.actual} />
            <${La} weeks=${r.data.semanas} />`:r.loading?a`<${G} label="Armando el informe" />`:null}
  <//>`}var P_=["codigo","titulo","descripcion","repositorio","rama_principal"],D_={};function sf({project:e,initial:o,draftKey:r,busy:t,error:n,fieldErrors:i=D_,similar:s=[],maxBodyBytes:l,repositories:p=[],onSubmit:d,onCancel:c}){let[m,f]=xe(r,o),[u,$]=h({}),g=he();K(()=>{Object.keys(i).length&&$(_=>({..._,...i}))},[i]);let b=(_,C)=>{f(S=>({...S,[_]:C})),$(S=>S[_]?{...S,[_]:void 0}:S)},x=_=>{if(_.preventDefault(),t)return;let C=Hc(m,l,p);$(C);let S=P_.find(w=>C[w]);S?g(`modulo-${S}`):d(m)},v=(_,C=!1)=>[C?`modulo-${_}-hint`:"",u[_]?`modulo-${_}-error`:""].filter(Boolean).join(" ")||void 0;return a`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${x} noValidate>
    ${n?a`<${P} ...${n} />`:null}
    <${Ka} label="Entradas parecidas" items=${s} />
    <${E}
      id="modulo-codigo"
      label="Código"
      hint=${`De 2 a 8 letras o números. El ID queda MOD-${e}-${m.codigo||"CODIGO"} y no cambia después.`}
      error=${u.codigo}
    >
      <${q}
        id="modulo-codigo"
        value=${m.codigo}
        onInput=${_=>b("codigo",_.trim().toUpperCase())}
        placeholder="CXC"
        maxLength=${8}
        autocomplete="off"
        invalid=${!!u.codigo}
        describedBy=${v("codigo",!0)}
        required
        autofocus
      />
    <//>
    <${E} id="modulo-titulo" label="Título" error=${u.titulo}>
      <${q}
        id="modulo-titulo"
        value=${m.titulo}
        onInput=${_=>b("titulo",_)}
        placeholder="Cuentas por cobrar"
        maxLength=${120}
        autocomplete="off"
        invalid=${!!u.titulo}
        describedBy=${v("titulo")}
        required
      />
    <//>
    <${E} id="modulo-descripcion" label="Descripción (opcional)" hint="Qué hace el módulo. En Markdown; se puede completar después." error=${u.descripcion}>
      <${se}
        id="modulo-descripcion"
        value=${m.descripcion}
        onInput=${_=>b("descripcion",_)}
        rows=${5}
        invalid=${!!u.descripcion}
        describedBy=${v("descripcion",!0)}
      />
    <//>
    ${p.length>1?a`<${E}
            id="modulo-repositorio"
            label="Repositorio (opcional)"
            hint="El repositorio donde vive el código del módulo. Un agente que trabaja en él encuentra este módulo."
            error=${u.repositorio}
          >
            <${V}
              id="modulo-repositorio"
              value=${m.repositorio}
              onChange=${_=>b("repositorio",_)}
              options=${[{value:"",label:"Ninguno en particular"},...p.map(_=>({value:_,label:qo(_)}))]}
              invalid=${!!u.repositorio}
              describedBy=${v("repositorio",!0)}
            />
          <//>`:null}
    <${E}
      id="modulo-rama_principal"
      label="Rama principal (opcional)"
      hint="Donde se integra el código del módulo, como master o development; sin espacios."
      error=${u.rama_principal}
    >
      <${q}
        id="modulo-rama_principal"
        value=${m.rama_principal}
        onInput=${_=>b("rama_principal",_)}
        maxLength=${120}
        autocomplete="off"
        invalid=${!!u.rama_principal}
        describedBy=${v("rama_principal",!0)}
      />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${y} type="submit" busy=${t}>Crear módulo<//>
      <${y} variant="secondary" disabled=${t} onClick=${c}>Cancelar<//>
    </div>
  </form>`}function I_(e){return(o,r)=>o instanceof le&&o.code==="POSSIBLE_DUPLICATE"?o.message.includes(`MOD-${e}-`)?{...r,fields:{codigo:"Ya hay un módulo con ese código en el proyecto."}}:r.similar.length?{...r,fields:{titulo:"Hay módulos con un título muy parecido: revise la lista de arriba."}}:r:r}function lf({params:e}){let o=e.codigo??"",r=Ge.test(o),t=B(r?"/config":null),i=B(r?"/projects":null).data?.find(l=>l.codigo===o)?.repositorios??[],s=ve(async l=>{let p=io(),d=await N.post(`/projects/${o}/modules`,Gc(l));H({kind:"ok",title:"Módulo creado",detail:`${d.id}, commit ${de(d.commit)}`}),No(p,`/entradas/${d.id}`)},I_(o));return r?a`<${X} title=${`Nuevo módulo de ${o}`}>
    <${sf}
      project=${o}
      initial=${Vc()}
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
      <${Re} title="No existe ese proyecto."><${W} to="/proyectos">Volver a Proyectos<//><//>
    <//>`}var O_=["codigo","nombre","descripcion","familia","repositorios","tecnologias","rama_principal","slug"],q_={};function Yi(e,o,r){return a`<section class="group/form-parte grid gap-3.5 pt-4 border-t border-linea first-of-type:pt-0 first-of-type:border-0" aria-labelledby=${e}><${D} level=${2} id=${e}>${o}<//>${r}</section>`}function df({initial:e,users:o,areas:r,draftKey:t,busy:n,error:i,fieldErrors:s=q_,onSubmit:l,onCancel:p}){let[d,c]=xe(t,e),[m,f]=h({}),u=he();K(()=>{Object.keys(s).length&&f(v=>({...v,...s}))},[s]);let $=(v,_)=>{c(C=>({...C,[v]:_})),f(C=>C[v]?{...C,[v]:void 0}:C)},g=v=>{if(v.preventDefault(),n)return;let _=zc(d);f(_);let C=O_.find(S=>_[S]);C?u(`proyecto-${C}`):l(d)},b=(v,_=!1)=>[_?`proyecto-${v}-hint`:"",m[v]?`proyecto-${v}-error`:""].filter(Boolean).join(" ")||void 0,x=v=>_=>$(v,_);return a`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${g} noValidate>
    ${i?a`<${P} ...${i} />`:null}
    ${Yi("proyecto-parte-que","Qué es",a`<div class="grid gap-4 @min-[34rem]:grid-cols-2">
          <${E} id="proyecto-codigo" label="Código" hint="De 2 a 8 letras o números. Empieza cada ID del proyecto: no se puede cambiar después." error=${m.codigo}>
            <${q}
              id="proyecto-codigo"
              value=${d.codigo}
              onInput=${v=>$("codigo",v.trim().toUpperCase())}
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
            <${q}
              id="proyecto-nombre"
              value=${d.nombre}
              onInput=${x("nombre")}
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
            onInput=${x("descripcion")}
            rows=${3}
            maxLength=${2e3}
            invalid=${!!m.descripcion}
            describedBy=${b("descripcion",!0)}
            required
          />
        <//>`)}
    ${Yi("proyecto-parte-quien","Quién responde",a`<div class="grid gap-4 @min-[34rem]:grid-cols-2">
        <${E} id="proyecto-responsable" label="Responsable">
          <${V} id="proyecto-responsable" value=${d.responsable} onChange=${x("responsable")} options=${fr(o,"Sin definir")} />
        <//>
        <${E} id="proyecto-area" label="Área que lo usa">
          <${V} id="proyecto-area" value=${d.area} onChange=${x("area")} options=${Xo(r,d.area)} />
        <//>
        <${E} id="proyecto-criticidad" label="Criticidad">
          <${V} id="proyecto-criticidad" value=${d.criticidad} onChange=${x("criticidad")} options=${Dr} />
        <//>
        <${E} id="proyecto-etapa" label="Etapa">
          <${V} id="proyecto-etapa" value=${d.etapa} onChange=${x("etapa")} options=${wc} />
        <//>
        <${E} id="proyecto-en_uso_desde" label="En uso desde (opcional)">
          <${q} id="proyecto-en_uso_desde" type="date" value=${d.en_uso_desde} onInput=${x("en_uso_desde")} />
        <//>
        <${E} id="proyecto-familia" label="Familia (opcional)" hint="Agrupa proyectos emparentados, como murano." error=${m.familia}>
          <${q}
            id="proyecto-familia"
            value=${d.familia}
            onInput=${x("familia")}
            maxLength=${60}
            autocomplete="off"
            invalid=${!!m.familia}
            describedBy=${b("familia",!0)}
          />
        <//>
      </div>`)}
    ${Yi("proyecto-parte-codigo","Dónde vive su código",a`<${E}
          id="proyecto-repositorios"
          label="Repositorios (opcional)"
          hint="Una dirección por línea. Un agente encuentra el proyecto por la URL de su repositorio."
          error=${m.repositorios}
        >
          <${se}
            id="proyecto-repositorios"
            value=${d.repositorios}
            onInput=${x("repositorios")}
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
              onInput=${x("tecnologias")}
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
              <${q}
                id="proyecto-rama_principal"
                value=${d.rama_principal}
                onInput=${x("rama_principal")}
                maxLength=${120}
                autocomplete="off"
                invalid=${!!m.rama_principal}
                describedBy=${b("rama_principal",!0)}
              />
            <//>
            <${E}
              id="proyecto-slug"
              label="Carpeta en el vault (opcional)"
              hint=${`Bajo Proyectos/. Vacía, se usa «${jc(d.nombre||"nombre del proyecto")}».`}
              error=${m.slug}
            >
              <${q}
                id="proyecto-slug"
                value=${d.slug}
                onInput=${x("slug")}
                maxLength=${60}
                autocomplete="off"
                invalid=${!!m.slug}
                describedBy=${b("slug",!0)}
              />
            <//>
          </div>
        </div>`)}
    <div class="group/actions sticky bottom-0 flex flex-wrap items-center gap-2 -mx-4 -mb-4 px-4 py-3 border-t [border-bottom-right-radius:var(--radius-xl)] [border-bottom-left-radius:var(--radius-xl)] border-linea bg-superficie group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${y} type="submit" busy=${n}>Crear proyecto<//>
      <${y} variant="secondary" disabled=${n} onClick=${p}>Cancelar<//>
    </div>
  </form>`}function M_(e,o){return e instanceof le&&e.code==="POSSIBLE_DUPLICATE"?{...o,error:{...o.error,title:o.fields.slug?"La carpeta ya es de otro proyecto":"El proyecto ya existe"}}:o}function pf(){let e=B("/users"),o=B("/config"),r=ve(async t=>{let n=Uc(t),i=io(),s=await N.post("/projects",n);H({kind:"ok",title:"Proyecto creado",detail:`${s.id}, commit ${de(s.commit)}`}),No(i,`/proyectos/${n.codigo}`)},M_);return a`<${X} title="Nuevo proyecto">
    <${df}
      initial=${Fc()}
      users=${e.data}
      areas=${o.data?.areas}
      draftKey="proyecto-nuevo"
      busy=${r.busy}
      error=${r.failure?.error??null}
      fieldErrors=${r.failure?.fields}
      onSubmit=${r.submit}
      onCancel=${()=>De("/proyectos")}
    />
  <//>`}var cf=[{key:"modulo",label:"Módulo",render:e=>a`<${He} to=${`/entradas/${e.id}`} title=${e.titulo} id=${e.id} />`},{key:"repositorio",label:"Repositorio",render:e=>e.repositorio||e.rama_principal?a`${e.repositorio?a`<code class="wrap-anywhere">${qo(e.repositorio)}</code>`:"—"}${e.rama_principal?a` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.rama_principal}</span>`:null}`:"—"},{key:"opciones",label:"Opciones",nowrap:!0,render:e=>e.opciones},{key:"verificacion",label:"Verificación",nowrap:!0,render:e=>a`<${Co} value=${e.verificacion} />`},{key:"actualizado",label:"Actualizado",nowrap:!0,render:e=>qe(e.actualizado)}];function uf({modules:e}){let o=e.some(r=>r.repositorio||r.rama_principal);return a`<${pe}
    caption="Módulos"
    columns=${o?cf:cf.filter(r=>r.key!=="repositorio")}
    rows=${e}
    rowKey=${r=>r.id}
    empty="El proyecto todavía no tiene módulos."
  />`}function N_(e){return Array.isArray(e)&&e.length?a`<ul class="grid gap-1 p-0 list-none">${e.map(o=>a`<li key=${String(o)}><code class="wrap-anywhere">${String(o)}</code></li>`)}</ul>`:"—"}function mf({overview:e}){let{frontmatter:o}=e.ficha;return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${fe}
        items=${[{label:"Ficha",value:a`<${Ie} id=${e.ficha.id} />`},{label:"Descripción",value:ge("descripcion",o.descripcion)},{label:"Estado",value:ge("estado_proyecto",o.estado_proyecto)},{label:"Familia",value:ge("familia",o.familia)},{label:"Tecnologías",value:ge("tecnologias",o.tecnologias)},{label:"Repositorios",value:N_(o.repositorios)},{label:"Rama principal",value:ge("rama_principal",o.rama_principal)},{label:"Responsables",value:ge("responsables",o.responsables)},{label:"Área que lo usa",value:ge("area",o.area)},{label:"Criticidad",value:gr(Dr,typeof o.criticidad=="string"?o.criticidad:void 0)},{label:"En uso desde",value:ge("en_uso_desde",o.en_uso_desde)},{label:"Por verificar",value:String(e.pendientes_de_verificacion)}]}
      />
    </div>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="proyecto-cambios">
      <${D} level=${2} id="proyecto-cambios">Cambios recientes<//>
      <${ft} entries=${e.cambios_recientes} caption="Cambios recientes" empty="Todavía no hay fixes ni funcionalidades." />
    </section>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="proyecto-decisiones">
      <${D} level=${2} id="proyecto-decisiones">Decisiones vigentes<//>
      <${ft} entries=${e.decisiones_vigentes} caption="Decisiones vigentes" empty="Todavía no hay decisiones aceptadas." />
    </section>`}var j_={origen:"de origen",destino:"de destino",proxy:"del proxy"};function cn({preview:e,loading:o,now:r}){if(!e)return o?a`<${G} label="Calculando la vista previa" />`:null;let{vista:t,ultimo:n}=e;if(!t)return a`<${Re} title="El constructor todavía no leyó las fuentes de este proyecto.">
      La vista previa aparece después de su primer ciclo con dos o más repositorios activos.
    <//>`;let i=sc(e.fuentes_cambian),s=l=>n&&l!==void 0?`el constructor subió ${l}`:void 0;return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="contratos-vista" aria-busy=${o?"true":void 0}>
    <${D} level=${2} id="contratos-vista">Vista previa<//>
    <p>
      ${e.borrador?a`<${J} tone="warn" dot>Sin guardar<//>`:a`<${J} tone="ok" dot>Reglas guardadas<//>`}
      <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota"> Fuentes leídas por el constructor ${xo(e.fuentes_en,r)}; grafos de ${t.repos.join(", ")||"ningún repositorio"}.</span>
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
                    ${l.repo}: ${l.archivo?a`<code>${l.archivo}</code>`:"ningún archivo de rutas conocido"} (ancla ${j_[l.para]})
                  </li>`)}
            </ul>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Ninguna.</p>`}
  </section>`}var Xi=e=>Object.entries(e).map(([o,r])=>`${o} = ${r}`).join(`
`);function F_(e){let o="Cambiar esto cambia lo que lee el constructor: el resultado llega con su próximo ciclo después de guardar.";return[{key:"servicios",title:"Servicios y anclas",fields:[{field:"servicios",label:"Servicio y su repositorio",detected:Xi(e.servicios)||"cada servicio en el repositorio de su mismo nombre",hint:"Una por línea, servicio = repositorio, cuando el repositorio de un servicio no se llama como él.",lines:!0},{field:"anclas",label:"Archivo que recibe las llamadas",detected:Xi(e.anclas)||"el primero de src/modules/routes.ts o src/routes/index.ts que tenga su grafo",hint:"Una por línea, repositorio = ruta/del/archivo.ts.",lines:!0}]},{key:"variables",title:"Variables de las direcciones",note:o,fields:[{field:"variables_repo",label:"Repositorio de las variables",detected:e.variables.repo},{field:"variables_archivo",label:"Archivo de cada repositorio",detected:e.variables.archivo,hint:"<repo> es el repositorio que lo lee."},{field:"variables_patron",label:"Patrón de las variables",detected:e.variables.patron,hint:"Una expresión regular con el grupo (?<servicio>…)."}]},{key:"consumidores",title:"Código que usa las variables",note:o,fields:[{field:"consumidores_carpeta",label:"Carpeta",detected:e.consumidores.carpeta},{field:"consumidores_extensiones",label:"Extensiones",detected:e.consumidores.extensiones.join(", "),hint:"Separadas por comas."},{field:"consumidores_excluir",label:"Archivos que no cuentan",detected:e.consumidores.excluir.join(", "),hint:"Patrones separados por comas."}]},{key:"gateway",title:"Gateway",note:o,fields:[{field:"gateway_repo",label:"Repositorio",detected:e.gateway.repo},{field:"gateway_archivo",label:"Archivo de rutas",detected:e.gateway.archivo},{field:"gateway_ruta",label:"Ruta de un servicio",detected:e.gateway.ruta,hint:"<servicio> va donde está su nombre."},{field:"gateway_entrada",label:"Archivo de entrada",detected:e.gateway.entrada,hint:"Este se recalcula al momento: es el nodo del que salen las rutas."}]},{key:"proxy",title:"Proxy de desarrollo del front",note:o,fields:[{field:"proxy_repo",label:"Repositorio",detected:e.proxy.repo},{field:"proxy_archivo",label:"Archivo",detected:e.proxy.archivo},{field:"proxy_claves",label:"Claves y su repositorio",detected:Xi(e.proxy.claves),hint:"Una por línea, /ruta = repositorio. Agregar o quitar una clave lo lee el constructor; cambiar adónde va, no.",lines:!0}]}]}function ff({values:e,detected:o,errors:r,busy:t,error:n,onChange:i,onSubmit:s}){let l=d=>{d.preventDefault(),t||s()},p=d=>{let c=`contratos-${d.field}`,m=r[d.field],f=`${c}-hint${m?` ${c}-error`:""}`,u=`${d.hint?`${d.hint} `:""}Vacío: ${d.detected} (detectado).`;return a`<${E} key=${d.field} id=${c} label=${d.label} hint=${u} error=${m}>
      ${d.lines?a`<${se}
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
    ${F_(o).map(d=>a`<fieldset key=${d.key} class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo>
        <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">${d.title}</legend>
        ${d.note?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${d.note}</p>`:null}
        ${d.fields.map(p)}
      </fieldset>`)}
    <div class="group/actions flex flex-wrap items-center gap-2 justify-end group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${y} type="submit" busy=${t}>Guardar las reglas<//>
    </div>
  </form>`}var z_=600;function gf({code:e}){let o=B("/graphs/config"),r=o.data?.proyectos[e]?.contratos??{},t=JSON.stringify(r),[n,i]=h(null),[s,l]=h({preview:void 0,failure:null,asking:!1}),[p]=h(()=>ic(N.post,l)),{preview:d,asking:c}=s,m=s.failure===null?null:Se(s.failure);K(()=>{o.data&&i(tc(JSON.parse(t)))},[o.data,t]);let f=n?ac(n):{},u=Object.keys(f).length===0,$=n&&u?nc(n):void 0,g=$&&JSON.stringify($)!==t?JSON.stringify($):void 0;K(()=>{if(!(!n||!u))return p.ask({project:e,...g?{reglas:JSON.parse(g)}:{}},d?z_:0),p.stop},[e,g,u,n===null]);let b=ve(async()=>{!o.data||!$||(await N.put(`/graphs/config/proyectos/${e}`,rc(o.data.proyectos[e]?.repos??[],$)),H({kind:"ok",title:"Reglas guardadas",detail:"El constructor arma la capa con ellas en su próximo ciclo."}),o.reload())});return o.error?a`<${P} ...${o.error} onRetry=${o.reload} />`:!d&&m&&!c?a`<${P} ...${m} onRetry=${p.retry} />`:!n||!d?a`<${G} label="Cargando las reglas" />`:a`${m?a`<${P} ...${m} onRetry=${p.retry} />`:null}
    <${cn} preview=${d} loading=${c} now=${Date.now()} />
    <${ff}
      values=${n}
      detected=${d.predeterminadas}
      errors=${f}
      busy=${b.busy}
      error=${b.failure?.error??null}
      onChange=${(x,v)=>i(_=>_&&{..._,[x]:v})}
      onSubmit=${()=>u?b.submit():void 0}
    />`}var U_=[{key:"tabla",label:"Tabla",render:e=>a`<${He} to=${`/entradas/${e.id}`} title=${e.nombre} id=${e.id} />`},{key:"clase",label:"Clase",nowrap:!0,render:e=>e.clase},{key:"prefijo",label:"Prefijo",nowrap:!0,render:e=>e.prefijo?a`<code>${e.prefijo}</code>`:"—"},{key:"columnas",label:"Columnas",nowrap:!0,render:e=>String(e.columnas)},{key:"descripcion",label:"Descripción",nowrap:!0,render:e=>e.descripcion?"Escrita":"Pendiente"},{key:"nombrada",label:"La nombran",nowrap:!0,render:e=>e.nombrada_por?Q(e.nombrada_por,"entrada","entradas"):"—"}];function bf({tables:e,empty:o="Ninguna tabla con esos filtros."}){return a`<${pe} caption="Tablas del mapa" columns=${U_} rows=${e} rowKey=${r=>r.id} empty=${o} />`}var $f={q:"",prefijo:"",sinDescripcion:!1};function vf(e,o,r){let t=new URLSearchParams({limit:String(50)});return r&&t.set("cursor",String(r)),o.q.trim()&&t.set("q",o.q.trim()),o.prefijo&&t.set("prefijo",o.prefijo),o.sinDescripcion&&t.set("sin_descripcion","true"),`/projects/${e}/database/tables?${t}`}function Ji(e,{simular:o,reemplaza:r=""}){let t=new URLSearchParams;o&&t.set("simular","true"),r.trim()&&t.set("reemplazar_esquema",r.trim());let n=t.toString();return n?`/projects/${e}/database/import?${n}`:`/projects/${e}/database/import`}function hf(e){return[{label:"Esquema",value:e.reemplaza?`${e.esquema} (reemplaza a ${e.reemplaza})`:e.esquema},{label:"Tablas y vistas del archivo",value:String(e.tablas)},{label:"Nuevas",value:String(e.nuevas.length)},{label:"Cambiadas",value:String(e.cambiadas.length)},{label:"Quedan obsoletas",value:String(e.obsoletas.length)},{label:"Sin cambios",value:String(e.sin_cambios)},{label:"Descripciones escritas a mano que se conservan",value:String(e.descripciones_conservadas)},{label:"Comentarios omitidos por parecer un secreto",value:String(e.comentarios_omitidos.length)}]}function _f({code:e,admin:o}){let r=B(`/projects/${e}/database`),[t,n]=h($f),[i,s]=h(""),[l,p]=h(0),d=!!r.data?.tablas,c=B(d?vf(e,t,l):null);Po(c.data?.total,l,50,p);let m=b=>{n(b),p(0)},f=b=>{b.preventDefault(),m({...t,q:i.trim()})},u=()=>{r.reload(),c.reload()},$=r.data,g=[{value:"",label:"Todos"},...(c.data?.prefijos??[]).map(b=>({value:b.prefijo,label:`${b.prefijo} (${b.tablas})`}))];return a`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    ${r.error?a`<${P} ...${r.error} onRetry=${r.reload} />`:null}
    ${$?a`<${V_} summary=${$} />`:r.loading?a`<${G} label="Cargando el mapa de la base de datos" />`:null}
    ${d?a`<form class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="search" aria-label="Buscar tablas" onSubmit=${f}>
              <${E} id="bd-q" label="Nombre">
                <${q} id="bd-q" type="search" value=${i} onInput=${s} placeholder="vts_turno" maxLength=${100} autocomplete="off" />
              <//>
              <${E} id="bd-prefijo" label="Prefijo">
                <${V} id="bd-prefijo" value=${t.prefijo} onChange=${b=>m({...t,prefijo:b})} options=${g} />
              <//>
              <${Me}
                id="bd-sin-descripcion"
                checked=${t.sinDescripcion}
                onChange=${b=>m({...t,sinDescripcion:b})}
                label="Solo las que no tienen descripción"
              />
              <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${y} type="submit">Buscar<//></div>
            </form>
            <p class="text-suave text-nota group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
              Primero van las tablas que alguna entrada nombra, porque describirlas ayuda a las búsquedas. La descripción y las notas se
              escriben en la página de cada tabla; sus columnas, claves y relaciones vienen de la base y se actualizan al importar.
            </p>
            ${c.error?a`<${P} ...${c.error} onRetry=${c.reload} />`:null}
            ${c.data?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${Q(c.data.total,"tabla","tablas")}</p>
                    <${bf} tables=${c.data.tablas} />
                    ${c.data.total>50?a`<${po} offset=${l} limit=${50} total=${c.data.total} busy=${c.loading} onChange=${p} />`:null}`:c.loading?a`<${G} label="Cargando las tablas" />`:null}`:null}
    ${o?a`<${H_} code=${e} current=${$?.esquema??null} onImported=${u} />`:null}
  </div>`}function V_({summary:e}){return e.tablas?a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="bd-resumen">
    <${D} level=${2} id="bd-resumen">Mapa de la base de datos<//>
    <${fe}
      items=${[{label:"Esquema de referencia",value:a`<code>${e.esquema}</code>`},{label:"Última importación con cambios",value:qe(e.generado_en??void 0)},{label:"Tablas y vistas en uso",value:String(e.tablas)},{label:"Con descripción",value:jo(e.con_descripcion,e.tablas)},{label:"Nombradas por alguna entrada",value:String(e.nombradas)}]}
    />
  </section>`:a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="bd-sin-mapa">
      <${D} level=${2} id="bd-sin-mapa">Este proyecto todavía no tiene el mapa de su base de datos<//>
      <p>
        Quien tenga acceso de solo lectura a la base de desarrollo lo extrae en su máquina con <code>kb bd extraer</code> (la contraseña va
        en la variable <code>KB_BD_PASSWORD</code>), y el administrador sube aquí el archivo que escribe. El usuario de solo lectura lo
        entrega el administrador de la base de datos.
      </p>
    </section>`}function H_({code:e,current:o,onImported:r}){let[t,n]=h(null),[i,s]=h(""),[l,p]=h(null),d=er(),c=oo(d.busy,d.delivered?mt:ut),m=()=>{p(null),d.clear()},f=async()=>{if(!t)return;let $=await d.send(Ji(e,{simular:!0,reemplaza:i}),t);$&&p($)},u=async()=>{if(!t||!l)return;let $=await d.send(Ji(e,{simular:!1,reemplaza:i}),t);$&&(c(),H({kind:"ok",title:"Mapa importado",detail:$.commit?`Commit ${de($.commit)}.`:"No había cambios: no se hizo ningún commit."}),n(null),s(""),p(null),r())};return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="bd-importar">
    <${D} level=${2} id="bd-importar">Importar una extracción<//>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Suba el archivo JSON que escribe <code>kb bd extraer</code>. Primero se ve qué cambiaría; al importar, todo va en un solo commit, y
      la descripción y las notas que escribieron las personas se conservan.
    </p>
    <${Oo}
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
    ${l?a`<${fe} items=${hf(l)} />`:null}
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${y} variant=${l?"secondary":"primary"} busy=${d.busy&&!l} disabled=${!t} onClick=${f}>Ver qué cambiaría<//>
      ${l?a`<${y} busy=${d.busy} onClick=${u}>Importar<//>`:null}
    </div>
  </section>`}function yf({initial:e,initialRevision:o,interval:r,profiles:t,busy:n,error:i,onSubmit:s}){let[l,p]=h(e),[d,c]=h(o),[m,f]=h({}),[u,$]=h(void 0),g=he(),b=(C,S)=>{p(w=>w.map((z,A)=>A===C?{...z,...S}:z)),f(w=>{if(!w[C])return w;let{[C]:z,...A}=w;return A})},x=C=>{if(C.preventDefault(),n)return;let S=Sa(d);if($(S),S){g("grafo-revision-minutos");return}let w=Xp(l);f(w);let z=Object.keys(w)[0];z===void 0?s({rows:l,revision:d}):g(`grafo-${z}-${w[Number(z)]?.rama?"rama":"excluir"}`)},v=Object.entries(ct).map(([C,S])=>({value:C,label:S})),_=Object.entries(ka).map(([C,S])=>({value:C,label:S}));return a`<form class="grid gap-4 max-w-none p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${x} noValidate>
    ${i?a`<${P} ...${i} />`:null}
    <fieldset class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo>
      <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">Cuándo se revisa</legend>
      <${E}
        id="grafo-revision-modo"
        label="Revisión"
        hint="El constructor pregunta a GitLab si cambió algo y construye solo lo que cambió. Siempre puede pedirse «Actualizar» a mano."
      >
        <${V}
          id="grafo-revision-modo"
          value=${d.modo}
          options=${_}
          onChange=${C=>{c(S=>({...S,modo:C})),$(void 0)}}
          describedBy="grafo-revision-modo-hint"
        />
      <//>
      ${d.modo==="periodica"?a`<${E} id="grafo-revision-minutos" label="Cada cuántos minutos" hint=${`Vacío: los ${r} min del constructor.`} error=${u}>
              <${q}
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
    ${l.map((C,S)=>{let w=`grafo-${S}`,z=t[C.perfil]??[];return a`<fieldset key=${C.repositorio} class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo>
        <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">${qo(C.repositorio)}</legend>
        <${Me}
          id=${`${w}-activo`}
          checked=${C.activo}
          onChange=${A=>b(S,{activo:A})}
          label="Graficar este repositorio"
        />
        <${E}
          id=${`${w}-rama`}
          label="Rama"
          hint=${`Vacía: ${C.rama_efectiva??"la rama por omisión del repositorio"}.`}
          error=${m[S]?.rama}
        >
          <${q}
            id=${`${w}-rama`}
            value=${C.rama}
            placeholder=${C.rama_efectiva??""}
            onInput=${A=>b(S,{rama:A})}
            invalid=${!!m[S]?.rama}
            describedBy=${`${w}-rama-hint${m[S]?.rama?` ${w}-rama-error`:""}`}
          />
        <//>
        <${E}
          id=${`${w}-perfil`}
          label="Perfil"
          hint=${z.length?`Deja fuera: ${z.join(", ")}`:"No deja fuera nada por sí solo: valen las exclusiones extra."}
        >
          <${V}
            id=${`${w}-perfil`}
            value=${C.perfil}
            options=${v}
            onChange=${A=>b(S,{perfil:A})}
            describedBy=${`${w}-perfil-hint`}
          />
        <//>
        <${E} id=${`${w}-excluir`} label="Exclusiones extra" hint="Una por línea, como en un .graphifyignore." error=${m[S]?.excluir}>
          <${se}
            id=${`${w}-excluir`}
            value=${C.excluir}
            rows=${3}
            code
            onInput=${A=>b(S,{excluir:A})}
            invalid=${!!m[S]?.excluir}
            describedBy=${`${w}-excluir-hint${m[S]?.excluir?` ${w}-excluir-error`:""}`}
          />
        <//>
      </fieldset>`})}
    <div class="group/actions flex flex-wrap items-center gap-2 justify-end group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${y} type="submit" busy=${n}>Guardar<//>
    </div>
  </form>`}var Ur=[{paso:1,label:"Repositorios"},{paso:2,label:"Rama"},{paso:3,label:"Qué entra en el grafo"},{paso:4,label:"Revisar y construir"},{paso:5,label:"Contratos"},{paso:6,label:"Probar"}],G_=/^https:\/\/[^\s/?#@]+(?:\/[^\s/?#@]+)+$/i,K_=/^[a-z0-9][a-z0-9._-]{0,99}$/;function zo(e){return e.trim().toLowerCase().replace(/^[a-z+]+:\/\//,"").replace(/^[^@/]+@/,"").replace(/\/+$/,"").replace(/\.git$/,"").replace(/^([^/:]+):\d+\//,"$1/").replace(":","/")}function Q_(e){return zo(e).split("/").pop()??""}function kf(e){let o=!e.repos.some(r=>r.configurado);return e.repos.map(r=>({repositorio:r.repositorio,nombre:r.nombre,nuevo:!1,configurado:r.configurado,marcado:o||r.activo,rama:r.rama??r.rama_efectiva??"",perfil:r.perfil,excluir:(r.excluir??[]).join(`
`),credencial:r.credencial,...r.grafo?{grafo:r.grafo}:{}}))}function Ef(e,o){let r=o.trim();if(!G_.test(r))return{error:"Pegue la dirección https del repositorio, como https://gitlab.viamatica.com/grupo/repositorio.git"};let t=Q_(r);return K_.test(t)?e.some(n=>zo(n.repositorio)===zo(r))?{error:"Ese repositorio ya está en la lista."}:{rows:[...e,{repositorio:r,nombre:t,nuevo:!0,configurado:!1,marcado:!0,rama:"",perfil:"node-ts",excluir:"",credencial:null}]}:{error:`El nombre ${t} no sirve: use minúsculas, números, puntos, guiones o guiones bajos.`}}var xf={responde:{label:"GitLab responde",tone:"ok"},sin_rama:{label:"GitLab responde; la rama no existe: elíjala en el paso 2",tone:"info"},sin_credencial:{label:"Sin credencial para su grupo",tone:"danger"},rechazada:{label:"GitLab rechazó la credencial",tone:"danger"},sin_respuesta:{label:"GitLab no responde",tone:"warn"}};function es(e){return Object.hasOwn(xf,e)?xf[e]:{label:e,tone:"neutral"}}function W_(e){return e.probe?.estado==="responde"||e.probe?.estado==="sin_rama"}function Sf(e){let o=e.filter(n=>n.marcado);if(!o.length)return"Marque al menos un repositorio.";let r=o.filter(n=>!n.probe);if(r.length)return`Toque «Probar GitLab» para comprobar que el servidor llega a ${r.map(n=>n.nombre).join(", ")}.`;let t=o.find(n=>!W_(n));return t?`${t.nombre}: ${es(t.probe?.estado??"").label}.`:void 0}function Cf(e){let o=e.filter(r=>r.marcado&&!(r.ramas?.ramas.includes(r.rama)??!1));return o.length?`Elija la rama de ${o.map(r=>r.nombre).join(", ")}.`:void 0}function Mo(e){return e.split(`
`).map(o=>o.trim()).filter(Boolean)}var wf=200;function kt(e){let o=Mo(e);if(o.length>wf)return`Hasta ${wf} líneas.`;if(o.some(r=>r.length>300))return"Cada línea, hasta 300 caracteres.";if(o.some(r=>/[\u0000-\u001f\u007f]/.test(r)))return"Sin caracteres de control."}var Tf=1200;function Et(e){return JSON.stringify([e.rama,e.perfil,Mo(e.excluir)])}function Rf(e){return e.find(o=>o.marcado&&o.preview&&o.pedido_de!==Et(o)&&!kt(o.excluir))}function Af(e){let o=e.find(r=>r.marcado&&kt(r.excluir));return o?`${o.nombre}: ${kt(o.excluir)}`:void 0}function _r(e){return`${new Intl.NumberFormat("es",{maximumFractionDigits:1}).format(e/1024/1024)} MB`}function Lf(e){let o=e.terceros.map(r=>`Entrarían ${r.archivos} archivos de ${r.patron}: casi siempre es código de terceros.`);return e.bytes_estimados>=e.tope_bytes*.8&&o.push(`El grafo pesaría unos ${_r(e.bytes_estimados)}, cerca del tope de ${_r(e.tope_bytes)}: sume exclusiones.`),e.entran||o.push("No entra ningún archivo de código: revise el perfil y las exclusiones."),o}function Pf(e){return`${e} ${e===1?"exclusión extra":"exclusiones extra"}`}function Df(e,o){if(e.nuevo)return["nuevo en la ficha"];if(!o?.configurado)return e.marcado?["empieza a graficarse"]:[];if(!e.marcado)return o.activo?["deja de graficarse"]:[];let r=o.activo?[]:["vuelve a graficarse"],t=o.rama??o.rama_efectiva??"";e.rama!==t&&r.push(`rama: ${t||"la de GitLab por omisión"} → ${e.rama}`),e.perfil!==o.perfil&&r.push(`perfil: ${o.perfil} → ${e.perfil}`);let n=o.excluir??[],i=Mo(e.excluir);return n.join(`
`)!==i.join(`
`)&&r.push(`exclusiones extra: ${n.length} → ${i.length}`),r.length?r:["sin cambios"]}function If(e,o){return e!==void 0?`La última construcción tardó ${_a(e)}.`:`Primera construcción${o===void 0?"":`, con ${o} archivos de código`}: de unos minutos a casi una hora en un repositorio grande.`}function Bf(e){return e.some(o=>o.marcado&&!o.grafo)?"esta_noche":"ahora"}function Of(e){return e.filter(o=>o.marcado).length>=2}function qf(e,o,r){let t={};for(let i of e){if(!i.marcado&&!i.configurado)continue;let s=Mo(i.excluir);t[i.repositorio]={activo:i.marcado,...i.rama?{rama:i.rama}:{},perfil:i.perfil,...s.length?{excluir:s}:{}}}let n=e.filter(i=>i.nuevo&&i.marcado).map(i=>i.repositorio);return{paso:4,...n.length?{nuevos:n}:{},repos:t,revision:o,construir:r}}var un={HTTP_CALL:"Llamada HTTP",EVENT:"Evento",QUEUE:"Cola de mensajes",SHARED_DB:"Tabla compartida"};function Mf(e){let o={};return e.desde?.nodo||(o.desde="Elija el nodo de origen entre los que encuentra la búsqueda."),e.hacia?.nodo||(o.hacia="Elija el nodo de destino entre los que encuentra la búsqueda."),Object.hasOwn(un,e.relacion)||(o.relacion="Elija la relación."),e.nota.trim().length>200&&(o.nota="Hasta 200 caracteres."),!o.desde&&!o.hacia&&e.desde?.repo===e.hacia?.repo&&e.desde?.nodo===e.hacia?.nodo&&(o.hacia="El destino es el mismo nodo que el origen."),o}function Nf(e,o){return{paso:5,contratos:{...e??{},manuales:o}}}function os(e){let[o]=e;return o?{source:`${o.desde.repo}::${o.desde.nodo}`,target:`${o.hacia.repo}::${o.hacia.nodo}`}:void 0}var jf="/kb:contexto <la tarea>";function Ff({rows:e,loading:o,onChange:r}){let t=e.filter(s=>s.marcado),n=(s,l)=>r(e.map(p=>p.repositorio===s?{...p,rama:l}:p)),i=s=>r(e.map(l=>l.marcado&&l.ramas?.ramas.includes(s)?{...l,rama:s}:l));return a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Las ramas salen de GitLab. Viene elegida development cuando el repositorio la tiene; si no, la que GitLab usa por omisión.</p>
    ${o?a`<${G} label="Preguntando las ramas a GitLab" />`:null}
    ${t.map((s,l)=>{let p=`asistente-rama-${l}`,d=(s.ramas?.ramas??[]).map(c=>({value:c,label:c===s.ramas?.por_omision?`${c} (la de GitLab por omisión)`:c}));return a`<${E} key=${s.repositorio} id=${p} label=${s.nombre} hint=${s.ramas?`${s.ramas.ramas.length} ramas en GitLab`:"Todavía sin ramas"}>
        <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${V}
            id=${p}
            value=${s.rama}
            options=${s.ramas?.ramas.includes(s.rama)?d:[{value:"",label:"Elija una rama"},...d]}
            onChange=${c=>n(s.repositorio,c)}
            disabled=${!s.ramas}
            describedBy=${`${p}-hint`}
          />
          ${t.length>1&&s.rama?a`<${y} variant="ghost" size="sm" onClick=${()=>i(s.rama)}>Usar ${s.rama} en todos los que la tengan<//>`:null}
        </div>
      <//>`})}
  </div>`}function zf({rows:e,busy:o,builderOn:r,error:t,onChange:n,onPreview:i}){let s=e.filter(b=>b.marcado),[l,p]=h(s[0]?.repositorio??""),d=s.find(b=>b.repositorio===l)??s[0];if(!d)return null;let c=b=>n(e.map(x=>x.repositorio===d.repositorio?{...x,...b}:x)),m=kt(d.excluir),f=d.preview,u=f?.ignore_propio?.filter(b=>!Mo(d.excluir).includes(b))??[],$=Object.entries(ct).map(([b,x])=>({value:b,label:x})),g=[{key:"ruta",label:"Carpeta",render:b=>a`<code>${b.ruta}</code>`},{key:"entran",label:"Entran",nowrap:!0,render:b=>String(b.entran)},{key:"salen",label:"Quedan afuera",nowrap:!0,render:b=>String(b.salen)},{key:"ejemplos",label:"Ejemplos",render:b=>a`${b.ejemplos.entran.map(x=>a`<span key=${x} class="block text-nota text-tenue">entra: ${x}</span>`)}
        ${b.ejemplos.salen.map(x=>a`<span key=${x} class="block text-nota text-tenue">afuera: ${x}</span>`)}`}];return a`<${vo}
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
          <${V}
            id="asistente-perfil"
            value=${d.perfil}
            options=${$}
            onChange=${b=>c({perfil:b})}
            describedBy="asistente-perfil-hint"
          />
          ${f&&f.perfil_detectado!==d.perfil?a`<${y} variant="ghost" size="sm" onClick=${()=>c({perfil:f.perfil_detectado})}>Usar el sugerido<//>`:null}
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
              <${y} variant="secondary" size="sm" onClick=${()=>c({excluir:[...Mo(d.excluir),...u].join(`
`)})}>Sumar estas líneas<//>
            </div>`:null}
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${y} variant="secondary" busy=${o} disabled=${!r||!!m} onClick=${()=>i(d)}>Calcular la vista previa<//>
      </div>
      ${r&&f&&!m&&d.preview_de!==Et(d)?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" role="status">La vista previa es de antes del último cambio: se recalcula en un momento.</p>`:null}
      ${t?a`<${P} ...${t} />`:null}
      ${f?a`<div class="grid overflow-hidden border rounded-lg border-linea bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(max(10rem,_25%),_1fr))] [&:has(>_:only-child)]:w-fit [&:has(>_:only-child)]:[grid-template-columns:minmax(12rem,_max-content)]">
                <${Ae} label="Archivos de código" value=${f.codigo} hint=${`de ${f.archivos} en la rama ${f.rama}`} />
                <${Ae} label="Entran al grafo" value=${f.entran} tone=${f.entran?"ok":"danger"} />
                <${Ae} label="Quedan afuera" value=${f.salen} />
                <${Ae}
                  label="Tamaño estimado"
                  value=${_r(f.bytes_estimados)}
                  hint=${`tope ${_r(f.tope_bytes)}`}
                  tone=${f.bytes_estimados>=f.tope_bytes*.8?"warn":"neutral"}
                />
              </div>
              ${Lf(f).map(b=>a`<p key=${b}><${J} tone="warn" dot>Atención<//> ${b}</p>`)}
              <${pe} caption="Qué entra en el grafo, por carpeta" columns=${g} rows=${f.carpetas} rowKey=${b=>b.ruta} empty="La rama no tiene archivos de código." />`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">La vista previa cuenta los archivos de la rama sin construir nada: tarda unos segundos, o un par de minutos en un repositorio grande.</p>`}
    </div>
  <//>`}function Uf({id:e,label:o,code:r,repos:t,value:n,error:i,onChange:s}){let[l,p]=h(n?.repo??t[0]??""),[d,c]=h(""),[m,f]=h([]),[u,$]=h(!1),[g,b]=h(void 0),x=async()=>{if(d.trim()){$(!0),b(void 0);try{let v=new URLSearchParams({project:r,repo:l,q:d.trim()}),_=await N.get(`/graphs/nodes?${v}`);f(_.nodos),_.nodos.length||b("Ningún nodo de ese grafo coincide: pruebe con otro nombre.")}catch(v){b(Se(v).detail??Se(v).title)}finally{$(!1)}}};return a`<fieldset class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo>
    <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">${o}</legend>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <label class="sr-only" for=${`${e}-repo`}>${o}: repositorio</label>
      <${V}
        id=${`${e}-repo`}
        value=${l}
        options=${t.map(v=>({value:v,label:v}))}
        onChange=${v=>{p(v),f([]),s(void 0)}}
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
      <${y} variant="secondary" size="sm" busy=${u} disabled=${!d.trim()} onClick=${x}>Buscar<//>
    </div>
    ${n?a`<p>Elegido: <code>${n.repo}::${n.nodo}</code>${n.label?a` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">(${n.label})</span>`:null}</p>`:null}
    ${i?a`<p id=${`${e}-error`} class="text-nota font-medium text-error animate-cae">${i}</p>`:null}
    ${g?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${g}</p>`:null}
    ${m.length?a`<ul class="grid gap-1 p-0 list-none">
            ${m.map(v=>a`<li key=${v.id}>
                <${y} variant="ghost" size="sm" onClick=${()=>s({repo:l,nodo:v.id,label:v.label})}>${v.label}<//>
                <span class="block text-nota text-tenue">${v.archivo}${v.linea?`:${v.linea.replace(/^L/,"")}`:""}</span>
              </li>`)}
          </ul>`:null}
  </fieldset>`}function Vf({code:e,repos:o,manuales:r,onChange:t}){let[n,i]=h(void 0),[s,l]=h(void 0),[p,d]=h("QUEUE"),[c,m]=h(""),[f,u]=h({}),[$,g]=h(0),b=()=>{let v=Mf({...n?{desde:n}:{},...s?{hacia:s}:{},relacion:p,nota:c});if(u(v),Object.keys(v).length||!n||!s)return;let _={desde:{repo:n.repo,nodo:n.nodo},hacia:{repo:s.repo,nodo:s.nodo},relacion:p,...c.trim()?{nota:c.trim()}:{}};t([...r,_]),i(void 0),l(void 0),m(""),g(C=>C+1)},x=Object.entries(un).map(([v,_])=>({value:v,label:_}));return a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    ${r.length?a`<ul class="grid gap-1 p-0 list-none">
            ${r.map((v,_)=>a`<li key=${`${v.desde.repo}::${v.desde.nodo}->${v.hacia.repo}::${v.hacia.nodo}:${v.relacion}`}>
                <code>${v.desde.repo}::${v.desde.nodo}</code> → <code>${v.hacia.repo}::${v.hacia.nodo}</code>
                <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota"> (${un[v.relacion]}${v.nota?`: ${v.nota}`:""})</span>
                <${y} variant="ghost" size="sm" onClick=${()=>t(r.filter((C,S)=>S!==_))}>Quitar<//>
              </li>`)}
          </ul>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Todavía no hay contratos a mano.</p>`}
    <div key=${$} class="group/grid grid items-start gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(19rem,_100%),_1fr))]">
      <${Uf} id="contrato-desde" label="Desde" code=${e} repos=${o} value=${n} error=${f.desde} onChange=${i} />
      <${Uf} id="contrato-hacia" label="Hacia" code=${e} repos=${o} value=${s} error=${f.hacia} onChange=${l} />
    </div>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${E} id="contrato-relacion" label="Relación" error=${f.relacion}>
        <${V} id="contrato-relacion" value=${p} options=${x} onChange=${d} />
      <//>
      <${E} id="contrato-nota" label="Nota (opcional)" error=${f.nota}>
        <${q} id="contrato-nota" value=${c} onInput=${m} maxLength=${200} placeholder="por ejemplo: cola de pedidos" />
      <//>
    </div>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${y} variant="secondary" onClick=${b}>Agregar el contrato<//>
    </div>
  </div>`}function Hf({rows:e,busy:o,builderOn:r,onChange:t,onProbe:n}){let[i,s]=h(""),[l,p]=h(void 0),d=()=>{let m=Ef(e,i);if("error"in m){p(m.error);return}p(void 0),s(""),t(m.rows)},c=(m,f)=>t(e.map((u,$)=>$===m?{...u,marcado:f}:u));return a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Marque los repositorios que el constructor va a graficar. «Probar GitLab» comprueba, con la credencial del grupo de cada
      uno, que GitLab responde; sin eso no se puede seguir.
    </p>
    <ul class="grid gap-1 p-0 list-none">
      ${e.map((m,f)=>{let u=m.probe?es(m.probe.estado):void 0;return a`<li key=${m.repositorio} class="grid gap-1 py-2 border-b border-linea last:border-0">
          <${Me} id=${`asistente-repo-${f}`} checked=${m.marcado} onChange=${$=>c(f,$)} label=${m.nombre} />
          <span class="block text-nota text-tenue">${m.repositorio}${m.nuevo?" · nuevo: se suma a la ficha al guardar":""}</span>
          <span class="block text-nota text-tenue">${m.credencial?`credencial de ${m.credencial}`:"sin credencial del panel que lo cubra"}</span>
          ${u?a`<span><${J} tone=${u.tone} dot>${u.label}<//>${m.probe?.estado==="sin_credencial"||m.probe?.estado==="rechazada"?a` <${W} to="/grafos?pestana=credenciales">Cargar o reemplazar la credencial<//>`:null}</span>
                ${m.probe?.mensaje&&m.probe.estado!=="responde"?a`<span class="block text-nota text-tenue">${m.probe.mensaje}</span>`:null}`:null}
        </li>`})}
    </ul>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${y} variant="secondary" busy=${o} disabled=${!r||!e.some(m=>m.marcado)} onClick=${n}>Probar GitLab<//>
    </div>
    <${E} id="asistente-nuevo" label="Agregar un repositorio" hint="Su dirección https; se suma a la ficha del proyecto al guardar." error=${l}>
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${q}
          id="asistente-nuevo"
          value=${i}
          onInput=${m=>{s(m),p(void 0)}}
          placeholder="https://gitlab.viamatica.com/grupo/repositorio.git"
          invalid=${!!l}
          describedBy=${`asistente-nuevo-hint${l?" asistente-nuevo-error":""}`}
        />
        <${y} variant="secondary" disabled=${!i.trim()} onClick=${d}>Agregar<//>
      </div>
    <//>
  </div>`}function Gf({current:e,reached:o,skip:r=[],onOpen:t}){return a`<ol class="flex flex-wrap gap-1.5 p-0 list-none" aria-label="Pasos del asistente">
    ${Ur.filter(n=>!r.includes(n.paso)).map(n=>{let i=n.paso===e?"actual":n.paso<=o?"hecho":"pendiente",s=`${n.paso}. ${n.label}`;return a`<li key=${n.paso} class=${i==="actual"?"px-2.5 py-1 border rounded-lg border-accion bg-accion-tenue font-semibold":i==="pendiente"?"px-2.5 py-1 border rounded-lg border-linea bg-superficie text-suave":"px-2.5 py-1 border rounded-lg border-linea bg-superficie"}>
        ${i==="hecho"?a`<${y} variant="ghost" size="sm" onClick=${()=>t(n.paso)}>${s}<//>`:a`<span aria-current=${i==="actual"?"step":void 0}>${s}</span>`}
      </li>`})}
  </ol>`}var Kf=75e3,Y_=11*6e4;function X_(e){let{title:o,detail:r,problems:t,requestId:n}=Se(e);return{title:o,...r?{detail:r}:{},...t?.length?{problems:t}:{},...n?{requestId:n}:{}}}function Qf({code:e,onClose:o,onOpenContracts:r}){let t=B(`/graphs/wizard/${e}`);return t.error?a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${P} ...${t.error} onRetry=${t.reload} />
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${y} variant="ghost" onClick=${o}>Cerrar el asistente<//></div>
    </section>`:t.data?a`<${J_} code=${e} view=${t.data} onClose=${o} onOpenContracts=${r} />`:a`<${G} label="Abriendo el asistente" />`}function J_({code:e,view:o,onClose:r,onOpenContracts:t}){let[n,i]=h(()=>kf(o)),[s,l]=h(()=>Math.min(Math.max(o.paso,1),6)),[p,d]=h(o.paso),[c,m]=h(void 0),[f,u]=h(null),[$,g]=h(void 0),[b,x]=h(()=>Ea(o.revision)),[v,_]=h(void 0),C=v??Bf(n),[S,w]=h(o.paso>=4),[z,A]=h(o.contratos?.manuales??[]),[F,R]=h(void 0),[j,T]=h(""),[k,O]=h(void 0),[ee,ae]=h(()=>os(o.contratos?.manuales??[])??{source:"",target:""}),[ne,M]=h(void 0),Z=o.constructor.corre,ce=n.filter(U=>U.marcado),Le=new Map(o.repos.map(U=>[U.repositorio,U])),I=Of(n),L=B(s>=4?"/graphs":null),ke=L.data?.grafos.filter(U=>U.proyecto===e)??[];tr(s===4&&S&&Lr(L.data&&{...L.data,grafos:ke},void 0),L.reload,15e3);let ue=[...new Set(ke.filter(U=>U.grafo&&U.repo!=="_contratos").map(U=>U.repo))],ie=async(U,be)=>{m(U),u(null);try{await be()}catch(Ne){u(X_(Ne))}finally{m(void 0)}},Qe=U=>{i(U),g(void 0)},uo=()=>ie("probar",async()=>{let U=await N.post(`/graphs/wizard/${e}/repos/test`,{repositorios:ce.map(Ne=>Ne.repositorio)},{timeoutMs:Kf}),be=new Map(U.resultados.map(Ne=>[zo(Ne.repositorio),Ne]));Qe(n.map(Ne=>be.has(zo(Ne.repositorio))?{...Ne,probe:be.get(zo(Ne.repositorio))}:Ne))});K(()=>{if(s!==2||!Z)return;let U=n.filter(be=>be.marcado&&!be.ramas);U.length&&ie("ramas",async()=>{let be=await Promise.all(U.map(async ro=>{let mo=new URLSearchParams({repositorio:ro.repositorio});return await N.get(`/graphs/wizard/${e}/branches?${mo}`,{timeoutMs:Kf})})),Ne=new Map(be.map(ro=>[zo(ro.repositorio),ro]));i(ro=>ro.map(mo=>{let xr=Ne.get(zo(mo.repositorio));return xr?{...mo,ramas:xr,rama:xr.ramas.includes(mo.rama)?mo.rama:xr.sugerida??""}:mo}))})},[s]);let Do=U=>{let be=Et(U);return i(Ne=>Ne.map(ro=>ro.repositorio===U.repositorio?{...ro,pedido_de:be}:ro)),ie(`vista:${U.repositorio}`,async()=>{let Ne=await N.post(`/graphs/wizard/${e}/preview`,{repositorio:U.repositorio,rama:U.rama,perfil:U.perfil,excluir:Mo(U.excluir)},{timeoutMs:Y_});i(ro=>ro.map(mo=>mo.repositorio===U.repositorio?{...mo,preview:Ne,preview_de:be}:mo))})};K(()=>{if(s!==3||!Z||c)return;let U=Rf(n);if(!U)return;let be=setTimeout(()=>{Do(U)},Tf);return()=>clearTimeout(be)},[s,n,c]);let me=()=>ie("guardar",async()=>{await N.put(`/graphs/wizard/${e}`,qf(n,Ca(b),C)),w(!0),d(U=>Math.max(U,4)),i(U=>U.map(be=>({...be,nuevo:!1,configurado:be.configurado||be.marcado}))),H({kind:"ok",title:"Configuración guardada",detail:C==="ahora"?"El constructor empieza en su próximo minuto.":`El constructor construye de ${o.ventana.desde} a ${o.ventana.hasta}.`}),L.reload()});K(()=>{s===5&&ie("contratos",async()=>{R(await N.post("/graphs/contracts/preview",{project:e}))})},[s]);let oe=()=>ie("guardar-contratos",async()=>{await N.put(`/graphs/wizard/${e}`,Nf(o.contratos,z)),H({kind:"ok",title:"Contratos guardados",detail:"El constructor rearma la capa en su próximo minuto."}),ae(U=>U.source.trim()||U.target.trim()?U:os(z)??U),d(U=>Math.max(U,5)),l(6)}),Pe=()=>ie("consultar",async()=>{let U=await N.post("/graphs/query",{project:e,query:j.trim()});O(U.texto)}),Xe=()=>ie("camino",async()=>{let U=await N.post("/graphs/path",{project:e,source:ee.source.trim(),target:ee.target.trim()});M(U.texto)}),je=()=>ie("terminar",async()=>{await N.put(`/graphs/wizard/${e}`,{paso:6}),r()}),ho=U=>U+1===5&&!I?6:U+1,Io=U=>U-1===5&&!I?4:U-1,yr=()=>{let U=s===1?Sf(n):s===2?Cf(n):s===3?Af(n):void 0;if(g(U),U)return;let be=ho(s);d(Ne=>Math.max(Ne,be)),l(be)},nr=U=>{g(void 0),l(U)},no=Sa(b);return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="asistente-titulo">
    <div class="group/actions flex flex-wrap items-center gap-2 justify-between group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${D} level=${2} id="asistente-titulo">Configurar paso a paso<//>
      <${y} variant="ghost" size="sm" onClick=${r}>Cerrar el asistente<//>
    </div>
    <${Gf} current=${s} reached=${p} skip=${I?[]:[5]} onOpen=${nr} />
    ${Z?null:a`<p class="text-nota">
            <${J} tone="warn" dot>Constructor apagado<//> El asistente le pregunta a GitLab a través del constructor: enciéndalo en <${W} to="/grafos?pestana=constructor">Sistema → Grafos<//> para probar los repositorios, ver sus ramas y la vista previa.
          </p>`}
    ${f?a`<${P} ...${f} />`:null}

    ${s===1?a`<${Hf} rows=${n} busy=${c==="probar"} builderOn=${Z} onChange=${Qe} onProbe=${uo} />`:null}
    ${s===2?a`<${Ff} rows=${n} loading=${c==="ramas"} onChange=${Qe} />`:null}
    ${s===3?a`<${zf}
            rows=${n}
            busy=${c?.startsWith("vista:")??!1}
            builderOn=${Z}
            error=${null}
            onChange=${Qe}
            onPreview=${Do}
          />`:null}
    ${s===4?a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            <ul class="grid gap-1 p-0 list-none" aria-label="Lo que se guarda">
              ${n.filter(U=>U.marcado||U.configurado).map(U=>{let be=ke.find(Ne=>Ne.repo===U.nombre)?.ultima_construccion_ms;return a`<li key=${U.repositorio}>
                    <strong>${U.nombre}</strong>
                    ${U.marcado?a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota"> · rama ${U.rama} · perfil ${U.perfil} · ${Pf(Mo(U.excluir).length)}${U.preview?` · unos ${_r(U.preview.bytes_estimados)}`:""}</span>`:null}
                    <span class="block text-nota text-tenue">${Df(U,Le.get(U.repositorio)).join(" · ")}</span>
                    ${U.marcado?a`<span class="block text-nota text-tenue">${If(be,U.preview?.entran)}</span>`:null}
                  </li>`})}
            </ul>
            <div class="group/grid grid items-start gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(19rem,_100%),_1fr))]">
              <${E} id="asistente-revision" label="Cuándo se revisa" hint="Cada cierto tiempo, el constructor pregunta a GitLab y construye solo lo que cambió.">
                <${V}
                  id="asistente-revision"
                  value=${b.modo}
                  options=${Object.entries(ka).map(([U,be])=>({value:U,label:be}))}
                  onChange=${U=>x(be=>({...be,modo:U}))}
                  describedBy="asistente-revision-hint"
                />
              <//>
              ${b.modo==="periodica"?a`<${E} id="asistente-minutos" label="Cada cuántos minutos" hint="Vacío: los del constructor." error=${no}>
                      <${q}
                        id="asistente-minutos"
                        type="number"
                        min="1"
                        max="1440"
                        value=${b.minutos}
                        onInput=${U=>x(be=>({...be,minutos:U}))}
                        invalid=${!!no}
                        describedBy="asistente-minutos-hint"
                      />
                    <//>`:null}
              <${E}
                id="asistente-construir"
                label="Cuándo construir"
                hint="Con un repositorio que todavía no tiene grafo, esta noche por omisión: la primera construcción de uno grande puede tardar casi una hora."
              >
                <${V}
                  id="asistente-construir"
                  value=${C}
                  options=${[{value:"ahora",label:"Ahora"},{value:"esta_noche",label:`Esta noche (de ${o.ventana.desde} a ${o.ventana.hasta})`}]}
                  onChange=${U=>_(U==="esta_noche"?"esta_noche":"ahora")}
                  describedBy="asistente-construir-hint"
                />
              <//>
            </div>
            <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
              <${y} busy=${c==="guardar"} disabled=${!!no} onClick=${me}>${S?"Guardar de nuevo":"Guardar y construir"}<//>
            </div>
            ${S?a`<${D} level=${3}>Avance<//>
                    ${L.data?a`<${zr} rows=${ke} now=${Date.now()} showProject=${!1} empty="Todavía no hay grafos: el constructor los trae en su próximo minuto." />`:a`<${G} label="Cargando el avance" />`}`:null}
          </div>`:null}
    ${s===5?a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
              Las reglas automáticas unen los repositorios por las variables con la URL de cada servicio, las rutas del gateway y el proxy del
              front. Esto es lo que encuentran hoy, con lo último que leyó el constructor:
            </p>
            <${cn} preview=${F} loading=${c==="contratos"} now=${Date.now()} />
            ${t?a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${y} variant="ghost" size="sm" onClick=${t}>Editar las reglas en la pestaña Contratos<//></div>`:null}
            <${D} level=${3}>Contratos a mano<//>
            <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Lo que las reglas no ven, como una cola, un evento o una tabla que dos repositorios usan, se declara aquí, entre nodos que existen en los grafos.</p>
            ${ue.length?a`<${Vf} code=${e} repos=${ue} manuales=${z} onChange=${A} />`:a`<p class="text-nota">Los contratos a mano se declaran cuando los repositorios tienen su grafo: vuelva cuando termine la construcción.</p>`}
            <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
              <${y} busy=${c==="guardar-contratos"} onClick=${oe}>Guardar los contratos y seguir<//>
            </div>
          </div>`:null}
    ${s===6?a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            <${E} id="asistente-consulta" label="Una pregunta al grafo" hint="Nombres de clases, funciones o archivos del proyecto, como los usaría un agente.">
              <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
                <${q} id="asistente-consulta" value=${j} onInput=${T} placeholder=${ce[0]?.nombre??""} describedBy="asistente-consulta-hint" />
                <${y} variant="secondary" busy=${c==="consultar"} disabled=${j.trim().length<2} onClick=${Pe}>Consultar el grafo<//>
              </div>
            <//>
            ${k?a`<pre class="max-h-80 overflow-y-auto"><code>${k}</code></pre>`:null}
            ${ue.length>=2?a`<${E} id="asistente-desde" label="Un camino entre dos repositorios" hint="Ids exactos (repositorio::nodo) o nombres; cruza por los contratos.">
                      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
                        <${q} id="asistente-desde" value=${ee.source} onInput=${U=>ae(be=>({...be,source:U}))} placeholder="desde" describedBy="asistente-desde-hint" />
                        <label class="sr-only" for="asistente-hacia">Hacia</label>
                        <${q} id="asistente-hacia" value=${ee.target} onInput=${U=>ae(be=>({...be,target:U}))} placeholder="hacia" />
                        <${y} variant="secondary" busy=${c==="camino"} disabled=${!ee.source.trim()||!ee.target.trim()} onClick=${Xe}>Buscar el camino<//>
                      </div>
                    <//>
                    ${ne?a`<pre class="max-h-80 overflow-y-auto"><code>${ne}</code></pre>`:null}`:null}
            <p>En Claude Code, dentro de un repositorio del proyecto, el contexto de una tarea ya consulta este grafo (MCP kb-grafos):</p>
            <${ao} id="asistente-comando" label="Comando" value=${jf} />
            <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
              <${y} busy=${c==="terminar"} onClick=${je}>Terminar<//>
            </div>
          </div>`:null}

    ${$?a`<p class="text-nota font-medium text-error animate-cae" role="alert">${$}</p>`:null}
    <div class="group/actions flex flex-wrap items-center gap-2 justify-between group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      ${s>1?a`<${y} variant="secondary" onClick=${()=>nr(Io(s))}>Atrás<//>`:a`<span></span>`}
      ${s<=3||s===4&&S?a`<${y} onClick=${yr}>Siguiente<//>`:null}
    </div>
  </section>`}function Wf({code:e,graphs:o,onOpenContracts:r}){let[t,n]=h(!1),i=B(t?null:"/graphs/config"),l=B(t?null:`/graphs/wizard/${e}`).data?.paso??1,p=l>1&&l<Ur.length?Ur.find(g=>g.paso===l):void 0,d=o.data?.grafos.filter(g=>g.proyecto===e)??[];tr(Lr(o.data&&{...o.data,grafos:d},void 0),o.reload,15e3);let c=dn(o.reload),m=i.data?.proyectos[e],f=d.some(g=>g.activo&&g.repo!=="_contratos"),u=ve(async g=>{await N.put(`/graphs/config/proyectos/${e}`,Jp(g.rows,m?.contratos,Ca(g.revision))),H({kind:"ok",title:"Configuración guardada",detail:"El constructor la toma en su próximo minuto."}),i.reload(),o.reload()});if(t)return a`<${Qf} code=${e} onClose=${()=>{n(!1),o.reload()}} onOpenContracts=${r} />`;let $=!d.some(g=>g.grafo);return a`<section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="proyecto-grafos">
      <div class="group/actions flex flex-wrap items-center gap-2 justify-between group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${D} level=${2} id="proyecto-grafos">Grafos del proyecto<//>
        <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${y} variant=${$||p?"primary":"secondary"} onClick=${()=>n(!0)}>Configurar paso a paso<//>
          ${f?a`<${y} variant="secondary" busy=${c.busyKey===`proyecto:${e}`} onClick=${()=>c.updateProject(e)}>Actualizar el proyecto<//>`:null}
        </div>
      </div>
      ${p?a`<p class="text-nota">
              El asistente quedó en el paso ${p.paso} de ${Ur.length}, «${p.label}»: «Configurar paso a paso» sigue desde ahí.
            </p>`:null}
      ${o.error?a`<${P} ...${o.error} onRetry=${o.reload} />`:null}
      ${o.data?a`<${zr}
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
      <${D} level=${2} id="proyecto-grafos-config">Qué grafica el constructor<//>
      ${i.error?a`<${P} ...${i.error} onRetry=${i.reload} />`:null}
      ${i.data?m?.repos.length?a`<${yf}
                key=${JSON.stringify([m.repos,m.revision??null])}
                initial=${Yp(m.repos)}
                initialRevision=${Ea(m.revision)}
                interval=${i.data.constructor.intervaloMinutos}
                profiles=${i.data.contenido_perfiles}
                busy=${u.busy}
                error=${u.failure?.error??null}
                onSubmit=${u.submit}
              />`:a`<${Re} title="La ficha del proyecto no lista repositorios.">Agréguelos en la ficha para graficarlos.<//>`:i.loading?a`<${G} label="Cargando la configuración" />`:null}
    </section>
    ${c.dialog}`}var rs=[{key:"ficha",label:"Ficha"},{key:"modulos",label:"Módulos"},{key:"documentos",label:"Documentos"},{key:"basedatos",label:"Base de datos"},{key:"historial",label:"Historial"},{key:"grafos",label:"Grafos"}],ts={key:"contratos",label:"Contratos"},Z_=30,as=200;function Yf({params:e}){let o=e.codigo??"",r=Ge.test(o),t=`/projects/${o}`,[n,i]=h("ficha"),s=Te(),l=_e(s?.user.role??"","admin"),p=B(r?t:null),d=B(r&&n==="modulos"?`${t}/modules`:null),c=B(r&&n==="documentos"?`/documents?project=${o}&limit=${as}`:null),m=nn(r&&n==="historial"?`${t}/history`:null,Z_),f=B(r&&l?"/graphs":null),u=l?f.data&&Up(f.data.grafos,o)?[...rs,ts]:rs:rs.filter(v=>v.key!=="grafos");if(!r)return a`<${X} title="Proyecto">
      <${Re} title="No existe ese proyecto."><${W} to="/proyectos">Volver a Proyectos<//><//>
    <//>`;let $=(v,_,C)=>v.error?a`<${P} ...${v.error} onRetry=${v.reload} />`:v.data?C(v.data):a`<${G} label=${_} />`,g=p.data,b=null;if(g&&n==="ficha"&&(b=a`<${mf} overview=${g} />`),n==="modulos"&&(b=a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        ${l?a`<${W} to=${`/proyectos/${o}/modulos/nuevo`} variant="secondary">Nuevo módulo<//>`:null}
        <${W} to=${Ao("/entradas/nueva",{proyecto:o})} variant="secondary">Nueva entrada<//>
      </div>
      ${$(d,"Cargando los módulos",v=>a`<${uf} modules=${v} />`)}`),n==="documentos"&&(b=a`${l?a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${W} to=${Ao("/documentos/nuevo",{proyecto:o})} variant="secondary">Registrar documento<//></div>`:null}
      ${$(c,"Cargando los documentos",v=>a`<${qa} documents=${v.documentos} empty="El proyecto todavía no tiene documentos." />
          ${v.total>as?a`<p class="text-suave text-nota group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
                  Se muestran ${as} de ${v.total}: <${W} to=${Ao("/documentos",{proyecto:o})}>vea todos los del proyecto en Documentos<//>.
                </p>`:null}`)}`),n==="basedatos"&&(b=a`<${_f} code=${o} admin=${l} />`),n==="grafos"&&l){let v=u.includes(ts)?()=>i("contratos"):void 0;b=a`<${Wf} code=${o} graphs=${f} onOpenContracts=${v} />`}n==="contratos"&&u.includes(ts)&&(b=a`<${gf} code=${o} />`),n==="historial"&&(b=a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Los commits que tocaron la carpeta del proyecto, del más reciente al más antiguo. Lo que cambió cada uno se ve en su entrada.</p>
      ${$(m,"Cargando el historial",v=>a`<${rn} commits=${v.commits} />
          ${m.hasMore?a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${y} variant="secondary" busy=${m.busy} onClick=${()=>m.more()}>Ver más<//></div>`:null}`)}`);let x=g&&l?a`<${W} to=${`/entradas/${g.ficha.id}?editar=campos`} variant="secondary">Editar la ficha<//>`:null;return a`<${X}
    title=${g?`${g.ficha.titulo} (${o})`:o}
    badges=${g?a`<${wo} value=${g.ficha.frontmatter.estado_proyecto} />`:null}
    mark=${g?a`<${Tr} code=${o} family=${String(g.ficha.frontmatter.familia??"")} size="lg" />`:void 0}
    actions=${x}
  >
    ${p.error?a`<${P} ...${p.error} onRetry=${p.reload} />`:null}
    ${g?a`<${vo} id="proyecto" label="Partes del proyecto" tabs=${u} current=${n} onChange=${i}>${b}<//>`:p.loading?a`<${G} label="Cargando el proyecto" />`:null}
  <//>`}function ey({project:e}){let o=Br(e);return o?a`<${J} tone="warn" dot>${o} por verificar<//>`:a`<${J} tone="ok" dot>Al día<//>`}function oy({project:e}){let o=go(Lo,r=>r.pinned.some(t=>t.codigo===e.codigo));return a`<button type="button" class="inline-flex items-center justify-center w-7 h-7 border-0 rounded-lg bg-transparent text-tenue hover:bg-hundido hover:text-tinta aria-pressed:text-accion aria-pressed:[&_path]:fill-accion-tenue" aria-pressed=${o?"true":"false"} aria-label=${`Fijar ${e.titulo} en el menú`} title=${o?"Quitar del menú":"Fijar en el menú"} onClick=${()=>Il(e)}><${we} name="fijar" /></button>`}var ry=[{key:"proyecto",label:"Proyecto",sort:e=>e.titulo,render:e=>a`<${He} to=${`/proyectos/${e.codigo}`} title=${e.titulo} id=${Yc(e)} mark=${a`<${Tr} code=${e.codigo} family=${e.familia} />`} />`},{key:"familia",label:"Familia",nowrap:!0,sort:e=>e.familia??"",render:e=>e.familia??"—"},{key:"modulos",label:"Módulos",numeric:!0,sort:e=>e.modulos??0,render:e=>e.modulos??"—"},{key:"documentos",label:"Documentos",numeric:!0,sort:e=>e.documentos??0,render:e=>e.documentos??"—"},{key:"estado",label:"Estado",nowrap:!0,sort:e=>Br(e),render:e=>a`<${ey} project=${e} />`},{key:"actualizado",label:"Actualizado",nowrap:!0,sort:e=>e.actualizado??"",render:e=>qe(e.actualizado)},{key:"fijar",label:"Fijar",nowrap:!0,render:e=>a`<${oy} project=${e} />`}];function Xf({projects:e,empty:o}){return a`<${pe}
    caption="Proyectos"
    columns=${ry}
    rows=${e}
    rowKey=${r=>r.codigo}
    pageSize=${25}
    start=${{key:"actualizado",down:!0}}
    empty=${o}
  />`}function ty(e,o){return e.length?o.text.trim()||o.familia?"Ningún proyecto de esta pestaña coincide con los filtros.":o.tab==="pendientes"?"Ningún proyecto tiene entradas por verificar.":"Todos los proyectos tienen entradas por verificar.":"Todavía no hay proyectos registrados."}function Jf(){let e=B("/projects"),o=B("/config"),[r,t]=To("proyectos",{tab:"todos",text:""}),n=e.data??[],i=Kc(n),s=Xc(n,r),l=!!(r.familia||r.text||r.area||r.criticidad);return a`<${X}
    help=${Fe("/proyectos")}
    title="Proyectos"
    description="Los proyectos de la base de conocimiento, con sus módulos, sus documentos y las entradas que falta verificar."
    actions=${a`<${W} to="/proyectos/nuevo" variant="primary">Nuevo proyecto<//>`}
  >
    ${e.error?a`<${P} ...${e.error} onRetry=${e.reload} />`:null}
    ${e.data?a`<div class="group/tiles-vivas grid grid-cols-2 gap-2.5 overflow-visible border-linea border-0 rounded-none bg-transparent [grid-template-columns:repeat(auto-fill,_minmax(max(10rem,_25%),_1fr))] shadow-none @min-[40rem]:grid-cols-4 [&:has(>_:only-child)]:w-fit [&:has(>_:only-child)]:[grid-template-columns:minmax(12rem,_max-content)]">
              <${Ae} icon="proyectos" section="proyectos" label="Proyectos" value=${i.proyectos} />
              <${Ae} icon="caja" section="grafos" label="Módulos" value=${i.modulos} />
              <${Ae} icon="documentos" section="documentos" label="Documentos" value=${i.documentos} />
              <${Ae} icon="verificacion" section="verificacion" label="Por verificar" value=${i.pendientes} tone=${i.pendientes?"warn":"ok"} to="/verificacion" />
            </div>
            <div class="group/listing p-0 border rounded-xl border-linea/70 bg-superficie shadow-suave [&_[role=tabpanel]]:gap-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
              <${vo}
                id="proyectos"
                label="Proyectos según su verificación"
                tabs=${Wc(n)}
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
                    <${V}
                      id="proyectos-familia"
                      value=${r.familia??""}
                      onChange=${p=>t({...r,familia:p})}
                      options=${[{value:"",label:"Todas las familias"},...ja(n).map(p=>({value:p,label:p}))]}
                    />
                  </div>
                  <div>
                    <label class="sr-only" for="proyectos-area">Todas las áreas</label>
                    <${V}
                      id="proyectos-area"
                      value=${r.area??""}
                      onChange=${p=>t({...r,area:p})}
                      options=${[{value:"",label:"Todas las áreas"},...Xo(o.data?.areas).slice(1)]}
                    />
                  </div>
                  <div>
                    <label class="sr-only" for="proyectos-criticidad">Cualquier criticidad</label>
                    <${V}
                      id="proyectos-criticidad"
                      value=${r.criticidad??""}
                      onChange=${p=>t({...r,criticidad:p})}
                      options=${[{value:"",label:"Cualquier criticidad"},...Dr.slice(1)]}
                    />
                  </div>
                  ${l?a`<${y} variant="ghost" size="sm" onClick=${()=>t({tab:r.tab,text:""})}>Quitar los filtros<//>`:null}
                </div>
                <${Xf} projects=${s} empty=${ty(n,r)} />
                <p class="px-4 py-2 border-t border-linea text-nota text-suave" aria-live="polite">Mostrando ${s.length} de ${Q(n.length,"proyecto","proyectos")}</p>
              <//>
            </div>`:e.loading?a`<${G} label="Cargando los proyectos" />`:null}
  <//>`}function Zf({difference:e,canRefresh:o,busy:r,onRefresh:t}){return a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
    <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">El contenido de la entrada cambió desde la propuesta</p>
    <p class="mt-0.5 text-nota">
      ${Fu(e)} Aprobarla ahora fallaría:${" "}
      ${o?"actualícela sobre la versión actual y revise otra vez el cambio.":"pida a un revisor o a quien la hizo que la actualice."}
    </p>
    ${o?a`<div class="flex gap-2 mt-2.5"><${y} variant="secondary" busy=${r} onClick=${t}>Actualizar la propuesta<//></div>`:null}
  </div>`}var ay={pendiente:{tone:"warn",label:"Pendiente"},aprobada:{tone:"ok",label:"Aprobada"},rechazada:{tone:"neutral",label:"Rechazada"}};function mn({value:e}){let o=typeof e=="string"?ay[e]:void 0;return o?a`<${J} tone=${o.tone} dot>${o.label}<//>`:String(e??"—")}function ns(e,o){let r=pr(e.body).find(t=>t.title===o)?.content??"";return r&&r!=="_Pendiente._"?r:""}function is(e){return a`<span class="flex flex-wrap gap-x-2 gap-y-1">${e.map(o=>a`<span key=${o}><${Ie} id=${o} /></span>`)}</span>`}function ny({proposal:e}){let o=Nu(e.body);if(!o)return a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">La propuesta no trae la entrada a crear: el servidor no podrá aplicarla.</p>`;let r=[{label:"Tipo",value:Ve(o.tipo)},{label:"Título",value:o.titulo},{label:"Origen",value:ge("origen",e.frontmatter.origen_propuesto)},...o.estado?[{label:"Estado",value:ge("estado",o.estado)}]:[],...o.modulo?[{label:"Módulo",value:a`<${Ie} id=${o.modulo} />`}]:[],...o.afecta?.length?[{label:"Afecta a",value:is(o.afecta)}]:[],...o.relacionados?.length?[{label:"Relacionados",value:is(o.relacionados)}]:[],...Object.entries(o.campos??{}).map(([t,n])=>({label:We(t),value:ge(t,n)}))];return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none"><${fe} items=${r} /></div>
    ${Object.entries(o.secciones??{}).map(([t,n])=>a`<section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" key=${t}>
        <${D} level=${3}>${t}<//>
        ${hr({text:n})}
      </section>`)}
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Al aprobarla, la entrada se crea a nombre de quien la propuso, con verificación pendiente; el ID y las fechas se asignan en ese momento.</p>`}function iy({proposal:e,target:o}){let{frontmatter:r}=e,t=r.tipo_cambio;if(t==="crear")return a`<${ny} proposal=${e} />`;if(t==="reemplazar_cuerpo"){if(e.truncated)return a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">
        La propuesta supera el millón de caracteres y no se muestra aquí. Su archivo en el vault es <code class="wrap-anywhere">${e.ruta}</code>.
      </p>`;let n=Mu(e.body);if(n===void 0)return a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">La propuesta no trae el bloque con el contenido propuesto: el servidor no podrá aplicarla.</p>`;let i=a`<section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0"><${D} level=${3}>Cómo queda<//>${hr({text:n})}</section>`;return o&&!o.truncated?a`<${Ja} title="El contenido de la entrada, del actual al propuesto" diff=${Hu(o.body,n)} truncated=${!1} />${i}`:i}if(t==="renombrar"||t==="mover"){let n=t==="renombrar";return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${fe}
        items=${n?[...o?[{label:"Título actual",value:String(o.frontmatter.titulo??"—")}]:[],{label:"Título nuevo",value:String(r.nuevo_titulo??"—")}]:[...o?[{label:"Módulo actual",value:ge("modulo",o.frontmatter.modulo)}]:[],{label:"Módulo de destino",value:typeof r.destino_modulo=="string"?a`<${Ie} id=${r.destino_modulo} />`:"—"}]}
      />
    </div>
    ${n?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">El archivo conserva su nombre, que empieza con el ID; el título anterior queda como alias.</p>`:null}`}if(t==="eliminar"){let n=o?.links.in??[];return a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">Al aprobarla, la entrada se borra del vault; si es un documento, también su archivo. El historial de git conserva los dos.</p>
      ${n.length?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">
                ${n.length===1?"Una entrada enlaza":`${n.length} entradas enlazan`} a esta: al eliminarla, sus enlaces quedan rotos. Una
                propuesta de archivar la retira sin romperlos.
              </p>
              <p>${is(n)}</p>`:null}`}if(t==="archivar")return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
        <${fe}
          items=${[...o?[{label:"Estado actual",value:ge("estado",o.frontmatter.estado)}]:[],{label:"Estado nuevo",value:"archivado"}]}
        />
      </div>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
        Al aprobarla, la entrada sale de las búsquedas y de las listas por omisión; sigue en el vault, en el panel y en el historial, y «Volver a esta
        versión» la recupera.
      </p>`;if(t==="cambiar_campos"){let n=ju(e.body);return n?a`<${tn} rows=${Xa(n,o?.frontmatter)} caption="Cambios de campos propuestos" />
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Al aprobarla se aplican sobre la versión de la entrada de ese momento, con las mismas reglas que al editarla.</p>`:a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">La propuesta no trae los cambios de campos: el servidor no podrá aplicarla.</p>`}if(t==="retirar"||t==="reactivar"){let n=t==="retirar",i=r.reemplazo;return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
        <${fe}
          items=${[...o?[{label:"Estado actual",value:ge("estado",o.frontmatter.estado)}]:[],{label:"Estado nuevo",value:n?"obsoleto":"vigente"},...n?[{label:"La reemplaza",value:typeof i=="string"?a`<${Ie} id=${i} />`:"Ninguna entrada"}]:[]]}
        />
      </div>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
        ${n?"Al aprobarla, la entrada sale de las búsquedas y de las listas; quien la pida por su ID lee cuál la reemplaza, y esa la nombra en «Reemplaza a».":"Al aprobarla, la entrada vuelve a las búsquedas y a las listas, y la que la reemplazaba deja de nombrarla."}
      </p>`}if(t==="marcar_restringida"){let n=r.cumplimiento_propuesto,i=s=>Array.isArray(s)&&s.length?vr.filter(l=>s.includes(l.name)).map(l=>l.label).join(", "):"Ninguna";return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${fe}
        items=${[...o?[{label:"Confidencialidad actual",value:ge("confidencialidad",o.frontmatter.confidencialidad)}]:[],{label:"Confidencialidad nueva",value:ge("confidencialidad",r.confidencialidad_propuesta)},...o&&Array.isArray(n)?[{label:"Banderas actuales",value:i(Ya(o.frontmatter).cumplimiento)}]:[],...Array.isArray(n)?[{label:"Banderas nuevas",value:i(n)}]:[]]}
      />
    </div>`}return a`<pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${ns(e,"Cambio propuesto")||"—"}</pre>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Una propuesta de este tipo, de antes, no se aplica sola: aprobarla deja constancia de la decisión.</p>`}function eg({proposal:e,target:o}){let{frontmatter:r}=e,t=ns(e,"Resolución"),n=r.estado_propuesta==="pendiente",i=a`—`;return typeof r.entrada=="string"?i=a`<${Ie} id=${r.entrada} />`:r.tipo_cambio==="crear"&&(i=a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${n?"Se crea al aprobarla":"No se creó"}</span>`),a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
      <${fe}
        items=${[{label:"Cambio",value:rr(r.tipo_cambio)},{label:"Estado",value:a`<${mn} value=${r.estado_propuesta} />`},{label:"Entrada",value:i},{label:"Solicitante",value:ge("solicitante",r.solicitante)},{label:"Creada",value:ge("creado",r.creado)},...r.revisado_por?[{label:"Revisada por",value:ge("revisado_por",r.revisado_por)},{label:"Fecha de la revisión",value:ge("fecha_revision",r.fecha_revision)}]:[]]}
      />
    </div>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="propuesta-motivo">
      <${D} level=${2} id="propuesta-motivo">Motivo<//>
      <pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${ns(e,"Motivo")||"—"}</pre>
    </section>
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="propuesta-cambio">
      <${D} level=${2} id="propuesta-cambio">Cambio propuesto<//>
      <${iy} proposal=${e} target=${n?o:void 0} />
    </section>
    ${t?a`<section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="propuesta-resolucion">
            <${D} level=${2} id="propuesta-resolucion">Resolución<//>
            <pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${t}</pre>
          </section>`:null}`}function og({draftKey:e,busy:o,warning:r,onDecide:t}){let[n,i]=xe(e,""),[s,l]=h(""),p=he(),d=c=>{if(o)return;let m=Vu(n);l(m??""),m?p("revision-comentario"):t(c,n.trim())};return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="revision-titulo">
    <${D} level=${2} id="revision-titulo">Decisión<//>
    ${r?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">${r}</p>`:null}
    <${E} id="revision-comentario" label="Comentario" hint="Queda escrito en la propuesta, con su decisión." error=${s}>
      <${se}
        id="revision-comentario"
        value=${n}
        onInput=${c=>{i(c),l("")}}
        rows=${3}
        maxLength=${Qa}
        invalid=${!!s}
        describedBy=${["revision-comentario-hint",s?"revision-comentario-error":""].filter(Boolean).join(" ")}
        required
      />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${y} busy=${o} onClick=${()=>d("aprobar")}>Aprobar<//>
      <${y} variant="danger" disabled=${o} onClick=${()=>d("rechazar")}>Rechazar<//>
    </div>
  </section>`}var sy="El contenido de la entrada cambió desde la propuesta: actualícela antes de aprobarla.";function rg({params:e}){let o=e.id??"",r=Ue.test(o),t=Te(),n=B(r?`/proposals/${o}`:null),i=n.data,s=typeof i?.frontmatter.entrada=="string"?i.frontmatter.entrada:"",l=B(Ue.test(s)?`/entries/${s}`:null),[p,d]=h(null),c=te(async(_,C)=>{let S;try{S=await N.post(`/proposals/${o}/review`,{decision:_,comentario:C})}catch(w){throw w instanceof le&&w.code==="VERSION_CONFLICT"&&n.reload(),w}return H({kind:"ok",title:_==="aprobar"?"Propuesta aprobada":"Propuesta rechazada",detail:`Commit ${de(S.commit)}`}),n.reload(),l.reload(),!0}),m=te(async()=>{let _=await N.post(`/proposals/${o}/refresh`);H(_.sin_cambios?{kind:"ok",title:"La propuesta ya estaba al día"}:{kind:"ok",title:"Propuesta actualizada",detail:`Revise el cambio sobre la versión actual. Commit ${de(_.commit)}`}),n.reload(),l.reload()}),[f,u]=h(!1),$=async()=>{if(!p)return;let _=await c.run(p.decision,p.comment);d(null),_&&u(!0)};if(K(()=>{!f||!i||i.frontmatter.estado_propuesta==="pendiente"||(u(!1),document.getElementById(Ze)?.focus())},[f,i]),!r)return a`<${X} title="Propuesta">
      <${Re} title="No existe esa propuesta."><${W} to="/propuestas">Volver a Propuestas<//><//>
    <//>`;let g=n.loading&&!i?a`<${G} label="Cargando la propuesta" />`:null;if(i&&i.frontmatter.tipo!=="propuesta")g=a`<${Re} title=${`${o} no es una propuesta.`}><${W} to=${`/entradas/${o}`}>Abrir la entrada<//><//>`;else if(i){let _=i.frontmatter.estado_propuesta==="pendiente",C=t?Pi(i.frontmatter,t.user.user):!1,S=_&&zu(i),w=S?a`<${Zf}
          difference=${i.vigencia?.diferencia}
          canRefresh=${t?Uu(i.frontmatter,t.user):!1}
          busy=${m.busy}
          onRefresh=${m.run}
        />`:null,z=null;_&&C?z=a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
        <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Requiere otro revisor</p>
        <p class="mt-0.5 text-nota">
          Usted hizo esta propuesta, y nadie aprueba ni rechaza las suyas. Debe revisarla otra persona con rol de revisor o de administrador, que entra a
          este panel con su propio token.
        </p>
      </div>`:_&&(z=a`<${og}
        draftKey=${`propuesta:${o}`}
        busy=${c.busy}
        warning=${S?sy:void 0}
        onDecide=${(R,j)=>d({decision:R,comment:j})}
      />`);let A=l.error&&_?a`<${P} ...${l.error} onRetry=${l.reload} />`:null,F=l.error&&!_?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">La entrada ya no está en el vault.</p>`:null;g=a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota"><code>${i.id}</code></p>
      ${A}${F}${w}
      <${eg} proposal=${i} target=${l.data} />
      ${z}`}let b=i?.frontmatter.tipo_cambio,x=p?.decision==="aprobar",v="La propuesta queda rechazada con su comentario; la entrada no cambia.";return x&&b==="crear"?v=`Se crea la entrada «${String(i?.frontmatter.titulo_propuesto??"")}» a nombre de quien la propuso, en el mismo commit, con su comentario.`:x&&b==="otro"?v="La propuesta queda aprobada con su comentario; una propuesta de este tipo, de antes, no cambia ninguna nota.":x&&(v=`Se aplica el cambio («${rr(b)}») sobre ${s||"la entrada"} en el mismo commit, con su comentario.`),a`<${X} title=${i?String(i.frontmatter.titulo??o):o}>
    ${n.error?a`<${P} ...${n.error} onRetry=${n.reload} />`:null}
    ${g}
    <${Ce}
      id="revisar"
      open=${p!==null}
      title=${x?"¿Aprobar la propuesta?":"¿Rechazar la propuesta?"}
      description=${v}
      confirmLabel=${x?"Aprobar":"Rechazar"}
      tone=${x?"primary":"danger"}
      busy=${c.busy}
      onConfirm=${$}
      onCancel=${()=>d(null)}
    />
  <//>`}var ly=[{key:"propuesta",label:"Propuesta",render:e=>a`<${He} mark=${a`<${So} type=${"propuesta"} />`} to=${`/propuestas/${e.id}`} title=${e.titulo} id=${e.id} />`},{key:"cambio",label:"Cambio",nowrap:!0,render:e=>rr(e.tipo_cambio)},{key:"entrada",label:"Entrada",nowrap:!0,render:e=>e.entrada?a`<${Ie} id=${e.entrada} />`:e.titulo_propuesto?a`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${e.titulo_propuesto}</span>`:"—"},{key:"verificacion",label:"Verificación de la entrada",nowrap:!0,render:e=>e.verificacion_entrada?a`<${Co} value=${e.verificacion_entrada} />`:"—"},{key:"solicitante",label:"Solicitante",nowrap:!0,render:e=>{let o=so(e.solicitante);return o?a`<${Ie} id=${o} />`:"—"}},{key:"estado",label:"Estado",nowrap:!0,render:e=>a`<${mn} value=${e.estado_propuesta} />`},{key:"espera",label:"Espera",nowrap:!0,render:e=>e.dias_en_espera===void 0?"—":Q(e.dias_en_espera,"día","días")},{key:"actualizado",label:"Actualizada",nowrap:!0,render:e=>qe(e.actualizado)}];function tg({proposals:e}){return a`<${pe}
    caption="Propuestas"
    columns=${ly}
    rows=${e}
    rowKey=${o=>o.id}
    empty="No hay propuestas con esos filtros."
  />`}var fn=50,dy=[{value:"pendiente",label:"Pendientes"},{value:"aprobada",label:"Aprobadas"},{value:"rechazada",label:"Rechazadas"},{value:"",label:"Todas"}];function py(e,o){let r=new URLSearchParams({limit:String(fn)});return o&&r.set("cursor",String(o)),e.estado&&r.set("estado",e.estado),e.proyecto&&r.set("project",e.proyecto),`/proposals?${r}`}function ag(){let[e,o]=To("propuestas",{filters:{estado:"pendiente",proyecto:""},offset:0}),{filters:r}=e,t=B("/projects"),n=B(py(r,e.offset));Po(n.data?.total,e.offset,fn,s=>o({filters:r,offset:s}));let i=s=>o({filters:s,offset:0});return a`<${X}
    help=${Fe("/propuestas")} title="Propuestas">
    <div class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="group" aria-label="Filtrar las propuestas">
      <${E} id="propuestas-estado" label="Estado">
        <${V} id="propuestas-estado" value=${r.estado} onChange=${s=>i({...r,estado:s})} options=${dy} />
      <//>
      <${E} id="propuestas-proyecto" label="Proyecto">
        <${V}
          id="propuestas-proyecto"
          value=${r.proyecto}
          onChange=${s=>i({...r,proyecto:s})}
          options=${$o(t.data,"Todos")}
        />
      <//>
    </div>
    ${t.error?a`<${P} ...${t.error} onRetry=${t.reload} />`:null}
    ${n.error?a`<${P} ...${n.error} onRetry=${n.reload} />`:null}
    ${n.data?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${Q(n.data.total,"propuesta","propuestas")}</p>
            <${tg} proposals=${n.data.propuestas} />
            ${n.data.total>fn?a`<${po}
                    offset=${e.offset}
                    limit=${fn}
                    total=${n.data.total}
                    busy=${n.loading}
                    onChange=${s=>o({filters:r,offset:s})}
                  />`:null}`:n.loading?a`<${G} label="Cargando las propuestas" />`:null}
  <//>`}var sg=[{applies:"caliente",title:"Se aplican al guardar",detail:"El servidor las usa apenas se guardan, sin reiniciar."},{applies:"reinicio",title:"Se aplican al reiniciar",detail:"Quedan pendientes hasta «Reiniciar». Si el servidor no arranca con ellas, su supervisor vuelve a la configuración anterior y lo arranca con esa."},{applies:"instalacion",title:"Solo en la instalación",detail:"Se muestran y no se cambian desde el panel: cambiarlas equivale a tomar el servidor o a dejar a todos afuera."}],cy={archivo:"kb.config.json",omision:"Por omisión",entorno:"Variable de entorno"};function lg(e){return cy[e]??e}function ss(e){return e==null?"—":Array.isArray(e)?e.length?e.join(", "):"—":typeof e=="boolean"?e?"Sí":"No":String(e)}function dg(e){return e.aplica!=="instalacion"&&e.origen!=="entorno"}function pg(e){return e.valor===null||e.valor===void 0?"":Array.isArray(e.valor)?e.valor.join(`
`):String(e.valor)}function cg(e,o){let r=o.trim();if(!r)return{error:"Escriba un valor, o use «Volver al valor por omisión»."};switch(e){case"numero":return/^\d+$/.test(r)?{value:Number(r)}:{error:"Debe ser un número entero, sin puntos ni espacios."};case"decimal":{let t=Number(r.replace(",","."));return Number.isFinite(t)?{value:t}:{error:"Debe ser un número, como 0.2."}}case"lista":return{value:r.split(/[\n,]+/).map(t=>t.trim()).filter(Boolean)};case"booleano":return/^(si|sí|true)$/i.test(r)?{value:!0}:/^(no|false)$/i.test(r)?{value:!1}:{error:"Escriba sí o no."};case"fecha":return/^\d{4}-\d{2}-\d{2}$/.test(r)?{value:r}:{error:"Una fecha AAAA-MM-DD."};default:return{value:r}}}function ug(e,o=Date.now()){return Math.floor((Date.parse(e)-o)/864e5)}var ng=64*1024;function mg(e){if(/PRIVATE KEY-----/.test(e))return"El archivo trae una clave privada: elija solo el certificado.";if(!e.includes("-----BEGIN CERTIFICATE-----"))return"No es un certificado en PEM: debe empezar con -----BEGIN CERTIFICATE-----.";if(e.length>ng)return`Supera ${ng/1024} KB: elija solo el certificado con su cadena.`}var uy={pedido:"Pedido",caida:"Caída",configuracion_revertida:"Configuración revertida"};function fg(e){return uy[e]??e}var ls=[{name:"db",label:"Contraseña de la base de cuentas",hint:"La del usuario de MySQL de las cuentas (la que hoy va en KB_DB_PASSWORD). El servidor se reinicia con ella."},{name:"respaldo",label:"Clave del respaldo",hint:"De 20 caracteres o más, con la que se cifra cada respaldo (KB_RESPALDO_CLAVE). Guárdela también fuera del servidor, y la anterior mientras haya respaldos hechos con ella: sin su clave, un respaldo no se abre."}],gn=500,ig=20;function gg(e,o){if(!e.trim())return"Escriba el valor nuevo.";if(e.length>gn)return`Supera ${gn} caracteres.`;if(o==="respaldo"&&[...e.normalize("NFC")].length<ig)return`La clave del respaldo lleva ${ig} caracteres o más.`}async function bg(e,o={}){let r=o.intervalMs??2e3,t=o.timeoutMs??18e4,n=o.settleMs??5e3,i=o.sleep??(d=>new Promise(c=>setTimeout(c,d))),s=o.now??(()=>Date.now()),l=s(),p=!1;for(;s()-l<t;){await i(r);try{if(await e(),p||s()-l>=n)return!0}catch{p=!0}}return!1}function my(e,o){let r=ug(e.vence,o),t=Oe(e.vence);return r<0?`Venció el ${t}`:`${t} (${r===0?"hoy":`en ${r} día(s)`})`}function $g({current:e,next:o,file:r,error:t,busy:n,now:i,onFile:s,onSubmit:l}){let p=c=>{c.preventDefault(),!n&&r&&l()};if(!e)return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="config-certificado">
      <${D} level=${2} id="config-certificado">Certificado TLS<//>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">El servidor no usa TLS: el certificado se configura al instalarlo (guía 1).</p>
    </section>`;let d=[{label:"Vence",value:my(e,i)},{label:"Emitido para",value:e.sujeto},...o?[{label:"Al reiniciar",value:`Toma el certificado nuevo, que vence el ${Oe(o.vence)}`}]:[]];return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="config-certificado">
    <${D} level=${2} id="config-certificado">Certificado TLS<//>
    <${fe} items=${d} />
    <form class="group/stack grid gap-4 max-w-3xl @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${p} noValidate>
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
        <${y} type="submit" variant="secondary" busy=${n} disabled=${!r}>Cambiar el certificado<//>
      </div>
    </form>
  </section>`}function fy({item:e,draft:o,error:r,busy:t,withoutPassword:n,onDraft:i,onSave:s,onDefault:l,onCancel:p}){let d=`config-${e.clave.replaceAll(".","-")}`,c=g=>{g.preventDefault(),t||s()},m=[`${d}-hint`,r?`${d}-error`:""].filter(Boolean).join(" "),f=e.tipo==="lista"?`${e.ayuda} Una por línea.`:e.ayuda,u=e.tipo==="numero"?"number":e.tipo==="fecha"?"date":"text",$=e.clave==="auth.personalTokensUntil"&&n!==void 0?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
          ${n===0?"Todas las personas activas tienen contraseña: desde esa fecha entran con OAuth.":`${n} persona(s) activa(s) no tienen contraseña: desde esa fecha no entran hasta tenerla (el administrador les da una temporal o un enlace).`}
        </p>`:null;return a`<form class="group/stack grid gap-4 max-w-3xl @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${c} noValidate aria-label=${`Cambiar ${e.clave}`}>
    ${$}
    <${E} id=${d} label=${`Valor nuevo de ${e.clave}`} hint=${f} error=${r}>
      ${e.tipo==="lista"?a`<${se} id=${d} value=${o} onInput=${i} rows=${4} code invalid=${!!r} describedBy=${m} autofocus />`:a`<${q} id=${d} type=${u} value=${o} onInput=${i} invalid=${!!r} describedBy=${m} autofocus />`}
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${y} type="submit" busy=${t}>Guardar<//>
      ${e.origen==="archivo"?a`<${y} variant="secondary" disabled=${t} onClick=${l}>Volver al valor por omisión<//>`:null}
      <${y} variant="ghost" disabled=${t} onClick=${p}>Cancelar<//>
    </div>
  </form>`}function vg({view:e,editing:o,draft:r,error:t,busy:n,onEdit:i,onDraft:s,onSave:l,onDefault:p,onCancel:d}){return a`${e.problema?a`<div class="group/banner-error px-3.5 py-2.5 rounded-lg bg-error-tenue" role="alert">
          <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">kb.config.json no pasa sus propias reglas</p>
          <p class="mt-0.5 text-nota">${e.problema}. Se muestran los valores con que corre el servidor; corrija el archivo en su máquina.</p>
        </div>`:null}
  ${sg.map(c=>{let m=e.claves.filter(u=>u.aplica===c.applies),f=`config-grupo-${c.applies}`;return a`<section key=${c.applies} class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby=${f}>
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
                    ${ss(u.valor)}
                    ${u.en_uso!==void 0?a`<p><${J} tone="warn" dot>Pendiente de reinicio<//> <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">en uso: ${ss(u.en_uso)}</span></p>`:null}
                  </td>
                  <td class="whitespace-nowrap">${lg(u.origen)}</td>
                  <td class="whitespace-nowrap">
                    ${dg(u)&&o!==u.clave?a`<${y} variant="secondary" size="sm" disabled=${n} onClick=${()=>i(u.clave)}>Cambiar<//>`:null}
                  </td>
                </tr>
                ${o===u.clave?a`<tr key=${`${u.clave}-form`}>
                        <td colspan="4">
                          <${fy}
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
    </section>`})}`}function hg({field:e,value:o,error:r,busy:t,disabled:n,onInput:i,onSubmit:s}){let l=`secreto-${e.name}`;return a`<form class="grid gap-4 max-w-3xl pt-4 border-t border-linea @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${d=>{d.preventDefault(),!t&&!n&&s()}} noValidate>
    <${E} id=${l} label=${e.label} hint=${e.hint} error=${r}>
      <${q}
        id=${l}
        type="password"
        value=${o}
        onInput=${i}
        maxLength=${gn}
        autocomplete="new-password"
        invalid=${!!r}
        describedBy=${[`${l}-hint`,r?`${l}-error`:""].filter(Boolean).join(" ")}
        disabled=${n}
      />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${y} type="submit" variant="secondary" busy=${t} disabled=${n}>Reemplazar y reiniciar<//>
    </div>
  </form>`}function gy(e){if(!e)return"—";if(e.problema!==void 0)return`kb-mcp ${e.kb_mcp}, sin commit que mostrar (${e.problema})`;let o=e.rama?`rama ${e.rama}`:"sin rama",r=e.sin_confirmar?`; ${e.sin_confirmar} archivo(s) sin confirmar en su carpeta`:"";return`kb-mcp ${e.kb_mcp}, commit ${de(e.commit??"")} (${o})${r}`}function _g({view:e}){let o=[{label:"En marcha desde",value:e.desde?Y(e.desde):"—"},{label:"Código",value:gy(e.codigo)},{label:"Proceso",value:String(e.pid)},{label:"Memoria",value:`${e.memoria_mb} MB`},{label:"Supervisor",value:e.supervisado?`Sí${e.supervisor_desde?`, desde ${Y(e.supervisor_desde)}`:""}: si el servidor se cae, lo vuelve a arrancar`:"No: este servidor se lanzó a mano"}];return a`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none"><${fe} items=${o} /></div>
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
                      <td class="whitespace-nowrap">${fg(r.causa)}</td>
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
    </section>`}function yg({report:e,syncing:o,reloading:r,onSync:t,onReload:n,disabled:i=!1}){return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="servidor-vault">
    <${D} level=${2} id="servidor-vault">Vault<//>
    <${fe}
      items=${[{label:"Carpeta del vault",value:a`<code class="wrap-anywhere">${e.vault_dir}</code>`},{label:"Commit servido",value:a`<code class="wrap-anywhere">${e.served_commit}</code>`},...e.codigo?[{label:"Carpeta del código",value:a`<code class="wrap-anywhere">${e.codigo.carpeta}</code>`}]:[],{label:"Última revisión de ediciones",value:Y(e.ultima_sincronizacion)}]}
    />
    <div class="grid items-center gap-x-3 gap-y-2 text-nota [grid-template-columns:max-content_minmax(0,_1fr)]">
      <${y} variant="secondary" busy=${o} disabled=${i||r} onClick=${t}>Sincronizar<//>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Confirma ya las ediciones hechas en el servidor (Obsidian), sin esperar el período de calma.</p>
      <${y} variant="secondary" busy=${r} disabled=${i||o} onClick=${n}>Recargar<//>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Vuelve a leer todos los archivos del vault, como al reiniciar el servidor.</p>
    </div>
  </section>`}var xg=5e3;function wg(e){let o=`conserva los ${e.conservar} más nuevos`;return e.hora?`Todos los días a las ${e.hora}; ${o}`:`Sin programar: el servidor no respalda solo (${o})`}function kg(e,o){let r={};e.trim()&&!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(e.trim())&&(r.hora="Una hora HH:MM, como 13:00.");let t=Number(o);return(!/^\d+$/.test(o.trim())||t<1||t>365)&&(r.conservar="Un número de 1 a 365."),r}function Eg(e,o){return{hora:e.trim()||null,conservar:Number(o)}}function ds(e){return e.resultado==="fallo"?`Falló: ${e.motivo??"sin motivo"}`:e.avisos?.length?`Correcto, con avisos: ${e.avisos.join("; ")}`:"Correcto"}function Sg(e){if(!e)return"Sin probar";if(e.resultado==="fallo")return`Falló el ${Y(e.en)}: ${e.problemas.join("; ")}`;let o=e.hallazgos?.length?`; el vault trae ${e.hallazgos.join(", ")} (como en Salud)`:"",r=e.avisos?.length?`; ${e.avisos.join("; ")}`:"";return`Correcta el ${Y(e.en)}: ${e.notas??0} notas, ${e.commits??0} commits${o}${r}`}function Cg(e){return e.clave_cargada&&!e.clave_corta&&!e.en_curso}function Tg(e){return e.clave_cargada?e.clave_corta?"La clave es demasiado corta: no se respalda":"Siempre, con la clave del respaldo":"Falta la clave: no se respalda"}function Rg(e){return e.tamano===void 0?"—":lo(e.tamano)}function Ag(e,o){return o.resultado==="ok"&&e.clave_cargada&&!e.en_curso}function Lg({view:e,hour:o,kept:r,errors:t,busy:n,onHour:i,onKept:s,onSchedule:l,onStart:p,onTest:d}){let c=e.respaldos[0],m=e.en_curso,f=b=>{b.preventDefault(),n.schedule||l()},u=[{label:"Último respaldo",value:c?`${Y(c.en)}: ${ds(c)}`:"Ninguno todavía"},{label:"Programación",value:wg(e.programacion)},{label:"Carpeta",value:e.destino},{label:"Cifrado",value:Tg(e)},{label:"Huella de descifrar.mjs (sha256)",value:a`<code class="wrap-anywhere">${e.descifrador_sha256}</code>`}],$="respaldo-hora",g="respaldo-conservar";return a`${e.clave_cargada?null:a`<div class="group/banner-error px-3.5 py-2.5 rounded-lg bg-error-tenue" role="alert">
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
        <${y} busy=${n.start||m?.tipo==="respaldo"} disabled=${!Cg(e)} onClick=${p}>Respaldar ahora<//>
      </div>
    </div>
    <section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="respaldo-programacion">
      <${D} level=${2} id="respaldo-programacion">Programación<//>
      <form class="grid gap-4 max-w-3xl @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${f} noValidate>
        <${E} id=${$} label="Hora del respaldo diario" hint="La del servidor. Vacía, el servidor no respalda solo." error=${t.hora}>
          <${q}
            id=${$}
            type="time"
            value=${o}
            onInput=${i}
            invalid=${!!t.hora}
            describedBy=${[`${$}-hint`,t.hora?`${$}-error`:""].filter(Boolean).join(" ")}
          />
        <//>
        <${E} id=${g} label="Respaldos a conservar" hint="De 1 a 365; los más viejos se borran." error=${t.conservar}>
          <${q}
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
        <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${y} type="submit" variant="secondary" busy=${n.schedule}>Programar<//></div>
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
                  ${e.respaldos.map(b=>a`<tr key=${b.id}>
                      <td class="whitespace-nowrap">${Y(b.en)}<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${b.origen==="programado"?"Programado":`Pedido por ${b.por}`}</p></td>
                      <td>
                        <${J} tone=${b.resultado==="ok"?"ok":"danger"} dot>${b.resultado==="ok"?"Correcto":"Falló"}<//>
                        ${b.resultado==="ok"&&!b.avisos?.length?null:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${ds(b)}</p>`}
                      </td>
                      <td class="whitespace-nowrap">${Rg(b)}</td>
                      <td class="whitespace-nowrap">${b.duracion_s} s</td>
                      <td>${Sg(b.prueba)}</td>
                      <td class="whitespace-nowrap">
                        ${b.resultado==="ok"?a`<${y}
                                variant="secondary"
                                size="sm"
                                busy=${m?.tipo==="prueba"&&m.id===b.id}
                                disabled=${!Ag(e,b)||n.test}
                                onClick=${()=>d(b.id)}
                                >Probar la restauración<//
                              >`:null}
                      </td>
                    </tr>`)}
                </tbody>
              </table>
            </div>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Todavía no hay respaldos hechos por el servidor.</p>`}
    </section>`}function Pg(){let e=B("/backups"),o=e.data,[r,t]=h(null),[n,i]=h(null),[s,l]=h({});tr(!!o?.en_curso,e.reload,xg);let p=r??o?.programacion.hora??"",d=n??String(o?.programacion.conservar??""),c=te(async()=>{await N.post("/backups"),H({kind:"ok",title:"Respaldo en curso",detail:"Aparece en la lista cuando termina."}),e.reload()}),m=te(async b=>{await N.post(`/backups/${encodeURIComponent(b)}/test`),H({kind:"ok",title:"Prueba de restauración en curso",detail:"El resultado aparece en la fila del respaldo."}),e.reload()}),f=ve(async()=>{await N.put("/backups/schedule",Eg(p,d)),t(null),i(null),H({kind:"ok",title:"Programación guardada",detail:"El servidor la usa desde ahora."}),e.reload()}),u=()=>{let b=kg(p,d);l(b),!b.hora&&!b.conservar&&f.submit()},$=f.failure,g={hora:s.hora??$?.fields["backup.time"],conservar:s.conservar??$?.fields["backup.keep"]??($&&!$.fields["backup.time"]?$.error.detail:void 0)};return e.error&&!o?a`<${P} ...${e.error} onRetry=${e.reload} />`:o?a`<${Lg}
    view=${o}
    hour=${p}
    kept=${d}
    errors=${g}
    busy=${{start:c.busy,schedule:f.busy,test:m.busy}}
    onHour=${b=>{t(b),l(x=>({...x,hora:void 0}))}}
    onKept=${b=>{i(b),l(x=>({...x,conservar:void 0}))}}
    onSchedule=${u}
    onStart=${()=>{c.run()}}
    onTest=${b=>{m.run(b)}}
  />`:a`<${G} label="Cargando los respaldos" />`}var by=[{key:"estado",label:"Estado"},{key:"configuracion",label:"Configuración"},{key:"respaldo",label:"Respaldo"}];function Dg(){let[e,o]=h("estado"),r=B("/server"),t=B(e==="configuracion"?"/server/config":null),n=B(e==="estado"?"/status":null),i=Da(n.reload),s=r.data,[l,p]=h(null),[d,c]=h(!1),[m,f]=h({}),[u,$]=h({}),[g,b]=h(null),[x,v]=h(""),[_,C]=h(void 0),[S,w]=h(null),[z,A]=h(void 0),F=async()=>{c(!0);let oe=await bg(()=>N.get("/me"));c(!1),H(oe?{kind:"ok",title:"El servidor volvió",detail:"Arrancó otra vez, con el constructor de grafos."}:{kind:"error",title:"El servidor no volvió en 3 minutos",detail:"Mire las últimas líneas del registro en esta página cuando responda, o servidor.log en la máquina."}),r.reload(),t.reload()},R=te(async()=>{await N.post("/server/restart"),F()}),j=te(async oe=>{await N.put(`/server/secrets/${oe}`,{valor:m[oe]??""}),f(Pe=>({...Pe,[oe]:""})),F()}),T=ve(async(oe,Pe)=>{let Xe=await N.put("/server/config",{cambios:{[oe]:Pe}});return b(null),H(Xe.aplicadas.length?{kind:"ok",title:"Configuración guardada",detail:`${oe}: el servidor ya la usa.`}:{kind:"ok",title:"Configuración guardada",detail:`${oe}: se aplica al reiniciar el servidor.`}),t.reload(),Xe}),k=ve(async oe=>{let Pe=await N.put("/server/config/certificate",{certificado:oe});return w(null),H({kind:"ok",title:"Certificado guardado",detail:`Vence el ${Oe(Pe.vence)}; el servidor lo toma al reiniciar.`}),t.reload(),Pe}),O=async()=>{let oe=l;p(null),oe==="reiniciar"?await R.run():oe&&await j.run(oe)},ee=oe=>{let Pe=gg(m[oe]??"",oe);$(Xe=>({...Xe,[oe]:Pe})),Pe||p(oe)},ae=oe=>{let Pe=t.data?.claves.find(Xe=>Xe.clave===oe);Pe&&(b(oe),v(pg(Pe)),C(void 0),T.clear())},ne=()=>{let oe=t.data?.claves.find(Xe=>Xe.clave===g);if(!oe)return;let Pe=cg(oe.tipo,x);C(Pe.error),Pe.error===void 0&&T.submit(oe.clave,Pe.value)},M=()=>{C(void 0),g&&T.submit(g,null)},Z=async()=>{if(!S)return;let oe=await S.text(),Pe=mg(oe);A(Pe),Pe||await k.submit(oe)},ce=_??(T.failure&&g?T.failure.fields[g]??T.failure.error.detail:void 0),Le=k.failure,I=z??(Le?Le.fields.certificado??Le.error.detail:void 0),L=!s?.supervisado,ke=ls.find(oe=>oe.name===l),ue=r.loading&&!s?a`<${G} label="Cargando el servidor" />`:null;s&&(ue=a`${L?a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
            <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Este servidor se lanzó a mano</p>
            <p class="mt-0.5 text-nota">
              Sin su supervisor no se reinicia ni guarda secretos desde aquí: se apaga y se lanza en la consola de la máquina. Para que arranque con la
              máquina y se reinicie desde el panel, instálelo una vez con scripts\\instalar-servidor.ps1 (guía 1).
            </p>
          </div>`:null}
      ${s.aviso?a`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">${s.aviso}</p>`:null}
      <${_g} view=${s} />
      ${n.error?a`<${P} ...${n.error} onRetry=${n.reload} />`:null}
      ${n.data?a`<${yg}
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
        ${ls.map(oe=>a`<${hg}
            key=${oe.name}
            field=${oe}
            value=${m[oe.name]??""}
            error=${u[oe.name]}
            busy=${j.busy}
            disabled=${L||d}
            onInput=${Pe=>{f(Xe=>({...Xe,[oe.name]:Pe})),$(Xe=>({...Xe,[oe.name]:void 0}))}}
            onSubmit=${()=>ee(oe.name)}
          />`)}
      </section>`);let ie=t.data,Qe=ie?.pendiente_de_reinicio??[],uo=t.loading&&!ie?a`<${G} label="Cargando la configuración" />`:null;ie&&(uo=a`${Qe.length?a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status">
            <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">${Qe.length===1?"Un cambio espera un reinicio":`${Qe.length} cambios esperan un reinicio`}</p>
            <p class="mt-0.5 text-nota">
              ${Qe.join(", ")}. «Reiniciar» los aplica; si el servidor no arranca con ellos, su supervisor vuelve a la configuración anterior.
            </p>
          </div>`:null}
      <${$g}
        current=${ie.certificado}
        next=${ie.certificado_nuevo}
        file=${S}
        error=${I}
        busy=${k.busy}
        now=${Date.now()}
        onFile=${oe=>{w(oe),A(void 0),k.clear()}}
        onSubmit=${()=>{Z()}}
      />
      <${vg}
        view=${ie}
        editing=${g}
        draft=${x}
        error=${ce}
        busy=${T.busy}
        onEdit=${ae}
        onDraft=${oe=>{v(oe),C(void 0)}}
        onSave=${ne}
        onDefault=${M}
        onCancel=${()=>b(null)}
      />`);let Do=a`<${y} variant="secondary" busy=${R.busy} disabled=${L||d} onClick=${()=>p("reiniciar")}>Reiniciar<//>
    <${y}
      variant="secondary"
      disabled=${d}
      onClick=${()=>{r.reload(),t.reload(),n.reload()}}
      >Actualizar<//
    >`,me=e==="estado"?r.error:e==="configuracion"?t.error:null;return a`<${X}
    help=${Fe("/servidor")}
    title="Servidor"
    description="Cómo corre el servidor, sus reinicios, los secretos con que arranca, su configuración y su respaldo. Su supervisor lo arranca con la máquina y lo vuelve a arrancar si se cae."
    actions=${s?Do:null}
  >
    ${d?a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status"><p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">El servidor está reiniciando</p><p class="mt-0.5 text-nota">La página vuelve sola cuando responda.</p></div>`:null}
    ${me&&!d?a`<${P} ...${me} onRetry=${e==="estado"?r.reload:t.reload} />`:null}
    <${vo} id="servidor" label="Partes del servidor" tabs=${by} current=${e} onChange=${o}>
      ${e==="estado"?ue:e==="configuracion"?uo:a`<${Pg} />`}
    <//>
    <${Ce}
      id="servidor-confirmar"
      open=${l!==null}
      title=${l==="reiniciar"?"¿Reiniciar el servidor?":`¿Reemplazar «${ke?.label??""}»?`}
      description=${l==="reiniciar"?"El servidor se detiene en orden (termina la escritura en curso) y arranca otra vez, con el constructor de grafos y la configuración guardada. Durante ese minuto nadie entra.":"El supervisor guarda el valor nuevo y reinicia el servidor con él. Si es la contraseña de la base y está mal, el servidor no podrá abrir las cuentas."}
      confirmLabel=${l==="reiniciar"?"Reiniciar":"Reemplazar y reiniciar"}
      tone="danger"
      busy=${R.busy||j.busy}
      onConfirm=${O}
      onCancel=${()=>p(null)}
    />
  <//>`}function Ig({created:e,onDone:o}){let{usuario:r,enlace:t,vence:n,token:i}=e,s=!!(t&&i);return a`<div class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
    <${D} level=${2}>${r.service?`Token de la cuenta de servicio ${r.user}`:`Acceso de ${r.name}`}<//>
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
      <${y} onClick=${o}>Ya lo guardé<//>
    </div>
  </div>`}var Og=["telefono","cargo","area","responsable","vinculo","fin_acceso"],$y=/^[+\d][\d -]{6,19}$/;function us(e){let o=e.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase().split(/\s+/).map(r=>r.replace(/[^a-z0-9]/g,"")).filter(Boolean);return o.length<2?o[0]??"":`${o[0]?.[0]??""}${o.length>2?o.at(-2):o[1]}`}function Bg(e){return e.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase()}function qg(e,{text:o,role:r,area:t=""}){let n=Bg(o.trim());return e.filter(i=>(!r||i.role===r)&&(!t||i.datos?.area===t)&&Bg(`${i.user} ${i.name} ${i.email}`).includes(n))}var ms=/^[a-z0-9][a-z0-9._-]{0,38}[a-z0-9]$/,ps=/[\u0000-\u001f<>]/,vy=/^[^\s<>@]+@[^\s<>@]+$/,Mg=/^\d{4}-\d{2}-\d{2}$/,Ng=864e5,ar=365,hy=new Set(["servidor","administrador","desconocido","scheduler","nuevo"]),fs=["lector","contribuidor"],jg=[{value:"enlace",label:"Un enlace para elegir su contraseña (recomendado)"},{value:"enlace_y_token",label:"El enlace y además un token personal"},{value:"token",label:"Solo un token personal"}];function St(e){let o={telefono:"",cargo:"",area:"",responsable:"",vinculo:"interno",fin_acceso:"",solicitud:""};if(!e)return{usuario:"",nombre:"",email:"",rol:"",todos:!1,proyectos:[],dias:"180",vence:"",...o};let r=e.projects.includes("*"),t=e.datos??{};return{usuario:e.user,nombre:e.name,email:e.email,rol:e.role,todos:r,proyectos:r?[]:[...e.projects],dias:"180",vence:tt(e.expires),...o,...Object.fromEntries(Og.flatMap(n=>t[n]?[[n,t[n]]]:[]))}}function Fg(e){return{today:tt(e.toISOString()),latest:tt(new Date(e.getTime()+ar*Ng).toISOString())}}function gs(e){let o=Number(e);return Number.isInteger(o)&&o>=1&&o<=ar?void 0:`Indique un número entero de días, de 1 a ${ar}.`}function _y(e,{initial:o,today:r,latest:t,self:n}){if(e.vence!==o.vence){if(!Mg.test(e.vence)||Number.isNaN(Date.parse(e.vence)))return"Indique una fecha.";if(e.vence<r)return"La fecha ya pasó. Para quitarle el acceso, revoque el usuario.";if(e.vence>t)return`Elija una fecha dentro de los próximos ${ar} días.`;if(n&&e.vence<o.vence)return"No puede adelantar el vencimiento de su propio token: el panel dejaría de funcionar antes de lo previsto. Si necesita otro token, renuévelo."}}function zg(e,o){let r={};o.mode==="create"&&(ms.test(e.usuario)?hy.has(e.usuario)&&(r.usuario=`«${e.usuario}» está reservado por el sistema: elija otro usuario.`):r.usuario="Use de 2 a 40 caracteres: minúsculas, números, punto, guion o guion bajo, con una letra o un número al principio y al final.");let t=e.nombre.trim();(t.length<3||t.length>120||ps.test(t))&&(r.nombre="Escriba entre 3 y 120 caracteres, sin < ni >."),vy.test(e.email.trim())||(r.email="Escriba un correo válido, como jperez@empresa.com."),e.servicio||Object.assign(r,xy(e,o)),o.roles.includes(e.rol)?o.mode==="create"&&e.servicio&&!fs.includes(e.rol)&&(r.rol="Una cuenta de servicio llega como mucho a contribuidor: un script no revisa ni administra."):r.rol="Elija un rol.",!e.todos&&e.proyectos.length===0&&(r.proyectos="Elija al menos un proyecto o marque «Todos los proyectos».");let n=o.mode==="create"?gs(e.dias):_y(e,o);if(n)r[o.mode==="create"?"dias":"vence"]=n;else if(!r.fin_acceso&&yy(e)){let i=Math.ceil((Date.parse(`${e.fin_acceso}T23:59:59`)-Date.parse(`${o.today}T00:00:00`))/Ng);o.mode==="create"&&Number(e.dias)>i&&(r.dias=`Su acceso termina antes: ponga ${i} días o menos.`),o.mode==="edit"&&e.vence!==o.initial.vence&&e.vence>e.fin_acceso&&(r.vence=`Trabaja hasta el ${e.fin_acceso}: elija esa fecha o una anterior.`)}return r}function yy(e){return!e.servicio&&(e.vinculo??"interno")!=="interno"&&Mg.test(e.fin_acceso??"")}function xy(e,o){let r={},t=(e.telefono??"").trim();return t&&!$y.test(t)&&(r.telefono="Escriba solo números, espacios o guiones, como 099 555 0123."),ps.test(e.cargo??"")&&(r.cargo="Escriba hasta 80 caracteres, sin < ni >."),ps.test(e.solicitud??"")&&(r.solicitud="Escriba hasta 200 caracteres, sin < ni >."),(e.vinculo??"interno")!=="interno"&&(e.fin_acceso?e.fin_acceso!==o.initial.fin_acceso&&e.fin_acceso<o.today&&(r.fin_acceso="Esa fecha ya pasó."):r.fin_acceso="Indique hasta cuándo trabaja con la empresa: su acceso termina ese día."),r}function cs(e){if(e.servicio)return{};let o=(e.vinculo??"interno")==="interno";return Object.fromEntries(Og.map(r=>[r,r==="fin_acceso"&&o?"":String(e[r]??(r==="vinculo"?"interno":"")).trim()]))}function Ug(e){return e.todos?["*"]:e.proyectos}function Vg(e){return{usuario:e.usuario,nombre:e.nombre.trim(),email:e.email.trim(),rol:e.rol,proyectos:Ug(e),dias:Number(e.dias),...e.servicio?{servicio:!0}:e.entrega?{entrega:e.entrega}:{},...wy(e),...!e.servicio&&(e.solicitud??"").trim()?{solicitud:(e.solicitud??"").trim()}:{}}}function wy(e){let o=Object.entries(cs(e)).filter(([r,t])=>t&&!(r==="vinculo"&&t==="interno"));return o.length?{datos:Object.fromEntries(o)}:{}}function Hg(e,o){let r={},t=e.nombre.trim(),n=e.email.trim(),i=Ug(e);t!==o.name&&(r.nombre=t),n!==o.email&&(r.email=n),e.rol!==o.role&&(r.rol=e.rol),[...i].sort().join(",")!==[...o.projects].sort().join(",")&&(r.proyectos=i),e.vence!==tt(o.expires)&&(r.vence=Fl(e.vence));let s=cs(St(o)),l=Object.entries(cs(e)).filter(([p,d])=>d!==s[p]);return!o.service&&l.length&&(r.datos=Object.fromEntries(l)),r}function Gg({id:e,projects:o,value:r,onChange:t,invalid:n=!1,describedBy:i}){let s=new Map(o.map(p=>[p.codigo,p.titulo])),l=o.filter(p=>!r.includes(p.codigo)).map(p=>({value:p.codigo,label:`${p.codigo} · ${p.titulo}`}));return a`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <${pa}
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
  </div>`}var ky=["nombre","usuario","email","telefono","cargo","fin_acceso","rol","proyectos","entrega","dias","vence","solicitud"],Ey={lector:"Busca y lee.",contribuidor:"Además crea y completa entradas, sube documentos de sus proyectos y propone cambios.",revisor:"Además aprueba propuestas de otros y marca entradas verificadas.",admin:"Además gestiona usuarios, proyectos y este panel."},Sy=[],Cy={};function bn({mode:e,initial:o,draftKey:r,roles:t,projects:n,users:i=Sy,areas:s,expires:l,self:p=!1,accounts:d=!1,busy:c,error:m,fieldErrors:f=Cy,onSubmit:u,onCancel:$}){let[g,b]=xe(r,o),[x,v]=h({}),_=he(),C=Fg(new Date),S=l!==void 0&&Date.parse(l)<=Date.now();K(()=>{Object.keys(f).length&&v(M=>({...M,...f}))},[f]);function w(M,Z){b(Le=>({...Le,[M]:Z}));let ce=M==="todos"?"proyectos":M;v(Le=>Le[ce]?{...Le,[ce]:void 0}:Le)}function z(M){b(Z=>({...Z,servicio:M,dias:M?"":Z.dias||"180"})),v(Z=>({...Z,rol:void 0,dias:void 0}))}let A=M=>{if(M.preventDefault(),c)return;let Z=zg(g,{mode:e,roles:t,initial:o,self:p,...C});v(Z);let ce=ky.find(Le=>Z[Le]);ce?_(`user-${ce}`):u(g)},F=(M,Z=!1)=>[Z?`user-${M}-hint`:"",x[M]?`user-${M}-error`:""].filter(Boolean).join(" ")||void 0,R=M=>({id:`user-${M}`,value:String(g[M]??""),invalid:!!x[M],autocomplete:"off"}),j=e==="create"&&!!g.servicio,T=j?t.filter(M=>fs.includes(M)):t,k=M=>{let Z=e==="create"&&!j&&(g.usuario===""||g.usuario===us(g.nombre));w("nombre",M),Z&&w("usuario",us(M))},O=M=>{let Z=i.find(Le=>Le.user===M);if(!Z)return;let ce=Z.projects.includes("*");b(Le=>({...Le,rol:Z.role,todos:ce,proyectos:ce?[]:[...Z.projects]})),v(Le=>({...Le,rol:void 0,proyectos:void 0}))},ee=S?`El token venció el ${Y(l)}. Para devolverle el acceso, renuévelo: se emite un token nuevo.`:`Ahora vence el ${Y(l)}. Si cambia la fecha, deja de funcionar al terminar ese día.`,ae=a`<${E}
    id="user-usuario"
    label="Usuario"
    hint=${j?"Un nombre que diga qué script es, como ci-indexador. No se puede cambiar después.":"Se propone desde el nombre; ajústelo a su usuario de red. No se puede cambiar después."}
    error=${x.usuario}
  >
    <${q} ...${R("usuario")} onInput=${M=>w("usuario",M.trim().toLowerCase())} maxLength=${40} describedBy=${F("usuario",!0)} required />
  <//>`,ne=a`<${E} id="user-telefono" label="Teléfono (opcional)" hint="Para entregarle su acceso por un canal privado." error=${x.telefono}>
      <${q} ...${R("telefono")} onInput=${M=>w("telefono",M)} placeholder="099 555 0123" maxLength=${20} describedBy=${F("telefono",!0)} />
    <//>
    <${E} id="user-cargo" label="Cargo (opcional)" error=${x.cargo}>
      <${q} ...${R("cargo")} onInput=${M=>w("cargo",M)} maxLength=${80} describedBy=${F("cargo")} />
    <//>
    <${E} id="user-area" label="Área">
      <${V} id="user-area" value=${g.area} onChange=${M=>w("area",M)} options=${Xo(s,g.area)} />
    <//>
    <${E} id="user-responsable" label="Responde por su acceso" hint="Quien confirma cada cierto tiempo que todavía lo necesita.">
      <${V}
        id="user-responsable"
        value=${g.responsable}
        onChange=${M=>w("responsable",M)}
        options=${fr(i.filter(M=>M.user!==g.usuario),"Nadie todavía")}
        describedBy="user-responsable-hint"
      />
    <//>
    <${E} id="user-vinculo" label="Vínculo">
      <${V} id="user-vinculo" value=${g.vinculo} onChange=${M=>w("vinculo",M)} options=${Ia} />
    <//>
    ${g.vinculo!=="interno"?a`<${E} id="user-fin_acceso" label="Trabaja hasta" hint="Ese día su acceso termina, aunque el token dure más." error=${x.fin_acceso}>
            <${q}
              ...${R("fin_acceso")}
              type="date"
              min=${e==="create"?C.today:void 0}
              onInput=${M=>w("fin_acceso",M)}
              describedBy=${F("fin_acceso",!0)}
              required
            />
          <//>`:null}`;return a`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${A} noValidate>
    ${m?a`<${P} ...${m} />`:null}
    <section class="group/form-parte grid gap-3.5 pt-4 border-t border-linea first-of-type:pt-0 first-of-type:border-0" aria-labelledby="user-parte-persona">
      <${D} level=${2} id="user-parte-persona">${j?"La cuenta":"La persona"}<//>
      ${e==="create"&&d?a`<${Me} id="user-servicio" checked=${j} onChange=${z} label="Es una cuenta de servicio: la usa un script o la integración continua, no una persona" />`:null}
      <div class="grid gap-4 @min-[34rem]:grid-cols-2">
        <${E} id="user-nombre" label="Nombre" error=${x.nombre}>
          <${q} ...${R("nombre")} onInput=${k} maxLength=${120} describedBy=${F("nombre")} required autofocus=${e==="create"} />
        <//>
        ${e==="create"?ae:null}
        <${E} id="user-email" label="Correo" error=${x.email}>
          <${q} ...${R("email")} type="email" onInput=${M=>w("email",M)} maxLength=${200} describedBy=${F("email")} required />
        <//>
        ${j?null:ne}
      </div>
    </section>
    <section class="group/form-parte grid gap-3.5 pt-4 border-t border-linea first-of-type:pt-0 first-of-type:border-0" aria-labelledby="user-parte-acceso">
      <div class="group/actions flex flex-wrap items-center gap-2 justify-between group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${D} level=${2} id="user-parte-acceso">Qué puede hacer<//>
        ${e==="create"&&!j&&i.length?a`<div class="grid content-start gap-1 min-w-0">
                <label class="sr-only" for="user-copiar">Copiar el acceso de otra persona</label>
                <${V} id="user-copiar" value="" onChange=${O} options=${fr(i,"Copiar el acceso de…")} />
              </div>`:null}
      </div>
      <fieldset class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0">
        <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">Rol</legend>
        <div class="grid gap-2 @min-[34rem]:grid-cols-2">
          ${T.map((M,Z)=>a`<label key=${M} class="grid content-start gap-x-2.5 p-3 border rounded-lg border-linea transition-colors cursor-pointer [grid-template-columns:auto_1fr] [&_input]:w-3.5 [&_input]:h-3.5 [&_input]:mt-0.5 has-[*:checked]:border-accion has-[*:focus-visible]:outline-2 has-[*:focus-visible]:outline-accion hover:bg-hundido has-[*:checked]:bg-accion-tenue [&_small]:text-nota [&_small]:text-suave has-[*:disabled]:cursor-not-allowed has-[*:disabled]:opacity-60 [&_input]:accent-accion [&_small]:[grid-column-start:2]">
              <input
                type="radio"
                name="user-rol"
                id=${Z?`user-rol-${M}`:"user-rol"}
                checked=${g.rol===M}
                disabled=${p}
                onChange=${()=>w("rol",M)}
                aria-describedby=${x.rol?"user-rol-error":void 0}
              />
              <span>${bo(M)}</span>
              <small>${Ey[M]??""}</small>
            </label>`)}
        </div>
        ${p?a`<p class="wrap-anywhere text-nota text-tenue">No puede quitarse a sí mismo el rol de administrador.</p>`:null}
        ${x.rol?a`<p id="user-rol-error" class="text-nota font-medium text-error animate-cae">${x.rol}</p>`:null}
      </fieldset>
      <fieldset class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0">
        <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">Proyectos</legend>
        <${Me}
          id="user-proyectos"
          checked=${g.todos}
          onChange=${M=>w("todos",M)}
          label="Todos los proyectos, también los que se creen después"
          describedBy=${F("proyectos")}
        />
        ${g.todos?null:n.length?a`<${Gg}
                  id="user-proyectos-lista"
                  projects=${n}
                  value=${g.proyectos}
                  onChange=${M=>w("proyectos",M)}
                  invalid=${!!x.proyectos}
                  describedBy=${F("proyectos")}
                />`:a`<p class="wrap-anywhere text-nota text-tenue">No hay proyectos registrados en el vault.</p>`}
        ${x.proyectos?a`<p id="user-proyectos-error" class="text-nota font-medium text-error animate-cae">${x.proyectos}</p>`:null}
      </fieldset>
    </section>
    <section class="group/form-parte grid gap-3.5 pt-4 border-t border-linea first-of-type:pt-0 first-of-type:border-0" aria-labelledby="user-parte-entrada">
      <${D} level=${2} id="user-parte-entrada">${e==="create"?"Cómo entra y hasta cuándo":"Hasta cuándo"}<//>
      <div class="grid gap-4 @min-[34rem]:grid-cols-2">
        ${e==="create"&&d&&!j?a`<${E}
                id="user-entrega"
                label="Cómo entra"
                hint="Con el enlace elige su contraseña (sirve una vez, por 24 horas); el token personal es para un Claude Code que no entra con su usuario y contraseña."
                error=${x.entrega}
              >
                <${V}
                  id="user-entrega"
                  value=${g.entrega??"enlace"}
                  onChange=${M=>w("entrega",M)}
                  options=${jg}
                  invalid=${!!x.entrega}
                  describedBy=${F("entrega",!0)}
                />
              <//>`:null}
        ${e==="create"?a`<${E}
                id="user-dias"
                label="Días de vigencia del token"
                hint=${j?"Elíjalos a mano: un token de un script que no vence es un riesgo.":"El token vence esa cantidad de días después de hoy."}
                error=${x.dias}
              >
                <${q} ...${R("dias")} type="number" onInput=${M=>w("dias",M)} min="1" max=${String(ar)} describedBy=${F("dias",!0)} required />
              <//>`:a`<${E} id="user-vence" label="El token vence" hint=${ee} error=${x.vence}>
                <${q}
                  ...${R("vence")}
                  type="date"
                  onInput=${M=>w("vence",M)}
                  min=${C.today}
                  max=${C.latest}
                  describedBy=${F("vence",!0)}
                  disabled=${S}
                  required
                />
              <//>`}
        ${j||e!=="create"?null:a`<${E} id="user-solicitud" label="Solicitud o motivo (opcional)" hint="Queda para siempre en el registro de auditoría del alta: no escriba datos personales." error=${x.solicitud}>
                <${q} ...${R("solicitud")} onInput=${M=>w("solicitud",M)} placeholder="SOL-1042" maxLength=${200} describedBy=${F("solicitud",!0)} />
              <//>`}
      </div>
    </section>
    <div class="group/actions sticky bottom-0 flex flex-wrap items-center gap-2 -mx-4 -mb-4 px-4 py-3 border-t [border-bottom-right-radius:var(--radius-xl)] [border-bottom-left-radius:var(--radius-xl)] border-linea bg-superficie group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${y} type="submit" busy=${c}>${e==="create"?"Crear usuario":"Guardar cambios"}<//>
      <${y} variant="secondary" disabled=${c} onClick=${$}>Cancelar<//>
    </div>
  </form>`}function $n(e=!0,{people:o=!1}={}){let r=B(e?"/config":null),t=B(e?"/projects":null),n=B(e&&o?"/users":null);return{roles:r.data?.roles,areas:r.data?.areas,projects:t.data,users:n.data,error:r.error??t.error,retry:()=>{r.reload(),t.reload()}}}var Ty="Lo que se entrega al usuario nuevo se muestra una sola vez: si sale ahora, se pierde y hay que emitirlo de nuevo. ¿Salir de todos modos?";function Ry(e,o){return e instanceof le&&e.code==="NO_PUBLIC_URL"?{...o,error:{...o.error,title:"Falta la dirección del servidor para el enlace"},fields:{entrega:"No se creó el usuario. Fije la dirección en Sistema → Servidor, o elija «Solo un token personal»."}}:e instanceof le&&e.code==="POSSIBLE_DUPLICATE"?{...o,error:{...o.error,title:"El usuario ya existe"},fields:{usuario:"Ya hay un usuario activo con ese nombre: ábralo desde Usuarios para editarlo o renovar su token."}}:o}function Kg(){let e=$n(!0,{people:!0}),o=Eo(Te()),[r,t]=h(null),n=ve(async l=>{t(await N.post("/users",Vg(l)))},Ry),i=oo(n.busy||r!==null,Ty);if(r)return a`<${X} title="Usuario creado">
      <${Ig} created=${r} onDone=${()=>{i(),De(`/usuarios/${r.usuario.user}`)}} />
    <//>`;let s=a`<${G} label="Preparando el formulario" />`;return e.roles&&e.projects?s=a`<${bn}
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
    />`:e.error&&(s=a`<${P} ...${e.error} onRetry=${e.retry} />`),a`<${X} title="Nuevo usuario">${s}<//>`}var Ay={ninguno:"Sin segundo factor.",pendiente:"Segundo factor sin confirmar: todavía no cuenta.",activo:"Segundo factor activo."},Ly={ninguna:"Sin contraseña: no entra hasta recibir una temporal o un enlace para elegirla.",temporal:"Temporal: la cambia la próxima vez que entre.",propia:"Propia."};function Qg({status:e,self:o=!1,busy:r=!1,onTemporary:t,onReset:n,onUnlock:i,onRemoveFactor:s}){let l=e.bloqueo;return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="cuenta-titulo">
    <${D} level=${2} id="cuenta-titulo">Contraseña del panel<//>
    <p>${Ly[e.contrasena]}</p>
    <p>${Ay[e.segundo_factor]}${e.segundo_factor==="activo"?` ${Xt(e.codigos_respaldo??0)}.`:""}${e.segundo_factor!=="activo"&&e.segundo_factor_obligatorio?" Su rol lo exige: lo configura al entrar.":""}</p>
    ${e.fallos?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${Q(e.fallos,"intento fallido","intentos fallidos")} desde el último ingreso.</p>`:null}
    ${l?a`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status">
            <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Cuenta bloqueada desde ${l.direccion} por intentos fallidos</p>
            <p class="mt-0.5 text-nota">
              ${l.hasta?`Desde esa dirección puede volver a intentar a partir de ${Y(l.hasta)}.`:"Desde esa dirección, solo un administrador puede desbloquearla."}
              Desde otra entra igual.
            </p>
          </div>`:null}
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${y} variant="secondary" busy=${r} onClick=${n}>Enlace para elegir contraseña<//>
      <${y} variant="secondary" busy=${r} onClick=${t}>Dar contraseña temporal<//>
      ${l?a`<${y} variant="secondary" busy=${r} onClick=${i}>Desbloquear<//>`:null}
      ${e.segundo_factor==="ninguno"?null:o?a`<${W} to="/cuenta">Su segundo factor, en Mi cuenta<//>`:a`<${y} variant="danger" busy=${r} onClick=${s}>Quitar segundo factor<//>`}
    </div>
  </section>`}function Wg({user:e,password:o,self:r=!1,onDone:t}){return a`<div class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
    <${D} level=${2}>${r?"Su contraseña temporal":`Contraseña temporal de ${e.name}`}<//>
    <div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="alert">
      <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Esta contraseña se muestra una sola vez</p>
      <p class="mt-0.5 text-nota">
        ${r?"Su sesión se cerró: ingrese de nuevo con esta contraseña y elija una propia.":`Entréguela a ${e.name} por un canal privado. La cambia la primera vez que entre al panel; sus sesiones abiertas ya se cerraron.`}
      </p>
    </div>
    <${ao} id="contrasena-emitida" label=${r?"Su contraseña temporal":`Contraseña temporal de ${e.user}`} value=${o} autofocus />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${y} onClick=${t}>Ya la guardé<//>
    </div>
  </div>`}function Yg({reset:e,name:o,onDone:r}){let t=e.reinicia_segundo_factor?". También le quita el segundo factor: si su rol lo exige, configura uno nuevo al entrar":"",n=`Entrégueselo a ${o} por un canal privado, después de confirmar que es quien lo pide. Sirve una vez, hasta el ${Y(e.vence)}; con él elige su contraseña y sus sesiones abiertas se cierran${t}.`;return a`<div class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
    <${D} level=${2}>Enlace para ${o}<//>
    <div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="alert">
      <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Este enlace se muestra una sola vez</p>
      <p class="mt-0.5 text-nota">${n}</p>
    </div>
    <${ao} id="enlace-restablecer" label=${`Enlace de ${e.usuario}`} value=${e.enlace} autofocus />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${y} onClick=${r}>Ya lo guardé<//>
    </div>
  </div>`}function Xg({user:e,token:o,self:r=!1,sessionFollows:t=!0,onDone:n}){let i=`${r?"Su token":`Token de ${e.user}`} (vence el ${Oe(e.expires)})`;return a`<div class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
    <${D} level=${2}>${r?"Su token nuevo":`Token de ${e.name}`}<//>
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
      <${y} onClick=${n}>Ya lo guardé<//>
    </div>
  </div>`}function Jg({user:e,self:o}){let r=null;e.active?e.service?r=a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Es una cuenta de servicio: la usa un script o la integración continua, entra solo con su token y no tiene contraseña ni segundo factor.</p>`:o&&(r=a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Es su propio usuario: no puede revocarlo ni quitarse el rol de administrador. Si renueva el token, el panel sigue con el nuevo.</p>`):r=a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Este usuario está revocado y su token no funciona; su ficha en el vault queda archivada y sigue como autora de lo que escribió. Para darle
      acceso otra vez, <${W} to="/usuarios/nuevo">créelo de nuevo<//> con el mismo usuario: recibe un token nuevo y la ficha vuelve a estar vigente.
    </p>`;let t=e.datos??{},n=e.service?null:a`<div class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
        <${D} level=${2}>La persona<//>
        <${fe}
          items=${[{label:"Cargo",value:t.cargo||"—"},{label:"Área",value:t.area||"—"},{label:"Teléfono",value:t.telefono||"—"},{label:"Responde por su acceso",value:t.responsable?a`<${W} to=${`/usuarios/${t.responsable}`}>${t.responsable}<//>`:"—"},{label:"Vínculo",value:gr(Ia,t.vinculo||"interno")},...t.fin_acceso?[{label:"Trabaja hasta",value:Oe(`${t.fin_acceso}T12:00:00`)}]:[]]}
        />
      </div>`;return a`<div class="group/grid grid items-start gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(19rem,_100%),_1fr))]">
      <div class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
        <${D} level=${2}>Su acceso<//>
        <${fe}
        items=${[{label:"Usuario",value:a`<code>${e.user}</code>`},{label:"Nombre",value:e.name},{label:"Correo",value:e.email},{label:"Rol",value:rt(e)},{label:"Proyectos",value:Cr(e.projects)},{label:"Creado",value:Y(e.created)},{label:"El token vence",value:a`${Y(e.expires)} <${Yo} user=${e} />`},{label:"Ficha en el vault",value:a`<${Ie} id=${`USR-${e.user}`} />`}]}
      />
      </div>
      ${n}
    </div>
    ${r}`}var Py="El token nuevo se muestra una sola vez: si sale ahora, se pierde y hay que renovarlo otra vez. ¿Salir de todos modos?",Dy="El enlace se muestra una sola vez: si sale ahora, se pierde y hay que dar otro. ¿Salir de todos modos?",Iy="La contraseña temporal se muestra una sola vez: si sale ahora, se pierde y hay que dar otra. ¿Salir de todos modos?";function Zg({params:e}){let o=e.user??"",r=ms.test(o),t=`/users/${o}`,n=Te(),i=n?.user.user===o,s=Eo(n),l=B(r?t:null),[p,d]=h("view"),[c,m]=h(null),[f,u]=h("180"),[$,g]=h(""),[b,x]=h(null),[v,_]=h(null),[C,S]=h(null),[w,z]=h(!1),A=B(r&&s?`${t}/cuenta`:null),F=$n(p==="edit",{people:!0}),R=he(),j=te(async je=>{let ho=await N.post(`${t}/renew`,{dias:je});i&&!s&&st({token:ho.token,user:ho.usuario}),x(ho)}),[T,k]=h(!1),O=te(async()=>{let je=await N.del(t);H({kind:"ok",title:`Se revocó a ${je.name}`,detail:`El token de ${je.user} ya no funciona.`}),k(!0),l.reload()}),ee=te(async()=>{_(await N.post(`${t}/contrasena`))}),ae=te(async()=>{S(await N.post(`${t}/restablecer`,{segundo_factor:w}))}),ne=te(async()=>{await N.post(`${t}/desbloquear`),H({kind:"ok",title:`Se desbloqueó a ${o}`,detail:"Puede volver a iniciar sesión."}),A.reload()}),M=te(async()=>{await N.del(`${t}/segundo-factor`),H({kind:"ok",title:`Se quitó el segundo factor de ${o}`,detail:"Sus sesiones se cerraron; si su rol lo exige, configura uno nuevo al entrar."}),A.reload()}),Z=oo(j.busy||b!==null||v!==null||C!==null,v?Iy:C?Dy:Py);K(()=>{!T||l.data?.active!==!1||(k(!1),document.getElementById(Ze)?.focus())},[T,l.data]);let ce=ve(async je=>{if(!l.data)return;let ho=Hg(je,l.data);if(Object.keys(ho).length){let Io=await N.patch(t,ho);i&&st({user:Io}),H({kind:"ok",title:"Cambios guardados",detail:`${Io.name} (${Io.user})`}),l.reload()}else H({kind:"ok",title:"No había cambios que guardar"});d("view"),R(Ze)}),Le=()=>{ce.clear(),d("edit")},I=()=>{ce.clear(),d("view"),R(Ze)},L=()=>{u("180"),g(""),m("renew")},ke=async()=>{let je=gs(f);if(je){g(je);return}await j.run(Number(f)),m(null)},ue=async()=>{await O.run(),m(null)},ie=async()=>{await M.run(),m(null)},Qe=()=>{z(!1),m("reset")},uo=async()=>{await ae.run(),m(null)},Do=async()=>{await ee.run(),m(null)};if(!r)return a`<${X} title="Usuario">
      <${Re} title="No existe ese usuario."><${W} to="/usuarios">Volver a Usuarios<//><//>
    <//>`;if(b){let je=()=>{Z(),x(null),l.reload(),R(Ze)};return a`<${X} title=${i?"Su token nuevo":"Token renovado"}>
      <${Xg} user=${b.usuario} token=${b.token} self=${i} sessionFollows=${!s} onDone=${je} />
    <//>`}if(C){let je=()=>{Z(),S(null),A.reload(),R(Ze)};return a`<${X} title="Enlace para elegir contraseña">
      <${Yg} reset=${C} name=${l.data?.name??o} onDone=${je} />
    <//>`}if(v){let je=()=>{Z(),_(null),A.reload(),R(Ze)};return a`<${X} title="Contraseña temporal">
      <${Wg} user=${v.usuario} password=${v.contrasena} self=${i} onDone=${je} />
    <//>`}let me=l.data,oe=l.loading?a`<${G} label="Cargando el usuario" />`:null;me&&p==="edit"?(oe=a`<${G} label="Preparando el formulario" />`,F.roles&&F.projects?oe=a`<${bn}
        mode="edit"
        initial=${St(me)}
        roles=${F.roles}
        projects=${F.projects}
        users=${F.users}
        areas=${F.areas}
        expires=${me.expires}
        self=${i}
        busy=${ce.busy}
        error=${ce.failure?.error??null}
        fieldErrors=${ce.failure?.fields}
        onSubmit=${ce.submit}
        onCancel=${I}
      />`:F.error&&(oe=a`<${P} ...${F.error} onRetry=${F.retry} />`)):me&&(oe=a`<${Jg} user=${me} self=${i} />
      ${A.error?a`<${P} ...${A.error} onRetry=${A.reload} />`:null}
      ${me.active&&!me.service&&A.data?a`<${Qg}
              status=${A.data}
              self=${i}
              busy=${ee.busy||ae.busy||ne.busy||M.busy}
              onTemporary=${()=>m("temporary")}
              onReset=${Qe}
              onUnlock=${()=>ne.run()}
              onRemoveFactor=${()=>m("factor")}
            />`:null}`);let Pe=a`<${W} variant="secondary" to=${ua({usuario:o})}>Ver en la auditoría<//>`,Xe=me&&p==="view"?me.active?a`<${y} variant="secondary" onClick=${Le}>Editar<//>
            <${y} variant="secondary" onClick=${L}>Renovar token<//>
            ${Pe}
            ${i?null:a`<${y} variant="danger" onClick=${()=>m("revoke")}>Revocar<//>`}`:Pe:null;return a`<${X}
    title=${me?p==="edit"?`Editar a ${me.name}`:me.name:o}
    mark=${me?a`<${Qo} name=${me.name} user=${me.user} size="lg" />`:void 0}
    actions=${Xe}
  >
    ${l.error?a`<${P} ...${l.error} onRetry=${l.reload} />`:null}
    ${oe}
    ${me?a`<${Ce}
              id="renovar"
              open=${c==="renew"}
              title=${i?"¿Renovar su token?":`¿Renovar el token de ${me.name}?`}
              description=${`Al confirmar, el token actual deja de funcionar y se emite uno nuevo, que se muestra una sola vez.${i&&!s?" El panel sigue con el nuevo.":""}`}
              confirmLabel="Renovar token"
              busy=${j.busy}
              onConfirm=${ke}
              onCancel=${()=>m(null)}
            >
              <${E} id="renovar-dias" label="Días de vigencia del token nuevo" error=${$}>
                <${q}
                  id="renovar-dias"
                  type="number"
                  value=${f}
                  onInput=${je=>{u(je),g("")}}
                  min="1"
                  max=${String(ar)}
                  invalid=${!!$}
                  describedBy=${$?"renovar-dias-error":void 0}
                  required
                />
              <//>
            <//>
            <${Ce}
              id="revocar"
              open=${c==="revoke"}
              title=${`¿Revocar a ${me.name}?`}
              description=${`El token de ${me.name} deja de funcionar al instante. La ficha USR-${me.user} queda archivada: sigue como autora de lo que escribió.`}
              confirmLabel="Revocar"
              tone="danger"
              busy=${O.busy}
              onConfirm=${ue}
              onCancel=${()=>m(null)}
            />
            <${Ce}
              id="contrasena-temporal"
              open=${c==="temporary"}
              title=${i?"¿Darse una contraseña temporal?":`¿Dar una contraseña temporal a ${me.name}?`}
              description=${`La contraseña actual deja de valer, se cierran las sesiones abiertas${i?", también esta,":""} y la cuenta se desbloquea. La temporal se muestra una sola vez y se cambia al entrar.`}
              confirmLabel="Dar contraseña temporal"
              busy=${ee.busy}
              onConfirm=${Do}
              onCancel=${()=>m(null)}
            />
            <${Ce}
              id="enlace-contrasena"
              open=${c==="reset"}
              title=${`¿Dar a ${me.name} un enlace para elegir su contraseña?`}
              description="Para quien la olvidó o todavía no tiene: el enlace sirve una vez y por 24 horas, y se muestra una sola vez. Al usarlo, su contraseña cambia y sus sesiones se cierran. Uno nuevo anula los anteriores sin usar."
              confirmLabel="Dar enlace"
              busy=${ae.busy}
              onConfirm=${uo}
              onCancel=${()=>m(null)}
            >
              <${Me}
                id="enlace-segundo-factor"
                checked=${w}
                onChange=${z}
                label="También quitarle el segundo factor (perdió el teléfono y los códigos de respaldo)"
              />
            <//>
            <${Ce}
              id="quitar-segundo-factor"
              open=${c==="factor"}
              title=${`¿Quitar el segundo factor de ${me.name}?`}
              description="Para cuando perdió el teléfono y sus códigos de respaldo: se borran el factor y los códigos, y se cierran sus sesiones. Si su rol lo exige, configura uno nuevo al entrar."
              confirmLabel="Quitar segundo factor"
              tone="danger"
              busy=${M.busy}
              onConfirm=${ie}
              onCancel=${()=>m(null)}
            />`:null}
  <//>`}var vn={min:1024,max:65535};function eb(e,o){let r={};e.trim()||(r.nombre="Escriba un nombre que diga de quién es, por ejemplo «Claude Code de dfranco».");let t=Number(o);return(!/^\d+$/.test(o.trim())||t<vn.min||t>vn.max)&&(r.puerto=`Indique el puerto de vuelta que usará Claude Code, de ${vn.min} a ${vn.max}.`),r}function ob(e){return e==="manual"?"registrado a mano":"se registró solo"}function rb({clients:e,unavailable:o,registered:r,busy:t,failure:n,onRegister:i,onRemove:s,onDismiss:l}){let[p,d]=h(!1),[c,m]=h(""),[f,u]=h(""),[$,g]=h({}),b={...$,...n?.fields??{}},x=v=>{v.preventDefault();let _=eb(c,f);g(_),!Object.keys(_).length&&(i(c.trim(),Number(f)),d(!1),m(""),u(""))};return a`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="aplicaciones-titulo">
    <${D} level=${2} id="aplicaciones-titulo">Aplicaciones conectadas<//>
    ${o?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${o}</p>`:a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Los Claude Code que piden tokens con el usuario y la contraseña de cada persona. Quitar uno corta ya todos sus tokens.</p>
            ${n?a`<${P} ...${n.error} />`:null}
            ${r?a`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
                    <p>Se registró «${r.nombre}». Dele este comando a su dueño: lo pega en una terminal de su PC.</p>
                    <${ao} id="cliente-comando" label="Comando para Claude Code" value=${r.comando} autofocus />
                    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${y} variant="secondary" onClick=${l}>Listo<//></div>
                  </div>`:null}
            ${e?.length?a`<ul class="grid gap-1 p-0 list-none">
                    ${e.map(v=>a`<li key=${v.client_id}>
                        ${v.nombre} · <code class="wrap-anywhere">${v.client_id}</code> · ${ob(v.origen)} el ${Y(v.registrado)} ·
                        ${v.ultimo_uso?`último uso el ${Y(v.ultimo_uso)}`:"sin uso todavía"}
                        <${y} variant="danger" size="sm" busy=${t} onClick=${()=>s(v)}>Quitar<//>
                      </li>`)}
                  </ul>`:e?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Ninguna todavía: Claude Code se registra solo la primera vez que alguien entra con su usuario.</p>`:null}
            ${p?a`<form class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" onSubmit=${x} noValidate>
                    <${E} id="cliente-nombre" label="Nombre" error=${b.nombre??""}>
                      <${q} id="cliente-nombre" value=${c} onInput=${m} maxLength=${100} invalid=${!!b.nombre} required autofocus />
                    <//>
                    <${E} id="cliente-puerto" label="Puerto de vuelta" hint="El que se le pasa a Claude Code con --callback-port." error=${b.puerto??""}>
                      <${q} id="cliente-puerto" type="number" value=${f} onInput=${u} invalid=${!!b.puerto} describedBy="cliente-puerto-hint" required />
                    <//>
                    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
                      <${y} type="submit" busy=${t}>Registrar<//>
                      <${y} variant="secondary" disabled=${t} onClick=${()=>d(!1)}>Cancelar<//>
                    </div>
                  </form>`:a`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
                    <${y} variant="secondary" onClick=${()=>d(!0)}>Registrar una a mano<//>
                  </div>`}`}
  </section>`}var tb=[{key:"user",label:"Usuario",sort:e=>e.name,render:e=>a`<${He} to=${`/usuarios/${e.user}`} title=${e.name} id=${e.user} mark=${a`<${Qo} name=${e.name} user=${e.user} />`} />`},{key:"area",label:"Área",sort:e=>e.datos?.area??"",render:e=>a`${e.datos?.area||"—"}${e.datos?.cargo?a`<span class="block text-nota text-tenue">${e.datos.cargo}</span>`:null}`},{key:"role",label:"Rol",sort:e=>rt(e),render:e=>rt(e)},{key:"status",label:"Estado",nowrap:!0,render:e=>a`<${Yo} user=${e} />`},{key:"projects",label:"Proyectos",nowrap:!0,render:e=>e.projects.length>2?a`${e.projects.slice(0,2).join(", ")}<span class="block text-nota text-tenue">y ${e.projects.length-2} más</span>`:Cr(e.projects)},{key:"expires",label:"Vence",nowrap:!0,sort:e=>e.expires,render:e=>Oe(e.expires)}];function By(e){return[{key:"kit",label:"Kit",nowrap:!0,render:o=>Nd(o.kitUsage,e)},{key:"actividad",label:"Última actividad",nowrap:!0,sort:o=>o.kitUsage?.ultima_actividad??"",render:o=>o.kitUsage?.ultima_actividad?Oe(o.kitUsage.ultima_actividad):"—"},{key:"entradas",label:"Entradas, 30 días",numeric:!0,sort:o=>o.kitUsage?.entradas_30d??0,render:o=>String(o.kitUsage?.entradas_30d??0)}]}function ab({users:e,kitVersion:o}){let r=o?[...tb,...By(o)]:tb;return a`<${pe} caption="Usuarios" columns=${r} rows=${e} rowKey=${t=>t.user} pageSize=${25} start=${{key:"user"}} empty="Ningún usuario coincide con esos filtros." />`}var Oy="Claude Code entra con el usuario y la contraseña de cada persona solo con las cuentas en la base de datos y la dirección del servidor fijada en Sistema → Servidor; hasta entonces, cada uno entra con su token personal.";function nb({params:e={}}){let o=B("/users"),r=B("/config"),t=Te(),n=Ho(t?.user),i=B(n?"/kit":null),[s,l]=h(!1),[p,d]=h(e.sin_actividad==="si"),[c,m]=h(!1),[f,u]=To("usuarios",{text:"",role:"",area:""}),$=qd(o.data??[],i.data),g=$.filter(R=>!R.active).length,b=qg(Md(s?$:$.filter(R=>R.active),{idle:p,outdated:c}),f),x=i.data?.dias_sin_actividad??14,v=Eo(t),_=B(v&&n?"/oauth/clients":null),[C,S]=h(null),[w,z]=h(null),A=ve(async(R,j)=>{S(await N.post("/oauth/clients",{nombre:R,puerto:j})),_.reload()}),F=te(async()=>{w&&(await N.del(`/oauth/clients/${encodeURIComponent(w.client_id)}`),H({kind:"ok",title:`Se quitó «${w.nombre}»`,detail:"Sus tokens ya no sirven: quien la usaba vuelve a entrar desde Claude Code."}),z(null),_.reload())});return a`<${X}
    help=${Fe("/usuarios")} title="Usuarios" actions=${a`<${W} to="/usuarios/nuevo" variant="primary">Nuevo usuario<//>`}>
    ${o.error?a`<${P} ...${o.error} onRetry=${o.reload} />`:null}
    ${i.error?a`<${P} ...${i.error} onRetry=${i.reload} />`:null}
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
                  onInput=${R=>u({...f,text:R.currentTarget.value})}
                />
              </div>
              <label class="sr-only" for="usuarios-rol">Rol</label>
              <${V}
                id="usuarios-rol"
                value=${f.role}
                onChange=${R=>u({...f,role:R})}
                options=${[{value:"",label:"Todos los roles"},...Object.keys(Ut).map(R=>({value:R,label:bo(R)}))]}
              />
              <label class="sr-only" for="usuarios-area">Área</label>
              <${V}
                id="usuarios-area"
                value=${f.area??""}
                onChange=${R=>u({...f,area:R})}
                options=${[{value:"",label:"Todas las áreas"},...Xo(r.data?.areas).slice(1)]}
              />
              ${g?a`<${Me} id="ver-revocados" checked=${s} onChange=${l} label=${`Mostrar los revocados (${g})`} />`:null}
              <${Me} id="sin-actividad" checked=${p} onChange=${d} label=${`Sin actividad en ${x} días`} />
              <${Me} id="kit-desactualizado" checked=${c} onChange=${m} label="Kit desactualizado" />
            </div>
            <${ab} users=${b} kitVersion=${i.data?.version} />
            <p class="px-4 py-2 border-t border-linea text-nota text-suave" aria-live="polite">${b.length} de ${Q($.length,"usuario","usuarios")}</p>
          </div>`:o.loading?a`<${G} label="Cargando los usuarios" />`:null}
    ${_.error?a`<${P} ...${_.error} onRetry=${_.reload} />`:null}
    <${rb}
      clients=${_.data??null}
      unavailable=${v?void 0:Oy}
      registered=${C}
      busy=${A.busy||F.busy}
      failure=${A.failure}
      onRegister=${(R,j)=>A.submit(R,j)}
      onRemove=${z}
      onDismiss=${()=>S(null)}
    />
    <${Ce}
      id="quitar-cliente"
      open=${w!==null}
      title=${w?`¿Quitar «${w.nombre}»?`:""}
      description="Todos los tokens que obtuvo dejan de servir ahora mismo. Si Claude Code se registra solo, vuelve a aparecer la próxima vez que alguien entre con él."
      confirmLabel="Quitar"
      tone="danger"
      busy=${F.busy}
      onConfirm=${()=>F.run()}
      onCancel=${()=>z(null)}
    />
  <//>`}function qy(e,o,r){let t=`${Q(e.total,"entrada","entradas")}; muestra de ${e.muestra.length}, abiertas ${o}.`;return r?t:`${t} Abra cada una antes de aceptar el grupo.`}function ib({groups:e,seen:o,opening:r,preview:t=null,accepting:n,onOpen:i,onAccept:s}){return e.length?a`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    ${e.map((l,p)=>{let d=Pm(l,o),c=l.muestra.filter(f=>o.includes(f.id)).length,m=`catalogo-grupo-${p}`;return a`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" key=${l.grupo} aria-labelledby=${m}>
        <${D} level=${3} id=${m}>${ln(l)} · ${l.autor||"sin autor"} · ${qe(l.dia)}<//>
        <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
          ${qy(l,c,d)}
        </p>
        <ul class="grid gap-1 p-0 list-none">
          ${l.muestra.map(f=>a`<li key=${f.id}>
              <${y} variant="ghost" size="sm" busy=${r===f.id} onClick=${()=>i(f.id)}>
                ${o.includes(f.id)?"Abierta":"Abrir"}
              <//>
              ${f.titulo} <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${f.id}</span>
              ${t?.id===f.id?a`<pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap" tabindex="0" aria-label=${`Contenido de ${f.id}`}>${t.cuerpo}</pre>`:null}
            </li>`)}
        </ul>
        <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${y} busy=${n===l.grupo} disabled=${!d} onClick=${()=>s(l)}>Aceptar el grupo<//>
        </div>
      </section>`})}
  </div>`:a`<${Re} title="No hay catálogo esperando aceptación." />`}var My=[{key:"entrada",label:"Entrada",render:e=>a`<${He} mark=${a`<${So} type=${e.tipo} />`} to=${`/entradas/${e.id}`} title=${e.titulo} id=${e.id} />`},{key:"tipo",label:"Tipo",nowrap:!0,render:e=>Ve(e.tipo)},{key:"proyecto",label:"Proyecto",nowrap:!0,render:e=>e.proyecto??"—"},{key:"verificado_por",label:"La verificó",nowrap:!0,render:e=>e.verificado_por??"—"},{key:"fecha_verificacion",label:"Verificada el",nowrap:!0,render:e=>qe(e.fecha_verificacion)},{key:"revisar_en",label:"Se revisa desde",nowrap:!0,render:e=>qe(e.revisar_en)}];function sb({rows:e}){return a`<${pe}
    caption="Conocimiento para revisar de nuevo"
    columns=${My}
    rows=${e}
    rowKey=${o=>o.id}
    empty="No hay conocimiento verificado que deba revisarse de nuevo."
  />`}function Ny(e){if(!e?.length)return null;let o=e.map(r=>`${r.por} (${r.resultado}): ${r.nota??""}`).join(`
`);return a`<${J} tone="warn" dot=${!0}><span title=${o}>Reportada</span><//>`}function jy(e){return e?a`<${J} tone="info" dot=${!0}><${W} to=${`/propuestas/${e}`}>Propuesta pendiente<//><//>`:null}var Fy=[{key:"entrada",label:"Entrada",render:e=>a`<${He} mark=${a`<${So} type=${e.tipo} />`} to=${`/entradas/${e.id}`} title=${e.titulo} id=${e.id} /> ${Ny(e.reportada)} ${zi(e.evidencia)}
        ${jy(e.propuesta_pendiente)}`},{key:"tipo",label:"Tipo",nowrap:!0,render:e=>Ve(e.tipo)},{key:"proyecto",label:"Proyecto",nowrap:!0,render:e=>e.proyecto??"—"},{key:"modulo",label:"Módulo",nowrap:!0,render:e=>e.modulo??"—"},{key:"autor",label:"Autor",nowrap:!0,render:e=>e.autor||"—"},{key:"estado",label:"Estado",nowrap:!0,render:e=>a`<${wo} value=${e.estado} />`},{key:"espera",label:"En espera",nowrap:!0,render:e=>a`<span title=${`Desde el ${qe(e.espera_desde??e.creado)}`}>${Q(e.dias_en_espera,"día","días")}</span>`}];function lb({rows:e}){return a`<${pe}
    caption="Conocimiento por verificar"
    columns=${Fy}
    rows=${e}
    rowKey=${o=>o.id}
    empty="No hay conocimiento esperando verificación con esos filtros."
  />`}var pb=[...qr.estado_cambio,...qr.estado_decision],bs={tab:"conocimiento",filters:sn,offset:0,catalogProject:""},zy=[["estado",e=>pb.includes(e)],["evidencia",e=>Hi.some(o=>o.value===e)],["espera",e=>Vi.some(o=>String(o)===e)],["espera_desde",e=>Gi.some(o=>o.value===e&&e!=="")]];function Uy(e,o={}){let r=zy.filter(([t,n])=>typeof o[t]=="string"&&n(o[t]));return r.length?{...bs,filters:{...sn,...Object.fromEntries(r.map(([t])=>[t,o[t]]))}}:{...bs,...e,filters:{...sn,...e.filters}}}function db(e){return e==="catalogo"||e==="revision"?e:"conocimiento"}function cb({params:e={}}){let[o,r]=To("verificacion",bs,k=>Uy(k,e)),{filters:t}=o,n=B("/projects"),i=B(o.tab==="conocimiento"?Am(t,o.offset):null),s=B(o.tab==="catalogo"?Lm(o.catalogProject):null),l=o.reviewProject??"",p=o.reviewOffset??0,d=B(o.tab==="revision"?qm(l,p):null);Po(i.data?.total,o.offset,_t,k=>r({...o,offset:k})),Po(d.data?.total,p,yt,k=>r({...o,reviewOffset:k}));let[c,m]=h([]),[f,u]=h(null),[$,g]=h(void 0),[b,x]=h(void 0),v=k=>r({...o,filters:k,offset:0}),_=k=>O=>v({...t,[k]:O}),C=te(async k=>{g(k);try{let O=await N.get(`/entries/${k}`);u({id:O.id,titulo:O.titulo,tipo:O.tipo,cuerpo:O.body??""}),m(ee=>ee.includes(k)?ee:[...ee,k])}finally{g(void 0)}}),S=te(async k=>{x(k.grupo);try{let O=await N.post("/verification/groups/accept",Dm(k,c)),ee=O.omitidas.length?`; ${Q(O.omitidas.length,"quedó afuera","quedaron afuera")}: ${O.omitidas.map(ae=>`${ae.id} (${ae.motivo})`).join(", ")}`:"";H({kind:"ok",title:`Grupo aceptado: ${ln(k)}`,detail:`${Q(O.verificadas,"entrada verificada","entradas verificadas")}${ee}`})}catch(O){throw O instanceof le&&O.code==="VERSION_CONFLICT"&&s.reload(),O}finally{x(void 0)}u(null),s.reload()}),w=i.data?.por_clase??s.data?.por_clase??d.data?.por_clase,z=B("/indicators"),A=[{key:"conocimiento",label:"Conocimiento",...w?{count:w.conocimiento}:{}},{key:"catalogo",label:"Catálogo",...w?{count:w.catalogo}:{}},{key:"revision",label:"Para revisar de nuevo",...w?.revision!==void 0?{count:w.revision}:{}}],F=a`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <div class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="group" aria-label="Filtrar el conocimiento">
      <${E} id="verificacion-proyecto" label="Proyecto">
        <${V} id="verificacion-proyecto" value=${t.proyecto} onChange=${_("proyecto")} options=${$o(n.data,"Todos")} />
      <//>
      <${E} id="verificacion-tipo" label="Tipo">
        <${V} id="verificacion-tipo" value=${t.tipo} onChange=${_("tipo")} options=${Ma(Ui,"Todos")} />
      <//>
      <${E} id="verificacion-estado" label="Estado">
        <${V}
          id="verificacion-estado"
          value=${t.estado}
          onChange=${_("estado")}
          options=${[{value:"",label:"Todos"},...pb.map(k=>({value:k,label:k}))]}
        />
      <//>
      <details class="[grid-column:1_/_-1] [&>div]:grid [&>div]:items-start [&>div]:gap-3 [&>summary]:w-fit [&>div]:mt-3 [&>summary]:text-nota [&>summary]:font-medium [&>summary]:text-accion [&>div]:animate-cae [&>div]:[grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))]" open=${!!(t.modulo||t.autor||t.espera||t.evidencia||t.espera_desde)}>
        <summary>Más filtros: módulo, autor, espera y evidencia</summary>
        <div>
          <${E} id="verificacion-modulo" label="Módulo" hint="Su ID, como MOD-ERP-CXC.">
            <${q} id="verificacion-modulo" value=${t.modulo} onInput=${_("modulo")} />
          <//>
          <${E} id="verificacion-autor" label="Autor">
            <${q} id="verificacion-autor" value=${t.autor} onInput=${_("autor")} />
          <//>
          <${E} id="verificacion-espera" label="En espera">
            <${V}
              id="verificacion-espera"
              value=${t.espera}
              onChange=${_("espera")}
              options=${[{value:"",label:"Cualquiera"},...Vi.map(k=>({value:String(k),label:`Más de ${k} días`}))]}
            />
          <//>
          <${E} id="verificacion-espera-desde" label="Contar la espera desde">
            <${V} id="verificacion-espera-desde" value=${t.espera_desde} onChange=${_("espera_desde")} options=${Gi} />
          <//>
          <${E} id="verificacion-evidencia" label="Evidencia">
            <${V}
              id="verificacion-evidencia"
              value=${t.evidencia}
              onChange=${_("evidencia")}
              options=${[{value:"",label:"Cualquiera"},...Hi]}
            />
          <//>
        </div>
      </details>
    </div>
    ${i.error?a`<${P} ...${i.error} onRetry=${i.reload} />`:null}
    ${i.data?a`<p id="verificacion-total" class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite" tabindex="-1">
              ${Q(i.data.total,"entrada espera","entradas esperan")} verificación, de la más antigua a la más nueva.
            </p>
            <${lb} rows=${i.data.results} />
            ${i.data.total>_t?a`<${po}
                    offset=${o.offset}
                    limit=${_t}
                    total=${i.data.total}
                    busy=${i.loading}
                    onChange=${k=>r({...o,offset:k})}
                  />`:null}`:i.loading?a`<${G} label="Cargando la cola" />`:null}
  </div>`,R=a`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <div class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="group" aria-label="Filtrar el catálogo">
      <${E} id="catalogo-proyecto" label="Proyecto">
        <${V}
          id="catalogo-proyecto"
          value=${o.catalogProject}
          onChange=${k=>r({...o,catalogProject:k})}
          options=${$o(n.data,"Todos")}
        />
      <//>
    </div>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      El catálogo describe lo que existe y suele cargarse en tandas: se acepta por grupo, después de abrir la muestra que eligió el servidor.
    </p>
    ${s.error?a`<${P} ...${s.error} onRetry=${s.reload} />`:null}
    ${s.data?a`<${ib}
            groups=${s.data.grupos}
            seen=${c}
            opening=${$}
            preview=${f}
            accepting=${b}
            onOpen=${C.run}
            onAccept=${S.run}
          />`:s.loading?a`<${G} label="Cargando el catálogo" />`:null}
  </div>`,j=a`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <div class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="group" aria-label="Filtrar lo que hay que revisar de nuevo">
      <${E} id="revision-proyecto" label="Proyecto">
        <${V}
          id="revision-proyecto"
          value=${l}
          onChange=${k=>r({...o,reviewProject:k,reviewOffset:0})}
          options=${$o(n.data,"Todos")}
        />
      <//>
    </div>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      El conocimiento, las decisiones y la arquitectura verificados se revisan de nuevo a los 180 días: si siguen vigentes, se verifican otra vez con lo
      que se comprobó; si no, se devuelven o se propone retirarlos.
    </p>
    ${d.error?a`<${P} ...${d.error} onRetry=${d.reload} />`:null}
    ${d.data?a`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${Q(d.data.total,"entrada","entradas")} para revisar de nuevo, de la que venció primero a la última.</p>
            <${sb} rows=${d.data.results} />
            ${d.data.total>yt?a`<${po}
                    offset=${p}
                    limit=${yt}
                    total=${d.data.total}
                    busy=${d.loading}
                    onChange=${k=>r({...o,reviewOffset:k})}
                  />`:null}`:d.loading?a`<${G} label="Cargando lo que hay que revisar de nuevo" />`:null}
  </div>`,T={conocimiento:F,catalogo:R,revision:j};return a`<${X}
    help=${Fe("/verificacion")}
    title="Verificación"
    description="El conocimiento se abre y se verifica de a una entrada; el catálogo se acepta por grupo, después de abrir una muestra; lo verificado se revisa de nuevo a los 180 días."
  >
    ${n.error?a`<${P} ...${n.error} onRetry=${n.reload} />`:null}
    ${w&&z.data?a`<p class="px-3 py-2 rounded-lg font-medium">${Nm(w.conocimiento,z.data.semanas)}</p>`:null}
    <${vo}
      id="verificacion"
      label="Clases de la cola"
      tabs=${A}
      current=${o.tab}
      onChange=${k=>r({...o,tab:db(k)})}
      >${T[db(o.tab)]}<//
    >
  <//>`}var $s=[{pattern:"/",label:"Inicio",icon:"inicio",page:xc,role:"admin"},{pattern:"/proyectos",label:"Proyectos",group:"Gestión",icon:"proyectos",page:Jf,role:"admin"},{pattern:"/proyectos/nuevo",crumb:"Nuevo proyecto",page:pf,role:"admin"},{pattern:"/proyectos/:codigo",crumb:":codigo",page:Yf,role:"revisor"},{pattern:"/proyectos/:codigo/modulos/nuevo",crumb:"Nuevo módulo",page:lf,role:"admin"},{pattern:"/documentos",label:"Documentos",group:"Gestión",icon:"documentos",page:au,role:"admin"},{pattern:"/documentos/nuevo",crumb:"Registrar documento",page:Zc,role:"admin"},{pattern:"/documentos/:id",crumb:":id",page:eu,role:"revisor"},{pattern:"/entradas",label:"Entradas",group:"Gestión",icon:"entradas",page:_u,role:"revisor"},{pattern:"/entradas/nueva",crumb:"Nueva entrada",page:em,role:"revisor"},{pattern:"/entradas/eliminadas",crumb:"Eliminadas",page:xu,role:"revisor"},{pattern:"/entradas/:id",crumb:":id",page:Vm,role:"revisor"},{pattern:"/propuestas",label:"Propuestas",group:"Revisión",icon:"propuestas",page:ag,role:"revisor"},{pattern:"/propuestas/:id",crumb:":id",page:rg,role:"revisor"},{pattern:"/verificacion",label:"Verificación",group:"Revisión",icon:"verificacion",page:cb,role:"revisor"},{pattern:"/usuarios",label:"Usuarios",group:"Sistema",icon:"usuarios",page:nb,role:"admin"},{pattern:"/usuarios/nuevo",crumb:"Nuevo usuario",page:Kg,role:"admin"},{pattern:"/usuarios/:user",crumb:":user",page:Zg,role:"admin"},{pattern:"/auditoria",label:"Auditoría",group:"Sistema",icon:"auditoria",page:yp,role:"admin",server:!0},{pattern:"/salud",label:"Salud",group:"Sistema",icon:"salud",page:tf,role:"admin",server:!0},{pattern:"/grafos",label:"Grafos",group:"Sistema",icon:"grafos",page:ef,role:"revisor"},{pattern:"/indicadores",label:"Indicadores",group:"Sistema",icon:"indicadores",page:af,role:"revisor"},{pattern:"/indicadores/informe",crumb:"Informe del mes",page:nf,role:"admin"},{pattern:"/servidor",label:"Servidor",group:"Sistema",icon:"servidor",page:Dg,role:"admin",server:!0},{pattern:"/cuenta",crumb:"Mi cuenta",page:np,role:"lector"}];function ub(e,o,r){return _e(o,e.role)&&(r||!e.server)}function Vy(e,o=!0){return $s.flatMap(r=>r.label&&ub(r,e,o)?[{path:r.pattern,label:r.label,group:r.group,icon:r.icon}]:[])}function mb(e,o=!0){let r=[];for(let t of Vy(e,o)){let n=r.at(-1);n&&n.group===t.group?n.items.push(t):r.push({group:t.group,items:[t]})}return r}var Hy={"/entradas/nueva":"Nueva entrada","/documentos/nuevo":"Registrar documento","/proyectos/nuevo":"Nuevo proyecto","/usuarios/nuevo":"Nuevo usuario"};function fb(e,o=!0){return Object.entries(Hy).flatMap(([r,t])=>Vr(r,e,o)?[{path:r,label:t}]:[])}function gb(e,o,r=!0){let t=e.split("?")[0]??e;if(t==="/"||!Vr(t,o,r))return[];let n=t.split("/").filter(Boolean),i=Vr("/",o)?[{label:"Inicio",to:"/"}]:[];n.forEach((l,p)=>{let d=`/${n.slice(0,p+1).join("/")}`,c=$s.find(u=>Gt(u.pattern,d)),m=c?.label??c?.crumb;if(!c||!m)return;p===0&&c.group&&i.push({label:c.group});let f=m.startsWith(":")?Gt(c.pattern,d)?.[m.slice(1)]??m:m;i.push({label:f,to:d})});let s=i.at(-1);return s?[...i.slice(0,-1),{label:s.label}]:i}function ur(e){return _e(e,"admin")?"/":_e(e,"revisor")?"/propuestas":"/cuenta"}function bb(e,o){if(!(!o||o.user!==void 0&&o.user!==e.user))return Vr(o.returnTo,e.role)?o.returnTo:void 0}function Vr(e,o,r=!0){for(let t of $s){let n=Gt(t.pattern,e);if(n)return ub(t,o,r)?{page:t.page,params:{...ml(e),...n}}:void 0}}function $b(){let e=Te();return a`<${X} title="Página no encontrada">
    <${Re} title="Esta dirección no corresponde a ninguna sección del panel.">
      <${W} to=${ur(e?.user.role??"")}>Volver al inicio<//>
    <//>
  <//>`}var Gy=6e4;function Ky(e){return e instanceof le&&(e.status===401||e.status===403)}function Qy(e){let o=bb(e,ye.get().signIn);return ye.set({signIn:null}),o||na(),o??ur(e.role)}function Wy(){let e=fl(),o=Te(),r=Ad(),[t,n]=h(()=>!o&&ci()!==""),[i,s]=h(null),l=()=>{s(null),ia(ci()).then(()=>n(!1),j=>{if(!Ky(j)){s(Se(j));return}j.status===401?Qt():sa(),n(!1)})},p=()=>{sa(),n(!1)};K(()=>{t&&l()},[]),K(()=>{xl(o?kl:void 0)},[o]),K(()=>{t||(!o&&e!=="/login"?De("/login",{replace:!0}):(o?.mustChange||o?.mustEnroll)&&e!=="/cuenta"?De("/cuenta",{replace:!0}):o&&e==="/login"&&De(Qy(o.user),{replace:!0}))},[t,o,e]);let d=!!(o&&!o.mustChange&&!o.mustEnroll&&_e(o.user.role,"admin")),c=B(d?"/status":null),m=!!(o&&!o.mustChange&&!o.mustEnroll&&!d&&_e(o.user.role,"revisor")),f=B(m?"/verification/queue?clase=conocimiento&limit=1":null),u=B(m?"/proposals?estado=pendiente&limit=200":null),$=()=>{d&&c.reload(),m&&(f.reload(),u.reload())};K(()=>{if(!d&&!m)return;let j=()=>{document.visibilityState==="visible"&&$()},T=setInterval(j,Gy);return document.addEventListener("visibilitychange",j),()=>{clearInterval(T),document.removeEventListener("visibilitychange",j)}},[d,m,c.reload,f.reload,u.reload]);let g=Ee(e);K(()=>{g.current!==e&&(g.current=e,$(),Wt(document,Ze))},[e]);let[b,x]=h(()=>Jn(dr()));K(()=>Tl(),[]);let v=j=>{Zn(j,{storage:dr(),root:document.documentElement,systemDark:Cl()}),x(j)},_=Ee(null),C=async j=>{let T=o?.user.role??"",k=()=>(_.current??=N.get("/users").catch(()=>(_.current=null,[])),_.current),[O,ee]=await Promise.all([N.get(rd(j)),ad(T)?k():Promise.resolve([])]);return td(O.results,ee,j)},S=a`<${ll} toasts=${r} onDismiss=${ui} />`;if(t&&i)return a`<main class="grid min-h-dvh [background:radial-gradient(36rem_28rem_at_46%_6%,_var(--brillo),_transparent_72%),_linear-gradient(165deg,_var(--menu-2),_var(--menu-1)_75%)] supports-[color:color-mix(in_lab,_red,_red)]:[background:radial-gradient(36rem_28rem_at_46%_6%,_color-mix(in_oklab,_var(--brillo)_30%,_transparent),_transparent_72%),_linear-gradient(165deg,_var(--menu-2),_var(--menu-1)_75%)] max-md:[grid-template-rows:auto_1fr] md:[grid-template-columns:minmax(0,_1.05fr)_minmax(0,_1fr)]">
      <div class="group/login-card grid gap-3.5 w-full max-w-78 p-0 rounded-xl border-linea/70 border-0 bg-transparent shadow-none group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
        <${P} ...${i} onRetry=${l} />
        <${y} variant="secondary" onClick=${p}>Ingresar con otro token<//>
      </div>
    </main>`;if(t)return a`<main class="group/center grid place-items-center min-h-dvh"><${G} label="Verificando la sesión" /></main>`;if(!o)return a`<${Pd} />${S}`;let w=o.user.role,z=Ho(o.user),A=Vr(e,w,z),F=A?.page??$b,R=()=>{Ht()&&sa()};return a`<${hd}
      groups=${mb(w,z)}
      creates=${fb(w,z)}
      crumbs=${gb(e,w,z)}
      counts=${d?li(c.data):m?pd(f.data,u.data,o.user.user):{}}
      current=${e}
      userName=${o.user.name}
      userId=${o.user.user}
      roleName=${bo(w)}
      notice=${$l(o,Date.now())}
      search=${{find:C,onGo:De,allPath:dd}}
      theme=${b}
      onTheme=${v}
      onSignOut=${R}
      onAccount=${()=>De("/cuenta")}
    >
      <${F} key=${e} params=${A?.params??{}} />
    <//>
    <${El} />
    ${S}`}var vb=document.getElementById("app");vb&&(yl(document),Nt(a`<${Wy} />`,vb));
