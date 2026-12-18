(function(){
  const $=W360;
  function loadCommon(){
    const u=$.auth.require();if(!u)return;
    const employee=( $.storage.get().employees||[]).find(e=>e.id===u.employeeId)||{firstName:u.name.split(' ')[0],lastName:''};
    document.querySelectorAll('[data-user-name]').forEach(el=>el.textContent=u.name);
    document.querySelectorAll('[data-user-role]').forEach(el=>el.textContent=u.role);
    document.querySelectorAll('[data-user-initials]').forEach(el=>el.textContent=$.util.initials(employee));
  }
  document.addEventListener('DOMContentLoaded',function(){
    loadCommon();
    document.querySelectorAll('[data-action="logout"]').forEach(b=>b.addEventListener('click',()=>$.auth.logout()));
    const menu=document.querySelector('[data-action="menu"]'),sidebar=document.querySelector('.sidebar');
    if(menu&&sidebar)menu.addEventListener('click',()=>sidebar.classList.toggle('open'));
    document.querySelectorAll('.nav-link').forEach(a=>{if(location.pathname.endsWith('/'+a.dataset.page+'.html'))a.classList.add('active');});
  });
  window.W360App={init:function(){loadCommon();}};
})();
