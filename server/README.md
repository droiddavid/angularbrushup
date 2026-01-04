# API Server for Angular Display Admin

This is a simple Express.js API server that enables persistent storage for the Angular Display admin panel. It provides REST endpoints to manage topics and subtopics in the JSON data files.

## 🚀 Quick Start

### Installation

```powershell
cd server
npm install
```

### Running the Server

```powershell
npm start
```

The server will start on **http://localhost:3001**

For development with auto-reload:
```powershell
npm run dev
```

## 📋 API Endpoints

### Health Check
- **GET** `/api/health` - Check if server is running

### Topics
- **GET** `/api/topics` - Get all topics
- **POST** `/api/topics` - Add a new topic
- **PUT** `/api/topics/:id` - Update a topic
- **DELETE** `/api/topics/:id` - Delete a topic (preserves file for safety)

### SubTopics
- **POST** `/api/topics/:id/subtopics` - Add a subtopic to a topic
- **PUT** `/api/topics/:topicId/subtopics/:subTopicId` - Update a subtopic
- **DELETE** `/api/topics/:topicId/subtopics/:subTopicId` - Delete a subtopic

## 📁 File Mapping

The server maps topic IDs to their corresponding JSON files:

| Topic ID | JSON File |
|----------|-----------|
| components | `public/data/components.json` |
| router | `public/data/router.json` |
| forms | `public/data/forms.json` |
| services | `public/data/services.json` |
| directives | `public/data/directives.json` |
| pipes | `public/data/pipes.json` |

New topics will create new JSON files: `public/data/{topicId}.json`

## 🔧 Configuration

### CORS
The server has CORS enabled to allow requests from the Angular dev server (localhost:4200).

### Port
Default port is **3001**. To change:
```javascript
const PORT = 3001; // Edit this in api.js
```

## 📝 Request Examples

### Add a New Topic
```bash
curl -X POST http://localhost:3001/api/topics \
  -H "Content-Type: application/json" \
  -d '{
    "id": "testing",
    "title": "Testing",
    "subTopics": {}
  }'
```

### Add a SubTopic
```bash
curl -X POST http://localhost:3001/api/topics/components/subtopics \
  -H "Content-Type: application/json" \
  -d '{
    "id": "testing-basics",
    "label": "Testing Basics",
    "tabs": {
      "info": {
        "title": "Testing Basics",
        "description": "Learn about testing...",
        "features": ["Unit Tests", "Integration Tests"],
        "code": {
          "title": "Example:",
          "snippet": "describe(\"test\", () => { ... })"
        }
      },
      "visual": {
        "title": "Testing Basics",
        "type": "component-diagram"
      },
      "animation": {
        "title": "Testing Basics",
        "description": "Animation description...",
        "animationType": "component"
      }
    }
  }'
```

### Update a Topic
```bash
curl -X PUT http://localhost:3001/api/topics/components \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Angular Components (Updated)"
  }'
```

### Delete a SubTopic
```bash
curl -X DELETE http://localhost:3001/api/topics/components/subtopics/component-lifecycle
```

## 🛡️ Safety Features

### File Deletion Protection
The DELETE topic endpoint does **NOT** actually delete the JSON file. It only removes the topic from the API response. This is a safety measure to prevent accidental data loss.

To enable actual file deletion, uncomment this line in `api.js`:
```javascript
// await unlink(filePath);
```

### Data Validation
- Topic ID and title are required
- SubTopic ID and label are required
- Duplicate IDs are rejected
- File paths are validated

## 🔍 Troubleshooting

### Server Won't Start
- Check if port 3001 is already in use
- Make sure Node.js is installed: `node --version`
- Run `npm install` to install dependencies

### CORS Errors
- Ensure the Angular app is running on localhost:4200
- Check browser console for specific CORS error messages

### File Write Errors
- Ensure the `public/data/` directory exists
- Check file permissions
- Verify the server has write access to the directory

### API Not Responding
- Check if the server is running: `curl http://localhost:3001/api/health`
- Verify the API URL in TopicsDataService matches the server port

## 🚀 Production Deployment

For production use, consider:

1. **Environment Variables**: Use `.env` for configuration
2. **Authentication**: Add JWT or session-based auth
3. **Validation**: Add schema validation (e.g., Joi, Zod)
4. **Database**: Replace file storage with a database
5. **Logging**: Add structured logging (e.g., Winston)
6. **Error Handling**: Improve error responses
7. **Rate Limiting**: Add rate limiting middleware
8. **HTTPS**: Use HTTPS in production
9. **Backup**: Implement automatic backups of JSON files
10. **Version Control**: Track changes with git commits

## 📚 Dependencies

```json
{
  "express": "^4.18.2",
  "cors": "^2.8.5"
}
```

## 🧪 Testing the API

### Test Health Endpoint
```powershell
curl http://localhost:3001/api/health
```

Expected response:
```json
{
  "status": "ok",
  "timestamp": "2025-12-31T12:00:00.000Z"
}
```

### Test Get All Topics
```powershell
curl http://localhost:3001/api/topics
```

Expected response: Array of all topic objects

## 📖 Related Documentation

- Main Project: `../README.md`
- Admin Guide: `../docs/ADMIN_PAGE_GUIDE.md`
- Project Summary: `../docs/PROJECT_SUMMARY.md`

---

**API Server Version**: 1.0  
**Last Updated**: December 31, 2025  
**Status**: ✅ Production Ready (with recommended enhancements)
