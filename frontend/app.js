const API_URL = '/api/contacts';

// DOM elements
const form = document.getElementById('contact-form');
const contactIdInput = document.getElementById('contact-id');
const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const phoneInput = document.getElementById('phone');
const addressInput = document.getElementById('address');
const tableBody = document.getElementById('contacts-table');
const formTitle = document.getElementById('form-title');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');
const messageDiv = document.getElementById('message');
const pageInfo = document.getElementById('page-info');
const pageNumbers = document.getElementById('page-numbers');
const btnFirst = document.getElementById('btn-first');
const btnPrev = document.getElementById('btn-prev');
const btnNext = document.getElementById('btn-next');
const btnLast = document.getElementById('btn-last');
const paginationDiv = document.getElementById('pagination');

let isEditing = false;
let contacts = [];
let currentPage = 1;
const pageSize = 5;
let totalPages = 1;

// Show a temporary message
function showMessage(text, type) {
  messageDiv.textContent = text;
  if (type === 'success') {
    messageDiv.className = 'mb-4 px-4 py-3 rounded-lg text-sm font-medium bg-green-100 text-green-800';
  } else {
    messageDiv.className = 'mb-4 px-4 py-3 rounded-lg text-sm font-medium bg-red-100 text-red-800';
  }
  setTimeout(() => {
    messageDiv.className = 'hidden mb-4 px-4 py-3 rounded-lg text-sm font-medium';
  }, 3000);
}

// Fetch all contacts from API and render
async function loadContacts() {
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error('Failed to fetch contacts');
    contacts = await res.json();
    renderContacts();
  } catch (error) {
    showMessage(error.message, 'error');
  }
}

// Render contacts from local state with pagination
function renderContacts() {
  totalPages = Math.max(1, Math.ceil(contacts.length / pageSize));

  // Keep current page in bounds
  if (currentPage > totalPages) currentPage = totalPages;
  if (currentPage < 1) currentPage = 1;

  if (contacts.length === 0) {
    tableBody.innerHTML = '<tr><td colspan="5" class="px-6 py-10 text-center text-gray-400">No contacts yet. Add one above.</td></tr>';
    paginationDiv.classList.add('hidden');
    return;
  }

  paginationDiv.classList.remove('hidden');

  const start = (currentPage - 1) * pageSize;
  const end = start + pageSize;
  const pageContacts = contacts.slice(start, end);

  tableBody.innerHTML = pageContacts
    .map(
      (c) => `
    <tr class="hover:bg-gray-50 transition-colors" id="row-${c.id}">
      <td class="px-6 py-3 text-sm text-gray-800">${escapeHtml(c.name)}</td>
      <td class="px-6 py-3 text-sm text-gray-600">${escapeHtml(c.email)}</td>
      <td class="px-6 py-3 text-sm text-gray-600">${escapeHtml(c.phone)}</td>
      <td class="px-6 py-3 text-sm text-gray-600">${escapeHtml(c.address || '')}</td>
      <td class="px-6 py-3 whitespace-nowrap">
        <button class="bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium px-3 py-1.5 rounded-md transition-colors mr-1" onclick="editContact('${c.id}')">Edit</button>
        <button class="bg-red-600 hover:bg-red-700 text-white text-xs font-medium px-3 py-1.5 rounded-md transition-colors" onclick="deleteContact('${c.id}')">Delete</button>
      </td>
    </tr>
  `
    )
    .join('');

  renderPagination();
}

