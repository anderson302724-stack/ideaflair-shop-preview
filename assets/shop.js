(function(){
var toast=document.getElementById('toast'),t;
function say(m){toast.textContent=m;toast.classList.add('show');clearTimeout(t);t=setTimeout(function(){toast.classList.remove('show')},3200)}
document.addEventListener('click',function(e){
 var b=e.target.closest('.buy,.soon');
 if(b){say(b.classList.contains('soon')?b.dataset.name+' is coming soon. Sample only.':'Preview only: checkout is not connected yet ('+b.dataset.name+').');return}
 var f=e.target.closest('.tabs button');
 if(f){var v=f.dataset.f;f.parentNode.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===f?'true':'false')});
  document.querySelectorAll('.shop .card').forEach(function(c){c.hidden=!(v==='all'||c.dataset.type===v)})}
});
})();
