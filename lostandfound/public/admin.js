// Admin panel navigation and section toggling
window.addEventListener('DOMContentLoaded',()=>{
  function showSection(id){
    document.getElementById('dashboardView').classList.add('hidden')
    document.getElementById('reportedView').classList.add('hidden')
    document.getElementById('approvedView').classList.add('hidden')
    document.getElementById('foundView').classList.add('hidden')
    document.getElementById('usersView').classList.add('hidden')
    document.getElementById(id).classList.remove('hidden')
  }
  document.getElementById('navDashboard').addEventListener('click',()=>{
    setActive('navDashboard'); showSection('dashboardView')
  })
  // Profile dropdown handling (logout)
  const profileBtn = document.getElementById('profileBtn')
  const profileMenu = document.getElementById('profileMenu')
  if (profileBtn && profileMenu) {
    profileBtn.addEventListener('click', (e) => {
      e.stopPropagation()
      profileMenu.classList.toggle('hidden')
    })
    // Logout click handler
    const logoutBtn = document.getElementById('logoutBtn')
    if (logoutBtn) {
      logoutBtn.addEventListener('click', async () => {
        try {
          await fetch('index.php?route=/api/auth/logout',{method:'POST'})
        } catch (e) {}
        // Redirect to public index or login page
        window.location.href = 'index.html'
      })
    }
    // Close menu when clicking outside
    document.addEventListener('click', (e) => { if (!profileBtn.contains(e.target) && !profileMenu.contains(e.target)) profileMenu.classList.add('hidden') })
  }
  document.getElementById('navReported').addEventListener('click',()=>{
    setActive('navReported'); showSection('reportedView')
  })
  document.getElementById('navApproved').addEventListener('click',()=>{
    setActive('navApproved'); showSection('approvedView')
  })
  document.getElementById('navFound').addEventListener('click',()=>{
    setActive('navFound'); showSection('foundView')
  })
  document.getElementById('navUsers').addEventListener('click',()=>{
    setActive('navUsers'); showSection('usersView')
  })
  function setActive(btnId){
    ['navDashboard','navReported','navApproved','navFound','navUsers'].forEach(id=>{
      document.getElementById(id).classList.remove('active')
    })
    document.getElementById(btnId).classList.add('active')
  }
})

// Helper: fetch JSON from API
async function fetchJSON(url){
  const r = await fetch('index.php?route=' + encodeURIComponent(url))
  const txt = await r.text();
  // Try to parse JSON if present
  let data = null;
  try { data = txt ? JSON.parse(txt) : null; } catch(e) { data = null; }
  if (!r.ok) {
    const errMsg = data && (data.error || data.message) ? (data.error || data.message) : ('HTTP ' + r.status + (txt ? (': ' + txt) : ''));
    throw new Error(errMsg);
  }
  return data;
}

// Load dashboard stats and render charts
let categoriesChart = null
let facultiesChart = null
async function loadDashboardStats(){
  try {
    const s = await fetchJSON('/api/admin/stats')
    document.getElementById('statUsers').textContent = s.total_users
    document.getElementById('statItems').textContent = s.total_items
    document.getElementById('statFound').textContent = s.total_found
    document.getElementById('statPending').textContent = s.pending_reports
    document.getElementById('statApproved').textContent = s.approved_reports
    document.getElementById('statDeclined').textContent = s.declined_reports

    // Categories pie
    const catLabels = s.categories.map(c => c.category || 'Other')
    const catData = s.categories.map(c => parseInt(c.count))
    const catCtx = document.getElementById('categoriesChart').getContext('2d')
    if (categoriesChart) categoriesChart.destroy()
    categoriesChart = new Chart(catCtx, {
      type: 'pie',
      data: { labels: catLabels, datasets: [{ data: catData, backgroundColor: ["#42A5F5","#66BB6A","#FFA726","#EF5350","#9575CD","#BDBDBD"] }] },
      options: { responsive: true, maintainAspectRatio: false }
    })

    // Faculties / Buildings bar
    const facLabels = s.faculties.map(f => f.faculty || 'Unknown')
    const facData = s.faculties.map(f => parseInt(f.count))
    const facCtx = document.getElementById('facultiesChart').getContext('2d')
    if (facultiesChart) facultiesChart.destroy()
    facultiesChart = new Chart(facCtx, {
      type: 'bar',
      data: { labels: facLabels, datasets: [{ label: 'Items', data: facData, backgroundColor: '#42A5F5' }] },
      options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true } } }
    })

  } catch (err) {
    console.error('Failed to load dashboard stats:', err)
  }
}

