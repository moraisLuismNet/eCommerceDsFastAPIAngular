# eCommerceDsAngular

**eCommerceDsAngular** is a modern e-commerce application built with **Angular (v20.1.2)**. It provides a seamless platform for users to browse and purchase music albums while offering powerful tools for administrators to manage inventory and orders.

The application leverages **Bootstrap 5** and **PrimeNG** for a responsive and polished UI, with **JWT** for secure authentication.

---

## 🚀 Key Features

### 👤 For General Users

- **Browse & Discovery**: Explore albums by bands and music genres.
- **Shopping Cart**: Add items, manage quantities, and proceed to checkout.
- **Order Management**: View past orders and status.
- **Secure Access**: User registration and login protected by JWT.

### 🛡️ For Administrators

- **Catalog Management**: Create, update, and delete Genres, Groups (Bands), and Albums.
- **User Management**: Oversee registered users.
- **Order System**: Administer and track customer orders.
- **Cart Monitoring**: View active carts and their contents.

---

## 🛠️ Technology Stack

- **Framework**: [Angular](https://angular.io/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Bootstrap 5](https://getbootstrap.com/), [PrimeNG](https://primeng.org/)
- **Authentication**: JSON Web Tokens (JWT)
- **Image Hosting**: [Imgur](https://imgur.com) (No local storage for images)

---

## 📂 Project Structure

```text
eCommerceDsAngular/
├───app/
│   ├───ecommerce/          # Core E-commerce Logic
│   │   ├───carts/          # Cart Components
│   │   ├───orders/         # Order Components
│   │   ├───products/       # Product Displays
│   │   └───services/       # API Services (Cart, Order, Users, etc.)
│   ├───guards/             # Route Guards (Auth)
│   ├───shared/             # Shared Components (Navbar, Login, Register)
│   └───app.routes.ts       # Application Routing
├───environments/           # Environment Configurations
└───assets/                 # Static Assets
```

_(Full structure available in source)_

---

## ⚙️ Setup & Installation

### Prerequisites

- **Node.js** (Latest LTS recommended)
- **Angular CLI**: Install via `npm install -g @angular/cli`

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/moraisLuismNet/eCommerceDsAngular.git
   ```
2. Navigate to the project directory:
   ```bash
   cd eCommerceDsAngular
   ```
3. Install dependencies:
   ```bash
   npm install
   ```

### Configuration

Update the environment file `src/environments/environment.ts` with your API URL:

```typescript
export const environment = {
  urlAPI: "https://localhost:7190/api/", // Update with your backend URL
};
```

---

## ▶️ Running the Application

### Development Server

Run `ng serve` for a dev server. Navigate to `http://localhost:4200/`. The app will check for file changes and reload automatically.

```bash
ng serve
```

### Build

Run `ng build` to build the project. The build artifacts will be stored in the `dist/` directory.

```bash
ng build
```

---

## 📸 Screenshots

| | | |
| :---: | :---: | :---: |
| <kbd><img src="img/01.png" width="60%" height="90%" alt="eCommerceDsAngular_01"></kbd> | <kbd><img src="img/02.png" width="60%" height="90%" alt="eCommerceDsAngular_02"></kbd> | <kbd><img src="img/03.png" width="90%" height="90%" alt="eCommerceDsAngular_03"></kbd> |
| <kbd><img src="img/04.png" width="80%" height="90%" alt="eCommerceDsAngular_04"></kbd> | <kbd><img src="img/05.png" width="60%" height="90%" alt="eCommerceDsAngular_05"></kbd> | <kbd><img src="img/06.png" width="90%" height="90%" alt="eCommerceDsAngular_06"></kbd> |
| <kbd><img src="img/07.png" width="90%" height="90%" alt="eCommerceDsAngular_07"></kbd> | <kbd><img src="img/08.png" width="60%" height="90%" alt="eCommerceDsAngular_08"></kbd> | <kbd><img src="img/09.png" width="90%" height="90%" alt="eCommerceDsAngular_09"></kbd> |
| <kbd><img src="img/10.png" width="90%" height="90%" alt="eCommerceDsAngular_10"></kbd> | <kbd><img src="img/11.png" width="90%" height="90%" alt="eCommerceDsAngular_11"></kbd> | <kbd><img src="img/12.png" width="60%" height="90%" alt="eCommerceDsAngular_12"></kbd> |
| <kbd><img src="img/13.png" width="90%" height="90%" alt="eCommerceDsAngular_13"></kbd> | <kbd><img src="img/14.png" width="90%" height="90%" alt="eCommerceDsAngular_14"></kbd> | <kbd><img src="img/15.png" width="60%" height="90%" alt="eCommerceDsAngular_15"></kbd> | 
| <kbd><img src="img/16.png" width="90%" height="90%" alt="eCommerceDsAngular_16"></kbd> | <kbd><img src="img/17.png" width="90%" height="90%" alt="eCommerceDsAngular_17"></kbd> | 




[DeepWiki moraisLuismNet/eCommerceDsAngular](https://deepwiki.com/moraisLuismNet/eCommerceDsAngular)

