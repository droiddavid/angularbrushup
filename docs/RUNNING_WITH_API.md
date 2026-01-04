# Starting the Application with API Server

This guide explains how to run both the Angular application and the API server for full admin functionality.

## Prerequisites

- Node.js installed (v18 or higher)
- Two terminal windows

## Step 1: Start the API Server

Open a terminal in the project root:

```powershell
# Navigate to server directory
cd server

# Install dependencies (first time only)
npm install

# Start the API server
npm start
```

You should see:
```
🚀 API Server running on http://localhost:3001
📁 Data directory: C:\sites\angulardisplay\public\data
📋 Available endpoints:
   GET    /api/topics
   POST   /api/topics
   ...
```

## Step 2: Start the Angular App

Open a **new terminal** in the project root:

```powershell
# Start the Angular development server
npm start
```

You should see:
```
Application bundle generation complete. [X.XX seconds]
➜  Local:   http://localhost:4200/
```

## Step 3: Access the Application

### Main Application
Open your browser to: **http://localhost:4200/**

### Admin Panel
Navigate to: **http://localhost:4200/admin**

## Verifying Everything Works

1. **Check API Server**:
   ```powershell
   curl http://localhost:3001/api/health
   ```
   Should return: `{"status":"ok","timestamp":"..."}`

2. **Check Admin Panel**:
   - Open http://localhost:4200/admin
   - You should see the list of topics (Components, Router, Forms, etc.)
   - Try adding a new topic or subtopic
   - Check the console for success messages

3. **Verify Persistence**:
   - Add a test topic in the admin panel
   - Check `public/data/` directory for the new JSON file
   - Refresh the page - the topic should still be there

## Troubleshooting

### API Server Not Running
**Symptom**: Admin panel shows errors like "Failed to load topics"

**Solution**:
1. Check if the API server is running on port 3001
2. Open http://localhost:3001/api/health in browser
3. If it doesn't respond, restart the API server

### Port Already in Use
**Symptom**: Error: `EADDRINUSE: address already in use`

**Solution**:
```powershell
# Kill the process using port 3001
netstat -ano | findstr :3001
taskkill /PID <PID> /F

# Kill the process using port 4200
netstat -ano | findstr :4200
taskkill /PID <PID> /F
```

### CORS Errors
**Symptom**: Browser console shows CORS errors

**Solution**:
- Ensure both servers are running (API on 3001, Angular on 4200)
- Check that CORS is enabled in `server/api.js`
- Clear browser cache and reload

### Changes Not Persisting
**Symptom**: Changes disappear after refresh

**Solution**:
1. Check if API server is running
2. Verify `useApi = true` in `topics-data.service.ts`
3. Check browser console for API errors
4. Verify JSON files in `public/data/` are being updated

## Running in Development Mode

For active development with auto-reload:

### Terminal 1 (API Server):
```powershell
cd server
npm run dev
```

### Terminal 2 (Angular):
```powershell
npm start
```

Changes to the API server or Angular code will automatically reload.

## Production Build

To build for production:

```powershell
# Build the Angular app
npm run build

# The API server can run as-is
cd server
npm start
```

Serve the built files from the `dist/angulardisplay/browser` directory.

## Quick Start Script (Optional)

Create a PowerShell script `start-all.ps1`:

```powershell
# Start API Server in background
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd server; npm start"

# Wait 2 seconds for API server to start
Start-Sleep -Seconds 2

# Start Angular app in current terminal
npm start
```

Run with:
```powershell
.\start-all.ps1
```

## Stopping the Servers

### Stop Angular App:
Press `Ctrl + C` in the Angular terminal

### Stop API Server:
Press `Ctrl + C` in the API server terminal

### Kill All Node Processes (Nuclear Option):
```powershell
taskkill /F /IM node.exe /T
```

⚠️ **Warning**: This will kill ALL Node.js processes on your system.

---

**Last Updated**: December 31, 2025
