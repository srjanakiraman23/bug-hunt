# Story: Order food from Thali Express

**As a** hungry customer
**I want to** pick dishes, review my cart and place a delivery order
**So that** I get my meal without calling the restaurant.

App under test: http://localhost:4173

## Acceptance criteria

- **AC1 — Menu.** The menu lists all 9 dishes. Each dish shows its name, its price in rupees and a veg or non-veg mark.
- **AC2 — Search.** Typing in "Search dishes" filters the menu by dish name. The search ignores upper and lower case. When nothing matches, the page says "No dishes found."
- **AC3 — Veg only.** Ticking "Veg only" hides every dish that is not vegetarian. Egg dishes are not vegetarian.
- **AC4 — Add to cart.** "Add" puts one of that dish in the cart. Adding the same dish again raises its quantity. The cart badge in the header shows the total quantity of all dishes in the cart.
- **AC5 — Quantity.** In the cart, "+" raises a dish's quantity by one and "−" lowers it by one. Quantity never goes below 1: pressing "−" at quantity 1 removes the dish. "Remove" deletes the dish from the cart.
- **AC6 — Subtotal.** Subtotal is the sum of price × quantity for every dish in the cart. It updates straight away after every cart change.
- **AC7 — Delivery fee.** Delivery costs ₹40. Delivery is free when the subtotal is ₹500 or more.
- **AC8 — Coupon.** The coupon code WELCOME10 takes 10% off the subtotal. A coupon can be applied only once per order. Any other code shows "Invalid coupon code" and changes nothing.
- **AC9 — Total.** Total = subtotal − discount + delivery fee.
- **AC10 — Delivery details.** All four fields are required and are checked when the customer presses "Place order". An order is not placed while any field is wrong. Each error appears under its own field:
  - Full name: must not be blank or only spaces → "Name is required"
  - Phone number: exactly 10 digits → "Enter a 10-digit phone number"
  - Email: a valid email address such as name@example.com → "Enter a valid email address"
  - Pincode: exactly 6 digits → "Enter a 6-digit pincode"
- **AC11 — Confirmation.** After a successful order the customer sees an order number, the dishes ordered with quantities, and a "Total paid" equal to the total shown at checkout.
- **AC12 — Fresh start.** After an order is placed, the cart is empty and the cart badge shows 0.

## Out of scope

Payments, login, order history and real delivery tracking.
