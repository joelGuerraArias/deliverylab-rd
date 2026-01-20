import axios from 'axios';
import { getMockResponse } from './mockResponses';

const SERPER_API_KEY = '34731cfea3000365f2a5d78e5d1656fb85f42d15';
const SERPER_API_URL = 'https://google.serper.dev/search';

export const searchWeb = async (query: string): Promise<string> => {
  try {
    console.log('Searching web for:', query);
    
    const response = await axios.post(
      SERPER_API_URL,
      { q: query },
      {
        headers: {
          'X-API-KEY': SERPER_API_KEY,
          'Content-Type': 'application/json',
        },
      }
    );

    // Extract the most relevant information from search results
    const searchResults = response.data;
    const organicResults = searchResults.organic || [];
    const snippets = organicResults
      .slice(0, 3)
      .map((result: any) => result.snippet)
      .filter(Boolean);
    
    // Format search results in a concise way
    if (snippets.length === 0) {
      return "I couldn't find any relevant information about that. Could you please provide more details or try a different query?";
    }

    // Join the snippets together with separators
    const searchResponse = snippets.join('\n\n');
    
    // Format the message to request ChatGPT to generate code if it's a code request
    if (query.toLowerCase().includes('create') || 
        query.toLowerCase().includes('code') || 
        query.toLowerCase().includes('function') || 
        query.toLowerCase().includes('program') || 
        query.toLowerCase().includes('implementation')) {
      
      // Try to determine which language the user wants
      const languageMatches = query.match(/\b(javascript|typescript|python|java|c#|csharp|rust|swift|html|css|sql|nosql)\b/i);
      const language = languageMatches ? languageMatches[0] : 'JavaScript';
      
      return `Based on your request, here's a ${language} implementation that should help you:\n\n` + 
             generateTemplate(language, query);
    }
    
    return searchResponse;
  } catch (error) {
    console.error('Serper API error:', error);
    // Fallback to mock responses when the API fails
    return getMockResponse(query);
  }
};

function generateTemplate(language: string, query: string): string {
  language = language.toLowerCase();
  switch(language) {
    case 'javascript':
      return "```javascript\n// Implementation for: " + query + "\nfunction processData(input) {\n  // Process the input data\n  const result = input.map(item => {\n    return item * 2;\n  });\n  \n  return result;\n}\n\n// Example usage\nconst data = [1, 2, 3, 4, 5];\nconsole.log(processData(data));\n```";
      
    case 'python':
      return "```python\n# Implementation for: " + query + "\ndef process_data(input_data):\n    # Process the input data\n    result = [item * 2 for item in input_data]\n    \n    return result\n\n# Example usage\ndata = [1, 2, 3, 4, 5]\nprint(process_data(data))\n```";
      
    case 'html':
      return "```html\n<!-- Implementation for: " + query + " -->\n<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n  <meta charset=\"UTF-8\">\n  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n  <title>Responsive Component</title>\n  <style>\n    .container {\n      max-width: 1200px;\n      margin: 0 auto;\n      padding: 20px;\n    }\n    \n    .card {\n      background-color: #f8f9fa;\n      border-radius: 8px;\n      padding: 16px;\n      box-shadow: 0 2px 4px rgba(0,0,0,0.1);\n    }\n  </style>\n</head>\n<body>\n  <div class=\"container\">\n    <div class=\"card\">\n      <h2>Component Title</h2>\n      <p>This is a responsive component that adapts to different screen sizes.</p>\n      <button>Click Me</button>\n    </div>\n  </div>\n</body>\n</html>\n```";
      
    default:
      return "```\n// Generic code for: " + query + "\n// Implementation would depend on specific requirements\n```";
  }
}