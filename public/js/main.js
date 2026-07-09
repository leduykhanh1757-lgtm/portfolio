// ============================================
// Navigation & Scroll
// ============================================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

const nav = document.querySelector('nav');
const scrollTopBtn = document.getElementById('scrollTopBtn');
const sections = document.querySelectorAll('section[id]');
const navLinksAll = document.querySelectorAll('.nav-links a');

window.addEventListener('scroll', () => {
    // Nav scrolled state
    nav.classList.toggle('scrolled', window.scrollY > 50);

    // Scroll to top visibility
    if (scrollTopBtn) {
        scrollTopBtn.classList.toggle('visible', window.scrollY > 400);
    }

    // Active nav link
    let current = '';
    sections.forEach(section => {
        if (window.scrollY >= section.offsetTop - 100) {
            current = section.getAttribute('id');
        }
    });
    navLinksAll.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === '#' + current);
    });
});

if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// ============================================
// Mobile Menu
// ============================================
const mobileMenuBtn = document.querySelector('.mobile-menu');
const mobileDrawer = document.getElementById('mobileDrawer');
const mobileOverlay = document.getElementById('mobileOverlay');

function closeMobileMenu() {
    mobileDrawer?.classList.remove('active');
    mobileOverlay?.classList.remove('active');
}

mobileMenuBtn?.addEventListener('click', () => {
    mobileDrawer?.classList.toggle('active');
    mobileOverlay?.classList.toggle('active');
});

mobileOverlay?.addEventListener('click', closeMobileMenu);

document.querySelectorAll('.mobile-nav-drawer a').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        closeMobileMenu();
        const target = document.querySelector(link.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

// ============================================
// Intersection Observer - Fade In
// ============================================
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, observerOptions);

document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));

// ============================================
// Skill Bar Animation
// ============================================
const skillObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting && !entry.target.classList.contains('animated')) {
            entry.target.classList.add('animated');
            entry.target.querySelectorAll('.skill-progress').forEach(bar => {
                const width = bar.style.width;
                bar.style.width = '0%';
                setTimeout(() => { bar.style.width = width; }, 100);
            });
        }
    });
}, observerOptions);

document.querySelectorAll('.skill-category').forEach(el => skillObserver.observe(el));

// ============================================
// Modal System
// ============================================
const modal = document.getElementById('toolModal');
const modalBody = document.getElementById('modalBody');
const closeModalEl = document.querySelector('.close-modal');

let pomodoroInterval = null;
let pomodoroTime = 25 * 60;
let trackerInterval = null;
let trackerStartTime = null;
let trackedActivities = JSON.parse(localStorage.getItem('trackedActivities') || '[]');
let map = null;
let mapMarkers = [];
let mapRoute = null;

// Open modal on tool card click
document.querySelectorAll('.tool-card[data-tool]').forEach(card => {
    card.addEventListener('click', () => openToolModal(card.getAttribute('data-tool')));
});

function closeModalFunc() {
    modal.classList.remove('active');
    if (pomodoroInterval) { clearInterval(pomodoroInterval); pomodoroInterval = null; }
    if (trackerInterval) { clearInterval(trackerInterval); trackerInterval = null; }
}

closeModalEl.addEventListener('click', closeModalFunc);
window.addEventListener('click', (e) => { if (e.target === modal) closeModalFunc(); });

function openToolModal(tool) {
    modal.classList.add('active');
    const contentMap = {
        calendar: getCalendarContent,
        todo: getTodoContent,
        notes: getNotesContent,
        pomodoro: getPomodoroContent,
        maps: getMapsContent,
        tracker: getTrackerContent
    };

    modalBody.innerHTML = (contentMap[tool] || (() => ''))();

    setTimeout(() => {
        if (tool === 'calendar') {
            initCalendar();
            document.getElementById('eventTitle')?.addEventListener('keypress', (e) => { if (e.key === 'Enter') addEvent(); });
        }
        if (tool === 'todo') {
            initTodo();
            document.getElementById('todoInput')?.addEventListener('keypress', (e) => { if (e.key === 'Enter') addTodo(); });
        }
        if (tool === 'notes') initNotes();
        if (tool === 'pomodoro') initPomodoro();
        if (tool === 'maps') {
            initMaps();
            document.getElementById('toLocation')?.addEventListener('keypress', (e) => { if (e.key === 'Enter') findRoute(); });
        }
        if (tool === 'tracker') initTracker();
    }, 100);
}

