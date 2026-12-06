# Test cases — Order food from Thali Express

Story: stories/order-food.md · App: http://localhost:4173 · Written before the app was opened.
Dish names and prices are not in the story, so cases refer to "a dish" and take real prices from the menu at run time.

## Rules (split from the acceptance criteria)

| Rule | Text |
|---|---|
| AC1a | The menu lists all 9 dishes |
| AC1b | Each dish shows its name, its price in rupees and a veg or non-veg mark |
| AC2a | Typing in "Search dishes" filters the menu by dish name |
| AC2b | The search ignores upper and lower case |
| AC2c | When nothing matches, the page says "No dishes found." |
| AC3 | Ticking "Veg only" hides every dish that is not vegetarian. Egg dishes are not vegetarian |
| AC4a | "Add" puts one of that dish in the cart |
| AC4b | Adding the same dish again raises its quantity |
| AC4c | The cart badge in the header shows the total quantity of all dishes in the cart |
| AC5a | "+" raises a dish's quantity by one |
| AC5b | "−" lowers it by one |
| AC5c | Quantity never goes below 1: pressing "−" at quantity 1 removes the dish |
| AC5d | "Remove" deletes the dish from the cart |
| AC6 | Subtotal is the sum of price × quantity for every dish; updates straight away after every cart change |
| AC7a | Delivery costs ₹40 |
| AC7b | Delivery is free when the subtotal is ₹500 or more |
| AC8a | WELCOME10 takes 10% off the subtotal |
| AC8b | A coupon can be applied only once per order |
| AC8c | Any other code shows "Invalid coupon code" and changes nothing |
| AC9 | Total = subtotal − discount + delivery fee |
| AC10a | All four fields required, checked on "Place order"; no order while any field is wrong; each error under its own field |
| AC10b | Full name: must not be blank or only spaces → "Name is required" |
| AC10c | Phone number: exactly 10 digits → "Enter a 10-digit phone number" |
| AC10d | Email: valid address → "Enter a valid email address" |
| AC10e | Pincode: exactly 6 digits → "Enter a 6-digit pincode" |
| AC11 | Confirmation shows an order number, the dishes with quantities, and "Total paid" equal to the checkout total |
| AC12 | After an order is placed, the cart is empty and the badge shows 0 |

## Cases

