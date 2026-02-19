// ================= REGISTER =================
function register() {
  const user = {
    name: document.getElementById("name").value,
    email: document.getElementById("email").value,
    password: document.getElementById("password").value,
    role: document.getElementById("role").value
  };

  if (!user.name || !user.email || !user.password) {
    alert("Please fill all fields!");
    return;
  }

  if (localStorage.getItem(user.email)) {
    alert("User already exists!");
    return;
  }

  localStorage.setItem(user.email, JSON.stringify(user));
  alert("Registered Successfully!");
  window.location.href = "login.html";
}

// ================= LOGIN =================
function login() {
  const email = document.getElementById("loginEmail").value;
  const password = document.getElementById("loginPassword").value;

  const user = JSON.parse(localStorage.getItem(email));

  if (user && user.password === password) {
    localStorage.setItem("loggedInUser", JSON.stringify(user));
    window.location.href = "dashboard.html";
  } else {
    alert("Invalid Credentials!");
  }
}

// ================= LOGOUT =================
function logout() {
  localStorage.removeItem("loggedInUser");
  window.location.href = "index.html";
}

// ================= PAGE LOAD =================
window.onload = function () {
  const user = JSON.parse(localStorage.getItem("loggedInUser"));
  const publicPages = ["index.html", "login.html", "register.html"];
  const currentPage = window.location.pathname.split("/").pop();

  if (!user && !publicPages.includes(currentPage)) {
    window.location.href = "login.html";
    return;
  }

  if (!user) return;

  // Role Based Navbar
  if (document.getElementById("jobSeekerNav") && document.getElementById("employerNav")) {
    if (user.role === "Job Seeker") {
      document.getElementById("jobSeekerNav").style.display = "inline";
      document.getElementById("employerNav").style.display = "none";
      document.getElementById("employerNav2").style.display = "none";
      document.getElementById("employerNav3").style.display = "none";
    } else {
      document.getElementById("jobSeekerNav").style.display = "none";
      document.getElementById("employerNav").style.display = "inline";
      document.getElementById("employerNav2").style.display = "inline";
      document.getElementById("employerNav3").style.display = "inline";
    }
  }

  loadJobs();
  loadApplications();
  loadProfile();
  loadManageJobs();
  loadApplicants();
  loadDashboardStats();
};

// ================= POST JOB =================
function postJob() {
  const jobs = JSON.parse(localStorage.getItem("jobs")) || [];
  const title = document.getElementById("jobTitle").value;
  const company = document.getElementById("company").value;
  const location = document.getElementById("location").value;

  if (!title || !company || !location) {
    alert("Please fill all fields!");
    return;
  }

  const newJob = { id: Date.now(), title, company, location };
  jobs.push(newJob);
  localStorage.setItem("jobs", JSON.stringify(jobs));
  alert("Job Posted Successfully!");
  window.location.reload();
}

// ================= LOAD JOBS =================
function loadJobs() {
  const jobList = document.getElementById("jobList");
  if (!jobList) return;

  const jobs = JSON.parse(localStorage.getItem("jobs")) || [];
  jobList.innerHTML = "";

  jobs.forEach(job => {
    jobList.innerHTML += `
      <div class="card">
        <h3>${job.title}</h3>
        <p><strong>Company:</strong> ${job.company}</p>
        <p><strong>Location:</strong> ${job.location}</p>
        <button onclick="applyJob(${job.id})">Apply Now</button>
      </div>
    `;
  });
}

// ================= APPLY JOB =================
function applyJob(jobId) {
  const user = JSON.parse(localStorage.getItem("loggedInUser"));
  if (!user) {
    alert("Please login first!");
    window.location.href = "login.html";
    return;
  }

  const applications = JSON.parse(localStorage.getItem("applications")) || [];

  if (applications.some(app => app.jobId === jobId && app.applicant === user.email)) {
    alert("You already applied for this job!");
    return;
  }

  applications.push({ jobId: jobId, applicant: user.email });
  localStorage.setItem("applications", JSON.stringify(applications));
  alert("Applied Successfully!");
}

// ================= LOAD APPLICATIONS =================
function loadApplications() {
  const applicationList = document.getElementById("applicationList");
  if (!applicationList) return;

  const user = JSON.parse(localStorage.getItem("loggedInUser"));
  const jobs = JSON.parse(localStorage.getItem("jobs")) || [];
  const applications = JSON.parse(localStorage.getItem("applications")) || [];

  applicationList.innerHTML = "";

  applications
    .filter(app => app.applicant === user.email)
    .forEach(app => {
      const job = jobs.find(j => j.id === app.jobId);
      if (job) {
        applicationList.innerHTML += `
          <div class="card">
            <h3>${job.title}</h3>
            <p><strong>Company:</strong> ${job.company}</p>
            <p><strong>Location:</strong> ${job.location}</p>
            <span style="color:green;">Applied</span>
          </div>
        `;
      }
    });
}

// ================= PROFILE =================
function loadProfile() {
  const profileInfo = document.getElementById("profileInfo");
  if (!profileInfo) return;

  const user = JSON.parse(localStorage.getItem("loggedInUser"));
  profileInfo.innerHTML = `
    <div class="card">
      <h3>${user.name}</h3>
      <p><strong>Email:</strong> ${user.email}</p>
      <p><strong>Role:</strong> ${user.role}</p>
    </div>
  `;
}

// ================= MANAGE JOBS =================
function loadManageJobs() {
  const manageJobList = document.getElementById("manageJobList");
  if (!manageJobList) return;

  const jobs = JSON.parse(localStorage.getItem("jobs")) || [];
  manageJobList.innerHTML = "";

  jobs.forEach(job => {
    manageJobList.innerHTML += `
      <div class="card">
        <h3>${job.title}</h3>
        <p><strong>Company:</strong> ${job.company}</p>
        <p><strong>Location:</strong> ${job.location}</p>
      </div>
    `;
  });
}

// ================= APPLICANTS =================
function loadApplicants() {
  const applicantList = document.getElementById("applicantList");
  if (!applicantList) return;

  const applications = JSON.parse(localStorage.getItem("applications")) || [];
  const jobs = JSON.parse(localStorage.getItem("jobs")) || [];

  applicantList.innerHTML = "";

  applications.forEach(app => {
    const job = jobs.find(j => j.id === app.jobId);
    if (job) {
      applicantList.innerHTML += `
        <div class="card">
          <h4>Job: ${job.title}</h4>
          <p>Applicant: ${app.applicant}</p>
        </div>
      `;
    }
  });
}

// ================= DASHBOARD STATS =================
function loadDashboardStats() {
  const jobs = JSON.parse(localStorage.getItem("jobs")) || [];
  const applications = JSON.parse(localStorage.getItem("applications")) || [];

  const jobCount = document.getElementById("jobCount");
  const applicationCount = document.getElementById("applicationCount");

  if (jobCount) jobCount.innerText = jobs.length;
  if (applicationCount) applicationCount.innerText = applications.length;
}