// ============================================
// Calendar Tool
// ============================================
function getCalendarContent() {
    return `
        <div class="modal-header">
            <h2><i class="fas fa-calendar-alt"></i> Lịch Hẹn</h2>
            <p>Quản lý lịch trình và sự kiện của bạn</p>
        </div>
        <div>
            <input type="date" id="eventDate" class="todo-input">
            <input type="text" id="eventTitle" class="todo-input" placeholder="Tiêu đề sự kiện">
            <input type="time" id="eventTime" class="todo-input">
            <button class="timer-btn" onclick="addEvent()">Thêm sự kiện</button>
        </div>
        <div id="calendarContainer"></div>
    `;
}

function initCalendar() {
    renderCalendar();
}

function renderCalendar() {
    const container = document.getElementById('calendarContainer');
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const dayNames = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
    let html = '<div class="calendar-grid">';

    dayNames.forEach(day => {
        html += `<div style="font-weight: bold; text-align: center;">${day}</div>`;
    });

    for (let i = 0; i < firstDay; i++) html += '<div></div>';

    for (let day = 1; day <= daysInMonth; day++) {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const isToday = day === now.getDate() && month === now.getMonth();
        const hasEvent = hasEventOnDate(dateStr);
        html += `<div class="calendar-day ${isToday ? 'today' : ''} ${hasEvent ? 'has-event' : ''}" data-date="${dateStr}">${day}</div>`;
    }

    html += '</div>';
    container.innerHTML = html;
}

function hasEventOnDate(dateStr) {
    const events = JSON.parse(localStorage.getItem('calendarEvents') || '[]');
    return events.some(e => e.date === dateStr);
}

function addEvent() {
    const date = document.getElementById('eventDate').value;
    const title = document.getElementById('eventTitle').value;
    const time = document.getElementById('eventTime').value;

    if (!date || !title) { alert('Vui lòng điền đầy đủ thông tin'); return; }

    const events = JSON.parse(localStorage.getItem('calendarEvents') || '[]');
    events.push({ date, title, time });
    localStorage.setItem('calendarEvents', JSON.stringify(events));

    document.getElementById('eventTitle').value = '';
    document.getElementById('eventTime').value = '';
    renderCalendar();
}

// ============================================
// Todo Tool
// ============================================
function getTodoContent() {
    return `
        <div class="modal-header">
            <h2><i class="fas fa-tasks"></i> Quản Lý Công Việc</h2>
            <p>Thêm và quản lý danh sách công việc của bạn</p>
        </div>
        <div>
            <input type="text" id="todoInput" class="todo-input" placeholder="Thêm công việc mới...">
            <button class="timer-btn" onclick="addTodo()">Thêm</button>
        </div>
        <div id="todoList"></div>
    `;
}

function initTodo() { renderTodos(); }

function renderTodos() {
    const todos = JSON.parse(localStorage.getItem('todos') || '[]');
    const container = document.getElementById('todoList');

    if (todos.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-light);">Chưa có công việc nào</p>';
        return;
    }

    container.innerHTML = todos.map((todo, index) => `
        <div class="todo-item ${todo.completed ? 'completed' : ''}">
            <input type="checkbox" ${todo.completed ? 'checked' : ''} onchange="toggleTodo(${index})">
            <span class="todo-text">${todo.text}</span>
            <button onclick="deleteTodo(${index})" style="margin-left: auto; background: #ef4444; color: white; border: none; padding: 0.5rem 1rem; border-radius: 5px; cursor: pointer;">Xóa</button>
        </div>
    `).join('');
}

function addTodo() {
    const input = document.getElementById('todoInput');
    const text = input.value.trim();
    if (!text) return;

    const todos = JSON.parse(localStorage.getItem('todos') || '[]');
    todos.push({ text, completed: false });
    localStorage.setItem('todos', JSON.stringify(todos));
    input.value = '';
    renderTodos();
}

function toggleTodo(index) {
    const todos = JSON.parse(localStorage.getItem('todos') || '[]');
    todos[index].completed = !todos[index].completed;
    localStorage.setItem('todos', JSON.stringify(todos));
    renderTodos();
}

function deleteTodo(index) {
    const todos = JSON.parse(localStorage.getItem('todos') || '[]');
    todos.splice(index, 1);
    localStorage.setItem('todos', JSON.stringify(todos));
    renderTodos();
}

// ============================================
// Notes Tool
// ============================================
function getNotesContent() {
    return `
        <div class="modal-header">
            <h2><i class="fas fa-sticky-note"></i> Ghi Chú</h2>
            <p>Lưu trữ và quản lý ghi chú của bạn</p>
        </div>
        <div>
            <input type="text" id="noteTitle" class="todo-input" placeholder="Tiêu đề ghi chú">
            <textarea id="noteContent" class="todo-input" placeholder="Nội dung ghi chú..." rows="4"></textarea>
            <button class="timer-btn" onclick="addNote()">Lưu ghi chú</button>
        </div>
        <div class="notes-container" id="notesList"></div>
    `;
}

