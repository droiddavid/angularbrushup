# 🎉 Admin Features - Complete Setup Guide

## What You Can Do Now

With the new admin features, you can now dynamically manage your Angular Display menu structure:

- ➕ **Add new topics** (e.g., "Testing", "Security")
- ➕ **Add new subtopics** under any topic
- ✏️ **Edit topic titles** inline
- 🗑️ **Delete topics and subtopics**
- ⬆️⬇️ **Reorder topics** in the menu
- 💾 **Save changes permanently** to JSON files

All changes are persisted through a REST API backend and saved to the appropriate JSON files in `public/data/`.

## Quick Start (First Time)

### Step 1: Install Server Dependencies

```powershell
cd server
npm install
```

This installs Express.js and CORS (only needed once).

### Step 2: Start the API Server

```powershell
# Still in the server directory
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

**Keep this terminal window open** - the API server needs to run continuously.

### Step 3: Start the Angular App (New Terminal)

Open a **new terminal** in the project root:

```powershell
npm start
```

You should see:
```
➜  Local:   http://localhost:4200/
```

### Step 4: Open the Admin Panel

In your browser, navigate to:
```
http://localhost:4200/admin
```

You should see:
- **Left panel**: List of all topics (Components, Router, Forms, etc.)
- **Right panel**: Subtopics of the selected topic
- **Add buttons**: To create new topics or subtopics

## Daily Usage (After Initial Setup)

### Starting Both Servers

You need both servers running:

**Terminal 1 - API Server:**
```powershell
cd server
npm start
```

**Terminal 2 - Angular App:**
```powershell
npm start
```

### Using the Admin Panel

1. **Navigate** to http://localhost:4200/admin
2. **Select a topic** from the left panel
3. **Add/edit/delete** topics or subtopics as needed
4. **Watch for success messages** at the top (green ✅ = success, red ❌ = error)
5. **Changes are saved immediately** to JSON files

### Example: Adding a New Topic

1. Click **"➕ Add Topic"** button
2. Enter **ID**: `testing` (lowercase, no spaces)
3. Enter **Title**: `Testing`
4. Click **"Save"**
5. ✅ Success message appears
6. New topic appears in the list
7. New file created: `public/data/testing.json`

### Example: Adding a Subtopic

1. **Select a topic** from the left panel (e.g., "Components")
2. Click **"➕ Add SubTopic"** in the right panel
3. Enter **ID**: `testing-basics`
4. Enter **Label**: `Testing Basics`
5. Click **"Save"**
6. ✅ Success message appears
7. New subtopic appears in the list
8. File updated: `public/data/components.json`

## Verifying It Works

### Test 1: Check API Server
```powershell
Invoke-WebRequest -Uri http://localhost:3001/api/health -UseBasicParsing
```

Expected output:
```json
{"status":"ok","timestamp":"2025-12-31T..."}
```

### Test 2: Add a Test Topic
1. Open http://localhost:4200/admin
2. Click "Add Topic"
3. ID: `test`, Title: `Test`
4. Click Save
5. Check `public/data/` folder - you should see `test.json`

### Test 3: Verify Persistence
1. Add a topic or subtopic
2. Refresh the page (Ctrl+R)
3. The item should still be there (loaded from JSON file)

## Troubleshooting

### ❌ "Error loading topics"

**Cause**: API server is not running

**Solution**:
1. Check if port 3001 is in use: `netstat -ano | findstr :3001`
2. Start the API server: `cd server && npm start`
3. Verify health: Visit http://localhost:3001/api/health

### ❌ "Changes disappear after refresh"

**Cause**: API server not running, app using fallback mode

**Solution**:
1. Ensure API server is running on port 3001
2. Check browser console for errors
3. Verify `useApi = true` in `topics-data.service.ts`

### ❌ "Port 3001 is already in use"

**Cause**: Another process using port 3001

**Solution**:
```powershell
# Find the process
netstat -ano | findstr :3001

