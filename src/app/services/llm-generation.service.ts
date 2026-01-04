import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { LLMConfigService, LLMConfig, LLMProvider } from './llm-config.service';
import { TopicData, SubTopicData, VisualDiagramData, AnimationData } from './topics-data.service';

export interface LLMGenerationRequest {
  topicId: string;
  topicName?: string;
  context?: string;
}

@Injectable({
  providedIn: 'root'
})
export class LLMGenerationService {
  private readonly http = inject(HttpClient);
  private readonly configService = inject(LLMConfigService);

  /**
   * Generate HTML content for topic preview using configured LLM
   */
  generateTopicHTML(request: LLMGenerationRequest): Observable<string> {
    const config = this.configService.config();
    const provider = this.configService.getActiveProvider();

    if (!provider || !provider.enabled) {
      return throwError(() => new Error('No LLM provider configured. Please configure an LLM in settings.'));
    }

    console.log('Generating topic HTML with LLM:', { provider: provider.name, request });

    const prompt = this.buildHTMLPrompt(request);

    switch (provider.type) {
      case 'local':
        return this.generateHTMLWithLocal(prompt, config);
      case 'openai':
        return this.generateHTMLWithOpenAI(prompt, config);
      case 'anthropic':
        return this.generateHTMLWithAnthropic(prompt, config);
      case 'google':
        return this.generateHTMLWithGoogle(prompt, config);
      case 'azure':
        return this.generateHTMLWithAzure(prompt, config);
      default:
        return throwError(() => new Error('Unknown provider type'));
    }
  }

  /**
   * Generate visual diagrams and animations for an existing topic
   */
  generateVisualsForTopic(topicId: string, topicTitle: string, existingContent: string): Observable<{ diagram: VisualDiagramData; animation: AnimationData }> {
    const config = this.configService.config();
    const provider = this.configService.getActiveProvider();

    if (!provider || !provider.enabled) {
      return throwError(() => new Error('No LLM provider configured. Please configure an LLM in settings.'));
    }

    console.log('Generating visuals for topic:', { topicId, topicTitle });

    const prompt = this.buildVisualsPrompt(topicId, topicTitle, existingContent);

    let llmCall: Observable<string>;
    switch (provider.type) {
      case 'local':
        llmCall = this.generateHTMLWithLocal(prompt, config);
        break;
      case 'openai':
        llmCall = this.generateHTMLWithOpenAI(prompt, config);
        break;
      case 'anthropic':
        llmCall = this.generateHTMLWithAnthropic(prompt, config);
        break;
      case 'google':
        llmCall = this.generateHTMLWithGoogle(prompt, config);
        break;
      case 'azure':
        llmCall = this.generateHTMLWithAzure(prompt, config);
        break;
      default:
        return throwError(() => new Error('Unknown provider type'));
    }

    return llmCall.pipe(
      map(text => {
        const diagram = this.parseVisualDiagramFromText(text);
        const animation = this.parseAnimationFromText(text);
        return { diagram, animation };
      })
    );
  }

  /**
   * Update a specific section of an existing topic (e.g., update lifecycle hooks list)
   */
  updateTopicSection(
    topicId: string, 
    topicTitle: string, 
    sectionName: string, 
    sectionKey: string,
    specificField: 'overview' | 'keyPoints' | 'code' | 'bestPractices' | 'pitfalls',
    currentContent: string,
    updateInstructions?: string
  ): Observable<string> {
    const config = this.configService.config();
    const provider = this.configService.getActiveProvider();

    if (!provider || !provider.enabled) {
      return throwError(() => new Error('No LLM provider configured. Please configure an LLM in settings.'));
    }

    console.log('Updating topic section:', { topicId, sectionName, specificField });

    const prompt = this.buildSectionUpdatePrompt(
      topicId, 
      topicTitle, 
      sectionName, 
      specificField, 
      currentContent,
      updateInstructions
    );

    let llmCall: Observable<string>;
    switch (provider.type) {
      case 'local':
        llmCall = this.generateHTMLWithLocal(prompt, config);
        break;
      case 'openai':
        llmCall = this.generateHTMLWithOpenAI(prompt, config);
        break;
      case 'anthropic':
        llmCall = this.generateHTMLWithAnthropic(prompt, config);
        break;
      case 'google':
        llmCall = this.generateHTMLWithGoogle(prompt, config);
        break;
      case 'azure':
        llmCall = this.generateHTMLWithAzure(prompt, config);
        break;
      default:
        return throwError(() => new Error('Unknown provider type'));
    }

    return llmCall;
  }

  /**
   * Parse the LLM response to extract just the content (removes markdown headers)
   */
  parseUpdatedContent(text: string, fieldType: string): string {
    console.log('Parsing updated content:', { fieldType, rawText: text });
    
    // Remove markdown code blocks
    let cleaned = text.trim();
    cleaned = cleaned.replace(/```typescript\n?/g, '');
    cleaned = cleaned.replace(/```\n?/g, '');
    
    // Remove the section header if present
    const headerPatterns = [
      /### OVERVIEW\s*/i,
      /### KEY POINTS\s*/i,
      /### CODE EXAMPLE\s*/i,
      /### BEST PRACTICES\s*/i,
      /### COMMON PITFALLS\s*/i
    ];
    
    for (const pattern of headerPatterns) {
      cleaned = cleaned.replace(pattern, '');
    }
    
    // For key points, if it's still markdown list format, keep as-is for parsing later
    // For code, if it's still in triple backticks, extract it
    
    return cleaned.trim();
  }

  /**
   * Generate complete topic data using configured LLM (DEPRECATED - use generateTopicHTML instead)
   */
  generateTopicData(request: LLMGenerationRequest): Observable<TopicData> {
    const config = this.configService.config();
    const provider = this.configService.getActiveProvider();

    if (!provider || !provider.enabled) {
      return throwError(() => new Error('No LLM provider configured. Please configure an LLM in settings.'));
    }

    console.log('Generating topic data with LLM:', { provider: provider.name, request });

    const prompt = this.buildPrompt(request);

    switch (provider.type) {
      case 'local':
        return this.generateWithLocal(prompt, config);
      case 'openai':
        return this.generateWithOpenAI(prompt, config);
      case 'anthropic':
        return this.generateWithAnthropic(prompt, config);
      case 'google':
        return this.generateWithGoogle(prompt, config);
      case 'azure':
        return this.generateWithAzure(prompt, config);
      default:
        return throwError(() => new Error(`Unsupported provider type: ${provider.type}`));
    }
  }

