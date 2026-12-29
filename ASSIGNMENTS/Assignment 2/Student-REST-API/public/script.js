const tbody = document.getElementById('students-tbody');
const totalCountEl = document.getElementById('total-count');
const courseCountEl = document.getElementById('course-count');
const filteredCountEl = document.getElementById('filtered-count');
const searchInput = document.getElementById('search-input');
const toastEl = document.getElementById('toast');

const formModal = document.getElementById('form-modal');
const formModalTitle = document.getElementById('form-modal-title');
const studentForm = document.getElementById('student-form');
const studentIdInput = document.getElementById('student-id');
const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const rollInput = document.getElementById('rollNumber');
const courseInput = document.getElementById('course');
const formErrorEl = document.getElementById('form-error');

const detailsModal = document.getElementById('details-modal');
const detailsContent = document.getElementById('details-content');

const confirmModal = document.getElementById('confirm-modal');
const confirmMessage = document.getElementById('confirm-message');
const confirmDeleteBtn = document.getElementById('confirm-delete-btn');

let allStudents = [];
let pendingDeleteId = null;

function showToast(type, message) {
  toastEl.className = `toast ${type}`;
  toastEl.textContent = message;
  setTimeout(() => {
    toastEl.className = 'toast hidden';
  }, 4500);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function updateStats(visibleList) {
  totalCountEl.textContent = allStudents.length;
  const distinctCourses = new Set(allStudents.map((s) => s.course.toLowerCase()));
  courseCountEl.textContent = distinctCourses.size;
  filteredCountEl.textContent = visibleList.length;
}

function renderStudents() {
  const q = searchInput.value.trim().toLowerCase();
  const visible = q
    ? allStudents.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.email.toLowerCase().includes(q) ||
          s.rollNumber.toLowerCase().includes(q) ||
          s.course.toLowerCase().includes(q)
      )
    : allStudents;

  updateStats(visible);

  if (visible.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="empty-cell">${
      allStudents.length === 0
        ? 'No students registered yet. Click "+ Add Student" to create a record.'
        : 'No matching students found for your search query.'
    }</td></tr>`;
    return;
  }

  tbody.innerHTML = visible
    .map(
      (student) => `
      <tr>
        <td><strong>${escapeHtml(student.name)}</strong></td>
        <td>${escapeHtml(student.rollNumber)}</td>
        <td>${escapeHtml(student.email)}</td>
        <td><span class="course-badge">${escapeHtml(student.course)}</span></td>
        <td class="actions-col">
          <div class="action-group">
            <button type="button" class="btn btn-secondary btn-sm" onclick="viewStudent('${student._id}')">View</button>
            <button type="button" class="btn btn-primary btn-sm" onclick="openEditModal('${student._id}')">Edit</button>
            <button type="button" class="btn btn-danger btn-sm" onclick="openDeleteModal('${student._id}')">Delete</button>
          </div>
        </td>
      </tr>
    `
    )
    .join('');
}

async function fetchStudents() {
  try {
    const res = await fetch('/students');
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.message || 'Failed to load students.');
    }
    allStudents = json.data || [];
    renderStudents();
  } catch (err) {
    showToast('error', err.message || 'Unable to connect to REST API.');
    tbody.innerHTML = '<tr><td colspan="5" class="empty-cell">Failed to load student data.</td></tr>';
  }
}

function openAddModal() {
  studentIdInput.value = '';
  studentForm.reset();
  formErrorEl.className = 'form-error hidden';
  formModalTitle.textContent = 'Add New Student';
  formModal.classList.remove('hidden');
}

window.openEditModal = function openEditModal(id) {
  const student = allStudents.find((item) => item._id === id);
  if (!student) return;
  studentIdInput.value = student._id;
  nameInput.value = student.name;
  emailInput.value = student.email;
  rollInput.value = student.rollNumber;
  courseInput.value = student.course;
  formErrorEl.className = 'form-error hidden';
  formModalTitle.textContent = 'Edit Student';
  formModal.classList.remove('hidden');
};

window.viewStudent = async function viewStudent(id) {
  try {
    const res = await fetch(`/students/${id}`);
    const json = await res.json();
    if (!res.ok || !json.success) {
      showToast('error', json.message || 'Student not found.');
      return;
    }
    const s = json.data;
    detailsContent.innerHTML = `
      <div><dt>Record ID</dt><dd>${escapeHtml(s._id)}</dd></div>
      <div><dt>Student Name</dt><dd>${escapeHtml(s.name)}</dd></div>
      <div><dt>Roll Number</dt><dd>${escapeHtml(s.rollNumber)}</dd></div>
      <div><dt>Email Address</dt><dd>${escapeHtml(s.email)}</dd></div>
      <div><dt>Course</dt><dd>${escapeHtml(s.course)}</dd></div>
      <div><dt>Created At</dt><dd>${new Date(s.createdAt).toLocaleString()}</dd></div>
    `;
    detailsModal.classList.remove('hidden');
  } catch {
    showToast('error', 'Failed to retrieve student details.');
  }
};

window.openDeleteModal = function openDeleteModal(id) {
  const student = allStudents.find((item) => item._id === id);
  if (!student) return;
  pendingDeleteId = id;
  confirmMessage.textContent = `Are you sure you want to delete ${student.name} (${student.rollNumber})? This action cannot be undone.`;
  confirmModal.classList.remove('hidden');
};

function closeModals() {
  formModal.classList.add('hidden');
  detailsModal.classList.add('hidden');
  confirmModal.classList.add('hidden');
  pendingDeleteId = null;
}

studentForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  formErrorEl.className = 'form-error hidden';

  const id = studentIdInput.value.trim();
  const payload = {
    name: nameInput.value.trim(),
    email: emailInput.value.trim(),
    rollNumber: rollInput.value.trim(),
    course: courseInput.value.trim(),
  };

  if (!payload.name || !payload.email || !payload.rollNumber || !payload.course) {
    formErrorEl.textContent = 'All fields are required.';
    formErrorEl.className = 'form-error';
    return;
  }

  try {
    const endpoint = id ? `/students/${id}` : '/students';
    const method = id ? 'PUT' : 'POST';
    const res = await fetch(endpoint, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      formErrorEl.textContent = json.message || 'Operation failed.';
      formErrorEl.className = 'form-error';
      return;
    }
    closeModals();
    showToast('success', json.message);
    await fetchStudents();
  } catch {
    formErrorEl.textContent = 'Network error communicating with API.';
    formErrorEl.className = 'form-error';
  }
});

confirmDeleteBtn.addEventListener('click', async () => {
  if (!pendingDeleteId) return;
  try {
    const res = await fetch(`/students/${pendingDeleteId}`, { method: 'DELETE' });
    const json = await res.json();
    closeModals();
    if (!res.ok || !json.success) {
      showToast('error', json.message || 'Delete failed.');
      return;
    }
    showToast('success', json.message);
    await fetchStudents();
  } catch {
    closeModals();
    showToast('error', 'Failed to delete student.');
  }
});

document.getElementById('open-add-btn').addEventListener('click', openAddModal);
document.getElementById('close-form-modal').addEventListener('click', closeModals);
document.getElementById('cancel-form-btn').addEventListener('click', closeModals);
document.getElementById('close-details-modal').addEventListener('click', closeModals);
document.getElementById('ok-details-btn').addEventListener('click', closeModals);
document.getElementById('close-confirm-modal').addEventListener('click', closeModals);
document.getElementById('cancel-delete-btn').addEventListener('click', closeModals);
searchInput.addEventListener('input', renderStudents);

fetchStudents();