// Populate Items Approved table (status is 'lost' or 'found')
async function loadApproved(){
  const tbody = document.querySelector('#approvedTable tbody')
  tbody.innerHTML = '<tr><td colspan="7">Loading...</td></tr>'
  try {
    const items = await fetchJSON('/api/admin/items')
    // Show items that have been verified (approved) and need final classification to Lost/Found
    const approved = items.filter(it => it.status === 'verified')
    tbody.innerHTML = ''
    approved.forEach(it => {
      const tr = document.createElement('tr')
      tr.innerHTML = `
      <td><img src="${it.cover_url||'assets/noimg.png'}" style="width:48px;height:48px;object-fit:cover;border-radius:8px"></td>
      <td>${it.title}</td>
      <td>${it.category||''}</td>
      <td>${it.created_at?it.created_at.substring(0,10):''}</td>
      <td>
        <select data-id="${it.id}" class="status-select" style="padding:6px;border-radius:4px;border:1px solid #ddd">
          <option value="lost" ${it.status==='lost'?'selected':''}>Lost</option>
          <option value="found" ${it.status==='found'?'selected':''}>Found</option>
        </select>
      </td>
      <td><input type="text" class="instr-input" data-id="${it.id}" value="${it.instructions||''}" placeholder="Add instructions" style="width:100%;padding:6px;border:1px solid #ddd;border-radius:4px"></td>
      <td><button class="btn-action save-approved" data-id="${it.id}" style="padding:6px 12px;background:#0066cc;color:white;border:none;border-radius:4px;cursor:pointer">Save</button></td>
    `
      tbody.appendChild(tr)
    })
    if (approved.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:#999">No approved items yet</td></tr>'
      return
    }
  } catch (err) {
    console.error('Failed to load approved items:', err)
    tbody.innerHTML = `<tr><td colspan="7" style="color:#c00">Error loading items: ${err.message}</td></tr>`
    return
  }
  // Attach save event listeners
  document.querySelectorAll('.save-approved').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const itemId = e.target.dataset.id
      const row = e.target.closest('tr')
      const status = row.querySelector('.status-select').value
      const instructions = row.querySelector('.instr-input').value
      await saveReportedItem(itemId, status, instructions)
    })
  })
}

// Populate Items Reported table
async function loadReported(){
  const tbody = document.querySelector('#reportedTable tbody')
  tbody.innerHTML = '<tr><td colspan="7">Loading...</td></tr>'
  try {
    const items = await fetchJSON('/api/admin/items')
    // Show only pending reports in Items Reported
    const reported = items.filter(it => it.status === 'pending')
    tbody.innerHTML = ''
    reported.forEach(it => {
      const tr = document.createElement('tr')
      tr.innerHTML = `
      <td><img src="${it.cover_url||'assets/noimg.png'}" style="width:48px;height:48px;object-fit:cover;border-radius:8px"></td>
      <td>${it.title}</td>
      <td>${it.category||''}</td>
      <td>${it.created_at?it.created_at.substring(0,10):''}</td>
      <td>
        <select data-id="${it.id}" class="status-select" style="padding:6px;border-radius:4px;border:1px solid #ddd">
          <option value="pending" ${it.status==='pending'?'selected':''}>Pending</option>
          <option value="verified" ${it.status==='verified'?'selected':''}>Approved</option>
          <option value="declined" ${it.status==='declined'?'selected':''}>Declined</option>
        </select>
      </td>
      <td><input type="text" class="instr-input" data-id="${it.id}" value="${it.instructions||''}" placeholder="Add instructions" style="width:100%;padding:6px;border:1px solid #ddd;border-radius:4px"></td>
      <td><button class="btn-action save-reported" data-id="${it.id}" style="padding:6px 12px;background:#0066cc;color:white;border:none;border-radius:4px;cursor:pointer">Save</button></td>
    `
      tbody.appendChild(tr)
    })
    if (reported.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:#999">No pending reports</td></tr>'
    }
  } catch (err) {
    console.error('Failed to load reported items:', err)
    tbody.innerHTML = `<tr><td colspan="7" style="color:#c00">Error loading items: ${err.message}</td></tr>`
    return
  }
  // Attach save event listeners
  document.querySelectorAll('.save-reported').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const itemId = e.target.dataset.id
      const row = e.target.closest('tr')
      const status = row.querySelector('.status-select').value
      const instructions = row.querySelector('.instr-input').value
      await saveReportedItem(itemId, status, instructions)
    })
  })
}