  private buildPrompt(request: LLMGenerationRequest): string {
    const topicName = request.topicName || this.formatTopicName(request.topicId);
    
    return `You are an expert Angular developer creating educational content. Generate a complete JSON structure for an Angular topic about "${topicName}".

CRITICAL JSON RULES:
1. All code examples MUST escape special characters: use \\n for newlines, \\" for quotes, \\\\ for backslashes
2. Keep code examples SHORT (max 3-4 lines) to avoid JSON syntax errors
3. Do NOT include curly braces { } in code examples unless properly escaped
4. Output ONLY valid JSON - no markdown, no explanations, no extra text

The JSON must follow this EXACT structure with 4 subtopics, each containing info, visual, and animation tabs:

{
  "id": "${request.topicId}",
  "title": "${topicName}",
  "description": "Brief overview of ${topicName}",
  "subtopics": [
    {
      "id": "${request.topicId}-basics",
      "title": "${topicName} Basics",
      "tabs": {
        "info": {
          "overview": "Detailed explanation...",
          "keyPoints": ["Point 1", "Point 2", "Point 3"],
          "codeExample": "// TypeScript\\nimport { Component } from '@angular/core';",
          "bestPractices": ["Practice 1", "Practice 2"],
          "commonPitfalls": ["Pitfall 1", "Pitfall 2"]
        },
        "visual": {
          "diagram": {
            "type": "flowchart",
            "description": "Visual explanation...",
            "elements": [
              { "id": "step1", "label": "Step 1", "type": "rectangle" },
              { "id": "step2", "label": "Step 2", "type": "rectangle" }
            ],
            "connections": [
              { "from": "step1", "to": "step2", "label": "flow" }
            ]
          },
          "explanation": "How to read this diagram..."
        },
        "animation": {
          "type": "component-lifecycle",
          "title": "Interactive Animation",
          "description": "Animation showing the concept..."
        }
      }
    }
  ]
}

Requirements:
- Create EXACTLY 4 subtopics (basics, advanced, patterns, best-practices)
- Each subtopic MUST have all three tabs: info, visual, animation
- Use proper Angular terminology and concepts
- Code examples must be valid TypeScript/Angular code
- Visual diagrams should describe the concept clearly
- Animation type should reference one of the available animation components

CRITICAL: Return ONLY the raw JSON object. Do NOT wrap it in markdown code blocks (no \`\`\`json). Do NOT include any explanatory text before or after the JSON. Start your response with { and end with }.

Generate the complete JSON structure now:`;
  }

  private buildHTMLPrompt(request: LLMGenerationRequest): string {
    const topicName = request.topicName || this.formatTopicName(request.topicId);
    
    return `You are an expert Angular developer creating educational content. Generate comprehensive content for an Angular topic about "${topicName}".

IMPORTANT: Use this EXACT format with these section markers:

## SECTION: basics
### OVERVIEW
[Write a clear overview paragraph]

### KEY POINTS
Generate feature details as a JSON array. Each feature needs deep technical content:
\`\`\`json
[
  {
    "name": "Feature Name",
    "description": "Brief one-liner (10-15 words)",
    "explanation": "Senior-level explanation: Cover technical details, internal mechanics, when/why/how to use, edge cases, and performance considerations. 2-4 detailed paragraphs.",
    "example": "import { Component, OnChanges } from '@angular/core';\\n\\n@Component({...})\\nexport class Example implements OnChanges {\\n  ngOnChanges(changes: SimpleChanges) {\\n    // Complete working example\\n  }\\n}",
    "useCases": ["Specific scenario 1", "Specific scenario 2"],
    "bestPractices": ["Expert tip 1", "Expert tip 2"]
  }
]
\`\`\`

### CODE EXAMPLE
\`\`\`typescript
[Your TypeScript code here]
\`\`\`

### VISUAL DIAGRAM
Describe a visual diagram that illustrates this concept. Use this format:
DIAGRAM_TYPE: [flowchart|architecture|timeline|process|hierarchy|comparison]
ELEMENTS:
- [Element 1: Description and position]
- [Element 2: Description and position]
- [Element 3: Description and position]
CONNECTIONS:
- [Element 1] -> [Element 2]: [relationship description]
- [Element 2] -> [Element 3]: [relationship description]
COLOR_SCHEME: [primary color, secondary color, accent color]

### ANIMATION
Describe an interactive animation that demonstrates this concept:
ANIMATION_TYPE: [fade|slide|bounce|morph|flow|pulse]
STEPS:
1. [Initial state description]
2. [Transition description]
3. [Final state description]
DURATION: [milliseconds]
TRIGGER: [auto|click|hover]

### BEST PRACTICES
- [Best practice 1]
- [Best practice 2]

### COMMON PITFALLS
- [Pitfall 1]
- [Pitfall 2]

## SECTION: advanced
[Repeat the same structure as above with VISUAL DIAGRAM and ANIMATION]

## SECTION: patterns
[Repeat the same structure as above with VISUAL DIAGRAM and ANIMATION]

## SECTION: best-practices
[Repeat the same structure as above with VISUAL DIAGRAM and ANIMATION]

Generate comprehensive, professional content for each section. Keep code examples practical and realistic. Make visual diagrams and animations unique and relevant to the specific subtopic.`;
  }

  private buildSectionUpdatePrompt(
    topicId: string,
    topicTitle: string,
    sectionName: string,
    specificField: string,
    currentContent: string,
    updateInstructions?: string
  ): string {
    const fieldNames: { [key: string]: string } = {
      'overview': 'OVERVIEW',
      'keyPoints': 'KEY POINTS',
      'code': 'CODE EXAMPLE',
      'bestPractices': 'BEST PRACTICES',
      'pitfalls': 'COMMON PITFALLS'
    };

    const fieldName = fieldNames[specificField] || specificField.toUpperCase();
    const instructions = updateInstructions || `Update and enhance the ${fieldName} to be comprehensive and current`;

    // Special handling for lifecycle hooks
    let additionalContext = '';
    if (topicId === 'components' && specificField === 'keyPoints') {
      additionalContext = `\n\nIMPORTANT: For Angular component lifecycle hooks, you MUST include ALL 8 lifecycle hooks:
1. ngOnChanges - Responds to input property changes
2. ngOnInit - Initializes the component
3. ngDoCheck - Custom change detection
4. ngAfterContentInit - After content projection initialized
5. ngAfterContentChecked - After content checked
6. ngAfterViewInit - After view initialization
7. ngAfterViewChecked - After view checked
8. ngOnDestroy - Cleanup logic

DO NOT omit any of these hooks. Include detailed information for each one.`;
    }

    return `You are an expert Angular developer. Update the ${fieldName} section for the Angular topic "${topicTitle}" (${sectionName} section).

CURRENT CONTENT:
${currentContent}

TASK: ${instructions}${additionalContext}

REQUIREMENTS:
- Be comprehensive and include ALL relevant items (e.g., all lifecycle hooks, all important features)
- Use current Angular best practices (Angular 20+)
- Be accurate and technically correct
- Keep the same format as shown below

OUTPUT FORMAT:
${this.getFieldFormat(specificField)}

Generate ONLY the ${fieldName} section content. No explanations, no extra text.`;
  }

