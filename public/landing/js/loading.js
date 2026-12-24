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

        const images = [...document.images];
        await Promise.all(images.map(async (image) => {
            image.loading = 'eager';

            if (image.complete) {
                if (typeof image.decode === 'function') {
                    try {
                        await image.decode();
                    } catch {
                        // An invalid or failed image must not keep the loader visible forever.
                    }
                }
                return;
            }

            await new Promise((resolve) => {
                image.addEventListener('load', resolve, { once: true });
                image.addEventListener('error', resolve, { once: true });
            });

            if (typeof image.decode === 'function') {
                try {
                    await image.decode();
                } catch {
                    // An invalid or failed image must not keep the loader visible forever.
                }
            }
        }));

        if (document.fonts?.ready) {
            await document.fonts.ready;
        }

        await new Promise((resolve) => {
            window.setTimeout(resolve, 220);
        });

        hideLoader();
    };

    waitForPage();
}
