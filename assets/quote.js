(function(){
"use strict";
var CFG=window.IDEAFLAIR_FORMS||{};
var gate=document.getElementById("gate"),flow=document.getElementById("flow"),res=document.getElementById("qresult");
var gateform=document.getElementById("gateform"),form=document.getElementById("qform");
var steps=[].slice.call(form.querySelectorAll(".qstep")),i=0;
var prog=document.getElementById("qprog"),back=document.getElementById("qback"),next=document.getElementById("qnext");
var dry=document.getElementById("drynote"),gatePassed=false; if(!CFG.endpoint && dry) dry.hidden=false; 
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function val(n){var e=form.querySelector('input[name="'+n+'"]:checked');return e?e.value:""}
function vals(n){return [].slice.call(form.querySelectorAll('input[name="'+n+'"]:checked')).map(function(e){return e.value})}
function labels(n){return [].slice.call(form.querySelectorAll('input[name="'+n+'"]:checked')).map(function(e){return e.nextElementSibling.textContent})}
function setErr(el,input,msg){el.textContent=msg;[].concat(input).forEach(function(x){if(x){if(msg)x.setAttribute("aria-invalid","true");else x.removeAttribute("aria-invalid")}})}
function readGate(){var n=document.getElementById("qname"),m=document.getElementById("qemail"),c=document.getElementById("qconsent");
 var name=n&&n.value?n.value.trim():"",email=m&&m.value?m.value.trim():"",consent=!!(c&&c.checked);
 var emailOk=/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);
 return {n:n,m:m,c:c,name:name,email:email,consent:consent,emailOk:emailOk,ok:!!(name&&emailOk&&consent)}}
function bounceToGate(msg){var g=readGate(),err=document.getElementById("gateerr");
 res.hidden=true;flow.hidden=true;gate.hidden=false;next.disabled=false;if(next)next.textContent="See my quote";
 if(!g.name){setErr(err,[g.n],msg||"Please enter your name.");if(g.n)g.n.focus()}
 else if(!g.emailOk){setErr(err,[g.n,g.m],msg||"Please enter a valid email address.");if(g.n)g.n.removeAttribute("aria-invalid");if(g.m)g.m.focus()}
 else if(!g.consent){setErr(err,[g.m,g.c],msg||"Please tick the box so we can email you the quote.");if(g.m)g.m.removeAttribute("aria-invalid");if(g.c)g.c.focus()}
 else{setErr(err,[g.n,g.m,g.c],msg||"");var h=document.getElementById("gh");if(h){h.setAttribute("tabindex","-1");h.focus()}}}
function show(){steps.forEach(function(s,k){s.hidden=k!==i});prog.textContent="Question "+(i+1)+" of "+steps.length;back.hidden=i===0;
 next.textContent=i===steps.length-1?"See my quote":"Next";var lg=steps[i].querySelector("legend");lg.setAttribute("tabindex","-1");lg.focus({preventScroll:false});document.getElementById("qerr").textContent=""}
/* Quote logic uses ONLY existing draft prices from the site. Plus/Office/Partner have no public price. */
function compute(){
 var a=val("a"),logo=val("logo"),B=vals("b"),C=vals("c"),d=vals("d"),plan=val("plan");
 var bigPrint=B.indexOf("store")>-1||B.indexOf("truck")>-1,hand=C.indexOf("handbook")>-1,D=d.length>0||bigPrint||hand,t=B.length+C.length;
 var pkg,size,note="";
 var REF="Starting-at price is for the Website size. Print and paperwork extras are confirmed in your final quote.";
 function refresh(){size=(C.length>=1||t>=6)?"Whole Business":(B.length>=1?"Website & Print":"Website");return {name:"Refresh",link:"../websites/refresh/",price:"Starting at $2,495",sub:REF}}
 function custom(starter){size=(D||t>=9)?"Full":(t>=3?"Medium":"Small");return {name:"Custom Build",link:"../websites/custom-build/",price:starter?"Starting at $3,995":"Starting at $3,595",sub:starter?"for a new business":"to redo an existing business"}}
 if(a==="ready"){
  if(logo==="no"||D){ if(logo==="yes"){pkg=refresh();note="You want something simple, but your list points to Refresh rather than a ready-made design."}
   else{pkg=custom(true);note="A new logo or a bigger build points to Custom Build rather than a ready-made design."}}
  else{pkg={name:"Ready-Made",link:"../websites/ready-made/",price:"Starting at $1,095"};size="Pick 1 of 4 designs";if(B.indexOf("flyer")>-1)note="Add the optional Print Starter: a business card and flyer to match your design. Ask for that price in your final quote."}
 } else if(a==="refresh"){pkg=refresh()}
 else if(a==="custom-starter"){pkg=custom(true)} else {pkg=custom(false)}
 var lvl=null,pprice="",psub="";
 if(plan==="few"){lvl="Basic";pprice="Starting at $199/mo"}
 else if(plan==="month"){lvl="Plus"}else if(plan==="office"){lvl="Office"}else if(plan==="week"){lvl="Partner"}
 if(lvl&&lvl!=="Basic"){pprice="Pricing on request";psub="The price for this level is confirmed in your final quote."}
 return {pkg:pkg,size:size,note:note,lvl:lvl,pprice:pprice,psub:psub}
}
function summaryText(r,name,email){
 var L=["Ideaflair quote","For: "+name+" <"+email+">","",
  "Website package: "+r.pkg.name+(r.pkg.name!=="Ready-Made"?" · "+r.size:"")+" · "+r.pkg.price+(r.pkg.sub?" ("+r.pkg.sub+")":""),
  r.lvl?("Monthly help: Peace of Mind Plan · "+r.lvl+" · "+r.pprice):"Monthly help: none",
  "","Your answers:",
  "- Starting point: "+labels("a").join(", "),"- Keep logo: "+labels("logo").join(", "),
  "- Print/signs: "+(labels("b").join("; ")||"none"),"- Office paperwork: "+(labels("c").join("; ")||"none"),
  "- Bigger: "+(labels("d").join("; ")||"none"),"- Monthly help: "+labels("plan").join(", "),"",
  "Your exact price is confirmed before you commit."];
 return L.join("\n")}
function payload(r,name,email){return {name:name,email:email,consent:"yes",_subject:"New Ideaflair quote request",_gotcha:gateform.elements["_gotcha"].value,
 page:location.pathname,type:"Quote",package:r.pkg.name,size:r.size,package_price:r.pkg.price,plan_level:r.lvl||"none",plan_price:r.pprice||"",
 answers:{start:val("a"),logo:val("logo"),print:vals("b"),office:vals("c"),bigger:vals("d"),monthly:val("plan")},quote_text:summaryText(r,name,email)}}
function send(p){
 if(!CFG.endpoint) return Promise.resolve("dry");
 if(CFG.format==="form"){var fd=new URLSearchParams();Object.keys(p).forEach(function(k){fd.append(k,typeof p[k]==="object"?JSON.stringify(p[k]):String(p[k]))});
  return fetch(CFG.endpoint,{method:"POST",mode:"no-cors",body:fd}).then(function(){return "sent"}).catch(function(){return "fail"})}
 return fetch(CFG.endpoint,{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify(p)})
  .then(function(x){return x.ok?"sent":"fail"}).catch(function(){return "fail"})}
function render(r,state,name,email){
 if(!gatePassed||!readGate().ok){bounceToGate();return}
 var booking=CFG.bookingUrl||"../contact/";
 var h='<div class="qbox" style="max-width:none"><p class="kicker">Your quote</p><h2 id="qrh" tabindex="-1">Here’s your tailored quote</h2>';
 if(state==="sent")h+=CFG.autoEmail?'<p class="sent">We’ve emailed this quote to '+esc(email)+'. If it doesn’t show up in a few minutes, check your spam folder.</p>':'<p class="sent">We got your request. We’ll email your quote to '+esc(email)+' within one business day. Your quote is also below.</p>';
 else if(state==="dry")h+='<p class="sent warn">Draft preview: this is where we confirm your request was received for '+esc(email)+'. Nothing was sent.</p>';
 else h+='<p class="sent warn">We couldn’t email this quote just now. Your quote is below, so you can take a screenshot, or <a href="'+esc(booking)+'">book a call</a> and we’ll send it.</p>';
 h+='<p>Hi '+esc(name)+'. Based on what you told us, here is the starting package that fits. Prices are starting-at amounts and may change. Your exact price is confirmed before you commit.</p><div class="pkgs3">';
 h+='<article class="pkgc"><p class="kicker">Website package</p><h3>'+esc(r.pkg.name)+(r.pkg.name!=="Ready-Made"?" · "+esc(r.size):"")+'</h3>';
 if(r.pkg.name==="Ready-Made")h+='<p>'+esc(r.size)+'. We add your logo, photos, colors and words.</p>';
 h+='<p class="pricetag"><b>'+esc(r.pkg.price)+'</b>'+(r.pkg.sub?'<span>'+esc(r.pkg.sub)+'</span>':'')+'</p>';
 if(r.note)h+='<p>'+esc(r.note)+'</p>';
 h+='<details class="more"><summary>What’s included</summary><p>See the '+esc(r.pkg.name)+' page for the full list. Your exact contents are confirmed in the final quote.</p></details>';
 h+='<p><a class="btn btn-ghost btn-sm" href="'+esc(r.pkg.link)+'">See '+esc(r.pkg.name)+'</a></p></article>';
 h+='<article class="pkgc"><p class="kicker">Monthly help</p><h3>'+(r.lvl?"Peace of Mind Plan · "+esc(r.lvl):"No monthly plan")+'</h3>';
 if(r.lvl){h+='<p class="pricetag"><b>'+esc(r.pprice)+'</b>'+(r.psub?'<span>'+esc(r.psub)+'</span>':'')+'</p><details class="more"><summary>Your monthly report would include</summary><ul class="checks"><li>Your visitors and calls or leads</li><li>Your Google ranking and search clicks</li><li>What we fixed or updated this month</li></ul></details>'}
 else h+='<p>That’s fine. Your finished website is yours either way, and you can add the plan later.</p>';
 h+='<p><a class="btn btn-ghost btn-sm" href="../peace-of-mind-plan/">See the plan</a></p></article></div>';
 h+='<details class="more"><summary>Your answers</summary><ul><li>Starting point: '+esc(labels("a").join(", "))+'</li><li>Keep logo: '+esc(labels("logo").join(", "))+'</li><li>Print and signs: '+esc(labels("b").join("; ")||"none")+'</li><li>Office paperwork: '+esc(labels("c").join("; ")||"none")+'</li><li>Bigger: '+esc(labels("d").join("; ")||"none")+'</li><li>Monthly help: '+esc(labels("plan").join(", "))+'</li></ul></details>';
 h+='<p class="small">DIY templates keep their listed prices in the <a href="../shop/">shop</a>. This quote is for a done-for-you package.</p>';
 h+='<div class="qact"><a class="btn btn-primary" id="bookcall" href="'+esc(booking)+'">Book a call</a><button class="btn btn-ghost" type="button" id="qagain">Start over</button></div>';
 if(!CFG.bookingUrl)h+='<p class="small">Booking calendar coming soon. For now, “Book a call” opens the contact page.</p>';
 h+='</div>';
 res.innerHTML=h;res.hidden=false;flow.hidden=true;gate.hidden=true;document.getElementById("qrh").focus();
 document.getElementById("qagain").onclick=function(){form.reset();gateform.reset();i=0;gatePassed=false;res.hidden=true;flow.hidden=true;gate.hidden=false;document.getElementById("gh").setAttribute("tabindex","-1");document.getElementById("gh").focus()}}
gateform.addEventListener("submit",function(e){e.preventDefault();
 var g=readGate();
 if(!g.ok){bounceToGate();return}
 setErr(document.getElementById("gateerr"),[g.n,g.m,g.c],"");
 gatePassed=true;gate.hidden=true;flow.hidden=false;i=0;show()});
form.addEventListener("submit",function(e){e.preventDefault();
 var s=steps[i],err=document.getElementById("qerr");
 if(s.dataset.required==="1"&&!s.querySelector("input:checked")){err.textContent="Please pick one option to continue.";s.querySelector("input").focus();return}
 if(i<steps.length-1){i++;show();return}
 var g=readGate();
 if(!gatePassed||!g.ok){bounceToGate("Please enter your name, a valid email, and tick the box so we can email you the quote. We’ll show your starting price after that.");return}
 var r=compute();
 next.disabled=true;next.textContent="Preparing your quote…";
 send(payload(r,g.name,g.email)).then(function(state){next.disabled=false;var g2=readGate();if(!gatePassed||!g2.ok){bounceToGate();return}render(r,state,g2.name,g2.email)})});
back.addEventListener("click",function(){if(i>0){i--;show()}});
})();
