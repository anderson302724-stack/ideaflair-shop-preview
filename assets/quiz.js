(function(){
var form=document.getElementById('qform');if(!form)return;
var steps=[].slice.call(form.querySelectorAll('.qstep')),i=0,prog=document.getElementById('qprog'),res=document.getElementById('qresult'),next=document.getElementById('qnext'),back=document.getElementById('qback');
function val(n){var e=form.querySelector('input[name="'+n+'"]:checked');return e?e.value:''}
function vals(n){return [].slice.call(form.querySelectorAll('input[name="'+n+'"]:checked')).map(function(e){return e.value})}
function active(){var a=val('a');return steps.filter(function(s){var k=s.dataset.key;return k!=='ready'||a==='ready'})}
function show(){var list=active();steps.forEach(function(s){s.hidden=true});var s=list[i];s.hidden=false;
 prog.textContent='Question '+(i+1)+' of '+list.length;back.hidden=i===0;next.textContent=i===list.length-1?'See my suggestion':'Next';
 var h=s.querySelector('h2');h.setAttribute('tabindex','-1');h.focus({preventScroll:true})}
function compute(){
 var a=val('a'),B=vals('b').length,C=vals('c').length,bigPrint=vals('b').indexOf('store')>-1||vals('b').indexOf('truck')>-1,hand=vals('c').indexOf('handbook')>-1,d=vals('d');
 var D=d.length>0||bigPrint||hand,pkg,size,note='';
 function custom(kind){var t=B+C;kind=kind||'custom-redesign';
  size=(D||t>=9)?'Full':(t>=3?'Medium':'Small');return {name:'Custom Build',link:'websites/custom-build/',price:'Starting at '+(kind==='custom-starter'?'$3,995':'$3,595'),kindLabel:kind==='custom-starter'?'for a new business':'to redo an existing business'}}
 function refresh(){size=(C>=1||B+C>=6)?'Whole Business':(B>=1?'Website & Print':'Website');return {name:'Refresh',link:'websites/refresh/',price:'Starting at $2,495'}}
 if(a==='ready'){var logo=val('logo'),cu=val('custom');
  if(cu==='custom'||logo==='no'||D){ if(logo==='yes'){pkg=refresh();note='You like your logo but want a custom design, so Refresh fits better than a ready-made design.'}else{pkg=custom('custom-starter');note='You want a custom design or a new logo, so Custom Build fits better than a ready-made design.'}}
  else{pkg={name:'Ready-Made',link:'websites/ready-made/',price:'Starting at $1,095'};size='Pick 1 of 4 designs';if(vals('b').indexOf('flyer')>-1)note='Add the optional Print Starter: a business card and flyer to match your design.'}}
 else if(a==='refresh'){pkg=refresh()}
 else{pkg=custom(a)}
 var plan=val('plan'),lvl;
 if(plan==='none')lvl=null;else if(plan==='few')lvl='Basic';else if(plan==='month')lvl='Plus';else if(plan==='office')lvl='Office';else if(plan==='week')lvl='Partner';
 else{lvl=(size==='Full'||size==='Whole Business')?'Office':(size==='Medium'||size==='Website & Print')?'Plus':'Basic'}
 if(plan==='none')lvl=null;
 return {pkg:pkg,size:size,note:note,lvl:lvl,plan:plan}}
function render(r){
 var base=document.body.dataset.root||'';
 var h='<h2 tabindex="-1" id="qrh">Your suggested package</h2><div class="pkgc"><p class="kicker">Suggested for you</p><h3>'+r.pkg.name+(r.pkg.name!=='Ready-Made'?' · '+r.size:'')+'</h3>';
 if(r.pkg.name==='Ready-Made')h+='<p>'+r.size+'. We add your logo, photos, colors and words.</p>';
 h+='<p class="pricetag"><span class="draftprice">Draft pricing</span><b>'+r.pkg.price+'</b>'+(r.pkg.kindLabel?'<span>'+r.pkg.kindLabel+'</span>':'')+'</p>';
 if(r.note)h+='<p>'+r.note+'</p>';
 h+='<p class="small">Your exact price comes with your quote, based on what you picked.</p></div>';
 h+='<div class="pkgc"><p class="kicker">Monthly help</p><h3>'+(r.lvl?'Peace of Mind Plan · '+r.lvl:'No monthly plan')+'</h3><p>'+(r.lvl?'We keep your website running, safe and up to date. The plan starts at $199 a month (draft pricing). Ask for the price of this level in your quote.':'That’s fine. Your finished website is yours either way, and you can add the plan later.')+'</p></div>';
 h+='<p><a class="btn btn-primary" href="'+document.getElementById('qform').dataset.contact+'">Book a call</a> <a class="btn btn-ghost" href="'+r.pkg.link.replace(/^/,document.getElementById('qform').dataset.base)+'">See '+r.pkg.name+'</a> <button class="btn btn-ghost" type="button" id="qagain">Start over</button></p><p class="small">Design preview. Nothing was sent or saved.</p>';
 res.innerHTML=h;res.hidden=false;form.hidden=true;prog.hidden=true;document.getElementById('qrh').focus();
 document.getElementById('qagain').onclick=function(){form.reset();i=0;res.hidden=true;form.hidden=false;prog.hidden=false;show()}}
next.onclick=function(){var list=active(),s=list[i];
 if(s.dataset.key==='a'&&!val('a')){prog.textContent='Please pick one option to continue.';return}
 if(i<list.length-1){i++;show()}else{render(compute())}};
back.onclick=function(){if(i>0){i--;show()}};
show();
})();