  private getFieldFormat(fieldType: string): string {
    switch (fieldType) {
      case 'overview':
        return `A clear, concise paragraph explaining the concept. 2-4 sentences.`;
      
      case 'keyPoints':
        return `### KEY POINTS
Generate a VALID JSON array. Follow this EXACT structure:

[
  {
    "name": "FeatureName",
    "description": "One sentence summary (10-15 words)",
    "explanation": "<p>First paragraph explaining the concept in detail.</p><p>Second paragraph covering when to use it and why it's important.</p><p>Third paragraph discussing internal mechanics and best practices.</p><ul><li>Key point 1</li><li>Key point 2</li><li>Key point 3</li></ul>",
    "example": "import { Component } from '@angular/core';\\n\\n@Component({\\n  selector: 'app-example'\\n})\\nexport class ExampleComponent {\\n  // Complete working example here\\n}",
    "useCases": [
      "Use case 1: specific scenario",
      "Use case 2: another scenario",
      "Use case 3: practical example"
    ],
    "bestPractices": [
      "Best practice 1: specific tip",
      "Best practice 2: expert recommendation",
      "Best practice 3: common pattern"
    ]
  }
]

CRITICAL RULES:
1. "explanation" MUST be a SINGLE STRING with HTML tags inside it, NOT an array
2. Use <p></p> for paragraphs, <strong></strong> for emphasis, <code></code> for inline code
3. Escape special characters: use \\n for newlines in code examples
4. "example" must be a single string with complete TypeScript code
5. "useCases" and "bestPractices" are arrays of strings

CRITICAL: If generating lifecycle hooks, include ALL 8 hooks:
- ngOnChanges (input change detection)
- ngOnInit (initialization)  
- ngDoCheck (custom change detection)
- ngAfterContentInit (content projection initialized)
- ngAfterContentChecked (content projection checked)
- ngAfterViewInit (view initialized)
- ngAfterViewChecked (view checked)
- ngOnDestroy (cleanup)

Output ONLY the JSON array, nothing else. No markdown, no explanations.`;
      
      case 'code':
        return `### CODE EXAMPLE
\`\`\`typescript
[Your TypeScript code here - keep it practical and realistic]
\`\`\``;
      
      case 'bestPractices':
        return `### BEST PRACTICES
- [Best practice 1]
- [Best practice 2]
- [Best practice 3]
- [Add more as needed]`;
      
      case 'pitfalls':
        return `### COMMON PITFALLS
- [Pitfall 1]
- [Pitfall 2]
- [Pitfall 3]
- [Add more as needed]`;
      
      default:
        return `Provide the updated content in the appropriate format.`;
    }
  }

  private buildVisualsPrompt(topicId: string, topicTitle: string, existingContent: string): string {
    return `You are an expert Angular developer creating visual content. Generate visual diagrams and animations for the Angular topic "${topicTitle}".

CONTEXT:
The existing content is: ${existingContent.substring(0, 500)}...

TASK:
Create visual representations for this topic. Output ONLY the sections below with no additional text:

### VISUAL DIAGRAM
Describe a visual diagram that illustrates this Angular concept. Use this format:
DIAGRAM_TYPE: [flowchart|architecture|timeline|process|hierarchy|comparison]
ELEMENTS:
- [Element 1: Description and position/role in the diagram]
- [Element 2: Description and position/role in the diagram]
- [Element 3: Description and position/role in the diagram]
- [Add 3-6 relevant elements]
CONNECTIONS:
- [Element 1] -> [Element 2]: [relationship description]
- [Element 2] -> [Element 3]: [relationship description]
- [Add connections showing data flow or relationships]
COLOR_SCHEME: [primary color hex, secondary color hex, accent color hex]

### ANIMATION
Describe an interactive animation that demonstrates this Angular concept:
ANIMATION_TYPE: [fade|slide|bounce|morph|flow|pulse]
STEPS:
1. [Initial state description - what the user sees first]
2. [Transition description - what changes]
3. [Mid-point state - intermediate step if needed]
4. [Final state description - the end result]
DURATION: [2000-4000 milliseconds recommended]
TRIGGER: [auto|click|hover]

Generate professional, educational visual content that helps developers understand ${topicTitle}.`;
  }

  private formatTopicName(topicId: string): string {
    return topicId
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  private generateWithLocal(prompt: string, config: LLMConfig): Observable<TopicData> {
    const endpoint = config.endpoint || 'http://localhost:11434/api/generate';
    const model = config.model || 'llama2';

    // Prepend strict JSON instruction
    const enhancedPrompt = `You must respond with ONLY valid JSON. No explanations, no markdown, no extra text.

${prompt}

Remember: Output must be ONLY the JSON object starting with { and ending with }. Nothing else.`;

    const body = {
      model: model,
      prompt: enhancedPrompt,
      stream: false,
      options: {
        temperature: config.temperature || 0.7,
        num_predict: config.maxTokens || 8000  // Increased from 4000 to prevent truncation
      }
    };

    return this.http.post<any>(endpoint, body).pipe(
      map(response => {
        const text = response.response || response.text || '';
        return this.parseJSONResponse(text);
      }),
      catchError(error => {
        console.error('Local LLM generation failed:', error);
        return throwError(() => new Error(`Local LLM error: ${error.message}. Make sure Ollama or LM Studio is running.`));
      })
    );
  }

  private generateWithOpenAI(prompt: string, config: LLMConfig): Observable<TopicData> {
    if (!config.apiKey) {
      return throwError(() => new Error('OpenAI API key not configured'));
    }

    const endpoint = 'https://api.openai.com/v1/chat/completions';
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${config.apiKey}`
    });

    const body = {
      model: config.model || 'gpt-4',
      messages: [
        { role: 'system', content: 'You are an expert Angular developer. Return only valid JSON.' },
        { role: 'user', content: prompt }
      ],
      temperature: config.temperature || 0.7,
      max_tokens: config.maxTokens || 4000
    };

    return this.http.post<any>(endpoint, body, { headers }).pipe(
      map(response => {
        const text = response.choices[0].message.content;
        return this.parseJSONResponse(text);
      }),
      catchError(error => {
        console.error('OpenAI generation failed:', error);
        return throwError(() => new Error(`OpenAI error: ${error.error?.error?.message || error.message}`));
      })
    );
  }

  private generateWithAnthropic(prompt: string, config: LLMConfig): Observable<TopicData> {
    if (!config.apiKey) {
      return throwError(() => new Error('Anthropic API key not configured'));
    }

    const endpoint = 'https://api.anthropic.com/v1/messages';
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'x-api-key': config.apiKey,
      'anthropic-version': '2023-06-01'
    });

    const body = {
      model: config.model || 'claude-3-sonnet-20240229',
      max_tokens: config.maxTokens || 4000,
      messages: [
        { role: 'user', content: prompt }
      ],
      temperature: config.temperature || 0.7
    };

    return this.http.post<any>(endpoint, body, { headers }).pipe(
      map(response => {
        const text = response.content[0].text;
        return this.parseJSONResponse(text);
      }),
      catchError(error => {
        console.error('Anthropic generation failed:', error);
        return throwError(() => new Error(`Anthropic error: ${error.error?.error?.message || error.message}`));
      })
    );
  }

  private generateWithGoogle(prompt: string, config: LLMConfig): Observable<TopicData> {
    if (!config.apiKey) {
      return throwError(() => new Error('Google API key not configured'));
    }

    const model = config.model || 'gemini-pro';
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${config.apiKey}`;
    
    const body = {
      contents: [{
        parts: [{ text: prompt }]
      }],
      generationConfig: {
        temperature: config.temperature || 0.7,
        maxOutputTokens: config.maxTokens || 4000
      }
    };

    return this.http.post<any>(endpoint, body).pipe(
      map(response => {
        const text = response.candidates[0].content.parts[0].text;
        return this.parseJSONResponse(text);
      }),
      catchError(error => {
        console.error('Google generation failed:', error);
        return throwError(() => new Error(`Google error: ${error.error?.error?.message || error.message}`));
      })
    );
  }

  private generateWithAzure(prompt: string, config: LLMConfig): Observable<TopicData> {
    if (!config.apiKey || !config.endpoint) {
      return throwError(() => new Error('Azure OpenAI API key and endpoint not configured'));
    }

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'api-key': config.apiKey
    });

