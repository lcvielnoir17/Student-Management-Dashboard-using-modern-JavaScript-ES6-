// ==========================================================================
// Student Management Dashboard
// Data layer + CRUD operations + DOM rendering
// ==========================================================================

// --- Data store -----------------------------------------------------------
// An array of student objects acts as our "database" for this lab.
let students = [
  { id: "S-1001", firstName: "Maria", lastName: "Santos", email: "maria.santos@school.edu", course: "BS Computer Science", yearLevel: "3", grade: 94.2, status: "honor" },
  { id: "S-1002", firstName: "Jake", lastName: "Ramirez", email: "jake.ramirez@school.edu", course: "BS Information Technology", yearLevel: "2", grade: 85.5, status: "active" },
  { id: "S-1003", firstName: "Ana", lastName: "Cruz", email: "ana.cruz@school.edu", course: "BS Computer Engineering", yearLevel: "4", grade: 78.1, status: "active" },
  { id: "S-1004", firstName: "Leo", lastName: "Dizon", email: "leo.dizon@school.edu", course: "BS Information Technology", yearLevel: "1", grade: 65.4, status: "probation" },
  { id: "S-1005", firstName: "Ken", lastName: "Bautista", email: "ken.bautista@school.edu", course: "BS Computer Science", yearLevel: "3", grade: 91.7, status: "honor" },
];

// --- App state --------------------------------------------------------------
const state = {
  searchTerm: "",
  editingId: null, // null = "adding new", otherwise the id being edited
};

// --- DOM references ---------------------------------------------------------
const cardGrid = document.getElementById("cardGrid");
const emptyState = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");
const searchCount = document.getElementById("searchCount");
const totalCount = document.getElementById("totalCount");

const formPanel = document.getElementById("formPanel");
const studentForm = document.getElementById("studentForm");
const formHeading = document.getElementById("formHeading");
const formError = document.getElementById("formError");
const newRecordBtn = document.getElementById("newRecordBtn");
const cancelBtn = document.getElementById("cancelBtn");

const studentIdField = document.getElementById("studentId");
const firstNameField = document.getElementById("firstName");
const lastNameField = document.getElementById("lastName");
const emailField = document.getElementById("email");
const courseField = document.getElementById("course");
const yearLevelField = document.getElementById("yearLevel");
const gradeField = document.getElementById("grade");
const statusField = document.getElementById("status");

const STATUS_LABELS = {
  active: "Active",
  honor: "Honor Roll",
  probation: "Probation",
};

// ==========================================================================
// CRUD operations
// ==========================================================================

/** Generates the next sequential student ID, e.g. "S-1006". */
const generateId = () => {
  const highest = students.reduce((max, s) => {
    const num = parseInt(s.id.replace("S-", ""), 10);
    return num > max ? num : max;
  }, 1000);
  return `S-${highest + 1}`;
};

/** Create: adds a new student record to the array. */
const addStudent = (data) => {
  const newStudent = { id: generateId(), ...data };
  students = [...students, newStudent];
};

/** Update: replaces the matching student record with updated data. */
const updateStudent = (id, data) => {
  students = students.map((s) => (s.id === id ? { ...s, ...data } : s));
};

/** Delete: removes a student record by id. */
const deleteStudent = (id) => {
  students = students.filter((s) => s.id !== id);
};

/** Read (filtered): returns students matching the current search term. */
const getVisibleStudents = () => {
  const term = state.searchTerm.trim().toLowerCase();
  if (!term) return students;

  return students.filter((s) => {
    const haystack = `${s.firstName} ${s.lastName} ${s.id} ${s.course}`.toLowerCase();
    return haystack.includes(term);
  });
};

// ==========================================================================
// Rendering
// ==========================================================================

