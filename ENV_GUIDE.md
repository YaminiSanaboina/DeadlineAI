# Google Calendar Integration - Environment Variables Guide

## Overview
This guide explains all environment variables needed for Google Calendar integration in DeadlineAI.

## Backend Environment Variables

### Google OAuth Credentials
```
GOOGLE_CLIENT_ID=<your-google-client-id>
GOOGLE_CLIENT_SECRET=<your-google-client-secret>
GOOGLE_CREDENTIALS_FILE=credentials.json
GOOGLE_TOKEN_PICKLE=token.pickle
```

#### How to obtain Google OAuth credentials:

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the **Google Calendar API**:
   - Go to "APIs & Services" > "Library"
   - Search for "Google Calendar API"
   - Click "Enable"
4. Create OAuth 2.0 credentials:
   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "OAuth 2.0 Client IDs"
   - Choose "Desktop application" (or "Web application" if deploying)
   - Download the credentials JSON file
   - Save as `credentials.json` in the backend root directory

### Backend API Configuration
```
# FastAPI server
API_HOST=localhost
API_PORT=8000
API_DEBUG=true

# CORS configuration
CORS_ORIGINS=http://localhost:3000,http://localhost:5173

# Token security
SECRET_KEY=<your-secret-key-for-token-encryption>
ALGORITHM=HS256
```

### Token Management
```
# Token expiration times
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7

# Whether to refresh tokens automatically
AUTO_REFRESH_TOKENS=true
```

## Frontend Environment Variables

### API Configuration
```
VITE_API_URL=http://localhost:8000
VITE_ENABLE_CALENDAR_INTEGRATION=true
```

### Google OAuth Frontend
```
# Callback URL after OAuth (should match backend configuration)
VITE_OAUTH_CALLBACK_URL=http://localhost:3000/oauth/calendar/callback

# OAuth popup settings
VITE_OAUTH_POPUP_WIDTH=500
VITE_OAUTH_POPUP_HEIGHT=600
```

### Calendar Settings
```
# Default calendar sync settings
VITE_CALENDAR_SYNC_INTERVAL_MS=300000  # 5 minutes
VITE_CALENDAR_DAYS_AHEAD=30
VITE_CALENDAR_WORK_START_HOUR=9
VITE_CALENDAR_WORK_END_HOUR=17

# AI scheduling defaults
VITE_MIN_SLOT_DURATION_HOURS=1.0
VITE_AUTO_SYNC_ON_CONNECT=true
```

## Complete .env Files

### backend/.env
```
# Google Calendar API
GOOGLE_CLIENT_ID=<your-client-id>
GOOGLE_CLIENT_SECRET=<your-client-secret>
GOOGLE_CREDENTIALS_FILE=credentials.json
GOOGLE_TOKEN_PICKLE=token.pickle

# FastAPI Configuration
API_HOST=localhost
API_PORT=8000
API_DEBUG=true

# CORS
CORS_ORIGINS=http://localhost:3000,http://localhost:5173

# Security
SECRET_KEY=your-super-secret-key-change-this-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7

# Feature Flags
AUTO_REFRESH_TOKENS=true
ENABLE_CALENDAR_SYNC=true
ENABLE_AI_SCHEDULING=true

# Logging
LOG_LEVEL=INFO
```

### frontend/.env (Development)
```
VITE_API_URL=http://localhost:8000
VITE_ENABLE_CALENDAR_INTEGRATION=true
VITE_OAUTH_CALLBACK_URL=http://localhost:3000/oauth/calendar/callback
VITE_OAUTH_POPUP_WIDTH=500
VITE_OAUTH_POPUP_HEIGHT=600

# Calendar settings
VITE_CALENDAR_SYNC_INTERVAL_MS=300000
VITE_CALENDAR_DAYS_AHEAD=30
VITE_CALENDAR_WORK_START_HOUR=9
VITE_CALENDAR_WORK_END_HOUR=17

# AI Scheduling
VITE_MIN_SLOT_DURATION_HOURS=1.0
VITE_AUTO_SYNC_ON_CONNECT=true
```

### frontend/.env.production
```
VITE_API_URL=https://api.deadlineai.com
VITE_ENABLE_CALENDAR_INTEGRATION=true
VITE_OAUTH_CALLBACK_URL=https://deadlineai.com/oauth/calendar/callback
VITE_OAUTH_POPUP_WIDTH=500
VITE_OAUTH_POPUP_HEIGHT=600

VITE_CALENDAR_SYNC_INTERVAL_MS=300000
VITE_CALENDAR_DAYS_AHEAD=30
VITE_CALENDAR_WORK_START_HOUR=9
VITE_CALENDAR_WORK_END_HOUR=17

VITE_MIN_SLOT_DURATION_HOURS=1.0
VITE_AUTO_SYNC_ON_CONNECT=true
```

