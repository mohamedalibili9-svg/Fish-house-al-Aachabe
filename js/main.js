// ===== CONFIGURE THESE =====
var SITE=window.FH_SITE,CONFIG=SITE.config;
var $=function(i){return document.getElementById(i)};
var T=window.FH_T;
["en","fr","ar"].forEach(function(l){var o=SITE.strings[l]||{};for(var k in o)T[l][k]=o[k]});
var SOC=[["Instagram","https://www.instagram.com/fish_house_al_aachabe?xtok=ZDNlZDc0MzIxNw==",'<rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.2" cy="6.8" r="1.2"/>'],["Facebook","https://web.facebook.com/profile.php?id=100036867236016",'<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v2H7v4h3v8h4v-8h3l1-4h-4V8z"/>'],["TikTok","https://www.tiktok.com/@fish_house_al_aachabe",'<path d="M16 3a5 5 0 0 0 4 4v3a8 8 0 0 1-4-1v6.5A5.5 5.5 0 1 1 10.5 10c.3 0 .7 0 1 .1V13a2.5 2.5 0 1 0 1.5 2.3V3h3z"/>']];
SOC.push(["WhatsApp","https://wa.me/"+CONFIG.whatsapp,'<path d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.2A9 9 0 1 0 12 3zm4.6 12.2c-.2.6-1.2 1.1-1.7 1.2-.4.1-1 .1-1.6-.1a11 11 0 0 1-4.8-3.8c-.3-.4-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 1.9c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.2-.3.4-.1.7.2.3.8 1.2 1.7 1.9 1.1.9 2 1.2 2.3 1.4.3.1.5.1.7-.1l.8-1c.2-.3.4-.2.7-.1l1.8.9c.3.1.5.2.5.4 0 .2 0 .7-.2 1.3z"/>'],["Google Maps",CONFIG.mapsLink,'<path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/>']);
document.querySelectorAll(".soc").forEach(function(d){SOC.forEach(function(x){var a=document.createElement("a");a.href=x[1];a.target="_blank";a.rel="noopener";a.setAttribute("aria-label",x[0]);a.innerHTML='<svg viewBox="0 0 24 24">'+x[2]+"</svg>";d.appendChild(a)})});
document.querySelectorAll("[data-other]").forEach(function(x){x.dataset.base=x.getAttribute("href")});
var L="en",last=null;
function esc(s){var d=document.createElement("div");d.textContent=s;return d.innerHTML}
function apply(l){L=l;var t=T[l];document.documentElement.lang=l;document.documentElement.dir=l==="ar"?"rtl":"ltr";
 document.querySelectorAll("[data-i]").forEach(function(e){if(t[e.dataset.i]!==undefined)e.textContent=t[e.dataset.i]});
 document.querySelectorAll(".lang button").forEach(function(b){b.classList.toggle("on",b.dataset.l===l)});
 var on=$("onlineNote");on.textContent=CONFIG.paymentLink?t.pay_onn:t.pay_off;
 SITE.menu(l,t,$,esc);
 document.querySelectorAll("[data-other]").forEach(function(x){x.href=x.dataset.base+"?lang="+l});
 var b=[];if(CONFIG.whatsapp)b.push("WhatsApp +"+CONFIG.whatsapp);if(CONFIG.email)b.push(CONFIG.email);$("contactLine").textContent=b.join(" · ");
 $("addr").textContent=CONFIG.address;
 if(last)show(last);
 try{localStorage.setItem("fh_lang",l)}catch(e){}
}
document.querySelectorAll("[data-l]").forEach(function(b){b.addEventListener("click",function(){apply(b.dataset.l);$("pick").style.display="none"})});
$("maps").href=CONFIG.mapsLink||"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent("Fish House Al Aachabe Marrakech");
if(!CONFIG.paymentLink){$("onlineOpt").classList.add("off");$("onlineOpt").querySelector("input").disabled=true}
$("date").min=new Date().toISOString().slice(0,10);
var saved=null,q=null;try{q=new URLSearchParams(location.search).get("lang")}catch(e){}try{saved=localStorage.getItem("fh_lang")}catch(e){}
if(q&&T[q]){$("pick").style.display="none";apply(q)}else if(saved&&T[saved]){$("pick").style.display="none";apply(saved)}else apply("en");

