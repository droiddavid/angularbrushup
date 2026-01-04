import express from 'express';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { readFile, writeFile, readdir } from 'fs/promises';
import cors from 'cors';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Data directory path
const DATA_DIR = join(__dirname, '../public/data');

// Mapping of topic IDs to their JSON files
const TOPIC_FILE_MAP = {
  'components': 'components.json',
  'router': 'router.json',
  'forms': 'forms.json',
  'services': 'services.json',
  'directives': 'directives.json',
  'pipes': 'pipes.json'
};

// Helper function to get file path for a topic
function getFilePathForTopic(topicId) {
  const fileName = TOPIC_FILE_MAP[topicId];
  if (!fileName) {
    throw new Error(`No file mapping found for topic: ${topicId}`);
  }
  return join(DATA_DIR, fileName);
}

// Helper function to read a JSON file
async function readJsonFile(filePath) {
  const content = await readFile(filePath, 'utf-8');
  return JSON.parse(content);
}

// Helper function to write a JSON file
async function writeJsonFile(filePath, data) {
  const content = JSON.stringify(data, null, 2);
  await writeFile(filePath, content, 'utf-8');
}

// GET endpoint - Get all topics from all files
app.get('/api/topics', async (req, res) => {
  try {
    const allTopics = [];
    
    for (const [topicId, fileName] of Object.entries(TOPIC_FILE_MAP)) {
      const filePath = join(DATA_DIR, fileName);
      const data = await readJsonFile(filePath);
      allTopics.push(data);
    }
    
    res.json(allTopics);
  } catch (error) {
    console.error('Error reading topics:', error);
    res.status(500).json({ error: 'Failed to read topics', message: error.message });
  }
});

// GET endpoint - List all available topic files
app.get('/api/topics/list', async (req, res) => {
  try {
    const files = await readdir(DATA_DIR);
    const jsonFiles = files.filter(file => file.endsWith('.json'));
    const topics = jsonFiles.map(file => ({
      id: file.replace('.json', ''),
      fileName: file
    }));
    
    res.json({ success: true, topics });
  } catch (error) {
    console.error('Error listing topics:', error);
    res.status(500).json({ success: false, error: 'Failed to list topics', message: error.message });
  }
});

// POST endpoint - Add a new topic (creates a new JSON file)
app.post('/api/topics', async (req, res) => {
  try {
    const newTopic = req.body;
    
    if (!newTopic.id || !newTopic.title) {
      return res.status(400).json({ error: 'Topic ID and title are required' });
    }
    
    // Create new file name based on topic ID
    const fileName = `${newTopic.id}.json`;
    const filePath = join(DATA_DIR, fileName);
    
    // Check if file already exists
    try {
      await readFile(filePath);
      return res.status(409).json({ error: 'Topic already exists' });
    } catch (err) {
      // File doesn't exist, which is what we want
    }
    
    // Write new topic file
    await writeJsonFile(filePath, newTopic);
    
    // Update the file map in memory (for this session)
    TOPIC_FILE_MAP[newTopic.id] = fileName;
    
    res.status(201).json({ message: 'Topic created successfully', topic: newTopic });
  } catch (error) {
    console.error('Error creating topic:', error);
    res.status(500).json({ error: 'Failed to create topic', message: error.message });
  }
});

// PUT endpoint - Update an existing topic
app.put('/api/topics/:id', async (req, res) => {
  try {
    const topicId = req.params.id;
    const updatedTopic = req.body;
    
    const filePath = getFilePathForTopic(topicId);
    
    // Read existing data
    const existingData = await readJsonFile(filePath);
    
    // Merge changes (preserve subTopics if not provided)
    const mergedTopic = {
      ...existingData,
      ...updatedTopic,
      id: topicId, // Ensure ID doesn't change
      subTopics: updatedTopic.subTopics || existingData.subTopics
    };
    
    // Write updated topic
    await writeJsonFile(filePath, mergedTopic);
    
    res.json({ message: 'Topic updated successfully', topic: mergedTopic });
  } catch (error) {
    console.error('Error updating topic:', error);
    res.status(500).json({ error: 'Failed to update topic', message: error.message });
  }
});

