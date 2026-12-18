(function(){
  W360.notify=function(message){
    let el=document.createElement('div');el.className='toast';el.textContent=message;document.body.appendChild(el);
    setTimeout(()=>el.remove(),3000);
  };
})();
