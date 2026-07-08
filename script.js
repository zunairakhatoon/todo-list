document.addEventListener("DOMContentLoaded", () => {
  loadTasks();
  updateEmptyState();
  updateCounter();

  document.getElementById("taskForm").addEventListener("submit", (e) => {
    e.preventDefault();
    addTask();
  });

  document.getElementById("deleteAllBtn").addEventListener("click", deleteAllTasks);
});

function makeId() {
  return (crypto.randomUUID ? crypto.randomUUID() : Date.now() + "-" + Math.random().toString(16).slice(2));
}

function addTask() {
  const taskInput = document.getElementById("taskInput");
  const taskText = taskInput.value.trim();

  if (taskText === "") {
    Swal.fire({
      icon: "warning",
      title: "Oops!",
      text: "Please write a task before adding.",
      confirmButtonColor: "#9c5a66"
    });
    return;
  }

  const id = makeId();
  const taskItem = createTaskElement(id, taskText, false);
  taskItem.classList.add("task-added");
  document.getElementById("taskList").appendChild(taskItem);

  saveTask(id, taskText, false);

  taskInput.value = "";
  taskInput.focus();

  updateEmptyState();
  updateCounter();

  Swal.fire({
    position: "top-end",
    icon: "success",
    title: "Task added",
    showConfirmButton: false,
    timer: 900,
    toast: true
  });
}

function createTaskElement(id, text, done = false) {
  const li = document.createElement("li");
  li.dataset.id = id;
  if (done) li.classList.add("completed");

  const checkCircle = document.createElement("span");
  checkCircle.className = "check-circle" + (done ? " checked" : "");
  checkCircle.innerHTML = '<i class="fa-solid fa-check"></i>';
  checkCircle.setAttribute("role", "checkbox");
  checkCircle.setAttribute("aria-checked", done ? "true" : "false");
  checkCircle.tabIndex = 0;

  const span = document.createElement("span");
  span.className = "task-text";
  span.textContent = text;

  const deleteBtn = document.createElement("button");
  deleteBtn.className = "delete-btn";
  deleteBtn.innerHTML = '<i class="fa-solid fa-trash"></i>';
  deleteBtn.setAttribute("aria-label", "Delete task");
  deleteBtn.type = "button";

  function toggleDone() {
    const nowDone = li.classList.toggle("completed");
    checkCircle.classList.toggle("checked", nowDone);
    checkCircle.setAttribute("aria-checked", nowDone ? "true" : "false");
    updateTaskDone(id, nowDone);
    updateCounter();

    Swal.fire({
      position: "top-end",
      icon: "success",
      title: nowDone ? "Task completed" : "Marked as not done",
      showConfirmButton: false,
      timer: 900,
      toast: true
    });
  }

  checkCircle.addEventListener("click", toggleDone);
  checkCircle.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggleDone();
    }
  });

  deleteBtn.addEventListener("click", () => {
    li.classList.add("task-removing");
    li.addEventListener("animationend", () => {
      li.remove();
      removeTask(id);
      updateEmptyState();
      updateCounter();

      Swal.fire({
        position: "top-end",
        icon: "success",
        title: "Task deleted",
        showConfirmButton: false,
        timer: 900,
        toast: true
      });
    }, { once: true });
  });

  li.appendChild(checkCircle);
  li.appendChild(span);
  li.appendChild(deleteBtn);

  return li;
}

function deleteAllTasks() {
  const taskList = document.getElementById("taskList");

  if (taskList.children.length === 0) {
    Swal.fire({
      icon: "info",
      title: "Nothing to delete",
      text: "Please add some tasks first.",
      confirmButtonColor: "#9c5a66"
    });
    return;
  }

  Swal.fire({
    title: "Are you sure?",
    text: "All tasks will be deleted permanently.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#9c5a66",
    cancelButtonColor: "#aaa",
    confirmButtonText: "Yes, delete all"
  }).then((result) => {
    if (result.isConfirmed) {
      localStorage.removeItem("tasks");
      taskList.innerHTML = "";
      updateEmptyState();
      updateCounter();

      Swal.fire({
        title: "Deleted",
        text: "All tasks have been removed.",
        icon: "success",
        confirmButtonColor: "#9c5a66"
      });
    }
  });
}

function saveTask(id, text, done = false) {
  const tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  tasks.push({ id, text, done });
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function updateTaskDone(id, done) {
  const tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  const updated = tasks.map(t => (t.id === id ? { ...t, done } : t));
  localStorage.setItem("tasks", JSON.stringify(updated));
}

function removeTask(id) {
  let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  tasks = tasks.filter(t => t.id !== id);
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function loadTasks() {
  const tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  let migrated = false;

  tasks.forEach(task => {
    // backfill ids for tasks saved before this update
    if (!task.id) { task.id = makeId(); migrated = true; }
    const taskItem = createTaskElement(task.id, task.text, task.done);
    document.getElementById("taskList").appendChild(taskItem);
  });

  if (migrated) localStorage.setItem("tasks", JSON.stringify(tasks));
}

function updateEmptyState() {
  const taskList = document.getElementById("taskList");
  const emptyState = document.getElementById("emptyState");
  emptyState.classList.toggle("visible", taskList.children.length === 0);
}

function updateCounter() {
  const taskList = document.getElementById("taskList");
  const counter = document.getElementById("taskCounter");
  const total = taskList.children.length;
  const done = taskList.querySelectorAll("li.completed").length;

  counter.textContent = total === 0 ? "No tasks yet" : `${done} of ${total} completed`;
}