/** Builds the HTML string for a single student card using a template literal. */
const renderCard = (student, index) => {
  const { id, firstName, lastName, email, course, yearLevel, grade, status } = student;
  const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  const statusLabel = STATUS_LABELS[status] ?? "Active";
  const stagger = Math.min(index * 30, 240);

  return `
    <article class="record-card" data-id="${id}" style="--stagger: ${stagger}ms">
      <div class="record-head">
        <span class="record-avatar avatar-${status}">${initials}</span>
        <div class="record-titles">
          <h3 class="record-name">${firstName} ${lastName}</h3>
          <p class="record-id">${id}</p>
        </div>
      </div>
      <div class="record-body">
        <p class="record-line">${email}</p>
        <p class="record-line">${course}</p>
      </div>
      <div class="record-meta">
        <span class="status-dot status-${status}">${statusLabel}</span>
        <span>&middot;</span>
        <span>Year ${yearLevel}</span>
        <span>&middot;</span>
        <span>${grade.toFixed(1)} avg</span>
      </div>
      <div class="record-actions">
        <button type="button" class="btn-edit" data-action="edit" data-id="${id}">Edit</button>
        <button type="button" class="btn-delete" data-action="delete" data-id="${id}">Delete</button>
      </div>
    </article>
  `;
};

/** Re-renders the full card grid based on current data + search state. */
const renderStudents = () => {
  const visible = getVisibleStudents();

  cardGrid.innerHTML = visible.map((student, index) => renderCard(student, index)).join("");
  emptyState.hidden = visible.length !== 0;

  searchCount.textContent = state.searchTerm ? `${visible.length} match${visible.length === 1 ? "" : "es"}` : "";
  totalCount.textContent = `${students.length} student${students.length === 1 ? "" : "s"}`;
};

// ==========================================================================
// Form handling
// ==========================================================================

const clearForm = () => {
  studentForm.reset();
  studentIdField.value = "";
  formError.hidden = true;
};

const openForm = (mode, id = null) => {
  clearForm();
  state.editingId = id;

  if (mode === "edit") {
    const student = students.find((s) => s.id === id);
    if (!student) return;

    formHeading.textContent = `Edit Record — ${student.id}`;
    studentIdField.value = student.id;
    firstNameField.value = student.firstName;
    lastNameField.value = student.lastName;
    emailField.value = student.email;
    courseField.value = student.course;
    yearLevelField.value = student.yearLevel;
    gradeField.value = student.grade;
    statusField.value = student.status;
  } else {
    formHeading.textContent = "New Student Record";
  }

  formPanel.hidden = false;
  firstNameField.focus();
};

const closeForm = () => {
  formPanel.hidden = true;
  state.editingId = null;
  clearForm();
};

/** Reads and validates the form fields, returning a clean data object or null. */
const readFormData = () => {
  const data = {
    firstName: firstNameField.value.trim(),
    lastName: lastNameField.value.trim(),
    email: emailField.value.trim(),
    course: courseField.value.trim(),
    yearLevel: yearLevelField.value,
    grade: parseFloat(gradeField.value),
    status: statusField.value,
  };

  const isIncomplete = Object.values(data).some(
    (value) => value === "" || value === null || Number.isNaN(value)
  );

  if (isIncomplete) {
    formError.textContent = "Please fill in every field before saving.";
    formError.hidden = false;
    return null;
  }

  if (data.grade < 0 || data.grade > 100) {
    formError.textContent = "Grade average must be between 0 and 100.";
    formError.hidden = false;
    return null;
  }

  return data;
};

// ==========================================================================
// Event listeners
// ==========================================================================

newRecordBtn.addEventListener("click", () => openForm("add"));
cancelBtn.addEventListener("click", closeForm);

studentForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const data = readFormData();
  if (!data) return;

  if (state.editingId) {
    updateStudent(state.editingId, data);
  } else {
    addStudent(data);
  }

  closeForm();
  renderStudents();
});

// Real-time search as the user types.
searchInput.addEventListener("input", (event) => {
  state.searchTerm = event.target.value;
  renderStudents();
});

// Event delegation for dynamically-rendered Edit / Delete buttons.
cardGrid.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const { action, id } = button.dataset;

  if (action === "edit") {
    openForm("edit", id);
  } else if (action === "delete") {
    const student = students.find((s) => s.id === id);
    const confirmed = confirm(`Remove ${student.firstName} ${student.lastName}'s record?`);
    if (confirmed) {
      deleteStudent(id);
      renderStudents();
    }
  }
});

// ==========================================================================
// Init
// ==========================================================================

renderStudents();