// hero: bubbles + parallax
(function(){var NS="http://www.w3.org/2000/svg",tg={far:$("far"),mid:$("mid"),near:$("near")},r=function(a,b){return a+Math.random()*(b-a)};
 for(var i=0;i<16;i++){var b=document.createElement("i");b.className="bub";b.style.setProperty("--x",r(2,98)+"%");b.style.setProperty("--s",r(5,16)+"px");b.style.setProperty("--d",r(9,18)+"s");b.style.setProperty("--dl",(-r(0,14))+"s");tg.mid.appendChild(b)}
 var h=document.querySelector(".hero"),ls=document.querySelectorAll(".layer");
 h.addEventListener("pointermove",function(e){var q=h.getBoundingClientRect(),x=(e.clientX-q.left)/q.width-.5,y=(e.clientY-q.top)/q.height-.5;ls.forEach(function(l){var d=+l.dataset.d;l.style.transform="translate3d("+(-x*d)+"px,"+(-y*d)+"px,0)"})});
})();


// underwater: video, depth, bubbles
(function(){var v=$("bgv"),root=document.documentElement,b=document.body;
 v.addEventListener("playing",function(){b.classList.add("hasvid")});v.addEventListener("error",function(){b.classList.remove("hasvid")});
 var p=v.play&&v.play();if(p&&p.catch)p.catch(function(){});
 var q=$("bubs"),r=function(a,c){return a+Math.random()*(c-a)};
 for(var i=0;i<26;i++){var e=document.createElement("i"),near=i%3===0;e.style.setProperty("--x",r(1,99)+"%");e.style.setProperty("--s",(near?r(14,30):r(4,12))+"px");e.style.setProperty("--d",(near?r(9,14):r(14,26))+"s");e.style.setProperty("--dl",(-r(0,20))+"s");e.style.setProperty("--b",near?"1.5px":"0px");q.appendChild(e)}
 var tk=false;function sc(){var h=document.documentElement.scrollHeight-innerHeight,t=h>0?Math.min(1,scrollY/h):0;
  root.style.setProperty("--deep",(.55+.45*t).toFixed(3));root.style.setProperty("--zoom",(1.06+.12*t).toFixed(3));tk=false}
 addEventListener("scroll",function(){if(!tk){tk=true;requestAnimationFrame(sc)}},{passive:true});sc();
 document.addEventListener("visibilitychange",function(){if(document.hidden)v.pause();else v.play&&v.play().catch(function(){})});
})();