// Populate Items Found table (status is 'found', with claim status dropdown)
async function loadFound(){
  const tbody = document.querySelector('#foundTable tbody')
  tbody.innerHTML = '<tr><td colspan="7">Loading...</td></tr>'
  try {
    const items = await fetchJSON('/api/admin/items')
    // Filter to only show items with status 'found'
    const found = items.filter(it => it.status === 'found')
    tbody.innerHTML = ''
    found.forEach(it => {
      const tr = document.createElement('tr')
      // claim_status tracks if it's been claimed (stored separately or derived from claim records)
      // For now, we'll use a data attribute to track claimed state
      const isClaimed = it.claim_status === 'claimed' ? true : false
      tr.innerHTML = `
      <td><img src="${it.cover_url||'assets/noimg.png'}" style="width:48px;height:48px;object-fit:cover;border-radius:8px"></td>
      <td>${it.title}</td>
      <td>${it.category||''}</td>
      <td>${it.created_at?it.created_at.substring(0,10):''}</td>
      <td>
        <select data-id="${it.id}" class="claim-status-select" style="padding:6px;border-radius:4px;border:1px solid #ddd">
          <option value="unclaimed" ${!isClaimed?'selected':''}>Unclaimed</option>
          <option value="claimed" ${isClaimed?'selected':''}>Claimed</option>
        </select>
      </td>
      <td>${it.instructions||'<span style="color:#999">No instructions</span>'}</td>
      <td><button class="btn-action save-found" data-id="${it.id}" style="padding:6px 12px;background:#0066cc;color:white;border:none;border-radius:4px;cursor:pointer">Save</button></td>
    `
      tbody.appendChild(tr)
    })
    if (found.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:#999">No found items yet</td></tr>'
      return
    }
  } catch (err) {
    console.error('Failed to load found items:', err)
    tbody.innerHTML = `<tr><td colspan="7" style="color:#c00">Error loading items: ${err.message}</td></tr>`
    return
  }
  // Attach save event listeners for claim status changes
  document.querySelectorAll('.save-found').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const itemId = e.target.dataset.id
      const row = e.target.closest('tr')
      const claimStatus = row.querySelector('.claim-status-select').value
      await saveFoundItem(itemId, claimStatus)
    })
  })
}

// Populate Users table
async function loadUsers(){
  const tbody = document.querySelector('#usersTable tbody')
  tbody.innerHTML = '<tr><td colspan="5">Loading...</td></tr>'
  try {
    const users = await fetchJSON('/api/users')
    tbody.innerHTML = ''
    users.forEach(u => {
      const tr = document.createElement('tr')
      const initials = (u.name || u.first_name || '?').split(' ').map(n => n[0]).join('').toUpperCase().substring(0,2)
      tr.innerHTML = `
      <td>
        <div style="display:flex;align-items:center;gap:10px">
          <div style="width:40px;height:40px;border-radius:50%;background:#0066cc;color:white;display:flex;align-items:center;justify-content:center;font-weight:bold">${initials}</div>
          <div>
            <div style="font-weight:500">${u.name || u.first_name + ' ' + u.last_name}</div>
            <div style="font-size:0.85em;color:#666">${u.user_type||'guest'}</div>
          </div>
        </div>
      </td>
      <td>${u.email}</td>
      <td>
        <span style="padding:4px 8px;border-radius:4px;background:${u.user_type==='student'?'#E3F2FD':u.user_type==='faculty'?'#F3E5F5':'#F5F5F5'};color:${u.user_type==='student'?'#1976D2':u.user_type==='faculty'?'#7B1FA2':'#666'}">
          ${u.user_type||'guest'}
        </span>
      </td>
      <td>
        <span style="padding:4px 8px;border-radius:4px;background:${u.status==='active'?'#C8E6C9':'#FFCDD2'};color:${u.status==='active'?'#2E7D32':'#C62828'}">
          ${u.status||'active'}
        </span>
      </td>
      <td>
        <button class="btn-action edit-user" data-id="${u.id}" style="padding:6px 12px;background:#FF9800;color:white;border:none;border-radius:4px;cursor:pointer;margin-right:5px">Edit</button>
        <button class="btn-action delete-user" data-id="${u.id}" style="padding:6px 12px;background:#F44336;color:white;border:none;border-radius:4px;cursor:pointer">Delete</button>
      </td>
    `
      tbody.appendChild(tr)
    })
  } catch (err) {
    console.error('Failed to load users:', err)
    tbody.innerHTML = `<tr><td colspan="5" style="color:#c00">Error loading users: ${err.message}</td></tr>`
    return
  }
  // Attach event listeners
  document.querySelectorAll('.edit-user').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const userId = e.target.dataset.id
      editUser(userId)
    })
  })
  document.querySelectorAll('.delete-user').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const userId = e.target.dataset.id
      if (confirm('Are you sure you want to delete this user?')) {
        deleteUser(userId)
      }
    })
  })
}

