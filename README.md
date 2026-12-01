# 🍽️ CRAVORA
### Discover. Order. Enjoy.

**CRAVORA** is a modern, full-stack food delivery platform designed to connect customers with restaurants and delivery riders through a simple, convenient, and intuitive digital experience.

The platform aims to provide an integrated ecosystem for food discovery, online ordering, restaurant management, delivery coordination, and administration.

---

## 🌟 Project Overview

CRAVORA is being developed as a scalable food delivery and restaurant management platform.

It is designed around four main user roles:

- **Customer:** Discover restaurants, explore menus, place orders, and track deliveries.
- **Restaurant Owner:** Manage restaurant information, food menus, and incoming orders.
- **Delivery Rider:** Manage assigned deliveries and update delivery progress.
- **Super Admin:** Manage platform users, restaurants, orders, and system operations.

The goal is to create a reliable, responsive, and user-friendly platform with a modern interface and a structured backend architecture.

## ✨ Key Features

### 👤 Customer Platform
- User registration and authentication.
- Browse restaurants and food categories.
- Search and explore restaurant menus.
- Add food items to shopping carts.
- Manage cart quantities.
- Checkout and order placement.
- Cash on Delivery payment option.
- Order history and order details.
- Order status tracking.
- Restaurant reviews and ratings.
- Customer profile management.

### 🏪 Restaurant Management
- Restaurant owner dashboard.
- Restaurant profile management.
- Food category management.
- Menu and food item management.
- Incoming order management.
- Order preparation status updates.
- Sales overview.

### 🛵 Delivery Management
- Delivery rider dashboard.
- Assigned delivery management.
- Delivery status updates.
- Delivery history.
- Rider profile management.

### 🛡️ Administration
- Super Admin dashboard.
- User management.
- Restaurant management.
- Rider management.
- Order management.
- Food category management.
- Platform reports.
- System administration.

## 🎨 User Interface

CRAVORA follows a premium, modern food delivery design approach.

Design principles:
- Clean and minimal layouts.
- Responsive design for desktop, tablet, and mobile.
- Attractive restaurant and food presentation.
- Consistent typography using Google Fonts.
- Reusable UI components.
- Smooth and subtle interactions.
- Accessible forms and navigation.

### Brand Colors

| Color | Hex |
|---|---|
| Primary Orange | `#F97316` |
| Deep Navy | `#111827` |
| Background | `#FAFAF9` |
| White | `#FFFFFF` |
| Secondary Text | `#78716C` |

### Typography
- Plus Jakarta Sans
- Inter

## 🧰 Technology Stack

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Axios
- Lucide React
- React Hook Form
- Zod

### Backend
- Node.js
- Express.js
- TypeScript
- Prisma ORM
- REST API

### Database
- PostgreSQL

### Development Tools
- Visual Studio Code
- Git
- GitHub
- Google AI Studio

## 🏗️ Project Architecture

The project follows a modular full-stack architecture.

```text
CRAVORA/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   ├── layout/
│   │   │   ├── navigation/
│   │   │   ├── customer/
│   │   │   ├── restaurant/
│   │   │   ├── rider/
│   │   │   └── admin/
│   │   ├── pages/
│   │   │   ├── public/
│   │   │   ├── auth/
│   │   │   ├── customer/
│   │   │   ├── restaurant/
│   │   │   ├── rider/
│   │   │   └── admin/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── contexts/
│   │   ├── hooks/
│   │   ├── types/
│   │   ├── utils/
│   │   ├── constants/
│   │   ├── styles/
│   │   ├── App.tsx
│   │   └── main.tsx
│   └── package.json
│
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   ├── src/
│   ├── tests/
│   ├── uploads/
│   ├── .env.example
│   └── package.json
│
├── database/
│   └── documentation/
│
├── .gitignore
└── README.md
```

*Note: The structure represents the planned project architecture. Actual files may differ as development progresses.*

## 🗄️ Database Design

