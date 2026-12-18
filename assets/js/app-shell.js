(function(){
  function pageName(){const s=location.pathname.split('/').pop().replace('.html','');return s;}
  const admin=[
    ['dashboard','▦','Overview'],['employees','♙','Employees'],['departments','◫','Departments'],['recruitment','⌕','Recruitment'],['vacancies','□','Vacancies'],['applicants','♟','Applicants'],['leave-management','◷','Leave management'],['payroll','$','Payroll'],['payroll-processing','↗','Payroll processing'],['payslips','▤','Payslips'],['attendance','◉','Attendance'],['performance','◈','Performance'],['training','◇','Training'],['documents','▧','Documents'],['announcements','◌','Announcements'],['reports','▥','Reports'],['users','♚','Users'],['settings','⚙','Settings']
  ];
  const employee=[
    ['dashboard','▦','Dashboard'],['profile','♙','My profile'],['leave','◷','Leave'],['payslips','$','Payslips'],['attendance','◉','Attendance'],['performance','◈','Performance'],['training','◇','Training'],['documents','▧','Documents'],['announcements','◌','Announcements']
  ];
  const isEmployee=location.pathname.includes('/employee/');
  const session=(function(){try{return JSON.parse(sessionStorage.getItem('w360.session'));}catch(e){return null;}})();
  let nav=isEmployee?employee:admin;
  if(!isEmployee&&session){
    if(session.role==='Department Manager'){
      nav=nav.filter(n=>['dashboard','employees','departments','leave-management','attendance','performance','training','reports'].includes(n[0]));
    }else if(session.role==='Recruiter'){
      nav=nav.filter(n=>['dashboard','recruitment','vacancies','applicants','employees','reports'].includes(n[0]));
    }else if(session.role==='Payroll Officer'){
      nav=nav.filter(n=>['dashboard','employees','payroll','payroll-processing','payslips','reports'].includes(n[0]));
    }
  }
  let links=nav.map(n=>'<a class="nav-link'+(pageName()===n[0]?' active':'')+'" data-page="'+n[0]+'" href="'+n[0]+'.html"><span class="nav-icon">'+n[1]+'</span><span>'+n[2]+'</span></a>').join('');
  const page=pageName();
  const moduleMap={leavemanagement:'leave',payrollprocessing:'payroll-processing',leave:'leave',payslips:'payroll','employee-details':'employee-details','add-employee':'add-employee'};
  const module=moduleMap[page.replace('-','')]|| (isEmployee?({'dashboard':'employee-dashboard','profile':'profile','leave':'employee-leave','payslips':'employee-payslips','attendance':'employee-attendance','performance':'employee-performance','training':'employee-training','documents':'employee-documents','announcements':'employee-announcements'}[page]||page):page);
  const shell=document.querySelector('.app-shell');
  if(shell)shell.innerHTML='<aside class="sidebar"><div class="sidebar-brand"><div class="brand-icon">W360</div><span>Workforce360</span></div><nav><div class="nav-section"><div class="nav-label">'+(isEmployee?'Employee portal':'Organization')+'</div>'+links+'</div></nav></aside><main class="main-area"><header class="topbar"><div><button class="mobile-menu" data-action="menu">☰</button></div><div class="topbar-actions"><button class="icon-button" title="Notifications">♢</button><div class="user-chip"><div class="avatar" data-user-initials>U</div><div class="user-meta"><b data-user-name>User</b><br><small data-user-role>Role</small></div></div><button class="icon-button" data-action="logout" title="Sign out">↪</button></div></header><section class="content"><div id="moduleContent" data-module="'+module+'"></div></section></main>';
})();
