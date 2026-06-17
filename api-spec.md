# Adopt-a-Pet API Specification

Base URL: `/` (routes are mounted at the server root, e.g. `http://localhost:3000/pets`).

All request and response bodies use JSON (`Content-Type: application/json`), except the practice routes below, which return plain text.

## Pet object

A pet profile has the following shape:

```json
{
  "id": "string (uuid)",
  "name": "string",
  "species": "string  // e.g. \"dog\", \"cat\", \"rabbit\"",
  "breed": "string",
  "age": "number  // age in years",
  "sex": "string  // \"male\" | \"female\" | \"unknown\"",
  "size": "string  // \"small\" | \"medium\" | \"large\"",
  "description": "string  // free-form bio shown to adopters",
  "imageUrl": "string  // URL to a profile photo",
  "status": "string  // \"available\" | \"pending\" | \"adopted\"",
  "createdAt": "string  // ISO 8601 timestamp",
  "updatedAt": "string  // ISO 8601 timestamp"
}
```

## Standard error shape

Every error response uses this body:

```json
{
  "error": {
    "code": "string  // machine-readable code, e.g. \"NOT_FOUND\"",
    "message": "string  // human-readable explanation"
  }
}
```

---

## 0. Health check

A simple welcome / liveness route. Useful for confirming the server is running and reachable, both during local development and from uptime monitors.

| Field | Value |
| --- | --- |
| Method | `GET` |
| Path | `/` |

**Request**: no params, no body.

**Success — `200 OK`**

```json
{ "message": "Adopt-a-Pet API is running" }
```

**Error**: this route has no application-level failure modes. If the server is down or unreachable, the client will see a transport-level error (connection refused, timeout) rather than a JSON response.

---

## Practice routes

These routes exist for learning and smoke-testing the server with Postman. They are not part of the core Adopt-a-Pet contract and can be removed once the `/pets` routes are implemented.

### P1. Hello World

| Field | Value |
| --- | --- |
| Method | `GET` |
| Path | `/hello-world` |

**Request**: no params, no body.

**Success — `200 OK`**

```
Hello, World!
```

Response is plain text (`Content-Type: text/html; charset=utf-8`), not JSON.

**Error**: no application-level failure modes.

### P2. Hello Pet

| Field | Value |
| --- | --- |
| Method | `GET` |
| Path | `/hello-pet` |

**Request**: no params, no body.

**Success — `200 OK`**

```
Hello, Pet!
```

Response is plain text.

**Error**: no application-level failure modes.

---

## 1. List all pets

Retrieves all pets. Supports optional filtering for the adoption browser.

| Field | Value |
| --- | --- |
| Method | `GET` |
| Path | `/pets` |

**Query parameters** (all optional):

| Param | Type | Description |
| --- | --- | --- |
| `species` | string | Filter by species, e.g. `dog` |
| `status` | string | Filter by adoption status, e.g. `available` |
| `limit` | number | Max number of results (default 50, max 100) |
| `offset` | number | Number of results to skip (default 0) |

**Success — `200 OK`**

```json
{
  "pets": [ /* array of Pet objects */ ],
  "total": 42,
  "limit": 50,
  "offset": 0
}
```

**Error — `400 Bad Request`** (e.g. `limit` is not a number)

```json
{
  "error": {
    "code": "INVALID_QUERY",
    "message": "limit must be an integer between 1 and 100"
  }
}
```

---

## 2. Get a single pet by ID

| Field | Value |
| --- | --- |
| Method | `GET` |
| Path | `/pets/:id` |

**Route params**: `id` — the pet's UUID.

**Success — `200 OK`**

```json
{ "pet": { /* Pet object */ } }
```

**Error — `404 Not Found`**

```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "No pet found with id 'abc123'"
  }
}
```

---

## 3. Create a new pet profile

| Field | Value |
| --- | --- |
| Method | `POST` |
| Path | `/pets` |

**Request body**: all fields required unless marked optional. The server assigns `id`, `createdAt`, and `updatedAt`.

```json
{
  "name": "Biscuit",
  "species": "dog",
  "breed": "Labrador mix",
  "age": 3,
  "sex": "female",
  "size": "medium",
  "description": "Loves long walks and peanut butter.",
  "imageUrl": "https://example.com/pets/biscuit.jpg",
  "status": "available"   // optional, defaults to "available"
}
```

**Success — `201 Created`**

Response includes a `Location: /pets/:id` header and the created pet:

```json
{ "pet": { /* Pet object */ } }
```

**Error — `422 Unprocessable Entity`** (validation failure)

```json
{
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "Request body is invalid",
    "fields": {
      "name": "is required",
      "age": "must be a non-negative number"
    }
  }
}
```

