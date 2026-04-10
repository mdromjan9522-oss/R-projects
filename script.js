// Firebase Configuration - User needs to fill this from Firebase Console
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    databaseURL: "https://YOUR_PROJECT_ID-default-rtdb.firebaseio.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_SENDER_ID",
    appId: "YOUR_APP_ID"
};

// Initialize Firebase if the SDK is loaded and config is updated
let db;
if (typeof firebase !== 'undefined' && firebaseConfig.apiKey !== "YOUR_API_KEY") {
    firebase.initializeApp(firebaseConfig);
    db = firebase.database();
} else {
    console.warn("Firebase not initialized. Please update firebaseConfig in script.js with your own keys.");
}

// Initial set of successful life projects (if database is empty)
const defaultProjects = [];

// Local variable to store projects
let currentProjects = [];
let currentSocials = [];
let currentTelegramLink = "https://t.me/Rd_0942"; // Default link

// Get projects from Firebase or defaults
function getProjects() {
    return currentProjects;
}

// Get socials from Firebase
function getSocials() {
    return currentSocials;
}

// Get Telegram link
function getTelegramLink() {
    return currentTelegramLink;
}

// Update Telegram Floating Button Link
function updateTelegramButton() {
    const btn = document.querySelector('.floating-admin-btn');
    if (btn) {
        btn.href = getTelegramLink();
    }
    
    // Also update Admin Panel input if present
    const telegramInput = document.getElementById('telegram-link-input');
    if (telegramInput) {
        telegramInput.value = getTelegramLink();
    }
}

// Function to render projects to the DOM (for index.html)
function renderProjects(projects = getProjects()) {
    const container = document.getElementById('projects-container');
    if (!container) return; // Exit if not on the projects page
    
    // Clear existing content
    container.innerHTML = '';

    // If no projects, show a message
    if (projects.length === 0) {
        container.innerHTML = '<div style="text-align: center; grid-column: 1/-1; padding: 2rem; color: var(--text-secondary);">No projects found. Check back later!</div>';
        return;
    }
    
    // Create and append project cards
    projects.forEach((project, index) => {
        const projectCard = document.createElement('div');
        projectCard.classList.add('project-card');
        projectCard.style.cursor = 'pointer';
        projectCard.onclick = () => openProjectModal(index);
        
        // Get domain for logo - using Clearbit for high-quality brand logos (like YouTube)
        let domain = '';
        let logoUrl = project.logo || 'R.png';
        
        // Handle logo path for admin panel vs main page
        if (logoUrl === 'R.png' && window.location.pathname.includes('/admin/')) {
            logoUrl = '../R.png';
        }
        
        if (!project.logo) {
            try {
                domain = new URL(project.link).hostname;
                // Explicitly handle YouTube for best results
                if (domain.includes('youtube.com')) {
                    logoUrl = 'https://www.youtube.com/favicon.ico';
                } else {
                    logoUrl = `https://logo.clearbit.com/${domain}`;
                }
            } catch (e) {
                domain = '';
            }
        }

        projectCard.innerHTML = `
            <div>
                <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 1rem;">
                    <span style="font-size: 0.8rem; text-transform: uppercase; color: var(--accent-color); font-weight: 700;">${project.category}</span>
                    <div class="logo-wrapper">
                        <img src="${logoUrl}" 
                             alt="Logo" 
                             class="project-logo" 
                             onerror="this.onerror=null; this.src='https://unavatar.io/${domain}?fallback=https://www.google.com/s2/favicons?sz=64&domain=${domain}'; this.addEventListener('error', function(){this.src='${window.location.pathname.includes('/admin/') ? '../R.png' : 'R.png'}'}, {once: true});">
                    </div>
                </div>
                <h2>${project.title}</h2>
                <p>${project.description.substring(0, 100)}${project.description.length > 100 ? '...' : ''}</p>
            </div>
            <button class="project-link" style="border: none; cursor: pointer; width: 100%;">View</button>
        `;
        
        container.appendChild(projectCard);
    });
}

