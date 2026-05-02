# eCommerceDsFastAPI

REST API for a music records eCommerce platform built with FastAPI, SQLAlchemy, and PostgreSQL.

## 🚀 Key Features

- JWT authentication (`register` and `login`)
- Catalog management: music genres, groups, and records
- User and role management (`User` / `Admin`)
- Cart and cart-details per user
- Order creation from cart
- Stripe payment integration
- Email queue and background worker (Brevo)
- Test suite with `pytest` and coverage

## 🛠️ Tech Stack

- `FastAPI`
- `SQLAlchemy`
- `PostgreSQL` (`psycopg2`)
- `Pydantic v2` + `pydantic-settings`
- `python-jose` (JWT)
- `passlib[bcrypt]`
- `Stripe`
- `APScheduler` + `httpx` (worker de emails)
- `pytest` + `pytest-cov`
- `Alembic` (migrations)

## 📂 Project Structure

```text
├── app/
│   ├── api/
│   │   ├── endpoints/
│   │   │    ├── auth.py
│   │   │    ├── cart_details.py
│   │   │    ├── carts.py
│   │   │    ├── email_queue.py
│   │   │    ├── groups.py
│   │   │    ├── music_genres.py
│   │   │    ├── orders.py
│   │   │    ├── payment.py
│   │   │    ├── records.py
│   │   │    └── users.py
│   │   ├── api.py
│   │   └── deps.py
│   ├── core/
│   │   ├── config.py
│   │   └── security.py
│   ├── db/
│   │   └── database.py
│   ├── models/
│   │   ├── __init__.py
│   │   ├── cart.py
│   │   ├── cart_detail.py
│   │   ├── email_queue.py
│   │   ├── group.py
│   │   ├── music_genre.py
│   │   ├── order.py
│   │   ├── order_detail.py
│   │   ├── record.py
│   │   └── user.py
│   ├── schemas/
│   │   ├── __init__.py 
│   │   ├── cart.py
│   │   ├── group.py
│   │   ├── music_genre.py
│   │   ├── order.py
│   │   ├── record.py
│   │   ├── token.py
│   │   └── user.py
│   └── worker/
│        └── email_worker.py
├── tests/
│   ├── conftest.py
│   ├── test_auth.py
│   ├── test_catalog.py
│   ├── test_email_queue.py
│   ├── test_payment.py
│   └── test_users_carts_orders.py
├── .env
├── main.py
├── requirements.txt
└── pytest.ini

```

## ⚙️ Setup & Installation

### Prerequisites

- Python 3.11+ (recommended)
- Running PostgreSQL instance
- `pip`

### 1) Clone and install dependencies

```bash
git clone <URL_DEL_REPOSITORIO>
cd eCommerceDsFastAPI
python -m venv .venv
```

On Windows:

```bash
.venv\Scripts\activate
```

On Linux/macOS:

```bash
source .venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 2) Environment variables (`.env`)

Create a `.env` file in the project root with values like:

```env
PORT=5000
CORS_ORIGINS=http://localhost:3000,http://localhost:3001
JWT_KEY=secret

DB_PROVIDER=PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_DATABASE=eCommerceDs
DB_USER=postgres
DB_PASSWORD=root

SWAGGER_TITLE=eCommerceDsFastAPI API

EMAIL_FROM_EMAIL=your_email@domain.com
EMAIL_FROM_NAME=eCommerceDs
EMAIL_BREVO_API_KEY=
EMAIL_ADMIN_EMAIL=admin@dominio.com

STRIPE_SECRET_KEY=
STRIPE_PUBLISHABLE_KEY=
STRIPE_SUCCESS_URL=http://localhost:3000/payment/success
STRIPE_CANCEL_URL=http://localhost:3000/payment/cancel
```

## ▶️ Run the Application

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 5000
```

The API will be available at:

- Base URL: `http://localhost:5000/api`
- Swagger UI: `http://localhost:5000/api-docs`
- OpenAPI JSON: `http://localhost:5000/swagger.json`

## 📖 Main Endpoints

All endpoints are under the `/api` prefix:

- `Auth`: `/auth`
- `Users`: `/users`
- `Records`: `/records`
- `Groups`: `/groups`
- `Music Genres`: `/music-genres`
- `Carts`: `/carts`
- `Cart Details`: `/cart-details`
- `Orders`: `/orders`
- `Payment`: `/Payment`
- `Email Queue`: `/EmailQueue`

## 🗄️ Database and Migrations

The project uses SQLAlchemy for models and Alembic for migrations.

Useful commands:

```bash
alembic revision -m "descripcion_cambio"
alembic upgrade head
```

If you are starting locally and do not have migrations yet, you can generate an initial one:

```bash
alembic revision --autogenerate -m "init schema"
alembic upgrade head
```

## 📧 Email Worker

When the app starts, a scheduler processes the email queue every 30 seconds.

- If `EMAIL_BREVO_API_KEY` is empty, emails are marked as sent in local development.
- With a valid API key, emails are sent through Brevo.

## 🧪 Testing

The project uses `pytest` with in-memory SQLite for fast, isolated test runs.

### Test Structure

- `tests/conftest.py`: DB, client, and auth fixtures
- `tests/test_auth.py`: registration and login
- `tests/test_catalog.py`: genres, groups, and records
- `tests/test_users_carts_orders.py`: users, cart, orders, and payment
- `tests/test_payment.py`: payment integration
- `tests/test_email_queue.py`: email queue

### Running Tests

Run all tests:

```bash
pytest
```

Run a specific test:

```bash
pytest tests/test_users_carts_orders.py::test_orders_and_payment -v -s
```

Coverage:

```bash
pytest --cov=app --cov-report=html --cov-report=term-missing
```

Pytest configuration is in `pytest.ini`.

## 🖼️ Screenshots and Diagram

|                                                                                        |                                                                                        |                                                                                        |
| :------------------------------------------------------------------------------------: | :------------------------------------------------------------------------------------: | :------------------------------------------------------------------------------------: |
| <kbd><img src="img/01.png" width="60%" height="90%" alt="API docs 01"></kbd> | <kbd><img src="img/02.png" width="60%" height="90%" alt="API docs 02"></kbd> | <kbd><img src="img/03.png" width="60%" height="90%" alt="API docs 03"></kbd> |
| <kbd><img src="img/04.png" width="60%" height="90%" alt="API docs 04"></kbd> |

<kbd>
  <img src="img/DB.png" width="50%" alt="Database schema diagram">
</kbd>

## 🔗 Reference

[DeepWiki moraisLuismNet/eCommerceDsFastAPI](https://deepwiki.com/moraisLuismNet/eCommerceDsFastAPI)
