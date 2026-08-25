🛒 NexCart

<p align="center">
  <img src="public/nexCart.png" alt="NexCart Logo" width="180" />
</p>

<h3 align="center">Smart Shopping. Simple Experience.</h3>

<p align="center">
  A modern full-stack e-commerce platform built with Next.js, TypeScript, Tailwind CSS, MongoDB Atlas and JWT authentication.
</p>

<p align="center">
  <a href="YOUR_RENDER_URL">🌐 Live Demo</a>
  •
  <a href="YOUR_GITHUB_REPOSITORY_URL">📦 Repository</a>
</p>

📸 Screenshots

Add your best project screenshots to public/screenshots/ and update the paths below.

Home

Products

public/screenshots/home.png

public/screenshots/products.png

Product Details

Cart

public/screenshots/product-details.png

public/screenshots/cart.png

Checkout

Admin Dashboard

public/screenshots/checkout.png

public/screenshots/admin-dashboard.png

🚀 About NexCart

NexCart is a full-stack e-commerce application designed to provide a complete online shopping experience.

The platform includes customer authentication, product discovery, search and filtering, wishlist, shopping cart, coupons, checkout, order management, product reviews, user profiles and a dedicated admin dashboard.

✨ Features

👤 Customer Features

🔐 User registration and login

🪪 JWT-based authentication

👤 User profile

🛍️ Product browsing

🔎 Product search

🎯 Category filtering

↕️ Product sorting

❤️ Wishlist

🛒 Shopping cart

➕ Quantity management

🗑️ Remove products

🧹 Clear cart

🏷️ Coupon support

🚚 Free-shipping progress

💳 Checkout flow

📦 Order placement

🧾 Order confirmation

📋 Order history

⭐ Product reviews

✏️ Edit reviews

🗑️ Delete reviews

📱 Responsive UI

👨‍💼 Admin Features

📊 Admin dashboard

📦 Product management

➕ Add products

✏️ Edit products

🗑️ Delete products

📈 Stock management

🛍️ Order management

🔄 Order status management

💳 Payment status management

💰 Revenue overview

📊 Product and order statistics

🛠️ Tech Stack

Category

Technologies

Frontend

Next.js, React, TypeScript

Styling

Tailwind CSS

Backend

Next.js API Routes, Node.js

Database

MongoDB Atlas

Authentication

JWT

State Management

React Context API

Version Control

Git, GitHub

Deployment

Render

🏗️ Project Structure

NexCart/
│
├── app/
│   ├── admin/
│   │   ├── dashboard/
│   │   ├── products/
│   │   └── orders/
│   │
│   ├── api/
│   ├── about/
│   ├── cart/
│   ├── checkout/
│   ├── orders/
│   ├── order-success/
│   ├── products/
│   ├── profile/
│   ├── wishlist/
│   ├── layout.tsx
│   └── page.tsx
│
├── components/
│
├── context/
│   ├── CartContext.tsx
│   └── WishlistContext.tsx
│
├── lib/
│
├── models/
│
├── public/
│   ├── products/
│   ├── nexcart-logo.png
│   └── screenshots/
│
├── .env.local
├── package.json
├── tsconfig.json
└── README.md

🔄 Shopping Flow

Home
  ↓
Products
  ↓
Product Details
  ↓
Wishlist / Cart
  ↓
Checkout
  ↓
Place Order
  ↓
Order Success
  ↓
My Orders

🔐 Authentication

NexCart uses JWT-based authentication for protected functionality.

Authentication is used for:

User registration

User login

Profile access

Order access

Review operations

Admin access

Product management

Order management

🛒 Cart & Wishlist

Cart

The cart supports:

Add products

Remove products

Increase quantity

Decrease quantity

Clear cart

Order subtotal

Coupon discounts

Shipping calculation

Tax calculation

Final order total

Checkout navigation

Wishlist

The wishlist supports:

Add to wishlist

Remove from wishlist

Toggle wishlist state

Clear wishlist

Move products to cart

📦 Order Management

Customers can:

Place orders

View order confirmation

View order history

View order details

Check order status

Check payment status

View delivery information

Admins can:

View customer orders

Update order status

Update payment status

View order totals

Monitor store activity

⭐ Product Reviews

Authenticated users can:

Add product reviews

Give star ratings

Edit their reviews

Delete their reviews

⚙️ Local Installation

1. Clone the repository

git clone YOUR_GITHUB_REPOSITORY_URL

2. Enter the project

cd NexCart

3. Install dependencies

npm install

4. Create environment variables

Create a .env.local file in the project root.

Add the environment variables required by your application, including your MongoDB connection string and JWT configuration.

Never commit .env.local or production secrets to GitHub.

5. Start the development server

npm run dev

Open:

http://localhost:3000

🏭 Production Build

Build the application:

npm run build

Start the production server:

npm start

🌐 Deployment

NexCart is suitable for deployment as a full Next.js application on Render.

Render configuration

Runtime: Node
Build Command: npm install && npm run build
Start Command: npm run start

Add all required environment variables in the Render dashboard.

🔒 Security

For production deployments:

Never commit .env.local

Never expose MongoDB credentials

Never expose JWT secrets

Use HTTPS

Protect admin routes

Use secure production credentials

Restrict database access appropriately

📱 Responsive Design

NexCart is designed for:

💻 Desktop

💻 Laptop

📱 Mobile

📱 Tablet

🎨 Design

NexCart uses a modern e-commerce visual system featuring:

🟠 Orange and yellow brand accents

⚫ Dark navigation

⚪ Clean product cards

🛒 Shopping-focused icons

📱 Responsive layouts

⚡ Fast and simple user experience

🚧 Future Improvements

Planned possibilities include:

💳 Online payment gateway

📧 Email order notifications

🔔 Real-time notifications

📊 Advanced analytics

🤖 AI-powered product recommendations

📍 Advanced delivery tracking

🧾 Invoice generation

🎟️ Advanced promotions

📦 Advanced inventory management

🌙 Dark mode

👨‍💻 Developer

Rohit Prajapati

B.Tech Computer Science Engineering Student

Interests:

Full-Stack Development

Software Development

Problem Solving

Web Development

Real-World Application Development

⭐ Support

If you find NexCart useful or interesting, consider giving the repository a ⭐ on GitHub.

📄 License

This project is developed for educational, portfolio and demonstration purposes.