function initNotes() { renderNotes(); }

function renderNotes() {
    const notes = JSON.parse(localStorage.getItem('notes') || '[]');
    const container = document.getElementById('notesList');

    if (notes.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-light);">Chưa có ghi chú nào</p>';
        return;
    }

    container.innerHTML = notes.map((note, index) => `
        <div class="note-item">
            <h4>${note.title}</h4>
            <p>${note.content}</p>
            <span class="delete-note" onclick="deleteNote(${index})"><i class="fas fa-trash"></i></span>
        </div>
    `).join('');
}

function addNote() {
    const title = document.getElementById('noteTitle').value.trim();
    const content = document.getElementById('noteContent').value.trim();
    if (!title || !content) { alert('Vui lòng điền đầy đủ thông tin'); return; }

    const notes = JSON.parse(localStorage.getItem('notes') || '[]');
    notes.push({ title, content });
    localStorage.setItem('notes', JSON.stringify(notes));

    document.getElementById('noteTitle').value = '';
    document.getElementById('noteContent').value = '';
    renderNotes();
}

function deleteNote(index) {
    const notes = JSON.parse(localStorage.getItem('notes') || '[]');
    notes.splice(index, 1);
    localStorage.setItem('notes', JSON.stringify(notes));
    renderNotes();
}

// ============================================
// Pomodoro Timer
// ============================================
function getPomodoroContent() {
    return `
        <div class="modal-header">
            <h2><i class="fas fa-focus"></i> Pomodoro Timer</h2>
            <p>Kỹ thuật Pomodoro để tập trung làm việc</p>
        </div>
        <div class="pomodoro-timer">
            <div class="timer-display" id="pomodoroDisplay">25:00</div>
            <div class="timer-controls">
                <button class="timer-btn" onclick="startPomodoro()">Bắt đầu</button>
                <button class="timer-btn" onclick="pausePomodoro()">Tạm dừng</button>
                <button class="timer-btn" onclick="resetPomodoro()">Đặt lại</button>
            </div>
            <div style="margin-top: 2rem;">
                <button class="timer-btn" onclick="setPomodoroTime(25)">25 phút</button>
                <button class="timer-btn" onclick="setPomodoroTime(15)">15 phút</button>
                <button class="timer-btn" onclick="setPomodoroTime(5)">5 phút</button>
            </div>
        </div>
    `;
}

function initPomodoro() { updatePomodoroDisplay(); }