## Docker Compose Environment Variables

### docker-compose.yml
```yaml
services:
  backend:
    environment:
      GOOGLE_CLIENT_ID: ${GOOGLE_CLIENT_ID}
      GOOGLE_CLIENT_SECRET: ${GOOGLE_CLIENT_SECRET}
      GOOGLE_CREDENTIALS_FILE: ${GOOGLE_CREDENTIALS_FILE}
      GOOGLE_TOKEN_PICKLE: ${GOOGLE_TOKEN_PICKLE}
      API_HOST: 0.0.0.0
      API_PORT: 8000
      SECRET_KEY: ${SECRET_KEY}
      CORS_ORIGINS: http://localhost:3000,http://frontend:3000
      AUTO_REFRESH_TOKENS: "true"

  frontend:
    environment:
      VITE_API_URL: http://backend:8000
      VITE_ENABLE_CALENDAR_INTEGRATION: "true"
      VITE_CALENDAR_SYNC_INTERVAL_MS: 300000
```

## Security Considerations

### ⚠️ Important: Protecting Secrets

1. **Never commit `.env` files to version control**
   - Add to `.gitignore`:
     ```
     .env
     .env.local
     .env.*.local
     credentials.json
     token.pickle
     ```

2. **Use environment variable files in CI/CD**
   - Store secrets in GitHub Secrets, GitLab CI/CD Variables, etc.
   - Never hardcode credentials in code

3. **Rotate credentials regularly**
   - Update `GOOGLE_CLIENT_SECRET` periodically
   - Use token refresh mechanism to avoid long-lived tokens

4. **Token Encryption**
   - Backend encrypts tokens before storing
   - Use strong `SECRET_KEY` for encryption (minimum 32 characters)
   - In production, use environment-specific secrets manager

5. **HTTPS Only**
   - Always use HTTPS in production
   - Update `VITE_API_URL` to use `https://` in production

## Troubleshooting

### Token Expired Error
- Check `ACCESS_TOKEN_EXPIRE_MINUTES` and `REFRESH_TOKEN_EXPIRE_DAYS`
- Ensure `AUTO_REFRESH_TOKENS=true`
- Verify `GOOGLE_CLIENT_SECRET` is correct

### OAuth Callback Failed
- Verify callback URL matches Google Cloud Console settings
- Check `VITE_OAUTH_CALLBACK_URL` in frontend
- Ensure backend CORS configuration includes frontend origin

### Calendar Not Syncing
- Verify `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`
- Check that Google Calendar API is enabled
- Ensure user has not revoked app permissions
- Check backend logs for detailed error messages

### CORS Issues
- Update `CORS_ORIGINS` in backend to include your frontend URL
- Format: `http://localhost:3000,http://example.com`
- Include both dev and production URLs when needed

## Local Development Setup

1. Create `credentials.json` from Google Cloud Console
2. Place in backend root directory
3. Create backend `.env`:
   ```bash
   cp backend/.env.example backend/.env
   # Edit with your Google credentials
   ```
4. Create frontend `.env`:
   ```bash
   cp frontend/.env.example frontend/.env
   ```
5. Start development servers:
   ```bash
   # Backend
   cd backend && python -m uvicorn app.main:app --reload

   # Frontend
   cd frontend && npm run dev
   ```

## Production Deployment Checklist

- [ ] Update `GOOGLE_CLIENT_SECRET` with production value
- [ ] Change `SECRET_KEY` to a strong random value
- [ ] Update `VITE_API_URL` to production API endpoint
- [ ] Update OAuth callback URL in Google Cloud Console
- [ ] Set `API_DEBUG=false`
- [ ] Use HTTPS for all URLs
- [ ] Configure CORS_ORIGINS for production domain
- [ ] Set up environment variables in deployment platform
- [ ] Test calendar authentication flow end-to-end
- [ ] Verify token refresh works correctly
- [ ] Monitor logs for authentication errors

## Additional Resources

- [Google Calendar API Documentation](https://developers.google.com/calendar/api/guides/overview)
- [Google OAuth 2.0 Documentation](https://developers.google.com/identity/protocols/oauth2)
- [FastAPI Environment Variables](https://fastapi.tiangolo.com/advanced/settings/)
- [Vite Environment Variables](https://vitejs.dev/guide/env-and-mode.html)
