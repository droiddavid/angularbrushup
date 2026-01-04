# AI-Powered Topic Generation

This application now supports automatic generation of Angular topic content using Large Language Models (LLMs). You can use local models for privacy or cloud APIs for more powerful generation.

## Features

✅ **Auto-generate complete topic JSON** with subtopics, info tabs, visual diagrams, and animations
✅ **Multiple LLM providers** - OpenAI, Anthropic, Google, Azure, or local (Ollama)
✅ **Privacy-first** - Use local models to keep your data private
✅ **Flexible configuration** - Adjust temperature, max tokens, and model selection
✅ **One-click generation** - Add a new topic with AI in seconds

## Quick Start

### Option 1: Local LLM (Recommended for Privacy)

1. Install Ollama from [ollama.ai](https://ollama.ai)
2. Pull a model:
   ```bash
   ollama pull llama2
   # OR
   ollama pull mistral
   ```
3. In the Angular app:
   - Go to Admin Panel → Click "⚙️ LLM Settings"
   - Select "Local LLM" and enable it
   - Click "Test Connection" to verify
4. Back in Admin Panel:
   - Click "➕ Add Topic"
   - Enter ID and Title
   - Check "🤖 Generate content with AI"
   - Click "Save"
   - Wait 30-60 seconds for generation
   - Download the generated JSON file

### Option 2: OpenAI (GPT-4, GPT-3.5)

1. Get API key from [OpenAI Platform](https://platform.openai.com/api-keys)
2. In LLM Settings:
   - Select "OpenAI" provider and enable it
   - Enter your API key
   - Choose model (gpt-4, gpt-3.5-turbo)
3. Use the AI checkbox when adding topics

### Option 3: Anthropic (Claude)

1. Get API key from [Anthropic Console](https://console.anthropic.com)
2. In LLM Settings:
   - Select "Anthropic" provider and enable it
   - Enter your API key
   - Choose model (claude-3-opus, claude-3-sonnet)
3. Use the AI checkbox when adding topics

### Option 4: Google (Gemini)

1. Get API key from [Google AI Studio](https://makersuite.google.com/app/apikey)
2. In LLM Settings:
   - Select "Google" provider and enable it
   - Enter your API key
   - Model is pre-set to gemini-pro
3. Use the AI checkbox when adding topics

### Option 5: Azure OpenAI

1. Deploy a model in Azure OpenAI Service
2. Get your endpoint URL and API key
3. In LLM Settings:
   - Select "Azure OpenAI" provider and enable it
   - Enter endpoint (e.g., `https://your-resource.openai.azure.com/openai/deployments/your-deployment/chat/completions?api-version=2023-05-15`)
   - Enter API key
   - Enter your deployment name as the model
4. Use the AI checkbox when adding topics

## Configuration Options

- **Temperature** (0.0 - 2.0): Controls creativity
  - 0.0 = Deterministic, factual
  - 0.7 = Balanced (default)
  - 2.0 = Creative, varied
  
- **Max Tokens** (1000 - 8000): Maximum response length
  - 4000 = Default (sufficient for most topics)
  - Increase for very detailed topics

## Generated JSON Structure

The AI generates a complete JSON file with:

- **4 subtopics** (Basics, Advanced, Patterns, Best Practices)
- **3 tabs per subtopic** (Info, Visual, Animation)
- **Info tab**: Overview, key points, code examples, best practices, pitfalls
- **Visual tab**: Diagram with elements and connections
- **Animation tab**: Interactive animation reference

Example structure:
```json
{
  "id": "testing",
  "title": "Angular Testing",
  "description": "Overview of testing in Angular",
  "subtopics": [
    {
      "id": "testing-basics",
      "title": "Testing Basics",
      "tabs": {
        "info": { /* ... */ },
        "visual": { /* ... */ },
        "animation": { /* ... */ }
      }
    },
    // ... 3 more subtopics
  ]
}
```

## Workflow

1. **Configure LLM** (one-time setup):
   - Navigate to Admin Panel
   - Click "⚙️ LLM Settings"
   - Choose and configure a provider
   - Test the connection

2. **Generate a new topic**:
   - Go to Admin Panel
   - Click "➕ Add Topic"
   - Enter topic ID (e.g., `http-client`)
   - Enter topic title (e.g., `HTTP Client`)
   - Check "🤖 Generate content with AI"
   - Click "Save"
   - Wait for generation (30-60 seconds)

3. **Download and use**:
   - Click "💾 Download All Data as JSON Files"
   - Find your new topic file (`{topicId}.json`)
   - Place it in `/public/data/` folder
   - Refresh the app - new topic automatically loads!

## Troubleshooting

### "No LLM configured" error
- Go to LLM Settings and enable a provider
- Enter required API key or endpoint
- Click "Test Connection" to verify

### "Cannot connect to local LLM" error
- Make sure Ollama (or LM Studio) is running
- Default endpoint: `http://localhost:11434/api/generate`
- Check if the model is installed: `ollama list`

### "AI generation failed" error
- Check your API key is correct
- Verify you have sufficient quota/credits
- Try a different model or provider
- Check the browser console for detailed error messages

### Generation takes too long
- Local models: May take 30-120 seconds depending on your hardware
- Cloud APIs: Usually 10-30 seconds
- If it exceeds 2 minutes, try again or use a different provider

## Privacy & Security

- **Local models**: All data stays on your machine, no external calls
- **API keys**: Stored in browser localStorage, never sent to our servers
- **Cloud providers**: Data is sent to the respective API provider for generation
- **No tracking**: We don't collect or store any of your prompts or API keys

## Advanced Usage

### Custom Prompts
To customize the generation prompt, edit:
```typescript
src/app/services/llm-generation.service.ts
// Find the buildPrompt() method
```

### Custom Models
For Ollama, you can use any installed model:
```bash
ollama pull codellama
ollama pull mistral
ollama pull neural-chat
```

Then select the model name in LLM Settings.

### Multiple Topics
Generate multiple topics in sequence:
1. Add first topic with AI
2. Wait for completion
3. Download JSON
4. Add next topic
5. Repeat

## Technical Details

- **Service**: `LLMGenerationService` handles API calls
- **Config**: `LLMConfigService` manages settings and API keys
- **Storage**: Settings stored in browser localStorage
- **Prompt Engineering**: Structured prompt ensures consistent JSON format
- **Error Handling**: Graceful fallbacks and user-friendly error messages

## Support

For issues or feature requests:
- Check console logs for detailed error messages
- Verify your provider's API documentation
- Try the "Test Connection" button in LLM Settings
- Ensure your API key has sufficient permissions

---

**Note**: AI-generated content should be reviewed for accuracy. The LLM provides a solid starting point, but you may want to refine the content, code examples, and diagrams for your specific needs.