// Function to render social icons in footer (for index.html)
function renderFooterSocials(socials = getSocials()) {
    const footerContainer = document.getElementById('footer-socials');
    if (!footerContainer) return;
    
    footerContainer.innerHTML = '';
    
    socials.forEach(social => {
        let domain = '';
        try {
            domain = new URL(social.link).hostname;
        } catch (e) {}
        
        const logoUrl = domain ? `https://logo.clearbit.com/${domain}` : 'R.png';
        
        const a = document.createElement('a');
        a.href = social.link;
        a.target = "_blank";
        a.className = "footer-social-icon";
        a.innerHTML = `<img src="${logoUrl}" alt="Social" onerror="this.src='https://www.google.com/s2/favicons?sz=64&domain=${domain}'">`;
        footerContainer.appendChild(a);
    });
}

// Function to render social icons in admin panel
function renderAdminSocials(socials = getSocials()) {
    const adminSocialsContainer = document.getElementById('admin-socials-container');
    if (!adminSocialsContainer) return;
    
    adminSocialsContainer.innerHTML = '';
    
    socials.forEach((social, index) => {
        let domain = '';
        try {
            domain = new URL(social.link).hostname;
        } catch (e) {}
        
        const logoUrl = domain ? `https://logo.clearbit.com/${domain}` : '../R.png';
        
        const div = document.createElement('div');
        div.className = "admin-social-item";
        div.style.cssText = "background: rgba(30, 41, 59, 0.4); border: 1px solid var(--glass-border); border-radius: 1rem; padding: 1rem; display: flex; align-items: center; gap: 1rem; width: 250px; position: relative;";
        div.innerHTML = `
            <img src="${logoUrl}" style="width: 24px; height: 24px; object-fit: contain;" onerror="this.src='../R.png'">
            <span style="flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 0.9rem;">${domain || social.link}</span>
            <button onclick="deleteSocial(${index})" style="background: #ef4444; border: none; color: white; border-radius: 50%; width: 24px; height: 24px; cursor: pointer; font-weight: bold;">&times;</button>
        `;
        adminSocialsContainer.appendChild(div);
    });
}

// Global function to delete social link
window.deleteSocial = (index) => {
    showConfirm('Delete Social Link', 'Are you sure you want to delete this social link?', () => {
        const socials = getSocials();
        socials.splice(index, 1);
        if (db) {
            db.ref('socials').set(socials).then(() => {
                showNotification('Social link deleted successfully!');
            });
        } else {
            localStorage.setItem('mySocials', JSON.stringify(socials));
            currentSocials = socials;
            renderAdminSocials();
            renderFooterSocials();
            showNotification('Social link deleted locally!');
        }
    });
};

// Modal functions
function openProjectModal(index) {
    const projects = getProjects();
    const project = projects[index];
    const modal = document.getElementById('project-modal');
    if (!modal) return;

    document.getElementById('modal-title').innerText = project.title;
    document.getElementById('modal-category').innerText = project.category;
    document.getElementById('modal-description').innerText = project.description;
    
    // Visit button setup
    const visitBtn = document.getElementById('modal-visit-btn');
    if (visitBtn) {
        visitBtn.onclick = () => {
            window.open(project.link, '_blank');
        };
    }
    
    let domain = '';
    let logoUrl = project.logo || 'R.png';
    if (!project.logo) {
        try {
            domain = new URL(project.link).hostname;
            logoUrl = domain.includes('youtube.com') ? 'https://www.youtube.com/favicon.ico' : `https://logo.clearbit.com/${domain}`;
        } catch (e) {}
    }
    
    const modalLogo = document.getElementById('modal-logo');
    modalLogo.src = logoUrl;
    modalLogo.onerror = () => { modalLogo.src = 'R.png'; };

    modal.classList.add('active');
    document.body.style.overflow = 'hidden'; // Prevent scrolling
}

// Notification system
function showNotification(message, duration = 3000) {
    const popup = document.getElementById('notification-popup');
    const msgSpan = document.getElementById('notification-message');
    if (!popup || !msgSpan) return;

    msgSpan.innerText = message;
    popup.classList.add('active');

    setTimeout(() => {
        popup.classList.remove('active');
    }, duration);
}

// Confirmation system (Global)
let confirmCallback = null;
window.showConfirm = function(title, message, onYes) {
    const modal = document.getElementById('confirm-modal');
    if (!modal) {
        // Fallback to native confirm if custom modal not found
        if (confirm(message)) onYes();
        return;
    }

    document.getElementById('confirm-title').innerText = title;
    document.getElementById('confirm-message').innerText = message;
    confirmCallback = onYes;
    
    modal.classList.add('active');
};