function updatePomodoroDisplay() {
    const minutes = Math.floor(pomodoroTime / 60);
    const seconds = pomodoroTime % 60;
    document.getElementById('pomodoroDisplay').textContent =
        `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function startPomodoro() {
    if (pomodoroInterval) return;
    pomodoroInterval = setInterval(() => {
        if (pomodoroTime > 0) {
            pomodoroTime--;
            updatePomodoroDisplay();
        } else {
            clearInterval(pomodoroInterval);
            pomodoroInterval = null;
            alert('Hết giờ! Nghỉ ngơi một chút nhé!');
        }
    }, 1000);
}

function pausePomodoro() {
    if (pomodoroInterval) { clearInterval(pomodoroInterval); pomodoroInterval = null; }
}

function resetPomodoro() {
    pausePomodoro();
    pomodoroTime = 25 * 60;
    updatePomodoroDisplay();
}

function setPomodoroTime(minutes) {
    pausePomodoro();
    pomodoroTime = minutes * 60;
    updatePomodoroDisplay();
}

// ============================================
// Maps Tool
// ============================================
function getMapsContent() {
    return `
        <div class="modal-header">
            <h2><i class="fas fa-route"></i> Lập Kế Hoạch Đường Đi</h2>
            <p>Tìm đường đi tối ưu giữa các địa điểm</p>
        </div>
        <div>
            <input type="text" id="fromLocation" class="todo-input" placeholder="Điểm xuất phát (VD: Cầu Giấy, Hà Nội)" value="Cầu Giấy, Hà Nội">
            <input type="text" id="toLocation" class="todo-input" placeholder="Điểm đến (VD: Hoàn Kiếm, Hà Nội)" value="Hoàn Kiếm, Hà Nội">
            <div style="display: flex; gap: 0.5rem; margin-top: 0.5rem;">
                <button class="timer-btn" onclick="findRoute()" style="flex: 1;">Tìm đường</button>
                <button class="timer-btn" onclick="clearRoute()" style="background: #ef4444;">Xóa</button>
            </div>
        </div>
        <div class="map-container" id="mapContainer" style="min-height: 400px;"></div>
        <div id="routeInfo" style="margin-top: 1rem;"></div>
    `;
}

function initMaps() {
    setTimeout(() => {
        const container = document.getElementById('mapContainer');
        if (!container) return;

        if (!map) {
            map = L.map('mapContainer', { zoomControl: true }).setView([21.0285, 105.8542], 12);
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '© OpenStreetMap contributors',
                maxZoom: 19
            }).addTo(map);
        } else {
            map.invalidateSize();
        }

        setTimeout(() => {
            if (map) {
                map.invalidateSize();
                if (!mapRoute) map.setView([21.0285, 105.8542], 12);
            }
        }, 300);
    }, 50);
}

function clearRoute() {
    if (!map) return;
    mapMarkers.forEach(marker => map.removeLayer(marker));
    mapMarkers = [];
    if (mapRoute) { map.removeLayer(mapRoute); mapRoute = null; }
    map.setView([21.0285, 105.8542], 12);
    document.getElementById('routeInfo').innerHTML = '';
}

async function findRoute() {
    const from = document.getElementById('fromLocation').value;
    const to = document.getElementById('toLocation').value;

    if (!from || !to) { alert('Vui lòng nhập địa điểm'); return; }

    document.getElementById('routeInfo').innerHTML = '<div style="text-align: center; padding: 1rem;">Đang tìm đường...</div>';

    try {
        const [fromData, toData] = await Promise.all([
            fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(from)}&limit=1&countrycodes=vn`).then(r => r.json()),
            fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(to)}&limit=1&countrycodes=vn`).then(r => r.json())
        ]);

        if (fromData.length === 0 || toData.length === 0) {
            alert('Không tìm thấy địa điểm. Vui lòng thử lại với tên địa điểm cụ thể hơn.');
            document.getElementById('routeInfo').innerHTML = '';
            return;
        }

        const fromLat = parseFloat(fromData[0].lat);
        const fromLon = parseFloat(fromData[0].lon);
        const toLat = parseFloat(toData[0].lat);
        const toLon = parseFloat(toData[0].lon);

        clearRoute();

        const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${fromLon},${fromLat};${toLon},${toLat}?overview=full&geometries=geojson&steps=true`;
        const routeData = await fetch(osrmUrl).then(r => r.json());

        if (routeData.code !== 'Ok' || !routeData.routes?.length) {
            drawStraightLine(fromLat, fromLon, toLat, toLon, from, to);
            return;
        }

        const route = routeData.routes[0];
        const latLngs = route.geometry.coordinates.map(coord => [coord[1], coord[0]]);

        mapRoute = L.polyline(latLngs, { color: '#2563eb', weight: 5, opacity: 0.8 }).addTo(map);

        const startIcon = L.divIcon({
            className: 'custom-marker',
            html: '<div style="background: #10b981; width: 30px; height: 30px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);"></div>',
            iconSize: [30, 30], iconAnchor: [15, 15]
        });

        const endIcon = L.divIcon({
            className: 'custom-marker',
            html: '<div style="background: #ef4444; width: 30px; height: 30px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);"></div>',
            iconSize: [30, 30], iconAnchor: [15, 15]
        });

        mapMarkers = [
            L.marker([fromLat, fromLon], { icon: startIcon }).addTo(map).bindPopup(`<strong>Điểm xuất phát:</strong><br>${from}`),
            L.marker([toLat, toLon], { icon: endIcon }).addTo(map).bindPopup(`<strong>Điểm đến:</strong><br>${to}`)
        ];

        map.fitBounds(mapRoute.getBounds(), { padding: [50, 50] });

        const distance = (route.distance / 1000).toFixed(2);
        const duration = Math.round(route.duration / 60);

        let directionsHtml = '';
        if (route.legs?.[0]?.steps) {
            directionsHtml = '<div style="margin-top: 1rem; max-height: 200px; overflow-y: auto;">';
            directionsHtml += '<strong>Hướng dẫn đường đi:</strong><ol style="margin-top: 0.5rem; padding-left: 1.5rem;">';
            route.legs[0].steps.slice(0, 10).forEach(step => {
                directionsHtml += `<li style="margin-bottom: 0.5rem; font-size: 0.9rem;">${step.maneuver.instruction || 'Tiếp tục'}</li>`;
            });
            directionsHtml += '</ol></div>';
        }

        document.getElementById('routeInfo').innerHTML = `
            <div style="background: var(--light); padding: 1.5rem; border-radius: 10px;">
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem; margin-bottom: 1rem;">
                    <div>
                        <strong style="color: var(--primary-color);">Khoảng cách</strong><br>
                        <span style="font-size: 1.5rem; font-weight: bold;">${distance} km</span>
                    </div>
                    <div>
                        <strong style="color: var(--primary-color);">Thời gian</strong><br>
                        <span style="font-size: 1.5rem; font-weight: bold;">${duration} phút</span>
                    </div>
                </div>
                ${directionsHtml}
            </div>
        `;
    } catch (error) {
        console.error('Error:', error);
        alert('Có lỗi xảy ra khi tìm đường. Vui lòng thử lại.');
        document.getElementById('routeInfo').innerHTML = '';
    }
}

