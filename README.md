# Tiffin Club

Tiffin Club is a front-end food delivery demo set in Bengaluru. Customers can search six fictional restaurants by name, cuisine, or dish, build a cart, and place a simulated order. The app uses HTML, CSS, and vanilla JavaScript. Menus and images ship with the project, and checkout runs entirely in the browser.

## Run locally

Download or clone the repository and open `index.html` in a modern browser. The page loads directly from the project folder without installing dependencies or configuring API keys.

## Try a demo order

1. Search for **dosa** and open **Morning Tiffin Room**. Guests can browse the full menu.
2. Select **+ Add** beside **Benne Masala Dosa**, then choose **Use demo account**. The app remembers the dish you tapped and adds it as soon as you sign in.
3. Open **Cart** and increase the quantity to two. The bill shows ₹298 for the dosas plus a ₹30 demo delivery fee, for a total of **₹328**.
4. Select **Place demo order**. The confirmation shows the restaurant, order number, and total, then leaves the cart ready for another order. No payment is collected.

## Front-end details

- **Single-restaurant cart.** Adding a dish from a second restaurant opens a dialog naming both restaurants. **Keep my cart** preserves the original order. **Replace cart** starts a new one with the selected dish.
- **Session persistence.** When browser storage is available, the demo login, cart, and latest receipt survive a refresh. Logging out clears all three.
- **Navigation and accessibility.** Hash-based routes support browser Back and Forward between menus and checkout. Quantity controls have dish-specific labels, and a live region announces when a dish is added.

## Project files

| Path | Purpose |
| --- | --- |
| [index.html](index.html) | Page shell, navigation, and dialog container |
| [styles.css](styles.css) | Responsive layouts and visual styles |
| [menu.js](menu.js) | Sample restaurants, dishes, prices, ratings, and delivery estimates |
| [app.js](app.js) | Search, routing, demo sign-in, cart updates, and checkout |
| [assets/](assets/) | Bundled food images |
