function scrollToSection(id) {
    document.getElementById(id).scrollIntoView({
        behavior: "smooth"
    });
}
/* ---------------- TO DO LIST ---------------- */
let tasks = [];
let currentDate = new Date();
let draggedItem = null;

/* ================= INIT ================= */
document.addEventListener("DOMContentLoaded", () => {
    loadTasks();
    renderTasks(tasks);
    renderCalendar();
    updateStats();
    setupCategoryToggle();
    setupContactForm();
});

/* ================= STORAGE ================= */
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function loadTasks() {
    const stored = localStorage.getItem("tasks");
    if (stored) tasks = JSON.parse(stored);
}

/* ================= NAVIGATION ================= */
function scrollToSection(id) {
    document.getElementById(id).scrollIntoView({ behavior: "smooth" });
}

/* ================= CATEGORY TOGGLE ================= */
function setupCategoryToggle() {
    const select = document.getElementById("categorySelect");
    const custom = document.getElementById("customCategory");

    select.addEventListener("change", () => {
        custom.style.display = select.value === "Custom" ? "block" : "none";
    });
}

/* ================= ADD TASK ================= */
function addTask() {
    const text = document.getElementById("taskInput").value.trim();
    const priority = document.getElementById("priority").value;
    const due = document.getElementById("dueDate").value;
    const categorySelect = document.getElementById("categorySelect");
    const customCategory = document.getElementById("customCategory").value.trim();

    let category = categorySelect.value === "Custom"
        ? customCategory
        : categorySelect.value;

    if (!text) return alert("Enter task");
    if (!category) return alert("Enter category");

    tasks.push({
        id: Date.now(),
        text,
        priority,
        dueDate: due,
        category,
        completed: false
    });

    document.getElementById("taskInput").value = "";
    document.getElementById("dueDate").value = "";
    document.getElementById("customCategory").value = "";

    saveTasks();
    renderTasks(tasks);
    renderCalendar();
    updateStats();
}

/* ================= RENDER ================= */
function renderTasks(arr) {
    const list = document.getElementById("taskList");
    list.innerHTML = "";

    arr.forEach(task => {
        const li = document.createElement("li");
        li.dataset.id = task.id;

        if (task.completed) li.classList.add("completed");

        li.innerHTML = `
            <div class="task-left">
                <input type="checkbox" ${task.completed ? "checked" : ""} 
                    onchange="toggleTask(${task.id})">
                <div>
                    <strong>${task.text}</strong>
                    <div class="task-meta">
                        <span class="badge ${task.priority.toLowerCase()}">${task.priority}</span>
                        <span class="category-badge">${task.category}</span>
                        ${task.dueDate ? `<span>Due: ${task.dueDate}</span>` : ""}
                    </div>
                </div>
            </div>
            <div>
                <button class="edit-btn" onclick="editTask(${task.id})">Edit</button>
                <button onclick="deleteTask(${task.id})">Delete</button>
            </div>
        `;

        list.appendChild(li);
    });
}
/* ================= COMPLETE ================= */
function toggleTask(id) {
    tasks = tasks.map(t =>
        t.id === id ? { ...t, completed: !t.completed } : t
    );
    saveTasks();
    renderTasks(tasks);
    renderCalendar();
    updateStats();
}

/* ================= DELETE ================= */
function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    renderTasks(tasks);
    renderCalendar();
    updateStats();
}

/* ================= EDIT ================= */
function editTask(id) {
    const task = tasks.find(t => t.id === id);
    const newText = prompt("Edit task:", task.text);
    if (newText) {
        task.text = newText;
        saveTasks();
        renderTasks(tasks);
    }
}

/* ================= SEARCH ================= */
function searchTasks() {
    const query = document.getElementById("searchInput").value.toLowerCase();
    const filtered = tasks.filter(t =>
        t.text.toLowerCase().includes(query)
    );
    renderTasks(filtered);
}

/* ================= FILTER ================= */
function filterTasks(type) {
    if (type === "all") renderTasks(tasks);
    if (type === "active") renderTasks(tasks.filter(t => !t.completed));
    if (type === "completed") renderTasks(tasks.filter(t => t.completed));
}

/* ================= DRAG ================= */
function addDragEvents(item) {
    item.addEventListener("dragstart", () => draggedItem = item);
    item.addEventListener("dragover", e => e.preventDefault());
    item.addEventListener("drop", () => {
        const draggedId = Number(draggedItem.dataset.id);
        const targetId = Number(item.dataset.id);

        const draggedIndex = tasks.findIndex(t => t.id === draggedId);
        const targetIndex = tasks.findIndex(t => t.id === targetId);

        const [removed] = tasks.splice(draggedIndex, 1);
        tasks.splice(targetIndex, 0, removed);

        saveTasks();
        renderTasks(tasks);
    });
}

/* ================= CALENDAR ================= */
function renderCalendar() {
    const grid = document.getElementById("calendarGrid");
    const monthYear = document.getElementById("monthYear");
    grid.innerHTML = "";

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    monthYear.innerText = currentDate.toLocaleString("default", {
        month: "long",
        year: "numeric"
    });

    const firstDay = new Date(year, month, 1).getDay();
    const days = new Date(year, month + 1, 0).getDate();

    for (let i = 0; i < firstDay; i++) {
        grid.innerHTML += "<div></div>";
    }

    for (let d = 1; d <= days; d++) {
        const dateStr = `${year}-${String(month+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
        const div = document.createElement("div");
        div.classList.add("calendar-day");
        div.innerText = d;

        if (tasks.some(t => t.dueDate === dateStr)) {
            div.classList.add("has-task");
        }

        grid.appendChild(div);
    }
}

function changeMonth(val) {
    currentDate.setMonth(currentDate.getMonth() + val);
    renderCalendar();
}

/* ================= STATS ================= */
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;

    document.getElementById("totalTasks").innerText = total;
    document.getElementById("completedTasks").innerText = completed;
    document.getElementById("pendingTasks").innerText = total - completed;

    const progress = total ? (completed / total) * 100 : 0;
    document.getElementById("progressBar").style.width = progress + "%";
}

/* ================= CONTACT ================= */
function setupContactForm() {
    const form = document.getElementById("contactForm");

    form.addEventListener("submit", function (e) {
        e.preventDefault();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const message = document.getElementById("message").value.trim();

        let valid = true;

        document.getElementById("nameError").innerText = "";
        document.getElementById("emailError").innerText = "";
        document.getElementById("messageError").innerText = "";
        document.getElementById("formSuccess").innerText = "";

        if (name === "") {
            document.getElementById("nameError").innerText = "Name required";
            valid = false;
        }

        const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!pattern.test(email)) {
            document.getElementById("emailError").innerText = "Enter a valid email address";
            valid = false;
        }

        if (message.length < 10) {
            document.getElementById("messageError").innerText = "Message must be at least 10 characters";
            valid = false;
        }

        if (valid) {
            document.getElementById("formSuccess").innerText = "Message sent successfully!";
            form.reset();
        }
    });
}