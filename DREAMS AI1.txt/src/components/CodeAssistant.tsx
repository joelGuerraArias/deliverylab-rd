import React, { useState, useRef, useEffect } from 'react';
import { Send, Loader2, Copy, Check, Terminal, Download, Play, Code } from 'lucide-react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { TypeAnimation } from 'react-type-animation';
import OpenAI from 'openai';
import { generateCode } from '../services/openaiService';

interface CodeResponse {
  content: string;
  language: string;
}

interface ChatMessage {
  type: 'user' | 'ai';
  content: string;
  code?: {
    language: string;
    content: string;
  };
}

// Declare pyodide global type
declare global {
  interface Window {
    pyodide: any;
    loadPyodide: () => Promise<any>;
  }
}

const languages = [
  { value: 'python', label: 'Python' },
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'java', label: 'Java' },
  { value: 'go', label: 'Go' },
  { value: 'rust', label: 'Rust' },
];

export const CodeAssistant: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [code, setCode] = useState<CodeResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('python');
  const [copied, setCopied] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      type: 'ai',
      content: 'Welcome to your personal Code Studio. Here, imagination meets execution. Describe the logic, function, or component you envision, and I will bring it to life.'
    }
  ]);
  const [view, setView] = useState<'chat' | 'code'>('chat');
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const [runningOutput, setRunningOutput] = useState('');
  const [isExecuting, setIsExecuting] = useState(false);
  const [pyodide, setPyodide] = useState<any>(null);

  // Initialize Pyodide for Python execution
  useEffect(() => {
    const initPyodide = async () => {
      try {
        if (window.pyodide) {
          setPyodide(window.pyodide);
          return;
        }
        
        console.log("Initializing Pyodide...");
        const pyodideInstance = await window.loadPyodide();
        setPyodide(pyodideInstance);
        window.pyodide = pyodideInstance;
        console.log("Pyodide initialized successfully");
      } catch (error) {
        console.error("Error initializing Pyodide:", error);
      }
    };

    initPyodide();
  }, []);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isLoading) return;

    const userPrompt = prompt;
    setPrompt('');
    
    setMessages(prev => [...prev, {
      type: 'user',
      content: `Generate ${selectedLanguage} code for: ${userPrompt}`
    }]);

    setIsLoading(true);
    setError('');
    setRunningOutput('');
    
    try {
      // Generate code using OpenAI with explicit language in prompt
      console.log(`Generating ${selectedLanguage} code: ${userPrompt}`);
      const generatedCode = await generateCode(`Write ${selectedLanguage} code for: ${userPrompt}`);
      console.log("Code generated successfully");
      
      const codeLanguage = determineLanguage(generatedCode, selectedLanguage);
      const formattedCode = extractCodeFromMarkdown(generatedCode);
      
      setCode({
        content: generatedCode,
        language: codeLanguage
      });
      
      // Add AI response to chat
      setMessages(prev => [...prev, {
        type: 'ai',
        content: `Here's the ${codeLanguage} code you requested:`,
        code: {
          language: codeLanguage,
          content: formattedCode
        }
      }]);
      
    } catch (err: any) {
      console.error('Code generation error:', err);
      
      let errorMessage = err?.message || 'Neural synthesis pathway interrupted. Unable to generate code.';
      
      setError(errorMessage);
      
      // Add error message to chat
      setMessages(prev => [...prev, {
        type: 'ai',
        content: `Neural synthesis pathway interrupted: ${errorMessage}. Using fallback response.`,
      }]);
      
      // Provide a fallback response for better UX
      const placeholderCode = getPlaceholderCode(selectedLanguage);
      
      setCode({
        content: "```" + selectedLanguage + "\n" + placeholderCode + "\n```",
        language: selectedLanguage
      });
      
      // Add fallback code to chat
      setMessages(prev => [...prev, {
        type: 'ai',
        content: 'Fallback code generated:',
        code: {
          language: selectedLanguage,
          content: placeholderCode
        }
      }]);
      
    } finally {
      setIsLoading(false);
    }
  };

  const handleExecuteCode = async () => {
    if (!code) return;
    
    const { code: codeToExecute, language } = getFormattedCode();
    setIsExecuting(true);
    setRunningOutput('Executing code...');
    
    try {
      if (language === 'javascript' || language === 'typescript') {
        try {
          // For security, wrap in a try-catch and use Function instead of eval
          const result = new Function(codeToExecute)();
          setRunningOutput(typeof result === 'undefined' ? 'Code executed successfully (no output)' : String(result));
        } catch (err: any) {
          setRunningOutput(`Error executing JavaScript: ${err.message}`);
        }
      } else if (language === 'python') {
        if (!pyodide) {
          setRunningOutput("Loading Python interpreter...");
          try {
            const pyodideInstance = await window.loadPyodide();
            setPyodide(pyodideInstance);
            window.pyodide = pyodideInstance;
            
            const result = await pyodideInstance.runPythonAsync(codeToExecute);
            setRunningOutput(typeof result === 'undefined' ? 'Code executed successfully (no output)' : String(result));
          } catch (err: any) {
            setRunningOutput(`Error loading Python or executing code: ${err.message}`);
          }
        } else {
          try {
            const result = await pyodide.runPythonAsync(codeToExecute);
            setRunningOutput(typeof result === 'undefined' ? 'Code executed successfully (no output)' : String(result));
          } catch (err: any) {
            setRunningOutput(`Python Error: ${err.message}`);
          }
        }
      } else {
        setRunningOutput(`Execution for ${language} is not supported in the browser environment. Only JavaScript and Python execution is available.`);
      }
    } catch (err: any) {
      setRunningOutput(`Execution error: ${err.message}`);
    } finally {
      setIsExecuting(false);
    }
  };

  const handleDownloadCode = () => {
    if (!code) return;
    
    const { code: codeToDownload, language } = getFormattedCode();
    const blob = new Blob([codeToDownload], { type: 'text/plain;charset=utf-8' });
    
    // Determine file extension based on language
    const extension = getFileExtension(language);
    
    // Create a download link and trigger click
    const a = document.createElement('a');
    a.download = `raidium_generated_code${extension}`;
    a.href = URL.createObjectURL(blob);
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    
    // Clean up the URL object
    URL.revokeObjectURL(a.href);
  };

  const getFileExtension = (language: string): string => {
    const extensions: Record<string, string> = {
      javascript: '.js',
      typescript: '.ts',
      python: '.py',
      html: '.html',
      css: '.css',
      java: '.java',
      csharp: '.cs',
      'c#': '.cs',
      rust: '.rs',
      swift: '.swift',
      perl: '.pl',
      sql: '.sql',
      nosql: '.json',
      json: '.json',
    };
    
    return extensions[language.toLowerCase()] || '.txt';
  };

  const getPlaceholderCode = (lang: string): string => {
    switch(lang) {
      case 'javascript':
        return "function example() {\n  console.log('Neural code generation ready');\n  return 'Advanced code synthesis available';\n}";
      case 'typescript':
        return "function example(): string {\n  console.log('Neural code generation ready');\n  return 'Advanced code synthesis available';\n}";
      case 'python':
        return "def example():\n  print('Neural code generation ready')\n  return 'Advanced code synthesis available'";
      case 'html':
        return "<div class=\"xai-container\">\n  <h1>Neural Interface</h1>\n  <p>Advanced code synthesis available</p>\n</div>";
      case 'css':
        return ".xai-container {\n  background-color: #252422;\n  color: #fffcf2;\n  padding: 2rem;\n  border-radius: 0.5rem;\n}";
      case 'java':
        return "public class Example {\n  public static void main(String[] args) {\n    System.out.println(\"Neural code generation ready\");\n  }\n}";
      case 'csharp':
        return "using System;\n\nclass Program {\n  static void Main() {\n    Console.WriteLine(\"Neural code generation ready\");\n  }\n}";
      case 'rust':
        return "fn main() {\n  println!(\"Neural code generation ready\");\n}";
      case 'swift':
        return "import Foundation\n\nfunc example() -> String {\n  print(\"Neural code generation ready\")\n  return \"Advanced code synthesis available\"\n}";
      case 'perl':
        return "use strict;\nuse warnings;\n\nsub example {\n  print \"Neural code generation ready\\n\";\n  return \"Advanced code synthesis available\";\n}";
      case 'sql':
        return "CREATE TABLE neural_data (\n  id INTEGER PRIMARY KEY,\n  data_point TEXT,\n  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP\n);\n\nINSERT INTO neural_data (data_point) VALUES ('Neural code generation ready');";
      case 'json':
      case 'nosql':
        return "{\n  \"database\": \"neural_network\",\n  \"collection\": \"data_points\",\n  \"document\": {\n    \"message\": \"Neural code generation ready\",\n    \"timestamp\": new Date(),\n    \"status\": \"active\"\n  }\n}";
      default:
        return "// Neural code synthesis ready\n// Advanced algorithm generation available";
    }
  };

  const determineLanguage = (content: string, defaultLanguage: string): string => {
    // Extract language from markdown code block if present
    const codeBlockMatch = content.match(/```(\w+)/);
    if (codeBlockMatch && codeBlockMatch[1]) {
      return codeBlockMatch[1];
    }
    // Default to the selected language
    return defaultLanguage;
  };

  const extractCodeFromMarkdown = (content: string): string => {
    // Extract code from markdown code blocks
    const codeBlockRegex = /```(?:\w+)?\n([\s\S]*?)```/;
    const match = content.match(codeBlockRegex);
    if (match && match[1]) {
      return match[1];
    }
    // If no code block is found, return the original content
    return content;
  };

  const getFormattedCode = (): { code: string; language: string } => {
    if (!code) return { code: '', language: 'plaintext' };
    const language = determineLanguage(code.content, code.language);
    const extractedCode = extractCodeFromMarkdown(code.content);
    return { code: extractedCode, language };
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as unknown as React.FormEvent);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const { code: displayCode, language: displayLanguage } = getFormattedCode();
  const canExecuteCode = ['javascript', 'typescript', 'python'].includes(displayLanguage.toLowerCase());

  return (
    <div className="flex flex-col h-full bg-brand-dark text-brand-light font-mono">
      {/* Header */}
      <div className="p-6 text-center border-b border-brand-light/20">
        <h1 className="text-3xl font-bold text-brand-light">Code Studio</h1>
        <p className="text-brand-light/70 mt-2 max-w-2xl mx-auto">
          From a simple function to a complex algorithm, this is the space where your ideas are forged into code. There are no limits to what you can create.
        </p>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Chat/Interaction Panel */}
        <div className="w-full md:w-2/3 flex flex-col p-6 border-r border-brand-light/20">
          <div className="flex-grow overflow-y-auto space-y-6 pr-2">
            {messages.map((msg, index) => {
               const codeBlock = msg.code ? (
                <div className="mt-4 rounded-lg overflow-hidden border border-brand-light/20">
                  <div className="flex justify-between items-center bg-black/50 text-brand-light/70 px-3 py-2">
                    <div className="flex items-center gap-2">
                      <Terminal className="w-4 h-4 text-brand-accent" />
                      <span className="font-medium text-sm">{msg.code.language}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {['javascript', 'typescript', 'python'].includes(msg.code.language.toLowerCase()) && (
                        <button 
                          onClick={() => {
                            setCode({ content: "```" + msg.code!.language + "\n" + msg.code!.content + "\n```", language: msg.code!.language });
                            handleExecuteCode();
                          }}
                          className="px-2 py-1 bg-green-600/30 hover:bg-green-600/50 rounded-md transition-colors flex items-center gap-1 text-xs"
                        >
                          <Play className="w-3 h-3" />
                          Execute
                        </button>
                      )}
                      <button onClick={() => copyToClipboard(msg.code!.content)} className="px-2 py-1 bg-brand-accent/30 hover:bg-brand-accent/50 rounded-md transition-colors flex items-center gap-1 text-xs">
                        <Copy className="w-3 h-3" />
                        Copy
                      </button>
                      <button 
                        onClick={() => {
                          setCode({ content: "```" + msg.code!.language + "\n" + msg.code!.content + "\n```", language: msg.code!.language });
                          handleDownloadCode();
                        }}
                        className="px-2 py-1 bg-brand-accent/30 hover:bg-brand-accent/50 rounded-md transition-colors flex items-center gap-1 text-xs"
                      >
                        <Download className="w-3 h-3" />
                        Download
                      </button>
                    </div>
                  </div>
                  <div className="max-h-[300px] overflow-auto bg-[#1a1a1a]">
                    <SyntaxHighlighter language={msg.code.language} style={vscDarkPlus} customStyle={{ fontSize: '14px', margin: 0, padding: '1.2rem', backgroundColor: 'transparent' }}>
                      {msg.code.content}
                    </SyntaxHighlighter>
                  </div>
                </div>
              ) : null;

              return (
                 <div key={index} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className="flex gap-3 max-w-[85%]">
                      {msg.type === 'ai' && <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 bg-brand-accent/20"><Code className="w-5 h-5 text-brand-accent"/></div>}
                      <div className={`p-4 rounded-lg ${msg.type === 'user' ? 'bg-brand-accent/20 text-brand-light' : 'bg-black/20 text-brand-light/90'}`}>
                        <TypeAnimation sequence={[msg.content]} speed={80} cursor={false} omitDeletionAnimation={true} style={{ whiteSpace: 'pre-wrap', display: 'inline-block' }} wrapper="div" />
                        {codeBlock}
                      </div>
                    </div>
                 </div>
              )
            })}
            <div ref={messagesEndRef} />
          </div>
          
          <form onSubmit={handleSubmit} className="mt-6">
            <div className="relative">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Describe what you want to build..."
                disabled={isLoading}
                className="w-full bg-black/50 border border-brand-light/30 rounded-lg px-4 py-3 text-brand-light placeholder-brand-light/40 focus:outline-none focus:border-brand-accent transition-colors disabled:opacity-50 resize-none"
                rows={3}
              />
              <button type="submit" disabled={isLoading || !prompt.trim()} className="absolute bottom-3 right-3 text-brand-light/70 hover:text-brand-accent transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
              </button>
            </div>
          </form>
          
          <div className="mt-4 pt-4 border-t border-brand-light/10">
            <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm text-brand-light/70 mr-2">Language:</span>
                {languages.map((lang) => (
                  <button
                    key={lang.value}
                    type="button"
                    onClick={() => setSelectedLanguage(lang.value)}
                    className={`px-3 py-1 rounded-md text-xs transition-colors ${
                      selectedLanguage === lang.value
                        ? 'bg-brand-accent text-brand-dark font-medium' 
                        : 'bg-black/30 text-brand-light/70 hover:bg-white/10'
                    }`}
                  >
                    {lang.label}
                  </button>
                ))}
            </div>
          </div>

        </div>

        {/* Code Display Panel */}
        <div className="w-full md:w-1/3 flex flex-col p-6">
          {code ? (
            <div className="flex-grow flex flex-col bg-black/30 rounded-lg overflow-hidden">
              <div className="flex justify-between items-center px-4 py-2 bg-black/50">
                <span className="text-sm text-brand-light/70">{displayLanguage}</span>
                <div className="flex items-center gap-2">
                   {canExecuteCode && (
                     <button onClick={handleExecuteCode} disabled={isExecuting} className="px-2 py-1 bg-green-600/30 hover:bg-green-600/50 rounded-md transition-colors flex items-center gap-1 text-xs">
                       {isExecuting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                       <span>{isExecuting ? 'Running...' : 'Execute'}</span>
                     </button>
                   )}
                   <button onClick={() => copyToClipboard(displayCode)} className="px-2 py-1 bg-brand-accent/30 hover:bg-brand-accent/50 rounded-md transition-colors flex items-center gap-1 text-xs">
                      {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      <span>{copied ? 'Copied' : 'Copy'}</span>
                   </button>
                   <button onClick={handleDownloadCode} className="px-2 py-1 bg-brand-accent/30 hover:bg-brand-accent/50 rounded-md transition-colors flex items-center gap-1 text-xs">
                     <Download className="w-4 h-4" />
                     <span>Download</span>
                   </button>
                </div>
              </div>
              <div className="flex-grow overflow-y-auto">
                <SyntaxHighlighter language={displayLanguage} style={vscDarkPlus} customStyle={{ fontSize: '14px', margin: 0, padding: '1.5rem', backgroundColor: '#1a1a1a', height:'100%' }}>
                  {displayCode}
                </SyntaxHighlighter>
              </div>
               {runningOutput && (
                <div className="border-t border-brand-light/20">
                  <h3 className="text-xs px-4 py-2 bg-black/40">Output</h3>
                  <pre className="text-xs p-4 bg-black/20 whitespace-pre-wrap font-mono">{runningOutput}</pre>
                </div>
              )}
            </div>
          ) : (
            <div className="flex-grow flex items-center justify-center text-brand-light/50 border-2 border-dashed border-brand-light/20 rounded-lg">
              <p>Your generated code will appear here.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};