CRAVORA uses PostgreSQL with Prisma ORM.

The planned database entities include:

| Model | Description |
|---|---|
| User | User accounts and roles |
| CustomerProfile | Customer information |
| Restaurant | Restaurant details |
| RestaurantAddress | Restaurant locations |
| MenuItem | Restaurant food items |
| FoodCategory | Food categories |
| Cart | Customer shopping carts |
| CartItem | Cart products |
| Order | Customer orders |
| OrderItem | Ordered food items |
| OrderStatusHistory | Order status records |
| Delivery | Delivery assignments |
| Payment | Payment records |
| Review | Restaurant reviews |
| Notification | User notifications |
| RefreshToken | Authentication session tokens |
| PasswordResetToken | Password reset records |

## ⚙️ Installation and Setup

### Prerequisites

Install the following tools:

- Node.js
- npm
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/CRAVORA.git
```

```bash
cd CRAVORA
```

### 2. Frontend Setup

```bash
cd frontend
npm install
```

Create a `.env` file based on `.env.example`.

Example:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Start the frontend development server:

```bash
npm run dev
```

### 3. Backend Setup

Open another terminal:

```bash
cd backend
npm install
```

Create a `.env` file:

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/cravora_db?schema=public"

PORT=5000
NODE_ENV=development
```

Replace the database credentials with your local PostgreSQL configuration.

### 4. Database Setup

Create a PostgreSQL database named:

```sql
CREATE DATABASE cravora_db;
```

After the Prisma schema and migrations are finalized, run:

```bash
npx prisma generate
```

Apply the approved database migrations:

```bash
npx prisma migrate dev
```

### 5. Run the Backend

Use the development script configured in `backend/package.json`.

```bash
npm run dev
```

*Important: These instructions assume the corresponding scripts and configuration have been implemented. Verify the actual package scripts before running.*

## 🔐 Security Considerations

Security is an important part of CRAVORA's architecture.

Planned security measures include:

- Password hashing.
- JWT-based authentication.
- Refresh token management.
- Role-based access control.
- Input validation.
- Secure environment variable management.
- Protected backend routes.
- Database relationship validation.
- Secure error handling.

Frontend route protection is not a replacement for backend authorization.

## 🗺️ Development Roadmap

- [x] Project identity and initial architecture planning.
- [x] Initial frontend and backend project structure.
- [x] Initial PostgreSQL and Prisma database design.
- [ ] Final database schema review.
- [ ] Frontend UI implementation.
- [ ] Customer authentication.
- [ ] Backend API development.
- [ ] Restaurant management.
- [ ] Shopping cart and checkout.
- [ ] Order management.
- [ ] Delivery management.
- [ ] Admin dashboard.
- [ ] Frontend and backend integration.
- [ ] Testing and security review.
- [ ] Production deployment.

## 🧪 Testing

Testing will cover:

- Frontend component behavior.
- Authentication and authorization.
- API request validation.
- Database relationships.
- Order creation and processing.
- Cart calculations.
- Delivery status updates.
- Responsive user interfaces.

## 📸 Screenshots

Screenshots of the application will be added here as the interface development progresses.

```text
screenshots/
├── home.png
├── restaurants.png
├── restaurant-details.png
├── customer-dashboard.png
├── restaurant-dashboard.png
└── admin-dashboard.png
```

## 🤝 Contributing

Contributions, suggestions, and improvements are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Commit your changes.
4. Push the branch.
5. Open a Pull Request.

## 📄 License

The project's license has not yet been finalized.

A license will be added when the project is ready for public distribution.

## 👨‍💻 Author

**Tsega Zeab**

Computer Science Student | Full-Stack Web Developer

- GitHub: [@tsegazeab86](https://github.com/tsegazeab86)

---

<div align="center">

### 🍽️ CRAVORA

**Discover. Order. Enjoy.**

*Bringing restaurants and customers closer through technology.*

</div>
