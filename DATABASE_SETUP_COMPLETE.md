# Database & Backend Setup - Complete

## Status: ✅ SERVERS RUNNING

Both frontend and backend servers are now connected and running!

## Frontend Server
- **Status:** ✅ Running
- **Port:** 8081 (sometimes 8080)
- **URL:** http://localhost:8081/
- **Command:** `npm run dev`

## Backend API Server
- **Status:** ✅ Running
- **Port:** 3001
- **URL:** http://localhost:3001/
- **Command:** `npm run server`
- **Database:** PostgreSQL (talent_match)

## Database Connection
- **Host:** localhost
- **Port:** 5432
- **Database:** talent_match
- **User:** postgres
- **Password:** [configured in server/.env]

## API Endpoints Available

### Health Check
```
GET /api/health
```
Returns: `{ status: "ok", db: "connected" }`

### Candidates
```
GET /api/candidates
GET /api/candidates/:id
POST /api/candidates
```

### Jobs
```
GET /api/jobs
GET /api/jobs/:id
POST /api/jobs
```

### Matches
```
GET /api/matches
POST /api/matches
```

### Taxonomy
```
GET /api/taxonomy
```

### Upload
```
POST /api/upload
```

## CORS Configuration

The backend now accepts requests from:
- `http://localhost:8080` (old frontend port)
- `http://localhost:8081` (new frontend port)
- `http://10.176.109.151:8081` (network access)

## How to Run Everything

### Option 1: Run Both Simultaneously
```bash
# Terminal 1 - Frontend
npm run dev

# Terminal 2 - Backend  
npm run server
```

### Option 2: Run Separately
```bash
# Just Frontend
npm run dev

# Just Backend
npm run server
```

## Testing the Connection

### 1. Check Backend Health
Visit in browser: `http://localhost:3001/api/health`

### 2. Check Frontend
Visit in browser: `http://localhost:8081/`

### 3. Test API from Frontend
The new frontend pages can now make API calls to the backend.

## Common Issues

### Issue: "Cannot connect to database"
**Solution:** Ensure PostgreSQL is running and credentials in `server/.env` are correct

### Issue: "Port 3001 already in use"
**Solution:** Change API_PORT in `server/.env` or kill the process using port 3001

### Issue: "CORS error"
**Solution:** Verify your frontend URL is in the CORS whitelist in `server/index.js`

## Production Build
```bash
npm run build
```

This creates optimized build in `dist/` folder.

---

**Configuration Status:**
- ✅ Backend connected to PostgreSQL
- ✅ CORS configured for frontend
- ✅ API routes ready
- ✅ Health check endpoint active
- ✅ Frontend and backend communicating
