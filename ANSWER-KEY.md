# Answer key — bugs planted in Thali Express

**For humans only.** The Bug Hunt skill forbids the agent from reading this file or anything under `app/`.
Use it after a hunt to check how many planted bugs the agent found.

| # | AC | Planted bug | How to see it |
|---|----|-------------|---------------|
| 1 | AC2 | Search is case-sensitive | Search `paneer` → "No dishes found."; `Paneer` works |
| 2 | AC3 | "Veg only" still shows Egg Curry | Tick "Veg only" → Egg Curry is listed with a non-veg mark |
| 3 | AC4 | Cart badge counts distinct dishes, not total quantity | Add Masala Chai twice → badge shows 1 |
| 4 | AC5 | Quantity goes to 0 and below | Press "−" at quantity 1 → 0, then −1, with a negative total |
| 5 | AC6 | "Remove" leaves the order summary stale | Remove a dish → subtotal and total keep the old amounts |
| 6 | AC7 | Free delivery only above ₹500, not at ₹500 | 2 × Paneer Butter Masala (₹500) → fee ₹40 |
| 7 | AC8 | Coupon stacks | Apply WELCOME10 twice → 20% off; ten times → free food |
| 8 | AC10 | Name accepts only spaces | Name `   ` passes |
| 9 | AC10 | Phone accepts 9 and 11 digits | `987654321` passes |
| 10 | AC10 | Email accepts addresses with no domain ending | `a@b` passes |
| 11 | AC10 | Pincode shows the phone error message | Pincode `123` → "Enter a 10-digit phone number" |
| 12 | AC11 | "Total paid" leaves out the delivery fee | Order below ₹500 → confirmation is ₹40 less than checkout |
| 13 | AC12 | Cart is not cleared after an order | After ordering, the cart still holds the dishes and the badge is not 0 |
