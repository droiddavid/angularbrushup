import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { join, dirname } from 'node:path';
import { writeFile, readdir, access, mkdir, unlink } from 'node:fs/promises';
import { constants } from 'node:fs';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const browserDistFolder = join(import.meta.dirname, '../browser');

// Determine if we're in development or production
const isDevelopment = process.env['NODE_ENV'] !== 'production';

// In development, point to workspace root; in production, use relative path
const dataFolder = isDevelopment 
  ? join(process.cwd(), 'public', 'data')  // Development: workspace root
  : join(__dirname, '../../public/data');   // Production: relative to dist

console.log('🔍 Server paths:');
console.log('   Environment:', isDevelopment ? 'Development' : 'Production');
console.log('   CWD:', process.cwd());
console.log('   __dirname:', __dirname);
console.log('   dataFolder:', dataFolder);

const app = express();
const angularApp = new AngularNodeAppEngine();

// Parse JSON bodies
app.use(express.json());

/**
 * API endpoint to list all available topic files
 */
app.get('/api/topics/list', async (req, res): Promise<void> => {
  try {
    // Check if data folder exists
    try {
      await access(dataFolder, constants.F_OK);
    } catch {
      res.json({ success: true, topics: [] });
      return;
    }
    
    const files = await readdir(dataFolder);
    const jsonFiles = files.filter(file => file.endsWith('.json'));
    const topics = jsonFiles.map(file => ({
      id: file.replace('.json', ''),
      fileName: file
    }));
    
    res.json({ success: true, topics });
  } catch (error: any) {
    console.error('Error listing topics:', error);
    res.status(500).json({ success: false, error: 'Failed to list topics', message: error.message });
  }
});

/**
 * API endpoint to get a single topic by ID
 */
app.get('/api/topics/:id', async (req, res): Promise<void> => {
  try {
    const topicId = req.params.id;
    
    if (!topicId) {
      res.status(400).json({ error: 'Topic ID is required' });
      return;
    }
    
    const fileName = `${topicId}.json`;
    const filePath = join(dataFolder, fileName);
    
    // Check if file exists
    try {
      await access(filePath, constants.F_OK);
    } catch {
      res.status(404).json({ error: 'Topic file not found' });
      return;
    }
    
    // Read and return the topic data
    const { readFile } = await import('node:fs/promises');
    const fileContent = await readFile(filePath, 'utf-8');
    const topicData = JSON.parse(fileContent);
    
    res.json(topicData);
  } catch (error: any) {
    console.error(`Error loading topic '${req.params.id}':`, error);
    res.status(500).json({ error: 'Failed to load topic', message: error.message });
  }
});

/**
 * API endpoint to save a new topic
 */
app.post('/api/topics', async (req, res): Promise<void> => {
  try {
    const topicData = req.body;
    
    if (!topicData.id || !topicData.title) {
      res.status(400).json({ error: 'Topic ID and title are required' });
      return;
    }
    
    const fileName = `${topicData.id}.json`;
    const filePath = join(dataFolder, fileName);
    
    console.log(`📝 Attempting to save topic:`, {
      id: topicData.id,
      fileName,
      fullPath: filePath
    });
    
    // Ensure data folder exists
    try {
      await access(dataFolder, constants.F_OK);
      console.log(`✅ Data folder exists: ${dataFolder}`);
    } catch {
      console.log(`📁 Creating data folder: ${dataFolder}`);
      await mkdir(dataFolder, { recursive: true });
    }
    
    // Write the JSON file
    await writeFile(filePath, JSON.stringify(topicData, null, 2), 'utf-8');
    
    console.log(`✅ Topic saved successfully: ${filePath}`);
    
    res.status(201).json({ 
      message: 'Topic created successfully', 
      topic: topicData 
    });
  } catch (error: any) {
    console.error('Error saving topic:', error);
    res.status(500).json({ error: 'Failed to create topic', message: error.message });
  }
});

/**
 * API endpoint to delete a topic
 */
app.delete('/api/topics/:id', async (req, res): Promise<void> => {
  try {
    const topicId = req.params.id;
    
    if (!topicId) {
      res.status(400).json({ error: 'Topic ID is required' });
      return;
    }
    
    const fileName = `${topicId}.json`;
    const filePath = join(dataFolder, fileName);
    
    // Check if file exists
    try {
      await access(filePath, constants.F_OK);
    } catch {
      res.status(404).json({ error: 'Topic file not found' });
      return;
    }
    
    // Delete the file
    await unlink(filePath);
    
    console.log(`✅ Topic deleted: ${filePath}`);
    
    res.json({ 
      success: true,
      message: 'Topic deleted successfully' 
    });
  } catch (error: any) {
    console.error('Error deleting topic:', error);
    res.status(500).json({ success: false, error: 'Failed to delete topic', message: error.message });
  }
});

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

/**
 * Start the server if this module is the main entry point.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url)) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);