// ===== futuristic 4D engine =====
(function(){
 var d=document,root=d.documentElement,rm=matchMedia("(prefers-reduced-motion:reduce)").matches,small=matchMedia("(max-width:820px)").matches;
 var cn=navigator.connection||{},slow=cn.saveData||/(^|-)2g|3g/.test(cn.effectiveType||"");
 var v=$("bgv");
 if(rm||cn.saveData){v.removeAttribute("autoplay");v.pause&&v.pause()}
 else{var so=d.createElement("source");so.src=(window.FH_ROOT||"")+((small||slow)?"assets/hero_720.mp4":"assets/hero_1080.mp4");so.type="video/mp4";v.appendChild(so);v.load();var pp=v.play();if(pp&&pp.catch)pp.catch(function(){})}
 if(small){var bs=d.querySelectorAll("#bubs i");for(var i=0;i<bs.length;i+=2)bs[i].remove()}
 // reveal on scroll
 var els=d.querySelectorAll(".kicker,h2.t,.lead,.pt,.sig,.mwrap,.stage,.pin,form,.menu .head,.about>div,.cardwrap");
 els.forEach(function(e,i){e.classList.add("rv");e.style.setProperty("--dd",(i%4)*0.08+"s")});
 if("IntersectionObserver"in window&&!rm){var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){x.target.classList.add("in");io.unobserve(x.target)}})},{threshold:.12,rootMargin:"0px 0px -6% 0px"});els.forEach(function(e){io.observe(e)})}
 else els.forEach(function(e){e.classList.add("in")});
 // scroll progress + hero depth
 var tk=false;function sc(){var h=root.scrollHeight-innerHeight;root.style.setProperty("--p",h>0?(scrollY/h).toFixed(4):0);root.style.setProperty("--sy",Math.min(scrollY,900));tk=false}
 addEventListener("scroll",function(){if(!tk){tk=true;requestAnimationFrame(sc)}},{passive:true});sc();
 // tilt cards: mouse, touch and device motion
 var T=d.querySelectorAll(".sig,.mcard,.pin,.pt");T.forEach(function(e){e.classList.add("tilt","rest")});
 function setT(e,x,y){e.style.setProperty("--ry",(x*9).toFixed(2)+"deg");e.style.setProperty("--rx",(-y*9).toFixed(2)+"deg")}
 function reset(e){e.classList.add("rest");e.style.setProperty("--rx","0deg");e.style.setProperty("--ry","0deg")}
 if(!rm){T.forEach(function(e){
  e.addEventListener("pointermove",function(ev){if(ev.pointerType==="touch")return;var r=e.getBoundingClientRect();e.classList.remove("rest");setT(e,(ev.clientX-r.left)/r.width-.5,(ev.clientY-r.top)/r.height-.5)});
  e.addEventListener("pointerleave",function(){reset(e)});
  e.addEventListener("touchmove",function(ev){var t=ev.touches[0],r=e.getBoundingClientRect();e.classList.remove("rest");setT(e,(t.clientX-r.left)/r.width-.5,(t.clientY-r.top)/r.height-.5)},{passive:true});
  e.addEventListener("touchend",function(){reset(e)})});
  // light follows pointer
  addEventListener("pointermove",function(ev){if(ev.pointerType==="touch")return;root.style.setProperty("--mx",ev.clientX+"px");root.style.setProperty("--my",ev.clientY+"px")},{passive:true});
  // phone gyroscope: gentle tilt of the whole glass world
  var oTk=false,ox=0,oy=0;function onO(ev){if(ev.gamma==null)return;ox=Math.max(-1,Math.min(1,ev.gamma/30));oy=Math.max(-1,Math.min(1,(ev.beta-50)/30));if(!oTk){oTk=true;requestAnimationFrame(function(){T.forEach(function(e){if(e.classList.contains("rest")){e.style.setProperty("--ry",(ox*5).toFixed(2)+"deg");e.style.setProperty("--rx",(-oy*4).toFixed(2)+"deg")}});v.style.transform="translate(calc(-50% + "+(-ox*14)+"px),calc(-50% + "+(-oy*10)+"px)) scale(var(--zoom,1.06))";oTk=false})}}
  if(small&&"DeviceOrientationEvent"in window){
   if(typeof DeviceOrientationEvent.requestPermission==="function"){addEventListener("touchend",function g(){DeviceOrientationEvent.requestPermission().then(function(s){if(s==="granted")addEventListener("deviceorientation",onO)}).catch(function(){})},{once:true})}
   else addEventListener("deviceorientation",onO)}
 }
})();


