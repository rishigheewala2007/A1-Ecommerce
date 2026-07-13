# ApexShop - Beginner Express & MongoDB E-Commerce Web Application

A clean, beginner-level, full-stack E-commerce web application built using **Node.js, Express, MongoDB (Mongoose), and EJS views** with beautiful custom **glassmorphism styling**.

---

## Directory Structure

```text
ecommerce-project/
│
├── server.js              # Starts the Express server & database connection
├── app.js                 # Express application configuration and routing
├── seeder.js              # Seeds initial categories and products into database
├── package.json           # Declares dependency versions and running scripts
├── .env                   # Local configuration secrets
├── .gitignore             # Declares files excluded from version control
├── README.md              # Project manual and startup guidelines
│
├── config/
│   ├── db.js              # Mongoose MongoDB connection establishment
│   ├── logger.js          # Winston logger instance configuration
│   └── multer.js          # Multer storage configuration for product uploads
│
├── models/
│   ├── User.js            # User Schema (supports name, email, phone, addresses, role)
│   ├── Product.js         # Product Schema (name, description, pricing, inventory, rating stats)
│   ├── Category.js        # Category Schema (name, description, URL slugs)
│   ├── Cart.js            # Shopping Cart Schema (users mapping to list of product quantities)
│   ├── Order.js           # Order Schema (items details, totals, shipment address, fulfillment status)
│   └── Review.js          # Product Reviews Schema (product-user reviews, rating points 1-5)
│
├── middleware/
│   ├── auth.js            # Authenticates JWT from cookies (sets req.user and res.locals.user)
│   ├── admin.js           # Guard to block non-admin accounts from control panels
│   ├── validator.js       # Programmatic form validators (login & register)
│   ├── rateLimiter.js     # Limits auth/API calls to avoid brute-forcing
│   ├── errorHandler.js    # Global catching engine for errors and custom render of 500 pages
│   └── upload.js          # Image parser wrapper for file uploads
│
├── controllers/
│   ├── authController.js  # Registration, login token setting, and session clearing
│   ├── userController.js  # User profile fetching and contact info updates
│   ├── productController.js# Browsing catalogs, filters, reviews, and details pages
│   ├── cartController.js  # Handles carts increments, updates, and deletes
│   ├── orderController.js # Submits secure checkout orders and checks stock
│   └── adminController.js # Stats dashboard compilation and inventory CRUD
│
├── routes/
│   ├── authRoutes.js      # Auth forms and API endpoints
│   ├── userRoutes.js      # Profile views and updates
│   ├── productRoutes.js   # Public browsing endpoints
│   ├── cartRoutes.js      # Shopping cart modifiers
│   ├── orderRoutes.js     # Checkout and order tracking endpoints
│   └── adminRoutes.js     # Admin control panel and inventory endpoints
│
├── views/
│   ├── partials/
│   │   ├── header.ejs     # Glassmorphism navigation bar and HTML header declarations
│   │   └── footer.ejs     # Footer lists and feather icons initializer
│   ├── auth/
│   │   ├── login.ejs      # Sign-in form
│   │   └── register.ejs   # Sign-up form
│   ├── user/
│   │   └── profile.ejs    # Profile details and Order tracking lists
│   ├── admin/
│   │   └── dashboard.ejs  # Stat metrics, tabs lists, and new inventory upload forms
│   ├── home.ejs           # Main home page with hero banner and featured lists
│   ├── shop.ejs           # Category catalog browsing with side filter options
│   ├── product-details.ejs# Individual product details with reviews submission
│   ├── category.ejs       # Categorized catalog viewing
│   ├── search.ejs         # Search results listing
│   ├── about.ejs          # Brand mission and core values
│   ├── contact.ejs        # Contact and feedback submissions
│   ├── 404.ejs            # Resource Not Found error page
│   └── 500.ejs            # Internal Server Error stack trace page
│
├── public/
│   ├── css/
│   │   └── style.css      # Premium customized glassmorphism theme stylesheet
│   ├── js/
│   │   └── main.js        # Dynamic front-end script (tabs switches, cart totals refresh via APIs)
│   └── uploads/           # Holds files uploaded by the admin (dynamically created)
│
└── utils/
    ├── generateToken.js   # Token constructor and Cookie attachment helper
    ├── hashPassword.js    # Hashing passwords with Bcrypt
    ├── response.js        # Standardized API structure responses
    └── constants.js       # Order status types, tax values, and role options
```

---

## Getting Started

### 1. Prerequisites
- **Node.js** (v18 or higher recommended)
- **MongoDB** running locally (`mongodb://localhost:27017`) or a remote MongoDB Atlas URI.

### 2. Installation
Navigate into the project root directory and install node modules:
```bash
cd ecommerce-project
npm install
```

### 3. Environment Variables
A default `.env` file has been pre-configured:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/ecommerce
JWT_SECRET=super_secret_key_for_beginner_ecommerce_app_12345
JWT_EXPIRE=30d
NODE_ENV=development
```
*Modify `MONGO_URI` if your database is hosted elsewhere.*

### 4. Seeding Initial Catalog
To load sample categories and products into your database, run:
```bash
node seeder.js
```
*(Warning: This will clear existing products, categories, reviews, and order history in the configured database to ensure a fresh catalog.)*

### 5. Running the Application
To run the server in development mode (which automatically restarts when files change):
```bash
npm run dev
```

The application will launch on: **`http://localhost:5000`**

---

## Testing Key Roles

- **Admin Account**: Register the **very first account** in the application. The system is designed to grant the **Admin role** automatically to the first registered user. Subsequent sign-ups will receive the standard **User role**.
- **Admin Dashboard**: Go to `http://localhost:5000/admin/dashboard` (visible in navigation header for admins) to add products, add categories, delete items, and change order processing states.
- **Normal Shopping**: Sign up with another email, browse products, add items to your cart, set shipping addresses in checkout, buy them (Cash on Delivery), and inspect them in your Profile.
