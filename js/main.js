/* ============================================================
   Saniya Khan — Portfolio JavaScript
   Handles: Navigation, Back To Top, 3D Tilt, Lightbox, Contact Form
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

    /* ---------- NAVBAR ---------- */
    const navbar = document.getElementById('navbar');
    const navToggle = document.getElementById('navToggle');
    const navLinks = document.getElementById('navLinks');
    const navItems = navLinks ? navLinks.querySelectorAll('a') : [];

    // Scroll styling for navbar
    const handleNavbarScroll = () => {
        if (navbar) {
            navbar.classList.toggle('scrolled', window.scrollY > 40);
        }
    };
    window.addEventListener('scroll', handleNavbarScroll, { passive: true });

    // Mobile nav toggle
    if (navToggle && navLinks) {
        navToggle.addEventListener('click', () => {
            navToggle.classList.toggle('active');
            navLinks.classList.toggle('open');
            document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
        });

        // Close mobile nav on link click
        navItems.forEach(link => {
            link.addEventListener('click', () => {
                navToggle.classList.remove('active');
                navLinks.classList.remove('open');
                document.body.style.overflow = '';
            });
        });
    }

    // Active section highlighting
    const sections = document.querySelectorAll('section[id]');
    const highlightNav = () => {
        if (!navLinks) return;
        const scrollY = window.scrollY + 140;
        sections.forEach(section => {
            const top = section.offsetTop;
            const height = section.offsetHeight;
            const id = section.getAttribute('id');
            const link = navLinks.querySelector(`a[href="#${id}"]`);
            if (link) {
                link.classList.toggle('active', scrollY >= top && scrollY < top + height);
            }
        });
    };
    window.addEventListener('scroll', highlightNav, { passive: true });

    /* ---------- BACK TO TOP ---------- */
    const backToTop = document.getElementById('backToTop');
    if (backToTop) {
        window.addEventListener('scroll', () => {
            backToTop.classList.toggle('visible', window.scrollY > 400);
        }, { passive: true });

        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    /* ---------- SUBTLE 3D PERSPECTIVE TILT (Desktop + Reduced-Motion Safe) ---------- */
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hasFinePointer = window.matchMedia('(pointer: fine)').matches;

    if (!prefersReducedMotion && hasFinePointer) {
        const tiltCards = document.querySelectorAll('.project-card, .internship-card, .cert-card, .ach-card, .skill-category');
        const maxTilt = 3; // Gentle 3deg max tilt for crisp readability

        tiltCards.forEach(card => {
            card.addEventListener('mousemove', (e) => {
                if (window.innerWidth <= 768) return;
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;

                const rotateX = ((y - centerY) / centerY) * -maxTilt;
                const rotateY = ((x - centerX) / centerX) * maxTilt;

                card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
            });

            card.addEventListener('mouseleave', () => {
                card.style.transform = '';
            });
        });
    }

    /* ---------- IMAGE LIGHTBOX MODAL (Certificates & Achievements) ---------- */
    const lightboxModal = document.getElementById('lightboxModal');
    const lightboxImage = document.getElementById('lightboxImage');
    const lightboxTitle = document.getElementById('lightboxTitle');
    const lightboxClose = document.getElementById('lightboxClose');
    const lightboxBackdrop = document.getElementById('lightboxBackdrop');

    const openLightbox = (src, alt, titleText) => {
        if (!lightboxModal || !lightboxImage || !lightboxTitle) return;
        lightboxImage.src = src;
        lightboxImage.alt = alt || titleText;
        lightboxTitle.textContent = titleText || alt || '';
        lightboxModal.hidden = false;
        document.body.style.overflow = 'hidden';
        if (lightboxClose) lightboxClose.focus();
    };

    const closeLightbox = () => {
        if (!lightboxModal) return;
        lightboxModal.hidden = true;
        if (lightboxImage) lightboxImage.src = '';
        document.body.style.overflow = '';
    };

    document.querySelectorAll('.cert-card, .ach-card').forEach(card => {
        const img = card.querySelector('img');
        const heading = card.querySelector('h3');
        if (!img) return;

        card.setAttribute('tabindex', '0');
        card.setAttribute('role', 'button');
        if (heading) {
            card.setAttribute('aria-label', `View larger image: ${heading.textContent.trim()}`);
        }

        card.addEventListener('click', () => {
            openLightbox(img.getAttribute('src'), img.getAttribute('alt'), heading ? heading.textContent.trim() : '');
        });

        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openLightbox(img.getAttribute('src'), img.getAttribute('alt'), heading ? heading.textContent.trim() : '');
            }
        });
    });

    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    if (lightboxBackdrop) lightboxBackdrop.addEventListener('click', closeLightbox);
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && lightboxModal && !lightboxModal.hidden) {
            closeLightbox();
        }
    });

    /* ---------- CONTACT FORM (with mailto fallback) ---------- */
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.querySelectorAll('input, textarea').forEach(field => {
            field.setAttribute('placeholder', ' ');
        });

        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const name = document.getElementById('formName').value.trim();
            const email = document.getElementById('formEmail').value.trim();
            const subject = document.getElementById('formSubject').value.trim();
            const message = document.getElementById('formMessage').value.trim();

            if (!name || !email || !subject || !message) {
                showFormNotice('Please fill in all fields before sending.', 'error');
                return;
            }

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                showFormNotice('Please enter a valid email address.', 'error');
                return;
            }

            const recipient = 'saniyakhan5727@gmail.com';
            const mailtoSubject = encodeURIComponent(`Portfolio Message: ${subject}`);
            const mailtoBody = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`);
            const mailtoLink = `mailto:${recipient}?subject=${mailtoSubject}&body=${mailtoBody}`;

            window.location.href = mailtoLink;

            showFormNotice(
                'Opening your email client to send the message to saniyakhan5727@gmail.com.',
                'info'
            );
        });
    }

    function showFormNotice(msg, type) {
        const existing = document.querySelector('.form-notice');
        if (existing) existing.remove();

        const notice = document.createElement('div');
        notice.className = `form-notice form-notice-${type}`;
        notice.textContent = msg;
        notice.style.cssText = `
            padding: 12px 16px;
            border-radius: 6px;
            font-size: 0.86rem;
            margin-top: 14px;
            ${type === 'error'
                ? 'background: #FDF2F2; color: #9B1C1C; border: 1px solid #F8B4B4;'
                : 'background: #EBF5F0; color: #174D3A; border: 1px solid #C3E6D5;'
            }
        `;
        contactForm.appendChild(notice);

        setTimeout(() => {
            if (notice && notice.parentNode) notice.remove();
        }, 7000);
    }

    /* ---------- SMOOTH ANCHOR SCROLLING ---------- */
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            const targetId = anchor.getAttribute('href');
            if (targetId === '#') return;
            const target = document.querySelector(targetId);
            if (target) {
                e.preventDefault();
                const navH = navbar ? navbar.offsetHeight : 0;
                const targetPos = target.getBoundingClientRect().top + window.scrollY - navH - 8;
                window.scrollTo({ top: targetPos, behavior: 'smooth' });
            }
        });
    });

    /* ---------- INITIAL CALLS ---------- */
    handleNavbarScroll();
    highlightNav();
});
