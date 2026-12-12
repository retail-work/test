# ASTOUD | E-Commerce Technical Engineer Round 2

This repository is the technical test for candidates applying for the **E-Commerce Technical Engineer** role. It is built on the Shopify Dawn theme.

> **Deadline:** Saturday, 19 December 2026

---

## 1. What the test covers

Review and complete 3 items on the product detail page ([`templates/product.json`](templates/product.json)):

1. **Complementary Products**
   - Related file: [`sections/complementary-products.liquid`](sections/complementary-products.liquid)
   - Requirement: Review and finish the display and user experience (responsive on desktop and mobile) for the suggested companion products area (`Style with`).

2. **Grid to Scroll**
   - Related files: [`sections/featured-vender.liquid`](sections/featured-vender.liquid), [`sections/featured-collection.liquid`](sections/featured-collection.liquid), [`sections/complementary-products.liquid`](sections/complementary-products.liquid)
   - Requirement: Change the product list display from a Grid to a smooth horizontal Scroll (Slider / Horizontal Scroll) at the required breakpoints.

3. **Brand Image and Description**
   - Related file: [`sections/featured-vender.liquid`](sections/featured-vender.liquid)
   - Requirement: Display and optimise the Brand Cover card (image `vendor_collection.featured_image` + description `vendor_collection.description`) alongside the list of products from the same Brand/Vendor.

---

## 2. Environment requirements

- **Node.js** (LTS version recommended)
- **Shopify CLI** (`@shopify/cli`)
  ```bash
  npm install -g @shopify/cli @shopify/theme
  ```
- **Shopify Partners account** (free at [partners.shopify.com](https://partners.shopify.com/)) to create your own **Development Store** for running and testing the theme.

---

## 3. Running the project (Local Development)

1. **Create a Development Store**:
   - Log in to [Shopify Partners](https://partners.shopify.com/) → **Stores** → **Add store** → choose **Create development store** (pick the purpose *Build for a client* or *Test and build*).
2. **Start the development server with Shopify CLI**:
   Open a terminal in the project's root folder and run:
   ```bash
   shopify theme dev --store <your-store-name>.myshopify.com
   ```
3. **View the theme**:
   - Open the local preview link (by default `http://127.0.0.1:9292`) or the Theme Editor link that Shopify CLI shows in the terminal.

---

## 4. Creating sample (fake) data on the Dev Store

Because this repo has had all data connected to the production store removed, quickly create some sample data in your Dev Store's Shopify Admin so you can test all 3 items:

### A. Sample data for `Brand Image and Description` & `Grid to Scroll`
The `sections/featured-vender.liquid` section works by mapping `product.vendor | handleize` to the **Collection** with the matching handle (`collections[vendor_handle]`).

1. In Shopify Admin → **Products → Collections → Create collection**:
   - **Title:** For example `Demo Brand` (Shopify automatically creates the handle `demo-brand`).
   - **Image:** Upload any image as the **Collection image** (it will be shown as the Brand image).
   - **Description:** Enter a few short lines of introduction (shown as the description on the Brand image).
2. In **Products → Add product**, create **6–10 sample products**:
   - Set the **Vendor** to `Demo Brand` (matching the name of the Collection you just created).
   - Upload product images, set a price and set the status to **Active**.
   - Add all of these products to the `Demo Brand` collection.

### B. Sample data for `Complementary Products`
The `sections/complementary-products.liquid` section reads the list of companion products from one of these metafield sources (and only shows when there are **2 or more products**):
- `product.metafields['shopify--discovery--product_recommendation']['complementary_products'].value`
- `product.metafields.shopify.recommendations.complementary_products.value`
- `product.metafields.custom.complementary_products.value`

Choose **one of the 2 methods** below to create sample data:
- **Method 1 (Recommended):** Install the free **Shopify Search & Discovery** app on the Dev Store → choose a sample product → add **2 or more Complementary products**.
- **Method 2 (Manual metafield):** Go to **Settings → Custom data → Products → Add definition**:
  - **Namespace and key:** `custom.complementary_products`
  - **Type:** `Product` → choose **List of products**
  - Then open a sample product in Admin, scroll down to the **Metafields** section and select **2 or more** other products.

---

## 5. Key files to focus on

```text
├── assets/
│   ├── component-slider.css          # CSS for slider/scroll
│   ├── section-related-products.css  # CSS for complementary & related products
│   └── template-collection.css       # CSS for product grid / collection
├── config/
│   ├── settings_data.json            # Theme settings (color scheme, typography...)
│   └── settings_schema.json
├── layout/
│   └── theme.liquid                  # Main layout
├── sections/
│   ├── complementary-products.liquid # Complementary Products section
│   ├── featured-vender.liquid        # Brand Cover section (image + description) & products from the same Brand
│   ├── featured-collection.liquid    # Featured Collection section (grid/slider reference)
│   └── main-product.liquid           # Main product information section
├── snippets/
│   └── card-product.liquid           # Product card component
└── templates/
    └── product.json                  # Default product page template
```

---

## 6. Submission

**Deadline: Saturday, 19 December 2026**

When you have finished:
1. Check the theme on both **Desktop** and **Mobile** (in the browser and with DevTools).
2. Make sure the code is clean, with no console errors and no conflicting CSS/JS.
3. Push your code to a branch / repository as instructed by the interviewer (or zip the theme files and send them along with screenshots / a demo video of the result).