    const body = {
      messages: [
        { role: 'system', content: 'You are an expert Angular developer. Return only valid JSON.' },
        { role: 'user', content: prompt }
      ],
      temperature: config.temperature || 0.7,
      max_tokens: config.maxTokens || 4000
    };

    return this.http.post<any>(config.endpoint, body, { headers }).pipe(
      map(response => {
        const text = response.choices[0].message.content;
        return this.parseJSONResponse(text);
      }),
      catchError(error => {
        console.error('Azure OpenAI generation failed:', error);
        return throwError(() => new Error(`Azure error: ${error.error?.error?.message || error.message}`));
      })
    );
  }

  // ============ HTML Generation Methods ============

  private generateHTMLWithLocal(prompt: string, config: LLMConfig): Observable<string> {
    const endpoint = config.endpoint || 'http://localhost:11434/api/generate';
    const model = config.model || 'llama2';

    const body = {
      model: model,
      prompt: prompt,
      stream: false,
      options: {
        temperature: config.temperature || 0.7,
        num_predict: config.maxTokens || 8000
      }
    };

    return this.http.post<any>(endpoint, body).pipe(
      map(response => {
        const html = response.response || response.text || '';
        console.log('Generated HTML length:', html.length, 'characters');
        return this.cleanHTMLResponse(html);
      }),
      catchError(error => {
        console.error('Local LLM HTML generation failed:', error);
        return throwError(() => new Error(`Local LLM error: ${error.message}. Make sure Ollama or LM Studio is running.`));
      })
    );
  }

  private generateHTMLWithOpenAI(prompt: string, config: LLMConfig): Observable<string> {
    if (!config.apiKey) {
      return throwError(() => new Error('OpenAI API key not configured'));
    }

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${config.apiKey}`
    });

    const body = {
      model: config.model || 'gpt-4',
      messages: [
        { role: 'system', content: 'You are an expert Angular developer creating educational HTML content.' },
        { role: 'user', content: prompt }
      ],
      temperature: config.temperature || 0.7,
      max_tokens: config.maxTokens || 4000
    };

    const endpoint = config.endpoint || 'https://api.openai.com/v1/chat/completions';

    return this.http.post<any>(endpoint, body, { headers }).pipe(
      map(response => {
        const html = response.choices[0].message.content;
        return this.cleanHTMLResponse(html);
      }),
      catchError(error => {
        console.error('OpenAI HTML generation failed:', error);
        return throwError(() => new Error(`OpenAI error: ${error.error?.error?.message || error.message}`));
      })
    );
  }

  private generateHTMLWithAnthropic(prompt: string, config: LLMConfig): Observable<string> {
    if (!config.apiKey) {
      return throwError(() => new Error('Anthropic API key not configured'));
    }

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'x-api-key': config.apiKey,
      'anthropic-version': '2023-06-01'
    });

    const body = {
      model: config.model || 'claude-3-sonnet-20240229',
      messages: [
        { role: 'user', content: prompt }
      ],
      temperature: config.temperature || 0.7,
      max_tokens: config.maxTokens || 4000
    };

    const endpoint = config.endpoint || 'https://api.anthropic.com/v1/messages';

    return this.http.post<any>(endpoint, body, { headers }).pipe(
      map(response => {
        const html = response.content[0].text;
        return this.cleanHTMLResponse(html);
      }),
      catchError(error => {
        console.error('Anthropic HTML generation failed:', error);
        return throwError(() => new Error(`Anthropic error: ${error.error?.error?.message || error.message}`));
      })
    );
  }

  private generateHTMLWithGoogle(prompt: string, config: LLMConfig): Observable<string> {
    if (!config.apiKey) {
      return throwError(() => new Error('Google API key not configured'));
    }

    const endpoint = config.endpoint || `https://generativelanguage.googleapis.com/v1beta/models/${config.model || 'gemini-pro'}:generateContent?key=${config.apiKey}`;

    const body = {
      contents: [
        {
          parts: [
            { text: prompt }
          ]
        }
      ],
      generationConfig: {
        temperature: config.temperature || 0.7,
        maxOutputTokens: config.maxTokens || 4000
      }
    };

    return this.http.post<any>(endpoint, body).pipe(
      map(response => {
        const html = response.candidates[0].content.parts[0].text;
        return this.cleanHTMLResponse(html);
      }),
      catchError(error => {
        console.error('Google HTML generation failed:', error);
        return throwError(() => new Error(`Google error: ${error.error?.error?.message || error.message}`));
      })
    );
  }

  private generateHTMLWithAzure(prompt: string, config: LLMConfig): Observable<string> {
    if (!config.apiKey || !config.endpoint) {
      return throwError(() => new Error('Azure OpenAI API key and endpoint not configured'));
    }

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'api-key': config.apiKey
    });

    const body = {
      messages: [
        { role: 'system', content: 'You are an expert Angular developer creating educational HTML content.' },
        { role: 'user', content: prompt }
      ],
      temperature: config.temperature || 0.7,
      max_tokens: config.maxTokens || 4000
    };

    return this.http.post<any>(config.endpoint, body, { headers }).pipe(
      map(response => {
        const html = response.choices[0].message.content;
        return this.cleanHTMLResponse(html);
      }),
      catchError(error => {
        console.error('Azure OpenAI HTML generation failed:', error);
        return throwError(() => new Error(`Azure error: ${error.error?.error?.message || error.message}`));
      })
    );
  }

  private cleanHTMLResponse(html: string): string {
    // Remove markdown code blocks if present
    html = html.trim();
    
    // Remove ```html and ``` markers
    html = html.replace(/^```html\s*/i, '');
    html = html.replace(/^```\s*/, '');
    html = html.replace(/```\s*$/, '');
    
    return html.trim();
  }

  /**
   * Convert structured text/HTML response to TopicData JSON format
   */
  convertTextToTopicData(text: string, topicId: string, topicTitle: string): TopicData {
    console.log('🔄 Converting text to TopicData...');
    console.log('Text length:', text.length);
    console.log('First 500 chars:', text.substring(0, 500));
    
    const sections = this.parseSections(text);
    console.log('Parsed sections:', Object.keys(sections));
    
    const subTopics: { [key: string]: SubTopicData } = {};
    
    // Expected sections: basics, advanced, patterns, best-practices
    const sectionKeys = ['basics', 'advanced', 'patterns', 'best-practices'];
    
    sectionKeys.forEach(sectionKey => {
      const sectionData = sections[sectionKey];
      if (sectionData) {
        subTopics[sectionKey] = {
          id: sectionKey,
          label: this.formatSectionLabel(sectionKey),
          tabs: {
            info: {
              title: sectionData.title,
              description: sectionData.overview || 'Overview of ' + this.formatSectionLabel(sectionKey),
              features: sectionData.keyPoints || [],
              code: {
                title: 'Example Code',
                snippet: sectionData.codeExample || '// No code example provided'
              }
            },
            visual: {
              title: 'Visual Representation',
              type: sectionData.visualDiagram?.type || 'diagram',
              diagram: sectionData.visualDiagram
            },
            animation: {
              title: 'Animation',
              description: 'Interactive demonstration of ' + this.formatSectionLabel(sectionKey),
              animationType: sectionData.animation?.type || 'fade',
              animationData: sectionData.animation
            }
          }
        };
      }
    });

    return {
      id: topicId,
      title: topicTitle,
      subTopics
    };
  }

  private parseSections(text: string): any {
    const sections: any = {};
    
    // Split by section markers
    const sectionRegex = /## SECTION: (\w+(?:-\w+)*)/gi;
    const matches = [...text.matchAll(sectionRegex)];
    
    matches.forEach((match, index) => {
      const sectionName = match[1].toLowerCase();
      const startPos = match.index! + match[0].length;
      const endPos = index < matches.length - 1 ? matches[index + 1].index! : text.length;
      const sectionContent = text.substring(startPos, endPos).trim();
      
      sections[sectionName] = this.parseSection(sectionContent, sectionName);
    });
    
    return sections;
  }

  private parseSection(content: string, sectionName: string): any {
    const result: any = {
      title: this.formatSectionLabel(sectionName),
      overview: '',
      keyPoints: [],
      codeExample: '',
      visualDiagram: null,
      animation: null,
      bestPractices: [],
      commonPitfalls: []
    };

    // Extract overview
    const overviewMatch = content.match(/### OVERVIEW\s*([\s\S]*?)(?=###|$)/i);
    if (overviewMatch) {
      result.overview = overviewMatch[1].trim();
    }

    // Extract key points
    const keyPointsMatch = content.match(/### KEY POINTS\s*([\s\S]*?)(?=###|$)/i);
    if (keyPointsMatch) {
      result.keyPoints = this.extractListItems(keyPointsMatch[1]);
    }

    // Extract code example
    const codeMatch = content.match(/### CODE EXAMPLE\s*```(?:typescript|javascript|ts|js)?\s*([\s\S]*?)```/i);
    if (codeMatch) {
      result.codeExample = codeMatch[1].trim();
    }

    // Extract visual diagram
    const visualMatch = content.match(/### VISUAL DIAGRAM\s*([\s\S]*?)(?=###|$)/i);
    if (visualMatch) {
      result.visualDiagram = this.parseVisualDiagram(visualMatch[1].trim());
    }

    // Extract animation
    const animationMatch = content.match(/### ANIMATION\s*([\s\S]*?)(?=###|$)/i);
    if (animationMatch) {
      result.animation = this.parseAnimation(animationMatch[1].trim());
    }

    // Extract best practices
    const bestPracticesMatch = content.match(/### BEST PRACTICES\s*([\s\S]*?)(?=###|$)/i);
    if (bestPracticesMatch) {
      result.bestPractices = this.extractListItems(bestPracticesMatch[1]);
    }

    // Extract common pitfalls
    const pitfallsMatch = content.match(/### COMMON PITFALLS\s*([\s\S]*?)(?=###|$)/i);
    if (pitfallsMatch) {
      result.commonPitfalls = this.extractListItems(pitfallsMatch[1]);
    }

    return result;
  }

  private parseVisualDiagram(text: string): any {
    const diagram: any = {
      type: 'flowchart',
      elements: [],
      connections: [],
      colorScheme: ['#4CAF50', '#2196F3', '#FF9800']
    };

    // Extract diagram type
    const typeMatch = text.match(/DIAGRAM_TYPE:\s*(\w+)/i);
    if (typeMatch) {
      diagram.type = typeMatch[1].toLowerCase();
    }

    // Extract elements
    const elementsMatch = text.match(/ELEMENTS:\s*([\s\S]*?)(?=CONNECTIONS:|COLOR_SCHEME:|$)/i);
    if (elementsMatch) {
      diagram.elements = this.extractListItems(elementsMatch[1]);
    }

    // Extract connections
    const connectionsMatch = text.match(/CONNECTIONS:\s*([\s\S]*?)(?=COLOR_SCHEME:|$)/i);
    if (connectionsMatch) {
      diagram.connections = this.extractListItems(connectionsMatch[1]);
    }

    // Extract color scheme
    const colorMatch = text.match(/COLOR_SCHEME:\s*\[(.*?)\]/i);
    if (colorMatch) {
      diagram.colorScheme = colorMatch[1].split(',').map((c: string) => c.trim());
    }

    return diagram;
  }

  private parseAnimation(text: string): any {
    const animation: any = {
      type: 'fade',
      steps: [],
      duration: 2000,
      trigger: 'auto'
    };

    // Extract animation type
    const typeMatch = text.match(/ANIMATION_TYPE:\s*(\w+)/i);
    if (typeMatch) {
      animation.type = typeMatch[1].toLowerCase();
    }

    // Extract steps
    const stepsMatch = text.match(/STEPS:\s*([\s\S]*?)(?=DURATION:|TRIGGER:|$)/i);
    if (stepsMatch) {
      animation.steps = this.extractListItems(stepsMatch[1]);
    }

    // Extract duration
    const durationMatch = text.match(/DURATION:\s*(\d+)/i);
    if (durationMatch) {
      animation.duration = parseInt(durationMatch[1], 10);
    }

    // Extract trigger
    const triggerMatch = text.match(/TRIGGER:\s*(\w+)/i);
    if (triggerMatch) {
      animation.trigger = triggerMatch[1].toLowerCase();
    }

    return animation;
  }

  private extractListItems(text: string): string[] | any[] {
    // First, try to parse as JSON array (for FeatureDetail objects)
    try {
      // Remove markdown code blocks if present
      let cleaned = text.trim();
      
      // Extract JSON from code blocks
      const jsonBlockMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/);
      if (jsonBlockMatch) {
        cleaned = jsonBlockMatch[1].trim();
      }
      
      // Try to find JSON array
      const jsonMatch = cleaned.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        let jsonStr = jsonMatch[0];
        
        // Fix common AI mistakes in JSON
        // 1. Fix "explanation" field if it's an array instead of string
        jsonStr = this.fixMalformedExplanation(jsonStr);
        
        const parsed = JSON.parse(jsonStr);
        
        // Check if it's an array of FeatureDetail objects
        if (Array.isArray(parsed) && parsed.length > 0) {
          const firstItem = parsed[0];
          
          // If first item is an object with required FeatureDetail properties
          if (typeof firstItem === 'object' && firstItem !== null && 
              'name' in firstItem && 'description' in firstItem) {
            
            // Validate and fix each item
            const validatedItems = parsed.map(item => this.validateFeatureDetail(item)).filter(Boolean);
            
            if (validatedItems.length > 0) {
              console.log('Parsed and validated FeatureDetail array:', validatedItems);
              return validatedItems;
            }
          }
        }
      }
    } catch (e) {
      // JSON parsing failed, fall through to markdown list parsing
      console.log('JSON parsing failed, falling back to markdown list:', e);
    }
    
    // Fallback: Parse as markdown list (legacy format)
    const items: string[] = [];
    const lines = text.split('\n');
    
    lines.forEach(line => {
      const trimmed = line.trim();
      if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        items.push(trimmed.substring(2).trim());
      } else if (trimmed.match(/^\d+\.\s/)) {
        items.push(trimmed.replace(/^\d+\.\s/, '').trim());
      }
    });
    
    return items.filter(item => item.length > 0);
  }

  /**
   * Fix malformed explanation field in JSON
   * AI sometimes generates explanation as an array instead of a single HTML string
   */
  private fixMalformedExplanation(jsonStr: string): string {
    try {
      // Parse to check structure
      const tempParsed = JSON.parse(jsonStr);
      
      if (Array.isArray(tempParsed)) {
        tempParsed.forEach((item, index) => {
          if (item.explanation && Array.isArray(item.explanation)) {
            // Convert array to HTML string
            const htmlParts: string[] = [];
            
            item.explanation.forEach((part: any) => {
              if (typeof part === 'string') {
                // Check if it's already HTML
                if (part.includes('<p>') || part.includes('<strong>') || part.includes('<ul>')) {
                  htmlParts.push(part);
                } else {
                  // Wrap plain text in <p> tags
                  htmlParts.push(`<p>${part}</p>`);
                }
              }
            });
            
            item.explanation = htmlParts.join('');
          }
          
          // Fix empty examples
          if (item.example === '' || item.example === '``') {
            item.example = `// Example for ${item.name}\n// Add implementation here`;
          }
        });
        
        return JSON.stringify(tempParsed);
      }
    } catch (e) {
      // If parsing fails, return original
      console.error('Error fixing malformed explanation:', e);
    }
    
    return jsonStr;
  }

  /**
   * Validate and clean a FeatureDetail object
   */
  private validateFeatureDetail(item: any): any {
    if (!item || typeof item !== 'object') {
      return null;
    }
    
    // Must have name and description
    if (!item.name || !item.description) {
      console.warn('Invalid FeatureDetail: missing name or description', item);
      return null;
    }
    
    // Ensure explanation is a string
    if (Array.isArray(item.explanation)) {
      const htmlParts: string[] = [];
      item.explanation.forEach((part: any) => {
        if (typeof part === 'string') {
          if (part.includes('<')) {
            htmlParts.push(part);
          } else {
            htmlParts.push(`<p>${part}</p>`);
          }
        }
      });
      item.explanation = htmlParts.join('');
    } else if (!item.explanation) {
      item.explanation = `<p>${item.description}</p>`;
    }
    
    // Ensure example is a string
    if (!item.example || item.example === '' || item.example === '``') {
      item.example = `// Example for ${item.name}\nimport { Component } from '@angular/core';\n\n@Component({\n  selector: 'app-example'\n})\nexport class ExampleComponent {\n  // Implementation here\n}`;
    }
    
    // Ensure arrays exist
    if (!Array.isArray(item.useCases)) {
      item.useCases = [`Using ${item.name} in Angular applications`];
    }
    
    if (!Array.isArray(item.bestPractices)) {
      item.bestPractices = [`Follow Angular best practices when using ${item.name}`];
    }
    
    return {
      name: item.name,
      description: item.description,
      explanation: item.explanation,
      example: item.example,
      useCases: item.useCases,
      bestPractices: item.bestPractices
    };
  }

  private formatSectionLabel(sectionKey: string): string {
    return sectionKey
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  /**
   * Parse visual diagram from LLM text response
   */
  private parseVisualDiagramFromText(text: string): VisualDiagramData {
    const visualMatch = text.match(/### VISUAL DIAGRAM\s*([\s\S]*?)(?=###|$)/i);
    if (visualMatch) {
      return this.parseVisualDiagram(visualMatch[1].trim());
    }
    
    // Default fallback
    return {
      type: 'flowchart',
      elements: ['Component', 'Service', 'Module'],
      connections: ['Component -> Service: uses', 'Module -> Component: declares'],
      colorScheme: ['#4CAF50', '#2196F3', '#FF9800']
    };
  }

  /**
   * Parse animation from LLM text response
   */
  private parseAnimationFromText(text: string): AnimationData {
    const animationMatch = text.match(/### ANIMATION\s*([\s\S]*?)(?=###|$)/i);
    if (animationMatch) {
      return this.parseAnimation(animationMatch[1].trim());
    }
    
    // Default fallback
    return {
      type: 'fade',
      steps: ['Initial state', 'Transition begins', 'Animation completes'],
      duration: 2000,
      trigger: 'auto'
    };
  }

  // ============ JSON Parsing Methods (Deprecated) ============

  private parseJSONResponse(text: string): TopicData {
    console.log('Raw LLM response:', text);
    console.log('Response length:', text.length, 'characters');
    
    // Remove markdown code blocks and extract JSON
    let cleanedText = text.trim();
    
    // Look for JSON between ```json and ``` markers
    const jsonMatch = cleanedText.match(/```json\s*\n([\s\S]*?)\n```/);
    if (jsonMatch) {
      cleanedText = jsonMatch[1].trim();
    } else {
      // Try to find JSON between ``` markers
      const codeMatch = cleanedText.match(/```\s*\n([\s\S]*?)\n```/);
      if (codeMatch) {
        cleanedText = codeMatch[1].trim();
      } else {
        // No code blocks, try to find JSON object directly
        const jsonStart = cleanedText.indexOf('{');
        const jsonEnd = cleanedText.lastIndexOf('}');
        if (jsonStart !== -1 && jsonEnd !== -1) {
          cleanedText = cleanedText.substring(jsonStart, jsonEnd + 1);
        }
      }
    }
    
    cleanedText = cleanedText.trim();
    
    // Try to repair common JSON issues with advanced completion
    cleanedText = this.smartRepairJSON(cleanedText);
    
    console.log('Cleaned JSON (first 500 chars):', cleanedText.substring(0, 500) + '...');
    console.log('Cleaned JSON (last 200 chars):', '...' + cleanedText.substring(cleanedText.length - 200));

    try {
      const parsed = JSON.parse(cleanedText);
      
      // Validate structure
      if (!parsed.id || !parsed.title || !parsed.subtopics || !Array.isArray(parsed.subtopics)) {
        throw new Error('Invalid topic structure returned by LLM');
      }
      
      // Ensure we have exactly 4 subtopics
      if (parsed.subtopics.length !== 4) {
        console.warn(`Expected 4 subtopics, got ${parsed.subtopics.length}`);
        // Take first 4 if more, or log warning if less
        parsed.subtopics = parsed.subtopics.slice(0, 4);
      }

      console.log('Successfully parsed topic:', parsed.id, 'with', parsed.subtopics.length, 'subtopics');
      return parsed as TopicData;
    } catch (error) {
      console.error('Failed to parse LLM response.');
      console.error('Parse error:', error);
      console.error('Problematic JSON (first 1000 chars):', cleanedText.substring(0, 1000));
      console.error('---');
      console.error('The LLM is generating JSON with unclosed strings or other syntax errors.');
      console.error('Recommendation: Try a different model or use a cloud provider like OpenAI/Anthropic.');
      console.error('---');
      throw new Error('LLM returned invalid JSON. The model may not be suitable for structured output. Try using a different model (e.g., llama3, mistral, codellama) or switch to a cloud provider.');
    }
  }

  private smartRepairJSON(json: string): string {
    console.log('Starting smart JSON repair...');
    
    // Step 1: Try parsing as-is
    try {
      JSON.parse(json);
      console.log('JSON is already valid!');
      return json;
    } catch (e) {
      console.log('JSON has errors, attempting repair...');
    }
    
    // Step 2: Build a stack-based completion system
    const stack: Array<{ type: '{' | '[', pos: number, closed: boolean }> = [];
    let inString = false;
    let escapeNext = false;
    
    for (let i = 0; i < json.length; i++) {
      const char = json[i];
      
      if (escapeNext) {
        escapeNext = false;
        continue;
      }
      
      if (char === '\\') {
        escapeNext = true;
        continue;
      }
      
      if (char === '"') {
        inString = !inString;
        continue;
      }
      
      if (inString) continue;
      
      if (char === '{') {
        stack.push({ type: '{', pos: i, closed: false });
      } else if (char === '[') {
        stack.push({ type: '[', pos: i, closed: false });
      } else if (char === '}') {
        // Find the last unclosed {
        for (let j = stack.length - 1; j >= 0; j--) {
          if (stack[j].type === '{' && !stack[j].closed) {
            stack[j].closed = true;
            break;
          }
        }
      } else if (char === ']') {
        // Find the last unclosed [
        for (let j = stack.length - 1; j >= 0; j--) {
          if (stack[j].type === '[' && !stack[j].closed) {
            stack[j].closed = true;
            break;
          }
        }
      }
    }
    
    // Step 3: Add missing closing brackets/braces
    let completion = '';
    for (let i = stack.length - 1; i >= 0; i--) {
      if (!stack[i].closed) {
        if (stack[i].type === '{') {
          completion += '\n}';
          console.log(`Added missing } for { at position ${stack[i].pos}`);
        } else {
          completion += '\n]';
          console.log(`Added missing ] for [ at position ${stack[i].pos}`);
        }
      }
    }
    
    if (completion) {
      json += completion;
      console.log('Added completions:', completion.replace(/\n/g, ''));
    }
    
    // Step 4: Remove trailing commas
    json = json.replace(/,(\s*[}\]])/g, '$1');
    
    // Step 5: Try parsing again
    try {
      JSON.parse(json);
      console.log('✓ JSON repair successful!');
      return json;
    } catch (e: any) {
      console.error('✗ JSON repair failed:', e.message);
      return json;  // Return it anyway, let the caller handle the error
    }
  }

  private repairJSON(json: string): string {
    console.log('Starting JSON repair...');
    
    // Strategy: Character-by-character parsing with state machine
    let result = '';
    let i = 0;
    let inString = false;
    let afterColon = false;
    let depth = 0;
    
    while (i < json.length) {
      const char = json[i];
      const prevChar = i > 0 ? json[i - 1] : '';
      const nextChar = i < json.length - 1 ? json[i + 1] : '';
      
      // Track object/array depth
      if (!inString) {
        if (char === '{' || char === '[') depth++;
        if (char === '}' || char === ']') depth--;
      }
      
      // Handle quotes
      if (char === '"' && prevChar !== '\\') {
        if (!inString) {
          // Starting a string
          inString = true;
          result += char;
          
          // Check if this is a value string (after colon and optional whitespace)
          let j = i - 1;
          while (j >= 0 && (json[j] === ' ' || json[j] === '\n' || json[j] === '\r' || json[j] === '\t')) {
            j--;
          }
          afterColon = j >= 0 && json[j] === ':';
        } else {
          // We're in a string - check if this is the closing quote
          // It's a closing quote if followed by: comma, newline, }, ], or whitespace then one of those
          let j = i + 1;
          while (j < json.length && (json[j] === ' ' || json[j] === '\t')) {
            j++;
          }
          const followingChar = j < json.length ? json[j] : '';
          
          if (followingChar === ',' || followingChar === '\n' || followingChar === '\r' || 
              followingChar === '}' || followingChar === ']' || followingChar === ':' || j >= json.length) {
            // This is the closing quote
            inString = false;
            afterColon = false;
            result += char;
          } else if (afterColon) {
            // We're in a value string and found an unescaped quote - escape it
            result += '\\"';
            console.log(`Escaped quote at position ${i}`);
          } else {
            // In a key string with embedded quote - this shouldn't happen but escape it
            result += '\\"';
            console.log(`Escaped quote in key at position ${i}`);
          }
        }
      } else {
        result += char;
      }
      
      i++;
    }
    
    json = result;
    console.log('Quote escaping complete');
    
    // Step 2: Remove any trailing commas before closing braces/brackets
    json = json.replace(/,(\s*[}\]])/g, '$1');
    
    // Step 3: Remove any duplicate property declarations (keep first occurrence)
    const lines = json.split('\n');
    const seenProps = new Set<string>();
    const filteredLines: string[] = [];
    let inObject = 0;
    
    for (const line of lines) {
      const trimmed = line.trim();
      
      // Track object depth
      if (trimmed.includes('{')) inObject++;
      if (trimmed.includes('}')) inObject--;
      
      // Check for duplicate top-level properties (like "subtopics")
      const propMatch = trimmed.match(/^"(\w+)":\s*\[/);
      if (propMatch && inObject === 1) {
        const propName = propMatch[1];
        if (seenProps.has(propName)) {
          console.warn(`Skipping duplicate property: ${propName}`);
          continue; // Skip this line
        }
        seenProps.add(propName);
      }
      
      filteredLines.push(line);
    }
    
    console.log('JSON repair complete');
    return filteredLines.join('\n');
  }

  private completeJSON(json: string): string {
    console.log('Checking JSON completeness...');
    
    // Count opening and closing braces/brackets
    let braceDepth = 0;
    let bracketDepth = 0;
    let inString = false;
    let lastNonWhitespaceChar = '';
    
    for (let i = 0; i < json.length; i++) {
      const char = json[i];
      const prevChar = i > 0 ? json[i - 1] : '';
      
      // Track string state
      if (char === '"' && prevChar !== '\\') {
        inString = !inString;
      }
      
      if (!inString) {
        if (char === '{') braceDepth++;
        if (char === '}') braceDepth--;
        if (char === '[') bracketDepth++;
        if (char === ']') bracketDepth--;
        
        // Track last non-whitespace character
        if (char.trim() !== '') {
          lastNonWhitespaceChar = char;
        }
      }
    }
    
    console.log('Brace depth:', braceDepth, 'Bracket depth:', bracketDepth);
    
    // If we're in an incomplete string, close it
    if (inString) {
      console.log('Unclosed string detected, closing it');
      json += '"';
      lastNonWhitespaceChar = '"';
    }
    
    // If last character is a comma, we need to close the current structure
    if (lastNonWhitespaceChar === ',') {
      console.log('Trailing comma detected, may need closing');
    }
    
    // Close any unclosed brackets (arrays)
    while (bracketDepth > 0) {
      console.log('Adding missing ] to close array');
      json += '\n]';
      bracketDepth--;
      lastNonWhitespaceChar = ']';
    }
    
    // Close any unclosed braces (objects)
    while (braceDepth > 0) {
      console.log('Adding missing } to close object');
      json += '\n}';
      braceDepth--;
      lastNonWhitespaceChar = '}';
    }
    
    console.log('JSON completion finished');
    return json;
  }

  /**
   * Test the configured LLM connection
   */
  testConnection(): Observable<boolean> {
    const config = this.configService.config();
    const provider = this.configService.getActiveProvider();

    if (!provider || !provider.enabled) {
      return throwError(() => new Error('No LLM provider enabled'));
    }

    switch (provider.type) {
      case 'local':
        return this.testLocalConnection(config);
      case 'openai':
        return this.testOpenAIConnection(config);
      case 'anthropic':
        return this.testAnthropicConnection(config);
      case 'google':
        return this.testGoogleConnection(config);
      case 'azure':
        return this.testAzureConnection(config);
      default:
        return throwError(() => new Error('Connection test not implemented for this provider'));
    }
  }

  private testLocalConnection(config: LLMConfig): Observable<boolean> {
    const endpoint = config.endpoint || 'http://localhost:11434/api/generate';
    const model = config.model || 'llama2';
    
    console.log(`Testing local LLM connection: ${endpoint} with model: ${model}`);
    
    const body = {
      model: model,
      prompt: 'Reply with only the word: OK',
      stream: false,
      options: {
        num_predict: 10 // Very short response
      }
    };

    return this.http.post<any>(endpoint, body).pipe(
      map(response => {
        console.log('Local LLM test response:', response);
        
        // Check if response has the expected structure
        if (!response || (!response.response && !response.message)) {
          throw new Error('Invalid response format from local LLM');
        }
        
        // Check for common error messages
        const text = (response.response || response.message || '').toLowerCase();
        if (text.includes('model') && text.includes('not found')) {
          throw new Error(`Model "${model}" not found. Run: ollama pull ${model}`);
        }
        if (text.includes('error')) {
          throw new Error(`LLM returned error: ${text}`);
        }
        
        console.log('✅ Local LLM connection successful');
        return true;
      }),
      catchError(error => {
        console.error('Local LLM test failed:', error);
        
        // Provide helpful error messages
        if (error.status === 0) {
          return throwError(() => new Error('Cannot connect to local LLM. Make sure Ollama is running on ' + endpoint));
        }
        if (error.status === 404) {
          return throwError(() => new Error(`Model "${model}" not found. Run: ollama pull ${model}`));
        }
        if (error.message) {
          return throwError(() => new Error(error.message));
        }
        
        return throwError(() => new Error('Connection test failed. Check console for details.'));
      })
    );
  }

  private testOpenAIConnection(config: LLMConfig): Observable<boolean> {
    if (!config.apiKey) {
      return throwError(() => new Error('OpenAI API key not configured'));
    }

    const endpoint = 'https://api.openai.com/v1/models';
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${config.apiKey}`
    });

    return this.http.get<any>(endpoint, { headers }).pipe(
      map(() => {
        console.log('✅ OpenAI connection successful');
        return true;
      }),
      catchError(error => {
        if (error.status === 401) {
          return throwError(() => new Error('Invalid OpenAI API key'));
        }
        return throwError(() => new Error('OpenAI connection failed: ' + (error.error?.error?.message || error.message)));
      })
    );
  }

  private testAnthropicConnection(config: LLMConfig): Observable<boolean> {
    if (!config.apiKey) {
      return throwError(() => new Error('Anthropic API key not configured'));
    }

    // Anthropic doesn't have a simple test endpoint, so we'll do a minimal request
    const endpoint = 'https://api.anthropic.com/v1/messages';
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'x-api-key': config.apiKey,
      'anthropic-version': '2023-06-01'
    });

    const body = {
      model: config.model || 'claude-3-sonnet-20240229',
      max_tokens: 10,
      messages: [{ role: 'user', content: 'Hi' }]
    };

    return this.http.post<any>(endpoint, body, { headers }).pipe(
      map(() => {
        console.log('✅ Anthropic connection successful');
        return true;
      }),
      catchError(error => {
        if (error.status === 401) {
          return throwError(() => new Error('Invalid Anthropic API key'));
        }
        return throwError(() => new Error('Anthropic connection failed: ' + (error.error?.error?.message || error.message)));
      })
    );
  }

  private testGoogleConnection(config: LLMConfig): Observable<boolean> {
    if (!config.apiKey) {
      return throwError(() => new Error('Google API key not configured'));
    }

    const model = config.model || 'gemini-pro';
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${config.apiKey}`;
    
    const body = {
      contents: [{ parts: [{ text: 'Hi' }] }],
      generationConfig: { maxOutputTokens: 10 }
    };

    return this.http.post<any>(endpoint, body).pipe(
      map(() => {
        console.log('✅ Google connection successful');
        return true;
      }),
      catchError(error => {
        if (error.status === 400 && error.error?.error?.message?.includes('API key')) {
          return throwError(() => new Error('Invalid Google API key'));
        }
        return throwError(() => new Error('Google connection failed: ' + (error.error?.error?.message || error.message)));
      })
    );
  }

  private testAzureConnection(config: LLMConfig): Observable<boolean> {
    if (!config.apiKey || !config.endpoint) {
      return throwError(() => new Error('Azure OpenAI API key and endpoint not configured'));
    }

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'api-key': config.apiKey
    });

    const body = {
      messages: [{ role: 'user', content: 'Hi' }],
      max_tokens: 10
    };

    return this.http.post<any>(config.endpoint, body, { headers }).pipe(
      map(() => {
        console.log('✅ Azure OpenAI connection successful');
        return true;
      }),
      catchError(error => {
        if (error.status === 401) {
          return throwError(() => new Error('Invalid Azure OpenAI API key'));
        }
        return throwError(() => new Error('Azure connection failed: ' + (error.error?.error?.message || error.message)));
      })
    );
  }
}
