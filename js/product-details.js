document.addEventListener('DOMContentLoaded', async () => {
    const errorMessage = document.querySelector('#product-details-error');
    const detailsContent = document.querySelector('#product-details-content');
    const loadingState = document.querySelector('#product-details-loading');
    const detailsMain = document.querySelector('#product-details-main');
    const cartButton = document.querySelector('.cart-btn');
    const wishlistButton = document.querySelector('#details-wishlist');
    const requiredFields = ['name', 'category', 'price', 'discount', 'meta', 'image', 'imageAlt'];
    let cart = [];
    let wishlist = [];
    let product;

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

    const updateWishlistButton = () => {
        const isSaved = wishlist.some((item) => item.name === product.name);
        wishlistButton.textContent = isSaved ? '♥ Saved to wishlist' : '♡ Add to wishlist';
        wishlistButton.setAttribute('aria-pressed', String(isSaved));
        wishlistButton.setAttribute('aria-label', `${isSaved ? 'Remove' : 'Add'} ${product.name} ${isSaved ? 'from' : 'to'} wishlist`);
    };

    try {
        const name = new URLSearchParams(window.location.search).get('name');
        if (!name) throw new Error('Choose a product from the catalog to view its details.');

        const response = await fetch('data/products.json');
        if (!response.ok) throw new Error(`Product catalog request failed: ${response.status}`);
        const catalog = await response.json();
        if (!Array.isArray(catalog) || catalog.some((item) =>
            !item || requiredFields.some((field) => typeof item[field] !== 'string')
        )) {
            throw new Error('Product catalog has an invalid format.');
        }

        product = catalog.find((item) => item.name === name);
        if (!product) throw new Error('That product could not be found. Browse the catalog to see available products.');

        document.title = `${product.name} | Ekart`;
        document.querySelector('#product-breadcrumb-name').textContent = product.name;
        const categoryLink = document.querySelector('#product-category-link');
        categoryLink.textContent = product.category;
        categoryLink.href = `products.html?category=${encodeURIComponent(product.category)}`;
        document.querySelector('#product-details-category').textContent = product.category;
        document.querySelector('#product-details-name').textContent = product.name;
        document.querySelector('#product-details-meta').textContent = product.meta;
        document.querySelector('#product-details-price').textContent = product.price;
        document.querySelector('#product-details-discount').textContent = product.discount;
        const image = document.querySelector('#product-details-image');
        image.src = product.image;
        image.alt = product.imageAlt;

        try {
            cart = window.emartCart.getItems();
        } catch (error) {
            console.error('Unable to load the saved cart.', error);
            showToast('Your saved cart could not be loaded. Please check your browser storage settings.');
        }
        try {
            wishlist = window.emartWishlist.getItems();
        } catch (error) {
            console.error('Unable to load the saved wishlist.', error);
            showToast('Your saved wishlist could not be loaded. Please check your browser storage settings.');
        }
        updateCartCount();
        updateWishlistButton();
        loadingState.hidden = true;
        detailsContent.hidden = false;
        detailsMain.setAttribute('aria-busy', 'false');
        errorMessage.hidden = true;
    } catch (error) {
        console.error('Unable to load product details.', error);
        loadingState.hidden = true;
        detailsMain.setAttribute('aria-busy', 'false');
        errorMessage.textContent = error.message || 'Product details could not be loaded.';
        errorMessage.hidden = false;
    }

    document.querySelector('#details-add-to-cart').addEventListener('click', () => {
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
    });

    wishlistButton.addEventListener('click', () => {
        if (!product) return;
        const isSaved = wishlist.some((item) => item.name === product.name);
        const nextWishlist = isSaved
            ? wishlist.filter((item) => item.name !== product.name)
            : [...wishlist, product];
        try {
            window.emartWishlist.saveItems(nextWishlist);
            wishlist = nextWishlist;
            updateWishlistButton();
            showToast(isSaved ? `${product.name} removed from wishlist` : `${product.name} added to wishlist`);
        } catch (error) {
            console.error('Unable to save the wishlist.', error);
            showToast('Your wishlist could not be saved. Please check your browser storage settings.');
        }
    });
});
