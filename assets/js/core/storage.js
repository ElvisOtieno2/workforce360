window.W360 = window.W360 || {};
(function(){
  const KEY='workforce360.data.v1';
  const $=W360;
  const names=['James','Mary','David','Sarah','John','Mercy','Peter','Faith','Michael','Lucy','Brian','Esther','Daniel','Rose','Samuel','Grace','Kevin','Alice','Joseph','Diana','Paul','Lilian','Mark','Catherine','Eric','Janet','Dennis','Caroline','Victor','Rebecca','Collins','Joy','George','Ruth','Kenneth','Ann','Anthony','Patricia','Charles','Susan','Isaac','Emily','Francis','Winnie','Felix','Nancy','Robert','Elizabeth','Simon','Monica'];
  const surnames=['Kamau','Otieno','Mwangi','Njeri','Kiptoo','Wambui','Ochieng','Muthoni','Maina','Atieno','Mutua','Cherono','Njoki','Kariuki','Omondi','Wanjiku','Mbugua','Achieng','Ndungu','Chebet'];
  const departments=[
    ['Human Resources','HR',1200000],['Finance and Accounting','FIN',1800000],['Information Technology','IT',2400000],
    ['Sales and Marketing','SM',1600000],['Operations','OPS',2200000],['Administration','ADM',900000],
    ['Customer Support','CS',1100000],['Procurement','PRO',1000000],['Legal','LEG',800000],['Research and Development','RND',2000000]
  ];
  function uid(p){return p+'-'+Math.random().toString(36).slice(2,8);}
  function seed(){
    const depts=departments.map((d,i)=>({id:'dept-'+i,name:d[0],code:d[1],budget:d[2],status:'Active',description:d[0]+' department',head:i===0?'Mary Njeri':null}));
    const employees=[];
    for(let i=0;i<50;i++){
      const first=names[i], last=surnames[i%surnames.length], dept=i%depts.length;
      employees.push({id:'EMP-'+String(i+1).padStart(4,'0'),firstName:first,middleName:i%4?'':names[(i+7)%names.length],lastName:last,dob:'199'+(i%8)+'-'+String(i%12+1).padStart(2,'0')+'-'+String(i%27+1).padStart(2,'0'),gender:i%3?'Female':'Male',nationalId:''+(20000000+i),maritalStatus:i%4?'Married':'Single',nationality:'Kenyan',phone:'+254 7'+String(10000000+i).slice(-8),email:(first+'.'+last).toLowerCase()+'@workforce360.ke',address:'Nairobi, Kenya',departmentId:depts[dept].id,jobTitle:['HR Officer','Accountant','Software Engineer','Sales Executive','Operations Analyst','Administrator','Support Specialist','Buyer','Legal Counsel','Research Analyst'][dept],employmentType:i%5===0?'Contract':'Permanent',employmentDate:'202'+(i%4)+'-'+String(i%12+1).padStart(2,'0')+'-01',contractStart:'202'+(i%4)+'-01-01',contractEnd:'2027-12-31',managerId:i===0?'EMP-0001':'EMP-'+String((i%8)+1).padStart(4,'0'),location:'Nairobi',status:i%17===0?'On leave':i%23===0?'Probation':'Active',basicSalary:45000+(dept*8500)+(i%5*3000),bank:'KCB',account:'11'+String(i+100000).padStart(8,'0'),emergencyContact:'+254 700 '+String(100000+i)});
    }
    const vacancies=[];
    for(let i=0;i<10;i++) vacancies.push({id:uid('VAC'),title:['HR Business Partner','Senior Accountant','Frontend Developer','Account Executive','Operations Supervisor','Executive Assistant','Support Team Lead','Procurement Officer','Corporate Counsel','Data Scientist'][i],departmentId:depts[i].id,status:i<7?'Published':'Closed',openings:i%3+1,deadline:'2027-03-'+String(i+10).padStart(2,'0'),salaryMin:80000+i*5000,salaryMax:150000+i*8000,description:'Lead and deliver strategic work for the organization.',requirements:'Relevant degree and 3+ years experience.'});
    const applicants=[];
    const stages=['Applied','Under Review','Shortlisted','Interview Scheduled','Interviewed','Selected','Offer Sent','Rejected'];
    for(let i=0;i<20;i++) applicants.push({id:uid('APP'),name:names[i]+' '+surnames[i%surnames.length],email:(names[i]+'.'+i+'@example.com').toLowerCase(),phone:'+254 711 '+String(100000+i),positionId:vacancies[i%vacancies.length].id,qualifications:i%2?'Bachelor of Commerce':'Bachelor of Science',experience:(i%8+1)+' years',stage:stages[i%stages.length],appliedDate:'2026-'+String(i%8+1).padStart(2,'0')+'-'+String(i%25+1).padStart(2,'0'),notes:''});
    const leaveTypes=['Annual Leave','Sick Leave','Maternity Leave','Paternity Leave','Compassionate Leave','Unpaid Leave','Study Leave'];
    const leaves=[];
    for(let i=0;i<15;i++){const s=i%2===0?'2026-12-'+String(i+5).padStart(2,'0'):'2027-01-'+String(i+1).padStart(2,'0');leaves.push({id:uid('LV'),employeeId:employees[i].id,type:leaveTypes[i%leaveTypes.length],start:s,end:'2026-12-'+String(i+8).padStart(2,'0'),reason:'Personal and family commitments',status:i<3?'Pending':i<10?'Approved':'Rejected',comments:''});}
    const payroll=[],attendance=[],performance=[],training=[],documents=[],announcements=[];
    for(let m=0;m<3;m++){
      const period=['2026-09','2026-10','2026-11'][m];
      employees.forEach((e,i)=>{
        const gross=e.basicSalary+(i%4*2500); const deductions=Math.round(gross*.185); payroll.push({id:uid('PAY'),employeeId:e.id,period,gross,deductions,net:gross-deductions,status:m===2?'Pending Approval':'Paid',earnings:{Basic:e.basicSalary,Housing:i%3*1500,Transport:5000,Overtime:i%5*1200},deductionBreakdown:{PAYE:Math.round(gross*.11),NSSF:1080,SHIF:500,Other:deductions-1580}});
      });
    }
    for(let i=0;i<120;i++){const d=i%30+1;attendance.push({id:uid('ATT'),employeeId:employees[i%employees.length].id,date:'2026-11-'+String(d).padStart(2,'0'),clockIn:i%7===0?'09:25':'08:'+String(20+i%30).padStart(2,'0'),clockOut:'17:'+String(10+i%40).padStart(2,'0'),status:i%11===0?'Late':i%17===0?'Absent':'Present',hours:i%17===0?'0':8});
    }
    for(let i=0;i<25;i++)performance.push({id:uid('PRF'),employeeId:employees[i].id,cycle:'2026 Annual Review',period:'2026',rating:i%5+1,selfAssessment:i%3?'Submitted':'Pending',managerComments:'Demonstrates consistent contribution.',status:i%4?'Completed':'Pending'});
    for(let i=0;i<8;i++)training.push({id:uid('TRN'),title:['Workplace Safety','Leadership Essentials','Data Protection','Advanced Excel','Customer Excellence','Project Management','Anti-Fraud Awareness','Performance Coaching'][i],category:['Compliance','Leadership','Compliance','Technical','Professional Development','Technical','Compliance','Leadership'][i],date:'2026-12-'+String(i+3).padStart(2,'0'),cost:25000+i*5000,status:i<5?'Open':'Completed',enrolled:[employees[i].id,employees[i+10].id]});
    for(let i=0;i<12;i++)documents.push({id:uid('DOC'),employeeId:employees[i].id,name:['Employment Contract','National ID','Academic Certificate','CV','Appointment Letter','Payslip'][i%6]+'.pdf',type:['Contract','Identification','Certificate','CV','Appointment','Payslip'][i%6],date:'2026-'+String(i%12+1).padStart(2,'0')+'-10'});
    announcements.push({id:uid('ANN'),title:'December HR Update',category:'Company',message:'All employees should update their personal and emergency contact details.',date:'2026-12-01',audience:'All employees'});
    announcements.push({id:uid('ANN'),title:'Office Closed on 25 December',category:'Public Holiday',message:'Our offices will be closed for the public holiday.',date:'2026-12-18',audience:'All employees'});
    const users=[
      {id:'usr-admin',name:'Administrator',email:'admin@workforce360.ke',password:'admin123',role:'Super Administrator',employeeId:employees[0].id,active:true},
      {id:'usr-manager',name:'Department Manager',email:'manager@workforce360.ke',password:'manager123',role:'Department Manager',employeeId:employees[1].id,active:true},
      {id:'usr-employee',name:'Employee',email:'employee@workforce360.ke',password:'employee123',role:'Employee',employeeId:employees[2].id,active:true}
    ];
    const settings={organization:'Workforce360 Kenya',address:'Enterprise Business Park, Nairobi',phone:'+254 20 555 0100',email:'hr@workforce360.ke',currency:'KES',workingDays:['Monday','Tuesday','Wednesday','Thursday','Friday'],publicHolidays:['2026-12-25','2027-01-01'],statutory:{payeRate:.25,nssf:1080,shif:500,housingLevy:.015}};
    return {employees,depts,departments:depts,vacancies,applicants,leaveTypes,leaveRequests:leaves,leaves,payroll,attendance,performance,training,documents,announcements,users,settings};
  }
  $.storage={
    get:function(){
      let d=localStorage.getItem(KEY);
      if(!d){
        d=seed();
        localStorage.setItem(KEY,JSON.stringify(d));
        return d;
      }
      try{
        d=JSON.parse(d);
        if(!d||typeof d!=='object'||!Array.isArray(d.employees)||!Array.isArray(d.departments)){
          throw new Error('Invalid Workforce360 data');
        }
        var migrated=false;
        if(Array.isArray(d.payroll)){
          d.payroll.forEach(function(entry){
            if(entry.deductions&&typeof entry.deductions==='object'){
              entry.deductionBreakdown=entry.deductions;
              entry.deductions=Object.keys(entry.deductionBreakdown).reduce(function(total,key){
                return total+(Number(entry.deductionBreakdown[key])||0);
              },0);
              migrated=true;
            }
          });
        }
        if(Array.isArray(d.employees)&&!Array.isArray(d.leaveRequests)){
          d.leaveRequests=Array.isArray(d.leaves)?d.leaves:[];
          migrated=true;
        }
        if(migrated)localStorage.setItem(KEY,JSON.stringify(d));
        return d;
      }catch(e){
        d=seed();
        localStorage.setItem(KEY,JSON.stringify(d));
        return d;
      }
    },
    set:function(d){localStorage.setItem(KEY,JSON.stringify(d));},
    reset:function(){localStorage.removeItem(KEY);return this.get();}
  };
  $.escape=function(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);};
  $.money=function(v){return new Intl.NumberFormat('en-KE',{style:'currency',currency:'KES',maximumFractionDigits:0}).format(v||0);};
  $.id=function(p){return uid(p)};
})();
