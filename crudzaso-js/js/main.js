document.addEventListener('DOMContentLoaded', function () {
    const API_URL = localStorage.getItem('API_URL') || 'http://localhost:3000';
    const token = sessionStorage.getItem('user');

    // Check if user is logged in and redirect if necessary
    if (token && (window.location.pathname.endsWith('index.html') || window.location.pathname.endsWith('register.html'))) {
        const user = JSON.parse(token);
        if (user.role === 'admin') {
            window.location.href = 'dashboard.html';
        } else {
            window.location.href = 'my-tasks.html';
        }
    } else if (!token && !window.location.pathname.endsWith('index.html') && !window.location.pathname.endsWith('register.html')) {
        window.location.href = 'index.html';
    }


    // Toggle password visibility
    const togglePassword = document.querySelector('#togglePassword');
    const passwordInput = document.querySelector('#password');

    if (togglePassword) {
        togglePassword.addEventListener('click', function () {
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            this.querySelector('svg').classList.toggle('bi-eye');
            this.querySelector('svg').classList.toggle('bi-eye-slash');
        });
    }

    // Handle login form submission
    const loginForm = document.querySelector('form');
    if (loginForm && (window.location.pathname.endsWith('index.html') || window.location.pathname === '/')) {
        loginForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const email = document.querySelector('#email').value;
            const password = document.querySelector('#password').value;

            fetch(`${API_URL}/users?email=${email}&password=${password}`)
                .then(response => response.json())
                .then(users => {
                    if (users.length > 0) {
                        const user = users[0];
                        sessionStorage.setItem('user', JSON.stringify(user));
                        Swal.fire({
                            title: 'Success!',
                            text: 'Logged in successfully!',
                            icon: 'success',
                            confirmButtonText: 'Ok'
                        }).then(() => {
                            if (user.role === 'admin') {
                                window.location.href = 'dashboard.html';
                            } else {
                                window.location.href = 'my-tasks.html';
                            }
                        });
                    } else {
                        Swal.fire({
                            title: 'Error!',
                            text: 'Invalid credentials!',
                            icon: 'error',
                            confirmButtonText: 'Try again'
                        });
                    }
                });
        });
    }
    
    // Handle register form submission
    const registerForm = document.querySelector('form');
    if (registerForm && window.location.pathname.endsWith('register.html')) {
        registerForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const fullName = document.querySelector('#fullName').value;
            const email = document.querySelector('#email').value;
            const password = document.querySelector('#password').value;
            const confirmPassword = document.querySelector('#confirmPassword').value;

            if (password !== confirmPassword) {
                Swal.fire('Error!', 'Passwords do not match!', 'error');
                return;
            }

            const newUser = {
                fullName,
                email,
                password,
                role: 'user' 
            };

            fetch(`${API_URL}/users`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(newUser),
            })
            .then(response => response.json())
            .then(() => {
                Swal.fire({
                    title: 'Success!',
                    text: 'Registered successfully!',
                    icon: 'success',
                    confirmButtonText: 'Ok'
                }).then(() => {
                    window.location.href = 'index.html';
                });
            })
            .catch(() => {
                Swal.fire('Error!', 'Something went wrong!', 'error');
            });
        });
    }

    // Sidebar toggle
    const sidebarToggle = document.querySelector('#sidebarToggle');
    const sidebar = document.querySelector('.d-flex > .d-flex.flex-column.flex-shrink-0');
    if (sidebarToggle && sidebar) {
        sidebarToggle.addEventListener('click', function() {
            sidebar.classList.toggle('d-none');
        });
    }

    // Logout functionality
    const logoutButton = document.querySelector('.bi-box-arrow-right');
    if (logoutButton) {
        logoutButton.addEventListener('click', (e) => {
            e.preventDefault();
            sessionStorage.removeItem('user');
            window.location.href = 'index.html';
        });
    }

    // Populate user info in sidebar/profile
    if (token) {
        const user = JSON.parse(token);
        const userDropdown = document.querySelector('#dropdownUser1 strong');
        const profileName = document.querySelector('h3');
        const profileEmail = document.querySelector('.text-muted .bi-envelope-fill');

        if (userDropdown) {
            userDropdown.textContent = user.fullName;
        }
        if (window.location.pathname.endsWith('profile.html')) {
            document.querySelector('.rounded-circle.mb-3').src = user.avatar;
            document.querySelector('h3').textContent = user.fullName;
            document.querySelector('.badge.bg-primary').textContent = user.role === 'admin' ? 'System Admin' : 'User';
            if(profileEmail) {
                profileEmail.nextSibling.textContent = ` ${user.email}`;
            }
            const pii = document.querySelectorAll('.col-md-8 .row p');
            pii[0].innerHTML = `<strong>Full Name</strong><br>${user.fullName}`;
            pii[1].innerHTML = `<strong>Phone</strong><br>${user.phone}`;
            pii[2].innerHTML = `<strong>Role Level</strong><br>${user.roleLevel}`;
            pii[3].innerHTML = `<strong>Employee ID</strong><br>${user.employeeId}`;
            pii[4].innerHTML = `<strong>Department</strong><br><span class="badge bg-warning text-dark">${user.department}</span>`;
            pii[5].innerHTML = `<strong>Join Date</strong><br>${user.joinDate}`;
        }
    }

    // Fetch and display tasks
    if (window.location.pathname.endsWith('dashboard.html')) {
        fetchTasks(API_URL, 'dashboard');
    } else if (window.location.pathname.endsWith('my-tasks.html')) {
        const user = JSON.parse(token);
        fetchTasks(API_URL, 'my-tasks', Number(user.id));
    }

    // Handle create task form
    const createTaskForm = document.querySelector('form');
    if (createTaskForm && window.location.pathname.endsWith('create-task.html')) {
        createTaskForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const user = JSON.parse(token);
            const task = {
                title: document.getElementById('taskTitle').value,
                category: document.getElementById('category').selectedOptions[0].text,
                priority: document.getElementById('priority').selectedOptions[0].text,
                status: document.getElementById('status').selectedOptions[0].text,
                dueDate: document.getElementById('dueDate').value,
                description: document.getElementById('description').value,
                userId: Number(user.id),
                assignee: user.fullName
            };

            fetch(`${API_URL}/tasks`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(task)
            }).then(() => {
                Swal.fire('Success', 'Task created!', 'success').then(() => window.location.href = 'my-tasks.html');
            });
        });
    }

    // Handle edit task form
    const editTaskForm = document.querySelector('form');
    if (editTaskForm && window.location.pathname.endsWith('edit-task.html')) {
        const urlParams = new URLSearchParams(window.location.search);
        const taskId = urlParams.get('id');

        // Fetch task data and populate the form
        fetch(`${API_URL}/tasks/${taskId}`)
            .then(response => response.json())
            .then(task => {
                document.getElementById('taskTitle').value = task.title;
                document.getElementById('category').value = task.category;
                document.getElementById('priority').value = task.priority;
                document.getElementById('status').value = task.status;
                document.getElementById('dueDate').value = task.dueDate;
                document.getElementById('description').value = task.description;
            });

        editTaskForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const user = JSON.parse(token);
            const updatedTask = {
                title: document.getElementById('taskTitle').value,
                category: document.getElementById('category').value,
                priority: document.getElementById('priority').value,
                status: document.getElementById('status').value,
                dueDate: document.getElementById('dueDate').value,
                description: document.getElementById('description').value,
                userId: Number(user.id),
                assignee: user.fullName
            };

            fetch(`${API_URL}/tasks/${taskId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updatedTask)
            }).then(() => {
                Swal.fire('Success', 'Task updated!', 'success').then(() => {
                    if (user.role === 'admin') {
                        window.location.href = 'dashboard.html';
                    } else {
                        window.location.href = 'my-tasks.html';
                    }
                });
            });
        });
    }
});

function fetchTasks(apiUrl, page, userId = null) {
    let url = `${apiUrl}/tasks`;
    if (page === 'my-tasks' && userId) {
        url = `${apiUrl}/tasks?userId=${userId}`;
    }

    fetch(url)
        .then(response => response.json())
        .then(tasks => {
            const tbody = document.querySelector('.table tbody');
            tbody.innerHTML = '';
            tasks.forEach(task => {
                const row = document.createElement('tr');
                if (page === 'dashboard') {
                    row.innerHTML = `
                        <td>${task.title}</td>
                        <td>${task.assignee}</td>
                        <td><span class="badge bg-${getStatusColor(task.status)}">${task.status}</span></td>
                        <td><span class="badge bg-${getPriorityColor(task.priority)}">${task.priority}</span></td>
                        <td>${task.dueDate}</td>
                        <td>
                            <button class="btn btn-sm btn-outline-secondary" onclick="editTask(${task.id})"><i class="bi bi-pencil"></i></button>
                            <button class="btn btn-sm btn-outline-danger" onclick="deleteTask(${task.id})"><i class="bi bi-trash"></i></button>
                        </td>
                    `;
                } else {
                     row.innerHTML = `
                        <td><input type="checkbox" class="form-check-input"></td>
                        <td>${task.title}<br><small class="text-muted">${task.description || ''}</small></td>
                        <td><span class="badge bg-light text-dark border">${task.category}</span></td>
                        <td><span class="text-${getPriorityDot(task.priority)}">●</span> ${task.priority}</td>
                        <td><span class="badge bg-${getStatusColor(task.status)}">${task.status}</span></td>
                         <td>
                            <button class="btn btn-sm btn-outline-secondary" onclick="editTask(${task.id})"><i class="bi bi-pencil"></i></button>
                            <button class="btn btn-sm btn-outline-danger" onclick="deleteTask(${task.id})"><i class="bi bi-trash"></i></button>
                        </td>
                    `;
                }
                tbody.appendChild(row);
            });

            if (page === 'dashboard') {
                updateDashboardMetrics(tasks);
            }
        });
}

function editTask(taskId) {
    window.location.href = `edit-task.html?id=${taskId}`;
}

function deleteTask(taskId) {
    Swal.fire({
        title: 'Are you sure?',
        text: "You won't be able to revert this!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, delete it!'
    }).then((result) => {
        if (result.isConfirmed) {
            fetch(`http://localhost:3000/tasks/${taskId}`, {
                method: 'DELETE'
            }).then(() => {
                Swal.fire('Deleted!', 'Your task has been deleted.', 'success')
                .then(() => location.reload());
            });
        }
    });
}

function updateDashboardMetrics(tasks) {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'Completed').length;
    const pendingTasks = tasks.filter(t => t.status === 'Pending').length;
    const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    document.querySelector('.card-text.fs-2.fw-bold').textContent = totalTasks;
    document.querySelectorAll('.card-text.fs-2.fw-bold')[1].textContent = completedTasks;
    document.querySelectorAll('.card-text.fs-2.fw-bold')[2].textContent = pendingTasks;
    document.querySelectorAll('.card-text.fs-2.fw-bold')[3].textContent = `${progress}%`;
}

function getStatusColor(status) {
    switch (status) {
        case 'In Progress': return 'primary';
        case 'Pending': return 'warning text-dark';
        case 'Completed': return 'success';
        default: return 'secondary';
    }
}

function getPriorityColor(priority) {
    switch (priority) {
        case 'High': return 'danger';
        case 'Medium': return 'warning text-dark';
        case 'Low': return 'success';
        default: return 'secondary';
    }
}

function getPriorityDot(priority) {
    switch (priority) {
        case 'High': return 'danger';
        case 'Medium': return 'warning';
        case 'Low': return 'success';
        default: return 'secondary';
    }
}
