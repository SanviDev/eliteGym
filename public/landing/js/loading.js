const loader = document.getElementById('page-loader');

if (loader) {
    let isHiding = false;

    const hideLoader = () => {
        if (isHiding) {
            return;
        }

        isHiding = true;
        loader.classList.add('is-hidden');
        loader.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('is-loading');

        loader.addEventListener('transitionend', () => {
            loader.remove();
        }, { once: true });
    };

    const waitForPage = async () => {
        if (document.readyState !== 'complete') {
            await new Promise((resolve) => {
                window.addEventListener('load', resolve, { once: true });
            });
        }

        if (document.fonts?.ready) {
            await document.fonts.ready;
        }

        await new Promise((resolve) => {
            window.setTimeout(resolve, 220);
        });

        hideLoader();
    };

    waitForPage();

    window.setTimeout(hideLoader, 8000);
}
