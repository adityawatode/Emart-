# Emart - An Ecommerce platform

A responsive front-end shopping website with a fresh, editorial marketplace design. The project demonstrates product discovery, search, category filtering, dedicated product detail pages, a persistent wishlist, and a simple in-browser cart.

## Features

- Responsive marketplace header, search bar, category navigation, offers, product grids, and footer
- Warm neutral palette, rounded surfaces, and a forest-green accent system
- Responsive layout for desktop, tablet, and mobile screens
- Accessible loading indicators and skeleton cards while storefront and catalog products load
- Live product search and category filtering
- Category cards link directly to the matching product catalog category
- Full catalog page with category, price, and rating filters plus price, popularity, rating, discount, and name sorting
- Dedicated product detail pages with **Add to Cart** and wishlist actions
- Persistent wishlist with add/remove controls and a saved-products page
- Persistent cart with quantity controls, item removal, and an order summary
- Checkout page with delivery details, payment selection, and a demo-only order confirmation
- Responsive login and signup pages with required-field validation

## Tech Stack

- HTML5
- CSS3
- Vanilla JavaScript
- Google Fonts (Inter)

## Project Structure

```text
.
├── index.html          # Main storefront page
├── product-details.html # Product detail page
├── wishlist.html       # Saved products
├── login.html          # Login form (front-end demo)
├── signup.html         # Account signup form (front-end demo)
├── cart.html           # Persistent shopping cart
├── checkout.html       # Delivery and payment selection
├── data/
│   └── products.json  # Product catalog loaded by the storefront
├── css/
│   ├── style.css       # Main visual styles and responsive breakpoints
│   ├── responsive.css  # Compatibility stylesheet
│   └── utilis.css      # Small utility classes
├── js/
│   ├── index.js        # Search and storefront interactions
│   ├── products.js     # Catalog filters, sorting, and add-to-cart actions
│   ├── product-details.js # Product page interactions
│   ├── wishlist.js     # Saved-products page
│   ├── login.js        # Login form validation
│   ├── cart.js         # Cart page rendering and controls
│   ├── checkout.js     # Checkout validation and demo confirmation
│   ├── signup.js       # Signup form validation
│   └── cart-storage.js # Shared browser storage for cart and wishlist
├── EKART.png           # Brand image
└── logo.svg            # Logo asset
```

## Run Locally

1. Clone or download this project.
2. Start a local web server from the project folder:

   ```bash
   python -m http.server 8000
   ```

3. Open `http://localhost:8000` in a web browser.

The storefront fetches `data/products.json`, so it must be served over HTTP rather than opened directly as a `file://` URL. No build step or package installation is required.

## Notes

- Product images are loaded from external image URLs, so an internet connection is needed for them to display.
- Cart items and wishlist entries are stored in browser local storage and are not connected to a backend or database.
- Checkout is a front-end demo; no payment is collected or processed.
- Login and signup are front-end demos; account details are not saved or sent to a server.

## Future Improvements

- Add authentication and payment-provider integration

## License

This project is for educational and portfolio purposes.