# Kill the process (replace <PID> with actual process ID)
taskkill /PID <PID> /F
```

### ❌ CORS Errors in Browser Console

**Cause**: Angular app not on localhost:4200, or CORS not configured

**Solution**:
1. Ensure Angular runs on http://localhost:4200
2. Check `server/api.js` has `app.use(cors())`
3. Clear browser cache

### ❌ "Cannot write to file"

**Cause**: Permissions issue or file locked

**Solution**:
1. Check file permissions on `public/data/` directory
2. Close any programs that might have JSON files open
3. Run terminal as Administrator (if needed)

## Configuration

### Disable API (Use Static Files Only)

If you don't want to run the API server:

1. Edit `src/app/services/topics-data.service.ts`
2. Change `useApi = true` to `useApi = false`
3. Rebuild: `npm run build`
4. Admin panel will work but changes won't persist

### Change API Port

If port 3001 is unavailable:

1. Edit `server/api.js`: Change `const PORT = 3001` to desired port
2. Edit `src/app/services/topics-data.service.ts`: Update `API_URL`
3. Rebuild and restart both servers

## File Structure After Changes

When you add a new topic called "testing":

```
public/data/
├── components.json    (existing)
├── router.json        (existing)
├── forms.json         (existing)
├── services.json      (existing)
├── directives.json    (existing)
├── pipes.json         (existing)
└── testing.json       (NEW - created by admin panel)
```

Each file contains:
```json
{
  "id": "testing",
  "title": "Testing",
  "subTopics": {
    "testing-basics": {
      "id": "testing-basics",
      "label": "Testing Basics",
      "tabs": { ... }
    }
  }
}
```

## Advanced Usage

### Editing SubTopic Content

Currently, the admin panel allows you to:
- Add subtopics with default content
- Delete subtopics

To edit subtopic content (description, code, animation), you need to:
1. Open the JSON file manually in an editor
2. Edit the content
3. Save the file
4. Refresh the Angular app

### Backing Up Data

Before making major changes:

```powershell
# Create a backup of all data files
Copy-Item public/data/*.json public/data/backup/ -Force
```

### Restoring Data

If something goes wrong:

```powershell
# Restore from backup
Copy-Item public/data/backup/*.json public/data/ -Force
```

### Exporting Menu Structure

To share your menu structure with others:

```powershell
# Export all topics to a single file
Get-Content public/data/*.json | Out-File all-topics.json
```

## Best Practices

### ✅ DO

- Use descriptive, lowercase IDs (e.g., `testing-basics`)
- Start API server before Angular app
- Keep the API server terminal open
- Test changes in a browser before sharing
- Create backups before major changes
- Use consistent naming conventions

### ❌ DON'T

- Use spaces in IDs (use hyphens instead)
- Use uppercase in IDs (keep lowercase)
- Close the API server terminal
- Edit JSON files while API server is running
- Delete topics without backing up first
- Use duplicate IDs

## Additional Documentation

- **[ADMIN_PAGE_GUIDE.md](./ADMIN_PAGE_GUIDE.md)** - Detailed admin panel features
- **[RUNNING_WITH_API.md](./RUNNING_WITH_API.md)** - Advanced setup instructions
- **[server/README.md](../server/README.md)** - API server documentation
- **[ADMIN_FEATURES_SUMMARY.md](./ADMIN_FEATURES_SUMMARY.md)** - Implementation details

## Need Help?

### Check Logs

**API Server logs**: Look at the terminal running `npm start` in `server/`

**Angular app logs**: Check browser console (F12 → Console tab)

### Common Log Messages

✅ **"Topic added and saved to JSON file!"** - Success!

✅ **"Successfully loaded all topics from API"** - API working

❌ **"Error loading topics"** - API server not running

❌ **"Failed to fetch"** - Network error, check API server

### Getting More Information

Enable verbose logging:
1. Open browser console (F12)
2. Look for messages starting with "Successfully loaded" or "Error"
3. Check the network tab for failed API requests

## Quick Reference Commands

```powershell
# Start API server
cd server && npm start

# Start Angular app (new terminal)
npm start

# Stop everything (kill all Node processes)
taskkill /F /IM node.exe /T

# Check if API is running
Invoke-WebRequest -Uri http://localhost:3001/api/health -UseBasicParsing

# Find what's using port 3001
netstat -ano | findstr :3001

# Find what's using port 4200
netstat -ano | findstr :4200
```

## Summary

🎉 **You now have a fully functional admin panel!**

1. **Start API server**: `cd server && npm start`
2. **Start Angular app**: `npm start` (in new terminal)
3. **Open admin panel**: http://localhost:4200/admin
4. **Add/edit/delete** topics and subtopics
5. **Changes save automatically** to JSON files

All changes persist across refreshes and are saved permanently to the JSON files in `public/data/`.

---

**Last Updated**: December 31, 2025  
**Status**: ✅ Production Ready  
**Support**: See [docs/ADMIN_FEATURES_SUMMARY.md](./ADMIN_FEATURES_SUMMARY.md) for technical details