---

## 4. Update a pet profile

| Field | Value |
| --- | --- |
| Method | `PUT` |
| Path | `/pets/:id` |

**Route params**: `id` — the pet's UUID.

**Request body**: any subset of the writable Pet fields (`name`, `species`, `breed`, `age`, `sex`, `size`, `description`, `imageUrl`, `status`). Fields omitted are left unchanged.

```json
{
  "status": "adopted",
  "description": "Found her forever home with the Garcia family!"
}
```

**Success — `200 OK`**

```json
{ "pet": { /* updated Pet object */ } }
```

**Error — `404 Not Found`**

```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "No pet found with id 'abc123'"
  }
}
```

**Error — `422 Unprocessable Entity`** (e.g. `status` is not one of the allowed values)

```json
{
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "status must be one of: available, pending, adopted"
  }
}
```

---

## 5. Delete a pet profile

| Field | Value |
| --- | --- |
| Method | `DELETE` |
| Path | `/pets/:id` |

**Route params**: `id` — the pet's UUID.

**Success — `204 No Content`**

Empty response body.

**Error — `404 Not Found`**

```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "No pet found with id 'abc123'"
  }
}
```

---

## Summary

| # | Method | Path | Purpose |
| --- | --- | --- | --- |
| 0 | GET | `/` | Health check / welcome message |
| P1 | GET | `/hello-world` | Practice route — returns "Hello, World!" |
| P2 | GET | `/hello-pet` | Practice route — returns "Hello, Pet!" |
| 1 | GET | `/pets` | List/filter pets |
| 2 | GET | `/pets/:id` | Fetch one pet |
| 3 | POST | `/pets` | Create a pet profile |
| 4 | PUT | `/pets/:id` | Update a pet profile |
| 5 | DELETE | `/pets/:id` | Remove a pet profile |

---

## Decisions Log — API Contract

- **Decision**: Wrapped every error response in a structured `{ "error": { "code", "message" } }` envelope instead of a plain string.
  **Why**: A machine-readable `code` lets the React frontend branch on error type (e.g. show a different toast for `NOT_FOUND` vs. `VALIDATION_FAILED`) without parsing human-readable text that may change wording later.

- **Decision**: Chose `PUT /pets/:id` with partial-update semantics (omitted fields are left unchanged) rather than `PATCH`.
  **Why**: Keeps the surface area to one update verb for now, which is simpler for the in-memory stage. If we later need true full-replacement semantics or JSON Patch operations, we can split into `PUT` (replace) and `PATCH` (partial) without breaking existing clients on the partial path.

- **Decision**: Returned `204 No Content` with an empty body for successful `DELETE`, but `201 Created` with the full pet object for `POST`.
  **Why**: After creation the frontend almost always needs the server-assigned `id`, `createdAt`, and `updatedAt` immediately to update its local state — returning the object saves a follow-up `GET`. After deletion there's nothing useful to return, so an empty `204` is the cleanest signal.

- **What I'd change after reflection**: My first draft only listed a `404` for the update route, but a `PUT` can also fail validation (e.g. `status` set to an invalid enum value), so I added a `422 Unprocessable Entity` case. I also added a `400` for invalid query params on `GET /pets` after realizing the frontend will likely build query strings from user input and needs a clear failure mode when those are malformed.

---

## Spec Status — After Lab 1

### Implemented
- `GET /` — health check ✅
- `GET /hello-world` — practice route ✅
- `GET /hello-pet` — practice route ✅

### Planned (Labs 2–3)
- `GET /pets` — retrieve all pets (Lab 2)
- `GET /pets/:id` — retrieve single pet (Lab 2)
- `POST /pets` — create pet (Lab 2)
- `PUT /pets/:id` — update pet (Lab 2)
- `DELETE /pets/:id` — delete pet (Lab 2)

### Inconsistencies Found
- **Base URL mismatch.** The spec opened with `Base URL: /api`, but every individual route entry (and the implementation in [index.js](index.js)) used root-level paths like `/`, `/hello-world`, and `/pets`. **Resolved** by changing the spec to declare `Base URL: /` and updating the `Location` header on `POST /pets` from `/api/pets/:id` to `/pets/:id`.
- **Content-Type note overstated.** The spec said *all* request and response bodies use JSON, but the practice routes return plain text via `res.send(...)`. **Resolved** by qualifying the note: JSON for the resource routes, plain text for the practice routes.
- **No undocumented routes.** Every route in [index.js](index.js) (`/`, `/hello-world`, `/hello-pet`) is documented in the spec, and their response bodies match what the code sends.
