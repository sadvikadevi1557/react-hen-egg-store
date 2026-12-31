# Yolkfolk

A React and TypeScript storefront for hen eggs only. Prices are sample USD amounts per carton. Twenty-three blends and varieties come in sizes of 6, 12 and 24. Cart IDs, quantities and custom mixes persist in localStorage under yolkfolk.cart.v1 when available. Finishing demo checkout clears the cart. Checkout is a local simulation without payment processing or order submission.

[Live demo](https://yolkfolk.vercel.app/) · [GitHub](https://github.com/sadvikadevi1557/react-hen-egg-store)

The Vercel rewrite serves React Router links under /eggs/. Recipes load from public/recipes.json with a retry button on failure.

## Local use

Use Node.js 24 and npm. This project was tested on Node 24. Run `npm ci` on a fresh checkout. Dependencies are already installed in the working folder.

- `npm run dev` starts Vite. Open the local URL it prints.
- `npm test` runs the Node logic tests and Vitest component suite.
- `npm run test:ui` runs only the React Testing Library suite in jsdom.
- `npm run typecheck` checks the types with TypeScript in strict mode.
- `npm run build` checks the types and builds the production frontend. Use `npm run preview` to preview it locally.

## Carton studio, quiz and cooking

- In Build a box, drag a shell into the tray, or select its color and activate an empty spot. Use Move an egg, then a source and destination to swap with the keyboard. Reopen the lid to edit a full tray. A quick mix replaces the tray.
- Customize the wrap, sticker, name and note. Save carton keeps the arrangement locally. My cartons supports editing, deleting and reordering. The custom price is based on individual shell prices and can differ from a ready-made blend.
- Find my carton ranks in-budget catalog variants by household size, preferred shells and cooking habits.
- Let’s cook opens an illustrated checklist and step guide. The visual timer runs while the dialog stays open. Save recipes, copy a recipe link or assign servings to breakfast days. The week totals egg demand, subtracts the current cart and offers whole cartons for the difference.
- Saved cartons (including gift notes), favorites and weekly meals use browser storage. Use sample text on shared devices.

## Carton collection

The shop groups 69 size variants into 23 varieties, eight per page. Choose a default carton size, change it on any card, or use All sizes to see varieties with any qualifying price. Tap the artwork to see the branded lid and the product name for details. Compare up to three cartons, heart a variety to save it, or use Plan to transfer the selected size to the subscription draft. The planner uses the same prices as the shop. All names and prices are demo data.

## Interactive breakfast story

Greet Henrietta, choose shell colors in the bowl and use Build this box to prefill a dozen. Select a dish in the pan and open its recipe. Use the chapter controls to revisit scenes or skip ahead. The greeting and selections are local to the current visit.

## Interview walkthrough

1. Follow the egg into the bowl and pan. The storefront leaves the story mounted across product routes so opening a product preserves scroll progress.
2. Search for "pearl" and select a shell color and price limit. Combine incompatible filters to show the empty state. Reset and sort by price. The displayed list is derived from controls and the original catalog stays in featured order.
3. Open Pearl Whites at `/eggs/white`. React Router renders a native modal with a shareable path. Add a carton and use browser Back. The catalog retains its filters and reflects the same cart quantity. Unknown IDs show a recovery link.
4. In Build a box, choose 6 eggs, then use the plus buttons to add two Chestnut Browns, two Pearl Whites and two Meadow Blues, three of the seven shell colors. The box costs $3.42. Once it is full, the lid closes and every plus button is disabled, so a seventh egg cannot be added. Add the completed box twice without changing it and show the merged cart line. Swap one egg for another color, add the box again and show how a different mix creates a separate line.
5. Start demo checkout. Submit an empty form to demonstrate inline errors and first-error focus. Use sample details, review the order, edit the pickup window and finish. Checkout data stays in the browser. Pickup details stay in memory.

6. Open Plan & cook. Set three people and five eggs each per week. The calculator suggests a six and a dozen for 15 eggs, leaving three extra. Use this weekly mix to transfer the selection to the subscription planner.
7. Change the delivery schedule and compare per-delivery savings and the monthly average. Save, pause, resume, edit and cancel the demo plan. The saved plan and wishlist persist in this browser when storage is available. Edits only affect the saved plan after Update demo plan.
8. In Recipe finder, select Spinach frittata and try five servings. The recipe calls for 15 eggs. Choose Pearl Whites and add 18 eggs for $8.63. The cart contains only eggs.

## Planning and cooking

- components/planner keeps the calculator, the editable plan and the saved plan in separate components. RecipeFinder.tsx filters six illustrated recipes by total time and difficulty and scales ingredients for 1–8 servings. kitchen.css supplies responsive layouts.
- planning.ts shares carton selection between the calculator and recipes. It rounds demand up to the next six eggs and fills 24, 12 and 6 in descending order. Each capacity divides the next, so this gives the fewest cartons for that total. Recipe suggestions count existing cart eggs unless you uncheck that option.
- The calculator assumes the same purchases every week and does not carry over unused eggs. It accepts 1–12 people and 1–14 eggs per person per week. Monthly estimates average annual purchases over 12 months.
- Sample discounts are 10% weekly, 8% every two weeks and 5% monthly. Savings are rounded in cents per delivery, using 52, 26 and 12 deliveries per year respectively. Changing frequency keeps the carton quantities per delivery fixed. The planner is independent of checkout and creates no actual recurring orders.

## Architecture

- React Router handles product paths. The shop keeps its filters local. The box builder owns its capacity and counts. Only cart state and actions need to be shared through Context.
- The cart reducer uses immutable updates. Cart totals are calculated from lines each time, so there is no second total to synchronize. Cart badges count cartons. Checkout counts individual eggs.
- Personalized boxes keep their slot order, seven shell options and packaging details. Original three-color cart entries remain readable. The builder allows only complete boxes of 6, 12 or 24. Multiply each quantity by its dozen price in cents, add the results, divide by 12 and round once per carton. The ready-made Farmhouse Mix has its own catalog price.
- Tests cover animation timing, box invariants, cart merging, price arithmetic, routes, searching and validation. jsdom emulates the dialog open flag. Browser checks still matter for native modal focus, scrolling and layout.

## Story and controls

A small downward scroll, swipe up, downward mouse drag on the scene, Arrow Down, Space or Page Down advances one stage. The speckled egg drops into a glass bowl with six eggs and stops. A fresh gesture lifts it out of the bowl, cracks it on the edge of the pan, and lets it spread, cook and fold into an omelette. Scrolling beyond the omelette is manual. A small upward scroll, swipe down, Arrow Up or Page Up goes back one stage, also halfway through a transition. The hen lays the egg over 2.5 seconds. An early gesture waits for the egg to settle. The transition to the bowl takes 2.25 seconds, the one to the pan 5.6 seconds and each step back 1.5 seconds. Reaching the very top always restarts the hen scene.

Every refresh and every visit starts with the hen. Use Nest or Replay to restart the story. The Pan button always plays the egg cracking, cooking and folding, from any scene. Reduced motion uses the Nest, Bowl and Pan controls to switch scenes without animation. Shop eggs and the keyboard skip link bypass the story.

Tab through controls and use Enter or Space on buttons. Choose a shell color, add a dozen, then use minus or plus to change quantities. Zero removes a product. The demo cart uses a native modal dialog. Escape closes it. Use Edit demo cart to return from review.

## Files

```
src/
  main.tsx        starts the app and loads the styles
  App.tsx         puts the sections on the page
  types.ts        the types that several parts share, such as Product and CartItem
  components/
    common/       shared parts: Modal, SizePicker, SectionHeading, Stepper, Carton, Egg and more
    layout/       header, menu, footer and FAQ
    story/        the animated egg story
    shop/         product cards, filters, product details, quiz and seasons
    builder/      the custom box builder
    preview/      the 3D carton dialog
    flock/        the farm game
    planner/      calculator, subscription plan and delivery calendar
    recipes/      recipe finder, cooking mode and breakfast week
    cart/         cart dialog and checkout
  context/        cart state, shared through useCart
  hooks/          state logic, such as useLocalStorage, useProductFilters and useEggDrag
  data/           products, the breakfast week, quiz, hens and story text
  utils/          plain functions without React, such as prices, search and dates
  styles/         CSS files, loaded in order by main.tsx
tests/            logic tests and component tests
```

- Components show things, hooks hold state and utils calculate. The price, cart, search and date rules in utils can be tested without React.
- Good files to read first: types.ts, App.tsx, context/CartProvider.tsx, utils/cart.ts, components/shop/Shop.tsx and hooks/useProductFilters.ts.
- utils/storyControls.ts (scroll animation) and utils/cartonModel.ts (3D carton) are the most advanced files. The app works without knowing their details.
- Vite removes the types when it builds the app, and Node does the same when it runs the logic tests. That is why the files Node loads import each other with a .ts ending.
- Component props are declared in an interface above each component. Actions such as CartAction are a union, so TypeScript knows which fields each action has.
- Data from localStorage and recipes.json starts as unknown. It is checked first, for example by isRecipe or parsePlan, and only then gets its real type.
- All artwork and styling are local. There are no external fonts or image requests.

## Farm and delivery walkthrough

- Visit Meet the Flock, switch the light, feed the hens and collect all seven eggs. Open a hen's profile to explore her carton.
- Browse six seasonal collections. Open the 3D preview, drag or use arrow keys to rotate and toggle the lid. Try a personalized carton in the builder. The flat illustration remains available without WebGL.
- Choose a first delivery date and save a demo plan. Skip or restore dates on the calendar. Plans stay in the browser and never schedule real deliveries.

## Static hosting

Deploy the Vite build output in dist. All shopping features run in the browser. No database or account setup is needed.

## Browser checks after setup

Check narrow portrait, short landscape and desktop sizes. Check both stops, scroll back up from the omelette to the bowl and the nest, then refresh at the omelette and verify the story starts with the hen. Enable reduced motion and verify the three scenes are readable without scrolling effects. Try keyboard-only shopping, removing a line, closing the dialog with Escape and completing a demo checkout.
