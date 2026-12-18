(function(){
  W360.auth={
    login:function(email,password){
      const data=W360.storage.get();
      const user=(data.users||[]).find(u=>u.email.toLowerCase()===email.toLowerCase()&&u.password===password&&u.active);
      if(!user)return null;
      sessionStorage.setItem('w360.session',JSON.stringify(user));
      return user;
    },
    session:function(){try{return JSON.parse(sessionStorage.getItem('w360.session'));}catch(e){return null;}},
    require:function(){const u=this.session();if(!u){location.replace('../login.html');return null;}return u;},
    logout:function(){sessionStorage.removeItem('w360.session');location.href='../login.html';},
    isAdmin:function(){const u=this.session();return u&&u.role!=='Employee';}
  };
  document.addEventListener('DOMContentLoaded',function(){
    const form=document.getElementById('loginForm');
    if(!form)return;
    form.addEventListener('submit',function(e){
      e.preventDefault();
      const email=document.getElementById('email').value.trim();
      const password=document.getElementById('password').value;
      const user=W360.auth.login(email,password);
      if(!user){document.getElementById('loginError').textContent='Invalid email or password.';return;}
      location.href=user.role==='Employee'?'employee/dashboard.html':'admin/dashboard.html';
    });
  });
})();
