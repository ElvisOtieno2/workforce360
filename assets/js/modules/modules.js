(function () {
  const $ = W360;

  function save(d) {
    $.storage.set(d);
    $.notify("Changes saved");
    render();
  }

  function head(title, subtitle, button) {
    return '<div class="page-head"><div><h1>' + $.escape(title) + '</h1><p>' + $.escape(subtitle) + '</p></div>' + (button || "") + "</div>";
  }

  function modal(title, body, action) {
    action = action || "Save";
    return '<div class="modal-backdrop open"><div class="modal"><div class="modal-head"><h3>' + $.escape(title) + '</h3><button class="btn btn-secondary" data-close-modal>Close</button></div><div class="modal-body">' + body + '</div><div class="modal-foot"><button class="btn btn-secondary" data-close-modal>Cancel</button><button class="btn btn-primary" id="modalSave">' + $.escape(action) + '</button></div></div></div>';
  }

  function closeModal() {
    document.querySelectorAll(".modal-backdrop").forEach(function (e) { e.remove(); });
  }

  function render() {
    var host = document.getElementById("moduleContent");
    if (host && Modules[host.dataset.module]) Modules[host.dataset.module]();
  }

  function bindModals() {
    document.querySelectorAll("[data-close-modal]").forEach(function (button) {
      button.addEventListener("click", closeModal);
    });
  }

  var Modules = {
    dashboard: function () {
      var d = $.storage.get();
      var active = d.employees.filter(function (e) { return e.status === "Active"; }).length;
      var pending = d.leaveRequests.filter(function (l) { return l.status === "Pending"; }).length;
      var payroll = d.payroll.filter(function (p) { return p.status === "Paid"; }).reduce(function (sum, p) { return sum + p.gross; }, 0);
      document.getElementById("moduleContent").innerHTML =
        head("Good morning, Administrator", "Here is what is happening across your organization") +
        '<div class="stats-grid">' +
        [["Total employees", d.employees.length, "+4.2% this month"], ["Active employees", active, "96% of workforce"], ["On leave", d.employees.filter(function (e) { return e.status === "On leave"; }).length, "Current leave"], ["Open vacancies", d.vacancies.filter(function (v) { return v.status === "Published"; }).length, "Across all departments"], ["Monthly payroll", $.money(payroll), "Paid payroll"]].map(function (x) {
          return '<div class="stat-card"><div class="label">' + x[0] + '</div><div class="value">' + x[1] + '</div><div class="trend">' + x[2] + '</div></div>';
        }).join("") + "</div>" +
        '<div class="grid-2"><div class="panel"><div class="panel-head"><h3>Employee growth</h3><span class="badge">2026</span></div><div class="panel-body"><div class="chart-bars">' +
        [18,22,21,28,26,33,38,42,41,46,49,50].map(function (v) { return '<div class="bar" style="height:' + (v * 3) + 'px"></div>'; }).join("") +
        '</div><div class="chart-labels">' + ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"].map(function (v) { return "<span>" + v + "</span>"; }).join("") + "</div></div></div>" +
        '<div class="panel"><div class="panel-head"><h3>Workforce distribution</h3></div><div class="panel-body"><div class="donut"></div>' +
        d.departments.slice(0, 4).map(function (dep) { return '<div class="list-row"><span>' + $.escape(dep.name) + '</span><b>' + d.employees.filter(function (e) { return e.departmentId === dep.id; }).length + '</b></div>'; }).join("") + "</div></div></div>" +
        '<div class="grid-3"><div class="panel"><div class="panel-head"><h3>Pending approvals</h3><span class="badge amber">' + pending + '</span></div><div class="panel-body">' +
        d.leaveRequests.filter(function (l) { return l.status === "Pending"; }).slice(0, 5).map(function (l) {
          var e = d.employees.find(function (x) { return x.id === l.employeeId; }) || {};
          return '<div class="list-row"><div class="person"><div class="avatar">' + $.util.initials(e) + '</div><div><b>' + $.escape((e.firstName || "") + " " + (e.lastName || "")) + "</b><br><small>" + $.escape(l.type) + "</small></div></div>" + $.util.badge(l.status) + "</div>";
        }).join("") + '</div></div><div class="panel"><div class="panel-head"><h3>Recent employees</h3></div><div class="panel-body">' +
        d.employees.slice(-5).reverse().map(function (e) { return '<div class="list-row"><div class="person"><div class="avatar">' + $.util.initials(e) + '</div><div><b>' + $.escape(e.firstName + " " + e.lastName) + "</b><br><small>" + $.escape(e.jobTitle) + "</small></div></div><small>" + $.util.date(e.employmentDate) + "</small></div>"; }).join("") +
        '</div></div><div class="panel"><div class="panel-head"><h3>Upcoming contracts</h3></div><div class="panel-body">' +
        d.employees.slice(0, 5).map(function (e) { return '<div class="list-row"><b>' + $.escape(e.firstName + " " + e.lastName) + "</b><small>" + $.util.date(e.contractEnd) + "</small></div>"; }).join("") + "</div></div></div>";
    },

    employees: function () {
      var d = $.storage.get();
      var host = document.getElementById("moduleContent");
      host.innerHTML = head("Employees", "Manage employee records", '<button class="btn btn-primary" id="addEmployee">+ Add employee</button>') +
        '<div class="panel"><div class="panel-head"><div class="toolbar"><input class="search" id="employeeSearch" placeholder="Search employees"></div><select id="departmentFilter" style="width:180px;margin:0"><option value="">All departments</option>' +
        d.departments.map(function (x) { return '<option value="' + x.id + '">' + $.escape(x.name) + "</option>"; }).join("") + "</select></div><div id='employeeTable'></div></div>";

      function draw(query, department) {
        var list = d.employees.filter(function (e) {
          var haystack = (e.firstName + " " + e.lastName + " " + e.jobTitle).toLowerCase();
          return haystack.includes((query || "").toLowerCase()) && (!department || e.departmentId === department);
        });
        document.getElementById("employeeTable").innerHTML = $.util.table(
          ["Employee","Department","Job title","Employment","Status","Actions"],
          list.map(function (e) {
            var dep = d.departments.find(function (x) { return x.id === e.departmentId; });
            return ['<div class="person"><div class="avatar">' + $.util.initials(e) + '</div><div><b>' + $.escape(e.firstName + " " + e.lastName) + "</b><br><small>" + $.escape(e.id) + "</small></div></div>",
              $.escape(dep ? dep.name : "-"), $.escape(e.jobTitle), $.escape(e.employmentType), $.util.badge(e.status),
              '<button class="btn btn-secondary" data-view="' + e.id + '">View</button> <button class="btn btn-danger" data-delete="' + e.id + '">Delete</button>'];
          })
        );
        document.querySelectorAll("[data-delete]").forEach(function (button) {
          button.onclick = function () {
            if (!confirm("Archive this employee record?")) return;
            d.employees = d.employees.filter(function (e) { return e.id !== button.dataset.delete; });
            save(d);
          };
        });
        document.querySelectorAll("[data-view]").forEach(function (button) {
          button.onclick = function () {
            var e = d.employees.find(function (x) { return x.id === button.dataset.view; });
            var dep = d.departments.find(function (x) { return x.id === e.departmentId; });
            document.body.insertAdjacentHTML("beforeend", modal("Employee profile",
              '<div class="profile-header"><div class="avatar">' + $.util.initials(e) + '</div><div><h2>' + $.escape(e.firstName + " " + e.lastName) + "</h2><p>" + $.escape(e.jobTitle) + "</p></div></div>" +
              '<div class="form-grid"><label>Employee ID<input value="' + $.escape(e.id) + '" readonly></label><label>Department<input value="' + $.escape(dep ? dep.name : "-") + '" readonly></label><label>Email<input value="' + $.escape(e.email || "-") + '" readonly></label><label>Basic salary<input value="' + $.escape($.money(e.basicSalary)) + '" readonly></label></div>', "Close"));
            bindModals();
            document.getElementById("modalSave").onclick = closeModal;
          };
        });
      }

      draw("", "");
      document.getElementById("employeeSearch").oninput = function (e) { draw(e.target.value, document.getElementById("departmentFilter").value); };
      document.getElementById("departmentFilter").onchange = function (e) { draw(document.getElementById("employeeSearch").value, e.target.value); };
      document.getElementById("addEmployee").onclick = function () {
        document.body.insertAdjacentHTML("beforeend", modal("Add employee",
          '<form id="employeeForm" class="form-grid"><label>First name<input name="firstName" required></label><label>Last name<input name="lastName" required></label><label>Email<input name="email" type="email" required></label><label>Phone<input name="phone"></label><label>Department<select name="departmentId">' +
          d.departments.map(function (x) { return '<option value="' + x.id + '">' + $.escape(x.name) + "</option>"; }).join("") +
          '</select></label><label>Job title<input name="jobTitle" required></label><label>Basic salary<input name="basicSalary" type="number" value="50000"></label><label>Status<select name="status"><option>Active</option><option>Probation</option><option>On leave</option></select></label></form>'
        ));
        bindModals();
        document.getElementById("modalSave").onclick = function () {
          var form = document.getElementById("employeeForm");
          if (!form.checkValidity()) { form.reportValidity(); return; }
          var fd = new FormData(form);
          d.employees.push({
            id: "EMP-" + String(d.employees.length + 1).padStart(4, "0"),
            firstName: fd.get("firstName"), lastName: fd.get("lastName"), email: fd.get("email"), phone: fd.get("phone"),
            departmentId: fd.get("departmentId"), jobTitle: fd.get("jobTitle"), basicSalary: Number(fd.get("basicSalary")),
            status: fd.get("status"), gender: "Not specified", employmentType: "Permanent",
            employmentDate: new Date().toISOString().slice(0, 10), contractEnd: "2027-12-31", nationality: "Kenyan"
          });
          closeModal();
          save(d);
        };
      };
    },

    departments: function () {
      var d = $.storage.get();
      document.getElementById("moduleContent").innerHTML = head("Departments", "Department structure and budgets", '<button class="btn btn-primary" id="addDepartment">+ Add department</button>') +
        '<div class="panel">' + $.util.table(["Department","Description","Employees","Budget","Status","Actions"],
          d.departments.map(function (dep) {
            return ["<b>" + $.escape(dep.name) + "</b><br><small>" + $.escape(dep.code) + "</small>", $.escape(dep.description || ""),
              d.employees.filter(function (e) { return e.departmentId === dep.id; }).length, $.money(dep.budget), $.util.badge(dep.status), "-"];
          })) + "</div>";
      document.getElementById("addDepartment").onclick = function () {
        document.body.insertAdjacentHTML("beforeend", modal("Add department",
          '<form id="deptForm" class="form-grid"><label class="wide">Department name<input name="name" required></label><label>Code<input name="code" required></label><label>Budget<input name="budget" type="number" required></label><label class="wide">Description<textarea name="description"></textarea></label></form>'));
        bindModals();
        document.getElementById("modalSave").onclick = function () {
          var form = document.getElementById("deptForm"), fd = new FormData(form);
          if (!form.checkValidity()) { form.reportValidity(); return; }
          d.departments.push({ id: "dept-" + Date.now(), name: fd.get("name"), code: fd.get("code"), budget: Number(fd.get("budget")), description: fd.get("description"), status: "Active" });
          closeModal(); save(d);
        };
      };
    },

    recruitment: function () {
      var d = $.storage.get();
      document.getElementById("moduleContent").innerHTML = head("Recruitment", "Vacancies and applicant tracking", '<button class="btn btn-primary" id="addVacancy">+ Add vacancy</button>') +
        '<div class="stats-grid">' +
        [["Open vacancies", d.vacancies.filter(function (v) { return v.status === "Published"; }).length], ["Applicants", d.applicants.length], ["Shortlisted", d.applicants.filter(function (a) { return ["Shortlisted","Interview Scheduled","Interviewed"].includes(a.stage); }).length], ["Offers", d.applicants.filter(function (a) { return a.stage === "Offer Sent"; }).length], ["Hired", d.applicants.filter(function (a) { return a.stage === "Hired"; }).length]]
        .map(function (x) { return '<div class="stat-card"><div class="label">' + x[0] + '</div><div class="value">' + x[1] + '</div></div>'; }).join("") + "</div>" +
        '<div class="panel">' + $.util.table(["Position","Department","Openings","Deadline","Status","Action"],
          d.vacancies.map(function (v) {
            var dep = d.departments.find(function (x) { return x.id === v.departmentId; });
            return [$.escape(v.title), $.escape(dep ? dep.name : "-"), v.openings, $.util.date(v.deadline), $.util.badge(v.status), '<button class="btn btn-secondary" data-vacancy="' + v.id + '">Applicants</button>'];
          })) + "</div>";

      document.querySelectorAll("[data-vacancy]").forEach(function (button) {
        button.onclick = function () {
          var vacancy = d.vacancies.find(function (v) { return v.id === button.dataset.vacancy; });
          var apps = d.applicants.filter(function (a) { return a.positionId === vacancy.id; });
          document.body.insertAdjacentHTML("beforeend", modal(vacancy.title,
            $.util.table(["Applicant","Stage","Applied","Update"],
              apps.map(function (a) {
                return [$.escape(a.name), $.util.badge(a.stage), $.util.date(a.appliedDate),
                  '<select data-applicant="' + a.id + '"><option>Applied</option><option>Under Review</option><option>Shortlisted</option><option>Interview Scheduled</option><option>Interviewed</option><option>Selected</option><option>Offer Sent</option><option>Hired</option><option>Rejected</option></select>'];
              })), "Close"));
          bindModals();
          document.getElementById("modalSave").onclick = closeModal;
          document.querySelectorAll("[data-applicant]").forEach(function (select) {
            var applicant = d.applicants.find(function (a) { return a.id === select.dataset.applicant; });
            select.value = applicant.stage;
            select.onchange = function () {
              applicant.stage = select.value;
              if (select.value === "Hired" && !d.employees.some(function (e) { return e.email === applicant.email; })) {
                d.employees.push({ id: "EMP-" + String(d.employees.length + 1).padStart(4, "0"), firstName: applicant.name.split(" ")[0], lastName: applicant.name.split(" ").slice(1).join(" "), email: applicant.email, phone: applicant.phone, departmentId: vacancy.departmentId, jobTitle: vacancy.title, basicSalary: vacancy.salaryMin || 50000, status: "Probation", employmentType: "Permanent", employmentDate: new Date().toISOString().slice(0, 10), nationality: "Kenyan" });
              }
              closeModal(); save(d);
            };
          });
        };
      });

      document.getElementById("addVacancy").onclick = function () {
        document.body.insertAdjacentHTML("beforeend", modal("Create vacancy",
          '<form id="vacancyForm" class="form-grid"><label class="wide">Job title<input name="title" required></label><label>Department<select name="departmentId">' + d.departments.map(function (x) { return '<option value="' + x.id + '">' + $.escape(x.name) + "</option>"; }).join("") + '</select></label><label>Openings<input name="openings" type="number" value="1"></label><label>Minimum salary<input name="salaryMin" type="number"></label><label>Deadline<input name="deadline" type="date"></label><label class="wide">Requirements<textarea name="requirements"></textarea></label></form>'));
        bindModals();
        document.getElementById("modalSave").onclick = function () {
          var form = document.getElementById("vacancyForm"), fd = new FormData(form);
          if (!form.checkValidity()) { form.reportValidity(); return; }
          d.vacancies.push({ id: "VAC-" + Date.now(), title: fd.get("title"), departmentId: fd.get("departmentId"), openings: Number(fd.get("openings")), salaryMin: Number(fd.get("salaryMin")), deadline: fd.get("deadline"), requirements: fd.get("requirements"), status: "Published" });
          closeModal(); save(d);
        };
      };
    },

    applicants: function () {
      var d = $.storage.get();
      document.getElementById("moduleContent").innerHTML = head("Applicants", "Review and manage candidate applications") +
        '<div class="panel">' + $.util.table(["Applicant","Email","Position","Qualifications","Stage","Action"],
          d.applicants.map(function (a) {
            var vacancy = d.vacancies.find(function (v) { return v.id === a.positionId; });
            return [$.escape(a.name), $.escape(a.email), $.escape(vacancy ? vacancy.title : "-"), $.escape(a.qualifications), $.util.badge(a.stage),
              '<select data-applicant-stage="' + a.id + '"><option>Applied</option><option>Under Review</option><option>Shortlisted</option><option>Interview Scheduled</option><option>Interviewed</option><option>Selected</option><option>Offer Sent</option><option>Hired</option><option>Rejected</option></select>'];
          })) + "</div>";
      document.querySelectorAll("[data-applicant-stage]").forEach(function (select) {
        var applicant = d.applicants.find(function (a) { return a.id === select.dataset.applicantStage; });
        select.value = applicant.stage;
        select.onchange = function () { applicant.stage = select.value; save(d); };
      });
    },

    leave: function () {
      var d = $.storage.get();
      document.getElementById("moduleContent").innerHTML = head("Leave management", "Approvals, balances and absences", '<button class="btn btn-primary" id="newLeave">+ Add request</button>') +
        '<div class="stats-grid">' +
        [["Pending", d.leaveRequests.filter(function (l) { return l.status === "Pending"; }).length], ["Approved", d.leaveRequests.filter(function (l) { return l.status === "Approved"; }).length], ["Rejected", d.leaveRequests.filter(function (l) { return l.status === "Rejected"; }).length], ["Leave types", d.leaveTypes.length], ["Public holidays", d.settings.publicHolidays.length]]
        .map(function (x) { return '<div class="stat-card"><div class="label">' + x[0] + '</div><div class="value">' + x[1] + '</div></div>'; }).join("") + "</div>" +
        '<div class="panel">' + $.util.table(["Employee","Type","Dates","Duration","Status","Action"],
          d.leaveRequests.map(function (l) {
            var e = d.employees.find(function (x) { return x.id === l.employeeId; });
            var days = Math.max(1, Math.round((new Date(l.end) - new Date(l.start)) / 86400000) + 1);
            var action = l.status === "Pending" ? '<button class="btn btn-primary" data-leave="' + l.id + '" data-status="Approved">Approve</button> <button class="btn btn-danger" data-leave="' + l.id + '" data-status="Rejected">Reject</button>' : "-";
            return [$.escape(e ? e.firstName + " " + e.lastName : "-"), $.escape(l.type), $.util.date(l.start) + " – " + $.util.date(l.end), days + " days", $.util.badge(l.status), action];
          })) + "</div>";
      document.querySelectorAll("[data-leave]").forEach(function (button) {
        button.onclick = function () {
          d.leaveRequests.find(function (l) { return l.id === button.dataset.leave; }).status = button.dataset.status;
          save(d);
        };
      });
      document.getElementById("newLeave").onclick = function () {
        document.body.insertAdjacentHTML("beforeend", modal("Leave request",
          '<form id="leaveForm" class="form-grid"><label>Employee<select name="employeeId">' + d.employees.map(function (e) { return '<option value="' + e.id + '">' + $.escape(e.firstName + " " + e.lastName) + "</option>"; }).join("") + '</select></label><label>Leave type<select name="type">' + d.leaveTypes.map(function (t) { return "<option>" + $.escape(t) + "</option>"; }).join("") + '</select></label><label>Start date<input name="start" type="date" required></label><label>End date<input name="end" type="date" required></label><label class="wide">Reason<textarea name="reason"></textarea></label></form>'));
        bindModals();
        document.getElementById("modalSave").onclick = function () {
          var form = document.getElementById("leaveForm"), fd = new FormData(form);
          d.leaveRequests.push({ id: "LV-" + Date.now(), employeeId: fd.get("employeeId"), type: fd.get("type"), start: fd.get("start"), end: fd.get("end"), reason: fd.get("reason"), status: "Pending", comments: "" });
          closeModal(); save(d);
        };
      };
    },

    payroll: function () {
      var d = $.storage.get();
      var periods = [...new Set(d.payroll.map(function (p) { return p.period; }))];
      document.getElementById("moduleContent").innerHTML = head("Payroll", "Process monthly payroll and payslips", '<button class="btn btn-secondary" id="approvePayroll">Approve period</button> <button class="btn btn-primary" id="processPayroll">Process payroll</button>') +
        '<div class="toolbar"><select id="periodFilter" style="width:180px">' + periods.map(function (p) { return "<option>" + p + "</option>"; }).join("") + '</select><button class="btn btn-secondary" id="exportPayroll">Export CSV</button></div><div class="stats-grid" id="payrollStats"></div><div class="panel" id="payrollTable"></div>';

      function draw(period) {
        var list = d.payroll.filter(function (p) { return p.period === period; });
        var gross = list.reduce(function (s, p) { return s + p.gross; }, 0);
        var deductions = list.reduce(function (s, p) { return s + p.deductions; }, 0);
        var net = list.reduce(function (s, p) { return s + p.net; }, 0);
        document.getElementById("payrollStats").innerHTML = [["Gross pay", $.money(gross)], ["Deductions", $.money(deductions)], ["Net pay", $.money(net)], ["Employees", list.length], ["Status", list.every(function (p) { return p.status === "Paid"; }) ? "Paid" : "Pending Approval"]].map(function (x) { return '<div class="stat-card"><div class="label">' + x[0] + '</div><div class="value">' + x[1] + '</div></div>'; }).join("");
        document.getElementById("payrollTable").innerHTML = $.util.table(["Employee","Period","Gross","Deductions","Net","Status","Actions"],
          list.slice(0, 30).map(function (p) {
            var e = d.employees.find(function (x) { return x.id === p.employeeId; });
            var action = p.status === "Pending Approval"
              ? '<button class="btn btn-primary" data-approve-payroll="' + p.id + '">Approve</button>'
              : p.status === "Approved"
                ? '<button class="btn btn-secondary" data-mark-paid="' + p.id + '">Mark paid</button>'
                : "";
            return [$.escape(e ? e.firstName + " " + e.lastName : "-"), p.period, $.money(p.gross), $.money(p.deductions), $.money(p.net), $.util.badge(p.status), '<button class="btn btn-secondary" data-payslip="' + p.id + '">Print payslip</button> ' + action];
          }));
        document.querySelectorAll("[data-approve-payroll]").forEach(function (button) {
          button.onclick = function () {
            var entry = d.payroll.find(function (p) { return p.id === button.dataset.approvePayroll; });
            if (!entry || entry.status !== "Pending Approval") return;
            entry.status = "Approved";
            save(d);
          };
        });
        document.querySelectorAll("[data-mark-paid]").forEach(function (button) {
          button.onclick = function () {
            var entry = d.payroll.find(function (p) { return p.id === button.dataset.markPaid; });
            if (!entry || entry.status !== "Approved") return;
            entry.status = "Paid";
            save(d);
          };
        });
        document.querySelectorAll("[data-payslip]").forEach(function (button) {
          button.onclick = function () {
            var entry = d.payroll.find(function (p) { return p.id === button.dataset.payslip; });
            var employee = d.employees.find(function (e) { return e.id === entry.employeeId; });
            var printWindow = window.open("", "_blank", "width=800,height=700");
            if (!printWindow) {
              $.notify("Allow pop-ups to print the payslip");
              return;
            }
            printWindow.document.write("<!doctype html><title>Payslip</title><h1>" + $.escape(d.settings.organization) + "</h1><h2>Payslip · " + $.escape(entry.period) + "</h2><p>" + $.escape(employee.firstName + " " + employee.lastName) + " · " + $.escape(employee.id) + "</p><table border='1' cellpadding='8'><tr><td>Gross pay</td><td>" + $.escape($.money(entry.gross)) + "</td></tr><tr><td>Deductions</td><td>" + $.escape($.money(entry.deductions)) + "</td></tr><tr><td><b>Net pay</b></td><td><b>" + $.escape($.money(entry.net)) + "</b></td></tr></table><button onclick='window.print()'>Print</button>");
            printWindow.document.close();
          };
        });
      }
      draw(periods[periods.length - 1]);
      document.getElementById("periodFilter").onchange = function (e) { draw(e.target.value); };
      document.getElementById("processPayroll").onclick = function () {
        var period = "2027-01";
        if (d.payroll.some(function (p) { return p.period === period; })) { $.notify("This payroll period already exists"); return; }
        d.employees.filter(function (e) { return e.status === "Active" || e.status === "Probation"; }).forEach(function (e) {
          var gross = e.basicSalary + 5000;
          var deduction = Math.round(gross * 0.185);
          d.payroll.push({ id: "PAY-" + Date.now() + "-" + e.id, employeeId: e.id, period: period, gross: gross, deductions: deduction, net: gross - deduction, status: "Pending Approval" });
        });
        save(d);
      };
      document.getElementById("approvePayroll").onclick = function () {
        var period = document.getElementById("periodFilter").value;
        var list = d.payroll.filter(function (p) { return p.period === period && p.status === "Pending Approval"; });
        if (!list.length) { $.notify("No pending payroll entries"); return; }
        list.forEach(function (p) { p.status = "Approved"; });
        save(d);
      };
      document.getElementById("exportPayroll").onclick = function () {
        var period = document.getElementById("periodFilter").value;
        var csv = "Employee,Period,Gross,Deductions,Net,Status\n" + d.payroll.filter(function (p) { return p.period === period; }).map(function (p) {
          var e = d.employees.find(function (x) { return x.id === p.employeeId; });
          return [(e ? e.firstName + " " + e.lastName : "-"), p.period, p.gross, p.deductions, p.net, p.status].join(",");
        }).join("\n");
        var a = document.createElement("a");
        a.href = "data:text/csv;charset=utf-8," + encodeURIComponent(csv);
        a.download = "payroll-" + period + ".csv";
        a.click();
      };
    },
    "payroll-processing": function () { Modules.payroll(); },
    payslips: function () { Modules.payroll(); },

    attendance: function () {
      var d = $.storage.get();
      document.getElementById("moduleContent").innerHTML = head("Attendance", "Daily attendance and working hours", '<button class="btn btn-primary" id="clockIn">Clock in</button>') +
        '<div class="stats-grid">' +
        [["Present", d.attendance.filter(function (a) { return a.status === "Present"; }).length], ["Late", d.attendance.filter(function (a) { return a.status === "Late"; }).length], ["Absent", d.attendance.filter(function (a) { return a.status === "Absent"; }).length], ["Average hours", "8.1"], ["Overtime", "42 hrs"]]
        .map(function (x) { return '<div class="stat-card"><div class="label">' + x[0] + '</div><div class="value">' + x[1] + '</div></div>'; }).join("") + "</div>" +
        '<div class="panel">' + $.util.table(["Employee","Date","Clock in","Clock out","Hours","Status"], d.attendance.slice(-30).map(function (a) {
          var e = d.employees.find(function (x) { return x.id === a.employeeId; });
          return [$.escape(e ? e.firstName + " " + e.lastName : "-"), $.util.date(a.date), a.clockIn, a.clockOut, a.hours + " hrs", $.util.badge(a.status)];
        })) + "</div>";
      document.getElementById("clockIn").onclick = function () {
        var u = $.auth.session(), now = new Date();
        d.attendance.push({ id: "ATT-" + Date.now(), employeeId: u.employeeId, date: now.toISOString().slice(0, 10), clockIn: now.toTimeString().slice(0, 5), clockOut: "-", status: "Present", hours: "-" });
        save(d);
      };
    },

    performance: function () {
      var d = $.storage.get();
      document.getElementById("moduleContent").innerHTML = head("Performance", "Review cycles and employee ratings") +
        '<div class="panel">' + $.util.table(["Employee","Cycle","Rating","Self assessment","Status","Action"],
          d.performance.map(function (p) {
            var e = d.employees.find(function (x) { return x.id === p.employeeId; });
            return [$.escape(e ? e.firstName + " " + e.lastName : "-"), p.cycle, p.rating + "/5", $.escape(p.selfAssessment), $.util.badge(p.status), '<button class="btn btn-secondary" data-review="' + p.id + '">Complete</button>'];
          })) + "</div>";
      document.querySelectorAll("[data-review]").forEach(function (button) {
        button.onclick = function () { d.performance.find(function (p) { return p.id === button.dataset.review; }).status = "Completed"; save(d); };
      });
    },

    training: function () {
      var d = $.storage.get();
      document.getElementById("moduleContent").innerHTML = head("Training & development", "Programs and employee enrollment", '<button class="btn btn-primary" id="newTraining">+ New program</button>') +
        '<div class="grid-3">' + d.training.map(function (t) {
          return '<div class="panel"><div class="panel-head"><h3>' + $.escape(t.title) + "</h3>" + $.util.badge(t.status) + '</div><div class="panel-body"><p class="muted">' + $.escape(t.category) + "</p><b>" + $.util.date(t.date) + "</b><div class='list-row'><span>" + t.enrolled.length + " enrolled</span><b>" + $.money(t.cost) + "</b></div></div></div>";
        }).join("") + "</div>";
      document.getElementById("newTraining").onclick = function () {
        document.body.insertAdjacentHTML("beforeend", modal("Create training",
          '<form id="trainingForm" class="form-grid"><label class="wide">Program title<input name="title" required></label><label>Category<select name="category"><option>Technical</option><option>Leadership</option><option>Compliance</option><option>Professional Development</option></select></label><label>Date<input name="date" type="date"></label><label>Cost<input name="cost" type="number"></label></form>'));
        bindModals();
        document.getElementById("modalSave").onclick = function () {
          var fd = new FormData(document.getElementById("trainingForm"));
          d.training.push({ id: "TRN-" + Date.now(), title: fd.get("title"), category: fd.get("category"), date: fd.get("date"), cost: Number(fd.get("cost")), status: "Open", enrolled: [] });
          closeModal(); save(d);
        };
      };
    },

    documents: function () {
      var d = $.storage.get();
      document.getElementById("moduleContent").innerHTML = head("Documents", "Employee documents and records", '<button class="btn btn-primary" id="uploadDoc">+ Upload document</button>') +
        '<div class="panel">' + $.util.table(["Document","Employee","Type","Date","Action"], d.documents.map(function (x) {
          var e = d.employees.find(function (y) { return y.id === x.employeeId; });
          return [$.escape(x.name), $.escape(e ? e.firstName + " " + e.lastName : "-"), $.escape(x.type), $.util.date(x.date), '<button class="btn btn-secondary">Preview</button>'];
        })) + "</div>";
      document.getElementById("uploadDoc").onclick = function () {
        document.body.insertAdjacentHTML("beforeend", modal("Upload document",
          '<form id="docForm" class="form-grid"><label class="wide">File name<input name="name" required></label><label>Document type<select name="type"><option>Contract</option><option>CV</option><option>Certificate</option><option>Payslip</option></select></label><label>Employee<select name="employeeId">' + d.employees.map(function (e) { return '<option value="' + e.id + '">' + $.escape(e.firstName + " " + e.lastName) + "</option>"; }).join("") + "</select></label></form>"));
        bindModals();
        document.getElementById("modalSave").onclick = function () {
          var fd = new FormData(document.getElementById("docForm"));
          d.documents.push({ id: "DOC-" + Date.now(), name: fd.get("name"), type: fd.get("type"), employeeId: fd.get("employeeId"), date: new Date().toISOString().slice(0, 10) });
          closeModal(); save(d);
        };
      };
    },

    announcements: function () {
      var d = $.storage.get();
      document.getElementById("moduleContent").innerHTML = head("Announcements", "Company communication and notifications", '<button class="btn btn-primary" id="newAnnouncement">+ Publish</button>') +
        '<div class="grid-2">' + d.announcements.map(function (a) {
          return '<div class="panel"><div class="panel-head"><h3>' + $.escape(a.title) + "</h3>" + $.util.badge(a.category) + '</div><div class="panel-body"><p>' + $.escape(a.message) + '</p><small class="muted">' + $.util.date(a.date) + " · " + $.escape(a.audience) + "</small></div></div>";
        }).join("") + "</div>";
      document.getElementById("newAnnouncement").onclick = function () {
        document.body.insertAdjacentHTML("beforeend", modal("Publish announcement",
          '<form id="annForm" class="form-grid"><label class="wide">Title<input name="title" required></label><label>Category<select name="category"><option>Company</option><option>HR Policy</option><option>Payroll</option><option>Public Holiday</option></select></label><label>Audience<select name="audience"><option>All employees</option><option>Managers</option><option>HR team</option></select></label><label class="wide">Message<textarea name="message" required></textarea></label></form>'));
        bindModals();
        document.getElementById("modalSave").onclick = function () {
          var fd = new FormData(document.getElementById("annForm"));
          d.announcements.unshift({ id: "ANN-" + Date.now(), title: fd.get("title"), category: fd.get("category"), audience: fd.get("audience"), message: fd.get("message"), date: new Date().toISOString().slice(0, 10) });
          closeModal(); save(d);
        };
      };
    },

    reports: function () {
      var d = $.storage.get();
      document.getElementById("moduleContent").innerHTML = head("Reports & analytics", "Workforce and business reports", '<button class="btn btn-secondary" id="printReport">Print report</button>') +
        '<div class="grid-2"><div class="panel"><div class="panel-head"><h3>Headcount by department</h3></div><div class="panel-body">' +
        d.departments.map(function (dep) { return '<div class="list-row"><span>' + $.escape(dep.name) + "</span><b>" + d.employees.filter(function (e) { return e.departmentId === dep.id; }).length + "</b></div>"; }).join("") +
        '</div></div><div class="panel"><div class="panel-head"><h3>Headcount trend</h3></div><div class="panel-body"><div class="chart-bars">' +
        [18,24,29,32,38,41,44,47,50].map(function (v) { return '<div class="bar" style="height:' + (v * 3) + 'px"></div>'; }).join("") + "</div></div></div></div>";
      document.getElementById("printReport").onclick = function () { window.print(); };
    },

    users: function () {
      var d = $.storage.get();
      document.getElementById("moduleContent").innerHTML = head("Users & permissions", "Role-based application accounts") +
        '<div class="panel">' + $.util.table(["User","Email","Role","Status","Employee"], d.users.map(function (u) {
          return [$.escape(u.name), $.escape(u.email), $.escape(u.role), $.util.badge(u.active ? "Active" : "Inactive"), $.escape(u.employeeId || "-")];
        })) + "</div>";
    },

    settings: function () {
      var d = $.storage.get(), s = d.settings;
      document.getElementById("moduleContent").innerHTML = head("System settings", "Organization and payroll configuration") +
        '<div class="panel"><div class="panel-body"><form id="settingsForm" class="form-grid"><label>Organization name<input name="organization" value="' + $.escape(s.organization) + '"></label><label>Currency<input name="currency" value="' + $.escape(s.currency) + '"></label><label>Business address<input name="address" value="' + $.escape(s.address) + '"></label><label>Contact email<input name="email" value="' + $.escape(s.email) + '"></label><label>PAYE example rate<input name="payeRate" type="number" step=".01" value="' + s.statutory.payeRate + '"></label><label>NSSF monthly amount<input name="nssf" type="number" value="' + s.statutory.nssf + '"></label></form><p class="muted">Statutory values are configurable demonstration defaults and require Kenyan legal/payroll verification.</p><button class="btn btn-primary" id="saveSettings">Save settings</button></div></div>';
      document.getElementById("saveSettings").onclick = function () {
        var fd = new FormData(document.getElementById("settingsForm"));
        s.organization = fd.get("organization"); s.currency = fd.get("currency"); s.address = fd.get("address"); s.email = fd.get("email");
        s.statutory.payeRate = Number(fd.get("payeRate")); s.statutory.nssf = Number(fd.get("nssf"));
        save(d);
      };
    },

    "employee-dashboard": function () {
      var d = $.storage.get(), u = $.auth.session(), e = d.employees.find(function (x) { return x.id === u.employeeId; }) || d.employees[0];
      var leaves = d.leaveRequests.filter(function (l) { return l.employeeId === e.id; });
      var pays = d.payroll.filter(function (p) { return p.employeeId === e.id; }), latest = pays[pays.length - 1];
      document.getElementById("moduleContent").innerHTML = head("Good morning, " + e.firstName, "Welcome to your employee workspace") +
        '<div class="stats-grid">' +
        [["Leave balance","18 days"], ["Pending leave", leaves.filter(function (l) { return l.status === "Pending"; }).length], ["Latest payslip", latest ? $.money(latest.net) : "-"], ["Attendance", d.attendance.filter(function (a) { return a.employeeId === e.id && a.status === "Present"; }).length + " present"], ["Training", d.training.filter(function (t) { return t.enrolled.includes(e.id); }).length]]
        .map(function (x) { return '<div class="stat-card"><div class="label">' + x[0] + '</div><div class="value">' + x[1] + '</div></div>'; }).join("") + "</div>" +
        '<div class="grid-2"><div class="panel"><div class="panel-head"><h3>My profile</h3></div><div class="panel-body"><div class="profile-header"><div class="avatar">' + $.util.initials(e) + "</div><div><b>" + $.escape(e.firstName + " " + e.lastName) + "</b><br><small>" + $.escape(e.jobTitle) + "</small></div></div></div></div>" +
        '<div class="panel"><div class="panel-head"><h3>Announcements</h3></div><div class="panel-body">' + d.announcements.slice(0, 4).map(function (a) { return '<div class="list-row"><div><b>' + $.escape(a.title) + "</b><br><small>" + $.escape(a.message) + "</small></div>" + $.util.badge(a.category) + "</div>"; }).join("") + "</div></div></div>";
    },

    profile: function () {
      var d = $.storage.get(), u = $.auth.session(), e = d.employees.find(function (x) { return x.id === u.employeeId; }) || d.employees[0], dep = d.departments.find(function (x) { return x.id === e.departmentId; });
      document.getElementById("moduleContent").innerHTML = head("My profile", "Personal and employment information") +
        '<div class="profile-header"><div class="avatar">' + $.util.initials(e) + "</div><div><h2>" + $.escape(e.firstName + " " + e.lastName) + "</h2><p>" + $.escape(e.jobTitle) + "</p></div></div>" +
        '<div class="panel"><div class="panel-body form-grid"><label>Employee ID<input value="' + e.id + '" readonly></label><label>Email<input value="' + $.escape(e.email || u.email) + '" readonly></label><label>Phone<input value="' + $.escape(e.phone || "-") + '" readonly></label><label>Department<input value="' + $.escape(dep ? dep.name : "-") + '" readonly></label><label>Nationality<input value="' + $.escape(e.nationality || "Kenyan") + '" readonly></label><label>Employment date<input value="' + $.escape(e.employmentDate || "-") + '" readonly></label></div></div>';
    },

    "employee-leave": function () { Modules.leave(); },
    "employee-payslips": function () { Modules.payroll(); },
    "employee-attendance": function () { Modules.attendance(); },
    "employee-performance": function () { Modules.performance(); },
    "employee-training": function () { Modules.training(); },
    "employee-documents": function () { Modules.documents(); },
    "employee-announcements": function () { Modules.announcements(); }
  };

  window.W360Modules = Modules;
  Modules["employee-payslips"] = function () {
    var d = $.storage.get();
    var user = $.auth.session();
    var employee = d.employees.find(function (e) { return e.id === user.employeeId; });
    var payslips = d.payroll.filter(function (p) {
      return p.employeeId === user.employeeId && (p.status === "Approved" || p.status === "Paid");
    });
    document.getElementById("moduleContent").innerHTML = head("My payslips", "Approved payslips available for your account") +
      '<div class="panel">' + $.util.table(["Period","Gross","Deductions","Net","Status","Payslip"], payslips.map(function (p) {
        return [p.period, $.money(p.gross), $.money(p.deductions), $.money(p.net), $.util.badge(p.status), '<button class="btn btn-secondary" data-my-payslip="' + p.id + '">View payslip</button>'];
      })) + "</div>";
    document.querySelectorAll("[data-my-payslip]").forEach(function (button) {
      button.onclick = function () {
        var entry = payslips.find(function (p) { return p.id === button.dataset.myPayslip; });
        var printWindow = window.open("", "_blank", "width=800,height=700");
        if (!printWindow) { $.notify("Allow pop-ups to view the payslip"); return; }
        printWindow.document.write("<!doctype html><title>Payslip</title><h1>" + $.escape(d.settings.organization) + "</h1><h2>Payslip · " + $.escape(entry.period) + "</h2><p>" + $.escape(employee.firstName + " " + employee.lastName) + " · " + $.escape(employee.id) + "</p><table border='1' cellpadding='8'><tr><td>Gross pay</td><td>" + $.escape($.money(entry.gross)) + "</td></tr><tr><td>Deductions</td><td>" + $.escape($.money(entry.deductions)) + "</td></tr><tr><td>Net pay</td><td>" + $.escape($.money(entry.net)) + "</td></tr></table><button onclick='window.print()'>Print</button>");
        printWindow.document.close();
      };
    });
  };
  document.addEventListener("DOMContentLoaded", function () {
    var host = document.getElementById("moduleContent");
    if (host && Modules[host.dataset.module]) Modules[host.dataset.module]();
  });
})();
