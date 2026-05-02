# eCommerceDsFastAPIAngular

## 🚀 Key Features

### 🛒 Customer Experience

- **Browse & Discovery**: Explore music albums by bands and genres
- **Shopping Cart**: Add items, manage quantities, and proceed to checkout
- **Order Management**: View past orders and track status
- **Secure Payments**: Stripe integration for safe transactions
- **User Authentication**: Registration and login with JWT protection

### 🛡️ Administration & Management

- **Catalog Management**: Create, update, and delete genres, groups (bands), and albums
- **User Management**: Oversee registered users and roles
- **Order System**: Administer and track customer orders
- **Cart Monitoring**: View active carts and their contents
- **Email Notifications**: Automated email queue with Brevo integration

### ⚙️ System Features

- **RESTful API**: FastAPI backend with OpenAPI/Swagger documentation
- **Database Migrations**: Alembic for schema versioning
- **Background Workers**: APScheduler for email processing
- **Test Suite**: pytest with coverage reporting
- **Docker Support**: Full containerization with docker-compose
- **CORS Configuration**: Multi-origin support for development

## 🛠️ Technology Stack

### Backend (FastAPI)

- **Framework**: FastAPI >= 0.111.0
- **Database**: PostgreSQL 16 with SQLAlchemy >= 2.0.30
- **Migrations**: Alembic >= 1.13.1
- **Authentication**: python-jose (JWT), passlib[bcrypt]
- **Payments**: Stripe >= 9.10.0
- **Email**: Brevo API with APScheduler
- **Testing**: pytest + pytest-cov
- **Server**: uvicorn

### Frontend (Angular)

- **Framework**: Angular v20.1.7
- **Language**: TypeScript ~5.8.3
- **UI Libraries**: Bootstrap 5.3.3, PrimeNG 17.0.0
- **Authentication**: jwt-decode
- **Build Tool**: Angular CLI v20.1.6
- **State Management**: RxJS 7.8

### Infrastructure

- **Containerization**: Docker + Docker Compose
- **Reverse Proxy**: Nginx (frontend)
- **Database**: PostgreSQL 16 Alpine

## 📂 Project Structure

```text
eCommerceDsFastAPIAngular/
├── eCommerceDsFastAPI/          # Backend API
│   ├── app/
│   │   ├── api/endpoints/       # Route handlers (auth, carts, orders, etc.)
│   │   ├── core/                # Config and security
│   │   ├── db/                  # Database connection
│   │   ├── models/              # SQLAlchemy models
│   │   ├── schemas/             # Pydantic schemas
│   │   └── worker/              # Email background worker
│   ├── tests/                   # pytest test suite
│   ├── alembic/                 # Database migrations
│   ├── Dockerfile
│   └── requirements.txt
│
├── eCommerceDsAngular/          # Frontend application
│   ├── src/app/
│   │   ├── ecommerce/           # Core e-commerce logic
│   │   │   ├── carts/           # Cart components
│   │   │   ├── orders/          # Order components
│   │   │   ├── products/        # Product displays
│   │   │   └── services/        # API services
│   │   ├── guards/              # Route guards
│   │   └── shared/              # Shared components
│   ├── Dockerfile
│   └── nginx.conf
│
├── docker-compose.yml           # Multi-service orchestration
├── start.sh                     # Quick start script
└── package.json                 # Root npm scripts
```


## ⚙️ Getting Started

### Prerequisites

- **Docker** and **Docker Compose** (recommended)
- Or individually:
  - Python 3.11+ (backend)
  - Node.js LTS (frontend)
  - PostgreSQL 16

### Quick Start (Docker)

1. Clone the repository:
   ```bash
   git clone https://github.com/moraisLuismNet/eCommerceDsFastAPIAngular.git
   cd eCommerceDsFastAPIAngular
   ```

2. Start all services:
   ```bash
   docker compose up -d
   ```
   
   Or use the included script:
   ```bash
   ./start.sh
   ```

3. Access the application:
   - **Frontend**: http://localhost:4200
   - **Backend API**: http://localhost:5265/api
   - **Swagger Docs**: http://localhost:5265/api-docs

4. Stop services:
   ```bash
   docker compose down
   ```

### Development Commands

**Root level (npm scripts):**
```bash
npm start       # Start Docker containers
npm stop        # Stop Docker containers
npm logs        # View container logs
npm rebuild     # Rebuild and restart containers
```

### Backend

See [eCommerceDsFastAPI/README.md](./eCommerceDsFastAPI/README.md) for detailed setup instructions.

