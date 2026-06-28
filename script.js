
let appData = {
    courses: [],
    assignments: [],
    attendance: [],
    grades: []
};

function loadData() {
    const saved = localStorage.getItem('studentDashboard');
    if (saved) {
        appData = JSON.parse(saved);
    } else {
        appData = {
            courses: [
                { id: 1, name: 'Mathematics 101', instructor: 'Dr. Smith', credits: 3, color: '#4f46e5' },
                { id: 2, name: 'Physics 201', instructor: 'Prof. Johnson', credits: 4, color: '#059669' },
                { id: 3, name: 'Computer Science 301', instructor: 'Dr. Williams', credits: 3, color: '#d97706' }
            ],
            assignments: [
                { id: 1, courseId: 1, title: 'Algebra Quiz', dueDate: '2026-07-10', completed: false },
                { id: 2, courseId: 2, title: "Newton's Laws Lab", dueDate: '2026-07-05', completed: true },
                { id: 3, courseId: 3, title: 'JavaScript Project', dueDate: '2026-07-20', completed: false }
            ],
            attendance: [
                { courseId: 1, present: 8, absent: 2 },
                { courseId: 2, present: 6, absent: 1 },
                { courseId: 3, present: 9, absent: 1 }
            ],
            grades: [
                { courseId: 1, grade: 'A' },
                { courseId: 2, grade: 'B+' },
                { courseId: 3, grade: 'A-' }
            ]
        };
        saveData();
    }
}

function saveData() {
    localStorage.setItem('studentDashboard', JSON.stringify(appData));
}

// ============================================
// HELPER FUNCTIONS
// ============================================

function getCourse(id) {
    return appData.courses.find(c => c.id === id);
}

function getCourseName(id) {
    const course = getCourse(id);
    return course ? course.name : 'Unknown Course';
}

function getGradePoints(grade) {
    const map = {
        'A': 4.0, 'A-': 3.7, 'B+': 3.3, 'B': 3.0,
        'B-': 2.7, 'C+': 2.3, 'C': 2.0, 'D': 1.0, 'F': 0.0
    };
    return map[grade.toUpperCase()] || 0;
}

function getGradeColor(grade) {
    const colors = {
        'A': '#10b981', 'A-': '#34d399', 'B+': '#60a5fa',
        'B': '#3b82f6', 'B-': '#818cf8', 'C+': '#fbbf24',
        'C': '#f59e0b', 'D': '#f97316', 'F': '#ef4444'
    };
    return colors[grade] || '#94a3b8';
}

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.style.borderColor = type === 'success' ? '#10b981' : '#ef4444';
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// ============================================
// RENDER FUNCTIONS
// ============================================

function renderDashboard() {
    const totalCourses = document.getElementById('totalCourses');
    const completedAssignments = document.getElementById('completedAssignments');
    const pendingAssignments = document.getElementById('pendingAssignments');
    const attendancePercent = document.getElementById('attendancePercent');
    
    if (totalCourses) totalCourses.textContent = appData.courses.length;
    
    const completed = appData.assignments.filter(a => a.completed).length;
    const pending = appData.assignments.filter(a => !a.completed).length;
    if (completedAssignments) completedAssignments.textContent = completed;
    if (pendingAssignments) pendingAssignments.textContent = pending;
    
    let totalPresent = 0, totalAbsent = 0;
    appData.attendance.forEach(a => {
        totalPresent += a.present;
        totalAbsent += a.absent;
    });
    const total = totalPresent + totalAbsent;
    const pct = total ? Math.round((totalPresent / total) * 100) : 0;
    if (attendancePercent) attendancePercent.textContent = pct + '%';
    
    // Recent courses
    const recentList = document.getElementById('recentCourses');
    if (recentList) {
        if (appData.courses.length === 0) {
            recentList.innerHTML = '<li class="empty-state">No courses yet. Add one now!</li>';
        } else {
            recentList.innerHTML = appData.courses.slice(0, 3).map(c => `
                <li class="course-item">
                    <div class="course-info">
                        <span class="course-color" style="background:${c.color}"></span>
                        <span class="course-name">${c.name}</span>
                    </div>
                    <span class="course-instructor">${c.instructor}</span>
                </li>
            `).join('');
        }
    }
    
    // Upcoming tasks
    const taskList = document.getElementById('upcomingTasks');
    if (taskList) {
        const upcoming = appData.assignments.filter(a => !a.completed).slice(0, 3);
        if (upcoming.length === 0) {
            taskList.innerHTML = '<li class="empty-state">No pending assignments.</li>';
        } else {
            taskList.innerHTML = upcoming.map(a => `
                <li class="task-item">
                    <div>
                        <div class="task-title">${a.title}</div>
                        <div style="font-size:13px;color:var(--text2)">${getCourseName(a.courseId)}</div>
                    </div>
                    <span class="task-status pending">Pending</span>
                </li>
            `).join('');
        }
    }
}

