document.addEventListener('DOMContentLoaded', () => {
    const productsGrid = document.querySelector('#wishlist-products');
    const emptyState = document.querySelector('#wishlist-empty');
    const errorMessage = document.querySelector('#wishlist-error');
    let wishlist = [];

    const renderWishlist = () => {
        productsGrid.replaceChildren();
        wishlist.forEach((product) => {
            const card = document.createElement('article');
            card.className = 'product-card wishlist-card';

            const image = document.createElement('img');
            image.src = product.image;
            image.alt = product.imageAlt;
            image.loading = 'lazy';

            const content = document.createElement('div');
            content.className = 'card-content';

            const category = document.createElement('p');
            category.className = 'card-category';
            category.textContent = product.category;

            const titleLink = document.createElement('a');
            titleLink.className = 'product-title-link';
            titleLink.href = `product-details.html?${new URLSearchParams({ name: product.name })}`;
            const title = document.createElement('h3');
            title.textContent = product.name;
            titleLink.append(title);

            const price = document.createElement('p');
            price.className = 'wishlist-price';
            price.textContent = product.price;

            const removeButton = document.createElement('button');
            removeButton.className = 'btn btn-outline wishlist-remove-button';
            removeButton.type = 'button';
            removeButton.textContent = '♥ Remove from wishlist';
            removeButton.setAttribute('aria-label', `Remove ${product.name} from wishlist`);
            removeButton.addEventListener('click', () => {
                const nextWishlist = wishlist.filter((item) => item.name !== product.name);
                try {
                    window.emartWishlist.saveItems(nextWishlist);
                    wishlist = nextWishlist;
                    renderWishlist();
                } catch (error) {
                    console.error('Unable to update the wishlist.', error);
                    errorMessage.textContent = 'Your wishlist could not be updated. Please check your browser storage settings.';
                    errorMessage.hidden = false;
                }
            });

            content.append(category, titleLink, price, removeButton);
            card.append(image, content);
            productsGrid.append(card);
        });
        emptyState.hidden = wishlist.length !== 0;
        productsGrid.hidden = wishlist.length === 0;
    };

    try {
        wishlist = window.emartWishlist.getItems();
        renderWishlist();
    } catch (error) {
        console.error('Unable to load the saved wishlist.', error);
        errorMessage.textContent = 'Your wishlist could not be loaded. Please check your browser storage settings.';
        errorMessage.hidden = false;
    }
});