// ===== SURFACE, WATERLINE, DEPTH COLOUR, ROCKS, LOCATION DIVER =====
(function(){
 var root=document.documentElement,rm=matchMedia("(prefers-reduced-motion:reduce)").matches;
 var surf=$("surf"),foam=$("foam"),wl=$("wlight"),img=surf.querySelector("img");
 function ss(a,b,x){x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
 var KF=[[0,[24,176,190,.10]],[.25,[10,120,150,.30]],[.5,[6,70,112,.48]],[.75,[3,30,70,.66]],[1,[1,8,24,.78]]];
 function col(t){for(var i=1;i<KF.length;i++){if(t<=KF[i][0]){var a=KF[i-1],b=KF[i],k=(t-a[0])/(b[0]-a[0]),c=[];for(var j=0;j<4;j++)c.push(a[1][j]+(b[1][j]-a[1][j])*k);return "rgba("+Math.round(c[0])+","+Math.round(c[1])+","+Math.round(c[2])+","+c[3].toFixed(3)+")"}}return "rgba(1,8,24,.78)"}
 var r=function(a,b){return a+Math.random()*(b-a)};
 // waterline polygon
 var ph=0;
 function wave(y,tm,vw){var pts=["0% 0%","100% 0%","100% "+y.toFixed(1)+"px"],n=24;for(var i=n;i>=0;i--){var x=vw*i/n;pts.push(x.toFixed(1)+"px "+(y+Math.sin(x*.012+tm*1.6)*7+Math.sin(x*.031-tm*1.1)*3).toFixed(1)+"px")}return "polygon("+pts.join(",")+")"}
 var tk=false,last=0;
 function upd(){tk=false;var vh=innerHeight,vw=innerWidth,y0=scrollY,H=root.scrollHeight-vh,t=H>0?Math.max(0,Math.min(1,y0/H)):0,tm=performance.now()/1000;
  var p=Math.max(0,Math.min(1,y0/(vh*.92)));
  root.style.setProperty("--dc",col(t));root.style.setProperty("--uw",ss(.55,1,p).toFixed(3));root.style.setProperty("--cs",(1-ss(.1,.8,t)).toFixed(3));
  root.style.setProperty("--ab",(ss(.66,1,t)*.85).toFixed(3));root.style.setProperty("--sh",Math.max(.22,.75-t*.6).toFixed(3));root.style.setProperty("--rk",(ss(.28,.46,t)*(1-ss(.84,.96,t))*.95).toFixed(3));
  if(p>=1){surf.style.display="none";foam.style.display="none";wl.style.display="none"}
  else{surf.style.display="";foam.style.display="";wl.style.display="";
   var y=vh*(1-p*1.04);surf.style.clipPath=wave(y,tm,vw);img.style.setProperty("--ps",(1+p*.22).toFixed(3));
   var fy=y;foam.style.transform="translate3d(0,"+fy.toFixed(1)+"px,0)";wl.style.transform="translate3d(0,"+(fy-8).toFixed(1)+"px,0)";
   var fo=p>0.003?1:0;root.style.setProperty("--fo",fo)}
  // rocks parallax
  var rk=$("rocks");rk.style.transform="translate3d(0,"+(Math.max(0,(1-ss(.28,.5,t)))*60).toFixed(1)+"px,0)"}
 addEventListener("scroll",function(){if(!tk){tk=true;requestAnimationFrame(upd)}},{passive:true});addEventListener("resize",upd);upd();
 if(!rm){(function loop(){if(!document.hidden&&scrollY<innerHeight)upd();setTimeout(function(){requestAnimationFrame(loop)},60)})()}
 // ---- location button + diver ----
 var T={en:"FIND OUR LOCATION",fr:"NOTRE LOCALISATION",ar:"موقعنا"},LAB={en:"Open our location in Google Maps",fr:"Ouvrir notre localisation dans Google Maps",ar:"افتح موقعنا في خرائط جوجل"};
 function lab(){var l=document.documentElement.lang||"en";$("fablabel").textContent=T[l]||T.en;$("fabgo").setAttribute("aria-label",LAB[l]||LAB.en);$("fabgo").href=$("maps").href;orbitInit()}
 var W,Hh,R,Lp,seg;var D=17,dv=$("diver");
 function orbitInit(){var b=$("fabgo").getBoundingClientRect();W=b.width+2*D;Hh=b.height+2*D;R=Hh/2;seg=[W-2*R,Math.PI*R,W-2*R,Math.PI*R];Lp=seg[0]+seg[1]+seg[2]+seg[3]}
 function place(s){s=((s%Lp)+Lp)%Lp;var x,y,a;
  if(s<seg[0]){x=R+s;y=0;a=0}else if((s-=seg[0])<seg[1]){var f=-Math.PI/2+s/R;x=W-R+R*Math.cos(f);y=R+R*Math.sin(f);a=f+Math.PI/2}
  else if((s-=seg[1])<seg[2]){x=W-R-s;y=Hh;a=Math.PI}else{s-=seg[2];var f2=Math.PI/2+s/R;x=R+R*Math.cos(f2);y=R+R*Math.sin(f2);a=f2+Math.PI/2}
  dv.style.transform="translate3d("+(x-D).toFixed(1)+"px,"+(y-D).toFixed(1)+"px,0) rotate("+(a*180/Math.PI).toFixed(1)+"deg)"}
 lab();new MutationObserver(lab).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});addEventListener("resize",orbitInit);
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(orbitInit);
 if(rm){place(seg[0]/2)}else{var t0=performance.now(),SPEED=95;(function swim(now){place(((now-t0)/1000)*SPEED);requestAnimationFrame(swim)})(t0)}
})();

