// DOM Elements
const timeElement = document.getElementById('time');
const dateElement = document.getElementById('date');
const timezoneElement = document.getElementById('timezone');
const time12Element = document.getElementById('time12');
const utcTimeElement = document.getElementById('utcTime');
const dayOfYearElement = document.getElementById('dayOfYear');
const weekNumberElement = document.getElementById('weekNumber');
const themeToggle = document.getElementById('themeToggle');
const autoModeToggle = document.getElementById('autoMode');

// Theme variables
let isAutoMode = true;
let currentTheme = 'day';

// Time update interval
let clockInterval;

// Initialize the clock
function initializeClock() {
    updateClock();
    clockInterval = setInterval(updateClock, 1000);
    
    // Set initial theme based on time
    if (isAutoMode) {
        setAutoTheme();
    }
    
    // Check for auto theme every minute
    setInterval(() => {
        if (isAutoMode) {
            setAutoTheme();
        }
    }, 60000);
}

// Update all clock displays
function updateClock() {
    const now = new Date();
    
    // Update main time display (24-hour format)
    updateTime(now);
    
    // Update date display
    updateDate(now);
    
    // Update timezone
    updateTimezone(now);
    
    // Update additional info
    updateAdditionalInfo(now);
}

// Update time display
function updateTime(date) {
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const seconds = date.getSeconds().toString().padStart(2, '0');
    
    timeElement.textContent = `${hours}:${minutes}:${seconds}`;
}

// Update date display
function updateDate(date) {
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    
    dateElement.textContent = date.toLocaleDateString('en-US', options);
}

// Update timezone display
function updateTimezone(date) {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const offset = -date.getTimezoneOffset();
    const offsetHours = Math.floor(Math.abs(offset) / 60);
    const offsetMinutes = Math.abs(offset) % 60;
    const offsetSign = offset >= 0 ? '+' : '-';
    
    const offsetString = `${offsetSign}${offsetHours.toString().padStart(2, '0')}${offsetMinutes.toString().padStart(2, '0')}`;
    timezoneElement.textContent = `${timeZone} (GMT${offsetString})`;
}

// Update additional information
function updateAdditionalInfo(date) {
    // 12-hour format
    const time12 = date.toLocaleTimeString('en-US', { 
        hour12: true,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
    time12Element.textContent = time12;
    
    // UTC time
    const utcTime = date.toUTCString().split(' ')[4];
    utcTimeElement.textContent = `${utcTime} UTC`;
    
    // Day of year
    const start = new Date(date.getFullYear(), 0, 0);
    const diff = date - start;
    const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
    dayOfYearElement.textContent = dayOfYear;
    
    // Week number
    const weekNumber = getWeekNumber(date);
    weekNumberElement.textContent = weekNumber;
}

// Calculate week number
function getWeekNumber(date) {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
}

// Set theme automatically based on time
function setAutoTheme() {
    const now = new Date();
    const hour = now.getHours();
    
    // Consider day time: 6 AM to 6 PM
    const newTheme = (hour >= 6 && hour < 18) ? 'day' : 'night';
    
    if (newTheme !== currentTheme) {
        currentTheme = newTheme;
        applyTheme(currentTheme);
    }
}

// Apply theme to the document
function applyTheme(theme) {
    if (theme === 'night') {
        document.documentElement.setAttribute('data-theme', 'night');
    } else {
        document.documentElement.removeAttribute('data-theme');
    }
    
    // Add smooth transition class
    document.body.style.transition = 'all 0.5s ease';
    setTimeout(() => {
        document.body.style.transition = '';
    }, 500);
}

// Toggle theme manually
function toggleTheme() {
    if (isAutoMode) return;
    
    currentTheme = currentTheme === 'day' ? 'night' : 'day';
    applyTheme(currentTheme);
}

// Toggle auto mode
function toggleAutoMode() {
    isAutoMode = !isAutoMode;
    
    if (isAutoMode) {
        setAutoTheme();
        themeToggle.style.opacity = '0.5';
        themeToggle.style.cursor = 'not-allowed';
    } else {
        themeToggle.style.opacity = '1';
        themeToggle.style.cursor = 'pointer';
    }
}

// Event listeners
themeToggle.addEventListener('click', toggleTheme);
autoModeToggle.addEventListener('change', toggleAutoMode);

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    switch(e.code) {
        case 'KeyT':
            if (e.ctrlKey) {
                e.preventDefault();
                if (!isAutoMode) {
                    toggleTheme();
                }
            }
            break;
        case 'KeyA':
            if (e.ctrlKey) {
                e.preventDefault();
                autoModeToggle.checked = !autoModeToggle.checked;
                toggleAutoMode();
            }
            break;
        case 'F11':
            e.preventDefault();
            toggleFullscreen();
            break;
    }
});

// Fullscreen functionality
function toggleFullscreen() {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(err => {
            console.log(`Error attempting to enable fullscreen: ${err.message}`);
        });
    } else {
        document.exitFullscreen();
    }
}

// Handle visibility change (when tab is not active, reduce update frequency)
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        clearInterval(clockInterval);
        clockInterval = setInterval(updateClock, 5000); // Update every 5 seconds when hidden
    } else {
        clearInterval(clockInterval);
        updateClock();
        clockInterval = setInterval(updateClock, 1000); // Back to every second when visible
    }
});

// Initialize clock when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    initializeClock();
    
    // Set initial auto mode toggle state
    themeToggle.style.opacity = isAutoMode ? '0.5' : '1';
    themeToggle.style.cursor = isAutoMode ? 'not-allowed' : 'pointer';
});

// Clean up interval when page unloads
window.addEventListener('beforeunload', () => {
    if (clockInterval) {
        clearInterval(clockInterval);
    }
});