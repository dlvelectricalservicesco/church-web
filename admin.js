/**
 * CHURCH ADMIN PANEL — ADMIN.JS
 * Logic for managing church data and exporting to data.js
 */

document.addEventListener('DOMContentLoaded', async () => {
    // --- Constants ---
    // Removed hardcoded ADMIN_PASSWORD for security.

    // --- State ---
    let localData = JSON.parse(JSON.stringify(window.churchData || {}));
    let currentIconTarget = { idx: null, key: null, section: null };

    const commonIcons = [
        // --- Spiritual & Church ---
        { class: 'fas fa-church', name: 'Church' },
        { class: 'fas fa-cross', name: 'Cross' },
        { class: 'fas fa-bible', name: 'Bible' },
        { class: 'fas fa-hands-praying', name: 'Prayer' },
        { class: 'fas fa-music', name: 'Worship' },
        { class: 'fas fa-microphone', name: 'Pastor' },
        { class: 'fas fa-dove', name: 'Holy Spirit' },
        { class: 'fas fa-water', name: 'Baptism' },
        { class: 'fas fa-bread-slice', name: 'Communion' },
        { class: 'fas fa-heart', name: 'Love' },
        { class: 'fas fa-shield-halved', name: 'Protection' },

        // --- Community & Ministries ---
        { class: 'fas fa-users', name: 'Community' },
        { class: 'fas fa-child', name: 'Kids' },
        { class: 'fas fa-people-group', name: 'Fellowship' },
        { class: 'fas fa-hand-holding-heart', name: 'Charity' },
        { class: 'fas fa-graduation-cap', name: 'Education' },
        { class: 'fas fa-globe', name: 'Missions' },
        { class: 'fas fa-handshake', name: 'Welcome' },
        { class: 'fas fa-leaf', name: 'Growth' },

        // --- Events & Activities ---
        { class: 'fas fa-calendar-days', name: 'Event' },
        { class: 'fas fa-bullhorn', name: 'Alert' },
        { class: 'fas fa-campground', name: 'Camp' },
        { class: 'fas fa-cake-candles', name: 'Celebration' },
        { class: 'fas fa-sun', name: 'Sunday' },
        { class: 'fas fa-moon', name: 'Night' },
        { class: 'fas fa-coffee', name: 'Coffee' },
        { class: 'fas fa-volleyball', name: 'Sports' },
        { class: 'fas fa-gamepad', name: 'Youth/Games' },
        { class: 'fas fa-gift', name: 'Giving' },
        { class: 'fas fa-star', name: 'Special' },

        // --- Communication & Social ---
        { class: 'fas fa-phone', name: 'Call' },
        { class: 'fas fa-envelope', name: 'Email' },
        { class: 'fas fa-video', name: 'Watch Live' },
        { class: 'fas fa-location-dot', name: 'Location' },
        { class: 'fas fa-info-circle', name: 'Info' },
        { class: 'fab fa-facebook', name: 'Facebook' },
        { class: 'fab fa-youtube', name: 'YouTube' },
        { class: 'fab fa-instagram', name: 'Instagram' },
        { class: 'fab fa-whatsapp', name: 'WhatsApp' },
        { class: 'fab fa-viber', name: 'Viber' }
    ];

    // --- DOM Elements ---
    const iconPickerModal = document.getElementById('iconPickerModal');
    const iconGrid = document.getElementById('iconGrid');
    const closeIconPicker = document.getElementById('closeIconPicker');

    // Populate Icon Grid
    commonIcons.forEach(icon => {
        const div = document.createElement('div');
        div.className = 'icon-option';
        div.innerHTML = `<i class="${icon.class}"></i><span>${icon.name}</span>`;
        div.onclick = () => selectIcon(icon.class);
        iconGrid.appendChild(div);
    });

    window.openIconPicker = (section, idx, key) => {
        currentIconTarget = { section, idx, key };
        iconPickerModal.classList.add('active');
    };

    function selectIcon(iconClass) {
        const { section, idx, key } = currentIconTarget;
        localData[section][idx][key] = iconClass;

        if (section === 'announcements') loadAnnouncements();
        if (section === 'events') loadEvents();

        markUnsaved();
        iconPickerModal.classList.remove('active');
    }

    closeIconPicker.onclick = () => iconPickerModal.classList.remove('active');

    // --- Image Upload Logic ---
    let currentUploadTarget = null;
    const universalFileInput = document.getElementById('universalFileInput');

    window.triggerFileUpload = (id) => {
        currentUploadTarget = id;
        universalFileInput.click();
    };

    universalFileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const base64 = event.target.result;
            const input = document.getElementById(currentUploadTarget);
            
            // Handle both simple ID inputs and dynamic list items
            if (input) {
                input.value = base64;
                input.dispatchEvent(new Event('input', { bubbles: true }));
            }
        };
        reader.readAsDataURL(file);
    });

    // Try to fetch live data from the database API with a timeout
    try {
        const fetchPromise = fetch('/api/get-data');
        const timeoutPromise = new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Fetch timeout')), 3000)
        );

        const response = await Promise.race([fetchPromise, timeoutPromise]);
        
        if (response.ok) {
            const dbData = await response.json();
            localData = dbData;
            window.churchData = dbData; // Keep global in sync
            console.log('Loaded data from database for admin');
        }
    } catch (error) {
        console.error('Error fetching for admin or timeout:', error);
        console.log('Admin using local data fallback');
    }

    // --- Toast System ---
    window.showToast = (message, type = 'info') => {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icons = {
            success: 'fa-check-circle',
            error: 'fa-times-circle',
            info: 'fa-info-circle'
        };
        
        toast.innerHTML = `<i class="fas ${icons[type] || icons.info}"></i> <span>${message}</span>`;
        container.appendChild(toast);
        
        setTimeout(() => {
            toast.classList.add('fade-out');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    };

    window.saveSection = async (sectionName) => {
        const statusMsg = document.getElementById('saveStatus');
        statusMsg.innerHTML = `<i class="fas fa-spinner fa-spin"></i> Saving ${sectionName}...`;
        
        try {
            const token = localStorage.getItem('church_admin_token') || sessionStorage.getItem('church_admin_token');
            const response = await fetch('/api/update-data', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': token
                },
                body: JSON.stringify({ data: localData }),
            });

            if (response.ok) {
                window.churchData = JSON.parse(JSON.stringify(localData));
                statusMsg.innerHTML = '';
                showToast(`${sectionName.charAt(0).toUpperCase() + sectionName.slice(1)} saved successfully!`, 'success');
            } else {
                throw new Error('Failed to save');
            }
        } catch (error) {
            console.error('Save error:', error);
            statusMsg.innerHTML = '';
            showToast(`Error saving ${sectionName}. Check connection.`, 'error');
        }
    };

    window.resetSection = (sectionName) => {
        if (confirm(`Discard changes in ${sectionName}?`)) {
            localData = JSON.parse(JSON.stringify(window.churchData));
            initDashboard();
            showToast(`${sectionName.charAt(0).toUpperCase() + sectionName.slice(1)} reset to current data.`, 'info');
        }
    };

    const loginOverlay = document.getElementById('loginOverlay');
    const loginPass = document.getElementById('loginPass');
    const loginBtn = document.getElementById('loginBtn');
    const loginError = document.getElementById('loginError');
    const logoutBtn = document.getElementById('logoutBtn');
    const rememberMe = document.getElementById('rememberMe');
    const togglePass = document.getElementById('togglePass');

    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    const saveBtn = document.getElementById('saveExportBtn');
    const resetBtn = document.getElementById('resetBtn');
    const statusMsg = document.getElementById('saveStatus');

    // --- Authentication ---
    let isLogged = (sessionStorage.getItem('church_admin_logged') === 'true') || (localStorage.getItem('church_admin_logged') === 'true');

    function checkAuth() {
        if (isLogged) {
            loginOverlay.classList.add('hidden');
            initDashboard();
        } else {
            loginOverlay.classList.remove('hidden');
            loginPass.focus();
        }
    }

    // Toggle Password Visibility
    togglePass.addEventListener('click', () => {
        const type = loginPass.getAttribute('type') === 'password' ? 'text' : 'password';
        loginPass.setAttribute('type', type);
        togglePass.innerHTML = `<i class="fas fa-eye${type === 'password' ? '' : '-slash'}"></i>`;
    });

    loginBtn.addEventListener('click', async () => {
        const password = loginPass.value;
        if (!password) return;

        loginBtn.disabled = true;
        loginBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Unlocking...';
        loginError.classList.add('hidden');
        
        try {
            const response = await fetch('/api/verify-auth', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ password: password })
            });
            
            if (response.ok) {
                const result = await response.json();
                isLogged = true;
                
                const storage = rememberMe.checked ? localStorage : sessionStorage;
                storage.setItem('church_admin_logged', 'true');
                storage.setItem('church_admin_token', result.token);
                
                loginOverlay.style.opacity = '0';
                setTimeout(() => {
                    loginOverlay.classList.add('hidden');
                    initDashboard();
                }, 500);
            } else {
                throw new Error('Invalid password');
            }
        } catch (error) {
            loginError.classList.remove('hidden');
            loginPass.value = '';
            loginPass.focus();
        } finally {
            loginBtn.disabled = false;
            loginBtn.textContent = 'Unlock Dashboard';
        }
    });

    loginPass.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') loginBtn.click();
    });

    logoutBtn.addEventListener('click', () => {
        isLogged = false;
        // Clear both storages
        localStorage.removeItem('church_admin_logged');
        localStorage.removeItem('church_admin_token');
        sessionStorage.removeItem('church_admin_logged');
        sessionStorage.removeItem('church_admin_token');
        location.reload();
    });

    // --- Tab Logic ---
    const currentTabTitle = document.getElementById('currentTabTitle');
    const sidebar = document.getElementById('sidebar');
    const sidebarToggle = document.getElementById('sidebarToggle');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const target = btn.dataset.tab;
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.add('hidden'));

            btn.classList.add('active');
            document.getElementById(target).classList.remove('hidden');
            
            // Update title
            if (currentTabTitle) {
                currentTabTitle.textContent = btn.innerText.trim();
            }

            // Close sidebar on mobile
            if (window.innerWidth <= 992) {
                sidebar.classList.remove('open');
            }
        });
    });

    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', () => {
            sidebar.classList.toggle('open');
        });
    }

    // --- Dashboard Initialization ---
    function initDashboard() {
        loadGeneralInfo();
        loadAnnouncements();
        loadSchedule();
        loadEvents();
        loadAbout();
        loadLeaders();
        loadContact();
    }

    // --- Data Loading Functions ---

    function loadGeneralInfo() {
        const fields = ['churchName', 'heroTitle', 'heroSubtitle', 'heroImage'];
        fields.forEach(id => {
            const el = document.getElementById(id);
            el.value = localData[id];
            el.addEventListener('input', (e) => {
                localData[id] = e.target.value;
                markUnsaved();
            });
        });
    }

    // --- Helper for Date/Time Formatting ---
    function formatPickerDate(dateStr) {
        if (!dateStr || dateStr === 'Today') return new Date().toISOString().split('T')[0];
        try {
            const d = new Date(dateStr);
            if (isNaN(d.getTime())) return new Date().toISOString().split('T')[0];
            return d.toISOString().split('T')[0];
        } catch(e) { return new Date().toISOString().split('T')[0]; }
    }

    function formatPickerMonthDay(dateStr) {
        // Converts "YYYY-MM-DD" or similar to "MMM DD" (e.g., "MAR 22")
        const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
        const d = new Date(dateStr);
        return `${months[d.getMonth()]} ${String(d.getDate()).padStart(2, '0')}`;
    }

    function parseTimeRange(timeStr) {
        // Splits "9:00 AM - 10:00 AM" into ["09:00", "10:00"] (24h format for picker)
        if (!timeStr || !timeStr.includes('-')) return ['09:00', '10:00'];
        const parts = timeStr.split('-').map(p => p.trim());
        const convertTo24 = (t) => {
            const [time, modifier] = t.split(' ');
            let [hours, minutes] = time.split(':');
            if (hours === '12') hours = '00';
            if (modifier === 'PM') hours = parseInt(hours, 10) + 12;
            return `${String(hours).padStart(2, '0')}:${minutes}`;
        };
        try { return [convertTo24(parts[0]), convertTo24(parts[1])]; }
        catch(e) { return ['09:00', '10:00']; }
    }

    function formatTime12h(time24) {
        let [hours, minutes] = time24.split(':');
        let modifier = 'AM';
        if (hours >= 12) {
            modifier = 'PM';
            if (hours > 12) hours -= 12;
        }
        if (hours == 0) hours = 12;
        return `${hours}:${minutes} ${modifier}`;
    }

    function loadAnnouncements() {
        const list = document.getElementById('announcementList');
        list.innerHTML = '';

        if (!Array.isArray(localData.announcements)) {
            console.warn('Announcements data is missing or not an array');
            localData.announcements = [];
        }

        localData.announcements.forEach((item, index) => {
            const pickerDate = formatPickerDate(item.date);
            const isImage = item.icon && (/\.(png|jpg|jpeg|webp|gif|svg)$/i.test(item.icon) || item.icon.startsWith('data:image/'));
            const previewHtml = isImage 
                ? `<img src="${item.icon}" alt="" style="width: 24px; height: 24px; object-fit: cover; border-radius: 4px; margin-right: 8px;">` 
                : `<i class="${item.icon || 'fas fa-bullhorn'}" style="margin-right: 8px;"></i>`;

            const div = document.createElement('div');
            div.className = 'list-item';
            div.innerHTML = `
        <div class="list-item-content">
          <div class="form-group"><label>Title</label><input type="text" class="form-control" data-idx="${index}" data-key="title" value="${item.title}"></div>
          <div class="form-group"><label>Date (Calendar Picker)</label><input type="date" class="form-control" data-idx="${index}" data-key="date" value="${pickerDate}"></div>
          <div class="form-group"><label>Content</label><textarea class="form-control" data-idx="${index}" data-key="text">${item.text}</textarea></div>
          <div style="display: flex; gap: 10px;">
            <div class="form-group" style="flex: 1;"><label>Badge Text</label><input type="text" class="form-control" data-idx="${index}" data-key="badge" value="${item.badge}"></div>
            <div class="form-group" style="flex: 1;">
                <label>Icon / Image</label>
                <div style="display: flex; gap: 5px;">
                    <button class="btn btn-outline btn-sm admin-visibility" onclick="openIconPicker('announcements', ${index}, 'icon')" title="Choose Icon">
                        ${previewHtml}
                    </button>
                    <button class="btn btn-outline btn-sm admin-visibility" onclick="triggerFileUpload('announcement-icon-${index}')" title="Upload Image">
                        <i class="fas fa-upload"></i>
                    </button>
                    <input type="text" id="announcement-icon-${index}" class="form-control" data-idx="${index}" data-key="icon" value="${item.icon}" style="font-size: 0.75rem;">
                </div>
            </div>
          </div>
        </div>
        <button class="delete-btn" onclick="deleteAnnouncement(${index})"><i class="fas fa-trash"></i></button>
      `;
            list.appendChild(div);
        });

        // Add listeners
        list.querySelectorAll('input, textarea').forEach(el => {
            el.addEventListener('input', (e) => {
                const { idx, key } = e.target.dataset;
                if (!idx || !key) return;
                let val = e.target.value;
                if (key === 'date' && val) {
                    const d = new Date(val);
                    if (!isNaN(d.getTime())) {
                        val = d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
                    }
                }
                localData.announcements[idx][key] = val;
                markUnsaved();
                
                // Re-render for icon/image preview update
                if (key === 'icon') loadAnnouncements();
            });
        });
    }

    window.deleteAnnouncement = (index) => {
        if (confirm('Delete this announcement?')) {
            localData.announcements.splice(index, 1);
            loadAnnouncements();
            markUnsaved();
        }
    };

    document.getElementById('addAnnouncement').addEventListener('click', () => {
        localData.announcements.unshift({
            id: Date.now(),
            title: 'New Announcement',
            text: 'Description here...',
            date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
            badge: 'New',
            badgeClass: '',
            icon: 'fas fa-bullhorn'
        });
        loadAnnouncements();
        markUnsaved();
    });

    function loadSchedule() {
        const list = document.getElementById('scheduleList');
        list.innerHTML = '';

        if (!Array.isArray(localData.schedule)) {
            console.warn('Schedule data is missing or not an array');
            localData.schedule = [];
        }

        localData.schedule.forEach((day, dayIdx) => {
            const dayDiv = document.createElement('div');
            dayDiv.className = 'admin-card';
            dayDiv.style.padding = '20px';
            dayDiv.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;">
            <div class="form-group" style="margin-bottom: 0; flex: 1;">
                <input type="text" class="form-control" style="font-weight: 700; color: var(--color-primary); border: none; padding: 0; background: transparent; font-size: 1.1rem;" value="${day.day}" oninput="updateScheduleDay(${dayIdx}, this.value)">
            </div>
            <button class="delete-btn" onclick="deleteScheduleDay(${dayIdx})"><i class="fas fa-trash"></i></button>
        </div>
        <div id="day-items-${dayIdx}">
          ${(day.items || []).map((item, itemIdx) => {
            const [start, end] = parseTimeRange(item.time);
            return `
            <div style="display: flex; gap: 10px; margin-bottom: 10px; align-items: flex-end;">
              <div class="form-group" style="flex: 1.5; margin-bottom: 0;">
                <label>Time Range Picker</label>
                <div style="display: flex; gap: 5px; align-items: center;">
                  <input type="time" class="form-control" value="${start}" onchange="updateScheduleTime(${dayIdx}, ${itemIdx}, 'start', this.value)">
                  <span style="font-size: 0.8rem; font-weight: 700; color: var(--color-text-muted);">TO</span>
                  <input type="time" class="form-control" value="${end}" onchange="updateScheduleTime(${dayIdx}, ${itemIdx}, 'end', this.value)">
                </div>
              </div>
              <div class="form-group" style="flex: 2; margin-bottom: 0;">
                <label>Service Title</label>
                <input type="text" class="form-control" value="${item.title}" oninput="updateSchedule(${dayIdx}, ${itemIdx}, 'title', this.value)">
              </div>
              <button class="delete-btn" onclick="deleteScheduleItem(${dayIdx}, ${itemIdx})"><i class="fas fa-times"></i></button>
            </div>
          `}).join('')}
        </div>
        <button class="btn btn-outline btn-sm admin-visibility" style="margin-top: 10px; display: flex; align-items: center; justify-content: center; gap: 8px;" onclick="addScheduleItem(${dayIdx})"><i class="fas fa-plus"></i> Add Service Item</button>
      `;
            list.appendChild(dayDiv);
        });
    }

    window.updateScheduleTime = (dayIdx, itemIdx, type, val) => {
        const item = localData.schedule[dayIdx].items[itemIdx];
        const [start, end] = parseTimeRange(item.time);
        const newStart = type === 'start' ? val : start;
        const newEnd = type === 'end' ? val : end;
        item.time = `${formatTime12h(newStart)} - ${formatTime12h(newEnd)}`;
        markUnsaved();
    };

    window.updateScheduleDay = (dayIdx, val) => {
        localData.schedule[dayIdx].day = val;
        markUnsaved();
    };

    window.addScheduleDay = () => {
        localData.schedule.push({
            day: 'New Day',
            icon: 'fas fa-calendar',
            items: [{ time: '08:00 AM - 09:00 AM', title: 'New Service', desc: '' }]
        });
        loadSchedule();
        markUnsaved();
    };

    window.deleteScheduleDay = (dayIdx) => {
        if (confirm(`Delete entire ${localData.schedule[dayIdx].day} schedule?`)) {
            localData.schedule.splice(dayIdx, 1);
            loadSchedule();
            markUnsaved();
        }
    };

    window.updateSchedule = (dayIdx, itemIdx, key, val) => {
        localData.schedule[dayIdx].items[itemIdx][key] = val;
        markUnsaved();
    };

    window.deleteScheduleItem = (dayIdx, itemIdx) => {
        localData.schedule[dayIdx].items.splice(itemIdx, 1);
        loadSchedule();
        markUnsaved();
    };

    window.addScheduleItem = (dayIdx) => {
        localData.schedule[dayIdx].items.push({ time: '09:00 AM - 10:00 AM', title: 'New Service', desc: '' });
        loadSchedule();
        markUnsaved();
    };

    function loadEvents() {
        const list = document.getElementById('eventsList');
        list.innerHTML = '';

        if (!Array.isArray(localData.events)) {
            console.warn('Events data is missing or not an array');
            localData.events = [];
        }

        localData.events.forEach((event, index) => {
            const pickerDate = formatPickerDate(`${event.month} ${event.day}, ${new Date().getFullYear()}`);
            const div = document.createElement('div');
            div.className = 'list-item';
            div.innerHTML = `
        <div class="list-item-content">
          <div class="form-group"><label>Event Date (Calendar)</label><input type="date" class="form-control" data-idx="${index}" data-key="fullDate" value="${pickerDate}"></div>
          <div class="form-group"><label>Event Title</label><input type="text" class="form-control" data-idx="${index}" data-key="title" value="${event.title}"></div>
          <div class="form-group"><label>Description</label><textarea class="form-control" data-idx="${index}" data-key="desc">${event.desc}</textarea></div>
          <div style="display: flex; gap: 10px;">
            <div class="form-group" style="flex: 1.5; margin-bottom: 0;">
                <label>Time Range Picker</label>
                <div style="display: flex; gap: 5px; align-items: center;">
                  <input type="time" class="form-control" value="${parseTimeRange(event.time)[0]}" onchange="updateEventTime(${index}, 'start', this.value)">
                  <span style="font-size: 0.8rem; font-weight: 700; color: var(--color-text-muted);">TO</span>
                  <input type="time" class="form-control" value="${parseTimeRange(event.time)[1]}" onchange="updateEventTime(${index}, 'end', this.value)">
                </div>
            </div>
            <div class="form-group" style="flex: 1;"><label>Location</label><input type="text" class="form-control" data-idx="${index}" data-key="location" value="${event.location}"></div>
          </div>
          <div class="form-group" style="margin-top: 15px;">
            <label>Icon / Image</label>
            <div style="display: flex; gap: 5px;">
                <button class="btn btn-outline btn-sm admin-visibility" onclick="openIconPicker('events', ${index}, 'icon')" title="Choose Icon">
                    ${(() => {
                        const isImage = event.icon && (/\.(png|jpg|jpeg|webp|gif|svg)$/i.test(event.icon) || event.icon.startsWith('data:image/'));
                        return isImage 
                            ? `<img src="${event.icon}" alt="" style="width: 24px; height: 24px; object-fit: cover; border-radius: 4px; margin-right: 8px;">` 
                            : `<i class="${event.icon || 'fas fa-calendar-days'}" style="margin-right: 8px;"></i>`;
                    })()} 
                </button>
                <button class="btn btn-outline btn-sm admin-visibility" onclick="triggerFileUpload('event-icon-${index}')" title="Upload Image">
                    <i class="fas fa-upload"></i>
                </button>
                <input type="text" id="event-icon-${index}" class="form-control" data-idx="${index}" data-key="icon" value="${event.icon || 'fas fa-calendar-days'}" style="font-size: 0.75rem;">
            </div>
          </div>
        </div>
        <button class="delete-btn" onclick="deleteEvent(${index})"><i class="fas fa-trash"></i></button>
      `;
            list.appendChild(div);
        });

        list.querySelectorAll('input, textarea').forEach(el => {
            el.addEventListener('input', (e) => {
                const { idx, key } = e.target.dataset;
                if (!idx || !key) return;
                let val = e.target.value;
                if (key === 'fullDate') {
                    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
                    const d = new Date(val);
                    if (!isNaN(d.getTime())) {
                        localData.events[idx].month = months[d.getMonth()];
                        localData.events[idx].day = String(d.getDate()).padStart(2, '0');
                    }
                    markUnsaved();
                    return;
                }
                localData.events[idx][key] = val;
                markUnsaved();

                // Re-render for icon/image preview update
                if (key === 'icon') loadEvents();
            });
        });
    }

    window.updateEventTime = (idx, type, val) => {
        const event = localData.events[idx];
        const [start, end] = parseTimeRange(event.time);
        const newStart = type === 'start' ? val : start;
        const newEnd = type === 'end' ? val : end;
        event.time = `${formatTime12h(newStart)} - ${formatTime12h(newEnd)}`;
        markUnsaved();
    };

    window.deleteEvent = (index) => {
        if (confirm('Delete this event?')) {
            localData.events.splice(index, 1);
            loadEvents();
            markUnsaved();
        }
    };

    document.getElementById('addEvent').addEventListener('click', () => {
        localData.events.unshift({
            id: Date.now(),
            month: 'MAR',
            day: '01',
            title: 'New Event',
            desc: 'Details...',
            time: '10:00 AM - 11:00 AM',
            location: 'Church'
        });
        loadEvents();
        markUnsaved();
    });

    function loadAbout() {
        document.getElementById('aboutStory').value = localData.aboutStory || '';
        document.getElementById('mission').value = localData.mission || '';
        document.getElementById('vision').value = localData.vision || '';

        ['aboutStory', 'mission', 'vision'].forEach(id => {
            const el = document.getElementById(id);
            if (!el) return;
            el.addEventListener('input', (e) => {
                localData[id] = e.target.value;
                markUnsaved();
            });
        });
    }

    function loadLeaders() {
        const list = document.getElementById('leadersList');
        if (!list) return;
        list.innerHTML = '';

        if (!Array.isArray(localData.leaders)) {
            localData.leaders = [];
        }

        localData.leaders.forEach((leader, index) => {
            const isImage = leader.icon && (/\.(png|jpg|jpeg|webp|gif|svg)$/i.test(leader.icon) || leader.icon.startsWith('data:image/'));
            const previewContent = isImage 
                ? `<img src="${leader.icon}" class="image-preview-sm">` 
                : `<div class="image-preview-sm" style="display:flex;align-items:center;justify-content:center;background:var(--color-light);color:var(--color-accent);font-size:1.2rem;"><i class="${leader.icon || 'fas fa-user'}"></i></div>`;

            const div = document.createElement('div');
            div.className = 'list-item';
            div.innerHTML = `
                <div class="list-item-content">
                    <div style="display: flex; gap: 15px; align-items: center; margin-bottom: 10px;">
                        ${previewContent}
                        <div style="flex: 1;">
                            <label style="font-size: 0.8rem; opacity: 0.7;">Leader Name</label>
                            <input type="text" class="form-control" value="${leader.name}" oninput="updateLeader(${index}, 'name', this.value)">
                        </div>
                    </div>
                    <div class="form-group"><label>Role / Title</label><input type="text" class="form-control" value="${leader.role}" oninput="updateLeader(${index}, 'role', this.value)"></div>
                    <div class="form-group">
                        <label>Image (Local File/URL/Icon Class)</label>
                        <div style="display: flex; gap: 5px;">
                            <input type="text" id="leader-icon-${index}" class="form-control" value="${leader.icon || ''}" oninput="updateLeader(${index}, 'icon', this.value)">
                            <button class="btn btn-outline btn-sm admin-visibility" onclick="triggerFileUpload('leader-icon-${index}')"><i class="fas fa-upload"></i></button>
                        </div>
                    </div>
                </div>
                <button class="delete-btn" onclick="deleteLeader(${index})"><i class="fas fa-trash"></i></button>
            `;
            list.appendChild(div);
        });
    }

    window.updateLeader = (idx, key, val) => {
        localData.leaders[idx][key] = val;
        markUnsaved();
        if (key === 'icon') loadLeaders();
    };

    window.deleteLeader = (idx) => {
        if (confirm('Delete this leader?')) {
            localData.leaders.splice(idx, 1);
            loadLeaders();
            markUnsaved();
        }
    };

    document.getElementById('addLeader').addEventListener('click', () => {
        localData.leaders.push({ name: 'New Leader', role: 'Role here', icon: 'fas fa-user' });
        loadLeaders();
        markUnsaved();
    });

    function loadContact() {
        document.getElementById('contactAddress').value = localData.contact.address;
        document.getElementById('contactPhone').value = localData.contact.phone;
        document.getElementById('contactEmail').value = localData.contact.email;
        document.getElementById('contactHours').value = localData.contact.officeHours;

        document.getElementById('fbLink').value = localData.socials.facebook;
        document.getElementById('ytLink').value = localData.socials.youtube;
        document.getElementById('igLink').value = localData.socials.instagram;

        // Listeners for contact
        ['contactAddress', 'contactPhone', 'contactEmail', 'contactHours'].forEach(id => {
            document.getElementById(id).addEventListener('input', (e) => {
                const key = id === 'contactHours' ? 'officeHours' : id.replace('contact', '').toLowerCase();
                localData.contact[key] = e.target.value;
                markUnsaved();
            });
        });

        // Listeners for socials
        ['fbLink', 'ytLink', 'igLink'].forEach(id => {
            document.getElementById(id).addEventListener('input', (e) => {
                const keyMap = { fbLink: 'facebook', ytLink: 'youtube', igLink: 'instagram' };
                localData.socials[keyMap[id]] = e.target.value;
                markUnsaved();
            });
        });
    }

    // --- Utility Functions ---

    function markUnsaved() {
        const statusMsg = document.getElementById('saveStatus');
        if (statusMsg) {
            statusMsg.innerHTML = '<i class="fas fa-exclamation-circle" style="color: var(--color-accent-dark);"></i> Unsaved changes';
        }
    }

    checkAuth();
});