| ID | AC | Type | Title | Steps | Expected |
|---|---|---|---|---|---|
| TC-01 | AC1a | happy | Menu lists 9 dishes | Open app; count dishes | Exactly 9 dishes |
| TC-02 | AC1b | happy | Every dish has name, rupee price, veg/non-veg mark | Open app; read each dish card | All 9 show a name, a price in ₹, and a veg or non-veg mark |
| TC-03 | AC2a | happy | Search filters by dish name | Type a word found in one or more dish names | Only dishes whose name contains the word are listed |
| TC-04 | AC2b | boundary | Search in UPPER CASE | Type the same word in capitals | Same dishes as lower case |
| TC-05 | AC2b | boundary | Search in mixed case | Type the word in mIxEd case | Same dishes as lower case |
| TC-06 | AC2c | copy | No match message | Type "zzzz" | Page says "No dishes found." and no dish is listed |
| TC-07 | AC2a | state | Clearing search restores menu | Type a word, then clear the box | All 9 dishes are back |
| TC-08 | AC2a | negative | Search by partial word from the middle of a name | Type 2–3 letters from the middle of a dish name | Dishes whose name contains those letters are listed |
| TC-09 | AC2a | negative | Search matches name only | Type text that appears on a card but not in a name (e.g. a price or "veg") | Result follows dish names only (question if unclear) |
| TC-10 | AC3 | happy | Veg only hides non-veg dishes | Tick "Veg only" | Only dishes marked veg remain |
| TC-11 | AC3 | boundary | Egg dishes hidden by Veg only | Tick "Veg only"; look for any egg dish | No egg dish is listed |
| TC-12 | AC3 | state | Unticking Veg only restores menu | Tick then untick | All 9 dishes are back |
| TC-13 | AC2a, AC3 | state | Search + Veg only together | Tick Veg only, search a word that matches veg and non-veg dishes | Only veg dishes matching the word |
| TC-14 | AC4a | happy | Add puts one dish in cart | Click Add on one dish | Cart shows that dish, quantity 1 |
| TC-15 | AC4b | state | Adding same dish again raises quantity | Click Add on the same dish twice | One cart line, quantity 2 |
| TC-16 | AC4c | consistency | Badge = total quantity across dishes | Add dish A twice and dish B once | Badge shows 3 |
| TC-17 | AC4c | boundary | Badge starts at 0 | Open app | Badge shows 0 |
| TC-18 | AC4c | consistency | Badge follows + / − / Remove in cart | Add A, B; "+" on A; "−" on A; Remove B; read badge each time | Badge 2 → 3 → 2 → 1 |
| TC-19 | AC4a | consistency | Cart line name and price match the menu | Add each dish once; compare cart with menu | Every cart name/price equals the menu's |
| TC-20 | AC5a | happy | "+" raises quantity by one | Add dish; press "+" | Quantity 2 |
| TC-21 | AC5b | happy | "−" lowers quantity by one | Add dish; "+" twice (qty 3); "−" once | Quantity 2 |
| TC-22 | AC5c | boundary | "−" at quantity 2 gives 1 | Add dish; "+" (qty 2); "−" | Quantity 1, dish still in cart |
| TC-23 | AC5c | boundary | "−" at quantity 1 removes the dish | Add dish (qty 1); "−" | Dish removed; never shows 0 or negative |
| TC-24 | AC5d | happy | Remove deletes the dish | Add A (qty 3) and B; Remove A | A gone, B still there |
| TC-25 | AC5a | state | "+" many times | Add dish; "+" 10 times | Quantity 11, badge 11, subtotal = price × 11 |
| TC-26 | AC6 | happy | Subtotal for one dish × quantity | Add a dish, set qty 3 | Subtotal = price × 3 |
| TC-27 | AC6 | consistency | Subtotal for several dishes | Add 3 different dishes with different quantities | Subtotal = sum of price × qty |
| TC-28 | AC6 | state | Subtotal updates after −, Remove | From TC-27 state: "−" on one, Remove another | Subtotal recalculated at once each time |
| TC-29 | AC7a | happy | Delivery ₹40 below ₹500 | Cart with subtotal well under ₹500 | Delivery ₹40 |
| TC-30 | AC7b | boundary | Subtotal exactly ₹500 → free | Build a cart whose subtotal is exactly ₹500 | Delivery free (₹0) |
| TC-31 | AC7a | boundary | Subtotal just below ₹500 → ₹40 | Build the largest subtotal under ₹500 available | Delivery ₹40 |
| TC-32 | AC7b | boundary | Subtotal just above ₹500 → free | Build the smallest subtotal over ₹500 available | Delivery free |
| TC-33 | AC7b | state | Fee returns when subtotal drops under ₹500 | From ≥₹500, lower quantity to under ₹500 | Delivery back to ₹40 |
| TC-34 | AC8a | happy | WELCOME10 takes 10% off | Cart with known subtotal; apply WELCOME10 | Discount = 10% of subtotal |
| TC-35 | AC8b | state | Coupon applied only once | Apply WELCOME10 twice | Discount stays 10% (not 20%) |
| TC-36 | AC8c | copy | Invalid code message | Apply "FOO" | "Invalid coupon code"; totals unchanged |
| TC-37 | AC8c | negative | Blank / near-miss codes | Apply blank, "WELCOME", "WELCOME100", "WELCOME20" | Each shows "Invalid coupon code"; nothing changes |
| TC-38 | AC8c | state | Invalid code after valid coupon changes nothing | Apply WELCOME10, then "FOO" | "Invalid coupon code"; discount still 10% |
| TC-39 | AC8a, AC6 | state | Discount follows cart changes | Apply WELCOME10; then "+" a dish | Discount = 10% of the new subtotal |
| TC-40 | AC9 | consistency | Total without coupon, with fee | Subtotal < 500, no coupon | Total = subtotal + 40 |
| TC-41 | AC9 | consistency | Total with coupon and fee | Subtotal < 500, WELCOME10 | Total = subtotal − 10% + 40 |
| TC-42 | AC9, AC7b | boundary | Total with coupon, subtotal ≥ 500 | Subtotal ≥ 500 (and where subtotal − discount < 500), WELCOME10 | Fee is based on subtotal → free; total = subtotal − discount |
| TC-43 | AC10a | negative | All fields blank | Cart with a dish; press Place order with empty form | Four errors, each under its own field; no order |
| TC-44 | AC10b | negative | Name only spaces | Name "   ", others valid; Place order | "Name is required" under name; no order |
| TC-45 | AC10c | boundary | Phone 9 digits | Phone 987654321, others valid | "Enter a 10-digit phone number"; no order |
| TC-46 | AC10c | boundary | Phone 11 digits | Phone 98765432101, others valid | "Enter a 10-digit phone number"; no order |
| TC-47 | AC10c | negative | Phone 10 characters with letters | Phone 98765abcde, others valid | "Enter a 10-digit phone number"; no order |
| TC-48 | AC10d | negative | Email wrong formats | Try "name", "name@", "name@example", "@example.com", "na me@example.com" | Each: "Enter a valid email address"; no order |
| TC-49 | AC10e | boundary | Pincode 5 digits | Pincode 56000, others valid | "Enter a 6-digit pincode"; no order |
| TC-50 | AC10e | boundary | Pincode 7 digits | Pincode 5600011, others valid | "Enter a 6-digit pincode"; no order |
| TC-51 | AC10e | negative | Pincode 6 characters with letters | Pincode 56A001, others valid | "Enter a 6-digit pincode"; no order |
| TC-52 | AC10a | state | Error clears after fixing and order goes through | Trigger one error, fix it, Place order | Order placed; no stale error blocks it |
| TC-53 | AC10a, AC11 | happy | Valid details place the order | Valid name, 10-digit phone, name@example.com, 6-digit pincode | Confirmation with order number |
| TC-54 | AC11 | consistency | Confirmation dishes and quantities match cart | Order 2 dishes with different quantities | Same dishes, same quantities |
| TC-55 | AC11 | consistency | Total paid = checkout total (no coupon, with fee) | Note total, place order | "Total paid" equals it |
| TC-56 | AC11 | consistency | Total paid = checkout total (coupon, with fee) | Subtotal < 500 + WELCOME10; note total; place order | "Total paid" equals it |
| TC-57 | AC11 | consistency | Total paid = checkout total (free delivery) | Subtotal ≥ 500; note total; place order | "Total paid" equals it |
| TC-58 | AC12 | happy | Cart empty and badge 0 after order | Place an order; look at cart and badge (and after starting a new order) | Cart empty, badge 0 |
| TC-59 | AC12, AC8b | state | Second order starts clean | After an order, add a dish | Qty 1, no leftover discount/coupon, fee per rules |
| TC-60 | AC10a | negative | Place order with empty cart | Valid details, empty cart, Place order | Story is silent → question unless clearly broken |
| TC-61 | AC5c | exploratory | "−" pressed again below zero (added during the run) | Add Dal Tadka; open cart; press "−" twice | Quantity never goes below 1 |
