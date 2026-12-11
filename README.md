# PAC — PoliceIT Analytics Core

### AI-Powered Crime Intelligence & Investigation Support Platform

PAC (PoliceIT Analytics Core) is a full-stack crime intelligence and investigation support platform designed to transform conventional crime records into actionable intelligence.

The platform combines Artificial Intelligence, Machine Learning, Natural Language Processing, Geospatial Analytics, and Graph Intelligence to help identify behavioural similarities between crimes, discover criminal networks, analyze geographical crime patterns, and support evidence-driven investigations.

Developed as part of the **Karnataka State Police Datathon 2026**.

---

## 🏆 Recognition

**Karnataka State Police Datathon 2026**

Successfully participated and submitted an innovative technology solution focused on leveraging data-driven intelligence for crime analysis and investigation support.

---

## 🎯 Problem Statement

Traditional crime investigation systems primarily store and retrieve information through structured records and keyword-based searches.

However, crimes involving similar modus operandi (MO) may be recorded using different descriptions, making it difficult to identify behavioural connections across multiple cases.

PAC addresses this challenge by introducing an intelligence layer that connects crime records through behavioural patterns, semantic similarity, geographical relationships, and criminal association networks.

---

## 💡 Key Features

### 1. Crime DNA & Hybrid Similarity Search
- Converts crime descriptions into semantic embeddings.
- Identifies behaviourally similar crimes beyond keyword matching.
- Combines vector similarity, PostgreSQL full-text search, and structured MO feature matching.
- Provides explainable similarity results.

### 2. Criminal Network Intelligence
- Models relationships between criminals, crimes, gangs, victims, and police stations.
- Uses graph-based relationship analysis.
- Supports co-offending analysis and network exploration.

### 3. Geospatial Crime Intelligence
- Identifies geographical crime hotspots using PostGIS.
- Applies DBSCAN-based spatial clustering.
- Analyzes chronological crime trends.
- Generates patrol-window recommendations.

### 4. Behavioural Intelligence
- Builds behavioural profiles using structured crime patterns.
- Analyzes recurring modus operandi.
- Identifies behavioural connections across crime records.

### 5. Predictive Intelligence
- Provides rule-based risk and threat scoring.
- Supports hotspot and gang-related intelligence analysis.
- Combines behavioural, geographical, and network information.

### 6. AI Investigation Assistant
- Natural-language interaction with crime intelligence modules.
- Intent classification and selective evidence retrieval.
- Grounded responses using available investigation data.
- Hallucination validation and structured investigation report generation.

### 7. Secure Access & Audit
- JWT-based authentication.
- Role-Based Access Control (RBAC).
- Officer, Analyst, Supervisor, and Admin roles.
- Audit logging for accountability.

### 8. CCTNS Integration Foundation
- CCTNS data ingestion pipeline.
- Bilingual Kannada and English ingestion support.
- Structured data processing and synchronization foundation.

---

## 🏗️ System Architecture

PAC follows a multi-service architecture with independently organized backend, machine learning, database, graph intelligence, and frontend components.

```text
                 Investigation Dashboard
                          |
                    Next.js Frontend
                          |
                     API / BFF
                          |
                 FastAPI Core Backend
                          |
          +---------------+----------------+
          |               |                |
      PostgreSQL        Neo4j            Redis
      + PostGIS       Graph DB         Cache / Queue
      + pgvector
          |               |                |
          +---------------+----------------+
                          |
                  Intelligence Services
                          |
          +---------------+----------------+
          |               |                |
       Crime DNA      Geo Analytics    Behaviour &
       Similarity     & Hotspots       Predictions
          |
      ML Engine
   Sentence Transformers
          |
     AI Assistant
   Gemini / Ollama
```

---

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Backend | Python, FastAPI |
| Frontend | Next.js, React 19, TypeScript |
| UI | Tailwind CSS v4 |
| Database | PostgreSQL 16 |
| Spatial Analytics | PostGIS |
| Vector Database | pgvector |
| Graph Database | Neo4j 5 |
| Caching | Redis 7 |
| Background Processing | Celery |
| Machine Learning | Sentence Transformers, scikit-learn |
| Embeddings | all-MiniLM-L6-v2 |
| AI Integration | Google Gemini, Ollama |
| ORM | SQLAlchemy 2.0 |
| Database Migrations | Alembic |
| Authentication | JWT, RBAC |
| Infrastructure | Docker, Docker Compose |
| Maps | MapLibre GL |

---

## 📂 Project Structure

```text
PAC/
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── v1/
│   │   │       └── routers/
│   │   ├── core/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── repositories/
│   │   ├── services/
│   │   ├── dependencies.py
│   │   ├── graph_db.py
│   │   └── main.py
│   │
│   ├── alembic/
│   └── scripts/
│
├── mlengine/
│   └── app/
│       └── main.py
│
├── frontend/
│   ├── app/
│   ├── components/
│   ├── modules/
│   ├── lib/
│   └── types/
│
├── docker/
│   ├── Dockerfile.postgres
│   └── init_db.sql
│
├── docs/
│
├── docker-compose.yml
│
└── README.md
```

