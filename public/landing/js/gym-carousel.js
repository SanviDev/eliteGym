const facade = document.querySelector('.gym-facade');

if (facade) {
    const slides = Array.from(facade.querySelectorAll('.gym-carousel-slide'));
    const dots = Array.from(facade.querySelectorAll('.gym-carousel-dots button'));
    const previousButton = facade.querySelector('.gym-carousel-prev');
    const nextButton = facade.querySelector('.gym-carousel-next');
    let currentIndex = 0;
    let autoplayId;
    let touchStartX = 0;

    const showSlide = (index) => {
        currentIndex = (index + slides.length) % slides.length;

        slides.forEach((slide, slideIndex) => {
            const isActive = slideIndex === currentIndex;
            slide.classList.toggle('is-active', isActive);
            slide.setAttribute('aria-hidden', String(!isActive));
        });

        dots.forEach((dot, dotIndex) => {
            const isActive = dotIndex === currentIndex;
            dot.classList.toggle('is-active', isActive);
            dot.setAttribute('aria-selected', String(isActive));
        });
    };

    const stopAutoplay = () => {
        window.clearInterval(autoplayId);
    };

    const startAutoplay = () => {
        stopAutoplay();

        if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            autoplayId = window.setInterval(() => showSlide(currentIndex + 1), 5000);
        }
    };

    previousButton.addEventListener('click', () => {
        showSlide(currentIndex - 1);
        startAutoplay();
    });

    nextButton.addEventListener('click', () => {
        showSlide(currentIndex + 1);
        startAutoplay();
    });

    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            showSlide(index);
            startAutoplay();
        });
    });

    facade.addEventListener('mouseenter', stopAutoplay);
    facade.addEventListener('mouseleave', startAutoplay);
    facade.addEventListener('focusin', stopAutoplay);
    facade.addEventListener('focusout', startAutoplay);
    facade.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowLeft') {
            showSlide(currentIndex - 1);
        } else if (event.key === 'ArrowRight') {
            showSlide(currentIndex + 1);
        }
    });

    facade.addEventListener('touchstart', (event) => {
        touchStartX = event.changedTouches[0].clientX;
    }, { passive: true });

    facade.addEventListener('touchend', (event) => {
        const distance = event.changedTouches[0].clientX - touchStartX;

        if (Math.abs(distance) > 50) {
            showSlide(currentIndex + (distance < 0 ? 1 : -1));
            startAutoplay();
        }
    }, { passive: true });

    showSlide(0);
    startAutoplay();
}
