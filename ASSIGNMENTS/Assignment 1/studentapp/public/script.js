const form = document.getElementById('registration-form');
const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const rollInput = document.getElementById('rollNumber');
const submitBtn = document.getElementById('submit-btn');
const resetBtn = document.getElementById('reset-btn');
const notificationEl = document.getElementById('notification');
const countTextEl = document.getElementById('registered-count-text');

const fieldErrors = {
  name: document.getElementById('name-error'),
  email: document.getElementById('email-error'),
  rollNumber: document.getElementById('rollNumber-error'),
};

function showNotification(type, message) {
  notificationEl.className = `notification ${type}`;
  notificationEl.textContent = message;
}

function clearNotification() {
  notificationEl.className = 'notification hidden';
  notificationEl.textContent = '';
}

function setFieldError(inputEl, errorEl, message) {
  errorEl.textContent = message;
  if (message) {
    inputEl.classList.add('input-invalid');
  } else {
    inputEl.classList.remove('input-invalid');
  }
}

function clearAllErrors() {
  setFieldError(nameInput, fieldErrors.name, '');
  setFieldError(emailInput, fieldErrors.email, '');
  setFieldError(rollInput, fieldErrors.rollNumber, '');
}

function validateInputs() {
  clearAllErrors();
  let isValid = true;

  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const rollNumber = rollInput.value.trim();

  if (!name) {
    setFieldError(nameInput, fieldErrors.name, 'Student name is required.');
    isValid = false;
  } else if (name.length < 2) {
    setFieldError(nameInput, fieldErrors.name, 'Name must be at least 2 characters.');
    isValid = false;
  }

  const emailPattern = /^\S+@\S+\.\S+$/;
  if (!email) {
    setFieldError(emailInput, fieldErrors.email, 'Email address is required.');
    isValid = false;
  } else if (!emailPattern.test(email)) {
    setFieldError(emailInput, fieldErrors.email, 'Enter a valid email address.');
    isValid = false;
  }

  if (!rollNumber) {
    setFieldError(rollInput, fieldErrors.rollNumber, 'Roll number is required.');
    isValid = false;
  } else if (rollNumber.length < 2) {
    setFieldError(rollInput, fieldErrors.rollNumber, 'Roll number must be at least 2 characters.');
    isValid = false;
  }

  return isValid;
}

async function refreshStudentCount() {
  try {
    const response = await fetch('/students-count');
    const data = await response.json();
    if (response.ok && data.success) {
      const label = data.count === 1 ? '1 student registered' : `${data.count} students registered`;
      countTextEl.textContent = label;
    }
  } catch {
    countTextEl.textContent = 'Connected to StudentDB';
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearNotification();

  if (!validateInputs()) {
    showNotification('error', 'Please fix the highlighted fields before submitting.');
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = 'Submitting...';

  try {
    const payload = {
      name: nameInput.value.trim(),
      email: emailInput.value.trim(),
      rollNumber: rollInput.value.trim(),
    };

    const response = await fetch('/add-student', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      if (data.field === 'email') {
        setFieldError(emailInput, fieldErrors.email, data.message);
      } else if (data.field === 'rollNumber') {
        setFieldError(rollInput, fieldErrors.rollNumber, data.message);
      }
      showNotification('error', data.message || 'Unable to register student.');
      return;
    }

    showNotification('success', data.message);
    form.reset();
    clearAllErrors();
    await refreshStudentCount();
  } catch {
    showNotification('error', 'Network error: Unable to reach the registration server.');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Submit Registration';
  }
});

resetBtn.addEventListener('click', () => {
  clearAllErrors();
  clearNotification();
});

refreshStudentCount();