---

## 🔍 Core Intelligence Workflow

### Crime DNA Generation

```text
Crime Record
     |
     v
Modus Operandi Extraction
     |
     v
Behavioural Feature Structuring
     |
     v
Sentence Transformer
     |
     v
384-Dimensional Embedding
     |
     v
PostgreSQL + pgvector
     |
     v
Hybrid Similarity Search
     |
     v
Related Crime Identification
```

The system combines semantic understanding with structured features and full-text search to identify potentially related crime records.

### Criminal Network Analysis

```text
Criminal Records
      |
      v
Relationship Extraction
      |
      v
Neo4j Graph Database
      |
      v
Graph Traversal
      |
      v
Network Intelligence
```

---

## ⚙️ Backend API Modules

The FastAPI backend exposes versioned REST APIs.

| Module | Endpoint | Functionality |
|---|---|---|
| Authentication | `/api/v1/auth` | Authentication and user management |
| Crimes | `/api/v1/crimes` | Crime record management |
| Criminals | `/api/v1/criminals` | Criminal profiles |
| Similarity | `/api/v1/similarity` | Hybrid crime similarity |
| Behaviour | `/api/v1/behavior` | Behavioural profiling |
| Graph | `/api/v1/graph` | Criminal network intelligence |
| Geo | `/api/v1/geo` | Geospatial crime analytics |
| Predictions | `/api/v1/predictions` | Risk and threat scoring |
| Assistant | `/api/v1/assistant` | AI investigation assistant |
| Audit | `/api/v1/audit` | Audit trail |
| CCTNS | `/api/v1/cctns` | CCTNS ingestion and synchronization |

---

## 🚀 Getting Started

### Prerequisites

- Python 3.11+
- Node.js
- Docker Desktop
- Git

### 1. Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>

cd PAC
```

### 2. Configure Environment Variables

Configure the environment files using the provided examples.

```bash
cp backend/.env.example backend/.env
cp mlengine/.env.example mlengine/.env
```

Configure database credentials, secret keys, service connections, and AI provider settings.

Never commit `.env` files or production credentials.

### 3. Start Infrastructure

```bash
docker compose up -d postgres neo4j redis
```

### 4. Start Backend Services

```bash
docker compose up -d backend mlengine worker beat
```

### 5. Start Frontend

Follow the frontend setup instructions and configure the backend API connection.

### 6. Access API Documentation

Once the backend is running:

| Resource | URL |
|---|---|
| Swagger UI | http://localhost:8000/api/docs |
| ReDoc | http://localhost:8000/api/redoc |
| Health Check | http://localhost:8000/health |
| Neo4j Browser | http://localhost:7474 |

Refer to the environment examples and project documentation for complete configuration details.

---

## 🔐 Security Considerations

PAC incorporates security mechanisms including:

- JWT-based authentication.
- Role-Based Access Control.
- Request-level audit logging.
- Environment-based secret management.
- Structured API validation.
- Separation of backend and frontend responsibilities.

Security hardening and production deployment validation remain important areas of development.

---

## 📌 Project Status

PAC has an implemented foundation covering:

- Core backend APIs.
- Crime and criminal record management.
- Crime DNA generation and hybrid similarity search.
- Graph-based criminal network analysis.
- Geospatial crime intelligence.
- Behavioural profiling and predictive scoring.
- AI-assisted investigation workflows.
- Authentication and audit infrastructure.
- Multi-service Docker architecture.

Frontend-backend integration, comprehensive testing, and production-readiness improvements are ongoing.

---

## 🔮 Future Enhancements

- Complete end-to-end frontend and backend integration.
- Strengthen CCTNS integration and synchronization.
- Improve predictive models using validated datasets.
- Expand Kannada NLP capabilities.
- Enhance explainable AI and investigation evidence traceability.
- Strengthen security, scalability, and deployment infrastructure.

---

## ⚠️ Disclaimer

PAC is a technology prototype developed in the context of the Karnataka State Police Datathon 2026.

It is an independent project and does not imply official endorsement, ownership, deployment, or adoption by Karnataka State Police.

Any synthetic crime records used for development and demonstration purposes are not real criminal records.

AI-generated insights and predictive scores are intended to support human investigation and must not be treated as proof of criminal activity or as a substitute for professional judgment.

---

## 👨‍💻 Acknowledgements

Participated in **Karnataka State Police Datathon 2026**.

Thanks to the organizers, technology partners, mentors, and everyone involved in creating opportunities to develop technology-driven solutions for real-world challenges.

---

**Built with the vision of transforming crime data into actionable intelligence.**