// Load correct table on section show
window.addEventListener('DOMContentLoaded',()=>{
  document.getElementById('navReported').addEventListener('click',loadReported)
  document.getElementById('navApproved').addEventListener('click',loadApproved)
  document.getElementById('navFound').addEventListener('click',loadFound)
  document.getElementById('navUsers').addEventListener('click',loadUsers)
  // Dashboard: load stats when dashboard tab is clicked and on initial load
  document.getElementById('navDashboard').addEventListener('click', loadDashboardStats)
  // Initial dashboard render
  try { loadDashboardStats() } catch (e) {}
})

// Handler: Save reported item with status and instructions
async function saveReportedItem(itemId, status, instructions) {
  try {
    const response = await fetch('index.php?route=/api/items/' + itemId, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        status: status,
        instructions: instructions
      })
    })
    const result = await response.json()
    if (response.ok) {
      alert('Item updated successfully!')
      // Refresh both lists so the change is visible in Reported and Approved views
      loadReported()
      try { loadApproved() } catch (e) {}
      try { loadFound() } catch (e) {}
    } else {
      alert('Error: ' + (result.error || 'Unknown error'))
    }
  } catch (e) {
    alert('Error saving item: ' + e.message)
  }
}

// Handler: Save found item claim status
async function saveFoundItem(itemId, claimStatus) {
  try {
    const response = await fetch('index.php?route=/api/items/' + itemId, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        claim_status: claimStatus
      })
    })
    const result = await response.json()
    if (response.ok) {
      alert('Claim status updated successfully!')
      loadFound()
    } else {
      alert('Error: ' + (result.error || 'Unknown error'))
    }
  } catch (e) {
    alert('Error updating claim status: ' + e.message)
  }
}

// Handler: View found item details (shows instructions from reported items)
function viewFoundItem(itemId) {
  alert('Viewing item #' + itemId + ' - Instructions will be displayed from Items Reported section')
}

// Handler: Edit user
async function editUser(userId) {
  const user = await fetchJSON('/api/users/' + userId)
  if (!user || user.error) {
    alert('User not found')
    return
  }
  
  const newName = prompt('Enter new name:', user.name || (user.first_name + ' ' + user.last_name))
  if (!newName) return
  
  const newEmail = prompt('Enter new email:', user.email)
  if (!newEmail) return
  
  const newRole = prompt('Enter new role (student/faculty/guest):', user.user_type || 'guest')
  if (!newRole) return
  
  try {
    const response = await fetch('index.php?route=/api/users/' + userId, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        name: newName,
        email: newEmail,
        user_type: newRole
      })
    })
    const result = await response.json()
    if (response.ok) {
      alert('User updated successfully!')
      loadUsers()
    } else {
      alert('Error: ' + (result.error || 'Unknown error'))
    }
  } catch (e) {
    alert('Error updating user: ' + e.message)
  }
}

// Handler: Delete user
async function deleteUser(userId) {
  try {
    const response = await fetch('index.php?route=/api/users/' + userId, {
      method: 'DELETE'
    })
    const result = await response.json()
    if (response.ok) {
      alert('User deleted successfully!')
      loadUsers()
    } else {
      alert('Error: ' + (result.error || 'Unknown error'))
    }
  } catch (e) {
    alert('Error deleting user: ' + e.message)
  }
}
