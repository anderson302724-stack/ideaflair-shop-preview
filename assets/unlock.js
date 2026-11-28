(function(){
"use strict";
var CFG=window.IDEAFLAIR_FORMS||{};
var KEY="ideaflair_pricing_unlock";
var form=document.getElementById("unlockform");
if(!form) return;
var err=document.getElementById("unlockerr");
var slot=document.getElementById("unlock");
var dry=document.getElementById("unlock-drynote"); if(dry && !CFG.endpoint) dry.hidden=false;
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function openPrices(){
  document.body.classList.add("prices-open");
  var t=document.getElementById("unlock-open"); if(t) t.hidden=false;
  var f=document.getElementById("unlock-formwrap"); if(f) f.hidden=true;
  var first=document.querySelector(".if-price");
  if(first){first.setAttribute("tabindex","-1"); first.focus({preventScroll:false})}
}
function saved(){try{return JSON.parse(localStorage.getItem(KEY)||"")}catch(e){return null}}
if(saved()&&saved().email){openPrices()}
form.addEventListener("submit",function(e){
  e.preventDefault();
  var n=document.getElementById("uname"), m=document.getElementById("uemail"), c=document.getElementById("uconsent");
  var ok=/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m.value.trim());
  function set(msg,el){err.textContent=msg;[n,m,c].forEach(function(x){x.removeAttribute("aria-invalid")}); if(el){el.setAttribute("aria-invalid","true");el.focus()}}
  if(!n.value.trim()){set("Please enter your name.",n);return}
  if(!ok){set("Please enter a valid email address.",m);return}
  if(!c.checked){set("Please tick the box so we can email you about pricing.",c);return}
  set("",null);
  var payload={name:n.value.trim(),email:m.value.trim(),consent:"yes",type:"Pricing unlock",
    _subject:"Ideaflair pricing unlock",_gotcha:form.elements["_gotcha"].value,page:location.pathname,
    answers:"",package:"",plan_level:"",quote_text:""};
  var btn=document.getElementById("unlockbtn"); btn.disabled=true; btn.textContent="Just a moment…";
  function done(){
    try{localStorage.setItem(KEY,JSON.stringify({name:payload.name,email:payload.email,at:Date.now()}))}catch(e){}
    btn.disabled=false; btn.textContent="Show starting prices"; openPrices();
  }
  if(!CFG.endpoint){done();return}
  var req;
  if(CFG.format==="form"){
    var fd=new URLSearchParams(); Object.keys(payload).forEach(function(k){fd.append(k,String(payload[k]))});
    req=fetch(CFG.endpoint,{method:"POST",mode:"no-cors",body:fd});
  } else {
    req=fetch(CFG.endpoint,{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify(payload)});
  }
  req.then(function(){done()}).catch(function(){done()});
});
})();