**Quick setup:**
```bash
cd eCommerceDsFastAPI
python -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 5000
```

**Environment variables:**
| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | API server port | `5000` |
| `DB_PROVIDER` | Database type | `PostgreSQL` |
| `DB_HOST` | Database host | `localhost` |
| `DB_PORT` | Database port | `5432` |
| `DB_DATABASE` | Database name | `eCommerceDs` |
| `DB_USER` | Database user | `postgres` |
| `DB_PASSWORD` | Database password | `root` |
| `JWT_KEY` | JWT secret key | `secret` |
| `STRIPE_SECRET_KEY` | Stripe API key | - |
| `EMAIL_BREVO_API_KEY` | Brevo email API key | - |

|                                                        |                                                                        |                                                           |                                                                        |
| :----------------------------------------------------: | :--------------------------------------------------------------------: | :-------------------------------------------------------: | :--------------------------------------------------------------------: |
| <kbd><img src="eCommerceDsFastAPI/img/01.png" width="90%" height="90%" alt="eCommerceDsFastAPI_01"></kbd> | <kbd><img src="eCommerceDsFastAPI/img/02.png" width="90%" height="90%" alt="eCommerceDsFastAPI_02"></kbd> | <kbd><img src="eCommerceDsFastAPI/img/03.png" width="90%" height="90%" alt="eCommerceDsFastAPI_03"></kbd> | <kbd><img src="eCommerceDsFastAPI/img/04.png" width="90%" height="90%" alt="eCommerceDsFastAPI_04"></kbd> |

### Frontend 

|                                                       |                                                           |                                                              |
| :---------------------------------------------------: | :-------------------------------------------------------: | :----------------------------------------------------------: |
| <kbd><img src="eCommerceDsAngular/img/01.png" width="60%" height="90%" alt="eCommerceDsAngular_01"></kbd> | <kbd><img src="eCommerceDsAngular/img/02.png" width="60%" height="90%" alt="eCommerceDsAngular_02"></kbd> | <kbd><img src="eCommerceDsAngular/img/03.png" width="90%" height="90%" alt="eCommerceDsAngular_03"></kbd> |
| <kbd><img src="eCommerceDsAngular/img/04.png" width="80%" height="90%" alt="eCommerceDsAngular_04"></kbd> | <kbd><img src="eCommerceDsAngular/img/05.png" width="60%" height="90%" alt="eCommerceDsAngular_05"></kbd> | <kbd><img src="eCommerceDsAngular/img/06.png" width="90%" height="90%" alt="eCommerceDsAngular_06"></kbd> |
| <kbd><img src="eCommerceDsAngular/img/07.png" width="90%" height="90%" alt="eCommerceDsAngular_07"></kbd> | <kbd><img src="eCommerceDsAngular/img/08.png" width="60%" height="90%" alt="eCommerceDsAngular_08"></kbd> | <kbd><img src="eCommerceDsAngular/img/09.png" width="90%" height="90%" alt="eCommerceDsAngular_09"></kbd> |
| <kbd><img src="eCommerceDsAngular/img/10.png" width="90%" height="90%" alt="eCommerceDsAngular_10"></kbd> | <kbd><img src="eCommerceDsAngular/img/11.png" width="90%" height="90%" alt="eCommerceDsAngular_11"></kbd> | <kbd><img src="eCommerceDsAngular/img/12.png" width="60%" height="90%" alt="eCommerceDsAngular_12"></kbd> |
| <kbd><img src="eCommerceDsAngular/img/13.png" width="90%" height="90%" alt="eCommerceDsAngular_13"></kbd> | <kbd><img src="eCommerceDsAngular/img/14.png" width="90%" height="90%" alt="eCommerceDsAngular_14"></kbd> | <kbd><img src="eCommerceDsAngular/img/15.png" width="60%" height="90%" alt="eCommerceDsAngular_15"></kbd> | 
| <kbd><img src="eCommerceDsAngular/img/16.png" width="90%" height="90%" alt="eCommerceDsAngular_16"></kbd> | <kbd><img src="eCommerceDsAngular/img/17.png" width="90%" height="90%" alt="eCommerceDsAngular_17"></kbd> | 

---

## 🔗 Links

- [Frontend Documentation](./eCommerceDsAngular/README.md)
- [Backend Documentation](./eCommerceDsFastAPI/README.md)
- [DeepWiki Project Page](https://deepwiki.com/moraisLuismNet/eCommerceDsFastAPIAngular)

---

Developed by [moraisLuismNet](https://github.com/moraisLuismNet)