function renderCourses(filter = '') {
    const container = document.getElementById('coursesContainer');
    if (!container) return;
    
    let courses = appData.courses;
    if (filter) {
        courses = courses.filter(c => 
            c.name.toLowerCase().includes(filter.toLowerCase())
        );
    }
    
    if (courses.length === 0) {
        container.innerHTML = '<p class="empty-state">No courses found</p>';
        return;
    }
    
    container.innerHTML = courses.map(c => `
        <div class="course-card">
            <div class="title">${c.name}</div>
            <div class="meta">
                <i class="fas fa-user"></i> ${c.instructor} | 
                <i class="fas fa-star"></i> ${c.credits} credits
            </div>
            <div class="actions">
                <button class="btn btn-danger" onclick="deleteCourse(${c.id})">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        </div>
    `).join('');
}

function renderAssignments(filter = 'all') {
    const container = document.getElementById('assignmentsContainer');
    if (!container) return;
    
    let assignments = appData.assignments;
    if (filter === 'pending') {
        assignments = assignments.filter(a => !a.completed);
    } else if (filter === 'completed') {
        assignments = assignments.filter(a => a.completed);
    }
    
    if (assignments.length === 0) {
        container.innerHTML = '<p class="empty-state">No assignments found</p>';
        return;
    }
    
    container.innerHTML = assignments.map(a => `
        <div class="assignment-item">
            <div>
                <div class="assignment-title">${a.title}</div>
                <div class="assignment-course">${getCourseName(a.courseId)}</div>
                <div class="assignment-due">
                    <i class="far fa-calendar"></i> ${a.dueDate}
                </div>
            </div>
            <div class="assignment-actions">
                <button class="btn ${a.completed ? 'btn-success' : ''}" 
                        onclick="toggleAssignment(${a.id})">
                    ${a.completed ? '<i class="fas fa-check"></i> Done' : '<i class="fas fa-clock"></i> Pending'}
                </button>
                <button class="btn btn-danger" onclick="deleteAssignment(${a.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `).join('');
}

function renderAttendance() {
    const body = document.getElementById('attendanceBody');
    const percentLarge = document.getElementById('attendancePercentLarge');
    const presentDays = document.getElementById('presentDays');
    const absentDays = document.getElementById('absentDays');
    const totalClasses = document.getElementById('totalClasses');
    const circle = document.getElementById('attendanceCircle');
    
    if (!body) return;
    
    let totalPresent = 0, totalAbsent = 0;
    
    if (appData.attendance.length === 0) {
        body.innerHTML = '<tr><td colspan="5" class="empty-state">No attendance records</td></tr>';
        if (percentLarge) percentLarge.textContent = '0%';
        if (presentDays) presentDays.textContent = '0';
        if (absentDays) absentDays.textContent = '0';
        if (totalClasses) totalClasses.textContent = '0';
        if (circle) circle.style.strokeDashoffset = '339.292';
        return;
    }
    
    body.innerHTML = appData.attendance.map(a => {
        const course = getCourse(a.courseId);
        const total = a.present + a.absent;
        const pct = total ? Math.round((a.present / total) * 100) : 0;
        totalPresent += a.present;
        totalAbsent += a.absent;
        return `
            <tr>
                <td>${course ? course.name : 'Unknown'}</td>
                <td>${total}</td>
                <td>${a.present}</td>
                <td>${a.absent}</td>
                <td>${pct}%</td>
            </tr>
        `;
    }).join('');
    
    const total = totalPresent + totalAbsent;
    const pct = total ? Math.round((totalPresent / total) * 100) : 0;
    
    if (percentLarge) percentLarge.textContent = pct + '%';
    if (presentDays) presentDays.textContent = totalPresent;
    if (absentDays) absentDays.textContent = totalAbsent;
    if (totalClasses) totalClasses.textContent = total;
    
    if (circle) {
        const offset = 339.292 * (1 - (pct / 100));
        circle.style.strokeDashoffset = offset;
    }
}

