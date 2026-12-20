# MIX site comparison and recommended next release

Reviewed source: nandyanamontaque-ui/mixburger, main commit 6ac2b16a18e6ba65662ce9fb514f380a2e4ade9b (20 December 2026).
This is a source review, not a successful live-order or printing test. No published URL is declared in the repository metadata.

## Bring over
- The AI Studio ordering layout: dark branded header, cream catalog surfaces, large food cards, search and category filtering.
- The approved oval-and-spatulas logo, using a compact vector for the small header and a square favicon rather than the wide original raster.
- Dine-in, takeaway and delivery choices. These match the owner's newly stated direction.
- Generated food images as temporary content, explicitly approved by the owner. Replace with real restaurant photography later. The current paths use /src/assets/images/ strings; migrate to imported assets or CDN pointers so production bundles resolve them.
- The kitchen queue, item customization views and customer tracker as interface starting points.

## Keep from the Lovable site
- Verified menu, ingredient and price data, accurate ES/EN copy, and Buenos Aires opening-hours logic.
- The Torres family story and real restaurant location.
- Real status updates, full menu and FAQ structured data, canonical address and sitemap.
- Current four active promos with the owner rule of two to six.
- The Miti & Miti price restriction: do not publish or calculate an unconfirmed price.

## Do not copy without verification
- Delivery fee zones, free-delivery thresholds, delivery ETAs, table counts and loyalty rewards in mixCatalog.ts are defaults in source, not owner-confirmed operating facts.
- The rectangular-pizza claims and reduced pizza catalog differ from the verified current site. Confirm product shapes/sizes before using the new wording.
- The Firebase project configuration and permissions must not be assumed to work for the Lovable app. Move persisted orders and staff authorization into Lovable Cloud, then test access isolation and real order updates.
- Browser-stored carts are not a durable order record. Confirm orders on the server using trusted catalog prices, not client-submitted totals.
- KitchenAdminView.tsx offers ticket expansion and status advancement, but no printer workflow was found there. A visible 'Comanda' is not an automatic print job.
- OrderTrackerView.tsx relies on signed-in customers and stored status records. Status updates must come from staff, not an animation timer. 'Out for delivery' is not a live GPS tracker.

## Proposed first operating release
1. Adopt the new catalog design and temporary generated photography while preserving verified business content.
2. Store orders, item snapshots, payment state and staff status history in Lovable Cloud; enforce staff roles and customer access on the server.
3. Start with customer order submission and a staff acceptance step. Submitted is not the same as accepted.
4. Provide the kitchen screen with an enabled sound alert, explicit acceptance, preparation stages, cancellation handling, offline/reconnect feedback and duplicate-submit protection.
5. Provide a printable ticket and controlled reprint. Automatic thermal printing awaits printer/POS make, model and connection details.
6. Choose payment handling with the owner. Do not report transfers or online payments as paid without verification.
7. Test delivery, pickup and dine-in orders from a customer through kitchen acceptance to completion. Test permission boundaries, rejected orders and reconnects.
8. Publish the web experience at https://mix-burger-pizza.lovable.app/ while the custom domain is unpurchased. A native app can later share the same orders and staff workflow.

## Scope of this GitHub update
Branding-only changes preserve the AI Studio application. They add compact/full SVG logos, square favicon and Apple icon, and update the existing logo component and icon links. They do not claim to make Firebase, payments or printing production-ready.
