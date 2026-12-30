document.addEventListener('DOMContentLoaded', async () => {
    const interactionStyles = document.createElement('style');
    interactionStyles.textContent = `
        [hidden] { display: none !important; }
        .product-card { cursor: pointer; }
        .product-card:focus-visible { outline: 3px solid #9bbd72; outline-offset: 3px; }
        .site-toast { position: fixed; right: 24px; bottom: 24px; z-index: 20; max-width: min(360px, calc(100vw - 48px)); padding: 14px 18px; border-radius: 10px; background: #202c25; color: #fff; box-shadow: 0 12px 30px rgba(0,0,0,.2); opacity: 0; transform: translateY(12px); pointer-events: none; transition: opacity .2s, transform .2s; }
        .site-toast.is-visible { opacity: 1; transform: translateY(0); }
        .interactive-panel { position: fixed; z-index: 30; top: 50%; left: 50%; width: min(430px, calc(100vw - 32px)); max-height: min(80vh, 600px); overflow: auto; transform: translate(-50%, -50%); padding: 30px; border: 0; border-radius: 16px; background: #fff; box-shadow: 0 20px 70px rgba(15,23,42,.3); }
        .interactive-panel::before { content: ''; position: fixed; z-index: -1; inset: 0; background: rgba(15,23,42,.45); }
        .interactive-panel h2 { margin-bottom: 12px; }
        .interactive-panel p { color: #6b7280; line-height: 1.5; }
        .panel-close { position: absolute; top: 12px; right: 14px; border: 0; background: transparent; color: #4b5563; font-size: 1.8rem; cursor: pointer; }
        .interactive-panel ul { display: grid; gap: 12px; margin-top: 20px; list-style: none; }
        .interactive-panel li { display: flex; justify-content: space-between; gap: 16px; padding-bottom: 12px; border-bottom: 1px solid #e5e7eb; }
        .search-empty-state { padding: 24px; text-align: center; color: #748078; background: #fff; border-radius: 12px; }
    `;
    document.head.append(interactionStyles);

    const searchInput = document.querySelector('.search-bar input');
    const searchButton = document.querySelector('.search-bar button');
    const navChips = [...document.querySelectorAll('.nav-chip')];
    const cartButton = document.querySelector('.cart-btn');
    let wishlist = [];
    const moreButton = document.querySelectorAll('.text-btn')[1];
    const dealGrid = document.querySelector('#deal-products');
    const recommendedGrid = document.querySelector('#recommended-products');
    const dealLoading = document.querySelector('#deal-loading');
    const recommendedLoading = document.querySelector('#recommended-loading');
    let cart = [];
    let catalogLoaded = false;

    const getProduct = (card) => ({
        name: card.querySelector('h3').textContent.trim(),
        price: card.querySelector('.price').textContent.trim(),
        category: card.querySelector('.card-category').textContent.trim(),
        discount: card.querySelector('.discount').textContent.trim(),
        meta: card.querySelector('.card-meta').textContent.trim(),
        image: card.querySelector('img').src,
        imageAlt: card.querySelector('img').alt,
    });

    const createProductCard = (product) => {
        const card = document.createElement('article');
        card.className = 'product-card';

        if (product.section === 'deals') {
            const offer = document.createElement('span');
            offer.className = 'offer-pill';
            offer.textContent = product.discount;
            card.append(offer);
        }

        const detailsUrl = `product-details.html?${new URLSearchParams({ name: product.name })}`;
        const imageLink = document.createElement('a');
        imageLink.className = 'product-card-link';
        imageLink.href = detailsUrl;
        imageLink.setAttribute('aria-label', `View details for ${product.name}`);

        const image = document.createElement('img');
        image.src = product.image;
        image.alt = product.imageAlt;
        image.loading = 'lazy';
        imageLink.append(image);

        const content = document.createElement('div');
        content.className = 'card-content';

        const category = document.createElement('p');
        category.className = 'card-category';
        category.textContent = product.category;

        const name = document.createElement('h3');
        name.textContent = product.name;
        const titleLink = document.createElement('a');
        titleLink.className = 'product-title-link';
        titleLink.href = detailsUrl;
        titleLink.append(name);

        const priceRow = document.createElement('div');
        priceRow.className = 'price-row';

        const price = document.createElement('span');
        price.className = 'price';
        price.textContent = product.price;

        const discount = document.createElement('span');
        discount.className = 'discount';
        discount.textContent = product.discount;

        const meta = document.createElement('p');
        meta.className = 'card-meta';
        meta.textContent = product.meta;

        const wishlistButton = document.createElement('button');
        wishlistButton.className = 'wishlist-button';
        wishlistButton.type = 'button';
        const isSaved = wishlist.some((item) => item.name === product.name);
        wishlistButton.textContent = isSaved ? '♥' : '♡';
        wishlistButton.setAttribute('aria-label', `${isSaved ? 'Remove' : 'Add'} ${product.name} ${isSaved ? 'from' : 'to'} wishlist`);
        wishlistButton.setAttribute('aria-pressed', String(isSaved));
        wishlistButton.addEventListener('click', (event) => {
            event.stopPropagation();
            const isSaved = wishlist.some((item) => item.name === product.name);
            const nextWishlist = isSaved
                ? wishlist.filter((item) => item.name !== product.name)
                : [...wishlist, product];
            try {
                window.emartWishlist.saveItems(nextWishlist);
                wishlist = nextWishlist;
                wishlistButton.textContent = isSaved ? '♡' : '♥';
                wishlistButton.setAttribute('aria-label', `${isSaved ? 'Add' : 'Remove'} ${product.name} ${isSaved ? 'to' : 'from'} wishlist`);
                wishlistButton.setAttribute('aria-pressed', String(!isSaved));
                showToast(isSaved ? `${product.name} removed from wishlist` : `${product.name} added to wishlist`);
            } catch (error) {
                console.error('Unable to save the wishlist.', error);
                showToast('Your wishlist could not be saved. Please check your browser storage settings.');
            }
        });

        priceRow.append(price, discount);
        content.append(category, titleLink, priceRow, meta);
        card.append(imageLink, content, wishlistButton);
        return card;
    };

    const showToast = (message) => {
        let toast = document.querySelector('.site-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.className = 'site-toast';
            toast.setAttribute('role', 'status');
            document.body.append(toast);
        }

        toast.textContent = message;
        toast.classList.add('is-visible');
        window.clearTimeout(showToast.timer);
        showToast.timer = window.setTimeout(() => toast.classList.remove('is-visible'), 2600);
    };

    try {
        const response = await fetch('data/products.json');
        if (!response.ok) throw new Error(`Product catalog request failed: ${response.status}`);

        const products = await response.json();
        const requiredFields = ['name', 'category', 'price', 'discount', 'meta', 'image', 'imageAlt'];
        if (!Array.isArray(products) || products.some((product) =>
            !product || requiredFields.some((field) => typeof product[field] !== 'string')
            || !['deals', 'recommended'].includes(product.section)
        )) {
            throw new Error('Product catalog has an invalid format.');
        }

        try {
            wishlist = window.emartWishlist.getItems();
        } catch (error) {
            console.error('Unable to load the saved wishlist.', error);
            showToast('Your saved wishlist could not be loaded. Please check your browser storage settings.');
        }

        products.forEach((product) => {
            const grid = product.section === 'deals' ? dealGrid : recommendedGrid;
            grid.append(createProductCard(product));
        });
        dealLoading.hidden = true;
        recommendedLoading.hidden = true;
        dealGrid.setAttribute('aria-busy', 'false');
        recommendedGrid.setAttribute('aria-busy', 'false');
        catalogLoaded = true;
    } catch (error) {
        console.error('Unable to load the product catalog.', error);
        [dealGrid, recommendedGrid].forEach((grid) => {
            grid.replaceChildren();
            grid.setAttribute('aria-busy', 'false');
        });
        [dealLoading, recommendedLoading].forEach((loadingState) => {
            loadingState.textContent = 'Products could not be loaded. Run this site from a local web server, then refresh.';
            loadingState.classList.add('catalog-error');
            loadingState.setAttribute('role', 'alert');
        });
    }

    const productCards = [...document.querySelectorAll('.product-card')];

    try {
        cart = window.emartCart.getItems();
    } catch (error) {
        console.error('Unable to load the saved cart.', error);
        showToast('Your saved cart could not be loaded. Please check your browser storage settings.');
    }

    const filterProducts = (query = '') => {
        const term = query.trim().toLowerCase();
        let visible = 0;

        productCards.forEach((card) => {
            const product = getProduct(card);
            const matches = !term || [product.name, product.category, card.textContent]
                .join(' ')
                .toLowerCase()
                .includes(term);
            card.hidden = !matches;
            if (matches) visible += 1;
        });

        const emptyState = document.querySelector('.search-empty-state');
        if (emptyState && catalogLoaded) emptyState.hidden = visible !== 0;
        return visible;
    };

    const updateCart = () => {
        const count = cart.reduce((total, item) => total + (item.quantity || 1), 0);
        cartButton.querySelector('.cart-label').textContent = count ? `Cart (${count})` : 'Cart';
        cartButton.setAttribute('aria-label', `${count} item${count === 1 ? '' : 's'} in cart`);
    };

    const closePanels = () => document.querySelectorAll('.interactive-panel').forEach((panel) => panel.remove());

    const openPanel = () => {
        closePanels();
        const panel = document.createElement('section');
        panel.className = 'interactive-panel';
        panel.setAttribute('role', 'dialog');
        panel.setAttribute('aria-modal', 'true');
        panel.tabIndex = -1;

        panel.innerHTML = '<button class="panel-close" aria-label="Close">×</button><h2>More on Flipkart</h2><p>Explore orders, wishlists, customer care, and seller services.</p>';

        document.body.append(panel);
        panel.focus();
        const closeButton = panel.querySelector('.panel-close');
        closeButton.textContent = String.fromCharCode(215);
        closeButton.addEventListener('click', closePanels);
    };

    const emptyState = document.createElement('p');
    emptyState.className = 'search-empty-state';
    emptyState.textContent = 'No products found. Try another search term.';
    emptyState.hidden = true;
    document.querySelector('.product-section .grid-cards').after(emptyState);

    searchButton.addEventListener('click', () => {
        const matches = filterProducts(searchInput.value);
        if (searchInput.value.trim()) showToast(`${matches} product${matches === 1 ? '' : 's'} found`);
    });
    searchInput.addEventListener('input', () => filterProducts(searchInput.value));
    searchInput.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') searchButton.click();
    });

    navChips.forEach((chip) => {
        chip.setAttribute('aria-pressed', String(chip.classList.contains('active')));
        chip.addEventListener('click', () => {
            const label = chip.textContent.trim();
            if (label === 'Top Offers') {
                document.querySelector('#deals').scrollIntoView({ behavior: 'smooth', block: 'start' });
                return;
            }
            window.location.href = `products.html?category=${encodeURIComponent(label)}`;
        });
    });

    updateCart();
    moreButton.addEventListener('click', openPanel);
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') closePanels();
    });

    document.querySelectorAll('a[href="#"]').forEach((link) => {
        link.addEventListener('click', (event) => {
            event.preventDefault();
            showToast('This link is ready to connect to its destination.');
        });
    });
});
