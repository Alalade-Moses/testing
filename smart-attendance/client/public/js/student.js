if(!$utils.getAuth() || $utils.getAuth().user.role !== 'student'){
  window.location.href = '/';
}

function logout(){ localStorage.removeItem('auth'); window.location.href = '/'; }

const videoElem = document.getElementById('video');
const scanMsg = document.getElementById('scanMsg');
const historyDiv = document.getElementById('history');

async function loadHistory(){
  const records = await $utils.api('/student/history');
  historyDiv.innerHTML = records.map(r=>`<div>${r.classroom.name} - ${new Date(r.session.createdAt).toLocaleString()}</div>`).join('') || 'No records';
}

async function startScanner(){
  const qrScanner = new QrScanner(videoElem, async (result) => {
    try {
      const data = JSON.parse(result.data || result);
      const resp = await $utils.api('/student/scan', { method:'POST', body: JSON.stringify({ token: data.token })});
      scanMsg.textContent = 'Attendance marked';
      await loadHistory();
    } catch(err){
      scanMsg.textContent = err.message;
    }
  }, { highlightScanRegion: true });
  await qrScanner.start();
}

loadHistory();
startScanner();

