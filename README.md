# Inventory & Order Management System

A full-stack production-ready application for managing products, customers, orders, and inventory tracking.

Built for the **Ethara Software Engineer Technical Assessment**.

## Live URLs

| Service | URL |
|---------|-----|
| Frontend | https://inventory-order-management-rust.vercel.app |
| Backend API | https://inventory-backend-bmll.onrender.com |
| API Docs | https://inventory-backend-bmll.onrender.com/docs |
| GitHub | https://github.com/vanshxbansal/inventory-order-management |
| Docker Hub | https://hub.docker.com/r/vanshxbansal1/inventory-backend |

## Tech Stack

| Layer | Technology |
|-------|------------|
| Backend | Python, FastAPI, SQLAlchemy |
| Frontend | React (Vite), React Router |
| Database | PostgreSQL |
| Containerization | Docker, Docker Compose |
| Backend Hosting | Render / Railway / Fly.io |
| Frontend Hosting | Vercel / Netlify |

## Features

### Product Management
- Create, read, update, delete products
- Unique SKU validation
- Stock quantity tracking with low-stock alerts

### Customer Management
- Create, read, delete customers
- Unique email validation

### Order Management
- Create multi-item orders
- Automatic total calculation
- Inventory validation before order placement
- Automatic stock reduction on order creation
- Order cancellation restores stock

### Dashboard
- Total products, customers, and orders
- Low stock products list (≤ 10 units)

## Project Structure

```
Ethara/
├── backend/                 # FastAPI application
│   ├── app/
│   │   ├── main.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   ├── database.py
│   │   ├── config.py
│   │   └── routers/
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/                # React application
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   └── pages/
│   ├── Dockerfile
│   └── vercel.json
├── docker-compose.yml
├── render.yaml              # Render Blueprint
├── railway.toml
├── fly.toml
└── netlify.toml
```

## API Endpoints

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/products` | Create product |
| GET | `/products` | List all products |
| GET | `/products/{id}` | Get product by ID |
| PUT | `/products/{id}` | Update product |
| DELETE | `/products/{id}` | Delete product |

### Customers
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/customers` | Create customer |
| GET | `/customers` | List all customers |
| GET | `/customers/{id}` | Get customer by ID |
| DELETE | `/customers/{id}` | Delete customer |

### Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/orders` | Create order |
| GET | `/orders` | List all orders |
| GET | `/orders/{id}` | Get order details |
| DELETE | `/orders/{id}` | Cancel order (restores stock) |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/dashboard/summary` | Summary statistics |

## Business Rules

- Product SKU must be unique
- Customer email must be unique
- Product quantity cannot be negative
- Orders blocked when inventory is insufficient
- Stock automatically reduced when orders are placed
- Order total calculated by backend
- Proper HTTP status codes and error handling

## Local Development

### Prerequisites
- Docker & Docker Compose
- Node.js 20+ (optional, for frontend dev without Docker)
- Python 3.12+ (optional, for backend dev without Docker)

### Run with Docker Compose (recommended)

```bash
cp .env.example .env
docker compose up --build
```

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000 |
| API Docs | http://localhost:8000/docs |

### Run backend only (local Python)

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# Start PostgreSQL locally and update DATABASE_URL
uvicorn app.main:app --reload --port 8000
```

### Run frontend only (local Node)

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

## Environment Variables

### Backend
| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:pass@host:5432/db` |
| `CORS_ORIGINS` | Allowed frontend origins (comma-separated) | `https://app.vercel.app` |

### Frontend
| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API base URL (set at build time) | `https://api.onrender.com` |

See `.env.example` and `.env.production.example` for full templates.

## Deployment

### 1. GitHub

```bash
git init
git add .
git commit -m "Initial commit: Inventory & Order Management System"
gh repo create inventory-order-management --public --source=. --push
```

### 2. Backend on Render

1. Go to [render.com](https://render.com) → **New** → **Blueprint**
2. Connect your GitHub repository
3. Render reads `render.yaml` and creates backend + PostgreSQL
4. Set `CORS_ORIGINS` to your frontend URL in the backend service environment
5. Copy the backend URL (e.g. `https://inventory-backend-xxxx.onrender.com`)

### 3. Frontend on Vercel

1. Go to [vercel.com](https://vercel.com) → **Add New Project**
2. Import the GitHub repository
3. Set **Root Directory** to `frontend`
4. Add environment variable: `VITE_API_URL=https://your-backend.onrender.com`
5. Deploy and copy the frontend URL

Or via CLI:

```bash
cd frontend
npx vercel --prod
# Set VITE_API_URL when prompted or in Vercel dashboard
```

### 4. Docker Hub

```bash
docker login
./scripts/push-docker-image.sh YOUR_USERNAME/inventory-backend:latest
```

Or use the GitHub Actions workflow (`.github/workflows/docker-publish.yml`) with these repository secrets:
- `DOCKERHUB_USERNAME`
- `DOCKERHUB_TOKEN`

### 5. Update CORS

After frontend is live, update backend `CORS_ORIGINS` on Render to match your Vercel URL, then redeploy.

## Assessment Submission Checklist

- [ ] GitHub repository link (frontend + backend)
- [ ] Backend Docker Hub image link
- [ ] Live frontend URL
- [ ] Live backend API URL
- [ ] Create product → customer → order flow works end-to-end
- [ ] Insufficient stock blocks order creation
- [ ] `docker compose up --build` runs locally

## License

MIT
