# Resilient Core API

A secure, modular RESTful API for a multi-tenant Project Management module built with Node.js, Express, a file-backed JSON store, and JWT authentication.

## Features

- JWT-based authentication with tenant-aware login and registration
- Multi-tenant project CRUD scoped to the authenticated owner
- Input validation using `express-validator`
- Modular architecture with separated routes, controllers, services, and middleware
- File-backed JSON persistence for local development and easy demo deployment

## Tech Stack

- Node.js
- Express
- File-backed JSON store using Node.js `fs/promises`
- JWT
- bcryptjs
- express-validator

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and update the JWT secret.

```bash
copy .env.example .env
```

If you are using PowerShell or Bash, you can use `cp .env.example .env` instead.

### 3. Start the API

```bash
npm run dev
```

The server runs on `http://localhost:3000` by default.

## API Base URL

`/api/v1`

## Authentication Endpoints

### Register

`POST /api/v1/auth/register`

Request body:

```json
{
  "name": "Behzad Farooq",
  "email": "behzad@example.com",
  "password": "Str0ngP@ssword!",
  "tenantId": "company-001"
}
```

### Login

`POST /api/v1/auth/login`

Request body:

```json
{
  "email": "behzad@example.com",
  "password": "Str0ngP@ssword!",
  "tenantId": "company-001"
}
```

## Project Endpoints

All `/api/v1/projects` endpoints require `Authorization: Bearer <token>`.

### Create Project

`POST /api/v1/projects`

```json
{
  "title": "Launch API",
  "description": "Deliver the resilient project management API",
  "status": "in_progress"
}
```

### List Projects

`GET /api/v1/projects`

Optional query: `status`

### Get Project

`GET /api/v1/projects/:projectId`

### Update Project

`PATCH /api/v1/projects/:projectId`

### Delete Project

`DELETE /api/v1/projects/:projectId`

## Health Check

`GET /health`

## Deployment Notes

This project is ready for deployment on services like Render or Railway using `npm install` and `npm start`. A `render.yaml` file is included for Render.

The default JSON-backed storage is suitable for local development and demo purposes. On free hosts with ephemeral filesystems, data may reset on redeploy or restart. For production persistence, replace the file-backed store with a managed database.