window.closeConfirmModal = function() {
    const modal = document.getElementById('confirm-modal');
    if (modal) modal.classList.remove('active');
};

document.addEventListener('DOMContentLoaded', () => {
    const yesBtn = document.getElementById('confirm-yes-btn');
    if (yesBtn) {
        yesBtn.onclick = () => {
            if (confirmCallback) confirmCallback();
            closeConfirmModal();
        };
    }
});

function closeProjectModal() {
    const modal = document.getElementById('project-modal');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = 'auto'; // Re-enable scrolling
    }
}

// Close modal when clicking outside
window.addEventListener('click', (event) => {
    const modal = document.getElementById('project-modal');
    if (event.target == modal) {
        closeProjectModal();
    }
});

// Initialize and listen for changes
document.addEventListener('DOMContentLoaded', () => {
    // Initial load from localStorage for immediate display
    const storedProjects = localStorage.getItem('myProjects');
    currentProjects = storedProjects ? JSON.parse(storedProjects) : [];
    renderProjects();
    if (typeof renderAdminProjects === 'function') renderAdminProjects();
    
    const storedSocials = localStorage.getItem('mySocials');
    currentSocials = storedSocials ? JSON.parse(storedSocials) : [];
    renderFooterSocials();
    renderAdminSocials();

    const storedTelegram = localStorage.getItem('myTelegramLink');
    if (storedTelegram) {
        currentTelegramLink = storedTelegram;
        updateTelegramButton();
    }

    if (db) {
        // Listen for real-time updates from Firebase (Projects)
        db.ref('projects').on('value', (snapshot) => {
            const data = snapshot.val();
            if (data) {
                currentProjects = Array.isArray(data) ? data : Object.values(data);
                // Also update localStorage so it's available offline or on next load
                localStorage.setItem('myProjects', JSON.stringify(currentProjects));
                renderProjects();
                if (typeof renderAdminProjects === 'function') renderAdminProjects();
            }
        });

        // Listen for real-time updates from Firebase (Socials)
        db.ref('socials').on('value', (snapshot) => {
            const data = snapshot.val();
            if (data) {
                currentSocials = Array.isArray(data) ? data : Object.values(data);
                // Also update localStorage
                localStorage.setItem('mySocials', JSON.stringify(currentSocials));
                renderFooterSocials();
                renderAdminSocials();
            }
        }, (error) => {
            console.error("Firebase Socials Error:", error);
        });

        // Listen for Telegram Link
        db.ref('telegramLink').on('value', (snapshot) => {
            const link = snapshot.val();
            if (link) {
                currentTelegramLink = link;
                localStorage.setItem('myTelegramLink', link);
                updateTelegramButton();
            }
        });
    }
    
    // Telegram Form listener
    const telegramForm = document.getElementById('update-telegram-form');
    if (telegramForm) {
        telegramForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const link = document.getElementById('telegram-link-input').value;
            currentTelegramLink = link;
            localStorage.setItem('myTelegramLink', link);
            updateTelegramButton();
            
            if (db) {
                db.ref('telegramLink').set(link).then(() => {
                    showNotification('Telegram link updated and synced!');
                });
            } else {
                showNotification('Telegram link updated locally!');
            }
        });
    }

    // Social form listener
    const socialForm = document.getElementById('add-social-form');
    if (socialForm) {
        socialForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const link = document.getElementById('social-link').value;
            const socials = [...getSocials()]; // Create a copy
            socials.push({ link });
            
            // Always update local state first for immediate feedback
            currentSocials = socials;
            localStorage.setItem('mySocials', JSON.stringify(socials));
            renderAdminSocials();
            renderFooterSocials();
            
            if (db) {
                db.ref('socials').set(socials).then(() => {
                    socialForm.reset();
                    showNotification('Social link added and synced with Firebase!');
                }).catch(err => {
                    console.error("Firebase Sync Error:", err);
                    socialForm.reset();
                    showNotification('Social link added locally (Firebase sync failed).');
                });
            } else {
                socialForm.reset();
                showNotification('Social link added locally!');
            }
        });
    }
    
    // Add interactive glow effect
    document.addEventListener('mousemove', (e) => {
        const x = (e.clientX / window.innerWidth) * 100;
        const y = (e.clientY / window.innerHeight) * 100;
        document.body.style.setProperty('--mouse-x', `${x}%`);
        document.body.style.setProperty('--mouse-y', `${y}%`);
    });
});