function renderGrades() {
    const body = document.getElementById('gradesBody');
    const gpaDisplay = document.getElementById('gpaDisplay');
    const gradeBars = document.getElementById('gradeBars');
    
    if (!body) return;
    
    let totalPoints = 0, totalCredits = 0;
    
    if (appData.grades.length === 0) {
        body.innerHTML = '<tr><td colspan="4" class="empty-state">No grades recorded</td></tr>';
        if (gpaDisplay) gpaDisplay.textContent = '0.00';
        if (gradeBars) gradeBars.innerHTML = '<p class="empty-state">No grades to display</p>';
        return;
    }
    
    body.innerHTML = appData.grades.map(g => {
        const course = getCourse(g.courseId);
        const points = getGradePoints(g.grade);
        const credits = course ? course.credits : 3;
        totalPoints += points * credits;
        totalCredits += credits;
        return `
            <tr>
                <td>${course ? course.name : 'Unknown'}</td>
                <td>${credits}</td>
                <td>${g.grade}</td>
                <td>${points.toFixed(2)}</td>
            </tr>
        `;
    }).join('');
    
    const gpa = totalCredits ? (totalPoints / totalCredits) : 0;
    if (gpaDisplay) gpaDisplay.textContent = gpa.toFixed(2);
    
    // Grade distribution
    const grades = ['A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'D', 'F'];
    const counts = {};
    appData.grades.forEach(g => {
        counts[g.grade] = (counts[g.grade] || 0) + 1;
    });
    const max = Math.max(...Object.values(counts), 1);
    
    if (gradeBars) {
        const hasGrades = grades.some(g => counts[g]);
        if (!hasGrades) {
            gradeBars.innerHTML = '<p class="empty-state">No grades to display</p>';
            return;
        }
        
        gradeBars.innerHTML = grades.filter(g => counts[g]).map(g => `
            <div class="grade-bar-item">
                <span class="label">${g}</span>
                <div class="bar">
                    <div class="fill" style="width:${(counts[g]/max)*100}%;background:${getGradeColor(g)}"></div>
                </div>
                <span class="count">${counts[g]}</span>
            </div>
        `).join('');
    }
}

function populateSelects() {
    const selectIds = ['aCourse', 'gCourse', 'attCourse'];
    selectIds.forEach(id => {
        const select = document.getElementById(id);
        if (!select) return;
        const currentValue = select.value;
        select.innerHTML = '<option value="">Select Course</option>';
        appData.courses.forEach(c => {
            select.innerHTML += `<option value="${c.id}">${c.name}</option>`;
        });
        if (currentValue && appData.courses.some(c => c.id == currentValue)) {
            select.value = currentValue;
        }
    });
}

function renderAll() {
    renderDashboard();
    const searchInput = document.getElementById('courseSearch');
    renderCourses(searchInput ? searchInput.value : '');
    const filterSelect = document.getElementById('assignmentFilter');
    renderAssignments(filterSelect ? filterSelect.value : 'all');
    renderAttendance();
    renderGrades();
    populateSelects();
}

// ============================================
// CRUD OPERATIONS
// ============================================

function addCourse(name, instructor, credits, color) {
    const course = {
        id: Date.now(),
        name: name,
        instructor: instructor,
        credits: parseInt(credits),
        color: color
    };
    appData.courses.push(course);
    saveData();
    renderAll();
    showToast('Course added successfully!');
}

function deleteCourse(id) {
    if (!confirm('Are you sure you want to delete this course?')) return;
    appData.courses = appData.courses.filter(c => c.id !== id);
    appData.assignments = appData.assignments.filter(a => a.courseId !== id);
    appData.attendance = appData.attendance.filter(a => a.courseId !== id);
    appData.grades = appData.grades.filter(g => g.courseId !== id);
    saveData();
    renderAll();
    showToast('Course deleted');
}

function addAssignment(title, courseId, dueDate) {
    const assignment = {
        id: Date.now(),
        courseId: parseInt(courseId),
        title: title,
        dueDate: dueDate,
        completed: false
    };
    appData.assignments.push(assignment);
    saveData();
    renderAll();
    showToast('Assignment added!');
}

function toggleAssignment(id) {
    const assignment = appData.assignments.find(a => a.id === id);
    if (assignment) {
        assignment.completed = !assignment.completed;
        saveData();
        renderAll();
        showToast(assignment.completed ? 'Assignment completed!' : 'Assignment reopened');
    }
}

function deleteAssignment(id) {
    if (!confirm('Delete this assignment?')) return;
    appData.assignments = appData.assignments.filter(a => a.id !== id);
    saveData();
    renderAll();
    showToast('Assignment deleted');
}

function markAttendance(courseId, status) {
    let record = appData.attendance.find(a => a.courseId === parseInt(courseId));
    if (!record) {
        record = { courseId: parseInt(courseId), present: 0, absent: 0 };
        appData.attendance.push(record);
    }
    if (status === 'present') {
        record.present++;
    } else {
        record.absent++;
    }
    saveData();
    renderAll();
    showToast('Attendance marked!');
}

function addGrade(courseId, grade) {
    appData.grades.push({
        courseId: parseInt(courseId),
        grade: grade.toUpperCase()
    });
    saveData();
    renderAll();
    showToast('Grade added!');
}

// ============================================
// NAVIGATION
// ============================================

function navigateTo(page) {
    document.querySelectorAll('.page').forEach(p => {
        p.classList.remove('active');
    });
    const targetPage = document.getElementById(page);
    if (targetPage) {
        targetPage.classList.add('active');
    }
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.dataset.page === page) {
            link.classList.add('active');
        }
    });
    const titleMap = {
        'dashboard': 'Dashboard',
        'courses': 'My Courses',
        'assignments': 'Assignments',
        'attendance': 'Attendance',
        'grades': 'Grades'
    };
    document.getElementById('pageTitle').textContent = titleMap[page] || 'Dashboard';
}

