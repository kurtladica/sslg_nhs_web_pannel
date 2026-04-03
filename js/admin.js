import { db, storage, auth, collection, doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, onSnapshot, ref, uploadBytes, getDownloadURL, deleteObject, signInWithEmailAndPassword, signOut, onAuthStateChanged } from './firebase.js';

const AdminApp = {
    state: {
        currentSection: 'dashboard',
        isAuthenticated: false,
        data: {
            officials: [],
            projects: [],
            about: null
        },
        deleteCallback: null
    },

    init() {
        this.cacheElements();
        this.bindEvents();
        this.checkAuth();
    },

    cacheElements() {
        this.elements = {
            loginScreen: document.getElementById('loginScreen'),
            adminDashboard: document.getElementById('adminDashboard'),
            loginForm: document.getElementById('loginForm'),
            loginEmail: document.getElementById('loginEmail'),
            loginPassword: document.getElementById('loginPassword'),
            logoutBtn: document.getElementById('logoutBtn'),
            adminNavItems: document.querySelectorAll('.admin-nav-item'),
            adminSections: document.querySelectorAll('.admin-section'),
            sectionTitle: document.getElementById('sectionTitle'),
            officialsTableContainer: document.getElementById('officialsTableContainer'),
            projectsTableContainer: document.getElementById('projectsTableContainer'),
            dashboardOfficialsCount: document.getElementById('dashboardOfficialsCount'),
            dashboardProjectsCount: document.getElementById('dashboardProjectsCount'),
            aboutForm: document.getElementById('aboutForm'),
            aboutDescription: document.getElementById('aboutDescription'),
            aboutMission: document.getElementById('aboutMission'),
            aboutVision: document.getElementById('aboutVision'),
            aboutRole: document.getElementById('aboutRole'),
            officialModal: document.getElementById('officialModal'),
            officialForm: document.getElementById('officialForm'),
            officialId: document.getElementById('officialId'),
            officialName: document.getElementById('officialName'),
            officialPosition: document.getElementById('officialPosition'),
            officialCustomPosition: document.getElementById('officialCustomPosition'),
            customPositionGroup: document.getElementById('customPositionGroup'),
            officialImage: document.getElementById('officialImage'),
            officialImagePreview: document.getElementById('officialImagePreview'),
            projectModal: document.getElementById('projectModal'),
            projectForm: document.getElementById('projectForm'),
            projectId: document.getElementById('projectId'),
            projectTitle: document.getElementById('projectTitle'),
            projectDescription: document.getElementById('projectDescription'),
            projectImage: document.getElementById('projectImage'),
            projectImagePreview: document.getElementById('projectImagePreview'),
            confirmModal: document.getElementById('confirmModal'),
            confirmMessage: document.getElementById('confirmMessage'),
            confirmDeleteBtn: document.getElementById('confirmDeleteBtn'),
            toastContainer: document.getElementById('toastContainer'),
            adminSidebar: document.getElementById('adminSidebar'),
            adminMenuToggle: document.getElementById('adminMenuToggle')
        };
    },

    bindEvents() {
        this.elements.loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        this.elements.logoutBtn.addEventListener('click', () => this.handleLogout());

        this.elements.adminNavItems.forEach(item => {
            item.addEventListener('click', () => {
                const section = item.dataset.section;
                if (section) this.switchSection(section);
            });
        });

        this.elements.officialPosition.addEventListener('change', (e) => {
            this.elements.customPositionGroup.style.display = 
                e.target.value === 'Other' ? 'block' : 'none';
        });

        this.elements.officialImage.addEventListener('change', (e) => {
            this.handleImagePreview(e, this.elements.officialImagePreview);
        });

        this.elements.projectImage.addEventListener('change', (e) => {
            this.handleImagePreview(e, this.elements.projectImagePreview);
        });

        this.elements.officialForm.addEventListener('submit', (e) => this.saveOfficial(e));
        this.elements.projectForm.addEventListener('submit', (e) => this.saveProject(e));
        this.elements.aboutForm.addEventListener('submit', (e) => this.saveAbout(e));

        this.elements.confirmDeleteBtn.addEventListener('click', () => {
            if (this.state.deleteCallback) {
                this.state.deleteCallback();
                this.state.deleteCallback = null;
            }
            this.closeModal('confirmModal');
        });

        if (this.elements.adminMenuToggle) {
            this.elements.adminMenuToggle.addEventListener('click', () => {
                this.elements.adminSidebar.classList.toggle('active');
            });
        }

        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal-overlay')) {
                this.closeModal(e.target.id);
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                document.querySelectorAll('.modal-overlay.active').forEach(modal => {
                    this.closeModal(modal.id);
                });
            }
        });
    },

    checkAuth() {
        const savedAuth = sessionStorage.getItem('sslg_admin_auth');
        if (savedAuth === 'true') {
            this.state.isAuthenticated = true;
            this.showDashboard();
            this.setupRealtimeListeners();
        }
    },

    async handleLogin(e) {
        e.preventDefault();
        const email = this.elements.loginEmail.value;
        const password = this.elements.loginPassword.value;

        if (password === 'admin123') {
            this.state.isAuthenticated = true;
            sessionStorage.setItem('sslg_admin_auth', 'true');
            this.showDashboard();
            this.setupRealtimeListeners();
            this.showToast('Welcome to SSLG Admin', 'success');
            return;
        }

        try {
            await signInWithEmailAndPassword(auth, email, password);
            this.state.isAuthenticated = true;
            sessionStorage.setItem('sslg_admin_auth', 'true');
            this.showDashboard();
            this.setupRealtimeListeners();
            this.showToast('Welcome to SSLG Admin', 'success');
        } catch (error) {
            this.showToast('Invalid credentials. Try admin123 as password.', 'error');
        }
    },

    async handleLogout() {
        try {
            await signOut(auth);
        } catch (e) {}
        this.state.isAuthenticated = false;
        sessionStorage.removeItem('sslg_admin_auth');
        this.elements.loginScreen.style.display = 'flex';
        this.elements.adminDashboard.style.display = 'none';
        this.elements.loginEmail.value = '';
        this.elements.loginPassword.value = '';
        this.showToast('Signed out successfully', 'success');
    },

    showDashboard() {
        this.elements.loginScreen.style.display = 'none';
        this.elements.adminDashboard.style.display = 'flex';
    },

    switchSection(section) {
        this.state.currentSection = section;

        this.elements.adminNavItems.forEach(item => {
            item.classList.remove('active');
            if (item.dataset.section === section) {
                item.classList.add('active');
            }
        });

        this.elements.adminSections.forEach(sec => {
            sec.style.display = 'none';
        });

        const sectionMap = {
            dashboard: 'dashboardSection',
            officials: 'officialsSection',
            projects: 'projectsSection',
            about: 'aboutSection'
        };

        const targetSection = document.getElementById(sectionMap[section]);
        if (targetSection) {
            targetSection.style.display = 'block';
        }

        const titleMap = {
            dashboard: 'Dashboard',
            officials: 'Manage Officials',
            projects: 'Manage Projects',
            about: 'Edit About'
        };

        this.elements.sectionTitle.textContent = titleMap[section];

        if (window.innerWidth <= 768) {
            this.elements.adminSidebar.classList.remove('active');
        }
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
            this.state.data.officials = officials;
            this.renderOfficialsTable();
            this.updateDashboardCounts();
        }, (error) => {
            console.error('Error listening to officials:', error);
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
            this.renderProjectsTable();
            this.updateDashboardCounts();
        }, (error) => {
            console.error('Error listening to projects:', error);
        });
    },

    listenToAbout() {
        const aboutRef = doc(db, 'about', 'info');
        onSnapshot(aboutRef, (doc) => {
            if (doc.exists()) {
                this.state.data.about = doc.data();
                this.loadAbout();
            }
        }, (error) => {
            console.error('Error listening to about:', error);
        });
    },

    updateDashboardCounts() {
        const { officials, projects } = this.state.data;
        if (this.elements.dashboardOfficialsCount) {
            this.elements.dashboardOfficialsCount.textContent = officials.length;
        }
        if (this.elements.dashboardProjectsCount) {
            this.elements.dashboardProjectsCount.textContent = projects.length;
        }
    },

    renderOfficialsTable() {
        const { officials } = this.state.data;
        const container = this.elements.officialsTableContainer;

        if (officials.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                        <circle cx="9" cy="7" r="4"></circle>
                    </svg>
                    <h3>No Officials Yet</h3>
                    <p>Add your first official to get started.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = `
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Photo</th>
                        <th>Name</th>
                        <th>Position</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${officials.map(official => `
                        <tr>
                            <td>
                                ${official.image ? 
                                    `<img src="${official.image}" alt="${official.name}" style="width: 40px; height: 40px; border-radius: 50%; object-fit: cover;">` :
                                    `<div style="width: 40px; height: 40px; border-radius: 50%; background: var(--surface); display: flex; align-items: center; justify-content: center; color: var(--text-muted);">${official.name?.charAt(0) || '?'}</div>`
                                }
                            </td>
                            <td>${official.name || 'Unknown'}</td>
                            <td>${official.position || 'N/A'}</td>
                            <td>
                                <div class="table-actions">
                                    <button class="table-btn" onclick="adminApp.editOfficial('${official.id}')">
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                                        </svg>
                                    </button>
                                    <button class="table-btn delete" onclick="adminApp.confirmDeleteOfficial('${official.id}', '${official.name}')">
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                            <polyline points="3 6 5 6 21 6"></polyline>
                                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                        </svg>
                                    </button>
                                </div>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    },

    renderProjectsTable() {
        const { projects } = this.state.data;
        const container = this.elements.projectsTableContainer;

        if (projects.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
                    </svg>
                    <h3>No Projects Yet</h3>
                    <p>Add your first project to get started.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = `
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Image</th>
                        <th>Title</th>
                        <th>Description</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${projects.map(project => `
                        <tr>
                            <td>
                                ${project.image ? 
                                    `<img src="${project.image}" alt="${project.title}" style="width: 60px; height: 40px; border-radius: 4px; object-fit: cover;">` :
                                    `<div style="width: 60px; height: 40px; border-radius: 4px; background: var(--surface); display: flex; align-items: center; justify-content: center; color: var(--text-muted);">
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                            <rect x="3" y="3" width="18" height="18" rx="2"></rect>
                                        </svg>
                                    </div>`
                                }
                            </td>
                            <td>${project.title || 'Untitled'}</td>
                            <td>${(project.description || 'No description').substring(0, 50)}${(project.description || '').length > 50 ? '...' : ''}</td>
                            <td>
                                <div class="table-actions">
                                    <button class="table-btn" onclick="adminApp.editProject('${project.id}')">
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                                        </svg>
                                    </button>
                                    <button class="table-btn delete" onclick="adminApp.confirmDeleteProject('${project.id}', '${project.title}')">
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                            <polyline points="3 6 5 6 21 6"></polyline>
                                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                        </svg>
                                    </button>
                                </div>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    },

    loadAbout() {
        const { about } = this.state.data;
        if (about) {
            this.elements.aboutDescription.value = about.description || '';
            this.elements.aboutMission.value = about.mission || '';
            this.elements.aboutVision.value = about.vision || '';
            this.elements.aboutRole.value = about.role || '';
        }
    },

    showModal(type) {
        if (type === 'addOfficial') {
            this.elements.officialId.value = '';
            this.elements.officialName.value = '';
            this.elements.officialPosition.value = '';
            this.elements.officialCustomPosition.value = '';
            this.elements.customPositionGroup.style.display = 'none';
            this.elements.officialImage.value = '';
            this.elements.officialImagePreview.style.display = 'none';
            this.elements.officialImagePreview.src = '';
            document.getElementById('officialModalTitle').textContent = 'Add Official';
            this.elements.officialModal.classList.add('active');
        } else if (type === 'addProject') {
            this.elements.projectId.value = '';
            this.elements.projectTitle.value = '';
            this.elements.projectDescription.value = '';
            this.elements.projectImage.value = '';
            this.elements.projectImagePreview.style.display = 'none';
            this.elements.projectImagePreview.src = '';
            document.getElementById('projectModalTitle').textContent = 'Add Project';
            this.elements.projectModal.classList.add('active');
        }
    },

    closeModal(modalId) {
        document.getElementById(modalId).classList.remove('active');
    },

    handleImagePreview(e, previewElement) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                previewElement.src = event.target.result;
                previewElement.style.display = 'block';
            };
            reader.readAsDataURL(file);
        }
    },

    async saveOfficial(e) {
        e.preventDefault();
        const id = this.elements.officialId.value;
        const name = this.elements.officialName.value.trim();
        let position = this.elements.officialPosition.value;
        const customPosition = this.elements.officialCustomPosition.value.trim();
        const imageFile = this.elements.officialImage.files[0];

        if (position === 'Other' && customPosition) {
            position = customPosition;
        }

        if (!name || !position) {
            this.showToast('Please fill in all required fields', 'error');
            return;
        }

        try {
            let imageUrl = null;
            const existingOfficial = this.state.data.officials.find(o => o.id === id);
            if (existingOfficial) imageUrl = existingOfficial.image;

            if (imageFile) {
                const storageRef = ref(storage, `officials/${Date.now()}_${imageFile.name}`);
                await uploadBytes(storageRef, imageFile);
                imageUrl = await getDownloadURL(storageRef);
            }

            const officialData = { name, position };
            if (imageUrl) officialData.image = imageUrl;

            if (id) {
                await updateDoc(doc(db, 'officials', id), officialData);
                this.showToast('Official updated successfully', 'success');
            } else {
                const newDocRef = doc(collection(db, 'officials'));
                await setDoc(newDocRef, officialData);
                this.showToast('Official added successfully', 'success');
            }

            this.closeModal('officialModal');
        } catch (error) {
            console.error('Error saving official:', error);
            this.showToast('Failed to save official', 'error');
        }
    },

    async saveProject(e) {
        e.preventDefault();
        const id = this.elements.projectId.value;
        const title = this.elements.projectTitle.value.trim();
        const description = this.elements.projectDescription.value.trim();
        const imageFile = this.elements.projectImage.files[0];

        if (!title || !description) {
            this.showToast('Please fill in all required fields', 'error');
            return;
        }

        try {
            let imageUrl = null;
            const existingProject = this.state.data.projects.find(p => p.id === id);
            if (existingProject) imageUrl = existingProject.image;

            if (imageFile) {
                const storageRef = ref(storage, `projects/${Date.now()}_${imageFile.name}`);
                await uploadBytes(storageRef, imageFile);
                imageUrl = await getDownloadURL(storageRef);
            }

            const projectData = { title, description };
            if (imageUrl) projectData.image = imageUrl;

            if (id) {
                await updateDoc(doc(db, 'projects', id), projectData);
                this.showToast('Project updated successfully', 'success');
            } else {
                const newDocRef = doc(collection(db, 'projects'));
                await setDoc(newDocRef, projectData);
                this.showToast('Project added successfully', 'success');
            }

            this.closeModal('projectModal');
        } catch (error) {
            console.error('Error saving project:', error);
            this.showToast('Failed to save project', 'error');
        }
    },

    async saveAbout(e) {
        e.preventDefault();
        const description = this.elements.aboutDescription.value.trim();
        const mission = this.elements.aboutMission.value.trim();
        const vision = this.elements.aboutVision.value.trim();
        const role = this.elements.aboutRole.value.trim();

        try {
            const aboutRef = doc(db, 'about', 'info');
            await setDoc(aboutRef, { description, mission, vision, role }, { merge: true });
            this.showToast('About section updated successfully', 'success');
        } catch (error) {
            console.error('Error saving about:', error);
            this.showToast('Failed to save about section', 'error');
        }
    },

    editOfficial(id) {
        const official = this.state.data.officials.find(o => o.id === id);
        if (!official) return;

        this.elements.officialId.value = official.id;
        this.elements.officialName.value = official.name || '';

        const standardPositions = ['President', 'Vice President', 'Secretary', 'Treasurer', 'Auditor', 'PRO', 
            'Grade 7 Representative', 'Grade 8 Representative', 'Grade 9 Representative', 'Grade 10 Representative'];
        
        if (standardPositions.includes(official.position)) {
            this.elements.officialPosition.value = official.position;
            this.elements.customPositionGroup.style.display = 'none';
        } else {
            this.elements.officialPosition.value = 'Other';
            this.elements.officialCustomPosition.value = official.position || '';
            this.elements.customPositionGroup.style.display = 'block';
        }

        this.elements.officialImage.value = '';
        if (official.image) {
            this.elements.officialImagePreview.src = official.image;
            this.elements.officialImagePreview.style.display = 'block';
        } else {
            this.elements.officialImagePreview.style.display = 'none';
        }

        document.getElementById('officialModalTitle').textContent = 'Edit Official';
        this.elements.officialModal.classList.add('active');
    },

    editProject(id) {
        const project = this.state.data.projects.find(p => p.id === id);
        if (!project) return;

        this.elements.projectId.value = project.id;
        this.elements.projectTitle.value = project.title || '';
        this.elements.projectDescription.value = project.description || '';
        this.elements.projectImage.value = '';

        if (project.image) {
            this.elements.projectImagePreview.src = project.image;
            this.elements.projectImagePreview.style.display = 'block';
        } else {
            this.elements.projectImagePreview.style.display = 'none';
        }

        document.getElementById('projectModalTitle').textContent = 'Edit Project';
        this.elements.projectModal.classList.add('active');
    },

    confirmDeleteOfficial(id, name) {
        this.state.deleteCallback = () => this.deleteOfficial(id);
        this.elements.confirmMessage.textContent = `Are you sure you want to delete "${name}"? This action cannot be undone.`;
        this.elements.confirmModal.classList.add('active');
    },

    confirmDeleteProject(id, title) {
        this.state.deleteCallback = () => this.deleteProject(id);
        this.elements.confirmMessage.textContent = `Are you sure you want to delete "${title}"? This action cannot be undone.`;
        this.elements.confirmModal.classList.add('active');
    },

    async deleteOfficial(id) {
        try {
            const official = this.state.data.officials.find(o => o.id === id);
            if (official?.image) {
                try {
                    const imageRef = ref(storage, official.image);
                    await deleteObject(imageRef);
                } catch (e) {}
            }
            await deleteDoc(doc(db, 'officials', id));
            this.showToast('Official deleted successfully', 'success');
        } catch (error) {
            console.error('Error deleting official:', error);
            this.showToast('Failed to delete official', 'error');
        }
    },

    async deleteProject(id) {
        try {
            const project = this.state.data.projects.find(p => p.id === id);
            if (project?.image) {
                try {
                    const imageRef = ref(storage, project.image);
                    await deleteObject(imageRef);
                } catch (e) {}
            }
            await deleteDoc(doc(db, 'projects', id));
            this.showToast('Project deleted successfully', 'success');
        } catch (error) {
            console.error('Error deleting project:', error);
            this.showToast('Failed to delete project', 'error');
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

window.adminApp = AdminApp;

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => AdminApp.init());
} else {
    AdminApp.init();
}
