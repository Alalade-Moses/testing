if(!$utils.getAuth() || $utils.getAuth().user.role !== 'teacher'){
  window.location.href = '/';
}

function logout(){ localStorage.removeItem('auth'); window.location.href = '/'; }

const createClassForm = document.getElementById('createClassForm');
const classNameInput = document.getElementById('className');
const addStudentForm = document.getElementById('addStudentForm');
const classSelect = document.getElementById('classSelect');
const studentEmailInput = document.getElementById('studentEmail');
const classesList = document.getElementById('classesList');
const qrArea = document.getElementById('qrArea');

async function loadClasses(){
  const classes = await $utils.api('/teacher/classes');
  classSelect.innerHTML = '';
  classesList.innerHTML = '';
  for(const c of classes){
    const opt = document.createElement('option');
    opt.value = c._id; opt.textContent = `${c.name} (${c.code})`;
    classSelect.appendChild(opt);

    const div = document.createElement('div');
    div.className = 'card';
    div.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center">
      <div><strong>${c.name}</strong> - ${c.code}</div>
      <div>
        <button data-class="${c._id}" class="startSession">Start Session</button>
        <a href="http://localhost:4000/api/reports/class/${c._id}/csv" target="_blank">CSV</a>
        <a href="http://localhost:4000/api/reports/class/${c._id}/pdf" target="_blank">PDF</a>
      </div>
    </div>
    <div style="margin-top:8px">
      Students: ${c.students.map(s=>`${s.name} <${s.email}>`).join(', ') || 'None'}
    </div>`;
    classesList.appendChild(div);
  }

  document.querySelectorAll('.startSession').forEach(btn=>{
    btn.addEventListener('click', async ()=>{
      const classId = btn.getAttribute('data-class');
      const data = await $utils.api(`/teacher/classes/${classId}/sessions`, { method:'POST' });
      qrArea.innerHTML = `<img src="${data.qr}" alt="QR Code" style="width:240px;height:240px"/>\n<p>Expires at: ${new Date(data.expiresAt).toLocaleTimeString()}</p>`;
    });
  });
}

createClassForm.addEventListener('submit', async (e)=>{
  e.preventDefault();
  await $utils.api('/teacher/classes', { method:'POST', body: JSON.stringify({ name: classNameInput.value })});
  classNameInput.value = '';
  await loadClasses();
});

addStudentForm.addEventListener('submit', async (e)=>{
  e.preventDefault();
  const classId = classSelect.value;
  const email = studentEmailInput.value;
  await $utils.api(`/teacher/classes/${classId}/students`, { method:'POST', body: JSON.stringify({ email })});
  studentEmailInput.value = '';
  await loadClasses();
});

loadClasses();