// ============================================
// THEME CONTROL
// ============================================

function toggleTheme() {
    const html = document.documentElement;
    const isDark = html.getAttribute('data-theme') === 'dark';
    const newTheme = isDark ? 'light' : 'dark';
    html.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    
    const themeBtn = document.getElementById('themeToggle');
    if (newTheme === 'dark') {
        themeBtn.innerHTML = '<i class="fas fa-sun"></i> Light Mode';
    } else {
        themeBtn.innerHTML = '<i class="fas fa-moon"></i> Dark Mode';
    }
}

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    // Load theme
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    if (savedTheme === 'dark') {
        document.getElementById('themeToggle').innerHTML = '<i class="fas fa-sun"></i> Light Mode';
    }
    
    // Load data
    loadData();
    
    // Render everything
    renderAll();
    
    // Set current date
    const now = new Date();
    const dateStr = now.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });
    document.getElementById('currentDate').textContent = dateStr;
    
    // ===== NAVIGATION =====
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            navigateTo(this.dataset.page);
        });
    });
    
    document.querySelectorAll('.view-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            navigateTo(this.dataset.page);
        });
    });
    
    // ===== MENU TOGGLE =====
    document.getElementById('menuBtn').addEventListener('click', function() {
        document.querySelector('.sidebar').classList.toggle('open');
    });
    
    // ===== THEME TOGGLE =====
    document.getElementById('themeToggle').addEventListener('click', toggleTheme);
    
    // ===== MODAL CONTROLS =====
    document.querySelectorAll('.close').forEach(btn => {
        btn.addEventListener('click', function() {
            const modalId = this.dataset.modal;
            if (modalId) {
                document.getElementById(modalId).classList.remove('show');
            }
        });
    });
    
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                this.classList.remove('show');
            }
        });
    });
    
    // ===== ADD COURSE =====
    document.getElementById('addCourseBtn').addEventListener('click', function() {
        document.getElementById('courseModal').classList.add('show');
    });
    
    document.getElementById('courseForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const name = document.getElementById('cName').value;
        const instructor = document.getElementById('cInstructor').value;
        const credits = document.getElementById('cCredits').value;
        const color = document.getElementById('cColor').value;
        addCourse(name, instructor, credits, color);
        this.reset();
        document.getElementById('courseModal').classList.remove('show');
    });
    
    // ===== ADD ASSIGNMENT =====
    document.getElementById('addAssignmentBtn').addEventListener('click', function() {
        populateSelects();
        document.getElementById('assignmentModal').classList.add('show');
    });
    
    document.getElementById('assignmentForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const title = document.getElementById('aTitle').value;
        const courseId = document.getElementById('aCourse').value;
        const dueDate = document.getElementById('aDueDate').value;
        addAssignment(title, courseId, dueDate);
        this.reset();
        document.getElementById('assignmentModal').classList.remove('show');
    });
    
    // ===== ASSIGNMENT FILTER =====
    document.getElementById('assignmentFilter').addEventListener('change', function() {
        renderAssignments(this.value);
    });
    
    // ===== ADD GRADE =====
    document.getElementById('addGradeBtn').addEventListener('click', function() {
        populateSelects();
        document.getElementById('gradeModal').classList.add('show');
    });
    
    document.getElementById('gradeForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const courseId = document.getElementById('gCourse').value;
        const grade = document.getElementById('gValue').value;
        addGrade(courseId, grade);
        this.reset();
        document.getElementById('gradeModal').classList.remove('show');
    });
    
    // ===== MARK ATTENDANCE =====
    document.getElementById('markAttendanceBtn').addEventListener('click', function() {
        populateSelects();
        document.getElementById('attendanceModal').classList.add('show');
    });
    
    document.getElementById('attendanceForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const courseId = document.getElementById('attCourse').value;
        const status = document.querySelector('input[name="status"]:checked').value;
        markAttendance(courseId, status);
        this.reset();
        document.getElementById('attendanceModal').classList.remove('show');
    });
    
    // ===== COURSE SEARCH =====
    document.getElementById('courseSearch').addEventListener('input', function() {
        renderCourses(this.value);
    });
});

window.deleteCourse = deleteCourse;
window.toggleAssignment = toggleAssignment;
window.deleteAssignment = deleteAssignment;
window.navigateTo = navigateTo;