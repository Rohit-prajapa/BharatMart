🛒 NexCart

<p align="center">
  <img src="public/nexCart.png" alt="NexCart Logo" width="180" />
</p>

<h3 align="center">Smart Shopping. Simple Experience.</h3>

<p align="center">
  A modern full-stack e-commerce platform built with Next.js, TypeScript, Tailwind CSS, MongoDB Atlas and JWT authentication.
</p>

<p align="center">
  <a href="https://bharatmart-1-veri.onrender.com/">🌐 Live Demo</a>
  &nbsp; • &nbsp;
  <a href="https://github.com/Rohit-prajapa/NexCart">📦 GitHub Repository</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-black?logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/TypeScript-blue?logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-cyan?logo=tailwindcss" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/MongoDB_Atlas-green?logo=mongodb" alt="MongoDB Atlas" />
  <img src="https://img.shields.io/badge/JWT-Authentication-purple?logo=jsonwebtokens" alt="JWT" />
  <img src="https://img.shields.io/badge/Deploy-Render-46E3B7?logo=render" alt="Render" />
</p>

🌐 Live Project

Live Demo:
https://bharatmart-1-veri.onrender.com/

GitHub Repository:
https://github.com/Rohit-prajapa/NexCart

The live application is deployed on Render. The application currently uses the existing Render URL shown above.

📖 About NexCart

NexCart is a full-stack e-commerce platform designed to provide a complete online shopping experience.

The application includes customer authentication, product discovery, search, filtering, sorting, wishlist management, cart management, coupons, checkout, order tracking, product reviews, user profiles and a dedicated admin dashboard.

The project is built as a real-world portfolio application with both customer-facing and administrative functionality.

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

➕ Increase/decrease quantity

🗑️ Remove products

🧹 Clear cart

🏷️ Coupon support

🚚 Free-shipping progress

💰 Order total calculation

💳 Checkout flow

📦 Order placement

🧾 Order success page

📋 Order history

⭐ Product reviews

✏️ Edit reviews

🗑️ Delete reviews

📱 Responsive design

👨‍💼 Admin Features

📊 Admin dashboard

📦 Product management

➕ Add products

✏️ Edit products

🗑️ Delete products

📈 Stock management

🛍️ Order management

🔄 Update order status

💳 Update payment status

💰 Revenue overview

📊 Product and order statistics

🛠️ Tech Stack

Category

Technologies

Framework

Next.js

Frontend

React, TypeScript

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

🏗️ Project Architecture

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
│   └── Reusable UI components
│
├── context/
│   ├── CartContext.tsx
│   └── WishlistContext.tsx
│
├── lib/
│   └── Database and authentication utilities
│
├── models/
│   └── MongoDB models
│
├── public/
│   ├── products/
│   └── nexcart-logo.png
│
├── .env.local
├── package.json
├── package-lock.json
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

The shopping cart supports:

Add products

Remove products

Increase quantity

Decrease quantity

Clear cart

Subtotal calculation

Coupon discounts

Shipping calculation

Tax calculation

Final order total

Stock-aware quantity handling

Checkout navigation

Wishlist

The wishlist supports:

Add products

Remove products

Toggle wishlist state

Clear wishlist

View saved products

Move products to cart

📦 Order Management

Customer

Customers can:

Place orders

View order confirmation

View order history

View order details

Check order status

Check payment status

View delivery information

Admin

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

📸 Screenshots

Add screenshots to:

public/screenshots/

Recommended screenshots:

public/screenshots/
├── home.png
├── products.png
├── product-details.png
├── wishlist.png
├── cart.png
├── checkout.png
├── orders.png
└── admin-dashboard.png

Then display them in this README using:

![NexCart Home](public/screenshots/home.png)

⚙️ Local Installation

1. Clone the repository

git clone https://github.com/Rohit-prajapa/NexCart.git

2. Enter the project

cd NexCart

3. Install dependencies

npm install

4. Create environment variables

Create a file named:

.env.local

Add the environment variables required by the application, including your MongoDB connection string and JWT configuration.

Example structure:

MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret

Use the exact variable names required by your application.

Never commit .env.local or production secrets to GitHub.

5. Start the development server

npm run dev

Open:

http://localhost:3000

🏭 Production Build

Create a production build:

npm run build

Start the production server:

npm start

🚀 Deployment

NexCart is deployed as a full Next.js application on Render.

Render configuration

Runtime:
Node

Build Command:
npm install && npm run build

Start Command:
npm run start

Add all required environment variables in the Render dashboard.

Live Deployment

https://bharatmart-1-veri.onrender.com/

🔒 Security

For production deployments:

Never commit .env.local

Never expose MongoDB credentials

Never expose JWT secrets

Use HTTPS

Protect admin routes

Use secure production credentials

Restrict database access appropriately

Keep production environment variables inside the hosting provider

📱 Responsive Design

NexCart is designed to provide a consistent experience across:

💻 Desktop

💻 Laptop

📱 Mobile

📱 Tablet

🎨 Design

NexCart uses a modern e-commerce visual system featuring:

🟠 Orange and yellow brand accents

⚫ Dark navigation

⚪ Clean product cards

🛒 Shopping-focused UI

📱 Responsive layouts

✨ Modern rounded components

⚡ Fast and simple shopping experience

🧪 Testing Checklist

Before production releases, verify:

[ ] Register
[ ] Login
[ ] Logout
[ ] Product search
[ ] Product filtering
[ ] Product sorting
[ ] Product details
[ ] Add to cart
[ ] Update cart quantity
[ ] Remove from cart
[ ] Wishlist
[ ] Coupon
[ ] Checkout
[ ] Place order
[ ] Order success
[ ] Order history
[ ] Profile
[ ] Product reviews
[ ] Admin dashboard
[ ] Admin product management
[ ] Admin order management
[ ] Production deployment

🚧 Future Improvements

Possible future improvements include:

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

🔔 Push notifications

👨‍💻 Developer

Rohit Prajapati

B.Tech Computer Science Engineering Student

Areas of interest:

Full-Stack Development

Software Development

Problem Solving

Web Development

Building Real-World Applications

Links

🌐 Live Demo: https://bharatmart-1-veri.onrender.com/

💻 GitHub: https://github.com/Rohit-prajapa/NexCart

⭐ Support

If you find NexCart useful or interesting, consider giving the repository a ⭐ on GitHub.

📄 License

This project is developed for educational, portfolio and demonstration purposes.
