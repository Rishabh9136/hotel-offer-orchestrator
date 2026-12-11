# Hotel Offer Orchestrator

A Node.js and TypeScript application that fetches hotel offers from multiple suppliers, combines and deduplicates the results using Temporal workflows, selects the cheapest offer, stores the results in Redis, and supports price filtering.

## Tech Stack

- **Node.js & TypeScript** – Application development
- **Express.js** – REST API
- **Temporal** – Workflow orchestration and parallel supplier execution
- **Redis** – Hotel result storage and price filtering
- **Docker & Docker Compose** – Containerization and service management

## Architecture

The application consists of four services:

1. **Express API:** Receives hotel search requests and returns results.
2. **Temporal Server:** Manages workflow execution.
3. **Temporal Worker:** Executes supplier activities, combines results, removes duplicates, and selects the cheapest offers.
4. **Redis:** Stores deduplicated hotel results and performs price filtering using a Lua script.

### Workflow

1. Client sends a hotel search request to the Express API.
2. Express starts a Temporal workflow.
3. Temporal calls Supplier A and Supplier B in parallel.
4. Supplier responses are combined.
5. Duplicate hotels are identified by hotel name.
6. The cheapest offer is retained for each hotel.
7. Final results are saved in Redis.
8. Redis applies the requested minimum and maximum price filters.
9. Express returns the filtered hotel results.

## Project Structure

```text
hotel-offer-orchestrator/
│
├── src/
│   ├── redis/
│   │   ├── client.ts
│   │   └── hotelRepository.ts
│   │
│   ├── suppliers/
│   │   ├── supplierA.ts
│   │   └── supplierB.ts
│   │
│   ├── temporal/
│   │   ├── activities.ts
│   │   ├── client.ts
│   │   ├── hotelWorkflow.ts
│   │   └── worker.ts
│   │
│   ├── types/
│   │   └── hotel.ts
│   │
│   └── server.ts
│
├── postman/
│   └── Hotel Offer Orchestrator.postman_collection.json
│
├── Dockerfile
├── docker-compose.yml
├── .dockerignore
├── package.json
├── package-lock.json
├── tsconfig.json
└── README.md
```

## Prerequisites

- Docker Desktop
- Git
- Node.js (for local development)

## Run the Application Using Docker

Clone the repository:

```bash
git clone https://github.com/Rishabh9136/hotel-offer-orchestrator.git
cd hotel-offer-orchestrator
```

Build and start all services:

```bash
docker compose up -d --build
```

Check running containers:

```bash
docker compose ps
```

The application starts the following services:

| Service | Port |
|---|---:|
| Express API | 3000 |
| Temporal Server | 7233 |
| Temporal Dashboard | 8233 |
| Redis | 6379 |

## API Endpoints

### 1. Health Check

```http
GET /health
```

### 2. Get Supplier A Hotels

```http
GET /supplierA/hotels?city=delhi
```

### 3. Get Supplier B Hotels

```http
GET /supplierB/hotels?city=delhi
```

### 4. Get All Deduplicated Hotels

```http
GET /api/hotels?city=delhi
```

### 5. Filter Hotels by Price Range

```http
GET /api/hotels?city=delhi&minPrice=9000&maxPrice=15000
```

### 6. Filter Using Minimum Price

```http
GET /api/hotels?city=delhi&minPrice=12000
```

### 7. Filter Using Maximum Price

```http
GET /api/hotels?city=delhi&maxPrice=11000
```

## Deduplication Logic

Hotels are compared using their names.

- If both suppliers offer the same hotel, the lower-priced offer is selected.
- If only one supplier offers a hotel, that offer is retained.
- Hotel names are normalized before comparison to avoid case and whitespace differences.

## Redis Storage

Deduplicated hotel results are stored using city-based Redis keys.

Example:

```text
hotels:delhi
```

Price filtering is performed inside Redis using a Lua script, rather than filtering the complete result set in the Express application.

## Useful Docker Commands

View running services:

```bash
docker compose ps
```

View application and worker logs:

```bash
docker compose logs app worker
```

Stop all services:

```bash
docker compose down
```

Restart all services:

```bash
docker compose up -d
```

## Postman Collection

Import the collection available at:

```text
postman/Hotel Offer Orchestrator.postman_collection.json
```

It includes health checks, supplier APIs, hotel search, price filtering, and validation requests.

## Future Improvements

- Add supplier timeout and retry policies.
- Add Redis caching with a configurable expiration time.
- Add supplier health monitoring.
- Add automated unit and integration tests.
- Add persistent storage for production deployments.