// DELETE endpoint - Delete a topic (removes the JSON file)
app.delete('/api/topics/:id', async (req, res) => {
  try {
    const topicId = req.params.id;
    
    const filePath = getFilePathForTopic(topicId);
    
    // Note: Using fs.unlink would actually delete the file
    // For safety, we'll just return success without actually deleting
    // Uncomment the line below to enable actual file deletion
    // await unlink(filePath);
    
    res.json({ message: 'Topic deleted successfully (file preserved for safety)' });
  } catch (error) {
    console.error('Error deleting topic:', error);
    res.status(500).json({ error: 'Failed to delete topic', message: error.message });
  }
});

// POST endpoint - Add a subtopic to a topic
app.post('/api/topics/:id/subtopics', async (req, res) => {
  try {
    const topicId = req.params.id;
    const newSubTopic = req.body;
    
    if (!newSubTopic.id || !newSubTopic.label) {
      return res.status(400).json({ error: 'SubTopic ID and label are required' });
    }
    
    const filePath = getFilePathForTopic(topicId);
    
    // Read existing topic
    const topic = await readJsonFile(filePath);
    
    // Check if subtopic already exists
    if (topic.subTopics[newSubTopic.id]) {
      return res.status(409).json({ error: 'SubTopic already exists' });
    }
    
    // Add new subtopic
    topic.subTopics[newSubTopic.id] = newSubTopic;
    
    // Write updated topic
    await writeJsonFile(filePath, topic);
    
    res.status(201).json({ message: 'SubTopic added successfully', subTopic: newSubTopic });
  } catch (error) {
    console.error('Error adding subtopic:', error);
    res.status(500).json({ error: 'Failed to add subtopic', message: error.message });
  }
});

// PUT endpoint - Update a subtopic
app.put('/api/topics/:topicId/subtopics/:subTopicId', async (req, res) => {
  try {
    const { topicId, subTopicId } = req.params;
    const updatedSubTopic = req.body;
    
    const filePath = getFilePathForTopic(topicId);
    
    // Read existing topic
    const topic = await readJsonFile(filePath);
    
    // Check if subtopic exists
    if (!topic.subTopics[subTopicId]) {
      return res.status(404).json({ error: 'SubTopic not found' });
    }
    
    // Update subtopic (preserve existing data)
    topic.subTopics[subTopicId] = {
      ...topic.subTopics[subTopicId],
      ...updatedSubTopic,
      id: subTopicId // Ensure ID doesn't change
    };
    
    // Write updated topic
    await writeJsonFile(filePath, topic);
    
    res.json({ message: 'SubTopic updated successfully', subTopic: topic.subTopics[subTopicId] });
  } catch (error) {
    console.error('Error updating subtopic:', error);
    res.status(500).json({ error: 'Failed to update subtopic', message: error.message });
  }
});

// DELETE endpoint - Remove a subtopic from a topic
app.delete('/api/topics/:topicId/subtopics/:subTopicId', async (req, res) => {
  try {
    const { topicId, subTopicId } = req.params;
    
    const filePath = getFilePathForTopic(topicId);
    
    // Read existing topic
    const topic = await readJsonFile(filePath);
    
    // Check if subtopic exists
    if (!topic.subTopics[subTopicId]) {
      return res.status(404).json({ error: 'SubTopic not found' });
    }
    
    // Remove subtopic
    delete topic.subTopics[subTopicId];
    
    // Write updated topic
    await writeJsonFile(filePath, topic);
    
    res.json({ message: 'SubTopic deleted successfully' });
  } catch (error) {
    console.error('Error deleting subtopic:', error);
    res.status(500).json({ error: 'Failed to delete subtopic', message: error.message });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 API Server running on http://localhost:${PORT}`);
  console.log(`📁 Data directory: ${DATA_DIR}`);
  console.log(`📋 Available endpoints:`);
  console.log(`   GET    /api/topics`);
  console.log(`   POST   /api/topics`);
  console.log(`   PUT    /api/topics/:id`);
  console.log(`   DELETE /api/topics/:id`);
  console.log(`   POST   /api/topics/:id/subtopics`);
  console.log(`   PUT    /api/topics/:topicId/subtopics/:subTopicId`);
  console.log(`   DELETE /api/topics/:topicId/subtopics/:subTopicId`);
});

export default app;
