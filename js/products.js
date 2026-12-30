document.addEventListener('DOMContentLoaded', async () => {
    const searchForm = document.querySelector('#catalog-search');
    const searchInput = document.querySelector('#product-search');
    const filtersForm = document.querySelector('#catalog-filters');
    const categoryFilter = document.querySelector('#category-filter');
    const minPriceInput = document.querySelector('#min-price');
    const maxPriceInput = document.querySelector('#max-price');
    const ratingFilter = document.querySelector('#rating-filter');
    const sortSelect = document.querySelector('#sort-products');
    const productsGrid = document.querySelector('#catalog-products');
    const resultCount = document.querySelector('#result-count');
    const loadingState = document.querySelector('#catalog-loading');
    const emptyState = document.querySelector('#catalog-empty');
    const errorMessage = document.querySelector('#catalog-error');
    const cartButton = document.querySelector('.cart-btn');
    const queryParams = new URLSearchParams(window.location.search);
    let products = [];
    let cart = [];
    let wishlist = [];

    const parsePrice = (price) => {
        const amount = Number(String(price).replace(/[^\d.]/g, ''));
        if (!Number.isFinite(amount)) throw new Error(`Invalid product price: ${price}`);
        return amount;
    };

    const parseDiscount = (discount) => {
        const amount = Number.parseFloat(discount);
        return Number.isFinite(amount) ? amount : 0;
    };

    const parseRating = (meta) => {
        const match = meta.match(/(\d(?:\.\d)?)\s*★/);
        return match ? Number(match[1]) : null;
    };

    const parseRatingCount = (meta) => {
        const match = meta.match(/([\d,]+)\+?\s+ratings/i);
        return match ? Number(match[1].replace(/,/g, '')) : null;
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

    const updateCartCount = () => {
        const count = cart.reduce((total, item) => total + (item.quantity || 1), 0);
        cartButton.querySelector('.cart-label').textContent = count ? `Cart (${count})` : 'Cart';
        cartButton.setAttribute('aria-label', `${count} item${count === 1 ? '' : 's'} in cart`);
    };

    const addToCart = (product) => {
        const existingItem = cart.find((item) => item.name === product.name);
        const nextCart = existingItem
            ? cart.map((item) => item.name === product.name
                ? { ...item, quantity: (item.quantity || 1) + 1 }
                : item)
            : [...cart, { ...product, quantity: 1 }];

        try {
            window.emartCart.saveItems(nextCart);
            cart = nextCart;
            updateCartCount();
            showToast(`${product.name} added to cart`);
        } catch (error) {
            console.error('Unable to save the cart.', error);
            showToast('Your item could not be saved. Please check your browser storage settings.');
        }
    };

    const createProductCard = (product) => {
        const card = document.createElement('article');
        card.className = 'product-card catalog-card';

        const offer = document.createElement('span');
        offer.className = 'offer-pill';
        offer.textContent = product.discount;

        const image = document.createElement('img');
        image.src = product.image;
        image.alt = product.imageAlt;
        image.loading = 'lazy';

        const content = document.createElement('div');
        content.className = 'card-content';

        const category = document.createElement('p');
        category.className = 'card-category';
        category.textContent = product.category;

        const name = document.createElement('h3');
        name.textContent = product.name;
        const detailsLink = document.createElement('a');
        detailsLink.className = 'product-title-link';
        detailsLink.href = `product-details.html?${new URLSearchParams({ name: product.name })}`;
        detailsLink.append(name);

        const wishlistButton = document.createElement('button');
        wishlistButton.className = 'wishlist-button';
        wishlistButton.type = 'button';
        const isSaved = wishlist.some((item) => item.name === product.name);
        wishlistButton.textContent = isSaved ? '♥' : '♡';
        wishlistButton.setAttribute('aria-label', `${isSaved ? 'Remove' : 'Add'} ${product.name} ${isSaved ? 'from' : 'to'} wishlist`);
        wishlistButton.setAttribute('aria-pressed', String(isSaved));
        wishlistButton.addEventListener('click', () => {
            const wasSaved = wishlist.some((item) => item.name === product.name);
            const nextWishlist = wasSaved
                ? wishlist.filter((item) => item.name !== product.name)
                : [...wishlist, product];
            try {
                window.emartWishlist.saveItems(nextWishlist);
                wishlist = nextWishlist;
                wishlistButton.textContent = wasSaved ? '♡' : '♥';
                wishlistButton.setAttribute('aria-label', `${wasSaved ? 'Add' : 'Remove'} ${product.name} ${wasSaved ? 'to' : 'from'} wishlist`);
                wishlistButton.setAttribute('aria-pressed', String(!wasSaved));
                showToast(wasSaved ? `${product.name} removed from wishlist` : `${product.name} added to wishlist`);
            } catch (error) {
                console.error('Unable to save the wishlist.', error);
                showToast('Your wishlist could not be saved. Please check your browser storage settings.');
            }
        });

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

        const addButton = document.createElement('button');
        addButton.className = 'btn btn-primary catalog-add-button';
        addButton.type = 'button';
        addButton.textContent = 'Add to cart';
        addButton.setAttribute('aria-label', `Add ${product.name} to cart`);
        addButton.addEventListener('click', () => addToCart(product));

        priceRow.append(price, discount);
        content.append(category, detailsLink, priceRow, meta, addButton);
        card.append(offer, image, content, wishlistButton);
        return card;
    };

    const setCategories = () => {
        const categories = [...new Set(products.map((product) => product.category))]
            .sort((left, right) => left.localeCompare(right));

        categories.forEach((category) => {
            const option = document.createElement('option');
            option.value = category;
            option.textContent = category;
            categoryFilter.append(option);
        });
    };

    const getFilteredProducts = () => {
        const term = searchInput.value.trim().toLowerCase();
        const category = categoryFilter.value.toLowerCase();
        const minPrice = minPriceInput.value === '' ? null : Number(minPriceInput.value);
        const maxPrice = maxPriceInput.value === '' ? null : Number(maxPriceInput.value);
        const minimumRating = ratingFilter.value === '' ? null : Number(ratingFilter.value);

        if ((minPrice !== null && (!Number.isFinite(minPrice) || minPrice < 0))
            || (maxPrice !== null && (!Number.isFinite(maxPrice) || maxPrice < 0))) {
            throw new Error('Enter a valid, non-negative price for both price limits.');
        }
        if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) {
            throw new Error('Minimum price cannot be greater than maximum price.');
        }

        const filteredProducts = products.filter((product) => {
            const price = parsePrice(product.price);
            const rating = parseRating(product.meta);
            const matchesTerm = !term || [product.name, product.category, product.meta]
                .join(' ')
                .toLowerCase()
                .includes(term);
            return matchesTerm
                && (!category || product.category.toLowerCase() === category)
                && (minPrice === null || price >= minPrice)
                && (maxPrice === null || price <= maxPrice)
                && (minimumRating === null || (rating !== null && rating >= minimumRating));
        });

        const sortBy = sortSelect.value;
        const sorters = {
            'price-low': (left, right) => parsePrice(left.price) - parsePrice(right.price),
            'price-high': (left, right) => parsePrice(right.price) - parsePrice(left.price),
            popularity: (left, right) => (parseRatingCount(right.meta) ?? -1) - (parseRatingCount(left.meta) ?? -1),
            rating: (left, right) => (parseRating(right.meta) ?? -1) - (parseRating(left.meta) ?? -1),
            discount: (left, right) => parseDiscount(right.discount) - parseDiscount(left.discount),
            name: (left, right) => left.name.localeCompare(right.name),
        };
        const sorter = sorters[sortBy];
        if (sorter) filteredProducts.sort(sorter);
        return filteredProducts;
    };

    const renderProducts = () => {
        try {
            const visibleProducts = getFilteredProducts();
            productsGrid.replaceChildren(...visibleProducts.map(createProductCard));
            resultCount.textContent = `${visibleProducts.length} product${visibleProducts.length === 1 ? '' : 's'} found`;
            emptyState.hidden = visibleProducts.length !== 0;
            errorMessage.hidden = true;
        } catch (error) {
            errorMessage.textContent = error.message;
            errorMessage.hidden = false;
            productsGrid.replaceChildren();
            resultCount.textContent = 'Review your filters';
            emptyState.hidden = true;
        }
    };

    try {
        const response = await fetch('data/products.json');
        if (!response.ok) throw new Error(`Product catalog request failed: ${response.status}`);

        const catalog = await response.json();
        const requiredFields = ['name', 'category', 'price', 'discount', 'meta', 'image', 'imageAlt'];
        if (!Array.isArray(catalog) || catalog.some((product) =>
            !product || requiredFields.some((field) => typeof product[field] !== 'string')
            || !['deals', 'recommended'].includes(product.section)
        )) {
            throw new Error('Product catalog has an invalid format.');
        }

        products = catalog;
        try {
            wishlist = window.emartWishlist.getItems();
        } catch (error) {
            console.error('Unable to load the saved wishlist.', error);
            showToast('Your saved wishlist could not be loaded. Please check your browser storage settings.');
        }
        setCategories();
        if (queryParams.has('category')) categoryFilter.value = queryParams.get('category');
        if (queryParams.has('q')) searchInput.value = queryParams.get('q');

        try {
            cart = window.emartCart.getItems();
        } catch (error) {
            console.error('Unable to load the saved cart.', error);
            showToast('Your saved cart could not be loaded. Please check your browser storage settings.');
        }
        updateCartCount();
        loadingState.hidden = true;
        resultCount.hidden = false;
        productsGrid.setAttribute('aria-busy', 'false');
        renderProducts();
    } catch (error) {
        console.error('Unable to load the product catalog.', error);
        loadingState.hidden = true;
        resultCount.hidden = false;
        productsGrid.replaceChildren();
        productsGrid.setAttribute('aria-busy', 'false');
        errorMessage.textContent = 'Products could not be loaded. Run this site from a local web server, then refresh.';
        errorMessage.hidden = false;
        resultCount.textContent = 'Catalog unavailable';
    }

    searchForm.addEventListener('submit', (event) => {
        event.preventDefault();
        renderProducts();
    });
    searchInput.addEventListener('input', renderProducts);
    filtersForm.addEventListener('input', renderProducts);
    filtersForm.addEventListener('change', renderProducts);
    sortSelect.addEventListener('change', renderProducts);
    filtersForm.addEventListener('reset', () => window.setTimeout(() => {
        searchInput.value = '';
        window.history.replaceState(null, '', window.location.pathname);
        renderProducts();
    }));
});
