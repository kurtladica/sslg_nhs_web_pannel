import { db, collection, doc, getDoc, getDocs, onSnapshot } from './firebase.js';

const App = {
    state: {
        currentPanel: 'home',
        isTransitioning: false,
        data: {
            officials: [],
            projects: [],
            about: null
        }
    },

    init() {
        this.cacheElements();
        this.bindEvents();
        this.setupRealtimeListeners();
        this.updateCounts();
    },

    cacheElements() {
        this.elements = {
            panels: document.querySelectorAll('.panel'),
            navItems: document.querySelectorAll('.nav-item'),
            sidebar: document.getElementById('sidebar'),
            menuToggle: document.getElementById('menuToggle'),
            officialsGrid: document.getElementById('officialsGrid'),
            projectsGrid: document.getElementById('projectsGrid'),
            aboutContent: document.getElementById('aboutContent'),
            officialsCount: document.getElementById('officialsCount'),
            projectsCount: document.getElementById('projectsCount'),
            toastContainer: document.getElementById('toastContainer')
        };
    },

    bindEvents() {
        this.elements.navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                const panelId = item.dataset.panel;
                if (panelId) this.switchPanel(panelId);
            });
        });

        if (this.elements.menuToggle) {
            this.elements.menuToggle.addEventListener('click', () => {
                this.elements.sidebar.classList.toggle('active');
            });
        }

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.elements.sidebar.classList.contains('active')) {
                this.elements.sidebar.classList.remove('active');
            }
        });

        document.addEventListener('click', (e) => {
            if (window.innerWidth <= 768 && 
                !this.elements.sidebar.contains(e.target) && 
                !this.elements.menuToggle.contains(e.target) &&
                this.elements.sidebar.classList.contains('active')) {
                this.elements.sidebar.classList.remove('active');
            }
        });

        document.addEventListener('keydown', (e) => {
            const panelOrder = ['home', 'officials', 'about', 'projects'];
            const currentIndex = panelOrder.indexOf(this.state.currentPanel);

            if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                e.preventDefault();
                const nextIndex = (currentIndex + 1) % panelOrder.length;
                this.switchPanel(panelOrder[nextIndex]);
            } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                e.preventDefault();
                const prevIndex = (currentIndex - 1 + panelOrder.length) % panelOrder.length;
                this.switchPanel(panelOrder[prevIndex]);
            }
        });
    },

    switchPanel(panelId) {
        if (this.state.isTransitioning || this.state.currentPanel === panelId) {
            return;
        }

        this.state.isTransitioning = true;

        const currentPanel = document.getElementById(this.state.currentPanel);
        const nextPanel = document.getElementById(panelId);

        if (!nextPanel) {
            this.state.isTransitioning = false;
            return;
        }

        this.elements.navItems.forEach(item => {
            item.classList.remove('active');
            if (item.dataset.panel === panelId) {
                item.classList.add('active');
            }
        });

        currentPanel.style.transform = 'translateX(-30px) scale(0.98)';
        currentPanel.style.opacity = '0';

        setTimeout(() => {
            currentPanel.classList.remove('active');
            currentPanel.style.transform = '';
            currentPanel.style.opacity = '';

            nextPanel.classList.add('active');
            nextPanel.style.transform = 'translateX(30px) scale(0.98)';
            nextPanel.style.opacity = '0';

            requestAnimationFrame(() => {
                nextPanel.style.transform = 'translateX(0) scale(1)';
                nextPanel.style.opacity = '1';
            });

            this.state.currentPanel = panelId;

            if (window.innerWidth <= 768) {
                this.elements.sidebar.classList.remove('active');
            }

            setTimeout(() => {
                this.state.isTransitioning = false;
            }, 400);
        }, 200);
    },

    navigateTo(panelId) {
        this.switchPanel(panelId);
    },

    setupRealtimeListeners() {
        this.listenToOfficials();
        this.listenToProjects();
        this.listenToAbout();
    },

    listenToOfficials() {
        const officialsRef = collection(db, 'officials');
        onSnapshot(officialsRef, (snapshot) => {
            const officials = [];
            snapshot.forEach((doc) => {
                officials.push({ id: doc.id, ...doc.data() });
            });
            
            const order = ['President', 'Vice President', 'Secretary', 'Treasurer', 'Auditor', 'PRO', 
                          'Grade 7 Representative', 'Grade 8 Representative', 'Grade 9 Representative', 'Grade 10 Representative'];
            officials.sort((a, b) => {
                const indexA = order.findIndex(pos => a.position?.toLowerCase().includes(pos.toLowerCase()));
                const indexB = order.findIndex(pos => b.position?.toLowerCase().includes(pos.toLowerCase()));
                return (indexA === -1 ? 999 : indexA) - (indexB === -1 ? 999 : indexB);
            });
            
            this.state.data.officials = officials;
            this.renderOfficials();
            this.updateCounts();
        }, (error) => {
            console.error('Error listening to officials:', error);
            this.showToast('Failed to load officials data', 'error');
        });
    },

    listenToProjects() {
        const projectsRef = collection(db, 'projects');
        onSnapshot(projectsRef, (snapshot) => {
            const projects = [];
            snapshot.forEach((doc) => {
                projects.push({ id: doc.id, ...doc.data() });
            });
            this.state.data.projects = projects;
            this.renderProjects();
            this.updateCounts();
        }, (error) => {
            console.error('Error listening to projects:', error);
            this.showToast('Failed to load projects data', 'error');
        });
    },

    listenToAbout() {
        const aboutRef = doc(db, 'about', 'info');
        onSnapshot(aboutRef, (doc) => {
            if (doc.exists()) {
                this.state.data.about = doc.data();
            } else {
                this.state.data.about = {
                    mission: 'To empower students through leadership development, foster active participation in school governance, and create a nurturing environment where every student can thrive.',
                    vision: 'To be a model student government that inspires excellence, promotes unity, and develops future leaders who will make positive contributions to society.',
                    description: 'The Supreme Secondary Learners Government (SSLG) is the official student governing body of Calandagan National High School.',
                    role: 'SSLG serves as the bridge between students and administration, organizing events that promote school spirit and advocating for student welfare.'
                };
            }
            this.renderAbout();
        }, (error) => {
            console.error('Error listening to about:', error);
            this.state.data.about = {
                mission: 'To empower students through leadership development.',
                vision: 'To be a model student government that inspires excellence.',
                description: 'The Supreme Secondary Learners Government (SSLG).',
                role: 'SSLG serves as the bridge between students and administration.'
            };
            this.renderAbout();
        });
    },

    renderOfficials() {
        const { officialsGrid } = this.elements;
        const { officials } = this.state.data;

        if (officials.length === 0) {
            officialsGrid.innerHTML = `
                <div class="empty-state" style="grid-column: 1 / -1;">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                        <circle cx="9" cy="7" r="4"></circle>
                        <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                    </svg>
                    <h3>No Officials Yet</h3>
                    <p>Check back soon for updates on our student leaders.</p>
                </div>
            `;
            return;
        }

        const isExecutive = (position) => {
            const execPositions = ['president', 'vice president'];
            return execPositions.some(p => position?.toLowerCase().includes(p));
        };

        officialsGrid.innerHTML = officials.map(official => `
            <div class="official-card ${isExecutive(official.position) ? 'executive' : ''}">
                <div class="official-photo">
                    ${official.image ? 
                        `<img src="${official.image}" alt="${official.name}" loading="lazy">` :
                        `<div class="photo-placeholder">${official.name?.charAt(0) || '?'}</div>`
                    }
                </div>
                <div class="official-info">
                    <span class="official-position">${official.position || 'Official'}</span>
                    <h3 class="official-name">${official.name || 'Unknown'}</h3>
                </div>
            </div>
        `).join('');
    },

    renderProjects() {
        const { projectsGrid } = this.elements;
        const { projects } = this.state.data;

        if (projects.length === 0) {
            projectsGrid.innerHTML = `
                <div class="empty-state" style="grid-column: 1 / -1;">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
                        <polyline points="2 17 12 22 22 17"></polyline>
                    </svg>
                    <h3>No Projects Yet</h3>
                    <p>Stay tuned for exciting projects and initiatives.</p>
                </div>
            `;
            return;
        }

        projectsGrid.innerHTML = projects.map(project => `
            <div class="project-card">
                ${project.image ? 
                    `<img src="${project.image}" alt="${project.title}" class="project-image" loading="lazy">` :
                    `<div class="project-image-placeholder">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                            <circle cx="8.5" cy="8.5" r="1.5"></circle>
                            <polyline points="21 15 16 10 5 21"></polyline>
                        </svg>
                    </div>`
                }
                <div class="project-content">
                    <h3>${project.title || 'Untitled Project'}</h3>
                    <p>${project.description || 'No description available.'}</p>
                </div>
            </div>
        `).join('');
    },

    renderAbout() {
        const { aboutContent } = this.elements;
        const { about } = this.state.data;

        if (!about) {
            aboutContent.innerHTML = `
                <div class="loading-spinner" style="grid-column: 1 / -1;">
                    <div class="spinner"></div>
                </div>
            `;
            return;
        }

        aboutContent.innerHTML = `
            <div class="about-card">
                <div class="about-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="10"></circle>
                        <path d="M12 16v-4"></path>
                        <path d="M12 8h.01"></path>
                    </svg>
                </div>
                <h3>Who We Are</h3>
                <p>${about.description || 'The Supreme Secondary Learners Government (SSLG) is the official student governing body of Calandagan National High School.'}</p>
            </div>
            <div class="about-card">
                <div class="about-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M12 2L2 7l10 5 10-5-10-5z"></path>
                        <path d="M2 17l10 5 10-5"></path>
                        <path d="M2 12l10 5 10-5"></path>
                    </svg>
                </div>
                <h3>Our Mission</h3>
                <p>${about.mission || 'To empower students through leadership development.'}</p>
            </div>
            <div class="about-card">
                <div class="about-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                        <circle cx="12" cy="12" r="3"></circle>
                    </svg>
                </div>
                <h3>Our Vision</h3>
                <p>${about.vision || 'To be a model student government that inspires excellence.'}</p>
            </div>
            <div class="about-card full-width">
                <div class="about-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                        <polyline points="14 2 14 8 20 8"></polyline>
                    </svg>
                </div>
                <h3>Our Role in School</h3>
                <p>${about.role || 'SSLG serves as the bridge between students and administration.'}</p>
            </div>
        `;
    },

    updateCounts() {
        const { officials, projects } = this.state.data;
        if (this.elements.officialsCount) {
            this.elements.officialsCount.textContent = officials.length || '--';
        }
        if (this.elements.projectsCount) {
            this.elements.projectsCount.textContent = projects.length || '--';
        }
    },

    showToast(message, type = 'success') {
        const { toastContainer } = this.elements;
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icon = type === 'success' ? 
            '<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>' :
            type === 'error' ?
            '<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>' :
            '<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>';
        
        toast.innerHTML = `
            ${icon}
            <span class="toast-message">${message}</span>
            <button class="toast-close" onclick="this.parentElement.remove()">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
            </button>
        `;
        
        toastContainer.appendChild(toast);
        
        setTimeout(() => {
            toast.classList.add('hiding');
            setTimeout(() => toast.remove(), 300);
        }, 5000);
    }
};

window.app = App;

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => App.init());
} else {
    App.init();
}
