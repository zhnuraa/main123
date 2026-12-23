const form = document.getElementById('workout-form');
const list = document.getElementById('list');
const message = document.getElementById('message');
const search = document.getElementById('search');
const filter = document.getElementById('filter-type');
const sort = document.getElementById('sort');
const order = document.getElementById('order');
const limit = document.getElementById('limit');
const previous = document.getElementById('previous');
const next = document.getElementById('next');
const detailsPanel = document.getElementById('details-panel');

let page = 1;
let editingId = null;
let selectedId = null;

function showMessage(text, error = false) {
  message.textContent = text;
  message.className = error ? 'error' : '';
}

// Fetch the JSON response and display server errors through catch blocks.
async function request(url, options = {}) {
  const response = await fetch(url, options);
  if (response.status === 204) return;
  const data = await response.json();
  if (!response.ok) {
    let text = data.message;
    if (data.details) {
      text = data.details.map(detail => detail.field + ': ' + detail.message).join('. ');
    }
    throw new Error(text);
  }
  return data;
}

// Reload the table using server-side search, sorting and pagination.
async function loadWorkouts() {
  showMessage('Loading workouts...');
  try {
    const query = new URLSearchParams({
      search: search.value,
      type: filter.value,
      sort: sort.value,
      order: order.value,
      page,
      limit: limit.value
    });
    let result = await request('/api/workouts?' + query.toString());

    if (page > result.pagination.totalPages && page > 1) {
      page = Math.max(1, result.pagination.totalPages);
      query.set('page', page);
      result = await request('/api/workouts?' + query.toString());
    }

    renderWorkouts(result.data);
    document.getElementById('page-info').textContent =
      `Page ${page} of ${Math.max(1, result.pagination.totalPages)} · ${result.pagination.totalItems} workouts`;
    previous.disabled = page <= 1;
    next.disabled = page >= result.pagination.totalPages;
    if (result.data.length === 0) {
      showMessage('No workouts found.');
    } else {
      showMessage('');
    }
  } catch (error) {
    showMessage(error.message, true);
  }
}

function renderWorkouts(workouts) {
  list.textContent = '';

  for (const workout of workouts) {
    const row = document.createElement('tr');
    const values = [workout.date, workout.type, workout.durationMin + ' min', workout.calories, workout.notes];

    // textContent displays notes safely, including HTML-like text.
    for (const value of values) {
      const cell = document.createElement('td');
      cell.textContent = value;
      row.appendChild(cell);
    }

    const actions = document.createElement('td');
    addButton(actions, 'View', () => viewWorkout(workout.id));
    addButton(actions, 'Edit', () => startEditing(workout.id));
    addButton(actions, 'Delete', () => deleteWorkout(workout.id));
    row.appendChild(actions);
    list.appendChild(row);
  }
}

function addButton(parent, text, action) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = text;
  button.addEventListener('click', action);
  parent.appendChild(button);
}

async function loadStatistics() {
  const stats = await request('/api/workouts/stats');
  document.getElementById('total-workouts').textContent = stats.totalWorkouts;
  document.getElementById('total-duration').textContent = stats.totalDuration;
  document.getElementById('total-calories').textContent = stats.totalCalories;
}

function resetForm() {
  form.reset();
  editingId = null;
  document.getElementById('form-title').textContent = 'Add workout';
  document.getElementById('save').textContent = 'Add workout';
  document.getElementById('cancel').hidden = true;
}

async function startEditing(id) {
  try {
    const workout = await request('/api/workouts/' + id);
    editingId = id;
    document.getElementById('type').value = workout.type;
    document.getElementById('date').value = workout.date;
    document.getElementById('durationMin').value = workout.durationMin;
    document.getElementById('calories').value = workout.calories;
    document.getElementById('notes').value = workout.notes;
    document.getElementById('form-title').textContent = 'Edit workout';
    document.getElementById('save').textContent = 'Save changes';
    document.getElementById('cancel').hidden = false;
    form.scrollIntoView({ block: 'center' });
  } catch (error) {
    showMessage(error.message, true);
  }
}

async function saveWorkout(event) {
  event.preventDefault();
  const data = {
    type: document.getElementById('type').value,
    date: document.getElementById('date').value,
    durationMin: Number(document.getElementById('durationMin').value),
    calories: Number(document.getElementById('calories').value),
    notes: document.getElementById('notes').value
  };

  let url = '/api/workouts';
  let method = 'POST';
  let success = 'Workout added.';
  if (editingId) {
    url += '/' + editingId;
    method = 'PUT';
    success = 'Workout updated.';
  }

  try {
    await request(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    resetForm();
    closeDetails();
    await refresh(success);
  } catch (error) {
    showMessage(error.message, true);
  }
}

async function deleteWorkout(id) {
  if (!confirm('Delete this workout?')) return;

  try {
    await request('/api/workouts/' + id, { method: 'DELETE' });
    if (editingId === id) resetForm();
    if (selectedId === id) closeDetails();
    await refresh('Workout deleted.');
  } catch (error) {
    showMessage(error.message, true);
  }
}

async function viewWorkout(id) {
  try {
    const workout = await request('/api/workouts/' + id);
    selectedId = id;
    document.getElementById('details').textContent =
      `${workout.date} | ${workout.type} | ${workout.durationMin} min | ${workout.calories} calories | ${workout.notes}`;
    document.getElementById('repeat-date').value = workout.date;
    detailsPanel.hidden = false;
    detailsPanel.scrollIntoView({ block: 'nearest' });
  } catch (error) {
    showMessage(error.message, true);
  }
}

function closeDetails() {
  selectedId = null;
  detailsPanel.hidden = true;
}

async function repeatWorkout() {
  if (!selectedId) return;
  const date = document.getElementById('repeat-date').value;
  try {
    await request('/api/workouts/' + selectedId + '/repeat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date })
    });
    closeDetails();
    await refresh('Workout repeated.');
  } catch (error) {
    showMessage(error.message, true);
  }
}

// Refresh both the history and the totals after a successful change.
async function refresh(success) {
  try {
    await loadStatistics();
    await loadWorkouts();
    if (success && !message.classList.contains('error')) showMessage(success);
  } catch (error) {
    showMessage(error.message, true);
  }
}

function resetPage() {
  page = 1;
  loadWorkouts();
}

function previousPage() {
  if (page > 1) {
    page--;
    loadWorkouts();
  }
}

function nextPage() {
  page++;
  loadWorkouts();
}

form.addEventListener('submit', saveWorkout);
document.getElementById('cancel').addEventListener('click', resetForm);
document.getElementById('close-details').addEventListener('click', closeDetails);
document.getElementById('repeat').addEventListener('click', repeatWorkout);
search.addEventListener('change', resetPage);
filter.addEventListener('change', resetPage);
sort.addEventListener('change', resetPage);
order.addEventListener('change', resetPage);
limit.addEventListener('change', resetPage);
previous.addEventListener('click', previousPage);
next.addEventListener('click', nextPage);

refresh();