var busy=false;
function sb(on){var b=$("sendbtn");busy=on;b.disabled=on;b.textContent=on?T[L].sending:T[L].btn_res}
$("f").addEventListener("submit",function(e){
 e.preventDefault();if(busy)return;var t=T[L],err=$("err");err.textContent="";
 var d={name:$("name").value.trim(),email:$("email").value.trim(),wa:$("wa").value.trim(),date:$("date").value,time:$("time").value,guests:$("guests").value.trim(),pay:document.querySelector("input[name=pay]:checked").value};
 if(!d.name||!d.date||!d.time){err.textContent=t.e_req;return}
 if(!/^[1-9]\d*$/.test(d.guests)){err.textContent=t.e_guests;return}
 if(!d.email&&!d.wa){err.textContent=t.e_contact;return}
 if(d.email&&!/^\S+@\S+\.\S+$/.test(d.email)){err.textContent=t.e_email;return}
 if(!$("ok").checked){err.textContent=t.e_ok;return}
 d.at=new Date().toISOString();last=d;
 if(CONFIG.formEndpoint){sb(true);
  fetch(CONFIG.formEndpoint,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({_subject:"New reservation ("+SITE.label+"): "+d.name,restaurant:SITE.restaurant,name:d.name,email:d.email,whatsapp:d.wa,date:d.date,time:d.time,guests:d.guests,payment:d.pay,language:L,requested_at:d.at})})
   .then(function(r){d.sent=r.ok;sb(false);show(d)}).catch(function(){d.sent=false;sb(false);show(d)})}
 else show(d);
 if(d.pay==="online"&&CONFIG.paymentLink)window.open(CONFIG.paymentLink,"_blank","noopener");
});
function show(d){
 var t=T[L],rows=[[t.l_rest,SITE.restaurant],[t.l_name,d.name],[t.l_date,d.date],[t.l_time,d.time],[t.l_guests,d.guests],[t.l_contact,d.email||("+"+d.wa.replace(/\D/g,""))],[t.l_pay,({online:t.p_on,wa:t.p_wa,restaurant:t.p_rest})[d.pay]],[t.l_loc,SITE.label+", Marrakech"+(CONFIG.address?", "+CONFIG.address:"")]];
 var s=$("sum");s.innerHTML="";rows.forEach(function(r){var a=document.createElement("dt"),b=document.createElement("dd");a.textContent=r[0];b.textContent=r[1];s.append(a,b)});
 var msg="Reservation / Réservation / حجز: "+SITE.restaurant+"\nName: "+d.name+"\nEmail: "+(d.email||"-")+"\nWhatsApp: "+(d.wa||"-")+"\nDate: "+d.date+"\nTime: "+d.time+"\nGuests: "+d.guests+"\nPayment: "+d.pay+"\nRequested at: "+d.at;
 $("doneh").textContent=d.sent?t.done_h:t.done_h2;$("done").classList.toggle("fail",!d.sent);
 $("status").textContent=d.sent?t.st_ok:(CONFIG.formEndpoint?t.st_fail:t.st);var a=$("acts");a.innerHTML="";
 if(CONFIG.whatsapp){var w=document.createElement("a");w.className="btn btn-blue";w.target="_blank";w.rel="noopener";w.href="https://wa.me/"+CONFIG.whatsapp+"?text="+encodeURIComponent(msg);w.textContent=t.wa_btn;a.append(w)}
 if(CONFIG.email){var m=document.createElement("a");m.className="btn btn-ghost";m.style.cssText="color:var(--blue);border-color:var(--blue)";m.href="mailto:"+CONFIG.email+"?subject="+encodeURIComponent("Reservation: "+d.name)+"&body="+encodeURIComponent(msg);m.textContent=t.mail_btn;a.append(m)}
 if(!CONFIG.whatsapp&&!CONFIG.email){var n=document.createElement("small");n.textContent=t.st0;a.append(n)}
 $("f").style.display="none";$("done").style.display="block";$("done").scrollIntoView({behavior:"smooth",block:"center"});
}
