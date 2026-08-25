🛒 NexCart

Smart Shopping. Simple Experience.

NexCart is a modern full-stack e-commerce platform built with Next.js,
TypeScript, Tailwind CSS, MongoDB Atlas, and JWT authentication. It
provides a complete shopping experience with product discovery, search
and filtering, cart management, wishlist, checkout, order tracking,
reviews, user profiles, and an admin dashboard.

🚀 Live Demo

Live Website: Add your Render URL here

✨ Features

👤 User Features

🔐 User registration and login

🪪 JWT-based authentication

👤 User profile

🛍️ Browse products

🔎 Product search

🎯 Product filtering

↕️ Product sorting

❤️ Wishlist

🛒 Shopping cart

➕ Increase/decrease product quantity

🗑️ Remove products from cart

🧹 Clear cart

🏷️ Coupon support

🚚 Free-shipping progress

💳 Checkout flow

📦 Order placement

🧾 Order success page

📋 Order history

⭐ Product reviews

✏️ Edit reviews

🗑️ Delete reviews

📱 Responsive design

👨‍💼 Admin Features

NexCart includes a dedicated admin dashboard for managing the store.

📊 Admin dashboard

📦 Product management

➕ Add products

✏️ Edit products

🗑️ Delete products

📈 Product stock management

🛍️ Order management

🔄 Update order status

💰 Revenue overview

📊 Product and order statistics

🛠️ Tech Stack

Frontend

Next.js

React

TypeScript

Tailwind CSS

Backend

Next.js API Routes

Node.js

MongoDB Atlas

JWT Authentication

Development & Deployment

Git

GitHub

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
│   │
│   ├── cart/
│   ├── checkout/
│   ├── orders/
│   ├── order-success/
│   ├── products/
│   ├── profile/
│   ├── wishlist/
│   ├── about/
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
├── tailwind.config.*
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

NexCart uses JWT-based authentication to protect user and admin
functionality.

Authentication is used for:

User registration

User login

Protected profile access

Protected orders

Admin access

Order management

🛒 Cart & Wishlist

The cart supports:

Adding products

Removing products

Updating quantities

Clearing the cart

Cart totals

Coupon discounts

Shipping calculations

Tax calculation

Checkout navigation

The wishlist supports:

Add to wishlist

Remove from wishlist

Toggle wishlist state

Clear wishlist

Move products to cart

📦 Orders

Users can:

Place orders

View order confirmation

View order history

See order details

Track order status

View payment status

Admins can:

View customer orders

Update order status

Update payment status

View order totals

⭐ Product Reviews

Authenticated users can interact with product reviews.

Supported operations:

Add review

Edit review

Delete review

Star rating

⚙️ Installation

1. Clone the repository

git clone YOUR_GITHUB_REPOSITORY_URL

2. Enter the project

cd NexCart

3. Install dependencies

npm install

4. Create environment variables

Create:

.env.local

Add the environment variables required by your project, including your
MongoDB connection string and JWT configuration.

Never commit .env.local or production secrets to GitHub.

5. Run the development server

npm run dev

Open:

http://localhost:3000

🏭 Production Build

Create a production build:

npm run build

Start the production server:

npm start

🌐 Deployment

NexCart can be deployed as a full Next.js application on Render.

Recommended Render configuration:

Runtime: Node
Build Command: npm install && npm run build
Start Command: npm run start

Add all required environment variables in the Render dashboard.

🎨 Branding

NexCart uses a modern shopping-focused visual identity with:

Orange and yellow accents

Clean white cards

Dark navigation

Responsive layouts

NexCart favicon and branding

📱 Responsive Design

The application is designed to work across:

💻 Desktop

💻 Laptop

📱 Mobile

📱 Tablet

🔒 Security Notes

For production:

Keep environment variables private.

Never commit database credentials.

Never commit JWT secrets.

Use HTTPS in production.

Restrict admin functionality to authorized users.

Use secure production database credentials.

🚧 Future Improvements

Possible future improvements include:

💳 Online payment gateway

📧 Email order notifications

🔔 Real-time notifications

📊 Advanced analytics

🧠 AI-powered product recommendations

📍 Advanced delivery tracking

🎟️ More promotional campaigns

🧾 Invoice generation

🌙 Dark mode

📦 Advanced inventory management

👨‍💻 Developer

Rohit Prajapati

B.Tech Computer Science Engineering Student

Interested in:

Full-Stack Development

Software Development

Problem Solving

Web Development

Building Real-World Applications

📄 License

This project is developed for educational, portfolio, and demonstration
purposes.

⭐ If you like NexCart, consider giving the repository a star!
