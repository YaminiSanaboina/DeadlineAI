# Google Calendar Integration - Quick Setup Guide

## 🚀 5-Minute Setup

### Step 1: Get Google Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or use existing
3. Enable **Google Calendar API**:
   - APIs & Services → Library
   - Search "Google Calendar API"
   - Click Enable
4. Create OAuth credentials:
   - APIs & Services → Credentials
   - Create Credentials → OAuth 2.0 Client IDs
   - Application type: Desktop
   - Download JSON file
   - Save as `backend/credentials.json`

### Step 2: Configure Environment Variables

**Backend (.env)**
```env
GOOGLE_CLIENT_ID=<your-client-id>
GOOGLE_CLIENT_SECRET=<your-client-secret>
GOOGLE_CREDENTIALS_FILE=credentials.json
GOOGLE_TOKEN_PICKLE=token.pickle

API_HOST=localhost
API_PORT=8000
API_DEBUG=true

SECRET_KEY=your-super-secret-key-change-this
CORS_ORIGINS=http://localhost:3000,http://localhost:5173
AUTO_REFRESH_TOKENS=true
```

**Frontend (.env)**
```env
VITE_API_URL=http://localhost:8000
VITE_ENABLE_CALENDAR_INTEGRATION=true
VITE_OAUTH_CALLBACK_URL=http://localhost:3000/oauth/calendar/callback
VITE_CALENDAR_SYNC_INTERVAL_MS=300000
VITE_CALENDAR_DAYS_AHEAD=30
VITE_CALENDAR_WORK_START_HOUR=9
VITE_CALENDAR_WORK_END_HOUR=17
```

### Step 3: Install Dependencies

```bash
# Backend
pip install -r requirements.txt

# Frontend
npm install
```

### Step 4: Start the Application

```bash
# Terminal 1 - Backend
cd backend
python -m uvicorn app.main:app --reload

# Terminal 2 - Frontend
cd frontend
npm run dev
```

### Step 5: Test Calendar Integration

1. Open http://localhost:3000 (or 5173)
2. Navigate to Calendar page
3. Click "Connect Calendar"
4. Authorize the app in Google popup
5. See your upcoming events!

---

## 📁 Files Created/Modified

### Backend
```
backend/
├── app/
│   ├── api/v1/routers/
│   │   └── calendar_router.py          ✅ NEW - REST endpoints
│   ├── schemas/
│   │   └── calendar.py                 ✅ NEW - Pydantic models
│   └── services/
│       └── calendar_service.py         ✅ UPDATED - Google Calendar API
└── requirements.txt                    ✅ UPDATED - Dependencies
```

### Frontend
```
frontend/src/
├── services/
│   └── calendar.ts                     ✅ NEW - API client
├── hooks/
│   └── useCalendar.tsx                 ✅ NEW - React hook
└── pages/
    └── CalendarPage.tsx                ✅ UPDATED - Full UI
```

### Documentation
```
├── ENV_GUIDE.md                        ✅ NEW - Environment setup
├── CALENDAR_INTEGRATION.md             ✅ NEW - Implementation guide
└── API_DOCS.md                         ✅ NEW - API reference
```

---

## 🎯 Key Features Implemented

✅ **Google OAuth 2.0 Authentication**
- Secure login with Google
- Token refresh and expiration handling
- Automatic token storage and management

✅ **Calendar Synchronization**
- Fetch upcoming events (customizable days)
- Detect busy/free time slots
- Real-time sync with 5-minute intervals

✅ **Conflict Detection**
- Prevent scheduling conflicts
- Identify overlapping events
- Graceful fallback for conflicts

✅ **AI Schedule Integration**
- Insert AI-generated study/work sessions
- Bulk event creation
- Automatic conflict avoidance

✅ **Beautiful UI**
- Connection status card
- Upcoming events list
- Available time slots
- Busy schedule breakdown
- Loading & error states
- Toast notifications

✅ **Modular Architecture**
- Separated concerns (service/hook/component)
- Reusable utilities
- Easy to test and maintain
- Clean error handling

---

## 🔑 API Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/calendar/auth/url` | Get OAuth URL |
| POST | `/calendar/auth/callback` | Handle OAuth callback |
| GET | `/calendar/status` | Check connection |
| GET | `/calendar/events` | Fetch calendar events |
| GET | `/calendar/availability` | Find free time slots |
| POST | `/calendar/events` | Create single event |
| POST | `/calendar/ai-schedule` | Insert AI events |
| PUT | `/calendar/events/{id}` | Update event |
| DELETE | `/calendar/events/{id}` | Delete event |
| POST | `/calendar/disconnect` | Disconnect calendar |

