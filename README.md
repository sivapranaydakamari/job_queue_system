Perfect 👍
Here’s a **clean, human-written, not-too-long README.md** that sounds natural (not AI-ish, not over-formal) and fits exactly what you built.

You can **copy-paste this directly as `README.md`**.

---

````md
# Job Queue System (Async Background Processing)

This project is a backend system for handling long-running tasks asynchronously using a job queue.  
Instead of blocking API requests, tasks like CSV generation and email sending are processed in the background using Redis and worker services.

The system is fully containerized with Docker and is designed to be simple, reliable, and easy to understand.

---

## Tech Stack

- **Node.js + Express** – REST API
- **PostgreSQL** – Job metadata storage
- **Redis** – Message broker / job queue
- **BullMQ** – Queue and worker management
- **MailHog** – Mock SMTP server for emails
- **Docker & Docker Compose** – Container orchestration

---

## Architecture Overview

- **API Service (`app`)**
  - Creates jobs and stores them in the database
  - Pushes jobs into Redis queues (high / default priority)

- **Worker Service (`worker`)**
  - Listens to Redis queues
  - Processes jobs asynchronously
  - Updates job status (`pending → processing → completed / failed`)

- **Database (`db`)**
  - Stores job lifecycle, payload, result, errors, and retry count

---

## Job Lifecycle

1. Job is created → `pending`
2. Worker picks it up → `processing`
3. On success → `completed`
4. On failure → retried up to **3 times**
5. After max retries → `failed`

---

## Supported Job Types

### 1. CSV_EXPORT
Generates a CSV file from JSON data.

**Payload example**
```json
{
  "data": [
    { "id": 1, "name": "Alice", "email": "alice@example.com" },
    { "id": 2, "name": "Bob", "email": "bob@example.com" }
  ]
}
````

* CSV file is saved to `/usr/src/app/output`
* Result is stored in the database as file path

---

### 2. EMAIL_SEND

Sends an email using MailHog.

**Payload example**

```json
{
  "to": "user@test.com",
  "subject": "Job Completed",
  "body": "Your job was processed successfully."
}
```

* Emails can be viewed at `http://localhost:8025`

---

## API Endpoints

### Create a Job

```
POST /jobs
```

**Request**

```json
{
  "type": "CSV_EXPORT",
  "priority": "default",
  "payload": {}
}
```

**Response**

```json
{
  "jobId": "uuid"
}
```

---

### Get Job Status

```
GET /jobs/:id
```

**Response**

```json
{
  "id": "uuid",
  "type": "CSV_EXPORT",
  "status": "completed",
  "priority": "default",
  "attempts": 1,
  "result": {},
  "error": null,
  "createdAt": "ISO_DATE",
  "updatedAt": "ISO_DATE"
}
```

Returns **404** if the job does not exist.

---

## Running the Project

### 1. Create environment file

```bash
cp .env.example .env
```

### 2. Start all services

```bash
docker-compose up --build
```

### 3. Verify services

* API: `http://localhost:3000/health`
* MailHog UI: `http://localhost:8025`
* CSV files: `./output` directory

---

## Notes

* Jobs are retried automatically with failure tracking
* High-priority jobs are always processed before default jobs
* MailHog is used only for local testing (no real emails sent)

---
