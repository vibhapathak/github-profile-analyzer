# GitHub Profile Analyzer API

A Node.js + Express backend that fetches GitHub user profiles via the GitHub REST API, derives useful insights, and stores them in MySQL.

## Features
- Analyze any public GitHub user — fetches profile + all repos
- Derives: top languages, top repos by stars, total stars/forks, account age
- Upserts to MySQL so re-analyzing always gives fresh data
- Paginated list endpoint + single profile lookup + delete

## Setup

### 1. Clone & install
```bash
git clone <your-repo-url>
cd github-profile-analyzer
npm install
```

### 2. Create MySQL database
```bash
mysql -u root -p < schema.sql
```

### 3. Configure environment
```bash
cp .env.example .env
# Fill in DB credentials and your GitHub personal access token
```

> Get a token at https://github.com/settings/tokens — no scopes needed for public data, but it raises your rate limit from 60 to 5000 req/hr.

### 4. Run
```bash
npm run dev   # development (nodemon)
npm start     # production
```

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/profiles/analyze/:username` | Fetch from GitHub & store insights |
| GET  | `/api/profiles` | List all stored profiles (paginated) |
| GET  | `/api/profiles/:username` | Get a single stored profile |
| DELETE | `/api/profiles/:username` | Remove a profile from DB |

### Pagination
`GET /api/profiles?page=2&limit=5`

## Example Usage

```bash
# Analyze a user
curl -X POST http://localhost:3000/api/profiles/analyze/torvalds

# Get all stored profiles
curl http://localhost:3000/api/profiles

# Get one profile
curl http://localhost:3000/api/profiles/torvalds
```

## Deployment

1. Provision a server (Railway, Render, EC2, etc.) with Node.js and MySQL
2. Set all `.env` variables as environment variables on your host
3. Run `mysql < schema.sql` on your hosted DB once
4. Start with `npm start`