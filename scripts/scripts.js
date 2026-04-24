(function(){
    gsap.registerPlugin(ScrollTrigger);

    const FADE_DURATION = 1.2;
    const FADE_EASE = "sine.out";
    const body = document.body;
    const btn = document.getElementById('themeTogglerBtn');
    const overlay = document.getElementById('theme-wave-overlay');
    let isAnimating = false, activeTween = null;

    const loadTheme = () => {
        const s = localStorage.getItem('theme');
        body.classList[s === 'light' ? 'add' : 'remove']('light-theme');
    };
    const saveTheme = (isLight) => localStorage.setItem('theme', isLight ? 'light' : 'dark');

    function animateHeroOnLoad() {
        gsap.to('.hero-section .content', {
            opacity: 1, duration: FADE_DURATION, ease: FADE_EASE, delay: 0.1
        });
        gsap.to('.hero-section .footer', {
            opacity: 0.6, duration: FADE_DURATION * 0.8, ease: FADE_EASE, delay: 0.3
        });
    }

    function initScrollAnimations() {
        const logoSvg = document.querySelector(".logo-svg");
        if (logoSvg) {
            gsap.fromTo(logoSvg, 
                { rotation: -360, scale: 0.5, opacity: 0 },
                {
                    rotation: 0, scale: 1, opacity: 1,
                    scrollTrigger: {
                        trigger: "#logo-section",
                        start: "top 50%",
                        end: "+=100%",
                        scrub: 1.2
                    }
                }
            );
            ScrollTrigger.create({
                trigger: "#logo-section",
                start: "top top",
                end: "+=70%",
                pin: true,
                pinSpacing: true
            });
        }

        gsap.set('.social-section .content', { opacity: 0 });
        ScrollTrigger.create({
            trigger: ".social-section",
            start: "top 80%",
            onEnter: () => {
                gsap.to('.social-section .content', {
                    opacity: 1, duration: FADE_DURATION, ease: FADE_EASE
                });
            },
            once: true
        });

        gsap.set('.social-section .footer', { opacity: 0 });
        ScrollTrigger.create({
            trigger: ".social-section",
            start: "top 80%",
            onEnter: () => {
                gsap.to('.social-section .footer', {
                    opacity: 0.75, duration: FADE_DURATION, ease: FADE_EASE, delay: 0.1
                });
            },
            once: true
        });

        ScrollTrigger.refresh();
    }

    const applyFinalToggle = () => {
        body.classList.toggle('light-theme');
        saveTheme(body.classList.contains('light-theme'));
        overlay.style.opacity = '0';
        overlay.style.mask = overlay.style.webkitMask = 'none';
        overlay.style.backdropFilter = 'none';
    };

    const startWave = (x, y) => {
        if (isAnimating) return;
        isAnimating = true;
        if (activeTween) activeTween.kill();
        
        overlay.style.opacity = '1';
        overlay.style.backdropFilter = 'invert(1)';
        const maxDist = Math.max(
            Math.hypot(x, y), Math.hypot(window.innerWidth - x, y),
            Math.hypot(x, window.innerHeight - y), Math.hypot(window.innerWidth - x, window.innerHeight - y)
        ) + 100;
        
        overlay.style.mask = overlay.style.webkitMask = `radial-gradient(circle at ${x}px ${y}px, black 0px, black 0px, transparent 0px)`;
        overlay.offsetHeight;
        
        const waveObj = { r: 0 };
        activeTween = gsap.to(waveObj, {
            r: maxDist, duration: 1.8, ease: "power2.out",
            onUpdate: () => {
                const v = `radial-gradient(circle at ${x}px ${y}px, black 0px, black ${waveObj.r}px, transparent ${waveObj.r}px)`;
                overlay.style.mask = overlay.style.webkitMask = v;
            },
            onComplete: () => {
                applyFinalToggle();
                isAnimating = false;
                activeTween = null;
            }
        });
        
        btn.style.transform = 'scale(0.98)';
        setTimeout(() => btn && (btn.style.transform = ''), 150);
    };

    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        startWave(e.clientX, e.clientY);
    });

    loadTheme();
    animateHeroOnLoad();
    initScrollAnimations();

    window.addEventListener('resize', () => {
        if (!isAnimating) {
            overlay.style.opacity = '0';
            overlay.style.mask = overlay.style.webkitMask = 'none';
            overlay.style.backdropFilter = 'none';
        }
        ScrollTrigger.refresh();
    });
})();