function drawStraightLine(fromLat, fromLon, toLat, toLon, from, to) {
    clearRoute();
    mapRoute = L.polyline([[fromLat, fromLon], [toLat, toLon]], { color: '#2563eb', weight: 3, dashArray: '10, 5' }).addTo(map);

    mapMarkers = [
        L.marker([fromLat, fromLon]).addTo(map).bindPopup(`Điểm xuất phát: ${from}`),
        L.marker([toLat, toLon]).addTo(map).bindPopup(`Điểm đến: ${to}`)
    ];
    map.fitBounds([[fromLat, fromLon], [toLat, toLon]], { padding: [50, 50] });

    const distance = calculateDistance(fromLat, fromLon, toLat, toLon);
    document.getElementById('routeInfo').innerHTML = `
        <div style="background: var(--light); padding: 1rem; border-radius: 10px;">
            <strong>Thông tin đường đi (ước tính):</strong><br>
            Khoảng cách: ${distance.toFixed(2)} km<br>
            Thời gian ước tính: ${Math.round(distance * 2)} phút (xe máy)
        </div>
    `;
}

function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// ============================================
// Time Tracker Tool
// ============================================
function getTrackerContent() {
    return `
        <div class="modal-header">
            <h2><i class="fas fa-stopwatch"></i> Theo Dõi Thời Gian</h2>
            <p>Theo dõi thời gian làm việc của bạn</p>
        </div>
        <div>
            <input type="text" id="activityName" class="todo-input" placeholder="Tên hoạt động">
            <button class="timer-btn" onclick="startTracking()">Bắt đầu theo dõi</button>
            <button class="timer-btn" onclick="stopTracking()">Dừng</button>
        </div>
        <div class="time-tracker" id="trackerDisplay">
            <div style="text-align: center; font-size: 2rem; margin: 1rem 0;" id="currentTime">00:00:00</div>
        </div>
        <div id="trackedActivitiesList"></div>
    `;
}

function initTracker() {
    renderTrackedActivities();
}

function startTracking() {
    const activityName = document.getElementById('activityName').value.trim();
    if (!activityName) { alert('Vui lòng nhập tên hoạt động'); return; }

    if (trackerInterval) stopTracking();

    trackerStartTime = Date.now();
    trackerInterval = setInterval(() => {
        const elapsed = Math.floor((Date.now() - trackerStartTime) / 1000);
        const hours = Math.floor(elapsed / 3600);
        const minutes = Math.floor((elapsed % 3600) / 60);
        const seconds = elapsed % 60;
        document.getElementById('currentTime').textContent =
            `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }, 1000);
}

function stopTracking() {
    if (!trackerInterval) return;

    clearInterval(trackerInterval);
    trackerInterval = null;

    const activityName = document.getElementById('activityName').value.trim();
    if (activityName && trackerStartTime) {
        trackedActivities.push({
            name: activityName,
            duration: Math.floor((Date.now() - trackerStartTime) / 1000),
            date: new Date().toISOString()
        });
        localStorage.setItem('trackedActivities', JSON.stringify(trackedActivities));
        document.getElementById('activityName').value = '';
        renderTrackedActivities();
    }

    document.getElementById('currentTime').textContent = '00:00:00';
    trackerStartTime = null;
}

function renderTrackedActivities() {
    const container = document.getElementById('trackedActivitiesList');
    if (trackedActivities.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-light);">Chưa có hoạt động nào được theo dõi</p>';
        return;
    }

    container.innerHTML = trackedActivities.slice(-10).reverse().map(activity => {
        const hours = Math.floor(activity.duration / 3600);
        const minutes = Math.floor((activity.duration % 3600) / 60);
        const date = new Date(activity.date).toLocaleDateString('vi-VN');
        return `
            <div class="tracker-item">
                <div><strong>${activity.name}</strong><br><small>${date}</small></div>
                <div>${hours}h ${minutes}m</div>
            </div>
        `;
    }).join('');
}