---

## 🧪 Testing the Integration

### Backend Test
```bash
# Check calendar service
python -c "
from app.services.calendar_service import GoogleCalendarService
s = GoogleCalendarService()
print('✅ Calendar service imported successfully')
"
```

### Frontend Test
```bash
# Check imports
npm run build --dry-run
```

### Manual E2E Test
1. Connect calendar (click button)
2. Authorize in Google popup
3. Verify "Connected" status
4. Click "Sync Now"
5. See events populated
6. Confirm available slots shown

---

## 🐛 Common Issues & Solutions

### Issue: "Credentials file not found"
**Solution**: 
- Download credentials.json from Google Cloud Console
- Place in `backend/credentials.json`
- Verify path in `.env`

### Issue: "CORS Error"
**Solution**:
- Add frontend URL to `CORS_ORIGINS` in backend `.env`
- Format: `http://localhost:3000,http://example.com`

### Issue: "Token expired" Error
**Solution**:
- Automatic refresh should handle this
- If persistent, user must re-authenticate
- Check `AUTO_REFRESH_TOKENS=true` in `.env`

### Issue: "Calendar not syncing"
**Solution**:
- Verify `VITE_CALENDAR_SYNC_INTERVAL_MS` is not 0
- Check browser console for errors
- Ensure Google Calendar API is enabled

### Issue: Events not appearing
**Solution**:
- Try clicking "Sync Now" manually
- Check that events exist in Google Calendar
- Verify user has access to calendar
- Check backend logs for API errors

---

## 🔒 Security Checklist

Before production deployment:

- [ ] Change `SECRET_KEY` to strong random value
- [ ] Set `API_DEBUG=false`
- [ ] Update `CORS_ORIGINS` to production domain
- [ ] Use HTTPS URLs only
- [ ] Store credentials in secure vault (not .env)
- [ ] Enable database for token storage (not in-memory)
- [ ] Configure rate limiting
- [ ] Set up error logging
- [ ] Test OAuth callback URL
- [ ] Verify token refresh works

---

## 📚 Documentation Structure

1. **README.md** (this file) - Quick setup
2. **ENV_GUIDE.md** - All environment variables
3. **CALENDAR_INTEGRATION.md** - Architecture & implementation
4. **API_DOCS.md** - Complete API reference

---

## 🚀 Next Steps

### Immediate
- [ ] Run local setup (5 min)
- [ ] Test calendar connection (2 min)
- [ ] Verify events appear (1 min)

### Short Term
- [ ] Integrate with AI planner
- [ ] Test bulk event creation
- [ ] Fine-tune availability detection

### Long Term
- [ ] Add database for tokens
- [ ] Implement rate limiting
- [ ] Support multiple calendars
- [ ] Add timezone awareness
- [ ] Export calendar data

---

## 💡 Pro Tips

### 1. Development Workflow
- Use `API_DEBUG=true` for detailed error messages
- Check browser DevTools for frontend errors
- Check backend logs for API errors
- Use `VITE_CALENDAR_SYNC_INTERVAL_MS=10000` for rapid testing (10s)

### 2. Testing Events
- Create test events in Google Calendar for testing
- Use different times to test conflict detection
- Test with all-day events too

### 3. Performance
- Sync interval default: 5 minutes (can adjust)
- Available slots calculated on-demand
- Events cached locally

### 4. Debugging
- Enable logging: `LOG_LEVEL=DEBUG`
- Check network tab in DevTools
- Monitor token refresh in logs

---

## 🤝 Support

- **Issues?** Check the troubleshooting sections in docs
- **Questions?** Review CALENDAR_INTEGRATION.md for architecture
- **API Help?** See API_DOCS.md for examples
- **Setup Help?** See ENV_GUIDE.md for configuration

---

## 📋 Checklist

- [x] OAuth 2.0 authentication
- [x] Event synchronization
- [x] Availability detection
- [x] Conflict prevention
- [x] AI schedule insertion
- [x] Connection management
- [x] Error handling
- [x] UI components
- [x] React hooks
- [x] API client
- [x] Documentation
- [x] Environment setup guide
- [x] API reference
- [x] Implementation guide

**Status: ✅ Complete & Ready to Use**

---

**Version**: 1.0  
**Last Updated**: December 30, 2024  
**Tested With**: FastAPI 0.104+, React 18+, Google Calendar API v3
