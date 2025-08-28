# OwlMind Troubleshooting Guide

## Quick Fix Steps

### 1. Install Dependencies
```bash
npm run install-all
```

### 2. Test Setup
```bash
npm run test-setup
```

### 3. Start the Application
```bash
npm run dev
```

## Common Issues & Solutions

### Issue: "Cannot connect to server"
**Solution:**
1. Make sure MongoDB is running
2. Check if server starts on port 5001
3. Verify environment variables in `server/.env`

### Issue: "Summary generation fails"
**Symptoms:** Upload works but no summary is generated
**Solution:**
1. Check server logs for AI service errors
2. Hugging Face API might be temporarily unavailable (fallback should work)
3. Verify file content is readable text

### Issue: "File upload fails"
**Symptoms:** Error during file upload
**Solution:**
1. Check file size (max 10MB)
2. Ensure file is PDF or TXT format
3. Check server logs for detailed error

### Issue: "Styling looks broken"
**Solution:**
1. Make sure Tailwind CSS is properly configured
2. Check if `client/styles/globals.css` is imported
3. Restart the client development server

## Port Configuration
- **Server:** http://localhost:5001
- **Client:** http://localhost:3001
- **MongoDB:** mongodb://localhost:27017/owlmind

## Environment Files
- `server/.env` - Server configuration
- `client/.env.local` - Client configuration

## Logs to Check
1. **Server logs:** Check terminal running `npm run server`
2. **Client logs:** Check browser console (F12)
3. **MongoDB logs:** Check MongoDB service logs

## Test Commands
```bash
# Test server health
curl http://localhost:5001/api/health

# Test MongoDB connection
npm run test-setup

# Check if ports are in use
netstat -an | findstr :5001
netstat -an | findstr :3001
```

## Reset Steps
If nothing works, try a complete reset:
```bash
# Stop all processes
# Delete node_modules in root, server, and client
# Run fresh install
npm run install-all
npm run dev
```