(function() {
    'use strict';

    const state = {
        currentPanel: 'home',
        isTransitioning: false
    };

    const panels = document.querySelectorAll('.panel');
    const navItems = document.querySelectorAll('.nav-item');

    function switchPanel(panelId) {
        if (state.isTransitioning || state.currentPanel === panelId) {
            return;
        }

        state.isTransitioning = true;

        const currentPanel = document.getElementById(state.currentPanel);
        const nextPanel = document.getElementById(panelId);

        if (!nextPanel) {
            state.isTransitioning = false;
            return;
        }

        navItems.forEach(item => {
            item.classList.remove('active');
            if (item.dataset.panel === panelId) {
                item.classList.add('active');
            }
        });

        currentPanel.style.transform = 'translateX(-20px)';
        currentPanel.style.opacity = '0';

        setTimeout(() => {
            currentPanel.classList.remove('active');
            currentPanel.style.transform = '';
            currentPanel.style.opacity = '';

            nextPanel.classList.add('active');
            nextPanel.style.transform = 'translateX(20px)';
            nextPanel.style.opacity = '0';

            requestAnimationFrame(() => {
                nextPanel.style.transform = 'translateX(0)';
                nextPanel.style.opacity = '1';
            });

            state.currentPanel = panelId;

            setTimeout(() => {
                state.isTransitioning = false;
            }, 400);
        }, 200);
    }

    function navigateTo(panelId) {
        switchPanel(panelId);
    }

    function handleNavClick(e) {
        const navItem = e.currentTarget;
        const panelId = navItem.dataset.panel;
        if (panelId) {
            switchPanel(panelId);
        }
    }

    function handleKeyNavigation(e) {
        const panelOrder = ['home', 'officials', 'about', 'projects'];
        const currentIndex = panelOrder.indexOf(state.currentPanel);

        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
            e.preventDefault();
            const nextIndex = (currentIndex + 1) % panelOrder.length;
            switchPanel(panelOrder[nextIndex]);
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
            e.preventDefault();
            const prevIndex = (currentIndex - 1 + panelOrder.length) % panelOrder.length;
            switchPanel(panelOrder[prevIndex]);
        }
    }

    function init() {
        navItems.forEach(item => {
            item.addEventListener('click', handleNavClick);
        });

        document.addEventListener('keydown', handleKeyNavigation);

        window.navigateTo = navigateTo;
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