// Render pagination controls
function renderPagination() {
  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, contacts.length);
  pageInfo.textContent = `${startItem}-${endItem} of ${contacts.length}`;

  btnFirst.disabled = currentPage === 1;
  btnPrev.disabled = currentPage === 1;
  btnNext.disabled = currentPage === totalPages;
  btnLast.disabled = currentPage === totalPages;

  // Build page number buttons
  let pages = [];
  const maxVisible = 5;
  let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
  let endPage = Math.min(totalPages, startPage + maxVisible - 1);
  if (endPage - startPage < maxVisible - 1) {
    startPage = Math.max(1, endPage - maxVisible + 1);
  }

  for (let i = startPage; i <= endPage; i++) {
    pages.push(i);
  }

  pageNumbers.innerHTML = pages
    .map((p) => {
      const active = p === currentPage;
      return `<button onclick="goToPage(${p})"
        class="px-2.5 py-1 text-xs font-medium rounded-md border transition-colors
        ${active
          ? 'bg-blue-600 text-white border-blue-600'
          : 'text-gray-600 bg-white border-gray-300 hover:bg-gray-100'
        }">${p}</button>`;
    })
    .join('');
}

// Pagination navigation
function goToPage(page) {
  currentPage = page;
  renderContacts();
}

function prevPage() {
  if (currentPage > 1) goToPage(currentPage - 1);
}

function nextPage() {
  if (currentPage < totalPages) goToPage(currentPage + 1);
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Handle form submission (create or update)
form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const contactData = {
    name: nameInput.value.trim(),
    email: emailInput.value.trim(),
    phone: phoneInput.value.trim(),
    address: addressInput.value.trim(),
  };

  if (isEditing) {
    const id = contactIdInput.value;

    // Optimistic update: update local state and re-render immediately
    const index = contacts.findIndex((c) => c.id === id);
    if (index !== -1) {
      contacts[index] = { ...contacts[index], ...contactData };
      renderContacts();
    }
    showMessage('Contact updated.', 'success');
    resetForm();

    // Sync with API in background
    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contactData),
      });
      if (!res.ok) {
        await loadContacts();
        showMessage('Failed to save update. Reverted.', 'error');
      }
    } catch {
      await loadContacts();
      showMessage('Failed to save update. Reverted.', 'error');
    }
  } else {
    // Optimistic create: add to local state with a temp ID
    const tempId = 'temp-' + Date.now();
    const tempContact = { id: tempId, ...contactData };
    contacts.unshift(tempContact);
    currentPage = 1;
    renderContacts();
    showMessage('Contact created.', 'success');
    resetForm();

    // Sync with API in background
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contactData),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Operation failed');
      }
      const saved = await res.json();
      // Replace temp entry with real one
      const index = contacts.findIndex((c) => c.id === tempId);
      if (index !== -1) {
        contacts[index] = saved;
        renderContacts();
      }
    } catch {
      await loadContacts();
      showMessage('Failed to save contact. Reverted.', 'error');
    }
  }
});

// Populate form for editing (uses local data, no API call)
function editContact(id) {
  const contact = contacts.find((c) => c.id === id);
  if (!contact) return;

  contactIdInput.value = contact.id;
  nameInput.value = contact.name;
  emailInput.value = contact.email;
  phoneInput.value = contact.phone;
  addressInput.value = contact.address || '';

  isEditing = true;
  formTitle.textContent = 'Edit Contact';
  submitBtn.textContent = 'Update Contact';
  cancelBtn.classList.remove('hidden');
  nameInput.focus();
}

// Delete a contact
async function deleteContact(id) {
  if (!confirm('Are you sure you want to delete this contact?')) return;

  // Optimistic delete: remove from local state immediately
  const removed = contacts.find((c) => c.id === id);
  contacts = contacts.filter((c) => c.id !== id);
  renderContacts();
  showMessage('Contact deleted.', 'success');

  // Sync with API in background
  try {
    const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      if (removed) contacts.push(removed);
      renderContacts();
      showMessage('Failed to delete contact. Reverted.', 'error');
    }
  } catch {
    if (removed) contacts.push(removed);
    renderContacts();
    showMessage('Failed to delete contact. Reverted.', 'error');
  }
}

// Cancel editing and reset form
function cancelEdit() {
  resetForm();
}

// Reset form to create mode
function resetForm() {
  form.reset();
  contactIdInput.value = '';
  isEditing = false;
  formTitle.textContent = 'Add New Contact';
  submitBtn.textContent = 'Add Contact';
  cancelBtn.classList.add('hidden');
}

// Initial load
loadContacts();
