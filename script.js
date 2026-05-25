document.addEventListener('DOMContentLoaded', () => {
    // --- Theme Toggle ---
    const themeToggleBtn = document.getElementById('theme-toggle');
    const htmlElement = document.documentElement;
    
    // Check for saved theme preference or use system preference
    const savedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme) {
        htmlElement.setAttribute('data-theme', savedTheme);
    } else if (systemPrefersDark) {
        htmlElement.setAttribute('data-theme', 'dark');
    } else {
        htmlElement.setAttribute('data-theme', 'light');
    }

    themeToggleBtn.addEventListener('click', () => {
        const currentTheme = htmlElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        htmlElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
    });

    // --- Mobile Menu ---
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const closeMenuBtn = document.querySelector('.close-menu-btn');
    const mobileMenuOverlay = document.querySelector('.mobile-menu-overlay');
    const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');

    const toggleMobileMenu = () => {
        mobileMenuOverlay.classList.toggle('active');
        document.body.style.overflow = mobileMenuOverlay.classList.contains('active') ? 'hidden' : '';
    };

    mobileMenuBtn.addEventListener('click', toggleMobileMenu);
    closeMenuBtn.addEventListener('click', toggleMobileMenu);

    mobileNavLinks.forEach(link => {
        link.addEventListener('click', toggleMobileMenu);
    });

    // --- Navbar Scroll Effect ---
    let lastScrollTop = 0;
    const navbar = document.querySelector('.navbar');

    window.addEventListener('scroll', () => {
        let scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        if (scrollTop > lastScrollTop && scrollTop > 100) {
            // Scroll Down
            navbar.classList.add('hidden');
        } else {
            // Scroll Up
            navbar.classList.remove('hidden');
        }
        lastScrollTop = scrollTop <= 0 ? 0 : scrollTop; // For Mobile or negative scrolling
    });

    // --- Scroll Animations (Intersection Observer) ---
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target); // Stop observing once it's visible
            }
        });
    }, observerOptions);

    const fadeElements = document.querySelectorAll('.fade-in-up');
    fadeElements.forEach(el => observer.observe(el));

    // --- Schedule Form Toggle ---
    const toggleFormBtn = document.getElementById('toggle-form-btn');
    const mockCalendar = document.querySelector('.mock-calendar');
    const actualForm = document.getElementById('contact-form');
    const formHeading = document.querySelector('.schedule-form-container h4');

    if (toggleFormBtn && mockCalendar && actualForm) {
        toggleFormBtn.addEventListener('click', () => {
            if (actualForm.style.display === 'none') {
                mockCalendar.style.display = 'none';
                actualForm.style.display = 'flex';
                formHeading.textContent = 'Send a Message';
                toggleFormBtn.textContent = 'Or select a time instead';
            } else {
                mockCalendar.style.display = 'grid';
                actualForm.style.display = 'none';
                formHeading.textContent = 'Select a Date & Time';
                toggleFormBtn.textContent = 'Or send a message instead';
            }
        });
    }

    // --- Schedule Form Submission (Mailto) ---
    if (actualForm) {
        actualForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('name').value;
            const email = document.getElementById('email').value;
            const message = document.getElementById('message').value;
            
            const subject = encodeURIComponent(`Portfolio Contact from ${name}`);
            const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`);
            
            window.location.href = `mailto:dev.23.juneja@gmail.com?subject=${subject}&body=${body}`;
            
            const btn = actualForm.querySelector('button[type="submit"]');
            const originalText = btn.textContent;
            btn.textContent = 'Opening Mail Client...';
            
            setTimeout(() => {
                btn.textContent = originalText;
                actualForm.reset();
            }, 3000);
        });
    }

    // --- Dynamic Calendar Generation & Interaction ---
    const monthYearEl = document.getElementById('calendar-month-year');
    const daysGrid = document.getElementById('calendar-days-grid');
    const prevBtn = document.getElementById('calendar-prev-btn');
    const nextBtn = document.getElementById('calendar-next-btn');
    
    if (monthYearEl && daysGrid && prevBtn && nextBtn) {
        const today = new Date();
        let currentNavYear = today.getFullYear();
        let currentNavMonth = today.getMonth();
        let selectedDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        
        const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
        
        function renderCalendar(year, month) {
            monthYearEl.textContent = `${monthNames[month]} ${year}`;
            
            const firstDayOfMonth = new Date(year, month, 1).getDay(); 
            const daysInMonth = new Date(year, month + 1, 0).getDate();
            
            daysGrid.innerHTML = '<span>Su</span><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span>';
            
            for (let i = 0; i < firstDayOfMonth; i++) {
                const emptySpan = document.createElement('span');
                emptySpan.className = 'date empty';
                daysGrid.appendChild(emptySpan);
            }
            
            const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
            
            for (let i = 1; i <= daysInMonth; i++) {
                const dateSpan = document.createElement('span');
                dateSpan.className = 'date';
                dateSpan.textContent = i;
                
                const thisDate = new Date(year, month, i);
                const thisDateTime = thisDate.getTime();
                
                if (thisDateTime < todayMidnight) {
                    dateSpan.style.opacity = '0.3';
                    dateSpan.style.cursor = 'not-allowed';
                } else {
                    if (thisDateTime === selectedDate.getTime()) {
                        dateSpan.classList.add('active');
                    }
                    
                    dateSpan.addEventListener('click', () => {
                        selectedDate = thisDate;
                        renderCalendar(currentNavYear, currentNavMonth);
                    });
                }
                
                daysGrid.appendChild(dateSpan);
            }
        }
        
        prevBtn.addEventListener('click', () => {
            currentNavMonth--;
            if (currentNavMonth < 0) {
                currentNavMonth = 11;
                currentNavYear--;
            }
            renderCalendar(currentNavYear, currentNavMonth);
        });
        
        nextBtn.addEventListener('click', () => {
            currentNavMonth++;
            if (currentNavMonth > 11) {
                currentNavMonth = 0;
                currentNavYear++;
            }
            renderCalendar(currentNavYear, currentNavMonth);
        });
        
        renderCalendar(currentNavYear, currentNavMonth);
        
        // --- Time Slots Trigger Mailto with Date & Time ---
        const timeSlots = document.querySelectorAll('.time-slot');
        timeSlots.forEach(slot => {
            slot.addEventListener('click', () => {
                const dateString = `${monthNames[selectedDate.getMonth()]} ${selectedDate.getDate()}, ${selectedDate.getFullYear()}`;
                const timeString = slot.textContent;
                const subject = encodeURIComponent(`Meeting Request: ${dateString} at ${timeString}`);
                const body = encodeURIComponent(`Hi Dev,\n\nI would like to schedule a meeting with you on ${dateString} at ${timeString}.\n\nLooking forward to speaking with you!`);
                window.location.href = `mailto:dev.23.juneja@gmail.com?subject=${subject}&body=${body}`;
            });
        });
    }
    // --- View All Logic (Grid Toggle) ---
    const viewAllProjectsBtn = document.getElementById('view-all-projects-btn');
    const projectsGrid = document.querySelector('.projects-grid');
    
    if (viewAllProjectsBtn && projectsGrid) {
        viewAllProjectsBtn.addEventListener('click', () => {
            projectsGrid.classList.toggle('view-all-active');
            const isActive = projectsGrid.classList.contains('view-all-active');
            viewAllProjectsBtn.textContent = isActive ? 'View Less' : 'View All Projects';
        });
    }

    const viewAllBlogsBtn = document.getElementById('view-all-blogs-btn');
    const blogsList = document.querySelector('.blogs-list');
    
    if (viewAllBlogsBtn && blogsList) {
        viewAllBlogsBtn.addEventListener('click', () => {
            blogsList.classList.toggle('view-all-active');
            const isActive = blogsList.classList.contains('view-all-active');
            viewAllBlogsBtn.textContent = isActive ? 'View Less' : 'View All Blogs';
        });
    }
});
