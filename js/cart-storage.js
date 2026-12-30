(() => {
    const storageKey = 'emart-cart';
    const wishlistStorageKey = 'emart-wishlist';

    const getItems = () => {
        const storedItems = localStorage.getItem(storageKey);
        if (storedItems === null) return [];

        const items = JSON.parse(storedItems);
        if (!Array.isArray(items)) {
            throw new Error('Saved cart data is invalid.');
        }

        return items;
    };

    const saveItems = (items) => {
        localStorage.setItem(storageKey, JSON.stringify(items));
    };

    const getWishlist = () => {
        const storedItems = localStorage.getItem(wishlistStorageKey);
        if (storedItems === null) return [];

        const items = JSON.parse(storedItems);
        if (!Array.isArray(items)) {
            throw new Error('Saved wishlist data is invalid.');
        }

        return items;
    };

    const saveWishlist = (items) => {
        localStorage.setItem(wishlistStorageKey, JSON.stringify(items));
    };

    window.emartCart = { getItems, saveItems };
    window.emartWishlist = { getItems: getWishlist, saveItems: saveWishlist };
})();
